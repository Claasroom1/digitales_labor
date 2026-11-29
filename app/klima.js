// Digitales Labor – Klimadiagramm und Klimazonen (Physik/Erdkunde, Wetter & Klima):
// 1) Klimadiagramme lesen (Schulbuchform nach Walter/Lieth: Temperaturkurve rot, Niederschlagssäulen blau, 10 °C ≙ 20 mm,
//    über 100 mm Niederschlag Maßstab 1 : 10 verkürzt; arid = Säule unter der Temperaturkurve, punktiert),
// 2) Klimadiagramm selbst zeichnen (Tabelle oder Ziehen, Prüfen, Jahreswerte berechnen),
// 3) Klimazonen der Erde (vereinfachte Gliederung Sek. I: polar, subpolar, gemäßigt, subtropisch, tropisch) auf einer
//    Weltkarte in Robinson-Projektion und die Ursache: Einfallswinkel der Sonnenstrahlen (Lichtbündel auf der Erdkugel).
// Eigene Zeichnungen (Canvas 2D), Küstenlinien frei und vereinfacht nach Länge/Breite gezeichnet (nicht maßstabsgenau), keine Bilddateien.
// Klimawerte: gerundete Richtwerte der langjährigen Monatsmittel (Temperatur auf 0,1 °C, Niederschlag auf ganze mm), nur als
//   Faktenquelle benutzt und leicht geglättet: DWD Klimanormalwerte 1991–2020 (Hannover, Bremen), WMO-Klimanormalen 1991–2020
//   bzw. 1961–1990 der nationalen Wetterdienste (Rom, Kairo, Manaus, Singapur, Nairobi, Moskau, Jakutsk, Tromsø, Utqiaġvik,
//   Kapstadt), Amundsen-Scott-Südpolstation nach NOAA/Antarctic-Klimadaten (Niederschlag nur als Schnee-Wasserwert, kaum messbar).
// Sonnenstand: Erdachse 23,44° geneigt; Mittagshöhe der Sonne h = 90° − |Breite − Deklination|; Einstrahlung je m² ∝ sin h.
// Klimazonengrenzen nach gängigen Schulkarten stark vereinfacht (Grenzen als Linien über die Länge, Gebirgsklima nicht gesondert).
'use strict';
(function () {
const h = L.h, PI = Math.PI, RAD = PI / 180;
const B = 1250, HO = 770;
let DK = false;

// ---------- kleine Helfer ----------
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rgb = (f, a = 1) => `rgba(${Math.round(f[0])},${Math.round(f[1])},${Math.round(f[2])},${a})`;
const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const z1 = v => L.z(v, 1).replace('-', '−'), z0 = v => L.z(v, 0).replace('-', '−');
const TX = () => DK ? '#e8eef6' : '#182030', MU = () => DK ? '#9fb0c4' : '#5a6678';
const ROT = () => DK ? '#ff5d6c' : '#d41f35', BLAU = () => DK ? '#4f9cf0' : '#1d64c8';
const txt = (c, t, x, y, f = '14px Segoe UI', farbe = TX(), al = 'left') => { c.font = f; c.fillStyle = farbe; c.textAlign = al; c.fillText(t, x, y); c.textAlign = 'left'; };
const umbruch = (c, t, maxW) => { const z = []; let s = ''; for (const w of t.split(' ')) { const p = s ? s + ' ' + w : w; if (c.measureText(p).width > maxW && s) { z.push(s); s = w; } else s = p; } if (s) z.push(s); return z; };
const absatz = (c, t, x, y, maxW, f = '14px Segoe UI', farbe = TX(), zh = 19) => { c.font = f; c.fillStyle = farbe; c.textAlign = 'left'; const zl = umbruch(c, t, maxW); zl.forEach((s, i) => c.fillText(s, x, y + i * zh)); return y + zl.length * zh; };
const karteKasten = (c, x, y, w, hh, r = 12) => { c.save(); c.shadowColor = DK ? 'rgba(0,0,0,.5)' : 'rgba(20,30,50,.16)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  c.fillStyle = DK ? '#1a2230' : '#ffffff'; L.rr(c, x, y, w, hh, r); c.fill(); c.restore(); c.strokeStyle = DK ? 'rgba(148,163,184,.25)' : 'rgba(100,116,139,.25)'; c.lineWidth = 1; L.rr(c, x + .5, y + .5, w - 1, hh - 1, r); c.stroke(); };
const halo = (c, t, x, y, f, farbe, al = 'left') => { c.font = f; c.textAlign = al; c.lineJoin = 'round'; c.strokeStyle = DK ? 'rgba(8,14,24,.85)' : 'rgba(255,255,255,.9)'; c.lineWidth = 3.2; c.strokeText(t, x, y); c.fillStyle = farbe; c.fillText(t, x, y); c.textAlign = 'left'; };

// ---------- Klimastationen (gerundete langjährige Monatsmittel, Quellen siehe Kopf) ----------
const MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONL = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const ST = {
  hannover: { name: 'Hannover', land: 'Deutschland', hoehe: 55, lat: 52.4, lon: 9.7, zone: 'gem', unten: true, links: true,
    T: [1.6, 2.2, 5.1, 9.2, 13.3, 16.3, 18.5, 18.1, 14.4, 10.1, 5.6, 2.5], N: [56, 44, 49, 38, 55, 64, 72, 66, 54, 50, 50, 56],
    info: 'Norddeutsches Tiefland, nicht weit von der Nordsee: milde Winter, mäßig warme Sommer, Niederschlag in allen Monaten (Übergang vom See- zum Landklima).' },
  bremen: { name: 'Bremen', land: 'Deutschland', hoehe: 4, lat: 53.0, lon: 8.8, zone: 'gem', links: true,
    T: [1.9, 2.4, 5.1, 9.1, 13.1, 16.0, 18.3, 18.0, 14.6, 10.4, 6.0, 2.9], N: [62, 47, 50, 39, 56, 67, 76, 72, 60, 57, 56, 62],
    info: 'Nahe der Nordsee: Seeklima mit milden Wintern, kühlen Sommern und Niederschlag zu allen Jahreszeiten.' },
  rom: { name: 'Rom', land: 'Italien', hoehe: 105, lat: 41.8, lon: 12.6, zone: 'subtrop',
    T: [7.6, 8.4, 10.8, 13.6, 17.8, 21.8, 24.6, 24.8, 21.1, 17.0, 12.2, 8.6], N: [80, 75, 65, 70, 45, 30, 15, 30, 70, 110, 110, 95],
    info: 'Mittelmeerklima (Winterregenklima): heiße, trockene Sommer und milde, feuchte Winter.' },
  kairo: { name: 'Kairo', land: 'Ägypten', hoehe: 75, lat: 30.1, lon: 31.4, zone: 'subtrop',
    T: [14.0, 15.3, 17.9, 21.6, 25.0, 27.5, 28.2, 28.0, 26.4, 23.6, 19.2, 15.4], N: [5, 4, 4, 1, 1, 0, 0, 0, 0, 1, 3, 6],
    info: 'Am Rand der Sahara: subtropisches Wüstenklima. Fast kein Regen, das Wasser bringt der Nil.' },
  kapstadt: { name: 'Kapstadt', land: 'Südafrika', hoehe: 40, lat: -33.9, lon: 18.6, zone: 'subtrop',
    T: [21.2, 21.4, 20.2, 17.9, 15.6, 13.6, 13.0, 13.5, 14.8, 16.6, 18.6, 20.2], N: [15, 15, 20, 45, 70, 90, 85, 75, 45, 30, 15, 15],
    info: 'Winterregenklima auf der Südhalbkugel: Der Sommer liegt im Dezember bis Februar, der Regen fällt im Juni und Juli.' },
  manaus: { name: 'Manaus', land: 'Brasilien', hoehe: 70, lat: -3.1, lon: -60.0, zone: 'trop',
    T: [26.4, 26.3, 26.4, 26.5, 26.8, 26.8, 26.9, 27.6, 28.2, 28.1, 27.6, 27.0], N: [290, 290, 320, 310, 255, 115, 85, 60, 85, 125, 185, 245],
    info: 'Mitten im Amazonas-Regenwald, fast am Äquator: das ganze Jahr heiß und feucht, kaum Unterschiede zwischen den Monaten.' },
  singapur: { name: 'Singapur', land: 'Singapur', hoehe: 15, lat: 1.4, lon: 104.0, zone: 'trop',
    T: [26.5, 27.1, 27.6, 28.0, 28.4, 28.3, 27.9, 27.8, 27.6, 27.6, 26.9, 26.4], N: [245, 115, 185, 180, 170, 155, 155, 165, 160, 175, 255, 320],
    info: 'Fast genau am Äquator: immerfeuchtes Tropenklima, jeden Monat viel Regen, Temperatur fast gleichbleibend.' },
  nairobi: { name: 'Nairobi', land: 'Kenia', hoehe: 1700, lat: -1.3, lon: 36.8, zone: 'trop',
    T: [18.5, 19.2, 19.6, 19.3, 18.0, 16.5, 15.6, 16.0, 17.4, 18.6, 18.3, 18.1], N: [60, 50, 90, 175, 135, 40, 15, 20, 25, 55, 140, 90],
    info: 'Im Hochland von Ostafrika (≈ 1700 m): wechselfeucht mit zwei Regenzeiten. Durch die Höhe ist es kühler als im Tiefland.' },
  moskau: { name: 'Moskau', land: 'Russland', hoehe: 155, lat: 55.8, lon: 37.6, zone: 'gem',
    T: [-6.2, -5.9, -0.9, 6.6, 13.2, 17.0, 19.2, 17.0, 11.3, 5.6, -0.4, -4.5], N: [53, 44, 39, 37, 61, 78, 94, 77, 66, 70, 52, 51],
    info: 'Weit weg vom Meer: Landklima (kontinental) mit kalten Wintern, warmen Sommern und Regenmaximum im Sommer.' },
  jakutsk: { name: 'Jakutsk', land: 'Russland', hoehe: 100, lat: 62.0, lon: 129.7, zone: 'gem',
    T: [-38.6, -33.8, -20.1, -4.8, 7.5, 16.4, 19.5, 15.2, 6.1, -7.8, -27.0, -37.6], N: [9, 8, 7, 11, 21, 36, 43, 40, 29, 20, 15, 11],
    info: 'Ostsibirien, im borealen Nadelwald (Taiga): extremes Landklima. Sehr kalte Winter, kurze warme Sommer, wenig Niederschlag.' },
  tromsoe: { name: 'Tromsø', land: 'Norwegen', hoehe: 100, lat: 69.7, lon: 18.9, zone: 'gem',
    T: [-3.9, -4.0, -2.8, 0.4, 4.5, 8.7, 12.0, 11.0, 7.1, 2.6, -0.9, -2.8], N: [110, 95, 85, 65, 50, 60, 75, 85, 105, 125, 105, 110],
    info: 'Nördlich des Polarkreises, am Nordrand der gemäßigten Zone: Der Nordatlantikstrom (Golfstrom) hält die Winter für diese Breite mild.' },
  utqiagvik: { name: 'Utqiaġvik', land: 'Barrow, Alaska, USA', hoehe: 10, lat: 71.3, lon: -156.8, zone: 'subpolar',
    T: [-25.6, -26.9, -25.6, -17.6, -6.0, 2.3, 5.6, 4.1, -0.3, -8.6, -17.4, -23.6], N: [4, 4, 3, 4, 5, 8, 25, 27, 17, 11, 6, 4],
    info: 'Nordküste Alaskas, Tundra mit Dauerfrostboden: Nur im Juni bis August liegt das Monatsmittel knapp über 0 °C.' },
  suedpol: { name: 'Südpol', land: 'Antarktis, Station Amundsen-Scott', hoehe: 2835, lat: -90, lon: 0, zone: 'polar',
    T: [-28.0, -40.5, -53.5, -57.5, -57.8, -58.5, -59.7, -59.9, -58.8, -51.0, -38.5, -27.8], N: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    info: 'Auf dem Eisschild in 2835 m Höhe: Kältewüste. Ein halbes Jahr Polarnacht, Niederschlag nur als feiner Eisstaub (kaum messbar).' } };
const ST_LISTE = ['hannover', 'bremen', 'moskau', 'jakutsk', 'tromsoe', 'utqiagvik', 'suedpol', 'rom', 'kairo', 'kapstadt', 'manaus', 'singapur', 'nairobi'];
const ZEICHEN_LISTE = ['hannover', 'rom', 'kairo', 'moskau', 'nairobi', 'kapstadt', 'manaus', 'jakutsk'];
const mittel = a => a.reduce((s, x) => s + x, 0) / a.length;
const summe = a => a.reduce((s, x) => s + x, 0);
const r1 = x => Math.round(x * 10) / 10;
const jahr = st => ({ tm: r1(mittel(st.T)), ns: Math.round(summe(st.N)), max: Math.max(...st.T), min: Math.min(...st.T) });
const istArid = (t, n) => t > 0 && n < 2 * t;
const aride = st => st.T.map((t, i) => istArid(t, st.N[i]) ? i : -1).filter(i => i >= 0);
const lageText = (la, lo) => la <= -89.5 ? '90° S' : `${Math.abs(Math.round(la))}° ${la >= 0 ? 'N' : 'S'} / ${Math.abs(Math.round(lo))}° ${lo >= 0 ? 'O' : 'W'}`;
// Vorlage zum Zeichnen: Temperatur auf ganze °C, Niederschlag bis 100 mm auf 5 mm, darüber auf 10 mm gerundet
const rundN = n => n > 100 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5;
const vorlage = k => { const s = ST[k]; return { T: s.T.map(t => Math.round(t)), N: s.N.map(rundN) }; };

// ---------- Klimazonen (vereinfacht) ----------
const ZONEN = {
  polar: { name: 'Polare Zone', f: [238, 243, 248], fd: [196, 210, 224], nat: [242, 246, 250], natd: [200, 212, 224],
    lage: 'Ab etwa 70° Breite bis zu den Polen: Nordpolargebiet mit Grönland und die Antarktis.',
    merk: ['Ganzjährig sehr kalt: Der wärmste Monat bleibt meist unter 0 °C (an den Küsten knapp darüber).', 'Sehr wenig Niederschlag, fast nur Schnee – eine Kältewüste.', 'Polartag und Polarnacht: Monatelang geht die Sonne nicht unter bzw. nicht auf, sie steht immer flach.'],
    veg: 'Eis und Schnee (Inlandeis). Nur an eisfreien Stellen wachsen Flechten und Moose.', bsp: ['suedpol'] },
  subpolar: { name: 'Subpolare Zone', f: [128, 186, 205], fd: [86, 146, 168], nat: [158, 162, 128], natd: [112, 118, 92],
    lage: 'Etwa zwischen 60° und 70° Breite, vor allem im Norden Nordamerikas und Asiens; auch Island.',
    merk: ['Lange, sehr kalte Winter und ein kurzer, kühler Sommer: Der wärmste Monat liegt unter 10 °C.', 'Wenig Niederschlag, ein großer Teil fällt als Schnee.', 'Dauerfrostboden: Im Sommer taut nur die oberste Bodenschicht auf, das Schmelzwasser staut sich in Sümpfen.'],
    veg: 'Tundra: Moose, Flechten, Gräser und Zwergsträucher wie Zwergbirke und Polarweide – für Bäume ist der Sommer zu kurz und zu kalt.', bsp: ['utqiagvik'] },
  gem: { name: 'Gemäßigte Zone', f: [118, 176, 92], fd: [82, 138, 66], nat: [96, 140, 72], natd: [64, 100, 50],
    lage: 'Etwa zwischen 40° und 60° Breite (im Norden Europas bis 70°) – auch Deutschland liegt hier.',
    merk: ['Vier Jahreszeiten: Frühling, Sommer, Herbst und Winter; die Tageslänge ändert sich stark.', 'Niederschlag zu allen Jahreszeiten.', 'An den Küsten Seeklima (milde Winter, kühle Sommer), im Inneren der Kontinente Landklima (kalte Winter, warme Sommer, weniger Niederschlag).'],
    veg: 'Sommergrüner Laub- und Mischwald (Buche, Eiche, Ahorn); im Norden und im Landklima borealer Nadelwald (Taiga: Fichte, Kiefer, Lärche); in trockenen Gebieten Steppe (Grasland).', bsp: ['hannover', 'moskau', 'jakutsk', 'tromsoe', 'bremen'] },
  subtrop: { name: 'Subtropische Zone', f: [240, 194, 86], fd: [196, 152, 58], nat: [214, 184, 124], natd: [160, 134, 86],
    lage: 'Etwa zwischen den Wendekreisen (23,5°) und 40° Breite.',
    merk: ['Heiße Sommer, milde Winter – Frost ist selten.', 'An den Westseiten der Kontinente Winterregen und trockene Sommer (Mittelmeerklima).', 'An den Wendekreisen und im Inneren der Kontinente große Trockengebiete (Wüsten wie die Sahara): fast kein Regen, heiße Tage, kühle Nächte.'],
    veg: 'Im Mittelmeerklima Hartlaubgewächse (Ölbaum, Steineiche, Lorbeer, Macchie); in Wüsten nur wenige Pflanzen mit Wasserspeichern oder sehr langen Wurzeln, Dattelpalmen in Oasen.', bsp: ['rom', 'kairo', 'kapstadt'] },
  trop: { name: 'Tropische Zone', f: [218, 98, 66], fd: [176, 72, 46], nat: [52, 112, 50], natd: [36, 82, 36],
    lage: 'Beiderseits des Äquators, etwa zwischen den Wendekreisen (23,5° N und 23,5° S).',
    merk: ['Ganzjährig warm: Alle Monate liegen über 18 °C. Tag und Nacht unterscheiden sich stärker als die Monate (Tageszeitenklima).', 'Die Sonne steht mittags hoch, zweimal im Jahr genau senkrecht (Zenitstand).', 'Am Äquator fast täglich Regen (immerfeucht), zu den Wendekreisen hin Regenzeit und Trockenzeit (wechselfeucht).'],
    veg: 'Tropischer Regenwald (immergrün, Stockwerkbau, sehr artenreich) am Äquator; zu den Wendekreisen hin Savanne: Gras mit einzelnen Bäumen wie Akazie und Affenbrotbaum.', bsp: ['manaus', 'singapur', 'nairobi'] } };
const ZONE_LISTE = ['polar', 'subpolar', 'gem', 'subtrop', 'trop'];
const zf = (k, nat) => { const Z = ZONEN[k]; return nat ? (DK ? Z.natd : Z.nat) : (DK ? Z.fd : Z.f); };

// Zonengrenzen (Breite in Abhängigkeit von der Länge, linear verbunden): R = Tropen/Subtropen, T = Subtropen/gemäßigt,
// S = gemäßigt/subpolar, G = subpolar/polar; N = Nordhalbkugel, S = Südhalbkugel
const GRENZEN = {
  RN: [[-180, 23], [-115, 23], [-105, 21], [-98, 22], [-80, 23.5], [-30, 21], [-18, 17.5], [0, 16.5], [30, 16.5], [42, 16], [52, 17], [60, 22], [68, 24.5], [80, 25], [95, 24.5], [110, 23], [180, 23]],
  TN: [[-180, 36], [-126, 41], [-118, 39], [-105, 37], [-95, 36], [-78, 37], [-60, 38], [-20, 40], [-9, 43.3], [2, 43.6], [12, 44.2], [22, 42], [32, 41.2], [45, 40.5], [55, 39], [68, 37], [80, 34], [100, 33], [120, 33], [133, 34.5], [142, 37], [180, 36]],
  SN: [[-180, 63], [-165, 64], [-150, 66.5], [-140, 67.5], [-122, 67], [-105, 63], [-95, 59], [-85, 57], [-72, 57.5], [-62, 55], [-50, 60], [-28, 62], [-22, 63.2], [-12, 64.5], [0, 69], [10, 70.3], [30, 69.6], [42, 67.2], [60, 67], [80, 67.5], [100, 70.5], [120, 70.5], [140, 69.5], [160, 64.5], [170, 62.5], [180, 63]],
  GN: [[-180, 75], [-120, 76], [-82, 75.5], [-75, 74], [-72, 59.5], [-24, 59.5], [-14, 74], [0, 79], [32, 80.5], [50, 78.5], [60, 75.5], [80, 77], [100, 76.5], [140, 76], [180, 75]],
  RS: [[-180, -22], [-82, -5], [-77, -11], [-72, -17], [-66, -21], [-55, -23.5], [-42, -23], [0, -17], [11, -15], [20, -19], [30, -22], [36, -24], [50, -23], [112, -20], [125, -19], [140, -19], [150, -22], [180, -22]],
  TS: [[-180, -40], [-76, -37.5], [-65, -38.5], [-54, -36.5], [0, -40], [30, -40], [110, -36], [138, -36.5], [146, -37.8], [152, -36], [170, -39], [180, -40]],
  SS: [[-180, -55], [-72, -54.2], [-62, -53], [0, -50], [180, -52]],
  GS: [[-180, -62], [180, -62]] };
const BAENDER = [['polar', 90, 'GN'], ['subpolar', 'GN', 'SN'], ['gem', 'SN', 'TN'], ['subtrop', 'TN', 'RN'], ['trop', 'RN', 'RS'], ['subtrop', 'RS', 'TS'], ['gem', 'TS', 'SS'], ['subpolar', 'SS', 'GS'], ['polar', 'GS', -90]];
const gb = (a, lo) => { if (lo <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (lo <= a[i][0]) { const p = a[i - 1], q = a[i]; return p[1] + (q[1] - p[1]) * (lo - p[0]) / (q[0] - p[0]); } return a[a.length - 1][1]; };
const grenzLat = (g, lo) => typeof g === 'number' ? g : gb(GRENZEN[g], lo);
const zoneAn = (lo, la) => { for (const [z, ob, un] of BAENDER) if (la <= grenzLat(ob, lo) + 1e-9 && la >= grenzLat(un, lo) - 1e-9) return z; return 'trop'; };

// ---------- Weltkarte: vereinfachte Küstenlinien (Länge, Breite in Grad; frei gezeichnet, nicht maßstabsgenau) ----------
// Längen über 180° liegen jenseits der Datumsgrenze (Tschukotka) und werden zusätzlich um 360° verschoben gezeichnet.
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
const LAND_LISTE = Object.keys(LAND);
const WASSER = { // Binnenmeere auf der Landfläche
  schwarzesMeer: [28, 41.3, 31, 41.1, 36, 41.6, 41.5, 41.5, 41.5, 42.5, 39.5, 44.2, 38, 44.7, 36.5, 45.2, 35.5, 45, 33.5, 44.5, 32.5, 45.4, 33.5, 46, 31, 46.6, 30, 45.8, 29.6, 44.8, 28.6, 43.8, 27.9, 42.6],
  kaspisee: [47, 45.5, 49.5, 46.5, 52, 46.8, 53, 46, 53, 45, 51.3, 44.5, 51, 43, 52.7, 42, 53, 41, 53.9, 40.5, 53, 39.5, 53.9, 37.3, 51, 36.7, 49.2, 37.6, 48.8, 38.5, 49.4, 40.3, 48.5, 41.8, 47.5, 43, 46.8, 44.3] };

// ---------- Robinson-Projektion (Tabelle nach Robinson 1974, Zwischenwerte linear) ----------
const RT = [[1, 0], [.9986, .062], [.9954, .124], [.99, .186], [.9822, .248], [.973, .31], [.96, .372], [.9427, .434], [.9216, .4958], [.8962, .5571], [.8679, .6176], [.835, .6769], [.7986, .7346], [.7597, .7903], [.7186, .8435], [.6732, .8936], [.6213, .9394], [.5722, .9761], [.5322, 1]];
const rob = la => { const a = Math.min(90, Math.abs(la)) / 5, i = Math.min(17, Math.floor(a)), f = a - i, p = RT[i], q = RT[i + 1]; return [p[0] + (q[0] - p[0]) * f, (p[1] + (q[1] - p[1]) * f) * Math.sign(la)]; };
const KY = 1.3523 / (.8487 * PI); // Höhe : Breite der Karte
const karte = (x0, y0, w) => { const hw = w / 2, cx = x0 + hw, hh = w * KY, cy = y0 + hh / 2, ky = hw * KY;
  return { x0, y0, w, hh, cx, cy, robinson: true,
    P: (lo, la) => { const r = rob(la); return [cx + hw * r[0] * lo / 180, cy - ky * r[1]]; },
    inv: (px, py) => { const Y = (cy - py) / ky; if (Math.abs(Y) > 1) return null; const a = Math.abs(Y); let i = 0; while (i < 17 && RT[i + 1][1] < a) i++;
      const f = (a - RT[i][1]) / (RT[i + 1][1] - RT[i][1]), la = Math.sign(Y) * 5 * (i + f), lo = (px - cx) / (hw * rob(la)[0]) * 180; return Math.abs(lo) > 180 ? null : [lo, la]; } }; };
// Linienzug/Polygon aus [Länge, Breite, …] (NaN trennt Teilflächen)
const polyPfad = (c, P, a, off = 0) => { let neu = true; for (let i = 0; i < a.length; i += 2) { if (isNaN(a[i])) { c.closePath(); neu = true; continue; } const [x, y] = P(a[i] + off, a[i + 1]); if (neu) { c.moveTo(x, y); neu = false; } else c.lineTo(x, y); } c.closePath(); };
const landPfad = (c, P, robinson = true) => { c.beginPath(); for (const n of LAND_LISTE) { const a = LAND[n]; polyPfad(c, P, a); if (robinson && a.some((v, i) => !(i % 2) && v > 180)) polyPfad(c, P, a, -360); } };
const rahmenPfad = (c, P) => { c.beginPath(); for (let la = 90; la >= -90; la -= 2.5) { const [x, y] = P(180, la); la === 90 ? c.moveTo(x, y) : c.lineTo(x, y); } for (let la = -90; la <= 90; la += 2.5) { const [x, y] = P(-180, la); c.lineTo(x, y); } c.closePath(); };
const bandPfad = (c, P, ob, un, st = 2) => { c.beginPath(); for (let lo = -180; lo <= 180; lo += st) { const [x, y] = P(lo, grenzLat(ob, lo)); lo === -180 ? c.moveTo(x, y) : c.lineTo(x, y); }
  for (let lo = 180; lo >= -180; lo -= st) { const [x, y] = P(lo, grenzLat(un, lo)); c.lineTo(x, y); } c.closePath(); };

// ---------- Weltkarte zeichnen (einmal in ein Zwischenbild, je Größe/Thema/Art) ----------
const KBILD = {};
const kartenBild = (pr, art, s) => { // art: 'zonen' (Klimazonen-Farben) oder 'natur' (Landschaftsfarben)
  const key = [art, pr.w, s.toFixed(2), DK].join('|'); if (KBILD[key]) return KBILD[key];
  const cv = document.createElement('canvas'); cv.width = Math.ceil(pr.w * s) + 2; cv.height = Math.ceil(pr.hh * s) + 2;
  const c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, -pr.x0 * s + 1, -pr.y0 * s + 1);
  const P = pr.P, nat = art === 'natur';
  // Meer mit leichter Tiefenwirkung
  rahmenPfad(c, P); c.save(); c.clip();
  c.fillStyle = lg(c, 0, pr.y0, 0, pr.y0 + pr.hh, DK ? ['#0b2236', '#0f3150', '#123a5c', '#0f3150', '#0b2236'] : ['#b6d3e6', '#94c1df', '#86b8da', '#94c1df', '#b6d3e6']); c.fillRect(pr.x0, pr.y0, pr.w, pr.hh);
  // Küstensaum (Schelf): hellerer Streifen um die Kontinente
  landPfad(c, P); c.strokeStyle = DK ? 'rgba(70,130,170,.45)' : 'rgba(225,240,248,.75)'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = DK ? 'rgba(70,130,170,.25)' : 'rgba(225,240,248,.45)'; c.lineWidth = 10; c.stroke();
  // Gradnetz (alle 30°)
  c.strokeStyle = DK ? 'rgba(160,190,215,.16)' : 'rgba(40,80,120,.16)'; c.lineWidth = .8;
  for (let lo = -150; lo <= 150; lo += 30) { c.beginPath(); for (let la = -90; la <= 90; la += 5) { const [x, y] = P(lo, la); la === -90 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  for (let la = -60; la <= 60; la += 30) { if (!la) continue; c.beginPath(); for (let lo = -180; lo <= 180; lo += 10) { const [x, y] = P(lo, la); lo === -180 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  // Land mit weichem Schlagschatten
  c.save(); c.shadowColor = DK ? 'rgba(0,0,0,.55)' : 'rgba(10,40,70,.35)'; c.shadowBlur = 5 * s; c.shadowOffsetX = 1.2 * s; c.shadowOffsetY = 1.8 * s; landPfad(c, P); c.fillStyle = rgb(zf('gem', nat)); c.fill(); c.restore();
  c.save(); landPfad(c, P); c.clip();
  for (const [z, ob, un] of BAENDER) { bandPfad(c, P, ob, un); c.fillStyle = rgb(zf(z, nat)); c.fill(); }
  if (nat) { // Landschaftsfarben: Wüstenkerne, Regenwald, Eis etwas abgestuft
    const fleck = (lo, la, rl, rb, f) => { const [x, y] = P(lo, la), [x2] = P(lo + rl, la), [, y2] = P(lo, la + rb), rx = Math.abs(x2 - x), ry = Math.abs(y2 - y);
      c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, f); g.addColorStop(1, f.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
    const sand = DK ? 'rgba(186,150,96,.85)' : 'rgba(232,206,150,.9)';
    fleck(10, 24, 26, 8, sand); fleck(45, 23, 10, 6, sand); fleck(133, -25, 12, 6, sand); fleck(-70, -24, 3, 6, sand); fleck(-112, 32, 5, 4, sand); fleck(62, 40, 9, 4, sand); fleck(88, 41, 14, 4, sand); fleck(20, -24, 6, 5, sand);
    const wald = DK ? 'rgba(24,70,30,.8)' : 'rgba(34,96,40,.8)'; fleck(-62, -4, 12, 7, wald); fleck(20, 0, 9, 5, wald); fleck(112, 0, 8, 5, wald);
  }
  // Innenschatten an der Küste: Landflächen wirken leicht gewölbt (Licht von oben links)
  c.save(); c.translate(1.6, 1.6); landPfad(c, P); c.strokeStyle = DK ? 'rgba(0,0,0,.28)' : 'rgba(60,45,30,.16)'; c.lineWidth = 4; c.lineJoin = 'round'; c.filter = `blur(${(2 * s).toFixed(1)}px)`; c.stroke(); c.restore();
  // feine Körnung gegen flache Farbflächen
  const r = (() => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 2600; i++) { const x = pr.x0 + r() * pr.w, y = pr.y0 + r() * pr.hh; c.fillStyle = r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.06)'; c.fillRect(x, y, 1.4, 1.4); }
  // Lichtkante oben links
  c.translate(-.8, -.8); landPfad(c, P); c.strokeStyle = DK ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.stroke();
  c.restore();
  // Binnenmeere
  for (const n in WASSER) { c.beginPath(); polyPfad(c, P, WASSER[n]); c.fillStyle = DK ? '#123a5c' : '#8cbcdc'; c.fill(); c.strokeStyle = DK ? 'rgba(200,220,235,.45)' : 'rgba(40,60,80,.45)'; c.lineWidth = .8; c.stroke(); }
  landPfad(c, P); c.strokeStyle = DK ? 'rgba(210,225,240,.5)' : 'rgba(40,55,70,.55)'; c.lineWidth = .8; c.stroke();
  c.restore();
  rahmenPfad(c, P); c.strokeStyle = DK ? 'rgba(190,210,230,.55)' : 'rgba(40,60,85,.55)'; c.lineWidth = 1.4; c.stroke();
  KBILD[key] = cv; return cv; };
// Äquator, Wende- und Polarkreise mit Beschriftung (am rechten Kartenrand)
const breitenkreise = (c, pr, beschr = true, gross = true) => {
  const L5 = [[0, 'Äquator (0°)', 0], [23.44, 'nördl. Wendekreis (23,5° N)', 1], [-23.44, 'südl. Wendekreis (23,5° S)', 1], [66.56, 'nördl. Polarkreis (66,5° N)', 1], [-66.56, 'südl. Polarkreis (66,5° S)', 1]];
  for (const [la, n, gestr] of L5) { c.save(); c.setLineDash(gestr ? [6, 5] : []); c.strokeStyle = la ? (DK ? 'rgba(255,214,120,.75)' : 'rgba(150,80,0,.7)') : (DK ? 'rgba(255,120,120,.85)' : 'rgba(190,30,30,.8)'); c.lineWidth = gross ? 1.3 : 1;
    c.beginPath(); const [x0, y] = pr.P(-180, la), [x1] = pr.P(180, la); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    if (beschr) halo(c, n, x1 - 6, y - 4, (gross ? '600 12px' : '600 10px') + ' Segoe UI', la ? (DK ? '#fde68a' : '#8a4b00') : (DK ? '#fecaca' : '#a11'), 'right'); } };

// ---------- Klimadiagramm nach Walter/Lieth (Schulbuchform) ----------
// 10 °C ≙ 20 mm; über 100 mm wird der Niederschlagsmaßstab auf 1 : 10 verkürzt (100 mm ≙ 5 °C).
const nEq = n => n <= 100 ? n / 2 : 50 + (n - 100) / 20;
const eqN = e => e <= 50 ? e * 2 : 100 + (e - 50) * 20;
const skala = (T, N) => { const tv = T.filter(x => x != null), nv = N.filter(x => x != null).map(nEq);
  const lo = Math.min(0, Math.floor(Math.min(0, ...tv) / 10) * 10), mx = Math.max(0, ...tv, ...nv);
  const hi = mx <= 50 ? Math.max(40, Math.ceil((mx + .01) / 10) * 10) : Math.max(55, Math.ceil((mx + .01) / 5) * 5); return [lo, hi]; };
let PUNKTE = null;
const punktMuster = c => { if (!PUNKTE || PUNKTE.dk !== DK) { const cv = document.createElement('canvas'); cv.width = cv.height = 6; const x = cv.getContext('2d');
    x.fillStyle = DK ? 'rgba(251,191,36,.22)' : 'rgba(253,230,138,.55)'; x.fillRect(0, 0, 6, 6); x.fillStyle = DK ? '#fbbf24' : '#d97706'; x.beginPath(); x.arc(1.5, 1.5, .95, 0, 7); x.arc(4.5, 4.5, .95, 0, 7); x.fill(); PUNKTE = { cv, dk: DK }; }
  return c.createPattern(PUNKTE.cv, 'repeat'); };
// d: { name, land, hoehe, lat, lon, T[12], N[12] } (Werte dürfen null sein); o: Darstellungsoptionen
const klimadiagramm = (c, x, y, w, hh, d, o = {}) => {
  const mini = !!o.mini, T = d.T, N = d.N, [lo, hi] = o.skala || skala(T, N);
  const fs = mini ? 11 : 14, hk = mini ? 46 : 66, ml = mini ? 34 : 56, mr = mini ? 40 : 62, mb = mini ? 20 : 34;
  const px0 = x + ml, px1 = x + w - mr, py0 = y + hk + (mini ? 14 : 26), py1 = y + hh - mb, k = (py1 - py0) / (hi - lo), mw = (px1 - px0) / 12;
  const Y = e => py1 - (e - lo) * k, X = i => px0 + (i + .5) * mw, y0 = Y(0);
  const g = { x, y, w, hh, px0, px1, py0, py1, lo, hi, mw, X, Y, y0,
    monat: (lx, ly) => lx >= px0 && lx <= px1 && ly >= py0 - 10 && ly <= py1 + mb ? Math.min(11, Math.floor((lx - px0) / mw)) : -1,
    tVon: ly => lo + (py1 - ly) / k, nVon: ly => eqN(Math.max(0, (py1 - ly) / k + lo)) };
  if (!o.ohneKasten) karteKasten(c, x, y, w, hh, mini ? 8 : 12);
  // Kopfzeile: Station (Land), Lage und Höhe – rechts Jahresmitteltemperatur und Jahresniederschlag
  const tv = T.filter(t => t != null), nv = N.filter(n => n != null), voll = tv.length === 12 && nv.length === 12;
  const tm = o.jahr ? o.jahr[0] : voll ? z1(mittel(T)) + ' °C' : '… °C', ns = o.jahr ? o.jahr[1] : voll ? z0(summe(N)) + ' mm' : '… mm';
  c.textBaseline = 'alphabetic';
  txt(c, d.name + (d.land && !mini ? ' (' + d.land + ')' : ''), x + (mini ? 10 : 16), y + (mini ? 17 : 28), `700 ${mini ? 13 : 19}px Segoe UI`, TX());
  txt(c, (d.lat != null ? lageText(d.lat, d.lon) + ' · ' : '') + (d.hoehe != null ? z0(d.hoehe) + ' m' : ''), x + (mini ? 10 : 16), y + (mini ? 32 : 52), `${mini ? 11 : 14}px Segoe UI`, MU());
  txt(c, tm, x + w - (mini ? 10 : 16), y + (mini ? 17 : 28), `700 ${mini ? 13 : 19}px Segoe UI`, ROT(), 'right');
  txt(c, ns, x + w - (mini ? 10 : 16), y + (mini ? 32 : 52), `700 ${mini ? 13 : 19}px Segoe UI`, BLAU(), 'right');
  // Zeichenfläche
  c.fillStyle = DK ? '#0f1621' : '#fcfdff'; c.fillRect(px0, py0, px1 - px0, py1 - py0);
  if (lo < 0) { c.fillStyle = DK ? 'rgba(96,165,250,.08)' : 'rgba(191,219,254,.35)'; c.fillRect(px0, y0, px1 - px0, py1 - y0); }
  if (o.sel != null && o.sel >= 0) { c.fillStyle = DK ? 'rgba(250,204,21,.13)' : 'rgba(250,204,21,.2)'; c.fillRect(px0 + o.sel * mw, py0, mw, py1 - py0); }
  // Gitter: alle 10 °C (= 20 mm), im verkürzten Bereich alle 100 mm
  c.lineWidth = 1;
  for (let e = lo; e <= hi + 1e-6; e += e < 50 ? 10 : 5) { const yy = Math.round(Y(e)) + .5; c.strokeStyle = e === 0 ? (DK ? 'rgba(226,232,240,.75)' : 'rgba(30,41,59,.75)') : (DK ? 'rgba(148,163,184,.17)' : 'rgba(100,116,139,.2)'); c.lineWidth = e === 0 ? 1.4 : 1; c.beginPath(); c.moveTo(px0, yy); c.lineTo(px1, yy); c.stroke(); }
  for (let i = 1; i < 12; i++) { const xx = Math.round(px0 + i * mw) + .5; c.strokeStyle = DK ? 'rgba(148,163,184,.1)' : 'rgba(100,116,139,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(xx, py0); c.lineTo(xx, py1); c.stroke(); }
  // Temperatur an den Monatsrändern (für die Trockenzeit-Fläche)
  const tAn = xx => { const f = (xx - px0) / mw - .5, i = Math.floor(f), a = T[L.clamp(i, 0, 11)], b = T[L.clamp(i + 1, 0, 11)]; if (a == null || b == null) return null; const q = L.clamp(f - i, 0, 1); return f < 0 ? T[0] : f > 11 ? T[11] : a + (b - a) * q; };
  // Niederschlagssäulen
  const bw = mw * (mini ? .66 : .62);
  for (let i = 0; i < 12; i++) { const n = N[i]; if (n == null) continue; const xl = X(i) - bw / 2, yt = Y(nEq(n)), yb = y0;
    // aride Zeit: zwischen Säulenoberkante und Temperaturkurve punktiert (Säule kleiner als 2 × Temperatur)
    if (o.arid !== false && T[i] != null) { const xa = xl, xb = xl + bw, ta = tAn(xa + .01), tb = tAn(xb - .01), tc = T[i];
      if (ta != null && tb != null && Math.max(ta, tb, tc) > nEq(n)) { c.save(); c.beginPath(); c.rect(xa, py0, bw, py1 - py0); c.clip();
        c.beginPath(); c.moveTo(xa, Math.min(yt, Y(ta))); c.lineTo(X(i), Math.min(yt, Y(tc))); c.lineTo(xb, Math.min(yt, Y(tb))); c.lineTo(xb, yt); c.lineTo(xa, yt); c.closePath(); c.fillStyle = punktMuster(c); c.fill(); c.restore(); } }
    if (n <= 0) { c.fillStyle = BLAU(); c.fillRect(xl, yb - 1.5, bw, 1.5); continue; }
    c.save(); if (!mini) { c.shadowColor = DK ? 'rgba(0,0,0,.5)' : 'rgba(20,40,80,.22)'; c.shadowBlur = 4; c.shadowOffsetX = 2; }
    c.fillStyle = lg(c, xl, 0, xl + bw, 0, DK ? ['#5fa8ff', '#3b82e6', '#2563c9'] : ['#6aa6ec', '#2f74d0', '#1d56a8']); c.fillRect(xl, yt, bw, yb - yt); c.restore();
    if (n > 100) { const y50 = Y(50); c.fillStyle = lg(c, xl, 0, xl + bw, 0, DK ? ['#2b4f9e', '#1e3a8a', '#172f72'] : ['#2a4c9a', '#1b357c', '#132863']); c.fillRect(xl, yt, bw, y50 - yt); }
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(xl + 1.5, yt + 1, Math.max(1.5, bw * .16), yb - yt - 2); /* Glanzkante */
    c.strokeStyle = DK ? 'rgba(10,20,40,.6)' : 'rgba(20,50,100,.55)'; c.lineWidth = 1; c.strokeRect(xl + .5, yt + .5, bw - 1, yb - yt - 1); }
  // Vergleich mit der Vorlage (gestrichelt)
  if (o.geist) { const G = o.geist; c.save(); c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = DK ? 'rgba(134,239,172,.9)' : 'rgba(21,128,61,.9)';
    for (let i = 0; i < 12; i++) { const yt = Y(nEq(G.N[i])); c.strokeRect(X(i) - bw / 2 - 3, yt, bw + 6, y0 - yt); }
    c.beginPath(); G.T.forEach((t, i) => i ? c.lineTo(X(i), Y(t)) : c.moveTo(X(i), Y(t))); c.stroke(); c.restore(); }
  // Temperaturkurve
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  const seg = []; let akt = []; T.forEach((t, i) => { if (t == null) { if (akt.length) seg.push(akt); akt = []; } else akt.push([X(i), Y(t)]); }); if (akt.length) seg.push(akt);
  for (const s of seg) { c.beginPath(); s.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.strokeStyle = DK ? 'rgba(0,0,0,.55)' : 'rgba(120,0,10,.25)'; c.lineWidth = mini ? 3.6 : 5.2; c.stroke(); c.strokeStyle = ROT(); c.lineWidth = mini ? 2.2 : 3.2; c.stroke(); }
  T.forEach((t, i) => { if (t == null) return; c.beginPath(); c.arc(X(i), Y(t), mini ? 2.6 : (o.griffe ? 6.5 : 4.2), 0, 7); c.fillStyle = ROT(); c.fill(); c.strokeStyle = DK ? '#0f1621' : '#fff'; c.lineWidth = 1.5; c.stroke(); });
  c.restore();
  // Rahmen und Achsen
  c.strokeStyle = DK ? 'rgba(226,232,240,.7)' : 'rgba(30,41,59,.75)'; c.lineWidth = 1.2; c.strokeRect(Math.round(px0) + .5, Math.round(py0) + .5, Math.round(px1 - px0), Math.round(py1 - py0));
  const tick = (xx, yy, l) => { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + l, yy); c.stroke(); };
  c.font = `${fs}px Segoe UI`; c.textBaseline = 'middle';
  for (let e = lo; e <= Math.min(hi, 50) + 1e-6; e += 10) { const yy = Math.round(Y(e)) + .5; c.strokeStyle = ROT(); c.lineWidth = 1.2; tick(px0, yy, -5); c.fillStyle = ROT(); c.textAlign = 'right'; c.fillText(String(e).replace('-', '−'), px0 - 8, yy); }
  for (let e = 0; e <= hi + 1e-6; e += e < 50 ? 10 : 5) { const yy = Math.round(Y(e)) + .5; c.strokeStyle = BLAU(); c.lineWidth = 1.2; tick(px1, yy, 5); c.fillStyle = BLAU(); c.textAlign = 'left'; c.fillText(String(eqN(e)), px1 + 8, yy); }
  if (hi > 50) { const yy = Y(50); c.strokeStyle = DK ? '#0f1621' : '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(px1 - 4, yy - 5); c.lineTo(px1 + 4, yy - 1); c.moveTo(px1 - 4, yy + 1); c.lineTo(px1 + 4, yy + 5); c.stroke();
    c.strokeStyle = BLAU(); c.lineWidth = 1.2; c.beginPath(); c.moveTo(px1 - 5, yy - 6); c.lineTo(px1 + 5, yy - 2); c.moveTo(px1 - 5, yy + 2); c.lineTo(px1 + 5, yy + 6); c.stroke(); }
  c.textBaseline = 'alphabetic';
  txt(c, '°C', px0 - 8, py0 - (mini ? 7 : 13), `700 ${fs}px Segoe UI`, ROT(), 'right'); txt(c, 'mm', px1 + 8, py0 - (mini ? 7 : 13), `700 ${fs}px Segoe UI`, BLAU());
  for (let i = 0; i < 12; i++) { const mk = o.markiert && o.markiert.has(i), fe = o.fehler && o.fehler.has(i), ok = o.richtig && o.richtig.has(i);
    if (mk) { c.strokeStyle = DK ? '#fbbf24' : '#d97706'; c.lineWidth = 2.5; L.rr(c, px0 + i * mw + 2, py0 + 2, mw - 4, py1 - py0 - 4, 6); c.stroke(); }
    if (fe || ok) { c.beginPath(); c.arc(X(i), py1 + mb * .5, mini ? 8 : 12, 0, 7); c.strokeStyle = fe ? '#dc2626' : '#16a34a'; c.lineWidth = 2.5; c.stroke(); }
    txt(c, MON[i], X(i), py1 + mb * .5 + fs * .36, `${o.sel === i ? 700 : 600} ${fs}px Segoe UI`, o.sel === i ? (DK ? '#fde047' : '#a16207') : TX(), 'center'); }
  return g; };

// ---------- Erdkugel von der Seite (Orthografisch, Erdachse in der Bildebene) ----------
// Die Kugel wird Bildpunkt für Bildpunkt aus einer Plattkarte (Textur, 0,25° je Punkt) berechnet und mit Licht von links beleuchtet.
let TEX = null;
const textur = () => { if (TEX) return TEX; const W = 1440, H = 720, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const k = cv.getContext('2d');
  const P = (lo, la) => [(lo + 180) * 4, (90 - la) * 4];
  k.fillStyle = lg(k, 0, 0, 0, H, ['#2b5f8f', '#1c568f', '#174f88', '#1c568f', '#2b5f8f']); k.fillRect(0, 0, W, H);
  landPfad(k, P, true); k.strokeStyle = 'rgba(90,150,190,.6)'; k.lineWidth = 6; k.stroke(); /* Schelf */
  k.save(); landPfad(k, P, true); k.clip(); for (const [z, ob, un] of BAENDER) { bandPfad(k, P, ob, un, 1); k.fillStyle = rgb(ZONEN[z].nat); k.fill(); }
  const fleck = (lo, la, rl, rb, f) => { const [x, y] = P(lo, la); k.save(); k.translate(x, y); k.scale(1, rb / rl); const g = k.createRadialGradient(0, 0, 0, 0, 0, rl * 4); g.addColorStop(0, f); g.addColorStop(1, f.replace(/[\d.]+\)$/, '0)')); k.fillStyle = g; k.beginPath(); k.arc(0, 0, rl * 4, 0, 7); k.fill(); k.restore(); };
  for (const q of [[10, 24, 26, 8], [45, 23, 10, 6], [133, -25, 12, 6], [-70, -24, 3, 6], [-112, 32, 5, 4], [62, 40, 9, 4], [88, 41, 14, 4], [20, -24, 6, 5]]) fleck(...q, 'rgba(226,200,146,.9)');
  for (const q of [[-62, -4, 12, 7], [20, 0, 9, 5], [112, 0, 8, 5]]) fleck(...q, 'rgba(30,86,36,.8)');
  const r = (() => { let q = 11; return () => (q = (q * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 9000; i++) { k.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)'; k.fillRect(r() * W, r() * H, 2, 2); }
  k.restore();
  for (const n in WASSER) { k.beginPath(); polyPfad(k, P, WASSER[n]); k.fillStyle = '#1c568f'; k.fill(); }
  TEX = k.getImageData(0, 0, W, H); return TEX; };
const KUGEL = {};
const erdkugel = (c, cx, cy, R, eps, s) => { const x0 = cx - R * 1.25, y0 = cy - R * 1.3, w = R * 2.25 + 250, hh = R * 2.6, key = [eps, R, s.toFixed(2), DK].join('|');
  if (!KUGEL[key]) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(hh * s); const k = cv.getContext('2d'); k.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); erdkugelMalen(k, cx, cy, R, eps, s); KUGEL[key] = cv; }
  c.drawImage(KUGEL[key], x0, y0, Math.ceil(w * s) / s, Math.ceil(hh * s) / s); };
const erdkugelMalen = (c, cx, cy, R, eps, s) => {
  // Atmosphärensaum auf der Tagseite
  const ag = c.createRadialGradient(cx, cy, R * .97, cx, cy, R * 1.07); ag.addColorStop(0, 'rgba(120,180,255,.5)'); ag.addColorStop(1, 'rgba(120,180,255,0)');
  c.save(); c.fillStyle = ag; c.beginPath(); c.arc(cx, cy, R * 1.07, 0, 7); c.arc(cx, cy, R * .9, 0, 7, true); c.clip();
  c.fillStyle = lg(c, cx - R * 1.07, 0, cx + R * .2, 0, ['rgba(130,185,255,.55)', 'rgba(130,185,255,.25)', 'rgba(130,185,255,0)']); c.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2);
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = ag; c.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2); c.restore();
  const T = textur(), n = Math.ceil(2 * R * s), cv = document.createElement('canvas'); cv.width = cv.height = n; const k = cv.getContext('2d'), img = k.createImageData(n, n), D = img.data, TD = T.data;
  const ce = Math.cos(eps * RAD), se = Math.sin(eps * RAD), lon0 = 12;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const Xs = ((i + .5) / n) * 2 - 1, Ys = 1 - ((j + .5) / n) * 2, rr = Xs * Xs + Ys * Ys; if (rr > 1) continue;
    const Z = Math.sqrt(1 - rr), x = Xs * ce + Ys * se, y = -Xs * se + Ys * ce, la = Math.asin(L.clamp(y, -1, 1)) / RAD; let lo = lon0 + Math.atan2(x, Z) / RAD; lo = ((lo + 180) % 360 + 360) % 360;
    const tu = Math.min(1439, Math.floor(lo * 4)), tv = Math.min(719, Math.floor((90 - la) * 4)), ti = (tv * 1440 + tu) * 4;
    const licht = Math.max(0, -Xs), b = (.16 + .9 * Math.pow(licht, .75)) * (.8 + .2 * Z), nacht = 1 - Math.min(1, licht * 6);
    const o = (j * n + i) * 4, rand = Math.min(1, (1 - Math.sqrt(rr)) * R * s);
    D[o] = TD[ti] * b * (1 - nacht * .25); D[o + 1] = TD[ti + 1] * b * (1 - nacht * .2); D[o + 2] = Math.min(255, TD[ti + 2] * b + nacht * 14); D[o + 3] = 255 * rand; }
  k.putImageData(img, 0, 0);
  c.drawImage(cv, cx - R, cy - R, 2 * R, 2 * R);
  c.strokeStyle = 'rgba(160,200,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  // Erdachse, Äquator, Wende- und Polarkreise
  const W = (X, Yy) => { const e = eps * RAD; return [cx + X * Math.cos(e) - Yy * Math.sin(e), cy - (X * Math.sin(e) + Yy * Math.cos(e))]; };
  const kreise = [[0, 'Äquator 0°', '#ff8a8a', '#b91c1c'], [23.44, 'Wendekreis 23,5° N', '#fcd34d', '#92400e'], [-23.44, 'Wendekreis 23,5° S', '#fcd34d', '#92400e'], [66.56, 'Polarkreis 66,5° N', '#a5f3fc', '#0e7490'], [-66.56, 'Polarkreis 66,5° S', '#a5f3fc', '#0e7490']];
  for (const [la, n, f, fh] of kreise) { const a = W(-R * Math.cos(la * RAD), R * Math.sin(la * RAD)), b = W(R * Math.cos(la * RAD), R * Math.sin(la * RAD));
    c.save(); c.setLineDash(la ? [7, 5] : []); c.strokeStyle = f; c.globalAlpha = .9; c.lineWidth = la ? 1.4 : 1.8; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore();
    c.save(); c.setLineDash([2, 4]); c.strokeStyle = DK ? 'rgba(226,232,240,.35)' : 'rgba(30,41,59,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(b[0] + 2, b[1]); c.lineTo(cx + R + 14, b[1]); c.stroke(); c.restore();
    halo(c, n, cx + R + 18, b[1] + 4, '600 13px Segoe UI', DK ? f : fh, 'left'); }
  const np = W(0, R * 1.16), sp = W(0, -R * 1.16), np0 = W(0, R), sp0 = W(0, -R);
  c.strokeStyle = DK ? 'rgba(226,232,240,.85)' : 'rgba(30,41,59,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(np[0], np[1]); c.lineTo(np0[0], np0[1]); c.moveTo(sp[0], sp[1]); c.lineTo(sp0[0], sp0[1]); c.stroke();
  c.save(); c.setLineDash([3, 4]); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(np0[0], np0[1]); c.lineTo(sp0[0], sp0[1]); c.stroke(); c.restore();
  halo(c, 'N', np[0], np[1] - 8, '700 16px Segoe UI', TX(), 'center'); halo(c, 'S', sp[0], sp[1] + 20, '700 16px Segoe UI', TX(), 'center');
  halo(c, eps ? 'Erdachse, 23,5° geneigt' : 'Erdachse', np[0] + 14, np[1] + 16, '13px Segoe UI', MU()); };

// ---------- Versuch ----------
const AUFGABEN = [['frei', '🔍 Werte ablesen'], ['warm', '🔥 Wärmster Monat'], ['kalt', '❄️ Kältester Monat'], ['schw', '↕ Jahresschwankung'], ['trocken', '🏜 Trockenzeit'], ['zone', '🗺 Klimazone']];
const JZ = { maerz: [0, '21. März / 23. September'], juni: [23.44, '21. Juni'], dez: [-23.44, '21. Dezember'] };

L.versuch({ id: 'klima', fach: 'physik', bereich: 'Wetter & Klima', icon: '🗺️', titel: 'Klimadiagramm und Klimazonen', jg: '5–8',
  kurz: 'Klimadiagramme wie im Erdkundebuch lesen (Temperaturkurve, Niederschlagssäulen, humid und arid), ein Klimadiagramm selbst zeichnen und die Klimazonen der Erde auf der Weltkarte erkunden – mit der Ursache: dem Einfallswinkel der Sonnenstrahlen.',
  stichworte: 'Klimadiagramm Klima Klimazonen Klimazone Walter Lieth Temperaturkurve Niederschlag Niederschlagssäulen Monatsmittel Jahresmitteltemperatur Jahresniederschlag Jahresschwankung Temperaturamplitude humid arid Trockenzeit Regenzeit Seeklima Landklima kontinental maritim tropisch Tropen Regenwald Savanne subtropisch Subtropen Mittelmeerklima Winterregen Wüste Sahara gemäßigte Zone Laubwald Mischwald Nadelwald Taiga Steppe subpolar Tundra Dauerfrostboden Permafrost polar Polargebiet Eiswüste Kältewüste Polartag Polarnacht Äquator Wendekreis Polarkreis Breitengrad Einfallswinkel Sonnenstand Sonnenhöhe Zenit Erdachse Jahreszeiten Weltkarte Hannover Bremen Rom Kairo Manaus Singapur Nairobi Moskau Jakutsk Tromsø Kapstadt Südpol Erdkunde Geografie',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    const S = { teil: 'lesen', st: 'hannover', sel: -1, auf: 'frei', schw: 0, mark: new Set(), rueck: null, geloest: new Set(), zonenWahl: new Set(),
      z: { vk: 'hannover', T: Array(12).fill(null), N: Array(12).fill(null), modus: 'T', erg: null, geist: false, allesOk: false, jahrOk: false, jm: '', js: '', jahrRueck: null },
      k: { sicht: 'karte', zone: null, st: null, jz: 'maerz', breite: 52, breiten: new Set(), jzs: new Set(['maerz']) } };
    let G = { u: 1, ox: 0, oy: 0 }, GEO = null, KP = null, t = 0;
    const st = () => ST[S.st];
    const vorl = () => S.z.vk === 'frei' ? null : vorlage(S.z.vk);
    const zSkala = () => { const V = vorl(); return V ? skala(V.T, V.N) : [-20, 60]; };
    const zeigeZone = () => S.auf !== 'zone' || S.geloest.has(S.st + ':zone');
    const ruck = (text, ok) => { S.rueck = { text, ok, t: performance.now() }; };

    // ----- Teil 1: Klimadiagramm lesen -----
    const malLesen = () => { const s = st(), J = jahr(s), aridSicht = S.auf !== 'trocken' || S.geloest.has(S.st + ':trocken');
      GEO = klimadiagramm(c, 20, 16, 744, 738, s, { sel: S.sel, arid: aridSicht, markiert: S.auf === 'trocken' && !S.geloest.has(S.st + ':trocken') ? S.mark : null });
      if (S.sel >= 0) { const i = S.sel, x = GEO.X(i), y = Math.min(GEO.Y(s.T[i]), GEO.Y(nEq(s.N[i]))) - 16, ar = istArid(s.T[i], s.N[i]);
        const zl = [MONL[i], 'Temperatur: ' + z1(s.T[i]).replace('-', '−') + ' °C', 'Niederschlag: ' + z0(s.N[i]) + ' mm', ar ? 'arid (trocken): N < 2 · T' : 'humid (feucht): N ≥ 2 · T'];
        c.font = '600 14px Segoe UI'; const bw = Math.max(...zl.map(q => c.measureText(q).width)) + 24, bh = 92, bx = L.clamp(x - bw / 2, GEO.px0 + 4, GEO.px1 - bw - 4), by = Math.max(GEO.py0 + 4, y - bh);
        c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.fillStyle = DK ? 'rgba(15,23,42,.95)' : 'rgba(255,255,255,.97)'; L.rr(c, bx, by, bw, bh, 9); c.fill(); c.restore();
        c.strokeStyle = DK ? 'rgba(250,204,21,.7)' : 'rgba(202,138,4,.7)'; c.lineWidth = 1.5; L.rr(c, bx, by, bw, bh, 9); c.stroke();
        txt(c, zl[0], bx + 12, by + 22, '700 15px Segoe UI'); txt(c, zl[1], bx + 12, by + 42, '600 14px Segoe UI', ROT()); txt(c, zl[2], bx + 12, by + 61, '600 14px Segoe UI', BLAU());
        txt(c, zl[3], bx + 12, by + 80, '13px Segoe UI', ar ? (DK ? '#fbbf24' : '#b45309') : MU()); }
      // rechts: Lage der Station
      const X0 = 786, W0 = 448; KP = karte(X0, 44, W0);
      txt(c, 'Lage der Station', X0, 32, '700 15px Segoe UI');
      c.drawImage(kartenBild(KP, 'natur', G.u * (devicePixelRatio || 1)), KP.x0 - 1 / (G.u * (devicePixelRatio || 1)), KP.y0 - 1 / (G.u * (devicePixelRatio || 1)), KP.w + 2 / (G.u * (devicePixelRatio || 1)), KP.hh + 2 / (G.u * (devicePixelRatio || 1)));
      breitenkreise(c, KP, false, false);
      const [sx, sy] = KP.P(s.lon, Math.max(-86, s.lat)), pu = (Math.sin(t * 3) + 1) / 2;
      c.beginPath(); c.arc(sx, sy, 7 + pu * 9, 0, 7); c.strokeStyle = `rgba(250,204,21,${.9 - pu * .7})`; c.lineWidth = 2.5; c.stroke();
      c.beginPath(); c.arc(sx, sy, 5.5, 0, 7); c.fillStyle = '#facc15'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1.5; c.stroke();
      halo(c, s.name, sx + (sx > X0 + W0 - 120 ? -10 : 10), sy - 9, '700 13px Segoe UI', TX(), sx > X0 + W0 - 120 ? 'right' : 'left');
      // Steckbrief
      let y = KP.y0 + KP.hh + 30;
      txt(c, s.name + ' · ' + s.land, X0, y, '700 17px Segoe UI'); y += 22;
      txt(c, lageText(s.lat, s.lon) + ' · ' + z0(s.hoehe) + ' m über dem Meer', X0, y, '14px Segoe UI', MU()); y += 22;
      if (zeigeZone()) { const Z = ZONEN[s.zone]; c.fillStyle = rgb(zf(s.zone)); L.rr(c, X0, y - 13, 16, 16, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); txt(c, Z.name, X0 + 24, y, '600 14px Segoe UI'); }
      else txt(c, 'Klimazone: ? (Aufgabe)', X0, y, '600 14px Segoe UI', MU());
      y += 24; y = absatz(c, s.info, X0, y, W0, '14px Segoe UI', TX(), 19) + 8;
      // Aufgabe und Rückmeldung
      const auf = { frei: 'Tippe einen Monat im Diagramm an: Du siehst Temperatur und Niederschlag.', warm: 'Tippe im Diagramm den wärmsten Monat an.', kalt: 'Tippe im Diagramm den kältesten Monat an.',
        schw: 'Bestimme die Jahresschwankung der Temperatur (wärmster minus kältester Monat). Stelle den Wert rechts ein und prüfe.', trocken: 'Markiere alle ariden (trockenen) Monate: Dort ist die Niederschlagssäule kleiner als die Temperaturkurve (N < 2 · T). Dann rechts prüfen.',
        zone: 'Zu welcher Klimazone gehört die Station? Wähle rechts.' }[S.auf];
      karteKasten(c, X0, y, W0, 754 - y - 108, 10); txt(c, S.auf === 'frei' ? 'Ablesen' : 'Aufgabe', X0 + 14, y + 24, '700 15px Segoe UI', DK ? '#5eead4' : '#0f766e');
      let yy = absatz(c, auf, X0 + 14, y + 46, W0 - 28, '14px Segoe UI', TX(), 19) + 6;
      if (S.geloest.has(S.st + ':' + S.auf) && S.auf !== 'frei') { txt(c, '✔ gelöst', X0 + W0 - 14, y + 24, '700 14px Segoe UI', '#16a34a', 'right'); }
      if (S.rueck) { const R = S.rueck; c.fillStyle = R.ok ? (DK ? 'rgba(22,163,74,.2)' : 'rgba(220,252,231,.95)') : (DK ? 'rgba(220,38,38,.18)' : 'rgba(254,226,226,.95)');
        c.font = '14px Segoe UI'; const zl = umbruch(c, R.text, W0 - 48); L.rr(c, X0 + 12, yy, W0 - 24, zl.length * 19 + 14, 8); c.fill();
        zl.forEach((q, i) => txt(c, q, X0 + 24, yy + 21 + i * 19, '600 14px Segoe UI', R.ok ? (DK ? '#86efac' : '#166534') : (DK ? '#fca5a5' : '#991b1b'))); }
      // Legende
      const ly = 754 - 92; karteKasten(c, X0, ly, W0, 92, 10);
      c.strokeStyle = ROT(); c.lineWidth = 3.2; c.beginPath(); c.moveTo(X0 + 16, ly + 22); c.lineTo(X0 + 50, ly + 22); c.stroke(); c.beginPath(); c.arc(X0 + 33, ly + 22, 4, 0, 7); c.fillStyle = ROT(); c.fill();
      txt(c, 'Temperatur: Monatsmittel in °C (linke Achse)', X0 + 60, ly + 27, '13px Segoe UI');
      c.fillStyle = lg(c, X0 + 24, 0, X0 + 42, 0, ['#6aa6ec', '#1d56a8']); c.fillRect(X0 + 24, ly + 36, 18, 18); txt(c, 'Niederschlag: Monatssumme in mm (rechte Achse)', X0 + 60, ly + 50, '13px Segoe UI');
      c.fillStyle = punktMuster(c); c.fillRect(X0 + 16, ly + 60, 34, 16); c.strokeStyle = DK ? '#fbbf24' : '#d97706'; c.lineWidth = 1; c.strokeRect(X0 + 16.5, ly + 60.5, 33, 15);
      txt(c, 'arid (trocken) · 10 °C ≙ 20 mm · über 100 mm verkürzt', X0 + 60, ly + 73, '13px Segoe UI');
    };

    // ----- Teil 2: selbst zeichnen -----
    const malZeichnen = () => { const V = vorl(), Z = S.z, sk = zSkala(), s = S.z.vk === 'frei' ? null : ST[S.z.vk];
      // Vorlage als Wertetabelle
      karteKasten(c, 20, 12, 744, 116, 10);
      if (V) { txt(c, 'Messwerte (langjährige Monatsmittel): ' + s.name + ', ' + s.land + ' · ' + lageText(s.lat, s.lon) + ' · ' + z0(s.hoehe) + ' m', 34, 34, '700 15px Segoe UI');
        const x0 = 34, cw = (744 - 14 - 150) / 12; c.font = '600 14px Segoe UI';
        for (let i = 0; i < 12; i++) { const x = x0 + 150 + i * cw + cw / 2; txt(c, MON[i], x, 60, '700 14px Segoe UI', TX(), 'center'); txt(c, String(V.T[i]).replace('-', '−'), x, 84, '600 15px Segoe UI', ROT(), 'center'); txt(c, String(V.N[i]), x, 108, '600 15px Segoe UI', BLAU(), 'center'); }
        txt(c, 'Monat', x0, 60, '700 14px Segoe UI'); txt(c, 'Temperatur (°C)', x0, 84, '600 14px Segoe UI', ROT()); txt(c, 'Niederschlag (mm)', x0, 108, '600 14px Segoe UI', BLAU());
        c.strokeStyle = DK ? 'rgba(148,163,184,.25)' : 'rgba(100,116,139,.25)'; c.lineWidth = 1; for (const yy of [68, 92]) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(750, yy); c.stroke(); } }
      else { txt(c, 'Eigene Messwerte', 34, 40, '700 16px Segoe UI'); absatz(c, 'Trage die Monatsmittel deiner Schul-Wetterstation (oder aus dem Atlas) rechts in die Tabelle ein oder ziehe Punkte und Säulen direkt im Diagramm. Achsen: −20 bis 50 °C, Niederschlag bis 300 mm.', 34, 64, 710, '14px Segoe UI', MU(), 20); }
      const d = { name: s ? s.name : 'Eigene Station', land: s ? s.land : '', hoehe: s ? s.hoehe : null, lat: s ? s.lat : null, lon: s ? s.lon : 0, T: Z.T, N: Z.N };
      const jahrTxt = Z.jahrOk ? null : ['… °C', '… mm'];
      GEO = klimadiagramm(c, 20, 140, 744, 614, d, { skala: sk, arid: true, griffe: true, jahr: jahrTxt, sel: S.sel, fehler: Z.erg && Z.erg.fehler, richtig: Z.erg && Z.erg.richtig, geist: Z.geist && V ? V : null });
      // rechts: Anleitung und Ergebnis
      const X0 = 786, W0 = 448; let y = 16;
      karteKasten(c, X0, y, W0, 300, 10); txt(c, 'So zeichnest du ein Klimadiagramm', X0 + 14, y + 26, '700 16px Segoe UI', DK ? '#5eead4' : '#0f766e');
      const sch = ['1. Temperatur: Für jeden Monat einen Punkt in die Monatsmitte setzen (linke Achse, °C). Die Punkte werden zur roten Kurve verbunden.',
        '2. Niederschlag: Für jeden Monat eine blaue Säule bis zum Wert (rechte Achse, mm).', '3. Maßstab: 10 °C ≙ 20 mm. Über 100 mm ist die Achse verkürzt (1 : 10).',
        '4. Jahreswerte berechnen und oben eintragen: Mitteltemperatur und Niederschlagssumme.'];
      let yy = y + 50; for (const q of sch) yy = absatz(c, q, X0 + 14, yy, W0 - 28, '14px Segoe UI', TX(), 19) + 6;
      txt(c, Z.modus === 'T' ? '✋ Ziehen setzt gerade: Temperatur (Punkt)' : '✋ Ziehen setzt gerade: Niederschlag (Säule)', X0 + 14, y + 286, '700 14px Segoe UI', Z.modus === 'T' ? ROT() : BLAU());
      y += 316; karteKasten(c, X0, y, W0, 220, 10); txt(c, 'Kontrolle', X0 + 14, y + 26, '700 16px Segoe UI', DK ? '#5eead4' : '#0f766e');
      const nT = Z.T.filter(q => q != null).length, nN = Z.N.filter(q => q != null).length;
      txt(c, `Eingetragen: Temperatur ${nT} von 12, Niederschlag ${nN} von 12`, X0 + 14, y + 52, '14px Segoe UI', MU());
      if (Z.erg) { const E = Z.erg; txt(c, `Temperatur: ${E.okT} von 12 richtig`, X0 + 14, y + 80, '700 15px Segoe UI', E.okT === 12 ? '#16a34a' : ROT());
        txt(c, `Niederschlag: ${E.okN} von 12 richtig`, X0 + 14, y + 104, '700 15px Segoe UI', E.okN === 12 ? '#16a34a' : BLAU());
        absatz(c, E.okT + E.okN === 24 ? '✔ Dein Klimadiagramm stimmt mit der Vorlage überein.' : 'Rot eingekreiste Monate noch einmal mit der Tabelle oben vergleichen. Tipp: „Vorlage einblenden“ zeigt die Lösung gestrichelt.', X0 + 14, y + 132, W0 - 28, '14px Segoe UI', TX(), 19); }
      else absatz(c, V ? 'Wenn alles eingetragen ist: „Diagramm prüfen“ drücken.' : 'Eigene Werte: Hier gibt es keine Vorlage zum Vergleichen.', X0 + 14, y + 84, W0 - 28, '14px Segoe UI', TX(), 19);
      y += 236; karteKasten(c, X0, y, W0, 754 - y, 10); txt(c, 'Jahreswerte', X0 + 14, y + 26, '700 16px Segoe UI', DK ? '#5eead4' : '#0f766e');
      yy = absatz(c, 'Jahresmitteltemperatur = Summe der 12 Monatsmittel : 12 (auf eine Stelle nach dem Komma runden). Jahresniederschlag = Summe der 12 Monatswerte.', X0 + 14, y + 50, W0 - 28, '14px Segoe UI', TX(), 19);
      if (Z.jahrRueck) { const R = Z.jahrRueck; absatz(c, R.text, X0 + 14, yy + 10, W0 - 28, '600 14px Segoe UI', R.ok ? (DK ? '#86efac' : '#166534') : (DK ? '#fca5a5' : '#991b1b'), 19); }
    };

    // ----- Teil 3: Klimazonen -----
    const malKarte = () => { const k = S.k; KP = karte(16, 46, 860);
      txt(c, 'Klimazonen der Erde (vereinfacht)', 16, 30, '700 18px Segoe UI'); txt(c, 'Robinson-Projektion · Grenzen stark vereinfacht', 876, 30, '13px Segoe UI', MU(), 'right');
      const s = G.u * (devicePixelRatio || 1); c.drawImage(kartenBild(KP, 'zonen', s), KP.x0 - 1 / s, KP.y0 - 1 / s, KP.w + 2 / s, KP.hh + 2 / s);
      if (k.zone) { c.save(); rahmenPfad(c, KP.P); c.clip(); c.beginPath(); c.rect(KP.x0 - 5, KP.y0 - 5, KP.w + 10, KP.hh + 10);
        for (const [z, ob, un] of BAENDER) if (z === k.zone) { const q = new Path2D(); bandPfadP(q, KP.P, ob, un); c.save(); c.clip(q); landPfad(c, KP.P); c.strokeStyle = DK ? 'rgba(255,255,255,.9)' : 'rgba(20,30,40,.85)'; c.lineWidth = 2.2; c.stroke(); c.restore(); }
        const p = new Path2D(); p.rect(KP.x0 - 5, KP.y0 - 5, KP.w + 10, KP.hh + 10); for (const [z, ob, un] of BAENDER) if (z === k.zone) bandPfadP(p, KP.P, ob, un);
        c.fillStyle = DK ? 'rgba(5,10,20,.5)' : 'rgba(255,255,255,.5)'; c.fill(p, 'evenodd'); c.restore(); }
      breitenkreise(c, KP, true, true);
      // Stationen
      for (const key of ST_LISTE) { const q = ST[key], [x, y] = KP.P(q.lon, Math.max(-84, q.lat)), an = k.st === key;
        c.beginPath(); c.arc(x, y, an ? 7 : 5, 0, 7); c.fillStyle = an ? '#facc15' : (DK ? '#f8fafc' : '#ffffff'); c.fill(); c.strokeStyle = '#111827'; c.lineWidth = 1.6; c.stroke();
        if (an || !k.zone || q.zone === k.zone) halo(c, q.name, x + (q.links ? -8 : 8), y + (q.unten ? 17 : -6), (an ? '700 ' : '600 ') + '12px Segoe UI', TX(), q.links ? 'right' : 'left'); }
      // Legende
      let lx = 16; const ly = 500;
      for (const z of ZONE_LISTE) { const an = k.zone === z; c.font = (an ? '700 ' : '600 ') + '14px Segoe UI'; const w = c.measureText(ZONEN[z].name).width + 46;
        c.fillStyle = an ? (DK ? 'rgba(250,204,21,.16)' : 'rgba(250,204,21,.25)') : (DK ? 'rgba(30,41,59,.7)' : 'rgba(241,245,249,.95)'); L.rr(c, lx, ly, w, 34, 8); c.fill();
        if (an) { c.strokeStyle = DK ? '#facc15' : '#ca8a04'; c.lineWidth = 2; L.rr(c, lx, ly, w, 34, 8); c.stroke(); }
        c.fillStyle = rgb(zf(z)); L.rr(c, lx + 10, ly + 8, 20, 18, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke();
        txt(c, ZONEN[z].name, lx + 38, ly + 23, (an ? '700 ' : '600 ') + '14px Segoe UI'); k.legende = k.legende || {}; k.legende[z] = [lx, ly, w, 34]; lx += w + 10; }
      // Beispieldiagramme der gewählten Zone
      const zz = k.zone, bsp = zz ? [k.st && ST[k.st].zone === zz ? k.st : null, ...ZONEN[zz].bsp].filter((q, i, a) => q && a.indexOf(q) === i).slice(0, 2) : [];
      if (!zz) { karteKasten(c, 16, 548, 860, 206, 12); absatz(c, 'Tippe auf der Karte auf eine Klimazone, auf eine Station (Punkt) oder unten auf die Legende. Dann siehst du die Merkmale, die typische Vegetation und passende Klimadiagramme.', 40, 600, 800, '600 16px Segoe UI', TX(), 24);
        absatz(c, 'Die Klimazonen liegen wie Gürtel um die Erde. Warum? Schau dir im Teil „Ursache: Einstrahlung“ an, wie die Sonnenstrahlen auf die Erdkugel treffen.', 40, 680, 800, '15px Segoe UI', MU(), 22); }
      else bsp.forEach((key, i) => klimadiagramm(c, 16 + i * 440, 548, bsp.length === 1 ? 860 : 420, 206, ST[key], { mini: true, sel: -1 }));
      // Steckbrief der Zone
      const X0 = 892, W0 = 342; karteKasten(c, X0, 16, W0, 738, 12);
      if (!zz) { txt(c, 'Klimazonen', X0 + 16, 46, '700 18px Segoe UI'); let y = 74;
        for (const z of ZONE_LISTE) { c.fillStyle = rgb(zf(z)); L.rr(c, X0 + 16, y - 14, 18, 18, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke(); txt(c, ZONEN[z].name, X0 + 42, y, '700 14px Segoe UI'); y = absatz(c, ZONEN[z].lage, X0 + 42, y + 20, W0 - 58, '13px Segoe UI', MU(), 17) + 14; }
        absatz(c, 'Gesehen: ' + S.zonenWahl.size + ' von 5 Zonen', X0 + 16, 730, W0 - 32, '600 14px Segoe UI', S.zonenWahl.size === 5 ? '#16a34a' : MU()); return; }
      const Z = ZONEN[zz]; c.fillStyle = rgb(zf(zz)); L.rr(c, X0 + 16, 30, 26, 26, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke();
      txt(c, Z.name, X0 + 52, 50, '700 19px Segoe UI'); let y = absatz(c, Z.lage, X0 + 16, 80, W0 - 32, '14px Segoe UI', MU(), 19) + 12;
      txt(c, 'Merkmale', X0 + 16, y, '700 15px Segoe UI', DK ? '#5eead4' : '#0f766e'); y += 22;
      for (const m of Z.merk) { c.fillStyle = TX(); c.beginPath(); c.arc(X0 + 22, y - 5, 2.6, 0, 7); c.fill(); y = absatz(c, m, X0 + 32, y, W0 - 48, '14px Segoe UI', TX(), 19) + 7; }
      y += 6; txt(c, 'Typische Vegetation', X0 + 16, y, '700 15px Segoe UI', DK ? '#5eead4' : '#0f766e'); y += 22; y = absatz(c, Z.veg, X0 + 16, y, W0 - 32, '14px Segoe UI', TX(), 19) + 10;
      if (y < 700) { txt(c, 'Beispiele', X0 + 16, y + 8, '700 15px Segoe UI', DK ? '#5eead4' : '#0f766e'); absatz(c, ST_LISTE.filter(q => ST[q].zone === zz).map(q => ST[q].name.replace(/ \(.*/, '')).join(', '), X0 + 16, y + 30, W0 - 32, '14px Segoe UI', TX(), 19); } };

    const malSonne = () => { const k = S.k, eps = JZ[k.jz][0], cx = 400, cy = 400, R = 215, phi = k.breite, hS = 90 - Math.abs(phi - eps);
      txt(c, 'Warum ist es am Äquator warm und an den Polen kalt?', 20, 32, '700 18px Segoe UI'); txt(c, JZ[k.jz][1] + ' · Mittagssonne · Blick von der Seite (Modell, nicht maßstäblich)', 20, 54, '14px Segoe UI', MU());
      // Sonne links (weit entfernt) und parallele Strahlen
      const sg = c.createRadialGradient(-40, cy, 10, -40, cy, 190); sg.addColorStop(0, 'rgba(255,244,200,.95)'); sg.addColorStop(.3, 'rgba(253,224,71,.55)'); sg.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = sg; c.fillRect(0, cy - 200, 200, 400);
      txt(c, '☀ Sonnenstrahlen kommen', 20, 104, '700 14px Segoe UI', DK ? '#fde68a' : '#92400e'); txt(c, 'fast parallel an', 20, 122, '700 14px Segoe UI', DK ? '#fde68a' : '#92400e');
      c.strokeStyle = DK ? 'rgba(253,224,71,.22)' : 'rgba(202,138,4,.28)'; c.lineWidth = 1;
      for (let yy = cy - R + 12; yy < cy + R; yy += 26) { const xx = cx - Math.sqrt(R * R - (yy - cy) ** 2); c.beginPath(); c.moveTo(90, yy); c.lineTo(xx, yy); c.stroke(); M_spitze(c, xx, yy); }
      erdkugel(c, cx, cy, R, eps, G.u * (devicePixelRatio || 1));
      // Lichtbündel: gleiche Breite b, einmal dort, wo die Sonne senkrecht steht, einmal am gewählten Breitengrad
      const b = 34;
      const buendel = (la, farbe, rand, name) => { const yc = cy - R * Math.sin((la - eps) * RAD); if (Math.cos((la - eps) * RAD) <= 0.02) return null; const y1 = yc - b / 2, y2 = yc + b / 2;
        const xr = yy => cx - Math.sqrt(Math.max(0, R * R - (yy - cy) ** 2));
        c.save(); c.beginPath(); c.moveTo(70, y1); for (let yy = y1; yy <= y2 + .01; yy += 1) { if (Math.abs(yy - cy) < R) c.lineTo(xr(yy), yy); else c.lineTo(cx, yy); } c.lineTo(70, y2); c.closePath();
        c.fillStyle = lg(c, 70, 0, cx, 0, [farbe.replace('A', '.15'), farbe.replace('A', '.7'), farbe.replace('A', '.9')]); c.fill(); c.strokeStyle = rand; c.lineWidth = 1.5; c.beginPath(); c.moveTo(70, y1); c.lineTo(xr(y1), y1); c.moveTo(70, y2); c.lineTo(xr(y2), y2); c.stroke();
        // beleuchtete Fläche auf der Kugel
        const a1 = Math.asin(L.clamp((cy - y1) / R, -1, 1)), a2 = Math.asin(L.clamp((cy - y2) / R, -1, 1)); c.beginPath(); c.arc(cx, cy, R, PI + a2, PI + a1, false); c.strokeStyle = rand; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); c.restore();
        halo(c, name, 76, y1 - 6, '600 13px Segoe UI', DK ? '#fde68a' : '#7c2d12'); return yc; };
      buendel(eps, 'rgba(255,236,150,A)', '#facc15', 'Sonne senkrecht über ' + (eps ? z1(Math.abs(eps)).replace('23,4', '23,5') + '° ' + (eps > 0 ? 'N' : 'S') : 'dem Äquator'));
      if (Math.abs(phi - eps) > 3) buendel(phi, 'rgba(255,170,80,A)', '#f97316', 'Bündel bei ' + Math.abs(phi) + '° ' + (phi >= 0 ? 'N' : 'S'));
      // rechts: dasselbe Lichtbündel auf ebenem Boden
      const X0 = 772, W0 = 462; karteKasten(c, X0, 76, W0, 678, 12);
      txt(c, 'Gleiches Lichtbündel – andere Fläche', X0 + 16, 104, '700 16px Segoe UI', DK ? '#5eead4' : '#0f766e');
      const boden = (y, hh, h0, titel, farbe) => { txt(c, titel, X0 + 16, y + 18, '700 14px Segoe UI'); const yg = y + hh - 50, xa = X0 + 130, bb = 46;
        c.fillStyle = lg(c, 0, yg, 0, yg + 26, DK ? ['#4d7c3a', '#5b4330', '#3e2d20'] : ['#74a85a', '#8a6a4a', '#6c5038']); c.fillRect(X0 + 16, yg, W0 - 32, 24);
        c.fillStyle = DK ? '#6aa04e' : '#89c26b'; c.fillRect(X0 + 16, yg - 2, W0 - 32, 3);
        if (h0 <= 0) { txt(c, 'Polarnacht: Die Sonne geht nicht auf – keine Einstrahlung.', X0 + 30, yg - 30, '600 14px Segoe UI', MU()); return; }
        const hr = h0 * RAD, Lf = bb / Math.sin(hr), Lz = Math.min(Lf, W0 - 170), dx = Math.cos(hr), dy = Math.sin(hr), lb = Math.min(110, (yg - y - 30) / dy);
        c.save(); c.beginPath(); c.moveTo(xa - dx * lb, yg - dy * lb); c.lineTo(xa, yg); c.lineTo(xa + Lz, yg); c.lineTo(xa + Lz - dx * lb, yg - dy * lb); c.closePath(); c.clip();
        c.fillStyle = lg(c, xa - dx * lb, yg - dy * lb, xa, yg, [farbe.replace('A', '.1'), farbe.replace('A', '.75')]); c.fillRect(X0, y, W0, hh); c.restore();
        c.strokeStyle = '#f59e0b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xa - dx * lb, yg - dy * lb); c.lineTo(xa, yg); if (Lf <= Lz + 1) { c.moveTo(xa + Lf - dx * lb, yg - dy * lb); c.lineTo(xa + Lf, yg); } c.stroke();
        c.strokeStyle = '#f97316'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(xa, yg); c.lineTo(xa + Lz, yg); c.stroke(); c.lineCap = 'butt';
        c.strokeStyle = TX(); c.lineWidth = 1.2; c.beginPath(); c.arc(xa, yg, 34, -hr, 0); c.stroke(); txt(c, z0(h0) + '°', xa + 40, yg - 8 - Math.min(10, h0 / 6), '700 14px Segoe UI');
        txt(c, 'Fläche: ' + (Lf / bb < 9.95 ? z1(Lf / bb) : '> 10') + ' ×   ·   Energie je m²: ' + z0(Math.sin(hr) * 100) + ' %', X0 + 16, yg + 44, '600 14px Segoe UI', TX());
        if (Lf > Lz + 1) txt(c, '… sehr flach, Fläche noch größer', xa + Lz - 4, yg - 10, '13px Segoe UI', MU(), 'right'); };
      boden(118, 168, 90, 'Sonne senkrecht (90°): kleine, stark beheizte Fläche', 'rgba(255,220,120,A)');
      boden(306, 168, hS, `Bei ${Math.abs(phi)}° ${phi >= 0 ? 'N' : 'S'}: Sonnenhöhe mittags ${hS > 0 ? z0(hS) + '°' : 'unter dem Horizont'}`, 'rgba(255,170,80,A)');
      // Einstrahlung je m² mittags für verschiedene Breiten
      const by = 520; txt(c, 'Einstrahlung je m² zur Mittagszeit (senkrecht = 100 %)', X0 + 16, by, '700 14px Segoe UI');
      const BR = [90, 66.5, 50, 23.5, 0, -23.5, -50, -66.5, -90], bw = (W0 - 40) / BR.length, bh0 = 150, yb = by + 22 + bh0;
      c.strokeStyle = DK ? 'rgba(148,163,184,.3)' : 'rgba(100,116,139,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0 + 20, yb + .5); c.lineTo(X0 + W0 - 20, yb + .5); c.stroke();
      BR.forEach((la, i) => { const hh0 = 90 - Math.abs(la - eps), e = hh0 > 0 ? Math.sin(hh0 * RAD) : 0, x = X0 + 20 + i * bw + bw * .18, w = bw * .64, hb = e * bh0, an = Math.abs(la - phi) < 1;
        c.fillStyle = lg(c, x, 0, x + w, 0, an ? ['#fdba74', '#f97316', '#c2410c'] : ['#fde68a', '#f59e0b', '#b45309']); c.fillRect(x, yb - hb, w, hb);
        txt(c, z0(e * 100) + ' %', x + w / 2, yb - hb - 6, '600 12px Segoe UI', TX(), 'center');
        txt(c, (la ? String(Math.abs(la)).replace('.', ',') + '° ' + (la > 0 ? 'N' : 'S') : '0°'), x + w / 2, yb + 18, '12px Segoe UI', MU(), 'center'); });
    };
    const M_spitze = (c, x, y) => { c.fillStyle = DK ? 'rgba(253,224,71,.35)' : 'rgba(202,138,4,.4)'; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x - 8, y - 3); c.lineTo(x - 8, y + 3); c.closePath(); c.fill(); };
    const bandPfadP = (p, P, ob, un) => { for (let lo = -180; lo <= 180; lo += 2) { const [x, y] = P(lo, grenzLat(ob, lo)); lo === -180 ? p.moveTo(x, y) : p.lineTo(x, y); } for (let lo = 180; lo >= -180; lo -= 2) { const [x, y] = P(lo, grenzLat(un, lo)); p.lineTo(x, y); } p.closePath(); };

    // ----- Zeichenschleife -----
    v.loop(dt => { t += dt; const W = C.w, Hh = C.h; DK = L.dunkel(); c.clearRect(0, 0, W, Hh); L.mal.schemaFlaeche(c, W, Hh); /* Labor-Look T3 */ const u = Math.min(W / B, Hh / HO); G = { u, ox: (W - B * u) / 2, oy: (Hh - HO * u) / 2 };
      c.save(); c.translate(G.ox, G.oy); c.scale(u, u); c.textBaseline = 'alphabetic';
      if (S.teil === 'lesen') malLesen(); else if (S.teil === 'zeichnen') malZeichnen(); else if (S.k.sicht === 'karte') malKarte(); else malSonne();
      c.restore(); });

    // ----- Antippen und Ziehen -----
    const zuL = p => [(p.x - G.ox) / G.u, (p.y - G.oy) / G.u];
    const setzeWert = (i, ly) => { const Z = S.z, sk = zSkala(); if (!GEO) return;
      if (Z.modus === 'T') Z.T[i] = L.clamp(Math.round(GEO.tVon(ly)), sk[0], Math.min(sk[1], 50));
      else { const n = GEO.nVon(ly); Z.N[i] = L.clamp(n > 100 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5, 0, eqN(sk[1])); }
      Z.erg = null; Z.allesOk = false; S.sel = i; tabelleAktualisieren(); };
    let zieht = false;
    v.zeiger(C.cv, {
      down: p => { const [x, y] = zuL(p);
        if (S.teil === 'lesen') { if (!GEO) return; const i = GEO.monat(x, y); if (i < 0) { S.sel = -1; return; } S.sel = i; tippMonat(i); v.aktualisiere(); }
        else if (S.teil === 'zeichnen') { if (!GEO) return; const i = GEO.monat(x, y); if (i < 0 || y > GEO.py1 + 2) return; zieht = true; setzeWert(i, y); }
        else if (S.k.sicht === 'karte') tippKarte(x, y);
        else { if (Math.hypot(x - 400, y - 400) < 215 && x < 400) { const eps = JZ[S.k.jz][0]; S.k.breite = L.clamp(Math.round(eps + Math.asin(L.clamp((400 - y) / 215, -1, 1)) / RAD), -90, 90); S.k.breiten.add(S.k.breite); breiteRegler && breiteRegler.setze(S.k.breite); v.aktualisiere(); } } },
      move: p => { if (!zieht || S.teil !== 'zeichnen') return; const [x, y] = zuL(p); const i = GEO.monat(x, y); if (i >= 0) setzeWert(i, Math.min(y, GEO.py1)); },
      up: () => { if (zieht) { zieht = false; v.aktualisiere(); } } });
    const tippMonat = i => { const s = st(), Tm = Math.max(...s.T), Tn = Math.min(...s.T), key = S.st + ':' + S.auf;
      if (S.auf === 'warm') { if (s.T[i] >= Tm - .11) { S.geloest.add(key); ruck(`Richtig: Der wärmste Monat ist der ${MONL[i]} mit ${z1(s.T[i]).replace('-', '−')} °C.` + (s.lat < 0 ? ' Auf der Südhalbkugel ist dann Sommer!' : ''), true); } else ruck(`Im ${MONL[i]} sind es ${z1(s.T[i]).replace('-', '−')} °C. Suche den höchsten Punkt der roten Kurve.`, false); }
      else if (S.auf === 'kalt') { if (s.T[i] <= Tn + .11) { S.geloest.add(key); ruck(`Richtig: Der kälteste Monat ist der ${MONL[i]} mit ${z1(s.T[i]).replace('-', '−')} °C.`, true); } else ruck(`Im ${MONL[i]} sind es ${z1(s.T[i]).replace('-', '−')} °C. Suche den tiefsten Punkt der roten Kurve.`, false); }
      else if (S.auf === 'trocken' && !S.geloest.has(key)) { S.mark.has(i) ? S.mark.delete(i) : S.mark.add(i); S.rueck = null; } };
    const tippKarte = (x, y) => { const k = S.k;
      for (const [z, [lx, ly, w, hh]] of Object.entries(k.legende || {})) if (x >= lx && x <= lx + w && y >= ly && y <= ly + hh) { k.zone = z; k.st = null; S.zonenWahl.add(z); v.aktualisiere(); return; }
      if (!KP) return; for (const key of ST_LISTE) { const q = ST[key], [sx, sy] = KP.P(q.lon, Math.max(-84, q.lat)); if (Math.hypot(x - sx, y - sy) < 14) { k.st = key; k.zone = q.zone; S.zonenWahl.add(q.zone); v.aktualisiere(); return; } }
      const ll = KP.inv(x, y); if (ll) { k.zone = zoneAn(ll[0], ll[1]); k.st = null; S.zonenWahl.add(k.zone); v.aktualisiere(); } };

    // ----- Regler -----
    const reg = h('div', {}); let tabEl = null, eingaben = [], breiteRegler = null;
    const tabelleAktualisieren = () => { eingaben.forEach(([iT, iN], i) => { if (document.activeElement !== iT) iT.value = S.z.T[i] == null ? '' : String(S.z.T[i]).replace('.', ','); if (document.activeElement !== iN) iN.value = S.z.N[i] == null ? '' : String(S.z.N[i]); }); };
    const zahl = s => { const q = parseFloat(String(s).replace(',', '.').replace('−', '-')); return Number.isFinite(q) ? q : null; };
    const pruefeZeichnung = () => { const V = vorl(), Z = S.z; if (!V) { L.toast('Eigene Werte: keine Vorlage zum Vergleichen.'); return; }
      const fehler = new Set(), richtig = new Set(); let okT = 0, okN = 0;
      for (let i = 0; i < 12; i++) { const a = Z.T[i] != null && Math.abs(Z.T[i] - V.T[i]) <= .5, b = Z.N[i] != null && Math.abs(Z.N[i] - V.N[i]) <= (V.N[i] > 100 ? 10 : 5); okT += a; okN += b; (a && b ? richtig : fehler).add(i); }
      Z.erg = { okT, okN, fehler, richtig }; Z.allesOk = okT + okN === 24; L.toast(Z.allesOk ? 'Alles richtig gezeichnet!' : `${okT + okN} von 24 Werten richtig.`); };
    const pruefeJahr = (eM, eS) => { const Z = S.z, m = zahl(eM.value), s = zahl(eS.value); const Tq = Z.T.filter(q => q != null), Nq = Z.N.filter(q => q != null);
      if (Tq.length < 12 || Nq.length < 12) { Z.jahrRueck = { ok: false, text: 'Erst alle 12 Monate eintragen.' }; return; }
      const tm = r1(mittel(Z.T)), ns = summe(Z.N), okM = m != null && Math.abs(m - tm) <= .051, okS = s != null && Math.abs(s - ns) <= .5;
      Z.jahrOk = okM && okS; Z.jahrRueck = { ok: Z.jahrOk, text: Z.jahrOk ? `✔ Richtig: ${z1(tm).replace('-', '−')} °C und ${z0(ns)} mm – die Werte stehen jetzt oben rechts im Diagramm.` : (okM ? '✔ Mitteltemperatur stimmt. ' : '✘ Mitteltemperatur: noch einmal rechnen (Summe : 12). ') + (okS ? '✔ Niederschlag stimmt.' : '✘ Niederschlag: alle 12 Werte addieren.') }; };
    const zeigeReg = () => { reg.innerHTML = ''; eingaben = []; breiteRegler = null;
      if (S.teil === 'lesen') {
        reg.append(v.titel('Station'), v.wahl(ST_LISTE.map(k => [k, ST[k].name.replace(/ \(.*/, '')]), S.st, w => { S.st = w; S.sel = -1; S.mark.clear(); S.rueck = null; S.schw = 0; zeigeReg(); }),
          v.titel('Aufgabe'), v.wahl(AUFGABEN, S.auf, w => { S.auf = w; S.mark.clear(); S.rueck = null; zeigeReg(); }));
        if (S.auf === 'schw') { const s = st(), J = jahr(s);
          reg.append(v.stufen({ label: 'Jahresschwankung (°C)', min: 0, max: 70, step: .1, wert: S.schw, format: q => z1(q), einheit: '°C', onInput: q => { S.schw = q; } }),
            v.knopf('✔ Prüfen', () => { const soll = r1(J.max - J.min); if (Math.abs(S.schw - soll) < .051) { S.geloest.add(S.st + ':schw'); ruck(`Richtig: ${z1(J.max).replace('-', '−')} °C − (${z1(J.min).replace('-', '−')} °C) = ${z1(soll)} °C.` + (soll > 20 ? ' Große Schwankung: typisch für Landklima.' : soll < 5 ? ' Sehr kleine Schwankung: typisch für die Tropen.' : ''), true); } else ruck('Noch nicht: Lies den wärmsten und den kältesten Monat ab und rechne wärmster minus kältester Monat.', false); }, 'prim'),
            v.text('Bei Minusgraden aufpassen: 19 °C − (−6 °C) = 25 °C.')); }
        if (S.auf === 'trocken') reg.append(v.text('Monate im Diagramm antippen (noch einmal tippen nimmt die Markierung weg). Keine Trockenzeit? Dann nichts markieren und prüfen.'),
          h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', () => { const soll = aride(st()), ist = [...S.mark].sort((a, b) => a - b);
            if (soll.length === ist.length && soll.every((q, i) => q === ist[i])) { S.geloest.add(S.st + ':trocken'); ruck(soll.length ? `Richtig: arid sind ${soll.map(q => MONL[q]).join(', ')}.` : 'Richtig: Hier gibt es keinen ariden Monat – alle Monate sind humid.', true); }
            else { const zuviel = ist.filter(q => !soll.includes(q)).length, fehlt = soll.filter(q => !ist.includes(q)).length; ruck(`Noch nicht: ${fehlt ? fehlt + ' arider Monat fehlt' + (fehlt > 1 ? 'en' : '') : ''}${fehlt && zuviel ? ', ' : ''}${zuviel ? zuviel + ' Monat' + (zuviel > 1 ? 'e sind' : ' ist') + ' humid' : ''}. Vergleiche Säule und Kurve.`, false); } }, 'prim'), v.knopf('↺ Leeren', () => { S.mark.clear(); S.rueck = null; })));
        if (S.auf === 'zone') reg.append(v.wahl(ZONE_LISTE.map(z => [z, ZONEN[z].name]), null, w => { if (w === st().zone) { S.geloest.add(S.st + ':zone'); ruck(`Richtig: ${st().name} liegt in der ${ZONEN[w].name}.`, true); } else ruck(`Nicht ganz. Achte auf die Temperatur im wärmsten und kältesten Monat und auf die Lage (Breitengrad).`, false); }));
        reg.append(v.text('Klimadiagramme zeigen Mittelwerte über viele Jahre (meist 30 Jahre) – nicht das Wetter eines einzelnen Jahres. Werte gerundet.'));
      } else if (S.teil === 'zeichnen') {
        reg.append(v.titel('Vorlage'), v.wahl(ZEICHEN_LISTE.map(k => [k, ST[k].name]).concat([['frei', '✏️ eigene Werte']]), S.z.vk, w => { S.z.vk = w; S.z.T = Array(12).fill(null); S.z.N = Array(12).fill(null); S.z.erg = null; S.z.jahrOk = false; S.z.jahrRueck = null; S.z.allesOk = false; S.sel = -1; zeigeReg(); }),
          v.titel('Ziehen im Diagramm setzt'), v.wahl([['T', '🌡 Temperatur (Punkt)'], ['N', '🌧 Niederschlag (Säule)']], S.z.modus, w => { S.z.modus = w; }));
        const tab = h('table', { class: 'mw', style: { width: '100%' } }, h('tr', {}, h('th', {}, 'Monat'), h('th', {}, '°C'), h('th', {}, 'mm')));
        for (let i = 0; i < 12; i++) { const st0 = { width: '5.2em', fontSize: '17px', padding: '4px 6px' };
          const iT = h('input', { type: 'text', inputmode: 'decimal', style: st0, oninput: () => { S.z.T[i] = zahl(iT.value); S.z.erg = null; S.z.allesOk = false; S.sel = i; v.aktualisiere(); } });
          const iN = h('input', { type: 'text', inputmode: 'decimal', style: st0, oninput: () => { const q = zahl(iN.value); S.z.N[i] = q == null ? null : Math.max(0, q); S.z.erg = null; S.z.allesOk = false; S.sel = i; v.aktualisiere(); } });
          eingaben.push([iT, iN]); tab.append(h('tr', {}, h('td', {}, MONL[i]), h('td', {}, iT), h('td', {}, iN))); }
        const eM = h('input', { type: 'text', inputmode: 'decimal', placeholder: '°C', style: { width: '6em', fontSize: '17px', padding: '6px' }, value: S.z.jm, oninput: () => { S.z.jm = eM.value; } });
        const eS = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'mm', style: { width: '6em', fontSize: '17px', padding: '6px' }, value: S.z.js, oninput: () => { S.z.js = eS.value; } });
        reg.append(v.titel('Werte eintragen'), tab, h('div', { class: 'reihe' }, v.knopf('✔ Diagramm prüfen', pruefeZeichnung, 'prim'), v.knopf(S.z.geist ? '🙈 Vorlage ausblenden' : '👁 Vorlage einblenden', () => { S.z.geist = !S.z.geist; zeigeReg(); }), v.knopf('↺ Leeren', () => { S.z.T = Array(12).fill(null); S.z.N = Array(12).fill(null); S.z.erg = null; S.z.allesOk = false; tabelleAktualisieren(); })),
          v.titel('Jahreswerte berechnen'), h('div', { class: 'reihe' }, h('label', {}, 'Mittel ', eM), h('label', {}, 'Summe ', eS)), v.knopf('✔ Jahreswerte prüfen', () => pruefeJahr(eM, eS), 'prim'));
        tabelleAktualisieren();
      } else {
        reg.append(v.titel('Ansicht'), v.wahl([['karte', '🗺 Weltkarte der Klimazonen'], ['sonne', '☀️ Ursache: Einstrahlung']], S.k.sicht, w => { S.k.sicht = w; zeigeReg(); }));
        if (S.k.sicht === 'karte') reg.append(v.titel('Klimazone'), v.wahl(ZONE_LISTE.map(z => [z, ZONEN[z].name]), S.k.zone, w => { S.k.zone = w; S.k.st = null; S.zonenWahl.add(w); }),
          v.knopf('✖ Auswahl aufheben', () => { S.k.zone = null; S.k.st = null; zeigeReg(); }),
          v.text('Vereinfachte Gliederung für die Sekundarstufe I. In Wirklichkeit verlaufen die Grenzen nicht genau entlang der Breitenkreise: Meeresströmungen, Gebirge und die Lage im Kontinent verschieben sie.'));
        else { breiteRegler = v.slider({ label: 'Breitengrad des Bündels', min: -90, max: 90, step: 1, wert: S.k.breite, format: q => Math.abs(q) + '° ' + (q > 0 ? 'N' : q < 0 ? 'S' : ''), onInput: q => { S.k.breite = q; S.k.breiten.add(q); } });
          reg.append(v.titel('Jahreszeit'), v.wahl(Object.entries(JZ).map(([k, q]) => [k, q[1]]), S.k.jz, w => { S.k.jz = w; S.k.jzs.add(w); }),
            v.titel('Lichtbündel'), breiteRegler, h('div', { class: 'reihe' }, ...[[0, 'Äquator'], [52, 'Deutschland (52° N)'], [70, '70° N'], [90, 'Nordpol']].map(([q, n]) => v.knopf(n, () => { S.k.breite = q; S.k.breiten.add(q); breiteRegler.setze(q); }))),
            v.text('Oder die Erdkugel auf der Tagseite antippen. Beide Bündel sind gleich breit und bringen gleich viel Sonnenenergie. Trifft das Bündel flach auf, verteilt sich die Energie auf eine größere Fläche – jeder Quadratmeter wird weniger erwärmt.')); } } };
    v.regler.append(v.titel('Teil'), v.wahl([['lesen', '📊 Klimadiagramm lesen'], ['zeichnen', '✏️ Selbst zeichnen'], ['zonen', '🌍 Klimazonen der Erde']], S.teil, w => { S.teil = w; S.sel = -1; v.amObjektZu && v.amObjektZu(); zeigeReg(); }), reg);
    zeigeReg();

    v.schritte([
      { text: '<b>Klimadiagramm lesen:</b> Wähle Hannover. Tippe den <b>wärmsten</b> und den <b>kältesten Monat</b> an (Aufgabe wählen).', pruef: () => S.geloest.has('hannover:warm') && S.geloest.has('hannover:kalt') },
      { text: 'Bestimme die <b>Jahresschwankung</b> von Hannover und von Moskau. Wo ist sie größer? (Seeklima – Landklima)', pruef: () => S.geloest.has('hannover:schw') && S.geloest.has('moskau:schw') },
      { text: 'Markiere bei Rom oder Kairo die <b>Trockenzeit</b> (aride Monate: Säule unter der Kurve).', pruef: () => ['rom', 'kairo', 'kapstadt', 'nairobi'].some(q => S.geloest.has(q + ':trocken')) },
      { text: 'Ordne mindestens <b>drei Stationen ihrer Klimazone</b> zu – auch eine von der Südhalbkugel.', pruef: () => [...S.geloest].filter(q => q.endsWith(':zone')).length >= 3 },
      { text: '<b>Selbst zeichnen:</b> Übertrage die Werte einer Vorlage in das Diagramm (Tabelle oder Ziehen) und prüfe.', pruef: () => S.z.allesOk },
      { text: 'Berechne die <b>Jahresmitteltemperatur</b> und den <b>Jahresniederschlag</b> deiner Station.', pruef: () => S.z.jahrOk },
      { text: '<b>Klimazonen:</b> Tippe auf der Weltkarte alle fünf Klimazonen an und lies Merkmale und Vegetation.', pruef: () => S.zonenWahl.size === 5 },
      { text: '<b>Ursache:</b> Vergleiche die Lichtbündel am Äquator, bei 52° N und bei 70° N. Stelle auch den 21. Juni und den 21. Dezember ein.', pruef: () => [...S.k.breiten].some(q => Math.abs(q) <= 5) && [...S.k.breiten].some(q => q >= 45 && q <= 60) && [...S.k.breiten].some(q => q >= 65) && S.k.jzs.size >= 3 }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['Station', 'Klimazone', 'Jahresmittel', 'Schwankung', 'Niederschlag', 'aride Monate'], ST_LISTE.map(k => { const s = ST[k], J = jahr(s), a = aride(s);
        return [s.name.replace(/ \(.*/, ''), ZONEN[s.zone].name.replace(' Zone', ''), z1(J.tm).replace('-', '−') + ' °C', z1(J.max - J.min) + ' °C', z0(J.ns) + ' mm', a.length ? (a.length === 12 ? 'alle' : a.map(q => MON[q]).join(' ')) : '–']; })),
      v.merke('Wetter und Klima:', 'Wetter ist der Zustand der Luft an einem Ort zu einem bestimmten Zeitpunkt. Klima ist das durchschnittliche Wetter über viele Jahre (meist 30 Jahre). Ein Klimadiagramm zeigt deshalb Mittelwerte.'),
      v.merke('Klimadiagramm lesen:', 'Rote Kurve: Monatsmittel der Temperatur (linke Achse, °C). Blaue Säulen: Niederschlag im Monat (rechte Achse, mm). 10 °C entsprechen 20 mm. Ist die Säule höher als die Kurve, ist der Monat humid (feucht), ist sie niedriger, ist er arid (trocken). Jahresschwankung = wärmster minus kältester Monat.'),
      v.merke('See- und Landklima:', 'Am Meer sind die Winter mild und die Sommer kühl (kleine Jahresschwankung, z. B. Bremen). Im Inneren der Kontinente sind die Winter kalt und die Sommer warm (große Jahresschwankung, z. B. Moskau, Jakutsk).'),
      v.merke('Klimazonen:', 'Die Klimazonen liegen wie Gürtel um die Erde: tropische, subtropische, gemäßigte, subpolare und polare Zone. Auf der Südhalbkugel wiederholen sie sich, dort sind die Jahreszeiten vertauscht.'),
      v.merke('Ursache:', 'Die Erde ist eine Kugel. Am Äquator treffen die Sonnenstrahlen mittags steil auf: Ein Lichtbündel erwärmt eine kleine Fläche stark. Zu den Polen hin treffen sie immer flacher auf, dieselbe Energie verteilt sich auf eine größere Fläche – es wird kälter. Weil die Erdachse um 23,5° geneigt ist, steht die Sonne im Lauf des Jahres zwischen den Wendekreisen senkrecht: So entstehen die Jahreszeiten.')]);
    v.intern = { S, zustand: () => ({ teil: S.teil, st: S.st, auf: S.auf, geloest: [...S.geloest], z: { T: S.z.T.slice(), N: S.z.N.slice(), erg: S.z.erg && [S.z.erg.okT, S.z.erg.okN], jahrOk: S.z.jahrOk }, k: { sicht: S.k.sicht, zone: S.k.zone, jz: S.k.jz, breite: S.k.breite } }),
      setze: o => { if (o.teil) S.teil = o.teil; if (o.st) S.st = o.st; if (o.auf) S.auf = o.auf; if (o.sel != null) S.sel = o.sel; if (o.vk) { S.z.vk = o.vk; S.z.T = Array(12).fill(null); S.z.N = Array(12).fill(null); }
        if (o.fuelle) { const V = vorl(); if (V) { S.z.T = V.T.slice(); S.z.N = V.N.slice(); if (o.fuelle === 'fehler') { S.z.T[3] += 3; S.z.N[7] += 20; } } }
        if (o.pruefen) pruefeZeichnung(); if (o.geist != null) S.z.geist = !!o.geist; if (o.modus) S.z.modus = o.modus;
        if (o.sicht) S.k.sicht = o.sicht; if (o.zone !== undefined) { S.k.zone = o.zone; if (o.zone) S.zonenWahl.add(o.zone); } if (o.station !== undefined) S.k.st = o.station; if (o.jz) S.k.jz = o.jz; if (o.breite != null) S.k.breite = o.breite;
        if (o.mark) S.mark = new Set(o.mark); if (o.tipp != null) { S.sel = o.tipp; tippMonat(o.tipp); }
        zeigeReg(); } };
  }
});
})();
