// Digitales Labor – Physik 8: Energie-Skatepark, Energieformen und Umwandlungsketten, Kraft und Bewegung, elektrische Felder (eigene Umsetzungen nach PhET-Themen)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, RAD = Math.PI / 180;
const skal = C => L.clamp(Math.min(C.w / 1050, C.h / 640), .62, 1.7);
const schrift = (c, px, gew) => { c.font = L.mal.font(Math.max(12, Math.round(px)), gew || 600); }; /* Labor-Look: eine Schriftfamilie, nichts unter 12 px */
const karte = (c, x, y, w, hh, r) => { L.mal.karte(c, x, y, w, hh, { streifen: false, r: r || undefined }); }; /* Labor-Look: gemeinsame Karte */
const mitte = (c, t, x, y) => { c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
const kugel = (c, x, y, r, hell, dunkel) => { const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); gr.addColorStop(0, hell); gr.addColorStop(1, dunkel); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const pfeil = (c, x, y, dx, dy, farbe, br, sp) => { const l = Math.hypot(dx, dy); if (l < 1.5) return; L.pfeil(c, x, y, x + dx, y + dy, farbe, br, Math.min(sp, l * .8)); };
const dunkler = (hex, f = .72) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round((n >> 16 & 255) * f)},${Math.round((n >> 8 & 255) * f)},${Math.round((n & 255) * f)})`; };
// Umschalter (unabhängige Ein/Aus-Knöpfe im Aussehen der Auswahl): [[Text, get, set], …]
const schalter = (v, liste) => { const el = h('div', { class: 'wahl' });
  const zeichne = () => { el.innerHTML = ''; liste.forEach(([t, get, set]) => el.append(h('button', { class: get() ? 'on' : '', onclick: () => { set(!get()); zeichne(); v.aktualisiere(); } }, t))); };
  zeichne(); el.zeichne = zeichne; return el; };
// Mensch in Seitenansicht (blickt nach +x). Maße in m, y nach oben negativ. P: hip, sh (Schulter), fuss[hinten, vorn], hand[hinten, vorn]
// Gezeichnet wird mit dem Figuren-Zeichner L.mal.figur (figur.js): Hüfte, Rumpfneigung, Fuß- und Handziele werden übergeben. F.o = weitere Optionen.
const FE = .104; /* Meter je Figureneinheit (Person rund 1,72 m) */
const figur = (c, P, F) => { const x = P.hip[0] + .14 * FE, y = P.hip[1] + 8.5 * FE, lok = p => [(p[0] - x) / FE, (p[1] - y) / FE];
  return L.mal.figur(c, x, y, FE, Object.assign({ neigung: Math.atan2(P.sh[0] - P.hip[0], P.hip[1] - P.sh[1]), fussV: lok(P.fuss[1]), fussH: lok(P.fuss[0]), armV: P.hand[1], armH: P.hand[0], farbe: F.hemd, hose: F.hose, haut: F.haut, haarFarbe: F.haar, schatten: false }, F.o || {})); };
// Schultergelenke der gezeichneten Figur [hinterer Arm, vorderer Arm] und ein Griffpunkt, den beide Hände wirklich erreichen (r = Armlänge in m)
const schultern = P => { const n = Math.atan2(P.sh[0] - P.hip[0], P.hip[1] - P.sh[1]), co = Math.cos(n), si = Math.sin(n), p = (tx, ty) => [P.hip[0] + (tx * co - ty * si) * FE, P.hip[1] + (tx * si + ty * co) * FE]; return [p(1.1, -4.4), p(-1.32, -4.4)]; };
const erreichbar = (P, ziel, r) => { let q = ziel.slice(); for (let k = 0; k < 3; k++) for (const S of schultern(P)) { const d = Math.hypot(q[0] - S[0], q[1] - S[1]); if (d > r) q = [S[0] + (q[0] - S[0]) / d * r, S[1] + (q[1] - S[1]) / d * r]; } return q; };
const TYPEN = { kind: { haare: 'kurz', bau: .92 }, jugend: { haare: 'zopf', kleidung: 'hoodie', bau: .95 }, erw: { haare: 'seite', kleidung: 'tshirt' }, stark: { haare: 'kurz', bau: 1.18 } };

// =====================================================================
// 1) Energie-Skatepark: Bahn als Kurve durch Ziehpunkte (zentripetaler Catmull-Rom-Spline), Bewegung entlang der Bahn
// m·dv/dt = −m·g·sin α − μ·N,  N = m·(v²·κ + g·cos α) (Normalkraft mit Zentripetalanteil). N < 0 → Skater hebt ab (Wurfparabel).
// Energiebilanz: E_Lage + E_Bewegung + E_thermisch = konstant (Reibungsarbeit und Aufprall gehen in thermische Energie).
// =====================================================================
const ORTE = { erde: ['🌍 Erde', 9.81], mond: ['🌙 Mond', 1.62], jupiter: ['🪐 Jupiter', 24.79] };
const EF = { lage: '#7c3aed', bew: '#16a34a', th: '#dc2626', ges: '#334155' };
const WB = 15, WH = 8.4, FIG = .85;
const BAHNFORMEN = {
  halfpipe: { name: 'Halfpipe', h0: 5, teile: [[[.6, 6.8], [1.6, 4.2], [3.2, 1.6], [7, 0], [10.8, 1.6], [12.4, 4.2], [13.4, 6.8]]] },
  schanze: { name: 'Rampe mit Schanze', h0: 4, teile: [[[.5, 6.4], [1.3, 4.4], [2.6, 2.2], [3.9, 1], [4.8, .7], [6.2, .9], [7.2, 1.6]], [[9.9, 1.95], [11, 1.9], [12.3, 1.05], [13.3, .4], [14.1, .7], [14.6, 2.4], [14.75, 4.4]]] },
  looping: { name: 'Looping', h0: 7, teile: [[[.5, 7.2], [1.2, 5.2], [2.4, 2.6], [3.8, .9], [5.4, .35], [7.4, .6], [8.7, 2.1], [8.4, 3.9], [7.2, 4.6], [6.1, 3.8], [6, 2], [7.2, .7], [9.4, .35], [11.6, .9], [13.3, 3.2], [14.4, 7.6]]] }
};
const bahnBauen = pts => {
  const P = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]], ...pts, [2 * pts.at(-1)[0] - pts.at(-2)[0], 2 * pts.at(-1)[1] - pts.at(-2)[1]]], roh = [];
  const tj = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  const mix = (A, B, ta, tb, t) => { const w = (t - ta) / (tb - ta); return [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]; };
  for (let i = 1; i < P.length - 2; i++) { const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2], t0 = 0, t1 = tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    for (let k = 0; k < 40; k++) { const t = t1 + (t2 - t1) * k / 40, A1 = mix(p0, p1, t0, t1, t), A2 = mix(p1, p2, t1, t2, t), A3 = mix(p2, p3, t2, t3, t), B1 = mix(A1, A2, t0, t2, t), B2 = mix(A2, A3, t1, t3, t); roh.push(mix(B1, B2, t1, t2, t)); } }
  roh.push(pts.at(-1).slice());
  const S = [0]; for (let i = 1; i < roh.length; i++) S.push(S[i - 1] + Math.hypot(roh[i][0] - roh[i - 1][0], roh[i][1] - roh[i - 1][1]));
  const len = S.at(-1), n = Math.max(2, Math.ceil(len / .02)), ds = len / n, x = new Float64Array(n + 1), y = new Float64Array(n + 1);
  let j = 0; for (let i = 0; i <= n; i++) { const s = i * ds; while (j < roh.length - 2 && S[j + 1] < s) j++; const u = (s - S[j]) / ((S[j + 1] - S[j]) || 1); x[i] = roh[j][0] + (roh[j + 1][0] - roh[j][0]) * u; y[i] = roh[j][1] + (roh[j + 1][1] - roh[j][1]) * u; }
  const ang = new Float64Array(n + 1), kap = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1), b = Math.min(n, i + 1); let w = Math.atan2(y[b] - y[a], x[b] - x[a]); if (i) { while (w - ang[i - 1] > Math.PI) w -= 2 * Math.PI; while (w - ang[i - 1] < -Math.PI) w += 2 * Math.PI; } ang[i] = w; }
  for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 4), b = Math.min(n, i + 4); kap[i] = b > a ? (ang[b] - ang[a]) / ((b - a) * ds) : 0; }
  let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9; for (let i = 0; i <= n; i++) { bx0 = Math.min(bx0, x[i]); bx1 = Math.max(bx1, x[i]); by0 = Math.min(by0, y[i]); by1 = Math.max(by1, y[i]); }
  return { x, y, ang, kap, n, ds, len, bx0: bx0 - .05, bx1: bx1 + .05, by0: by0 - .05, by1: by1 + .05 };
};
const anS = (B, s) => { const f = L.clamp(s / B.ds, 0, B.n), i = Math.min(B.n - 1, Math.floor(f)), u = f - i, j = i + 1;
  return { x: B.x[i] + (B.x[j] - B.x[i]) * u, y: B.y[i] + (B.y[j] - B.y[i]) * u, a: B.ang[i] + (B.ang[j] - B.ang[i]) * u, k: B.kap[i] + (B.kap[j] - B.kap[i]) * u }; };
const wNorm = w => { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; };
// Schutzhelm über dem Kopf einer Figur (kx, ky = Kopfmitte, u = Länge einer Figureneinheit, w = Kopfneigung)
const malHelm = (c, kx, ky, u, w, farbe) => { c.save(); c.translate(kx, ky); c.scale(u, u); c.rotate(w); c.lineCap = 'round';
  const schale = () => { c.beginPath(); c.moveTo(1.1, -.34); c.bezierCurveTo(1.2, -1.08, .64, -1.6, -.08, -1.58); c.bezierCurveTo(-1.0, -1.56, -1.34, -.74, -1.24, .1); c.quadraticCurveTo(-.92, .3, -.64, .04); c.bezierCurveTo(-.3, -.44, .5, -.56, 1.1, -.34); c.closePath(); };
  c.strokeStyle = '#1f2937'; c.lineWidth = .075; c.beginPath(); c.moveTo(-.46, -.1); c.quadraticCurveTo(-.3, .7, .1, 1.06); c.stroke(); /* Kinnriemen */
  schale(); c.fillStyle = farbe; c.fill(); c.save(); schale(); c.clip();
  c.fillStyle = dunkler(farbe, .74); c.beginPath(); c.moveTo(-1.5, -1.7); c.lineTo(-.62, -1.7); c.bezierCurveTo(-.95, -1.0, -.9, -.4, -.5, .3); c.lineTo(-1.5, .4); c.closePath(); c.fill(); /* Schattenseite */
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(.42, -1.08, .46, .2, .5, 0, 7); c.fill(); c.restore();
  c.strokeStyle = dunkler(farbe, .5); c.lineWidth = .1; [[-.5, -1.2, -.42, -.62], [-.08, -1.3, -.02, -.72], [.34, -1.22, .4, -.7]].forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }); /* Lüftungsschlitze */
  c.strokeStyle = dunkler(farbe, .6); c.lineWidth = .11; c.beginPath(); c.moveTo(-1.2, .08); c.quadraticCurveTo(-.92, .26, -.66, .02); c.bezierCurveTo(-.3, -.46, .5, -.58, 1.08, -.36); c.stroke(); /* Helmrand */
  c.restore(); };
// Skater: steht quer auf dem Brett (Füße weit auseinander, Knie gebeugt), Oberkörper und Blick in Fahrtrichtung, mit Helm.
// Maße in m, Ursprung = Berührpunkt, y nach oben negativ; dir = Blickrichtung, hocke = zusätzliches Einfedern in m
const malSkater = (c, dir, hocke, breit, rad, zeit) => {
  c.lineCap = 'round';
  [-.27, .27].forEach(x => { const ag = c.createLinearGradient(0, -.14, 0, -.07); ag.addColorStop(0, '#cbd5e1'); ag.addColorStop(1, '#64748b'); c.fillStyle = ag; c.beginPath(); c.moveTo(x - .07, -.14); c.lineTo(x + .07, -.14); c.lineTo(x + .03, -.07); c.lineTo(x - .03, -.07); c.closePath(); c.fill();
    kugel(c, x, -.055, .056, '#fffbeb', '#d6c7a1'); c.strokeStyle = '#8a7a55'; c.lineWidth = .009; c.beginPath(); c.arc(x, -.055, .056, 0, 7); c.stroke();
    c.save(); c.translate(x, -.055); c.rotate(rad); kugel(c, 0, 0, .026, '#e5e7eb', '#6b7280'); c.fillStyle = '#374151'; for (let i = 0; i < 3; i++) { const w = i * Math.PI * 2 / 3; c.beginPath(); c.arc(Math.cos(w) * .038, Math.sin(w) * .038, .006, 0, 7); c.fill(); } c.restore(); });
  /* Deck: sieben Lagen Ahorn mit hochgezogenen Enden, oben Griptape */
  const deck = dy => { c.beginPath(); c.moveTo(-.47, -.24 + dy); c.quadraticCurveTo(-.4, -.162 + dy, -.31, -.162 + dy); c.lineTo(.31, -.162 + dy); c.quadraticCurveTo(.4, -.162 + dy, .47, -.24 + dy); };
  c.strokeStyle = '#7c4a1e'; c.lineWidth = .05; deck(.004); c.stroke(); c.strokeStyle = '#d99a4e'; c.lineWidth = .022; deck(.006); c.stroke(); c.strokeStyle = '#111827'; c.lineWidth = .016; deck(-.017); c.stroke();
  /* Figur: Bezugshöhe um die Kniebeuge abgesenkt, die Füße stehen entsprechend höher auf dem Brett */
  const U = FE, tief = .05 + hocke * 1.3, y0 = -.19 + tief, sy = y0 - 12.9 * U, wa = Math.sin(zeit * 2.3) * .03;
  c.save(); c.scale(dir, 1);
  const r = L.mal.figur(c, .14 * U, y0, U, { schatten: false, bau: L.clamp(breit, .88, 1.18), neigung: .07 + hocke * .9, fussV: [-2.2, -tief / U], fussH: [2.0, -tief / U], armV: [-.62, sy + .24 + wa], armH: [.66, sy + .14 - wa], ellbogenV: -1,
    farbe: '#0d9488', hose: '#1e3a8a', haut: 'mittel', haare: 'kurz', haarFarbe: 'dunkelbraun', schuh: '#1f2937', sohle: '#f1f5f9', kleidung: 'tshirt' });
  malHelm(c, r.kopf[0], r.kopf[1], U, (.07 + hocke * .9) * .6, '#f97316'); c.restore();
};
L.versuch({ id: 'skatepark', fach: 'physik', bereich: 'Energie & Messen', icon: '🛹', titel: 'Energie-Skatepark', jg: '7–10',
  kurz: 'Ein Skater fährt durch Halfpipe, Rampe mit Schanze oder Looping. Die Bahn lässt sich verformen. Live-Balken und Kreisdiagramm zeigen Lage-, Bewegungs- und thermische Energie; Masse, Reibung und Ort (Erde, Mond, Jupiter) wählbar.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let form = 'halfpipe', pts = [], bahnen = [], m = 60, ort = 'erde', reib = 0, h0 = 5, pause = false, zeitlupe = false, zeit = 0, laufzeit = 0, uhr = 0;
    let zB = true, zK = true, zR = true, zV = true, zP = true, zieh = null, verlauf = [], mess = [], letzte = -1, vmax = 0, loopOk = false, meldung = '', meldT = 0, mondZeit = 0, hoeheEl = null, Eges = 0, Eth = 0;
    const sk = { modus: 'bahn', b: 0, s: 0, v: 0, x: 0, y: 0, vx: 0, vy: 0, ign: 0, vonB: -1, wink: 0, dir: 1, rad: 0, Nm: 9.81 };
    const gW = () => ORTE[ort][1];
    const pos = () => sk.modus === 'bahn' ? anS(bahnen[sk.b], sk.s) : { x: sk.x, y: sk.y, a: sk.wink, k: 0 };
    const tempo = () => sk.modus === 'bahn' ? Math.abs(sk.v) : Math.hypot(sk.vx, sk.vy);
    const energie = () => { const ep = m * gW() * pos().y, ek = .5 * m * tempo() ** 2; return { ep, ek, eth: Eth, e: ep + ek + Eth }; };
    const abgleich = () => { const E = energie(), r = Eges - E.ep - E.ek; if (r >= 0) Eth = r; else Eges = E.ep + E.ek + Eth; };
    const melde = t => { meldung = t; meldT = 2.5; };
    const neuStart = () => { Eth = 0; Eges = energie().ep + energie().ek; vmax = 0; verlauf = []; zeit = 0; letzte = -1; h0 = pos().y; };
    const startBei = hh => { const B = bahnen[0]; let s = 0; if (B.y[0] > hh) { let i = 1; while (i < B.n && B.y[i] > hh) i++; const u = (B.y[i - 1] - hh) / ((B.y[i - 1] - B.y[i]) || 1); s = (i - 1 + L.clamp(u, 0, 1)) * B.ds; }
      Object.assign(sk, { modus: 'bahn', b: 0, s, v: 0, vx: 0, vy: 0 }); sk.wink = anS(B, s).a; neuStart(); };
    const formWahl = f => { form = f; pts = BAHNFORMEN[f].teile.map(t => t.map(p => p.slice())); bahnen = pts.map(bahnBauen); loopOk = false; startBei(BAHNFORMEN[f].h0); if (hoeheEl) hoeheEl.setze(BAHNFORMEN[f].h0); };
    // --- Physik ---
    const abheben = q => { sk.modus = 'flug'; sk.vonB = sk.b; sk.ign = .12; sk.x = q.x; sk.y = q.y; sk.vx = sk.v * Math.cos(q.a); sk.vy = sk.v * Math.sin(q.a); abgleich(); };
    const aufBahn = hs => { const B = bahnen[sk.b], q = anS(B, sk.s), G = gW(), Nm = sk.v * sk.v * q.k + G * Math.cos(q.a); sk.Nm = Nm;
      if (Nm < 0) { abheben(q); return; }
      let vn = sk.v - G * Math.sin(q.a) * hs; if (reib > 0) { const dv = reib * Nm * hs; vn = Math.abs(vn) <= dv ? 0 : vn - Math.sign(vn) * dv; }
      const ds = (sk.v + vn) / 2 * hs; sk.s += ds; sk.rad += ds / .055 / FIG; if (reib > 0) Eth += reib * m * Nm * Math.abs(ds); sk.v = vn;
      if (sk.s < 0 || sk.s > B.len) { sk.s = L.clamp(sk.s, 0, B.len); abheben(anS(B, sk.s)); return; }
      const q2 = anS(B, sk.s), ekSoll = Eges - Eth - m * G * q2.y; /* Energie exakt halten (gleicht Rechenfehler des Zeitschritts aus) */
      if (Math.abs(sk.v) > .25 && ekSoll > 0) sk.v = Math.sign(sk.v) * Math.sqrt(2 * ekSoll / m);
      if (form === 'looping' && Math.cos(q2.a) < -.9 && q2.y > 2.5) loopOk = true; };
    const treffer = (x0, y0, x1, y1) => { let best = null; const dx = x1 - x0, dy = y1 - y0;
      bahnen.forEach((B, b) => { if (b === sk.vonB && sk.ign > 0) return; if (Math.max(x0, x1) < B.bx0 || Math.min(x0, x1) > B.bx1 || Math.max(y0, y1) < B.by0 || Math.min(y0, y1) > B.by1) return;
        for (let i = 0; i < B.n; i++) { const ax = B.x[i] - x0, ay = B.y[i] - y0, ex = B.x[i + 1] - B.x[i], ey = B.y[i + 1] - B.y[i], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue;
          const t = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && (!best || t < best.t)) { const a = B.ang[i]; if (-sk.vx * Math.sin(a) + sk.vy * Math.cos(a) < 0) best = { t, b, s: (i + u) * B.ds }; } } });
      return best; };
    const imFlug = hs => { const G = gW(), x0 = sk.x, y0 = sk.y; sk.x += sk.vx * hs; sk.y += sk.vy * hs - .5 * G * hs * hs; sk.vy -= G * hs; sk.ign -= hs;
      const tr = treffer(x0, y0, sk.x, sk.y);
      if (tr) { const q = anS(bahnen[tr.b], tr.s); sk.v = sk.vx * Math.cos(q.a) + sk.vy * Math.sin(q.a); Object.assign(sk, { modus: 'bahn', b: tr.b, s: tr.s }); abgleich(); return; }
      if (sk.y <= 0) { sk.y = 0; sk.vy = 0; sk.modus = 'boden'; abgleich(); melde('Harte Landung auf dem Boden'); }
      if (sk.x < .25 || sk.x > WB - .25) { sk.x = L.clamp(sk.x, .25, WB - .25); sk.vx = 0; abgleich(); melde('Aufprall an der Wand!'); } };
    const amBoden = hs => { let vn = sk.vx; if (reib > 0) { const dv = reib * gW() * hs; vn = Math.abs(vn) <= dv ? 0 : vn - Math.sign(vn) * dv; } sk.x += (sk.vx + vn) / 2 * hs; sk.rad += (sk.vx + vn) / 2 * hs / .055 / FIG; sk.vx = vn;
      if (sk.x < .25 || sk.x > WB - .25) { sk.x = L.clamp(sk.x, .25, WB - .25); sk.vx = 0; melde('Aufprall an der Wand!'); } abgleich(); };
    const schritt = dt => { const n = Math.max(1, Math.ceil(dt / .002)), hs = dt / n;
      for (let k = 0; k < n; k++) { if (sk.modus === 'bahn') aufBahn(hs); else if (sk.modus === 'flug') imFlug(hs); else if (sk.modus === 'boden') amBoden(hs); }
      zeit += dt; laufzeit += dt; if (ort === 'mond') mondZeit += dt; vmax = Math.max(vmax, tempo());
      if (zeit - letzte >= .05) { const E = energie(); verlauf.push([zeit, E.ep, E.ek, E.eth, E.e]); if (verlauf.length > 1200) verlauf.shift(); letzte = zeit; } };
    // --- Geometrie und Bedienung ---
    const geo = () => { const W = C.w, H = C.h, pxm = Math.min(W / (WB + .3), (H - 8) / (WH + .7)), ox = (W - WB * pxm) / 2, oy = H - .62 * pxm; return { W, H, pxm, ox, oy, X: x => ox + x * pxm, Y: y => oy - y * pxm }; };
    const welt = (G, p) => [(p.x - G.ox) / G.pxm, (G.oy - p.y) / G.pxm];
    const naechster = (wx, wy, max) => { let best = null; bahnen.forEach((B, b) => { for (let i = 0; i <= B.n; i++) { const d = Math.hypot(B.x[i] - wx, B.y[i] - wy); if (d < max && (!best || d < best.d)) best = { d, b, s: i * B.ds }; } }); return best; };
    v.zeiger(C.cv, {
      down: p => { const G = geo(), [wx, wy] = welt(G, p), q = pos(), mx = q.x - Math.sin(sk.wink) * .7 * FIG, my = q.y + Math.cos(sk.wink) * .7 * FIG;
        if (Math.hypot(wx - mx, wy - my) < .85) { zieh = { art: 'sk' }; sk.modus = 'zieh'; sk.x = q.x; sk.y = q.y; return; }
        if (zP) pts.forEach((t, ti) => t.forEach((pt, pi) => { if (!zieh && Math.hypot(G.X(pt[0]) - p.x, G.Y(pt[1]) - p.y) < 24) zieh = { art: 'pt', ti, pi }; })); },
      move: p => { if (!zieh) return; const G = geo(), [wx, wy] = welt(G, p);
        if (zieh.art === 'sk') { sk.x = L.clamp(wx, .3, WB - .3); sk.y = L.clamp(wy, 0, WH - .2); const n = naechster(sk.x, sk.y, .6); sk.wink = n ? anS(bahnen[n.b], n.s).a : 0; }
        else { pts[zieh.ti][zieh.pi] = [L.clamp(wx, .2, WB - .2), L.clamp(wy, 0, WH - .4)]; bahnen[zieh.ti] = bahnBauen(pts[zieh.ti]); if (sk.b === zieh.ti && sk.modus === 'bahn') sk.s = Math.min(sk.s, bahnen[sk.b].len); } },
      up: () => { if (!zieh) return;
        if (zieh.art === 'sk') { const n = naechster(sk.x, sk.y, .6); if (n) Object.assign(sk, { modus: 'bahn', b: n.b, s: n.s, v: 0 }); else Object.assign(sk, { modus: sk.y > .02 ? 'flug' : 'boden', vx: 0, vy: 0, vonB: -1, ign: 0 }); neuStart(); }
        else { if (sk.modus === 'bahn' && sk.b === zieh.ti) startBei(h0); }
        zieh = null; v.aktualisiere(); } });
    v.loop(dt => {
      if (!pause && !zieh) schritt(dt * (zeitlupe ? .25 : 1)); if (!zieh) uhr += dt;
      const G = geo(), { W, H, pxm, X, Y } = G, k = skal(C), dk = L.dunkel(), txt = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Himmel und Boden je nach Ort
      if (ort === 'erde') L.mal.himmel(c, 0, 0, W, G.oy); /* Labor-Look T4: gemeinsamer Himmel (hell = Tag, dunkel = Abenddämmerung) */
      else { const sky = c.createLinearGradient(0, 0, 0, G.oy);
      if (ort === 'mond') { sky.addColorStop(0, '#020617'); sky.addColorStop(1, '#1e293b'); } else if (ort === 'jupiter') { sky.addColorStop(0, '#7c2d12'); sky.addColorStop(.5, '#c2410c'); sky.addColorStop(1, '#fdba74'); } else { sky.addColorStop(0, dk ? '#0c4a6e' : '#7dd3fc'); sky.addColorStop(1, dk ? '#1e3a5f' : '#e0f2fe'); }
      c.fillStyle = sky; c.fillRect(0, 0, W, G.oy); }
      if (ort === 'mond') { const r = L.zufall(7); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${.3 + r() * .6})`; c.fillRect(r() * W, r() * G.oy, 1.6, 1.6); } kugel(c, W * .86, G.oy * .14, 26 * k, '#93c5fd', '#1d4ed8'); c.fillStyle = 'rgba(34,197,94,.7)'; c.beginPath(); c.ellipse(W * .86 - 6 * k, G.oy * .14 - 4 * k, 9 * k, 6 * k, .5, 0, 7); c.fill(); }
      else if (ort === 'jupiter') { for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,237,213,${.08 + (i % 2) * .07})`; c.fillRect(0, G.oy * (.1 + i * .14) + Math.sin(uhr * .3 + i) * 4, W, G.oy * .05); } }
      else [[.18, .16, 1], [.62, .1, .8], [.88, .22, 1.1]].forEach(([fx, fy, s]) => { const x = ((fx * W + uhr * 6 * s) % (W + 200)) - 100, y = fy * G.oy; L.mal.wolke(c, x, y + 10 * s * k, s * k * 1.1); }); /* Wolken aus dem gemeinsamen Baustein */
      const bg = c.createLinearGradient(0, G.oy, 0, H); if (ort === 'mond') { bg.addColorStop(0, '#9ca3af'); bg.addColorStop(1, '#4b5563'); } else if (ort === 'jupiter') { bg.addColorStop(0, '#a16207'); bg.addColorStop(1, '#713f12'); } else { bg.addColorStop(0, dk ? '#4b5563' : '#cbd5e1'); bg.addColorStop(1, dk ? '#1f2937' : '#94a3b8'); }
      c.fillStyle = bg; c.fillRect(0, G.oy, W, H - G.oy); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, G.oy, W, 2); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1; for (let x = 0; x <= WB; x += 2) { c.beginPath(); c.moveTo(X(x), G.oy + 2); c.lineTo(X(x) - 18 * k, H); c.stroke(); }
      { const r = L.zufall(11); for (let i = 0; i < 160; i++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.12)'; c.fillRect(r() * W, G.oy + 3 + r() * (H - G.oy - 4), 1.6, 1.6); } const sg = c.createLinearGradient(0, G.oy, 0, H); sg.addColorStop(0, 'rgba(0,0,0,.12)'); sg.addColorStop(.35, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(0, G.oy, W, H - G.oy); } /* Körnung des Bodens, Schatten an der Kante */
      // Höhenraster (1 m)
      if (zR) { c.lineWidth = 1; schrift(c, 12 * k, 600); c.textAlign = 'left'; for (let y = 1; y <= WH; y++) { c.strokeStyle = ort === 'erde' && !dk ? 'rgba(15,23,42,.16)' : 'rgba(255,255,255,.2)'; c.setLineDash(y % 5 ? [4, 6] : []); c.beginPath(); c.moveTo(X(0), Y(y)); c.lineTo(X(WB), Y(y)); c.stroke(); c.fillStyle = ort === 'erde' && !dk ? '#334155' : '#e2e8f0'; c.fillText(y + ' m', X(0) + 4, Y(y) - 4); } c.setLineDash([]); c.fillText('0 m', X(0) + 4, G.oy - 4); }
      // Bahnen mit Stützen
      bahnen.forEach((B, bi) => { let letztX = -9;
        for (let i = 0; i <= B.n; i++) { const x = B.x[i], y = B.y[i]; if (Math.abs(x - letztX) < 1.1 || y < .12 || Math.cos(B.ang[i]) < .3) continue; letztX = x;
          if (bahnen.some(B2 => { for (let j = 0; j <= B2.n; j += 2) if (Math.abs(B2.x[j] - x) < .1 && B2.y[j] < y - .3) return true; return false; })) continue;
          const sg = c.createLinearGradient(X(x) - 4, 0, X(x) + 4, 0); sg.addColorStop(0, '#57534e'); sg.addColorStop(.5, '#a8a29e'); sg.addColorStop(1, '#44403c'); c.fillStyle = sg; c.fillRect(X(x) - .035 * pxm, Y(y) + 2, .07 * pxm, y * pxm - 2); c.fillStyle = '#44403c'; c.fillRect(X(x) - .1 * pxm, G.oy - .04 * pxm, .2 * pxm, .04 * pxm); }
        const pfad = () => { c.beginPath(); for (let i = 0; i <= B.n; i += 2) i ? c.lineTo(X(B.x[i]), Y(B.y[i])) : c.moveTo(X(B.x[i]), Y(B.y[i])); c.lineTo(X(B.x[B.n]), Y(B.y[B.n])); };
        c.lineCap = c.lineJoin = 'round'; pfad(); c.strokeStyle = '#334155'; c.lineWidth = .2 * pxm; c.stroke(); pfad(); c.strokeStyle = '#64748b'; c.lineWidth = .13 * pxm; c.stroke(); pfad(); c.strokeStyle = '#e2e8f0'; c.lineWidth = .04 * pxm; c.stroke();
        if (zP) pts[bi].forEach(pt => { c.fillStyle = 'rgba(250,204,21,.35)'; c.beginPath(); c.arc(X(pt[0]), Y(pt[1]), 13 * k, 0, 7); c.fill(); c.strokeStyle = '#ca8a04'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#ca8a04'; c.beginPath(); c.arc(X(pt[0]), Y(pt[1]), 3.5 * k, 0, 7); c.fill(); }); });
      // Skater
      const q = pos(), sp = tempo();
      let ziel = sk.modus === 'bahn' ? q.a : sk.modus === 'boden' ? 0 : sk.modus === 'zieh' ? sk.wink : sk.wink * Math.max(0, 1 - dt * .8);
      if (sk.modus === 'bahn') sk.wink = q.a; else sk.wink += wNorm(ziel - sk.wink) * Math.min(1, dt * 6); /* auf der Bahn steht das Brett immer tangential */
      const vr = sk.modus === 'bahn' ? sk.v : sk.vx * Math.cos(sk.wink) + sk.vy * Math.sin(sk.wink); if (Math.abs(vr) > .05) sk.dir = Math.sign(vr);
      const hocke = sk.modus === 'bahn' ? L.clamp((sk.Nm / gW() - 1) * .07, 0, .2) : sk.modus === 'flug' ? .12 : 0;
      M_schatten(c, X(q.x), G.oy, Math.max(20, 70 * k - q.y * 5 * k));
      const auf = sk.modus === 'bahn' ? .1 * pxm : 0; /* Brett liegt auf der Oberseite der Bahn */
      c.save(); c.translate(X(q.x) - Math.sin(sk.wink) * auf, Y(q.y) - Math.cos(sk.wink) * auf); c.rotate(-sk.wink); c.scale(pxm * FIG, pxm * FIG); malSkater(c, sk.dir, hocke, .85 + (m - 25) / 75 * .45, sk.rad, uhr); c.restore();
      const mx = X(q.x - Math.sin(sk.wink) * .75 * FIG), my = Y(q.y + Math.cos(sk.wink) * .75 * FIG);
      if (zV && sp > .05 && sk.modus !== 'zieh') { const vx = sk.modus === 'bahn' ? sk.v * Math.cos(q.a) : sk.vx, vy = sk.modus === 'bahn' ? sk.v * Math.sin(q.a) : sk.vy; pfeil(c, mx, my, vx * .14 * pxm, -vy * .14 * pxm, '#16a34a', 4 * k, 14 * k); }
      // Anzeige links oben
      const E = energie(); karte(c, 10, 10, 250 * k, 104 * k); c.fillStyle = txt; c.textAlign = 'left'; schrift(c, 14 * k, 700);
      c.fillText(`Höhe h = ${z(Math.max(0, q.y), 2)} m`, 22, 34 * k); c.fillText(`v = ${z(sp, 1)} m/s = ${z(sp * 3.6, 1)} km/h`, 22, 56 * k); schrift(c, 13 * k, 500);
      c.fillText(`${ORTE[ort][0]}: g = ${zk(gW(), 2)} N/kg · m = ${m} kg`, 22, 78 * k); c.fillText(`Reibung: ${reib ? 'μ = ' + z(reib, 2) : 'keine'}${zeitlupe ? ' · Zeitlupe ¼' : ''}${pause ? ' · ⏸ Pause' : ''}`, 22, 98 * k);
      // Energie: Balken und Kreisdiagramm
      if (zB || zK) { const bw = (zB ? 262 : 0) + (zK ? 150 : 0), x0 = W / 2 - bw * k / 2, y0 = 10, hh = 176 * k; karte(c, x0, y0, bw * k, hh); let xx = x0 + 14 * k;
        const teile = [['Lage', E.ep, EF.lage], ['Bewegung', E.ek, EF.bew], ['thermisch', E.eth, EF.th], ['Gesamt', E.e, dk ? '#94a3b8' : EF.ges]], skala = Math.max(Eges, 1);
        if (zB) { const bh = 104 * k, by = y0 + 138 * k; c.strokeStyle = 'rgba(100,116,139,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(xx - 4, by); c.lineTo(xx + 236 * k, by); c.stroke();
          teile.forEach(([n, e, f], i) => { const x = xx + i * 60 * k, hb = bh * Math.max(0, e) / skala; c.fillStyle = f; c.fillRect(x + 4 * k, by - hb, 40 * k, hb); c.fillStyle = txt; schrift(c, 11 * k, 700); c.textAlign = 'center'; c.fillText(energieText(e), x + 24 * k, by - hb - 5 * k); schrift(c, 10.5 * k, 600); c.fillText(n, x + 24 * k, by + 15 * k); });
          schrift(c, 12 * k, 700); c.textAlign = 'left'; c.fillText('Energie', xx, y0 + 18 * k); xx += 252 * k; }
        if (zK) { const cx = xx + 62 * k, cy = y0 + 84 * k, r = 54 * k; let w = -Math.PI / 2; c.fillStyle = 'rgba(148,163,184,.25)'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
          teile.slice(0, 3).forEach(([, e, f]) => { const d = Math.max(0, e) / Math.max(E.e, 1e-9) * Math.PI * 2; if (d > 1e-4) { c.fillStyle = f; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, w, w + d); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); } w += d; });
          c.fillStyle = txt; schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText('Anteile', cx, y0 + 18 * k); c.fillText(`Lage ${zk(E.ep / Math.max(E.e, 1e-9) * 100, 0)} % · Bew. ${zk(E.ek / Math.max(E.e, 1e-9) * 100, 0)} %`, cx, y0 + 156 * k); } }
      if (meldT > 0) { meldT -= dt; karte(c, W / 2 - 150 * k, H * .5, 300 * k, 40 * k); c.fillStyle = '#dc2626'; schrift(c, 15 * k, 700); c.textAlign = 'center'; mitte(c, meldung, W / 2, H * .5 + 20 * k); }
    });
    const M_schatten = (c2, x, y, b) => L.mal.schatten(c2, x, y + 2, b, 5, .25);
    // --- Regler ---
    const hoehe = v.stufen({ label: 'Starthöhe auf der Bahn (antippen = Skater dorthin)', min: 1, max: 7, step: .5, wert: h0, einheit: 'm', format: q => z(q, 1), onInput: q => { startBei(q); } }); hoeheEl = { setze: w => { const inp = hoehe.querySelector('input'); inp.value = w; hoehe.querySelector('.sw').textContent = z(w, 1) + ' m'; } };
    const pk = v.knopf('⏸ Pause', () => { pause = !pause; pk.textContent = pause ? '▶ Weiter' : '⏸ Pause'; });
    v.regler.append(v.titel('Bahn'), v.wahl(Object.entries(BAHNFORMEN).map(([id, b]) => [id, b.name]), form, f => formWahl(f)), v.knopf('↺ Bahnform zurücksetzen', () => formWahl(form)),
      v.titel('Skater'), hoehe, h('div', { class: 'reihe' }, v.knopf('↺ Neu starten', () => startBei(h0), 'prim'), pk),
      v.slider({ label: 'Masse des Skaters', min: 25, max: 100, step: 5, wert: m, einheit: 'kg', onInput: q => { const f = q / m; m = q; Eges *= f; Eth *= f; } }),
      v.slider({ label: 'Reibung (Rollen, Luft)', min: 0, max: .3, step: .01, wert: 0, format: q => q ? 'μ = ' + z(q, 2) : 'keine', onInput: q => { reib = q; } }),
      v.titel('Ort'), v.wahl(Object.entries(ORTE).map(([id, o]) => [id, o[0]]), ort, o => { const E = energie(); ort = o; Eges = energie().ep + E.ek + Eth; }),
      v.titel('Anzeigen'), schalter(v, [['📊 Balken', () => zB, w => { zB = w; }], ['🥧 Kreis', () => zK, w => { zK = w; }], ['📏 Höhenraster', () => zR, w => { zR = w; }], ['➜ Geschwindigkeit', () => zV, w => { zV = w; }], ['🟡 Ziehpunkte', () => zP, w => { zP = w; }], ['🐢 Zeitlupe', () => zeitlupe, w => { zeitlupe = w; }]]),
      h('div', { class: 'reihe' }, v.knopf('📏 Messwert notieren', () => { const E = energie(); mess.push({ h: Math.max(0, pos().y), v: tempo(), ...E, m, ort, reib, h0 }); L.toast(`Notiert: h = ${z(Math.max(0, pos().y), 2)} m, v = ${z(tempo(), 1)} m/s`); }, 'prim'), v.knopf('🗑 Messwerte', () => { mess = []; })),
      v.text('Den Skater mit dem Finger auf die Bahn setzen. Die gelben Ziehpunkte verformen die Bahn. Die Lageenergie wird vom Boden (0 m) aus gerechnet; der Skater zählt als Massepunkt am Brett.'));
    formWahl('halfpipe');
    const unten = () => mess.filter(q => q.h < .3);
    v.schritte([
      { text: 'Halfpipe ohne Reibung: Stelle die Starthöhe auf <b>5 m</b>. Notiere einen Messwert, wenn der Skater ganz unten ist. Wie schnell ist er?', pruef: () => unten().some(q => q.h0 > 4.9 && q.h0 < 5.1 && !q.reib), tipp: 'Schalte die Zeitlupe ein und tippe genau im tiefsten Punkt auf „Messwert notieren“.' },
      { text: 'Beobachte die Balken: Wann ist die Lageenergie groß, wann die Bewegungsenergie? Was bleibt immer gleich?' },
      { text: 'Schalte die Reibung ein (μ = 0,05). Wohin geht die Energie, wenn der Skater langsamer wird?', pruef: () => reib > 0 && Eth > .3 * Eges, ziel: 'Warte, bis viel thermische Energie entstanden ist.' },
      { text: 'Ohne Reibung: Notiere unten Messwerte mit zwei verschiedenen Massen. Hängt die Geschwindigkeit von der Masse ab?', pruef: () => new Set(unten().filter(q => !q.reib).map(q => q.m)).size >= 2 },
      { text: 'Fahre auf dem <b>Mond</b>. Was ändert sich – und was nicht?', pruef: () => mondZeit > 4 },
      { text: 'Looping: Aus welcher Höhe schafft der Skater den Looping gerade noch? Probiere mit der Starthöhe.', pruef: () => loopOk, tipp: 'Oben im Looping muss er noch schnell genug sein, sonst fällt er herunter.' }]);
    v.live = true;
    v.auswertung(() => { const G0 = gW(), out = [];
      out.push(v.tabelle(['Nr.', 'Höhe h', 'v', 'E Lage', 'E Bewegung', 'E thermisch', 'Gesamt'], mess.map((q, i) => [i + 1, z(q.h, 2) + ' m', z(q.v, 2) + ' m/s', energieText(q.ep), energieText(q.ek), energieText(q.eth), energieText(q.e)])));
      if (verlauf.length > 4) out.push(v.diagramm({ xLabel: 'Zeit t in s', yLabel: 'Energie in J', ymin: 0, reihen: [['Lageenergie', 1, EF.lage], ['Bewegungsenergie', 2, EF.bew], ['thermische Energie', 3, EF.th], ['Gesamtenergie', 4, EF.ges]].map(([name, i, farbe]) => ({ name, farbe, punkte: verlauf.filter((_, j) => j % 2 === 0).map(p => [p[0], p[i]]) })) }));
      const fall = Math.max(0, h0 - (form === 'halfpipe' ? 0 : Math.min(...bahnen[0].y)));
      out.push(v.text(`Rechnung ohne Reibung (${ORTE[ort][0]}, g = ${zk(G0, 2)} N/kg): Aus h = ${z(h0, 2)} m über dem tiefsten Punkt (${z(fall, 2)} m Fallhöhe) gilt m·g·h = ½·m·v², also v = √(2·g·h) = ${z(Math.sqrt(2 * G0 * fall), 2)} m/s. Die Masse kürzt sich heraus. Größte gemessene Geschwindigkeit: ${z(vmax, 2)} m/s.`, ''));
      out.push(v.merke('Energieerhaltung:', 'Energie geht nicht verloren. Beim Hinunterfahren wird Lageenergie in Bewegungsenergie umgewandelt, beim Hinauffahren umgekehrt. Mit Reibung entsteht thermische Energie (Wärme) – die Gesamtenergie bleibt gleich.'),
        v.merke('Formeln:', 'Lageenergie E = m · g · h, Bewegungsenergie E = ½ · m · v². Ohne Reibung ist die Geschwindigkeit unten unabhängig von der Masse.'));
      return out; });
    v.intern = { setze: o => { if (o.form) formWahl(o.form); if (o.m) m = o.m; if (o.ort) ort = o.ort; if (o.reib !== undefined) reib = o.reib; if (o.h0 !== undefined) startBei(o.h0); else neuStart(); },
      laufe: t => { for (let i = 0; i < Math.round(t * 60); i++) schritt(1 / 60); },
      zustand: () => ({ ...energie(), v: tempo(), y: pos().y, x: pos().x, modus: sk.modus, vmax, loopOk, Eges }), sk, bahnen: () => bahnen };
  }
});
const energieText = E => Math.abs(E) >= 1e4 ? zk(E / 1000, 1) + ' kJ' : zk(E, 0) + ' J';

// =====================================================================
// 2) Energieformen und Umwandlungsketten: Quelle → Wandler → Nutzer. Jedes Kästchen = gleich große Energieportion.
// Wirkungsgrad η = genutzte / zugeführte Energie; der Rest wird zu thermischer Energie der Umgebung (Abwärme). Richtwerte aus Schulbüchern.
// =====================================================================
const FORMEN = { ch: ['Ch', 'chemische Energie', '#a16207'], th: ['Th', 'thermische Energie', '#dc2626'], el: ['El', 'elektrische Energie', '#2563eb'], li: ['Li', 'Lichtenergie', '#eab308'], be: ['Be', 'Bewegungsenergie', '#16a34a'], la: ['La', 'Lageenergie', '#7c3aed'] };
const QUELLEN = {
  sonne: { name: '☀️ Sonne', aus: 'li', regler: 'Sonnenschein (weniger Wolken)', info: 'Kernfusion in der Sonne → Licht' },
  wasser: { name: '🏞️ Stausee', start: 'la', aus: 'be', eta: .95, regler: 'Wasserdurchfluss', info: 'Lageenergie des Wassers → Bewegungsenergie im Rohr (5 % Reibung)' },
  wind: { name: '🌬️ Wind', aus: 'be', regler: 'Windgeschwindigkeit', info: 'Bewegungsenergie der Luft (wächst mit v³)' },
  feuer: { name: '🔥 Holzfeuer', start: 'ch', aus: 'th', eta: .85, regler: 'Feuer (Holz nachlegen)', info: 'chemische Energie im Holz → thermische Energie (15 % mit dem Rauch weg)' },
  rad: { name: '🚴 Radfahrer', start: 'ch', aus: 'be', eta: .25, regler: 'Tretleistung', info: 'chemische Energie der Nahrung → Bewegungsenergie der Beine (Muskeln ≈ 25 %)' }
};
const WANDLER = {
  solar: { name: '🔲 Solarzelle', ein: 'li', eta: () => .2, info: 'Licht → elektrische Energie (≈ 20 %)' },
  generator: { name: '⚙️ Turbine + Generator', ein: 'be', eta: q => q === 'wind' ? .45 : q === 'rad' ? .65 : .9, info: 'Bewegungsenergie → elektrische Energie (Wasserturbine ≈ 90 %, Windrad ≈ 45 %, Fahrraddynamo ≈ 65 %)' },
  kessel: { name: '🏭 Dampfkessel + Turbine', ein: 'th', eta: () => .4, info: 'thermische Energie → Dampf → Bewegungsenergie → elektrische Energie (≈ 40 %)' }
};
const NUTZER = {
  gluehlampe: { name: '💡 Glühlampe', aus: 'li', eta: .05, info: 'nur ≈ 5 % Licht, 95 % Wärme' },
  led: { name: '🔆 LED-Lampe', aus: 'li', eta: .3, info: '≈ 30 % Licht' },
  kocher: { name: '🫖 Wasserkocher', aus: 'th', eta: .9, info: '≈ 90 % erwärmen das Wasser' },
  motor: { name: '🌀 Elektromotor', aus: 'be', eta: .8, info: '≈ 80 % Bewegungsenergie (Ventilator)' }
};
const kaestchen = (c, x, y, f, k, alpha = 1) => { const F = FORMEN[f], s = 21 * k; c.globalAlpha = alpha; c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, x - s / 2 + 1.5, y - s / 2 + 2, s, s, 5 * k); c.fill(); c.fillStyle = F[2]; L.rr(c, x - s / 2, y - s / 2, s, s, 5 * k); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = f === 'li' ? '#1f2937' : '#fff'; schrift(c, 10.5 * k, 800); c.textAlign = 'center'; mitte(c, F[0], x, y + .5); c.globalAlpha = 1; };
const amPfad = (P, d) => { let rest = d; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (rest <= l || i === P.length - 1) { const u = l ? Math.min(1, rest / l) : 0; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, i - 1]; } rest -= l; } return [P[0][0], P[0][1], 0]; };
const pfadLaenge = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
// Energieflussdiagramm (Sankey): Breite der Bänder ∝ Energie, Abwärme zweigt nach oben ab
const sankey = (stufen, startForm) => { const d = devicePixelRatio || 1, B = 640, H = 300, cv = h('canvas', { class: 'diagramm', width: B * d, height: H * d }), c = cv.getContext('2d'); c.scale(d, d);
  const tx = L.farbe('text'), T0 = 110, unten = 120 + T0, seg = (B - 50 - 120) / stufen.length; let x = 50, yt = 120, breite = T0, form = startForm;
  schrift(c, 12, 700); c.textAlign = 'left'; c.fillStyle = tx; c.fillText('100 %', 4, yt + T0 / 2 + 4);
  stufen.forEach(s => { const xs = x + seg * .5, ab = breite * (1 - s.eta), rest = breite - ab;
    c.fillStyle = FORMEN[form][2]; c.fillRect(x, yt, xs - x + .5, breite);
    if (ab > .3) { const xa = xs + 26; c.fillStyle = FORMEN.th[2]; c.globalAlpha = .6; c.beginPath(); c.moveTo(xs, yt); c.bezierCurveTo(xa, yt, xa, yt, xa, Math.min(yt, 40)); c.lineTo(xa, 30); c.lineTo(xa + ab, 30); c.lineTo(xa + ab, Math.min(yt, 40)); c.bezierCurveTo(xa + ab, yt + ab, xa + ab * .3, yt + ab, xs, yt + ab); c.closePath(); c.fill();
      c.globalAlpha = 1; c.fillStyle = FORMEN.th[2]; schrift(c, 11, 700); c.textAlign = 'center'; c.fillText(`Abwärme ${zk(ab / T0 * 100, 1)} %`, xa + ab / 2, 20); }
    c.fillStyle = FORMEN[s.aus][2]; c.fillRect(xs, yt + ab, seg * .5 + .5, rest); c.globalAlpha = 1;
    c.fillStyle = tx; c.fillRect(xs - 1.5, yt - 6, 3, breite + 12); schrift(c, 12, 700); c.textAlign = 'center'; c.fillText(s.name, xs, unten + 22); schrift(c, 11, 600); c.fillText('η = ' + zk(s.eta * 100, 0) + ' %', xs, unten + 38);
    yt += ab; breite = rest; form = s.aus; x = xs + seg * .5; });
  c.fillStyle = FORMEN[form][2]; c.beginPath(); c.moveTo(x, yt); c.lineTo(x + 18, yt); c.lineTo(x + 30, yt + breite / 2); c.lineTo(x + 18, unten); c.lineTo(x, unten); c.closePath(); c.fill(); c.globalAlpha = 1;
  c.fillStyle = tx; schrift(c, 12, 800); c.textAlign = 'left'; c.fillText('genutzt:', x + 36, yt + breite / 2 - 4); c.fillText(zk(breite / T0 * 100, 1) + ' %', x + 36, yt + breite / 2 + 12);
  return h('div', {}, cv); };
L.versuch({ id: 'energieformen', fach: 'physik', bereich: 'Energie & Messen', icon: '🔋', titel: 'Energieformen und Energieumwandlung', jg: '5–8',
  kurz: 'Baue Energieketten aus Quelle (Sonne, Stausee, Wind, Holzfeuer, Radfahrer), Wandler (Solarzelle, Turbine mit Generator, Dampfkessel) und Nutzer (Lampen, Wasserkocher, Motor). Farbige Energiekästchen wandern und zeigen Umwandlung, Abwärme und Wirkungsgrad.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let q = 'sonne', w = 'solar', n = 'gluehlampe', st = .8, wind = 8, zeigeK = true, zeitlupe = false, zeit = 0, acc = 0, aQ = .5, aW = .5, aN = .5, T = 20, winkel = 0, rotor = 0, kurbel = 0;
    let teile = [], frei = [], raten = { el: 0, li: 0, be: 0, wEin: 0 }, zaehl = {}, ketten = {}, kettenZeit = 0, falschGesehen = false, staerkeEl = null;
    const kette = () => q + '|' + w + '|' + n;
    const neueZaehler = () => { teile = []; zaehl = ketten[kette()] || (ketten[kette()] = { q, w, n, quelle: 0, qAb: 0, wEin: 0, wAb: 0, falsch: 0, nEin: 0, nAb: 0, nutz: 0 }); kettenZeit = 0; };
    const passt = () => QUELLEN[q].aus === WANDLER[w].ein;
    const etas = () => [QUELLEN[q].eta || 1, passt() ? WANDLER[w].eta(q) : 0, NUTZER[n].eta];
    const etaGes = () => etas().reduce((a, b) => a * b, 1);
    const rate = () => q === 'wind' ? Math.min(7, 4 * (wind / 9) ** 3) : 4 * st;
    neueZaehler();
    const geo = () => { const W = C.w, H = C.h, kt = skal(C), k = Math.min(kt * 1.25, H / 560), gy = H * .8; return { W, H, k, kt, gy, xQ: W * .17, xW: W * .5, xN: W * .83 }; };
    // Solarmodul: Eckpunkt unten links, Kantenvektoren u (Breite) und v (Neigung nach hinten oben), Mittelpunkt, Punkt P(a, b) auf der Fläche
    const solarGeo = G => { const { k, gy, xW } = G, bl = [xW - 100 * k, gy - 46 * k], u = [150 * k, 15 * k], vv = [55 * k, -88 * k]; return { bl, u, v: vv, mitte: [bl[0] + (u[0] + vv[0]) / 2, bl[1] + (u[1] + vv[1]) / 2], P: (a, b) => [bl[0] + u[0] * a + vv[0] * b, bl[1] + u[1] * a + vv[1] * b] }; };
    // Wege der Kästchen (in Pixeln, jedes Bild neu berechnet → passt sich der Fenstergröße an)
    const wegQ = G => { const { W, H, k, gy, xQ, xW } = G;
      if (q === 'sonne') return [[W * .1, H * .26], w === 'solar' ? solarGeo(G).mitte : [xW - 30 * k, gy - 4 * k]];
      if (q === 'wasser') return [[xQ - 110 * k, gy - 110 * k], [xQ - 40 * k, gy - 40 * k], [xQ + 10 * k, gy - 16 * k], [xW - 140 * k, gy - 16 * k], [xW - 92 * k, gy - 62 * k]];
      if (q === 'wind') return w === 'generator' ? [[0, gy - 230 * k], [xW - 14 * k, gy - 230 * k]] : [[0, gy - 230 * k], [xW, gy - 230 * k]];
      if (q === 'feuer') { const fx = w === 'kessel' ? xW - 95 * k : xQ; return [[fx, gy - 16 * k], [fx, gy - 48 * k], [fx, w === 'kessel' ? gy - 96 * k : gy - 150 * k]]; }
      return [[xQ - 4 * k, gy - 118 * k], [xQ - 14 * k, gy - 52 * k], [xQ + 46 * k, gy - 38 * k], [xW - 120 * k, gy - 38 * k], [xW - 70 * k, gy - 38 * k]]; };
    const anschluss = G => [G.xW + 118 * G.k, G.gy - 8 * G.k];
    // Weg im Wandler und zum Nutzer; innen = [Punkte, Energieform je Teilstück] (z. B. Dampf → Turbine → Generator)
    const wegW = G => { const { k, gy, xW, xN } = G, A = anschluss(G), ziel = n === 'motor' ? [[xN - 70 * k, gy - 8 * k], [xN - 70 * k, gy - 60 * k], [xN - 30 * k, gy - 72 * k]] : n === 'kocher' ? [[xN - 40 * k, gy - 8 * k], [xN - 10 * k, gy - 40 * k]] : [[xN - 10 * k, gy - 8 * k], [xN, gy - 30 * k], [xN, gy - 150 * k]];
      let innen, F; if (w === 'solar') { const sm = solarGeo(G).mitte; innen = [sm, [sm[0], gy - 34 * k], [sm[0], A[1]]]; F = ['el', 'el']; }
      else if (w === 'kessel') { innen = [[xW - 95 * k, gy - 125 * k], [xW - 60 * k, gy - 157 * k], [xW - 60 * k, gy - 172 * k], [xW + 5 * k, gy - 172 * k], [xW + 5 * k, gy - 124 * k], [xW + 9 * k, gy - 102 * k], [xW + 56 * k, gy - 102 * k], [xW + 76 * k, gy - 82 * k], [xW + 76 * k, A[1]]]; F = ['th', 'th', 'th', 'th', 'th', 'be', 'el', 'el']; }
      else if (q === 'wind') { innen = [[xW - 10 * k, gy - 230 * k], [xW + 22 * k, gy - 230 * k], [xW + 4 * k, gy - 214 * k], [xW + 4 * k, A[1]]]; F = ['be', 'el', 'el']; }
      else { innen = [[xW - 60 * k, gy - 62 * k], [xW + 40 * k, gy - 62 * k], [xW + 40 * k, A[1]]]; F = ['be', 'el']; }
      return { P: [...innen, A, ...ziel], F }; };
    const abwaerme = (x, y, f = 'th') => { frei.push({ f, x, y, vx: (Math.random() - .5) * 30, vy: -40 - Math.random() * 25, t: 0, max: 2.2 }); };
    const ausgabe = (G, x, y) => { const N = NUTZER[n]; if (N.aus === 'li') { const a = Math.random() * Math.PI * 2; frei.push({ f: 'li', x, y, vx: Math.cos(a) * 120 * G.k, vy: Math.sin(a) * 120 * G.k, t: 0, max: 1.4 }); }
      else if (N.aus === 'be') frei.push({ f: 'be', x: x + 40 * G.k, y: y + (Math.random() - .5) * 60 * G.k, vx: 170 * G.k, vy: 0, t: 0, max: 1.3 });
      else { if (T < 100) { T = Math.min(100, T + 1); frei.push({ f: 'th', x, y: y + 10 * G.k, vx: 0, vy: 25, t: 0, max: .5, rein: true }); } else frei.push({ f: 'th', x, y: y - 40 * G.k, vx: (Math.random() - .5) * 20, vy: -60, t: 0, max: 1.8 }); } };
    const schritt = (dt, G) => { if (!(dt > 0)) return; /* das erste Bild kommt mit dt = 0: sonst würden die Raten 0/0 = NaN und blieben es */ const vk = 150 * G.k, Q = QUELLEN[q], Wd = WANDLER[w], N = NUTZER[n], wq = wegQ(G), ww = wegW(G).P, lq = pfadLaenge(wq), lUm = pfadLaenge(wq.slice(0, 2)) /* Umwandlung in der Quelle am 2. Wegpunkt: Staumauer, Flamme, Pedale */, lw = pfadLaenge(ww), zus = { el: 0, li: 0, be: 0, wEin: 0 };
      acc += rate() * dt; while (acc >= 1) { acc -= 1; teile.push({ f: Q.start || Q.aus, weg: 'q', d: 0, um: !Q.start }); zaehl.quelle++; }
      for (let i = teile.length - 1; i >= 0; i--) { const p = teile[i]; p.d += vk * dt * (p.weg === 'q' && q === 'sonne' ? 2.2 : 1);
        if (p.weg === 'q') { if (!p.um && p.d >= lUm) { p.um = true; aQ += Q.eta; if (aQ >= 1) { aQ -= 1; p.f = Q.aus; } else { const [x, y] = amPfad(wq, p.d); abwaerme(x, y); zaehl.qAb++; teile.splice(i, 1); continue; } }
          if (p.d >= lq) { const [x, y] = wq.at(-1); teile.splice(i, 1);
            if (!passt()) { abwaerme(x, y); zaehl.falsch++; continue; }
            zaehl.wEin++; zus.wEin++; aW += Wd.eta(q); if (aW >= 1) { aW -= 1; teile.push({ f: 'el', weg: 'w', d: 0 }); zus.el++; } else { const ab = w === 'kessel' ? [G.xW + 20 * G.k, G.gy - 128 * G.k] : w === 'generator' && q !== 'wind' ? [G.xW + 20 * G.k, G.gy - 70 * G.k] : [x, y]; abwaerme(ab[0], ab[1]); zaehl.wAb++; } } }
        else if (p.d >= lw) { const [x, y] = ww.at(-1); teile.splice(i, 1); zaehl.nEin++; aN += N.eta; if (aN >= 1) { aN -= 1; zaehl.nutz++; zus[N.aus === 'th' ? 'li' : N.aus] += N.aus === 'th' ? 0 : 1; ausgabe(G, x, y); } else { abwaerme(x, y); zaehl.nAb++; } } }
      frei.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }); frei = frei.filter(p => p.t < p.max);
      const gl = 1 - Math.exp(-dt / 1.2); for (const key in raten) raten[key] += ((zus[key] || 0) / dt - raten[key]) * gl;
      if (n === 'kocher') T = Math.max(20, T - (T - 20) * .004 * dt);
      winkel += raten.wEin * 1.6 * dt; rotor += raten.be * 2.5 * dt; kurbel += (q === 'rad' ? st * 6 : 0) * dt; zeit += dt; kettenZeit += dt; if (!passt()) falschGesehen = true; };
    // --- Zeichnen: Quellen ---
    // --- Zeichnen: Hilfen (Wolke, Rauch, Rohrleitung, Flansch, Betonsockel) ---
    const PG = L.pg, LM = L.mal;
    const wolke = (x, y, s, a, grau = 0) => { [[0, 0, 30], [30, 6, 23], [-30, 8, 22], [10, -14, 22], [-12, -8, 20], [52, 12, 15], [-50, 13, 14]].forEach(([dx, dy, r]) => { const g = c.createRadialGradient(x + dx * s, y + dy * s - r * s * .25, r * s * .1, x + dx * s, y + dy * s, r * s), h1 = Math.round(255 - grau * 70), h2 = Math.round(236 - grau * 90);
      g.addColorStop(0, `rgba(${h1},${h1},${h1},${a})`); g.addColorStop(.65, `rgba(${h2},${h2 + 4},${h2 + 10},${a * .8})`); g.addColorStop(1, `rgba(${h2},${h2 + 4},${h2 + 10},0)`); c.fillStyle = g; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); };
    const qualm = (x, y, r, a, rgb = '120,113,108') => { if (a <= .01) return; const g = c.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const rohr = (P, d, f = ['#3f4a57', '#7b8794', '#c5ced7']) => { c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; const zieh = dy => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy)); c.stroke(); };
      c.strokeStyle = f[0]; c.lineWidth = d; zieh(0); c.strokeStyle = f[1]; c.lineWidth = d * .7; zieh(-d * .06); c.strokeStyle = f[2]; c.lineWidth = d * .18; zieh(-d * .24); c.restore(); };
    const flansch = (x, y, d, wink = 0) => { c.save(); c.translate(x, y); c.rotate(wink); c.fillStyle = PG.verlauf(c, 0, -d * .75, 0, d * .75, ['#6b7683', '#b6c0ca', '#4a5461', '#2f3742']); L.rr(c, -d * .16, -d * .75, d * .32, d * 1.5, d * .06); c.fill(); c.restore(); };
    const beton = (x, y, b, hh) => { c.fillStyle = PG.verlauf(c, 0, y, 0, y + hh, ['#c3c7cb', '#a4a9ae', '#8d9297']); c.fillRect(x, y, b, hh); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, y, b, 1.5); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y + hh - 2, b, 2); };
    // liegender Generator bzw. Motor: x = linkes Ende, y = Achse, l = Länge, r = Radius; Kühlrippen, Lagerschilde, Klemmenkasten, Füße, Typenschild
    const maschine = (x, y, l, r, farben, zeichen) => { c.fillStyle = '#2b333d'; c.fillRect(x + l * .16, y + r * .8, l * .14, r * .52); c.fillRect(x + l * .7, y + r * .8, l * .14, r * .52); L.rr(c, x + l * .06, y + r * 1.26, l * .88, r * .22, 2); c.fill();
      c.fillStyle = PG.verlauf(c, 0, y - r, 0, y + r, farben); L.rr(c, x + l * .1, y - r, l * .8, 2 * r, r * .22); c.fill();
      for (let j = 1; j < 8; j++) { const yy = y - r + 2 * r * j / 8; c.fillStyle = 'rgba(0,0,0,.26)'; c.fillRect(x + l * .17, yy, l * .66, Math.max(1, r * .05)); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x + l * .17, yy - Math.max(1, r * .05), l * .66, Math.max(.8, r * .04)); }
      [x, x + l * .86].forEach(ex => { c.fillStyle = PG.verlauf(c, 0, y - r, 0, y + r, [farben[0], farben[1], farben[3], farben[5]]); L.rr(c, ex, y - r * .9, l * .14, r * 1.8, r * .2); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ex + (ex === x ? l * .125 : 0), y - r * .9, l * .015, r * 1.8); });
      c.fillStyle = PG.verlauf(c, 0, y - r * 1.36, 0, y - r * .96, ['#aab3bd', '#6b7581']); L.rr(c, x + l * .36, y - r * 1.36, l * .28, r * .42, 2); c.fill(); c.fillStyle = '#39424d'; c.fillRect(x + l * .4, y - r * 1.24, l * .2, r * .05);
      c.fillStyle = '#eef1f4'; L.rr(c, x + l * .4, y - r * .36, l * .2, r * .72, 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#0f172a'; schrift(c, r * .58, 800); c.textAlign = 'center'; mitte(c, zeichen, x + l * .5, y + r * .02); };
    const GRUEN = ['#1f4a40', '#3f8474', '#b9e3d8', '#4f9988', '#2a5d51', '#17362f'], BLAU = ['#17306b', '#2f5fc0', '#b7cdf6', '#3a6ad0', '#1d3f8f', '#11244f'];
    // Wellenkupplung: dreht sich sichtbar mit (Schrauben wandern über die Scheibe)
    const kupplung = (x, y, r, b, wink) => { PG.stab(c, x - b / 2, y - r, b, 2 * r, PG.EISEN, true); c.fillStyle = '#cbd5e1'; for (let i = 0; i < 4; i++) { const a = wink + i * Math.PI / 2; if (Math.cos(a) > 0) c.fillRect(x - b * .3, y + Math.sin(a) * r * .72 - r * .1, b * .6, r * .2); } };
    // --- Quellen ---
    const malSonne = G => { const { W, H, k } = G, x = W * .1, y = H * .26, r = 34 * k, hell = .3 + st * .7;
      LM.leuchten(c, x, y, r * 5.5, [255, 236, 170], .5 * hell); LM.leuchten(c, x, y, r * 2.4, [255, 246, 205], .8 * hell);
      c.save(); c.translate(x, y); c.rotate(zeit * .05); for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); const l = r * (i % 2 ? 2.4 : 3.3), g = c.createLinearGradient(r, 0, l, 0); g.addColorStop(0, `rgba(255,240,180,${.36 * hell})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(r * .9, -r * .08); c.lineTo(l, 0); c.lineTo(r * .9, r * .08); c.fill(); } c.restore();
      const sg = c.createRadialGradient(x - r * .2, y - r * .2, r * .1, x, y, r); sg.addColorStop(0, '#fffef2'); sg.addColorStop(.6, '#ffe682'); sg.addColorStop(1, '#fdb92e'); c.fillStyle = sg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      const bew = 1 - st; if (bew > .02) for (let i = 0; i < 4; i++) { const a = L.clamp(bew * 4 - i * .7, 0, 1); if (a > 0) wolke(x + (-34 + i * 30) * k + Math.sin(zeit * .25 + i * 1.7) * 8 * k, y + (10 - (i % 2) * 26) * k, k * (1 + (i % 3) * .14), .94 * a, bew * .8); } };
    const malStausee = G => { const { k, gy, xQ } = G, top = gy - 132 * k, dk = L.dunkel(), xl = xQ - 26 * k, P = wegQ(G).slice(1);
      /* Berghang hinter dem See: Fels, darüber Nadelwald */
      c.fillStyle = PG.verlauf(c, 0, gy - 250 * k, 0, gy, dk ? ['#3d4a45', '#2c3835'] : ['#93a096', '#5f7462']); c.beginPath(); c.moveTo(0, gy); c.lineTo(0, gy - 215 * k); c.bezierCurveTo(xQ * .25, gy - 262 * k, xQ * .55, gy - 236 * k, xQ * .75, gy - 190 * k); c.lineTo(xQ + 6 * k, gy - 150 * k); c.lineTo(xQ + 6 * k, gy); c.fill();
      for (let i = 0; i < 18; i++) { const tx = (i * 53 % 100) / 100 * (xQ - 16 * k), ty = top - (6 + (i * 37 % 62)) * k * (1 - tx / (xQ * 1.5)), th = (13 + i % 4 * 3) * k; c.fillStyle = dk ? (i % 2 ? '#1f3526' : '#183020') : (i % 2 ? '#3f6b45' : '#2f5a3a'); c.beginPath(); c.moveTo(tx, ty - th); c.lineTo(tx + th * .34, ty); c.lineTo(tx - th * .34, ty); c.fill(); }
      /* Wasser im Schnitt: oben hell, in der Tiefe dunkel; Wellen, Lichtreflexe, Seegrund */
      c.fillStyle = PG.verlauf(c, 0, top, 0, gy, ['#5fbdea', '#2c7fc0', '#1b4f93', '#143a72']); c.beginPath(); c.moveTo(0, top); for (let x = 0; x <= xl; x += 6) c.lineTo(x, top + Math.sin(x * .05 + zeit * 2) * 1.6 * k); c.lineTo(xl, top); c.lineTo(xl, gy); c.lineTo(0, gy); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const x = ((i * 61 + zeit * 9) % 100) / 100 * Math.max(10, xl - 34 * k) + 4 * k, y = top + 3 * k + (i % 3) * 3.4 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (12 + i * 3) * k, y); c.stroke(); }
      c.fillStyle = dk ? '#3a342a' : '#6f6552'; c.beginPath(); c.moveTo(0, gy - 26 * k); c.quadraticCurveTo(xl * .5, gy - 8 * k, xl, gy - 2 * k); c.lineTo(xl, gy); c.lineTo(0, gy); c.fill();
      /* Druckrohrleitung zur Turbine auf Betonsockeln (verläuft im Fuß der Mauer) */
      beton(P[1][0] + 34 * k, gy - 9 * k, 16 * k, 9 * k); beton(P[2][0] - 46 * k, gy - 9 * k, 16 * k, 9 * k);
      rohr(P, 15 * k, ['#2f4b57', '#5f8796', '#bcd6de']); flansch(P[1][0] + 22 * k, P[1][1], 15 * k); flansch((P[1][0] + P[2][0]) / 2, P[1][1], 15 * k); flansch(P[2][0] - 10 * k, P[2][1], 15 * k);
      /* Gewichtsstaumauer aus Beton: senkrechte Wasserseite, geschwungene Luftseite, Krone mit Geländer, Betonierfugen */
      const mauer = () => { c.beginPath(); c.moveTo(xl, gy); c.lineTo(xl, gy - 150 * k); c.lineTo(xQ - 8 * k, gy - 150 * k); c.lineTo(xQ - 8 * k, gy - 132 * k); c.quadraticCurveTo(xQ + 2 * k, gy - 56 * k, xQ + 26 * k, gy); c.closePath(); };
      mauer(); c.fillStyle = PG.verlauf(c, xl, 0, xQ + 26 * k, 0, ['#8f959b', '#cdd1d5', '#b3b8bd', '#868c92']); c.fill(); c.save(); mauer(); c.clip();
      c.strokeStyle = 'rgba(60,66,74,.26)'; c.lineWidth = 1; for (let y = gy - 138 * k; y < gy; y += 12 * k) { c.beginPath(); c.moveTo(xl, y); c.lineTo(xQ + 30 * k, y); c.stroke(); }
      c.fillStyle = 'rgba(40,46,52,.13)'; for (let i = 0; i < 4; i++) c.fillRect(xQ - 12 * k + i * 8 * k, gy - (112 - i * 26) * k, 2.4 * k, (46 + i * 10) * k);
      c.fillStyle = 'rgba(20,50,90,.22)'; c.fillRect(xl, top, 5 * k, gy - top); c.restore();
      mauer(); c.strokeStyle = 'rgba(55,62,70,.7)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = dk ? '#94a3b8' : '#4b5560'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(xl, gy - 157 * k); c.lineTo(xQ - 8 * k, gy - 157 * k); for (let x = xl; x <= xQ - 7.5 * k; x += 4.4 * k) { c.moveTo(x, gy - 157 * k); c.lineTo(x, gy - 150 * k); } c.stroke();
      c.fillStyle = '#39424d'; L.rr(c, xl - 16 * k, gy - 50 * k, 16 * k, 22 * k, 2 * k); c.fill(); c.strokeStyle = 'rgba(203,213,225,.5)'; c.lineWidth = 1; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(xl - 16 * k + i * 3.2 * k, gy - 48 * k); c.lineTo(xl - 16 * k + i * 3.2 * k, gy - 30 * k); c.stroke(); } /* Einlauf mit Rechen */
      if (st > 0 && w !== 'generator') { const [nx, ny] = P.at(-1); c.strokeStyle = 'rgba(96,190,240,.85)'; c.lineWidth = (3 + st * 5) * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx, ny); c.quadraticCurveTo(nx + 26 * k, ny - 6 * k, nx + 34 * k, gy - 2 * k); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4 * k; c.setLineDash([7 * k, 9 * k]); c.lineDashOffset = -zeit * 140; c.stroke(); c.setLineDash([]); qualm(nx + 34 * k, gy - 4 * k, 16 * k, .5, '226,242,252'); } };
    const malWind = G => { const { W, k, gy, xQ } = G, s = L.clamp(wind / 9, 0, 1), dk = L.dunkel(), weht = wind > .5 ? 1 : 0;
      /* Luftströmung: weiche Schlieren, schneller und länger bei mehr Wind */
      c.lineCap = 'round'; if (weht) for (let i = 0; i < 11; i++) { const y = gy - 286 * k + i * 24 * k + Math.sin(i * 5.3) * 6 * k, l = (40 + wind * 9) * k, x = ((zeit * (40 + wind * 34) * k + i * 173 * k) % (W * .62 + l)) - l, g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, `rgba(255,255,255,${.14 + s * .4})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = (1.2 + (i % 3) * .5) * k; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * .3, y - 5 * k, x + l * .6, y + 5 * k, x + l, y); c.stroke(); }
      /* Windsack am Mast: hängt bei Flaute schlaff herab, steht bei starkem Wind waagerecht */
      const mx = xQ, mh = 150 * k; LM.schatten(c, mx, gy + 1, 46 * k, 4 * k, .25); beton(mx - 12 * k, gy - 5 * k, 24 * k, 5 * k); PG.stab(c, mx - 2.4 * k, gy - mh, 4.8 * k, mh - 4 * k, PG.ALU);
      const hang = (1 - s) * 1.3, n = 5, l = 80 * k, r0 = 13 * k, r1 = 6.5 * k, ax = mx + 4 * k, ay = gy - mh + 16 * k;
      c.strokeStyle = '#59636f'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(mx, ay - r0); c.lineTo(ax, ay - r0); c.moveTo(mx, ay + r0); c.lineTo(ax, ay + r0); c.stroke();
      let px = ax, py = ay, wk = hang * .2; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, w1 = hang * (.2 + .8 * t1) + Math.sin(zeit * (5 + wind * .6) - i * .9) * (.04 + .05 * (1 - s)) * weht, qx = px + Math.cos(w1) * l / n, qy = py + Math.sin(w1) * l / n, ra = r0 + (r1 - r0) * t0, rb = r0 + (r1 - r0) * t1, na = [-Math.sin(wk), Math.cos(wk)], nb = [-Math.sin(w1), Math.cos(w1)];
        const g = c.createLinearGradient(px - na[0] * ra, py - na[1] * ra, px + na[0] * ra, py + na[1] * ra), f = i % 2 ? ['#ffffff', '#e5e7eb', '#aeb5bd'] : ['#f98080', '#dc2626', '#8f1616']; g.addColorStop(0, f[0]); g.addColorStop(.45, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.strokeStyle = f[1]; c.lineWidth = .6;
        c.beginPath(); c.moveTo(px - na[0] * ra, py - na[1] * ra); c.lineTo(qx - nb[0] * rb, qy - nb[1] * rb); c.lineTo(qx + nb[0] * rb, qy + nb[1] * rb); c.lineTo(px + na[0] * ra, py + na[1] * ra); c.closePath(); c.fill(); c.stroke(); px = qx; py = qy; wk = w1; }
      c.fillStyle = 'rgba(40,20,20,.6)'; c.beginPath(); c.ellipse(px, py, 2.2 * k, r1, wk, 0, 7); c.fill(); c.strokeStyle = '#59636f'; c.lineWidth = 1.6 * k; c.beginPath(); c.ellipse(ax, ay, 2.6 * k, r0, 0, 0, 7); c.stroke();
      schrift(c, 12 * k, 700); c.fillStyle = dk ? '#e2e8f0' : '#0f172a'; c.textAlign = 'center'; c.fillText(`Wind ${zk(wind, 0)} m/s`, xQ, gy + 22 * k); };
    const malFeuer = G => { const { k, gy, xQ, xW } = G, imKessel = w === 'kessel', fx = imKessel ? xW - 95 * k : xQ, steine = vorn => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3; if ((Math.sin(a) >= 0) === vorn) PG.kugel(c, fx + Math.cos(a) * 52 * k, gy - 2 * k + Math.sin(a) * 8 * k, (7 + i % 3 * 1.5) * k, '#c3c8ce', '#4f565f'); } };
      if (!imKessel) { LM.schatten(c, fx, gy + 2, 130 * k, 8 * k, .3); steine(false); c.fillStyle = '#2a2420'; c.beginPath(); c.ellipse(fx, gy - 2 * k, 44 * k, 7 * k, 0, 0, 7); c.fill(); }
      if (st > 0) LM.leuchten(c, fx, gy - 14 * k, (50 + st * 50) * k, [255, 140, 40], .22 + st * .3);
      [[-1, .22, 0], [1, -.2, 0], [1, .04, -10]].forEach(([s, a, dy]) => { c.save(); c.translate(fx, gy - 11 * k + dy * k); c.rotate(a); c.fillStyle = PG.verlauf(c, 0, -8 * k, 0, 8 * k, ['#8a5a2b', '#5b3716', '#2f1a09']); L.rr(c, -38 * k, -7.5 * k, 76 * k, 15 * k, 4 * k); c.fill();
        c.strokeStyle = 'rgba(20,10,4,.5)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo((-30 + i * 11) * k, -6 * k); c.lineTo((-27 + i * 11) * k, 6 * k); c.stroke(); }
        if (st > 0) { c.fillStyle = `rgba(255,${Math.round(90 + 60 * Math.sin(zeit * 3 + a * 9) ** 2)},20,${.22 + st * .38})`; L.rr(c, -30 * k, 1 * k, 60 * k, 5 * k, 2 * k); c.fill(); }
        c.fillStyle = '#d9b27c'; c.beginPath(); c.ellipse(s * 38 * k, 0, 3.6 * k, 7.5 * k, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,80,40,.7)'; c.lineWidth = .8; c.beginPath(); c.ellipse(s * 38 * k, 0, 1.8 * k, 4 * k, 0, 0, 7); c.stroke(); c.restore(); });
      if (st > 0) { M.flamme(c, fx - 12 * k, gy - 18 * k, (12 + st * 14) * k, zeit); M.flamme(c, fx + 10 * k, gy - 18 * k, (14 + st * 16) * k, zeit + 1.3); M.flamme(c, fx, gy - 20 * k, (18 + st * 20) * k, zeit + .6); }
      if (!imKessel) steine(true);
      const sx = imKessel ? fx - 74 * k : fx, sy = imKessel ? gy - 220 * k : gy - 66 * k;
      for (let i = 0; i < 5; i++) { const t = (zeit * .4 + i / 5) % 1; qualm(sx + Math.sin(t * 6 + i) * 10 * k + t * 26 * k, sy - t * 120 * k, (10 + t * 26) * k, .42 * (1 - t) * st); } };
    // Fahrrad auf einem Rollentrainer (Hinterrad aufgebockt, treibt über einen Riemen den Generator), Radfahrerin mit Helm; Blick nach links
    const malRad = G => { const { k, gy, xQ } = G, s = 30 * k / .34, P = (x, y) => [xQ + x * k, gy + y * k], rv = P(40, -38), rh = P(-62, -38), r = 34 * k;
      const tret = P(-8, -36), sitz = P(7, -80), sattel = P(9, -86), kopfO = P(-44, -87), kopfU = P(-46.5, -75), griff = P(-50, -100);
      const strich = (pts, farbe, br) => { c.strokeStyle = farbe; c.lineWidth = br * k; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
      c.lineCap = c.lineJoin = 'round';
      /* Trainerständer hinten (A-Bock) und Keil unter dem Vorderrad */
      c.fillStyle = '#1f2937'; L.rr(c, rv[0] - 26 * k, gy - 5 * k, 52 * k, 5 * k, 2 * k); c.fill(); L.rr(c, rh[0] - 15 * k, gy - 5 * k, 30 * k, 5 * k, 2 * k); c.fill();
      strich([[rv[0] - 20 * k, gy - 4 * k], rv, [rv[0] + 20 * k, gy - 4 * k]], '#475569', 4.5); strich([[rv[0] - 20 * k, gy - 4 * k], rv, [rv[0] + 20 * k, gy - 4 * k]], '#94a3b8', 1.6);
      /* Räder: Reifen, Felge, Speichen, Nabe – nur das Hinterrad dreht sich */
      [[rh, 0], [rv, -kurbel * 2.6]].forEach(([[x, y], w]) => { c.strokeStyle = '#1c1917'; c.lineWidth = 5.5 * k; c.beginPath(); c.arc(x, y, r - 2.5 * k, 0, 7); c.stroke(); c.strokeStyle = '#d6d3d1'; c.lineWidth = 2 * k; c.beginPath(); c.arc(x, y, r - 6.4 * k, 0, 7); c.stroke();
        c.strokeStyle = 'rgba(203,213,225,.75)'; c.lineWidth = Math.max(.6, .7 * k); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + w; c.moveTo(x + Math.cos(a + .5) * 3 * k, y + Math.sin(a + .5) * 3 * k); c.lineTo(x + Math.cos(a) * (r - 7 * k), y + Math.sin(a) * (r - 7 * k)); } c.stroke();
        kugel(c, x, y, 3.6 * k, '#f1f5f9', '#64748b'); });
      c.fillStyle = '#334155'; c.beginPath(); c.moveTo(rh[0] - 12 * k, gy - 5 * k); c.lineTo(rh[0] - 6 * k, gy - 9 * k); c.lineTo(rh[0] + 6 * k, gy - 9 * k); c.lineTo(rh[0] + 12 * k, gy - 5 * k); c.fill();
      /* Kette: Kettenblatt am Tretlager, Ritzel am Hinterrad */
      strich([[tret[0], tret[1] - 8.5 * k], [rv[0], rv[1] - 3.6 * k]], '#57534e', 1.3); strich([[tret[0], tret[1] + 8.5 * k], [rv[0], rv[1] + 3.6 * k]], '#57534e', 1.3);
      /* Rahmen in zwei Tönen: Hinterbau, Hauptdreieck, Gabel */
      const rahmen = [[sitz, rv], [tret, rv], [tret, sitz], [sitz, kopfO], [kopfU, tret]];
      rahmen.forEach(t => strich(t, '#b91c1c', 4.6)); strich([kopfO, kopfU], '#b91c1c', 5.4);
      c.strokeStyle = '#b91c1c'; c.lineWidth = 4.2 * k; c.beginPath(); c.moveTo(kopfU[0], kopfU[1]); c.quadraticCurveTo(kopfU[0] - 4 * k, kopfU[1] + 22 * k, rh[0], rh[1]); c.stroke();
      rahmen.forEach(([a, b]) => strich([[a[0], a[1] - 1.1 * k], [b[0], b[1] - 1.1 * k]], '#ef4444', 1.5));
      /* Sattelstütze und Sattel, Vorbau und Lenker mit Griff */
      strich([sitz, [sattel[0] - .6 * k, sattel[1] + 2 * k]], '#cbd5e1', 2.6);
      c.fillStyle = '#111827'; c.beginPath(); c.moveTo(sattel[0] - 13 * k, sattel[1] + 1 * k); c.quadraticCurveTo(sattel[0] - 4 * k, sattel[1] - 2.4 * k, sattel[0] + 10 * k, sattel[1] - 2 * k); c.quadraticCurveTo(sattel[0] + 14 * k, sattel[1] + 1 * k, sattel[0] + 9 * k, sattel[1] + 3.4 * k); c.lineTo(sattel[0] - 11 * k, sattel[1] + 3 * k); c.closePath(); c.fill();
      strich([kopfO, [kopfO[0] - 1.5 * k, kopfO[1] - 10 * k], [griff[0] + 3 * k, griff[1]]], '#cbd5e1', 2.8); strich([[griff[0] + 4 * k, griff[1]], [griff[0] - 5 * k, griff[1] + 1 * k]], '#111827', 4.2);
      /* Kettenblatt, Kurbeln und Pedale */
      const pd = a => [tret[0] + Math.cos(a) * 14 * k, tret[1] + Math.sin(a) * 14 * k], p1 = pd(-kurbel), p2 = pd(-kurbel + Math.PI);
      c.fillStyle = '#44403c'; c.beginPath(); c.arc(tret[0], tret[1], 9 * k, 0, 7); c.fill(); c.fillStyle = '#a8a29e'; c.beginPath(); c.arc(tret[0], tret[1], 7 * k, 0, 7); c.fill();
      c.save(); c.translate(tret[0], tret[1]); c.rotate(-kurbel); c.fillStyle = '#44403c'; for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.arc(4.2 * k, 0, 1.7 * k, 0, 7); c.fill(); } c.restore();
      strich([p2, tret], '#6b7280', 3); strich([tret, p1], '#d1d5db', 3); kugel(c, tret[0], tret[1], 2.6 * k, '#f8fafc', '#64748b');
      [p2, p1].forEach(([x, y], i) => { c.fillStyle = i ? '#1f2937' : '#111827'; L.rr(c, x - 6.5 * k, y - 1.6 * k, 13 * k, 3.6 * k, 1.4 * k); c.fill(); });
      /* Radfahrerin: Hüfte über dem Sattel, Fußballen auf den Pedalen, Fäuste am Lenker */
      c.save(); c.translate(xQ, gy); c.scale(-s, s); const lok = p => [(xQ - p[0]) / s, (p[1] - gy) / s], fuss = p => { const q = lok(p); return [q[0] - .1, q[1] - .016]; };
      const hip = lok([sattel[0] + 2 * k, sattel[1] - 8 * k]), neig = 40 * RAD, hd = lok([griff[0] - .5 * k, griff[1] - 1.5 * k]);
      const rf = figur(c, { hip, sh: [hip[0] + Math.sin(neig) * .5, hip[1] - Math.cos(neig) * .5], fuss: [fuss(p2), fuss(p1)], hand: [[hd[0] + .02, hd[1]], hd] }, { hemd: '#f59e0b', hose: '#1e3a8a', haut: 'braun', haar: 'schwarz', o: { haare: 'zopf', wehen: Math.sin(zeit * 3) * .12 * st, handV: 'faust', handH: 'faust', kopfNeig: -.34, schuh: '#f8fafc', aermel: 'kurz' } });
      malHelm(c, rf.kopf[0], rf.kopf[1], FE, neig * .6 - .34, '#0ea5e9'); c.restore(); };
    // --- Wandler ---
    // Solarmodul auf einem Gestell, räumlich gesehen: nach links zur Sonne geneigt, die rechte Seite liegt näher am Betrachter
    const malSolar = G => { const { k, gy } = G, S = solarGeo(G), P = S.P, A = anschluss(G);
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(P(0, 0)[0] + 6 * k, gy - 6 * k); c.lineTo(P(1, 1)[0] + 12 * k, gy + 8 * k); c.lineTo(P(1, 0)[0], gy + 6 * k); c.closePath(); c.fill(); /* Schatten auf dem Boden */
      [.12, .88].forEach(a => { const o = P(a, .96), u = P(a, .05), fy = gy - 9 * k + a * 15 * k; beton(o[0] - 8 * k, fy - 4 * k, 16 * k, 5 * k); beton(u[0] - 8 * k, fy - 4 * k, 16 * k, 5 * k);
        PG.stab(c, o[0] - 2.2 * k, o[1], 4.4 * k, fy - 4 * k - o[1], PG.ALU); PG.stab(c, u[0] - 2.2 * k, u[1], 4.4 * k, fy - 4 * k - u[1], PG.ALU);
        c.strokeStyle = '#8b949e'; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(u[0], u[1] + 6 * k); c.lineTo(o[0], fy - 12 * k); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .7 * k; c.stroke(); });
      /* Anschlussdose und Kabel auf der Rückseite */
      c.strokeStyle = '#111827'; c.lineWidth = 3 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(S.mitte[0], S.mitte[1]); c.lineTo(S.mitte[0], A[1] - 3 * k); c.quadraticCurveTo(S.mitte[0], A[1], S.mitte[0] + 5 * k, A[1]); c.stroke();
      const BL = P(0, 0), BR = P(1, 0); c.fillStyle = '#6f7883'; c.beginPath(); c.moveTo(BL[0], BL[1]); c.lineTo(BR[0], BR[1]); c.lineTo(BR[0], BR[1] + 4.5 * k); c.lineTo(BL[0], BL[1] + 4.5 * k); c.closePath(); c.fill(); /* Rahmendicke */
      c.save(); c.transform(S.u[0] / 150, S.u[1] / 150, S.v[0] / 100, S.v[1] / 100, S.bl[0], S.bl[1]);
      c.fillStyle = PG.verlauf(c, 0, 0, 150, 100, ['#aeb7c0', '#eef1f4', '#c6ced6']); c.fillRect(0, 0, 150, 100); c.fillStyle = '#e9edf2'; c.fillRect(3, 3, 144, 94);
      c.fillStyle = PG.verlauf(c, 0, 0, 150, 100, ['#0a1b46', '#16388a', '#0e2a6b', '#0a1c4a']);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x0 = 3.6 + i * 24, y0 = 3.6 + j * 23.5, b = 22.8, hh = 22.3, e = 3; c.beginPath(); c.moveTo(x0 + e, y0); c.lineTo(x0 + b - e, y0); c.lineTo(x0 + b, y0 + e); c.lineTo(x0 + b, y0 + hh - e); c.lineTo(x0 + b - e, y0 + hh); c.lineTo(x0 + e, y0 + hh); c.lineTo(x0, y0 + hh - e); c.lineTo(x0, y0 + e); c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(214,224,236,.6)'; c.lineWidth = .6; c.beginPath(); for (let i = 0; i < 6; i++) for (const d of [8, 16]) { c.moveTo(3.6 + i * 24 + d, 3.6); c.lineTo(3.6 + i * 24 + d, 96.4); } c.stroke();
      c.strokeStyle = 'rgba(190,205,225,.16)'; c.lineWidth = .3; c.beginPath(); for (let y = 5; y < 96; y += 2.2) { c.moveTo(3.6, y); c.lineTo(146.4, y); } c.stroke(); /* feine Kontaktfinger */
      const gl = c.createLinearGradient(0, 100, 150, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.3, 'rgba(255,255,255,0)'); gl.addColorStop(.42, 'rgba(255,255,255,.3)'); gl.addColorStop(.5, 'rgba(255,255,255,.08)'); gl.addColorStop(.58, 'rgba(255,255,255,.2)'); gl.addColorStop(.64, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(3, 3, 144, 94);
      c.fillStyle = PG.verlauf(c, 0, 0, 0, 100, ['rgba(150,200,255,0)', `rgba(170,210,255,${.08 + st * .16})`]); c.fillRect(3, 3, 144, 94); /* Himmel spiegelt sich im Glas */
      c.strokeStyle = 'rgba(70,80,92,.8)'; c.lineWidth = .8; c.strokeRect(0, 0, 150, 100); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .5; c.strokeRect(2.7, 2.7, 144.6, 94.6); c.restore(); };
    // Wasserturbine im Spiralgehäuse (Laufrad durch das Schauglas sichtbar) oder Riemenscheibe, Welle mit Kupplung, Generator auf Betonfundament
    const malTurbine = G => { const { k, gy, xW } = G, mx = xW - 60 * k, my = gy - 62 * k, r = 42 * k, A = anschluss(G);
      beton(mx - 48 * k, gy - 9 * k, xW + 84 * k - (mx - 48 * k), 9 * k);
      if (q === 'wasser' && st > 0) { /* Unterwasser: das Wasser verlässt die Turbine unten durch das Saugrohr */ beton(mx - 40 * k, gy - 2 * k, 70 * k, 13 * k); c.fillStyle = PG.verlauf(c, 0, gy, 0, gy + 9 * k, ['#5fbdea', '#1f5fa5']); c.fillRect(mx - 36 * k, gy + 1 * k, 62 * k, 8 * k); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.setLineDash([6 * k, 8 * k]); c.lineDashOffset = zeit * 60 * st; c.beginPath(); c.moveTo(mx - 34 * k, gy + 4 * k); c.lineTo(mx + 24 * k, gy + 4 * k); c.stroke(); c.setLineDash([]); }
      c.strokeStyle = '#111827'; c.lineWidth = 3 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(xW + 40 * k, my); c.lineTo(xW + 40 * k, A[1] - 3 * k); c.quadraticCurveTo(xW + 40 * k, A[1], xW + 45 * k, A[1]); c.stroke();
      if (q === 'rad') { /* Riemen vom Hinterrad, Riemenscheibe auf Lagerbock */ const hr = [G.xQ + 40 * k, gy - 38 * k], rr = 22 * k, rh = 8 * k;
        c.fillStyle = PG.verlauf(c, mx - 12 * k, 0, mx + 12 * k, 0, ['#2b333d', '#596370', '#2b333d']); c.beginPath(); c.moveTo(mx - 7 * k, my); c.lineTo(mx + 7 * k, my); c.lineTo(mx + 14 * k, gy - 9 * k); c.lineTo(mx - 14 * k, gy - 9 * k); c.fill();
        c.strokeStyle = '#15191f'; c.lineWidth = 3.4 * k; c.beginPath(); c.moveTo(mx, my - rr); c.lineTo(hr[0], hr[1] - rh); c.moveTo(mx, my + rr); c.lineTo(hr[0], hr[1] + rh); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .8 * k; c.setLineDash([3 * k, 5 * k]); c.lineDashOffset = -winkel * rr; c.stroke(); c.setLineDash([]);
        c.fillStyle = '#15191f'; c.beginPath(); c.arc(hr[0], hr[1], rh, 0, 7); c.fill();
        c.save(); c.translate(mx, my); c.rotate(winkel); c.fillStyle = '#15191f'; c.beginPath(); c.arc(0, 0, rr + 1.6 * k, 0, 7); c.fill(); const sg = c.createRadialGradient(-rr * .3, -rr * .3, rr * .1, 0, 0, rr); sg.addColorStop(0, '#f1f5f9'); sg.addColorStop(1, '#7b8794'); c.fillStyle = sg; c.beginPath(); c.arc(0, 0, rr - 1.5 * k, 0, 7); c.fill();
        c.fillStyle = '#4b5563'; for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.ellipse(rr * .52, 0, rr * .22, rr * .13, 0, 0, 7); c.fill(); } c.restore(); PG.kugel(c, mx, my, 5 * k, '#e2e8f0', '#475569'); }
      else { /* Spiralgehäuse: der Querschnitt wird vom Einlauf (links) aus immer enger */ const spirale = () => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, rad = r * (1.12 - .34 * i / 48), x = mx + Math.cos(Math.PI + a) * rad, y = my + Math.sin(Math.PI + a) * rad; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineTo(mx - r * 1.12, my - r * .5); c.closePath(); };
        c.fillStyle = PG.verlauf(c, mx - 16 * k, 0, mx + 16 * k, 0, ['#2b333d', '#596370', '#2b333d']); c.fillRect(mx - 16 * k, my + r * .5, 32 * k, gy - 9 * k - my - r * .5); /* Saugrohr */
        spirale(); const cg = c.createRadialGradient(mx - r * .4, my - r * .5, r * .1, mx, my, r * 1.25); cg.addColorStop(0, '#8fb6c9'); cg.addColorStop(.5, '#3f7088'); cg.addColorStop(1, '#1d3b4b'); c.fillStyle = cg; c.fill(); c.strokeStyle = '#14303d'; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2 * k; c.beginPath(); c.arc(mx, my, r * .96, Math.PI * 1.08, Math.PI * 1.6); c.stroke();
        flansch(mx - r * 1.1, my - r * .22, 15 * k, .0);
        c.fillStyle = PG.verlauf(c, mx - r * .7, my - r * .7, mx + r * .7, my + r * .7, ['#c9d5dc', '#7d97a5', '#3a5665']); c.beginPath(); c.arc(mx, my, r * .66, 0, 7); c.fill();
        c.fillStyle = '#d7dee4'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2; c.beginPath(); c.arc(mx + Math.cos(a) * r * .59, my + Math.sin(a) * r * .59, 1.5 * k, 0, 7); c.fill(); }
        c.fillStyle = '#0c1820'; c.beginPath(); c.arc(mx, my, r * .5, 0, 7); c.fill();
        c.save(); c.beginPath(); c.arc(mx, my, r * .5, 0, 7); c.clip(); c.translate(mx, my); c.rotate(winkel); for (let i = 0; i < 9; i++) { c.rotate(Math.PI * 2 / 9); c.fillStyle = PG.verlauf(c, r * .12, -4 * k, r * .5, 6 * k, ['#f1f5f9', '#94a3b8', '#475569']); c.beginPath(); c.moveTo(r * .13, -1.5 * k); c.quadraticCurveTo(r * .34, -9 * k, r * .5, -1 * k); c.quadraticCurveTo(r * .36, -3 * k, r * .13, 3 * k); c.closePath(); c.fill(); } c.restore();
        if (q === 'wasser' && st > 0) { c.fillStyle = 'rgba(96,190,240,.22)'; c.beginPath(); c.arc(mx, my, r * .5, 0, 7); c.fill(); }
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5 * k; c.beginPath(); c.arc(mx, my, r * .46, Math.PI * 1.1, Math.PI * 1.5); c.stroke(); c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.6 * k; c.beginPath(); c.arc(mx, my, r * .5, 0, 7); c.stroke();
        PG.kugel(c, mx, my, r * .14, '#f8fafc', '#475569'); }
      PG.stab(c, mx + (q === 'rad' ? 4 * k : r * .14), my - 3.2 * k, xW + 12 * k - mx, 6.4 * k, PG.STAHL, true); kupplung(xW - 2 * k, my, 10 * k, 8 * k, winkel);
      c.fillStyle = '#2b333d'; c.beginPath(); c.moveTo(xW - 16 * k, my + 4 * k); c.lineTo(xW - 8 * k, my + 4 * k); c.lineTo(xW - 5 * k, gy - 9 * k); c.lineTo(xW - 19 * k, gy - 9 * k); c.fill(); /* Stehlager */
      maschine(xW + 10 * k, my, 66 * k, 26 * k, GRUEN, 'G'); };
    // Windkraftanlage: Rohrturm, Gondel, Nabe mit drei Rotorblättern (Profil: breit an der Wurzel, schlank an der Spitze)
    const malWindrad = G => { const { k, gy, xW } = G, hy = gy - 230 * k, nx = xW - 10 * k;
      LM.schatten(c, xW, gy + 1, 70 * k, 5 * k, .3); beton(xW - 20 * k, gy - 4 * k, 40 * k, 4 * k);
      c.fillStyle = PG.verlauf(c, xW - 10 * k, 0, xW + 10 * k, 0, ['#aeb6bf', '#f7f9fb', '#e3e8ed', '#9aa3ad']); c.beginPath(); c.moveTo(xW - 10 * k, gy - 4 * k); c.lineTo(xW + 10 * k, gy - 4 * k); c.lineTo(xW + 4.5 * k, hy + 8 * k); c.lineTo(xW - 4.5 * k, hy + 8 * k); c.fill();
      c.strokeStyle = 'rgba(100,110,122,.3)'; c.lineWidth = 1; [.33, .66].forEach(t => { const y = gy - 4 * k + (hy + 8 * k - gy + 4 * k) * t, b = 10 * k - 5.5 * k * t; c.beginPath(); c.moveTo(xW - b, y); c.lineTo(xW + b, y); c.stroke(); }); c.fillStyle = '#6b7581'; L.rr(c, xW - 3 * k, gy - 18 * k, 6 * k, 13 * k, 1.5 * k); c.fill();
      c.fillStyle = PG.verlauf(c, 0, hy - 12 * k, 0, hy + 12 * k, ['#ffffff', '#eef1f4', '#b9c1ca', '#8f98a2']); c.beginPath(); c.moveTo(nx + 4 * k, hy - 11 * k); c.lineTo(xW + 30 * k, hy - 10 * k); c.quadraticCurveTo(xW + 40 * k, hy - 8 * k, xW + 38 * k, hy + 6 * k); c.lineTo(xW + 30 * k, hy + 11 * k); c.lineTo(nx + 4 * k, hy + 11 * k); c.closePath(); c.fill(); c.strokeStyle = 'rgba(100,110,122,.45)'; c.lineWidth = 1; c.stroke();
      c.save(); c.translate(nx, hy); c.rotate(rotor * 1.2 + winkel); for (let i = 0; i < 3; i++) { c.rotate(Math.PI * 2 / 3); const blatt = () => { c.beginPath(); c.moveTo(4 * k, -3 * k); c.lineTo(12 * k, -3.4 * k); c.bezierCurveTo(18 * k, -11 * k, 30 * k, -11.5 * k, 46 * k, -8 * k); c.quadraticCurveTo(84 * k, -2.5 * k, 104 * k, .4 * k); c.quadraticCurveTo(60 * k, 4.6 * k, 12 * k, 3.4 * k); c.lineTo(4 * k, 3 * k); c.closePath(); };
        blatt(); c.fillStyle = PG.verlauf(c, 0, -11 * k, 0, 5 * k, ['#c2c9d1', '#f4f6f8', '#ffffff', '#d5dbe1']); c.fill(); c.save(); blatt(); c.clip(); c.fillStyle = '#d92d20'; c.fillRect(88 * k, -6 * k, 9 * k, 12 * k); c.restore(); blatt(); c.strokeStyle = 'rgba(100,110,122,.6)'; c.lineWidth = .9; c.stroke(); }
      c.restore(); const ng = c.createRadialGradient(nx - 3 * k, hy - 3 * k, 1, nx, hy, 10 * k); ng.addColorStop(0, '#ffffff'); ng.addColorStop(1, '#9aa3ad'); c.fillStyle = ng; c.beginPath(); c.arc(nx, hy, 9.5 * k, 0, 7); c.fill(); };
    // Dampfkraftwerk: gemauerter Feuerraum, genieteter Kessel mit Manometer, Sicherheitsventil und Wasserstandsglas, Dampfleitung, Turbine, Generator
    const malKessel = G => { const { k, gy, xW } = G, kx = xW - 95 * k, ky = gy - 125 * k, A = anschluss(G), sx = kx - 74 * k, fb = 66 * k, fh = 96 * k;
      c.fillStyle = PG.verlauf(c, sx - 12 * k, 0, sx + 12 * k, 0, ['#6e2c16', '#b0502d', '#c8643c', '#9a4224', '#5e2512']); c.beginPath(); c.moveTo(sx - 12 * k, gy); c.lineTo(sx - 8 * k, gy - 214 * k); c.lineTo(sx + 8 * k, gy - 214 * k); c.lineTo(sx + 12 * k, gy); c.fill();
      c.strokeStyle = 'rgba(40,15,5,.28)'; c.lineWidth = 1; c.beginPath(); for (let y = gy - 6 * k, i = 0; y > gy - 212 * k; y -= 7 * k, i++) { const b = 12 * k - 4 * k * (gy - y) / (214 * k); c.moveTo(sx - b, y); c.lineTo(sx + b, y); c.moveTo(sx + (i % 2 ? -b * .4 : b * .3), y); c.lineTo(sx + (i % 2 ? -b * .4 : b * .3), y - 7 * k); } c.stroke();
      c.fillStyle = '#3b1a0e'; L.rr(c, sx - 10 * k, gy - 221 * k, 20 * k, 8 * k, 1.5 * k); c.fill(); c.fillStyle = '#7d3a20'; c.fillRect(sx + 9 * k, gy - 86 * k, kx - fb - sx - 8 * k, 18 * k);
      /* Feuerraum aus Ziegeln mit gewölbter Öffnung */
      c.fillStyle = PG.verlauf(c, kx - fb, 0, kx + fb, 0, ['#8a3b1f', '#b9562f', '#a94c29', '#7a3219']); c.fillRect(kx - fb, gy - fh, 2 * fb, fh);
      c.strokeStyle = 'rgba(40,15,5,.3)'; c.lineWidth = 1; c.beginPath(); for (let y = gy - fh, i = 0; y < gy; y += 8 * k, i++) { c.moveTo(kx - fb, y); c.lineTo(kx + fb, y); for (let x = kx - fb + (i % 2 ? 8 : 16) * k; x < kx + fb; x += 16 * k) { c.moveTo(x, y); c.lineTo(x, Math.min(gy, y + 8 * k)); } } c.stroke();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(kx - fb, gy - fh, 2 * fb, 2 * k);
      const oeff = () => { c.beginPath(); c.moveTo(kx - 46 * k, gy); c.lineTo(kx - 46 * k, gy - 44 * k); c.quadraticCurveTo(kx, gy - 96 * k, kx + 46 * k, gy - 44 * k); c.lineTo(kx + 46 * k, gy); c.closePath(); };
      oeff(); const og = c.createRadialGradient(kx, gy - 12 * k, 4 * k, kx, gy - 20 * k, 70 * k); const glut = q === 'feuer' ? st : 0; og.addColorStop(0, `rgb(${Math.round(46 + 204 * glut)},${Math.round(22 + 92 * glut)},12)`); og.addColorStop(1, '#140b07'); c.fillStyle = og; c.fill(); c.strokeStyle = '#5a2412'; c.lineWidth = 6 * k; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.stroke();
      /* Kesseltrommel: liegender Zylinder mit gewölbten Böden, Nietbändern und Sätteln */
      c.fillStyle = '#39424d'; c.fillRect(kx - 50 * k, ky + 26 * k, 14 * k, gy - fh - ky - 26 * k + 2); c.fillRect(kx + 36 * k, ky + 26 * k, 14 * k, gy - fh - ky - 26 * k + 2);
      c.fillStyle = PG.verlauf(c, 0, ky - 34 * k, 0, ky + 34 * k, ['#2a323b', '#5f6975', '#cbd3da', '#8792a0', '#414a56', '#1d242c']); L.rr(c, kx - 74 * k, ky - 34 * k, 148 * k, 68 * k, 26 * k); c.fill(); c.strokeStyle = '#1b2129'; c.lineWidth = 1.2; c.stroke();
      [-52, -18, 18, 52].forEach(dx => { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(kx + dx * k - 2.5 * k, ky - 34 * k, 5 * k, 68 * k); for (let j = 0; j < 8; j++) { const yy = ky - 29 * k + j * 8.3 * k; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(kx + dx * k + .5 * k, yy + .6 * k, 1.5 * k, 0, 7); c.fill(); c.fillStyle = j < 3 ? '#e5eaee' : '#8a95a2'; c.beginPath(); c.arc(kx + dx * k, yy, 1.3 * k, 0, 7); c.fill(); } });
      /* Wasserstandsglas, Sicherheitsventil, Manometer */
      c.fillStyle = '#b08d2e'; c.fillRect(kx - 66 * k, ky - 14 * k, 8 * k, 3 * k); c.fillRect(kx - 66 * k, ky + 12 * k, 8 * k, 3 * k); c.fillStyle = 'rgba(225,240,250,.85)'; c.fillRect(kx - 67 * k, ky - 11 * k, 4 * k, 23 * k); c.fillStyle = '#38bdf8'; c.fillRect(kx - 67 * k, ky - 1 * k + Math.sin(zeit * 5) * .6 * k, 4 * k, 13 * k); c.strokeStyle = '#475569'; c.lineWidth = .8; c.strokeRect(kx - 67 * k, ky - 11 * k, 4 * k, 23 * k);
      PG.stab(c, kx - 24 * k, ky - 46 * k, 8 * k, 13 * k, PG.MESSING); c.fillStyle = '#39424d'; c.fillRect(kx - 30 * k, ky - 49 * k, 30 * k, 2.6 * k); PG.kugel(c, kx - 2 * k, ky - 46 * k, 4 * k, '#aeb8c2', '#2b333d');
      const mx = kx + 22 * k, my = ky - 50 * k, za = -2.4 + Math.min(1, raten.wEin / 2) * 2.4; PG.stab(c, mx - 2 * k, my + 10 * k, 4 * k, 8 * k, PG.MESSING); c.fillStyle = PG.verlauf(c, mx - 13 * k, my - 13 * k, mx + 13 * k, my + 13 * k, ['#f7e6a6', '#b08d2e', '#6f4f0e']); c.beginPath(); c.arc(mx, my, 13 * k, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(mx, my, 10.6 * k, 0, 7); c.fill();
      c.strokeStyle = '#1b2530'; c.lineWidth = .8; for (let i = 0; i <= 8; i++) { const aa = Math.PI * .75 + i / 8 * Math.PI * 1.5; c.beginPath(); c.moveTo(mx + Math.cos(aa) * 8 * k, my + Math.sin(aa) * 8 * k); c.lineTo(mx + Math.cos(aa) * 10 * k, my + Math.sin(aa) * 10 * k); c.stroke(); }
      c.strokeStyle = '#dc2626'; c.lineWidth = 2.2; c.beginPath(); c.arc(mx, my, 9.2 * k, Math.PI * 2.05, Math.PI * 2.25); c.stroke(); const zw = Math.PI * .75 + (za + 2.4) / 2.4 * Math.PI * 1.2; c.strokeStyle = '#111827'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(zw) * 8.6 * k, my + Math.sin(zw) * 8.6 * k); c.stroke(); c.fillStyle = '#111827'; c.beginPath(); c.arc(mx, my, 1.6 * k, 0, 7); c.fill();
      /* Maschinenfundament, Dampfleitung mit Absperrventil, Turbine, Kupplung, Generator */
      const ay = gy - 102 * k, fy = ay + 30 * k; beton(xW - 26 * k, fy, 124 * k, gy - fy); c.strokeStyle = 'rgba(60,66,74,.2)'; c.lineWidth = 1; c.beginPath(); for (let y = fy + 18 * k; y < gy - 4; y += 18 * k) { c.moveTo(xW - 26 * k, y); c.lineTo(xW + 98 * k, y); } c.stroke();
      c.strokeStyle = '#111827'; c.lineWidth = 3 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(xW + 76 * k, ay); c.lineTo(xW + 76 * k, A[1] - 3 * k); c.quadraticCurveTo(xW + 76 * k, A[1], xW + 81 * k, A[1]); c.stroke();
      rohr([[xW - 60 * k, ky - 30 * k], [xW - 60 * k, gy - 172 * k], [xW + 5 * k, gy - 172 * k], [xW + 5 * k, ay - 20 * k]], 9 * k, ['#7c858f', '#d3d9df', '#ffffff']); flansch(xW - 60 * k, ky - 37 * k, 9 * k, Math.PI / 2); flansch(xW + 5 * k, ay - 24 * k, 9 * k, Math.PI / 2);
      PG.stab(c, xW - 30 * k, gy - 184 * k, 3 * k, 9 * k, PG.STAHL); c.fillStyle = '#b91c1c'; L.rr(c, xW - 38 * k, gy - 188 * k, 19 * k, 4.4 * k, 2 * k); c.fill(); c.fillStyle = '#4b5563'; L.rr(c, xW - 34 * k, gy - 178 * k, 11 * k, 12 * k, 2 * k); c.fill();
      c.fillStyle = '#39424d'; c.fillRect(xW - 8 * k, ay + 12 * k, 8 * k, fy - ay - 12 * k); c.fillRect(xW + 16 * k, ay + 16 * k, 8 * k, fy - ay - 16 * k);
      c.fillStyle = PG.verlauf(c, 0, ay - 24 * k, 0, ay + 24 * k, ['#27445a', '#4f86a8', '#c7e0ee', '#5d93b3', '#2f566f', '#17303f']); c.beginPath(); c.moveTo(xW - 14 * k, ay - 13 * k); c.lineTo(xW + 30 * k, ay - 23 * k); c.lineTo(xW + 30 * k, ay + 23 * k); c.lineTo(xW - 14 * k, ay + 13 * k); c.closePath(); c.fill();
      [-14, 0, 14, 27].forEach(dx => { const hh = 13 * k + (dx + 14) / 44 * 10 * k + 2 * k; c.fillStyle = PG.verlauf(c, 0, ay - hh, 0, ay + hh, ['#1b3243', '#6f9fbb', '#274a60', '#11222e']); c.fillRect(xW + dx * k, ay - hh, 3.4 * k, 2 * hh); });
      PG.stab(c, xW + 18 * k, ay - 44 * k, 8 * k, 22 * k, ['#566270', '#aab4bf', '#566270']); /* Abdampfstutzen */
      PG.stab(c, xW + 30 * k, ay - 3 * k, 10 * k, 6 * k, PG.STAHL, true); kupplung(xW + 35 * k, ay, 9 * k, 6 * k, winkel * 3);
      maschine(xW + 40 * k, ay, 52 * k, 21 * k, GRUEN, 'G');
      for (let i = 0; i < 3; i++) { const t = (zeit * .6 + i / 3) % 1; qualm(xW + 22 * k + t * 12 * k, ay - 50 * k - t * 50 * k, (8 + t * 18) * k, .6 * (1 - t) * Math.min(1, raten.wEin), '241,245,249'); } };
    // --- Nutzer ---
    // Stehleuchte (gut 1,8 m hoch) mit Kugelschirm aus Opalglas; darin eine Lampe in echter Größe (Kolben Ø 6–7 cm, E27-Sockel).
    // Glühlampe: klarer Glaskolben mit Glasfuß, Haltedrähten und Wolframwendel. LED-Lampe: Kühlkörper und matte Kuppel. (1 m ≈ 88 · k Pixel wie beim Radfahrer)
    const malLampe = (G, led) => { const { k, gy, xN } = G, by = gy - 150 * k, gl = led ? Math.min(1, (raten.li || 0) / .6) : Math.min(1, (raten.el || 0) / 2.5), rb = 3 * k, sy = by + 2.3 * rb, kr = 11 * k, ky = by - 1.5 * k;
      LM.schatten(c, xN, gy + 1, 36 * k, 4 * k, .3);
      /* Fuß (Stahlteller Ø 30 cm) und Stange */
      c.fillStyle = PG.verlauf(c, xN - 13 * k, 0, xN + 13 * k, 0, ['#1f252c', '#59626e', '#c9d0d7', '#59626e', '#1f252c']); c.fillRect(xN - 13 * k, gy - 3 * k, 26 * k, 2.4 * k); c.beginPath(); c.ellipse(xN, gy - .6 * k, 13 * k, 1.6 * k, 0, 0, Math.PI); c.fill();
      c.fillStyle = PG.verlauf(c, 0, gy - 6 * k, 0, gy - 1 * k, ['#e2e8f0', '#8b95a1']); c.beginPath(); c.ellipse(xN, gy - 3 * k, 13 * k, 2.6 * k, 0, 0, 7); c.fill();
      PG.stab(c, xN - 1.1 * k, ky + kr - 1 * k, 2.2 * k, gy - 3.5 * k - ky - kr, PG.STAHL);
      if (gl > .02) LM.leuchten(c, xN, ky, (55 + 120 * gl) * k, led ? [226, 240, 255] : [255, 196, 120], .22 + .5 * gl);
      /* Schirmhalter (Galerie) mit Fassung */
      c.fillStyle = PG.verlauf(c, xN - 5 * k, 0, xN + 5 * k, 0, ['#4b5563', '#cbd5e1', '#64748b', '#1f2937']); L.rr(c, xN - 5 * k, ky + kr * .86, 10 * k, 3 * k, 1 * k); c.fill();
      c.fillStyle = PG.verlauf(c, xN - 2.4 * k, 0, xN + 2.4 * k, 0, ['#0b0f14', '#3a424d', '#05070a']); L.rr(c, xN - 2.4 * k, sy, 4.8 * k, ky + kr * .86 - sy, .8 * k); c.fill();
      /* Lampe */
      PG.stab(c, xN - rb * .45, by + 1.5 * rb, rb * .9, rb * .85, led ? PG.ALU : PG.MESSING); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(xN - rb * .45, by + rb * (1.6 + i * .24)); c.lineTo(xN + rb * .45, by + rb * (1.68 + i * .24)); c.stroke(); }
      if (led) { c.fillStyle = PG.verlauf(c, xN - rb, 0, xN + rb, 0, ['#aab2bb', '#ffffff', '#9fa8b2']); c.beginPath(); c.moveTo(xN - rb * .45, by + 1.5 * rb); c.lineTo(xN + rb * .45, by + 1.5 * rb); c.lineTo(xN + rb * .8, by + .3 * rb); c.lineTo(xN - rb * .8, by + .3 * rb); c.fill();
        c.fillStyle = gl > .05 ? '#ffffff' : '#e5e9ee'; c.beginPath(); c.moveTo(xN - rb * .8, by + .3 * rb); c.bezierCurveTo(xN - rb * 1.15, by - 1.3 * rb, xN + rb * 1.15, by - 1.3 * rb, xN + rb * .8, by + .3 * rb); c.fill(); c.strokeStyle = 'rgba(120,130,142,.6)'; c.lineWidth = .7; c.stroke(); }
      else { c.beginPath(); c.moveTo(xN - rb * .42, by + 1.5 * rb); c.quadraticCurveTo(xN - rb * .5, by + .75 * rb, xN - rb, by); c.arc(xN, by, rb, Math.PI, 0); c.quadraticCurveTo(xN + rb * .5, by + .75 * rb, xN + rb * .42, by + 1.5 * rb); c.closePath();
        c.fillStyle = gl > .05 ? `rgba(255,${Math.round(246 - 30 * gl)},${Math.round(225 - 90 * gl)},${.35 + .5 * gl})` : 'rgba(225,238,248,.55)'; c.fill(); c.strokeStyle = 'rgba(120,140,160,.8)'; c.lineWidth = .7; c.stroke();
        c.strokeStyle = gl > .05 ? `rgb(255,${Math.round(150 + 105 * gl)},${Math.round(60 + 170 * gl)})` : '#4b5563'; c.lineWidth = .9; c.beginPath(); c.moveTo(xN - rb * .4, by + rb * .2); c.lineTo(xN - rb * .4, by - rb * .15); for (let i = 1; i <= 6; i++) c.lineTo(xN - rb * .4 + i * rb * .8 / 6, by - rb * .15 + (i % 2 ? -1 : 1) * rb * .1); c.lineTo(xN + rb * .4, by + rb * .2); c.stroke();
        if (gl > .05) LM.leuchten(c, xN, by - rb * .15, (5 + 8 * gl) * k, [255, 244, 214], .9 * gl); }
      /* Kugelschirm aus Opalglas (Ø 25 cm): durchscheinend, leuchtet mit */
      const sg = c.createRadialGradient(xN - kr * .35, ky - kr * .4, kr * .1, xN, ky, kr); if (gl > .05) { sg.addColorStop(0, `rgba(255,250,235,${.3 + .3 * gl})`); sg.addColorStop(1, led ? `rgba(220,235,255,${.35 + .35 * gl})` : `rgba(255,214,150,${.35 + .35 * gl})`); } else { sg.addColorStop(0, 'rgba(255,255,255,.34)'); sg.addColorStop(1, 'rgba(200,212,224,.42)'); }
      c.fillStyle = sg; c.beginPath(); c.arc(xN, ky, kr, Math.PI * .62, Math.PI * 2.38); c.closePath(); c.fill(); c.strokeStyle = L.dunkel() ? 'rgba(220,230,240,.55)' : 'rgba(110,125,140,.6)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.6 * k; c.lineCap = 'round'; c.beginPath(); c.arc(xN, ky, kr * .8, Math.PI * 1.1, Math.PI * 1.4); c.stroke(); };
    // Wasserkocher aus gebürstetem Edelstahl mit Wasserstandsfenster, Griff, Ausguss, Deckel und Sockel
    const malKocher = G => { const { k, gy, xN } = G, kx = xN, ky = gy - 14 * k, hw = 44 * k, hh = 96 * k;
      LM.schatten(c, kx, gy + 1, 130 * k, 7 * k, .3); c.fillStyle = PG.verlauf(c, 0, ky, 0, gy, ['#3a424d', '#11161c']); L.rr(c, kx - 50 * k, ky + 2 * k, 100 * k, 12 * k, 5 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(kx - 46 * k, ky + 2.5 * k, 92 * k, 1.2 * k);
      c.fillStyle = T < 100 && raten.el > .2 ? '#f97316' : '#3f1d1d'; c.beginPath(); c.arc(kx + 36 * k, ky + 8 * k, 2.2 * k, 0, 7); c.fill(); if (T < 100 && raten.el > .2) LM.leuchten(c, kx + 36 * k, ky + 8 * k, 9 * k, [249, 115, 22], .6);
      /* Griff (hinter dem Körper angesetzt) */
      c.lineCap = 'round'; c.strokeStyle = '#0b0f14'; c.lineWidth = 11 * k; c.beginPath(); c.moveTo(kx + hw * .76, ky - hh * .86); c.bezierCurveTo(kx + hw * 1.7, ky - hh * .9, kx + hw * 1.6, ky - hh * .2, kx + hw * .93, ky - hh * .14); c.stroke(); c.strokeStyle = '#3a424d'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(kx + hw * .9, ky - hh * .87); c.bezierCurveTo(kx + hw * 1.62, ky - hh * .88, kx + hw * 1.54, ky - hh * .26, kx + hw * 1.0, ky - hh * .17); c.stroke();
      /* Ausguss */
      c.fillStyle = PG.verlauf(c, kx - hw * 1.3, 0, kx - hw * .8, 0, ['#8f98a2', '#e9edf1']); c.beginPath(); c.moveTo(kx - hw * .84, ky - hh * .72); c.lineTo(kx - hw * 1.26, ky - hh * .93); c.lineTo(kx - hw * 1.2, ky - hh * 1.0); c.lineTo(kx - hw * .78, ky - hh * .96); c.closePath(); c.fill(); c.strokeStyle = '#6b7581'; c.lineWidth = 1; c.stroke();
      const koerper = () => { c.beginPath(); c.moveTo(kx - hw + 5 * k, ky + 2 * k); c.quadraticCurveTo(kx - hw, ky + 2 * k, kx - hw, ky - 4 * k); c.lineTo(kx - hw * .8, ky - hh); c.lineTo(kx + hw * .8, ky - hh); c.lineTo(kx + hw, ky - 4 * k); c.quadraticCurveTo(kx + hw, ky + 2 * k, kx + hw - 5 * k, ky + 2 * k); c.closePath(); };
      koerper(); c.fillStyle = PG.verlauf(c, kx - hw, 0, kx + hw, 0, ['#6b7581', '#c9d0d7', '#fbfcfd', '#c2c9d1', '#9aa3ad', '#dfe4e9', '#8a939e', '#59626e']); c.fill();
      c.save(); koerper(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .6; c.beginPath(); for (let y = ky - hh; y < ky; y += 2.6 * k) { c.moveTo(kx - hw, y); c.lineTo(kx + hw, y); } c.stroke(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(kx - hw, ky - 9 * k, 2 * hw, 12 * k); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(kx - hw, ky - 10 * k, 2 * hw, 1); c.restore();
      koerper(); c.strokeStyle = '#4b5560'; c.lineWidth = 1.2; c.stroke();
      /* Deckel mit Knauf */
      c.fillStyle = PG.verlauf(c, 0, ky - hh - 9 * k, 0, ky - hh + 1, ['#3a424d', '#11161c']); c.beginPath(); c.moveTo(kx - hw * .82, ky - hh + 1); c.quadraticCurveTo(kx, ky - hh - 16 * k, kx + hw * .82, ky - hh + 1); c.closePath(); c.fill(); PG.kugel(c, kx, ky - hh - 10 * k, 5 * k, '#59626e', '#0b0f14');
      /* Wasserstandsfenster mit Skala: die Farbe des Wassers zeigt die Temperatur */
      const fw = 15 * k, wy0 = ky - hh * .84, wy1 = ky - 14 * k, fuell = wy0 + (wy1 - wy0) * .25, rot = (T - 20) / 80; c.fillStyle = '#0f172a'; L.rr(c, kx - fw / 2 - 1.5 * k, wy0 - 1.5 * k, fw + 3 * k, wy1 - wy0 + 3 * k, 5 * k); c.fill(); c.fillStyle = '#e6f3fb'; L.rr(c, kx - fw / 2, wy0, fw, wy1 - wy0, 4 * k); c.fill();
      c.save(); L.rr(c, kx - fw / 2, wy0, fw, wy1 - wy0, 4 * k); c.clip(); c.fillStyle = `rgb(${Math.round(56 + 180 * rot)},${Math.round(189 - 120 * rot)},${Math.round(248 - 200 * rot)})`; c.fillRect(kx - fw / 2, fuell + Math.sin(zeit * 4) * (T >= 100 ? 1.2 : .3) * k, fw, wy1 - fuell + 2);
      if (T > 60) for (let i = 0; i < 6; i++) { const t = (zeit * (T >= 100 ? 1.6 : .7) + i / 6) % 1; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(kx + Math.sin(i * 2 + t * 4) * fw * .3, wy1 - t * (wy1 - fuell), (1.2 + (i % 3) * .5) * k, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(kx - fw / 2 + 2 * k, wy0, 2.4 * k, wy1 - wy0); c.restore(); c.strokeStyle = 'rgba(15,23,42,.7)'; c.lineWidth = .8; for (let i = 1; i < 6; i++) { const y = wy1 - (wy1 - wy0) * i / 6; c.beginPath(); c.moveTo(kx + fw / 2 - (i % 2 ? 4 : 6.5) * k, y); c.lineTo(kx + fw / 2, y); c.stroke(); }
      if (T >= 95) for (let i = 0; i < 4; i++) { const t = (zeit * .7 + i / 4) % 1; qualm(kx - hw * 1.26 - t * 22 * k, ky - hh * .98 - t * 64 * k, (8 + t * 20) * k, .75 * (1 - t), '241,245,249'); }
      karte(c, kx + hw + 24 * k, ky - 62 * k, 74 * k, 34 * k, 8); c.fillStyle = T >= 100 ? '#dc2626' : L.farbe('text'); schrift(c, 15 * k, 800); c.textAlign = 'center'; mitte(c, zk(T, 0) + ' °C', kx + hw + 61 * k, ky - 45 * k); };
    // Elektromotor (Rippengehäuse, Klemmenkasten) auf einer Konsole, treibt einen Ventilator im Schutzkorb
    const malMotor = G => { const { k, gy, xN } = G, mx = xN - 30 * k, my = gy - 72 * k, fx = mx + 50 * k;
      LM.schatten(c, mx + 6 * k, gy + 1, 120 * k, 6 * k, .3); c.fillStyle = PG.verlauf(c, 0, gy - 8 * k, 0, gy, ['#4b5563', '#1f2937']); L.rr(c, mx - 40 * k, gy - 8 * k, 78 * k, 8 * k, 2 * k); c.fill();
      c.fillStyle = PG.verlauf(c, mx - 22 * k, 0, mx + 14 * k, 0, ['#39424d', '#6b7581', '#465160', '#252c35']); c.fillRect(mx - 22 * k, my + 30 * k, 36 * k, gy - 8 * k - my - 30 * k); c.fillStyle = '#39424d'; L.rr(c, mx - 38 * k, my + 26 * k, 66 * k, 6 * k, 2 * k); c.fill();
      PG.stab(c, mx + 20 * k, my - 3 * k, 26 * k, 6 * k, PG.STAHL, true); maschine(mx - 36 * k, my, 60 * k, 21 * k, BLAU, 'M');
      /* Ventilator: Schutzkorb hinten, drei Flügel (von der Seite gesehen verkürzt), Schutzkorb vorn */
      const korb = (vorn) => { c.strokeStyle = vorn ? 'rgba(203,213,225,.85)' : 'rgba(148,163,184,.55)'; c.lineWidth = 1.1; [1, .72, .44].forEach(f => { c.beginPath(); c.ellipse(fx + (vorn ? 5 : -3) * k, my, 15 * k * f, 54 * k * f, 0, vorn ? -Math.PI / 2 : Math.PI / 2, vorn ? Math.PI / 2 : Math.PI * 1.5); c.stroke(); }); if (vorn) { c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(fx + 5 * k, my); c.lineTo(fx + 5 * k + Math.cos(i * .42) * 15 * k, my + Math.sin(i * .42) * 54 * k); } c.stroke(); } };
      korb(false);
      for (let i = 0; i < 3; i++) { const a = rotor + i * Math.PI * 2 / 3, yy = Math.sin(a) * 44 * k, br = Math.abs(Math.cos(a)) * 9 * k + 2 * k, g = c.createLinearGradient(fx - br, 0, fx + br, 0); g.addColorStop(0, '#64748b'); g.addColorStop(.5, '#e2e8f0'); g.addColorStop(1, '#94a3b8'); c.fillStyle = g; c.globalAlpha = raten.be > 1.2 ? .7 : 1; c.beginPath(); c.ellipse(fx + 1 * k, my + yy * .56, br, Math.abs(yy) * .46 + 4 * k, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
      PG.kugel(c, fx + 1 * k, my, 7 * k, '#f8fafc', '#475569'); korb(true);
      if (raten.be > .05) { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const l = 26 * k, x = fx + 22 * k + ((zeit * 110 * k + i * 37 * k) % (95 * k)), y = my - 42 * k + i * 17 * k, g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, `rgba(255,255,255,${Math.min(.6, .2 + raten.be * .2)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } } };
    v.loop(dt0 => { const dt = dt0 * (zeitlupe ? .3 : 1), G = geo(), { W, H, k, gy, xW } = G, dk = L.dunkel(), txt = L.farbe('text'); schritt(dt, G); c.clearRect(0, 0, W, H);
      /* Labor-Look T4: gemeinsame Landschaft (hell = Tag, dunkel = Abenddämmerung – die Sonne steht dann tief statt am Nachthimmel); Wolken aus M.wolke */
      L.mal.landschaft(c, W, H, { horizont: gy / H, boden: 'wiese' });
      if (q !== 'sonne') { L.mal.wolke(c, W * .3 + Math.sin(zeit * .05) * 20, H * .2, k); L.mal.wolke(c, ((W * .7 + zeit * (q === 'wind' ? 2 + wind * 2.4 : 3) * k) % (W * 1.3)) - W * .15, H * .32, k * .78); }
      c.lineWidth = 1;
      for (let i = 0; i < 260; i++) { const x = (i * 97.3) % W, t = ((i * 53.7) % 100) / 100, y = gy + 3 + t * t * Math.max(1, H - gy - 6), l = (2 + t * 5 + i % 3) * k; c.strokeStyle = i % 2 ? 'rgba(20,60,10,.2)' : 'rgba(210,235,150,.16)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 5 - 2) * .25 * l, y - l); c.stroke(); }
      if (q === 'sonne') malSonne(G); else if (q === 'wasser') malStausee(G); else if (q === 'wind') malWind(G); else if (q === 'rad') malRad(G);
      if (w === 'solar') malSolar(G); else if (w === 'generator') (q === 'wind' ? malWindrad : malTurbine)(G); else malKessel(G);
      if (q === 'feuer') malFeuer(G);
      // Erdkabel vom Wandler zum Anschlusskasten, zweiadriges Kabel zum Nutzer
      const A = anschluss(G), wW = wegW(G), vorA = wW.P[wW.F.length], ziel = [n === 'motor' ? G.xN - 70 * k : n === 'kocher' ? G.xN - 40 * k : G.xN - 10 * k, gy - 8 * k];
      c.lineCap = 'round'; c.strokeStyle = '#111827'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(vorA[0] + 4 * k, A[1]); c.lineTo(A[0], A[1]); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = .7 * k; c.beginPath(); c.moveTo(vorA[0] + 4 * k, A[1] - .9 * k); c.lineTo(A[0], A[1] - .9 * k); c.stroke();
      if (n === 'motor') { c.strokeStyle = '#111827'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(ziel[0], ziel[1]); c.lineTo(ziel[0], gy - 84 * k); c.quadraticCurveTo(ziel[0], gy - 100 * k, ziel[0] + 14 * k, gy - 100 * k); c.lineTo(G.xN - 40 * k, gy - 100 * k); c.stroke(); }
      PG.kabel(c, A[0] + 8 * k, A[1] - 2 * k, ziel[0], ziel[1] - 1.5 * k, '#dc2626', { stecker: false, w1: -.1, w2: Math.PI + .1, hang: 2 * k, dick: 2.6 * k, schatten: false }); PG.kabel(c, A[0] + 8 * k, A[1] + 1.5 * k, ziel[0], ziel[1] + 1.5 * k, '#1f2937', { stecker: false, w1: .1, w2: Math.PI - .1, hang: 5 * k, dick: 2.6 * k });
      LM.schatten(c, A[0], gy + 1, 50 * k, 4 * k, .28); c.fillStyle = PG.verlauf(c, 0, A[1] - 14 * k, 0, gy, ['#aab3bd', '#6b7581', '#4b5560']); L.rr(c, A[0] - 17 * k, A[1] - 14 * k, 34 * k, 22 * k, 3 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(A[0] - 15 * k, A[1] - 14 * k, 30 * k, 1.2 * k); PG.buchse(c, A[0] - 7 * k, A[1] - 3 * k, 4.4 * k, '#dc2626'); PG.buchse(c, A[0] + 7 * k, A[1] - 3 * k, 4.4 * k, '#1f2937');
      if (n === 'gluehlampe' || n === 'led') malLampe(G, n === 'led'); else if (n === 'kocher') malKocher(G); else malMotor(G);
      // Energiekästchen
      if (zeigeK) { const wq = wegQ(G), ww = wegW(G); teile.forEach(p => { if (p.weg === 'q') { const [x, y] = amPfad(wq, p.d); kaestchen(c, x, y, p.f, k); } else { const [x, y, i] = amPfad(ww.P, p.d); kaestchen(c, x, y, ww.F[i] || 'el', k); } }); frei.forEach(p => kaestchen(c, p.x, p.y, p.f, k, L.clamp(1 - p.t / p.max, 0, 1) * (p.rein ? 1 : .95))); }
      // Kopfzeile: Kette und Wirkungsgrad
      const kt = G.kt, [e1, e2, e3] = etas(), Q = QUELLEN[q]; karte(c, 10, 10, W - 20, 58 * kt); c.fillStyle = txt; c.textAlign = 'left'; schrift(c, 15 * kt, 800);
      c.fillText(`${Q.name} ${Q.eta ? '(' + zk(e1 * 100, 0) + ' %)' : ''} → ${WANDLER[w].name} (${passt() ? zk(e2 * 100, 0) + ' %' : 'passt nicht!'}) → ${NUTZER[n].name} (${zk(e3 * 100, 0)} %)`, 22, 34 * kt);
      schrift(c, 13 * kt, 600); c.fillStyle = passt() ? txt : L.farbe('warn'); c.fillText(passt() ? `Wirkungsgrad der ganzen Kette: η = ${[e1, e2, e3].filter(x => x < 1).map(x => zk(x * 100, 0) + ' %').join(' · ')} ≈ ${zk(etaGes() * 100, 1)} %   ·   gezählt: ${zaehl.quelle >= 20 ? zk(zaehl.nutz / zaehl.quelle * 100, 1) + ' % (' + zaehl.nutz + ' von ' + zaehl.quelle + ' Kästchen)' : 'noch zu wenige Kästchen'}` : `${WANDLER[w].name.slice(2)} braucht ${FORMEN[WANDLER[w].ein][1]}, die Quelle liefert ${FORMEN[Q.aus][1]}. Die Energie wird nur zu Abwärme.`, 22, 56 * kt);
      // Legende der Energieformen
      const lx = W - 196 * kt, ly = 78 * kt; karte(c, lx - 4, ly, 186 * kt, 150 * kt); Object.keys(FORMEN).forEach((f, i) => { kaestchen(c, lx + 12 * kt, ly + 18 * kt + i * 22 * kt, f, kt * .85); c.fillStyle = txt; schrift(c, 12 * kt, 600); c.textAlign = 'left'; mitte(c, FORMEN[f][1], lx + 28 * kt, ly + 18 * kt + i * 22 * kt); });
      const qx = q === 'feuer' && w === 'kessel' ? xW - 120 * k : G.xQ, wx = q === 'feuer' && w === 'kessel' ? xW + 70 * k : xW;
      [[qx, Q.name], [wx, WANDLER[w].name], [G.xN, NUTZER[n].name]].forEach(([x, t]) => { L.mal.schild(c, t, x, H - 19 * kt, { al: 'center' }); }); /* Labor-Look: Schilder */
    });
    const M = L.mal, M_leuchten = (...a) => M.leuchten(c, ...a.slice(1));
    // --- Regler ---
    const staerkeBox = h('div');
    const staerkeNeu = () => { staerkeBox.innerHTML = ''; staerkeBox.append(q === 'wind' ? v.slider({ label: QUELLEN.wind.regler, min: 0, max: 12, step: 1, wert: wind, einheit: 'm/s', onInput: x => { wind = x; } }) : v.slider({ label: QUELLEN[q].regler, min: 0, max: 100, step: 5, wert: st * 100, einheit: '%', onInput: x => { st = x / 100; } })); };
    const wahlQ = v.wahl(Object.entries(QUELLEN).map(([id, o]) => [id, o.name]), q, x => { q = x; neueZaehler(); staerkeNeu(); }), wahlW = v.wahl(Object.entries(WANDLER).map(([id, o]) => [id, o.name]), w, x => { w = x; neueZaehler(); }), wahlN = v.wahl(Object.entries(NUTZER).map(([id, o]) => [id, o.name]), n, x => { n = x; neueZaehler(); });
    staerkeNeu();
    v.regler.append(v.titel('1. Energiequelle'), wahlQ, staerkeBox, v.titel('2. Energiewandler'), wahlW, v.titel('3. Energienutzer'), wahlN,
      v.titel('Anzeige'), schalter(v, [['🟦 Energiekästchen', () => zeigeK, x => { zeigeK = x; }], ['🐢 Zeitlupe', () => zeitlupe, x => { zeitlupe = x; }]]),
      v.knopf('↺ Zähler und Wasser zurücksetzen', () => { ketten = {}; neueZaehler(); T = 20; teile = []; frei = []; }),
      v.text('Jedes Kästchen ist eine gleich große Energieportion. Rote Th-Kästchen, die nach oben wegschweben, sind Abwärme: Sie erwärmen die Umgebung und sind für uns nicht mehr nutzbar.'));
    v.schritte([
      { text: 'Baue die Kette <b>Sonne → Solarzelle → Glühlampe</b>. Leuchtet die Lampe hell? Achte auf die Kästchen an der Lampe.', pruef: () => q === 'sonne' && w === 'solar' && n === 'gluehlampe' && zaehl.nEin >= 4 },
      { text: 'Tausche die Glühlampe gegen die <b>LED-Lampe</b>. Vergleiche: Wie viele Licht-Kästchen kommen heraus?', pruef: () => n === 'led' && zaehl.nutz >= 3 },
      { text: 'Baue <b>Radfahrer → Turbine + Generator → Wasserkocher</b>. Wann ist das Wasser 50 °C warm?', pruef: () => q === 'rad' && n === 'kocher' && T >= 50, tipp: 'Die Tretleistung auf 100 % stellen. Die meisten Kästchen gehen schon im Körper als Wärme verloren.' },
      { text: 'Baue <b>Holzfeuer → Dampfkessel → Elektromotor</b>. Verfolge ein Kästchen: Welche Energieformen durchläuft es?', pruef: () => q === 'feuer' && w === 'kessel' && n === 'motor' && zaehl.nutz >= 3 },
      { text: 'Finde die Kette mit dem <b>größten Wirkungsgrad</b>.', pruef: () => etaGes() >= .7 && zaehl.nEin >= 6 },
      { text: 'Probiere eine Kette, die nicht zusammenpasst, z. B. Sonne → Turbine. Was passiert mit der Energie?', pruef: () => falschGesehen }]);
    v.live = true;
    v.auswertung(() => { const [e1, e2, e3] = etas(), Q = QUELLEN[q], out = [];
      out.push(passt() ? sankey([...(Q.eta ? [{ name: Q.name.slice(Q.name.indexOf(' ') + 1), eta: e1, aus: Q.aus }] : []), { name: WANDLER[w].name.slice(WANDLER[w].name.indexOf(' ') + 1), eta: e2, aus: 'el' }, { name: NUTZER[n].name.slice(NUTZER[n].name.indexOf(' ') + 1), eta: e3, aus: NUTZER[n].aus }], Q.start || Q.aus)
        : v.text('Diese Kette passt nicht zusammen – es gibt kein Energieflussdiagramm.', ''));
      out.push(v.text(`${Q.info}. ${WANDLER[w].info}. ${NUTZER[n].name.slice(2)}: ${NUTZER[n].info}.`, ''));
      out.push(v.tabelle(['Kette', 'Kästchen aus der Quelle', 'beim Nutzer genutzt', 'η gemessen', 'η Richtwert'], Object.values(ketten).filter(K => K.quelle > 0).map(K => { const ok = QUELLEN[K.q].aus === WANDLER[K.w].ein, eg = ok ? (QUELLEN[K.q].eta || 1) * WANDLER[K.w].eta(K.q) * NUTZER[K.n].eta : 0;
        return [`${QUELLEN[K.q].name.slice(2)} → ${WANDLER[K.w].name.slice(2)} → ${NUTZER[K.n].name.slice(2)}`, K.quelle, K.nutz, zk(K.nutz / K.quelle * 100, 1) + ' %', ok ? zk(eg * 100, 1) + ' %' : 'passt nicht']; })));
      out.push(v.merke('Energieerhaltung:', 'Energie kann nicht erzeugt oder vernichtet werden – sie wird nur von einer Form in eine andere umgewandelt. In jeder Kette wird ein Teil zu Abwärme (thermische Energie der Umgebung), die man kaum noch nutzen kann.'),
        v.merke('Wirkungsgrad:', 'η = genutzte Energie : zugeführte Energie. Bei einer Kette werden die Wirkungsgrade multipliziert, z. B. 20 % · 30 % = 6 %.'));
      return out; });
    v.intern = { setze: o => { if (o.st !== undefined) st = o.st; if (o.wind !== undefined) wind = o.wind; if (o.q) { q = o.q; wahlQ.setze(q); } if (o.w) { w = o.w; wahlW.setze(w); } if (o.n) { n = o.n; wahlN.setze(n); } staerkeNeu(); neueZaehler(); },
      laufe: t => { const G = geo(); for (let i = 0; i < Math.round(t * 60); i++) schritt(1 / 60, G); }, eta: etaGes, zaehl: () => ({ ...zaehl }), T: () => T, passt };
  }
});

