// Digitales Labor – Jahreszeiten: Warum ist es im Sommer warm? (Physik, Erde & Weltall, Jg. 5–8). Eigene Umsetzung, eigene Zeichnungen (Canvas 2D).
// Ansichten: Erdbahn mit geneigter Erdachse · Sonnenstand mittags in Niedersachsen (52° N) und Tageslänge · Taschenlampenversuch (Einstrahlungswinkel)
//   · Fehlvorstellung „Sonne im Sommer näher“ mit Daten · Polartag/Polarnacht und Südhalbkugel · Quiz.
// Richtwerte und Formeln (gerundet):
//   Neigung der Erdachse ε = 23,44° (IAU, mittlere Schiefe der Ekliptik 2027 ≈ 23,436°) → Wendekreise ±23,44°, Polarkreise ±66,56°.
//   Sonnenstand: ekliptikale Länge der Sonne nach der Kurzformel des Astronomical Almanac (USNO, „Low precision formulas for the Sun“):
//     d = Tage seit J2000,0;  g = 357,529° + 0,98560028°·d;  q = 280,459° + 0,98564736°·d;  λ = q + 1,915°·sin g + 0,020°·sin 2g;
//     Abstand R = 1,00014 − 0,01671·cos g − 0,00014·cos 2g (AE, 1 AE = 149,6 Mio. km);  Deklination δ = asin(sin ε · sin λ).
//   Mittagshöhe h = 90° − |φ − δ| (52° N: 21. 6. ≈ 61,4°, 20. 3./23. 9. ≈ 38°, 21. 12. ≈ 14,6°; Hannover 52,4° N laut timeanddate.de am 21. 6. 2027: 61,1°).
//   Tageslänge: cos H₀ = (sin(−0,833°) − sin φ · sin δ) / (cos φ · cos δ), Tag = 2·H₀/15° Stunden (Sonnenrand, Lichtbrechung);
//     Kontrolle Hannover 21. 6. 2027: 16 h 48 min (timeanddate.de) – Formel: 16 h 47 min.
//   Perihel 3. 1. 2027 (147,1 Mio. km), Aphel 5. 7. 2027 (152,1 Mio. km) nach timeanddate.de; Bahnexzentrizität e = 0,0167, Länge des Perihels ϖ = 102,9°.
//   Solarkonstante im Mittel 1361 W/m² (Kopp & Lean 2011), schwankt mit 1/R²: Anfang Januar ≈ 1408, Anfang Juli ≈ 1316 W/m² (≈ ±3,4 %).
//   Monatsmittel der Lufttemperatur: Hannover DWD-Klimanormalwerte 1991–2020, Kapstadt WMO-Normalwerte (gerundet, wie im Versuch „Klimadiagramm“).
// Küstenlinien der Erdkugel: die vereinfachten, frei gezeichneten Umrisse aus klima.js (Länge/Breite, nicht maßstabsgenau) als Kopie.
// Die Erdkugel steht auch dem Versuch „Mond“ zur Verfügung: L.astroErde(c, x, y, r, { pol, sonne, rot }) (Bildschirmkoordinaten: x rechts, y oben, z zum Betrachter).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal, PI = Math.PI, RAD = PI / 180, TAU = 2 * PI;
const kl = (t, a = 0, b = 1) => (t < a ? a : t > b ? b : t);
const sm = (a, b, t) => { t = kl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const EPS = 23.44, PHI = 52;
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const MK = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const TV = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const monatVon = n => { let m = 11; while (m > 0 && TV[m] >= n) m--; return m; };
const datumText = n => { n = Math.round(n); const m = monatVon(n); return (n - TV[m]) + '. ' + MONATE[m]; };
const tagNr = (t, m) => TV[m - 1] + t;
const SCHLUESSEL = [[tagNr(20, 3), '20. März'], [tagNr(21, 6), '21. Juni'], [tagNr(23, 9), '23. Sept.'], [tagNr(21, 12), '21. Dez.']];

// ---------- Sonne (Jahr 2027, mittags) ----------
const sonne = n => { const d = 9861 + n, g = ((357.529 + .98560028 * d) % 360) * RAD, q = 280.459 + .98564736 * d;
  const lam = ((q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) % 360 + 360) % 360, R = 1.00014 - .01671 * Math.cos(g) - .00014 * Math.cos(2 * g);
  return { lam, R, dekl: Math.asin(Math.sin(EPS * RAD) * Math.sin(lam * RAD)) / RAD }; };
const mittag = (phi, d) => 90 - Math.abs(phi - d);
const tagLaenge = (phi, d) => { const c = (Math.sin(-.833 * RAD) - Math.sin(phi * RAD) * Math.sin(d * RAD)) / (Math.cos(phi * RAD) * Math.cos(d * RAD)); return c <= -1 ? 24 : c >= 1 ? 0 : 2 * Math.acos(c) / RAD / 15; };
const hm = st => { if (st >= 24) return '24 h (Polartag)'; if (st <= 0) return '0 h (Polarnacht)'; let s = Math.floor(st), m = Math.round((st - s) * 60); if (m === 60) { s++; m = 0; } return s + ' h ' + String(m).padStart(2, '0') + ' min'; };
const uhr = st => { st = ((st % 24) + 24) % 24; let s = Math.floor(st), m = Math.round((st - s) * 60); if (m === 60) { s++; m = 0; } return s + ':' + String(m).padStart(2, '0'); };
// Sonnenhöhe und Azimut (von Norden über Osten) zur Stundenzahl t (wahre Ortszeit)
const stand = (phi, d, t) => { const H = (t - 12) * 15 * RAD, p = phi * RAD, dd = d * RAD;
  const alt = Math.asin(Math.sin(p) * Math.sin(dd) + Math.cos(p) * Math.cos(dd) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(dd) * Math.cos(p)) / RAD + 180; return { alt: alt / RAD, az }; };
const jahreszeit = (n, sued) => { const nz = n >= tagNr(20, 3) && n < tagNr(21, 6) ? 0 : n >= tagNr(21, 6) && n < tagNr(23, 9) ? 1 : n >= tagNr(23, 9) && n < tagNr(21, 12) ? 2 : 3;
  return ['Frühling', 'Sommer', 'Herbst', 'Winter'][sued ? (nz + 2) % 4 : nz]; };
const ORTE = [['Tromsø (Norwegen)', 69.7], ['Hannover', 52.4], ['Rom', 41.9], ['Kairo', 30.0], ['Singapur (fast am Äquator)', 1.3], ['Kapstadt (Südafrika)', -33.9], ['Südpol', -90]];
const T_HANNOVER = [1.6, 2.2, 5.1, 9.2, 13.3, 16.3, 18.5, 18.1, 14.4, 10.1, 5.6, 2.5], T_KAPSTADT = [21.2, 21.4, 20.2, 17.9, 15.6, 13.6, 13.0, 13.5, 14.8, 16.6, 18.6, 20.2];

// ---------- Weltall (Bildfeld-Hintergrund, im hellen und dunklen Design gleich: Gegenstand „Nachthimmel“) ----------
const allCache = new Map();
const weltall = (c, x, y, w, hh, seed = 7) => { const d = Math.abs(c.getTransform().a) || 1, key = [Math.round(w), Math.round(hh), d, seed].join('|'); let b = allCache.get(key);
  if (!b) { b = document.createElement('canvas'); b.width = Math.max(1, Math.round(w * d)); b.height = Math.max(1, Math.round(hh * d)); const k = b.getContext('2d'); k.scale(d, d);
    const g = k.createLinearGradient(0, 0, w * .3, hh); g.addColorStop(0, '#0b1324'); g.addColorStop(1, '#03060d'); k.fillStyle = g; k.fillRect(0, 0, w, hh);
    const r = L.zufall(seed); for (let i = 0; i < w * hh / 1400; i++) { const a = r(), s = a > .985 ? 1.6 : a > .9 ? 1.1 : .7; k.fillStyle = `rgba(${200 + r() * 55 | 0},${210 + r() * 45 | 0},255,${(.25 + .6 * r()).toFixed(2)})`; k.beginPath(); k.arc(r() * w, r() * hh, s, 0, 7); k.fill(); }
    if (allCache.size > 8) allCache.delete(allCache.keys().next().value); allCache.set(key, b); }
  c.drawImage(b, x, y, w, hh); };

// ---------- Erdkugel ----------
const LAND = {
  nordamerika: [-168, 65.6, -166.5, 68.3, -163, 69.8, -156.8, 71.3, -150, 70.4, -143, 70.1, -137, 69, -130, 70, -125, 69.5, -118, 68.7, -112, 67.8, -106, 68.2, -100, 67.8, -96, 68.6, -94.5, 71.8, -91, 69.5,
    -85, 69.6, -82, 67.2, -86, 66.5, -88, 64.2, -90.7, 63.3, -94.2, 58.8, -92.4, 57, -88, 56, -84, 55.2, -82.3, 52.9, -80, 51.3, -79, 54.5, -77.5, 58, -78, 60.5, -77.7, 62.4, -73, 62.3,
    -70, 61, -68, 58.5, -65, 60.3, -64.4, 60.4, -61.5, 56.5, -57.5, 54.5, -56, 52, -57.2, 51.4, -60, 50.2, -66, 50, -70.5, 47, -65, 48.6, -64.2, 48.8, -65, 47, -64.5, 46.2, -61, 45.6,
    -60, 46.2, -63.5, 44.6, -66, 43.7, -67, 44.6, -70, 43.7, -70, 41.7, -72, 41, -74, 40.6, -74, 39.5, -75.5, 38.5, -76, 37, -75.5, 35.2, -77.9, 34, -79, 33.2, -81, 31.8, -81.4, 30.3,
    -80.6, 28.4, -80.1, 26.5, -80.4, 25.2, -81.1, 25.1, -81.8, 26.1, -82.7, 27.8, -83, 29, -84.3, 30, -86, 30.4, -89, 30.3, -89.2, 29.1, -91, 29.3, -94, 29.6, -97.2, 27.8, -97.4, 25.9,
    -97.7, 22, -97.4, 20.5, -96.1, 19.1, -94.5, 18.2, -92, 18.6, -90.5, 19.5, -90.3, 21, -87, 21.5, -87.5, 19.6, -88.2, 17.5, -88.5, 15.8, -86, 15.9, -83.3, 15, -83.6, 11.5, -82, 9,
    -79.5, 9.4, -77.5, 8.6, -77.3, 8.3, -78.2, 7.6, -80, 7.4, -80.5, 8, -83, 8.3, -85.7, 10, -87.5, 13, -91, 13.9, -94, 16, -96.5, 15.7, -100, 17, -103.5, 18.3, -105.5, 20, -105.3, 21.7,
    -106, 23, -108.5, 25.5, -111, 28, -112.8, 31.2, -114.7, 31.7, -113.5, 29.5, -112.5, 28, -111, 25.5, -110.3, 24.2, -109.9, 22.9, -110.8, 23.5, -112.1, 24.8, -113.2, 26.7, -114.3, 27.7,
    -115.1, 28.5, -115.8, 30.3, -116.7, 31.7, -117.1, 32.5, -118.5, 34, -120.6, 34.6, -121.9, 36.6, -122.5, 37.8, -123.8, 39.8, -124.2, 42, -124, 46.2, -124.7, 48.4, -125.5, 49.5, -127.5, 50.8,
    -130, 54, -132, 56, -135, 58.3, -137, 58.9, -140, 59.7, -144, 60, -147, 61, -150, 61, -151.5, 59.5, -154, 58, -157, 56.8, -162, 55, -164.5, 54.5, -161, 56, -158, 57.5, -158, 58.7,
    -162, 58.7, -164, 60, -165.5, 61.5, -165, 62.5, -161, 64, -161, 64.5, -165, 64.5],
  groenland: [-73, 78.3, -68.5, 76.5, -62, 76, -58, 75.5, -56, 73, -55, 71, -53, 70.3, -51, 69, -53.5, 66.5, -51.5, 64.2, -49.5, 62, -48, 61, -44.5, 59.8, -43, 60, -41.5, 62.5, -40.5, 64.5, -37.5, 65.6,
    -33, 68, -27, 68.8, -22, 70.5, -21.5, 72, -18.5, 74.5, -19.5, 77, -17.5, 79.5, -12, 81.5, -30, 83.3, -45, 82.8, -60, 82.2],
  baffin: [-64.5, 62.5, -63, 65, -61.8, 66.6, -66, 68.3, -68.5, 70.3, -73, 71.5, -78, 72.6, -85, 73.5, -90, 72.5, -88, 70, -82, 69.5, -81.5, 68, -84, 66.5, -78, 64.5, -74, 64, -71, 62.8, -68, 62.3],
  ellesmere: [-80, 76.3, -75, 78.4, -72.5, 78.8, -66, 80.5, -62, 82, -70, 83, -80, 83, -90, 81.5, -92.5, 80.5, -88, 78.5, -85, 77.2],
  devon: [-80, 74.5, -90, 74.6, -92, 75.8, -87, 76.6, -80.5, 76.2],
  victoria: [-118, 71, -113, 73, -105, 73, -101, 70.5, -103, 68.8, -110, 68.6, -115, 69.5, -118, 70],
  banks: [-125, 71.8, -124, 74.3, -117, 74.2, -115.5, 73.3, -120, 71.5],
  melville: [-117, 76.4, -105, 76.2, -104, 75.2, -112, 74.6, -117, 75.3],
  somerset: [-101, 73.8, -96, 74, -95, 72, -98, 71.5, -102, 72.5],
  southampton: [-86, 64, -80.5, 63.5, -83, 65.8, -87, 65.2],
  neufundland: [-59.3, 47.6, -56, 49.7, -55.5, 51.6, -53.7, 49.5, -52.7, 47.6, -53.5, 46.7, -56, 47.6, -58, 47.6],
  kuba: [-84.9, 21.9, -83, 22.9, -80.5, 23.1, -77.5, 21.8, -75.6, 20.7, -74.2, 20.2, -77.5, 19.9, -78.5, 21.3, -81.5, 22, -83.5, 21.9],
  hispaniola: [-74.4, 18.4, -72.8, 19.9, -70, 19.7, -68.4, 18.6, -70, 18.2, -71.5, 17.6],
  suedamerika: [-77.3, 8.6, -76, 9.5, -75.5, 10.5, -74.8, 11, -72, 12.4, -71.5, 11, -70, 11.5, -68, 10.6, -64, 10.6, -62, 10.7, -61, 9.5, -60.5, 8.5, -58, 6.8, -55, 5.9, -52, 4.8, -51, 4, -50, 1.8,
    -50, 0, -49, -0.5, -48.5, -1, -45, -1.5, -41, -2.9, -38.5, -3.7, -35.3, -5.2, -34.8, -7.2, -35.2, -9, -37, -11, -38.5, -13, -39, -16, -39.7, -19.5, -41, -22, -43.2, -23, -45, -23.7,
    -48.5, -26.5, -48.6, -28.5, -50.2, -31, -52.1, -32.2, -53.4, -33.8, -55, -34.9, -57.5, -35, -57, -36.3, -57.6, -38.2, -62, -39, -62.3, -40.8, -65, -41, -64.5, -42.4, -65, -45, -67.5, -46.5,
    -65.8, -47.8, -68.5, -50.2, -69.2, -52.2, -68.5, -53, -66.5, -55, -68, -55.6, -71, -55, -74.5, -52.5, -75.5, -48.5, -74, -44, -73.5, -41.8, -73.7, -37.5, -72.5, -35.5, -71.6, -33,
    -71.4, -30, -70.4, -23.6, -70.2, -18.5, -71.5, -17.2, -75, -15.3, -76.3, -13.5, -77.2, -12, -79, -8, -81.2, -6, -81.3, -4.3, -80, -2.5, -80.9, -1, -80, 0.8, -78.8, 1.8, -77.6, 3.8,
    -77.3, 6, -77.9, 7.2],
  eurasien: [-5.6, 36, -9, 37, -9.5, 38.8, -8.8, 42, -9.3, 43.2, -8, 43.7, -1.8, 43.4, -1.2, 46, -2.2, 47.2, -4.6, 48.4, -1.6, 48.7, -1.3, 49.7, .1, 49.5, 1.6, 50.4, 2.5, 51.1, 3.6, 51.5,
    4.7, 53, 6.9, 53.5, 8.6, 53.9, 8.6, 55.5, 8.1, 56.5, 8.6, 57.1, 10.6, 57.7, 10.4, 56.3, 10.9, 54.4, 12.5, 54.4, 14.2, 53.9, 16.5, 54.5, 18.6, 54.7, 21.1, 55.7, 21, 57, 24, 57.2,
    23.5, 58.5, 23.5, 59.2, 28, 59.5, 30, 59.9, 29, 60.5, 25, 60.2, 22.5, 59.9, 21.4, 60.8, 21.5, 62.5, 25, 64.9, 25.5, 65.6, 22, 65.8, 21, 64.5, 19.5, 63.5, 17.5, 62.3, 17.2, 60.7,
    18.7, 59.7, 16.7, 57.9, 16.5, 56.5, 14.3, 55.5, 12.9, 55.4, 12.8, 56.6, 11.8, 57.7, 11.1, 59, 10.5, 59.3, 9.5, 58.9, 8, 58.1, 6.6, 58.1, 5.6, 58.8, 5, 60.3, 5, 61.5, 6.3, 62.5,
    8.3, 63.4, 10.5, 64.4, 12.5, 65.9, 14.3, 67.3, 16, 68.5, 18.5, 69.8, 21.5, 70.2, 23.7, 70.7, 25.8, 71.1, 28.5, 70.9, 31, 70.3, 33, 69.4, 36.5, 69.1, 41, 67.6, 40.5, 66.4, 35, 66.2,
    33, 66.7, 34.5, 64.5, 37, 63.8, 40, 64.6, 41.5, 66, 44, 66.2, 44, 68.5, 46, 68.3, 53, 68.5, 55, 68.3, 59, 68.7, 61, 69.8, 66, 69, 67.5, 70.5, 68.5, 72.6, 72, 72.8, 72.6, 70.5,
    72.5, 66.8, 74, 67.6, 74.5, 69.5, 73.5, 71.5, 77, 72.5, 80, 73.5, 87, 75, 95, 76, 104, 77.7, 110, 76.6, 113, 73.6, 120, 73, 127, 73.5, 130, 71, 140, 72.5, 150, 71.2, 160, 69.7,
    170, 70, 176, 69.5, 180, 69, 185, 67.7, 189, 66.6, 190.3, 66, 187, 64.6, 182, 65.3, 179, 64.7, 178, 62.5, 174, 61.8, 170, 60, 166, 60, 163.5, 59.8, 163, 58, 162, 56, 160, 54,
    158.5, 52.5, 156.7, 51, 156, 52.5, 155.5, 55, 156, 57.5, 158, 58, 160, 60.5, 160, 61.5, 155, 59.2, 152, 59.2, 147, 59.3, 143, 59.3, 140.5, 58, 137, 54.5, 140.5, 53.5, 141.4, 52.2,
    140.4, 48.5, 138, 46.5, 135, 43.5, 132, 43, 130, 42.5, 129.5, 41, 128.5, 38.5, 129.4, 36, 126.5, 34.4, 126.5, 37, 125, 37.8, 124.5, 40, 121.5, 40.8, 121.2, 38.8, 122.2, 40.5,
    119, 39.2, 117.8, 38.5, 118.8, 37.3, 122.5, 37.2, 120.5, 36, 119.5, 35, 121, 32, 121.9, 31, 121.5, 30, 122, 29.5, 120.5, 27.5, 119.5, 25.5, 117.5, 23.7, 114.2, 22.3, 111, 21.5,
    110, 20.3, 109.6, 21.6, 108, 21.5, 106.6, 20.4, 105.7, 18.8, 106.6, 17, 108.8, 15.5, 109.3, 12, 108.8, 11.3, 106.8, 10.3, 104.9, 8.6, 105, 10.4, 103.5, 10.6, 102, 12, 100.9, 13.4,
    100, 13.5, 99.2, 11, 99.2, 9.2, 100.3, 7.5, 101.5, 6.8, 103.4, 4.5, 103.4, 2.6, 104.3, 1.4, 103.5, 1.3, 101.3, 2.8, 100.3, 5, 100.3, 6.5, 98.3, 8, 98.5, 10, 98.6, 13, 97.7, 16.5,
    97, 16.5, 94.5, 16, 94.2, 18.8, 92.7, 20.5, 92, 21.5, 91.8, 22.5, 90.5, 22.5, 89, 21.8, 87, 21.5, 86.8, 20.3, 85, 19.3, 82.3, 16.5, 80.3, 15.5, 80.2, 13, 79.8, 11, 78.5, 8.8,
    77.5, 8.1, 76.4, 9.5, 75.7, 11.5, 74.6, 14, 73.5, 16, 72.8, 19, 72.7, 21.2, 72.4, 22.3, 70.5, 20.8, 69, 22.4, 68.6, 23.5, 67.4, 24, 66.6, 25.4, 61.5, 25.2, 57.5, 25.7, 56.5, 27,
    54.5, 26.6, 51.5, 27.8, 50.3, 29.8, 48.6, 30, 47.9, 29.9, 48.5, 28, 49.6, 26.8, 50.5, 25.5, 51.6, 25.9, 51.3, 24.3, 53.5, 24.1, 55.5, 25.4, 56.3, 26.3, 56.4, 24.9, 58.5, 23.6,
    59.8, 22.5, 58.8, 20.5, 57.7, 19, 55.5, 17.5, 52.2, 15.7, 48.7, 14, 45, 12.8, 43.4, 12.7, 42.7, 15.5, 41, 18.5, 39, 21.5, 38.5, 23.5, 36.5, 26, 35, 29.5, 34.3, 27.8, 32.6, 29.9,
    32.3, 31.3, 34.2, 31.4, 35, 33, 35.9, 35, 36, 36.8, 34.5, 36.8, 32.5, 36.1, 30.5, 36.5, 28, 36.7, 27.3, 37.8, 26.4, 39.2, 26.2, 40.1, 26, 40.6, 23.6, 40.2, 22.6, 40.5, 22.8, 39.3,
    24, 38, 23, 36.5, 21.7, 36.8, 21.1, 37.9, 21, 39.3, 19.4, 40.4, 19.5, 41.8, 18.5, 42.5, 16, 43.5, 15, 44.5, 13.7, 45.6, 12.3, 45.3, 12.4, 44.2, 13.6, 43.5, 16, 41.9, 18.5, 40.1,
    17.2, 40.5, 16.6, 38.9, 16.1, 38, 15.6, 38, 15.7, 40, 14, 40.8, 12.5, 41.7, 10.6, 42.9, 10.2, 43.9, 8.8, 44.4, 7.5, 43.8, 6, 43.1, 4.8, 43.4, 3.2, 43.2, 3.2, 42, .9, 41, -.3, 39.5,
    .2, 38.8, -.7, 37.6, -2.1, 36.7, -4.4, 36.7],
  afrika: [32.3, 31.3, 31, 31.6, 29, 30.9, 25, 31.6, 23, 32.6, 20, 32.1, 19.5, 30.3, 15.5, 31.3, 13, 32.9, 11, 33.3, 10.1, 34.2, 11, 35.5, 10.3, 36.9, 9.7, 37.3, 8, 36.9, 3, 36.8, -1, 35.6,
    -2.5, 35.2, -5.4, 35.9, -6.8, 34, -8.6, 33.2, -9.8, 31, -9.7, 29.5, -11.2, 28.2, -13, 27.5, -14.5, 26, -16, 23.8, -17, 21, -16.5, 19.5, -16.2, 17, -17.4, 14.7, -16.8, 12.3, -15, 11,
    -13.3, 9.5, -13.2, 8.5, -11.4, 6.9, -9, 5, -7.5, 4.4, -4, 5.2, -2, 4.8, 0, 5.6, 1.5, 6.2, 2.7, 6.4, 4.5, 6.3, 6, 4.3, 7, 4.4, 8.5, 4.5, 9.5, 3.8, 9.8, 2.5, 9.6, 1, 9, -.7, 11, -3.8,
    12, -5, 12.3, -6, 13.3, -8.8, 13.7, -11, 12.5, -13.5, 11.8, -16.5, 11.8, -18, 13.5, -21, 14.5, -22.9, 15, -26.5, 16.5, -28.6, 18, -31.5, 18.4, -34.2, 20, -34.8, 22.5, -34, 25.6, -34,
    27, -33.6, 28.8, -32.3, 30.8, -30, 32.4, -28.5, 32.9, -26, 32.6, -25.9, 35.4, -24, 35.5, -22, 34.8, -20, 36.8, -18, 39, -17, 40.5, -15, 40.6, -10.6, 39.3, -8, 39.2, -6, 40, -3.4,
    41.6, -1.6, 43.5, 1, 46, 2.2, 48, 4.5, 49.8, 7.5, 51, 10.5, 51.3, 11.8, 49, 11.3, 45, 10.4, 43.3, 11.5, 42.5, 12.7, 41, 14.6, 39.6, 15.6, 38.5, 18, 37.3, 21, 36.9, 22, 35.6, 23.9,
    34, 26.6, 33.5, 27.8, 32.6, 29.9],
  madagaskar: [49.3, -12, 50.5, -15.5, 49.4, -17.5, 48, -21.5, 47.1, -24.9, 45.2, -25.5, 43.7, -23.5, 43.3, -21.8, 44.4, -19.5, 44.1, -17.5, 46.2, -15.7, 47.9, -13.5],
  grossbritannien: [-5.7, 50.1, -3.5, 50.3, -1, 50.7, 1.4, 51.2, 1.7, 52.7, .3, 53.4, -.5, 54.5, -1.5, 55.6, -2.6, 56.3, -1.8, 57.6, -3.5, 57.7, -3.1, 58.6, -5, 58.6, -5.8, 57.5, -5.6, 56.4,
    -5.1, 55, -3.5, 54.9, -3, 53.4, -4.6, 53.3, -4.2, 52.3, -5.2, 51.8, -3.2, 51.4, -4.5, 51.1],
  irland: [-6, 52.1, -6.2, 53.3, -5.7, 54.7, -7.3, 55.4, -8.3, 55.2, -10, 54.2, -9.9, 53.5, -10.2, 52, -9.5, 51.6, -8, 51.8],
  island: [-22.5, 63.9, -24, 64.9, -22.5, 65.5, -24.3, 65.6, -22.3, 66.4, -18.5, 66.2, -16.5, 66.5, -14.6, 65.9, -13.5, 65.1, -15, 64.3, -18, 63.4, -20.5, 63.6],
  spitzbergen: [11, 78.5, 13, 79.8, 18, 80.4, 24, 80.2, 27, 79.4, 21, 78, 18, 76.6, 15, 77.2],
  nowajaSemlja: [52, 71.4, 53.5, 73.3, 56, 74.6, 59, 75.9, 63, 76.8, 68.5, 77, 67.5, 76.5, 63, 75.6, 60, 74.5, 57.5, 73.3, 55.5, 72, 57.2, 70.7, 53.5, 70.7],
  sewernaja: [95, 78.2, 99, 79.3, 103, 79.6, 106, 78.6, 101, 77.8],
  neusibirien: [136, 75.2, 141, 76.1, 146, 75.4, 142, 74.6, 138, 74.3],
  mittelmeerinseln: [8.2, 39, 9.8, 39.2, 9.7, 41.1, 8.3, 40.9, NaN, NaN, 8.6, 41.4, 9.5, 41.4, 9.5, 43, 8.6, 42.4, NaN, NaN, 12.4, 37.9, 15.6, 38.3, 15.1, 36.7, NaN, NaN, 23.5, 35.3, 26.3, 35.2, 26, 35.6, 23.6, 35.6,
    NaN, NaN, 32.3, 35.1, 34.6, 35.7, 34, 34.6, 32.5, 34.7],
  srilanka: [79.9, 6.1, 80, 9.7, 81.3, 8.5, 81.9, 7.2, 81, 6],
  honshu: [130.9, 34, 132, 34.3, 135, 34.6, 136.8, 34.4, 138.8, 34.6, 140, 35, 140.8, 35.7, 141, 37, 141.7, 39, 141.5, 41.4, 140.5, 41.2, 140, 39.8, 139.8, 38.5, 138.5, 37.5, 137, 37.1, 136, 36, 133, 35.5, 131, 34.6],
  kyushu: [130, 33.5, 131.3, 33.9, 132, 33, 131.3, 31.4, 130.5, 31, 130.2, 32.5, NaN, NaN, 132.5, 33, 134.6, 33.8, 134.5, 34.2, 132.9, 34],
  hokkaido: [140, 42, 141, 41.5, 143.3, 42, 145.5, 43.3, 144.5, 44, 142, 45.5, 141.6, 44.3, 140.3, 43.3, 140.1, 42.5],
  sachalin: [142, 46, 143.5, 46.5, 143, 49, 144.3, 49, 143, 52, 142.8, 54.3, 142, 54, 141.8, 52, 142.2, 49],
  taiwan: [120.1, 23, 120.8, 21.9, 121.9, 24.5, 121.5, 25.3, 120.7, 24.5, NaN, NaN, 108.6, 19.2, 110, 18.4, 111, 19.6, 110.3, 20.1, 109, 19.9],
  philippinen: [120, 18.5, 122.2, 18.5, 122.3, 16.5, 122, 14, 124, 13, 123, 13.7, 121, 13.7, 120.6, 14.6, 119.8, 16, NaN, NaN, 122, 7, 124, 8, 125.5, 9.7, 126.5, 8, 126.2, 6.3, 125.3, 5.6, 124, 6.5,
    NaN, NaN, 122, 11.5, 124, 12.5, 125.5, 12.3, 125, 10, 123.2, 9.4, 122.3, 10.4],
  borneo: [109, 1.5, 109.5, -1, 110, -2.9, 114.5, -3.8, 116.2, -3.5, 116.5, -1, 117.8, 1, 118.5, 4.8, 119.2, 5.3, 117, 7, 116, 6.2, 115.4, 5, 113.9, 4.2, 111.5, 2.6, 110, 1.8],
  sumatra: [95.3, 5.6, 97.5, 5.2, 100.4, 2.2, 103.5, -.8, 104.6, -2.3, 106, -3.2, 105.8, -5.8, 104.5, -5.9, 102.3, -4, 100.4, -1, 98.7, 1.7, 97.5, 2.9, 95.5, 4.7],
  java: [105.2, -6.8, 106.5, -6, 108.5, -6.5, 111, -6.4, 112.7, -6.9, 114.5, -7.7, 114.4, -8.6, 111, -8.2, 108.5, -7.8, 106.4, -7.4, NaN, NaN, 124, -9.3, 127, -8.3, 125, -8.4, 123.5, -10.3,
    NaN, NaN, 116, -8.4, 119, -8.2, 122.8, -8.2, 122.5, -8.8, 119, -8.8, 116, -8.9],
  sulawesi: [119.4, -5.5, 120.4, -5.6, 120.8, -2.8, 122, -4.7, 122.8, -4.5, 121.5, -1.9, 123.3, -1, 120.5, -.9, 120.1, .6, 122, 1, 124.9, 1.6, 124.4, .4, 121, .3, 119.8, .2, 118.8, -2.5, 119.4, -3.5],
  neuguinea: [131, -1.4, 132.5, -.4, 135, -3.3, 138, -1.6, 141, -2.6, 145.7, -4.8, 147.5, -6.1, 148.3, -8.5, 150.7, -10.3, 147, -10.1, 144, -7.8, 142.5, -9.3, 141, -9.1, 138.8, -8.2, 137.8, -5.3,
    134.5, -4, 133, -4, 132, -2.9],
  australien: [114, -21.8, 113.4, -24.5, 114.6, -28.8, 115, -30.5, 115.7, -32.5, 115, -34.3, 118, -35, 121.5, -33.9, 124, -33, 127, -32.2, 131, -31.5, 134.2, -32.7, 135.6, -34.9, 137.5, -33,
    138, -35.6, 139.6, -37.2, 141, -38.1, 144, -38.6, 146.3, -39.1, 148, -37.8, 150, -37.5, 151.3, -33.8, 153, -31, 153.6, -28.2, 153, -25, 151, -23, 149, -20.5, 146.3, -18.8, 145.4, -16,
    145.3, -14.8, 143.5, -14, 142.5, -10.7, 141.7, -12.6, 141.5, -15, 140.8, -17.5, 139.5, -17.6, 137, -15.8, 135.6, -14.7, 136.9, -12.3, 136.6, -11.9, 132.6, -11.5, 130.8, -12.5, 129.5, -14.9,
    128, -14.8, 126.5, -14, 125, -15.5, 123.5, -16.5, 122.2, -18, 121, -19.5, 118.5, -20.3, 116.5, -20.7],
  tasmanien: [144.6, -40.7, 148.3, -40.9, 148.3, -42.2, 147.3, -43.3, 146, -43.6, 145.2, -42.2],
  neuseeland: [172.7, -34.4, 174.5, -36, 175.9, -37.5, 178.5, -37.7, 177.9, -39.2, 176.9, -39.6, 175.3, -41.6, 174.6, -41.3, 174.6, -39.8, 173.8, -39.2, 174.7, -38, 174.3, -36.5, NaN, NaN,
    172.7, -40.5, 174.3, -41.7, 173.2, -43, 172.8, -43.8, 171.2, -44.5, 170.6, -45.9, 169, -46.6, 166.5, -46, 167, -45, 168.4, -44, 170.8, -42.7, 171.5, -41.8],
  antarktis: [-180, -78, -160, -77.5, -150, -76, -130, -74.3, -110, -73.8, -100, -73.2, -90, -72.8, -80, -73.2, -75, -72, -70, -70, -66, -67, -61, -64.5, -57, -63.3, -59, -64.2, -62, -66.5,
    -61, -70, -60, -73, -58, -75.5, -50, -77.8, -40, -78, -35, -77.2, -28, -75.5, -20, -73.5, -10, -71, 0, -70.2, 10, -70, 20, -69.8, 30, -69.5, 40, -68.8, 50, -67, 60, -67.5, 70, -69.3,
    75, -69.5, 80, -67, 90, -66.5, 100, -66, 110, -66.2, 120, -66.6, 130, -66, 140, -66.6, 150, -68.5, 160, -70, 165, -72, 170, -74.5, 180, -78, 180, -90, -180, -90] };
let erdTex = null;
const erdTextur = () => { if (erdTex) return erdTex; const TW = 720, TH = 360, cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const k = cv.getContext('2d');
  const X = lo => (lo + 180) * 2, Y = la => (90 - la) * 2;
  const pfad = (a, off) => { let neu = true; for (let i = 0; i < a.length; i += 2) { if (isNaN(a[i])) { k.closePath(); neu = true; continue; } const x = X(a[i] + off), y = Y(a[i + 1]); if (neu) { k.moveTo(x, y); neu = false; } else k.lineTo(x, y); } k.closePath(); };
  const land = (liste = Object.keys(LAND)) => { k.beginPath(); for (const n of liste) for (const off of [0, -360, 360]) pfad(LAND[n], off); };
  const go = k.createLinearGradient(0, 0, 0, TH); go.addColorStop(0, '#1a4a78'); go.addColorStop(.25, '#123e6c'); go.addColorStop(.5, '#0d3a6e'); go.addColorStop(.75, '#113c69'); go.addColorStop(1, '#1c4772'); k.fillStyle = go; k.fillRect(0, 0, TW, TH);
  k.filter = 'blur(4px)'; land(); k.fillStyle = '#2a6a9a'; k.fill(); k.filter = 'none'; /* Schelfmeer heller */
  k.fillStyle = 'rgba(232,240,246,.9)'; k.filter = 'blur(3px)'; k.fillRect(0, 0, TW, Y(79)); k.filter = 'none'; /* Meereis der Arktis */
  const gl = k.createLinearGradient(0, 0, 0, TH); [[90, '#9c9a86'], [72, '#7a7a5c'], [62, '#30492b'], [50, '#3f6331'], [40, '#6f7a45'], [30, '#a89466'], [20, '#b49a68'], [12, '#5d7036'], [5, '#24491f'], [-5, '#234a1e'], [-14, '#4f6a30'], [-24, '#9a8a5a'], [-33, '#6b7a44'], [-45, '#5a6e3f'], [-60, '#7d8070'], [-90, '#e9eef2']]
    .forEach(([la, f]) => gl.addColorStop((90 - la) / 180, f)); k.save(); land(); k.clip(); k.fillStyle = gl; k.fillRect(0, 0, TW, TH);
  k.filter = 'blur(7px)'; const fl = (f, lo0, la0, lo1, la1) => { k.fillStyle = f; k.beginPath(); k.ellipse(X((lo0 + lo1) / 2), Y((la0 + la1) / 2), Math.abs(lo1 - lo0), Math.abs(la1 - la0), 0, 0, 7); k.fill(); };
  [[-12, 17, 34, 30], [38, 15, 57, 30], [56, 26, 72, 34], [78, 37, 112, 45], [119, -20, 142, -31], [15, -19, 25, -27], [-117, 28, -104, 36], [-71, -40, -66, -49]].forEach(q => fl('rgba(205,172,112,.85)', ...q)); /* Wüsten und Trockengebiete */
  [[-76, 4, -50, -12], [10, 4, 30, -5], [96, 5, 120, -6]].forEach(q => fl('rgba(22,66,26,.7)', ...q)); /* Regenwald */
  k.filter = 'none'; const r = L.zufall(42); for (let i = 0; i < 9000; i++) { k.fillStyle = r() < .5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,240,.06)'; k.fillRect(r() * TW, r() * TH, 2, 1.5); } k.restore();
  k.beginPath(); for (const off of [0, -360, 360]) { pfad(LAND.groenland, off); pfad(LAND.antarktis, off); } k.fillStyle = '#edf2f6'; k.fill(); /* Inlandeis */
  k.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 70; i++) { const yy = TH / 2 + (r() - .5) * TH * .7; k.beginPath(); k.ellipse(r() * TW, yy, 10 + r() * 30, 2 + r() * 4, 0, 0, 7); k.fill(); } /* zarte Wolkenschleier */
  erdTex = { d: k.getImageData(0, 0, TW, TH).data, TW, TH }; return erdTex; };
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// Erd-Rahmen aus Achse (pol) und Bezugsrichtung (ref): xE zeigt (bei rot = 0) zur Länge 0°
const rahmen = (pol, ref) => { const zE = norm(pol); let r = ref || [0, 0, 1]; if (Math.abs(punkt(r, zE)) > .97) r = [1, 0, 0]; const yE = norm(kreuz(zE, r)), xE = kreuz(yE, zE); return { zE, xE, yE }; };
const geoCache = new Map();
const erdGeo = (Rp, F, sn) => { const key = [Rp, ...F.zE, ...F.xE, ...sn].map(q => typeof q === 'number' ? q.toFixed(3) : q).join('|'); let g = geoCache.get(key); if (g) return g;
  const N = 2 * Rp, n = N * N, tj = new Int16Array(n), lon = new Float32Array(n), li = new Float32Array(n), rim = new Float32Array(n), al = new Float32Array(n);
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { const q = py * N + px, x = (px + .5 - Rp) / Rp, y = (Rp - py - .5) / Rp, r2 = x * x + y * y, rr = Math.sqrt(r2);
    const a = kl((1 - rr) * Rp + .5); al[q] = a; if (a <= 0) continue; const zz = Math.sqrt(Math.max(0, 1 - r2)), v = [x, y, zz];
    const la = Math.asin(kl(punkt(v, F.zE), -1, 1)) / RAD; tj[q] = Math.min(359, Math.max(0, Math.floor((90 - la) * 2)));
    lon[q] = Math.atan2(punkt(v, F.yE), punkt(v, F.xE)) / RAD; const ds = punkt(v, sn), tag = sm(-.07, .09, ds);
    li[q] = tag * (.22 + .9 * Math.pow(Math.max(0, ds), .75)) + (1 - tag) * .07; rim[q] = Math.pow(1 - zz, 2.4) * (.25 + .75 * tag); }
  g = { N, tj, lon, li, rim, al }; if (geoCache.size > 24) geoCache.delete(geoCache.keys().next().value); geoCache.set(key, g); return g; };
