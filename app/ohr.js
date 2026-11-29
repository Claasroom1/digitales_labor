// Digitales Labor – Ohr: Bau und Hören (Biologie, Mensch, Jg. 5–8). Eigene Umsetzung, eigene Zeichnungen (keine Vorlagen abgepaust).
// Schnitt durch das rechte Ohr von vorn (Frontalschnitt): links außen, rechts zur Körpermitte, oben = Kopf. Maße in mm (Richtwerte):
//   Gehörgang ≈ 2,5 cm lang, Ø ≈ 7 mm, außen 1/3 Knorpel, innen 2/3 Knochen · Trommelfell Ø ≈ 9 mm, ≈ 0,1 mm dick, schräg und trichterförmig
//   Hammer ≈ 8–9 mm, Amboss ≈ 7 mm, Steigbügel ≈ 3,3 mm hoch (Fußplatte ≈ 3 × 1,4 mm) · Paukenhöhle ≈ 1–2 cm³ · Ohrtrompete ≈ 3,5–4 cm
//   Schnecke ≈ 2½–2¾ Windungen, Ø ≈ 9 mm, abgerollt ≈ 3,5 cm; Bogengänge Ø ≈ 6,5 mm · Flächenverhältnis Trommelfell : ovales Fenster ≈ 17–20 : 1,
//   Hebel der Knöchelchen ≈ 1,3 : 1 → Druck ≈ 20- bis 25-fach (Quelle: Lehrbücher der Physiologie, z. B. Schmidt/Lang/Heckmann, Physiologie des Menschen;
//   Klinke/Pape/Silbernagl, Physiologie). Frequenzort auf der Basilarmembran nach Greenwood (1990): f = 165,4 · (10^(2,1·x) − 0,88), x = Abstand von der Spitze (0…1).
//   Hörbereich ≈ 16/20 Hz – 20 kHz (jung). Haarzellen ≈ 3 500 innere + 12 000 äußere.
// Lautstärke (gerundete Richtwerte, Quelle: Umweltbundesamt „Lärmwirkungen/Geräuschbeispiele“, DGUV, BZgA „Lärm und Gehör“): Gefahr für das Gehör bei
//   Dauerbelastung ab ≈ 85 dB(A) (LärmVibrationsArbSchV: Auslösewerte 80/85 dB(A) für 8 h); je +3 dB halbe zulässige Zeit; Schmerzschwelle ≈ 120–130 dB.
// Gleichgewicht: Cupula-Modell mit Zeitkonstante ≈ 6 s (Richtwert 5–7 s, Physiologie-Lehrbücher).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const kl = (t, a = 0, b = 1) => (t < a ? a : t > b ? b : t);
const sm = t => { t = kl(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const zufall = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const TAU = Math.PI * 2;

// ---------- Zeichenhelfer (Pfade in mm) ----------
// Catmull-Rom-Kurve durch Punkte (glatt), geschlossen oder offen; hängt an einen Path2D an
const kurve = (P, zu = true, p = new Path2D()) => { const n = P.length, g = i => (zu ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < (zu ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (zu) p.closePath(); return p; };
const poly = (P, p = new Path2D()) => { P.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p; };
const ellipse = (x, y, rx, ry, rot = 0, p = new Path2D()) => { p.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
// Punkte einer Catmull-Rom-Kurve abtasten (für Röhren mit wechselnder Breite und für Wege)
const abtasten = (P, n = 12) => { const aus = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
  for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; aus.push([0, 1].map(j => .5 * (2 * b[j] + (-a[j] + d[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (-a[j] + 3 * b[j] - 3 * d[j] + e[j]) * t3))); } }
  aus.push(P[P.length - 1]); return aus; };
const laengen = P => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return l; };
const amWeg = (P, Lg, u) => { const s = kl(u) * Lg[Lg.length - 1]; let i = 1; while (i < Lg.length - 1 && Lg[i] < s) i++; const t = (s - Lg[i - 1]) / ((Lg[i] - Lg[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; };
// plastische Füllung: Verlauf (Licht oben links), Rand nach innen abgedunkelt, Glanz, Umriss
const plastisch = (c, p, f, box, o = {}) => { const [x0, y0, x1, y1] = box, g = c.createLinearGradient(x0, y0, x1, y1);
  const rg0 = o.regel || "nonzero"; g.addColorStop(0, f[0]); g.addColorStop(.5, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.fill(p, rg0);
  const w = o.rand == null ? Math.min(x1 - x0, y1 - y0) * .22 : o.rand;
  if (w > 0) { c.save(); c.clip(p, rg0); c.lineJoin = 'round'; for (const [k, a] of [[1, .08], [.55, .08], [.22, .1]]) { c.strokeStyle = `rgba(40,20,10,${a * (o.tiefe || 1)})`; c.lineWidth = w * 2 * k; c.stroke(p); } c.restore(); }
  if (o.glanz !== false) { const gx = lerp(x0, x1, .3), gy = lerp(y0, y1, .25), r = Math.max(x1 - x0, y1 - y0) * .55, rg = c.createRadialGradient(gx, gy, 0, gx, gy, r);
    rg.addColorStop(0, `rgba(255,255,255,${o.glanz || .32})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.clip(p, rg0); c.fillStyle = rg; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore(); }
  if (o.linie) { c.strokeStyle = o.linie; c.lineWidth = o.lw || .12; c.lineJoin = 'round'; c.stroke(p); } };
// Röhre entlang abgetasteter Punkte mit Breite w(i) – drei Lagen: Rand, Füllung, Glanzstreifen (oben links)
const roehre = (c, P, wf, f, o = {}) => { c.lineCap = 'round'; c.lineJoin = 'round'; const n = P.length;
  const lage = (farbe, k, dx, dy) => { c.strokeStyle = farbe; for (let i = 0; i < n - 1; i++) { c.lineWidth = Math.max(.02, wf(i / (n - 1)) * k); c.beginPath(); c.moveTo(P[i][0] + dx, P[i][1] + dy); c.lineTo(P[i + 1][0] + dx, P[i + 1][1] + dy); c.stroke(); } };
  lage(f[2], 1 + (o.rand || .28), 0, 0); lage(f[1], 1, 0, 0); lage(f[0], .42, -(o.versatz || .12), -(o.versatz || .12)); if (f[3]) lage(f[3], .14, -(o.versatz || .12) * 1.6, -(o.versatz || .12) * 1.6); };

// ---------- Farben (Gewebe sind Gegenstände: feste Farben, wie im Präparat) ----------
const FB = {
  haut: ['#f6dccb', '#e7bba2', '#c18a70'], hautLinie: '#8f5c46',
  knorpel: ['#f4efdc', '#e4dab6', '#c4b58a'],
  knochen: ['#f3ead6', '#e2d4b3', '#c3b088'], knochenLinie: '#8c7a58',
  knoechel: ['#fffaf0', '#eee0c2', '#b9a27a'], knoechelLinie: '#6e5a3c',
  muskel: ['#cf6a64', '#ad4448', '#7e2a31'],
  hirn: ['#ecd9d5', '#dcbdb8', '#bf9b95'],
  weich: ['#f1cfc2', '#e1b09f', '#bf8a78'],
  schleim: '#e7a2a2',
  lymphe: ['#e6f6f8', '#bfe3ea', '#7fb3be', 'rgba(255,255,255,.75)'],
  nerv: ['#fff8e0', '#f0dd9f', '#c8ab5e', 'rgba(255,255,255,.8)'],
  trommel: '#cfcbc6' };
const luft = () => M.hd(["#f4f7fa", "#e4eaf0", "#cbd5df"], ["#334052", "#283344", "#1c2430"]);

// ---------- Geometrie des Schnitts (mm; Ursprung = Mitte des Trommelfells, y nach unten) ----------
const G = {};
G.block = kurve([[-23.9, -42], [-24.8, -33], [-25.6, -23], [-26.2, -14], [-26.2, -5], [-26.2, 5], [-26.5, 13], [-25.6, 23], [-24.2, 33], [-23.2, 42.4],
  [-10, 43.4], [4, 42.4], [18, 43.6], [30, 42.6], [37.5, 41.6], [38.4, 28], [37.6, 12], [38.6, -6], [37.8, -22], [38.5, -36], [37, -42.6], [22, -43.6], [6, -42.4], [-8, -43.4]]);
G.muskel = kurve([[-24, -49], [-17.8, -49], [-17.6, -36], [-17.8, -24], [-18.6, -16.5], [-21, -15.2], [-23.4, -17], [-24.4, -30]]);
G.hirn = kurve([[-13.6, -52], [42, -52], [42, -20], [30, -19.4], [20, -22.6], [12, -24.4], [7.5, -22.2], [3, -16.4], [-2.5, -14.6], [-8, -15.8], [-11.6, -20], [-13, -30]]);
G.knochen = kurve([[-17.6, -52], [-13.4, -52], [-12.8, -30], [-11.4, -20], [-8, -15.8], [-2.5, -14.6], [3, -16.4], [7.5, -22.2], [12, -24.4], [20, -22.6], [30, -19.4], [42, -20],
  [42, 25], [30, 22.6], [20, 21], [9, 17.6], [-2, 14.6], [-9.5, 12.6], [-14, 9.4], [-16.6, 6.2], [-17, 0], [-17, -6.4], [-17.6, -12], [-18.2, -20], [-17.8, -36]]);
G.felsenbein = [11, -4, 13];                                   /* dichter Knochen um das Innenohr (Labyrinthkapsel) */
// Gehörgang (Luft): oben und unten je eine Wand, leicht S-förmig; Knorpel bis x ≈ −16,5
G.gangOben = [[-27.5, -4.3], [-22, -5.4], [-16.5, -5.6], [-10, -5.1], [-5, -4.8], [-2.6, -4.75]];
G.gangUnten = [[2.7, 4.7], [-1, 4.95], [-6, 5.2], [-12, 5.1], [-18, 4.7], [-22.5, 4.5], [-27.5, 4.4]];
G.gang = (() => { const p = new Path2D(), o = abtasten(G.gangOben, 6), u = abtasten(G.gangUnten, 6); o.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  p.quadraticCurveTo(-1.5, -2.6, 1.5, .45); p.quadraticCurveTo(2.0, 2.6, 2.7, 4.7); u.forEach(q => p.lineTo(q[0], q[1])); p.closePath(); return p; })();
G.knorpelGang = poly([[-26.2, -7.6], [-21, -8], [-16.5, -7.8], [-16.5, -5.6], [-22, -5.4], [-26.2, -4.3], [-26.2, 4.4], [-22.5, 4.5], [-16.6, 4.75], [-16.6, 6.8], [-21, 7.4], [-26.4, 7.1]]);
// Paukenhöhle (Luft) mit Kuppelraum für Hammerkopf und Amboss; seitlich begrenzt vom Trommelfell
G.paukePkt = [[-2.6, -4.75], [-3.25, -6.6], [-3.4, -9.0], [-2.6, -10.5], [.5, -11.0], [3.5, -10.9], [5.6, -10.1], [6.05, -8.3], [5.6, -6.7], [5.15, -5.4], [5.85, -4.05], [6.45, -3.45],
  [6.5, .35], [5.6, .95], [4.45, 1.7], [4.35, 2.7], [5.25, 3.05], [6.25, 3.1], [6.3, 4.65], [5.2, 4.95], [4.7, 5.7], [3.7, 6.7], [2.65, 6.45], [2.1, 5.6], [2.7, 4.7], [1.5, .45]];
G.pauke = poly(G.paukePkt);
// Ohrtrompete: von der vorderen unteren Paukenhöhle schräg nach unten innen zum Rachen
G.tube = abtasten([[3.2, 5.8], [4.6, 8.6], [8, 13.6], [12.6, 20.4], [17.6, 28], [22.4, 35.6], [26.6, 43], [29, 50]], 10);
// Innenohr: Vorhof, Bogengänge, Schnecke (Lymphe in der Knochenkapsel)
G.vorhof = [8.9, -1.6, 1.95, 2.55];
G.bogenO = abtasten([[8.0, -4.0], [7.0, -7.4], [7.2, -11.8], [9.4, -14.7], [11.7, -13.3], [12.3, -9.6], [11.3, -6.2], [10.6, -4.0]], 10);  /* oberer (vorderer) Bogengang */
G.bogenH = abtasten([[10.9, -5.4], [13.4, -10.2], [16.8, -10.2], [18.2, -6.8], [16.6, -3.6], [13.4, -3.05], [10.7, -2.7]], 10);           /* hinterer Bogengang */
G.bogenS = (() => { const P = []; for (let k = 0; k <= 48; k++) { const a = Math.PI * .92 + k / 48 * Math.PI * 1.62; P.push([10.7 + 3.4 * Math.cos(a), -6.3 + 1.15 * Math.sin(a)]); } return P; })(); /* seitlicher Bogengang (waagerecht, schräg gesehen) */
G.ampullen = [[8.05, -4.6, .95, .72, -1.2], [13.0, -3.05, .95, .7, 0], [7.55, -6.05, .9, .68, .3]];
G.schneckeM = [14.6, 2.7]; G.schneckeR0 = 4.35; G.windungen = 2.6;
G.schnecke = (() => { const P = [], W = [], [cx, cy] = G.schneckeM, n = 220, b = Math.log(G.schneckeR0 / .95) / (G.windungen * TAU);
  for (let k = 0; k <= n; k++) { const th = k / n * G.windungen * TAU, r = G.schneckeR0 * Math.exp(-b * th); P.push([cx - r * Math.cos(th), cy - r * Math.sin(th) * .96]); W.push(Math.max(.36, r * .31)); } return { P, W }; })();
G.schneckeBasis = abtasten([[8.9, .4], [9.6, 1.9], [cxS(), 2.7]], 8);
function cxS() { return G.schneckeM[0] - G.schneckeR0; }
G.zumRund = abtasten([[cxS() + .2, 3.1], [8.4, 3.85], [6.4, 3.9]], 6);   /* Paukentreppe endet am runden Fenster */
G.nerv = abtasten([[15.2, 1.4], [18, -.6], [23, -1.6], [30, -1.8], [36, -1.6], [42, -1.4]], 8);
G.nervGleich = abtasten([[10.6, -2.4], [13.6, -1.6], [17.6, -1.3], [21.4, -1.9]], 8);
G.innererGang = kurve([[14.6, -3.4], [22, -3.9], [42, -3.7], [42, 1.2], [24, .8], [17.6, 2.6], [15.4, 2.3]]);
// Ohrmuschel (von vorn außen gesehen, wie in Lehrbuchschnitten): Umriss, Leiste, Gegenleiste, Muschel, Ecke, Gegenecke, Läppchen
/* Höhe der Ohrmuschel ≈ 6 cm (Richtwert 5,5–6,5 cm): Entwurf um den Gehörgangseingang auf 0,86 verkleinert */
const om = P => P.map(([x, y]) => [-26.3 + (x + 26.3) * .86, y * .86]);
G.muschelPkt = om([[-25.8, -20], [-28.6, -30.5], [-33.4, -35.8], [-39.4, -36.6], [-44.4, -33], [-47.8, -25], [-49.2, -14], [-49.3, -2], [-48, 9.5], [-45.6, 18], [-43.6, 24.5],
  [-42.2, 30], [-38.4, 34.2], [-33.6, 33.8], [-30.6, 29.4], [-29.6, 22.6], [-28, 16.4], [-26.6, 12.2], [-26.3, 5], [-26.3, -5], [-26.2, -12]]);
G.muschel = kurve(G.muschelPkt);
G.leisteInnen = om([[-29.4, -26.4], [-33.2, -31.6], [-39.2, -32.6], [-43.6, -29.2], [-45.7, -20.5], [-46.1, -8], [-45.1, 4], [-43.2, 12.8], [-41.4, 18.6]]);
G.gegenleiste = om([[-37.6, 16], [-40.2, 6], [-41.1, -6], [-40.2, -15.6], [-37.6, -23], [-34.2, -27.2]]);
G.gegenleisteU = om([[-40.1, -15.4], [-36.2, -17.2], [-32.6, -17.6]]);
G.dreieck = kurve(om([[-38.6, -22.4], [-35.4, -25.6], [-33.4, -19.4], [-37.6, -18.4]]));
G.concha = kurve(om([[-26.4, -11.6], [-30.8, -14.8], [-35.8, -13.2], [-38.4, -5.6], [-38.2, 3.8], [-36.2, 10.4], [-31.8, 12.2], [-28, 9.6], [-26.4, 4.4], [-26.4, -4.3]]));
G.crusHelicis = om([[-27.6, -20.4], [-30.2, -16.6], [-33.6, -13.6]]);
G.tragus = kurve(om([[-26.4, 2.6], [-28.6, 3.4], [-29.6, 6.8], [-28.6, 10], [-26.6, 10.6]]));
G.antitragus = kurve(om([[-36.6, 9.2], [-34, 11.2], [-31.6, 13.6], [-34.8, 14.6], [-37.8, 13.2]]));

// Gehörknöchelchen (Ruhelage, mm). Drehachse von Hammer und Amboss: durch Hammerkopf/Ambosskörper (Bänder vorn und hinten)
const ACHSE = [-.35, -7.0];
/* Hammer als ein geschlossener Umriss: Griff (am Trommelfell) – seitlicher Fortsatz – Hals – Kopf (ovale Gelenkfläche zum Amboss innen) */
const HAMMER_PKT = [[1.43, .49], [1.37, -.16], [.29, -1.57], [-.73, -3.02], [-1.43, -4.09], [-1.22, -4.75], [-1.02, -5.45], [-.42, -6.05], [-.22, -7.15], [-.5, -8.2], [-1.35, -8.62],
  [-2.3, -8.3], [-2.82, -7.3], [-2.66, -6.25], [-2.12, -5.55], [-2.06, -4.82], [-2.42, -4.42], [-2.5, -3.98], [-2.16, -3.66], [-1.27, -2.64], [-.19, -1.21], [.83, .25], [1.06, .55]];
const hammerPfad = kurve(HAMMER_PKT);
/* Amboss: Körper mit Gelenkfläche (außen), kurzer Fortsatz (nach hinten oben), langer Fortsatz parallel zum Hammergriff, Linsenfortsatz zum Steigbügel */
const AMBOSS_PKT = [[-.2, -7.85], [.25, -8.55], [1.1, -8.8], [1.8, -8.55], [3.3, -9.2], [3.55, -9.0], [2.15, -7.75], [2.1, -6.8], [1.8, -5.95], [1.92, -4.6], [2.3, -3.1], [2.6, -2.36],
  [3.0, -2.18], [3.3, -1.95], [3.27, -1.6], [2.96, -1.48], [2.6, -1.62], [2.34, -1.98], [2.02, -2.62], [1.62, -4.1], [1.18, -5.4], [.52, -5.85], [-.02, -6.4], [-.28, -7.1]];
const ambossPfad = kurve(AMBOSS_PKT);
/* Steigbügel: Kopf, Hals, vorderer (gerader) und hinterer (stärker gebogener) Schenkel, Fußplatte im ovalen Fenster; Loch zwischen den Schenkeln (evenodd) */
const steigPfad = (() => { const p = kurve([[3.36, -1.72], [3.5, -2.0], [3.75, -2.06], [4.05, -1.98], [4.3, -1.98], [5.25, -2.72], [6.5, -3.02], [6.58, -3.08], [6.95, -3.06], [7.0, -1.55], [6.95, -.02],
  [6.58, -.04], [6.5, -.1], [5.35, -.08], [4.3, -1.14], [4.05, -1.44], [3.75, -1.4], [3.5, -1.46]]);
  kurve([[4.55, -1.62], [5.3, -2.36], [6.42, -2.68], [6.44, -.42], [5.4, -.36], [4.55, -1.42]], true, p); return p; })();
const dreh = ([x, y], th) => { const dx = x - ACHSE[0], dy = y - ACHSE[1], co = Math.cos(th), si = Math.sin(th); return [ACHSE[0] + dx * co - dy * si, ACHSE[1] + dx * si + dy * co]; };

// ---------- Teile zum Antippen ----------
const BEREICH = { aussen: 'Außenohr', mittel: 'Mittelohr', innen: 'Innenohr' };
const TEILE = {
  ohrmuschel: { name: "Ohrmuschel", ber: "aussen", a: [-42.6, -19], l: [-40, -46, "center"], text: 'Trichter aus elastischem Knorpel, mit Haut überzogen. Sie fängt den Schall auf und lenkt ihn in den Gehörgang. Ihre Falten helfen zu hören, ob ein Geräusch von vorn, hinten, oben oder unten kommt.' },
  gehoergang: { name: 'Gehörgang', ber: 'aussen', a: [-12, .2], l: [-12, .2, 'center'], text: 'Etwa 2,5 cm lang und 7 mm weit, leicht S-förmig. Außen Knorpel mit Härchen und Ohrschmalzdrüsen (Ohrschmalz hält Staub und Keime fern), innen Knochen. Er leitet den Schall zum Trommelfell. Keine Wattestäbchen: Sie schieben das Ohrschmalz nach innen.' },
  trommelfell: { name: "Trommelfell", ber: "mittel", a: [-1.2, -2.6], l: [-13, 46.5, "center"], text: 'Dünnes Häutchen (etwa 0,1 mm dick, Ø etwa 9 mm), schräg gestellt und trichterförmig nach innen gezogen. Es trennt Außen- und Mittelohr. Schallwellen bringen es zum Schwingen. Der Hammergriff ist mit ihm verwachsen.' },
  hammer: { name: "Hammer", ber: "mittel", a: [-1.55, -7.3], l: [-16, -46, "center"], lupe: [-1.9, -8.2], text: 'Erstes Gehörknöchelchen (etwa 8–9 mm). Sein Griff ist mit dem Trommelfell verwachsen, der Kopf liegt oben in der Paukenhöhle und ist gelenkig mit dem Amboss verbunden.' },
  amboss: { name: "Amboss", ber: "mittel", a: [1.0, -7.4], l: [-1, -49.5, "center"], lupe: [2.9, -8.95], text: 'Mittleres Gehörknöchelchen (etwa 7 mm): Körper mit kurzem und langem Fortsatz. Der lange Fortsatz läuft neben dem Hammergriff nach unten und gibt die Schwingung an den Steigbügel weiter.' },
  steigbuegel: { name: "Steigbügel", ber: "mittel", a: [5.3, -2.5], l: [14, -46, "center"], lupe: [5.0, -.45], text: 'Kleinster Knochen des Menschen (etwa 3 mm, 3 mg): Kopf, zwei Schenkel, Fußplatte. Die Fußplatte sitzt beweglich im ovalen Fenster und drückt die Schwingungen in die Flüssigkeit des Innenohrs.' },
  oval: { name: 'ovales Fenster', ber: 'mittel', a: [6.75, -2.9], nurLupe: true, text: 'Öffnung zum Innenohr, verschlossen durch die Fußplatte des Steigbügels. Sie ist etwa 17- bis 20-mal kleiner als das Trommelfell. Dazu kommt die Hebelwirkung der Knöchelchen: Der Druck steigt etwa auf das 20-Fache – so kann die Schwingung in die Flüssigkeit übergehen.' },
  rund: { name: 'rundes Fenster', ber: 'mittel', a: [6.3, 3.9], nurLupe: true, text: 'Mit einer dünnen Haut verschlossene Öffnung unter dem ovalen Fenster. Drückt der Steigbügel nach innen, wölbt sich diese Haut zur Paukenhöhle hin – die Flüssigkeit in der Schnecke kann ausweichen.' },
  pauke: { name: "Paukenhöhle", ber: "mittel", a: [3.4, 4.6], l: [5, 50.5, "center"], lupe: [3.2, 5.6], text: 'Luftgefüllter Raum des Mittelohrs im Schläfenbein (etwa 1–2 cm³), mit Schleimhaut ausgekleidet. Hier liegen die drei Gehörknöchelchen Hammer, Amboss und Steigbügel.' },
  tube: { name: "Ohrtrompete", ber: "mittel", a: [12.6, 20.4], l: [24, 46.5, "center"], text: 'Etwa 3,5 cm langer Gang von der Paukenhöhle zum Rachen. Sie öffnet sich beim Schlucken und Gähnen: Dann gleicht sich der Luftdruck im Mittelohr an den Außendruck an (z. B. im Flugzeug). Bei einer Erkältung kann sie zuschwellen.' },
  bogen: { name: "Bogengänge", ber: "innen", a: [9.4, -14.6], l: [30, -49.5, "center"], text: 'Drei mit Flüssigkeit gefüllte Bögen, die fast senkrecht zueinander stehen. Sie gehören zum Gleichgewichtsorgan und melden Drehbewegungen des Kopfes.' },
  vorhof: { name: "Vorhof", ber: "innen", a: [9.2, -1.2], l: [40, -20, "left"], text: 'Raum zwischen Schnecke und Bogengängen mit zwei Vorhofsäckchen. Ihre Sinneszellen tragen Kalkkristalle und melden die Lage des Kopfes und Beschleunigungen (z. B. im Aufzug).' },
  schnecke: { name: "Schnecke", ber: "innen", a: [17.4, 4.4], l: [40, 12, "left"], text: 'Das eigentliche Hörorgan: ein knöcherner Gang mit etwa 2½ Windungen (abgerollt etwa 3,5 cm), gefüllt mit Flüssigkeit (Lymphe). Auf der Basilarmembran sitzen rund 15 000 Haarzellen. Diese Sinneszellen wandeln Schwingungen in elektrische Signale um.' },
  nerv: { name: "Hörnerv", ber: "innen", a: [27, -1.7], l: [40, -5, "left"], text: 'Leitet die Signale der Haarzellen als Nervenimpulse zum Hörzentrum im Gehirn – erst dort entsteht der Höreindruck. Er verläuft zusammen mit dem Gleichgewichtsnerv durch den inneren Gehörgang.' } };
const TEIL_PFAD = { ohrmuschel: G.muschel, gehoergang: G.gang, pauke: G.pauke, hammer: hammerPfad, amboss: ambossPfad, steigbuegel: steigPfad };
const hitC = document.createElement('canvas').getContext('2d');

// ---------- statischer Schnitt (in mm gezeichnet; Aufrufer setzt Maßstab) ----------
const schnittStatisch = (c, s) => { const dk = L.dunkel(), R = zufall(97);
  // Präparat-Block mit Schatten
  c.save(); c.shadowColor = dk ? 'rgba(0,0,0,.55)' : 'rgba(30,40,60,.25)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = FB.weich[1]; c.fill(G.block); c.restore();
  c.save(); c.clip(G.block);
  plastisch(c, G.block, FB.weich, [-26, -48, 38, 48], { rand: 0, glanz: .15 });
  for (let i = 0; i < 900; i++) { c.fillStyle = R() < .5 ? 'rgba(150,70,60,.10)' : 'rgba(255,240,230,.14)'; c.fillRect(-26 + R() * 64, -48 + R() * 96, .35, .25); }
  // Haut (Oberhaut + Lederhaut) am linken Rand
  c.save(); c.strokeStyle = '#d99b85'; c.lineWidth = 2.2; c.stroke(G.block); c.strokeStyle = '#efc2ae'; c.lineWidth = .9; c.stroke(G.block); c.restore();
  // Schläfenmuskel mit Faserung
  plastisch(c, G.muskel, FB.muskel, [-24, -49, -17, -15], { rand: 1.2, glanz: .18 });
  c.save(); c.clip(G.muskel); c.strokeStyle = 'rgba(255,200,190,.28)'; c.lineWidth = .18; for (let x = -24; x < -17; x += .8) { c.beginPath(); c.moveTo(x, -49); c.quadraticCurveTo(x + .6, -32, x + 1.6, -15); c.stroke(); } c.restore();
  // Schädelhöhle mit Hirnhaut und Gehirn
  plastisch(c, G.hirn, FB.hirn, [-13, -52, 42, -15], { rand: 2, glanz: .2 });
  c.save(); c.clip(G.hirn); c.strokeStyle = 'rgba(140,90,85,.35)'; c.lineWidth = .35;
  for (const [x, y, r] of [[-4, -27, 5], [8, -33, 6], [22, -30, 5.5], [32, -27, 4.5], [-8, -40, 5], [15, -42, 6], [30, -41, 5]]) { c.beginPath(); c.arc(x, y, r, Math.PI * .1, Math.PI * .95); c.stroke(); }
  c.strokeStyle = '#a8716b'; c.lineWidth = .5; c.stroke(G.hirn); c.restore();
  // Schläfenbein (Knochen) mit Körnung; dichter Knochen um das Innenohr
  plastisch(c, G.knochen, FB.knochen, [-18, -24, 42, 25], { rand: 1.6, glanz: .25 });
  c.save(); c.clip(G.knochen); const [fx, fy, fr] = G.felsenbein, fg = c.createRadialGradient(fx, fy, 1, fx, fy, fr); fg.addColorStop(0, 'rgba(255,252,240,.75)'); fg.addColorStop(.7, 'rgba(255,250,235,.35)'); fg.addColorStop(1, 'rgba(255,250,235,0)');
  c.fillStyle = fg; c.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
  for (let i = 0; i < 1400; i++) { const x = -18 + R() * 60, y = -25 + R() * 50; c.fillStyle = R() < .55 ? 'rgba(120,100,60,.16)' : 'rgba(255,255,250,.35)'; c.fillRect(x, y, .28, .22); }
  for (const [x, y, rx, ry] of [[-13.2, -11.6, 1.1, .8], [-11.2, -12.8, .9, .7], [-9.4, -11.4, .8, .7], [-12.4, -9.4, .7, .6], [-10.4, -9.6, .6, .5], [-7.8, -12.6, .6, .5], [-14, 9.2, .7, .5], [-11.6, 10.2, .6, .45]]) {
    const p = ellipse(x, y, rx, ry, .3), zg = c.createRadialGradient(x - rx * .3, y - ry * .3, .05, x, y, rx); zg.addColorStop(0, "rgba(120,95,55,.55)"); zg.addColorStop(1, "rgba(200,180,140,.25)"); c.fillStyle = zg; c.fill(p); c.strokeStyle = 'rgba(120,100,60,.45)'; c.lineWidth = .12; c.stroke(p); } /* Warzenfortsatz-Zellen (Luft) */
  c.strokeStyle = FB.knochenLinie; c.lineWidth = .16; c.stroke(G.knochen); c.restore();
  // Knorpel des äußeren Gehörgangs mit Ohrschmalzdrüsen
  plastisch(c, G.knorpelGang, FB.knorpel, [-26, -8, -16.5, 7.4], { rand: .7, glanz: .2, linie: 'rgba(150,130,80,.6)', lw: .1 });
  // Gehörgang (Luft) mit Hautauskleidung, Härchen und Drüsen
  const lf = luft(); plastisch(c, G.gang, lf, [-27, -6, 3, 6], { rand: 1.3, glanz: false, tiefe: dk ? 1.6 : .8 });
  c.save(); c.strokeStyle = '#e2a48c'; c.lineWidth = .55; c.stroke(G.gang); c.restore();
  c.save(); c.clip(G.gang); c.strokeStyle = dk ? 'rgba(80,60,50,.9)' : 'rgba(90,60,45,.75)'; c.lineWidth = .09;
  for (let x = -26.5; x < -17; x += .75) { const yo = lerp(-4.6, -5.5, (x + 26.5) / 10), yu = lerp(4.4, 4.7, (x + 26.5) / 10), k = Math.sin(x * 3.1) * .25;
    c.beginPath(); c.moveTo(x, yo); c.quadraticCurveTo(x + .3, yo + .7, x + .6 + k, yo + 1.2); c.stroke(); c.beginPath(); c.moveTo(x + .3, yu); c.quadraticCurveTo(x + .6, yu - .7, x + .9 - k, yu - 1.15); c.stroke(); } c.restore();
  c.fillStyle = 'rgba(196,140,40,.75)'; for (let x = -25.8; x < -17.5; x += 1.5) { c.beginPath(); c.ellipse(x, -6.1 - (x % 2 ? .1 : 0), .32, .22, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + .6, 5.75, .32, .22, 0, 0, TAU); c.fill(); }
  // Paukenhöhle (Luft) mit Schleimhaut
  plastisch(c, G.pauke, lf, [-3, -11, 6.5, 6.7], { rand: .9, glanz: false, tiefe: dk ? 1.5 : .8 });
  c.save(); c.strokeStyle = FB.schleim; c.lineWidth = .22; c.stroke(G.pauke); c.restore();
  // Ohrtrompete: knöcherner Teil offen, knorpeliger Teil als Spalt (öffnet sich beim Schlucken)
  roehre(c, G.tube, u => lerp(2.2, 3.2, u), ['#f4c3bd', '#e29a95', '#b86e6a']);
  c.lineCap = 'round'; c.strokeStyle = lf[2]; for (let i = 0; i < G.tube.length - 1; i++) { const u = i / (G.tube.length - 1); c.lineWidth = u < .28 ? lerp(1.2, .7, u / .28) : .26; c.beginPath(); c.moveTo(...G.tube[i]); c.lineTo(...G.tube[i + 1]); c.stroke(); }
  // innerer Gehörgang (Kanal im Knochen) mit Hör- und Gleichgewichtsnerv
  plastisch(c, G.innererGang, ['#d9cdb2', '#c9b994', '#a89670'], [14, -4, 42, 3], { rand: .6, glanz: false, linie: 'rgba(110,95,60,.6)', lw: .1 });
  // Innenohr: Knochenkapsel-Schatten, dann Lymphe
  const kanalRand = (P, w) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(120,95,55,.38)'; c.lineWidth = w + .7; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
  [G.bogenO, G.bogenH, G.bogenS].forEach(P => kanalRand(P, 1.0)); kanalRand(G.schneckeBasis, 1.6); kanalRand(G.zumRund, 1.1);
  { const [x, y, rx, ry] = G.vorhof; c.fillStyle = 'rgba(120,95,55,.38)'; c.fill(ellipse(x, y, rx + .35, ry + .35)); }
  c.save(); c.globalAlpha = .82; roehre(c, G.bogenH, () => .95, FB.lymphe, { versatz: .1 }); c.restore();       /* hinterer Bogengang liegt weiter hinten */
  const sP = G.bogenS, sHinten = sP.filter(q => q[1] < -6.3), sVorn = sP.filter(q => q[1] >= -6.3);
  c.save(); c.globalAlpha = .82; roehre(c, sHinten, () => .9, FB.lymphe, { versatz: .1 }); c.restore();
  roehre(c, G.bogenO, () => 1.0, FB.lymphe, { versatz: .1 });
  roehre(c, sVorn, () => .9, FB.lymphe, { versatz: .1 });
  G.ampullen.forEach(([x, y, rx, ry, r]) => plastisch(c, ellipse(x, y, rx, ry, r), FB.lymphe, [x - rx, y - ry, x + rx, y + ry], { rand: .25, glanz: .5, linie: 'rgba(70,120,130,.6)', lw: .08 }));
  { const [x, y, rx, ry] = G.vorhof, p = ellipse(x, y, rx, ry); plastisch(c, p, FB.lymphe, [x - rx, y - ry, x + rx, y + ry], { rand: .5, glanz: .45, linie: 'rgba(70,120,130,.7)', lw: .1 });
    c.fillStyle = 'rgba(230,200,210,.85)'; c.strokeStyle = 'rgba(150,100,120,.7)'; c.lineWidth = .07; const u = ellipse(x - .3, y - .9, .95, .7, .4), sa = ellipse(x + .1, y + 1.0, .8, .62, -.3); c.fill(u); c.stroke(u); c.fill(sa); c.stroke(sa); } /* Vorhofsäckchen */
  roehre(c, G.zumRund, () => 1.0, FB.lymphe, { versatz: .1 }); roehre(c, G.schneckeBasis, u => lerp(1.4, 1.6, u), FB.lymphe, { versatz: .12 });
  { const { P, W } = G.schnecke, n = P.length; c.fillStyle = 'rgba(120,95,55,.38)'; c.beginPath(); c.arc(...G.schneckeM, G.schneckeR0 + 1.25, 0, TAU); c.fill();
    { const [sx, sy] = G.schneckeM, kg = c.createRadialGradient(sx - 1.6, sy - 1.8, .3, sx, sy, G.schneckeR0 + .9); kg.addColorStop(0, "#fbf5e4"); kg.addColorStop(.7, "#e6d7b3"); kg.addColorStop(1, "#c8b68d"); c.fillStyle = kg; c.beginPath(); c.arc(sx, sy, G.schneckeR0 + .8, 0, TAU); c.fill(); }     /* Knochenkapsel der Schnecke */
    for (let i = n - 2; i >= 0; i -= 1) { c.lineCap = 'round'; c.strokeStyle = "rgba(95,120,120,.75)"; c.lineWidth = W[i] * 1.2; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[i + 1]); c.stroke(); }
    for (let i = n - 2; i >= 0; i -= 1) { c.strokeStyle = FB.lymphe[1]; c.lineWidth = W[i]; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[i + 1]); c.stroke(); }
    for (let i = n - 2; i >= 0; i -= 1) { c.strokeStyle = FB.lymphe[0]; c.lineWidth = W[i] * .38; c.beginPath(); c.moveTo(P[i][0] - W[i] * .14, P[i][1] - W[i] * .14); c.lineTo(P[i + 1][0] - W[i] * .14, P[i + 1][1] - W[i] * .14); c.stroke(); }
    c.strokeStyle = 'rgba(150,90,110,.7)'; c.lineWidth = .1; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); /* Schneckengang mit Basilarmembran */
    c.strokeStyle = 'rgba(200,160,70,.55)'; c.lineWidth = .07; for (let i = 6; i < n; i += 7) { const [x, y] = P[i]; c.beginPath(); c.moveTo(...G.schneckeM); c.lineTo(lerp(G.schneckeM[0], x, .85), lerp(G.schneckeM[1], y, .85)); c.stroke(); } /* Nervenfasern aus der Schneckenspindel */
    c.fillStyle = 'rgba(245,236,205,.95)'; c.beginPath(); c.ellipse(...G.schneckeM, .7, .9, 0, 0, TAU); c.fill(); }
  roehre(c, G.nervGleich, u => lerp(.7, 1.1, u), FB.nerv, { versatz: .08 });
  roehre(c, G.nerv, u => lerp(1.4, 2.5, kl(u * 2)), FB.nerv, { versatz: .12 });
  c.strokeStyle = 'rgba(170,140,60,.5)'; c.lineWidth = .08; for (const d of [-.6, 0, .6]) { c.beginPath(); G.nerv.forEach((q, i) => { const w = lerp(.5, 1, kl(i / G.nerv.length * 2)); i ? c.lineTo(q[0], q[1] + d * w) : c.moveTo(q[0], q[1] + d * w); }); c.stroke(); }
  // Trommelfellring (Faserknorpel im Knochenfalz)
  for (const [x, y] of [[-2.65, -4.75], [2.7, 4.7]]) { c.fillStyle = '#d7c8a6'; c.beginPath(); c.ellipse(x, y, .45, .35, .9, 0, TAU); c.fill(); }
  // Aufhängebänder der Knöchelchen
  c.strokeStyle = 'rgba(160,130,90,.8)'; c.lineWidth = .12; c.beginPath(); c.moveTo(-1.4, -8.5); c.lineTo(-1.6, -10.75); c.moveTo(3.45, -9.15); c.lineTo(5.6, -9.95); c.stroke();
  c.restore();
  // Ohrmuschel
  ohrmuschel(c); };

const ohrmuschel = c => { c.save(); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 12; c.shadowOffsetX = -3; c.shadowOffsetY = 5; c.fillStyle = FB.haut[1]; c.fill(G.muschel); c.restore();
  plastisch(c, G.muschel, FB.haut, [-46.5, -32, -26, 29.5], { rand: 1.6, glanz: .3 });
  const linie = (P, f, w, dx = 0, dy = 0) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; const p = new Path2D(); kurve(P.map(q => [q[0] + dx, q[1] + dy]), false, p); c.stroke(p); };
  c.save(); c.clip(G.muschel);
  // Kahnförmige Grube (zwischen Leiste und Gegenleiste) dunkler, Leiste als gerollter Rand
  linie(G.leisteInnen, 'rgba(150,80,60,.30)', 3.2, .9, 0); linie(G.leisteInnen, 'rgba(120,60,45,.45)', 1.0, .35, .1); linie(G.leisteInnen, 'rgba(255,240,230,.55)', .7, -.9, -.3);
  // Gegenleiste mit oberen Schenkeln, dreieckige Grube
  c.fillStyle = 'rgba(150,80,60,.22)'; c.fill(G.dreieck);
  linie(G.gegenleiste, 'rgba(255,236,225,.55)', 2.4, -.4, -.2); linie(G.gegenleiste, 'rgba(130,65,50,.35)', .8, 1.2, .3); linie(G.gegenleisteU, 'rgba(255,236,225,.45)', 1.4, 0, -.3); linie(G.gegenleisteU, 'rgba(130,65,50,.3)', .6, 0, .7);
  // Ohrmuschelhöhle (Concha) führt in den Gehörgang: zum Eingang hin tiefer Schatten
  const cg = c.createRadialGradient(-26.6, 0, .5, -29.2, 0, 9.5); cg.addColorStop(0, 'rgba(60,25,20,.82)'); cg.addColorStop(.35, 'rgba(120,55,45,.45)'); cg.addColorStop(1, 'rgba(170,90,70,.12)'); c.fillStyle = cg; c.fill(G.concha);
  c.strokeStyle = 'rgba(120,60,45,.4)'; c.lineWidth = .3; c.stroke(G.concha);
  linie(G.crusHelicis, 'rgba(255,236,225,.6)', 1.6, -.2, -.3); linie(G.crusHelicis, 'rgba(130,65,50,.4)', .5, .3, .7);
  // Ecke (Tragus) und Gegenecke (Antitragus), Ohrläppchen weich
  plastisch(c, G.tragus, ['#f8e2d3', '#e9bfa6', '#c48e74'], [-29.2, 2.2, -26.4, 9.1], { rand: .6, glanz: .45, linie: 'rgba(130,70,50,.45)', lw: .12 });
  plastisch(c, G.antitragus, ['#f8e2d3', '#e9bfa6', '#c48e74'], [-36, 7.8, -30.8, 12.6], { rand: .5, glanz: .4, linie: 'rgba(130,70,50,.4)', lw: .12 });
  const lg = c.createRadialGradient(-35.1, 24, 1, -35.1, 24, 6); lg.addColorStop(0, 'rgba(255,215,205,.4)'); lg.addColorStop(1, 'rgba(255,215,205,0)'); c.fillStyle = lg; c.fillRect(-42, 17, 14, 14);
  c.restore(); c.strokeStyle = FB.hautLinie; c.lineWidth = .16; c.stroke(G.muschel); };

// bewegliche Teile im Schnitt: Trommelfell, Knöchelchen, rundes Fenster; st = { th (Drehwinkel), rund (Auswölbung mm) }
const schnittBewegt = (c, s, st = {}) => { const th = st.th || 0, T = [-2.6, -4.75], B = [2.7, 4.7], U = dreh([1.32, .34], th), dk = L.dunkel();
  // Trommelfell: trichterförmig, Nabel am Ende des Hammergriffs
  const tf = new Path2D(); tf.moveTo(...T); tf.quadraticCurveTo(lerp(T[0], U[0], .5) - .55, lerp(T[1], U[1], .5) + .3, U[0], U[1]); tf.quadraticCurveTo(lerp(U[0], B[0], .5) - .6, lerp(U[1], B[1], .5) + .1, B[0], B[1]);
  c.lineCap = 'round'; c.strokeStyle = 'rgba(90,80,70,.55)'; c.lineWidth = .5; c.stroke(tf); c.strokeStyle = FB.trommel; c.lineWidth = .32; c.stroke(tf); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .08; c.stroke(tf);
  // Hammer und Amboss drehen sich gemeinsam um die Achse, der Steigbügel wird wie ein Kolben verschoben
  const knochen = (p, box, rot, dx, regel) => { c.save(); if (rot) { c.translate(...ACHSE); c.rotate(rot); c.translate(-ACHSE[0], -ACHSE[1]); } if (dx) c.translate(dx, 0);
    c.strokeStyle = FB.knoechelLinie; c.lineWidth = .2; c.lineJoin = "round"; c.stroke(p); plastisch(c, p, FB.knoechel, box, { rand: .45, glanz: .55, regel }); c.restore(); };
  knochen(ambossPfad, [-.3, -9.3, 3.6, -1.4], th); knochen(hammerPfad, [-2.9, -8.7, 1.5, .6], th);
  c.save(); c.translate(...ACHSE); c.rotate(th); c.translate(-ACHSE[0], -ACHSE[1]); c.strokeStyle = 'rgba(110,85,50,.7)'; c.lineWidth = .07;
  c.beginPath(); c.moveTo(-.12, -8.1); c.quadraticCurveTo(-.36, -7.2, -.1, -6.35); c.stroke(); c.restore(); /* Hammer-Amboss-Gelenk */
  const L0 = [3.1, -1.75], L1 = dreh(L0, th), sdx = L1[0] - L0[0];
  knochen(steigPfad, [3.3, -3.2, 7.0, .1], 0, sdx, "evenodd");
  // Ringband um die Fußplatte
  c.strokeStyle = 'rgba(200,160,120,.9)'; c.lineWidth = .12; c.beginPath(); c.moveTo(6.72 + sdx, -3.3); c.lineTo(6.72 + sdx, -3.15); c.moveTo(6.72 + sdx, .1); c.lineTo(6.72 + sdx, .3); c.stroke();
  // rundes Fenster: Membran wölbt sich gegenläufig zum Steigbügel
  const rw = new Path2D(); rw.moveTo(6.32, 3.12); rw.quadraticCurveTo(6.32 - (st.rund || 0) * 2.2, 3.88, 6.32, 4.62);
  c.strokeStyle = "rgba(90,50,60,.8)"; c.lineWidth = .26; c.stroke(rw); c.strokeStyle = "#e7a9b4"; c.lineWidth = .15; c.stroke(rw); return { U, sdx }; };

// ---------- Schallweg: Stationen ----------
const STATIONEN = [['Ohrmuschel', 'fängt den Schall auf'], ['Gehörgang', 'leitet die Schallwellen nach innen'], ['Trommelfell', 'schwingt mit'], ['Hammer, Amboss, Steigbügel', 'übertragen und verstärken die Schwingung'],
  ['ovales Fenster', 'Steigbügel drückt in die Flüssigkeit'], ['Schnecke', 'Flüssigkeit schwingt, Haarzellen werden gereizt'], ['Hörnerv', 'leitet Nervenimpulse zum Gehirn']];
const WEG = abtasten([[-60, -6], [-44, -3], [-30, -1], [-20, -.2], [-8, 0], [0.4, .2], [1.0, -1.2], [2.6, -2.6], [4.6, -2.2], [6.8, -1.6], [8.9, -.4], [10.4, 2.6], [12, 5.8], [15.4, 6.2], [17.4, 2.7],
  [16.4, -.4], [14.8, 2.6], [15.8, 1.4], [19, -.9], [26, -1.7], [36, -1.6], [44, -1.4]], 10);
const WEG_L = laengen(WEG);
const WEG_ST = [0, .16, .27, .34, .40, .5, .72];                    /* Anteil des Weges, an dem eine Station beginnt */

// ---------- Schnecke abgerollt ----------
const F_MIN = 20, F_MAX = 20000;
const ortVonF = f => kl(Math.log10(f / 165.4 + .88) / 2.1);          /* Greenwood: Abstand von der Spitze (0…1) */
const fVonOrt = x => 165.4 * (Math.pow(10, 2.1 * x) - .88);
const fText = f => (f >= 1000 ? z(f / 1000, f >= 10000 || f % 1000 === 0 ? 0 : 1) + ' kHz' : Math.round(f) + ' Hz');
const BEISPIELE_F = [[50, 'Brummen (50 Hz)'], [120, 'Männerstimme (120 Hz)'], [440, 'Kammerton a¹ (440 Hz)'], [1000, '1 000 Hz'], [3000, 'Pfeifen (3 kHz)'], [8000, 'Vogelzwitschern (8 kHz)'], [15000, 'hohes Fiepen (15 kHz)']];

// ---------- Lautstärke (gerundete Richtwerte, siehe Kopf) ----------
const LAUT = [[0, 'Hörschwelle', 'gerade eben hörbar'], [10, 'Blätterrauschen, Atmen', ''], [30, 'Flüstern', ''], [45, 'leises Zimmer, Kühlschrank', ''], [60, 'normales Gespräch', ''],
  [70, 'Staubsauger, laute Klasse', ''], [80, 'starker Straßenverkehr', ''], [85, 'laute Pausenhalle', 'ab hier bei Dauerbelastung schädlich'], [90, 'Rasenmäher, Lkw', ''],
  [100, 'Disco, Kopfhörer sehr laut', ''], [110, 'Rockkonzert vor der Bühne', ''], [120, 'Martinshorn aus der Nähe, Kettensäge', 'Schmerzschwelle beginnt'], [130, 'Silvesterböller in wenigen Metern', ''], [140, 'Düsenflugzeug beim Start (30 m)', 'Knall: sofortiger Schaden möglich']];
const dbFarbe = d => (d < 70 ? '#16a34a' : d < 85 ? '#ca8a04' : d < 100 ? '#ea580c' : d < 120 ? '#dc2626' : '#991b1b');
const zeitText = d => { if (d < 85) return 'unbedenklich für das Gehör (aber störend, macht Stress)'; if (d >= 120) return 'schon nach Sekunden schädlich – sofort Abstand halten oder Ohren schützen'; const t = 8 * 3600 / Math.pow(2, (d - 85) / 3);
  return 'höchstens ' + (t >= 3600 ? z(t / 3600, t % 3600 ? 1 : 0) + ' h' : t >= 60 ? Math.round(t / 60) + ' min' : Math.max(1, Math.round(t)) + ' s') + ' am Tag ohne Gehörschutz'; };

L.versuch({ id: 'ohr', fach: 'biologie', bereich: 'Mensch', icon: '👂', titel: 'Ohr: Bau und Hören', jg: '5–8',
  stichworte: 'Ohr Hören Ohrmuschel Gehörgang Trommelfell Hammer Amboss Steigbügel Gehörknöchelchen Paukenhöhle Mittelohr Innenohr Außenohr ovales Fenster rundes Fenster Schnecke Basilarmembran Haarzellen Hörnerv Ohrtrompete Eustachische Röhre Bogengänge Gleichgewicht Gleichgewichtssinn Drehschwindel Lautstärke Dezibel Lärm Hörschaden Tinnitus Frequenz Tonhöhe Sinnesorgan',
  kurz: 'Schnitt durch das Ohr: Teile antippen, den Weg des Schalls vom Trommelfell über die Gehörknöchelchen bis zur Schnecke verfolgen, die abgerollte Schnecke mit hohen und tiefen Tönen erkunden, Lautstärken auf der Dezibel-Skala einordnen und den Gleichgewichtssinn untersuchen.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['202108_Ear_structure.svg.png', 'Ohr im Schnitt'], ['Anatomy_of_the_Human_Ear_blank.svg.png', 'Ohr im Schnitt (ohne Beschriftung)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(); let c = C.ctx;
    let ansicht = 'bau', wahl = null, bereiche = true, zeit = 0, laeuft = true, tempo = .6, ph = 0, wegT = 0, freq = 1000, tonAn = false, dbW = 60, schaden = false, drehOmega = 0, relW = 0, drehT = 0, neig = 0, neigZiel = 0;
    const gesehen = new Set(), freqGetestet = new Set(), dbGesehen = new Set(); let stoppGesehen = false, schallZeit = 0;
    let boxen = [], tipp = null;
    const cache = new Map();
    const statisch = (key, w, hh, fn) => { const d = devicePixelRatio || 1, k = key + '|' + Math.round(w) + 'x' + Math.round(hh) + '|' + d + '|' + L.dunkel(); let b = cache.get(k);
      if (!b) { b = document.createElement('canvas'); b.width = Math.max(1, Math.round(w * d)); b.height = Math.max(1, Math.round(hh * d)); const k2 = b.getContext('2d'); k2.scale(d, d); fn(k2); if (cache.size > 12) cache.delete(cache.keys().next().value); cache.set(k, b); }
      return b; };
    // Ton (Sinus, leise) für die abgerollte Schnecke
    let ac = null, osc = null, gain = null;
    const tonStell = () => { try { if (tonAn && ansicht === 'schnecke') { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (!osc) { osc = ac.createOscillator(); gain = ac.createGain(); gain.gain.value = 0; osc.connect(gain).connect(ac.destination); osc.start(); }
        osc.frequency.setTargetAtTime(freq, ac.currentTime, .02); gain.gain.setTargetAtTime(freq > 12000 ? .06 : .045, ac.currentTime, .05); } else if (gain) gain.gain.setTargetAtTime(0, ac.currentTime, .03); } catch (e) {} };
    v.ende.push(() => { try { osc && osc.stop(); ac && ac.close(); } catch (e) {} });

    // ---------- Ansicht: Schnitt (Bau und Schallweg) ----------
    const MM = { x0: -50, x1: 55, y0: -52, y1: 53 };
    /* Lage des Schnitts (Hauptbild) und der Lupe – für Zeichnen und Antippen gleich */
    const lage = (W, Hh, k) => { const breit = W > 900, sw = breit ? W * .64 : W, sh = breit ? Hh : Hh * .62, top = 78 * k;
      const s = Math.min((sw - 20) / (MM.x1 - MM.x0), (sh - top - 8) / (MM.y1 - MM.y0)), ox = 10 + (sw - 20 - (MM.x1 - MM.x0) * s) / 2 - MM.x0 * s, oy = top + (sh - top - 8 - (MM.y1 - MM.y0) * s) / 2 - MM.y0 * s;
      const A = { breit, sw, sh, s, ox, oy };
      if (breit) { const rx = sw + 6, rw = W - rx - 16 * k, lh = Math.min(Hh * .52, rw * 1.2), ly = 52 * k, ih = lh - 30 * k, ls = Math.min(rw / 14, ih / 18.8), cx = 2.2, cy = -2.3;
        A.lupe = { x: rx, y: ly, w: rw, h: lh, s: ls, X0: cx - rw / 2 / ls, X1: cx + rw / 2 / ls, Y0: cy - ih / 2 / ls - 30 * k / ls, Y1: cy + ih / 2 / ls }; A.lupe.ox = rx - A.lupe.X0 * ls; A.lupe.oy = ly - A.lupe.Y0 * ls; }
      return A; };
    const zeichneSchnitt = (W, Hh, k, mitWeg) => {
      const A = lage(W, Hh, k), { sw, sh, s, ox, oy } = A;
      const X = x => ox + x * s, Y = y => oy + y * s;
      // statisches Bild aus dem Zwischenspeicher
      const bx0 = -48, by0 = -45, bx1 = 40, by1 = 46, img = statisch('schnitt|' + s.toFixed(3), (bx1 - bx0) * s, (by1 - by0) * s, k2 => { k2.scale(s, s); k2.translate(-bx0, -by0); schnittStatisch(k2, s); });
      c.drawImage(img, X(bx0), Y(by0), (bx1 - bx0) * s, (by1 - by0) * s);
      const st = bewegung(mitWeg);
      // Schallwellen in der Luft und im Gehörgang
      if (mitWeg) schallwellen(X, Y, s, st);
      c.save(); c.translate(ox, oy); c.scale(s, s); schnittBewegt(c, s, st);
      if (mitWeg) { innenWelle(st); impulse(st); }
      c.restore();
      if (wahl && TEIL_PFAD[wahl]) { c.save(); c.translate(ox, oy); c.scale(s, s); if (['hammer', 'amboss'].includes(wahl)) { c.translate(...ACHSE); c.rotate(st.th); c.translate(-ACHSE[0], -ACHSE[1]); } if (wahl === 'steigbuegel') c.translate(st.sdx || 0, 0);
        c.strokeStyle = M.fach(); c.lineWidth = 2.6 / s; c.setLineDash([6 / s, 4 / s]); c.stroke(TEIL_PFAD[wahl]); c.restore(); }
      // Bereiche Außen-, Mittel-, Innenohr als Klammern über dem Schnitt
      if (bereiche) { const yb = 70 * k; [["aussen", -46.2, -2.6], ['mittel', -2.6, 6.8], ['innen', 6.8, 38]].forEach(([b, a, e]) => { const f = { aussen: M.hd('#b45309', '#fbbf24'), mittel: M.hd('#0f766e', '#2dd4bf'), innen: M.hd('#6d28d9', '#c4b5fd') }[b];
        c.strokeStyle = f; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(a) + 2, yb + 8); c.lineTo(X(a) + 2, yb); c.lineTo(X(e) - 2, yb); c.lineTo(X(e) - 2, yb + 8); c.stroke();
        M.text(c, BEREICH[b], (X(a) + X(e)) / 2, yb - 6, { stufe: 'schild', al: 'center', farbe: f, halo: true, k }); }); }
      return { s, ox, oy, X, Y, st, sw, sh, A }; };
    // Bewegung der Knöchelchen: Drehwinkel aus der Phase (stark übertrieben, damit man sie sieht)
    const bewegung = mitWeg => { if (!mitWeg) return { th: 0, rund: 0, sdx: 0 }; const a = Math.sin(ph) * .05 * sm((wegT - .2) / .1), th = a, L1 = dreh([3.1, -1.75], th);
      return { th, rund: (L1[0] - 3.1) * .9, sdx: L1[0] - 3.1, a }; };
    const schallwellen = (X, Y, s, st) => { const dk = L.dunkel(), f = dk ? '125,211,252' : '29,78,216';
      c.save(); c.beginPath(); c.rect(X(-80), Y(-60), X(-24) - X(-80), Y(60) - Y(-60)); c.clip();
      for (let i = 0; i < 6; i++) { const r = ((ph / TAU * 9 + i * 7) % 42) + 4, a = .55 * (1 - r / 46); c.strokeStyle = `rgba(${f},${a.toFixed(3)})`; c.lineWidth = 3; c.beginPath(); c.arc(X(-78), Y(-3), r * s * 1.0, -.6, .6); c.stroke(); } c.restore();
      c.save(); c.translate(X(0), Y(0)); c.scale(s, s); c.clip(G.gang);
      for (let x = -28; x < 3; x += .5) { const q = Math.sin(x * .55 - ph * 1.0); if (q < .2) continue; c.fillStyle = `rgba(${f},${(.32 * (q - .2)).toFixed(3)})`; c.fillRect(x, -6, .5, 12); } c.restore(); };
    const innenWelle = st => { if (wegT < .45) return; const { P, W } = G.schnecke, n = P.length, dk = L.dunkel(), sicht = sm((wegT - .45) / .08);
      c.save(); c.globalAlpha = sicht; c.lineCap = 'round';
      const band = (Q, Wf, off) => { for (let i = 0; i < Q.length - 1; i++) { const q = Math.sin(i * .5 - ph * 1.2 + off); if (q < .3) continue; c.strokeStyle = `rgba(${dk ? '96,165,250' : '37,99,235'},${(.55 * (q - .3)).toFixed(3)})`; c.lineWidth = Wf(i) * .8; c.beginPath(); c.moveTo(...Q[i]); c.lineTo(...Q[i + 1]); c.stroke(); } };
      band(G.schneckeBasis, () => 1.3, 0); band(P.slice(0, 160), i => W[i], -4);
      const [x, y, rx, ry] = G.vorhof, q = .5 + .5 * Math.sin(-ph * 1.2 + 2); c.fillStyle = `rgba(${dk ? '96,165,250' : '37,99,235'},${(.25 * q).toFixed(3)})`; c.fill(ellipse(x, y, rx * .9, ry * .9)); c.restore(); };
    const impulse = st => { if (wegT < .62) return; const P = G.nerv, Lg = laengen(P); c.fillStyle = M.hd('#c2410c', '#fbbf24');
      for (let i = 0; i < 5; i++) { const u = ((zeit * .35 + i * .2) % 1); const [x, y] = amWeg(P, Lg, u); c.beginPath(); c.arc(x, y, .55, 0, TAU); c.fill(); } };

    const lupe = (Lp, k, st) => { const { x, y, w, h: hh, s, ox, oy, X0: LX0, X1: LX1, Y0: LY0, Y1: LY1 } = Lp;
      const img = statisch('lupe|' + s.toFixed(3) + '|' + LX0.toFixed(2) + '|' + LY0.toFixed(2), (LX1 - LX0) * s, (LY1 - LY0) * s, k2 => { k2.scale(s, s); k2.translate(-LX0, -LY0); schnittStatisch(k2, s); });
      M.bildfeld(c, x, y, w, hh, () => { c.drawImage(img, ox + LX0 * s, oy + LY0 * s, (LX1 - LX0) * s, (LY1 - LY0) * s); c.save(); c.translate(ox, oy); c.scale(s, s); schnittBewegt(c, s, st); if (ansicht === 'schall') innenWelle(st); c.restore();
        if (wahl && TEIL_PFAD[wahl]) { c.save(); c.translate(ox, oy); c.scale(s, s); if (['hammer', 'amboss'].includes(wahl)) { c.translate(...ACHSE); c.rotate(st.th); c.translate(-ACHSE[0], -ACHSE[1]); } if (wahl === 'steigbuegel') c.translate(st.sdx || 0, 0);
          c.strokeStyle = M.fach(); c.lineWidth = 2.6 / s; c.setLineDash([6 / s, 4 / s]); c.stroke(TEIL_PFAD[wahl]); c.restore(); }
        const ziele = [['hammer', -4.2, -10.6, 'left'], ['amboss', 4.4, -10.9, 'left'], ['steigbuegel', 4.0, 1.3, 'center'], ['oval', 8.6, -5.4, 'center'], ['rund', 8.4, 5.6, 'center'], ['trommelfell', -4.2, 2.6, 'left'], ['pauke', 2.4, 6.4, 'center']];
        for (const [id, lx, ly, al] of ziele) { const T = TEILE[id], a = id === 'trommelfell' ? [-.9, -1.9] : id === 'pauke' ? [3.6, 4.4] : T.lupe || T.a, ax = ox + (a[0] + (id === 'steigbuegel' || id === 'oval' ? st.sdx || 0 : 0)) * s, ay = oy + a[1] * s;
          const b = M.beschriftung(c, T.name, ax, ay, ox + lx * s, oy + ly * s, { al, aktiv: wahl === id, k }); boxen.push([id, b]); } }, { titel: "Lupe: Mittelohr vergrößert", k });
      return s; };

    // ---------- Ansicht: Schnecke abgerollt ----------
    const zeichneSchnecke = (W, Hh, k) => { const dk = L.dunkel(), x0 = 120 * k, x1 = W - 60 * k, cy = Hh * .46, H0 = Math.min(150 * k, Hh * .2), x = u => lerp(x0, x1, u);
      const up = 1 - ortVonF(freq), hw = u => lerp(H0, H0 * .55, u);                          /* up = Ort von der Basis (0) zur Spitze (1) */
      const env = u => (u <= up ? Math.exp(-Math.pow((up - u) / Math.max(.12, up * .55), 2) * 1.4) : Math.exp(-Math.pow((u - up) / .035, 2)));
      const phase = u => 26 * Math.pow(u / Math.max(.02, up), 1.4);
      const aus = u => H0 * .42 * env(u) * Math.sin(ph * 1.3 - phase(u)) * sm(u / .02);
      // Knochenwand
      const wand = new Path2D(); wand.moveTo(x(0), cy - hw(0) - 14 * k); for (let i = 0; i <= 60; i++) { const u = i / 60; wand.lineTo(x(u), cy - hw(u) - 14 * k); } wand.arc(x(1), cy, hw(1) + 14 * k, -Math.PI / 2, Math.PI / 2);
      for (let i = 60; i >= 0; i--) { const u = i / 60; wand.lineTo(x(u), cy + hw(u) + 14 * k); } wand.closePath();
      plastisch(c, wand, FB.knochen, [x0, cy - H0 - 20, x1, cy + H0 + 20], { rand: 10 * k, glanz: .25, linie: FB.knochenLinie, lw: 1.2 });
      const innen = new Path2D(); innen.moveTo(x(0), cy - hw(0)); for (let i = 0; i <= 60; i++) { const u = i / 60; innen.lineTo(x(u), cy - hw(u)); } innen.arc(x(1), cy, hw(1), -Math.PI / 2, Math.PI / 2);
      for (let i = 60; i >= 0; i--) { const u = i / 60; innen.lineTo(x(u), cy + hw(u)); } innen.closePath();
      plastisch(c, innen, FB.lymphe, [x0, cy - H0, x1, cy + H0], { rand: 8 * k, glanz: .3, linie: 'rgba(70,120,130,.8)', lw: 1 });
      // Druckwelle in der Flüssigkeit (Vorhoftreppe oben, Paukentreppe unten)
      c.save(); c.clip(innen); for (let i = 0; i < 160; i++) { const u = i / 160, q = Math.sin(u * 40 - ph * 1.3); if (q < .4) continue; c.fillStyle = `rgba(${dk ? '96,165,250' : '37,99,235'},${(.14 * (q - .4) * (1 - u * .6)).toFixed(3)})`; c.fillRect(x(u), cy - H0, (x1 - x0) / 160 + 1, H0 * 2); } c.restore();
      // Schneckengang mit Basilarmembran (endet vor der Spitze: Schneckenloch)
      const uE = .965, bm = [], dm = []; for (let i = 0; i <= 240; i++) { const u = i / 240 * uE; bm.push([x(u), cy + 8 * k + aus(u)]); dm.push([x(u), cy - 10 * k + aus(u) * .8]); }
      c.beginPath(); dm.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); for (let i = bm.length - 1; i >= 0; i--) c.lineTo(...bm[i]); c.closePath();
      c.fillStyle = dk ? 'rgba(244,190,205,.55)' : 'rgba(244,190,205,.75)'; c.fill(); c.strokeStyle = 'rgba(160,80,110,.7)'; c.lineWidth = 1; c.stroke();
      c.lineCap = 'round'; for (let i = 0; i < bm.length - 1; i++) { const u = i / 240 * uE; c.strokeStyle = '#a2486e'; c.lineWidth = lerp(1.6, 5, u) * k; c.beginPath(); c.moveTo(...bm[i]); c.lineTo(...bm[i + 1]); c.stroke(); }
      // Haarzellen: werden an der Stelle der größten Auslenkung gereizt
      for (let i = 2; i < 96; i++) { const u = i / 96 * uE, e = env(u), [hx, hy] = [x(u), cy + 8 * k + aus(u) - 5 * k], gl = e > .55;
        c.fillStyle = gl ? M.hd('#ea580c', '#fbbf24') : 'rgba(150,70,100,.55)'; c.beginPath(); c.arc(hx, hy, (gl ? 3 : 2) * k, 0, TAU); c.fill(); }
      // ovales Fenster mit Steigbügel, rundes Fenster
      const sx = -Math.sin(ph * 1.3) * 5 * k, h0 = hw(0), pw = 14 * k, oben = cy - h0 - 14 * k, unten = cy + h0 + 14 * k, o1 = cy - h0 * .86, o2 = cy - h0 * .24, r1 = cy + h0 * .3, r2 = cy + h0 * .86;
      for (const [a, b] of [[oben, o1], [o2, r1], [r2, unten]]) { const pl = new Path2D(); pl.rect(x0 - pw, a, pw + 2, b - a); plastisch(c, pl, FB.knochen, [x0 - pw, a, x0, b], { rand: 3 * k, glanz: .2, linie: FB.knochenLinie, lw: 1 }); } /* Knochenwand an der Basis */
      const fp = new Path2D(), fx = x0 - pw + 2 + sx; fp.roundRect(fx, o1 + 3, pw - 4, o2 - o1 - 6, 4); /* Fußplatte des Steigbügels im ovalen Fenster */
      const sy = (o1 + o2) / 2, kx = fx - 58 * k, sp = new Path2D(); sp.moveTo(fx, o1 + 5); sp.quadraticCurveTo(fx - 32 * k, o1 - 1, kx + 6 * k, sy - 6 * k); sp.lineTo(kx + 6 * k, sy + 6 * k); sp.quadraticCurveTo(fx - 28 * k, o2 + 6, fx, o2 - 5);
      sp.lineTo(fx, o2 - 17 * k); sp.quadraticCurveTo(fx - 20 * k, o2 - 13 * k, kx + 20 * k, sy + 1); sp.quadraticCurveTo(fx - 22 * k, o1 + 12 * k, fx, o1 + 17 * k); sp.closePath();
      c.strokeStyle = FB.knoechelLinie; c.lineWidth = 1.6; c.stroke(sp); plastisch(c, sp, FB.knoechel, [kx, o1, fx, o2], { rand: 2 * k, glanz: .5 });
      plastisch(c, fp, FB.knoechel, [fx, o1, fx + pw, o2], { rand: 2 * k, glanz: .5, linie: FB.knoechelLinie, lw: 1.2 });
      const kp = ellipse(kx + 2 * k, sy, 8 * k, 7 * k); plastisch(c, kp, FB.knoechel, [kx - 6 * k, sy - 7 * k, kx + 10 * k, sy + 7 * k], { rand: 2 * k, glanz: .5, linie: FB.knoechelLinie, lw: 1.2 });
      c.strokeStyle = 'rgba(150,100,110,.95)'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x0 - pw / 2, r1); c.quadraticCurveTo(x0 - pw / 2 + sx * 1.6, (r1 + r2) / 2, x0 - pw / 2, r2); c.stroke(); /* rundes Fenster wölbt sich gegenläufig */
      // Beschriftung
      const lb = (t, ax, ay, lx, ly, al = 'center') => M.beschriftung(c, t, ax, ay, lx, ly, { al, k, leicht: true });
      lb("Steigbügel im ovalen Fenster", kx, sy, kx - 20 * k, cy - H0 - 44 * k, "left");
      lb("rundes Fenster", x0 - pw / 2, (r1 + r2) / 2, x0 - 50 * k, cy + H0 + 40 * k, "left");
      lb('Vorhoftreppe (Lymphe)', x(.3), cy - hw(.3) * .6, x(.3), cy - H0 - 44 * k);
      lb('Paukentreppe (Lymphe)', x(.3), cy + hw(.3) * .6, x(.3), cy + H0 + 40 * k);
      lb('Schneckengang mit Basilarmembran und Haarzellen', x(.62), cy + 2 * k, x(.62), cy - H0 - 44 * k);
      lb('Schneckenloch (Spitze)', x(.985), cy, x(.93), cy + H0 + 40 * k);
      // Frequenzskala (Ort auf der Basilarmembran)
      const ay = cy + H0 + 74 * k; c.strokeStyle = M.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(x(0), ay); c.lineTo(x(1), ay); c.stroke();
      for (const f of [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50]) { const u = 1 - ortVonF(f); c.beginPath(); c.moveTo(x(u), ay - 5); c.lineTo(x(u), ay + 5); c.stroke(); M.text(c, fText(f), x(u), ay + 20 * k, { stufe: 'achse', al: 'center', k }); }
      M.text(c, 'Basis: hohe Töne', x(0), ay + 40 * k, { stufe: 'schild', al: 'left', k }); M.text(c, 'Spitze: tiefe Töne', x(1), ay + 40 * k, { stufe: 'schild', al: 'right', k });
      M.text(c, '≈ 35 mm', (x0 + x1) / 2, ay + 40 * k, { stufe: 'achse', al: 'center', k });
      // Basilarmembran von oben: schmal und steif an der Basis, breit und weich an der Spitze
      const by = ay + 62 * k; c.beginPath(); c.moveTo(x(0), by - 2 * k); c.lineTo(x(1), by - 9 * k); c.lineTo(x(1), by + 9 * k); c.lineTo(x(0), by + 2 * k); c.closePath();
      const bg = c.createLinearGradient(0, by - 9 * k, 0, by + 9 * k); bg.addColorStop(0, '#d98aa8'); bg.addColorStop(.5, '#b85a80'); bg.addColorStop(1, '#8a3a5c'); c.fillStyle = bg; c.fill();
      M.text(c, 'Basilarmembran von oben: an der Basis ≈ 0,1 mm breit und steif – an der Spitze ≈ 0,5 mm breit und weich', (x0 + x1) / 2, by + 28 * k, { stufe: 'hinweis', al: 'center', k });
      // Marke am Ort der größten Auslenkung
      const mx = x(up); c.strokeStyle = M.hd('#c2410c', '#fbbf24'); c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(mx, cy - H0 - 8 * k); c.lineTo(mx, ay); c.stroke(); c.setLineDash([]);
      M.schild(c, fText(freq) + ' · ' + z(up * 35, 0) + ' mm von der Basis', mx, cy - H0 - 20 * k, { al: 'center', aktiv: true, k });
      // eingerollte Schnecke klein (oben rechts) mit Ort
      const rx = W - 120 * k, ry = 74 * k, rs = 12 * k, n = G.schnecke.P.length, [scx, scy] = G.schneckeM;
      c.save(); c.translate(rx - scx * rs, ry - scy * rs); c.scale(rs, rs); c.lineCap = 'round';
      for (let i = n - 2; i >= 0; i--) { c.strokeStyle = FB.lymphe[2]; c.lineWidth = G.schnecke.W[i] * 1.25; c.beginPath(); c.moveTo(...G.schnecke.P[i]); c.lineTo(...G.schnecke.P[i + 1]); c.stroke(); }
      for (let i = n - 2; i >= 0; i--) { c.strokeStyle = FB.lymphe[1]; c.lineWidth = G.schnecke.W[i]; c.beginPath(); c.moveTo(...G.schnecke.P[i]); c.lineTo(...G.schnecke.P[i + 1]); c.stroke(); }
      const [px, py] = G.schnecke.P[Math.round(up * (n - 1))]; c.fillStyle = M.hd('#c2410c', '#fbbf24'); c.beginPath(); c.arc(px, py, .75, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .2; c.stroke(); c.restore();
      M.text(c, "eingerollt", rx, ry + 70 * k, { stufe: 'achse', al: 'center', k });
      return { x0, x1, cy, H0, ay }; };

    // ---------- Ansicht: Lautstärke und Gehörschäden ----------
    const zeichneLaerm = (W, Hh, k) => { const dk = L.dunkel(), sx = 60 * k, sy0 = 70 * k, sy1 = Hh - 40 * k, sb = 34 * k, yv = d => lerp(sy1, sy0, d / 140);
      // Skala als Säule mit Farbzonen
      const zonen = [[0, 70, '#16a34a'], [70, 85, '#ca8a04'], [85, 100, '#ea580c'], [100, 120, '#dc2626'], [120, 140, '#7f1d1d']];
      c.save(); L.rr(c, sx, sy0, sb, sy1 - sy0, sb / 2); c.clip(); for (const [a, b, f] of zonen) { const g = c.createLinearGradient(sx, 0, sx + sb, 0); g.addColorStop(0, M.mischen(f, '#fff', .25)); g.addColorStop(.5, f); g.addColorStop(1, M.mischen(f, '#000', .3)); c.fillStyle = g; c.fillRect(sx, yv(b), sb, yv(a) - yv(b)); } c.restore();
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; L.rr(c, sx, sy0, sb, sy1 - sy0, sb / 2); c.stroke();
      for (let d = 0; d <= 140; d += 10) { c.strokeStyle = M.farbe('muted'); c.beginPath(); c.moveTo(sx - 6, yv(d)); c.lineTo(sx, yv(d)); c.stroke(); M.text(c, String(d), sx - 10, yv(d) + 4, { stufe: 'achse', al: 'right', k }); }
      M.text(c, 'dB', sx + sb / 2, sy0 - 12 * k, { stufe: 'schild', al: 'center', k });
      // Beispiele als Schilder rechts der Säule
      const lx = sx + sb + 40 * k, liste = LAUT.map(([d, t]) => ({ text: d + ' dB  ' + t, x: sx + sb, y: yv(d), seite: 'rechts', aktiv: d === dbW, farbe: dbFarbe(d), d }));
      M.beschriftungen(c, liste, { rechts: lx, oben: sy0 - 8, unten: sy1 + 8, k, abstand: 29 }); liste.forEach(e => boxen.push(['db' + e.d, e.box]));
      // Zeiger
      const zy = yv(dbW); c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 6; c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.moveTo(sx - 3, zy); c.lineTo(sx + sb + 3, zy); c.stroke(); c.restore(); c.strokeStyle = M.fach(); c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 3, zy); c.lineTo(sx + sb + 3, zy); c.stroke();
      // rechte Spalte: Karte mit Wirkung und Haarzellen
      const kx = Math.max(lx + 330 * k, W * .5), kw = W - kx - 20 * k, e = LAUT.find(q => q[0] === dbW) || [dbW, '', ''];
      const K = M.karte(c, kx, 70 * k, kw, null, { titel: 'ca. ' + dbW + ' dB – ' + e[1], text: (e[2] ? e[2][0].toUpperCase() + e[2].slice(1) + '. ' : '') + zeitText(dbW)[0].toUpperCase() + zeitText(dbW).slice(1) + '. Je 10 dB mehr wirkt etwa doppelt so laut (Schallenergie 10-fach). Je 3 dB mehr halbiert sich die erlaubte Zeit.', farbe: dbFarbe(dbW), k });
      const hy = K.y + K.h + 18 * k, hh2 = Math.min(Hh - hy - 20 * k, kw * .62);
      if (hh2 > 120) M.bildfeld(c, kx, hy, kw, hh2, () => { const kp = schaden || dbW >= 120, img = statisch("haar|" + kp + "|" + k.toFixed(3), kw, hh2, k2 => { const alt = c; c = k2; try { haarzellen(0, 0, kw, hh2, k, kp); } finally { c = alt; } }); c.drawImage(img, kx, hy, kw, hh2); }, { titel: (schaden || dbW >= 120) ? 'Haarzellen nach Lärmschaden (REM-Bild, gezeichnet)' : 'Haarzellen gesund (REM-Bild, gezeichnet)', k });
      return { sx, sb, yv }; };
    // Haarzellen von oben wie im Rasterelektronenmikroskop: 1 Reihe innere (gerade Bündel), 3 Reihen äußere (V-förmige Bündel)
    const haarzellen = (x, y, w, hh, k, kaputt) => { const R = zufall(31), d = Math.max(22, w / 12.5), g = c.createLinearGradient(x, y, x, y + hh); g.addColorStop(0, '#62666e'); g.addColorStop(1, '#383c43'); c.fillStyle = g; c.fillRect(x, y, w, hh);
      for (let i = 0; i < 420; i++) { const px = x + R() * w, py = y + R() * hh, r = 3 + R() * 6; c.fillStyle = `rgba(255,255,255,${(.03 + R() * .05).toFixed(3)})`; c.beginPath(); c.ellipse(px, py, r * 1.3, r, R() * 3, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,22,26,.22)'; c.lineWidth = .8; c.stroke(); } /* Stützzellen */
      const yI = y + hh * .3, yA = [y + hh * .55, y + hh * .69, y + hh * .83];
      const pb = c.createLinearGradient(0, yI + d * .45, 0, yA[0] - d * .45); pb.addColorStop(0, 'rgba(255,255,255,.04)'); pb.addColorStop(.5, 'rgba(255,255,255,.13)'); pb.addColorStop(1, 'rgba(255,255,255,.03)'); c.fillStyle = pb; c.fillRect(x, yI + d * .45, w, yA[0] - yI - d * .9); /* Pfeilerzellen */
      const stift = (bx, by, l, a, r) => { const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; c.lineCap = 'round'; c.strokeStyle = 'rgba(15,16,20,.5)'; c.lineWidth = r * 2 + 1; c.beginPath(); c.moveTo(bx + 1, by + 1.5); c.lineTo(ex + 1, ey + 1.5); c.stroke();
        c.strokeStyle = '#a3a7af'; c.lineWidth = r * 2; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); const tg = c.createRadialGradient(ex - r * .3, ey - r * .3, 0, ex, ey, r * 1.2); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#b4b8bf'); c.fillStyle = tg; c.beginPath(); c.arc(ex, ey, r * 1.1, 0, TAU); c.fill(); };
      const platte = (cx, cy, rx, ry) => { const pg = c.createRadialGradient(cx - rx * .3, cy - ry * .4, 1, cx, cy, rx); pg.addColorStop(0, '#a2a6ae'); pg.addColorStop(1, '#6b6f77'); c.fillStyle = pg; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,22,26,.6)'; c.lineWidth = 1; c.stroke(); };
      const narbe = (cx, cy) => { c.fillStyle = 'rgba(88,91,98,.95)'; c.beginPath(); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, r = d * (.26 + R() * .12); c.lineTo(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,32,36,.7)'; c.lineWidth = 1; c.stroke(); };
      const e = d / 30;
      // innere Haarzellen: flach gebogene Bündel aus 3 gestaffelten Reihen
      for (let cx = x + d * .6; cx < x + w - d * .4; cx += d * .9) { const weg = kaputt && R() < .18, wirr = kaputt && !weg && R() < .35; if (weg) { narbe(cx, yI); continue; }
        platte(cx, yI, d * .42, d * .3); for (let r = 2; r >= 0; r--) for (let j = -5; j <= 5; j++) stift(cx + j * d * .064, yI + d * .06 - r * d * .075 + j * j * d * .002, (wirr ? 2 + R() * 5 : 8 - r * 2.4) * e, wirr ? -Math.PI / 2 + (R() - .5) * 2.6 : -Math.PI / 2 - .25, (1.5 - r * .25) * e); }
      // äußere Haarzellen: V-förmige Bündel (Spitze nach außen = unten), höchste Reihe außen
      yA.forEach((ry, ri) => { for (let cx = x + d * .55 + ri * d * .3; cx < x + w - d * .4; cx += d) { const weg = kaputt && R() < (ri === 0 ? .42 : .3), wirr = kaputt && !weg && R() < .45; if (weg) { narbe(cx, ry); continue; }
        platte(cx, ry, d * .36, d * .28);
        for (let r = 2; r >= 0; r--) for (let j = -5; j <= 5; j++) stift(cx + j * d * .056, ry + d * .14 - Math.abs(j) * d * .05 - r * d * .06, (wirr ? 2 + R() * 4 : 6.5 - r * 1.9) * e, wirr ? -Math.PI / 2 + (R() - .5) * 2.8 : -Math.PI / 2 - .25, (1.15 - r * .18) * e); } });
      M.text(c, 'innere Haarzellen', x + 10, yI - d * .75, { stufe: 'leicht', farbe: '#eef0f3', k }); M.text(c, 'äußere Haarzellen (3 Reihen)', x + 10, yA[0] - d * .58, { stufe: 'leicht', farbe: '#eef0f3', k }); };

    // ---------- Ansicht: Gleichgewichtssinn ----------
    const zeichneGleich = (W, Hh, k, dt) => { const dk = L.dunkel();
      // Labyrinth vergrößert (links)
      const lw = W * .46, s = Math.min(lw / 19, (Hh - 120 * k) / 26), ox = 20 * k + lw / 2 - 12 * s, oy = 70 * k + (Hh - 90 * k) / 2 + 4 * s;
      c.save(); c.translate(ox, oy); c.scale(s, s);
      const q = G.schnecke; c.globalAlpha = .55; c.lineCap = 'round'; for (let i = q.P.length - 2; i >= 0; i--) { c.strokeStyle = FB.lymphe[2]; c.lineWidth = q.W[i] * 1.25; c.beginPath(); c.moveTo(...q.P[i]); c.lineTo(...q.P[i + 1]); c.stroke(); } c.globalAlpha = 1;
      const strom = drehOmega !== 0 || Math.abs(relW) > .05;
      c.save(); c.globalAlpha = .85; roehre(c, G.bogenH, () => .95, FB.lymphe, { versatz: .08 }); c.restore();
      const sP = G.bogenS; roehre(c, sP.filter(p => p[1] < -6.3), () => .9, FB.lymphe, { versatz: .08 }); roehre(c, G.bogenO, () => 1.0, FB.lymphe, { versatz: .08 }); roehre(c, sP.filter(p => p[1] >= -6.3), () => .9, FB.lymphe, { versatz: .08 });
      roehre(c, G.schneckeBasis, () => 1.5, FB.lymphe);
      G.ampullen.forEach(([x, y, rx, ry, r], i) => plastisch(c, ellipse(x, y, rx, ry, r), i === 2 ? ['#fde7ef', '#f5c2d4', '#c98aa2'] : FB.lymphe, [x - rx, y - ry, x + rx, y + ry], { rand: .25, glanz: .5, linie: 'rgba(70,120,130,.6)', lw: .06 }));
      { const [x, y, rx, ry] = G.vorhof; plastisch(c, ellipse(x, y, rx, ry), FB.lymphe, [x - rx, y - ry, x + rx, y + ry], { rand: .5, glanz: .45, linie: 'rgba(70,120,130,.7)', lw: .08 });
        c.fillStyle = 'rgba(230,200,210,.9)'; c.fill(ellipse(x - .3, y - .9, .95, .7, .4)); c.fill(ellipse(x + .1, y + 1.0, .8, .62, -.3)); }
      roehre(c, G.nervGleich, u => lerp(.6, 1, u), FB.nerv, { versatz: .06 });
      // Strömung der Lymphe im seitlichen Bogengang (Pfeile)
      if (Math.abs(relW) > .05) { c.fillStyle = M.hd('#1d4ed8', '#93c5fd'); for (let i = 0; i < 6; i++) { const t = (i / 6 + zeit * .15 * Math.sign(relW)) % 1, j = Math.floor(((t + 1) % 1) * (sP.length - 2)), a = sP[j], b = sP[j + 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]) + (relW > 0 ? 0 : Math.PI);
        c.save(); c.translate(...a); c.rotate(an); c.globalAlpha = kl(Math.abs(relW)); c.beginPath(); c.moveTo(.45, 0); c.lineTo(-.3, -.3); c.lineTo(-.3, .3); c.closePath(); c.fill(); c.restore(); } }
      c.restore();
      const X = mx => ox + mx * s, Y = my => oy + my * s, lb = (t, mx, my, lx, ly, al) => M.beschriftung(c, t, X(mx), Y(my), lx, ly, { al, k });
      lb('oberer Bogengang', 9.4, -14.6, X(4), Y(-17.5), 'center'); lb('hinterer Bogengang', 17.3, -9, X(20), Y(-13.5), 'center'); lb('seitlicher Bogengang', 13.9, -6.9, X(19.8), Y(-4.6), 'left');
      lb('Ampulle mit Sinneszellen', 7.55, -6.05, X(1.5), Y(-9.5), 'right'); lb('Vorhofsäckchen', 8.6, -2.4, X(1.5), Y(-2), 'right'); lb('Gleichgewichtsnerv', 18, -1.3, X(20), Y(.5), 'left'); lb('Schnecke (Hören)', 14.6, 4.5, X(14), Y(8.4), 'center');
      // rechts: Ampulle im Schnitt mit Cupula
      const rx = W * .52, rw = W - rx - 20 * k, ah = Math.min((Hh - 110 * k) * .56, rw * .62), ay = 64 * k;
      M.bildfeld(c, rx, ay, rw, ah, () => ampulle(rx, ay, rw, ah, k), { titel: 'Ampulle im Schnitt', k });
      const by = ay + ah + 14 * k, bh = Hh - by - 16 * k; if (bh > 110 * k) M.bildfeld(c, rx, by, rw, bh, () => otolith(rx, by, rw, bh, k), { titel: 'Vorhofsäckchen: Lage des Kopfes', k }); };
    const ampulle = (x, y, w, hh, k) => { const cx = x + w / 2, cy = y + hh * .58, R = Math.min(w * .32, hh * .38), dk = L.dunkel(), aus = kl(relW, -1, 1);
      c.fillStyle = M.hd('#eef2f6', '#1b2330'); c.fillRect(x, y, w, hh);
      const wand = new Path2D(); wand.moveTo(x, cy - R * .38); wand.bezierCurveTo(cx - R * .9, cy - R * .4, cx - R * .95, cy - R * 1.05, cx, cy - R * 1.05); wand.bezierCurveTo(cx + R * .95, cy - R * 1.05, cx + R * .9, cy - R * .4, x + w, cy - R * .38);
      wand.lineTo(x + w, cy + R * .38); wand.lineTo(x, cy + R * .38); wand.closePath();
      c.save(); c.lineJoin = "round"; c.strokeStyle = FB.knochen[2]; c.lineWidth = 16 * k; c.stroke(wand); c.strokeStyle = FB.knochen[1]; c.lineWidth = 12 * k; c.stroke(wand); c.strokeStyle = "#e9b7c1"; c.lineWidth = 4 * k; c.stroke(wand); c.restore(); /* Knochen und Wand des häutigen Bogengangs */
      plastisch(c, wand, FB.lymphe, [x, cy - R, x + w, cy + R * .4], { rand: 8 * k, glanz: .35, linie: 'rgba(70,120,130,.8)', lw: 1.5 });
      // Leiste (Crista) mit Sinneszellen und Cupula (Gallertkappe) bis zum Dach
      const crista = new Path2D(); crista.moveTo(cx - R * .55, cy + R * .38); crista.quadraticCurveTo(cx, cy - R * .25, cx + R * .55, cy + R * .38); crista.closePath();
      plastisch(c, crista, ['#f6d6dc', '#e5a9b6', '#b97586'], [cx - R * .55, cy - R * .25, cx + R * .55, cy + R * .4], { rand: 4 * k, glanz: .3, linie: 'rgba(140,70,90,.8)', lw: 1 });
      const b = aus * R * .55, cup = new Path2D(); cup.moveTo(cx - R * .32, cy - R * .02); cup.bezierCurveTo(cx - R * .34 + b * .3, cy - R * .5, cx - R * .3 + b, cy - R * .85, cx + b * 1.05, cy - R * 1.02);
      cup.bezierCurveTo(cx + R * .3 + b, cy - R * .85, cx + R * .34 + b * .3, cy - R * .5, cx + R * .32, cy - R * .02); cup.closePath();
      c.fillStyle = dk ? 'rgba(220,235,255,.35)' : 'rgba(255,255,255,.55)'; c.fill(cup); c.strokeStyle = 'rgba(80,110,140,.7)'; c.lineWidth = 1.2; c.stroke(cup);
      c.strokeStyle = '#8a3a5c'; c.lineWidth = 1.4; for (let i = -4; i <= 4; i++) { const sx = cx + i * R * .07, sy = cy - R * .02 - Math.cos(i / 4 * 1.2) * R * .1; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + b * .1, sy - R * .15, sx + b * .25, sy - R * .3); c.stroke(); }
      // Strömung der Lymphe
      if (Math.abs(aus) > .04) { c.strokeStyle = M.hd('#1d4ed8', '#93c5fd'); c.fillStyle = c.strokeStyle; c.lineWidth = 3; const r = Math.sign(aus), yy = cy - R * .62, l = R * .5 * Math.min(1, Math.abs(aus) * 1.5);
        for (const xx of [cx - R * 1.1, cx + R * 1.1]) { c.beginPath(); c.moveTo(xx - r * l / 2, yy + R * .5); c.lineTo(xx + r * l / 2, yy + R * .5); c.stroke(); c.beginPath(); c.moveTo(xx + r * l / 2 + r * 8, yy + R * .5); c.lineTo(xx + r * l / 2, yy + R * .5 - 6); c.lineTo(xx + r * l / 2, yy + R * .5 + 6); c.closePath(); c.fill(); } }
      M.beschriftung(c, 'Cupula (Gallertkappe)', cx + b, cy - R * .8, cx + R * 1.05, cy - R * 1.2, { al: 'left', k, leicht: true });
      M.beschriftung(c, 'Sinneszellen', cx + R * .25, cy + R * .1, cx + R * 1.05, cy + R * .65, { al: 'left', k, leicht: true });
      M.beschriftung(c, 'Lymphe', cx - R * 1.3, cy, cx - R * 1.3, cy + R * .65, { al: 'center', k, leicht: true }); };
    const otolith = (x, y, w, hh, k) => { const cx = x + w / 2, cy = y + hh * .6, b = Math.min(w * .74, 360 * k), dk = L.dunkel(), sh = -neig * b * .05, R = zufall(7), t = 28 * k;
      c.fillStyle = M.hd('#eaf3f5', '#18222c'); c.fillRect(x, y, w, hh);
      c.save(); c.translate(cx, cy); c.rotate(-neig * .35);
      const ep = new Path2D(); ep.rect(-b / 2, 0, b, t); plastisch(c, ep, ['#f6d6dc', '#e5a9b6', '#b97586'], [-b / 2, 0, b / 2, t], { rand: 3 * k, glanz: .25, linie: 'rgba(140,70,90,.8)', lw: 1 });
      const n = 10; for (let i = 0; i < n; i++) { const sx = -b / 2 + (i + .5) * b / n; c.strokeStyle = 'rgba(140,70,90,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-b / 2 + i * b / n, 0); c.lineTo(-b / 2 + i * b / n, t); c.stroke();
        c.fillStyle = 'rgba(120,50,80,.5)'; c.beginPath(); c.ellipse(sx, t * .58, b / n * .2, t * .17, 0, 0, TAU); c.fill();
        for (let j = 0; j < 4; j++) { const hx = sx - 5.4 * k + j * 3.6 * k, l = (9 + j * 3.4) * k; c.strokeStyle = '#8a3a5c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(hx, 0); c.quadraticCurveTo(hx, -l * .55, hx + sh * l / (20 * k), -l); c.stroke(); } }
      const gh = 16 * k, gy = -20 * k - gh, gal = new Path2D(); gal.rect(-b / 2 + sh, gy, b, gh);
      c.fillStyle = dk ? 'rgba(205,225,245,.6)' : 'rgba(255,255,255,.7)'; c.fill(gal); c.strokeStyle = 'rgba(80,110,140,.7)'; c.lineWidth = 1; c.stroke(gal);
      for (let i = 0; i < 110; i++) { const px = -b / 2 + sh + 4 * k + R() * (b - 8 * k), py = gy - 2.5 * k - R() * 11 * k, lx = (3 + R() * 2.2) * k, ly = (1.6 + R()) * k;
        c.save(); c.translate(px, py); c.rotate((R() - .5) * 1.4); c.beginPath(); c.moveTo(-lx, 0); c.lineTo(-lx * .6, -ly); c.lineTo(lx * .6, -ly); c.lineTo(lx, 0); c.lineTo(lx * .6, ly); c.lineTo(-lx * .6, ly); c.closePath();
        const kg = c.createLinearGradient(0, -ly, 0, ly); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#b8c2cf'); c.fillStyle = kg; c.fill(); c.strokeStyle = 'rgba(60,70,85,.55)'; c.lineWidth = .7; c.stroke(); c.restore(); }
      c.restore();
      const rot = -neig * .35, zx = (px, py) => [cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)];
      const [kx, ky] = zx(b * .3 + sh, gy - 8 * k), [gx2, gy2] = zx(-b * .3 + sh, gy + gh / 2), [sx2, sy2] = zx(b * .38, t * .5);
      M.beschriftung(c, 'Kalkkristalle', kx, ky, cx + b * .36, cy - 92 * k, { al: 'left', k, leicht: true }); M.beschriftung(c, 'Gallerte', gx2, gy2, cx - b * .5, cy - 92 * k, { al: 'left', k, leicht: true });
      M.beschriftung(c, 'Sinneszellen mit Härchen', sx2, sy2, cx + b * .2, cy + 58 * k, { al: 'left', k, leicht: true });
      c.strokeStyle = M.farbe('muted'); c.fillStyle = c.strokeStyle; c.lineWidth = 2; const ax = x + w - 34 * k; c.beginPath(); c.moveTo(ax, cy - 40 * k); c.lineTo(ax, cy + 10 * k); c.stroke(); c.beginPath(); c.moveTo(ax, cy + 20 * k); c.lineTo(ax - 6, cy + 8 * k); c.lineTo(ax + 6, cy + 8 * k); c.closePath(); c.fill();
      M.text(c, 'Schwerkraft', ax, cy + 38 * k, { stufe: 'achse', al: 'center', k });
      c.font = M.schrift("hinweis", k); c.fillStyle = M.farbe("muted"); c.textAlign = "left"; { const tx = neig ? "Kopf geneigt: Die schweren Kalkkristalle ziehen die Gallerte nach unten, die Härchen werden gebogen." : "Kopf aufrecht: Die Kalkkristalle drücken gerade auf die Gallerte – die Härchen stehen aufrecht.", zl = M.zeilen(c, tx, w - 28); zl.forEach((s2, i) => c.fillText(s2, x + 14, y + hh - 12 * k - (zl.length - 1 - i) * 17 * k)); } };

    // ---------- Hauptschleife ----------
    v.loop(dt => { const W = C.w, Hh = C.h, k = M.skala(W, Hh); zeit += dt; boxen = [];
      if (ansicht === 'schall' && laeuft) { ph += dt * TAU * 1.1 * tempo; wegT = (wegT + dt * .045 * tempo / .6) % 1.08; schallZeit += dt; }
      if (ansicht === 'schnecke') ph += dt * TAU * .9;
      if (ansicht === 'gleich') { relW += (-relW / 6) * dt * 1.0; drehT += drehOmega * dt; neig += (neigZiel - neig) * Math.min(1, dt * 3); }
      c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'bio' });
      if (ansicht === 'bau' || ansicht === 'schall') {
        const mitWeg = ansicht === 'schall', S = zeichneSchnitt(W, Hh, k, mitWeg);
        // Beschriftungen am Schnitt
        for (const [id, T] of Object.entries(TEILE)) { if (T.nurLupe || !T.l) continue; if (mitWeg && !['ohrmuschel', 'gehoergang', 'trommelfell', 'hammer', 'amboss', 'steigbuegel', 'schnecke', 'nerv'].includes(id)) continue;
          let ax = S.X(T.a[0]), ay = S.Y(T.a[1]); if (['hammer', 'amboss', 'steigbuegel'].includes(id)) { const p = id === 'steigbuegel' ? [T.a[0] + (S.st.sdx || 0), T.a[1]] : dreh(T.a, S.st.th); ax = S.X(p[0]); ay = S.Y(p[1]); }
          const akt = wahl === id || (mitWeg && stationAktiv(id));
          const b = M.beschriftung(c, T.name, ax, ay, S.X(T.l[0]), S.Y(T.l[1]), { al: T.l[2], aktiv: akt, k, farbe: bereiche && !akt ? { aussen: M.hd('#b45309', '#fbbf24'), mittel: M.hd('#0f766e', '#2dd4bf'), innen: M.hd('#6d28d9', '#c4b5fd') }[T.ber] : null });
          boxen.push([id, b]); }
        M.text(c, "zum Rachen ↓", S.X(31.5), S.Y(39.5), { stufe: 'hinweis', al: 'center', halo: true, k }); M.text(c, "zum Gehirn →", S.X(31), S.Y(4.2), { stufe: 'hinweis', al: 'center', halo: true, k });
        M.text(c, "Schädelhöhle", S.X(24), S.Y(-31), { stufe: 'hinweis', al: 'center', halo: true, k }); M.text(c, "Schläfenbein", S.X(-8), S.Y(10), { stufe: 'hinweis', al: 'center', halo: true, k });
        if (mitWeg) { const [px, py] = amWeg(WEG, WEG_L, Math.min(1, wegT)); if (wegT < 1) M.leuchten(c, S.X(px), S.Y(py), 22 * k, [251, 146, 60], .75); }
        // rechte Spalte: Lupe und Karte
        if (S.A.lupe) { const Lp = S.A.lupe; lupe(Lp, k, S.st);
          karteSchnitt(Lp.x, Lp.y + Lp.h + 14 * k, Lp.w, k, mitWeg); }
        else { karteSchnitt(16, S.sh + 6, W - 32, k, mitWeg); }
        M.status(c, mitWeg ? 'Schallweg: ' + STATIONEN[station()][0] + ' – ' + STATIONEN[station()][1] : 'Schnitt durch das rechte Ohr (von vorn gesehen)', mitWeg ? 'Bewegungen stark vergrößert und verlangsamt. Tippe auf ein Teil.' : 'Tippe auf ein Teil, um mehr zu erfahren. Die Lupe zeigt das Mittelohr vergrößert.', { k }); }
      else if (ansicht === 'schnecke') { const S = zeichneSchnecke(W, Hh, k); tipp = S;
        M.status(c, 'Ton ' + fText(freq) + ': Die Wanderwelle ist ' + z((1 - ortVonF(freq)) * 35, 0) + ' mm von der Basis am größten', 'Tippe auf die Schnecke, um eine andere Stelle (Tonhöhe) zu wählen. Hohe Töne: Basis, tiefe Töne: Spitze.', { k }); }
      else if (ansicht === 'laerm') { const S = zeichneLaerm(W, Hh, k); tipp = S; M.status(c, 'Lautstärke in Dezibel (dB) – gerundete Richtwerte', 'Tippe auf ein Beispiel. Ab etwa 85 dB schadet Lärm auf Dauer den Haarzellen.', { k }); }
      else if (ansicht === 'gleich') { zeichneGleich(W, Hh, k, dt); const g = Math.abs(relW) < .08 ? (drehOmega ? 'Drehung gleichmäßig: Die Cupula steht wieder gerade – man spürt die Drehung kaum noch.' : 'Ruhe: Die Cupula steht gerade.') : relW < 0 ? 'Drehung beginnt: Die Lymphe bleibt zurück und biegt die Cupula – man spürt die Drehung.' : 'Plötzlicher Halt: Die Lymphe strömt weiter und biegt die Cupula zur anderen Seite – Drehschwindel!';
        M.status(c, 'Gleichgewichtssinn: ' + (drehOmega ? 'Drehstuhl dreht sich' : 'Drehstuhl steht'), g, { k }); }
    });
    const station = () => { let i = 0; WEG_ST.forEach((a, j) => { if (wegT >= a) i = j; }); return i; };
    const STATION_TEIL = [['ohrmuschel'], ['gehoergang'], ['trommelfell'], ['hammer', 'amboss', 'steigbuegel'], ['steigbuegel', 'oval'], ['schnecke'], ['nerv']];
    const stationAktiv = id => STATION_TEIL[station()].includes(id) && wegT < 1;
    const karteSchnitt = (x, y, w, k, mitWeg) => { if (mitWeg) { const i = station(); const K = M.karte(c, x, y, w, 244 * k, { titel: "Weg des Schalls", farbe: "bio", k });
        let yy = K.iy + 4 * k; STATIONEN.forEach(([n, t], j) => { M.nummer(c, j + 1, K.ix + 10 * k, yy - 5 * k, { aktiv: j === i, k }); M.text(c, n, K.ix + 28 * k, yy, { stufe: j === i ? 'status' : 'text', k, farbe: j === i ? M.fach() : null }); yy += 18 * k; if (j === i) { c.font = M.schrift('erklaerung', k); c.fillStyle = M.farbe('muted'); yy = M.umbruch(c, t, K.ix + 28 * k, yy, K.ib - 30 * k, 18 * k) + 2 * k; } yy += 4 * k; });
        return; }
      if (!wahl) { M.karte(c, x, y, w, null, { titel: 'Außenohr – Mittelohr – Innenohr', text: 'Das Außenohr fängt den Schall auf und leitet ihn zum Trommelfell. Im Mittelohr übertragen drei Gehörknöchelchen die Schwingungen. Im Innenohr liegen das Hörorgan (Schnecke) und das Gleichgewichtsorgan (Bogengänge, Vorhof).', k }); return; }
      const T = TEILE[wahl]; M.karte(c, x, y, w, null, { titel: T.name + ' (' + BEREICH[T.ber] + ')', text: T.text, aktiv: true, k }); };

    // ---------- Antippen ----------
    v.zeiger(C.cv, { down: p => { const W = C.w, Hh = C.h, k = M.skala(W, Hh);
      const hit = boxen.slice().reverse().find(([, b]) => b && p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6);
      if (ansicht === 'laerm') { if (hit) { dbW = +hit[0].slice(2); dbGesehen.add(dbW); syncReg(); return; } if (tipp && p.x < tipp.sx + tipp.sb + 30 && p.x > tipp.sx - 30) { const d = (tipp.yv(0) - p.y) / (tipp.yv(0) - tipp.yv(140)) * 140; const n = LAUT.reduce((a, q) => (Math.abs(q[0] - d) < Math.abs(a[0] - d) ? q : a)); dbW = n[0]; dbGesehen.add(dbW); syncReg(); } return; }
      if (ansicht === 'schnecke') { if (tipp && p.x >= tipp.x0 && p.x <= tipp.x1 && Math.abs(p.y - tipp.cy) < tipp.H0 + 30) { const u = (p.x - tipp.x0) / (tipp.x1 - tipp.x0); freq = kl(Math.round(fVonOrt(1 - u)), F_MIN, F_MAX); merkeF(); syncReg(); tonStell(); } return; }
      if (ansicht !== 'bau' && ansicht !== 'schall') return;
      if (hit) { wahl = wahl === hit[0] ? null : hit[0]; gesehen.add(hit[0]); v.aktualisiere(); return; }
      // Teile direkt im Schnitt (Pfade, Hauptbild und Lupe)
      const S = schnittMass(W, Hh, k); for (const [x0, y0, s] of S) { const mx = (p.x - x0) / s, my = (p.y - y0) / s;
        for (const id of ['steigbuegel', 'amboss', 'hammer', 'pauke', 'gehoergang', 'ohrmuschel']) if (hitC.isPointInPath(TEIL_PFAD[id], mx, my)) { wahl = id; gesehen.add(id); v.aktualisiere(); return; }
        for (const id of ['trommelfell', 'schnecke', 'bogen', 'vorhof', 'nerv', 'tube', 'oval', 'rund']) { const a = TEILE[id].a; if (Math.hypot(mx - a[0], my - a[1]) < (id === 'oval' || id === 'rund' ? 1.2 : 3)) { wahl = id; gesehen.add(id); v.aktualisiere(); return; } } }
      wahl = null; } });
    const schnittMass = (W, Hh, k) => { const A = lage(W, Hh, k), aus = [[A.ox, A.oy, A.s]]; if (A.lupe) aus.unshift([A.lupe.ox, A.lupe.oy, A.lupe.s]); return aus; };
    const merkeF = () => { if (freq <= 300) freqGetestet.add('tief'); if (freq >= 4000) freqGetestet.add('hoch'); };

    // ---------- Regler ----------
    const reg = h('div', {});
    let fSlider = null, dbWahl = null;
    const fAusSlider = w => Math.round(F_MIN * Math.pow(F_MAX / F_MIN, w / 1000));
    const sliderAusF = f => Math.round(Math.log(f / F_MIN) / Math.log(F_MAX / F_MIN) * 1000);
    const syncReg = () => { fSlider && fSlider.setze(sliderAusF(freq)); dbWahl && dbWahl.setze(dbW); };
    const zeigeReg = () => { reg.innerHTML = ''; fSlider = null; dbWahl = null;
      if (ansicht === 'bau') reg.append(v.titel('Anzeige'), v.wahl([['an', '🎨 Bereiche farbig'], ['aus', '⚪ ohne Bereiche']], bereiche ? 'an' : 'aus', w => { bereiche = w === 'an'; }),
        v.text('Tippe auf ein Teil im Schnitt oder in der Lupe. Außenohr: Ohrmuschel und Gehörgang. Mittelohr: Trommelfell, Paukenhöhle mit Hammer, Amboss und Steigbügel, Ohrtrompete. Innenohr: Schnecke, Vorhof, Bogengänge.'));
      if (ansicht === 'schall') reg.append(v.titel('Schallweg'), h('div', { class: 'reihe' }, v.knopf('⏯ Start / Pause', () => { laeuft = !laeuft; }, 'prim'), v.knopf('↺ Von vorn', () => { wegT = 0; laeuft = true; })),
        v.wahl([['.35', '🐢 sehr langsam'], ['.6', '🚶 langsam'], ['1', '🏃 schneller']], String(tempo), w => { tempo = +w; }),
        v.text('In Wirklichkeit schwingt das Trommelfell bei einem Ton von 1 000 Hz tausendmal in der Sekunde – und nur um Millionstel Millimeter. Die Fläche des Trommelfells ist etwa 17- bis 20-mal größer als die Fußplatte des Steigbügels, die Knöchelchen wirken als Hebel (≈ 1,3 : 1): Der Druck wird etwa 20-fach verstärkt.'));
      if (ansicht === 'schnecke') { fSlider = v.slider({ label: 'Tonhöhe (Frequenz)', min: 0, max: 1000, step: 1, wert: sliderAusF(freq), format: w => fText(fAusSlider(w)), onInput: w => { freq = fAusSlider(w); merkeF(); tonStell(); } });
        reg.append(v.titel('Ton'), fSlider, h('div', { class: 'reihe' }, ...BEISPIELE_F.map(([f, t]) => v.knopf(t, () => { freq = f; merkeF(); syncReg(); tonStell(); }))),
          v.wahl([['aus', '🔇 Ton aus'], ['an', '🔊 Ton hören (leise)']], tonAn ? 'an' : 'aus', w => { tonAn = w === 'an'; tonStell(); }),
          v.text('Die Schwingung läuft als Wanderwelle von der Basis zur Spitze. Hohe Töne bringen die schmale, steife Basilarmembran an der Basis zum Schwingen, tiefe Töne die breite, weiche Membran an der Spitze. Dort werden die Haarzellen gereizt. Mit dem Alter gehen zuerst die Haarzellen an der Basis verloren: Hohe Töne hört man schlechter.')); }
      if (ansicht === 'laerm') { dbWahl = v.wahl(LAUT.map(([d, t]) => [d, d + ' dB']), dbW, w => { dbW = +w; dbGesehen.add(dbW); });
        reg.append(v.titel('Beispiel wählen'), dbWahl, v.titel('Haarzellen'), v.wahl([['g', '✅ gesund'], ['s', '⚠ nach Lärmschaden']], schaden ? 's' : 'g', w => { schaden = w === 's'; }),
          v.text('Lauter Lärm knickt die Sinneshärchen der Haarzellen oder zerstört die Zellen. Sie wachsen nicht nach: Der Hörschaden bleibt. Warnzeichen sind Pfeifen oder Rauschen im Ohr (Tinnitus) und dumpfes Hören nach einem Konzert. Schutz: Abstand halten, Gehörschutz tragen, Kopfhörer leiser stellen, Pausen machen.')); }
      if (ansicht === 'gleich') reg.append(v.titel('Drehstuhl'), h('div', { class: 'reihe' }, v.knopf('↻ Drehen', () => { if (!drehOmega) { drehOmega = 1; relW = -1; } }, 'prim'), v.knopf('■ Anhalten', () => { if (drehOmega) { drehOmega = 0; relW = 1; stoppGesehen = true; } })),
        v.titel('Kopfhaltung'), v.wahl([['0', '🙂 aufrecht'], ['1', '↘ zur Seite geneigt']], String(neigZiel), w => { neigZiel = +w; }),
        v.text('Die Bogengänge melden Drehungen: Die Lymphe bleibt beim Anfahren zurück und biegt die Cupula mit den Sinneshärchen. Dreht man sich gleichmäßig weiter, dreht sie mit und die Cupula richtet sich auf (nach etwa 10–20 s). Beim plötzlichen Anhalten strömt die Lymphe weiter – man meint, sich in die Gegenrichtung zu drehen: Drehschwindel. Die Vorhofsäckchen melden die Lage des Kopfes.'));
      tonStell(); };
    const ansichtWahl = v.wahl([['bau', '👂 Bau des Ohrs'], ['schall', '🔊 Schallweg'], ['schnecke', '🌀 Schnecke abgerollt'], ['laerm', '📢 Lautstärke und Gehörschäden'], ['gleich', '⚖️ Gleichgewichtssinn']], ansicht, w => { ansicht = w; if (w === 'schall') { wegT = 0; laeuft = true; } zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg();

    v.schritte([
      { text: 'Tippe im Schnitt nacheinander <b>Ohrmuschel</b>, <b>Trommelfell</b>, <b>Hammer</b> und <b>Schnecke</b> an. Zu welchem Bereich (Außen-, Mittel-, Innenohr) gehören sie?', pruef: () => ['ohrmuschel', 'trommelfell', 'hammer', 'schnecke'].every(q => gesehen.has(q)) },
      { text: 'Starte den <b>Schallweg</b>. Beschreibe die Stationen vom Trommelfell bis zum Hörnerv.', pruef: () => schallZeit > 15 },
      { text: 'Tippe in der Lupe auf <b>Steigbügel</b> und <b>ovales Fenster</b>. Warum wird der Druck im Mittelohr verstärkt?', pruef: () => gesehen.has('steigbuegel') && gesehen.has('oval') },
      { text: 'Stelle in der <b>abgerollten Schnecke</b> einen tiefen Ton (unter 300 Hz) und einen hohen Ton (über 4 000 Hz) ein. Wo schwingt die Basilarmembran am stärksten?', pruef: () => freqGetestet.has('tief') && freqGetestet.has('hoch') },
      { text: 'Lautstärke: Ab wie viel Dezibel wird Lärm gefährlich? Wie lange darf man <b>100 dB</b> am Tag hören?', pruef: () => dbGesehen.has(100) },
      { text: 'Gleichgewicht: Starte den Drehstuhl und <b>halte plötzlich an</b>. Was passiert mit der Cupula?', pruef: () => stoppGesehen }]);
    v.auswertung(() => [
      v.tabelle(['Bereich', 'Teil', 'Aufgabe'], [['Außenohr', 'Ohrmuschel, Gehörgang', 'Schall auffangen und zum Trommelfell leiten'], ['Mittelohr', 'Trommelfell', 'schwingt mit den Schallwellen'],
        ['Mittelohr', 'Hammer, Amboss, Steigbügel', 'übertragen die Schwingung und verstärken den Druck (≈ 20-fach)'], ['Mittelohr', 'Ohrtrompete', 'Druckausgleich mit dem Rachen'],
        ['Innenohr', 'Schnecke mit Haarzellen', 'Schwingungen der Lymphe → elektrische Signale'], ['Innenohr', 'Bogengänge, Vorhof', 'Gleichgewichtssinn: Drehung und Lage'], ['Nerv/Gehirn', 'Hörnerv, Hörzentrum', 'leitet die Signale weiter – im Gehirn entsteht der Höreindruck']]),
      v.tabelle(['Lautstärke', 'Beispiel', 'Gefahr bei Dauerbelastung'], LAUT.filter(q => [30, 60, 85, 100, 120, 140].includes(q[0])).map(([d, t]) => [d + ' dB', t, d < 85 ? 'keine' : zeitText(d).replace(' am Tag ohne Gehörschutz', '')])),
      v.merke('Schallweg:', 'Schallwellen → Ohrmuschel → Gehörgang → Trommelfell → Hammer → Amboss → Steigbügel → ovales Fenster → Lymphe in der Schnecke → Haarzellen → Hörnerv → Gehirn.'),
      v.merke('Tonhöhe:', 'Jeder Ton bringt die Basilarmembran an einer anderen Stelle am stärksten zum Schwingen: hohe Töne an der Basis, tiefe Töne an der Spitze der Schnecke. Der Mensch hört etwa 20 Hz bis 20 000 Hz.'),
      v.merke('Gehör schützen:', 'Ab etwa 85 dB schadet Lärm auf Dauer. Zerstörte Haarzellen wachsen nicht nach. Pfeifen im Ohr nach lauter Musik ist ein Warnzeichen.'),
      v.merke('Gleichgewicht:', 'Die drei Bogengänge melden Drehbewegungen, die Vorhofsäckchen die Lage des Kopfes. Hören und Gleichgewicht sind im Innenohr eng beieinander.'),
      v.text('Mehr zu Schall und Tönen in den Physik-Versuchen „Töne & Oszilloskop“, „Schallgeschwindigkeit (Echo)“ und „Lautstärke messen (Schallpegel)“.')]);
    v.intern = { zustand: () => ({ ansicht, wahl, freq, dbW, wegT, station: station(), relW, drehOmega, gesehen: [...gesehen] }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); zeigeReg(); } if ('wahl' in o) { wahl = o.wahl; if (o.wahl) gesehen.add(o.wahl); } if (o.freq) { freq = o.freq; merkeF(); syncReg(); } if (o.db != null) { dbW = o.db; dbGesehen.add(dbW); syncReg(); }
        if (o.wegT != null) wegT = o.wegT; if (o.ph != null) ph = o.ph; if (o.laeuft != null) laeuft = o.laeuft; if (o.schaden != null) schaden = o.schaden; if (o.relW != null) relW = o.relW; if (o.dreh != null) drehOmega = o.dreh; if (o.neig != null) { neig = neigZiel = o.neig; } if (o.bereiche != null) bereiche = o.bereiche; } };
  }
});
})();
