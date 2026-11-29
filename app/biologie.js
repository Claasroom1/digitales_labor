// Digitales Labor – Biologie: Mikroskop, Fotosynthese, Vererbung nach Mendel
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;

// =====================================================================
// Virtuelles Mikroskop. Alle Präparate in echten Größen (µm), mit echtem Umriss (Blattrand, Hautstück, Abstrich).
// Okular 10×, Objektive 4× / 10× / 40×; Sehfeldzahl 18 mm → Sehfeld 4,5 mm / 1,8 mm / 0,45 mm.
// Schärfentiefe nimmt mit der Vergrößerung stark ab. Präparat wird aus dem Kasten auf den Objekttisch gezogen.
// =====================================================================
const OBJ = { 4: { fov: 4500, dof: 40 }, 10: { fov: 1800, dof: 8 }, 40: { fov: 450, dof: 1.2 } };
const inPoly = (pkt, x, y) => { let drin = false; for (let i = 0, j = pkt.length - 1; i < pkt.length; j = i++) { const [xi, yi] = pkt[i], [xj, yj] = pkt[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) drin = !drin; } return drin; };
function umrissVon(art, r) {
  if (art === 'wasserpest') { // lanzettliches Blatt, ca. 7 mm × 1,9 mm, fein gezähnter Rand
    const o = [], u = []; for (let x = -3600; x <= 3600; x += 100) { const t = (x + 3600) / 7200, w = 950 * Math.pow(Math.sin(Math.PI * t), .7), zahn = Math.round(x / 100) % 4 === 0 && Math.abs(x) < 3300 ? 60 : 0; o.push([x, -w - zahn]); u.push([x, w + zahn]); }
    return o.concat(u.reverse()); }
  const [rx, ry, n] = art === 'zwiebel' ? [3000, 2500, 22] : art === 'blatt' ? [2500, 2100, 20] : [1500, 1150, 16];
  return Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, f = .82 + r() * .3; return [Math.cos(a) * rx * f, Math.sin(a) * ry * f]; });
}
function praeparat(art) {
  const r = L.zufall({ zwiebel: 11, wasserpest: 23, mund: 37, blatt: 51 }[art]), zellen = [], umriss = umrissVon(art, r);
  if (art === 'zwiebel') { // gestreckte Zellen in Reihen; Längswände leicht gewellt, Querwände schräg oder spitz (gemeinsame Wände)
    const reihen = []; for (let y = -3050; y < 3050;) { reihen.push({ y, ph: r() * 6.3, ph2: r() * 6.3 }); y += 46 + r() * 18; } reihen.push({ y: 3100, ph: 0, ph2: 0 });
    const by = (j, x) => reihen[j].y + 3.5 * Math.sin(x / 41 + reihen[j].ph) + 2 * Math.sin(x / 15 + reihen[j].ph2);
    for (let j = 0; j < reihen.length - 1; j++) { const waende = []; for (let x = -3600 - r() * 300; x < 3600; x += 170 + r() * 160) waende.push({ o: x + (r() - .5) * 36, m: x + (r() - .5) * 44, u: x + (r() - .5) * 36 });
      for (let k = 0; k < waende.length - 1; k++) { const a = waende[k], b = waende[k + 1], poly = [], mitte = x => (by(j, x) + by(j + 1, x)) / 2;
        for (let x = a.o; x < b.o; x += 25) poly.push([x, by(j, x)]); poly.push([b.o, by(j, b.o)], [b.m, mitte(b.m)]);
        for (let x = b.u; x > a.u; x -= 25) poly.push([x, by(j + 1, x)]); poly.push([a.u, by(j + 1, a.u)], [a.m, mitte(a.m)]);
        const xs = poly.map(q => q[0]), ys = poly.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, hh = Math.max(...ys) - y0;
        const z = { x: x0, y: y0, w, h: hh, sch: 0, poly, kern: [x0 + w * (r() < .5 ? .2 + r() * .12 : .68 + r() * .12), y0 + hh * (.38 + r() * .24)], chl: [] };
        if (inPoly(umriss, x0 + w / 2, y0 + hh / 2)) zellen.push(z); } }
  } else if (art === 'wasserpest' || art === 'blatt') {
    const [lmin, lmax, hmin, hmax, ax, ay] = art === 'zwiebel' ? [180, 320, 45, 62, 3500, 3000] : art === 'wasserpest' ? [70, 120, 26, 36, 3700, 1100] : [50, 78, 40, 52, 2800, 2400];
    for (let y = -ay; y < ay;) { const hh = hmin + r() * (hmax - hmin); let x = -ax - r() * lmax;
      while (x < ax) { let w = lmin + r() * (lmax - lmin); if (art === 'wasserpest' && Math.abs(y) < 60) w *= 2.6; // Mittelrippe: lange, schmale Zellen
        const sch = art === 'blatt' ? 0 : (r() - .5) * 6;
        const z = { x, y, w, h: hh, sch, kern: art === 'blatt' ? null : (r() < .3 ? [x + w * (.25 + r() * .5), r() < .5 ? y + 5 : y + hh - 5] : null), chl: [], stoma: art === 'blatt' && r() < .3, sw: r() * 3.1, rippe: art === 'wasserpest' && Math.abs(y) < 60 }; // Zellkern liegt im Plasmasaum an der Wand
        if (art === 'wasserpest') { const anz = Math.round(2 * (w + hh) / 3.4); for (let i = 0; i < anz; i++) z.chl.push({ s: r(), d: 3.2 + r() * 2.6, w: (r() - .5) * .6 }); } // Chloroplasten randständig im Plasmasaum (1–2 Reihen), die Mitte füllt die Zentralvakuole
        if (inPoly(umriss, x + w / 2, y + hh / 2)) zellen.push(z); x += w; }
      y += hh; }
  } else {
    for (let i = 0; i < 700; i++) { const cx = (r() - .5) * 3200, cy = (r() - .5) * 2600; if (!inPoly(umriss, cx, cy)) continue; const rad = 24 + r() * 14, ecken = 7 + Math.floor(r() * 3), pkt = [];
      for (let k = 0; k < ecken; k++) { const a = k / ecken * 6.283 + r() * .5; pkt.push([cx + Math.cos(a) * rad * (.75 + r() * .4), cy + Math.sin(a) * rad * (.75 + r() * .4)]); }
      zellen.push({ x: cx, y: cy, rad, pkt, kern: [cx + (r() - .5) * 6, cy + (r() - .5) * 6] }); }
  }
  // Luftblasen unter dem Deckglas – typisch für echte Präparate
  const blasen = Array.from({ length: 3 }, () => ({ x: (r() - .5) * 4200, y: (r() - .5) * 3000, r: 110 + r() * 260 }));
  return { zellen, umriss, blasen };
}
const PRAEP = { zwiebel: 'Zwiebelhaut', wasserpest: 'Wasserpest-Blatt', blatt: 'Blattunterseite (Spaltöffnungen)', mund: 'Mundschleimhaut (gefärbt)' };
const PFARBE = { zwiebel: 'rgba(236,222,180,.8)', wasserpest: 'rgba(70,150,60,.9)', blatt: 'rgba(200,225,190,.75)', mund: 'rgba(110,150,225,.6)' };
L.versuch({ id: 'mikroskop', fach: 'biologie', bereich: 'Zelle', icon: '🔬', titel: 'Mikroskop: Pflanzen- und Tierzellen', jg: '5–7',
  kurz: 'Präparat auf den Objekttisch legen, scharf stellen und vom Blatt bis zu den Zellen hineinzoomen: Zwiebelhaut, Wasserpest, Spaltöffnungen, Mundschleimhaut.',
  start(v) {
    const C = v.canvas(), c = C.ctx, ctx = C.ctx, off = document.createElement('canvas');
    let art = 'zwiebel', aufTisch = false, obj = 4, grob = 600, fein = 0, licht = 0, beschr = false, px = 0, py = 0, gesehen = new Set(), P = praeparat(art), zellen = P.zellen, zeit = 0, skAnz = 0, blende = 1;
    const scharf = () => { const f = Math.abs(grob + fein); return f / (OBJ[obj].dof * (1 + (1 - blende) * .8)); }; // 0 = genau scharf; enge Blende: etwas mehr Schärfentiefe
    let zieh = null, ger = null, kasten = []; // ger: Lage der Bedienteile am gezeichneten Mikroskop; kasten: Objektträger im Präparatekasten
    const mitGeraet = () => C.w > 860;
    const auflegen = a => { art = a; P = praeparat(a); zellen = P.zellen; px = py = 0; aufTisch = true; praepWahl.setze(a); L.toast(`${PRAEP[a]} liegt auf dem Objekttisch.`); v.aktualisiere(); };
    v.zeiger(C.cv, {
      down: p => {
        for (const k of kasten) if (Math.abs(p.x - k.x) < k.w / 2 && Math.abs(p.y - k.y) < k.h / 2 + 6) { zieh = { traeger: k.art, x: p.x, y: p.y, x0: p.x, y0: p.y }; return; }
        if (ger) { const d = (a, b) => Math.hypot(p.x - a, p.y - b);
          if (d(...ger.revolver) < 40) { obj = obj === 4 ? 10 : obj === 10 ? 40 : 4; objWahl.setze(obj); L.toast(`Objektiv ${obj}× eingeschwenkt (Vergrößerung ${obj * 10}×)`); v.aktualisiere(); return; }
          if (d(...ger.blende) < 24) { blende = blende === 1 ? .55 : blende === .55 ? .25 : 1; L.toast(blende === 1 ? 'Blende offen: hell, aber wenig Kontrast.' : blende === .55 ? 'Blende halb offen: dunkler, mehr Kontrast.' : 'Blende eng: dunkel, viel Kontrast – farblose Zellen sieht man besser.'); return; }
          if (d(...ger.schalter) < 26) { licht = licht > 0 ? 0 : 80; lichtSl.setze(licht); v.aktualisiere(); return; }
          if (d(...ger.grob) < 34) { zieh = { trieb: 'grob', y: p.y, w: grob }; return; }
          if (d(...ger.fein) < 22) { zieh = { trieb: 'fein', y: p.y, w: fein }; return; } }
        zieh = { x: p.x, y: p.y, px, py }; },
      move: p => { if (!zieh) return;
        if (zieh.traeger) { zieh.x = p.x; zieh.y = p.y; return; }
        if (zieh.trieb === 'grob') { grob = L.clamp(Math.round((zieh.w + (p.y - zieh.y) * 10) / 50) * 50, -1500, 1500); grobSl.setze(grob); v.aktualisiere(); return; } // am Rad drehen: nach unten ziehen = Tisch hoch
        if (zieh.trieb === 'fein') { fein = L.clamp(Math.round((zieh.w + (p.y - zieh.y) * .25) * 2) / 2, -50, 50); feinSl.setze(fein); v.aktualisiere(); return; }
        const sk = skAnz || skala(); px = L.clamp(zieh.px - (p.x - zieh.x) / sk, -3800, 3800); py = L.clamp(zieh.py - (p.y - zieh.y) / sk, -2800, 2800); },
      up: p => { if (zieh && zieh.traeger) { const getippt = Math.hypot(p.x - zieh.x0, p.y - zieh.y0) < 8, t = ger && ger.tisch, aufTischZone = t && p.x > t[0] - 30 && p.x < t[0] + t[2] + 30 && p.y > t[1] - 60 && p.y < t[1] + 50, inSicht = Math.hypot(p.x - sichtM().x, p.y - sichtM().y) < R();
          if (getippt || aufTischZone || inSicht) auflegen(zieh.traeger); }
        zieh = null; } });
    const R = () => mitGeraet() ? Math.min(C.w * .27, C.h * .4) : Math.min(C.w, C.h) * .44, skala = () => R() / (OBJ[obj].fov / 2); // px pro µm
    const sichtM = () => mitGeraet() ? { x: C.w * .64, y: C.h * .44 } : { x: C.w / 2, y: C.h / 2 };
    const traeger = (x, y, w, hh, a, schatten) => { // Objektträger mit Deckglas, Präparat und Beschriftungsfeld
      if (schatten) L.mal.schatten(c, x, y + hh / 2 + 4, w * 1.05, 5, .35);
      c.fillStyle = 'rgba(214,232,245,.85)'; L.rr(c, x - w / 2, y - hh / 2, w, hh, 2); c.fill(); c.strokeStyle = 'rgba(120,150,175,.9)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#f8fafc'; c.fillRect(x - w / 2 + 2, y - hh / 2 + 2, w * .28, hh - 4); c.fillStyle = '#334155'; c.font = `600 ${Math.max(8, Math.round(hh * .22))}px Segoe UI`; c.textAlign = 'center';
      c.save(); c.translate(x - w / 2 + 2 + w * .14, y); c.rotate(-Math.PI / 2); c.fillText({ zwiebel: 'Zwiebel', wasserpest: 'Elodea', blatt: 'Blatt', mund: 'Mund' }[a], 0, 3); c.restore();
      const dx = x + w * .12; c.fillStyle = PFARBE[a]; c.beginPath();
      if (a === 'wasserpest') { c.ellipse(dx, y, w * .2, hh * .12, 0, 0, 7); } else if (a === 'mund') { c.ellipse(dx, y, w * .1, hh * .2, .3, 0, 7); } else { c.ellipse(dx, y, w * .13, hh * .26, .4, 0, 7); }
      c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.strokeRect(dx - hh * .4, y - hh * .4, hh * .8, hh * .8); }; // Deckglas
    function geraetZeichnen(H) { // Schulmikroskop von der Seite: Fuß mit Lampe, Stativ, Kopf mit Tubus und Okular, Revolver, Objekttisch, Kondensor mit Irisblende, Triebe
      const M = L.mal, s = Math.min(1.25, H / 600), x0 = 70 * s + 30, fuss = H - 112, tx = x0 + 60 * s;
      const met = (x, y, w, hh, r, hell) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, hell ? '#6b7280' : '#111827'); g.addColorStop(.45, hell ? '#e5e7eb' : '#4b5563'); g.addColorStop(1, hell ? '#4b5563' : '#0b0f19'); c.fillStyle = g; L.rr(c, x, y, w, hh, r); c.fill(); }; // schwarz bzw. verchromt
      const oben = (y0, y1, pfad) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.18, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; pfad(); c.fill(); }; // Licht von oben auf lackierten Flächen
      const lack = (x0g, x1g) => { const g = c.createLinearGradient(x0g, 0, x1g, 0); g.addColorStop(0, '#bdb8aa'); g.addColorStop(.4, '#f4f2ea'); g.addColorStop(1, '#a8a394'); return g; }; // elfenbeinfarbenes Gehäuse
      M.schatten(c, x0 + 65 * s, fuss + 4, 240 * s, 8, .5);
      c.fillStyle = lack(x0 - 40 * s, x0 + 175 * s); L.rr(c, x0 - 40 * s, fuss - 36 * s, 215 * s, 36 * s, 10 * s); c.fill(); oben(fuss - 36 * s, fuss, () => L.rr(c, x0 - 40 * s, fuss - 36 * s, 215 * s, 36 * s, 10 * s)); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0 - 36 * s, fuss - 8 * s, 207 * s, 5 * s); // Fuß, Licht von oben
      // Stativ (gebogener Arm) – trägt Tisch und Kopf
      c.fillStyle = lack(x0 + 100 * s, x0 + 172 * s); c.beginPath(); c.moveTo(x0 + 108 * s, fuss - 34 * s); c.lineTo(x0 + 108 * s, fuss - 150 * s); c.bezierCurveTo(x0 + 108 * s, fuss - 270 * s, x0 + 100 * s, fuss - 330 * s, x0 + 84 * s, fuss - 372 * s);
      c.lineTo(x0 + 128 * s, fuss - 408 * s); c.bezierCurveTo(x0 + 168 * s, fuss - 350 * s, x0 + 174 * s, fuss - 260 * s, x0 + 168 * s, fuss - 150 * s); c.lineTo(x0 + 168 * s, fuss - 34 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke();
      // Lampe im Fuß, Lichtweg nach oben
      const ly = fuss - 40 * s; met(tx - 16 * s, ly - 6 * s, 32 * s, 10 * s, 3, true); c.fillStyle = licht > 0 ? '#fff3c4' : '#475569'; c.beginPath(); c.ellipse(tx, ly - 6 * s, 12 * s, 4 * s, 0, 0, 7); c.fill();
      const tischY = fuss - 270 * s - L.clamp((grob + fein) / 60, -25, 25) * s; // Tisch fährt mit dem Trieb
      const bl = { 1: 'offen', .55: 'halb offen', .25: 'eng' }[blende];
      if (licht > 0) { M.leuchten(c, tx, ly - 6 * s, 30 * s, [253, 224, 71], .4 * licht / 100 + .2); c.fillStyle = `rgba(253,230,138,${.1 + .18 * licht / 100})`; c.fillRect(tx - 7 * s, tischY + 44 * s, 14 * s, ly - tischY - 50 * s);
        c.fillStyle = `rgba(253,230,138,${(.12 + .2 * licht / 100) * blende})`; c.fillRect(tx - 5 * s * blende - 1, tischY - 30 * s, 10 * s * blende + 2, 30 * s); } // Lichtkegel durchs Präparat, je nach Blende
      // Objekttisch mit Halter am Stativ, Klemmen, Kondensor mit Irisblende darunter
      met(x0 + 96 * s, tischY + 6 * s, 16 * s, 34 * s, 3); met(x0 - 12 * s, tischY, 152 * s, 12 * s, 3);
      c.fillStyle = '#0b0f19'; c.fillRect(tx - 9 * s, tischY + 1, 18 * s, 10 * s); // Öffnung im Tisch
      c.fillStyle = '#9ca3af'; c.fillRect(x0 - 4 * s, tischY - 4 * s, 18 * s, 4 * s); c.fillRect(x0 + 110 * s, tischY - 4 * s, 18 * s, 4 * s); // Klemmen
      if (aufTisch) traeger(x0 + 64 * s, tischY - 4 * s, 120 * s, 10 * s, art, false);
      met(tx - 14 * s, tischY + 12 * s, 28 * s, 32 * s, 3); met(tx - 16 * s, tischY + 28 * s, 32 * s, 6 * s, 2, true); // Kondensor mit Blendenring
      const bw = -.9 + (1 - blende) * 1.1, hebel = [tx - 16 * s - Math.cos(bw) * 22 * s, tischY + 31 * s + Math.sin(bw) * 8 * s]; // Blendenhebel
      c.strokeStyle = '#d1d5db'; c.lineWidth = 3 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx - 14 * s, tischY + 31 * s); c.lineTo(...hebel); c.stroke(); c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(...hebel, 4.5 * s, 0, 7); c.fill();
      ger = { tisch: [x0 - 12 * s, tischY, 152 * s, 12 * s] };
      // Kopf mit Tubus und Okular, Revolver mit drei Objektiven
      c.fillStyle = lack(x0 + 10 * s, x0 + 140 * s); L.rr(c, x0 + 14 * s, fuss - 410 * s, 124 * s, 46 * s, 12 * s); c.fill(); oben(fuss - 410 * s, fuss - 364 * s, () => L.rr(c, x0 + 14 * s, fuss - 410 * s, 124 * s, 46 * s, 12 * s)); c.strokeStyle = 'rgba(60,55,45,.35)'; c.lineWidth = 1; c.stroke();
      met(tx - 14 * s, fuss - 440 * s, 28 * s, 34 * s, 3); met(tx - 10 * s, fuss - 470 * s, 20 * s, 32 * s, 3, true); c.fillStyle = '#0b0f19'; L.rr(c, tx - 12 * s, fuss - 474 * s, 24 * s, 8 * s, 3); c.fill();
      c.fillStyle = '#e5e7eb'; c.font = `700 ${Math.round(9 * s)}px Segoe UI`; c.textAlign = 'center'; c.fillText('10×', tx, fuss - 450 * s);
      const rvY = fuss - 356 * s; met(tx - 34 * s, rvY - 8 * s, 68 * s, 14 * s, 6 * s, true);
      [-1, 0, 1].forEach((pos, i) => { const o = [4, 10, 40][(i + [4, 10, 40].indexOf(obj) + 2) % 3], ox = tx + pos * 24 * s, aktiv = pos === 0, len = (o === 4 ? 22 : o === 10 ? 30 : 40) * s;
        c.save(); c.translate(ox, rvY + 4 * s); c.rotate(pos * .45); met(-7 * s, 0, 14 * s, len, 3, true); c.fillStyle = o === 4 ? '#dc2626' : o === 10 ? '#eab308' : '#2563eb'; c.fillRect(-7 * s, len * .55, 14 * s, 3 * s); c.fillStyle = '#111827'; c.fillRect(-4 * s, len - 2, 8 * s, 3);
        c.restore(); });
      // Grob- und Feintrieb (Drehrad zeigt Stellung)
      const gx = x0 + 140 * s, gy = fuss - 150 * s, fx = gx, fy = gy + 42 * s;
      const rad = (x, y, r, wert, faktor) => { const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, '#4b5563'); g.addColorStop(1, '#111827'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; for (let a = 0; a < 6.28; a += .5) { const w = a + wert * faktor; c.beginPath(); c.moveTo(x + Math.cos(w) * r * .62, y + Math.sin(w) * r * .62); c.lineTo(x + Math.cos(w) * r * .95, y + Math.sin(w) * r * .95); c.stroke(); } };
      rad(gx, gy, 26 * s, grob, .004); rad(fx, fy, 15 * s, fein, .08);
      // Lichtschalter
      const sx = x0 - 22 * s, sy = fuss - 18 * s; c.fillStyle = licht > 0 ? '#22c55e' : '#64748b'; L.rr(c, sx - 12 * s, sy - 8 * s, 24 * s, 16 * s, 5); c.fill();
      // Beschriftung der Teile (rechts neben dem Gerät)
      const lx = x0 + 192 * s;
      [['Okular (10×)', tx + 10 * s, fuss - 458 * s, fuss - 462 * s], ['Tubus', tx + 14 * s, fuss - 425 * s, fuss - 428 * s], ['Revolver – antippen', tx + 34 * s, rvY, rvY - 6 * s], [`Objektiv ${obj}×`, tx + 7 * s, rvY + 30 * s, rvY + 26 * s],
        ['Objekttisch', x0 + 140 * s, tischY + 5 * s, tischY - 2 * s], ['Kondensor', tx + 14 * s, tischY + 20 * s, tischY + 20 * s], [`Blende: ${bl}`, hebel[0], hebel[1] + 6 * s, tischY + 42 * s], ['Stativ', x0 + 166 * s, fuss - 200 * s, fuss - 185 * s],
        ['Grobtrieb ↕', gx + 24 * s, gy, gy], ['Feintrieb ↕', fx + 14 * s, fy, fy + 6 * s], ['Lampe', tx + 16 * s, ly - 4 * s, fuss - 62 * s], ['Licht an/aus', sx, sy + 8 * s, fuss - 4 * s]].forEach(([t, ax, ay, ty]) => {
        M.beschriftung(c, t, ax, ay, lx, ty - 4, { leicht: true, al: 'left' }); });
      Object.assign(ger, { revolver: [tx, rvY + 16 * s], grob: [gx, gy], fein: [fx, fy], schalter: [sx, sy], blende: hebel });
    }
    function kastenZeichnen(W, H) { // Präparatekasten unten: Objektträger zum Herausziehen
      const n = Object.keys(PRAEP).length, w = Math.min(130, (W - 60) / n - 14), hh = w * .32, y = H - 44, x0 = 30;
      c.fillStyle = '#3b2a1c'; L.rr(c, x0 - 14, y - hh / 2 - 22, n * (w + 14) + 14, hh + 52, 8); c.fill(); c.fillStyle = '#5b4330'; L.rr(c, x0 - 8, y - hh / 2 - 8, n * (w + 14) + 2, hh + 16, 5); c.fill();
      c.fillStyle = '#efe3d1'; c.font = L.mal.font(13, 600); c.textAlign = 'left'; c.fillText('Präparatekasten – Objektträger auf den Objekttisch ziehen', x0 - 4, y - hh / 2 - 9);
      kasten = Object.keys(PRAEP).map((a, i) => ({ art: a, x: x0 + w / 2 + i * (w + 14), y, w, h: hh }));
      kasten.forEach(k => { const weg = (aufTisch && k.art === art) || (zieh && zieh.traeger === k.art); if (!weg) traeger(k.x, k.y, k.w, k.h, k.art, false); else { c.strokeStyle = 'rgba(231,215,193,.35)'; c.setLineDash([4, 4]); c.strokeRect(k.x - k.w / 2, k.y - k.h / 2, k.w, k.h); c.setLineDash([]); } });
      if (zieh && zieh.traeger) { const k = kasten.find(q => q.art === zieh.traeger); traeger(zieh.x, zieh.y, k.w * 1.1, k.h * 1.1, k.art, true); } }
    const chlPos = (zl, k) => { const { x, y, w, h: hh } = zl, iw = Math.max(0, w - 2 * k.d), ih = Math.max(0, hh - 2 * k.d), um = 2 * (iw + ih) || 1; let s = (k.s * um + zeit * 4) % um; // Zytoplasmaströmung: Chloroplasten kreisen in der Zelle (≈ 4 µm/s)
      if (s < iw) return [x + k.d + s, y + k.d, 0]; if ((s -= iw) < ih) return [x + w - k.d, y + k.d + s, 1.571]; if ((s -= ih) < iw) return [x + w - k.d - s, y + hh - k.d, 0]; s -= iw; return [x + k.d, y + hh - k.d - s, 1.571]; }; // dritter Wert: Richtung der Wand (Chloroplast liegt längs an der Wand)
    const wpZelle = (c, zl, sk) => { // Wasserpest-Zelle: gemeinsame Zellwand als helle Doppellinie, Plasmasaum mit Chloroplasten, große Zentralvakuole
      const { x, y, w, h: hh } = zl, e = Math.max(1.3, .9 / sk), viereck = (a, rund) => { c.beginPath(); L.rr(c, x + a, y + a, w - 2 * a, hh - 2 * a, rund); };
      if (sk < .2) { viereck(0, 0); c.fillStyle = zl.rippe ? 'rgba(150,195,125,.6)' : 'rgba(70,150,55,.72)'; c.fill(); c.strokeStyle = 'rgba(225,238,210,.9)'; c.lineWidth = Math.max(1 / sk, 2); c.stroke(); return; } // 4×: grüne Zellreihen
      viereck(0, 0); c.fillStyle = 'rgba(238,242,228,.9)'; c.fill(); // Zellwand (fast farblos, hell)
      viereck(e, 1.5); c.fillStyle = zl.rippe ? 'rgba(200,222,185,.6)' : 'rgba(165,205,140,.6)'; c.fill(); c.strokeStyle = 'rgba(45,75,38,.95)'; c.lineWidth = Math.max(.9 / sk, .6); c.stroke(); // Zellmembran an der Wand – mit der Nachbarzelle ergibt das die Doppellinie
      const p = zl.rippe ? 2.5 : 6.5; // Dicke des Plasmasaums
      if (zl.kern) { c.fillStyle = 'rgba(150,160,130,.75)'; c.beginPath(); c.ellipse(zl.kern[0], zl.kern[1], 7, 4.2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,100,75,.7)'; c.lineWidth = Math.max(.6 / sk, .4); c.stroke();
        if (sk > 1) { c.fillStyle = 'rgba(80,75,55,.85)'; c.beginPath(); c.arc(zl.kern[0] + 1.5, zl.kern[1], 1.4, 0, 7); c.fill(); } }
      if (!zl.rippe && sk < .6) { viereck(e + 3.4, 2); c.strokeStyle = 'rgba(35,125,35,.85)'; c.lineWidth = 4.8; c.stroke(); } // 100×: Chloroplasten als grüner Saum an der Wand
      viereck(e + p, 4); c.fillStyle = 'rgba(240,247,232,.78)'; c.fill(); c.strokeStyle = 'rgba(110,150,95,.35)'; c.lineWidth = Math.max(.5 / sk, .3); c.stroke(); // Zentralvakuole (klar)
      if (!zl.rippe && sk >= .6) for (const k of zl.chl) { const [qx, qy, a] = chlPos(zl, k); // 400×: einzelne linsenförmige Chloroplasten, sie wandern mit der Plasmaströmung
        c.save(); c.translate(qx, qy); c.rotate(a + k.w); c.fillStyle = 'rgba(28,120,32,.95)'; c.beginPath(); c.ellipse(0, 0, 3.1, 1.9, 0, 0, 7); c.fill();
        if (sk > 1) { c.fillStyle = 'rgba(150,215,120,.55)'; c.beginPath(); c.ellipse(-.8, -.6, 1.3, .6, 0, 0, 7); c.fill(); } c.restore(); } };
    const blase = (c, b, lw) => { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.strokeStyle = 'rgba(20,20,20,.85)'; c.lineWidth = Math.max(lw * 3, b.r * .1); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(lw, b.r * .03); c.beginPath(); c.arc(b.x, b.y, b.r * .8, 3.6, 5); c.stroke(); };
    const welligeZelle = (c, zl, A) => { // Epidermiszelle mit gewellten Wänden; geteilte Wände sind identisch (Welle hängt nur von der Lage ab)
      const { x, y, w, h: hh } = zl, n = 8; c.beginPath();
      for (let i = 0; i <= n; i++) { const xx = x + w * i / n; c.lineTo(xx, y + A * Math.sin(xx / 9 + y * .37)); }
      for (let i = 1; i <= n; i++) { const yy = y + hh * i / n; c.lineTo(x + w + A * Math.sin(yy / 7 + (x + w) * .29), yy); }
      for (let i = n - 1; i >= 0; i--) { const xx = x + w * i / n; c.lineTo(xx, y + hh + A * Math.sin(xx / 9 + (y + hh) * .37)); }
      for (let i = n - 1; i > 0; i--) { const yy = y + hh * i / n; c.lineTo(x + A * Math.sin(yy / 7 + x * .29), yy); } c.closePath(); };
    const stoma = (c, zl, sk) => { // Spaltöffnung an einer Zellecke: zwei bohnenförmige Schließzellen mit Chloroplasten, dazwischen der Spalt (ca. 30 µm lang)
      const cx = zl.x + zl.w, cy = zl.y + zl.h, offen = .5 + .5 * Math.sin(zeit * .5 + cx * .01);
      c.save(); c.translate(cx, cy); c.rotate(zl.sw);
      c.fillStyle = 'rgb(226,236,214)'; c.beginPath(); c.ellipse(0, 0, 19, 15, 0, 0, 7); c.fill(); // Nebenzellen-Bereich überdeckt die Wandecke
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-15, 0); c.bezierCurveTo(-14, s * 15, 14, s * 15, 15, 0); c.bezierCurveTo(8, s * (3 + 2 * offen), -8, s * (3 + 2 * offen), -15, 0); c.closePath();
        c.fillStyle = 'rgba(150,195,115,.95)'; c.fill(); c.strokeStyle = 'rgba(55,95,45,.95)'; c.lineWidth = Math.max(1 / sk, 1.2); c.stroke();
        if (sk > .35) { c.fillStyle = 'rgba(25,120,35,.95)'; for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, xx = -11 + 22 * t; c.beginPath(); c.ellipse(xx, s * (6.5 + 1.2 * Math.sin(t * 3.1)), 1.8, 1.3, .3, 0, 7); c.fill(); } } } // Chloroplasten
      c.fillStyle = 'rgba(25,35,20,.9)'; c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -(1 + 2.2 * offen), 9, 0); c.quadraticCurveTo(0, 1 + 2.2 * offen, -9, 0); c.fill(); // Spalt öffnet und schließt sich langsam
      c.restore(); };
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, { x: cx, y: cy } = sichtM(), rr = R(), skZ = skala();
      skAnz = skAnz ? skAnz * Math.pow(skZ / skAnz, Math.min(1, dt * 5)) : skZ; const sk = skAnz, zoomUnsch = Math.abs(Math.log(skZ / sk)) * 6, unsch = scharf() + zoomUnsch;
      c.clearRect(0, 0, W, H); L.mal.labor(c, W, H, mitGeraet() ? L.clamp((H - 118) / H, .78, .9) : .9, { raum: true }); // T1 Laborraum: Mikroskop steht auf dem Tisch
      if (mitGeraet()) { geraetZeichnen(H); kastenZeichnen(W, H); } else { ger = null; kasten = []; }
      c.save(); c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.clip();
      const hell = licht / 100 * (.45 + .55 * blende); c.fillStyle = `rgb(${Math.round(245 * hell)},${Math.round(243 * hell)},${Math.round(236 * hell)})`; c.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      if (hell > 0.02 && aufTisch) {
        // Präparat erst unsichtbar zeichnen, dann als Ganzes (ggf. unscharf) einsetzen – schnell auch bei vielen Zellen
        const d = devicePixelRatio || 1, gr = Math.ceil(2 * rr * d); if (off.width !== gr) { off.width = gr; off.height = gr; }
        const c = off.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, 2 * rr, 2 * rr);
        c.translate(rr, rr); c.scale(sk, sk); c.translate(-px, -py);
        const sicht = rr / sk + 400, inSicht = (x, y) => Math.abs(x - px) < sicht && Math.abs(y - py) < sicht;
        const lw = Math.max(1 / sk, art === 'zwiebel' ? 3 : 2);
        if (art === 'wasserpest') { c.beginPath(); P.umriss.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = 'rgba(150,200,120,.35)'; c.fill(); c.strokeStyle = 'rgba(60,100,50,.6)'; c.lineWidth = Math.max(1.5 / sk, 4); c.stroke(); }
        const stomata = [];
        for (const zl of zellen) {
          if (art === 'mund') { if (!inSicht(zl.x, zl.y)) continue;
            c.beginPath(); zl.pkt.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = 'rgba(96,140,220,.32)'; c.fill(); c.strokeStyle = 'rgba(40,80,170,.75)'; c.lineWidth = Math.max(1 / sk, 0.8); c.stroke();
            c.fillStyle = 'rgba(30,58,138,.85)'; c.beginPath(); c.ellipse(zl.kern[0], zl.kern[1], 5, 4.2, 0, 0, 7); c.fill(); continue; }
          if (!inSicht(zl.x + zl.w / 2, zl.y)) continue;
          const { x, y, w, h: hh, sch } = zl;
          if (art === 'wasserpest') { wpZelle(c, zl, sk); continue; }
          if (art === 'blatt') { welligeZelle(c, zl, 4.5); c.fillStyle = 'rgba(225,238,215,.5)'; c.fill(); c.strokeStyle = 'rgba(80,110,70,.85)'; c.lineWidth = Math.max(1 / sk, 1.6); c.stroke(); if (zl.stoma) stomata.push(zl); continue; }
          const pfad = () => { c.beginPath(); if (zl.poly) zl.poly.forEach(([qx, qy], i) => i ? c.lineTo(qx, qy) : c.moveTo(qx, qy)); else { c.moveTo(x, y); c.lineTo(x + w, y + sch * .3); c.lineTo(x + w, y + hh + sch * .3); c.lineTo(x, y + hh); } c.closePath(); };
          pfad(); c.fillStyle = art === 'zwiebel' ? 'rgba(236,222,180,.55)' : zl.rippe ? 'rgba(170,205,150,.55)' : sk < .2 ? 'rgba(70,150,55,.7)' : 'rgba(205,232,190,.45)'; c.fill();
          c.strokeStyle = art === 'zwiebel' ? 'rgba(150,120,70,.9)' : 'rgba(70,110,60,.9)'; c.lineWidth = lw; c.stroke();
          if (sk > 0.25) { c.strokeStyle = art === 'zwiebel' ? 'rgba(200,175,120,.5)' : 'rgba(120,170,100,.35)'; if (zl.poly) { c.save(); pfad(); c.clip(); c.lineWidth = 6; c.stroke(); c.restore(); } else { c.lineWidth = 2.2; c.strokeRect(x + 2.6, y + 2.6, w - 5.2, hh - 5.2); } } // Zytoplasma als dünner Belag an der Wand
          if (zl.kern) { c.fillStyle = art === 'zwiebel' ? 'rgba(160,120,60,.85)' : 'rgba(110,130,90,.7)'; c.beginPath(); c.ellipse(zl.kern[0], zl.kern[1], art === 'zwiebel' ? 9 : 6, art === 'zwiebel' ? 6.5 : 4.5, 0, 0, 7); c.fill();
            if (sk > 1) { c.fillStyle = 'rgba(90,60,30,.9)'; c.beginPath(); c.arc(zl.kern[0] + 1.5, zl.kern[1] - 1, 1.6, 0, 7); c.fill(); } }
          if (zl.chl.length && sk >= .2 && !zl.rippe) { const fein2 = sk > .6; c.fillStyle = 'rgba(34,139,34,.92)';
            for (let ki = 0; ki < zl.chl.length; ki += fein2 ? 1 : 2) { const k = zl.chl[ki], [qx, qy] = chlPos(zl, k); // bei 100× reicht jeder zweite (schneller)
              if (fein2) { c.beginPath(); c.ellipse(qx, qy, 3, 2.1, k.w, 0, 7); c.fill(); } else c.fillRect(qx - 2.5, qy - 2.5, 5, 5); } }
        }
        stomata.forEach(zl => stoma(c, zl, sk)); // erst nach allen Epidermiszellen, damit keine Wand darüber liegt
        P.blasen.forEach(b => { if (inSicht(b.x, b.y)) blase(c, b, 1 / sk); });
        const kontrast = blende < 1 ? ` contrast(${(1 + (1 - blende) * .9).toFixed(2)})` : ''; // enge Blende: mehr Kontrast
        ctx.filter = unsch > 0.25 ? `blur(${Math.min(18, unsch * 2.2).toFixed(1)}px)${kontrast}` : kontrast.trim() || 'none';
        ctx.drawImage(off, cx - rr, cy - rr, 2 * rr, 2 * rr); ctx.filter = 'none';
        if (beschr && unsch < 1 && obj >= 10) beschriften(cx, cy, sk);
      }
      // Abdunkeln bei wenig Licht, Rand des Sehfelds
      c.restore();
      const vg = c.createRadialGradient(cx, cy, rr * .75, cx, cy, rr); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.fill();
      c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.stroke();
      // Maßstab und Angaben
      const mb = obj === 4 ? 500 : obj === 10 ? 200 : 50, mpx = mb * sk, mx0 = cx + rr - mpx; c.fillStyle = L.mal.farbe('text'); c.fillRect(mx0, cy + rr + 14, mpx, 6); L.mal.text(c, `${mb} µm`, cx + rr, cy + rr + 36, { stufe: 'schild', al: 'right', halo: true });
      L.mal.text(c, `Vergrößerung ${10 * obj}× (Okular 10× · Objektiv ${obj}×)`, W - 20, 30, { stufe: 'status', al: 'right', halo: true }); L.mal.text(c, aufTisch ? PRAEP[art] : 'kein Präparat', W - 20, 50, { stufe: 'hinweis', al: 'right', halo: true });
      c.textAlign = 'center'; c.fillStyle = '#fbbf24'; c.font = '700 20px Segoe UI';
      if (licht < 5) c.fillText('💡 Licht einschalten!', cx, cy); else if (!aufTisch) c.fillText(mitGeraet() ? '⬇ Präparat auf den Objekttisch ziehen' : 'Präparat rechts auswählen', cx, cy);
      if (licht >= 5 && aufTisch && unsch < 0.5) gesehen.add(art + ':' + obj);
    });
    function beschriften(cx, cy, sk) { // Zelle in der Bildmitte beschriften
      const naechste = liste => liste.reduce((b, q) => Math.hypot(q.x + (q.w || 0) / 2 - px, q.y + (q.h || 0) / 2 - py) < Math.hypot(b.x + (b.w || 0) / 2 - px, b.y + (b.h || 0) / 2 - py) ? q : b);
      const S = (x, y) => [cx + (x - px) * sk, cy + (y - py) * sk], marken = [];
      if (art === 'mund') { const zl = naechste(zellen), p = zl.pkt[0]; marken.push(['Zellmembran', S(p[0], p[1])], ['Zellkern', S(zl.kern[0], zl.kern[1])], ['Zytoplasma', S((zl.x + p[0]) / 2, (zl.y + p[1]) / 2)]); }
      else if (art === 'blatt') { const st = naechste(zellen.filter(q => q.stoma).map(q => ({ ...q, x: q.x + q.w / 2, y: q.y + q.h / 2 }))), zl = naechste(zellen.filter(q => !q.stoma)), mx = st.x + st.w / 2, my = st.y + st.h / 2, sn = Math.sin(st.sw), cs = Math.cos(st.sw);
        marken.push(['Spaltöffnung', S(mx, my)], ['Schließzelle', S(mx - sn * 8, my + cs * 8)], ['Chloroplast', S(mx + cs * 4 + sn * 6.5, my + sn * 4 - cs * 6.5)], ['Zellwand (gewellt)', S(zl.x + zl.w * .5, zl.y)], ['Epidermiszelle', S(zl.x + zl.w * .5, zl.y + zl.h * .5)]); }
      else { const zl = naechste(zellen); marken.push(['Zellwand', S(zl.x + zl.w * .5, zl.y)], ['Zellkern', zl.kern ? S(zl.kern[0], zl.kern[1]) : null], ['Vakuole', S(zl.x + zl.w * .5, zl.y + zl.h * .55)], ['Zytoplasma', S(zl.x + zl.w * .25, zl.y + zl.h - 3)]);
        if (art === 'wasserpest' && zl.chl.length) { const k = zl.chl[0]; marken.push(['Chloroplast', S(...chlPos(zl, k))]); }
        if (art === 'wasserpest' && !zl.kern) { c.fillStyle = '#fef08a'; c.font = '14px Segoe UI'; c.textAlign = 'center'; c.fillText('Der Zellkern ist oft von Chloroplasten verdeckt.', cx, cy + R() * .85); } }
      marken.filter(m => m[1]).forEach(([t, [x, y]], i) => { const rechts = i % 2, ly = cy - R() * .55 + i * R() * .27, rand = Math.sqrt(Math.max(0, R() ** 2 - (ly - cy) ** 2)) - 16; // Schild ganz im Sehfeld
        c.font = '700 17px Segoe UI'; const tw = c.measureText(t).width, bx = rechts ? cx + rand - tw - 16 : cx - rand, lx = rechts ? bx : bx + tw + 16;
        c.strokeStyle = '#facc15'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(lx, ly); c.stroke(); c.fillStyle = '#facc15'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
        c.fillStyle = 'rgba(17,24,39,.85)'; L.rr(c, bx, ly - 15, tw + 16, 28, 8); c.fill(); c.fillStyle = '#fef08a'; c.textAlign = 'left'; c.fillText(t, bx + 8, ly + 5); });
    }
    const grobSl = v.slider({ label: 'Grobtrieb', min: -1500, max: 1500, step: 50, wert: grob, einheit: '', format: x => (x > 0 ? '+' : '') + zk(x, 0) + ' µm', onInput: x => { grob = x; } });
    const feinSl = v.slider({ label: 'Feintrieb', min: -50, max: 50, step: 0.5, wert: fein, format: x => (x > 0 ? '+' : '') + zk(x, 1) + ' µm', onInput: x => { fein = x; } });
    const schaerfe = v.anzeige(), tick = setInterval(() => { const u = scharf(); schaerfe.innerHTML = licht < 5 ? 'Kein Licht.' : !aufTisch ? 'Kein Präparat auf dem Tisch.' : u < 0.5 ? '<b style="color:var(--gut)">✓ scharf</b>' : u < 3 ? 'fast scharf – mit dem <b>Feintrieb</b> nachstellen' : 'unscharf – zuerst mit dem <b>Grobtrieb</b>'; }, 200); v.ende.push(() => clearInterval(tick));
    const lichtSl = v.slider({ label: 'Licht (Lampe)', min: 0, max: 100, step: 5, wert: licht, einheit: '%', onInput: x => { licht = x; } }), objWahl = v.wahl([[4, '4× (Übersicht)'], [10, '10×'], [40, '40×']], obj, w => { obj = w; });
    const praepWahl = v.wahl(Object.entries(PRAEP).map(([k, n]) => [k, n]), null, w => auflegen(w));
    v.regler.append(v.titel('Präparat auflegen'), praepWahl,
      lichtSl, v.titel('Objektiv'), objWahl, grobSl, feinSl, schaerfe, v.text('Am Mikroskop: Objektträger aus dem Kasten auf den Tisch ziehen, Revolver antippen, Grob- und Feintrieb mit dem Finger nach oben/unten drehen, Lichtschalter antippen. Den orangen Blendenhebel unter dem Tisch antippen: Die Blende wird enger oder weiter.'),
      v.titel('Beschriftung'), v.wahl([[false, 'aus'], [true, '🏷 Zelle in der Mitte beschriften']], beschr, w => { beschr = w; if (w && obj < 10) L.toast('Beschriftung ab Objektiv 10× und wenn das Bild scharf ist.'); }),
      v.text('Präparat verschieben: auf dem Bild ziehen. Zellgrößen und Sehfeld entsprechen einem echten Schulmikroskop. Die dicken schwarzen Ringe sind Luftblasen unter dem Deckglas – keine Zellen!'));
    v.schritte([
      { text: 'Ziehe den Objektträger <b>Zwiebelhaut</b> aus dem Präparatekasten auf den <b>Objekttisch</b> und schalte das <b>Licht</b> ein.', pruef: () => aufTisch && art === 'zwiebel' && licht >= 50, tipp: 'Objektträger mit dem Finger auf den Tisch des Mikroskops ziehen (oder antippen). Licht: Schalter am Fuß.' },
      { text: 'Beginne immer mit dem <b>kleinsten Objektiv (4×)</b> – so findest du das Präparat am leichtesten.', pruef: () => obj === 4 },
      { text: 'Stelle mit dem <b>Grobtrieb</b> scharf. Suche den Rand des Hautstücks.', ziel: 'Bild bei 4× scharf stellen.', pruef: () => obj === 4 && scharf() < 0.5 && licht >= 5, tipp: 'Langsam drehen, bis die Zellwände klar zu sehen sind.' },
      { text: 'Schiebe eine schöne Stelle in die Mitte und wechsle auf <b>10×</b>. Stelle mit dem <b>Feintrieb</b> nach.', ziel: 'Bei 10× scharf.', pruef: () => obj === 10 && scharf() < 0.5 },
      { text: 'Wechsle auf <b>40×</b> und stelle nur noch mit dem <b>Feintrieb</b> scharf. Schalte die <b>Beschriftung</b> ein.', ziel: 'Bei 40× scharf, Beschriftung an.', pruef: () => obj === 40 && scharf() < 0.5 && beschr, tipp: 'Bei 40× ist die Schärfentiefe winzig (gut 1 µm) – der Grobtrieb ist dafür zu grob.' },
      { text: 'Lege das <b>Wasserpest-Blatt</b> auf. Fahre bei 4× den <b>Blattrand</b> ab und zoome dann bis 40× in eine Zelle. Was bewegt sich?', ziel: 'Wasserpest bei 40× scharf.', pruef: () => gesehen.has('wasserpest:40') },
      { text: 'Mikroskopiere die <b>Blattunterseite</b> und die <b>Mundschleimhaut</b>. Finde eine Spaltöffnung. Was ist bei der Tierzelle anders?', ziel: 'Blattunterseite und Mundschleimhaut scharf gesehen.', pruef: () => ['blatt', 'mund'].every(a => [...gesehen].some(g => g.startsWith(a))) },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche Pflanzen- und Tierzelle.' }
    ]);
    v.auswertung(() => [
      v.tabelle(['Bestandteil', 'Pflanzenzelle', 'Tierzelle', 'Aufgabe'], [
        ['Zellmembran', '✓', '✓', 'grenzt die Zelle ab, regelt den Stoffaustausch'], ['Zytoplasma', '✓', '✓', 'Zellflüssigkeit, hier laufen Stoffwechselvorgänge ab'],
        ['Zellkern', '✓', '✓', 'enthält die Erbinformation, steuert die Zelle'], ['Zellwand', '✓', '✗', 'gibt Form und Festigkeit'],
        ['große Vakuole', '✓', '✗', 'speichert Zellsaft, sorgt für Innendruck'], ['Chloroplasten', '✓ (nur in grünen Teilen)', '✗', 'Fotosynthese']]),
      v.merke('Beobachtung:', 'Die Zwiebelhaut hat keine Chloroplasten – sie wächst im Dunkeln und ist nicht grün. In der Wasserpest wandern die Chloroplasten an der Zellwand entlang (Zytoplasmaströmung). Auf der Blattunterseite liegen zwischen gewellten Epidermiszellen Spaltöffnungen; nur ihre Schließzellen haben Chloroplasten. Mundschleimhautzellen haben keine Zellwand und sind unregelmäßig geformt.'),
      v.merke('Blende:', 'Die Blende sitzt im Kondensor unter dem Tisch. Ist sie eng, wird das Bild dunkler, aber kontrastreicher. Farblose Zellen wie die Zwiebelhaut sieht man dann besser.'),
      v.merke('Vergrößerung:', `Gesamtvergrößerung = Okular × Objektiv = 10 × ${obj} = ${10 * obj}-fach. Sehfeld-Durchmesser hier: ${zk(OBJ[obj].fov / 1000, 2)} mm.`),
      v.merke('Größen:', 'Wasserpest-Blatt etwa 7 mm lang. Zwiebelhautzelle etwa 0,2–0,3 mm lang, Wasserpestzelle etwa 0,1 mm, Mundschleimhautzelle etwa 0,05–0,07 mm, Spaltöffnung etwa 0,03 mm, Chloroplast etwa 0,005 mm.')]);
    v.intern = { setze: (a, o, g, f, l, b) => { auflegen(a); obj = o; grob = g; fein = f; licht = l; if (b) blende = b; return scharf(); }, anzahl: () => zellen.length, beschrift: () => { beschr = true; }, schiebe: (x, y) => { px = x; py = y; } }; // für Tests
  }
});

