// Digitales Labor – Atmung: Lunge und Gasaustausch (Biologie, Mensch, Jg. 5–8). Eigene Zeichnung (Canvas 2D), keine fremden Bilder.
// Ansichten: Atemwege im Brustkorb (Ansicht von vorn) · Bauch- und Brustatmung (Längsschnitt von der Seite) · Glockenmodell zum Ziehen ·
// Lungenbläschen mit Haargefäßnetz und Gasaustausch · Ein- und Ausatemluft mit Kalkwasserprobe · Atemfrequenz in Ruhe und bei Belastung · Rauchen.
//
// Anatomie (Maße eines Jugendlichen/Erwachsenen in cm, Ursprung = Drosselgrube am oberen Brustbeinrand, y nach unten), abgeglichen mit
// Lehrbuchanatomie (Atlas-Standardansichten von vorn und von der Seite, Röntgenbild des Brustkorbs p.-a.):
//  - Kehlkopf mit Schildknorpel in Höhe des 4./5. Halswirbels, Ringknorpel am 6. Halswirbel; Luftröhre 10–12 cm lang, rund 2 cm weit, 16–20 Knorpelspangen.
//  - Gabelung (Carina) in Höhe des 4./5. Brustwirbels = Brustbeinwinkel (2. Rippe). Rechter Hauptbronchus kürzer (≈ 2,5 cm), weiter, steiler (≈ 25°);
//    linker länger (≈ 5 cm), enger, flacher (≈ 45°), zieht unter dem Aortenbogen hindurch.
//  - Rechte Lunge 3 Lappen (waagerechter Spalt entlang der 4. Rippe, schräger Spalt bis zur 6. Rippe), linke Lunge 2 Lappen mit Herzbucht und Zünglein.
//  - Lungenspitzen 2–3 cm über dem Schlüsselbein; Unterrand vorn an der 6. Rippe, seitlich an der 8. Rippe.
//  - Zwerchfellkuppel rechts etwa 1–2 cm höher als links (darunter die Leber); Herz zu zwei Dritteln links der Mitte, Spitze im 5. Zwischenrippenraum.
//  - 12 Rippenpaare: 1–7 über Knorpel direkt am Brustbein, 8–10 am Rippenbogen, 11–12 frei. Hinten fallen die Rippen nach außen, vorn nach innen ab.
// Richtwerte (gerundet; Physiologie-Lehrbücher, z. B. Schmidt/Lang/Heckmann „Physiologie des Menschen“; Schulbuch-Niveau):
//  - Einatemluft: 78 % N₂, 21 % O₂, 0,04 % CO₂, ≈ 1 % Edelgase; Ausatemluft: 78 % N₂, 16 % O₂, 4 % CO₂, ≈ 1 % Edelgase, mit Wasserdampf gesättigt (≈ 6 %).
//  - Atemfrequenz in Ruhe 12–16 /min (Erwachsene), Jugendliche etwas mehr (≈ 16); Atemzugvolumen in Ruhe ≈ 0,5 L, Atemminutenvolumen ≈ 6–8 L/min;
//    bei starker Belastung 40–50 /min und 2–3 L je Atemzug (Erwachsene bis über 100 L/min). Vitalkapazität 3–5 L.
//  - Zwerchfell senkt sich in Ruhe um ≈ 1–2 cm, bei tiefer Einatmung um bis zu 6–7 cm; in Ruhe trägt es etwa zwei Drittel der Atemarbeit.
//  - Rund 300 Millionen Lungenbläschen, je ≈ 0,2 mm groß, zusammen ≈ 100 m² Oberfläche (Angaben schwanken zwischen 80 und 140 m²);
//    Abstand Luft–Blut ≈ 0,5 µm (weniger als 1/1000 mm).
//  - Tabakrauch: mehr als 5000 Stoffe, rund 90 davon krebserzeugend oder möglicherweise krebserzeugend (Deutsches Krebsforschungszentrum, Tabakatlas 2020).
//    Höchstwerte je Zigarette nach EU-Richtlinie 2014/40/EU: 10 mg Teer, 1 mg Nikotin, 10 mg Kohlenstoffmonoxid → 20 Zigaretten am Tag: bis 73 g Teer im Jahr.
//    Kohlenstoffmonoxid bindet etwa 200- bis 300-mal fester an den roten Blutfarbstoff als Sauerstoff.
//    Nach dem Aufhören: Flimmerhärchen erholen sich in 1–9 Monaten, Lungenkrebsrisiko nach 10 Jahren etwa halbiert (WHO, „Health benefits of smoking cessation“).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal, PI = Math.PI;
const ss = (a, b, x) => { const t = L.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Catmull-Rom-Kurve durch Stützpunkte (geschlossen oder offen), n Zwischenpunkte je Abschnitt
const kurve = (P, zu = false, n = 6) => { const o = [], N = P.length, g = i => zu ? P[((i % N) + N) % N] : P[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (zu ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3); o.push([f(0), f(1)]); } }
  if (!zu) o.push(P[N - 1].slice()); return o; };
const pfad = (c, P, zu) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (zu) c.closePath(); };
const innen = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
const spiegel = P => P.map(([x, y]) => [-x, y]);
// x → y entlang einer nach x sortierten Linie (bzw. y → x mit tausch)
const lin = (P, x, tausch) => { const a = tausch ? 1 : 0, b = 1 - a; if (x <= P[0][a]) return P[0][b]; for (let i = 1; i < P.length; i++) if (x <= P[i][a]) { const t = (x - P[i - 1][a]) / (P[i][a] - P[i - 1][a]); return P[i - 1][b] + (P[i][b] - P[i - 1][b]) * t; } return P.at(-1)[b]; };
const abstandStrecke = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = L.clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const O2 = M.BEDEUTUNG.o2reich, O2ARM = M.BEDEUTUNG.o2arm;

// ===================== Anatomie von vorn (cm) =====================
// Zwerchfell-Oberseite (Kuppeln): rechts (im Bild links) höher als links
/* Kuppeln in Höhe der 6. Rippe vorn (Medioklavikularlinie), rechts ≈ 1 cm höher als links; seitlich tiefe Rippenfellbucht bis zur 10. Rippe */
const ZW = kurve([[-14.7, 21.2], [-13.6, 18.8], [-12.0, 16.8], [-10.0, 15.3], [-7.4, 14.5], [-5.0, 14.8], [-2.6, 15.6], [0, 16.1], [2.6, 16.2], [5.0, 15.9], [7.4, 15.5], [9.8, 15.9], [12.0, 17.2], [13.7, 19.2], [14.9, 21.8]], false, 5);
const zwY = x => lin(ZW, x);
const basis = (x0, x1) => { const o = []; for (let x = x0; x <= x1 + 1e-6; x += .8) o.push([x, zwY(x) - .12]); return o; };
const LUNGE_R = kurve([[-4.4, -3.6], [-6.4, -3.3], [-8.6, -2.0], [-10.6, .2], [-12.2, 3.0], [-13.4, 6.4], [-14.1, 10], [-14.5, 14], [-14.6, 17.5], [-14.55, 20.6],
  ...basis(-14.0, -2.6), [-2.2, 14.8], [-1.9, 12.4], [-1.6, 9.4], [-1.55, 7], [-1.7, 4.5], [-2.0, 2], [-2.4, -.5], [-3.1, -2.7]], true, 4);
const LUNGE_L = kurve([[4.3, -3.4], [3.0, -2.5], [2.4, -.5], [2.05, 2], [1.85, 4.5], [1.8, 7], [1.85, 9.3], [2.8, 10.0], [4.0, 10.6], [5.0, 11.5], [5.6, 12.6], [5.5, 13.8], [5.1, 14.8], [4.8, 15.5],
  ...basis(5.6, 14.2), [14.75, 21.3], [14.8, 17.5], [14.6, 14], [14.2, 10], [13.5, 6.4], [12.3, 3.0], [10.7, .2], [8.6, -2.0], [6.3, -3.2]], true, 4);
const SPALT = { rh: kurve([[-1.6, 9.9], [-4.5, 10.0], [-8, 9.8], [-11.5, 9.5], [-14.1, 9.3]], false, 5), ro: kurve([[-14.1, 9.6], [-12.4, 11.2], [-10.6, 13.1], [-9.0, 15.0]], false, 5),
  lo: kurve([[13.9, 7.6], [12.4, 9.8], [10.6, 12.6], [9.0, 15.7]], false, 5) };
// Lappen = Lunge ∩ Bereich (Bereiche über die Spalten gelegt)
const LAPPEN = {
  'r-ol': { lunge: 'R', name: 'rechter Oberlappen', bereich: [[-25, -10], [3, -10], [3, 9.9], ...SPALT.rh, [-25, 9.3]] },
  'r-ml': { lunge: 'R', name: 'rechter Mittellappen', bereich: [[3, 9.9], ...SPALT.rh, ...SPALT.ro, [-9.0, 30], [3, 30]] },
  'r-ul': { lunge: 'R', name: 'rechter Unterlappen', bereich: [[-25, 9.3], [-14.1, 9.3], ...SPALT.ro, [-9.0, 30], [-25, 30]] },
  'l-ol': { lunge: 'L', name: 'linker Oberlappen', bereich: [[-3, -10], [25, -10], [25, 7.6], ...SPALT.lo, [9.0, 30], [-3, 30]] },
  'l-ul': { lunge: 'L', name: 'linker Unterlappen', bereich: [[25, 7.6], ...SPALT.lo, [9.0, 30], [25, 30]] } };
const lappenVon = (x, y) => { for (const [k, l] of Object.entries(LAPPEN)) if (innen(l.lunge === 'R' ? LUNGE_R : LUNGE_L, x, y) && innen(l.bereich, x, y)) return k; return null; };
// Herz und große Gefäße (zur Orientierung)
const HERZ = kurve([[-2.3, 4.6], [-3.3, 6.8], [-3.9, 9.6], [-3.9, 12.2], [-3.4, 14.3], [-2.2, 15.5], [.5, 15.95], [3.6, 15.9], [6.6, 15.6], [7.9, 15.25], [8.2, 14.5], [7.6, 12.4], [6.4, 10.2], [5.0, 8.4], [4.0, 6.6], [3.2, 5.3], [1.4, 4.9], [-.4, 4.8]], true, 4);
const LEBER = kurve([[-14.6, 21.4], [-12.0, 17.4], [-9.5, 15.9], [-7.4, 15.2], [-5.0, 15.4], [-2.6, 16.2], [0, 16.7], [2.6, 16.8], [5.0, 16.5], [7.4, 16.3], [8.6, 17.2], [6.0, 19.0], [2.0, 21.0], [-2.5, 22.8], [-8, 25.0], [-12.6, 26.2], [-14.6, 24.8]], true, 4);
/* Magen: Mageneingang links neben der Mitte, Kuppel (Fundus) unter der linken Zwerchfellkuppel, große Kurvatur außen, Pförtner rechts der Mitte */
const MAGEN = kurve([[3.0, 17.3], [5.2, 16.5], [8.0, 16.2], [10.4, 16.6], [12.2, 18.0], [13.0, 19.8], [12.7, 22.8], [11.4, 25.6], [9.0, 27.6], [5.8, 28.5], [2.8, 28.2], [.4, 27.4], [-1.2, 26.7], [-1.3, 25.4], [.8, 25.6], [3.4, 25.4], [5.4, 23.8], [6.2, 21.0], [5.4, 18.6], [4.0, 17.3]], true, 4);
// Rumpf (rechte Bildhälfte = linke Körperseite, wird gespiegelt): Hals, Schulter, hängender Oberarm, Achsel, Brustwand
const RUMPF_H = [[0, -17.5], [3, -17.4], [5.6, -17.2], [5.7, -13], [6.1, -8.5], [6.8, -5.6], [8.6, -4.0], [11.5, -3.2], [14.5, -2.5], [17.2, -1.7], [19.3, -.3], [20.6, 2.0], [21.2, 5.0], [21.6, 9], [22.2, 14], [22.9, 20], [23.4, 26], [23.8, 33], [24, 40],
  [18.4, 40], [18.1, 33], [17.9, 26], [17.5, 20], [16.9, 13.5], [16.4, 9.6], [16.0, 8.4], [15.6, 9.5], [15.4, 13], [15.1, 18], [14.6, 23], [14.0, 27.5], [13.8, 32], [14.2, 40], [0, 40]];
const RUMPF = kurve([...RUMPF_H.slice(1, -1), ...spiegel(RUMPF_H.slice(1, -1)).reverse()], true, 4);
// Rippen: [Wirbelhöhe, seitlicher Punkt, Knorpel-Knochen-Grenze, Ansatz am Brustbein (bzw. Rippenbogen)] – rechte Körperseite = −x
/* Knorpel-Knochen-Grenzen liegen von oben nach unten weiter außen (Rippe 2 ≈ 4,5 cm, Rippe 7 ≈ 10 cm neben der Mitte); die Knorpel 5–7 steigen zum Brustbein an */
const RIPPEN = [[-3.0, 6.4, -1.4, 3.6, 1.0, 2.2, 1.2], [-.8, 10.0, 1.4, 4.6, 4.8, 1.6, 5.0], [1.4, 12.0, 3.8, 5.6, 7.6, 1.6, 7.4], [3.6, 13.3, 6.3, 6.6, 10.2, 1.7, 9.8], [5.8, 14.1, 8.9, 7.6, 12.8, 1.8, 12.0],
  [8.0, 14.6, 11.5, 8.8, 15.4, 1.7, 14.2], [10.2, 14.9, 14.1, 10.0, 18.6, 1.4, 15.6], [12.4, 15.0, 16.7, 11.8, 21.4, 9.0, 18.4], [14.6, 14.9, 19.2, 12.9, 23.6, 11.2, 21.2], [16.8, 14.6, 21.6, 13.6, 25.4, 12.6, 23.4],
  [19.0, 14.3, 23.6, 14.6, 26.6, null, null], [21.2, 11.4, 24.4, 12.2, 25.4, null, null]];
const BRUSTBEIN_H = [[0, .5], [.5, .35], [1.2, -.05], [2.6, .25], [2.3, 2.0], [1.65, 4.2], [1.5, 5.0], [1.55, 7], [1.7, 10], [1.8, 12.5], [1.6, 14.6], [1.2, 15.7], [.75, 16.0], [.6, 17.4], [.2, 18.4]];
const BRUSTBEIN = kurve([...BRUSTBEIN_H, ...spiegel(BRUSTBEIN_H).reverse().slice(1, -1)], true, 3);
const SCHLUESSEL = kurve([[1.7, -.3], [4, -.9], [7, -.7], [10, -1.1], [13, -1.9], [15.6, -2.5], [17.2, -2.3]], false, 4);
const SCHILD_H = [[0, -12.3], [.55, -12.95], [2.5, -13.25], [2.55, -11.8], [2.3, -10.0], [1.8, -9.0], [.9, -8.75], [0, -8.7]];
const SCHILDKNORPEL = kurve([...SCHILD_H, ...spiegel(SCHILD_H).reverse().slice(1, -1)], true, 3);
// Bronchialbaum: Hauptäste als Linienzüge, Segmentäste werden dreimal gegabelt (feste Zufallsfolge, nur innerhalb der Lunge)
const BRONCHIEN = (() => {
  const haupt = [{ P: [[-.3, 3.9], [-1.1, 5.4], [-1.9, 6.6]], w: 1.45 }, { P: [[-1.55, 6.1], [-2.8, 5.85], [-3.6, 5.45]], w: 1.0 }, { P: [[-1.9, 6.6], [-2.3, 7.8], [-2.6, 8.9]], w: 1.15 },
    { P: [[-2.6, 8.9], [-3.9, 10.4]], w: .8 }, { P: [[-2.6, 8.9], [-3.4, 11.0]], w: 1.0 },
    { P: [[.3, 3.9], [1.5, 5.3], [2.6, 6.35], [3.5, 7.3]], w: 1.3 }, { P: [[3.5, 7.3], [4.4, 6.6]], w: .95 }, { P: [[4.3, 7.4], [5.6, 10.0]], w: .6 }, { P: [[3.5, 7.3], [4.3, 9.8]], w: .95 }];
  const seg = [[[-3.6, 5.45], [-4.8, 1.2], .7], [[-3.6, 5.45], [-7.4, 3.2], .7], [[-3.6, 5.45], [-7.0, 6.9], .7], [[-3.9, 10.4], [-7.2, 11.6], .55], [[-3.9, 10.4], [-4.2, 12.6], .55],
    [[-3.4, 11.0], [-6.5, 9.9], .6], [[-3.4, 11.0], [-3.3, 13.1], .5], [[-3.4, 11.0], [-7.0, 12.6], .6], [[-3.4, 11.0], [-11.2, 15.0], .6], [[-3.4, 11.0], [-9.6, 13.6], .55],
    [[4.4, 6.6], [5.2, 1.0], .7], [[4.4, 6.6], [8.6, 4.8], .65], [[5.6, 10.0], [8.4, 11.6], .5], [[5.6, 10.0], [6.8, 13.4], .5],
    [[4.3, 9.8], [7.2, 8.7], .55], [[4.3, 9.8], [7.2, 13.4], .55], [[4.3, 9.8], [11.0, 14.8], .6], [[4.3, 9.8], [9.4, 13.9], .55]];
  const zf = L.zufall(77), aeste = [];
  const gabel = (a, b, w, tiefe, lunge) => { aeste.push({ a, b, w, tiefe }); if (tiefe >= 3) return;
    const r = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const s of [-1, 1]) { const w2 = r + s * (.42 + zf() * .22); for (const f of [.6 + zf() * .1, .38]) { const e = [b[0] + Math.cos(w2) * l * f, b[1] + Math.sin(w2) * l * f]; if (innen(lunge, e[0], e[1])) { gabel(b, e, w * .66, tiefe + 1, lunge); break; } } } };
  seg.forEach(([a, b, w]) => gabel(a, b, w, 0, a[0] < 0 ? LUNGE_R : LUNGE_L));
  return { haupt, aeste }; })();