const bildCache = new Map();
const erdeMalen = (c, x, y, r, o = {}) => { const d = Math.abs(c.getTransform().a) || 1, Rp = Math.max(4, Math.min(260, Math.round(r * d))), F = rahmen(o.pol || [0, 1, 0], o.ref), sn = norm(o.sonne || [-1, 0, 0]);
  const g = erdGeo(Rp, F, sn), rot = o.rot || 0, key = [Rp, ...F.zE, ...F.xE, ...sn, Math.round(rot * 4)].map(q => q.toFixed ? q.toFixed(3) : q).join('|'); let b = bildCache.get(key);
  if (!b) { const T = erdTextur(), N = g.N; b = document.createElement('canvas'); b.width = N; b.height = N; const k = b.getContext('2d'), im = k.createImageData(N, N), o8 = im.data;
    for (let q = 0; q < N * N; q++) { const a = g.al[q]; if (a <= 0) continue; let lo = g.lon[q] - rot; lo = ((lo + 180) % 360 + 360) % 360; const t = (g.tj[q] * T.TW + Math.min(T.TW - 1, Math.floor(lo * 2))) * 4, l = g.li[q], ri = g.rim[q];
      o8[q * 4] = T.d[t] * l + ri * 70 + 3; o8[q * 4 + 1] = T.d[t + 1] * l + ri * 130 + 6; o8[q * 4 + 2] = T.d[t + 2] * l + ri * 235 + 14; o8[q * 4 + 3] = a * 255; }
    k.putImageData(im, 0, 0); if (bildCache.size > 30) bildCache.delete(bildCache.keys().next().value); bildCache.set(key, b); }
  c.save(); const ag = c.createRadialGradient(x, y, r * .96, x, y, r * 1.12); ag.addColorStop(0, 'rgba(120,180,255,.35)'); ag.addColorStop(1, 'rgba(120,180,255,0)'); c.fillStyle = ag; c.beginPath(); c.arc(x, y, r * 1.12, 0, 7); c.fill();
  c.drawImage(b, x - r, y - r, 2 * r, 2 * r); c.restore(); return Object.assign(F, { x, y, r, rot }); };
