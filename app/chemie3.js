// Digitales Labor – Chemie 3: Atommodelle (Zeitstrahl Dalton bis Bohr), Rutherfords Streuversuch, Atomkern und Isotope
// Ergänzt den Versuch „Atombau: Schalenmodell“ (chemie2.js): dort Elektronen und Schalen, hier Geschichte der Modelle und der Kern.
(function () {
'use strict';
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const skal = C => L.clamp(Math.min(C.w / 1050, C.h / 640), .62, 1.7);
const schrift = (c, px, gew) => { c.font = (gew || 600) + ' ' + Math.max(9, Math.round(px)) + 'px Segoe UI, sans-serif'; };
// eigener Zeilenumbruch für Canvas-Text; liefert die y-Position nach der letzten Zeile
const umbruch = (c, text, x, y, maxB, zh) => { let zeile = '';
  for (const wort of String(text).split(' ')) { const t = zeile ? zeile + ' ' + wort : wort; if (zeile && c.measureText(t).width > maxB) { c.fillText(zeile, x, y); y += zh; zeile = wort; } else zeile = t; }
  if (zeile) { c.fillText(zeile, x, y); y += zh; } return y; };
const kugel = (c, x, y, r, hell, dunkel) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, hell); g.addColorStop(1, dunkel); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const karte = (c, x, y, w, hh, r) => { c.fillStyle = L.dunkel() ? 'rgba(17,24,39,.9)' : 'rgba(255,255,255,.93)'; L.rr(c, x, y, w, hh, r || 12); c.fill(); c.strokeStyle = L.dunkel() ? 'rgba(148,163,184,.35)' : 'rgba(100,116,139,.3)'; c.lineWidth = 1.5; c.stroke(); };
const hoch = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), tief = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const raum = (c, W, H) => M.schemaFlaeche(c, W, H, { ton: 'che' }); /* Labor-Look: Bühnentyp T3 statt eigener Navy-Fläche */
const mitte = (c, t, x, y) => { c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
const elektron = (c, x, y, r) => { kugel(c, x, y, r, '#bfdbfe', '#1d4ed8'); if (r >= 6) { c.fillStyle = '#fff'; schrift(c, r * 1.5, 800); c.textAlign = 'center'; mitte(c, '−', x, y); } };
const nukleon = (c, x, y, r, proton) => { kugel(c, x, y, r, proton ? '#fecaca' : '#f8fafc', proton ? '#dc2626' : '#64748b'); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  if (proton && r >= 6) { c.fillStyle = '#fff'; schrift(c, r * 1.3, 800); c.textAlign = 'center'; mitte(c, '+', x, y); } };
// dicht gepackter Kern (Sonnenblumen-Spirale) und gleichmäßige Mischung von Protonen und Neutronen
const kernLage = (A, rk) => { const P = []; for (let i = 0; i < A; i++) { const r = Math.sqrt(i) * rk * .98, w = i * 2.39996; P.push([Math.cos(w) * r, Math.sin(w) * r]); } return P; };
const kernArt = (p, A) => { const t = []; for (let i = 0; i < A; i++) t.push(Math.floor((i + 1) * p / A) > Math.floor(i * p / A)); return t; };
// Bewegung eines Alphateilchens im Coulombfeld (abstoßend): a = K·r̂/r². Ablenkung: tan(θ/2) = K/(v²·b)
const coulomb = (s, kerne, K, dt, n) => { const st = dt / n;
  for (let i = 0; i < n; i++) { let ax = 0, ay = 0; for (const k of kerne) { const dx = s.x - k.x, dy = s.y - k.y, r2 = Math.max(dx * dx + dy * dy, 4), r = Math.sqrt(r2); ax += K * dx / (r2 * r); ay += K * dy / (r2 * r); }
    s.vx += ax * st; s.vy += ay * st; s.x += s.vx * st; s.y += s.vy * st; } };
const gauss = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };

// =====================================================================
// 1) Atommodelle: Zeitstrahl Dalton (1803) – Thomson (1904) – Rutherford (1911) – Bohr (1913)
// =====================================================================
const MODELLE = [
  { jahr: 1803, name: 'Kugelmodell', forscher: 'John Dalton', farbe: '#64748b', kurz: 'massive, unteilbare Kugel',
    vorstellung: 'Atome sind winzige, massive Kugeln, die sich nicht weiter teilen lassen. Alle Atome eines Elements sind gleich. Atome verschiedener Elemente unterscheiden sich in Masse und Größe.',
    erklaert: 'Bei chemischen Reaktionen werden Atome nur neu verbunden – keines geht verloren. Daher bleibt die Masse erhalten, und Stoffe verbinden sich in festen Massenverhältnissen.',
    grenze: 'Es erklärt nicht, woher elektrische Ladungen kommen und warum man aus Atomen Teilchen herauslösen kann.',
    weiter: '1897 findet Thomson mit Kathodenstrahlen das Elektron: ein winziges, negativ geladenes Teilchen, das aus jedem Atom stammen kann. Das Atom ist also teilbar.' },
  { jahr: 1904, name: 'Rosinenkuchenmodell', forscher: 'Joseph J. Thomson', farbe: '#e76f6f', kurz: 'positive Masse mit Elektronen darin',
    vorstellung: 'Das Atom ist eine Kugel, in der die positive Ladung gleichmäßig verteilt ist. Darin stecken die negativ geladenen Elektronen wie Rosinen im Kuchenteig. Nach außen ist das Atom neutral.',
    erklaert: 'Atome enthalten Elektronen und sind trotzdem elektrisch neutral. Fehlen Elektronen oder kommen welche hinzu, entstehen geladene Ionen.',
    grenze: 'Schnelle Alphateilchen müssten eine dünne Goldfolie fast geradlinig durchfliegen. Große Ablenkungen oder gar Rückpraller sind in diesem Modell unmöglich.',
    weiter: 'Ab 1909 beschießen Geiger und Marsden in Rutherfords Labor Goldfolie mit Alphateilchen. Ergebnis: Ganz wenige Teilchen prallen zurück.' },
  { jahr: 1911, name: 'Kern-Hülle-Modell', forscher: 'Ernest Rutherford', farbe: '#f59e0b', kurz: 'winziger Kern, fast leere Hülle',
    vorstellung: 'Fast die gesamte Masse und die ganze positive Ladung sitzen in einem winzigen Atomkern. Die Elektronen bewegen sich in der riesigen, sonst leeren Atomhülle um den Kern.',
    erklaert: 'Den Streuversuch: Die meisten Alphateilchen fliegen durch den leeren Raum. Nur die sehr wenigen, die einem Kern sehr nahe kommen, werden stark abgelenkt.',
    grenze: 'Warum stürzen die Elektronen nicht in den Kern? Und warum senden Atome nur Licht ganz bestimmter Farben aus? Darauf hat das Modell keine Antwort.',
    weiter: 'Die Linienspektren (z. B. bei der Flammenfärbung) zeigen: Elektronen können im Atom nur bestimmte Energien haben.' },
  { jahr: 1913, name: 'Schalenmodell', forscher: 'Niels Bohr', farbe: '#3b82f6', kurz: 'Elektronen auf festen Schalen',
    vorstellung: 'Die Elektronen bewegen sich nur auf bestimmten Bahnen (Schalen) um den Kern. Jede Schale gehört zu einer Energiestufe. Solange ein Elektron auf seiner Schale bleibt, strahlt es nichts ab.',
    erklaert: 'Die Linienspektren: Nimmt ein Elektron Energie auf, springt es auf eine äußere Schale. Fällt es zurück, gibt es genau diese Energie als Licht einer bestimmten Farbe ab.',
    grenze: 'Elektronen sind keine Kügelchen auf festen Kreisbahnen. Heutige Modelle beschreiben nur Bereiche, in denen sich ein Elektron wahrscheinlich aufhält (Orbitale).',
    weiter: '1932 entdeckt Chadwick das Neutron im Atomkern. In der Schule arbeitest du weiter mit dem Schalenmodell, weil es den Aufbau der Elemente gut erklärt.' }
];
const EREIGNIS = [[0, '1897: Elektron entdeckt'], [1, '1909: Streuversuch'], [2, 'Linienspektren'], [3, '1932: Neutron']];
const TH_E = [[-.42, -.38], [.12, -.6], [.52, -.22], [-.12, .02], [.36, .28], [-.52, .32], [.06, .62], [-.72, -.04], [.62, .5]];
const BOHR_EL = { li: { name: 'Lithium', p: 3, n: 4, s: [2, 1], farbe: '#ff3b3b', fname: 'karminrot', rgb: [255, 70, 70] },
  na: { name: 'Natrium', p: 11, n: 12, s: [2, 8, 1], farbe: '#ffc400', fname: 'gelb', rgb: [255, 200, 0] },
  k: { name: 'Kalium', p: 19, n: 20, s: [2, 8, 8, 1], farbe: '#b388ff', fname: 'violett', rgb: [180, 130, 255] } };

