// Digitales Labor – Physik 2: Linsen & optische Geräte, schiefe Ebene, Stöße, Resonanz
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;
const G_ERDE = 9.81;
const PGv = (c, x0, y0, x1, y1, st) => L.pg.verlauf(c, x0, y0, x1, y1, st);
// Linse aus Glas (Seitenansicht): x, y = Mitte, hh = halbe Höhe, d = halbe Dicke (Sammellinse) bzw. Randdicke (Zerstreuungslinse).
// Leicht grünliche Glaskante, Lichtreflex links oben, Gegenreflex rechts; fassung = true: schwarzer Metallring oben und unten.
const linseGlas = (c, x, y, hh, d, sammel, fassung) => { const dk = L.dunkel(), form = () => { c.beginPath(); if (sammel) c.ellipse(x, y, d, hh, 0, 0, 7); else { c.moveTo(x - d * 1.15, y - hh); c.lineTo(x + d * 1.15, y - hh); c.quadraticCurveTo(x + d * .15, y, x + d * 1.15, y + hh); c.lineTo(x - d * 1.15, y + hh); c.quadraticCurveTo(x - d * .15, y, x - d * 1.15, y - hh); c.closePath(); } };
  const g = c.createLinearGradient(x - d * 1.2, 0, x + d * 1.2, 0); g.addColorStop(0, dk ? 'rgba(150,205,230,.34)' : 'rgba(150,200,225,.55)'); g.addColorStop(.35, dk ? 'rgba(200,235,250,.16)' : 'rgba(226,244,252,.42)'); g.addColorStop(.7, dk ? 'rgba(170,215,235,.18)' : 'rgba(205,232,246,.4)'); g.addColorStop(1, dk ? 'rgba(120,180,210,.36)' : 'rgba(120,175,205,.58)');
  form(); c.fillStyle = g; c.fill(); c.save(); form(); c.clip();
  c.strokeStyle = dk ? 'rgba(160,220,210,.45)' : 'rgba(90,160,150,.45)'; c.lineWidth = 3; form(); c.stroke(); /* grünliche Glaskante */
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1.5, d * .2); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - d * .35, y - hh * .72); c.quadraticCurveTo(x - d * .55, y - hh * .3, x - d * .5, y - hh * .05); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, d * .12); c.beginPath(); c.moveTo(x + d * .4, y + hh * .2); c.quadraticCurveTo(x + d * .5, y + hh * .45, x + d * .35, y + hh * .7); c.stroke(); c.lineCap = 'butt'; c.restore();
  form(); c.strokeStyle = dk ? 'rgba(186,226,246,.85)' : 'rgba(30,96,140,.85)'; c.lineWidth = 1.6; c.stroke();
  if (fassung) { c.fillStyle = PGv(c, x - d - 4, 0, x + d + 4, 0, ['#0f1318', '#3b4350', '#151a20']); L.rr(c, x - d - 3, y - hh - 6, 2 * d + 6, 7, 2); c.fill(); L.rr(c, x - d - 3, y + hh - 1, 2 * d + 6, 7, 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - d - 1, y - hh - 5, 2 * d + 2, 1); } };

