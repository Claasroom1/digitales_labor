// Digitales Labor – Biologie 3: Gebisse der Säugetiere (Hund, Rind, Schwein, Mensch) und Skelett & Bewegung
// (Themen aus den Schulbuch-Medienlisten, eigene Zeichnungen und Umsetzung)
'use strict';
(function () {
const h = L.h, M = L.mal; // M = gemeinsame Bausteine (Labor-Look)
const umbruch = (text, breite, c) => { const zeilen = []; let z0 = ''; text.split(' ').forEach(w => { const t = z0 ? z0 + ' ' + w : w; if (c.measureText(t).width > breite && z0) { zeilen.push(z0); z0 = w; } else z0 = t; }); if (z0) zeilen.push(z0); return zeilen; };
const KNOCHEN = '#f1e9d6', KNOCHEN_D = '#cdbf9f', KNOCHEN_R = '#8f7f60';
let GELB = false; // noch nicht eingesetzte Knochen im Baukasten leuchten gelb
const knochenFarbe = (c, x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, GELB ? '#fef9c3' : '#fbf7ec'); g.addColorStop(.55, GELB ? '#facc15' : KNOCHEN); g.addColorStop(1, GELB ? '#ca8a04' : KNOCHEN_D); return g; };

// =====================================================================
// Gebisse: Zahnformel je Kieferhälfte (oben / unten), Zahntypen, Kaubewegung
// =====================================================================
const TYP = { S: ['Schneidezahn', '#3b82f6'], E: ['Eckzahn', '#ef4444'], V: ['vorderer Backenzahn', '#22c55e'], B: ['hinterer Backenzahn', '#a855f7'], R: ['Reißzahn', '#f97316'] };
const TIERE = {
  hund: { name: 'Hund', kost: 'Fleischfresser (Raubtier)', formel: ['3 · 1 · 4 · 2', '3 · 1 · 4 · 3', 42],
    info: { S: 'klein: Fleisch vom Knochen abnagen, Fellpflege', E: 'Fangzähne: lang und spitz – Beute packen und festhalten', V: 'spitz und scharfkantig: Fleisch zerschneiden', B: 'mit Höckern: Fleisch und Knochen zerquetschen', R: 'größter Backenzahn: oberer und unterer Reißzahn gleiten wie Scherenblätter aneinander vorbei (Scherengebiss) und zerschneiden Fleisch und Sehnen' } },
  rind: { name: 'Rind', kost: 'Pflanzenfresser (Wiederkäuer)', formel: ['0 · 0 · 3 · 3', '3 · 1 · 3 · 3', 32],
    info: { S: 'nur unten: drücken das Gras gegen die Kauplatte und rupfen es ab', E: 'sieht aus wie ein Schneidezahn und arbeitet mit ihnen zusammen; oben fehlen die Eckzähne', V: 'breite Mahlzähne mit Schmelzfalten', B: 'große Mahlzähne mit scharfen Schmelzleisten: zermahlen das Gras bei seitlichen Kaubewegungen' } },
  schwein: { name: 'Schwein', kost: 'Allesfresser', formel: ['3 · 1 · 4 · 3', '3 · 1 · 4 · 3', 44],
    info: { S: 'nach vorn gerichtet: Nahrung aufnehmen und im Boden wühlen', E: 'Hauer: wachsen ein Leben lang, unten besonders groß – wühlen und verteidigen', V: 'spitzhöckerig: zerkleinern', B: 'breit mit runden Höckern: Pflanzen und Tiere zerquetschen und zermahlen' } },
  mensch: { name: 'Mensch', kost: 'Allesfresser', formel: ['2 · 1 · 2 · 3', '2 · 1 · 2 · 3', 32],
    info: { S: 'meißelförmig: Nahrung abbeißen', E: 'kegelförmig: festhalten und abreißen', V: 'zweihöckerig: zerkleinern', B: 'breit mit vier bis fünf Höckern: zermahlen' } }
};
// Alte Fachstiche (gemeinfrei bzw. CC BY 2.5) als zweite Ansicht – Zähne als antippbare Stellen darüber (Bildpixel, per Lupe ausgemessen)
// Eintrag: [Zahntyp, x, y, Radius, 'o' = Oberkiefer / 'u' = Unterkiefer]
const SCHAEDEL = {
  hund: { datei: 'Skull_of_a_dog.png', ausschnitt: null, zaehne: [
    ['S', 33, 240, 22, 'o'], ['E', 80, 252, 16, 'o'], ['E', 83, 286, 14, 'o'], ['V', 140, 249, 12, 'o'], ['V', 187, 255, 14, 'o'], ['V', 220, 270, 16, 'o'], ['R', 277, 294, 28, 'o'], ['B', 333, 306, 22, 'o'], ['B', 367, 294, 12, 'o'],
    ['S', 18, 402, 16, 'u'], ['E', 45, 372, 22, 'u'], ['V', 105, 395, 12, 'u'], ['V', 135, 387, 15, 'u'], ['V', 177, 384, 17, 'u'], ['V', 240, 375, 19, 'u'], ['R', 309, 363, 26, 'u'], ['B', 345, 372, 13, 'u'], ['B', 367, 366, 10, 'u']],
    hinweis: 'Maul geöffnet: Fang- und Reißzähne gut sichtbar.' },
  rind: { datei: 'Das_Rind,_Tafel_3.jpg', ausschnitt: [150, 300, 300, 304], zaehne: [
    ['S', 206, 578, 10, 'u'], ['S', 226, 584, 10, 'u'], ['K', 205, 555, 11, 'o'], ['L', 266, 558, 14, 'u'], ['V', 301, 531, 13, 'o'], ['V', 315, 522, 13, 'o'], ['B', 335, 509, 14, 'o'], ['B', 355, 495, 14, 'o'], ['B', 370, 482, 12, 'o']],
    hinweis: 'Unten vorn Schneidezähne, oben gegenüber die zahnlose Kauplatte.' },
  schwein: { datei: 'Skull_of_a_wild_hoag.png', ausschnitt: null, zaehne: [
    ['S', 461, 186, 14, 'o'], ['S', 476, 179, 10, 'u'], ['E', 383, 128, 11, 'o'], ['E', 381, 111, 10, 'u'], ['E', 402, 158, 12, 'u'], ['E', 415, 187, 11, 'u'],
    ['V', 340, 185, 10, 'o'], ['V', 318, 182, 12, 'o'], ['V', 295, 182, 12, 'o'], ['B', 262, 182, 13, 'o'], ['B', 232, 182, 13, 'o'], ['B', 210, 180, 10, 'o']],
    hinweis: 'Wildschwein (Schnauze rechts): Eckzähne als Hauer.' },
  mensch: { datei: 'Human_skull_lateral_view.jpg', ausschnitt: [0, 400, 640, 717], zaehne: [
    ['S', 88, 849, 15, 'o'], ['S', 106, 847, 12, 'o'], ['E', 125, 845, 12, 'o'], ['V', 144, 845, 12, 'o'], ['V', 167, 845, 13, 'o'], ['B', 206, 848, 22, 'o'], ['B', 255, 842, 22, 'o'], ['B', 306, 837, 22, 'o'],
    ['S', 93, 908, 12, 'u'], ['S', 106, 907, 10, 'u'], ['E', 121, 902, 11, 'u'], ['V', 140, 897, 12, 'u'], ['V', 162, 893, 13, 'u'], ['B', 200, 885, 20, 'u'], ['B', 253, 876, 20, 'u'], ['B', 294, 870, 20, 'u']],
    hinweis: 'Gebiss geschlossen: alle Zähne etwa gleich groß.' }
};
const EXTRA = { K: ['Kauplatte (kein Zahn)', '#64748b', 'harte, verhornte Platte im Oberkiefer statt der Schneidezähne'], L: ['Zahnlücke', '#94a3b8', 'zahnfreier Abschnitt zwischen Kauplatte und Backenzähnen: Platz für die Zunge, die das Gras umfasst'] };

// ---------------------------------------------------------------------
// Eigene Schädelzeichnungen (Seitenansicht, Schnauze links) als Vektordaten.
// Formvorlagen für Umriss und Proportionen: Hund und Schwein nach den gemeinfreien Stichen von Rothe/Frank/Steigl,
// Mensch nach der CC0-Zeichnung von M. Ruiz Villarreal (siehe grafiken/quellen.js); Rind nach eigenen Maßen, Proportionen geprüft an Ellenberger/Baum/Dittrich
// (gemeinfrei) und Fotos echter Schädel; Schwein als Hausschwein (eingesatteltes Profil, kleinere Hauer). Nichts abgepaust. Maße in Zeichnungseinheiten.
// Je Knochenteil: p Umriss, loecher/punkte Öffnungen, mulden Gruben, lichter Wölbungen, wuelste Leisten [Punkte, Breite, Stärke], rillen Furchen, linien Nähte.
// Punktliste = glatte Kurve durch die Punkte; dritter Wert 1 = Ecke. „pose“: Öffnungswinkel, in dem der Unterkiefer notiert ist.
// Zahn: [Typ, Form, x auf der Zahnlinie, Breite, Kronenhöhe, { dreh: nach vorn geneigt, k: Krümmung nach hinten, n: Höcker }]
// ---------------------------------------------------------------------
const ZEICHNUNG = {
  /* Haushund (mesocephal), eigene Maße, Proportionen kontrolliert am Fachstich und am Knochenschema der App: Gesichtsschädel (Nasenspitze bis Stirnabsatz) etwa so lang wie der Hirnschädel,
     Augenhöhle seitlich und hinten offen (nur das Augenhöhlenband, kein Knochenring), Scheitelkamm, kräftiger Jochbogen, großer Kronenfortsatz des Unterkiefers.
     Zahnformel 3-1-4-2 / 3-1-4-3: Prämolaren als einzelne, seitlich abgeplattete Spitzen mit Lücken, oberer P4 und unterer M1 als größte Zähne (Reißzähne). Unterkiefer geschlossen notiert. */
  hund: { rahmen: [-10, -10, 836, 520], weich: 5, tiefe: 7, rund: 1.6, gelenk: [612, 300], pose: 0, auf: .3, ruhe: .13, bogenSchatten: [.42, 1.6], bogenRelief: .75,
    hinweis: 'Fleischfresser: lange Fangzähne, große Reißzähne (Scherengebiss).',
    kopf: { p: [[24, 300, 1], [19, 286], [21, 268], [30, 254], [44, 243], [58, 230], [72, 213], [86, 196, 1], [150, 182], [220, 166], [290, 147], [338, 128], [378, 106], [420, 84], [470, 64], [520, 54], [580, 56], [640, 66], [700, 82], [752, 102], [792, 124], [816, 140, 1], [808, 170], [798, 214], [795, 256], [803, 288], [797, 312], [781, 321], [773, 350, 1], [757, 355], [750, 334], [740, 324], [718, 334], [692, 337], [668, 325], [652, 318], [642, 304], [630, 292], [612, 286], [596, 291], [588, 302, 1], [560, 305], [500, 314], [462, 328], [432, 342, 1], [400, 340], [350, 336], [300, 330], [250, 322], [200, 314], [150, 308], [100, 304], [60, 302]],
      loecher: [[[34, 256], [46, 242], [60, 228], [74, 211], [84, 200], [80, 216], [68, 234], [54, 250], [42, 260]]],
      punkte: [[676, 302, 9], [328, 268, 5]],
      dunkel: [[[[392, 150], [430, 130], [476, 128], [496, 150], [492, 186], [470, 210], [420, 218], [392, 202], [382, 174]], .62], [[[476, 160], [512, 156], [552, 176], [580, 214], [570, 252], [520, 232], [484, 214]], .36], [[[540, 140], [600, 120], [680, 132], [730, 170], [720, 230], [660, 258], [590, 250]], .1]],
      mulden: [[[[382, 140], [430, 114], [480, 112], [500, 130], [500, 196], [474, 222], [420, 228], [386, 214], [374, 176]], .42], [[[486, 150], [520, 116], [570, 86], [650, 86], [730, 116], [768, 168], [756, 234], [700, 268], [620, 276], [560, 258], [500, 228]], .15],
[[[700, 290], [740, 300], [736, 326], [700, 330]], .25]],
      lichter: [[[[680, 312], [720, 314], [740, 328], [716, 336], [684, 330]], .45], [[[100, 214], [200, 196], [300, 168], [360, 140], [370, 158], [300, 190], [200, 216], [110, 236]], .2], [[[86, 252], [104, 232], [124, 250], [116, 290], [96, 292]], .3]],
      wuelste: [[[[468, 66], [560, 58], [650, 72], [730, 98], [800, 130]], 9, .34], [[[810, 146], [800, 200], [796, 250]], 10, .3], [[[380, 138], [420, 114], [466, 108], [494, 116], [506, 134], [507, 150]], 11, .4],
        [[[504, 112], [530, 86], [560, 66]], 6, .22], [[[96, 290], [104, 256], [116, 222]], 12, .26], [[[372, 154], [370, 190], [380, 220]], 8, .22]],
      linien: [[[96, 198], [200, 178], [290, 152], [344, 132]], [[60, 300], [74, 262], [96, 198]], [[344, 132], [370, 162], [372, 212]], [[548, 58], [552, 104], [536, 140]], [[740, 98], [760, 160], [770, 230]]] },
    /* Jochbogen: schlanke Knochenspange, vorn breiter am Oberkiefer, hinten schmal zum Kiefergelenk; kleiner Stirnfortsatz nach oben (Ansatz des Augenhöhlenbandes) */
    bogen: { offen: 1, p: [[374, 222], [410, 228], [446, 228], [474, 222], [486, 214], [492, 206, 1], [500, 216], [530, 226], [570, 242], [608, 260], [638, 274], [656, 286, 1], [638, 291], [606, 278], [568, 262], [532, 250], [500, 246], [470, 250], [440, 260], [412, 268], [390, 266], [376, 252]],
      wuelste: [[[[392, 250], [440, 240], [500, 234], [560, 248], [630, 280]], 7, .24]] },
    kiefer: { p: [[30, 336, 1], [60, 340], [100, 346], [150, 352], [200, 358], [250, 366], [300, 374], [350, 380], [400, 384], [440, 386, 1], [452, 350], [468, 300], [486, 256], [506, 218], [530, 192], [556, 180, 1], [564, 206], [568, 240], [574, 272], [584, 304, 1], [596, 292], [614, 288], [630, 298], [628, 314], [612, 326], [606, 350], [612, 378], [628, 394], [638, 408, 1], [612, 420], [572, 440], [520, 450], [450, 452], [380, 448], [300, 440], [200, 431], [120, 420], [64, 404], [38, 382], [28, 356]],
      punkte: [[112, 404, 4], [170, 410, 3.5]],
      mulden: [[[[476, 340], [496, 262], [530, 200], [556, 236], [572, 300], [592, 350], [600, 392], [560, 410], [500, 400]], .3]],
      lichter: [[[[120, 432], [250, 440], [400, 446], [500, 444], [500, 436], [400, 432], [250, 424], [120, 414]], .25]] },
    marken: [['Augenhöhle (hinten offen)', 452, 176, 300, 24], ['Scheitelkamm', 640, 68, 700, 8], ['Jochbogen', 634, 280, 724, 410], ['Oberkiefer', 200, 250, 120, 120], ['Kiefergelenk', 612, 300, 700, 492]],
    linieO: [[24, 300], [60, 302], [100, 304], [150, 308], [200, 314], [250, 322], [300, 330], [350, 336], [400, 340], [432, 342]],
    linieU: [[30, 336], [60, 340], [100, 346], [150, 352], [200, 358], [250, 366], [300, 374], [350, 380], [400, 384], [440, 386]],
    oben: [['S', 'meissel', 33, 11, 20, { dreh: .3 }], ['S', 'meissel', 45, 12, 22, { dreh: .24 }], ['S', 'kegel', 59, 15, 28, { dreh: .2 }], ['E', 'horn', 104, 30, 84, { k: .5, dreh: .12 }],
      ['V', 'praem', 142, 16, 14, { n: 1 }], ['V', 'praem', 178, 34, 22], ['V', 'praem', 228, 40, 27], ['R', 'reissO', 297, 80, 48, { klinge: 1 }], ['B', 'hoecker', 358, 42, 22, { n: 2 }], ['B', 'hoecker', 395, 26, 14, { n: 1 }]],
    unten: [['S', 'meissel', 36, 9, 16, { dreh: .3 }], ['S', 'meissel', 45, 10, 17, { dreh: .28 }], ['S', 'meissel', 55, 11, 18, { dreh: .24 }], ['E', 'horn', 78, 26, 64, { k: .32, dreh: .36, vorn: 1 }],
      ['V', 'praem', 116, 14, 11, { n: 1 }], ['V', 'praem', 150, 30, 19], ['V', 'praem', 194, 36, 23], ['V', 'praem', 240, 40, 26], ['R', 'reissU', 304, 78, 42], ['B', 'hoecker', 366, 30, 16, { n: 2 }], ['B', 'hoecker', 393, 16, 9, { n: 1 }]] },
  rind: { rahmen: [-20, -130, 1030, 572], weich: 6, tiefe: 9, rund: 1.4, gelenk: [748, 250], pose: 0, auf: .1, ruhe: .012, hornVorn: 1,
    hinweis: 'Pflanzenfresser: Kauplatte statt oberer Schneidezähne, Zahnlücke, breite Mahlzähne.',
    /* Seitenansicht nach eigenen Maßen; Proportionen (Lage von Augenhöhle, Kiefergelenk, Zahnreihe, Höhe des Unterkieferastes) geprüft an der gemeinfreien Tafel von Ellenberger/Baum/Dittrich und an Fotos echter Rinderschädel – nichts abgepaust */
    horn: { ton: [.97, .95, .9], p: [[812, 60], [808, 28], [802, -4], [792, -36], [779, -64], [766, -86], [756, -98], [760, -104], [774, -98], [798, -78], [824, -48], [850, -12], [872, 26], [890, 60], [896, 84], [870, 102], [836, 92], [814, 76]], wuelste: [[[[892, 84], [866, 92], [834, 82], [812, 62]], 13, .3]],
      rillen: [[[[840, 66], [826, 14], [806, -38], [782, -76]], 3, .14], [[[866, 74], [850, 22], [826, -24], [800, -64]], 3, .14], [[[884, 74], [866, 36], [844, -2]], 3, .12]] },
    kopf: { p: [[38, 384], [33, 376], [40, 368], [70, 346], [109, 322], [145, 304], [182, 287], [215, 270], [242, 257], [258, 246], [266, 238, 1], [256, 234], [240, 230, 1], [248, 220], [270, 205], [300, 186], [376, 152], [450, 121], [520, 92], [561, 76], [600, 66], [660, 56], [720, 48], [780, 43], [820, 42], [850, 44], [876, 54], [894, 74], [900, 100], [898, 124], [892, 160], [884, 200], [876, 236], [882, 256], [884, 276], [872, 292], [858, 296], [850, 320], [842, 344, 1], [832, 322], [826, 300], [808, 292], [792, 300], [778, 286], [760, 262], [742, 250], [720, 262], [690, 286], [655, 316], [620, 346], [596, 372], [580, 392], [566, 398], [500, 397], [400, 396], [298, 396], [270, 392], [240, 388], [200, 386], [150, 386], [100, 388], [60, 388]],
      loecher: [[[706, 155], [695, 189], [667, 210], [633, 210], [605, 189], [594, 155], [605, 121], [633, 100], [667, 100], [695, 121]]],
      punkte: [[300, 326, 8], [320, 338, 4], [802, 274, 7]],
      mulden: [[[[300, 300], [360, 250], [440, 220], [470, 260], [440, 320], [360, 344], [310, 336]], .2], [[[752, 104], [800, 90], [846, 104], [858, 150], [842, 196], [800, 214], [762, 208], [750, 160]], .5], [[[590, 250], [700, 236], [740, 262], [690, 292], [640, 330], [600, 372], [578, 360], [580, 300]], .4], [[[850, 130], [892, 120], [880, 236], [856, 246], [842, 200]], .26],
        [[[80, 372], [150, 332], [220, 290], [250, 300], [200, 350], [120, 380]], .12], [[[790, 290], [826, 296], [842, 330], [826, 322], [800, 312]], .3]],
      lichter: [[[[336, 344], [372, 334], [388, 356], [364, 372], [338, 366]], .55], [[[330, 190], [470, 132], [600, 80], [760, 54], [760, 72], [600, 94], [470, 156], [330, 214]], .3], [[[420, 340], [520, 330], [560, 350], [540, 380], [430, 382]], .2], [[[210, 236], [262, 216], [280, 232], [240, 240]], .25]],
      wuelste: [[[[595, 187], [587, 155], [595, 123], [618, 100], [650, 92], [682, 100], [705, 123]], 14, .32], [[[748, 104], [790, 90], [830, 88], [858, 104]], 12, .3], [[[896, 104], [888, 160], [878, 216]], 11, .26], [[[360, 352], [410, 310], [450, 270]], 12, .2], [[[262, 246], [215, 274], [150, 306], [80, 344]], 8, .2], [[[246, 226], [290, 200], [376, 160]], 8, .16],
        [[[314, 392], [316, 362]], 15, .1], [[[348, 392], [350, 358]], 16, .1], [[[385, 392], [387, 356]], 17, .1], [[[428, 392], [430, 352]], 20, .11], [[[478, 392], [480, 350]], 22, .11], [[[532, 392], [534, 352]], 22, .11]],
      linien: [[[266, 238], [330, 214], [400, 188], [470, 178], [532, 176]], [[522, 130], [532, 152], [532, 176], [562, 172], [597, 160]], [[250, 252], [236, 300], [240, 350], [262, 390]], [[597, 160], [562, 172], [532, 200], [554, 232], [600, 224]], [[600, 224], [582, 246], [562, 268]], [[700, 52], [716, 80], [700, 100]]] },
    bogen: { offen: 1, p: [[698, 132], [703, 155], [696, 182], [677, 201], [650, 208], [623, 201], [604, 182], [578, 204], [530, 226], [482, 244], [446, 256, 1], [486, 262], [540, 252], [600, 246], [650, 242], [698, 240], [728, 244], [748, 256], [754, 246], [746, 230], [740, 208], [738, 180], [740, 150], [744, 124], [750, 104]],
      wuelste: [[[[470, 252], [530, 242], [600, 236], [660, 232], [710, 234], [740, 246]], 10, .22], [[[724, 130], [726, 160], [722, 190]], 12, .2]] },
    kiefer: { p: [[56, 440], [66, 432], [104, 428], [140, 432], [190, 440], [250, 454], [300, 462], [400, 462], [500, 462], [560, 462], [576, 440], [590, 400], [610, 340], [630, 290], [660, 244], [690, 206], [716, 172], [740, 142], [756, 124], [767, 130], [762, 168], [750, 210], [738, 244], [748, 248], [756, 244], [764, 252], [764, 268], [768, 300], [774, 350], [770, 400], [752, 446], [722, 488], [680, 520], [630, 540], [570, 546], [495, 542], [420, 532], [345, 516], [250, 486], [174, 468], [110, 462], [70, 456]],
      punkte: [[150, 448, 5]],
      mulden: [[[[650, 330], [700, 270], [748, 270], [764, 340], [760, 410], [728, 470], [680, 500], [640, 470], [630, 400]], .3]],
      lichter: [[[[300, 488], [400, 506], [500, 518], [560, 522], [560, 536], [500, 532], [400, 520], [300, 500]], .3], [[[700, 470], [740, 430], [752, 470], [730, 500], [700, 500]], .2]],
      wuelste: [[[[580, 446], [604, 372], [634, 300], [672, 236], [708, 176]], 13, .26], [[[766, 290], [772, 360], [758, 430], [720, 486], [660, 524], [560, 538], [460, 530], [360, 510], [260, 482]], 10, .2], [[[742, 256], [746, 290]], 14, .2]] },
    marken: [['Hornzapfen', 820, -40, 934, -100], ['Stirnbein', 760, 62, 640, -40], ['Augenhöhle', 650, 140, 470, 30], ['Nasenbein', 290, 196, 230, 110], ['Kauplatte', 84, 392, 92, 262], ['Zahnlücke', 224, 390, 236, 542], ['Jochbogen', 690, 240, 934, 200], ['Kiefergelenk', 750, 252, 934, 330]],
    linieO: [[38, 386], [60, 388], [100, 388], [150, 386], [200, 386], [240, 388], [270, 392], [298, 396], [400, 396], [500, 397], [566, 398], [580, 396]],
    linieU: [[56, 440], [66, 432], [104, 428], [140, 432], [190, 440], [250, 454], [300, 462], [400, 462], [500, 462], [560, 462], [576, 444]],
    platte: [[40, 386], [70, 389], [110, 389], [150, 387], [154, 395], [112, 401], [70, 403], [44, 399]],
    extra: [['K', 96, 394, 30], ['L', 226, 402, 44]],
    oben: [['V', 'mahl', 314, 32, 34, { n: 1 }], ['V', 'mahl', 348, 36, 36, { n: 1 }], ['V', 'mahl', 385, 38, 37, { n: 1 }], ['B', 'mahl', 428, 48, 38, { n: 2 }], ['B', 'mahl', 478, 52, 38, { n: 2 }], ['B', 'mahl', 532, 56, 36, { n: 2 }]],
    unten: [['S', 'schaufel', 70, 30, 46, { dreh: .62 }], ['S', 'schaufel', 78, 30, 46, { dreh: .54 }], ['S', 'schaufel', 86, 30, 44, { dreh: .46 }], ['E', 'schaufel', 96, 28, 42, { dreh: .36 }],
      ['V', 'mahl', 316, 24, 24, { n: 1 }], ['V', 'mahl', 344, 32, 28, { n: 1 }], ['V', 'mahl', 378, 36, 30, { n: 1 }], ['B', 'mahl', 420, 48, 31, { n: 2 }], ['B', 'mahl', 470, 52, 31, { n: 2 }], ['B', 'mahl', 532, 72, 30, { n: 3 }]] },
  schwein: { rahmen: [0, -14, 1000, 510], weich: 6, tiefe: 9, rund: 1.4, gelenk: [804, 252], pose: 0, auf: .2, ruhe: .14,
    hinweis: 'Allesfresser: Eckzähne als Hauer, Backenzähne mit runden Höckern.',
    kopf: { p: [[30, 344], [30, 322], [44, 300], [58, 282], [52, 264], [34, 250, 1], [150, 244], [260, 236], [380, 224], [470, 208], [540, 184], [610, 148], [680, 108], [750, 68], [820, 34], [880, 12], [925, 2], [955, 10], [968, 36], [960, 78], [940, 125], [918, 170], [902, 210], [894, 244], [902, 268], [888, 290], [874, 294], [872, 330], [866, 374, 1], [854, 340], [844, 300], [822, 274], [800, 262], [790, 258], [770, 252], [720, 268], [660, 290], [615, 312], [602, 334], [540, 338], [440, 340], [340, 338], [280, 336], [248, 326], [220, 318], [192, 322], [160, 332], [120, 338], [80, 342], [50, 346]],
      loecher: [[[665, 150], [672, 122], [698, 108], [728, 112], [748, 128], [754, 150, 1], [770, 160], [786, 178], [778, 196], [750, 196], [722, 188], [690, 186], [670, 172]], [[36, 320], [48, 298], [60, 280], [56, 262], [74, 262], [84, 284], [72, 306], [54, 324]]],
      punkte: [[872, 250, 9], [330, 270, 6]],
      mulden: [[[[762, 110], [820, 62], [896, 36], [932, 84], [892, 160], [830, 200], [790, 170]], .42], [[[300, 262], [420, 250], [560, 226], [620, 246], [560, 292], [420, 302], [320, 298]], .2], [[[870, 180], [900, 170], [892, 250], [872, 262]], .22]],
      wuelste: [[[[940, 30], [936, 100], [912, 160], [896, 230]], 13, .16], [[[744, 104], [800, 60], [860, 26], [920, 6]], 11, .14], [[[64, 262], [200, 256], [380, 242], [500, 226]], 9, .14], [[[872, 296], [870, 336], [866, 366]], 12, .22]],
      lichter: [[[[196, 290], [240, 280], [262, 306], [232, 322], [200, 316]], .45]],
      linien: [[[60, 268], [200, 264], [380, 250], [500, 234], [600, 204], [652, 178]], [[560, 178], [600, 196], [640, 190], [662, 170]], [[250, 240], [262, 290], [250, 326]]] },
    bogen: { offen: 1, p: [[556, 240], [596, 216], [636, 200], [672, 192], [706, 196], [732, 190], [746, 174, 1], [758, 192], [784, 188], [806, 166], [820, 150], [834, 158], [832, 196], [820, 232], [806, 258], [792, 272], [768, 268], [744, 278], [708, 288], [672, 284], [638, 274], [600, 262], [570, 250]],
      wuelste: [[[[580, 240], [640, 216], [700, 210], [760, 208], [800, 196], [822, 164]], 11, .24]], mulden: [[[[640, 236], [700, 228], [760, 232], [770, 256], [700, 270], [646, 260]], .14]] },
    kiefer: { p: [[80, 372], [100, 374], [130, 380], [170, 376], [200, 370], [240, 368], [300, 378], [400, 381], [500, 381], [590, 377], [640, 364], [680, 332], [715, 290], [745, 255], [760, 236], [775, 238], [782, 252], [800, 244], [816, 250], [814, 268], [822, 310], [830, 360], [826, 410], [806, 450], [770, 478], [700, 492], [600, 496], [500, 494], [400, 486], [300, 472], [220, 452], [150, 428], [110, 408], [86, 390]],
      punkte: [[250, 424, 6], [300, 436, 5]],
      mulden: [[[[690, 360], [740, 290], [800, 290], [816, 380], [790, 450], [720, 466], [680, 420]], .28]] },
    kappe: [[232, 292], [254, 290], [276, 304], [282, 330], [262, 342], [238, 340], [225, 326], [224, 308]], kappeRand: [[233, 292], [224, 307], [225, 326], [236, 340]],
    marken: [['Augenhöhle', 700, 140, 560, 40], ['Oberkiefer', 420, 270, 300, 120], ['Kiefergelenk', 806, 256, 880, 410]],
    linieO: [[30, 344], [80, 342], [120, 338], [160, 332], [192, 322], [220, 318], [248, 326], [280, 336], [340, 338], [440, 340], [540, 338], [602, 334]],
    linieU: [[84, 372], [130, 380], [170, 376], [200, 370], [240, 368], [300, 378], [400, 381], [500, 381], [590, 377], [640, 364]],
    oben: [['S', 'kegel', 56, 30, 30, { dreh: .4 }], ['S', 'kegel', 88, 22, 18, { dreh: .2 }], ['S', 'kegel', 116, 15, 12], ['E', 'horn', 232, 36, 62, { k: -1.9, dreh: 1.2, sp: 1.6, vorn: 1 }],
      ['V', 'hoecker', 290, 18, 14, { n: 1 }], ['V', 'hoecker', 326, 28, 19, { n: 1 }], ['V', 'hoecker', 360, 30, 22, { n: 2 }], ['V', 'hoecker', 394, 30, 23, { n: 2 }], ['B', 'hoecker', 434, 42, 24, { n: 2 }], ['B', 'hoecker', 486, 54, 25, { n: 2 }], ['B', 'hoecker', 553, 74, 25, { n: 3 }]],
    unten: [['S', 'stift', 90, 16, 44, { dreh: 1.3, e: .45 }], ['S', 'stift', 98, 16, 42, { dreh: 1.22, e: .45 }], ['S', 'stift', 110, 14, 28, { dreh: 1.1, e: .45 }], ['E', 'horn', 200, 38, 78, { k: 1.4, dreh: .6, sp: 1.8, vorn: 1, e: .1 }],
      ['V', 'hoecker', 262, 14, 12, { n: 1 }], ['V', 'hoecker', 316, 26, 18, { n: 1 }], ['V', 'hoecker', 348, 28, 20, { n: 2 }], ['V', 'hoecker', 381, 30, 21, { n: 2 }], ['B', 'hoecker', 422, 42, 23, { n: 2 }], ['B', 'hoecker', 474, 54, 24, { n: 2 }], ['B', 'hoecker', 546, 80, 24, { n: 3 }]] },
  mensch: { rahmen: [-14, -16, 1236, 1232], weich: 8, tiefe: 11, rund: 2.6, gelenk: [562, 744], pose: 0, auf: .2, ruhe: .13,
    hinweis: 'Allesfresser: alle Zahntypen, alle Zähne etwa gleich hoch.',
    /* Seitenansicht, ausgerichtet an der Frankfurter Horizontalen (Unterrand der Augenhöhle bis Oberrand des Gehörgangs, etwa y 715); etwa 58 Einheiten je cm:
       Augenhöhle rund 3,5 cm hoch, Nasion bis Zahnreihe rund 7 cm, Jochbogen als schmale Brücke bis vor den Gehörgang, Warzenfortsatz hinter und unter dem Ohr */
    kopf: { p: [[22, 930], [28, 902], [42, 876], [40, 858], [24, 848, 1], [22, 810], [26, 760], [32, 712], [44, 672, 1], [64, 640], [92, 602], [118, 568], [136, 548], [124, 526], [108, 500], [104, 468], [110, 425], [122, 375], [140, 320], [166, 262], [200, 205], [245, 150], [300, 102], [365, 60], [440, 28], [520, 8], [600, 0], [690, 2], [780, 12], [870, 32], [950, 62], [1020, 100], [1080, 148], [1128, 205], [1162, 270], [1185, 340], [1200, 410], [1210, 480], [1217, 550], [1216, 620], [1206, 690], [1188, 745], [1160, 788], [1122, 816], [1068, 832], [1000, 838], [930, 838], [866, 836], [834, 838], [814, 852], [794, 874], [772, 894], [752, 894], [734, 876], [722, 850], [710, 826], [688, 814], [660, 806], [632, 786], [606, 758], [580, 732], [552, 744], [526, 780], [496, 806], [466, 826], [440, 856], [420, 890], [404, 930], [340, 926], [262, 928], [190, 930], [125, 931], [75, 931]],
      loecher: [[[306, 524], [260, 512], [210, 516], [172, 540], [156, 588], [160, 640], [176, 684], [204, 710], [246, 718], [282, 708], [302, 680], [310, 630], [310, 570]],
        [[48, 678], [62, 694], [80, 720], [94, 756], [96, 796], [86, 826], [66, 842], [44, 846], [34, 820], [34, 770], [38, 720], [42, 692]]],
      punkte: [[676, 738, 21], [164, 762, 5]],
      mulden: [[[[372, 520], [460, 440], [600, 420], [760, 450], [840, 530], [834, 630], [770, 690], [620, 694], [440, 694], [372, 668], [360, 590]], .2], [[[128, 760], [178, 770], [198, 820], [186, 880], [138, 896], [112, 866], [112, 800]], .16],
        [[[430, 768], [520, 750], [560, 744], [548, 790], [500, 802], [452, 812]], .45]],
      wuelste: [[[[118, 500], [170, 492], [230, 490], [290, 498], [336, 512]], 18, .22], [[[132, 552], [104, 586], [76, 622], [54, 660]], 12, .22], [[[744, 790], [756, 840], [764, 876]], 40, .3],
        [[[640, 700], [700, 700], [770, 690], [830, 660]], 10, .14], [[[100, 925], [104, 880], [110, 846]], 16, .14], [[[350, 500], [400, 400], [500, 300], [650, 250], [820, 270], [960, 350], [1050, 470], [1070, 580]], 6, .08]],
      linien: [[[600, 2], [586, 100], [566, 210], [544, 320], [528, 420], [520, 480]], [[352, 520], [410, 498], [470, 488], [520, 480], [540, 492], [610, 458], [700, 460], [782, 498], [828, 566], [840, 640], [866, 702]], [[540, 492], [530, 570], [540, 660]],
        [[1182, 330], [1124, 440], [1062, 550], [992, 630], [924, 684], [866, 702]], [[866, 702], [848, 770], [818, 836]], [[136, 556], [122, 604], [98, 650], [68, 690]]] },
    bogen: { offen: 1, p: [[316, 514], [340, 512], [352, 532], [354, 580], [360, 630], [372, 672], [404, 694], [450, 702], [510, 702], [560, 698], [604, 694], [630, 700], [634, 716], [618, 730], [590, 734], [556, 736], [530, 742], [480, 750], [430, 758], [396, 770], [370, 792], [330, 806], [290, 816], [268, 830], [254, 848], [238, 850], [224, 826], [210, 790], [198, 752], [202, 724], [226, 714], [262, 712], [290, 698], [302, 660], [304, 600], [302, 546]] },
    kiefer: { p: [[30, 1032], [80, 1032], [150, 1030], [230, 1026], [310, 1020], [370, 1012], [398, 1002], [406, 968], [410, 915], [414, 860], [422, 800], [430, 760], [438, 728], [450, 724], [462, 756], [486, 800], [512, 802], [530, 778], [542, 752], [556, 736], [576, 738], [588, 756], [580, 786], [566, 840], [552, 920], [538, 1000], [524, 1060], [506, 1105], [470, 1135], [420, 1158], [350, 1180], [270, 1200], [190, 1212], [120, 1215], [75, 1205], [48, 1185], [38, 1155], [46, 1120], [52, 1090], [40, 1062]],
      punkte: [[168, 1112, 8]],
      mulden: [[[[440, 880], [520, 860], [532, 1000], [492, 1080], [432, 1060], [422, 950]], .24]] },
    marken: [['Augenhöhle', 232, 600, -110, 470], ['Nasenbein', 96, 604, -110, 560], ['Nasenöffnung', 66, 760, -110, 660], ['Jochbein', 250, 780, -110, 760], ['Oberkiefer', 120, 880, -110, 860],
      ['Gehörgang', 676, 738, 860, 900], ['Warzenfortsatz', 762, 870, 860, 950], ['Kiefergelenk', 564, 748, 860, 1000], ['Jochbogen', 500, 726, 860, 1050], ['Unterkiefer', 430, 1100, 700, 1150, 1]],
    linieO: [[20, 930], [75, 931], [190, 930], [262, 928], [340, 926], [404, 930]],
    linieU: [[30, 1032], [150, 1030], [230, 1026], [310, 1020], [398, 1004]],
    /* Kronenhöhen nach echten Maßen: oberer Schneidezahn gut 1 cm, Mahlzahn etwa 7 mm */
    oben: [['S', 'meissel', 30, 34, 60, { dreh: .16 }], ['S', 'meissel', 62, 30, 54, { dreh: .1 }], ['E', 'kegel', 97, 38, 62], ['V', 'hoecker', 139, 42, 48, { n: 1 }], ['V', 'hoecker', 183, 42, 46, { n: 1 }],
      ['B', 'hoecker', 237, 62, 42, { n: 2, t: .14 }], ['B', 'hoecker', 300, 60, 40, { n: 2, t: .14 }], ['B', 'hoecker', 356, 50, 36, { n: 2, t: .14 }]],
    unten: [['S', 'meissel', 46, 26, 54, { dreh: .1 }], ['S', 'meissel', 74, 28, 54, { dreh: .06 }], ['E', 'kegel', 106, 34, 58], ['V', 'hoecker', 146, 40, 48, { n: 1 }], ['V', 'hoecker', 188, 42, 46, { n: 1 }],
      ['B', 'hoecker', 243, 64, 46, { n: 2, t: .14 }], ['B', 'hoecker', 306, 62, 44, { n: 2, t: .14 }], ['B', 'hoecker', 362, 52, 40, { n: 2, t: .14 }]] },
};
// Glatte Kurve durch Punkte (Catmull-Rom als Bézierkurven); zu = geschlossen
const kurve = (P, zu = true) => { const p = new Path2D(), n = P.length; if (!n) return p; const pk = i => zu ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  p.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < (zu ? n : n - 1); i++) { const a = pk(i - 1), b = pk(i), d = pk(i + 1), e = pk(i + 2);
    const c1 = b[2] ? b : [b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6], c2 = d[2] ? d : [d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6];
    p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], d[0], d[1]); }
  if (zu) p.closePath(); return p; };