// =====================================================================
// Fotosynthese an der Wasserpest: Sauerstoffbläschen zählen.
// Modell: Bruttofotosynthese = Pmax · min(Lichtfaktor, CO₂-Faktor) · Temperaturfaktor
// (Minimumfaktor); sichtbar ist der Überschuss über die Atmung (Nettofotosynthese).
// =====================================================================
const LICHTFARBE = { weiss: { name: 'weiß', f: 1, rgb: '255,250,220' }, rot: { name: 'rot', f: 0.85, rgb: '255,80,60' }, gruen: { name: 'grün', f: 0.35, rgb: '80,220,90' }, blau: { name: 'blau', f: 0.8, rgb: '80,130,255' } };
const CO2 = { 0.1: 'ohne Zusatz', 0.5: 'etwas NaHCO₃', 1: 'viel NaHCO₃' };
function blasenProMin(abst, farbe, co2, T) {
  const I = 100 * (10 / abst) ** 2 * LICHTFARBE[farbe].f;           // Beleuchtungsstärke relativ (10 cm weißes Licht = 100)
  const fL = I / (I + 25), fC = co2 / (co2 + 0.2);                    // Sättigungskurven
  const fT = T <= 30 ? 2 ** ((T - 30) / 10) : Math.max(0, 1 - ((T - 30) / 15) ** 2); // Optimum um 30 °C, über 40 °C starker Abfall
  const brutto = 70 * Math.min(fL, fC) * fT, atmung = 3 * 2 ** ((T - 20) / 10) * (T > 42 ? 0.5 : 1);
  return Math.max(0, brutto - atmung);
}
L.versuch({ id: 'fotosynthese', fach: 'biologie', bereich: 'Pflanzen', icon: '🌿', titel: 'Fotosynthese an der Wasserpest', jg: '7–10',
  kurz: 'Sauerstoffbläschen zählen: Einfluss von Lichtstärke, Lichtfarbe, Kohlenstoffdioxid und Temperatur; Glimmspanprobe.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let abst = 20, farbe = 'weiss', co2 = 1, T = 20, tempo = 1, blasen = [], zaehl = null, messungen = [], gas = 0, probe = null, nachBl = 0;
    const rate = () => blasenProMin(abst, farbe, co2, T);
    const M = L.mal, perlen = M.blasen(); let zeit = 0, lampeZieh = false, geoL = null;
    // Lampe direkt verschieben: Abstand zur Glaswand in cm (Maßstab: 1 cm ≙ pxProCm)
    v.zeiger(C.cv, { down: p => { if (geoL && Math.abs(p.x - geoL.lx) < 70 && Math.abs(p.y - geoL.ly) < 80) lampeZieh = true; }, move: p => { if (!lampeZieh) return;
      const cm = Math.round(L.clamp((geoL.glasLinks - p.x - 34) / geoL.pxProCm, 10, 100) / 5) * 5; if (cm !== abst) { abst = cm; abstSl.setze(cm); v.aktualisiere(); } }, up: () => { lampeZieh = false; } });
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'), r = rate(); c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .86, { raum: true });
      // Becherglas (Wasser mit NaHCO₃), Wasserpest, Trichter mit Reagenzglas
      const gb = Math.min(260, W * .26), gh = Math.min(tisch - 70, 360), gx = W * .62, boden = tisch, wasser = boden - gh * .82, sx = gx;
      const sTop = wasser + gh * .2, fx0 = gx - gb * .32, fx1 = gx + gb * .32, trY = sTop - 26, rgB = 30, rgTop = wasser - gh * .55, rgH = (trY - 40) - rgTop;
      // Licht der Lampe (wird mit dem Abstand schwächer: ∝ 1/Abstand²)
      const pxProCm = Math.min(5.5, (gx - gb / 2 - 140) / 100), glasLinks = gx - gb / 2, lx = glasLinks - 34 - abst * pxProCm, ly = wasser + gh * .32, I = Math.min(1, (10 / abst) ** 2);
      geoL = { lx, ly, glasLinks, pxProCm };
      const lf = LICHTFARBE[farbe].rgb.split(',').map(Number);
      const kegel = c.createLinearGradient(lx, 0, gx + gb / 2, 0); kegel.addColorStop(0, M.rgba(lf, .55 * Math.sqrt(I) + .05)); kegel.addColorStop(1, M.rgba(lf, .08 + .25 * I));
      c.fillStyle = kegel; c.beginPath(); c.moveTo(lx + 26, ly - 26); c.lineTo(gx + gb / 2, ly - gh * .42); c.lineTo(gx + gb / 2, ly + gh * .48); c.lineTo(lx + 26, ly + 26); c.closePath(); c.fill();
      M.becherglas(c, gx, boden, gb, gh, wasser, L.dunkel() ? 'rgba(96,165,250,.28)' : 'rgba(186,230,253,.75)', { welle: .5, zeit, skala: { n: 8, t: i => (i * 50) + ' mL' }, innen: () => {
        // Wasserpest (Elodea): Spross kopfüber, die Schnittstelle zeigt nach oben in den Trichter – dort perlen die Bläschen heraus.
        // Blätter in Dreierquirlen, jeder Quirl um 60° versetzt; zur Sprossspitze (unten) hin dicht und klein, die Blätter zeigen zur Spitze.
        const spitze = boden - 12, wieg = Math.sin(zeit * 1.1) * 5, spX = y => sx + wieg * Math.pow(L.clamp((y - sTop) / (spitze - sTop), 0, 1), 1.6);
        const blaetter = []; for (let y = spitze - 3, k = 0, ab = 3.5; y > sTop + 8; k++) { const t = (spitze - y) / (spitze - sTop); for (let i = 0; i < 3; i++) { const phi = i * 2.094 + k * 1.047 + .4 + Math.sin(k * 12.9) * .35; blaetter.push({ y, phi, alpha: .3 + Math.min(1, t * 3.5) * (.75 + .2 * Math.sin(k * 7.1 + i)), len: 7 + Math.min(1, t * 4) * (14 + 3 * Math.sin(k * 3.3 + i * 2)), tiefe: Math.sin(phi) }); } y -= ab; ab = Math.min(12, ab * 1.12 + .4); }
        // Blatt: sitzend, länglich-lanzettlich (ca. 1 cm × 2–3 mm), stumpfe Spitze, leicht zurückgebogen; vom Betrachter weg zeigende Blätter erscheinen verkürzt
        const blatt = b => { const x0 = spX(b.y), dx = Math.cos(b.phi) * Math.sin(b.alpha) * b.len, dy = Math.cos(b.alpha) * b.len * .8 + 1.5, lang = Math.hypot(dx, dy), br = 1 + b.len * .13, f = .5 + .5 * b.tiefe, bieg = -lang * .16 * Math.sign(dx || 1);
          c.save(); c.translate(x0, b.y); c.rotate(Math.atan2(dy, dx));
          const form = () => { c.beginPath(); c.moveTo(0, -br * .45); c.bezierCurveTo(lang * .3, -br * 1.1, lang * .78, -br + bieg * .6, lang, bieg); c.bezierCurveTo(lang * .78, br + bieg * .6, lang * .3, br * 1.1, 0, br * .45); c.closePath(); };
          const g = c.createLinearGradient(0, -br, 0, br); g.addColorStop(0, `rgb(${Math.round(70 + 50 * f)},${Math.round(130 + 60 * f)},${Math.round(45 + 30 * f)})`); g.addColorStop(1, `rgb(${Math.round(25 + 35 * f)},${Math.round(80 + 55 * f)},${Math.round(22 + 22 * f)})`);
          form(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(20,60,18,.45)'; c.lineWidth = .6; c.stroke();
          c.strokeStyle = 'rgba(190,230,150,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(1, 0); c.quadraticCurveTo(lang * .5, bieg * .4, lang * .88, bieg * .85); c.stroke(); c.restore(); }; // heller Mittelnerv
        blaetter.filter(b => b.tiefe < 0).forEach(blatt); // hintere Blätter
        c.strokeStyle = '#4b7a33'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); for (let y = sTop; y <= spitze; y += 5) y === sTop ? c.moveTo(spX(y), y) : c.lineTo(spX(y), y); c.stroke(); // Sprossachse
        blaetter.filter(b => b.tiefe >= 0).forEach(blatt); // vordere Blätter
        c.fillStyle = '#b5d99c'; c.beginPath(); c.ellipse(spX(sTop), sTop, 2.6, 1.3, 0, 0, 7); c.fill(); // Schnittstelle
        c.fillStyle = L.farbe('muted'); c.font = '11px Segoe UI'; c.textAlign = 'left'; c.fillText('Schnittstelle', sx + 16, sTop + 30); c.fillText('Sprossspitze', sx + 22, spitze - 2);
        // Glastrichter (umgedreht) über dem Zweig: Kegel mit Wandstärke, Glanz auf der linken Schräge, Rand unten als Ellipse
        const tRand = sTop + 10, tForm = k => { k.beginPath(); k.moveTo(fx0, tRand); k.lineTo(sx - 8, trY); k.lineTo(sx - 8, trY - 40); k.moveTo(sx + 8, trY - 40); k.lineTo(sx + 8, trY); k.lineTo(fx1, tRand); };
        const tFlaeche = k => { k.beginPath(); k.moveTo(fx0, tRand); k.lineTo(sx - 8, trY); k.lineTo(sx - 8, trY - 40); k.lineTo(sx + 8, trY - 40); k.lineTo(sx + 8, trY); k.lineTo(fx1, tRand); k.closePath(); };
        c.save(); tFlaeche(c); const tg = c.createLinearGradient(fx0, 0, fx1, 0); tg.addColorStop(0, 'rgba(255,255,255,.34)'); tg.addColorStop(.35, 'rgba(255,255,255,.1)'); tg.addColorStop(.75, 'rgba(255,255,255,.06)'); tg.addColorStop(1, 'rgba(30,60,90,.12)'); c.fillStyle = tg; c.fill(); c.clip();
        c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(fx0 + 16, tRand - 6); c.lineTo(sx - 12, trY + 6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx - 4, trY - 4); c.lineTo(sx - 4, trY - 36); c.stroke(); c.restore();
        c.lineJoin = 'round'; tForm(c); c.strokeStyle = L.dunkel() ? 'rgba(206,229,243,.35)' : 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.stroke(); tForm(c); c.strokeStyle = M.kante(); c.lineWidth = 1.6; c.stroke();
        c.strokeStyle = M.kante(); c.lineWidth = 1.2; c.beginPath(); c.ellipse(sx, tRand, (fx1 - fx0) / 2, 4, 0, 0, Math.PI); c.stroke(); c.globalAlpha = .45; c.beginPath(); c.ellipse(sx, tRand, (fx1 - fx0) / 2, 4, 0, Math.PI, 2 * Math.PI); c.stroke(); c.globalAlpha = 1;
        perlen.zeichne(c);
      } });
      // Laborthermometer im Wasser (ragt über den Glasrand)
      M.thermometer(c, gx + gb * .38, wasser - 70, wasser - 70 + gh * .7, T, { min: 0, max: 50, b: 10, seite: -1, zahlen: 10, skalaUnten: wasser - 70 + gh * .7 - 22, skalaOben: wasser - 56 });
      // Reagenzglas (umgedreht, über dem Trichter) – füllt sich von oben mit Gas
      const gasAnteil = Math.min(.9, gas / 300), gasGrenze = rgTop + rgH * gasAnteil;
      const rgUnten = rgTop + rgH + 40, rgForm = k => { k.beginPath(); k.moveTo(sx - rgB / 2, rgUnten); k.lineTo(sx - rgB / 2, rgTop + rgB / 2); k.arc(sx, rgTop + rgB / 2, rgB / 2, Math.PI, 0); k.lineTo(sx + rgB / 2, rgUnten); }; // umgedreht: runder Boden oben
      M.glas(c, rgForm, { x: sx - rgB / 2, y: rgTop, w: rgB, h: rgH + 40 }, () => M.fluessigkeit(c, sx - rgB / 2, sx + rgB / 2, gasGrenze, rgUnten + 2, L.dunkel() ? 'rgba(96,165,250,.3)' : 'rgba(186,230,253,.85)')); // unten Wasser, oben gesammeltes Gas
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'left'; if (gas > 5) c.fillText('Gas', sx + rgB / 2 + 6, rgTop + rgH * gasAnteil / 2 + 4);
      // Blasen erzeugen und aufsteigen lassen (bis zur Gasgrenze im Reagenzglas)
      nachBl += r / 60 * dt * tempo; while (nachBl >= 1) { nachBl -= 1; perlen.neu(sx + (Math.random() - .5) * 4, sTop - 2, 3.5 + Math.random() * 2, 70 + Math.random() * 40); if (zaehl) zaehl.n++; gas += 1; }
      perlen.schritt(dt * Math.max(1, tempo * .6), x => Math.abs(x - sx) < rgB ? gasGrenze : wasser);
      if (zaehl) { zaehl.t += dt * tempo; if (zaehl.t >= 60) { messungen.push({ abst, farbe, co2, T, n: zaehl.n }); L.toast(`${zaehl.n} Bläschen pro Minute`); zaehl = null; v.aktualisiere(); } }
      // Lampe auf Stativfuß (zum Verschieben)
      M.schatten(c, lx, tisch + 2, 130, 7, .35);
      let lg = c.createLinearGradient(0, tisch - 12, 0, tisch); lg.addColorStop(0, '#5b6472'); lg.addColorStop(.25, '#3a414d'); lg.addColorStop(1, '#1b1f26'); c.fillStyle = lg; L.rr(c, lx - 45, tisch - 12, 90, 12, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(lx - 41, tisch - 11.4, 82, 1.2); // Gussfuß
      c.fillStyle = M.metall(c, lx - 4, 0, 8, 0, false, 'chrom'); c.fillRect(lx - 4, ly + 10, 8, tisch - 22 - ly); c.fillStyle = M.metall(c, lx - 7, 0, 14, 0, false, 'dunkel'); L.rr(c, lx - 7, ly + 4, 14, 14, 3); c.fill(); // Stange mit Gelenk
      lg = c.createLinearGradient(0, ly - 34, 0, ly + 34); lg.addColorStop(0, '#8a94a3'); lg.addColorStop(.18, '#d5dbe3'); lg.addColorStop(.4, '#5b6573'); lg.addColorStop(1, '#1b2129'); c.fillStyle = lg; // Reflektorgehäuse aus lackiertem Blech
      c.beginPath(); c.moveTo(lx - 30, ly - 14); c.quadraticCurveTo(lx - 34, ly, lx - 30, ly + 14); c.lineTo(lx + 22, ly + 34); c.lineTo(lx + 22, ly - 34); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lx - 26, ly - 13); c.lineTo(lx + 18, ly - 30); c.stroke();
      c.fillStyle = M.metall(c, lx + 18, 0, 8, 0, false, 'chrom'); c.beginPath(); c.ellipse(lx + 22, ly, 6, 35, 0, 0, 7); c.fill(); // Chromring an der Öffnung
      M.leuchten(c, lx + 24, ly, 64, lf, .9); const sg = c.createRadialGradient(lx + 22, ly - 6, 2, lx + 24, ly, 30); sg.addColorStop(0, '#ffffff'); sg.addColorStop(.45, `rgb(${lf.join(',')})`); sg.addColorStop(1, M.rgba(lf, .75)); c.fillStyle = sg; c.beginPath(); c.ellipse(lx + 24, ly, 5, 30, 0, 0, 7); c.fill();
      c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText(`↔ ${abst} cm`, (lx + glasLinks) / 2, ly + 52); c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.fillText('Lampe ziehen', lx, tisch + 24);
      // Anzeigen
      c.fillStyle = ink; c.font = '700 20px Segoe UI'; c.textAlign = 'left'; c.fillText(`${T} °C · ${CO2[co2]} · Licht ${LICHTFARBE[farbe].name}`, 16, 30);
      if (zaehl) { c.fillStyle = L.farbe('acc'); c.fillText(`⏱ Zählen: ${zaehl.n} Bläschen – noch ${Math.ceil(60 - zaehl.t)} s`, 16, 58); }
      if (probe) { probe.t += dt; c.font = '700 20px Segoe UI'; c.fillStyle = probe.ok ? '#f97316' : L.farbe('muted'); c.fillText(probe.ok ? '🔥 Der Glimmspan glüht hell auf: Sauerstoff!' : 'Zu wenig Gas im Reagenzglas – länger sammeln.', 16, H - 16);
        if (probe.ok && probe.t < 3) { M.leuchten(c, sx, rgTop - 18, 40, [255, 140, 40], .9); c.strokeStyle = '#78350f'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx, rgTop - 18); c.lineTo(sx + 70, rgTop - 70); c.stroke(); } if (probe.t > 5) probe = null; }
    });
    const anz = v.anzeige(), tick = setInterval(() => { anz.innerHTML = `Etwa <b>${zk(rate(), 0)} Bläschen pro Minute</b><br><span class="hint">(zum Nachprüfen: „1 Minute zählen“)</span>`; }, 300); v.ende.push(() => clearInterval(tick));
    const abstSl = v.slider({ label: 'Abstand der Lampe', min: 10, max: 100, step: 5, wert: abst, einheit: 'cm', onInput: x => { abst = x; } });
    v.regler.append(abstSl, v.text('Die Lampe lässt sich auch direkt im Bild verschieben.'),
      v.titel('Lichtfarbe'), v.wahl(Object.entries(LICHTFARBE).map(([k, f]) => [k, f.name]), farbe, w => { farbe = w; }),
      v.titel('Kohlenstoffdioxid im Wasser'), v.wahl(Object.entries(CO2).map(([k, n]) => [+k, n]), co2, w => { co2 = w; }),
      v.slider({ label: 'Wassertemperatur', min: 5, max: 45, step: 5, wert: T, einheit: '°C', onInput: x => { T = x; } }),
      v.titel('Zeit'), v.wahl([[1, 'Echtzeit'], [6, '6× schneller']], tempo, w => { tempo = w; }),
      h('div', { class: 'reihe' }, v.knopf('⏱ 1 Minute zählen', () => { zaehl = { n: 0, t: 0 }; }, 'prim'), v.knopf('🔥 Glimmspanprobe', () => { probe = { t: 0, ok: gas >= 60 }; if (probe.ok) gas = 0; }), v.knopf('Messungen löschen', () => { messungen = []; })), anz,
      v.text('NaHCO₃ (Natron) gibt Kohlenstoffdioxid ins Wasser ab. Der Wasserpest-Spross steht kopfüber: Die Bläschen kommen aus der Schnittstelle. Das Gas sammelt sich im Reagenzglas.'));
    v.schritte([
      { text: 'Stelle die Lampe auf <b>10 cm</b> Abstand (weißes Licht, viel NaHCO₃, 20 °C). Was steigt am Zweig auf?', pruef: () => abst === 10 && farbe === 'weiss' && co2 === 1 },
      { text: 'Zähle die Bläschen: <b>⏱ 1 Minute zählen</b>.', ziel: 'Eine Zählung bei 10 cm.', pruef: () => messungen.some(m => m.abst === 10), tipp: 'Mit „6× schneller“ dauert die Minute nur 10 Sekunden.' },
      { text: 'Vergrößere den Abstand (z. B. 20, 40, 60 cm) und zähle jeweils. <b>Ändere nur den Abstand!</b>', ziel: 'Zählungen bei mindestens 3 verschiedenen Abständen.', pruef: () => new Set(messungen.filter(m => m.farbe === 'weiss' && m.co2 === 1 && m.T === 20).map(m => m.abst)).size >= 3 },
      { text: 'Lampe wieder auf 10 cm. Stelle „<b>ohne Zusatz</b>“ (kaum CO₂) ein und zähle. Was begrenzt jetzt die Fotosynthese?', ziel: 'Zählung ohne NaHCO₃.', pruef: () => messungen.some(m => m.co2 === 0.1) },
      { text: 'Probiere <b>grünes Licht</b> und hohe <b>Temperaturen</b> (40–45 °C). Was beobachtest du?', ziel: 'Grünes Licht oder 40 °C+ zählen.', pruef: () => messungen.some(m => m.farbe === 'gruen' || m.T >= 40) },
      { text: 'Sammle Gas und mache die <b>🔥 Glimmspanprobe</b>. Welches Gas ist entstanden?', pruef: () => probe && probe.ok },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => {
      const out = [];
      if (messungen.length) {
        out.push(v.tabelle(['Abstand', 'Licht', 'CO₂', 'Temp.', 'Bläschen/min'], messungen.map(m => [m.abst + ' cm', LICHTFARBE[m.farbe].name, CO2[m.co2], m.T + ' °C', m.n])));
        const reihe = messungen.filter(m => m.farbe === 'weiss' && m.co2 === 1 && m.T === 20).sort((a, b) => a.abst - b.abst);
        if (reihe.length >= 2) out.push(v.diagramm({ xLabel: 'Abstand der Lampe in cm', yLabel: 'Bläschen pro Minute', xmin: 0, ymin: 0, reihen: [{ name: 'weißes Licht, viel CO₂, 20 °C', farbe: '#16a34a', punkte: reihe.map(m => [m.abst, m.n]) }] }));
      } else out.push(v.text('Noch keine Zählung – „⏱ 1 Minute zählen“.'));
      out.push(v.merke('Fotosynthese:', 'Kohlenstoffdioxid + Wasser → Traubenzucker (Glucose) + Sauerstoff, mit Lichtenergie und Chlorophyll. 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂.'),
        v.merke('Ergebnis:', 'Je näher die Lampe, desto mehr Licht – desto mehr Sauerstoff. Grünes Licht wird vom Blattgrün kaum genutzt (es wird reflektiert – darum sind Blätter grün). Ohne CO₂ kaum Fotosynthese. Über etwa 40 °C werden die Enzyme geschädigt.'),
        v.merke('Minimumfaktor:', 'Die Fotosynthese wird immer von dem Faktor begrenzt, der am knappsten ist (Licht, CO₂ oder Temperatur). Mehr von einem anderen Faktor hilft dann nicht.'),
        v.merke('Glimmspanprobe:', 'Ein glimmender Holzspan glüht in Sauerstoff hell auf oder entflammt – Nachweis für Sauerstoff.'));
      return out;
    });
    v.intern = { rate: blasenProMin };
  }
});