// =====================================================================
// Linsen: dünne Linsen, achsennahe Strahlen. Linsengleichung 1/f = 1/g + 1/b,
// Abbildungsmaßstab B/G = −b/g. Strahlverfolgung: Steigung nach der Linse = Steigung − y/f.
// =====================================================================
L.versuch({ id: 'linsen', fach: 'physik', bereich: 'Optik', icon: '🔍', titel: 'Linsen, Lupe, Mikroskop, Fernrohr', jg: '7–10',
  kurz: 'Bildkonstruktion an Sammel- und Zerstreuungslinse mit den drei Hauptstrahlen; Lupe, Mikroskop und Fernrohr aus zwei Linsen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let art = 'bank', f = 10, g = 30, G = 4, messungen = [], gesehen = new Set(), schirm = 22, strahlenAn = false, zeit = 0;
    const zwei = () => art === 'mikroskop' || art === 'fernrohr';
    const linsen = () => art === 'mikroskop' ? [{ x: 0, f: 2 }, { x: 16, f: 5 }] : art === 'fernrohr' ? [{ x: 0, f: 30 }, { x: 36, f: 6 }] : [{ x: 0, f: art === 'zerstreu' ? -f : f }];
    // ---- Optische Bank: Kerze (Gegenstand), Sammellinse, Schirm. Unschärfe auf dem Schirm:
    // Durchmesser des Unschärfekreises d = D · |s − b| / b (D = Linsendurchmesser 5 cm, s = Schirmabstand, b = Bildweite)
    const D_LINSE = 5, scharfGrenze = 0.12; // cm Unschärfekreis, darunter „scharf“
    const bankWelt = () => { const x0 = -64, x1 = 84, sk = (C.w - 40) / (x1 - x0); return { x0, sk, X: x => 20 + (x - x0) * sk }; };
    const bankZustand = () => { const b = bild(g, f), reell = isFinite(b) && b > 0, B = reell ? -b / g * G : 0, d = reell ? D_LINSE * Math.abs(schirm - b) / b : Infinity; return { b, reell, B, d, scharf: reell && d < scharfGrenze }; };
    let bankZiel = null;
    function zeichneBank() {
      const M = L.mal, W = C.w, H = C.h, ink = L.farbe('text'), Wb = bankWelt(), tisch = M.labor(c, W, H, 0.9, { raum: true }), schiene = tisch - 26, achse = tisch - Math.min(200, H * .36), sk = Wb.sk;
      // Schiene mit cm-Skala
      /* Optische Bank: Aluminiumprofil mit Prismenoberseite, aufgeklebter Skala und zwei Stellfüßen */
      const bx0 = Wb.X(-62), bw = 146 * sk; M.schatten(c, bx0 + bw / 2, tisch + 2, bw * 1.02, 6, .3);
      for (const fx of [bx0 + 30, bx0 + bw - 30]) { c.fillStyle = PGv(c, 0, schiene + 8, 0, tisch, ['#4b5563', '#1f2937', '#111827']); L.rr(c, fx - 26, schiene + 8, 52, tisch - schiene - 8, 3); c.fill(); }
      c.fillStyle = PGv(c, 0, schiene - 14, 0, schiene - 9, ['#f3f6f9', '#b7c1cc']); c.beginPath(); c.moveTo(bx0 + 4, schiene - 14); c.lineTo(bx0 + bw - 4, schiene - 14); c.lineTo(bx0 + bw, schiene - 9); c.lineTo(bx0, schiene - 9); c.closePath(); c.fill();
      c.fillStyle = PGv(c, 0, schiene - 10, 0, schiene + 10, ['#e8edf2', '#c3ccd5', '#9aa6b2', '#6f7b88']); c.fillRect(bx0, schiene - 10, bw, 20); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(bx0, schiene - 10, bw, 1.2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(bx0, schiene + 9, bw, 1.2);
      c.fillStyle = '#1f2937'; c.font = M.font(12, 600); c.textAlign = 'center'; for (let x = -60; x <= 80; x += 2) { const X = Wb.X(x); c.fillRect(X, schiene - 10, 1, x % 10 ? 4 : 8); if (x % 10 === 0) c.fillText(String(x), X, schiene + 7); }
      /* Reiter: Gleitkörper mit Klemmschraube, darin eine verchromte Stange */
      const reiter = (x, hoehe) => { const X = Wb.X(x); c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, X - 15, schiene - 17, 32, 13, 3); c.fill();
        c.fillStyle = PGv(c, 0, schiene - 19, 0, schiene - 6, ['#6b7685', '#3c4552', '#1f262f']); L.rr(c, X - 16, schiene - 19, 32, 13, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(X - 13, schiene - 18.5, 26, 1.2);
        c.fillStyle = PGv(c, 0, schiene - 16, 0, schiene - 9, ['#9aa3ad', '#2a3038']); L.rr(c, X + 16, schiene - 16, 7, 7, 2); c.fill();
        c.fillStyle = PGv(c, X - 3, 0, X + 3, 0, ['#59636f', '#d8dee5', '#ffffff', '#a4aeb9', '#4a535e']); c.fillRect(X - 3, hoehe, 6, schiene - 19 - hoehe);
        c.fillStyle = PGv(c, X - 6, 0, X + 6, 0, ['#2a3038', '#6b7685', '#1f262f']); L.rr(c, X - 6, schiene - 26, 12, 8, 2); c.fill(); };
      const st = bankZustand();
      // Kerze
      const HF = 1.8; // Höhen 1,8-fach überhöht, damit Kerze und Bild gut sichtbar sind (Abstände bleiben maßstäblich)
      const kx = Wb.X(-g), flH = G * sk * HF; reiter(-g, achse + 30);
      /* Kerze auf Blechteller: Wachs mit Licht von oben, Wachsmulde und Docht */
      c.fillStyle = PGv(c, kx - 16, 0, kx + 16, 0, ['#59636f', '#cfd6dd', '#f6f8fa', '#9aa5b1', '#4a535e']); c.beginPath(); c.ellipse(kx, achse + 38, 16, 3.5, 0, 0, 7); c.fill(); c.fillRect(kx - 16, achse + 36, 32, 3);
      const kg = c.createLinearGradient(kx - 10, 0, kx + 10, 0); kg.addColorStop(0, '#d9cfb8'); kg.addColorStop(.3, '#fffaf0'); kg.addColorStop(.6, '#f5ecd8'); kg.addColorStop(1, '#c8bc9f'); c.fillStyle = kg; c.fillRect(kx - 10, achse + 5, 20, 33);
      const kl = c.createLinearGradient(0, achse + 4, 0, achse + 20); kl.addColorStop(0, 'rgba(255,200,110,.55)'); kl.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = kl; c.fillRect(kx - 10, achse + 5, 20, 16); /* Wachs leuchtet unter der Flamme */
      c.fillStyle = '#f1e6cc'; c.beginPath(); c.ellipse(kx, achse + 5, 10, 2.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,170,110,.5)'; c.beginPath(); c.ellipse(kx, achse + 5.4, 6.5, 1.6, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(kx - 6.5, achse + 9, 1.6, 26);
      c.strokeStyle = '#2b2118'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(kx, achse + 5); c.quadraticCurveTo(kx + .8, achse + 2, kx + .4, achse); c.stroke();
      c.save(); c.translate(kx, achse); c.scale(1, flH / 40); M.flamme(c, 0, 0, 20, zeit); c.restore();
      // Lichtkegel durch die Linse (schwach)
      const lx = Wb.X(0), lr = D_LINSE / 2 * sk * HF;
      const qy = achse - flH * .55; c.fillStyle = 'rgba(255,200,90,.10)'; c.beginPath(); c.moveTo(kx, qy); c.lineTo(lx, achse - lr); c.lineTo(lx, achse + lr); c.closePath(); c.fill();
      if (st.reell) { // Lichtbündel von der Linse zum Bildpunkt der Flammenmitte – es endet am Schirm
        const bpx = Wb.X(st.b), bpy = achse - st.B * .55 * sk * HF, sxp = Wb.X(schirm), auf = y0 => y0 + (bpy - y0) * (sxp - lx) / (bpx - lx);
        c.beginPath(); c.moveTo(lx, achse - lr); c.lineTo(sxp, auf(achse - lr)); c.lineTo(sxp, auf(achse + lr)); c.lineTo(lx, achse + lr); c.closePath(); c.fill(); }
      // Linse
      reiter(0, achse + lr + 6); linseGlas(c, lx, achse, lr, Math.max(5, lr * .18), true, true);
      M.text(c, `f = ${f} cm`, lx, achse - lr - 12, { stufe: 'leicht', al: 'center', halo: true });
      for (const [xx, t] of [[-f, 'F'], [f, "F'"], [-2 * f, '2F'], [2 * f, "2F'"]]) { const X = Wb.X(xx); c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(X, schiene - 26, 3.5, 0, 7); c.fill(); M.text(c, t, X, schiene - 32, { stufe: 'leicht', al: 'center', halo: true }); }
      // Schirm: weiße Mattscheibe im Rahmen auf einem Reiter, schräg zum Betrachter gedreht – das Kerzenbild erscheint direkt darauf
      const sx = Wb.X(schirm), pw = 7 * sk, ph = Math.min(achse - 70, 15 * sk * HF), dreh = .42, schraeg = -.14; reiter(schirm, achse + ph / 2 + 4);
      c.save(); c.translate(sx, achse); c.transform(dreh, schraeg, 0, 1, 0, 0);
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-pw + 6, -ph / 2 + 6, 2 * pw, ph);
      c.fillStyle = PGv(c, 0, -ph / 2 - 6, 0, ph / 2 + 6, ['#7b8696', '#475569', '#2b3440']); L.rr(c, -pw - 6, -ph / 2 - 6, 2 * pw + 12, ph + 12, 4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-pw - 4, -ph / 2 - 5); c.lineTo(pw + 4, -ph / 2 - 5); c.stroke();
      const flG = c.createLinearGradient(-pw, 0, pw, 0); flG.addColorStop(0, '#ffffff'); flG.addColorStop(1, '#dfe5ec'); c.fillStyle = flG; c.fillRect(-pw, -ph / 2, 2 * pw, ph);
      c.beginPath(); c.rect(-pw, -ph / 2, 2 * pw, ph); c.clip();
      if (st.reell && schirm > 0.5) { // beleuchteter Fleck (Querschnitt des Lichtbündels) und darin das umgekehrte Kerzenbild
        const bpx2 = Wb.X(st.b), bpy2 = achse - st.B * .55 * sk * HF, auf2 = y0 => y0 + (bpy2 - y0) * (sx - lx) / (bpx2 - lx), ya = auf2(achse - lr) - achse, yb = auf2(achse + lr) - achse;
        const fl = c.createLinearGradient(0, Math.min(ya, yb), 0, Math.max(ya, yb)); fl.addColorStop(0, 'rgba(255,214,140,0)'); fl.addColorStop(.5, `rgba(255,200,110,${Math.min(.55, 30 / (Math.abs(yb - ya) + 30))})`); fl.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = fl; c.fillRect(-pw, Math.min(ya, yb) - 4, 2 * pw, Math.abs(yb - ya) + 8);
        const m = Math.abs(st.B / G), hoeheB = Math.abs(st.B) * sk * HF, blur = Math.min(30, st.d * sk * HF / 2), hell = Math.min(1, 1.6 / Math.max(.35, m)) * Math.min(1, 1.2 / (1 + st.d));
        c.filter = blur > .4 ? `blur(${blur.toFixed(1)}px)` : 'none'; c.globalAlpha = hell; c.save(); c.scale(1, -1); c.scale(Math.max(.35, Math.min(1.6, m)) / dreh * .6, hoeheB / 40); M.flamme(c, 0, 0, 20, zeit); c.restore(); c.filter = 'none'; c.globalAlpha = 1; }
      c.restore();
      M.text(c, 'Schirm', sx, achse - ph / 2 - 16, { stufe: 'leicht', al: 'center', halo: true });
      // Strahlen (optional)
      if (strahlenAn) { const P = [-g, G], farben = ['#ef4444', '#16a34a', '#2563eb'], X = x => Wb.X(x), Y = y => achse - y * sk;
        [0, -G / g, -G / (g - f)].forEach((s, i) => { if (!isFinite(s)) return; let x = -g, y = G; const pk = [[x, y]]; y += s * g; x = 0; pk.push([x, y]); const s2 = s - y / f, yS = y + s2 * schirm, xe = Math.abs(yS * sk) < ph / 2 ? schirm : 82; pk.push([xe, y + s2 * xe]); /* Strahl endet auf dem Schirm, wenn er ihn trifft */
          c.strokeStyle = farben[i]; c.lineWidth = 1.6; c.beginPath(); pk.forEach(([a, b], j) => j ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.stroke(); void P; }); }
      // Anzeigen
      /* Statuszeile (Labor-Look): Zeile 1 Messwerte, Zeile 2 Zustand in Bedeutungsfarbe, unten Bedienhinweis */
      const k = M.skala(W, H), zl = (s2, y, f2) => M.text(c, s2, 14, y, { stufe: 'status', halo: true, farbe: f2, k });
      void ink; M.status(c, `Gegenstandsweite g = ${zk(g, 1)} cm   ·   Schirmabstand s = ${zk(schirm, 1)} cm`, '', { k });
      if (!st.reell) zl(g <= f ? (g === f ? 'g = f: Die Strahlen laufen parallel – auf dem Schirm entsteht kein Bild.' : 'g < f: kein Bild auf dem Schirm. Schau durch die Linse – sie wirkt als Lupe (virtuelles Bild).') : 'Kein Bild.', 46 * k, 'warn');
      else if (st.scharf) { zl(`✓ Scharfes Bild! Bildweite b = ${zk(schirm, 1)} cm – ${eigenschaften({ b: st.b, B: st.B, G })}`, 46 * k, 'gut'); gesehen.add('bank:scharf:' + (g > 2 * f ? 'g>2f' : g === 2 * f ? 'g=2f' : 'f<g<2f')); }
      else zl('Unscharf – verschiebe den Schirm, bis das Kerzenbild scharf ist.', 46 * k, 'muted');
      if (st.reell && st.b > 82) zl('Das Bild liegt weiter weg, als die Bank lang ist – Kerze weiter weg stellen.', 68 * k, 'warn');
      M.text(c, 'Kerze und Schirm mit dem Finger verschieben', 14, H - 10, { stufe: 'hinweis', halo: true, farbe: 'text', k });
    }
    const bild = (gg, ff) => Math.abs(1 / ff - 1 / gg) < 1e-9 ? Infinity : 1 / (1 / ff - 1 / gg);   // Bildweite b
    const abbildung = () => { // Bildweite und -größe für die aktuelle Anordnung (Einzellinse oder Mikroskop)
      const Ls = linsen(); let gg = g, GG = G, x = -g, stufen = [];
      for (const l of Ls) { gg = l.x - x; const b = bild(gg, l.f); if (!isFinite(b)) { stufen.push({ b: Infinity }); break; } const B = -b / gg * GG; stufen.push({ g: gg, b, G: GG, B, x: l.x + b }); x = l.x + b; GG = B; }
      return stufen; };
    // Ansicht: Weltkoordinaten in cm
    const welt = () => { const [x0, x1] = art === 'fernrohr' ? [-12, 52] : art === 'mikroskop' ? [-8, 26] : [-62, 62]; const sk = (C.w - 40) / (x1 - x0); return { x0, sk, X: x => 20 + (x - x0) * sk, Y: y => C.h / 2 - y * sk * (art === 'mikroskop' ? 1 : 1) }; };
    let zieh = false;
    v.zeiger(C.cv, {
      down: p => { if (art === 'bank') { const Wb = bankWelt(), x = Wb.x0 + (p.x - 20) / Wb.sk; bankZiel = x > 0 ? 'schirm' : 'kerze'; bankSetzen(x); return; } zieh = !zwei(); setzeG(p); },
      move: p => { if (art === 'bank') { if (bankZiel) { const Wb = bankWelt(); bankSetzen(Wb.x0 + (p.x - 20) / Wb.sk); } return; } zieh && setzeG(p); },
      up: () => { zieh = false; bankZiel = null; } });
    const bankSetzen = x => { if (bankZiel === 'kerze') { g = Math.round(L.clamp(-x, 3, 60) * 2) / 2; gSl.setze(g); } else schirm = Math.round(L.clamp(x, 2, 80) * 4) / 4; v.aktualisiere(); };
    const setzeG = p => { if (zwei()) return; const W = welt(), x = W.x0 + (p.x - 20) / W.sk; g = Math.round(L.clamp(-x, 1, 60) * 2) / 2; gSl.setze(g); v.aktualisiere(); };
    const strahl = (W, x0, y0, s, farbe, Ls) => { // Strahl ab (x0,y0) mit Steigung s durch alle Linsen verfolgen
      let x = x0, y = y0, pkt = [[x, y]];
      for (const l of Ls) { if (l.x <= x) continue; y += s * (l.x - x); x = l.x; pkt.push([x, y]); s = s - y / l.f; }
      const xe = W.x0 + (C.w - 20) / W.sk; pkt.push([xe, y + s * (xe - x)]);
      c.strokeStyle = farbe; c.lineWidth = 2.5; c.setLineDash([]); c.beginPath(); pkt.forEach(([a, b], i) => i ? c.lineTo(W.X(a), W.Y(b)) : c.moveTo(W.X(a), W.Y(b))); c.stroke();
      return { x, y, s };   // Austritt hinter der letzten Linse
    };
    const pfeilObj = (W, x, hoehe, farbe, gestr) => { c.setLineDash(gestr ? [7, 6] : []); L.pfeil(c, W.X(x), W.Y(0), W.X(x), W.Y(hoehe), farbe, 4, 14); c.setLineDash([]); };
    v.loop(dt => {
      zeit += dt; if (art === 'bank') { c.clearRect(0, 0, C.w, C.h); zeichneBank(); return; }
      const W = welt(), ink = L.farbe('text'), Ls = linsen(), st = abbildung(); c.clearRect(0, 0, C.w, C.h); L.mal.schemaFlaeche(c, C.w, C.h, { raster: true, ton: 'phy' }); /* Strahlengang auf der Schemafläche (Labor-Look T3) */
      c.strokeStyle = L.farbe('muted'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, W.Y(0)); c.lineTo(C.w, W.Y(0)); c.stroke(); // optische Achse
      // Linsen und Brennpunkte
      for (const l of Ls) { const X = W.X(l.x), hh = Math.min(C.h * .4, 180); linseGlas(c, X, W.Y(0), hh, 12, l.f > 0, false);
        for (const [xx, t] of [[l.x - l.f, 'F'], [l.x + l.f, "F'"], [l.x - 2 * l.f, '2F'], [l.x + 2 * l.f, "2F'"]]) { if (zwei() && t.startsWith('2')) continue; const X2 = W.X(xx); if (X2 < 0 || X2 > C.w) continue; c.fillStyle = ink; c.beginPath(); c.arc(X2, W.Y(0), 4, 0, 7); c.fill(); c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText(t, X2, W.Y(0) + 22); } }
      const farben = ['#ef4444', '#16a34a', L.mal.hd('#2563eb', '#60a5fa')];
      if (art === 'fernrohr') { // Lichtbündel von einem fernen Stern (parallel, schräg)
        const s0 = -Math.tan(2 * Math.PI / 180);
        [-2.5, 0, 2.5].forEach((y0, i) => { const e = strahl(W, W.x0, y0 - s0 * (0 - W.x0) * 1 + 0 * i, s0, farben[i], Ls); void e; });
        const y1 = Ls[0].f * s0; c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(W.X(Ls[0].x + Ls[0].f), W.Y(y1), 5, 0, 7); c.fill();
        c.fillStyle = ink; c.font = L.mal.schrift('status'); c.textAlign = 'left'; c.fillText('Zwischenbild in der Brennebene', W.X(Ls[0].x + Ls[0].f) + 8, W.Y(y1) + 20);
        c.fillText(`Vergrößerung V = f₁ : f₂ = ${Ls[0].f} cm : ${Ls[1].f} cm = ${zk(Ls[0].f / Ls[1].f, 1)}`, 20, 30);
        gesehen.add('fernrohr'); return;
      }
      // Gegenstand
      pfeilObj(W, -g, G, '#f59e0b', false);
      // drei Hauptstrahlen vom Gegenstandspunkt
      const l0 = Ls[0], P = [-g, G];
      const s1 = 0, s2 = (0 - G) / (l0.x + g), sF = (0 - G) / ((l0.x - l0.f) + g); // parallel, Mittelpunkt, Brennpunkt
      const aus = [s1, s2, sF].map((s, i) => isFinite(s) ? strahl(W, P[0], P[1], s, farben[i], Ls) : null);
      const ende = st.at(-1);
      if (ende && isFinite(ende.b)) {
        const virtuell = ende.b < 0;
        if (virtuell) { c.setLineDash([6, 6]); c.lineWidth = 1.5; aus.forEach((a, i) => { if (!a) return; c.strokeStyle = farben[i]; c.beginPath(); c.moveTo(W.X(a.x), W.Y(a.y)); c.lineTo(W.X(ende.x), W.Y(a.y + a.s * (ende.x - a.x))); c.stroke(); }); c.setLineDash([]); }
        if (st.length > 1 && isFinite(st[0].b)) pfeilObj(W, st[0].x, st[0].B, '#a855f7', st[0].b < 0);
        if (Math.abs(ende.B) < 200) pfeilObj(W, ende.x, ende.B, '#a855f7', virtuell);
      }
      c.fillStyle = ink; c.font = L.mal.schrift('status'); c.textAlign = 'left';
      const e = st[0]; if (!zwei()) { gesehen.add(art + ':' + (g > 2 * f ? 'g>2f' : g === 2 * f ? 'g=2f' : g > f ? 'f<g<2f' : g === f ? 'g=f' : 'g<f'));
        c.fillText(isFinite(e.b) ? `g = ${zk(g, 1)} cm   b = ${z(e.b, 1)} cm   G = ${zk(G, 1)} cm   B = ${z(Math.abs(e.B), 1)} cm` : `g = ${zk(g, 1)} cm = f: kein Bild (Strahlen laufen parallel)`, 20, 30);
        c.fillText(eigenschaften(e), 20, 54); c.fillStyle = L.farbe('muted'); c.fillText('Gegenstand (Pfeil) mit dem Finger verschieben', 20, C.h - 18); }
      else { const M = st.at(-1); gesehen.add('mikroskop'); c.fillText(`Objektiv f₁ = 2 cm, Okular f₂ = 5 cm, Abstand 16 cm. Gesamtvergrößerung des Bildes: ${zk(Math.abs(M.B / G), 1)}-fach`, 20, 30); c.fillText('Zwischenbild (reell, umgekehrt) – das Okular wirkt wie eine Lupe: Endbild virtuell', 20, 54); }
    });
    const eigenschaften = e => { if (!isFinite(e.b)) return 'Kein Bild.'; const m = Math.abs(e.B / e.G);
      return (e.b > 0 ? 'reell (auffangbar), ' : 'virtuell (nicht auffangbar), ') + (e.B < 0 ? 'umgekehrt, ' : 'aufrecht, ') + (Math.abs(m - 1) < 0.01 ? 'gleich groß' : m > 1 ? 'vergrößert' : 'verkleinert'); };
    const gSl = v.slider({ label: 'Gegenstandsweite g', min: 1, max: 60, step: 0.5, wert: g, einheit: 'cm', format: x => zk(x, 1), onInput: x => { g = x; } });
    const einzel = h('div'), zweiInfo = h('div'), bankKnopf = h('div', {}, v.wahl([[false, 'Strahlen aus'], [true, 'Strahlen einblenden']], strahlenAn, w => { strahlenAn = w; }));
    einzel.append(v.slider({ label: 'Brennweite |f|', min: 2, max: 20, step: 1, wert: f, einheit: 'cm', onInput: x => { f = x; } }), gSl,
      v.slider({ label: 'Gegenstandsgröße G', min: 1, max: 8, step: 0.5, wert: G, einheit: 'cm', format: x => zk(x, 1), onInput: x => { G = x; } }),
      h('div', { class: 'reihe' }, v.knopf('📏 Messwert speichern', () => {
        if (art === 'bank') { const st = bankZustand(); if (!st.scharf) return L.toast('Erst den Schirm verschieben, bis das Bild scharf ist.'); messungen.push({ f, g, b: schirm, G, B: st.B }); return L.toast(`Gespeichert: g = ${zk(g, 1)} cm, b = ${zk(schirm, 1)} cm (gemessen)`); }
        const e = abbildung()[0]; if (!isFinite(e.b)) return L.toast('Bei g = f entsteht kein Bild.'); messungen.push({ f: art === 'zerstreu' ? -f : f, g, b: e.b, G, B: e.B }); L.toast(`Gespeichert: g = ${zk(g, 1)} cm, b = ${z(e.b, 1)} cm`); }, 'prim'), v.knopf('Messreihe löschen', () => { messungen = []; })),
      bankKnopf);
    zweiInfo.append(v.text('Mikroskop: Das Objektiv erzeugt ein vergrößertes, reelles Zwischenbild. Das Okular vergrößert es wie eine Lupe noch einmal. Fernrohr (Kepler): Das Objektiv bildet ferne Gegenstände in seiner Brennebene ab, das Okular macht daraus wieder paralleles Licht unter größerem Winkel.'));
    const zeige = () => { einzel.style.display = zwei() ? 'none' : ''; zweiInfo.style.display = zwei() ? '' : 'none'; bankKnopf.style.display = art === 'bank' ? '' : 'none'; if (art === 'mikroskop') { g = 2.4; G = 0.5; } else if (!zwei() && G < 1) { G = 4; g = 25; gSl.setze(g); } };
    v.regler.append(v.titel('Anordnung'), v.wahl([['bank', '🕯 Optische Bank'], ['sammel', 'Sammellinse (Konstruktion)'], ['zerstreu', 'Zerstreuungslinse'], ['mikroskop', 'Mikroskop'], ['fernrohr', 'Fernrohr']], art, w => { art = w; zeige(); }), einzel, zweiInfo,
      v.text('Optische Bank: wie im Physikraum – Kerze und Schirm verschieben, bis das Bild scharf ist. Konstruktion: rot Parallelstrahl, grün Mittelpunktstrahl, blau Brennpunktstrahl; gestrichelt = rückwärts verlängert (virtuelles Bild).'));
    zeige();
    v.schritte([
      { text: '<b>Optische Bank</b>, f = 10 cm, Kerze bei <b>30 cm</b>. Verschiebe den <b>Schirm</b>, bis das Kerzenbild <b>scharf</b> ist. Wie ist das Bild?', ziel: 'Scharfes Bild bei g > 2f.', pruef: () => gesehen.has('bank:scharf:g>2f'), tipp: 'Langsam schieben und auf den vergrößerten Schirm rechts achten. Das scharfe Bild steht auf dem Kopf.' },
      { text: 'Stelle die Kerze zwischen <b>f und 2f</b> (z. B. 15 cm) und suche wieder das scharfe Bild. Was ändert sich?', ziel: 'Scharfes Bild bei f < g < 2f.', pruef: () => gesehen.has('bank:scharf:f<g<2f') },
      { text: 'Stelle die Kerze <b>näher als f</b> an die Linse. Findest du noch ein Bild auf dem Schirm? Wechsle zu „Sammellinse (Konstruktion)“: Dort siehst du, warum – die Linse wirkt als <b>Lupe</b>.', ziel: 'g < f in der Konstruktion ansehen.', pruef: () => gesehen.has('sammel:g<f'), tipp: 'Die Strahlen laufen hinter der Linse auseinander. Verlängert man sie rückwärts, treffen sie sich vor der Linse: virtuelles Bild.' },
      { text: 'Speichere mindestens <b>drei Messwerte</b> (verschiedene g) mit 📏.', ziel: 'Drei Messwerte speichern.', pruef: () => messungen.length >= 3 },
      { text: 'Probiere die <b>Zerstreuungslinse</b>. Welche Bilder entstehen hier immer?', pruef: () => [...gesehen].some(x => x.startsWith('zerstreu')) },
      { text: 'Sieh dir <b>Mikroskop</b> und <b>Fernrohr</b> an: Wo liegt das Zwischenbild?', pruef: () => gesehen.has('mikroskop') && gesehen.has('fernrohr') },
      { text: 'Öffne die <b>📊 Auswertung</b> und prüfe die Linsengleichung.' }
    ]);
    v.auswertung(() => [
      messungen.length ? v.tabelle(['f', 'g', 'b', '1/g + 1/b', '1/f'], messungen.map(m => [zk(m.f, 1) + ' cm', zk(m.g, 1) + ' cm', z(m.b, 1) + ' cm', z(1 / m.g + 1 / m.b, 3) + ' 1/cm', z(1 / m.f, 3) + ' 1/cm'])) : v.text('Noch keine Messwerte (📏 Messwert speichern).'),
      v.tabelle(['Gegenstandsweite', 'Bild bei der Sammellinse'], [['g > 2f', 'reell, umgekehrt, verkleinert (Fotoapparat, Auge)'], ['g = 2f', 'reell, umgekehrt, gleich groß'], ['f < g < 2f', 'reell, umgekehrt, vergrößert (Beamer, Projektor)'], ['g = f', 'kein Bild'], ['g < f', 'virtuell, aufrecht, vergrößert (Lupe)']]),
      v.merke('Linsengleichung:', '1/f = 1/g + 1/b. Abbildungsmaßstab: B : G = b : g.'),
      v.merke('Zerstreuungslinse:', 'Sie erzeugt immer ein virtuelles, aufrechtes und verkleinertes Bild (z. B. Brille bei Kurzsichtigkeit).'),
      v.merke('Hauptstrahlen:', 'Parallelstrahl wird zum Brennpunktstrahl, Brennpunktstrahl wird zum Parallelstrahl, der Mittelpunktstrahl geht ungebrochen durch die Linse.')]);
    v.intern = { abb: (a, ff, gg, GG) => { art = a; f = ff; g = gg; G = GG; return abbildung(); }, bank: (gg, ss) => { art = 'bank'; f = 10; g = gg; schirm = ss; G = 4; return bankZustand(); } };
  }
});

