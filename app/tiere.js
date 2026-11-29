// Digitales Labor – Körperbau von Hund, Katze, Rind und Schwein: Skelett, innere Organe, Nervensystem, Muskulatur
// Eigene Zeichnung (11/2026): jede Tierart mit eigenem Gerüst (Wirbelsäule, Beine, Becken), eigenem Schädel und Gebiss,
// Knochen in ihrer natürlichen Form (Gelenkköpfe, Rollhügel, Schultergräte, Darmbeinschaufel, Dorn- und Querfortsätze, gegliederte Füße),
// Organe in natürlicher Form, Farbe und Lage, Gehirn im Hirnschädel. Seitenansicht von links, die abgewandten Beine dunkler und kühler.
// Maße, Haltung und Knochenformen frei neu gezeichnet nach den gemeinfreien Tafeln (Ellenberger/Baum/Dittrich: Hund, Rind; W. Harvey: Schwein;
// Rothe/Frank/Steigl: Schädel) – nichts abgepaust, keine fremden Grafiken übernommen. Die Katze ist nach Knochenmaßen aufgebaut.
// Halswirbel: Atlas (Flügel), Axis (Zahn, Dornkamm) und C3–C7 mit Körper, Gelenk-, Quer- und Dornfortsatz; Rinderschädel wie im Versuch „Gebisse“.
// Dazu die gemeinfreien Stiche bzw. die CC-BY-SA-Grafik der Katze unverändert als „Fachzeichnung“.
'use strict';
(function () {
const h = L.h, M = L.mal;
const BEIN_R = '#7a684b'; /* Knochenrand: warmes Dunkelbraun */
const glatt = (c, P, zu = true) => { const n = P.length; c.beginPath(); /* geglätteter Linienzug; Punkte mit drittem Wert 1 bleiben scharfe Ecken */
  if (zu) { c.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (p[2]) { c.lineTo(p[0], p[1]); c.lineTo(mx, my); } else c.quadraticCurveTo(p[0], p[1], mx, my); } c.closePath(); }
  else { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(P[n - 1][0], P[n - 1][1]); } };
const drehUm = (p, um, w) => { const cs = Math.cos(w), sn = Math.sin(w), x = p[0] - um[0], y = p[1] - um[1]; return [um[0] + x * cs - y * sn, um[1] + x * sn + y * cs]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const einh = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
const laenge = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
const anLinie = (P, t) => { const z = laenge(P) * t; let s = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  if (s + d >= z - 1e-9 || i === P.length - 1) { const f = d ? L.clamp((z - s) / d, 0, 1) : 0; return { p: lerp(P[i - 1], P[i], f), w: Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]) }; } s += d; } return { p: P[0], w: 0 }; };
const yBei = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };

// ---------------------------------------------------------------------------------------------
// Tierarten: Gerüst in Bühneneinheiten (Boden y = 95, Kopf links). Schädel in eigenen Einheiten (Kiefergelenk = 0,0; Schnauze nach links).
// Maße und Haltung nach den gemeinfreien Tafeln von Ellenberger/Baum/Dittrich (Hund, Rind) und W. Harvey (Schwein) frei neu gezeichnet;
// Katze nach Knochenmaßen (Schulterblatt : Oberarm : Speiche, Oberschenkel : Schienbein) aufgebaut.
// dorn.brust = Stützstellen [Lage 0…1, Länge, Neigung nach hinten] der Dornfortsätze; knorpel = Linie der Knochen-Knorpel-Grenze der Rippen;
// hautR = halbe Breite der Gliedmaßen [vorn, hinten] an Schulter/Hüfte, Ellenbogen/Knie, Hand-/Fußwurzel, Zehengrundgelenk, Zehe.
// ---------------------------------------------------------------------------------------------
const ART = {
  hund: { name: 'Hund', kost: 'Fleischfresser', zaehne: 42, fuss: 'Zehengänger, Krallen nicht einziehbar', magen: 'einfacher Magen', darm: 'ca. 4 m', rippenZahl: 13, echte: 9, frei: 1, sternebrae: 8,
    kopf: { tmj: [18.6, 28.5], w: -.066, s: .6 }, sk: .95,
    hals: [[20.8, 29.3], [24.4, 32.8], [27.8, 37], [30.4, 40.8]], brust: [[32, 41.8], [40, 41.2], [48, 40.6], [56.1, 40.1]], lende: [[58.2, 40], [65.4, 39.6], [72.6, 39.8]], kreuz: [[74.4, 40], [79.6, 41.4]],
    n: { hals: 7, brust: 13, lende: 7, kreuz: 3, schwanz: 20 }, dorn: { brust: [[0, 3.9, .5], [.3, 4.1, .6], [.68, 2.7, .55], [.82, 1.9, 0], [1, 2, -.3]], lende: [2.1, -.32], hals: 2.3 },
    schwanz: w => [[80.8, 41.6], [84.8, 41.6], [88.4 + w * .05, 42.6], [91.2 + w * .15, 45.6], [93.2 + w * .35, 51], [95.4 + w * .5, 58.4], [98 + w * .62, 65.6], [100.4 + w * .7, 71]], /* Schwanzwurzel in Verlängerung des Kreuzbeins, über dem Sitzbeinhöcker */
    schulter: { S: [29.4, 51.8], Cr: [31.8, 39.8], D1: [33.4, 37.6], D2: [37.6, 38.4], Ca: [39, 41.8] },
    vbein: { E: [34, 67.2], C: [34.2, 86.4], F: [33.4, 92.5], Z: [28.6, 94.7] },
    becken: { TC: [73.8, 38.9], H: [81.6, 45.4], TI: [89, 46.2], k: 1, fl: 1 },
    hbein: { K: [75.4, 63.2], T: [83.4, 81.8], CT: [85.2, 78.4], F: [82, 92.5], Z: [77.2, 94.7] },
    brustbein: [[27.8, 52.9], [41.5, 62]], knorpel: [[28.4, 50.4], [33, 54.8], [39.4, 57.8], [46, 59], [52.4, 57.6], [58, 54.6], [62.6, 50.6]],
    rumpf: { xa: 27.5, xp: 80, oben: [[27.5, 44.6], [32, 44], [40, 43.4], [48, 42.8], [56, 42.3], [65, 41.8], [73, 42], [80, 43.2]], unten: [[27.5, 53], [33, 57.6], [41, 61.8], [50, 62], [58, 59.6], [65, 57], [72, 54.4], [77, 51.4], [80, 49.4]], zf: [.56, .3, .27] },
    haut: [[1.9, 30.4], [2.3, 29.2], [4.6, 28], [7.4, 26.9], [10.2, 24.6], [12, 22.9], [14.4, 21.6], [17.4, 20.8], [20, 20.4], [22.2, 21.4], [23.8, 23.6], [26.6, 27], [29.4, 30.4], [32.2, 33.6], [35.9, 36.2], [42, 36.8], [50, 36.6], [58, 36.3], [66, 36], [73, 35.8], [78, 36], [82, 36.8], [86, 38.6], [89.6, 42], [91, 46.6], [90, 52], [87, 57], [81, 60.4], [75.6, 59.4], [70, 56.4], [63, 57.4], [57, 59.4], [51, 61.8], [45, 63.2], [39, 63.4], [33, 61.4], [28.4, 58], [25.8, 54.8], [24.2, 51.8], [23.3, 48.2], [21.6, 43.8], [19.6, 39.2], [18, 36.2], [15.3, 34.3], [10.2, 35.1], [5.8, 34.6], [3.5, 33.7], [2, 32.2]],
    ohr: [[16.6, 21], [18.2, 15.4], [19.2, 13.9], [21.2, 17.2], [22.4, 21.6]], spitzohr: true, nase: [2.5, 30.6],
    hautR: { v: [[5, 6], [2.9, 3.5], [1.8, 2.1], [1.9, 2.3], [1.3, 1.5]], h: [[6, 6.5], [3.4, 5.6], [1.7, 2.9], [1.8, 2.2], [1.3, 1.5]], schwanz: [2.4, .8] },
    fussArt: 'pfote' },
  katze: { name: 'Katze', kost: 'Fleischfresser', zaehne: 30, fuss: 'Zehengänger, Krallen einziehbar', magen: 'einfacher Magen', darm: 'ca. 2 m', rippenZahl: 13, echte: 9, frei: 1, sternebrae: 8,
    kopf: { tmj: [13.6, 49.2], w: -.08, s: .7 }, sk: .8,
    hals: [[18.8, 49.4], [22, 52.6], [25, 55.8], [27.6, 58]], brust: [[29.2, 58.6], [36, 57.8], [43, 56.6], [49.4, 55.4]], lende: [[51.2, 55.1], [60.6, 53.2], [70.2, 53.6]], kreuz: [[72, 54], [75.4, 55.2]],
    n: { hals: 7, brust: 13, lende: 7, kreuz: 3, schwanz: 22 }, dorn: { brust: [[0, 2.5, .5], [.6, 2.2, .6], [.8, 1.4, 0], [1, 1.5, -.3]], lende: [1.9, -.36], hals: 1.5 },
    schwanz: w => [[76.4, 55.6], [81, 56.6], [86, 55.8], [90.4, 51.6], [93 + w * .1, 44.8], [94 + w * .3, 36.8], [93 + w * .6, 29.2], [90.4 + w * .9, 23.6]],
    schulter: { S: [25.6, 62], Cr: [28.6, 55.2], D1: [30, 53.8], D2: [33.4, 54.4], Ca: [34.4, 57] },
    vbein: { E: [34.2, 74.4], C: [33.4, 88.4], F: [31.8, 92.4], Z: [28.4, 94.8] },
    becken: { TC: [67.6, 51.8], H: [74, 58.6], TI: [78.4, 59.6], k: .8, fl: .9 },
    hbein: { K: [66, 73.2], T: [78.6, 84.6], CT: [80.6, 81.8], F: [76.8, 92.4], Z: [73.2, 94.8] },
    brustbein: [[25.4, 65], [40.8, 72.2]], knorpel: [[26.6, 63.6], [30.6, 67], [36, 69.2], [42, 69.8], [47.6, 68.2], [52.4, 65.4], [55.6, 62.4]],
    rumpf: { xa: 26, xp: 74, oben: [[26, 60.8], [30, 60.6], [36, 59.8], [43, 58.6], [50, 57.3], [60.5, 55.2], [70, 55.6], [74, 56.6]], unten: [[26, 65.6], [31, 69.4], [40.8, 72.6], [48, 72.4], [55, 70.6], [62, 68.2], [68, 65.6], [72, 63.4], [74, 62.2]], zf: [.56, .3, .28] },
    haut: [[2.6, 49.8], [3, 48.2], [5.4, 46.6], [8.2, 43.8], [11.4, 41.8], [15, 41.4], [18.4, 43], [21.6, 46.8], [25, 50.4], [29, 52], [36, 52.2], [44, 51.4], [52, 50.4], [60, 49.6], [67, 49.4], [72.5, 50.6], [76.4, 53.2], [78.8, 56.6], [80.2, 60.6], [79.8, 65], [77, 69], [70, 68.8], [63, 70.8], [55, 73.2], [47, 74.8], [40, 75], [33, 73.4], [27.4, 69.8], [24, 65.8], [21.4, 61.2], [18.6, 57.4], [15.6, 55.6], [11, 55.5], [6.2, 54.3], [3.4, 52.7], [2.6, 51.2]],
    ohr: [[11.6, 42.4], [12.6, 36.6], [13.8, 35.2], [16.6, 38.6], [18.2, 43.4]], spitzohr: true, nase: [3.1, 49.9],
    hautR: { v: [[4.6, 5], [2.4, 3], [1.5, 1.7], [1.5, 1.9], [.9, 1.4]], h: [[6.5, 6], [3, 5.2], [1.4, 2.2], [1.4, 1.8], [.9, 1.4]], schwanz: [1.9, 1.4] },
    fussArt: 'pfote' },
  rind: { name: 'Rind', kost: 'Pflanzenfresser (Wiederkäuer)', zaehne: 32, fuss: 'Zehenspitzengänger, Paarhufer', magen: 'vier Mägen: Pansen, Netz-, Blätter-, Labmagen', darm: 'ca. 50 m', rippenZahl: 13, echte: 8, frei: 0, sternebrae: 7,
    kopf: { tmj: [14.2, 44.8], w: -.8, s: .65 }, sk: 1.25,
    hals: [[18, 42.8], [22, 46.8], [26, 50.6], [30.2, 52.8]], brust: [[32.6, 52], [38, 49.4], [44.5, 47.2], [53, 45.2], [61.7, 44.1]], lende: [[63.8, 43.7], [70, 43.3], [75.9, 43.3]], kreuz: [[77.8, 42.9], [90, 40.2]],
    n: { hals: 7, brust: 13, lende: 6, kreuz: 5, schwanz: 18 }, dorn: { brust: [[0, 8.6, .3], [.16, 9.8, .44], [.32, 9.2, .52], [.7, 5.4, .42], [1, 3.6, .1]], lende: [3.3, 0], hals: 4.6 },
    schwanz: w => [[90.9, 40], [95, 39.2], [98.2, 40.6], [99.5, 46], [99.7 + w * .1, 57], [99.5 + w * .3, 68], [99.3 + w * .5, 79]],
    schulter: { S: [31.4, 59.6], Cr: [35.2, 42], D1: [36.6, 40.4], D2: [42.4, 42.4], Ca: [43.6, 45.4] },
    vbein: { E: [39.2, 67.2], C: [37.2, 81], F: [36, 89.4], Z: [32.6, 95.2] },
    becken: { TC: [77.4, 41.4], H: [88.9, 48.6], TI: [95.4, 43.6], k: 1.3, fl: 1 },
    hbein: { K: [79.4, 63.4], T: [88, 78.6], CT: [91.2, 74.2], F: [87.2, 89.6], Z: [83.6, 95.2] },
    brustbein: [[29.8, 66.9], [45.2, 70.9]], knorpel: [[30.6, 64.6], [36, 67.6], [43, 68.6], [50, 67.8], [57, 65.6], [63.5, 62], [68.6, 57.6], [71.4, 53]],
    rumpf: { xa: 30.5, xp: 88, oben: [[30.5, 54.6], [38, 51.6], [44.5, 49.4], [53, 47.4], [62, 46.3], [70, 45.6], [76, 45.6], [82, 45.2], [88, 44.6]], unten: [[30.5, 66.4], [36, 70.4], [45, 72], [54, 73], [64, 74.2], [72, 73.4], [78, 70.6], [83, 64.5], [86.5, 57], [88, 52.5]], zf: [.51, .2, .25] },
    haut: [[.7, 62.8], [.4, 59.8], [1, 56.4], [2.6, 52], [4.8, 47.4], [7.2, 42.8], [9.8, 38.8], [12.4, 36.8], [15, 37.4], [18, 39.2], [22, 40.4], [28, 39.6], [35, 37.4], [42, 37.4], [52, 39.6], [62, 40.6], [72, 40], [80, 38.4], [88, 37.4], [93.6, 38.4], [97, 41.4], [98.4, 46.6], [97.6, 53], [95.6, 60], [92, 66.5], [86, 72.5], [80, 76.4], [74, 76.6], [66, 75.4], [56, 74.4], [46, 73.8], [38, 74], [32, 72.6], [28, 68.2], [25.6, 63.2], [24, 58.6], [22.6, 54.6], [20.4, 52.6], [17.4, 55.8], [13.6, 60], [9.6, 63.6], [5, 65.8], [2.2, 65.2], [.9, 64.2]],
    ohr: [[15, 40.4], [19.4, 40.2], [23.4, 41.6], [23.2, 43.4], [19, 43.2], [15.6, 42.2]], nase: [1.5, 61.6],
    hautR: { v: [[7, 7], [3.6, 4.2], [2.2, 2.4], [2.2, 2.5], [1.8, 2.1]], h: [[8, 7.5], [4.4, 6.6], [2.2, 3.4], [2.2, 2.5], [1.8, 2.1]], schwanz: [1.5, .8] },
    fussArt: 'huf' },
  schwein: { name: 'Schwein', kost: 'Allesfresser', zaehne: 44, fuss: 'Zehenspitzengänger, Paarhufer', magen: 'einfacher Magen', darm: 'ca. 20 m', rippenZahl: 14, echte: 7, frei: 1, sternebrae: 6,
    kopf: { tmj: [18, 55.2], w: -.4, s: .6 }, sk: 1.05,
    hals: [[23.9, 55], [26.3, 56.3], [28.4, 57.5], [30.2, 58.4]], brust: [[31.6, 58.4], [36, 56], [42, 54.4], [50, 53.4], [58.5, 53]], lende: [[60.4, 53], [66.5, 52.8], [73.4, 53.4]], kreuz: [[75, 53.6], [81.6, 55.2]],
    n: { hals: 7, brust: 14, lende: 6, kreuz: 4, schwanz: 20 }, dorn: { brust: [[0, 6.2, .22], [.2, 6.5, .3], [.6, 4.2, .3], [1, 3, .05]], lende: [2.9, -.06], hals: 3.2 },
    schwanz: w => [[82.6, 55.4], [85.6, 55.2], [88.4, 55.8 + w * .1], [90.2, 57.6 + w * .15], [90.4, 60 + w * .1], [89, 61.2], [87.8, 60.2], [88.4, 58.8], [89.6, 59]], /* Ringelschwanz hängt hinter dem Gesäß */
    schulter: { S: [30.6, 69.4], Cr: [33.4, 56.6], D1: [34.8, 54.6], D2: [39.8, 55.2], Ca: [40.8, 58] },
    vbein: { E: [36.8, 77.2], C: [35.6, 86], F: [34.8, 91.2], Z: [32.6, 95.2], AK: [37, 93.3] },
    becken: { TC: [72.6, 50.8], H: [80.2, 60.4], TI: [86.6, 58.2], k: 1.1, fl: 1.15 },
    hbein: { K: [74.6, 72.6], T: [83, 83.4], CT: [85.3, 80], F: [82, 91.2], Z: [79.8, 95.2], AK: [84.2, 93.3] },
    brustbein: [[29.4, 73.8], [44, 79.4]], knorpel: [[29.6, 71], [34.6, 75.4], [41, 77.4], [48, 77.2], [55, 75], [61, 71.4], [65.4, 67], [67.6, 62.4]],
    rumpf: { xa: 30, xp: 80, oben: [[30, 60.6], [36, 58], [42, 56.4], [50, 55.4], [58.5, 55], [66.5, 54.8], [73.5, 55.4], [80, 56.6]], unten: [[30, 73.6], [36, 77.6], [44, 79.8], [52, 81.2], [60, 81.6], [67, 80.2], [73, 76.6], [77.5, 70.4], [80, 64.6]], zf: [.54, .19, .28] },
    haut: [[1, 60.4], [2.4, 59.6], [6, 57.8], [11, 55], [15, 52.2], [18, 49.2], [21, 47.6], [26, 47], [33, 46.4], [42, 45.6], [52, 45.2], [62, 45.4], [71, 46.4], [78, 48.6], [83.6, 52.2], [86.8, 57], [87.8, 63], [86.6, 70], [83.6, 75.4], [78, 79.6], [70, 82.4], [60, 83.4], [50, 83], [42, 81.8], [35, 80.6], [29, 77.8], [24.6, 73.4], [20.6, 69.4], [15.6, 68.8], [10.6, 68], [5.4, 66.8], [2.2, 65.8], [1, 64.6]],
    ohr: [[19.6, 49.4], [17.4, 44.6], [15, 42.8], [13.6, 44.6], [15.4, 49.8], [17.4, 52.4], [20.4, 51.8]], nase: [1.3, 62.5],
    hautR: { v: [[7, 7], [3.4, 4], [2, 2.3], [2, 2.4], [1.6, 1.9]], h: [[8, 7.5], [4, 6], [2, 3], [2, 2.4], [1.6, 1.9]], schwanz: [1, .5] },
    fussArt: 'huf' }
};
// Kopfhaltung: Kopf mit Haut, Ohr und Nase verschieben; die Haut am Hals geht weich über (Gewicht nach x und y).
// Hund: Halswirbelsäule etwa im 45°-Winkel statt fast senkrecht; Schwein: kurzer, kräftiger Hals, der Kopf sitzt fast am Rumpf.
const kopfVersatz = (a, dx, dy, xa, xb, ya, yb) => { const g = p => Math.max(0, Math.min(1, (xb - p[0]) / (xb - xa))) * Math.max(0, Math.min(1, (yb - p[1]) / (yb - ya)));
  a.haut = a.haut.map(p => { const k = g(p); return [p[0] + dx * k, p[1] + dy * k]; }); a.ohr = a.ohr.map(p => [p[0] + dx, p[1] + dy]); a.nase = [a.nase[0] + dx, a.nase[1] + dy]; a.kopf.tmj = [a.kopf.tmj[0] + dx, a.kopf.tmj[1] + dy]; };