const INFO = {
  kehlkopf: ['Kehlkopf', 'Knorpelgerüst am Eingang der Luftröhre. Beim Schlucken verschließt der Kehldeckel die Luftröhre, damit keine Nahrung hineingerät. Die Stimmbänder im Kehlkopf erzeugen die Stimme. Der Schildknorpel ist als „Adamsapfel“ tastbar.'],
  luftroehre: ['Luftröhre', 'Etwa 10–12 cm lang und rund 2 cm weit. 16–20 hufeisenförmige Knorpelspangen halten sie offen. Innen trägt die Schleimhaut Flimmerhärchen: Sie befördern Staub und Krankheitserreger mit dem Schleim zum Rachen.'],
  bronchien: ['Bronchien', 'In Höhe der 2. Rippe teilt sich die Luftröhre in zwei Hauptbronchien. Der rechte ist kürzer, weiter und steiler. Sie verzweigen sich wie ein Baum – mehr als 20-mal – bis zu den feinsten Ästen (Bronchiolen). An deren Enden sitzen die Lungenbläschen.'],
  'r-ol': ['Rechter Lungenflügel: Oberlappen', 'Der rechte Lungenflügel hat drei Lappen (Ober-, Mittel- und Unterlappen) und ist etwas größer als der linke. Die Lungenspitze reicht 2–3 cm über das Schlüsselbein.'],
  'r-ml': ['Rechter Lungenflügel: Mittellappen', 'Nur die rechte Lunge hat einen Mittellappen. Er liegt vorn zwischen dem waagerechten und dem schrägen Lappenspalt.'],
  'r-ul': ['Rechter Lungenflügel: Unterlappen', 'Der Unterlappen liegt vor allem hinten und unten auf dem Zwerchfell. Von vorn sieht man nur einen kleinen Teil.'],
  'l-ol': ['Linker Lungenflügel: Oberlappen', 'Der linke Lungenflügel hat nur zwei Lappen, weil das Herz Platz braucht. Am Oberlappen liegt die Herzbucht, darunter das „Zünglein“.'],
  'l-ul': ['Linker Lungenflügel: Unterlappen', 'Er liegt hinten und unten auf der linken Zwerchfellkuppel. Ober- und Unterlappen trennt ein schräger Spalt.'],
  herzbucht: ['Herzbucht', 'Einbuchtung am Vorderrand des linken Lungenflügels. Hier liegt das Herz der Brustwand an.'],
  herz: ['Herz', 'Liegt zwischen den Lungenflügeln, zu zwei Dritteln links der Mitte, und ruht auf dem Zwerchfell. Mehr dazu im Versuch „Herz, Kreislauf und Puls“.'],
  zwerchfell: ['Zwerchfell', 'Kuppelförmiger Muskel zwischen Brust- und Bauchraum. Zieht er sich zusammen, flacht er ab und dehnt die Lunge nach unten: Bauchatmung. Die rechte Kuppel steht etwas höher, weil darunter die Leber liegt.'],
  rippen: ['Rippen und Brustkorb', '12 Rippenpaare bilden mit Brustbein und Brustwirbeln den Brustkorb. Die Paare 1–7 sind über Knorpel mit dem Brustbein verbunden, 8–10 mit dem Rippenbogen, 11 und 12 enden frei. Zwischenrippenmuskeln heben die Rippen beim Einatmen: Brustatmung.'],
  brustbein: ['Brustbein', 'Flacher Knochen vorn in der Mitte des Brustkorbs. An ihm setzen die Rippenknorpel an. Beim Einatmen hebt es sich und rückt etwas nach vorn.'],
  schluesselbein: ['Schlüsselbein', 'Verbindet Brustbein und Schulter. Die Lungenspitzen reichen etwas darüber hinaus.'],
  leber: ['Leber', 'Liegt im Bauchraum unter der rechten Zwerchfellkuppel und drückt sie etwas nach oben.'],
  lunge: ['Lunge', 'Die Lunge ist vom Lungenfell überzogen, die Brustwand innen vom Rippenfell. Im schmalen Spalt dazwischen ist etwas Flüssigkeit: Die Lunge haftet an der Brustwand und muss jeder Bewegung von Rippen und Zwerchfell folgen.'] };
const START_INFO = ['Atemwege', 'Tippe auf ein Organ oder eine Beschriftung.\nWeg der Luft: Nase oder Mund → Rachen → Kehlkopf → Luftröhre → Bronchien → Bronchiolen → Lungenbläschen.'];

// ===================== Längsschnitt von der Seite (cm, vorn = +x) =====================
const WS = [[-8.6, -16], [-9.6, -11], [-11.0, -6], [-12.4, -2], [-13.4, 3], [-13.9, 8], [-13.8, 13], [-13.2, 18], [-12.4, 22], [-11.4, 27], [-10.9, 32], [-11.6, 38]];
const wsX = y => lin(WS.map(([x, y]) => [y, x]), y);
const sternVorn = y => .1375 * y;
const RIPPE_S = { st: [1.2, 5.0, 7.4, 9.8, 12.0, 14.2, 15.6], cc: [.6, 4.6, 7.8, 10.8, 13.6, 16.6, 19.4] };
// Zwerchfell im Längsschnitt: vorn am Schwertfortsatz/Rippenbogen, Kuppel, hinten tiefe Bucht, Zwerchfellschenkel zur Lendenwirbelsäule
const ZW_S = [[1.6, 18.4], [-.4, 16.8], [-2.6, 15.3], [-5.2, 14.3], [-7.6, 14.2], [-10.0, 15.2], [-12.2, 17.4], [-13.8, 20.4], [-14.6, 23.2], [-14.0, 25.4], [-12.6, 26.8]];
const KOERPER_S = { vorn: [[-1.6, -17], [-1.3, -14.6], [-1.0, -12.4], [-1.9, -9.4], [-2.4, -7.5], [-1.4, -3.2], [.6, -.6], [1.6, 1], [2.7, 5], [3.6, 9.5], [4.0, 13], [4.0, 16.5], [3.7, 19.5], [3.9, 23], [4.6, 27], [5.3, 31], [5.4, 35], [4.8, 40]],
  hinten: [[-18.6, 40], [-17.6, 35], [-17.0, 31], [-17.2, 27], [-17.9, 22], [-18.9, 16], [-19.4, 10], [-19.2, 5], [-18.2, 1], [-16.4, -3.2], [-14.2, -7], [-12.6, -11], [-11.9, -17]] };

