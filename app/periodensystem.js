// Digitales Labor – Periodensystem der Elemente: Hauptgruppen ausführlich, Nebengruppen kompakt.
// Antippen zeigt Symbol, Name, Ordnungszahl, Atommasse, Schalenbesetzung, Metall/Halbmetall/Nichtmetall, Aggregatzustand bei 20 °C
// und für 22 bekannte Elemente ein gezeichnetes, fotoähnliches Stoffbild. Dazu Trends (Atomradius, Metallcharakter), Elementfamilien
// (Alkalimetalle mit Wasser, Halogene, Edelgase) und ein Zuordnungsquiz. Der Bau des Atoms steht in „atombau“ (chemie2.js) – hier nur verlinkt.
// Quellen der Richtwerte (gerundet):
//   Atommassen: IUPAC, Standard Atomic Weights (2021), gekürzt; [ ] = Massenzahl des langlebigsten Isotops.
//   Atomradien: Kovalenzradien nach B. Cordero u. a., Dalton Trans. 2008, 2832–2838 (pm); Mn, Fe, Co: Low-Spin-Werte; Edelgase dort geschätzt.
//   Schmelz-/Siedetemperaturen: CRC Handbook of Chemistry and Physics (97. Aufl.), auf ganze °C gerundet.
//   Schalenbesetzung aus der Elektronenkonfiguration im Grundzustand (NIST Atomic Spectra Database); ab Z = 104 berechnet (vorhergesagt).
//   Einteilung wie in Schulbüchern: Halbmetalle B, Si, Ge, As, Sb, Te, At; Aggregatzustand bei 20 °C und 1013 hPa.
//   Alkalimetalle mit Wasser, Halogene, Edelgase: Beobachtungen aus Standard-Schulversuchen (Lehrerversuche), Leuchtfarben der Gasentladungsröhren.
'use strict';
(function () {
const h = L.h, M = L.mal;

// [Z Symbol Name Masse Gruppe Periode Art Zustand Schalen Radius]  Art: m Metall, h Halbmetall, n Nichtmetall, e Edelgas, u künstlich/kaum bekannt
const ROH = `1 H Wasserstoff 1,008 1 1 n g 1 31
2 He Helium 4,003 18 1 e g 2 28
3 Li Lithium 6,94 1 2 m f 2.1 128
4 Be Beryllium 9,012 2 2 m f 2.2 96
5 B Bor 10,81 13 2 h f 2.3 84
6 C Kohlenstoff 12,011 14 2 n f 2.4 76
7 N Stickstoff 14,007 15 2 n g 2.5 71
8 O Sauerstoff 15,999 16 2 n g 2.6 66
9 F Fluor 18,998 17 2 n g 2.7 57
10 Ne Neon 20,180 18 2 e g 2.8 58
11 Na Natrium 22,990 1 3 m f 2.8.1 166
12 Mg Magnesium 24,305 2 3 m f 2.8.2 141
13 Al Aluminium 26,982 13 3 m f 2.8.3 121
14 Si Silicium 28,085 14 3 h f 2.8.4 111
15 P Phosphor 30,974 15 3 n f 2.8.5 107
16 S Schwefel 32,06 16 3 n f 2.8.6 105
17 Cl Chlor 35,45 17 3 n g 2.8.7 102
18 Ar Argon 39,95 18 3 e g 2.8.8 106
19 K Kalium 39,098 1 4 m f 2.8.8.1 203
20 Ca Calcium 40,078 2 4 m f 2.8.8.2 176
21 Sc Scandium 44,956 3 4 m f 2.8.9.2 170
22 Ti Titan 47,867 4 4 m f 2.8.10.2 160
23 V Vanadium 50,942 5 4 m f 2.8.11.2 153
24 Cr Chrom 51,996 6 4 m f 2.8.13.1 139
25 Mn Mangan 54,938 7 4 m f 2.8.13.2 139
26 Fe Eisen 55,845 8 4 m f 2.8.14.2 132
27 Co Cobalt 58,933 9 4 m f 2.8.15.2 126
28 Ni Nickel 58,693 10 4 m f 2.8.16.2 124
29 Cu Kupfer 63,546 11 4 m f 2.8.18.1 132
30 Zn Zink 65,38 12 4 m f 2.8.18.2 122
31 Ga Gallium 69,723 13 4 m f 2.8.18.3 122
32 Ge Germanium 72,630 14 4 h f 2.8.18.4 120
33 As Arsen 74,922 15 4 h f 2.8.18.5 119
34 Se Selen 78,971 16 4 n f 2.8.18.6 120
35 Br Brom 79,904 17 4 n l 2.8.18.7 120
36 Kr Krypton 83,798 18 4 e g 2.8.18.8 116
37 Rb Rubidium 85,468 1 5 m f 2.8.18.8.1 220
38 Sr Strontium 87,62 2 5 m f 2.8.18.8.2 195
39 Y Yttrium 88,906 3 5 m f 2.8.18.9.2 190
40 Zr Zirconium 91,224 4 5 m f 2.8.18.10.2 175
41 Nb Niob 92,906 5 5 m f 2.8.18.12.1 164
42 Mo Molybdän 95,95 6 5 m f 2.8.18.13.1 154
43 Tc Technetium [98] 7 5 m f 2.8.18.13.2 147
44 Ru Ruthenium 101,07 8 5 m f 2.8.18.15.1 146
45 Rh Rhodium 102,91 9 5 m f 2.8.18.16.1 142
46 Pd Palladium 106,42 10 5 m f 2.8.18.18 139
47 Ag Silber 107,87 11 5 m f 2.8.18.18.1 145
48 Cd Cadmium 112,41 12 5 m f 2.8.18.18.2 144
49 In Indium 114,82 13 5 m f 2.8.18.18.3 142
50 Sn Zinn 118,71 14 5 m f 2.8.18.18.4 139
51 Sb Antimon 121,76 15 5 h f 2.8.18.18.5 139
52 Te Tellur 127,60 16 5 h f 2.8.18.18.6 138
53 I Iod 126,90 17 5 n f 2.8.18.18.7 139
54 Xe Xenon 131,29 18 5 e g 2.8.18.18.8 140
55 Cs Caesium 132,91 1 6 m f 2.8.18.18.8.1 244
56 Ba Barium 137,33 2 6 m f 2.8.18.18.8.2 215
57 La Lanthan 138,91 3 6 m f 2.8.18.18.9.2 207
72 Hf Hafnium 178,49 4 6 m f 2.8.18.32.10.2 175
73 Ta Tantal 180,95 5 6 m f 2.8.18.32.11.2 170
74 W Wolfram 183,84 6 6 m f 2.8.18.32.12.2 162
75 Re Rhenium 186,21 7 6 m f 2.8.18.32.13.2 151
76 Os Osmium 190,23 8 6 m f 2.8.18.32.14.2 144
77 Ir Iridium 192,22 9 6 m f 2.8.18.32.15.2 141
78 Pt Platin 195,08 10 6 m f 2.8.18.32.17.1 136
79 Au Gold 196,97 11 6 m f 2.8.18.32.18.1 136
80 Hg Quecksilber 200,59 12 6 m l 2.8.18.32.18.2 132
81 Tl Thallium 204,38 13 6 m f 2.8.18.32.18.3 145
82 Pb Blei 207,2 14 6 m f 2.8.18.32.18.4 146
83 Bi Bismut 208,98 15 6 m f 2.8.18.32.18.5 148
84 Po Polonium [209] 16 6 m f 2.8.18.32.18.6 140
85 At Astat [210] 17 6 h f 2.8.18.32.18.7 150
86 Rn Radon [222] 18 6 e g 2.8.18.32.18.8 150
87 Fr Francium [223] 1 7 m f 2.8.18.32.18.8.1 260
88 Ra Radium [226] 2 7 m f 2.8.18.32.18.8.2 221
89 Ac Actinium [227] 3 7 m f 2.8.18.32.18.9.2 215
104 Rf Rutherfordium [267] 4 7 u ? 2.8.18.32.32.10.2 0
105 Db Dubnium [268] 5 7 u ? 2.8.18.32.32.11.2 0
106 Sg Seaborgium [269] 6 7 u ? 2.8.18.32.32.12.2 0
107 Bh Bohrium [270] 7 7 u ? 2.8.18.32.32.13.2 0
108 Hs Hassium [269] 8 7 u ? 2.8.18.32.32.14.2 0
109 Mt Meitnerium [278] 9 7 u ? 2.8.18.32.32.15.2 0
110 Ds Darmstadtium [281] 10 7 u ? 2.8.18.32.32.16.2 0
111 Rg Roentgenium [282] 11 7 u ? 2.8.18.32.32.17.2 0
112 Cn Copernicium [285] 12 7 u ? 2.8.18.32.32.18.2 0
113 Nh Nihonium [286] 13 7 u ? 2.8.18.32.32.18.3 0
114 Fl Flerovium [289] 14 7 u ? 2.8.18.32.32.18.4 0
115 Mc Moscovium [290] 15 7 u ? 2.8.18.32.32.18.5 0
116 Lv Livermorium [293] 16 7 u ? 2.8.18.32.32.18.6 0
117 Ts Tenness [294] 17 7 u ? 2.8.18.32.32.18.7 0
118 Og Oganesson [294] 18 7 u ? 2.8.18.32.32.18.8 0`;
const E = ROH.split('\n').map(z => { const [Z, s, n, m, g, p, a, zu, sch, r] = z.trim().split(/\s+/); return { Z: +Z, s, n, m, g: +g, p: +p, a, zu, sch: sch.split('.').map(Number), r: +r }; });
const NZ = {}, NS = {}; E.forEach(e => { NZ[e.Z] = e; NS[e.s] = e; });
const RADIOAKTIV = new Set([43, 84, 85, 86, 87, 88, 89]);
const istHG = g => g <= 2 || g >= 13;
const HG = { 1: 'I', 2: 'II', 13: 'III', 14: 'IV', 15: 'V', 16: 'VI', 17: 'VII', 18: 'VIII' };
const FAM = { 1: 'Alkalimetalle', 2: 'Erdalkalimetalle', 13: 'Borgruppe', 14: 'Kohlenstoffgruppe', 15: 'Stickstoffgruppe', 16: 'Chalkogene', 17: 'Halogene', 18: 'Edelgase' };
const SCHALE = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
// Schmelz- und Siedetemperatur in °C (CRC, gerundet); Text statt Zahl = Besonderheit
const TEMP = { H: [-259, -253], He: ['nur unter Druck', -269], Li: [181, 1342], Be: [1287, 2469], B: [2076, 3927], C: ['sublimiert bei ≈ 3 640 °C'], N: [-210, -196], O: [-218, -183], F: [-220, -188], Ne: [-249, -246],
  Na: [98, 883], Mg: [650, 1090], Al: [660, 2519], Si: [1414, 3265], S: [115, 445], Cl: [-102, -34], Ar: [-189, -186], K: [63, 759], Ca: [842, 1484], Ti: [1668, 3287], Fe: [1538, 2862], Ni: [1455, 2913], Cu: [1085, 2562], Zn: [420, 907],
  Ga: [30, 2229], Br: [-7, 59], Kr: [-157, -153], Rb: [39, 688], Ag: [962, 2162], In: [157, 2072], Sn: [232, 2602], I: [114, 184], Xe: [-112, -108], Cs: [28, 671], W: [3422, 5555], Pt: [1768, 3825], Au: [1064, 2856],
  Hg: [-39, 357], Pb: [327, 1749], Rn: [-71, -62] };
const grad = t => (typeof t === 'number' ? String(t).replace('-', '−') + ' °C' : t);

// Stoffbilder: Titel, Beobachtung (nur, was man sieht oder misst)
const STOFF = {
  Li: ['Lithium unter Paraffinöl', 'Silbrig-graues, weiches Metall. Die Stücke schwimmen sogar auf dem Öl. An der Luft läuft Lithium schnell dunkelgrau an.'],
  Na: ['Natrium unter Paraffinöl', 'Weiches Metall, lässt sich mit dem Messer schneiden. Die frische Schnittfläche glänzt silbrig und wird an der Luft in Sekunden grau.'],
  K: ['Kalium unter Paraffinöl', 'Noch weicher als Natrium. Die Kruste ist grau, die Schnittfläche glänzt nur ganz kurz.'],
  Mg: ['Magnesiumband', 'Silbrig glänzendes, leichtes Metall. Angezündet verbrennt es mit grellweißem Licht.'],
  Al: ['Aluminiumblech und Aluminiumgrieß', 'Mattsilbernes, leichtes Metall, gut formbar. Frische Schnittkanten glänzen heller. Der Grieß ist ein graues Granulat.'],
  C: ['Graphit (Kohlenstoff)', 'Grauschwarz, metallisch glänzend, weich, färbt auf Papier ab. Graphit leitet den elektrischen Strom.'],
  Si: ['Silicium', 'Grau-bläulich glänzende, harte und spröde Stücke.'],
  P: ['Roter Phosphor', 'Dunkelrotes Pulver. Er steckt in der Reibfläche von Streichholzschachteln.'],
  S: ['Schwefel', 'Gelbe, spröde Kristalle und Pulver. Leitet den Strom nicht.'],
  Cl: ['Chlor im Standzylinder', 'Gelbgrünes, stechend riechendes, sehr giftiges Gas. Es sammelt sich unten, weil es schwerer als Luft ist.'],
  Br: ['Brom in einer Glasampulle', 'Dunkelrotbraune Flüssigkeit, darüber rotbrauner Dampf. Sehr giftig und ätzend.'],
  I: ['Iod auf einem Uhrglas', 'Grauschwarze, metallisch glänzende Kristallplättchen. Beim Erwärmen steigt violetter Dampf auf.'],
  Fe: ['Eisennägel und Eisenpulver', 'Grau glänzendes Metall, das vom Magneten angezogen wird. An feuchter Luft rostet es.'],
  Cu: ['Kupferblech und Kupferdraht', 'Rötlich glänzendes, weiches Metall. Kupfer leitet den Strom sehr gut.'],
  Zn: ['Zinkgranalien', 'Bläulich-graues Metall, an der Oberfläche matt.'],
  Ag: ['Silbergranalien', 'Weiß glänzendes Edelmetall. Silber leitet Strom und Wärme besser als jedes andere Metall.'],
  Au: ['Gold (kleiner Barren und Nugget)', 'Gelb glänzendes, schweres Edelmetall. Es bleibt an der Luft blank.'],
  Hg: ['Quecksilber auf einem Uhrglas', 'Silbrig glänzende Flüssigkeit, die kugelige Tropfen bildet. Die Dämpfe sind giftig.'],
  Pb: ['Bleiblock', 'Bläulich-graues, sehr weiches und schweres Metall. Frische Kratzer glänzen.'],
  He: ['Helium in einer Gasentladungsröhre', 'Farbloses Gas. Unter Hochspannung leuchtet es in der Röhre rosa-gelblich.'],
  Ne: ['Neon in einer Gasentladungsröhre', 'Farbloses Gas. Unter Hochspannung leuchtet es kräftig orangerot.'],
  Ar: ['Argon in einer Gasentladungsröhre', 'Farbloses Gas. Unter Hochspannung leuchtet es violett.']
};
const STOFF_ORDNUNG = ['Li', 'Na', 'K', 'Mg', 'Al', 'C', 'Si', 'P', 'S', 'Cl', 'Br', 'I', 'Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Hg', 'Pb', 'He', 'Ne', 'Ar'];
// Leuchtfarben in Gasentladungsröhren (Kern, Saum)
const GLUEH = { He: ['#fff1e6', '#ffb48c'], Ne: ['#ffd2b0', '#ff4a1c'], Ar: ['#f2e6ff', '#a474ff'], Kr: ['#ffffff', '#d9d3f2'], Xe: ['#eef1ff', '#7f95ff'] };

// ===================================================================== Zeichenhilfen für die Stoffbilder (wie Fotos: in beiden Designs gleich)
const mix = (a, b, t) => M.mischen(a, b, L.clamp(t, 0, 1));
const rnd = s => L.zufall(s);
const ellipse = (k, x, y, rx, ry, f) => { k.beginPath(); k.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, 7); k.fillStyle = f; k.fill(); };
const weich = (k, x, y, rx, ry, a) => { k.save(); k.translate(x, y); k.scale(1, ry / rx); const g = k.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .45})`); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.beginPath(); k.arc(0, 0, rx, 0, 7); k.fill(); k.restore(); };
const glanz = (k, x, y, r, a = .9) => { const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.35, `rgba(255,255,255,${a * .35})`); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); };
// Fotohintergrund: grauer Karton (Hohlkehle) mit weichem Licht oben links, oder dunkel für leuchtende Röhren
const fotoGrund = (k, w, hh, dunkel) => { const g = k.createLinearGradient(0, 0, 0, hh);
  if (dunkel) { g.addColorStop(0, '#0d1014'); g.addColorStop(1, '#1b1f25'); } else { g.addColorStop(0, '#858b92'); g.addColorStop(.55, '#b4b9be'); g.addColorStop(.62, '#bfc3c7'); g.addColorStop(1, '#9ea3a9'); }
  k.fillStyle = g; k.fillRect(0, 0, w, hh);
  const l = k.createRadialGradient(w * .32, hh * .25, 0, w * .32, hh * .25, Math.max(w, hh) * .8); l.addColorStop(0, dunkel ? 'rgba(90,100,120,.18)' : 'rgba(255,255,255,.32)'); l.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = l; k.fillRect(0, 0, w, hh);
  const v = k.createRadialGradient(w / 2, hh / 2, Math.min(w, hh) * .35, w / 2, hh / 2, Math.max(w, hh) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.32)'); k.fillStyle = v; k.fillRect(0, 0, w, hh); };
// Facettierter Brocken (Kristall, Metallstück): Dreiecksfacetten werden nach ihrer Lage zum Licht (oben links) hell oder dunkel
const brocken = (k, cx, cy, r, pal, seed, o = {}) => { const z = rnd(seed), n = o.n || 11, fl = o.flach || .72, pts = [];
  for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2 + (z() - .5) * .35, rr = r * (.72 + z() * .32); pts.push([cx + Math.cos(w) * rr, cy + Math.sin(w) * rr * fl - (Math.sin(w) > 0 ? 0 : r * .08)]); }
  pts.forEach(p => { if (p[1] > cy + r * fl * .55) p[1] = cy + r * fl * .55 + (p[1] - cy - r * fl * .55) * .3; }); /* unten abgeflacht: liegt auf */
  const sx = cx - r * .18 + (z() - .5) * r * .2, sy = cy - r * fl * .3; k.save();
  if (o.schatten !== false) weich(k, cx + r * .12, cy + r * fl * .62, r * 1.15, r * .28, .42);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2 - sx, my = (a[1] + b[1]) / 2 - sy, wl = Math.atan2(my, mx);
    let hell = .5 + .48 * Math.cos(wl - (-2.35)) + (z() - .5) * .25; if (my > 0) hell -= .18;
    k.beginPath(); k.moveTo(sx, sy); k.lineTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.closePath();
    const f = hell > .5 ? mix(pal[1], pal[2], (hell - .5) * 2) : mix(pal[0], pal[1], hell * 2); k.fillStyle = f; k.fill(); k.strokeStyle = M.alpha(pal[0], .35); k.lineWidth = .6; k.stroke();
    if (o.glanz && hell > .85) { k.save(); k.clip(); glanz(k, (sx + a[0] + b[0]) / 3, (sy + a[1] + b[1]) / 3, r * .32, o.glanz); k.restore(); } }
  if (o.innen) { k.save(); k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.clip(); o.innen(k, pts); k.restore(); }
  k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.strokeStyle = M.alpha(pal[0], .7); k.lineWidth = .9; k.stroke(); k.restore(); return pts; };
// glattes, rundliches Stück (Nugget, Granalie, Tropfen): Verlauf + Glanzpunkt + leichte Beulen
const klumpen = (k, cx, cy, r, pal, seed, o = {}) => { const z = rnd(seed), n = 9, fl = o.flach || .78, pts = [];
  for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2, rr = r * (.8 + z() * .26); pts.push([cx + Math.cos(w) * rr, cy + Math.sin(w) * rr * fl]); }
  if (o.schatten !== false) weich(k, cx + r * .15, cy + r * fl * .8, r * 1.1, r * .3, .45);
  k.save(); k.beginPath(); for (let i = 0; i <= n; i++) { const a = pts[i % n], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) k.moveTo(m[0], m[1]); else k.quadraticCurveTo(a[0], a[1], m[0], m[1]); } k.closePath();
  const g = k.createRadialGradient(cx - r * .38, cy - r * .45 * fl, r * .05, cx, cy, r * 1.05); g.addColorStop(0, pal[2]); g.addColorStop(.45, pal[1]); g.addColorStop(1, pal[0]); k.fillStyle = g; k.fill(); k.clip();
  if (o.spiegel) { /* Spiegelung der Umgebung: oben heller Raum, Mitte dunkler Horizont, unten heller Tisch – weich verlaufend */
    const sg = k.createLinearGradient(0, cy - r * fl, 0, cy + r * fl); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.42, 'rgba(255,255,255,0)'); sg.addColorStop(.52, 'rgba(25,30,36,.42)'); sg.addColorStop(.66, 'rgba(25,30,36,.12)'); sg.addColorStop(.85, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,.05)');
    k.fillStyle = sg; k.fillRect(cx - r * 1.2, cy - r * fl * 1.1, r * 2.4, r * fl * 2.2); }
  for (let i = 0; i < (o.beulen || 0); i++) { const bx = cx + (z() - .5) * r * 1.3, by = cy + (z() - .5) * r * fl * 1.3, br = r * (.12 + z() * .18); const bg = k.createRadialGradient(bx - br * .3, by - br * .3, 0, bx, by, br); bg.addColorStop(0, M.alpha(pal[2], .55)); bg.addColorStop(1, M.alpha(pal[0], 0)); k.fillStyle = bg; k.beginPath(); k.arc(bx, by, br, 0, 7); k.fill(); }
  glanz(k, cx - r * .4, cy - r * .42 * fl, r * (o.glanzR || .34), o.glanz == null ? .95 : o.glanz); if (o.glanz2) glanz(k, cx + r * .35, cy + r * .3 * fl, r * .14, o.glanz2);
  k.restore(); };
// Glaszylinder (fotoähnlich, feste Farben): Wände, Glanzstreifen, Rand
const glasWand = (k, x0, y0, w, hh, o = {}) => { k.save(); const g = k.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(40,55,70,.32)'); g.addColorStop(.08, 'rgba(255,255,255,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.04)'); g.addColorStop(.9, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(40,55,70,.36)');
  k.fillStyle = g; k.fillRect(x0, y0, w, hh); k.strokeStyle = 'rgba(30,40,52,.55)'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x0, y0 + hh); k.moveTo(x0 + w, y0); k.lineTo(x0 + w, y0 + hh); k.stroke();
  const sg = k.createLinearGradient(0, y0, 0, y0 + hh); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.15, 'rgba(255,255,255,.75)'); sg.addColorStop(.8, 'rgba(255,255,255,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); k.strokeStyle = sg; k.lineWidth = Math.max(1.5, w * .035); k.beginPath(); k.moveTo(x0 + w * .13, y0 + hh * .06); k.lineTo(x0 + w * .13, y0 + hh * .94); k.stroke();
  k.lineWidth = Math.max(1, w * .012); k.globalAlpha = .6; k.beginPath(); k.moveTo(x0 + w * .86, y0 + hh * .1); k.lineTo(x0 + w * .86, y0 + hh * .7); k.stroke(); k.restore(); };
const glasRand = (k, cx, y, rx, ry) => { k.save(); k.strokeStyle = 'rgba(255,255,255,.75)'; k.lineWidth = 2; k.beginPath(); k.ellipse(cx, y, rx, ry, 0, 0, Math.PI); k.stroke(); k.strokeStyle = 'rgba(30,40,52,.5)'; k.lineWidth = 1; k.beginPath(); k.ellipse(cx, y, rx, ry, 0, Math.PI, 2 * Math.PI); k.stroke(); k.restore(); };
// Uhrglas (flache Glasschale) von schräg oben; liefert die y-Mitte der Mulde
const uhrglas = (k, cx, cy, rx) => { const ry = rx * .26; weich(k, cx + rx * .06, cy + ry * 1.05, rx * 1.05, ry * .55, .35);
  k.save(); k.beginPath(); k.ellipse(cx, cy, rx, ry, 0, 0, 7); const g = k.createRadialGradient(cx - rx * .3, cy - ry * .4, 0, cx, cy, rx); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.7, 'rgba(210,225,235,.12)'); g.addColorStop(1, 'rgba(60,80,95,.3)'); k.fillStyle = g; k.fill();
  k.strokeStyle = 'rgba(255,255,255,.8)'; k.lineWidth = 1.6; k.beginPath(); k.ellipse(cx, cy, rx, ry, 0, Math.PI * .05, Math.PI * .95); k.stroke(); k.strokeStyle = 'rgba(40,55,70,.5)'; k.lineWidth = 1; k.beginPath(); k.ellipse(cx, cy, rx, ry, 0, Math.PI, 2 * Math.PI); k.stroke();
  k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = 2.5; k.beginPath(); k.ellipse(cx, cy, rx * .86, ry * .8, 0, Math.PI * 1.12, Math.PI * 1.42); k.stroke(); k.restore(); return cy; };
// Pulverhaufen aus vielen Körnchen
const pulver = (k, cx, cy, rx, ry, pal, seed, n) => { const z = rnd(seed); weich(k, cx + rx * .1, cy + ry * .15, rx * 1.1, ry * .4, .35);
  k.save(); k.beginPath(); k.moveTo(cx - rx, cy); k.bezierCurveTo(cx - rx * .55, cy - ry * .95, cx + rx * .45, cy - ry * 1.05, cx + rx, cy); k.ellipse(cx, cy, rx, ry * .22, 0, 0, Math.PI); k.closePath();
  const g = k.createLinearGradient(cx - rx, cy - ry, cx + rx * .6, cy + ry * .2); g.addColorStop(0, pal[2]); g.addColorStop(.5, pal[1]); g.addColorStop(1, pal[0]); k.fillStyle = g; k.fill(); k.clip();
  for (let i = 0; i < n; i++) { const x = cx + (z() - .5) * 2 * rx, y = cy - ry + z() * ry * 1.25, t = z(); k.fillStyle = t < .3 ? M.alpha(pal[0], .7) : t > .8 ? M.alpha(pal[2], .8) : M.alpha(pal[1], .6); k.fillRect(x, y, 1.3, 1.3); }
  k.restore(); };
// Metall-Verlauf quer (für Bleche, Barren)
const lin = (k, x0, y0, x1, y1, st) => { const g = k.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
// Gasentladungsröhre (Spektralröhre) senkrecht, leuchtend
const roehre = (k, cx, y0, y1, b, gl, t = 0) => { const kap = b * .22, x0 = cx - b / 2, mid0 = y0 + (y1 - y0) * .26, mid1 = y1 - (y1 - y0) * .26;
  M.leuchten(k, cx, (y0 + y1) / 2, (y1 - y0) * .36, M.rgb(gl[1]), .2 + .015 * Math.sin(t * 50));
  for (const [ya, yb] of [[y0, mid0], [mid1, y1]]) { const gg = k.createLinearGradient(x0, 0, x0 + b, 0); gg.addColorStop(0, 'rgba(160,180,200,.28)'); gg.addColorStop(.5, M.alpha(gl[1], .35)); gg.addColorStop(1, 'rgba(160,180,200,.3)'); k.fillStyle = gg; L.rr(k, x0, ya, b, yb - ya, b * .4); k.fill(); k.strokeStyle = 'rgba(220,230,240,.45)'; k.lineWidth = 1; k.stroke(); }
  /* Kapillare */
  const kg = k.createLinearGradient(cx - kap * 2, 0, cx + kap * 2, 0); kg.addColorStop(0, M.alpha(gl[1], 0)); kg.addColorStop(.3, M.alpha(gl[1], .85)); kg.addColorStop(.5, gl[0]); kg.addColorStop(.7, M.alpha(gl[1], .85)); kg.addColorStop(1, M.alpha(gl[1], 0));
  k.fillStyle = kg; k.fillRect(cx - kap * 2, mid0 - 2, kap * 4, mid1 - mid0 + 4); k.strokeStyle = 'rgba(220,230,240,.35)'; k.lineWidth = 1; k.strokeRect(cx - kap * .9, mid0, kap * 1.8, mid1 - mid0);
  /* Elektroden-Kappen aus Metall */
  for (const [ya, s] of [[y0, -1], [y1, 1]]) { k.fillStyle = lin(k, x0, 0, x0 + b, 0, ['#3c4148', '#c9ced4', '#7a8189', '#33383e']); L.rr(k, x0 - b * .06, s < 0 ? ya - b * .55 : ya - b * .05, b * 1.12, b * .6, 2); k.fill(); }
};
// ===================================================================== Die einzelnen Stoffbilder
// Jede Funktion zeichnet in ein Bild der Größe w × hh; e = hh / 100 (Bildeinheit), Mitte cx.
const OEL = 'rgba(232,206,120,.30)';
const schraubglas = (k, cx, boden, b, hh, innen) => { const top = boden - hh, ry = b * .1; weich(k, cx + b * .06, boden + ry * .5, b * .62, ry * .8, .45);
  k.save(); k.beginPath(); k.moveTo(cx - b / 2, top + ry); k.lineTo(cx - b / 2, boden - ry); k.ellipse(cx, boden - ry, b / 2, ry, 0, Math.PI, 0, true); k.lineTo(cx + b / 2, top + ry); k.closePath(); k.clip();
  innen(top + ry, boden - ry, ry); k.restore();
  glasWand(k, cx - b / 2, top + ry, b, hh - 2 * ry); k.strokeStyle = 'rgba(30,40,52,.5)'; k.lineWidth = 1.2; k.beginPath(); k.ellipse(cx, boden - ry, b / 2, ry, 0, 0, Math.PI); k.stroke();
  /* Gewinde und Deckel */
  k.fillStyle = lin(k, cx - b / 2, 0, cx + b / 2, 0, ['#1b1e22', '#4a5058', '#2a2e33', '#121417']); L.rr(k, cx - b * .52, top - hh * .1, b * 1.04, hh * .14, 3); k.fill();
  k.strokeStyle = 'rgba(255,255,255,.12)'; k.lineWidth = 1; for (let i = 1; i < 7; i++) { const y = top - hh * .1 + i * hh * .02; k.beginPath(); k.moveTo(cx - b * .52, y); k.lineTo(cx + b * .52, y); k.stroke(); }
  ellipse(k, cx, top - hh * .1, b * .52, ry * .7, '#3a3f46'); };
// Alkalimetall-Stück wie aus dem Vorratsglas: unregelmäßiger Klotz mit fleckiger Kruste (Oxid/Hydroxid), optional eine frische, spiegelnde Schnittfläche vorn
const KRUSTE = { Li: ['#26292d', '#4f545a', '#80858b'], Na: ['#93918a', '#c9c7c0', '#eeede8'], K: ['#57555e', '#8a8792', '#b4b1bb'] };
const SCHNITT = ['#ffffff', '#dfe3e7', '#9ea5ad', '#eef1f4'];
// Alkalimetall-Stück wie aus dem Vorratsglas: rundlich-kantiger Brocken mit körniger Kruste (Oxid/Hydroxid),
// optional eine frisch geschnittene, spiegelnde Fläche. (x | y) = Mitte der Auflagefläche, s = Größe
const klotz = (k, x, y, s, kr, schnitt, seed) => { const z = rnd(seed), n = 12, rx = s * (1.05 + z() * .3), ry = s * (.72 + z() * .18), cy = y - ry * .92, pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (z() - .5) * .2, ca = Math.cos(a), sa = Math.sin(a), r = 1 / Math.pow(Math.pow(Math.abs(ca), 6) + Math.pow(Math.abs(sa), 6), 1 / 6);
    pts.push([x + ca * r * rx * (.9 + z() * .14), cy + sa * r * ry * (.88 + z() * .16)]); }
  const umriss = () => { k.beginPath(); for (let i = 0; i <= n; i++) { const a = pts[i % n], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) k.moveTo(m[0], m[1]); else k.quadraticCurveTo(a[0], a[1], m[0], m[1]); } k.closePath(); };
  weich(k, x + rx * .1, y, rx * 1.15, ry * .3, .42);
  k.save(); umriss(); const g = k.createRadialGradient(x - rx * .35, cy - ry * .5, rx * .05, x, cy, rx * 1.15); g.addColorStop(0, kr[2]); g.addColorStop(.55, kr[1]); g.addColorStop(1, kr[0]); k.fillStyle = g; k.fill(); k.clip();
  /* körnige Kruste: viele feine Flecken, einige Risse */
  for (let i = 0; i < 90; i++) { const px = x + (z() - .5) * 2.2 * rx, py = cy + (z() - .5) * 2.2 * ry, r = s * (.03 + z() * .09); k.fillStyle = z() < .5 ? M.alpha(kr[0], .28) : M.alpha(kr[2], .38); k.beginPath(); k.ellipse(px, py, r, r * .75, z() * 3, 0, 7); k.fill(); }
  k.strokeStyle = M.alpha(kr[0], .3); k.lineWidth = .7; for (let i = 0; i < 4; i++) { let px = x + (z() - .5) * 1.6 * rx, py = cy + (z() - .5) * 1.4 * ry; k.beginPath(); k.moveTo(px, py); for (let q = 0; q < 3; q++) { px += (z() - .5) * s * .5; py += (z() - .5) * s * .35; k.lineTo(px, py); } k.stroke(); }
  { const tg = k.createLinearGradient(0, cy - ry, 0, cy); tg.addColorStop(0, 'rgba(255,255,255,.32)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = tg; k.fillRect(x - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * .9); }
  if (schnitt) { /* Schnittfläche: glatt, silbrig, spiegelt den hellen Raum */
    const F = [[x - rx * .86, cy - ry * .3], [x + rx * .22, cy - ry * .5], [x + rx * .62, cy + ry * .62], [x - rx * .62, cy + ry * .82]].map(([a, b]) => [a + (z() - .5) * s * .12, b + (z() - .5) * s * .12]);
    k.beginPath(); F.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.fillStyle = lin(k, F[0][0], F[1][1], F[2][0], F[3][1], schnitt); k.fill();
    k.save(); k.clip(); const rg = k.createLinearGradient(F[0][0], F[1][1], F[2][0], F[3][1]); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(.3, 'rgba(255,255,255,.75)'); rg.addColorStop(.42, 'rgba(255,255,255,0)'); rg.addColorStop(.7, 'rgba(60,66,74,.18)'); rg.addColorStop(1, 'rgba(60,66,74,0)'); k.fillStyle = rg; k.fillRect(x - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4); k.restore();
    k.strokeStyle = M.alpha(kr[1], .7); k.lineWidth = Math.max(1, s * .07); k.stroke(); }
  const rd = k.createRadialGradient(x - rx * .2, cy - ry * .2, Math.min(rx, ry) * .6, x, cy, rx * 1.12); rd.addColorStop(0, 'rgba(0,0,0,0)'); rd.addColorStop(1, 'rgba(0,0,0,.28)'); k.fillStyle = rd; k.fillRect(x - rx * 1.3, cy - ry * 1.3, rx * 2.6, ry * 2.6);
  k.restore(); umriss(); k.strokeStyle = M.alpha(kr[0], .6); k.lineWidth = .9; k.stroke(); };
// Vorratsglas mit Paraffinöl; teile = [[dx, y (Bildeinheiten über dem Boden, negativ = über dem Ölspiegel), Größe, Samen, Schnittfläche]]
const unterOel = (sym, teile, oelOben) => (k, w, hh, e, cx) => { fotoGrund(k, w, hh); schraubglas(k, cx, hh * .92, 70 * e, 64 * e, (o, u) => { const fy = o + oelOben * e;
    for (const [dx, dy, s, sd, sch] of teile) klotz(k, cx + dx * e, (dy < 0 ? fy - dy * e : u - dy * e), s * e, KRUSTE[sym], sch ? SCHNITT : null, sd);
    const og = k.createLinearGradient(0, fy, 0, u); og.addColorStop(0, 'rgba(250,240,200,.16)'); og.addColorStop(1, 'rgba(220,200,140,.24)'); k.fillStyle = og; k.fillRect(cx - 45 * e, fy, 90 * e, u - fy + 12 * e);
    k.strokeStyle = 'rgba(255,250,225,.75)'; k.lineWidth = 1.3; k.beginPath(); k.moveTo(cx - 35 * e, fy); k.lineTo(cx + 35 * e, fy); k.stroke(); }); };
const BILD = {
  Li: unterOel('Li', [[-15, -4, 6, 3, 0], [4, -4.5, 7, 5, 0], [19, -3.5, 5, 7, 0]], 12),
  Na: unterOel('Na', [[-14, 5, 9, 11, 1], [13, 4, 8, 12, 0], [-1, 16, 7, 13, 1]], 9),
  K: unterOel('K', [[-12, 5, 9, 21, 1], [14, 5, 7, 22, 0]], 9),
  Mg: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = hh * .64, R = 24 * e, br = 22 * e, x = cx + 12 * e;
    weich(k, x - 10 * e, y + R * .98, R * 2.6, 6 * e, .45);
    /* abgewickeltes Band (3 mm breit, 0,2 mm dick) liegt auf dem Karton */
    k.save(); k.beginPath(); k.moveTo(x - br / 2 + 2 * e, y + R - 1); k.bezierCurveTo(x - 30 * e, y + R + 3 * e, x - 48 * e, y + R - 5 * e, x - 62 * e, y + R + 1 * e); k.lineTo(x - 62 * e, y + R - 4 * e); k.bezierCurveTo(x - 48 * e, y + R - 10 * e, x - 30 * e, y + R - 3 * e, x - br / 2 + 2 * e, y + R - 5 * e); k.closePath();
    k.fillStyle = lin(k, 0, y + R - 9 * e, 0, y + R + 2 * e, ['#f2f4f6', '#a9b0b8', '#6a727a']); k.fill(); k.strokeStyle = 'rgba(50,56,62,.5)'; k.lineWidth = .8; k.stroke(); k.restore();
    /* Rolle: Zylinder (Bandbreite) mit Wickellagen an der Stirnseite */
    k.fillStyle = lin(k, 0, y - R, 0, y + R, ['#f3f5f7', '#c3c9d0', '#8a929a', '#5a6168', '#3d434a']); k.fillRect(x - br / 2, y - R, br, 2 * R);
    k.strokeStyle = 'rgba(255,255,255,.75)'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(x - br / 2, y - R * .72); k.lineTo(x + br / 2, y - R * .72); k.stroke();
    k.save(); k.translate(x + br / 2, y); k.scale(.34, 1); k.beginPath(); k.arc(0, 0, R, 0, 7); k.fillStyle = '#9aa2aa'; k.fill();
    for (let i = 0, rr = R; rr > R * .42; i++, rr -= R * .045) { k.strokeStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(40,46,52,.45)'; k.lineWidth = 1 / .34; k.beginPath(); k.arc(0, 0, rr, 0, 7); k.stroke(); }
    k.beginPath(); k.arc(0, 0, R * .4, 0, 7); k.fillStyle = '#8a7a62'; k.fill(); k.beginPath(); k.arc(0, 0, R * .3, 0, 7); k.fillStyle = '#2d3035'; k.fill(); k.restore(); /* Pappkern */
    k.save(); k.translate(x - br / 2, y); k.scale(.34, 1); k.beginPath(); k.arc(0, 0, R, Math.PI * .5, Math.PI * 1.5); k.fillStyle = '#cfd4da'; k.fill(); k.restore(); },
  Al: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = hh * .62, z = rnd(41), d = 2 * e;
    /* Aluminiumblech, flach in Schrägsicht: mattsilberne Walzoberfläche, hellere Schnittkante vorn */
    const P = [[cx - 52 * e, y + 6 * e], [cx - 18 * e, y - 14 * e], [cx + 16 * e, y - 6 * e], [cx - 16 * e, y + 18 * e]];
    weich(k, cx - 18 * e, y + 18 * e, 40 * e, 6 * e, .4);
    k.beginPath(); k.moveTo(P[0][0], P[0][1]); k.lineTo(P[3][0], P[3][1]); k.lineTo(P[2][0], P[2][1]); k.lineTo(P[2][0], P[2][1] + d); k.lineTo(P[3][0], P[3][1] + d); k.lineTo(P[0][0], P[0][1] + d); k.closePath();
    k.fillStyle = lin(k, P[0][0], 0, P[2][0], 0, ['#c9cdd1', '#eef0f2', '#b5babf']); k.fill(); k.strokeStyle = 'rgba(70,78,88,.55)'; k.lineWidth = .8; k.stroke();
    k.save(); k.beginPath(); P.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath();
    k.fillStyle = lin(k, P[0][0], P[1][1], P[2][0], P[3][1], ['#9aa0a7', '#b9bec4', '#c6cacf', '#a9afb5', '#8f959c']); k.fill(); k.clip();
    /* Walzriefen: feine Linien in Walzrichtung, matt (kein Spiegelglanz) */
    for (let i = -40; i < 40; i++) { k.strokeStyle = z() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(60,66,74,.08)'; k.lineWidth = .7; k.beginPath(); k.moveTo(P[0][0] + i * 1.4 * e, P[0][1] + 20 * e); k.lineTo(P[0][0] + i * 1.4 * e + 34 * e, P[0][1] - 20 * e); k.stroke(); }
    const sg = k.createRadialGradient(cx - 24 * e, y - 2 * e, 0, cx - 24 * e, y - 2 * e, 26 * e); sg.addColorStop(0, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = sg; k.fillRect(cx - 60 * e, y - 30 * e, 90 * e, 60 * e); k.restore();
    k.strokeStyle = 'rgba(70,78,88,.6)'; k.lineWidth = .9; k.beginPath(); P.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.stroke();
    /* Aluminiumgrieß auf einem Uhrglas: graues, mattes Granulat */
    const uy = uhrglas(k, cx + 30 * e, hh * .8, 22 * e); pulver(k, cx + 30 * e, uy + 1.5 * e, 14 * e, 7 * e, ['#6c737b', '#9ba2a9', '#d3d7db'], 42, 700); },
  C: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const pal = ['#1b1d20', '#4a4f55', '#a5adb6'];
    brocken(k, cx - 14 * e, hh * .7, 17 * e, pal, 51, { glanz: .45, n: 10, innen: (kk, p) => { kk.strokeStyle = 'rgba(200,210,220,.18)'; kk.lineWidth = 1; for (let i = -6; i < 7; i++) { kk.beginPath(); kk.moveTo(cx - 40 * e, hh * .7 + i * 3.2 * e); kk.lineTo(cx + 10 * e, hh * .7 + i * 3.2 * e - 6 * e); kk.stroke(); } } });
    brocken(k, cx + 16 * e, hh * .76, 11 * e, pal, 52, { glanz: .4, n: 9 }); brocken(k, cx + 4 * e, hh * .83, 5 * e, pal, 53, { glanz: .3, n: 7 }); },
  Si: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const pal = ['#26303b', '#66778a', '#dfe8f2'];
    brocken(k, cx - 6 * e, hh * .68, 21 * e, pal, 61, { glanz: .8, n: 12, flach: .78 }); brocken(k, cx + 22 * e, hh * .8, 8 * e, pal, 62, { glanz: .7, n: 8 }); },
  P: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = uhrglas(k, cx, hh * .72, 40 * e); pulver(k, cx, y + 2 * e, 26 * e, 15 * e, ['#4a120c', '#7c2416', '#a5412c'], 71, 900); },
  S: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = uhrglas(k, cx - 12 * e, hh * .74, 30 * e); pulver(k, cx - 12 * e, y + 2 * e, 20 * e, 11 * e, ['#a77f00', '#e1b915', '#fff27d'], 81, 600);
    const pal = ['#9b7400', '#e8c21d', '#fff6a8']; brocken(k, cx + 24 * e, hh * .74, 11 * e, pal, 82, { glanz: .5, n: 9, innen: kk => { const g = kk.createRadialGradient(cx + 24 * e, hh * .74, 0, cx + 24 * e, hh * .74, 11 * e); g.addColorStop(0, 'rgba(255,250,170,.35)'); g.addColorStop(1, 'rgba(255,250,170,0)'); kk.fillStyle = g; kk.fillRect(0, 0, w, hh); } });
    brocken(k, cx + 34 * e, hh * .84, 5.5 * e, pal, 83, { glanz: .4, n: 7 }); },
  Cl: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); zylinder(k, cx, hh * .93, 30 * e, 76 * e, (o, u) => { const g = k.createLinearGradient(0, o, 0, u); g.addColorStop(0, 'rgba(196,214,72,.22)'); g.addColorStop(.5, 'rgba(186,206,60,.42)'); g.addColorStop(1, 'rgba(170,194,40,.6)'); k.fillStyle = g; k.fillRect(cx - 20 * e, o, 40 * e, u - o + 4 * e); }, true); },
  Br: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const x = cx, b = 22 * e, boden = hh * .9, top = hh * .28; weich(k, x + 3 * e, boden + 1 * e, b * .9, 3 * e, .45);
    k.save(); const form = () => { k.beginPath(); k.moveTo(x - b / 2, top + 22 * e); k.lineTo(x - b / 2, boden - b / 2); k.arc(x, boden - b / 2, b / 2, Math.PI, 0, true); k.lineTo(x + b / 2, top + 22 * e); k.quadraticCurveTo(x + b / 2, top + 14 * e, x + 2.5 * e, top + 9 * e); k.lineTo(x + 1.2 * e, top); k.lineTo(x - 1.2 * e, top); k.lineTo(x - 2.5 * e, top + 9 * e); k.quadraticCurveTo(x - b / 2, top + 14 * e, x - b / 2, top + 22 * e); k.closePath(); };
    form(); k.clip(); const fl = boden - 16 * e, dg = k.createLinearGradient(0, top, 0, fl); dg.addColorStop(0, 'rgba(170,60,20,.25)'); dg.addColorStop(1, 'rgba(160,50,15,.7)'); k.fillStyle = dg; k.fillRect(x - b, top, 2 * b, fl - top);
    const lg = k.createLinearGradient(x - b / 2, 0, x + b / 2, 0); lg.addColorStop(0, '#2a0703'); lg.addColorStop(.4, '#6b1306'); lg.addColorStop(.7, '#4d0d04'); lg.addColorStop(1, '#220502'); k.fillStyle = lg; k.fillRect(x - b, fl, 2 * b, boden - fl + 2);
    ellipse(k, x, fl, b / 2, 1.8 * e, '#8a2a0c'); k.restore();
    form(); const gw = k.createLinearGradient(x - b / 2, 0, x + b / 2, 0); gw.addColorStop(0, 'rgba(40,20,10,.3)'); gw.addColorStop(.2, 'rgba(255,255,255,.2)'); gw.addColorStop(.8, 'rgba(255,255,255,.05)'); gw.addColorStop(1, 'rgba(40,20,10,.35)'); k.fillStyle = gw; k.fill(); k.strokeStyle = 'rgba(40,30,25,.6)'; k.lineWidth = 1.2; k.stroke();
    k.strokeStyle = 'rgba(255,255,255,.7)'; k.lineWidth = 1.6; k.beginPath(); k.moveTo(x - b * .32, top + 24 * e); k.lineTo(x - b * .32, boden - b * .55); k.stroke(); },
  I: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = uhrglas(k, cx, hh * .74, 40 * e), z = rnd(91);
    for (let i = 0; i < 46; i++) { const a = z() * 6.28, rr = Math.sqrt(z()) * 26 * e, x = cx + Math.cos(a) * rr, yy = y + Math.sin(a) * rr * .28 - z() * 3 * e, s = (2.2 + z() * 3.4) * e, rot = z() * 3.14;
      k.save(); k.translate(x, yy); k.rotate(rot); k.beginPath(); k.moveTo(-s, -s * .35); k.lineTo(s * .7, -s * .5); k.lineTo(s, s * .3); k.lineTo(-s * .6, s * .45); k.closePath();
      const t = z(); k.fillStyle = t > .74 ? lin(k, -s, -s, s, s, ['#2b2a34', '#8e8aa8', '#24222b']) : t > .35 ? '#25242b' : '#302f38'; k.fill(); k.strokeStyle = 'rgba(10,8,16,.7)'; k.lineWidth = .7; k.stroke();
      if (t > .82) { k.strokeStyle = 'rgba(214,208,240,.8)'; k.lineWidth = 1; k.beginPath(); k.moveTo(-s * .5, -s * .3); k.lineTo(s * .55, -s * .42); k.stroke(); } k.restore(); } },
  Fe: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); pulver(k, cx + 26 * e, hh * .84, 24 * e, 14 * e, ['#1c1e21', '#3b3f45', '#6b7178'], 101, 1100);
    for (const [dx, dy, rot, l] of [[-46, -12, -.1, 74], [-44, 1, .04, 68], [-40, 14, -.05, 62]]) nagel(k, cx + dx * e, hh * .62 + dy * e, l * e, 2.8 * e, rot); },
  Cu: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = hh * .6, pal = ['#5a220c', '#a84f24', '#e8996a', '#f7c9a8', '#b8592b', '#6a2a10'];
    /* Kupferblech flach in Schrägsicht: Oberseite mit Schliffspuren, vordere Kante */
    const P = [[cx - 50 * e, y + 8 * e], [cx - 12 * e, y - 14 * e], [cx + 22 * e, y - 4 * e], [cx - 14 * e, y + 22 * e]];
    weich(k, cx - 12 * e, y + 22 * e, 40 * e, 6 * e, .45);
    k.beginPath(); k.moveTo(P[0][0], P[0][1]); k.lineTo(P[3][0], P[3][1]); k.lineTo(P[2][0], P[2][1]); k.lineTo(P[2][0], P[2][1] + 2.2 * e); k.lineTo(P[3][0], P[3][1] + 2.2 * e); k.lineTo(P[0][0], P[0][1] + 2.2 * e); k.closePath(); k.fillStyle = '#5a220c'; k.fill();
    k.save(); k.beginPath(); P.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.fillStyle = lin(k, P[0][0], P[1][1], P[2][0], P[3][1], pal); k.fill(); k.clip();
    k.strokeStyle = 'rgba(255,230,210,.16)'; k.lineWidth = .8; for (let i = -30; i < 40; i++) { k.beginPath(); k.moveTo(P[0][0] + i * 2 * e, P[0][1] - 30 * e); k.lineTo(P[0][0] + i * 2 * e + 40 * e, P[0][1] + 30 * e); k.stroke(); }
    glanz(k, cx - 20 * e, y - 2 * e, 16 * e, .45); k.restore(); k.strokeStyle = 'rgba(70,25,8,.7)'; k.lineWidth = 1; k.beginPath(); P.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.stroke();
    /* Drahtspule (Windungen hinten dunkler, vorn hell) */
    const sx = cx + 30 * e, sy = y + 12 * e; weich(k, sx + 10 * e, sy + 13 * e, 18 * e, 3.5 * e, .4);
    for (const hinten of [true, false]) for (let i = 0; i < 9; i++) { const x = sx + i * 2.4 * e; k.strokeStyle = hinten ? '#6a2a10' : lin(k, 0, sy - 12 * e, 0, sy + 12 * e, ['#f8cfb0', '#d27645', '#8a3a16']); k.lineWidth = 1.9 * e;
      k.beginPath(); k.ellipse(x, sy, 4 * e, 12 * e, .1, hinten ? Math.PI : 0, hinten ? 2 * Math.PI : Math.PI); k.stroke(); } },
  Zn: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const z = rnd(111), pal = ['#454c55', '#8f98a3', '#d5dbe2'];
    const liste = []; for (let i = 0; i < 22; i++) { const a = z() * 6.28, rr = Math.sqrt(z()) * 36 * e; liste.push([cx + Math.cos(a) * rr, hh * .7 + Math.sin(a) * rr * .34, (5 + z() * 4) * e, i]); }
    liste.sort((a, b) => a[1] - b[1]).forEach(([x, y, r, i]) => klumpen(k, x, y, r, pal, 200 + i, { beulen: 4, glanz: .5, flach: .68 })); },
  Ag: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const z = rnd(121), pal = ['#6f767e', '#d0d5da', '#ffffff'];
    const liste = []; for (let i = 0; i < 20; i++) { const a = z() * 6.28, rr = Math.sqrt(z()) * 34 * e; liste.push([cx + Math.cos(a) * rr, hh * .7 + Math.sin(a) * rr * .32, (4.5 + z() * 3.5) * e, i]); }
    liste.sort((a, b) => a[1] - b[1]).forEach(([x, y, r, i]) => klumpen(k, x, y, r, pal, 300 + i, { beulen: 2, glanz: 1, flach: .72, spiegel: true })); },
  Au: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); barren(k, cx - 12 * e, hh * .66, 60 * e, 24 * e, 14 * e, ['#6e4d0c', '#b8892a', '#f2cf6e', '#fff3c4']);
    klumpen(k, cx + 34 * e, hh * .8, 11 * e, ['#7a5410', '#d6a636', '#fff0a8'], 131, { beulen: 6, glanz: .9, flach: .74 }); },
  Hg: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); const y = uhrglas(k, cx, hh * .74, 44 * e), pal = ['#2a2f35', '#9aa3ac', '#ffffff'];
    for (const [dx, dy, r] of [[-6, -2, 12], [17, 1, 7], [-26, 2, 4.5], [28, -2, 3.2], [5, 4, 2.6], [-16, -5, 2]]) klumpen(k, cx + dx * e, y + dy * e, r * e, pal, 140 + r, { flach: .82 - r * .01, glanz: 1, glanz2: .5, spiegel: true, schatten: false }); },
  Pb: (k, w, hh, e, cx) => { fotoGrund(k, w, hh); barren(k, cx, hh * .66, 54 * e, 22 * e, 16 * e, ['#2f343b', '#59616b', '#8a929c', '#aab1ba'], true);
    k.strokeStyle = 'rgba(235,240,245,.85)'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(cx - 14 * e, hh * .66 - 4 * e); k.quadraticCurveTo(cx, hh * .66 - 7 * e, cx + 12 * e, hh * .66 - 3 * e); k.stroke(); },
  He: (k, w, hh, e, cx, t) => { fotoGrund(k, w, hh, true); roehre(k, cx, hh * .14, hh * .9, 10 * e, GLUEH.He, t); },
  Ne: (k, w, hh, e, cx, t) => { fotoGrund(k, w, hh, true); roehre(k, cx, hh * .14, hh * .9, 10 * e, GLUEH.Ne, t); },
  Ar: (k, w, hh, e, cx, t) => { fotoGrund(k, w, hh, true); roehre(k, cx, hh * .14, hh * .9, 10 * e, GLUEH.Ar, t); }
};
// Standzylinder mit Fuß und aufgelegter Glasplatte
function zylinder(k, cx, boden, b, hh, gas, platte) { const top = boden - hh, ry = b * .12; weich(k, cx + 3, boden + 2, b * 1.1, 4, .45);
  k.fillStyle = 'rgba(210,225,235,.35)'; k.beginPath(); k.ellipse(cx, boden - 2, b * .85, ry * 1.4, 0, 0, 7); k.fill(); k.strokeStyle = 'rgba(30,40,52,.45)'; k.lineWidth = 1; k.stroke();
  k.save(); k.beginPath(); k.rect(cx - b / 2, top, b, hh - 4); k.clip(); gas(top, boden - 4); k.restore();
  glasWand(k, cx - b / 2, top, b, hh - 4); glasRand(k, cx, top, b / 2, ry);
  if (platte) { k.fillStyle = 'rgba(200,225,235,.45)'; k.beginPath(); k.ellipse(cx, top - 1.5, b * .72, ry * 1.25, 0, 0, 7); k.fill(); k.strokeStyle = 'rgba(255,255,255,.8)'; k.lineWidth = 1.2; k.stroke(); } }
function nagel(k, x, y, l, d, rot) { k.save(); k.translate(x, y); k.rotate(rot); weich(k, l * .5, d * 2.4, l * .55, d * 1.2, .4);
  k.fillStyle = lin(k, 0, -d, 0, d, ['#3a3f45', '#c3c9cf', '#eef2f5', '#7b8289', '#2e3338']); k.fillRect(d * 1.2, -d / 2, l - d * 4, d);
  k.beginPath(); k.moveTo(l - d * 2.8, -d / 2); k.lineTo(l, 0); k.lineTo(l - d * 2.8, d / 2); k.closePath(); k.fill();
  k.fillStyle = lin(k, 0, -d * 1.6, 0, d * 1.6, ['#4a5056', '#d6dbe0', '#80878e', '#2f3439']); L.rr(k, 0, -d * 1.6, d * 1.3, d * 3.2, d * .4); k.fill(); k.restore(); }
function barren(k, cx, cy, b, t, hh, pal, matt) { const x0 = cx - b / 2, x1 = cx + b / 2, ob = hh * .55; weich(k, cx + b * .08, cy + hh * .85, b * .75, hh * .35, .5);
  /* Trapez-Barren: Deckfläche, Vorderseite, rechte Seite */
  const top = [[x0 + b * .1, cy - ob], [x1 - b * .1, cy - ob], [x1 - b * .02, cy - ob + t * .5], [x0 + b * .02, cy - ob + t * .5]].map(p => [p[0], p[1] - t * .2]);
  k.beginPath(); k.moveTo(x0, cy + hh * .4); k.lineTo(x0 + b * .02, top[3][1]); k.lineTo(x1 - b * .02, top[2][1]); k.lineTo(x1, cy + hh * .4); k.closePath(); k.fillStyle = lin(k, 0, top[3][1], 0, cy + hh * .4, [pal[2], pal[1], pal[0]]); k.fill();
  k.beginPath(); top.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.fillStyle = lin(k, top[0][0], top[0][1], top[2][0], top[2][1], matt ? [pal[2], pal[3], pal[1]] : [pal[3], pal[2], pal[1], pal[3]]); k.fill();
  k.strokeStyle = M.alpha(pal[0], .8); k.lineWidth = 1; k.stroke(); k.beginPath(); k.moveTo(x0, cy + hh * .4); k.lineTo(x0 + b * .02, top[3][1]); k.lineTo(x1 - b * .02, top[2][1]); k.lineTo(x1, cy + hh * .4); k.closePath(); k.stroke();
  if (!matt) { k.save(); k.beginPath(); top.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); k.clip(); glanz(k, cx - b * .2, top[0][1] + t * .2, b * .3, .8); k.restore(); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(x0 + b * .05, top[3][1] + 2, b * .9, 1.5); } }
const bildCache = new Map();
// fertiges Stoffbild (zwischengespeichert, Röhren leicht flackernd ohne Cache)
const stoffBild = (c, sym, x, y, w, hh, t) => { const d = devicePixelRatio || 1, key = sym + '|' + Math.round(w) + 'x' + Math.round(hh) + '|' + d; const fn = BILD[sym]; if (!fn) return;
  let b = bildCache.get(key);
  if (!b) { b = document.createElement('canvas'); b.width = Math.max(1, Math.round(w * d)); b.height = Math.max(1, Math.round(hh * d)); const k = b.getContext('2d'); k.scale(d, d); fn(k, w, hh, Math.min(hh, w * .8) / 100, w / 2, t || 0);
    if (bildCache.size > 60) bildCache.delete(bildCache.keys().next().value); bildCache.set(key, b); }
  c.drawImage(b, x, y, w, hh); };

// ===================================================================== Farben für die Einfärbungen
const ART = { m: ['Metall', '#2f66b0', '#7aa7e6'], h: ['Halbmetall', '#3f7f2e', '#7cc463'], n: ['Nichtmetall', '#b86a0b', '#f2b04f'], e: ['Edelgas (Nichtmetall)', '#6d3fb5', '#b896f5'], u: ['künstlich, kaum erforscht', '#64748b', '#94a3b8'] };
const ZU = { f: ['fest', '#475569', '#cbd5e1'], l: ['flüssig', '#1d4ed8', '#60a5fa'], g: ['gasförmig', '#dc2626', '#f87171'], '?': ['unbekannt', '#64748b', '#94a3b8'] };
const FAMF = { 1: ['Alkalimetalle', '#c2410c', '#fb923c'], 2: ['Erdalkalimetalle', '#a16207', '#facc15'], 17: ['Halogene', '#15803d', '#4ade80'], 18: ['Edelgase', '#6d28d9', '#c4b5fd'] };
const artF = a => M.hd(ART[a][1], ART[a][2]), zuF = z => M.hd(ZU[z][1], ZU[z][2]);
const famVon = e => (e.Z === 1 || e.a === 'u' ? null : FAMF[e.g] ? e.g : null);

// ===================================================================== Quiz
const QUIZ = [['Das Alkalimetall in der 3. Periode', [11]], ['Das Halogen, das bei 20 °C flüssig ist', [35]], ['Das Edelgas mit nur 2 Elektronen', [2]], ['Das Element mit der Schalenbesetzung 2 · 8 · 6', [16]],
  ['Das Metall, das bei 20 °C flüssig ist', [80]], ['Ein Element der 2. Periode mit 4 Außenelektronen', [6]], ['Das Element mit 20 Protonen im Kern', [20]], ['Das Halbmetall der 3. Periode', [14]],
  ['Das Element mit 1 Außenelektron und 4 Schalen', [19]], ['Ein gasförmiges Element der VI. Hauptgruppe', [8]], ['Das Edelgas der 3. Periode', [18]], ['Das Erdalkalimetall mit der kleinsten Ordnungszahl', [4]]];

L.versuch({ id: 'periodensystem', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '🧮', titel: 'Periodensystem der Elemente', jg: '7–10',
  stichworte: 'Periodensystem PSE Element Elemente Ordnungszahl Protonenzahl Atommasse Hauptgruppe Nebengruppe Periode Schale Schalenbesetzung Außenelektronen Valenzelektronen Metall Halbmetall Nichtmetall Aggregatzustand fest flüssig gasförmig Atomradius Trend Metallcharakter Elementfamilie Alkalimetalle Erdalkalimetalle Halogene Edelgase Natrium Kalium Lithium Chlor Brom Iod Kupfer Gold Schwefel Quecksilber Gasentladungsröhre Mendelejew Meyer',
  kurz: 'Interaktives Periodensystem: Element antippen und Ordnungszahl, Atommasse, Schalen, Metall/Nichtmetall und Aggregatzustand ablesen, mit fotoähnlichen Stoffbildern. Trends beim Atomradius und Metallcharakter erkennen, Alkalimetalle in Wasser vergleichen, Halogene und Edelgase untersuchen, Quiz.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'pse', farbe = 'metall', wahl = 11, trend = 'radius', pfeile = false, trendWahl = null, stoff = 'Na', fam = 'alkali', T = 0;
    const gesehen = new Set([11]), modiGesehen = new Set(['metall']), trendGes = new Set(), stoffGes = new Set(['Na']), famGes = new Set();
    let alkT = 0, alkLauf = false, alkFertig = false;
    let qOrd = [], qNr = 0, qRichtig = 0, qFehler = 0, qVers = 0, qAntw = null, qFalsch = null, qFalschT = 0, qGeloest = 0;
    let treffer = [], knoepfe = [];
    const quizNeu = () => { const z = L.zufall(Math.floor(Math.random() * 1e6)); qOrd = QUIZ.map((q, i) => [z(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); qNr = 0; qRichtig = 0; qFehler = 0; qVers = 0; qAntw = null; qFalsch = null; qGeloest = 0; };
    quizNeu();
    const dk = () => L.dunkel();

    // ---------------- Periodensystem zeichnen ----------------
    const lage = (x0, y0, wMax, hMax, kt) => { const dF = .64, pl = 24 * kt, hdr = 44 * kt, gap = 3 * kt, hz = (hMax - hdr - 6 * gap) / 7;
      const cw = Math.min(84 * kt, (wMax - pl - 17 * gap) / (8 + 10 * dF), hz / 1.1), ch = Math.min(cw * 1.32, hz), cd = cw * dF;
      const colW = g => (g >= 3 && g <= 12 ? cd : cw), colX = g => { let x = x0 + pl; for (let i = 1; i < g; i++) x += colW(i) + gap; return x; }, rowY = p => y0 + hdr + (p - 1) * (ch + gap);
      return { cw, ch, cd, colX, colW, rowY, x0, y0, pl, hdr, gap, w: colX(18) + cw - x0, h: hdr + 7 * ch + 6 * gap }; };
    const zelle = (e, G, kt, modus, akt) => { const x = G.colX(e.g), y = G.rowY(e.p), w = G.colW(e.g), hh = G.ch, schmal = w < G.cw * .8;
      let f = null, sf = M.farbe('text');
      if (modus === 'metall') f = artF(e.a); else if (modus === 'zustand') { f = zuF(e.zu); if (e.zu === 'l' || e.zu === 'g') sf = f; } else if (modus === 'familie') { const fm = famVon(e); f = fm ? M.hd(FAMF[fm][1], FAMF[fm][2]) : null; }
      c.save(); L.rr(c, x, y, w, hh, 5 * kt);
      c.fillStyle = f ? M.alpha(f, dk() ? .26 : .2) : M.farbe('surface'); c.fill();
      const gl = c.createLinearGradient(0, y, 0, y + hh); gl.addColorStop(0, dk() ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fill();
      if (e.a === 'u') c.setLineDash([4, 3]); c.strokeStyle = f ? M.alpha(f, .85) : M.farbe('line'); c.lineWidth = akt ? 2.4 : 1.1; c.stroke(); c.setLineDash([]);
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.font = M.font(Math.max(12, (schmal ? 11 : 12) * kt), 600); c.fillStyle = M.farbe('muted');
      if (schmal) c.fillText(e.Z, x + w / 2, y + 14 * kt); else { c.textAlign = 'left'; c.fillText(e.Z, x + 5 * kt, y + 14 * kt); c.textAlign = 'center'; }
      const sp = schmal ? Math.min(w * .5, 17 * kt) : Math.min(hh * .4, 26 * kt), mitM = !schmal && hh > 62 * kt && e.a !== 'u';
      c.font = M.font(sp, 700); c.fillStyle = sf; c.fillText(e.s + (e.Z === 57 || e.Z === 89 ? '*' : ''), x + w / 2, y + hh * (schmal ? .7 : mitM ? .64 : .72));
      if (mitM) { c.font = M.font(12 * kt, 400); c.fillStyle = M.farbe('muted'); const m = e.m.startsWith('[') ? e.m : (Math.round(parseFloat(e.m.replace(',', '.')) * 10) / 10).toFixed(1).replace('.', ','); c.fillText(m, x + w / 2, y + hh - 6 * kt); }
      c.restore(); if (akt) M.markiere(c, x, y, w, hh, { r: 6 * kt }); return { x, y, w, h: hh }; };
    const tabelle = (G, kt, modus, aktZ, markierFn) => { treffer = [];
      c.textAlign = 'center';
      for (const g of [1, 2, 13, 14, 15, 16, 17, 18]) { const x = G.colX(g) + G.cw / 2; M.text(c, HG[g], x, G.y0 + 20 * kt, { stufe: 'status', al: 'center', k: kt }); M.text(c, String(g), x, G.y0 + 36 * kt, { stufe: 'achse', al: 'center', k: kt }); }
      const xd0 = G.colX(3), xd1 = G.colX(12) + G.cd; M.text(c, 'Nebengruppen', (xd0 + xd1) / 2, G.y0 + 20 * kt, { stufe: 'hinweis', al: 'center', k: kt });
      for (let g = 3; g <= 12; g++) M.text(c, String(g), G.colX(g) + G.cd / 2, G.y0 + 36 * kt, { stufe: 'achse', al: 'center', k: kt });
      for (let p = 1; p <= 7; p++) M.text(c, String(p), G.x0 + G.pl * .42, G.rowY(p) + G.ch * .62, { stufe: 'status', al: 'center', k: kt });
      for (const e of E) { const b = zelle(e, G, kt, modus, e.Z === aktZ || (markierFn && markierFn(e))); treffer.push({ e, b }); } };
    const legende = (x, y, kt, modus, bmax) => { let L0 = [];
      if (modus === 'metall') L0 = ['m', 'h', 'n', 'e', 'u'].map(a => [ART[a][0], artF(a)]);
      else if (modus === 'zustand') L0 = ['f', 'l', 'g'].map(z => [ZU[z][0] + ' bei 20 °C', zuF(z)]);
      else if (modus === 'familie') L0 = [1, 2, 17, 18].map(g => [FAMF[g][0], M.hd(FAMF[g][1], FAMF[g][2])]);
      let xx = x; for (const [t, f] of L0) { c.font = M.schrift('schild', kt); const tw = c.measureText(t).width + 30 * kt; if (xx + tw > x + bmax) { xx = x; y += 26 * kt; }
        c.fillStyle = M.alpha(f, dk() ? .3 : .22); L.rr(c, xx, y - 9 * kt, 16 * kt, 16 * kt, 4 * kt); c.fill(); c.strokeStyle = f; c.lineWidth = 1.4; c.stroke(); M.text(c, t, xx + 22 * kt, y + 4 * kt, { stufe: 'schild', k: kt }); xx += tw; }
      return y; };

    // Schalenmodell klein
    const schalen = (e, cx, cy, R, kt) => { const n = e.sch.length, r0 = R * .2; c.save();
      for (let i = 0; i < n; i++) { const r = r0 + (R - r0) * (i + 1) / n; c.strokeStyle = M.hd('rgba(37,99,235,.55)', 'rgba(96,165,250,.55)'); c.lineWidth = 1.3; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
        const ne = e.sch[i], er = Math.max(2.2, Math.min(4.2 * kt, Math.PI * r / Math.max(ne, 1) * .38)); for (let j = 0; j < ne; j++) { const w = j / ne * Math.PI * 2 - Math.PI / 2 + i * .3 + T * .25 / (i + 1);
          const ex = cx + Math.cos(w) * r, ey = cy + Math.sin(w) * r, g = c.createRadialGradient(ex - er * .35, ey - er * .35, 0, ex, ey, er); g.addColorStop(0, '#dbeafe'); g.addColorStop(.5, '#3b82f6'); g.addColorStop(1, '#1e3a8a'); c.fillStyle = g; c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fill(); } }
      const g = c.createRadialGradient(cx - r0 * .35, cy - r0 * .35, 0, cx, cy, r0); g.addColorStop(0, '#fecaca'); g.addColorStop(.5, '#dc2626'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r0 * .8, 0, 7); c.fill();
      c.font = M.font(Math.max(12, r0 * .55), 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.Z + '+', cx, cy + .5); c.textBaseline = 'alphabetic'; c.restore(); };
    const schalenText = e => e.sch.map((n, i) => SCHALE[i] + ' ' + n).join(' · ');
    const tempText = e => { const t = TEMP[e.s]; if (!t) return null; if (t.length === 1) return t[0]; return 'Schmelzen ' + grad(t[0]) + ' · Sieden ' + grad(t[1]); };

    // Infokarte zum gewählten Element
    const infoKarte = (e, x, y, w, hMax, kt) => { const K = M.karte(c, x, y, w, hMax, { k: kt, streifen: false }); const ix = x + 14 * kt, ib = w - 28 * kt;
      const tw = 112 * kt, th = 124 * kt, tf = e.a ? artF(e.a) : M.fach();
      c.save(); L.rr(c, ix, y + 14 * kt, tw, th, 10 * kt); c.fillStyle = M.alpha(tf, dk() ? .22 : .16); c.fill(); c.strokeStyle = tf; c.lineWidth = 2; c.stroke(); c.restore();
      M.text(c, String(e.Z), ix + 8 * kt, y + 34 * kt, { stufe: 'status', k: kt }); M.text(c, e.m.startsWith('[') ? e.m : e.m + ' u', ix + tw - 8 * kt, y + 34 * kt, { stufe: 'achse', al: 'right', k: kt });
      c.font = M.font(52 * kt, 800); c.textAlign = 'center'; c.fillStyle = e.zu === 'g' || e.zu === 'l' ? zuF(e.zu) : M.farbe('text'); c.fillText(e.s, ix + tw / 2, y + 100 * kt);
      M.text(c, e.n, ix + tw / 2, y + 126 * kt, { stufe: 'schild', al: 'center', k: kt });
      const rx = ix + tw + 14 * kt, rb = ib - tw - 14 * kt; let yy = y + 36 * kt;
      M.text(c, istHG(e.g) ? HG[e.g] + '. Hauptgruppe' : 'Nebengruppe (Gruppe ' + e.g + ')', rx, yy, { stufe: 'titel', k: kt }); yy += 22 * kt;
      M.text(c, 'Periode ' + e.p + (istHG(e.g) && e.Z > 1 && e.a !== 'u' ? ' · ' + FAM[e.g] : ''), rx, yy, { stufe: 'erklaerung', k: kt }); yy += 28 * kt;
      M.schild(c, ART[e.a][0].replace(' (Nichtmetall)', ''), rx, yy, { farbe: artF(e.a), k: kt, klemmen: false }); yy += 30 * kt;
      M.schild(c, e.zu === '?' ? 'Zustand unbekannt' : ZU[e.zu][0] + ' bei 20 °C', rx, yy, { farbe: zuF(e.zu), k: kt, klemmen: false });
      yy = y + th + 40 * kt; c.font = M.schrift('text', kt); c.fillStyle = M.farbe('text'); c.textAlign = 'left';
      const zeilen = [`Ordnungszahl ${e.Z}: ${e.Z} Protonen im Kern, ${e.Z} Elektronen in der Hülle`, `Atommasse: ${e.m.startsWith('[') ? 'Massenzahl ' + e.m.slice(1, -1) + ' (langlebigstes Isotop)' : '≈ ' + e.m + ' u'}`,
        `Schalen${e.a === 'u' ? ' (berechnet)' : ''}: ${schalenText(e)}`];
      if (istHG(e.g)) zeilen.push('Außenelektronen: ' + e.sch.at(-1)); if (e.r) zeilen.push('Atomradius ≈ ' + e.r + ' pm' + (e.a === 'e' ? ' (Schätzwert)' : ''));
      const tt = tempText(e); if (tt) zeilen.push(tt); if (RADIOAKTIV.has(e.Z) || e.a === 'u') zeilen.push(e.a === 'u' ? '☢ künstlich hergestellt, radioaktiv, nur wenige Atome' : '☢ radioaktiv');
      if (e.Z === 57 || e.Z === 89) zeilen.push(`* steht für die ${e.Z === 57 ? 'Lanthanoide (Z = 57–71)' : 'Actinoide (Z = 89–103)'}, hier nicht einzeln gezeigt`);
      for (const z of zeilen) yy = M.umbruch(c, z, ix, yy, ib, 20 * kt) + 4 * kt;
      const rest = y + hMax - yy - 10 * kt, bild = BILD[e.s];
      const sR = Math.min(66 * kt, (bild ? (rest - 200 * kt) : rest - 20 * kt) / 2 - 8 * kt);
      if (sR > 34 * kt) { const scx = ix + ib / 2, scy = yy + sR + 6 * kt; schalen(e, scx, scy, sR, kt); M.text(c, 'Schalenmodell', ix, yy + 12 * kt, { stufe: 'achse', k: kt }); yy = scy + sR + 12 * kt; }
      if (bild) { const bh = Math.min(ib * .62, y + hMax - yy - 46 * kt); if (bh > 80 * kt) { M.bildfeld(c, ix, yy, ib, bh, () => stoffBild(c, e.s, ix, yy, ib, bh, T), { k: kt });
          M.text(c, STOFF[e.s][0], ix, yy + bh + 20 * kt, { stufe: 'schild', k: kt }); treffer.push({ bild: e.s, b: { x: ix, y: yy, w: ib, h: bh } }); } }
      return K; };

    // ---------------- Ansichten ----------------
    const zeichnePSE = (W, H, kt) => { const rb = Math.min(370 * kt, W * .31), G = lage(14 * kt, 46 * kt, W - rb - 40 * kt, H - 130 * kt, kt);
      tabelle(G, kt, farbe, wahl); const ly = legende(G.x0 + G.pl, G.y0 + G.h + 26 * kt, kt, farbe, G.w - G.pl);
      M.text(c, '* La und Ac stehen für die Lanthanoide und Actinoide. Masse in u (gerundet), [ ] = künstlich bzw. instabil.', G.x0 + G.pl, ly + 30 * kt, { stufe: 'achse', k: kt });
      infoKarte(NZ[wahl], W - rb - 14 * kt, 14 * kt, rb, H - 28 * kt, kt);
      M.status(c, 'Periodensystem: Element antippen', { metall: 'Einfärbung: Metalle, Halbmetalle, Nichtmetalle', zustand: 'Einfärbung: Aggregatzustand bei 20 °C', familie: 'Einfärbung: Elementfamilien', ohne: 'ohne Einfärbung' }[farbe], { k: kt }); };

    const HGR = [1, 2, 13, 14, 15, 16, 17, 18];
    const zeichneTrend = (W, H, kt) => { const rb = Math.min(340 * kt, W * .29), x0 = 60 * kt, y0 = 78 * kt, bw = W - rb - x0 - 40 * kt, bh = H - y0 - 40 * kt;
      const cw = Math.min(bw / 8, bh / 6 * 1.05), chh = cw / 1.05; treffer = [];
      for (let i = 0; i < 8; i++) M.text(c, HG[HGR[i]], x0 + i * cw + cw / 2, y0 - 12 * kt, { stufe: 'status', al: 'center', k: kt });
      for (let p = 1; p <= 6; p++) M.text(c, String(p), x0 - 18 * kt, y0 + (p - 1) * chh + chh / 2 + 5 * kt, { stufe: 'status', al: 'center', k: kt });
      M.text(c, 'Periode', x0 - 18 * kt, y0 - 12 * kt, { stufe: 'achse', al: 'center', k: kt });
      const maxR = Math.min(cw, chh) * .37;
      for (const e of E) { if (!istHG(e.g) || e.p > 6) continue; const i = HGR.indexOf(e.g), x = x0 + i * cw, y = y0 + (e.p - 1) * chh, cx = x + cw / 2, akt = trendWahl === e.Z;
        c.save(); L.rr(c, x + 2, y + 2, cw - 4, chh - 4, 6 * kt);
        if (trend === 'metall') { const f = artF(e.a); c.fillStyle = M.alpha(f, dk() ? .3 : .22); c.fill(); c.strokeStyle = M.alpha(f, .9); c.lineWidth = 1.2; c.stroke(); c.restore();
          c.font = M.font(Math.min(28 * kt, chh * .34), 700); c.textAlign = 'center'; c.fillStyle = M.farbe('text'); c.fillText(e.s, cx, y + chh * .5);
          M.text(c, ART[e.a][0].replace(' (Nichtmetall)', ''), cx, y + chh * .78, { stufe: 'achse', al: 'center', k: kt }); }
        else { c.fillStyle = M.alpha(M.farbe('surface'), .6); c.fill(); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke(); c.restore();
          const r = e.r / 250 * maxR, cy = y + chh * .53, f = artF(e.a); c.save(); if (e.a === 'e') { c.setLineDash([4, 3]); c.strokeStyle = f; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.globalAlpha = .55; }
          const g = c.createRadialGradient(cx - r * .38, cy - r * .42, r * .05, cx, cy, r); g.addColorStop(0, M.mischen(f, '#ffffff', .65)); g.addColorStop(.5, f); g.addColorStop(1, M.mischen(f, '#000000', .45)); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.restore();
          M.text(c, e.s, x + 9 * kt, y + 22 * kt, { stufe: 'status', k: kt });
          M.text(c, e.r + ' pm', cx, y + chh - 8 * kt, { stufe: 'achse', al: 'center', k: kt }); }
        if (akt) M.markiere(c, x + 2, y + 2, cw - 4, chh - 4, { r: 6 * kt });
        treffer.push({ e, b: { x, y, w: cw, h: chh } }); }
      if (trend === 'metall') { /* Grenzlinie zwischen Metallen und den übrigen Elementen, aus der Einteilung berechnet (ohne Wasserstoff) */
        const art = (i, p) => { const q = E.find(z => z.p === p && z.g === HGR[i]); return q && q.Z !== 1 ? (q.a === 'm' ? 'm' : 'x') : null; };
        c.save(); c.strokeStyle = M.hd('#0f172a', '#f8fafc'); c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath();
        for (let p = 2; p <= 6; p++) for (let i = 0; i < 8; i++) { const a = art(i, p); if (!a) continue; const r = i < 7 ? art(i + 1, p) : null, u = p < 6 ? art(i, p + 1) : null;
          if (r && r !== a) { c.moveTo(x0 + (i + 1) * cw, y0 + (p - 1) * chh); c.lineTo(x0 + (i + 1) * cw, y0 + p * chh); }
          if (u && u !== a) { c.moveTo(x0 + i * cw, y0 + p * chh); c.lineTo(x0 + (i + 1) * cw, y0 + p * chh); } }
        c.stroke(); c.restore(); }
      if (pfeile) { const pf = (xa, ya, xb, yb, t, f) => { c.save(); c.strokeStyle = f; c.fillStyle = f; c.lineWidth = 5 * kt; c.lineCap = 'round'; c.globalAlpha = .75; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke(); const w = Math.atan2(yb - ya, xb - xa);
          c.beginPath(); c.moveTo(xb + Math.cos(w) * 14 * kt, yb + Math.sin(w) * 14 * kt); c.lineTo(xb + Math.cos(w + 2.4) * 16 * kt, yb + Math.sin(w + 2.4) * 16 * kt); c.lineTo(xb + Math.cos(w - 2.4) * 16 * kt, yb + Math.sin(w - 2.4) * 16 * kt); c.closePath(); c.fill(); c.restore();
          M.schild(c, t, (xa + xb) / 2, (ya + yb) / 2, { farbe: f, al: 'center', k: kt }); };
        const f = M.fach(); if (trend === 'radius') { pf(x0 + 8 * cw - 30 * kt, y0 + 30 * kt, x0 + 30 * kt, y0 + 30 * kt, 'Atomradius nimmt zu', f); pf(x0 + 6 * kt, y0 + 40 * kt, x0 + 6 * kt, y0 + 6 * chh - 30 * kt, 'nimmt zu', f); }
        else pf(x0 + 7.4 * cw, y0 + .6 * chh, x0 + .7 * cw, y0 + 5.5 * chh, 'Metallcharakter nimmt zu', f); }
      // rechte Karte: Daten des gewählten Elements
      const kx = W - rb - 14 * kt, e = trendWahl ? NZ[trendWahl] : null;
      const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: trend === 'radius' ? 'Atomradius' : 'Metallcharakter',
        text: trend === 'radius' ? 'Kreise maßstäblich zum Radius des Atoms (Kovalenzradius in Pikometern, 1 pm = 0,000 000 001 mm). Edelgase gestrichelt: Schätzwerte. Nebengruppen sind ausgelassen.' : 'Metalle glänzen, sind verformbar und leiten Strom und Wärme. Nichtmetalle sind meist spröde oder gasförmig und leiten kaum. Halbmetalle liegen dazwischen. Die dicke Treppenlinie trennt Metalle von den übrigen Elementen.' });
      let y = K.y + K.h + 14 * kt;
      if (e) { const K2 = M.karte(c, kx, y, rb, null, { k: kt, aktiv: true, titel: e.n + ' (' + e.s + ')', text: `${HG[e.g]}. Hauptgruppe, Periode ${e.p} · ${e.sch.length} Schalen · ${e.sch.at(-1)} Außenelektron${e.sch.at(-1) > 1 ? 'en' : ''} · ${e.Z} Protonen\nAtomradius ≈ ${e.r} pm · ${ART[e.a][0]}` }); y += K2.h + 14 * kt; }
      else { const K2 = M.karte(c, kx, y, rb, null, { k: kt, text: 'Tippe Elemente an und vergleiche: in einer Gruppe von oben nach unten, in einer Periode von links nach rechts.' }); y += K2.h + 14 * kt; }
      if (trend === 'radius') { const reihe = [3, 11, 19, 37, 55].map(z => NZ[z]); const per = [11, 12, 13, 14, 15, 16, 17].map(z => NZ[z]);
        M.karte(c, kx, y, rb, null, { k: kt, titel: 'Messwerte zum Vergleich (pm)', streifen: false, textFarbe: 'text', text: 'I. Hauptgruppe:\n' + reihe.map(q => q.s + ' ' + q.r).join(' · ') + '\n3. Periode:\n' + per.map(q => q.s + ' ' + q.r).join(' · ') }); }
      M.status(c, trend === 'radius' ? 'Trend: Atomradius der Hauptgruppenelemente' : 'Trend: Metallcharakter', pfeile ? 'Trendpfeile eingeblendet' : 'Vergleiche die Werte – wo sind die Atome groß, wo klein?', { k: kt }); };

    const zeichneStoffe = (W, H, kt) => { treffer = []; const gx0 = W * .56, gw = W - gx0 - 14 * kt, sp = 4, n = STOFF_ORDNUNG.length, zeilen = Math.ceil(n / sp), tg = 8 * kt, lz = 24 * kt;
      const tw = (gw - (sp - 1) * tg) / sp, th = Math.min(tw * .8, (H - 58 * kt - (zeilen - 1) * tg) / zeilen - lz);
      STOFF_ORDNUNG.forEach((s, i) => { const x = gx0 + (i % sp) * (tw + tg), y = 46 * kt + Math.floor(i / sp) * (th + lz + tg);
        M.bildfeld(c, x, y, tw, th, () => stoffBild(c, s, x, y, tw, th, T), { k: kt }); M.text(c, NS[s].n, x + tw / 2, y + th + 17 * kt, { stufe: s === stoff ? 'status' : 'hinweis', al: 'center', k: kt, farbe: s === stoff ? M.fach() : null });
        if (s === stoff) M.markiere(c, x, y, tw, th, { r: 12 }); treffer.push({ bild: s, b: { x, y, w: tw, h: th + lz } }); });
      const bx = 14 * kt, by = 48 * kt, bw = gx0 - bx - 18 * kt, bh = Math.min(bw * .68, H * .6), e = NS[stoff];
      M.bildfeld(c, bx, by, bw, bh, () => stoffBild(c, stoff, bx, by, bw, bh, T), { k: kt });
      const t = tempText(e), K = M.karte(c, bx, by + bh + 14 * kt, bw, null, { k: kt, farbe: artF(e.a), titel: STOFF[stoff][0], text: STOFF[stoff][1] + '\n' + `${e.n} (${e.s}) · Ordnungszahl ${e.Z} · ${ART[e.a][0]} · ${ZU[e.zu][0]} bei 20 °C` + (t ? '\n' + t : '') });
      M.status(c, 'Stoffbilder: ' + n + ' Elemente', 'Gezeichnet nach Fotos – Bild rechts antippen', { k: kt }); return K; };

    // ---- Karte mit kleiner Tabelle: erst messen, dann zeichnen. zeilen: [{ z: [Zellen], n: Notiz, blass }]; sp = Spaltenanfänge (px bei kt = 1)
    const datenKarte = (x, y, w, kt, titel, kopf, sp, zeilen, fuss) => { const pad = 14 * kt, ix = x + pad, ib = w - 2 * pad, y0 = y + pad + 13 * kt + 26 * kt;
      const lauf = mal => { let yy = y0; c.textAlign = 'left';
        if (mal) kopf.forEach((t, i) => M.text(c, t, ix + sp[i] * kt, yy, { stufe: 'achse', k: kt })); yy += 21 * kt;
        for (const r of zeilen) { let hz = 0;
          r.z.forEach((t, i) => { const bw = (i < sp.length - 1 ? (sp[i + 1] - sp[i]) * kt : ib - sp[i] * kt) - 6 * kt; c.font = M.schrift(i ? 'text' : 'status', kt); c.fillStyle = M.farbe('text'); c.textAlign = 'left';
            const e = M.umbruch(c, String(t), ix + sp[i] * kt, yy, bw, 18 * kt, !mal); hz = Math.max(hz, e - yy); });
          yy += hz; if (r.n) { c.font = M.schrift('erklaerung', kt); c.fillStyle = r.blass ? M.alpha(M.farbe('muted'), .55) : M.farbe('muted'); yy = M.umbruch(c, r.n, ix, yy, ib, 18 * kt, !mal); } yy += 8 * kt; }
        if (fuss) { c.font = M.schrift('erklaerung', kt); c.fillStyle = M.farbe('muted'); yy = M.umbruch(c, fuss, ix, yy + 2 * kt, ib, 18 * kt, !mal); }
        return yy; };
      const hh = lauf(false) - y + pad - 8 * kt; const K = M.karte(c, x, y, w, hh, { k: kt, streifen: false, titel }); lauf(true); return K; };

    // ---- Elementfamilien ----
    // Alkalimetalle in Wasser: Beobachtungen und Zeiten als Richtwerte für etwa linsengroße Stücke (Kalium kleiner), Lehrerversuch
    const ALK = [['Li', 'Lithium', 181, '0,53', 'schwimmt, sprudelt gleichmäßig, behält seine Form, zischt kaum', 1 / 26], ['Na', 'Natrium', 98, '0,97', 'schmilzt zur silbrigen Kugel, flitzt zischend auf dem Wasser umher', 1 / 10], ['K', 'Kalium', 63, '0,86', 'entzündet sich sofort: violette Flamme, flitzt umher, knistert', 1 / 6]];
    const spur = [[], [], []]; let spurT = 0;
    const zeichneAlkali = (W, H, kt) => { const ty = M.labor(c, W, H, .8, { raum: true }), rb = Math.min(400 * kt, W * .36), bb = Math.min(210 * kt, (W - rb - 70 * kt) / 3.5), bhh = bb * .8;
      const zeit = T, neu = alkLauf && alkT - spurT > .07; if (neu) spurT = alkT;
      ALK.forEach(([s, n, smp, rho, beob, rate], i) => { const x = 26 * kt + bb * .65 + i * (bb * 1.3), fy = ty - bhh * .72, fort = alkLauf || alkFertig ? L.clamp(alkT * rate, 0, 1) : 0, lauf = fort > 0 && fort < 1;
        const z = rnd(500 + i); let px = x, py = fy;
        if (lauf && s !== 'Li') { const a = alkT * (s === 'K' ? 3.1 : 2.2); px = x + Math.sin(a * 1.3 + i) * bb * .3 + Math.sin(a * 2.7) * bb * .08; }
        if (lauf && s === 'Li') px = x + Math.sin(alkT * .4) * bb * .08;
        if (neu && lauf) spur[i].push([px, alkT]); if (spur[i].length > 160) spur[i].shift();
        M.becherglas(c, x, ty, bb, bhh, fy, M.hd('rgba(186,226,250,.55)', 'rgba(120,180,230,.26)'), { welle: lauf ? (s === 'K' ? 1.4 : .9) : .3, zeit, innen: () => {
          /* Phenolphthalein: rosa Schlieren entlang der Bahn, sie sinken langsam ab und verteilen sich */
          c.save(); c.beginPath(); c.rect(x - bb, fy + 1, 2 * bb, bhh); c.clip();
          spur[i].forEach(([sx, t0], q) => { if (q % 2) return; const a = Math.max(0, alkT - t0), r = (4 + a * 6) * kt, sy = fy + 6 * kt + a * 3 * kt, al = .14 * Math.exp(-a / 9);
            if (sy - r > ty || al < .01) return; c.save(); c.translate(sx, sy); c.scale(.8, 1.5); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(219,39,119,${al.toFixed(3)})`); g.addColorStop(1, 'rgba(219,39,119,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); });
          if (fort > 0) { c.fillStyle = `rgba(236,72,153,${(.22 * Math.min(1, fort * 1.1)).toFixed(3)})`; c.fillRect(x - bb, fy, 2 * bb, bhh); } c.restore();
          if (lauf) for (let j = 0; j < (s === 'Li' ? 7 : 10); j++) { const bx = px + (z() - .5) * 16 * kt, by2 = fy + 3 * kt + ((alkT * 40 + j * 13) % 16) * kt; M.blase(c, bx, by2, 1.5 + z() * 1.3); } } });
        // Metallstück auf der Wasseroberfläche
        if (fort < 1) { const s0 = (s === 'Li' ? 10 : s === 'Na' ? 10 : 8) * kt * (1 - fort * .75);
          if (s === 'Li' || fort === 0) klotz(c, px, py + s0 * .3, s0 * .62, KRUSTE[s], s === 'Li' ? null : SCHNITT, 600 + i);
          else { const g = c.createRadialGradient(px - s0 * .3, py - s0 * .6, 0, px, py - s0 * .2, s0); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#d5dadf'); g.addColorStop(.8, '#7d848b'); g.addColorStop(1, '#4a5056'); c.fillStyle = g; c.beginPath(); c.arc(px, py - s0 * .25, s0 * .75, 0, 7); c.fill(); }
          if (lauf && s === 'K') { const fl = 42 * kt; M.leuchten(c, px, py - fl * .45, fl * 1.2, [200, 140, 255], .55);
            for (let q = 0; q < 3; q++) { c.save(); c.globalAlpha = .5; c.fillStyle = q ? 'rgba(186,130,255,.75)' : 'rgba(255,236,255,.9)'; c.beginPath(); const hh = fl * (1 - q * .28) * (1 + .15 * Math.sin(T * 30 + q)), bq = (7 - q * 1.5) * kt;
              c.moveTo(px - bq, py - 2); c.quadraticCurveTo(px - bq * 1.2 + Math.sin(T * 20) * 3, py - hh * .55, px + Math.sin(T * 17 + q) * 3, py - hh); c.quadraticCurveTo(px + bq * 1.2, py - hh * .55, px + bq, py - 2); c.fill(); c.restore(); }
            for (let q = 0; q < 4; q++) { const a = T * 9 + q * 1.7; M.leuchten(c, px + Math.cos(a) * 16 * kt, py - 12 * kt - Math.abs(Math.sin(a * 1.3)) * 18 * kt, 3, [255, 220, 255], .9); } } }
        M.schild(c, n, x, ty + 20 * kt, { al: 'center', k: kt, aktiv: fort >= 1 }); });
      const kx = W - rb - 14 * kt; const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Alkalimetalle in Wasser', text: 'Wasser mit einigen Tropfen Phenolphthalein-Lösung (farblos). Je ein kleines Stück Metall wird hineingegeben.' });
      const an = alkLauf || alkFertig;
      datenKarte(kx, K.y + K.h + 12 * kt, rb, kt, 'Messwerte und Beobachtungen', ['Element', 'Schmelztemp.', 'Dichte'], [0, 96, 196],
        ALK.map(([s, n, smp, rho, beob, rate]) => { const sb = an && alkT * rate > .2; return { z: [n, smp + ' °C', rho + ' g/cm³'], n: sb ? beob : '… noch nicht beobachtet', blass: !sb }; })
          .concat([{ z: ['Rubidium', '39 °C', '1,53 g/cm³'], n: 'nur im Film: reagiert explosionsartig' }, { z: ['Caesium', '28 °C', '1,93 g/cm³'], n: 'nur im Film: noch heftiger' }]),
        alkFertig ? 'Nach der Reaktion: Die Lösung ist überall rosa. Das entstandene Gas, aufgefangen und angezündet: Knallgasprobe positiv.' : 'Hinweis: Phenolphthalein färbt sich in alkalischen Lösungen rosa.');
      M.status(c, alkFertig ? 'Reaktion beendet – vergleiche die Beobachtungen' : alkLauf ? 'Die Metalle reagieren … t = ' + alkT.toFixed(0) + ' s' : 'Lehrerversuch: Schutzscheibe, Schutzbrille, nur kleine Stücke', an ? 'Stücke etwa linsengroß (Kalium kleiner), Zeiten als Richtwerte' : 'Starte den Versuch im Regler', { k: kt }); };
    const HAL = [['F', 'Fluor', 'blassgelb', 'gasförmig', -220, -188, 'kein Schulversuch (zu gefährlich)'], ['Cl', 'Chlor', 'gelbgrün', 'gasförmig', -102, -34, 'glüht hell auf, brauner Rauch'], ['Br', 'Brom', 'rotbraun', 'flüssig', -7, 59, 'glüht auf, schwächer'], ['I', 'Iod', 'grauschwarz (Dampf violett)', 'fest', 114, 184, 'glüht nur schwach']];
    const zeichneHalogen = (W, H, kt) => { const ty = M.labor(c, W, H, .82, { raum: true }), rb = Math.min(440 * kt, W * .4), aw = W - rb - 40 * kt;
      const zx = 24 * kt + aw * .18, b = Math.min(72 * kt, aw * .13), zh = Math.min(ty - 110 * kt, 300 * kt);
      // Chlor im Standzylinder (mit Glasplatte), schwerer als Luft: unten dichter
      zylinder(c, zx, ty, b, zh, (o, u) => { const g = c.createLinearGradient(0, o, 0, u); g.addColorStop(0, 'rgba(196,214,72,.16)'); g.addColorStop(.5, 'rgba(186,206,60,.36)'); g.addColorStop(1, 'rgba(170,194,40,.55)'); c.fillStyle = g; c.fillRect(zx - b, o, 2 * b, u - o); }, true);
      // Brom: wenige Milliliter im verschlossenen Standzylinder, der Dampf füllt ihn
      const bx = 24 * kt + aw * .5; zylinder(c, bx, ty, b, zh, (o, u) => { const g = c.createLinearGradient(0, o, 0, u); g.addColorStop(0, 'rgba(190,80,30,.14)'); g.addColorStop(.7, 'rgba(170,55,20,.42)'); g.addColorStop(1, 'rgba(150,40,12,.62)'); c.fillStyle = g; c.fillRect(bx - b, o, 2 * b, u - o);
        const lg = c.createLinearGradient(bx - b / 2, 0, bx + b / 2, 0); lg.addColorStop(0, '#2a0703'); lg.addColorStop(.4, '#6b1306'); lg.addColorStop(1, '#2a0703'); c.fillStyle = lg; c.fillRect(bx - b, u - 15 * kt, 2 * b, 18 * kt); ellipse(c, bx, u - 15 * kt, b / 2, 2.5 * kt, '#8a2a0c'); }, true);
      // Iod: Kristalle in einem verschlossenen Erlenmeyerkolben, leicht erwärmt: violetter Dampf über den Kristallen
      const ix = 24 * kt + aw * .82, eb = b * 1.8, G = M.erlenmeyer(c, ix, ty, eb, eb * 1.25, null, null);
      c.save(); const vg = c.createLinearGradient(0, G.oben, 0, ty); vg.addColorStop(0, 'rgba(140,60,200,0)'); vg.addColorStop(.55, 'rgba(140,60,200,.06)'); vg.addColorStop(.85, 'rgba(128,48,190,.18)'); vg.addColorStop(1, 'rgba(120,40,180,.28)'); c.fillStyle = vg;
      c.beginPath(); c.moveTo(ix - G.hals / 2, G.bauch); c.lineTo(ix - eb / 2 + 6, ty - 4); c.lineTo(ix + eb / 2 - 6, ty - 4); c.lineTo(ix + G.hals / 2, G.bauch); c.closePath(); c.fill(); c.restore();
      const z = rnd(77); for (let i = 0; i < 40; i++) { const x = ix + (z() - .5) * eb * .66, y = ty - 6 - z() * 5 * kt, s = (3 + z() * 3.4) * kt, t = z(); c.save(); c.translate(x, y); c.rotate(z() * 3); c.fillStyle = t > .75 ? lin(c, -s, -s, s, s, ['#3b3550', '#a497d0', '#2a2536']) : '#2b2833'; c.beginPath(); c.moveTo(-s, -s * .3); c.lineTo(s * .7, -s * .45); c.lineTo(s, s * .3); c.lineTo(-s * .6, s * .4); c.closePath(); c.fill(); c.restore(); }
      c.fillStyle = lin(c, ix - G.hals / 2, 0, ix + G.hals / 2, 0, ['#5e4127', '#a07a52', '#6b4a2c']); L.rr(c, ix - G.hals / 2 - 2, G.oben - 12 * kt, G.hals + 4, 16 * kt, 3); c.fill(); /* Korkstopfen */
      [[zx, 'Chlor'], [bx, 'Brom'], [ix, 'Iod']].forEach(([x, t]) => M.schild(c, t, x, ty + 20 * kt, { al: 'center', k: kt }));
      const kx = W - rb - 14 * kt; const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Halogene (VII. Hauptgruppe)', text: 'Alle Halogene sind giftig. Versuche nur durch die Lehrkraft im Abzug.' });
      datenKarte(kx, K.y + K.h + 12 * kt, rb, kt, 'Messwerte und Beobachtungen', ['Element', 'Farbe', 'Zustand 20 °C', 'Smp. / Sdp.'], [0, 70, 186, 288],
        HAL.map(([s, n, f, zu, smp, sdp, eis]) => ({ z: [n, f, zu, grad(smp).replace(' °C', '') + ' / ' + grad(sdp)], n: 'Heiße Eisenwolle: ' + eis })));
      M.status(c, 'Halogene im Vergleich', 'Vergleiche Farbe, Zustand und Temperaturen von oben nach unten im PSE', { k: kt }); };
    const EDEL = [['He', 'Helium', -269, 'Ballongas, Atemgas beim Tieftauchen'], ['Ne', 'Neon', -246, 'Leuchtreklame'], ['Ar', 'Argon', -186, 'Schutzgas beim Schweißen, in Glühlampen'], ['Kr', 'Krypton', -153, 'Füllgas für Lampen und Isolierfenster'], ['Xe', 'Xenon', -108, 'Autoscheinwerfer, Blitzlampen']];
    const zeichneEdelgas = (W, H, kt) => { M.schemaFlaeche(c, W, H, { ton: 'che' }); const rb = Math.min(420 * kt, W * .38), bx = 14 * kt, by = 50 * kt, bw = W - rb - 42 * kt, bh = H - by - 70 * kt;
      M.bildfeld(c, bx, by, bw, bh, () => { c.save(); c.translate(bx, by); fotoGrund(c, bw, bh, true);
        EDEL.forEach(([s], i) => { const x = bw * (.12 + i * .19); roehre(c, x, bh * .1, bh * .84, Math.min(22 * kt, bw * .04), GLUEH[s], T + i); }); c.restore(); }, { k: kt, titel: 'Gasentladungsröhren unter Hochspannung' });
      EDEL.forEach(([s, n], i) => M.schild(c, n, bx + bw * (.12 + i * .19), by + bh + 20 * kt, { al: 'center', k: kt }));
      const kx = W - rb - 14 * kt; const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Edelgase (VIII. Hauptgruppe)', text: 'Farblose, geruchlose Gase. Sie kommen als einzelne Atome in der Luft vor (Argon fast 1 %).' });
      datenKarte(kx, K.y + K.h + 12 * kt, rb, kt, 'Messwerte und Beobachtungen', ['Element', 'Sdp.', 'Schalen'], [0, 90, 180],
        EDEL.map(([s, n, sdp, use]) => ({ z: [n, grad(sdp), NS[s].sch.join(' · ')], n: 'Verwendung: ' + use })), 'Versuch: Mit Natrium, heißer Eisenwolle oder einer Flamme reagieren Edelgase nicht. Eine Kerzenflamme erlischt in Argon.');
      M.status(c, 'Edelgase im Vergleich', 'Jedes Edelgas leuchtet in der Röhre in seiner eigenen Farbe', { k: kt }); };

    // ---- Quiz ----
    const zeichneQuiz = (W, H, kt) => { const rb = Math.min(360 * kt, W * .3), G = lage(14 * kt, 46 * kt, W - rb - 40 * kt, H - 80 * kt, kt), q = QUIZ[qOrd[qNr % qOrd.length]], fertig = qGeloest >= QUIZ.length;
      tabelle(G, kt, 'ohne', qAntw, e => qFalsch === e.Z && T - qFalschT < 1.6 || (!qAntw && qVers >= 2 && q[1].includes(e.Z) && Math.sin(T * 6) > 0));
      const kx = W - rb - 14 * kt; knoepfe = [];
      const Kq = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: fertig ? 'Geschafft!' : `Frage ${qGeloest + 1} von ${QUIZ.length}`, text: fertig ? `Alle Fragen gelöst. Beim ersten Versuch richtig: ${qRichtig} von ${QUIZ.length}.` : 'Tippe im Periodensystem an:\n\n' + q[0] + '.' });
      let y = Kq.y + Kq.h + 12 * kt;
      if (qAntw) { const e = NZ[qAntw], R = M.karte(c, kx, y, rb, null, { k: kt, farbe: 'gut', titel: '✓ Richtig: ' + e.n + ' (' + e.s + ')', text: `Ordnungszahl ${e.Z} · Schalen ${e.sch.join(' · ')} · ${ART[e.a][0]} · ${ZU[e.zu][0]} bei 20 °C` }); y += R.h + 12 * kt;
        if (!fertig) knoepfe.push({ box: M.knopf(c, kx, y, rb, 50 * kt, 'Nächste Frage ▶', { k: kt, aktiv: true }), fn: () => { qNr++; qAntw = null; qFalsch = null; qVers = 0; } }); }
      else if (qFalsch) { const e = NZ[qFalsch], R = M.karte(c, kx, y, rb, null, { k: kt, farbe: 'warn', titel: 'Das ist ' + e.n + ' (' + e.s + ')', text: qVers >= 2 ? 'Das gesuchte Element blinkt.' : 'Versuche es noch einmal.' }); y += R.h + 12 * kt; }
      if (fertig) knoepfe.push({ box: M.knopf(c, kx, y, rb, 50 * kt, '↺ Neues Quiz', { k: kt }), fn: quizNeu });
      M.text(c, `Richtig beim ersten Versuch: ${qRichtig} · Fehlversuche: ${qFehler}`, kx + 4 * kt, H - 16 * kt, { stufe: 'achse', k: kt });
      M.status(c, 'Quiz: Elemente im Periodensystem finden', 'Hilfe: In der Ansicht „Periodensystem“ nachschlagen', { k: kt }); };
    const quizTipp = Z => { if (qAntw || qGeloest >= QUIZ.length) return; const q = QUIZ[qOrd[qNr % qOrd.length]];
      if (q[1].includes(Z)) { qAntw = Z; if (qVers === 0) qRichtig++; qGeloest++; qFalsch = null; } else { qFalsch = Z; qFalschT = T; qVers++; qFehler++; } };

    v.loop(dt => { T += dt; const W = C.w, H = C.h, kt = Math.max(1, M.skala(W, H)); c.clearRect(0, 0, W, H);
      if (alkLauf) { alkT += dt; if (alkT * ALK[0][5] >= 1) { alkLauf = false; alkFertig = true; v.aktualisiere(); } }
      if (ansicht === 'familie') { if (fam === 'alkali') zeichneAlkali(W, H, kt); else if (fam === 'halogen') zeichneHalogen(W, H, kt); else zeichneEdelgas(W, H, kt); return; }
      M.schemaFlaeche(c, W, H, { ton: 'che' });
      if (ansicht === 'pse') zeichnePSE(W, H, kt); else if (ansicht === 'trend') zeichneTrend(W, H, kt); else if (ansicht === 'stoffe') zeichneStoffe(W, H, kt); else zeichneQuiz(W, H, kt); });

    v.zeiger(C.cv, { down: p => { const { x, y } = p;
      if (ansicht === 'quiz') { const b = knoepfe.find(q => x >= q.box.x && x <= q.box.x + q.box.w && y >= q.box.y && y <= q.box.y + q.box.h); if (b) { b.fn(); v.aktualisiere(); return; } }
      const t = treffer.find(q => x >= q.b.x && x <= q.b.x + q.b.w && y >= q.b.y && y <= q.b.y + q.b.h); if (!t) return;
      if (t.bild) { stoff = t.bild; stoffGes.add(stoff); if (ansicht === 'pse') { ansicht = 'stoffe'; ansWahl.setze('stoffe'); zeigeRegler(); } v.aktualisiere(); return; }
      if (ansicht === 'pse') { wahl = t.e.Z; gesehen.add(wahl); }
      else if (ansicht === 'trend') { trendWahl = trendWahl === t.e.Z ? null : t.e.Z; if (trendWahl) trendGes.add(trend + trendWahl); }
      else if (ansicht === 'quiz') quizTipp(t.e.Z);
      v.aktualisiere(); } });

    // ---------------- Regler ----------------
    const box = h('div');
    const verweis = h('div', { class: 'reihe' }, v.knopf('⚛️ Schalenmodell selbst bauen: Versuch „Atombau“', () => { location.hash = 'atombau'; }));
    const zeigeRegler = () => { box.innerHTML = '';
      if (ansicht === 'pse') box.append(v.titel('Einfärbung'), v.wahl([['metall', '🔩 Metall / Nichtmetall'], ['zustand', '🌡 Aggregatzustand (20 °C)'], ['familie', '👪 Elementfamilien'], ['ohne', '⬜ ohne']], farbe, w => { farbe = w; modiGesehen.add(w); }),
        v.text('Tippe ein Element an. Rechts stehen seine Daten, das Schalenmodell und – bei bekannten Elementen – ein Stoffbild. Im PSE: Ordnungszahl oben links, Atommasse unten.'), verweis);
      if (ansicht === 'trend') box.append(v.titel('Trend'), v.wahl([['radius', '⭕ Atomradius'], ['metall', '🔩 Metallcharakter']], trend, w => { trend = w; trendWahl = null; }),
        h('div', { class: 'reihe' }, v.knopf('↗ Trendpfeile ein/aus', () => { pfeile = !pfeile; })), v.text('Vergleiche zuerst selbst: Wie ändert sich der Radius in einer Gruppe nach unten, wie in einer Periode nach rechts? Erst dann die Pfeile einblenden.'));
      if (ansicht === 'stoffe') box.append(v.text('Die Bilder sind nach Fotos von Stoffproben gezeichnet. Tippe ein Bild an, um es groß zu sehen. Viele dieser Stoffe sind giftig oder reagieren heftig – in der Schule nur durch die Lehrkraft.'));
      if (ansicht === 'familie') { box.append(v.titel('Familie'), v.wahl([['alkali', '💧 Alkalimetalle + Wasser'], ['halogen', '🟢 Halogene'], ['edelgas', '💡 Edelgase']], fam, w => { fam = w; famGes.add(w); zeigeRegler(); }));
        if (fam === 'alkali') box.append(h('div', { class: 'reihe' }, v.knopf('▶ Metallstücke ins Wasser geben', () => { if (!alkLauf) { alkT = 0; spurT = 0; spur.forEach(a => { a.length = 0; }); alkLauf = true; alkFertig = false; } }, 'prim'), v.knopf('↺ Zurücksetzen', () => { alkT = 0; spurT = 0; spur.forEach(a => { a.length = 0; }); alkLauf = false; alkFertig = false; })),
          v.text('Lehrerversuch hinter einer Schutzscheibe, mit Schutzbrille. Nur kleine, entrindete Stücke verwenden, nie mit den Händen anfassen. Die Zeit läuft in echter Geschwindigkeit (Richtwerte).'));
        if (fam === 'halogen') box.append(v.text('Halogene sind giftig: nur im Abzug, nur durch die Lehrkraft. Fluor wird in der Schule nicht verwendet.'));
        if (fam === 'edelgas') box.append(v.text('Spektralröhren an Hochspannung nur mit dem passenden Netzgerät der Sammlung betreiben (Lehrerversuch).')); }
      if (ansicht === 'quiz') box.append(h('div', { class: 'reihe' }, v.knopf('↺ Neues Quiz', () => quizNeu())), v.text('Lies die Frage rechts und tippe das passende Element an. Nach zwei Fehlversuchen blinkt die Lösung.')); };
    const ansWahl = v.wahl([['pse', '🧮 Periodensystem'], ['trend', '📉 Trends'], ['stoffe', '🖼 Stoffbilder'], ['familie', '👪 Elementfamilien'], ['quiz', '❓ Quiz']], ansicht, w => { ansicht = w; if (w === 'familie') famGes.add(fam); zeigeRegler(); });
    v.regler.append(v.titel('Ansicht'), ansWahl, box); zeigeRegler();

    v.schritte([
      { text: 'Tippe im Periodensystem <b>Natrium</b>, <b>Chlor</b> und <b>Argon</b> an. Lies Ordnungszahl, Atommasse und Schalenbesetzung ab. Was haben Periode und Schalenzahl miteinander zu tun?', pruef: () => [11, 17, 18].every(z => gesehen.has(z)) },
      { text: 'Färbe nach dem <b>Aggregatzustand</b> ein. Welche beiden Elemente sind bei 20 °C flüssig? Tippe sie an.', pruef: () => modiGesehen.has('zustand') && gesehen.has(35) && gesehen.has(80) },
      { text: 'Färbe nach <b>Metall / Nichtmetall</b> ein. Wo im PSE stehen die Metalle? Wo verläuft die Grenze?', pruef: () => modiGesehen.has('metall') && gesehen.size >= 5 },
      { text: '<b>Trends → Atomradius:</b> Vergleiche Lithium, Natrium und Kalium und dann Natrium und Chlor. Formuliere zwei Regeln.', pruef: () => ['radius3', 'radius11', 'radius19', 'radius17'].filter(x => trendGes.has(x)).length >= 3, tipp: 'Zähle die Schalen und die Protonen.' },
      { text: '<b>Stoffbilder:</b> Sieh dir Natrium, Iod und Brom an. Beschreibe, wie sie aussehen.', pruef: () => ['Na', 'I', 'Br'].every(s => stoffGes.has(s)) },
      { text: '<b>Elementfamilien → Alkalimetalle:</b> Starte den Versuch. Ordne Lithium, Natrium und Kalium nach der Heftigkeit der Reaktion. Was zeigt die Rosafärbung?', pruef: () => alkFertig },
      { text: 'Vergleiche auch die <b>Halogene</b> und die <b>Edelgase</b>: Wie ändern sich die Siedetemperaturen von oben nach unten?', pruef: () => famGes.has('halogen') && famGes.has('edelgas') },
      { text: 'Löse das <b>Quiz</b> (mindestens 8 Fragen).', pruef: () => qGeloest >= 8 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => [
      v.tabelle(['Im PSE …', 'bedeutet …'], [['Ordnungszahl', 'Zahl der Protonen im Kern = Zahl der Elektronen im neutralen Atom'], ['Periode (Zeile)', 'Zahl der besetzten Elektronenschalen'], ['Hauptgruppe (I–VIII)', 'Zahl der Außenelektronen (Ausnahme: Helium hat 2)'], ['Atommasse', 'mittlere Masse eines Atoms in u (1 u ≈ Masse eines Protons)']]),
      v.tabelle(['Familie', 'Außenelektronen', 'typische Eigenschaften'], [['Alkalimetalle (I)', '1', 'weiche Leichtmetalle, reagieren heftig mit Wasser zu Lauge und Wasserstoff; nach unten immer heftiger'], ['Erdalkalimetalle (II)', '2', 'Metalle, reagieren mit Wasser langsamer als die Alkalimetalle'],
        ['Halogene (VII)', '7', 'giftige, farbige Nichtmetalle; nach unten höhere Schmelz- und Siedetemperaturen, geringere Reaktionsfreude'], ['Edelgase (VIII)', '8 (He: 2)', 'farblose Gase aus einzelnen Atomen, reagieren praktisch nicht']]),
      v.merke('Aufbau:', 'Die Elemente sind nach steigender Ordnungszahl geordnet. Elemente mit gleich vielen Außenelektronen stehen untereinander in einer Gruppe und verhalten sich chemisch ähnlich.'),
      v.merke('Atomradius:', 'In einer Gruppe nimmt der Atomradius von oben nach unten zu, weil eine Schale dazukommt. In einer Periode nimmt er von links nach rechts ab: Mehr Protonen ziehen die Elektronen auf derselben Zahl von Schalen stärker an.'),
      v.merke('Metallcharakter:', 'Metalle stehen links und unten, Nichtmetalle rechts oben, die Halbmetalle an der Treppenlinie dazwischen. Der Metallcharakter nimmt nach links unten zu.'),
      v.merke('Alkalimetalle und Wasser:', '2 Na + 2 H₂O → 2 NaOH + H₂. Es entstehen Natronlauge (Phenolphthalein wird rosa) und Wasserstoff (Knallgasprobe). Von Lithium über Natrium zu Kalium wird die Reaktion heftiger: Das eine Außenelektron ist weiter vom Kern entfernt und wird leichter abgegeben.'),
      v.text('Wie Protonen, Neutronen und Elektronen ein Atom bilden und wie sich die Elektronen auf die Schalen verteilen, zeigt der Versuch „Atombau: Schalenmodell“; Isotope stehen in „Atomkern und Isotope“. Quellen: IUPAC-Atommassen 2021, Kovalenzradien nach Cordero u. a. (2008), Schmelz- und Siedetemperaturen nach CRC Handbook – gerundet.')]);
    v.intern = { zustand: () => ({ ansicht, farbe, wahl, trend, trendWahl, pfeile, stoff, fam, alkT, alkFertig, qGeloest, gesehen: [...gesehen] }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansWahl.setze(o.ansicht); } if (o.farbe) { farbe = o.farbe; modiGesehen.add(o.farbe); } if (o.wahl) { wahl = o.wahl; gesehen.add(o.wahl); } if (o.trend) trend = o.trend; if ('trendWahl' in o) trendWahl = o.trendWahl;
        if (o.pfeile != null) pfeile = o.pfeile; if (o.stoff) { stoff = o.stoff; stoffGes.add(o.stoff); } if (o.fam) { fam = o.fam; famGes.add(o.fam); } if (o.alkT != null) { alkT = o.alkT; alkLauf = o.alkT > 0 && o.alkT * ALK[0][5] < 1; alkFertig = o.alkT * ALK[0][5] >= 1; }
        if (o.quiz) { quizTipp(o.quiz); } zeigeRegler(); }, daten: { E, NZ, NS, STOFF, BILD } };
  }
});
})();