// =====================================================================
// Vererbung nach Mendel: ein Merkmal (dominant-rezessiv oder intermediär) oder zwei Merkmale (dihybrid).
// Intern: Gen 1 = A/a, Gen 2 = B/b. Erbse: Schmetterlingsblüte, Samen rund/runzlig; Wunderblume: Trichterblüte.
// Mendels eigene F2-Zählungen (1866): 6022 gelb : 2001 grün; 5474 rund : 1850 runzlig; 705 violett : 224 weiß;
// zwei Merkmale: 315 gelb-rund, 101 gelb-runzlig, 108 grün-rund, 32 grün-runzlig.
// =====================================================================
const MERKMAL = {
  bluete: { name: 'Erbse: Blütenfarbe', gross: 'A', klein: 'a', dom: ['violett', '#7c3aed'], rez: ['weiß', '#f8fafc'], art: 'dominant', bild: 'erbse' },
  samen: { name: 'Erbse: Samenfarbe', gross: 'G', klein: 'g', dom: ['gelb', '#facc15'], rez: ['grün', '#65a30d'], art: 'dominant', bild: 'samen' },
  zwei: { name: 'Erbse: Samenfarbe + Samenform', gross: 'G', klein: 'g', gross2: 'R', klein2: 'r', dom: ['gelb', '#facc15'], rez: ['grün', '#65a30d'], dom2: 'rund', rez2: 'runzlig', art: 'dihybrid', bild: 'samen' },
  wunder: { name: 'Wunderblume: Blütenfarbe', gross: 'r', klein: 'w', dom: ['rot', '#dc2626'], rez: ['weiß', '#f8fafc'], mitte: ['rosa', '#f9a8d4'], art: 'intermediär', bild: 'trichter' }
};
// Farben der gezeichneten Blüten und Samen: [hell, mittel, dunkel]
const BLUETENFARBE = { violett: ['#d9a8f0', '#a855d8', '#5b1f9e'], weiß: ['#ffffff', '#f4f6ef', '#c9d3bd'], rot: ['#ff7a8a', '#d8174a', '#8e0b2e'], rosa: ['#ffe0ef', '#f7a3c9', '#c45e8d'] };
const SAMENFARBE = { gelb: ['#fbe7a1', '#e2b93b', '#a8801c'], grün: ['#c5e39a', '#7fae3e', '#4a7420'] };
function erbsenBluete(c, x, y, r, f) { // Schmetterlingsblüte der Erbse von der Seite (Blüte zeigt nach rechts): Stiel, Kelch, aufgerichtete Fahne, Flügel, Schiffchen
  const P = (a, b) => [x + a * r, y + b * r], weiss = f !== 'violett', lw = Math.max(.7, r * .035);
  // Farben: violett blühende Erbse – Fahne hell rosaviolett mit dunklen Adern, Flügel tief purpurviolett, Schiffchen blass; weiß blühend – alles weiß, Schiffchen grünlich-weiß
  const F = weiss ? { fa: ['#ffffff', '#f3f5ee', '#d9dfcf'], fl: ['#ffffff', '#eef1e8', '#cfd6c3'], sc: ['#f1f5e8', '#dfe8d2', '#b9c6a6'], ader: 'rgba(130,150,110,.35)', rand: 'rgba(95,110,80,.6)' }
    : { fa: ['#e7c6ef', '#c58ad8', '#8d4aa8'], fl: ['#9b3fb0', '#6e1f8a', '#45105e'], sc: ['#f2e6f0', '#ddc4dc', '#a88aa8'], ader: 'rgba(90,20,110,.45)', rand: 'rgba(60,10,80,.6)' };
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = lw;
  c.strokeStyle = '#4d7c2a'; c.lineWidth = Math.max(1.3, r * .09); c.beginPath(); c.moveTo(...P(-.42, .42)); c.quadraticCurveTo(...P(-.75, .7), ...P(-.7, 1.2)); c.stroke(); c.lineWidth = lw; // Blütenstiel
  // Fahne: großes Kronblatt, steht senkrecht nach oben und ist nach hinten zurückgeschlagen
  const fahne = () => { c.beginPath(); c.moveTo(...P(-.28, .18)); c.bezierCurveTo(...P(-.7, -.05), ...P(-.85, -.72), ...P(-.5, -1.0)); c.bezierCurveTo(...P(-.35, -1.1), ...P(-.18, -1.02), ...P(-.1, -.9)); c.bezierCurveTo(...P(.05, -1.1), ...P(.48, -1.02), ...P(.5, -.62)); c.bezierCurveTo(...P(.5, -.3), ...P(.15, -.08), ...P(-.05, .1)); c.closePath(); }; // oben leicht eingekerbt
  let g = c.createLinearGradient(...P(-.6, -.4), ...P(.25, -.6)); g.addColorStop(0, F.fa[2]); g.addColorStop(.35, F.fa[1]); g.addColorStop(1, F.fa[0]);
  fahne(); c.fillStyle = g; c.fill(); c.strokeStyle = F.rand; c.stroke();
  if (r > 9) { c.save(); fahne(); c.clip(); c.strokeStyle = F.ader; c.lineWidth = Math.max(.5, r * .02); for (let i = 0; i < 6; i++) { const a = -2.3 + i * .27; c.beginPath(); c.moveTo(...P(-.15, .1)); c.quadraticCurveTo(...P(-.15 + Math.cos(a) * .45, .1 + Math.sin(a) * .55), ...P(-.15 + Math.cos(a) * 1.05, .1 + Math.sin(a) * 1.15)); c.stroke(); } // Adern (Saftmal) zum Blütengrund
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = Math.max(.8, r * .05); c.beginPath(); c.moveTo(...P(-.55, -.2)); c.quadraticCurveTo(...P(-.62, -.7), ...P(-.4, -.95)); c.stroke(); c.restore(); } // umgeschlagene Rückseite
  // Schiffchen: kahnförmig verwachsene untere Kronblätter, vorn schnabelartig nach oben gebogen; umschließt Staubblätter und Stempel
  c.beginPath(); c.moveTo(...P(-.2, .22)); c.bezierCurveTo(...P(.1, .5), ...P(.6, .52), ...P(.86, .2)); c.quadraticCurveTo(...P(.9, .08), ...P(.82, .02)); c.bezierCurveTo(...P(.6, .2), ...P(.2, .2), ...P(-.12, .05)); c.closePath();
  g = c.createLinearGradient(...P(0, .05), ...P(0, .5)); g.addColorStop(0, F.sc[0]); g.addColorStop(.6, F.sc[1]); g.addColorStop(1, F.sc[2]); c.fillStyle = g; c.fill(); c.strokeStyle = F.rand; c.stroke();
  // Flügel (der vordere von zweien): liegt seitlich über dem Schiffchen
  const fluegel = () => { c.beginPath(); c.moveTo(...P(-.18, .1)); c.bezierCurveTo(...P(-.05, -.3), ...P(.5, -.36), ...P(.74, -.1)); c.bezierCurveTo(...P(.84, .02), ...P(.7, .24), ...P(.45, .27)); c.bezierCurveTo(...P(.2, .3), ...P(-.05, .28), ...P(-.18, .1)); c.closePath(); };
  g = c.createLinearGradient(...P(.2, -.35), ...P(.2, .35)); g.addColorStop(0, F.fl[0]); g.addColorStop(.5, F.fl[1]); g.addColorStop(1, F.fl[2]); fluegel(); c.fillStyle = g; c.fill(); c.strokeStyle = F.rand; c.stroke();
  if (r > 9) { c.save(); fluegel(); c.clip(); c.strokeStyle = weiss ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.22)'; c.lineWidth = Math.max(.6, r * .03); c.beginPath(); c.moveTo(...P(0, -.12)); c.quadraticCurveTo(...P(.35, -.28), ...P(.65, -.12)); c.stroke(); c.strokeStyle = F.ader; c.lineWidth = Math.max(.5, r * .018); c.beginPath(); c.moveTo(...P(-.1, .12)); c.quadraticCurveTo(...P(.3, .05), ...P(.68, .05)); c.stroke(); c.restore(); }
  // Kelch: grüne Röhre mit spitzen Kelchzipfeln, umfasst den Blütengrund
  g = c.createLinearGradient(...P(0, .05), ...P(0, .5)); g.addColorStop(0, '#86b84f'); g.addColorStop(1, '#3f6e22'); c.fillStyle = g;
  c.beginPath(); c.moveTo(...P(-.5, .38)); c.quadraticCurveTo(...P(-.48, .1), ...P(-.3, .05)); c.lineTo(...P(.12, -.1)); c.lineTo(...P(-.1, .1)); c.lineTo(...P(.26, .18)); c.lineTo(...P(-.06, .27)); c.lineTo(...P(.18, .42)); c.lineTo(...P(-.22, .42)); c.quadraticCurveTo(...P(-.38, .48), ...P(-.5, .38)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,60,15,.6)'; c.stroke();
  c.restore(); }