// =====================================================================
// Schiefe Ebene: F_H = m·g·sin α, F_N = m·g·cos α, F_R = μ·F_N.
// Liegen bleiben, solange F_H ≤ μ_H·F_N (Haftreibung); sonst a = g·(sin α − μ_G·cos α).
// =====================================================================
const REIBUNG = { holz: ['Holz auf Holz', 0.5, 0.3], stahl: ['Stahl auf Stahl', 0.15, 0.10], gummi: ['Gummi auf Beton', 0.9, 0.7], eis: ['Stahl auf Eis', 0.03, 0.01], ohne: ['ohne Reibung', 0, 0] };
L.versuch({ id: 'schiefeebene', fach: 'physik', bereich: 'Mechanik', icon: '📐', titel: 'Schiefe Ebene & Reibung', jg: '8–10',
  kurz: 'Gewichtskraft zerlegen in Hangabtriebs- und Normalkraft; Haft- und Gleitreibung; wann rutscht der Klotz, wie schnell wird er?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let alpha = 20, m = 1, mat = 'holz', s = 0, vv = 0, t = 0, laeuft = false, laeufe = [];
    const LAENGE = 1.5;
    const kraefte = () => { const a = alpha * Math.PI / 180, FG = m * G_ERDE, FH = FG * Math.sin(a), FN = FG * Math.cos(a), [, mH, mG] = REIBUNG[mat];
      const rutscht = FH > mH * FN + 1e-9, FR = rutscht ? mG * FN : FH, acc = rutscht ? G_ERDE * (Math.sin(a) - mG * Math.cos(a)) : 0; return { FG, FH, FN, FR, rutscht, acc, mH, mG }; };
    const start = () => { s = 0; vv = 0; t = 0; const k = kraefte(); if (!k.rutscht) { L.toast('Der Klotz bleibt liegen: Die Haftreibung hält ihn fest.'); laeufe.push({ alpha, m, mat, liegt: true }); v.aktualisiere(); return; } laeuft = true; };
    v.loop(dt => {
      const k = kraefte();
      if (laeuft) { for (let i = 0; i < 20; i++) { const d = dt / 20; vv += k.acc * d; s += vv * d; t += d; if (s >= LAENGE) { laeuft = false; laeufe.push({ alpha, m, mat, t: t - (s - LAENGE) / Math.max(vv, 1e-9), v: vv, acc: k.acc }); s = LAENGE; v.aktualisiere(); break; } } }
      const W = C.w, H = C.h, ink = L.farbe('text'), a = alpha * Math.PI / 180; c.clearRect(0, 0, W, H); L.mal.labor(c, W, H, .93, { raum: true }); /* Laborwand und Tisch als Hintergrund */
      const bx = 90, by = H - 112, lpx = Math.min(W - 200, (H - 180) / Math.max(Math.sin(a), 0.2)), tx = bx + lpx * Math.cos(a), ty = by - lpx * Math.sin(a);
      /* Unterbau auf dem Labortisch: lackierte Grundplatte mit Fase oben, dunkler Unterkante und Gummifüßen */
      const tischO = H * .93, ubx = bx - 30, ubw = tx - bx + 50; L.mal.schatten(c, ubx + ubw / 2, tischO + 1, ubw * 1.04, 6, .35);
      c.fillStyle = '#111827'; for (const fx of [ubx + 18, ubx + ubw - 48]) { L.rr(c, fx, tischO - 6, 30, 6, 2); c.fill(); }
      const ug = c.createLinearGradient(0, by, 0, tischO - 4); ug.addColorStop(0, '#7b8796'); ug.addColorStop(.08, '#5d6978'); ug.addColorStop(.7, '#3a4452'); ug.addColorStop(1, '#262e39'); c.fillStyle = ug; L.rr(c, ubx, by, ubw, tischO - 4 - by, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(ubx + 2, by, ubw - 4, 1.6); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(ubx + 2, by + 2, ubw - 4, 5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(ubx + 2, tischO - 6, ubw - 4, 2);
      // Rampe als Keil (Holz), Oberfläche je nach Materialpaarung; Klotz aus dem passenden Material
      const STIL = { holz: ['#b98a52', '#d7a96b', '#8a5a2b'], stahl: ['#9aa4b1', '#e2e8f0', '#5b6573'], gummi: ['#9ca3af', '#4b5563', '#1f2937'], eis: ['#bfe6fb', '#e2e8f0', '#5b6573'], ohne: ['#e5e7eb', '#cbd5e1', '#64748b'] }[mat];
      L.mal.schatten(c, (bx + tx) / 2, by + 4, (tx - bx) * 1.05, 7, .3);
      L.mal.holz(c, k2 => { k2.beginPath(); k2.moveTo(bx, by); k2.lineTo(tx, by); k2.lineTo(tx, ty); k2.closePath(); }, bx, Math.min(ty, by - 2), tx - bx, Math.max(2, by - ty));
      c.save(); c.translate(bx, by); c.rotate(-a); const fg2 = c.createLinearGradient(0, -7, 0, 2); fg2.addColorStop(0, mat === 'holz' ? 'rgba(255,240,210,.0)' : STIL[0]); fg2.addColorStop(1, mat === 'holz' ? 'rgba(120,70,25,.0)' : STIL[2]); c.fillStyle = fg2; c.fillRect(0, -6, lpx, 7);
      if (mat === 'eis') { c.fillStyle = 'rgba(255,255,255,.75)'; for (let x = 20; x < lpx; x += 46) c.fillRect(x, -5, 18, 1.5); }
      if (mat === 'gummi') { c.fillStyle = 'rgba(40,45,52,.35)'; for (let x = 6; x < lpx; x += 7) c.fillRect(x, -5 + (x * 7 % 5), 1.6, 1.6); } /* Betonporen */
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, mat === 'holz' ? -.8 : -6.5, lpx, 1.2); c.restore(); /* Glanzkante der Lauffläche */
      /* Keil räumlich: unten etwas dunkler, senkrechte Rückseite als Stirnholz-Kante */
      c.save(); c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, by); c.lineTo(tx, ty); c.closePath(); c.clip(); const kd = c.createLinearGradient(0, ty, 0, by); kd.addColorStop(0, 'rgba(255,240,215,.12)'); kd.addColorStop(1, 'rgba(60,30,8,.22)'); c.fillStyle = kd; c.fillRect(bx, ty, tx - bx, by - ty);
      const sk2 = c.createLinearGradient(tx - 14, 0, tx, 0); sk2.addColorStop(0, 'rgba(60,30,8,0)'); sk2.addColorStop(1, 'rgba(60,30,8,.3)'); c.fillStyle = sk2; c.fillRect(tx - 14, ty, 14, by - ty); c.restore();
      /* Anschlag unten: Metallwinkel mit Schraube */
      c.fillStyle = L.pg.verlauf(c, bx - 5, 0, bx + 5, 0, L.pg.STAHL); c.fillRect(bx - 5, by - 20, 10, 20); c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = .8; c.strokeRect(bx - 5, by - 20, 10, 20); c.fillStyle = '#4b5563'; c.beginPath(); c.arc(bx, by - 12, 2, 0, 7); c.fill();
      c.strokeStyle = L.mal.farbe('text'); c.lineWidth = 2.5; c.beginPath(); c.arc(bx, by, 60, -a, 0); c.stroke(); L.mal.schild(c, `α = ${alpha}°`, bx + 68, by - 14, {});
      // Klotz: entlang der Ebene von oben (s = 0) nach unten
      const frac = 1 - s / LAENGE * 0.85 - 0.08, kx = bx + lpx * frac * Math.cos(a), ky = by - lpx * frac * Math.sin(a), gr = 44 + m * 8;
      if (laeuft && vv > .2) { c.save(); c.translate(kx, ky); c.rotate(-a); c.strokeStyle = 'rgba(148,163,184,.5)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const yy = -gr * (.2 + i * .2); c.beginPath(); c.moveTo(gr / 2 + 6, yy); c.lineTo(gr / 2 + 6 + Math.min(60, vv * 18), yy); c.stroke(); } c.restore(); } // Bewegungsstriche
      c.save(); c.translate(kx, ky); c.rotate(-a); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-gr / 2 + 4, -gr + 4, gr, gr);
      const kg2 = c.createLinearGradient(0, -gr, 0, 0); kg2.addColorStop(0, STIL[1]); kg2.addColorStop(1, STIL[2]); c.fillStyle = kg2; L.rr(c, -gr / 2, -gr, gr, gr, 4); c.fill();
      if (mat === 'holz') { c.strokeStyle = 'rgba(110,65,25,.35)'; c.lineWidth = 1.2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-gr / 2, -gr + i * gr / 6); c.bezierCurveTo(-gr / 6, -gr + i * gr / 6 + 3, gr / 6, -gr + i * gr / 6 - 3, gr / 2, -gr + i * gr / 6); c.stroke(); } }
      else if (mat === 'gummi') { c.fillStyle = 'rgba(255,255,255,.06)'; for (let q = 0; q < 60; q++) c.fillRect(-gr / 2 + (q * 37 % gr), -gr + (q * 53 % gr), 1.5, 1.5); } /* matte Gummioberfläche */
      else { c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .8; for (let q = 4; q < gr; q += 3.2) { c.beginPath(); c.moveTo(-gr / 2 + 2, -gr + q); c.lineTo(gr / 2 - 2, -gr + q + .6); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-gr / 2 + 3, -gr + 3, gr - 6, gr * .14); } /* gebürsteter Stahl */
      /* Fasen: Kante oben/links im Licht, rechts/unten im Schatten */
      c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-gr / 2 + 1, -gr + 1, gr - 2, 2.2); c.fillRect(-gr / 2 + 1, -gr + 1, 2.2, gr - 2);
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(gr / 2 - 3.2, -gr + 2, 2.2, gr - 3); c.fillRect(-gr / 2 + 2, -3.2, gr - 3, 2.2);
      c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; L.rr(c, -gr / 2, -gr, gr, gr, 4); c.stroke();
      c.fillStyle = mat === 'gummi' ? '#fff' : mat === 'holz' ? '#3b2410' : '#1f2937'; c.font = '700 13px Segoe UI'; c.textAlign = 'center'; c.fillText(zk(m, 1) + ' kg', 0, -gr * .78); c.restore();
      // Kräfte (Längen maßstabsgerecht relativ zur Gewichtskraft). F_G, F_H, F_N greifen im Schwerpunkt an, die Reibungskraft F_R an der Auflagefläche.
      const mx = kx - Math.sin(a) * gr / 2, my = ky - Math.cos(a) * gr / 2, sk = 100 / k.FG, dk = L.dunkel();
      /* Kraftschilder und -pfeile in den Bedeutungsfarben des Labors (M.KRAFT), im dunklen Design eine Stufe heller */
      const KM = L.mal, KF = f => KM.hd(f, KM.mischen(f, '#fff', .22)), fG = KF(KM.KRAFT.gewicht), fH = KF(KM.KRAFT.zug), fN = KF(KM.KRAFT.normal), fR = KF(KM.KRAFT.reibung);
      const schild = (txt, x, y, farbe, aus) => KM.schild(c, txt, x, y, { farbe, al: aus === 'rechts' ? 'right' : aus === 'mitte' ? 'center' : 'left' });
      const ende = (x0, y0, dx, dy, len) => [x0 + dx * len * sk, y0 + dy * len * sk];
      const [gX, gY] = ende(mx, my, 0, 1, k.FG), [hX, hY] = ende(mx, my, -Math.cos(a), Math.sin(a), k.FH), [nX, nY] = ende(mx, my, Math.sin(a), Math.cos(a), k.FN);
      c.setLineDash([5, 5]); c.strokeStyle = dk ? 'rgba(226,232,240,.5)' : 'rgba(15,23,42,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gX, gY); c.lineTo(hX, hY); c.moveTo(gX, gY); c.lineTo(nX, nY); c.stroke(); c.setLineDash([]); // Kräfteparallelogramm
      if (k.FH * sk > 3) L.pfeil(c, mx, my, hX, hY, fH, 4, 13); if (k.FN * sk > 3) L.pfeil(c, mx, my, nX, nY, fN, 4, 13); L.pfeil(c, mx, my, gX, gY, fG, 4, 13);
      const rx0 = kx, ry0 = ky, [rX, rY] = ende(rx0, ry0, Math.cos(a), -Math.sin(a), k.FR); if (k.FR * sk > 3) L.pfeil(c, rx0, ry0, rX, rY, fR, 4, 13);
      c.fillStyle = dk ? '#e5e7eb' : '#0f172a'; c.beginPath(); c.arc(mx, my, 3.5, 0, 7); c.fill();
      schild(`F_G = ${z(k.FG, 1)} N`, gX - 10, gY + 6, fG, 'rechts');
      if (k.FN * sk > 3) schild(`F_N = ${z(k.FN, 1)} N`, nX + 10, nY + 16, fN, 'links');
      if (k.FH * sk > 3) schild(`F_H = ${z(k.FH, 1)} N`, hX - 8, hY + 16, fH, 'rechts');
      if (k.FR * sk > 3) schild(`F_R = ${z(k.FR, 1)} N`, rX + 8, rY - 16, fR, 'links');
      void ink; KM.status(c, k.rutscht ? `rutscht: a = ${z(k.acc, 2)} m/s²` : 'bleibt liegen (Haftreibung)', `t = ${z(t, 2)} s   v = ${z(vv, 2)} m/s   Weg ${z(s, 2)} m von ${zk(LAENGE, 1)} m`, { k: KM.skala(W, H) });
    });
    v.regler.append(v.slider({ label: 'Neigungswinkel α', min: 0, max: 60, step: 1, wert: alpha, einheit: '°', onInput: x => { alpha = x; laeuft = false; s = vv = t = 0; } }),
      v.slider({ label: 'Masse m', min: 0.5, max: 5, step: 0.5, wert: m, einheit: 'kg', format: x => zk(x, 1), onInput: x => { m = x; laeuft = false; s = vv = t = 0; } }),
      v.titel('Oberflächen (Richtwerte μ_Haft / μ_Gleit)'), v.wahl(Object.entries(REIBUNG).map(([k, r]) => [k, `${r[0]} (${zk(r[1], 2)} / ${zk(r[2], 2)})`]), mat, w => { mat = w; laeuft = false; s = vv = t = 0; }),
      h('div', { class: 'reihe' }, v.knopf('▶ Loslassen', start, 'prim'), v.knopf('↺ Nach oben', () => { laeuft = false; s = vv = t = 0; })),
      v.text('Die Pfeillängen sind maßstabsgerecht im Verhältnis zur Gewichtskraft. Länge der Bahn: 1,5 m.'));
    v.schritte([
      { text: 'Holz auf Holz, <b>α = 20°</b>. Tippe ▶ Loslassen. Was passiert – und warum?', pruef: () => laeufe.some(l => l.mat === 'holz' && l.alpha === 20) },
      { text: 'Vergrößere α, bis der Klotz gerade <b>zu rutschen beginnt</b>. Das ist der Grenzwinkel.', ziel: 'Holz rutscht.', pruef: () => laeufe.some(l => l.mat === 'holz' && !l.liegt), tipp: 'Beim Grenzwinkel ist F_H gerade so groß wie die größte Haftreibungskraft: tan α = μ_Haft.' },
      { text: 'Ändere bei gleichem Winkel die <b>Masse</b>. Ändert sich die Rutschzeit?', ziel: 'Gleicher Winkel, andere Masse.', pruef: () => { const r = laeufe.filter(l => !l.liegt); return r.some(a => r.some(b => a.alpha === b.alpha && a.mat === b.mat && a.m !== b.m)); } },
      { text: 'Vergleiche die <b>Oberflächen</b> (z. B. Eis) bei gleichem Winkel.', ziel: 'Gleicher Winkel, andere Oberfläche.', pruef: () => { const r = laeufe.filter(l => !l.liegt); return r.some(a => r.some(b => a.alpha === b.alpha && a.mat !== b.mat)); } },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => { const k = kraefte(), out = [];
      out.push(v.tabelle(['Kraft', 'Formel', 'Wert'], [['Gewichtskraft F_G', 'm · g', z(k.FG, 2) + ' N'], ['Hangabtriebskraft F_H', 'F_G · sin α', z(k.FH, 2) + ' N'], ['Normalkraft F_N', 'F_G · cos α', z(k.FN, 2) + ' N'], ['größte Haftreibung', 'μ_Haft · F_N', z(k.mH * k.FN, 2) + ' N'], ['Gleitreibung F_R', 'μ_Gleit · F_N', z(k.mG * k.FN, 2) + ' N']]));
      const r = laeufe.filter(l => !l.liegt); if (r.length) out.push(v.tabelle(['α', 'm', 'Oberfläche', 'a', 't gemessen', 't = √(2s:a)'], r.slice(-8).map(l => [l.alpha + '°', zk(l.m, 1) + ' kg', REIBUNG[l.mat][0], z(l.acc, 2) + ' m/s²', z(l.t, 2) + ' s', z(Math.sqrt(2 * LAENGE / l.acc), 2) + ' s'])));
      out.push(v.merke('Grenzwinkel:', `Der Klotz rutscht, wenn tan α > μ_Haft. Für ${REIBUNG[mat][0]}: α_G = arctan ${zk(REIBUNG[mat][1], 2)} ≈ ${z(Math.atan(REIBUNG[mat][1]) * 180 / Math.PI, 1)}°.`),
        v.merke('Beschleunigung:', 'a = g · (sin α − μ_Gleit · cos α). Die Masse kürzt sich heraus – schwere und leichte Klötze rutschen gleich schnell (bei gleicher Oberfläche).'),
        v.merke('Merke:', 'Die Haftreibung ist größer als die Gleitreibung: Einen Gegenstand in Bewegung zu setzen ist schwerer, als ihn in Bewegung zu halten.'));
      return out; });
    v.intern = { k: (aa, mm, ma) => { alpha = aa; m = mm; mat = ma; return kraefte(); } };
  }
});

