// Digitales Labor – Fahrrad: Technik im Alltag (Technik, Getriebe & Mechanik, Jg. 5–8). Eigene Zeichnung in Millimetern, nichts abgepaust.
// Maße eines Trekkingrads 28″, Rahmenhöhe ≈ 55 cm (gerundete Richtwerte; Quellen: ETRTO / DIN ISO 5775 für Reifen 40-622, Geometrietabellen üblicher Trekkingräder,
//   Abrollumfang-Tabellen für Fahrradcomputer): Felge 622 mm, Reifen 40 mm → Außendurchmesser ≈ 702 mm, Abrollumfang ≈ 2 200 mm.
//   Radstand ≈ 1 080 mm, Kettenstrebe 450 mm, Tretlagerabsenkung 70 mm, Lenkwinkel 71°, Sitzwinkel 73°, Gabelvorlauf 45 mm, Stack 600 mm, Reach 405 mm.
//   Kurbel 172,5 mm, Kette ½″ = 12,7 mm Teilung, Kettenblätter 48/38/28, Kassette 9-fach 11–34, Leitröllchen 11 Zähne. 36 Speichen je Rad, 3-fach gekreuzt (tangential).
// Bremse (Modellwerte, gerundet, nach Maßen üblicher V-Brake-Hebel und -Arme): Seilnippel 30 mm vom Hebeldrehpunkt, Finger 40–90 mm; Bremsarm: Seil 100 mm, Belag 35 mm über dem Drehpunkt.
// StVZO (Fassung seit 2017): § 64a Klingel, § 65 zwei voneinander unabhängige Bremsen, § 67 Scheinwerfer weiß mit weißem Rückstrahler, Schlussleuchte rot,
//   roter Großflächen-Rückstrahler (Z), gelbe Pedalrückstrahler, seitlich je Rad 2 gelbe Speichenrückstrahler oder weiße Reflexstreifen; Batterie-/Akkuleuchten zulässig.
// Nabendynamo (Herstellerangaben üblicher Nabendynamos): 6 V / 3 W (Scheinwerfer 2,4 W, Rücklicht 0,6 W), 28 Magnetpole → 14 Spannungsperioden je Radumdrehung;
//   Stromstärke wird durch die Spule auf ≈ 0,5 A begrenzt (Modell hier: I = 0,5 A · v / √(v² + (5 km/h)²), Lampe ≈ 12 Ω).
'use strict';
(function () {
const h = L.h, M = L.mal, zk = L.zk;
const TAU = Math.PI * 2, GRAD = Math.PI / 180;
const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const auf = (a, w, l) => [a[0] + Math.cos(w) * l, a[1] + Math.sin(w) * l];

// ---------- Geometrie in mm (Ursprung Tretlager, y nach oben, vorn = rechts, Blick auf die Antriebsseite) ----------
const TEIL = 12.7, rP = z => TEIL / (2 * Math.sin(Math.PI / z));
const KB = [28, 38, 48], RZ = [11, 13, 15, 17, 20, 23, 26, 30, 34], UMFANG = 2200;
const BB = [0, 0], HA = [-444.5, 70], VA = [635.5, 70], R_REIF = 351, R_FELG = 311, R_BETT = 293, BODEN = 70 - 351;
const SW = 73 * GRAD, LWI = 71 * GRAD, sitz = l => [-Math.cos(SW) * l, Math.sin(SW) * l];
const HT_O = [405, 600], lenk = l => [HT_O[0] + Math.cos(LWI) * l, HT_O[1] - Math.sin(LWI) * l]; // l mm unter der Steuerrohr-Oberkante
const HT_U = lenk(150), ST_O = sitz(550), OR_H = sitz(515), OR_V = lenk(30), UR_V = lenk(118), SS_O = sitz(490), SATTEL = sitz(700);
const STRB = lp(HA, SS_O, 0), sitzStr = t => lp(HA, SS_O, t), kettStr = t => lp(HA, BB, t);
const gabelPkt = t => { const a = lenk(186), b = lenk(445), u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * VA[0], u * u * a[1] + 2 * u * t * b[1] + t * t * VA[1]]; }; // gebogene Gabel (Vorlauf 45 mm)
const GABEL = Array.from({ length: 13 }, (_, i) => gabelPkt(i / 12));
const VORBAU = [lenk(-22), [lenk(-22)[0] + Math.cos(17 * GRAD) * 100, lenk(-22)[1] + Math.sin(17 * GRAD) * 100]];
const KLEMME = VORBAU[1], GRIFF = [[KLEMME[0] - 18, KLEMME[1] + 26], [KLEMME[0] - 60, KLEMME[1] + 40], [KLEMME[0] - 150, KLEMME[1] + 44]];
const ARM_V = [lenk(-0), 0], KURBEL = 172.5;
const BREMSE_V = (() => { let t = 1; while (t > 0 && Math.hypot(gabelPkt(t)[0] - VA[0], gabelPkt(t)[1] - VA[1]) < 262) t -= .002; const a = gabelPkt(t), b = gabelPkt(t - .05); return { boss: a, w: Math.atan2(b[1] - a[1], b[0] - a[0]) }; })();
const BREMSE_H = { boss: auf(HA, Math.atan2(SS_O[1] - HA[1], SS_O[0] - HA[0]), 268), w: Math.atan2(SS_O[1] - HA[1], SS_O[0] - HA[0]) };
const LAMPE = [556, 480], RUECK = [-772, 447], RSTR = [-776, 416], FRONTREF = [KLEMME[0] + 22, KLEMME[1] - 30], KLINGEL = [KLEMME[0] - 36, KLEMME[1] + 52];

// ---------- Farben der Gegenstände (fest, wie in echt) ----------
const LACK = ['#c9e6f2', '#4f93b8', '#245a7a', '#0d2536'];
const ALU = ['#ffffff', '#c9d0d7', '#8c959f', '#4a525b'];
const SCHWARZ = ['#7b818a', '#3a3e45', '#1d2025', '#0a0b0d'];
const STAHLD = ['#d9dee3', '#8f98a2', '#545c66', '#2a3037'];

// ---------- Zeichenhelfer (Koordinaten in mm, y nach oben) ----------
const lichtSeite = (nx, ny) => ((nx * -0.55 + ny * 0.83) >= 0 ? 1 : -1);
function rohr(c, a, b, d0, d1, f, px) { if (d1 == null) d1 = d0; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = lichtSeite(nx, ny), dm = Math.max(d0, d1) / 2, m = lp(a, b, .5);
  const g = c.createLinearGradient(m[0] + nx * sg * dm, m[1] + ny * sg * dm, m[0] - nx * sg * dm, m[1] - ny * sg * dm);
  g.addColorStop(0, f[1]); g.addColorStop(.17, f[0]); g.addColorStop(.4, f[1]); g.addColorStop(.78, f[2]); g.addColorStop(1, f[3]);
  c.beginPath(); c.moveTo(a[0] + nx * d0 / 2, a[1] + ny * d0 / 2); c.lineTo(b[0] + nx * d1 / 2, b[1] + ny * d1 / 2); c.lineTo(b[0] - nx * d1 / 2, b[1] - ny * d1 / 2); c.lineTo(a[0] - nx * d0 / 2, a[1] - ny * d0 / 2); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = px; c.stroke(); }
// Rohr entlang einer Kurve (Gabelbein, Lenker): Punkte abtasten, Umriss als ein Pfad, Verlauf quer zur Hauptrichtung
function rohrKurve(c, P, d0, d1, f, px) { const Q = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) Q.push(lp(P[i], P[i + 1], k / 8)); Q.push(P[P.length - 1]);
  const glatt = Q.map((q, i) => { const a = Q[Math.max(0, i - 2)], b = Q[Math.min(Q.length - 1, i + 2)]; return i === 0 || i === Q.length - 1 ? q : [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
  const li = [], re = []; glatt.forEach((q, i) => { const a = glatt[Math.max(0, i - 1)], b = glatt[Math.min(glatt.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = d0 + (d1 - d0) * i / (glatt.length - 1);
    li.push([q[0] - dy / l * d / 2, q[1] + dx / l * d / 2]); re.push([q[0] + dy / l * d / 2, q[1] - dx / l * d / 2]); });
  const A = glatt[0], B = glatt[glatt.length - 1], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = lichtSeite(nx, ny), m = lp(A, B, .5), dm = Math.max(d0, d1) * .5 + l * .06;
  const g = c.createLinearGradient(m[0] + nx * sg * dm, m[1] + ny * sg * dm, m[0] - nx * sg * dm, m[1] - ny * sg * dm); g.addColorStop(0, f[1]); g.addColorStop(.2, f[0]); g.addColorStop(.42, f[1]); g.addColorStop(.78, f[2]); g.addColorStop(1, f[3]);
  c.beginPath(); li.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); for (let i = re.length - 1; i >= 0; i--) c.lineTo(re[i][0], re[i][1]); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = px; c.stroke(); }
// rundes Metallteil (Licht oben links)
function scheibe(c, m, r, f, px, rand = true) { const g = c.createRadialGradient(m[0] - r * .35, m[1] + r * .4, r * .05, m[0], m[1], r * 1.05); g.addColorStop(0, f[0]); g.addColorStop(.45, f[1]); g.addColorStop(1, f[2]);
  c.beginPath(); c.arc(m[0], m[1], r, 0, TAU); c.fillStyle = g; c.fill(); if (rand) { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = px; c.stroke(); } }
function sechskant(c, m, r, w, px) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = w + k * TAU / 6; k ? c.lineTo(m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r) : c.moveTo(m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r); } c.closePath();
  const g = c.createLinearGradient(m[0] - r, m[1] + r, m[0] + r, m[1] - r); g.addColorStop(0, '#f1f4f7'); g.addColorStop(1, '#6b7480'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = px; c.stroke(); }
const poly = (c, P) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
const metallVerlauf = (c, x0, y0, x1, y1, f) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, f[0]); g.addColorStop(.35, f[1]); g.addColorStop(.75, f[2]); g.addColorStop(1, f[3]); return g; };
function zug(c, P, px, d = 5) { c.lineCap = 'round'; c.lineJoin = 'round'; const pfad = () => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); if (P.length === 4) c.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]); else if (P.length === 3) c.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); else c.lineTo(P[1][0], P[1][1]); };
  pfad(); c.strokeStyle = '#08090b'; c.lineWidth = d; c.stroke(); c.save(); c.translate(-d * .12, d * .16); pfad(); c.strokeStyle = 'rgba(160,170,182,.45)'; c.lineWidth = Math.max(px, d * .22); c.stroke(); c.restore(); c.lineCap = 'butt'; }

// ---------- Kettenweg: Kreise mit Laufsinn s (+1 = Winkel wächst = gegen den Uhrzeigersinn), Tangenten dazwischen ----------
function weg(K) { const n = K.length, T = [];
  for (let i = 0; i < n; i++) { const [a, ra, sa] = K[i], [b, rb, sb] = K[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], Ld = Math.hypot(dx, dy), q = sa * ra - sb * rb;
    const al = Math.atan2(dy, dx) + Math.asin(L.clamp(q / Ld, -1, 1)), rd = [-Math.sin(al), Math.cos(al)];
    T.push({ p1: [a[0] - sa * ra * rd[0], a[1] - sa * ra * rd[1]], p2: [b[0] - sb * rb * rd[0], b[1] - sb * rb * rd[1]], n1: [-sa * rd[0], -sa * rd[1]], n2: [-sb * rd[0], -sb * rd[1]] }); }
  const S = []; let Lg = 0;
  for (let i = 0; i < n; i++) { const [m, r, s] = K[i], v = T[(i + n - 1) % n], ea = Math.atan2(v.n2[1], v.n2[0]), ed = Math.atan2(T[i].n1[1], T[i].n1[0]);
    let dphi = s > 0 ? ed - ea : ea - ed; dphi = ((dphi % TAU) + TAU) % TAU;
    S.push({ bogen: true, m, r, s, a0: ea, l: r * dphi, i }); S.push({ bogen: false, a: T[i].p1, b: T[i].p2, l: Math.hypot(T[i].p2[0] - T[i].p1[0], T[i].p2[1] - T[i].p1[1]) }); }
  S.forEach(q => { q.s0 = Lg; Lg += q.l; });
  const bei = u => { u = ((u % Lg) + Lg) % Lg; const q = S.find(e => u < e.s0 + e.l) || S[S.length - 1], t = u - q.s0;
    if (q.bogen) { const ph = q.a0 + q.s * t / q.r; return [q.m[0] + q.r * Math.cos(ph), q.m[1] + q.r * Math.sin(ph), q.i, ph]; }
    const f = q.l ? t / q.l : 0; return [q.a[0] + (q.b[0] - q.a[0]) * f, q.a[1] + (q.b[1] - q.a[1]) * f, -1, 0]; };
  return { L: Lg, S, bei }; }
// Schaltwerk: oberes Röllchen unter dem Ritzel, Käfig (88 mm) schwenkt, bis die Kettenlänge passt (Feder spannt die Kette)
const RJ = rP(11), KAEFIG = 88;
const oben = zR => [HA[0] + 8, HA[1] - rP(zR) - 31];
const kreiseVon = (zK, zR, th) => { const U = oben(zR), Lq = [U[0] + Math.sin(th) * KAEFIG, U[1] - Math.cos(th) * KAEFIG]; return { U, Lq, K: [[HA, rP(zR), -1], [BB, rP(zK), -1], [Lq, RJ, -1], [U, RJ, 1]] }; };
const L0 = (() => { const w = weg(kreiseVon(48, 34, .12).K); return Math.ceil(w.L / TEIL / 2) * 2 * TEIL; })();
const antriebCache = new Map();
function antrieb(zK, zR) { const key = zK + '/' + zR; let A = antriebCache.get(key); if (A) return A;
  let a = -.5, b = 1.9; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, l = weg(kreiseVon(zK, zR, m).K).L; if (l > L0) a = m; else b = m; }
  const th = (a + b) / 2, kr = kreiseVon(zK, zR, th); A = { th, U: kr.U, Lq: kr.Lq, w: weg(kr.K), n: Math.round(L0 / TEIL) }; antriebCache.set(key, A); return A; }

