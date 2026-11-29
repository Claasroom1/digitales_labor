// Digitales Labor – Mond: Phasen und Finsternisse (Physik, Erde & Weltall, Jg. 5–8). Eigene Umsetzung, eigene Zeichnungen (Canvas 2D, keine Bildvorlagen).
// Ansichten: Mondphasen (Sonne – Erde – Mond von oben, daneben der Blick von Niedersachsen aus) · Mond- und Sonnenfinsternis mit Kern- und Halbschatten
//   · Warum nicht jeden Monat eine Finsternis? (Bahnneigung) · Gezeiten (kurz) · Quiz.
// Mondoberfläche: wird aus einer eigenen Albedo- und Höhenkarte berechnet (Lommel-Seeliger-Beleuchtung, Krater werfen am Terminator Schatten).
//   Lage und Größe der Maria nach der IAU-Nomenklatur (Gazetteer of Planetary Nomenclature, Liste „Maria on the Moon“, z. B. Mare Imbrium 34,7° N 14,9° W
//   Ø 1146 km, Mare Serenitatis 27,3° N 18,4° O Ø 674 km, Mare Tranquillitatis 8,4° N 30,8° O Ø 876 km, Mare Crisium 16,2° N 59,1° O Ø 556 km,
//   Oceanus Procellarum 20,7° N 56,7° W Ø 2592 km …); Krater (Tycho 43,3° S 11,4° W Ø 85 km, Copernicus 9,6° N 20,1° W Ø 93 km, Kepler, Aristarchus,
//   Plato, Clavius, Ptolemaeus, Theophilus, Langrenus, Petavius …) ebenfalls nach IAU. Blick wie von der Nordhalbkugel mit bloßem Auge: Norden oben, Mare Crisium rechts.
// Richtwerte: synodischer Monat 29,53 d; mittlere Entfernung 384 400 km (≈ 30 Erddurchmesser); Monddurchmesser 3474 km, Erde 12 742 km;
//   Neigung der Mondbahn gegen die Erdbahn 5,145°; Erdkernschatten in Mondentfernung Ø ≈ 9200 km (≈ 2,6 Monddurchmesser), Halbschatten Ø ≈ 16 000 km;
//   Kernschatten des Mondes auf der Erde höchstens ≈ 270 km breit, Totalität an einem Ort höchstens ≈ 7½ min; totale Mondfinsternis höchstens ≈ 1 h 45 min
//   (NASA Eclipse Web Site, F. Espenak). Finsternisgrenzen (Breite des Mondes bei Neu-/Vollmond, gerundet): Sonnenfinsternis irgendwo auf der Erde |β| < 1,5°,
//   Kernschatten-Mondfinsternis |β| < 0,95°, Halbschatten-Mondfinsternis |β| < 1,55° (nach Meeus, Astronomical Algorithms, Kap. 54).
//   Mondknoten (mittlere Länge): Ω = 125,04452° − 0,0529537648°·d (d = Tage seit J2000,0); Sonne: Kurzformel des Astronomical Almanac.
//   Neu- und Vollmondtermine 2027 sowie Finsternisse 2027 nach timeanddate.de (6. 2. ringförmige SoFi, 20./21. 2. Halbschatten-MoFi, 18. 7. Halbschatten-MoFi (sehr knapp),
//   2. 8. totale SoFi (Spanien, Nordafrika, Ägypten), 17. 8. Halbschatten-MoFi).
//   Gezeiten: Hochwasser alle 12 h 25 min; Flutkraft der Sonne ≈ 0,46 × der des Mondes; Tidenhub Cuxhaven gerundet: Springtide ≈ 3,3 m, Nipptide ≈ 2,5 m,
//   Mittel ≈ 2,9 m (BSH-Gezeitenvorausberechnungen). Das Modell zeigt die „Gleichgewichtsflut“; an der Nordseeküste kommt das Hochwasser Stunden später.
// Die Erdkugel kommt aus dem Versuch „Jahreszeiten“ (L.astroErde, jahreszeiten.js); fehlt er, wird eine einfache Kugel gezeichnet.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal, PI = Math.PI, RAD = PI / 180, TAU = 2 * PI;
const kl = (t, a = 0, b = 1) => (t < a ? a : t > b ? b : t);
const sm = (a, b, t) => { t = kl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const T_SYN = 29.53, INKL = 5.145;

// ---------- Rauschen (für Hochland, Ränder der Maria) ----------
const hsh = (x, y, z0) => { let q = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z0, 1274126177); q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967295; };
const rausch = (x, y, z0) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z0), xf = x - xi, yf = y - yi, zf = z0 - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t, n = (i, j, kk) => hsh(xi + i, yi + j, zi + kk);
  return l(l(l(n(0, 0, 0), n(1, 0, 0), u), l(n(0, 1, 0), n(1, 1, 0), u), v), l(l(n(0, 0, 1), n(1, 0, 1), u), l(n(0, 1, 1), n(1, 1, 1), u), v), w); };
const fbm = (x, y, z0, o) => { let s = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * rausch(x * f + i * 17.3, y * f + i * 9.1, z0 * f + i * 3.7); n += a; a *= .5; f *= 2.03; } return s / n; };

// ---------- Mondkarte (selenografische Länge −100°…100°, Breite −90°…90°) ----------
// Maria als Umrisse [Breite, Länge] (frei nach der Mondkarte vereinfacht), dazu Dunkelheit 0…1 und Farbton (−1 bläulich … +1 bräunlich)
const MARIA = [
  { n: 'Mare Imbrium', d: .82, t: .4, p: [[49, -31], [50, -18], [47, -5], [42, 1], [35, 3], [28, -1], [22, -8], [18, -16], [16, -24], [18, -31], [25, -36], [34, -37], [42, -38], [46, -36]] },
  { n: 'Oceanus Procellarum', d: .8, t: .25, p: [[57, -72], [53, -55], [48, -40], [44, -33], [36, -32], [28, -31], [20, -28], [10, -27], [4, -24], [-2, -25], [-8, -31], [-14, -38], [-19, -44], [-16, -54], [-8, -62], [2, -70], [14, -77], [28, -81], [42, -80], [52, -78]] },
  { n: 'Mare Insularum', d: .74, t: .3, p: [[15, -36], [14, -27], [11, -19], [7, -13], [2, -14], [0, -22], [2, -31], [7, -38]] },
  { n: 'Mare Nubium', d: .72, t: .1, p: [[-5, -17], [-9, -10], [-16, -8], [-23, -8], [-29, -12], [-31, -20], [-27, -27], [-20, -30], [-13, -28], [-7, -26], [-4, -22]] },
  { n: 'Mare Cognitum', d: .74, t: .15, p: [[-6, -28], [-7, -19], [-12, -18], [-15, -23], [-13, -29]] },
  { n: 'Mare Humorum', d: .82, t: .1, c: [-24.5, -38.6, 6.6] },
  { n: 'Mare Serenitatis', d: .78, t: .55, p: [[38, 12], [37, 21], [32, 27], [24, 28], [18, 24], [17, 15], [21, 8], [28, 5], [34, 7]] },
  { n: 'Mare Tranquillitatis', d: .95, t: -.9, p: [[22, 24], [20, 27], [17, 33], [13, 39], [8, 44], [2, 45], [-2, 41], [-5, 35], [-6, 27], [-3, 22], [2, 19], [8, 19], [14, 22]] },
  { n: 'Mare Nectaris', d: .82, t: 0, c: [-15.2, 34.6, 5.2] },
  { n: 'Mare Fecunditatis', d: .8, t: -.2, p: [[4, 47], [3, 55], [-2, 61], [-9, 62], [-16, 58], [-21, 52], [-16, 47], [-9, 44], [-3, 45]] },
  { n: 'Mare Crisium', d: .95, t: -.3, c: [16.2, 59.1, 8.6] },
  { n: 'Mare Vaporum', d: .74, t: .2, p: [[17, -1], [16, 8], [11, 10], [8, 4], [10, -3]] },
  { n: 'Sinus Medii', d: .62, t: .2, p: [[5, -4], [5, 5], [-1, 5], [-2, -3]] },
  { n: 'Sinus Aestuum', d: .72, t: .2, p: [[16, -13], [15, -4], [10, -4], [8, -11]] },
  { n: 'Mare Frigoris', d: .72, t: .1, p: [[60, -52], [62, -32], [61, -12], [62, 8], [61, 28], [59, 44], [55, 43], [56, 26], [55, 10], [54, -4], [55, -20], [56, -36], [55, -48]] },
  { n: 'Lacus Somniorum', d: .55, t: .2, p: [[41, 26], [40, 35], [34, 35], [33, 28], [37, 25]] },
  { n: 'Mare Smythii', d: .7, t: 0, c: [-1.7, 87, 5.8] }, { n: 'Mare Marginis', d: .62, t: 0, c: [12.7, 86.5, 5.5] }, { n: 'Mare Undarum', d: .62, t: 0, c: [7.5, 68.7, 3.6] },
  { n: 'Mare Spumans', d: .6, t: 0, c: [1.3, 65.3, 2.4] }, { n: 'Mare Humboldtianum', d: .62, t: 0, c: [56.9, 81.5, 3.6] }, { n: 'Mare Australe', d: .45, t: 0, c: [-40, 88, 9] }, { n: 'Lacus Veris', d: .5, t: 0, c: [-16.5, -86, 4] }];
// Krater: [Breite, Länge, Durchmesser km, Helligkeit (jung), dunkler Boden]
const KRATER = [[-43.3, -11.4, 85, .22], [9.6, -20.1, 93, .25], [8.1, -38, 32, .25], [23.7, -47.4, 40, .45], [51.6, -9.4, 101, 0, 1], [-58.4, -14.4, 225], [-9.3, -1.9, 153], [-13.4, -2.8, 111], [-18.2, -1.9, 96],
  [-11.4, 26.4, 100], [-13.2, 24, 98], [-18, 23.6, 100], [-8.9, 61, 132, .1], [-25.3, 60.4, 184], [29.7, -4, 81, 0, .6], [14.5, -11.3, 58], [-17.6, -40.1, 110], [-49.6, -21.7, 145], [-44.3, -54.6, 206, 0, .5],
  [16.1, 46.8, 28, .4], [-32.5, 54.2, 74, .15], [-33.3, 60.3, 125], [31.8, 29.9, 95], [50.2, 17.4, 87], [44.3, 16.3, 67], [-5.1, 5.2, 138], [-11.2, 4, 114], [-41.8, 14, 114], [-44.9, 40.8, 199], [-5.2, -68.6, 173, 0, 1],
  [-50.2, -6.8, 163], [-29.9, -17.3, 112], [73.4, -10.1, 51, .3], [-24.6, -30.4, 61], [-34.8, -25.1, 126], [23.3, -42.1, 34], [2.4, 5.1, 34, .15], [-6.2, 10.7, 46], [-36.8, -1.6, 120], [-57, -33, 70], [62, 9, 95], [-21.6, 15.7, 45]];