// =====================================================================
// Stöße auf der Luftkissenbahn: Impulserhaltung m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'.
// Elastisch: auch die Bewegungsenergie bleibt erhalten. Unelastisch: beide fahren gemeinsam weiter.
// =====================================================================
L.versuch({ id: 'stoesse', fach: 'physik', bereich: 'Mechanik', icon: '🚃', titel: 'Stöße auf der Luftkissenbahn', jg: '9–10',
  kurz: 'Zwei Gleiter stoßen elastisch oder unelastisch zusammen. Geschwindigkeiten messen, Impuls und Bewegungsenergie vergleichen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let m1 = 0.2, m2 = 0.2, v1 = 0.5, v2 = 0, art = 'elastisch', x1, x2, u1, u2, laeuft = false, gestossen = false, t = 0, ergebnis = null, laeufe = [];
    const B = 0.1, BAHN = 2;
    const reset = () => { x1 = 0.3; x2 = 1.2; u1 = v1; u2 = v2; laeuft = false; gestossen = false; t = 0; ergebnis = null; };
    reset();
    const stoss = (a, b, ma, mb) => art === 'elastisch' ? [((ma - mb) * a + 2 * mb * b) / (ma + mb), ((mb - ma) * b + 2 * ma * a) / (ma + mb)] : [(ma * a + mb * b) / (ma + mb), (ma * a + mb * b) / (ma + mb)];
    v.loop(dt => {
      if (laeuft) { const n = 20; for (let i = 0; i < n; i++) { const d = dt / n; x1 += u1 * d; x2 += u2 * d; t += d;
          if (!gestossen && x1 + B >= x2) { const vor = [u1, u2];[u1, u2] = stoss(u1, u2, m1, m2); gestossen = true; x1 = x2 - B; ergebnis = { m1, m2, art, vor, nach: [u1, u2] }; laeufe.push(ergebnis); v.aktualisiere(); }
          if (x1 < 0 || x2 + B > BAHN || t > 12) { laeuft = false; break; } } }
      const W = C.w, H = C.h, ink = L.farbe('text'), sk = (W - 80) / BAHN, X = x => 40 + x * sk, y0 = H * .55; c.clearRect(0, 0, W, H); L.mal.labor(c, W, H, .93, { raum: true }); /* Laborwand und Tisch als Hintergrund */
      // Luftkissenbahn: Aluminiumprofil mit Luftlöchern auf zwei Füßen, Gebläseschlauch links, Endpuffer
      const bahnH = 20, met2 = (x, y, w, hh2, a2, b2, d2) => { const g = c.createLinearGradient(0, y, 0, y + hh2); g.addColorStop(0, a2); g.addColorStop(.45, b2); g.addColorStop(1, d2); c.fillStyle = g; c.fillRect(x, y, w, hh2); };
      /* Füße: verchromte Stangen mit Stellschraube auf gusseisernen Fußplatten */
      [.12, .88].forEach(q => { const fx = X(BAHN * q), ty2 = H * .93; L.mal.schatten(c, fx, ty2 + 1, 80, 5, .3); c.fillStyle = L.pg.verlauf(c, fx - 5, 0, fx + 5, 0, L.pg.STAHL); c.fillRect(fx - 5, y0 + bahnH, 10, ty2 - y0 - bahnH - 10);
        c.fillStyle = L.pg.verlauf(c, 0, ty2 - 12, 0, ty2, ['#5b6470', '#2a313b', '#14181e']); L.rr(c, fx - 28, ty2 - 11, 56, 11, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(fx - 25, ty2 - 10.5, 50, 1.2);
        c.fillStyle = L.pg.verlauf(c, fx - 8, 0, fx + 8, 0, ['#2a313b', '#7b8694', '#1f252d']); L.rr(c, fx - 8, y0 + bahnH + 2, 16, 10, 2); c.fill(); });
      L.mal.schatten(c, X(BAHN / 2), H * .93, BAHN * sk, 6, .25);
      met2(X(-.04), y0, (BAHN + .08) * sk, bahnH, '#f1f4f7', '#a3acb8', '#5f6874'); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(X(-.04), y0 + 1, (BAHN + .08) * sk, 1.5); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X(-.04), y0 + bahnH - 2, (BAHN + .08) * sk, 2);
      c.fillStyle = 'rgba(55,65,81,.75)'; for (let x = 0.025; x < BAHN; x += 0.025) { c.beginPath(); c.arc(X(x), y0 + 6, 1.3, 0, 7); c.fill(); }
      /* Endstücke mit Gummipuffer */
      for (const [ex, s2] of [[X(-.04) - 10, 1], [X(BAHN + .04), -1]]) { c.fillStyle = L.pg.verlauf(c, ex, 0, ex + 10, 0, ['#5b6573', '#2c3440', '#1a1f27']); L.rr(c, ex, y0 - 22, 10, 42, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(ex + 1, y0 - 21, 1.4, 40);
        c.fillStyle = '#111827'; L.rr(c, s2 > 0 ? ex + 10 : ex - 4, y0 - 14, 4, 12, 1.5); c.fill(); }
      L.mal.schlauch(c, [X(-.04) - 8, y0 + 12, X(-.04) - 40, y0 + 30, 30, y0 + 80, 14, H * .93 - 20], [70, 78, 92], 9); /* Schlauch zum Gebläse */
      c.font = '12px Segoe UI'; c.fillStyle = ink; c.textAlign = 'center'; for (let x = 0; x <= BAHN + 1e-9; x += 0.25) { c.fillRect(X(x) - .5, y0 + bahnH, 1, 6); c.fillText(zk(x, 2) + ' m', X(x), y0 + bahnH + 20); }
      const gleiter = (x, m, farbe, dunkel, u, nr) => { const rand = 7, gx = X(x) + rand, gw = B * sk - 2 * rand, gh = 40, gy = y0 - 3; /* je 7 px Rand für die Puffer */
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; for (let k = 0; k < 4; k++) { const xx = gx + 6 + ((k * 13 + t * 300) % (gw - 12)); c.beginPath(); c.moveTo(xx, gy + 1); c.lineTo(xx + 5, gy + 1); c.stroke(); } // Luftpolster
        const g = c.createLinearGradient(0, gy - gh, 0, gy); g.addColorStop(0, farbe); g.addColorStop(1, dunkel); c.fillStyle = g; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy - gh * .55); c.lineTo(gx + gw * .18, gy - gh); c.lineTo(gx + gw * .82, gy - gh); c.lineTo(gx + gw, gy - gh * .55); c.lineTo(gx + gw, gy); c.closePath(); c.fill(); // Reiter (umgedrehtes V über dem Profil)
        /* eloxiertes Aluminium: Schräge links im Licht, rechts im Schatten, Glanzkante oben, dunkle Unterkante */
        c.save(); c.clip(); const sg2 = c.createLinearGradient(gx, 0, gx + gw, 0); sg2.addColorStop(0, 'rgba(255,255,255,.28)'); sg2.addColorStop(.2, 'rgba(255,255,255,.05)'); sg2.addColorStop(.8, 'rgba(0,0,0,.05)'); sg2.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = sg2; c.fillRect(gx, gy - gh, gw, gh);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(gx, gy - 4, gw, 4); c.restore();
        c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(gx + gw * .2, gy - gh + 1, gw * .6, 2); c.strokeStyle = PGv(c, 0, gy - gh, 0, gy, [farbe, dunkel]); c.lineWidth = 1; c.stroke();
        const zus = Math.round((m - 0.1) / 0.05); for (let k = 0; k < zus; k++) { const sx2 = k % 2 ? gx + gw * .72 : gx + gw * .28, lage = Math.floor(k / 2), my2 = gy - gh - 5 - lage * 5; c.fillStyle = PGv(c, sx2 - 9, 0, sx2 + 9, 0, L.pg.STAHL); L.rr(c, sx2 - 9, my2, 18, 5, 2); c.fill(); c.strokeStyle = 'rgba(40,48,58,.7)'; c.lineWidth = .8; c.stroke(); } // Zusatzmassen je 50 g (Stahlscheiben)
        const fh2 = gy - gh - 5 - Math.ceil(zus / 2) * 5; c.fillStyle = L.dunkel() ? '#cbd5e1' : '#1f2937'; c.fillRect(gx + gw / 2 - 1.5, fh2 - 22, 3, 22 + 2); c.fillRect(gx + gw / 2 - 1.5, fh2 - 22, 16, 9); // Fahne für die Lichtschranke
        c.fillStyle = '#fff'; c.font = '700 13px Segoe UI'; c.textAlign = 'center'; c.fillText(`${zk(m * 1000, 0)} g`, gx + gw / 2, gy - 9); c.font = '800 14px Segoe UI'; c.fillText(String(nr), gx + gw / 2, gy - gh * .62);
        const vorne = nr === 1 ? gx + gw : gx, rich = nr === 1 ? 1 : -1;
        if (art === 'elastisch') { c.strokeStyle = '#475569'; c.lineWidth = 2; c.beginPath(); c.ellipse(vorne + rich * 3.5, gy - gh * .45, 3.5, 9, 0, 0, 7); c.stroke(); } // Federpuffer (Stahlbügel)
        else if (nr === 1) { c.fillStyle = '#b45309'; c.beginPath(); c.ellipse(vorne + 3.5, gy - gh * .45, 4, 7, 0, 0, 7); c.fill(); } else { c.strokeStyle = '#475569'; c.lineWidth = 2; c.beginPath(); c.moveTo(vorne, gy - gh * .45); c.lineTo(vorne - 7, gy - gh * .45); c.stroke(); } // Knetmasse und Nadel
        const vy2 = fh2 - 40 - (nr === 2 && Math.abs(x2 - x1) < .3 ? 44 : 0), len = u * 140; /* dicht beieinander: Anzeige von Gleiter 2 höher setzen */ if (Math.abs(len) > 3) L.pfeil(c, gx + gw / 2, vy2, gx + gw / 2 + len, vy2, farbe, 4, 12);
        c.fillStyle = ink; c.font = '600 15px Segoe UI'; c.textAlign = 'center'; c.fillText(`v = ${z(u, 2)} m/s`, gx + gw / 2, vy2 - 14); };
      gleiter(x1, m1, '#3b82f6', '#1e40af', u1, 1); gleiter(x2, m2, '#ef4444', '#991b1b', u2, 2);
      if (ergebnis) { const p0 = m1 * ergebnis.vor[0] + m2 * ergebnis.vor[1], p1 = m1 * ergebnis.nach[0] + m2 * ergebnis.nach[1], e0 = .5 * m1 * ergebnis.vor[0] ** 2 + .5 * m2 * ergebnis.vor[1] ** 2, e1 = .5 * m1 * ergebnis.nach[0] ** 2 + .5 * m2 * ergebnis.nach[1] ** 2;
        c.textAlign = 'left'; c.font = '600 17px Segoe UI'; c.fillStyle = ink;
        c.fillText(`Impuls vorher ${z(p0, 3)} kg·m/s  →  nachher ${z(p1, 3)} kg·m/s`, 20, 34); c.fillText(`Bewegungsenergie vorher ${z(e0 * 1000, 1)} mJ  →  nachher ${z(e1 * 1000, 1)} mJ`, 20, 60); }
    });
    const umst = () => { reset(); };
    v.regler.append(v.titel('Art des Stoßes'), v.wahl([['elastisch', 'elastisch (Federn)'], ['unelastisch', 'unelastisch (Knetmasse)']], art, w => { art = w; umst(); }),
      v.slider({ label: 'Masse Gleiter 1', min: 0.1, max: 0.6, step: 0.05, wert: m1, einheit: 'kg', format: x => zk(x, 2), onInput: x => { m1 = x; umst(); } }),
      v.slider({ label: 'Masse Gleiter 2', min: 0.1, max: 0.6, step: 0.05, wert: m2, einheit: 'kg', format: x => zk(x, 2), onInput: x => { m2 = x; umst(); } }),
      v.slider({ label: 'Geschwindigkeit Gleiter 1', min: 0.1, max: 0.8, step: 0.05, wert: v1, einheit: 'm/s', format: x => zk(x, 2), onInput: x => { v1 = x; umst(); } }),
      v.slider({ label: 'Geschwindigkeit Gleiter 2', min: -0.4, max: 0.3, step: 0.05, wert: v2, einheit: 'm/s', format: x => zk(x, 2), onInput: x => { v2 = x; umst(); } }),
      h('div', { class: 'reihe' }, v.knopf('▶ Start', () => { reset(); laeuft = true; }, 'prim'), v.knopf('↺ Zurück', reset)), v.text('Negative Geschwindigkeit: Gleiter 2 fährt nach links. Die Luftkissenbahn ist reibungsfrei.'));
    v.schritte([
      { text: '<b>Elastischer Stoß, gleiche Massen</b>: Gleiter 2 steht. Starte. Was passiert mit den Geschwindigkeiten?', pruef: () => laeufe.some(l => l.art === 'elastisch' && l.m1 === l.m2 && l.vor[1] === 0) },
      { text: 'Mache Gleiter 2 <b>schwerer</b> und stoße noch einmal elastisch.', pruef: () => laeufe.some(l => l.art === 'elastisch' && l.m2 > l.m1) },
      { text: 'Jetzt <b>unelastisch</b> (Knetmasse): Die Gleiter bleiben zusammen.', pruef: () => laeufe.some(l => l.art === 'unelastisch') },
      { text: 'Öffne die <b>📊 Auswertung</b>: Was bleibt immer gleich, was nicht?' }
    ]);
    v.auswertung(() => { const out = [];
      if (laeufe.length) out.push(v.tabelle(['Stoß', 'm₁ / m₂', 'v₁, v₂ vorher', 'v₁\', v₂\' nachher', 'p vorher → nachher', 'E vorher → nachher'], laeufe.slice(-6).map(l => { const p = (a, b) => l.m1 * a + l.m2 * b, e = (a, b) => (.5 * l.m1 * a * a + .5 * l.m2 * b * b) * 1000;
        return [l.art, `${zk(l.m1 * 1000, 0)} g / ${zk(l.m2 * 1000, 0)} g`, `${z(l.vor[0], 2)}; ${z(l.vor[1], 2)} m/s`, `${z(l.nach[0], 2)}; ${z(l.nach[1], 2)} m/s`, `${z(p(...l.vor), 3)} → ${z(p(...l.nach), 3)} kg·m/s`, `${z(e(...l.vor), 1)} → ${z(e(...l.nach), 1)} mJ`]; })));
      else out.push(v.text('Noch kein Stoß.'));
      out.push(v.merke('Impulserhaltung:', 'Der Gesamtimpuls p = m₁·v₁ + m₂·v₂ ist vor und nach dem Stoß gleich – bei jedem Stoß.'),
        v.merke('Elastischer Stoß:', 'Auch die Bewegungsenergie bleibt erhalten. Bei gleichen Massen tauschen die Gleiter ihre Geschwindigkeiten.'),
        v.merke('Unelastischer Stoß:', 'Ein Teil der Bewegungsenergie wird in innere Energie (Wärme, Verformung) umgewandelt. Die Gleiter fahren gemeinsam weiter.'));
      return out; });
    v.intern = { stoss: (a, b, ma, mb, ar) => { art = ar; return stoss(a, b, ma, mb); } };
  }
});