// =====================================================================
// 3) Kraft und Bewegung: Tauziehen (Kräfte addieren), Schieben mit Haft- und Gleitreibung, a = F / m
// Haftreibung: Kiste bleibt liegen, solange F ≤ μH · m · g. Gleitreibung: F_R = μG · m · g (entgegen der Bewegung).
// Reibungszahlen: Richtwerte für eine Holzkiste (Holz/Holz 0,5/0,3; Holz/Stein 0,7/0,3); Rollbrett ≈ Rollreibung.
// =====================================================================
const PERSONEN = [['kind', 'Kind', 100, 35, .8, '#f59e0b'], ['jugend', 'Jugendliche/r', 150, 50, .92, '#10b981'], ['erw', 'Erwachsene/r', 200, 75, 1, '#6366f1'], ['stark', 'Kraftpaket', 250, 95, 1.06, '#ef4444']];
const OBJEKTE = { kiste20: ['📦 Holzkiste 20 kg', 20, 'kiste', .6, .6], kiste50: ['📦 Holzkiste 50 kg', 50, 'kiste', .8, .8], kuehl: ['🧊 Kühlschrank 80 kg', 80, 'kuehl', .7, 1.8], stapel: ['📦 Kistenstapel 120 kg', 120, 'stapel', .8, 1.6] };
const STRECKE = 8, LAUF_MAX = 3; /* Messstrecke des Wagens in m; schneller als 3 m/s kann die schiebende Person nicht mitlaufen */
const BOEDEN = { holz: ['Holzboden', .5, .3], stein: ['Steinboden', .7, .3], eis: ['Eis', .1, .05], rollen: ['auf Rollbrett', .02, .02] };
const tacho = (c, x, y, r, v, max, kt) => { karte(c, x - r - 10, y - r - 10, 2 * r + 20, 2 * r + 4 + 26 * kt, r); c.lineWidth = 2; c.strokeStyle = L.farbe('text');
  for (let i = 0; i <= max; i += 5) { const a = Math.PI * .8 + i / max * Math.PI * 1.4, l = i % 10 ? 6 : 11; c.beginPath(); c.moveTo(x + Math.cos(a) * (r - l), y + Math.sin(a) * (r - l)); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke();
    if (!(i % (max > 40 ? 20 : 10))) { c.fillStyle = L.farbe('text'); schrift(c, 10 * kt, 600); c.textAlign = 'center'; mitte(c, i, x + Math.cos(a) * (r - 22 * kt), y + Math.sin(a) * (r - 22 * kt)); } }
  const a = Math.PI * .8 + Math.min(1.02, v * 3.6 / max) * Math.PI * 1.4; c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)); c.stroke(); c.fillStyle = '#334155'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
  c.fillStyle = L.farbe('text'); schrift(c, 10 * kt, 600); c.textAlign = 'center'; c.fillText('km/h', x, y + r * .45); schrift(c, 13 * kt, 800); c.fillText(`${z(v, 2)} m/s`, x, y + r + 16 * kt); };