// Gebogener, spitz zulaufender Körper (Fangzahn, Hauer, Horn): Start (x, y), Breite, Länge, Startrichtung a0, Gesamtkrümmung k
const hornPunkte = (x, y, w, len, a0, k, n = 9, sp = 1.5) => { const A = [], B = []; let px = x, py = y;
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + k * t, hw = w / 2 * (1 - .93 * Math.pow(t, sp)), nx = -Math.sin(a), ny = Math.cos(a); A.push([px + nx * hw, py + ny * hw]); B.push([px - nx * hw, py - ny * hw]); px += Math.cos(a) * len / n; py += Math.sin(a) * len / n; }
  return A.concat(B.reverse()); };
// Kronenform eines Zahns von der Seite: u = entlang des Kiefers (+ = nach hinten), v = aus dem Kiefer heraus
const zahnform = (f, w, h, o, band) => { const e = -(o.e != null ? h * o.e : Math.min(h * .2, band * .55)), n = o.n || 2, li = []; let P;
  if (f === 'meissel') P = [[-.38 * w, e, 1], [-.42 * w, .25 * h], [-.5 * w, .75 * h], [-.44 * w, .95 * h], [0, h], [.44 * w, .95 * h], [.5 * w, .75 * h], [.42 * w, .25 * h], [.38 * w, e, 1]];
  else if (f === 'schaufel') P = [[-.3 * w, e, 1], [-.32 * w, .3 * h], [-.5 * w, .72 * h], [-.44 * w, .95 * h], [0, h], [.44 * w, .95 * h], [.5 * w, .72 * h], [.32 * w, .3 * h], [.3 * w, e, 1]];
  else if (f === 'stift') P = [[-.5 * w, e, 1], [-.5 * w, .78 * h], [-.3 * w, .98 * h], [.1 * w, h], [.42 * w, .9 * h], [.5 * w, .7 * h], [.5 * w, e, 1]];
  else if (f === 'kegel') P = [[-.44 * w, e, 1], [-.5 * w, .3 * h], [-.42 * w, .66 * h], [-.18 * w, .93 * h], [0, h], [.18 * w, .93 * h], [.42 * w, .66 * h], [.5 * w, .3 * h], [.44 * w, e, 1]];
  else if (f === 'horn') { P = hornPunkte(0, e, w, h - e, Math.PI / 2, -(o.k || 0), 9, o.sp || 1.5); P[0][2] = 1; P[P.length - 1][2] = 1; }
  else if (f === 'praem') { P = n === 1 ? [[-.36 * w, e, 1], [-.4 * w, .05 * h], [-.5 * w, .24 * h], [-.36 * w, .62 * h], [-.04 * w, h, 1], [.34 * w, .6 * h], [.5 * w, .24 * h], [.4 * w, .05 * h], [.36 * w, e, 1]] /* Prämolar des Raubtiers: Hals im Zahnfach, seitlich abgeplattete Krone mit Haupthöcker, vorn und hinten kleine Nebenhöcker */
    : [[-.36 * w, e, 1], [-.42 * w, .06 * h], [-.5 * w, .2 * h], [-.43 * w, .34 * h], [-.33 * w, .44 * h], [-.18 * w, .78 * h], [-.05 * w, h, 1], [.1 * w, .7 * h], [.19 * w, .5 * h], [.27 * w, .5 * h], [.36 * w, .45 * h], [.47 * w, .27 * h], [.44 * w, .06 * h], [.36 * w, e, 1]];
    li.push([[-.05 * w, .9 * h], [-.04 * w, .2 * h]]); } /* Schmelzkante des Haupthöckers */
  else if (f === 'spitz') P =[[-.5 * w, e, 1], [-.5 * w, .1 * h], [-.34 * w, .42 * h], [-.06 * w, h, 1], [.16 * w, .52 * h], [.27 * w, .32 * h, 1], [.36 * w, .42 * h, 1], [.5 * w, .14 * h], [.5 * w, e, 1]];
  else if (f === 'reissO' && o.klinge) { P = [[-.4 * w, e, 1], [-.45 * w, .06 * h], [-.5 * w, .22 * h], [-.44 * w, .36 * h], [-.33 * w, .36 * h], [-.22 * w, .72 * h], [-.14 * w, h, 1], [-.03 * w, .64 * h], [.05 * w, .5 * h, 1], [.16 * w, .56 * h], [.32 * w, .6 * h], [.46 * w, .6 * h], [.5 * w, .36 * h], [.44 * w, .06 * h], [.4 * w, e, 1]];
    li.push([[-.14 * w, .92 * h], [-.12 * w, .22 * h]], [[.14 * w, .5 * h], [.45 * w, .57 * h]]); } /* oberer Reißzahn: kleiner Vorderhöcker, hoher Haupthöcker, Reißkerbe, lange gerade Schneidekante (Klinge) nach hinten */
  else if (f === 'reissO') P = [[-.5 * w, e, 1], [-.5 * w, .18 * h], [-.42 * w, .34 * h], [-.33 * w, .3 * h, 1], [-.13 * w, h, 1], [.1 * w, .5 * h, 1], [.3 * w, .74 * h, 1], [.47 * w, .42 * h], [.5 * w, .12 * h], [.5 * w, e, 1]];
  else if (f === 'reissU') P = [[-.5 * w, e, 1], [-.5 * w, .22 * h], [-.42 * w, .6 * h], [-.31 * w, .8 * h, 1], [-.17 * w, .5 * h, 1], [-.02 * w, h, 1], [.13 * w, .55 * h], [.21 * w, .36 * h, 1], [.31 * w, .44 * h], [.41 * w, .36 * h], [.5 * w, .18 * h], [.5 * w, e, 1]];
  else if (f === 'mahl') { P = [[-.5 * w, e, 1], [-.5 * w, .82 * h, 1]];
    for (let i = 0; i < n; i++) { const l = w / n, u0 = -.5 * w + i * l; P.push([u0 + .3 * l, h, 1], [u0 + .6 * l, .87 * h, 1], [u0 + .8 * l, .96 * h, 1]); li.push([[u0 + .3 * l, .96 * h], [u0 + .24 * l, .28 * h]], [[u0 + .78 * l, .92 * h], [u0 + .72 * l, .28 * h]]); /* Schmelzleisten: senkrechte Rippen an der Außenseite */ if (i < n - 1) { P.push([u0 + l, .8 * h, 1]); li.push([[u0 + l, .8 * h], [u0 + l, .35 * h]]); } }
    P.push([.5 * w, .82 * h, 1], [.5 * w, e, 1]); }
  else { const t = o.t || .22; P = [[-.5 * w, e, 1], [-.5 * w, .45 * h], [-.47 * w, (1 - t) * h]];
    for (let i = 0; i < n; i++) { const cx = -.5 * w + (i + .5) * w / n; P.push([cx, h]); if (i < n - 1) { const bx = cx + .5 * w / n; P.push([bx, (1 - t) * h]); li.push([[bx, (1 - t) * h], [bx, .6 * h]]); } }
    P.push([.47 * w, (1 - t) * h], [.5 * w, .45 * h], [.5 * w, e, 1]); }
  return { P, li, e }; };