kopfVersatz(ART.hund, -3, 1, 22.5, 31, 40, 48); kopfVersatz(ART.schwein, 2.6, .3, 22, 30, 69, 74);
// Schädel: ob = Hirn- und Gesichtsschädel mit Oberkiefer, uk = Unterkiefer (Punkte mit drittem Wert 1 = scharfe Ecke), orb = Augenhöhle [x, y, rx, ry, Drehung],
// grube = Tiefe hinter dem Jochbogen (Schläfengrube), joch = Jochbogen, kau = Kaumuskelgrube am Unterkieferast, Zähne [Typ, x, Zahnfach-y, Breite, Höhe, Form]
const SCH = {
  hund: { ob: [[-24.8, 3.1], [-25.1, 2.2], [-24.7, 1.2], [-23.9, .2], [-23, -.6], [-22.8, -.8, 1], [-20, -2.2], [-16.6, -3.6], [-14.4, -4.6], [-13.1, -5.5], [-12, -7], [-11, -8.7], [-9.6, -9.9], [-7.4, -10.7], [-4, -11.1], [0, -11.2], [3.7, -10.9], [5.6, -10.3], [6.9, -9.2], [8, -7.6, 1], [7.8, -5.4], [7.3, -3.6], [7.2, -2.2], [6.6, -1], [5.8, -.4], [5.4, .9], [4.6, .6], [4.4, 1.4], [3.4, 1.7], [2.4, 1.2], [1.5, .9], [.6, .8], [-.4, .2], [-2, .6], [-4.4, 1.8], [-5.6, 2.6], [-6.4, 3], [-8, 3.05], [-12, 3.1], [-17, 3.1], [-21, 3.1], [-23.6, 3.1]],
    orb: [-10, -5.7, 2.4, 2.55, -.15], grube: [[-12.3, -4.4], [-12.2, -7], [-10.6, -8.6], [-8, -8.4], [-5, -7.6], [-2, -6.6], [.6, -5], [2, -3.2], [1, -2.4], [-3, -3.4], [-7, -3.4], [-10.5, -2.6]],
    joch: [[-13, -1], [-13.6, -2.7], [-12.9, -4.1], [-10.5, -3.6], [-8.4, -3.9], [-7.3, -5], [-6.6, -5.1], [-6.2, -4.4], [-4, -4.5], [-1.4, -4.2], [.8, -3.5], [2.4, -2.6], [3, -1.2], [1.6, -.2], [.2, -1.5], [-1.6, -2.7], [-4, -3.2], [-6.5, -3], [-9, -2.5], [-11.2, -1.4]], jo: [2, 11, 13, 19], woelb: [1.5, -7, 4.6, 3.1],
    stirn: [[-9.4, -9.7], [-7.4, -9.7], [-6.8, -7.6], [-7.4, -7.2], [-8.4, -8.4]], nase: [[-24.7, 1.2], [-23.9, .2], [-22.9, -.65], [-22.4, .4], [-23.2, 1.6], [-24.2, 2]], loch: [-15.6, -.3],
    naht: [[[-13.2, -5.4], [-14.6, -2.6], [-13.6, .6]], [[-22.6, -.5], [-19, .2], [-16.6, -.4]], [[-3, -11], [-2.4, -8], [-.4, -5.4]]], kamm: [[-3, -11.05], [3.7, -10.8], [6.9, -9.1], [7.9, -7.6]], nacken: [[7.6, -7.4], [6.2, -5.4], [4.4, -3.4], [3.4, -2]], bulla: [3.5, .6, 1.4, 1.15], kond: [6.6, -1.6, .95, 1.3, .3],
    uk: [[-24, 4.4], [-24.5, 5.4], [-23.8, 6.5], [-21, 7], [-17, 7.2], [-12, 7.4], [-7, 7.5], [-3.4, 7.2], [-1.4, 6.4], [0, 5], [1.2, 4.4], [2.6, 4.2, 1], [1.9, 3.2], [1.2, 2.4], [1.4, 1], [1.6, 0], [1.2, -.6], [.2, -.5], [-.8, .6], [-1.6, -1.4], [-2.2, -4], [-3.4, -6.5], [-4.8, -6.7], [-5.6, -5], [-6, -2], [-6.4, 1.4], [-6.8, 4], [-7.2, 4.6], [-9, 4.6], [-14, 4.6], [-19, 4.6], [-22.4, 4.5]],
    kau: [[-5.4, -4], [-2.8, -3], [-.4, 1], [.6, 3.8], [-1.6, 6.4], [-5, 6.4], [-6.2, 3]], kinn: [[-21.4, 5.9], [-18.6, 6.1]],
    oz: [['S', -24.4, 3, .55, 1, 'meissel'], ['S', -23.8, 3, .6, 1.1, 'meissel'], ['S', -23, 3.05, .75, 1.4, 'meissel'], ['E', -21, 3.05, 1.5, 3, 'kegel'], ['V', -18.8, 3.05, .9, .8, 'spitz'], ['V', -17, 3.05, 1.6, 1.2, 'spitz'], ['V', -14.6, 3.1, 1.9, 1.4, 'spitz'], ['R', -11.5, 3.1, 3.2, 1.8, 'reiss'], ['B', -8.7, 3.1, 2.2, 1.2, 'hoecker'], ['B', -7.1, 3.05, 1.3, .8, 'hoecker']],
    uz: [['S', -23.9, 4.4, .5, .9, 'meissel'], ['S', -23.4, 4.45, .5, 1, 'meissel'], ['S', -22.9, 4.5, .6, 1.1, 'meissel'], ['E', -22.3, 4.55, 1.35, 2.8, 'kegel'], ['V', -20, 4.6, .8, .7, 'spitz'], ['V', -18.3, 4.6, 1.4, 1.1, 'spitz'], ['V', -16.3, 4.6, 1.7, 1.3, 'spitz'], ['V', -14, 4.6, 1.9, 1.5, 'spitz'], ['R', -10.8, 4.6, 3.6, 2.1, 'reiss'], ['B', -8.2, 4.6, 1.5, .9, 'hoecker'], ['B', -7.4, 4.6, .9, .6, 'hoecker']],
    hirn: { g: [.6, -6.6, 4.8, 3.2, -.12], k: [5.5, -4.4, 1.7, 1.9], b: [-4.9, -5.3, 1.1, .85] }, rachen: [1.6, 4.4], kehle: [3.2, 7] },
  katze: { ob: [[-13.4, 1.9], [-13.7, 1], [-13.3, 0], [-12.6, -1.2, 1], [-11.4, -2.6], [-10, -4.2], [-8.4, -5.8], [-6.4, -7.2], [-3.8, -8.2], [-.8, -8.6], [2.2, -8.3], [4.4, -7.2], [5.8, -5.5], [6.3, -3.6], [6.1, -2], [5.8, -.8], [5, .2], [4.2, 1], [3.6, 2.2], [2.4, 2.6], [1.2, 2], [.6, 1], [-.4, .5], [-2, 1], [-3.4, 1.7], [-4.4, 2], [-6, 1.95], [-9, 1.9], [-11.5, 1.9]],
    orb: [-6.6, -3.3, 2.6, 2.6, 0], grube: [[-9, -2], [-9.1, -5], [-7, -6.3], [-4.4, -6.2], [-2, -5.4], [.6, -4.2], [1.8, -2.6], [.6, -1.4], [-3, -1.2], [-7, -.8], [-8.8, -1]],
    joch: [[-10, -.4], [-9.4, -1.4], [-8, -1], [-6.4, -.7], [-4.9, -1.1], [-4.3, -2.9], [-3.8, -3.3], [-3.4, -1.8], [-1.4, -2], [.6, -1.9], [1.8, -1.1], [1.6, -.1], [.2, -.5], [-2, -.2], [-4.5, .6], [-7, .7], [-9, .3]], jo: [1, 10, 11, 16], woelb: [.8, -5, 4.6, 3.3],
    stirn: [[-5, -7], [-3.6, -7], [-3.4, -4.9], [-3.9, -4.3], [-4.5, -5.4]], nase: [[-13.3, 0], [-12.9, -.7], [-12.5, -1.1], [-12.2, -.2], [-12.6, .8], [-13.1, 1]], loch: [-10, -.6],
    naht: [[[-8.6, -5.6], [-9.4, -3.6], [-9.2, -1.8]], [[-2.4, -8.4], [-1.4, -6], [.6, -3.8]]], kamm: null, nacken: [[5.6, -5.4], [4.6, -3.6], [3.4, -2.2], [2.8, -1.2]], bulla: [2.3, 1.5, 1.4, 1.1], kond: [5.2, -.5, .8, 1, .3],
    uk: [[-12.9, 3], [-13.2, 3.9], [-12.6, 5], [-10.5, 5.6], [-7, 5.9], [-3.5, 5.8], [-.8, 5.4], [.8, 5.4], [2.2, 5, 1], [1.6, 4], [1, 3], [1.2, 1.4], [1.5, .3], [1.1, -.5], [.1, -.4], [-.6, .6], [-1.2, -1.4], [-1.5, -3.6], [-2.2, -5.2], [-3.4, -5.2], [-4, -3.4], [-4.4, -1], [-4.8, 1.6], [-5.2, 3.2], [-8, 3.2], [-11, 3.2], [-12.4, 3.1]],
    kau: [[-3.9, -2.6], [-1.8, -2.1], [.2, 1.4], [.5, 4], [-1.6, 5], [-4.2, 4.6], [-4.7, 2]], kinn: [[-11.4, 4.6]],
    oz: [['S', -13.2, 1.8, .42, .7, 'meissel'], ['S', -12.75, 1.85, .42, .75, 'meissel'], ['S', -12.25, 1.85, .5, .9, 'meissel'], ['E', -10.9, 1.9, 1.05, 2.9, 'kegel'], ['V', -9.3, 1.9, .5, .45, 'spitz'], ['V', -7.9, 1.9, 1.5, 1.2, 'spitz'], ['R', -5.7, 1.95, 2.5, 1.7, 'reiss'], ['B', -4.1, 1.95, .6, .45, 'hoecker']],
    uz: [['S', -12.8, 3.05, .38, .65, 'meissel'], ['S', -12.4, 3.1, .38, .65, 'meissel'], ['S', -12, 3.1, .4, .7, 'meissel'], ['E', -11.5, 3.15, .95, 2.5, 'kegel'], ['V', -8.8, 3.2, 1.2, 1, 'spitz'], ['V', -7.2, 3.2, 1.4, 1.2, 'spitz'], ['R', -5.2, 3.2, 2.2, 1.6, 'reiss']],
    hirn: { g: [.4, -4.8, 4.3, 2.9, -.08], k: [4.3, -3.2, 1.4, 1.5], b: [-4, -4.4, .8, .7] }, rachen: [1.4, 3.2], kehle: [2.6, 5] },
  /* Rind: Proportionen (Augenhöhle über den letzten Backenzähnen, hohes Kiefergelenk, breiter Unterkieferast, freie Nasenbeinspitze, flacher Zwischenkiefer) geprüft an Ellenberger/Baum/Dittrich (gemeinfrei) und Fotos echter Schädel */
  rind: { ob: [[-31, 5.9], [-31.2, 5.5], [-30.9, 5.2], [-29.6, 4.2], [-27.9, 3.1], [-26.4, 2.4], [-24.7, 1.6], [-23.3, .9], [-22.1, .3], [-21.4, -.2], [-21.1, -.5, 1], [-21.9, -.6], [-23, -.7], [-24.2, -.8, 1], [-23.3, -1.2], [-21.8, -1.9], [-19.6, -2.8], [-16.3, -4.3], [-13, -5.6], [-10, -6.9], [-8.2, -7.6], [-6.5, -8], [-3.8, -8.5], [-1.2, -8.8], [1.4, -9], [3.1, -9.1], [4.5, -9], [5.6, -8.6], [6.4, -7.7], [6.6, -6.6], [6.6, -5.5], [6.3, -3.9], [5.9, -2.2], [5.6, -.6], [5.9, .3], [5.9, 1.1], [5.4, 1.8], [4.8, 2], [4.5, 3.1], [4.1, 4.1, 1], [3.7, 3.1], [3.4, 2.2], [2.6, 1.8], [1.9, 2.2], [1.3, 1.6], [.5, .5], [-.3, 0], [-1.2, .5], [-2.5, 1.6], [-4.1, 2.9], [-5.6, 4.2], [-6.6, 5.3], [-7.3, 6.2], [-8, 6.5], [-10.8, 6.4], [-15.2, 6.4], [-19.7, 6.4], [-20.9, 6.2], [-22.2, 6], [-23.9, 5.9], [-26.1, 5.9], [-28.3, 6], [-30.1, 6]],
    orb: [-8.3, -4.2, 2.4, 2.5, 0], ring: true, grube: [[-3.5, -3.8], [-3.1, -4.9], [-2.1, -5.6], [-.3, -6], [1.4, -5.9], [2.3, -5.4], [2.2, -4.5], [1.2, -3.8], [-.3, -3.1], [-1.9, -2.8], [-3.1, -3.1]],
    joch: [[-6.2, -5.2], [-6, -4.2], [-6.3, -3], [-7.1, -2.1], [-8.3, -1.8], [-9.5, -2.1], [-10.3, -3], [-11.2, -2.2], [-12.2, -1], [-13.2, .1, 1], [-11.5, .3], [-10, -.3], [-8.2, -.6], [-6.5, -.8], [-4.7, -1], [-3, -1], [-1.6, -.8], [-.5, -.3], [0, .3], [.3, -.2], [-.2, -.8], [-1.4, -1.7], [-2.5, -2], [-3.7, -2.3], [-4.3, -3.1], [-4.5, -4], [-4.3, -5], [-4, -5.8]], jo: [20, 27, 10, 18],
    stirn: null, nase: [[-21.1, -.5], [-21.9, -.5], [-21.4, -.1]], loch: [-19.6, 3.3], leiste: [[-17, 4.5], [-14.8, 2.6], [-13, .9]],
    naht: [[[-21.1, -.5], [-18.3, -1.6], [-15.2, -2.7], [-13.5, -3.2]], [[-13.9, -5.2], [-13.5, -4.3], [-13.5, -3.2], [-12.1, -3.4], [-10.6, -3.9]], [[-21.8, .1], [-22.4, 2.2], [-22.2, 4.4], [-21.2, 6.1]], [[-10.6, -3.9], [-12.1, -3.4], [-13.5, -2.2], [-12.5, -.8], [-10.5, -1.1]]], kamm: null, nacken: [[6.5, -6.4], [6.1, -3.9], [5.7, -1.5]], bulla: [2.6, 1.7, 1, .9], kond: [5.8, .7, 1, 1.4, .2],
    uk: [[-30.2, 8.3], [-29.6, 9], [-27.9, 9.3], [-25.1, 9.5], [-21.8, 10.3], [-17.6, 11.6], [-14.3, 12.3], [-11.1, 12.8], [-7.8, 12.9], [-5.2, 12.7], [-3, 11.8], [-1.1, 10.4], [.2, 8.6], [1, 6.6], [1.1, 4.4], [.9, 2.2], [.7, .8], [.6, 0], [.1, -.3], [-.5, -.1], [-1.1, -.2], [-1, -1.3], [-.6, -3.1], [-.5, -4.5], [-1, -4.7], [-1.6, -3.7], [-2.5, -2.1], [-3.8, -.3], [-5.2, 1.7], [-6, 3.9], [-6.9, 6.6], [-7.5, 8.3], [-8.2, 9.3], [-10.8, 9.3], [-15.2, 9.3], [-19.6, 9.3], [-21.8, 8.9], [-24.4, 8.3], [-26.6, 8], [-28.1, 7.8], [-29.8, 8]],
    kau: [[-3.8, 2.2], [-.2, 1], [.8, 3.9], [.5, 7.4], [-1.4, 10.3], [-4.2, 10.1], [-5.2, 6.6]], kinn: [[-26.1, 8.7]],
    oz: [['V', -19, 6.4, 1.4, 1.5, 'mahl'], ['V', -17.5, 6.4, 1.6, 1.55, 'mahl'], ['V', -15.85, 6.4, 1.7, 1.6, 'mahl'], ['B', -13.95, 6.4, 2.1, 1.65, 'mahl'], ['B', -11.75, 6.4, 2.3, 1.65, 'mahl'], ['B', -9.4, 6.4, 2.4, 1.55, 'mahl']],
    uz: [['S', -29.3, 7.95, .75, 1.7, 'schaufel'], ['S', -28.8, 7.9, .75, 1.7, 'schaufel'], ['S', -28.3, 7.85, .75, 1.6, 'schaufel'], ['S', -27.7, 7.8, .7, 1.45, 'schaufel'], ['V', -18.9, 9.3, 1.05, 1.1, 'mahl'], ['V', -17.65, 9.3, 1.4, 1.2, 'mahl'], ['V', -16.15, 9.3, 1.6, 1.3, 'mahl'], ['B', -14.3, 9.3, 2.1, 1.35, 'mahl'], ['B', -12.1, 9.3, 2.3, 1.35, 'mahl'], ['B', -9.4, 9.3, 3.1, 1.3, 'mahl']],
    platte: [[-30.9, 5.95], [-26.1, 6], [-26, 6.55], [-30.7, 6.75]], horn: { b: [4.6, -8], k: [5.8, -12.4], s: [2.3, -13.6] },
    hirn: { g: [1.4, -4.3, 3.3, 2.2, -.1], k: [4.5, -2.5, 1.3, 1.3], b: [-2.3, -3.6, .8, .6] }, rachen: [2.6, 7.4], kehle: [4.4, 10.6] },
  schwein: { ob: [[-30, 3.2], [-30.4, 2], [-30.2, .2], [-29.2, -1.6], [-27.6, -2.2], [-24, -2.5], [-20, -2.7], [-16, -3], [-12, -3.6], [-9, -4.6], [-6, -6.1], [-3, -7.8], [0, -9.2], [2.6, -10.2], [5, -10.7, 1], [5.5, -9.6], [4.7, -7], [4, -4.4], [4.2, -2.6], [4.8, -1.2], [4.4, -.2], [3.6, .6], [3.8, 2.6], [3.4, 4.8, 1], [2.6, 3], [2, 1.6], [1, 1.2], [-.4, .6], [-2, 1.6], [-3.6, 2.8], [-5.2, 3.5], [-8, 3.5], [-12, 3.5], [-17, 3.5], [-21, 3.4], [-24.6, 3.1], [-27.8, 3.2]],
    orb: [-4.4, -3.6, 1.9, 1.85, -.2], grube: [[-6.2, -2.6], [-6, -5], [-4, -6], [-1.6, -5.6], [1.2, -4.6], [2.6, -3], [2.2, -1.2], [.4, -.6], [-2.6, -1], [-5, -1.4]],
    joch: [[-10, -.4], [-9.6, -1.3], [-8, -2], [-6, -1.9], [-4, -1.7], [-2.9, -2.7], [-2.2, -2.7], [-1.6, -1.4], [-.2, -1], [1.3, -.6], [1.4, .6], [0, .9], [-2, 1.4], [-4.6, 1.6], [-7, 1.3], [-9, .4]], jo: [1, 9, 10, 15], woelb: [1, -5.4, 3.2, 2.8],
    stirn: [[-3.6, -6.3], [-2.2, -6.1], [-1.9, -4.6], [-2.5, -4.2], [-3, -5.2]], nase: [[-30.2, .8], [-29.6, -.4], [-28.6, -.9], [-28.8, .5], [-29.4, 1.4]], loch: [-16.4, .6],
    naht: [[[-12, -3.9], [-13.6, 0], [-17, 3]], [[-27.6, -1.6], [-23, -.4], [-19.6, .2]], [[-.6, -8], [0, -6], [1.6, -4.4]]], kamm: [[0, -9.1], [2.6, -10.1], [5, -10.6]], nacken: [[4.8, -10.2], [3.6, -6.8], [3, -4], [3, -2]], ruessel: [[-30.7, -1.5], [-31.8, -1.3], [-32.3, -.1], [-31.8, .9], [-30.8, .7], [-30.5, -.4]], bulla: [2, 1.9, .85, 1], kond: [4.4, -.9, .85, 1.15, .2],
    uk: [[-29.4, 5.2], [-30.4, 6], [-29.8, 7.2], [-27, 8], [-22, 8.3], [-17, 8.5], [-12, 8.8], [-7, 9.3], [-3, 9.8], [.4, 9.8], [2.8, 8.6], [3.4, 6.2], [3, 3.6], [2.4, 1.6], [1.8, .1], [1.2, -.5], [.2, -.4], [-.4, .4], [-.9, -1.2], [-1.5, -2.8], [-2.6, -2.8], [-3.4, -.6], [-4.2, 2.2], [-5, 4.6], [-5.6, 5.5], [-9, 5.5], [-14, 5.5], [-20, 5.4], [-24, 5.3], [-27.6, 5.2]],
    kau: [[-3, -.4], [-.2, .4], [2, 4], [2.2, 7.6], [-.4, 9], [-4, 8.4], [-4.6, 4.6]], kinn: [[-25.6, 7], [-22.6, 7.3]],
    oz: [['S', -29.5, 2.9, .8, 1.1, 'meissel'], ['S', -28.4, 3, .7, .9, 'meissel'], ['S', -27, 3.05, .6, .7, 'meissel'], ['E', -23.4, 3.15, 1.3, 2.3, 'hauerO'], ['V', -20.8, 3.3, .8, .7, 'spitz'], ['V', -19, 3.4, 1.5, 1, 'hoecker'], ['V', -17, 3.4, 1.7, 1.05, 'hoecker'], ['V', -14.9, 3.45, 1.8, 1.05, 'hoecker'], ['B', -12.4, 3.5, 2.2, 1.05, 'hoecker'], ['B', -9.7, 3.5, 2.6, 1.05, 'hoecker'], ['B', -6.9, 3.5, 2.8, 1, 'hoecker']],
    uz: [['S', -30.1, 5.4, .7, 1.5, 'schaufel'], ['S', -29.4, 5.4, .7, 1.5, 'schaufel'], ['S', -28.6, 5.4, .7, 1.3, 'schaufel'], ['E', -24.9, 5.3, 1.5, 4.4, 'hauerU'], ['V', -21.6, 5.4, .8, .7, 'spitz'], ['V', -19.6, 5.5, 1.5, 1, 'hoecker'], ['V', -17.6, 5.5, 1.7, 1, 'hoecker'], ['V', -15.4, 5.5, 1.8, 1, 'hoecker'], ['B', -12.7, 5.5, 2.2, 1.05, 'hoecker'], ['B', -9.9, 5.5, 2.6, 1.05, 'hoecker'], ['B', -7, 5.5, 2.8, 1.05, 'hoecker']],
    hirn: { g: [.6, -3.6, 3.4, 2.2, -.25], k: [3.2, -2, 1.2, 1.2], b: [-2.6, -2.8, .7, .6] }, rachen: [2.4, 4.8], kehle: [4, 7.6] }
};
// Knochenformen: Punkte [t, a, s, Ecke] – t = Anteil der Strecke Gelenk → Gelenk, a = Verschiebung längs, s = quer (plus = nach hinten), beide in Knocheneinheiten
const FORM = {
  oberarm: [[0, -1.5, -1.6], [0, -2.1, -.8], [0, -1.4, .05], [0, -1.65, 1], [0, -.9, 2.1], [0, .4, 2.25], [0, 1.8, 1.4], [.3, 0, .95], [.55, 0, .62], [.8, 0, .72], [1, -1.5, 1.45], [1, -.2, 1.6], [1, .9, .9], [1, 1.25, -.2], [1, .8, -1.2], [1, -.4, -1.35], [.85, 0, -.9], [.62, 0, -.98], [.4, 0, -1.2], [.22, 0, -1.5], [.08, 0, -1.7]],
  speiche: [[0, 1.2, -1.3], [0, 1.15, .65], [0, 2.1, .7], [.3, 0, .3], [.7, 0, .36], [.92, 0, .8], [1, -.75, .9], [1, -.7, -1], [.92, 0, -1.02], [.7, 0, -.8], [.3, 0, -.9], [.08, 0, -1.25]],
  elle: [[0, -2.9, .8], [0, -3.4, 1.7], [0, -2.7, 2.6], [0, 0, 2.2], [.25, 0, 1.4], [.6, 0, 1.05], [.92, 0, .98], [1, .2, 1.05], [1, .5, .5], [1, -.2, .3], [.6, 0, .4], [.25, 0, .55], [.06, 0, .7], [0, 1, .6], [0, .1, 1.3], [0, -1.2, 1.05], [0, -1.7, .35, 1]],
  oberschenkel: [[0, -1.2, -.9], [0, -.6, -1.7], [0, .6, -1.6], [0, 1.5, -1], [.3, 0, -.86], [.6, 0, -.8], [.82, 0, -.95], [1, -2.7, -1.5], [1, -1.5, -1.95], [1, -.6, -1.55], [1, 0, -.6], [1, 0, .5], [1, -.4, 1.7], [1, -1.6, 2.15], [1, -2.6, 1.5], [.8, 0, .8], [.5, 0, .7], [.25, 0, .86], [.1, 0, 1.4], [0, 0, 1.75], [0, -1.3, 1.65], [0, -2.1, .9], [0, -1.95, .1]],
  schienbein: [[0, .15, -1.5], [0, .95, -2.05], [.12, 0, -1.65], [.3, 0, -1.02], [.6, 0, -.66], [.88, 0, -.72], [1, -.6, -1], [1, 0, -.6], [1, .1, .5], [1, -.6, .98], [.85, 0, .6], [.55, 0, .56], [.25, 0, .82], [.08, 0, 1.5], [0, .2, 1.85], [0, .05, .6]],
  /* Becken: ['i' = Darmbein (längs Hüftpfanne → Darmbeinkamm) | 's' = Sitzbein (längs Hüftpfanne → Sitzbeinhöcker), Anteil, quer (plus = zum Rücken)] */
  becken: [['i', .93, -2.2], ['i', 1.06, -1.3], ['i', 1.12, 0], ['i', 1.08, 1.5], ['i', .96, 2.2], ['i', .78, 2.1], ['i', .55, 1.5], ['i', .3, 1.2], ['i', .08, 1.5], ['s', .2, 1.35], ['s', .5, 1.05], ['s', .82, 1.15], ['s', 1.03, .9], ['s', 1.1, -.2], ['s', 1, -1.6], ['s', .7, -2.2], ['s', .35, -2.5], ['s', 0, -2.5], ['i', .14, -2.2], ['i', .34, -1.3], ['i', .6, -1.35], ['i', .8, -1.9]]
};
// Organe in Rumpf-Koordinaten: u = 0 vorn am Brusteingang … 1 am Beckeneingang, v = 0 unter der Wirbelsäule … 1 an der Bauchwand
const OUV = {
  lunge: [[.07, .3], [.1, .1], [.2, .05], [.35, .05], [.5, .08], [.555, .15], [.47, .34], [.4, .52], [.36, .68], [.3, .62], [.25, .5], [.2, .56], [.15, .66], [.09, .6], [.06, .45]],
  herz: [[.14, .5], [.19, .42], [.26, .43], [.31, .52], [.325, .68], [.31, .82], [.28, .93], [.24, .9], [.18, .78], [.14, .64]],
  leber: [[.4, .2], [.47, .14], [.53, .2], [.535, .36], [.5, .5], [.49, .66], [.46, .84], [.4, .97], [.33, .96], [.32, .8], [.34, .62], [.37, .42]],
  magen: [[.47, .26], [.53, .2], [.6, .24], [.64, .38], [.63, .54], [.58, .68], [.52, .74], [.48, .68], [.5, .56], [.49, .42]],
  milz: [[.62, .3], [.66, .34], [.67, .52], [.65, .72], [.61, .82], [.59, .7], [.61, .5]],
  pansen: [[.43, .2], [.52, .12], [.68, .1], [.84, .13], [.93, .22], [.95, .42], [.93, .64], [.86, .8], [.72, .86], [.58, .84], [.5, .76], [.47, .58], [.44, .4]],
  netzmagen: [[.33, .58], [.39, .52], [.45, .58], [.47, .74], [.44, .88], [.37, .92], [.32, .82], [.31, .68]],
  labmagen: [[.45, .9], [.52, .86], [.62, .88], [.72, .93], [.75, .98], [.66, 1], [.52, .995], [.45, .97]]
};

// Teile: [id, Gruppe, Name, Markierfarbe, Ebene, Aufgabe]
const TEILE = [
  ['oberkiefer', 'Schädel', 'Schädel mit Oberkiefer', '#facc15', 'skelett', 'Hirnschädel schützt das Gehirn; im Gesichtsschädel liegen Augenhöhlen, Nasenhöhle und der Oberkiefer mit den oberen Zähnen'],
  ['unterkiefer', 'Schädel', 'Unterkiefer', '#a3a3a3', 'skelett', 'einziger beweglicher Schädelknochen, trägt die unteren Zähne'],
  ['horn', 'Schädel', 'Hornzapfen mit Horn', '#78716c', 'skelett', 'Knochenzapfen am Stirnbein, überzogen von einer Hornscheide; das Horn wächst ein Leben lang'],
  ['schneide', 'Schädel', 'Schneidezähne', '#22c55e', 'skelett', 'Fleisch von Knochen abnagen, Fellpflege'],
  ['fang', 'Schädel', 'Eckzähne (Fangzähne)', '#ef4444', 'skelett', 'lang und spitz: Beute packen und festhalten'],
  ['backen', 'Schädel', 'Backenzähne', '#2563eb', 'skelett', 'spitz und scharfkantig: zerschneiden und zerquetschen die Nahrung'],
  ['reiss', 'Schädel', 'Reißzähne', '#f43f5e', 'skelett', 'größte Backenzähne: schneiden Fleisch wie eine Schere (Scherengebiss)'],
  ['kauplatte', 'Schädel', 'Kauplatte', '#a16207', 'skelett', 'verhornte Platte im Oberkiefer statt der oberen Schneidezähne'],
  ['wirbel', 'Rumpf', 'Wirbelsäule', '#db2777', 'skelett', 'Achse des Körpers, schützt das Rückenmark: 7 Hals-, Brust-, Lenden-, Kreuzbein- und Schwanzwirbel'],
  ['rippen', 'Rumpf', 'Rippen mit Rippenknorpel', '#eab308', 'skelett', '13 Rippenpaare; unten setzt Rippenknorpel an, der zum Brustbein führt – der Brustkorb schützt Herz und Lunge'],
  ['brustbein', 'Rumpf', 'Brustbein', '#f97316', 'skelett', 'vorn am Brustkorb; mit den Rippen über Knorpel verbunden'],
  ['schulter', 'Vorderbein', 'Schulterblatt', '#16a34a', 'skelett', 'verbindet Vorderbein und Rumpf nur mit Muskeln – ein festes Schlüsselbein fehlt; außen verläuft die Schultergräte'],
  ['becken', 'Hinterbein', 'Becken', '#166534', 'skelett', 'Darmbein, Sitzbein und Schambein sind verwachsen; verbindet Wirbelsäule und Hinterbeine – in der Hüftpfanne sitzt der Kopf des Oberschenkelknochens'],
  ['oberarm', 'Vorderbein', 'Oberarmknochen', '#22d3ee', 'skelett', 'oben der Gelenkkopf (Kugelgelenk zum Schulterblatt), unten die Gelenkrolle (Scharniergelenk am Ellenbogen)'],
  ['unterarm', 'Vorderbein', 'Elle und Speiche', '#3b82f6', 'skelett', 'zwei Knochen; die Elle bildet hinten den Ellenbogenhöcker'],
  ['vorderfuss', 'Vorderbein', 'Handwurzel, Mittelhand, Zehen', '#a855f7', 'skelett', 'der Hund läuft auf den Zehen (Zehengänger); die Daumenkralle berührt den Boden nicht'],
  ['krallen', 'Vorderbein', 'Krallen', '#64748b', 'skelett', 'nicht einziehbar – geben Halt beim Laufen und Graben'],
  ['hufe', 'Vorderbein', 'Klauen (Paarhufer)', '#78350f', 'skelett', 'Zehenspitzengänger: die 3. und 4. Zehe tragen je eine Klaue aus Horn; die Afterklauen sind klein'],
  ['oberschenkel', 'Hinterbein', 'Oberschenkelknochen', '#14b8a6', 'skelett', 'Kugelgelenk zum Becken (Hüftgelenk), unten das Kniegelenk'],
  ['knie', 'Hinterbein', 'Kniescheibe', '#0ea5e9', 'skelett', 'liegt in der Sehne vor dem Kniegelenk'],
  ['unterschenkel', 'Hinterbein', 'Schienbein und Wadenbein', '#6366f1', 'skelett', 'zwischen Knie- und Sprunggelenk; das Wadenbein ist dünn'],
  ['hinterfuss', 'Hinterbein', 'Fußwurzel, Mittelfuß, Zehen', '#c026d3', 'skelett', 'das Fersenbein ragt nach hinten oben (Sprunggelenk, „Hacke“); das Tier läuft auf den Zehen'],
  // innere Organe
  ['luftroehre', 'Atmung', 'Luftröhre', '#fde047', 'organe', 'leitet die Atemluft vom Kehlkopf zur Lunge; Knorpelspangen halten sie offen'],
  ['lunge', 'Atmung', 'Lunge', '#e11d48', 'organe', 'Gasaustausch: Sauerstoff ins Blut, Kohlenstoffdioxid hinaus'],
  ['zwerchfell', 'Atmung', 'Zwerchfell', '#be123c', 'organe', 'Muskelplatte zwischen Brust- und Bauchhöhle; zieht sie sich zusammen, strömt Luft in die Lunge'],
  ['herz', 'Blutkreislauf', 'Herz', '#f59e0b', 'organe', 'pumpt das Blut durch den Körper (Ruhepuls beim Hund ca. 70–120 Schläge pro Minute)'],
  ['gefaesse', 'Blutkreislauf', 'Blutgefäße', '#9333ea', 'organe', 'Arterien (rot) führen Blut vom Herzen weg, Venen (blau) zum Herzen hin'],
  ['speiseroehre', 'Verdauung', 'Speiseröhre', '#059669', 'organe', 'Muskelschlauch: befördert die Nahrung durch das Zwerchfell in den Magen'],
  ['magen', 'Verdauung', 'Magen', '#312e81', 'organe', 'speichert die Nahrung; Magensaft (Säure, Enzyme) zersetzt Eiweiß'],
  ['netzmagen', 'Verdauung', 'Netzmagen', '#0d9488', 'organe', 'wabenartige Innenwand; formt Futterballen, die zum Wiederkäuen ins Maul zurückkommen'],
  ['pansen', 'Verdauung', 'Pansen', '#65a30d', 'organe', 'größter Magenteil (bis etwa 200 Liter): Bakterien zersetzen hier die Pflanzenfasern (Zellulose)'],
  ['blaettermagen', 'Verdauung', 'Blättermagen', '#7c3aed', 'organe', 'entzieht dem Nahrungsbrei Wasser'],
  ['labmagen', 'Verdauung', 'Labmagen', '#db2777', 'organe', 'der eigentliche Magen mit Magensaft – wie beim Menschen'],
  ['leber', 'Verdauung', 'Leber', '#84cc16', 'organe', 'größte Drüse: bildet Galle, speichert Nährstoffe, entgiftet'],
  ['galle', 'Verdauung', 'Gallenblase', '#14532d', 'organe', 'speichert Gallenflüssigkeit für die Fettverdauung'],
  ['pankreas', 'Verdauung', 'Bauchspeicheldrüse', '#fbbf24', 'organe', 'bildet Verdauungssäfte und das Hormon Insulin'],
  ['milz', 'Verdauung', 'Milz', '#ea580c', 'organe', 'Teil der Abwehr; baut alte rote Blutkörperchen ab'],
  ['darm', 'Verdauung', 'Darm', '#f472b6', 'organe', 'Dünndarm: Nährstoffe gelangen ins Blut; Dickdarm: Wasser wird entzogen'],
  ['nieren', 'Ausscheidung', 'Nieren', '#6366f1', 'organe', 'filtern das Blut und bilden den Harn'],
  ['harnleiter', 'Ausscheidung', 'Harnleiter', '#365314', 'organe', 'leiten den Harn zur Blase'],
  ['harnblase', 'Ausscheidung', 'Harnblase', '#facc15', 'organe', 'sammelt den Harn'],
  // Nervensystem
  ['gehirn', 'Nervensystem', 'Gehirn', '#fde68a', 'nerven', 'Steuerzentrale im Hirnschädel: Großhirn (Denken, Sinne), Kleinhirn (Gleichgewicht, Bewegung), Riechkolben (Riechen)'],
  ['rueckenmark', 'Nervensystem', 'Rückenmark', '#facc15', 'nerven', 'liegt geschützt im Wirbelkanal; leitet Signale zwischen Gehirn und Körper'],
  ['nerven', 'Nervensystem', 'Nerven', '#fef08a', 'nerven', 'verbinden Gehirn und Rückenmark mit Muskeln, Haut, Sinnesorganen und Organen (z. B. Ischiasnerv im Hinterbein)']
];
const T = TEILE.map(([id, gruppe, name, farbe, ebene, info]) => ({ id, gruppe, name, farbe, ebene, info }));
const NUR = { fang: ['hund', 'katze', 'schwein'], reiss: ['hund', 'katze'], krallen: ['hund', 'katze'], magen: ['hund', 'katze', 'schwein'], kauplatte: ['rind'], horn: ['rind'], hufe: ['rind', 'schwein'], pansen: ['rind'], netzmagen: ['rind'], blaettermagen: ['rind'], labmagen: ['rind'] };
const ANDERS = { rind: { oberkiefer: [null, 'langer Schädel; am Stirnbein sitzen die Hornzapfen; im Oberkiefer vorn keine Zähne, sondern die Kauplatte'], schneide: ['Schneidezähne (nur unten)', 'drücken das Gras gegen die Kauplatte und rupfen es ab'], backen: ['Backenzähne (Mahlzähne)', 'breit, mit Schmelzleisten: zermahlen das Gras'], vorderfuss: [null, 'Mittelhandknochen zu einem „Röhrbein“ verwachsen; das Rind läuft auf der 3. und 4. Zehe'], hinterfuss: [null, 'das Fersenbein ragt am Sprunggelenk nach hinten oben; Mittelfußknochen zum „Röhrbein“ verwachsen; das Rind läuft auf der 3. und 4. Zehe'], unterarm: [null, 'Elle und Speiche sind beim Rind fest miteinander verwachsen; die Elle bildet hinten den Ellenbogenhöcker'], unterschenkel: ['Schienbein (Wadenbein zurückgebildet)', 'zwischen Knie- und Sprunggelenk; vom Wadenbein sind beim Rind nur kleine Reste übrig'], darm: [null, 'sehr lang (beim Rind etwa 50 m): Pflanzenkost ist schwer verdaulich'], herz: [null, 'pumpt das Blut durch den Körper (Ruhepuls beim Rind ca. 60–80 Schläge pro Minute)'], wirbel: [null, 'Achse des Körpers; die langen Dornfortsätze der Brustwirbel bilden den Widerrist'], leber: [null, 'größte Drüse: bildet Galle, speichert Nährstoffe, entgiftet – beim Rind liegt sie ganz rechts im Bauchraum; von links ist sie hinter dem Pansen verdeckt'] },
  schwein: { oberkiefer: [null, 'langer Schädel; die Nasenlinie ist beim Hausschwein leicht eingesattelt (beim Wildschwein gerade); vorn in der Rüsselscheibe sitzt der kleine Rüsselknochen'], fang: ['Eckzähne (Hauer)', 'wachsen ein Leben lang: wühlen und verteidigen'], backen: [null, 'breit mit runden Höckern: zerquetschen Pflanzen und Tiere'], hufe: ['Klauen und Afterklauen', 'das Schwein läuft auf der 3. und 4. Zehe; die 2. und 5. Zehe (Afterklauen) sitzen höher'], rippen: [null, '14 bis 15 Rippenpaare; unten setzt Rippenknorpel an – der Brustkorb schützt Herz und Lunge'], darm: [null, 'mittellang (etwa 20 m), der Dickdarm ist zu einer Spirale aufgewickelt'], herz: [null, 'pumpt das Blut durch den Körper (Ruhepuls beim Schwein ca. 60–90 Schläge pro Minute)'], vorderfuss: [null, 'Zehenspitzengänger auf der 3. und 4. Zehe; 2. und 5. Zehe sind die Afterklauen'], hinterfuss: [null, 'das Fersenbein ragt am Sprunggelenk nach hinten oben; das Schwein läuft auf den Spitzen der 3. und 4. Zehe'], schneide: [null, 'greifen und beißen die Nahrung ab; die unteren stehen schräg nach vorn (Wühlen)'], unterschenkel: [null, 'zwischen Knie- und Sprunggelenk; das Wadenbein ist beim Schwein kräftig und durchgehend'] },
  katze: { oberkiefer: [null, 'Katzenschädel: kurz und rund, mit sehr großen Augenhöhlen; kurze Schnauze, kräftige Kiefer'], krallen: ['Krallen (einziehbar)', 'werden beim Laufen eingezogen und beim Klettern und Beutefang ausgefahren'], vorderfuss: [null, 'Zehengänger: die Katze läuft leise auf den Zehenballen'], schulter: [null, 'verbindet Vorderbein und Rumpf nur mit Muskeln – das winzige Schlüsselbein liegt frei im Muskel; außen verläuft die Schultergräte'], schneide: [null, 'klein: Fleischreste von Knochen schaben, Fellpflege'], darm: [null, 'kurz (etwa 2 m): Fleisch ist leicht verdaulich'], herz: [null, 'pumpt das Blut durch den Körper (Ruhepuls bei der Katze ca. 110–140 Schläge pro Minute, bei Aufregung und bei Jungtieren bis etwa 180)'], wirbel: [null, 'sehr beweglich; der lange Schwanz hilft beim Balancieren'] } };