// Strahlenkrater: [Breite, Länge, Zahl, Länge min/max in Grad, Helligkeit]
const STRAHLEN = [[-43.3, -11.4, 46, 8, 50, .15], [9.6, -20.1, 34, 4, 15, .13], [8.1, -38, 22, 3, 9, .09], [23.7, -47.4, 14, 2, 6, .08], [16.1, 46.8, 10, 3, 9, .08], [-32.5, 54.2, 14, 4, 13, .07], [73.4, -10.1, 14, 4, 11, .06]];
const MK = { lo0: -100, st: .35, TW: 572, TH: 515 };
let mondKarte = null;
const ziel = (la, lo, az, d) => { const a = la * RAD, s = d * RAD, b = Math.asin(Math.sin(a) * Math.cos(s) + Math.cos(a) * Math.sin(s) * Math.cos(az)); return [b / RAD, lo + Math.atan2(Math.sin(az) * Math.sin(s) * Math.cos(a), Math.cos(s) - Math.sin(a) * Math.sin(b)) / RAD]; };
const baueMondKarte = () => { if (mondKarte) return mondKarte; const { TW, TH, st, lo0 } = MK, N = TW * TH;
  const VX = new Float32Array(N), VY = new Float32Array(N), VZ = new Float32Array(N), MD = new Float32Array(N), TI = new Float32Array(N), HE = new Float32Array(N), HT = new Float32Array(N), RD = new Float32Array(N);
  for (let j = 0; j < TH; j++) { const la = (90 - (j + .5) * st) * RAD, cl = Math.cos(la), sl = Math.sin(la); for (let i = 0; i < TW; i++) { const lo = (lo0 + (i + .5) * st) * RAD, q = j * TW + i; VX[q] = cl * Math.sin(lo); VY[q] = sl; VZ[q] = cl * Math.cos(lo); } }
  const vek = (la, lo) => [Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD)];
  const stempel = (la, lo, r, fak, fn) => { const R = r * fak, p = vek(la, lo), s2 = 2 * Math.sin(r * RAD / 2), j0 = Math.max(0, Math.floor((90 - (la + R)) / st)), j1 = Math.min(TH - 1, Math.ceil((90 - (la - R)) / st));
    for (let j = j0; j <= j1; j++) { const laj = 90 - (j + .5) * st, cj = Math.max(.04, Math.cos(laj * RAD)), dl = Math.min(200, R / cj), i0 = Math.max(0, Math.floor((lo - dl - lo0) / st)), i1 = Math.min(TW - 1, Math.ceil((lo + dl - lo0) / st));
      for (let i = i0; i <= i1; i++) { const q = j * TW + i, dx = VX[q] - p[0], dy = VY[q] - p[1], dz = VZ[q] - p[2], rho = Math.sqrt(dx * dx + dy * dy + dz * dz) / s2; if (rho <= fak) fn(rho, q); } } };
  const RA = new Float32Array(N); for (let q = 0; q < N; q++) RA[q] = fbm(VX[q] * 5 + 9, VY[q] * 5, VZ[q] * 5, 4) + .35 * (rausch(VX[q] * 22, VY[q] * 22 + 3, VZ[q] * 22) - .5);
  const setze = (q, m, t) => { if (m > MD[q]) { TI[q] = TI[q] * (1 - m) + t * m; MD[q] = m; } };
  for (const m of MARIA) { if (m.c) { const [la, lo, r] = m.c; stempel(la, lo, r, 1.7, (rho, q) => setze(q, sm(2.6, -2.6, (rho - 1) * r + (RA[q] - .5) * 5) * m.d, m.t)); continue; }
    const P = m.p, la0 = Math.min(...P.map(p => p[0])) - 4, la1 = Math.max(...P.map(p => p[0])) + 4, lo0p = Math.min(...P.map(p => p[1])) - 5, lo1p = Math.max(...P.map(p => p[1])) + 5;
    for (let j = Math.max(0, Math.floor((90 - la1) / st)); j <= Math.min(TH - 1, Math.ceil((90 - la0) / st)); j++) { const la = 90 - (j + .5) * st, cl = Math.cos(la * RAD);
      for (let i = Math.max(0, Math.floor((lo0p - lo0) / st)); i <= Math.min(TW - 1, Math.ceil((lo1p - lo0) / st)); i++) { const lo = lo0 + (i + .5) * st, q = j * TW + i; let innen = false, dm = 1e9;
        for (let e = 0, f = P.length - 1; e < P.length; f = e++) { const [ya, xa0] = P[e], [yb, xb0] = P[f], xa = xa0 * cl, xb = xb0 * cl, x = lo * cl;
          if ((ya > la) !== (yb > la) && x < (xb - xa) * (la - ya) / (yb - ya) + xa) innen = !innen;
          const dx = xb - xa, dy = yb - ya, t = kl(((x - xa) * dx + (la - ya) * dy) / (dx * dx + dy * dy || 1)), ex = xa + t * dx - x, ey = ya + t * dy - la; dm = Math.min(dm, ex * ex + ey * ey); }
        const sd = (innen ? -1 : 1) * Math.sqrt(dm) + (RA[q] - .5) * 6.5; setze(q, sm(3.2, -3.2, sd) * m.d, m.t); } } }
  // Krater: Höhenprofil (Schüssel, Wall, Auswurf, Zentralberg) und Helligkeit
  const krater = (la, lo, D, hell = 0, dunkel = 0) => { const r = D / 2 / 1737, rg = r / RAD, gross = D > 60, tief = r * (gross ? .12 : .2), wall = r * (gross ? .035 : .05);
    stempel(la, lo, rg, 2.2, (rho, q) => { let hh; if (rho < 1) hh = gross ? (rho < .55 ? -tief : -tief * (1 - ((rho - .55) / .45) ** 2)) : -tief * (1 - rho * rho); else hh = wall * .45 * Math.exp(-(rho - 1) / .35);
      hh += wall * Math.exp(-(((rho - 1) / .13) ** 2)); if (gross && D > 70 && rho < .2) hh += tief * .45 * (1 - rho / .2); HT[q] += hh;
      if (hell) HE[q] += hell * (rho < 1.05 ? .8 : sm(1.7, 1.05, rho) * .6); if (dunkel && rho < .88) { const m = .8 * dunkel * sm(.9, .7, rho); if (m > MD[q]) { MD[q] = m; TI[q] = .1; } } }); };
  for (const k of KRATER) krater(...k);
  const zz = L.zufall(1609); for (let n = 0; n < 1100; n++) { const la = Math.asin(zz() * 2 - 1) / RAD, lo = (zz() * 2 - 1) * 95, D = 18 + 70 * zz() ** 3, j = Math.round((90 - la) / st), i = Math.round((lo - lo0) / st), q = Math.min(TH - 1, Math.max(0, j)) * TW + Math.min(TW - 1, Math.max(0, i));
    if (MD[q] > .3 && zz() < .88) continue; krater(la, lo, D, zz() < .3 ? .08 + .2 * zz() : 0); }
  for (const [la, lo, n, l0, l1, b] of STRAHLEN) { const zr = L.zufall(Math.round(la * 100 + lo)); for (let s = 0; s < n; s++) { const az = zr() * TAU, len = l0 + (l1 - l0) * zr() ** 1.5, w = .22 + .4 * zr(), bb = b * (.5 + .7 * zr());
      for (let d = 1.2; d < len; d += st * 1.2) { const [pa, po] = ziel(la, lo, az, d); const t = d / len, ww = w * (1 + t * .8); if (Math.abs(po) > 99) break; stempel(pa, po, ww, 1, (rho, q) => { RD[q] = Math.max(RD[q], bb * (1 - t) ** 1.3 * (1 - rho * rho)); }); } } }
  // Albedo und Farbe
  const AR = new Float32Array(N), AG = new Float32Array(N), AB = new Float32Array(N), GE = new Float32Array(N), GN = new Float32Array(N);
  for (let q = 0; q < N; q++) { const x = VX[q], y = VY[q], zz2 = VZ[q], hoch = .72 + .22 * (fbm(x * 3 + 3, y * 3, zz2 * 3, 4) - .5) + .12 * (rausch(x * 40, y * 40, zz2 * 40) - .5) + .07 * (rausch(x * 95, y * 95, zz2 * 95) - .5), mare = .31 + .17 * (fbm(x * 7, y * 7 + 5, zz2 * 7, 4) - .5) + .05 * (rausch(x * 30, y * 30, zz2 * 30) - .5);
    HT[q] += .0011 * (fbm(x * 45, y * 45, zz2 * 45, 3) - .5); let a = hoch * (1 - MD[q]) + mare * MD[q]; a += HE[q] * .5 + RD[q] * (.8 + .6 * MD[q]); a = Math.min(1.05, a);
    const t = TI[q] * MD[q], hl = (1 - MD[q]) * .03; AR[q] = a * (1.01 + .035 * t + hl); AG[q] = a * (1 + .005 * t); AB[q] = a * (.965 - .06 * t - hl); }
  const sr = st * RAD; for (let j = 1; j < TH - 1; j++) { const cl = Math.max(.08, Math.cos((90 - (j + .5) * st) * RAD)); for (let i = 1; i < TW - 1; i++) { const q = j * TW + i; GE[q] = (HT[q + 1] - HT[q - 1]) / (2 * sr * cl); GN[q] = (HT[q - TW] - HT[q + TW]) / (2 * sr); } }
  mondKarte = { AR, AG, AB, GE, GN }; return mondKarte; };
// Bildpunkte einer Mondscheibe mit Radius Rp (Gerätepixel): Albedo, gestörte Normale
const geoCache = new Map();
const mondGeo = Rp => { let g = geoCache.get(Rp); if (g) return g; const K = baueMondKarte(), { TW, TH, st, lo0 } = MK, N = 2 * Rp, n = N * N;
  const A = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], NX = new Float32Array(n), NY = new Float32Array(n), NZ = new Float32Array(n), PX = new Float32Array(n), PY = new Float32Array(n), PZ = new Float32Array(n), AL = new Float32Array(n), REL = 1.6;
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const q = py * N + px, x = (px + .5 - Rp) / Rp, y = (Rp - py - .5) / Rp, r2 = x * x + y * y, a = kl((1 - Math.sqrt(r2)) * Rp + .5); AL[q] = a; if (a <= 0) continue;
    const zz = Math.sqrt(Math.max(0, 1 - r2)), la = Math.asin(kl(y, -1, 1)), lo = Math.atan2(x, zz), fi = kl((lo / RAD - lo0) / st - .5, 0, TW - 1.001), fj = kl((90 - la / RAD) / st - .5, 0, TH - 1.001), i0 = Math.floor(fi), j0 = Math.floor(fj), u = fi - i0, v = fj - j0;
    const b = (arr) => { const p = j0 * TW + i0; return (arr[p] * (1 - u) + arr[p + 1] * u) * (1 - v) + (arr[p + TW] * (1 - u) + arr[p + TW + 1] * u) * v; };
    A[0][q] = b(K.AR); A[1][q] = b(K.AG); A[2][q] = b(K.AB); const ge = b(K.GE) * REL, gn = b(K.GN) * REL, sl = Math.sin(la), cl = Math.cos(la), so = Math.sin(lo), co = Math.cos(lo);
    let nx = x - ge * co - gn * (-sl * so), ny = y - gn * cl, nz = zz - ge * (-so) - gn * (-sl * co); const l = Math.hypot(nx, ny, nz) || 1; NX[q] = nx / l; NY[q] = ny / l; NZ[q] = nz / l; PX[q] = x; PY[q] = y; PZ[q] = zz; }
  g = { N, A, NX, NY, NZ, PX, PY, PZ, AL }; if (geoCache.size > 6) geoCache.delete(geoCache.keys().next().value); geoCache.set(Rp, g); return g; };
// Mondscheibe beleuchtet: sonne = Richtung zur Sonne (x rechts, y oben, z zum Betrachter); o.schatten = { x, y, ru, rp } Erdschatten in Mondradien (Mondfinsternis)
const bildCache = new Map();
const mondBild = (Rp, sonne, o = {}) => { const s = o.schatten, key = [Rp, sonne.map(v => v.toFixed(3)).join(','), s ? [s.x, s.y, s.ru, s.rp].map(v => v.toFixed(3)).join(',') : '', o.erdlicht === false ? 0 : 1, o.durchsichtig === false ? 0 : 1].join('|'); let b = bildCache.get(key); if (b) return b;
  const g = mondGeo(Rp), N = g.N; b = document.createElement('canvas'); b.width = N; b.height = N; const k = b.getContext('2d'), im = k.createImageData(N, N), d = im.data;
  const [sx, sy, sz] = sonne, RW = 1 - .88 * sm(.2, .97, sz), erd = o.erdlicht === false ? 0 : .045 * Math.max(0, -sz) ** 1.5 + .004, GAIN = 1.06;
  for (let q = 0; q < N * N; q++) { const al = g.AL[q]; if (al <= 0) continue; const mg = g.PX[q] * sx + g.PY[q] * sy + g.PZ[q] * sz, mu0 = mg + (g.NX[q] * sx + g.NY[q] * sy + g.NZ[q] * sz - mg) * RW, mu = g.PZ[q];
    let I = mu0 > 0 ? 2 * mu0 / (mu0 + mu + .02) : 0; I *= sm(-.02, .05, mg); let f = 1, tr = 1, tg = 1, tb = 1;
    if (s) { const dd = Math.hypot(g.PX[q] - s.x, g.PY[q] - s.y); if (dd < s.rp) { if (dd > s.ru) f = .1 + .9 * ((dd - s.ru) / (s.rp - s.ru)) ** .7; else { const u = dd / s.ru; f = .2 + .28 * u ** 3; tr = 1.3; tg = .5 + .25 * u ** 4; tb = .22 + .4 * u ** 6; } } }
    const e = erd * (1 - sm(-.02, .05, mg)); d[q * 4] = 255 * Math.min(1, (g.A[0][q] * I * f * tr * GAIN + g.A[0][q] * e * .9)); d[q * 4 + 1] = 255 * Math.min(1, g.A[1][q] * I * f * tg * GAIN + g.A[1][q] * e); d[q * 4 + 2] = 255 * Math.min(1, g.A[2][q] * I * f * tb * GAIN + g.A[2][q] * e * 1.2);
    d[q * 4 + 3] = al * 255 * (s || o.durchsichtig === false ? 1 : Math.min(1, Math.max(d[q * 4], d[q * 4 + 1]) / 255 * 5 + e * 12)); } /* unbeleuchtete Seite: Himmel scheint durch (nur das Erdlicht ist zu sehen) */
  k.putImageData(im, 0, 0); if (bildCache.size > 40) bildCache.delete(bildCache.keys().next().value); bildCache.set(key, b); return b; };