const aufLinie = (Lp, x) => { let i = 0; while (i < Lp.length - 2 && x > Lp[i + 1][0]) i++; const a = Lp[i], b = Lp[i + 1], t = (x - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
const baueZahn = ([typ, form, x, w, hh, o = {}], Lp, unten, band) => { const [y, a0] = aufLinie(Lp, x), s = unten ? -1 : 1, a = a0 + s * (o.dreh || 0), tx = Math.cos(a), ty = Math.sin(a), nx = -s * Math.sin(a), ny = s * Math.cos(a);
  const f = zahnform(form, w, hh, o, band), pt = ([u, v, k]) => [x + u * tx + v * nx, y + u * ty + v * ny, k], linien = new Path2D();
  f.li.forEach(l => { const [a1, b1] = l.map(pt); linien.moveTo(a1[0], a1[1]); linien.lineTo(b1[0], b1[1]); });
  const P = f.P.map(pt), spitze = form === 'horn' ? P[P.length >> 1] : pt([0, hh]), m = form === 'horn' ? P[P.length >> 2].map((q, i) => (q + P[P.length - 1 - (P.length >> 2)][i]) / 2) : pt([0, hh * .45]);
  return { typ, pfad: kurve(P, false), linien: f.li.length ? linien : null, m, r: Math.max(w, hh) * .5, g0: pt([0, f.e]), g1: spitze, unten, vorn: !!o.vorn, q0: pt([-w * .5, hh * .5]), q1: pt([w * .5, hh * .5]) }; };
// Streifen des Kieferknochens am Zahnfachrand: wird über die Zahnhälse gezeichnet, damit die Zähne aus dem Knochen herauswachsen
const bandVon = (Lp, hoehe) => { const p = new Path2D(), n = Lp.length - 1; p.moveTo(Lp[0][0] - Math.abs(hoehe), Lp[0][1]); Lp.forEach(q => p.lineTo(q[0], q[1])); p.lineTo(Lp[n][0] + Math.abs(hoehe), Lp[n][1]); p.lineTo(Lp[n][0] + Math.abs(hoehe), Lp[n][1] + hoehe);
  for (let i = n; i >= 0; i--) p.lineTo(Lp[i][0], Lp[i][1] + hoehe); p.lineTo(Lp[0][0] - Math.abs(hoehe), Lp[0][1] + hoehe); p.closePath(); return p; };
const rahmenVon = P => P.reduce((r, p) => [Math.min(r[0], p[0]), Math.min(r[1], p[1]), Math.max(r[2], p[0]), Math.max(r[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
const kreis = (x, y, r) => { const p = new Path2D(); p.ellipse(x, y, r, r * .8, 0, 0, 7); return p; };
const baueSchaedel = id => { const Z = ZEICHNUNG[id], band = Z.band || Z.tiefe * 2.6;
  const teil = t => t && { farben: t.farben || ['#fdf9ef', '#f0e7d0', '#d6c8a5'], pfad: kurve(t.p), kante: kurve(t.p, !t.offen), bb: rahmenVon(t.p), mulden: (t.mulden || []).map(([p, a]) => [kurve(p), a]), lichter: (t.lichter || []).map(([p, a]) => [kurve(p), a]),
    loecher: (t.loecher || []).map(p => kurve(p)).concat((t.punkte || []).map(([x, y, r]) => kreis(x, y, r))), linien: (t.linien || []).map(p => kurve(p, false)), wuelste: (t.wuelste || []).map(([p, b, a]) => [kurve(p, false), b, a]), dunkel: (t.dunkel || []).map(([p, a]) => [kurve(p), a]), rillen: (t.rillen || []).map(([p, b, a]) => [kurve(p, false), b, a]) };
  return { Z, horn: teil(Z.horn), kopf: teil(Z.kopf), bogen: Z.bogen ? Object.assign(teil(Z.bogen), { flach: 1 }) : null, kiefer: teil(Z.kiefer), platte: Z.platte ? kurve(Z.platte) : null, oben: Z.oben.map(z => baueZahn(z, Z.linieO, false, band)), unten: Z.unten.map(z => baueZahn(z, Z.linieU, true, band)), bandO: bandVon(Z.linieO, -band), bandU: bandVon(Z.linieU, band), kappe: Z.kappe ? kurve(Z.kappe) : null, kappeRand: Z.kappeRand ? kurve(Z.kappeRand, false) : null, bild: null,
    eng: (() => { const b = rahmenVon([Z.horn, Z.kopf, Z.kiefer].filter(Boolean).flatMap(t => t.p)), g = Z.gelenk, tief = b[3] + (g[0] - b[0]) * Math.sin(Math.max(Z.auf, Z.ruhe) - Z.pose) * .8, m = Z.tiefe * 3; return [b[0] - m, b[1] - m, b[2] + m, Math.max(b[3], tief) + m]; })() }; }; /* enger Rahmen um die Knochen, unten Platz für den geöffneten Unterkiefer */
// Plastische Knochen: Aus Umriss, Gruben, Wölbungen, Leisten und Rillen entsteht einmalig ein Höhenbild; daraus wird das Licht (von oben links)
// je Bildpunkt berechnet – gerundete Kanten, Schatten in Vertiefungen, Glanzlichter. Kein Filter, keine Rechnung in der Zeichenschleife.
const leinwand = (w, hh) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(hh)); return cv; };
const weichF = (A, w, hh, rad) => { rad = Math.max(1, Math.round(rad)); const B = new Float32Array(A.length), n = 2 * rad + 1; /* dreifacher Kastenfilter = weiche Glocke */
  for (let lauf = 0; lauf < 3; lauf++) {
    for (let y = 0; y < hh; y++) { const o = y * w; let sum = 0; for (let i = -rad; i <= rad; i++) sum += A[o + Math.min(w - 1, Math.max(0, i))]; for (let x = 0; x < w; x++) { B[o + x] = sum / n; sum += A[o + Math.min(w - 1, x + rad + 1)] - A[o + Math.max(0, x - rad)]; } }
    for (let x = 0; x < w; x++) { let sum = 0; for (let i = -rad; i <= rad; i++) sum += B[Math.min(hh - 1, Math.max(0, i)) * w + x]; for (let y = 0; y < hh; y++) { A[y * w + x] = sum / n; sum += B[Math.min(hh - 1, y + rad + 1) * w + x] - B[Math.max(0, y - rad) * w + x]; } } }
  return A; };
const reliefBild = (t, Z) => { const d = Z.tiefe, r = d / 4.5, rd = d * 3, [bx0, by0, bx1, by1] = t.bb, x0 = bx0 - rd, y0 = by0 - rd, w = Math.ceil((bx1 - bx0 + 2 * rd) / r), hh = Math.ceil((by1 - by0 + 2 * rd) / r), N = w * hh;
  const E = leinwand(w, hh), k = E.getContext('2d', { willReadFrequently: true }), setz = () => k.setTransform(1 / r, 0, 0, 1 / r, -x0 / r, -y0 / r), lies = () => k.getImageData(0, 0, w, hh).data;
  k.fillStyle = '#000'; k.fillRect(0, 0, w, hh); setz(); k.fillStyle = '#fff'; k.fill(t.pfad); let D = lies(); const M = new Float32Array(N); for (let i = 0; i < N; i++) M[i] = D[i * 4] / 255;
  k.setTransform(1, 0, 0, 1, 0, 0); k.fillStyle = 'rgb(128,128,128)'; k.fillRect(0, 0, w, hh); setz(); k.lineCap = 'round'; k.lineJoin = 'round';
  t.mulden.forEach(([p, al]) => { k.fillStyle = `rgba(0,0,0,${Math.min(1, al * 1.9)})`; k.fill(p); }); t.lichter.forEach(([p, al]) => { k.fillStyle = `rgba(255,255,255,${Math.min(1, al * 1.3)})`; k.fill(p); });
  t.wuelste.forEach(([p, b, al]) => { k.lineWidth = b; k.strokeStyle = `rgba(255,255,255,${Math.min(1, al * 2.6)})`; k.stroke(p); }); t.rillen.forEach(([p, b, al]) => { k.lineWidth = b; k.strokeStyle = `rgba(0,0,0,${Math.min(1, al * 3)})`; k.stroke(p); });
  k.lineWidth = d * .3; k.strokeStyle = 'rgba(0,0,0,.45)'; t.linien.forEach(p => k.stroke(p)); /* Knochennähte als feine Furchen */
  k.fillStyle = 'rgba(0,0,0,.8)'; t.loecher.forEach(p => k.fill(p)); /* Öffnungen: der Knochen fällt zum Rand hin ab */
  D = lies(); const F = new Float32Array(N); for (let i = 0; i < N; i++) F[i] = (D[i * 4] - 128) / 128;
  const rund = Z.rund || 1, M2 = weichF(M.slice(), w, hh, d * 5.5 * rund / r); weichF(M, w, hh, d * 1.15 / r); weichF(F, w, hh, d * .75 / r);
  const K = new Float32Array(N); { let z = 12345 + N; for (let i = 0; i < N; i++) { z = (z * 16807) % 2147483647; K[i] = (z / 2147483647 - .5) * d * .26; } weichF(K, w, hh, d * .45 / r); } /* feine Unebenheit der Knochenoberfläche (fester Startwert: immer gleiches Bild) */
  const fl = t.flach ? (Z.bogenRelief || .4) : 1; /* Jochbogen: liegt dem Schädel an und ist nur wenig erhaben, kein aufgesetztes Teil */
  const H = new Float32Array(N); for (let i = 0; i < N; i++) H[i] = M[i] * d * 1.2 * fl + M2[i] * d * 4.2 * rund * fl + F[i] * d * 1.5 + K[i];
  const Hb = weichF(H.slice(), w, hh, d * 1.5 / r), ton = t.ton || [1, 1, 1], B = k.createImageData(w, hh), P = B.data, Lx = -.42, Ly = -.6, Lz = .68, hx = -.229, hy = -.327, hz = .917;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = y * w + x, xa = x ? i - 1 : i, xb = x < w - 1 ? i + 1 : i, ya = y ? i - w : i, yb = y < hh - 1 ? i + w : i;
    const gx = (H[xb] - H[xa]) / (2 * r), gy = (H[yb] - H[ya]) / (2 * r), nz = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * nz, ny = -gy * nz;
    let v = (.24 + .8 * Math.max(0, nx * Lx + ny * Ly + nz * Lz)) * (1 - .55 * Math.min(1, Math.max(0, Hb[i] - H[i]) / (d * .9))); /* Licht und Schatten in Vertiefungen */
    const f = v / .79, sp = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 34) * 46; let R, G, Bl;
    if (f < 1) { const q = Math.pow(f, 1.25); R = 84 + 144 * q; G = 60 + 155 * q; Bl = 36 + 150 * q; } else { const q = Math.min(1, (f - 1) / .42); R = 228 + 26 * q; G = 215 + 34 * q; Bl = 186 + 50 * q; }
    P[i * 4] = Math.min(255, R * ton[0] + sp); P[i * 4 + 1] = Math.min(255, G * ton[1] + sp); P[i * 4 + 2] = Math.min(255, Bl * ton[2] + sp); P[i * 4 + 3] = 255; }
  k.setTransform(1, 0, 0, 1, 0, 0); k.putImageData(B, 0, 0); return { E, x0, y0, r }; };
// Knochen einmal je Größe vorzeichnen: plastisches Relief im Umriss, Knochennähte, Öffnungen mit weichem Innenschatten
const knochenBild = (t, Z, s, lw) => { const [x0, y0, x1, y1] = Z.rahmen, bw = x1 - x0, bh = y1 - y0, A = leinwand(bw * s, bh * s), a = A.getContext('2d'), d = Z.tiefe, q = Z.weich, E = leinwand(bw / q, bh / q), k = E.getContext('2d');
  a.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); a.imageSmoothingQuality = 'high';
  const weich = fn => { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, E.width, E.height); k.setTransform(1 / q, 0, 0, 1 / q, -x0 / q, -y0 / q); fn(k); a.drawImage(E, x0, y0, E.width * q, E.height * q); };
  const R = t.relief || (t.relief = reliefBild(t, Z));
  a.fillStyle = '#eee4cb'; a.fill(t.pfad); a.save(); a.clip(t.pfad); a.drawImage(R.E, R.x0, R.y0, R.E.width * R.r, R.E.height * R.r); a.restore();
  t.dunkel.forEach(([p, al]) => { a.save(); a.clip(t.pfad); weich(k2 => { k2.fillStyle = `rgba(34,24,14,${al})`; k2.fill(p); }); a.restore(); }); /* tiefe Gruben ohne harte Kante (Augenhöhle: kein Knochenring) */
  a.strokeStyle = 'rgba(104,84,52,.5)'; a.lineWidth = lw * .9; a.lineCap = 'round'; t.linien.forEach(p => a.stroke(p)); /* Knochennähte */
  t.loecher.forEach(p => { a.save(); a.clip(p); a.fillStyle = '#3a2c20'; a.fillRect(x0, y0, bw, bh); weich(k2 => { k2.translate(d * 1.2, d * 1.6); k2.fillStyle = 'rgba(160,136,100,.9)'; k2.fill(p); }); a.restore(); a.strokeStyle = 'rgba(64,48,28,.8)'; a.lineWidth = lw; a.stroke(p); });
  return A; };
// Weicher Schlagschatten eines Knochens: Umriss klein vorzeichnen, beim Auftragen vergrößert = weiche Kante ohne Filter
const schattenBild = (t, Z) => { const [x0, y0, x1, y1] = Z.rahmen, q = Z.weich * 1.7, E = leinwand((x1 - x0) / q, (y1 - y0) / q), k = E.getContext('2d'); k.setTransform(1 / q, 0, 0, 1 / q, -x0 / q, -y0 / q); k.fillStyle = '#060b16'; k.fill(t.pfad); E.q = q; return E; };
const RAND = '#74644a';