function trichterBluete(c, x, y, r, f) { // Wunderblume: lange Kronröhre, flacher fünflappiger Saum, herausragende Staubblätter
  const [hell, mit, dkl] = BLUETENFARBE[f] || BLUETENFARBE.weiß, P = (a, b) => [x + a * r, y + b * r], weiss = f === 'weiß';
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#4d7c2a'; c.lineWidth = Math.max(1.5, r * .1); c.beginPath(); c.moveTo(...P(0, 1.2)); c.lineTo(...P(.05, 1.5)); c.stroke();
  let g = c.createLinearGradient(...P(-.12, 0), ...P(.12, 0)); g.addColorStop(0, dkl); g.addColorStop(.5, mit); g.addColorStop(1, dkl); // Kronröhre
  c.fillStyle = g; c.beginPath(); c.moveTo(...P(-.08, 1.1)); c.lineTo(...P(-.18, -.2)); c.lineTo(...P(.18, -.2)); c.lineTo(...P(.08, 1.1)); c.closePath(); c.fill();
  c.fillStyle = '#5f9a32'; c.beginPath(); c.moveTo(...P(-.2, 1.25)); c.lineTo(...P(-.26, .95)); c.lineTo(...P(-.1, 1.05)); c.lineTo(...P(0, .85)); c.lineTo(...P(.1, 1.05)); c.lineTo(...P(.26, .95)); c.lineTo(...P(.2, 1.25)); c.closePath(); c.fill(); // grüne Hülle
  const saum = () => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, rr = 1 - .1 * Math.abs(Math.cos(a * 2.5)); const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? c.lineTo(...P(px * 1.05, -.42 + py * .62)) : c.moveTo(...P(px * 1.05, -.42 + py * .62)); } c.closePath(); };
  g = c.createRadialGradient(...P(0, -.42), r * .05, ...P(0, -.42), r); g.addColorStop(0, weiss ? '#e8efd8' : dkl); g.addColorStop(.3, mit); g.addColorStop(1, hell);
  saum(); c.fillStyle = g; c.fill(); c.strokeStyle = weiss ? 'rgba(100,110,80,.5)' : 'rgba(80,0,40,.4)'; c.lineWidth = Math.max(.8, r * .035); c.stroke();
  if (r > 12) { c.strokeStyle = weiss ? 'rgba(120,140,100,.35)' : 'rgba(90,0,40,.3)'; for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * 6.283; c.beginPath(); c.moveTo(...P(0, -.42)); c.lineTo(...P(Math.cos(a) * .88, -.42 + Math.sin(a) * .46)); c.stroke(); } } // Falten des Saums
  c.fillStyle = weiss ? '#d8e2c4' : dkl; c.beginPath(); c.ellipse(...P(0, -.42), r * .14, r * .08, 0, 0, 7); c.fill(); // Schlund
  c.strokeStyle = weiss ? '#a8b48e' : 'rgba(255,240,245,.9)'; c.lineWidth = Math.max(.8, r * .03); [[-.25, -1.0], [-.05, -1.1], [.18, -1.02], [.32, -.9]].forEach(([a, b]) => { c.beginPath(); c.moveTo(...P(0, -.42)); c.quadraticCurveTo(...P(a * .5, -.8), ...P(a, b)); c.stroke(); c.fillStyle = '#facc15'; c.beginPath(); c.arc(...P(a, b), Math.max(1, r * .05), 0, 7); c.fill(); }); // Staubblätter
  c.restore(); }