// ---------- Bauteile ----------
function zahnkranz(c, m, z, ph, rIn, f, px) { const r = rP(z), dz = TAU / z, p = new Path2D(), pt = (a, rr) => [m[0] + Math.cos(a) * rr, m[1] + Math.sin(a) * rr];
  for (let i = 0; i < z; i++) { const v = ph + i * dz; if (i === 0) { const s = pt(v, r - 3); p.moveTo(s[0], s[1]); }
    for (const [da, dr] of [[.2, -.6], [.36, 3.6], [.5, 4.6], [.64, 3.6], [.8, -.6], [1, -3]]) { const s = pt(v + dz * da, r + dr); p.lineTo(s[0], s[1]); } }
  p.closePath(); if (rIn > 0) { p.moveTo(m[0] + rIn, m[1]); p.arc(m[0], m[1], rIn, 0, TAU, true); }
  c.fillStyle = metallVerlauf(c, m[0] - r, m[1] + r, m[0] + r, m[1] - r, f); c.fill(p, 'evenodd'); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = px; c.stroke(p);
  if (rIn > 0) { c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = px * 1.2; c.beginPath(); c.arc(m[0], m[1], r - 7, 2.2, 3.6); c.stroke(); } }
function ketteMalen(c, P, px) { const n = P.length; c.lineCap = 'round';
  for (const aussen of [0, 1]) { c.beginPath(); for (let k = aussen; k < n; k += 2) { const a = P[k], b = P[(k + 1) % n]; c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.strokeStyle = '#0b0d10'; c.lineWidth = aussen ? 11.4 : 10.6; c.stroke(); c.strokeStyle = aussen ? '#a3abb4' : '#5f6770'; c.lineWidth = aussen ? 9.2 : 8.4; c.stroke();
    if (aussen) { c.save(); c.translate(-.8, 1.4); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.4; c.stroke(); c.restore(); } }
  c.fillStyle = '#e4e8ec'; c.beginPath(); for (let k = 0; k < n; k++) { c.moveTo(P[k][0] + 1.9, P[k][1]); c.arc(P[k][0], P[k][1], 1.9, 0, TAU); } c.fill(); c.lineCap = 'butt'; }
// Laufrad: Reifen mit Profil und Reflexstreifen, Felge, 36 Speichen 3-fach gekreuzt, Nabe
function laufrad(c, A, w, o) { const px = o.px;
  if (o.scheibe) { // Bremsscheibe Ø 160 mm sitzt auf der linken (fernen) Seite – man sieht sie durch die Speichen
    c.save(); c.globalAlpha = .9; const p = new Path2D(); p.arc(A[0], A[1], 80, 0, TAU); p.moveTo(A[0] + 58, A[1]); p.arc(A[0], A[1], 58, 0, TAU, true); c.fillStyle = metallVerlauf(c, A[0] - 80, A[1] + 80, A[0] + 80, A[1] - 80, STAHLD); c.fill(p, 'evenodd');
    c.fillStyle = '#20252b'; for (let k = 0; k < 18; k++) { const q = auf(A, w + k * TAU / 18, 69); c.beginPath(); c.arc(q[0], q[1], 2.6, 0, TAU); c.fill(); }
    c.strokeStyle = '#6b737c'; c.lineWidth = 7; c.beginPath(); for (let k = 0; k < 6; k++) { const a = w + k * TAU / 6; c.moveTo(...auf(A, a, 20)); c.quadraticCurveTo(...auf(A, a + .35, 42), ...auf(A, a + .5, 60)); } c.stroke(); c.restore(); }
  const rf = o.vorn ? 37 : 27, rfl = o.vorn ? 37 : 23;
  // ferne Seite: Flansch und Speichen
  scheibe(c, A, rfl + 5, ['#9aa3ad', '#6b737c', '#3d434a'], px);
  const speichen = (fern) => { c.beginPath(); for (let j = 0; j < 18; j++) { const ah = w + (j * 20 + (fern ? 10 : 0)) * GRAD, ar = ah + (j % 2 ? 60 : -60) * GRAD, r0 = fern ? rfl : rf;
    c.moveTo(A[0] + Math.cos(ah) * r0, A[1] + Math.sin(ah) * r0); c.lineTo(A[0] + Math.cos(ar) * (R_BETT - 3), A[1] + Math.sin(ar) * (R_BETT - 3)); } };
  speichen(true); c.strokeStyle = '#59616a'; c.lineWidth = 2.2; c.stroke();
  // Reifen
  c.beginPath(); c.arc(A[0], A[1], R_REIF, 0, TAU); c.arc(A[0], A[1], R_FELG - 1, 0, TAU, true);
  let g = c.createRadialGradient(A[0], A[1], R_FELG, A[0], A[1], R_REIF); g.addColorStop(0, '#16181b'); g.addColorStop(.3, '#2e3237'); g.addColorStop(.62, '#24272c'); g.addColorStop(.86, '#1a1c20'); g.addColorStop(1, '#0b0c0e'); c.fillStyle = g; c.fill('evenodd');
  c.save(); c.clip('evenodd'); g = c.createLinearGradient(A[0] - R_REIF, A[1] + R_REIF, A[0] + R_REIF, A[1] - R_REIF); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g; c.fillRect(A[0] - R_REIF, A[1] - R_REIF, 2 * R_REIF, 2 * R_REIF); c.restore();
  c.fillStyle = '#08090a'; c.beginPath(); for (let k = 0; k < 104; k++) { const a = w + k * TAU / 104, d = (k % 2 ? .011 : .017); [[a - d, 343], [a - d, 351.5], [a + d, 351.5], [a + d, 343]].forEach((q, i) => { const p = auf(A, q[0], q[1]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); } c.fill();
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1.4; c.beginPath(); c.arc(A[0], A[1], 341, 0, TAU); c.stroke(); c.beginPath(); c.arc(A[0], A[1], 318, 0, TAU); c.stroke();
  if (o.streifen) { c.strokeStyle = o.leuchten ? `rgba(255,255,255,${.55 + .45 * o.leuchten})` : '#c7ccd2'; c.lineWidth = 4.5; c.beginPath(); c.arc(A[0], A[1], 333, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = px; c.beginPath(); c.arc(A[0], A[1], 335.4, 0, TAU); c.stroke(); }
  // Felge (Aluminium, Flanke als Bremsfläche)
  c.beginPath(); c.arc(A[0], A[1], R_FELG + 2, 0, TAU); c.arc(A[0], A[1], R_BETT, 0, TAU, true); g = c.createLinearGradient(A[0] - 300, A[1] + 300, A[0] + 300, A[1] - 300); g.addColorStop(0, '#f3f5f7'); g.addColorStop(.45, '#aeb6bf'); g.addColorStop(.7, '#d5dbe1'); g.addColorStop(1, '#6f7882'); c.fillStyle = g; c.fill('evenodd');
  c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = px; c.beginPath(); c.arc(A[0], A[1], R_BETT, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(60,66,74,.5)'; c.beginPath(); c.arc(A[0], A[1], 299, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.arc(A[0], A[1], 305, 2.0, 3.0); c.stroke();
  // Ventil zwischen zwei Speichenlöchern
  { const a = w + 5 * GRAD, p0 = auf(A, a, R_BETT), p1 = auf(A, a, R_BETT - 30), n = [-Math.sin(a), Math.cos(a)]; c.fillStyle = '#c0c6cc'; poly(c, [[p0[0] + n[0] * 3, p0[1] + n[1] * 3], [p1[0] + n[0] * 2.5, p1[1] + n[1] * 2.5], [p1[0] - n[0] * 2.5, p1[1] - n[1] * 2.5], [p0[0] - n[0] * 3, p0[1] - n[1] * 3]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = px; c.stroke();
    const p2 = auf(A, a, R_BETT - 30), p3 = auf(A, a, R_BETT - 42); c.strokeStyle = '#111'; c.lineWidth = 7; c.beginPath(); c.moveTo(...p2); c.lineTo(...p3); c.stroke(); }
  // Nabe und nahe Speichen
  if (o.vorn) { scheibe(c, A, 34, ['#4a5059', '#23272c', '#0e1013'], px); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.2; c.beginPath(); c.arc(A[0], A[1], 27, 0, TAU); c.stroke(); }
  scheibe(c, A, rf + 5, o.vorn ? ['#5b616a', '#2c3036', '#14171a'] : ['#f0f3f6', '#aab2bb', '#5f6872'], px);
  speichen(false); c.strokeStyle = '#2f353c'; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#d8dde2'; c.lineWidth = 1.7; c.stroke();
  c.fillStyle = '#e5e9ed'; c.beginPath(); for (let j = 0; j < 36; j++) { const p = auf(A, w + j * 10 * GRAD, R_BETT - 2); c.moveTo(p[0] + 2.4, p[1]); c.arc(p[0], p[1], 2.4, 0, TAU); } c.fill();
  c.fillStyle = '#20252b'; c.beginPath(); for (let j = 0; j < 18; j++) { const p = auf(A, w + j * 20 * GRAD, rf); c.moveTo(p[0] + 2.2, p[1]); c.arc(p[0], p[1], 2.2, 0, TAU); } c.fill();
  if (o.vorn) { scheibe(c, A, 17, ['#e8ecf0', '#9aa3ad', '#4b535c'], px); c.fillStyle = '#111'; L.rr(c, A[0] - 30, A[1] - 9, 24, 18, 4); c.fill(); } else scheibe(c, A, 14, ['#e8ecf0', '#9aa3ad', '#4b535c'], px);
  if (o.reflektor) for (const a of [w + 1.3, w + 1.3 + Math.PI]) { const p = auf(A, a, 220), n = [Math.cos(a), Math.sin(a)], t = [-n[1], n[0]]; c.fillStyle = '#f5a524'; poly(c, [[p[0] + t[0] * 32 + n[0] * 10, p[1] + t[1] * 32 + n[1] * 10], [p[0] - t[0] * 32 + n[0] * 10, p[1] - t[1] * 32 + n[1] * 10], [p[0] - t[0] * 32 - n[0] * 10, p[1] - t[1] * 32 - n[1] * 10], [p[0] + t[0] * 32 - n[0] * 10, p[1] + t[1] * 32 - n[1] * 10]]); c.fill(); c.strokeStyle = '#7c4a03'; c.lineWidth = px; c.stroke(); } }
function schutzblech(c, A, a0, a1, px) { c.beginPath(); c.arc(A[0], A[1], 389, a0, a1); c.arc(A[0], A[1], 371, a1, a0, true); c.closePath();
  const g = c.createRadialGradient(A[0], A[1], 371, A[0], A[1], 389); g.addColorStop(0, '#15181c'); g.addColorStop(.45, '#5a6069'); g.addColorStop(.7, '#2e3238'); g.addColorStop(1, '#0d0f12'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = px; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.5; c.beginPath(); c.arc(A[0], A[1], 382, Math.max(a0, 1.7), Math.min(a1, 2.8)); c.stroke(); }
// V-Brake: zwei Arme, Belag an der Felgenflanke, Seil oben (Seitenansicht: der nahe Arm liegt über dem fernen)
function vbrake(c, B, px, an = 0) { const w = B.w, oben = auf(B.boss, w, 118), belag = auf(B.boss, w, 36), n = [-Math.sin(w), Math.cos(w)];
  rohr(c, auf(B.boss, w, -8), oben, 19, 13, ALU, px); scheibe(c, B.boss, 8, ['#f1f4f7', '#9aa3ad', '#4b535c'], px);
  c.fillStyle = '#1b1d20'; const e = (l, q) => [belag[0] + Math.cos(w) * l + n[0] * q, belag[1] + Math.sin(w) * l + n[1] * q]; poly(c, [e(-24, -8), e(24, -8), e(24, 7), e(-24, 7)]); c.fill(); c.fillStyle = '#9aa3ad'; c.beginPath(); c.arc(belag[0], belag[1], 4, 0, TAU); c.fill();
  const t = auf(oben, w, 4); c.fillStyle = '#b8c0c8'; L.rr(c, t[0] - 26, t[1] - 5, 30, 10, 4); c.fill(); return { oben: t }; }
function scheibenSattel(c, A, a, px) { const m = auf(A, a, 72), t = [-Math.sin(a), Math.cos(a)], n = [Math.cos(a), Math.sin(a)], e = (u, v) => [m[0] + t[0] * u + n[0] * v, m[1] + t[1] * u + n[1] * v];
  c.save(); c.globalAlpha = .92; poly(c, [e(-34, -16), e(34, -16), e(30, 18), e(-30, 18)]); c.fillStyle = metallVerlauf(c, m[0] - 30, m[1] + 30, m[0] + 30, m[1] - 30, SCHWARZ); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke(); c.restore(); return m; }

// ---------- Das ganze Fahrrad (y nach oben, mm) ----------
// Z: { th: Kurbelwinkel (rad, beim Treten wachsend), zK, zR, bremse: 'felge' | 'scheibe', fehlt: Set, licht: 0…1, px: Pixelgröße in mm }
function fahrrad(c, Z) { const px = Z.px, fehlt = Z.fehlt || new Set(), A = antrieb(Z.zK, Z.zR), th = Z.th || 0, wR = -th * Z.zK / Z.zR, scheibenB = Z.bremse === 'scheibe';
  const kw = -th - 22 * GRAD, P1 = auf(BB, kw, KURBEL), P2 = auf(BB, kw + Math.PI, KURBEL);
  const pedal = (p, fern) => { const f = fern ? ['#3a3f46', '#202328', '#121417', '#08090b'] : ['#6d737b', '#2c3036', '#16181c', '#08090b'];
    c.fillStyle = metallVerlauf(c, p[0] - 50, p[1] + 14, p[0] + 50, p[1] - 14, f); L.rr(c, p[0] - 50, p[1] - 12, 100, 24, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke();
    c.fillStyle = fern ? '#2a2e34' : '#4b5159'; for (let k = 0; k < 4; k++) c.fillRect(p[0] - 38 + k * 22, p[1] - 12, 8, 24);
    if (!fehlt.has('pedal')) { c.fillStyle = fern ? '#8a5a0a' : (Z.licht ? '#ffc247' : '#f59e0b'); c.fillRect(p[0] - 52, p[1] - 9, 7, 18); c.fillRect(p[0] + 45, p[1] - 9, 7, 18); }
    scheibe(c, p, 8, ['#e8ecf0', '#9aa3ad', '#4b535c'], px); };
  const kurbelArm = (p, fern) => { const w = Math.atan2(p[1], p[0]), n = [-Math.sin(w), Math.cos(w)]; poly(c, [[n[0] * 19, n[1] * 19], [p[0] + n[0] * 12, p[1] + n[1] * 12], [p[0] - n[0] * 12, p[1] - n[1] * 12], [-n[0] * 19, -n[1] * 19]]);
    c.fillStyle = metallVerlauf(c, -40, 40, p[0] + 20, p[1] - 20, fern ? ['#8d959e', '#5b636c', '#3b424a', '#22272d'] : ['#ffffff', '#c3cad2', '#7d8690', '#3f464e']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = px; c.stroke();
    scheibe(c, p, 13, fern ? ['#7b838c', '#4a5159', '#272c32'] : ['#f6f8fa', '#b9c1c9', '#5f6872'], px); };
  // 1) ferne Kurbel mit Pedal
  kurbelArm(P2, true); pedal(P2, true);
  // 2) Laufräder
  const stF = !fehlt.has('seite');
  laufrad(c, HA, wR, { px, scheibe: scheibenB, streifen: stF, leuchten: Z.leuchten || 0 });
  laufrad(c, VA, wR, { px, vorn: true, scheibe: scheibenB, streifen: stF, leuchten: Z.leuchten || 0 });
  if (scheibenB) { if (!fehlt.has('bremse_v')) scheibenSattel(c, VA, 118 * GRAD, px); if (!fehlt.has('bremse_h')) scheibenSattel(c, HA, 48 * GRAD, px); }
  // 3) Schutzbleche mit Streben
  schutzblech(c, VA, 30 * GRAD, 212 * GRAD, px); schutzblech(c, HA, 6 * GRAD, 168 * GRAD, px);
  c.strokeStyle = '#9aa3ad'; c.lineWidth = 4; c.beginPath(); c.moveTo(VA[0], VA[1]); c.lineTo(...auf(VA, 38 * GRAD, 372)); c.moveTo(HA[0], HA[1]); c.lineTo(...auf(HA, 160 * GRAD, 372)); c.stroke();
  // 4) Kassette (Ritzel, die größer sind als das aktive, liegen innen → zuerst), Kette, kleinere Ritzel
  const pins = []; for (let k = 0; k < A.n; k++) pins.push(A.w.bei(k * A.w.L / A.n + th * rP(Z.zK)));
  const phase = i => { const q = pins.find(p => p[2] === i); return q ? q[3] : 0; }, phR = phase(0), phK = phase(1);
  const ritzel = z => zahnkranz(c, HA, z, z === Z.zR ? phR : wR * 1 + z, rP(z) - 7.5, z === Z.zR ? ['#eef1f4', '#a6aeb7', '#69727c', '#3b424a'] : ['#d6dbe0', '#8d959f', '#58606a', '#30363d'], px);
  RZ.slice().reverse().filter(z => z >= Z.zR).forEach(ritzel);
  // 5) Rahmen: Kettenstrebe, Sitzstrebe, Sitzrohr, Unterrohr, Oberrohr, Steuerrohr, Gabel
  rohr(c, HA, kettStr(.97), 16, 24, LACK, px); rohr(c, HA, SS_O, 14, 19, LACK, px);
  // Gepäckträger hinter dem Sitzrohr (nahe Streben liegen außen am Rahmen)
  const gt = (a, b) => rohr(c, a, b, 10, 10, SCHWARZ, px), oe = [HA[0] - 6, HA[1] - 16];
  gt(oe, [-770, 466]); gt(oe, [-600, 466]); gt([-790, 470], [-292, 470]); gt([-300, 470], sitzStr(.88)); gt([-310, 486], [-770, 486]); gt([-770, 486], [-790, 472]);
  if (!fehlt.has('ruecklicht')) { c.fillStyle = metallVerlauf(c, RUECK[0] - 28, RUECK[1] + 16, RUECK[0] + 28, RUECK[1] - 16, SCHWARZ); L.rr(c, RUECK[0] - 26, RUECK[1] - 15, 52, 30, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke();
    const rl = Z.licht || 0; c.fillStyle = rl ? `rgb(${200 + 55 * rl},${30 + 30 * rl},${30 + 20 * rl})` : '#8f1d1d'; L.rr(c, RUECK[0] - 30, RUECK[1] - 12, 12, 24, 4); c.fill(); }
  if (!fehlt.has('rueckstrahler')) { c.fillStyle = '#b91c1c'; L.rr(c, RSTR[0] - 30, RSTR[1] - 12, 14, 26, 3); c.fill(); c.fillStyle = metallVerlauf(c, RSTR[0] - 20, RSTR[1] + 13, RSTR[0] + 30, RSTR[1] - 13, SCHWARZ); L.rr(c, RSTR[0] - 17, RSTR[1] - 11, 44, 22, 3); c.fill();
    c.fillStyle = Z.leuchten ? `rgba(255,70,60,${.6 + .4 * Z.leuchten})` : '#dc2626'; L.rr(c, RSTR[0] - 31, RSTR[1] - 10, 6, 20, 2); c.fill(); }
  rohr(c, BB, ST_O, 34, 32, LACK, px); rohr(c, BB, UR_V, 46, 42, LACK, px); rohr(c, OR_H, OR_V, 34, 38, LACK, px);
  // Schweißnähte an den Knoten (Aluminium, WIG-geschweißt)
  c.strokeStyle = 'rgba(210,235,245,.35)'; c.lineWidth = 2.5; for (const [m, r] of [[OR_V, 22], [UR_V, 26], [lp(OR_H, ST_O, .5), 20], [SS_O, 14]]) { c.beginPath(); c.arc(m[0], m[1], r, 0, TAU); c.stroke(); }
  rohrKurve(c, GABEL, 30, 19, LACK, px);
  rohr(c, lenk(-8), HT_U, 52, 54, LACK, px); rohr(c, lenk(-14), lenk(2), 56, 56, SCHWARZ, px); rohr(c, HT_U, lenk(164), 58, 58, SCHWARZ, px); rohr(c, lenk(164), lenk(190), 64, 40, LACK, px);
  scheibe(c, BB, 34, ['#c9e6f2', '#2d6a8e', '#0f2a3d'], px); // Tretlagergehäuse
  // Ausfallenden
  scheibe(c, HA, 22, ['#c9e6f2', '#2d6a8e', '#0f2a3d'], px); scheibe(c, VA, 16, ['#c9e6f2', '#2d6a8e', '#0f2a3d'], px);
  // 6) Kette, kleinere Ritzel, Kettenblätter, Schaltwerk
  const blatt = z => { const r = rP(z); zahnkranz(c, BB, z, phK + (z === Z.zK ? 0 : z * .07), r - (z === 48 ? 17 : 11), z === 48 ? ['#f4f6f8', '#b4bcc4', '#6d7680', '#353b42'] : ['#c5ccd3', '#7f8892', '#4b535c', '#262b31'], px); };
  KB.filter(z => z < Z.zK).forEach(blatt);
  // Schaltwerk: innere Käfigplatte und Röllchen
  const U = A.U, Lq = A.Lq;
  c.fillStyle = '#2b2f35'; c.beginPath(); c.moveTo(U[0] + 15, U[1]); c.arc(U[0], U[1], 15, 0, TAU); c.moveTo(Lq[0] + 15, Lq[1]); c.arc(Lq[0], Lq[1], 15, 0, TAU); c.fill();
  for (const [m, s] of [[U, 1], [Lq, -1]]) { zahnkranz(c, m, 11, phase(m === U ? 3 : 2) + (s > 0 ? 0 : 0), 6, ['#4b5159', '#2a2e34', '#16181c', '#08090b'], px); }
  ketteMalen(c, pins.map(p => [p[0], p[1]]), px);
  RZ.slice().reverse().filter(z => z < Z.zR).forEach(ritzel);
  scheibe(c, HA, 15, ['#d6dbe0', '#8d959f', '#454c55'], px); // Verschlussring der Kassette
  KB.filter(z => z >= Z.zK).forEach(blatt);
  // Kettenstrebe am Ausfallende liegt außen über Kassette und Kette
  rohr(c, HA, kettStr(.2), 16, 17.6, LACK, px); rohr(c, HA, sitzStr(.18), 14, 15, LACK, px); scheibe(c, HA, 20, ['#c9e6f2', '#2d6a8e', '#0f2a3d'], px); sechskant(c, HA, 9.5, .3, px);
  // Schaltwerk: Gelenkkörper (Parallelogramm) und äußere Käfigplatte
  { const B = [HA[0] + 4, HA[1] - 30], Pk = [U[0] - 34, U[1] + 6]; c.lineJoin = 'round';
    poly(c, [[B[0] + 10, B[1] + 14], [B[0] - 14, B[1] + 6], [Pk[0] - 12, Pk[1] - 4], [Pk[0] + 10, Pk[1] - 14], [Pk[0] + 16, Pk[1] + 6], [B[0] + 16, B[1] - 6]]); c.fillStyle = metallVerlauf(c, B[0] - 20, B[1] + 20, Pk[0] + 20, Pk[1] - 20, SCHWARZ); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke();
    scheibe(c, B, 9, ['#e8ecf0', '#9aa3ad', '#4b535c'], px); scheibe(c, Pk, 9, ['#e8ecf0', '#9aa3ad', '#4b535c'], px);
    const d = [Lq[0] - U[0], Lq[1] - U[1]], l = Math.hypot(d[0], d[1]), n = [-d[1] / l, d[0] / l]; poly(c, [[U[0] + n[0] * 11, U[1] + n[1] * 11], [Lq[0] + n[0] * 10, Lq[1] + n[1] * 10], [Lq[0] - n[0] * 10, Lq[1] - n[1] * 10], [U[0] - n[0] * 11, U[1] - n[1] * 11]]);
    c.fillStyle = metallVerlauf(c, U[0] - 20, U[1] + 20, Lq[0] + 20, Lq[1] - 20, ALU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
    for (const m of [U, Lq]) { c.beginPath(); c.arc(m[0], m[1], 11, 0, TAU); c.fill(); c.stroke(); sechskant(c, m, 5, .2, px); }
    rohr(c, [Pk[0] - 4, Pk[1] - 2], U, 12, 10, ALU, px); }
  // Umwerfer am Sitzrohr
  { const k = sitz(155), r = rP(48); rohr(c, sitz(140), sitz(172), 40, 40, SCHWARZ, px);
    c.beginPath(); c.arc(0, 0, r + 26, 98 * GRAD, 150 * GRAD); c.arc(0, 0, r + 10, 150 * GRAD, 98 * GRAD, true); c.closePath(); c.fillStyle = metallVerlauf(c, -100, 140, 0, 100, ALU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = px; c.stroke();
    rohr(c, k, auf(BB, 120 * GRAD, r + 26), 10, 10, SCHWARZ, px); }
  // Bremsen
  let bv = null, bh = null; if (!scheibenB) { if (!fehlt.has('bremse_h')) bh = vbrake(c, BREMSE_H, px); }
  // 7) Züge (Bremszug hinten am Oberrohr, Schaltzüge am Unterrohr)
  zug(c, [[GRIFF[1][0] + 10, GRIFF[1][1] - 16], [KLEMME[0] - 120, KLEMME[1] - 70], lp(OR_V, OR_H, .1), lp(OR_V, OR_H, .25)], px, 5);
  if (!scheibenB && bh) zug(c, [lp(OR_V, OR_H, .25), lp(OR_V, OR_H, .9), [bh.oben[0] + 60, bh.oben[1] + 40], bh.oben], px, 4);
  if (scheibenB) zug(c, [lp(OR_V, OR_H, .25), lp(OR_V, OR_H, .95), sitzStr(.85), auf(HA, 48 * GRAD, 100)], px, 5);
  zug(c, [[GRIFF[1][0] + 4, GRIFF[1][1] - 20], [KLEMME[0] - 60, KLEMME[1] - 150], lp(UR_V, BB, .08), lp(UR_V, BB, .2)], px, 5);
  c.strokeStyle = '#30353c'; c.lineWidth = 2; c.beginPath(); c.moveTo(...lp(UR_V, BB, .2)); c.lineTo(...lp(UR_V, BB, .92)); c.stroke();
  zug(c, [kettStr(.88), kettStr(.6), [HA[0] + 40, HA[1] - 40], [A.U[0] - 30, A.U[1] + 12]], px, 4.5);
  // 8) nahe Kurbel mit Pedal, Kurbelschraube
  kurbelArm(P1, false); pedal(P1, false); scheibe(c, BB, 16, ['#f6f8fa', '#b9c1c9', '#5f6872'], px); sechskant(c, BB, 6, .4, px);
  // 9) Sattelstütze, Sattel
  rohr(c, ST_O, SATTEL, 27, 27, ALU, px); rohr(c, sitz(535), sitz(565), 38, 38, SCHWARZ, px);
  { const s = SATTEL, P = [[-150, 50], [-118, 62], [-60, 60], [0, 50], [60, 42], [120, 38], [148, 33], [150, 26], [120, 22], [40, 24], [-40, 28], [-110, 30], [-148, 36]].map(q => [s[0] + q[0], s[1] + q[1]]);
    rohr(c, [s[0] - 95, s[1] + 22], [s[0] + 90, s[1] + 20], 7, 7, ALU, px); L.rr(c, s[0] - 22, s[1] - 6, 44, 26, 6); c.fillStyle = metallVerlauf(c, s[0] - 22, s[1] + 20, s[0] + 22, s[1] - 6, SCHWARZ); c.fill();
    c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath();
    const g = c.createLinearGradient(s[0], s[1] + 64, s[0], s[1] + 20); g.addColorStop(0, '#565b63'); g.addColorStop(.3, '#26292e'); g.addColorStop(1, '#0c0d0f'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = px; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(s[0] - 120, s[1] + 58); c.quadraticCurveTo(s[0] - 40, s[1] + 62, s[0] + 60, s[1] + 46); c.stroke(); }
  // 10) Vorbau, Lenker, Griffe, Brems- und Schalthebel, Klingel, Frontreflektor
  rohr(c, lenk(-40), lenk(-12), 30, 30, SCHWARZ, px); rohr(c, lenk(-44), lenk(-38), 34, 34, SCHWARZ, px);
  rohr(c, VORBAU[0], VORBAU[1], 32, 28, SCHWARZ, px); scheibe(c, KLEMME, 19, ['#5b616a', '#2a2e34', '#101214'], px);
  rohrKurve(c, [KLEMME, GRIFF[0], GRIFF[1], [GRIFF[1][0] - 40, GRIFF[1][1] + 4]], 25, 22, ALU, px);
  { const a = [GRIFF[1][0] - 30, GRIFF[1][1] + 3], b = GRIFF[2]; rohr(c, a, b, 34, 34, ['#6b7078', '#3a3e45', '#24272c', '#101214'], px);
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.6; c.beginPath(); for (let k = 1; k < 12; k++) { const p = lp(a, b, k / 12); c.moveTo(p[0], p[1] - 15); c.lineTo(p[0] + 2, p[1] + 15); } c.stroke(); }
  { const p = [GRIFF[1][0] + 2, GRIFF[1][1]]; c.fillStyle = metallVerlauf(c, p[0] - 20, p[1] + 20, p[0] + 20, p[1] - 30, SCHWARZ); L.rr(c, p[0] - 18, p[1] - 30, 38, 32, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke(); /* Schalthebel unter dem Lenker */
    c.fillStyle = metallVerlauf(c, p[0], p[1] + 20, p[0] + 80, p[1] - 10, ALU); c.beginPath(); c.moveTo(p[0] + 4, p[1] + 14); c.lineTo(p[0] + 30, p[1] + 16); c.quadraticCurveTo(p[0] + 82, p[1] + 10, p[0] + 92, p[1] - 4); c.lineTo(p[0] + 86, p[1] - 10); c.quadraticCurveTo(p[0] + 60, p[1] - 2, p[0] + 26, p[1] + 2); c.lineTo(p[0] + 4, p[1] + 2); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
    scheibe(c, [p[0] + 12, p[1] + 9], 6, ['#e8ecf0', '#9aa3ad', '#4b535c'], px); }
  if (!fehlt.has('klingel')) { const k = KLINGEL; rohr(c, [k[0], k[1] - 26], [k[0], k[1] - 8], 8, 8, SCHWARZ, px); c.beginPath(); c.moveTo(k[0] - 24, k[1] - 8); c.quadraticCurveTo(k[0] - 24, k[1] + 18, k[0], k[1] + 19); c.quadraticCurveTo(k[0] + 24, k[1] + 18, k[0] + 24, k[1] - 8); c.closePath();
    c.fillStyle = metallVerlauf(c, k[0] - 24, k[1] + 20, k[0] + 24, k[1] - 8, ALU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = px; c.stroke(); c.fillStyle = '#2a2e34'; c.fillRect(k[0] - 26, k[1] - 11, 52, 4); }
  if (!fehlt.has('frontreflektor')) { const f = FRONTREF; c.fillStyle = '#1d2025'; c.fillRect(f[0] - 14, f[1] + 6, 10, 20); c.fillStyle = Z.leuchten ? `rgba(255,255,255,${.7 + .3 * Z.leuchten})` : '#e5e7eb'; L.rr(c, f[0] - 4, f[1] - 18, 12, 40, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = px; c.stroke(); }
  // 11) Vorderbremse über der Gabel (V-Brake) bzw. Bremsleitung zur Scheibe
  if (!scheibenB && !fehlt.has('bremse_v')) bv = vbrake(c, BREMSE_V, px);
  if (bv) zug(c, [[GRIFF[1][0] + 26, GRIFF[1][1] - 10], [KLEMME[0] + 110, KLEMME[1] - 40], [bv.oben[0] + 90, bv.oben[1] + 90], bv.oben], px, 5);
  if (scheibenB && !fehlt.has('bremse_v')) zug(c, [[GRIFF[1][0] + 26, GRIFF[1][1] - 10], [KLEMME[0] + 110, KLEMME[1] - 60], lenk(300), auf(VA, 118 * GRAD, 100)], px, 5);
  // 12) Scheinwerfer an der Gabelkrone, Kabel vom Nabendynamo
  if (!fehlt.has('scheinwerfer')) { const s = LAMPE; rohr(c, lenk(176), [s[0] - 20, s[1] - 14], 10, 10, SCHWARZ, px);
    c.fillStyle = metallVerlauf(c, s[0] - 40, s[1] + 24, s[0] + 40, s[1] - 24, SCHWARZ); c.beginPath(); c.moveTo(s[0] - 38, s[1] - 16); c.lineTo(s[0] + 26, s[1] - 22); c.lineTo(s[0] + 34, s[1] + 22); c.lineTo(s[0] - 38, s[1] + 16); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = px; c.stroke();
    c.fillStyle = '#c0c6cc'; c.fillRect(s[0] + 24, s[1] - 23, 6, 46); const gl = Z.licht || 0; c.fillStyle = gl ? `rgb(255,${240 + 15 * gl},${200 + 55 * gl})` : '#cfd8e2'; L.rr(c, s[0] + 30, s[1] - 21, 6, 42, 2); c.fill();
    c.strokeStyle = '#08090b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(VA[0] - 26, VA[1] + 4); c.bezierCurveTo(VA[0] - 60, VA[1] + 60, lenk(420)[0] + 14, lenk(420)[1], lenk(300)[0] + 14, lenk(300)[1]); c.lineTo(s[0] - 30, s[1] - 14); c.stroke(); }
  return { P1, P2, bv, bh }; }

// ---------- Bauteile zum Antippen (mm): Ankerpunkt, Schild, Trefferflächen ----------
const T = (name, text, a, l, al, hit) => ({ name, text, a, l, al, hit });
const seg = (a, b, r) => ({ a, b, r }), krs = (m, r) => ({ a: m, b: m, r });
const TEILE = {
  rahmen: T('Rahmen (Diamantrahmen)', 'Trägt den Fahrer und alle Teile. Oberrohr, Unterrohr und Sitzrohr bilden mit Sitz- und Kettenstreben zwei Dreiecke. Rohre aus Aluminium, verschweißt.', lp(OR_H, OR_V, .55), [190, 790], 'center', [seg(OR_H, OR_V, 26), seg(BB, UR_V, 30), seg(BB, ST_O, 24), seg(HA, SS_O, 16), seg(HA, BB, 16)]),
  steuer: T('Steuerrohr mit Steuersatz', 'Im Steuerrohr sitzen oben und unten Kugellager (Steuersatz). In ihnen dreht sich der Gabelschaft – so kannst du lenken.', lenk(70), [700, 790], 'left', [seg(lenk(-10), HT_U, 36)]),
  gabel: T('Gabel', 'Hält das Vorderrad. Die Gabel ist im Steuerrohr drehbar gelagert und unten nach vorn gebogen (Vorlauf 45 mm): Das Rad läuft dadurch stabil geradeaus.', GABEL[7], [1060, 330], 'left', [seg(GABEL[0], GABEL[6], 22), seg(GABEL[6], VA, 22)]),
  lenker: T('Lenker und Vorbau', 'Mit dem Lenker drehst du Gabel und Vorderrad. Der Vorbau klemmt den Lenker am Gabelschaft fest. Die Griffe sind nach hinten gebogen – so bleibt das Handgelenk gerade.', GRIFF[2], [-80, 880], 'center', [seg(KLEMME, GRIFF[2], 30), seg(VORBAU[0], VORBAU[1], 26)]),
  hebel: T('Brems- und Schalthebel', 'Der Bremshebel ist ein Hebel: Die Handkraft wird verstärkt und über das Bremsseil zur Bremse geleitet. In Deutschland üblich: links Vorderradbremse, rechts Hinterradbremse. Darunter der Schalthebel.', [GRIFF[1][0] + 60, GRIFF[1][1] + 4], [700, 880], 'center', [seg([GRIFF[1][0], GRIFF[1][1]], [GRIFF[1][0] + 92, GRIFF[1][1]], 26)]),
  klingel: T('Klingel', 'Pflicht nach StVZO: eine „helltönende Glocke“. Andere Signale wie Hupe oder Sirene sind verboten.', KLINGEL, [330, 880], 'center', [krs(KLINGEL, 34)]),
  frontref: T('Frontreflektor (weiß)', 'Weißer Rückstrahler nach vorn. Er leuchtet hell auf, wenn ein Scheinwerfer ihn anstrahlt – auch wenn das eigene Licht aus ist.', FRONTREF, [1060, 700], 'left', [krs(FRONTREF, 34)]),
  sattel: T('Sattel und Sattelstütze', 'Die Sattelstütze steckt im Sitzrohr und wird mit der Sattelklemme festgezogen. Richtige Höhe: Mit der Ferse auf dem Pedal unten ist das Bein gestreckt.', [SATTEL[0] - 30, SATTEL[1] + 55], [-330, 880], 'center', [seg([SATTEL[0] - 150, SATTEL[1] + 40], [SATTEL[0] + 150, SATTEL[1] + 30], 30), seg(ST_O, SATTEL, 20)]),
  reifen: T('Reifen 28″ (40-622)', 'Mantel mit Profil, innen ein Schlauch mit Luft (Ventil an der Felge). 40-622 heißt: 40 mm breit, 622 mm Felgendurchmesser. Außen ≈ 70 cm, ein Umlauf ≈ 2,20 m. Der weiße Reflexstreifen macht das Rad von der Seite sichtbar.', auf(HA, 205 * GRAD, 340), [-880, 120], 'right', [{ ring: [HA, 312, 356] }, { ring: [VA, 312, 356] }]),
  felge: T('Felge', 'Ring aus Aluminium, auf dem der Reifen sitzt. Bei der Felgenbremse drücken die Bremsbeläge seitlich auf die Felgenflanken.', auf(HA, 232 * GRAD, 302), [-880, -40], 'right', [{ ring: [HA, 290, 313] }, { ring: [VA, 290, 313] }]),
  speichen: T('Speichen (36 je Rad)', 'Dünne, gespannte Stahldrähte zwischen Nabe und Felge. Sie laufen schräg (tangential) und kreuzen sich dreimal. So übertragen sie die Kraft beim Antreiben und Bremsen. Die Nabe „hängt“ an den oberen Speichen.', auf(VA, -35 * GRAD, 190), [1060, -40], 'left', [{ ring: [HA, 45, 290] }, { ring: [VA, 45, 290] }]),
  nabe: T('Hinterradnabe mit Freilauf', 'In der Mitte des Rads: Achse mit Kugellagern. Der Freilauf lässt das Rad weiterrollen, auch wenn du nicht trittst.', [HA[0] - 10, HA[1] - 12], [-880, 300], 'right', [krs(HA, 28)]),
  dynamo: T('Nabendynamo', 'Ein kleiner Generator in der Vorderradnabe: Ein Magnetring dreht sich mit dem Rad um eine feste Spule. Er liefert etwa 6 V und 3 W für Scheinwerfer und Rücklicht.', [VA[0] + 22, VA[1] - 20], [1060, 120], 'left', [krs(VA, 44)]),
  kettenblatt: T('Kettenblätter (48 / 38 / 28 Zähne)', 'Drei Zahnräder an der Tretkurbel. Je größer das Kettenblatt, desto weiter kommst du mit einer Kurbelumdrehung – desto schwerer ist aber das Treten.', auf(BB, -60 * GRAD, rP(48)), [130, -400], 'center', [{ ring: [BB, 40, 104] }]),
  kurbel: T('Tretkurbel und Pedale', 'Die Kurbel (172,5 mm lang) ist ein Hebel: Der Fuß drückt auf das Pedal, die Kurbel dreht das Kettenblatt. Gelbe Pedalrückstrahler vorn und hinten sind Pflicht.', null, [440, -400], 'center', []),
  kette: T('Kette', 'Rollenkette aus Innen- und Außengliedern, Teilung ½ Zoll (12,7 mm). Sie überträgt die Kraft vom Kettenblatt auf das Ritzel. Sie braucht regelmäßig Öl.', null, [-200, -400], 'center', []),
  ritzel: T('Ritzelpaket (Kassette 11–34)', 'Neun Ritzel am Hinterrad mit 11 bis 34 Zähnen. Großes Ritzel: leichtes Treten am Berg, kleines Ritzel: schnelle Fahrt.', [HA[0] - 30, HA[1] + 50], [-880, 470], 'right', [krs(HA, 74)]),
  schaltwerk: T('Schaltwerk', 'Führt die Kette über zwei Röllchen auf ein anderes Ritzel. Die Feder im Käfig hält die Kette in jedem Gang gespannt.', null, [-520, -400], 'center', []),
  umwerfer: T('Umwerfer', 'Schiebt die Kette seitlich auf ein anderes Kettenblatt.', sitz(150), [70, 330], 'center', [krs(lp(sitz(150), auf(BB, 120 * GRAD, rP(48) + 18), .5), 42)]),
  bremse_v: T('Felgenbremse vorn (V-Brake)', 'Zwei Bremsarme drücken die Gummibeläge von beiden Seiten an die Felge. Die Reibung bremst das Rad. Pflicht: zwei voneinander unabhängige Bremsen.', null, [1060, 520], 'left', []),
  bremse_h: T('Felgenbremse hinten (V-Brake)', 'Zweite, unabhängige Bremse am Hinterrad. Sie wird mit dem rechten Bremshebel betätigt.', null, [-640, 640], 'center', []),
  scheinwerfer: T('Scheinwerfer', 'Weißes Licht nach vorn. Er wird vom Nabendynamo gespeist und leuchtet nach dem Anhalten noch einige Minuten (Standlicht). Akku- oder Batterieleuchten sind auch erlaubt.', [LAMPE[0] + 30, LAMPE[1]], [1060, 610], 'left', [krs(LAMPE, 50)]),
  ruecklicht: T('Rücklicht und Rückstrahler', 'Rote Schlussleuchte und darunter ein großer roter Rückstrahler (Kennzeichen „Z“). Beides ist Pflicht und sitzt hier am Gepäckträger.', [RUECK[0] - 30, RUECK[1]], [-880, 640], 'right', [krs(RUECK, 40), krs(RSTR, 36)]),
  schutzblech: T('Schutzblech', 'Hält Spritzwasser und Schmutz von Fahrer und Rad fern.', auf(HA, 140 * GRAD, 380), [-880, 380], 'right', [{ ring: [HA, 366, 394, 6 * GRAD, 168 * GRAD] }, { ring: [VA, 366, 394, 30 * GRAD, 212 * GRAD] }]),
  gepaeck: T('Gepäckträger', 'Trägt Taschen, meist bis 25 kg. Hier sind auch Rücklicht und Rückstrahler befestigt.', [-520, 470], [-880, 560], 'right', [seg([-790, 478], [-292, 478], 20), seg([HA[0] - 6, HA[1] - 16], [-770, 466], 14), seg([HA[0] - 6, HA[1] - 16], [-600, 466], 14)]) };
const TEIL_IDS = Object.keys(TEILE);
// Schilder: kurzer Name, Lage (mm), Ausrichtung – links/rechts als Spalten, oben/unten als Reihen
const SCHILD = { rahmen: ['Rahmen', [150, 800], 'center'], steuer: ['Steuersatz', [1010, 800], 'left'], gabel: ['Gabel', [1010, 330], 'left'], lenker: ['Lenker', [300, 905], 'center'],
  hebel: ['Brems- und Schalthebel', [760, 905], 'center'], klingel: ['Klingel', [540, 840], 'center'], frontref: ['Frontreflektor', [1010, 700], 'left'], sattel: ['Sattel', [-170, 865], 'center'],
  reifen: ['Reifen 28″', [-830, 100], 'right'], felge: ['Felge', [-830, -60], 'right'], speichen: ['Speichen', [1010, -60], 'left'], nabe: ['Hinterradnabe', [-830, 250], 'right'], dynamo: ['Nabendynamo', [1010, 130], 'left'],
  kettenblatt: ['Kettenblätter', [70, -440], 'center'], kurbel: ['Kurbel und Pedal', [340, -380], 'center'], kette: ['Kette', [-170, -380], 'center'], ritzel: ['Ritzelpaket', [-640, -380], 'center'],
  schaltwerk: ['Schaltwerk', [-400, -440], 'center'], umwerfer: ['Umwerfer', [70, 330], 'center'], bremse_v: ['Bremse vorn', [1010, 500], 'left'], bremse_h: ['Bremse hinten', [-420, 600], 'center'],
  scheinwerfer: ['Scheinwerfer', [1010, 600], 'left'], ruecklicht: ['Rücklicht, Rückstrahler', [-830, 690], 'right'], schutzblech: ['Schutzblech', [-830, 400], 'right'], gepaeck: ['Gepäckträger', [-830, 560], 'right'] };
// dynamische Anker (hängen vom Gang und der Kurbelstellung ab)
const anker = (id, G) => { const t = TEILE[id];
  if (id === 'kurbel') return G.P1; if (id === 'kette') return G.A.w.bei(G.A.w.S[3].s0 + G.A.w.S[3].l * .45);
  if (id === 'schaltwerk') return G.A.Lq; if (id === 'bremse_v') return G.scheibe ? auf(VA, 118 * GRAD, 72) : auf(BREMSE_V.boss, BREMSE_V.w, 70);
  if (id === 'bremse_h') return G.scheibe ? auf(HA, 48 * GRAD, 72) : auf(BREMSE_H.boss, BREMSE_H.w, 70); return t.a; };
const treffer = (id, G) => { const t = TEILE[id];
  if (id === 'kurbel') return [seg(BB, G.P1, 24), krs(G.P1, 56), krs(G.P2, 56)]; if (id === 'kette') { const S = []; for (let k = 0; k < 40; k++) S.push(krs(G.A.w.bei(k * G.A.w.L / 40), 14)); return S; }
  if (id === 'schaltwerk') return [seg(G.A.U, G.A.Lq, 30), krs([HA[0] + 4, HA[1] - 30], 22)];
  if (id === 'bremse_v' || id === 'bremse_h') return [krs(anker(id, G), 62)]; return t.hit; };
const imTeil = (q, p) => { if (q.ring) { const [m, r0, r1, a0, a1] = q.ring, d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < r0 || d > r1) return false; if (a0 == null) return true; let a = Math.atan2(p[1] - m[1], p[0] - m[0]); if (a < 0) a += TAU; return a >= a0 && a <= a1; }
  const dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], l = dx * dx + dy * dy, t = l ? L.clamp(((p[0] - q.a[0]) * dx + (p[1] - q.a[1]) * dy) / l, 0, 1) : 0; return Math.hypot(p[0] - q.a[0] - t * dx, p[1] - q.a[1] - t * dy) <= q.r; };

// ---------- Mängel für die Prüfaufgabe (StVZO) ----------
const MAENGEL = { klingel: ['Klingel fehlt', '§ 64a StVZO: helltönende Glocke'], scheinwerfer: ['Scheinwerfer fehlt', '§ 67: weißes Licht nach vorn'], frontreflektor: ['weißer Frontreflektor fehlt', '§ 67: Rückstrahler weiß nach vorn'],
  ruecklicht: ['Rücklicht fehlt', '§ 67: rote Schlussleuchte'], rueckstrahler: ['roter Rückstrahler fehlt', '§ 67: roter Großflächen-Rückstrahler (Z)'], pedal: ['Pedalrückstrahler fehlen', '§ 67: gelbe Rückstrahler an den Pedalen'],
  seite: ['seitliche Reflektoren fehlen', '§ 67: Reflexstreifen an Reifen oder je Rad 2 Speichenrückstrahler'], bremse_v: ['Vorderradbremse fehlt', '§ 65: zwei voneinander unabhängige Bremsen'], bremse_h: ['Hinterradbremse fehlt', '§ 65: zwei voneinander unabhängige Bremsen'] };
const mangelTreffer = (id, G) => { if (id === 'pedal') return [krs(G.P1, 70), krs(G.P2, 70)]; if (id === 'seite') return [{ ring: [HA, 300, 360] }, { ring: [VA, 300, 360] }];
  if (id === 'bremse_v' || id === 'bremse_h') return [krs(anker(id, G), 85)]; if (id === 'rueckstrahler') return [krs(RSTR, 46)]; if (id === 'ruecklicht') return [krs(RUECK, 46)];
  return treffer(id === 'frontreflektor' ? 'frontref' : id, G); };
const mangelAnker = (id, G) => id === 'pedal' ? G.P1 : id === 'seite' ? auf(VA, -40 * GRAD, 333) : id === 'rueckstrahler' ? RSTR : id === 'ruecklicht' ? RUECK : anker(id === 'frontreflektor' ? 'frontref' : id, G);

// ---------- Nabendynamo und Licht (Modell) ----------
const strom = v => .5 * v / Math.sqrt(v * v + 25), spannung = v => Math.min(7, strom(v) * 12), frequenz = v => 14 * (v / 3.6) / (UMFANG / 1000);

L.versuch({ id: 'fahrrad', fach: 'technik', bereich: 'Getriebe & Mechanik', icon: '🚲', titel: 'Fahrrad: Technik im Alltag', jg: '5–8',
  stichworte: 'Fahrrad Rad Trekkingrad Rahmen Diamantrahmen Laufrad Speichen Felge Reifen Nabe Kette Kettenblatt Ritzel Kassette Schaltung Kettenschaltung Schaltwerk Umwerfer Gang Übersetzung Entfaltung Kurbel Pedal Bremse Felgenbremse V-Brake Scheibenbremse Bremshebel Hebel Dynamo Nabendynamo Licht Beleuchtung Scheinwerfer Rücklicht Reflektor Rückstrahler Klingel StVZO verkehrssicher Verkehrssicherheit Fahrradprüfung',
  kurz: 'Ein echtes Trekkingrad (28″) in der Seitenansicht: Bauteile antippen, Gänge schalten und messen, wie weit das Rad mit einer Kurbelumdrehung fährt, die Bremse als Hebel untersuchen, Nabendynamo und Licht erkunden und in der Fahrradprüfung die Mängel nach StVZO finden.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'bau', wahl = null, beschr = true, bremse = 'felge', zK = 48, zR = 11, th = 0, laeuft = false, ziel = 0, treten = false, kadenz = 60, fahrt = 0;
    let fH = 60, fPos = 75, tempo = 18, lichtAn = true, phDyn = 0, zeit = 0, standT = 0, weggefahren = 0;
    const gesehen = new Set(), gaenge = new Map(); let bremsGetestet = new Set(), tempoGetestet = new Set();
    let fehler = new Set(), gefunden = new Set(), danebenN = 0, loesung = false, pruefFertig = false;
    let tipp = [], geo = null;
    const neueMaengel = () => { const z = L.zufall(Math.floor(Math.random() * 1e6)), ids = Object.keys(MAENGEL).map(id => [z(), id]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const aus = [];
      for (const id of ids) { if (aus.length >= 5) break; if ((id === 'bremse_v' && aus.includes('bremse_h')) || (id === 'bremse_h' && aus.includes('bremse_v'))) continue; aus.push(id); }
      fehler = new Set(aus); gefunden = new Set(); danebenN = 0; loesung = false; };
    neueMaengel();
    // Zwischenspeicher für das stehende Rad (Aufbau, Prüfung)
    let bild = null, bildKey = '';
    const bildVon = (key, W, H, mal) => { const d = devicePixelRatio || 1, k = key + '|' + Math.round(W) + 'x' + Math.round(H) + '|' + d + '|' + L.dunkel(); if (k === bildKey && bild) return bild;
      bild = document.createElement('canvas'); bild.width = Math.max(1, Math.round(W * d)); bild.height = Math.max(1, Math.round(H * d)); const k2 = bild.getContext('2d'); k2.scale(d, d); mal(k2); bildKey = k; return bild; };
    const massGross = (W, H) => { const s = Math.min((W - 260) / 1900, (H - 80) / 1400), ox = W / 2 - 96 * s, oy = H - 26 - 465 * s; return { s, ox, oy, P: p => [ox + p[0] * s, oy - p[1] * s], mm: (x, y) => [(x - ox) / s, (oy - y) / s] }; };
    const radMalen = (k, S, Z) => { k.save(); k.translate(S.ox, S.oy); k.scale(S.s, -S.s); const G = fahrrad(k, Object.assign({ px: 1 / S.s }, Z)); k.restore(); return G; };
    const bodenSchatten = (k, S) => { const y = S.P([0, BODEN])[1]; for (const [x, b] of [[HA[0], 330], [VA[0], 330], [95, 620]]) { const p = S.P([x, BODEN]); M.schatten(k, p[0], y + 2, b * S.s * 2, 12 * S.s * 3, .3); } };

    // ---------- Ansicht 1: Aufbau ----------
    const zeichneBau = (W, H, k, pruef) => { const S = massGross(W, H), sch = bremse === 'scheibe';
      const Z = { th: .5, zK, zR, bremse, fehlt: pruef ? fehler : new Set() };
      c.drawImage(bildVon([pruef ? 'p' : 'b', zK, zR, bremse, [...Z.fehlt].join(',')].join('|'), W, H, kk => { M.schemaFlaeche(kk, W, H, { ton: 'tec' }); bodenSchatten(kk, S); const G = radMalen(kk, S, Z); geo = Object.assign({ A: antrieb(zK, zR), scheibe: sch }, G); }), 0, 0, W, H);
      if (!geo) { const G = { P1: auf(BB, -.5 - 22 * GRAD, KURBEL), P2: auf(BB, -.5 - 22 * GRAD + Math.PI, KURBEL) }; geo = Object.assign({ A: antrieb(zK, zR), scheibe: sch }, G); }
      geo.A = antrieb(zK, zR); geo.scheibe = sch; geo.P1 = auf(BB, -.5 - 22 * GRAD, KURBEL); geo.P2 = auf(BB, -.5 - 22 * GRAD + Math.PI, KURBEL);
      const glanz = qs => { c.save(); c.fillStyle = M.alpha(M.fach(), .22); c.strokeStyle = M.fach(); c.lineWidth = 2; c.setLineDash([6, 4]);
        for (const q of qs) { c.beginPath(); if (q.ring) { const [m, r0, r1, a0, a1] = q.ring, p = S.P(m); c.arc(p[0], p[1], r1 * S.s, -(a1 == null ? TAU : a1), -(a0 || 0)); c.arc(p[0], p[1], r0 * S.s, -(a0 || 0), -(a1 == null ? TAU : a1), true); c.closePath(); c.fill('evenodd'); }
          else { const a = S.P(q.a), b = S.P(q.b); c.lineCap = 'round'; c.strokeStyle = M.alpha(M.fach(), .35); c.lineWidth = 2 * q.r * S.s; c.moveTo(a[0], a[1]); c.lineTo(b[0] + .01, b[1]); c.stroke(); } } c.restore(); };
      tipp = [];
      if (!pruef) { if (wahl) glanz(treffer(wahl, geo));
        if (beschr) for (const id of TEIL_IDS) { if (sch && (id === 'bremse_v' || id === 'bremse_h')) { /* Text passt sich an */ } const sd = SCHILD[id], a = S.P(anker(id, geo)), l = S.P(sd[1]);
          const b = M.beschriftung(c, sd[0], a[0], a[1], l[0], l[1], { leicht: true, al: sd[2], aktiv: wahl === id, k }); tipp.push([id, b]); }
        M.status(c, wahl ? (bremse === 'scheibe' && /^bremse/.test(wahl) ? (wahl === 'bremse_v' ? 'Scheibenbremse vorn' : 'Scheibenbremse hinten') : TEILE[wahl].name) : 'Trekkingrad 28″ von der Antriebsseite', wahl ? '' : 'Tippe auf ein Bauteil oder ein Schild.', { k });
        if (wahl) { const t = TEILE[wahl], txt = bremse === 'scheibe' && /^bremse/.test(wahl) ? 'Eine Stahlscheibe (Ø 160 mm) an der Nabe, der Bremssattel drückt die Beläge von beiden Seiten an die Scheibe. Die Kraft wird mit Bremsflüssigkeit (hydraulisch) übertragen. Bremst auch bei Nässe gut. Pflicht: zwei unabhängige Bremsen.' : t.text;
          M.karte(c, 14, 50 * k, Math.min(430 * k, W * .35), null, { titel: 'Aufgabe', text: txt, k, ueberBild: true }); } }
      else zeichnePruefOben(W, H, k, S); };
    // ---------- Prüfaufgabe ----------
    const zeichnePruefOben = (W, H, k, S) => { const alle = fehler.size, n = gefunden.size; pruefFertig = n === alle;
      for (const id of fehler) { const zeig = gefunden.has(id) || loesung; if (!zeig) continue; const p = S.P(mangelAnker(id, geo)), ok = gefunden.has(id), f = ok ? M.farbe('gut') : M.farbe('warn');
        c.save(); c.strokeStyle = f; c.lineWidth = 3; c.setLineDash([7, 4]); c.beginPath(); c.arc(p[0], p[1], 44 * S.s + 10, 0, TAU); c.stroke(); c.restore();
        M.schild(c, (ok ? '✓ ' : '✗ ') + MAENGEL[id][0], p[0], p[1] - 44 * S.s - 26 * k, { al: 'center', farbe: f, k }); }
      M.status(c, `Fahrradprüfung: ${n} von ${alle} Mängeln gefunden` + (danebenN ? ` · ${danebenN}× daneben` : ''), pruefFertig ? 'Alle gefunden – vergleiche mit der StVZO-Liste in der Auswertung.' : 'Tippe auf die Stelle, an der etwas fehlt oder nicht verkehrssicher ist.', { k, farbe: pruefFertig ? 'gut' : undefined }); };

    // ---------- Ansicht 2: Antrieb und Schaltung ----------
    const zeichneAntrieb = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'tec' });
      const bx = 14, by = 52 * k, bw = W - 28, bh = Math.min(H * .46, bw * .27), sb = bw / 12600, ox0 = bx + 1100 * sb, gy = by + bh - 26 * k;
      M.bildfeld(c, bx, by, bw, bh, () => { M.landschaft(c, bw, bh, { x: bx, y: by, horizont: .7, boden: 'wiese' });
        const sy = by + bh * .74; c.fillStyle = L.dunkel() ? '#2a2d31' : '#4b5058'; c.fillRect(bx, sy, bw, bh - (sy - by)); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 400; i++) { const z = (i * 7919) % 997 / 997, z2 = (i * 104729) % 991 / 991; c.fillRect(bx + z * bw, sy + z2 * (bh - (sy - by)), 2, 1.5); }
        c.fillStyle = 'rgba(240,240,230,.75)'; c.fillRect(bx, sy + 4 * k, bw, 3 * k);
        for (let m = 0; m <= 11; m++) { const x = ox0 + m * 1000 * sb; c.fillStyle = M.hd('#f8fafc', '#e2e8f0'); c.fillRect(x - 1, sy + 4 * k, 2, (m % 5 ? 10 : 16) * k); M.text(c, m + ' m', x, by + bh - 8 * k, { stufe: 'achse', al: 'center', farbe: '#e2e8f0', k }); }
        const Sb = { s: sb, ox: ox0 + fahrt * sb - 95 * sb, oy: sy + 4 * k - (-BODEN) * sb }; Sb.P = p => [Sb.ox + p[0] * sb, Sb.oy - p[1] * sb];
        M.schatten(c, Sb.ox + 95 * sb, sy + 6 * k, 1900 * sb, 10, .35);
        radMalen(c, Sb, { th, zK, zR, bremse: 'felge' });
        if (ziel > 0 || weggefahren) { const x0 = ox0, x1 = ox0 + fahrt * sb, y = by + 40 * k; c.strokeStyle = M.fach(); c.fillStyle = M.fach(); c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
          c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); M.schild(c, zk(fahrt / 1000, 2) + ' m', (x0 + x1) / 2, y, { al: 'center', k }); } }, { titel: 'Fahrt auf der Straße', k });
      // Messwerte jetzt
      const ur = th / TAU, rr = th / TAU * zK / zR;
      M.status(c, `Kettenblatt ${zK} Zähne · Ritzel ${zR} Zähne`, laeuft ? 'Das Rad fährt …' : 'Starte „1 Kurbelumdrehung“ und beobachte Hinterrad und Weg.', { k });
      const ky = by + bh + 14 * k, kh = H - ky - 14, kw = (W - 42) / 2;
      const K1 = M.karte(c, 14, ky, kw, kh, { titel: 'Messwerte', k });
      let y = K1.iy + 4 * k; const zeile = (a, b, st) => { M.text(c, a, K1.ix, y, { stufe: 'text', k }); M.text(c, b, K1.ix + K1.ib, y, { stufe: st || 'titel', al: 'right', k }); y += 26 * k; };
      zeile('Kurbelumdrehungen', zk(ur, 2)); zeile('Umdrehungen des Hinterrads', zk(rr, 2)); zeile('gefahrener Weg', zk(fahrt / 1000, 2) + ' m');
      y += 4 * k; c.strokeStyle = M.farbe('line'); c.beginPath(); c.moveTo(K1.ix, y - 14 * k); c.lineTo(K1.ix + K1.ib, y - 14 * k); c.stroke();
      M.text(c, 'Gemessene Gänge (1 Kurbelumdrehung):', K1.ix, y, { stufe: 'erklaerung', k }); y += 22 * k;
      const liste = [...gaenge.values()].slice(-Math.max(1, Math.floor((K1.y + kh - y - 8) / (21 * k))));
      for (const g of liste) { M.text(c, `${g.zK} / ${g.zR}`, K1.ix, y, { stufe: 'text', k }); M.text(c, zk(g.rr, 2) + ' Radumdr.', K1.ix + K1.ib * .42, y, { stufe: 'text', al: 'right', k }); M.text(c, zk(g.weg, 2) + ' m', K1.ix + K1.ib, y, { stufe: 'text', al: 'right', k }); y += 21 * k; }
      zeichneDraufsicht(14 + kw + 14, ky, kw, kh, k); };
    // Draufsicht auf Kettenblätter und Ritzelpaket (Kettenlinie), Breite 3-fach gestreckt
    const LAGE_K = { 28: 40.5, 38: 47.5, 48: 54.5 }, lageR = z => 27.6 + (8 - RZ.indexOf(z)) * 4.34;
    const zeichneDraufsicht = (x, y, w, hh, k) => { M.bildfeld(c, x, y, w, hh, () => { M.schemaFlaeche(c, w, hh, { x, y, raster: true });
        const sx = (w - 40) / 700, sq = Math.min(sx * 3, (hh - 70 * k) / 150), X = mm => x + 20 + (mm + 560) * sx, Y = q => y + 40 * k + (q + 66) * sq;
        // Reifen und Kettenstreben, Achse
        c.fillStyle = '#1b1d20'; L.rr(c, X(HA[0] - 351), Y(-20), 702 * sx, 40 * sq, 20 * sq); c.fill(); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(X(HA[0] - 340), Y(-14), 680 * sx, 4 * sq);
        c.strokeStyle = '#2d6a8e'; c.lineCap = 'round'; c.lineWidth = 16 * sq; c.beginPath(); c.moveTo(X(HA[0]), Y(67)); c.lineTo(X(-30), Y(36)); c.stroke(); c.strokeStyle = '#7fb6d1'; c.lineWidth = 4 * sq; c.stroke(); c.lineCap = 'butt';
        c.fillStyle = '#9aa3ad'; c.fillRect(X(HA[0]) - 3, Y(-72), 6, 144 * sq); c.fillStyle = metallVerlauf(c, 0, Y(-34), 0, Y(34), LACK); c.fillRect(X(-21), Y(-34), 42 * sx, 68 * sq); c.fillStyle = '#9aa3ad'; c.fillRect(X(-8), Y(-70), 16 * sx, 140 * sq);
        for (const z of RZ) { const r = rP(z) + 4, q = lageR(z), akt = z === zR; c.fillStyle = metallVerlauf(c, 0, Y(q) - 3, 0, Y(q) + 3, akt ? ALU : STAHLD); c.fillRect(X(HA[0] - r), Y(q) - 1.6 * sq, 2 * r * sx, 3.2 * sq); }
        for (const z of KB) { const r = rP(z) + 4, q = LAGE_K[z], akt = z === zK; c.fillStyle = metallVerlauf(c, 0, Y(q) - 3, 0, Y(q) + 3, akt ? ALU : STAHLD); c.fillRect(X(-r), Y(q) - 2 * sq, 2 * r * sx, 4 * sq); }
        const a = [X(HA[0]), Y(lageR(zR))], b = [X(0), Y(LAGE_K[zK])]; c.strokeStyle = '#0b0d10'; c.lineWidth = 8 * sq; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = '#9aa3ad'; c.lineWidth = 5 * sq; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]);
        const wi = Math.atan((LAGE_K[zK] - lageR(zR)) / 444.5) / GRAD, schief = Math.abs(wi) > 2.6;
        M.text(c, 'Tretlager', X(0), Y(-76), { stufe: 'achse', al: 'center', k }); M.text(c, 'Hinterachse', X(HA[0]) + 10, Y(-50), { stufe: 'achse', al: 'left', k });
        M.text(c, `Kette ${schief ? 'läuft schräg' : 'läuft gerade'}: ${zk(Math.abs(wi), 1)}°`, x + 14, y + hh - 30 * k, { stufe: 'status', k, farbe: schief ? 'warn' : undefined });
        M.text(c, 'Blick von oben, Breite 3-fach gestreckt', x + 14, y + hh - 12 * k, { stufe: 'achse', k }); }, { titel: 'Kettenlinie von oben', k }); };

    // ---------- Ansicht 3: Bremse als Hebel ----------
    const A_SEIL = 30, B_SEIL = 100, B_BELAG = 35;
    const zeichneBremse = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'tec', raster: true }); const fS = fH * fPos / A_SEIL, fB = fS * B_SEIL / B_BELAG, an = L.clamp(fH / 150, 0, 1);
      M.status(c, `Handkraft ${zk(fH, 0)} N · Seilkraft ${zk(fS, 0)} N · Kraft je Bremsbelag ${zk(fB, 0)} N`, 'Verschiebe die Finger auf dem Hebel und ändere die Handkraft.', { k });
      const y0 = 56 * k, w1 = (W - 42) * .52, w2 = W - 42 - w1, hh = H - y0 - 14, fZ = M.hd(M.KRAFT.zug, '#60a5fa'), fR = M.hd('#b91c1c', '#f87171'), fG = M.hd('#15803d', '#4ade80');
      // Bremshebel von oben
      M.bildfeld(c, 14, y0, w1, hh, () => { const s = Math.min(w1 / 205, hh / 200), ox = 14 + w1 * .17, oy = y0 + hh * .58, P = (x, y) => [ox + x * s, oy - y * s], wl = -an * 9 * GRAD;
        M.schemaFlaeche(c, w1, hh, { x: 14, y: y0 });
        // Lenkerrohr und Griff (Draufsicht, vorn = oben)
        c.fillStyle = metallVerlauf(c, 0, P(0, 11)[1], 0, P(0, -11)[1], ALU); c.fillRect(P(-90, 0)[0], P(0, 11)[1], 120 * s, 22 * s);
        c.fillStyle = metallVerlauf(c, 0, P(0, 16)[1], 0, P(0, -16)[1], ['#6b7078', '#3a3e45', '#24272c', '#101214']); L.rr(c, P(34, 0)[0], P(0, 16)[1], 130 * s, 32 * s, 10 * s); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 16; i++) { const x = P(34 + i * 8, 0)[0]; c.moveTo(x, P(0, 15)[1]); c.lineTo(x, P(0, -15)[1]); } c.stroke();
        // Hebelhalter mit Drehpunkt
        const D = [0, 34]; c.fillStyle = metallVerlauf(c, P(-26, 0)[0], P(0, 40)[1], P(20, 0)[0], P(0, -14)[1], SCHWARZ); L.rr(c, P(-26, 0)[0], P(0, 44)[1], 44 * s, 58 * s, 8 * s); c.fill();
        // Hebel (dreht um D)
        c.save(); c.translate(...P(D[0], D[1])); c.rotate(-wl); c.beginPath(); c.moveTo(-6 * s, -8 * s); c.lineTo(20 * s, -14 * s); c.quadraticCurveTo(70 * s, -20 * s, 112 * s, -12 * s); c.quadraticCurveTo(122 * s, -9 * s, 120 * s, -2 * s); c.quadraticCurveTo(70 * s, -6 * s, 20 * s, 2 * s); c.lineTo(-6 * s, 8 * s); c.closePath();
        c.fillStyle = metallVerlauf(c, 0, -20 * s, 0, 8 * s, ALU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
        // Seilnippel bei 30 mm (Seil zieht nach vorn zum Halter)
        c.fillStyle = '#d6a935'; c.beginPath(); c.arc(A_SEIL * s * .98, -5 * s, 4.5 * s, 0, TAU); c.fill(); c.strokeStyle = '#5a410b'; c.stroke(); c.restore();
        scheibe(c, P(D[0], D[1]), 6 * s, ['#f1f4f7', '#9aa3ad', '#4b535c'], 1);
        const dreh = (x, y) => { const dx = x - D[0], dy = y - D[1]; return P(D[0] + dx * Math.cos(wl) - dy * Math.sin(wl), D[1] + dx * Math.sin(wl) + dy * Math.cos(wl)); };
        const pf = dreh(fPos, 34 - 8), ps = dreh(A_SEIL, 34 - 5);
        // Seil im Halter
        c.strokeStyle = '#08090b'; c.lineWidth = 5; c.beginPath(); c.moveTo(ps[0], ps[1]); c.lineTo(P(-40, 60)[0], P(-40, 60)[1]); c.quadraticCurveTo(P(-80, 70)[0], P(-80, 70)[1], P(-100, 110)[0], P(-100, 110)[1]); c.stroke();
        // Kräfte und Hebelarme
        const pfeil = (p, dx, dy, f, l, txt, al) => { const e = [p[0] + dx * l, p[1] + dy * l]; c.strokeStyle = f; c.fillStyle = f; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(e[0], e[1]); c.stroke(); const w = Math.atan2(dy, dx); c.beginPath(); c.moveTo(e[0] + Math.cos(w) * 12, e[1] + Math.sin(w) * 12); c.lineTo(e[0] + Math.cos(w + 2.5) * 12, e[1] + Math.sin(w + 2.5) * 12); c.lineTo(e[0] + Math.cos(w - 2.5) * 12, e[1] + Math.sin(w - 2.5) * 12); c.closePath(); c.fill(); M.schild(c, txt, e[0] + (al === 'left' ? 12 : al === 'right' ? -12 : 0), e[1] + (dy > 0 ? 22 : -22), { al, farbe: f, k }); };
        pfeil([pf[0], pf[1] - 34 * s], 0, 1, fZ, 20 + fH * .45, `F Hand = ${zk(fH, 0)} N`, 'center');
        pfeil([ps[0], ps[1]], 0, -1, fR, 18 + fS * .07, `F Seil = ${zk(fS, 0)} N`, 'center');
        c.strokeStyle = M.farbe('text'); c.lineWidth = 1.5; const ym = P(0, -40)[1]; c.beginPath(); c.moveTo(P(D[0], 0)[0], ym); c.lineTo(pf[0], ym); c.moveTo(P(D[0], 0)[0], ym - 6); c.lineTo(P(D[0], 0)[0], ym + 6); c.moveTo(pf[0], ym - 6); c.lineTo(pf[0], ym + 6); c.stroke();
        M.text(c, `a₁ = ${fPos} mm (Finger)`, (P(D[0], 0)[0] + pf[0]) / 2, ym + 20 * k, { stufe: 'schild', al: 'center', halo: true, k });
        const ym2 = P(0, 70)[1]; c.strokeStyle = M.farbe('text'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(P(D[0], 0)[0], ym2); c.lineTo(ps[0], ym2); c.moveTo(P(D[0], 0)[0], ym2 - 6); c.lineTo(P(D[0], 0)[0], ym2 + 6); c.moveTo(ps[0], ym2 - 6); c.lineTo(ps[0], ym2 + 6); c.stroke();
        M.text(c, `a₂ = ${A_SEIL} mm (Seil)`, P(D[0], 0)[0] - 6, ym2 - 10 * k, { stufe: 'schild', al: 'left', halo: true, k });
        M.beschriftung(c, 'Drehpunkt', ...P(D[0], D[1]), P(-60, 100)[0], P(-60, 100)[1], { leicht: true, al: 'right', k });
        M.beschriftung(c, 'Griff', ...P(120, -10), P(150, -60)[0], P(150, -60)[1], { leicht: true, al: 'center', k });
        M.text(c, 'vorn ↑', 14 + w1 - 14, y0 + 44 * k, { stufe: 'achse', al: 'right', k }); }, { titel: 'Bremshebel am Lenker (von oben)', k });
      // V-Brake von vorn
      M.bildfeld(c, 28 + w1, y0, w2, hh, () => { const x0 = 28 + w1, s = Math.min(w2 / 230, hh / 300), cx = x0 + w2 / 2, by0 = y0 + hh * .78, P = (x, y) => [cx + x * s, by0 - y * s], spalt = 2.2 * (1 - an), wA = Math.atan2(spalt + 0, B_BELAG) * (1 - an) - an * .02;
        M.schemaFlaeche(c, w2, hh, { x: x0, y: y0 });
        // Speichen, Felge und Reifen im Querschnitt (Rad steht senkrecht, Bremse oben am Rad)
        // Schnitt durch Felge und Reifen an der Stelle der Bremse: Speichen laufen zur Nabe (unten), Hohlkammerfelge, Reifen mit Schlauch
        c.strokeStyle = '#c9d0d7'; c.lineWidth = 2; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(...P(d * 2, 36)); c.lineTo(...P(d * 30, -150)); } c.stroke();
        c.fillStyle = metallVerlauf(c, P(-11, 0)[0], 0, P(11, 0)[0], 0, ALU); poly(c, [P(-11, 34), P(-5, 32), P(5, 32), P(11, 34), P(11, 58), P(9, 60), P(7, 54), P(-7, 54), P(-9, 60), P(-11, 58)]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(0,0,0,.45)'; poly(c, [P(-8, 37), P(8, 37), P(8, 47), P(-8, 47)]); c.fill(); /* Hohlkammer */
        { const m = P(0, 76), g = c.createRadialGradient(m[0] - 6 * s, m[1] - 8 * s, 2, m[0], m[1], 22 * s); g.addColorStop(0, '#50555d'); g.addColorStop(1, '#0e0f11'); c.fillStyle = g; c.beginPath(); c.ellipse(m[0], m[1], 20 * s, 21 * s, 0, 0, TAU); c.ellipse(m[0], m[1] + 1.5 * s, 16 * s, 17 * s, 0, 0, TAU, true); c.fill('evenodd');
          c.fillStyle = '#34383e'; c.beginPath(); c.ellipse(m[0], m[1] + 1.5 * s, 15.5 * s, 16.5 * s, 0, 0, TAU); c.ellipse(m[0], m[1] + 1.5 * s, 14.5 * s, 15.5 * s, 0, 0, TAU, true); c.fill('evenodd'); }
        // Gabelbeine (außen), Sockel mit Bolzen nach innen
        for (const d of [-1, 1]) { rohr(c, P(d * 46, -60), P(d * 40, 200), 18 * s, 22 * s, LACK, 1); rohr(c, P(d * 40, 0), P(d * 24, 0), 9 * s, 9 * s, ALU, 1); }
        // Arme (drehen um den Sockel), Beläge an der Innenseite
        for (const d of [-1, 1]) { const Dp = P(d * 24, 0), w = d * -wA; c.save(); c.translate(...Dp); c.rotate(w);
          c.fillStyle = metallVerlauf(c, -10 * s, -B_SEIL * s, 10 * s, 0, ALU); poly(c, [[-6 * s, 8 * s], [6 * s, 8 * s], [5 * s, -(B_SEIL + 8) * s], [-5 * s, -(B_SEIL + 8) * s]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
          c.fillStyle = '#9aa3ad'; c.fillRect((d < 0 ? 5 : -8) * s, -(B_BELAG + 3) * s, 3 * s, 6 * s);
          c.fillStyle = '#1b1d20'; L.rr(c, (d < 0 ? 8 : -14) * s, -(B_BELAG + 11) * s, 6 * s, 22 * s, 1.5 * s); c.fill(); c.restore(); scheibe(c, Dp, 6 * s, ['#f1f4f7', '#9aa3ad', '#4b535c'], 1); }
        // Seil oben zwischen den Armen (Führungsrohr links)
        c.strokeStyle = '#08090b'; c.lineWidth = 3; c.beginPath(); c.moveTo(...P(-24, B_SEIL)); c.lineTo(...P(24, B_SEIL)); c.stroke(); c.strokeStyle = '#b8c0c8'; c.lineWidth = 5; c.beginPath(); c.moveTo(...P(-24, B_SEIL)); c.quadraticCurveTo(...P(-30, B_SEIL + 30), ...P(-14, B_SEIL + 60)); c.stroke();
        const pf = (p, d, f, l, txt, dy) => { c.strokeStyle = f; c.fillStyle = f; c.lineWidth = 4; const e = [p[0] + d * l, p[1]]; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(e[0], e[1]); c.stroke(); c.beginPath(); c.moveTo(e[0] + d * 11, e[1]); c.lineTo(e[0], e[1] - 7); c.lineTo(e[0], e[1] + 7); c.closePath(); c.fill(); if (txt) M.schild(c, txt, p[0] + d * l / 2, p[1] + dy, { al: 'center', farbe: f, k }); };
        pf([P(-24, B_SEIL)[0] - 40 - fS * .05, P(0, B_SEIL)[1]], 1, fR, 30 + fS * .05, `F Seil = ${zk(fS, 0)} N`, -24 * k); pf([P(24, B_SEIL)[0] + 40 + fS * .05, P(0, B_SEIL)[1]], -1, fR, 30 + fS * .05, '', 0);
        pf([P(-30, B_BELAG)[0] - 50 - fB * .03, P(0, B_BELAG)[1]], 1, fG, 30 + fB * .03, '', 0); pf([P(30, B_BELAG)[0] + 50 + fB * .03, P(0, B_BELAG)[1]], -1, fG, 30 + fB * .03, `F Belag = ${zk(fB, 0)} N`, 26 * k);
        c.strokeStyle = M.farbe('text'); c.lineWidth = 1.5; const xm = P(78, 0)[0]; c.beginPath(); c.moveTo(xm, P(0, 0)[1]); c.lineTo(xm, P(0, B_SEIL)[1]); c.moveTo(xm - 6, P(0, 0)[1]); c.lineTo(xm + 6, P(0, 0)[1]); c.moveTo(xm - 6, P(0, B_SEIL)[1]); c.lineTo(xm + 6, P(0, B_SEIL)[1]); c.moveTo(xm - 6, P(0, B_BELAG)[1]); c.lineTo(xm + 6, P(0, B_BELAG)[1]); c.stroke();
        M.text(c, `b₁ = ${B_SEIL} mm`, xm + 8, P(0, 70)[1], { stufe: 'schild', halo: true, k }); M.text(c, `b₂ = ${B_BELAG} mm`, xm + 8, P(0, 16)[1], { stufe: 'schild', halo: true, k });
        M.beschriftung(c, 'Drehpunkt (Sockel)', ...P(-24, 0), P(-70, -40)[0], P(-70, -40)[1], { leicht: true, al: 'center', k }); M.beschriftung(c, 'Felge', ...P(-9, 44), P(-80, 150)[0], P(-80, 150)[1], { leicht: true, al: 'center', k });
        M.beschriftung(c, 'Reifen', ...P(12, 84), P(70, 150)[0], P(70, 150)[1], { leicht: true, al: 'center', k }); }, { titel: 'Felgenbremse (V-Brake) von vorn, Rad im Schnitt', k }); };

    // ---------- Ansicht 4: Dynamo und Licht ----------
    const zeichneLicht = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'tec' }); const vv = tempo, I = lichtAn ? strom(vv) : 0, U = lichtAn ? spannung(vv) : (vv > 0 ? Math.min(30, 1.6 * vv) : 0), f = frequenz(vv), P = U * I, hell = lichtAn ? L.clamp(P / 3, 0, 1) : 0, stand = !lichtAn ? 0 : vv < .5 ? Math.max(0, 1 - standT / 240) : 0, rl = Math.max(hell, stand * .8);
      M.status(c, `v = ${zk(vv, 0)} km/h · Frequenz ${zk(f, 0)} Hz · Spannung ${zk(U, 1)} V${lichtAn ? ` · Leistung ${zk(P, 1)} W` : ' (Licht aus, ohne Last)'}`, vv < .5 && lichtAn ? `Das Rad steht – das Rücklicht leuchtet noch (Standlicht) ${Math.round(Math.max(0, 240 - standT))} s` : '', { k });
      const bx = 14, by = 52 * k, bw = W - 28, bh = (H - by - 28) * .56;
      M.bildfeld(c, bx, by, bw, bh, () => { M.landschaft(c, bw, bh, { x: bx, y: by, zeit: 'nacht', horizont: .62, boden: 'acker' });
        const sy = by + bh * .66; c.fillStyle = '#16181b'; c.fillRect(bx, sy, bw, bh); c.fillStyle = 'rgba(230,230,220,.55)'; for (let i = -1; i < 14; i++) { const x = bx + ((i * 160 - weggefahren * .12) % (bw + 160) + bw + 160) % (bw + 160) - 80; c.fillRect(x, sy + bh * .17, 70, 4); }
        const sb = bh * .62 / 1050, Sb = { s: sb, ox: bx + bw * .3, oy: sy + (bh - (sy - by)) * .2 + BODEN * sb * -1 }; Sb.oy = sy + 20 * k + BODEN * sb; Sb.P = p => [Sb.ox + p[0] * sb, Sb.oy - p[1] * sb];
        // Lichtkegel auf der Straße
        if (hell > .01) { const L0p = Sb.P([LAMPE[0] + 36, LAMPE[1]]), g = c.createRadialGradient(L0p[0], L0p[1], 4, L0p[0], L0p[1], bw * .6); g.addColorStop(0, `rgba(255,250,225,${.55 * hell})`); g.addColorStop(.5, `rgba(255,245,210,${.18 * hell})`); g.addColorStop(1, 'rgba(255,245,210,0)');
          c.fillStyle = g; c.beginPath(); c.moveTo(L0p[0], L0p[1]); c.lineTo(bx + bw, sy - 6); c.lineTo(bx + bw, by + bh); c.lineTo(L0p[0] + 120, by + bh); c.closePath(); c.fill(); }
        radMalen(c, Sb, { th: weggefahren / UMFANG * TAU * 11 / 48, zK: 48, zR: 11, bremse: 'felge', licht: Math.max(hell, 0), leuchten: hell * .6 });
        c.fillStyle = 'rgba(4,8,20,.28)'; c.fillRect(bx, by, bw, bh);
        if (hell > .01) { const p = Sb.P([LAMPE[0] + 36, LAMPE[1]]); M.leuchten(c, p[0], p[1], 40 * (.5 + hell), [255, 248, 220], .9 * hell); }
        if (rl > .01) { const p = Sb.P([RUECK[0] - 28, RUECK[1]]); M.leuchten(c, p[0], p[1], 34 * (.5 + rl), [255, 40, 30], .85 * rl); } }, { titel: 'Nachtfahrt', k });
      // Nabendynamo im Schnitt (Blick auf die Achse)
      const ky = by + bh + 14, kh = H - ky - 14, kw = (W - 42) * .42;
      M.bildfeld(c, 14, ky, kw, kh, () => { M.schemaFlaeche(c, kw, kh, { x: 14, y: ky }); const cx = 14 + kw * .33, cy = ky + kh * .53, R = Math.min(kw * .26, kh * .32);
        scheibe(c, [cx, cy], R * 1.18, ['#eef1f4', '#a8b1ba', '#59626c'], 1); // Nabenhülse (dreht sich)
        for (let i = 0; i < 28; i++) { const a0 = phDyn + i * TAU / 28, a1 = a0 + TAU / 28; c.beginPath(); c.arc(cx, cy, R, a0, a1); c.arc(cx, cy, R * .82, a1, a0, true); c.closePath(); c.fillStyle = i % 2 ? '#15803d' : '#dc2626'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); }
        c.fillStyle = M.hd('#e2e8f0', '#1a2230'); c.beginPath(); c.arc(cx, cy, R * .8, 0, TAU); c.fill();
        for (let i = 0; i < 28; i++) { const a = i * TAU / 28 + TAU / 56, a0 = a - .07, a1 = a + .07; c.beginPath(); c.arc(cx, cy, R * .77, a0, a1); c.arc(cx, cy, R * .56, a1 + .03, a0 - .03, true); c.closePath(); c.fillStyle = i % 2 ? '#6b7480' : '#8b95a1'; c.fill(); } // Klauenpole (fest)
        const sg = c.createRadialGradient(cx - R * .1, cy - R * .1, 2, cx, cy, R * .55); sg.addColorStop(0, '#f4c27a'); sg.addColorStop(.6, '#c2742b'); sg.addColorStop(1, '#7a4312'); c.fillStyle = sg; c.beginPath(); c.arc(cx, cy, R * .54, 0, TAU); c.arc(cx, cy, R * .2, 0, TAU, true); c.fill('evenodd');
        c.strokeStyle = 'rgba(90,40,10,.5)'; c.lineWidth = 1; for (let r = R * .24; r < R * .54; r += 3) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
        scheibe(c, [cx, cy], R * .2, ['#f1f4f7', '#9aa3ad', '#4b535c'], 1);
        M.beschriftung(c, 'Nabenhülse mit Magnetring\n(dreht sich mit dem Rad)', cx + R * .7, cy - R * .78, 14 + kw - 12, ky + 46 * k, { leicht: true, al: 'right', k });
        M.beschriftung(c, 'Spule aus Kupferdraht\n(steht still)', cx + R * .4, cy + R * .1, 14 + kw - 12, cy + R * .45, { leicht: true, al: 'right', k });
        M.beschriftung(c, 'Achse (fest)', cx, cy, 14 + kw - 12, cy + R * .95, { leicht: true, al: 'right', k });
        M.text(c, 'Magnetpole: rot = Nordpol, grün = Südpol', 14 + kw - 12, ky + kh - 12 * k, { stufe: 'achse', al: 'right', k }); }, { titel: 'Nabendynamo im Schnitt', k });
      // Spannung über der Zeit
      const dx0 = 28 + kw, dw = W - dx0 - 14;
      M.bildfeld(c, dx0, ky, dw, kh, () => { M.schemaFlaeche(c, dw, kh, { x: dx0, y: ky, raster: true }); const gx = dx0 + 56 * k, gw = dw - 76 * k, gy0 = ky + 44 * k, gh = kh - 90 * k, my = gy0 + gh / 2, Umax = 10, yV = u => my - u / Umax * gh / 2;
        c.strokeStyle = M.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(gx, gy0); c.lineTo(gx, gy0 + gh); c.moveTo(gx, my); c.lineTo(gx + gw, my); c.stroke();
        for (const u of [-10, -5, 0, 5, 10]) M.text(c, (u > 0 ? '+' : '') + u + ' V', gx - 6, yV(u) + 4, { stufe: 'achse', al: 'right', k });
        for (let t = 0; t <= 100; t += 20) { const x = gx + t / 100 * gw; M.text(c, t + ' ms', x, gy0 + gh + 16 * k, { stufe: 'achse', al: 'center', k }); c.strokeStyle = M.farbe('line'); c.beginPath(); c.moveTo(x, gy0); c.lineTo(x, gy0 + gh); c.stroke(); }
        if (vv > .3) { const amp = U * Math.SQRT2, fz = M.hd('#c2410c', '#fb923c'); c.strokeStyle = fz; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 400; i++) { const t = i / 400 * .1, x = gx + i / 400 * gw, y = yV(Math.min(Umax, amp) * Math.sin(TAU * f * t + zeit * 3)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
        M.text(c, 'Zeit →', gx + gw, gy0 + gh + 34 * k, { stufe: 'achse', al: 'right', k }); }, { titel: 'Spannung über der Zeit (Oszilloskop)', k }); };

    // ---------- Schleife ----------
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, k = M.skala(W, Hh);
      if (ansicht === 'antrieb') { if (laeuft) { const d = Math.min(dt * TAU * kadenz / 60, ziel - th); th += d; fahrt = th / TAU * zK / zR * UMFANG; if (th >= ziel - 1e-6) { laeuft = false; const g = { zK, zR, rr: zK / zR, weg: zK / zR * UMFANG / 1000 }; gaenge.delete(zK + '/' + zR); gaenge.set(zK + '/' + zR, g); v.aktualisiere(); } } }
      if (ansicht === 'licht') { const om = tempo / 3.6 / (UMFANG / 1000) * TAU; phDyn += om * dt * .25; weggefahren += tempo / 3.6 * dt * 1000; if (tempo < .5) standT += dt; else standT = 0; }
      c.clearRect(0, 0, W, Hh);
      if (ansicht === 'bau') zeichneBau(W, Hh, k, false); else if (ansicht === 'pruefen') zeichneBau(W, Hh, k, true); else if (ansicht === 'antrieb') zeichneAntrieb(W, Hh, k); else if (ansicht === 'bremse') zeichneBremse(W, Hh, k); else zeichneLicht(W, Hh, k); });

    // ---------- Antippen ----------
    v.zeiger(C.cv, { down: p => { const W = C.w, Hh = C.h;
      if (ansicht === 'bau') { const hit = tipp.slice().reverse().find(([, b]) => b && p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6);
        if (hit) { wahl = wahl === hit[0] ? null : hit[0]; if (wahl) gesehen.add(wahl); v.aktualisiere(); return; }
        const S = massGross(W, Hh), q = S.mm(p.x, p.y); const id = ['klingel', 'frontref', 'hebel', 'scheinwerfer', 'ruecklicht', 'schaltwerk', 'umwerfer', 'kurbel', 'bremse_v', 'bremse_h', 'dynamo', 'nabe', 'ritzel', 'kettenblatt', 'kette', 'sattel', 'lenker', 'steuer', 'gepaeck', 'gabel', 'schutzblech', 'reifen', 'felge', 'rahmen', 'speichen'].find(i => geo && treffer(i, geo).some(t => imTeil(t, q)));
        wahl = id && wahl !== id ? id : null; if (wahl) gesehen.add(wahl); v.aktualisiere(); return; }
      if (ansicht === 'pruefen') { if (pruefFertig || loesung) return; const S = massGross(W, Hh), q = S.mm(p.x, p.y), id = [...fehler].find(i => !gefunden.has(i) && geo && mangelTreffer(i, geo).some(t => imTeil(t, q)));
        if (id) { gefunden.add(id); L.toast('✓ Gefunden: ' + MAENGEL[id][0] + ' – ' + MAENGEL[id][1], 3200); } else { danebenN++; L.toast('Hier ist alles in Ordnung.', 1500); } v.aktualisiere(); } } });

    // ---------- Regler ----------
    const reg = h('div', {});
    const startUmdrehung = () => { if (laeuft) return; th = 0; fahrt = 0; ziel = TAU; laeuft = true; };
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'bau') reg.append(v.titel('Anzeige'), v.wahl([['an', '🏷 Beschriftung an'], ['aus', 'Beschriftung aus']], beschr ? 'an' : 'aus', w => { beschr = w === 'an'; }),
        v.titel('Bremsen'), v.wahl([['felge', '⊂⊃ Felgenbremse (V-Brake)'], ['scheibe', '◎ Scheibenbremse']], bremse, w => { bremse = w; }),
        v.text('Tippe auf ein Bauteil oder auf ein Schild. Das Fahrrad ist von der rechten Seite (Antriebsseite) gezeichnet, mit echten Maßen eines Trekkingrads 28″.'));
      if (ansicht === 'antrieb') reg.append(v.titel('Kettenblatt vorn'), v.wahl(KB.map(z => [z, z + ' Zähne']), zK, w => { zK = +w; th = 0; fahrt = 0; laeuft = false; }),
        v.titel('Ritzel hinten'), v.wahl(RZ.map(z => [z, String(z)]), zR, w => { zR = +w; th = 0; fahrt = 0; laeuft = false; }),
        h('div', { class: 'reihe' }, v.knopf('▶ 1 Kurbelumdrehung', () => startUmdrehung(), 'prim'), v.knopf('↺ Zurück zum Start', () => { th = 0; fahrt = 0; laeuft = false; })),
        v.slider({ label: 'Trittgeschwindigkeit (Animation)', min: 20, max: 90, step: 5, wert: kadenz, einheit: 'U/min', onInput: q => { kadenz = q; } }),
        v.text('Ein Umlauf des Hinterrads (Reifen 40-622) ist etwa 2,20 m lang. Zähne, Drehzahl und Drehmoment am Getriebe: Versuch „Getriebe: Zahnrad, Riemen, Kette“.'));
      if (ansicht === 'bremse') reg.append(v.slider({ label: 'Handkraft', min: 0, max: 150, step: 5, wert: fH, einheit: 'N', onInput: q => { fH = q; bremsGetestet.add('h' + q); } }),
        v.slider({ label: 'Finger auf dem Hebel: Abstand vom Drehpunkt', min: 40, max: 90, step: 5, wert: fPos, einheit: 'mm', onInput: q => { fPos = q; bremsGetestet.add('p' + q); } }),
        v.text('Die Bremse besteht aus zwei Hebeln hintereinander: dem Bremshebel am Lenker und den Bremsarmen am Rad. Mehr zum Hebelgesetz im Versuch „Hebel und Wippe“. Scheibenbremsen übertragen die Kraft meist mit Bremsflüssigkeit (hydraulisch).'));
      if (ansicht === 'licht') reg.append(v.slider({ label: 'Geschwindigkeit', min: 0, max: 35, step: 1, wert: tempo, einheit: 'km/h', onInput: q => { tempo = q; tempoGetestet.add(q < 6 ? 'l' : q > 20 ? 's' : 'm'); } }),
        v.wahl([['an', '💡 Licht an'], ['aus', 'Licht aus']], lichtAn ? 'an' : 'aus', w => { lichtAn = w === 'an'; }),
        v.text('Der Nabendynamo ist ein Generator: Der Magnetring dreht sich an der festen Spule vorbei. Mehr dazu im Versuch „Induktion & Generator“. Nach StVZO darf das Licht auch mit Akku oder Batterie betrieben werden.'));
      if (ansicht === 'pruefen') reg.append(v.titel('Fahrradprüfung'), h('div', { class: 'reihe' }, v.knopf('🔄 Neues Fahrrad', () => { neueMaengel(); }, 'prim'), v.knopf('👁 Lösung zeigen', () => { loesung = true; })),
        v.text('Dieses Fahrrad hat 5 Mängel. Ist es nach der StVZO verkehrssicher? Tippe auf jede Stelle, an der etwas fehlt. Achte auf Bremsen, Klingel, Licht und alle Rückstrahler.')); };
    const ansichtWahl = v.wahl([['bau', '🚲 Aufbau'], ['antrieb', '⚙ Gänge und Weg'], ['bremse', '✋ Bremse als Hebel'], ['licht', '💡 Dynamo und Licht'], ['pruefen', '🔍 Fahrradprüfung']], ansicht, w => { ansicht = w; wahl = null; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg();

    v.schritte([
      { text: 'Tippe im <b>Aufbau</b> auf Kettenblätter, Ritzelpaket, Schaltwerk und eine Bremse. Wozu dienen sie?', pruef: () => ['kettenblatt', 'ritzel', 'schaltwerk'].every(q => gesehen.has(q)) && (gesehen.has('bremse_v') || gesehen.has('bremse_h')) },
      { text: '<b>Gänge und Weg:</b> Stelle 48 Zähne vorn und 11 hinten ein und starte <b>1 Kurbelumdrehung</b>. Wie oft dreht sich das Hinterrad, wie weit fährt das Rad?', pruef: () => gaenge.has('48/11') },
      { text: 'Miss auch den Berggang <b>28 / 34</b> und einen mittleren Gang. Vergleiche: Welcher Zusammenhang besteht zwischen den Zähnen und den Umdrehungen des Hinterrads?', pruef: () => gaenge.has('28/34') && gaenge.size >= 3 },
      { text: '<b>Bremse als Hebel:</b> Lass die Handkraft gleich und setze die Finger einmal nah an den Drehpunkt (40 mm) und einmal weit außen (90 mm). Was beobachtest du an der Seilkraft?', pruef: () => bremsGetestet.has('p40') && bremsGetestet.has('p90') },
      { text: '<b>Dynamo und Licht:</b> Fahre langsam (unter 6 km/h) und schnell (über 20 km/h). Wie ändern sich Frequenz, Spannung und Helligkeit?', pruef: () => tempoGetestet.has('l') && tempoGetestet.has('s') },
      { text: '<b>Fahrradprüfung:</b> Finde alle 5 Mängel. Begründe mit der StVZO.', pruef: () => pruefFertig && !loesung }]);
    v.auswertung(() => [
      v.tabelle(['Kettenblatt', 'Ritzel', 'Umdrehungen Hinterrad je Kurbelumdrehung', 'Weg je Kurbelumdrehung'], [...gaenge.values()].map(g => [g.zK + ' Zähne', g.zR + ' Zähne', zk(g.rr, 2), zk(g.weg, 2) + ' m'])),
      v.merke('Übersetzung:', 'Das Hinterrad dreht sich je Kurbelumdrehung so oft, wie es das Verhältnis Zähne vorn : Zähne hinten angibt (i = z₁ : z₂). Weg je Kurbelumdrehung = i · Radumfang. Beispiel 48 : 12 = 4 → 4 · 2,20 m = 8,80 m.'),
      v.merke('Schalten:', 'Großes Kettenblatt und kleines Ritzel: weiter Weg, aber schweres Treten (schnelle Fahrt). Kleines Kettenblatt und großes Ritzel: kurzer Weg, leichtes Treten (Berg). Die Kette soll möglichst gerade laufen – nicht groß-groß oder klein-klein schalten.'),
      v.tabelle(['Bremse', 'Wert'], [['Handkraft F₁ am Hebelarm a₁', zk(fH, 0) + ' N · ' + fPos + ' mm'], ['Seilkraft F₂ = F₁ · a₁ : a₂', zk(fH * fPos / A_SEIL, 0) + ' N'], ['Kraft je Bremsbelag = F₂ · b₁ : b₂', zk(fH * fPos / A_SEIL * B_SEIL / B_BELAG, 0) + ' N']]),
      v.merke('Bremse:', 'Bremshebel und Bremsarme sind Hebel: Kraft · Kraftarm = Last · Lastarm. Je weiter außen die Finger am Hebel liegen, desto größer ist die Bremskraft. Bei Nässe ist die Reibung an der Felge kleiner – der Bremsweg wird länger.'),
      v.merke('Dynamo:', 'Im Nabendynamo dreht sich ein Magnetring an einer Spule vorbei: Es entsteht eine Wechselspannung (Induktion). Je schneller das Rad, desto höher die Frequenz. Die Lampe bekommt ab etwa 15 km/h fast die volle Leistung (6 V, 3 W).'),
      v.tabelle(['Pflicht nach StVZO', 'Wozu?'], [['zwei unabhängige Bremsen', 'Fällt eine aus, bremst die andere'], ['helltönende Klingel', 'Warnen'], ['Scheinwerfer weiß + Rückstrahler weiß (vorn)', 'Sehen und gesehen werden'], ['Rücklicht rot + Rückstrahler rot „Z“ (hinten)', 'von hinten gesehen werden'], ['gelbe Pedalrückstrahler', 'Bewegung der Füße fällt auf'], ['Reflexstreifen oder 2 gelbe Speichenrückstrahler je Rad', 'von der Seite gesehen werden']]),
      v.text('Mehr zu Zahnrädern, Drehzahl und Drehmoment im Versuch „Getriebe: Zahnrad, Riemen, Kette“, zum Hebelgesetz in „Hebel und Wippe“ und zum Generator in „Induktion & Generator“.')]);
    v.intern = { zustand: () => ({ ansicht, wahl, zK, zR, th, fahrt, fehler: [...fehler], gefunden: [...gefunden], gaenge: [...gaenge.keys()], L0, kaefig: antrieb(zK, zR).th }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); zeigeReg(); } if ('wahl' in o) { wahl = o.wahl; if (o.wahl) gesehen.add(o.wahl); } if (o.zK) zK = o.zK; if (o.zR) zR = o.zR; if (o.bremse) bremse = o.bremse; if (o.beschr != null) beschr = o.beschr;
        if (o.th != null) { th = o.th; fahrt = th / TAU * zK / zR * UMFANG; } if (o.umdrehung) { th = TAU; fahrt = zK / zR * UMFANG; gaenge.set(zK + '/' + zR, { zK, zR, rr: zK / zR, weg: zK / zR * UMFANG / 1000 }); }
        if (o.fH != null) fH = o.fH; if (o.fPos != null) fPos = o.fPos; if (o.tempo != null) tempo = o.tempo; if (o.licht != null) lichtAn = o.licht; if (o.fehler) { fehler = new Set(o.fehler); gefunden = new Set(); loesung = false; } if (o.gefunden) gefunden = new Set(o.gefunden); if (o.loesung != null) loesung = o.loesung; } };
  }
});
})();