L.versuch({ id: 'gebiss', fach: 'biologie', bereich: 'Tiere', icon: '🦷', titel: 'Gebisse: Hund, Rind, Schwein, Mensch', jg: '5–6', stichworte: 'Tiere Zähne Schädel Hund Rind Kuh Schwein Mensch Reißzahn Mahlzahn Kauplatte Zahnformel Pflanzenfresser Fleischfresser Allesfresser',
  kurz: 'Schädel in moderner Zeichnung: Zahntypen antippen, Kaubewegung vergleichen (Scherengebiss des Hundes, Mahlbewegung des Rindes), Zahnformel vergleichen und Zähne im Quiz finden.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Schematic_section_tooth.svg.png', 'Aufbau eines Zahns'], ['202402_Tooth_Structure.svg.png', 'Zahn im Kiefer'], ['Types_of_teeth.svg.png', 'Zahntypen des Menschen'], ['Skull_of_a_dog_diagram.svg.png', 'Hundeschädel (Knochen farbig)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let tier = 'hund', modus = 'erkunden', ansicht = 'modern', wahlTyp = null, kauen = true, zeit = 0, treffer = [], frage = null, richtig = 0, falsch = 0, gefundenTypen = new Set(), tiereGesehen = new Set(['hund']), alleFarbig = false, schrift = true, offenFest = null;
    const GEBAUT = {}, schaedel = id => { if (!GEBAUT[id]) { GEBAUT[id] = baueSchaedel(id); GEBAUT[id].vorn = GEBAUT[id].unten.filter(z => z.vorn); GEBAUT[id].vornO = GEBAUT[id].oben.filter(z => z.vorn); } return GEBAUT[id]; };
    Object.values(SCHAEDEL).forEach(s => L.bild(s.datei)); // die alten Stiche für die zweite Ansicht vorladen
    const typenImBild = () => (ansicht === 'stich' ? SCHAEDEL[tier].zaehne : ZEICHNUNG[tier].oben.concat(ZEICHNUNG[tier].unten)).map(z => z[0]).filter(t => TYP[t]);
    const neueFrage = () => { const typen = [...new Set(typenImBild())]; let n; do n = typen[Math.floor(Math.random() * typen.length)]; while (typen.length > 1 && n === frage); frage = n; };
    v.zeiger(C.cv, { down: p => { let best = null, bd = 1e9; treffer.forEach(q => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < q.r && d < bd) { bd = d; best = q; } });
      if (!best) { wahlTyp = null; return; }
      if (modus === 'quiz' && TYP[best.typ]) { if (best.typ === frage) { richtig++; L.toast('✔ Richtig: ' + TYP[best.typ][0]); neueFrage(); } else { falsch++; L.toast('✖ Das ist ein ' + TYP[best.typ][0]); } }
      wahlTyp = best.typ; gefundenTypen.add(tier + best.typ); v.aktualisiere(); } });
    const name = t => (TYP[t] || EXTRA[t])[0], farbe = t => (TYP[t] || EXTRA[t])[1];
    // ---- Kauen von vorn (eigene Zeichnung): Vorderzähne, Backenzähne im Querschnitt, Kaubahn ----
    const KAU = { hund: { A: 0, B: 1, w: 3.2, text: 'Scherengebiss: Der Unterkiefer geht nur auf und ab. Die Reißzähne gleiten wie die Blätter einer Schere aneinander vorbei und schneiden das Fleisch.' },
      rind: { A: 1, B: .35, w: 2.3, text: 'Mahlgebiss: Der Unterkiefer schiebt sich seitlich hin und her. Die breiten Mahlzähne zerreiben das Gras. Vorn drücken die Schneidezähne das Gras gegen die Kauplatte.' },
      schwein: { A: .25, B: .8, w: 3, text: 'Quetschgebiss: Der Unterkiefer geht auf und ab, nur wenig seitlich. Die runden Höcker der Backenzähne zerquetschen die Nahrung.' },
      mensch: { A: .4, B: .6, w: 3, text: 'Allesfresser-Gebiss: auf und ab und etwas seitlich. Die Höcker der Backenzähne zerquetschen und zermahlen die Nahrung.' } };
    const bahn = (t, ph) => t === 'rind' ? [Math.sin(ph), .35 * Math.sin(ph) ** 2] : [KAU[t].A * Math.sin(ph), KAU[t].B * (1 - Math.cos(ph)) / 2];
    const zG = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e4d9bd'); return g; };
    const kG = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fbf6e9'); g.addColorStop(1, '#d6c8a5'); return g; };
    const pf = (P, fill, rand = RAND, lw = 1) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = rand; c.lineWidth = lw; c.stroke(); };
    const spitzZahn = (x, yg, w, l, s) => { c.beginPath(); c.moveTo(x - w / 2, yg); c.quadraticCurveTo(x - w * .45, yg + s * l * .65, x, yg + s * l); c.quadraticCurveTo(x + w * .45, yg + s * l * .65, x + w / 2, yg); c.closePath(); c.fillStyle = zG(x - w, yg, x + w, yg + s * l); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); };
    const flachZahn = (x, yg, w, l, s, schmal = 1) => { c.beginPath(); c.moveTo(x - w / 2, yg); c.lineTo(x - w * schmal / 2, yg + s * l * .92); c.quadraticCurveTo(x, yg + s * l * 1.06, x + w * schmal / 2, yg + s * l * .92); c.lineTo(x + w / 2, yg); c.closePath(); c.fillStyle = zG(x - w, yg, x + w, yg + s * l); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); };
    const vorne = (cx, cy, w, h, dx, dy) => { const u = Math.min(w / 22, h / 19), gO = cy - 2.4 * u, gU = cy + 2.4 * u + dy, lx = cx + dx;
      const B = tier === 'rind' ? 7.6 : tier === 'schwein' ? 6.6 : 7.2, form = (P, x, y, f) => { const p = kurve(P.map(([a, b, k]) => [x + a * u, y + b * u, k])); c.fillStyle = f; c.fill(p); c.save(); c.clip(p); c.strokeStyle = 'rgba(98,72,36,.16)'; c.lineWidth = 1.6 * u; c.stroke(p); c.restore(); c.strokeStyle = RAND; c.lineWidth = 1.1; c.stroke(p); }; /* B: halbe Kieferbreite */
      const rundG = (x, y, b, hh, hell = '#fffbf1', dunkel = '#c9b993') => { const g = c.createRadialGradient(x - b * .3 * u, y - hh * .25 * u, u * .5, x, y, Math.max(b, hh) * 1.15 * u); g.addColorStop(0, hell); g.addColorStop(.55, '#efe5cc'); g.addColorStop(1, dunkel); return g; }; /* gewölbte Knochenfläche, Licht von oben links */
      const sp = P => P.concat(P.slice(1, -1).reverse().map(([a, b, k]) => [-a, b, k])); /* linke Hälfte spiegeln */
      form(sp([[0, -4.8], [-B * .3, -4.75], [-B + 1.7, -4.2], [-B + .3, -3.1], [-B - .3, -1.6], [-B - .1, -.2], [-B + .4, .3, 1], [0, .25]]), cx, gO, rundG(cx, gO - 2.4 * u, B, 2.6)); /* Oberkiefer: Schnauze wird nach oben schmaler */
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .9 * u; c.lineCap = 'round'; (tier === 'hund' ? [5.4] : tier === 'schwein' ? [5.6] : tier === 'mensch' ? [3.7] : []).forEach(x => [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx + s * x * u, gO - .4 * u); c.quadraticCurveTo(cx + s * (x - .2) * u, gO - 2.2 * u, cx + s * (x - .9) * u, gO - 3.6 * u); c.stroke(); })); /* Wülste über den Eckzahnwurzeln */
      const NASE = { hund: [[0, -4.3], [1.3, -4.25], [2.1, -3.6], [2.1, -2.7], [1.3, -2.05], [0, -2.35]], rind: [[0, -4.45], [2, -4.4], [3.1, -3.9], [3.2, -3.3], [2, -2.95], [0, -3.1]], schwein: [[0, -4.2], [1, -4.1], [1.6, -3.5], [1.4, -2.8], [.7, -2.5], [0, -2.6]], mensch: [[0, -4.45], [.8, -4], [1.35, -3.1], [1.35, -2.3], [.8, -1.85], [.15, -1.9], [0, -1.6, 1]] }[tier];
      c.fillStyle = '#3a2c20'; c.fill(kurve(sp(NASE).map(([a, b, k]) => [cx + a * u, gO + b * u, k]))); c.strokeStyle = 'rgba(64,48,28,.8)'; c.lineWidth = 1; c.stroke(kurve(sp(NASE).map(([a, b, k]) => [cx + a * u, gO + b * u, k])));
      if (tier !== 'mensch') { c.strokeStyle = 'rgba(160,140,108,.7)'; c.lineWidth = .35 * u; c.beginPath(); c.moveTo(cx, gO - 4.2 * u); c.lineTo(cx, gO + (tier === 'rind' ? -3.1 : -2.4) * u); c.stroke(); } /* Nasenscheidewand */
      form(sp([[0, -.2], [-B + .8, -.2, 1], [-B + .3, 1], [-B + .7, 2.4], [-B + 2.3, 3.6], [-3, 4.2], [0, 4.4]]), lx, gU, rundG(lx, gU + 1.4 * u, B * .8, 2.4, '#fffbf1', '#b9a982')); /* Unterkiefer von vorn: rund zum Kinn, die Seiten biegen nach hinten ab */
      c.fillStyle = '#4a3b2a'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(lx + s * (B - 2.2) * u, gU + 2.4 * u, .32 * u, .22 * u, 0, 0, 7); c.fill(); }); /* Kinnlöcher */
      if (tier === 'mensch') { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(lx - 2.2 * u, gU + 3.9 * u); c.quadraticCurveTo(lx, gU + 2 * u, lx + 2.2 * u, gU + 3.9 * u); c.quadraticCurveTo(lx, gU + 4.4 * u, lx - 2.2 * u, gU + 3.9 * u); c.fill(); } /* Kinnvorsprung */
      if (tier === 'hund') { for (let i = 0; i < 6; i++) flachZahn(lx + (i - 2.5) * 1.12 * u, gU, 1 * u, 2.2 * u, -1, .8); for (let i = 0; i < 6; i++) flachZahn(cx + (i - 2.5) * 1.25 * u, gO, 1.12 * u, 2.5 * u, 1, .8);
        [-1, 1].forEach(s => spitzZahn(lx + s * 4.1 * u, gU, 1.5 * u, 4.4 * u, -1)); [-1, 1].forEach(s => spitzZahn(cx + s * 5.4 * u, gO, 1.8 * u, 5 * u, 1)); }
      else if (tier === 'rind') { for (let i = 0; i < 8; i++) { const x = lx + (i - 3.5) * 1.5 * u; c.save(); c.translate(x, gU); c.rotate((i - 3.5) * .07); flachZahn(0, 0, .7 * u, 3.4 * u, -1, 2); c.restore(); } /* acht schaufelförmige Schneidezähne (mit den Eckzähnen) */
        c.strokeStyle = '#4d7c0f'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = cy - .4 * u + (i % 3) * .5 * u + Math.min(dy, 6) * .25; c.beginPath(); c.moveTo(cx - 9.5 * u + i * .3 * u, y + Math.sin(i) * u); c.quadraticCurveTo(cx, y - .4 * u, cx + 9.5 * u - i * .4 * u, y + Math.cos(i) * u); c.stroke(); } /* Gras */
        L.rr(c, cx - 6.4 * u, gO - .6 * u, 12.8 * u, 2.9 * u, 1.2 * u); c.fillStyle = '#d9b4a4'; c.fill(); c.strokeStyle = '#8a5a4a'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(138,90,74,.4)'; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(cx - 6.4 * u + i * 1.07 * u, gO - .3 * u); c.lineTo(cx - 6.4 * u + i * 1.07 * u, gO + 2 * u); c.stroke(); } /* Kauplatte */ }
      else if (tier === 'schwein') { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(cx + s * 5.4 * u, gO); c.quadraticCurveTo(cx + s * 7.4 * u, cy + 1.4 * u, cx + s * 8.6 * u, cy - 2.6 * u); c.quadraticCurveTo(cx + s * 7.4 * u, cy - .2 * u, cx + s * 6.2 * u, gO); c.closePath(); c.fillStyle = zG(cx, gO, cx + s * 8 * u, cy); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); }); /* obere Hauer */
        for (let i = 0; i < 6; i++) flachZahn(lx + (i - 2.5) * 1 * u, gU, .7 * u, 2.6 * u, -1, .7); [.9, .9, 1.4, 1.4, .9, .9].forEach((b, i) => flachZahn(cx + [-3.2, -2.1, -.75, .75, 2.1, 3.2][i] * u, gO, b * u, 2.3 * u, 1, .85));
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(lx + s * 4.2 * u, gU); c.quadraticCurveTo(lx + s * 6.6 * u, gU - 1 * u, lx + s * 7 * u, cy - 4.4 * u + dy * .5); c.quadraticCurveTo(lx + s * 6 * u, gU - 2.4 * u, lx + s * 3.2 * u, gU); c.closePath(); c.fillStyle = zG(lx, gU, lx + s * 7 * u, cy - 4 * u); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); }); /* untere Hauer */ }
      else { /* Mensch: Eckzähne kaum länger als die Schneidezähne, mit stumpfer Spitze (keine „Vampirzähne“) */
        const eckZahn = (x, yg, w, l, s) => { c.beginPath(); c.moveTo(x - w / 2, yg); c.lineTo(x - w * .47, yg + s * l * .62); c.quadraticCurveTo(x - w * .34, yg + s * l * .9, x, yg + s * l); c.quadraticCurveTo(x + w * .34, yg + s * l * .9, x + w * .47, yg + s * l * .62); c.lineTo(x + w / 2, yg); c.closePath(); c.fillStyle = zG(x - w, yg, x + w, yg + s * l); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); };
        [[-2.85, 1.25, 2.3, 1], [-1.65, 1.1, 2.2, 0], [-.55, 1.05, 2.2, 0], [.55, 1.05, 2.2, 0], [1.65, 1.1, 2.2, 0], [2.85, 1.25, 2.3, 1]].forEach(([x, b, l, sp]) => sp ? eckZahn(lx + x * u, gU, b * u, l * u + .6 * u, -1) : flachZahn(lx + x * u, gU, b * u, l * u + .6 * u, -1, .95));
        [[-3.7, 1.35, 2.62, 1], [-2.35, 1.25, 2.4, 0], [-.85, 1.6, 2.8, 0], [.85, 1.6, 2.8, 0], [2.35, 1.25, 2.4, 0], [3.7, 1.35, 2.62, 1]].forEach(([x, b, l, sp]) => sp ? eckZahn(cx + x * u, gO, b * u, l * u, 1) : flachZahn(cx + x * u, gO, b * u, l * u, 1, .95)); } };
    const querschnitt = (cx, cy, w, h, dx, dy) => { let qR = 0; if (tier === "rind") { const u0 = Math.min(w / 26, h / 20.5); qR = L.clamp(dx / (1.5 * u0), -1, 1); dx = qR * (8.4 - 6.1) * u0; dy = 1.6 * u0 * Math.max(0, 1 - Math.abs(qR) * 1.8); } /* Rind: Unterkiefer schiebt sich zur Arbeitsseite und schliesst dort, mahlt dann zur Mitte */
      if (tier === 'mensch') dy = Math.max(dy, Math.min(.75 * Math.min(w / 26, h / 20.5), Math.abs(dx) * .8)); /* Mensch: beim seitlichen Schieben gleiten die Höcker übereinander, der Unterkiefer senkt sich dabei etwas */
      const u = Math.min(w / 26, h / 20.5), Wo = { hund: 7.6, rind: 8.4, schwein: 7.3, mensch: 7.6 }[tier] * u, Wu = { hund: 4.7, rind: 6.1, schwein: 7, mensch: 6.65 }[tier] * u, lx = cx + dx;
      const bein = (P, x, y, f) => { const p = kurve(P.map(([a, b, k]) => [x + a * u, y + b * u, k])); c.fillStyle = f; c.fill(p); c.save(); c.clip(p); c.strokeStyle = 'rgba(98,72,36,.16)'; c.lineWidth = 1.4 * u; c.stroke(p); c.restore(); c.strokeStyle = RAND; c.lineWidth = 1.1; c.stroke(p); }, o = Wo / u;
      const ok = Math.min(o + 2.3, 10.6); /* Oberkiefer im Querschnitt: Außenwand gewölbt, Zahnfächer als Kieferkamm, Gaumen als Gewölbe; oben läuft der Schnitt weich aus */
      bein([[-ok + .9, -9.4], [-ok - .2, -7.6], [-ok - .1, -5.6], [-o - 1.9, -3.9], [-o - 1.5, -2.9], [-o, -2.75], [-o + 1.5, -2.9], [-o + 2.2, -3.6], [-3.4, -4.7], [0, -5.3], [3.4, -4.7], [o - 2.2, -3.6], [o - 1.5, -2.9], [o, -2.75], [o + 1.5, -2.9], [o + 1.9, -3.9], [ok + .1, -5.6], [ok + .2, -7.6], [ok - .9, -9.4], [ok - 2.5, -10.4], [0, -10.6], [-ok + 2.5, -10.4]], cx, cy, (() => { const g = c.createRadialGradient(cx - 3 * u, cy - 8 * u, u, cx, cy - 6 * u, 11 * u); g.addColorStop(0, '#fffbf1'); g.addColorStop(.6, '#ece2c8'); g.addColorStop(1, '#cdbd98'); return g; })());
      const nh = [[-.3, -10.2], [-3.5, -10.1], [-6, -9.4], [-6.6, -8], [-5.6, -6.7], [-3, -6.1], [-.3, -6.4]]; c.fillStyle = '#3a2c20'; [-1, 1].forEach(s => { const p = kurve(nh.map(([a, b]) => [cx + s * a * u, cy + b * u])); c.fill(p); }); /* Nasenhöhle, durch die Scheidewand geteilt; der Gaumen trennt Nase und Mund */
      { const g = c.createLinearGradient(0, cy - 11 * u, 0, cy - 8.6 * u), sf = M.farbe('surface'); g.addColorStop(0, M.alpha(sf, 1)); g.addColorStop(1, M.alpha(sf, 0)); c.fillStyle = g; c.fillRect(cx - 12 * u, cy - 11 * u, 24 * u, 2.4 * u); } /* Schnitt läuft oben in die Kartenfarbe aus */
      c.fillStyle = 'rgba(255,255,255,.85)'; c.font = M.font(12); c.textAlign = 'center'; c.fillText('Nasenhöhle', cx, cy - 7.4 * u);
      c.fillStyle = '#e8a0a0'; c.beginPath(); c.ellipse(lx, cy + 4.8 * u + dy, Wu - 2.4 * u, 2.3 * u, 0, 0, 7); c.fill(); c.strokeStyle = '#b45f5f'; c.lineWidth = 1; c.stroke(); /* Zunge */
      [-1, 1].forEach(s => { const x = lx + s * Wu; bein([[-1.5, 2.85], [0, 2.75], [1.5, 2.85], [2, 3.8], [2.3, 5.4], [2.1, 6.9], [1.3, 7.9], [0, 8.2], [-1.3, 7.9], [-2.1, 6.9], [-2.3, 5.4], [-2, 3.8]], x, cy + dy, (() => { const g = c.createRadialGradient(x - .8 * u, cy + dy + 4.5 * u, .3 * u, x, cy + dy + 5.5 * u, 3.4 * u); g.addColorStop(0, '#fffbf1'); g.addColorStop(.6, '#ece2c8'); g.addColorStop(1, '#c9b993'); return g; })()); }); /* zwei Unterkieferhälften: im Schnitt oben schmal (Zahnfach), unten breit gerundet */
      const essen = () => { const gap = Math.max(1.2, dy), fx = cx - (Wo + Wu) / 2;
        if (tier === "hund") [-1, 1].forEach(s => { const mx = cx + s * (Wo + Wu) / 2; c.fillStyle = "#b91c1c"; c.beginPath(); c.ellipse(mx, cy + gap / 2, 2.4 * u, Math.max(.45 * u, gap / 2 + .3 * u), 0, 0, 7); c.fill(); c.strokeStyle = "#7f1d1d"; c.lineWidth = 1; c.stroke(); }); /* Fleisch auf beiden Seiten: das Scharniergelenk schliesst beide Seiten gleichzeitig */
        else if (tier === "rind") { if (0) for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(fx - 3 * u, cy + gap * (i / 6) + .2 * u); c.quadraticCurveTo(fx, cy + gap * ((i + 2) % 6) / 6, fx + 3 * u, cy + gap * (i / 6) + .3 * u); c.stroke(); } }
        else { c.fillStyle = tier === 'schwein' ? '#92400e' : '#e7c58f'; [-1.6, 0, 1.6].forEach((o, i) => { c.beginPath(); c.ellipse(fx + o * u, cy + gap / 2, .9 * u, Math.max(.35 * u, gap / 2), i, 0, 7); c.fill(); }); } };
      if (tier === "hund") essen(); /* Fleisch hinter den Zähnen: die Reißzähne schneiden hindurch */
      [-1, 1].forEach(s => { const xo = cx + s * Wo, xu = lx + s * Wu, iu = -s; /* iu: Richtung zur Zunge (innen) */
        if (tier === 'hund') { /* Reißzähne wie Scherenblätter: oberer Reißzahn außen, unterer innen; die Schneidekanten gleiten senkrecht aneinander vorbei */
          pf([[xo - iu * 1.5 * u, cy - 3 * u], [xo + iu * 1.5 * u, cy - 3 * u], [xo + iu * 1.5 * u, cy + 1 * u], [xo - iu * 1.4 * u, cy - 1.3 * u]], zG(xo - 2 * u, cy - 3 * u, xo + 2 * u, cy));
          pf([[xu - iu * 1.5 * u, cy + 3 * u + dy], [xu + iu * 1.5 * u, cy + 3 * u + dy], [xu + iu * 1.4 * u, cy + 1.3 * u + dy], [xu - iu * 1.5 * u, cy - 1 * u + dy]], zG(xu - 2 * u, cy + dy, xu + 2 * u, cy + 3 * u + dy)); }
        else if (tier === 'rind') { /* Mahlzahn als ganzer, hoher Zahn: Krone mit schräger Kaufläche (außen tiefer), Schmelzfalten, kurze Wurzeln. Oberkiefer breiter als Unterkiefer: gemahlen wird immer nur auf einer Seite */
          const flaeche = (x, xz) => cy + (.2 + .222 * ((x - xz) * -iu / u)) * u; /* gemeinsame schräge Kauebene je Seite */
          const zahn = (xz, b, oben) => { const xa = xz - b, xb = xz + b, ya = flaeche(xa, xo) + (oben ? 0 : dy), yb = flaeche(xb, xo) + (oben ? 0 : dy), yr = oben ? cy - 3 * u : cy + 3 * u + dy;
            pf([[xa, yr], [xb, yr], [xb, yb], [xa, ya]], zG(xz - 2 * u, yr, xz + 2 * u, (ya + yb) / 2));
            c.strokeStyle = 'rgba(150,120,70,.55)'; c.lineWidth = 1; for (const o of [-.5, 0, .5]) { const x = xz + o * b, ye = flaeche(x, xo) + (oben ? 0 : dy); c.beginPath(); c.moveTo(x, ye + (oben ? -.25 : .25) * u); c.quadraticCurveTo(x + .35 * u, (ye + yr) / 2, x, yr + (oben ? .4 : -.4) * u); c.stroke(); } /* Schmelzfalten */
            c.strokeStyle = 'rgba(120,90,50,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke(); }; /* Kaufläche */
          zahn(xo, 1.8 * u, true); zahn(xu, 1.35 * u, false);
          const arbeit = Math.sign(qR) === s && Math.abs(qR) > .3, fy = flaeche(xu, xo);
          if (arbeit) { c.strokeStyle = '#4d7c0f'; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const x = xu + (i - 1.5) * .7 * u; c.beginPath(); c.moveTo(x - .5 * u, flaeche(x - .5 * u, xo) - .05 * u); c.lineTo(x + .5 * u, flaeche(x + .5 * u, xo) + .05 * u); c.stroke(); } } /* zerriebenes Gras zwischen den Kauflächen */
          c.font = M.font(12, 600); c.textAlign = 'center'; c.fillStyle = arbeit ? M.hd('#15803d', '#86efac') : M.farbe('muted'); c.fillText(Math.abs(qR) <= .3 ? 'öffnet' : arbeit ? 'mahlt' : 'offen', xo, cy + 9.3 * u); }
        else if (tier === 'mensch') { /* ganze Backenzähne im Schnitt: Krone mit zwei Höckern, Zahnhals, Wurzeln im Knochen, Zahnmark. Die Höcker greifen ineinander:
            der innere Höcker oben ruht in der Grube des unteren Zahns, der äußere Höcker unten in der Grube des oberen; die Zahnreihe oben steht dafür etwas weiter außen */
          const KR = [[1.45, 0, 1], [1.8, .8], [1.78, 1.7], [1.45, 2.45], [.95, 2.95], [.45, 2.5], [0, 2.25], [-.45, 2.5], [-.95, 2.95], [-1.45, 2.45], [-1.78, 1.7], [-1.8, .8], [-1.45, 0, 1]];
          const WO = [[-1.5, -1.4], [-1.5, -2.8], [-1.3, -3.35], [-1, -2.9], [-.55, -1.3], [0, -.85], [.55, -1.25], [.95, -2.6], [1.2, -2.95], [1.42, -2.55], [1.5, -1.3]]; /* oben: äußere Wurzel und längere Gaumenwurzel */
          const WU = [[-1.35, -1.4], [-1, -2.7], [-.35, -3.2], [.35, -3.2], [1, -2.7], [1.35, -1.4]]; /* unten: die vordere und hintere Wurzel liegen von vorn gesehen hintereinander */
          const zahnM = (x, yc, k, wurzel, kanaele) => { const pt = ([a, t, e]) => [x - iu * a * u, yc + k * t * u, e], krone = kurve(KR.map(pt)), ganz = kurve(KR.concat(wurzel).map(pt));
            const yk = yc + k * 2.95 * u, yw = yc - k * 3.2 * u, gw = c.createLinearGradient(x, yc, x, yw); gw.addColorStop(0, '#efe3c6'); gw.addColorStop(1, '#d9c69c');
            c.fillStyle = gw; c.fill(ganz); c.fillStyle = zG(x - 2 * u, yc, x + 2 * u, yk); c.fill(krone); /* Wurzel (Zahnbein) gelblicher, Krone mit hellem Schmelz */
            c.strokeStyle = 'rgba(150,120,70,.5)'; c.lineWidth = 1; c.beginPath(); const q0 = pt([1.45, 0]), q1 = pt([-1.45, 0]); c.moveTo(q0[0], q0[1]); c.quadraticCurveTo(x, yc + k * .25 * u, q1[0], q1[1]); c.stroke(); /* Grenze Krone/Wurzel am Zahnhals */
            c.fillStyle = 'rgba(225,140,130,.8)'; c.fill(kurve([[.75, 1.3], [.35, 1], [-.35, 1], [-.75, 1.3], [-.85, .5], [-.6, -.15], [0, -.3], [.6, -.15], [.85, .5]].map(pt))); /* Zahnmark */
            c.strokeStyle = 'rgba(225,140,130,.8)'; c.lineWidth = .28 * u; c.lineCap = 'round'; kanaele.forEach(([a0, a1, t1]) => { const p0 = pt([a0, -.1]), p1 = pt([a1, t1]); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); });
            c.strokeStyle = RAND; c.lineWidth = 1.1; c.stroke(ganz); };
          zahnM(xo, cy - 2.6 * u, 1, WO, [[-.5, -1.15, -2.95], [.5, 1.08, -2.6]]); zahnM(xu, cy + 2.6 * u + dy, -1, WU, [[0, 0, -2.9]]);
          c.fillStyle = '#3f3226'; c.beginPath(); c.arc(xu, cy + 6.35 * u + dy, .3 * u, 0, 7); c.fill(); } /* Kanal im Unterkiefer für Nerv und Blutgefäße */
        else { const hoek = (x, yg, s2) => { c.beginPath(); c.moveTo(x - 1.6 * u, yg); c.lineTo(x - 1.6 * u, yg + s2 * 2.1 * u); c.quadraticCurveTo(x - .8 * u, yg + s2 * 3.3 * u, x, yg + s2 * 2.3 * u); c.quadraticCurveTo(x + .8 * u, yg + s2 * 3.3 * u, x + 1.6 * u, yg + s2 * 2.1 * u); c.lineTo(x + 1.6 * u, yg); c.closePath(); c.fillStyle = zG(x - 2 * u, yg, x + 2 * u, yg + s2 * 3 * u); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1; c.stroke(); };
          hoek(xo, cy - 3 * u, 1); hoek(xu, cy + 3 * u + dy, -1); } });
      if (tier !== "hund") essen(); };
    const kaubahn = (cx, cy, w, h, ph) => { const sx = w * .34, sy = h * .5, o = [cx, cy - h * .2];
      c.strokeStyle = M.hd('rgba(51,65,85,.35)', 'rgba(203,213,225,.35)'); c.lineWidth = 1; c.beginPath(); c.moveTo(cx - w * .42, o[1]); c.lineTo(cx + w * .42, o[1]); c.moveTo(cx, o[1] - 6); c.lineTo(cx, o[1] + h * .58); c.stroke();
      c.strokeStyle = M.hd('rgba(161,98,7,.75)', 'rgba(253,230,138,.75)'); c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); for (let i = 0; i <= 64; i++) { const [x, y] = bahn(tier, i / 64 * Math.PI * 2), p = [o[0] + x * sx, o[1] + y * sy]; i ? c.lineTo(...p) : c.moveTo(...p); } c.stroke(); c.setLineDash([]);
      for (let k = 6; k >= 0; k--) { const [x, y] = bahn(tier, ph - k * .12); c.fillStyle = `rgba(248,113,113,${1 - k / 7})`; c.beginPath(); c.arc(o[0] + x * sx, o[1] + y * sy, k ? 3 : 6, 0, 7); c.fill(); }
      c.fillStyle = M.farbe('muted'); c.font = M.font(12); c.textAlign = 'center'; c.fillText('zu', o[0], o[1] - 8); c.fillText(tier === 'rind' ? 'links ← → rechts' : 'auf', o[0], o[1] + h * .58 + 12); };
    const malKauen = (x, y, w, h) => { if (h < 130) return; const k = KAU[tier], ph = kauen ? zeit * k.w : 2.2, [bxv, byv] = bahn(tier, ph);
      c.save(); M.karte(c, x, y, w, h, { streifen: false }); c.textAlign = 'left'; c.fillStyle = M.farbe('text'); c.font = M.font(15, 700); c.fillText(`Kauen beim ${k === KAU.mensch ? 'Menschen' : TIERE[tier].name} – von vorn gesehen`, x + 14, y + 21);
      const top = y + 28, hh = h - 78, wa = w * .31, wb = w * .43, wc = w - wa - wb; c.font = M.font(13); c.fillStyle = M.farbe('muted'); c.textAlign = 'center';
      c.fillText(tier === 'rind' ? 'vorn: Schneidezähne, Kauplatte' : 'vorn: Schneide- und Eckzähne', x + wa / 2, top + 10); c.fillText('hinten: Backenzähne im Querschnitt', x + wa + wb / 2, top + 10); c.fillText('Weg des Unterkiefers', x + wa + wb + wc / 2, top + 10);
      c.save(); c.beginPath(); c.rect(x + 4, top + 14, w - 8, hh + 4); c.clip();
      const ua = Math.min(wa / 22, hh / 19), ub = Math.min(wb / 26, hh / 20.5); /* Zeichengröße; die Öffnung höchstens 3,5 Einheiten */
      vorne(x + wa / 2, top + 18 + ua * 6.8, wa, hh, bxv * ua * 1.6, byv * ua * 3.5); querschnitt(x + wa + wb / 2, top + 18 + ub * 8.7, wb, hh, bxv * ub * 1.5, byv * ub * 3.5); kaubahn(x + wa + wb + wc / 2, top + 22 + hh * .45, wc, hh, ph); c.restore();
      c.fillStyle = M.farbe('text'); c.font = M.font(14); c.textAlign = 'left'; umbruch(k.text, w - 28, c).slice(0, 2).forEach((t, i) => c.fillText(t, x + 14, y + h - 26 + i * 17)); c.restore(); };
    // ---- Eigene Schädelzeichnung: Oberschädel, drehbarer Unterkiefer, Zähne einzeln (antippbar), Jochbogen davor ----
    const malModern = (bx, by, bw, bh) => { const S = schaedel(tier), Z = S.Z, [x0, y0, x1, y1] = Z.rahmen, mitSchrift = schrift && bw > 460, [fx0, fy0, fx1, fy1] = mitSchrift ? Z.rahmen : S.eng, pl = Math.max(14, Math.min(bw, bh) * .055), pu = pl + 20, sk = Math.min((bw - 2 * pl) / (fx1 - fx0), (bh - pl - pu) / (fy1 - fy0)), ox = bx + (bw - (fx1 - fx0) * sk) / 2 - fx0 * sk, oy = by + pl + (bh - pl - pu - (fy1 - fy0) * sk) / 2 - fy0 * sk; /* ohne Beschriftung (auch im schmalen Fenster) füllt der Schädel die Karte */
      M.bildfeld(c, bx, by, bw, bh, () => { const g = c.createRadialGradient(bx + bw * .45, by + bh * .4, 10, bx + bw * .5, by + bh * .5, Math.max(bw, bh) * .75); g.addColorStop(0, '#3b4b68'); g.addColorStop(1, '#172033'); c.fillStyle = g; c.fillRect(bx, by, bw, bh); }); // Bildfeld: dunkler Grund, damit der helle Knochen in beiden Designs wirkt
      const d = Math.min(2, devicePixelRatio || 1), s = sk * d, lw = 1.2 / sk;
      if (!S.bild || Math.abs(S.bild.s - s) > 1e-9) { S.bild = { s }; ['horn', 'kopf', 'bogen', 'kiefer'].forEach(k => { if (S[k]) S.bild[k] = knochenBild(S[k], Z, s, lw); }); } /* nur bei neuer Größe neu vorzeichnen */
      const k = KAU[tier], offen = offenFest != null ? offenFest : (kauen && modus === 'erkunden') ? Z.auf * bahn(tier, zeit * k.w)[1] / (tier === 'rind' ? .35 : k.B) : Z.ruhe, dreh = Z.pose - offen, [gx, gy] = Z.gelenk, cs = Math.cos(dreh), sn = Math.sin(dreh);
      c.save(); c.beginPath(); L.rr(c, bx, by, bw, bh, 14); c.clip(); c.translate(ox, oy); c.scale(sk, sk); c.lineJoin = 'round'; c.lineCap = 'round'; c.imageSmoothingQuality = 'high';
      if (!S.schatten) { S.schatten = {}; ['horn', 'kopf', 'bogen', 'kiefer'].forEach(k => { if (S[k]) S.schatten[k] = schattenBild(S[k], Z); }); }
      const knochen = key => { const t = S[key]; if (!t) return; const E = S.schatten[key], st = key === 'kopf' || key === 'kiefer' ? 1.5 : .9; const bs = Z.bogenSchatten || [.16, .45], sb = key === "bogen" ? bs[1] : 1; c.globalAlpha = key === "bogen" ? bs[0] : .36; /* Hund: der Jochbogen steht weit ab und wirft einen deutlichen Schatten */ c.drawImage(E, x0 + Z.tiefe * st * sb, y0 + Z.tiefe * st * 1.4 * sb, E.width * E.q, E.height * E.q); c.globalAlpha = 1; /* Schlagschatten nach unten rechts */
        c.drawImage(S.bild[key], x0, y0, x1 - x0, y1 - y0); c.strokeStyle = key === "bogen" ? "rgba(116,100,74,.55)" : RAND; c.lineWidth = key === "bogen" ? lw * .8 : lw; c.stroke(t.kante); };
      const zaehne = (liste, nochmal) => liste.forEach(z => { const an = wahlTyp === z.typ || (alleFarbig && modus === 'erkunden'), f = TYP[z.typ][1];
        if (!z.grad) { z.grad = c.createLinearGradient(z.g0[0], z.g0[1], z.g1[0], z.g1[1]); z.grad.addColorStop(0, '#decfae'); z.grad.addColorStop(.35, '#f8f4e8'); z.grad.addColorStop(1, '#ffffff'); }
        c.fillStyle = z.grad; c.fill(z.pfad);
        if (!z.grad2) { z.grad2 = c.createLinearGradient(z.q0[0], z.q0[1], z.q1[0], z.q1[1]); z.grad2.addColorStop(0, 'rgba(255,255,255,.25)'); z.grad2.addColorStop(.45, 'rgba(255,255,255,0)'); z.grad2.addColorStop(1, 'rgba(110,90,60,.28)'); }
        c.fillStyle = z.grad2; c.fill(z.pfad); /* gewölbte Krone: Licht vorn, Schatten hinten */
        if (an) { c.globalAlpha = wahlTyp === z.typ ? .6 + .15 * Math.sin(zeit * 4) : .6; c.fillStyle = f; c.fill(z.pfad); c.globalAlpha = 1; }
        c.strokeStyle = an ? f : '#85775c'; c.lineWidth = (an ? 2 : 1.1) / sk; c.stroke(z.pfad);
        if (z.linien) { c.strokeStyle = an ? 'rgba(255,255,255,.65)' : 'rgba(120,104,76,.4)'; c.lineWidth = .9 / sk; c.stroke(z.linien); }
        if (nochmal) return;
        let [mx, my] = z.m; if (z.unten) { const dx = mx - gx, dy = my - gy; mx = gx + dx * cs - dy * sn; my = gy + dx * sn + dy * cs; }
        treffer.push({ x: ox + mx * sk, y: oy + my * sk, r: Math.max(z.r * sk, 15), typ: z.typ }); });
      const rand = (key, band) => { c.save(); c.clip(band); c.drawImage(S.bild[key], x0, y0, x1 - x0, y1 - y0); c.strokeStyle = RAND; c.lineWidth = lw; c.stroke(S[key].kante); c.restore(); }; /* Zahnfachrand über die Zahnhälse */
      const unterkiefer = fn => { c.save(); c.translate(gx, gy); c.rotate(dreh); c.translate(-gx, -gy); fn(); rand('kiefer', S.bandU); c.restore(); };
      if (!Z.hornVorn) knochen('horn'); knochen('kopf'); if (Z.hornVorn) knochen('horn'); /* Rind: der Hornzapfen entspringt seitlich am Stirnbein und liegt vor dem Schädel */
      unterkiefer(() => { knochen('kiefer'); zaehne(S.unten); });
      if (S.platte) { c.fillStyle = '#d6ab9b'; c.fill(S.platte); c.strokeStyle = '#8a5a4a'; c.lineWidth = lw; c.stroke(S.platte); }
      zaehne(S.oben); rand('kopf', S.bandO);
      if (S.vornO.length) { zaehne(S.vornO, true); rand('kopf', S.kappe); c.strokeStyle = RAND; c.lineWidth = lw; c.stroke(S.kappeRand); } /* oberer Hauer: wächst seitlich aus seinem Zahnfach */
      if (S.vorn.length) unterkiefer(() => zaehne(S.vorn, true)); /* untere Fangzähne und Hauer liegen außen vor dem Oberkiefer */
      knochen('bogen'); c.restore();
      (Z.extra || []).forEach(([typ, x, y, r]) => { const px = ox + x * sk, py = oy + y * sk, rr = Math.max(r * sk, 16); treffer.push({ x: px, y: py, r: rr, typ });
        if (!(wahlTyp === typ || (alleFarbig && modus === 'erkunden'))) return;
        c.save(); c.globalAlpha = .25 + .1 * Math.sin(zeit * 4); c.fillStyle = farbe(typ); c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); c.restore(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(px, py, rr, 0, 7); c.stroke(); c.setLineDash([]); });
      if (mitSchrift) { c.font = M.font(13, 600); c.textBaseline = 'middle'; (Z.marken || []).forEach(([text, tx, ty, lx, ly, bewegt]) => { if (bewegt) { const dx = tx - gx, dy = ty - gy; tx = gx + dx * cs - dy * sn; ty = gy + dx * sn + dy * cs; }
        const X = ox + tx * sk, Y = oy + ty * sk, LX = ox + lx * sk, LY = oy + ly * sk, links = lx < tx; c.textAlign = links ? 'right' : 'left';
        [['rgba(15,23,42,.6)', 3.2], ['#e2e8f0', 1.1]].forEach(([f, b]) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(LX, LY); c.lineTo(X, Y); c.stroke(); });
        c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(X, Y, 2.6, 0, 7); c.fill(); c.fillText(text, LX + (links ? -5 : 5), LY); }); c.textBaseline = 'alphabetic'; } /* Knochen beschriften */
      c.fillStyle = '#e2e8f0'; c.font = M.font(14); c.textAlign = 'left'; umbruch(Z.hinweis, bw - 30, c).slice(0, 1).forEach(t => c.fillText(t, bx + 14, by + bh - 12)); }; // Text im dunklen Bildfeld bleibt hell
    // ---- Alter Fachstich (heller Karton, damit Stiche auch im dunklen Modus wirken)
    const malStich = (bx, by, bw, bh) => { const S = SCHAEDEL[tier], img = L.bild(S.datei);
      M.bildfeld(c, bx, by, bw, bh, () => { c.fillStyle = '#fbfaf6'; c.fillRect(bx, by, bw, bh); }); // heller Karton als Bildfeld (Stich braucht hellen Grund)
      if (L.bildBereit(img)) { const [ax, ay, aw, ah] = S.ausschnitt || [0, 0, img.naturalWidth, img.naturalHeight], sk = Math.min((bw - 24) / aw, (bh - 48) / ah), dw = aw * sk, dh = ah * sk, dx = bx + (bw - dw) / 2, dy = by + 8 + (bh - 48 - dh) / 2;
        c.save(); c.beginPath(); L.rr(c, bx + 2, by + 2, bw - 4, bh - 4, 12); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(img, ax, ay, aw, ah, dx, dy, dw, dh); c.restore();
        const pkt = (x, y) => [dx + (x - ax) * sk, dy + (y - ay) * sk];
        S.zaehne.forEach(([typ, x, y, r]) => { const [px, py] = pkt(x, y), rr = Math.max(r * sk, 13); treffer.push({ x: px, y: py, r: Math.max(rr, 20), typ });
          const an = wahlTyp === typ || (alleFarbig && modus === 'erkunden'); if (!an) return;
          c.save(); c.globalAlpha = .28 + .12 * Math.sin(zeit * 4); c.fillStyle = farbe(typ); c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); c.restore(); c.strokeStyle = farbe(typ); c.lineWidth = 2.5; c.beginPath(); c.arc(px, py, rr, 0, 7); c.stroke(); });
        c.fillStyle = '#475569'; c.font = '13px Segoe UI'; c.textAlign = 'left'; umbruch(S.hinweis, bw - 30, c).slice(0, 1).forEach(t => c.fillText(t, bx + 14, by + bh - 22));
        L.quelle(c, S.datei, bx + bw - 8, by + bh - 6, bw - 20, 'right'); }
      else { c.fillStyle = '#64748b'; c.font = M.font(15); c.textAlign = 'center'; c.fillText('Zeichnung wird geladen …', bx + bw / 2, by + bh / 2); } };
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, T = TIERE[tier]; c.clearRect(0, 0, W, Hh); treffer = []; M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T5: Schemafläche mit Bildfeld und Karten
      const bx = W * .025, by = modus === 'quiz' ? 68 : 16, bw = W * .62, bh = Hh * .6 - (by - 16);
      if (ansicht === 'stich') malStich(bx, by, bw, bh); else malModern(bx, by, bw, bh);
      // ---- Infotafel rechts
      const ix = W * .665, iy = 16, iw = W * .32, fs = L.clamp(iw / 310, .68, 1), px = n => Math.round(n * fs), il = ix + px(18), tb = iw - px(30), legende = Object.entries(TYP).filter(([k]) => T.info[k]); /* schmale Fenster: Schrift verkleinern, Zeilen umbrechen, Höhe aus dem Inhalt berechnen */
      const fx = n => Math.max(12, px(n)); /* nichts unter 12 px */
      c.font = M.font(fx(15)); const kostZ = umbruch(T.kost, tb, c); c.font = M.font(fx(14), 600); const kopfZ = umbruch('Zahnformel (eine Kieferhälfte)', tb, c);
      const ph = px(40) + kostZ.length * px(20) + px(10) + kopfZ.length * px(18) + 3 * px(18) + px(24) + px(16) + legende.length * px(22) + px(4);
      M.karte(c, ix, iy, iw, ph, { streifen: false }); c.textAlign = 'left'; c.fillStyle = M.farbe('text'); c.font = M.font(px(22), 700); c.fillText(T.name, il, iy + px(34)); let yy = iy + px(34);
      c.font = M.font(fx(15)); c.fillStyle = M.farbe('muted'); kostZ.forEach(t => { yy += px(20); c.fillText(t, il, yy); }); yy += px(10);
      c.font = M.font(fx(14), 600); c.fillStyle = M.fach(); kopfZ.forEach(t => { yy += px(18); c.fillText(t, il, yy); });
      c.font = M.font(fx(14), 400, M.MONO); c.fillStyle = M.farbe('text'); ['       S · E · V · B', `oben   ${T.formel[0]}`, `unten  ${T.formel[1]}`].forEach(t => { yy += px(18); c.fillText(t, il, yy); }); yy += px(24); c.font = M.font(fx(14)); c.fillText(`zusammen: ${T.formel[2]} Zähne`, il, yy); yy += px(16);
      legende.forEach(([k, [n, f]]) => { yy += px(22); c.fillStyle = f; c.beginPath(); c.arc(il + px(8), yy - px(5), px(6), 0, 7); c.fill(); c.fillStyle = wahlTyp === k ? M.farbe('text') : M.farbe('muted'); c.font = M.font(fx(14), wahlTyp === k ? 700 : 400); c.fillText(n, il + px(22), yy); });
      const infoText = wahlTyp ? (T.info[wahlTyp] || (EXTRA[wahlTyp] && EXTRA[wahlTyp][2])) : null;
      if (infoText) { const ty = iy + ph + 10, il2 = il + 8, tb2 = tb - 8; c.font = M.font(fx(14)); const zl = umbruch(infoText, tb2, c).slice(0, Math.max(2, Math.floor((Hh - ty - px(44)) / px(18)))), th = px(42) + zl.length * px(18); /* Erklärung direkt unter der Tafel, nie darüber */
        M.karte(c, ix, ty, iw, th, { farbe: farbe(wahlTyp) }); c.fillStyle = farbe(wahlTyp); c.font = M.font(fx(17), 700); c.fillText(name(wahlTyp), il2, ty + px(26)); c.fillStyle = M.farbe('text'); c.font = M.font(fx(14)); zl.forEach((t, i) => c.fillText(t, il2, ty + px(48) + i * px(18))); } // Karte mit Farbstreifen des Zahntyps
      // ---- Kauen von vorn: Vorderzähne, Backenzähne im Querschnitt, Bahn des Unterkiefers (je Gebisstyp)
      malKauen(bx, by + bh + 10, bw, Hh - (by + bh) - 20);
      if (modus === 'quiz') { if (!frage) neueFrage(); M.karte(c, bx, 12, bw, 46, { aktiv: true }); c.fillStyle = M.farbe('text'); c.font = M.font(19, 700); c.textAlign = 'left'; c.fillText(`Tippe auf: ${TYP[frage][0]}   (✔ ${richtig}  ✖ ${falsch})`, bx + 16, 42); }
    });
    v.regler.append(v.titel('Tier'), v.wahl([['hund', '🐕 Hund'], ['rind', '🐄 Rind'], ['schwein', '🐖 Schwein'], ['mensch', '🧑 Mensch']], tier, w => { tier = w; wahlTyp = null; frage = null; tiereGesehen.add(w); }),
      v.titel('Modus'), v.wahl([['erkunden', '🔍 Erkunden: Zähne antippen'], ['quiz', '❓ Quiz: Zahn finden']], modus, w => { modus = w; frage = null; richtig = 0; falsch = 0; wahlTyp = null; }),
      h('div', { class: 'reihe' }, v.knopf('🎨 Alle Zahntypen einfärben', () => { alleFarbig = !alleFarbig; }), v.knopf('⏯ Kauen an/aus', () => { kauen = !kauen; }), v.knopf('🏷 Beschriftung an/aus', () => { schrift = !schrift; })),
      v.titel('Ansicht'), v.wahl([['modern', '✏️ Moderne Zeichnung'], ['stich', '📜 Alter Fachstich']], ansicht, w => { ansicht = w; wahlTyp = null; frage = null; }),
      v.text('S = Schneidezähne, E = Eckzähne, V = vordere Backenzähne, B = hintere Backenzähne. Die Zahnformel gilt für eine Kieferhälfte; das ganze Gebiss hat doppelt so viele Zähne. Moderne Zeichnung: eigene Zeichnung dieser App (Schädel von der Seite). Alter Fachstich: Lehrbuch-Stiche (gemeinfrei) und P. J. Lynch (CC BY 2.5).'));
    v.schritte([{ text: 'Hund: Tippe nacheinander auf <b>Schneide-, Fang-, Backen- und Reißzahn</b>. Wozu dienen sie?', pruef: () => ['S', 'E', 'R'].every(k => gefundenTypen.has('hund' + k)) },
      { text: 'Vergleiche mit dem <b>Rind</b>: Was fehlt im Oberkiefer? Beobachte die Kaubewegung von vorn.', pruef: () => tiereGesehen.has('rind') },
      { text: 'Schwein und Mensch sind <b>Allesfresser</b>. Woran erkennst du das am Gebiss?', pruef: () => tiereGesehen.has('schwein') && tiereGesehen.has('mensch') },
      { text: 'Quiz: Finde 5 Zähne richtig.', pruef: () => richtig >= 5 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['', 'Hund', 'Rind', 'Schwein', 'Mensch'], [['Ernährung', 'Fleischfresser', 'Pflanzenfresser', 'Allesfresser', 'Allesfresser'], ['Zähne', '42', '32', '44', '32'], ['Besonderheit', 'Fangzähne, Reißzähne (Scherengebiss)', 'Kauplatte, Zahnlücke, Mahlzähne mit Schmelzfalten', 'Hauer, höckerige Backenzähne', 'alle Zahntypen etwa gleich groß']]),
      v.merke('Angepasstheit:', 'Am Gebiss erkennt man, wovon sich ein Säugetier ernährt. Bau und Funktion der Zähne passen zur Nahrung.')]);
    v.intern = { setze: o => { ({ tier = tier, modus = modus, wahlTyp = wahlTyp, alleFarbig = alleFarbig, ansicht = ansicht, kauen = kauen, schrift = schrift, offenFest = offenFest } = o); }, treffer: () => treffer };
  }
});