function erbsenSamen(c, x, y, r, f, runzlig) { // Erbsensamen mit Glanzlicht und Nabel; runzlig = eingefallene, faltige Oberfläche
  const [hell, mit, dkl] = SAMENFARBE[f] || SAMENFARBE.gelb, R = r * .58, pkt = [];
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, k = runzlig ? 1 + .045 * Math.sin(a * 6 + 1) + .035 * Math.sin(a * 11 + 2) - .05 * Math.max(0, Math.sin(a * 3)) : 1; pkt.push([x + Math.cos(a) * R * k * (runzlig ? 1.04 : 1), y + Math.sin(a) * R * k * (runzlig ? .9 : .97)]); }
  c.save(); c.beginPath(); pkt.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath();
  const g = c.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R * 1.15); g.addColorStop(0, hell); g.addColorStop(.55, mit); g.addColorStop(1, dkl); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(40,40,10,.5)'; c.lineWidth = Math.max(.8, r * .04); c.stroke();
  if (runzlig) { c.clip(); c.strokeStyle = 'rgba(50,50,10,.3)'; c.lineWidth = Math.max(.6, r * .035); [[-.4, -.1, .1, -.45], [-.2, .35, .35, .05], [-.55, .25, -.15, -.2], [.1, -.15, .5, .3]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(x + a * R, y + b * R); c.quadraticCurveTo(x + (a + d) / 2 * R + R * .15, y + (b + e) / 2 * R, x + d * R, y + e * R); c.stroke(); }); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - R * .35, y - R * .4, R * .2, R * .12, -.6, 0, 7); c.fill(); // Glanzlicht
  c.fillStyle = 'rgba(90,60,20,.8)'; c.beginPath(); c.ellipse(x + R * .55, y + R * .3, R * .14, R * .07, 1.1, 0, 7); c.fill(); // Nabel
  c.restore(); }