const kiste = (c, x0, y0, b, hh, txt, kt) => { const g = c.createLinearGradient(x0, 0, x0 + b, 0); g.addColorStop(0, '#b7793f'); g.addColorStop(.5, '#d9a86c'); g.addColorStop(1, '#a8743f'); c.fillStyle = g; c.fillRect(x0, y0, b, hh);
  c.strokeStyle = 'rgba(90,55,20,.55)'; c.lineWidth = 1.5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x0, y0 + hh * i / 4); c.lineTo(x0 + b, y0 + hh * i / 4); c.stroke(); } c.strokeStyle = '#7c4a1e'; c.lineWidth = Math.max(3, b * .07); c.strokeRect(x0 + c.lineWidth / 2, y0 + c.lineWidth / 2, b - c.lineWidth, hh - c.lineWidth); c.beginPath(); c.moveTo(x0 + 4, y0 + 4); c.lineTo(x0 + b - 4, y0 + hh - 4); c.stroke();
  if (txt) { c.fillStyle = 'rgba(255,255,255,.85)'; schrift(c, Math.min(15 * kt, b * .2), 800); c.textAlign = 'center'; const tw = c.measureText(txt).width + 10; L.rr(c, x0 + b / 2 - tw / 2, y0 + hh / 2 - 11 * kt, tw, 22 * kt, 5); c.fill(); c.fillStyle = '#3f2a1d'; mitte(c, txt, x0 + b / 2, y0 + hh / 2); } };