const EBENEN = [['skelett', '🦴 Skelett'], ['organe', '🫀 innere Organe'], ['nerven', '🧠 Nervensystem'], ['zeichnung', '📜 Skelett als alter Fachstich']];
// Fachzeichnungen (Wikimedia Commons; Hund/Rind: Ellenberger, Baum, Dittrich – gemeinfrei; Schwein: W. Harvey – gemeinfrei;
// Katze: Przemek Maksim, CC BY-SA 3.0, unverändert – Name steht sichtbar unter der Grafik). Punkte in Bildpixeln, per Lupe geprüft.
const FZ_BILD = {
  hund: { datei: 'Dog_anatomy_lateral_skeleton_view_(full).jpg', ausschnitt: [0, 140, 1920, 1320], p: { schaedel: [[255, 320]], unterkiefer: [[192, 400]], halswirbel: [[440, 400], [500, 470]], wirbel: [[916, 499], [1195, 499]], schwanz: [[1560, 660], [1584, 900]], schulter: [[624, 550]], rippen: [[840, 729], [1000, 700]], becken: [[1385, 538]], oberarm: [[548, 780]], unterarm: [[614, 1036]], vorderfuss: [[611, 1343]], oberschenkel: [[1322, 755]], unterschenkel: [[1360, 1036]], hinterfuss: [[1423, 1318]] } },
  katze: { datei: 'Skeleton_diagram_of_a_cat.svg.png', ausschnitt: null, p: { schaedel: [[397, 640]], unterkiefer: [[334, 755]], halswirbel: [[549, 691]], wirbel: [[891, 699], [1119, 691]], schwanz: [[1473, 397]], schulter: [[701, 742]], rippen: [[891, 832]], becken: [[1347, 691]], oberarm: [[701, 870]], unterarm: [[835, 1036]], vorderfuss: [[785, 1177]], oberschenkel: [[1284, 768]], unterschenkel: [[1388, 896]], hinterfuss: [[1575, 1062]] } },
  rind: { datei: 'Das_Rind,_Tafel_3.jpg', ausschnitt: [60, 150, 1800, 1110], p: { schaedel: [[300, 381]], unterkiefer: [[310, 539]], halswirbel: [[520, 423]], wirbel: [[982, 287], [1276, 297]], schwanz: [[1689, 510]], schulter: [[772, 381]], rippen: [[1045, 528]], becken: [[1466, 318]], oberarm: [[709, 633]], unterarm: [[730, 843]], vorderfuss: [[688, 1095]], oberschenkel: [[1508, 528]], unterschenkel: [[1550, 717]], hinterfuss: [[1644, 948]] } },
  schwein: { datei: 'The_Hog_-_Skeleton_of_the_Pig.png', ausschnitt: null, p: { schaedel: [[252, 168]], unterkiefer: [[185, 285]], halswirbel: [[344, 185]], wirbel: [[638, 117], [940, 126]], schwanz: [[1197, 363]], schulter: [[453, 252]], rippen: [[638, 285]], becken: [[1074, 185]], oberarm: [[411, 378]], unterarm: [[428, 503]], vorderfuss: [[378, 646]], oberschenkel: [[976, 290]], unterschenkel: [[973, 487]], hinterfuss: [[990, 587]] } }
};
const FZK = [['schaedel', 'Schädel', '#facc15', 'Hirnschädel schützt das Gehirn; im Gesichtsschädel sitzen Augen, Nase und der Oberkiefer mit den oberen Zähnen'],
  ['unterkiefer', 'Unterkiefer', '#a3a3a3', 'einziger beweglicher Schädelknochen, trägt die unteren Zähne'],
  ['halswirbel', 'Halswirbel', '#f472b6', '7 Halswirbel – wie bei fast allen Säugetieren (auch bei der Giraffe)'],
  ['wirbel', 'Brust- und Lendenwirbel', '#db2777', 'Achse des Rumpfes, schützen das Rückenmark; an den Brustwirbeln sitzen die Rippen'],
  ['schwanz', 'Schwanzwirbel', '#be185d', 'bilden den Schwanz; ihre Zahl ist je nach Tierart verschieden'],
  ['schulter', 'Schulterblatt', '#16a34a', 'verbindet Vorderbein und Rumpf nur über Muskeln – ein Schlüsselbein fehlt oder ist winzig'],
  ['rippen', 'Rippen und Brustbein', '#eab308', 'bilden den Brustkorb – Schutz für Herz und Lunge'],
  ['becken', 'Becken', '#166534', 'verbindet Wirbelsäule und Hinterbeine'],
  ['oberarm', 'Oberarmknochen', '#22d3ee', 'Kugelgelenk zum Schulterblatt, Scharniergelenk am Ellenbogen'],
  ['unterarm', 'Elle und Speiche', '#3b82f6', 'zwei Knochen; die Elle bildet den Ellenbogenhöcker'],
  ['vorderfuss', 'Vorderfuß', '#a855f7', 'Handwurzel, Mittelhand und Zehen'],
  ['oberschenkel', 'Oberschenkelknochen', '#14b8a6', 'Kugelgelenk zum Becken (Hüftgelenk), Kniegelenk unten'],
  ['unterschenkel', 'Schienbein und Wadenbein', '#6366f1', 'zwischen Knie- und Sprunggelenk'],
  ['hinterfuss', 'Hinterfuß', '#c026d3', 'Fußwurzel mit Fersenbein (Sprunggelenk, „Hacke“), Mittelfuß und Zehen']
].map(([k, name, farbe, info]) => ({ id: 'fz-' + k, k, name, farbe, info, ebene: 'zeichnung', gruppe: 'Skelett' }));

