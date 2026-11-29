// Digitales Labor – Verdauung: Weg der Nahrung (Biologie, Mensch, Jg. 5–8). Eigene Zeichnung (Canvas 2D), keine fremden Bilder.
// Ansichten: Organe (antippen, Aufgabe), Weg der Nahrung (Bissen mit Peristaltik, Zeiten, Längen), Zerlegung der Nährstoffe,
// Darmzotten (Oberflächenvergrößerung, Aufnahme ins Blut bzw. in die Lymphe), Zuordnungsquiz.
//
// Anatomie (Ansicht von vorn, Kopf im Längsschnitt von der Seite – übliche Lehrbuchdarstellung). Einheit = Kopfhöhe H (Scheitel bis Kinn, ≈ 23 cm
// beim Erwachsenen); x = 0 Körpermitte, x > 0 = linke Körperseite (im Bild rechts), y = 0 Scheitel. Proportionen nach Kanon „7,5 Kopfhöhen“:
// Kinn 1,0 · Drosselgrube 1,38 · Brustwarzen ≈ 2,0 · Schwertfortsatz 2,3 · Nabel 3,0 · Schambeinfuge 3,75 · Schritt 3,9.
// Lagebeziehungen nach Anatomie-Lehrbüchern (z. B. Schünke/Schulte/Schumacher „Prometheus“, Faller „Der Körper des Menschen“):
// Leber unter der rechten Zwerchfellkuppel, Unterrand entlang des rechten Rippenbogens, linker Lappen bis etwa zur linken Medioklavikularlinie;
// Gallenblasengrund am Leberunterrand in der rechten Medioklavikularlinie; Magen links oben, Mageneingang links der Mitte unter dem Zwerchfell,
// Pförtner in der Transpylorusebene (halbe Strecke Drosselgrube–Schambeinfuge, ≈ 2,6) knapp rechts der Mitte; Zwölffingerdarm als C um den
// Kopf der Bauchspeicheldrüse, die quer hinter dem Magen bis zur Milz zieht (verdeckter Teil gestrichelt); Dünndarmschlingen im Mittel- und
// Unterbauch, eingerahmt vom Dickdarm: Blinddarm mit Wurmfortsatz rechts unten, aufsteigender Dickdarm, rechte Krümmung unter der Leber,
// durchhängender Querdarm, linke Krümmung höher (an der Milz), absteigender Dickdarm, S-förmiger Grimmdarm, Mastdarm in der Mitte, After.
// Kopf: Nasenhöhle mit Muscheln, harter und weicher Gaumen mit Zäpfchen, Zunge, Zähne, Rachen, Kehldeckel, Kehlkopf; Speiseröhre hinter der Luftröhre;
// drei Speicheldrüsenpaare (Ohr-, Unterkiefer-, Unterzungenspeicheldrüse) mit Ausführungsgängen.
//
// Richtwerte (gerundet, Erwachsene; Schulbuch-/Lehrbuchniveau, z. B. Faller „Der Körper des Menschen“; Schmidt/Lang „Physiologie des Menschen“;
// Silbernagl/Despopoulos „Taschenatlas Physiologie“): Speiseröhre ≈ 25 cm, Transport ≈ 5–10 s; Magen fasst ≈ 1,5 L, Verweildauer ≈ 1–5 h;
// Zwölffingerdarm ≈ 25–30 cm; Dünndarm (lebend) ≈ 3–5 m, Durchgang ≈ 3–6 h; Dickdarm ≈ 1,5 m, ≈ 1–3 Tage; Mastdarm ≈ 15 cm;
// Blinddarm ≈ 7 cm, Wurmfortsatz ≈ 8–10 cm; Leber ≈ 1,5 kg, Galle ≈ 0,5–1 L/Tag, Gallenblase ≈ 50 mL; Speichel ≈ 1–1,5 L/Tag;
// Bauchspeichel ≈ 1,5 L/Tag, Bauchspeicheldrüse ≈ 15 cm lang; Verdauungskanal gesamt ≈ 6–8 m; Darmzotten ≈ 0,5–1 mm, Mikrovilli ≈ 1 µm.
// Innere Oberfläche des Darms: neuere Messung ≈ 30–40 m² (Helander & Fändriks, Scand. J. Gastroenterol. 2014); ältere Schulbücher nennen bis 200 m².
// Zeiten in der Animation sind Beispielwerte innerhalb dieser Spannen (Zeitraffer).
'use strict';
(function () {
const M = L.mal, h = L.h, PI = Math.PI;
const kl = t => t < 0 ? 0 : t > 1 ? 1 : t, ease = t => { t = kl(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const hex = f => { const n = parseInt(f.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const misch = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
const rgba = (f, a) => { const p = hex(f); return `rgba(${p[0]},${p[1]},${p[2]},${(+a).toFixed(3)})`; };
let U = 100; /* aktuelle Pixel pro Einheit (für Linienbreiten in Einheiten-Koordinaten) */
const lw = px => px / U;

// ---------- Geometrie-Helfer ----------
const glatt = (P, zu, n = 8) => { const o = [], N = P.length, g = i => zu ? P[((i % N) + N) % N] : P[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (zu ? N : N - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, q = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3); o.push([q(0), q(1)]); } }
  if (!zu) o.push(P[N - 1]); return o; };
const gleich = (P, d) => { const o = [P[0]]; let rest = 0;
  for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0); if (!l) continue; let t = d - rest;
    while (t <= l) { o.push([x0 + (x1 - x0) * t / l, y0 + (y1 - y0) * t / l]); t += d; } rest = l - (t - d); }
  const e = P[P.length - 1], z = o[o.length - 1]; if (Math.hypot(e[0] - z[0], e[1] - z[1]) > d * .3) o.push(e); return o; };
const laengen = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s; };
const spiegel = P => P.map(([x, y]) => [-x, y]);
const poly = (k, P, zu) => { P.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); if (zu) k.closePath(); };
const pfad2d = (P, zu = true) => { const p = new Path2D(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (zu) p.closePath(); return p; };
const box = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, y0, x1, y1 }; };
const ellipse = (cx, cy, rx, ry, rot = 0, n = 28) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; };
const LD = [-.6, -.8]; /* Licht von oben links */

// Schlauch (Speiseröhre, Darm): Mittellinie, Breite je Stelle, Normalen
const rohr = (P0, wf, n = 8) => { const P = gleich(glatt(P0, false, n), .006), N = P.length, s = laengen(P), len = s[N - 1];
  const nn = P.map((p, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(N - 1, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const w = P.map((p, i) => wf(s[i] / len, s[i], p));
  const R = { P, n: nn, s, w, len, N };
  R.umriss = () => { const l = [], r = []; for (let i = 0; i < N; i++) { l.push([P[i][0] + nn[i][0] * w[i] / 2, P[i][1] + nn[i][1] * w[i] / 2]); r.push([P[i][0] - nn[i][0] * w[i] / 2, P[i][1] - nn[i][1] * w[i] / 2]); } return l.concat(r.reverse()); };
  R.pfad = pfad2d(R.umriss());
  R.index = sa => { let lo = 0, hi = N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] < sa) lo = m; else hi = m; } return lo; };
  return R; };
const band = (k, R, a, b, o1, o2) => { k.beginPath();
  for (let i = a; i <= b; i++) { const p = R.P[i], n = R.n[i], o = o1(i); i === a ? k.moveTo(p[0] + n[0] * o, p[1] + n[1] * o) : k.lineTo(p[0] + n[0] * o, p[1] + n[1] * o); }
  for (let i = b; i >= a; i--) { const p = R.P[i], n = R.n[i], o = o2(i); k.lineTo(p[0] + n[0] * o, p[1] + n[1] * o); } k.closePath(); };
const STUFEN = 8;
// rund schattierter Schlauch aus deckenden Bändern (kein Streifenmuster), Glanz zur Lichtseite verschoben; stueck = Abschnitte nacheinander (Überlappung = Tiefe)
const rohrMalen = (k, R, F, o = {}) => { const st = o.stueck || R.N, e = lw(o.rand == null ? 1.1 : o.rand), von = o.von || 0, bis = o.bis == null ? R.N - 1 : o.bis, w = o.w || R.w;
  const fa = []; for (let j = 0; j < STUFEN; j++) { const t = j / (STUFEN - 1); fa.push(t < .55 ? misch(F.tief, F.mitte, t / .55) : misch(F.mitte, F.hell, (t - .55) / .45)); }
  const sh = R.n.map(n => n[0] * LD[0] + n[1] * LD[1]), Rw = { P: R.P, n: R.n };
  for (let a = von; a < bis; a += st) { const b = Math.min(bis, a + st);
    band(k, Rw, a, b, i => w[i] / 2 + e, i => -w[i] / 2 - e); k.fillStyle = F.rand; k.fill();
    for (let j = 0; j < STUFEN; j++) { const q = 1 - j / STUFEN * .84; band(k, Rw, a, b, i => sh[i] * (1 - q) * w[i] * .33 + q * w[i] / 2, i => sh[i] * (1 - q) * w[i] * .33 - q * w[i] / 2); k.fillStyle = fa[j]; k.fill(); }
    if (o.nach) o.nach(a, b); } };
// Organ mit Verlauf, Randabdunklung, Glanzlicht und Kontur
const organMalen = (k, P, F, o = {}) => { const bb = box(P), dunkel = misch(F.tief, '#000000', .55);
  k.beginPath(); poly(k, P, true); const g = k.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1); g.addColorStop(0, F.hell); g.addColorStop(.5, F.mitte); g.addColorStop(1, F.tief); k.fillStyle = g; k.fill();
  k.save(); k.beginPath(); poly(k, P, true); k.clip(); const rs = o.rs || 1;
  for (const [b, a] of [[.13, .09], [.075, .11], [.035, .15]]) { k.beginPath(); poly(k, P, true); k.strokeStyle = rgba(dunkel, a); k.lineWidth = b * rs; k.stroke(); }
  const r = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * .55, gx = lerp(bb.x0, bb.x1, o.gx == null ? .3 : o.gx), gy = lerp(bb.y0, bb.y1, o.gy == null ? .25 : o.gy), gl = k.createRadialGradient(gx, gy, 0, gx, gy, r);
  gl.addColorStop(0, `rgba(255,255,255,${o.glanz == null ? .26 : o.glanz})`); gl.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gl; k.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0);
  if (o.innen) o.innen(bb); k.restore();
  k.beginPath(); poly(k, P, true); k.strokeStyle = F.rand; k.lineWidth = lw(1.1); k.stroke(); };
const laeppchen = (k, P, n, farbe, seed) => { const bb = box(P), z = L.zufall(seed); k.strokeStyle = farbe; k.lineWidth = lw(.8);
  for (let i = 0; i < n; i++) { const x = lerp(bb.x0, bb.x1, z()), y = lerp(bb.y0, bb.y1, z()), r = (bb.x1 - bb.x0 + bb.y1 - bb.y0) * (.025 + z() * .025); k.beginPath(); k.arc(x, y, r, 0, 7); k.stroke(); } };

// ---------- Farben (natürliche Organfarben, in beiden Designs gleich) ----------
const F = {
  leber: { hell: '#9f4d3e', mitte: '#7a3125', tief: '#4b1a12', rand: '#3d140d' },
  galle: { hell: '#9fcf8f', mitte: '#5f9e58', tief: '#346a31', rand: '#2a5427' },
  magen: { hell: '#f3b6aa', mitte: '#e08a80', tief: '#b0544f', rand: '#87383a' },
  pankreas: { hell: '#f6dcae', mitte: '#e3b67c', tief: '#b48149', rand: '#8a5f31' },
  duenn: { hell: '#f8c4b2', mitte: '#e69882', tief: '#b2604f', rand: '#7e3b31' },
  zwoelf: { hell: '#f6c09f', mitte: '#e39672', tief: '#ad5f40', rand: '#7d4029' },
  dick: { hell: '#e9c3a2', mitte: '#cc9a74', tief: '#8c5d3d', rand: '#5f3d27' },
  mast: { hell: '#e8b29a', mitte: '#c98670', tief: '#8e5443', rand: '#62372b' },
  oes: { hell: '#eeb0a6', mitte: '#d27a6e', tief: '#974940', rand: '#6c2f2a' },
  zunge: { hell: '#e88f91', mitte: '#c95562', tief: '#8f3343', rand: '#6d2333' },
  druese: { hell: '#f6d8ad', mitte: '#e7bb84', tief: '#b98a53', rand: '#8d6536' },
  wurm: { hell: '#efc0a2', mitte: '#d49676', tief: '#94604a', rand: '#664030' }
};

// ---------- Körperumriss: Kopf im Profil (Blick nach links), Rumpf von vorn ----------
const PROFIL = [[-0.20, 1.02], [-0.30, 1.0], [-0.37, .955], [-0.385, .90], [-0.37, .862], [-0.395, .825], [-0.385, .787], [-0.405, .755], [-0.392, .716], [-0.398, .698], [-0.452, .684], [-0.482, .66],
  [-0.468, .62], [-0.432, .555], [-0.396, .482], [-0.407, .44], [-0.407, .36], [-0.386, .26], [-0.33, .15], [-0.22, .05], [-0.06, 0], [0.10, .012], [0.26, .07], [0.37, .17], [0.43, .30], [0.445, .42],
  [0.42, .55], [0.36, .66], [0.30, .76], [0.27, .86]];
const RUMPF = [[0.25, .98], [0.25, 1.12], [0.31, 1.22], [0.48, 1.31], [0.70, 1.39], [0.88, 1.46], [0.98, 1.55], [1.03, 1.69], [1.01, 1.85], [0.90, 1.97], [0.81, 2.04], [0.80, 2.25], [0.78, 2.50],
  [0.72, 2.75], [0.67, 2.95], [0.68, 3.12], [0.74, 3.32], [0.80, 3.55], [0.82, 3.78], [0.80, 4.00], [0.77, 4.26], [0.20, 4.26], [0.14, 4.07], [0.06, 3.98]];
const UMRISS = glatt([...PROFIL, ...RUMPF, [0, 3.945], ...spiegel(RUMPF).reverse().slice(0, -2), [-0.25, 1.12], [-0.22, 1.06]], true, 6);

// ---------- Organe (Rumpf) ----------
const LEBER = glatt([[-0.70, 2.32], [-0.64, 2.15], [-0.50, 2.05], [-0.33, 2.03], [-0.17, 2.08], [-0.03, 2.16], [0.10, 2.19], [0.24, 2.19], [0.37, 2.21], [0.47, 2.26], [0.42, 2.30], [0.28, 2.35],
  [0.14, 2.40], [0.02, 2.44], [-0.03, 2.47], [-0.08, 2.47], [-0.20, 2.52], [-0.33, 2.58], [-0.40, 2.62], [-0.47, 2.66], [-0.57, 2.71], [-0.64, 2.70], [-0.69, 2.58]], true, 6);
const GALLE = glatt([[-0.30, 2.45], [-0.36, 2.50], [-0.43, 2.58], [-0.47, 2.66], [-0.445, 2.725], [-0.39, 2.72], [-0.36, 2.65], [-0.31, 2.55], [-0.28, 2.48]], true, 6);
const MAGEN = glatt([[0.085, 2.30], [0.135, 2.27], [0.17, 2.17], [0.26, 2.10], [0.38, 2.09], [0.49, 2.14], [0.56, 2.24], [0.595, 2.38], [0.59, 2.53], [0.545, 2.68], [0.45, 2.80], [0.31, 2.88],
  [0.16, 2.90], [0.03, 2.86], [-0.06, 2.78], [-0.10, 2.725], [-0.13, 2.695], [-0.148, 2.688], [-0.148, 2.638], [-0.125, 2.634], [-0.06, 2.65], [0.0, 2.668], [0.06, 2.65], [0.10, 2.57], [0.12, 2.46],
  [0.115, 2.36], [0.10, 2.32]], true, 6);