// Punkt der Erdoberfläche (Breite, Länge) → Bildschirm; z > 0 = sichtbar
const erdPunkt = (F, la, lo) => { const a = la * RAD, b = (lo + F.rot) * RAD, p = [0, 1, 2].map(i => Math.sin(a) * F.zE[i] + Math.cos(a) * (Math.cos(b) * F.xE[i] + Math.sin(b) * F.yE[i])); return { x: F.x + F.r * p[0], y: F.y - F.r * p[1], z: p[2] }; };
// Breitenkreis auf der Kugel (sichtbarer Teil durchgezogen)
const breitenkreis = (c, F, la, farbe, lw = 1.4, strich) => { c.save(); c.strokeStyle = farbe; c.lineWidth = lw; if (strich) c.setLineDash(strich); c.beginPath(); let an = false;
  for (let i = 0; i <= 180; i++) { const p = erdPunkt(F, la, i * 2 - F.rot); if (p.z > 0) { if (!an) { c.moveTo(p.x, p.y); an = true; } else c.lineTo(p.x, p.y); } else an = false; } c.stroke(); c.restore(); };
L.astroErde = erdeMalen; L.astroErde.punkt = erdPunkt; L.astroErde.breitenkreis = breitenkreis;

// ---------- Quiz ----------
const QUIZ = [
  ['Am 3. Januar ist die Erde der Sonne am nächsten. Welche Jahreszeit ist dann in Niedersachsen?', ['Winter', 'Sommer', 'Frühling'], 'Richtig: Trotz der kleinsten Entfernung ist bei uns Winter. Der Abstand kann die Jahreszeiten nicht erklären.'],
  ['Wie hoch steht die Sonne am 21. Juni mittags in Niedersachsen (52° N)?', ['etwa 61°', 'etwa 38°', 'etwa 15°'], '90° − 52° + 23,4° ≈ 61°. Am 21. Dezember sind es nur 90° − 52° − 23,4° ≈ 15°.'],
  ['Warum ist es bei uns im Sommer wärmer als im Winter?', ['Die Sonne steht höher und scheint länger.', 'Die Erde ist der Sonne näher.', 'Die Sonne strahlt im Sommer stärker.'], 'Steile Strahlen bündeln die Energie auf eine kleine Fläche, und der Tag dauert länger.'],
  ['Die Taschenlampe leuchtet flacher auf das Papier. Was beobachtest du?', ['Der Lichtfleck wird größer und dunkler.', 'Der Lichtfleck wird kleiner und heller.', 'Der Lichtfleck bleibt gleich.'], 'Dieselbe Lichtmenge verteilt sich auf eine größere Fläche – jedes Kästchen bekommt weniger Licht.'],
  ['Wo herrscht am 21. Juni Polarnacht?', ['südlich des südlichen Polarkreises', 'nördlich des nördlichen Polarkreises', 'am Äquator'], 'Im Juni ist die Südhalbkugel von der Sonne weggeneigt. Rund um den Südpol geht die Sonne gar nicht auf.'],
  ['Wenn in Hannover Sommer ist, ist in Kapstadt (Südafrika) …', ['Winter.', 'auch Sommer.', 'Frühling.'], 'Auf der Südhalbkugel sind die Jahreszeiten vertauscht.'],
  ['Wohin zeigt die Erdachse im Lauf eines Jahres?', ['Immer in dieselbe Richtung im Weltall (zum Polarstern).', 'Immer zur Sonne.', 'Sie kippt jeden Monat hin und her.'], 'Die Achse bleibt gleich ausgerichtet. Deshalb ist im Juni der Nordpol zur Sonne geneigt, im Dezember von ihr weg.'],
  ['Wie lang ist der Tag am 21. Dezember in Niedersachsen ungefähr?', ['knapp 8 Stunden', '12 Stunden', 'gut 16 Stunden'], 'Am kürzesten Tag scheint die Sonne nur etwa 7 h 45 min, am längsten Tag etwa 16 h 40 min.']];