L.versuch({ id: 'mendel', fach: 'biologie', bereich: 'Genetik', icon: '🌸', titel: 'Vererbung nach Mendel', jg: '9–10',
  kurz: 'Eltern kreuzen, Kreuzungsschema ansehen und viele Nachkommen erzeugen: Uniformitäts- und Spaltungsregel, Rückkreuzung, intermediärer Erbgang.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let mk = 'bluete', p1 = 'AA', p2 = 'aa', nach = null, versuche = [];
    const M = () => MERKMAL[mk], di = () => M().art === 'dihybrid';
    const voll = g => di() ? g + g.replace(/A/g, 'B').replace(/a/g, 'b') : g; // Elternwahl gilt bei zwei Merkmalen für beide Gene
    const geno = code => code.replace(/[AaBb]/g, ch => ({ A: M().gross, a: M().klein, B: M().gross2, b: M().klein2 })[ch]); // intern A/a (und B/b)
    const paar = p => p.split('').sort().join(''); // „aA“ → „Aa“
    const norm = g => g.length === 4 ? paar(g.slice(0, 2)) + paar(g.slice(2)) : paar(g);
    const keim = g => { g = voll(g); if (!di()) return [g[0], g[1]]; const s = new Set(); for (const a of g.slice(0, 2)) for (const b of g.slice(2)) s.add(a + b); return [...s]; }; // Keimzellen (bei zwei Merkmalen nur verschiedene)
    const kombi = (k1, k2) => k1.length === 2 ? norm(k1[0] + k2[0] + k1[1] + k2[1]) : norm(k1 + k2);
    const phaeno = g => { const k = (g.slice(0, 2).match(/A/g) || []).length;
      if (di()) { const f = k ? M().dom : M().rez, rund = g.slice(2).includes('B'); return [`${f[0]}, ${rund ? M().dom2 : M().rez2}`, f[1], f[0], !rund]; }
      return M().art === 'intermediär' ? (k === 2 ? M().dom : k === 1 ? M().mitte : M().rez) : (k ? M().dom : M().rez); };
    const reihenfolge = () => di() ? ['gelb, rund', 'gelb, runzlig', 'grün, rund', 'grün, runzlig'] : M().art === 'intermediär' ? [M().dom[0], M().mitte[0], M().rez[0]] : [M().dom[0], M().rez[0]];
    const schema = () => { const out = []; for (const a of keim(p1)) for (const b of keim(p2)) out.push(kombi(a, b)); return out; };
    const kreuze = n => { const z = {}, k1 = keim(p1), k2 = keim(p2); for (let i = 0; i < n; i++) { const g = kombi(k1[Math.floor(Math.random() * k1.length)], k2[Math.floor(Math.random() * k2.length)]); z[g] = (z[g] || 0) + 1; }
      nach = { n, z }; versuche.push({ mk, p1, p2, n, z }); v.aktualisiere(); };
    const phaenoZahlen = () => { const phs = {}; for (const [g, n] of Object.entries(nach.z)) { const p = phaeno(g)[0]; phs[p] = (phs[p] || 0) + n; } return reihenfolge().filter(p => phs[p]).map(p => [p, phs[p]]); };
    const verhaeltnis = werte => { const s = schema(), erw = {}; s.forEach(g => { const p = phaeno(g)[0]; erw[p] = (erw[p] || 0) + 1; }); // bezogen auf den kleinsten erwarteten Anteil (z. B. 1/16) – so ist 9 : 3 : 3 : 1 direkt vergleichbar
      const einheit = Math.min(...Object.values(erw)) / s.length * werte.reduce((a, b) => a + b, 0); return werte.map(w => z(w / einheit, 1)).join(' : '); };
    const bild = (x, y, r, g) => { const ph = phaeno(g), art = M().bild; if (art === 'samen') erbsenSamen(c, x, y, r, ph[2] || ph[0], ph[3]); else if (art === 'trichter') trichterBluete(c, x, y, r * .8, ph[0]); else erbsenBluete(c, x, y - r * .1, r * .85, ph[0]); };
    v.loop(() => {
      const kf = L.clamp(Math.min(C.w / 900, C.h / 620), 1, 1.7), W = C.w / kf, H = C.h / kf, ink = L.farbe('text'); c.clearRect(0, 0, C.w, C.h); L.mal.schemaFlaeche(c, C.w, C.h, { ton: 'bio' }); c.save(); c.scale(kf, kf); /* auf großen Bildflächen (Smartboard) wird das Schema größer gezeichnet */
      const cx = W / 2;
      { const k1 = keim(p1), k2 = keim(p2), nMax = Math.max(k1.length, k2.length, 2), q = di() ? Math.min(64, (H - 370) / nMax) : Math.min(78, (H - 260) / 3), sx = cx - q * k2.length / 2, unten = 230 + q * k1.length; // Karten hinter Eltern, Kreuzungsschema und Nachkommen (T5)
        L.mal.karte(c, cx - 300, 6, 600, 170, { streifen: false }); L.mal.karte(c, Math.min(sx - 120, cx - 300), 186, Math.max(sx + q * k2.length + 20, cx + 300) - Math.min(sx - 120, cx - 300), unten - 178, { streifen: false });
        if (nach) L.mal.karte(c, 8, unten + 16, W - 16, H - unten - 22, { streifen: false }); }
      c.textAlign = 'center'; c.fillStyle = ink;
      // Eltern
      c.font = '700 18px Segoe UI'; c.fillText('Eltern', cx, 30);
      [[p1, cx - 160], [p2, cx + 160]].forEach(([g0, x]) => { const g = voll(g0); bild(x, 80, 36, g); c.fillStyle = ink; c.font = '700 22px Segoe UI'; c.fillText(geno(g), x, 140); c.font = '15px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(phaeno(g)[0] + (g0[0] === g0[1] ? ', reinerbig' : ', mischerbig'), x, 160); });
      c.fillStyle = ink; c.font = '700 26px Segoe UI'; c.fillText('×', cx, 90);
      // Kreuzungsschema (Punnett-Quadrat): Spalten = Keimzellen von Elternteil 2, Zeilen = Keimzellen von Elternteil 1
      const k1 = keim(p1), k2 = keim(p2), nMax = Math.max(k1.length, k2.length, 2), q = di() ? Math.min(64, (H - 370) / nMax) : Math.min(78, (H - 260) / 3), sx = cx - q * k2.length / 2, sy = 200;
      c.font = '600 15px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'right'; c.fillText('Keimzellen', sx - 8, sy + 22); c.textAlign = 'center';
      c.font = `700 ${di() ? 17 : 20}px Segoe UI`; c.fillStyle = ink;
      k2.forEach((k, i) => c.fillText(geno(k), sx + q * (i + .5), sy + 22)); k1.forEach((k, i) => c.fillText(geno(k), sx - q * .3 - (di() ? 6 : 0), sy + 30 + q * (i + .5) + 7));
      k1.forEach((a, i) => k2.forEach((b, j) => { const g = kombi(a, b), x = sx + q * j, y = sy + 30 + q * i;
        c.strokeStyle = L.farbe('line'); c.lineWidth = 2; c.strokeRect(x, y, q, q); bild(x + q / 2, y + q * .4, q * .3, g); c.fillStyle = ink; c.font = `700 ${di() ? 13 : 17}px Segoe UI`; c.fillText(geno(g), x + q / 2, y + q * .92); }));
      // Nachkommen
      if (nach) { const y0 = sy + 50 + q * k1.length + 20, phs = phaenoZahlen();
        const ergebnis = `${nach.n} Nachkommen: ` + phs.map(([p, n]) => `${n} ${p}`).join(' : ') + (phs.length > 1 ? `   (≈ ${verhaeltnis(phs.map(p => p[1]))})` : '');
        c.font = '700 18px Segoe UI'; const tb = c.measureText(ergebnis).width; if (tb > W - 30) c.font = `700 ${Math.floor(18 * (W - 30) / tb)}px Segoe UI`; /* lange Zeile (zwei Merkmale) passt sich der Breite an */
        c.fillStyle = ink; c.fillText(ergebnis, cx, y0);
        // maßstabsgetreue Auswahl: höchstens 3 Reihen Bilder, Anteile wie bei den Nachkommen
        const reihen = Math.max(1, Math.min(3, Math.floor((H - y0 - 34) / 32))), proReihe = Math.max(1, Math.floor((W - 40) / 30)), K = Math.min(nach.n, proReihe * reihen), proben = [];
        const geordnet = Object.entries(nach.z).sort((a, b) => reihenfolge().indexOf(phaeno(a[0])[0]) - reihenfolge().indexOf(phaeno(b[0])[0]) || a[0].localeCompare(b[0]));
        for (const [g, n] of geordnet) for (let i = 0; i < Math.round(n / nach.n * K); i++) proben.push(g);
        proben.slice(0, proReihe * reihen).forEach((g, i) => bild(30 + (i % proReihe) * 30, y0 + 30 + Math.floor(i / proReihe) * 32, 12, g));
        if (nach.n > K) { c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`(Bildreihe zeigt ${K} von ${nach.n} Nachkommen im gleichen Verhältnis)`, cx, y0 + 30 + reihen * 32 + 4); }
      }
      c.restore();
    });
    const ELTERN = [['AA', 'reinerbig dominant'], ['Aa', 'mischerbig'], ['aa', 'reinerbig rezessiv']];
    const elternWahl = (wert, set) => v.wahl(ELTERN, wert, w => { set(w); nach = null; });
    let w1, w2; const setP = (a, b) => { p1 = a; p2 = b; w1.setze(a); w2.setze(b); nach = null; v.aktualisiere(); };
    w1 = elternWahl(p1, w => { p1 = w; }); w2 = elternWahl(p2, w => { p2 = w; });
    /* Beim intermediären Erbgang (Wunderblume) gibt es kein dominantes und rezessives Allel – die Knöpfe nennen dann die Blütenfarbe */
    const elternText = () => M().art === 'intermediär' ? [`reinerbig ${M().dom[0]} (${geno('AA')})`, `mischerbig ${M().mitte[0]} (${geno('Aa')})`, `reinerbig ${M().rez[0]} (${geno('aa')})`] : ['reinerbig dominant', 'mischerbig', 'reinerbig rezessiv'];
    const beschrifteEltern = () => { elternText().forEach((t, i) => { ELTERN[i][1] = t; }); w1.setze(p1); w2.setze(p2); };
    v.regler.append(v.titel('Merkmal'), v.wahl(Object.entries(MERKMAL).map(([k, m]) => [k, m.name]), mk, w => { mk = w; nach = null; beschrifteEltern(); if (w === 'zwei') L.toast('Zwei Merkmale: Die Wahl der Eltern gilt für beide Merkmale, z. B. mischerbig = GgRr.'); }),
      v.titel('Elternteil 1'), w1, v.titel('Elternteil 2'), w2,
      v.titel('Schnellwahl'), h('div', { class: 'reihe' }, v.knopf('P: reinerbig × reinerbig', () => setP('AA', 'aa')), v.knopf('F1 × F1', () => setP('Aa', 'Aa')), v.knopf('Rückkreuzung', () => setP('Aa', 'aa'))),
      v.titel('Nachkommen erzeugen (Zufall)'), h('div', { class: 'reihe' }, ...[4, 20, 100, 1000].map(n => v.knopf(String(n), () => kreuze(n), 'prim'))),
      v.text('Jeder Elternteil gibt zufällig eines seiner beiden Allele weiter. Bei wenigen Nachkommen weicht das Ergebnis oft vom erwarteten Verhältnis ab – bei vielen kommt es ihm sehr nahe.'));
    const gefunden = (a, b, minN, m) => versuche.some(x => x.p1 === a && x.p2 === b && x.n >= minN && (!m || x.mk === m));
    v.schritte([
      { text: 'Kreuze zwei <b>reinerbige</b> Eltern: <b>AA × aa</b> (Schnellwahl „P“). Sieh dir das Kreuzungsschema an.', pruef: () => p1 === 'AA' && p2 === 'aa' },
      { text: 'Erzeuge <b>20 Nachkommen</b>. Wie sehen alle Nachkommen (F1) aus?', ziel: '20 Nachkommen aus AA × aa.', pruef: () => gefunden('AA', 'aa', 20) },
      { text: 'Kreuze nun die F1 untereinander: <b>Aa × Aa</b>. Erzeuge <b>1000</b> Nachkommen. Welches Zahlenverhältnis ergibt sich?', ziel: '1000 Nachkommen aus Aa × Aa.', pruef: () => gefunden('Aa', 'Aa', 1000), tipp: 'Zähle dominant und rezessiv aussehende Nachkommen und teile beide Zahlen durch die kleinere.' },
      { text: '<b>Rückkreuzung:</b> Aa × aa mit 1000 Nachkommen. So kann man herausfinden, ob ein dominant aussehendes Tier oder eine Pflanze mischerbig ist.', ziel: '1000 Nachkommen aus Aa × aa.', pruef: () => gefunden('Aa', 'aa', 1000) },
      { text: 'Wähle die <b>Wunderblume</b> (intermediärer Erbgang) und kreuze rot × weiß und danach die F1 untereinander.', ziel: 'Wunderblume: F1 × F1 mit mindestens 100 Nachkommen.', pruef: () => gefunden('Aa', 'Aa', 100, 'wunder') },
      { text: 'Wähle <b>Samenfarbe + Samenform</b> (zwei Merkmale). Kreuze die F1 untereinander (GgRr × GgRr) mit <b>1000</b> Nachkommen. Welches Zahlenverhältnis findest du?', ziel: 'Zwei Merkmale: F1 × F1 mit 1000 Nachkommen.', pruef: () => gefunden('Aa', 'Aa', 1000, 'zwei'), tipp: 'Teile alle vier Zahlen durch die kleinste.' },
      { text: 'Öffne die <b>📊 Auswertung</b>: erwartete und beobachtete Verhältnisse.' }
    ]);
    v.auswertung(() => {
      const s = schema(), n0 = s.length, erw = {}; s.forEach(g => { const p = phaeno(g)[0]; erw[p] = (erw[p] || 0) + 1; });
      const out = [v.merke('Kreuzung ' + geno(voll(p1)) + ' × ' + geno(voll(p2)) + ':', 'Erwartet ' + reihenfolge().filter(p => erw[p]).map(p => `${p}: ${erw[p]}/${n0} = ${zk(erw[p] / n0 * 100, 1)} %`).join(', ') + '. Genotypen: ' + [...new Set(s)].sort().map(g => `${geno(g)} ${s.filter(x => x === g).length}/${n0}`).join(', ') + '.')];
      if (nach) { const phs = Object.fromEntries(phaenoZahlen());
        out.push(v.tabelle(['Erscheinungsbild', 'beobachtet', 'Anteil', 'erwartet'], reihenfolge().filter(p => erw[p] || phs[p]).map(p => [p, phs[p] || 0, zk((phs[p] || 0) / nach.n * 100, 1) + ' %', zk((erw[p] || 0) / n0 * 100, 1) + ' %'])));
        const werte = phaenoZahlen().map(p => p[1]); if (werte.length > 1) out.push(v.text(`Verhältnis ≈ ${verhaeltnis(werte)}`, '')); }
      out.push(v.merke('1. Mendelsche Regel (Uniformitätsregel):', 'Kreuzt man zwei reinerbige Eltern, die sich in einem Merkmal unterscheiden, sind alle Nachkommen der F1 gleich (uniform).'),
        v.merke('2. Mendelsche Regel (Spaltungsregel):', 'Kreuzt man die F1 untereinander, spalten die Merkmale in der F2 wieder auf: dominant-rezessiv im Verhältnis 3 : 1, intermediär 1 : 2 : 1.'),
        v.merke('3. Mendelsche Regel (Unabhängigkeitsregel):', 'Zwei Merkmale werden unabhängig voneinander vererbt. In der F2 entstehen auch neue Kombinationen (gelb-runzlig, grün-rund). Verhältnis 9 : 3 : 3 : 1.'),
        v.merke('Mendels eigene Zählungen (1866):', '6022 gelbe und 2001 grüne Samen (3,01 : 1). 5474 runde und 1850 runzlige Samen (2,96 : 1). 705 violett und 224 weiß blühende Pflanzen (3,15 : 1). Zwei Merkmale: 315 gelb-rund, 101 gelb-runzlig, 108 grün-rund, 32 grün-runzlig – etwa 9 : 3 : 3 : 1.'),
        v.merke('Begriffe:', 'Genotyp = Erbanlagen (z. B. Aa), Phänotyp = Erscheinungsbild. Dominant setzt sich durch, rezessiv tritt nur bei aa auf. Reinerbig (homozygot): AA oder aa; mischerbig (heterozygot): Aa.'),
        v.merke('Die Pflanzen:', 'Die Erbse hat eine Schmetterlingsblüte aus Fahne, zwei Flügeln und Schiffchen. Sie bestäubt sich meist selbst – darum konnte Mendel gezielt kreuzen. Die Wunderblume hat eine Trichterblüte.'));
      return out;
    });
    v.intern = { schema, phaeno, setze: (m, a, b) => { mk = m; p1 = a; p2 = b; nach = null; }, kreuze };
  }
});
})();