L.versuch({ id: 'atommodelle', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '🕰️', titel: 'Atommodelle: Von Dalton bis Bohr', jg: '8–10',
  kurz: 'Zeitstrahl der Atommodelle: Kugelmodell, Rosinenkuchenmodell, Kern-Hülle-Modell und Schalenmodell bewegen sich. Welche Beobachtung führte jeweils zum nächsten Modell?',
  start(v) {
    const C = v.canvas(), c = C.ctx, rnd = L.zufall(11);
    const TH_PLUS = []; for (let i = 0; i < 18; i++) { const r = Math.sqrt(rnd()) * .82, w = rnd() * 6.283; TH_PLUS.push([Math.cos(w) * r, Math.sin(w) * r]); }
    const RU_E = Array.from({ length: 6 }, () => ({ a: .55 + rnd() * .38, b: .25 + rnd() * .6, phi: rnd() * 3.14, om: 1.4 + rnd() * 1.6, ph: rnd() * 6.28 }));
    let mi = 0, kern1913 = false, zeit = 0, alle = false, alleGesehen = false, ionT = -1, ionGemacht = false, reaktT = 0, schuesse = [], nSchuss = 0, el = 'na', sprung = null, photonen = [], knoten = [], feld = null;
    const gesehen = new Set([0]), farben = new Set();

    // --- die vier Modelle als Zeichnung (kl = klein für den Vergleich) ---
    const dalton = (cx, cy, R, kl) => {
      const r = kl ? R : R * .7, y0 = kl ? cy : cy - R * .25;
      M.schatten(c, cx, y0 + r * 1.04, r * 1.7, r * .12, .22); kugel(c, cx, y0, r, '#e2e8f0', '#334155');
      c.save(); c.beginPath(); c.arc(cx, y0, r, 0, 7); c.clip(); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = r * .05;
      for (let i = 0; i < 3; i++) { const a = zeit * .7 + i * Math.PI / 3; c.beginPath(); c.ellipse(cx, y0, Math.abs(Math.cos(a)) * r + .5, r, 0, 0, 7); c.stroke(); }
      const gl = c.createRadialGradient(cx - r * .4, y0 - r * .45, 0, cx - r * .4, y0 - r * .45, r * .5); gl.addColorStop(0, 'rgba(255,255,255,.75)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(cx - r, y0 - r, 2 * r, 2 * r); c.restore();
      if (kl) return;
      c.fillStyle = '#f8fafc'; schrift(c, r * .13, 700); c.textAlign = 'center'; c.fillText('massiv · unteilbar', cx, y0 + r * .05);
      // Atome verbinden sich in festen Anzahlverhältnissen (Zyklus 6 s)
      const t = reaktT % 6, s = t < 1.5 ? 0 : t < 2.5 ? (1 - Math.cos((t - 1.5) * Math.PI)) / 2 : t < 4.5 ? 1 : t < 5.5 ? (1 + Math.cos((t - 4.5) * Math.PI)) / 2 : 0;
      const ry = cy + R * .85, rH = R * .1, rO = R * .16, ox = cx + R * .25;
      const lage = [[cx - R * .85, ry - R * .1, ox - R * .2, ry - R * .1], [cx - R * .6, ry + R * .12, ox + R * .2, ry - R * .1], [cx - R * .1, ry, ox, ry + R * .02]];
      lage.forEach(([x0, yy0, x1, y1], i) => { const x = x0 + (x1 - x0) * s, y = yy0 + (y1 - yy0) * s; if (i < 2) kugel(c, x, y, rH, '#ffffff', '#94a3b8'); else kugel(c, x, y, rO, '#fca5a5', '#b91c1c'); });
      c.fillStyle = L.farbe('muted'); schrift(c, R * .075, 600); c.textAlign = 'center';
      c.fillText(s < .5 ? '2 Wasserstoff-Atome + 1 Sauerstoff-Atom' : 'Wasser-Teilchen (heute: H₂O)', cx, ry + R * .33);
    };
    const thomson = (cx, cy, R, kl) => {
      M.schatten(c, cx, cy + R * 1.04, R * 1.7, R * .12, .2);
      const g = c.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R); g.addColorStop(0, '#fff1e6'); g.addColorStop(.6, '#fdb3a4'); g.addColorStop(1, '#e06b5f'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      c.fillStyle = 'rgba(153,27,27,.42)'; schrift(c, R * .14, 800); c.textAlign = 'center'; TH_PLUS.forEach(([x, y]) => mitte(c, '+', cx + x * R, cy + y * R));
      const re = Math.max(4, R * .085);
      TH_E.forEach(([ex, ey], i) => { if (!kl && i === 2 && ionT >= 0) return; elektron(c, cx + ex * R + Math.sin(zeit * 7 + i * 1.7) * R * .015, cy + ey * R + Math.cos(zeit * 6 + i) * R * .015, re); });
      if (kl) return;
      if (ionT >= 0) { const d = Math.min(ionT * R * 1.3, R * 1.4), x = cx + TH_E[2][0] * R + d, y = cy + TH_E[2][1] * R - d * .3; if (ionT < 1.4) { M.leuchten(c, x, y, re * 3, [96, 165, 250], .7); elektron(c, x, y, re); }
        c.fillStyle = '#b91c1c'; schrift(c, R * .1, 800); c.textAlign = 'center'; c.fillText('positives Ion: ein Elektron fehlt', cx, cy + R * 1.22); }
      else { c.fillStyle = L.farbe('muted'); schrift(c, R * .085, 600); c.textAlign = 'center'; c.fillText('positiv geladener „Teig“ mit Elektronen als „Rosinen“', cx, cy + R * 1.22); }
    };
    const rutherford = (cx, cy, R, kl) => {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(96,165,250,.14)'); g.addColorStop(1, 'rgba(96,165,250,.03)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
      c.strokeStyle = 'rgba(96,165,250,.5)'; c.setLineDash([6, 6]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
      const re = Math.max(3.5, R * .05);
      RU_E.forEach(e => { const p = w => [cx + e.a * R * Math.cos(w) * Math.cos(e.phi) - e.b * R * Math.sin(w) * Math.sin(e.phi), cy + e.a * R * Math.cos(w) * Math.sin(e.phi) + e.b * R * Math.sin(w) * Math.cos(e.phi)];
        const w0 = zeit * e.om + e.ph; for (let j = 8; j > 0; j--) { const [x, y] = p(w0 - j * .07); c.fillStyle = `rgba(96,165,250,${.25 * (1 - j / 9)})`; c.beginPath(); c.arc(x, y, re * .7, 0, 7); c.fill(); }
        const [x, y] = p(w0); elektron(c, x, y, re); });
      M.leuchten(c, cx, cy, R * .13, [248, 113, 113], .9); kugel(c, cx, cy, Math.max(2.5, R * .025), '#fecaca', '#b91c1c');
      if (kl) return;
      for (const s of schuesse) { if (s.verz > 0 || !s.spur.length) continue; c.strokeStyle = 'rgba(251,146,60,.85)'; c.lineWidth = 2; c.beginPath(); s.spur.forEach(([x, y], i) => i ? c.lineTo(cx + x, cy + y) : c.moveTo(cx + x, cy + y)); c.stroke();
        M.leuchten(c, cx + s.x, cy + s.y, 10, [253, 224, 71], .9); kugel(c, cx + s.x, cy + s.y, 4, '#fef9c3', '#f59e0b'); }
      c.fillStyle = L.farbe('text'); schrift(c, R * .075, 700); c.textAlign = 'left'; c.fillText('← Atomkern: winzig, positiv, fast die ganze Masse', cx + R * .08, cy - R * .05);
      c.fillStyle = L.farbe('muted'); schrift(c, R * .075, 600); c.textAlign = 'center'; c.fillText('Atomhülle: fast leer – darin die Elektronen', cx, cy + R * 1.13);
      c.fillText('Wäre der Kern 1 mm groß, wäre das ganze Atom etwa 10 bis 100 m groß.', cx, cy + R * 1.25);
    };
    const bohr = (cx, cy, R, kl) => {
      const E = BOHR_EL[el], ns = E.s.length, rr = i => R * (.3 + .68 * i / ns), rk = Math.max(2, R * .034);
      for (let i = 0; i <= ns; i++) { c.strokeStyle = i < ns ? 'rgba(59,130,246,.6)' : 'rgba(148,163,184,.45)'; c.lineWidth = i < ns ? 2 : 1.5; c.setLineDash(i < ns ? [] : [5, 6]); c.beginPath(); c.arc(cx, cy, rr(i), 0, 7); c.stroke(); c.setLineDash([]);
        if (!kl) { c.fillStyle = L.farbe('muted'); schrift(c, R * .065, 700); c.textAlign = 'left'; c.fillText('KLMNO'[i] + (i === ns ? ' (frei)' : ''), cx + rr(i) * .72 + 4, cy - rr(i) * .7 - 2); } }
      const A = kern1913 ? E.p : E.p + E.n, lage = kernLage(A, rk), art = kern1913 ? lage.map(() => true) : kernArt(E.p, A); lage.forEach(([x, y], i) => nukleon(c, cx + x, cy + y, rk, art[i])); /* 1913: Kern nur als positive Ladung (Protonen), Neutronen erst 1932 entdeckt */
      if (!kl) { c.fillStyle = L.farbe('muted'); schrift(c, R * .06, 600); c.textAlign = 'center'; c.fillText(kern1913 ? 'Kern wie 1913 gedacht: nur positive Ladung – Neutronen waren noch unbekannt' : 'Hinweis: Neutronen im Kern kannte Bohr 1913 noch nicht (entdeckt 1932)', cx, cy + R * 1.29); }
      const re = Math.max(3.5, R * .045);
      E.s.forEach((anz, i) => { for (let j = 0; j < anz; j++) { const w = zeit * (1.1 / (i + 1)) + j / anz * Math.PI * 2 + i; let r = rr(i);
        const aussen = i === ns - 1 && j === anz - 1;
        if (aussen && sprung && !kl) { const t = sprung.t, q = t < .5 ? t / .5 : t < 1.7 ? 1 : Math.max(0, 1 - (t - 1.7) / .3); r = rr(i) + (rr(ns) - rr(i)) * q; sprung.ang = w; sprung.r = r / R;
          if (t < .5) { M.leuchten(c, cx + Math.cos(w) * r, cy + Math.sin(w) * r, re * 4, [251, 146, 60], .8); } }
        elektron(c, cx + Math.cos(w) * r, cy + Math.sin(w) * r, re); } });
      if (kl) return;
      for (const p of photonen) { const d0 = (p.r0 + p.t * 1.3) * R, len = R * .32; c.strokeStyle = BOHR_EL[p.el].farbe; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
        for (let s = 0; s <= len; s += 2) { const qd = d0 + s, off = Math.sin(s / len * Math.PI * 6) * 6; const x = cx + Math.cos(p.ang) * qd - Math.sin(p.ang) * off, y = cy + Math.sin(p.ang) * qd + Math.cos(p.ang) * off; s ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.globalAlpha = .25; c.lineWidth = 10; c.stroke(); c.globalAlpha = 1; c.lineWidth = 3; c.stroke(); } /* Lichtschein als breiter, durchscheinender Strich (kein Weichzeichner in der Zeichenschleife) */
      c.fillStyle = L.farbe('muted'); schrift(c, R * .08, 600); c.textAlign = 'center';
      const t = sprung ? sprung.t : 9;
      c.fillText(t < .5 ? 'Energie wird aufgenommen – das Elektron springt nach außen' : t < 1.7 ? 'angeregter Zustand: Elektron auf einer äußeren Schale' : t < 2.1 ? 'Elektron fällt zurück – Licht wird ausgesendet' : photonen.length ? `Licht: ${E.name} leuchtet ${E.fname}` : `${E.name}: ${E.s.join(' · ')} Elektronen auf den Schalen`, cx, cy + R * 1.17);
    };
    const MAL = [dalton, thomson, rutherford, bohr];
    const aktion = () => { if (mi === 0) reaktT = 0;
      else if (mi === 1) { if (ionT < 0) { ionT = 0; ionGemacht = true; } }
      else if (mi === 2) { const R = feld ? feld.r : 100; for (let i = 0; i < 6; i++) { const b = i === 0 ? (Math.random() * 2 - 1) * R * .05 : (Math.random() * 2 - 1) * R * .9; schuesse.push({ x: -R * 1.5, y: b, vx: R * 1.5, vy: 0, spur: [], R, verz: i * .15 }); } nSchuss += 6; }
      else if (mi === 3 && !sprung) sprung = { t: 0, el, emit: false, ang: 0, r: .5 }; };
    const AKTION = ['▶ Verbindung zeigen', '⚡ Elektron herauslösen', '☄ Alphateilchen schießen', '🔥 Energie zuführen'];

    v.zeiger(C.cv, { down: q => {
      for (const kn of knoten) if (Math.hypot(q.x - kn.x, q.y - kn.y) < kn.r) { waehle(kn.i); v.aktualisiere(); return; }
      if (!alle && feld && Math.hypot(q.x - feld.x, q.y - feld.y) < feld.r * 1.25) { aktion(); v.aktualisiere(); } } });

    v.loop(dt => {
      zeit += dt; reaktT += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted');
      if (ionT >= 0) { ionT += dt; if (ionT > 4) ionT = -1; }
      for (const s of schuesse) { if (s.verz > 0) { s.verz -= dt; continue; } coulomb(s, [{ x: 0, y: 0 }], s.R * .03 * (s.R * 1.5) ** 2, dt, 14); s.spur.push([s.x, s.y]); if (s.spur.length > 160) s.spur.shift(); }
      schuesse = schuesse.filter(s => Math.abs(s.x) < s.R * 1.75 && Math.abs(s.y) < s.R * 1.75);
      if (sprung) { sprung.t += dt; if (sprung.t > 1.85 && !sprung.emit) { sprung.emit = true; photonen.push({ t: 0, ang: sprung.ang, r0: sprung.r, el: sprung.el }); farben.add(sprung.el); } if (sprung.t > 2.1) sprung = null; }
      photonen.forEach(p => { p.t += dt; }); photonen = photonen.filter(p => p.t < 1.8);
      raum(c, W, H);
      // Zeitstrahl (nicht maßstäblich)
      const ty = H * .1, x0 = W * .2, x1 = W * .95, nx = i => x0 + (i + .5) / 4 * (x1 - x0);
      c.strokeStyle = mut; c.lineWidth = 3; c.beginPath(); c.moveTo(W * .03, ty); c.lineTo(W * .14, ty); c.moveTo(W * .16, ty); c.lineTo(x1, ty); c.stroke(); L.pfeil(c, x1 - 4, ty, x1 + 14, ty, mut, 3, 12);
      c.lineWidth = 2; c.beginPath(); c.moveTo(W * .14 - 4, ty + 8); c.lineTo(W * .14 + 4, ty - 8); c.moveTo(W * .16 - 4, ty + 8); c.lineTo(W * .16 + 4, ty - 8); c.stroke();
      c.fillStyle = mut; schrift(c, 12 * k, 600); c.textAlign = 'left'; c.fillText('Demokrit, um 400 v. Chr.:', W * .03, ty - 12 * k); c.fillText('„atomos“ = unteilbar', W * .03, ty + 20 * k);
      schrift(c, 10.5 * k, 500); c.textAlign = 'right'; c.fillText('(nicht maßstäblich)', x1, ty + 46 * k);
      knoten = [];
      EREIGNIS.forEach(([i, t]) => { const x = i < 3 ? (nx(i) + nx(i + 1)) / 2 : (nx(3) + x1) / 2 + 8; c.fillStyle = mut; c.save(); c.translate(x, ty); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore(); schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText(t, x, ty - 12 * k); });
      MODELLE.forEach((m, i) => { const x = nx(i), r = 15 * k, an = i === mi && !alle; c.fillStyle = an ? m.farbe : (L.dunkel() ? '#1e293b' : '#fff'); c.beginPath(); c.arc(x, ty, r, 0, 7); c.fill(); c.strokeStyle = m.farbe; c.lineWidth = 3; c.stroke();
        if (gesehen.has(i)) { c.fillStyle = an ? '#fff' : m.farbe; schrift(c, 13 * k, 800); c.textAlign = 'center'; mitte(c, '✓', x, ty); }
        c.fillStyle = ink; schrift(c, 14 * k, 800); c.textAlign = 'center'; c.fillText(String(m.jahr), x, ty - r - 22 * k); schrift(c, 13 * k, an ? 800 : 600); c.fillStyle = an ? m.farbe : ink; c.fillText(m.name, x, ty + r + 17 * k);
        knoten.push({ x, y: ty, r: 30 * k, i }); });
      if (alle) {
        const R = Math.min(W * .085, H * .17), y = H * .46;
        MODELLE.forEach((m, i) => { const x = W * (.125 + .25 * i); MAL[i](x, y, R, true); knoten.push({ x, y, r: R * 1.2, i });
          c.fillStyle = m.farbe; schrift(c, 15 * k, 800); c.textAlign = 'center'; c.fillText(m.name, x, y + R * 1.35 + 14 * k);
          c.fillStyle = ink; schrift(c, 13 * k, 600); c.fillText(m.forscher + ', ' + m.jahr, x, y + R * 1.35 + 34 * k);
          c.fillStyle = mut; schrift(c, 13 * k, 500); umbruch(c, m.kurz, x, y + R * 1.35 + 54 * k, W * .21, 17 * k);
          if (i < 3) { c.fillStyle = mut; schrift(c, 22 * k, 700); mitte(c, '→', W * (.25 + .25 * i), y); } });
        c.fillStyle = mut; schrift(c, 13 * k, 600); c.textAlign = 'center'; c.fillText('Jedes Modell erklärt mehr Beobachtungen als das vorige. Tippe ein Modell an, um es genauer anzusehen.', W / 2, H - 16 * k);
        feld = null; return; }
      // Einzelansicht: Modell links, Erklärkarte rechts
      const R = Math.min(W * .2, H * .28), cx = W * .3, cy = H * .55; feld = { x: cx, y: cy, r: R };
      c.save(); c.beginPath(); c.rect(0, H * .19, W * .585, H * .81); c.clip(); MAL[mi](cx, cy, R, false); c.restore();
      c.fillStyle = mut; schrift(c, 13 * k, 600); c.textAlign = 'center'; c.fillText('👆 Tippe auf das Atom: ' + AKTION[mi].replace(/^\S+\s/, ''), cx, H - 12 * k);
      const m = MODELLE[mi], kx = W * .6, ky = H * .21, kw = W * .38, kh = H * .76; karte(c, kx, ky, kw, kh);
      c.fillStyle = m.farbe; c.fillRect(kx, ky + 12, 5, kh - 24);
      c.save(); c.beginPath(); c.rect(kx, ky, kw, kh); c.clip();
      let y = ky + 30 * k; c.textAlign = 'left'; c.fillStyle = m.farbe; schrift(c, 20 * k, 800); c.fillText(m.name, kx + 18, y); y += 20 * k;
      c.fillStyle = mut; schrift(c, 13 * k, 600); c.fillText(m.forscher + ' · ' + m.jahr, kx + 18, y); y += 24 * k;
      for (const [t, txt] of [['Vorstellung', m.vorstellung], ['Das erklärt das Modell', m.erklaert], ['Grenze des Modells', m.grenze], [mi < 3 ? 'Der Weg zum nächsten Modell' : 'Und danach?', m.weiter]]) {
        c.fillStyle = m.farbe; schrift(c, 13.5 * k, 800); c.fillText(t, kx + 18, y); y += 17 * k; c.fillStyle = ink; schrift(c, 13 * k, 500); y = umbruch(c, txt, kx + 18, y, kw - 34, 17 * k) + 8 * k; }
      if (mi === 3) { c.fillStyle = mut; schrift(c, 12.5 * k, 600); umbruch(c, 'Flammenfärbung: Lithium karminrot, Natrium gelb, Kalium violett – jedes Element hat „seine“ Lichtfarbe.', kx + 18, y, kw - 34, 16 * k); }
      c.restore();
    });

    const box = h('div');
    const wahlM = v.wahl(MODELLE.map((m, i) => [i, m.jahr + ': ' + m.name]), mi, w => waehle(w));
    const ansicht = v.wahl([[false, 'Einzeln mit Erklärung'], [true, 'Alle vier vergleichen']], alle, w => { alle = w; if (w) alleGesehen = true; });
    const baue = () => { box.innerHTML = ''; box.append(v.knopf(AKTION[mi], () => aktion(), 'prim'));
      if (mi === 3) box.append(v.titel('Element (Flammenfärbung)'), v.wahl(Object.entries(BOHR_EL).map(([kk, e]) => [kk, e.name]), el, w => { el = w; sprung = null; photonen = []; }),
        v.titel('Atomkern'), v.wahl([[false, 'heutiger Stand (mit Neutronen)'], [true, 'wie 1913 (ohne Neutronen)']], kern1913, w => { kern1913 = w; }));
      if (mi === 2) box.append(v.text('Mehr dazu im Versuch „Rutherfords Streuversuch“.'));
      if (mi === 3) box.append(v.text('Elektronen auf die Schalen setzen kannst du im Versuch „Atombau: Schalenmodell“.')); };
    const waehle = i => { mi = i; gesehen.add(i); alle = false; wahlM.setze(i); ansicht.setze(false); baue(); };
    v.regler.append(v.titel('Atommodell'), wahlM, box, v.titel('Ansicht'), ansicht, v.text('Tippe auf den Zeitstrahl, um ein Modell zu wählen. Tippe auf das Atom, um es in Aktion zu sehen.'));
    baue();
    v.schritte([
      { text: 'Tippe auf dem <b>Zeitstrahl</b> nacheinander alle vier Modelle an und lies jeweils die Vorstellung.', pruef: () => gesehen.size === 4, ziel: 'Alle vier Modelle ansehen.' },
      { text: '<b>Rosinenkuchenmodell:</b> Löse ein Elektron heraus. Welche Ladung hat das Atom danach?', pruef: () => ionGemacht, tipp: 'Das Atom war neutral. Fehlt ein negatives Elektron, überwiegt die positive Ladung.' },
      { text: '<b>Kern-Hülle-Modell:</b> Schieße mehrmals Alphateilchen durch das Atom. Welche Teilchen werden abgelenkt?', pruef: () => nSchuss >= 12, ziel: 'Mindestens zweimal schießen.', tipp: 'Nur Teilchen, die sehr nah am Kern vorbeifliegen, werden stark abgelenkt – der Kern stößt die positiven Alphateilchen ab.' },
      { text: '<b>Schalenmodell:</b> Führe dem Natriumatom Energie zu. Was passiert mit dem äußeren Elektron – und was siehst du?', pruef: () => farben.has('na') },
      { text: 'Wiederhole es mit <b>Lithium</b> und <b>Kalium</b>. Warum leuchtet jedes Element in einer anderen Farbe?', pruef: () => farben.has('li') && farben.has('k'), tipp: 'Die Schalen haben bei jedem Element andere Energien. Die Energie des Lichts (seine Farbe) entspricht dem Energieunterschied der Schalen.' },
      { text: 'Vergleiche <b>alle vier Modelle</b> nebeneinander. Was ist bei jedem Schritt neu dazugekommen?', pruef: () => alleGesehen },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [v.tabelle(['Jahr', 'Forscher', 'Modell', 'Kern der Vorstellung', 'Warum ein neues Modell?'], MODELLE.map((m, i) => [String(m.jahr), m.forscher, m.name, m.kurz, i < 3 ? EREIGNIS[i][1] : '(Neutron 1932, Orbitale)'])),
      v.merke('Modelle:', 'Ein Atommodell ist eine Vorstellung, mit der man Beobachtungen erklärt. Passt eine neue Beobachtung nicht dazu, wird das Modell verändert oder ersetzt. Kein Modell zeigt, wie ein Atom „wirklich aussieht“.'),
      v.merke('Kern-Hülle-Modell:', 'Das Atom besteht aus einem winzigen, positiv geladenen Kern (Protonen und Neutronen) und einer fast leeren Hülle mit den Elektronen.'),
      v.merke('Schalenmodell:', 'Die Elektronen befinden sich auf Schalen mit bestimmten Energien. Beim Zurückspringen auf eine innere Schale wird Licht einer bestimmten Farbe ausgesendet (Flammenfärbung).')]);
    v.intern = { waehle, aktion, zustand: () => ({ mi, gesehen: gesehen.size, ionGemacht, nSchuss, farben: [...farben] }) };
  }
});

// =====================================================================
// 2) Rutherfords Streuversuch (Geiger und Marsden, 1909–1913)
// Kern-Hülle-Modell: Ablenkung an einem Kern, tan(θ/2) = k/b (b = Stoßparameter, k = halber Mindestabstand beim zentralen Stoß).
// b ist gleichmäßig über die Fläche verteilt, die zu einem Atom gehört: b = b_max·√u. Mit b_max = 89·k(Gold) wird
// etwa jedes 8000. Teilchen um mehr als 90° abgelenkt (wie bei Geiger und Marsden). k ist proportional zur Kernladung Z.
// Rosinenkuchenmodell: nur viele winzige Ablenkungen, im Mittel etwa 1° (Gauß-Verteilung) – nie große Winkel.
// =====================================================================
const BINS = [0, 2, 5, 10, 30, 60, 90, 180], BMAX = 89, SIG_T = 1.0, SIG_K = .35;
const FOLIEN = { gold: { name: 'Gold (Z = 79)', kurz: 'Gold', Z: 79, farbe: ['#fde68a', '#b8860b'] }, alu: { name: 'Aluminium (Z = 13)', kurz: 'Aluminium', Z: 13, farbe: ['#f1f5f9', '#94a3b8'] } };
const MODELL_S = { thomson: 'Rosinenkuchenmodell (Vorhersage)', kern: 'Kern-Hülle-Modell (Rutherford)' };
const thetaKern = (b, zrel) => 2 * Math.atan(zrel / b) * 180 / Math.PI;
const ablenkung = (modell, folie) => { const zr = FOLIEN[folie].Z / 79;
  if (modell === 'thomson') return Math.min(180, Math.abs(gauss() * SIG_T * Math.sqrt(zr)));
  const b = BMAX * Math.sqrt(Math.random()); return L.clamp(Math.abs(thetaKern(b, zr) + gauss() * SIG_K), 0, 180); };
const binNr = th => { for (let i = BINS.length - 2; i >= 0; i--) if (th >= BINS[i]) return i; return 0; };
const neueStat = () => ({ n: 0, bins: BINS.slice(1).map(() => 0), ring: new Array(90).fill(0), max: 0 });

L.versuch({ id: 'streuversuch', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '☄️', titel: 'Rutherfords Streuversuch', jg: '8–10',
  kurz: 'Alphateilchen auf eine hauchdünne Goldfolie schießen, Lichtblitze auf dem Leuchtschirm zählen und die Ablenkwinkel auswerten: Was sagt das Rosinenkuchenmodell voraus, was beobachtet man wirklich?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modell = 'thomson', folie = 'gold', laeuft = false, rate = 200, akku = 0, zeit = 0, flug = [], blitze = [], lupe = [], lupeT = 0, startKnopf = null;
    const stat = {}; const S = () => (stat[modell + '-' + folie] = stat[modell + '-' + folie] || neueStat());
    const zaehle = (n, mo, fo, sichtbar) => { const key = mo + '-' + fo, st = (stat[key] = stat[key] || neueStat()), visP = Math.min(1, 22 / Math.max(1, rate));
      for (let i = 0; i < n; i++) { const th = ablenkung(mo, fo); st.n++; st.bins[binNr(th)]++; st.ring[Math.min(89, Math.floor(th / 2))]++; if (th > st.max) st.max = th;
        if (sichtbar && (th > 20 || Math.random() < visP) && flug.length < 140) flug.push({ s: 0, th, seite: Math.random() < .5 ? -1 : 1, y0: (Math.random() - .5) }); }
      return st; };
    const umschalten = () => { laeuft = !laeuft; if (startKnopf) startKnopf.textContent = laeuft ? '⏸ Anhalten' : '▶ Bestrahlung starten'; };
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted'), dunkel = L.dunkel(), F = FOLIEN[folie];
      if (laeuft) { akku += rate * dt; const n = Math.floor(akku); akku -= n; zaehle(n, modell, folie, true); }
      raum(c, W, H);
      // --- Aufbau in der Vakuumkammer (Draufsicht) ---
      const R = Math.min(H * .3, W * .2), fx = W * .29, cy = H * .54, bw = R * .07, v0 = R * 1.9, d1 = R * .58;
      const kam = c.createRadialGradient(fx, cy, R * .2, fx, cy, R * 1.2); kam.addColorStop(0, '#1e293b'); kam.addColorStop(1, '#0b1220'); c.fillStyle = kam; c.beginPath(); c.arc(fx, cy, R * 1.17, 0, 7); c.fill();
      const st = c.createLinearGradient(fx - R, cy - R, fx + R, cy + R); st.addColorStop(0, '#cbd5e1'); st.addColorStop(.5, '#64748b'); st.addColorStop(1, '#e2e8f0'); c.strokeStyle = st; c.lineWidth = 10 * k; c.beginPath(); c.arc(fx, cy, R * 1.17 + 5 * k, 0, 7); c.stroke();
      c.fillStyle = '#475569'; c.fillRect(fx - 12 * k, cy + R * 1.17 + 8 * k, 24 * k, 18 * k); c.fillStyle = mut; schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText('zur Vakuumpumpe', fx, cy + R * 1.17 + 40 * k);
      c.fillText('Vakuumkammer – luftleer, denn in Luft fliegen Alphateilchen nur wenige Zentimeter weit', fx + R * .25, cy - R * 1.17 - 16 * k);
      // Leuchtschirm (Zinksulfid) als Ring mit Winkelskala
      const lueck = 14 * Math.PI / 180;
      c.strokeStyle = 'rgba(110,231,183,.28)'; c.lineWidth = 12 * k; c.beginPath(); c.arc(fx, cy, R, -Math.PI + lueck, Math.PI - lueck); c.stroke();
      const st0 = S(), rmax = Math.max(1, ...st0.ring);
      for (let i = 0; i < 90; i++) { const n = st0.ring[i]; if (!n) continue; const a = Math.log10(1 + n) / Math.log10(1 + rmax); c.strokeStyle = `rgba(134,239,172,${.15 + .8 * a})`; c.lineWidth = 12 * k;
        for (const sg of [-1, 1]) { const w0 = sg * i * 2 * Math.PI / 180, w1 = sg * (i + 1) * 2 * Math.PI / 180; c.beginPath(); c.arc(fx, cy, R, Math.min(w0, w1), Math.max(w0, w1) + .002); c.stroke(); } }
      c.fillStyle = '#cbd5e1'; schrift(c, 10.5 * k, 600); c.textAlign = 'center';
      for (let a = 0; a <= 150; a += 30) { const w = -a * Math.PI / 180; c.strokeStyle = 'rgba(203,213,225,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(fx + Math.cos(w) * (R + 7 * k), cy + Math.sin(w) * (R + 7 * k)); c.lineTo(fx + Math.cos(w) * (R + 13 * k), cy + Math.sin(w) * (R + 13 * k)); c.stroke(); mitte(c, a + '°', fx + Math.cos(w) * (R + 24 * k), cy + Math.sin(w) * (R + 24 * k)); }
      // Bleiblock mit Präparat und Blende
      const bx0 = fx - R * .8, bx1 = fx - R * .46, bh = R * .36, bl = c.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2); bl.addColorStop(0, '#94a3b8'); bl.addColorStop(.5, '#475569'); bl.addColorStop(1, '#334155');
      c.fillStyle = bl; L.rr(c, bx0, cy - bh / 2, bx1 - bx0, bh, 4); c.fill(); c.fillStyle = '#0f172a'; c.fillRect(bx0 + (bx1 - bx0) * .35, cy - bw / 2, (bx1 - bx0) * .65, bw);
      M.leuchten(c, bx0 + (bx1 - bx0) * .35, cy, 16 * k, [190, 242, 100], .8 + .2 * Math.sin(zeit * 8)); kugel(c, bx0 + (bx1 - bx0) * .35, cy, 4 * k, '#ecfccb', '#65a30d');
      const sx = bx0 + (bx1 - bx0) * .16, sy = cy - bh * .3, sr = 6 * k; c.fillStyle = '#fde047'; c.beginPath(); c.arc(sx, sy, sr * 1.25, 0, 7); c.fill(); c.fillStyle = '#111';
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, sr, a - .5, a + .5); c.closePath(); c.fill(); } c.fillStyle = '#fde047'; c.beginPath(); c.arc(sx, sy, sr * .25, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(sx, sy, sr * .15, 0, 7); c.fill();
      c.fillStyle = '#334155'; c.fillRect(fx - R * .3, cy - R * .2, 4 * k, R * .2 - bw / 2); c.fillRect(fx - R * .3, cy + bw / 2, 4 * k, R * .2 - bw / 2);
      if (laeuft) { const g = c.createLinearGradient(bx1, 0, fx, 0); g.addColorStop(0, 'rgba(253,224,71,.35)'); g.addColorStop(1, 'rgba(253,224,71,.12)'); c.fillStyle = g; c.fillRect(bx1, cy - bw / 2, fx - bx1, bw); }
      // Folie
      const fg = c.createLinearGradient(fx - 3, 0, fx + 3, 0); fg.addColorStop(0, F.farbe[1]); fg.addColorStop(.5, F.farbe[0]); fg.addColorStop(1, F.farbe[1]); c.fillStyle = fg; c.fillRect(fx - 2 * k, cy - R * .28, 4 * k, R * .56);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 3 * k; c.strokeRect(fx - 5 * k, cy - R * .3, 10 * k, R * .6);
      // fliegende Alphateilchen: erst zur Folie, dann unter dem Winkel θ zum Schirm
      for (const p of flug) { p.s += v0 * dt; }
      for (const p of flug) { const y0 = cy + p.y0 * bw, s2 = p.s - (fx - (bx1 - 2)), x = s2 < 0 ? bx1 + p.s : fx + Math.cos(p.seite * p.th * Math.PI / 180) * s2, y = s2 < 0 ? y0 : y0 + Math.sin(-p.seite * p.th * Math.PI / 180) * s2;
        if (s2 > 0) { c.strokeStyle = 'rgba(253,186,116,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(fx, y0); c.lineTo(x, y); c.stroke(); }
        M.leuchten(c, x, y, 7 * k, [253, 224, 71], .8); c.fillStyle = '#fef08a'; c.beginPath(); c.arc(x, y, 2.2 * k, 0, 7); c.fill();
        if (s2 >= R - 3) { p.weg = true; blitze.push({ w: -p.seite * p.th * Math.PI / 180, t: 0 }); } }
      flug = flug.filter(p => !p.weg);
      for (const b of blitze) { b.t += dt; const x = fx + Math.cos(b.w) * R, y = cy + Math.sin(b.w) * R, a = Math.max(0, 1 - b.t / .7); M.leuchten(c, x, y, 18 * k * (0.6 + a), [134, 239, 172], a); c.fillStyle = `rgba(240,255,244,${a})`; c.beginPath(); c.arc(x, y, 3 * k, 0, 7); c.fill(); }
      blitze = blitze.filter(b => b.t < .7);
      c.fillStyle = '#e2e8f0'; schrift(c, 11 * k, 600); c.textAlign = 'left'; c.fillText('Bleiblock mit Alphastrahler', bx0 - 6 * k, cy + bh / 2 + 16 * k); c.textAlign = 'center'; c.fillText(F.kurz + 'folie', fx, cy + R * .3 + 16 * k);
      c.fillText('Leuchtschirm (Zinksulfid): Jeder Treffer blitzt auf', fx + R * .2, cy + R * .7);
      // Kopfzeile mit Zählerstand
      const tot = S(), gross = tot.bins[6];
      c.textAlign = 'left'; c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText(MODELL_S[modell] + ' · ' + F.name, 16, 26 * k);
      schrift(c, 14 * k, 600); c.fillStyle = mut; c.fillText(`gezählt: ${tot.n.toLocaleString('de-DE')} Alphateilchen · über 90° abgelenkt: ${gross}${gross ? ' (etwa 1 von ' + Math.round(tot.n / gross).toLocaleString('de-DE') + ')' : ''} · größter Winkel: ${zk(tot.max, 1)}°`, 16, 48 * k);
      // --- Lupe: Blick in die Folie ---
      const LR = Math.min(W * .15, H * .21), lx = W - LR - 22 * k, ly = 30 * k + LR, zr = F.Z / 79, lv = LR * 1.25;
      const kerne = [-.66, 0, .66].map(f => ({ x: lx, y: ly + f * LR }));
      if (laeuft) { lupeT += dt; if (lupeT > .2) { lupeT = 0; lupe.push({ x: lx - LR, y: ly + (Math.random() * 2 - 1) * LR * .95, vx: lv, vy: 0, spur: [] }); } }
      for (const p of lupe) { if (modell === 'kern') coulomb(p, kerne, LR * .035 * zr * lv * lv, dt, 12); else { if (Math.abs(p.x - lx) < LR * .33) p.vy += gauss() * LR * .02 * Math.sqrt(zr); p.x += p.vx * dt; p.y += p.vy * dt; } p.spur.push([p.x, p.y]); if (p.spur.length > 90) p.spur.shift(); }
      lupe = lupe.filter(p => Math.hypot(p.x - lx, p.y - ly) < LR * 1.15);
      c.save(); c.beginPath(); c.arc(lx, ly, LR, 0, 7); c.fillStyle = '#0b1220'; c.fill(); c.clip();
      if (modell === 'kern') kerne.forEach((kn, i) => { c.fillStyle = 'rgba(96,165,250,.08)'; c.beginPath(); c.arc(kn.x, kn.y, LR * .33, 0, 7); c.fill(); c.strokeStyle = 'rgba(96,165,250,.25)'; c.setLineDash([4, 5]); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
        M.leuchten(c, kn.x, kn.y, LR * .08, [248, 113, 113], .9); kugel(c, kn.x, kn.y, Math.max(2.5, LR * .022), '#fecaca', '#b91c1c');
        for (let j = 0; j < 3; j++) { const w = zeit * (1.5 + j * .4) + i * 2 + j * 2.1; elektron(c, kn.x + Math.cos(w) * LR * .28, kn.y + Math.sin(w * 1.3) * LR * .2, Math.max(2.5, LR * .025)); } });
      else kerne.forEach((kn, i) => { const g = c.createRadialGradient(kn.x - LR * .1, kn.y - LR * .1, 2, kn.x, kn.y, LR * .33); g.addColorStop(0, 'rgba(255,220,205,.55)'); g.addColorStop(1, 'rgba(224,107,95,.4)'); c.fillStyle = g; c.beginPath(); c.arc(kn.x, kn.y, LR * .33, 0, 7); c.fill();
        TH_E.slice(0, 6).forEach(([ex, ey], j) => elektron(c, kn.x + ex * LR * .3, kn.y + ey * LR * .3 + Math.sin(zeit * 6 + j + i) * 1, Math.max(2.5, LR * .025))); });
      for (const p of lupe) { c.strokeStyle = 'rgba(251,146,60,.8)'; c.lineWidth = 1.6; c.beginPath(); p.spur.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); M.leuchten(c, p.x, p.y, 6, [253, 224, 71], .9); }
      c.restore(); c.strokeStyle = '#94a3b8'; c.lineWidth = 5 * k; c.beginPath(); c.arc(lx, ly, LR, 0, 7); c.stroke();
      c.fillStyle = mut; schrift(c, 12 * k, 700); c.textAlign = 'center'; c.fillText('🔍 Lupe: Blick in die Folie', lx, ly - LR - 9 * k);
      schrift(c, 10.5 * k, 500); c.fillText(modell === 'kern' ? 'nicht maßstäblich – der Kern ist in Wahrheit winzig' : 'positive Ladung ist verteilt: Sie lenkt kaum ab', lx, ly + LR + 15 * k);
      // --- Histogramm der Ablenkwinkel ---
      const hx = W * .58, hy = ly + LR + 32 * k, hw = W * .4, hh = H - hy - 12 * k; karte(c, hx, hy, hw, hh);
      const ander = stat[(modell === 'kern' ? 'thomson' : 'kern') + '-' + folie], top = hy + 60 * k, ph = hh - 60 * k - 46 * k, nb = BINS.length - 1, sb = (hw - 30) / nb;
      const maxN = Math.max(1, ...tot.bins, ...(ander ? ander.bins : [0])), hoehe = n => n ? Math.max(3, Math.log10(1 + n) / Math.log10(1 + maxN) * ph) : 0;
      c.fillStyle = ink; schrift(c, 13.5 * k, 800); c.textAlign = 'left'; c.fillText('Anzahl der Treffer je Ablenkwinkel', hx + 14, hy + 20 * k);
      c.fillStyle = mut; schrift(c, 10.5 * k, 500); c.fillText('Balkenhöhe gestaucht, damit auch seltene Treffer sichtbar sind', hx + 14, hy + 35 * k);
      for (let i = 0; i < nb; i++) { const x = hx + 15 + i * sb, b = sb * .62, n = tot.bins[i], hb = hoehe(n), y0 = top + ph;
        if (ander && ander.n) { const ha = hoehe(ander.bins[i]); c.strokeStyle = mut; c.setLineDash([4, 3]); c.lineWidth = 1.2; c.strokeRect(x + b * .5, y0 - ha, b * .62, ha); c.setLineDash([]); }
        const g = c.createLinearGradient(0, y0 - hb, 0, y0); g.addColorStop(0, modell === 'kern' ? '#fbbf24' : '#f87171'); g.addColorStop(1, modell === 'kern' ? '#d97706' : '#b91c1c'); c.fillStyle = g; c.fillRect(x, y0 - hb, b, hb);
        c.fillStyle = ink; schrift(c, 11 * k, 700); c.textAlign = 'center'; c.fillText(n.toLocaleString('de-DE'), x + b / 2, y0 - hb - 4); schrift(c, 10 * k, 600); c.fillStyle = mut;
        c.fillText(BINS[i] + '–' + BINS[i + 1] + '°', x + b / 2, y0 + 14 * k); c.fillText(tot.n ? zk(n / tot.n * 100, n / tot.n < .01 ? 3 : 1) + ' %' : '', x + b / 2, y0 + 28 * k); }
      if (ander && ander.n) { c.fillStyle = mut; schrift(c, 10.5 * k, 600); c.textAlign = 'right'; c.fillText('gestrichelt: ' + (modell === 'kern' ? 'Rosinenkuchenmodell' : 'Kern-Hülle-Modell'), hx + hw - 12, hy + 20 * k); }
    });
    const n2 = h('span');
    startKnopf = v.knopf('▶ Bestrahlung starten', umschalten, 'prim');
    v.regler.append(v.titel('Welches Atommodell?'), v.wahl(Object.entries(MODELL_S), modell, w => { modell = w; lupe = []; flug = []; }),
      v.titel('Folie'), v.wahl(Object.entries(FOLIEN).map(([kk, f]) => [kk, f.name]), folie, w => { folie = w; lupe = []; flug = []; }),
      startKnopf, v.slider({ label: 'Alphateilchen pro Sekunde', min: 10, max: 3000, step: 10, wert: rate, onInput: x => { rate = x; } }),
      h('div', { class: 'reihe' }, v.knopf('⏩ 100 000 Teilchen sofort', () => { zaehle(100000, modell, folie, false); L.toast('100 000 Alphateilchen gezählt.'); }), v.knopf('↺ Zähler leeren', () => { delete stat[modell + '-' + folie]; })),
      v.text('Geiger und Marsden zählten die Lichtblitze stundenlang im abgedunkelten Raum mit einem Mikroskop. Hier zählt der Computer.'), n2);
    v.schritte([
      { text: 'Wähle das <b>Rosinenkuchenmodell</b> und starte die Bestrahlung. Was sagt dieses Modell über die Ablenkwinkel voraus? Zähle mindestens 2000 Teilchen.', pruef: () => (stat['thomson-gold'] || {}).n >= 2000, ziel: 'Rosinenkuchenmodell, Goldfolie: 2000 Teilchen.' },
      { text: 'Wechsle zum <b>Kern-Hülle-Modell</b>. Lass mindestens 20 000 Teilchen auf die Goldfolie fliegen (Regler nach rechts oder ⏩).', pruef: () => (stat['kern-gold'] || {}).n >= 20000, ziel: 'Kern-Hülle-Modell, Goldfolie: 20 000 Teilchen.' },
      { text: 'Hat ein Teilchen die Folie <b>rückwärts</b> verlassen (über 90°)? Wie selten ist das?', pruef: () => (stat['kern-gold'] || { bins: [] }).bins[6] >= 1, tipp: 'Bei Geiger und Marsden war es etwa 1 von 8000 Teilchen. Mit ⏩ geht es schneller.' },
      { text: 'Beobachte in der <b>🔍 Lupe</b>, welche Teilchen stark abgelenkt werden. Wie nah sind sie am Kern?', tipp: 'Je kleiner der Abstand b der Flugbahn vom Kern, desto stärker die Abstoßung: tan(θ/2) = k / b.' },
      { text: 'Vergleiche mit einer <b>Aluminiumfolie</b> (Kern mit nur 13 Protonen): mindestens 20 000 Teilchen.', pruef: () => (stat['kern-alu'] || {}).n >= 20000 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => { const sp = ['thomson-gold', 'kern-gold', 'kern-alu'].filter(kk => stat[kk] && stat[kk].n);
      const kopf = ['Ablenkwinkel', ...sp.map(kk => (kk.startsWith('kern') ? 'Kern-Hülle' : 'Rosinenkuchen') + ', ' + FOLIEN[kk.split('-')[1]].kurz)];
      const zeilen = BINS.slice(0, -1).map((b, i) => [b + '° bis ' + BINS[i + 1] + '°', ...sp.map(kk => stat[kk].bins[i].toLocaleString('de-DE') + ' (' + zk(stat[kk].bins[i] / stat[kk].n * 100, 3) + ' %)')]);
      zeilen.push(['gezählt', ...sp.map(kk => stat[kk].n.toLocaleString('de-DE'))]);
      return [sp.length ? v.tabelle(kopf, zeilen) : v.text('Noch keine Messung – starte die Bestrahlung.'),
        v.merke('Beobachtung:', 'Fast alle Alphateilchen fliegen nahezu geradeaus durch die Goldfolie. Sehr wenige werden stark abgelenkt, einige prallen sogar zurück.'),
        v.merke('Rutherfords Schluss:', 'Das Atom ist fast leer. Die positive Ladung und fast die gesamte Masse sitzen in einem winzigen Kern. Nur Teilchen, die einem Kern sehr nahe kommen, werden von ihm stark abgestoßen. Im Rosinenkuchenmodell wäre das unmöglich.'),
        v.merke('Physik dahinter:', 'Kern und Alphateilchen sind beide positiv und stoßen sich ab. Für den Abstand b der Flugbahn vom Kern gilt tan(θ/2) = k / b: Je kleiner b, desto größer der Ablenkwinkel θ. Ein Kern mit mehr Protonen (Gold: 79, Aluminium: 13) lenkt stärker ab.')]; });
    v.intern = { thetaKern, ablenkung, zaehle: (n, mo, fo) => zaehle(n, mo, fo, false), stat: () => stat, starte: () => { if (!laeuft) umschalten(); } };
  }
});

// =====================================================================
// 3) Atomkern und Isotope: Protonen und Neutronen in den Kern ziehen.
// Nuklide der Elemente 1–12 (Halbwertszeiten gerundet). Farben wie in der Nuklidkarte:
// schwarz = stabil, blau = β⁻-Strahler, rot = β⁺-Strahler / Elektroneneinfang, gelb = α-Strahler.
// =====================================================================
const EL = [null, ['H', 'Wasserstoff'], ['He', 'Helium'], ['Li', 'Lithium'], ['Be', 'Beryllium'], ['B', 'Bor'], ['C', 'Kohlenstoff'], ['N', 'Stickstoff'], ['O', 'Sauerstoff'], ['F', 'Fluor'], ['Ne', 'Neon'], ['Na', 'Natrium'], ['Mg', 'Magnesium']];
const ISO = { // 'Z-A': [Halbwertszeit ('' = stabil), Zerfallsart, Hinweis]
  '0-1': ['etwa 10 min', 'b-', 'freies Neutron – kein Element'],
  '1-1': ['', '', '99,98 % – „Protium“'], '1-2': ['', '', '0,02 % – Deuterium („schwerer Wasserstoff“)'], '1-3': ['12,3 Jahre', 'b-', 'Tritium – in Leuchtfarben'],
  '2-3': ['', '', '0,0001 %'], '2-4': ['', '', 'fast 100 % – Ballongas'], '2-6': ['0,8 s', 'b-', ''], '2-8': ['0,12 s', 'b-', ''],
  '3-6': ['', '', '7,6 %'], '3-7': ['', '', '92,4 % – Lithium für Akkus'], '3-8': ['0,84 s', 'b-', ''], '3-9': ['0,18 s', 'b-', ''], '3-11': ['0,009 s', 'b-', 'Halo-Kern: zwei Neutronen „schweben“ weit außen'],
  '4-7': ['53 Tage', 'ec', 'entsteht in der Lufthülle'], '4-8': ['kürzer als 10⁻¹⁶ s', 'a', 'zerfällt sofort in zwei Heliumkerne'], '4-9': ['', '', '100 %'], '4-10': ['1,4 Mio. Jahre', 'b-', ''], '4-11': ['14 s', 'b-', ''], '4-12': ['0,02 s', 'b-', ''], '4-14': ['0,004 s', 'b-', ''],
  '5-8': ['0,77 s', 'b+', ''], '5-10': ['', '', '19,9 %'], '5-11': ['', '', '80,1 %'], '5-12': ['0,02 s', 'b-', ''], '5-13': ['0,02 s', 'b-', ''], '5-14': ['0,01 s', 'b-', ''], '5-15': ['0,01 s', 'b-', ''],
  '6-9': ['0,13 s', 'b+', ''], '6-10': ['19 s', 'b+', ''], '6-11': ['20 min', 'b+', 'Medizin (PET-Untersuchung)'], '6-12': ['', '', '98,9 % – Bezugsgröße der atomaren Masseneinheit u'], '6-13': ['', '', '1,1 %'], '6-14': ['5730 Jahre', 'b-', 'Altersbestimmung (Radiokarbonmethode)'], '6-15': ['2,5 s', 'b-', ''],
  '6-16': ['0,75 s', 'b-', ''], '6-17': ['0,19 s', 'b-', ''], '6-18': ['0,09 s', 'b-', ''], '6-19': ['0,05 s', 'b-', ''], '6-20': ['0,02 s', 'b-', ''],
  '7-12': ['0,01 s', 'b+', ''], '7-13': ['10 min', 'b+', ''], '7-14': ['', '', '99,6 % – Stickstoff der Luft'], '7-15': ['', '', '0,4 %'], '7-16': ['7 s', 'b-', ''], '7-17': ['4,2 s', 'b-', ''], '7-18': ['0,6 s', 'b-', ''], '7-19': ['0,3 s', 'b-', ''], '7-20': ['0,13 s', 'b-', ''], '7-21': ['0,08 s', 'b-', ''], '7-22': ['0,02 s', 'b-', ''],
  '8-13': ['0,009 s', 'b+', ''], '8-14': ['71 s', 'b+', ''], '8-15': ['2 min', 'b+', 'Medizin (PET-Untersuchung)'], '8-16': ['', '', '99,76 %'], '8-17': ['', '', '0,04 %'], '8-18': ['', '', '0,2 % – Klimaforschung im Polareis'], '8-19': ['27 s', 'b-', ''], '8-20': ['14 s', 'b-', ''], '8-21': ['3,4 s', 'b-', ''], '8-22': ['2,2 s', 'b-', ''], '8-23': ['0,1 s', 'b-', ''],
  '9-17': ['65 s', 'b+', ''], '9-18': ['110 min', 'b+', 'Medizin (PET-Untersuchung)'], '9-19': ['', '', '100 % – Fluorid in Zahnpasta'], '9-20': ['11 s', 'b-', ''], '9-21': ['4,2 s', 'b-', ''], '9-22': ['4,2 s', 'b-', ''], '9-23': ['2,2 s', 'b-', ''], '9-24': ['0,4 s', 'b-', ''],
  '10-17': ['0,11 s', 'b+', ''], '10-18': ['1,7 s', 'b+', ''], '10-19': ['17 s', 'b+', ''], '10-20': ['', '', '90,5 %'], '10-21': ['', '', '0,3 %'], '10-22': ['', '', '9,2 %'], '10-23': ['37 s', 'b-', ''], '10-24': ['3,4 min', 'b-', ''], '10-25': ['0,6 s', 'b-', ''],
  '11-20': ['0,45 s', 'b+', ''], '11-21': ['22 s', 'b+', ''], '11-22': ['2,6 Jahre', 'b+', ''], '11-23': ['', '', '100 % – im Kochsalz'], '11-24': ['15 Stunden', 'b-', ''], '11-25': ['59 s', 'b-', ''], '11-26': ['1,1 s', 'b-', ''],
  '12-20': ['0,09 s', 'b+', ''], '12-21': ['0,12 s', 'b+', ''], '12-22': ['3,9 s', 'b+', ''], '12-23': ['11 s', 'b+', ''], '12-24': ['', '', '79 %'], '12-25': ['', '', '10 %'], '12-26': ['', '', '11 %'], '12-27': ['9,5 min', 'b-', '']
};
const ZFARBE = { '': '#1f2937', 'b-': '#3b82f6', 'b+': '#ef4444', ec: '#ef4444', a: '#eab308' };
const ZTEXT = { 'b-': 'β⁻-Strahler: zu viele Neutronen', 'b+': 'β⁺-Strahler: zu wenige Neutronen', ec: 'Elektroneneinfang: zu wenige Neutronen', a: 'α-Strahler' };
const PMAX = 12, NMAX = 15;
const isoName = (p, A) => p === 0 ? 'Neutron' : p === 1 && A <= 3 ? ['Wasserstoff-1 (Protium)', 'Deuterium (H-2)', 'Tritium (H-3)'][A - 1] : EL[p][1] + '-' + A;
const nuklid = (p, A) => p === 0 ? hoch(A) + tief(0) + 'n' : hoch(A) + tief(p) + EL[p][0];
const kernInfo = (p, n) => { const A = p + n, d = ISO[p + '-' + A]; return { A, d, stabil: !!d && d[0] === '', radioaktiv: !!d && d[0] !== '', gibtEs: !!d, name: A ? isoName(p, A) : '–' }; };

L.versuch({ id: 'isotope', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '🧩', titel: 'Atomkern und Isotope', jg: '8–10',
  kurz: 'Protonen und Neutronen in den Kern ziehen: Element, Massenzahl, Isotop und Schreibweise ¹²₆C erscheinen. Ist der Kern stabil oder radioaktiv? Mit kleiner Nuklidkarte und Zerfall.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let p = 0, n = 0, zug = null, zeit = 0, geo = null, zerfall = null, nZerfall = 0, zelle = null;
    const gebaut = new Map();
    const anzeige = v.anzeige();
    const neu = () => { const i = kernInfo(p, n); if (p > 0 && i.gibtEs) gebaut.set(p + '-' + i.A, [nuklid(p, i.A), i.name, String(p), String(n), String(i.A), i.stabil ? 'stabil' : 'radioaktiv (' + i.d[0] + ')']);
      anzeige.innerHTML = p || n ? `<b>${i.name}</b> · ${p} Protonen, ${n} Neutronen<br>Massenzahl A = ${p} + ${n} = ${i.A}<br>${!i.gibtEs ? '✗ gibt es nicht' : i.stabil ? '✓ stabil' : '☢ radioaktiv, Halbwertszeit ' + i.d[0]}` : 'Der Kern ist noch leer.'; v.aktualisiere(); };
    const setze = (pp, nn) => { p = L.clamp(pp, 0, PMAX); n = L.clamp(nn, 0, NMAX); neu(); };
    const zerfallen = () => { const i = kernInfo(p, n); if (!i.radioaktiv || zerfall || p === 0) return; const art = i.d[1], vor = nuklid(p, i.A);
      let np = p, nn = n, aus = ''; if (art === 'b-') { np++; nn--; aus = 'e⁻'; } else if (art === 'b+') { np--; nn++; aus = 'e⁺'; } else if (art === 'ec') { np--; nn++; } else if (art === 'a') { np -= 2; nn -= 2; aus = '⁴₂He'; }
      zerfall = { t: 0, art, np, nn, gl: `${vor} → ${nuklid(np, np + nn)}${aus ? ' + ' + aus : ''}` }; nZerfall++; };
    const nukleonBei = q => { if (!geo) return -1; const A = p + n, lage = kernLage(A, geo.rk); let best = -1, bd = geo.rk * 1.3; lage.forEach(([x, y], i) => { const d = Math.hypot(q.x - geo.cx - x, q.y - geo.cy - y); if (d < bd) { bd = d; best = i; } }); return best; };
    v.zeiger(C.cv, {
      down: q => { if (!geo || zerfall) return;
        if (zelle) for (const zl of zelle) if (q.x >= zl.x && q.x < zl.x + zl.w && q.y >= zl.y && q.y < zl.y + zl.w) { setze(zl.p, zl.n); return; }
        for (const [art, b] of [['p', geo.pb], ['n', geo.nb]]) if (q.x > b.x && q.x < b.x + b.w && q.y > b.y && q.y < b.y + b.h) { zug = { art, x: q.x, y: q.y }; return; }
        const i = nukleonBei(q); if (i >= 0) { const art = kernArt(p, p + n)[i] ? 'p' : 'n'; if (art === 'p') p--; else n--; zug = { art, x: q.x, y: q.y }; neu(); } },
      move: q => { if (zug) { zug.x = q.x; zug.y = q.y; } },
      up: q => { if (!zug) return; if (geo && Math.hypot(q.x - geo.cx, q.y - geo.cy) < geo.drop) { if (zug.art === 'p') p = Math.min(PMAX, p + 1); else n = Math.min(NMAX, n + 1); } zug = null; neu(); } });
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted');
      if (zerfall) { zerfall.t += dt; if (zerfall.t > .35 && !zerfall.fertig) { zerfall.fertig = true; p = zerfall.np; n = zerfall.nn; neu(); L.toast(zerfall.gl + '  (' + (zerfall.art === 'a' ? 'α-Zerfall' : zerfall.art === 'ec' ? 'Elektroneneinfang' : zerfall.art === 'b-' ? 'β⁻-Zerfall' : 'β⁺-Zerfall') + ')', 4500); } if (zerfall.t > 1.6) zerfall = null; }
      raum(c, W, H);
      const rk = L.clamp(13 * k, 8, 22), cx = W * .36, cy = H * .5, A = p + n, info = kernInfo(p, n);
      const pb = { x: 16 * k, y: H * .2, w: 150 * k, h: 120 * k }, nb = { x: 16 * k, y: H * .2 + 150 * k, w: 150 * k, h: 120 * k };
      geo = { cx, cy, rk, pb, nb, drop: Math.max(Math.sqrt(A) * rk + rk * 3, 95 * k) };
      // Vorratsschalen
      for (const [b, art, name] of [[pb, 'p', 'Protonen'], [nb, 'n', 'Neutronen']]) { karte(c, b.x, b.y, b.w, b.h, 14); c.strokeStyle = art === 'p' ? '#dc2626' : '#64748b'; c.lineWidth = 2; L.rr(c, b.x, b.y, b.w, b.h, 14); c.stroke();
        for (let i = 0; i < 9; i++) nukleon(c, b.x + b.w * .2 + (i % 5) * rk * 1.55 + (Math.floor(i / 5) % 2) * rk * .78, b.y + b.h * .5 + Math.floor(i / 5) * rk * 1.4, rk * .9, art === 'p');
        c.fillStyle = ink; schrift(c, 14 * k, 800); c.textAlign = 'center'; c.fillText(name, b.x + b.w / 2, b.y + 22 * k); c.fillStyle = mut; schrift(c, 11 * k, 600); c.fillText('in den Kern ziehen', b.x + b.w / 2, b.y + b.h - 10 * k); }
      // Ablagebereich und Kern
      c.strokeStyle = zug ? 'rgba(37,99,235,.6)' : 'rgba(148,163,184,.4)'; c.setLineDash([7, 7]); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, geo.drop, 0, 7); c.stroke(); c.setLineDash([]);
      if (!A && !zug) { c.fillStyle = mut; schrift(c, 14 * k, 600); c.textAlign = 'center'; c.fillText('Ziehe Protonen und Neutronen hierher', cx, cy + 5); }
      const wack = !info.gibtEs && A ? 3 * k : info.radioaktiv ? 1.2 * k : 0, lage = kernLage(A, rk), art = kernArt(p, A);
      if (A) M.leuchten(c, cx, cy, Math.sqrt(A) * rk + rk * 3, info.stabil ? [96, 165, 250] : info.radioaktiv ? [250, 204, 21] : [239, 68, 68], .35 + (info.radioaktiv ? .15 * Math.sin(zeit * 6) : 0));
      lage.forEach(([x, y], i) => nukleon(c, cx + x + Math.sin(zeit * 23 + i) * wack, cy + y + Math.cos(zeit * 19 + i * 2) * wack, rk, art[i]));
      if (zerfall) { const t = zerfall.t, d = t * 320 * k, w = -.6, x = cx + Math.cos(w) * d, y = cy + Math.sin(w) * d;
        if (zerfall.art === 'a') { [[-.5, -.5, 1], [.5, -.5, 0], [-.5, .5, 0], [.5, .5, 1]].forEach(([a, b, pr]) => nukleon(c, x + a * rk * 1.5, y + b * rk * 1.5, rk * .8, !!pr)); }
        else if (zerfall.art !== 'ec') { M.leuchten(c, x, y, 18 * k, zerfall.art === 'b-' ? [96, 165, 250] : [248, 113, 113], .9); kugel(c, x, y, 6 * k, '#fff', zerfall.art === 'b-' ? '#1d4ed8' : '#dc2626'); c.fillStyle = ink; schrift(c, 13 * k, 800); c.textAlign = 'left'; c.fillText(zerfall.art === 'b-' ? 'e⁻' : 'e⁺', x + 10 * k, y - 8 * k); }
        else { const x2 = cx + Math.cos(w) * (200 * k - d * .6), y2 = cy + Math.sin(w) * (200 * k - d * .6); if (t < .35) elektron(c, x2, y2, 6 * k); }
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.textAlign = 'center'; c.fillText(zerfall.gl, cx, cy + geo.drop + 26 * k); }
      if (zug) { M.leuchten(c, zug.x, zug.y, rk * 2.4, zug.art === 'p' ? [248, 113, 113] : [203, 213, 225], .6); nukleon(c, zug.x, zug.y, rk, zug.art === 'p'); }
      // Steckbrief mit Schreibweise
      const kx = W * .6, ky = 14 * k, kw = W * .38, kh = H * .44; karte(c, kx, ky, kw, kh);
      c.save(); c.beginPath(); c.rect(kx, ky, kw, kh); c.clip();
      const sym = p ? EL[p][0] : (n ? 'n' : '?'), sx = kx + 70 * k, sy = ky + 84 * k;
      c.fillStyle = ink; schrift(c, 64 * k, 800); c.textAlign = 'left'; c.fillText(sym, sx, sy); const sw = c.measureText(sym).width;
      schrift(c, 26 * k, 700); c.textAlign = 'right'; c.fillStyle = '#7c3aed'; c.fillText(String(A), sx - 4, sy - 40 * k); c.fillStyle = '#dc2626'; c.fillText(String(p), sx - 4, sy + 4 * k);
      schrift(c, 11 * k, 600); c.textAlign = 'left'; c.fillStyle = '#7c3aed'; c.fillText('← Massenzahl A', sx + sw + 10, sy - 48 * k); c.fillStyle = '#dc2626'; c.fillText('← Ordnungszahl Z (Protonen)', sx + sw + 10, sy - 2);
      let y = sy + 34 * k; c.fillStyle = ink; schrift(c, 18 * k, 800); c.fillText(A ? info.name : 'leerer Kern', kx + 18, y); y += 24 * k;
      schrift(c, 14 * k, 600); c.fillStyle = mut; c.fillText(`${p} Protonen + ${n} Neutronen = Massenzahl ${A}`, kx + 18, y); y += 26 * k;
      schrift(c, 15 * k, 800); c.fillStyle = !A ? mut : !info.gibtEs ? L.farbe('warn') : info.stabil ? L.farbe('gut') : '#d97706';
      y = umbruch(c, !A ? 'Ziehe Teilchen in den Kern.' : p === 0 && n > 1 ? '✗ Ohne Protonen hält kein Kern zusammen.' : !info.gibtEs ? '✗ Diesen Kern gibt es nicht – er zerfällt sofort. Ändere die Neutronenzahl.' : info.stabil ? '✓ stabil – kommt so in der Natur vor' : '☢ radioaktiv – Halbwertszeit ' + info.d[0], kx + 18, y, kw - 34, 19 * k);
      if (info.radioaktiv) { schrift(c, 13 * k, 600); c.fillStyle = ZFARBE[info.d[1]]; c.fillText(ZTEXT[info.d[1]], kx + 18, y); y += 19 * k; }
      if (info.d && info.d[2]) { schrift(c, 13 * k, 500); c.fillStyle = mut; umbruch(c, (info.stabil ? 'Anteil in der Natur: ' : '') + info.d[2], kx + 18, y, kw - 34, 17 * k); }
      c.restore();
      // kleine Nuklidkarte (Z senkrecht, N waagerecht)
      const ny = ky + kh + 12 * k, nhh = H - ny - 10 * k; karte(c, kx, ny, kw, nhh);
      const zw = Math.min((kw - 52 * k) / (NMAX + 1), (nhh - 62 * k) / PMAX), gx = kx + 36 * k, gy = ny + 26 * k; zelle = [];
      c.fillStyle = ink; schrift(c, 12.5 * k, 800); c.textAlign = 'left'; c.fillText('Nuklidkarte – antippen zum Bauen', kx + 12, ny + 17 * k);
      for (let zz = 1; zz <= PMAX; zz++) { const yy = gy + (PMAX - zz) * zw; c.fillStyle = mut; schrift(c, Math.min(11 * k, zw * .55), 700); c.textAlign = 'right'; mitte(c, EL[zz][0], gx - 4, yy + zw / 2);
        for (let nn = 0; nn <= NMAX; nn++) { const d = ISO[zz + '-' + (zz + nn)], xx = gx + nn * zw; if (!d) continue; c.fillStyle = ZFARBE[d[1]]; c.fillRect(xx + 1, yy + 1, zw - 2, zw - 2); if (!d[1] && L.dunkel()) { c.strokeStyle = 'rgba(226,232,240,.55)'; c.lineWidth = 1; c.strokeRect(xx + 1.5, yy + 1.5, zw - 3, zw - 3); } zelle.push({ x: xx, y: yy, w: zw, p: zz, n: nn });
          if (zw > 17) { c.fillStyle = d[1] === 'a' ? '#111' : '#fff'; schrift(c, zw * .38, 700); c.textAlign = 'center'; mitte(c, String(zz + nn), xx + zw / 2, yy + zw / 2); } } }
      if (p >= 1 && n <= NMAX) { const xx = gx + n * zw, yy = gy + (PMAX - p) * zw; c.strokeStyle = '#a855f7'; c.lineWidth = 3; c.strokeRect(xx - 1, yy - 1, zw + 2, zw + 2); }
      c.fillStyle = mut; schrift(c, 10.5 * k, 600); c.textAlign = 'center'; c.fillText('Neutronenzahl N →', gx + (NMAX + 1) * zw / 2, gy + PMAX * zw + 14 * k);
      const ly = gy + PMAX * zw + 30 * k; let lx = kx + 12; schrift(c, 10.5 * k, 600); c.textAlign = 'left';
      for (const [f, t] of [['#1f2937', 'stabil'], ['#3b82f6', 'β⁻'], ['#ef4444', 'β⁺ / Einfang'], ['#eab308', 'α']]) { c.fillStyle = f; c.fillRect(lx, ly - 9, 11, 11); c.fillStyle = mut; c.fillText(t, lx + 15, ly); lx += c.measureText(t).width + 30; }
    });
    const reihe = (art, name) => h('div', { class: 'reihe' }, h('b', { style: { minWidth: '100px' } }, name), v.knopf('−', () => art === 'p' ? setze(p - 1, n) : setze(p, n - 1)), v.knopf('+', () => art === 'p' ? setze(p + 1, n) : setze(p, n + 1), 'prim'));
    const bsp = [['¹H', 1, 0], ['²H', 1, 1], ['³H', 1, 2], ['¹²C', 6, 6], ['¹⁴C', 6, 8], ['¹⁶O', 8, 8], ['²³Na', 11, 12]];
    v.regler.append(v.titel('Kern bauen'), reihe('p', 'Protonen'), reihe('n', 'Neutronen'), anzeige,
      v.knopf('☢ Kern zerfallen lassen', () => { if (!kernInfo(p, n).radioaktiv) L.toast('Nur ein radioaktiver Kern kann zerfallen.'); zerfallen(); }),
      v.knopf('🗑 Kern leeren', () => setze(0, 0)),
      v.titel('Beispiele'), h('div', { class: 'reihe' }, ...bsp.map(([t, pp, nn]) => v.knopf(t, () => setze(pp, nn)))),
      v.text('Auf der Bühne: Teilchen aus der Schale in den Kreis ziehen. Ein Teilchen aus dem Kern herausziehen entfernt es. Die Elektronenhülle findest du im Versuch „Atombau: Schalenmodell“.'));
    neu();
    v.schritte([
      { text: 'Ziehe <b>ein Proton</b> in den Kern. Welches Element ist entstanden?', pruef: () => gebaut.has('1-1') },
      { text: 'Füge ein und dann noch ein <b>Neutron</b> hinzu: Deuterium und Tritium. Was ändert sich, was bleibt gleich?', pruef: () => gebaut.has('1-2') && gebaut.has('1-3'), tipp: 'Das Element hängt nur von der Protonenzahl ab. Die Neutronen ändern die Masse.' },
      { text: 'Baue den Kern von <b>Kohlenstoff-12</b> (¹²₆C).', pruef: () => gebaut.has('6-12'), tipp: 'Die untere Zahl (6) ist die Protonenzahl, die obere (12) die Massenzahl = Protonen + Neutronen.' },
      { text: 'Baue <b>Kohlenstoff-13</b> und <b>Kohlenstoff-14</b>. Welcher der drei Kerne ist radioaktiv?', pruef: () => gebaut.has('6-13') && gebaut.has('6-14') },
      { text: 'Finde mit der <b>Nuklidkarte</b> alle drei stabilen Isotope von Sauerstoff und baue sie.', pruef: () => gebaut.has('8-16') && gebaut.has('8-17') && gebaut.has('8-18') },
      { text: 'Lass einen <b>radioaktiven Kern zerfallen</b> (z. B. ¹⁴C). Welches Element entsteht?', pruef: () => nZerfall >= 1, tipp: 'Beim β⁻-Zerfall wandelt sich ein Neutron in ein Proton um – das Element ändert sich!' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [gebaut.size ? v.tabelle(['Schreibweise', 'Name', 'p', 'n', 'A', 'Kern'], [...gebaut.values()]) : v.text('Noch keinen Kern gebaut.'),
      v.merke('Isotope:', 'Atome desselben Elements haben immer gleich viele Protonen, können aber verschieden viele Neutronen haben. Solche Atomsorten heißen Isotope, z. B. Kohlenstoff-12, -13 und -14.'),
      v.merke('Schreibweise:', 'Oben links steht die Massenzahl A (Protonen + Neutronen), unten links die Ordnungszahl Z (Protonen): ¹²₆C hat 6 Protonen und 12 − 6 = 6 Neutronen.'),
      v.merke('Stabil oder radioaktiv:', 'Nur bestimmte Mischungen aus Protonen und Neutronen halten dauerhaft zusammen. Kerne mit zu vielen oder zu wenigen Neutronen zerfallen und senden dabei Strahlung aus (radioaktiv). Die Halbwertszeit gibt an, nach welcher Zeit die Hälfte der Kerne zerfallen ist.')]);
    v.intern = { setze, kernInfo, zerfallen, nuklid: (pp, nn) => nuklid(pp, pp + nn), zustand: () => ({ p, n, gebaut: [...gebaut.keys()], nZerfall }) };
  }
});
})();
