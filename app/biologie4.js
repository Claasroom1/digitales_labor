// Digitales Labor – Biologie 4: Wirbeltierklassen im Vergleich (Fisch, Amphib, Reptil, Vogel, Säugetier) und Bau der Netzhaut (eigene Zeichnungen)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal; // M = gemeinsame Bausteine (Labor-Look)
const BEIN = '#efe6d0', BEIN_R = '#8f7f60', WS = '#f9a8d4', WS_R = '#9d174d', KNORPEL = '#cde7f2';
const ROT = '#ef4444', BLAU = '#3b82f6', LILA = '#a855f7';
const glatt = (c, P, zu = true) => { c.beginPath(); glattW(c, P, zu); };
const glattW = (c, P, zu = true) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = P.length;
  if (zu) { c.moveTo(...m(P[n - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...m(p, P[(i + 1) % n]))); c.closePath(); }
  else { c.moveTo(...P[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], ...m(P[i], P[i + 1])); c.lineTo(...P[n - 1]); } };
const fuell = (c, f, s = 'rgba(0,0,0,.35)', w = .15) => { c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const strich = (c, P, farbe, w) => { glatt(c, P, false); c.strokeStyle = farbe; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
const knochen = (c, x1, y1, x2, y2, d, f = BEIN) => { const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1); c.save(); c.translate(x1, y1); c.rotate(a);
  c.beginPath(); c.moveTo(0, -d * .7); c.quadraticCurveTo(l * .5, -d * .38, l, -d * .7); c.arc(l, 0, d * .72, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(l * .5, d * .38, 0, d * .7); c.arc(0, 0, d * .72, Math.PI / 2, Math.PI * 1.5); c.closePath();
  c.fillStyle = f; c.fill(); c.strokeStyle = BEIN_R; c.lineWidth = Math.max(.05, d * .1); c.stroke(); c.restore(); };
const lerp = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
const aufLinie = (P, q) => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const ziel = q * s[s.length - 1];
  for (let i = 1; i < P.length; i++) if (ziel <= s[i] + 1e-9) { const t = (ziel - s[i - 1]) / ((s[i] - s[i - 1]) || 1); return [...lerp(P[i - 1], P[i], t), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; }
  const n = P.length; return [...P[n - 1], Math.atan2(P[n - 1][1] - P[n - 2][1], P[n - 1][0] - P[n - 2][0])]; };
const bump = (p, a, b) => p < a || p > b ? 0 : Math.sin(Math.PI * (p - a) / (b - a));
// Wirbelsäule: n Wirbelkörper gleichmäßig entlang eines Linienzugs, rosa hervorgehoben; cb(k, x, y, Winkel, Höhe) für Fortsätze
const wirbel = (c, P, n, hoehe, breite, cb, ohneGlanz) => { const W = []; for (let k = 0; k < n; k++) { const q = (k + .5) / n, [x, y, a] = aufLinie(P, q); W.push([x, y, a, hoehe(q), breite(q)]); }
  if (cb) W.forEach(([x, y, a, hh], k) => cb(k, x, y, a, hh));
  if (!ohneGlanz) { c.save(); glatt(c, P, false); c.strokeStyle = 'rgba(244,114,182,.38)'; c.lineWidth = Math.max(...W.map(w => w[3])) * 2; c.lineCap = 'round'; c.stroke(); c.restore(); }
  W.forEach(([x, y, a, hh, ww]) => wk(c, x, y, a, ww, hh)); return W; };
// ---------------------------------------------------------------------
// Plastische Knochen (Elfenbein mit Licht von oben links), maßstabsunabhängig: px1 = ein Bildschirmpunkt in aktuellen Einheiten
// ---------------------------------------------------------------------
const KN = { hell: '#fdf8ec', mitte: '#f0e4c8', dunkel: '#c8b287', tief: '#9c8660', rand: '#6f5c3c' };
const px1 = c => { const m = c.getTransform(); return 1 / (Math.hypot(m.a, m.b) || 1); };
// Röhrenknochen von (x1,y1) nach (x2,y2): Schaftdicke d, Gelenkenden r1/r2, bow biegt den Schaft
const kn = (c, x1, y1, x2, y2, d, r1, r2, bow = 0) => { const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1); r1 = r1 == null ? d * .72 : r1; r2 = r2 == null ? d * .72 : r2;
  const C = Math.max(.2 * d, (4 * d - r1 - r2) / 6), b = bow * l, p = px1(c); c.save(); c.translate(x1, y1); c.rotate(a);
  c.beginPath(); c.moveTo(0, -r1); c.bezierCurveTo(l * .3, -C + b, l * .7, -C + b, l, -r2); c.arc(l, 0, r2, -Math.PI / 2, Math.PI / 2); c.bezierCurveTo(l * .7, C + b, l * .3, C + b, 0, r1); c.arc(0, 0, r1, Math.PI / 2, Math.PI * 1.5); c.closePath();
  const R = Math.max(r1, r2, d / 2) + Math.abs(b), g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, KN.dunkel); g.addColorStop(.22, KN.hell); g.addColorStop(.5, KN.mitte); g.addColorStop(.85, KN.dunkel); g.addColorStop(1, KN.tief);
  c.fillStyle = g; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * p; c.stroke();
  if (l > 3 * (r1 + r2) / 2) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(p, d * .14); c.lineCap = 'round'; c.beginPath(); c.moveTo(r1 * 1.1, -d * .2 + b * .4); c.quadraticCurveTo(l / 2, -d * .22 + b, l - r2 * 1.1, -d * .2 + b * .4); c.stroke(); }
  c.restore(); };
// gebogener Knochen als Linienzug (Rippen, Gräten, Knorpel)
const bogenK = (c, P, w, f = KN.mitte, rand = KN.rand) => { const p = px1(c); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; glatt(c, P, false); c.strokeStyle = rand; c.lineWidth = w + 2 * p; c.stroke(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = w * .32; c.stroke(); c.restore(); };
// flacher Knochen (Schulterblatt, Becken, Schädel): Verlauf von hell (oben links) nach dunkel
const platte = (c, P, hell = KN.hell, dunkel = KN.dunkel) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  glatt(c, P); const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, hell); g.addColorStop(.55, KN.mitte); g.addColorStop(1, dunkel); c.fillStyle = g; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * px1(c); c.stroke(); };
// Wirbelkörper als abgerundeter Block (Mitte x,y, Winkel a, Länge l, Höhe hh)
const wk = (c, x, y, a, l, hh) => { c.save(); c.translate(x, y); c.rotate(a); L.rr(c, -l / 2, -hh / 2, l, hh, Math.min(l, hh) * .35); const g = c.createLinearGradient(0, -hh / 2, 0, hh / 2); g.addColorStop(0, KN.hell); g.addColorStop(.6, KN.mitte); g.addColorStop(1, KN.dunkel); c.fillStyle = g; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * px1(c); c.stroke(); c.restore(); };
// Zeichnung erst auf eine eigene Ebene legen, damit halbdurchsichtige Haut keine dunkleren Überlappungen bekommt
let EBENE = null;
const ebene = (c, alpha, fn) => { if (alpha >= .999) { fn(c); return; } const cv = c.canvas; if (!EBENE) EBENE = document.createElement('canvas'); if (EBENE.width !== cv.width || EBENE.height !== cv.height) { EBENE.width = cv.width; EBENE.height = cv.height; }
  const e = EBENE.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, EBENE.width, EBENE.height); e.setTransform(c.getTransform()); e.lineJoin = 'round'; fn(e);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = alpha; c.drawImage(EBENE, 0, 0); c.restore(); };
// Herz als Organ (kein Herz-Symbol): Kammern mit Spitze, Vorhof, abgehende Arterie (rot) und zuführende Vene (blau); schlägt mit beat
const herzOrgan = (c, x, y, r, beat) => { const p = px1(c); c.save(); c.translate(x, y); c.scale(r, r); c.rotate(-.35); const k = 1 - .1 * beat; c.lineCap = 'round';
  c.strokeStyle = '#1d4ed8'; c.lineWidth = .36; c.beginPath(); c.moveTo(-.62, -1.35); c.lineTo(-.55, -.45); c.stroke();
  c.strokeStyle = '#7f1d1d'; c.lineWidth = .44; c.beginPath(); c.moveTo(.08, -.5); c.quadraticCurveTo(.05, -1.45, .55, -1.35); c.quadraticCurveTo(.92, -1.25, .88, -.75); c.stroke(); c.strokeStyle = '#dc2626'; c.lineWidth = .32; c.stroke();
  c.beginPath(); c.ellipse(-.5, -.5, .38 * (2 - k), .28 * (2 - k), -.3, 0, 7); c.fillStyle = '#9f1239'; c.fill(); c.strokeStyle = '#4c0519'; c.lineWidth = p / r * 1.2; c.stroke(); /* Vorhof */
  c.save(); c.scale(k, k); c.beginPath(); c.moveTo(-.78, -.42); c.bezierCurveTo(-1, .25, -.4, .9, .12, 1.18); c.bezierCurveTo(.62, .72, .98, .05, .76, -.52); c.quadraticCurveTo(0, -.8, -.78, -.42); c.closePath();
  const g = c.createRadialGradient(-.25, -.2, .05, 0, .1, 1.2); g.addColorStop(0, '#fca5a5'); g.addColorStop(.55, '#dc2626'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4c0519'; c.lineWidth = p / r * 1.2; c.stroke();
  c.strokeStyle = 'rgba(253,230,138,.85)'; c.lineWidth = .07; c.beginPath(); c.moveTo(.05, -.55); c.quadraticCurveTo(.25, .3, .12, 1.05); c.stroke(); c.restore(); /* Herzkranzgefäß an der Kammergrenze */
  c.restore(); };
// ---------------------------------------------------------------------
// Naturgetreue Oberflächen (neu 22. 11. 2026): Rundung über Innenschatten, Licht von oben links – ganz ohne Weichzeichner,
// weil die Haut in jeder Zeichenschleife neu gemalt wird. Farben als 'r,g,b'.
// ---------------------------------------------------------------------
// Rundung: der Rand einer Form wird nach innen weich abgedunkelt (oder aufgehellt); pfad() setzt den Umriss
const rund = (c, pfad, breite, rgb = '20,14,6', staerke = .5, stufen = 5) => { c.save(); pfad(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = `rgba(${rgb},${staerke / stufen})`; for (let i = stufen; i >= 1; i--) { c.lineWidth = breite * 2 * i / stufen; c.stroke(); } c.restore(); };
// weiches Band entlang eines offenen Linienzugs (Rückenfärbung, heller Bauch, Glanzstreifen, Schlagschatten)
const kante = (c, P, breite, rgb, staerke, stufen = 5) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; glatt(c, P, false); c.strokeStyle = `rgba(${rgb},${staerke / stufen})`; for (let i = stufen; i >= 1; i--) { c.lineWidth = breite * 2 * i / stufen; c.stroke(); } c.restore(); };
// weicher Fleck (Glanzlicht, Schatten, Farbwolke)
const fleck = (c, x, y, rx, ry, rgb, a, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a * .45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
// Licht von oben, Eigenschatten unten (innerhalb der Form)
const lichtO = (c, pfad, y0, y1, hell = .2, dunkel = .3) => { c.save(); pfad(); c.clip(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,255,255,${hell})`); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(.58, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${dunkel})`); c.fillStyle = g; c.fillRect(-5000, -5000, 10000, 10000); c.restore(); };
// Auge: dunkler Lidrand, Iris mit Verlauf, Pupille (px/py = Halbachsen als Anteil), Glanzlicht und Gegenlicht
const augeN = (c, x, y, r, iris, o = {}) => { c.fillStyle = o.lid || 'rgba(18,12,6,.9)'; c.beginPath(); c.arc(x, y, r * 1.14, 0, 7); c.fill();
  const g = c.createRadialGradient(x - r * .15, y - r * .2, r * .1, x, y, r); g.addColorStop(0, iris[0]); g.addColorStop(.62, iris[1]); g.addColorStop(1, iris[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = '#050403'; c.beginPath(); c.ellipse(x, y, r * (o.px || .52), r * (o.py || .52), 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.ellipse(x - r * .32, y - r * .36, r * .22, r * .15, -.6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x + r * .34, y + r * .36, r * .1, 0, 7); c.fill(); };
// Gliedmaße als Band um eine Mittellinie P mit den Breiten B (je Punkt): liefert den Umriss
const glied = (P0, B0) => { const n0 = P0.length, kap = (p, q, b) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / d * b * .75, p[1] + (p[1] - q[1]) / d * b * .75]; }, P = [kap(P0[0], P0[1], B0[0]), ...P0, kap(P0[n0 - 1], P0[n0 - 2], B0[n0 - 1])], B = [B0[0] * .62, ...B0, B0[n0 - 1] * .62], A = [], U = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]); A.push([p[0] + Math.sin(an) * B[i], p[1] - Math.cos(an) * B[i]]); U.push([p[0] - Math.sin(an) * B[i], p[1] + Math.cos(an) * B[i]]); }); return [...A, ...U.reverse()]; };

// =====================================================================
// FISCHE: Bachforelle (schlank, Fettflosse, rote Punkte) und Karpfen (hochrückig, große Schuppen, Barteln, lange Rückenflosse)
// =====================================================================
const FI = {
  forelle: { oben: [[6, 31], [7.5, 28.6], [11, 25.6], [16, 23], [22, 21], [30, 19.6], [40, 18.8], [50, 19.2], [58, 20.6], [66, 23.2], [73, 25.8], [79.5, 27.5]],
    unten: [[79.5, 34.5], [74, 36.4], [67, 38.6], [60, 40.6], [52, 42.2], [44, 43], [36, 43], [28, 42.2], [21, 40.6], [15, 38.4], [10.5, 35.6], [7.5, 33.4]],
    rueck: { b: [[38.5, 19], [50.5, 19.4]], r: [[39.5, 12.8], [41.5, 10.6], [44.5, 11.6], [48, 14.6], [50.8, 18.4]], n: 11 },
    after: { b: [[63.4, 39.4], [70.4, 37.4]], r: [[64.6, 45.2], [66.6, 45.6], [69.2, 42], [71, 38.6]], n: 9 },
    bauch: { b: [[45, 43], [49.4, 42.8]], r: [[48, 47.6], [51, 48.6], [52.4, 47.4], [51, 44.8]], n: 8 },
    brust: { b: [[23.6, 37.2], [24.4, 39.6]], r: [[29, 38.6], [33.4, 41.2], [32.4, 42.8], [28, 42.4], [25.2, 40.6]], n: 11 },
    schwanz: { b: [[79.5, 27.6], [79.5, 34.4]], r: [[85, 24.4], [90, 21.6], [95.6, 19.6], [96, 23], [94.2, 27.4], [93.4, 31], [94.2, 34.6], [96, 39], [95.6, 42.4], [90, 40.6], [85, 37.6]], n: 18 },
    fett: [[67.8, 24], [68.8, 21.8], [71.2, 21.4], [73, 25]],
    ws: [[22.4, 28.6], [40, 28.4], [60, 29.2], [79.6, 30.8]], nw: 44, kf: 1, auge: [13.5, 27.6, 2.1], rippenBis: 61, becken: 0,
    farben: ['#58622c', '#98923f', '#d4bd6a', '#f3e9c8'], schuppe: [.62, 1, 1.05], flosse: 'rgba(170,150,80,.78)', flosseU: 'rgba(196,170,96,.78)', iris: '#d4a017',
    mund: { o: [[7.2, 31.4], [10, 32.2], [14.4, 32.6]], u: [[7.4, 31.8], [10, 32.7], [14.4, 33]], p: [14.8, 33] }, seite: [[22.6, 27.6], [40, 27.4], [60, 28.6], [79, 30.6]] },
  karpfen: { oben: [[6.4, 30.6], [7.8, 28], [11, 24.6], [16, 21], [22, 17.6], [30, 14.6], [38, 13.2], [46, 13.4], [54, 15], [62, 18.4], [70, 22.6], [79.5, 26.8]],
    unten: [[79.5, 35], [73, 37.8], [66, 40.6], [58, 43.4], [50, 45.2], [42, 46], [34, 45.8], [27, 44.6], [20, 42.4], [14.5, 39.6], [10, 36.4], [7.4, 33.2]],
    rueck: { b: [[36, 13.4], [62.5, 18.6]], r: [[37.4, 7], [39.8, 6.2], [44, 8.6], [52, 11.2], [59.6, 15], [62.8, 18.2]], n: 20 },
    after: { b: [[64.6, 41.1], [70.8, 38.7]], r: [[65.4, 47.2], [67.4, 47.6], [70.4, 43.4], [71.6, 39.2]], n: 8 },
    bauch: { b: [[44.4, 45.8], [48.6, 45.4]], r: [[47.6, 51], [50.8, 51.6], [51.8, 50], [50, 47.2]], n: 9 },
    brust: { b: [[22.8, 39.4], [23.6, 41.6]], r: [[28, 41.2], [32.6, 44.4], [31.4, 46.2], [26.6, 45], [24, 42.6]], n: 14 },
    schwanz: { b: [[79.5, 26.9], [79.5, 34.9]], r: [[85, 23.6], [91, 20.4], [96.6, 18.4], [95.4, 23.4], [92.6, 28], [90.6, 31], [92.6, 34], [95.4, 38.6], [96.6, 43.6], [91, 41.6], [85, 38.4]], n: 18 },
    ws: [[22.4, 27.4], [40, 26.2], [60, 27.6], [79.6, 30.8]], nw: 36, kf: 1.18, auge: [13.5, 27, 2.0], rippenBis: 63, becken: 2.8,
    farben: ['#4c4620', '#92762a', '#d0a640', '#f1dfaa'], schuppe: [1.75, 2.7, 2.75], flosse: 'rgba(120,95,55,.8)', flosseU: 'rgba(200,110,70,.75)', iris: '#c8a03c',
    mund: { o: [[7.4, 31.6], [9, 32.4], [11, 32.9]], u: [[7.6, 32], [9.2, 32.8], [11, 33.3]], p: [11.4, 33.3] }, seite: [[24, 27.6], [40, 27.8], [60, 29], [79, 31]] }
};
Object.values(FI).forEach(F => { F.untenAuf = F.unten.slice().reverse(); });
const DECKEL = [[20, 23.5], [24, 29], [24.5, 33.5], [21.5, 39.5]];
const kopfT = (c, F) => { c.translate(0, 31); c.scale(1, F.kf); c.translate(0, -31); };
const kY = (F, y) => 31 + (y - 31) * F.kf;
const fischTf = t => p => [79.5 + (p[0] - 79.5) * t.fx, p[1]];
const flosse = (c, Fl, farbe, tf) => { const T = tf || (p => p), b0 = T(Fl.b[0]), b1 = T(Fl.b[1]), R = Fl.r.map(T); glatt(c, [b0, ...R, b1], false); c.closePath(); c.fillStyle = farbe; c.fill(); c.strokeStyle = 'rgba(40,30,10,.35)'; c.lineWidth = .12; c.stroke(); };
const strahlen = (c, Fl, farbe, w, tf) => { const T = tf || (p => p), b0 = T(Fl.b[0]), b1 = T(Fl.b[1]), R = Fl.r.map(T); c.strokeStyle = farbe; c.lineWidth = w; c.lineCap = 'round';
  for (let k = 0; k <= Fl.n; k++) { const q = k / Fl.n, a = lerp(b0, b1, q), e = aufLinie(R, Math.min(.999, Math.max(.001, q))); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + e[0]) / 2 + .25, (a[1] + e[1]) / 2, e[0], e[1]); c.stroke(); } };
const fischUmriss = (c, F) => glatt(c, [...F.oben, ...F.unten]);

// Flosse: durchscheinende Haut zwischen Flossenstrahlen, an der Basis kräftiger gefärbt
const flosseN = (c, Fl, f0, f1, tf, w = .1) => { const T = tf || (p => p), b0 = T(Fl.b[0]), b1 = T(Fl.b[1]), R = Fl.r.map(T), bm = lerp(b0, b1, .5), sp = R.reduce((a, p) => [a[0] + p[0] / R.length, a[1] + p[1] / R.length], [0, 0]);
  const form = () => { glatt(c, [b0, ...R, b1], false); c.closePath(); };
  form(); const g = c.createLinearGradient(bm[0], bm[1], bm[0] + (sp[0] - bm[0]) * 2.1, bm[1] + (sp[1] - bm[1]) * 2.1); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fill();
  c.save(); c.clip(); strahlen(c, Fl, 'rgba(255,250,225,.2)', w * 2.6, tf); strahlen(c, Fl, 'rgba(40,30,10,.42)', w, tf); kante(c, [b0, bm, b1], 1.5, '30,24,8', .42, 3); c.restore();
  form(); c.strokeStyle = 'rgba(40,30,10,.5)'; c.lineWidth = .13; c.stroke(); };

const fischHaut = (c, F, t, art) => { const tf = fischTf(t), zf = L.zufall(art === 'karpfen' ? 5 : 11), kar = art === 'karpfen', o = x => interp(F.oben, x), u = x => interp(F.untenAuf, x), hmax = F.unten[6][1] - F.oben[6][1];
  const koerper = () => fischUmriss(c, F);
  const FL = kar ? { o: ['rgba(74,68,40,.96)', 'rgba(116,104,68,.8)'], s: ['rgba(100,78,46,.96)', 'rgba(160,96,62,.82)'], u: ['rgba(172,92,54,.95)', 'rgba(218,138,90,.76)'] } : { o: ['rgba(98,96,48,.95)', 'rgba(154,144,86,.74)'], s: ['rgba(106,100,52,.96)', 'rgba(160,148,90,.78)'], u: ['rgba(186,154,78,.95)', 'rgba(230,206,134,.76)'] };
  // unpaare Flossen hinter dem Körper; die Schwanzflosse schlägt seitlich (in der Seitenansicht wird sie dabei schmaler)
  flosseN(c, F.schwanz, FL.s[0], FL.s[1], tf); flosseN(c, F.rueck, FL.o[0], FL.o[1]);
  if (!kar) { c.fillStyle = 'rgba(25,20,10,.72)'; for (let k = 0; k < 12; k++) { c.beginPath(); c.ellipse(40.6 + zf() * 8.4, 13.6 + zf() * 4.8, .3 + zf() * .16, .26, zf() * 3, 0, 7); c.fill(); } } /* Punkte auf der Rückenflosse */
  if (F.fett) { glatt(c, F.fett); fuell(c, '#7b7a3c', 'rgba(40,30,10,.45)', .12); strich(c, [[68.7, 22.1], [70.4, 21.3], [72.3, 23.5]], '#d2491c', .34); fleck(c, 69.8, 22.9, 1.3, .8, '255,255,255', .3); } /* Fettflosse mit rotem Saum */
  flosseN(c, F.after, FL.u[0], FL.u[1]); flosseN(c, F.bauch, FL.u[0], FL.u[1]);
  if (!kar) [F.after, F.bauch].forEach(Fl => { strich(c, [Fl.b[0], lerp(Fl.b[0], Fl.r[0], .5), Fl.r[0]], 'rgba(255,255,248,.9)', .32); }); /* weißer Vorderrand der Bauch- und Afterflosse */
  // Körper: Grundfarbe, dann Rücken dunkel und Bauch hell entlang der Körperlinie
  koerper(); const g = c.createLinearGradient(0, F.oben[6][1] - 1, 0, F.unten[6][1]); F.farben.forEach((f, i) => g.addColorStop([0, .3, .6, 1][i], f)); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  kante(c, F.oben, kar ? 7.5 : 5.6, kar ? '46,40,16' : '50,56,24', .66, 14); kante(c, F.unten, kar ? 6.5 : 5.2, kar ? '248,234,186' : '252,246,226', .62, 12);
  // Schuppen in Reihen, die dem Körper folgen und zum Schwanzstiel kleiner werden; der Kopf ist schuppenlos
  c.save(); c.beginPath(); c.moveTo(20.3, 0); DECKEL.forEach(p => c.lineTo(p[0] + .3, kY(F, p[1]))); c.lineTo(21.5, 60); c.lineTo(100, 60); c.lineTo(100, 0); c.closePath(); c.clip();
  const XS = []; for (let x = 20.2; x < 81; x += F.schuppe[1] * Math.max(.5, (u(x) - o(x)) / hmax)) XS.push(x);
  const reihen = Math.round(hmax / F.schuppe[2]), boegen = (dx, rf, a0) => { c.beginPath(); for (let j = 0; j < reihen; j++) { const v = (j + .5) / reihen; for (let k = 0; k < XS.length - 1; k++) { const x = (j % 2 ? (XS[k] + XS[k + 1]) / 2 : XS[k]) + dx, yo = o(x), hh = u(x) - yo, rr = F.schuppe[0] * rf * Math.max(.5, hh / hmax), y = yo + hh * v; c.moveTo(x + rr * Math.cos(a0), y - rr * Math.sin(a0)); c.arc(x, y, rr, -a0, a0); } } };
  if (kar) { boegen(-.55, .62, .95); c.strokeStyle = 'rgba(255,236,160,.34)'; c.lineWidth = .5; c.lineCap = 'round'; c.stroke(); boegen(.12, 1.04, 1.2); c.strokeStyle = 'rgba(30,20,4,.3)'; c.lineWidth = .5; c.stroke(); boegen(0, 1, 1.2); c.strokeStyle = 'rgba(38,26,6,.72)'; c.lineWidth = .17; c.stroke(); }
  else { boegen(-.14, .8, 1); c.strokeStyle = 'rgba(255,250,215,.13)'; c.lineWidth = .14; c.stroke(); boegen(0, 1, 1.15); c.strokeStyle = 'rgba(36,36,14,.3)'; c.lineWidth = .08; c.stroke(); }
  c.restore();
  if (!kar) { /* Bachforelle: schwarze Tupfen auf Rücken, Flanke und Kiemendeckel; rote Tupfen mit hellem Hof längs der Seite */
    c.fillStyle = 'rgba(20,17,10,.8)'; for (let k = 0; k < 74; k++) { const x = 15.4 + zf() * 62, yo = o(x), hh = u(x) - yo, y = yo + hh * (.07 + zf() * .5), r = (.3 + zf() * .3) * Math.max(.6, hh / hmax); if (Math.hypot(x - F.auge[0], y - F.auge[1]) < 3.4) continue; c.beginPath(); c.ellipse(x, y, r * (1 + zf() * .5), r, zf() * 3, 0, 7); c.fill(); }
    for (let k = 0; k < 14; k++) { const x = 24 + k * 3.9 + zf() * 1.6, y = interp(F.seite, x) + (zf() - .5) * 4.6; fleck(c, x, y, 1.3, 1.3, '226,236,240', .85); c.fillStyle = '#cf2a1c'; c.beginPath(); c.arc(x, y, .42, 0, 7); c.fill(); c.fillStyle = 'rgba(255,200,180,.6)'; c.beginPath(); c.arc(x - .12, y - .14, .13, 0, 7); c.fill(); } }
  c.setLineDash([.6, .4]); strich(c, F.seite, 'rgba(30,25,12,.5)', .17); c.setLineDash([]); strich(c, F.seite.map(p => [p[0], p[1] + .22]), 'rgba(255,250,220,.16)', .14); /* Seitenlinie */
  kante(c, F.oben.slice(3, 11).map(([x, y]) => [x, y + (u(x) - y) * .2]), 1.5, '255,255,255', kar ? .22 : .26, 4); /* nasser Glanz auf der Schulter */
  rund(c, koerper, 1.5, '24,18,6', .42, 7);
  // Kopf: Kiemendeckel als glänzende Knochenplatte; dahinter öffnet sich der Kiemenspalt
  c.save(); kopfT(c, F);
  if (t.ko > .02) { const D2 = DECKEL.map(p => [p[0] + t.ko * .9, p[1]]); glatt(c, [...DECKEL.map(p => [p[0] + t.ko * .35, p[1]]), ...D2.slice().reverse()]); c.fillStyle = '#8f1d1d'; c.fill(); }
  kante(c, DECKEL.map(p => [p[0] + t.ko * .9 + .55, p[1]]), 1, '20,14,6', .34, 3); kante(c, DECKEL.map(p => [p[0] - .8, p[1]]), .9, '255,246,205', .2, 5);
  fleck(c, 20.2, 30.4, 3, 5.6, '255,244,196', kar ? .34 : .28); fleck(c, 11, 28.6, 3.4, 2, '255,250,225', .18); fleck(c, 12.5, 34.6, 5, 1.6, '20,14,6', .16);
  c.restore();
  c.restore();
  koerper(); c.strokeStyle = 'rgba(30,25,10,.6)'; c.lineWidth = .17; c.stroke();
  c.save(); kopfT(c, F); strich(c, DECKEL.map(p => [p[0] + t.ko * .9, p[1]]), 'rgba(40,30,15,.8)', .22); strich(c, [[16.6, 25.4], [17.2, 31], [17.6, 36.6], [19.4, 38.8]], 'rgba(40,30,15,.4)', .16); strich(c, [[16.9, 25.5], [17.5, 31], [17.9, 36.4]], 'rgba(255,250,220,.2)', .14); /* Rand des Kiemendeckels, Vordeckel */
  [0, 1, 2].forEach(k => strich(c, [[17.8 + k * .7, 37.2 + k * .45], [19.8 + k * .5, 39 + k * .35], [21.4 + k * .2, 39.8]], 'rgba(40,30,15,.3)', .12)); c.restore(); /* Kiemenhautstrahlen */
  // Maul (Unterkiefer klappt beim Einatmen auf), Auge, Nasenlöcher, Barteln
  const Mu = F.mund, rot = (p, w) => { const dx = p[0] - Mu.p[0], dy = p[1] - Mu.p[1]; return [Mu.p[0] + dx * Math.cos(w) - dy * Math.sin(w), Mu.p[1] + dx * Math.sin(w) + dy * Math.cos(w)]; };
  const U = Mu.u.map(p => rot(p, -t.mo * .2)); if (t.mo > .02) { glatt(c, [...Mu.o, ...U.slice().reverse()]); c.fillStyle = '#3f1d1d'; c.fill(); }
  strich(c, Mu.o.map(p => [p[0], p[1] - .32]), 'rgba(255,248,215,.22)', .22); strich(c, Mu.o, 'rgba(40,25,15,.85)', .24); strich(c, U, 'rgba(40,25,15,.8)', .22);
  if (kar) { strich(c, [[6.7, 30.6], [6.3, 31.7], [6.9, 32.6]], 'rgba(150,100,70,.9)', .5); /* wulstige Lippe */ [[[7.6, 32.2], [7.1, 33.4], [6.5, 34.3]], [[10.6, 33.4], [11.4, 34.8], [10.8, 36.2], [11.6, 37.3]]].forEach((P, i) => { strich(c, P, '#6f5232', .42 + i * .06); strich(c, P, '#b08a5a', .24 + i * .05); }); }
  const [ex, ey, er] = F.auge; fleck(c, ex, ey, er * 1.9, er * 1.9, '20,14,6', .3); augeN(c, ex, ey, er, ['#fff3c0', F.iris, '#4a360c'], { px: .5, py: .5 });
  c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = .1; c.beginPath(); c.arc(ex, ey, er * .58, 0, 7); c.stroke(); /* heller Ring um die Pupille */
  c.fillStyle = 'rgba(20,15,5,.75)'; [[9.2, ey + .1], [10.1, ey - .1]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, .26, .2, 0, 0, 7); c.fill(); });
  // Brustflosse auf der Körperseite, flattert; darunter ihr Schatten
  const b0 = F.brust.b[0]; c.save(); c.translate(b0[0], b0[1]); c.rotate(Math.sin(t.zeit * 3.2) * .1); c.translate(-b0[0], -b0[1]); c.save(); koerper(); c.clip(); kante(c, [F.brust.b[1], ...F.brust.r.slice(2)].map(p => [p[0] + .2, p[1] + .7]), .9, '20,14,6', .3, 3); c.restore(); flosseN(c, F.brust, FL.u[0], FL.u[1], null, .09); c.restore(); };

// Fischskelett (neu 25. 11. 2026): Schädel aus einzelnen Knochen (Schädeldach, Augenhöhle mit Augenring-Knochen, Ober- und Unterkiefer,
// Vorkiemendeckel, Kiemendeckel, Unterkiemendeckel, Kiemenhautstrahlen), Schultergürtel; gebogene Rippen nur im Rumpf um die Leibeshöhle,
// dahinter untere Dornfortsätze; feine Zwischenmuskelgräten; gegliederte, an der Spitze verzweigte Flossenstrahlen auf Flossenträgern.
const strahlG = (c, Fl, w, tf, ast = true) => { const T = tf || (p => p), b0 = T(Fl.b[0]), b1 = T(Fl.b[1]), R = Fl.r.map(T); c.lineCap = 'round';
  for (let k = 0; k <= Fl.n; k++) { const q = k / Fl.n, a = lerp(b0, b1, q), e = aufLinie(R, Math.min(.999, Math.max(.001, q))), m = [(a[0] + e[0]) / 2 + .25, (a[1] + e[1]) / 2], gab = ast && k > 1 && k < Fl.n;
    const sp = gab ? lerp(a, e, .62) : e; c.strokeStyle = KN.rand; c.lineWidth = w + .1; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(lerp(a, m, .9)[0], lerp(a, m, .9)[1], sp[0], sp[1]); c.stroke(); c.strokeStyle = BEIN; c.lineWidth = w; c.stroke();
    if (gab) { const d = Math.hypot(e[0] - sp[0], e[1] - sp[1]), nx = -(e[1] - sp[1]) / d, ny = (e[0] - sp[0]) / d; c.strokeStyle = BEIN; c.lineWidth = w * .7; [-1, 1].forEach(z => { c.beginPath(); c.moveTo(sp[0], sp[1]); c.lineTo(e[0] + nx * z * .45, e[1] + ny * z * .45); c.stroke(); }); } /* verzweigte Spitze */
    c.strokeStyle = 'rgba(111,92,60,.55)'; c.lineWidth = .05; for (let g = .3; g < .95; g += .1) { const p = lerp(a, e, g), d = Math.hypot(e[0] - a[0], e[1] - a[1]), nx = -(e[1] - a[1]) / d * w * .6, ny = (e[0] - a[0]) / d * w * .6; c.beginPath(); c.moveTo(p[0] - nx, p[1] - ny); c.lineTo(p[0] + nx, p[1] + ny); c.stroke(); } } }; /* Gliederung */