// =====================================================================
// Skelett & Bewegung – neu (11/2026): Baukasten, Benennen und Arm aus einer echten, gemeinfreien Fachzeichnung
// (Human skeleton front - no labels.svg, LadyofHats/Häggström, in Knochen-Ebenen zerlegt → grafiken/skelett-vorn.js).
// Gelenkaufbau am echten Ellenbogen-Schnitt (DBCLS, CC BY 4.0) mit eigener deutscher Beschriftung als Ebene darüber.
// Koordinaten der Zeichnung: 436 × 842 Einheiten; „R“ = rechte Körperseite (im Bild links).
// =====================================================================
const SKELETT_DATEI = 'Human_skeleton_front_-_no_labels.svg';
const TEILE = [
  ['schaedel', 'Schädel', 'Hirnschädel schützt das Gehirn; Gesichtsschädel mit Augenhöhlen, Nasenöffnung und Kiefer. Nur der Unterkiefer ist beweglich.'],
  ['wirbel', 'Wirbelsäule', 'trägt den Körper und schützt das Rückenmark: 7 Hals-, 12 Brust-, 5 Lendenwirbel, Kreuzbein und Steißbein; zwischen den Wirbeln federn Bandscheiben.'],
  ['brustkorb', 'Brustkorb (Rippen und Brustbein)', '12 Rippenpaare, vorn über Knorpel mit dem Brustbein verbunden (die unteren zwei Paare enden frei) – schützt Herz und Lunge.'],
  ['schluesselR', 'Schlüsselbein', 'S-förmig; verbindet Brustbein und Schulterblatt.'],
  ['schluesselL', 'Schlüsselbein', 'S-förmig; verbindet Brustbein und Schulterblatt.'],
  ['schulterblatt', 'Schulterblätter', 'flache, dreieckige Knochen am Rücken; sie bilden die Gelenkpfanne des Schultergelenks.'],
  ['becken', 'Becken', 'zwei Hüftbeine bilden mit dem Kreuzbein eine Schüssel: trägt die Eingeweide, Gelenkpfannen für die Oberschenkel.'],
  ['oberarmR', 'Oberarmknochen', 'Kopf im Kugelgelenk der Schulter, unten Scharniergelenk am Ellenbogen.'],
  ['oberarmL', 'Oberarmknochen', 'Kopf im Kugelgelenk der Schulter, unten Scharniergelenk am Ellenbogen.'],
  ['unterarmR', 'Elle und Speiche', 'Elle (kleinfingerseitig, mit Ellenbogenhöcker) und Speiche (daumenseitig); die Speiche dreht sich um die Elle.'],
  ['unterarmL', 'Elle und Speiche', 'Elle (kleinfingerseitig, mit Ellenbogenhöcker) und Speiche (daumenseitig); die Speiche dreht sich um die Elle.'],
  ['handR', 'Handknochen', '27 Knochen: 8 Handwurzel-, 5 Mittelhandknochen und 14 Fingerglieder; der Daumen hat nur zwei Glieder.'],
  ['handL', 'Handknochen', '27 Knochen: 8 Handwurzel-, 5 Mittelhandknochen und 14 Fingerglieder; der Daumen hat nur zwei Glieder.'],
  ['oberschenkelR', 'Oberschenkelknochen', 'längster Knochen des Körpers; Kopf im Kugelgelenk der Hüfte, unten zwei Gelenkknorren am Knie.'],
  ['oberschenkelL', 'Oberschenkelknochen', 'längster Knochen des Körpers; Kopf im Kugelgelenk der Hüfte, unten zwei Gelenkknorren am Knie.'],
  ['knieR', 'Kniescheibe', 'liegt in der Sehne des Oberschenkelmuskels vor dem Kniegelenk.'],
  ['knieL', 'Kniescheibe', 'liegt in der Sehne des Oberschenkelmuskels vor dem Kniegelenk.'],
  ['unterschenkelR', 'Schienbein und Wadenbein', 'Schienbein (innen) trägt das Gewicht, das dünne Wadenbein (außen) bildet den Außenknöchel.'],
  ['unterschenkelL', 'Schienbein und Wadenbein', 'Schienbein (innen) trägt das Gewicht, das dünne Wadenbein (außen) bildet den Außenknöchel.'],
  ['fussR', 'Fußknochen', '26 Knochen: Fußwurzel mit Sprung- und Fersenbein, 5 Mittelfußknochen, 14 Zehenglieder – sie bilden das Fußgewölbe.'],
  ['fussL', 'Fußknochen', '26 Knochen: Fußwurzel mit Sprung- und Fersenbein, 5 Mittelfußknochen, 14 Zehenglieder – sie bilden das Fußgewölbe.']
].map(([id, name, info]) => ({ id, name, info }));
const GELENKE = [['kugel', 'Kugelgelenk', 'Schulter, Hüfte', 'in alle Richtungen'], ['scharnier', 'Scharniergelenk', 'Ellenbogen, Knie, Finger', 'in einer Ebene (wie eine Tür)'], ['sattel', 'Sattelgelenk', 'Daumenwurzel', 'in zwei Richtungen'], ['dreh', 'Drehgelenk', 'Elle und Speiche am Ellenbogen, oberste Halswirbel', 'Drehung um die Längsachse']];
// Lage der Gelenke in der Zeichnung (Einheiten der Zeichnung)
const GELENK_ORT = { kugel: [[126, 183], [281, 183], [155, 386], [246, 387]], scharnier: [[83, 304], [314, 305], [174, 582], [227, 582]], sattel: [[71, 431], [361, 424]], dreh: [[202, 128], [72, 318], [328, 316]] }; /* Drehgelenk: Atlas/Axis unter dem Schädel, Elle-Speiche am Ellenbogen */
// Echte Ellenbogen-Schnittzeichnung: Beschriftungspunkte in Bildpixeln (1920 × 1920), per Farbfläche ausgemessen
const ELLE_DATEI = '202107_Sagittal_section_through_the_elbow_joint.svg.png';
const ELLE_TEILE = [
  ['Oberarmknochen', 880, 330, -1, '#8f7f60'], ['Gelenkkopf (Oberarmrolle)', 967, 1085, 1, '#8f7f60'], ['Gelenkknorpel', 967, 1211, 1, '#3b82f6'],
  ['Gelenkspalt mit Gelenkschmiere', 967, 1228, 1, '#1e3a8a'], ['Gelenkpfanne (an der Elle)', 967, 1272, -1, '#8f7f60'], ['Elle', 900, 1650, 1, '#8f7f60'],
  ['Gelenkkapsel', 768, 1100, -1, '#6366f1'], ['Fettpolster', 754, 1040, -1, '#ca8a04'], ['Schleimbeutel', 1398, 1104, 1, '#2563eb'],
  ['Beugemuskel', 640, 520, -1, '#dc2626'], ['Streckmuskel (Trizeps)', 1210, 520, 1, '#dc2626']];
const ELLE_GRUPPE = { 'Gelenkkopf (Oberarmrolle)': 'Gelenkkopf', 'Gelenkpfanne (an der Elle)': 'Gelenkpfanne', 'Gelenkknorpel': 'Gelenkknorpel', 'Gelenkspalt mit Gelenkschmiere': 'Gelenkspalt mit Gelenkschmiere', 'Gelenkkapsel': 'Gelenkkapsel', 'Oberarmknochen': 'Knochen', 'Elle': 'Knochen', 'Fettpolster': 'Schleimbeutel und Fettpolster', 'Schleimbeutel': 'Schleimbeutel und Fettpolster', 'Beugemuskel': 'Muskeln', 'Streckmuskel (Trizeps)': 'Muskeln' };
const ECHTE_GRUPPEN = ['Knochen', 'Gelenkkopf', 'Gelenkpfanne', 'Gelenkknorpel', 'Gelenkspalt mit Gelenkschmiere', 'Gelenkkapsel', 'Schleimbeutel und Fettpolster', 'Muskeln'];
// Knochen der Skelettzeichnung elfenbeinfarben: SVG-Farben vor dem Rastern umrechnen (gelb → Elfenbein, grauer Knorpel → bläulich-weiß).
// Die gelbe Originalfassung bleibt für die losen Teile im Baukasten.
const elfFarbe = s => s.replace(/rgb\((\d+), ?(\d+), ?(\d+)\)/g, (m, r, g, b) => { r = +r; g = +g; b = +b; const Y = .299 * r + .587 * g + .114 * b, sat = Math.max(r, g, b) - Math.min(r, g, b);
  if (sat < 14 && Y > 150) return `rgb(${Math.round(Y * .9)}, ${Math.round(Y * .96)}, ${Math.min(255, Math.round(Y * 1.03))})`;
  const Yn = Y + (255 - Y) * .24 * Y / 255, f = (v, o) => Math.max(0, Math.min(255, Math.round(Yn + (v - Y) * .2 + o)));
  return `rgb(${f(r, 5)}, ${f(g, 1)}, ${f(b, -7)})`; });
const elfenbeinSVG = d => d._elf || (d._elf = { vb: d.vb, defs: elfFarbe(d.defs), ebenen: d.ebenen.map(([t, m]) => [t, elfFarbe(m)]) });
// Farben der Namen beim Benennen (ein Name färbt seinen Knochen)
const NAMEN_FARBE = { 'Schädel': '#f59e0b', 'Wirbelsäule': '#db2777', 'Brustkorb (Rippen und Brustbein)': '#ca8a04', 'Schlüsselbein': '#16a34a', 'Schulterblätter': '#0d9488', 'Becken': '#7c3aed', 'Oberarmknochen': '#0284c7',
  'Elle und Speiche': '#2563eb', 'Handknochen': '#9333ea', 'Oberschenkelknochen': '#059669', 'Kniescheibe': '#ea580c', 'Schienbein und Wadenbein': '#4f46e5', 'Fußknochen': '#c026d3' };
// Ungefähre Lage je Knochen (Einheiten der Zeichnung) für die Beschriftung – rechte Bildseite; wird auf den nächsten Knochenpunkt eingerastet
const NAMEN_ZIEL = { schaedel: [232, 64], wirbel: [201, 312], brustkorb: [255, 236], schluesselL: [262, 152], schulterblatt: [285, 186], becken: [262, 352], oberarmL: [303, 236], unterarmL: [332, 360], handL: [362, 452], oberschenkelL: [236, 455], knieL: [228, 576], unterschenkelL: [228, 690], fussL: [236, 792] };

// Modell-Knochen: Stab mit runden Enden, schattiert (für die bewegten Gelenkmodelle)
const KN = '#efe6d2', KN_D = '#c9b993', KN_R = '#8b7a58', KNORPEL = '#a5c8f0';
const schatten = (c, an) => { if (an) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 14; c.shadowOffsetY = 6; } else { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; } };
const quer = (c, x0, x1, hell = KN, dunkel = KN_D) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, dunkel); g.addColorStop(.35, '#fffaf0'); g.addColorStop(.6, hell); g.addColorStop(1, dunkel); return g; };
const kugelVerlauf = (c, x, y, r, hell = '#fffaf0', dunkel = KN_D) => { const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, hell); g.addColorStop(.7, KN); g.addColorStop(1, dunkel); return g; };
const schaft = (c, l, d, kopf) => { /* senkrechter Knochenschaft von y = 0 nach y = −l, Breite d, oben verbreitert (kopf) */
  c.beginPath(); c.moveTo(-d / 2, 0); c.bezierCurveTo(-d * .42, -l * .4, -d * .42, -l * .7, -d * kopf / 2, -l); c.lineTo(d * kopf / 2, -l); c.bezierCurveTo(d * .42, -l * .7, d * .42, -l * .4, d / 2, 0); c.closePath(); };