// Mond zeichnen: Alter in Tagen → Lichtrichtung (zunehmend: rechts hell, Blick von der Nordhalbkugel)
const sonneAusAlter = alter => { const E = alter / T_SYN * TAU; return [Math.sin(E), 0, -Math.cos(E)]; };
const mondMalen = (c, x, y, r, sonne, o = {}) => { const dpr = Math.abs(c.getTransform().a) || 1, Rp = Math.max(8, Math.min(230, Math.round(r * dpr))), b = mondBild(Rp, sonne, o); c.drawImage(b, x - r, y - r, 2 * r, 2 * r); };
const phase = alter => { const a = ((alter % T_SYN) + T_SYN) % T_SYN; return a < 1 || a > 28.5 ? 'Neumond' : a < 6.4 ? 'zunehmende Sichel' : a < 8.4 ? 'zunehmender Halbmond' : a < 13.8 ? 'zunehmender Mond' : a < 15.8 ? 'Vollmond' : a < 21.1 ? 'abnehmender Mond' : a < 23.1 ? 'abnehmender Halbmond' : 'abnehmende Sichel'; };
const POSNAME = ['Neumond', 'zunehmende Sichel', 'zunehmender Halbmond', 'zunehmender Mond', 'Vollmond', 'abnehmender Mond', 'abnehmender Halbmond', 'abnehmende Sichel'];
const uhr = st => { st = ((st % 24) + 24) % 24; const s = Math.floor(st), m = Math.round((st - s) * 60 / 5) * 5; return (m === 60 ? s + 1 : s) % 24 + ':' + String(m % 60).padStart(2, '0'); };

// ---------- Weltall-Hintergrund für Bildfelder ----------
const allCache = new Map();
const weltall = (c, x, y, w, hh, seed = 3) => { const d = Math.abs(c.getTransform().a) || 1, key = [Math.round(w), Math.round(hh), d, seed].join('|'); let b = allCache.get(key);
  if (!b) { b = document.createElement('canvas'); b.width = Math.max(1, Math.round(w * d)); b.height = Math.max(1, Math.round(hh * d)); const k = b.getContext('2d'); k.scale(d, d);
    const g = k.createLinearGradient(0, 0, w * .3, hh); g.addColorStop(0, '#0b1324'); g.addColorStop(1, '#03060d'); k.fillStyle = g; k.fillRect(0, 0, w, hh);
    const r = L.zufall(seed); for (let i = 0; i < w * hh / 1400; i++) { const a = r(), s = a > .985 ? 1.6 : a > .9 ? 1.1 : .7; k.fillStyle = `rgba(${200 + r() * 55 | 0},${210 + r() * 45 | 0},255,${(.25 + .6 * r()).toFixed(2)})`; k.beginPath(); k.arc(r() * w, r() * hh, s, 0, 7); k.fill(); }
    if (allCache.size > 8) allCache.delete(allCache.keys().next().value); allCache.set(key, b); }
  c.drawImage(b, x, y, w, hh); };
// Erde: aus jahreszeiten.js, sonst einfache Kugel
const erde = (c, x, y, r, o) => { if (L.astroErde) return L.astroErde(c, x, y, r, o); const s = o.sonne || [-1, 0, 0], g = c.createRadialGradient(x + s[0] * r * .4, y - s[1] * r * .4, r * .1, x, y, r); g.addColorStop(0, '#5b9bd5'); g.addColorStop(.6, '#1e4f8a'); g.addColorStop(1, '#06101e');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); return null; };
// kleine Kugel mit Tag- und Nachtseite (Mond in der Draufsicht): licht = Winkel (Bogenmaß) zur Sonne
const kugel = (c, x, y, r, licht, farben = ['#f4f1ea', '#c9c4ba', '#8d877c']) => { c.save(); c.fillStyle = '#1f2125'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y, r, licht - PI / 2, licht + PI / 2); c.closePath(); const lx = x + Math.cos(licht) * r * .5, ly = y + Math.sin(licht) * r * .5, g = c.createRadialGradient(lx, ly, r * .1, x, y, r * 1.1); g.addColorStop(0, farben[0]); g.addColorStop(.6, farben[1]); g.addColorStop(1, farben[2]); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); };

// ---------- Sonnenstand und Mondknoten 2027 ----------
const dJ = n => 9861 + n; /* Tag im Jahr 2027 (mit Bruchteil) → Tage seit J2000,0 */
const sonneLam = n => { const d = dJ(n), g = (357.529 + .98560028 * d) * RAD, q = 280.459 + .98564736 * d; return ((q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) % 360 + 360) % 360; };
const knoten = n => ((125.04452 - .0529537648 * dJ(n)) % 360 + 360) % 360;
const breiteMond = (lamMond, n) => Math.asin(Math.sin(INKL * RAD) * Math.sin((lamMond - knoten(n)) * RAD)) / RAD;
const TV = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], MON = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
// Neu- und Vollmond 2027 (Tag, Monat, Stunde in Weltzeit, gerundet)
const NEU = [[7, 1, 20.4], [6, 2, 15.9], [8, 3, 9.5], [6, 4, 23.9], [6, 5, 11], [4, 6, 19.7], [4, 7, 3], [2, 8, 10.1], [31, 8, 17.7], [30, 9, 2.6], [29, 10, 14.6], [28, 11, 3.4], [27, 12, 20.2]];
const VOLL = [[22, 1, 12.3], [20, 2, 23.4], [22, 3, 10.7], [20, 4, 22.5], [20, 5, 11], [19, 6, .7], [18, 7, 15.7], [17, 8, 7.5], [15, 9, 23], [15, 10, 13.8], [14, 11, 3.4], [13, 12, 16.1]];
const tagNr = ([t, m, st]) => TV[m - 1] + t + st / 24 - .5;
const datum = ([t, m]) => t + '. ' + MON[m - 1];
const FIN_SONNE = 1.5, FIN_KERN = .95, FIN_HALB = 1.55;
const finsternisse = () => [...NEU.map(e => { const n = tagNr(e), b = breiteMond(sonneLam(n), n); return { art: 'neu', e, n, b, fin: Math.abs(b) < FIN_SONNE ? 'Sonnenfinsternis' : '' }; }),
  ...VOLL.map(e => { const n = tagNr(e), b = breiteMond(sonneLam(n) + 180, n); return { art: 'voll', e, n, b, fin: Math.abs(b) < FIN_KERN ? 'Mondfinsternis (Kernschatten)' : Math.abs(b) < FIN_HALB ? 'Halbschatten-Mondfinsternis' : '' }; })].sort((a, b) => a.n - b.n);

// ---------- Quiz ----------
const QUIZ = [
  { pos: 2 }, { pos: 6 }, { pos: 1 }, { pos: 4 }, { pos: 7 },
  { f: 'Bei welcher Mondphase kann eine Sonnenfinsternis stattfinden?', a: ['bei Neumond', 'bei Vollmond', 'bei Halbmond'], e: 'Der Mond muss genau zwischen Sonne und Erde stehen. Dann ist seine beleuchtete Seite von uns abgewandt: Neumond.' },
  { f: 'Bei welcher Mondphase kann eine Mondfinsternis stattfinden?', a: ['bei Vollmond', 'bei Neumond', 'bei Halbmond'], e: 'Die Erde steht zwischen Sonne und Mond, der Mond läuft durch den Erdschatten: Das geht nur bei Vollmond.' },
  { f: 'Der Mond ist links beleuchtet und sieht aus wie ein „C“. Wie heißt diese Phase?', a: ['abnehmend', 'zunehmend', 'Vollmond'], e: 'Ergänzt man die Sichel zu einem kleinen geschriebenen „a“, nimmt der Mond ab. Der Mond „lügt“: C sieht aus wie „crescere“ (wachsen).' },
  { f: 'Warum gibt es nicht bei jedem Neumond eine Sonnenfinsternis?', a: ['Die Mondbahn ist gegen die Erdbahn um etwa 5° geneigt.', 'Der Mond ist zu klein.', 'Der Mond ist bei Neumond zu weit weg.'], e: 'Meist läuft der Mond über oder unter der Linie Sonne–Erde vorbei. Nur in der Nähe der Knoten trifft sein Schatten die Erde.' },
  { f: 'Wie sieht der Mond bei einer totalen Mondfinsternis aus?', a: ['dunkel kupferrot', 'ganz unsichtbar schwarz', 'als schmale Sichel'], e: 'Die Lufthülle der Erde lenkt rotes Sonnenlicht in den Kernschatten. Deshalb leuchtet der Mond schwach rot.' },
  { f: 'Wie lange dauert es von einem Vollmond bis zum nächsten?', a: ['etwa 29½ Tage', 'genau 7 Tage', 'etwa 365 Tage'], e: 'Ein Mondumlauf von Neumond zu Neumond (synodischer Monat) dauert 29,53 Tage.' },
  { f: 'Wie oft am Tag ist an der Nordseeküste Hochwasser?', a: ['etwa zweimal (alle 12 h 25 min)', 'einmal', 'viermal'], e: 'Auf der mondzugewandten und auf der abgewandten Seite der Erde steht ein Flutberg. Die Erde dreht sich unter beiden hindurch.' }];