const fischSkelett = (c, F, t, lab, art) => { const tf = fischTf(t), vent = x => interp(F.untenAuf, x), dors = x => interp(F.oben, x), kar = art === 'karpfen';
  // Flossenträger (im Fleisch zwischen den Dornfortsätzen) und Flossenstrahlen
  c.lineCap = 'round';
  for (let k = 0; k <= F.rueck.n; k++) { const a = lerp(F.rueck.b[0], F.rueck.b[1], k / F.rueck.n); bogenK(c, [[a[0], a[1] + .3], [a[0] - .3, a[1] + 2.2], [a[0] - .7, a[1] + 4.6]], .22); }
  for (let k = 0; k <= F.after.n; k++) { const a = lerp(F.after.b[0], F.after.b[1], k / F.after.n); bogenK(c, [[a[0], a[1] - .3], [a[0] - .3, a[1] - 2], [a[0] - .7, a[1] - 4.2]], .22); }
  [F.rueck, F.after, F.bauch].forEach(Fl => strahlG(c, Fl, .17)); strahlG(c, F.schwanz, .18, tf);
  const ws = F.ws, n = F.nw, hz = kar ? 1.9 : 1.45, bz = kar ? 1.3 : 1.05;
  // Zwischenmuskelgräten: feine, schräg nach hinten liegende Knochen in den Muskelscheidewänden (beim Karpfen gegabelt)
  c.save(); c.strokeStyle = 'rgba(239,230,208,.55)'; c.lineWidth = .09;
  for (let k = 2; k < n - 2; k++) { const [x, y] = aufLinie(ws, (k + .5) / n), o = dors(x + 3), u = vent(x + 3);
    c.beginPath(); c.moveTo(x + .6, y - 1); c.lineTo(x + 3.6, y - (y - o) * .42); if (kar) { c.moveTo(x + 2.6, y - (y - o) * .32); c.lineTo(x + 3.4, y - (y - o) * .22); } c.stroke();
    if (x > F.rippenBis - 22) { c.beginPath(); c.moveTo(x + .6, y + 1); c.lineTo(x + 3.4, y + (u - y) * .36); c.stroke(); } }
  c.restore();
  const W = wirbel(c, ws, n, q => hz * (1 - q * .3), q => bz * (1 - q * .2), (k, x, y, a, hh) => {
    bogenK(c, [[x, y - hh / 2], [x + 1.1, y - (y - dors(x + 1.2)) * .5], [x + 2.6, dors(x + 2.6) + 1.3]], .13); /* oberer Dornfortsatz */
    if (x < F.rippenBis && x > 23.4) { const ve = vent(x + 3), yb = ve - (ve - y) * .14; bogenK(c, [[x, y + hh / 2], [x + .2, y + (ve - y) * .62], [x + 3.4, yb]], .17); } /* Rippe: zuerst steil, unten nach hinten gebogen, endet vor der Bauchlinie */
    else if (x >= F.rippenBis) bogenK(c, [[x, y + hh / 2], [x + 1.1, y + (vent(x + 1.2) - y) * .5], [x + 2.4, vent(x + 2.4) - 1.2]], .13); }, true); /* unterer Dornfortsatz */
  c.save(); glatt(c, ws, false); c.strokeStyle = 'rgba(244,114,182,.38)'; c.lineWidth = hz * 2; c.stroke(); c.restore();
  W.forEach(([x, y, a, hh, ww]) => wk(c, x, y, a, ww, hh));
  // Schwanzskelett: fächerförmige Knochenplatten (Hypuralia) tragen die Schwanzflossenstrahlen
  [[[78.4, 30.8], [80.8, 27.4], [81.2, 30.4]], [[78.4, 31], [81.2, 30.8], [81, 34.4]]].forEach(P => { glatt(c, P.map(tf)); fuell(c, KN.mitte, KN.rand, .08); });
  const pb = F.becken; glatt(c, [[44.4, 41.2 + pb], [47.6, 40.4 + pb], [49.6, 42.4 + pb], [45.6, 42.6 + pb]]); fuell(c, KN.mitte, KN.rand, .08); /* Beckenknochen der Bauchflosse */
  c.save(); kopfT(c, F);
  // Schultergürtel: Cleithrum (großer Bogen hinter dem Kiemendeckel), oben mit dem Schädel verbunden
  bogenK(c, [[22.6, 23.4], [24.8, 27.6], [25.4, 33], [24.4, 38], [22.4, 41.2]], .7); bogenK(c, [[20.8, 23.6], [22.6, 23.4]], .45);
  // Schädeldach (Nasen-, Stirn-, Scheitelbein) bis zum Hinterhauptskamm
  platte(c, [[6.8, 30.6], [7.6, 28.6], [9.6, 26.6], [12.6, 24.8], [16, 23.6], [19.4, 22.8], [21.6, 22.6], [22, 23.6], [20.4, 24.8], [17.8, 25.4], [16.2, 26.4], [15.6, 25.4], [13.4, 25.2], [11.2, 26], [9.6, 27.8], [8.6, 30]]);
  strich(c, [[16, 23.9], [19, 23.1], [21.4, 22.8]], 'rgba(255,255,255,.5)', .16); c.strokeStyle = 'rgba(111,92,60,.5)'; c.lineWidth = .08; [[[11.4, 25.4], [11.8, 26.4]], [[15.4, 23.9], [15.6, 25.2]]].forEach(P => { glatt(c, P, false); c.stroke(); }); /* Nähte */
  // Kieferstiel und Gaumen (hinter der Augenhöhle, unter dem Kiemendeckel verborgen) als dunklere Platte
  platte(c, [[15.4, 26.6], [18, 25.6], [18.6, 30], [17.6, 34.6], [15.8, 34.2], [14.6, 31]], KN.mitte, KN.tief);
  // Augenhöhle (hohl) mit Augenring-Knochen darunter und dahinter
  c.beginPath(); c.ellipse(13.5, 27.6, 2.15, 2.05, 0, 0, 7); const ga = c.createRadialGradient(13.9, 28, .2, 13.5, 27.6, 2.2); ga.addColorStop(0, 'rgba(40,30,18,.9)'); ga.addColorStop(1, 'rgba(90,70,44,.75)'); c.fillStyle = ga; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = .1; c.stroke();
  { const P = (a, r) => [13.5 + Math.cos(a) * r, 27.6 + Math.sin(a) * r], A = [], I = []; for (let k = 0; k <= 12; k++) { const a = -.8 + k * .27; A.push(P(a, 3.4 + .4 * Math.sin(k / 12 * Math.PI))); I.push(P(a, 2.2)); }
    c.beginPath(); c.moveTo(...I[0]); A.forEach(p => c.lineTo(...p)); I.slice().reverse().forEach(p => c.lineTo(...p)); c.closePath(); const gr = c.createLinearGradient(10, 25, 16, 31); gr.addColorStop(0, KN.hell); gr.addColorStop(1, KN.dunkel); c.fillStyle = gr; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = .08; c.stroke();
    c.beginPath(); [3, 6, 9].forEach(k => { c.moveTo(...I[k]); c.lineTo(...A[k]); }); c.strokeStyle = 'rgba(111,92,60,.6)'; c.lineWidth = .07; c.stroke(); } /* Augenring-Knochen (Unteraugenknochen) als Bogen unter und hinter der Augenhöhle */
  // Oberkiefer: Zwischenkiefer vorn, langer Oberkieferknochen bis hinter das Auge; Unterkiefer: Zahnbein vorn, Gelenkbein hinten
  const ok = kar ? [[7.2, 31.2], [9.4, 31.6], [11.4, 32.2]] : [[7.2, 31.2], [10, 31.8], [13, 32.3], [15.2, 32.9]];
  bogenK(c, ok, .5); bogenK(c, [[7, 30.6], [8, 31.2], [9.6, 31.4]], .45);
  const uk = kar ? [[7.4, 32.4], [9.6, 33.2], [12.2, 33.8], [14.8, 33.8]] : [[7.4, 32.4], [10, 33.3], [13, 34], [15.6, 34.2]];
  platte(c, [...uk, [uk[3][0] + .4, uk[3][1] + 1.2], [12.4, 35.6], [9.6, 34.6], [7.6, 33.2]]);
  if (!kar) { c.fillStyle = '#fffdf6'; c.strokeStyle = KN.rand; c.lineWidth = .04; for (let x = 7.8; x < 14.4; x += .7) { const yo = interp(ok, x) + .25, yu = interp(uk, x) - .05; [[yo, .55], [yu, -.5]].forEach(([y0, d]) => { c.beginPath(); c.moveTo(x - .14, y0); c.lineTo(x, y0 + d); c.lineTo(x + .14, y0); c.closePath(); c.fill(); c.stroke(); }); } } /* kleine Kegelzähne der Forelle */
  // Vorkiemendeckel (sichelförmig, mit Poren des Seitenlinienkanals)
  glatt(c, [[17.2, 25.6], [18.6, 25.8], [19, 30.6], [18.8, 35.4], [17.4, 37.8], [14.6, 38.2], [14.4, 37.2], [16.6, 36.4], [17.6, 33.4], [17.6, 29.4]]); fuell(c, KN.hell, KN.rand, .08);
  c.fillStyle = 'rgba(111,92,60,.6)'; [[18.2, 28], [18.3, 30.6], [18.2, 33.2], [17.6, 35.6], [16.2, 37.4]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, .17, 0, 7); c.fill(); });
  // Kiemendeckel, Unterkiemendeckel, Zwischenkiemendeckel
  const OP = [[19, 25.4], [21.6, 24.4], [23.8, 27.4], [24.4, 30.8], [23, 33.4], [19.6, 33.6], [19.2, 29.4]];
  platte(c, OP, KN.hell, KN.dunkel); c.save(); glatt(c, OP); c.clip(); c.strokeStyle = 'rgba(111,92,60,.4)'; c.lineWidth = .06; for (let k = 0; k < 9; k++) { const a = -.6 + k * .2; c.beginPath(); c.moveTo(19.4, 25.6); c.lineTo(19.4 + Math.cos(a) * 7, 25.6 + Math.sin(a) * 7); c.stroke(); } c.restore(); /* Streifung vom Gelenk aus */
  platte(c, [[19.4, 33.8], [23, 33.6], [24.2, 32.4], [23.6, 35.8], [21.4, 38.6], [19.2, 37.4]], KN.mitte, KN.dunkel);
  platte(c, [[14.8, 38.4], [17.8, 38], [19.4, 37.8], [18, 39.4], [15, 39.4]], KN.mitte, KN.dunkel);
  for (let k = 0; k < (kar ? 3 : 6); k++) bogenK(c, [[13.6 + k * .35, 38.6 + k * .2], [16 + k * .9, 39.6 + k * .12], [18.4 + k * 1.1, 40 + k * .05]], .16); /* Kiemenhautstrahlen */
  c.restore();
  const b0 = F.brust.b[0]; c.save(); c.translate(b0[0], b0[1]); c.rotate(Math.sin(t.zeit * 3.2) * .1); c.translate(-b0[0], -b0[1]); strahlG(c, F.brust, .15, null, false); c.restore();
  const xs = 50, ys = interp(ws, xs), yr = (ys + vent(40)) / 2;
  lab('Wirbelsäule', xs, ys, 66, 9); lab('Schädel', 11, kY(F, 25.5), 6, 12); lab('Kiemendeckel', 22.4, kY(F, 29), 30, 4); lab('Rippen', 38, yr + 1, 30, 56); lab('Gräten', 56, ys - 3.2, 52, 4);
  lab('Flossenstrahlen', 67, 44, 82, 53); lab('Schultergürtel', 25, kY(F, 35.5), 16, 50); };

const fischAtmung = (c, F, t, lab, art) => { c.save(); kopfT(c, F);
  glatt(c, [[15.4, 24.6], [20, 23.6], [24, 29], [24.4, 33.5], [21.5, 39.4], [15.6, 37.6]]); c.fillStyle = 'rgba(60,10,20,.5)'; c.fill();
  for (let i = 0; i < 4; i++) { const x0 = 15.8 + i * 1.85, A = [[x0 + .6, 25.2 + i * .3], [x0 + 2.3, 31], [x0 + .6, 36.9 - i * .3]];
    c.strokeStyle = `rgba(239,68,68,${.8 + t.beat * .2})`; c.lineWidth = .22; for (let k = 1; k < 20; k++) { const [x, y, a] = aufLinie(A, k / 20), nx = Math.sin(a), ny = -Math.cos(a); c.beginPath(); c.moveTo(x, y); c.lineTo(x + nx * 1.6, y + ny * 1.6); c.stroke(); } /* Kiemenblättchen (nach hinten) */
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .12; for (let k = 1; k < 9; k++) { const [x, y, a] = aufLinie(A, k / 9), nx = Math.sin(a), ny = -Math.cos(a); c.beginPath(); c.moveTo(x, y); c.lineTo(x - nx * .55, y - ny * .55); c.stroke(); } /* Kiemenreusen (nach vorn) */
    strich(c, A, '#f8fafc', .3); }
  c.restore();
  // Atemwasser: Maul auf – Wasser strömt durch die Kiemen – Kiemendeckel auf – Wasser fließt hinaus
  const WP = [[0.5, 31.6], [6.6, 31.8], [12, 31.6], [16.5, 31.2], [20.5, 31.6], [24.6, kY(F, 36.4)], [28.6, kY(F, 41)], [33, kY(F, 44)]];
  for (let k = 0; k < 16; k++) { const q = (k / 16 + t.fluss) % 1, [x, y] = aufLinie(WP, q), j = Math.sin(k * 2.3) * .7; c.fillStyle = q < .5 ? 'rgba(125,211,252,.95)' : 'rgba(148,163,184,.85)'; c.beginPath(); c.arc(x, y + j, .38, 0, 7); c.fill(); }
  const sb = c.createLinearGradient(0, 28, 0, 36); sb.addColorStop(0, 'rgba(241,245,249,.95)'); sb.addColorStop(1, 'rgba(148,163,184,.85)');
  if (art === 'karpfen') { glatt(c, [[27, 29.4], [33, 28.2], [38, 29], [39, 31.6], [34, 33.6], [28.4, 32.8]]); fuell(c, sb, 'rgba(71,85,105,.7)', .15); glatt(c, [[39.8, 29.6], [48, 28.8], [58, 30], [64, 32], [58, 35], [48, 35.6], [41, 33.6]]); fuell(c, sb, 'rgba(71,85,105,.7)', .15); }
  else { glatt(c, [[30, 30.6], [40, 30.2], [52, 30.6], [62, 31.4], [66, 32.6], [62, 34], [50, 34.6], [38, 34.4], [31, 33.4]]); fuell(c, sb, 'rgba(71,85,105,.7)', .15); }
  lab('Kiemen', 19, 29, 22, 5); lab('Wasser mit Sauerstoff', 3.6, 31.6, 9, 46); lab('Schwimmblase (zum Schweben)', 50, 32.4, 56, 56); };