L.versuch({ id: 'kraftbewegung', fach: 'physik', bereich: 'Mechanik', icon: '🪢', titel: 'Kraft und Bewegung: Tauziehen, Reibung, Beschleunigung', jg: '7–9',
  kurz: 'Tauziehen: Kräfte addieren und Gleichgewicht finden. Kisten und einen Kühlschrank schieben: Haft- und Gleitreibung auf Holz, Stein, Eis oder Rollbrett. Wagen beschleunigen: a = F / m mit Tacho und v-t-Diagramm. Kraftpfeile maßstäblich mit Summenpfeil.',
  start(v) {
    const C = v.canvas(), c = C.ctx, g = 9.81;
    let modus = 'tau', zeit = 0, zeigeGN = false;
    // Tauziehen
    const team = { L: ['kind', 'jugend'], R: ['erw'] }; let tx = 0, tv = 0, tLos = false, tSieger = '', gleichOk = false, tGestartet = [];
    // Schieben
    let obj = 'kiste50', boden = 'holz', F = 0, xk = 0, vk = 0, ak = 0, FR = 0, px = -.6, kontakt = true, losbrech = [], schrittPh = 0, warRuhe = true;
    // Beschleunigen
    let Fb = 80, lasten = 1, xb = 0, vb = 0, tb = 0, laeuft = false, laeufe = [], kurve = [];
    const mb = () => 20 + 20 * lasten;
    const summe = s => team[s].reduce((a, id) => a + PERSONEN.find(p => p[0] === id)[2], 0), masseT = () => [...team.L, ...team.R].reduce((a, id) => a + PERSONEN.find(p => p[0] === id)[3], 0) + 5;
    const O = () => OBJEKTE[obj], B = () => BOEDEN[boden];
    const tauSchritt = dt => { if (!tLos || tSieger) return; const Fr = summe('R') - summe('L'); tv += Fr / masseT() * dt; tx += tv * dt; if (Math.abs(tx) >= 2) { tx = Math.sign(tx) * 2; tv = 0; tSieger = tx > 0 ? 'rechts' : 'links'; } if (Fr === 0 && team.L.length && team.R.length && zeit > .5) gleichOk = true; };
    const reibSchritt = dt => { const m = O()[1], FG = m * g, [, mh, mg] = B(); const ziel = xk - O()[3] / 2 - .02;
      if (F > 0) { if (px < ziel - .01) { px = Math.min(ziel, px + Math.min(LAUF_MAX + .3, Math.max(vk, 0) + 1.8) * dt); schrittPh += dt * 9; } else { px = ziel; } } kontakt = F > 0 && px >= ziel - .011 && vk < LAUF_MAX;
      const Fs = kontakt ? F : 0;
      if (vk === 0) { if (Fs <= mh * FG + 1e-9) { FR = -Fs; ak = 0; warRuhe = true; } else { FR = -mg * FG; ak = (Fs + FR) / m; vk = ak * dt; if (warRuhe) { losbrech.push({ obj, boden, F: Fs, theo: mh * FG }); warRuhe = false; v.aktualisiere(); } } }
      else { FR = -Math.sign(vk) * mg * FG; ak = (Fs + FR) / m; const vn = vk + ak * dt; if (vn <= 0) { vk = 0; ak = 0; FR = -Math.min(Fs, mh * FG); } else vk = vn; }
      xk += vk * dt; if (kontakt) px = xk - O()[3] / 2 - .02; if (vk > 0 && kontakt) schrittPh += vk * dt * 6; };
    const beschlSchritt = dt => { if (!laeuft) return; const a = Fb / mb(); xb += vb * dt + .5 * a * dt * dt; vb += a * dt; tb += dt; /* gleichmäßig beschleunigt: Weg exakt integriert */ if (kurve.length === 0 || tb - kurve.at(-1)[0] >= .05) kurve.push([tb, vb]);
      if (xb >= STRECKE) { xb = STRECKE; laeuft = false; tb = Math.sqrt(2 * STRECKE / a); vb = a * tb; /* genaue Werte an der Ziellinie */ kurve.push([tb, vb]); laeufe.push({ F: Fb, m: mb(), t: tb, v: vb, a: vb / tb, kurve: kurve.slice() }); if (laeufe.length > 6) laeufe.shift(); vb = 0; v.aktualisiere(); } };
    v.zeiger(C.cv, { down: p => { if (modus !== 'tau') return; const G = geoT(); ['L', 'R'].forEach(s => team[s].forEach((id, i) => { const x = G.X(platz(s, i)); if (Math.abs(p.x - x) < .4 * G.s && p.y > G.gy - 1.9 * G.s && p.y < G.gy) { team[s].splice(i, 1); tLos = false; tx = 0; tv = 0; tSieger = ''; v.aktualisiere(); } })); } });
    const platz = (s, i) => tx + (s === 'L' ? -1 : 1) * (1.15 + i * .95);
    const geoT = () => { const W = C.w, H = C.h, s = Math.min(W / 10.2, H / 4.6), gy = H * .66; return { W, H, s, gy, X: x => W / 2 + x * s }; };
    // Kraftpfeile: Maßstab in N pro cm (1 cm ≙ 40 px bei normaler Größe)
    const massstab = (G, Npcm, x, y, kt) => { const l = 40 * kt; c.fillStyle = L.farbe('text'); c.fillRect(x, y, l, 4); c.fillRect(x, y - 4, 2, 12); c.fillRect(x + l - 2, y - 4, 2, 12); schrift(c, 12 * kt, 700); c.textAlign = 'left'; c.fillText(`Maßstab: 1 cm ≙ ${Npcm} N`, x + l + 8, y + 6); };
    const etikett = (t, x, y, farbe, kt) => { L.mal.schild(c, t, x, y, { al: 'center', farbe, px: Math.max(13, 14 * kt) }); }; /* Labor-Look: Schild mit Rand in Kraftfarbe */
    const KF = f => L.mal.hd(f, L.mal.mischen(f, '#fff', .22)); /* Kraftfarben (M.KRAFT), im dunklen Design eine Stufe heller */
    const kraftPfeil = (x, y, F, pxN, farbe, text, kt, unten) => { if (Math.abs(F) < .5) return; pfeil(c, x, y, F * pxN, 0, farbe, 5 * kt, 16 * kt); etikett(text, x + F * pxN / 2, y + (unten ? 22 : -20) * kt, farbe, kt); };
    const pfeilSenk = (x, y, F, pxN, farbe, text, kt, dx) => { if (Math.abs(F) < .5) return; pfeil(c, x, y, 0, F * pxN, farbe, 5 * kt, 16 * kt); etikett(text, x + dx * kt, y + F * pxN * .75, farbe, kt); };
    /* Labor-Look T4: Tauziehen auf der gemeinsamen Wiesen-Landschaft; Schieben/Beschleunigen mit gemeinsamem Himmel und dem fachlich nötigen Bodenbelag (Holz, Stein, Eis, Fahrbahn) */
    const himmelBoden = (W, H, gy, farbeBoden, versatz, sx) => { if (versatz === 'land') { L.mal.landschaft(c, W, H, { horizont: gy / H, boden: 'wiese' }); return; }
      L.mal.himmel(c, 0, 0, W, gy);
      const PG = L.pg, bg = c.createLinearGradient(0, gy, 0, H); bg.addColorStop(0, PG.ton(farbeBoden, .1)); bg.addColorStop(.3, farbeBoden); bg.addColorStop(1, PG.ton(farbeBoden, -.22)); c.fillStyle = bg; c.fillRect(0, gy, W, H - gy); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, gy, W, 2);
      const sg = c.createLinearGradient(0, gy, 0, gy + 18); sg.addColorStop(0, 'rgba(0,0,0,.1)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fillRect(0, gy + 2, W, 18); };
    v.loop(dt => { zeit += dt; const W = C.w, H = C.h, kt = skal(C), txt = L.farbe('text'); c.clearRect(0, 0, W, H);
      if (modus === 'tau') { tauSchritt(dt); const G = geoT(), { s, gy, X } = G; himmelBoden(W, H, gy, L.dunkel() ? '#3f3a2a' : '#e9d8a6', 'land');
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(120,90,40,.25)'; c.fillRect((i * 97 + 13) % W, gy + 8 + (i * 53) % (H - gy - 10), 3, 2); }
        c.fillStyle = '#fff'; c.fillRect(X(0) - 2, gy - 2, 4, 40 * kt); [-2, 2].forEach(x => { c.fillStyle = '#dc2626'; c.fillRect(X(x) - 2, gy - 2, 4, 28 * kt); }); schrift(c, 11 * kt, 700); c.fillStyle = txt; c.textAlign = 'center'; c.fillText('Mitte', X(0), gy + 52 * kt); c.fillText('Ziel', X(-2), gy + 40 * kt); c.fillText('Ziel', X(2), gy + 40 * kt);
        // Personen (lehnen sich zurück), Hände am Seil
        const haende = [], leute = [], Fr = summe('R') - summe('L');
        ['L', 'R'].forEach(sd => team[sd].forEach((id, i) => { const P = PERSONEN.find(p => p[0] === id), gr = P[4], dir = sd === 'L' ? 1 : -1, x = platz(sd, i), lean = 20 * RAD + P[2] / 250 * 9 * RAD, sw = Math.sin(zeit * 3 + i) * .012;
          const hip = [-.1, -.8], pose = { hip, sh: [hip[0] - Math.sin(lean) * .55 + sw, hip[1] - Math.cos(lean) * .55], fuss: [[-.5, 0], [.34, 0]], hand: [] };
          const h1 = erreichbar(pose, [.5, -.95 / gr], .55); pose.hand = [h1, [h1[0] - .19, h1[1] + .004]];
          leute.push({ sd, i, P, gr, dir, x, pose }); pose.hand.forEach(hd => haende.push([X(x) + dir * hd[0] * s * gr, gy + hd[1] * s * gr])); }));
        // Seil durch alle Hände (zuerst gezeichnet: die Fäuste der Personen umschließen es)
        const sy = gy - .95 * s; haende.push([X(tx), sy]); haende.sort((a, b) => a[0] - b[0]); const ende = [[haende.length ? haende[0][0] - .5 * s : X(tx) - 3 * s, haende.length ? haende[0][1] + .25 * s : sy], ...haende, [haende.length ? haende.at(-1)[0] + .5 * s : X(tx) + 3 * s, haende.length ? haende.at(-1)[1] + .25 * s : sy]];
        c.strokeStyle = '#a16207'; c.lineWidth = .05 * s; c.lineCap = 'round'; c.beginPath(); ende.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = 'rgba(254,243,199,.6)'; c.lineWidth = .015 * s; c.setLineDash([4, 5]); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(X(tx), sy); c.lineTo(X(tx) - 9 * kt, sy + 34 * kt); c.lineTo(X(tx) + 9 * kt, sy + 34 * kt); c.closePath(); c.fill();
        leute.forEach(({ sd, i, P, gr, dir, x, pose }) => { const nr = (i + (sd === 'L' ? 0 : 2)) % 4, typ = TYPEN[P[0]];
          L.mal.schatten(c, X(x) - dir * .08 * s, gy + 3, 1.25 * s * gr, 6, .3);
          c.save(); c.translate(X(x), gy); c.scale(dir * s * gr, s * gr); figur(c, pose, { hemd: sd === 'L' ? '#2563eb' : '#dc2626', hose: ['#334155', '#1e3a5f', '#44403c', '#3b3f52'][nr], haut: ['hell', 'braun', 'mittel', 'dunkel'][nr], haar: ['dunkelbraun', 'schwarz', 'hellbraun', 'schwarz'][nr], o: Object.assign({ handV: 'faust', handH: 'faust', mund: tLos && !tSieger ? 'neutral' : 'laecheln' }, typ) }); c.restore();
          const ly = gy - (1.72 * gr + .16) * s; L.mal.schild(c, P[2] + ' N', X(x), ly, { al: 'center', farbe: sd === 'L' ? '#2563eb' : '#dc2626' }); });
        // Kraftpfeile: aneinandergehängt (Vektoraddition), Summenpfeil
        const pxN = 40 * kt / 100, ay = gy - 2.25 * s; let xl = X(tx), xr = X(tx);
        team.L.forEach(id => { const f = PERSONEN.find(p => p[0] === id)[2]; pfeil(c, xl, ay, -f * pxN, 0, '#2563eb', 6 * kt, 15 * kt); c.fillStyle = '#2563eb'; c.fillRect(xl - 1, ay - 8 * kt, 2, 16 * kt); schrift(c, 11 * kt, 700); c.textAlign = 'center'; c.fillText(f + ' N', xl - f * pxN / 2, ay - 10 * kt); xl -= f * pxN; });
        team.R.forEach(id => { const f = PERSONEN.find(p => p[0] === id)[2]; pfeil(c, xr, ay, f * pxN, 0, '#dc2626', 6 * kt, 15 * kt); c.fillStyle = '#dc2626'; c.fillRect(xr - 1, ay - 8 * kt, 2, 16 * kt); schrift(c, 11 * kt, 700); c.textAlign = 'center'; c.fillText(f + ' N', xr + f * pxN / 2, ay - 10 * kt); xr += f * pxN; });
        const sy2 = gy + 78 * kt; karte(c, W / 2 - 230 * kt, sy2 - 26 * kt, 460 * kt, 64 * kt);
        if (Fr) kraftPfeil(X(tx), sy2, Fr, pxN, KF('#7c3aed'), `Resultierende ${Math.abs(Fr)} N nach ${Fr > 0 ? 'rechts' : 'links'}`, kt, true); else { c.fillStyle = '#16a34a'; schrift(c, 15 * kt, 800); c.textAlign = 'center'; mitte(c, team.L.length || team.R.length ? '⚖ Kräftegleichgewicht: Resultierende 0 N' : 'Füge Personen hinzu', W / 2, sy2 + 6 * kt); }
        karte(c, 10, 10, 330 * kt, 96 * kt); c.fillStyle = txt; c.textAlign = 'left'; schrift(c, 14 * kt, 700);
        c.fillText(`Links: ${team.L.map(id => PERSONEN.find(p => p[0] === id)[2]).join(' + ') || '0'} = ${summe('L')} N`, 22, 34 * kt); c.fillText(`Rechts: ${team.R.map(id => PERSONEN.find(p => p[0] === id)[2]).join(' + ') || '0'} = ${summe('R')} N`, 22, 56 * kt);
        schrift(c, 13 * kt, 600); c.fillText(tSieger ? `Team ${tSieger} gewinnt!` : tLos ? (Fr ? `Das Seil wird schneller: v = ${z(Math.abs(tv), 2)} m/s` : 'Nichts bewegt sich – Gleichgewicht.') : 'Tippe auf „Los!“', 22, 80 * kt);
        massstab(G, 100, W - 250 * kt, 26 * kt, kt);
      }
      else if (modus === 'reib') { reibSchritt(dt); const W2 = W, s = Math.min(W / 8, H / 4.4), gy = H * .66, mx = W * .55, X = x => mx + (x - xk) * s, [name, m, art, b, hh] = O(), FG = m * g, [bn, mh, mg] = B();
        const bf = { holz: '#c08a4f', stein: '#a8a29e', eis: '#5fb3d6', rollen: '#c08a4f' }[boden]; himmelBoden(W2, H, gy, bf);
        const off = (xk * s) % (s * .6); c.strokeStyle = boden === 'eis' ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.18)'; c.lineWidth = 1.5; for (let x = -off; x < W; x += s * .6) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x - 30, H); c.stroke(); }
        for (let m2 = Math.floor(xk - 6); m2 <= xk + 6; m2++) { c.fillStyle = txt; c.fillRect(X(m2) - 1, gy + 2, 2, 10); schrift(c, 10 * kt, 600); c.textAlign = 'center'; c.fillText(m2 + ' m', X(m2), gy + 24); }
        const x0 = X(xk) - b * s / 2, top = gy - hh * s;
        if (boden === 'rollen') { c.fillStyle = '#334155'; c.fillRect(x0 - 6, gy - .12 * s, b * s + 12, .05 * s); [x0 + 8, x0 + b * s - 8].forEach(wx => { c.save(); c.translate(wx, gy - .045 * s); c.rotate(xk / .045); c.fillStyle = '#111827'; c.beginPath(); c.arc(0, 0, .045 * s, 0, 7); c.fill(); c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.beginPath(); c.moveTo(-.03 * s, 0); c.lineTo(.03 * s, 0); c.stroke(); c.restore(); }); }
        const yb = boden === 'rollen' ? gy - .12 * s : gy;
        L.mal.schatten(c, X(xk), gy + 2, b * s * 1.2, 6, .3);
        if (art === 'kuehl') { const kg = c.createLinearGradient(x0, 0, x0 + b * s, 0); kg.addColorStop(0, '#e2e8f0'); kg.addColorStop(.5, '#ffffff'); kg.addColorStop(1, '#cbd5e1'); c.fillStyle = kg; L.rr(c, x0, yb - hh * s, b * s, hh * s - .03 * s, 8); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(x0, yb - hh * s * .62); c.lineTo(x0 + b * s, yb - hh * s * .62); c.stroke(); c.fillStyle = '#64748b'; c.fillRect(x0 + b * s * .82, yb - hh * s * .9, 5, hh * s * .2); c.fillRect(x0 + b * s * .82, yb - hh * s * .55, 5, hh * s * .2); c.fillStyle = '#334155'; [x0 + 6, x0 + b * s - 16].forEach(fx => c.fillRect(fx, yb - .03 * s, 10, .03 * s)); c.fillStyle = '#334155'; schrift(c, 13 * kt, 800); c.textAlign = 'center'; c.fillText('80 kg', x0 + b * s / 2, yb - hh * s * .3); }
        else if (art === 'stapel') { kiste(c, x0, yb - .8 * s, b * s, .8 * s, '60 kg', kt); kiste(c, x0 + .05 * s, yb - 1.6 * s, b * s - .1 * s, .8 * s, '60 kg', kt); }
        else kiste(c, x0, yb - hh * s, b * s, hh * s, m + ' kg', kt);
        // Person schiebt (lehnt sich je nach Kraft nach vorn)
        const handH = Math.min(1.05, hh * .9) + (boden === 'rollen' ? .12 : 0), hipH = kontakt ? L.clamp(handH + .1, .66, .9) : .9, noetig = Math.acos(L.clamp((handH + .47 - hipH) / .458, -1, 1));
        const lean = kontakt ? Math.min(75 * RAD, Math.max(L.clamp(F / 700, 0, 1) * 38 * RAD, noetig)) : 6 * RAD, shY = -hipH - .55 * Math.cos(lean), xp = X(px) / s;
        /* Hüfte so weit hinter die Kiste setzen, dass der vordere Arm die Kistenwand gerade erreicht */
        const SV0 = schultern({ hip: [0, -hipH], sh: [Math.sin(lean) * .55, shY] })[1], dyA = -handH - SV0[1], hipX = kontakt ? -Math.sqrt(Math.max(.02, .5 * .5 - dyA * dyA)) - SV0[0] - .03 : -.35 - .55 * Math.sin(lean), shX = hipX + .55 * Math.sin(lean), ph = schrittPh, lauf = (kontakt && vk > .05) || (F > 0 && !kontakt && px < xk - b / 2 - .05), sch = lauf ? .22 : 0;
        const fh = [hipX - .3 - .35 * Math.sin(lean) + sch * Math.sin(ph), lauf ? -Math.max(0, Math.cos(ph)) * .07 : 0], fv = [Math.min(-.16, hipX + .12 - sch * Math.sin(ph)), lauf ? -Math.max(0, -Math.cos(ph)) * .07 : 0];
        const hand = kontakt ? [[-.035, -handH - .07], [-.035, -handH + .06]] : [[hipX + .1 - .2 * Math.sin(ph), -.82], [hipX - .02 + .2 * Math.sin(ph), -.82]];
        L.mal.schatten(c, (xp + hipX - .1) * s, gy + 3, 1.1 * s, 6, .28);
        c.save(); c.translate(xp * s, gy); c.scale(s, s); figur(c, { hip: [hipX, -hipH], sh: [shX, shY], fuss: [fh, fv], hand }, { hemd: '#0891b2', hose: '#1e293b', haut: 'mittel', haar: 'dunkelbraun', o: Object.assign({ haare: 'seite', kleidung: 'pulli', aermel: 'gekrempelt', mund: kontakt && F > 300 ? 'neutral' : 'laecheln' }, kontakt ? { handWV: -1.25, handWH: -1.25 } : {}) }); c.restore();
        // Kräfte
        const Npcm = m <= 50 ? 100 : 200, pxN = 40 * kt / Npcm, Fs = kontakt ? F : 0, Fres = Fs + FR;
        /* Angriffspunkte: Schubkraft dort, wo die Hände drücken; Reibungskraft an der Unterseite (Berührfläche zum Boden) */
        if (Fs > .5) { c.fillStyle = KF(L.mal.KRAFT.zug); c.beginPath(); c.arc(x0, gy - handH * s, 4 * kt, 0, 7); c.fill(); }
        kraftPfeil(x0, gy - handH * s, Fs, pxN, KF(L.mal.KRAFT.zug), `Schubkraft ${zk(Fs, 0)} N`, kt);
        if (Math.abs(FR) > .5) { c.fillStyle = KF(L.mal.KRAFT.reibung); c.beginPath(); c.arc(X(xk), yb - 3 * kt, 4 * kt, 0, 7); c.fill(); }
        kraftPfeil(X(xk), yb - 3 * kt, FR, pxN, KF(L.mal.KRAFT.reibung), `${vk > 0 ? 'Gleit' : 'Haft'}reibung ${zk(Math.abs(FR), 0)} N`, kt, true);
        if (Math.abs(Fres) > .5) kraftPfeil(X(xk), top - 34 * kt, Fres, pxN, KF('#7c3aed'), `Resultierende ${zk(Math.abs(Fres), 0)} N${Fres < 0 ? ' (bremst)' : ''}`, kt); else if (F > 0) etikett('Resultierende 0 N', X(xk) + 40 * kt, top - 40 * kt, '#16a34a', kt);
        if (zeigeGN) { pfeilSenk(X(xk) + b * s * .25, yb - hh * s / 2, FG, pxN, KF(L.mal.KRAFT.gewicht), `Gewichtskraft ${zk(FG, 0)} N`, kt, 75); pfeilSenk(X(xk) - b * s * .25, yb, -FG, pxN, KF(L.mal.KRAFT.normal), `Normalkraft ${zk(FG, 0)} N`, kt, -70); }
        karte(c, 10, 10, 340 * kt, 118 * kt); c.fillStyle = txt; c.textAlign = 'left'; schrift(c, 14 * kt, 700); c.fillText(`${name.slice(name.indexOf(' ') + 1)} · ${bn}`, 22, 34 * kt); schrift(c, 13 * kt, 600);
        c.fillText(`Gewichtskraft F_G = m · g = ${zk(FG, 0)} N`, 22, 56 * kt); c.fillText(`Reibungszahlen: μH = ${z(mh, 2)}, μG = ${z(mg, 2)}`, 22, 76 * kt); c.fillText(vk >= LAUF_MAX - .02 && !kontakt && F > 0 ? 'Zu schnell – die Person kommt nicht mehr hinterher!' : vk > 0 ? `Der Gegenstand gleitet: a = ${z(ak, 2)} m/s²` : F > 0 ? 'Der Gegenstand haftet noch.' : 'Stelle eine Schubkraft ein.', 22, 98 * kt); c.fillText(`Weg: ${z(xk, 2)} m`, 22, 118 * kt);
        tacho(c, W - 90 * kt, 92 * kt, 62 * kt, vk, 20, kt); massstab(null, Npcm, W * .3, H - 24 * kt, kt);
      }
      else { beschlSchritt(dt); const s = (W - 60 * kt) / (STRECKE + 2.6), gy = H * .5, X = x => 20 * kt + (x + 1.3) * s, txt2 = txt;
        himmelBoden(W, H, gy, L.dunkel() ? '#374151' : '#cbd5e1');
        /* Fahrbahn: Schiene mit Metallglanz auf Schwellen */
        const fx0 = X(-1.3), fx1 = X(STRECKE + .2), sg = c.createLinearGradient(0, gy, 0, gy + 7); sg.addColorStop(0, '#e2e8f0'); sg.addColorStop(.35, '#94a3b8'); sg.addColorStop(1, '#475569');
        c.fillStyle = L.dunkel() ? '#1f2937' : '#64748b'; for (let x = fx0 + 6; x < fx1; x += s * .5) c.fillRect(x, gy + 6, s * .16, 5); c.fillStyle = sg; c.fillRect(fx0, gy, fx1 - fx0, 7);
        for (let i = 0; i <= STRECKE; i++) { c.fillStyle = txt2; c.fillRect(X(i) - 1, gy + 12, 2, i % 2 ? 6 : 11); if (!(i % 2)) { schrift(c, 11 * kt, 600); c.textAlign = 'center'; c.fillText(i + ' m', X(i), gy + 26 * kt + 8); } }
        const rr = .095 * s, wl = 1.1, x0 = X(xb - wl), wy = gy - 2 * rr + 2, ph = .085 * s, syy = wy - ph / 2;
        // Seilwinde mit Elektromotor am Ende der Bahn (die Seiltrommel zieht das Seil waagerecht ein), davor der Prellbock
        const wx = X(STRECKE + .52), tr = .16 * s, ty0 = syy + tr;
        L.mal.schatten(c, wx + .15 * s, gy + 4, 1.5 * s, 6, .3);
        c.fillStyle = '#1f2937'; L.rr(c, wx - .3 * s, gy - .09 * s, 1.08 * s, .09 * s, 3); c.fill(); /* Grundplatte */
        const mg = c.createLinearGradient(0, ty0 - .24 * s, 0, ty0 + .24 * s); mg.addColorStop(0, '#60a5fa'); mg.addColorStop(.35, '#2563eb'); mg.addColorStop(1, '#1e3a8a'); c.fillStyle = mg; L.rr(c, wx + .12 * s, ty0 - .24 * s, .56 * s, .48 * s, .07 * s); c.fill(); /* Motorgehäuse */
        c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(wx + .2 * s + i * .065 * s, ty0 - .22 * s); c.lineTo(wx + .2 * s + i * .065 * s, ty0 + .22 * s); c.stroke(); }
        c.fillStyle = '#1e3a8a'; L.rr(c, wx + .64 * s, ty0 - .17 * s, .09 * s, .34 * s, 3); c.fill(); c.fillStyle = '#334155'; c.fillRect(wx + .2 * s, ty0 + .24 * s, .08 * s, gy - .09 * s - ty0 - .24 * s); c.fillRect(wx + .52 * s, ty0 + .24 * s, .08 * s, gy - .09 * s - ty0 - .24 * s);
        c.fillStyle = '#fff'; schrift(c, 10 * kt, 800); c.textAlign = 'center'; mitte(c, 'M', wx + .56 * s, ty0 - .13 * s);
        c.fillStyle = '#475569'; c.beginPath(); c.moveTo(wx - .22 * s, gy - .09 * s); c.lineTo(wx - .1 * s, ty0 - .06 * s); c.lineTo(wx + .1 * s, ty0 - .06 * s); c.lineTo(wx + .22 * s, gy - .09 * s); c.closePath(); c.fill(); /* Lagerbock */
        kugel(c, wx, ty0, tr + 3 * kt, '#e2e8f0', '#64748b'); c.fillStyle = '#92400e'; c.beginPath(); c.arc(wx, ty0, tr, 0, 7); c.fill(); c.strokeStyle = 'rgba(254,243,199,.35)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(wx, ty0, tr * i / 4, 0, 7); c.stroke(); }
        c.save(); c.translate(wx, ty0); c.rotate(xb / .16); kugel(c, 0, 0, tr * .42, '#f1f5f9', '#64748b'); c.fillStyle = '#334155'; for (let i = 0; i < 3; i++) { const w = i * Math.PI * 2 / 3; c.beginPath(); c.arc(Math.cos(w) * tr * .24, Math.sin(w) * tr * .24, 2 * kt, 0, 7); c.fill(); } c.restore();
        const bx = X(STRECKE) + .05 * s; c.fillStyle = '#334155'; c.fillRect(bx + 4, gy - .3 * s, 7, .3 * s); c.fillStyle = '#facc15'; L.rr(c, bx, gy - .34 * s, 9, .22 * s, 3); c.fill(); c.fillStyle = '#111827'; for (let i = 0; i < 3; i++) c.fillRect(bx, gy - .31 * s + i * .07 * s, 9, .025 * s);
        // Wagen mit Lasten: Ladefläche mit Bordkante, Räder mit Reifen, Felge und Nabe
        L.mal.schatten(c, x0 + wl * s / 2, gy + 3, wl * s * 1.1, 5, .28);
        for (let i = 0; i < lasten; i++) kiste(c, x0 + .1 * s + (i % 2) * .46 * s, wy - ph - (Math.floor(i / 2) + 1) * .4 * s, .44 * s, .4 * s, '20 kg', kt * .8);
        const pg = c.createLinearGradient(0, wy - ph, 0, wy); pg.addColorStop(0, '#cbd5e1'); pg.addColorStop(.4, '#94a3b8'); pg.addColorStop(1, '#475569'); c.fillStyle = pg; L.rr(c, x0, wy - ph, wl * s, ph, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0 + 4, wy - ph + 1.5, wl * s - 8, 1.5);
        c.fillStyle = '#475569'; c.fillRect(x0 + .14 * s, wy, .1 * s, rr * .5); c.fillRect(x0 + (wl - .24) * s, wy, .1 * s, rr * .5);
        [x0 + .19 * s, x0 + (wl - .19) * s].forEach(rx => { c.save(); c.translate(rx, gy - rr); c.rotate(xb / .095); c.fillStyle = '#111827'; c.beginPath(); c.arc(0, 0, rr, 0, 7); c.fill(); kugel(c, 0, 0, rr * .62, '#f1f5f9', '#94a3b8'); c.strokeStyle = '#64748b'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const w = i * Math.PI / 3; c.beginPath(); c.moveTo(Math.cos(w) * rr * .55, Math.sin(w) * rr * .55); c.lineTo(-Math.cos(w) * rr * .55, -Math.sin(w) * rr * .55); c.stroke(); } c.fillStyle = '#334155'; c.beginPath(); c.arc(0, 0, rr * .18, 0, 7); c.fill(); c.restore(); });
        // Seil mit Federkraftmesser zur Winde
        const sx = X(xb); c.strokeStyle = '#475569'; c.lineWidth = 2; c.beginPath(); c.arc(sx + 3 * kt, syy, 3.5 * kt, 0, 7); c.stroke();
        c.strokeStyle = '#92400e'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(sx + 6 * kt, syy); c.lineTo(wx, syy); c.stroke();
        const km = Math.min(sx + Math.max(30 * kt, Fb * 40 * kt / 100 + 18 * kt), wx - tr - 80 * kt), kg = c.createLinearGradient(0, syy - 8 * kt, 0, syy + 8 * kt); kg.addColorStop(0, '#ffffff'); kg.addColorStop(.5, '#e2e8f0'); kg.addColorStop(1, '#94a3b8');
        if (km > sx + 8 * kt) { c.fillStyle = kg; L.rr(c, km, syy - 8 * kt, 72 * kt, 16 * kt, 5 * kt); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 1; c.stroke(); c.strokeStyle = '#334155'; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(km + 7 * kt + i * 9.6 * kt, syy - 8 * kt); c.lineTo(km + 7 * kt + i * 9.6 * kt, syy - (i % 3 ? 4 : 1.5) * kt); c.stroke(); }
          c.fillStyle = '#dc2626'; c.fillRect(km + 7 * kt + Fb / 300 * 57.6 * kt - 1.5, syy - 8 * kt, 3, 16 * kt); c.fillStyle = txt2; schrift(c, 11 * kt, 700); c.textAlign = 'center'; c.fillText(`${Fb} N`, km + 36 * kt, syy - 13 * kt); }
        const pxN = 40 * kt / 100; c.fillStyle = '#1d4ed8'; c.beginPath(); c.arc(sx, syy, 4 * kt, 0, 7); c.fill(); kraftPfeil(sx, syy, Fb, pxN, '#2563eb', `Zugkraft F = ${Fb} N`, kt, true); /* Angriffspunkt: Seilöse vorn am Wagen */
        // v-t-Diagramm im Bild
        const dx0 = 70 * kt, dy0 = gy + 50 * kt, dw = W - dx0 - 260 * kt, dh = H - dy0 - 40 * kt, tMax = Math.max(4, ...laeufe.map(r => r.t), tb), vMax = Math.max(4, ...laeufe.map(r => r.v), vb) * 1.1;
        karte(c, dx0 - 60 * kt, dy0 - 16 * kt, dw + 80 * kt, dh + 52 * kt); c.strokeStyle = txt2; c.lineWidth = 1.5; c.beginPath(); c.moveTo(dx0, dy0); c.lineTo(dx0, dy0 + dh); c.lineTo(dx0 + dw, dy0 + dh); c.stroke();
        schrift(c, 11 * kt, 600); c.fillStyle = txt2; for (let t = 0; t <= tMax + 1e-9; t += tMax > 8 ? 2 : 1) { const x = dx0 + t / tMax * dw; c.textAlign = 'center'; c.fillText(zk(t, 0), x, dy0 + dh + 15 * kt); c.fillStyle = 'rgba(100,116,139,.25)'; c.fillRect(x, dy0, 1, dh); c.fillStyle = txt2; }
        const vs = vMax > 20 ? 5 : vMax > 8 ? 2 : 1; for (let vv = 0; vv <= vMax; vv += vs) { const y = dy0 + dh - vv / vMax * dh; c.textAlign = 'right'; c.fillText(zk(vv, 0), dx0 - 6, y + 4); c.fillStyle = 'rgba(100,116,139,.25)'; c.fillRect(dx0, y, dw, 1); c.fillStyle = txt2; }
        c.textAlign = 'left'; c.fillText('v in m/s', dx0 - 50 * kt, dy0 - 2 * kt); c.textAlign = 'right'; c.fillText('t in s', dx0 + dw, dy0 + dh + 30 * kt);
        const FARB = ['#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777'];
        const linie = (pk, farbe, br) => { c.strokeStyle = farbe; c.lineWidth = br; c.beginPath(); pk.forEach(([t, vv], i) => { const x = dx0 + t / tMax * dw, y = dy0 + dh - vv / vMax * dh; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); };
        laeufe.forEach((r, i) => { linie(r.kurve, FARB[i % 6], 2.5); const [t, vv] = r.kurve.at(-1); c.fillStyle = FARB[i % 6]; schrift(c, 11 * kt, 700); c.textAlign = 'left'; c.fillText(`${r.F} N, ${r.m} kg`, Math.min(dx0 + t / tMax * dw + 4, dx0 + dw - 80 * kt), dy0 + dh - vv / vMax * dh); });
        if (laeuft || kurve.length) linie(kurve, '#dc2626', 3.5);
        tacho(c, W - 110 * kt, gy + 100 * kt, 66 * kt, vb, vMax * 3.6 > 50 ? 80 : 40, kt);
        karte(c, 10, 10, 360 * kt, 96 * kt); c.fillStyle = txt2; c.textAlign = 'left'; schrift(c, 14 * kt, 700); c.fillText(`Zugkraft F = ${Fb} N · Masse m = ${mb()} kg`, 22, 34 * kt); schrift(c, 13 * kt, 600);
        c.fillText(`Weg s = ${z(xb, 2)} m · Zeit t = ${z(tb, 2)} s`, 22, 56 * kt); c.fillText(laeuft ? `beschleunigt … (Reibung vernachlässigt)` : laeufe.length ? `Letzte Fahrt: a = v : t = ${z(laeufe.at(-1).a, 2)} m/s²` : 'Tippe auf „Start“.', 22, 78 * kt); c.fillText(`Maßstab der Kraftpfeile: 1 cm ≙ 100 N`, 22, 98 * kt);
      }
    });
    // --- Regler (je Modus eigener Bereich) ---
    const box = h('div');
    const reglerNeu = () => { box.innerHTML = '';
      if (modus === 'tau') { ['L', 'R'].forEach(sd => box.append(v.titel(sd === 'L' ? 'Team Blau (links)' : 'Team Rot (rechts)'), h('div', { class: 'reihe' }, ...PERSONEN.map(P => v.knopf(`+ ${P[1]} ${P[2]} N`, () => { if (team[sd].length < 4) { team[sd].push(P[0]); tLos = false; tx = 0; tv = 0; tSieger = ''; } else L.toast('Höchstens 4 Personen pro Team.'); })))));
        box.append(h('div', { class: 'reihe' }, v.knopf('▶ Los!', () => { tLos = true; tSieger = ''; tGestartet.push([summe('L'), summe('R')]); }, 'prim'), v.knopf('↺ Seil zur Mitte', () => { tLos = false; tx = 0; tv = 0; tSieger = ''; }), v.knopf('🗑 Alle weg', () => { team.L = []; team.R = []; tLos = false; tx = 0; tv = 0; tSieger = ''; })),
          v.text('Eine Person antippen = sie geht aus dem Spiel. Die Pfeile oben zeigen jede Zugkraft; aneinandergehängt ergeben sie die Kraft jedes Teams.')); }
      else if (modus === 'reib') { box.append(v.titel('Gegenstand'), v.wahl(Object.entries(OBJEKTE).map(([id, o]) => [id, o[0]]), obj, x => { obj = x; vk = 0; warRuhe = true; }), v.titel('Untergrund'), v.wahl(Object.entries(BOEDEN).map(([id, o]) => [id, o[0]]), boden, x => { boden = x; warRuhe = true; }),
          v.stufen({ label: 'Schubkraft F', min: 0, max: 800, step: 10, wert: F, einheit: 'N', onInput: x => { F = x; } }), schalter(v, [['⬇ Gewichts- und Normalkraft', () => zeigeGN, x => { zeigeGN = x; }]]),
          v.knopf('↺ Kiste zurück', () => { xk = 0; vk = 0; px = -O()[3] / 2 - .62; warRuhe = true; }), v.text('Erhöhe die Schubkraft in kleinen Schritten. Solange die Kiste haftet, ist die Haftreibung genau so groß wie die Schubkraft – aber höchstens μH · F_G.')); }
      else box.append(v.titel('Wagen'), v.stufen({ label: 'Zugkraft der Winde F', min: 20, max: 300, step: 10, wert: Fb, einheit: 'N', onInput: x => { Fb = x; } }), v.stufen({ label: 'Zusatzlasten (je 20 kg, Wagen 20 kg)', min: 0, max: 4, step: 1, wert: lasten, format: x => `${x} → m = ${20 + 20 * x} kg`, onInput: x => { lasten = x; } }),
        h('div', { class: 'reihe' }, v.knopf('▶ Start', () => { xb = 0; vb = 0; tb = 0; kurve = [[0, 0]]; laeuft = true; }, 'prim'), v.knopf('🗑 Diagramm leeren', () => { laeufe = []; kurve = []; })), v.text('Die Winde zieht mit gleichbleibender Kraft. Reibung ist vernachlässigt. Nach 8 m stoppt der Wagen am Puffer.'));
    };
    const modusWahl = v.wahl([['tau', '🪢 Tauziehen'], ['reib', '📦 Schieben mit Reibung'], ['beschl', '🚀 Beschleunigung a = F/m']], modus, x => { modus = x; reglerNeu(); });
    v.regler.append(v.titel('Versuch'), modusWahl, box);
    reglerNeu();
    const paar = (f) => laeufe.some(a => laeufe.some(b2 => a !== b2 && f(a, b2)));
    v.schritte([
      { text: '<b>Tauziehen:</b> Links stehen ein Kind (100 N) und eine Jugendliche (150 N). Stelle rechts so auf, dass sich nichts bewegt. Tippe auf „Los!“.', pruef: () => tGestartet.some(([a, b2]) => a === b2 && a > 0) && gleichOk },
      { text: 'Was passiert, wenn rechts ein Kraftpaket (250 N) und ein Kind (100 N) ziehen? Wie groß ist die Resultierende?', pruef: () => tGestartet.some(([a, b2]) => b2 - a === 100) },
      { text: '<b>Schieben:</b> Schiebe die 50-kg-Kiste auf Holz. Erhöhe die Kraft in 10-N-Schritten: Ab welcher Kraft rutscht sie los?', pruef: () => losbrech.some(q => q.obj === 'kiste50' && q.boden === 'holz'), tipp: 'Haftreibung höchstens μH · m · g = 0,5 · 50 kg · 9,81 N/kg.' },
      { text: 'Vergleiche: Ist die Reibung beim Gleiten kleiner oder größer als beim Losreißen? Probiere auch Eis und das Rollbrett.', pruef: () => losbrech.some(q => q.boden === 'eis' || q.boden === 'rollen') },
      { text: '<b>Beschleunigung:</b> Lass den Wagen (40 kg) mit 80 N fahren. Lies a ab.', pruef: () => laeufe.some(r => r.F === 80 && r.m === 40) },
      { text: 'Verdopple die Kraft bei gleicher Masse. Was passiert mit a?', pruef: () => paar((a, b2) => a.m === b2.m && b2.F === 2 * a.F) },
      { text: 'Verdopple die Masse bei gleicher Kraft. Was passiert mit a?', pruef: () => paar((a, b2) => a.F === b2.F && b2.m === 2 * a.m) }]);
    v.live = true;
    v.auswertung(() => { const out = [];
      if (losbrech.length) out.push(v.text('Schieben – Losreißkraft (Haftreibung):', ''), v.tabelle(['Gegenstand', 'Untergrund', 'gemessen', 'μH · m · g'], losbrech.map(q => [OBJEKTE[q.obj][0].slice(2), BOEDEN[q.boden][0], zk(q.F, 0) + ' N', zk(q.theo, 1) + ' N'])));
      if (laeufe.length) { out.push(v.text('Beschleunigung mit konstanter Kraft:', ''), v.tabelle(['F', 'm', 'Zeit für 8 m', 'v am Ende', 'a = v : t', 'F : m'], laeufe.map(r => [r.F + ' N', r.m + ' kg', z(r.t, 2) + ' s', z(r.v, 2) + ' m/s', z(r.a, 2) + ' m/s²', z(r.F / r.m, 2) + ' m/s²'])));
        out.push(v.diagramm({ xLabel: 'Zeit t in s', yLabel: 'Geschwindigkeit v in m/s', xmin: 0, ymin: 0, reihen: laeufe.map((r, i) => ({ name: `${r.F} N, ${r.m} kg`, farbe: ['#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777'][i % 6], punkte: r.kurve.filter((_, j) => j % 3 === 0 || j === r.kurve.length - 1) })) })); }
      out.push(v.merke('Kräfte addieren:', 'Kräfte in die gleiche Richtung werden addiert, entgegengesetzte Kräfte subtrahiert. Ist die Resultierende 0 N, herrscht Kräftegleichgewicht: Der Körper bleibt in Ruhe oder bewegt sich gleichförmig weiter.'),
        v.merke('Reibung:', 'Die Haftreibung ist größer als die Gleitreibung (μH > μG). Gleitreibung F_R = μG · F_N wirkt immer gegen die Bewegung. Rollen verringern die Reibung stark.'),
        v.merke('Grundgesetz der Mechanik:', 'a = F : m bzw. F = m · a. Doppelte Kraft → doppelte Beschleunigung; doppelte Masse → halbe Beschleunigung. 1 N = 1 kg · m/s².'));
      return out; });
    v.intern = { setze: o => { if (o.modus) { modus = o.modus; modusWahl.setze(modus); } if (o.obj) obj = o.obj; if (o.boden) boden = o.boden; if (o.F !== undefined) F = o.F; if (o.Fb !== undefined) Fb = o.Fb; if (o.lasten !== undefined) lasten = o.lasten; if (o.L) team.L = o.L.slice(); if (o.R) team.R = o.R.slice(); if (o.los) { tLos = true; tGestartet.push([summe('L'), summe('R')]); } if (o.start) { xb = 0; vb = 0; tb = 0; kurve = [[0, 0]]; laeuft = true; } reglerNeu(); },
      laufe: t => { for (let i = 0; i < Math.round(t * 60); i++) { zeit += 1 / 60; if (modus === 'tau') tauSchritt(1 / 60); else if (modus === 'reib') reibSchritt(1 / 60); else beschlSchritt(1 / 60); } },
      zustand: () => ({ tau: { L: summe('L'), R: summe('R'), x: tx, v: tv, sieger: tSieger }, reib: { x: xk, v: vk, a: ak, FR, kontakt, losbrech }, beschl: { x: xb, v: vb, t: tb, laeufe: laeufe.map(r => ({ F: r.F, m: r.m, a: r.a, t: r.t, v: r.v })) } }) };
  }
});