const PANKREAS = glatt([[-0.235, 2.75], [-0.17, 2.735], [-0.08, 2.745], [0.02, 2.72], [0.14, 2.69], [0.27, 2.65], [0.38, 2.61], [0.45, 2.59], [0.475, 2.605], [0.45, 2.635], [0.36, 2.675], [0.24, 2.72],
  [0.11, 2.765], [0.0, 2.80], [-0.08, 2.83], [-0.10, 2.88], [-0.13, 2.94], [-0.19, 2.96], [-0.235, 2.93], [-0.25, 2.85]], true, 6);
const CAECUM = glatt([[-0.585, 3.44], [-0.605, 3.53], [-0.585, 3.61], [-0.53, 3.645], [-0.465, 3.63], [-0.425, 3.57], [-0.43, 3.48], [-0.47, 3.44]], true, 6);
// Schläuche
const OES = rohr([[0.015, .98], [0.025, 1.12], [0.03, 1.35], [0.035, 1.6], [0.045, 1.85], [0.065, 2.08], [0.09, 2.24], [0.112, 2.31]], f => .072 + .008 * Math.sin(f * 9));
const LUFT = rohr([[-0.085, 1.08], [-0.06, 1.16], [-0.02, 1.25], [0, 1.35], [0, 1.76]], () => .066);
const DUO = rohr([[-0.145, 2.663], [-0.20, 2.64], [-0.255, 2.65], [-0.29, 2.69], [-0.30, 2.77], [-0.295, 2.87], [-0.275, 2.95], [-0.22, 3.0], [-0.12, 3.02], [-0.01, 3.01], [0.07, 2.97], [0.105, 2.91], [0.11, 2.88]], () => .1);
const DD_P = (() => { const P = [[0.11, 2.88], [0.17, 2.93], [0.29, 2.98], [0.40, 3.02], [0.455, 3.07]];
  const reihen = [[3.095, .43, -.37], [3.168, -.36, .44], [3.241, .43, -.38], [3.314, -.37, .43], [3.387, .42, -.38], [3.46, -.37, .40], [3.53, .34, -.39]];
  reihen.forEach(([y, xa, xb], r) => { const n = Math.round(Math.abs(xb - xa) / .07); for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n); P.push([x, y + .03 * Math.sin([0, 2.2, 4.1, 1.3, 3.3, .7, 2.8][r] + x * [11, 13, 10, 12, 14, 9, 12][r]) + .01 * Math.sin(x * 37 + r)]); }
    const nx = reihen[r + 1]; if (nx) P.push([xb + Math.sign(xb - xa) * .055, (y + nx[0]) / 2]); });
  P.push([-0.435, 3.495], [-0.475, 3.49]); return P; })();
const DUENN = rohr(DD_P, () => .094, 6);
const DICK = rohr([[-0.50, 3.48], [-0.52, 3.34], [-0.525, 3.18], [-0.52, 3.03], [-0.50, 2.93], [-0.455, 2.865], [-0.37, 2.875], [-0.25, 2.95], [-0.11, 3.03], [0.04, 3.06], [0.19, 3.02], [0.33, 2.95],
  [0.45, 2.85], [0.53, 2.75], [0.575, 2.665], [0.615, 2.655], [0.625, 2.74], [0.595, 2.88], [0.565, 3.04], [0.55, 3.2], [0.54, 3.34], [0.51, 3.46], [0.44, 3.555], [0.33, 3.61], [0.21, 3.63], [0.11, 3.60],
  [0.055, 3.61], [0.03, 3.65]], (f, s) => { const b = f < .2 ? lerp(.17, .155, f / .2) : f < .62 ? .15 : f < .8 ? lerp(.14, .12, (f - .62) / .18) : lerp(.12, .1, (f - .8) / .2); return b * (1 + .085 * Math.sin(s * 2 * PI / .072)); });
const MAST = rohr([[0.03, 3.63], [0.015, 3.68], [0.004, 3.74], [0, 3.80], [0, 3.85], [0, 3.905]], f => f < .12 ? .1 : f < .62 ? .1 + .065 * Math.sin((f - .12) / .5 * PI) : f < .78 ? lerp(.1, .055, (f - .62) / .16) : .055);
const WURM = rohr([[-0.475, 3.625], [-0.46, 3.68], [-0.43, 3.725], [-0.39, 3.745], [-0.355, 3.735], [-0.34, 3.71]], f => .036 - .006 * f);
// Weg des Bissens in Mund und Magen (ohne eigenen Schlauch)
const wegPfad = P0 => { const P = gleich(glatt(P0, false, 8), .006); return { P, s: laengen(P), len: laengen(P).at(-1) }; };
const MUNDWEG = wegPfad([[-0.36, .768], [-0.30, .748], [-0.2, .73], [-0.1, .735], [-0.045, .775], [-0.012, .85], [0.003, .93], [0.015, .99]]);
const MAGENWEG = wegPfad([[0.112, 2.31], [0.2, 2.38], [0.33, 2.5], [0.42, 2.66], [0.35, 2.8], [0.18, 2.86], [0.0, 2.82], [-0.08, 2.76], [-0.14, 2.665]]);

// ---------- Kopf (Längsschnitt) ----------
const K = {
  nase: [[-0.425, .668], [-0.41, .62], [-0.375, .55], [-0.32, .505], [-0.22, .495], [-0.12, .52], [-0.06, .565], [-0.055, .63], [-0.10, .666], [-0.20, .672], [-0.30, .676], [-0.37, .682]],
  rachen: [[-0.06, .585], [-0.01, .57], [0.035, .60], [0.05, .68], [0.05, .80], [0.045, .90], [0.035, .97], [0.025, 1.0], [0.002, 1.0], [-0.012, .95], [-0.03, .90], [-0.036, .86], [-0.03, .80],
    [-0.022, .77], [-0.03, .72], [-0.05, .68], [-0.06, .63]],
  gaumen: [[-0.372, .69], [-0.30, .682], [-0.20, .678], [-0.12, .676], [-0.12, .697], [-0.20, .70], [-0.30, .704], [-0.372, .712]],
  segel: [[-0.12, .676], [-0.08, .684], [-0.045, .71], [-0.025, .75], [-0.022, .78], [-0.032, .787], [-0.042, .757], [-0.065, .726], [-0.10, .704], [-0.12, .697]],
  hoehle: [[-0.37, .712], [-0.12, .698], [-0.05, .725], [-0.03, .77], [-0.034, .80], [-0.06, .79], [-0.07, .752], [-0.15, .729], [-0.27, .739], [-0.34, .759], [-0.37, .776]],
  zunge: [[-0.36, .79], [-0.355, .772], [-0.33, .752], [-0.27, .735], [-0.19, .725], [-0.11, .726], [-0.062, .742], [-0.038, .775], [-0.032, .815], [-0.037, .86], [-0.05, .885], [-0.09, .895],
    [-0.15, .892], [-0.22, .877], [-0.29, .852], [-0.335, .826], [-0.355, .805]],
  lippen: [[-0.398, .70], [-0.405, .755], [-0.385, .787], [-0.395, .825], [-0.37, .862], [-0.354, .858], [-0.358, .80], [-0.37, .789], [-0.364, .742], [-0.37, .705]],
  kiefer: [[0.045, .60], [0.05, .64], [0.04, .72], [0.03, .80], [0.02, .86], [-0.01, .895], [-0.08, .92], [-0.18, .948], [-0.27, .97], [-0.34, .978], [-0.365, .955], [-0.372, .90], [-0.362, .845]],
  ohrspeichel: [[0.0, .56], [0.05, .552], [0.085, .585], [0.092, .66], [0.08, .74], [0.06, .80], [0.03, .83], [0.005, .80], [-0.02, .73], [-0.03, .65], [-0.02, .59]],
  unterkiefer: ellipse(-0.07, .936, .066, .03, .12, 20), unterzunge: ellipse(-0.255, .886, .056, .016, -.22, 20),
  kehldeckel: [[-0.058, .915], [-0.05, .885], [-0.036, .858], [-0.027, .852], [-0.03, .866], [-0.042, .89], [-0.046, .915]],
  kehlkopf: [[-0.15, .968], [-0.12, .955], [-0.075, .958], [-0.05, .975], [-0.045, 1.06], [-0.07, 1.095], [-0.12, 1.09], [-0.145, 1.05], [-0.16, .99]],
  ohr: [[0.07, .43], [0.12, .415], [0.155, .45], [0.162, .52], [0.147, .59], [0.122, .635], [0.10, .665], [0.075, .672], [0.06, .647], [0.065, .61], [0.055, .56], [0.05, .49]],
  auge: [[-0.376, .472], [-0.356, .458], [-0.33, .455], [-0.31, .464], [-0.33, .478], [-0.356, .482]]
};
const KOPF = {}; for (const n in K) KOPF[n] = glatt(K[n], true, n === 'unterkiefer' || n === 'unterzunge' ? 1 : 5);
KOPF.kiefer = glatt(K.kiefer, false, 5);

// ---------- Organdaten ----------
const ORG = {
  mund: { name: 'Mundhöhle', kurz: 'zerkleinern, einspeicheln', aufgabe: 'Die Zähne zerkleinern die Nahrung, die Zunge mischt sie mit Speichel und formt einen Bissen. Beim Schlucken verschließt der Kehldeckel die Luftröhre. Im Speichel beginnt schon die Verdauung der Stärke.', mass: 'Zähne: 32 (Erwachsene)', zeit: 'Kauen: etwa 10–30 s' },
  speichel: { name: 'Speicheldrüsen', kurz: 'bilden Speichel', aufgabe: 'Drei Paare – Ohr-, Unterkiefer- und Unterzungenspeicheldrüse – bilden den Speichel. Er macht den Bissen gleitfähig und enthält ein Enzym, das Stärke in Zucker zerlegt.', mass: 'zusammen etwa 1–1,5 L Speichel pro Tag', zeit: '' },
  speiseroehre: { name: 'Speiseröhre', kurz: 'transportiert den Bissen', aufgabe: 'Ein Muskelschlauch: Wellen der Ringmuskeln (Peristaltik) schieben den Bissen in den Magen – sogar im Liegen. Hier wird nichts verdaut.', mass: 'Länge etwa 25 cm', zeit: 'etwa 5–10 s' },
  magen: { name: 'Magen', kurz: 'speichert, mischt, Eiweißverdauung beginnt', aufgabe: 'Speichert die Nahrung und knetet sie zu Speisebrei. Der Magensaft enthält Salzsäure, die Keime abtötet, und ein Enzym, das Eiweiß spaltet. Der Pförtner gibt den Brei portionsweise weiter.', mass: 'fasst etwa 1,5 L', zeit: 'etwa 1–5 h (Fettes länger)' },
  leber: { name: 'Leber', kurz: 'bildet Galle, speichert, entgiftet', aufgabe: 'Größte Drüse des Körpers. Sie bildet die Galle, speichert Traubenzucker als Glykogen und baut Giftstoffe ab. Das nährstoffreiche Blut aus dem Darm fließt zuerst durch die Leber (Pfortader).', mass: 'etwa 1,5 kg', zeit: 'Galle: etwa 0,5–1 L pro Tag' },
  galle: { name: 'Gallenblase', kurz: 'speichert Galle', aufgabe: 'Speichert und dickt die Galle aus der Leber ein. Nach einer fettreichen Mahlzeit zieht sie sich zusammen und gibt Galle in den Zwölffingerdarm. Galle zerteilt Fett in feine Tröpfchen.', mass: 'Länge etwa 8–10 cm, fasst etwa 50 mL', zeit: '' },
  pankreas: { name: 'Bauchspeicheldrüse', kurz: 'Verdauungssaft für alle Nährstoffe', aufgabe: 'Liegt hinter dem Magen (gestrichelt). Ihr Verdauungssaft enthält Enzyme für Kohlenhydrate, Eiweiße und Fette und fließt in den Zwölffingerdarm. Außerdem bildet sie Insulin.', mass: 'Länge etwa 15 cm; etwa 1,5 L Saft pro Tag', zeit: '' },
  zwoelf: { name: 'Zwölffingerdarm', kurz: 'Galle und Bauchspeichel kommen hinzu', aufgabe: 'Erster Abschnitt des Dünndarms. Hier münden Gallengang und Bauchspeicheldrüsengang: Galle und Bauchspeichel werden dem Speisebrei zugemischt.', mass: 'Länge etwa 25–30 cm (etwa zwölf Finger breit)', zeit: '' },
  duenn: { name: 'Dünndarm', kurz: 'zerlegt fertig, nimmt Bausteine auf', aufgabe: 'Hier werden Stärke, Eiweiße und Fette vollständig in ihre Bausteine zerlegt. Die Darmzotten nehmen die Bausteine ins Blut bzw. in die Lymphe auf.', mass: 'Länge etwa 3–5 m', zeit: 'etwa 3–6 h' },
  dick: { name: 'Dickdarm', kurz: 'entzieht Wasser', aufgabe: 'Entzieht dem Speisebrei Wasser und Mineralstoffe; der Rest wird zu Kot eingedickt. Darmbakterien zersetzen einen Teil der Ballaststoffe.', mass: 'Länge etwa 1,5 m', zeit: 'etwa 1–3 Tage' },
  blind: { name: 'Blinddarm mit Wurmfortsatz', kurz: 'Anfang des Dickdarms', aufgabe: 'Der Blinddarm ist der Anfang des Dickdarms; hier mündet der Dünndarm. An ihm hängt der Wurmfortsatz mit Abwehrzellen. Entzündet er sich, spricht man von „Blinddarmentzündung“.', mass: 'Blinddarm etwa 7 cm, Wurmfortsatz etwa 8–10 cm', zeit: '' },
  mast: { name: 'Mastdarm und After', kurz: 'sammelt Kot, Ausscheidung', aufgabe: 'Sammelt den Kot. Ist er gefüllt, spüren wir Stuhldrang. Zwei Schließmuskeln am After halten den Kot zurück, bis wir ihn ausscheiden.', mass: 'Mastdarm etwa 15 cm', zeit: 'bis zur Ausscheidung' }
};
const ORG_IDS = Object.keys(ORG);
const ANKER = { mund: [-0.30, .82, 'links'], speichel: [0.05, .72, 'rechts'], speiseroehre: [0.035, 1.62, 'rechts'], leber: [-0.42, 2.32, 'links'], galle: [-0.44, 2.69, 'links'], magen: [0.45, 2.47, 'rechts'],
  pankreas: [0.30, 2.68, 'rechts'], zwoelf: [-0.30, 2.77, 'links'], duenn: [0.18, 3.31, 'rechts'], dick: [-0.52, 3.2, 'links'], blind: [-0.37, 3.735, 'links'], mast: [0.0, 3.8, 'rechts'] };