// =====================================================================
// AMPHIBIEN: Grasfrosch (sitzend) und Kaulquappe (Larve mit inneren Kiemen und Hinterbeinknospen)
// =====================================================================
const FR = [[8, 32.2], [8.8, 30.2], [11.5, 28], [14.5, 26.2], [16.4, 23.8], [19.4, 22.6], [22.4, 23.6], [26, 25.4], [32, 25.6], [40, 24.6], [48, 23], [55, 21.6], [60.5, 20.8], [65, 22.4], [69, 26], [71, 30], [71.2, 34], [69.5, 38], [64, 41.6], [56, 43.6], [46, 44.2], [36, 43.6], [28, 42], [21, 39], [16, 37.2], [12, 35.4], [9.2, 33.6]];
const frRumpf = t => FR.map((p, i) => i >= 23 && i <= 25 ? [p[0], p[1] + t.kehle * [.45, .9, .5][i - 23]] : p);
const FR_OS = [[63.6, 27.6], [70.4, 30.6], [69.6, 36.6], [62, 41.6], [53.6, 45.6], [50, 45.6], [49.6, 43], [56, 38.4]];
const FR_US = [[49.4, 44.6], [51.6, 42.6], [60, 44], [68.6, 47], [71.4, 49.4], [70.8, 51.6], [68, 51.8], [60, 49.6], [51.6, 47.6]];
const FR_FUSS = [[71.2, 50.4], [71.6, 53], [68.6, 54.4], [62, 54.8], [55, 54.9], [48, 55.2], [43, 55.3], [42.6, 54.8], [47, 54.2], [54, 53.6], [60, 52.8], [66, 51.6]];
const FR_OA = [[27.4, 35.6], [31, 36.4], [32.6, 44.6], [31, 46.6], [28.8, 45.4]], FR_UA = [[29.4, 45], [32.4, 46.4], [28.6, 53], [26.6, 54.2], [25.4, 53.2]];
const FR_FINGER = [[21.6, 55], [23.2, 55.5], [25.2, 55.65], [27.4, 55.6]], FR_ZEHEN = [[42.8, 55], [45, 54.3], [47.6, 55.4], [50.8, 54.7], [53, 55.3]];
// Gliedmaße malen: Band um die Mittellinie, Licht von oben, Rundung, Glanzstreifen; o.muster malt z. B. Querbänder hinein
const gliedM = (c, P, B, f0, f1, o = {}) => { const U = glied(P, B), pf = () => glatt(c, U); let y0 = 1e9, y1 = -1e9; U.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
  pf(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fill();
  c.save(); pf(); c.clip(); if (o.muster) o.muster(); if (o.glanz) kante(c, P.map((p, i) => [p[0] - B[i] * .2, p[1] - B[i] * .42]), Math.max(...B) * .3, '255,255,255', o.glanz, 4); c.restore();
  rund(c, pf, o.tiefe || Math.max(...B) * .6, o.schatten || '30,20,8', o.s || .5, 6);
  pf(); c.strokeStyle = o.rand || 'rgba(40,28,16,.55)'; c.lineWidth = o.lw || .13; c.stroke(); };
// Beine des Grasfroschs als Muskelbänder um die Knochen: Oberschenkel, Unterschenkel, Fußwurzel, Oberarm, Unterarm
const FR_BEIN = { os: [[[70.2, 32], [64.4, 34.6], [57.4, 39.4], [51.4, 44.2]], [3.5, 5, 4.3, 2.5]], us: [[[51.4, 44.9], [57, 46.9], [63.5, 48.5], [69.6, 50.3]], [2.1, 3, 2.3, 1.4]], fw: [[[70.2, 50.7], [66, 52.4], [62.2, 53.9]], [1.45, 1.1, .95]],
  oa: [[[30.4, 34.8], [32, 38.8], [33.2, 42.4]], [2.5, 2, 1.4]], ua: [[[33.2, 42.8], [31.4, 47.6], [28.2, 52.6]], [1.4, 1.55, .8]] }; /* Oberarm schräg nach hinten zum Ellenbogen, Unterarm nach vorn zur Hand (Korrektur 25. 11. 2026) */
const froschHaut = (c, t) => { const zf = L.zufall(21), B = FR_BEIN, rand = 'rgba(40,28,16,.6)';
  const querband = (P, Bb, n, a0) => () => { c.strokeStyle = 'rgba(54,36,18,.55)'; c.lineCap = 'butt'; const w = Math.max(...Bb) * 1.4; for (let k = 0; k < n; k++) { const [x, y, a] = aufLinie(P, (k + .6) / n); c.lineWidth = .85 + (k % 2) * .3; c.beginPath(); c.moveTo(x + Math.sin(a + a0) * w, y - Math.cos(a + a0) * w); c.lineTo(x - Math.sin(a + a0) * w, y + Math.cos(a + a0) * w); c.stroke(); } };
  // Zehen: lange, spitz zulaufende Glieder; am Hinterfuß dazwischen die Schwimmhaut
  const zehen = (von, Z, f, w, haut) => { if (haut) { c.beginPath(); c.moveTo(...von); c.lineTo(...Z[0]); for (let i = 0; i < Z.length - 1; i++) { const m = lerp(lerp(Z[i], Z[i + 1], .5), von, .22); c.quadraticCurveTo(m[0], m[1], ...Z[i + 1]); } c.closePath(); c.fillStyle = haut; c.fill(); c.strokeStyle = 'rgba(40,28,16,.35)'; c.lineWidth = .08; c.stroke(); }
    Z.forEach(p => { const m = lerp(von, p, .5); glatt(c, glied([von, [m[0], m[1] - .15], p], [w, w * .72, w * .42])); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(40,28,16,.4)'; c.lineWidth = .07; c.stroke(); c.beginPath(); c.arc(p[0], p[1], w * .62, 0, 7); c.fillStyle = f; c.fill(); }); };
  const K = frRumpf(t), rumpf = () => glatt(c, K);
  // abgewandtes Vorderbein und abgewandter Hinterfuß (im Schatten)
  c.save(); c.translate(2.8, -.5); gliedM(c, B.ua[0], B.ua[1].map(b => b * .85), '#5c4229', '#4a3420'); zehen([27.8, 53.7], FR_FINGER, '#4a3420', .42); c.restore();
  c.save(); c.translate(4.2, -.7); zehen([62.2, 53.9], FR_ZEHEN, '#4a3420', .5, 'rgba(66,46,28,.75)'); c.restore();
  // Rumpf: gelbbraun, Rücken dunkler, Bauch weißlich
  rumpf(); const g = c.createLinearGradient(0, 21, 0, 45); g.addColorStop(0, '#8a6638'); g.addColorStop(.4, '#ad8650'); g.addColorStop(.72, '#d3b884'); g.addColorStop(1, '#f0e8d0'); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  kante(c, K.slice(1, 16), 4.2, '92,62,30', .5, 12); kante(c, K.slice(17, 27), 3.6, '250,244,226', .6, 12);
  for (let k = 0; k < 13; k++) { const x = 30 + zf() * 38, y = 24 + zf() * 11.5, r = .5 + zf() * .8; c.fillStyle = 'rgba(52,34,16,.5)'; c.beginPath(); for (let j = 0; j < 3; j++) { const dx = (zf() - .5) * r * 1.8, dy = (zf() - .5) * r; c.moveTo(x + dx + r, y + dy); c.ellipse(x + dx, y + dy, r * (.7 + zf() * .5), r * (.45 + zf() * .3), zf() * 3, 0, 7); } c.fill(); } /* dunkle Flecken */
  c.fillStyle = 'rgba(120,100,80,.28)'; for (let k = 0; k < 46; k++) { c.beginPath(); c.ellipse(16 + zf() * 50, 37.5 + zf() * 6.5, .3 + zf() * .5, .22 + zf() * .25, zf() * 3, 0, 7); c.fill(); } /* marmorierter Bauch */
  glatt(c, [[21.6, 25.4], [25, 25], [28.6, 26.4], [29.8, 29.4], [28, 32.2], [24, 33.2], [21.2, 32.6], [20.4, 29]]); c.fillStyle = 'rgba(54,34,18,.3)'; c.fill(); glatt(c, [[22, 25.8], [25, 25.5], [28, 26.8], [29, 29.4], [27.4, 31.8], [24, 32.7], [21.7, 32.1], [21, 29]]); c.fillStyle = 'rgba(50,30,16,.88)'; c.fill(); /* dunkler Schläfenfleck des Grasfroschs */
  const DL = [[23, 26], [30, 27.4], [40, 26.7], [50, 25], [59, 23.3], [65.6, 25.6]]; kante(c, DL.map(p => [p[0], p[1] + .7]), .8, '50,32,14', .32, 4); strich(c, DL, 'rgba(216,186,130,.85)', .34); strich(c, DL.map(p => [p[0], p[1] - .1]), 'rgba(255,244,214,.35)', .1); /* Drüsenleiste: heller Wulst mit Schatten darunter */
  c.fillStyle = 'rgba(255,240,205,.22)'; for (let k = 0; k < 90; k++) { c.beginPath(); c.arc(12 + zf() * 58, 23 + zf() * 14, .14 + zf() * .1, 0, 7); c.fill(); } /* feine Körnung der Haut */
  kante(c, [[26, 28.8], [34, 30], [44, 29], [54, 27], [62, 26]], 1.2, '255,255,255', .2, 5); [[13.6, 28.4, 2.2, .6], [63, 23.4, 2.4, .7], [45, 24.6, 3, .5]].forEach(([x, y, a, b]) => fleck(c, x, y, a, b, '255,255,255', .5, -.12)); /* feuchter Glanz */
  rund(c, rumpf, 1.6, '36,22,8', .45, 7);
  kante(c, B.os[0].map(p => [p[0] - 1.3, p[1] - .7]), 5.2, '30,18,6', .34, 7); kante(c, B.oa[0].map(p => [p[0] + 1.3, p[1] + .3]), 3, '30,18,6', .3, 6); /* Schlagschatten der Beine auf der Flanke */
  c.restore();
  rumpf(); c.strokeStyle = rand; c.lineWidth = .16; c.stroke();
  // nahes Hinterbein: Fuß mit Schwimmhäuten, Fußwurzel, Unterschenkel, darüber der kräftige Oberschenkel (gebändert)
  zehen([62.2, 53.9], FR_ZEHEN, '#8a6840', .5, 'rgba(150,114,70,.74)');
  gliedM(c, ...B.fw, '#a07a48', '#86643c');
  gliedM(c, ...B.us, '#a8804c', '#8a683e', { muster: querband(B.us[0], B.us[1], 4, .25), glanz: .3 });
  c.save(); glatt(c, glied(...B.us)); c.clip(); kante(c, B.os[0].map(p => [p[0] + .8, p[1] + 1.6]), 4.6, '30,18,6', .3, 6); c.restore();
  gliedM(c, ...B.os, '#b48e56', '#92703f', { muster: querband(B.os[0], B.os[1], 4, -.2), glanz: .34 });
  // nahes Vorderbein
  zehen([27.8, 53.7], FR_FINGER, '#94703f', .42); gliedM(c, ...B.ua, '#a8804c', '#8a683e', { glanz: .25 }); gliedM(c, ...B.oa, '#b08a54', '#987444', { glanz: .3 });
  fleck(c, 30.2, 33.6, 3.2, 2.5, '178,142,90', .95); /* Schulter geht weich in den Rumpf über */
  c.fillStyle = 'rgba(255,255,255,.45)'; [[60, 38.4], [56.6, 46], [30.2, 40], [66, 33]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, .22, 0, 7); c.fill(); }); /* Schleimtröpfchen */
  // Kopf: heller Oberlippenstreifen, Maulspalte, Nasenloch, Trommelfell, vorgewölbtes Auge mit waagerechter Pupille
  strich(c, [[9.6, 31.8], [15, 32.4], [21, 32.8], [25, 33.3]], 'rgba(240,228,196,.7)', .45);
  strich(c, [[8.4, 32.4], [14, 33], [20.6, 33.4], [24.6, 33.9]], 'rgba(40,28,16,.85)', .22);
  c.fillStyle = 'rgba(30,20,12,.85)'; c.beginPath(); c.ellipse(10.6, 28.8, .36, .26, -.3, 0, 7); c.fill(); fleck(c, 10.4, 28.4, .8, .4, '255,240,210', .4);
  c.beginPath(); c.arc(25.2, 29.2, 1.6, 0, 7); const gt = c.createRadialGradient(24.8, 28.8, .2, 25.2, 29.2, 1.6); gt.addColorStop(0, '#9a7448'); gt.addColorStop(1, '#6a4a2a'); c.fillStyle = gt; c.fill(); c.strokeStyle = 'rgba(30,18,8,.8)'; c.lineWidth = .16; c.stroke(); c.strokeStyle = 'rgba(255,236,200,.35)'; c.lineWidth = .1; c.beginPath(); c.arc(25.2, 29.2, 1.15, 3.4, 5.2); c.stroke(); /* Trommelfell */
  fleck(c, 19.3, 26.2, 3.6, 3.2, '40,24,10', .5); augeN(c, 19.3, 25.8, 2.2, ['#f8e09a', '#c99c34', '#6b4a14'], { px: .62, py: .3, lid: '#3e2a16' });
  c.strokeStyle = 'rgba(90,60,16,.5)'; c.lineWidth = .12; c.beginPath(); c.arc(19.3, 25.8, 1.6, .5, 2.6); c.stroke(); /* dunkle Zeichnung in der unteren Iris */
  c.beginPath(); c.ellipse(19.3, 25.8, 2.55, 2.55, 0, Math.PI * 1.2, Math.PI * 1.8); c.closePath(); c.fillStyle = '#84623a'; c.fill(); c.strokeStyle = 'rgba(40,26,12,.8)'; c.lineWidth = .14; c.stroke(); fleck(c, 18.8, 23.8, 1.4, .4, '255,244,215', .5); /* Oberlid */ };

// Froschskelett neu 16. 11. 2026, Knochenformen nach der gemeinfreien Tafel „Skeleton of Rana esculenta“ (G. A. Boulenger; grafiken/Rana_skeleton.png, PD) in die Seitenansicht übertragen.
const froschSkelett = (c, t, lab) => { const al = c.globalAlpha;
  // abgewandtes Vorderbein (blass)
  c.globalAlpha = al * .45; kn(c, 33, 36.6, 34, 45, .85, .8, .75); kn(c, 34, 45.2, 29.8, 52.8, .75, .7, .6); c.globalAlpha = al;
  // Wirbelsäule: 8 Rumpfwirbel + Kreuzbeinwirbel, dahinter der Steißbeinstab (Urostyl)
  c.save(); glatt(c, [[26.8, 28.4], [42, 26.2], [57.4, 23.4], [60, 22.8], [71.4, 29.6]], false); c.strokeStyle = 'rgba(244,114,182,.35)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.restore();
  kn(c, 61.2, 23.4, 71.4, 29.8, .95, .9, .45); /* Steißbeinstab */
  for (let k = 0; k < 8; k++) { const q = k / 7.6, x = 27.6 + q * 29.6, y = 28.6 - q * 5, a = Math.atan2(-5, 29.6); kn(c, x, y - .5, x - .3, y - 1.6, .45, .35, .25); wk(c, x, y, a, 3, 1.7); knopf(c, x, y + .1, .75, .5, a); } /* Wirbel mit Querfortsätzen */
  wk(c, 59.8, 23.2, -.4, 3, 1.9); knopf(c, 59.8, 23.4, 1.3, .8, .5); /* Kreuzbeinwirbel mit breiten Querfortsätzen */
  // Becken: langes Darmbein bis zur Hüftpfanne
  kn(c, 60.6, 23.8, 70.1, 31.6, 1.05, .9, 1.3); knopf(c, 70.4, 32.4, 2.1, 1.9); c.strokeStyle = KN.tief; c.lineWidth = .3; c.beginPath(); c.arc(70.4, 32.4, 1, 0, 7); c.stroke();
  // Schädel: flach, riesige Augenhöhle, Oberkiefer mit kleinen Zähnen, Trommelfellring
  platte(c, [[9.6, 29.6], [12, 28], [17, 27.2], [22, 27.2], [25.6, 27.8], [26.8, 29.4], [25.6, 30.8], [22, 29.8], [17, 29.6], [12, 30.6]]); /* Schädeldach */
  c.beginPath(); c.ellipse(19.2, 31, 3.7, 2.1, 0, 0, 7); c.fillStyle = 'rgba(30,22,14,.82)'; c.fill(); /* Augenhöhle */
  bogenK(c, [[8.8, 32.2], [14, 33.1], [20, 33.5], [24.2, 33.5]], .7); c.fillStyle = '#fff'; for (let x = 9.6; x < 20; x += .55) c.fillRect(x, 33.2 + (x - 9) * .03, .16, .32); /* Oberkiefer mit Zähnchen */
  kn(c, 25.8, 29.6, 24.2, 33.4, .65, .6, .55); knopf(c, 9.2, 31.8, .9, 1.2); c.fillStyle = '#241a10'; c.beginPath(); c.ellipse(10.4, 30.4, .55, .4, 0, 0, 7); c.fill(); /* Schuppenbein, Zwischenkiefer, Nasenöffnung */
  bogenK(c, [[8.8, 33.1], [15, 34.1], [24.2, 34]], .55); /* Unterkiefer */
  c.strokeStyle = KNORPEL_F; c.lineWidth = .4; c.beginPath(); c.arc(25.4, 29.6, 1.45, 0, 7); c.stroke(); c.strokeStyle = KNORPEL_R; c.lineWidth = .08; c.stroke(); /* Knorpelring des Trommelfells */
  knopf(c, 27.2, 29.6, .7);
  // Schultergürtel: Knorpelplatte, Schulterblatt, Rabenbein, Brustbein (keine Rippen!)
  glatt(c, [[30.2, 25.8], [33.2, 26.2], [32.6, 29.8], [30.6, 30]]); c.fillStyle = KNORPEL_F; c.fill(); c.strokeStyle = KNORPEL_R; c.lineWidth = .1; c.stroke();
  kn(c, 31.6, 29.8, 30.2, 34.8, .9, .7, .8); kn(c, 30.2, 35.2, 25.8, 40, .6, .55, .5); glatt(c, [[22.2, 40.2], [26.4, 40.4], [27, 41.6], [22.6, 41.4]]); c.fillStyle = KNORPEL_F; c.fill(); c.strokeStyle = KNORPEL_R; c.stroke();
  // Vorderbein: Oberarm, Unterarm (Elle und Speiche verwachsen), 4 Finger
  kn(c, 30.4, 35.2, 33.1, 42.6, 1, .95, .9, .02); kn(c, 33.1, 42.9, 28, 52.8, .85, .8, .7); strich(c, [[32.1, 45.4], [29, 50.8]], 'rgba(111,92,60,.6)', .1);
  knopf(c, 27.8, 53.6, .75, .5); FR_FINGER.forEach((p, i) => zehenKette(c, [27.8, 53.8], p, i < 2 ? 2 : 3, .3)); /* 4 Finger (2, 2, 3, 3 Glieder) */
  // Hinterbein: Oberschenkel, Unterschenkel (Schien- und Wadenbein verwachsen), 2 verlängerte Fußwurzelknochen, 5 Zehen
  kn(c, 70.2, 32.6, 50.8, 44.4, 1, .95, .95, .02); kn(c, 50.8, 44.6, 69.8, 50.3, 1.05, 1, .95); strich(c, [[53.6, 45.8], [66.6, 49.4]], 'rgba(111,92,60,.65)', .12);
  kn(c, 69.6, 50.9, 62.4, 53.4, .5, .65, .55); kn(c, 70.3, 51.8, 62.8, 54.3, .42, .6, .5); /* Sprungbein und Fersenbein */
  knopf(c, 62.2, 53.9, .6); FR_ZEHEN.forEach((p, j) => zehenKette(c, [62, 53.8 + j * .14], p, 4, .34)); kn(c, 62.4, 54.6, 61.6, 55.4, .3, .28, .15); /* Zehen, Fersenhöcker */
  lab('Schädel (große Augenhöhlen)', 16, 28.2, 9, 14); lab('Wirbelsäule (nur 9 Wirbel)', 44, 25.6, 42, 12); lab('Steißbeinstab', 67, 27, 84, 16); lab('keine Rippen!', 42, 32, 40, 50);
  lab('Unterschenkel (Schien- und Wadenbein verwachsen)', 60, 47.4, 80, 41); lab('verlängerte Fußwurzel', 66, 52.4, 88, 58); };

const froschAtmung = (c, t, lab) => { const a = 1 + t.atem * .05;
  [[.9, .5, '#be123c'], [0, 0, null]].forEach(([dx, dy, dunkel]) => { c.save(); c.translate(37 + dx, 33 + dy); c.scale(a, a); c.translate(-37, -33); glatt(c, [[28.6, 31], [33, 29.6], [40, 29.4], [46, 30.6], [47.4, 33], [45, 35.8], [39, 36.8], [32.4, 36.2], [29, 34]]);
    if (dunkel) fuell(c, 'rgba(159,18,57,.7)', null); else { const g = c.createRadialGradient(36, 32, .5, 38, 33, 9); g.addColorStop(0, '#fecdd3'); g.addColorStop(1, '#f43f5e'); fuell(c, g, 'rgba(136,19,55,.7)', .15);
      c.strokeStyle = 'rgba(136,19,55,.45)'; c.lineWidth = .12; [[31, 33, 3], [36, 31.6, 3.4], [41.4, 32.6, 3], [36.4, 35, 2.6], [43.6, 34.6, 2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.stroke(); }); } c.restore(); }); /* einfache Lungensäcke mit wenigen Falten */
  strich(c, [[20.6, 34.4], [25, 33.8], [28.8, 32.4]], '#fde68a', .6);
  const LP = [[4.6, 27.8], [10.6, 28.8], [14, 31.2], [19, 33.4], [24, 33.6], [30, 32.6], [36, 32.6]];
  for (let k = 0; k < 9; k++) { const q = (k / 9 + t.fluss * .6) % 1, [x, y] = aufLinie(LP, q); c.fillStyle = 'rgba(186,230,253,.95)'; c.beginPath(); c.arc(x, y, .35, 0, 7); c.fill(); }
  c.save(); glatt(c, frRumpf(t)); c.clip(); c.strokeStyle = 'rgba(239,68,68,.55)'; c.lineWidth = .14; const zf = L.zufall(4); for (let k = 0; k < 70; k++) { const x = 9 + zf() * 62, y = 21 + zf() * 23; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - .8, x + 2.2, y + .3); c.stroke(); } c.restore(); /* Hautkapillaren */
  c.font = '600 1.7px Segoe UI'; c.textAlign = 'center'; [[36, 20.6, 36, 24.8], [50, 18.4, 50, 22.8], [66, 17.6, 64.6, 22.4], [40, 48.6, 40, 44.6]].forEach(([x1, y1, x2, y2]) => { L.pfeil(c, x1, y1, x2, y2, '#7dd3fc', .35, 1.3); c.fillStyle = '#e0f2fe'; c.fillText('O₂', x1, y1 + (y1 < 30 ? -.5 : 1.8)); });
  lab('Lunge (einfache Säcke)', 38, 31, 28, 6); lab('Hautatmung: Sauerstoff durch die feuchte Haut', 62, 24, 74, 6); lab('Mundboden pumpt Luft', 15, 35.4, 6, 46); };

const KQ = [[10, 30.4], [11.4, 26.6], [15, 23.8], [21, 22.6], [28, 23], [34, 24.8], [38.6, 27.4], [40.4, 30.4], [39, 33.6], [34.4, 36.2], [27, 37.6], [19, 37.2], [13.4, 35], [10.6, 32.8]];
const KQ_SAUM = [[34, 24.6], [44, 21.8], [56, 21.4], [68, 23], [80, 25.8], [90, 28.8], [95, 30.6], [90, 32.4], [80, 35.4], [68, 37.6], [56, 38.6], [44, 38.4], [36, 36.4]];
const KQ_MUSKEL = [[37, 27.4], [50, 28], [64, 29], [78, 30], [94, 30.6], [78, 31.6], [64, 32.4], [50, 33.4], [37, 34.4]];
const kqTf = t => p => [38 + (p[0] - 38) * t.fxk, p[1]];
const kqHaut = (c, t) => { const tf = kqTf(t), zf = L.zufall(31), saum = () => glatt(c, KQ_SAUM.map(tf)), musk = () => glatt(c, KQ_MUSKEL.map(tf)), kopf = () => glatt(c, KQ);
  const MO = [[37, 27.4], [50, 28], [64, 29], [78, 30], [94, 30.6]], MU = [[37, 34.4], [50, 33.4], [64, 32.4], [78, 31.6], [94, 30.6]];
  // Flossensaum: durchscheinende Haut mit feinen Blutgefäßen und dunklen Sprenkeln
  saum(); const gs = c.createLinearGradient(0, 21, 0, 39); gs.addColorStop(0, 'rgba(230,218,180,.55)'); gs.addColorStop(.5, 'rgba(186,172,132,.28)'); gs.addColorStop(1, 'rgba(230,218,180,.55)'); c.fillStyle = gs; c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(130,70,50,.28)'; c.lineWidth = .09; c.beginPath(); for (let x = 42; x < 92; x += 2.2) { const a = tf([x, 30.4]), o1 = tf([x + 2.8, 21.6]), u1 = tf([x + 2.8, 38.8]); c.moveTo(a[0], a[1] - 2); c.quadraticCurveTo(a[0] + .4, a[1] - 5, o1[0], o1[1]); c.moveTo(a[0], a[1] + 2); c.quadraticCurveTo(a[0] + .4, a[1] + 5, u1[0], u1[1]); } c.stroke();
  c.fillStyle = 'rgba(50,40,25,.5)'; for (let k = 0; k < 46; k++) { const p = tf([40 + zf() * 52, 23 + zf() * 15]); c.beginPath(); c.arc(p[0], p[1], .14 + zf() * .16, 0, 7); c.fill(); }
  kante(c, KQ_SAUM.slice(0, 7).map(tf).map(p => [p[0], p[1] + .7]), .6, '255,255,255', .3, 4); c.restore();
  saum(); c.strokeStyle = 'rgba(80,70,50,.55)'; c.lineWidth = .1; c.stroke();
  // Schwanzmuskel mit Muskelsegmenten
  musk(); const gm = c.createLinearGradient(0, 27, 0, 34.5); gm.addColorStop(0, '#75603f'); gm.addColorStop(.45, '#523f29'); gm.addColorStop(1, '#3a2d1e'); c.fillStyle = gm; c.fill();
  c.strokeStyle = 'rgba(210,190,150,.32)'; c.lineWidth = .13; c.beginPath(); for (let x = 40; x < 90; x += 2.6) { const a = tf([x + 1, interp(MO, x) + .2]), m = tf([x, (interp(MO, x) + interp(MU, x)) / 2]), b = tf([x + 1, interp(MU, x) - .2]); c.moveTo(...a); c.lineTo(...m); c.lineTo(...b); } c.stroke();
  rund(c, musk, .9, '15,10,4', .5, 5); kante(c, MO.map(tf).map(p => [p[0], p[1] + .9]), .5, '255,240,210', .25, 3); musk(); c.strokeStyle = 'rgba(30,25,15,.6)'; c.lineWidth = .11; c.stroke();
  const knospe = () => glatt(c, [[36.4, 35.6], [38.4, 35.8], [39.8, 38.6], [38.8, 40], [36.8, 38.4]]); knospe(); fuell(c, '#5e4a34', 'rgba(30,25,15,.6)', .1); rund(c, knospe, .5, '15,10,4', .45, 4); [[38.2, 40.4], [39.2, 40.2], [39.8, 39.6]].forEach(p => strich(c, [[38.8, 39.6], p], '#5a4632', .25)); /* Hinterbeinknospe */
  // Kopf und Rumpf: kugelig, dunkel olivbraun mit goldenen Glanzpunkten; am Bauch schimmert die Darmspirale durch
  kopf(); const g = c.createRadialGradient(20, 25.5, 1, 24, 30, 17); g.addColorStop(0, '#75633f'); g.addColorStop(.5, '#4c3d29'); g.addColorStop(1, '#2c2318'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  kante(c, [[39.6, 33], [34.4, 36.2], [27, 37.6], [19, 37.2], [13.4, 35], [10.8, 33]], 2.6, '170,154,124', .55, 8);
  c.strokeStyle = 'rgba(214,186,136,.42)'; c.lineWidth = .5; c.beginPath(); for (let k = 0; k <= 80; k++) { const w = k * .25, r = .4 + k * .042; const x = 25 + Math.cos(w) * r * 1.3, y = 33.2 + Math.sin(w) * r * .75; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.fillStyle = 'rgba(226,190,96,.65)'; for (let k = 0; k < 70; k++) { c.beginPath(); c.arc(11 + zf() * 29, 23 + zf() * 11, .1 + zf() * .12, 0, 7); c.fill(); }
  fleck(c, 22, 25.2, 8, 1.7, '255,250,230', .4, .04); fleck(c, 14, 26, 2.4, .8, '255,250,230', .3, -.6);
  rund(c, kopf, 1.5, '10,7,3', .55, 7); c.restore(); kopf(); c.strokeStyle = 'rgba(20,15,8,.65)'; c.lineWidth = .16; c.stroke();
  strich(c, [[26, 34], [28.4, 33.4], [29.6, 32.6]], '#241c12', .7); strich(c, [[26.2, 33.7], [28.4, 33.1]], 'rgba(200,180,140,.4)', .15); /* Atemloch (links) */
  fleck(c, 16.4, 27.6, 2.6, 2.6, '10,7,3', .5); augeN(c, 16.4, 27.4, 1.45, ['#f4dc90', '#b88e2c', '#4a340c'], { px: .6, py: .6 });
  c.fillStyle = '#16120e'; c.beginPath(); c.ellipse(11, 32.8, .9, .5, .4, 0, 7); c.fill(); strich(c, [[10.3, 32.3], [11.2, 32.4], [11.8, 33]], 'rgba(200,180,140,.5)', .12); c.fillStyle = 'rgba(20,15,8,.8)'; c.beginPath(); c.arc(12.4, 28.6, .25, 0, 7); c.fill(); /* Mund mit Hornkiefer, Nasenloch */ };
const kqSkelett = (c, t, lab) => { const tf = kqTf(t);
  glatt(c, [[11, 30], [12.6, 26.6], [17, 25], [22, 25.2], [24.6, 27], [24, 30.6], [20, 32.6], [13.6, 32.6]]); fuell(c, 'rgba(205,231,242,.85)', 'rgba(90,130,150,.7)', .12); c.fillStyle = 'rgba(30,41,59,.8)'; c.beginPath(); c.arc(16.4, 27.6, 1.5, 0, 7); c.fill(); strich(c, [[11, 33], [14.4, 33.4]], KNORPEL, .45);
  const P = [[24.6, 28.8], [32, 29], [40, 29.6], [55, 30.2], [70, 30.4], [85, 30.6], [93, 30.6]].map(tf); c.save(); glatt(c, P, false); c.strokeStyle = 'rgba(244,114,182,.38)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); c.restore(); strich(c, P, WS, .8);
  for (let k = 0; k < 7; k++) { const x = 26 + k * 1.6; c.strokeStyle = KNORPEL; c.lineWidth = .3; c.beginPath(); c.arc(x, 29, .75, 0, 7); c.stroke(); } /* Wirbel entstehen um die Chorda */
  lab('Chorda (Vorstufe der Wirbelsäule)', 62, 30.4, 62, 14); lab('Knorpelschädel', 18, 26, 10, 14); lab('Wirbel bilden sich', 31, 29, 30, 50); };
const kqAtmung = (c, t, lab) => { glatt(c, [[14.6, 28], [22.4, 27.8], [25.6, 30.6], [24, 34.4], [16, 34.4]]); c.fillStyle = 'rgba(60,10,20,.5)'; c.fill();
  for (let i = 0; i < 4; i++) { const x0 = 16 + i * 1.9, A = [[x0 + .4, 28.6], [x0 + 1.6, 31.4], [x0 + .4, 34]]; c.strokeStyle = `rgba(239,68,68,${.75 + t.beat * .25})`; c.lineWidth = .18; for (let k = 1; k < 10; k++) { const [x, y, a] = aufLinie(A, k / 10), nx = Math.sin(a), ny = -Math.cos(a); c.beginPath(); c.moveTo(x, y); c.lineTo(x + nx * 1.1, y + ny * 1.1); c.stroke(); } strich(c, A, '#f8fafc', .32); }
  const WP = [[5, 33], [10.8, 32.6], [15, 31.6], [20, 31.6], [24.6, 32.8], [28.4, 33.4], [31, 32.6], [37, 31.8]];
  for (let k = 0; k < 12; k++) { const q = (k / 12 + t.fluss) % 1, [x, y] = aufLinie(WP, q); c.fillStyle = q < .45 ? 'rgba(125,211,252,.95)' : 'rgba(148,163,184,.85)'; c.beginPath(); c.arc(x, y + Math.sin(k * 2.1) * .4, .32, 0, 7); c.fill(); }
  lab('Kiemen (innen, von Haut bedeckt)', 19.6, 30.2, 22, 47); lab('Atemloch', 29, 33, 42, 50); lab('Wasser', 7, 32.8, 6, 40); };

// =====================================================================
// REPTILIEN: Zauneidechse (Männchen mit grünen Flanken)
// =====================================================================
const E_OBEN = [[3.6, 45.3], [5, 43.4], [8.4, 41.6], [12.6, 40.6], [16.4, 40.4], [19.6, 41.2], [23, 40.4], [30, 39.4], [38, 39.4], [44, 40.2], [49, 41.6], [56, 43], [66, 44.8], [78, 46.8], [90, 48.8], [99, 50.1]];
const E_UNTEN = [[99, 50.6], [90, 50.2], [78, 49.6], [66, 49.1], [56, 48.7], [49, 48.5], [46, 48.8], [40, 49], [32, 48.9], [25, 48.5], [21, 48.1], [16.6, 47.7], [11, 47.2], [6.6, 46.6], [4, 46]];
const E_UNTEN_AUF = E_UNTEN.slice().reverse();
const E_OA = [[22.8, 45.8], [25.6, 45.4], [29, 48.8], [28.4, 50.2], [26.4, 49.4]], E_UA = [[27, 48.6], [29.2, 49.6], [26.6, 53.6], [25, 53.8], [24.8, 52.8]];
const E_OS = [[43, 46.4], [47.4, 46.2], [43.4, 51], [40.6, 51.4], [40.4, 50]], E_US = [[40, 50], [42.2, 49.8], [47.6, 53.2], [47, 54.4], [45.4, 54]];
const E_FINGER = [[20.6, 54.8], [22, 55.2], [23.8, 55.3], [26.8, 55.2], [28.8, 54.8]], E_ZEHEN = [[36.4, 55.2], [38.6, 55.4], [40.4, 55.4], [41.8, 55.3], [49.4, 55]]; /* 4. Zehe am längsten, 5. Zehe nach hinten abgespreizt */
const eUmriss = c => glatt(c, [...E_OBEN, ...E_UNTEN]);
// Beine der Zauneidechse als Bänder um die Knochen (seitlich abgespreizt: Oberarm/Oberschenkel verkürzt gesehen)
const E_BEIN = { oa: [[[24.6, 46], [26.4, 47.8], [28, 49.4]], [1.3, 1.15, .85]], ua: [[[28, 49.5], [26.8, 51.6], [25.6, 53.6]], [.8, .75, .5]], os: [[[45.8, 46.4], [43.4, 48.6], [41, 50.7]], [1.7, 1.5, 1]], us: [[[41, 50.8], [43.8, 52.4], [46.4, 54]], [.95, .9, .55]] };
const eidechseHaut = (c, t) => { const zf = L.zufall(41), B = E_BEIN, o = x => interp(E_OBEN, x), u = x => interp(E_UNTEN_AUF, x), rumpf = () => eUmriss(c);
  const zehen = (von, Z, f) => Z.forEach(p => { const m = lerp(von, p, .55); glatt(c, glied([von, [m[0], m[1] - .25], p], [.26, .2, .1])); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(30,22,10,.45)'; c.lineWidth = .06; c.stroke(); c.strokeStyle = '#2b2116'; c.lineWidth = .14; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (p[0] < von[0] ? -.35 : .35), p[1] + .2); c.stroke(); }); /* lange Zehen mit Krallen */
  const ringe = (P, Bb) => () => { c.strokeStyle = 'rgba(20,30,8,.3)'; c.lineWidth = .07; c.beginPath(); const w = Math.max(...Bb) * 1.4; for (let q = .04; q < 1; q += .085) { const [x, y, a] = aufLinie(P, q); c.moveTo(x + Math.sin(a) * w, y - Math.cos(a) * w); c.lineTo(x - Math.sin(a) * w, y + Math.cos(a) * w); } c.stroke(); };
  // abgewandte Beine (im Schatten)
  c.save(); c.translate(2.4, -.6); zehen([25.4, 53.9], E_FINGER, '#33401c'); gliedM(c, ...B.ua, '#4d6328', '#33401c', { muster: ringe(...B.ua), lw: .1, s: .6 }); gliedM(c, ...B.oa, '#55702c', '#3a4a20', { muster: ringe(...B.oa), lw: .1, s: .6 });
    zehen([46.4, 54.2], E_ZEHEN, '#3d2f1c'); gliedM(c, ...B.us, '#5e4c2a', '#3d2f1c', { muster: ringe(...B.us), lw: .1, s: .6 }); gliedM(c, ...B.os, '#66562e', '#45381e', { muster: ringe(...B.os), lw: .1, s: .6 }); c.restore(); /* abgewandte Beine vollständig: Ober- und Unterschenkel, Fuß mit Zehen, im Schatten */
  // Rumpf: Männchen zur Paarungszeit mit leuchtend grünen Flanken, braunem Rückenband und braunem Schwanz
  rumpf(); const g = c.createLinearGradient(0, 39.4, 0, 49.4); g.addColorStop(0, '#6f8a34'); g.addColorStop(.5, '#74a83a'); g.addColorStop(.85, '#a9c456'); g.addColorStop(1, '#d9da8c'); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  const gb = c.createLinearGradient(42, 0, 51, 0); gb.addColorStop(0, 'rgba(140,108,64,0)'); gb.addColorStop(1, 'rgba(140,108,64,1)'); c.fillStyle = gb; c.fillRect(42, 30, 60, 30);
  kante(c, E_UNTEN.slice(0, 7), 1, '232,216,164', .9, 6); kante(c, E_UNTEN.slice(9), 1.2, '232,236,170', .8, 6);
  kante(c, E_OBEN, 2.2, '108,78,42', 2.1, 9); /* braunes Rückenband */
  strich(c, E_OBEN.slice(4, 15).map(([x, y]) => [x, y + (u(x) - y) * .25]), 'rgba(226,210,164,.8)', .26); /* heller Seitenstreifen */
  for (let k = 0; k < 17; k++) { const x = 18.4 + k * 2.45 + zf() * .6, yo = o(x), hh = u(x) - yo, y = yo + hh * .12; c.fillStyle = 'rgba(46,30,14,.9)'; c.beginPath(); c.ellipse(x, y, .85, Math.min(.5, hh * .07), 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(250,246,226,.95)'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - .35, y); c.lineTo(x + .35, y); c.stroke(); } /* dunkle Rückenflecken mit weißem Strich */
  for (let k = 0; k < 11; k++) { const x = 19.6 + k * 2.6 + zf() * .8, yo = o(x), y = yo + (u(x) - yo) * (.4 + zf() * .12); c.fillStyle = 'rgba(30,26,12,.88)'; c.beginPath(); c.ellipse(x, y, .62, .5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(250,250,230,.95)'; c.beginPath(); c.arc(x, y, .2, 0, 7); c.fill(); } /* Augenflecken auf der Flanke */
  c.fillStyle = 'rgba(24,30,10,.6)'; for (let k = 0; k < 90; k++) { const x = 7 + zf() * 40, yo = o(x), y = yo + (u(x) - yo) * (.34 + zf() * .5); c.beginPath(); c.arc(x, y, .1 + zf() * .13, 0, 7); c.fill(); } /* schwarze Sprenkel im Grün */
  // Körnerschuppen am Rumpf, Schuppenringe (gekielt) am Schwanz, breite Bauchschilde
  c.beginPath(); for (let j = 0; j < 13; j++) { const v = (j + .5) / 13; for (let x = 17.4 + (j % 2) * .33; x < 47.5; x += .66) { const yo = o(x), y = yo + (u(x) - yo) * v; c.moveTo(x + .28, y - .19); c.arc(x, y, .34, -.6, .9); } } c.strokeStyle = 'rgba(20,26,8,.24)'; c.lineWidth = .06; c.stroke();
  c.beginPath(); for (let x = 47.5; x < 99; x += .95) { const yo = o(x), yu = u(x); c.moveTo(x, yo); c.quadraticCurveTo(x + .5, (yo + yu) / 2, x, yu); for (let y = yo + .35; y < yu - .1; y += .55) { c.moveTo(x + .1, y); c.lineTo(x + .9, y); } } c.strokeStyle = 'rgba(40,28,12,.32)'; c.lineWidth = .07; c.stroke();
  c.strokeStyle = 'rgba(80,80,30,.4)'; c.lineWidth = .08; c.beginPath(); for (let x = 20; x < 46; x += 1.3) { const yu = u(x); c.moveTo(x, yu - 1.2); c.lineTo(x, yu); } c.stroke();
  kante(c, E_OBEN.slice(2, 14).map(([x, y]) => [x, y + (u(x) - y) * .13]), .5, '255,255,240', .26, 4);
  lichtO(c, rumpf, 39, 50, .1, .32); rund(c, rumpf, .9, '20,16,6', .5, 6);
  kante(c, B.oa[0].map(p => [p[0] + .7, p[1] + .2]), 1.7, '16,14,4', .34, 5); kante(c, B.os[0].map(p => [p[0] + .8, p[1] + .2]), 2.2, '16,14,4', .34, 5); /* Schlagschatten der Beine */
  c.restore();
  rumpf(); c.strokeStyle = 'rgba(30,22,10,.62)'; c.lineWidth = .15; c.stroke();
  c.strokeStyle = 'rgba(40,28,12,.5)'; c.lineWidth = .1; [[[6, 43], [9, 41.8], [12.6, 41.1], [16, 41]], [[9.4, 41.8], [9.8, 43.2]], [[12.4, 41.2], [12.8, 42.4]], [[15.2, 41], [15.6, 42.4]], [[12.2, 44.6], [14, 45.3], [16.4, 45.2]]].forEach(P => { glatt(c, P, false); c.stroke(); }); /* Kopfschilde */
  c.beginPath(); for (let x = 5; x < 12.4; x += .8) { c.moveTo(x, 45.9 + (x - 4) * .05); c.lineTo(x, 45.1 + (x - 4) * .05); } c.stroke(); /* Lippenschilde */
  c.strokeStyle = 'rgba(40,40,12,.45)'; c.lineWidth = .08; c.beginPath(); c.moveTo(16.2, 46.2); c.quadraticCurveTo(16.5, 47.2, 16.9, 47.75); c.stroke(); c.lineWidth = .05; for (let k = 0; k < 6; k++) { const x = 16.5 + k * .62, y = u(x); c.beginPath(); c.ellipse(x + .3, y - .24, .33, .25, 0, 0, 7); const gh = c.createLinearGradient(0, y - .5, 0, y); gh.addColorStop(0, '#e9e6b0'); gh.addColorStop(1, '#b8b878'); c.fillStyle = gh; c.fill(); c.stroke(); } /* Halsband: Querreihe größerer Kehlschuppen hinter der Kehlfalte (bleibt im Umriss) */
  // nahe Beine: vorn grün, hinten braungrün
  zehen([25.4, 53.9], E_FINGER, '#6a9a3a'); gliedM(c, ...B.ua, '#7fb244', '#557f2c', { muster: ringe(...B.ua), glanz: .25, lw: .1 }); gliedM(c, ...B.oa, '#7aae40', '#4f7a2a', { muster: ringe(...B.oa), glanz: .28, lw: .1 });
  zehen([46.4, 54.2], E_ZEHEN, '#8a7a44'); gliedM(c, ...B.us, '#9a8a4c', '#6c5c30', { muster: ringe(...B.us), glanz: .22, lw: .1 }); gliedM(c, ...B.os, '#9c9048', '#6a6030', { muster: ringe(...B.os), glanz: .26, lw: .1 });
  // Maulspalte, Nasenloch, Ohröffnung mit Trommelfell, Auge mit runder Pupille und Lidern
  strich(c, [[3.9, 45.8], [8, 46.2], [12.4, 46.3]], 'rgba(30,22,10,.85)', .18);
  c.fillStyle = '#241a10'; c.beginPath(); c.ellipse(15.4, 44.6, .68, .98, 0, 0, 7); c.fill(); fleck(c, 15.2, 44.3, .5, .6, '150,120,80', .5); c.fillStyle = 'rgba(30,22,10,.85)'; c.beginPath(); c.arc(5, 44.3, .2, 0, 7); c.fill();
  c.fillStyle = '#cfc692'; c.beginPath(); c.ellipse(10.2, 43.4, 1.45, 1.2, 0, 0, 7); c.fill(); augeN(c, 10.2, 43.4, .98, ['#f0a050', '#a8521a', '#4a2208'], { px: .5, py: .5, lid: '#3a2c14' }); strich(c, [[8.9, 42.7], [10.2, 42.2], [11.5, 42.7]], 'rgba(40,30,12,.8)', .14); };
const E_WS = [[17.6, 43.6], [22, 43], [30, 42.4], [38, 42.4], [44, 43], [49, 44.2], [56, 45.4], [66, 47], [78, 48.4], [90, 49.6], [98.4, 50.3]];
// Eidechsenskelett neu 16. 11. 2026, Knochenformen nach „Skeleton of Lizard“ (C. C. Hopley; grafiken/Skeleton_of_Lizard.png, CC0) in die Seitenansicht übertragen.
const eidechseSkelett = (c, t, lab) => { const al = c.globalAlpha;
  c.globalAlpha = al * .45; c.save(); c.translate(2.4, -.6); kn(c, 24.8, 46.1, 28, 49.3, .62, .6, .5, .03); kn(c, 27.4, 49.2, 25, 53.3, .32, .32, .3); kn(c, 28.1, 49.5, 25.7, 53.5, .44, .42, .36); E_FINGER.forEach(p => zehenKette(c, [25.4, 53.9], p, 3, .26));
    kn(c, 45.6, 46.6, 41, 50.6, .72, .62, .55, -.03); kn(c, 41.6, 50.4, 47.2, 53.4, .32, .3, .28); kn(c, 41, 50.7, 46.6, 53.7, .5, .45, .4); E_ZEHEN.forEach(p => zehenKette(c, [46.4, 54.2], p, 4, .27)); c.restore(); c.globalAlpha = al; /* abgewandte Beine vollständig (Ober-/Unterarm, Ober-/Unterschenkel, Hand und Fuß) */
  platte(c, [[3.9, 45.2], [5.4, 43.6], [9, 42.2], [13.6, 41.6], [16.6, 42.2], [17.8, 43.8], [17.2, 45], [16, 45.5], [13, 46.1], [8, 46.3], [4.6, 46]]);
  c.fillStyle = '#241a10'; c.beginPath(); c.ellipse(10.3, 43.7, 1.55, 1.2, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(14.8, 43.4, .9, .6, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(5.2, 44.4, .45, .3, 0, 0, 7); c.fill(); /* Augenhöhle, Schläfenfenster, Nasenloch */
  bogenK(c, [[12.6, 45.4], [15, 45.2], [17.2, 44.6]], .35); bogenK(c, [[4.4, 46.4], [10, 46.9], [16.8, 46.6]], .5); c.fillStyle = '#fff'; for (let x = 4.6; x < 12; x += .7) { c.fillRect(x, 45.75, .25, .35); } /* Jochbogen, Unterkiefer, Zähne */
  kn(c, 25.4, 42.4, 24.6, 45.8, .7, .5, .55); kn(c, 24.6, 45.8, 22.6, 47.2, .5, .45, .4); glatt(c, [[21.4, 46.6], [27.6, 46.8], [27.6, 47.8], [22, 47.8]]); c.fillStyle = KNORPEL_F; c.fill(); c.strokeStyle = KNORPEL_R; c.lineWidth = .08; c.stroke(); /* Schulterblatt, Rabenbein, Brustbein */
  kn(c, 46.6, 43.6, 45.6, 46.4, .6, .5, .5); kn(c, 45.6, 46.4, 43, 47.8, .45, .4, .35); kn(c, 45.6, 46.4, 48.6, 47.8, .5, .4, .4); knopf(c, 45.6, 46.4, .7); /* Becken: Darmbein, Schambein, Sitzbein, Hüftpfanne */
  const vent = x => interp(E_UNTEN_AUF, x);
  wirbel(c, E_WS, 72, q => q < .34 ? 1.2 : 1.15 - (q - .34) * 1.2, q => q < .34 ? .95 : Math.max(.45, 1 - (q - .34) * .9), (k, x, y, a, hh) => {
    c.strokeStyle = BEIN; c.lineWidth = .2; c.beginPath(); c.moveTo(x, y - hh / 2); c.lineTo(x + .45, y - hh / 2 - .5); c.stroke();
    if (x > 21.5 && x < 43.5) { const ve = x < 28 ? 47.2 : vent(x + 1.6) - 1.1 - (x - 28) * .04; c.lineWidth = .22; c.beginPath(); c.moveTo(x, y + hh / 2); c.quadraticCurveTo(x + 1.6, y + (ve - y) * .5, x + (x < 28 ? .4 : 1.4), ve); c.stroke(); } });
  // Beine spreizen seitlich ab: Oberarm/Oberschenkel zeigen zur Seite (hier verkürzt gesehen), Unterarm/Unterschenkel nach unten
  kn(c, 24.8, 46.1, 28, 49.3, .62, .6, .5, .03); kn(c, 27.4, 49.2, 25, 53.3, .32, .32, .3); kn(c, 28.1, 49.5, 25.7, 53.5, .44, .42, .36); knopf(c, 25.5, 53.8, .55, .4);
  E_FINGER.forEach(p => zehenKette(c, [25.4, 53.9], p, 3, .26));
  kn(c, 45.6, 46.6, 41, 50.6, .72, .62, .55, -.03); kn(c, 41.6, 50.4, 47.2, 53.4, .32, .3, .28); kn(c, 41, 50.7, 46.6, 53.7, .5, .45, .4); knopf(c, 46.5, 54.1, .6, .42);
  E_ZEHEN.forEach(p => zehenKette(c, [46.4, 54.2], p, 4, .27));
  lab('Schädel', 9, 42.6, 5, 35); lab('Wirbelsäule', 58, 45.8, 60, 37); lab('Schwanzwirbel (Schwanz kann abbrechen)', 84, 49.1, 80, 41); lab('Spreizbeine: Oberarm und Oberschenkel zeigen zur Seite', 27.4, 49, 26, 59); lab('Rippen am ganzen Rumpf', 40, 46.6, 44, 33); };
const eidechseAtmung = (c, t, lab) => { const a = 1 + t.atem * .05;
  strich(c, [[11.6, 46], [16, 45.8], [21, 45.4], [24, 45]], '#fde68a', .55); c.strokeStyle = 'rgba(146,64,14,.5)'; c.lineWidth = .08; for (let x = 12; x < 23.6; x += .55) { c.beginPath(); c.moveTo(x, 45.55); c.lineTo(x, 46.3); c.stroke(); }
  c.save(); c.translate(32, 45.2); c.scale(a, a); c.translate(-32, -45.2); glatt(c, [[23.4, 44.2], [28, 43.4], [35, 43.4], [41, 44.2], [42, 45.6], [40, 46.8], [33, 47.2], [26, 46.8], [23.6, 45.8]]); const g = c.createRadialGradient(31, 44.6, .4, 32, 45.2, 9); g.addColorStop(0, '#fecdd3'); g.addColorStop(1, '#e11d48'); fuell(c, g, 'rgba(136,19,55,.7)', .14);
  c.save(); c.clip(); c.strokeStyle = 'rgba(136,19,55,.5)'; c.lineWidth = .1; for (let x = 23.5; x < 42; x += 1.1) for (let y = 43.4; y < 47.4; y += 1) { c.beginPath(); c.arc(x + ((y * 10) % 2) * .5, y, .5, 0, 7); c.stroke(); } c.restore(); c.restore(); /* gekammerte Lunge */
  lab('Lunge mit Kammern', 34, 45, 41, 29); lab('Luftröhre', 15, 45.8, 15, 29); lab('trockene Haut: keine Hautatmung', 46, 41.4, 62, 30); };

// =====================================================================
// VÖGEL: Taube und Amsel (stehend)
// =====================================================================
const VO = {
  taube: { k: [[11.4, 16.4], [12.6, 13.4], [15, 11.8], [18, 11.9], [20.2, 13.8], [21, 16.8], [22.4, 20.6], [25.6, 23.4], [32, 24.4], [40, 25], [48, 26.6], [56, 29], [64, 31.4], [72, 33.6], [84, 36.4], [94, 38.4], [94.6, 40], [84, 39.8], [72, 39], [64, 39.8], [58, 41.8], [50, 43.8], [42, 44.6], [34, 43.4], [27.6, 39.8], [23.4, 35], [20.6, 28.6], [18.4, 23], [15, 20.4], [12.6, 19.4], [11.4, 18.4]],
    fl: [[24.4, 25.6], [30, 24.6], [38, 25.2], [48, 27.4], [58, 30.6], [68, 33.6], [79, 36.4], [80.6, 37.4], [78, 38.4], [68, 37.8], [56, 37.2], [44, 36.8], [34, 35.8], [27.4, 33]],
    koerper: ['#7d8796', '#8f9aa8', '#a4939c'], flF: '#b4bcc6', hand: '#5b636e', schw: '#8a939f', fuss: '#d9534f', schnabel: '#3b3f46', auge: '#f59e0b', schwanzEnde: 94.4 },
  // Amsel (Männchen) neu 25. 11. 2026: Singvogel-Proportionen (Gesamtlänge ≈ 25 cm, Schwanz ≈ 10,5 cm, Lauf ≈ 3,3 cm).
  // Umriss in denselben Koordinaten wie das Vogelskelett (waagerecht); amselT stellt den Vogel schräg aufrecht (um das Hüftgelenk gedreht, verkleinert).
  // Rumpf rundlich, Schwanz als eigene Form vom Rumpf abgesetzt, Flügelspitzen enden kurz hinter dem Schwanzansatz.
  amsel: { k: [[12.4, 14.6], [14.4, 12.4], [17, 11.6], [19.6, 12.2], [21.4, 14.2], [22.8, 17.4], [25, 20.4], [28.4, 22.4], [34, 23.6], [42, 24.8], [50, 26.4], [57, 28.4], [63, 30.4], [67.4, 31.6], [70.6, 32.6], [71.4, 34.4], [69.6, 36.8], [65, 40], [58, 43.8], [50, 46.2], [42, 46.6], [35, 45.2], [29, 42], [24.6, 37.4], [21.6, 31.6], [19.8, 26], [18, 21.6], [15.6, 19.6], [13.2, 18.9], [12.2, 17.6], [11.9, 16]],
    sch: [[63.6, 30.2], [72, 29.4], [84, 28.2], [94, 27.3], [103.4, 27], [105.8, 28.1], [105.8, 31.4], [104, 32.6], [94, 33.1], [84, 34], [72, 35.8], [64.4, 36.4]],
    fl: [[25.4, 25.4], [32, 24.2], [40, 25.2], [50, 27.2], [60, 30], [68, 32.2], [75, 33.8], [78.4, 35], [76.6, 36], [68, 36.4], [58, 37.4], [48, 38.6], [38, 39], [31, 37.6], [27, 34.6], [25, 30.4]],
    koerper: ['#141416', '#1c1c20', '#232327'], flF: '#1f1f23', hand: '#151517', schw: '#141416', fuss: '#3f2f25', schnabel: '#f59e0b', auge: '#3b2a1a', schwanzEnde: 108.4 }
};
const AM = { H: [50.8, 33], P: [43.2, 27.6], rot: .3, s: .78 };
const amA = (x, y) => { const dx = (x - AM.H[0]) * AM.s, dy = (y - AM.H[1]) * AM.s, co = Math.cos(AM.rot), si = Math.sin(AM.rot); return [AM.P[0] + dx * co - dy * si, AM.P[1] + dx * si + dy * co]; };
const amselT = c => { c.translate(AM.P[0], AM.P[1]); c.rotate(AM.rot); c.scale(AM.s, AM.s); c.translate(-AM.H[0], -AM.H[1]); };
// Bein der Amsel im Bildfeld: Knie (vom Skelett, im Rumpf verborgen) – Fersengelenk J – Fuß; der Lauf steht leicht schräg nach vorn
const AMB = (() => { const K = amA(46, 38.9), J = [K[0] + 6.6, K[1] + 13.2]; return { K, J, F: [J[0] - 5.1, 54.7] }; })();
const AMB_ZEHEN = [[[AMB.F[0] - 7.4, 55.55], 4], [[AMB.F[0] - 5.6, 55.75], 5], [[AMB.F[0] - 3.4, 55.7], 3], [[AMB.F[0] + 4.6, 55.6], 2]];
// einzelne Feder von der Spule (x0,y0) zur Spitze (x1,y1): Fahne mit Verlauf, Schaft, auf Wunsch dunkle Binde an der Spitze
const feder = (c, x0, y0, x1, y1, w, f0, f1, rand, kiel, binde) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(a);
  c.beginPath(); c.moveTo(0, -w * .35); c.bezierCurveTo(l * .35, -w * .62, l * .8, -w * .55, l, 0); c.bezierCurveTo(l * .8, w * .55, l * .35, w * .6, 0, w * .35); c.closePath();
  const g = c.createLinearGradient(0, -w * .55, 0, w * .55); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fill();
  if (binde) { c.save(); c.clip(); const gb = c.createLinearGradient(l * binde[1], 0, l * binde[2], 0); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(.25, binde[0]); gb.addColorStop(.8, binde[0]); gb.addColorStop(1, binde[3] || binde[0]); c.fillStyle = gb; c.fillRect(l * binde[1], -w, l * (binde[2] - binde[1]) + 1, 2 * w); c.restore(); }
  c.strokeStyle = rand; c.lineWidth = .09; c.stroke(); c.strokeStyle = kiel; c.lineWidth = .07; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .96, 0); c.stroke(); c.restore(); };
const vogelHaut = (c, t, art) => { const V = VO[art], am = art === 'amsel', rumpf = () => glatt(c, V.k), fluegel = () => glatt(c, V.fl), E = V.schwanzEnde, T = V.fl[7];
  const F = am ? { k0: '#2b2b31', k1: '#1b1b1f', k2: '#121215', rand: 'rgba(0,0,0,.6)', kiel: 'rgba(170,180,210,.2)', saum: 'rgba(160,170,200,.13)', d0: '#2a2a30', d1: '#17171b', h0: '#232328', h1: '#0f0f12', s0: '#222227', s1: '#0e0e10', b0: '#5a4634', b1: '#2a1f17', tief: '0,0,0' }
    : { k0: '#6f7c8c', k1: '#8f9aa9', k2: '#a9abba', rand: 'rgba(30,36,46,.5)', kiel: 'rgba(255,255,255,.3)', saum: 'rgba(255,255,255,.2)', d0: '#c6cdd6', d1: '#9aa4b2', h0: '#646c78', h1: '#3a4048', s0: '#8c96a3', s1: '#6c7683', b0: '#d9605a', b1: '#93302e', tief: '14,18,28' };
  // Bein: Lauf mit Hornschildern, drei Zehen nach vorn, eine nach hinten, Krallen
  const bein = (dx, fern) => { c.save(); c.translate(dx, 0); const f0 = fern ? F.b1 : F.b0, f1 = fern ? (am ? '#1c1510' : '#6e2423') : F.b1, von = [45.8, 54.1];
    [[38.6, 55.5], [40.6, 55.7], [42.8, 55.7], [49.6, 55.5]].forEach(p => { const m = lerp(von, p, .5); glatt(c, glied([von, [m[0], m[1] - .25], p], [.36, .3, .2])); c.fillStyle = f1; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .07; c.stroke(); c.strokeStyle = '#191512'; c.lineWidth = .17; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1] - .05); c.quadraticCurveTo(p[0] + (p[0] < von[0] ? -.5 : .5), p[1] - .05, p[0] + (p[0] < von[0] ? -.62 : .62), p[1] + .3); c.stroke(); });
    const LP = [[48.6, 47.4], [47.3, 50.6], [45.9, 53.9]]; gliedM(c, LP, [.56, .47, .52], f0, f1, { muster: () => { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .07; c.beginPath(); for (let k = 1; k < 10; k++) { const [x, y] = aufLinie(LP, k / 10); c.moveTo(x - .7, y - .1); c.lineTo(x + .7, y + .12); } c.stroke(); }, glanz: fern ? 0 : .3, lw: .1 }); c.restore(); };
  bein(2.6, true);
  rumpf(); const g = c.createLinearGradient(0, 12, 0, 45); g.addColorStop(0, F.k0); g.addColorStop(.5, F.k1); g.addColorStop(1, F.k2); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  // Schwanzfedern (Steuerfedern), übereinander geschoben
  for (let k = 0; k < 6; k++) feder(c, 62.6 + k * .5, 33 + k * 1.2, E - .3 - k * .1, (am ? 41.7 : 38.7) + k * .25, 2.7, F.s0, F.s1, F.rand, F.kiel, am ? null : ['rgba(34,38,46,.95)', .8, 1.02]);
  // Deckgefieder: kleine, dachziegelartig liegende Federn
  c.beginPath(); for (let y = 19.5, r = 0; y < 46; y += .95, r++) for (let x = 19 + (r % 2) * .75; x < 66; x += 1.5) { c.moveTo(x + .78 * Math.cos(1.1), y - .78 * Math.sin(1.1)); c.arc(x, y, .78, -1.1, 1.1); } c.strokeStyle = F.saum; c.lineWidth = .1; c.stroke();
  if (!am) { fleck(c, 19.8, 21.6, 4.4, 4.6, '36,168,118', .8); fleck(c, 22.6, 27.2, 6, 4.8, '152,72,160', .62); /* schillernder Hals: oben grün, unten purpur */
    c.beginPath(); for (let y = 18.5, r = 0; y < 31; y += .8, r++) for (let x = 16.4 + (r % 2) * .6; x < 28; x += 1.2) { c.moveTo(x + .5, y - .35); c.arc(x, y, .6, -.6, .9); } c.strokeStyle = 'rgba(210,255,235,.2)'; c.lineWidth = .1; c.stroke();
    fleck(c, 58, 31.6, 7, 2.6, '226,232,240', .5, .3); /* heller Bürzel */ }
  fleck(c, 15.6, 13.4, 3.4, 1.6, '255,255,255', am ? .12 : .22); fleck(c, 28, 31, 6.5, 7.5, '255,255,255', am ? .07 : .15);
  lichtO(c, rumpf, 12, 46, am ? .06 : .1, .36); rund(c, rumpf, 2.6, F.tief, .5, 9);
  kante(c, V.fl.slice(7).map(p => [p[0], p[1] + 1]), 1.5, F.tief, .42, 5); /* Schlagschatten des Flügels */
  c.restore(); rumpf(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .16; c.stroke();
  // angelegter Flügel: Schulter- und Deckfedern, darunter Armschwingen, nach hinten die langen Handschwingen
  fluegel(); const gf = c.createLinearGradient(24, 24, 40, 40); gf.addColorStop(0, F.d0); gf.addColorStop(1, F.d1); c.fillStyle = gf; c.fill(); c.save(); c.clip();
  for (let k = 0; k < 7; k++) feder(c, 52 - k * 1.1, 30.2 + k * .72, T[0] - .4 - k * 2.9, T[1] - .05 + k * .1, 2.1, F.h0, F.h1, F.rand, F.kiel);
  // Armschwingen gestaffelt (die oberen = inneren liegen außen auf), Spitzen bilden eine schräge Linie; die beiden schwarzen Flügelbinden der Taube
  // entstehen aus dunklen Flecken kurz vor der Spitze der inneren Armschwingen und der großen Armdecken
  for (let k = 11; k >= 0; k--) feder(c, 34 - k * .8, 27.6 + k * .72, 58.6 - k * .95, 30.8 + k * .66, 3.2, F.d0, F.d1, F.rand, F.kiel, !am && k < 9 ? ['rgba(24,26,32,.96)', .7, .9, 'rgba(110,118,130,.95)'] : null);
  for (let k = 11; k >= 0; k--) feder(c, 29.6 - k * .6, 27 + k * .72, 48 - k * .85, 29.4 + k * .66, 2.8, F.d0, F.d1, F.rand, F.kiel, !am && k < 9 ? ['rgba(24,26,32,.96)', .66, .88, 'rgba(110,118,130,.95)'] : null);
  c.beginPath(); for (let y = 25, r = 0; y < 30.5; y += .9, r++) for (let x = 24.6 + (r % 2) * .8; x < 38 - r; x += 1.6) { c.moveTo(x + .9 * Math.cos(1), y + r * .12 - .9 * Math.sin(1)); c.arc(x, y + r * .12, .9, -1, 1.2); } c.strokeStyle = am ? 'rgba(160,170,200,.2)' : 'rgba(60,68,80,.4)'; c.lineWidth = .1; c.stroke(); /* kleine Deckfedern */
  lichtO(c, fluegel, 24, 39, am ? .08 : .2, .18); rund(c, fluegel, 1, F.tief, .4, 5);
  c.restore(); fluegel(); c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .13; c.stroke();
  // befiederter Unterschenkel („Hose“), nahes Bein
  const hose = () => glatt(c, [[42, 42.4], [48.4, 42.8], [50, 46.8], [48, 47.8], [44.6, 46.2]]); hose(); c.fillStyle = F.k2; c.fill(); rund(c, hose, 1.1, F.tief, .42, 5); c.strokeStyle = F.saum; c.lineWidth = .1; c.beginPath(); for (let k = 0; k < 5; k++) { c.moveTo(43.4 + k * 1.1, 43.4); c.quadraticCurveTo(44.6 + k * 1.1, 45, 46 + k * .7, 47); } c.stroke(); hose(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .1; c.stroke();
  bein(0, false);
  // Kopf: Hornschnabel (Oberschnabel mit Haken), bei der Taube weiße Wachshaut; Auge mit Lidring
  const sx = am ? 6.4 : 6.6; c.beginPath(); c.moveTo(11.6, 16.4); c.quadraticCurveTo(8.6, 16.6, sx, 18.2); c.quadraticCurveTo(sx - .1, 18.7, sx + .4, 18.75); c.lineTo(11.5, 18.4); c.closePath(); const gs = c.createLinearGradient(0, 16.4, 0, 18.8); gs.addColorStop(0, am ? '#ffc54a' : '#565b64'); gs.addColorStop(1, am ? '#e08a12' : '#2c3037'); c.fillStyle = gs; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .09; c.stroke();
  c.beginPath(); c.moveTo(11.5, 18.4); c.lineTo(sx + .8, 18.7); c.quadraticCurveTo(9.4, 19.5, 11.7, 19.15); c.closePath(); c.fillStyle = am ? '#d97a0a' : '#26292f'; c.fill(); c.stroke();
  strich(c, [[sx + 1.4, 17.6], [9.6, 16.9], [11.2, 16.7]], 'rgba(255,255,255,.3)', .12); c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(am ? 10.4 : 9.6, 17.5, .4, .14, -.25, 0, 7); c.fill(); /* Glanz, Nasenloch */
  if (!am) { c.beginPath(); c.ellipse(11, 16.5, 1.05, .6, -.2, 0, 7); const gw = c.createRadialGradient(10.7, 16.2, .1, 11, 16.5, 1.1); gw.addColorStop(0, '#ffffff'); gw.addColorStop(1, '#c9d0d8'); c.fillStyle = gw; c.fill(); c.strokeStyle = 'rgba(60,66,76,.5)'; c.lineWidth = .07; c.stroke(); } /* Wachshaut */
  c.fillStyle = am ? '#f6b21c' : '#b9c0c9'; c.beginPath(); c.arc(15.4, 15.4, 1.42, 0, 7); c.fill(); augeN(c, 15.4, 15.4, 1.02, am ? ['#6a4c36', '#2c1d12', '#120a06'] : ['#ffd27a', '#ea7a18', '#8a3608'], { px: .55, py: .55, lid: am ? '#7a5206' : '#4a4f58' }); };
// Amsel: Bein im Bildfeld (befiederter Unterschenkel, glatter dunkler Lauf, drei Zehen vorn, eine hinten, Krallen)
const amselBein = (c, fern) => { c.save(); if (fern) c.translate(1.5, -.15); const { K, J, F } = AMB, dun = fern ? '#0c0c0e' : '#18181b';
  AMB_ZEHEN.forEach(([p]) => { const m = lerp(F, p, .5); glatt(c, glied([F, [m[0], m[1] - .2], p], [.4, .32, .2])); c.fillStyle = fern ? '#16100c' : '#2a1f18'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .07; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .05; c.beginPath(); for (let q = .2; q < .95; q += .16) { const [x, y] = lerp(F, p, q); c.moveTo(x, y - .3); c.lineTo(x + .05, y + .3); } c.stroke(); /* Hornschuppen der Zehen */
    const r = p[0] < F[0] ? -1 : 1; c.strokeStyle = '#0d0907'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1] - .1); c.quadraticCurveTo(p[0] + r * .55, p[1] - .1, p[0] + r * .7, p[1] + .3); c.stroke(); });
  const LP = [J, lerp(J, F, .5), [F[0], F[1] - .2]]; gliedM(c, LP, [.62, .5, .5], fern ? '#1c1410' : '#3a2b21', fern ? '#100b08' : '#1f1611', { glanz: fern ? 0 : .22, lw: .08 }); /* Lauf */
  const T = [K, lerp(K, J, .55), J]; gliedM(c, T, [3.6, 2.8, 1], dun, '#060607', { glanz: fern ? 0 : .08, lw: .08, rand: 'rgba(0,0,0,.6)', schatten: '0,0,0', s: .6 }); /* befiederter Unterschenkel */
  c.restore(); };
const amselHaut = (c, t) => { const V = VO.amsel, rumpf = () => glatt(c, V.k), fluegel = () => glatt(c, V.fl), schw = () => glatt(c, V.sch), rand = 'rgba(0,0,0,.6)', kiel = 'rgba(170,180,210,.2)', saum = 'rgba(160,170,200,.13)';
  amselBein(c, true);
  c.save(); amselT(c);
  // Schwanz: 6 übereinanderliegende Steuerfedern, außen etwas kürzer (leicht gerundetes Schwanzende)
  schw(); const gs = c.createLinearGradient(0, 29, 0, 36); gs.addColorStop(0, '#222227'); gs.addColorStop(1, '#0c0c0e'); c.fillStyle = gs; c.fill();
  c.save(); schw(); c.clip(); for (let k = 5; k >= 0; k--) feder(c, 63.6 + k * .3, 32.4 + (k - 2.5) * .7, 105.6 - Math.abs(k - 2.5) * .7, 29.8 + (k - 2.5) * .75, 3.9, '#1d1d22', '#0d0d10', rand, kiel); lichtO(c, schw, 29, 36, .08, .3); c.restore();
  schw(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = .14; c.stroke();
  c.restore();
  amselBein(c, false);
  c.save(); amselT(c);
  rumpf(); const g = c.createLinearGradient(0, 12, 0, 47); g.addColorStop(0, '#2b2b31'); g.addColorStop(.5, '#1b1b1f'); g.addColorStop(1, '#121215'); c.fillStyle = g; c.fill();
  c.save(); rumpf(); c.clip();
  c.beginPath(); for (let y = 19.5, r = 0; y < 47; y += .95, r++) for (let x = 19 + (r % 2) * .75; x < 70; x += 1.5) { c.moveTo(x + .78 * Math.cos(1.1), y - .78 * Math.sin(1.1)); c.arc(x, y, .78, -1.1, 1.1); } c.strokeStyle = saum; c.lineWidth = .1; c.stroke(); /* Deckgefieder */
  fleck(c, 16, 13.4, 3.4, 1.6, '255,255,255', .12); fleck(c, 30, 33, 7, 8, '255,255,255', .06);
  lichtO(c, rumpf, 12, 47, .06, .38); rund(c, rumpf, 2.6, '0,0,0', .5, 9);
  kante(c, V.fl.slice(8).map(p => [p[0], p[1] + 1]), 1.4, '0,0,0', .45, 5); /* Schlagschatten des Flügels */
  c.restore(); rumpf(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .16; c.stroke();
  // angelegter Flügel: Handschwingen bis kurz hinter den Schwanzansatz, darüber die Armschwingen (gestaffelt), große und kleine Deckfedern
  const T = V.fl[7]; fluegel(); const gf = c.createLinearGradient(25, 24, 40, 40); gf.addColorStop(0, '#2a2a30'); gf.addColorStop(1, '#17171b'); c.fillStyle = gf; c.fill(); c.save(); fluegel(); c.clip();
  for (let k = 0; k < 7; k++) feder(c, 52 - k * 1.2, 30.6 + k * .7, T[0] - .3 - k * 2.6, T[1] - .1 + k * .12, 2.1, '#26231f', '#0f0e0c', rand, kiel);
  for (let k = 6; k >= 0; k--) feder(c, 34 - k * 1.2, 27.4 + k * 1.15, 58 - k * 1.6, 31.2 + k * .85, 2.9, '#28282e', '#121215', rand, kiel);
  for (let k = 6; k >= 0; k--) feder(c, 29 - k * .9, 26.6 + k * 1.1, 46 - k * 1.4, 29.4 + k * .9, 2.5, '#2c2c32', '#17171b', rand, kiel);
  c.beginPath(); for (let y = 25.4, r = 0; y < 31; y += .9, r++) for (let x = 26 + (r % 2) * .8; x < 40 - r; x += 1.6) { c.moveTo(x + .9 * Math.cos(1), y + r * .12 - .9 * Math.sin(1)); c.arc(x, y + r * .12, .9, -1, 1.2); } c.strokeStyle = 'rgba(160,170,200,.2)'; c.lineWidth = .1; c.stroke(); /* kleine Deckfedern */
  lichtO(c, fluegel, 24, 39, .08, .2); rund(c, fluegel, 1, '0,0,0', .4, 5); c.restore(); fluegel(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .13; c.stroke();
  // Kopf: schlanker, gerader orangegelber Schnabel, gelber Lidring, dunkelbraune Iris
  c.beginPath(); c.moveTo(12.2, 15.9); c.quadraticCurveTo(8.4, 16.3, 4.2, 17.8); c.quadraticCurveTo(4, 18.2, 4.6, 18.25); c.lineTo(12.1, 18.1); c.closePath(); const gb = c.createLinearGradient(0, 15.9, 0, 18.3); gb.addColorStop(0, '#ffc54a'); gb.addColorStop(1, '#e08a12'); c.fillStyle = gb; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .09; c.stroke();
  c.beginPath(); c.moveTo(12.1, 18.1); c.lineTo(4.8, 18.3); c.quadraticCurveTo(8.4, 19.25, 12.4, 19.1); c.closePath(); c.fillStyle = '#d97a0a'; c.fill(); c.stroke();
  strich(c, [[5.4, 17.4], [8.8, 16.6], [11.4, 16.3]], 'rgba(255,255,255,.35)', .12); c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(10.2, 17, .45, .14, -.15, 0, 7); c.fill(); /* Glanz, Nasenloch */
  c.fillStyle = '#f6b21c'; c.beginPath(); c.arc(15.6, 15.2, 1.32, 0, 7); c.fill(); augeN(c, 15.6, 15.2, .96, ['#6a4c36', '#2c1d12', '#120a06'], { px: .55, py: .55, lid: '#7a5206' });
  c.restore(); };
// Vogelskelett (Taube/Amsel) neu 16. 11. 2026; Knochenformen von Brustbein, Becken und Flügel nach der Vorlage
// „Squelette oiseau“ (BIODIDAC, Vektor: mario modesto, CC BY 2.5; grafiken/Squelette_oiseau.svg.png) in die Seitenansicht übertragen.
const zehenKette = (c, a, p, n, d) => { for (let i = 0; i < n; i++) { const q0 = i / n, q1 = (i + 1) / n, A = lerp(a, p, q0), B = lerp(a, p, q1), dd = d * (1 - i * .12); kn(c, ...A, ...B, dd, dd * .8, i === n - 1 ? dd * .25 : dd * .7); } };
const vogelBein = c => { kn(c, 50.4, 33.2, 46, 38.8, .85, .7, .7); knopf(c, 45.6, 38.6, .4, .3); kn(c, 46.4, 39.2, 47.3, 43.4, .25, .25, .12); kn(c, 46, 38.9, 48.8, 47.3, .75, .7, .58, .02); /* Oberschenkel, Wadenbein, Unterschenkel */
  kn(c, 48.8, 47.5, 45.9, 53.9, .55, .58, .55); /* Lauf */
  [[38.6, 55.4, 4], [40.6, 55.6, 5], [42.8, 55.6, 3]].forEach(([x, y, n]) => zehenKette(c, [45.9, 54.1], [x, y], n, .3)); zehenKette(c, [45.9, 54.1], [49.6, 55.4], 2, .32); };
const amselBeinK = (c, fern) => { c.save(); if (fern) c.translate(1.5, -.15); const { K, J, F } = AMB; kn(c, K[0] + .3, K[1] + .4, J[0] - .2, J[1] - 5.6, .2, .2, .08); kn(c, K[0], K[1], J[0], J[1], .6, .58, .5, .02); knopf(c, J[0] + .3, J[1] - .1, .34, .3); /* Wadenbein, Unterschenkel (Tibiotarsus), Fersengelenk */
  kn(c, J[0], J[1] + .1, F[0], F[1] - .3, .44, .46, .44); /* Lauf: Fußwurzel- und Mittelfußknochen verwachsen */ AMB_ZEHEN.forEach(([p, n]) => zehenKette(c, [F[0], F[1] - .1], p, n, .26)); c.restore(); };
const vogelSkelett = (c, t, lab0, art) => { const al = c.globalAlpha, am = art === 'amsel', lab = am ? (tx, x, y, lx, ly) => lab0(tx, ...amA(x, y), lx, ly) : lab0;
  c.globalAlpha = al * .45; if (am) amselBeinK(c, true); else { c.save(); c.translate(2.6, 0); vogelBein(c); c.restore(); } c.globalAlpha = al; if (am) { c.save(); amselT(c); } /* abgewandtes Bein; Amsel: Rumpf schräg aufrecht */
  c.save(); glatt(c, [[20.2, 17.2], [21.4, 19.4], [21.7, 21.8], [21.3, 24], [22, 26], [24, 27.4], [28.8, 28.5], [40, 28.4], [50, 28.2], [58, 29.8], [61.4, 31.8], [65.6, 33], [69, 33.6]], false); c.strokeStyle = 'rgba(244,114,182,.35)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke(); c.restore(); /* Wirbelsäule hervorgehoben */
  // Becken: mit den Wirbeln zu einer festen Platte verwachsen
  platte(c, [[39.6, 28.4], [43, 27.6], [47, 27.4], [50.5, 27.8], [53, 28.6], [56.5, 29.4], [59.5, 30.2], [61.5, 31.2], [61.6, 32.6], [60.2, 33.8], [58, 34.6], [55.5, 35], [53.2, 34.4], [51.8, 33.7], [50, 34], [48.6, 33.2], [46, 31.2], [43, 29.9], [40.4, 29.4]]);
  c.strokeStyle = 'rgba(111,92,60,.5)'; c.lineWidth = .1; for (let x = 42; x < 59; x += 1.4) { c.beginPath(); c.moveTo(x, interp([[39.4, 28.6], [50, 27.8], [59, 30]], x)); c.lineTo(x + .5, interp([[39.4, 28.6], [50, 27.8], [59, 30]], x) + 1); c.stroke(); } /* verwachsene Wirbel */
  c.fillStyle = '#2a2015'; c.beginPath(); c.arc(50.8, 33, .85, 0, 7); c.fill(); c.beginPath(); c.ellipse(55.4, 33.1, 1.6, .65, .15, 0, 7); c.fill(); /* Hüftpfanne (offen), Hüftloch */
  bogenK(c, [[51.6, 34.8], [56, 36.1], [60, 37], [63, 37.7]], .32); /* Schambein */
  // Wirbelsäule: S-förmiger Hals (13 Halswirbel), verwachsene Brustwirbel, freie Schwanzwirbel, Steißknochen
  const reihe = (P, n, fn) => { for (let k = 0; k < n; k++) { const [x, y, a] = aufLinie(P, (k + .5) / n); fn(k, x, y, a); } };
  const HV = [[20.2, 17.2], [21.4, 19.4], [21.7, 21.8], [21.3, 24], [22, 26], [24, 27.4], [26.6, 28.2], [28.8, 28.5]];
  reihe(HV, 13, (k, x, y, a) => { wk(c, x, y, a, .78, .95); knopf(c, x - Math.sin(a) * .5, y + Math.cos(a) * .5, .28, .2, a); });
  reihe([[29.4, 28.5], [40, 28.4]], 5, (k, x, y, a) => wk(c, x, y, a, 2, .95)); platte(c, [[29.2, 27.3], [35, 26.9], [40.2, 27.3], [40.2, 27.9], [29.2, 28]]); /* Brustwirbel mit verwachsenem Kamm */
  reihe([[61.4, 31.8], [65.6, 33]], 5, (k, x, y, a) => { wk(c, x, y, a, .72, .8); kn(c, x, y - .3, x + .3, y - 1, .2, .15, .1); });
  platte(c, [[65.6, 32.3], [69.8, 32.7], [70.8, 33.9], [69.2, 35.2], [66, 34.4]]); /* Steißknochen: trägt die Schwanzfedern */
  // Rippen: oberer und unterer Teil mit Gelenk, Hakenfortsätze greifen auf die nächste Rippe
  for (let k = 0; k < 6; k++) { const x = 29.8 + k * 2.2, J = [x + 2.6 + k * .35, 34 + k * .35], S = lerp([29.8, 37.1], [39.5, 38.7], k / 5);
    bogenK(c, [[x, 28.8], [x + 1.1, 31.4], J], .34); if (k) { bogenK(c, [J, [(J[0] + S[0]) / 2 + .3, (J[1] + S[1]) / 2], S], .28); bogenK(c, [lerp([x, 28.8], J, .5), [x + 2.9, 31.2]], .18); } }
  // Brustbein mit hohem Kiel: hier setzen die großen Flugmuskeln an
  const BD = [[29.4, 36.6], [35, 37.6], [42, 38.8], [49, 40], [52, 40.8]], BV = [[28.3, 38.4], [30.4, 41], [34, 42.9], [39, 43.7], [44, 43.4], [48.6, 42.4], [52, 41]];
  glatt(c, [...BD, ...BV.slice().reverse()]); const gk = c.createLinearGradient(0, 37, 0, 44); gk.addColorStop(0, KN.dunkel); gk.addColorStop(.3, KN.mitte); gk.addColorStop(.85, KN.hell); gk.addColorStop(1, KN.mitte); c.fillStyle = gk; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * px1(c); c.stroke();
  strich(c, [[29.6, 37.9], [36, 39], [44, 40.2], [51, 41.2]], 'rgba(111,92,60,.6)', .12); strich(c, BV.map(([x, y]) => [x + .2, y - .35]), 'rgba(255,255,255,.7)', .18); /* Grenze Brustbeinplatte/Kiel, Kielkante */
  c.fillStyle = 'rgba(42,32,21,.75)'; c.beginPath(); c.ellipse(48.2, 41.3, 1.3, .38, .2, 0, 7); c.fill();
  // Schultergürtel: Rabenbein (stützt die Schulter), Gabelbein, säbelförmiges Schulterblatt
  kn(c, 28.6, 29.6, 41.6, 30.5, .42, .5, .22); bogenK(c, [[27.8, 29], [26.6, 31.6], [26.6, 34.6], [28.2, 37.9]], .3); kn(c, 28.4, 29.8, 30.2, 36.8, .75, .55, .7);
  // Schädel mit großer Augenhöhle, Knochenring im Auge, Schnabelknochen (ohne Zähne)
  platte(c, [[13.2, 15.2], [14, 12.6], [16.4, 11.6], [19.2, 12], [20.8, 13.8], [21, 16], [20, 17.6], [18, 18], [15.6, 17.6]]);
  c.beginPath(); c.ellipse(16, 15, 1.95, 1.85, 0, 0, 7); c.fillStyle = '#241a10'; c.fill(); c.strokeStyle = '#e6dcc2'; c.lineWidth = .32; c.setLineDash([.32, .14]); c.beginPath(); c.arc(16, 15, 1.32, 0, 7); c.stroke(); c.setLineDash([]);
  const bs = am ? 4.4 : 6.8; platte(c, [[14.2, 14.2], [11.4, 15.4], [8.6, 16.7], [bs, 18.2], [9, 18.3], [12, 17.7], [14.4, 17.2]]); c.fillStyle = '#2a2015'; c.beginPath(); c.ellipse(11.4, 16.2, .9, .3, -.35, 0, 7); c.fill();
  bogenK(c, [[12.4, 17.8], [15.6, 17.9], [18.7, 17.6]], .16); platte(c, [[am ? 4.9 : 7.2, 18.5], [10, 18.7], [14, 18.8], [18.6, 18.4], [18.9, 19.2], [14, 19.5], [10, 19.3], [am ? 5.1 : 7.4, 18.9]]);
  if (am) { kn(c, 50.4, 33.2, 46, 38.8, .85, .7, .7); knopf(c, 45.6, 38.6, .4, .3); } else vogelBein(c); /* Amsel: Oberschenkel im Rumpf, Unterschenkel und Lauf im Bildfeld */
  // gefalteter Flügel (Z-förmig): Oberarm nach hinten, Elle und Speiche nach vorn, Handknochen wieder nach hinten
  c.save(); kante(c, [[28.4, 30.3], [40.7, 33], [30.4, 35.1], [37.6, 36.9], [42.6, 37.6]], .9, '0,0,0', .4, 4); /* Schatten unter den Flügelknochen (ohne Weichzeichner) */
  kn(c, 28.4, 29.6, 40.6, 32.2, .95, .8, .7, .02); kn(c, 40.8, 32.9, 30.4, 34.5, .62, .55, .45, .05); kn(c, 40.4, 32.4, 30.6, 33.5, .36, .35, .3); knopf(c, 30, 34.1, .45);
  kn(c, 31.6, 35.2, 37.4, 36.5, .28, .25, .22); kn(c, 30.6, 34.6, 37.6, 36, .55, .5, .4); kn(c, 30.4, 34.3, 28.8, 34.9, .26, .25, .14); kn(c, 37.6, 36.1, 40.4, 36.7, .42, .36, .3); kn(c, 40.4, 36.7, 42.6, 37.1, .3, .28, .12); c.restore();
  lab('Schädel', 17.6, 12.4, 6, 4); lab('Hornschnabel (ohne Zähne)', 9.2, 17.2, 7, 11); lab('Halswirbel (S-förmig)', 21.6, 22.4, 7, 28); lab('Oberarm', 33.5, 30.8, 29, 21); lab('Elle und Speiche', 36, 33.5, 48, 21.5);
  lab('Handknochen', 34.6, 35.4, 67, 23); lab('Brustbein mit Kiel', 38, 42.6, 24, 52); lab('Becken (mit Wirbeln verwachsen)', 56, 30.6, 80, 25); if (am) { c.restore(); amselBeinK(c, false); } };
// Einblendung: rechter Flügel ausgebreitet, von oben gesehen (vorn = oben) – gleiche Knochen wie der Arm des Menschen.
// Längen nach der Taube: Oberarm ≈ 4,6 cm, Elle ≈ 6,3 cm, Mittelhand ≈ 3,6 cm, Armschwingen ≈ 11 cm, längste Handschwingen ≈ 15 cm.
// Die Speiche ist dünn und liegt vorn, die Elle ist dicker, leicht nach hinten gebogen und trägt die Armschwingen (Federpapillen).
// Federn liegen dachziegelartig: von oben deckt jede innere Feder die nächste äußere; Deckfedern decken die Basis der Schwungfedern.
const schwungfeder = (c, b, e, wi, wo, f0, f1, schatten) => { const a = Math.atan2(e[1] - b[1], e[0] - b[0]), l = Math.hypot(e[0] - b[0], e[1] - b[1]); c.save(); c.translate(b[0], b[1]); c.rotate(a);
  const form = () => { c.beginPath(); c.moveTo(0, -wo * .35); c.bezierCurveTo(l * .3, -wo * 1.05, l * .78, -wo * 1.02, l * .97, -wo * .32); c.quadraticCurveTo(l * 1.012, wi * .18, l * .93, wi * .74); c.bezierCurveTo(l * .74, wi * 1.06, l * .28, wi * 1.04, 0, wi * .4); c.closePath(); };
  if (schatten) { c.save(); c.translate(.35, wi * .18); form(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); c.restore(); } /* Schatten auf die darunterliegende Feder */
  form(); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, f0); g.addColorStop(.55, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fill();
  c.save(); c.clip(); const gq = c.createLinearGradient(0, -wo, 0, wi); gq.addColorStop(0, 'rgba(255,255,255,.16)'); gq.addColorStop(.45, 'rgba(255,255,255,0)'); gq.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = gq; c.fillRect(0, -wo * 1.2, l * 1.05, wo * 1.2 + wi * 1.2);
  c.strokeStyle = 'rgba(30,36,46,.18)'; c.lineWidth = .07; c.beginPath(); for (let q = .12; q < .95; q += .07) { c.moveTo(l * q, 0); c.lineTo(l * q + wi * .7, wi * 1.1); c.moveTo(l * q, 0); c.lineTo(l * q + wo * .6, -wo * 1.1); } c.stroke(); c.restore(); /* Äste der Fahne, schräg zur Spitze */
  c.strokeStyle = 'rgba(16,20,28,.55)'; c.lineWidth = .1; form(); c.stroke();
  c.strokeStyle = 'rgba(236,240,245,.6)'; c.lineWidth = .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .55, wi * .05, l * .95, wi * .12); c.stroke(); c.restore(); }; /* Schaft */
const fluegelEinsatz = (c, x, y, w, h, zeit) => { c.save(); c.fillStyle = 'rgba(15,23,42,.88)'; L.rr(c, x, y, w, h, 10); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = '#e2e8f0'; c.font = '700 13px Segoe UI'; c.textAlign = 'left'; c.fillText('Flügel ausgebreitet (von oben)', x + 10, y + 18);
  const s = Math.min((w - 12) / 100, (h - 26) / 50); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x + 6, y + 22); c.scale(s, s); const sw = Math.sin(zeit * 1.6) * .015;
  const ulnaY = q => 12.9 - q * 1.5 + 2.3 * q * (1 - q);
  // Schwungfedern: Handschwingen außen zuerst, dann Armschwingen von außen nach innen (die innere liegt oben)
  const HS = [], AS = [];
  for (let i = 0; i < 10; i++) { const bx = [38.8, 40.7, 42.6, 44.4, 46.2, 48, 50, 52, 54.4, 56][i], a = (75 - i * 6 - (i > 6 ? (i - 6) * .7 : 0)) * Math.PI / 180 + sw, l = [35, 36.5, 38, 39.5, 41, 42.5, 44, 45, 44.5, 42][i]; HS.push([[bx, 11.7 - i * .03], [bx + Math.cos(a) * l, 11.7 + Math.sin(a) * l]]); }
  for (let j = 0; j < 13; j++) { const q = 1 - (j + .5) / 11, x0 = j < 11 ? 17 + q * 19.2 : 15.6 - (j - 11) * 3, y0 = j < 11 ? ulnaY(q) + .7 : 13.6, a = (78 + j * 2.4) * Math.PI / 180 + sw * .5, l = j < 11 ? 33 - j * .38 : 27 - (j - 11) * 3; AS.push([[x0, y0], [x0 + Math.cos(a) * l, y0 + Math.sin(a) * l]]); }
  for (let i = 9; i >= 0; i--) schwungfeder(c, HS[i][0], HS[i][1], 4.4, 1.9, '#9aa3ae', '#4a515b', i < 9);
  AS.forEach(([b, e]) => schwungfeder(c, b, e, 4.3, 2.6, '#aab2bd', '#7b8490', true));
  // Deckfedern: große Handdecken und große Armdecken über den Federbasen, mittlere und kleine Deckfedern, Daumenfittich
  for (let i = 9; i >= 0; i--) { const [b, e] = HS[i]; schwungfeder(c, [b[0] - .4, b[1] - 1.4], lerp(b, e, .29), 3.2, 1.5, '#b3bbc5', '#99a2ad', true); }
  for (let j = 0; j < 13; j++) { const [b, e] = AS[j]; schwungfeder(c, [b[0] + .2, b[1] - 1.6], lerp(b, e, .36), 3.4, 2, '#bcc3cc', '#a1aab5', true); }
  for (let j = 0; j < 16; j++) { const bx = 4 + j * 2.25, by = bx < 17 ? 10.4 : ulnaY((bx - 17) / 19.2) - 1.6, a = (bx < 17 ? 94 : 84) * Math.PI / 180, l = bx < 17 ? 7 : 7.5; schwungfeder(c, [bx, by], [bx + Math.cos(a) * l, by + Math.sin(a) * l], 2.4, 1.4, '#c3c9d2', '#adb5bf', true); }
  // Flügelvorderkante (Flughaut zwischen Schulter und Handgelenk) mit kleinen Deckfedern
  const VK = [[2, 8.4], [9, 7.6], [18, 7], [28, 6.8], [36, 7.2], [39, 8.8], [38.4, 11], [30, 10.8], [20, 11.2], [12, 11.4], [3, 12.2]];
  glatt(c, VK); const gv = c.createLinearGradient(0, 7, 0, 12); gv.addColorStop(0, '#d2d8df'); gv.addColorStop(1, '#b4bcc6'); c.fillStyle = gv; c.fill(); c.strokeStyle = 'rgba(16,20,28,.45)'; c.lineWidth = .1; c.stroke();
  c.save(); glatt(c, VK); c.clip(); c.strokeStyle = 'rgba(70,80,96,.35)'; c.lineWidth = .08; c.beginPath(); for (let r = 0, yy = 8; yy < 12.5; yy += 1.05, r++) for (let xx = 3 + (r % 2) * .8; xx < 39; xx += 1.6) { c.moveTo(xx - .75, yy - .3); c.quadraticCurveTo(xx, yy + .55, xx + .75, yy - .3); } c.stroke(); c.restore();
  [[38.4, 9.2, 44.6, 7.2], [38.8, 9.4, 45.8, 8.2], [39.2, 9.8, 46.6, 9.4]].forEach(([a0, a1, b0, b1]) => schwungfeder(c, [a0, a1], [b0, b1], 1.4, .8, '#a8b0bb', '#7d8692', true)); /* Daumenfittich */
  // Knochen (wie im Röntgenbild darübergelegt)
  kn(c, 3, 11.2, 16.6, 12.6, 2, 2.3, 1.8, .02); /* Oberarm */
  kn(c, 17.2, 11, 36, 9.8, .95, 1, 1.05, -.01); /* Speiche: dünn, vorn */
  kn(c, 17, 12.9, 36.2, 11.4, 1.55, 1.75, 1.25, .04); /* Elle: dick, hinten, leicht gebogen */
  for (let k = 0; k < 11; k++) { const q = (k + .6) / 11.4; knopf(c, 17 + q * 19.2, ulnaY(q) + .86, .26, .2); } /* Federpapillen der Armschwingen */
  knopf(c, 37.2, 10.6, 1.05, .95); kn(c, 38.2, 10.2, 48.4, 10.5, 1.15, 1.1, .85); kn(c, 38.8, 11.5, 48.2, 11.3, .5, .55, .5, .05); /* Handwurzel, Mittelhand (zwei verwachsene Knochen) */
  kn(c, 38.2, 9.6, 41.6, 7.8, .6, .6, .3); kn(c, 49, 10.6, 53.2, 10.9, 1.05, .9, .7); kn(c, 53.2, 10.9, 56.2, 11.1, .55, .55, .2); kn(c, 49, 11.6, 50.8, 12.1, .45, .45, .2); /* Daumen, Finger */
  c.restore();
  const P = (u, v) => [x + 6 + u * s, y + 22 + v * s];
  const tag = (tx, u, v, lu, lv) => { const [ax, ay] = P(u, v), [bx, by] = P(lu, lv); c.font = '12px Segoe UI'; const tw = c.measureText(tx).width + 10; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ax, ay, 2, 0, 7); c.fill(); c.fillStyle = 'rgba(30,41,59,.95)'; L.rr(c, bx - tw / 2, by - 9, tw, 18, 5); c.fill(); c.fillStyle = '#f8fafc'; c.textAlign = 'center'; c.fillText(tx, bx, by + 4); };
  tag('Oberarm', 9, 11.7, 8, 2.6); tag('Speiche', 27, 10.4, 30, 2.6); tag('Handknochen', 44, 10.4, 54, 2.6); tag('Elle', 24, 13, 28, 22); tag('Armschwingen', 22, 34, 14, 46); tag('Handschwingen', 74, 32, 86, 44); c.restore(); };
// Atmung der Vögel (Koordinaten wie das Skelett): Die Lunge ist klein und flach und liegt oben, an Wirbelsäule und Rippen angelegt
// (die Rippen drücken Furchen hinein). Große, dünnwandige Luftsäcke füllen einen großen Teil der Leibeshöhle: vordere (Hals-, Schlüsselbein-,
// vordere Brustluftsäcke) und hintere (hintere Brust- und Bauchluftsäcke). Beim Einatmen füllen sich alle Luftsäcke: Frischluft strömt über
// den Hauptbronchus in die hinteren Säcke; beim Ausatmen strömt sie von dort durch die Lunge nach vorn. Die Lunge wird so immer von hinten
// nach vorn durchströmt.
const reiheW = (c, P, n, fn) => { for (let k = 0; k < n; k++) { const [x, y, a] = aufLinie(P, (k + .5) / n); fn(k, x, y, a); } };
const V_SAECKE = { vorn: [[[21.6, 25.2], [24.6, 24.2], [28, 25.4], [30, 27.6], [29.6, 28.8], [26.4, 28.8], [23, 27.6]], [[25.4, 30.2], [28.4, 29.4], [31.4, 30.2], [32.4, 33.6], [31.8, 37.4], [29.4, 39.6], [26.6, 39], [25, 36], [24.6, 32.6]], [[30.8, 33], [35, 32.6], [40.2, 33], [41.2, 35.6], [40.4, 38.4], [36, 38.6], [32, 37.8], [30.6, 35.6]]],
  hinten: [[[40.8, 32.4], [44.8, 31.6], [48.4, 32.6], [49, 36.4], [48.4, 40.2], [44.4, 40.6], [41.2, 39], [40.4, 35.4]], [[48, 31.2], [52, 29.6], [58, 29.8], [63, 31.4], [66, 34.4], [65.2, 38], [61, 40.6], [55, 42.4], [50, 42.6], [48.2, 40], [47.6, 35.6]]] };
const V_LUNGE = [[29.4, 29.4], [32, 28.9], [36, 28.8], [40, 29], [42.2, 29.6], [41.8, 31], [39, 32], [35, 32.4], [31.6, 32], [29.6, 31]];
const vogelAtmung = (c, t, lab, mitSack) => { const al = c.globalAlpha, sk = .84 + .16 * t.luft;
  // Bezug zum Skelett: Wirbelsäule, Rippen und Brustbein blass
  c.globalAlpha = al * .32; reiheW(c, [[29.4, 28.5], [40, 28.4]], 5, (k, x, y, a) => wk(c, x, y, a, 2, .95));
  for (let k = 0; k < 6; k++) { const x = 29.8 + k * 2.2; bogenK(c, [[x, 28.8], [x + 1.1, 31.4], [x + 2.6 + k * .35, 34 + k * .35]], .34); }
  strich(c, [[28.3, 38.4], [30.4, 41], [34, 42.9], [39, 43.7], [44, 43.4], [48.6, 42.4], [52, 41]], KN.mitte, .3); c.globalAlpha = al;
  if (mitSack) [['vorn', '125,211,252', '186,230,253'], ['hinten', '165,180,252', '199,210,254']].forEach(([g, f, r]) => V_SAECKE[g].forEach(P => { const m = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), Q = P.map(p => [m[0] + (p[0] - m[0]) * sk, m[1] + (p[1] - m[1]) * sk]);
    glatt(c, Q); const gs = c.createRadialGradient(m[0] - 1, m[1] - 1, .3, m[0], m[1], 7); gs.addColorStop(0, `rgba(${f},.16)`); gs.addColorStop(1, `rgba(${f},.42)`); c.fillStyle = gs; c.fill();
    c.strokeStyle = `rgba(${r},.95)`; c.lineWidth = .14; c.stroke(); c.save(); glatt(c, Q); c.clip(); kante(c, Q.slice(0, 4), .5, '255,255,255', .35, 3); c.restore(); })); /* dünnwandige Luftsäcke */
  if (mitSack) { c.setLineDash([.5, .4]); strich(c, [[28.4, 30.6], [31, 30.6], [34, 30.9]], 'rgba(186,230,253,.95)', .22); c.setLineDash([]); } /* Ausstülpung in den hohlen Oberarmknochen */
  // Luftröhre mit Stimmkopf (Syrinx) an der Gabelung, Hauptbronchus durch die Lunge bis in die hinteren Luftsäcke
  const TR = [[13, 18.8], [16.6, 21], [19.4, 24.6], [22.2, 28.6], [25.6, 31], [29.2, 32]];
  strich(c, TR, '#a16207', .7); strich(c, TR, '#fde68a', .5); for (let k = 1; k < 18; k++) { const [x, y, a] = aufLinie(TR, k / 18); c.strokeStyle = 'rgba(161,98,7,.7)'; c.lineWidth = .08; c.beginPath(); c.moveTo(x - Math.sin(a) * .25, y + Math.cos(a) * .25); c.lineTo(x + Math.sin(a) * .25, y - Math.cos(a) * .25); c.stroke(); } /* Knorpelringe */
  c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(29.4, 32, .6, .45, 0, 0, 7); c.fill(); c.strokeStyle = '#a16207'; c.lineWidth = .08; c.stroke();
  // Lunge: rosarot, schwammig, oben angelegt; Rippenfurchen und längs verlaufende Luftröhrchen (Parabronchien)
  glatt(c, V_LUNGE); const g = c.createLinearGradient(0, 28.8, 0, 32.4); g.addColorStop(0, '#be123c'); g.addColorStop(.45, '#f87171'); g.addColorStop(1, '#fda4af'); fuell(c, g, 'rgba(136,19,55,.8)', .12);
  c.save(); glatt(c, V_LUNGE); c.clip(); c.strokeStyle = 'rgba(255,228,230,.5)'; c.lineWidth = .07; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(29.4, 29.5 + k * .6); c.quadraticCurveTo(36, 29.3 + k * .62, 42.4, 29.7 + k * .45); c.stroke(); }
  for (let k = 0; k < 6; k++) { const x = 30.2 + k * 2.2; strich(c, [[x, 28.6], [x + .7, 30.4], [x + 1.4, 32.6]], 'rgba(120,10,40,.45)', .34); } c.restore(); /* Furchen der Rippen */
  strich(c, [[29.6, 32], [32, 31.6], [36, 31.4], [40.4, 31.6], [43.6, 32.6], [46.6, 34]], 'rgba(253,230,138,.75)', .24); /* Hauptbronchus */
  if (mitSack) { const ein = t.einatmen, P1 = ein ? [...TR, [32, 31.6], [36, 31.4], [40.4, 31.6], [44, 32.8], [48, 34.6], [53, 36]] : [[53, 36], [48, 34.2], [43, 31.6], [39, 30.4], [34, 30.2], [30.4, 30.6]],
      P2 = ein ? [[41.6, 30.4], [38, 30.2], [34, 30.4], [32, 32.8], [33.2, 35.6]] : [[33.4, 36], [30.4, 33.2], ...TR.slice().reverse(), [8, 17.6]];
    [[P1, 'rgba(224,242,254,.98)', 9], [P2, 'rgba(203,213,225,.9)', 6]].forEach(([P, f, n]) => { for (let k = 0; k < n; k++) { const [x, y] = aufLinie(P, (k / n + t.fluss) % 1); c.fillStyle = f; c.beginPath(); c.arc(x, y, .36, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,64,120,.45)'; c.lineWidth = .06; c.stroke(); } }); }
  lab('Lunge (an Wirbelsäule und Rippen; Luft strömt in einer Richtung hindurch)', 36, 30, 46, 8); lab('Luftröhre', 18.4, 23.6, 4, 30);
  if (mitSack) { lab('vordere Luftsäcke', 28.4, 35.4, 10, 52); lab('hintere Luftsäcke (' + (t.einatmen ? 'einatmen: füllen sich mit Frischluft' : 'ausatmen: Luft strömt durch die Lunge') + ')', 56, 37, 70, 22); lab('Luft auch in hohlen Knochen', 33, 30.8, 74, 52); } };

// =====================================================================
// SÄUGETIERE: Hund (Koordinaten wie im Versuch „Körperbau“, verkleinert)
// =====================================================================
// Neu 16. 11. 2026: Schäferhund-Typ, Haltung, Umriss und Knochenlage nachgezeichnet nach der gemeinfreien Tafel
// „Der Hund, Tafel 3“ (Ellenberger/Baum, Anatomie des Hundes; grafiken/Dog_anatomy_lateral_skeleton_view_(full).jpg, PD).
// Alle Koordinaten in Bildpunkten dieser Tafel; hundT rechnet sie in das 100×60-Feld um.
const HK = .041, HX0 = 934, HY0 = 1452, hd = (x, y) => [50 + (x - HX0) * HK, 56.3 + (y - HY0) * HK];
const hundT = c => { c.translate(50 - HX0 * HK, 56.3 - HY0 * HK); c.scale(HK, HK); };
// Korrektur 25. 11. 2026 (Haltung wie beim stehenden Schäferhund, nicht wie auf der Tafel mit hochgerecktem Kopf): Hals etwa 45° schräg nach vorn-oben,
// Kopf etwas größer (Kopflänge ≈ 40 % der Widerristhöhe). hw verbiegt Hals und Kopf weich um den Halsansatz (Drehpunkt HP), hkT ist dieselbe Abbildung
// für den starren Kopf als Zeichen-Transformation; Rumpf und Beine bleiben unverändert.
const HP = [560, 556], HQ = [420, 300], HU = [-.546, -.838], HKF = 1.13, HTH = -.25;
const hS = p => { const d = (p[0] - HP[0]) * HU[0] + (p[1] - HP[1]) * HU[1], q = Math.min(1, Math.max(0, (d - 40) / 210)); return q * q * (3 - 2 * q); };
const hw = p => { const s = hS(p), k = 1 + (HKF - 1) * s, x = HQ[0] + (p[0] - HQ[0]) * k - HP[0], y = HQ[1] + (p[1] - HQ[1]) * k - HP[1], a = HTH * s, co = Math.cos(a), si = Math.sin(a); return [HP[0] + x * co - y * si, HP[1] + x * si + y * co]; };
const hkT = c => { c.translate(HP[0], HP[1]); c.rotate(HTH); c.translate(-HP[0], -HP[1]); c.translate(HQ[0], HQ[1]); c.scale(HKF, HKF); c.translate(-HQ[0], -HQ[1]); };
const H_K = [[70, 326], [82, 309], [120, 301], [165, 289], [200, 271], [222, 247], [250, 225], [290, 210], [340, 203], [392, 204], [426, 222], [452, 258], [488, 302], [534, 350], [590, 400], [640, 436], [700, 457], [780, 468], [880, 476], [980, 471], [1080, 462], [1180, 455], [1280, 450], [1360, 454], [1430, 468], [1488, 496], [1526, 540], [1546, 600], [1550, 680], [1538, 760], [1512, 832], [1482, 880], [1452, 904], [1418, 906], [1388, 894], [1356, 860], [1318, 818], [1268, 784], [1200, 768], [1100, 808], [1000, 858], [900, 896], [800, 914], [752, 922], [724, 928], [690, 938], [648, 928], [614, 898], [574, 872], [530, 830], [495, 770], [470, 705], [440, 640], [402, 560], [370, 490], [330, 440], [290, 418], [240, 421], [190, 411], [140, 398], [110, 386], [88, 366], [72, 346]].map(hw);
const H_VN = [[628, 880], [616, 935], [624, 990], [636, 1080], [646, 1180], [652, 1250], [651, 1292], [642, 1338], [630, 1376], [606, 1394], [582, 1406], [566, 1428], [572, 1450], [625, 1454], [690, 1452], [716, 1442], [724, 1400], [720, 1330], [724, 1292], [737, 1266], [732, 1200], [730, 1100], [732, 1000], [742, 942], [750, 900]];
const H_HN = [[1392, 862], [1418, 922], [1460, 990], [1500, 1056], [1540, 1116], [1574, 1170], [1590, 1204], [1594, 1260], [1594, 1340], [1584, 1382], [1564, 1402], [1550, 1426], [1558, 1450], [1612, 1456], [1668, 1455], [1686, 1432], [1682, 1380], [1676, 1300], [1677, 1230], [1682, 1165], [1672, 1124], [1636, 1056], [1592, 978], [1556, 910], [1530, 856]];
const H_VF = [[550, 860], [575, 950], [568, 1000], [558, 1100], [546, 1200], [538, 1256], [524, 1288], [500, 1326], [472, 1356], [444, 1372], [418, 1382], [398, 1398], [406, 1415], [470, 1418], [530, 1413], [552, 1396], [570, 1350], [594, 1302], [610, 1266], [624, 1200], [632, 1100], [640, 1000], [652, 940], [662, 870]];
const H_HF = [[1244, 760], [1266, 830], [1286, 882], [1302, 934], [1330, 1004], [1370, 1074], [1404, 1144], [1418, 1192], [1418, 1260], [1412, 1330], [1400, 1356], [1366, 1372], [1330, 1380], [1304, 1391], [1312, 1408], [1380, 1411], [1442, 1406], [1458, 1380], [1462, 1300], [1468, 1230], [1481, 1165], [1473, 1134], [1442, 1074], [1408, 996], [1382, 918], [1372, 850], [1352, 780]];
const H_OHR0 = [[318, 222], [326, 160], [346, 82], [370, 96], [404, 146], [430, 196], [432, 228], [380, 232]], H_OHR_I0 = [[338, 212], [344, 156], [356, 108], [378, 136], [404, 190], [398, 216]], H_OHR = H_OHR0.map(hw), H_OHR_I = H_OHR_I0.map(hw);
const H_RUTE = [[1478, 492], [1515, 528], [1545, 592], [1560, 690], [1570, 800], [1584, 900], [1610, 990], [1652, 1062], [1712, 1110], [1790, 1140]];
const H_ZEHEN = { vn: [[598, 1428], [624, 1432], [652, 1434]], hn: [[1584, 1430], [1610, 1435], [1636, 1437]], vf: [[428, 1398], [452, 1401], [478, 1402]], hf: [[1334, 1388], [1360, 1392], [1386, 1394]] };
const hWedel = t => Math.sin(t.zeit * 5.5);
const rute = w => H_RUTE.map((p, i) => { const a = w * .2 * i / (H_RUTE.length - 1), dx = p[0] - 1478, dy = p[1] - 492; return [1478 + dx * Math.cos(a) - dy * Math.sin(a), 492 + dx * Math.sin(a) + dy * Math.cos(a)]; });
const band = (P, wf) => { const A = [], B = []; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), w = wf(i / (P.length - 1)); A.push([p[0] + Math.sin(an) * w, p[1] - Math.cos(an) * w]); B.push([p[0] - Math.sin(an) * w, p[1] + Math.cos(an) * w]); }); return [...A, ...B.reverse()]; };
const ruteForm = w => band(rute(w), q => 32 * Math.pow(1 - q, .75) + 4);
// Umriss für die Ansicht ohne Haut: Rumpf + Beine + Rute als ein Pfad
const hundUmriss = (c, t) => { c.beginPath(); glattW(c, H_K); glattW(c, ruteForm(hWedel(t))); [H_VF, H_HF, H_VN, H_HN, H_OHR].forEach(P => { c.moveTo(...P[0]); glattW(c, P, false); }); };
// weich auslaufende Farbfläche (Fellzeichnung) ohne Weichzeichner: Fläche plus mehrere breiter werdende, blasse Ränder
const weichF = (c, pfad, breite, rgb, a, n = 6) => { c.save(); c.lineJoin = 'round'; pfad(); c.fillStyle = `rgba(${rgb},${a})`; c.fill(); c.strokeStyle = `rgba(${rgb},${a / n})`; for (let i = 1; i <= n; i++) { c.lineWidth = breite * 2 * i / n; c.stroke(); } c.restore(); };
const hundHaut = (c, t) => { c.save(); hundT(c); const zf = L.zufall(51), w = hWedel(t);
  const fell = c.createLinearGradient(0, 120, 0, 1450); fell.addColorStop(0, '#a36c38'); fell.addColorStop(.4, '#c48c4e'); fell.addColorStop(.75, '#d6a468'); fell.addColorStop(1, '#e2b87e');
  const ferneF = c.createLinearGradient(0, 800, 0, 1420); ferneF.addColorStop(0, '#6e4a2a'); ferneF.addColorStop(1, '#8e6640');
  const rand = 'rgba(40,24,12,.75)', lw = 3;
  const zehen = (Z, dunkel) => Z.forEach(([x, y]) => { c.strokeStyle = dunkel ? 'rgba(30,18,8,.6)' : 'rgba(50,30,14,.7)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, y, 19, 14, 0, Math.PI * .75, Math.PI * 1.7); c.stroke();
    c.beginPath(); c.moveTo(x - 15, y + 3); c.quadraticCurveTo(x - 29, y + 6, x - 33, y + 16); c.lineTo(x - 17, y + 13); c.closePath(); c.fillStyle = '#2b2119'; c.fill(); });
  // Fellhaare gebündelt in zwei Pfaden (dunkel und hell): am Rumpf nach hinten, an den Beinen nach unten, an Kopf und Hals schräg
  const haare = (n, x0, y0, bw, bh, ri, len, breite, dunkelF, hellF) => { [dunkelF, hellF].forEach((f, j) => { c.beginPath(); for (let k = 0; k < n; k++) { const x = x0 + zf() * bw, y = y0 + zf() * bh, a = ri(x, y) + (zf() - .5) * .35, l = len * (.6 + zf() * .8); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.strokeStyle = f; c.lineWidth = breite; c.lineCap = 'round'; c.stroke(); }); };
  const fellRi = (x, y) => y > 940 ? Math.PI / 2 + .08 : x < 520 ? 1.05 : x > 1470 ? 1.3 : .14 + (y - 450) * .0006;
  // abgewandtes Ohr, abgewandte Beine (im Schatten)
  c.save(); c.translate(34, 6); glatt(c, H_OHR); c.fillStyle = '#3e2a1a'; c.fill(); c.restore();
  [H_VF, H_HF].forEach(P => { const pf = () => glatt(c, P); pf(); c.fillStyle = ferneF; c.fill(); rund(c, pf, 34, '24,14,6', .55, 6); pf(); c.strokeStyle = rand; c.lineWidth = lw; c.stroke(); }); zehen(H_ZEHEN.vf, true); zehen(H_ZEHEN.hf, true);
  // Rute: buschig, hängt locker und wedelt
  const RF = ruteForm(w), rutePf = () => glatt(c, RF); rutePf(); const rg = c.createLinearGradient(1480, 500, 1700, 1150); rg.addColorStop(0, '#3a2818'); rg.addColorStop(.5, '#75522f'); rg.addColorStop(1, '#2f2014'); c.fillStyle = rg; c.fill();
  c.save(); rutePf(); c.clip(); const RL = rute(w); [['rgba(226,186,130,.4)', 60], ['rgba(20,12,6,.4)', 60]].forEach(([f, n]) => { c.beginPath(); for (let k = 0; k < n; k++) { const [x, y, a] = aufLinie(RL, zf()), o = (zf() - .5) * 46; c.moveTo(x - Math.sin(a) * o, y + Math.cos(a) * o); c.lineTo(x - Math.sin(a) * o + Math.cos(a + .25) * 34, y + Math.cos(a) * o + Math.sin(a + .25) * 34); } c.strokeStyle = f; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); }); c.restore();
  rund(c, rutePf, 20, '16,10,4', .55, 6); rutePf(); c.strokeStyle = rand; c.lineWidth = lw; c.stroke();
  // Rumpf mit Kopf und Hals, dann die nahen Beine in derselben Fellfarbe
  const rumpf = () => glatt(c, H_K), alles = () => { c.beginPath(); [H_K, H_VN, H_HN].forEach(P => glattW(c, P)); };
  const ausser = (Ps, fn) => { c.save(); c.beginPath(); c.rect(-5000, -5000, 10000, 10000); Ps.forEach(P => glattW(c, P)); c.clip('evenodd'); fn(); c.restore(); }; /* zeichnet nur außerhalb der genannten Flächen */
  rumpf(); c.fillStyle = fell; c.fill(); ausser([H_VN, H_HN], () => { rumpf(); c.strokeStyle = rand; c.lineWidth = lw; c.stroke(); });
  c.save(); rumpf(); c.clip();
  // Zeichnung des Schäferhunds: dunkler Sattel, dunkle Maske, helle Brust und Kehle
  weichF(c, () => glatt(c, [[540, 440], [620, 432], [760, 452], [900, 464], [1060, 454], [1220, 446], [1380, 446], [1474, 486], [1516, 560], [1506, 626], [1440, 600], [1330, 600], [1200, 614], [1080, 636], [960, 652], [860, 640], [760, 612], [668, 574], [600, 528], [552, 480]]), 46, '30,20,12', .8, 8);
  weichF(c, () => glatt(c, [[66, 324], [104, 302], [160, 292], [206, 276], [234, 298], [228, 340], [198, 378], [130, 392], [84, 372]].map(hw)), 22, '34,22,12', .74, 6);
  weichF(c, () => glatt(c, [[430, 420], [470, 520], [520, 640], [560, 740], [600, 830], [650, 880], [700, 860], [690, 780], [640, 700], [590, 610], [540, 520], [490, 440]].map(hw)), 40, '238,208,160', .34, 6);
  weichF(c, () => glatt(c, [[250, 400], [330, 420], [380, 470], [360, 500], [300, 450], [240, 425]].map(hw)), 16, '240,214,170', .4, 5);
  // Plastik: Licht von oben, Eigenschatten an Bauch und Beininnenseiten, Muskelglanz
  const glanz = (x, y, r, a) => fleck(c, x, y, r, r, '255,236,200', a);
  glanz(610, 690, 170, .3); glanz(1450, 710, 190, .26); glanz(...hw([300, 290]), 130, .2); glanz(880, 600, 260, .14); glanz(...hw([450, 420]), 120, .14); /* Schulter, Oberschenkel, Wange, Brustkorb, Hals */
  c.restore();
  ausser([H_K], () => [H_VN, H_HN].forEach(P => { glatt(c, P); c.fillStyle = fell; c.fill(); glatt(c, P, false); c.strokeStyle = rand; c.lineWidth = lw; c.stroke(); }));
  /* Rundung: Rand nach innen abdunkeln – Rumpf und Beine getrennt, jeweils ohne die Fläche des anderen, damit am Beinansatz keine Naht entsteht */
  const randS = (pf, ohne, extra) => { c.save(); pf(); c.clip(); c.beginPath(); c.rect(-5000, -5000, 10000, 10000); ohne.forEach(P => glattW(c, P)); c.clip('evenodd'); if (extra) extra(); pf(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(34,18,6,.07)'; for (let i = 8; i >= 1; i--) { c.lineWidth = 64 * i / 8; c.stroke(); } c.restore(); };
  randS(rumpf, []); [H_VN, H_HN].forEach(P => randS(() => glatt(c, P), [H_K], () => { kante(c, P.slice(16, 24), 30, '40,22,8', .3, 6); kante(c, P.slice(1, 11), 20, '255,240,210', .22, 5); }));
  c.save(); alles(); c.clip('nonzero');
  fleck(c, 930, 850, 420, 90, '50,28,10', .5); fleck(c, 700, 930, 90, 60, '40,22,8', .45); fleck(c, 1380, 900, 100, 70, '40,22,8', .4); fleck(c, 420, 520, 60, 150, '50,28,10', .3, -.4); /* Schatten unter Bauch, Achsel, Leiste, Kehle */
  haare(2000, 60, 100, 1640, 1360, fellRi, 17, 2.4, 'rgba(45,26,10,.24)', 'rgba(252,226,180,.2)');
  haare(160, 420, 380, 300, 520, () => 1.25, 30, 3.2, 'rgba(60,36,14,.22)', 'rgba(255,238,205,.3)'); /* längeres Fell an Hals und Brust */
  strich(c, [[700, 905], [718, 925], [712, 950]], 'rgba(50,28,12,.45)', 4); strich(c, [[1400, 880], [1428, 905], [1445, 930]], 'rgba(50,28,12,.4)', 4); strich(c, [[1250, 770], [1300, 800], [1340, 840]], 'rgba(50,28,12,.35)', 4); /* Ellenbogen, Knie, Kniefalte */
  c.restore();
  zehen(H_ZEHEN.vn); zehen(H_ZEHEN.hn);
  c.fillStyle = '#2f2722'; c.beginPath(); c.ellipse(688, 1444, 22, 6, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(1660, 1448, 18, 6, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(723, 1272, 7, 11, .2, 0, 7); c.fill(); /* Ballen, Handwurzelballen */
  // Ohr (Stehohr) mit Ohrmuschel; Kopfeinzelheiten in Kopfkoordinaten (hkT)
  c.save(); hkT(c);
  const ohr = () => glatt(c, H_OHR0); ohr(); const og = c.createLinearGradient(330, 120, 420, 230); og.addColorStop(0, '#3a2818'); og.addColorStop(1, '#73502f'); c.fillStyle = og; c.fill(); rund(c, ohr, 12, '14,8,4', .5, 5); ohr(); c.strokeStyle = rand; c.lineWidth = lw; c.stroke();
  glatt(c, H_OHR_I0); const oi = c.createLinearGradient(340, 110, 400, 215); oi.addColorStop(0, 'rgba(120,72,56,.9)'); oi.addColorStop(1, 'rgba(176,118,92,.9)'); c.fillStyle = oi; c.fill(); c.strokeStyle = 'rgba(236,208,170,.55)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 8; k++) { c.moveTo(352 + k * 5, 200); c.lineTo(356 + k * 3, 150 + k * 4); } c.stroke();
  // Nase, Auge (blinzelt), Lefze, Tasthaare
  glatt(c, [[64, 322], [72, 307], [94, 304], [104, 320], [98, 340], [80, 346], [66, 338]]); c.fillStyle = '#16110d'; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(84, 312, 9, 4, -.2, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.ellipse(74, 330, 5, 7, .3, 0, 7); c.fill();
  const zu = (t.zeit % 3.7) < .14;
  fleck(c, 256, 262, 36, 26, '18,10,4', .55); c.fillStyle = '#120c08'; c.beginPath(); c.ellipse(255, 262, 20, 13, -.2, 0, 7); c.fill();
  if (!zu) { const gi = c.createRadialGradient(251, 260, 1, 253, 263, 10.5); gi.addColorStop(0, '#a8702c'); gi.addColorStop(1, '#4e2e12'); c.fillStyle = gi; c.beginPath(); c.arc(253, 263, 10.5, 0, 7); c.fill(); c.fillStyle = '#0a0705'; c.beginPath(); c.arc(252, 263, 5.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(248, 258, 3, 0, 7); c.fill(); }
  else strich(c, [[236, 266], [255, 270], [274, 262]], '#3a2818', 4);
  strich(c, [[232, 252], [254, 246], [278, 254]], 'rgba(20,12,6,.8)', 4); /* Oberlid */
  strich(c, [[86, 360], [140, 374], [196, 380], [226, 370]], 'rgba(20,12,6,.9)', 5); c.fillStyle = 'rgba(20,12,6,.7)'; [[118, 340], [134, 346], [150, 344], [128, 330], [146, 332]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); });
  c.strokeStyle = 'rgba(230,220,200,.55)'; c.lineWidth = 1.6; [[-40, -12], [-46, 4], [-38, 18]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(134, 342); c.quadraticCurveTo(134 + dx * .6, 342 + dy * .3, 134 + dx * 1.4, 342 + dy); c.stroke(); });
  c.restore(); c.restore(); };

// ---- Skelett ----
const H_HALS = [[405, 318], [440, 350], [468, 410], [488, 470], [512, 525], [560, 556]].map(hw);
const H_BRUST = [[575, 560], [700, 552], [800, 543], [900, 530], [1000, 515], [1065, 508]];
const H_LENDE = [[1075, 507], [1200, 495], [1290, 490]];
const H_STERN = [[505, 725], [540, 780], [580, 825], [630, 855], [690, 875], [760, 885], [812, 886]];
const H_RIPPE_E = [[585, 770], [615, 815], [652, 843], [695, 858], [740, 864], [786, 862], [832, 856], [876, 845], [920, 830], [962, 810], [1003, 785], [1045, 752], [1128, 645]];
const KNORPEL_F = '#dfeaf0', KNORPEL_R = '#6f8a98';
const hRippen = c => { // 13 Rippenpaare (9 echte am Brustbein, 3 am Rippenbogen, 1 freie)
  for (let i = 12; i >= 0; i--) { const x = 620 + i * 37, H = [x, interp(H_BRUST, x) + 6], E = H_RIPPE_E[i], b = i === 12 ? 18 : 44 - i * 1.5;
    bogenK(c, [H, [...lerp(H, E, .3)].map((v, j) => j ? v : v + b), [...lerp(H, E, .7)].map((v, j) => j ? v : v + b * .7), E], 15); }
  for (let i = 0; i < 12; i++) { const E = H_RIPPE_E[i]; if (i <= 8) { const S = aufLinie(H_STERN, (i + .6) / 9.4); bogenK(c, [E, [(E[0] + S[0]) / 2 - 6, (E[1] + S[1]) / 2 + 8], [S[0], S[1]]], 11, KNORPEL_F, KNORPEL_R); }
    else { const V = H_RIPPE_E[i - 1]; bogenK(c, [E, [(E[0] + V[0]) / 2, (E[1] + V[1]) / 2 + 26], [V[0] + 4, V[1] + 22]], 10, KNORPEL_F, KNORPEL_R); } }
  for (let k = 0; k < 8; k++) { const [x, y, a] = aufLinie(H_STERN, (k + .5) / 8); wk(c, x, y, a, 34, 18); } }; /* Brustbein aus 8 Teilen */
const hZehenK = (c, B, T) => B.forEach((b, i) => { const t = T[i], m1 = lerp(b, t, .42), m2 = lerp(b, t, .72); m1[1] -= 6; m2[1] -= 4; kn(c, ...b, ...m1, 11, 8, 7); kn(c, ...m1, ...m2, 9, 7, 6); kn(c, ...m2, ...t, 7, 6, 2); });
const knopf = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); const g = c.createRadialGradient(x - rx * .35, y - ry * .35, 1, x, y, Math.max(rx, ry)); g.addColorStop(0, KN.hell); g.addColorStop(.7, KN.mitte); g.addColorStop(1, KN.dunkel); c.fillStyle = g; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * px1(c); c.stroke(); };
const hSchaedel = c => {
  platte(c, [[88, 340], [92, 322], [118, 315], [165, 302], [200, 285], [222, 254], [246, 230], [288, 213], [340, 204], [394, 203], [430, 222], [442, 252], [434, 282], [420, 302], [402, 318], [380, 314], [350, 306], [300, 318], [262, 336], [220, 348], [160, 354], [112, 352]]);
  glatt(c, [[284, 232], [340, 222], [392, 220], [420, 240], [410, 282], [370, 296], [310, 292], [282, 272]]); c.fillStyle = 'rgba(120,96,60,.35)'; c.fill(); /* Schläfengrube */
  strich(c, [[300, 214], [370, 206], [428, 224]], 'rgba(111,92,60,.55)', 3); /* Scheitelkamm */
  c.beginPath(); c.ellipse(254, 262, 26, 24, 0, 0, 7); const ga = c.createRadialGradient(258, 266, 3, 254, 262, 26); ga.addColorStop(0, '#1b140d'); ga.addColorStop(1, '#4a3a26'); c.fillStyle = ga; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 3; c.stroke(); /* Augenhöhle */
  c.fillStyle = '#2a2015'; c.beginPath(); c.ellipse(94, 328, 5, 9, .2, 0, 7); c.fill(); c.beginPath(); c.arc(178, 318, 5, 0, 7); c.fill(); /* Nasenöffnung, Nervenloch */
  // Unterkiefer mit Kronenfortsatz und Gelenk
  platte(c, [[96, 374], [112, 364], [160, 370], [220, 372], [272, 366], [300, 350], [312, 312], [318, 262], [330, 258], [342, 276], [362, 304], [382, 318], [378, 334], [384, 352], [362, 362], [318, 384], [252, 402], [180, 408], [126, 402], [100, 392]], KN.hell, KN.tief);
  glatt(c, [[300, 334], [328, 302], [358, 322], [350, 350], [315, 360]]); c.fillStyle = 'rgba(120,96,60,.3)'; c.fill();
  bogenK(c, [[212, 288], [256, 306], [312, 314], [358, 308], [388, 298]], 11); /* Jochbogen */
  knopf(c, 398, 332, 16, 15); knopf(c, 422, 314, 11); /* Paukenblase, Hinterhauptshöcker */
  // Zähne: Schneidezähne, Eckzähne (Fangzähne), Vorbackenzähne, Reißzahn, Backenzähne
  const zahn = P => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length; i++) c.lineTo(...P[i]); c.closePath(); c.fillStyle = '#fffdf6'; c.fill(); c.strokeStyle = '#8a7650'; c.lineWidth = 1.6; c.stroke(); };
  [96, 104, 112].forEach(x => zahn([[x - 4, 344], [x + 4, 344], [x + 2, 358], [x - 2, 358]]));
  c.beginPath(); c.moveTo(110, 372); c.quadraticCurveTo(106, 350, 113, 334); c.quadraticCurveTo(124, 352, 128, 372); c.closePath(); c.fillStyle = '#fffdf6'; c.fill(); c.strokeStyle = '#8a7650'; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(124, 344); c.quadraticCurveTo(127, 372, 138, 395); c.quadraticCurveTo(147, 372, 149, 344); c.closePath(); c.fill(); c.stroke();
  [[166, 18], [196, 20], [226, 22]].forEach(([x, w]) => zahn([[x - w / 2, 350], [x + w / 2, 350], [x, 368]])); zahn([[240, 348], [282, 344], [276, 360], [266, 372], [258, 360], [250, 366]]); zahn([[288, 344], [312, 340], [308, 356], [292, 358]]);
  [[150, 16], [176, 18], [202, 20], [230, 22]].forEach(([x, w]) => zahn([[x - w / 2, 374], [x + w / 2, 374], [x, 356]])); zahn([[246, 374], [290, 370], [286, 352], [276, 360], [266, 348], [254, 358]]); };
const hundSkelett = (c, t, lab) => { c.save(); hundT(c); const w = hWedel(t), al = c.globalAlpha;
  // abgewandte Beine (blasser, dahinter)
  c.globalAlpha = al * .5;
  kn(c, 522, 712, 600, 944, 26, 28, 24); kn(c, 618, 928, 588, 1252, 12, 15, 8); kn(c, 600, 962, 566, 1252, 18, 15, 14); [[562, 1262], [584, 1262], [566, 1280], [586, 1280]].forEach(([x, y]) => wk(c, x, y, 0, 20, 15)); kn(c, 592, 1262, 608, 1252, 11, 8, 9);
  kn(c, 574, 1284, 514, 1366, 13, 10, 10); hZehenK(c, [[512, 1366], [522, 1370], [532, 1373]], [[410, 1404], [436, 1408], [462, 1410]]);
  kn(c, 1386, 606, 1318, 868, 28, 24, 28, .05); knopf(c, 1298, 866, 9, 15, -.3); kn(c, 1345, 905, 1455, 1160, 7, 9, 8); kn(c, 1324, 890, 1446, 1166, 24, 27, 20); kn(c, 1446, 1184, 1472, 1146, 16, 12, 14);
  [[1448, 1190], [1452, 1210]].forEach(([x, y]) => wk(c, x, y, .1, 22, 16)); kn(c, 1446, 1210, 1424, 1352, 13, 10, 11); hZehenK(c, [[1422, 1354], [1432, 1356], [1442, 1358]], [[1316, 1394], [1342, 1398], [1368, 1400]]);
  c.globalAlpha = al;
  // Wirbelsäule: 7 Hals-, 13 Brust-, 7 Lendenwirbel, Kreuzbein, etwa 20 Schwanzwirbel
  const reihe = (P, n, fn) => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (let k = 0; k < n; k++) { const [x, y, a] = aufLinie(P, (k + .5) / n); fn(k, x, y, a, s / n); } };
  const RL = rute(w); c.save(); glatt(c, [...H_HALS, ...H_BRUST, ...H_LENDE, [1440, 500], ...RL.slice(1)], false); c.strokeStyle = 'rgba(244,114,182,.35)'; c.lineWidth = 64; c.lineCap = 'round'; c.stroke(); c.restore(); /* Wirbelsäule hervorgehoben */
  reihe(RL.slice(1), 20, (k, x, y, a, l) => wk(c, x, y, a, l * .8, 24 * (1 - k / 22) + 4));
  platte(c, [[1290, 476], [1340, 468], [1400, 474], [1446, 490], [1442, 512], [1380, 512], [1300, 506]]); [1320, 1360, 1400].forEach(x => kn(c, x, 476, x + 6, 456, 10, 7, 6)); /* Kreuzbein */
  reihe(H_LENDE, 7, (k, x, y, a, l) => { kn(c, x, y + 4, x - 30, y + 22, 9, 6, 5); kn(c, x + 4, y - 14, x - 8, y - 46, 14, 9, 8); wk(c, x, y, a, l * .86, 32); });
  reihe(H_BRUST, 13, (k, x, y, a, l) => { const hs = [70, 72, 70, 66, 60, 54, 48, 44, 40, 36, 32, 30, 30][k], dx = k < 10 ? 26 - k * 2.4 : k === 10 ? 0 : -8; kn(c, x, y - 10, x + dx, y - 12 - hs, 13, 8, 6); wk(c, x, y, a, l * .88, 26); });
  reihe(H_HALS, 7, (k, x, y, a, l) => { const ux = Math.sin(a), uy = -Math.cos(a); /* (ux,uy) zeigt zum Rücken */
    if (k === 0) { knopf(c, x + 8, y + 2, 36, 24, a); wk(c, x, y, a, l * .7, 26); return; } /* Atlas mit Flügeln */
    if (k === 1) bogenK(c, [[x - l * .45 + ux * 20, y + uy * 20], [x + ux * 32, y + uy * 32], [x + l * .4 + ux * 24, y + uy * 24]], 16); else kn(c, x + ux * 16, y + uy * 16, x + ux * (24 + k * 5) + 6, y + uy * (24 + k * 5), 12, 8, 6);
    wk(c, x + ux * 14, y + uy * 14, a, l * .72, 20); c.save(); c.translate(x - ux * 18, y - uy * 18); c.rotate(a); c.beginPath(); c.moveTo(-l * .4, 0); c.quadraticCurveTo(0, 14, l * .38, -2); c.lineTo(l * .3, -8); c.lineTo(-l * .32, -8); c.closePath(); c.restore(); c.fillStyle = KN.dunkel; c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 1.1 * px1(c); c.stroke(); /* Querfortsatz */
    wk(c, x, y, a, l * .94, 30); });
  hRippen(c);
  c.save(); hkT(c); hSchaedel(c); c.restore();
  // Schultergürtel und nahes Vorderbein
  platte(c, [[562, 498], [608, 480], [672, 477], [716, 494], [726, 528], [704, 566], [658, 612], [612, 656], [582, 692], [558, 710], [536, 704], [532, 682], [540, 640], [546, 580], [550, 530]]); bogenK(c, [[704, 504], [648, 580], [600, 642], [565, 686]], 11); /* Schulterblatt mit Gräte */
  knopf(c, 518, 702, 17); kn(c, 536, 712, 646, 944, 28, 30, 27, .02); /* Oberarm */
  kn(c, 708, 905, 693, 1262, 14, 17, 9, -.01); kn(c, 650, 966, 681, 1262, 20, 16, 16, .015); /* Elle, Speiche */
  [[668, 1270], [690, 1270], [672, 1289], [692, 1289]].forEach(([x, y]) => wk(c, x, y, 0, 21, 16)); kn(c, 697, 1272, 721, 1262, 12, 9, 11); /* Handwurzel */
  kn(c, 690, 1298, 669, 1386, 12, 10, 11); kn(c, 678, 1296, 656, 1386, 14, 10, 12); hZehenK(c, [[652, 1386], [664, 1388], [676, 1390]], [[580, 1440], [606, 1444], [634, 1446]]);
  // Becken und nahes Hinterbein
  platte(c, [[1268, 478], [1290, 458], [1330, 452], [1352, 470], [1372, 520], [1395, 575], [1410, 598], [1398, 618], [1378, 612], [1340, 560], [1295, 515], [1270, 505]]); platte(c, [[1392, 590], [1440, 584], [1500, 584], [1536, 592], [1550, 612], [1530, 632], [1480, 634], [1425, 630], [1398, 622]]);
  c.fillStyle = 'rgba(40,30,18,.75)'; c.beginPath(); c.ellipse(1466, 610, 26, 9, 0, 0, 7); c.fill(); c.strokeStyle = KN.rand; c.lineWidth = 3; c.beginPath(); c.arc(1400, 602, 15, 0, 7); c.stroke(); /* Hüftloch, Hüftpfanne */
  knopf(c, 1428, 596, 16); kn(c, 1402, 606, 1442, 880, 30, 25, 30, .02); knopf(c, 1408, 876, 10, 17, -.4); /* Oberschenkel, Kniescheibe */
  kn(c, 1478, 928, 1626, 1160, 8, 11, 9); kn(c, 1448, 906, 1612, 1168, 26, 30, 21, -.01); /* Wadenbein, Schienbein */
  [[1612, 1190], [1632, 1205], [1615, 1222], [1634, 1236]].forEach(([x, y]) => wk(c, x, y, .1, 22, 16)); kn(c, 1612, 1196, 1654, 1134, 18, 14, 16); /* Fußwurzel mit Fersenbein */
  kn(c, 1640, 1248, 1628, 1380, 12, 10, 11); kn(c, 1626, 1246, 1612, 1380, 14, 10, 12); hZehenK(c, [[1610, 1382], [1622, 1384], [1634, 1386]], [[1564, 1440], [1590, 1446], [1618, 1448]]);
  c.restore();
  lab('Schädel', ...hd(...hw([330, 235])), 9, 3); lab('Halswirbel', ...hd(...hw([478, 440])), 10, 22); lab('Schulterblatt', ...hd(640, 560), 38, 4); lab('Wirbelsäule', ...hd(950, 522), 60, 4); lab('Becken', ...hd(1330, 500), 84, 6);
  lab('Rippen (Brustkorb)', ...hd(880, 700), 53, 41); lab('Oberarm', ...hd(590, 820), 12, 31); lab('Oberschenkel', ...hd(1418, 740), 92, 25); lab('Zehenknochen (Zehengänger)', ...hd(606, 1428), 16, 48); };
// ---- Atmung: Luftröhre im Hals, Lunge im Brustkorb, Zwerchfell als Kuppel ----
const hundAtmung = (c, t, lab) => { c.save(); hundT(c); const zfl = t.luft, al = c.globalAlpha;
  c.globalAlpha = al * .32; hRippen(c); c.globalAlpha = al;
  const ZW = [[1080, 545], [1062, 610], [1018, 680], [955, 745], [890, 800], [848, 846], [832, 888]], gw = [0, .55, .9, 1, .9, .5, 0];
  const Z = ZW.map((p, i) => [p[0] + zfl * 46 * gw[i], p[1] + zfl * 12 * gw[i]]);
  // Lunge: hinten liegt sie dem Zwerchfell an; beim Einatmen dehnt sie sich nach hinten aus
  const LU = [[598, 600], [625, 580], [700, 566], [800, 557], [900, 545], [1000, 535], [1058, 545], ...Z.slice(1, 5).map(p => [p[0] - 18, p[1] - 4]), [830, 830], [790, 836], [748, 834], [722, 806], [700, 794], [668, 814], [628, 808], [598, 772], [584, 712], [586, 650]];
  glatt(c, LU); const g = c.createRadialGradient(760, 640, 20, 800, 680, 330); g.addColorStop(0, '#fbc4cf'); g.addColorStop(.7, '#ef8a9f'); g.addColorStop(1, '#d9607a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#9f1239'; c.lineWidth = 3.5; c.stroke();
  c.save(); glatt(c, LU); c.clip(); c.strokeStyle = 'rgba(159,18,57,.25)'; c.lineWidth = 2; const zf = L.zufall(61); for (let k = 0; k < 240; k++) { c.beginPath(); c.arc(590 + zf() * 520, 540 + zf() * 300, 7 + zf() * 6, 0, 7); c.stroke(); } c.restore(); /* Lungenbläschen */
  strich(c, [[705, 572], [690, 660], [705, 760], [722, 806]], 'rgba(159,18,57,.6)', 3); /* Spalt zwischen den Lungenlappen */
  // Luftröhre mit Knorpelringen, Bronchien
  const TR = [[392, 392], [412, 450], [438, 520], [470, 590], [510, 650], [560, 690], [630, 680], [700, 662], [755, 650]].map(hw);
  strich(c, TR, '#8a6d45', 26); strich(c, TR, '#f1e2c2', 20); for (let k = 1; k < 26; k++) { const [x, y, a] = aufLinie(TR, k / 26); c.strokeStyle = 'rgba(138,109,69,.75)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - Math.sin(a) * 9, y + Math.cos(a) * 9); c.lineTo(x + Math.sin(a) * 9, y - Math.cos(a) * 9); c.stroke(); }
  glatt(c, [[372, 372], [400, 368], [414, 392], [404, 414], [380, 410]].map(hw)); c.fillStyle = '#e8d3a8'; c.fill(); c.strokeStyle = '#8a6d45'; c.lineWidth = 2.5; c.stroke(); /* Kehlkopf */
  [[[755, 650], [820, 662], [900, 650], [990, 610]], [[755, 650], [700, 620], [650, 612]], [[820, 662], [850, 720], [870, 780]], [[900, 650], [950, 700]], [[700, 640], [690, 720], [700, 780]]].forEach((P, i) => strich(c, P, 'rgba(241,226,194,.95)', i < 2 ? 12 : 7));
  // Nasenhöhle und Rachen
  strich(c, [[78, 318], [160, 322], [260, 330], [340, 342], [372, 372]].map(hw), 'rgba(253,230,138,.5)', 14);
  // Zwerchfell: Muskelplatte, gewölbt zur Brust hin
  strich(c, Z, '#8f2d2d', 24); strich(c, Z, '#c75b4f', 18); strich(c, Z.slice(2, 5), 'rgba(240,220,200,.75)', 7); /* Sehnenspiegel in der Mitte */
  // Atemluft: beim Einatmen hinein, beim Ausatmen hinaus
  const AIR = [[50, 318], [160, 322], [260, 330], [350, 346], [392, 392], [412, 450], [438, 520], [470, 590], [510, 650], [560, 690], [630, 680], [700, 662], [755, 650], [830, 662], [920, 648]].map(hw);
  for (let k = 0; k < 14; k++) { const q = (k / 14 + zfl * .5) % 1, [x, y] = aufLinie(AIR, q); c.fillStyle = t.einatmen ? 'rgba(186,230,253,.95)' : 'rgba(203,213,225,.9)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,64,120,.5)'; c.lineWidth = 1.5; c.stroke(); }
  c.restore();
  lab('Luftröhre (mit Knorpelringen)', ...hd(...hw([455, 560])), 11, 24); lab('Lunge (im Brustkorb)', ...hd(880, 620), 60, 4); lab('Rippen', ...hd(992, 556), 84, 12);
  lab('Zwerchfell: ' + (t.einatmen ? 'zieht nach hinten – Luft strömt ein' : 'wölbt sich nach vorn – Luft strömt aus'), ...hd(Z[3][0], Z[3][1]), 66, 46); lab('Nase', ...hd(...hw([78, 318])), 6, 5); };

// Registrierung der Klassen
const KLASSEN = {
  fisch: { name: 'Fische', em: '🐟', herz: 'fisch', arten: [['forelle', 'Bachforelle'], ['karpfen', 'Karpfen']], rate: .8, atemRate: .75, wasser: () => true,
    umriss: (c, t) => fischUmriss(c, FI[t.art]), haut: (c, t) => fischHaut(c, FI[t.art], t, t.art), skelett: (c, t, lab) => fischSkelett(c, FI[t.art], t, lab, t.art), atmung: (c, t, lab) => fischAtmung(c, FI[t.art], t, lab, t.art), herzPos: t => [19.8, kY(FI[t.art], 38.4), 1.5] },
  amphib: { name: 'Amphibien (Lurche)', em: '🐸', herz: 'amphib', arten: [['frosch', 'Grasfrosch'], ['kaulquappe', 'Kaulquappe (Larve)']], rate: .7, atemRate: .7, wasser: t => t.art === 'kaulquappe',
    umriss: (c, t) => t.art === 'frosch' ? glatt(c, frRumpf(t)) : glatt(c, [[10, 30.4], [11.4, 26.6], [15, 23.8], [21, 22.6], [28, 23], [34, 24.6], ...KQ_SAUM.slice(1, 12).map(kqTf(t)), [36, 36.4], [27, 37.6], [19, 37.2], [13.4, 35], [10.6, 32.8]]), haut: (c, t) => t.art === 'frosch' ? froschHaut(c, t) : kqHaut(c, t), skelett: (c, t, lab) => t.art === 'frosch' ? froschSkelett(c, t, lab) : kqSkelett(c, t, lab), atmung: (c, t, lab) => t.art === 'frosch' ? froschAtmung(c, t, lab) : kqAtmung(c, t, lab), herzPos: t => t.art === 'frosch' ? [25.6, 39.4, 1.7] : [14.8, 34.6, 1.1] },
  reptil: { name: 'Reptilien (Kriechtiere)', em: '🦎', herz: 'reptil', arten: [['eidechse', 'Zauneidechse']], rate: .8, atemRate: .45, wasser: () => false,
    umriss: c => eUmriss(c), haut: eidechseHaut, skelett: eidechseSkelett, atmung: eidechseAtmung, herzPos: () => [24.6, 46.8, 1.1] },
  vogel: { name: 'Vögel', em: '🐦', herz: 'vierer', arten: [['taube', 'Taube'], ['amsel', 'Amsel']], rate: 2.6, atemRate: .55, wasser: () => false,
    umriss: (c, t) => { if (t.art === 'amsel') { c.save(); amselT(c); c.beginPath(); glattW(c, VO.amsel.k); glattW(c, VO.amsel.sch); c.restore(); } else glatt(c, VO[t.art].k); }, haut: (c, t) => t.art === 'amsel' ? amselHaut(c, t) : vogelHaut(c, t, t.art), skelett: (c, t, lab) => vogelSkelett(c, t, lab, t.art),
    atmung: (c, t, lab) => { if (t.art !== 'amsel') return vogelAtmung(c, t, lab, t.luftsaecke); c.save(); amselT(c); vogelAtmung(c, t, (tx, x, y, lx, ly) => lab(tx, ...amA(x, y), lx, ly), t.luftsaecke); c.restore(); }, herzPos: t => t.art === 'amsel' ? [...amA(31.8, 36.4), 1.5] : [31.8, 36.4, 1.9] },
  saeuger: { name: 'Säugetiere', em: '🐕', herz: 'vierer', arten: [['hund', 'Hund']], rate: 1.4, atemRate: .4, wasser: () => false,
    umriss: (c, t) => { c.save(); hundT(c); hundUmriss(c, t); c.restore(); }, haut: hundHaut, skelett: hundSkelett, atmung: hundAtmung, herzPos: () => [...hd(712, 795), 1.9] }
};
const KL_KEYS = Object.keys(KLASSEN);
const STECKBRIEF = {
  fisch: [['Haut', 'Knochenschuppen mit Schleimschicht'], ['Atmung', 'Kiemen'], ['Körpertemperatur', 'wechselwarm'], ['Fortpflanzung', 'Laich ohne Schale im Wasser, äußere Befruchtung']],
  amphib: [['Haut', 'nackt, feucht, mit Schleimdrüsen'], ['Atmung', 'Kaulquappe: Kiemen · Frosch: Lunge + Haut'], ['Körpertemperatur', 'wechselwarm'], ['Fortpflanzung', 'Laich ohne Schale im Wasser, äußere Befruchtung']],
  reptil: [['Haut', 'trocken, mit Hornschuppen (Häutung)'], ['Atmung', 'Lunge'], ['Körpertemperatur', 'wechselwarm'], ['Fortpflanzung', 'Eier mit ledriger Schale an Land, innere Befruchtung']],
  vogel: [['Haut', 'Federn, an den Beinen Hornschuppen'], ['Atmung', 'Lunge mit Luftsäcken'], ['Körpertemperatur', 'gleichwarm (ca. 41 °C)'], ['Fortpflanzung', 'Eier mit Kalkschale, Brutpflege, innere Befruchtung']],
  saeuger: [['Haut', 'Haare (Fell), Schweiß- und Talgdrüsen'], ['Atmung', 'Lunge, Zwerchfell'], ['Körpertemperatur', 'gleichwarm (Hund ca. 38,5 °C)'], ['Fortpflanzung', 'lebend geboren, Junge trinken Milch']]
};
const HERZ_TITEL = { fisch: 'Herz: 1 Vorhof + 1 Kammer', amphib: 'Herz: 2 Vorhöfe + 1 Kammer', reptil: 'Herz: 2 Vorhöfe + 1 Kammer mit unvollständiger Scheidewand', vierer: 'Herz: 2 Vorhöfe + 2 Kammern' };

// Herz-Schema (von vorn gesehen: die rechte Herzhälfte des Tieres liegt links im Bild) mit Kreislauf
const herzSchema = (c, x, y, w, hh, typ, p, zeit) => {
  c.save(); c.fillStyle = 'rgba(15,23,42,.88)'; L.rr(c, x, y, w, hh, 12); c.fill(); c.fillStyle = '#e2e8f0'; c.font = '700 13px Segoe UI'; c.textAlign = 'left'; c.fillText(HERZ_TITEL[typ], x + 12, y + 19);
  const hw = Math.min(170, w * .36), hx = x + 86, hy = y + 30, hH = hh - 76, va = 1 - .1 * bump(p, 0, .14), vk = 1 - .12 * bump(p, .18, .46);
  const raum = (x0, y0, ww, h0, sk, farbe, text) => { const cx = x0 + ww / 2, cy = y0 + h0 / 2; c.save(); c.translate(cx, cy); c.scale(sk, sk); L.rr(c, -ww / 2, -h0 / 2, ww, h0, Math.min(ww, h0) * .32);
    if (Array.isArray(farbe)) { const g = c.createLinearGradient(-ww / 2, 0, ww / 2, 0); farbe.forEach(([q, f]) => g.addColorStop(q, f)); c.fillStyle = g; } else c.fillStyle = farbe; c.fill(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    c.fillStyle = '#fff'; c.font = '600 11px Segoe UI'; c.textAlign = 'center'; String(text).split('\n').forEach((tz, i, A) => c.fillText(tz, cx, cy + 4 + (i - (A.length - 1) / 2) * 13)); };
  const pf = (x1, y1, x2, y2, f, t, links) => { c.save(); c.setLineDash([6, 4]); c.lineDashOffset = -zeit * 24; L.pfeil(c, x1, y1, x2, y2, f, 3, 9); c.restore(); c.fillStyle = '#cbd5e1'; c.font = '11px Segoe UI'; c.textAlign = links ? 'right' : 'left'; String(t).split('\n').forEach((tz, i) => c.fillText(tz, links ? Math.min(x1, x2) - 4 : Math.max(x1, x2) + 4, y1 + 4 + i * 12 - (String(t).includes('\n') ? 6 : 0))); };
  const yA = hy, hA = hH * .38, yK = hy + hH * .44, hK = hH * .56;
  if (typ === 'fisch') { raum(hx + hw * .24, yA, hw * .52, hA, va, BLAU, 'Vorhof'); raum(hx + hw * .2, yK, hw * .6, hK, vk, BLAU, 'Kammer');
    pf(hx - 4, yA + hA / 2, hx + hw * .22, yA + hA / 2, BLAU, 'vom\nKörper', true); pf(hx + hw * .82, yK + hK / 2, hx + hw + 26, yK + hK / 2, BLAU, 'zu den\nKiemen', false); }
  else { raum(hx, yA, hw * .47, hA, va, BLAU, 'rechter\nVorhof'); raum(hx + hw * .53, yA, hw * .47, hA, va, ROT, 'linker\nVorhof');
    pf(hx - 30, yA + hA / 2, hx - 2, yA + hA / 2, BLAU, typ === 'amphib' ? 'vom Körper\n(+ Haut)' : 'vom\nKörper', true); pf(hx + hw + 30, yA + hA / 2, hx + hw + 2, yA + hA / 2, ROT, 'von der\nLunge', false); /* Frosch: Hautvenen münden in die Körpervenen → rechter Vorhof */
    if (typ === 'vierer') { raum(hx, yK, hw * .47, hK, vk, BLAU, 'rechte\nKammer'); raum(hx + hw * .53, yK, hw * .47, hK, vk, ROT, 'linke\nKammer'); pf(hx - 2, yK + hK / 2, hx - 30, yK + hK / 2, BLAU, 'zur\nLunge', true); pf(hx + hw + 2, yK + hK / 2, hx + hw + 30, yK + hK / 2, ROT, 'zum\nKörper', false); }
    else { const amph = typ === 'amphib'; raum(hx, yK, hw, hK, vk, amph ? [[0, '#5b6cf0'], [.5, LILA], [1, '#d94b8a']] : [[0, BLAU], [.4, BLAU], [.5, LILA], [.6, ROT], [1, ROT]], amph ? 'eine Kammer:\nMischblut' : '');
      if (!amph) { c.save(); c.translate(hx + hw / 2, yK + hK / 2); c.scale(vk, vk); c.strokeStyle = '#f8fafc'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, hK / 2 - 2); c.lineTo(0, -hK * .08); c.stroke(); c.restore(); c.fillStyle = '#fff'; c.font = '600 10px Segoe UI'; c.textAlign = 'center'; c.fillText('unvollständige Scheidewand', hx + hw / 2, yK + hK + 12); }
      pf(hx - 2, yK + hK / 2, hx - 30, yK + hK / 2, amph ? LILA : '#6d5ce7', amph ? 'zu Lunge\n+ Haut' : 'zur\nLunge', true); pf(hx + hw + 2, yK + hK / 2, hx + hw + 30, yK + hK / 2, amph ? LILA : '#e0457b', 'zum\nKörper', false); } }
  c.fillStyle = 'rgba(255,255,255,.9)'; [[.5, .41]].forEach(() => { [hx + hw * .25, hx + hw * .75].forEach((vx, i) => { if (typ === 'fisch' && i) return; const xx = typ === 'fisch' ? hx + hw * .5 : vx; c.beginPath(); c.moveTo(xx - 7, yK - 3); c.lineTo(xx, yK + 5); c.lineTo(xx + 7, yK - 3); c.closePath(); c.fill(); }); }); /* Herzklappen */
  // Kreislauf-Schema
  const kx = x + w - Math.min(150, w * .3), kw = Math.min(140, w * .28), ky = y + 30, kh = hh - 78, kc = kx + kw / 2;
  const knoten = (xx, yy, t, f) => { c.font = '600 11px Segoe UI'; const tw = c.measureText(t).width + 12; c.fillStyle = f; L.rr(c, xx - tw / 2, yy - 10, tw, 20, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(t, xx, yy + 4); };
  const bogen = (x1, y1, x2, y2, bx, f) => { c.save(); c.strokeStyle = f; c.lineWidth = 3; c.setLineDash([6, 4]); c.lineDashOffset = -zeit * 24; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(bx, (y1 + y2) / 2, x2, y2); c.stroke(); c.restore(); const a = Math.atan2(y2 - (y1 + y2) / 2, x2 - bx); c.fillStyle = f; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 9 * Math.cos(a - .45), y2 - 9 * Math.sin(a - .45)); c.lineTo(x2 - 9 * Math.cos(a + .45), y2 - 9 * Math.sin(a + .45)); c.fill(); };
  if (typ === 'fisch') { const yH = ky + kh / 2, yO = ky + 6, yU = ky + kh - 6; bogen(kc - 30, yH - 10, kc + 22, yO + 10, kc - 28, BLAU); bogen(kc + 34, yO + 12, kc + 34, yU - 12, kc + 60, ROT); bogen(kc + 22, yU - 10, kc - 30, yH + 12, kc - 28, BLAU);
    knoten(kc - 34, yH, 'Herz', '#7f1d1d'); knoten(kc + 30, yO, 'Kiemen', '#0e7490'); knoten(kc + 30, yU, 'Körper', '#334155'); c.fillStyle = '#cbd5e1'; c.font = '11px Segoe UI'; c.textAlign = 'center'; c.fillText('einfacher Kreislauf', kc, y + hh - 9); }
  else { const yO = ky + 6, yH = ky + kh / 2, yU = ky + kh - 6, zuL = typ === 'amphib' ? LILA : typ === 'reptil' ? '#6d5ce7' : BLAU, zuK = typ === 'amphib' ? LILA : typ === 'reptil' ? '#e0457b' : ROT;
    bogen(kc - 12, yH - 10, kc - 12, yO + 10, kc - 44, zuL); bogen(kc + 12, yO + 10, kc + 12, yH - 10, kc + 44, ROT); bogen(kc + 12, yH + 10, kc + 12, yU - 10, kc + 44, zuK); bogen(kc - 12, yU - 10, kc - 12, yH + 10, kc - 44, BLAU);
    knoten(kc, yO, typ === 'amphib' ? 'Lunge + Haut' : 'Lunge', '#0e7490'); knoten(kc, yH, 'Herz', '#7f1d1d'); knoten(kc, yU, 'Körper', '#334155'); c.fillStyle = '#cbd5e1'; c.font = '11px Segoe UI'; c.textAlign = 'center'; c.fillText('doppelter Kreislauf', kc, y + hh - 9); }
  c.font = '11px Segoe UI'; c.textAlign = 'left'; let lx = x + 12; [[ROT, 'sauerstoffreich'], [BLAU, 'sauerstoffarm'], [LILA, 'gemischt']].forEach(([f, t]) => { c.fillStyle = f; c.beginPath(); c.arc(lx + 5, y + hh - 12, 5, 0, 7); c.fill(); c.fillStyle = '#cbd5e1'; c.fillText(t, lx + 14, y + hh - 8); lx += c.measureText(t).width + 30; });
  c.restore(); };

const MERKMALE = [
  ['Atmen ihr ganzes Leben lang mit Kiemen', 'fisch'], ['Herz mit nur einem Vorhof und einer Kammer', 'fisch'], ['Seitenlinie spürt Wasserbewegungen', 'fisch'],
  ['Nackte, feuchte Haut mit Schleim – auch Hautatmung', 'amphib'], ['Larve mit Kiemen, später Lunge (Metamorphose)', 'amphib'], ['Herz: zwei Vorhöfe, eine Kammer ohne Scheidewand', 'amphib'],
  ['Trockene Haut mit Hornschuppen, regelmäßige Häutung', 'reptil'], ['Eier mit ledriger Schale werden an Land vergraben', 'reptil'], ['Herzkammer mit unvollständiger Scheidewand', 'reptil'],
  ['Körper mit Federn bedeckt', 'vogel'], ['Brustbein mit Kiel, hohle Knochen', 'vogel'], ['Lunge mit Luftsäcken', 'vogel'],
  ['Körper mit Haaren (Fell) bedeckt', 'saeuger'], ['Junge trinken Milch bei der Mutter', 'saeuger'], ['Zwerchfell trennt Brust- und Bauchraum', 'saeuger']
];
const umbruch = (c, text, maxW) => { const Z = []; let zz = ''; text.split(' ').forEach(w => { if (zz && c.measureText(zz + ' ' + w).width > maxW) { Z.push(zz); zz = w; } else zz = zz ? zz + ' ' + w : w; }); if (zz) Z.push(zz); return Z; };

L.versuch({ id: 'wirbeltiere', fach: 'biologie', bereich: 'Tiere', icon: '🐟', titel: 'Wirbeltierklassen: Forelle, Frosch, Eidechse, Taube, Hund', jg: '5–6', stichworte: 'Tiere Fische Bachforelle Karpfen Amphibien Lurche Grasfrosch Kaulquappe Reptilien Zauneidechse Eidechse Vögel Taube Amsel Säugetiere Hund Skelett Atmung Herz Luftsäcke',
  kurz: 'Fische, Amphibien, Reptilien, Vögel und Säugetiere nebeneinander: Körperbedeckung, Skelett mit Wirbelsäule, Atmungsorgane und Herz ein- und ausblenden – mit Vergleichstabelle und Zuordnungsübung.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Squelette_oiseau.svg.png', 'Vogel (Taube)'], ['Skeleton_of_Lizard.png', 'Eidechse'], ['Rana_skeleton.png', 'Frosch (von oben)'], ['FMIB_50414_Skeleton_of_the_Common_Perch.jpeg', 'Barsch'], ['Dog_anatomy_lateral_skeleton_view_(full).jpg', 'Hund'], ['Skeleton_with_outline_of_a_horse.png', 'Pferd']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let links = 'fisch', rechts = 'amphib', zeit = 0, fluss = 0, beschr = true, luftsaecke = true, bewegung = true, uebung = false;
    const art = { fisch: 'forelle', amphib: 'frosch', reptil: 'eidechse', vogel: 'taube', saeuger: 'hund' }, eb = { haut: true, skelett: false, atmung: false, herz: false };
    const gesehen = new Set();
    // Zuordnungsübung
    let reihe = [], zuord = [], drag = null, sel = null, geprueft = false, richtigZahl = 0, besteZahl = 0;
    const mischen = () => { reihe = MERKMALE.map((_, i) => i); for (let i = reihe.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [reihe[i], reihe[j]] = [reihe[j], reihe[i]]; } zuord = MERKMALE.map(() => null); geprueft = false; sel = null; };
    mischen();
    const pruefen = () => { richtigZahl = MERKMALE.filter((m, i) => zuord[i] === m[1]).length; besteZahl = Math.max(besteZahl, richtigZahl); geprueft = true; L.toast(`${richtigZahl} von ${MERKMALE.length} richtig zugeordnet`); };
    const bGeo = () => { const W = C.w, Hh = C.h, cols = W > 1050 ? 4 : 3, kw = (W - 20) / cols - 10, kh = 50, poolY = 50, rows = Math.ceil(MERKMALE.length / cols), boxY = Math.max(Hh * .5, poolY + rows * (kh + 8) + 8), bw = (W - 20) / 5; return { W, Hh, cols, kw, kh, poolY, boxY, bw }; };
    const kPos = G => { const pos = [], inBox = {}; KL_KEYS.forEach(k => { inBox[k] = MERKMALE.filter((m, i) => zuord[i] === k).length; }); const zaehl = {}; let pi = 0;
      reihe.forEach(i => { const zz = zuord[i]; if (zz == null) { const col = pi % G.cols, row = Math.floor(pi / G.cols); pos[i] = { x: 15 + col * (G.kw + 10), y: G.poolY + row * (G.kh + 8), w: G.kw, h: G.kh, klein: false }; pi++; }
        else { const k = KL_KEYS.indexOf(zz), nn = zaehl[zz] = (zaehl[zz] || 0) + 1, frei = G.Hh - G.boxY - 52, dy = Math.min(48, frei / Math.max(1, inBox[zz])); pos[i] = { x: 10 + k * G.bw + 5, y: G.boxY + 44 + (nn - 1) * dy, w: G.bw - 10, h: Math.min(44, dy - 3), klein: true }; } });
      return pos; };
    v.zeiger(C.cv, {
      down: p => { if (!uebung) return; const G = bGeo(), P = kPos(G); const treffer = reihe.slice().reverse().find(i => { const q = P[i]; return p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h; });
        if (treffer != null) { drag = { i: treffer, ox: p.x - P[treffer].x, oy: p.y - P[treffer].y, x: p.x, y: p.y, x0: p.x, y0: p.y, moved: false }; return; }
        if (sel != null) { if (p.y > G.boxY) { zuord[sel] = KL_KEYS[L.clamp(Math.floor((p.x - 10) / G.bw), 0, 4)]; } else zuord[sel] = null; sel = null; geprueft = false; v.aktualisiere(); } },
      move: p => { if (drag) { drag.x = p.x; drag.y = p.y; if (Math.hypot(p.x - drag.x0, p.y - drag.y0) > 8) drag.moved = true; } },
      up: p => { if (!drag) return; const G = bGeo(); if (drag.moved) { zuord[drag.i] = p.y > G.boxY ? KL_KEYS[L.clamp(Math.floor((p.x - 10) / G.bw), 0, 4)] : null; sel = null; geprueft = false; } else sel = sel === drag.i ? null : drag.i; drag = null; v.aktualisiere(); } });
    const malBrett = () => { const G = bGeo(), { W, Hh } = G, P = kPos(G); M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T5: Spalten als Karten
      M.text(c, 'Ordne die Merkmale zu: Karte ziehen – oder antippen, dann Klasse antippen.', 15, 30, { stufe: 'titel', halo: true });
      KL_KEYS.forEach((k, i) => { const x = 10 + i * G.bw, K = KLASSEN[k]; M.karte(c, x + 2, G.boxY, G.bw - 4, Hh - G.boxY - 6, { streifen: false, rand: sel != null ? M.hd('#d97706', '#f59e0b') : undefined });
        c.fillStyle = L.farbe('text'); c.font = M.font(16, 700); c.textAlign = 'center'; c.fillText(K.em + ' ' + K.name.replace(/ \(.*\)/, ''), x + G.bw / 2, G.boxY + 28); });
      const karte = (i, q, schwebt) => { const m = MERKMALE[i], gut = zuord[i] === m[1]; c.save(); if (schwebt) { c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; }
        c.fillStyle = sel === i ? '#fef3c7' : M.farbe('surface2'); L.rr(c, q.x, q.y, q.w, q.h, 10); c.fill(); c.shadowBlur = 0; // Merkmalskachel surface2, angetippt hellgelb
        c.strokeStyle = geprueft && zuord[i] != null ? (gut ? M.farbe('gut') : M.farbe('warn')) : sel === i ? '#f59e0b' : M.farbe('line'); c.lineWidth = geprueft && zuord[i] != null ? 3 : 1.5; c.stroke();
        c.fillStyle = sel === i ? '#111' : L.farbe('text'); c.font = M.font(q.klein ? 13 : 15); c.textAlign = 'left'; const Z = umbruch(c, m[0], q.w - 28), lh = q.klein ? 14 : 18; Z.slice(0, 2).forEach((zz, k) => c.fillText(zz, q.x + 8, q.y + q.h / 2 + 5 + (k - (Math.min(2, Z.length) - 1) / 2) * lh));
        if (geprueft && zuord[i] != null) { c.fillStyle = gut ? M.farbe('gut') : M.farbe('warn'); c.font = M.font(14, 700); c.textAlign = 'right'; c.fillText(gut ? '✔' : '✖', q.x + q.w - 6, q.y + 15); } c.restore(); };
      reihe.forEach(i => { if (!drag || drag.i !== i || !drag.moved) karte(i, P[i], false); });
      if (drag && drag.moved) karte(drag.i, { ...P[drag.i], x: drag.x - drag.ox, y: drag.y - drag.oy }, true);
      const fertig = zuord.filter(x => x != null).length; c.fillStyle = L.farbe('muted'); c.font = '14px Segoe UI'; c.textAlign = 'right'; c.fillText(`${fertig} von ${MERKMALE.length} zugeordnet${geprueft ? ` · ${richtigZahl} richtig` : ''}`, W - 15, 30); };

    const panel = (key, px0, py0, pw, ph, seite) => { const K = KLASSEN[key], a = art[key];
      const pa = (zeit * K.atemRate + seite * .3) % 1, ph2 = (zeit * K.rate + seite * .37) % 1;
      const t = { zeit, art: a, mo: bump(pa, 0, .45), ko: bump(pa, .45, .95), fx: Math.cos(.85 * Math.sin(zeit * 2 * Math.PI * .9 + seite)), fxk: Math.cos(.6 * Math.sin(zeit * 2 * Math.PI * 1.6 + seite)), kehle: .5 + .5 * Math.sin(zeit * 2 * Math.PI * 1.5), atem: Math.sin(2 * Math.PI * pa), luft: .5 - .5 * Math.cos(2 * Math.PI * pa), einatmen: pa < .5, puls: ph2, beat: bump(ph2, 0, .14) * .45 + bump(ph2, .18, .46), fluss: fluss + seite * .13, luftsaecke };
      M.bildfeld(c, px0, py0, pw, ph, null); // Bildfeld: Schatten und Rahmen wie alle Karten
      c.save(); L.rr(c, px0, py0, pw, ph, 12); c.clip();
      const wasser = K.wasser(t); const bg = c.createLinearGradient(0, py0, 0, py0 + ph); if (wasser) { bg.addColorStop(0, '#1f6f99'); bg.addColorStop(1, '#0b2a44'); } else { bg.addColorStop(0, '#4f7fbf'); bg.addColorStop(1, '#13294b'); } c.fillStyle = bg; c.fillRect(px0, py0, pw, ph);
      const herzH = eb.herz ? Math.min(178, ph * .3) : 0, stH = 92, s = Math.max(1, Math.min((pw - 24) / 100, (ph - 40 - herzH - stH) / 60)), ox = px0 + (pw - 100 * s) / 2, oy = py0 + 36 + Math.max(0, (ph - 40 - herzH - stH - 60 * s) / 2);
      if (wasser) { for (let k = 0; k < 6; k++) { const xx = px0 + ((k * 97 + zeit * 12) % pw), br = 34 + (k % 3) * 14, hh = ph * (.55 + (k % 2) * .2), gl = c.createLinearGradient(0, py0, 0, py0 + hh); gl.addColorStop(0, 'rgba(224,242,254,.17)'); gl.addColorStop(1, 'rgba(224,242,254,0)'); c.fillStyle = gl; [1, .6, .28].forEach(f => { const b = br * f, m = (br - b) / 2; c.beginPath(); c.moveTo(xx + m, py0); c.lineTo(xx + m + b, py0); c.lineTo(xx + m + b - hh * .16, py0 + hh); c.lineTo(xx + m - hh * .16, py0 + hh); c.fill(); }); } /* weiche Lichtbahnen von der Wasseroberfläche */
        c.strokeStyle = 'rgba(224,242,254,.5)'; c.lineWidth = 1; for (let k = 0; k < 7; k++) { const bx = px0 + ((k * 131) % pw), by = py0 + ph - ((zeit * 30 + k * 83) % (ph * .9)); c.beginPath(); c.arc(bx + Math.sin(by * .05) * 4, by, 2 + (k % 3), 0, 7); c.stroke(); } }
      else { const by = oy + 56.3 * s, bo = c.createLinearGradient(0, by - 4 * s, 0, py0 + ph); bo.addColorStop(0, 'rgba(8,16,34,0)'); bo.addColorStop(.25, 'rgba(8,16,34,.3)'); bo.addColorStop(1, 'rgba(8,16,34,.5)'); c.fillStyle = bo; c.fillRect(px0, by - 4 * s, pw, py0 + ph - by + 4 * s); fleck(c, ox + 50 * s, by, 47 * s, 2.6 * s, '0,0,0', .55); } /* Boden mit weichem Schatten */
      M.schild(c, `${K.em} ${K.name} – ${K.arten.find(x => x[0] === a)[1]}`, px0 + 10, py0 + 20, { k: 1.1, klemmen: false }); // Titel als Schild im Bildfeld
      const LAB = [], lab = (tx, x, y, lx, ly) => LAB.push({ tx, x, y, lx, ly });
      c.save(); c.translate(ox, oy); c.scale(s, s); c.lineJoin = 'round';
      const innen = eb.skelett || eb.atmung || eb.herz;
      if (eb.haut) { c.save(); ebene(c, innen ? .5 : 1, e => K.haut(e, t)); c.restore(); if (innen) { c.save(); K.umriss(c, t); c.strokeStyle = 'rgba(224,242,254,.55)'; c.lineWidth = .2; c.stroke(); c.restore(); } }
      else { c.save(); K.umriss(c, t); c.fillStyle = 'rgba(219,234,254,.16)'; c.fill(); c.strokeStyle = 'rgba(224,242,254,.6)'; c.lineWidth = .22; c.stroke(); c.restore(); }
      if (eb.haut && !innen) { const HL = { fisch: ['Schuppen mit Schleim', 34, 22, 30, 4], amphib: a === 'frosch' ? ['nackte, feuchte Haut', 50, 26, 58, 14] : ['nackte Haut', 26, 24, 30, 10], reptil: ['Hornschuppen', 36, 41, 40, 30], vogel: ['Federn', 50, 30, 62, 16], saeuger: ['Fell aus Haaren', ...hd(950, 560), 66, 6] }[key]; lab(...HL); if (key === 'vogel') lab('Hornschuppen an den Beinen', ...(a === 'amsel' ? lerp(AMB.J, AMB.F, .55) : [47.4, 51]), 70, 50); }
      if (eb.skelett) K.skelett(c, t, lab);
      if (eb.atmung) K.atmung(c, t, lab);
      if (eb.herz) { const [hx, hy, hr] = K.herzPos(t); herzOrgan(c, hx, hy, hr * 1.35, t.beat); lab('Herz', hx, hy, hx - 8, hy + 12); }
      c.restore();
      // Beschriftungen ohne Überlappung
      const einsatz = eb.skelett && key === 'vogel' ? (() => { const ew = Math.min(pw * .6, 420), eh = Math.min(ew * .42 + 30, oy + 18 * s - py0 - 42); return eh > 90 ? [px0 + pw - ew - 10, py0 + 38, ew, eh] : null; })() : null;
      if (einsatz) fluegelEinsatz(c, ...einsatz, zeit);
      if (beschr) { c.font = M.font(13, 600); const belegt = einsatz ? [[einsatz[0], einsatz[1], einsatz[0] + einsatz[2], einsatz[1] + einsatz[3]]] : []; LAB.forEach(L0 => { const tx = ox + L0.x * s, ty = oy + L0.y * s, w = c.measureText(L0.tx).width + 13, hh = 20; let bx = L.clamp(ox + L0.lx * s, px0 + w / 2 + 4, px0 + pw - w / 2 - 4), by = L.clamp(oy + L0.ly * s, py0 + 40, py0 + ph - herzH - stH - 2);
        for (const d of [0, -22, 22, -44, 44, -66, 66, -88, 88]) { const yy = L.clamp(by + d, py0 + 40, py0 + ph - herzH - stH - 2), r = [bx - w / 2, yy - hh / 2, bx + w / 2, yy + hh / 2]; if (!belegt.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) { by = yy; break; } }
        belegt.push([bx - w / 2, by - hh / 2, bx + w / 2, by + hh / 2]);
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.beginPath(); c.moveTo(tx, ty); c.lineTo(bx, by); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(tx, ty, 2.2, 0, 7); c.fill();
        M.schild(c, L0.tx, bx, by, { al: 'center', k: .82, px: 13 / .82, klemmen: false }); c.font = M.font(13, 600); }); } // Schild (Pille) 13 px; Leitlinie bleibt hell, weil das Bildfeld immer dunkelblau ist
      // hohler Vogelknochen im Querschnitt
      if (eb.skelett && key === 'vogel') { const cx = ox + 11 * s, cy = oy + 46 * s, r = Math.min(30, 5.5 * s); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(cx + r * .7, cy - r * .7); const hk = a === 'amsel' ? amA(34.5, 30.9) : [34.5, 30.9]; c.lineTo(ox + hk[0] * s, oy + hk[1] * s); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(15,23,42,.85)'; c.beginPath(); c.arc(cx, cy, r + 6, 0, 7); c.fill(); c.strokeStyle = '#efe6d0'; c.lineWidth = r * .22; c.beginPath(); c.arc(cx, cy, r * .85, 0, 7); c.stroke(); c.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const a1 = k * 2.1, a2 = a1 + 1.9 + (k % 2) * .5; c.beginPath(); c.moveTo(cx + Math.cos(a1) * r * .75, cy + Math.sin(a1) * r * .75); c.lineTo(cx + Math.cos(a2) * r * .75, cy + Math.sin(a2) * r * .75); c.stroke(); }
        c.fillStyle = '#e2e8f0'; c.font = M.font(13, 600); c.textAlign = 'center'; c.fillText('hohler Knochen', cx, cy + r + 19); c.fillText('mit Streben', cx, cy + r + 33); }
      if (eb.skelett && key === 'vogel') { const qt = 'Knochenformen nach „Squelette oiseau“ (BIODIDAC, mario modesto), CC BY 2.5', qy = py0 + ph - herzH - stH - 6; c.save(); c.font = M.font(12); const qb = Math.min(c.measureText(qt).width, pw - 24); c.fillStyle = 'rgba(15,23,42,.7)'; L.rr(c, px0 + pw - qb - 20, qy - 13, qb + 10, 17, 4); c.fill(); c.fillStyle = '#e2e8f0'; c.textAlign = 'left'; c.fillText(qt, px0 + pw - qb - 15, qy, pw - 24); c.restore(); } /* Namensnennung der CC-BY-Vorlage des Vogelskeletts */
      if (eb.herz) herzSchema(c, px0 + 8, py0 + ph - herzH - stH, pw - 16, herzH - 8, K.herz, t.puls, zeit);
      const sy0 = py0 + ph - stH + 2; M.karte(c, px0 + 8, sy0, pw - 16, stH - 10, { ueberBild: true, streifen: false }); c.font = M.font(14); c.textAlign = 'left'; STECKBRIEF[key].forEach(([k, txt], i) => { c.fillStyle = M.fach(); c.font = M.font(14, 600); c.fillText(k + ':', px0 + 18, sy0 + 20 + i * 19); c.fillStyle = M.farbe('text'); c.font = M.font(14); c.fillText(txt, px0 + 140, sy0 + 20 + i * 19); }); // Steckbrief als Karte
      c.restore(); c.save(); L.rr(c, px0, py0, pw, ph, 12); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke(); c.restore();
      Object.keys(eb).forEach(e => { if (eb[e]) { gesehen.add(key + ':' + e); gesehen.add(key + ':' + a + ':' + e); } }); };

    v.loop(dt => { if (bewegung) { zeit += dt; fluss = (fluss + dt * .32) % 1; } const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh);
      if (uebung) { malBrett(); return; }
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); const pw = (W - 30) / 2; /* T5: Schemafläche mit zwei Bildfeldern */ panel(links, 10, 10, pw, Hh - 20, 0); panel(rechts, 20 + pw, 10, pw, Hh - 20, 1); });

    const tasten = {}; const schalter = (k, txt, get, set) => { const b = h('button', { onclick: () => { set(!get()); sync(); v.aktualisiere(); } }, txt); tasten[k] = [b, get]; return b; };
    const sync = () => Object.values(tasten).forEach(([b, get]) => { b.className = get() ? 'on' : ''; });
    const KW = KL_KEYS.map(k => [k, KLASSEN[k].em + ' ' + KLASSEN[k].name.replace(/ \(.*\)/, '')]);
    const wL = v.wahl(KW, links, w => { links = w; uebung = false; sync(); }), wR = v.wahl(KW, rechts, w => { rechts = w; uebung = false; sync(); });
    const wF = v.wahl(KLASSEN.fisch.arten, art.fisch, w => { art.fisch = w; }), wA = v.wahl(KLASSEN.amphib.arten, art.amphib, w => { art.amphib = w; }), wV = v.wahl(KLASSEN.vogel.arten, art.vogel, w => { art.vogel = w; });
    v.regler.append(v.titel('Links'), wL, v.titel('Rechts'), wR,
      v.titel('Ebenen ein/aus'), h('div', { class: 'wahl' }, schalter('haut', '🧥 Haut', () => eb.haut, x => { eb.haut = x; }), schalter('skelett', '🦴 Skelett', () => eb.skelett, x => { eb.skelett = x; }), schalter('atmung', '🫁 Atmung', () => eb.atmung, x => { eb.atmung = x; }), schalter('herz', '❤️ Herz', () => eb.herz, x => { eb.herz = x; })),
      v.titel('Arten'), wF, wA, wV,
      h('div', { class: 'wahl' }, schalter('beschr', '🏷 Beschriftung', () => beschr, x => { beschr = x; }), schalter('luft', '🎈 Luftsäcke (Vogel)', () => luftsaecke, x => { luftsaecke = x; }), schalter('bew', '▶ Bewegung', () => bewegung, x => { bewegung = x; })),
      v.titel('Zuordnungsübung'), h('div', { class: 'wahl' }, schalter('ueb', '🧩 Übung zeigen', () => uebung, x => { uebung = x; })),
      h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', () => { uebung = true; pruefen(); sync(); }, 'prim'), v.knopf('💡 Lösung', () => { uebung = true; MERKMALE.forEach((m, i) => { zuord[i] = m[1]; }); pruefen(); sync(); }), v.knopf('↺ Neu mischen', () => { uebung = true; mischen(); sync(); })),
      v.text('Die Tiere sind nicht im gleichen Maßstab gezeichnet. Das Herz-Schema zeigt das Herz von vorn: Die rechte Herzhälfte liegt im Bild links.'));
    sync();
    v.schritte([{ text: '<b>Körperbedeckung:</b> Stelle nacheinander alle fünf Klassen nebeneinander. Beschreibe die Haut: Schuppen, nackte Haut, Hornschuppen, Federn, Fell.', pruef: () => KL_KEYS.every(k => gesehen.has(k + ':haut')) },
      { text: 'Schalte das <b>Skelett</b> ein. Welches Merkmal haben alle fünf? Vergleiche den Frosch (Rippen?) mit dem Vogel (Brustbein).', pruef: () => gesehen.has('amphib:frosch:skelett') && gesehen.has('vogel:skelett') && gesehen.has('fisch:skelett') },
      { text: '<b>Atmung:</b> Vergleiche Fisch und Kaulquappe mit Frosch, Eidechse, Taube und Hund. Wie kommt der Sauerstoff ins Blut?', pruef: () => ['fisch:atmung', 'amphib:kaulquappe:atmung', 'amphib:frosch:atmung', 'vogel:atmung'].every(k => gesehen.has(k)) },
      { text: '<b>Herz:</b> Zähle bei allen fünf Klassen Vorhöfe und Kammern. Bei welchen Tieren mischt sich sauerstoffreiches und sauerstoffarmes Blut?', pruef: () => KL_KEYS.every(k => gesehen.has(k + ':herz')) },
      { text: '<b>Zuordnungsübung:</b> Ordne die 15 Merkmale den Klassen zu und drücke „Prüfen“. Ziel: mindestens 12 richtig.', pruef: () => besteZahl >= 12 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Merkmal', '🐟 Fische', '🐸 Amphibien', '🦎 Reptilien', '🐦 Vögel', '🐕 Säugetiere'], [
      ['Körperbedeckung', 'Knochenschuppen, Schleim', 'nackte, feuchte Haut mit Drüsen', 'trockene Haut mit Hornschuppen', 'Federn (Beine: Hornschuppen)', 'Haare (Fell)'],
      ['Atmung', 'Kiemen', 'Larve: Kiemen; erwachsen: Lunge und Haut', 'Lunge', 'Lunge mit Luftsäcken', 'Lunge (mit Zwerchfell)'],
      ['Herz', '1 Vorhof, 1 Kammer', '2 Vorhöfe, 1 Kammer', '2 Vorhöfe, 1 Kammer mit unvollständiger Scheidewand', '2 Vorhöfe, 2 Kammern', '2 Vorhöfe, 2 Kammern'],
      ['Körpertemperatur', 'wechselwarm', 'wechselwarm', 'wechselwarm', 'gleichwarm (ca. 41 °C)', 'gleichwarm (ca. 37–39 °C)'],
      ['Befruchtung', 'meist äußere (im Wasser)', 'Frosch: äußere (im Wasser)', 'innere', 'innere', 'innere'],
      ['Eier', 'ohne Schale (Laich)', 'ohne Schale, mit Gallerthülle (Laich)', 'mit ledriger Schale, an Land', 'mit harter Kalkschale', 'keine Eier (Ausnahme: Schnabeltier)'],
      ['lebendgebärend', 'meist nein (z. B. Guppy: ja)', 'meist nein (Alpensalamander: ja)', 'meist nein (Waldeidechse: ja)', 'nein', 'ja – Junge werden gesäugt'],
      ['Brutpflege', 'meist keine (Stichling: ja)', 'meist keine', 'meist keine', 'ja: brüten und füttern', 'ja: säugen, wärmen, schützen'],
      ['Lebensraum', 'Wasser', 'Larve im Wasser, erwachsen an Land und im Wasser (feucht)', 'vor allem Land, warme Orte', 'Land und Luft (manche auch Wasser)', 'fast überall: Land, Wasser, Luft (Fledermaus)'],
      ['Fortbewegung', 'Schwimmen: Schwanzflosse treibt an', 'Springen, Schwimmen (Schwimmhäute)', 'Laufen, Kriechen (Beine seitlich)', 'Fliegen, Laufen, Hüpfen', 'Laufen, Springen, Schwimmen, Fliegen']]),
      geprueft || besteZahl ? v.text(`Zuordnungsübung: ${richtigZahl} von ${MERKMALE.length} richtig (bestes Ergebnis: ${besteZahl}).`, '') : '',
      v.merke('Wirbeltiere:', 'Alle fünf Klassen haben ein Innenskelett mit Wirbelsäule und Schädel. Fische, Amphibien und Reptilien sind wechselwarm, Vögel und Säugetiere gleichwarm.'),
      v.merke('Atmung und Herz:', 'Fische atmen mit Kiemen und haben ein Herz mit einer Kammer. Vom Amphib über das Reptil bis zu Vogel und Säugetier wird die Lunge größer und die Trennung von sauerstoffreichem und sauerstoffarmem Blut im Herzen vollständiger.')].filter(Boolean));
    v.intern = { setze: o => { if (o.links) { links = o.links; wL.setze(links); } if (o.rechts) { rechts = o.rechts; wR.setze(rechts); } if (o.art) { Object.assign(art, o.art); wF.setze(art.fisch); wA.setze(art.amphib); wV.setze(art.vogel); } if (o.eb) Object.assign(eb, o.eb);
        if (o.beschr !== undefined) beschr = o.beschr; if (o.luftsaecke !== undefined) luftsaecke = o.luftsaecke; if (o.uebung !== undefined) uebung = o.uebung; if (o.zeit !== undefined) zeit = o.zeit; if (o.loesung) { MERKMALE.forEach((m, i) => { zuord[i] = m[1]; }); pruefen(); } if (o.teil) { MERKMALE.forEach((m, i) => { zuord[i] = i % 4 === 0 ? KL_KEYS[(KL_KEYS.indexOf(m[1]) + 1) % 5] : i % 3 ? m[1] : null; }); pruefen(); } sync(); },
      gesehen: () => [...gesehen], richtig: () => richtigZahl };
  }
});

// =====================================================================
// Bau der Netzhaut: Licht aus dem Glaskörper → Nervenfasern → Ganglienzellen → Bipolarzellen → Stäbchen/Zapfen; dahinter Pigmentepithel, Aderhaut.
// Empfindlichkeit der Sehfarbstoffe nach der Vorlage von Govardovskii u. a. (2000, A1-Pigment, nur α-Bande): Blau-Zapfen 420 nm, Grün 530 nm, Rot 560 nm, Stäbchen 498 nm.
// =====================================================================
const pigment = (lm, lam) => { const x = lm / lam, a = .8795 + .0459 * Math.exp(-((lm - 300) ** 2) / 11940); return 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + .674); };
const LMAX = { S: 420, M: 530, L: 560, rod: 498 };
const empf = (typ, lam) => pigment(LMAX[typ], lam);
const lamRGB = (l, a = 1) => { l = L.clamp(l, 380, 700); let r = 0, g = 0, b = 0; if (l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else r = 1;
  const f = l < 420 ? .35 + .65 * (l - 380) / 40 : l > 680 ? .35 + .65 * (700 - l) / 20 : 1, k = q => Math.round(255 * Math.pow(Math.max(0, q * f), .8)); return `rgba(${k(r)},${k(g)},${k(b)},${a})`; };
const farbName = l => !l ? 'Weiß' : l < 450 ? 'Violett' : l < 490 ? 'Blau' : l < 510 ? 'Türkis' : l < 560 ? 'Grün' : l < 590 ? 'Gelb' : l < 625 ? 'Orange' : 'Rot';
const ZFARBE = { S: '#60a5fa', M: '#4ade80', L: '#f87171' }, ZNAME = { S: 'Blau-Zapfen', M: 'Grün-Zapfen', L: 'Rot-Zapfen', rod: 'Stäbchen' };
const SL = { ilm: .075, opl: .43, olm: .55, os0: .635, os1: .80, rpe0: .79, rpe1: .865, ch0: .87, ch1: .945 };
const ZG = 1.5; /* Zellgröße fürs Board: weniger, dafür größere Zellen */

L.versuch({ id: 'netzhaut', fach: 'biologie', bereich: 'Nerven & Sinne', icon: '🎯', titel: 'Bau der Netzhaut: Stäbchen und Zapfen', jg: '7–10',
  kurz: 'Schnitt durch die Netzhaut: Das Licht durchquert erst Nervenfasern, Ganglien- und Bipolarzellen, dann trifft es auf Stäbchen und Zapfen. Gelber Fleck, Randbereich, blinder Fleck; Hell- und Dämmerungssehen; drei Zapfentypen; Blinder-Fleck-Selbsttest.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Retina_de.svg.png', 'Netzhaut im Schnitt'], ['Auge_(schematisch)_vereinfachte_Beschriftung.svg.png', 'Lage im Auge']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let stelle = 'rand', licht = 'hell', lam = 0, beschr = true, langsam = false, laeuft = true, test = false, auge = 'rechts', testArt = 'punkt', abstand = .42, zeit = 0;
    let netz = null, netzKey = '', photonen = [], pulse = [], blitze = [], spawnAkku = 0;
    const zaehl = { rod: 0, S: 0, M: 0, L: 0, pig: 0, blind: 0, satt: 0, schwach: 0 }, lamGesehen = new Set(), stellenGesehen = new Set(['rand']);
    const geo = () => { const W = C.w, Hh = C.h, rb = L.clamp(W * .34, 250, 430), x0 = beschr ? 222 : 16, x1 = W - rb - 24, yT = 40, yB = Hh - 12; return { W, Hh, rb, x0, x1, yT, yB, Hs: yB - yT, Y: q => yT + q * (yB - yT), xr: W - rb - 8 }; };
    const dickFn = (G, xc, Rf, rd) => x => { if (stelle === 'fovea') { const u = (x - xc) / Rf; return .05 + .95 * (1 - Math.exp(-u * u / .16)) + .17 * Math.exp(-((Math.abs(u) - .72) ** 2) / .06); } if (stelle === 'blind') return Math.abs(x - xc) < rd ? 0 : 1 + .14 * Math.exp(-(((Math.abs(x - xc) - rd) / 40) ** 2)); return 1; };
    const baue = G => { const zf = L.zufall(stelle === 'rand' ? 11 : stelle === 'fovea' ? 23 : 37), R = [], B = [], Gz = [], Hz = [], Az = [], xc = (G.x0 + G.x1) / 2, Rf = (G.x1 - G.x0) / 2, rd = (G.x1 - G.x0) * .17, dk = dickFn(G, xc, Rf, rd);
      const yI = (q, x) => G.Y(SL.opl) - (G.Y(SL.opl) - G.Y(SL.ilm)) * dk(x) * (1 - q);
      const zTyp = zentral => { const r = zf(); return zentral ? (r < .66 ? 'L' : 'M') : (r < .56 ? 'L' : r < .86 ? 'M' : 'S'); };
      const stab = x => ({ x, px: x, typ: 'rod', kernY: G.Y(.445 + zf() * .08), endY: G.Y(.412), glow: 0, blitz: 0 });
      const zapf = (x, typ, fov) => ({ x, px: x, typ, fov, kernY: fov ? G.Y(.45 + zf() * .08) : G.Y(.522), endY: G.Y(.405), glow: 0, blitz: 0 });
      if (stelle !== 'fovea') { let i = 0, ci = 0; const muster = ['L', 'M', 'L', 'S', 'L', 'M', 'M', 'L', 'S', 'L', 'M', 'L']; for (let x = G.x0 + 10; x < G.x1 - 6; x += 12.5 * ZG, i++) { if (stelle === 'blind' && Math.abs(x - xc) < rd + 6) continue; R.push(i % 4 === 2 ? zapf(x, muster[ci++ % muster.length], false) : stab(x)); } }
      else { let k = 0; for (let x = G.x0 + 6; x < G.x1 - 4; k++) { const u = Math.abs(x - xc) / Rf; if (u < .62) { R.push(zapf(x, zTyp(Math.abs(x - xc) < 18 * ZG), true)); x += 7.4 * ZG; } else { R.push(k % 3 === 0 ? zapf(x, zTyp(false), true) : stab(x)); x += 9 * ZG; } }
        let alt = 1; R.forEach(r => { const d = r.x - xc, sg = Math.abs(d) < 2 ? (alt = -alt) : Math.sign(d); r.px = r.x + sg * Math.max(0, .75 * Rf - Math.abs(d)) * .56; }); }
      // Bipolarzellen: Stäbchen zu mehreren (Konvergenz), Zapfen einzeln
      const gr = stelle === 'fovea' ? 3 : 4; let buf = []; const seite = x => stelle === 'blind' ? Math.sign(x - xc) : stelle === 'fovea' ? Math.sign(x - xc) : 1;
      const flush = () => { if (!buf.length) return; const x = buf.reduce((s, r) => s + r.px, 0) / buf.length + (stelle === 'fovea' ? 0 : 6.25 * ZG), b = { x, y: yI(.72, x), dendY: G.Y(.395), axY: yI(.4, x), typ: 'rod', rez: buf.slice(), glow: 0 }; buf.forEach(r => { r.bip = b; }); B.push(b); buf = []; };
      R.forEach((r, k) => { if (r.typ === 'rod') { if (buf.length && (r.x - buf[buf.length - 1].x > 30 * ZG || seite(r.x) !== seite(buf[0].x))) flush(); buf.push(r); if (buf.length === gr) flush(); }
        else { const row = r.fov ? k % 3 : 0, b = { x: r.px, y: yI(r.fov ? .58 + row * .1 : .62, r.px), dendY: G.Y(.395), axY: yI(.44, r.px), typ: 'cone', rez: [r], glow: 0 }; r.bip = b; B.push(b); } }); flush();
      // Ganglienzellen: zwei Stäbchen-Bipolare oder eine Zapfen-Bipolare
      let gb = []; const neuG = bs => { const x = bs.reduce((s, b) => s + b.x, 0) / bs.length, g = { x, bip: bs, glow: 0 }; bs.forEach(b => { b.gang = g; }); Gz.push(g); };
      B.slice().sort((a, b) => a.x - b.x).forEach(b => { if (b.typ === 'rod') { if (gb.length && seite(gb[0].x) !== seite(b.x)) { neuG(gb); gb = []; } gb.push(b); if (gb.length === 2) { neuG(gb); gb = []; } } else neuG([b]); }); if (gb.length) neuG(gb);
      Gz.sort((a, b) => a.x - b.x).forEach((g, k) => { const fov = stelle === 'fovea'; g.r = (fov ? 4.6 : 6.2) * ZG; g.y = yI(fov ? .17 + (k % 3) * .055 : .2 + (k % 2) * .075, g.x);
        const dir = stelle === 'rand' ? 1 : stelle === 'fovea' ? (g.x < xc ? -1 : 1) : (g.x < xc ? 1 : -1), lane = .025 + (k % 6) * .019, P = [[g.x, g.y - g.r], [g.x, yI(lane, g.x)]];
        if (stelle === 'blind') { const ziel = xc - dir * rd * .95; for (let x = g.x + dir * 6; dir > 0 ? x < ziel : x > ziel; x += dir * 6) P.push([x, yI(lane, x)]); const xl = xc - dir * rd * (.12 + .78 * (1 - Math.min(1, Math.abs(g.x - xc) / (Rf * 1.05)))); P.push([ziel, G.Y(SL.ilm) + 8 + lane * 60], [(ziel + xl) / 2, G.Y(.3)], [xl, G.Y(.55)], [xl, G.Y(1) + 6]); }
        else { const ende = dir > 0 ? G.x1 + 4 : G.x0 - 4; for (let x = g.x + dir * 6; dir > 0 ? x < ende : x > ende; x += dir * 6) P.push([x, yI(lane, x)]); P.push([ende, yI(lane, ende)]); }
        g.axon = P; });
      B.forEach(b => { const g = b.gang; b.axY = Math.max(b.axY, g.y + g.r + 4); });
      const frei = x => stelle === 'blind' ? Math.abs(x - xc) > rd + 40 : stelle === 'fovea' ? Math.abs(x - xc) > Rf * .5 : true;
      [.12, .42, .7, .9].forEach(q => { const x = G.x0 + q * (G.x1 - G.x0); if (frei(x)) Hz.push({ x, y: yI(.8, x) }); }); [.25, .55, .82].forEach(q => { const x = G.x0 + q * (G.x1 - G.x0); if (frei(x)) Az.push({ x, y: yI(.52, x) }); });
      return { R, B, Gz, Hz, Az, xc, Rf, rd, dk, yI }; };
    const holeNetz = G => { const key = [stelle, Math.round(G.W), Math.round(G.Hh), beschr].join('|'); if (key !== netzKey) { netz = baue(G); netzKey = key; photonen = []; pulse = []; blitze = []; } return netz; };
    const pfadVon = (r, yAbs, G) => { const b = r.bip, g = b.gang, P = [[r.x, yAbs], [r.x, G.Y(SL.olm)], [r.x, r.kernY], [r.px, r.endY], [r.px, b.dendY], [b.x, b.y], [b.x, b.axY], [g.x, g.y + g.r], [g.x, g.y], ...g.axon];
      const lens = [0]; for (let i = 1; i < P.length; i++) lens.push(lens[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, lens, s: 0, knoten: [[2, r], [5, b], [8, g]] }; };
    v.zeiger(C.cv, { down: p => { if (test) { const W = C.w; if (p.x > W - 70 && p.y < 60) { test = false; sync(); } } } });
    const malZelle = (x, y, rx, ry, f, kern) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(30,27,75,.45)'; c.lineWidth = 1; c.stroke(); if (kern) { c.beginPath(); c.ellipse(x, y, rx * .5, ry * .5, 0, 0, 7); c.fillStyle = kern; c.fill(); } };
    const glimm = (x, y, r, a) => { if (a > .02) M.leuchten(c, x, y, r, [253, 224, 71], .9 * a); };

    const malSchnitt = (G, N, dt) => { const { x0, x1, Y } = G, W0 = x1 - x0, xc = N.xc, dk = N.dk, yI = N.yI, dunkel = licht === 'daemmer';
      c.save(); c.beginPath(); c.rect(x0, Y(0), W0, G.Hs); c.clip();
      const band = (qa, qb, f) => { c.beginPath(); for (let x = x0; x <= x1 + 4; x += 4) { const y = yI(qa, x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } for (let x = x1 + 4; x >= x0 - 4; x -= 4) c.lineTo(x, yI(qb, x)); c.closePath(); c.fillStyle = f; c.fill(); };
      c.fillStyle = dunkel ? '#1e2a44' : '#e0f2fe'; c.fillRect(x0, Y(0), W0, Y(SL.opl) - Y(0)); /* Glaskörper */
      band(0, .13, '#fef3c7'); band(.13, .33, '#fce7f3'); band(.33, .49, '#ede9fe'); band(.49, .85, '#fae8ff'); band(.85, 1, '#ede9fe');
      c.fillStyle = '#fdf2f8'; c.fillRect(x0, Y(SL.opl), W0, Y(SL.olm) - Y(SL.opl)); c.fillStyle = '#fff7ed'; c.fillRect(x0, Y(SL.olm), W0, Y(SL.rpe0) - Y(SL.olm));
      c.strokeStyle = 'rgba(148,163,184,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, Y(SL.olm)); c.lineTo(x1, Y(SL.olm)); c.stroke(); /* äußere Grenzmembran */
      // Pigmentepithel, Aderhaut, Lederhaut
      c.fillStyle = '#4a2c17'; c.fillRect(x0, Y(SL.rpe0), W0, Y(SL.rpe1) - Y(SL.rpe0)); const zf = L.zufall(77); c.fillStyle = '#1c0f06'; for (let k = 0; k < W0 * .9; k++) { c.beginPath(); c.arc(x0 + zf() * W0, Y(SL.rpe0) + zf() * (Y(SL.rpe1) - Y(SL.rpe0)), 1.1, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let x = x0 + 11; x < x1; x += 23) { c.beginPath(); c.moveTo(x, Y(SL.rpe0)); c.lineTo(x, Y(SL.rpe1)); c.stroke(); } c.fillStyle = '#7c4a2a'; for (let x = x0 + 2; x < x1; x += 4) { c.beginPath(); c.moveTo(x, Y(SL.rpe0)); c.lineTo(x + 1.2, Y(SL.rpe0) - 7); c.lineTo(x + 2.4, Y(SL.rpe0)); c.fill(); } /* Fortsätze umhüllen die Außenglieder */
      c.fillStyle = '#fecdd3'; c.fillRect(x0, Y(SL.ch0), W0, Y(SL.ch1) - Y(SL.ch0)); c.fillStyle = '#94a3b8'; c.fillRect(x0, Y(SL.rpe1), W0, Y(SL.ch0) - Y(SL.rpe1));
      for (let x = x0 + 8; x < x1; x += 18) { c.fillStyle = '#ef4444'; c.beginPath(); c.ellipse(x, Y(SL.ch0) + 6, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(x - 1, Y(SL.ch0) + 6, 1.8, 0, 7); c.fill(); } /* Kapillaren */
      [[.25, 9], [.62, 12], [.88, 8]].forEach(([q, r]) => { const x = x0 + q * W0, y = (Y(SL.ch0) + Y(SL.ch1)) / 2 + 4; c.fillStyle = '#dc2626'; c.beginPath(); c.ellipse(x, y, r * 2.2, r, 0, 0, 7); c.fill(); c.fillStyle = '#fca5a5'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x - r * 1.4 + k * r * .9, y, r * .35, r * .25, 0, 0, 7); c.fill(); } });
      c.fillStyle = '#f1f5f9'; c.fillRect(x0, Y(SL.ch1), W0, Y(1) - Y(SL.ch1)); c.strokeStyle = 'rgba(148,163,184,.6)'; c.lineWidth = 1; for (let y = Y(SL.ch1) + 4; y < Y(1); y += 5) { c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, y + Math.sin(x * .05 + y) * 1.5); c.stroke(); }
      // Lichtsinneszellen
      const satt = licht === 'hell';
      N.R.forEach(r => { const rod = r.typ === 'rod', fov = r.fov, isW = (rod ? 4.8 : fov ? 4.6 : 8.4) * ZG, osW = (rod ? 4 : fov ? 3 : 6.6) * ZG, osB = rod ? Y(SL.os1) : fov ? Y(.775) : Y(.73);
        c.strokeStyle = '#a78bfa'; c.lineWidth = (rod ? 1.2 : 1.7) * ZG; c.beginPath(); c.moveTo(r.x, Y(SL.olm)); c.lineTo(r.x, r.kernY); c.lineTo(r.px, r.endY); c.stroke(); /* Faser zum Endknöpfchen (im gelben Fleck schräg: Henle-Fasern) */
        if (rod) { c.fillStyle = '#7c3aed'; c.beginPath(); c.arc(r.px, r.endY, 2.4 * ZG, 0, 7); c.fill(); } else { const e = ZG; c.fillStyle = '#6d28d9'; c.beginPath(); c.moveTo(r.px - 4 * e, r.endY - 2.5 * e); c.lineTo(r.px + 4 * e, r.endY - 2.5 * e); c.lineTo(r.px + 2.6 * e, r.endY + 2.5 * e); c.lineTo(r.px - 2.6 * e, r.endY + 2.5 * e); c.closePath(); c.fill(); }
        malZelle(r.x, r.kernY, (rod ? 2.6 : 3.2) * ZG, (rod ? 3.2 : 3.8) * ZG, rod ? '#c4b5fd' : '#ddd6fe', rod ? '#5b21b6' : '#4c1d95');
        L.rr(c, r.x - isW / 2, Y(SL.olm), isW, Y(SL.os0) - Y(SL.olm), isW / 2); c.fillStyle = rod ? '#fed7aa' : '#fdba74'; c.fill(); c.strokeStyle = 'rgba(154,52,18,.35)'; c.lineWidth = .8; c.stroke(); /* Innenglied */
        c.strokeStyle = 'rgba(154,52,18,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(r.x, Y(SL.os0) - 2); c.lineTo(r.x, Y(SL.os0) + 2); c.stroke(); /* Verbindungsstück */
        if (rod) { L.rr(c, r.x - osW / 2, Y(SL.os0) + 2, osW, osB - Y(SL.os0) - 2, 1.5); c.fillStyle = satt ? '#e8c3ee' : '#a21caf'; c.fill(); c.strokeStyle = 'rgba(112,26,117,.4)'; c.lineWidth = .5; for (let y = Y(SL.os0) + 4; y < osB; y += 3) { c.beginPath(); c.moveTo(r.x - osW / 2, y); c.lineTo(r.x + osW / 2, y); c.stroke(); } }
        else { c.beginPath(); c.moveTo(r.x - osW / 2, Y(SL.os0) + 2); c.lineTo(r.x + osW / 2, Y(SL.os0) + 2); c.lineTo(r.x + osW * .18, osB); c.lineTo(r.x - osW * .18, osB); c.closePath(); c.fillStyle = dunkel ? 'rgba(148,163,184,.9)' : ZFARBE[r.typ]; c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .6; c.stroke(); if (dunkel) { c.fillStyle = ZFARBE[r.typ]; c.fillRect(r.x - 1, Y(SL.os0) + 3, 2, 3); } }
        if (r.glow > .02) { glimm(r.x, (Y(SL.os0) + osB) / 2, 14, r.glow); glimm(r.x, r.kernY, 9, r.glow * .8); }
        if (r.blitz > .02) { c.strokeStyle = `rgba(148,163,184,${r.blitz})`; c.lineWidth = 2; c.beginPath(); c.arc(r.x, (Y(SL.os0) + osB) / 2, 9 * (1.4 - r.blitz * .4), 0, 7); c.stroke(); }
        r.glow = Math.max(0, r.glow - dt * 1.2); r.blitz = Math.max(0, r.blitz - dt * 1.6); });
      // Horizontal- und Amakrinzellen (Querverbindungen)
      N.Hz.forEach(q => { c.strokeStyle = 'rgba(236,72,153,.6)'; c.lineWidth = 1.4 * ZG; c.beginPath(); c.moveTo(q.x - 46 * ZG, Y(.4)); c.quadraticCurveTo(q.x, q.y + 6, q.x + 46 * ZG, Y(.4)); c.stroke(); malZelle(q.x, q.y, 6 * ZG, 3.6 * ZG, '#f9a8d4', '#be185d'); });
      N.Az.forEach(q => { c.strokeStyle = 'rgba(14,116,144,.55)'; c.lineWidth = 1.2 * ZG; c.beginPath(); c.moveTo(q.x - 34 * ZG, yI(.41, q.x - 34 * ZG)); c.quadraticCurveTo(q.x, q.y - 8, q.x + 34 * ZG, yI(.41, q.x + 34 * ZG)); c.stroke(); malZelle(q.x, q.y, 4.4 * ZG, 4 * ZG, '#67e8f9', '#0e7490'); });
      // Bipolarzellen
      N.B.forEach(b => { c.strokeStyle = '#0d9488'; c.lineWidth = 1.4 * ZG; b.rez.forEach(r => { c.beginPath(); c.moveTo(b.x, b.y + 3); c.quadraticCurveTo(b.x, b.dendY - 4, r.px, r.endY - 2); c.stroke(); }); c.beginPath(); c.moveTo(b.x, b.y - 3); c.lineTo(b.x, b.axY); c.stroke(); c.fillStyle = '#0d9488'; c.beginPath(); c.arc(b.x, b.axY, 2 * ZG, 0, 7); c.fill();
        malZelle(b.x, b.y, 3.4 * ZG, 5 * ZG, b.typ === 'rod' ? '#5eead4' : '#99f6e4', '#115e59'); if (b.glow > .02) glimm(b.x, b.y, 12, b.glow); b.glow = Math.max(0, b.glow - dt * 1.2); });
      // Ganglienzellen mit Nervenfasern
      N.Gz.forEach(g => { c.strokeStyle = 'rgba(234,88,12,.8)'; c.lineWidth = 1.3 * ZG; g.bip.forEach(b => { c.beginPath(); c.moveTo(g.x, g.y + g.r - 1); c.quadraticCurveTo(g.x, b.axY - 4, b.x, b.axY); c.stroke(); });
        c.strokeStyle = 'rgba(217,119,6,.6)'; c.lineWidth = 1.6; glatt(c, g.axon, false); c.stroke(); malZelle(g.x, g.y, g.r, g.r * .92, '#fdba74', '#9a3412'); if (g.glow > .02) glimm(g.x, g.y, 16, g.glow); g.glow = Math.max(0, g.glow - dt * 1.1); });
      // Blutgefäße der Netzhaut (nicht in der Sehgrube)
      const gefaess = (x, r) => { const y = yI(.075, x); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#7f1d1d'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fca5a5'; c.beginPath(); c.ellipse(x, y, r * .45, r * .3, 0, 0, 7); c.fill(); };
      if (stelle === 'rand') { gefaess(x0 + W0 * .33, 6); gefaess(x0 + W0 * .78, 5); } else if (stelle === 'fovea') { gefaess(x0 + W0 * .06, 5); gefaess(x0 + W0 * .95, 5); }
      if (stelle === 'fovea') { const g2 = c.createRadialGradient(xc, Y(.36), 4, xc, Y(.36), N.Rf * .95); g2.addColorStop(0, 'rgba(250,204,21,.32)'); g2.addColorStop(1, 'rgba(250,204,21,0)'); c.fillStyle = g2; c.fillRect(x0, Y(0), W0, Y(SL.olm) - Y(0)); } /* gelbes Pigment */
      // Sehnervenkopf (blinder Fleck)
      if (stelle === 'blind') { const rd = N.rd, cup = x => Y(SL.ilm) + G.Hs * .1 * Math.cos(Math.PI / 2 * L.clamp((x - xc) / rd, -1, 1)) ** 2;
        c.beginPath(); c.moveTo(xc - rd, Y(SL.ilm)); for (let x = xc - rd; x <= xc + rd; x += 3) c.lineTo(x, cup(x)); c.lineTo(xc + rd, Y(1) + 2); c.lineTo(xc - rd, Y(1) + 2); c.closePath(); c.fillStyle = '#fef3c7'; c.fill();
        c.strokeStyle = 'rgba(217,119,6,.35)'; c.lineWidth = 1; for (let k = -6; k <= 6; k++) { const xl = xc + k * rd / 7.5; c.beginPath(); c.moveTo(xc + k * rd / 6.6, cup(xc + k * rd / 6.6) + 4); c.quadraticCurveTo(xl, Y(.4), xl, Y(1)); c.stroke(); }
        c.strokeStyle = 'rgba(100,116,139,.7)'; c.lineWidth = 1.2; for (let y = Y(SL.ch1) + 3; y < Y(1); y += 6) { c.beginPath(); c.moveTo(xc - rd, y); c.lineTo(xc + rd, y + 3); c.stroke(); } /* Siebplatte der Lederhaut */
        c.fillStyle = '#334155'; c.fillRect(xc - rd - 3, Y(SL.olm), 3, Y(SL.ch1) - Y(SL.olm)); c.fillRect(xc + rd, Y(SL.olm), 3, Y(SL.ch1) - Y(SL.olm));
        [[-7, '#dc2626'], [7, '#2563eb']].forEach(([dx, f]) => { c.fillStyle = f; c.fillRect(xc + dx - 4, cup(xc) + 6, 8, Y(1) - cup(xc)); c.strokeStyle = f; c.lineWidth = 5; c.beginPath(); c.moveTo(xc + dx, cup(xc) + 8); c.quadraticCurveTo(xc + dx * 3, Y(SL.ilm) + 2, dx < 0 ? x0 : x1, yI(.16, dx < 0 ? x0 : x1)); c.stroke(); }); /* Zentralarterie und -vene */ }
      // innere Grenzmembran
      c.strokeStyle = 'rgba(100,116,139,.8)'; c.lineWidth = 1.2; c.beginPath(); for (let x = x0; x <= x1; x += 3) { const y = stelle === 'blind' && Math.abs(x - xc) < N.rd ? Y(SL.ilm) + G.Hs * .1 * Math.cos(Math.PI / 2 * (x - xc) / N.rd) ** 2 : yI(0, x); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      if (dunkel) { c.fillStyle = 'rgba(15,23,42,.18)'; c.fillRect(x0, Y(0), W0, G.Hs); }
      if (L.dunkel()) { c.fillStyle = 'rgba(8,12,22,.3)'; c.fillRect(x0, Y(0), W0, G.Hs); } // dunkles Design: Gewebepalette um etwa 30 % abgedunkelt (Lichtteilchen und Erregung bleiben hell)
      // Lichtteilchen
      photonen.forEach(p => { const f = lamRGB(p.lam, .95); M.leuchten(c, p.x, p.y, 12, [255, 255, 220], .35); c.fillStyle = f; c.beginPath(); c.arc(p.x, p.y, 4.5, 0, 7); c.fill(); c.strokeStyle = lamRGB(p.lam, .6); c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 14; k++) { const yy = p.y - 5 - k * 1.6; c.lineTo(p.x + Math.sin(k * 1.3 + p.y * .2) * 2.4, yy); } c.stroke(); });
      blitze.forEach(b => { c.fillStyle = b.f.replace('ALPHA', (b.t * .8).toFixed(2)); c.beginPath(); c.arc(b.x, b.y, Math.max(1, 4 + (1 - b.t) * 8), 0, 7); c.fill(); b.t = Math.min(1, b.t - Math.max(0, dt) * 2); }); blitze = blitze.filter(b => b.t > 0);
      pulse.forEach(q => { const [x, y] = punktBei(q); M.leuchten(c, x, y, 16, [250, 204, 21], .95); c.fillStyle = '#fef08a'; c.beginPath(); c.arc(x, y, 4.6, 0, 7); c.fill(); });
      c.restore(); };
    const punktBei = q => { const { P, lens, s } = q; for (let i = 1; i < P.length; i++) if (s <= lens[i]) { const t = (s - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1); return lerp(P[i - 1], P[i], t); } return P[P.length - 1]; };

    const simuliere = (G, N, dt) => { const k = langsam ? .3 : 1, v0 = 260 * k, rate = (licht === 'hell' ? 16 : 3.5) * k;
      spawnAkku += dt * rate; while (spawnAkku >= 1) { spawnAkku--; photonen.push({ x: G.x0 + 6 + Math.random() * (G.x1 - G.x0 - 12), y: G.Y(0) + 2, lam: lam || 400 + Math.random() * 300, r: null, gepr: false }); }
      photonen.forEach(p => { p.y += v0 * dt;
        if (!p.gepr && p.y >= G.Y(SL.os0) - 2) { p.gepr = true; if (stelle === 'blind' && Math.abs(p.x - N.xc) < N.rd) { p.blind = true; }
          else { let r = null, dmin = (stelle === 'fovea' ? 4.5 : 6.3) * ZG; N.R.forEach(r0 => { const d = Math.abs(r0.x - p.x); if (d < dmin) { dmin = d; r = r0; } }); if (r) p.x = r.x + (p.x - r.x) * .3; /* das Licht wird in das Innenglied hineingeleitet */ if (r && Math.random() < .85 * empf(r.typ, p.lam)) { p.r = r; p.absY = G.Y(SL.os0 + .02 + Math.random() * (r.typ === 'rod' ? .14 : r.fov ? .11 : .07)); } } }
        if (p.blind && p.y >= G.Y(.62)) { p.weg = true; zaehl.blind++; blitze.push({ x: p.x, y: p.y, t: 1, f: 'rgba(148,163,184,ALPHA)' }); }
        else if (p.r && p.y >= p.absY) { p.weg = true; const r = p.r, rod = r.typ === 'rod';
          if (rod && licht === 'hell') { r.blitz = 1; zaehl.satt++; } else if (!rod && licht === 'daemmer') { r.blitz = 1; zaehl.schwach++; }
          else { r.glow = 1; zaehl[r.typ]++; pulse.push(pfadVon(r, p.absY, G)); blitze.push({ x: p.x, y: p.y, t: 1, f: 'rgba(253,224,71,ALPHA)' }); } }
        else if (!p.r && !p.blind && p.y >= G.Y(SL.rpe0) + 6) { p.weg = true; zaehl.pig++; blitze.push({ x: p.x, y: p.y, t: .7, f: 'rgba(28,15,6,ALPHA)' }); } });
      photonen = photonen.filter(p => !p.weg && p.y < G.Y(1));
      pulse.forEach(q => { const s0 = q.s; q.s += 230 * k * dt; q.knoten.forEach(([i, o]) => { if (s0 < q.lens[i] && q.s >= q.lens[i]) o.glow = 1; }); }); pulse = pulse.filter(q => q.s < q.lens[q.lens.length - 1]); };

    const malRechts = (G, N) => { const x = G.xr, w = G.rb, Hh = G.Hh, hA = Math.max(130, Hh * .24), hB = Math.max(200, Hh * .34), hC = Math.max(120, Hh * .2), tx = L.farbe('text'), mu = L.farbe('muted');
      // A) Lage im Auge
      let y0 = 8; M.karte(c, x, y0, w, hA, { streifen: false }); c.fillStyle = tx; c.font = M.font(15, 700); c.textAlign = 'left'; c.fillText('Wo liegt der Ausschnitt?', x + 10, y0 + 20);
      const ex = x + w * .5, ey = y0 + hA * .56, R = Math.min(w * .3, hA * .36);
      c.fillStyle = '#f8fafc'; c.strokeStyle = '#cbd5e1'; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, R, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(224,242,254,.7)'; c.beginPath(); c.arc(ex, ey, R * .9, 0, 7); c.fill();
      c.strokeStyle = '#be123c'; c.lineWidth = 3; c.beginPath(); c.arc(ex, ey, R * .9, -2.3, 2.3); c.stroke(); c.strokeStyle = 'rgba(148,163,184,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(ex - R * .62, ey, R * .55, Math.PI * .72, Math.PI * 1.28); c.stroke();
      c.fillStyle = '#2563eb'; c.fillRect(ex - R * .82, ey - R * .6, 3, R * .45); c.fillRect(ex - R * .82, ey + R * .15, 3, R * .45); c.fillStyle = 'rgba(253,224,71,.7)'; c.beginPath(); c.ellipse(ex - R * .66, ey, R * .1, R * .32, 0, 0, 7); c.fill();
      const fov = [ex + R * .9, ey], pap = [ex + R * .9 * Math.cos(.38), ey + R * .9 * Math.sin(.38)], rnd = [ex + R * .9 * Math.cos(-1.35), ey + R * .9 * Math.sin(-1.35)];
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(...fov, 4, 0, 7); c.fill(); c.fillStyle = '#fde68a'; c.beginPath(); c.moveTo(pap[0] - 2, pap[1] - 5); c.lineTo(pap[0] + R * .5, pap[1] + 3); c.lineTo(pap[0] + R * .5, pap[1] + 13); c.lineTo(pap[0] - 2, pap[1] + 5); c.fill();
      c.strokeStyle = 'rgba(250,204,21,.8)'; c.lineWidth = 1.5; [-.25, 0, .25].forEach(d => { c.beginPath(); c.moveTo(x + 10, ey + d * R * 1.2); c.lineTo(ex - R * .66, ey + d * R * .3); c.lineTo(...fov); c.stroke(); });
      const hier = stelle === 'fovea' ? fov : stelle === 'blind' ? pap : rnd; c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); c.arc(...hier, 9 + Math.sin(zeit * 4) * 1.5, 0, 7); c.stroke();
      c.font = '13px Segoe UI'; c.fillStyle = tx; c.textAlign = 'left'; c.fillText('gelber Fleck', fov[0] + 7, fov[1] - 4); c.fillText('blinder Fleck', pap[0] + 6, pap[1] + 22); c.fillText('Randbereich', rnd[0] + 10, rnd[1]); c.fillStyle = mu; c.fillText('Licht', x + 10, ey - R * .4);
      // B) Empfindlichkeit
      y0 += hA + 8; M.karte(c, x, y0, w, hB, { streifen: false }); c.fillStyle = tx; c.font = M.font(15, 700); c.textAlign = 'left'; c.fillText('Empfindlichkeit der Sinneszellen', x + 10, y0 + 20);
      const dx0 = x + 48, dx1 = x + w - 12, dy0 = y0 + 34, dy1 = y0 + hB - 62, X = l => dx0 + (l - 380) / 320 * (dx1 - dx0), Yd = q => dy1 - q * (dy1 - dy0);
      c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.font = '12px Segoe UI'; c.fillStyle = mu; c.textAlign = 'center'; for (let l = 400; l <= 700; l += 50) { c.beginPath(); c.moveTo(X(l), dy0); c.lineTo(X(l), dy1); c.stroke(); c.fillText(l, X(l), dy1 + 24); }
      c.textAlign = 'right'; [0, .5, 1].forEach(q => { c.beginPath(); c.moveTo(dx0, Yd(q)); c.lineTo(dx1, Yd(q)); c.stroke(); c.fillText(q * 100 + ' %', dx0 - 4, Yd(q) + 3); });
      for (let l = 380; l < 700; l += 2) { c.fillStyle = lamRGB(l); c.fillRect(X(l), dy1 + 3, X(l + 2) - X(l) + .5, 9); }
      c.fillStyle = mu; c.textAlign = 'center'; c.fillText('Wellenlänge in nm', (dx0 + dx1) / 2, dy1 + 40);
      const kurve = (typ, f, gestrichelt) => { c.save(); c.strokeStyle = f; c.lineWidth = gestrichelt ? 2 : 2.6; if (gestrichelt) c.setLineDash([5, 4]); c.beginPath(); for (let l = 380; l <= 700; l += 2) { const yy = Yd(empf(typ, l)); l === 380 ? c.moveTo(X(l), yy) : c.lineTo(X(l), yy); } c.stroke(); c.restore(); c.fillStyle = f; c.font = '600 12px Segoe UI'; c.textAlign = 'center'; c.fillText(LMAX[typ], X(LMAX[typ]), Yd(1) - 4); };
      kurve('rod', '#94a3b8', true); kurve('S', '#2563eb'); kurve('M', '#16a34a'); kurve('L', '#dc2626');
      if (lam) { c.strokeStyle = lamRGB(lam); c.lineWidth = 3; c.beginPath(); c.moveTo(X(lam), dy0 - 4); c.lineTo(X(lam), dy1); c.stroke(); ['S', 'M', 'L'].forEach(t2 => { c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.arc(X(lam), Yd(empf(t2, lam)), 4, 0, 7); c.fill(); c.stroke(); }); }
      c.font = '12px Segoe UI'; c.textAlign = 'left'; [['#2563eb', 'Blau-Z.'], ['#16a34a', 'Grün-Z.'], ['#dc2626', 'Rot-Z.'], ['#94a3b8', 'Stäbchen']].forEach(([f, t2], i) => { c.fillStyle = f; c.fillRect(x + 12 + i * (w - 20) / 4, y0 + hB - 11, 12, 5); c.fillStyle = mu; c.fillText(t2, x + 27 + i * (w - 20) / 4, y0 + hB - 6); });
      // C) Erregung
      y0 += hB + 8; const hCc = Math.min(hC, Hh - y0 - 8); M.karte(c, x, y0, w, hCc, { streifen: false }); c.fillStyle = tx; c.font = M.font(15, 700); c.textAlign = 'left'; c.fillText(`Erregung bei ${lam ? farbName(lam) + ' (' + lam + ' nm)' : 'weißem Licht'}`, x + 10, y0 + 20);
      const hell = licht === 'hell', werte = [['S', hell ? (lam ? empf('S', lam) : .8) : 0], ['M', hell ? (lam ? empf('M', lam) : .8) : 0], ['L', hell ? (lam ? empf('L', lam) : .8) : 0], ['rod', hell ? -1 : (lam ? empf('rod', lam) : .8)]];
      const bh = hCc - 70, bw = (w - 130) / 4; werte.forEach(([t2, q], i) => { const bx = x + 12 + i * (bw + 8), by = y0 + 30; c.fillStyle = L.dunkel() ? '#0f172a' : '#f1f5f9'; c.fillRect(bx, by, bw, bh);
        if (q < 0) { c.fillStyle = 'rgba(148,163,184,.5)'; for (let yy = by; yy < by + bh; yy += 6) c.fillRect(bx, yy, bw, 3); c.fillStyle = mu; c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('überlastet', bx + bw / 2, by + bh / 2); }
        else { c.fillStyle = t2 === 'rod' ? '#94a3b8' : ZFARBE[t2]; c.fillRect(bx, by + bh * (1 - q), bw, bh * q); c.fillStyle = tx; c.font = '600 13px Segoe UI'; c.textAlign = 'center'; c.fillText(zk(q * 100, 0) + ' %', bx + bw / 2, by + bh * (1 - q) - 3 < by + 12 ? by + 14 : by + bh * (1 - q) - 3); }
        c.fillStyle = mu; c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText(ZNAME[t2].replace('-Zapfen', '-Z.'), bx + bw / 2, by + bh + 15); });
      const sx = x + w - 84, sy = y0 + 34; c.fillStyle = mu; c.font = '13px Segoe UI'; c.textAlign = 'center'; c.fillText('Du siehst:', sx + 38, sy); c.fillStyle = hell ? (lam ? lamRGB(lam) : '#ffffff') : `rgb(${lam ? Math.round(110 + 80 * empf('rod', lam)) : 170},${lam ? Math.round(110 + 80 * empf('rod', lam)) : 170},${lam ? Math.round(115 + 80 * empf('rod', lam)) : 175})`; L.rr(c, sx + 8, sy + 6, 60, 40, 8); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 1; c.stroke();
      c.fillStyle = tx; c.font = '600 13px Segoe UI'; c.fillText(hell ? farbName(lam) : 'Grau', sx + 38, sy + 64); if (!hell) { c.fillStyle = mu; c.font = '12px Segoe UI'; c.fillText('keine Farben', sx + 38, sy + 79); }
      if (hell && lam) { const s3 = ['L', 'M', 'S'].map(t2 => empf(t2, lam)), su = s3.reduce((a, b) => a + b, 0) || 1; c.fillStyle = tx; c.font = '12px Segoe UI'; c.textAlign = 'left'; c.fillText(`Verhältnis Rot : Grün : Blau = ${s3.map(q => zk(q / su * 100, 0)).join(' : ')} (%)`, x + 12, y0 + hCc - 6); }
      const iy = y0 + hCc + 18; if (iy < Hh - 6) { c.fillStyle = mu; c.font = '14px Segoe UI'; c.textAlign = 'left'; c.fillText(`Signale: Stäbchen ${zaehl.rod} · Blau ${zaehl.S} · Grün ${zaehl.M} · Rot ${zaehl.L}`, x + 4, iy); } };

    const malLabels = (G, N) => { const { x0, Y } = G, yI = N.yI, tx = L.farbe('text'); c.font = '15px Segoe UI'; c.textAlign = 'right';
      const L2 = [['Glaskörper', Y(0), yI(0, x0)], ['Nervenfasern', yI(0, x0), yI(.13, x0)], ['Ganglienzellen', yI(.13, x0), yI(.33, x0)], ['Synapsen', yI(.33, x0), yI(.49, x0)], ['Bipolarzellen', yI(.49, x0), yI(.85, x0)], ['Synapsen', yI(.85, x0), Y(SL.opl)], ['Zellkerne der\nStäbchen und Zapfen', Y(SL.opl), Y(SL.olm)], ['Innenglieder', Y(SL.olm), Y(SL.os0)], ['Außenglieder\nmit Sehfarbstoff', Y(SL.os0), Y(SL.rpe0)], ['Pigmentepithel', Y(SL.rpe0), Y(SL.rpe1)], ['Aderhaut', Y(SL.ch0), Y(SL.ch1)], ['Lederhaut', Y(SL.ch1), Y(1)]];
      L2.forEach(([t, a, b]) => { const m = (a + b) / 2; c.strokeStyle = L.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - 6, a + 1.5); c.lineTo(x0 - 10, a + 1.5); c.lineTo(x0 - 10, b - 1.5); c.lineTo(x0 - 6, b - 1.5); c.stroke(); c.fillStyle = tx; const Z = t.split('\n'); Z.forEach((zz, i) => c.fillText(zz, x0 - 14, m + 5 + (i - (Z.length - 1) / 2) * 16)); });
      c.fillStyle = tx; c.font = '700 14px Segoe UI'; c.save(); c.translate(12, (Y(SL.ilm) + Y(SL.rpe1)) / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('N E T Z H A U T', 0, 4); c.restore(); c.strokeStyle = tx; c.lineWidth = 1.5; c.beginPath(); c.moveTo(22, Y(SL.ilm)); c.lineTo(18, Y(SL.ilm)); c.lineTo(18, Y(SL.rpe1)); c.lineTo(22, Y(SL.rpe1)); c.stroke();
      const zeig = (t, x, y, lx, ly) => M.beschriftung(c, t, x, y, lx, ly, { al: 'center', k: 15 / 14 }); // Schild mit Leitlinie
      const rod = N.R.find(r => r.typ === 'rod' && (stelle !== 'blind' || r.x < N.xc - N.rd - 40)), cone = N.R.find(r => r.typ !== 'rod' && (stelle !== 'fovea' || Math.abs(r.x - N.xc) < 30));
      if (rod) zeig('Stäbchen', rod.x, Y(.72), rod.x + 46, Y(.715)); if (cone) zeig('Zapfen', cone.x, Y(.68), cone.x + (stelle === 'fovea' ? 56 : 46), Y(.665));
      if (stelle === 'fovea') { zeig('Sehgrube: Licht trifft direkt auf die Zapfen', N.xc, yI(0, N.xc) - 2, N.xc, Y(.24)); zeig('Zellen zur Seite geschoben', N.xc + N.Rf * .72, yI(.4, N.xc + N.Rf * .72), N.xc + N.Rf * .6, Y(.2) - 30); }
      if (stelle === 'blind') { zeig('Sehnerv (zum Gehirn)', N.xc, Y(.75), N.xc, Y(.93)); zeig('blinder Fleck: keine Sinneszellen', N.xc, Y(.7), N.xc, Y(.5)); zeig('Blutgefäße', N.xc - 7, Y(.3), N.xc - N.rd - 40, Y(.04)); }
      c.fillStyle = licht === 'daemmer' ? '#facc15' : '#b45309'; c.font = '700 16px Segoe UI'; c.textAlign = 'left'; c.fillText('☀ Licht ↓', x0 + 6, Y(0) + 18);
      c.fillStyle = '#c2410c'; c.textAlign = stelle === 'fovea' ? 'center' : 'right'; c.fillText(stelle === 'blind' ? '← Erregung zum Sehnerv' : stelle === 'fovea' ? '← Erregung zum Sehnerv →' : 'Erregung → zum Sehnerv', stelle === 'fovea' ? (x0 + G.x1) / 2 : G.x1 - 6, yI(.03, G.x1 - 6) - 4 < Y(0) + 20 ? Y(0) + 34 : Math.max(Y(0) + 34, yI(0, G.x1 - 6) - 6)); };

    const malTest = () => { const W = C.w, Hh = C.h; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, Hh); const d = W * abstand, cx = auge === 'rechts' ? W / 2 - d / 2 : W / 2 + d / 2, px = auge === 'rechts' ? cx + d : cx - d, y = Hh * .55, r = Math.max(8, d * .055);
      if (testArt === 'linie') { c.fillStyle = '#2563eb'; c.fillRect(Math.min(cx, px) - d * .3, y - r * .45, d * 1.6, r * .9); c.fillStyle = '#fff'; c.fillRect(px - r * .9, y - r, r * 1.8, r * 2); }
      c.strokeStyle = '#111'; c.lineWidth = Math.max(4, r * .35); c.beginPath(); c.moveTo(cx - r * 1.4, y); c.lineTo(cx + r * 1.4, y); c.moveTo(cx, y - r * 1.4); c.lineTo(cx, y + r * 1.4); c.stroke();
      if (testArt === 'punkt') { c.fillStyle = '#dc2626'; c.beginPath(); c.arc(px, y, r, 0, 7); c.fill(); }
      c.fillStyle = '#0f172a'; c.font = '700 22px Segoe UI'; c.textAlign = 'center'; c.fillText('Blinder-Fleck-Selbsttest', W / 2, 44);
      c.font = '17px Segoe UI'; [`1. Halte dir das ${auge === 'rechts' ? 'linke' : 'rechte'} Auge zu. Schau mit dem ${auge === 'rechts' ? 'rechten' : 'linken'} Auge nur auf das Kreuz ✚.`, `2. Geh langsam näher heran oder weiter weg. Etwa beim 3,5-Fachen des Abstands Kreuz–${testArt === 'punkt' ? 'Punkt' : 'Lücke'} ${testArt === 'punkt' ? 'verschwindet der rote Punkt' : 'ist die Linie plötzlich geschlossen'}!`, `   (Abstand Kreuz–${testArt === 'punkt' ? 'Punkt' : 'Lücke'} 10 cm → etwa 35 cm vom Bildschirm; an der Tafel entsprechend weiter weg.)`, '3. Dann fällt das Bild genau auf den blinden Fleck: Dort gibt es keine Sinneszellen. Dein Gehirn füllt die Lücke mit der Umgebung auf.'].forEach((t, i) => c.fillText(t, W / 2, 80 + i * 26));
      c.fillStyle = '#e2e8f0'; L.rr(c, W - 62, 10, 50, 40, 10); c.fill(); c.fillStyle = '#0f172a'; c.font = '700 22px Segoe UI'; c.fillText('✕', W - 37, 38); };

    v.loop(dt => { const G = geo(), W = G.W, Hh = G.Hh; if (laeuft) zeit += dt; c.clearRect(0, 0, W, Hh);
      if (test) { malTest(); return; }
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T5: Gewebeschnitt als Bildfeld, Karten rechts
      const N = holeNetz(G); if (laeuft) simuliere(G, N, dt); M.bildfeld(c, G.x0, G.yT, G.x1 - G.x0, G.Hs, () => malSchnitt(G, N, laeuft ? dt : 0)); if (beschr) malLabels(G, N); malRechts(G, N); });

    const tasten = {}; const schalter = (k, txt, get, set) => { const b = h('button', { onclick: () => { set(!get()); sync(); v.aktualisiere(); } }, txt); tasten[k] = [b, get]; return b; };
    const sync = () => Object.values(tasten).forEach(([b, get]) => { b.className = get() ? 'on' : ''; });
    const wS = v.wahl([['rand', 'Randbereich (viele Stäbchen)'], ['fovea', 'Gelber Fleck (Sehgrube)'], ['blind', 'Blinder Fleck (Sehnerv)']], stelle, w => { stelle = w; stellenGesehen.add(w); });
    const wL = v.wahl([['hell', '☀ hell (Tag)'], ['daemmer', '🌙 Dämmerung']], licht, w => { licht = w; });
    const sl = v.slider({ label: 'Wellenlänge', min: 400, max: 700, step: 5, wert: 530, einheit: 'nm', onInput: q => { lam = q; lamGesehen.add(Math.round(q / 10) * 10); wF.setze(null); } });
    const wF = v.wahl([[0, 'Weiß'], [450, 'Blau'], [530, 'Grün'], [580, 'Gelb'], [650, 'Rot'], [500, 'Türkis']], lam, w => { lam = w; if (w) { sl.setze(w); lamGesehen.add(w); } });
    v.regler.append(v.titel('Stelle der Netzhaut'), wS, v.titel('Licht'), wL, v.titel('Farbe des Lichts'), wF, sl,
      h('div', { class: 'wahl' }, schalter('lauf', '▶ Licht an', () => laeuft, x => { laeuft = x; }), schalter('lang', '🐢 Zeitlupe', () => langsam, x => { langsam = x; }), schalter('beschr', '🏷 Beschriftung', () => beschr, x => { beschr = x; })),
      v.titel('Blinder-Fleck-Selbsttest'), h('div', { class: 'wahl' }, schalter('test', '👁 Test zeigen', () => test, x => { test = x; })),
      v.wahl([['rechts', 'rechtes Auge testen'], ['links', 'linkes Auge testen']], auge, w => { auge = w; }), v.wahl([['punkt', 'Punkt verschwindet'], ['linie', 'Lücke in der Linie']], testArt, w => { testArt = w; }),
      v.slider({ label: 'Abstand Kreuz – Punkt', min: .2, max: .6, step: .02, wert: abstand, format: q => zk(q * 100, 0) + ' % der Breite', onInput: q => { abstand = q; } }),
      v.text('Gelbe Kugeln: Lichtteilchen. Leuchtende Punkte: Erregung (elektrische Signale). Die Farben der Zapfen dienen nur zur Unterscheidung. Die Zellen sind stark vereinfacht und nicht maßstäblich.'));
    sync();
    let testGesehen = false; const tg = setInterval(() => { if (test) testGesehen = true; }, 300); v.ende.push(() => clearInterval(tg));
    v.schritte([{ text: 'Beobachte im <b>Randbereich</b> ein Lichtteilchen: Durch welche Schichten muss es, bevor es auf ein Stäbchen oder einen Zapfen trifft? Wohin läuft danach die Erregung?', pruef: () => zaehl.rod + zaehl.S + zaehl.M + zaehl.L >= 5, tipp: 'Schalte die Zeitlupe ein.' },
      { text: 'Wechsle zum <b>gelben Fleck</b>. Welche Sinneszellen gibt es dort? Warum sind die Nervenzellen zur Seite geschoben?', pruef: () => stellenGesehen.has('fovea') },
      { text: 'Wechsle zum <b>blinden Fleck</b>. Was passiert mit dem Licht, das hier auftrifft?', pruef: () => stellenGesehen.has('blind') && zaehl.blind >= 3 },
      { text: 'Stelle <b>Dämmerung</b> ein (Randbereich). Welche Sinneszellen melden jetzt noch etwas? Kannst du Farben sehen?', pruef: () => licht === 'daemmer' && zaehl.rod >= 3 },
      { text: '<b>Farbsehen</b> (hell): Wähle Blau, Grün, Gelb und Rot. Welche Zapfen werden wie stark erregt? Lies im Diagramm ab.', pruef: () => [450, 530, 580, 650].filter(q => lamGesehen.has(q)).length >= 4 },
      { text: 'Mach den <b>Blinder-Fleck-Selbsttest</b>. Erkläre, warum der Punkt verschwindet.', pruef: () => testGesehen }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Schicht (vom Licht aus)', 'Aufgabe'], [['Nervenfasern', 'leiten die Erregung zum blinden Fleck; dort verlassen sie als Sehnerv das Auge'], ['Ganglienzellen', 'sammeln die Signale mehrerer Bipolarzellen und schicken sie ins Gehirn'], ['Bipolarzellen', 'verbinden die Sinneszellen mit den Ganglienzellen'], ['Stäbchen und Zapfen', 'Lichtsinneszellen: ihr Sehfarbstoff wandelt Licht in elektrische Signale um'], ['Pigmentepithel', 'schluckt übriges Licht (keine Blendung), versorgt die Sinneszellen'], ['Aderhaut', 'versorgt die Netzhaut mit Blut']]),
      v.tabelle(['', 'Stäbchen', 'Zapfen'], [['Anzahl je Auge', 'etwa 120 Millionen', 'etwa 6 Millionen'], ['Lage', 'vor allem im Randbereich', 'vor allem im gelben Fleck (in der Sehgrube nur Zapfen)'], ['Lichtempfindlichkeit', 'sehr hoch: Dämmerungssehen', 'gering: brauchen helles Licht'], ['Farben', 'nein (nur hell und dunkel)', 'ja: Blau-, Grün- und Rot-Zapfen'], ['Verschaltung', 'viele Stäbchen an einer Nervenzelle', 'im gelben Fleck: jeder Zapfen eine eigene Leitung → scharfes Bild']]),
      v.tabelle(['Erregung bei ' + (lam ? lam + ' nm (' + farbName(lam) + ')' : 'Weiß'), 'Blau-Zapfen', 'Grün-Zapfen', 'Rot-Zapfen', 'Stäbchen'], [['relativ', ...['S', 'M', 'L', 'rod'].map(t => lam ? zk(empf(t, lam) * 100, 0) + ' %' : 'alle etwa gleich')]]),
      v.merke('Umgekehrte Netzhaut:', 'Das Licht muss erst durch die durchsichtigen Nervenzellschichten, bevor es die Stäbchen und Zapfen erreicht. Die Erregung läuft in die Gegenrichtung zurück zu den Nervenfasern und zum Sehnerv.'),
      v.merke('Gelber Fleck und blinder Fleck:', 'Im gelben Fleck (Sehgrube) liegen fast nur Zapfen, die Nervenzellen sind zur Seite geschoben: Hier siehst du am schärfsten. Im blinden Fleck verlässt der Sehnerv das Auge – dort gibt es keine Sinneszellen.'),
      v.merke('Farbsehen:', 'Drei Zapfentypen (Empfindlichkeit am größten bei etwa 420, 530 und 560 nm) werden je nach Farbe verschieden stark erregt. Aus dem Verhältnis der drei Signale entsteht im Gehirn die Farbe. In der Dämmerung arbeiten nur Stäbchen: Wir sehen keine Farben.')]);
    v.intern = { empf, setze: o => { if (o.stelle) { stelle = o.stelle; stellenGesehen.add(stelle); wS.setze(stelle); } if (o.licht) { licht = o.licht; wL.setze(licht); } if (o.lam !== undefined) { lam = o.lam; wF.setze(lam); if (lam) sl.setze(lam); } if (o.test !== undefined) test = o.test; if (o.auge) auge = o.auge; if (o.testArt) testArt = o.testArt; if (o.langsam !== undefined) langsam = o.langsam; if (o.beschr !== undefined) beschr = o.beschr; sync(); }, zaehl: () => ({ ...zaehl }), netz: () => netz, anzahl: () => [photonen.length, pulse.length, netzKey] };
  }
});
})();