// =====================================================================
// 4) Elektrische Felder von Punktladungen: Coulomb-Gesetz F = k · q₁ · q₂ / r², k = 8,99 · 10⁹ N·m²/C²
// E = Σ k·qᵢ/rᵢ² (vektoriell), Potential φ = Σ k·qᵢ/rᵢ, Spannung U_AB = φ(A) − φ(B).
// Feldlinien: Integration entlang E (Mittelpunktverfahren), Start an positiven Ladungen (10 Linien je nC), Ende an negativen.
// Fehlen an einer negativen Ladung Linien (Gesamtladung negativ), kommen sie aus großer Entfernung (rückwärts gerechnet).
// =====================================================================
const K_C = 8.99e9, N_PRO_NC = 10, R_END = .02, PZ = .31;
const VORLAGEN = { einzel: [[0, 0, 1]], dipol: [[-.25, 0, 1], [.25, 0, -1]], gleich: [[-.25, 0, 1], [.25, 0, 1]], kondensator: [-1, 1].flatMap(s => Array.from({ length: 61 }, (_, i) => [s * .07, -.3 + i * .01, -s * 1.5 / 61, true])) };
/* Plattenkondensator: zwei 62 cm lange Metallplatten im Abstand 14 cm (≈ 1 : 4,4), quadratische Platten 62 cm × 62 cm, je ±1,5 nC. Jede Platte besteht aus 61 Streifen senkrecht zur Bildebene (Abstand 1 cm ≪ Plattenabstand),
   die als gleichmäßig geladene Strecken der Länge 62 cm gerechnet werden (E und φ einer geladenen Strecke statt einer Punktladung).
   So ergibt die Rechnung innen ein homogenes Feld und außen fast keines; an den Plattenenden entsteht das Randfeld. Die Teilladungen werden als durchgehende Platte gezeichnet. */