// Kleine 3D-Hilfen für die technischen Gelenkmodelle (Schrägbild; Licht von links oben vorn; oberer Knochen elfenbein, unterer sandfarben, Knorpel blau)
const RGB = { elf: [244, 236, 216], sand: [214, 194, 150], knorpel: [172, 202, 230] };
const flaeche = (c, P, rgb, k, rand = 'rgba(80,64,40,.55)') => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = `rgb(${rgb.map(v => Math.min(255, Math.round(v * k))).join(',')})`; c.fill(); c.strokeStyle = rand; c.lineWidth = 1; c.stroke(); };
const kiste = (c, T, rot, [x0, x1], [y0, y1], [z0, z1], rgb) => { /* Quader im Schrägbild (y nach unten, z nach hinten): nur die sichtbaren Seiten */
  [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]], [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [-1, 0, 0]],
   [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0, -1, 0]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]]].forEach(f => {
    const n = rot(f[4], true); if (n[0] * .42 - n[1] * .3 - n[2] <= .001) return; flaeche(c, f.slice(0, 4).map(p => T(...rot(p))), rgb, .6 + .42 * Math.max(0, -.45 * n[0] - .6 * n[1] - .66 * n[2])); }); };
const bahnPfeil = (c, P, farbe, beide = true, w = 3) => { c.save(); c.strokeStyle = farbe; c.fillStyle = farbe; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  const kopf = (a, b) => { const w0 = Math.atan2(a[1] - b[1], a[0] - b[0]), k = 7 + w * 2; c.beginPath(); c.moveTo(a[0] + Math.cos(w0) * 3, a[1] + Math.sin(w0) * 3); c.lineTo(a[0] - k * Math.cos(w0 - .5), a[1] - k * Math.sin(w0 - .5)); c.lineTo(a[0] - k * Math.cos(w0 + .5), a[1] - k * Math.sin(w0 + .5)); c.closePath(); c.fill(); };
  kopf(P[P.length - 1], P[P.length - 2]); if (beide) kopf(P[0], P[1]); c.restore(); };
const zyl = (c, cx, y0, y1, r, hell, dunkel) => { /* senkrechter Zylinder, leicht von oben gesehen */
  const ry = r * .34, g = c.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, dunkel); g.addColorStop(.36, '#fffdf6'); g.addColorStop(.6, hell); g.addColorStop(1, dunkel);
  c.beginPath(); c.moveTo(cx - r, y0); c.lineTo(cx - r, y1); c.ellipse(cx, y1, r, ry, 0, Math.PI, 0, true); c.lineTo(cx + r, y0); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = KN_R; c.lineWidth = 1.3; c.stroke();
  c.beginPath(); c.ellipse(cx, y0, r, ry, 0, 0, 7); c.fillStyle = hell; c.fill(); c.stroke(); };
const modellText = (c, t, x, y, R, farbe, ausr = 'center') => { c.save(); c.font = M.font(Math.round(L.clamp(R * .27, 12, 15)), 600); c.textAlign = ausr; c.fillStyle = farbe || L.farbe('text'); c.fillText(t, x, y); c.restore(); };