L.versuch({ id: 'jahreszeiten', fach: 'physik', bereich: 'Erde & Weltall', icon: '🌍', titel: 'Jahreszeiten: Warum ist es im Sommer warm?', jg: '5–8',
  stichworte: 'Jahreszeiten Sommer Winter Frühling Herbst Erdbahn Erdachse Neigung 23,4 Grad Schiefe der Ekliptik Polarstern Sonnenstand Sonnenhöhe Mittagshöhe Einfallswinkel Einstrahlungswinkel Taschenlampe Lichtfleck Beleuchtungsstärke Lux Tageslänge Sonnenaufgang Sonnenuntergang Sonnenbahn Tagbogen Schatten Sommeranfang Winteranfang Sonnenwende Tagundnachtgleiche Äquinoktium Perihel Aphel Sonnenferne Sonnennähe Entfernung Sonne Fehlvorstellung Polartag Polarnacht Mitternachtssonne Polarkreis Wendekreis Äquator Südhalbkugel Nordhalbkugel Niedersachsen Hannover Kapstadt Tromsø Erdkunde Astronomie',
  kurz: 'Die Erde läuft mit schräger Achse um die Sonne. Sonnenhöhe mittags und Tageslänge in Niedersachsen im Jahreslauf ablesen, mit dem Taschenlampenversuch den Einstrahlungswinkel untersuchen, mit Daten prüfen, ob die Sonne im Sommer näher ist, und Polartag, Polarnacht und die Südhalbkugel erkunden.',
  start(v) {
    const C = v.canvas(); const c = C.ctx;
    let ansicht = 'bahn', n = SCHLUESSEL[1][0], laeuft = false, zeit = 0, rotE = 0, uhrzeit = 12, alpha = 61, polN = SCHLUESSEL[1][0], polLat = PHI, polLauf = true;
    let messungen = [], qNr = 0, qPunkte = 0, qAntw = null, qOrd = [], qMisch = [];
    const gesehen = new Set(), datGesehen = new Set(), winkelGesehen = new Set(), polGesehen = new Set();
    let knoepfe = [], erdeAkt = null;
    const quizNeu = () => { const r = L.zufall(Math.floor(Math.random() * 1e6)); qOrd = QUIZ.map((q, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); qMisch = QUIZ.map(q => q[1].map((t, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1])); qNr = 0; qPunkte = 0; qAntw = null; };
    quizNeu();
    // Datenkarte: Zeilen „Größe … Wert“, Höhe wird vorher berechnet; o.fuss = Hinweis darunter
    const datenKarte = (x, y, w, titel, zeilen, k, o = {}) => { const zh = (o.zh || 23) * k; c.font = M.schrift('titel', k); const tl = M.zeilen(c, titel, w - 30 * k).length; let fussH = 0;
      if (o.fuss) { c.font = M.schrift('hinweis', k); fussH = M.zeilen(c, o.fuss, w - 30 * k).length * 17 * k + 4 * k; }
      const hh = 27 * k + 22 * k * tl + 4 * k + (zeilen.length - 1) * zh + 16 * k + fussH;
      const K = M.karte(c, x, y, w, hh, Object.assign({ titel, k }, o.karte || {})); let yy = K.iy + 4 * k;
      zeilen.forEach(([a, b, f]) => { M.text(c, a, K.ix, yy, { stufe: 'erklaerung', k }); if (b != null) M.text(c, b, K.ix + K.ib, yy, { stufe: 'status', al: 'right', farbe: f, k }); yy += zh; });
      if (o.fuss) { c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; M.umbruch(c, o.fuss, K.ix, yy, K.ib, 17 * k); }
      return K; };
    const ORANGE = () => M.hd('#c2410c', '#fb923c');
    const lay =(W, H, k) => { const y0 = 64 * k, breit = W > 900; return breit ? { breit, y0, lw: Math.round(W * .62), rx: Math.round(W * .62) + 26, rw: W - Math.round(W * .62) - 40 } : { breit, y0, lw: W - 28, rx: 14, rw: W - 28 }; };

    // ===== Ansicht 1: Erdbahn =====
    const ELEV = 33 * RAD, Rv = [0, 1, 0], Uv = [-Math.sin(ELEV), 0, Math.cos(ELEV)], Cv = [Math.cos(ELEV), 0, Math.sin(ELEV)];
    const ACHSE = [0, Math.sin(EPS * RAD), Math.cos(EPS * RAD)], POL = [punkt(ACHSE, Rv), punkt(ACHSE, Uv), punkt(ACHSE, Cv)];
    const bahnR = lamE => (1 - .0167 * .0167) / (1 + .0167 * Math.cos((lamE - 102.94) * RAD));
    const zeichneBahn = (W, H, k) => { const A = lay(W, H, k), bx = 14, by = A.y0, bw = A.lw, bh = A.breit ? H - by - 14 : (H - by) * .62;
      M.bildfeld(c, bx, by, bw, bh, () => { weltall(c, bx, by, bw, bh, 11);
        const cx = bx + bw / 2, cy = by + bh * .5, Ro = Math.min(bw * .36, (bh / 2 - 60 * k) / (Math.sin(ELEV) + .3)), re = Math.max(16, Ro * .17);
        const P = v3 => ({ x: cx + Ro * punkt(v3, Rv), y: cy - Ro * punkt(v3, Uv), d: punkt(v3, Cv) });
        const lagE = lamE => { const r = bahnR(lamE), a = lamE * RAD; return [r * Math.cos(a), r * Math.sin(a), 0]; };
        // Bahnebene (Ekliptik) als zarte Scheibe und Bahn
        c.save(); c.beginPath(); for (let i = 0; i <= 120; i++) { const p = P(lagE(i * 3)); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } c.closePath(); c.fillStyle = 'rgba(96,165,250,.07)'; c.fill(); c.strokeStyle = 'rgba(147,197,253,.55)'; c.lineWidth = 1.6; c.stroke(); c.restore();
        // Monatsmarken
        for (let m = 0; m < 12; m++) { if (Math.abs(((TV[m] + 15 - n) % 365 + 365 + 182) % 365 - 182) < 31) continue; const s = sonne(TV[m] + 15), p = P(lagE(s.lam + 180)), q = P(lagE(s.lam + 180).map(x => x * 1.1)); c.strokeStyle = 'rgba(147,197,253,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + (q.x - p.x) * .5, p.y + (q.y - p.y) * .5); c.stroke();
          M.text(c, MK[m], q.x + (q.x - p.x) * .6, q.y + (q.y - p.y) * .6 + 4 * k, { stufe: 'achse', al: 'center', farbe: '#a9bbd3', k }); }
        const s0 = sonne(n), lamE = s0.lam + 180, E = lagE(lamE), pe = P(E);
        const objekte = [{ d: 0, f: () => { M.sonne(c, cx, cy, Ro * .1); M.text(c, 'Sonne', cx, cy + Ro * .1 + 22 * k, { stufe: 'leicht', al: 'center', farbe: '#fde68a', k }); } }];
        SCHLUESSEL.forEach(([nn, t]) => { const s = sonne(nn), Eg = lagE(s.lam + 180), p = P(Eg); if (Math.abs(nn - n) < 6) return;
          objekte.push({ d: p.d, f: () => { const sn = norm([-punkt(Eg, Rv), -punkt(Eg, Uv), -punkt(Eg, Cv)]); c.globalAlpha = .7; const F = erdeMalen(c, p.x, p.y, re * .55, { pol: POL, sonne: sn, rot: 0, ref: sn }); c.globalAlpha = 1;
            achse(F, re * .55, k, false); M.text(c, t, p.x, p.y + re * .55 + 22 * k, { stufe: 'leicht', al: 'center', farbe: '#cbd5e1', k }); } }); });
        objekte.push({ d: pe.d, f: () => { const sn = norm([-punkt(E, Rv), -punkt(E, Uv), -punkt(E, Cv)]);
          // Lichtbündel von der Sonne
          { const dx = pe.x - cx, dy = pe.y - cy, l = Math.hypot(dx, dy) || 1, qx = -dy / l, qy = dx / l, r0 = Ro * .1; c.save(); const g = c.createLinearGradient(cx, cy, pe.x, pe.y); g.addColorStop(0, 'rgba(253,230,138,.0)'); g.addColorStop(1, 'rgba(253,230,138,.16)'); c.fillStyle = g;
            c.beginPath(); c.moveTo(cx + qx * r0, cy + qy * r0); c.lineTo(pe.x + qx * re, pe.y + qy * re); c.lineTo(pe.x - qx * re, pe.y - qy * re); c.lineTo(cx - qx * r0, cy - qy * r0); c.closePath(); c.fill(); c.restore(); }
          const F = erdeMalen(c, pe.x, pe.y, re, { pol: POL, sonne: sn, rot: rotE, ref: sn }); erdeAkt = F;
          breitenkreis(c, F, 0, 'rgba(255,255,255,.55)', 1.2); breitenkreis(c, F, EPS, 'rgba(255,255,255,.35)', 1, [4, 3]); breitenkreis(c, F, -EPS, 'rgba(255,255,255,.35)', 1, [4, 3]);
          breitenkreis(c, F, 90 - EPS, 'rgba(186,230,253,.6)', 1, [4, 3]); breitenkreis(c, F, EPS - 90, 'rgba(186,230,253,.6)', 1, [4, 3]); breitenkreis(c, F, PHI, '#fb923c', 2.2);
          achse(F, re, k, true); } });
        objekte.sort((a, b) => a.d - b.d).forEach(o => o.f());
        // Beschriftung an der aktuellen Erde
        if (erdeAkt) { const F = erdeAkt;
          // Senkrechte auf der Bahnebene und Winkel 23,4° zur Erdachse
          const vx = punkt([0, 0, 1], Rv), vy = punkt([0, 0, 1], Uv), vl = Math.hypot(vx, vy); c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(226,232,240,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(F.x + vx / vl * re, F.y - vy / vl * re); c.lineTo(F.x + vx / vl * re * 1.75, F.y - vy / vl * re * 1.75); c.stroke(); c.setLineDash([]);
          const a0 = Math.atan2(-vy, vx), a1 = Math.atan2(-POL[1], POL[0]); c.strokeStyle = '#fde68a'; c.lineWidth = 1.8; c.beginPath(); c.arc(F.x, F.y, re * 1.42, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); c.restore();
          const am = Math.min(a0, a1) - .3; M.text(c, '23,4°', F.x + Math.cos(am) * re * 1.5, F.y + Math.sin(am) * re * 1.5, { stufe: 'leicht', al: 'right', farbe: '#fde68a', k });
          const pN = { x: F.x + re * 1.5 * POL[0], y: F.y - re * 1.5 * POL[1] }; const rechts = F.x > bx + bw * .6; M.text(c, 'Erdachse, zeigt zum Polarstern', pN.x + (rechts ? -30 : 24) * k, pN.y + (rechts ? -14 : 4) * k, { stufe: 'hinweis', al: rechts ? 'right' : 'left', farbe: '#cbd5e1', k }); }
        // Legende der Linien auf der Erdkugel
        { let ly = by + bh - 96 * k; const lx = bx + 16 * k; [['#fb923c', '52° N (Niedersachsen)', null, 2.4], ['rgba(255,255,255,.75)', 'Äquator', null, 1.4], ['rgba(255,255,255,.6)', 'Wendekreise (23,4° N und S)', [4, 3], 1.2], ['rgba(186,230,253,.8)', 'Polarkreise (66,6° N und S)', [4, 3], 1.2]].forEach(([f, t, st, lw]) => {
          c.save(); c.strokeStyle = f; c.lineWidth = lw; if (st) c.setLineDash(st); c.beginPath(); c.moveTo(lx, ly - 4 * k); c.lineTo(lx + 26 * k, ly - 4 * k); c.stroke(); c.restore(); M.text(c, t, lx + 34 * k, ly, { stufe: 'hinweis', farbe: '#dbe4ef', k }); ly += 19 * k; }); }
        M.text(c, 'nicht maßstäblich: Die Erde wäre bei diesem Bahnradius kleiner als ein Staubkorn. Die Bahn ist fast ein Kreis.', bx + 16 * k, by + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k });
      }, { titel: 'Erdbahn, schräg von oben gesehen', k });
      // Datenkarte
      const s0 = sonne(n), hM = mittag(PHI, s0.dekl), tl = tagLaenge(PHI, s0.dekl), kx = A.breit ? A.rx : 14, ky = A.breit ? A.y0 : by + bh + 12, kw = A.breit ? A.rw : W - 28;
      const K = datenKarte(kx, ky, kw, datumText(n) + ' 2027', [['Abstand Erde – Sonne', z(s0.R * 149.6, 1) + ' Mio. km'], ['Sonnenhöhe mittags (52° N)', z(hM, 1) + '°', ORANGE()], ['Tageslänge (52° N)', hm(tl)], ['Nordhalbkugel', jahreszeit(n, false)], ['Südhalbkugel', jahreszeit(n, true)]], k);
      const yy = K.y + K.h + 6 * k;
      // kleine Skizze: Sonnenstrahlen mittags auf den Boden
      const sh = Math.min(150 * k, H - yy - 40 * k); if (sh > 70 * k && A.breit) { const K2 = M.karte(c, kx, yy + 6 * k, kw, sh + 44 * k, { titel: 'Mittags in Niedersachsen', streifen: false, k }), gx0 = K2.ix, gx1 = K2.ix + K2.ib, gyb = K2.y + K2.h - 18 * k;
        c.fillStyle = M.hd('#6aa84f', '#2f5a2c'); c.fillRect(gx0, gyb, gx1 - gx0, 8 * k); c.strokeStyle = M.farbe('text'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx0, gyb); c.lineTo(gx1, gyb); c.stroke();
        const a = hM * RAD, L0 = Math.min(K2.ib * .7, (sh - 4 * k) / Math.max(.2, Math.sin(a))), fx = gx0 + K2.ib * .5, gelb = M.hd('#d97706', '#fbbf24');
        c.save(); c.beginPath(); c.rect(K2.x + 2, K2.y + 34 * k, K2.w - 4, K2.h - 36 * k); c.clip(); for (let i = 0; i <= 4; i++) { const ox = i * 18 * k / Math.sin(a); L.pfeil(c, fx + ox - L0 * Math.cos(a), gyb - L0 * Math.sin(a), fx + ox, gyb - 2, gelb, 2, 9); } c.restore();
        c.strokeStyle = gelb; c.lineWidth = 1.5; c.beginPath(); c.arc(fx, gyb, 40 * k, PI, PI + a); c.stroke(); M.text(c, z(hM, 0) + '°', fx + 48 * k * Math.cos(PI + a / 2), gyb + 48 * k * Math.sin(PI + a / 2) + 5 * k, { stufe: 'status', al: 'right', farbe: M.hd('#b45309', '#fbbf24'), k }); }
    };
    const achse = (F, r, k, gross) => { const a = 1.5, ix = F.x, iy = F.y, dx = POL[0] * r, dy = -POL[1] * r; c.save(); c.lineCap = 'round';
      c.strokeStyle = gross ? '#f1f5f9' : 'rgba(241,245,249,.7)'; c.lineWidth = gross ? 2.2 : 1.4; c.beginPath(); c.moveTo(ix + dx, iy + dy); c.lineTo(ix + dx * a, iy + dy * a); c.stroke();
      c.globalAlpha = .55; c.beginPath(); c.moveTo(ix - dx, iy - dy); c.lineTo(ix - dx * a, iy - dy * a); c.stroke(); c.restore();
      if (gross) M.text(c, 'N', ix + dx * a + 6 * k, iy + dy * a, { stufe: 'leicht', farbe: '#f1f5f9', k }); };

    // ===== Ansicht 2: Sonnenstand in Niedersachsen =====
    const zeichneSonne = (W, H, k) => { const s0 = sonne(n), d = s0.dekl, st = stand(PHI, d, uhrzeit), zt = st.alt > 2 ? 'tag' : st.alt > -7 ? 'daemmerung' : 'nacht';
      const gy = M.landschaft(c, W, H, { horizont: .7, boden: 'wiese', zeit: zt }), A = lay(W, H, k), x0 = 40 * k, x1 = A.breit ? A.lw - 10 * k : W - 40 * k, top = A.y0 + 30 * k;
      const AX = az => x0 + (az - 45) / 270 * (x1 - x0), sy = (gy - top) / 66, AY = alt => gy - alt * sy;
      // Richtungen am Horizont
      const richtungen = () => [[45, 'NO'], [90, 'O'], [135, 'SO'], [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW']].forEach(([a, t]) => { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(AX(a), gy); c.lineTo(AX(a), gy + 8 * k); c.stroke(); M.schild(c, t === 'S' ? 'Süden' : t, AX(a), gy + 22 * k, { al: 'center', k, aktiv: t === 'S' }); });
      // Höhenskala
      for (let a = 10; a <= 60; a += 10) { const y = AY(a); c.strokeStyle = M.dunkel ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.12)'; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.setLineDash([]); M.text(c, a + '°', x0 - 6 * k, y + 4 * k, { stufe: 'achse', al: 'right', farbe: M.hd('#1e293b', '#e2e8f0'), halo: true, k }); }
      const bogen = (dd, farbe, lw, strich) => { c.save(); c.strokeStyle = farbe; c.lineWidth = lw; if (strich) c.setLineDash(strich); c.beginPath(); let an = false; for (let t = 0; t <= 24; t += .1) { const p = stand(PHI, dd, t); if (p.alt > -.5 && p.az > 40 && p.az < 320) { const X = AX(p.az), Y = AY(p.alt); an ? c.lineTo(X, Y) : c.moveTo(X, Y); an = true; } else an = false; } c.stroke(); c.restore(); };
      SCHLUESSEL.slice(0, 2).concat([SCHLUESSEL[3]]).forEach(([nn, t]) => { const dd = sonne(nn).dekl; bogen(dd, 'rgba(254,243,199,.55)', 1.5, [6, 5]); const p = stand(PHI, dd, 12); M.text(c, t, AX(180) + 8 * k, AY(p.alt) - 8 * k, { stufe: 'leicht', farbe: M.hd('#1e293b', '#fef3c7'), halo: true, k }); });
      bogen(d, '#fbbf24', 3); const hM = mittag(PHI, d), tl = tagLaenge(PHI, d);
      // Mittagshöhe als Winkel
      c.save(); c.strokeStyle = '#fbbf24'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(AX(180), gy); c.lineTo(AX(180), AY(hM)); c.stroke(); c.restore();
      M.schild(c, 'mittags ' + z(hM, 1) + '°', AX(180) - 10 * k, AY(hM) - 26 * k, { al: 'right', k, farbe: '#fbbf24' });
      if (st.alt > -1 && st.az > 40 && st.az < 320) M.sonne(c, AX(st.az), AY(Math.max(st.alt, -.3)), 16 * k);
      // Person mit Schatten (Blick nach Süden, Schatten fällt nach Norden, also zum Betrachter)
      const fx = AX(200), fy = gy + (H - gy) * .64, fs = Math.min(9 * k, (fy - gy) / 7.5);
      if (st.alt > 0) { const lang = Math.min(12, 1.65 / Math.tan(st.alt * RAD)), azr = (st.az - 180) * RAD, sx = -Math.sin(azr) * lang * fs * 10 * .6, syy = Math.cos(azr) * lang * fs * 10 * .22;
        { const L0 = Math.hypot(sx, syy) || 1, ux = sx / L0, uy = syy / L0, qx = -uy, qy = ux * .45 + (ux >= 0 ? .0 : 0), Q = (t, b) => [fx + sx * t + qx * b * fs, fy + syy * t + qy * b * fs];
          const um = [[0, -1.3], [.42, -1.1], [.5, -1.8], [.76, -2.2], [.84, -.8], [.86, .8], [.76, 2.2], [.5, 1.8], [.42, 1.1], [0, 1.3]].map(([t, b]) => Q(t, b)); /* Umriss eines Menschen als Schatten auf dem Boden */
          c.save(); c.fillStyle = 'rgba(6,14,6,.62)'; c.beginPath(); um.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); const kp = Q(.93, 0); c.beginPath(); c.ellipse(kp[0], kp[1], Math.max(fs, Math.abs(sx) * .055), Math.max(fs * .5, Math.abs(syy) * .07 + fs * .35), Math.atan2(uy, ux), 0, 7); c.fill(); c.restore(); }
        M.text(c, 'Schatten ' + z(lang, 1) + ' m', L.clamp(fx + sx + (sx < 0 ? -14 : 14) * k, 150 * k, W - 150 * k), Math.min(H - 14 * k, fy + syy + 18 * k), { stufe: 'leicht', al: sx < 0 ? 'right' : 'left', farbe: M.hd('#0f172a', '#fff'), halo: true, k }); }
      M.figur(c, fx, fy, fs, { blick: -1, haare: 'zopf', haarFarbe: 'dunkelbraun', haut: 'hell', kleidung: 'hoodie', farbe: '#2f6f8f', hose: '#2c3a52', licht: st.alt > 0 ? 1 : .5 });
      richtungen();
      // Karte rechts
      if (A.breit) { const auf = 12 - tl / 2, unt = 12 + tl / 2, azA = stand(PHI, d, auf + .01).az;
        const K = datenKarte(A.rx, A.y0, A.rw, datumText(n) + ' in Niedersachsen (52° N)', [['Sonnenhöhe mittags', z(hM, 1) + '°', ORANGE()], ['Tageslänge', hm(tl)], ['Sonnenaufgang', uhr(auf) + ' Uhr'], ['Sonnenuntergang', uhr(unt) + ' Uhr'],
          ['Sonne geht auf im', azA < 80 ? 'Nordosten' : azA > 100 ? 'Südosten' : 'Osten'], ['Jetzt (' + uhr(uhrzeit) + ' Uhr)', st.alt > 0 ? 'Sonne ' + z(st.alt, 0) + '° hoch' : 'Sonne unter dem Horizont']], k,
          { karte: { ueberBild: true }, fuss: 'Uhrzeiten als Sonnenzeit: 12 Uhr = Sonne genau im Süden. In Hannover zeigt die Uhr dann etwa 12:20 Uhr (MEZ) bzw. 13:20 Uhr (Sommerzeit).' });
        // Jahreskurven
        const gh = Math.min(330 * k, H - (K.y + K.h) - 26 * k); if (gh > 180 * k) jahresKurven(A.rx, K.y + K.h + 12 * k, A.rw, gh, k); }
      M.status(c, 'Blick nach Süden · ' + datumText(n) + ' · ' + uhr(uhrzeit) + ' Uhr (Sonnenzeit)', 'Gestrichelt: Sonnenbahnen am 21. Juni, 20. März (= 23. September) und 21. Dezember. Ziehe den Regler „Uhrzeit“.', { k }); };
    const jahresKurven = (x, y, w, hh, k) => { const K = M.karte(c, x, y, w, hh, { titel: 'Im Lauf des Jahres (52° N)', streifen: false, ueberBild: true, k }), gx0 = K.ix + 34 * k, gx1 = K.ix + K.ib - 30 * k, gy0 = K.iy + 4 * k, gy1 = y + hh - 30 * k;
      const X = nn => gx0 + (nn - 1) / 364 * (gx1 - gx0), Yh = a => gy1 - a / 70 * (gy1 - gy0), Yt = t => gy1 - t / 24 * (gy1 - gy0);
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; for (let a = 0; a <= 70; a += 10) { const yy = Yh(a); c.beginPath(); c.moveTo(gx0, yy); c.lineTo(gx1, yy); c.stroke(); if (a % 20 === 0) M.text(c, a + '°', gx0 - 5 * k, yy + 4 * k, { stufe: 'achse', al: 'right', farbe: '#fb923c', k }); }
      [0, 6, 12, 18, 24].forEach(t => M.text(c, t + ' h', gx1 + 5 * k, Yt(t) + 4 * k, { stufe: 'achse', farbe: M.hd('#2563eb', '#60a5fa'), k }));
      for (let m = 0; m < 12; m += 1) M.text(c, MK[m].slice(0, 1), X(TV[m] + 15), gy1 + 16 * k, { stufe: 'achse', al: 'center', k });
      const linie = (f, farbe) => { c.strokeStyle = farbe; c.lineWidth = 2.5; c.beginPath(); for (let nn = 1; nn <= 365; nn += 2) { const yy = f(nn); nn === 1 ? c.moveTo(X(nn), yy) : c.lineTo(X(nn), yy); } c.stroke(); };
      linie(nn => Yh(mittag(PHI, sonne(nn).dekl)), '#fb923c'); linie(nn => Yt(tagLaenge(PHI, sonne(nn).dekl)), M.hd('#2563eb', '#60a5fa'));
      c.strokeStyle = M.farbe('text'); c.setLineDash([4, 3]); c.beginPath(); c.moveTo(X(n), gy0); c.lineTo(X(n), gy1); c.stroke(); c.setLineDash([]);
      M.text(c, '— Mittagshöhe', gx0, gy0 - 4 * k + 0, { stufe: 'achse', farbe: '#fb923c', k }); M.text(c, '— Tageslänge', gx0 + 120 * k, gy0 - 4 * k, { stufe: 'achse', farbe: M.hd('#2563eb', '#60a5fa'), k }); };

    // ===== Ansicht 3: Taschenlampenversuch =====
    const E0 = 1800; /* Beleuchtungsstärke senkrecht, Richtwert für eine LED-Taschenlampe mit Linse in 30 cm Abstand */
    const BUENDEL = 4; /* Bündeldurchmesser in cm */
    const flaeche = a => PI * (BUENDEL / 2) * (BUENDEL / 2) / Math.sin(a * RAD);
    const kaestchen = a => { const ha = BUENDEL / 2 / Math.sin(a * RAD), hb = BUENDEL / 2; let nn = 0; for (let i = -30; i < 30; i++) for (let j = -6; j < 6; j++) { const x = i + .5, y = j + .5; if (x * x / (ha * ha) + y * y / (hb * hb) <= 1) nn++; } return nn; };
    const zeichneLampe = (W, H, k) => { const ty = M.labor(c, W, H, .8, { raum: true }), A = lay(W, H, k), sw = A.breit ? A.lw : W, sx = sw * .6, s = Math.min(sx / 40, (ty - A.y0 - 40 * k) / 34);
      const a = alpha * RAD, ca = Math.cos(a), sa = Math.sin(a), pd = Math.max(8, 1.1 * s), pw = 30 * s, px0 = sx - pw / 2 - 2 * s, sy = ty - pd / 2;
      // Karopapier flach auf dem Tisch (leicht von oben gesehen)
      M.schatten(c, sx, ty + 1, pw * 1.05, 4, .22);
      c.fillStyle = '#f5f7f9'; c.beginPath(); c.moveTo(px0 + pd * .8, ty - pd); c.lineTo(px0 + pw + pd * .8, ty - pd); c.lineTo(px0 + pw, ty); c.lineTo(px0, ty); c.closePath(); c.fill();
      c.save(); c.clip(); c.strokeStyle = 'rgba(60,110,190,.35)'; c.lineWidth = .7; for (let i = 0; i <= 31; i++) { const x = px0 + i * s; c.beginPath(); c.moveTo(x + pd * .8, ty - pd); c.lineTo(x, ty); c.stroke(); } c.beginPath(); c.moveTo(px0 + pd * .4, ty - pd / 2); c.lineTo(px0 + pw + pd * .4, ty - pd / 2); c.stroke(); c.restore();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(px0, ty, pw, 1.2);
      // Lichtbündel (Bündel 4 cm, fast parallel) und Lichtfleck
      const D = 20, lx = sx - ca * D * s, ly = sy - sa * D * s, b2 = BUENDEL / 2 * s, la = b2 / sa, nx = sa, ny = -ca;
      c.save(); const bg = c.createLinearGradient(lx, ly, sx, sy); bg.addColorStop(0, 'rgba(255,247,210,.30)'); bg.addColorStop(1, 'rgba(255,247,210,.16)'); c.fillStyle = bg; c.beginPath();
      c.moveTo(lx + nx * b2, ly + ny * b2); c.lineTo(lx - nx * b2, ly - ny * b2); c.lineTo(sx - la, sy); c.lineTo(sx + la, sy); c.closePath(); c.fill(); c.restore();
      c.save(); c.translate(sx, sy); c.scale(1, pd / 2 / b2); const hel = sa, g = c.createRadialGradient(0, 0, 1, 0, 0, la); g.addColorStop(0, `rgba(255,236,150,${(.45 + .5 * hel).toFixed(2)})`); g.addColorStop(.8, `rgba(255,226,120,${(.35 + .45 * hel).toFixed(2)})`); g.addColorStop(1, 'rgba(255,226,120,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, la * 1.05, b2 * 1.05, 0, 0, 7); c.fill(); c.restore();
      // Stativ mit Arm und Taschenlampe (Länge 16 cm)
      const mxL = lx - ca * 8 * s, myL = ly - sa * 8 * s, rx = Math.min(mxL - 6 * s, sx - pw / 2 - 4 * s), rTop = Math.min(myL - 4 * s, ty - 10 * s);
      L.pg.stativ(c, rx, ty, ty - rTop, { s: s / 10, arm: { bis: mxL, y: myL } });
      taschenlampe(lx, ly, a, s); c.save(); c.translate(mxL, myL); c.rotate(a); c.fillStyle = L.pg.verlauf(c, 0, -1.7 * s, 0, 1.7 * s, ['#5b6470', '#c3cad2', '#3a424d', '#20262e']); L.rr(c, -1.1 * s, -1.6 * s, 2.2 * s, 3.2 * s, .4 * s); c.fill(); c.restore(); /* Schelle um den Lampenkörper */
      // Winkel zwischen Lichtstrahl und Tischfläche
      c.save(); c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 7 * s, PI, PI + a); c.stroke(); c.restore();
      M.schild(c, alpha + '°', sx + 8 * s * Math.cos(PI + a / 2), sy + 8 * s * Math.sin(PI + a / 2) - 6 * k, { al: 'right', k, farbe: '#fbbf24' });
      luxmeter(sx + pw / 2 + 3 * s, ty, s, Math.round(E0 * sa / 10) * 10, sx + la * .15, sy);
      if (A.breit) draufsicht(A.rx, A.y0, A.rw, k);
      M.status(c, 'Taschenlampe ' + alpha + '° zur Tischfläche · beleuchtete Fläche ≈ ' + z(flaeche(alpha), 0) + ' cm²', 'Stelle den Winkel ein und notiere die Messwerte (Knopf „Messwert notieren“).', { k }); };
    // Taschenlampe (LED, Aluminium dunkel eloxiert), Achse entlang +x, Lichtaustritt bei x = 0; s = Pixel pro cm
    const taschenlampe = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); const V = (r, st) => L.pg.verlauf(c, 0, -r, 0, r, st), ALU = ['#6b7480', '#c9d0d8', '#59626e', '#2a3038', '#15191e'];
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
      c.fillStyle = V(1.3 * s, ALU); L.rr(c, -15.2 * s, -1.3 * s, 9 * s, 2.6 * s, .3 * s); c.fill(); c.restore(); /* Rohr */
      c.fillStyle = V(1.4 * s, ['#4b535e', '#9aa3ad', '#3d444e', '#1c2026', '#0d1013']); L.rr(c, -13.6 * s, -1.4 * s, 5.2 * s, 2.8 * s, .3 * s); c.fill(); /* Rändelgriff */
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = Math.max(.6, .08 * s); for (let i = 0; i < 20; i++) { const xx = -13.4 * s + i * .26 * s; c.beginPath(); c.moveTo(xx, -1.4 * s); c.lineTo(xx + .18 * s, 1.4 * s); c.stroke(); }
      c.fillStyle = V(1.25 * s, ['#3a3f46', '#5b636d', '#1f2429', '#0b0d10']); L.rr(c, -16.2 * s, -1.25 * s, 1.2 * s, 2.5 * s, .35 * s); c.fill(); /* Endkappe mit Gummitaster */
      c.fillStyle = V(1.4 * s, ALU); c.beginPath(); c.moveTo(-6.4 * s, -1.3 * s); c.lineTo(-4.2 * s, -2.2 * s); c.lineTo(-4.2 * s, 2.2 * s); c.lineTo(-6.4 * s, 1.3 * s); c.closePath(); c.fill(); /* Übergang zum Kopf */
      c.fillStyle = V(2.2 * s, ALU); L.rr(c, -4.3 * s, -2.2 * s, 4.1 * s, 4.4 * s, .35 * s); c.fill(); /* Kopf */
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(.6, .1 * s); for (let i = 0; i < 5; i++) { const xx = -3.8 * s + i * .5 * s; c.beginPath(); c.moveTo(xx, -2.2 * s); c.lineTo(xx, 2.2 * s); c.stroke(); } /* Kühlrippen */
      c.fillStyle = V(2.3 * s, ['#8f98a3', '#e2e7ec', '#7d8691', '#3b424b']); L.rr(c, -.5 * s, -2.3 * s, .6 * s, 4.6 * s, .2 * s); c.fill(); /* Frontring */
      const lg = c.createLinearGradient(0, -2 * s, 0, 2 * s); lg.addColorStop(0, '#fffdf0'); lg.addColorStop(.5, '#fff6cc'); lg.addColorStop(1, '#ffe9a0'); c.fillStyle = lg; c.beginPath(); c.ellipse(.1 * s, 0, .25 * s, 2 * s, 0, 0, 7); c.fill(); /* Linse leuchtet */
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-15 * s, -1.05 * s, 8.4 * s, .3 * s); c.fillRect(-4.1 * s, -1.9 * s, 3.6 * s, .3 * s); /* Glanzkante */
      c.restore(); };
    const luxmeter = (x, ty, s, wert, sx, sy) => { const w = 7 * s, hh = 11.5 * s, y = ty - hh;
      // Sensor im Lichtfleck mit Kabel zum Messgerät
      c.strokeStyle = '#111827'; c.lineWidth = Math.max(1.5, .22 * s); c.beginPath(); c.moveTo(sx + .8 * s, sy - .2 * s); c.bezierCurveTo(sx + 6 * s, sy + 1.5 * s, x - 3 * s, ty - .5 * s, x + 1.2 * s, y + hh * .62); c.stroke();
      c.fillStyle = L.pg.verlauf(c, 0, sy - .9 * s, 0, sy + .3 * s, ['#f3f4f6', '#9ca3af']); c.beginPath(); c.ellipse(sx, sy - .35 * s, 1.3 * s, .5 * s, 0, 0, 7); c.fill(); c.fillStyle = '#e8eef5'; c.beginPath(); c.ellipse(sx, sy - .55 * s, .8 * s, .25 * s, 0, 0, 7); c.fill(); /* weiße Messkappe */
      L.pg.gehaeuse(c, x, y, w, hh, { farbe: '#e0a106', front: '#2b333d', r: .8 * s }); L.pg.anzeige(c, x + .8 * s, y + 1.4 * s, w - 1.6 * s, 2.8 * s, wert + ' lx', { lcd: true, px: 1.05 * s });
      for (let i = 0; i < 3; i++) { c.fillStyle = L.pg.verlauf(c, 0, y + 5.8 * s, 0, y + 7 * s, ['#4b5563', '#1f2937']); L.rr(c, x + 1 * s + i * 1.8 * s, y + 5.6 * s, 1.4 * s, 1 * s, .3 * s); c.fill(); }
      M.text(c, 'Luxmeter', x + w / 2, y + hh - 1.2 * s, { stufe: 'achse', al: 'center', farbe: '#e5e7eb', k: Math.max(1, s / 12) }); };
    const draufsicht = (x, y, w, k) => { const txt = 'Ein Kästchen = 1 cm². Gezählt sind die Kästchen, deren Mitte im Lichtfleck liegt.'; c.font = M.schrift('text', k); const tz = M.zeilen(c, txt, w - 28 * k).length, cs = Math.min((w - 28 * k) / 26, 16 * k), rows = 10;
      const hh = 27 * k + 22 * k + 24 * k + (tz - 1) * 20 * k + 10 * k + rows * cs + 2 * 23 * k + 20 * k;
      const K = M.karte(c, x, y, w, hh, { titel: 'Draufsicht auf das Karopapier', text: txt, k });
      const cols = Math.floor(K.ib / cs), gx = K.ix + (K.ib - cols * cs) / 2, gy = K.iy + 2 * k, cx = gx + cols * cs / 2, cy = gy + rows * cs / 2;
      c.fillStyle = '#f8fafc'; c.fillRect(gx, gy, cols * cs, rows * cs); const a = alpha * RAD, ha = BUENDEL / 2 / Math.sin(a), hb = BUENDEL / 2, hel = Math.sin(a);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const xx = i - cols / 2 + .5, yy = j - rows / 2 + .5; if (xx * xx / (ha * ha) + yy * yy / (hb * hb) <= 1) { c.fillStyle = `rgba(250,204,21,${(.15 + .75 * hel).toFixed(2)})`; c.fillRect(gx + i * cs, gy + j * cs, cs, cs); } }
      c.save(); c.beginPath(); c.rect(gx, gy, cols * cs, rows * cs); c.clip(); c.strokeStyle = 'rgba(37,99,235,.3)'; c.lineWidth = 1; for (let i = 0; i <= cols; i++) { c.beginPath(); c.moveTo(gx + i * cs, gy); c.lineTo(gx + i * cs, gy + rows * cs); c.stroke(); } for (let j = 0; j <= rows; j++) { c.beginPath(); c.moveTo(gx, gy + j * cs); c.lineTo(gx + cols * cs, gy + j * cs); c.stroke(); }
      c.strokeStyle = '#b45309'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, Math.min(ha * cs, cols * cs), hb * cs, 0, 0, 7); c.stroke(); c.restore();
      let yy = gy + rows * cs + 24 * k; const zl = (t, b) => { M.text(c, t, K.ix, yy, { stufe: 'erklaerung', k }); M.text(c, b, K.ix + K.ib, yy, { stufe: 'status', al: 'right', k }); yy += 23 * k; };
      zl('beleuchtete Kästchen', String(kaestchen(alpha))); zl('Luxmeter (Helligkeit)', Math.round(E0 * hel / 10) * 10 + ' lx');
      if (messungen.length) { const zeigen = messungen.slice(-6), K2 = M.karte(c, x, K.y + K.h + 12 * k, w, 27 * k + 22 * k + 6 * k + (zeigen.length + 1) * 21 * k, { titel: 'Deine Messwerte', streifen: false, k }); let y2 = K2.iy + 4 * k;
        const sp = [K2.ix, K2.ix + K2.ib * .3, K2.ix + K2.ib * .62]; ['Winkel', 'Kästchen', 'Helligkeit'].forEach((t, i) => M.text(c, t, sp[i], y2, { stufe: 'achse', k })); y2 += 21 * k;
        zeigen.forEach(m => { [m[0] + '°', String(m[1]), m[2] + ' lx'].forEach((t, i) => M.text(c, t, sp[i], y2, { stufe: 'text', k })); y2 += 21 * k; }); } };

    // ===== Ansicht 4: Ist die Sonne im Sommer näher? =====
    const zeichneAbstand = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const breit = W > 900, y0 = 64 * k, gap = 16 * k, w1 = breit ? (W - 28 - gap) / 2 : W - 28, h1 = breit ? (H - y0 - 14 - gap) * .56 : (H - y0 - 14 - 2 * gap) / 3;
      diagramm(14, y0, w1, h1, k, 'Abstand Erde – Sonne (Millionen km)', [146, 153], [{ f: nn => sonne(nn).R * 149.6, farbe: M.hd('#7c3aed', '#c4b5fd'), name: 'Abstand' }], [146, 148, 150, 152], v => z(v, 0), [[3, 'nächster Punkt'], [186, 'fernster Punkt']]);
      diagramm(breit ? 14 + w1 + gap : 14, breit ? y0 : y0 + h1 + gap, w1, h1, k, 'Mittlere Lufttemperatur (°C)', [0, 25], [{ f: nn => T_HANNOVER[monatVon(nn)], farbe: M.hd('#dc2626', '#f87171'), name: 'Hannover (52° N)', stufen: true }, { f: nn => T_KAPSTADT[monatVon(nn)], farbe: M.hd('#0f766e', '#2dd4bf'), name: 'Kapstadt (34° S)', stufen: true }], [0, 5, 10, 15, 20, 25], v => String(v));
      const ky = breit ? y0 + h1 + gap : y0 + 2 * (h1 + gap), kh = H - ky - 14; const kw = breit ? (W - 28 - gap) / 2 : W - 28;
      const K = M.karte(c, 14, ky, kw, kh, { titel: 'Messdaten 2027', k }); let yy = K.iy + 4 * k;
      const zl = (a, b) => { M.text(c, a, K.ix, yy, { stufe: 'erklaerung', k }); M.text(c, b, K.ix + K.ib, yy, { stufe: 'status', al: 'right', k }); yy += 23 * k; };
      zl('3. Januar 2027 (nächster Punkt)', '147,1 Mio. km'); zl('5. Juli 2027 (fernster Punkt)', '152,1 Mio. km'); zl('Unterschied', '5 Mio. km ≈ 3 %'); zl('Sonnenstrahlung am 3. Januar', '≈ 1408 W/m²'); zl('Sonnenstrahlung am 5. Juli', '≈ 1316 W/m²');
      M.text(c, 'Strahlung oberhalb der Lufthülle, je m² senkrecht zur Sonne', K.ix, yy, { stufe: 'achse', k }); yy += 18 * k;
      M.text(c, 'Achtung: Die Abstands-Achse beginnt bei 146 Mio. km, nicht bei 0.', K.ix, yy, { stufe: 'achse', farbe: M.hd('#b45309', '#fbbf24'), k });
      const K2 = M.karte(c, breit ? 14 + kw + gap : 14, breit ? ky : ky, kw, kh, { titel: 'Vergleiche selbst', farbe: 'acc', k }); let y2 = K2.iy + 2 * k; c.font = M.schrift('text', k); c.fillStyle = M.farbe('text');
      ['1. In welchem Monat ist die Erde der Sonne am nächsten? Welche Jahreszeit ist dann in Hannover?', '2. Wann ist es in Kapstadt am wärmsten? Wie weit ist die Erde dann von der Sonne entfernt?', '3. Passt die Vermutung „Im Sommer ist die Sonne näher“ zu diesen Daten?', '4. Sonnenhöhe mittags in 52° N: Juni 61°, Dezember 15°. Welcher Unterschied ist größer – der Abstand oder der Winkel?']
        .forEach(t => { y2 = M.umbruch(c, t, K2.ix, y2, K2.ib, 20 * k) + 6 * k; });
      M.status(c, 'Daten prüfen: Ist die Sonne im Sommer näher?', 'Abstand Erde–Sonne und Temperaturen über das Jahr', { k }); if (!breit) return; };
    const diagramm = (x, y, w, hh, k, titel, [ymin, ymax], reihen, ticks, fmt, marken = []) => { const K = M.karte(c, x, y, w, hh, { titel, streifen: false, k }), gx0 = K.ix + 40 * k, gx1 = K.ix + K.ib - 6 * k, gy0 = K.iy + 4 * k, gy1 = y + hh - 52 * k;
      const X = nn => gx0 + (nn - 1) / 364 * (gx1 - gx0), Y = v => gy1 - (v - ymin) / (ymax - ymin) * (gy1 - gy0);
      c.lineWidth = 1; ticks.forEach(t => { c.strokeStyle = M.farbe('line'); c.beginPath(); c.moveTo(gx0, Y(t)); c.lineTo(gx1, Y(t)); c.stroke(); M.text(c, fmt(t), gx0 - 6 * k, Y(t) + 4 * k, { stufe: 'achse', al: 'right', k }); });
      for (let m = 0; m < 12; m++) M.text(c, MK[m], X(TV[m] + 15), gy1 + 16 * k, { stufe: 'achse', al: 'center', k });
      // Sommer auf der Nordhalbkugel hinterlegen
      c.fillStyle = M.alpha(M.hd('#f59e0b', '#fbbf24'), .1); c.fillRect(X(tagNr(21, 6)), gy0, X(tagNr(23, 9)) - X(tagNr(21, 6)), gy1 - gy0); c.fillStyle = M.alpha(M.hd('#0ea5e9', '#38bdf8'), .1); c.fillRect(gx0, gy0, X(tagNr(20, 3)) - gx0, gy1 - gy0); c.fillRect(X(tagNr(21, 12)), gy0, gx1 - X(tagNr(21, 12)), gy1 - gy0);
      M.text(c, 'Sommer (Nord)', (X(tagNr(21, 6)) + X(tagNr(23, 9))) / 2, gy0 + 14 * k, { stufe: 'achse', al: 'center', k }); M.text(c, 'Winter (Nord)', (gx0 + X(tagNr(20, 3))) / 2, gy0 + 14 * k, { stufe: 'achse', al: 'center', k });
      let lx = gx0; reihen.forEach(r => { c.strokeStyle = r.farbe; c.lineWidth = 3; c.beginPath(); if (r.stufen) { for (let m = 0; m < 12; m++) { const xx = X(TV[m] + 15), yy = Y(r.f(TV[m] + 15)); m ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.fillStyle = r.farbe; for (let m = 0; m < 12; m++) { c.beginPath(); c.arc(X(TV[m] + 15), Y(r.f(TV[m] + 15)), 3.5 * k, 0, 7); c.fill(); } }
        else { for (let nn = 1; nn <= 365; nn += 2) { const yy = Y(r.f(nn)); nn === 1 ? c.moveTo(X(nn), yy) : c.lineTo(X(nn), yy); } c.stroke(); }
        c.fillStyle = r.farbe; c.fillRect(lx, gy1 + 28 * k, 18 * k, 4 * k); lx += 24 * k + M.text(c, r.name, lx + 24 * k, gy1 + 34 * k, { stufe: 'achse', k }) + 18 * k; });
      marken.forEach(([nn, t]) => { const v0 = reihen[0].f(nn); c.fillStyle = reihen[0].farbe; c.beginPath(); c.arc(X(nn), Y(v0), 5 * k, 0, 7); c.fill(); M.schild(c, t, X(nn) + (nn < 100 ? 8 : -8) * k, Y(v0) + (v0 < (ymin + ymax) / 2 ? -18 : 18) * k, { al: nn < 100 ? 'left' : 'right', k }); }); };

    // ===== Ansicht 5: Polartag, Polarnacht, Südhalbkugel =====
    const POLKIPP = 10 * RAD;
    const zeichnePolar = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); const A = lay(W, H, k), bx = 14, by = A.y0, bw = A.lw, bh = A.breit ? H - by - 14 : (H - by) * .6;
      const d = sonne(polN).dekl, kipp = d * RAD; /* Neigung der Achse zur Sonne (+ = Nordpol zur Sonne) */
      M.bildfeld(c, bx, by, bw, bh, () => { weltall(c, bx, by, bw, bh, 21); const R = Math.min(bw * .27, bh * .36), ex = bx + bw * .44, ey = by + bh * .52;
        // Sonnenlicht von links
        for (let i = -3; i <= 3; i++) L.pfeil(c, bx + 18 * k, ey + i * R * .32, bx + bw * .16, ey + i * R * .32, 'rgba(253,230,138,.8)', 2, 10);
        M.text(c, 'Sonnenlicht', bx + 18 * k, ey - R * 1.15 - 8 * k, { stufe: 'leicht', farbe: '#fde68a', k });
        const pol = [-Math.sin(kipp) * Math.cos(POLKIPP), Math.cos(kipp) * Math.cos(POLKIPP), Math.sin(POLKIPP)];
        const F = erdeMalen(c, ex, ey, R, { pol, sonne: [-1, 0, 0], rot: rotE, ref: [0, 0, 1] }); erdeAkt = F;
        // Breitenkreise mit Tag- und Nachtteil
        [[90 - EPS, 'Polarkreis'], [PHI, '52° N'], [EPS, 'Wendekreis'], [0, 'Äquator'], [-EPS, 'Wendekreis'], [EPS - 90, 'Polarkreis']].forEach(([la]) => breitenkreis(c, F, la, la === PHI ? '#fb923c' : 'rgba(255,255,255,.45)', la === PHI ? 2.2 : 1.2, la === PHI || la === 0 ? null : [4, 3]));
        if (polLat !== PHI) breitenkreis(c, F, polLat, '#fbbf24', 2.4);
        // Achse
        c.save(); c.lineCap = 'round'; c.strokeStyle = '#f1f5f9'; c.lineWidth = 2.2; const ax = pol[0] * R, ay = -pol[1] * R; c.beginPath(); c.moveTo(ex + ax, ey + ay); c.lineTo(ex + ax * 1.28, ey + ay * 1.28); c.stroke(); c.globalAlpha = .5; c.beginPath(); c.moveTo(ex - ax, ey - ay); c.lineTo(ex - ax * 1.28, ey - ay * 1.28); c.stroke(); c.restore();
        M.text(c, 'Nordpol', ex + ax * 1.3 + 8 * k, ey + ay * 1.3, { stufe: 'leicht', farbe: '#f1f5f9', k }); M.text(c, 'Südpol', ex - ax * 1.3 + 8 * k, ey - ay * 1.3 + 8 * k, { stufe: 'leicht', farbe: '#cbd5e1', k });
        // Hannover als Punkt (läuft mit der Drehung)
        const p = erdPunkt(F, 52.4, 9.7); if (p.z > 0) { const tag = (p.x - ex) < 0 || true; c.fillStyle = '#fb923c'; c.beginPath(); c.arc(p.x, p.y, 4.5 * k, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); M.text(c, 'Hannover', p.x + 8 * k, p.y - 6 * k, { stufe: 'leicht', farbe: '#fff', halo: false, k }); }
        // Beschriftung der Kreise rechts
        /* Beschriftung am rechten Ende jedes sichtbaren Kreises */
        const liste = []; [[90 - EPS, 'nördl. Polarkreis (66,6° N)'], [PHI, '52° N (Niedersachsen)'], [EPS, 'nördl. Wendekreis (23,4° N)'], [0, 'Äquator'], [-EPS, 'südl. Wendekreis (23,4° S)'], [EPS - 90, 'südl. Polarkreis (66,6° S)']].forEach(([la, t]) => { let best = null;
          for (let i = 0; i < 360; i += 2) { const q = erdPunkt(F, la, i); if (q.z > -.02 && (!best || q.x > best.x)) best = q; }
          if (best) liste.push({ text: t, x: best.x, y: best.y, seite: 'rechts', farbe: la === PHI ? '#fb923c' : null }); });
        M.beschriftungen(c, liste, { rechts: ex + R + 26 * k, oben: by + 40 * k, unten: by + bh - 30 * k, abstand: 30, k });
        M.text(c, 'Tippe auf die Erdkugel, um eine Breite zu wählen.', bx + 14, by + bh - 14 * k, { stufe: 'achse', farbe: '#a9bbd3', k });
      }, { titel: 'Erde am ' + datumText(polN) + ' (Sonne links)', k });
      if (A.breit) { const K = M.karte(c, A.rx, A.y0, A.rw, 27 * k + 22 * k + 6 * k + (ORTE.length + 1) * 36 * k + 10 * k, { titel: 'Tageslänge am ' + datumText(polN), k }); let yy = K.iy + 6 * k;
        const zl = (t, la, akt) => { const tl = tagLaenge(la, d); M.text(c, t, K.ix, yy, { stufe: akt ? 'status' : 'erklaerung', k, farbe: akt ? '#fb923c' : null }); M.text(c, hm(tl), K.ix + K.ib, yy, { stufe: 'status', al: 'right', farbe: tl >= 24 ? M.hd('#b45309', '#fbbf24') : tl <= 0 ? M.hd('#1d4ed8', '#93c5fd') : null, k });
          const bw2 = K.ib, by2 = yy + 6 * k; c.fillStyle = M.hd('#1e3a8a', '#1e3a8a'); c.fillRect(K.ix, by2, bw2, 6 * k); c.fillStyle = M.hd('#f59e0b', '#fbbf24'); c.fillRect(K.ix + bw2 * (.5 - tl / 48), by2, bw2 * tl / 24, 6 * k); yy += 36 * k; };
        ORTE.forEach(([t, la]) => zl(t + ' (' + (la >= 0 ? z(Math.abs(la), 1) + '° N' : z(Math.abs(la), 1) + '° S') + ')', la, false)); zl('gewählte Breite: ' + z(Math.abs(polLat), 0) + (polLat >= 0 ? '° N' : '° S'), polLat, true);
        M.text(c, 'Balken: gelb = Tag, blau = Nacht (0 – 24 Uhr)', K.ix, yy - 6 * k, { stufe: 'achse', k }); }
      M.status(c, 'Polartag und Polarnacht · ' + datumText(polN), 'Die Erde dreht sich einmal in 24 Stunden. Beobachte, wie lange Hannover und die Polargebiete im Licht bleiben.', { k }); };

    // ===== Quiz =====
    const zeichneQuiz = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'phy' }); knoepfe = []; const w = Math.min(W - 40, 820 * k), x = (W - w) / 2, y = 70 * k;
      if (qNr >= QUIZ.length) { const K = M.karte(c, x, y, w, null, { titel: 'Geschafft!', text: qPunkte + ' von ' + QUIZ.length + ' Fragen beim ersten Versuch richtig.', k }); knoepfe.push({ b: M.knopf(c, x + 14 * k, K.y + K.h + 14 * k, 220 * k, 52 * k, '↺ Neues Quiz', { k }), fn: quizNeu }); M.status(c, 'Quiz beendet', '', { k }); return; }
      const q = QUIZ[qOrd[qNr]], mi = qMisch[qOrd[qNr]]; const K = M.karte(c, x, y, w, null, { titel: 'Frage ' + (qNr + 1) + ' von ' + QUIZ.length, text: q[0], k }); let yy = K.y + K.h + 16 * k;
      mi.forEach(i => { const richtig = i === 0, gew = qAntw && qAntw.i === i; const b = M.knopf(c, x, yy, w, 60 * k, q[1][i], { k, aktiv: gew || (qAntw && richtig), farbe: qAntw ? (richtig ? 'gut' : gew ? 'warn' : null) : null }); knoepfe.push({ b, fn: () => { if (qAntw) return; qAntw = { i }; if (i === 0) qPunkte++; } }); yy += 72 * k; });
      if (qAntw) { const R = M.karte(c, x, yy + 4 * k, w, null, { titel: qAntw.i === 0 ? '✓ Richtig' : '✗ Leider falsch', text: q[2], farbe: qAntw.i === 0 ? 'gut' : 'warn', k }); knoepfe.push({ b: M.knopf(c, x + w - 220 * k, R.y + R.h + 14 * k, 220 * k, 56 * k, 'Weiter →', { k, aktiv: true }), fn: () => { qNr++; qAntw = null; } }); }
      M.status(c, 'Quiz: Jahreszeiten', 'Punkte: ' + qPunkte, { k }); };

    // ---------- Hauptschleife ----------
    v.loop(dt => { const W = C.w, H = C.h, k = M.skala(W, H); zeit += dt; knoepfe = knoepfe || [];
      if (laeuft && (ansicht === 'bahn' || ansicht === 'sonne')) { n += dt * 20; if (n > 365) n -= 365; syncReg(); markiere(); }
      if (ansicht === 'bahn') rotE = (rotE + dt * 25) % 360; if (ansicht === 'polar' && polLauf) rotE = (rotE + dt * 30) % 360;
      c.clearRect(0, 0, W, H); erdeAkt = null;
      if (ansicht === 'bahn') { M.schemaFlaeche(c, W, H, { ton: 'phy' }); zeichneBahn(W, H, k); M.status(c, 'Die Erde auf ihrer Bahn um die Sonne · ' + datumText(n), 'Die Erdachse ist um 23,4° geneigt und zeigt immer in dieselbe Richtung. Orange: 52° N (Niedersachsen).', { k }); }
      else if (ansicht === 'sonne') zeichneSonne(W, H, k);
      else if (ansicht === 'lampe') zeichneLampe(W, H, k);
      else if (ansicht === 'abstand') zeichneAbstand(W, H, k);
      else if (ansicht === 'polar') zeichnePolar(W, H, k);
      else zeichneQuiz(W, H, k); });
    const markiere = () => { SCHLUESSEL.forEach(([nn]) => { if (Math.abs(nn - n) < 3) datGesehen.add(nn); }); };
    v.zeiger(C.cv, { down: p => { if (ansicht === 'quiz') { const b = knoepfe.find(q => p.x >= q.b.x && p.x <= q.b.x + q.b.w && p.y >= q.b.y && p.y <= q.b.y + q.b.h); if (b) { b.fn(); v.aktualisiere(); } return; }
      if (ansicht === 'polar' && erdeAkt) { const F = erdeAkt, x = (p.x - F.x) / F.r, y = (F.y - p.y) / F.r; if (x * x + y * y < 1) { const vv = [x, y, Math.sqrt(1 - x * x - y * y)]; polLat = Math.round(Math.asin(punkt(vv, F.zE)) / RAD); polGesehen.add(polLat >= 66 ? 'nord' : polLat <= -66 ? 'sued' : polLat < 0 ? 'suedhalb' : 'mitte'); v.aktualisiere(); } } } });

    // ---------- Regler ----------
    const reg = h('div', {}); let dSlider = null, uSlider = null, aSlider = null;
    const syncReg = () => { dSlider && dSlider.setze(Math.round(n)); };
    const zeigeReg = () => { reg.innerHTML = ''; dSlider = uSlider = aSlider = null;
      if (ansicht === 'bahn' || ansicht === 'sonne') { dSlider = v.slider({ label: 'Datum', min: 1, max: 365, step: 1, wert: Math.round(n), format: w => datumText(w), onInput: w => { n = w; laeuft = false; markiere(); } });
        reg.append(v.titel('Datum'), dSlider, h('div', { class: 'reihe' }, ...SCHLUESSEL.map(([nn, t]) => v.knopf(t, () => { n = nn; laeuft = false; syncReg(); markiere(); }))), h('div', { class: 'reihe' }, v.knopf('⏯ Jahr abspielen / anhalten', () => { laeuft = !laeuft; }, 'prim'))); }
      if (ansicht === 'bahn') reg.append(v.text('Achte auf die Erdachse: In welche Richtung zeigt sie im Juni, in welche im Dezember? Auf welcher Seite der Erde liegt dann der orange Breitenkreis 52° N?'));
      if (ansicht === 'sonne') { uSlider = v.slider({ label: 'Uhrzeit (Sonnenzeit)', min: 0, max: 240, step: 1, wert: Math.round(uhrzeit * 10), format: w => uhr(w / 10) + ' Uhr', onInput: w => { uhrzeit = w / 10; } }); reg.append(v.titel('Tageszeit'), uSlider, v.text('Vergleiche die Sonnenbahnen: Wo geht die Sonne im Sommer auf, wo im Winter? Wie hoch steht sie mittags? Wie lang ist der Schatten?')); }
      if (ansicht === 'lampe') { aSlider = v.slider({ label: 'Einfallswinkel', min: 10, max: 90, step: 1, wert: alpha, format: w => w + '°', onInput: w => { alpha = w; winkelGesehen.add(w); } });
        reg.append(v.titel('Taschenlampe'), aSlider, h('div', { class: 'reihe' }, ...[[90, '⬇ 90° senkrecht'], [61, '☀ 61° (Juni mittags)'], [38, '38° (März/Sept.)'], [15, '❄ 15° (Dez. mittags)']].map(([w, t]) => v.knopf(t, () => { alpha = w; winkelGesehen.add(w); aSlider.setze(w); }))),
          h('div', { class: 'reihe' }, v.knopf('📋 Messwert notieren', () => { messungen.push([alpha, kaestchen(alpha), Math.round(E0 * Math.sin(alpha * RAD) / 10) * 10]); if (messungen.length > 12) messungen.shift(); }, 'prim'), v.knopf('🗑 Tabelle leeren', () => { messungen = []; })),
          v.text('Versuch: Eine Taschenlampe mit Linse (fast paralleles Licht, Bündel 4 cm breit) leuchtet auf Karopapier. Das Luxmeter misst, wie hell eine Stelle beleuchtet wird. Die Taschenlampe gibt immer gleich viel Licht ab.')); }
      if (ansicht === 'abstand') reg.append(v.text('Lies die Diagramme genau: Wann ist die Erde der Sonne am nächsten, wann am fernsten? Vergleiche mit den Temperaturen in Hannover (Nordhalbkugel) und Kapstadt (Südhalbkugel).'));
      if (ansicht === 'polar') reg.append(v.titel('Datum'), v.wahl([[String(SCHLUESSEL[1][0]), '21. Juni'], [String(SCHLUESSEL[0][0]), '20. März'], [String(SCHLUESSEL[3][0]), '21. Dezember']], String(polN), w => { polN = +w; polGesehen.add('d' + w); }),
        v.wahl([['an', '🔄 Erde dreht sich'], ['aus', '⏸ angehalten']], polLauf ? 'an' : 'aus', w => { polLauf = w === 'an'; }), h('div', { class: 'reihe' }, ...[[70, 'Tromsø 70° N'], [52, '52° N'], [0, 'Äquator'], [-34, 'Kapstadt 34° S'], [-75, '75° S']].map(([la, t]) => v.knopf(t, () => { polLat = la; polGesehen.add(la >= 66 ? 'nord' : la <= -66 ? 'sued' : la < 0 ? 'suedhalb' : 'mitte'); }))),
        v.text('Wähle den 21. Juni und den 21. Dezember. Wo geht die Sonne den ganzen Tag nicht unter, wo gar nicht auf? Wie lang ist der Tag am Äquator?'));
      if (ansicht === 'quiz') reg.append(v.text('Tippe auf die richtige Antwort. Nach jeder Frage siehst du eine kurze Erklärung.'));
      reg.append(v.text('Weiterführend: Sonnenstand und Solarstrom im Versuch „Solarmodul ausrichten“, Klimazonen und Klimadiagramme im Versuch „Klimadiagramm und Klimazonen“.')); };
    const ansichtWahl = v.wahl([['bahn', '🌍 Erdbahn und Erdachse'], ['sonne', '☀️ Sonnenstand in Niedersachsen'], ['lampe', '🔦 Taschenlampenversuch'], ['abstand', '📏 Ist die Sonne im Sommer näher?'], ['polar', '🌗 Polartag und Südhalbkugel'], ['quiz', '❓ Quiz']], ansicht,
      w => { ansicht = w; gesehen.add(w); laeuft = false; if (w === 'polar') rotE = 0; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg(); gesehen.add('bahn');

    v.schritte([
      { text: 'Erdbahn: Stelle den <b>21. Juni</b> und den <b>21. Dezember</b> ein. Ist der Nordpol zur Sonne hin oder von ihr weg geneigt?', pruef: () => datGesehen.has(SCHLUESSEL[1][0]) && datGesehen.has(SCHLUESSEL[3][0]) },
      { text: 'Sonnenstand: Lies für den 21. Juni, den 20. März und den 21. Dezember die <b>Mittagshöhe</b> und die <b>Tageslänge</b> in Niedersachsen ab.', pruef: () => gesehen.has('sonne') },
      { text: 'Taschenlampenversuch: Miss bei <b>90°, 61°, 38° und 15°</b>. Notiere jeweils die beleuchteten Kästchen und die Helligkeit.', pruef: () => messungen.length >= 3 || [90, 61, 38, 15].every(w => winkelGesehen.has(w)) },
      { text: 'Prüfe mit den Daten die Vermutung „Im Sommer ist die Sonne näher“. Wann ist die Erde der Sonne am nächsten?', pruef: () => gesehen.has('abstand') },
      { text: 'Polartag: Wähle den 21. Juni und tippe auf ein Gebiet nördlich des Polarkreises und eines auf der <b>Südhalbkugel</b>. Was fällt auf?', pruef: () => polGesehen.has('nord') && (polGesehen.has('sued') || polGesehen.has('suedhalb')) },
      { text: 'Löse das <b>Quiz</b>.', pruef: () => qNr >= QUIZ.length }]);
    v.auswertung(() => [
      v.tabelle(['Datum', 'Mittagshöhe der Sonne (52° N)', 'Tageslänge (52° N)', 'Jahreszeit Nord / Süd'], SCHLUESSEL.map(([nn, t]) => { const d = sonne(nn).dekl; return [t, z(mittag(PHI, d), 1) + '°', hm(tagLaenge(PHI, d)), jahreszeit(nn + 1, false) + ' / ' + jahreszeit(nn + 1, true)]; })),
      messungen.length ? v.tabelle(['Einfallswinkel', 'beleuchtete Kästchen', 'Helligkeit'], messungen.map(m => [m[0] + '°', String(m[1]), m[2] + ' lx'])) : v.text('Noch keine Messwerte notiert (Ansicht „Taschenlampenversuch“).'),
      v.merke('Erdachse:', 'Die Erdachse ist um 23,4° gegen die Senkrechte auf der Erdbahn geneigt und zeigt immer in dieselbe Richtung (zum Polarstern). Im Juni ist die Nordhalbkugel der Sonne zugeneigt, im Dezember die Südhalbkugel.'),
      v.merke('Einstrahlungswinkel:', 'Je höher die Sonne steht, desto steiler treffen ihre Strahlen auf. Dieselbe Lichtmenge fällt dann auf eine kleinere Fläche – jeder Quadratmeter wird stärker erwärmt. Flache Strahlen verteilen sich auf eine größere Fläche.'),
      v.merke('Sommer:', 'In Niedersachsen steht die Sonne im Sommer mittags etwa 61° hoch und scheint gut 16 Stunden. Im Winter sind es nur etwa 15° und knapp 8 Stunden. Beides zusammen macht den Sommer warm und den Winter kalt.'),
      v.merke('Fehlvorstellung:', 'Die Entfernung zur Sonne ist nicht der Grund. Die Erde ist der Sonne Anfang Januar am nächsten (147 Mio. km) und Anfang Juli am fernsten (152 Mio. km) – der Unterschied beträgt nur etwa 3 %.'),
      v.merke('Polartag und Südhalbkugel:', 'Nördlich des Polarkreises (66,6° N) geht die Sonne um den 21. Juni nicht unter (Polartag), um den 21. Dezember nicht auf (Polarnacht). Auf der Südhalbkugel ist es genau umgekehrt: Wenn bei uns Sommer ist, ist dort Winter.'),
      v.text('Weiterführend: Versuch „Solarmodul ausrichten“ (Sonnenstand und Ertrag) und Versuch „Klimadiagramm und Klimazonen“ (Klimazonen durch den Einfallswinkel).')]);
    v.intern = { zustand: () => ({ ansicht, n, uhrzeit, alpha, polN, polLat, qNr, messungen: messungen.length }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); gesehen.add(o.ansicht); zeigeReg(); } if (o.n != null) { n = o.n; markiere(); syncReg(); } if (o.uhr != null) uhrzeit = o.uhr; if (o.alpha != null) { alpha = o.alpha; winkelGesehen.add(o.alpha); }
        if (o.polN != null) polN = o.polN; if (o.polLat != null) polLat = o.polLat; if (o.rot != null) rotE = o.rot; if (o.polLauf != null) polLauf = o.polLauf; if (o.messen) messungen.push([alpha, kaestchen(alpha), Math.round(E0 * Math.sin(alpha * RAD) / 10) * 10]);
        if (o.quiz != null) { qNr = o.quiz; qAntw = o.antwort != null ? { i: o.antwort } : null; } } };
  }
});
})();