L.versuch({ id: 'felder', fach: 'physik', bereich: 'Elektrizität', icon: '⚡', titel: 'Elektrische Felder und Coulomb-Gesetz', jg: '9–10',
  kurz: 'Positive und negative Punktladungen auf die Fläche ziehen: Feldlinien, Feldvektoren und Äquipotentiallinien werden genau berechnet. Probeladung mit Kraftpfeil, Spannungsmesser zwischen zwei Punkten, Coulomb-Gesetz nachmessen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ladungen = VORLAGEN.einzel.map(([x, y, q]) => ({ x, y, q })), probe = null, volt = { an: false, a: { x: -.3, y: .25 }, b: { x: .3, y: .25 } };
    let zL = true, zV = false, zA = false, zR = true, zieh = null, dirty = true, letzteRechnung = 0, linien = [], aequi = [], aequiFuer = '', mess = [], uNullOk = false, zeit = 0, gezogen = false;
    const E = (x, y) => { let ex = 0, ey = 0; for (const l of ladungen) { const dx = x - l.x, dy = y - l.y, r2 = dx * dx + dy * dy; if (r2 < 1e-10) continue; const f = K_C * l.q * 1e-9 / (r2 * Math.sqrt(l.pl ? r2 + PZ * PZ : r2)); ex += f * dx; ey += f * dy; } return [ex, ey]; }; /* Plattenstreifen: Strecke der Länge 2·PZ senkrecht zur Bildebene */
    const phi = (x, y) => { let p = 0; for (const l of ladungen) { const r = Math.max(Math.hypot(x - l.x, y - l.y), 1e-4); p += l.pl ? K_C * l.q * 1e-9 / PZ * Math.asinh(PZ / r) : K_C * l.q * 1e-9 / r; } return p; };
    const geo = () => { const W = C.w, H = C.h, kt = skal(C), pal = 86 * kt, Ha = H - pal, pxm = Math.min(W / 1.7, Ha / 1.02); return { W, H, kt, pal, Ha, pxm, X: x => W / 2 + x * pxm, Y: y => Ha / 2 - y * pxm, wx: px => (px - W / 2) / pxm, wy: py => (Ha / 2 - py) / pxm }; };
    // --- Feldlinien ---
    const linieVon = (x0, y0, richt, gr) => { const pts = [[x0, y0]]; let x = x0, y = y0, ende = null;
      for (let i = 0; i < 3000; i++) { let rmin = 1e9, nah = null; for (const l of ladungen) { const r = Math.hypot(x - l.x, y - l.y); if (r < rmin) { rmin = r; nah = l; } }
        if (i > 2 && rmin < R_END && Math.sign(nah.q) === -richt) { pts.push([nah.x, nah.y]); ende = nah; break; }
        const ds = L.clamp(rmin * .12, .0015, .012); let [ex, ey] = E(x, y), n = Math.hypot(ex, ey); if (n < 1e-3) break;
        const mx = x + richt * ex / n * ds / 2, my = y + richt * ey / n * ds / 2; [ex, ey] = E(mx, my); n = Math.hypot(ex, ey); if (n < 1e-3) break;
        x += richt * ex / n * ds; y += richt * ey / n * ds; pts.push([x, y]); if (x < gr[0] || x > gr[1] || y < gr[2] || y > gr[3]) break; }
      return { pts, ende }; };
    const rechne = G => { linien = []; const hw = G.W / 2 / G.pxm + .6, hh2 = G.Ha / 2 / G.pxm + .6, gr = [-hw, hw, -hh2, hh2], ankunft = new Map();
      /* Plattenkondensator: Feldlinien starten gleichmäßig an der Innenseite der Plusplatte (gleiche Dichte = gleiche Feldstärke), dazu je zwei an den Plattenenden (Randfeld) */
      const pp = ladungen.filter(l => l.pl && l.q > 0); if (pp.length > 1) { const x0 = pp[0].x, ya = Math.min(...pp.map(l => l.y)), yb = Math.max(...pp.map(l => l.y)), xm = ladungen.filter(l => l.pl && l.q < 0)[0], innen = xm && xm.x > x0 ? 1 : -1;
        const start = (x, y) => { const li = linieVon(x, y, 1, gr); if (xm) { const i = li.pts.findIndex(([px, py]) => (px - xm.x) * innen > -.009 && py > ya - .02 && py < yb + .02); if (i > 0) li.pts.length = i; } linien.push({ pts: li.pts, richt: 1, ende: true, mitte: true }); }; /* Linie endet sichtbar an der Minusplatte */
        for (let i = 0; i <= 18; i++) start(x0 + innen * .008, ya + .03 + i * (yb - ya - .06) / 18);
        [[ya, -1], [yb, 1]].forEach(([y, s]) => start(x0 + innen * .004, y + s * .008)); /* Randfeld: die äußersten Linien wölben sich an den Kanten etwas nach außen; außen ist das Feld fast null */
        ladungen.filter(l => !l.pl && l.q > 0).forEach(l => { for (let k = 0; k < 10 * l.q; k++) { const a = (k + .5) * 2 * Math.PI / (10 * l.q); start(l.x + Math.cos(a) * R_END * 1.05, l.y + Math.sin(a) * R_END * 1.05); } });
        aequiFuer = ''; return; }
      ladungen.filter(l => l.q > 0).forEach(l => { const n = Math.round(N_PRO_NC * l.q); for (let k = 0; k < n; k++) { const a = (k + .5) * 2 * Math.PI / n, li = linieVon(l.x + Math.cos(a) * R_END * 1.05, l.y + Math.sin(a) * R_END * 1.05, 1, gr); linien.push({ pts: li.pts, richt: 1, ende: !!li.ende });
        if (li.ende) { const p = li.pts[Math.max(0, li.pts.length - 3)]; if (!ankunft.has(li.ende)) ankunft.set(li.ende, []); ankunft.get(li.ende).push(Math.atan2(p[1] - li.ende.y, p[0] - li.ende.x)); } } });
      ladungen.filter(l => l.q < 0).forEach(l => { const soll = Math.round(N_PRO_NC * -l.q), da = ankunft.get(l) || [], fehlt = soll - da.length; if (fehlt <= 0) return; let winkel = [];
        if (!da.length) winkel = Array.from({ length: soll }, (_, k) => (k + .5) * 2 * Math.PI / soll);
        else for (let k = 0; k < fehlt; k++) { let best = 0, bestD = -1; for (let j = 0; j < 120; j++) { const a = j * Math.PI / 60, d = Math.min(9, ...da.concat(winkel).map(b => Math.abs(wNorm(a - b)))); if (d > bestD) { bestD = d; best = a; } } winkel.push(best); }
        winkel.forEach(a => { const li = linieVon(l.x + Math.cos(a) * R_END * 1.05, l.y + Math.sin(a) * R_END * 1.05, -1, gr); linien.push({ pts: li.pts, richt: -1, ende: !!li.ende }); }); });
      aequiFuer = ''; };
    // --- Äquipotentiallinien (Marching Squares auf einem Pixelraster, Abstand 5 V, bis ±50 V) ---
    const rechneAequi = G => { const st = 5, nx = Math.ceil(G.W / st) + 1, ny = Math.ceil(G.Ha / st) + 1, P = new Float64Array(nx * ny); aequi = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) P[j * nx + i] = phi(G.wx(i * st), G.wy(j * st));
      for (let lv = -50; lv <= 50; lv += 5) { const seg = [];
        for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = P[j * nx + i], b = P[j * nx + i + 1], cc = P[(j + 1) * nx + i + 1], d = P[(j + 1) * nx + i]; if (Math.max(Math.abs(a), Math.abs(b), Math.abs(cc), Math.abs(d)) > 400) continue;
          const pk = []; const kante = (v1, v2, x1, y1, x2, y2) => { if ((v1 < lv) !== (v2 < lv)) { const u = (lv - v1) / (v2 - v1); pk.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u]); } };
          const x = i * st, y = j * st; kante(a, b, x, y, x + st, y); kante(b, cc, x + st, y, x + st, y + st); kante(cc, d, x + st, y + st, x, y + st); kante(d, a, x, y + st, x, y);
          if (pk.length >= 2) seg.push(pk[0], pk[1]); if (pk.length === 4) seg.push(pk[2], pk[3]); }
        if (seg.length) aequi.push({ lv, seg }); }
      aequiFuer = G.W + 'x' + G.H; };
    const naechste = (x, y) => { let best = null; ladungen.forEach(l => { const r = Math.hypot(x - l.x, y - l.y); if (!best || r < best.r) best = { r, l }; }); return best; };
    const werte = (x, y) => { const [ex, ey] = E(x, y), En = Math.hypot(ex, ey); return { ex, ey, E: En, F: En * 1e-9, phi: phi(x, y) }; }; /* Probeladung q₀ = +1 nC → F = q₀ · E */
    // --- Bedienung ---
    const PAL = G => [['plus', 60 * G.kt], ['minus', 150 * G.kt], ['probe', 250 * G.kt]];
    v.zeiger(C.cv, {
      down: p => { const G = geo(), x = G.wx(p.x), y = G.wy(p.y);
        if (volt.an) for (const k of ['a', 'b']) if (Math.hypot(p.x - G.X(volt[k].x), p.y - G.Y(volt[k].y)) < 22 * G.kt) { zieh = { art: 'volt', k }; return; }
        if (probe && Math.hypot(p.x - G.X(probe.x), p.y - G.Y(probe.y)) < 20 * G.kt) { zieh = { art: 'probe' }; return; }
        const n = naechste(x, y); if (n && !n.l.pl && n.r * G.pxm < 22 * G.kt) { zieh = { art: 'ladung', l: n.l }; return; } /* Plattenladungen bleiben fest */
        if (p.y > G.Ha) for (const [art, px] of PAL(G)) if (Math.abs(p.x - px) < 40 * G.kt) { if (art === 'probe') { probe = { x, y }; zieh = { art: 'probe' }; } else { const l = { x, y, q: art === 'plus' ? 1 : -1 }; ladungen.push(l); zieh = { art: 'ladung', l }; dirty = true; } return; } },
      move: p => { if (!zieh) return; const G = geo(), x = G.wx(p.x), y = G.wy(Math.min(p.y, G.H - 10));
        if (zieh.art === 'ladung') { zieh.l.x = x; zieh.l.y = y; dirty = true; } else if (zieh.art === 'probe') { probe.x = x; probe.y = y; } else { volt[zieh.k].x = x; volt[zieh.k].y = L.clamp(y, G.wy(G.Ha - 8), 9); } },
      up: p => { if (!zieh) return; const G = geo();
        if (p.y > G.Ha) { if (zieh.art === 'ladung') { ladungen = ladungen.filter(l => l !== zieh.l); dirty = true; } else if (zieh.art === 'probe') probe = null; } else if (zieh.art === 'ladung') gezogen = true;
        zieh = null; v.aktualisiere(); } });
    const malLadung = (x, y, q, r, kt) => { M_leuchten2(x, y, r * 2.2, q > 0 ? [248, 113, 113] : [96, 165, 250]); kugel(c, x, y, r, q > 0 ? '#fecaca' : '#bfdbfe', q > 0 ? '#b91c1c' : '#1d4ed8'); c.strokeStyle = '#fff'; c.lineWidth = 3 * kt; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .5, y); c.lineTo(x + r * .5, y); if (q > 0) { c.moveTo(x, y - r * .5); c.lineTo(x, y + r * .5); } c.stroke(); };
    const M_leuchten2 = (x, y, r, rgb) => L.mal.leuchten(c, x, y, r, rgb, .35);
    // Kondensatorplatten: Metallstreifen (Aluminium) über die Teilladungen, Ladungszeichen auf der Platte, Gesamtladung daneben
    const malPlatten = G => { const { X, Y, kt, pxm } = G; [1, -1].forEach(sg => { const ps = ladungen.filter(l => l.pl && Math.sign(l.q) === sg); if (ps.length < 2) return;
      const x = X(ps[0].x), y0 = Y(Math.max(...ps.map(l => l.y))) - .012 * pxm, y1 = Y(Math.min(...ps.map(l => l.y))) + .012 * pxm, d = Math.max(10, .016 * pxm);
      c.fillStyle = 'rgba(0,0,0,.35)'; L.rr(c, x - d / 2 + 3, y0 + 4, d, y1 - y0, 2); c.fill();
      c.fillStyle = L.pg.verlauf(c, x - d / 2, 0, x + d / 2, 0, ['#5b6573', '#e2e8f0', '#aab4bf', '#4b5563']); L.rr(c, x - d / 2, y0, d, y1 - y0, 2); c.fill(); c.strokeStyle = 'rgba(15,23,42,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = sg > 0 ? '#b91c1c' : '#1d4ed8'; schrift(c, Math.min(d * 1.05, 14 * kt), 800); c.textAlign = 'center'; for (let i = 1; i < ps.length; i += 3) mitte(c, sg > 0 ? '+' : '−', x, Y(ps[i].y));
      const gg = ladungen.find(l => l.pl && Math.sign(l.q) === -sg), aus = gg && X(gg.x) > x ? -1 : 1; c.fillStyle = sg > 0 ? '#fca5a5' : '#93c5fd'; schrift(c, 12 * kt, 700); c.textAlign = aus > 0 ? 'left' : 'right'; c.fillText((sg > 0 ? '+' : '−') + zk(Math.abs(ps.reduce((a, l) => a + l.q, 0)), 1) + ' nC', x + aus * (d / 2 + 6 * kt), y0 + 14 * kt); }); }; /* Gesamtladung außen neben der Platte */
    v.loop(dt => { zeit += dt; const G = geo(), { W, H, kt, Ha, pxm, X, Y } = G, txt = L.farbe('text'), M = L.mal, hd = M.hd, feldF = hd('#b45309', '#fbbf24'), kraftF = hd('#15803d', '#4ade80'); /* Labor-Look: Farben für hell/dunkel */
      if (dirty && performance.now() - letzteRechnung > (zieh ? 60 : 0)) { rechne(G); dirty = false; letzteRechnung = performance.now(); }
      if (zA && aequiFuer !== W + 'x' + H && !zieh) rechneAequi(G);
      c.clearRect(0, 0, W, H); M.schemaFlaeche(c, W, H, { ton: 'phy' }); /* Labor-Look: Schemafläche (T3), Hauch Physikfarbe */
      if (zR) { c.strokeStyle = hd('rgba(71,85,105,.18)', 'rgba(148,163,184,.18)'); c.lineWidth = 1; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(X(i / 10), 0); c.lineTo(X(i / 10), Ha); c.stroke(); c.beginPath(); c.moveTo(0, Y(i / 10)); c.lineTo(W, Y(i / 10)); c.stroke(); }
        c.fillStyle = hd('rgba(51,65,85,.8)', 'rgba(203,213,225,.8)'); c.fillRect(X(-.8), Ha - 22 * kt, pxm * .1, 4); M.text(c, '10 cm', X(-.8) + pxm * .1 + 6, Ha - 16 * kt, { stufe: 'achse', k: kt, halo: true }); }
      // Äquipotentiallinien
      if (zA && !zieh) aequi.forEach(({ lv, seg }) => { c.strokeStyle = lv === 0 ? hd('rgba(51,65,85,.85)', 'rgba(226,232,240,.9)') : lv > 0 ? hd('rgba(220,38,38,.7)', 'rgba(252,165,165,.75)') : hd('rgba(37,99,235,.7)', 'rgba(147,197,253,.75)'); c.lineWidth = lv === 0 ? 2 : 1.3; c.setLineDash(lv === 0 ? [] : [5, 4]); c.beginPath(); for (let i = 0; i < seg.length; i += 2) { c.moveTo(seg[i][0], seg[i][1]); c.lineTo(seg[i + 1][0], seg[i + 1][1]); } c.stroke(); });
      c.setLineDash([]);
      // Feldvektoren
      if (zV) { const st = .05; for (let gx = Math.ceil(G.wx(0) / st) * st; gx < G.wx(W); gx += st) for (let gy = Math.ceil(G.wy(Ha) / st) * st; gy < G.wy(0); gy += st) { const n = naechste(gx, gy); if (n && n.r < .03) continue; const [ex, ey] = E(gx, gy), En = Math.hypot(ex, ey); if (En < 1e-9) continue;
        const al = L.clamp((Math.log10(En) - .6) / 2.4, .08, 1), l2 = st * pxm * .38, ux = ex / En, uy = -ey / En, cx = X(gx), cy = Y(gy); c.globalAlpha = al; pfeil(c, cx - ux * l2, cy - uy * l2, ux * l2 * 2, uy * l2 * 2, hd('#a21caf', '#e879f9'), 2, 7); c.globalAlpha = 1; } }
      // Feldlinien mit Richtungspfeilen
      if (zL) { c.strokeStyle = feldF; c.lineWidth = 1.6; linien.forEach(li => { c.beginPath(); li.pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke();
        if (li.mitte && li.pts.length > 3) { let lg = 0, i = 1; const dl = j => Math.hypot(li.pts[j][0] - li.pts[j - 1][0], li.pts[j][1] - li.pts[j - 1][1]); for (let j = 1; j < li.pts.length; j++) lg += dl(j); for (let s2 = 0; i < li.pts.length - 1 && s2 + dl(i) < lg / 2; i++) s2 += dl(i); const x1 = X(li.pts[i - 1][0]), y1 = Y(li.pts[i - 1][1]), x2 = X(li.pts[i][0]), y2 = Y(li.pts[i][1]), w = Math.atan2(y2 - y1, x2 - x1); c.fillStyle = feldF; c.beginPath(); c.moveTo(x2 + Math.cos(w) * 6, y2 + Math.sin(w) * 6); c.lineTo(x2 + Math.cos(w + 2.5) * 6, y2 + Math.sin(w + 2.5) * 6); c.lineTo(x2 + Math.cos(w - 2.5) * 6, y2 + Math.sin(w - 2.5) * 6); c.fill(); return; } /* Kondensator: ein Pfeil in der Mitte (+ → −) */
        let s = 0; for (let i = 1; i < li.pts.length; i++) { const x1 = X(li.pts[i - 1][0]), y1 = Y(li.pts[i - 1][1]), x2 = X(li.pts[i][0]), y2 = Y(li.pts[i][1]); s += Math.hypot(x2 - x1, y2 - y1);
          if (s > 95 * kt) { s = 0; const w = Math.atan2(y2 - y1, x2 - x1) + (li.richt < 0 ? Math.PI : 0); if (x2 > 0 && x2 < W && y2 > 0 && y2 < Ha) { c.fillStyle = feldF; c.beginPath(); c.moveTo(x2 + Math.cos(w) * 6, y2 + Math.sin(w) * 6); c.lineTo(x2 + Math.cos(w + 2.5) * 6, y2 + Math.sin(w + 2.5) * 6); c.lineTo(x2 + Math.cos(w - 2.5) * 6, y2 + Math.sin(w - 2.5) * 6); c.fill(); } } } }); }
      ladungen.forEach(l => { if (!l.pl) malLadung(X(l.x), Y(l.y), l.q, 15 * kt, kt); }); malPlatten(G);
      // Probeladung mit Kraftpfeil
      if (probe) { const P = werte(probe.x, probe.y), px = X(probe.x), py = Y(probe.y), len = P.F * 1e6 * 200 * kt, kap = Math.min(len, 280 * kt); /* 1 cm (40 px) ≙ 0,2 µN */
        if (kap > 2) { pfeil(c, px, py, P.ex / P.E * kap, -P.ey / P.E * kap, kraftF, 4 * kt, 14 * kt); }
        kugel(c, px, py, 9 * kt, '#fef9c3', '#ca8a04'); c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 4 * kt, py); c.lineTo(px + 4 * kt, py); c.moveTo(px, py - 4 * kt); c.lineTo(px, py + 4 * kt); c.stroke();
        M.text(c, `F = ${zk(P.F * 1e6, 3)} µN${len > kap ? ' (Pfeil gekürzt)' : ''}`, px + 14 * kt, py - 12 * kt, { stufe: 'schild', farbe: kraftF, halo: true, k: kt }); }
      // Spannungsmesser
      if (volt.an) { const mx = W - 150 * kt, my = 16 * kt, U = phi(volt.a.x, volt.a.y) - phi(volt.b.x, volt.b.y);
        [['b', '#94a3b8'], ['a', '#dc2626']].forEach(([k, f]) => { const tx = X(volt[k].x), ty = Y(volt[k].y), ax = mx + (k === 'a' ? 30 : 104) * kt, ay = my + 120 * kt; c.strokeStyle = k === 'b' ? '#64748b' : f; c.lineWidth = 3 * kt; c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax, ay + 80 * kt, tx, ty - 90 * kt, tx, ty - 16 * kt); c.stroke();
          c.fillStyle = f; L.rr(c, tx - 5 * kt, ty - 30 * kt, 10 * kt, 22 * kt, 3); c.fill(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(tx - 3 * kt, ty - 8 * kt); c.lineTo(tx + 3 * kt, ty - 8 * kt); c.lineTo(tx, ty); c.fill(); schrift(c, 12 * kt, 800); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(k.toUpperCase(), tx, ty - 36 * kt); });
        const mg = c.createLinearGradient(mx, my, mx, my + 120 * kt); mg.addColorStop(0, '#facc15'); mg.addColorStop(1, '#ca8a04'); c.fillStyle = mg; L.rr(c, mx, my, 134 * kt, 124 * kt, 14 * kt); c.fill(); c.fillStyle = '#1f2937'; L.rr(c, mx + 10 * kt, my + 10 * kt, 114 * kt, 44 * kt, 6); c.fill();
        c.fillStyle = '#a3e635'; schrift(c, 21 * kt, 800); c.textAlign = 'right'; mitte(c, zk(U, 1) + ' V', mx + 118 * kt, my + 32 * kt); c.fillStyle = '#1f2937'; schrift(c, 11 * kt, 700); c.textAlign = 'center'; c.fillText('Spannung U', mx + 67 * kt, my + 70 * kt); c.fillText('zwischen A und B', mx + 67 * kt, my + 85 * kt);
        c.fillStyle = '#dc2626'; c.beginPath(); c.arc(mx + 30 * kt, my + 110 * kt, 8 * kt, 0, 7); c.fill(); c.fillStyle = '#111827'; c.beginPath(); c.arc(mx + 104 * kt, my + 110 * kt, 8 * kt, 0, 7); c.fill();
        if (Math.abs(U) < .5 && Math.hypot(volt.a.x - volt.b.x, volt.a.y - volt.b.y) > .05 && ladungen.length) uNullOk = true; }
      // Werte-Karte
      if (probe) { const P = werte(probe.x, probe.y), n = naechste(probe.x, probe.y), K = M.karte(c, 10, 10, 340 * kt, 140 * kt, { titel: 'Probeladung q₀ = +1 nC', farbe: 'phy', k: kt, ueberBild: true }); /* Labor-Look: M.karte mit Streifen in Physikfarbe */
        let yz = K.iy + 2 * kt; [`Feldstärke E = ${zk(P.E, 1)} N/C (= V/m)`, `Kraft F = q₀ · E = ${zk(P.F * 1e6, 3)} µN`, `Potential φ = ${zk(P.phi, 1)} V${n ? ' · Abstand r = ' + zk(n.r * 100, 1) + ' cm' : ''}`].forEach(s => { M.text(c, s, K.ix, yz, { k: kt }); yz += 20 * kt; }); M.text(c, 'Kraftpfeil: 1 cm ≙ 0,2 µN', K.ix, yz + 2 * kt, { stufe: 'achse', k: kt }); }
      // Ablage unten
      M.karte(c, 8 * kt, Ha + 6 * kt, W - 16 * kt, H - Ha - 12 * kt, { k: kt }); /* Labor-Look: Ablage als Karte */
      PAL(G).forEach(([art, px]) => { const py = Ha + G.pal / 2 - 8 * kt; if (art === 'probe') { if (probe) return; kugel(c, px, py, 11 * kt, '#fef9c3', '#ca8a04'); c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 5 * kt, py); c.lineTo(px + 5 * kt, py); c.moveTo(px, py - 5 * kt); c.lineTo(px, py + 5 * kt); c.stroke(); }
        else malLadung(px, py, art === 'plus' ? 1 : -1, 15 * kt, kt); M.text(c, art === 'plus' ? '+1 nC' : art === 'minus' ? '−1 nC' : 'Probeladung', px, py + 31 * kt, { stufe: 'leicht', al: 'center', k: kt }); });
      M.text(c, 'Ziehen: aus der Ablage auf die Fläche. Zurück in die Ablage ziehen = entfernen.', 320 * kt, Ha + G.pal / 2 + 4 * kt, { stufe: 'hinweis', k: kt });
      if (zA) M.text(c, 'Äquipotentiallinien im Abstand von 5 V (rot +, blau −, ' + hd('dunkel', 'weiß') + ' 0 V)', W - 12, Ha - 12 * kt, { stufe: 'achse', al: 'right', k: kt, halo: true });
    });
    // --- Regler ---
    const neu = id => { ladungen = VORLAGEN[id].map(([x, y, q, pl]) => ({ x, y, q, pl })); dirty = true; };
    v.regler.append(v.titel('Anordnung'), h('div', { class: 'reihe' }, v.knopf('● Einzelladung', () => neu('einzel')), v.knopf('+ − Dipol', () => neu('dipol')), v.knopf('+ + Gleiche Ladungen', () => neu('gleich')), v.knopf('▮▮ Plattenkondensator', () => neu('kondensator')), v.knopf('🗑 Leeren', () => { ladungen = []; dirty = true; })),
      v.titel('Anzeigen'), schalter(v, [['〰 Feldlinien', () => zL, x => { zL = x; }], ['↗ Feldvektoren', () => zV, x => { zV = x; }], ['◌ Äquipotentiallinien', () => zA, x => { zA = x; aequiFuer = ''; }], ['▦ Raster', () => zR, x => { zR = x; }], ['🔋 Spannungsmesser', () => volt.an, x => { volt.an = x; }]]),
      h('div', { class: 'reihe' }, v.knopf('📏 Messwert notieren', () => { if (!probe) { L.toast('Ziehe zuerst die Probeladung auf die Fläche.'); return; } const P = werte(probe.x, probe.y), n = naechste(probe.x, probe.y); mess.push({ r: n ? n.r : 0, E: P.E, F: P.F, phi: P.phi, anz: ladungen.length, q: n ? n.l.q : 0 }); L.toast(`Notiert: r = ${zk((n ? n.r : 0) * 100, 1)} cm, F = ${zk(P.F * 1e6, 3)} µN`); }, 'prim'), v.knopf('🗑 Messwerte', () => { mess = []; })),
      v.text('Jede Ladung hat 1 nC (1 Nanocoulomb). Die Probeladung (+1 nC) zeigt die Kraft an ihrem Ort. Das Raster hat 10-cm-Kästchen.'));
    v.schritte([
      { text: 'Ziehe eine <b>positive Ladung</b> auf die leere Fläche (vorher „Leeren“). Wohin zeigen die Feldlinien?', pruef: () => gezogen && ladungen.length === 1 && ladungen[0].q > 0 },
      { text: 'Lege eine <b>negative Ladung</b> dazu (Dipol). Wo beginnen und wo enden die Feldlinien?', pruef: () => ladungen.some(l => l.q > 0) && ladungen.some(l => l.q < 0) },
      { text: 'Nur eine Ladung auf der Fläche: Miss die Kraft auf die Probeladung in <b>10 cm</b> und in <b>20 cm</b> Abstand. Wie ändert sich die Kraft bei doppeltem Abstand?', pruef: () => mess.some(q => q.anz === 1 && Math.abs(q.r - .1) < .006) && mess.some(q => q.anz === 1 && Math.abs(q.r - .2) < .006), tipp: 'Das Raster hat 10-cm-Kästchen. Der Abstand steht oben links.' },
      { text: 'Schalte Äquipotentiallinien und Spannungsmesser ein. Finde zwei Punkte A und B mit der Spannung <b>0 V</b>.', pruef: () => zA && uNullOk },
      { text: 'Baue einen <b>Plattenkondensator</b> (Reihe + gegenüber Reihe −). Wie sieht das Feld zwischen den Platten aus?', pruef: () => ladungen.filter(l => l.q > 0).length >= 5 && ladungen.filter(l => l.q < 0).length >= 5 }]);
    v.live = true;
    v.auswertung(() => { const out = [], einzeln = mess.filter(q => q.anz === 1);
      out.push(v.tabelle(['Nr.', 'Abstand r', 'Feldstärke E', 'Kraft F', 'Potential φ', 'Ladungen'], mess.map((q, i) => [i + 1, zk(q.r * 100, 1) + ' cm', zk(q.E, 1) + ' N/C', zk(q.F * 1e6, 3) + ' µN', zk(q.phi, 1) + ' V', q.anz])));
      if (einzeln.length) { const th = []; for (let r = .04; r <= .8; r += .01) th.push([r * 100, K_C * 1e-18 / (r * r) * 1e6]);
        out.push(v.diagramm({ xLabel: 'Abstand r in cm', yLabel: 'Kraft F in µN', xmin: 0, ymin: 0, ymax: Math.max(1, ...einzeln.map(q => q.F * 1e6)) * 1.1, reihen: [{ name: 'Coulomb-Gesetz (1 nC und 1 nC)', farbe: '#94a3b8', punkte: th.filter(p => p[1] < Math.max(1, ...einzeln.map(q => q.F * 1e6)) * 1.1) }, { name: 'Messwerte (eine Ladung)', farbe: '#dc2626', linie: false, punkte: einzeln.map(q => [q.r * 100, q.F * 1e6]) }] })); }
      out.push(v.text(`Beispiel: Zwei Ladungen von je 1 nC im Abstand 10 cm: F = 8,99 · 10⁹ N·m²/C² · (10⁻⁹ C)² / (0,1 m)² = ${zk(K_C * 1e-18 / .01 * 1e6, 3)} µN. Bei 20 cm ist die Kraft nur noch ein Viertel so groß.`, ''),
        v.merke('Coulomb-Gesetz:', 'F = k · q₁ · q₂ / r². Doppelter Abstand → ein Viertel der Kraft. Gleichnamige Ladungen stoßen sich ab, ungleichnamige ziehen sich an.'),
        v.merke('Feldlinien:', 'Sie beginnen an positiven und enden an negativen Ladungen. Sie schneiden sich nie. Wo sie dicht liegen, ist das Feld stark. Die Kraft auf eine positive Probeladung zeigt in Richtung der Feldlinie.'),
        v.merke('Äquipotentiallinien:', 'Auf einer Äquipotentiallinie ist die Spannung zwischen zwei Punkten 0 V. Sie stehen immer senkrecht auf den Feldlinien.'));
      return out; });
    v.intern = { setze: o => { if (o.vorlage) neu(o.vorlage); if (o.ladungen) { ladungen = o.ladungen.map(([x, y, q]) => ({ x, y, q })); dirty = true; } if (o.probe !== undefined) probe = o.probe; if (o.volt) Object.assign(volt, o.volt); if (o.zA !== undefined) zA = o.zA; if (o.zV !== undefined) zV = o.zV; if (o.zL !== undefined) zL = o.zL; },
      E, phi, werte, rechne: () => { rechne(geo()); return linien.map(li => ({ richt: li.richt, ende: li.ende, n: li.pts.length, start: li.pts[0], end: li.pts.at(-1) })); },
      messe: () => { const P = werte(probe.x, probe.y), n = naechste(probe.x, probe.y); mess.push({ r: n.r, E: P.E, F: P.F, phi: P.phi, anz: ladungen.length, q: n.l.q }); return P; } };
  }
});
})();