function gelenkModell(c, gelenk, mx, my, R, zeit, winkel) {
  c.save(); c.lineJoin = 'round';
  if (gelenk === 'kugel') { // Pfanne (Schnitt) unten, Kugel mit Schaft kreist
    const a = zeit * 1.2, nx = Math.sin(a) * .55, nz = Math.cos(a);
    // Pfanne
    schatten(c, true); c.fillStyle = quer(c, mx - R * 1.8, mx + R * 1.8, '#dcc9a0', '#a8936a'); c.beginPath(); c.moveTo(mx - R * 1.75, my + R * .15); c.arc(mx, my, R * 1.32, Math.PI * .97, Math.PI * .03, true); c.lineTo(mx + R * 1.75, my + R * .15); c.quadraticCurveTo(mx + R * 1.5, my + R * 2.6, mx, my + R * 2.7); c.quadraticCurveTo(mx - R * 1.5, my + R * 2.6, mx - R * 1.75, my + R * .15); c.fill(); schatten(c, false); c.strokeStyle = KN_R; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = KNORPEL; c.lineWidth = R * .12; c.beginPath(); c.arc(mx, my, R * 1.18, Math.PI * .96, Math.PI * .04, true); c.stroke();
    // Schaft (hinter der Kugel, wenn er nach hinten zeigt)
    const sx = mx + nx * R * 2.8, sy = my - R * 2.6 * (.75 + .25 * nz), malSchaft = () => { c.save(); c.translate(mx, my); c.rotate(Math.atan2(sx - mx, my - sy)); const l = Math.hypot(sx - mx, sy - my); c.fillStyle = quer(c, -R * .45, R * .45); schaft(c, l, R * .55, 1.5); c.fill(); c.strokeStyle = KN_R; c.lineWidth = 1.4; c.stroke(); c.restore(); };
    if (nz < 0) malSchaft();
    c.fillStyle = kugelVerlauf(c, mx, my, R); c.beginPath(); c.arc(mx, my, R, 0, 7); c.fill(); c.strokeStyle = KN_R; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(165,200,240,.9)'; c.lineWidth = R * .1; c.beginPath(); c.arc(mx, my, R * .95, Math.PI * .1, Math.PI * .9); c.stroke();
    if (nz >= 0) malSchaft();
    c.strokeStyle = 'rgba(239,68,68,.75)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.ellipse(mx, my - R * 1.95, R * 1.55, R * .6, 0, 0, 7); c.stroke(); c.setLineDash([]);
  } else if (gelenk === 'scharnier') { /* Walze am oberen Knochen liegt in einem U-förmigen Lager am unteren Knochen: Bewegung nur um eine Achse (wie eine Tür) */
    const f = R * .95, T = (x, y, z) => [mx + (x + z * .42) * f, my + (y - z * .3) * f], a = (winkel - .5) * 1.9, id = p => p, rU = .86, rW = .78;
    const bog = (z, r, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const w = Math.PI - Math.PI * i / n; return T(Math.cos(w) * r, Math.sin(w) * r, z); });
    schatten(c, true); kiste(c, T, id, [-.5, .5], [1.3, 3.2], [-.55, .55], RGB.sand); schatten(c, false); /* unterer Knochen */
    flaeche(c, [T(1.3, 0, -1), T(1.3, 0, 1), T(1.3, 1.3, 1), T(1.3, 1.3, -1)], RGB.sand, .62); /* Lager: rechte Seite, Oberseiten, Rinne */
    flaeche(c, [T(-1.3, 0, -1), T(-rU, 0, -1), T(-rU, 0, 1), T(-1.3, 0, 1)], RGB.sand, .9); flaeche(c, [T(rU, 0, -1), T(1.3, 0, -1), T(1.3, 0, 1), T(rU, 0, 1)], RGB.sand, .9);
    flaeche(c, bog(-1, rU).concat(bog(1, rU).reverse()), RGB.knorpel, .72);
    /* Walze (Gelenkkopf mit Knorpel) und oberer Knochen, gedreht um die Achse */
    const Fm = T(0, 0, -1), Bm = T(0, 0, 1), dl = Math.hypot(Bm[0] - Fm[0], Bm[1] - Fm[1]), nx = -(Bm[1] - Fm[1]) / dl, ny = (Bm[0] - Fm[0]) / dl, r = rW * f;
    const gw = c.createLinearGradient(Fm[0] - nx * r, Fm[1] - ny * r, Fm[0] + nx * r, Fm[1] + ny * r); gw.addColorStop(0, '#fffaf0'); gw.addColorStop(.5, '#e9dfc6'); gw.addColorStop(1, '#a8957a');
    c.beginPath(); c.moveTo(Fm[0] + nx * r, Fm[1] + ny * r); c.lineTo(Bm[0] + nx * r, Bm[1] + ny * r); c.arc(Bm[0], Bm[1], r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); c.lineTo(Fm[0] - nx * r, Fm[1] - ny * r); c.closePath(); c.fillStyle = gw; c.fill(); c.strokeStyle = KN_R; c.lineWidth = 1.2; c.stroke();
    const rot = (p, nrm) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
    schatten(c, true); kiste(c, T, rot, [-.42, .42], [-3.1, -.5], [-.42, .42], RGB.elf); schatten(c, false);
    const gs = c.createLinearGradient(Fm[0] - r, Fm[1] - r, Fm[0] + r, Fm[1] + r); gs.addColorStop(0, '#fbf6ea'); gs.addColorStop(1, '#ded2b6'); c.fillStyle = gs; c.beginPath(); c.arc(Fm[0], Fm[1], r, 0, 7); c.fill(); c.strokeStyle = KN_R; c.stroke(); /* flache Stirnseite der Walze */
    c.strokeStyle = 'rgba(139,122,88,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(Fm[0], Fm[1], r * .55, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(165,200,240,.95)'; c.lineWidth = Math.max(2, R * .09); c.beginPath(); c.arc(Fm[0], Fm[1], r - c.lineWidth / 2, .15, Math.PI - .15); c.stroke(); /* Knorpel */
    c.strokeStyle = 'rgba(139,122,88,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(Fm[0], Fm[1]); c.lineTo(Fm[0] + Math.sin(a) * r * .8, Fm[1] - Math.cos(a) * r * .8); c.stroke(); /* Marke zeigt die Drehung */
    flaeche(c, [T(-1.3, 0, -1), T(-rU, 0, -1), ...bog(-1, rU), T(rU, 0, -1), T(1.3, 0, -1), T(1.3, 1.3, -1), T(-1.3, 1.3, -1)], RGB.sand, .88); /* Vorderseite des Lagers */
    c.save(); c.setLineDash([6, 5]); c.strokeStyle = '#ef4444'; c.lineWidth = 1.6; const a0 = T(0, 0, -1.9), a1 = T(0, 0, 2); c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke(); c.restore();
    modellText(c, 'Achse', a1[0] + 6, a1[1] - 4, R, '#ef4444', 'left');
    bahnPfeil(c, Array.from({ length: 25 }, (_, i) => { const w = -Math.PI / 2 - 1 + 2 * i / 24; return T(Math.cos(w) * 3.45, Math.sin(w) * 3.45, 0); }), '#ef4444', true, 3);
  } else if (gelenk === 'sattel') { /* zwei Sattelflächen, um 90° gegeneinander gedreht: Kippen in zwei Richtungen, aber kein Drehen */
    const k = .4, zc = 1 / (2 * k), sp = .05, cw = Math.cos(.62), sw = Math.sin(.62), s = R * 1.02, a1 = Math.sin(zeit * 1.25) * .24, a2 = Math.sin(zeit * .8 + 1) * .28;
    const P = p => { const xr = p[0] * cw - p[1] * sw, yr = p[0] * sw + p[1] * cw; return [mx + xr * s, my + R * .5 - p[2] * s * .84 + yr * s * .55, yr + p[2] * .2]; };
    const AUG = [sw, cw, .655], LW = [-.07, .67, .74], nv = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
    const kipp = (p, nrm) => { let [x, y, z] = p; const o = nrm ? 0 : zc; z -= o; [x, z] = [x * Math.cos(a2) + z * Math.sin(a2), -x * Math.sin(a2) + z * Math.cos(a2)]; z += 2 * o; [y, z] = [y * Math.cos(a1) - z * Math.sin(a1), y * Math.sin(a1) + z * Math.cos(a1)]; z -= o; return [x, y, z]; };
    const block = (h, zFern, oben, rgb, tf) => { /* oben = Sattelfläche liegt oben (unterer Knochen); sonst unten (oberer Knochen) */
      const N = 7, F = [], t = (p, nrm) => tf ? tf(p, nrm) : p, sz = (x, y) => k * (x * x - y * y) + (oben ? 0 : sp);
      const kante = (ach, fix) => Array.from({ length: N + 1 }, (_, i) => { const v = -h + 2 * h * i / N, x = ach === 'x' ? fix : v, y = ach === 'x' ? v : fix; return [x, y, sz(x, y)]; });
      [['x', h, [1, 0, 0]], ['x', -h, [-1, 0, 0]], ['y', h, [0, 1, 0]], ['y', -h, [0, -1, 0]]].forEach(([ach, fix, n]) => { const K = kante(ach, fix); F.push({ P: K.concat(K.slice().reverse().map(p => [p[0], p[1], zFern])).map(p => t(p)), n: t(n, true), rgb, kante: oben ? null : K.map(p => t(p)) }); });
      if (oben) { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const x = -h + 2 * h * a / N, y = -h + 2 * h * b / N; return [x, y, sz(x, y)]; }), xm = -h + 2 * h * (i + .5) / N, ym = -h + 2 * h * (j + .5) / N; F.push({ P: q, n: nv([-2 * k * xm, 2 * k * ym, 1]), rgb: RGB.knorpel, netz: true }); } }
      else F.push({ P: [[-h, -h, zFern], [h, -h, zFern], [h, h, zFern], [-h, h, zFern]].map(p => t(p)), n: t([0, 0, 1], true), rgb });
      F.forEach(q => { q.S = q.P.map(P); q.tief = q.S.reduce((m, p) => m + p[2], 0) / q.S.length; });
      c.save(); if (!oben) c.globalAlpha = .64; /* oberer Knochen durchscheinend: die Sattelfläche darunter bleibt sichtbar */
      F.filter(q => q.n[0] * AUG[0] + q.n[1] * AUG[1] + q.n[2] * AUG[2] > 0).sort((p, q) => p.tief - q.tief).forEach(q => { flaeche(c, q.S, q.rgb, .68 + .4 * Math.max(0, q.n[0] * LW[0] + q.n[1] * LW[1] + q.n[2] * LW[2]), q.netz ? 'rgba(70,100,140,.3)' : undefined);
        if (q.kante) { c.strokeStyle = 'rgba(120,170,225,.95)'; c.lineWidth = Math.max(2, R * .07); c.beginPath(); q.kante.map(P).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } }); c.restore(); };
    schatten(c, true); block(1, -1.5, true, RGB.sand); schatten(c, false); block(.86, 2.1, false, RGB.elf, kipp);
    const b1 = Array.from({ length: 21 }, (_, i) => { const t = -.75 + 1.5 * i / 20; return P([Math.sin(t) * 1.45, 0, zc + Math.cos(t) * 1.45]); });
    const b2 = Array.from({ length: 21 }, (_, i) => { const t = -.3 + .6 * i / 20; return P([0, Math.sin(t) * 4.25, -zc + Math.cos(t) * 4.25]); });
    bahnPfeil(c, b1, '#ef4444', true, 3); bahnPfeil(c, b2, '#f59e0b', true, 3);
    modellText(c, '1', b1[0][0] - 10, b1[0][1] + 4, R, '#ef4444'); modellText(c, '2', b2[20][0] + 10, b2[20][1] + 4, R, '#d97706');
    modellText(c, 'kippt in zwei Richtungen (1 und 2)', mx, my - R * 3.15, R, '#b91c1c');
  } else { /* Drehgelenk (Elle – Speiche am Ellenbogen): Der Speichenkopf dreht sich im Ringband, das an der Elle befestigt ist. Die Hand dreht mit. */
    const th = Math.sin(zeit * 1.1) * 1.5, sx = mx - R * .5, ex = mx + R * .78, rh = R * .6, rs = R * .32, y0 = my - R * 2.2, yk = y0 + R * .32;
    schatten(c, true); zyl(c, ex, my - R * 2.75, my + R * 2.35, R * .44, '#e4d6b4', '#a8936a'); schatten(c, false); /* Elle (steht fest) */
    c.fillStyle = 'rgba(110,90,60,.35)'; c.beginPath(); c.ellipse(ex - R * .3, yk, R * .16, R * .36, 0, 0, 7); c.fill(); /* Mulde der Elle für den Speichenkopf */
    const band = (a0, a1) => { const rx = rh * 1.13, ry = rh * .38, bh = R * .21; /* Ringband als kurzer Ring um den Speichenkopf */
      c.beginPath(); c.ellipse(sx, yk - bh, rx, ry, 0, a0, a1); c.ellipse(sx, yk + bh, rx, ry, 0, a1, a0, true); c.closePath();
      const g = c.createLinearGradient(sx - rx, 0, sx + rx, 0); g.addColorStop(0, '#aab6c4'); g.addColorStop(.4, '#f1f5f9'); g.addColorStop(1, '#9aa8b8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 1.1; c.stroke();
      c.strokeStyle = 'rgba(100,116,139,.35)'; c.lineWidth = .8; c.beginPath(); c.ellipse(sx, yk, rx, ry, 0, a0, a1); c.stroke(); };
    band(Math.PI, Math.PI * 2); /* Ringband: hintere Hälfte */
    /* Speiche: Schaft, dann Kopf */
    zyl(c, sx, y0 + R * .5, my + R * 2.3, rs, '#f6efdf', '#bfae88'); zyl(c, sx, y0, y0 + R * .62, rh, '#f6efdf', '#bfae88');
    c.fillStyle = 'rgba(165,200,240,.8)'; c.beginPath(); c.ellipse(sx, y0, rh * .7, rh * .24, 0, 0, 7); c.fill(); /* Knorpel auf der Kopf-Oberseite */
    if (Math.cos(th) > -.1) { const x = sx + Math.sin(th) * rs * .95, al = L.clamp(Math.cos(th) + .1, 0, 1); c.fillStyle = `rgba(214,196,150,${al})`; c.strokeStyle = `rgba(139,122,88,${al})`; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y0 + R * 1.05, R * .07 + R * .1 * Math.abs(Math.cos(th)), R * .2, 0, 0, 7); c.fill(); c.stroke(); /* Höcker der Speiche */
      c.strokeStyle = `rgba(139,122,88,${al * .8})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y0 + R * 1.35); c.lineTo(x, my + R * 2.2); c.stroke(); } /* Längsleiste zeigt die Drehung */
    c.strokeStyle = '#dc2626'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx, y0); c.lineTo(sx + Math.sin(th) * rh * .8, y0 + Math.cos(th) * rh * .34 * .8); c.stroke(); /* Marke auf dem Kopf */
    band(0, Math.PI); /* Ringband: vordere Hälfte */
    /* Hand am unteren Ende der Speiche: von der Seite wird sie schmal, wenn sie sich dreht */
    const cs = Math.sign(Math.cos(th) || 1) * Math.max(.2, Math.abs(Math.cos(th))), hy = my + R * 2.3, hs = R * .75, hand = [[-.38, 0], [.38, 0], [.52, .45], [.55, .9], [.47, 1.3], [.22, 1.4], [-.06, 1.38], [-.32, 1.32], [-.5, 1.12], [-.53, .62], [-.7, .48], [-.86, .3], [-.84, .16], [-.55, .16]];
    c.beginPath(); hand.forEach(([x, y], i) => { const p = [sx + x * hs * cs, hy + y * hs]; i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = cs >= 0 ? '#f2c4a2' : '#dfa47e'; c.fill(); c.strokeStyle = '#9a5b3c'; c.lineWidth = 1.3; c.stroke();
    if (Math.abs(cs) > .25) { c.strokeStyle = 'rgba(154,91,60,.45)'; c.lineWidth = 1; [-.25, .02, .28].forEach(x => { c.beginPath(); c.moveTo(sx + x * hs * cs, hy + hs); c.lineTo(sx + x * hs * cs, hy + hs * 1.34); c.stroke(); }); }
    modellText(c, cs >= 0 ? 'Handfläche vorn' : 'Handrücken vorn', sx + R * .9, hy + hs * .8, R, L.farbe('muted'), 'left');
    modellText(c, 'Speiche', sx - rh - 8, my + R * .9, R, L.farbe('text'), 'right'); modellText(c, 'Elle', ex + R * .5 + 6, my + R * .9, R, L.farbe('text'), 'left'); modellText(c, 'Ringband', sx - rh * 1.16 - R * .2 - 6, yk + 4, R, L.farbe('muted'), 'right');
    bahnPfeil(c, Array.from({ length: 19 }, (_, i) => { const w = .25 + 2.64 * i / 18; return [sx + Math.cos(w) * rh * 1.5, y0 - R * .55 + Math.sin(w) * rh * .45]; }), '#ef4444', true, 3);
  }
  c.restore();
}

L.versuch({ id: 'skelett', fach: 'biologie', bereich: 'Mensch', icon: '🦴', titel: 'Skelett & Bewegung: Baukasten, Gelenke, Muskeln', jg: '5–7', stichworte: 'Mensch Knochen Gelenke Muskeln Beuger Strecker Bizeps Trizeps',
  kurz: 'Skelett aus den Knochen einer echten Fachzeichnung zusammenbauen, Knochen benennen, Gelenktypen im Modell bewegen, Aufbau eines echten Gelenks und das Zusammenspiel von Beuger und Strecker am Arm.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Human_skeleton_front_de.svg', 'Skelett (deutsch beschriftet)'], ['Human_skull_side_simplified_(bones).svg', 'Schädelknochen (englisch)'], ['Menschlicher_Schädel_Knochen_seitlich.svg.png', 'Schädelknochen (deutsch)'], ['Scheme_human_hand_bones-de.svg.png', 'Handskelett'], ['202110_Dorsal_view_of_bones_of_right_foot.svg.png', 'Fußskelett von oben'], ['202111_Medial_view_of_bones_of_right_foot.svg.png', 'Fußgewölbe'], ['202109_frontal_section_through_hip_joint.svg.png', 'Hüftgelenk (Kugelgelenk)'], ['907_Synovial_Joints.jpg', 'Gelenkaufbau (englisch)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let modus = 'baukasten', EB = null, off = {}, zieh = null, gewaehlt = null, gelenk = 'kugel', winkel = 0, auto = true, zeit = 0, platziert = new Set(), gelenkeGesehen = new Set(['kugel']), armGesehen = false, bauAnsicht = 'echt', hilfe = true,
      zeigeTeile = new Set(ECHTE_GRUPPEN.concat(['Knochenhaut', 'Bänder'])), karten = [], kZieh = null, zuOrdnung = [], zugeordnet = 0, benannt = new Set();
    const teil = id => TEILE.find(t => t.id === id);
    L.ladeSkript('grafiken/skelett-vorn.js').then(() => Promise.all([L.svgEbenen(L.SKELETT_VORN, 3), L.svgEbenen(elfenbeinSVG(L.SKELETT_VORN), 3)])).then(([e, e2]) => {
      e.forEach((q, i) => { q.elf = e2[i] && e2[i].bild; }); /* elfenbeinfarbene Fassung jeder Ebene */
      EB = e; TEILE.forEach(t => { const eig = e.filter(q => q.teil === t.id); t.ebenen = eig; t.box = [Math.min(...eig.map(q => q.x)), Math.min(...eig.map(q => q.y)), Math.max(...eig.map(q => q.x + q.w)), Math.max(...eig.map(q => q.y + q.h))]; });
      if (modus === 'baukasten' && !platziert.size) mischen(); }).catch(() => L.toast('Die Skelett-Zeichnung konnte nicht geladen werden.'));
    const neuZuordnen = () => { zuOrdnung = GELENKE.map(g => g[0]).sort(() => Math.random() - .5); karten = GELENKE.map((g, i) => ({ typ: g[0], name: g[1], x: 0, y: 0, box: null, i })).sort(() => Math.random() - .5); zugeordnet = 0; };
    const zGeo = () => { const W = C.w, Hh = C.h, R = Math.min(W * .25 / 7.6, Hh * .068); return { R, ab: R * 4.15, zellen: zuOrdnung.map((typ, k) => ({ typ, x: W * (.125 + k * .25), y: Hh * .44 })), kartenY: 22 }; }; /* vier Modelle nebeneinander */
    neuZuordnen();
    // Bühne: Skelett links, rechts Ablage (Baukasten) bzw. Info/Modell
    const geo = () => { const W = C.w, Hh = C.h, s = Math.min(Hh * .93 / 842, W * .42 / 436); return { W, Hh, s, x0: modus === 'baukasten' ? W * .03 : W * .06, y0: Hh * .035 }; };
    const mitte = t => [(t.box[0] + t.box[2]) / 2, (t.box[1] + t.box[3]) / 2];
    const mischen = () => { if (!EB) return; const G = geo(); platziert = new Set(); const links = 470, rechts = (G.W - G.x0) / G.s - 10;
      const ord = [...TEILE].sort(() => Math.random() - .5); let x = links, y = 20, zeileH = 0;
      ord.forEach(t => { const w = t.box[2] - t.box[0], hh = t.box[3] - t.box[1]; if (x + w > rechts && x > links) { x = links; y += zeileH + 14; zeileH = 0; } if (y + hh > 830) { y = 20 + Math.random() * 200; x = links + Math.random() * Math.max(10, rechts - links - w); }
        off[t.id] = [x - t.box[0], y - t.box[1]]; x += w + 14; zeileH = Math.max(zeileH, hh); }); };
    // Treffer: Pixelgenau über die Deckkraft der gerasterten Ebene, sonst über das Rechteck
    const trifft = (t, x, y) => { const [dx, dy] = off[t.id] || [0, 0]; const px = x - dx, py = y - dy; if (px < t.box[0] - 3 || px > t.box[2] + 3 || py < t.box[1] - 3 || py > t.box[3] + 3) return false;
      for (const e of t.ebenen) { if (px < e.x || px > e.x + e.w || py < e.y || py > e.y + e.h) continue; if (!e.maske) { try { const k = e.bild.getContext('2d'); e.maske = k.getImageData(0, 0, e.bild.width, e.bild.height).data; } catch (f) { e.maske = 'keine'; } }
        if (e.maske === 'keine') return true; const sk = e.bild.width / e.w; for (const [ox, oy] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) { const ix = Math.round((px + ox - e.x) * sk), iy = Math.round((py + oy - e.y) * sk); if (ix >= 0 && iy >= 0 && ix < e.bild.width && iy < e.bild.height && e.maske[(iy * e.bild.width + ix) * 4 + 3] > 40) return true; } }
      return false; };
    const teilBei = (x, y) => { if (!EB) return null; const lose = TEILE.filter(t => !platziert.has(t.id) && modus === 'baukasten'), fest = TEILE.filter(t => !lose.includes(t)); for (const t of [...lose].reverse()) if (trifft(t, x, y)) return t; for (const t of [...fest].reverse()) if (trifft(t, x, y)) return t; return null; };
    v.zeiger(C.cv, {
      down: p => { const G = geo(), x = (p.x - G.x0) / G.s, y = (p.y - G.y0) / G.s;
        if (modus === 'zuordnen') { const kb = Math.min(90, C.w * .11), k = karten.find(q => Math.abs(p.x - q.x) < kb && Math.abs(p.y - q.y) < 22); if (k) { kZieh = { k, dx: p.x - k.x, dy: p.y - k.y }; k.box = null; } return; }
        if (modus === 'benennen' && alleNamen) { const q = namenTreffer.find(q => p.x >= q.x0 && p.x <= q.x1 && p.y >= q.y0 && p.y <= q.y1); if (q) { gewaehlt = gewaehlt && gewaehlt.name === q.t.name ? null : q.t; if (gewaehlt) benannt.add(q.t.name); v.aktualisiere(); return; } }
        if (modus === 'baukasten' || modus === 'benennen') { const t = teilBei(x, y); if (!t) { gewaehlt = null; return; } gewaehlt = t; if (modus === 'benennen') benannt.add(t.name);
          if (modus === 'baukasten' && !platziert.has(t.id)) zieh = { t, x, y, o: [...off[t.id]] }; v.aktualisiere(); return; }
        if (modus === 'muskeln' || (modus === 'gelenkbau' && bauAnsicht === 'modell') || (modus === 'gelenke' && gelenk === 'scharnier')) { auto = false; zieh = { winkel: true }; } },
      move: p => { const G = geo(); if (kZieh) { kZieh.k.x = p.x - kZieh.dx; kZieh.k.y = p.y - kZieh.dy; return; }
        if (zieh && zieh.t) { const x = (p.x - G.x0) / G.s, y = (p.y - G.y0) / G.s; off[zieh.t.id] = [zieh.o[0] + x - zieh.x, zieh.o[1] + y - zieh.y]; }
        if (zieh && zieh.winkel) winkel = L.clamp(1 - (p.y - G.Hh * .2) / (G.Hh * .6), 0, 1); },
      up: () => { if (kZieh) { const Z = zGeo(), zi = Z.zellen.findIndex(q => Math.abs(kZieh.k.x - q.x) < 110 && Math.abs(kZieh.k.y - (q.y + Z.ab)) < 44); if (zi >= 0) { karten.forEach(q => { if (q.box === zi) q.box = null; }); kZieh.k.box = zi; } kZieh = null; zugeordnet = karten.filter(q => q.box != null && Z.zellen[q.box].typ === q.typ).length; if (zugeordnet === 4) L.toast('🎉 Alle Gelenktypen richtig zugeordnet!'); v.aktualisiere(); return; }
        if (zieh && zieh.t) { const o = off[zieh.t.id], t = zieh.t;
          // Linke und rechte Knochen sind gleich: passt das Teil auf die Gegenseite, dort einsetzen
          const partner = /R$/.test(t.id) ? teil(t.id.replace(/R$/, 'L')) : /L$/.test(t.id) ? teil(t.id.replace(/L$/, 'R')) : null;
          if (Math.hypot(o[0], o[1]) < 26) { off[t.id] = [0, 0]; platziert.add(t.id); L.toast('✔ ' + t.name); }
          else if (partner && !platziert.has(partner.id)) { const [mx, my] = mitte(t), [px, py] = mitte(partner); if (Math.hypot(mx + o[0] - px, my + o[1] - py) < 22) L.toast('Fast: Das ist der Knochen der anderen Körperseite (Spiegelbild).'); }
          if (platziert.size === TEILE.length) L.toast('🎉 Das Skelett ist vollständig!', 4000); }
        zieh = null; v.aktualisiere(); } });
    /* Ebene malen: elfenbein (Normalfall), 'gelb' (loses Baukasten-Teil) oder in einer Namensfarbe getönt */
    const getoent = (e, farbe) => { e._t = e._t || {}; if (e._t[farbe]) return e._t[farbe]; const q = e.elf || e.bild; if (!q) return null; const cv = document.createElement('canvas'); cv.width = q.width; cv.height = q.height; const k = cv.getContext('2d');
      k.drawImage(q, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = .55; k.fillStyle = farbe; k.fillRect(0, 0, cv.width, cv.height); return (e._t[farbe] = cv); };
    const malEbene = (e, dx = 0, dy = 0, art) => { const b = art === 'gelb' ? e.bild : art ? getoent(e, art) : (e.elf || e.bild); if (b) c.drawImage(b, e.x + dx, e.y + dy, e.w, e.h); };
    const NAMEN = [...new Set(TEILE.map(t => t.name))];
    let alleNamen = true, namenTreffer = [], anker = null;
    const naechsterPunkt = (t, [zx, zy]) => { let best = null, bd = 1e9; for (const e of t.ebenen) { if (!e.bild) continue; if (!e.maske) { try { e.maske = e.bild.getContext('2d').getImageData(0, 0, e.bild.width, e.bild.height).data; } catch (f) { e.maske = 'keine'; } } if (e.maske === 'keine') continue;
        const sk = e.bild.width / e.w; for (let dy = -34; dy <= 34; dy += 1.5) for (let dx = -34; dx <= 34; dx += 1.5) { const px = zx + dx, py = zy + dy, ix = Math.round((px - e.x) * sk), iy = Math.round((py - e.y) * sk);
          if (ix < 0 || iy < 0 || ix >= e.bild.width || iy >= e.bild.height || e.maske[(iy * e.bild.width + ix) * 4 + 3] < 140) continue; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = [px, py]; } } }
      return best || [zx, zy]; };
    const malNamen = G => { /* Beschriftung aller Knochennamen rechts neben dem Skelett; Antippen eines Namens hebt den Knochen hervor */
      if (!anker) anker = Object.entries(NAMEN_ZIEL).map(([id, z]) => { const t = teil(id); return { t, p: naechsterPunkt(t, z) }; });
      const sx = G.x0 + 436 * G.s + 36, liste = anker.map(a => ({ ...a, x: G.x0 + a.p[0] * G.s, y: G.y0 + a.p[1] * G.s })).sort((a, b) => a.y - b.y), abst = 31;
      liste.forEach((q, i) => { q.ly = Math.max(q.y, i ? liste[i - 1].ly + abst : 24); }); for (let i = liste.length - 1; i >= 0; i--) liste[i].ly = Math.min(liste[i].ly, i < liste.length - 1 ? liste[i + 1].ly - abst : G.Hh - 84);
      namenTreffer = [];
      liste.forEach(q => { const f = NAMEN_FARBE[q.t.name] || '#f59e0b', an = gewaehlt && gewaehlt.name === q.t.name; // Schild mit Leitlinie in der Knochenfarbe; angetippt = gefülltes Schild
        const b = M.beschriftung(c, q.t.name, q.x, q.y, sx - 6, q.ly - 5, { farbe: f, aktiv: an, al: 'left', k: 16 / 14, klemmen: false });
        namenTreffer.push({ t: q.t, x0: b.x, y0: b.y - 2, x1: b.x + b.w, y1: b.y + b.h + 2 }); }); };
    const malSkelett = (G, opt = {}) => { if (!EB) { c.fillStyle = L.farbe('muted'); c.font = '16px Segoe UI'; c.fillText('Skelett-Zeichnung wird geladen …', G.x0 + 20, G.y0 + 40); return; }
      c.save(); c.translate(G.x0, G.y0); c.scale(G.s, G.s); c.imageSmoothingQuality = 'high';
      if (modus === 'baukasten' && hilfe) { c.save(); c.globalAlpha = .16; EB.forEach(e => malEbene(e)); c.restore(); } /* kein Canvas-Filter (wäre sehr langsam); die Elfenbein-Fassung ist ohnehin fast grau */ // Bauhilfe: Schatten des ganzen Skeletts
      const lose = modus === 'baukasten' ? TEILE.filter(t => !platziert.has(t.id)) : [];
      const toenung = e => { if (modus !== 'benennen') return undefined; const n = (teil(e.teil) || {}).name; return gewaehlt && gewaehlt.name === n ? NAMEN_FARBE[n] : undefined; }; /* Normalfall elfenbein, nur der gewählte Knochen in seiner Namensfarbe */
      EB.forEach(e => { if (lose.some(t => t.id === e.teil)) return; malEbene(e, 0, 0, toenung(e)); }); /* ohne Schatten je Ebene: der wäre am Board zu langsam */
      // ausgewählten Knochen hervorheben: farbiger Schein + Färbung
      if (gewaehlt && !lose.includes(gewaehlt)) { const f = NAMEN_FARBE[gewaehlt.name] || '#f59e0b'; c.save(); c.shadowColor = f; c.shadowBlur = 18 * G.s; EB.filter(e => (teil(e.teil) || {}).name === gewaehlt.name).forEach(e => malEbene(e, 0, 0, f)); c.restore(); }
      lose.forEach(t => { c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10 * G.s; c.shadowOffsetY = 4 * G.s; const [dx, dy] = off[t.id] || [0, 0]; t.ebenen.forEach(e => malEbene(e, dx, dy, 'gelb')); c.restore();
        if (gewaehlt === t) { c.strokeStyle = '#f59e0b'; c.lineWidth = 2 / G.s; c.setLineDash([5 / G.s, 4 / G.s]); c.strokeRect(t.box[0] + dx - 3, t.box[1] + dy - 3, t.box[2] - t.box[0] + 6, t.box[3] - t.box[1] + 6); c.setLineDash([]); } });
      if (opt.marken) opt.marken();
      c.restore();
      L.quelle(c, SKELETT_DATEI, G.x0, G.y0 + 842 * G.s + 10, Math.max(260, 436 * G.s * 1.6)); };
    // ---------- Beuger und Strecker: eigener Arm in Seitenansicht (Blick von rechts, vorn = rechts) ----------
    // Arm-Einheiten: Oberarm ≈ 100, Ursprung = Mitte des Oberarmkopfs. Unterarm-Koordinaten: Ursprung = Mitte der Oberarmrolle (Ellenbogen), y entlang des Unterarms.
    const ARM_E = [1, 100];
    const pfad = (P, zu = true) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = P.length; c.beginPath(); c.moveTo(...m(P[n - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...m(p, P[(i + 1) % n]))); if (zu) c.closePath(); };
    const knochenF = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fffdf6'); g.addColorStop(.45, '#efe5cd'); g.addColorStop(1, '#c4ae84'); return g; };
    const stab = (p, q, d) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]); c.save(); c.translate(p[0], p[1]); c.rotate(a);
      c.beginPath(); c.moveTo(0, -d * .6); c.quadraticCurveTo(l * .5, -d * .34, l, -d * .52); c.arc(l, 0, d * .55, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(l * .5, d * .34, 0, d * .6); c.arc(0, 0, d * .62, Math.PI / 2, Math.PI * 1.5); c.closePath();
      c.fillStyle = knochenF(0, -d, 0, d); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .3; c.stroke(); c.restore(); };
    let huelle = null;
    const malArm = (W, Hh) => { armGesehen = true;
      const u = Math.min(Hh * .82 / 300, W * .4 / 170), S = [W * .36, 16 + 54 * u], b = .12 + winkel * 2.2, cb = Math.cos(-b), sb = Math.sin(-b);
      const fw = p => [ARM_E[0] + p[0] * cb - p[1] * sb, ARM_E[1] + p[0] * sb + p[1] * cb], welt = p => [S[0] + p[0] * u, S[1] + p[1] * u];
      const akt = auto ? L.clamp(.5 + Math.sin(zeit * 1.2) * 2.4, 0, 1) : L.clamp(.5 + (winkel - .5) * 8, 0, 1), beugt = akt > .5; /* akt: wie stark der Bizeps arbeitet (0 … 1), der Trizeps arbeitet entgegengesetzt; weicher Übergang beim Richtungswechsel */
      // Haut (durchscheinend): einmal deckend in eine Hilfsfläche, dann mit wenig Deckkraft – so gibt es an den Gelenken keine dunklen Überlappungen
      if (!huelle || huelle.width !== C.cv.width || huelle.height !== C.cv.height) { huelle = document.createElement('canvas'); huelle.width = C.cv.width; huelle.height = C.cv.height; }
      const hk = huelle.getContext('2d'); hk.setTransform(1, 0, 0, 1, 0, 0); hk.clearRect(0, 0, huelle.width, huelle.height); hk.setTransform(c.getTransform()); hk.translate(S[0], S[1]); hk.scale(u, u);
      hk.lineCap = 'round'; hk.lineJoin = 'round'; hk.strokeStyle = hk.fillStyle = '#f0b48a';
      hk.beginPath(); hk.ellipse(-6, -4, 30, 26, 0, 0, 7); hk.fill(); hk.lineWidth = 40; hk.beginPath(); hk.moveTo(-4, 4); hk.lineTo(0, 96); hk.stroke();
      const hw = fw([4, 80]), hh = fw([9, 138]); hk.lineWidth = 31; hk.beginPath(); hk.moveTo(...ARM_E); hk.lineTo(...hw); hk.stroke(); hk.lineWidth = 22; hk.beginPath(); hk.moveTo(...hw); hk.lineTo(...hh); hk.stroke();
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .2; c.drawImage(huelle, 0, 0); c.restore();
      c.save(); c.translate(S[0], S[1]); c.scale(u, u); c.lineJoin = 'round';
      // Schulterblatt (seitlich gesehen) mit Gräte, Schulterhöhe und Rabenschnabelfortsatz; Schlüsselbein
      c.save(); c.globalAlpha = .92; pfad([[-6, -9], [-14, -22], [-30, -28], [-43, -30], [-46, -12], [-43, 14], [-36, 38], [-31, 50], [-26, 40], [-17, 22], [-10, 9]]); c.fillStyle = knochenF(-46, -30, -6, 50); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .45; c.stroke(); c.restore();
      c.strokeStyle = 'rgba(143,127,96,.75)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-44, -16); c.quadraticCurveTo(-24, -20, -6, -20); c.stroke();
      pfad([[-10, -21], [2, -24], [12, -20], [10, -15], [-2, -15]]); c.fillStyle = knochenF(-10, -24, 12, -15); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .4; c.stroke(); /* Schulterhöhe */
      stab([10, -21], [34, -15], 5.5); /* Schlüsselbein (nach vorn zum Brustbein) */
      pfad([[-5, -10], [5, -12], [11, -8], [9, -5], [0, -6]]); c.fillStyle = knochenF(-5, -12, 11, -5); c.fill(); c.strokeStyle = KN_R; c.stroke(); /* Rabenschnabelfortsatz */
      // Oberarmknochen zuerst: Elle und Speiche liegen darüber – so bleiben Ellenbogenhöcker und Speichenkopf sichtbar, die Rolle liegt in der Mulde der Elle
      pfad([[-2, -12.8], [6, -10.4], [10.4, -4], [9, 4], [6, 14], [6.4, 30], [5, 50], [4.8, 70], [6, 84], [8.6, 93], [8.8, 101], [4.6, 106.8], [-2, 107.8], [-7, 104.4], [-9.2, 96], [-7.6, 86], [-5.6, 68], [-5, 45], [-5.6, 25], [-8, 14], [-12.6, 6], [-14, -2], [-10.4, -10]]);
      c.fillStyle = knochenF(-14, 0, 10, 0); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .45; c.stroke();
      c.strokeStyle = 'rgba(165,200,240,.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(-2, -1, 11, 3.3, 5.3); c.stroke(); c.beginPath(); c.arc(...ARM_E, 7.6, .1, 2.6); c.stroke(); /* Knorpel: Kopf und Rolle */
      c.strokeStyle = 'rgba(143,127,96,.5)'; c.lineWidth = .5; c.beginPath(); c.arc(...ARM_E, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(4, 12); c.quadraticCurveTo(-4, 8, -11, 10); c.stroke(); /* Rolle, Hals */
      // Unterarm (dreht im Ellenbogen): Elle mit Ellenbogenhöcker, Speiche, Hand
      c.save(); c.translate(...ARM_E); c.rotate(-b);
      c.beginPath(); c.moveTo(-4.1, -7.1); c.arc(0, 0, 8.4, -2.094, -5.76, true); [[5.2, 10], [3.8, 20], [2.8, 45], [2, 70], [1.4, 80], [-.5, 85.5], [-4.2, 85], [-5.2, 80], [-4.8, 60], [-5.2, 35], [-6.8, 16], [-9.8, 4], [-12, -4], [-12.3, -9.5], [-10.2, -12.9], [-6.8, -13.1], [-4.8, -10.2]].forEach(p => c.lineTo(...p)); c.closePath();
      c.fillStyle = knochenF(-12, 0, 6, 0); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .45; c.stroke();
      c.strokeStyle = 'rgba(165,200,240,.9)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 8.9, -2.0, -5.85, true); c.stroke(); /* Knorpel in der Gelenkmulde */
      pfad([[3, 8], [7, 7.2], [11.2, 8], [11, 12], [10, 14.6], [12.6, 18], [12.2, 22.4], [11.2, 26], [11.4, 45], [12.6, 64], [14.4, 77], [15.4, 84], [14.6, 88.6], [9, 89.4], [3.6, 88.4], [2.8, 82], [3.4, 64], [4.4, 45], [5, 28], [5.6, 18], [4.6, 13], [3.2, 11]]); c.fillStyle = knochenF(3, 0, 15, 0); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .45; c.stroke(); /* Speiche */
      [[1, 89], [5, 88.4], [9, 89.6], [12.6, 90.6], [3, 93.4], [7, 93.6], [11, 94.2]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 2.3, 1.9, 0, 0, 7); c.fillStyle = knochenF(x - 2, y - 2, x + 2, y + 2); c.fill(); c.strokeStyle = KN_R; c.lineWidth = .3; c.stroke(); }); /* Handwurzel */
      for (let k = 3; k >= 0; k--) { const p0 = [1.8 + k * 2.7, 96.5], p1 = [2.6 + k * 3.1, 122]; stab(p0, p1, 2.8); let p = p1, w = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); [12.5, 8, 5.5].forEach((l, j) => { w -= .16; const q = [p[0] + Math.cos(w) * l, p[1] + Math.sin(w) * l]; stab(p, q, 2.4 - j * .35); p = q; }); } /* Mittelhand, Finger */
      stab([13, 93], [18.8, 106.5], 3); stab([18.8, 106.5], [21.6, 116.5], 2.5); stab([21.6, 116.5], [22.8, 123.5], 2); /* Daumen */
      c.restore();
      // Muskeln mit Sehnen: Bizeps vorn (Ursprung Schulterblatt, Ansatz an der Speiche), Trizeps hinten (Ursprung Schulterblatt, Ansatz am Ellenbogenhöcker)
      const sehne = P => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(100,116,139,.8)'; c.lineWidth = 2.3; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.strokeStyle = '#f8fafc'; c.lineWidth = 1.5; c.stroke(); };
      const muskel = (p, z, q, ka, seite, ruhL) => { /* Bauch von p bis 80 % der Strecke p→z, Sehne weiter (über z) bis zum Ansatz q; seite +1: Bauch wölbt nach vorn.
          ka: Arbeit 0 … 1 – der Muskel, der sich zusammenzieht, wird kurz und dick; der Gegenspieler wird gedehnt, lang und schlank */
        const aktiv = ka > .5, lb = Math.hypot(z[0] - p[0], z[1] - p[1]), l = lb + (z === q ? 0 : Math.hypot(q[0] - z[0], q[1] - z[1])), w = Math.atan2(z[1] - p[1], z[0] - p[0]), dick = 7.2 * Math.pow(ruhL / l, .45) * (.5 + .78 * ka), e = lb * .8, o = -seite;
        c.save(); c.globalAlpha = .93; c.translate(...p); c.rotate(w);
        const g = c.createLinearGradient(0, o * dick * 1.6, 0, -o * dick * .4); g.addColorStop(0, aktiv ? '#7f1d1d' : '#a14a4a'); g.addColorStop(.5, aktiv ? '#dc2626' : '#e08a84'); g.addColorStop(1, aktiv ? '#b91c1c' : '#c47a72');
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(e * .2, o * dick * 1.75, e * .72, o * dick * 1.75, e, 0); c.bezierCurveTo(e * .7, -o * dick * .3, e * .3, -o * dick * .3, 0, 0); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(69,10,10,.55)'; c.lineWidth = .5; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .4; for (let k = 1; k <= 5; k++) { const f = k / 6, yy = o * dick * (1.7 * f - .3 * (1 - f)); c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(e * .25, yy, e * .7, yy, e - 2, 0); c.stroke(); } /* Muskelfasern */
        const mitte = [e * .5, o * dick * 1.15], sw = Math.cos(w), sn = Math.sin(w); c.restore();
        sehne(z === q ? [[p[0] + e * sw, p[1] + e * sn], q] : [[p[0] + e * sw, p[1] + e * sn], z, q]);
        return { mid: welt([p[0] + mitte[0] * sw - mitte[1] * sn, p[1] + mitte[0] * sn + mitte[1] * sw]), sehne: welt([(p[0] + e * sw + (z === q ? q : z)[0]) / 2, (p[1] + e * sn + (z === q ? q : z)[1]) / 2]) }; };
      const J = [10.5, 11], insB = fw([11.8, 19.5]), urT = [-10, 8], insT = fw([-8.5, -11.5]), umT = insT[1] > 96 ? [-9.8, 97] : insT;
      sehne([[-1, -11], [6, -11.5], [10, -4], [J[0] - .5, J[1]]]); sehne([[9, -6.5], [J[0] + .3, J[1]]]); /* zwei Ursprungssehnen des Bizeps */
      const tri = muskel(urT, umT, insT, 1 - akt, -1, 85), biz = muskel(J, insB, insB, akt, 1, 100);
      c.restore();
      // Beschriftung: links Schulterblatt, Oberarmknochen, Trizeps, Ellenbogengelenk – rechts Bizeps und Sehne – Elle und Speiche am Unterarm
      const zeile = (pt, x, y, txt, unter, farbe, rechts) => { c.strokeStyle = farbe; c.lineWidth = 1.8; c.beginPath(); c.moveTo(...pt); c.lineTo(x + (rechts ? -4 : 4), y - 5); c.stroke(); c.fillStyle = farbe; c.beginPath(); c.arc(pt[0], pt[1], 3.5, 0, 7); c.fill();
        c.font = '700 17px Segoe UI'; const tw = Math.max(c.measureText(txt).width, unter ? (c.font = '14px Segoe UI', c.measureText(unter).width) : 0) + 10; c.fillStyle = L.dunkel() ? 'rgba(15,23,42,.72)' : 'rgba(255,255,255,.78)'; L.rr(c, rechts ? x : x - tw, y - 17, tw, unter ? 42 : 23, 6); c.fill(); /* Hintergrund: lesbar auch über Knochen */
        c.textAlign = rechts ? 'left' : 'right'; c.font = '700 17px Segoe UI'; c.fillStyle = L.farbe('text'); c.fillText(txt, x + (rechts ? 4 : -4), y); if (unter) { c.font = '14px Segoe UI'; c.fillStyle = farbe; c.fillText(unter, x + (rechts ? 4 : -4), y + 19); } };
      const verteile = (liste, abst) => { liste.sort((a, b) => a.y - b.y); liste.forEach((q, i) => { q.ly = Math.max(q.y, i ? liste[i - 1].ly + liste[i - 1].h : 28); }); for (let i = liste.length - 1; i >= 0; i--) liste[i].ly = Math.min(liste[i].ly, i < liste.length - 1 ? liste[i + 1].ly - liste[i].h : Hh - 120); return liste; };
      const xL = S[0] - 64 * u, xR = S[0] + 118 * u, an = M.hd('#dc2626', '#f87171'), ruh = M.hd('#64748b', '#94a3b8'), bn = M.hd('#8f7f60', '#cdbf9f');
      verteile([{ pt: welt([-36, 6]), t: 'Schulterblatt', f: bn }, { pt: welt([-5, 40]), t: 'Oberarmknochen', f: bn }, { pt: tri.mid, t: 'Trizeps (Strecker)', u: !beugt ? 'zieht sich zusammen' : 'erschlafft, wird gedehnt', f: !beugt ? an : ruh, h: 48 },
        { pt: welt(ARM_E), t: 'Ellenbogengelenk', u: 'Scharniergelenk', f: bn, h: 48 }, { pt: welt(fw([-10.4, -8.5])), t: 'Ellenbogenhöcker', u: 'Ansatz der Trizepssehne', f: bn, h: 48 }].map(q => ({ ...q, y: q.pt[1], h: q.h || 30 })), 30).forEach(q => zeile(q.pt, xL, q.ly, q.t, q.u, q.f, false));
      verteile([{ pt: biz.mid, t: 'Bizeps (Beuger)', u: beugt ? 'zieht sich zusammen' : 'erschlafft, wird gedehnt', f: beugt ? an : ruh, h: 50 }, { pt: biz.sehne, t: 'Sehne', u: 'setzt an der Speiche an', f: ruh, h: 48 }].map(q => ({ ...q, y: q.pt[1] })), 48).forEach(q => zeile(q.pt, xR, q.ly, q.t, q.u, q.f, true));
      const nb = [-cb, -sb], ell = welt(fw([-3, 42])), spe = welt(fw([10, 66])), off = 30 * u, re = nb[0] > -.5; /* Elle und Speiche: Beschriftung auf der Außenseite des Unterarms */
      zeile(ell, ell[0] + nb[0] * off, ell[1] + nb[1] * off + 6, 'Elle', '', bn, re); zeile(spe, spe[0] + nb[0] * (off + 14 * u), spe[1] + nb[1] * (off + 14 * u) + 6, 'Speiche', '', bn, re);
      const bw = Math.min(560, W - 32), bx = W - bw - 16; M.karte(c, bx, Hh - 96, bw, 78, { streifen: false }); c.fillStyle = M.farbe('text'); c.font = M.font(15); c.textAlign = 'left';
      c.fillText(beugt ? 'Beugen: Der Bizeps zieht sich zusammen und zieht die Speiche hoch.' : 'Strecken: Der Trizeps zieht am Ellenbogenhöcker, der Bizeps wird gedehnt.', bx + 14, Hh - 66); c.fillText('Muskeln können nur ziehen – darum arbeiten sie als Gegenspieler.', bx + 14, Hh - 42); };
    // ---------- echter Gelenkschnitt mit Beschriftungsebene ----------
    const malEchtesGelenk = (W, Hh) => { const by = Hh * .04, bh = Hh * .86, bw = W - 20, bx = 10, r = L.malBild(c, ELLE_DATEI, bx, by, bw, bh); if (!r) return;
      // Schaubild hat links/rechts viel Leerraum: Beschriftungsspalten dicht an die Zeichnung (Bildinhalt reicht etwa von 30 % bis 75 % der Breite)
      const links = r.x + r.w * .29 - 24, rechts = r.x + r.w * .76 + 24; const zeilen = { '-1': [], '1': [] };
      ELLE_TEILE.forEach(([n, px, py, s, f]) => { if (!zeigeTeile.has(ELLE_GRUPPE[n])) return; zeilen[s].push([n, px, py, f]); });
      [-1, 1].forEach(s => { const liste = zeilen[s].map(([n, px, py, f]) => { const [x, y] = L.bildPunkt(r, px, py); return { n, x, y, f, zy: y }; }).sort((a, b) => a.y - b.y);
        const abst = 34, oben = by + 20, unten = by + bh - 10; liste.forEach((q, i) => { q.zy = Math.max(q.y, i ? liste[i - 1].zy + abst : oben); }); // nach unten aufräumen …
        for (let i = liste.length - 1; i >= 0; i--) liste[i].zy = Math.min(liste[i].zy, i < liste.length - 1 ? liste[i + 1].zy - abst : unten); // … und wieder in die Bühne holen
        liste.forEach(({ n: name, x, y, f, zy }) => { c.font = M.font(16, 600); const tb = c.measureText(name).width, ex = s < 0 ? Math.max(links, tb + 20) : Math.min(rechts, W - tb - 20);
          M.beschriftung(c, name, x, y, s < 0 ? ex - 4 : ex + 4, zy - 4, { farbe: f, al: s < 0 ? 'right' : 'left', k: 16 / 14 }); }); }); // Schild mit Rand in der Gewebefarbe
      c.textAlign = 'left'; c.fillStyle = L.farbe('muted'); c.font = M.font(14); c.fillText('Ellenbogengelenk im Längsschnitt (Arm leicht gebeugt; Beugeseite links)', 20, Hh - 30);
      L.quelle(c, ELLE_DATEI, r.x + r.w / 2, r.y + r.h + 4, r.w, 'center'); };
    const malModellGelenk = (W, Hh) => { /* Längsschnitt durch ein Gelenk (Modell): oben Gelenkkopf (fest), unten Gelenkpfanne, die um den Kopfmittelpunkt schwenkt */
      const R = Math.min(W * .085, Hh * .105), mx = W * .44, my = Hh * .47, a = winkel * .95, rk = R, kn = R * .14, sp = R * .07, rp = rk + sp + kn, rb = rk - kn;
      const dreh = (p, w = a) => [p[0] * Math.cos(w) - p[1] * Math.sin(w), p[0] * Math.sin(w) + p[1] * Math.cos(w)], P = p => [mx + p[0], my + p[1]];
      const oben = () => { c.beginPath(); c.moveTo(-.58 * R, -3.6 * R); c.lineTo(-.58 * R, -2.1 * R); c.quadraticCurveTo(-.6 * R, -1.15 * R, -.877 * rb, -.479 * rb); c.arc(0, 0, rb, Math.PI + .5, -.5, true); c.quadraticCurveTo(.6 * R, -1.15 * R, .58 * R, -2.1 * R); c.lineTo(.58 * R, -3.6 * R); c.closePath(); };
      const unten = () => { const rr = rk + sp + kn; c.beginPath(); c.moveTo(-.853 * rr, .523 * rr); c.arc(0, 0, rr, Math.PI - .55, .55, true); c.quadraticCurveTo(1.12 * R, .9 * R, .62 * R, 1.9 * R); c.lineTo(.6 * R, 3.6 * R); c.lineTo(-.6 * R, 3.6 * R); c.lineTo(-.62 * R, 1.9 * R); c.quadraticCurveTo(-1.12 * R, .9 * R, -.853 * rr, .523 * rr); c.closePath(); };
      const innen = (form, y0, y1, poren) => { /* Knochen im Schnitt: Spongiosa mit rötlichem Mark, Markhöhle im Schaft, feste Rinde */
        form(); c.save(); c.clip(); const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, '#e7d6b2'); g.addColorStop(.5, '#f3e7cc'); g.addColorStop(1, '#dcc9a2'); c.fillStyle = g; c.fillRect(-2 * R, -4 * R, 4 * R, 8 * R);
        c.fillStyle = 'rgba(190,90,80,.28)'; poren.forEach(([x, y, r]) => { c.beginPath(); c.ellipse(x * R, y * R, r * R, r * R * .7, x * 3, 0, 7); c.fill(); });
        const mg = c.createLinearGradient(-.3 * R, 0, .3 * R, 0); mg.addColorStop(0, '#b4554b'); mg.addColorStop(.5, '#d98673'); mg.addColorStop(1, '#b4554b'); c.fillStyle = mg; L.rr(c, -.3 * R, Math.min(y0, y1) * R, .6 * R, Math.abs(y1 - y0) * R, .25 * R); c.fill(); c.restore();
        form(); c.strokeStyle = '#efe6d0'; c.lineWidth = R * .12; c.stroke(); c.strokeStyle = KN_R; c.lineWidth = 1.4; c.stroke(); };
      const PO = []; for (let i = 0; i < 46; i++) { const w = i * 2.39996, r = .15 + .72 * Math.sqrt((i + .5) / 46); PO.push([Math.cos(w) * r * .95, Math.sin(w) * r * .95, .045 + (i % 3) * .015]); }
      c.save(); c.translate(mx, my);
      // Gelenkkapsel (Hohlraum mit Gelenkschmiere): setzt oben und unten am Knochen an, jenseits des Knorpels
      const Uo = [[-.62 * R, -1.25 * R], [.62 * R, -1.25 * R]], Uu = [dreh([-.86 * R, 1.36 * R]), dreh([.86 * R, 1.36 * R])];
      const ktl = (p, q, s, r) => { const w = s < 0 ? Math.PI + a * .5 : a * .5, m = [Math.cos(w) * r, Math.sin(w) * r]; return [2 * m[0] - (p[0] + q[0]) / 2, 2 * m[1] - (p[1] + q[1]) / 2]; }; /* Kontrollpunkt so, dass die Kurve außen um den Gelenkkopf läuft */
      const kL = ktl(Uo[0], Uu[0], -1, 1.5 * R + a * .15 * R), kR = ktl(Uo[1], Uu[1], 1, 1.42 * R);
      c.beginPath(); c.moveTo(...Uo[0]); c.quadraticCurveTo(...kL, ...Uu[0]); c.lineTo(...Uu[1]); c.quadraticCurveTo(...kR, ...Uo[1]); c.closePath(); c.fillStyle = 'rgba(253,224,130,.75)'; c.fill();
      // Knochen
      innen(oben, -3.6, -1.7, PO.map(([x, y, r]) => [x * .9, y * .9 - .05, r]));
      c.strokeStyle = 'rgba(150,190,235,1)'; c.lineWidth = kn; c.beginPath(); c.arc(0, 0, rk - kn / 2, Math.PI + .38, -.38, true); c.stroke(); /* Knorpel auf dem Kopf */
      c.save(); c.rotate(a); innen(unten, 1.9, 3.6, PO.map(([x, y, r]) => [x * .8, 1.45 + y * .45, r]).filter(p => Math.hypot(p[0], p[1]) > 1.25));
      c.strokeStyle = 'rgba(150,190,235,1)'; c.lineWidth = kn; c.beginPath(); c.arc(0, 0, rk + sp + kn / 2, Math.PI - .62, .62, true); c.stroke(); c.restore(); /* Knorpel in der Pfanne */
      // Kapselwand, Bänder, Knochenhaut
      { c.lineCap = 'round'; [['rgba(190,70,110,.9)', R * .11], ['#f4b6c8', R * .055]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(...Uo[0]); c.quadraticCurveTo(...kL, ...Uu[0]); c.moveTo(...Uo[1]); c.quadraticCurveTo(...kR, ...Uu[1]); c.stroke(); }); }
      const bo = [[-.62 * R, -1.9 * R], [.62 * R, -1.9 * R]], bu = [dreh([-.7 * R, 1.95 * R]), dreh([.7 * R, 1.95 * R])], bL = ktl(bo[0], bu[0], -1, 1.85 * R + a * .2 * R), bR = ktl(bo[1], bu[1], 1, 1.78 * R);
      [['#9a8f7a', R * .2], ['#f4f0e6', R * .14]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(...bo[0]); c.quadraticCurveTo(...bL, ...bu[0]); c.moveTo(...bo[1]); c.quadraticCurveTo(...bR, ...bu[1]); c.stroke(); });
      c.strokeStyle = 'rgba(154,143,122,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(...bo[0]); c.quadraticCurveTo(...bL, ...bu[0]); c.moveTo(...bo[1]); c.quadraticCurveTo(...bR, ...bu[1]); c.stroke(); /* Faserrichtung */
      if (zeigeTeile.has('Knochenhaut')) { c.strokeStyle = '#be3455'; c.lineWidth = 2.4; [-1, 1].forEach(q => { c.beginPath(); c.moveTo(q * .66 * R, -3.6 * R); c.lineTo(q * .66 * R, -2.1 * R); c.quadraticCurveTo(q * .69 * R, -1.6 * R, q * .7 * R, -1.3 * R); c.stroke(); }); c.save(); c.rotate(a); [-1, 1].forEach(q => { c.beginPath(); c.moveTo(q * .74 * R, 1.55 * R); c.quadraticCurveTo(q * .7 * R, 1.95 * R, q * .68 * R, 2.2 * R); c.lineTo(q * .68 * R, 3.6 * R); c.stroke(); }); c.restore(); }
      c.restore();
      // Beschriftung: links und rechts in Spalten, Leitlinien auf das richtige Teil (bewegte Teile werden mitgedreht)
      const q2 = (p, k, q, t) => [(1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * k[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * k[1] + t * t * q[1]];
      const lab = (gr, pts, ly, links, f, t = gr) => { if (!zeigeTeile.has(gr)) return; const x = links ? mx - 2.45 * R : mx + 2.45 * R, y = my + ly * R; // Schild mit Leitlinie(n) in der Teilfarbe
        pts.forEach(p => { const s = P(p); M.beschriftung(c, t, s[0], s[1], links ? x + 2 : x - 2, y - 5, { farbe: f, al: links ? 'right' : 'left', k: 16 / 14 }); }); };
      lab('Knochen', [[0, -2.8 * R]], -2.8, false, '#b4554b', 'Knochenmark (rot)'); lab('Gelenkkopf', [[.15 * R, -.25 * R]], -1.6, false, '#8f7f60');
      lab('Gelenkknorpel', [[Math.cos(.35) * (rk - kn / 2), Math.sin(.35) * (rk - kn / 2)], dreh([Math.cos(.95) * (rk + sp + kn / 2), Math.sin(.95) * (rk + sp + kn / 2)])], -.45, false, '#2563eb');
      lab('Gelenkspalt mit Gelenkschmiere', [dreh([Math.cos(1.25) * (rk + sp / 2), Math.sin(1.25) * (rk + sp / 2)], a / 2)], .75, false, '#ca8a04');
      lab('Knochenhaut', [[-.66 * R, -3.0 * R]], -2.8, true, '#be3455'); lab('Bänder', [q2(bo[0], bL, bu[0], .38)], -1.55, true, '#78716c');
      lab('Gelenkkapsel', [q2(Uo[0], kL, Uu[0], .55)], -.35, true, '#be185d'); lab('Gelenkpfanne', [dreh([-.35 * R, 1.55 * R])], 1.9, true, '#8f7f60');
      c.textAlign = 'left'; c.fillStyle = L.farbe('muted'); c.font = M.font(14); c.fillText('Modell im Längsschnitt – auf der Bühne nach oben/unten ziehen: beugen und strecken. Im Mark entstehen Blutzellen.', 20, Hh - 20); };
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh, s } = G; c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T3 Schemafläche
      if (auto) winkel = (1 - Math.cos(zeit * 1.2)) / 2;
      if (modus === 'baukasten' && EB && platziert.size < TEILE.length) { const vx = G.x0 + 455 * s; M.karte(c, vx, 8, W - vx - 8, Hh - 16, { streifen: false }); } // Knochen-Vorrat liegt in einer Ablage (Karte)
      if (modus === 'baukasten' || modus === 'benennen') { malSkelett(G); if (modus === 'benennen' && alleNamen && EB) malNamen(G);
        M.karte(c, W - 400, Hh - 64, 384, 50, { aktiv: modus === 'baukasten' && platziert.size === TEILE.length }); c.fillStyle = M.farbe('text'); c.font = M.font(17, 700); c.textAlign = 'left'; c.fillText(modus === 'baukasten' ? `Baukasten: ${platziert.size} von ${TEILE.length} Knochen eingesetzt` : `Tippe einen Knochen an (${benannt.size} von ${NAMEN.length} Namen)`, W - 386, Hh - 33);
        if (gewaehlt && gewaehlt.box && (modus === 'benennen' || platziert.has(gewaehlt.id))) { const f = NAMEN_FARBE[gewaehlt.name] || '#f59e0b', fest = modus === 'benennen' && alleNamen, [mx, my] = mitte(gewaehlt), px = G.x0 + mx * s, py = G.y0 + my * s, bx = fest ? W - 362 : Math.max(G.x0 + 450 * s, Math.min(W - 350, px + 80)), by = fest ? Hh - 196 : L.clamp(py - 40, 80, Hh - 130);
          if (!fest) { c.strokeStyle = f; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(px + 5, py); c.lineTo(bx, by + 30); c.stroke(); }
          M.karte(c, bx, by, 346, 118, { farbe: f }); c.textAlign = 'left'; c.fillStyle = M.farbe('text'); c.font = M.font(17, 700); c.fillText(gewaehlt.name, bx + 26, by + 26); c.font = M.font(14); umbruch(gewaehlt.info, 306, c).slice(0, 4).forEach((q, i) => c.fillText(q, bx + 26, by + 50 + i * 18)); } } // Karte mit Farbstreifen des Knochens
      if (modus === 'gelenke') { malSkelett(G, { marken: () => (GELENK_ORT[gelenk] || []).forEach(([x, y]) => { c.strokeStyle = '#ef4444'; c.lineWidth = 2.4 / s; c.beginPath(); c.arc(x, y, (11 + Math.sin(zeit * 5) * 2), 0, 7); c.stroke(); c.fillStyle = 'rgba(239,68,68,.18)'; c.fill(); }) });
        const mx = W * .68, my = Hh * .46, R = Math.min(W * .1, Hh * .085), [, name, ort, bew] = GELENKE.find(g => g[0] === gelenk);
        M.karte(c, mx - R * 3.4, my - R * 3.9, R * 6.8, R * 7.4, { streifen: false });
        gelenkModell(c, gelenk, mx, my, R, zeit, winkel);
        c.fillStyle = L.farbe('text'); c.textAlign = 'center'; c.font = M.font(22, 700); c.fillText(name, mx, my - R * 4.3); c.font = M.font(15); c.fillText(`Bewegung: ${bew}`, mx, my + R * 3.95); c.fillText(`Beispiele: ${ort}`, mx, my + R * 3.95 + 22); c.textAlign = 'left'; }
      if (modus === 'zuordnen') { const Z = zGeo(), R = Z.R; c.fillStyle = L.farbe('text'); c.font = M.font(18, 700); c.textAlign = 'left'; c.fillText(`Ziehe die Namen unter das passende Gelenkmodell (${zugeordnet} von 4 richtig)`, 20, Hh - 18);
        Z.zellen.forEach((q, k) => { M.karte(c, q.x - R * 3.4, q.y - R * 3.6, R * 6.8, R * 8.4, { streifen: false }); gelenkModell(c, q.typ, q.x, q.y, R, zeit, winkel); const bk = karten.find(x => x.box === k), ok = bk && bk.typ === q.typ;
          c.fillStyle = bk ? (ok ? 'rgba(22,163,74,.25)' : 'rgba(220,38,38,.25)') : M.farbe('surface2'); c.strokeStyle = bk ? (ok ? M.farbe('gut') : M.farbe('warn')) : M.farbe('muted'); c.lineWidth = 2; L.rr(c, q.x - 100, q.y + Z.ab - 22, 200, 44, 10); c.fill(); c.stroke(); });
        karten.forEach((k, i) => { if (k.box != null && (!kZieh || kZieh.k !== k)) { const q = Z.zellen[k.box]; k.x = q.x; k.y = q.y + Z.ab; } else if (!kZieh || kZieh.k !== k) { k.x = W * (.14 + i * .24); k.y = Z.kartenY + 22; }
          const kb = Math.min(90, W * .11); c.save(); c.shadowColor = M.hd('rgba(20,30,50,.18)', 'rgba(0,0,0,.4)'); c.shadowBlur = 10; c.shadowOffsetY = 3; L.rr(c, k.x - kb, k.y - 19, kb * 2, 38, 10); c.fillStyle = M.farbe('surface2'); c.fill(); c.restore(); // Namenskarte zum Ziehen: Kachel wie Bühnenknopf
          c.save(); L.rr(c, k.x - kb, k.y - 19, kb * 2, 38, 10); c.strokeStyle = M.fach(); c.lineWidth = 2; c.stroke(); c.restore(); c.fillStyle = M.farbe('text'); c.font = M.font(kb < 80 ? 14 : 16, 700); c.textAlign = 'center'; c.fillText(k.name, k.x, k.y + 6); }); c.textAlign = 'left'; }
      if (modus === 'gelenkbau') { if (bauAnsicht === 'echt') malEchtesGelenk(W, Hh); else malModellGelenk(W, Hh); }
      if (modus === 'muskeln') malArm(W, Hh);
    });
    const kasten = n => h('label', { class: 'hint', style: 'display:flex;gap:4px;align-items:center;margin:2px 8px 2px 0' }, h('input', { type: 'checkbox', checked: true, onchange: e => { if (e.target.checked) zeigeTeile.add(n); else zeigeTeile.delete(n); } }), n);
    v.regler.append(v.titel('Was möchtest du tun?'), v.wahl([['baukasten', '🧩 Skelett-Baukasten'], ['benennen', '🏷 Knochen benennen'], ['gelenke', '🔩 Gelenktypen'], ['gelenkbau', '🔬 Aufbau eines Gelenks'], ['zuordnen', '🧩 Gelenktypen zuordnen'], ['muskeln', '💪 Beuger und Strecker']], modus, w => { if (w === 'zuordnen') neuZuordnen(); modus = w; gewaehlt = null; if (w === 'baukasten') mischen(); else off = {}; auto = true; }),
      h('div', { class: 'reihe' }, v.knopf('↺ Neu mischen', () => { if (modus === 'zuordnen') neuZuordnen(); else { modus = 'baukasten'; mischen(); } }), v.knopf('✔ Lösung', () => { if (modus === 'zuordnen') { const Z = zGeo(); karten.forEach(k => { k.box = Z.zellen.findIndex(q => q.typ === k.typ); }); zugeordnet = 4; } else { TEILE.forEach(t => { off[t.id] = [0, 0]; platziert.add(t.id); }); } }), v.knopf('👻 Bauhilfe an/aus', () => { hilfe = !hilfe; }), v.knopf('🏷 Namen an/aus', () => { alleNamen = !alleNamen; if (modus !== 'benennen') { modus = 'benennen'; gewaehlt = null; off = {}; } })),
      v.titel('Aufbau eines Gelenks'), v.wahl([['echt', '🔬 Echter Schnitt (Ellenbogen)'], ['modell', '📐 Vereinfachtes Modell']], bauAnsicht, w => { bauAnsicht = w; modus = 'gelenkbau'; }),
      h('div', { class: 'reihe' }, ...ECHTE_GRUPPEN.map(kasten), kasten('Bänder'), kasten('Knochenhaut')),
      v.titel('Gelenktyp'), v.wahl(GELENKE.map(g => [g[0], g[1]]), gelenk, w => { gelenk = w; gelenkeGesehen.add(w); if (modus !== 'gelenke') modus = 'gelenke'; }),
      v.knopf('⏯ Bewegung automatisch', () => { auto = !auto; }),
      v.text('Baukasten: Knochen an die richtige Stelle ziehen – passt er, rastet er ein. Beuger und Strecker: auf der Bühne nach oben/unten ziehen, um den Arm zu beugen. Die Skelett-Zeichnung ist gemeinfrei (Mariana Ruiz Villarreal), hier elfenbeinfarben dargestellt; Beschriftung, Arm, Gelenkmodelle und Gelenkschnitt-Modell sind eigene Zeichnungen der App.'));
    setTimeout(mischen, 0);
    v.schritte([{ text: 'Baue das <b>Skelett</b> zusammen. Beginne mit Schädel und Wirbelsäule.', pruef: () => platziert.size >= TEILE.length },
      { text: 'Schau dir die <b>Gelenktypen</b> an. Wo im Körper findest du sie?', pruef: () => gelenkeGesehen.size >= 3 },
      { text: 'Benenne am <b>echten Gelenkschnitt</b> alle Teile. Wozu dienen Knorpel und Gelenkschmiere?', pruef: () => modus === 'gelenkbau' },
      { text: 'Beuge und strecke den Arm. Welcher Muskel arbeitet jeweils?', pruef: () => armGesehen }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Gelenktyp', 'Beweglichkeit', 'Beispiel'], GELENKE.map(g => [g[1], g[3], g[2]])),
      v.merke('Aufgaben des Skeletts:', 'Stützen, Schützen (Gehirn, Herz, Lunge, Rückenmark), Bewegen (mit Muskeln und Gelenken). Der Mensch hat über 200 Knochen.'),
      v.merke('Gegenspielerprinzip:', 'Muskeln können sich nur zusammenziehen. Für jede Bewegung gibt es einen Gegenspieler – Bizeps beugt, Trizeps streckt.')]);
    v.intern = { TEILE, platziert: () => platziert, bereit: () => !!EB, setzeAlle: () => { TEILE.forEach(t => { off[t.id] = [0, 0]; platziert.add(t.id); }); }, setze: o => { ({ modus = modus, gelenk = gelenk, winkel = winkel, auto = auto, bauAnsicht = bauAnsicht, gewaehlt = gewaehlt, alleNamen = alleNamen } = o); if (o.waehle) gewaehlt = teil(o.waehle); }, teil };
  }
});
})();