L.versuch({ id: 'atmung', fach: 'biologie', bereich: 'Mensch', icon: '🫁', titel: 'Atmung: Lunge und Gasaustausch', jg: '5–8',
  stichworte: 'Atmung Lunge Lungenflügel Lungenlappen Luftröhre Kehlkopf Bronchien Bronchiolen Lungenbläschen Alveolen Zwerchfell Rippen Brustkorb Bauchatmung Brustatmung Glockenmodell Lungenmodell Gasaustausch Sauerstoff Kohlenstoffdioxid Diffusion Kapillaren Einatemluft Ausatemluft Kalkwasser Atemfrequenz Atemzugvolumen Rauchen Teer Flimmerhärchen Raucherlunge',
  kurz: 'Atemwege im Brustkorb mit Kehlkopf, Luftröhre, Bronchien und Lungenlappen, Bauch- und Brustatmung, Glockenmodell zum Ziehen, Gasaustausch in den Lungenbläschen, Ein- und Ausatemluft mit Kalkwasserprobe, Atemfrequenz bei Belastung und die Folgen des Rauchens.',
  start(v) {
    const C = v.canvas(); let c = C.ctx; /* c wird für den Bildspeicher der ruhenden Ansicht kurz auf eine Nebenfläche umgelenkt */
    let aBild = null, aKey = '';
    let ansicht = 'atemwege', zeit = 0, phase = 0, laeuft = true, rippenZeigen = true, atmenV = false, gewaehlt = null, labelBoxen = [], besucht = new Set(['atemwege']);
    let modus = 'bauch', tiefe = 'ruhig', gesehen = new Set();
    let mem = 0, ziehen = false, auto = false, leck = false, vBall = .06, vAlt = .06, maxBall = 0, leckGetestet = false, fluss = 0;
    let trueb = { a: 0, b: 0 }, blasen = { a: 0, b: 0 }, getestet = new Set();
    let belastung = 'ruhe', fJetzt = 16, vtJetzt = .5, atemF = 0, kurveDaten = [], zaehl = null, gezaehlt = null, belGesehen = new Set();
    let jahre = 20, gasZeit = 0;
    const tr = { ox: 0, oy: 0, u: 1 }; /* aktuelle Abbildung Bühne → Zeichenfläche (für Tippen) */
    const atemKurve = p => p < .4 ? ss(0, .4, p) : 1 - ss(.4, 1, p); /* Einatmen kürzer als Ausatmen (≈ 1 : 1,5) */
    const periode = () => tiefe === 'tief' ? 6.5 : 4;
    const kText = () => Math.max(1, .92 / tr.u);

    // ---------- gemeinsame Zeichenhilfen ----------
    // Röhre (Atemweg) mit Rand, Füllung und Glanz; P in Pixeln
    const roehre = (P, b, fuell, rand, glanz = .35) => { c.lineCap = 'round'; c.lineJoin = 'round'; pfad(c, P); c.strokeStyle = rand; c.lineWidth = b + 2; c.stroke(); pfad(c, P); c.strokeStyle = fuell; c.lineWidth = b; c.stroke();
      if (glanz) { c.save(); c.translate(-b * .16, -b * .16); pfad(c, P); c.strokeStyle = `rgba(255,255,255,${glanz})`; c.lineWidth = Math.max(1, b * .26); c.stroke(); c.restore(); } };
    const knochenStrang = (P, b, alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.lineCap = 'round'; c.lineJoin = 'round';
      pfad(c, P); c.strokeStyle = 'rgba(92,72,46,.85)'; c.lineWidth = b + 2.2; c.stroke(); pfad(c, P); c.strokeStyle = '#e6d8bc'; c.lineWidth = b; c.stroke();
      c.translate(-b * .14, -b * .2); pfad(c, P); c.strokeStyle = 'rgba(255,250,236,.75)'; c.lineWidth = b * .32; c.stroke(); c.restore(); };
    const knorpelStrang = (P, b, alpha = 1) => { c.save(); c.globalAlpha *= alpha; c.lineCap = 'round'; c.lineJoin = 'round';
      pfad(c, P); c.strokeStyle = 'rgba(70,96,110,.7)'; c.lineWidth = b + 1.8; c.stroke(); pfad(c, P); c.strokeStyle = '#cbdbe1'; c.lineWidth = b; c.stroke();
      c.translate(-b * .12, -b * .18); pfad(c, P); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = b * .3; c.stroke(); c.restore(); };
    const lungenGewebe = (P, bx, opt = {}) => { /* P in Pixeln; bx = [x0, y0, x1, y1] Ausdehnung; opt.teer 0…1 (Raucher) */
      const [x0, y0, x1, y1] = bx, w = x1 - x0, hh = y1 - y0, teer = opt.teer || 0;
      c.save(); pfad(c, P, true);
      const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, M.mischen('#f6c3c4', '#9a9a9a', teer * .45)); g.addColorStop(.5, M.mischen('#e9a0a6', '#7c7576', teer * .5)); g.addColorStop(1, M.mischen('#c97582', '#55504f', teer * .55));
      c.fillStyle = g; c.globalAlpha = opt.alpha || 1; c.fill(); c.globalAlpha = 1; c.clip();
      const rg = c.createRadialGradient(x0 + w * .32, y0 + hh * .25, 2, x0 + w * .32, y0 + hh * .25, Math.max(w, hh) * .7); rg.addColorStop(0, 'rgba(255,240,240,.42)'); rg.addColorStop(.5, 'rgba(255,230,230,.08)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(x0, y0, w, hh);
      /* Läppchen: feines unregelmäßiges Netz, dazu Sprenkel */
      const zf = L.zufall(opt.saat || 3), d = Math.max(6, w / 14); c.strokeStyle = 'rgba(120,40,60,.12)'; c.lineWidth = 1; c.beginPath();
      for (let y = y0; y < y1; y += d) for (let x = x0 + ((y / d) % 2) * d / 2; x < x1; x += d) { const a = x + (zf() - .5) * d * .5, b = y + (zf() - .5) * d * .5; c.moveTo(a, b); c.lineTo(a + d * (.6 + zf() * .3), b + (zf() - .5) * d * .4); c.moveTo(a, b); c.lineTo(a + (zf() - .5) * d * .4, b + d * (.6 + zf() * .3)); }
      c.stroke();
      for (let i = 0; i < w * hh / 160; i++) { c.fillStyle = zf() < .5 ? 'rgba(255,235,235,.22)' : 'rgba(150,60,80,.12)'; c.beginPath(); c.arc(x0 + zf() * w, y0 + zf() * hh, .8 + zf() * 1.6, 0, 7); c.fill(); }
      if (teer > 0) { const zt = L.zufall(91); for (let i = 0; i < w * hh / 55 * teer; i++) { const x = x0 + zt() * w, y = y0 + Math.pow(zt(), 1.6) * hh, r = (.8 + zt() * 2.6) * (.7 + teer * .6); /* oben dichter (Oberlappen) */
        c.fillStyle = `rgba(${20 + zt() * 25},${18 + zt() * 20},${18 + zt() * 18},${(.25 + zt() * .5) * Math.min(1, teer * 1.4)})`; c.beginPath(); c.ellipse(x, y, r * (1 + zt()), r, zt() * 3, 0, 7); c.fill(); } }
      /* Randabdunkelung: wirkt gewölbt */
      for (const [b, a] of [[w * .09, .1], [w * .045, .1], [w * .018, .14]]) { pfad(c, P, true); c.strokeStyle = `rgba(110,30,50,${a})`; c.lineWidth = b; c.stroke(); }
      c.restore(); pfad(c, P, true); c.strokeStyle = M.mischen('#8f4458', '#2b2b2b', teer * .4); c.lineWidth = 1.4; c.stroke();
      /* Lungenfell: feiner Glanz am oberen Rand */
      c.save(); pfad(c, P, true); c.clip(); c.translate(1.6, 2.2); pfad(c, P, true); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.stroke(); c.restore(); };
    const ausdehnung = P => { let a = 1e9, b = 1e9, cc = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); cc = Math.max(cc, x); d = Math.max(d, y); } return [a, b, cc, d]; };
    const pfeil = (x1, y1, x2, y2, farbe, b = 3, sp = 12) => L.pfeil(c, x1, y1, x2, y2, farbe, b, sp);
    const haut = (dk, a = 1) => dk ? [`rgba(214,178,156,${.30 * a})`, `rgba(170,130,110,${.22 * a})`] : [`rgba(243,214,194,${a})`, `rgba(226,186,160,${a})`];

    // ===================== Ansicht 1: Atemwege von vorn =====================
    function atemwegeZeichnen(W, H) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' });
      const u = tr.u, kt = kText(), s = 14.5 * u, ox = tr.ox + 445 * u, oy = tr.oy + 16.5 * 14.5 * u, dk = L.dunkel();
      const a = atmenV ? atemKurve(phase) : 0, dz = (tiefe === 'tief' ? 3.6 : 1.5) * a, ex = (tiefe === 'tief' ? .05 : .025) * a, hub = (tiefe === 'tief' ? 1.2 : .45) * a;
      const D = ([x, y]) => [x * (1 + ex * ss(-2, 14, y)), y + dz * ss(1, 15, y) * (.4 + .6 * Math.max(0, 1 - (x / 15) ** 2))];
      const F = p => { const [x, y] = D(p); return [ox + x * s, oy + y * s]; }, FP = P => P.map(F), FR = p => [ox + p[0] * s * (1 + ex), oy + p[1] * s], X = x => ox + x * s, Y = y => oy + y * s;
      // Rumpf
      const R = RUMPF.map(([x, y]) => [ox + x * s * (1 + ex * ss(4, 12, y) * (1 - ss(24, 34, y))), oy + y * s]); const hf = haut(dk), bxR = ausdehnung(R);
      pfad(c, R, true); const hg = c.createLinearGradient(bxR[0], 0, bxR[2], 0); hg.addColorStop(0, hf[1]); hg.addColorStop(.3, hf[0]); hg.addColorStop(.7, hf[0]); hg.addColorStop(1, hf[1]); c.fillStyle = hg; c.fill();
      c.save(); pfad(c, R, true); c.clip(); for (const [b, al] of [[s * 1.6, .06], [s * .7, .07], [s * .25, .1]]) { pfad(c, R, true); c.strokeStyle = dk ? `rgba(230,200,180,${al})` : `rgba(150,90,60,${al})`; c.lineWidth = b; c.stroke(); } c.restore();
      pfad(c, R, true); c.strokeStyle = dk ? 'rgba(226,200,184,.5)' : 'rgba(140,90,66,.65)'; c.lineWidth = 1.4; c.stroke();
      // Wirbelsäule und hintere Rippenbögen (hinter allem, schwach)
      if (rippenZeigen) { c.save(); c.globalAlpha = .26; for (let y = -16; y < 24; y += 2.2) { const b = y < -3 ? 1.5 : y < 21 ? 1.9 : 2.3; L.rr(c, X(-b), Y(y), 2 * b * s, 1.75 * s, .4 * s); c.fillStyle = '#d9cdb5'; c.fill(); c.strokeStyle = 'rgba(90,70,45,.7)'; c.lineWidth = 1; c.stroke(); }
        for (const sg of [-1, 1]) for (const r of RIPPEN) { const [hy, xl, yl] = r; knochenStrang(kurve([[sg * 2.2, hy], [sg * xl * .62, hy + (yl - hy) * .12], [sg * xl, yl]], false, 6).map(FR), 1.0 * s, 1); } c.restore(); }
      // Bauchorgane, Zwerchfell
      c.save(); c.globalAlpha = dk ? .5 : .55; pfad(c, FP(MAGEN), true); let g = c.createLinearGradient(X(1), Y(15), X(13), Y(30)); g.addColorStop(0, '#e7b9a4'); g.addColorStop(1, '#b77c6c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(110,60,45,.6)'; c.lineWidth = 1; c.stroke();
      pfad(c, FP(LEBER), true); g = c.createLinearGradient(X(-14), Y(14), X(8), Y(26)); g.addColorStop(0, '#a5513d'); g.addColorStop(.6, '#86372b'); g.addColorStop(1, '#6a2a22'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(60,18,14,.7)'; c.stroke();
      c.fillStyle = 'rgba(255,220,200,.18)'; c.beginPath(); c.ellipse(X(-8), Y(17), 3.4 * s, 1.1 * s, -.25, 0, 7); c.fill(); c.restore();
      zwerchfellVorn(F, s);
      // Herz und große Gefäße (zur Orientierung, gedämpft)
      herzVorn(F, s, dk);
      // Lungen
      const LR = FP(LUNGE_R), LL = FP(LUNGE_L);
      lungenGewebe(LR, ausdehnung(LR), { saat: 3, alpha: .94 }); lungenGewebe(LL, ausdehnung(LL), { saat: 5, alpha: .94 });
      for (const [k, P] of Object.entries(SPALT)) { const Q = P.map(F); c.save(); pfad(c, k[0] === 'r' ? LR : LL, true); c.clip(); c.lineCap = 'round'; pfad(c, Q); c.strokeStyle = 'rgba(100,24,44,.8)'; c.lineWidth = 2.8; c.stroke(); c.translate(1.2, 1.6); pfad(c, Q); c.strokeStyle = 'rgba(255,235,235,.5)'; c.lineWidth = 1.1; c.stroke(); c.restore(); }
      if (gewaehlt && LAPPEN[gewaehlt]) { const l = LAPPEN[gewaehlt]; c.save(); pfad(c, l.lunge === 'R' ? LR : LL, true); c.clip(); pfad(c, FP(l.bereich), true); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.strokeStyle = M.fach(); c.lineWidth = 4; c.stroke(); c.restore(); }
      if (gewaehlt === 'herzbucht') { c.save(); c.setLineDash([6, 4]); pfad(c, FP(kurve([[1.85, 9.3], [2.8, 10.0], [4.0, 10.6], [5.0, 11.5], [5.6, 12.6], [5.5, 13.8], [5.1, 14.8]], false, 5))); c.strokeStyle = M.fach(); c.lineWidth = 3.5; c.stroke(); c.restore(); }
      // Atemwege: Kehlkopf, Luftröhre, Bronchien (der Bronchialbaum scheint durch das Lungengewebe)
      atemwegeVorn(F, s, X, Y);
      // Brustkorb vorn: Rippen mit Knorpel, Brustbein, Schlüsselbeine
      if (rippenZeigen) { c.save(); c.globalAlpha = gewaehlt === 'rippen' || gewaehlt === 'brustbein' || gewaehlt === 'schluesselbein' ? .9 : .5;
        const RP = (p, n) => [ox + p[0] * s * (1 + ex), oy + (p[1] - hub * (.3 + .07 * n) * ss(-4, 4, p[1])) * s];
        for (const sg of [-1, 1]) RIPPEN.forEach((r, i) => { const [hy, xl, yl, xc, yc, xs, ys] = r, n = i + 1;
          const bog = kurve([[sg * xl, yl], [sg * (xl - (xl - xc) * .18), yl + (yc - yl) * .42], [sg * (xc + (xl - xc) * .4), yc - (yc - yl) * .2], [sg * xc, yc]], false, 6).map(p => RP(p, n));
          knochenStrang(bog, (n > 10 ? .9 : 1.2) * s, 1);
          if (xs != null) { const kn = n <= 7 ? kurve([[sg * xc, yc], [sg * (xs + (xc - xs) * .5), ys + (yc - ys) * (n > 5 ? .62 : .5)], [sg * xs, ys]], false, 6) : kurve([[sg * xc, yc], [sg * (xc + xs) / 2, (yc + ys) / 2 + .15], [sg * xs, ys]], false, 5);
            knorpelStrang(kn.map(p => RP(p, n)), (n <= 7 ? 1.0 : .8) * s, 1); } });
        const BB = BRUSTBEIN.map(([x, y]) => [X(x), Y(y - hub * .55)]); pfad(c, BB, true); g = c.createLinearGradient(X(-2), 0, X(2), 0); g.addColorStop(0, '#cdbd9c'); g.addColorStop(.35, '#efe4cc'); g.addColorStop(1, '#bfae8c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(92,72,46,.85)'; c.lineWidth = 1.2; c.stroke();
        c.strokeStyle = 'rgba(92,72,46,.5)'; c.beginPath(); c.moveTo(X(-1.45), Y(5 - hub * .55)); c.lineTo(X(1.45), Y(5 - hub * .55)); c.moveTo(X(-1.2), Y(15.7 - hub * .55)); c.lineTo(X(1.2), Y(15.7 - hub * .55)); c.stroke();
        for (const sg of [-1, 1]) knochenStrang(SCHLUESSEL.map(([x, y], i) => [X(sg * x), Y(y)]), 1.15 * s, 1);
        c.restore(); }
      // Beschriftungen
      const L1 = [['kehlkopf', 'Kehlkopf', -2.2, -11.4, 'links'], ['luftroehre', 'Luftröhre', -.9, -4.5, 'links'], ['r-ol', 'Oberlappen', -8.5, 3.5, 'links'], ['r-ml', 'Mittellappen', -6.5, 11.8, 'links'], ['r-ul', 'Unterlappen', -13.2, 13.8, 'links'],
        ['zwerchfell', 'Zwerchfell', -11.2, 16.4, 'links'], ['leber', 'Leber', -8.5, 21.0, 'links'],
        ['bronchien', 'Bronchien', 2.4, 6.0, 'rechts'], ['l-ol', 'Oberlappen', 8.6, 3.2, 'rechts'], ['herzbucht', 'Herzbucht', 4.6, 11.0, 'rechts'], ['herz', 'Herz', 3.6, 13.4, 'rechts'], ['l-ul', 'Unterlappen', 12.8, 14.0, 'rechts']];
      if (rippenZeigen) L1.push(['rippen', 'Rippe', -12.9, 6.6, 'links'], ['schluesselbein', 'Schlüsselbein', 9.5, -1.15, 'rechts'], ['brustbein', 'Brustbein', 1.1, 9.0 - hub * .55, 'rechts']);
      const liste = L1.map(([key, text, x, y, seite]) => { const [px, py] = F([x, y]); return { key, text, x: px, y: py, seite, aktiv: gewaehlt === key }; });
      M.beschriftungen(c, liste, { links: X(-24.4), rechts: X(24.4), oben: Y(-15), unten: H - 20, leicht: true, k: kt, abstand: 26 });
      labelBoxen = liste.map(e => ({ key: e.key, box: e.box }));
      labelBoxen.push({ key: 'lunge', box: M.schild(c, 'rechter Lungenflügel: 3 Lappen', X(-8.5), Y(-5.6), { al: 'center', k: kt, aktiv: gewaehlt === 'lunge' }) }, { key: 'lunge', box: M.schild(c, 'linker Lungenflügel: 2 Lappen', X(8.6), Y(-5.6), { al: 'center', k: kt, aktiv: gewaehlt === 'lunge' }) });
      M.status(c, 'Ansicht von vorn' + (atmenV ? (a > .02 && phase < .4 ? ' · Einatmen' : ' · Ausatmen') : ''), 'Die rechte Körperseite liegt im Bild links.', { k: kt });
      // Infokarte
      const [t, txt] = gewaehlt ? INFO[gewaehlt] : START_INFO; const kx = tr.ox + 982 * u, kw = W - kx - 14 * u;
      M.karte(c, kx, tr.oy + 70 * u, Math.max(200, kw), null, { titel: t, text: txt, k: kt, aktiv: !!gewaehlt });
    }
    function zwerchfellVorn(F, s) { /* Muskelplatte: Kuppeln, seitlich an den unteren Rippen angewachsen; Mitte = Sehnenplatte */
      const oben = ZW.map(([x, y]) => [x, y]), unten = ZW.slice().reverse().map(([x, y]) => [x * .985, y + .55 + .25 * ss(10, 15, Math.abs(x))]);
      const P = [...oben, [14.95, 25.6], [14.4, 25.8], ...unten, [-14.4, 25.8], [-14.95, 25.6]].map(F);
      const g = c.createLinearGradient(0, F([0, 13])[1], 0, F([0, 26])[1]); g.addColorStop(0, '#c4584d'); g.addColorStop(.5, '#a43d36'); g.addColorStop(1, '#7c2a27'); pfad(c, P, true); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(70,18,16,.75)'; c.lineWidth = 1.2; c.stroke();
      c.save(); pfad(c, P, true); c.clip(); c.strokeStyle = 'rgba(255,210,200,.22)'; c.lineWidth = 1; for (let x = -14; x <= 14; x += .9) { const a = F([x * .35, zwY(x * .35)]), b = F([x, zwY(x) + 3]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      const sp = kurve([[-5.5, 14.95], [-2.6, 15.7], [0, 16.2], [2.6, 16.3], [5.6, 16.0]], false, 5).map(F); pfad(c, sp); c.strokeStyle = 'rgba(236,232,222,.85)'; c.lineWidth = .62 * s; c.lineCap = 'round'; c.stroke(); /* Sehnenplatte */
      c.restore(); }
    function herzVorn(F, s, dk) {
      c.save(); c.globalAlpha = .9;
      const rohr = (P, b, f) => roehre(P.map(F), b * s, f, 'rgba(40,10,15,.55)', .25);
      rohr(kurve([[-2.5, -1.6], [-2.5, 1.5], [-2.45, 4.6]], false, 4), 1.9, '#4057a8'); /* obere Hohlvene */
      rohr(kurve([[.7, .3], [-1.2, -1.4], [-2.2, -3.2], [-2.6, -10], [-2.9, -18]], false, 4), 1.0, '#c0392f'); rohr(kurve([[-2.0, -2.8], [-5.0, -2.5], [-8.6, -1.5]], false, 4), .9, '#c0392f');
      rohr(kurve([[1.9, -.2], [2.2, -3.2], [2.6, -10], [2.9, -18]], false, 4), .85, '#c0392f'); rohr(kurve([[3.0, 0], [4.6, -1.8], [8.6, -1.5]], false, 4), .9, '#c0392f');
      rohr(kurve([[.9, 4.6], [.35, 1.8], [.9, .2], [2.3, -.3], [3.5, .4], [3.95, 2.0], [3.7, 4.0]], false, 5), 2.6, '#c8392f'); /* Aorta mit Bogen */
      rohr(kurve([[2.0, 5.6], [2.55, 3.9], [3.0, 3.0]], false, 4), 2.3, '#3d55b0'); /* Lungenarterienstamm (sauerstoffarmes Blut) */
      const P = HERZ.map(F), bx = ausdehnung(P); pfad(c, P, true); const g = c.createRadialGradient(bx[0] + (bx[2] - bx[0]) * .35, bx[1] + (bx[3] - bx[1]) * .3, 4, bx[0] + (bx[2] - bx[0]) * .5, bx[1] + (bx[3] - bx[1]) * .5, (bx[2] - bx[0]) * .7);
      g.addColorStop(0, '#d0675c'); g.addColorStop(.6, '#a63f38'); g.addColorStop(1, '#6e2522'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(60,14,14,.8)'; c.lineWidth = 1.2; c.stroke();
      c.save(); pfad(c, P, true); c.clip(); const fu = kurve([[3.2, 5.4], [3.9, 8.2], [5.0, 11.2], [6.6, 14.4]], false, 5).map(F); pfad(c, fu); c.strokeStyle = 'rgba(240,210,140,.55)'; c.lineWidth = .55 * s; c.stroke(); pfad(c, fu); c.strokeStyle = 'rgba(190,40,35,.8)'; c.lineWidth = .16 * s; c.stroke(); c.restore(); /* vordere Kranzfurche mit Herzkranzgefäß */
      c.restore(); }
    function atemwegeVorn(F, s, X, Y) {
      const hell = '#e8edf0', rand = 'rgba(58,72,82,.85)';
      // Zungenbein, Schildknorpel, Ringknorpel
      knochenStrang(kurve([[-2.9, -15.5], [-1.4, -14.75], [0, -14.65], [1.4, -14.75], [2.9, -15.5]], false, 4).map(F), .55 * s, .95);
      c.save(); c.globalAlpha = .55; c.fillStyle = '#d9c9c0'; pfad(c, [F([-2.5, -14.4]), F([2.5, -14.4]), F([2.5, -13.2]), F([-2.5, -13.2])], true); c.fill(); c.restore();
      const SK = SCHILDKNORPEL.map(F), bk = ausdehnung(SK); pfad(c, SK, true); let g = c.createLinearGradient(bk[0], 0, bk[2], 0); g.addColorStop(0, '#9fb2bb'); g.addColorStop(.38, '#e9f0f2'); g.addColorStop(.55, '#dce6ea'); g.addColorStop(1, '#93a7b1'); c.fillStyle = g; c.fill(); c.strokeStyle = rand; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(70,90,100,.45)'; c.beginPath(); const p1 = F([0, -12.3]), p2 = F([0, -8.8]); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
      if (gewaehlt === 'kehlkopf') { pfad(c, SK, true); c.strokeStyle = M.fach(); c.lineWidth = 3; c.stroke(); }
      c.fillStyle = 'rgba(214,170,160,.9)'; pfad(c, [F([-1.0, -8.75]), F([1.0, -8.75]), F([1.1, -8.4]), F([-1.1, -8.4])], true); c.fill();
      knorpelStrang([F([-1.3, -7.95]), F([1.3, -7.95])], .85 * s, 1);
      // Luftröhre: häutige Zwischenräume, darüber die Knorpelspangen (Zylinder-Schattierung)
      const t0 = F([0, -7.5]), t1 = F([0, 4.1]), bw = 1.9 * s;
      g = c.createLinearGradient(t0[0] - bw / 2, 0, t0[0] + bw / 2, 0); g.addColorStop(0, '#a87a77'); g.addColorStop(.4, '#e3b8b2'); g.addColorStop(1, '#9c6d6a'); c.fillStyle = g; c.fillRect(t0[0] - bw / 2, t0[1], bw, t1[1] - t0[1]);
      c.strokeStyle = rand; c.lineWidth = 1.1; c.strokeRect(t0[0] - bw / 2, t0[1], bw, t1[1] - t0[1]);
      const rg = c.createLinearGradient(t0[0] - bw / 2, 0, t0[0] + bw / 2, 0); rg.addColorStop(0, '#9fb2bb'); rg.addColorStop(.35, '#f2f6f7'); rg.addColorStop(.6, '#dde7ea'); rg.addColorStop(1, '#8fa4ae');
      for (let y = -7.2; y < 3.8; y += .62) { const a = F([0, y]), b = F([0, y + .4]); c.fillStyle = rg; L.rr(c, a[0] - bw / 2 - .5, a[1], bw + 1, b[1] - a[1], Math.min(3, (b[1] - a[1]) / 2)); c.fill(); c.strokeStyle = 'rgba(58,72,82,.45)'; c.lineWidth = .8; c.stroke(); }
      if (gewaehlt === 'luftroehre') { c.strokeStyle = M.fach(); c.lineWidth = 3; c.strokeRect(t0[0] - bw / 2 - 3, t0[1] - 3, bw + 6, t1[1] - t0[1] + 6); }
      // Bronchialbaum: feine Äste zuerst, dann Hauptbronchien mit Knorpelringen
      const akt = gewaehlt === 'bronchien';
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (const pass of [0, 1]) for (const e of BRONCHIEN.aeste) { const a = F(e.a), b = F(e.b), w = Math.max(1, e.w * s * .82); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
        if (pass === 0) { c.strokeStyle = 'rgba(96,52,62,.4)'; c.lineWidth = w + 1.4; } else { c.strokeStyle = akt ? M.mischen(hell, M.fach(), .35) : `rgba(246,232,232,${e.tiefe > 1 ? .62 : .8})`; c.lineWidth = w; } c.stroke(); }
      for (const hb of BRONCHIEN.haupt) { const P = kurve(hb.P, false, 5).map(F); roehre(P, hb.w * s, akt ? M.mischen(hell, M.fach(), .3) : hell, rand, .4);
        if (hb.w >= 1.1) { const n = Math.floor(P.length / 3); for (let i = 1; i < P.length - 1; i += 2) { const [x1, y1] = P[i - 1], [x2, y2] = P[i + 1], r = Math.atan2(y2 - y1, x2 - x1) + PI / 2, q = hb.w * s * .5; c.strokeStyle = 'rgba(58,72,82,.35)'; c.lineWidth = .9; c.beginPath(); c.moveTo(P[i][0] + Math.cos(r) * q, P[i][1] + Math.sin(r) * q); c.lineTo(P[i][0] - Math.cos(r) * q, P[i][1] - Math.sin(r) * q); c.stroke(); } void n; } }
      c.restore(); }

    // ===================== Ansicht 2: Bauch- und Brustatmung (Längsschnitt) =====================
    function bewegungZeichnen(W, H) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' });
      const u = tr.u, kt = kText(), s = 13.6 * u, ox = tr.ox + 447 * u, oy = tr.oy + 243 * u, dk = L.dunkel(), X = x => ox + x * s, Y = y => oy + y * s, F = ([x, y]) => [X(x), Y(y)];
      const a = atemKurve(phase), tief = tiefe === 'tief', brust = modus !== 'bauch', bauch = modus !== 'brust';
      const D = bauch ? (tief ? 5 : 1.5) * (modus === 'beide' ? .8 : 1) * a : 0, th = brust ? (tief ? .11 : .035) * (modus === 'beide' ? .8 : 1) * a : 0;
      // Rippen um ihr Wirbelgelenk drehen (vorderes Ende nach oben)
      const kopf = n => { const y = -3 + 2.2 * (n - 1); return [wsX(y) - .6, y]; };
      const dreh = (p, H0, w) => { const dx = p[0] - H0[0], dy = p[1] - H0[1], cs = Math.cos(w), sn = Math.sin(w); return [H0[0] + dx * cs + dy * sn, H0[1] - dx * sn + dy * cs]; };
      const ripp = []; for (let n = 1; n <= 12; n++) { const H0 = kopf(n), w = th * (.6 + .07 * n) * (n > 10 ? .5 : 1);
        let cc, st = null; if (n <= 7) { cc = [sternVorn(RIPPE_S.st[n - 1]) - 1.25 - 2.6, RIPPE_S.cc[n - 1]]; st = [sternVorn(RIPPE_S.st[n - 1]) - 1.3, RIPPE_S.st[n - 1]]; }
        else if (n <= 10) cc = [[-3.6, 22.0], [-5.6, 24.0], [-7.6, 25.6]][n - 8]; else cc = n === 11 ? [-10.2, 26.4] : [-13.6, 24.6];
        /* Rippe: vom Wirbel nach hinten zum Rippenwinkel, dann in weitem Bogen nach vorn unten (kein Knick) */
        const P1 = [H0[0] - 1.9, H0[1] + .45], P2 = [H0[0] - 2.8, H0[1] + 1.7], P3 = [H0[0] - 2.3, H0[1] + 3.4], Mm = [P3[0] + .5 * (cc[0] - P3[0]), P3[1] + .5 * (cc[1] - P3[1]) + .8];
        const knochen = kurve(n > 10 ? [H0, P1, P2, cc] : [H0, P1, P2, P3, Mm, cc], false, 6).map(p => dreh(p, H0, w));
        ripp.push({ n, H0, w, knochen, cc: dreh(cc, H0, w), cc0: cc, st }); }
      const dS = [0, 0]; for (const r of ripp.slice(1, 6)) { dS[0] += (r.cc[0] - r.cc0[0]) / 5; dS[1] += (r.cc[1] - r.cc0[1]) / 5; } /* Brustbein folgt den Rippen */
      const sternP = p => [p[0] + dS[0], p[1] + dS[1]];
      // Zwerchfell
      const zw = ZW_S.map((p, i) => { const t = i / 8, w = i > 0 && i < 9 ? Math.pow(Math.sin(PI * Math.min(1, t)), .7) : 0, vorn = 1 - ss(0, .45, t); return [p[0] + dS[0] * vorn, p[1] + dS[1] * vorn * .8 + D * w]; });
      const zwK = kurve(zw, false, 6);
      const zwYs = x => lin(zwK.slice(0, -14).slice().reverse(), x);
      // Körper
      const vorn = KOERPER_S.vorn.map(([x, y]) => [x + dS[0] * ss(-3, 4, y) * (1 - ss(16, 22, y)) + (bauch ? D * .5 * ss(17, 23, y) * (1 - ss(33, 40, y)) : -th * 4 * ss(20, 26, y) * (1 - ss(33, 40, y))), y + dS[1] * ss(-3, 4, y) * (1 - ss(16, 22, y)) * .4]);
      const K = kurve([...vorn, ...KOERPER_S.hinten], true, 5).map(F), hf = haut(dk), bxK = ausdehnung(K);
      pfad(c, K, true); let g = c.createLinearGradient(bxK[0], 0, bxK[2], 0); g.addColorStop(0, hf[1]); g.addColorStop(.25, hf[0]); g.addColorStop(.85, hf[0]); g.addColorStop(1, hf[1]); c.fillStyle = g; c.fill();
      c.save(); pfad(c, K, true); c.clip(); for (const [b, al] of [[s * 1.4, .06], [s * .5, .08]]) { pfad(c, K, true); c.strokeStyle = dk ? `rgba(230,200,180,${al})` : `rgba(150,90,60,${al})`; c.lineWidth = b; c.stroke(); } c.restore();
      pfad(c, K, true); c.strokeStyle = dk ? 'rgba(226,200,184,.5)' : 'rgba(140,90,66,.65)'; c.lineWidth = 1.4; c.stroke();
      // Bauchraum: Leber und Darm (werden vom Zwerchfell nach unten geschoben)
      const bauchY = D * .85;
      c.save(); pfad(c, K, true); c.clip();
      /* Bauchhöhle: zwischen Zwerchfell, Bauchwand und Wirbelsäule; darin angedeutete Darmschlingen */
      const hoehle = kurve([...zw.slice(0, 10).map(([x, y]) => [x, y + .5]), [-11.4, 27.5], [-10.2, 32], [-10.6, 38], [3.6, 38.5], [vorn[14][0] - 1.6, 31], [vorn[13][0] - 1.6, 27], [vorn[12][0] - 1.6, 23]], true, 5).map(F);
      pfad(c, hoehle, true); g = c.createLinearGradient(0, Y(18), 0, Y(38)); g.addColorStop(0, dk ? 'rgba(200,140,120,.22)' : 'rgba(214,150,128,.35)'); g.addColorStop(1, dk ? 'rgba(170,110,95,.16)' : 'rgba(190,125,105,.28)'); c.fillStyle = g; c.fill();
      c.save(); pfad(c, hoehle, true); c.clip(); c.strokeStyle = dk ? 'rgba(230,180,160,.2)' : 'rgba(150,80,60,.22)'; c.lineWidth = 1.2; const zd = L.zufall(12);
      for (let i = 0; i < 22; i++) { const x = -9 + zd() * 11.5, y = 25 + bauchY * .6 + zd() * 12; c.beginPath(); c.ellipse(X(x), Y(y), (1.1 + zd() * .9) * s, (.7 + zd() * .5) * s, zd() * 3, 0, 7); c.stroke(); } c.restore();
      c.globalAlpha = .6;
      const leber = kurve([...zw.slice(0, 7).map(([x, y]) => [x, y + .45]), [-11.6, 19.6 + bauchY], [-9, 22.4 + bauchY], [-4.5, 24.2 + bauchY], [-.5, 24.4 + bauchY], [2.8, 22.6 + bauchY * .7], [2.6, 19.6 + bauchY * .3]], true, 5).map(F);
      pfad(c, leber, true); g = c.createLinearGradient(0, Y(14), 0, Y(25)); g.addColorStop(0, '#a5513d'); g.addColorStop(1, '#6a2a22'); c.fillStyle = g; c.fill(); c.restore();
      // Wirbelsäule
      c.save(); for (let y = -15; y < 39;) { const hw = y < -3 ? 1.7 : y < 21.5 ? 2.2 : 2.9, x = wsX(y + hw / 2), x2 = wsX(y + hw), wnk = Math.atan2(1, (x2 - wsX(y)) || 1e-6) - PI / 2, tief0 = y < -3 ? 1.9 : y < 21.5 ? 3.0 : 3.8;
        c.save(); c.translate(X(x), Y(y + hw / 2)); c.rotate(-wnk * .9);
        L.rr(c, -tief0 / 2 * s, -(hw - .45) / 2 * s, tief0 * s, (hw - .45) * s, .45 * s); g = c.createLinearGradient(-tief0 / 2 * s, 0, tief0 / 2 * s, 0); g.addColorStop(0, '#bfae8c'); g.addColorStop(.45, '#eee3cb'); g.addColorStop(1, '#cdbd9c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(92,72,46,.8)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#b9c9d3'; c.fillRect(-tief0 / 2 * s + 1, (hw - .45) / 2 * s, tief0 * s - 2, .45 * s); /* Bandscheibe */
        c.beginPath(); c.moveTo(-tief0 / 2 * s, -.35 * hw * s); c.lineTo(-(tief0 / 2 + (y < -3 ? 2.2 : 3.4)) * s, (y < 21.5 ? .55 : .1) * hw * s); c.lineTo(-(tief0 / 2 + (y < -3 ? 2.0 : 3.1)) * s, (y < 21.5 ? .85 : .45) * hw * s); c.lineTo(-tief0 / 2 * s, .25 * hw * s); c.closePath();
        c.fillStyle = '#ddd0b4'; c.fill(); c.stroke(); c.restore(); y += hw; } c.restore();
      // Herz (Hintergrund, ruht auf dem Zwerchfell)
      const herz = kurve([[-1.2, 5.4], [-2.4, 4.4], [-5.6, 4.2], [-8.6, 6.0], [-9.4, 9.0], [-8.8, 12.2], ...[-8.2, -6.6, -5, -3.4, -2.0].map(x => [x, zwYs(x) - .3]), [-1.1, 11.4], [-.9, 8.2]], true, 5).map(F);
      c.save(); c.globalAlpha = .75; pfad(c, herz, true); const bh = ausdehnung(herz); g = c.createRadialGradient(bh[0] + (bh[2] - bh[0]) * .6, bh[1] + (bh[3] - bh[1]) * .35, 3, bh[0] + (bh[2] - bh[0]) * .5, bh[1] + (bh[3] - bh[1]) * .5, (bh[2] - bh[0]) * .7); g.addColorStop(0, '#cf665a'); g.addColorStop(1, '#7a2a25'); c.fillStyle = g; c.fill(); c.restore();
      // Lunge (eine Seite, durchscheinend)
      const ant = [[-7.4, -3.6], [-4.6, -2.9], [-2.0, -1.0], [-1.0, 2.0], [-.7, 6.0], [-.6, 10], [-.7, 13.2]].map(p => { const f = ss(-3.5, 5, p[1]); return [p[0] + dS[0] * f, p[1] + dS[1] * f]; });
      const lu = kurve([...ant, ...zw.slice(1, 9).map(([x, y]) => [x, y - .25]), [-16.2, 18.5], [-16.9, 12], [-16.6, 6], [-15.2, 1], [-12.6, -2.2], [-10.0, -3.5]], true, 5).map(F);
      lungenGewebe(lu, ausdehnung(lu), { saat: 8, alpha: .82 });
      // Zwerchfell (Muskel, oben die Sehnenplatte); wird nach den Rippen noch einmal kräftig nachgezogen, weil es hier die Hauptrolle spielt
      const zP = zwK.map(F), zwMalen = al => { c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round'; pfad(c, zP); c.strokeStyle = 'rgba(70,18,16,.8)'; c.lineWidth = .6 * s + 2; c.stroke(); pfad(c, zP); c.strokeStyle = bauch && phase < .4 && a > .02 ? '#b9473d' : '#9c4038'; c.lineWidth = .6 * s; c.stroke();
        c.translate(0, -.12 * s); pfad(c, zP); c.strokeStyle = 'rgba(255,200,190,.25)'; c.lineWidth = .14 * s; c.stroke(); c.translate(0, .12 * s);
        pfad(c, zP.slice(10, 34)); c.strokeStyle = 'rgba(236,232,222,.75)'; c.lineWidth = .24 * s; c.stroke(); c.restore(); }; /* Sehnenplatte */
      zwMalen(1);
      // Kehlkopf, Luftröhre, Bronchus
      const lr = kurve([[-4.3, -7.4], [-5.3, -2.5], [-6.3, 1.5], [-7.1, 4.6]], false, 6).map(F); roehre(lr, 1.8 * s, '#e3e9ec', 'rgba(58,72,82,.85)', .4);
      for (let i = 1; i < lr.length - 1; i += 2) { const [x1, y1] = lr[i - 1], [x2, y2] = lr[i + 1], r = Math.atan2(y2 - y1, x2 - x1) + PI / 2, q = .9 * s; c.strokeStyle = 'rgba(58,72,82,.4)'; c.lineWidth = .9; c.beginPath(); c.moveTo(lr[i][0] + Math.cos(r) * q, lr[i][1] + Math.sin(r) * q); c.lineTo(lr[i][0] - Math.cos(r) * q * .6, lr[i][1] - Math.sin(r) * q * .6); c.stroke(); }
      const br = [[[-7.1, 4.6], [-7.9, 6.6], [-8.8, 8.0]], [[-8.0, 6.7], [-6.0, 3.0], [-6.8, -1.2]], [[-8.6, 7.6], [-10.8, 10.4], [-12.6, 15.2]], [[-8.2, 7.4], [-5.2, 9.6], [-3.2, 13.0]], [[-8.4, 7.4], [-12.4, 5.6], [-14.2, 2.4]]];
      c.save(); pfad(c, lu, true); c.clip(); br.forEach((P, i) => roehre(kurve(P, false, 5).map(F), (i ? .8 : 1.3) * s, 'rgba(240,236,236,.9)', 'rgba(96,52,62,.55)', .3)); c.restore();
      /* Kehlkopf von der Seite: Zungenbein, Schildknorpelplatte mit oberem und unterem Horn, Ringknorpel (vorn schmal, hinten hoch) */
      knochenStrang(kurve([[-2.1, -14.7], [-3.6, -14.8], [-5.4, -15.4]], false, 4).map(F), .5 * s, .95);
      const schild = [[-1.9, -12.9], [-2.4, -12.45], [-3.4, -12.85], [-4.85, -12.7], [-5.15, -14.1], [-5.45, -14.0], [-5.25, -12.4], [-5.05, -9.0], [-5.2, -8.45], [-4.9, -8.4], [-4.6, -9.1], [-2.7, -9.35], [-2.2, -11.2]].map(F);
      pfad(c, schild, true); g = c.createLinearGradient(X(-5.2), 0, X(-1.9), 0); g.addColorStop(0, '#93a7b1'); g.addColorStop(.55, '#e9f0f2'); g.addColorStop(1, '#b9c8cf'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(58,72,82,.85)'; c.lineWidth = 1.1; c.stroke();
      c.strokeStyle = 'rgba(58,72,82,.4)'; c.beginPath(); c.moveTo(X(-4.5), Y(-12.3)); c.lineTo(X(-3.3), Y(-9.5)); c.stroke(); /* schräge Linie */
      const ring = [[-2.75, -8.9], [-4.4, -9.5], [-5.2, -9.75], [-5.45, -9.4], [-5.4, -7.5], [-3.0, -7.7]].map(F); pfad(c, ring, true); g = c.createLinearGradient(X(-5.4), 0, X(-2.7), 0); g.addColorStop(0, '#93a7b1'); g.addColorStop(.6, '#e3ebee'); g.addColorStop(1, '#b0c0c8'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(58,72,82,.85)'; c.stroke();
      // Zwischenrippenmuskeln (rot, kräftiger, wenn sie arbeiten)
      const aktivRippe = brust && phase < .4 && a > .02;
      for (let i = 0; i < 9; i++) { const A1 = ripp[i].knochen, B1 = ripp[i + 1].knochen, n = Math.min(A1.length, B1.length), P = [...A1.slice(4, n), ...B1.slice(4, n).reverse()].map(F);
        c.fillStyle = `rgba(178,52,48,${aktivRippe ? .42 : .2})`; pfad(c, P, true); c.fill(); }
      // Rippen, Knorpel, Brustbein
      for (const r of ripp) { knochenStrang(r.knochen.map(F), (r.n > 10 ? .8 : 1.05) * s, .82);
        if (r.st) knorpelStrang(kurve([r.cc, [(r.cc[0] + r.st[0] + dS[0]) / 2, (r.cc[1] + r.st[1] + dS[1]) / 2 + .25], sternP(r.st)], false, 5).map(F), .75 * s, .95);
        else if (r.n <= 10) { const z0 = ripp[r.n - 2].cc; knorpelStrang(kurve([r.cc, [(r.cc[0] + z0[0]) / 2 + .2, (r.cc[1] + z0[1]) / 2 + .4], [z0[0] + .8, z0[1] + .5]], false, 5).map(F), .65 * s, .95); } }
      const st = kurve([[.1, .2], [.75, 5], [1.45, 10.5], [2.2, 16.0], [2.3, 17.0], [1.9, 18.5], [1.3, 17.0], [.95, 16.0], [.2, 10.5], [-.5, 5], [-1.2, .6], [-.9, 0]], true, 3).map(p => F(sternP(p)));
      pfad(c, st, true); g = c.createLinearGradient(X(-1), 0, X(2.5), 0); g.addColorStop(0, '#cdbd9c'); g.addColorStop(.6, '#efe4cc'); g.addColorStop(1, '#bfae8c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(92,72,46,.85)'; c.lineWidth = 1.1; c.stroke();
      zwMalen(bauch ? .9 : .6);
      // Pfeile: Luftstrom und Muskelarbeit
      const ein = phase < .4, st0 = atemKurve(phase), vel = ein ? 1 : -1, stark = Math.sin(PI * (ein ? phase / .4 : (phase - .4) / .6));
      if (stark > .15) { const fa = M.hd('#0369a1', '#7dd3fc'), [x0, y0] = F([-.6, -16.4]), [x1, y1] = F([-2.4, -12.2]); c.globalAlpha = .4 + .6 * stark; if (ein) pfeil(x0, y0, x1, y1, fa, 4, 14); else pfeil(x1, y1, x0, y0, fa, 4, 14); c.globalAlpha = 1;
        M.text(c, ein ? 'Luft strömt ein' : 'Luft strömt aus', x0 + 12, y0 + 22, { stufe: 'leicht', halo: true, k: kt, farbe: fa }); }
      if (bauch && D > .05 || (bauch && stark > .15)) { const [x, y] = F([-7.2, zwYs(-7.2)]), l = 2.2 * s; c.globalAlpha = .45 + .55 * stark; if (ein) pfeil(x, y - l * .2, x, y + l, M.hd('#b91c1c', '#f87171'), 3.5, 12); else pfeil(x, y + l * .6, x, y - l * .5, M.hd('#64748b', '#94a3b8'), 3, 11); c.globalAlpha = 1; }
      if (brust && stark > .15) { const [x, y] = F(sternP([3.6, 9])); c.globalAlpha = .45 + .55 * stark; const f = ein ? M.hd('#b91c1c', '#f87171') : M.hd('#64748b', '#94a3b8');
        c.strokeStyle = f; c.lineWidth = 3.2; c.beginPath(); c.arc(x - 1.2 * s, y + 2.6 * s, 3.2 * s, ein ? -.15 : -1.15, ein ? -1.15 : -.15, ein); c.stroke(); const w = ein ? -1.15 : -.15, ex2 = x - 1.2 * s + Math.cos(w) * 3.2 * s, ey2 = y + 2.6 * s + Math.sin(w) * 3.2 * s; pfeil(ex2 - Math.cos(w + (ein ? -1.5 : 1.5)) * 6, ey2 - Math.sin(w + (ein ? -1.5 : 1.5)) * 6, ex2, ey2, f, 3, 11); c.globalAlpha = 1; }
      void vel; void st0;
      // Beschriftungen
      const L2 = [['Kehlkopf', -3.6, -12.2, 'rechts'], ['Luftröhre', -5.6, -1.5, 'links'], ['Lunge', -12.0, 2.0, 'links'], ['Wirbelsäule', -13.9 - 1.2, 9.0, 'links'], ['Rippe', ...ripp[6].knochen[9], 'links'],
        ['Brustbein', ...sternP([1.5, 10.5]), 'rechts'], ['Herz', -4.2, 8.6, 'rechts'], ['Zwischenrippenmuskeln', ...ripp[4].knochen[16].map((q, i) => i ? q + 1.1 : q), 'rechts'], ['Zwerchfell', -2.8, zwYs(-2.8), 'rechts'], ['Leber', 1.2, 21.0 + bauchY * .5, 'rechts'], ['Bauchraum (Magen, Darm)', 3.0, 30 + bauchY * .3, 'rechts']];
      M.beschriftungen(c, L2.map(([text, x, y, seite]) => { const [px, py] = F([x, y]); return { text, x: px, y: py, seite }; }), { links: X(-21.6), rechts: X(7.4), oben: Y(-15), unten: H - 16, leicht: true, k: kt, abstand: 24 });
      M.text(c, '← hinten (Rücken)', X(-20.5), H - 14, { stufe: 'achse', k: kt, halo: true }); M.text(c, 'vorn (Brust, Bauch) →', X(6.5), H - 14, { stufe: 'achse', al: 'right', k: kt, halo: true });
      // Karten rechts
      const kx = tr.ox + 760 * u, kw = W - kx - 14 * u, mname = { bauch: 'Bauchatmung', brust: 'Brustatmung', beide: 'Bauch- und Brustatmung' }[modus];
      const txt = modus === 'bauch' ? (ein ? 'Das Zwerchfell zieht sich zusammen und flacht ab. Der Brustraum wird nach unten größer, die Lunge wird gedehnt: Luft strömt ein. Die Bauchorgane werden nach unten geschoben – der Bauch wölbt sich vor.' : 'Das Zwerchfell erschlafft und wölbt sich wieder nach oben. Der Brustraum wird kleiner: Luft strömt aus.')
        : modus === 'brust' ? (ein ? 'Die äußeren Zwischenrippenmuskeln heben die Rippen. Weil die Rippen schräg am Wirbel sitzen, rückt das Brustbein nach oben und vorn: Der Brustraum wird weiter, Luft strömt ein.' : 'Die Rippen senken sich durch ihr Gewicht und die Spannung der Lunge (beim kräftigen Ausatmen helfen die inneren Zwischenrippenmuskeln). Der Brustraum wird enger: Luft strömt aus.')
        : (ein ? 'Meist arbeiten beide zusammen: Das Zwerchfell senkt sich und die Rippen heben sich. In Ruhe leistet das Zwerchfell etwa zwei Drittel der Arbeit.' : 'Zwerchfell und Zwischenrippenmuskeln erschlaffen, die gedehnte Lunge zieht sich zusammen: Luft strömt aus.');
      const K1 = M.karte(c, kx, tr.oy + 64 * u, Math.max(220, kw), null, { titel: mname + ': ' + (ein ? 'Einatmen' : 'Ausatmen'), text: txt, k: kt, aktiv: true });
      const vMax = tief ? 2.5 : .5, vNow = vMax * a, K2 = M.karte(c, kx, K1.y + K1.h + 14 * u, Math.max(220, kw), 182 * kt, { titel: 'Eingeatmete Luft', k: kt });
      const bx0 = K2.ix, by0 = K2.y + 52 * kt, bwid = K2.ib, bhh = 26 * kt; L.rr(c, bx0, by0, bwid, bhh, 8); c.fillStyle = M.farbe('surface2'); c.fill(); c.strokeStyle = M.farbe('line'); c.stroke();
      const fbr = M.hd('#0284c7', '#38bdf8'), bwF = bwid * vNow / 3; if (bwF > 1) { L.rr(c, bx0, by0, bwF, bhh, Math.min(8, bwF / 2)); c.fillStyle = fbr; c.fill(); }
      for (let l = 0; l <= 3; l++) { const xx = bx0 + bwid * l / 3; M.text(c, l + ' L', xx, by0 + bhh + 16 * kt, { stufe: 'achse', al: l === 0 ? 'left' : l === 3 ? 'right' : 'center', k: kt }); }
      M.text(c, z(vNow, 2) + ' L', bx0, by0 + bhh + 46 * kt, { stufe: 'zahl', k: kt });
      M.text(c, (tief ? 'tiefe Atmung: bis etwa 2,5 L je Atemzug' : 'ruhige Atmung: etwa 0,5 L je Atemzug') + (bauch ? ' · Zwerchfell bis ' + (tief ? '5' : '1,5') + ' cm tiefer' : ''), bx0, by0 + bhh + 70 * kt, { stufe: 'hinweis', k: kt });
      M.status(c, mname + ' · ' + (tief ? 'tief' : 'ruhig'), 'Längsschnitt von der Seite – nur ein Lungenflügel ist gezeichnet.', { k: kt });
      if (a > .9) gesehen.add(modus);
    }

    // ===================== Ansicht 3: Glockenmodell =====================
    const GL = { cx: 400, R: 150, hoehe: 300 };
    function glockeZeichnen(W, H, dt) {
      const ty = M.labor(c, W, H, .9, { raum: true }), u = tr.u, kt = kText(); c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const TY = (ty - tr.oy) / u, dk = L.dunkel(), cx = GL.cx, R = GL.R, rimY = TY - 178, top = rimY - GL.hoehe; GL.rimY = rimY;
      // Bewegung der Gummihaut
      if (auto && !ziehen) mem = .5 - .5 * Math.cos(zeit * 2 * PI / 4.5); else if (!ziehen) mem += (0 - mem) * Math.min(1, dt * 5);
      vAlt = vBall; vBall = leck ? .06 + .1 * Math.max(0, mem) : L.clamp(.06 + .94 * mem, .015, 1); fluss = (vBall - vAlt) / Math.max(dt, 1e-3); maxBall = Math.max(maxBall, vBall); if (leck && mem > .6) leckGetestet = true;
      const d = mem * 62;
      // Stativ mit Klemme am Hals der Glocke
      const sx = cx + 260; M.stativ(c, sx, TY, TY - (top - 80), top - 22, cx + 30);
      c.fillStyle = M.metall(c, cx - 50, 0, 100, 0, false, 'chrom'); L.rr(c, cx + 28, top - 30, 14, 16, 3); c.fill();
      for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, cx - 48, 0, 96, 0); L.rr(c, cx + sg * 36 - (sg > 0 ? 0 : 10), top - 32, 10, 22, 3); c.fill(); c.strokeStyle = 'rgba(30,38,48,.6)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#b48a5c'; c.fillRect(cx + sg * 34 - (sg > 0 ? 0 : 4), top - 29, 4, 16); }
      // Glasglocke (oben Hals mit Gummistopfen, unten offen, Planschliff-Rand)
      const form = k => { k.beginPath(); k.moveTo(cx - R, rimY); k.lineTo(cx - R, top + 96); k.bezierCurveTo(cx - R, top + 12, cx - 92, top, cx - 34, top); k.lineTo(cx - 34, top - 38); k.lineTo(cx + 34, top - 38); k.lineTo(cx + 34, top); k.bezierCurveTo(cx + 92, top, cx + R, top + 12, cx + R, top + 96); k.lineTo(cx + R, rimY); };
      // Innen: Y-Rohr und Luftballons (hinter dem Glas)
      const yJ = top + 76, arm = 60;
      const glasRohr = P => { c.lineCap = 'round'; c.lineJoin = 'round'; pfad(c, P); c.strokeStyle = M.kante(); c.lineWidth = 11; c.stroke(); pfad(c, P); c.strokeStyle = dk ? 'rgba(40,60,80,.9)' : 'rgba(225,238,246,.95)'; c.lineWidth = 8; c.stroke(); pfad(c, P); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.6; c.save(); c.translate(-2, 0); c.stroke(); c.restore(); };
      const enden = [-1, 1].map(sg => [cx + sg * arm * .8, yJ + arm * .62]);
      for (let i = 0; i < 2; i++) ballon(enden[i][0], enden[i][1] + 4, (i ? 1 : -1) * .5, vBall);
      glasRohr([[cx, top - 100], [cx, yJ]]); for (const [x, y] of enden) glasRohr([[cx, yJ - 2], [x, y + 2]]);
      M.glas(c, form, { x: cx - R, y: top - 38, w: 2 * R, h: rimY - top + 38 }, null, { wand: 4 });
      c.fillStyle = M.metall(c, 0, rimY - 9, 0, 9, true, 'chrom'); c.globalAlpha = .5; c.fillRect(cx - R - 7, rimY - 9, 2 * R + 14, 9); c.globalAlpha = 1; c.strokeStyle = M.kante(); c.lineWidth = 1.3; c.strokeRect(cx - R - 7, rimY - 9, 2 * R + 14, 9); /* Planschliff-Rand */
      if (leck) { c.fillStyle = dk ? '#0b1220' : '#1f2937'; c.beginPath(); c.ellipse(cx + R - 1, top + 170, 4, 7, 0, 0, 7); c.fill(); if (Math.abs(fluss) > .05 || mem > .05) { const fa = M.hd('#0369a1', '#7dd3fc'); c.globalAlpha = L.clamp(Math.abs(fluss) * 1.5 + mem * .4, .25, 1); if (fluss >= 0) pfeil(cx + R + 50, top + 170, cx + R + 8, top + 170, fa, 3, 11); else pfeil(cx + R + 8, top + 170, cx + R + 50, top + 170, fa, 3, 11); c.globalAlpha = 1; }
        M.beschriftung(c, 'Loch: Luft strömt in die Glocke', cx + R, top + 170, cx + R + 58, top + 196, { leicht: true, k: kt }); }
      // Gummistopfen im Hals
      const sg = c.createLinearGradient(cx - 40, 0, cx + 40, 0); sg.addColorStop(0, '#3b3f46'); sg.addColorStop(.35, '#70757e'); sg.addColorStop(1, '#2c3036'); c.fillStyle = sg; c.beginPath(); c.moveTo(cx - 40, top - 52); c.lineTo(cx + 40, top - 52); c.lineTo(cx + 33, top - 6); c.lineTo(cx - 33, top - 6); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,18,22,.8)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(cx - 38, top - 51, 76, 3); glasRohr([[cx, top - 104], [cx, top - 40]]);
      // Gummihaut mit Knauf (unten), am Rand mit einer Schnur festgebunden
      /* Gummihaut: am Knauf punktförmig gezogen → Zeltform (am Rand flach, zur Mitte steil) */
      const hautF = dk ? ['#d0875a', '#8e4a2a'] : ['#e9a070', '#b0623a'], hx = R + 7, haut = k => { k.moveTo(cx - hx, rimY); k.quadraticCurveTo(cx - hx * .32, rimY + d * .12, cx - 13, rimY + d); k.lineTo(cx + 13, rimY + d); k.quadraticCurveTo(cx + hx * .32, rimY + d * .12, cx + hx, rimY); };
      c.beginPath(); haut(c); c.lineTo(cx + hx, rimY - 2); c.lineTo(cx - hx, rimY - 2); c.closePath();
      let g = c.createLinearGradient(cx - hx, 0, cx + hx, 0); g.addColorStop(0, hautF[1]); g.addColorStop(.35, hautF[0]); g.addColorStop(.6, M.mischen(hautF[0], '#ffffff', .18)); g.addColorStop(1, hautF[1]); c.fillStyle = g; c.globalAlpha = .94; c.fill(); c.globalAlpha = 1;
      c.beginPath(); haut(c); c.strokeStyle = 'rgba(80,35,15,.8)'; c.lineWidth = 1.2; c.stroke();
      for (let i = -3; i <= 3; i++) { if (!i) continue; c.strokeStyle = 'rgba(80,35,15,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx + i * 40, rimY); c.quadraticCurveTo(cx + i * 14, rimY + d * .3, cx + Math.sign(i) * 6, rimY + d); c.stroke(); } /* Spannungsfalten */
      c.fillStyle = M.alpha(hautF[0], .92); c.fillRect(cx - R - 9, rimY - 16, 2 * R + 18, 10); c.strokeStyle = 'rgba(80,35,15,.6)'; c.lineWidth = 1; c.strokeRect(cx - R - 9, rimY - 16, 2 * R + 18, 10); /* übergestülpter Rand */
      c.strokeStyle = dk ? '#e5e7eb' : '#f8fafc'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - R - 9, rimY - 11); c.lineTo(cx + R + 9, rimY - 11); c.stroke(); c.strokeStyle = 'rgba(60,60,60,.5)'; c.lineWidth = .8; c.stroke(); /* Schnur */
      const ky = rimY + d; g = c.createLinearGradient(cx - 14, 0, cx + 14, 0); g.addColorStop(0, '#8a6034'); g.addColorStop(.4, '#d4a56c'); g.addColorStop(1, '#7a532b'); c.fillStyle = g; L.rr(c, cx - 13, ky - 2, 26, 30, 6); c.fill(); c.strokeStyle = 'rgba(60,35,15,.8)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(cx - 9, ky + 1, 4, 24); GL.knauf = [cx, ky + 13];
      if (!ziehen && !auto && Math.abs(mem) < .03) { const fa = M.fach(); c.globalAlpha = .6 + .4 * Math.sin(zeit * 4); pfeil(cx + 34, ky + 6, cx + 34, ky + 52, fa, 3, 11); c.globalAlpha = 1; M.text(c, 'hier ziehen', cx + 44, ky + 38, { stufe: 'leicht', halo: true, k: kt, farbe: fa }); }
      // Luftstrom am Rohr
      if (Math.abs(fluss) > .04 && !leck) { const fa = M.hd('#0369a1', '#7dd3fc'), st = L.clamp(Math.abs(fluss), .3, 1); c.globalAlpha = st; if (fluss > 0) pfeil(cx, top - 160, cx, top - 110, fa, 4, 14); else pfeil(cx, top - 110, cx, top - 160, fa, 4, 14); c.globalAlpha = 1;
        M.text(c, fluss > 0 ? 'Luft strömt ein' : 'Luft strömt aus', cx + 14, top - 136, { stufe: 'leicht', halo: true, k: kt, farbe: fa }); }
      // Beschriftungen am Modell
      const zeig = (t, ax, ay, lx, ly, al = 'left') => M.beschriftung(c, t, ax, ay, lx, ly, { leicht: true, k: kt, al });
      zeig('Glasglocke', cx - R + 4, top + 140, cx - R - 30, top + 120, 'right'); zeig('Y-Rohr', cx - 6, top + 30, cx - R - 30, top + 30, 'right'); { const hl0 = Math.max(8 + 44 * Math.pow(vBall, .8), 22 + 30 * vBall), wk0 = -.5 * (.25 + .75 * vBall); zeig('Luftballon', enden[0][0] + Math.sin(wk0) * (14 + hl0), enden[0][1] + 4 + Math.cos(wk0) * (14 + hl0), cx - R - 30, top + 210, 'right'); }
      zeig('Gummihaut mit Knauf', cx - 60, rimY + 4 + Math.max(0, d) * .3, cx - R - 30, rimY + 26, 'right'); zeig('Gummistopfen', cx - 38, top - 30, cx - R - 30, top - 40, 'right');
      c.restore();
      // Karte rechts: Modell ↔ Körper
      const kx = tr.ox + 735 * u, kw = W - kx - 14 * u, ix = kx, wA = Math.max(240, kw);
      const zeilen = [['Glasglocke', 'Brustkorb'], ['Y-Rohr', 'Luftröhre und Bronchien'], ['Luftballons', 'Lungenflügel'], ['Gummihaut', 'Zwerchfell'], ['Luftraum in der Glocke', 'Spalt zwischen Lungen- und Rippenfell']];
      const ib0 = wA - 28 * kt; c.font = M.schrift('text', kt); const zl0 = zeilen.map(([m, k]) => [M.zeilen(c, m, ib0 * .42), M.zeilen(c, k, ib0 * .46)]);
      const hK = 14 * kt + 13 * kt + 24 * kt + zl0.reduce((s, [a, b]) => s + (Math.max(a.length, b.length) * 19 + 9) * kt, 0) + 6 * kt;
      const K = M.karte(c, ix, tr.oy + 64 * u, wA, hK, { titel: 'Modell und Körper', k: kt }); let y = K.iy + 6 * kt; c.save(); c.textAlign = 'left';
      zl0.forEach(([a, b]) => { c.font = M.schrift('text', kt); c.fillStyle = M.farbe('text'); a.forEach((s, i) => c.fillText(s, K.ix, y + i * 19 * kt)); c.fillStyle = M.fach(); c.fillText('→', K.ix + K.ib * .45, y); c.fillStyle = M.farbe('text');
        b.forEach((s, i) => c.fillText(s, K.ix + K.ib * .53, y + i * 19 * kt)); y += (Math.max(a.length, b.length) * 19 + 9) * kt; }); c.restore();
      const zust = leck ? (mem > .05 ? 'Die Glocke ist undicht: Durch das Loch strömt Luft nach. Die Luftballons bleiben fast leer – wie bei einem Riss im Rippenfell (Pneumothorax): Die Lunge fällt zusammen.' : 'Die Glocke hat ein Loch. Ziehe an der Gummihaut und beobachte die Luftballons.')
        : mem > .05 ? 'Gummihaut nach unten gezogen: Der Raum in der Glocke wird größer, der Druck darin sinkt unter den Luftdruck außen. Von außen strömt Luft durch das Y-Rohr in die Luftballons – sie füllen sich.'
        : mem < -.05 ? 'Gummihaut nach oben gedrückt: Der Raum in der Glocke wird kleiner, der Druck steigt. Luft wird aus den Luftballons gedrückt.'
        : 'Ziehe den Knauf an der Gummihaut nach unten und lass ihn wieder los.';
      M.karte(c, ix, K.y + hK + 14 * u, wA, null, { titel: leck ? 'Undichte Glocke' : mem > .05 ? 'Einatmen' : mem < -.05 ? 'Ausatmen' : 'Ausgangslage', text: zust, k: kt, aktiv: Math.abs(mem) > .05 });
      M.status(c, 'Luftballons: ' + Math.round(vBall * 100) + ' % gefüllt' + (leck ? ' · Glocke undicht' : ''), leck ? 'Durch das Loch gleicht sich der Druck aus.' : mem > .05 ? 'Druck in der Glocke niedriger als außen' : mem < -.05 ? 'Druck in der Glocke höher als außen' : 'Druck innen = außen', { k: kt });
    }
    function ballon(x0, y0, wnk, vol) { /* Luftballon am Rohrende; wnk = Neigung (rad, 0 = nach unten); vol 0…1 Füllung */
      /* Form folgt der Füllung: fast leer = schmal, länglich, schlaff nach unten hängend und faltig; voll = prall und rund */
      const f = L.clamp(vol, 0, 1), w = 8 + 44 * Math.pow(f, .8), hl = Math.max(w, 22 + 30 * f), hals = 14, wk = wnk * (.25 + .75 * f), dirX = Math.sin(wk), dirY = Math.cos(wk), mx = x0 + dirX * (hals + hl * .98), my = y0 + dirY * (hals + hl * .98);
      c.save(); c.translate(mx, my); c.rotate(-wk);
      const leer = 1 - Math.min(1, f * 2.2), dk = L.dunkel(), sl = leer * 3; /* sl: Schlaffheit, Seiten leicht eingedellt */
      c.beginPath(); c.moveTo(-4, -hl - hals + 2); c.bezierCurveTo(-4, -hl - 2, -w * .95, -hl * .75, -w + sl, -hl * .05); c.bezierCurveTo(-w * .97 - sl, hl * .7, -w * .5, hl * 1.04, 0, hl * 1.06);
      c.bezierCurveTo(w * .5, hl * 1.04, w * .97 + sl, hl * .7, w - sl, -hl * .05); c.bezierCurveTo(w * .95, -hl * .75, 4, -hl - 2, 4, -hl - hals + 2); c.closePath();
      const g = c.createRadialGradient(-w * .35, -hl * .3, w * .05, 0, 0, Math.max(w, hl) * 1.15); g.addColorStop(0, M.mischen('#ff8a8a', '#ffd0d0', f * .5)); g.addColorStop(.35, M.mischen('#b01822', '#e8424c', f)); g.addColorStop(1, M.mischen('#5e0b12', '#9f1620', f));
      c.fillStyle = g; c.globalAlpha = dk ? .93 : .96; c.fill(); c.globalAlpha = 1; c.strokeStyle = 'rgba(80,8,14,.75)'; c.lineWidth = 1; c.stroke();
      if (leer > .05) { c.save(); c.clip(); c.lineWidth = 1.2; const zf = L.zufall(9); /* Falten der ungedehnten Gummihaut */
        for (let i = 0; i < 7; i++) { const q = -.75 + i * .25 + (zf() - .5) * .1, a = .25 + .4 * zf(); c.strokeStyle = `rgba(60,4,10,${(a * leer).toFixed(3)})`; c.beginPath(); c.moveTo(q * w * .6, -hl * .85);
          c.bezierCurveTo(q * w + (zf() - .5) * 8, -hl * .3, q * w * .9 + (zf() - .5) * 8, hl * .4, q * w * .5, hl * .95); c.stroke();
          c.strokeStyle = `rgba(255,170,170,${(.25 * leer).toFixed(3)})`; c.beginPath(); c.moveTo(q * w * .6 + 2, -hl * .8); c.bezierCurveTo(q * w + 2, -hl * .3, q * w * .9 + 2, hl * .4, q * w * .5 + 2, hl * .9); c.stroke(); } c.restore(); }
      c.fillStyle = `rgba(255,255,255,${.12 + .45 * f})`; c.beginPath(); c.ellipse(-w * .4, -hl * .35, w * .14 + 1, hl * .26, .35, 0, 7); c.fill();
      c.fillStyle = '#a3121d'; L.rr(c, -6.5, -hl - hals - 3, 13, 7, 3); c.fill(); /* aufgerollter Rand am Rohr */
      c.restore(); }

    // ===================== Ansicht 4: Lungenbläschen und Gasaustausch =====================
    const TRAUBE = (() => { const zf = L.zufall(21), out = []; [[380, 245, 9, 1], [430, 455, 10, 1.05], [250, 530, 8, .95]].forEach(([x, y, n, f], ci) => {
      for (let i = 0; i < n; i++) { const w = i * 2.39996, r = 20 + 52 * Math.sqrt((i + .5) / n); out.push({ x: x + Math.cos(w) * r * f, y: y + Math.sin(w) * r * .9 * f, r: 34 + zf() * 9, ci, saat: ci * 31 + i }); } });
      return out.sort((a, b) => a.y - b.y); })();
    let gasTeil = [], roteK = [];
    function blaeschenZeichnen(W, H, dt) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); const u = tr.u, kt = kText(), dk = L.dunkel(); gasZeit += dt;
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      // --- links: Bronchiole mit Lungenbläschen und Haargefäßnetz ---
      M.bildfeld(c, 20, 56, 590, 650, () => {
        const bg = c.createLinearGradient(0, 56, 0, 706); bg.addColorStop(0, dk ? '#2a1d22' : '#f6e9e6'); bg.addColorStop(1, dk ? '#1a1316' : '#ecd6d1'); c.fillStyle = bg; c.fillRect(20, 56, 590, 650);
        const ader = (P, b, f) => roehre(kurve(P, false, 6), b, f, 'rgba(40,10,20,.5)', .3);
        ader([[20, 210], [120, 250], [205, 320], [300, 330], [335, 300]], 12, O2ARM); ader([[205, 320], [260, 440], [370, 470]], 9, O2ARM); ader([[250, 420], [210, 520]], 8, O2ARM); /* Ast der Lungenarterie */
        // Bronchiole (glatte Muskulatur als feine Ringe)
        const bro = kurve([[20, 150], [110, 175], [190, 240], [240, 320]], false, 8); roehre(bro, 40, '#efc7c4', 'rgba(110,50,60,.7)', .3);
        for (let i = 2; i < bro.length - 1; i += 2) { const [x1, y1] = bro[i - 1], [x2, y2] = bro[i + 1], r = Math.atan2(y2 - y1, x2 - x1) + PI / 2; c.strokeStyle = 'rgba(150,70,80,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bro[i][0] + Math.cos(r) * 19, bro[i][1] + Math.sin(r) * 19); c.lineTo(bro[i][0] - Math.cos(r) * 19, bro[i][1] - Math.sin(r) * 19); c.stroke(); }
        for (const [x, y] of [[380, 245], [430, 455], [250, 530]]) roehre([[240, 320], [(240 + x) / 2, (320 + y) / 2], [x, y]], 26, '#efc7c4', 'rgba(110,50,60,.7)', .25); /* Alveolargänge */
        // Bläschen (hinten → vorn), jedes mit Haargefäßnetz: Blut kommt links oben sauerstoffarm an und verlässt es rechts unten sauerstoffreich
        for (const b of TRAUBE) { const g = c.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r); g.addColorStop(0, '#ffe3e1'); g.addColorStop(.55, '#f0b2b4'); g.addColorStop(1, '#b86d79');
          c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(110,40,55,.65)'; c.lineWidth = 1; c.stroke();
          c.save(); c.beginPath(); c.arc(b.x, b.y, b.r - 1, 0, 7); c.clip(); const ng = c.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r); ng.addColorStop(0, O2ARM); ng.addColorStop(.35, M.mischen(O2ARM, O2, .75)); ng.addColorStop(1, O2); c.strokeStyle = ng; c.lineWidth = 2.1; c.globalAlpha = .85;
          /* unregelmäßiges Maschennetz auf der Kugel: Knoten auf Breiten-/Längenkreisen (zum Rand hin gestaucht), verwackelt, ungleich dicke Gefäße */
          const zf = L.zufall(b.saat), kn = []; for (let i = 0; i < 7; i++) { const th = (-1 + (i + .5) * 2 / 7) * 1.35, row = []; for (let j = 0; j < 7; j++) { const ph = (-1 + (j + .5) * 2 / 7) * 1.4;
            row.push([b.x + b.r * Math.cos(th) * Math.sin(ph) + (zf() - .5) * b.r * .12, b.y + b.r * Math.sin(th) + (zf() - .5) * b.r * .12]); } kn.push(row); }
          for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) for (const [di, dj] of [[0, 1], [1, 0]]) { const q = kn[i + di] && kn[i + di][j + dj]; if (!q || zf() < .12) continue; const p = kn[i][j];
            c.lineWidth = 1.3 + zf() * 1.4; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2 + (zf() - .5) * 5, (p[1] + q[1]) / 2 + (zf() - .5) * 5, q[0], q[1]); c.stroke(); }
          c.globalAlpha = 1; const sh = c.createRadialGradient(b.x - b.r * .3, b.y - b.r * .35, b.r * .2, b.x, b.y, b.r); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(60,10,20,.32)'); c.fillStyle = sh; c.fillRect(b.x - b.r, b.y - b.r, 2 * b.r, 2 * b.r); c.restore(); }
        ader([[470, 300], [540, 340], [610, 330]], 11, O2); ader([[500, 510], [560, 440], [610, 420]], 9, O2); ader([[320, 600], [450, 640], [610, 610]], 9, O2); /* Äste der Lungenvene */
        // fließende Blutkörperchen
        const fl = (P, f) => { const Q = kurve(P, false, 8); for (let j = 0; j < 7; j++) { const t = (gasZeit * .18 + j / 7) % 1, i = Math.floor(t * (Q.length - 1)); c.fillStyle = f; c.beginPath(); c.ellipse(Q[i][0], Q[i][1], 4, 2.8, 0, 0, 7); c.fill(); } };
        fl([[20, 210], [120, 250], [205, 320], [300, 330], [335, 300]], M.mischen(O2ARM, '#1e1b4b', .2)); fl([[470, 300], [540, 340], [610, 330]], M.mischen(O2, '#450a0a', .15));
        // Maßstab
        c.strokeStyle = M.farbe('text'); c.lineWidth = 2; c.beginPath(); c.moveTo(470, 676); c.lineTo(550, 676); c.moveTo(470, 670); c.lineTo(470, 682); c.moveTo(550, 670); c.lineTo(550, 682); c.stroke(); M.text(c, '≈ 0,2 mm', 510, 666, { stufe: 'achse', al: 'center', halo: true, k: kt });
        const zeig = (t, ax, ay, lx, ly, al = 'left') => M.beschriftung(c, t, ax, ay, lx, ly, { leicht: true, k: kt, al });
        zeig('feinster Bronchienast (Bronchiole)', 120, 182, 200, 118); zeig('Lungenbläschen', 402, 205, 470, 150); zeig('Haargefäßnetz (Kapillaren)', 462, 480, 598, 590, 'right');
        zeig('Ast der Lungenarterie:\nsauerstoffarmes Blut', 60, 222, 36, 280); zeig('Ast der Lungenvene:\nsauerstoffreiches Blut', 590, 333, 596, 262, 'right');
      }, { titel: 'Bronchiole mit Lungenbläschen', k: kt });
      // --- rechts: Schnitt durch die Wand – Gasaustausch ---
      const X0 = 630, Y0 = 56, BW = 600, BH = 650, wandY = 360, kapO = 390, kapU = 500;
      M.bildfeld(c, X0, Y0, BW, BH, () => {
        let g = c.createLinearGradient(0, Y0, 0, wandY); g.addColorStop(0, dk ? '#1e2a3a' : '#eef6fb'); g.addColorStop(1, dk ? '#25364a' : '#dcecf6'); c.fillStyle = g; c.fillRect(X0, Y0, BW, wandY - Y0); /* Luft im Bläschen */
        g = c.createLinearGradient(0, kapU, 0, Y0 + BH); g.addColorStop(0, dk ? '#25364a' : '#dcecf6'); g.addColorStop(1, dk ? '#1e2a3a' : '#eef6fb'); c.fillStyle = g; c.fillRect(X0, kapU, BW, Y0 + BH - kapU); /* darunter das Nachbarbläschen */
        c.fillStyle = '#e8b2b4'; c.fillRect(X0, kapU, BW, 24); c.strokeStyle = 'rgba(120,50,60,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X0, kapU + 24); c.lineTo(X0 + BW, kapU + 24); c.stroke();
        for (let x = X0 + 150; x < X0 + BW; x += 210) { c.fillStyle = '#b06a85'; c.beginPath(); c.ellipse(x, kapU + 20, 24, 8, 0, 0, PI); c.fill(); }
        // Wand des Bläschens: flache Deckzellen mit Kernen
        c.fillStyle = '#e8b2b4'; c.fillRect(X0, wandY, BW, kapO - wandY); c.strokeStyle = 'rgba(120,50,60,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X0, wandY); c.lineTo(X0 + BW, wandY); c.stroke();
        for (let x = X0 + 60; x < X0 + BW; x += 190) { c.fillStyle = '#b06a85'; c.beginPath(); c.ellipse(x, wandY + 4, 26, 8, 0, PI, 0); c.fill(); c.strokeStyle = 'rgba(80,20,50,.6)'; c.stroke(); }
        c.strokeStyle = 'rgba(120,50,60,.45)'; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X0, (wandY + kapO) / 2 + 3); c.lineTo(X0 + BW, (wandY + kapO) / 2 + 3); c.stroke(); c.setLineDash([]); /* Grenze Bläschenwand / Gefäßwand */
        // Haargefäß mit Blutplasma
        g = c.createLinearGradient(X0, 0, X0 + BW, 0); g.addColorStop(0, M.mischen('#f3d8b8', O2ARM, .12)); g.addColorStop(1, M.mischen('#f3d8b8', O2, .12)); c.fillStyle = g; c.fillRect(X0, kapO, BW, kapU - kapO);
        c.fillStyle = '#e3a9ab'; c.fillRect(X0, kapU - 8, BW, 8); c.strokeStyle = 'rgba(120,50,60,.7)'; c.beginPath(); c.moveTo(X0, kapO); c.lineTo(X0 + BW, kapO); c.moveTo(X0, kapU); c.lineTo(X0 + BW, kapU); c.stroke();
        // rote Blutkörperchen: links sauerstoffarm (blau), rechts sauerstoffreich (rot)
        if (!roteK.length) for (let i = 0; i < 7; i++) roteK.push({ x: X0 + i * 92, sat: 0 });
        for (const rk of roteK) { rk.x += dt * 34; if (rk.x > X0 + BW + 40) { rk.x -= BW + 80; rk.sat = 0; } const t = L.clamp((rk.x - X0) / BW, 0, 1); rk.sat = Math.max(rk.sat, ss(0, .45, t)); const f = M.mischen(O2ARM, O2, rk.sat), y = (kapO + kapU) / 2 + 4;
          c.save(); c.translate(rk.x, y); const rg = c.createRadialGradient(-6, -6, 2, 0, 0, 32); rg.addColorStop(0, M.mischen(f, '#ffffff', .35)); rg.addColorStop(1, M.mischen(f, '#000000', .3)); c.fillStyle = rg; c.beginPath(); c.ellipse(0, 0, 32, 24, 0, 0, 7); c.fill();
          c.fillStyle = M.alpha(M.mischen(f, '#ffffff', .4), .55); c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, 7); c.fill(); c.strokeStyle = M.alpha(M.mischen(f, '#000', .5), .6); c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 32, 24, 0, 0, 7); c.stroke(); c.restore(); }
        // Teilchen: O₂ aus der Luft ins Blut, CO₂ aus dem Blut in die Luft (Diffusion vom Ort hoher zum Ort niedriger Konzentration)
        const zf = Math.random; if (gasTeil.length < 70) { if (zf() < dt * 22) gasTeil.push({ typ: 'o2', x: X0 + 20 + zf() * (BW - 40), y: Y0 + 40 + zf() * 200, vx: 0, vy: 0, z: 0 }); if (zf() < dt * 9) gasTeil.push({ typ: 'co2', x: X0 + 20 + zf() * BW * .5, y: kapO + 18 + zf() * 70, vx: 0, vy: 0, z: 0 }); }
        for (const p of gasTeil) { p.z += dt; p.vx += (zf() - .5) * 220 * dt; p.vy += (zf() - .5) * 220 * dt; p.vx *= .92; p.vy *= .92;
          const links = 1 - L.clamp((p.x - X0) / BW, 0, 1);
          if (p.typ === 'o2') { p.vy += (p.y < wandY - 40 ? 14 : 30 * (.3 + links)) * dt * 3; if (p.y > kapO + 30) p.weg = 1; }
          else { p.vy -= 28 * dt * 3; if (p.y < Y0 + 30 || p.z > 9) p.weg = 1; }
          p.x = L.clamp(p.x + p.vx * dt, X0 + 8, X0 + BW - 8); p.y += p.vy * dt; if (p.typ === 'o2' && p.y < Y0 + 30) p.vy = Math.abs(p.vy); }
        gasTeil = gasTeil.filter(p => !p.weg);
        for (const p of gasTeil) molekuel(p.typ, p.x, p.y, 1);
        // große Pfeile: Richtung der Diffusion
        const fa = M.hd('#b91c1c', '#f87171'), fb = M.hd('#1d4ed8', '#93c5fd'); c.globalAlpha = .85; pfeil(X0 + 150, wandY - 120, X0 + 150, kapO + 30, fa, 6, 18); pfeil(X0 + 430, kapO + 40, X0 + 430, wandY - 120, fb, 6, 18); c.globalAlpha = 1;
        M.text(c, 'O₂', X0 + 165, wandY - 104, { stufe: 'titel', farbe: fa, halo: true, k: kt }); M.text(c, 'CO₂', X0 + 445, wandY - 104, { stufe: 'titel', farbe: fb, halo: true, k: kt });
        const zeig = (t, ax, ay, lx, ly, al = 'left') => M.beschriftung(c, t, ax, ay, lx, ly, { leicht: true, k: kt, al });
        zeig('Luft im Lungenbläschen: viel O₂, wenig CO₂', X0 + 300, Y0 + 70, X0 + 280, Y0 + 66, 'center');
        zeig('Wand des Bläschens (eine Zellschicht)', X0 + BW - 60, wandY + 8, X0 + BW - 20, wandY - 30, 'right');
        zeig('Wand des Haargefäßes', X0 + BW - 90, kapU - 4, X0 + BW - 20, kapU + 50, 'right'); zeig('rotes Blutkörperchen', X0 + 40, (kapO + kapU) / 2 + 20, X0 + 30, kapU + 70);
        M.text(c, 'Blut fließt →', X0 + 230, kapU + 104, { stufe: 'leicht', halo: true, k: kt }); M.text(c, 'nächstes Lungenbläschen', X0 + BW / 2, Y0 + BH - 50, { stufe: 'hinweis', al: 'center', halo: true, k: kt });
        M.text(c, 'kommt sauerstoffarm an', X0 + 16, kapU + 134, { stufe: 'hinweis', farbe: fb, halo: true, k: kt }); M.text(c, 'fließt sauerstoffreich weiter', X0 + BW - 16, kapU + 134, { stufe: 'hinweis', farbe: fa, al: 'right', halo: true, k: kt });
        M.text(c, 'Abstand Luft – Blut: etwa 0,5 µm (weniger als 1/1000 mm)', X0 + 16, Y0 + BH - 18, { stufe: 'hinweis', halo: true, k: kt });
      }, { titel: 'Schnitt: Gasaustausch', k: kt });
      // Legende
      const ly = 740; molekuel('o2', 40, ly - 5, 1.2); M.text(c, 'Sauerstoff (O₂)', 58, ly, { stufe: 'hinweis', k: kt }); molekuel('co2', 200, ly - 5, 1.2); M.text(c, 'Kohlenstoffdioxid (CO₂)', 224, ly, { stufe: 'hinweis', k: kt });
      M.text(c, 'blau: sauerstoffarmes Blut · rot: sauerstoffreiches Blut · rund 300 Millionen Lungenbläschen, zusammen etwa 100 m² Oberfläche', 430, ly, { stufe: 'hinweis', k: kt });
      c.restore();
      M.status(c, 'Gasaustausch in den Lungenbläschen', 'Sauerstoff wandert ins Blut, Kohlenstoffdioxid in die Luft – durch Diffusion.', { k: kt });
    }
    function molekuel(typ, x, y, f) { const r = 4.2 * f; const kug = (xx, yy, rr, farbe) => { const g = c.createRadialGradient(xx - rr * .35, yy - rr * .35, rr * .1, xx, yy, rr); g.addColorStop(0, M.mischen(farbe, '#ffffff', .55)); g.addColorStop(1, M.mischen(farbe, '#000000', .25)); c.fillStyle = g; c.beginPath(); c.arc(xx, yy, rr, 0, 7); c.fill(); };
      if (typ === 'o2') { kug(x - r * .7, y, r, O2); kug(x + r * .7, y, r, O2); } else { kug(x - r * 1.35, y, r * .9, O2ARM); kug(x + r * 1.35, y, r * .9, O2ARM); kug(x, y, r * .95, '#334155'); } }

    // ===================== Ansicht 5: Ein- und Ausatemluft, Kalkwasserprobe =====================
    const GASE = [['Stickstoff', 78, 78], ['Sauerstoff', 21, 16], ['Kohlenstoff-\ndioxid', .04, 4], ['Edelgase', 1, 1]];
    function luftZeichnen(W, H, dt) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); const u = tr.u, kt = kText(), dk = L.dunkel();
      for (const k of ['a', 'b']) if (blasen[k] > 0) { blasen[k] = Math.max(0, blasen[k] - dt); trueb[k] = Math.min(1, trueb[k] + dt * (k === 'b' ? .2 : .0015)); }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const K = M.karte(c, 20, 56, 620, 690, { titel: 'Zusammensetzung der Luft (Volumenanteile, gerundet)', k: kt });
      const fE = M.hd('#64748b', '#94a3b8'), fA = M.fach(), x0 = 90, y0 = 470, hh = 330, bw = 46;
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; for (let p = 0; p <= 100; p += 20) { const y = y0 - hh * p / 100; c.beginPath(); c.moveTo(x0, y); c.lineTo(620, y); c.stroke(); M.text(c, p + ' %', x0 - 8, y + 4, { stufe: 'achse', al: 'right', k: kt }); }
      GASE.forEach(([n, e, a], i) => { const gx = x0 + 30 + i * 130;
        for (const [j, w, f] of [[0, e, fE], [1, a, fA]]) { const bh = Math.max(1.5, hh * w / 100), x = gx + j * (bw + 6); const g = c.createLinearGradient(x, 0, x + bw, 0); g.addColorStop(0, M.mischen(f, '#000', .15)); g.addColorStop(.4, M.mischen(f, '#fff', .2)); g.addColorStop(1, M.mischen(f, '#000', .2));
          c.fillStyle = g; c.fillRect(x, y0 - bh, bw, bh); M.text(c, z(w, w < 1 ? 2 : 0).replace(/,00$/, '') + ' %', x + bw / 2, y0 - bh - 7, { stufe: 'leicht', al: 'center', k: kt }); }
        n.split('\n').forEach((s, q) => M.text(c, s, gx + bw + 3, y0 + 22 + q * 17, { stufe: 'text', al: 'center', k: kt })); });
      c.fillStyle = fE; c.fillRect(x0 + 10, K.iy - 4, 16, 12); M.text(c, 'Einatemluft', x0 + 32, K.iy + 7, { stufe: 'text', k: kt }); c.fillStyle = fA; c.fillRect(x0 + 160, K.iy - 4, 16, 12); M.text(c, 'Ausatemluft', x0 + 182, K.iy + 7, { stufe: 'text', k: kt });
      // Lupe für CO₂ und O₂-Verbrauch
      const lx = 50, ly = 540; c.save(); c.font = M.schrift('text', kt); c.fillStyle = M.farbe('text');
      const zeilen = ['Sauerstoff: 21 % → 16 %. Etwa ein Viertel des eingeatmeten Sauerstoffs bleibt im Körper – die Zellen brauchen ihn zur Zellatmung.',
        'Kohlenstoffdioxid: 0,04 % → 4 %, also etwa 100-mal so viel. Es entsteht in den Zellen und wird ausgeatmet.',
        'Stickstoff wird nicht verbraucht. Die Ausatemluft ist warm und mit Wasserdampf gesättigt (etwa 6 %) – deshalb beschlägt ein kalter Spiegel.'];
      let yy = ly; for (const s of zeilen) yy = M.umbruch(c, s, lx, yy, 560, 20 * kt) + 8 * kt; c.restore();
      // rechts: Kalkwasserprobe
      M.bildfeld(c, 660, 56, 570, 690, () => {
        const tisch = 600; c.fillStyle = dk ? '#3a3027' : '#c9a57a'; c.fillRect(660, tisch, 570, 146); const tg = c.createLinearGradient(0, tisch, 0, tisch + 14); tg.addColorStop(0, 'rgba(255,255,255,.25)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = tg; c.fillRect(660, tisch, 570, 14);
        // Maßstab hier ≈ 12,5 px/cm: Reagenzglas 16 cm, 100-mL-Kolbenprober mit 15 cm Glaszylinder (Ø ≈ 3,8 cm) und ebenso langem Glaskolben
        // Reagenzglasständer aus Holz: Seitenteile und Boden hinten, oberes Brett mit Löchern vor den Gläsern
        M.holz(c, k => { k.beginPath(); k.rect(750, 484, 13, 116); k.rect(1067, 484, 13, 116); k.rect(740, 562, 350, 16); }, 740, 484, 350, 116);
        const rgl = (x, k, titel) => { const t = trueb[k], fl = `rgba(${Math.round(226 - 6 * t)},${Math.round(238 - 10 * t)},${Math.round(246 - 16 * t)},${(.35 + .55 * t).toFixed(3)})`;
          M.reagenzglas(c, x, 362, 34, 200, 430, fl, { innen: () => { if (t > .05) { c.fillStyle = `rgba(250,250,245,${(t * .75).toFixed(3)})`; c.fillRect(x - 17, 430, 34, 132); }
            if (blasen[k] > 0) for (let i = 0; i < 9; i++) { const p = ((zeit * 1.3 + i / 9) % 1); M.blase(c, x - 4 + Math.sin(i * 2.3 + zeit * 5) * 7, 550 - p * 118, 2.5 + (i % 3) * .8); } } });
          M.text(c, titel, x, 624, { stufe: 'schild', al: 'center', k: kt }); M.text(c, t > .5 ? 'milchig-trüb' : t > .12 ? 'leicht trüb' : 'klar', x, 650, { stufe: 'titel', al: 'center', k: kt, farbe: t > .5 ? M.fach() : 'text' }); };
        rgl(800, 'a', 'Einatemluft'); rgl(1000, 'b', 'Ausatemluft');
        M.holz(c, k => { k.beginPath(); k.rect(740, 462, 350, 22); }, 740, 462, 350, 22);
        // Einleitungsrohr (Glas) bis zum Boden von Glas A; Trinkhalm in Glas B
        c.strokeStyle = M.kante(); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(800, 552); c.lineTo(800, 338); c.quadraticCurveTo(800, 322, 786, 322); c.lineTo(776, 322); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = dk ? '#cbd5e1' : '#e2e8f0'; c.lineWidth = 6; c.beginPath(); c.moveTo(1000, 552); c.lineTo(1000, 318); c.stroke(); c.strokeStyle = 'rgba(100,116,139,.6)'; c.lineWidth = 1; c.stroke();
        // Kolbenprober waagerecht in einer Stativklemme; Spitze links, kurzer Schlauch zum Einleitungsrohr
        const zy = 272, z0 = 712, z1 = 902, R = 24, kx = blasen.a > 0 ? 842 - 120 * (1 - blasen.a / 3) : 842; /* kx = Kolbenstirn: 842 ≈ 100 mL Raumluft, beim Einpressen nach links */
        M.stativ(c, 1170, 600, 600 - 202, 218, 830);
        M.schlauch(c, [z0 - 22, zy, z0 - 60, zy + 6, 744, 322, 778, 322], [150, 60, 40], 8);
        c.fillStyle = dk ? 'rgba(176,208,230,.16)' : 'rgba(226,240,250,.55)'; c.fillRect(kx, zy - R + 4, Math.min(z1, kx + 190) - kx, 2 * R - 8); /* Glaskolben im Zylinder (mattiert) */
        const kg = c.createLinearGradient(0, zy - R + 4, 0, zy + R - 4); kg.addColorStop(0, 'rgba(200,214,226,.95)'); kg.addColorStop(.35, 'rgba(244,248,251,.95)'); kg.addColorStop(1, 'rgba(150,170,188,.95)');
        c.fillStyle = kg; c.fillRect(kx, zy - R + 4, 190, 2 * R - 8); c.strokeStyle = M.kante(); c.lineWidth = 1; c.strokeRect(kx, zy - R + 4, 190, 2 * R - 8);
        c.fillStyle = 'rgba(120,130,140,.35)'; for (let x = kx + 4; x < kx + 186; x += 3) c.fillRect(x, zy - R + 6, 1, 2 * R - 12); /* Schliff */
        c.fillStyle = kg; L.rr(c, kx + 190, zy - 14, 10, 28, 3); c.fill(); c.stroke(); /* Griffknopf */
        M.glas(c, k => { k.beginPath(); k.moveTo(z1, zy - R); k.lineTo(z0 + 8, zy - R); k.quadraticCurveTo(z0, zy - R, z0, zy - 12); k.lineTo(z0 - 22, zy - 4); k.lineTo(z0 - 22, zy + 4); k.lineTo(z0, zy + 12); k.quadraticCurveTo(z0, zy + R, z0 + 8, zy + R); k.lineTo(z1, zy + R); }, { x: z0 - 22, y: zy - R, w: z1 - z0 + 22, h: 2 * R }, null, { wand: 2.4 });
        c.strokeStyle = M.kante(); c.lineWidth = 1; c.font = M.font(11 * kt); c.fillStyle = M.kante(); c.textAlign = 'center';
        for (let i = 0; i <= 10; i++) { const x = z0 + 12 + i * 13; c.beginPath(); c.moveTo(x, zy - R); c.lineTo(x, zy - R + (i % 5 ? 6 : 11)); c.stroke(); if (!(i % 5)) c.fillText(String(i * 10), x, zy - R + 22); } /* Skala 0–100 mL */
        c.fillStyle = M.metall(c, 0, 0, 0, 0); const kl = 816; c.fillStyle = M.metall(c, kl - 10, 0, 20, 0, false, 'chrom'); L.rr(c, kl - 10, 216, 20, 30, 3); c.fill(); /* Klemme mit Korkbacken */
        c.fillStyle = '#b48a5c'; c.fillRect(kl - 12, zy - R - 6, 24, 6); c.fillRect(kl - 12, zy + R, 24, 6); c.fillStyle = M.metall(c, kl - 13, 0, 26, 0); c.fillRect(kl - 14, zy - R - 10, 3, 2 * R + 20); c.fillRect(kl + 11, zy - R - 10, 3, 2 * R + 20);
        M.text(c, 'Kolbenprober (100 mL Raumluft)', z0 - 20, zy - R - 16, { stufe: 'leicht', k: kt, halo: true }); M.text(c, '← Ausatemluft', 1014, 334, { stufe: 'leicht', k: kt, halo: true }); M.text(c, 'durch den Halm', 1028, 352, { stufe: 'leicht', k: kt, halo: true });
        M.karte(c, 676, 86, 540, null, { titel: 'Kalkwasserprobe: Nachweis von Kohlenstoffdioxid', text: 'Kalkwasser wird durch Kohlenstoffdioxid milchig-trüb: Es bildet sich fester Kalk (Calciumcarbonat). Schutzbrille! Nur hineinblasen, nie ansaugen – Kalkwasser ist ätzend.', k: kt, streifen: false });
      }, {});
      c.restore();
      M.status(c, 'Einatemluft und Ausatemluft', 'Was verändert sich in der Lunge?', { k: kt });
    }

    // ===================== Ansicht 6: Atemfrequenz =====================
    const BEL = { ruhe: ['Ruhe (Stehen)', 16, .5, 0], gehen: ['Gehen', 20, 1.0, .5], joggen: ['Joggen', 30, 1.8, 1.1], sprint: ['Sprint', 40, 2.2, 1.9] };
    function frequenzZeichnen(W, H, dt) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); const u = tr.u, kt = kText();
      const [name, fZ, vZ, tempo] = BEL[belastung], rauf = fZ > fJetzt; fJetzt += (fZ - fJetzt) * Math.min(1, dt / (rauf ? 6 : 18)); vtJetzt += (vZ - vtJetzt) * Math.min(1, dt / (rauf ? 6 : 18)); /* Anstieg schnell, Erholung langsamer */
      const altF = atemF; atemF += dt * fJetzt / 60; if (Math.floor(atemF) > Math.floor(altF) && zaehl) zaehl.n++;
      if (zaehl) { zaehl.t += dt; if (zaehl.t >= 30) { gezaehlt = { n: zaehl.n, bel: name }; zaehl = null; } }
      if (!kurveDaten.length) { let ph = atemF - fJetzt / 60 * 20; for (let t = zeit - 20; t < zeit; t += .05, ph += .05 * fJetzt / 60) kurveDaten.push([t, vtJetzt * atemKurve(((ph % 1) + 1) % 1)]); } /* Kurve beim Öffnen gleich gefüllt */
      kurveDaten.push([zeit, vtJetzt * atemKurve(atemF % 1)]); while (kurveDaten.length && kurveDaten[0][0] < zeit - 20) kurveDaten.shift();
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      M.bildfeld(c, 20, 56, 480, 690, () => { const gy = M.landschaft(c, 480, 690, { x: 20, y: 56, horizont: .7, boden: 'wiese' });
        c.fillStyle = L.dunkel() ? 'rgba(160,70,50,.55)' : 'rgba(190,90,60,.7)'; c.beginPath(); c.moveTo(20, gy + 120); c.lineTo(500, gy + 90); c.lineTo(500, gy + 150); c.lineTo(20, gy + 185); c.closePath(); c.fill(); /* Laufbahn */
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, gy + 152); c.lineTo(500, gy + 120); c.stroke();
        /* Gehen: Gehschritt; Joggen/Sprint: Laufschritt mit Flugphase (Option rennen in figur.js), Schrittfrequenz ≈ 1,4 bzw. 1,9 Doppelschritte pro Sekunde */
        const art = { gehen: [.9, null, .05], joggen: [1.4, .4, .2], sprint: [1.9, 1, .32] }[belastung], lauf = art ? (zeit * art[0]) % 1 : undefined, fy = gy + 160;
        const fo = { blick: 1, haare: 'kurz', haarFarbe: 'dunkelbraun', haut: 'mittel', kleidung: 'tshirt', farbe: '#1d6fa5', hose: '#1f2937', lauf, neigung: art ? art[2] : 0, mund: tempo > 1 ? 'offen' : 'neutral', licht: L.dunkel() ? .85 : 1 };
        if (art && art[1] != null) fo.rennen = art[1];
        else if (art) { /* Gehen: Arme hängen locker und pendeln gegengleich zu den Beinen (Schultern ≈ 1,30 m über dem Boden) */
          const ph = lauf * 2 * Math.PI, g = 25, arm = (sx, th) => [250 + (sx + 5.0 * Math.sin(th)) * g, fy + (-12.95 + 5.0 * Math.cos(th)) * g], tV = -.32 * Math.cos(ph), tH = -tV;
          /* Gehschritt selbst gesteuert (Stützphase 60 %, Fuß hebt im Schwung nur wenige cm ab), damit es nicht nach Storchengang aussieht */
          const fuss = p => { const u = ((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), st = 1.2 * Math.PI; if (u < st) return [1.4 - 2.8 * u / st, 0]; const t = (u - st) / (2 * Math.PI - st); return [-1.4 + 2.8 * (1 - Math.cos(Math.PI * t)) / 2, -.75 * Math.sin(Math.PI * t)]; };
          Object.assign(fo, { lauf: undefined, fussV: fuss(ph), fussH: fuss(ph + Math.PI), armV: arm(-1.0, tV), armH: arm(1.25, tH), handWV: Math.PI / 2 - tV, handWH: Math.PI / 2 - tH, handV: 'locker', handH: 'locker' }); }
        M.figur(c, 250, fy, 25, fo);
      }, { titel: name, k: kt });
      const K = M.karte(c, 520, 56, 710, 690, { titel: 'Atmung bei: ' + name, k: kt });
      const werte = [['Atemfrequenz', z(fJetzt, 0) + ' /min'], ['je Atemzug', z(vtJetzt, 1) + ' L'], ['pro Minute', z(fJetzt * vtJetzt, 0) + ' L']];
      werte.forEach(([t, w], i) => { const x = K.ix + i * 225; M.text(c, t, x, K.iy + 4, { stufe: 'erklaerung', k: kt }); M.text(c, w, x, K.iy + 40, { stufe: 'zahl', k: kt }); });
      // Atemkurve der letzten 20 s
      const px = K.ix + 40, py = K.iy + 80, pw = K.ib - 50, ph = 230, vmax = 2.5;
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; for (let l = 0; l <= 2.5; l += .5) { const y = py + ph - ph * l / vmax; c.beginPath(); c.moveTo(px, y); c.lineTo(px + pw, y); c.stroke(); M.text(c, z(l, 1), px - 6, y + 4, { stufe: 'achse', al: 'right', k: kt }); }
      for (let s = 0; s <= 20; s += 5) M.text(c, (s - 20) + ' s', px + pw * s / 20, py + ph + 18, { stufe: 'achse', al: 'center', k: kt });
      M.text(c, 'Luft in L', px - 36, py - 10, { stufe: 'achse', k: kt });
      c.save(); c.beginPath(); c.rect(px, py - 4, pw, ph + 8); c.clip(); c.strokeStyle = M.fach(); c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath();
      kurveDaten.forEach(([t, vv], i) => { const x = px + pw * (1 - (zeit - t) / 20), y = py + ph - ph * vv / vmax; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.restore();
      // Zählen und Richtwerte
      let y = py + ph + 56; c.save(); c.font = M.schrift('text', kt); c.fillStyle = M.farbe('text');
      if (zaehl) { M.text(c, '⏱ Zählen läuft: ' + z(30 - zaehl.t, 0) + ' s · bisher ' + zaehl.n + ' Atemzüge', K.ix, y, { stufe: 'titel', k: kt, farbe: M.fach() }); y += 30; }
      else if (gezaehlt) { M.text(c, 'Gezählt (' + gezaehlt.bel + '): ' + gezaehlt.n + ' Atemzüge in 30 s → etwa ' + gezaehlt.n * 2 + ' pro Minute', K.ix, y, { stufe: 'titel', k: kt }); y += 30; }
      c.font = M.schrift('text', kt); c.fillStyle = M.farbe('muted');
      y = M.umbruch(c, 'Bei Belastung brauchen die Muskeln mehr Sauerstoff und bilden mehr Kohlenstoffdioxid. Man atmet schneller und tiefer – und der Puls steigt (siehe „Herz, Kreislauf und Puls“). Nach der Belastung dauert es einige Minuten, bis die Atmung wieder ruhig ist.', K.ix, y, K.ib, 20 * kt);
      y += 18; const sp = [0, 190, 340, 490];
      ['Belastung', 'Atemzüge', 'je Atemzug', 'pro Minute'].forEach((t, i) => M.text(c, t, K.ix + sp[i] * kt, y, { stufe: 'schild', k: kt })); y += 6;
      for (const [k2, [n, f, vt]] of Object.entries(BEL)) { y += 22 * kt; const an = k2 === belastung; if (an) { c.fillStyle = M.alpha(M.fach(), .14); c.fillRect(K.ix - 6, y - 16 * kt, K.ib + 12, 22 * kt); }
        [n, f + ' /min', z(vt, 1) + ' L', z(f * vt, 0) + ' L'].forEach((t, i) => M.text(c, t, K.ix + sp[i] * kt, y, { stufe: 'text', k: kt, farbe: an ? M.fach() : undefined })); }
      y += 26 * kt; M.text(c, 'Richtwerte: Ruhe 12–16 /min (Jugendliche etwas mehr), starke Belastung 40–50 /min.', K.ix, y, { stufe: 'hinweis', k: kt }); c.restore();
      c.restore();
      M.status(c, name + ': ' + z(fJetzt, 0) + ' Atemzüge pro Minute', fJetzt > fZ + 1 ? 'Erholung: Die Atmung beruhigt sich langsam.' : 'Zähle mit: Ein Atemzug = einmal ein- und ausatmen.', { k: kt });
      if (Math.abs(fJetzt - fZ) < 1) belGesehen.add(belastung);
    }

    // ===================== Ansicht 7: Rauchen =====================
    function rauchenZeichnen(W, H, dt) {
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); const u = tr.u, kt = kText(), teer = L.clamp(jahre / 40, 0, 1) * .85;
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const K = M.karte(c, 20, 56, 620, 690, { titel: 'Lunge von vorn', k: kt });
      const paar = (cx, t, titel) => { const s = 9.4, oy = 200, F = ([x, y]) => [cx + x * s, oy + y * s];
        roehre([F([0, -9]), F([0, 4])], 1.8 * s, '#e3e9ec', 'rgba(58,72,82,.8)', .35);
        const LR = LUNGE_R.map(F), LL = LUNGE_L.map(F); lungenGewebe(LR, ausdehnung(LR), { saat: 3, teer: t }); lungenGewebe(LL, ausdehnung(LL), { saat: 5, teer: t });
        for (const [k, P] of Object.entries(SPALT)) { c.save(); pfad(c, k[0] === 'r' ? LR : LL, true); c.clip(); pfad(c, P.map(F)); c.strokeStyle = 'rgba(80,25,40,.6)'; c.lineWidth = 1.6; c.stroke(); c.restore(); }
        c.save(); c.lineCap = 'round'; for (const e of BRONCHIEN.aeste) { if (e.tiefe > 1) continue; const a = F(e.a), b = F(e.b); c.strokeStyle = 'rgba(240,236,236,.7)'; c.lineWidth = Math.max(1, e.w * s * .7); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } c.restore();
        for (const hb of BRONCHIEN.haupt) roehre(kurve(hb.P, false, 4).map(F), hb.w * s, '#e8edf0', 'rgba(58,72,82,.8)', .35);
        M.text(c, titel, cx, oy + 24 * s, { stufe: 'titel', al: 'center', k: kt }); };
      paar(175, 0, 'Nichtraucher'); paar(485, teer, jahre ? 'Raucher, ' + jahre + ' Jahre' : 'Raucher (0 Jahre)');
      // Lupe: Lungenbläschen gesund / zerstört (Lungenblähung)
      /* Lupe wie ein gefärbter Gewebeschnitt: helle Lufträume, rosa Wände; bei Lungenblähung reißen Wände ein und Bläschen verschmelzen */
      const lupe = (x, y, r, kaputt, t) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#c98289'; c.fill(); c.clip(); const zf = L.zufall(7), n = 48;
        for (let i = 0; i < n; i++) { const w = i * 2.39996, rr = r * Math.sqrt((i + .5) / n) * 1.08, ar = 10.5 + zf() * 2.5, px = x + Math.cos(w) * rr, py = y + Math.sin(w) * rr, gross = zf() < kaputt * .32;
          c.fillStyle = '#fbf1ef'; c.beginPath(); c.ellipse(px, py, gross ? ar * 1.65 : ar, gross ? ar * 1.4 : ar * .9, zf() * 3, 0, 7); c.fill(); }
        if (kaputt) { c.strokeStyle = 'rgba(190,120,128,.9)'; c.lineWidth = 1.4; const zk = L.zufall(5); for (let i = 0; i < 9 * kaputt; i++) { const px = x + (zk() - .5) * 1.6 * r, py = y + (zk() - .5) * 1.6 * r; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (zk() - .5) * 14, py + (zk() - .5) * 14); c.stroke(); } } /* Reste zerrissener Wände */
        if (t) { const zt = L.zufall(3); for (let i = 0; i < 90 * t; i++) { c.fillStyle = 'rgba(30,26,22,.75)'; c.beginPath(); c.arc(x + (zt() - .5) * 2 * r, y + (zt() - .5) * 2 * r, 1 + zt() * 2, 0, 7); c.fill(); } }
        c.restore(); c.strokeStyle = M.farbe('text'); c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
      lupe(175, 556, 78, 0, 0); lupe(485, 556, 78, ss(8, 35, jahre), teer);
      M.text(c, 'Lungenbläschen, vergrößert', 175, 656, { stufe: 'hinweis', al: 'center', k: kt }); M.text(c, jahre >= 15 ? 'Wände zerstört: weniger Oberfläche' : jahre ? 'Teer lagert sich ab' : 'Lungenbläschen, vergrößert', 485, 656, { stufe: 'hinweis', al: 'center', k: kt });
      const teerG = 73 * jahre; M.text(c, 'Teer: höchstens 10 mg je Zigarette (EU-Höchstwert). Bei 20 Stück am Tag', 40, 698, { stufe: 'hinweis', k: kt });
      M.text(c, 'sind das bis zu 73 g im Jahr' + (jahre > 1 ? ', in ' + jahre + ' Jahren bis zu ' + (teerG >= 1000 ? z(teerG / 1000, 1) + ' kg' : teerG + ' g') : '') + ' – eingeatmet mit dem Rauch.', 40, 718, { stufe: 'hinweis', k: kt });
      // Flimmerhärchen
      const K2 = M.karte(c, 660, 56, 570, 330, { titel: 'Flimmerhärchen in den Bronchien', k: kt });
      const fl = (x0, w, kaputt) => { const y0 = 258, ch = 62; c.save(); c.beginPath(); c.rect(x0, 96, w, 280); c.clip();
        for (let x = x0; x < x0 + w; x += 34) { const g = c.createLinearGradient(0, y0, 0, y0 + ch); g.addColorStop(0, '#f2c9c3'); g.addColorStop(1, '#d29a94'); c.fillStyle = g; c.fillRect(x + 1, y0, 32, ch); c.strokeStyle = 'rgba(120,50,60,.5)'; c.strokeRect(x + 1, y0, 32, ch);
          c.fillStyle = '#9a5a86'; c.beginPath(); c.ellipse(x + 17, y0 + ch * .62, 7, 11, 0, 0, 7); c.fill(); }
        const sch = kaputt ? 70 : 34, sy = y0 - (kaputt ? 12 : 30) - sch; c.fillStyle = kaputt ? 'rgba(190,170,110,.55)' : 'rgba(205,215,190,.45)'; c.fillRect(x0, sy, w, sch); /* Schleim */
        c.strokeStyle = 'rgba(120,90,60,.4)'; c.beginPath(); c.moveTo(x0, sy); c.lineTo(x0 + w, sy); c.stroke();
        const zf = L.zufall(4); for (let i = 0; i < 14; i++) { const vx = kaputt ? 0 : zeit * 22, x = x0 + ((zf() * w + vx) % w), y = sy + 6 + zf() * (sch - 12); c.fillStyle = kaputt && i % 2 ? 'rgba(30,25,20,.85)' : 'rgba(90,80,70,.75)'; c.beginPath(); c.arc(x, y, 2 + zf() * 2.5, 0, 7); c.fill(); }
        c.strokeStyle = kaputt ? 'rgba(140,90,90,.8)' : 'rgba(160,80,90,.9)'; c.lineWidth = 1.5; c.lineCap = 'round';
        for (let x = x0 + 3; x < x0 + w; x += 4) { if (kaputt && zf() < .55) continue; const ph = kaputt ? .3 : Math.sin(zeit * 9 - x * .09), l = kaputt ? 10 + zf() * 8 : 26;
          c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + ph * 6, y0 - l * .55, x + ph * 12 + (kaputt ? zf() * 4 : 0), y0 - l); c.stroke(); }
        c.restore(); };
      fl(K2.ix, 255, false); fl(K2.ix + 275, 255, true);
      M.text(c, 'Nichtraucher', K2.ix, K2.iy + 4, { stufe: 'schild', k: kt }); M.text(c, 'Raucher', K2.ix + 275, K2.iy + 4, { stufe: 'schild', k: kt });
      M.text(c, 'Härchen schlagen: Schleim mit', K2.ix, 342, { stufe: 'hinweis', k: kt }); M.text(c, 'Staub wandert zum Rachen.', K2.ix, 360, { stufe: 'hinweis', k: kt });
      M.text(c, 'Härchen gelähmt und zerstört:', K2.ix + 275, 342, { stufe: 'hinweis', k: kt }); M.text(c, 'Schleim bleibt → Raucherhusten.', K2.ix + 275, 360, { stufe: 'hinweis', k: kt });
      // Fakten
      const K3 = M.karte(c, 660, 402, 570, 344, { titel: 'Was im Zigarettenrauch steckt', text: 'Mehr als 5000 Stoffe, rund 90 davon können Krebs auslösen. Teer setzt sich in Bronchien und Lungenbläschen ab. Nikotin macht abhängig und verengt die Blutgefäße. Kohlenstoffmonoxid besetzt die roten Blutkörperchen etwa 200- bis 300-mal fester als Sauerstoff – das Blut transportiert weniger Sauerstoff. Rauchen ist die Hauptursache für Lungenkrebs. Auch Passivrauchen schadet.', k: kt });
      c.save(); c.font = M.schrift('text', kt); c.fillStyle = M.farbe('text'); M.umbruch(c, 'Aufhören lohnt sich: Die Flimmerhärchen erholen sich innerhalb einiger Monate. Nach 10 Jahren ist das Lungenkrebsrisiko etwa halb so hoch wie bei Rauchern (WHO).', K3.ix, K3.iy + 12 * kt, K3.ib, 20 * kt); c.restore();
      c.restore();
      M.status(c, jahre ? 'Raucher seit ' + jahre + ' Jahren (20 Zigaretten am Tag)' : 'Stelle die Jahre ein.', 'Richtwerte: DKFZ Tabakatlas 2020, EU-Tabakrichtlinie 2014/40/EU', { k: kt });
      void dt;
    }

    // ---------- Hauptschleife ----------
    v.loop(dt => {
      const W = C.w, H = C.h; c.clearRect(0, 0, W, H);
      tr.u = Math.min(W / 1250, H / 770); tr.ox = (W - 1250 * tr.u) / 2; tr.oy = (H - 770 * tr.u) / 2; if (ansicht === 'atemwege' || ansicht === 'bewegung') tr.oy = 0;
      if (laeuft) { zeit += dt; phase = (phase + dt / periode()) % 1; }
      if (ansicht === 'atemwege') { /* ohne Atmen ändert sich nichts: einmal zeichnen, danach aus dem Speicher (schont das Smartboard) */
        if (atmenV) { atemwegeZeichnen(W, H); aKey = ''; }
        else { const d = devicePixelRatio || 1, key = [Math.round(W), Math.round(H), L.dunkel(), rippenZeigen, gewaehlt, d, innerWidth].join('|');
          if (key !== aKey || !aBild) { aBild = aBild || document.createElement('canvas'); aBild.width = Math.max(1, Math.round(W * d)); aBild.height = Math.max(1, Math.round(H * d));
            const haupt = c; c = aBild.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); try { atemwegeZeichnen(W, H); } finally { c = haupt; } aKey = key; }
          c.drawImage(aBild, 0, 0, W, H); } }
      else if (ansicht === 'bewegung') bewegungZeichnen(W, H); else if (ansicht === 'glocke') glockeZeichnen(W, H, laeuft ? dt : 0);
      else if (ansicht === 'blaeschen') blaeschenZeichnen(W, H, laeuft ? dt : 0); else if (ansicht === 'luft') luftZeichnen(W, H, laeuft ? dt : 0); else if (ansicht === 'frequenz') frequenzZeichnen(W, H, laeuft ? dt : 0); else rauchenZeichnen(W, H, dt);
    });
    // Tippen und Ziehen
    v.zeiger(C.cv, {
      down(p) { if (ansicht === 'glocke' && GL.knauf) { const x = (p.x - tr.ox) / tr.u, y = (p.y - tr.oy) / tr.u; if (Math.hypot(x - GL.knauf[0], y - GL.knauf[1]) < 60 || (Math.abs(x - GL.cx) < GL.R && Math.abs(y - GL.rimY - mem * 62) < 40)) { ziehen = true; auto = false; zeigeReg(); } return; }
        if (ansicht !== 'atemwege') return;
        for (const l of labelBoxen) if (l.box && p.x >= l.box.x - 6 && p.x <= l.box.x + l.box.w + 6 && p.y >= l.box.y - 6 && p.y <= l.box.y + l.box.h + 6) { waehle(l.key); return; }
        const s = 14.5 * tr.u, x = (p.x - tr.ox - 445 * tr.u) / s, y = (p.y - tr.oy - 16.5 * 14.5 * tr.u) / s; waehle(treffer(x, y)); },
      move(p) { if (ziehen) { const y = (p.y - tr.oy) / tr.u; mem = L.clamp((y - 13 - GL.rimY) / 62, -.35, 1); } },
      up() { ziehen = false; } });
    const treffer = (x, y) => {
      if (Math.abs(x) < 2.8 && y > -13.4 && y < -7.4) return 'kehlkopf';
      if (Math.abs(x) < 1.3 && y >= -7.4 && y < 4) return 'luftroehre';
      if (BRONCHIEN.haupt.some(hb => hb.P.some((p, i) => i && abstandStrecke(x, y, hb.P[i - 1], p) < .9))) return 'bronchien';
      if (rippenZeigen) { if (x > -1.9 && x < 1.9 && y > 0 && y < 18.4 && innen(BRUSTBEIN, x, y)) return 'brustbein'; if (y < -.2 && y > -3 && Math.abs(x) > 2 && Math.abs(x) < 17.5 && Math.abs(y - lin(SCHLUESSEL, Math.abs(x))) < .8) return 'schluesselbein'; }
      if (x > 1.85 && x < 5.8 && y > 9.4 && y < 15.6 && !innen(LUNGE_L, x, y) && innen(HERZ, x, y)) return 'herz';
      const lp = lappenVon(x, y); if (lp) return lp;
      if (innen(HERZ, x, y)) return 'herz';
      if (y > zwY(x) - .2 && y < zwY(x) + 1.2 && Math.abs(x) < 15) return 'zwerchfell';
      if (innen(LEBER, x, y)) return 'leber';
      if (rippenZeigen && Math.abs(x) > 8 && Math.abs(x) < 15.6 && y > -2 && y < 26) return 'rippen';
      return null; };
    const waehle = k => { gewaehlt = k; if (k) besucht.add(k); v.aktualisiere(); };

    // ---------- Regler ----------
    const ANSICHTEN = [['atemwege', '🫁 Atemwege'], ['bewegung', '↕ Bauch-/Brustatmung'], ['glocke', '🔔 Glockenmodell'], ['blaeschen', '🔬 Lungenbläschen'], ['luft', '💨 Ein-/Ausatemluft'], ['frequenz', '🏃 Atemfrequenz'], ['rauchen', '🚭 Rauchen']];
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'atemwege') reg.append(v.wahl([['an', '🦴 mit Brustkorb'], ['aus', 'ohne Brustkorb']], rippenZeigen ? 'an' : 'aus', w => { rippenZeigen = w === 'an'; if (!rippenZeigen && ['rippen', 'brustbein', 'schluesselbein'].includes(gewaehlt)) gewaehlt = null; }),
        v.knopf(atmenV ? '⏸ Atmen anhalten' : '▶ Atmen', () => { atmenV = !atmenV; zeigeReg(); }), v.text('Tippe auf Organe oder Beschriftungen. Die Atemwege scheinen durch das Lungengewebe hindurch. Gestrichelte Linien in der Lunge = Lappenspalten.'));
      if (ansicht === 'bewegung') reg.append(v.wahl([['bauch', 'Bauchatmung'], ['brust', 'Brustatmung'], ['beide', 'beides zusammen']], modus, w => { modus = w; }), v.wahl([['ruhig', 'ruhig'], ['tief', 'tief']], tiefe, w => { tiefe = w; }),
        v.knopf(laeuft ? '⏸ Anhalten' : '▶ Weiter', () => { laeuft = !laeuft; zeigeReg(); }), v.text('Beobachte Zwerchfell, Rippen, Brustbein und Bauchdecke. Die Bewegung ist bei „tief“ so groß wie bei tiefer Einatmung.'));
      if (ansicht === 'glocke') reg.append(v.knopf(auto ? '⏸ Automatisch aus' : '▶ Automatisch atmen', () => { auto = !auto; zeigeReg(); }), v.wahl([['dicht', 'Glocke dicht'], ['leck', 'Loch in der Glocke']], leck ? 'leck' : 'dicht', w => { leck = w === 'leck'; }),
        v.text('Ziehe am Knauf unter der Gummihaut nach unten und lass los. Du kannst die Gummihaut auch etwas nach oben drücken.'));
      if (ansicht === 'blaeschen') reg.append(v.knopf(laeuft ? '⏸ Anhalten' : '▶ Weiter', () => { laeuft = !laeuft; zeigeReg(); }), v.text('Die Teilchen bewegen sich ungeordnet. Insgesamt wandern mehr Sauerstoffteilchen dorthin, wo wenig Sauerstoff ist (ins Blut) – und mehr Kohlenstoffdioxid in die Luft. Das nennt man Diffusion.'));
      if (ansicht === 'luft') reg.append(h('div', { class: 'reihe' }, v.knopf('💨 Ausatemluft einblasen', () => { blasen.b = 3; getestet.add('b'); }), v.knopf('🫧 Raumluft einpressen', () => { blasen.a = 3; getestet.add('a'); })), v.knopf('↺ Frisches Kalkwasser', () => { trueb = { a: 0, b: 0 }; }),
        v.text('Sicherheit: Schutzbrille tragen. Nur hineinblasen, niemals ansaugen. Kalkwasser reizt Augen und Haut stark.'));
      if (ansicht === 'frequenz') reg.append(v.wahl(Object.entries(BEL).map(([k, b]) => [k, b[0]]), belastung, w => { belastung = w; }), v.knopf('⏱ 30 s zählen', () => { zaehl = { t: 0, n: 0 }; gezaehlt = null; }),
        v.text('Mitmachen: Zähle deine eigenen Atemzüge 30 s lang in Ruhe – dann nach 1 Minute Hampelmann. Vergleiche.'));
      if (ansicht === 'rauchen') reg.append(v.slider({ label: 'Jahre geraucht (20 Zigaretten am Tag)', min: 0, max: 40, step: 1, wert: jahre, einheit: 'Jahre', onInput: w => { jahre = w; } }),
        v.text('Sachlich: Die Darstellung zeigt typische Veränderungen. Wie stark sie sind, ist von Mensch zu Mensch verschieden.'));
    };
    const wahlAnsicht = v.wahl(ANSICHTEN, ansicht, w => { ansicht = w; besucht.add(w); laeuft = true; gewaehlt = null; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), wahlAnsicht, v.titel('Bedienung'), reg,
      v.text('Weiterführend: Herz und Kreislauf im Versuch „Herz, Kreislauf und Puls“, Blutgefäße im Versuch „Blutgefäße“.'));
    zeigeReg();

    v.schritte([
      { text: 'Folge dem <b>Weg der Luft</b>: Tippe Kehlkopf, Luftröhre und Bronchien an.', ziel: 'Kehlkopf, Luftröhre und Bronchien antippen.', pruef: () => ['kehlkopf', 'luftroehre', 'bronchien'].every(k => besucht.has(k)) },
      { text: 'Zähle die <b>Lungenlappen</b>: Tippe jeden Lappen an. Warum hat der linke Lungenflügel nur zwei?', ziel: 'Alle fünf Lappen antippen.', tipp: 'Links braucht das Herz Platz – dort liegt die Herzbucht.', pruef: () => ['r-ol', 'r-ml', 'r-ul', 'l-ol', 'l-ul'].every(k => besucht.has(k)) },
      { text: 'Vergleiche <b>Bauchatmung</b> und <b>Brustatmung</b>. Was bewegt sich jeweils?', ziel: 'Beide Atemarten ansehen.', pruef: () => gesehen.has('bauch') && gesehen.has('brust') },
      { text: 'Ziehe beim <b>Glockenmodell</b> an der Gummihaut. Welcher Körperteil entspricht der Gummihaut?', ziel: 'Die Luftballons fast ganz füllen.', pruef: () => maxBall > .85 },
      { text: 'Bohre ein <b>Loch</b> in die Glocke und ziehe erneut. Was passiert mit den Ballons?', ziel: 'Mit Loch an der Gummihaut ziehen.', tipp: 'So ist es, wenn Luft in den Spalt zwischen Lunge und Brustwand gerät: Die Lunge fällt zusammen.', pruef: () => leckGetestet },
      { text: 'Beobachte den <b>Gasaustausch</b> in den Lungenbläschen. In welche Richtung wandern O₂ und CO₂?', pruef: () => besucht.has('blaeschen') && gasZeit > 6 },
      { text: 'Mache die <b>Kalkwasserprobe</b> mit Einatemluft und mit Ausatemluft.', ziel: 'Beide Proben durchführen.', pruef: () => getestet.has('a') && getestet.has('b') && trueb.b > .5 },
      { text: 'Vergleiche die <b>Atemfrequenz</b> in Ruhe und beim Sprint. Zähle 30 s lang mit.', ziel: 'Ruhe und Sprint ansehen.', pruef: () => belGesehen.has('ruhe') && belGesehen.has('sprint') },
      { text: 'Sieh dir an, wie <b>Rauchen</b> Lunge und Flimmerhärchen verändert.', pruef: () => besucht.has('rauchen') }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['Gas', 'Einatemluft', 'Ausatemluft'], [['Stickstoff', '78 %', '78 %'], ['Sauerstoff', '21 %', '16 %'], ['Kohlenstoffdioxid', '0,04 %', '4 %'], ['Edelgase', '≈ 1 %', '≈ 1 %'], ['Wasserdampf', 'wechselnd', 'gesättigt (≈ 6 %)']]),
      v.tabelle(['Belastung', 'Atemfrequenz', 'je Atemzug', 'pro Minute'], Object.values(BEL).map(([n, f, vt]) => [n, f + ' /min', z(vt, 1) + ' L', z(f * vt, 0) + ' L'])),
      v.merke('Weg der Luft:', 'Nase (Luft wird gereinigt, angefeuchtet, erwärmt) oder Mund → Rachen → Kehlkopf → Luftröhre → Bronchien → Bronchiolen → Lungenbläschen. Der rechte Lungenflügel hat drei Lappen, der linke zwei (Herzbucht).'),
      v.merke('Atembewegungen:', 'Bauchatmung: Das Zwerchfell zieht sich zusammen und flacht ab. Brustatmung: Zwischenrippenmuskeln heben die Rippen. Beides vergrößert den Brustraum, der Druck in der Lunge sinkt und Luft strömt ein. Beim Ausatmen wird der Brustraum wieder kleiner.'),
      v.merke('Glockenmodell:', 'Glocke = Brustkorb, Y-Rohr = Luftröhre und Bronchien, Ballons = Lungenflügel, Gummihaut = Zwerchfell. Grenzen: Die Glocke ist starr (keine Brustatmung), die Ballons sind viel einfacher gebaut als die Lunge. Ist die Glocke undicht, füllen sich die Ballons nicht – so wie die Lunge zusammenfällt, wenn Luft zwischen Lunge und Brustwand gelangt.'),
      v.merke('Gasaustausch:', 'In den rund 300 Millionen Lungenbläschen (zusammen etwa 100 m²) liegen Luft und Blut nur etwa 0,5 µm auseinander. Sauerstoff diffundiert ins Blut und wird von den roten Blutkörperchen gebunden, Kohlenstoffdioxid diffundiert aus dem Blut in die Luft und wird ausgeatmet.'),
      v.merke('Nachweis:', 'Kalkwasser wird durch Kohlenstoffdioxid milchig-trüb. Ausatemluft trübt es schnell, Einatemluft kaum. Sicherheit: Schutzbrille, nur hineinblasen.'),
      v.merke('Gesundheit:', 'Rauch lähmt und zerstört die Flimmerhärchen, Teer lagert sich in der Lunge ab, Lungenbläschen können zerstört werden. Rauchen ist die Hauptursache für Lungenkrebs.')]);
    v.intern = { zustand: () => ({ ansicht, gewaehlt, besucht: [...besucht], modus, tiefe, phase, mem, vBall, leck, trueb: { ...trueb }, belastung, fJetzt, jahre }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; besucht.add(o.ansicht); wahlAnsicht.setze(o.ansicht); zeigeReg(); } if ('gewaehlt' in o) waehle(o.gewaehlt); if (o.modus) modus = o.modus; if (o.tiefe) tiefe = o.tiefe; if (o.phase != null) { phase = o.phase; laeuft = false; }
        if (o.mem != null) { mem = o.mem; ziehen = true; } if (o.leck != null) leck = !!o.leck; if (o.auto != null) auto = !!o.auto; if (o.trueb) trueb = Object.assign(trueb, o.trueb); if (o.blasen) blasen = Object.assign(blasen, o.blasen);
        if (o.belastung) belastung = o.belastung; if (o.f != null) fJetzt = o.f; if (o.vt != null) vtJetzt = o.vt; if (o.jahre != null) jahre = o.jahre; if (o.rippen != null) rippenZeigen = !!o.rippen; if (o.atmen != null) atmenV = !!o.atmen; if (o.laeuft != null) laeuft = !!o.laeuft; if (o.zeit != null) zeit = o.zeit; zeigeReg(); } };
  }
});
})();