// Trefferflächen (Einheiten), Reihenfolge = von oben nach unten im Bild
const TREFFER = (() => { const p = (...L) => { const q = new Path2D(); L.forEach(x => q.addPath(x)); return q; };
  return [['galle', pfad2d(GALLE)], ['leber', pfad2d(LEBER)], ['pankreas', pfad2d(PANKREAS)], ['magen', pfad2d(MAGEN)], ['mast', MAST.pfad], ['blind', p(pfad2d(CAECUM), WURM.pfad)], ['dick', DICK.pfad],
    ['zwoelf', DUO.pfad], ['duenn', DUENN.pfad], ['speiseroehre', OES.pfad], ['mund', p(pfad2d(KOPF.zunge), pfad2d(KOPF.hoehle), pfad2d(KOPF.lippen))],
    ['speichel', p(pfad2d(KOPF.ohrspeichel), pfad2d(KOPF.unterkiefer), pfad2d(KOPF.unterzunge))]]; })();
const UMRISS_ORGAN = { galle: [GALLE], leber: [LEBER], pankreas: [PANKREAS], magen: [MAGEN], mast: [MAST.umriss()], blind: [CAECUM, WURM.umriss()], dick: [DICK.umriss()], zwoelf: [DUO.umriss()],
  duenn: [DUENN.umriss()], speiseroehre: [OES.umriss()], mund: [KOPF.zunge, KOPF.hoehle], speichel: [KOPF.ohrspeichel, KOPF.unterkiefer, KOPF.unterzunge] };

// ---------- Körper malen (einmal je Größe/Design, zwischengespeichert) ----------
const koerperMalen = (k, dk) => {
  const knF = dk ? 'rgba(226,232,240,.10)' : 'rgba(150,120,95,.10)', knS = dk ? 'rgba(226,232,240,.30)' : 'rgba(130,100,80,.40)';
  k.lineJoin = 'round'; k.lineCap = 'round';
  // Körper als „Glaskörper“: weiche Fläche, Rand dichter
  k.beginPath(); poly(k, UMRISS, true); const gk = k.createLinearGradient(0, 0, 0, 4.2);
  if (dk) { gk.addColorStop(0, 'rgba(176,192,220,.20)'); gk.addColorStop(1, 'rgba(120,138,170,.12)'); } else { gk.addColorStop(0, '#f6e1d4'); gk.addColorStop(1, '#ecccb9'); } k.fillStyle = gk; k.fill();
  k.save(); k.beginPath(); poly(k, UMRISS, true); k.clip(); for (const [b, a] of [[.5, .045], [.25, .06], [.1, .09]]) { k.beginPath(); poly(k, UMRISS, true); k.strokeStyle = dk ? `rgba(205,218,240,${a})` : `rgba(170,100,70,${a})`; k.lineWidth = b; k.stroke(); }
  for (const s of [-1, 1]) { k.beginPath(); poly(k, ellipse(s * .925, 1.905, .125, .05, s > 0 ? 2.38 : PI - 2.38), true); k.fillStyle = dk ? 'rgba(150,165,190,.16)' : 'rgba(205,140,120,.30)'; k.fill(); k.strokeStyle = dk ? 'rgba(214,224,240,.3)' : 'rgba(140,90,66,.4)'; k.lineWidth = lw(1); k.stroke(); }
  k.restore();
  k.beginPath(); poly(k, UMRISS, true); k.strokeStyle = dk ? 'rgba(214,224,240,.62)' : 'rgba(140,90,66,.72)'; k.lineWidth = lw(1.5); k.stroke();
  // Skelett nur angedeutet: Halswirbel, Schlüsselbeine, Brustbein, Becken
  k.fillStyle = knF; k.strokeStyle = knS; k.lineWidth = lw(1);
  for (let i = 0; i < 6; i++) { const y = .67 + i * .066; L.rr(k, .072, y, .09, .052, .012); k.fill(); k.stroke(); k.beginPath(); k.moveTo(.16, y + .02); k.lineTo(.255, y + .045 + i * .004); k.lineWidth = lw(2.2); k.stroke(); k.lineWidth = lw(1); }
  for (const s of [-1, 1]) { k.beginPath(); poly(k, glatt([[.06, 1.37], [.3, 1.405], [.55, 1.36], [.8, 1.43]].map(([x, y]) => [s * x, y]), false, 6)); k.lineWidth = .034; k.strokeStyle = knF; k.stroke(); k.lineWidth = lw(1); k.strokeStyle = knS; k.stroke(); }
  k.beginPath(); poly(k, glatt([[-0.07, 1.38], [0.07, 1.38], [0.06, 1.55], [0.045, 1.6], [0.05, 2.15], [0.03, 2.22], [0, 2.3], [-0.03, 2.22], [-0.05, 2.15], [-0.045, 1.6], [-0.06, 1.55]], true, 4), true); k.fill(); k.stroke();
  for (const s of [-1, 1]) { k.beginPath(); poly(k, glatt([[.12, 3.28], [.30, 3.12], [.50, 3.05], [.64, 3.10], [.67, 3.22], [.62, 3.36], [.56, 3.50], [.54, 3.62], [.44, 3.70], [.28, 3.72], [.10, 3.74], [.03, 3.76], [.08, 3.6], [.14, 3.45]].map(([x, y]) => [s * x, y]), true, 5), true); k.fill(); k.stroke();
    k.beginPath(); k.arc(s * .55, 3.66, .065, 0, 7); k.fill(); k.stroke(); }
  k.beginPath(); poly(k, glatt([[-0.13, 3.25], [0.13, 3.25], [0.09, 3.5], [0.04, 3.62], [-0.04, 3.62], [-0.09, 3.5]], true, 4), true); k.fill(); k.stroke();
  // Zwerchfell
  k.beginPath(); poly(k, glatt([[-0.74, 2.42], [-0.62, 2.15], [-0.42, 2.02], [-0.18, 2.08], [0, 2.18], [0.18, 2.1], [0.4, 2.06], [0.6, 2.17], [0.73, 2.42]], false, 8)); k.strokeStyle = dk ? 'rgba(220,150,150,.30)' : 'rgba(170,80,70,.30)'; k.lineWidth = .028; k.stroke();

  // ---- Kopf im Längsschnitt ----
  const luft = dk ? 'rgba(12,18,28,.55)' : 'rgba(120,80,80,.22)';
  k.beginPath(); poly(k, KOPF.nase, true); k.fillStyle = dk ? 'rgba(150,84,88,.42)' : 'rgba(196,118,112,.38)'; k.fill(); k.strokeStyle = 'rgba(120,60,60,.35)'; k.lineWidth = lw(1); k.stroke();
  for (const [x, y, rx, ry] of [[-0.19, .646, .105, .013], [-0.18, .602, .088, .011], [-0.16, .558, .062, .009]]) { /* Nasenmuscheln: flache, gebogene Wülste; darunter der dunkle Nasengang */
    const P = glatt([[x - rx, y + ry * .3], [x - rx * .5, y - ry], [x + rx * .5, y - ry * 1.1], [x + rx, y - ry * .2], [x + rx * .7, y + ry * .9], [x - rx * .2, y + ry * 1.1]], true, 6);
    k.beginPath(); k.moveTo(x - rx * .9, y + ry * 1.5); k.quadraticCurveTo(x, y + ry * 2.6, x + rx * .9, y + ry * 1.4); k.strokeStyle = luft; k.lineWidth = .012; k.stroke();
    organMalen(k, P, { hell: '#e9aaa4', mitte: '#cf8580', tief: '#9c5551', rand: '#7d4442' }, { rs: .12, glanz: .25 }); }
  k.beginPath(); poly(k, KOPF.rachen, true); k.fillStyle = luft; k.fill();
  k.beginPath(); k.moveTo(.05, .62); k.quadraticCurveTo(.07, .8, .045, 1.0); k.strokeStyle = '#c9837c'; k.lineWidth = .02; k.stroke(); /* Rachenhinterwand */
  organMalen(k, KOPF.gaumen, { hell: '#f6efe2', mitte: '#e2d6c0', tief: '#b9a98c', rand: '#8f8068' }, { rs: .2, glanz: .2 });
  organMalen(k, KOPF.segel, { hell: '#f3b1ad', mitte: '#dc8580', tief: '#a8524f', rand: '#7d3a38' }, { rs: .2 });
  k.beginPath(); poly(k, KOPF.hoehle, true); k.fillStyle = dk ? 'rgba(60,14,20,.75)' : 'rgba(120,40,45,.55)'; k.fill();
  // Zähne: Schneidezähne im Schnitt, Backenzähne seitlich dahinter
  const zahn = (x, y0, y1, b, oben, a = 1) => { k.save(); k.globalAlpha = a; const g = k.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, '#fffdf6'); g.addColorStop(.6, '#ece6d4'); g.addColorStop(1, '#bdb39b'); k.fillStyle = g;
    k.beginPath(); if (oben) { k.moveTo(x - b / 2, y0); k.lineTo(x - b * .45, y1 - b * .25); k.quadraticCurveTo(x, y1 + b * .12, x + b * .45, y1 - b * .25); k.lineTo(x + b / 2, y0); }
    else { k.moveTo(x - b / 2, y0); k.lineTo(x - b * .45, y1 + b * .25); k.quadraticCurveTo(x, y1 - b * .12, x + b * .45, y1 + b * .25); k.lineTo(x + b / 2, y0); } k.closePath(); k.fill(); k.strokeStyle = '#8f8670'; k.lineWidth = lw(.8); k.stroke(); k.restore(); };
  [[-0.335, .022], [-0.305, .024], [-0.27, .03], [-0.23, .034], [-0.19, .036], [-0.15, .034]].forEach(([x, b], i) => { zahn(x, .70, .772, b, true, .75); zahn(x, .845, .778, b, false, .75); });
  k.save(); k.translate(-0.372, .70); k.rotate(.16); zahn(0, 0, .077, .026, true); k.restore(); k.save(); k.translate(-0.362, .842); k.rotate(-.1); zahn(0, 0, -.068, .024, false); k.restore();
  k.beginPath(); poly(k, glatt([[-0.36, .70], [-0.25, .708], [-0.14, .704]], false, 4)); k.strokeStyle = '#d98e8e'; k.lineWidth = .014; k.stroke(); /* Zahnfleisch */
  k.beginPath(); poly(k, glatt([[-0.355, .842], [-0.25, .838], [-0.14, .836]], false, 4)); k.stroke();
  organMalen(k, KOPF.zunge, F.zunge, { rs: .45, glanz: .3, gx: .35, gy: .15, innen: () => { const z = L.zufall(3); k.fillStyle = 'rgba(255,215,215,.35)'; for (let i = 0; i < 40; i++) { const t = z(), x = lerp(-0.33, -0.07, t), y = .742 - Math.sin(t * PI) * .012 + z() * .01; k.beginPath(); k.arc(x, y, .0045, 0, 7); k.fill(); } } });
  k.beginPath(); poly(k, KOPF.lippen, true); k.fillStyle = 'rgba(200,90,95,.45)'; k.fill();
  k.beginPath(); poly(k, KOPF.kiefer); k.strokeStyle = knS; k.lineWidth = .02; k.stroke();
  k.beginPath(); poly(k, ellipse(-0.105, .925, .03, .008, -.2, 16), true); k.fillStyle = knS; k.fill(); /* Zungenbein */
  // Speicheldrüsen mit Ausführungsgängen
  for (const n of ['ohrspeichel', 'unterkiefer', 'unterzunge']) { k.save(); k.globalAlpha = .88; organMalen(k, KOPF[n], F.druese, { rs: .3, innen: () => laeppchen(k, KOPF[n], n === 'ohrspeichel' ? 26 : 10, 'rgba(140,95,45,.35)', n.length) }); k.restore(); }
  k.strokeStyle = '#c99a5f'; k.lineWidth = lw(1.8); for (const P of [[[-0.02, .655], [-0.12, .665], [-0.22, .69], [-0.25, .70]], [[-0.11, .922], [-0.2, .885], [-0.30, .846]]]) { k.beginPath(); poly(k, glatt(P, false, 6)); k.stroke(); }
  organMalen(k, KOPF.kehldeckel, { hell: '#fbf3d9', mitte: '#eadbb0', tief: '#bfa878', rand: '#8f7c52' }, { rs: .15 });
  k.save(); k.globalAlpha = .75; organMalen(k, KOPF.kehlkopf, { hell: '#e6eef5', mitte: '#c8d6e2', tief: '#93a7b8', rand: '#6d8195' }, { rs: .25 }); k.restore();
  k.beginPath(); k.moveTo(-0.06, .93); k.quadraticCurveTo(-0.085, 1.0, -0.085, 1.09); k.strokeStyle = 'rgba(60,70,90,.5)'; k.lineWidth = lw(1.2); k.stroke();
  // Ohr, Auge, Nase, Braue (Haut außen)
  k.beginPath(); poly(k, KOPF.ohr, true); k.fillStyle = dk ? 'rgba(190,205,230,.22)' : 'rgba(225,165,140,.55)'; k.fill(); k.strokeStyle = dk ? 'rgba(214,224,240,.55)' : 'rgba(140,90,66,.65)'; k.lineWidth = lw(1.1); k.stroke();
  k.beginPath(); k.moveTo(.088, .47); k.bezierCurveTo(.14, .46, .145, .56, .11, .6); k.moveTo(.09, .52); k.quadraticCurveTo(.115, .54, .095, .58); k.lineWidth = lw(1); k.stroke();
  k.beginPath(); poly(k, KOPF.auge, true); k.fillStyle = '#f4f1ea'; k.fill(); k.fillStyle = '#5b3a24'; k.beginPath(); k.ellipse(-0.366, .469, .007, .011, 0, 0, 7); k.fill();
  k.beginPath(); poly(k, KOPF.auge, true); k.strokeStyle = dk ? 'rgba(214,224,240,.7)' : 'rgba(110,70,50,.8)'; k.lineWidth = lw(1); k.stroke();
  k.beginPath(); k.moveTo(-0.392, .428); k.quadraticCurveTo(-0.34, .41, -0.29, .425); k.strokeStyle = dk ? 'rgba(214,224,240,.45)' : 'rgba(90,60,40,.55)'; k.lineWidth = lw(2.2); k.stroke();
  k.beginPath(); k.ellipse(-0.432, .648, .028, .018, -.3, PI * .35, PI * 1.6); k.lineWidth = lw(1); k.stroke();
  k.beginPath(); k.moveTo(-0.392, .787); k.quadraticCurveTo(-0.375, .79, -0.36, .786); k.strokeStyle = 'rgba(110,40,45,.7)'; k.stroke();

  // ---- Speiseröhre, Luftröhre ----
  rohrMalen(k, OES, F.oes, { nach: (a, b) => { k.strokeStyle = 'rgba(120,50,45,.18)'; k.lineWidth = lw(.8); k.beginPath(); for (let i = a; i <= b; i++) { const p = OES.P[i], n = OES.n[i]; const q = [p[0] + n[0] * OES.w[i] * .2, p[1] + n[1] * OES.w[i] * .2]; i === a ? k.moveTo(...q) : k.lineTo(...q); } k.stroke(); } });
  k.save(); k.globalAlpha = .55; rohrMalen(k, LUFT, { hell: '#f2f6fa', mitte: '#cfdbe6', tief: '#8ea2b6', rand: '#62778c' });
  k.strokeStyle = 'rgba(90,110,135,.6)'; k.lineWidth = lw(1); for (let i = 8; i < LUFT.N - 2; i += 5) { const p = LUFT.P[i], n = LUFT.n[i], w = LUFT.w[i] * .48; k.beginPath(); k.moveTo(p[0] + n[0] * w, p[1] + n[1] * w); k.quadraticCurveTo(p[0] + .008, p[1] + .01, p[0] - n[0] * w, p[1] - n[1] * w); k.stroke(); }
  for (const s of [-1, 1]) { k.beginPath(); k.moveTo(0, 1.74); k.quadraticCurveTo(s * .06, 1.8, s * .14, 1.88); k.strokeStyle = '#a9bacb'; k.lineWidth = .045; k.stroke(); }
  k.restore();

  // ---- Bauchspeicheldrüse, Gänge, Zwölffingerdarm ----
  organMalen(k, PANKREAS, F.pankreas, { rs: .5, innen: () => laeppchen(k, PANKREAS, 70, 'rgba(140,90,40,.30)', 9) });
  const gang = (P, f, b) => { k.beginPath(); poly(k, glatt(P, false, 6)); k.strokeStyle = 'rgba(0,0,0,.25)'; k.lineWidth = lw(b + 1.6); k.stroke(); k.strokeStyle = f; k.lineWidth = lw(b); k.stroke(); };
  gang([[0.42, 2.615], [0.25, 2.69], [0.08, 2.75], [-0.08, 2.79], [-0.2, 2.83], [-0.245, 2.835]], '#d8a35e', 2);
  gang([[-0.29, 2.47], [-0.235, 2.52], [-0.235, 2.65], [-0.25, 2.76], [-0.26, 2.83]], '#4f8f45', 2.6); gang([[-0.17, 2.43], [-0.205, 2.48], [-0.232, 2.53]], '#4f8f45', 2.2);
  rohrMalen(k, DUO, F.zwoelf);
  // ---- Dünndarm (Schlingen; später gezeichnete Abschnitte liegen vorn) ----
  k.beginPath(); poly(k, glatt([[-0.43, 3.04], [0.08, 2.96], [0.5, 3.02], [0.5, 3.46], [0.40, 3.56], [-0.05, 3.58], [-0.44, 3.57]], true, 6), true); k.fillStyle = 'rgba(90,30,30,.35)'; k.fill();
  rohrMalen(k, DUENN, F.duenn, { stueck: 34 });
  // ---- Dickdarm: Wurmfortsatz, Bandstreifen, Haustren, Fettanhängsel, Blinddarm ----
  rohrMalen(k, WURM, F.wurm);
  rohrMalen(k, DICK, F.dick, { nach: (a, b) => {
    k.beginPath(); for (let i = a; i <= b; i++) { const p = DICK.P[i], n = DICK.n[i], o = DICK.w[i] * .12; i === a ? k.moveTo(p[0] + n[0] * o, p[1] + n[1] * o) : k.lineTo(p[0] + n[0] * o, p[1] + n[1] * o); } k.strokeStyle = 'rgba(255,240,222,.32)'; k.lineWidth = .016; k.stroke(); } });
  for (let j = 0; ; j++) { const sa = (.75 + j) * .072; if (sa > DICK.len - .1) break; const i = DICK.index(sa), p = DICK.P[i], n = DICK.n[i], w = DICK.w[i] * .46, t = [n[1], -n[0]];
    k.beginPath(); k.moveTo(p[0] + n[0] * w, p[1] + n[1] * w); k.quadraticCurveTo(p[0] - t[0] * .018, p[1] - t[1] * .018, p[0] - n[0] * w, p[1] - n[1] * w); k.strokeStyle = 'rgba(80,40,22,.42)'; k.lineWidth = lw(1.4); k.stroke();
    k.beginPath(); k.moveTo(p[0] + n[0] * w + t[0] * .006, p[1] + n[1] * w + t[1] * .006); k.quadraticCurveTo(p[0] - t[0] * .012, p[1] - t[1] * .012, p[0] - n[0] * w + t[0] * .006, p[1] - n[1] * w + t[1] * .006); k.strokeStyle = 'rgba(255,235,215,.18)'; k.stroke();
    if (j % 4 === 2 && sa < DICK.len * .85) { const q = [p[0] - n[0] * (w + .006), p[1] - n[1] * (w + .006)], g = k.createRadialGradient(q[0] - .004, q[1] - .004, .002, q[0], q[1], .016); g.addColorStop(0, '#f6e7b8'); g.addColorStop(1, '#c7a45a');
      k.fillStyle = g; k.beginPath(); k.ellipse(q[0], q[1], .015, .009, Math.atan2(n[1], n[0]) + (j % 8 ? .5 : -.5), 0, 7); k.fill(); k.strokeStyle = 'rgba(140,105,40,.7)'; k.lineWidth = lw(.6); k.stroke(); } }
  organMalen(k, CAECUM, F.dick, { rs: .5, innen: () => { k.strokeStyle = 'rgba(80,40,22,.35)'; k.lineWidth = lw(1.3); for (const y of [3.5, 3.575]) { k.beginPath(); k.moveTo(-0.6, y); k.quadraticCurveTo(-0.52, y + .02, -0.43, y - .01); k.stroke(); } } });
  // ---- Mastdarm, Schließmuskel, After ----
  rohrMalen(k, MAST, F.mast);
  for (const s of [-1, 1]) { k.beginPath(); poly(k, ellipse(s * .04, 3.872, .016, .028, 0, 16), true); const g = k.createLinearGradient(s * .03, 0, s * .06, 0); g.addColorStop(0, '#b3483f'); g.addColorStop(1, '#7a2a24'); k.fillStyle = g; k.fill(); }
  k.beginPath(); k.moveTo(-0.018, 3.905); k.quadraticCurveTo(0, 3.911, .018, 3.905); k.strokeStyle = 'rgba(60,25,20,.8)'; k.lineWidth = lw(1.6); k.stroke();
  // ---- Magen mit Gefäßen an den Krümmungen, Pförtner; verdeckte Bauchspeicheldrüse durchscheinend ----
  organMalen(k, MAGEN, F.magen, { glanz: .3, innen: () => { k.strokeStyle = 'rgba(150,60,60,.10)'; k.lineWidth = lw(1); for (let i = 0; i < 9; i++) { k.beginPath(); k.moveTo(.16 + i * .045, 2.15 + i * .01); k.quadraticCurveTo(.25 + i * .02, 2.6, -0.05 + i * .05, 2.86); k.stroke(); } } });
  k.beginPath(); k.moveTo(-0.13, 2.632); k.lineTo(-0.128, 2.70); k.strokeStyle = 'rgba(110,40,40,.55)'; k.lineWidth = lw(3); k.stroke();
  const gefaess = (P, aus) => { const Q = glatt(P, false, 6); for (const [f, d] of [['#c0262d', 0], ['#2c4fae', .013]]) { k.beginPath(); poly(k, Q.map(([x, y]) => [x + aus[0] * d, y + aus[1] * d])); k.strokeStyle = f; k.lineWidth = lw(1.8); k.stroke();
    k.lineWidth = lw(.9); for (let i = 4; i < Q.length - 2; i += 7) { const [x, y] = Q[i]; k.beginPath(); k.moveTo(x + aus[0] * d, y + aus[1] * d); k.lineTo(x - aus[0] * .05 + (i % 2 ? .01 : -.01), y - aus[1] * .05); k.stroke(); } } };
  gefaess([[0.625, 2.37], [0.625, 2.55], [0.58, 2.71], [0.48, 2.84], [0.33, 2.935], [0.15, 2.968], [0.01, 2.94], [-0.085, 2.855]], [.45, .9]);
  gefaess([[0.105, 2.36], [0.112, 2.48], [0.09, 2.575], [0.04, 2.618], [-0.05, 2.607]], [-.7, -.7]);
  k.save(); k.beginPath(); poly(k, MAGEN, true); k.clip(); k.globalAlpha = .4; k.beginPath(); poly(k, PANKREAS, true); k.fillStyle = F.pankreas.mitte; k.fill(); k.globalAlpha = 1;
  k.setLineDash([.02, .014]); k.strokeStyle = F.pankreas.rand; k.lineWidth = lw(1.4); k.stroke(); k.setLineDash([]); k.restore();
  // ---- Leber, Gallenblase ----
  organMalen(k, LEBER, F.leber, { glanz: .22, gx: .3, gy: .2, innen: () => { k.beginPath(); k.moveTo(-0.0, 2.17); k.bezierCurveTo(-0.02, 2.28, -0.04, 2.38, -0.055, 2.47); k.strokeStyle = 'rgba(255,215,200,.35)'; k.lineWidth = lw(1.6); k.stroke(); } });
  k.save(); k.beginPath(); poly(k, LEBER, true); k.clip(); k.globalAlpha = .42; k.beginPath(); poly(k, GALLE, true); k.fillStyle = F.galle.mitte; k.fill(); k.globalAlpha = 1; k.setLineDash([.018, .012]); k.strokeStyle = '#a9e29c'; k.lineWidth = lw(1.3); k.stroke(); k.setLineDash([]); k.restore();
  k.save(); k.beginPath(); k.rect(-2, -1, 4, 6); poly(k, LEBER, true); k.clip('evenodd'); organMalen(k, GALLE, F.galle, { rs: .3, glanz: .4 }); k.restore();
  // Rippenbogen (vor den Organen, durchscheinend)
  for (const s of [-1, 1]) { k.beginPath(); poly(k, glatt([[.04, 2.22], [.2, 2.36], [.4, 2.53], [.56, 2.70], [.64, 2.76], [.70, 2.70]].map(([x, y]) => [s * x, y]), false, 6)); k.strokeStyle = dk ? 'rgba(226,232,240,.22)' : 'rgba(130,100,80,.28)'; k.lineWidth = .022; k.stroke(); }
  // unten weich ausblenden (Oberschenkel angeschnitten)
  k.save(); k.globalCompositeOperation = 'destination-out'; const fg = k.createLinearGradient(0, 4.02, 0, 4.27); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); k.fillStyle = fg; k.fillRect(-1.3, 4.0, 2.6, .35); k.restore();
};
const cacheK = new Map();
const koerperBild = (u, dpr) => { const dk = L.dunkel(), key = [Math.round(u * 4), dk, dpr].join('|'); let b = cacheK.get(key);
  if (!b) { const cv = document.createElement('canvas'), W0 = 2.4 * u, H0 = 4.34 * u; cv.width = Math.ceil(W0 * dpr); cv.height = Math.ceil(H0 * dpr); const k = cv.getContext('2d');
    k.scale(dpr, dpr); k.translate(1.2 * u, .04 * u); k.scale(u, u); U = u; koerperMalen(k, dk);
    b = { cv, w: W0, h: H0, ox: 1.2 * u, oy: .04 * u }; if (cacheK.size > 6) cacheK.delete(cacheK.keys().next().value); cacheK.set(key, b); }
  return b; };