// =====================================================================
// Resonanz: Federpendel, dessen Aufhängung mit der Erregerfrequenz f_E auf und ab bewegt wird.
// m·x'' = −D·(x − a(t)) − 2·m·γ·x',  a(t) = a₀·sin(ω t);  Eigenfrequenz f₀ = (1/2π)·√(D/m)
// =====================================================================
L.versuch({ id: 'resonanz', fach: 'physik', bereich: 'Akustik & Schwingungen', icon: '〰️', titel: 'Erzwungene Schwingung & Resonanz', jg: '9–10',
  kurz: 'Ein Federpendel wird angeregt. Bei der Eigenfrequenz schwingt es am stärksten – Resonanzkurve aufnehmen, Dämpfung verändern.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let m = 0.2, D = 8, fE = 0.5, daempf = 0.15, x = 0, vx = 0, t = 0, verlauf = [], maxAmp = 0, ampFenster = [], kurve = [];
    const A0 = 0.01; // Erregeramplitude 1 cm
    const f0 = () => Math.sqrt(D / m) / (2 * Math.PI);
    const theorie = f => { const w = 2 * Math.PI * f, w0 = Math.sqrt(D / m); return A0 * w0 * w0 / Math.sqrt((w0 * w0 - w * w) ** 2 + (2 * daempf * w) ** 2); };
    const beschl = (xx, vv, tt) => -D / m * (xx - A0 * Math.sin(2 * Math.PI * fE * tt)) - 2 * daempf * vv;
    v.loop(dt => {
      const n = 40, d = L.clamp(dt, 0, .1) / n; for (let i = 0; i < n; i++) { // Runge-Kutta 4
        const k1x = vx, k1v = beschl(x, vx, t), k2x = vx + k1v * d / 2, k2v = beschl(x + k1x * d / 2, vx + k1v * d / 2, t + d / 2), k3x = vx + k2v * d / 2, k3v = beschl(x + k2x * d / 2, vx + k2v * d / 2, t + d / 2), k4x = vx + k3v * d, k4v = beschl(x + k3x * d, vx + k3v * d, t + d);
        x += d / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); vx += d / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); t += d; }
      verlauf.push([t, x, A0 * Math.sin(2 * Math.PI * fE * t)]); if (verlauf.length > 600) verlauf.shift();
      ampFenster.push([t, Math.abs(x)]); const per = Math.max(1 / fE, 1); while (ampFenster.length && ampFenster[0][0] < t - per * 1.2) ampFenster.shift(); maxAmp = Math.max(...ampFenster.map(p => p[1]));
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H); L.mal.labor(c, W, H, .93, { raum: true }); /* Laborwand und Tisch als Hintergrund */
      const ax = W * .22, sk = Math.min(1800, (H * .27) / Math.max(0.02, maxAmp + A0)), phE = 2 * Math.PI * fE * t, aufh0 = 150, aufh = aufh0 - A0 * Math.sin(phE) * sk, ruh = H * .57, ym = ruh - x * sk, dk = L.dunkel();
      // Stativ mit Motor: Exzenterscheibe dreht, Kurbelschleife bewegt die Aufhängung der Feder auf und ab
      const sx0 = ax - 120, tischY = H * .93, dz = aufh0 - 46, rP = A0 * sk, rS = Math.max(16, rP + 8);
      L.mal.schatten(c, sx0 + 15, tischY + 2, 150, 6, .32); c.fillStyle = PGv(c, 0, tischY - 13, 0, tischY + 1, ['#5b6470', '#3a414d', '#252a33', '#171b21']); L.rr(c, sx0 - 50, tischY - 13, 130, 14, 3.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(sx0 - 46, tischY - 12.5, 122, 1.3); /* gusseiserne Stativplatte */
      const sg =c.createLinearGradient(sx0 - 5, 0, sx0 + 5, 0); sg.addColorStop(0, '#6b7685'); sg.addColorStop(.45, '#d5dce4'); sg.addColorStop(1, '#5c6673'); c.fillStyle = sg; c.fillRect(sx0 - 5, dz - 40, 10, tischY - dz + 30);
      c.fillStyle = PGv(c, 0, dz - 2, 0, dz + 4, L.pg.STAHL); c.fillRect(sx0 + 8, dz - 2, ax - sx0 - 36, 6); L.pg.muffe(c, sx0, dz + 1, .9);
      /* Motorgehäuse: lackiertes Blech mit Fase, Lüftungsschlitzen und Schatten */
      c.fillStyle = 'rgba(0,0,0,.22)'; L.rr(c, ax - 31, dz - 22, 68, 52, 8); c.fill();
      c.fillStyle = PGv(c, 0, dz - 26, 0, dz + 26, ['#b5c0cc', '#7d8a99', '#4a5563', '#2e3640']); L.rr(c, ax - 34, dz - 26, 68, 52, 8); c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(ax - 28, dz - 25, 56, 1.4); c.fillStyle = 'rgba(0,0,0,.4)'; for (let k = 0; k < 5; k++) { c.fillRect(ax + 14, dz - 18 + k * 8, 14, 3); } c.fillStyle = 'rgba(255,255,255,.2)'; for (let k = 0; k < 5; k++) c.fillRect(ax + 14, dz - 15 + k * 8, 14, 1); // Motorgehäuse mit Lüftungsschlitzen
      /* Exzenterscheibe aus Aluminium (Drehung an den Speichen sichtbar) */
      { const eg = c.createRadialGradient(ax - rS * .35, dz - rS * .4, 1, ax, dz, rS); eg.addColorStop(0, '#ffffff'); eg.addColorStop(.6, '#d5dce4'); eg.addColorStop(1, '#8a96a4'); c.fillStyle = eg; c.beginPath(); c.arc(ax, dz, rS, 0, 7); c.fill(); c.strokeStyle = '#4b5563'; c.lineWidth = 2; c.stroke(); }
      c.strokeStyle = '#94a3b8'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { const w = phE + k * Math.PI / 3; c.beginPath(); c.moveTo(ax, dz); c.lineTo(ax + Math.cos(w) * rS * .9, dz - Math.sin(w) * rS * .9); c.stroke(); }
      const pinX = ax + rP * Math.cos(phE), pinY = dz - rP * Math.sin(phE); c.fillStyle = '#334155'; c.beginPath(); c.arc(ax, dz, 4, 0, 7); c.fill();
      c.fillStyle = '#b45309'; L.rr(c, ax - rS - 6, pinY - 4, 2 * rS + 12, 8, 3); c.fill(); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(pinX, pinY, 4.5, 0, 7); c.fill(); // Schleife mit Kurbelzapfen
      c.fillStyle = sg; c.fillRect(ax - 3, pinY + 4, 6, aufh - pinY - 4); c.fillStyle = '#475569'; L.rr(c, ax - 14, aufh - 4, 28, 8, 3); c.fill();
      L.mal.text(c, 'Motor (Erreger)', ax + 42, dz + 4, { stufe: 'leicht', halo: true });
      // Schraubenfeder (Windungen als Schrägansicht) und Schlitzgewicht
      const fo = aufh + 4, fu = ym - 30, nW = 16, rF = 13; c.lineCap = 'round';
      for (const hinten of [true, false]) { c.strokeStyle = hinten ? (dk ? '#64748b' : '#6b7280') : (dk ? '#e2e8f0' : '#374151'); c.lineWidth = hinten ? 1.6 : 2.4; c.beginPath();
        for (let i = 0; i <= nW * 24; i++) { const u = i / (nW * 24), w = u * nW * 2 * Math.PI, yy = fo + 6 + (fu - fo - 12) * u + Math.sin(w) * 3, xx = ax + Math.cos(w) * rF, vorn = Math.sin(w) > 0; if (vorn !== hinten) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.stroke(); }
      c.strokeStyle = dk ? '#e2e8f0' : '#374151'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(ax, fo); c.lineTo(ax + rF, fo + 6); c.moveTo(ax + rF, fu - 6); c.lineTo(ax, fu); c.lineTo(ax, ym - 22); c.stroke(); c.lineCap = 'butt';
      /* Hakengewicht: Gewichtsteller (50 g) mit Haken und Stange, darauf geschlitzte Messing-Zusatzscheiben zu je 50 g (Schlitze versetzt) */
      const nS = Math.max(1, Math.round(m / .05)), dh = 7, sw = 22, stl = (nS - 1) * dh + 14, yh = ym - 22, yb = yh + 10 + stl;
      c.strokeStyle = dk ? '#cbd5e1' : '#475569'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(ax, yh + 3, 3, -Math.PI / 2, Math.PI * .9); c.stroke(); /* Haken */
      c.fillStyle = L.pg.verlauf(c, ax - 2, 0, ax + 2, 0, L.pg.STAHL); c.fillRect(ax - 1.6, yh + 6, 3.2, stl + 4); /* Stange */
      const scheibe = (y, b, h, oben) => { c.fillStyle = L.pg.verlauf(c, ax - b, 0, ax + b, 0, ['#6b4f12', '#c9a33c', '#f6e3a1', '#d1aa45', '#7a5a14']); L.rr(c, ax - b, y, 2 * b, h, 2); c.fill(); c.strokeStyle = 'rgba(60,40,5,.55)'; c.lineWidth = .8; c.stroke();
        if (oben) { c.fillStyle = '#e8cf7f'; c.beginPath(); c.ellipse(ax, y, b, 2.6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,40,5,.5)'; c.stroke(); } };
      scheibe(yb, sw + 2, 5, false); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ax - sw - 2, yb + 5, 2 * sw + 4, 1.5); /* Teller */
      for (let k = 1; k < nS; k++) { const y = yb - k * dh; scheibe(y, sw, dh - .6, k === nS - 1); c.fillStyle = 'rgba(40,26,4,.75)'; c.fillRect(ax + (k % 2 ? -sw * .55 : sw * .25) , y + 1, 3, dh - 2.4); } /* Schlitz der Scheibe, abwechselnd versetzt */
      if (nS === 1) { c.fillStyle = '#e8cf7f'; c.beginPath(); c.ellipse(ax, yb, sw + 2, 2.6, 0, 0, 7); c.fill(); }
      L.mal.text(c, zk(m * 1000, 0) + ' g', ax + sw + 10, yb - (nS - 1) * dh / 2 + 2, { stufe: 'leicht', halo: true });
      c.strokeStyle = L.farbe('muted'); c.setLineDash([5, 5]); c.beginPath(); c.moveTo(ax - 80, ruh); c.lineTo(ax + 80, ruh); c.stroke(); c.setLineDash([]); L.mal.text(c, 'Ruhelage', ax + 84, ruh + 4, { stufe: 'leicht', halo: true, farbe: 'muted' });
      // Zeitverlauf rechts: Masse (blau) und Erreger (orange, gestrichelt) – so sieht man auch die Phasenverschiebung
      const gx = W * .44, gw = W * .53, gy = H * .5, KM = L.mal, fMasse = KM.hd('#2563eb', '#60a5fa');
      /* Diagramm in einer Karte (Labor-Look T5): Titel, Legende, Nulllinie */
      { const ky0 = Math.max(70, gy - H * .27 - 58), ky1 = Math.min(H * .9, gy + H * .27 + 16), K = KM.karte(c, gx - 18, ky0, gw + 36, ky1 - ky0, { titel: 'Zeitverlauf der Auslenkung', farbe: 'phy' });
        const ly = ky0 + 50; c.lineWidth = 2.5; c.strokeStyle = fMasse; c.beginPath(); c.moveTo(K.ix, ly - 5); c.lineTo(K.ix + 26, ly - 5); c.stroke(); KM.text(c, 'Masse', K.ix + 32, ly, { stufe: 'achse', farbe: 'text' });
        c.strokeStyle = '#f59e0b'; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(K.ix + 100, ly - 5); c.lineTo(K.ix + 126, ly - 5); c.stroke(); c.setLineDash([]); KM.text(c, 'Erreger (Motor)', K.ix + 132, ly, { stufe: 'achse', farbe: 'text' }); }
      c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gw, gy); c.stroke(); KM.text(c, 'Zeit t →', gx + gw, gy + 16, { stufe: 'achse', al: 'right' });
      if (verlauf.length > 1) { const t0 = verlauf[0][0], t1 = verlauf.at(-1)[0], PX = tt => gx + (tt - t0) / Math.max(1e-6, t1 - t0) * gw;
        c.strokeStyle = '#f59e0b'; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); verlauf.forEach(([tt, , ee], i) => { const py = gy - ee * sk; i ? c.lineTo(PX(tt), py) : c.moveTo(PX(tt), py); }); c.stroke(); c.setLineDash([]);
        c.strokeStyle = fMasse; c.lineWidth = 2.5; c.beginPath(); verlauf.forEach(([tt, xx], i) => { const py = gy - xx * sk; i ? c.lineTo(PX(tt), py) : c.moveTo(PX(tt), py); }); c.stroke(); }
      void ink; KM.status(c, `Eigenfrequenz f₀ = ${z(f0(), 2)} Hz   ·   Erreger f_E = ${z(fE, 2)} Hz`, `Amplitude ≈ ${z(maxAmp * 100, 1)} cm (Erreger: ${zk(A0 * 100, 1)} cm)`, { k: KM.skala(W, H) });
    });
    v.regler.append(v.slider({ label: 'Erregerfrequenz f_E', min: 0.2, max: 2.5, step: 0.05, wert: fE, einheit: 'Hz', format: x => z(x, 2), onInput: x => { fE = x; } }),
      v.slider({ label: 'Masse m', min: 0.1, max: 0.5, step: 0.05, wert: m, einheit: 'kg', format: x => zk(x, 2), onInput: x => { m = x; } }),
      v.slider({ label: 'Federhärte D', min: 2, max: 20, step: 1, wert: D, einheit: 'N/m', onInput: x => { D = x; } }),
      v.titel('Dämpfung'), v.wahl([[0.05, 'schwach (Luft)'], [0.15, 'mittel'], [0.5, 'stark (Öl)']], daempf, w => { daempf = w; }),
      h('div', { class: 'reihe' }, v.knopf('📏 Amplitude merken', () => { kurve.push([fE, maxAmp * 100, daempf]); L.toast(`f_E = ${z(fE, 2)} Hz: ${z(maxAmp * 100, 1)} cm`); }, 'prim'), v.knopf('Messreihe löschen', () => { kurve = []; })),
      v.text('Nach jeder Änderung einige Sekunden warten, bis die Schwingung gleichmäßig ist (eingeschwungen), dann die Amplitude merken.'));
    v.schritte([
      { text: 'Stelle eine <b>kleine Erregerfrequenz</b> ein (z. B. 0,3 Hz). Wie schwingt die Masse im Vergleich zum Motor?', pruef: () => fE <= 0.4 },
      { text: 'Erhöhe f_E langsam bis zur <b>Eigenfrequenz</b> f₀. Was passiert mit der Amplitude?', ziel: 'f_E nahe f₀.', pruef: () => Math.abs(fE - f0()) < 0.06 },
      { text: 'Nimm eine <b>Resonanzkurve</b> auf: Bei mindestens 6 Frequenzen die Amplitude merken (nach dem Einschwingen).', ziel: '6 Messwerte.', pruef: () => kurve.length >= 6 },
      { text: 'Stelle die <b>Dämpfung</b> um und miss erneut in der Nähe von f₀.', pruef: () => new Set(kurve.map(k => k[2])).size >= 2 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => { const pkt = []; for (let f = 0.2; f <= 2.5; f += 0.01) pkt.push([f, theorie(f) * 100]);
      return [v.diagramm({ xLabel: 'Erregerfrequenz in Hz', yLabel: 'Amplitude in cm', xmin: 0, ymin: 0, reihen: [{ name: 'Theorie (aktuelle Dämpfung)', farbe: L.farbe('muted'), punkte: pkt }, { name: 'deine Messwerte', farbe: '#ef4444', punkte: kurve.filter(k => k[2] === daempf).map(k => [k[0], k[1]]).sort((a, b) => a[0] - b[0]), linie: false }], linien: [{ x: f0(), strich: true, farbe: '#16a34a', text: 'f₀' }] }),
        v.merke('Resonanz:', `Stimmt die Erregerfrequenz mit der Eigenfrequenz f₀ = (1/2π)·√(D/m) = ${z(f0(), 2)} Hz überein, schwingt das System mit der größten Amplitude.`),
        v.merke('Dämpfung:', 'Je schwächer die Dämpfung, desto höher und schmaler die Resonanzspitze. Ohne Dämpfung könnte die Amplitude sehr groß werden (Resonanzkatastrophe, z. B. bei Brücken).'),
        v.merke('Beispiele:', 'Musikinstrumente (Resonanzkörper), Schaukel anstoßen, Weinglas zerspringt beim passenden Ton, schwingende Brücken.')]; });
    v.intern = { theorie: (ff, mm, DD, dd) => { m = mm; D = DD; daempf = dd; return theorie(ff); }, f0: () => f0(), amp: () => maxAmp, setzeF: ff => { fE = ff; } };
  }
});
})();