L.versuch({ id: 'koerperbau', fach: 'biologie', bereich: 'Tiere', icon: '🐕', titel: 'Körperbau: Hund, Katze, Rind und Schwein (Skelett, Organe, Muskeln)', jg: '5–6', stichworte: 'Tiere Hund Katze Rind Kuh Schwein Skelett Knochen Organe Muskulatur Muskeln Haustiere Zehengänger Zehenspitzengänger',
  kurz: 'Hund, Katze, Rind und Schwein im durchsichtigen Körper: Skelett mit Schädel und Gebiss, innere Organe, Nervensystem und Muskulatur – antippen, markieren, zoomen, laufen lassen, Quiz.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Skeleton_of_a_dog-empty.svg.png', 'Hundeskelett zum Beschriften'], ['Skeleton_diagram_of_a_cat.svg.png', 'Katzenskelett (Grafik, CC BY-SA)'], ['Scheme_cat_anatomy-en.svg.png', 'Organe der Katze (englisch)'], ['Horse_anatomy.svg.png', 'Pferd (englisch)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let tier = 'hund', gesehenTiere = new Set(['hund']), ebene = 'skelett', fzTreffer = [], an = new Set(), muskeln = false, zeit = 0, gewaehlt = null, solo = null, quiz = null, richtig = 0, falsch = 0, cam = { x: 50, y: 56, z: 1 }, laeuft = false, gesehen = new Set();
    let BOX = {}, TB = [], huelle = null; /* BOX: Rahmen je Teil (Hinzoomen, Auswahlrahmen); TB: Trefferflächen in Zeichenreihenfolge – ein Teil kann viele haben */
    const A = () => ART[tier], S = () => SCH[tier];
    const aktiv = t => !NUR[t.id] || NUR[t.id].includes(tier);
    const nameVon = t => ((ANDERS[tier] || {})[t.id] || [])[0] || t.name;
    const infoVon = t => { if (t.k) return t.info + (/fuss$/.test(t.k) ? ' – ' + A().name + ': ' + A().fuss : ''); const x = ((ANDERS[tier] || {})[t.id] || [])[1]; if (x) return x;
      if (t.id === 'vorderfuss' && tier !== 'hund') return 'Handwurzel, Mittelhand und Zehen – ' + A().name + ': ' + A().fuss; return t.info; };
    const teileDerEbene = () => ebene === 'zeichnung' ? FZK : T.filter(t => t.ebene === ebene && aktiv(t));
    const merk = (id, P) => { if (schattenLauf || fernLauf || !P.length) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      TB.push([id, x0, y0, x1, y1]); const b = BOX[id]; if (b) { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.max(b[2], x1); b[3] = Math.max(b[3], y1); } else BOX[id] = [x0, y0, x1, y1]; };
    const merkLinie = (id, P) => { for (let i = 1; i < P.length; i++) merk(id, [P[i - 1], P[i]]); }; /* schmale Trefferflächen entlang eines Linienzugs */
    const merkAchse = (id, p, q, r, n = 3) => { for (let i = 0; i < n; i++) { const a = lerp(p, q, i / n), b = lerp(p, q, (i + 1) / n); merk(id, [[a[0] - r, a[1] - r], [a[0] + r, a[1] + r], [b[0] - r, b[1] - r], [b[0] + r, b[1] + r]]); } }; /* Trefferflächen entlang einer Knochenachse (auch bei schräg stehenden Knochen eng anliegend) */
    const TMAP = Object.fromEntries(T.map(t => [t.id, t]));
    const tBox = t => BOX[t.id] || [40, 40, 60, 60];
    let camFest = null; /* nur für Prüfungen: fester Bildausschnitt über v.intern.setze({ cam }) */
    const ziel = () => { if (camFest) return camFest; if (!gewaehlt || ebene === 'zeichnung' || !BOX[gewaehlt.id]) { if (ebene !== 'organe') return { x: 50, y: 56, z: 1 }; const R = A().rumpf; return { x: (R.xa + R.xp) / 2 - 4, y: (yBei(R.oben, 60) + yBei(R.unten, 60)) / 2 + 2, z: 1.55 }; } /* Organe: Rumpf größer zeigen */ const b = tBox(gewaehlt); return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: L.clamp(60 / Math.max(b[2] - b[0], (b[3] - b[1]) * 1.3), 1, 2.6) }; };
    const geo = () => { const W = C.w, Hh = C.h, s = Math.min(W * .94 / 104, Hh * .92 / 82) * cam.z; return { W, Hh, s, ox: W / 2 - cam.x * s, oy: Hh / 2 - cam.y * s }; };
    const liste = h('div', {});
    const zeigeListe = () => { liste.innerHTML = ''; let gruppe = '';
      teileDerEbene().forEach(t => { if (t.gruppe !== gruppe) { gruppe = t.gruppe; liste.append(h('div', { class: 'hint', style: 'font-weight:700;margin:8px 0 2px' }, gruppe)); }
        const cb = h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) an.add(t.id); else an.delete(t.id); gesehen.add(t.id); } }); cb.checked = an.has(t.id);
        liste.append(h('div', { style: 'display:flex;align-items:center;gap:6px;margin:2px 0' }, cb, h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:3px;background:${t.farbe};border:1px solid rgba(0,0,0,.3)` }),
          h('span', { style: 'flex:1;cursor:pointer', onclick: () => { gewaehlt = gewaehlt === t ? null : t; an.add(t.id); gesehen.add(t.id); zeigeListe(); } }, nameVon(t)),
          h('button', { class: 'knopf', title: 'Nur dieses Teil zeigen', style: 'padding:2px 6px;min-height:0', onclick: () => { solo = solo === t.id ? null : t.id; an.add(t.id); zeigeListe(); } }, solo === t.id ? '👁' : '◌'))); }); };
    v.zeiger(C.cv, { down: p => { if (ebene === 'zeichnung') { let t = null, bd = 1e9; fzTreffer.forEach(q => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < q.r && d < bd) { bd = d; t = q.t; } });
        if (quiz) { if (t && t === quiz) { richtig++; L.toast('✔ Richtig: ' + nameVon(t)); an.add(t.id); neueFrage(); } else { falsch++; L.toast(t ? '✖ Das ist: ' + nameVon(t) : '✖ Daneben'); } v.aktualisiere(); return; }
        gewaehlt = t; if (t) { an.add(t.id); gesehen.add(t.id); } zeigeListe(); v.aktualisiere(); return; }
      const G = geo(), x = (p.x - G.ox) / G.s, y = (p.y - G.oy) / G.s; let t = null;
      for (let i = TB.length - 1; i >= 0 && !t; i--) { const b = TB[i], q = TMAP[b[0]]; if (q && q.ebene === ebene && aktiv(q) && x >= b[1] - .7 && x <= b[3] + .7 && y >= b[2] - .7 && y <= b[4] + .7) t = q; } /* das zuletzt (zuoberst) gezeichnete Teil unter dem Finger gewinnt */
      if (quiz) { if (t && t === quiz) { richtig++; L.toast('✔ Richtig: ' + nameVon(t)); an.add(t.id); neueFrage(); } else { falsch++; L.toast(t ? '✖ Das ist: ' + nameVon(t) : '✖ Daneben'); } v.aktualisiere(); return; }
      if (!t) { gewaehlt = null; zeigeListe(); return; } gewaehlt = t; an.add(t.id); gesehen.add(t.id); zeigeListe(); v.aktualisiere(); } });
    Object.values(FZ_BILD).forEach(b => L.bild(b.datei));
    // Echte Skelettzeichnung mit antippbaren Knochen und Beschriftung als eigener Ebene
    const malFZ = (W, Hh) => { const B = FZ_BILD[tier], img = L.bild(B.datei), bx = 12, by = quiz ? 70 : 12, bw = W - 24, bh = Hh - by - (gewaehlt && !quiz ? 124 : 12); fzTreffer = [];
      M.bildfeld(c, bx, by, bw, bh, () => { c.fillStyle = '#fbfaf6'; c.fillRect(bx, by, bw, bh); }); /* Fachzeichnung bleibt auf hellem Papier, gerahmt als Bildfeld */
      if (!L.bildBereit(img)) { c.fillStyle = '#64748b'; c.font = M.font(16); c.textAlign = 'center'; c.fillText('Zeichnung wird geladen …', bx + bw / 2, by + bh / 2); return; }
      const [ax, ay, aw, ah] = B.ausschnitt || [0, 0, img.naturalWidth, img.naturalHeight], sk = Math.min((bw - 20) / aw, (bh - 30) / ah), dw = aw * sk, dh = ah * sk, dx = bx + (bw - dw) / 2, dy = by + 6 + (bh - 30 - dh) / 2;
      c.save(); c.beginPath(); L.rr(c, bx + 2, by + 2, bw - 4, bh - 4, 12); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(img, ax, ay, aw, ah, dx, dy, dw, dh); c.restore();
      const pkt = ([x, y]) => [dx + (x - ax) * sk, dy + (y - ay) * sk], belegt = [];
      FZK.forEach(t => (B.p[t.k] || []).forEach((q, i) => { const [x, y] = pkt(q); fzTreffer.push({ t, x, y, r: 26 });
        const zeigen = an.has(t.id) || gewaehlt === t; if (!zeigen || quiz) { c.fillStyle = 'rgba(255,255,255,.85)'; c.strokeStyle = 'rgba(15,23,42,.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.stroke(); return; }
        c.fillStyle = t.farbe; c.strokeStyle = '#0f172a'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke();
        if (gewaehlt === t) { c.strokeStyle = t.farbe; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 14 + Math.sin(zeit * 5) * 3, 0, 7); c.stroke(); }
        if (i) return; c.font = M.font(14, 600); const tw = c.measureText(nameVon(t)).width + 4, lx = Math.min(x + 14, bx + bw - tw - 20); let ly = y - 16;
        while (belegt.some(r => lx - 6 < r[2] && lx + tw + 6 > r[0] && ly - 15 < r[3] && ly + 9 > r[1])) ly += 26; belegt.push([lx - 6, ly - 15, lx + tw + 6, ly + 9]); // Beschriftungen nicht übereinander
        if (Math.abs(ly - (y - 16)) > 1) { c.strokeStyle = t.farbe; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(lx - 6, ly - 3); c.stroke(); }
        M.schild(c, nameVon(t), lx - 6, ly - 3, { farbe: t.farbe }); }));
      L.quelle(c, B.datei, bx + bw - 10, by + bh - 8, bw - 30, 'right'); };
    const neueFrage = () => { const pool = teileDerEbene().filter(t => t !== quiz); quiz = pool[Math.floor(Math.random() * pool.length)]; };

    // ================= Zeichenhilfen für Knochen =================
    let schattenLauf = false, fernLauf = false, nurForm = false; /* Schlagschatten-Durchgang; abgewandte Gliedmaßen (dunkler, kühler); nur Formen ohne Feinheiten */
    const TON = [['#fffdf6', '#f5ecd6', '#decba4', '#ab9266'], ['#d2d0c6', '#bfbdb2', '#a2a095', '#7e7d74']], RAND_F = '#55544c';
    const dunkel = a => 'rgba(92,70,42,' + a + ')', hell = a => 'rgba(255,252,240,' + a + ')';
    const abst = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    const lichtNormale = (p, q) => { const [dx, dy] = einh(p, q); let n = [-dy, dx]; if (n[0] * -.6 + n[1] * -.8 < 0) n = [dy, -dx]; return n; };
    const fuell = (f, a, b, rd = .1) => { /* aktuellen Pfad füllen: Elfenbein, Licht von a (hell) nach b (dunkel); markierte Teile in ihrer Farbe mit Schattierung */
      if (schattenLauf) { c.fillStyle = f; c.fill(); return; }
      const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      if (f) { c.fillStyle = f; c.fill(); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); }
      else { const t = TON[fernLauf ? 1 : 0]; g.addColorStop(0, t[0]); g.addColorStop(.3, t[1]); g.addColorStop(.7, t[2]); g.addColorStop(1, t[3]); }
      c.fillStyle = g; c.fill(); if (f && fernLauf) { c.fillStyle = 'rgba(24,34,54,.34)'; c.fill(); }
      if (!nurForm) { c.save(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = f ? 'rgba(0,0,0,.13)' : 'rgba(104,74,36,.17)'; c.lineWidth = 1.3; c.stroke(); c.lineWidth = .6; c.stroke(); c.restore(); } /* Rundung: zum Rand hin dunkler (nur innerhalb der Form) */
      if (rd) { c.strokeStyle = fernLauf ? RAND_F : BEIN_R; c.lineWidth = rd; c.stroke(); } };
    const form = (f, P, rd = .1, a, b) => { glatt(c, P); if (!a) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } a = [x0 + (x1 - x0) * .3, y0]; b = [x0 + (x1 - x0) * .7, y1]; } fuell(f, a, b, rd); };
    const linie = (P, farbe, w) => { if (nurForm) return; glatt(c, P, false); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
    const fleck = (P, farbe) => { if (nurForm) return; glatt(c, P); c.fillStyle = farbe; c.fill(); };
    const rund = (p, rx, ry, w, farbe) => { if (nurForm) return; c.beginPath(); c.ellipse(p[0], p[1], rx, ry, w, 0, 7); c.fillStyle = farbe; c.fill(); };
    const lok = (p, q, u) => { const d = einh(p, q), n = [d[1], -d[0]], l = abst(p, q); return (t, a, s) => { const k = t * l + a * u; return [p[0] + d[0] * k + n[0] * s * u, p[1] + d[1] * k + n[1] * s * u]; }; };
    const kn = (f, p, q, T, u, rd = .1) => { /* Knochen aus einer Formvorlage zwischen zwei Gelenkpunkten */
      const o = lok(p, q, u), P = T.map(([t, a, s, e]) => { const r = o(t, a, s); if (e) r[2] = 1; return r; }), m = lerp(p, q, .5), ln = lichtNormale(p, q), r = 1.7 * u;
      glatt(c, P); fuell(f, plus(m, ln, r), plus(m, ln, -r), rd); return P; };
    const glanz = (p, q, u, t0 = .2, t1 = .8, w = .3) => { if (nurForm) return; const n = lichtNormale(p, q); c.lineCap = 'round'; c.strokeStyle = hell(fernLauf ? .22 : .6); c.lineWidth = w * u; c.beginPath(); c.moveTo(...plus(lerp(p, q, t0), n, .3 * u)); c.lineTo(...plus(lerp(p, q, t1), n, .28 * u)); c.stroke(); };
    const langKn = (f, p, q, r1, r2, rm, rd = .09) => { /* kleiner Röhrenknochen mit verdickten Enden */
      const [dx, dy] = einh(p, q), l = abst(p, q), a = Math.atan2(dy, dx), n = lichtNormale(p, q);
      c.save(); c.translate(p[0], p[1]); c.rotate(a); c.beginPath(); c.moveTo(0, -r1); c.bezierCurveTo(l * .28, -rm, l * .72, -rm, l, -r2); c.arc(l, 0, r2, -Math.PI / 2, Math.PI / 2); c.bezierCurveTo(l * .72, rm, l * .28, rm, 0, r1); c.arc(0, 0, r1, Math.PI / 2, Math.PI * 1.5); c.closePath(); c.restore();
      const m = lerp(p, q, .5), r = Math.max(r1, r2); fuell(f, plus(m, n, r), plus(m, n, -r), rd); };
    const knubbel = (f, p, rx, ry, w = 0, rd = .08) => { c.beginPath(); c.ellipse(p[0], p[1], rx, ry, w, 0, 7); const r = Math.max(rx, ry); fuell(f, [p[0] - r * .6, p[1] - r * .8], [p[0] + r * .6, p[1] + r * .8], rd); };
    const zehe = (f, F, Z, d, biege = 1, ende = .16) => { /* Zehenglieder: Grund-, Mittel- und Endglied */ const [dx, dy] = einh(F, Z), n = [dy, -dx], l = abst(F, Z);
      const P1 = plus(lerp(F, Z, .46), n, -l * .09 * biege), P2 = plus(lerp(F, Z, .78), n, -l * .07 * biege); langKn(f, F, P1, d * .6, d * .5, d * .34); langKn(f, P1, P2, d * .5, d * .45, d * .32); langKn(f, P2, Z, d * .44, d * ende, d * .3, .08); return [P1, P2]; };

    // ================= Gerüst der Tierart (mit Laufbewegung) =================
    const pose = fern => { const a = A(), d = fern ? [.9, -.4] : [0, 0], S0 = a.schulter.S, V = a.vbein, B = a.becken, Hb = a.hbein;
      let vb = [S0, V.E, V.C, V.F, V.Z, V.AK || null], hb = [B.H, Hb.K, Hb.T, Hb.F, Hb.Z, Hb.CT, Hb.AK || null];
      if (fern && !laeuft) { vb = vb.map(p => p && drehUm(p, S0, .085)); hb = hb.map(p => p && drehUm(p, B.H, -.1)); } /* im Stand: abgewandte Beine leicht versetzt, damit sie sich nicht decken */
      if (laeuft) { const w = zeit * 4.2, pv = fern ? Math.PI * 1.5 : Math.PI * .5, ph = fern ? Math.PI : 0, sv = Math.sin(w + pv), lv = Math.max(0, Math.cos(w + pv)), sh = Math.sin(w + ph), lh = Math.max(0, Math.cos(w + ph));
        vb = vb.map(p => p && drehUm(p, S0, sv * .26)); const Ev = vb[1]; vb = vb.map((p, i) => p && i >= 2 ? drehUm(p, Ev, lv * .22) : p); const Cv = vb[2]; vb = vb.map((p, i) => p && i >= 3 ? drehUm(p, Cv, -lv * .9) : p);
        hb = hb.map(p => p && drehUm(p, B.H, sh * .24)); const Kh = hb[1]; hb = hb.map((p, i) => p && i >= 2 ? drehUm(p, Kh, -lh * .3) : p); const Th = hb[2]; hb = hb.map((p, i) => p && (i >= 3) ? drehUm(p, Th, lh * .7) : p); }
      const sh2 = p => p && [p[0] + d[0], p[1] + d[1]]; return { v: vb.map(sh2), h: hb.map(sh2) }; };
    const kopfW = (p, unten) => { const k = A().kopf, w = k.w, s = k.s || 1, q = unten ? drehUm(p, [0, 0], -tz.maul) : p; return [k.tmj[0] + (q[0] * Math.cos(w) - q[1] * Math.sin(w)) * s, k.tmj[1] + (q[0] * Math.sin(w) + q[1] * Math.cos(w)) * s]; };
    const imKopf = (fn, unten) => { const k = A().kopf; c.save(); c.translate(...k.tmj); c.rotate(k.w); c.scale(k.s || 1, k.s || 1); if (unten) c.rotate(-tz.maul); fn(); c.restore(); };
    const wirbelListe = () => { const a = A(), L0 = []; const reg = (P, n, art) => { const ab = laenge(P) / Math.max(1, n - 1); for (let i = 0; i < n; i++) { const q = anLinie(P, n > 1 ? i / (n - 1) : 0); L0.push({ ...q, art, i, n, ab }); } };
      reg(a.hals, a.n.hals, 'hals'); reg(a.brust, a.n.brust, 'brust'); reg(a.lende, a.n.lende, 'lende'); const sw = a.schwanz(tz.wedel); reg(sw, a.n.schwanz, 'schwanz'); return L0; };
    const dornBei = (st, t) => { for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const p = st[i - 1], q = st[i], k = (t - p[0]) / (q[0] - p[0]); return [p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; } const e = st[st.length - 1]; return [e[1], e[2]]; };
    const rumpfPkt = (u, v2) => { const R = A().rumpf, x = R.xa + u * (R.xp - R.xa), y0 = yBei(R.oben, x), y1 = yBei(R.unten, x); return [x, y0 + (y1 - y0) * v2]; };
    const uvPfad = P => P.map(([u, v2]) => rumpfPkt(u, v2));
    const bez = (p0, p1, p2, p3, t) => { const s = 1 - t, a = s * s * s, b = 3 * s * s * t, d = 3 * s * t * t, e = t * t * t; return [a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1]]; };
    const RIPPE_B = { hund: [.5, .74], katze: [.42, .6], rind: [.72, 1.4], schwein: [.62, .98] };
    const rippenGeo = () => { /* Rippe i: Köpfchen am Wirbel, Bogen bis zur Knorpelgrenze J, Rippenknorpel bis zum Brustbein oder zum Rippenbogen */
      const a = A(), n = a.rippenZahl, W0 = wirbelListe().filter(q => q.art === 'brust'), [sb0, sb1] = a.brustbein, R = [], [b0, b1] = RIPPE_B[tier];
      for (let i = 0; i < n; i++) { const w = W0[Math.min(i, W0.length - 1)], t = i / (n - 1), kopf = [w.p[0] - w.ab * .3, w.p[1] + .15 * a.sk], J = anLinie(a.knorpel, t).p, tief = J[1] - kopf[1];
        const k1 = [kopf[0] + tief * (.1 + .14 * t) + .5, kopf[1] + tief * .2], k2 = [J[0] + tief * (.05 + .13 * t), kopf[1] + tief * .74];
        let ziel = null, kz = null; if (i < a.echte) ziel = lerp(sb0, sb1, Math.min(1, (i + .45) / a.echte)); else if (i < n - a.frei) { const v = R[i - 1]; ziel = lerp(v.J, v.ziel, .6); } else kz = [J[0] - .9 * a.sk, J[1] + 1.1 * a.sk];
        R.push({ kopf, k1, k2, J, ziel, kz, b0: b0 * a.sk * (i ? 1 : 1.15), b1: b1 * a.sk * (.75 + .5 * Math.sin(Math.PI * Math.min(1, (i + 1.5) / n))) }); } return R; };

    // ================= Teile malen =================
    const zahnForm = (x, y, w, hh, s, form0) => { c.beginPath(); /* Zahnkrone ab dem Zahnfach (y); s = +1 Oberkiefer, −1 Unterkiefer; Schnauze zeigt nach −x */
      const X = a => x + a * w, Y = b => y + s * b * hh, M = (a, b) => c.moveTo(X(a), Y(b)), Q = (a1, b1, a, b) => c.quadraticCurveTo(X(a1), Y(b1), X(a), Y(b)), B = (a1, b1, a2, b2, a, b) => c.bezierCurveTo(X(a1), Y(b1), X(a2), Y(b2), X(a), Y(b));
      if (form0 === 'meissel') { M(-.4, -.04); B(-.53, .35, -.52, .78, -.3, .97); Q(0, 1.07, .3, .97); B(.52, .78, .53, .35, .4, -.04); } /* Schneidezahn: schmaler Hals, breitere, abgerundete Schneide */
      else if (form0 === 'schaufel') { c.moveTo(x - w * .3, y); c.quadraticCurveTo(x - w * .5 - hh * .2, y - hh * .5, x - w * .75 - hh * .45, y - hh * .9); c.quadraticCurveTo(x - w * .4 - hh * .5, y - hh * 1.08, x - w * .05 - hh * .42, y - hh * .92); c.quadraticCurveTo(x + w * .2, y - hh * .5, x + w * .42, y); }
      else if (form0 === 'kegel') { M(-.5, -.03); B(-.6, .42, -.32, .82, .1, .99); Q(.2, 1.03, .24, .93); B(.3, .62, .52, .32, .5, -.03); } /* Eckzahn: kräftiger, leicht nach hinten gebogener Kegel mit stumpfer Spitze */
      else if (form0 === 'spitz') { M(-.48, -.03); B(-.56, .28, -.34, .72, -.1, .97); Q(-.03, 1.04, .04, .95); Q(.16, .66, .27, .55); Q(.35, .62, .41, .52); B(.52, .36, .54, .12, .48, -.03); } /* Vorbackenzahn: seitlich abgeplattet, Hauptspitze, dahinter ein kleiner Nebenhöcker */
      else if (form0 === 'reiss' && s > 0) { M(-.5, -.03); B(-.55, .22, -.48, .4, -.4, .44); Q(-.33, .4, -.28, .48); B(-.22, .72, -.16, .94, -.09, 1); Q(-.03, 1.02, .01, .9); Q(.1, .6, .19, .52); Q(.22, .58, .26, .56); Q(.38, .64, .46, .58); B(.53, .44, .54, .14, .49, -.03); } /* oberer Reißzahn (P4): kleiner Vorderhöcker, hohe Hauptspitze, Kerbe, lange Schneidekante nach hinten */
      else if (form0 === 'reiss') { M(-.5, -.03); B(-.55, .32, -.47, .62, -.37, .72); Q(-.3, .62, -.22, .55); B(-.13, .74, -.05, .94, .04, 1); Q(.11, 1.01, .14, .88); Q(.21, .5, .3, .43); Q(.4, .5, .47, .38); B(.53, .22, .53, .1, .48, -.03); } /* unterer Reißzahn (M1): zwei Schneidehöcker mit Kerbe, hinten ein niedriger Absatz */
      else if (form0 === 'hoecker') { M(-.47, -.03); B(-.55, .3, -.52, .6, -.4, .76); Q(-.3, .98, -.17, .84); Q(-.05, .98, .07, .84); Q(.2, .98, .33, .8); B(.48, .62, .54, .32, .47, -.03); } /* Mahlzahn mit runden, stumpfen Höckern; Krone seitlich gewölbt */
      else if (form0 === 'hauerO') { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * .9, y + hh * .8, x - w * 1.3, y + hh * .2); c.quadraticCurveTo(x - w * 1.4, y - hh * .6, x - w * 1.05, y - hh); c.quadraticCurveTo(x - w * .8, y - hh * .2, x - w * .4, y + hh * .4); c.lineTo(x + w / 2, y); }
      else if (form0 === 'hauerU') { c.moveTo(x - w / 2, y); c.bezierCurveTo(x - w * .9, y - hh * .35, x - w * .5, y - hh * .8, x + w * .45, y - hh); c.bezierCurveTo(x + w * .1, y - hh * .7, x + w * .15, y - hh * .3, x + w / 2, y); }
      else { c.moveTo(x - w / 2, y); c.lineTo(x - w * .52, y + s * hh * .9); c.quadraticCurveTo(x - w * .25, y + s * hh * 1.08, x, y + s * hh * .88); c.quadraticCurveTo(x + w * .25, y + s * hh * 1.08, x + w * .52, y + s * hh * .9); c.lineTo(x + w / 2, y); } c.closePath(); };
    const MAL = {
      oberkiefer: f => { const sk = S(); imKopf(() => { form(f, sk.ob, .15, [-16, -13], [-6, 5]);
        if (!nurForm) { const g = c.createLinearGradient(0, -12, 0, 3); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, dunkel(.26)); c.fillStyle = g; glatt(c, sk.ob); c.fill(); /* Wölbung: oben Licht, zur Schädelbasis Schatten */
          fleck(sk.grube, dunkel(.42)); glatt(c, sk.grube); c.strokeStyle = dunkel(.3); c.lineWidth = .5; c.stroke(); /* Schläfengrube: Tiefe hinter dem Jochbogen */
          const [ox, oy, rx, ry, ow] = sk.orb, g2 = c.createLinearGradient(ox - rx * .7, oy - ry, ox + rx * .5, oy + ry); g2.addColorStop(0, '#30261e'); g2.addColorStop(.35, '#54463a'); g2.addColorStop(.75, '#8a785f'); g2.addColorStop(1, '#b7a37f');
          c.beginPath(); c.ellipse(ox, oy, rx, ry, ow, 0, 7); c.fillStyle = g2; c.fill(); /* Augenhöhle als Vertiefung: oben im Schatten des Knochenrandes, zum Boden hin heller */
          c.lineCap = 'round'; c.strokeStyle = BEIN_R; c.lineWidth = .16; c.beginPath(); c.ellipse(ox, oy, rx, ry, ow, 1.9, 5.4); c.stroke(); c.strokeStyle = hell(.8); c.lineWidth = .34; c.beginPath(); c.ellipse(ox, oy, rx + .2, ry + .2, ow, 2.2, 5.1); c.stroke(); /* vorderer und oberer Augenhöhlenrand */
          c.strokeStyle = dunkel(.5); c.lineWidth = .1; c.beginPath(); c.ellipse(ox + rx * .15, oy + ry * .1, rx * .5, ry * .62, ow + .3, 3.4, 5.6); c.stroke(); rund([ox - rx * .35, oy + ry * .45], .3, .22, 0, 'rgba(40,30,22,.7)'); /* Sehnervloch, Tränenkanal angedeutet */
          if (sk.ring) { c.strokeStyle = hell(.5); c.lineWidth = .5; c.beginPath(); c.ellipse(ox, oy, rx + .45, ry + .45, ow, 0, 7); c.stroke(); c.strokeStyle = dunkel(.5); c.lineWidth = .1; c.beginPath(); c.ellipse(ox, oy, rx + .75, ry + .75, ow, 0, 7); c.stroke(); } /* geschlossener Augenring (Rind) */
          if (sk.stirn) { glatt(c, sk.stirn); fuell(f, [-16, -13], [-6, 5], 0); linie([...sk.stirn.slice(1), sk.stirn[0]], BEIN_R, .13); } /* Jochfortsatz des Stirnbeins (geht ohne Kante aus dem Schädeldach hervor) */
          if (sk.woelb) { const [wx, wy, wrx, wry] = sk.woelb, gw = c.createRadialGradient(wx - wrx * .3, wy - wry * .4, 0, wx, wy, wrx); gw.addColorStop(0, hell(.55)); gw.addColorStop(1, hell(0)); c.save(); glatt(c, sk.ob); c.clip(); c.fillStyle = gw; c.beginPath(); c.ellipse(wx, wy, wrx, wry, 0, 0, 7); c.fill(); c.restore(); } /* Wölbung des Hirnschädels */
          fleck(sk.nase, '#3a2f27'); rund(sk.loch, .42, .3, .3, 'rgba(50,38,28,.75)'); /* Nasenöffnung, Unteraugenloch */
          if (sk.ruessel) { form(f, sk.ruessel, .1, [-32.4, -1.6], [-30.4, 1.2]); linie([sk.ruessel[1], sk.ruessel[2], sk.ruessel[3]], hell(.6), .16); } /* Rüsselknochen (Schwein): eigener kleiner Knochen vor Nasenbein und Zwischenkiefer */
          if (sk.leiste) { linie(sk.leiste, hell(.7), .35); linie(sk.leiste.map(p => [p[0], p[1] + .3]), dunkel(.3), .14); } /* Gesichtsleiste */
          c.lineCap = 'round'; sk.naht.forEach(P => linie(P, dunkel(.4), .1)); if (sk.kamm) { linie(sk.kamm.map(p => [p[0], p[1] + .4]), dunkel(.35), .22); linie(sk.kamm, hell(.7), .24); } linie(sk.nacken.map(p => [p[0] - .4, p[1] + .1]), dunkel(.3), .2); linie(sk.nacken, hell(.6), .26); /* Knochennähte, Scheitelkamm, Nackenleiste */
          const [bx, by, brx, bry] = sk.bulla; c.beginPath(); c.ellipse(bx, by, brx, bry, 0, 0, 7); fuell(f, [bx - brx, by - bry * 1.4], [bx + brx, by + bry * 1.6], 0); c.strokeStyle = dunkel(.45); c.lineWidth = .1; c.beginPath(); c.ellipse(bx, by, brx, bry, 0, -.4, 3.6); c.stroke(); rund([bx - brx * .1, by - bry * 1.1], .45, .38, 0, '#3a2f27'); /* Paukenblase mit Gehörgang */
          const [kx, ky, krx, kry, kw] = sk.kond; c.strokeStyle = dunkel(.4); c.lineWidth = .1; c.beginPath(); c.ellipse(kx, ky, krx, kry, kw, 1.6, 4.9); c.stroke(); rund([kx + krx * .15, ky], krx * .55, kry * .6, kw, hell(.5)); /* Gelenkhöcker des Hinterhaupts */ } });
        const s0 = A().kopf.s; merkAchse('oberkiefer', kopfW([sk.ob[0][0] + 2, sk.ob[0][1] - 1.7]), kopfW([sk.orb[0] - 1, sk.orb[1] + 1.4]), 2.6 * s0, 4); merkAchse('oberkiefer', kopfW([sk.orb[0], sk.orb[1] - .6]), kopfW([sk.kond[0] - 2.5, sk.kond[1] - 3.4]), 4.6 * s0, 3); },
      joch: f => { const sk = S(); imKopf(() => { const o = sk.joch, [u0, u1, v0, v1] = sk.jo, ob = o.slice(u0, u1 + 1), un = o.slice(v0, v1 + 1); form(f, o, 0, [-16, -13], [-6, 5]); if (nurForm) return; glatt(c, o); c.fillStyle = hell(.22); c.fill(); c.lineCap = 'round';
        linie(un.map(p => [p[0], p[1] - .32]), dunkel(.28), .3); linie(ob.map(p => [p[0], p[1] + .4]), hell(.8), .3); linie(ob, BEIN_R, .14); linie(un, BEIN_R, .14); }); const o2 = sk.joch, s0 = A().kopf.s; merkAchse('oberkiefer', kopfW(o2[sk.jo[0]]), kopfW(o2[sk.jo[1]]), 1.1 * s0, 3); }, /* Jochbogen: wächst vorn aus dem Oberkiefer, hinten aus dem Schläfenbein – Licht auf der Oberkante, Schatten an der Unterkante */
      horn: f => { const hn = S().horn; if (!hn) return; imKopf(() => { const { b, k, s } = hn; /* Hornzapfen: rauer Knochenzapfen am Stirnbein (Längsrinnen, Poren), zeigt zur Seite (im Seitenbild verkürzt) und biegt sich nach vorn-oben; darüber die durchscheinende Hornscheide */
        const pk = (t, e = s) => { const u = 1 - t; return [u * u * b[0] + 2 * u * t * k[0] + t * t * e[0], u * u * b[1] + 2 * u * t * k[1] + t * t * e[1]]; }, tg = (t, e = s) => einh(pk(Math.max(0, t - .02), e), pk(Math.min(1, t + .02), e));
        const umriss = (e, br, sp) => { const li = [], re = []; for (let i = 0; i <= 14; i++) { const t = i / 14, p = pk(t, e), d = tg(t, e), q = [-d[1], d[0]], w = br * Math.pow(1 - t, .75) + sp; li.push(plus(p, q, -w)); re.push(plus(p, q, w)); } return [...li, ...re.reverse()]; };
        const P = umriss(s, 1.95, .12); glatt(c, P); if (schattenLauf) { c.fillStyle = f; c.fill(); return; } fuell(f, [b[0] - 2, b[1] - 2], [s[0] + 1, s[1] + 1], .12);
        if (!nurForm) { c.save(); glatt(c, P); c.clip(); c.lineCap = 'round'; for (let j = -3; j <= 3; j++) { const Q = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * .92, p = pk(t), d = tg(t), w = 1.95 * Math.pow(1 - t, .75) * j / 3.6; Q.push(plus(p, [-d[1], d[0]], w)); } linie(Q, dunkel(.55), .14); linie(Q.map(p => [p[0] - .14, p[1] - .12]), hell(.55), .09); } /* Längsrinnen der Gefäße: gerippte Oberfläche */
          for (let i = 0; i < 26; i++) { const t = (i * .618) % 1 * .85, p = pk(t), d = tg(t), w = 1.6 * Math.pow(1 - t, .75) * ((i * .37) % 1 * 2 - 1); rund(plus(p, [-d[1], d[0]], w), .12, .09, 0, dunkel(.45)); } c.restore(); /* Poren */
        }
        const s2 = plus(s, tg(1), 2.2), H2 = umriss(s2, 2.15, .02); glatt(c, H2); c.fillStyle = f ? 'rgba(0,0,0,.12)' : 'rgba(70,58,44,.26)'; c.fill(); c.strokeStyle = 'rgba(52,44,36,.6)'; c.lineWidth = .1; c.stroke(); /* Hornscheide */
        if (!nurForm) { c.strokeStyle = 'rgba(52,44,36,.35)'; c.lineWidth = .08; for (let i = 1; i < 4; i++) { const t = i / 12, p = pk(t, s2), d = tg(t, s2), w = 2.15 * Math.pow(1 - t, .75); c.beginPath(); c.moveTo(...plus(p, [-d[1], d[0]], -w)); c.quadraticCurveTo(...plus(p, d, .35), ...plus(p, [-d[1], d[0]], w)); c.stroke(); } } }); /* Wachstumsringe */
        merkAchse('horn', kopfW(hn.b), kopfW(hn.k), .9, 2); merkAchse('horn', kopfW(hn.k), kopfW(hn.s), .7, 2); },
      unterkiefer: f => { const sk = S(); imKopf(() => { form(f, sk.uk, .15, [-14, -2], [-8, 10]); if (nurForm) return;
        fleck(sk.kau, dunkel(.2)); linie([sk.kau[0], sk.kau[sk.kau.length - 1], sk.kau[sk.kau.length - 2]], hell(.55), .3); /* Kaumuskelgrube am Unterkieferast */
        sk.kinn.forEach(p => rund(p, .3, .22, 0, 'rgba(50,38,28,.7)')); /* Kinnlöcher */
        const u = sk.uk, i0 = u.length - 5; c.lineCap = 'round'; linie([[u[3][0], u[3][1] - .55], [u[5][0], u[5][1] - .6], [u[7][0], u[7][1] - .6]], hell(.35), .5); }, true); const uk = sk.uk, s0 = A().kopf.s, ym = (uk[0][1] + uk[2][1]) / 2 + .7; merkAchse('unterkiefer', kopfW([uk[1][0] + 1.4, ym], true), kopfW([-5, ym + 1], true), 1.6 * s0, 4); merkAchse('unterkiefer', kopfW([-1.6, ym + .8], true), kopfW([-.4, 1.6], true), 2.8 * s0, 2); },
      zahn: (f, typ, id) => { const sk = S(), P = [];
        const z = (x, y, w, hh, s, form0) => { zahnForm(x, y, w, hh, s, form0); if (schattenLauf) { c.fillStyle = f; c.fill(); return; }
          const g = c.createLinearGradient(x, y, x, y + s * hh); g.addColorStop(0, f || '#d8c8a0'); g.addColorStop(.22, f || '#f1e8d2'); g.addColorStop(1, f || '#fffdf7'); c.fillStyle = g; c.fill(); /* Zahnhals etwas dunkler, Schmelz zur Spitze hin heller */
          if (!nurForm) { const g3 = c.createLinearGradient(x - w * .5, 0, x + w * .5, 0); g3.addColorStop(0, 'rgba(255,255,255,.35)'); g3.addColorStop(.45, 'rgba(255,255,255,0)'); g3.addColorStop(1, 'rgba(120,100,70,.28)'); c.fillStyle = g3; c.fill(); } /* Wölbung der Krone: vorn Licht, hinten Schatten */
          c.strokeStyle = f ? 'rgba(0,0,0,.55)' : '#7d725e'; c.lineWidth = .08; c.stroke();
          if (nurForm) return; if (form0 === 'mahl') { c.strokeStyle = 'rgba(110,92,62,.6)'; c.lineWidth = .09; c.beginPath(); c.moveTo(x - w * .3, y + s * hh * .15); c.quadraticCurveTo(x - w * .08, y + s * hh * .75, x - w * .3, y + s * hh * .95); c.moveTo(x + w * .2, y + s * hh * .15); c.quadraticCurveTo(x + w * .42, y + s * hh * .75, x + w * .2, y + s * hh * .95); c.stroke(); } /* Schmelzfalten */
          else if (form0 === 'kegel' || form0 === 'hauerU') { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = w * .14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * .18, y + s * hh * .15); c.quadraticCurveTo(x - w * .16, y + s * hh * .5, x + w * .08, y + s * hh * .8); c.stroke(); } };
        [[sk.uz, true, -1], [sk.oz, false, 1]].forEach(([L1, unten, s]) => { const eig = L1.filter(q => typ.includes(q[0])); if (!eig.length) return; imKopf(() => eig.forEach(([, x, y, w, hh, form0]) => z(x, y, w, hh, s, form0)), unten); eig.forEach(([, x, y, w, hh]) => merk(id, [kopfW([x - w * .6, y], unten), kopfW([x + w * .6, y + s * hh], unten)])); }); },
      maul: () => { if (schattenLauf) return; const sk = S(); /* Mundspalte zwischen den Zahnreihen: dunkel (Mundhöhle, Zähne der anderen Seite) statt durchsichtig */
        const ob = sk.oz.map(q => [q[1], q[2]]), un = sk.uz.map(q => [q[1], q[2]]), x0 = Math.max(Math.min(...sk.oz.map(q => q[1] - q[3] / 2)), Math.min(...sk.uz.map(q => q[1] - q[3] / 2))), x1 = Math.min(Math.max(...sk.oz.map(q => q[1] + q[3] / 2)), Math.max(...sk.uz.map(q => q[1] + q[3] / 2)));
        const yb = (Lz, x) => { let b = Lz[0]; Lz.forEach(p => { if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p; }); return b[1]; }, n = 14, P = [];
        for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; P.push([x, yb(ob, x) - .15]); } for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; P.push(drehUm([x, yb(un, x) + .15], [0, 0], -tz.maul)); }
        imKopf(() => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); const g = c.createLinearGradient(0, P[0][1], 0, P[P.length - 1][1]); g.addColorStop(0, nurForm ? 'rgba(60,48,38,.35)' : 'rgba(48,38,30,.92)'); g.addColorStop(1, nurForm ? 'rgba(80,64,50,.35)' : 'rgba(86,70,54,.92)'); c.fillStyle = g; c.fill(); }); },
      kauplatte: f => { const sk = S(); if (!sk.platte) return; imKopf(() => { glatt(c, sk.platte); c.fillStyle = f || '#c9a98a'; c.fill(); c.strokeStyle = '#7a4a30'; c.lineWidth = .1; c.stroke(); if (nurForm) return; const [p0, p1, p2, p3] = sk.platte; c.strokeStyle = 'rgba(120,60,30,.35)'; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(...lerp(p0, p1, i / 5)); c.lineTo(...lerp(p3, p2, i / 5)); c.stroke(); } }); merk('kauplatte', sk.platte.map(p => kopfW(p))); },
      wirbel: f => { const a = A(), W0 = wirbelListe(), sk = a.sk, P = [], breit = a.fussArt === 'huf';
        const koerper = (bl, bh) => form(f, [[-bl * .5, -bh * .5, 1], [0, -bh * .4], [bl * .5, -bh * .5, 1], [bl * .5, bh * .5, 1], [0, bh * .32], [-bl * .5, bh * .5, 1]], .08, [0, -bh * .6], [0, bh * .7]);
        const dorn = (bl, bh, lg, ng, fuss, kopf) => { const tx = Math.sin(ng) * lg, ty = -bh * .5 - Math.cos(ng) * lg; form(f, [[-fuss, -bh * .45], [tx - kopf * 1.05, ty + lg * .16], [tx - kopf, ty + .05], [tx + kopf, ty], [tx + kopf * 1.1, ty + lg * .2], [fuss, -bh * .45]], .08, [tx - fuss, ty], [fuss * 1.5, 0]); };
        const bogen = (bl, bh) => form(f, [[-bl * .62, -bh * .74], [-bl * .3, -bh * .98], [bl * .25, -bh * .98], [bl * .68, -bh * .7], [bl * .5, -bh * .4], [-bl * .5, -bh * .4]], .07, [0, -bh], [0, -bh * .3]);
        W0.forEach(q => { const { p, w, art, i, n, ab } = q; let bl = ab * .84, bh = 1.5 * sk, hoch = 0, sp = 0; c.save(); c.translate(p[0], p[1]); c.rotate(w);
          if (art === 'hals') { bh = (breit ? 1.7 : 1.45) * sk; /* Raubtiere: schlanke, lange Halswirbel; Halswirbel von der Seite: Atlas (Flügel), Axis (Zahn, Dornkamm), C3–C7 mit Körper, Gelenk-, Quer- und Dornfortsatz */
            if (i === 0) { const kd = S().kond, Kc = kopfW([kd[0] + kd[2] * .2, kd[1]]), p1 = W0[1].p, wa = Math.atan2(p1[1] - Kc[1], p1[0] - Kc[0]), D = abst(Kc, p1), al = Math.min(D * .45, bl * .82), pa = lerp(Kc, p1, (D * .05 + al / 2) / D);
              c.rotate(-w); c.translate(pa[0] - p[0], pa[1] - p[1]); c.rotate(wa); /* der Atlas sitzt am Gelenkhöcker des Hinterhaupts (Kopfgelenk: Nicken); er ist kurz und hat weder Körper noch Dornfortsatz */
              form(f, [[-al * .5, -bh * .2], [-al * .42, -bh * .7], [0, -bh * .86], [al * .44, -bh * .68], [al * .5, -bh * .2], [0, -bh * .1]], .08, [0, -bh * .9], [0, -bh * .1]); /* oberer Bogen */
              form(f, [[-al * .6, -bh * .34], [-al * .1, -bh * .44], [al * .5, -bh * .36], [al * .86, -bh * .02], [al * .94, bh * .5], [al * .5, bh * .86], [-al * .15, bh * .8], [-al * .58, bh * .46], [-al * .72, bh * .02]], .09, [-al * .3, -bh * .5], [al * .4, bh * .9]); /* Atlasflügel: breite Platte */
              if (!nurForm) { c.lineCap = 'round'; rund([-al * .2, -bh * .06], al * .12, bh * .09, 0, dunkel(.6)); rund([al * .36, -bh * .1], al * .08, bh * .07, 0, dunkel(.5)); /* Flügelloch, Zwischenwirbelloch */
                linie([[-al * .56, bh * .34], [-al * .1, bh * .64], [al * .46, bh * .7], [al * .82, bh * .4]], hell(.6), .16 * sk); linie([[-al * .5, -bh * .28], [0, -bh * .38], [al * .5, -bh * .3]], dunkel(.3), .09); } hoch = bh; }
            else if (i === 1) { const kd = S().kond, D = abst(kopfW([kd[0] + kd[2] * .2, kd[1]]), p), xc = -Math.max(bl * .6, D * .93 - Math.min(D * .45, bl * .82)), ko = breit ? 1.3 : 1.12, xv = xc + (breit ? bl * .2 : -bl * .34); /* Axis: längster Halswirbel; Raubtiere mit langem, niedrigem Kamm (überragt den Atlas), Paarhufer mit hohem Kamm */
              form(f, [[-bl * .05, bh * .2], [bl * .4, bh * .34], [bl * .74, bh * .76], [bl * .5, bh * .84], [bl * .1, bh * .56]], .07); /* Querfortsatz nach hinten */
              form(f, [[xc - bl * .3, -bh * .02], [xc - bl * .05, -bh * .18], [xc + bl * .2, -bh * .2], [bl * .5, -bh * .16], [bl * .56, bh * .24], [bl * .46, bh * .56], [xc + bl * .12, bh * .48], [xc - bl * .06, bh * .22]], .08, [0, -bh * .3], [0, bh * .7]); /* Körper mit Zahn (Dens), der in den Atlasring ragt (Drehgelenk: Kopfschütteln) */
              form(f, [[xc + bl * .14, -bh * .18, 1], [xv, -bh * .6], [xv + bl * .1, -bh * ko * .86], [(xv + bl * .5) / 2, -bh * ko], [bl * .5, -bh * ko * .96], [bl * .84, -bh * .86], [bl * .8, -bh * .5], [bl * .55, -bh * .18, 1]], .08, [0, -bh * ko], [0, -bh * .1]); /* Dornkamm */
              if (!nurForm) { c.lineCap = 'round'; linie([[xv + bl * .12, -bh * .68], [(xv + bl * .5) / 2, -bh * ko * .86], [bl * .5, -bh * ko * .82]], hell(.55), .16 * sk); linie([[xc + bl * .14, -bh * .2], [xc / 2, -bh * .25], [bl * .55, -bh * .18]], dunkel(.32), .09); rund([bl * .66, -bh * .66], bl * .13, bh * .14, 0, hell(.4)); } hoch = bh * ko; }
            else { const lg = i < 5 ? (.3 + (i - 2) * .12) * sk : i === 5 ? 1 * sk : a.dorn.hals;
              if (i === 5) form(f, [[-bl * .3, bh * .2], [-bl * .6, bh * .6], [-bl * .46, bh * 1.16], [bl * .2, bh * 1.24], [bl * .52, bh * .9], [bl * .4, bh * .4]], .07, [0, bh * .2], [0, bh * 1.3]); /* 6. Halswirbel: große Bauchplatte am Querfortsatz */
              else if (i === 6) form(f, [[-bl * .25, bh * .15], [-bl * .42, bh * .5], [-bl * .1, bh * .8], [bl * .3, bh * .6], [bl * .25, bh * .2]], .07);
              else form(f, [[-bl * .15, bh * .2], [-bl * .66, bh * .6], [-bl * .56, bh * .92], [-bl * .06, bh * .7], [bl * .36, bh * .98], [bl * .6, bh * .8], [bl * .32, bh * .3]], .07, [0, bh * .1], [0, bh]); /* zweizipfliger Querfortsatz, schaut unter dem Körper hervor */
              form(f, [[-bl * .48, -bh * .16, 1], [-bl * .58, bh * .18], [-bl * .48, bh * .52], [-bl * .1, bh * .46], [bl * .38, bh * .6], [bl * .5, bh * .26], [bl * .44, -bh * .14, 1]], .08, [0, -bh * .2], [0, bh * .7]); /* Wirbelkörper: vorn gewölbter Kopf, hinten Pfanne */
              dorn(bl, bh * 1.3, lg, .15, bl * .26, bl * .13);
              form(f, [[-bl * .66, -bh * .5], [-bl * .4, -bh * .76], [-bl * .05, -bh * .62], [bl * .3, -bh * .8], [bl * .72, -bh * .62], [bl * .6, -bh * .32], [bl * .3, -bh * .12], [-bl * .3, -bh * .14], [-bl * .58, -bh * .26]], .08, [0, -bh * .9], [0, -bh * .05]); /* Wirbelbogen mit vorderem und hinterem Gelenkfortsatz */
              if (!nurForm) { c.lineCap = 'round'; rund([-bl * .42, -bh * .54], bl * .14, bh * .12, 0, hell(.4)); rund([bl * .46, -bh * .58], bl * .14, bh * .12, 0, hell(.4)); linie([[-bl * .5, -bh * .14], [0, -bh * .19], [bl * .46, -bh * .12]], dunkel(.3), .09); } hoch = bh + lg; } }
          else if (art === 'brust') { const [lg, ng] = dornBei(a.dorn.brust, i / (n - 1)); dorn(bl, bh, lg, ng, bl * .34, breit ? bl * .3 : bl * .2); bogen(bl, bh); koerper(bl, bh); hoch = bh * .5 + lg; sp = [Math.sin(ng) * lg, -bh * .5 - Math.cos(ng) * lg]; }
          else if (art === 'lende') { bh = 1.65 * sk; const [lg, ng] = a.dorn.lende; dorn(bl, bh, lg, ng, bl * .36, bl * .34); bogen(bl, bh); koerper(bl, bh);
            if (breit) form(f, [[-bl * .42, -bh * .32], [bl * .36, -bh * .36], [bl * .48, -bh * .05], [bl * .2, bh * .18], [-bl * .36, bh * .2], [-bl * .52, -bh * .05]], .07); /* Querfortsatz: beim Paarhufer waagerechte Platte, beim Raubtier nach vorn-unten */
            else form(f, [[bl * .22, -bh * .32], [-bl * .25, -bh * .22], [-bl * .78, bh * .52], [-bl * .64, bh * .8], [-bl * .1, bh * .34], [bl * .3, bh * .04]], .07); hoch = bh * .5 + lg; }
          else { const t = i / (n - 1); bh = (1.2 - t * .85) * sk; bl = ab * (.86 - t * .1); if (i < 5) { const fh = bh * (1.25 - i * .2); form(f, [[-bl * .3, -bh * .4], [-bl * .1, -bh * .4 - fh], [bl * .3, -bh * .4 - fh * .9], [bl * .32, -bh * .4]], .06); form(f, [[-bl * .3, bh * .3], [0, bh * (.9 - i * .08)], [bl * .3, bh * .3]], .06); }
            form(f, [[-bl * .5, -bh * .55, 1], [-bl * .3, -bh * .36], [bl * .3, -bh * .36], [bl * .5, -bh * .55, 1], [bl * .5, bh * .55, 1], [bl * .3, bh * .36], [-bl * .3, bh * .36], [-bl * .5, bh * .55, 1]], .07, [0, -bh * .6], [0, bh * .7]); hoch = bh; }
          if (art !== 'schwanz' && !schattenLauf && !(art === 'hals' && i === 0)) { c.fillStyle = f ? 'rgba(255,255,255,.5)' : 'rgba(176,206,230,.9)'; c.fillRect(bl * .5, -bh * (art === 'hals' ? .12 : .4), ab - bl, bh * (art === 'hals' ? .5 : .78)); } /* Bandscheibe */
          c.restore(); const rb = Math.max(bl * .55, bh * (art === 'schwanz' ? .7 : 1)); merk('wirbel', [[p[0] - rb, p[1] - rb], [p[0] + rb, p[1] + rb]]); if (sp) merkAchse('wirbel', p, [p[0] + sp[0] * Math.cos(w) - sp[1] * Math.sin(w), p[1] + sp[0] * Math.sin(w) + sp[1] * Math.cos(w)], bl * .3, 2); });
        const [k0, k1] = a.kreuz, Ls = abst(k0, k1), bh = 1.6 * sk, hk = a.dorn.lende[0] * .72; c.save(); c.translate(k0[0], k0[1]); c.rotate(Math.atan2(k1[1] - k0[1], k1[0] - k0[0])); /* Kreuzbein: verwachsene Wirbel mit Kamm */
        form(f, [[Ls * .03, -bh * .4], [Ls * .08, -bh * .45 - hk], [Ls * .5, -bh * .42 - hk * .95], [Ls * .9, -bh * .3 - hk * .62], [Ls * .98, -bh * .3]], .08);
        form(f, [[-Ls * .04, -bh * .5, 1], [Ls, -bh * .34, 1], [Ls * 1.02, bh * .3, 1], [Ls * .5, bh * .44], [-Ls * .04, bh * .56, 1]], .09, [0, -bh * .6], [0, bh * .7]);
        if (!nurForm) { c.strokeStyle = dunkel(.5); c.lineWidth = .09; for (let i = 1; i < a.n.kreuz; i++) { const x = Ls * i / a.n.kreuz; c.beginPath(); c.moveTo(x, -bh * .42 - hk * .7); c.lineTo(x, bh * .42); c.stroke(); } } c.restore();
        merkAchse('wirbel', k0, k1, bh, 2); },
      rippen: f => { const R = rippenGeo(), P = [], sk = A().sk; c.lineCap = 'round';
        if (!schattenLauf) { c.strokeStyle = f ? 'rgba(0,0,0,.3)' : 'rgba(126,125,112,.75)'; R.forEach(r => { c.lineWidth = (r.b0 + r.b1) * .5; c.beginPath(); c.moveTo(r.kopf[0] + .9 * sk, r.kopf[1] + .4); c.bezierCurveTo(r.k1[0] + 1.3 * sk, r.k1[1], r.k2[0] + 1.5 * sk, r.k2[1] - .3, r.J[0] + 1.2 * sk, r.J[1] - .5 * sk); c.stroke(); }); } /* Rippen der abgewandten Seite */
        R.forEach(r => { if (r.ziel || r.kz) { const z = r.ziel || r.kz, kr = [r.J[0] * .62 + z[0] * .38, Math.max(r.J[1], z[1]) + abst(r.J, z) * (r.kz ? 0 : .14)]; c.beginPath(); c.moveTo(...r.J); c.quadraticCurveTo(...kr, ...z); /* Rippenknorpel */
            if (schattenLauf) { c.strokeStyle = f; c.lineWidth = r.b1 * .8; c.stroke(); } else { c.strokeStyle = 'rgba(70,104,140,.8)'; c.lineWidth = r.b1 * .82 + .2; c.stroke(); c.strokeStyle = f || '#bdd6ec'; c.lineWidth = r.b1 * .82; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = r.b1 * .25; c.stroke(); } merkLinie('rippen', [r.J, lerp(r.J, z, .5), z]); } });
        R.forEach(r => { const V = [], H = [], N = 8; for (let k = 0; k <= N; k++) { const t = k / N, p = bez(r.kopf, r.k1, r.k2, r.J, t), q = bez(r.kopf, r.k1, r.k2, r.J, Math.min(1, t + .02)), p0 = bez(r.kopf, r.k1, r.k2, r.J, Math.max(0, t - .02)), d = einh(p0, q), b = (r.b0 + (r.b1 - r.b0) * Math.min(1, t * 1.25)) * .5; V.push([p[0] - d[1] * b, p[1] + d[0] * b]); H.push([p[0] + d[1] * b, p[1] - d[0] * b]); }
          const m = bez(r.kopf, r.k1, r.k2, r.J, .5); form(f, [...V, ...H.reverse()], .09, [m[0] - r.b1, m[1] - .3], [m[0] + r.b1, m[1] + .3]); knubbel(f, r.kopf, r.b0 * .7, r.b0 * .62, 0, .07); merkLinie('rippen', [0, .2, .4, .6, .8, 1].map(t => bez(r.kopf, r.k1, r.k2, r.J, t))); }); },
      brustbein: f => { const a = A(), [p, q] = a.brustbein, n = a.sternebrae, sk = a.sk, Lb = abst(p, q), hs = (tier === 'rind' ? 1.3 : tier === 'schwein' ? 1.1 : 1) * sk, sl = Lb / n; c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
        if (!schattenLauf) { glatt(c, [[Lb - .2, -hs * .5], [Lb + 1.6 * sk, -hs * .55], [Lb + 3.2 * sk, -hs * .1], [Lb + 3 * sk, hs * .4], [Lb + 1.4 * sk, hs * .5], [Lb - .2, hs * .5]]); c.fillStyle = f || '#bdd6ec'; c.fill(); c.strokeStyle = 'rgba(70,104,140,.8)'; c.lineWidth = .1; c.stroke(); c.fillStyle = f ? 'rgba(255,255,255,.5)' : 'rgba(176,206,230,.9)'; c.fillRect(0, -hs * .4, Lb, hs * .8); } /* Schwertfortsatz-Knorpel, Knorpelfugen */
        for (let i = 0; i < n; i++) { const x0 = i * sl + (i ? sl * .07 : -.6 * sk), x1 = (i + 1) * sl - sl * .07, yb = Math.sin(Math.PI * (i + .5) / n) * hs * .25, ho = i ? hs * .5 : hs * .62;
          form(f, [[x0, -ho + yb, i ? 1 : 0], [(x0 + x1) / 2, -ho * .72 + yb], [x1, -ho + yb, 1], [x1, ho + yb, 1], [(x0 + x1) / 2, ho * .76 + yb], [x0, ho * (i ? 1 : .6) + yb, i ? 1 : 0]], .08, [0, -hs], [0, hs]); } c.restore();
        merkAchse('brustbein', p, plus(q, einh(p, q), 2.4 * sk), hs * .7, 5); },
      schulter: f => { const a = A(), s = a.schulter, sk = a.sk, M = lerp(s.D1, s.D2, .45), d = einh(s.S, M), n = [d[1], -d[0]], Lh = abst(s.S, M), kh = { hund: .5, katze: .4, rind: 1.3, schwein: .9 }[tier] * sk;
        const pk = (t, q) => [s.S[0] + d[0] * t * Lh + n[0] * q * sk, s.S[1] + d[1] * t * Lh + n[1] * q * sk];
        if (!schattenLauf) { glatt(c, [s.Cr, s.D1, s.D2, s.Ca, plus(s.Ca, d, kh * .8), plus(s.D2, d, kh * 1.15), plus(s.D1, d, kh * 1.15), plus(s.Cr, d, kh * .7)]); c.fillStyle = f || '#c3d9ec'; c.fill(); c.strokeStyle = 'rgba(70,104,140,.75)'; c.lineWidth = .1; c.stroke(); } /* Schulterblattknorpel */
        const P = [pk(-.03, -1.35), pk(.2, -.72), plus(lerp(pk(.2, -.72), s.Cr, .55), n, -.5 * sk), [s.Cr[0], s.Cr[1], 1], s.D1, s.D2, [s.Ca[0], s.Ca[1], 1], lerp(s.Ca, pk(.22, .85), .55), pk(.22, .85), pk(.02, 1.25), pk(-.045, .1)];
        form(f, P, .12, plus(s.D1, n, -1), plus(s.S, n, 3));
        const sp0 = lerp(s.S, M, .94), ak = { hund: 1.5, katze: 1.3, rind: 3.4, schwein: 4.4 }[tier], sp1 = pk(0, -.2), spA = plus(plus(s.S, d, ak * sk), n, -.25 * sk);
        if (!nurForm) { fleck([plus(sp0, n, -.2 * sk), lerp(s.D1, s.Cr, .5), lerp(pk(.2, -.72), s.Cr, .4), pk(.3, -.3), lerp(sp0, spA, .5)], dunkel(.13)); /* Vordergrätengrube */
          fleck([plus(sp0, n, .5 * sk), lerp(s.D2, s.Ca, .6), lerp(s.Ca, pk(.22, .85), .4), pk(.3, .55), plus(lerp(sp0, spA, .55), n, .55 * sk)], dunkel(.2)); } /* Hintergrätengrube im Schatten der Gräte */
        form(f, [plus(sp0, n, -.2 * sk), plus(sp0, n, .25 * sk), plus(lerp(sp0, spA, .5), n, (tier === 'schwein' ? 1.5 : .5) * sk), plus(spA, n, .62 * sk), plus(spA, d, -.55 * sk), plus(spA, n, -.4 * sk), plus(lerp(sp0, spA, .5), n, -.3 * sk)], .09, plus(M, n, -2), plus(M, n, 2)); /* Schultergräte mit Gräteneck */
        if (tier === 'katze') form(f, [plus(spA, n, .3 * sk), plus(plus(spA, n, 1.5 * sk), d, .3 * sk), plus(plus(spA, n, 1.4 * sk), d, -.4 * sk), plus(spA, d, -.5 * sk)], .07); /* Katze: hakenförmiger Fortsatz am Gräteneck */
        if (tier === 'katze') langKn(f, plus(s.S, [-1.1 * sk, -.9 * sk]), plus(s.S, [-3.3 * sk, .5 * sk]), .2 * sk, .2 * sk, .15 * sk, .07); /* Katze: kleines Schlüsselbein, liegt frei im Muskel vor dem Schultergelenk */
        linie([plus(sp0, n, -.15 * sk), plus(lerp(sp0, spA, .5), n, -.22 * sk), plus(spA, n, -.3 * sk)], hell(.7), .22 * sk);
        if (!nurForm) { c.beginPath(); c.ellipse(...pk(-.02, 0), 1.15 * sk, .42 * sk, Math.atan2(n[1], n[0]), 0, 7); c.fillStyle = dunkel(.3); c.fill(); } /* Gelenkpfanne */
        const hb = abst(s.Cr, s.Ca) / (2 * sk) - 1.2; for (let i = 0; i < 4; i++) { const t0 = i / 4, t1 = (i + 1) / 4, q0 = 1.2 + t0 * hb, q1 = 1.2 + t1 * hb; merk('schulter', [pk(t0, -q0), pk(t0, q0), pk(t1, -q1), pk(t1, q1)]); } },
      becken: f => { const b = A().becken, k = b.k, { TC, H, TI } = b, e1 = einh(H, TC), l1 = abst(H, TC), n1 = [-e1[1], e1[0]], e2 = einh(H, TI), l2 = abst(H, TI), n2 = [e2[1], -e2[0]];
        const pt = ([typ, t, q]) => typ === 'i' ? [H[0] + e1[0] * t * l1 + n1[0] * q * k * (t > .6 ? b.fl : 1), H[1] + e1[1] * t * l1 + n1[1] * q * k * (t > .6 ? b.fl : 1)] : [H[0] + e2[0] * t * l2 + n2[0] * q * k, H[1] + e2[1] * t * l2 + n2[1] * q * k];
        const P = FORM.becken.map(pt); form(f, P, .12, pt(['i', 1, 1.5]), pt(['s', .6, -2.8]));
        if (!nurForm) { fleck([pt(['i', .95, -1.2]), pt(['i', 1, .9]), pt(['i', .74, 1.4]), pt(['i', .42, .6]), pt(['i', .45, -.6]), pt(['i', .72, -1.1])], dunkel(.17)); /* Darmbeinschaufel: flache Mulde */
          c.lineCap = 'round'; linie([pt(['i', .97, -1.9]), pt(['i', 1.08, -1]), pt(['i', 1.1, .2]), pt(['i', 1.05, 1.5]), pt(['i', .95, 1.95])], hell(.75), .34 * k); /* Darmbeinkamm */
          linie([pt(['i', .5, 1.2]), pt(['i', .2, .95]), pt(['s', .25, 1.05])], hell(.5), .26 * k); linie([pt(['s', .9, .9]), pt(['s', 1.05, .5]), pt(['s', 1, -1.1])], hell(.7), .3 * k); /* Sitzbeinstachel, Sitzbeinhöcker */
          const lo = pt(['s', .47, -.95]), g = c.createRadialGradient(lo[0] - .3, lo[1] - .3, .1, lo[0], lo[1], l2 * .3); g.addColorStop(0, 'rgba(30,24,20,.75)'); g.addColorStop(1, 'rgba(70,56,40,.55)'); c.beginPath(); c.ellipse(lo[0], lo[1], l2 * .23, .55 * k, Math.atan2(e2[1], e2[0]), 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = BEIN_R; c.lineWidth = .1; c.stroke(); /* Hüftloch */
          c.beginPath(); c.arc(H[0], H[1], 1.4 * k, 0, 7); c.fillStyle = dunkel(.32); c.fill(); c.strokeStyle = hell(.7); c.lineWidth = .26 * k; c.beginPath(); c.arc(H[0], H[1], 1.52 * k, -.3, 2.2); c.stroke(); c.strokeStyle = BEIN_R; c.lineWidth = .1; c.beginPath(); c.arc(H[0], H[1], 1.66 * k, 0, 7); c.stroke(); } /* Hüftpfanne mit Rand */
        merkAchse('becken', H, pt(['i', 1.05, 0]), 1.9 * k, 4); merkAchse('becken', H, pt(['s', 1.02, -.4]), 1.7 * k, 3); },
      oberarm: (f, B) => { const [S0, E] = B.v, u = A().sk, P = kn(f, S0, E, FORM.oberarm, u, .11); if (!nurForm) { const o = lok(S0, E, u); c.lineCap = 'round';
          linie([o(0, -1.25, .2), o(0, -.2, .55), o(0, 1.2, 1.3)], dunkel(.4), .09); linie([o(.08, 0, -1.2), o(.2, 0, -1), o(.36, 0, -.6)], dunkel(.3), .09); /* Gelenkkopf, Deltaleiste */
          rund(o(1, -1.55, .7), .5 * u, .65 * u, 0, dunkel(.28)); c.beginPath(); c.arc(...o(1, .05, -.05), .95 * u, 0, 7); c.strokeStyle = dunkel(.38); c.lineWidth = .09; c.stroke(); rund(o(1, -.15, -.3), .5 * u, .5 * u, 0, hell(.5)); /* Ellenbogengrube, Gelenkrolle */
          rund(o(0, -.5, 1.05), .7 * u, .8 * u, 0, hell(.45)); glanz(o(.12, 0, 0), o(.82, 0, 0), u); } merkAchse('oberarm', S0, E, 1.7 * u, 4); return null; },
      unterarm: (f, B) => { const [, E, Cc] = B.v, sk = A().sk, ue = sk * (tier === 'schwein' ? 1.12 : 1), o = lok(E, Cc, ue);
        const Pe = kn(f, E, Cc, tier === 'rind' ? FORM.elle.map(([t, a, s, e]) => [t, a, t > .2 && t < 1 ? .95 - (.95 - s) * .55 : s, e]) : FORM.elle, ue, .1); /* Elle mit Ellenbogenhöcker (beim Rind mit der Speiche verwachsen) */
        if (!nurForm) { c.lineCap = 'round'; linie([o(0, -2.6, 1.5), o(0, -1.4, 1.75), o(0, 0, 1.6)], hell(.55), .3 * sk); }
        const Ps = kn(f, E, Cc, FORM.speiche, sk, .11); glanz(lok(E, Cc, sk)(.12, 0, -.2), lok(E, Cc, sk)(.88, 0, -.15), sk); merkAchse('unterarm', o(0, -3, 1.4), o(0, 0, .6), 1.2 * sk, 1); merkAchse('unterarm', E, Cc, 1.5 * sk, 4); return null; },
      vorderfuss: (f, B) => { fussMalen(f, B.v[2], B.v[3], B.v[4], B.v[5], 'v'); return null; },
      oberschenkel: (f, B) => { const [H, K] = B.h, u = A().sk, P = kn(f, H, K, FORM.oberschenkel, u, .11); if (!nurForm) { const o = lok(H, K, u); c.lineCap = 'round';
          c.beginPath(); c.arc(...o(0, -.2, -.5), 1.15 * u, 0, 7); c.strokeStyle = dunkel(.35); c.lineWidth = .09; c.stroke(); rund(o(0, -.5, -.8), .55 * u, .55 * u, 0, hell(.5)); /* Gelenkkopf in der Hüftpfanne */
          linie([o(0, -1.9, .3), o(0, -.9, .6), o(.06, 0, .5)], dunkel(.35), .09); rund(o(0, -1.2, 1.15), .45 * u, .6 * u, 0, hell(.4)); /* großer Rollhügel */
          linie([o(1, -2.5, -.6), o(1, -1.5, -.2), o(1, -.5, .3)], dunkel(.35), .09); rund(o(1, -1.3, 1.3), .6 * u, .7 * u, 0, hell(.42)); /* Kniescheibenrolle und Gelenkknorren */
          glanz(o(.15, 0, 0), o(.8, 0, 0), u); } merkAchse('oberschenkel', H, K, 1.8 * u, 4); return null; },
      knie: (f, B) => { const [H, K] = B.h, u = A().sk, o = lok(H, K, u), p = o(1, -1.75, -2.45), d = einh(H, K); if (!nurForm) { c.lineCap = 'round'; c.strokeStyle = 'rgba(232,238,244,.75)'; c.lineWidth = .4 * u; c.beginPath(); c.moveTo(...p); c.lineTo(...lok(K, B.h[2], u)(0, .9, -1.9)); c.stroke(); } /* Kniescheibenband */
        knubbel(f, p, .62 * u, 1 * u, Math.atan2(d[1], d[0]) - Math.PI / 2); return [plus(p, [-1, -1.2]), plus(p, [1, 1.2])]; },
      unterschenkel: (f, B) => { const [, K, Tt] = B.h, u = A().sk, o = lok(K, Tt, u), P = [];
        if (tier !== 'rind') { const w = tier === 'schwein' ? .5 : .3; langKn(f, o(0, 1, 1.7), o(1, -.2, 1.05), w * 1.3 * u, w * 1.4 * u, w * u, .08); P.push(o(0, 1, 2.2)); } /* Wadenbein (beim Rind zurückgebildet) */
        P.push(...kn(f, K, Tt, FORM.schienbein, u, .11)); if (!nurForm) { c.lineCap = 'round'; linie([o(0, .9, -1.8), o(.14, 0, -1.35), o(.32, 0, -.75)], hell(.6), .3 * u); linie([o(0, 1.2, -1.2), o(.16, 0, -.9), o(.34, 0, -.45)], dunkel(.3), .09); /* Schienbeinkamm */ glanz(o(.36, 0, 0), o(.9, 0, 0), u, 0, 1, .26); } merkAchse('unterschenkel', K, Tt, 1.6 * u, 4); return null; },
      hinterfuss: (f, B) => { const [, , Tt, F, Z, CT, AK] = B.h, u = A().sk, P = kn(f, Tt, CT, [[0, -.5, -.85], [.45, 0, -.6], [1, -.3, -.8], [1, .5, -.3], [1, .45, .55], [.5, 0, .62], [0, -.4, .95], [0, -1, 0]], u, .1); /* Fersenbein mit Fersenhöcker */
        knubbel(f, Tt, 1.05 * u, .95 * u, 0, .09); if (!nurForm) { c.beginPath(); c.arc(Tt[0], Tt[1], .6 * u, 3.4, 5.9); c.strokeStyle = dunkel(.4); c.lineWidth = .09; c.stroke(); } /* Sprungbein mit Gelenkrolle */
        merkAchse('hinterfuss', Tt, CT, 1 * u, 2); fussMalen(f, Tt, F, Z, AK, 'h'); return null; },
      krallen: (f, B) => { const P = [], u = A().sk, ein = tier === 'katze'; [[B.v[3], B.v[4]], [B.h[3], B.h[4]]].forEach(([F, Z]) => zehen(F, Z, u).forEach(([Fz, Zz]) => { const d = einh(Fz, Zz), n = [d[1], -d[0]];
          const b = ein ? plus(plus(Zz, d, -.9 * u), n, -.75 * u) : plus(Zz, d, -.15 * u), sp = ein ? plus(plus(Zz, d, .25 * u), n, -1 * u) : [Zz[0] + d[0] * 1.2 * u - .25 * u, Zz[1] + d[1] * 1.2 * u + .45 * u], kr = ein ? plus(lerp(b, sp, .5), n, -.5 * u) : plus(lerp(b, sp, .45), n, -.55 * u);
          c.beginPath(); c.moveTo(...plus(b, n, -.38 * u)); c.quadraticCurveTo(...kr, ...sp); c.quadraticCurveTo(...plus(lerp(b, sp, .55), n, ein ? -.1 * u : .05 * u), ...plus(b, n, .3 * u)); c.closePath();
          if (schattenLauf) { c.fillStyle = f; c.fill(); } else { const g = c.createLinearGradient(b[0], b[1], sp[0], sp[1]); g.addColorStop(0, f || (fernLauf ? '#6e6a62' : '#8a7b68')); g.addColorStop(1, f || (fernLauf ? '#33302c' : '#2b2622')); c.fillStyle = g; c.fill(); c.strokeStyle = '#1c1917'; c.lineWidth = .07; c.stroke(); } merk('krallen', [b, sp]); })); return null; },
      hufe: (f, B) => { const P = [], sk = A().sk; [[B.v[3], B.v[4], B.v[5]], [B.h[3], B.h[4], B.h[6]]].forEach(([F, Z, AK]) => { const d = einh(F, Z), w = Math.atan2(d[1], d[0]) - Math.atan2(5.8, -3.6);
          const huf = (Zp, gr, hinten) => { const pk = (x, y) => drehUm([Zp[0] + x * gr, Zp[1] + y * gr], Zp, w), sp = pk(0, 0), sohle = pk(3.1, .12), ball = pk(3.5, -.9), kh = pk(3, -2), ko = pk(1.3, -2.75);
            c.beginPath(); c.moveTo(...sp); c.lineTo(...sohle); c.quadraticCurveTo(...pk(3.7, -.1), ...ball); c.quadraticCurveTo(...pk(3.5, -1.7), ...kh); c.quadraticCurveTo(...pk(2.1, -2.6), ...ko); c.quadraticCurveTo(...pk(.5, -1.6), ...sp); c.closePath();
            if (schattenLauf) { c.fillStyle = f; c.fill(); return; } const g = c.createLinearGradient(ko[0], ko[1], sohle[0], sohle[1]); g.addColorStop(0, f || (hinten ? 'rgba(84,70,58,.86)' : 'rgba(112,92,72,.8)')); g.addColorStop(1, f || (hinten ? 'rgba(30,22,16,.9)' : 'rgba(44,32,22,.84)')); c.fillStyle = g; c.fill(); c.strokeStyle = '#1c1917'; c.lineWidth = .09; c.stroke();
            if (!nurForm) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .16 * gr; c.lineCap = 'round'; c.beginPath(); c.moveTo(...pk(1.1, -2.2)); c.lineTo(...pk(.35, -.5)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .08; [.9, 1.5].forEach(o => { c.beginPath(); c.moveTo(...pk(1.3 + o * .5, -2.6 + o * .3)); c.lineTo(...pk(.4 + o * .9, -.2)); c.stroke(); }); } merk('hufe', [sp, sohle, ko, kh]); };
          huf(plus(Z, [-.75 * sk, -.2 * sk]), .92 * sk, true); huf(Z, sk, false); /* innere (abgewandte) und äußere Klaue */
          const ak = AK || drehUm(plus(F, [.5 * sk, 2 * sk]), F, w), g2 = (AK ? .5 : .32) * sk; huf(plus(ak, [-.4 * sk, -.1]), g2 * .9, true); huf(ak, g2, false); }); return null; } /* Afterklauen */
    };
    const zehen = (F, Z, u) => { const d = einh(F, Z), n = [d[1], -d[0]]; return [[plus(F, n, -.75 * u), plus(Z, [-1.35 * u, .1 * u])], [F, Z], [plus(plus(F, n, .7 * u), d, -.75 * u), plus(Z, [1.35 * u, .05 * u])]]; }; /* Pfote von der Seite: zwei mittlere Zehen (weiter vorn), äußere Zehe kürzer */
    const klaue = (f, Fz, Zz, u, dk) => { /* Zehe des Paarhufers: Fesselbein, Kronbein und keilförmiges Klauenbein (steckt im Hornschuh) */
      const d = einh(Fz, Zz), w = Math.atan2(d[1], d[0]) - Math.atan2(5.8, -3.6), pk = (x, y) => drehUm([Zz[0] + x * u, Zz[1] + y * u], Zz, w), K3 = pk(1.6, -2.05), J1 = lerp(Fz, K3, .58);
      langKn(f, Fz, J1, dk * .6 * u, dk * .52 * u, dk * .36 * u); langKn(f, J1, K3, dk * .52 * u, dk * .5 * u, dk * .4 * u); form(f, [pk(1.05, -2.35), pk(2.15, -1.95), pk(2.55, -.4), pk(1.3, -.32), [...pk(.32, -.36), 1], pk(.62, -1.35)], .08); };
    const fussMalen = (f, Cc, F, Z, AK, s) => { /* Handwurzel/Fußwurzel, Mittelhand/Mittelfuß, Zehen; Pfote oder Paarhufer */
      const u = A().sk, o = lok(Cc, F, u), P = [Cc, F, Z], klotz = (a0, a1, s0, s1) => form(f, [o(0, a0, s0), o(0, a0, s1), o(0, a1, s1), o(0, a1, s0)], .08);
      if (s === 'v') { knubbel(f, o(0, -.15, 1.55), .7 * u, .5 * u, Math.atan2(F[1] - Cc[1], F[0] - Cc[0]) + .9, .08); klotz(-.7, .12, -1.05, .05); klotz(-.7, .12, -.05, 1); klotz(.1, .85, -1, -.2); klotz(.1, .85, -.25, .45); klotz(.1, .85, .4, .95); } /* Handwurzel: zwei Reihen, hinten das Erbsenbein */
      else { klotz(.45, 1.05, -1, .1); klotz(.75, 1.25, -.2, .9); klotz(.1, .7, -.95, -.1); } /* Fußwurzelknochen unter dem Sprungbein */
      const a0 = s === 'v' ? .85 : 1.2;
      if (tier === 'rind') { kn(f, Cc, F, [[0, a0, -1], [0, a0, 1], [.2, 0, .72], [.8, 0, .7], [1, -1.2, .95], [1, -.2, 1.05], [1, .35, .6], [1, .35, -.6], [1, -.2, -1.05], [1, -1.2, -.95], [.8, 0, -.7], [.2, 0, -.72]], u, .1); /* Röhrbein: zwei verwachsene Mittelhand-/Mittelfußknochen */
        if (!nurForm) { c.lineCap = 'round'; linie([o(0, a0 + .6, -.1), o(.5, 0, -.12), o(1, -1, -.1)], dunkel(.4), .1); glanz(o(.15, 0, -.2), o(.85, 0, -.2), u, 0, 1, .22); }
        knubbel(f, o(1, -.3, 1.1), .36 * u, .5 * u, 0, .08); const Zi = plus(Z, [-.75 * u, -.2 * u]), Fi = plus(F, [-.5 * u, -.15 * u]);
        klaue(f, Fi, Zi, u * .95, 1.25); klaue(f, F, Z, u, 1.25); } /* je Zehe Fessel-, Kron- und Klauenbein */
      else if (tier === 'schwein') { if (AK) { const Fa = lerp(F, AK, .5); langKn(f, o(0, a0, .8), Fa, .36 * u, .34 * u, .24 * u, .07); zehe(f, Fa, AK, .62 * u, .5, .3); langKn(f, o(0, a0, .45), plus(Fa, [-.5 * u, -.1]), .34 * u, .32 * u, .22 * u, .07); } /* 2. und 5. Zehe: Afterklauen */
        langKn(f, o(0, a0, -.75), plus(F, [-.55 * u, -.15 * u]), .58 * u, .62 * u, .42 * u); langKn(f, o(0, a0, 0), F, .62 * u, .66 * u, .46 * u); knubbel(f, o(1, -.1, .95), .4 * u, .5 * u, 0, .07);
        klaue(f, plus(F, [-.55 * u, -.15 * u]), plus(Z, [-.7 * u, -.2 * u]), u * .95, 1.05); klaue(f, F, Z, u, 1.05); }
      else { const Zh = zehen(F, Z, u); if (s === 'v') { const d1 = o(0, 2.9, -1.5); langKn(f, o(0, .9, -.95), d1, .3 * u, .28 * u, .2 * u, .07); langKn(f, d1, plus(d1, einh(Cc, F), 1.3 * u), .26 * u, .14 * u, .18 * u, .07); } /* 1. Zehe (Daumen, „Wolfskralle“) erreicht den Boden nicht */
        [-.72, 0, .68].forEach((q, i) => langKn(f, o(0, a0, q * .9), plus(Zh[i][0], einh(Cc, F), -.25 * u), .44 * u, .5 * u, .3 * u, .08)); /* Mittelhand-/Mittelfußknochen */
        knubbel(f, o(1, -.1, 1.05), .36 * u, .42 * u, 0, .07); Zh.forEach(([Fz, Zz], i) => zehe(f, Fz, Zz, (i === 2 ? .82 : .92) * u, 1, .2)); /* Sesambein, Zehenglieder */ }
      const id = s === 'v' ? 'vorderfuss' : 'hinterfuss'; merkAchse(id, o(0, -.5, .2), F, 1.5 * u, 3); merkAchse(id, F, Z, 1.4 * u, 2); if (AK) merkAchse(id, F, AK, .9 * u, 1); };
    // Organe
    const organ = (f, P, c0, c1, rd = 'rgba(60,20,20,.55)', gl = .3) => { glatt(c, P); if (f) { c.strokeStyle = f; c.lineWidth = 1.1; c.stroke(); } /* Markierung: farbiger Saum */
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      const g = c.createLinearGradient(x0, y0, x0 + (x1 - x0) * .6, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(50,12,12,.2)'; c.lineWidth = 1.7; c.stroke(); c.lineWidth = .8; c.stroke(); c.restore(); /* Wölbung: zum Rand hin dunkler */ c.strokeStyle = rd; c.lineWidth = .13; c.stroke();
      if (gl) { const gx = x0 + (x1 - x0) * .36, gy = y0 + (y1 - y0) * .3, r = Math.max(x1 - x0, y1 - y0) * .5, g2 = c.createRadialGradient(gx, gy, 0, gx, gy, r); g2.addColorStop(0, 'rgba(255,255,255,' + gl + ')'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fill(); } }; /* feuchter Glanz */
    const schlauch = (f, P, rd, innen, w, licht = .3) => { c.lineCap = 'round'; c.lineJoin = 'round'; glatt(c, P, false); if (f) { c.strokeStyle = f; c.lineWidth = w + 1; c.stroke(); } c.strokeStyle = rd; c.lineWidth = w + .26; c.stroke(); c.strokeStyle = innen; c.lineWidth = w; c.stroke(); if (licht) { c.strokeStyle = 'rgba(255,255,255,' + licht + ')'; c.lineWidth = w * .3; c.stroke(); } };
    const knaeuel = (cx, cy, rx, ry, n, st, saat) => { /* Dünndarm: Linienzug, der sich mit wechselnder Krümmung in einem Oval zu einem dichten Knäuel legt (feste Saat, damit nichts flackert) */
      let r = saat, x = cx - rx * .55, y = cy - ry * .45, w = .3, k = 0; const zuf = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }, P = [[x, y]];
      for (let i = 0; i < n; i++) { if (i % 7 === 0) k = (zuf() - .5) * 1.25 / Math.max(.6, st / .3);
        const ex = (x - cx) / rx, ey = (y - cy) / ry, d = Math.hypot(ex, ey); if (d > .72) { let dw = Math.atan2(cy - y, cx - x) - w; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); w += dw * Math.min(.6, (d - .72) * 1.4); }
        w += k * st; x += Math.cos(w) * st; y += Math.sin(w) * st; P.push([x, y]); } return P; };
    const darmRohr = (P, br) => { c.lineCap = 'round'; c.lineJoin = 'round'; const zug = (a, b) => { c.beginPath(); for (let i = Math.max(0, a); i <= Math.min(P.length - 1, b); i++) i === Math.max(0, a) ? c.moveTo(...P[i]) : c.lineTo(...P[i]); };
      for (let a = 0; a < P.length - 1; a += 9) { zug(a, a + 10); c.strokeStyle = '#8f4a42'; c.lineWidth = br + .24; c.stroke(); zug(a - 3, a + 10); c.strokeStyle = '#e8a497'; c.lineWidth = br; c.stroke(); c.strokeStyle = 'rgba(168,78,66,.35)'; c.lineWidth = br * .55; c.save(); c.translate(.12 * br, .16 * br); c.stroke(); c.restore(); c.strokeStyle = 'rgba(255,236,228,.55)'; c.lineWidth = br * .26; c.save(); c.translate(-.16 * br, -.2 * br); c.stroke(); c.restore(); } }; /* Abschnittweise mit Rand: jede neue Schlinge liegt sichtbar über der vorigen; Glanz oben links, Schatten unten rechts */
    const blase = () => { const a = A(), b = a.becken, sk = a.sk, pb = [b.H[0] - 1.2 * b.k, b.H[1] + 2.6 * b.k], r = 2 * sk; let m = [pb[0] - 5.6 * sk, 0]; m[1] = yBei(a.rumpf.unten, m[0]) + BODEN[tier] * sk - .85 * r; /* Schambein vor und unter der Hüftpfanne; die Blase liegt davor auf der Bauchwand */
      const dd = abst(m, pb); if (dd > 3.4 * r) m = lerp(pb, m, 3.4 * r / dd); return { m, pb, r }; };
    const BODEN = { hund: 3.4, katze: 3, rind: 2, schwein: 1.5 }; /* Bauchwand unter der Rumpflinie: bei Hund und Katze liegt sie im hinteren Bauch tiefer (Flanke) */
    const ORG = {
      luftroehre: f => { const sk = S(), a = A(), hw = wirbelListe().filter(q => q.art === 'hals'), P = [kopfW(sk.kehle), ...hw.slice(2, -1).map(q => [q.p[0] - Math.sin(q.w) * 3.3 * a.sk, q.p[1] + Math.cos(q.w) * 3.3 * a.sk]), rumpfPkt(.02, .5), rumpfPkt(.12, .4), rumpfPkt(.2, .36)];
        schlauch(f, P, '#9c8f84', '#efe7da', 1.25 * a.sk, .35);
        c.strokeStyle = 'rgba(150,135,120,.75)'; c.lineWidth = .16; const Lg = laenge(P); for (let i = 1; i < Lg / .85; i++) { const q = anLinie(P, i * .85 / Lg), n = [-Math.sin(q.w), Math.cos(q.w)]; c.beginPath(); c.moveTo(...plus(q.p, n, .58 * a.sk)); c.lineTo(...plus(q.p, n, -.58 * a.sk)); c.stroke(); } /* Knorpelspangen */
        const kp = kopfW(sk.kehle); c.beginPath(); c.ellipse(kp[0], kp[1], 1.25 * a.sk, .95 * a.sk, anLinie(P, .03).w, 0, 7); c.fillStyle = '#e6dccb'; c.fill(); c.strokeStyle = '#9c8f84'; c.lineWidth = .12; c.stroke(); /* Kehlkopf */
        const g = rumpfPkt(.2, .36); [[.27, .3], [.26, .46]].forEach(z => schlauch(null, [g, rumpfPkt(...z)], '#9c8f84', '#efe7da', .6 * a.sk, 0)); merkLinie('luftroehre', P); return null; }, /* Hauptbronchien */
      speiseroehre: f => { const sk = S(), a = A(), hw = wirbelListe().filter(q => q.art === 'hals'), z = a.rumpf.zf, P = [kopfW(sk.rachen), ...hw.slice(2, -1).map(q => [q.p[0] - Math.sin(q.w) * 2.1 * a.sk, q.p[1] + Math.cos(q.w) * 2.1 * a.sk]), rumpfPkt(.02, .29), rumpfPkt(.14, .22), rumpfPkt(.3, .19), ...(tier === 'rind' ? [rumpfPkt(.4, .22), rumpfPkt(.45, .28)] : [rumpfPkt(z[0] - .12, .2), rumpfPkt(.5, .24)])];
        schlauch(f, P, '#6f3523', '#cf8c6c', .82 * a.sk, .22); c.lineCap = 'round'; c.strokeStyle = 'rgba(111,53,35,.45)'; c.lineWidth = .07; [-.22, .22].forEach(o => { glatt(c, P.map((p, i) => { const d = einh(P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]); return [p[0] - d[1] * o * a.sk, p[1] + d[0] * o * a.sk]; }), false); c.stroke(); }); /* Längsfalten der Muskelwand */
        merkLinie('speiseroehre', P); return null; }, /* im Hals über der Luftröhre, im Brustraum über dem Herzen; tritt durch das Zwerchfell und mündet am Mageneingang (Rind: in Pansen und Netzmagen) */
      lunge: f => { const z = A().rumpf.zf, k = z[0] / .56, a = 1 + tz.atem * .03, P = uvPfad(OUV.lunge.map(([u, v2]) => [u * k, v2])), m = rumpfPkt(.25 * k, .35), Q = P.map(p => [m[0] + (p[0] - m[0]) * a, m[1] + (p[1] - m[1]) * a]); organ(f, Q, '#f9c4cc', '#d2687f', 'rgba(136,19,55,.6)', .35);
        c.save(); glatt(c, Q); c.clip(); c.fillStyle = 'rgba(160,40,70,.1)'; c.beginPath(); for (let i = 0; i < 60; i++) { const u = (.06 + (i * .618 % 1) * .5) * k, v2 = .05 + (i * .382 % 1) * .62, p = rumpfPkt(u, v2); c.moveTo(p[0] + .4, p[1]); c.arc(p[0], p[1], .4, 0, 7); } c.fill(); c.restore(); /* Lungenbläschen angedeutet */
        c.lineCap = 'round'; c.strokeStyle = 'rgba(136,19,55,.5)'; c.lineWidth = .18; glatt(c, uvPfad([[.2 * k, .56], [.22 * k, .3], [.27 * k, .06]]), false); c.stroke(); glatt(c, uvPfad([[.36 * k, .68], [.33 * k, .4], [.4 * k, .07]]), false); c.stroke(); return Q; }, /* Lappengrenzen */
      herz: f => { const z = A().rumpf.zf, k = z[0] / .56, sch = .93 + tz.puls * .05, P = uvPfad(OUV.herz.map(([u, v2]) => [u * k, v2])), m = rumpfPkt(.235 * k, .66), Q = P.map(p => [m[0] + (p[0] - m[0]) * sch, m[1] + (p[1] - m[1]) * sch]);
        const b = rumpfPkt(.21 * k, .44), sk = A().sk; schlauch(null, [b, rumpfPkt(.2 * k, .28), rumpfPkt(.25 * k, .13), rumpfPkt(.34 * k, .09)], '#7f1d1d', '#d43a3a', 1.25 * sk, .3); schlauch(null, [rumpfPkt(.17 * k, .5), rumpfPkt(.13 * k, .4), rumpfPkt(.06 * k, .36)], '#1e3a8a', '#4f78d8', 1 * sk, .25); schlauch(null, [rumpfPkt(.25 * k, .46), rumpfPkt(.27 * k, .36)], '#1e3a8a', '#6d8fe0', .7 * sk, 0); /* Aortenbogen, vordere Hohlvene, Lungengefäß */
        organ(f, Q, '#d2574f', '#7a1c1c', '#5c1414', .32);
        c.lineCap = 'round'; c.strokeStyle = 'rgba(254,236,196,.75)'; c.lineWidth = .4; glatt(c, [lerp(Q[0], Q[1], .4), lerp(m, Q[3], .4), lerp(Q[3], Q[4], .5)], false); c.stroke(); c.strokeStyle = 'rgba(120,20,20,.65)'; c.lineWidth = .16; glatt(c, [lerp(m, Q[2], .5), m, lerp(m, Q[6], .8)], false); c.stroke(); /* Kranzfurche (Fett), Herzkranzgefäß */
        return Q; },
      zwerchfell: f => { const [z0, z1, z2] = A().rumpf.zf, P = [rumpfPkt(z0, .02), rumpfPkt(z1, .5), rumpfPkt(z2, .99)]; c.lineCap = 'round'; c.beginPath(); c.moveTo(...P[0]); c.quadraticCurveTo(...P[1], ...P[2]); if (f) { c.strokeStyle = f; c.lineWidth = 1.9; c.stroke(); } c.strokeStyle = 'rgba(150,50,50,.9)'; c.lineWidth = 1.05; c.stroke(); c.strokeStyle = 'rgba(236,222,204,.9)'; c.lineWidth = .32; c.stroke(); merkLinie('zwerchfell', [0, .2, .4, .6, .8, 1].map(t => { const s = 1 - t; return [s * s * P[0][0] + 2 * s * t * P[1][0] + t * t * P[2][0], s * s * P[0][1] + 2 * s * t * P[1][1] + t * t * P[2][1]]; })); return null; },
      leber: f => { const dz = A().rumpf.zf[2] - .27, rind = tier === 'rind', P = uvPfad(OUV.leber.map(([u, v2]) => rind ? [.35 + (u - .32) * .55, .1 + v2 * .42] : [u + dz * (.3 + v2 * .7), v2]));
        if (rind) { c.save(); c.globalAlpha = .45; organ(f, P, '#9a3a28', '#4c160d', '#2e0b06', .2); c.restore(); return P; } /* Rind: Die Leber liegt ganz rechts; von links sieht man nur einen kleinen Rand hinter dem Zwerchfell (durchscheinend, vom Pansen verdeckt) */
        organ(f, P, '#9a3a28', '#4c160d', '#2e0b06', .26); c.lineCap = 'round'; c.strokeStyle = 'rgba(30,8,4,.55)'; c.lineWidth = .16; glatt(c, [lerp(P[1], P[2], .3), lerp(P[11], P[4], .5), lerp(P[8], P[6], .55)], false); c.stroke(); glatt(c, [lerp(P[9], P[7], .4), lerp(P[10], P[5], .5)], false); c.stroke(); return P; }, /* Leberlappen */
      galle: f => { const dz = A().rumpf.zf[2] - .27, p = rumpfPkt(.43 + dz, .74), sk = A().sk; c.beginPath(); c.ellipse(p[0], p[1], .8 * sk, 1.35 * sk, .5, 0, 7); if (f) { c.strokeStyle = f; c.lineWidth = .9; c.stroke(); } const g = c.createRadialGradient(p[0] - .3, p[1] - .4, .1, p[0], p[1], 1.4 * sk); g.addColorStop(0, '#9fc46a'); g.addColorStop(1, '#4d7a2c'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2f4a1a'; c.lineWidth = .1; c.stroke(); return [[p[0] - 1, p[1] - 1.4], [p[0] + 1, p[1] + 1.4]]; },
      magen: f => { const P = uvPfad(OUV.magen); organ(f, P, '#f3c9b6', '#c58470', '#7f3b2c', .34); c.lineCap = 'round'; c.strokeStyle = 'rgba(127,59,44,.3)'; c.lineWidth = .13; for (let i = 0; i < 4; i++) { glatt(c, uvPfad([[.5 + i * .028, .3 + i * .02], [.57 + i * .014, .4 + i * .04], [.54 + i * .02, .64]]), false); c.stroke(); } return P; },
      milz: f => { const P = uvPfad(tier === 'rind' ? [[.47, .16], [.52, .13], [.55, .24], [.54, .44], [.5, .52], [.47, .4]] : OUV.milz); /* Rind: Milz liegt links oben am Pansen, dicht am Zwerchfell */ organ(f, P, '#96405e', '#4b1430', '#2b0a1a', .25); return P; },
      pankreas: f => { const P = uvPfad([[.55, .5], [.6, .56], [.66, .52], [.71, .48]]); schlauch(f, P, '#b58852', '#f3d6a6', .95 * A().sk, .25); return P; },
      darm: f => { const a = A(), P = [], rind = tier === 'rind', schwein = tier === 'schwein'; c.lineCap = 'round'; c.lineJoin = 'round';
        const [uc, vc, ru, rv] = rind ? [.8, .8, .08, .15] : schwein ? [.62, .74, .15, .22] : [.69, .74, .16, .25], mc = plus(rumpfPkt(uc, vc), [0, BODEN[tier] * a.sk * .55]), hR = yBei(a.rumpf.unten, mc[0]) - yBei(a.rumpf.oben, mc[0]);
        const duenn = knaeuel(mc[0], mc[1], ru * (a.rumpf.xp - a.rumpf.xa), rv * hR, Math.round((rind ? 260 : 520) * a.sk), .3 * a.sk, { hund: 11, katze: 23, rind: 37, schwein: 53 }[tier]); /* Dünndarm: dichtes Knäuel aus Darmschlingen im unteren und hinteren Bauchraum */
        const anus = plus(a.becken.TI, [.4 * a.becken.k, -1 * a.becken.k]), dick = [...uvPfad([[.64, .6], [.66, .4], [.76, .3], [.9, .3], [1, .34]]), lerp(rumpfPkt(1, .34), anus, .6), anus]; /* Dickdarm bis zum After unter der Schwanzwurzel */
        if (f) { c.strokeStyle = f; c.lineWidth = 2.3 * a.sk; c.beginPath(); duenn.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }
        darmRohr(duenn, 1.05 * a.sk); schlauch(f, dick, '#8a5638', '#dcae8c', 1.5 * a.sk, .25);
        if (schwein) { const m = rumpfPkt(.74, .5); for (let r = 3.8; r > .5; r -= .95) { c.beginPath(); c.ellipse(m[0], m[1], r, r * .8, -.3, 0, 7); c.strokeStyle = '#8a5638'; c.lineWidth = 1.05; c.stroke(); c.strokeStyle = '#dcae8c'; c.lineWidth = .8; c.stroke(); } P.push([m[0] - 4, m[1] - 3.2], [m[0] + 4, m[1] + 3.2]); } /* Spiralkolon */
        merk('darm', duenn); merkLinie('darm', dick); if (P.length) merk('darm', P); return null; },
      nieren: f => { const P = [], sk = A().sk; [[.6, .13, .6], [.68, .15, 1]].forEach(([u, v2, al]) => { const p = rumpfPkt(u, v2), Q = [[-2, -.2], [-1.5, -1.2], [0, -1.45], [1.5, -1.2], [2.05, -.1], [1.5, 1.05], [.4, .85], [0, .55], [-.5, .85], [-1.5, 1.1]].map(([x, y]) => [p[0] + x * sk, p[1] + y * sk]); c.save(); c.globalAlpha = al; organ(f, Q, '#b0503f', '#5a2018', '#3b120c', .3);
          c.fillStyle = 'rgba(250,230,200,.75)'; c.beginPath(); c.ellipse(p[0], p[1] + .75 * sk, .5 * sk, .3 * sk, 0, 0, 7); c.fill(); c.restore(); P.push(...Q); }); return P; }, /* rechte Niere weiter vorn (blasser), Nierenbecken */
      harnleiter: f => { const B = blase(), P1 = [rumpfPkt(.68, .2), rumpfPkt(.8, .28), plus(lerp(B.m, B.pb, .55), [0, -.75 * B.r]), plus(lerp(B.m, B.pb, .5), [0, -.35 * B.r])]; schlauch(f, P1, '#a8904a', '#ecd98c', .3, 0); return P1; }, /* münden oben am Blasenhals */
      harnblase: f => { const { m, pb, r } = blase(), d = einh(m, pb), q = [-d[1], d[0]], T0 = plus(m, d, -r), Lx = abst(T0, pb), li = [], re = [];
        for (let j = 0; j <= 18; j++) { const t = j / 18, x = t * Lx, k = x <= r ? r * Math.sqrt(Math.max(0, 1 - ((r - x) / r) ** 2)) : Math.max(r * (.3 + .32 * L.clamp(1 - (x - r) / Math.max(.1, Lx - r), 0, 1)), r * Math.sqrt(Math.max(0, 1 - ((x - r) / (r * 1.15)) ** 2))), p = lerp(T0, pb, t); li.push(plus(p, q, -k)); re.push(plus(p, q, k)); }
        const Q = [...li, ...re.reverse()]; /* birnenförmig: runder Körper liegt auf der Bauchwand, der Hals zieht zum Beckeneingang über dem Schambein */
        schlauch(null, [lerp(m, pb, .9), pb, plus(pb, [1.7 * A().sk, .25 * A().sk])], '#a1822a', '#f0dc94', .42 * A().sk, 0); /* Harnröhre: über dem Schambein ins Becken */
        organ(f, Q, '#fff8d6', '#e2c665', '#a1822a', .4); return Q; },
      pansen: f => { const P = uvPfad(OUV.pansen); organ(f, P, '#e3cdb6', '#a3856a', '#5e4632', .3); c.lineCap = 'round'; c.strokeStyle = 'rgba(94,70,50,.6)'; c.lineWidth = .34; glatt(c, uvPfad([[.47, .5], [.62, .47], [.8, .5], [.94, .46]]), false); c.stroke(); /* Längsfurche: oberer und unterer Pansensack */
        c.strokeStyle = 'rgba(94,70,50,.35)'; c.lineWidth = .2; glatt(c, uvPfad([[.86, .14], [.84, .32], [.9, .48]]), false); c.stroke(); glatt(c, uvPfad([[.84, .82], [.82, .64], [.88, .52]]), false); c.stroke(); return P; }, /* Blindsäcke */
      netzmagen: f => { const P = uvPfad(OUV.netzmagen); organ(f, P, '#ead6ae', '#b08f60', '#5e4632', .25); c.save(); glatt(c, P); c.clip(); c.strokeStyle = 'rgba(94,70,50,.42)'; c.lineWidth = .1; const m = rumpfPkt(.39, .72); c.beginPath();
        for (let i = -5; i <= 5; i++) for (let j = -6; j <= 6; j++) { const x = m[0] + i * 1.1 + (j % 2) * .55, y = m[1] + j * .95; for (let k = 0; k < 6; k++) { const w = k * Math.PI / 3; k ? c.lineTo(x + Math.cos(w) * .55, y + Math.sin(w) * .55) : c.moveTo(x + .55, y); } c.closePath(); } c.stroke(); c.restore(); return P; }, /* Wabenmuster */
      blaettermagen: f => { const p = rumpfPkt(.5, .8), r = 2.7; c.beginPath(); c.ellipse(p[0], p[1], r * 1.08, r, 0, 0, 7); if (f) { c.strokeStyle = f; c.lineWidth = 1; c.stroke(); } const g = c.createRadialGradient(p[0] - .8, p[1] - .9, .2, p[0], p[1], r * 1.1); g.addColorStop(0, '#e2c595'); g.addColorStop(1, '#a8834f'); c.fillStyle = g; c.fill(); c.strokeStyle = '#5e4632'; c.lineWidth = .13; c.stroke();
        c.strokeStyle = 'rgba(94,70,50,.5)'; c.lineWidth = .1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(p[0], p[1], Math.max(.2, Math.abs(i) * .55), r * (1 - Math.abs(i) * .08), 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); } return [[p[0] - 3, p[1] - 2.8], [p[0] + 3, p[1] + 2.8]]; }, /* Blätter */
      labmagen: f => { const P = uvPfad(OUV.labmagen); organ(f, P, '#f4bdb0', '#c27a70', '#7f3b2c', .32); return P; },
      gefaesse: f => { const a = A(), nh = pose(false), hw = wirbelListe().filter(q => q.art === 'hals'), P = [], z = a.rumpf.zf, k = z[0] / .56; c.lineCap = 'round'; c.lineJoin = 'round';
        const ader = (Q, farbe, rd, w) => { glatt(c, Q, false); if (f) { c.strokeStyle = f; c.lineWidth = w + .7; c.stroke(); } c.strokeStyle = rd; c.lineWidth = w + .16; c.stroke(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); merkLinie('gefaesse', Q); };
        const unterHals = (q, ab) => [q.p[0] - Math.sin(q.w) * ab * a.sk, q.p[1] + Math.cos(q.w) * ab * a.sk];
        ader([rumpfPkt(.34 * k, .09), rumpfPkt(.6, .08), rumpfPkt(.85, .1), rumpfPkt(.97, .2), plus(lerp(nh.h[0], nh.h[1], .15), [-1.2, 0]), plus(nh.h[1], [1.4, -.6]), plus(lerp(nh.h[1], nh.h[2], .5), [.9, 0]), plus(nh.h[2], [-.9, -.4]), nh.h[3]], '#dc2626', '#7f1d1d', .6); /* Aorta, Beinarterie */
        ader([rumpfPkt(.14 * k, .38), rumpfPkt(.03, .4), ...hw.slice(1, -1).reverse().map(q => unterHals(q, 2.7)), kopfW([2.4, 3])], '#dc2626', '#7f1d1d', .42); /* Halsschlagader */
        ader([rumpfPkt(.07 * k, .42), plus(nh.v[0], [1.6, .8]), plus(lerp(nh.v[0], nh.v[1], .6), [-.9, .5]), plus(nh.v[1], [-1.3, .4]), plus(nh.v[2], [-.6, 0]), nh.v[3]], '#dc2626', '#7f1d1d', .38); /* Armarterie */
        ader([nh.h[3], plus(nh.h[2], [-1.5, -.2]), plus(lerp(nh.h[1], nh.h[2], .5), [.2, .4]), plus(nh.h[1], [.6, -.2]), plus(lerp(nh.h[0], nh.h[1], .15), [-2, .6]), rumpfPkt(.97, .28), rumpfPkt(.7, .2), rumpfPkt(z[0] - .06, .3), rumpfPkt(.29 * k, .5)], '#2563eb', '#1e3a8a', .55); /* hintere Hohlvene */
        ader([kopfW([1.6, 4.6]), ...hw.slice(1, -1).map(q => unterHals(q, 4.2)), rumpfPkt(.03, .52), rumpfPkt(.1 * k, .46)], '#2563eb', '#1e3a8a', .45); /* Drosselvene */
        return null; }
    };
    // Nervensystem
    const NERV = {
      gehirn: f => { const hn = S().hirn; imKopf(() => { const [gx, gy, grx, gry, gw] = hn.g, [kx, ky, krx, kry] = hn.k, [bx, by, brx, bry] = hn.b;
          if (f) { c.strokeStyle = f; c.lineWidth = 1; c.beginPath(); c.ellipse(gx, gy, grx, gry, gw, 0, 7); c.stroke(); c.beginPath(); c.ellipse(kx, ky, krx, kry, 0, 0, 7); c.stroke(); }
          c.fillStyle = '#d9b7a6'; c.strokeStyle = '#8e5a4e'; c.lineWidth = .08; c.beginPath(); c.ellipse(kx - krx * .5, ky + kry * .85, krx * 1.1, kry * .42, .25, 0, 7); c.fill(); c.stroke(); /* Hirnstamm (verlängertes Mark) */
          c.beginPath(); c.ellipse(bx, by, brx, bry, -.2, 0, 7); c.fillStyle = '#ecc7b9'; c.fill(); c.stroke(); /* Riechkolben */
          c.beginPath(); c.ellipse(kx, ky, krx, kry, 0, 0, 7); const g2 = c.createRadialGradient(kx - .4, ky - .4, .2, kx, ky, krx); g2.addColorStop(0, '#f0cfc3'); g2.addColorStop(1, '#c79584'); c.fillStyle = g2; c.fill(); c.stroke();
          c.save(); c.clip(); c.strokeStyle = 'rgba(142,90,78,.6)'; c.lineWidth = .07; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(kx, ky + i * kry * .22, krx, kry * .12, 0, 0, Math.PI); c.stroke(); } c.restore(); /* Kleinhirn mit Blättchen */
          c.beginPath(); c.ellipse(gx, gy, grx, gry, gw, 0, 7); const g = c.createRadialGradient(gx - grx * .3, gy - gry * .4, .3, gx, gy, grx); g.addColorStop(0, '#f8dfd6'); g.addColorStop(1, '#d09c8c'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8e5a4e'; c.lineWidth = .1; c.stroke();
          c.save(); c.clip(); c.strokeStyle = 'rgba(142,90,78,.55)'; c.lineWidth = .08; for (let i = 0; i < 9; i++) { const x0 = gx - grx + (i + .5) * grx * 2 / 9; c.beginPath(); c.moveTo(x0, gy - gry); c.bezierCurveTo(x0 + .7, gy - gry * .4, x0 - .7, gy + gry * .1, x0 + .4, gy + gry); c.stroke(); } c.beginPath(); c.moveTo(gx - grx * .9, gy + gry * .3); c.quadraticCurveTo(gx, gy + gry * .05, gx + grx * .7, gy + gry * .6); c.stroke(); c.restore(); /* Windungen, Seitenfurche */ });
        return [hn.g, hn.k, hn.b].flatMap(([x, y, rx, ry]) => [kopfW([x - rx, y - ry]), kopfW([x + rx, y + ry])]); },
      rueckenmark: f => { const a = A(), W0 = wirbelListe(), ende = { hund: 'lende', katze: 'kreuz', rind: 'kreuz', schwein: 'kreuz' }[tier];
        const hk = S().hirn.k, P = [kopfW([hk[0] - hk[2] * .2, hk[1] + hk[3] * 1.05])]; W0.forEach(q => { if (q.art === 'schwanz' || (q.art === 'hals' && q.i === 0)) return; /* beginnt am verlängerten Mark unter dem Kleinhirn */ const n = [Math.sin(q.w), -Math.cos(q.w)]; P.push(plus(q.p, n, 1.05 * a.sk)); });
        const kr = a.kreuz, nk = einh(kr[0], kr[1]), qn = [nk[1], -nk[0]]; P.push(plus(kr[0], qn, .9 * a.sk), plus(lerp(kr[0], kr[1], .5), qn, .8 * a.sk));
        const idx = ende === 'lende' ? P.length - 4 : P.length - 2; schlauch(f, P.slice(0, idx + 1), '#a16207', '#fde68a', .56 * a.sk, .35);
        c.strokeStyle = '#facc15'; c.lineWidth = .14; for (let k = -1; k <= 1; k++) { glatt(c, [P[idx], ...P.slice(idx + 1).map(p => [p[0], p[1] + k * .25]), plus(a.schwanz(tz.wedel)[0], [0, k * .2])], false); c.stroke(); } /* Pferdeschweif */
        merkLinie('rueckenmark', P); return null; },
      nerven: f => { const a = A(), nh = pose(false), W0 = wirbelListe(), hals = W0.filter(q => q.art === 'hals'), lende = W0.filter(q => q.art === 'lende'), R = rippenGeo(), P = []; c.lineCap = 'round'; c.lineJoin = 'round';
        const nerv = (Q, w = .3) => { glatt(c, Q, false); if (f) { c.strokeStyle = f; c.lineWidth = w + .6; c.stroke(); } c.strokeStyle = '#a16207'; c.lineWidth = w + .14; c.stroke(); c.strokeStyle = '#fde68a'; c.lineWidth = w; c.stroke(); merkLinie('nerven', Q); };
        const auf = q => plus(q.p, [Math.sin(q.w), -Math.cos(q.w)], 1 * a.sk), ach = plus(nh.v[0], [2.2, -1.4]);
        [4, 5, 6].forEach(i => nerv([auf(hals[i]), lerp(auf(hals[i]), ach, .55), ach], .22)); nerv([auf(W0.filter(q => q.art === 'brust')[0]), ach], .22); /* Armgeflecht */
        nerv([ach, plus(lerp(nh.v[0], nh.v[1], .5), [1.3, .2]), plus(nh.v[1], [-.9, -.8]), plus(lerp(nh.v[1], nh.v[2], .5), [-.9, 0]), plus(nh.v[2], [-.5, 0]), nh.v[3], lerp(nh.v[3], nh.v[4], .7)], .34); /* Nerven des Vorderbeins */
        c.strokeStyle = 'rgba(253,230,138,.85)'; c.lineWidth = .14; R.forEach(r => { c.beginPath(); c.moveTo(r.kopf[0] + .5, r.kopf[1] + .2); c.bezierCurveTo(r.k1[0] + .6, r.k1[1] + .2, r.k2[0] + .6, r.k2[1], r.J[0] + .5, r.J[1]); c.stroke(); }); /* Zwischenrippennerven */
        lende.slice(0, -2).forEach(q => { c.strokeStyle = 'rgba(253,230,138,.85)'; c.lineWidth = .16; c.beginPath(); c.moveTo(...auf(q)); c.quadraticCurveTo(q.p[0] + 1.8, q.p[1] + 5, q.p[0] + 2.6, q.p[1] + 9); c.stroke(); }); /* Bauchwand */
        const kr = a.kreuz[0], Lz = lende[lende.length - 1]; nerv([auf(Lz), plus(kr, [1.5, 1.6]), plus(nh.h[0], [1.2, -1.8]), plus(nh.h[0], [2.6, 1]), plus(lerp(nh.h[0], nh.h[1], .5), [2.6, .8]), plus(nh.h[1], [2.6, -.6]), plus(lerp(nh.h[1], nh.h[2], .5), [1.4, 0]), plus(nh.h[2], [-1.2, -.8]), nh.h[3], lerp(nh.h[3], nh.h[4], .7)], .4); /* Ischiasnerv */
        const sk = S(); imKopf(() => { const [gx, gy] = sk.hirn.g, [ox, oy] = sk.orb; c.lineCap = 'round'; const k = (Q, w) => { glatt(c, Q, false); c.strokeStyle = '#a16207'; c.lineWidth = w + .12; c.stroke(); c.strokeStyle = '#fde68a'; c.lineWidth = w; c.stroke(); };
          k([[gx - 2, gy + 1.8], [(gx + ox) / 2, oy + 1], [ox + .6, oy + .4]], .3); /* Sehnerv */ k([[gx - 1, gy + 2.4], [ox, 0], [sk.loch[0], sk.loch[1]], [sk.nase[0][0] + 2.4, sk.nase[0][1] + .2]], .22); /* Gesichtsnerv (Trigeminus) */ const vu = sk.uk[0]; k([[gx + 1, gy + 2.6], [-1.5, 2.4], [vu[0] * .45, vu[1] + 1.6], [vu[0] + 2.5, vu[1] + 1.2]], .2); }); /* Unterkiefernerv endet im Kiefer */
        nerv([kopfW([sk.rachen[0] + 1.6, sk.rachen[1] - 1.6]), ...hals.slice(1, -1).map(q => [q.p[0] - Math.sin(q.w) * 2.9 * a.sk, q.p[1] + Math.cos(q.w) * 2.9 * a.sk]), rumpfPkt(.03, .34), rumpfPkt(.2, .3), rumpfPkt(a.rumpf.zf[0] - .1, .32), rumpfPkt(.5, .42)], .16); /* Vagusnerv zu den Organen */
        return null; }
    };
    // Muskulatur (Ein/Aus): die wichtigsten oberflächlichen Skelettmuskeln der linken Körperseite nach der Veterinäranatomie.
    // Jeder Muskel ist eine flächige Platte zwischen Ursprung (Knochenkante, Dornfortsätze, Faszie) und Ansatz am Knochen; die Fasern laufen
    // vom Ursprung zum Ansatz, Sehnen und Sehnenplatten sind silbrig. Gezeichnet von innen nach außen, damit sich die Muskeln richtig überlappen;
    // alle Punkte hängen am Skelett und bewegen sich beim Laufen mit.
    const muskel = (O, I, w0, w1, o = {}) => { /* O = Ursprungslinie, I = Ansatzlinie (gleiche Laufrichtung); w0/w1 = Ausbauchung der beiden Seitenränder; o.sO/o.sI = Sehnenanteil am Ursprung/Ansatz */
      const u = A().sk, Op = q => O.length > 1 ? anLinie(O, q).p : O[0], Ip = q => I.length > 1 ? anLinie(I, q).p : I[0], sO = o.sO || 0, sI = o.sI || 0, hl = o.h || 0;
      const aus = (p, q, m) => { const d = einh(p, q); let n = [-d[1], d[0]]; const mm = lerp(p, q, .5); if ((m[0] - mm[0]) * n[0] + (m[1] - mm[1]) * n[1] > 0) n = [d[1], -d[0]]; return n; };
      const n0 = aus(Op(0), Ip(0), lerp(Op(1), Ip(1), .5)), n1 = aus(Op(1), Ip(1), lerp(Op(0), Ip(0), .5)), lg = (abst(Op(0), Ip(0)) + abst(Op(1), Ip(1))) / 2 / u; w0 += Math.min(.8, lg * .07); w1 += Math.min(.8, lg * .07); /* Muskelbauch: Ränder leicht gewölbt */
      const fas = (q, t) => { const a0 = Op(q), b0 = Ip(q), m = lerp(a0, b0, .5), k = [m[0] + 2 * (n0[0] * w0 * (1 - q) + n1[0] * w1 * q) * u, m[1] + 2 * (n0[1] * w0 * (1 - q) + n1[1] * w1 * q) * u], s1 = 1 - t; return [s1 * s1 * a0[0] + 2 * s1 * t * k[0] + t * t * b0[0], s1 * s1 * a0[1] + 2 * s1 * t * k[1] + t * t * b0[1]]; };
      const flaeche = (t0, t1) => { const P = []; for (let i = 0; i <= 12; i++) P.push(fas(i / 12, t0)); for (let j = 1; j <= 14; j++) P.push(fas(1, t0 + (t1 - t0) * j / 14)); for (let i = 11; i >= 0; i--) P.push(fas(i / 12, t1)); for (let j = 13; j > 0; j--) P.push(fas(0, t0 + (t1 - t0) * j / 14)); return P; };
      const pfad = P => glatt(c, P); /* geglätteter Umriss: Muskelbäuche haben weiche, runde Ränder statt Ecken */
      const P = flaeche(0, 1); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; P.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      c.save(); c.translate(.18 * u, .26 * u); pfad(P); c.fillStyle = 'rgba(40,6,6,.3)'; c.fill(); c.restore(); /* weicher Schatten auf die tiefere Schicht */
      pfad(P); const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgb(${222 + hl},${112 + hl},${96 + hl})`); g.addColorStop(.45, `rgb(${184 + hl},${64 + hl},${54 + hl})`); g.addColorStop(1, `rgb(${116 + hl},${28 + hl},${26 + hl})`); c.fillStyle = g; c.fill();
      c.save(); pfad(P); c.clip(); c.lineCap = 'round'; const nf = L.clamp(Math.round((laenge(O) + laenge(I)) / (.5 * u)), 7, 34);
      for (let i = 0; i < nf; i++) { const q = (i + .5) / nf; c.beginPath(); for (let j = 0; j <= 10; j++) { const p = fas(q, j / 10); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = i % 2 ? 'rgba(255,200,186,.34)' : 'rgba(92,12,12,.28)'; c.lineWidth = .085 * u; c.stroke(); } /* Faserbündel vom Ursprung zum Ansatz */
      const sehnig = (t0, t1, auf) => { const S = flaeche(t0, t1), pa = fas(.5, auf ? t0 : t1), pe = fas(.5, auf ? Math.min(1, t0 + .1) : Math.max(0, t1 - .1)), gs = c.createLinearGradient(pa[0], pa[1], pe[0], pe[1]); gs.addColorStop(0, 'rgba(236,240,244,0)'); gs.addColorStop(1, 'rgba(226,232,238,.72)'); pfad(S); c.fillStyle = gs; c.fill();
        for (let i = 0; i < nf; i++) { const q = (i + .5) / nf; c.beginPath(); for (let j = 0; j <= 6; j++) { const p = fas(q, t0 + (t1 - t0) * j / 6); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = 'rgba(150,165,180,.45)'; c.lineWidth = .06 * u; c.stroke(); } }; /* Sehne/Sehnenplatte: silbrig, mit weichem Übergang aus dem Muskelbauch */
      if (sI) sehnig(1 - sI, 1, true); if (sO) sehnig(0, sO, false);
      pfad(P); c.strokeStyle = 'rgba(70,8,8,.32)'; c.lineWidth = .7 * u; c.stroke(); /* Wölbung: zum Rand hin dunkler */
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, gr = c.createRadialGradient(mx - (x1 - x0) * .18, my - (y1 - y0) * .22, 0, mx, my, Math.max(x1 - x0, y1 - y0) * .55); gr.addColorStop(0, 'rgba(255,236,228,.26)'); gr.addColorStop(1, 'rgba(255,236,228,0)'); c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.restore();
      pfad(P); c.strokeStyle = 'rgba(64,10,10,.8)'; c.lineWidth = .07 * u; c.stroke(); };
    const sehne = (P, w) => { c.lineCap = 'round'; glatt(c, P, false); c.strokeStyle = 'rgba(110,122,136,.85)'; c.lineWidth = w + .12; c.stroke(); c.strokeStyle = '#e6ebf0'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = w * .3; c.stroke(); };
    const malMuskeln = () => { const a = A(), nh = pose(false), W0 = wirbelListe(), hals = W0.filter(q => q.art === 'hals'), br = W0.filter(q => q.art === 'brust'), ld = W0.filter(q => q.art === 'lende'), s = a.schulter, b = a.becken, u = a.sk, sk = S(), R = rippenGeo(), sw = a.schwanz(tz.wedel), nb = br.length, nl = ld.length;
      const [Sg, E, Cc, Fv, Zv] = nh.v, [H, K, Tt, Fh, Zh, CT] = nh.h, dH = a.dorn.hals, [sb0, sb1] = a.brustbein, [k0, k1] = a.kreuz;
      const welt = (q, x, y) => [q.p[0] + x * Math.cos(q.w) - y * Math.sin(q.w), q.p[1] + x * Math.sin(q.w) + y * Math.cos(q.w)];
      const dorn = q => { if (q.art === 'brust') { const [lg, ng] = dornBei(a.dorn.brust, q.i / (q.n - 1)); return welt(q, Math.sin(ng) * lg, -.75 * u - Math.cos(ng) * lg); } if (q.art === 'lende') { const [lg, ng] = a.dorn.lende; return welt(q, Math.sin(ng) * lg, -.83 * u - Math.cos(ng) * lg); } return welt(q, 0, -(dH + 1.2 * u)); }; /* Spitze des Dornfortsatzes (Hals: Nackenband) */
      const rip = (f, t) => { const r = R[Math.round(L.clamp(f, 0, 1) * (R.length - 1))]; return bez(r.kopf, r.k1, r.k2, r.J, t); };
      const M0 = lerp(s.D1, s.D2, .45), dS = einh(s.S, M0), nS = [dS[1], -dS[0]], ak = { hund: 1.5, katze: 1.3, rind: 3.4, schwein: 4.4 }[tier], sp0 = lerp(s.S, M0, .94), spA = plus(plus(s.S, dS, ak * u), nS, -.25 * u); /* Schultergräte vom Gräteneck bis zum oberen Ende */
      const oA = lok(Sg, E, u), oU = lok(E, Cc, u), oM = lok(Cc, Fv, u), oF = lok(H, K, u), oT = lok(K, Tt, u), oH = lok(Tt, Fh, u);
      const ole = oU(0, -3, 1.9), tub = oA(0, -1.9, -1.3), tro = oF(0, -1.5, 1.3), pat = oF(1, -1.75, -2.45), acc = oM(0, -.15, 1.55);
      const e1 = einh(H, b.TC), l1 = abst(H, b.TC), n1 = [-e1[1], e1[0]], il = (t, q) => [H[0] + e1[0] * t * l1 + n1[0] * q * b.k, H[1] + e1[1] * t * l1 + n1[1] * q * b.k]; /* Darmbein: t längs Hüftpfanne → Darmbeinflügel, q plus = rückenwärts */
      const mast = kopfW([sk.bulla[0] + .4, sk.bulla[1] - 1.3]), nak = q => dorn(q), keh = q => welt(q, 0, 2.6 * u);
      // Tiefe Schicht: Hals und Rumpf sind unter den oberflächlichen Muskeln ganz von Muskulatur ausgefüllt (Rückenstrecker, Riemen- und Rautenmuskel,
      // Zwischenrippen- und Bauchmuskeln) – darüber liegen nur Haut und Fell. Fläche = Körperhülle, um die Hautdicke nach innen versetzt, hinter dem Schädel abgeschnitten.
      { const H0 = a.haut, nH = H0.length; let fl = 0; for (let i = 0; i < nH; i++) { const p = H0[i], q = H0[(i + 1) % nH]; fl += p[0] * q[1] - q[0] * p[1]; }
        const sg = fl > 0 ? 1 : -1, dHaut = .5 * u, T0 = H0.map((p, i) => { const e = einh(H0[(i + nH - 1) % nH], H0[(i + 1) % nH]); return [p[0] - sg * e[1] * dHaut, p[1] + sg * e[0] * dHaut]; });
        const P1 = kopfW(sk.nacken[0]), P2 = kopfW(sk.kau[3], true), t = einh(P1, P2); let n = [-t[1], t[0]]; if ((s.S[0] - P1[0]) * n[0] + (s.S[1] - P1[1]) * n[1] < 0) n = [t[1], -t[0]];
        const A1 = plus(P1, t, -80), kinn = sk.uk.reduce((m, p) => p[0] < m[0] ? p : m), P2v = plus(P2, [0, .4 * u]), P3 = lerp(P2v, plus(kopfW(kinn, true), [0, .4 * u]), .6), P2u = plus(P2, [0, .4 * u]); /* unter dem Unterkiefer liegen die Kehl- und Zungenbeinmuskeln */
        c.save(); glatt(c, T0); c.clip(); c.beginPath(); [A1, P1, P2u, P3, [P3[0] + 60, P3[1] + 300], [P3[0] + 400, P3[1] + 300], [P3[0] + 400, A1[1] - 300], [A1[0], A1[1] - 300]].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.clip();
        let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; T0.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); });
        const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgb(170,64,56)'); g.addColorStop(.45, 'rgb(140,44,40)'); g.addColorStop(1, 'rgb(98,26,26)'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
        const e = einh(s.S, b.H), q = [-e[1], e[0]], m = [(x0 + x1) / 2, (y0 + y1) / 2], R0 = Math.hypot(x1 - x0, y1 - y0) / 2; c.lineWidth = .07 * u;
        for (let k = -R0, i = 0; k <= R0; k += .42 * u, i++) { const pm = plus(m, q, k), pa = plus(pm, e, -R0), pz = plus(pm, e, R0), pk = plus(pm, q, -.8 * u); c.beginPath(); c.moveTo(pa[0], pa[1]); c.quadraticCurveTo(pk[0], pk[1], pz[0], pz[1]); c.strokeStyle = i % 2 ? 'rgba(255,190,176,.16)' : 'rgba(60,8,8,.22)'; c.stroke(); } /* Faserverlauf der Rückenstrecker längs des Rumpfes */
        glatt(c, T0); c.strokeStyle = 'rgba(40,6,6,.45)'; c.lineWidth = 1.6 * u; c.stroke(); c.restore(); } /* zum Rand hin dunkler: Rundung des Körpers */
      // Kopf: Schläfenmuskel (aus der Schläfengrube unter dem Jochbogen zum Muskelfortsatz des Unterkiefers), Kaumuskel (vom Jochbogen zum Unterkieferwinkel)
      imKopf(() => { const ob = sk.ob, [ox, oy, orx] = sk.orb, kn = sk.nacken[0], oben = ob.filter(p => p[0] > ox + orx * .6 && p[0] < kn[0] - .3 && p[1] < oy).sort((p, q) => p[0] - q[0]).map(p => [p[0], p[1] + .5]);
        const kor = sk.uk.reduce((m, p) => p[1] < m[1] ? p : m), uk = p => drehUm(p, [0, 0], -tz.maul), jo = sk.joch, un = jo.slice(sk.jo[2], sk.jo[3] + 1).slice().sort((p, q) => p[0] - q[0]), kau = sk.kau;
        if (oben.length > 1) muskel([...oben, [kn[0] - .4, kn[1] + 1.2]], [uk(plus(kor, [-.8, 1])), uk(plus(kor, [.9, 1.6]))], .3, .6, { h: 6 });
      }); MAL.joch(null); /* der Jochbogen liegt zwischen Schläfen- und Kaumuskel frei */
      imKopf(() => { const jo = sk.joch, un = jo.slice(sk.jo[2], sk.jo[3] + 1).slice().sort((p, q) => p[0] - q[0]), kau = sk.kau, uk = p => drehUm(p, [0, 0], -tz.maul);
        muskel(un.map(p => [p[0], p[1] + .15]), [kau[5], kau[4], kau[3]].map(uk), .2, .9, { sO: .14, h: 2 }); });
      // Rumpf, tiefe Schicht zuerst: gezackte Ursprünge des ventralen Sägemuskels, äußerer schräger Bauchmuskel mit Sehnenplatte
      [.16, .26, .36, .46, .56].forEach((f, i) => muskel([rip(f, .66 + i * .02), rip(f + .035, .8 + i * .015)], [lerp(s.Ca, s.D2, .25 + i * .06), lerp(s.Ca, s.D2, .32 + i * .06)], .1, .1, { h: -4 }));
      const obO = []; for (let f = .3; f <= 1.001; f += .08) { obO.push(rip(f, .52 - .14 * f)); if (f < .95) obO.push(rip(f + .04, .62 - .14 * f)); } obO.push(welt(ld[1], 0, 2.4 * u), welt(ld[nl - 2], 0, 2.4 * u), il(1, -2.2));
      const pb = [H[0] - 1.2 * b.k, H[1] + 2.6 * b.k]; muskel(obO, [rumpfPkt(.3, 1.03), rumpfPkt(.5, 1.05), rumpfPkt(.7, 1.05), rumpfPkt(.86, 1.02)].map((p, i) => plus(p, [0, BODEN[tier] * u * (.2 + i * .3)])).concat([pb]), .2, .4, { sI: .4 }); /* Fasern nach hinten-unten, unten Sehnenplatte (Bauchwand) */
      muskel([lerp(sb0, sb1, .2), sb1, plus(sb1, einh(sb0, sb1), 3 * u)], [oA(.38, 0, -.4), oA(.12, 0, .3)], .5, .4, { h: -6 }); /* tiefer Brustmuskel: Brustbein → Oberarm */
      muskel([dorn(br[Math.round(nb * .5)]), dorn(br[nb - 1]), dorn(ld[1]), dorn(ld[Math.min(nl - 1, 3)])], [oA(.1, 0, 1.3), oA(.32, 0, 1.1)], .3, 1.8, { sO: .2 }); /* breiter Rückenmuskel: von der Rückenfaszie fächerförmig zum Oberarm */
      // Schulter
      muskel([s.Cr, s.D1, lerp(s.D1, sp0, .6)], [plus(tub, [-.5 * u, -.2 * u]), plus(tub, [.4 * u, .5 * u])], 1.1, 0, { h: 4 }); /* Obergrätenmuskel */
      muskel([sp0, s.D2, lerp(s.D2, s.Ca, .7)], [oA(0, -1.4, -.4), oA(0, -.8, .3)], 0, .6, { sI: .15, h: 2 }); /* Untergrätenmuskel */
      muskel([dorn(br[2]), dorn(br[Math.round(nb * .62)])], [sp0, lerp(spA, sp0, .5)], .3, .3, { sO: .22, h: 12 }); /* Trapezmuskel, Brustteil */
      muskel([nak(hals[2]), nak(hals[4]), nak(hals[6]), dorn(br[1])], [lerp(spA, sp0, .4), sp0], .3, .2, { sO: .18, h: 12 }); /* Trapezmuskel, Halsteil */
      muskel([welt(hals[1], -.6 * u, -.2 * u), welt(hals[1], .4 * u, 1.3 * u)], [lerp(spA, sp0, .3), plus(spA, nS, .2 * u)], .3, .3, { h: 6 }); /* Schulter-Querfortsatz-Muskel (vom Atlasflügel zur Schultergräte) */
      muskel([lerp(spA, sp0, .72), lerp(spA, sp0, .35), spA, plus(spA, nS, .7 * u)], [oA(.33, 0, -.3), oA(.36, 0, -.75)], 1.5, .3, { sO: .2, h: 8 }); /* Deltamuskel: Schultergräte und Gräteneck → Deltahöcker */
      // Oberarm und Unterarm
      muskel([lerp(s.Ca, s.S, .15), lerp(s.Ca, s.S, .78)], [ole, oU(0, -1.6, 1.2)], 2.6, .4, { sI: .12 }); /* dreiköpfiger Armmuskel, langer Kopf → Ellenbogenhöcker */
      muskel([oA(.1, 0, .6), oA(.3, 0, -.1)], [oU(0, -1.9, 1.3), oU(0, -1.1, .5)], .3, 1.1, { sI: .12, h: 5 }); /* dreiköpfiger Armmuskel, seitlicher Kopf */
      muskel([oA(0, -2.2, -1.1), oA(0, -1.8, -1.7)], [oU(.12, 0, -.4), oU(.1, 0, -.95)], .2, .6, { sI: .2, h: -2 }); /* zweiköpfiger Armmuskel (Beuger) */
      muskel([oA(.4, 0, .3), oA(.5, 0, -.6)], [oU(.12, 0, -.1), oU(.15, 0, -.7)], .2, .7, { h: 3 }); /* Armmuskel */
      [[-1.9, -.7, -.9, -.6, .9, .42], [-.7, -.05, -.5, -.22, 0, .48], [-.05, .55, -.1, .12, 0, .52], [.55, 1.15, .38, .62, 0, .36]].forEach(([q0, q1, e0, e1, w, sI], i) => muskel([oU(-.1 + i * .03, 0, q0), oU(-.06 + i * .03, 0, q1)], [oU(1.02, 0, e0), oU(1.02, 0, e1)], w, i === 3 ? .5 : 0, { sI, h: i * 3 })); /* Strecker am Unterarm: Speichenstrecker, gemeinsamer und seitlicher Zehenstrecker, Ellenstrecker – laufen in Sehnen aus */
      muskel([ole, oU(.05, 0, 1.55)], [plus(acc, [-.2 * u, -.3 * u]), plus(acc, [.2 * u, .1 * u])], .3, .6, { sI: .3, h: -4 }); /* Ellenbeuger zum Erbsenbein */
      sehne([oU(1, 0, -.35), oM(.15, 0, -.75), oM(.6, 0, -.7), plus(Fv, [-.5 * u, -.4 * u]), lerp(Fv, Zv, .55)], .26 * u); sehne([oU(1, 0, -.8), oM(.22, 0, -.92)], .3 * u); /* Strecksehnen über die Handwurzel zu den Zehen bzw. zur Mittelhand */
      // Hals (oberflächlich): Brust-Kopf-Muskel und Arm-Kopf-Muskel
      muskel([plus(sb0, [-.5 * u, -.5 * u]), plus(sb0, [.6 * u, .3 * u])], [plus(mast, [0, .8 * u]), plus(mast, [.7 * u, -.2 * u])], 1, .2, { sI: .12, h: 4 }); /* Brust-Kopf-Muskel */
      muskel([mast, lerp(mast, nak(hals[2]), .5), nak(hals[2])], [oA(.62, 0, -1.05), oA(.5, 0, -1.3)], .2, -.9, { sO: .06, h: 10 }); /* Arm-Kopf-Muskel: vom Schädel und Nacken über das Schultergelenk zum Oberarm */
      // Becken, Oberschenkel, Unterschenkel
      muskel([plus(b.TI, [-.2 * u, .5 * u]), plus(b.TI, [-.9 * u, 1.6 * u])], [oF(.95, -.6, .9), oT(.06, 0, .9)], .2, .8, { h: -6 }); /* halbhäutiger Muskel */
      muskel([b.TI, plus(b.TI, [.5 * u, 1.3 * u])], [oT(.22, 0, .7), oT(.32, 0, 1.1)], .4, 1.8, { sI: .14, h: -2 }); /* halbsehniger Muskel: hintere Kontur des Oberschenkels */
      muskel([oF(.8, 0, 1.2), oF(.96, 0, .3)], [plus(CT, [-.1 * u, -.4 * u]), plus(CT, [-.35 * u, .1 * u])], 1.4, .2, { sI: .45, h: 2 }); /* Wadenmuskel mit Achillessehne zum Fersenbein */
      muskel([oT(.02, .3, -1.7), oT(.1, 0, -.5)], [oH(.18, 0, -.65), oH(.2, 0, -.3)], .8, 0, { sI: .45, h: 4 }); /* vorderer Schienbeinmuskel */
      muskel([oT(.06, 0, -.5), oT(.12, 0, .15)], [oT(1, 0, -.25), oT(1, 0, .05)], 0, 0, { sI: .5, h: 8 }); /* langer Zehenstrecker */
      muskel([oT(.08, 0, .15), oT(.14, 0, .75)], [oT(.88, 0, .35), oT(.9, 0, .6)], 0, .3, { sI: .55, h: -3 }); /* langer Wadenbeinmuskel */
      sehne([oT(1, 0, -.15), oH(.3, 0, -.6), oH(.8, 0, -.6), plus(Fh, [-.5 * u, -.3 * u]), lerp(Fh, Zh, .55)], .26 * u); /* Strecksehne zu den Zehen */
      muskel([il(1.03, -2.5), il(.96, -2.05)], [oT(.05, 0, -1.75), oT(.09, 0, -1.25)], .9, .2, { sI: .1, h: 8 }); /* Schneidermuskel (vorderer Teil) */
      muskel([il(.92, -2.2), il(1.06, -1.2), il(1.1, .2), il(1.04, 1.5), plus(k0, [1.2 * u, -.4 * u])], [plus(tro, [-.5 * u, -.2 * u]), plus(tro, [.4 * u, .4 * u])], .5, .9, { sI: .1, h: 6 }); /* mittlerer Gesäßmuskel: Darmbeinflügel → großer Rollhügel */
      muskel([il(1.02, -2.4), il(.86, -2.05)], [plus(pat, [-.5 * u, -.6 * u]), oF(.55, 0, -1.3)], .9, -.2, { sI: .58, h: 2 }); /* Spanner der Oberschenkelbinde mit breiter Sehnenplatte (Faszie) bis zum Knie */
      muskel([plus(lerp(k1, sw[1], .5), [0, 1.4 * u]), b.TI], [plus(pat, [.4 * u, 1 * u]), oT(.28, 0, -.6), oT(.5, 0, .6), plus(CT, [-1.2 * u, -3.4 * u])], .3, 1.6, { sI: .13 }); /* zweiköpfiger Oberschenkelmuskel: Sitzbeinhöcker → Knie, Unterschenkel, Fersensehne */
      muskel([plus(lerp(k0, k1, .55), [0, -1 * u]), plus(sw[1], [0, -.4 * u])], [oF(.2, 0, 1.05), oF(.27, 0, .7)], .2, .5, { sI: .25, h: 8 }); /* oberflächlicher Gesäßmuskel: Kreuzbein → dritter Rollhügel */
    };
    // Körperhülle: natürlicher Umriss, innen gleichmäßig zart, außen feine helle Kontur (zwei Hilfsflächen – keine dunklen Überlappungen)
    const gliedForm = (Pk, R) => { const V = [], Hn = [], n = Pk.length; for (let i = 0; i < n; i++) { const d = einh(Pk[Math.max(0, i - 1)], Pk[Math.min(n - 1, i + 1)]), q = [d[1], -d[0]]; V.push(plus(Pk[i], q, -R[i][0])); Hn.push(plus(Pk[i], q, R[i][1])); }
      const dz = einh(Pk[n - 2], Pk[n - 1]); return [...V, plus(Pk[n - 1], dz, R[n - 1][0] * (A().fussArt === 'huf' ? .3 : 1.1)), ...Hn.reverse()]; };
    const malHuelle = () => { const a = A(), w = C.cv.width, hh = C.cv.height; if (!huelle || huelle[0].width !== w || huelle[0].height !== hh) huelle = [0, 1].map(() => { const k = document.createElement('canvas'); k.width = w; k.height = hh; return k; });
      const K2 = huelle.map(k => k.getContext('2d')), tr = c.getTransform(); K2.forEach(k => { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, w, hh); k.setTransform(tr); k.lineJoin = 'round'; k.lineCap = 'round'; k.fillStyle = k.strokeStyle = M.hd('#4b5d75', '#f4f9ff'); /* Körperhülle: im hellen Design dunkler Saum, sonst unsichtbar */ k.lineWidth = .42; });
      const teil = (P, eckig) => K2.forEach((k, i) => { if (eckig) { k.beginPath(); P.forEach((p, j) => j ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); } else glatt(k, P); k.fill(); if (!i) k.stroke(); });
      teil(a.haut); teil(a.ohr, a.spitzohr);
      const sw = a.schwanz(tz.wedel), nS = sw.length, [r0, r1] = a.hautR.schwanz; teil(gliedForm(sw, sw.map((p, i) => { const t = i / (nS - 1), r = tier === 'hund' ? r0 * (1 - t) + r1 * t + Math.sin(Math.PI * t) * .9 : r0 * (1 - t) + r1 * t; return [r, r]; })));
      if (tier === 'rind') { const e = sw[nS - 1]; teil([[e[0] - 1.1, e[1] - 3], [e[0] + 1.2, e[1] - 2.6], [e[0] + 1.8, e[1] + 3], [e[0] + .4, e[1] + 7], [e[0] - 1.4, e[1] + 4]]); } /* Schwanzquaste */
      const zeh = (F, Z) => a.fussArt === 'huf' ? lerp(F, Z, .42) : Z; /* Paarhufer: die Haut endet am Kronsaum über dem Hornschuh */
      [true, false].forEach(fern => { const B = pose(fern); teil(gliedForm([B.v[0], B.v[1], B.v[2], B.v[3], zeh(B.v[3], B.v[4])], a.hautR.v)); teil(gliedForm([B.h[0], B.h[1], B.h[2], B.h[3], zeh(B.h[3], B.h[4])], a.hautR.h)); });
      const k1 = K2[0]; k1.setTransform(1, 0, 0, 1, 0, 0); k1.globalCompositeOperation = 'destination-out'; k1.globalAlpha = .74; k1.drawImage(huelle[1], 0, 0); k1.globalAlpha = 1; /* Inneres auf gleichmäßige, zarte Deckkraft bringen – der Saum bleibt als Kontur stehen */
      k1.globalCompositeOperation = 'source-atop'; const g = k1.createLinearGradient(0, hh * .2, 0, hh * .9); g.addColorStop(0, M.hd('rgba(120,140,170,.25)', 'rgba(255,255,255,.25)')); g.addColorStop(1, M.hd('rgba(70,100,150,.45)', 'rgba(120,160,220,.6)')); k1.fillStyle = g; k1.fillRect(0, 0, w, hh); k1.globalCompositeOperation = 'source-over'; /* Körper oben heller, zum Bauch hin kühler */
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ebene === 'skelett' ? .8 : .95; c.drawImage(huelle[0], 0, 0); c.restore(); };
    /* Auge und Nase an der Hülle, Seitenansicht (Tier schaut nach links). Auge: mandelförmige Lidspalte mit dunklem Lidrand, Iris in Artfarbe,
       Pupille rund (Hund, Schwein), senkrechter Schlitz (Katze) oder waagerecht oval (Rind), Glanzlicht. Nase: Nasenspiegel aus Leder mit Körnung,
       feuchtem Glanz und kommaförmigem Nasenloch; beim Schwein die Rüsselscheibe. */
    const AUGE = { hund: { r: .95, iris: ['#9a6630', '#5e3714', '#2e1a0a'], pup: 'rund' }, katze: { r: 1.25, iris: ['#d9c45a', '#a7a136', '#5f6a1e'], pup: 'schlitz' },
      rind: { r: 1.15, iris: ['#5a3a24', '#36210f', '#1b0f06'], pup: 'quer' }, schwein: { r: .8, iris: ['#7a5232', '#4a2f17', '#24160a'], pup: 'rund' } };
    const malAuge = (x, y, art) => { const A0 = AUGE[art] || AUGE.hund, r = A0.r, kat = art === 'katze';
      const ix = x - r * 1.05, iy = y + r * .12, ax = x + r * .95, ay = y - r * (kat ? .14 : .08), ob = r * (kat ? .78 : .62), un = r * (kat ? .62 : .48);
      const mandel = (e = 0) => { c.beginPath(); c.moveTo(ix - e, iy); c.bezierCurveTo(ix + r * .35, y - ob - e, ax - r * .5, y - ob * .95 - e, ax + e, ay); c.bezierCurveTo(ax - r * .45, y + un + e, ix + r * .45, y + un * 1.05 + e, ix - e, iy); c.closePath(); };
      c.save(); mandel(r * .14); c.fillStyle = 'rgba(40,28,20,.55)'; c.fill(); /* Lidrand und Augenwinkel (dunkle Lidhaut) */
      mandel(); c.fillStyle = '#20150e'; c.fill(); c.clip();
      const cx = x - r * .08, cy = y - r * .02, ir = r * (kat ? .66 : .56);
      const g = c.createRadialGradient(cx - ir * .2, cy - ir * .2, ir * .1, cx, cy, ir); g.addColorStop(0, A0.iris[0]); g.addColorStop(.6, A0.iris[1]); g.addColorStop(1, A0.iris[2]);
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, ir, 0, 7); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = ir * .04; for (let i = 0; i < 18; i++) { const w = i / 18 * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(w) * ir * .38, cy + Math.sin(w) * ir * .38); c.lineTo(cx + Math.cos(w) * ir * .92, cy + Math.sin(w) * ir * .92); c.stroke(); } /* Irisstruktur */
      c.fillStyle = '#050403'; c.beginPath(); if (A0.pup === 'schlitz') c.ellipse(cx, cy, ir * .13, ir * .78, 0, 0, 7); else if (A0.pup === 'quer') c.ellipse(cx, cy, ir * .55, ir * .28, 0, 0, 7); else c.arc(cx, cy, ir * .4, 0, 7); c.fill();
      const sch = c.createLinearGradient(0, y - ob, 0, y + un * .2); sch.addColorStop(0, 'rgba(0,0,0,.6)'); sch.addColorStop(.45, 'rgba(0,0,0,.15)'); sch.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sch; c.fillRect(ix - r, y - ob - r, (ax - ix) + 2 * r, ob + un); /* Schatten des Oberlids auf dem Augapfel */
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(cx - ir * .38, cy - ir * .42, ir * .2, ir * .14, -.5, 0, 7); c.fill(); /* Glanzlicht (Licht von links oben) */
      c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(cx + ir * .35, cy + ir * .45, ir * .22, ir * .08, -.3, 0, 7); c.fill();
      c.restore(); c.save(); mandel(); c.strokeStyle = '#120b07'; c.lineWidth = r * .09; c.stroke(); c.restore();
      c.save(); c.strokeStyle = 'rgba(25,15,10,.45)'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(ix + r * .2, y - ob * 1.1 - r * .12); c.bezierCurveTo(ix + r * .6, y - ob * 1.45, ax - r * .6, y - ob * 1.4, ax - r * .05, ay - r * .2); c.stroke(); c.restore(); /* Lidfalte */
      if (kat) { c.save(); c.strokeStyle = 'rgba(25,15,10,.35)'; c.lineWidth = r * .06; c.beginPath(); c.moveTo(ix, iy); c.quadraticCurveTo(ix - r * .12, iy + r * .2, ix - r * .2, iy + r * .45); c.stroke(); c.restore(); } /* dunkle Tränenlinie der Katze */
    };
    const leder = (x, y, w, h, farben) => { const g = c.createRadialGradient(x - w * .25, y - h * .3, w * .05, x, y, Math.max(w, h)); g.addColorStop(0, farben[0]); g.addColorStop(.55, farben[1]); g.addColorStop(1, farben[2]); return g; };
    const koernung = (x0, y0, w, h, farbe, d) => { c.fillStyle = farbe; for (let i = 0; i < 70; i++) { const u = ((i * 37) % 70) / 70, v = ((i * 53) % 70) / 70; c.beginPath(); c.arc(x0 + u * w, y0 + v * h, d, 0, 7); c.fill(); } };
    const malNase = (n, art) => { const [x, y] = n; c.save();
      if (art === 'schwein') { /* Rüsselscheibe fast von der Seite: hohe, flache Scheibe, Rand wulstig, Nasenloch vorn angedeutet */
        c.beginPath(); c.ellipse(x, y, .85, 2.3, .12, 0, 7); c.fillStyle = leder(x, y, .85, 2.3, ['#f6c3cf', '#e597ab', '#b9667c']); c.fill();
        c.strokeStyle = 'rgba(120,50,70,.55)'; c.lineWidth = .12; c.stroke(); c.fillStyle = '#5c1d33'; [-.8, .8].forEach(o => { c.beginPath(); c.ellipse(x - .25, y + o, .2, .42, .1, 0, 7); c.fill(); });
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - .3, y - 1.4, .18, .5, .2, 0, 7); c.fill(); c.restore(); return; }
      const rind = art === 'rind', kat = art === 'katze';
      const w = rind ? 1.35 : kat ? .7 : 1.15, h = rind ? 1.75 : kat ? .72 : 1.2, vx = x - w * (kat ? .35 : .55); /* vx = vorderste Kante (bleibt in der Körperhülle) */
      const umriss = () => { c.beginPath(); c.moveTo(vx + w * .25, y - h); c.bezierCurveTo(vx - w * .05, y - h * .95, vx - w * .12, y - h * .2, vx, y + h * .35);
        c.bezierCurveTo(vx + w * .08, y + h * .8, vx + w * .55, y + h * (kat ? .95 : .85), vx + w * 1.05, y + h * .55);
        c.bezierCurveTo(vx + w * 1.35, y + h * .1, vx + w * 1.25, y - h * .7, vx + w * .25, y - h); c.closePath(); };
      const F = rind ? ['#8b7f7d', '#5a504f', '#2f2928'] : kat ? ['#e3a49a', '#c27d73', '#8e524b'] : ['#4a403b', '#262019', '#0e0b09'];
      umriss(); c.fillStyle = leder(vx + w * .45, y - h * .2, w, h, F); c.fill();
      c.save(); umriss(); c.clip(); koernung(vx - w * .1, y - h, w * 1.4, h * 2, rind ? 'rgba(0,0,0,.18)' : kat ? 'rgba(120,60,55,.2)' : 'rgba(255,255,255,.045)', rind ? .07 : .04); /* Körnung des Nasenleders */
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(vx + w * .35, y - h * .62, w * .32, h * .12, -.35, 0, 7); c.fill(); /* feuchter Glanz oben */
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(vx + w * .12, y - h * .05, w * .08, h * .25, 0, 0, 7); c.fill(); c.restore();
      umriss(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .06; c.stroke();
      /* Nasenloch: kommaförmig, vorn rund, nach hinten unten als Schlitz im Nasenflügel auslaufend */
      const nx = vx + w * .22, ny = y + h * .08, nr = rind ? .42 : kat ? .17 : .3; c.fillStyle = kat ? '#3a1c18' : '#050403';
      c.beginPath(); c.ellipse(nx, ny, nr * .7, nr, .25, 0, 7); c.fill(); c.lineCap = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = nr * .45;
      c.beginPath(); c.moveTo(nx + nr * .2, ny + nr * .6); c.quadraticCurveTo(nx + nr * 1.2, ny + nr * 1.5, nx + nr * 2.4, ny + nr * 1.3); c.stroke();
      c.strokeStyle = kat ? "rgba(255,220,210,.35)" : "rgba(255,255,255,.22)"; c.lineWidth = nr * .18; c.beginPath(); c.ellipse(nx + nr * .1, ny - nr * .1, nr * .95, nr * 1.25, .25, 3.6, 6.1); c.stroke(); /* heller Rand des Nasenflügels über dem Loch */
      c.strokeStyle = kat ? 'rgba(90,40,35,.7)' : 'rgba(0,0,0,.6)'; c.lineWidth = .07; c.beginPath(); c.moveTo(vx + w * .1, y + h * .55); c.lineTo(vx + w * .2, y + h * 1.25); c.stroke(); /* Nasenrinne (Philtrum) zur Oberlippe */
      if (kat) { c.strokeStyle = 'rgba(235,235,230,.55)'; c.lineWidth = .04; [[-.2, .9], [.05, 1.1], [.3, 1.3]].forEach(([dy, l], i) => { c.beginPath(); c.moveTo(vx + w * 1.6 + .9, y + h * 1.7 + dy * .6); c.quadraticCurveTo(vx - l * .8, y + h * 1.5 + dy * 1.6, vx - l * 2.8, y + h * 1.3 + dy * 3 + i * .15); c.stroke(); }); /* Schnurrhaare */
        c.fillStyle = 'rgba(40,25,20,.45)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(vx + w * 1.6 + .5 + (i % 3) * .3, y + h * 1.45 + Math.floor(i / 3) * .22, .045, 0, 7); c.fill(); } } /* Haarpunkte am Schnurrhaarkissen */
      c.restore(); };
    const malGesicht = () => { const a = A(), sk = S(), [ox, oy] = sk.orb, ag = kopfW([ox, oy]);
      c.save(); c.globalAlpha = .9; if (ebene !== 'skelett') malAuge(ag[0], ag[1], tier); /* Auge nur in den Ansichten ohne Skelett */
      malNase(a.nase, tier);
      c.restore(); };

    // Reihenfolge des Zeichnens (hinten → vorn)
    const SKEL_RUMPF = ['wirbel', 'rippen', 'brustbein', 'becken', 'schulter'], SKEL_KOPF = ['oberkiefer', 'horn', 'unterkiefer', 'joch', 'maul', 'kauplatte', 'schneide', 'fang', 'backen', 'reiss'], SKEL_BEIN = ['oberarm', 'unterarm', 'vorderfuss', 'oberschenkel', 'knie', 'unterschenkel', 'hinterfuss', 'krallen', 'hufe'];
    const ZAHN = { schneide: 'S', fang: 'E', backen: 'VB', reiss: 'R' };
    const ORG_FOLGE = { standard: ['gefaesse', 'luftroehre', 'lunge', 'herz', 'zwerchfell', 'leber', 'galle', 'speiseroehre', 'magen', 'milz', 'pankreas', 'darm', 'nieren', 'harnleiter', 'harnblase'],
      rind: ['gefaesse', 'luftroehre', 'lunge', 'herz', 'zwerchfell', 'leber', 'darm', 'speiseroehre', 'pansen', 'milz', 'netzmagen', 'blaettermagen', 'labmagen', 'nieren', 'harnleiter', 'harnblase'] };
    const sichtbar = id => !solo || solo === id;
    const farbeVon = id => { const t = T.find(q => q.id === id); return t && an.has(id) ? t.farbe : null; };
    const malSkelett = (blass, schatten) => { const fv = id => schatten || (blass ? null : farbeVon(id)); nurForm = !!(blass || schatten);
      c.save(); if (blass) c.globalAlpha = .22;
      const bein = (B, mitBox) => SKEL_BEIN.forEach(id => { const t = T.find(q => q.id === id); if (!aktiv(t) || !sichtbar(id)) return; const P = MAL[id](fv(id), B); if (mitBox && P && !schatten) merk(id, P); });
      if (!schatten) { fernLauf = true; bein(pose(true), false); fernLauf = false; } /* abgewandte Beine: dunkler und kühler */
      SKEL_RUMPF.forEach(id => { if (sichtbar(id)) MAL[id](fv(id)); });
      SKEL_KOPF.forEach(id => { const eig = id === 'joch' || id === 'maul' ? 'oberkiefer' : id; if (!sichtbar(eig)) return; const t = T.find(q => q.id === eig); if (t && !aktiv(t)) return; const f = fv(eig); if (ZAHN[id]) MAL.zahn(f, ZAHN[id], id); else MAL[id](f); });
      bein(pose(false), true); c.restore(); nurForm = false; };
    const tz = { zeit: 0, maul: 0, wedel: 0, atem: 0, puls: 0 };

    v.loop(dt => { zeit += dt; const Z = ziel(); cam.x += (Z.x - cam.x) * Math.min(1, dt * 3); cam.y += (Z.y - cam.y) * Math.min(1, dt * 3); cam.z += (Z.z - cam.z) * Math.min(1, dt * 3);
      const G = geo(), { W, Hh, s } = G; c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); /* Labor-Look T3: Schemafläche mit Hauch Biologie-Grün, hell/dunkel automatisch */
      Object.assign(tz, { zeit, maul: (tier === 'schwein' ? -.035 : .006) + (Math.sin(zeit * .8) > .8 ? (Math.sin(zeit * .8) - .8) * .12 : 0), /* Maul geschlossen, nur ab und zu leicht geöffnet (Kauen) */ wedel: Math.sin(zeit * 6) * (laeuft ? 1.5 : .6), atem: Math.sin(zeit * 2.2), puls: Math.max(0, Math.sin(zeit * 9)) ** 3 });
      if (ebene === 'zeichnung') malFZ(W, Hh); else { BOX = {}; TB = [];
        c.save(); c.translate(G.ox, G.oy); c.scale(s, s);
        { const a = A(), mx = (a.schulter.S[0] + a.becken.H[0]) / 2, g = c.createRadialGradient(mx, 95.6, 2, mx, 95.6, 40); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(0, 95.6); c.scale(1, .055); c.translate(0, -95.6); c.fillStyle = g; c.beginPath(); c.arc(mx, 95.6, 40, 0, 7); c.fill(); c.restore(); } /* weicher Bodenschatten */
        malHuelle();
        if (ebene === 'skelett') { c.save(); c.translate(.4, .5); schattenLauf = true; c.globalAlpha = .26; malSkelett(false, '#07142b'); schattenLauf = false; c.restore(); } /* weicher Schlagschatten hinter dem Skelett */
        malSkelett(ebene !== 'skelett');
        if (ebene === 'organe') (ORG_FOLGE[tier] || ORG_FOLGE.standard).forEach(id => { const t = T.find(q => q.id === id); if (!t || !aktiv(t) || !sichtbar(id)) return; const P = ORG[id](an.has(id) ? t.farbe : null); if (P) merk(id, P); });
        if (ebene === 'nerven') ['gehirn', 'rueckenmark', 'nerven'].forEach(id => { if (!sichtbar(id)) return; const t = T.find(q => q.id === id), P = NERV[id](an.has(id) ? t.farbe : null); if (P) merk(id, P); });
        if (muskeln) malMuskeln();
        malGesicht();
        if (gewaehlt && BOX[gewaehlt.id]) { const b = BOX[gewaehlt.id]; c.strokeStyle = M.farbe('text'); c.lineWidth = .25; c.setLineDash([.8, .6]); c.strokeRect(b[0] - .5, b[1] - .5, b[2] - b[0] + 1, b[3] - b[1] + 1); c.setLineDash([]); }
        c.restore(); }
      // Infotafel zum gewählten Teil
      if (gewaehlt && !quiz) { const bw = Math.min(440, W * .44); c.font = M.schrift('text'); const n = M.zeilen(c, infoVon(gewaehlt), bw - 40).length, kh = 55 + (n - 1) * 20 + 18; /* Höhe wie M.karte (Titel + Text) */
        M.karte(c, 16, Hh - kh - 14, bw, kh, { titel: nameVon(gewaehlt), text: infoVon(gewaehlt), farbe: gewaehlt.farbe, ueberBild: true }); }
      if (quiz) { const K = M.karte(c, 16, 14, 470, 50, { aktiv: true, farbe: 'gelb' }); M.text(c, `Tippe auf: ${nameVon(quiz)}   (✔ ${richtig}  ✖ ${falsch})`, K.ix, 14 + 31, { stufe: 'titel' }); }
      if (ebene !== 'zeichnung') { M.text(c, 'Eigene Zeichnung (Modell, Seitenansicht von links)', W - 14, Hh - 12, { stufe: 'achse', al: 'right', halo: true }); c.textAlign = 'left'; }
    });
    v.regler.append(v.titel('Tier'), v.wahl([['hund', '🐕 Hund'], ['katze', '🐈 Katze'], ['rind', '🐄 Rind'], ['schwein', '🐖 Schwein']], tier, w => { tier = w; gewaehlt = null; solo = null; gesehenTiere.add(w); if (quiz) neueFrage(); zeigeListe(); }), v.titel('Ansicht'), v.wahl(EBENEN, ebene, w => { ebene = w; gewaehlt = null; solo = null; if (quiz) neueFrage(); zeigeListe(); }),
      h('div', { class: 'reihe' }, v.knopf('💪 Muskulatur ein/aus', () => { muskeln = !muskeln; }), v.knopf('🐾 Laufen ein/aus', () => { laeuft = !laeuft; })),
      h('div', { class: 'reihe' }, v.knopf('Alles anzeigen', () => { teileDerEbene().forEach(t => { an.add(t.id); gesehen.add(t.id); }); solo = null; zeigeListe(); }), v.knopf('Alles ausblenden', () => { teileDerEbene().forEach(t => an.delete(t.id)); solo = null; gewaehlt = null; zeigeListe(); })),
      h('div', { class: 'reihe' }, v.knopf('❓ Quiz an/aus', () => { if (quiz) quiz = null; else { richtig = 0; falsch = 0; gewaehlt = null; neueFrage(); } }), v.knopf('🔍 Zoom zurück', () => { gewaehlt = null; zeigeListe(); })),
      v.titel('Teile (Kästchen = farbig markieren, Name = hinzoomen, ◌ = nur dieses zeigen)'), liste);
    zeigeListe();
    v.schritte([{ text: '<b>Skelett:</b> Tippe Schädel, Wirbelsäule, Schulterblatt, Becken und die Beinknochen an.', pruef: () => ['oberkiefer', 'wirbel', 'schulter', 'becken', 'oberarm', 'oberschenkel'].every(k => gesehen.has(k)) || ['schaedel', 'wirbel', 'schulter', 'becken', 'oberarm', 'oberschenkel'].every(k => gesehen.has('fz-' + k)) },
      { text: 'Markiere die <b>Zähne</b>. Welche Zähne hat der Hund?', pruef: () => ['fang', 'reiss', 'backen'].every(k => gesehen.has(k)) },
      { text: 'Wechsle zu den <b>inneren Organen</b>. Ordne sie den Organsystemen zu: Atmung, Blutkreislauf, Verdauung, Ausscheidung.', pruef: () => T.filter(t => t.ebene === 'organe' && gesehen.has(t.id)).length >= 8 },
      { text: 'Blende <b>Muskulatur</b> und <b>Nervensystem</b> ein. Wie arbeiten Knochen, Muskeln und Nerven beim Laufen zusammen?', pruef: () => muskeln && ebene === 'nerven' },
      { text: 'Vergleiche <b>Hund, Katze, Rind und Schwein</b>: Schädel, Gebiss, Füße, Magen. Woran erkennst du Fleisch-, Pflanzen- und Allesfresser?', pruef: () => gesehenTiere.size >= 4 },
      { text: '<b>Quiz:</b> Finde 8 Teile richtig.', pruef: () => richtig >= 8 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['', ...Object.values(ART).map(a => a.name)], [['Ernährung', ...Object.values(ART).map(a => a.kost)], ['Zähne', ...Object.values(ART).map(a => String(a.zaehne))], ['Rippenpaare', ...Object.values(ART).map(a => a.rippenZahl === 14 ? '14–15' : String(a.rippenZahl))], ['Füße', ...Object.values(ART).map(a => a.fuss)], ['Magen', ...Object.values(ART).map(a => a.magen)], ['Darmlänge', ...Object.values(ART).map(a => a.darm)]]), v.tabelle(['Organsystem', 'Organe', 'Aufgabe'], [['Atmung', 'Luftröhre, Lunge, Zwerchfell', 'Sauerstoff aufnehmen, Kohlenstoffdioxid abgeben'], ['Blutkreislauf', 'Herz, Blutgefäße', 'Transport von Sauerstoff, Nährstoffen und Abfallstoffen'], ['Verdauung', 'Speiseröhre, Magen, Darm, Leber, Bauchspeicheldrüse, Gallenblase', 'Nahrung zerlegen, Nährstoffe aufnehmen'], ['Ausscheidung', 'Nieren, Harnleiter, Harnblase', 'Blut reinigen, Harn bilden']]),
      v.merke('Hund als Säugetier und Raubtier:', 'Wirbeltier mit Innenskelett; Fleischfressergebiss mit Fang- und Reißzähnen; Zehengänger mit nicht einziehbaren Krallen; kurzer Darm (Fleisch ist leicht verdaulich).')]);
    v.intern = { T, box: () => BOX, setze: o => { ({ tier = tier, ebene = ebene, muskeln = muskeln, laeuft = laeuft } = o); if (o.alle) T.forEach(t => an.add(t.id)); if (o.wahl) gewaehlt = T.find(t => t.id === o.wahl) || null; if ('zeit' in o) zeit = o.zeit; if ('cam' in o) { camFest = o.cam; if (o.cam) cam = { ...o.cam }; } if ('quiz' in o) quiz = o.quiz ? T.find(t => t.id === o.quiz) || null : null; zeigeListe(); } };
  }
});
})();