const inEinheiten = (c, bx, by, u, fn) => { c.save(); c.translate(bx, by); c.scale(u, u); U = u; fn(); c.restore(); };
// Organ hervorheben (Leuchtkontur in Farbe f)
const leuchte = (c, bx, by, u, id, f, a = 1) => inEinheiten(c, bx, by, u, () => { c.globalAlpha = a; c.shadowColor = f; c.shadowBlur = 14; c.strokeStyle = f; c.lineWidth = lw(3); c.lineJoin = 'round';
  for (const P of UMRISS_ORGAN[id]) { c.beginPath(); poly(c, P, true); c.stroke(); } c.shadowBlur = 0; c.fillStyle = M.alpha(f, .1 * a); for (const P of UMRISS_ORGAN[id]) { c.beginPath(); poly(c, P, true); c.fill(); } });
const trefferKtx = document.createElement('canvas').getContext('2d');
const trifftOrgan = (x, y) => { for (const [id, p] of TREFFER) if (trefferKtx.isPointInPath(p, x, y)) return id; return null; };

// ---------- Weg der Nahrung ----------
const STATIONEN = [
  { id: 'mund', name: 'Mundhöhle', dauer: 3.4, sim: [0, 20], laenge: '–', zeit: '10–30 s' },
  { id: 'speiseroehre', name: 'Speiseröhre', dauer: 2.4, sim: [20, 28], laenge: '25 cm', zeit: '5–10 s' },
  { id: 'magen', name: 'Magen', dauer: 6, sim: [28, 3 * 3600], laenge: 'fasst 1,5 L', zeit: '1–5 h' },
  { id: 'zwoelf', name: 'Zwölffingerdarm', dauer: 2.2, sim: [3 * 3600, 3.25 * 3600], laenge: '25–30 cm', zeit: '' },
  { id: 'duenn', name: 'Dünndarm', dauer: 9, sim: [3.25 * 3600, 8 * 3600], laenge: '3–5 m', zeit: '3–6 h' },
  { id: 'dick', name: 'Dickdarm', dauer: 8, sim: [8 * 3600, 32 * 3600], laenge: '1,5 m', zeit: '1–3 Tage' },
  { id: 'mast', name: 'Mastdarm, After', dauer: 2.6, sim: [32 * 3600, 34 * 3600], laenge: '15 cm', zeit: 'bis zur Ausscheidung' }];
const WEG_GESAMT = STATIONEN.reduce((s, x) => s + x.dauer, 0);
const zeitText = s => { s = Math.round(s); if (s < 60) return s + ' s'; if (s < 3600) return Math.round(s / 60) + ' min'; const hh = Math.floor(s / 3600), mi = Math.round((s % 3600) / 60);
  if (hh >= 24) return `1 Tag ${hh - 24} h`; return hh + ' h' + (mi ? ' ' + mi + ' min' : ''); };
const wegZustand = t => { let r = t; for (let i = 0; i < STATIONEN.length; i++) { const S = STATIONEN[i]; if (r <= S.dauer || i === STATIONEN.length - 1) { const p = kl(r / S.dauer); return { i, S, p, sim: lerp(S.sim[0], S.sim[1], p) }; } r -= S.dauer; } };
const aufPfad = (W, q) => { const sa = kl(q) * W.len; let lo = 0, hi = W.P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (W.s[m] < sa) lo = m; else hi = m; }
  const t = W.s[hi] > W.s[lo] ? (sa - W.s[lo]) / (W.s[hi] - W.s[lo]) : 0, a = W.P[lo], b = W.P[hi], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, i: lo }; };
const ROHR_VON = { speiseroehre: OES, zwoelf: DUO, duenn: DUENN, dick: DICK, mast: MAST };

// Bissen-Form (Brocken), Speisebrei, Kot
const brocken = (c, x, y, r, f, seed, wink = 0) => { const z = L.zufall(seed), P = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI + wink; P.push([x + Math.cos(a) * r * (.78 + z() * .3), y + Math.sin(a) * r * (.78 + z() * .3)]); }
  c.beginPath(); poly(c, glatt(P, true, 4), true); const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, misch(f, '#ffffff', .35)); g.addColorStop(.6, f); g.addColorStop(1, misch(f, '#000000', .35)); c.fillStyle = g; c.fill();
  c.strokeStyle = misch(f, '#000000', .5); c.lineWidth = lw(.8); c.stroke(); };