L.versuch({ id: 'mond', fach: 'physik', bereich: 'Erde & Weltall', icon: '🌓', titel: 'Mond: Phasen und Finsternisse', jg: '5–8',
  stichworte: 'Mond Mondphasen Neumond Vollmond Halbmond Sichel zunehmend abnehmend erstes Viertel letztes Viertel Merkregel Mond lügt a z Mondalter synodischer Monat 29,5 Tage Mondbahn Umlauf Mondaufgang Monduntergang Erdlicht aschgraues Mondlicht Maria Mare Meer Krater Tycho Kopernikus Mondoberfläche Finsternis Mondfinsternis Sonnenfinsternis Kernschatten Halbschatten Schatten Blutmond kupferrot Korona totale partielle ringförmige Bahnneigung 5 Grad Knoten Knotenlinie Finsternisjahreszeit Gezeiten Ebbe Flut Hochwasser Niedrigwasser Springtide Nipptide Tidenhub Nordsee Cuxhaven Astronomie Erde Sonne Weltall',
  kurz: 'Sonne, Erde und Mond von oben und daneben der Mond, wie man ihn von Niedersachsen aus sieht: Phasen mit echter Mondoberfläche, zunehmend und abnehmend erkennen, Mond- und Sonnenfinsternis mit Kern- und Halbschatten, herausfinden, warum nicht jeden Monat eine Finsternis ist (Bahnneigung 5°), Gezeiten und ein Quiz.',
  start(v) {
    const C = v.canvas(); const c = C.ctx;
    let ansicht = 'phasen', alter = 7.4, laeuft = false, zeit = 0, rotE = 0, kranz = false, ziehen = false, tippFeld = null;
    let fArt = 'mofi', fT = -1, fLauf = true, beob = 'kern', nm = 1, nArt = 'neu', ueber = 3, flut = 'spring', gzT = 0, gzLauf = true;
    let qNr = 0, qPunkte = 0, qAntw = null, qOrd = [], qMisch = [], knoepfe = [];
    const gesehen = new Set(), phGesehen = new Set(), finGesehen = new Set(), monGesehen = new Set();
    const quizNeu = () => { const r = L.zufall(Math.floor(Math.random() * 1e6)); qOrd = QUIZ.map((q, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); qMisch = QUIZ.map(q => q.a ? q.a.map((t, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : null); qNr = 0; qPunkte = 0; qAntw = null; };
    quizNeu();
    const lay = (W, H, k) => { const y0 = 64 * k, breit = W > 900; return breit ? { breit, y0, lw: Math.round(W * .58), rx: Math.round(W * .58) + 26, rw: W - Math.round(W * .58) - 40 } : { breit, y0, lw: W - 28, rx: 14, rw: W - 28 }; };
    const datenKarte = (x, y, w, titel, zeilen, k, o = {}) => { const zh = (o.zh || 23) * k; c.font = M.schrift('titel', k); const tl = M.zeilen(c, titel, w - 30 * k).length; let fussH = 0;
      if (o.fuss) { c.font = M.schrift('hinweis', k); fussH = M.zeilen(c, o.fuss, w - 30 * k).length * 17 * k + 4 * k; }
      const hh = 27 * k + 22 * k * tl + 4 * k + (zeilen.length - 1) * zh + 16 * k + fussH, K = M.karte(c, x, y, w, hh, Object.assign({ titel, k }, o.karte || {})); let yy = K.iy + 4 * k;
      zeilen.forEach(([a, b, f]) => { M.text(c, a, K.ix, yy, { stufe: 'erklaerung', k }); if (b != null) M.text(c, b, K.ix + K.ib, yy, { stufe: 'status', al: 'right', farbe: f, k }); yy += zh; });
      if (o.fuss) { c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; M.umbruch(c, o.fuss, K.ix, yy, K.ib, 17 * k); } return K; };
    const GELB = '#fde68a';

    // ===== Ansicht 1: Mondphasen =====
    const draufsicht = (bx, by, bw, bh, k, quiz) => { weltall(c, bx, by, bw, bh, 5);
      const ex = bx + bw * .55, ey = by + bh * .52, ro = Math.min(bw * .34, bh * .36), re = ro * .2, rm = re * .45;
      // Sonnenlicht von links
      const sg = c.createLinearGradient(bx, 0, bx + bw * .25, 0); sg.addColorStop(0, 'rgba(255,214,120,.45)'); sg.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = sg; c.fillRect(bx, by, bw * .25, bh);
      for (let i = -3; i <= 3; i++) L.pfeil(c, bx + 14 * k, ey + i * ro * .3, bx + 70 * k, ey + i * ro * .3, 'rgba(253,230,138,.85)', 2, 9);
      M.text(c, 'Licht der Sonne', bx + 14 * k, by + 58 * k, { stufe: 'leicht', farbe: GELB, k });
      c.save(); c.setLineDash([5, 6]); c.strokeStyle = 'rgba(203,213,225,.45)'; c.lineWidth = 1.3; c.beginPath(); c.arc(ex, ey, ro, 0, TAU); c.stroke(); c.restore();
      // Umlaufrichtung
      c.save(); c.strokeStyle = 'rgba(203,213,225,.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(ex, ey, ro + 14 * k, -PI * .3, -PI * .18); c.stroke(); const pa = -PI * .3, ax = ex + Math.cos(pa) * (ro + 14 * k), ay = ey + Math.sin(pa) * (ro + 14 * k); c.fillStyle = 'rgba(203,213,225,.8)'; c.beginPath(); c.moveTo(ax - 7, ay - 2); c.lineTo(ax + 3, ay - 7); c.lineTo(ax + 2, ay + 4); c.fill(); c.restore();
      erde(c, ex, ey, re, { pol: [0, 0, 1], sonne: [-1, 0, 0], rot: rotE, ref: [1, 0, 0] });
      const pos = a => { const th = PI + a / T_SYN * TAU; return [ex + ro * Math.cos(th), ey - ro * Math.sin(th)]; };
      for (let i = 0; i < 8; i++) { const [px, py] = pos(i * T_SYN / 8), dx = px - ex, dy = py - ey, l = Math.hypot(dx, dy);
        if (quiz || !kranz) { kugel(c, px, py, rm * .75, PI); c.globalAlpha = 1; }
        const nx = ex + dx / l * (ro + (kranz && !quiz ? 58 : 30) * k), ny = ey + dy / l * (ro + (kranz && !quiz ? 58 : 30) * k);
        if (kranz && !quiz) { mondMalen(c, nx, ny, 22 * k, sonneAusAlter(i * T_SYN / 8)); M.text(c, POSNAME[i], nx, ny + 38 * k, { stufe: 'achse', al: 'center', farbe: '#cbd5e1', k }); }
        else M.nummer(c, i + 1, nx, ny, { k, aktiv: quiz && qAntw && qAntw.pos === i }); }
      if (!quiz) { const [px, py] = pos(alter); c.save(); c.setLineDash([3, 5]); c.strokeStyle = 'rgba(147,197,253,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ex, ey); c.lineTo(px, py); c.stroke(); c.restore(); kugel(c, px, py, rm, PI);
        c.save(); c.strokeStyle = M.fach(); c.lineWidth = 2; c.beginPath(); c.arc(px, py, rm + 5 * k, 0, TAU); c.stroke(); c.restore(); }
      M.text(c, 'Erde', ex, ey + re + 18 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k });
      M.text(c, 'nicht maßstäblich: In Wirklichkeit ist der Mond etwa 30 Erddurchmesser von der Erde entfernt.', bx + 14 * k, by + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k });
      tippFeld = { ex, ey, ro, pos }; return { ex, ey, ro }; };
    const himmelsblick = (x, y, w, hh, k) => { const a = ((alter % T_SYN) + T_SYN) % T_SYN;
      // Wann und wo sieht man den Mond gut? Aufgang ≈ 6 Uhr + Alter · 50 min (Sonnenzeit, um Frühlings-/Herbstanfang)
      const auf = 6 + a * 24 / T_SYN, kul = auf + 6, unt = auf + 12; let t = a < 3 ? 19.5 : a < 11 ? 20 : a < 18.5 ? 23 : a < 26 ? 5.5 : 6;
      const stw = ((t - kul + 36) % 24) - 12, hz = Math.max(.08, Math.cos(stw / 12 * PI) * .5 + .02), richt = stw < -3 ? 'Osten' : stw > 3 ? 'Westen' : 'Süden', sichtbar = a > 1.2 && a < 28.3;
      M.bildfeld(c, x, y, w, hh, () => { M.himmel(c, x, y, w, hh, { zeit: 'nacht', t: zeit });
        const gy = y + hh * .84; if (sichtbar) { const r = Math.min(w, hh) * .27, mx = L.clamp(x + w / 2 + kl(stw / 6, -1, 1) * w * .28, x + r + 12, x + w - r - 12), my = Math.max(y + r + 40 * k, gy - (gy - y - hh * .2) * hz * 1.6); c.save(); const g = c.createRadialGradient(mx, my, r, mx, my, r * 2.6); g.addColorStop(0, `rgba(200,210,230,${(.18 * (1 - Math.cos(a / T_SYN * TAU)) / 2 + .02).toFixed(3)})`); g.addColorStop(1, 'rgba(200,210,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, r * 2.6, 0, 7); c.fill(); c.restore();
          mondMalen(c, mx, my, r, sonneAusAlter(a)); }
        horizont(c, x, gy, w, y + hh - gy);
        M.text(c, richt, x + w / 2, y + hh - 10 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k }); });
      M.schild(c, sichtbar ? 'gegen ' + uhr(t) + ' Uhr, Blick nach ' + richt : 'Neumond: unsichtbar', x + 10, y + 22 * k, { k, klemmen: false });
      return { auf, kul, unt }; };
    const horizont = (c, x, gy, w, hh) => { c.save(); c.fillStyle = '#05080d'; c.beginPath(); c.moveTo(x, gy + hh); c.lineTo(x, gy); const r = L.zufall(77);
      for (let px = 0; px <= w; px += 6) { const n = r(); let yy = gy - 4 - 6 * Math.sin(px * .02) - (n > .9 ? 10 + r() * 22 : 0); c.lineTo(x + px, yy); } c.lineTo(x + w, gy + hh); c.closePath(); c.fill();
      [[.12, 34], [.18, 46], [.74, 40], [.8, 28]].forEach(([f, hb]) => { const bx = x + w * f; c.beginPath(); c.ellipse(bx, gy - hb * .55, hb * .38, hb * .55, 0, 0, 7); c.fill(); c.fillRect(bx - 2, gy - hb * .2, 4, hb * .3); });
      c.fillRect(x + w * .4, gy - 22, 34, 22); c.beginPath(); c.moveTo(x + w * .4 - 3, gy - 22); c.lineTo(x + w * .4 + 17, gy - 36); c.lineTo(x + w * .4 + 37, gy - 22); c.fill(); c.fillStyle = 'rgba(255,200,110,.75)'; c.fillRect(x + w * .4 + 6, gy - 15, 5, 6); c.restore(); };
    const zeichnePhasen = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const A = lay(W, H, k), bx = 14, by = A.y0, bw = A.lw, bh = A.breit ? H - by - 14 : (H - by) * .55;
      M.bildfeld(c, bx, by, bw, bh, () => draufsicht(bx, by, bw, bh, k, false), { titel: 'Sonne – Erde – Mond von oben (über dem Nordpol)', k });
      const rx = A.breit ? A.rx : 14, rw = A.breit ? A.rw : (W - 42) / 2, ry = A.breit ? A.y0 : by + bh + 12, rh = A.breit ? Math.min(rw * .95, (H - A.y0) * .56) : H - ry - 14;
      const S = himmelsblick(rx, ry, rw, rh, k), a = ((alter % T_SYN) + T_SYN) % T_SYN, anteil = (1 - Math.cos(a / T_SYN * TAU)) / 2;
      M.text(c, 'Blick von Niedersachsen (Mond vergrößert)', rx + rw / 2, ry + rh + 18 * k, { stufe: 'achse', al: 'center', k });
      const ky = A.breit ? ry + rh + 30 * k : ry, kx = A.breit ? rx : rx + rw + 14, kw = A.breit ? rw : rw;
      datenKarte(kx, ky, kw, phase(a), [['Tage nach Neumond', z(a, 1)], ['beleuchtet (von der Erde aus)', z(anteil * 100, 0) + ' %'], ['Mondaufgang', a > 1.2 && a < 28.3 ? '≈ ' + uhr(S.auf) + ' Uhr' : '–'], ['höchster Stand (Süden)', a > 1.2 && a < 28.3 ? '≈ ' + uhr(S.kul) + ' Uhr' : '–'], ['Monduntergang', a > 1.2 && a < 28.3 ? '≈ ' + uhr(S.unt) + ' Uhr' : '–']], k,
        { fuss: 'Uhrzeiten: Richtwerte (Sonnenzeit, um Frühlings- und Herbstanfang). Der Mond geht jeden Tag etwa 50 Minuten später auf.' });
      M.status(c, 'Mondphase: ' + phase(a) + ' · ' + z(a, 1) + ' Tage nach Neumond', 'Ziehe den Mond auf seiner Bahn oder nutze den Regler. Vergleiche die Lage des Mondes mit seinem Aussehen.', { k }); };

    // ===== Ansicht 2: Finsternisse =====
    const zeichneFinsternis = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const breit = W > 900, y0 = 64 * k, bx = 14, bw = W - 28, bh = breit ? (H - y0 - 14) * .52 : (H - y0) * .5, mofi = fArt === 'mofi';
      let info = null;
      M.bildfeld(c, bx, y0, bw, bh, () => { weltall(c, bx, y0, bw, bh, 9); const yc = y0 + bh * .5, RE = Math.min(bh * .13, bw * .05), RS = RE * 1.9, xS = bx + RS * 1.35, RM = RE * .27;
        M.sonne(c, xS, yc, RS);
        // Schattenkegel hinter einem Körper O (Radius RO), Licht von S (Radius RS); liefert Kern- und Halbschattenradius im Abstand d hinter O
        const kegel = (Ox, Oy, RO, Lg, farbeK, farbeH) => { const dx = Ox - xS, dy = Oy - yc, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D, nx = -uy, ny = ux;
          const ap = RO * D / (RS - RO), ru = d => RO - d * (RS - RO) / D, rp = d => RO + d * (RS + RO) / D;
          c.save(); if (!kegel.ohneLicht) { c.fillStyle = 'rgba(253,230,138,.17)'; c.beginPath(); c.moveTo(xS + nx * RS, yc + ny * RS); c.lineTo(Ox + ux * Lg + nx * rp(Lg) * 1.25, Oy + uy * Lg + ny * rp(Lg) * 1.25); c.lineTo(Ox + ux * Lg - nx * rp(Lg) * 1.25, Oy + uy * Lg - ny * rp(Lg) * 1.25); c.lineTo(xS - nx * RS, yc - ny * RS); c.closePath(); c.fill(); }
          c.fillStyle = farbeH; c.beginPath(); c.moveTo(Ox + nx * RO, Oy + ny * RO); c.lineTo(Ox + ux * Lg + nx * rp(Lg), Oy + uy * Lg + ny * rp(Lg)); c.lineTo(Ox + ux * Lg - nx * rp(Lg), Oy + uy * Lg - ny * rp(Lg)); c.lineTo(Ox - nx * RO, Oy - ny * RO); c.closePath(); c.fill();
          const L2 = Math.min(Lg, ap); c.fillStyle = farbeK; c.beginPath(); c.moveTo(Ox + nx * RO, Oy + ny * RO); c.lineTo(Ox + ux * L2 + nx * Math.max(0, ru(L2)), Oy + uy * L2 + ny * Math.max(0, ru(L2))); c.lineTo(Ox + ux * L2 - nx * Math.max(0, ru(L2)), Oy + uy * L2 - ny * Math.max(0, ru(L2))); c.lineTo(Ox - nx * RO, Oy - ny * RO); c.closePath(); c.fill();
          // Randstrahlen von den Sonnenrändern (gestrichelt)
          c.setLineDash([5, 5]); c.lineWidth = 1; c.strokeStyle = 'rgba(253,230,138,.45)'; for (const sg of [1, -1]) { c.beginPath(); c.moveTo(xS + nx * RS * sg, yc + ny * RS * sg); c.lineTo(Ox + ux * L2 + nx * Math.max(0, ru(L2)) * sg, Oy + uy * L2 + ny * Math.max(0, ru(L2)) * sg); c.stroke(); c.beginPath(); c.moveTo(xS - nx * RS * sg, yc - ny * RS * sg); c.lineTo(Ox + ux * Lg + nx * rp(Lg) * sg, Oy + uy * Lg + ny * rp(Lg) * sg); c.stroke(); } c.restore();
          return { ru, rp, ap, ux, uy, nx, ny }; };
        const KERN = 'rgba(0,0,0,.9)', HALB = 'rgba(22,24,32,.62)';
        if (mofi) { const xE = bx + bw * .4, D = xE - xS, dm = (RE - 2.65 * RM) * D / (RS - RE), xM = xE + dm, yM = yc + fT * (RE * 1.9);
          const KG = kegel(xE, yc, RE, bx + bw - xE, KERN, HALB);
          erde(c, xE, yc, RE, { pol: [0, .35, .94], sonne: [-1, 0, 0], rot: rotE, ref: [1, 0, 0] });
          c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(203,213,225,.35)'; c.beginPath(); c.arc(xE, yc, dm, -.5, .5); c.stroke(); c.restore();
          const dd = (yM - yc) / RM, ru = KG.ru(dm) / RM, rp = KG.rp(dm) / RM; info = { dd, ru, rp };
          kugel(c, xM, yM, RM, PI); /* Mond von oben: links beleuchtet */
          const fak = Math.abs(dd) < ru - 1 ? .12 : Math.abs(dd) < ru + 1 ? .5 : Math.abs(dd) < rp + 1 ? .82 : 1; if (fak < 1) { c.fillStyle = `rgba(60,10,0,${(1 - fak) * .75})`; c.beginPath(); c.arc(xM, yM, RM, 0, 7); c.fill(); }
          M.beschriftung(c, 'Kernschatten', xE + dm * .45, yc + KG.ru(dm * .45) * .3, xE + dm * .45, y0 + bh * .16, { al: 'center', k });
          M.beschriftung(c, 'Halbschatten', xE + dm * 1.8, yc + KG.rp(dm * 1.8) * .85, xE + dm * 2.1, y0 + bh * .86, { al: 'center', k });
          M.text(c, 'Erde', xE, yc + RE + 20 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k }); M.text(c, 'Mond', xM + RM + 8 * k, yM + 4 * k, { stufe: 'leicht', farbe: '#e2e8f0', k });
          M.text(c, 'Sonne', xS + RS * .6, yc - RS * .3, { stufe: 'leicht', farbe: '#7c4a03', k }); }
        else { const xE = bx + bw * .8, target = xE - RE * .985, xM = (target * (RS - RM) + RM * xS) / RS, yM = yc + fT * RE * 1.25;
          const KG = kegel(xM, yM, RM, bx + bw - xM, KERN, HALB);
          erde(c, xE, yc, RE, { pol: [0, .35, .94], sonne: [-1, 0, 0], rot: rotE, ref: [1, 0, 0] });
          // Schatten auf der Erdoberfläche (Kegel auf die Erdscheibe geclippt)
          c.save(); c.beginPath(); c.arc(xE, yc, RE, 0, 7); c.clip(); kegel.ohneLicht = true; kegel(xM, yM, RM, xE - xM + RE, 'rgba(0,0,0,.75)', 'rgba(0,0,0,.35)'); kegel.ohneLicht = false; c.restore();
          kugel(c, xM, yM, RM, PI);
          // Beobachter
          const obs = beob === 'kern' ? [xE - RE, yc] : [xE - RE * Math.cos(.55), yc - RE * Math.sin(.55)]; c.fillStyle = '#f97316'; c.beginPath(); c.arc(obs[0], obs[1], 4 * k, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
          { const ox = obs[0] - xM, oy = obs[1] - yM, al = ox * KG.ux + oy * KG.uy, pp = ox * KG.nx + oy * KG.ny, ru = Math.max(0, KG.ru(al)), rp = KG.rp(al), ap = Math.abs(pp); info = { sep: Math.sign(pp || 1) * (ap <= ru ? .03 * ap / Math.max(ru, 1e-6) : .03 + (ap - ru) / (rp - ru) * 2) }; }
          M.beschriftung(c, 'Kernschatten', (xM + xE) / 2 + 10, (yM + yc) / 2, (xM + xE) / 2, y0 + bh * .16, { al: 'center', k }); M.beschriftung(c, 'Halbschatten', xE - RE * .7, yc + RE * .55, xE - RE * 2.2, y0 + bh * .86, { al: 'center', k });
          M.beschriftung(c, beob === 'kern' ? 'Beobachter im Kernschatten' : 'Beobachter im Halbschatten', obs[0], obs[1], xE + RE * .2, y0 + bh * .1, { al: 'center', farbe: '#f97316', k });
          M.text(c, 'Erde', xE, yc + RE + 20 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k }); M.text(c, 'Mond', xM, yM - RM - 10 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k }); }
        M.text(c, 'Blick von oben, nicht maßstäblich: Sonne, Erde und Mond sind viel kleiner und weiter voneinander entfernt.', bx + 14 * k, y0 + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k });
      }, { titel: mofi ? 'Mondfinsternis: Die Erde steht zwischen Sonne und Mond' : 'Sonnenfinsternis: Der Mond steht zwischen Sonne und Erde', k });
      // unten: Blick von der Erde und Karte
      const uy = y0 + bh + 14 * k, uh = H - uy - 14, vw = Math.min(uh * 1.25, (W - 42) * .5);
      let txt = '', titel = '';
      M.bildfeld(c, 14, uy, vw, uh, () => { if (mofi) { M.himmel(c, 14, uy, vw, uh, { zeit: 'nacht', t: zeit }); const r = Math.min(vw, uh) * .3, s = info || { dd: 0, ru: 2.65, rp: 4.6 };
          const sch = { x: -s.dd, y: -.35, ru: s.ru, rp: s.rp }; mondMalen(c, 14 + vw / 2, uy + uh / 2, r, [0, 0, 1], { schatten: sch, erdlicht: false });
          const d = Math.hypot(sch.x, sch.y); titel = d < s.ru - 1 ? 'Totale Mondfinsternis' : d < s.ru + 1 ? 'Partielle Mondfinsternis (Kernschatten)' : d < s.rp + 1 ? 'Halbschatten-Mondfinsternis' : 'Vollmond ohne Finsternis';
          txt = d < s.ru - 1 ? 'Der Mond liegt ganz im Kernschatten der Erde. Er wird nicht ganz dunkel, sondern leuchtet kupferrot.' : d < s.ru + 1 ? 'Ein Teil des Mondes liegt im Kernschatten und ist dunkel. Der Rand des Schattens ist rund – ein Hinweis auf die Kugelform der Erde.' : d < s.rp + 1 ? 'Im Halbschatten wird der Mond nur wenig dunkler. Das fällt kaum auf.' : 'Der Mond ist voll beleuchtet.'; }
        else { const sep = (info ? info.sep : 0) + (beob === 'halb' ? 0 : 0), Rv = Math.min(vw, uh) * .17, cx = 14 + vw / 2, cy = uy + uh / 2, ov = ueberdeckung(Math.abs(sep), 1.03), tot = Math.abs(sep) < .03 && beob === 'kern';
          const hell = tot ? 0 : 1 - Math.min(.97, ov ** 3 * .9); c.fillStyle = `rgb(${Math.round(70 * hell + 6)},${Math.round(130 * hell + 10)},${Math.round(205 * hell + 24)})`; c.fillRect(14, uy, vw, uh);
          if (tot) { korona(c, cx, cy, Rv); const r2 = L.zufall(4); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(14 + r2() * vw, uy + r2() * uh * .7, 1.5, 1.5); } }
          else { const g = c.createRadialGradient(cx, cy, Rv * .9, cx, cy, Rv * 3); g.addColorStop(0, `rgba(255,250,230,${(.55 * (1 - ov)).toFixed(2)})`); g.addColorStop(1, 'rgba(255,250,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, Rv * 3, 0, 7); c.fill();
            const sg = c.createRadialGradient(cx, cy, 0, cx, cy, Rv); sg.addColorStop(0, '#fffdf2'); sg.addColorStop(.75, '#fff1c4'); sg.addColorStop(1, '#ffcf73'); c.fillStyle = sg; c.beginPath(); c.arc(cx, cy, Rv, 0, 7); c.fill(); }
          c.save(); if (!tot) { c.beginPath(); c.arc(cx, cy, Rv * 1.02, 0, 7); c.clip(); } c.fillStyle = '#07090d'; c.beginPath(); c.arc(cx + sep * Rv, cy - sep * Rv * .25, Rv * 1.03, 0, 7); c.fill(); c.restore(); /* Neumond ist am Taghimmel nur vor der Sonne zu sehen */
          horizont(c, 14, uy + uh * .9, vw, uh * .1);
          titel = tot ? 'Totale Sonnenfinsternis' : ov > .01 ? 'Partielle Sonnenfinsternis: ' + z(ov * 100, 0) + ' % bedeckt' : 'keine Finsternis';
          txt = tot ? 'Nur im schmalen Kernschatten (höchstens ≈ 270 km breit) wird es für wenige Minuten fast nachtdunkel. Die Korona der Sonne wird sichtbar.' : ov > .01 ? 'Im Halbschatten bedeckt der Mond nur einen Teil der Sonne. Nie ohne Schutzbrille in die Sonne sehen!' : 'Der Schatten des Mondes trifft diesen Ort nicht.'; } }, { titel: 'Blick von der Erde', k });
      const kx = 14 + vw + 14, kw = W - kx - 14; const K = M.karte(c, kx, uy, kw, null, { titel, text: txt, k });
      const zeilen = mofi ? [['Durchmesser Erdkernschatten (Mondentfernung)', '≈ 9 200 km'], ['Durchmesser Mond', '3 474 km'], ['Totalität höchstens', '≈ 1 h 45 min'], ['sichtbar', 'überall, wo Nacht ist']] : [['Breite des Kernschattens auf der Erde', 'höchstens ≈ 270 km'], ['Totalität an einem Ort', 'höchstens ≈ 7½ min'], ['Sonne : Mond (Durchmesser)', '≈ 400 : 1'], ['Sonne : Mond (Entfernung)', '≈ 400 : 1']];
      datenKarte(kx, K.y + K.h + 10 * k, kw, 'Richtwerte', zeilen, k);
      M.status(c, mofi ? 'Mondfinsternis: nur bei Vollmond' : 'Sonnenfinsternis: nur bei Neumond', 'Ziehe den Regler „Lage des Mondes“ oder starte die Bewegung. Hellgrau: Halbschatten, dunkel: Kernschatten.', { k }); };
    // Anteil der bedeckten Sonnenfläche (Kreise Radius 1 und rm, Mittelpunktsabstand d in Sonnenradien)
    const ueberdeckung = (d, rm) => { if (d >= 1 + rm) return 0; if (d <= rm - 1) return 1; const r1 = 1, a = Math.acos((d * d + r1 * r1 - rm * rm) / (2 * d * r1)), b = Math.acos((d * d + rm * rm - r1 * r1) / (2 * d * rm));
      return (r1 * r1 * a + rm * rm * b - .5 * Math.sqrt(Math.max(0, (-d + r1 + rm) * (d + r1 - rm) * (d - r1 + rm) * (d + r1 + rm)))) / PI; };
    const korona = (c, x, y, R) => { c.save(); const g = c.createRadialGradient(x, y, R, x, y, R * 3.2); g.addColorStop(0, 'rgba(235,240,255,.85)'); g.addColorStop(.25, 'rgba(210,220,245,.35)'); g.addColorStop(1, 'rgba(200,210,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 3.2, 0, 7); c.fill();
      const r = L.zufall(11); c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const a = r() * TAU, l = R * (1.4 + r() * (Math.abs(Math.cos(a)) > .7 ? 2.4 : 1.1)), w = R * (.04 + r() * .1); const gr = c.createLinearGradient(x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a) * l, y + Math.sin(a) * l);
        gr.addColorStop(0, 'rgba(240,245,255,.35)'); gr.addColorStop(1, 'rgba(240,245,255,0)'); c.strokeStyle = gr; c.lineWidth = w; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      c.fillStyle = 'rgba(255,80,110,.85)'; [[.6, .1], [2.4, .07], [4.1, .09]].forEach(([a, s]) => { c.beginPath(); c.ellipse(x + Math.cos(a) * R * 1.02, y + Math.sin(a) * R * 1.02, R * s, R * s * .5, a, 0, 7); c.fill(); }); c.restore(); };

    // ===== Ansicht 3: Warum nicht jeden Monat? =====
    const ELEV = 32 * RAD, Rv = [0, 1, 0], Uv = [-Math.sin(ELEV), 0, Math.cos(ELEV)], Cv = [Math.cos(ELEV), 0, Math.sin(ELEV)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const zeichneBahn = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const A = lay(W, H, k), bx = 14, by = A.y0, bw = A.lw, bh = A.breit ? H - by - 14 : (H - by) * .55;
      const liste = finsternisse(), ereig = (nArt === 'neu' ? NEU : VOLL)[nm], n = tagNr(ereig), lamS = sonneLam(n), Om = knoten(n), lamM = nArt === 'neu' ? lamS : lamS + 180, b = breiteMond(lamM, n), iD = INKL * ueber;
      M.bildfeld(c, bx, by, bw, bh, () => { weltall(c, bx, by, bw, bh, 13); const cx = bx + bw * .5, cy = by + bh * .5, Ro = Math.min(bw * .36, (bh / 2 - 40 * k) / (Math.sin(ELEV) + .3)), rm = Ro * .3;
        const P = p => ({ x: cx + Ro * dot(p, Rv), y: cy - Ro * dot(p, Uv), d: dot(p, Cv) }), lage = l => [Math.cos(l * RAD), Math.sin(l * RAD), 0];
        // Ebene der Erdbahn
        c.save(); c.beginPath(); for (let i = 0; i <= 120; i++) { const p = P(lage(i * 3).map(x => x * 1.45)); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.closePath(); c.fillStyle = 'rgba(96,165,250,.08)'; c.fill(); c.restore();
        c.save(); c.strokeStyle = 'rgba(147,197,253,.5)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 120; i++) { const p = P(lage(i * 3)); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.stroke(); c.restore();
        M.sonne(c, cx, cy, Ro * .09);
        // Erde mit geneigter Mondbahn; Knotenlinie behält ihre Richtung (ändert sich nur langsam)
        const zeichneSystem = (lamE, gross) => { const E = lage(lamE), pe = P(E), Nn = [Math.cos(Om * RAD), Math.sin(Om * RAD), 0], Q = [-Math.sin(Om * RAD) * Math.cos(iD * RAD), Math.cos(Om * RAD) * Math.cos(iD * RAD), Math.sin(iD * RAD)];
          const orb = u => [0, 1, 2].map(i => E[i] + rm / Ro * (gross ? 1 : .55) * (Nn[i] * Math.cos(u) + Q[i] * Math.sin(u)));
          c.save(); c.lineWidth = gross ? 2 : 1.2; for (let i = 0; i < 72; i++) { const u0 = i * 5 * RAD, u1 = (i + 1) * 5 * RAD, p0 = P(orb(u0)), p1 = P(orb(u1)), oben = Math.sin(u0 + 2.5 * RAD) > 0;
            c.strokeStyle = oben ? `rgba(226,232,240,${gross ? .9 : .5})` : `rgba(148,163,184,${gross ? .5 : .3})`; c.setLineDash(oben ? [] : [4, 4]); c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); } c.setLineDash([]);
          // Knotenlinie
          const k1 = P(orb(0)), k2 = P(orb(PI)); c.strokeStyle = gross ? 'rgba(251,191,36,.8)' : 'rgba(251,191,36,.4)'; c.beginPath(); c.moveTo(k1.x, k1.y); c.lineTo(k2.x, k2.y); c.stroke(); c.restore();
          erde(c, pe.x, pe.y, gross ? 12 * k : 7 * k, { pol: [0, .9, .4], sonne: (() => { const s = [-E[0], -E[1], 0]; return [dot(s, Rv), dot(s, Uv), dot(s, Cv)]; })(), rot: 0, ref: [1, 0, 0] });
          if (gross) { [k1, k2].forEach(p => { c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(p.x, p.y, 4.5 * k, 0, 7); c.fill(); }); M.text(c, 'Knoten', k2.x, k2.y + 20 * k, { stufe: 'leicht', al: 'center', farbe: '#fde68a', k }); M.text(c, 'Knoten', k1.x, k1.y + 20 * k, { stufe: 'leicht', farbe: '#fde68a', k });
            const u = (lamM - Om) * RAD, pm = P(orb(u)), pb = P([0, 1, 2].map(i => orb(u)[i] - (i === 2 ? orb(u)[2] - E[2] : 0))); c.save(); c.setLineDash([3, 3]); c.strokeStyle = 'rgba(226,232,240,.7)'; c.beginPath(); c.moveTo(pm.x, pm.y); c.lineTo(pb.x, pb.y); c.stroke(); c.restore();
            kugel(c, pm.x, pm.y, 6 * k, Math.atan2(cy - pm.y, cx - pm.x)); M.text(c, 'Mond', pm.x + 10 * k, pm.y - 8 * k, { stufe: 'leicht', farbe: '#e2e8f0', k });
            c.save(); c.strokeStyle = 'rgba(253,230,138,.35)'; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(cx, cy); c.lineTo(pe.x, pe.y); c.stroke(); c.restore(); } };
        [45, 135, 225, 315].forEach(l => { const lE = l; if (Math.abs(((lE - (lamS + 180)) % 360 + 540) % 360 - 180) > 30) zeichneSystem(lE, false); });
        zeichneSystem(lamS + 180, true);
        M.text(c, 'Mondbahn ' + (ueber > 1 ? 'zur Verdeutlichung ' + ueber + '-fach steiler gezeichnet' : 'mit echter Neigung 5,1°') + ' · durchgezogen: über, gestrichelt: unter der Ebene der Erdbahn', bx + 14 * k, by + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k });
      }, { titel: 'Erdbahn und Mondbahn, schräg von oben (nicht maßstäblich)', k });
      if (!A.breit) return;
      // Seitenansicht: Mond über/unter der Linie Sonne–Erde
      const sx = A.rx, sw = A.rw, sh = 250 * k; const K = M.karte(c, sx, A.y0, sw, sh, { titel: (nArt === 'neu' ? 'Neumond ' : 'Vollmond ') + datum(ereig) + ' 2027', k });
      const gx0 = K.ix + 20 * k, gx1 = K.ix + K.ib - 20 * k, gyc = K.iy + (sh - (K.iy - K.y)) / 2 - 6 * k, sk = Math.min(32 * k, (sh - (K.iy - K.y) - 44 * k) / 2 / 5.6); /* Pixel je Grad Breite (senkrecht übertrieben) */
      c.fillStyle = M.alpha(M.hd('#16a34a', '#4ade80'), .14); const gr = nArt === 'neu' ? FIN_SONNE : FIN_KERN; c.fillRect(gx0, gyc - gr * sk, gx1 - gx0, 2 * gr * sk); if (nArt === 'voll') { c.fillStyle = M.alpha(M.hd('#16a34a', '#4ade80'), .07); c.fillRect(gx0, gyc - FIN_HALB * sk, gx1 - gx0, (FIN_HALB - FIN_KERN) * sk); c.fillRect(gx0, gyc + FIN_KERN * sk, gx1 - gx0, (FIN_HALB - FIN_KERN) * sk); }
      c.strokeStyle = M.farbe('muted'); c.lineWidth = 1; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(gx0, gyc); c.lineTo(gx1, gyc); c.stroke(); c.setLineDash([]);
      M.sonne(c, gx0 + 10 * k, gyc, 12 * k); erde(c, gx1 - 10 * k, gyc, 10 * k, { pol: [0, 1, .2], sonne: [-1, 0, 0], rot: 0 }); const mx = nArt === 'neu' ? (gx0 + gx1) / 2 + 40 * k : gx1 + 0 - 10 * k - 60 * k, my = gyc - kl(b, -3.5, 3.5) * sk;
      if (nArt === 'voll') { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(gx1 - 10 * k - 90 * k, gyc - 10 * k, 80 * k, 20 * k); c.restore(); }
      kugel(c, mx, my, 7 * k, PI); M.text(c, (b >= 0 ? '+' : '−') + z(Math.abs(b), 2) + '°', mx + 12 * k, my + 5 * k, { stufe: 'status', k, farbe: M.fach() });
      M.text(c, (nArt === 'neu' ? 'Sonnenfinsternis' : 'Kernschatten-Finsternis') + ' möglich innerhalb von ±' + z(gr, 2).replace(/0$/, '') + '°', K.ix, K.y + sh - 14 * k, { stufe: 'achse', farbe: M.hd('#15803d', '#4ade80'), k });
      M.text(c, 'senkrecht stark vergrößert', gx1, K.iy + 2 * k, { stufe: 'achse', al: 'right', k });
      // Liste 2027
      const K2y = A.y0 + sh + 12 * k, K2h = H - K2y - 14; const K2 = M.karte(c, sx, K2y, sw, K2h, { titel: 'Neu- und Vollmonde 2027', k }); let yy = K2.iy + 2 * k; const zh = Math.min(21 * k, (K2h - (K2.iy - K2.y) - 10 * k) / 13);
      c.font = M.schrift('achse', k); const sp = [K2.ix, K2.ix + K2.ib * .28, K2.ix + K2.ib * .52, K2.ix + K2.ib * .8];
      for (let i = 0; i < 13; i++) { const nE = liste.find(q => q.art === 'neu' && q.e === NEU[i]), vE = VOLL[i] ? liste.find(q => q.art === 'voll' && q.e === VOLL[i]) : null;
        [[nE, 0], [vE, 2]].forEach(([q, s]) => { if (!q) return; const akt = q.e === ereig, f = q.fin ? (q.art === 'neu' ? '☀' : '🌑') : ''; const farbe = akt ? M.fach() : q.fin && monGesehen.has(q.art + q.n) ? M.hd('#15803d', '#4ade80') : null;
          M.text(c, (q.art === 'neu' ? '● ' : '○ ') + datum(q.e), sp[s], yy, { stufe: akt ? 'status' : 'hinweis', farbe, k }); M.text(c, (q.b >= 0 ? '+' : '−') + z(Math.abs(q.b), 1) + '°' + (monGesehen.has(q.art + q.n) && q.fin ? ' ' + f : ''), sp[s + 1], yy, { stufe: 'hinweis', farbe, k }); }); yy += zh; }
      M.text(c, '● Neumond  ○ Vollmond  · + über, − unter der Erdbahnebene', K2.ix, K2.y + K2h - 10 * k, { stufe: 'achse', k });
      M.status(c, (nArt === 'neu' ? 'Neumond ' : 'Vollmond ') + datum(ereig) + ' 2027: Mond ' + z(Math.abs(b), 2) + '° ' + (b >= 0 ? 'über' : 'unter') + ' der Erdbahnebene', (nArt === 'neu' ? Math.abs(b) < FIN_SONNE ? 'Der Schatten des Mondes trifft die Erde: Sonnenfinsternis!' : 'Der Schatten des Mondes geht an der Erde vorbei.' : Math.abs(b) < FIN_KERN ? 'Der Mond läuft durch den Kernschatten der Erde: Mondfinsternis!' : Math.abs(b) < FIN_HALB ? 'Der Mond streift nur den Halbschatten der Erde.' : 'Der Mond läuft am Erdschatten vorbei.'), { k }); };

    // ===== Ansicht 4: Gezeiten =====
    const zeichneGezeiten = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const A = lay(W, H, k), bx = 14, by = A.y0, bw = A.lw, bh = A.breit ? H - by - 14 : (H - by) * .55;
      const thS = flut === 'spring' ? PI : PI / 2, aS = .46, stunde = gzT % 24.84;
      const pegel = th => (Math.cos(2 * th) + aS * Math.cos(2 * (th - thS))) / (1 + aS);
      const drehW = -stunde / 24.84 * TAU; /* Winkel von Cuxhaven (gegen den Mond gemessen); Mond steht rechts (0°) */
      M.bildfeld(c, bx, by, bw, bh, () => { weltall(c, bx, by, bw, bh, 17); const ex = bx + bw * .44, ey = by + bh * .52, re = Math.min(bw, bh) * .2;
        if (flut === 'spring') { const g = c.createLinearGradient(bx, 0, bx + bw * .2, 0); g.addColorStop(0, 'rgba(255,214,120,.4)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(bx, by, bw * .2, bh); M.text(c, '← zur Sonne', bx + 14 * k, by + 46 * k, { stufe: 'leicht', farbe: GELB, k }); }
        else { const g = c.createLinearGradient(0, by, 0, by + bh * .2); g.addColorStop(0, 'rgba(255,214,120,.4)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(bx, by, bw, bh * .2); M.text(c, '↑ zur Sonne', ex, by + 46 * k, { stufe: 'leicht', al: 'center', farbe: GELB, k }); }
        // Wasserhülle (stark übertrieben)
        c.save(); c.beginPath(); for (let i = 0; i <= 180; i++) { const th = i / 180 * TAU, r = re * (1.07 + .13 * pegel(th)); const x = ex + r * Math.cos(th), y = ey - r * Math.sin(th); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath();
        const wg = c.createRadialGradient(ex, ey, re, ex, ey, re * 1.25); wg.addColorStop(0, 'rgba(56,140,220,.85)'); wg.addColorStop(1, 'rgba(56,140,220,.35)'); c.fillStyle = wg; c.fill(); c.strokeStyle = 'rgba(147,197,253,.8)'; c.lineWidth = 1.5; c.stroke(); c.restore();
        const FE = erde(c, ex, ey, re, { pol: [0, 0, 1], sonne: flut === 'spring' ? [-1, 0, 0] : [0, 1, 0], rot: drehW / RAD - 8.7, ref: [1, 0, 0] });
        // Cuxhaven (53,9° N, 8,7° O) dreht mit der Erde
        const pc = FE && L.astroErde.punkt ? L.astroErde.punkt(FE, 53.9, 8.7) : { x: ex + re * .59 * Math.cos(drehW), y: ey - re * .59 * Math.sin(drehW) }, cxp = pc.x, cyp = pc.y; c.fillStyle = '#f97316'; c.beginPath(); c.arc(cxp, cyp, 5 * k, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
        M.beschriftung(c, 'Cuxhaven', cxp, cyp, cxp + Math.cos(drehW) * 50 * k, cyp - Math.sin(drehW) * 50 * k, { al: 'center', farbe: '#f97316', k });
        const mx = bx + bw * .9, my = ey; c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(203,213,225,.35)'; c.beginPath(); c.moveTo(ex + re * 1.3, ey); c.lineTo(mx - 20 * k, my); c.stroke(); c.restore();
        kugel(c, mx, my, 16 * k, flut === 'spring' ? PI : -PI / 2); M.text(c, 'Mond', mx, my + 34 * k, { stufe: 'leicht', al: 'center', farbe: '#e2e8f0', k });
        M.beschriftung(c, 'Flutberg', ex + re * 1.2, ey - re * .02, ex + re * 1.55, ey - re * .7, { al: 'left', k }); M.beschriftung(c, 'Flutberg', ex - re * 1.2, ey, ex - re * 1.6, ey + re * .75, { al: 'right', k });
        M.text(c, 'Blick auf den Nordpol · Wasserberge stark übertrieben · Modell ohne Küsten', bx + 14 * k, by + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k }); }, { titel: flut === 'spring' ? 'Springtide: Sonne, Erde und Mond in einer Linie' : 'Nipptide: Sonne und Mond im rechten Winkel', k });
      if (!A.breit) return;
      const K = M.karte(c, A.rx, A.y0, A.rw, 300 * k, { titel: 'Wasserstand in Cuxhaven (Modell)', k }), gx0 = K.ix + 34 * k, gx1 = K.ix + K.ib - 6 * k, gy0 = K.iy + 6 * k, gy1 = K.y + K.h - 34 * k, hub = flut === 'spring' ? 3.3 : 2.5;
      const X = t => gx0 + t / 25 * (gx1 - gx0), Y = m => (gy0 + gy1) / 2 - m / 2 / 1.9 * (gy1 - gy0) / 2 * 2;
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; [-1.5, -1, -.5, 0, .5, 1, 1.5].forEach(m => { c.beginPath(); c.moveTo(gx0, Y(m)); c.lineTo(gx1, Y(m)); c.stroke(); if (Number.isInteger(m)) M.text(c, (m > 0 ? '+' : m < 0 ? '−' : '') + Math.abs(m) + ' m', gx0 - 6 * k, Y(m) + 4 * k, { stufe: 'achse', al: 'right', k }); });
      [0, 6, 12, 18, 24].forEach(t => M.text(c, t + ' h', X(t), gy1 + 16 * k, { stufe: 'achse', al: 'center', k }));
      c.strokeStyle = M.hd('#1d4ed8', '#60a5fa'); c.lineWidth = 2.5; c.beginPath(); for (let t = 0; t <= 25; t += .1) { const w = hub / 2 * pegel(-t / 24.84 * TAU) * (1 + aS) / (1 + aS); const yy = Y(flut === 'spring' ? hub / 2 * Math.cos(2 * t / 24.84 * TAU) : hub / 2 * Math.cos(2 * t / 24.84 * TAU)); t ? c.lineTo(X(t), yy) : c.moveTo(X(t), yy); } c.stroke();
      const yj = Y(hub / 2 * Math.cos(2 * stunde / 24.84 * TAU)); c.fillStyle = '#f97316'; c.beginPath(); c.arc(X(stunde), yj, 6 * k, 0, 7); c.fill();
      datenKarte(A.rx, K.y + K.h + 12 * k, A.rw, flut === 'spring' ? 'Springtide (bei Neu- und Vollmond)' : 'Nipptide (bei Halbmond)', [['Zeit zwischen zwei Hochwassern', '12 h 25 min'], ['Tidenhub Cuxhaven', '≈ ' + z(hub, 1) + ' m'], ['mittlerer Tidenhub Cuxhaven', '≈ 2,9 m'], ['Jetzt', Math.cos(2 * stunde / 24.84 * TAU) > .7 ? 'Hochwasser' : Math.cos(2 * stunde / 24.84 * TAU) < -.7 ? 'Niedrigwasser' : Math.sin(2 * stunde / 24.84 * TAU) < 0 ? 'Flut (Wasser steigt)' : 'Ebbe (Wasser fällt)']], k,
        { fuss: 'Modell: In Wirklichkeit verzögern Küsten und Meeresboden die Flutwelle. In Cuxhaven ist Hochwasser deshalb einige Stunden nach dem Durchgang des Mondes.' });
      M.status(c, 'Gezeiten: ' + (flut === 'spring' ? 'Springtide' : 'Nipptide') + ' · ' + z(stunde, 1) + ' h', 'Die Erde dreht sich unter zwei Wasserbergen hindurch. Beobachte den Wasserstand in Cuxhaven.', { k }); };

    // ===== Quiz =====
    const zeichneQuiz = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); knoepfe = []; const A = lay(W, H, k);
      if (qNr >= QUIZ.length) { const w = Math.min(W - 40, 700 * k), x = (W - w) / 2, K = M.karte(c, x, 90 * k, w, null, { titel: 'Geschafft!', text: qPunkte + ' von ' + QUIZ.length + ' Aufgaben beim ersten Versuch richtig.', k }); knoepfe.push({ b: M.knopf(c, x, K.y + K.h + 14 * k, 220 * k, 52 * k, '↺ Neues Quiz', { k }), fn: quizNeu }); M.status(c, 'Quiz beendet', '', { k }); return; }
      const q = QUIZ[qOrd[qNr]];
      if (q.pos != null) { const bx = 14, by = A.y0, bw = A.lw, bh = H - by - 14; M.bildfeld(c, bx, by, bw, bh, () => draufsicht(bx, by, bw, bh, k, true), { titel: 'Tippe auf die passende Stelle (1 – 8)', k });
        const r = Math.min(A.rw * .3, 90 * k), x = A.rx, K = M.karte(c, x, A.y0, A.rw, 2 * r + 120 * k, { titel: 'Aufgabe ' + (qNr + 1) + ' von ' + QUIZ.length, text: 'So sieht der Mond von Niedersachsen aus. Wo steht er auf seiner Bahn?', k });
        c.save(); c.fillStyle = '#05080f'; L.rr(c, K.ix, K.iy + 6 * k, K.ib, 2 * r + 20 * k, 10); c.fill(); c.restore(); mondMalen(c, K.ix + K.ib / 2, K.iy + 16 * k + r, r, sonneAusAlter(q.pos * T_SYN / 8));
        if (qAntw) M.karte(c, x, K.y + K.h + 12 * k, A.rw, null, { titel: qAntw.pos === q.pos ? '✓ Richtig: Stelle ' + (q.pos + 1) : '✗ Richtig wäre Stelle ' + (q.pos + 1), text: POSNAME[q.pos] + '. Die Hälfte zur Sonne ist immer hell. Von der Erde aus sieht man ' + (q.pos === 0 ? 'nur die dunkle Seite.' : q.pos === 4 ? 'die ganze helle Seite.' : 'einen Teil der hellen Seite.'), farbe: qAntw.pos === q.pos ? 'gut' : 'warn', k }); }
      else { const w = Math.min(W - 40, 820 * k), x = (W - w) / 2, mi = qMisch[qOrd[qNr]]; const K = M.karte(c, x, 70 * k, w, null, { titel: 'Aufgabe ' + (qNr + 1) + ' von ' + QUIZ.length, text: q.f, k }); let yy = K.y + K.h + 16 * k;
        mi.forEach(i => { const gew = qAntw && qAntw.i === i, richtig = i === 0; const b = M.knopf(c, x, yy, w, 58 * k, q.a[i], { k, aktiv: gew || (qAntw && richtig), farbe: qAntw ? (richtig ? 'gut' : gew ? 'warn' : null) : null }); knoepfe.push({ b, fn: () => { if (qAntw) return; qAntw = { i }; if (i === 0) qPunkte++; } }); yy += 70 * k; });
        if (qAntw) { const R = M.karte(c, x, yy + 4 * k, w, null, { titel: qAntw.i === 0 ? '✓ Richtig' : '✗ Leider falsch', text: q.e, farbe: qAntw.i === 0 ? 'gut' : 'warn', k }); knoepfe.push({ b: M.knopf(c, x + w - 220 * k, R.y + R.h + 14 * k, 220 * k, 54 * k, 'Weiter →', { k, aktiv: true }), fn: () => { qNr++; qAntw = null; } }); } }
      if (qAntw && q.pos != null) knoepfe.push({ b: M.knopf(c, A.rx + A.rw - 220 * k, H - 70 * k, 220 * k, 54 * k, 'Weiter →', { k, aktiv: true }), fn: () => { qNr++; qAntw = null; } });
      M.status(c, 'Quiz: Mond', 'Punkte: ' + qPunkte, { k }); };

    // ---------- Hauptschleife ----------
    v.loop(dt => { const W = C.w, H = C.h, k = M.skala(W, H); zeit += dt; rotE = (rotE + dt * 12) % 360;
      if (ansicht === 'phasen' && laeuft && !ziehen) { alter = (alter + dt * 1.5) % T_SYN; syncReg(); merkePhase(); }
      if (ansicht === 'finsternis' && fLauf) { fT += dt * .12; if (fT > 1.05) fT = -1.05; syncReg(); }
      if (ansicht === 'gezeiten' && gzLauf) gzT += dt * 1.2;
      c.clearRect(0, 0, W, H); tippFeld = null;
      if (ansicht === 'phasen') zeichnePhasen(W, H, k); else if (ansicht === 'finsternis') zeichneFinsternis(W, H, k); else if (ansicht === 'bahn') zeichneBahn(W, H, k); else if (ansicht === 'gezeiten') zeichneGezeiten(W, H, k); else zeichneQuiz(W, H, k); });
    const merkePhase = () => { const i = Math.round(alter / T_SYN * 8) % 8; if (Math.abs(alter - i * T_SYN / 8) < 1 || Math.abs(alter - T_SYN) < 1) phGesehen.add(i); };
    const winkelAlter = p => { if (!tippFeld) return null; const dx = p.x - tippFeld.ex, dy = -(p.y - tippFeld.ey), l = Math.hypot(dx, dy); if (l < tippFeld.ro * .45 || l > tippFeld.ro * 1.6) return null; return ((Math.atan2(dy, dx) - PI) / TAU * T_SYN % T_SYN + T_SYN) % T_SYN; };
    v.zeiger(C.cv, { down: p => { if (ansicht === 'phasen') { const a = winkelAlter(p); if (a != null) { ziehen = true; alter = a; laeuft = false; syncReg(); merkePhase(); } return; }
        if (ansicht !== 'quiz') return; const b = knoepfe.find(q => p.x >= q.b.x && p.x <= q.b.x + q.b.w && p.y >= q.b.y && p.y <= q.b.y + q.b.h); if (b) { b.fn(); v.aktualisiere(); return; }
        const q = QUIZ[qOrd[qNr]]; if (q && q.pos != null && !qAntw && tippFeld) { for (let i = 0; i < 8; i++) { const [px, py] = tippFeld.pos(i * T_SYN / 8); if (Math.hypot(p.x - px, p.y - py) < 30 * M.skala(C.w, C.h)) { qAntw = { pos: i }; if (i === q.pos) qPunkte++; v.aktualisiere(); return; }
          const l = Math.hypot(px - tippFeld.ex, py - tippFeld.ey), nx = tippFeld.ex + (px - tippFeld.ex) / l * (tippFeld.ro + 30 * M.skala(C.w, C.h)), ny = tippFeld.ey + (py - tippFeld.ey) / l * (tippFeld.ro + 30 * M.skala(C.w, C.h)); if (Math.hypot(p.x - nx, p.y - ny) < 20 * M.skala(C.w, C.h)) { qAntw = { pos: i }; if (i === q.pos) qPunkte++; v.aktualisiere(); return; } } } },
      move: p => { if (ziehen) { const a = winkelAlter(p); if (a != null) { alter = a; syncReg(); merkePhase(); } } }, up: () => { if (ziehen) { ziehen = false; v.aktualisiere(); } } });

    // ---------- Regler ----------
    const reg = h('div', {}); let aSlider = null, fSlider = null, mWahl = null;
    const syncReg = () => { aSlider && aSlider.setze(Math.round(alter * 10)); fSlider && fSlider.setze(Math.round(fT * 100)); mWahl && mWahl.setze(String(nm)); };
    const zeigeReg = () => { reg.innerHTML = ''; aSlider = fSlider = mWahl = null;
      if (ansicht === 'phasen') { aSlider = v.slider({ label: 'Tage nach Neumond', min: 0, max: 295, step: 1, wert: Math.round(alter * 10), format: w => z(w / 10, 1) + ' d', onInput: w => { alter = w / 10; laeuft = false; merkePhase(); } });
        reg.append(v.titel('Mondalter'), aSlider, h('div', { class: 'reihe' }, ...[[0, '🌑 Neumond'], [7.4, '🌓 Halbmond (zun.)'], [14.8, '🌕 Vollmond'], [22.1, '🌗 Halbmond (abn.)']].map(([a, t]) => v.knopf(t, () => { alter = a; laeuft = false; syncReg(); merkePhase(); }))),
          h('div', { class: 'reihe' }, v.knopf('⏯ Mond umlaufen lassen', () => { laeuft = !laeuft; }, 'prim')), v.wahl([['aus', 'Positionen nummeriert'], ['an', 'Phasen am Rand zeigen']], kranz ? 'an' : 'aus', w => { kranz = w === 'an'; }),
          v.text('Merkregel für die Nordhalbkugel: Ergänzt man die Sichel mit einem Strich zu einem kleinen geschriebenen „a“ (Bogen links), nimmt der Mond ab. Passt ein „z“ (Bogen rechts), nimmt er zu. Oder: Der Mond „lügt“ – sieht er aus wie ein C, nimmt er ab; wie ein D (Bogen rechts), nimmt er zu.')); }
      if (ansicht === 'finsternis') { fSlider = v.slider({ label: 'Lage des Mondes', min: -105, max: 105, step: 1, wert: Math.round(fT * 100), format: w => (w < -60 ? 'davor' : w > 60 ? 'danach' : Math.abs(w) < 12 ? 'Mitte' : 'nahe der Mitte'), onInput: w => { fT = w / 100; fLauf = false; finGesehen.add(fArt + (Math.abs(fT) < .1 ? 'mitte' : 'rand')); } });
        reg.append(v.titel('Finsternis'), v.wahl([['mofi', '🌕 Mondfinsternis'], ['sofi', '☀️ Sonnenfinsternis']], fArt, w => { fArt = w; finGesehen.add(w); }), fSlider, h('div', { class: 'reihe' }, v.knopf('⏯ Bewegung', () => { fLauf = !fLauf; }, 'prim')),
          v.titel('Beobachter (Sonnenfinsternis)'), v.wahl([['kern', 'im Kernschatten'], ['halb', 'im Halbschatten']], beob, w => { beob = w; finGesehen.add('b' + w); }),
          v.text('Kernschatten: Von dort aus ist die Lichtquelle ganz verdeckt. Halbschatten: Ein Teil der Lichtquelle ist noch zu sehen. Sonnenfinsternis nie ohne geprüfte Sonnenfinsternis-Brille beobachten!')); }
      if (ansicht === 'bahn') { mWahl = v.wahl((nArt === 'neu' ? NEU : VOLL).map((e, i) => [String(i), datum(e)]), String(nm), w => { nm = +w; const e = (nArt === 'neu' ? NEU : VOLL)[nm]; monGesehen.add(nArt + tagNr(e)); });
        reg.append(v.titel('Mondphase'), v.wahl([['neu', '🌑 Neumonde 2027'], ['voll', '🌕 Vollmonde 2027']], nArt, w => { nArt = w; nm = Math.min(nm, w === 'neu' ? 12 : 11); zeigeReg(); monGesehen.add(nArt + tagNr((nArt === 'neu' ? NEU : VOLL)[nm])); }), v.titel('Datum'), mWahl,
          v.wahl([['3', 'Neigung übertrieben (×3)'], ['1', 'echte Neigung 5,1°']], String(ueber), w => { ueber = +w; }),
          v.text('Gehe die Monate durch. Bei welchen Neu- und Vollmonden steht der Mond nahe an der Ebene der Erdbahn? In welchen Monaten gibt es 2027 Finsternisse? Liegen sie zufällig verteilt?')); }
      if (ansicht === 'gezeiten') reg.append(v.titel('Stellung von Sonne und Mond'), v.wahl([['spring', 'Springtide (Neu-/Vollmond)'], ['nipp', 'Nipptide (Halbmond)']], flut, w => { flut = w; gesehen.add('g' + w); }), v.wahl([['an', '🔄 Erde dreht sich'], ['aus', '⏸ angehalten']], gzLauf ? 'an' : 'aus', w => { gzLauf = w === 'an'; }),
        v.text('Der Mond zieht das Wasser auf der ihm zugewandten Seite stärker an als die Erde, auf der abgewandten Seite schwächer – es entstehen zwei Flutberge. Steht die Sonne in einer Linie mit Erde und Mond, addieren sich ihre Wirkungen: Springtide.'));
      if (ansicht === 'quiz') reg.append(v.text('Tippe die passende Stelle auf der Mondbahn oder die richtige Antwort an.'));
      reg.append(v.text('Weiterführend: Versuch „Jahreszeiten“ (Erdbahn und Erdachse) und Versuch „Gravitation und Umlaufbahnen“.')); };
    const ansichtWahl = v.wahl([['phasen', '🌓 Mondphasen'], ['finsternis', '🌑 Mond- und Sonnenfinsternis'], ['bahn', '📐 Warum nicht jeden Monat?'], ['gezeiten', '🌊 Gezeiten'], ['quiz', '❓ Quiz']], ansicht, w => { ansicht = w; gesehen.add(w); if (w === 'finsternis') { fT = -1; fLauf = true; } if (w === 'bahn') monGesehen.add(nArt + tagNr((nArt === 'neu' ? NEU : VOLL)[nm])); zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg(); gesehen.add('phasen');

    v.schritte([
      { text: 'Stelle nacheinander <b>Neumond</b>, <b>zunehmenden Halbmond</b>, <b>Vollmond</b> und <b>abnehmenden Halbmond</b> ein. Wo steht der Mond jeweils, und welche Seite ist von der Erde aus hell?', pruef: () => [0, 2, 4, 6].every(i => phGesehen.has(i)) },
      { text: 'Merkregel: Ist der Mond rechts oder links beleuchtet, wenn er <b>zunimmt</b>? Zu welcher Tageszeit sieht man den zunehmenden Halbmond?', pruef: () => phGesehen.size >= 5 },
      { text: 'Mondfinsternis: Lass den Mond durch den Erdschatten laufen. Wann ist er ganz im <b>Kernschatten</b>? Welche Farbe hat er dann?', pruef: () => gesehen.has('finsternis') && (finGesehen.has('mofimitte') || fArt === 'mofi') },
      { text: 'Sonnenfinsternis: Vergleiche den Blick eines Beobachters im <b>Kernschatten</b> und im <b>Halbschatten</b>.', pruef: () => finGesehen.has('bhalb') || (finGesehen.has('sofi') && finGesehen.has('bkern')) },
      { text: 'Warum nicht jeden Monat? Gehe die Neu- und Vollmonde 2027 durch. Finde die Monate mit Finsternissen und beschreibe, wo der Mond dann steht.', pruef: () => monGesehen.size >= 6 },
      { text: 'Gezeiten: Vergleiche <b>Springtide</b> und <b>Nipptide</b>. Wie oft am Tag ist Hochwasser?', pruef: () => gesehen.has('gspring') || gesehen.has('gnipp') },
      { text: 'Löse das <b>Quiz</b>.', pruef: () => qNr >= QUIZ.length }]);
    v.auswertung(() => [
      v.tabelle(['Phase', 'Tage nach Neumond', 'Stellung', 'sichtbar (Richtwert)'], [['Neumond', '0', 'Mond zwischen Sonne und Erde', 'nicht sichtbar'], ['zunehmender Halbmond', '≈ 7½', 'Mond 90° östlich der Sonne', 'mittags bis Mitternacht, abends im Süden'], ['Vollmond', '≈ 14¾', 'Erde zwischen Sonne und Mond', 'die ganze Nacht, um Mitternacht im Süden'], ['abnehmender Halbmond', '≈ 22', 'Mond 90° westlich der Sonne', 'Mitternacht bis mittags, morgens im Süden']]),
      v.tabelle(['Finsternisse 2027', 'Art'], finsternisse().filter(q => q.fin).map(q => [datum(q.e), q.fin])),
      v.merke('Mondphasen:', 'Der Mond leuchtet nicht selbst. Die Hälfte, die zur Sonne zeigt, ist immer hell. Je nach Stellung von Sonne, Erde und Mond sehen wir mehr oder weniger von dieser hellen Hälfte. Von Neumond zu Neumond vergehen 29,5 Tage.'),
      v.merke('Zunehmend oder abnehmend?', 'Auf der Nordhalbkugel ist der zunehmende Mond rechts beleuchtet (Bogen wie beim „z“), der abnehmende links (Bogen wie beim „a“).'),
      v.merke('Finsternisse:', 'Mondfinsternis: Die Erde steht zwischen Sonne und Mond, der Mond läuft durch den Erdschatten – nur bei Vollmond. Sonnenfinsternis: Der Mond steht zwischen Sonne und Erde, sein Schatten fällt auf die Erde – nur bei Neumond. Im Kernschatten ist die Lichtquelle ganz verdeckt, im Halbschatten nur zum Teil.'),
      v.merke('Bahnneigung:', 'Die Mondbahn ist gegen die Erdbahn um etwa 5° geneigt. Meist läuft der Mond bei Neu- und Vollmond über oder unter dem Schatten vorbei. Nur wenn er dabei nahe an einem Knoten steht, gibt es eine Finsternis – etwa alle sechs Monate.'),
      v.merke('Gezeiten:', 'Die Anziehung des Mondes (und schwächer der Sonne) erzeugt zwei Flutberge. Die Erde dreht sich darunter hindurch: Etwa alle 12 h 25 min ist Hochwasser. Bei Neu- und Vollmond ist der Tidenhub am größten (Springtide).'),
      v.text('Weiterführend: Versuch „Jahreszeiten“ und Versuch „Gravitation und Umlaufbahnen“.')]);
    v.intern = { zustand: () => ({ ansicht, alter, fArt, fT, beob, nm, nArt, flut, qNr, fin: finsternisse().filter(q => q.fin).map(q => datum(q.e) + ' ' + q.fin + ' ' + q.b.toFixed(2)) }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); gesehen.add(o.ansicht); zeigeReg(); } if (o.alter != null) { alter = o.alter; laeuft = false; merkePhase(); syncReg(); } if (o.kranz != null) kranz = o.kranz;
        if (o.fArt) fArt = o.fArt; if (o.fT != null) { fT = o.fT; fLauf = false; } if (o.beob) beob = o.beob; if (o.nArt) { nArt = o.nArt; zeigeReg(); } if (o.nm != null) { nm = o.nm; syncReg(); } if (o.ueber != null) ueber = o.ueber;
        if (o.flut) flut = o.flut; if (o.gzT != null) { gzT = o.gzT; gzLauf = false; } if (o.rot != null) rotE = o.rot; if (o.quiz != null) { qNr = o.quiz; qAntw = o.antwort != null ? (QUIZ[qOrd[qNr]].pos != null ? { pos: o.antwort } : { i: o.antwort }) : null; }
        if (o.quizFrage != null) { qOrd = QUIZ.map((q, i) => i); qNr = o.quizFrage; qAntw = null; } } };
  }
});
})();