// Peristaltik-Bild (Längsschnitt der Speiseröhre)
const peristaltik = (c, x, y, w, hh, T, k, ziel = 'zum Magen') => { const dk = L.dunkel(), cy = y + hh * .56, x0 = x + 14 * k, x1 = x + w - 14 * k, R0 = hh * .13, mus = hh * .1, muk = hh * .05;
  const g0 = c.createLinearGradient(0, y, 0, y + hh); g0.addColorStop(0, dk ? '#2a2f3a' : '#f3e6df'); g0.addColorStop(1, dk ? '#1f232c' : '#e9d6cc'); c.fillStyle = g0; c.fillRect(x, y, w, hh);
  const per = (x1 - x0) * 1.35, xw = x0 - (x1 - x0) * .15 + ((T * 80 * k) % per), xb = xw + R0 * 2.6, rb = R0 * 1.15;
  const r = xx => { const q = R0 * (1 - .82 * Math.exp(-(((xx - xw) / (R0 * 1.4)) ** 2))), d = (xx - xb) / (rb * 1.5), bol = Math.abs(d) < 1 ? rb * Math.sqrt(1 - d * d) * 1.06 : 0; return Math.max(q, bol, R0 * .18); };
  const xs = []; for (let xx = x0; xx <= x1 + .1; xx += 3) xs.push(xx);
  const kurve = (fy) => xs.map(xx => [xx, fy(xx)]);
  const flaeche = (oben, unten, fill) => { c.beginPath(); poly(c, oben.concat(unten.slice().reverse()), true); c.fillStyle = fill; c.fill(); };
  for (const s of [-1, 1]) { const aus = kurve(xx => cy + s * (r(xx) + muk + mus + 4 * k)), musI = kurve(xx => cy + s * (r(xx) + muk)), lum = kurve(xx => cy + s * r(xx));
    const gm = c.createLinearGradient(0, cy + s * R0, 0, cy + s * (R0 + mus + muk + 6 * k)); gm.addColorStop(0, '#b4473f'); gm.addColorStop(1, '#7c2620');
    flaeche(musI, aus, gm); flaeche(lum, musI, '#eba79c');
    c.strokeStyle = 'rgba(70,15,12,.35)'; c.lineWidth = 1; for (let i = 0; i < xs.length; i += 2) { const xx = xs[i], a = cy + s * (r(xx) + muk + 1), b = cy + s * (r(xx) + muk + mus + 3 * k); c.beginPath(); c.moveTo(xx, a); c.lineTo(xx, b); c.stroke(); }
    c.beginPath(); poly(c, aus); c.strokeStyle = '#5c1c17'; c.lineWidth = 1.2; c.stroke(); }
  c.beginPath(); poly(c, kurve(xx => cy - r(xx)).concat(kurve(xx => cy + r(xx)).reverse()), true); c.fillStyle = '#4a1f22'; c.fill();
  U = 1; brocken(c, xb, cy, rb * .98, '#c99a5b', 7);
  const fa = M.fach();
  if (xw > x0 + 10 && xw < x1 - 10) { for (const s of [-1, 1]) { const yy = cy + s * (R0 * .25 + muk + mus + 22 * k); c.strokeStyle = fa; c.fillStyle = fa; L.pfeil(c, xw, yy + s * 8 * k, xw, cy + s * (R0 * .3 + muk + mus + 6 * k), fa, 2.5 * k, 9 * k); }
    M.text(c, 'Ringmuskeln ziehen sich zusammen', L.clamp(xw, x0 + 110 * k, x1 - 110 * k), y + 46 * k, { stufe: 'achse', al: 'center', k, halo: true, farbe: M.farbe('text') }); }
  M.text(c, 'Bissen', L.clamp(xb, x0 + 30 * k, x1 - 30 * k), cy + R0 * 2.6 + muk + mus + 22 * k, { stufe: 'achse', al: 'center', k, halo: true, farbe: M.farbe('text') });
  L.pfeil(c, x1 - 70 * k, y + hh - 12 * k, x1 - 8 * k, y + hh - 12 * k, M.farbe('muted'), 2 * k, 8 * k); M.text(c, ziel, x1 - 76 * k, y + hh - 8 * k, { stufe: 'achse', al: 'right', k }); };

// ---------- Zerlegung der Nährstoffe ----------
const ZST = [{ id: 'mund', name: 'Mund', org: ['mund', 'speichel'] }, { id: 'magen', name: 'Magen', org: ['magen'] }, { id: 'duenn', name: 'Dünndarm', org: ['zwoelf', 'duenn', 'pankreas', 'leber', 'galle'] }, { id: 'blut', name: 'Aufnahme ins Blut', org: ['duenn'] }];
const SAFT = { mund: ['Speichel', 'aus den Speicheldrüsen – enthält ein Enzym, das Stärke spaltet.'], magen: ['Magensaft', 'Salzsäure tötet Keime ab und lässt Eiweiß gerinnen; ein Enzym spaltet Eiweiß. Schleim schützt die Magenwand.'],
  duenn: ['Bauchspeichel, Galle, Darmsaft', 'Bauchspeichel enthält Enzyme für alle drei Nährstoffe, Galle (aus Leber und Gallenblase) zerteilt Fett, Enzyme der Dünndarmwand spalten bis zu den Bausteinen.'],
  blut: ['Darmzotten', 'Traubenzucker und Aminosäuren gehen ins Blut und mit der Pfortader zur Leber. Die Fettbausteine gelangen über die Lymphe ins Blut.'] };
const NAEHR = [
  { id: 'staerke', titel: 'Stärke (Kohlenhydrat) → Traubenzucker', farbe: '#d4a017', n: 12, z: [[12], [3, 2, 4, 2, 1], [3, 2, 4, 2, 1], 'einzeln', 'blut'],
    txt: ['Ein Enzym im Speichel spaltet die lange Stärkekette in kürzere Stücke und Malzzucker (Doppelzucker).', 'Die Magensäure stoppt das Speichelenzym – die Stärke wird hier nicht weiter zerlegt.', 'Enzyme aus Bauchspeichel und Darmwand spalten alles bis zum Traubenzucker (Einfachzucker).', 'Traubenzucker geht durch die Darmzotten ins Blut.'] },
  { id: 'eiweiss', titel: 'Eiweiß → Aminosäuren', farbe: '#7c3aed', n: 10, z: ['falt', 'falt', [3, 4, 3], 'einzeln', 'blut'],
    txt: ['Keine Zerlegung – die Zähne zerkleinern nur.', 'Salzsäure lässt Eiweiß gerinnen; ein Enzym des Magensafts spaltet die Ketten in Bruchstücke.', 'Enzyme aus Bauchspeichel und Darmwand spalten in einzelne Aminosäuren.', 'Aminosäuren gehen durch die Darmzotten ins Blut.'] },
  { id: 'fett', titel: 'Fett → Glycerin und Fettsäuren', farbe: '#ca8a04', n: 2, z: ['tropfen', 'tropfen', 'tropfen', 'gespalten', 'lymphe'],
    txt: ['Keine Zerlegung.', 'Kaum Zerlegung – das Fett wird nur mit dem Speisebrei durchmischt.', 'Galle zerteilt das Fett in feine Tröpfchen. Ein Enzym des Bauchspeichels spaltet es in Glycerin und Fettsäuren.', 'Glycerin und Fettsäuren werden in den Darmzotten wieder zu Fett zusammengesetzt und gelangen über die Lymphe ins Blut.'] }];
const AS_FARBEN = ['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#db2777', '#65a30d', '#4f46e5', '#b45309'];
const glc = (c, x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; c.beginPath(); for (let i = 0; i < 6; i++) { const w = i / 6 * 2 * PI + PI / 6; i ? c.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r) : c.moveTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } c.closePath();
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, '#fff3c4'); g.addColorStop(.55, '#f0c02c'); g.addColorStop(1, '#a87a0a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#7a5806'; c.lineWidth = 1.2; c.stroke(); c.restore(); };
const perle = (c, x, y, r, f, a = 1) => { c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, misch(f, '#ffffff', .55)); g.addColorStop(.55, f); g.addColorStop(1, misch(f, '#000000', .45));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); };
const fettsaeure = (c, x, y, l, a = 1, wink = 0) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(wink); c.strokeStyle = '#a16207'; c.lineWidth = 3; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 7; i++) c.lineTo(i * l / 7, i % 2 ? -l * .07 : l * .07); c.stroke(); c.strokeStyle = '#fde68a'; c.lineWidth = 1; c.stroke(); perle(c, 0, 0, 4.5, '#ca8a04'); c.restore(); };
const glycerin = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha *= a; const g = c.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#cfc7a0'); c.fillStyle = g; L.rr(c, x - 5, y - s * 1.25, 10, s * 2.5, 4); c.fill(); c.strokeStyle = '#8f8660'; c.lineWidth = 1; c.stroke(); c.restore(); };
const schere = (c, x, y, s, auf, f) => { c.save(); c.translate(x, y); c.strokeStyle = f; c.fillStyle = f; c.lineWidth = 2; c.lineCap = 'round';
  for (const sg of [-1, 1]) { c.save(); c.rotate(sg * (.12 + .35 * auf)); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 1.1); c.stroke(); c.beginPath(); c.arc(sg * s * .22, -s * .55, s * .3, 0, 7); c.stroke(); c.restore(); } c.restore(); };

// ---------- Quiz ----------
const QUIZ = [['Zerkleinert die Nahrung und mischt sie mit Speichel.', 'mund'], ['Bilden täglich über einen Liter Speichel.', 'speichel'], ['Schiebt den Bissen mit Muskelwellen in den Magen.', 'speiseroehre'],
  ['Knetet den Speisebrei; seine Salzsäure tötet Keime ab.', 'magen'], ['Größte Drüse: bildet Galle und baut Giftstoffe ab.', 'leber'], ['Speichert die Galle und gibt sie in den Darm ab.', 'galle'],
  ['Liegt hinter dem Magen und bildet Verdauungssaft und Insulin.', 'pankreas'], ['Hier münden Gallengang und Bauchspeicheldrüsengang.', 'zwoelf'], ['Mehrere Meter lang: Hier gelangen die Bausteine ins Blut.', 'duenn'],
  ['Entzieht dem Speisebrei Wasser.', 'dick'], ['Ein Anhängsel, das sich entzünden kann.', 'blind'], ['Sammelt den Kot bis zur Ausscheidung.', 'mast']];

L.versuch({ id: 'verdauung', fach: 'biologie', bereich: 'Mensch', icon: '🍞', titel: 'Verdauung: Weg der Nahrung', jg: '5–8',
  stichworte: 'Verdauung Verdauungsorgane Mund Zähne Speichel Speicheldrüsen Speiseröhre Magen Leber Galle Gallenblase Bauchspeicheldrüse Zwölffingerdarm Dünndarm Dickdarm Blinddarm Wurmfortsatz Mastdarm After Peristaltik Darmzotten Enzym Stärke Eiweiß Fett Traubenzucker Aminosäuren Fettsäuren Glycerin Ernährung Mensch',
  kurz: 'Verdauungsorgane in echter Lage im Rumpf antippen und ihre Aufgabe lesen. Einen Bissen auf seinem Weg durch Speiseröhre, Magen und Darm verfolgen (Peristaltik, Zeiten, Längen). Zerlegung von Stärke, Eiweiß und Fett, Darmzotten und Aufnahme ins Blut, Zuordnungsquiz.',
  start(v) {
    if (L.zeichnungKnopf) setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Digestive_system_diagram_de.svg', 'Verdauungssystem des Menschen'], ['Digestive_system_without_labels.svg.png', 'Verdauungssystem (ohne Beschriftung)']])), 0);
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'organe', wahlOrgan = null, T = 0;
    const gesehen = new Set();
    let wegT = 0, wegLauf = false, tempo = 1, wegFertig = false;
    let zSt = 0, zt = 1, zAuto = false; const zGesehen = new Set();
    let stufe = 0, stufeMax = 0;
    let qOrd = [], qNr = 0, qRichtig = 0, qFehler = 0, qAntw = null, qFalsch = null, qFalschT = 0, qVersuche = 0, qGeloest = 0;
    let treffer = [], knoepfe = [], geo = null;
    const quizNeu = () => { const z = L.zufall(Math.floor(Math.random() * 1e6)); qOrd = QUIZ.map((q, i) => [z(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); qNr = 0; qRichtig = 0; qFehler = 0; qAntw = null; qFalsch = null; qVersuche = 0; qGeloest = 0; };
    quizNeu();

    // ---- Körperbühne (Organe, Weg, Quiz) ----
    const layout = (W, H, k) => { const rechtsB = Math.min(380 * k, W * .32), avail = W - rechtsB - 32 * k, u = Math.max(60, Math.min((H - 22 * k) / 4.3, (avail - 2 * 180 * k) / 2.3));
      const bx = 16 * k + avail / 2, y0 = Math.max(8 * k, (H - 4.26 * u) / 2); return { u, bx, y0, rx: W - rechtsB - 16 * k, rb: rechtsB, links: bx - 1.1 * u, rechts: bx + 1.1 * u }; };
    const koerper = (W, H, k, mitSchild, aktiv) => { const G = layout(W, H, k), d = devicePixelRatio || 1, b = koerperBild(G.u, d); c.drawImage(b.cv, G.bx - b.ox, G.y0 - b.oy, b.w, b.h); geo = G;
      treffer = [];
      if (mitSchild) { const liste = ORG_IDS.map(id => { const [ax, ay, seite] = ANKER[id]; return { id, text: ORG[id].name, x: G.bx + ax * G.u, y: G.y0 + ay * G.u, seite, aktiv: aktiv === id }; });
        M.beschriftungen(c, liste, { links: G.links, rechts: G.rechts, oben: 40 * k, unten: H - 14 * k, k: k * .95, abstand: 32, leicht: mitSchild === 'leicht' });
        liste.forEach(e => treffer.push({ id: e.id, box: e.box })); }
      return G; };
    const orgInfo = (x, y, w, id, k) => { if (!id) return M.karte(c, x, y, w, null, { k, titel: 'Verdauungsorgane', text: 'Tippe ein Organ oder ein Schild an.\n\nDer Verdauungskanal von Mund bis After ist etwa 6–8 m lang. Leber, Gallenblase und Bauchspeicheldrüse liegen außerhalb des Kanals: Ihre Säfte fließen in den Zwölffingerdarm.\n\nGestrichelt: Das Organ liegt dahinter.' });
      const O = ORG[id]; return M.karte(c, x, y, w, null, { k, titel: O.name, farbe: 'bio', text: O.aufgabe + '\n\nGröße: ' + O.mass + (O.zeit ? '\nZeit: ' + O.zeit : '') }); };

    const zeichneOrgane = (W, H, k) => { const G = koerper(W, H, k, true, wahlOrgan); if (wahlOrgan) leuchte(c, G.bx, G.y0, G.u, wahlOrgan, M.fach(), .7 + .3 * Math.sin(T * 4));
      orgInfo(G.rx, 16 * k, G.rb, wahlOrgan, k);
      M.text(c, `${gesehen.size} von ${ORG_IDS.length} Organen angesehen`, G.rx + 4 * k, H - 16 * k, { stufe: 'achse', k }); };

    // ---- Weg der Nahrung ----
    const zeichneWeg = (W, H, k) => { const Z = wegZustand(wegT), G = koerper(W, H, k, 'leicht', Z.S.id === 'mund' ? 'mund' : Z.S.id === 'zwoelf' ? 'zwoelf' : Z.S.id), u = G.u;
      inEinheiten(c, G.bx, G.y0, u, () => { const id = Z.S.id, p = Z.p; let pos, r = .036, f = '#c99a5b', seed = 5;
        if (id === 'mund') { const q = p < .55 ? .06 + .04 * Math.sin(p * 40) : .1 + (p - .55) / .45 * .9; pos = aufPfad(MUNDWEG, q); r = lerp(.058, .042, p); }
        else if (id === 'magen') { const fuell = p < .14 ? ease(p / .14) : p > .82 ? 1 - .6 * ease((p - .82) / .18) : 1;
          c.save(); c.beginPath(); poly(c, MAGEN, true); c.clip(); const lv = lerp(2.97, 2.5, fuell * .9); c.beginPath(); c.moveTo(-0.3, 3.1); for (let x = -0.3; x <= .75; x += .02) c.lineTo(x, lv + .012 * Math.sin(x * 30 + T * 3)); c.lineTo(.75, 3.1); c.closePath();
          c.fillStyle = 'rgba(214,176,100,.55)'; c.fill(); for (let j = 0; j < 2; j++) { const q = .35 + (((T * .22 + j * .5) % 1)) * .6, a = aufPfad(MAGENWEG, q); c.beginPath(); c.moveTo(a.x + a.ty * .16, a.y - a.tx * .16); c.lineTo(a.x - a.ty * .16, a.y + a.tx * .16); c.strokeStyle = 'rgba(120,40,40,.4)'; c.lineWidth = lw(4); c.stroke(); }
          c.restore(); const q = p < .14 ? p / .14 * .3 : p < .82 ? .3 + (p - .14) / .68 * .45 : .75 + (p - .82) / .18 * .25; pos = aufPfad(MAGENWEG, q); f = '#d1ad68'; r = .034; seed = 9; }
        else { const R = ROHR_VON[id], q = id === 'speiseroehre' || id === 'mast' ? ease(p) : p; pos = aufPfad(R, q); const i = pos.i, s0 = R.s[i];
          f = id === 'speiseroehre' ? '#c99a5b' : id === 'zwoelf' ? '#d1ad68' : id === 'duenn' ? misch('#d1ad68', '#b8964f', p) : id === 'dick' ? misch('#9c7442', '#6b4526', p) : '#5e3d22';
          r = id === 'duenn' ? lerp(.03, .022, p) : id === 'dick' ? lerp(.032, .04, p) : id === 'mast' ? .042 : .033; seed = 11 + STATIONEN.findIndex(x => x.id === id);
          const wb = R.w.map((w, j) => w * (1 + .42 * Math.exp(-(((R.s[j] - s0) / .035) ** 2)))), von = Math.max(0, i - 12), bis = Math.min(R.N - 1, i + 12);
          rohrMalen(c, R, F[id === 'speiseroehre' ? 'oes' : id], { von, bis, w: wb, rand: .9 });
          const ib = R.index(s0 - .075); if (s0 > .09) { const pb = R.P[ib], nb = R.n[ib], wv = R.w[ib] * .5; c.strokeStyle = 'rgba(70,20,15,.6)'; c.lineWidth = lw(2.2);
            for (const d of [-.007, .007]) { const t2 = [nb[1], -nb[0]]; c.beginPath(); c.moveTo(pb[0] + nb[0] * wv + t2[0] * d, pb[1] + nb[1] * wv + t2[1] * d); c.lineTo(pb[0] - nb[0] * wv + t2[0] * d, pb[1] - nb[1] * wv + t2[1] * d); c.stroke(); }
            const fa = M.fach(); for (const sg of [1, -1]) { const ax = pb[0] + nb[0] * sg * (wv + .06), ay = pb[1] + nb[1] * sg * (wv + .06), ex = pb[0] + nb[0] * sg * (wv + .012), ey = pb[1] + nb[1] * sg * (wv + .012);
              c.save(); c.scale(1 / u, 1 / u); L.pfeil(c, ax * u, ay * u, ex * u, ey * u, fa, 2.4, 8); c.restore(); } } }
        c.save(); c.scale(1 / u, 1 / u); M.leuchten(c, pos.x * u, pos.y * u, .13 * u, [255, 214, 120], .38); c.restore();
        c.globalAlpha = id === 'mund' || id === 'magen' ? 1 : .88; brocken(c, pos.x, pos.y, r, f, seed, T * .3); c.globalAlpha = 1; });
      // rechte Spalte: Peristaltik und Stationen
      const kh = Math.min(H * .62, 80 * k + STATIONEN.length * 40 * k), bh = Math.max(150 * k, H - kh - 42 * k), ziel = Z.i <= 1 ? 'zum Magen' : 'weiter Richtung After';
      M.bildfeld(c, G.rx, 16 * k, G.rb, bh, () => peristaltik(c, G.rx, 16 * k, G.rb, bh, T, k, ziel), { titel: 'Peristaltik (Längsschnitt)', k });
      const ky = 16 * k + bh + 12 * k, Kt = M.karte(c, G.rx, ky, G.rb, kh, { k, titel: 'Stationen (Richtwerte)', farbe: 'bio' });
      const zh = Math.min(40 * k, (kh - (Kt.iy - ky) - 34 * k) / STATIONEN.length); let y = Kt.iy - 4 * k;
      STATIONEN.forEach((S, i) => { const akt = i === Z.i, fertig = i < Z.i || wegFertig; if (akt) { c.fillStyle = M.alpha(M.fach(), .16); L.rr(c, Kt.ix - 6 * k, y, Kt.ib + 10 * k, zh - 4 * k, 8 * k); c.fill(); }
        M.text(c, (fertig ? '✓ ' : akt ? '▶ ' : '') + S.name, Kt.ix, y + zh * .48, { stufe: akt ? 'status' : 'text', k: k * .95, farbe: fertig && !akt ? M.farbe('muted') : undefined });
        M.text(c, [S.laenge !== '–' ? S.laenge : '', S.zeit].filter(Boolean).join(' · '), Kt.ix + Kt.ib, y + zh * .48, { stufe: 'achse', al: 'right', k });
        y += zh; });
      M.text(c, 'Gesamt: etwa 1–3 Tage · Länge des Kanals etwa 6–8 m', Kt.ix, ky + kh - 14 * k, { stufe: 'achse', k });
      M.status(c, wegT <= 0 && !wegLauf ? 'Weg der Nahrung: ▶ Bissen starten' : wegT >= WEG_GESAMT ? `Ausgeschieden – nach ${zeitText(Z.sim)}` : `${Z.S.name} · nach ${zeitText(Z.sim)}${wegLauf ? '' : ' (Pause)'}`, 'Zeitraffer – Beispielzeiten', { k }); };

    // ---- Zerlegung ----
    const zeichneZerlegung = (W, H, k) => { const st = zSt, e = ease((zt - .22) / .78), cut = kl(zt / .45), rb = Math.min(340 * k, W * .3), lx = 16 * k, lb = W - rb - 44 * k, ytop = 48 * k, kh = (H - ytop - 14 * k - 20 * k) / 3;
      M.status(c, `Station: ${ZST[st].name}`, 'Zerlegung im Zeitraffer – die Bausteine sind stark vergrößert und vereinfacht', { k });
      NAEHR.forEach((N, ni) => { const y = ytop + ni * (kh + 10 * k), Kc = M.karte(c, lx, y, lb, kh, { k, titel: N.titel, farbe: N.farbe });
        const txt = N.txt[st]; c.font = M.schrift('erklaerung', k); const zl = M.zeilen(c, txt, Kc.ib), ty = y + kh - 12 * k - (zl.length - 1) * 19 * k; c.fillStyle = M.farbe('muted'); zl.forEach((s, i) => c.fillText(s, Kc.ix, ty + i * 19 * k));
        const x0 = Kc.ix + 6 * k, x1 = Kc.ix + Kc.ib - 6 * k, aufn = st === 3, gefY = ty - 19 * k - 14 * k, ym = aufn ? (Kc.iy + gefY) / 2 - 8 * k : (Kc.iy + ty - 16 * k) / 2 - 4 * k, r = Math.min(15 * k, (gefY - Kc.iy) * .2);
        if (aufn) { const a = ease(zt / .3), lymph = N.id === 'fett'; c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, gefY - 9 * k, 0, gefY + 9 * k);
          if (lymph) { g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#e8d9a8'); } else { g.addColorStop(0, '#ef6b6b'); g.addColorStop(1, '#9b1c1c'); } c.fillStyle = g; L.rr(c, x0, gefY - 9 * k, x1 - x0, 18 * k, 9 * k); c.fill();
          M.text(c, lymph ? 'Lymphgefäß' : 'Blutgefäß', x1 - 8 * k, gefY + 4 * k, { stufe: 'achse', al: 'right', k, farbe: lymph ? '#6b5a1e' : '#fff' }); c.restore(); }
        const pos = (zst, i, n) => { const step = 2.15 * r, gap = 1.6 * r, cx = (x0 + x1) / 2;
          if (zst === 'blut' || zst === 'lymphe') return [x0 + 16 * k + ((i / n + T * .045) % 1) * (x1 - x0 - 120 * k - (zst === 'lymphe' ? 6 * r : 0)), gefY + Math.sin(i * 2.3) * 3 * k];
          if (zst === 'falt') { const j = i < 5 ? i : 9 - i; return [cx + (j - 2) * step, ym + (i < 5 ? -.55 : .55) * step]; }
          if (zst === 'einzeln') { const ges = n * step + (n - 1) * gap * .55; return [cx - ges / 2 + step / 2 + i * (step + gap * .55), ym + (((i * 37) % 5) - 2) * r * .45]; }
          let f = 0, a = 0; for (; f < zst.length; f++) { if (i < a + zst[f]) break; a += zst[f]; } const ges = n * step + (zst.length - 1) * gap; return [cx - ges / 2 + step / 2 + i * step + f * gap, ym + (i % 2 ? .3 : -.3) * r * (zst.length === 1 ? 1 : .6)]; };
        const verb = (zst, i) => { if (zst === 'falt') return true; if (!Array.isArray(zst)) return false; let a = 0; for (const l of zst) { if (i >= a && i + 1 < a + l) return true; a += l; } return false; };
        const vor = N.z[st], nach = N.z[st + 1];
        if (N.id !== 'fett') { const P = []; for (let i = 0; i < N.n; i++) { const p0 = pos(vor, i, N.n), p1 = pos(nach, i, N.n); P.push([lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e)]); }
          for (let i = 0; i < N.n - 1; i++) { const vb = verb(vor, i), nb = verb(nach, i), a = vb && !nb ? 1 - cut : vb ? 1 : 0; if (a <= 0) continue;
            c.strokeStyle = N.id === 'staerke' ? `rgba(122,88,6,${a})` : `rgba(90,90,110,${a})`; c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[i + 1]); c.stroke();
            if (vb && !nb && zt < .5) schere(c, (P[i][0] + P[i + 1][0]) / 2, P[i][1] - r * 2.6, r * .9, Math.abs(Math.sin(zt * 18)), M.hd('#334155', '#e2e8f0')); }
          P.forEach(([x, y], i) => N.id === 'staerke' ? glc(c, x, y, r) : perle(c, x, y, r * .92, AS_FARBEN[i])); }
        else { const s = r * 1.1, mol = [0, 1].map(j => { const cx = (x0 + x1) / 2 + (j - .5) * 9 * r; return cx; });
          const zeigeTropfen = vor === 'tropfen' ? (nach === 'tropfen' ? 1 : 1 - ease(zt / .35)) : 0;
          if (zeigeTropfen > 0) { const rt = 6.2 * r, g = c.createRadialGradient((x0 + x1) / 2 - rt * .3, ym - rt * .4, rt * .1, (x0 + x1) / 2, ym, rt * 1.1); g.addColorStop(0, 'rgba(255,250,215,.75)'); g.addColorStop(.7, 'rgba(250,214,90,.45)'); g.addColorStop(1, 'rgba(202,138,4,.55)');
            c.save(); c.globalAlpha = zeigeTropfen; c.fillStyle = g; c.beginPath(); c.ellipse((x0 + x1) / 2, ym, rt * 1.35, rt * .8, 0, 0, 7); c.fill(); c.restore(); }
          if (vor === 'tropfen' && nach === 'gespalten') { const em = Math.sin(PI * kl(zt / .55)); c.save(); c.globalAlpha = em * .9; for (let j = 0; j < 7; j++) { const w = j / 7 * 2 * PI, d = 4 * r + ease(zt / .4) * 6 * r; perle(c, (x0 + x1) / 2 + Math.cos(w) * d * 1.6, ym + Math.sin(w) * d * .55, r * .8, '#facc15'); }
            M.text(c, 'Galle zerteilt das Fett', (x0 + x1) / 2, Kc.iy + 6 * k, { stufe: 'achse', al: 'center', k, halo: true, farbe: M.farbe('text') }); c.restore(); }
          const spalt = nach === 'gespalten' ? ease((zt - .4) / .6) : vor === 'gespalten' ? 1 : 0, rein = nach === 'lymphe' ? e : 0;
          mol.forEach((cx, j) => { const gp = [cx - 2 * r, ym], gz = pos('lymphe', j * 4, 8);
            const gx = lerp(gp[0], gz[0], rein), gy = lerp(gp[1], gz[1], rein); glycerin(c, gx, gy, s);
            for (let q = 0; q < 3; q++) { const by = ym + (q - 1) * s, ziel = pos('lymphe', j * 4 + q + 1, 8), fx = lerp(cx - 2 * r + 5 + spalt * 2.2 * r, ziel[0], rein), fy = lerp(by + spalt * (q - 1) * r * .9, ziel[1], rein);
              if (spalt < .2 && !rein) { c.strokeStyle = '#8f8660'; c.lineWidth = 2; c.beginPath(); c.moveTo(gp[0] + 5, by); c.lineTo(fx, fy); c.stroke(); }
              fettsaeure(c, fx, fy, 5.2 * r, 1); }
            if (nach === 'gespalten' && zt > .35 && zt < .7) schere(c, cx - 2 * r + 5 + 1.1 * r, ym - 2.4 * s, r * .9, Math.abs(Math.sin(zt * 18)), M.hd('#334155', '#e2e8f0')); }); } });
      // rechte Spalte: Ort im Körper und Verdauungssaft
      const rx = W - rb - 16 * k, saftH = 170 * k, bh = H - 16 * k - saftH - 12 * k - 14 * k;
      M.bildfeld(c, rx, 16 * k, rb, bh, () => { const us = Math.min((bh - 16 * k) / 4.2, rb / 2.1), bx = rx + rb / 2 + .05 * us, by = 16 * k + (bh - 4.2 * us) / 2 + 4 * k, b = koerperBild(us, devicePixelRatio || 1);
        c.drawImage(b.cv, bx - b.ox, by - b.oy, b.w, b.h); ZST[st].org.forEach((id, i) => leuchte(c, bx, by, us, id, i ? M.hd('#ca8a04', '#facc15') : M.fach(), .75 + .25 * Math.sin(T * 4))); }, { titel: 'Wo im Körper?', k });
      M.karte(c, rx, H - 14 * k - saftH, rb, saftH, { k, titel: SAFT[ZST[st].id][0], text: SAFT[ZST[st].id][1], farbe: 'bio' }); };

    // ---- Darmzotten ----
    const zotte = (cx, hw, tY, bY) => { const p = new Path2D(); p.moveTo(cx - hw, bY); p.bezierCurveTo(cx - hw * 1.08, lerp(bY, tY, .5), cx - hw * .95, tY + hw * 1.2, cx - hw * .9, tY + hw); p.bezierCurveTo(cx - hw * .85, tY - hw * .1, cx + hw * .85, tY - hw * .1, cx + hw * .9, tY + hw);
      p.bezierCurveTo(cx + hw * .95, tY + hw * 1.2, cx + hw * 1.08, lerp(bY, tY, .5), cx + hw, bY); return p; };
    const zotteRand = (cx, hw, tY, bY, n) => { /* Punkte entlang der Oberfläche (für Zellgrenzen, Bürstensaum) */ const o = [];
      for (let i = 0; i <= n; i++) { const t = i / n; let x, y, nx, ny; if (t < .4) { const q = t / .4; x = cx - hw * (1 + .04 * Math.sin(q * PI)); y = lerp(bY, tY + hw, q); nx = -1; ny = 0; }
        else if (t < .6) { const q = (t - .4) / .2, a = PI + q * PI; x = cx + Math.cos(a) * hw * .9; y = tY + hw + Math.sin(a) * hw * 1.05; nx = Math.cos(a); ny = Math.sin(a); }
        else { const q = (t - .6) / .4; x = cx + hw * (1 + .04 * Math.sin(q * PI)); y = lerp(tY + hw, bY, q); nx = 1; ny = 0; } o.push([x, y, nx, ny]); } return o; };
    const zeichneZotte = (fx, fy, fw, fh, k) => { const dk = L.dunkel(), bY = fy + fh * .88, tY = fy + fh * .14, hw = fw * .12, eT = hw * .3;
      const g0 = c.createLinearGradient(0, fy, 0, bY); g0.addColorStop(0, dk ? '#3b3226' : '#f4ead2'); g0.addColorStop(1, dk ? '#4a3c2a' : '#e9d9b4'); c.fillStyle = g0; c.fillRect(fx, fy, fw, fh);
      M.text(c, 'Speisebrei im Darm', fx + 14 * k, fy + 50 * k, { stufe: 'achse', k, farbe: M.hd('#6b5a3a', '#d6c7a6') });
      const cxs = [fx + fw * .42 - hw * 2.7, fx + fw * .42, fx + fw * .42 + hw * 2.7];
      // Grundgewebe
      c.fillStyle = '#e9b3a6'; c.fillRect(fx, bY - 4, fw, fh); const gb = c.createLinearGradient(0, bY, 0, fy + fh); gb.addColorStop(0, '#d98f83'); gb.addColorStop(1, '#a9564c'); c.fillStyle = gb; c.fillRect(fx, bY + hw * .5, fw, fh);
      cxs.forEach((cx, zi) => { const haupt = zi === 1, z = L.zufall(zi + 3);
        const aus = zotte(cx, hw, tY + (haupt ? 0 : 18 * k), bY + 8), inn = zotte(cx, hw - eT, tY + (haupt ? 0 : 18 * k) + eT, bY + 8);
        const g = c.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, '#f2c2b4'); g.addColorStop(.4, '#f9d6cb'); g.addColorStop(1, '#d99a8c'); c.fillStyle = g; c.fill(aus);
        c.fillStyle = '#f7ddd4'; c.fill(inn);
        const pts = zotteRand(cx, hw, tY + (haupt ? 0 : 18 * k), bY + 8, 46);
        c.strokeStyle = 'rgba(150,80,80,.35)'; c.lineWidth = 1; pts.forEach(([x, y, nx, ny], i) => { if (i % 1) return; c.beginPath(); c.moveTo(x, y); c.lineTo(x - nx * eT, y - ny * eT); c.stroke(); });
        c.fillStyle = '#7d5294'; pts.forEach(([x, y, nx, ny], i) => { if (i === pts.length - 1) return; const q = pts[i + 1], mx = (x + q[0]) / 2 - nx * eT * .7, my = (y + q[1]) / 2 - ny * eT * .7; c.beginPath(); c.ellipse(mx, my, 2.2 * k, 3.4 * k, Math.atan2(ny, nx), 0, 7); c.fill();
          if (i % 9 === 4) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(mx + nx * eT * .25, my + ny * eT * .25, 2.6 * k, 4.4 * k, Math.atan2(ny, nx), 0, 7); c.fill(); c.fillStyle = '#7d5294'; } });
        c.strokeStyle = 'rgba(196,120,120,.55)'; c.lineWidth = 3 * k; c.stroke(zotte(cx, hw + 1.5 * k, tY + (haupt ? 0 : 18 * k) - 1.5 * k, bY + 8)); /* Bürstensaum (Mikrovilli, hier nur als Saum sichtbar) */
        c.strokeStyle = '#a35a55'; c.lineWidth = 1.2; c.stroke(aus);
        // Lymphgefäß (zentral), Kapillarnetz (rot zuführend, blau abführend)
        const tt = tY + (haupt ? 0 : 18 * k), lw2 = hw * .28; c.beginPath(); c.moveTo(cx - lw2 / 2, bY + 30 * k); c.lineTo(cx - lw2 / 2, tt + hw * 1.6); c.arc(cx, tt + hw * 1.6, lw2 / 2, PI, 0); c.lineTo(cx + lw2 / 2, bY + 30 * k);
        const gl = c.createLinearGradient(cx - lw2 / 2, 0, cx + lw2 / 2, 0); gl.addColorStop(0, '#f1e4bb'); gl.addColorStop(.5, '#fffaf0'); gl.addColorStop(1, '#dccb94'); c.fillStyle = gl; c.fill(); c.strokeStyle = '#a8955c'; c.lineWidth = 1; c.stroke();
        const ax = cx - hw * .55, vx = cx + hw * .55, top = tt + hw * 1.15;
        c.lineWidth = 1.4; for (let j = 0; j < 9; j++) { const yy = lerp(bY - 6, top + 6, j / 8) + (z() - .5) * 6; const gq = c.createLinearGradient(ax, 0, vx, 0); gq.addColorStop(0, M.BEDEUTUNG.o2reich); gq.addColorStop(1, M.BEDEUTUNG.o2arm); c.strokeStyle = gq; c.beginPath(); c.moveTo(ax, yy); c.bezierCurveTo(cx - lw2, yy - 8 * k, cx + lw2, yy + 8 * k, vx, yy + (z() - .5) * 5); c.stroke(); }
        c.lineWidth = 3.2 * k; c.strokeStyle = M.BEDEUTUNG.o2reich; c.beginPath(); c.moveTo(ax, bY + 40 * k); c.lineTo(ax, top + 8); c.quadraticCurveTo(ax, top - hw * .45, cx, top - hw * .5); c.stroke();
        c.strokeStyle = M.BEDEUTUNG.o2arm; c.beginPath(); c.moveTo(cx, top - hw * .5); c.quadraticCurveTo(vx, top - hw * .45, vx, top + 8); c.lineTo(vx, bY + 40 * k); c.stroke(); });
      // Bausteine wandern hinein
      const cx = cxs[1], tt = tY, ax = cx - hw * .55, vx = cx + hw * .55, topY = tt + hw * 1.25;
      for (let i = 0; i < 18; i++) { const art = i % 3, per = 7, q = ((T + i * per / 18) % per) / per, z = L.zufall(i * 7 + 1), sx = cx + (z() - .5) * hw * 5, sy = fy + 70 * k + z() * (tY - fy - 40 * k);
        const ey = lerp(tt + hw * 2, bY - 60 * k, z()), seite = art === 2 ? (z() < .5 ? -1 : 1) : (ey < tt + hw * 2.6 ? 1 : -1), exs = cx + seite * hw * 1.02;
        const route = art === 2 ? [[sx, sy], [exs + seite * 6, ey], [cx + seite * 3, ey + 8], [cx, ey + 30 * k], [cx, bY + 40 * k]] : [[sx, sy], [exs + seite * 6, ey], [seite < 0 ? ax : vx, ey + 4], ...(seite < 0 ? [[ax, topY], [vx, topY]] : []), [vx, bY + 40 * k]];
        const Ls = laengen(route), d = q * Ls.at(-1); let j = 1; while (j < route.length - 1 && Ls[j] < d) j++; const t2 = kl((d - Ls[j - 1]) / ((Ls[j] - Ls[j - 1]) || 1)), x = lerp(route[j - 1][0], route[j][0], t2), y = lerp(route[j - 1][1], route[j][1], t2);
        const a = q < .05 ? q / .05 : q > .92 ? (1 - q) / .08 : 1;
        if (art === 0) glc(c, x, y, 5.5 * k, a); else if (art === 1) perle(c, x, y, 5 * k, AS_FARBEN[i % AS_FARBEN.length], a); else fettsaeure(c, x, y, 16 * k, a, PI / 2); }
      // Beschriftung
      const bs = (t, ax2, ay2, lx, ly, al) => M.beschriftung(c, t, ax2, ay2, lx, ly, { leicht: true, al, k });
      bs('Saumzellen (Darmepithel)', cx - hw + eT * .4, tY + fh * .3, fx + 16 * k, tY + fh * .22, 'left');
      bs('Blutkapillaren', ax, tY + fh * .45, fx + 16 * k, tY + fh * .42, 'left');
      bs('zentrales Lymphgefäß', cx, bY - fh * .12, fx + fw - 12 * k, bY - fh * .05, 'right');
      bs('Arterie (sauerstoffreich)', ax, bY + 22 * k, fx + 16 * k, fy + fh - 14 * k, 'left');
      bs('Vene (zur Leber)', vx, bY + 22 * k, fx + fw * .62, fy + fh - 14 * k, 'left');
      // Lupe: Mikrovilli
      const lr = Math.min(fw * .17, fh * .16), lx = fx + fw - lr - 16 * k, ly = fy + lr + 44 * k;
      c.save(); c.setLineDash([5, 4]); c.strokeStyle = M.farbe('muted'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + hw * .9, tY + hw * .6); c.lineTo(lx - lr * .9, ly + lr * .4); c.stroke(); c.restore();
      c.save(); c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.fillStyle = '#efe3c3'; c.fill(); c.clip(); const zy = ly + lr * .05; c.fillStyle = '#f2c4b6'; c.fillRect(lx - lr, zy, 2 * lr, lr);
      for (let x = lx - lr; x < lx + lr; x += lr * .12) { const g = c.createLinearGradient(x, 0, x + lr * .08, 0); g.addColorStop(0, '#e9a99a'); g.addColorStop(.5, '#fbe1d8'); g.addColorStop(1, '#c98a7d'); c.fillStyle = g; L.rr(c, x, zy - lr * .45, lr * .08, lr * .5, lr * .04); c.fill(); }
      c.strokeStyle = 'rgba(140,80,80,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(lx - lr, zy + lr * .4); c.lineTo(lx + lr, zy + lr * .4); c.stroke(); c.restore();
      c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.strokeStyle = M.farbe('line'); c.lineWidth = 2; c.stroke();
      M.text(c, 'Mikrovilli (≈ 1 µm)', lx, ly + lr + 18 * k, { stufe: 'achse', al: 'center', k, halo: true, farbe: M.farbe('text') }); };
    const zeichneFalten = (fx, fy, fw, fh, k) => { const g = c.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, '#c97f70'); g.addColorStop(.12, '#e9a596'); g.addColorStop(.88, '#e19a8b'); g.addColorStop(1, '#b86a5c'); c.fillStyle = g; c.fillRect(fx, fy, fw, fh);
      const z = L.zufall(4); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < fw * fh / 40; i++) c.fillRect(fx + z() * fw, fy + z() * fh, 1.2, 1.2);
      for (let i = 0; i < 9; i++) { const x = fx + fw * (.08 + i * .105), y0 = fy + fh * (.12 + (i % 3) * .04), y1 = fy + fh * (.9 - ((i + 1) % 3) * .05);
        const wav = y => x + Math.sin((y - fy) / fh * 6 + i) * 4 * k; c.beginPath(); for (let y = y0; y <= y1; y += 4) c.lineTo(wav(y) + 7 * k, y); c.strokeStyle = 'rgba(110,40,35,.45)'; c.lineWidth = 6 * k; c.lineCap = 'round'; c.stroke();
        c.beginPath(); for (let y = y0; y <= y1; y += 4) c.lineTo(wav(y), y); c.strokeStyle = '#f4b9ab'; c.lineWidth = 8 * k; c.stroke(); c.strokeStyle = 'rgba(255,240,235,.5)'; c.lineWidth = 2 * k; c.beginPath(); for (let y = y0; y <= y1; y += 4) c.lineTo(wav(y) - 2 * k, y); c.stroke(); }
      for (const [y, hh] of [[fy, fh * .08], [fy + fh * .92, fh * .08]]) { const gw = c.createLinearGradient(0, y, 0, y + hh); gw.addColorStop(0, '#9e463c'); gw.addColorStop(.5, '#c2665a'); gw.addColorStop(1, '#e5b9a5'); c.fillStyle = gw; c.fillRect(fx, y, fw, hh); }
      const sx = fx + fw - 18 * k, sl = fw * .105 * 1.2; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - sl, fy + fh - 20 * k); c.lineTo(sx, fy + fh - 20 * k); c.stroke();
      M.text(c, '≈ 1 cm', sx - sl / 2, fy + fh - 26 * k, { stufe: 'achse', al: 'center', k, farbe: '#fff' }); M.text(c, 'Ringfalten', fx + 14 * k, fy + fh - 22 * k, { stufe: 'leicht', k, farbe: '#fff' }); };
    const zeichneFalteZotten = (fx, fy, fw, fh, k) => { const dk = L.dunkel(); c.fillStyle = dk ? '#3b3226' : '#f4ead2'; c.fillRect(fx, fy, fw, fh);
      const basis = x => fy + fh * .92 - Math.exp(-(((x - fx - fw * .5) / (fw * .2)) ** 2)) * fh * .42;
      c.beginPath(); c.moveTo(fx, fy + fh); for (let x = fx; x <= fx + fw; x += 3) c.lineTo(x, basis(x)); c.lineTo(fx + fw, fy + fh); c.closePath(); const g = c.createLinearGradient(0, fy + fh * .4, 0, fy + fh); g.addColorStop(0, '#f2bfb1'); g.addColorStop(1, '#b86a5c'); c.fillStyle = g; c.fill();
      for (let x = fx + 6; x < fx + fw; x += 9 * k) { const y = basis(x), d = (basis(x + 2) - basis(x - 2)) / 4, a = Math.atan(d), lz = 22 * k, nx = Math.sin(a), ny = -Math.cos(a);
        c.save(); c.translate(x, y + 2); c.rotate(Math.atan2(ny, nx) + PI / 2); const gz = c.createLinearGradient(-3.6 * k, 0, 3.6 * k, 0); gz.addColorStop(0, '#e2a597'); gz.addColorStop(.45, '#fbd9cf'); gz.addColorStop(1, '#c58275'); c.fillStyle = gz;
        c.beginPath(); c.moveTo(-3.6 * k, 0); c.lineTo(-3.4 * k, -lz + 3 * k); c.quadraticCurveTo(0, -lz - 2 * k, 3.4 * k, -lz + 3 * k); c.lineTo(3.6 * k, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(140,70,62,.55)'; c.lineWidth = .8; c.stroke(); c.restore(); }
      M.text(c, 'Darmzotten (≈ 0,5–1 mm)', fx + 14 * k, fy + 48 * k, { stufe: 'leicht', k, farbe: M.farbe('text') }); };
    const zeichneZotten = (W, H, k) => { const ytop = 48 * k, lb = Math.min(W * .36, 440 * k), lx = 16 * k, rx = lx + lb + 14 * k, rw = W - rx - 16 * k, ah = (H - ytop - 14 * k) * .3, kartH = H - ytop - 14 * k - 2 * ah - 24 * k;
      M.status(c, 'Darmzotten: Oberfläche vergrößert', 'Vom Dünndarm zur einzelnen Zotte – immer stärker vergrößert', { k });
      M.bildfeld(c, lx, ytop, lb, ah, () => zeichneFalten(lx, ytop, lb, ah, k), { titel: 'Dünndarm, aufgeschnitten', k });
      M.bildfeld(c, lx, ytop + ah + 12 * k, lb, ah, () => zeichneFalteZotten(lx, ytop + ah + 12 * k, lb, ah, k), { titel: 'Ringfalte mit Zotten', k });
      M.bildfeld(c, rx, ytop, rw, H - ytop - 14 * k, () => zeichneZotte(rx, ytop, rw, H - ytop - 14 * k, k), { titel: 'Eine Darmzotte im Längsschnitt', k });
      if (stufe === 1) M.markiere(c, lx, ytop, lb, ah, { r: 12 }); if (stufe === 2) M.markiere(c, lx, ytop + ah + 12 * k, lb, ah, { r: 12 }); if (stufe === 3) M.markiere(c, rx, ytop, rw, H - ytop - 14 * k, { r: 12 });
      const TXT = ['Ein glattes Rohr: Die Innenfläche des Dünndarms wäre nur etwa 0,3–0,5 m² groß.', 'Ringfalten (bis etwa 1 cm hoch) vergrößern die Fläche.', 'Darmzotten auf den Falten vergrößern sie noch viel stärker.', 'Mikrovilli auf jeder Saumzelle: insgesamt etwa 30–40 m² – ungefähr ein halbes Badmintonfeld.'];
      const ky = ytop + 2 * ah + 24 * k, Kk = M.karte(c, lx, ky, lb, kartH, { k, titel: 'Oberfläche: ' + ['glattes Rohr', '+ Ringfalten', '+ Darmzotten', '+ Mikrovilli'][stufe], farbe: 'bio', text: TXT[stufe] });
      const py = Math.min(ky + kartH - 26 * k, Kk.iy + 28 * k), x0 = Kk.ix, x1 = Kk.ix + Kk.ib; c.beginPath();
      for (let x = x0; x <= x1; x += 1) { const t = (x - x0) / (x1 - x0); let y = py; if (stufe >= 1) y -= Math.max(0, Math.sin(t * PI * 5)) * 14 * k; if (stufe >= 2) y -= Math.max(0, Math.sin(t * PI * 46)) * 7 * k; if (stufe >= 3) y -= Math.max(0, Math.sin(t * PI * 300)) * 2 * k; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.strokeStyle = M.fach(); c.lineWidth = 2; c.stroke(); M.text(c, 'Darmwand im Profil', x0, py + 16 * k, { stufe: 'achse', k }); };

    // ---- Quiz ----
    const zeichneQuiz = (W, H, k) => { const G = koerper(W, H, k, false), q = QUIZ[qOrd[qNr % qOrd.length]];
      if (qAntw) leuchte(c, G.bx, G.y0, G.u, qAntw, M.farbe('gut'), .85 + .15 * Math.sin(T * 5));
      if (qFalsch && T - qFalschT < 1.6) leuchte(c, G.bx, G.y0, G.u, qFalsch, M.farbe('warn'), 1 - (T - qFalschT) / 1.6);
      if (!qAntw && qVersuche >= 2) leuchte(c, G.bx, G.y0, G.u, q[1], M.farbe('gut'), .4 + .4 * Math.sin(T * 6));
      const fertig = qGeloest >= QUIZ.length;
      const Kq = M.karte(c, G.rx, 16 * k, G.rb, null, { k, farbe: 'bio', titel: fertig ? 'Geschafft!' : `Frage ${qGeloest + 1} von ${QUIZ.length}`, text: fertig ? `Alle Organe zugeordnet. Beim ersten Versuch richtig: ${qRichtig} von ${QUIZ.length}.` : 'Tippe auf das passende Organ:\n\n' + q[0] });
      let y = Kq.y + Kq.h + 14 * k; knoepfe = [];
      if (qAntw) { const R = M.karte(c, G.rx, y, G.rb, null, { k, farbe: 'gut', titel: '✓ Richtig: ' + ORG[qAntw].name, text: ORG[qAntw].kurz.charAt(0).toUpperCase() + ORG[qAntw].kurz.slice(1) + '.' }); y += R.h + 12 * k;
        if (!fertig) knoepfe.push({ box: M.knopf(c, G.rx, y, G.rb, 50 * k, 'Nächste Frage ▶', { k, aktiv: true }), fn: naechste }); }
      else if (qFalsch) { const R = M.karte(c, G.rx, y, G.rb, null, { k, farbe: 'warn', titel: 'Das ist: ' + ORG[qFalsch].name, text: qVersuche >= 2 ? 'Das richtige Organ blinkt grün.' : 'Versuche es noch einmal.' }); y += R.h + 12 * k; }
      if (fertig) knoepfe.push({ box: M.knopf(c, G.rx, y, G.rb, 50 * k, '↺ Neues Quiz', { k }), fn: () => quizNeu() });
      M.text(c, `Richtig beim ersten Versuch: ${qRichtig} · Fehlversuche: ${qFehler}`, G.rx + 4 * k, H - 16 * k, { stufe: 'achse', k });
      M.status(c, 'Zuordnungsquiz', 'Ohne Beschriftung – tippe das Organ an', { k }); };
    const naechste = () => { if (!qAntw) return; qNr++; qAntw = null; qFalsch = null; qVersuche = 0; };
    const quizTipp = id => { if (qAntw || qGeloest >= QUIZ.length) return; const soll = QUIZ[qOrd[qNr % qOrd.length]][1];
      if (id === soll) { qAntw = id; if (qVersuche === 0) qRichtig++; qGeloest++; qFalsch = null; } else { qFalsch = id; qFalschT = T; qVersuche++; qFehler++; } v.aktualisiere(); };

    // ---- Zeichnen ----
    v.loop(dt => { T += dt; const W = C.w, H = C.h, k = M.skala(W, H); c.clearRect(0, 0, W, H); M.schemaFlaeche(c, W, H, { ton: 'bio' });
      if (ansicht === 'weg' && wegLauf) { wegT += dt * tempo; if (wegT >= WEG_GESAMT) { wegT = WEG_GESAMT; wegLauf = false; if (!wegFertig) { wegFertig = true; zeigeRegler(); v.aktualisiere(); } } }
      if (ansicht === 'zerlegung' && zt < 1) { zt = Math.min(1, zt + dt / 3.6); if (zt >= 1) { zGesehen.add(zSt); if (zAuto && zSt < 3) { zSt++; zt = 0; wahlZ && wahlZ.setze(zSt); } else zAuto = false; v.aktualisiere(); } }
      if (ansicht === 'organe') zeichneOrgane(W, H, k); else if (ansicht === 'weg') zeichneWeg(W, H, k); else if (ansicht === 'zerlegung') zeichneZerlegung(W, H, k); else if (ansicht === 'zotten') zeichneZotten(W, H, k); else zeichneQuiz(W, H, k); });
    v.zeiger(C.cv, { down: p => { const { x, y } = p;
      if (ansicht === 'quiz') { const b = knoepfe.find(q => x >= q.box.x && x <= q.box.x + q.box.w && y >= q.box.y && y <= q.box.y + q.box.h); if (b) { b.fn(); v.aktualisiere(); return; } }
      if (ansicht !== 'organe' && ansicht !== 'quiz' && ansicht !== 'weg') return; if (!geo) return;
      let id = null; if (ansicht !== 'quiz') { const t = treffer.find(q => q.box && x >= q.box.x - 4 && x <= q.box.x + q.box.w + 4 && y >= q.box.y - 4 && y <= q.box.y + q.box.h + 4); if (t) id = t.id; }
      if (!id) id = trifftOrgan((x - geo.bx) / geo.u, (y - geo.y0) / geo.u);
      if (ansicht === 'quiz') { if (id) quizTipp(id); return; }
      if (ansicht === 'weg') { if (id) { setzeAnsicht('organe'); wahlA.setze('organe'); } else return; }
      wahlOrgan = id === wahlOrgan ? null : id; if (id) gesehen.add(id); v.aktualisiere(); } });

    // ---- Regler ----
    const box2 = h('div');
    let wahlZ = null;
    const zeigeRegler = () => { box2.innerHTML = '';
      if (ansicht === 'organe') box2.append(v.text('Tippe ein Organ oder ein Schild an. Gestrichelt gezeichnete Teile liegen hinter anderen Organen.'), v.knopf('Auswahl aufheben', () => { wahlOrgan = null; }));
      else if (ansicht === 'weg') box2.append(h('div', { class: 'reihe' }, v.knopf('▶ Bissen starten', () => { wegT = 0; wegLauf = true; zeigeRegler(); }, 'prim'), v.knopf(wegLauf ? '⏸ Pause' : '▶ Weiter', () => { if (wegT < WEG_GESAMT) wegLauf = !wegLauf; zeigeRegler(); })),
        v.titel('Tempo'), v.wahl([[.5, '🐢 langsam'], [1, 'normal'], [2, '🐇 schnell']], tempo, w => { tempo = w; }),
        v.text('Zeitraffer: Die Zeiten sind Beispielwerte. Fettreiche Mahlzeiten bleiben länger im Magen. Die Wellen der Ringmuskeln (Peristaltik) schieben den Bissen weiter.'));
      else if (ansicht === 'zerlegung') { wahlZ = v.wahl(ZST.map((S, i) => [i, ['👄 ', '🫃 ', '〰️ ', '🩸 '][i] + S.name]), zSt, w => { zSt = w; zt = 0; zAuto = false; });
        box2.append(v.titel('Station'), wahlZ, h('div', { class: 'reihe' }, v.knopf('▶ Ganzen Ablauf zeigen', () => { zSt = 0; zt = 0; zAuto = true; wahlZ.setze(0); }, 'prim'), v.knopf('↺ Station wiederholen', () => { zt = 0; zAuto = false; })),
          v.text('Enzyme wirken wie Scheren: Sie spalten große Nährstoffe in kleine Bausteine, die durch die Darmwand passen. Den Speichel-Versuch dazu findest du unter „Verdauung: Enzym-Versuch mit Speichel“.')); }
      else if (ansicht === 'zotten') box2.append(v.titel('Oberfläche schrittweise vergrößern'), v.wahl([[0, 'glatt'], [1, '+ Ringfalten'], [2, '+ Zotten'], [3, '+ Mikrovilli']], stufe, w => { stufe = w; stufeMax = Math.max(stufeMax, w); }),
        v.text('Traubenzucker (gelbe Sechsecke) und Aminosäuren (farbige Kugeln) gehen ins Blut, die Fettbausteine (Zickzack) ins Lymphgefäß.'));
      else box2.append(h('div', { class: 'reihe' }, v.knopf('Nächste Frage ▶', () => naechste()), v.knopf('↺ Neues Quiz', () => quizNeu())), v.text('Die Schilder sind ausgeblendet. Zwei Fehlversuche: Das richtige Organ blinkt.')); };
    const setzeAnsicht = a => { ansicht = a; if (a === 'zerlegung' && zt >= 1 && !zGesehen.size) zt = 0; zeigeRegler(); };
    const wahlA = v.wahl([['organe', '🫃 Organe'], ['weg', '🍞 Weg der Nahrung'], ['zerlegung', '✂️ Zerlegung'], ['zotten', '🔬 Darmzotten'], ['quiz', '❓ Quiz']], ansicht, setzeAnsicht);
    v.regler.append(v.titel('Ansicht'), wahlA, box2); zeigeRegler();

    v.schritte([
      { text: 'Tippe in der Ansicht <b>Organe</b> mindestens <b>sechs Organe</b> an und lies ihre Aufgabe.', pruef: () => gesehen.size >= 6 },
      { text: 'Wähle <b>Weg der Nahrung</b> und starte den Bissen. Verfolge ihn bis zum After. Wie lange bleibt die Nahrung ungefähr im Magen, wie lang ist der Dünndarm?', pruef: () => wegFertig, tipp: 'Die Stationen-Karte rechts zeigt Längen und Zeiten. Mit „schnell“ geht es zügiger.' },
      { text: 'Wähle <b>Zerlegung</b> und zeige den ganzen Ablauf. Wo beginnt die Verdauung von Stärke, wo die von Eiweiß, wo die von Fett?', pruef: () => zGesehen.size >= 4, tipp: 'Achte auf die Scheren: Dort spaltet ein Enzym.' },
      { text: 'Wähle <b>Darmzotten</b> und vergrößere die Oberfläche Schritt für Schritt bis zu den Mikrovilli. Warum ist eine große Oberfläche wichtig?', pruef: () => stufeMax >= 3 },
      { text: 'Löse das <b>Quiz</b>: Ordne alle Aufgaben dem richtigen Organ zu.', pruef: () => qGeloest >= QUIZ.length },
      { text: 'Öffne die 📊 <b>Auswertung</b> und vergleiche die Tabelle mit deinen Notizen.', pruef: () => !!v.auswEl }]);
    v.auswertung(() => [v.text('Richtwerte für Erwachsene (gerundet).'),
      v.tabelle(['Organ', 'Aufgabe', 'Größe / Länge', 'Zeit'], ORG_IDS.map(id => [ORG[id].name, ORG[id].kurz, ORG[id].mass, ORG[id].zeit || '–'])),
      v.merke('Verdauung:', 'Die Nahrung wird im Verdauungskanal (Mund – Speiseröhre – Magen – Dünndarm – Dickdarm – Mastdarm – After) zerkleinert und in ihre Bausteine zerlegt. Leber, Gallenblase und Bauchspeicheldrüse geben ihre Säfte in den Zwölffingerdarm.'),
      v.merke('Zerlegung:', 'Stärke → Traubenzucker (beginnt im Mund), Eiweiß → Aminosäuren (beginnt im Magen), Fett → Glycerin und Fettsäuren (im Dünndarm, Galle zerteilt das Fett vorher in Tröpfchen). Enzyme spalten die Nährstoffe.'),
      v.merke('Aufnahme:', 'Die Bausteine gelangen im Dünndarm durch die Darmzotten ins Blut (Traubenzucker, Aminosäuren) bzw. in die Lymphe (Fettbausteine). Falten, Zotten und Mikrovilli vergrößern die Oberfläche – so kann viel in kurzer Zeit aufgenommen werden.'),
      v.merke('Peristaltik:', 'Ringmuskeln in der Wand von Speiseröhre und Darm ziehen sich nacheinander zusammen und schieben den Inhalt weiter.'),
      h('p', { class: 'hint' }, 'Weiter üben: ', h('a', { href: '#enzym' }, 'Verdauung: Enzym-Versuch mit Speichel'), ' · ', h('a', { href: '#naehrstoffe' }, 'Nährstoffnachweise in Lebensmitteln'))]);
    v.intern = { zustand: () => ({ ansicht, wahlOrgan, gesehen: [...gesehen], wegT, wegFertig, zSt, zt, stufe, qGeloest, qRichtig }),
      setze: o => { if (o.ansicht) { setzeAnsicht(o.ansicht); wahlA.setze(o.ansicht); } if (o.organ !== undefined) { wahlOrgan = o.organ; if (o.organ) gesehen.add(o.organ); }
        if (o.wegT != null) { wegT = o.wegT; wegLauf = !!o.lauf; } if (o.station != null) { zSt = o.station; zt = o.zt == null ? 1 : o.zt; wahlZ && wahlZ.setze(zSt); }
        if (o.stufe != null) { stufe = o.stufe; stufeMax = Math.max(stufeMax, stufe); zeigeRegler(); } if (o.tippe) quizTipp(o.tippe); if (o.weiter) naechste(); if (o.T != null) T = o.T; },
      treffer: (x, y) => trifftOrgan(x, y), quiz: () => QUIZ[qOrd[qNr % qOrd.length]][1] };
  }
});
})();
