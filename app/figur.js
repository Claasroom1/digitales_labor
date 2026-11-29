// Digitales Labor – Figuren-Zeichner: Jugendliche, plastisch modelliert (eigene Zeichnung, Canvas 2D)
// L.mal.figur(c, x, y, s, optionen) zeichnet eine Person in Dreiviertelansicht: x = Körpermitte, y = Fußboden, s = Pixel pro 10 cm
// (eine Person ist etwa 16,5 Einheiten = 1,65 m groß, der Kopf ist rund 1/7 der Körperhöhe).
// Gliedmaßen sind gefüllte, sich verjüngende Formen mit Ellbogen und Knie (Zwei-Gelenk-Kinematik: Hand- und Fußziele werden vorgegeben).
// Jedes Körperteil bekommt einen Verlauf quer zur Achse (Rundung); das Licht kommt im Bild immer von links oben (auch bei gespiegelten Figuren), Schatten fallen nach rechts unten.
// Dazu: Faltenwurf, Schlagschatten des Arms auf dem Rumpf, Schatten unter Kinn und Haaren, Gesicht mit Nase, Lippen, Augen mit Lid und
// Glanzpunkt, Ohr, Haare mit Strähnen und Glanz, Hände mit einzelnen Fingern, Sportschuhe mit Sohle und Schnürung, Kontaktschatten.
// Kein shadowBlur, keine Filter. Detailstufen nach der Größe am Bildschirm (Gelenkfalten, Nägel, weiche Gesichtsschattierung, Steppnähte nur bei großen Figuren) – schnell genug für jedes Bild.
//
// Optionen (alle freiwillig):
//   blick: 1 | -1          Blickrichtung nach rechts / links (die Figur wird gespiegelt)
//   groesse: 1             Maßstab der Person (0.9 … 1.1), bau: 1 Körperbau (0.88 schmal … 1.18 kräftig)
//   haut: 'hell' | 'mittel' | 'oliv' | 'braun' | 'dunkel' | '#rrggbb'
//   haare: 'kurz' | 'seite' | 'locken' | 'lang' | 'zopf' | 'dutt' | 'bob' | 'kopftuch' | 'glatze'
//   haarFarbe: 'schwarz' | 'dunkelbraun' | 'braun' | 'hellbraun' | 'blond' | 'rot' | '#rrggbb';  tuch: Farbe des Kopftuchs;  haargummi: Farbe
//   wehen: Zahl            Ausschlag langer Haare/Zopf in Einheiten (z. B. Math.sin(zeit * 3) * .2)
//   kleidung: 'tshirt' | 'hoodie' | 'hemd' | 'pulli';  aermel: 'kurz' | 'lang' | 'gekrempelt';  streifen: true (Ringel)
//   farbe: Oberteil, hose: Hose, schuh: Schuh, sohle: Sohle (jeweils '#rrggbb')
//   neigung: Rumpf nach vorn geneigt (Bogenmaß), kopfNeig: Kopf nicken (Bogenmaß)
//   stand: 'v' | 'h'       Standbein: vorderes (dem Betrachter näheres) oder hinteres Bein
//   fussV, fussH: [x, hoehe] Fußposition in Einheiten relativ zur Körpermitte (x in Blickrichtung positiv)
//   armV, armH: [px, py]   Ziel der Hand (Griffpunkt) in Bildschirm-Pixeln; armV = Arm vor dem Körper, armH = Arm hinter dem Körper
//   handWV, handWH: Winkel der Hand (Bogenmaß im Bild der nach rechts blickenden Figur: 0 = nach vorn, π/2 = nach unten)
//   handV, handH: (ohne Angabe: hängender Arm 'ruhe', gestellter Arm 'offen') 'ruhe' / 'locker' (Handrücken, Finger geschlossen und locker gebeugt, Daumen vorn) | 'offen' (gestreckte Finger, Daumen abgespreizt) | 'faust' | 'griff' (Faustgriff um einen Stiel quer zur Hand) | 'flach' (flache Hand, Handfläche bei +y) | 'stoss' (wie flach)
//   ellbogenV, ellbogenH: 1 (natürliche Beugung, Standard) | -1 (nur für Sonderfälle; anatomisch meist falsch)
//   halteV, halteH: (c, w) => …  zeichnet einen Gegenstand im Koordinatensystem der Hand (w = tatsächlicher Handwinkel; c.rotate(-w) richtet den Gegenstand am Bild aus) (Einheit 10 cm, Handgelenk im Ursprung,
//                           x zeigt zu den Fingern, Griffpunkt bei (0.45, 0)) – wird VOR der Hand gezeichnet (Finger liegen darüber)
//   handschuh: '#rrggbb'   Arbeitshandschuhe in dieser Farbe
//   brille: true | '#rrggbb' Schutzbrille (Farbe des Bügels);  kopfhoerer: true | '#rrggbb'  Kopfhörer
//   mund: 'laecheln' | 'offen' | 'neutral';  augen: '#rrggbb' Augenfarbe (sonst braun)
//   lauf: 0 … 1            Laufzyklus (Phase); Arme schwingen mit, solange kein armV/armH angegeben ist
//   rennen: 0 … 1          (neu, nur mit lauf) Laufschritt statt Gehschritt: Flugphase, längerer Schritt mit Kniehub, Arme rechtwinklig gebeugt; 0 = Trab, 1 = Sprint
//   schatten: false        Bodenschatten weglassen
//   licht: 0.5 … 1         Helligkeit der ganzen Figur (z. B. 0.8 im dunklen Design, damit sie nicht aus dem Bild leuchtet)
// Rückgabe: { kopf: [px, py], kopfR, scheitel, handV: [px, py], handH: [px, py] } in Bildschirm-Pixeln (für Trefferflächen und Gegenstände).
'use strict';
(function () {
const M = L.mal, PI = Math.PI, cos = Math.cos, sin = Math.sin;
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const ton = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = w => Math.round(t > 0 ? w + (255 - w) * t : w * (1 + t)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }; /* #rrggbb heller (t > 0) oder dunkler (t < 0) */
const misch = (a, b, t) => { const p = rgb(a), q = rgb(b), f = i => Math.round(p[i] + (q[i] - p[i]) * t); return '#' + ((1 << 24) + (f(0) << 16) + (f(1) << 8) + f(2)).toString(16).slice(1); }; /* zwei Farben mischen, Ergebnis #rrggbb */
const HAUT = { hell: '#f6cfae', mittel: '#e8b48a', oliv: '#d19a6c', braun: '#a8714b', dunkel: '#7a4d34' };
const HAAR = { schwarz: '#221d21', dunkelbraun: '#3d2a22', braun: '#6b4429', hellbraun: '#96683c', blond: '#dcb062', rot: '#b65a2c' };
const wahl = (tab, w, std) => (w && w[0] === '#') ? w : (tab[w] || tab[std]);
const grenze = (w, a, b) => Math.max(a, Math.min(b, w));
// Farbstufen eines Materials: D = tiefer Schatten, S = Schatten, B = Grundton, H = Licht, G = Glanz. Schatten werden etwas kühler, li = Helligkeit der Figur.
const stufe = (hex, t, li, warm) => { const p = rgb(hex), k = t < 0 ? -t : 0, f = (w, m) => Math.round(grenze((t > 0 ? w + (255 - w) * t : w * (1 + t) * m) * li, 0, 255));
  return warm ? `rgb(${f(p[0], 1 + k * .12)},${f(p[1], 1 - k * .1)},${f(p[2], 1 - k * .06)})` : `rgb(${f(p[0], 1 - k * .08)},${f(p[1], 1 - k * .03)},${f(p[2], 1 + k * .1)})`; };
const PAL = new Map();
const farben = (hex, li = 1, warm = false) => { const key = hex + li + warm; let p = PAL.get(key);
  if (!p) { if (PAL.size > 600) PAL.clear(); p = { D: stufe(hex, -.46, li, warm), S: stufe(hex, -.24, li, warm), B: stufe(hex, 0, li, warm), H: stufe(hex, .15, li, warm), G: stufe(hex, .36, li, warm), N: warm ? stufe(misch(hex, '#f2dcd6', .5), .04, li, warm) : null }; PAL.set(key, p); } return p; }; /* N = Fingernagel (nur bei Haut) */
const hellig = hex => { const p = rgb(hex); return (p[0] * .3 + p[1] * .59 + p[2] * .11) / 255; };
let LX = -.6, LY = -.8; /* Lichtrichtung in den Figurkoordinaten; das Licht kommt im Bild immer von links oben (bei gespiegelter Figur wird LX umgedreht) */

// sich verjüngende Kapsel zwischen zwei Gelenken (Grundform aller Gliedmaßen)
const kapsel = (c, x1, y1, r1, x2, y2, r2) => { const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.arc(x1, y1, r1, a + PI / 2, a - PI / 2); c.arc(x2, y2, r2, a - PI / 2, a + PI / 2); c.closePath(); };
// wie Kapsel, aber am zweiten Gelenk gerade abgeschnitten (Hosenbein, Ärmel)
const rohr = (c, x1, y1, r1, x2, y2, r2) => { const a = Math.atan2(y2 - y1, x2 - x1), nx = cos(a + PI / 2), ny = sin(a + PI / 2); c.beginPath(); c.arc(x1, y1, r1, a + PI / 2, a - PI / 2); c.lineTo(x2 - nx * r2, y2 - ny * r2); c.lineTo(x2 + nx * r2, y2 + ny * r2); c.closePath(); };
// Verlauf quer zur Achse eines Glieds: Schattenkante – Grundton – Licht – Grundton (wirkt wie ein runder Körper)
const quer = (c, x1, y1, x2, y2, r, p) => { let nx = y1 - y2, ny = x2 - x1; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * LX + ny * LY < 0) { nx = -nx; ny = -ny; }
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, g = c.createLinearGradient(mx - nx * r, my - ny * r, mx + nx * r, my + ny * r);
  g.addColorStop(0, p.D); g.addColorStop(.3, p.S); g.addColorStop(.66, p.B); g.addColorStop(.86, p.H); g.addColorStop(1, p.B); return g; };
const glied = (c, x1, y1, r1, x2, y2, r2, p, flach) => { c.fillStyle = quer(c, x1, y1, x2, y2, Math.max(r1, r2), p); (flach ? rohr : kapsel)(c, x1, y1, r1, x2, y2, r2); c.fill(); };
// Zwei-Gelenk-Kinematik: liefert [Gelenk x, y, Ende x, y]; beuge = 1 oder −1 (Seite, zu der das Gelenk ausweicht).
// minW = kleinster Innenwinkel im Gelenk (Grenze der Beugung: Ellbogen etwa 145°, Knie etwa 155° Beugung); gestreckt höchstens bis 180° (keine Überstreckung).
const gelenk = (ax, ay, zx, zy, l1, l2, beuge, minW = .1) => {
  let dx = zx - ax, dy = zy - ay, d = Math.hypot(dx, dy) || .001; const max = l1 + l2 - .02, min = Math.max(Math.abs(l1 - l2) + .02, Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * cos(minW)));
  if (d > max || d < min) { const n = grenze(d, min, max); zx = ax + dx / d * n; zy = ay + dy / d * n; d = n; }
  const a = Math.atan2(zy - ay, zx - ax), w = Math.acos(grenze((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + cos(a + beuge * w) * l1, ay + sin(a + beuge * w) * l1, zx, zy];
};
const linie = (c, pkt, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(pkt[0], pkt[1]); for (let i = 2; i < pkt.length; i += 2) c.lineTo(pkt[i], pkt[i + 1]); c.stroke(); };
const bogen = (c, x1, y1, kx, ky, x2, y2, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(kx, ky, x2, y2); c.stroke(); };
// viele Bögen [x1, y1, kx, ky, x2, y2] in einem Zug (Strähnen, Falten); dx verschiebt die Enden (wehende Haare)
const boegen = (c, liste, f, b, dx = 0) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); for (const q of liste) { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2] + dx * .5, q[3], q[4] + dx, q[5]); } c.stroke(); };
// weicher Farbfleck (radialer Verlauf bis zur Transparenz): Schattierung ohne harte Kanten, z. B. im Gesicht; w = Drehung
const RGBA = new Map();
const zuRgba = (f, a) => { const k = f + a; let r = RGBA.get(k); if (!r) { if (RGBA.size > 500) RGBA.clear(); const m = f[0] === '#' ? rgb(f) : f.match(/\d+/g).map(Number); r = `rgba(${m[0]},${m[1]},${m[2]},${a})`; RGBA.set(k, r); } return r; };
const weich = (c, x, y, rx, ry, f, a, w = 0) => { c.save(); c.translate(x, y); if (w) c.rotate(w); c.scale(rx, ry); const v = c.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, zuRgba(f, a)); v.addColorStop(1, zuRgba(f, 0)); c.fillStyle = v; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
// Haarsträhnen als spitz zulaufende Flächen [x1, y1, kx, ky, x2, y2]: am Ansatz w breit, über (kx, ky) zur Spitze; dx verschiebt die Spitzen (wehende Haare). Alle in einem Pfad.
const straehnen = (c, liste, w, dx = 0) => { c.beginPath(); for (const q of liste) { const x1 = q[0], y1 = q[1], kx = q[2] + dx * .5, ky = q[3], x2 = q[4] + dx, y2 = q[5]; let nx = y1 - ky, ny = kx - x1; const l = Math.hypot(nx, ny) || 1; nx = nx / l * w; ny = ny / l * w;
  c.moveTo(x1 + nx, y1 + ny); c.quadraticCurveTo(kx + nx * .6, ky + ny * .6, x2, y2); c.quadraticCurveTo(kx - nx * .6, ky - ny * .6, x1 - nx, y1 - ny); c.closePath(); } c.fill(); };
// Locken: feste, einmal berechnete Lage der Ringel (Pseudozufall, damit nichts flackert) – auf dem Oberkopf und an der Seite bis zum Nacken, nicht auf der Stirn
const LOCKEN = (() => { const r = [], z = s => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; r.length < 52 && i < 600; i++) { const px = -1.2 + z(i + 1) * 2.2, py = -1.62 + z(i + 7.3) * 2.2, e = ((px + .12) / 1.02) ** 2 + ((py + .78) / .74) ** 2, sd = ((px + .82) / .3) ** 2 + ((py - .02) / .48) ** 2;
    if ((e < 1 && (py < -.86 || px < -.4)) || sd < 1) r.push([px, py, .055 + z(i + 3.1) * .05, z(i + 5.7) * 6.28]); } return r; })();
// Umriss der Lockenfrisur: unregelmäßige Wölbungen (Pseudozufall) außen, kleine Bögen am Haaransatz
const LOCKEN_RAND = (() => { const P = [[.92, -.38], [1.02, -.72], [.86, -1.1], [.5, -1.42], [.02, -1.56], [-.48, -1.48], [-.92, -1.2], [-1.16, -.76], [-1.18, -.28], [-1.06, .18], [-.86, .52], [-.66, .5], [-.56, .2], [-.46, -.1], [-.38, -.3], [-.2, -.6], [.1, -.74], [.4, -.76], [.66, -.66]];
  const z = s => { const v = Math.sin(s * 91.7) * 23421.631; return v - Math.floor(v); }, seg = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], aussen = i < 11, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; /* (−dy, dx) zeigt nach außen */
    for (let k = 0; k < 2; k++) { const mx = a[0] + dx * (k + .5) / 2, my = a[1] + dy * (k + .5) / 2, h = (aussen ? .09 : .04) + z(i * 2 + k) * (aussen ? .1 : .04);
      seg.push([mx - dy / d * h, my + dx / d * h, a[0] + dx * (k + 1) / 2, a[1] + dy * (k + 1) / 2]); } }
  return { start: P[0], seg }; })();
const SCHATTEN = 'rgba(12,18,34,.15)', FALTE = 'rgba(10,16,32,.12)', KANTE = 'rgba(255,255,255,.1)';

// ----- Hände -----
// Teilpfad einer Kapsel (ohne beginPath): viele Glieder werden in einem Zug gefüllt (schnell, keine Nähte zwischen den Gliedern)
const kap = (c, x1, y1, r1, x2, y2, r2) => { const a = Math.atan2(y2 - y1, x2 - x1); c.moveTo(x1 + cos(a + PI / 2) * r1, y1 + sin(a + PI / 2) * r1); c.arc(x1, y1, r1, a + PI / 2, a - PI / 2); c.arc(x2, y2, r2, a - PI / 2, a + PI / 2); c.closePath(); };
// Gelenkpunkte eines Fingers: Start (x, y), Richtung a, Gliedlängen l[], Beugung in jedem Gelenk k[] (Bogenmaß, positiv = zur +y-Seite)
const glieder = (x, y, a, l, k) => { const pt = [[x, y]]; let w = a; for (let i = 0; i < l.length; i++) { w += k[i]; const q = pt[i]; pt.push([q[0] + cos(w) * l[i], q[1] + sin(w) * l[i]]); } return pt; };
// Fingermaße einer Jugendlichen-Hand (Einheit 10 cm): Grund-, Mittel-, Endglied; Radien an Grundgelenk, Mittelgelenk, Endgelenk, Kuppe.
// Mittelfinger am längsten, Ringfinger etwas länger als Zeigefinger, kleiner Finger reicht etwa bis zum Endgelenk des Ringfingers.
const FI = [[[.4, .245, .2], [.086, .077, .066, .05]], [[.45, .28, .21], [.09, .08, .069, .052]], [[.42, .265, .205], [.085, .075, .065, .049]], [[.33, .195, .18], [.073, .064, .056, .043]]];
const DAUMEN = [[.4, .3, .25], [.125, .1, .088, .064]]; /* Mittelhandknochen, Grundglied, Endglied (der Daumen hat nur zwei Glieder) */
// Finger zeichnen: Kontur, Schattenseite, zum Licht verschobener Grundton, schmale Lichtkante, Gelenkfalten, Nagel.
// HL = { lx, ly, f, n }: Licht in Handkoordinaten, Detailstufe f (0 klein, 1 mittel, 2 groß), n = false: keine Nägel (Handschuh).
// o.seite = ±1: Finger von der Seite gesehen (Nagel und Streckfalten an dieser Kante), sonst Aufsicht auf den Fingerrücken. o.ab: so viele Glieder am Anfang weglassen (liegen in der Hand).
const finger = (c, pt, rr, p, HL, o = {}) => {
  const n = pt.length - 1, lx = HL.lx, ly = HL.ly, a0 = o.ab || 0;
  const zug = (k, add, ox, oy) => { c.beginPath(); for (let i = a0; i < n; i++) kap(c, pt[i][0] + ox * rr[i], pt[i][1] + oy * rr[i], rr[i] * k + add, pt[i + 1][0] + ox * rr[i + 1], pt[i + 1][1] + oy * rr[i + 1], rr[i + 1] * k + add); c.fill(); };
  /* o.ansatz: der Finger wächst aus der Hand heraus – um den Startpunkt keine Kontur (Radius = ansatz × Gliedradius) */
  if (o.ansatz) { const q = pt[a0], r = rr[a0] * o.ansatz; c.save(); c.beginPath(); c.rect(q[0] - 9, q[1] - 9, 18, 18); c.arc(q[0], q[1], r, 0, 7, true); c.clip(); }
  c.globalAlpha = HL.f > 1 ? .55 : .8; c.fillStyle = p.D; zug(1, HL.f > 1 ? .01 : .014, 0, 0); c.globalAlpha = 1;
  if (o.ansatz) c.restore();
  c.fillStyle = o.grund || p.S; zug(1, 0, 0, 0);
  if (HL.f < 1) return pt[n];
  if (HL.f > 1) { /* große Hände: weicher Übergang vom Schatten zum Licht in mehreren durchscheinenden Schichten (keine harten Bänder) */
    const hb = o.hell || p.B; for (let t = 0; t < 4; t++) { c.globalAlpha = t ? .5 : .7; c.fillStyle = hb; zug(.92 - t * .1, 0, lx * (.04 + t * .07), ly * (.04 + t * .07)); }
    if (!o.matt) for (let t = 0; t < 3; t++) { c.globalAlpha = .22; c.fillStyle = p.H; zug(.5 - t * .12, 0, lx * (.36 + t * .08), ly * (.36 + t * .08)); }
    c.globalAlpha = 1; }
  else { c.fillStyle = o.hell || p.B; zug(.72, 0, lx * .26, ly * .26);
    if (!o.matt) { c.globalAlpha = .55; c.fillStyle = p.H; zug(.3, 0, lx * .52, ly * .52); c.globalAlpha = 1; } }
  const ri = i => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  if (HL.f > 1 && o.falten !== false) { /* Gelenkfalten: auf dem Fingerrücken kleine Querbögen über Mittel- und Endgelenk; von der Seite Kerben an Streck- und Beugeseite */
    c.strokeStyle = p.D; c.lineWidth = .012; c.globalAlpha = .32; c.beginPath();
    for (let i = Math.max(1, a0 + 1); i < n; i++) { const [dx, dy] = ri(i), r = rr[i], gx = pt[i][0], gy = pt[i][1];
      if (o.seite) { const s = o.seite, nx = -dy * s, ny = dx * s;
        for (const z of [-.02, .02]) { c.moveTo(gx + nx * r + dx * z, gy + ny * r + dy * z); c.lineTo(gx + nx * r * .66 + dx * z * .5, gy + ny * r * .66 + dy * z * .5); }
        c.moveTo(gx - nx * r, gy - ny * r); c.lineTo(gx - nx * r * .55 + dx * .03, gy - ny * r * .55 + dy * .03); }
      else { const m = i === 1 ? 3 : 2; for (let j = 0; j < m; j++) { const e = j - (m - 1) / 2, cx = gx + dx * e * .024, cy = gy + dy * e * .024, w = r * (.5 - Math.abs(e) * .12);
        c.moveTo(cx - dy * w, cy + dx * w); c.quadraticCurveTo(cx + dx * .018, cy + dy * .018, cx + dy * w, cy - dx * w); } } }
    c.stroke(); c.globalAlpha = 1; }
  if (o.nagel !== false && HL.n !== false && p.N) { const [dx, dy] = ri(n), r = rr[n - 1] * .45 + rr[n] * .55, tx = pt[n][0], ty = pt[n][1], a = Math.atan2(dy, dx);
    if (o.seite) { const s = o.seite, cx = tx - dx * r * .85 - dy * s * r * .76, cy = ty - dy * r * .85 + dx * s * r * .76; /* Nagel von der Seite: schmale Platte auf der Streckseite */
      c.fillStyle = p.N; c.beginPath(); c.ellipse(cx, cy, r * 1.0, r * .22, a, 0, 7); c.fill(); }
    else { const cx = tx - dx * r * .72, cy = ty - dy * r * .72;
      c.globalAlpha = .7; c.fillStyle = p.S; c.beginPath(); c.ellipse(cx - dx * .012, cy - dy * .012, r * .96, r * .74, a, 0, 7); c.fill(); c.globalAlpha = 1; /* Nagelwall */
      c.fillStyle = p.N; c.beginPath(); c.ellipse(cx, cy, r * .84, r * .6, a, 0, 7); c.fill();
      if (HL.f > 1) { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(cx + dx * r * .6, cy + dy * r * .6, r * .18, r * .5, a, 0, 7); c.fill(); /* freier Nagelrand */
        c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(cx + lx * r * .2, cy + ly * r * .2, r * .34, r * .1, a, 0, 7); c.fill(); } } } /* Glanz */
  return pt[n];
};
// Faust um einen Kugelgriff (Hebelknauf), von der Daumenseite gesehen: Handrücken oben (−y), Handfläche unten (+y), Daumen zum Betrachter.
// Die Kugel (Mittelpunkt KUGEL[0|1], Radius KUGEL[2]) liegt in der Hohlhand; der Zeigefinger legt sich vorn um sie, Mittel-, Ring- und kleiner Finger
// umgreifen sie gestaffelt dahinter und darunter (ihre Spitzen schauen unter der Kugel hervor), der Daumen liegt vorn quer über der Kugel.
// HL.obj(c) zeichnet die Kugel (oder einen anderen Griff) zwischen den hinteren Fingern und Handfläche/Zeigefinger/Daumen.
const KUGEL = [.95, .2, .27];
const handKugel = (c, p, HL, umriss) => {
  const f = HL.f, lx = HL.lx, ly = HL.ly, s = f > 1 ? 1 : 0;
  const fern = { grund: p.D, hell: p.S, matt: true, seite: -1, nagel: false }, mitte = { grund: p.S, hell: p.B, matt: true, seite: -1, nagel: false };
  /* kleiner Finger und Ringfinger: liegen hinten, stark gebeugt; nur ihre Mittelglieder schauen unter der Kugel hervor, die Spitzen stecken in der Hohlhand */
  finger(c, [[.6, .08], [.9, .2], [1.0, .42], [.82, .5]], [.085, .074, .064, .05], p, HL, fern);
  finger(c, [[.7, .0], [1.06, .1], [1.17, .37], [.97, .5]], [.092, .081, .07, .053], p, HL, fern);
  if (HL.obj) { c.save(); HL.obj(c); c.restore(); }
  /* Mittelfinger: der längste Finger greift am weitesten um die Kugel und schaut vorn hinter dem Zeigefinger hervor */
  finger(c, [[.78, -.07], [1.24, .0], [1.37, .27], [1.22, .46]], [.1, .088, .076, .057], p, HL, mitte);
  /* Mittelhand mit Daumenballen und Daumen-Grundglied in einem Umriss: Handrücken oben, unten Daumenballen; am Handgelenk ohne Kante in den Unterarm */
  const form = z => { const m = z ? c.moveTo : c.lineTo; c.moveTo(-.15, .24); m.call(c, -.15, -.24); c.bezierCurveTo(.05, -.27, .3, -.29, .74, -.215);
    c.quadraticCurveTo(.88, -.19, .92, -.11); m.call(c, .84, .07); c.quadraticCurveTo(.66, .14, .6, .22); c.quadraticCurveTo(.72, .27, .84, .3);
    c.quadraticCurveTo(.92, .34, .9, .42); c.quadraticCurveTo(.87, .49, .8, .49); c.quadraticCurveTo(.66, .48, .54, .47);
    c.bezierCurveTo(.44, .5, .26, .48, .14, .4); c.bezierCurveTo(.04, .34, -.04, .27, -.15, .24); };
  umriss(form, .4, 0, .45);
  if (f >= 1) { c.save(); c.beginPath(); form(false); c.clip();
    weich(c, .3, .46, .4, .08, p.D, .4, .12); /* Unterseite des Daumenballens im Schatten */
    weich(c, .42, -.19, .5, .07, p.G, .55, -.03); /* Licht auf dem Handrücken */
    weich(c, .34, .27, .26, .11, p.H, .5, .25); /* Daumenballen gewölbt */
    weich(c, .7, .31, .16, .045, p.G, .45, .2); /* Lichtkante auf dem Daumen-Grundglied */
    weich(c, .72, .12, .16, .1, p.D, .35, .3); /* Mulde zwischen Daumen und Zeigefinger */
    if (s) { weich(c, .03, -.06, .14, .26, p.S, .3); weich(c, .05, -.19, .06, .04, p.H, .5); /* Handgelenk: Übergang zum Unterarm, Griffelfortsatz der Speiche */
      c.globalAlpha = .2; c.strokeStyle = p.H; c.lineWidth = .032; c.beginPath(); c.moveTo(.06, -.19); c.quadraticCurveTo(.42, -.25, .76, -.19); c.stroke(); /* Strecksehne des Zeigefingers */
      c.globalAlpha = .16; c.strokeStyle = p.D; c.lineWidth = .02; c.beginPath(); c.moveTo(.08, -.07); c.bezierCurveTo(.24, -.15, .36, -.08, .52, -.15); c.stroke(); /* Handrückenvene */
      c.globalAlpha = .25; c.lineWidth = .013; c.beginPath(); c.moveTo(.5, .26); c.quadraticCurveTo(.47, .36, .52, .45); c.moveTo(.1, .22); c.quadraticCurveTo(.2, .33, .36, .38); c.stroke(); c.globalAlpha = 1; } /* Falte am Daumengrundgelenk, Hautfalte am Ballen */
    c.restore(); }
  /* Zeigefinger: Grundglied nach vorn, Mittelglied abwärts um die Kugel, Endglied zurück; Gelenkfalten und Nagel an der Außenseite */
  finger(c, [[.79, -.115], [1.19, -.045], [1.31, .21], [1.19, .4]], [.1, .088, .075, .057], p, HL, { seite: -1, ansatz: 1.25 });
  if (f >= 1) { weich(c, .86, -.17, .1, .07, p.G, .55, .3); /* Knöchel des Zeigefingers (Kopf des Mittelhandknochens) */
    weich(c, 1.24, -.06, .08, .06, p.G, .45, .6); weich(c, 1.34, .2, .05, .07, p.H, .4); /* Mittel- und Endgelenk treten hervor */
    if (s) { weich(c, 1.25, -.07, .04, .035, 'rgb(200,100,88)', .2); weich(c, 1.13, .1, .09, .12, p.D, .3); } } /* gerötete Haut über dem Mittelgelenk; Schatten in der Beuge */
  /* Daumen-Endglied quer über der Kugel, Nagel zum Betrachter */
  finger(c, [[.83, .39], [1.06, .36]], [.088, .066], p, HL, { ansatz: 1.05 });
  if (s) { c.globalAlpha = .3; c.strokeStyle = p.D; c.lineWidth = .013; c.beginPath(); c.moveTo(.86, .31); c.quadraticCurveTo(.845, .39, .87, .47); c.moveTo(.885, .315); c.quadraticCurveTo(.87, .39, .895, .465); c.stroke(); c.globalAlpha = 1; } /* Falten am Daumen-Endgelenk */
};
// Hand im Koordinatensystem des Handgelenks (x zeigt zu den Fingern, Daumen bei −y); Maße einer Jugendlichen-Hand: Mittelhand 9 cm, Mittelfinger 9,4 cm, Hand 8 cm breit.
//   'ruhe' / 'locker' = Ruhehaltung von der Daumenseite (Finger locker gebeugt, gestaffelt; Daumen liegt vor dem Zeigefinger)
//   'offen' = Aufsicht auf den Handrücken, Finger gestreckt und leicht gespreizt, Daumen abgespreizt
//   'faust' / 'griff' = Aufsicht auf die Faust: Knöchelreihe, eingeschlagene Grundglieder, Daumen über Zeige- und Mittelfinger (ein Stiel läuft quer durch die Hand, entlang y)
//   'flach' / 'stoss' = flache Hand von der Daumenseite (Handfläche bei +y: liegt auf / drückt gegen etwas)
// p = Farbstufen (Haut oder Handschuh), HL = Licht und Detailstufe (siehe finger). Am Handgelenk bleibt die Kontur offen (der Unterarm geht nahtlos über).
const hand = (c, art, p, HL) => {
  const f = HL.f, lx = HL.lx, ly = HL.ly;
  // Fläche: pfad(z) zeichnet den Umriss; z = true → Kontur ohne die Kante am Handgelenk (dort steht moveTo statt lineTo)
  const umriss = (pfad, cx, cy, r) => { if (f >= 1) { const g = c.createLinearGradient(cx - lx * r, cy - ly * r, cx + lx * r, cy + ly * r); g.addColorStop(0, p.S); g.addColorStop(.5, p.B); g.addColorStop(1, p.H); c.fillStyle = g; } else c.fillStyle = p.B;
    c.beginPath(); pfad(false); c.fill(); c.globalAlpha = .8; c.strokeStyle = p.D; c.lineWidth = .028; c.beginPath(); pfad(true); c.stroke(); c.globalAlpha = 1; };
  const tupf = (liste, farbe, alpha) => { if (f > 1) { for (const [x, y, rx, ry, w] of liste) weich(c, x, y, rx * 1.25, ry * 1.25, farbe, Math.min(1, alpha * 1.3), w || 0); return; } /* große Hände: weiche Flecken statt harter Ellipsen */
    c.globalAlpha = alpha; c.fillStyle = farbe; c.beginPath(); for (const [x, y, rx, ry, w] of liste) { c.moveTo(x + rx * cos(w || 0), y + rx * sin(w || 0)); c.ellipse(x, y, rx, ry, w || 0, 0, 7); } c.fill(); c.globalAlpha = 1; };
  const q = (z, a, b, x, y) => z ? c.moveTo(x, y) : c.quadraticCurveTo(a, b, x, y); /* Umriss: Bogen, der in der Kontur fehlt (Schwimmhäute, verdeckte Kanten) */
  const sehnen = (liste) => { if (f < 2) return; c.lineWidth = .03; c.strokeStyle = p.H; c.globalAlpha = .22; c.beginPath(); for (const q of liste) { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); } c.stroke(); c.globalAlpha = 1; }; /* Strecksehnen, nur angedeutet */
  if (art === 'faust' || art === 'griff') {
    const dp = [[.12, -.3], [.52, -.34], [.84, -.345], [1.05, -.2]], dr = [.118, .1, .086, .062]; /* Daumen: Mittelhand und Grundglied liegen an der Daumenseite der Faust, das Endglied quer vor Mittelgliedern von Zeige- und Mittelfinger */
    finger(c, dp, dr, p, HL, { nagel: false, falten: false });
    umriss(z => { c.moveTo(-.12, .26); (z ? c.moveTo : c.lineTo).call(c, -.12, -.25); q(z, .32, -.37, .74, -.38); c.quadraticCurveTo(.88, -.37, .88, -.2); c.lineTo(.86, .2); c.quadraticCurveTo(.84, .35, .68, .36); c.quadraticCurveTo(.3, .34, -.12, .26); }, .35, 0, .45); /* Handrücken */
    sehnen([[.04, -.08, .4, -.2, .74, -.27], [.06, -.02, .4, -.08, .78, -.09], [.06, .04, .4, .06, .76, .09], [.04, .1, .36, .18, .68, .24]]);
    const Y = [-.27, -.09, .09, .255], H = [.19, .19, .18, .16], X0 = [.76, .78, .76, .7], LG = [.3, .32, .3, .25];
    for (let i = 3; i >= 0; i--) { const y0 = Y[i] - H[i] / 2, x1 = X0[i] + LG[i]; /* Grundglieder, zur Faust eingeschlagen (verkürzt gesehen); vorn die Mittelglieder */
      c.globalAlpha = .8; c.fillStyle = p.D; L.rr(c, X0[i] - .01, y0 - .012, LG[i] + .046, H[i] + .024, .09); c.fill(); c.globalAlpha = 1;
      let gg = p.B; if (f >= 1) { gg = c.createLinearGradient(X0[i], 0, x1, 0); gg.addColorStop(0, p.H); gg.addColorStop(.4, p.B); gg.addColorStop(.78, p.S); gg.addColorStop(1, p.D); }
      c.fillStyle = gg; L.rr(c, X0[i], y0, LG[i] + .026, H[i], .08); c.fill();
      if (f >= 1) { c.globalAlpha = .45; c.fillStyle = p.H; c.beginPath(); c.ellipse(X0[i] + .12, Y[i] + H[i] * .2 * Math.sign(ly || -1), .1, H[i] * .22, 0, 0, 7); c.fill(); c.globalAlpha = 1; } /* Lichtkante */
      if (f > 1) { c.strokeStyle = p.D; c.lineWidth = .012; c.globalAlpha = .35; c.beginPath(); for (const e of [-.022, .0, .022]) { c.moveTo(x1 - .07 + e, y0 + H[i] * .25); c.quadraticCurveTo(x1 - .05 + e, Y[i], x1 - .07 + e, y0 + H[i] * .75); } c.stroke(); c.globalAlpha = 1; } } /* Falten über dem Mittelgelenk */
    if (f >= 1) { tupf([[.8, -.27, .08, .085], [.82, -.09, .085, .088], [.8, .09, .08, .082], [.74, .255, .07, .072]], p.H, .6); /* Knöchel (Köpfe der Mittelhandknochen) */
      tupf([[.81, -.27, .05, .05], [.83, -.09, .05, .05], [.81, .09, .05, .05], [.75, .255, .045, .045]], 'rgb(190,96,84)', .1); /* leicht gerötete Haut über den Knöcheln */
      tupf([[.76, -.18, .05, .02], [.78, 0, .05, .02], [.74, .17, .045, .02]], p.D, .22); } /* Täler zwischen den Knöcheln */
    finger(c, dp, dr, p, HL, { ab: 2 }); /* Endglied des Daumens mit Nagel liegt obenauf */
  } else if (art === 'flach' || art === 'stoss') {
    finger(c, glieder(.82, -.03, .0, FI[1][0], [0, .03, .03]), FI[1][1], p, HL, { seite: -1, grund: p.S, hell: p.S, matt: true, nagel: false }); /* Mittelfinger dahinter (länger, schaut vorn heraus) */
    finger(c, glieder(.8, -.07, -.01, FI[0][0], [0, .03, .04]), FI[0][1], p, HL, { seite: -1 }); /* Zeigefinger vorn */
    umriss(z => { c.moveTo(-.14, .22); (z ? c.moveTo : c.lineTo).call(c, -.14, -.22); c.quadraticCurveTo(.45, -.26, .82, -.17); c.quadraticCurveTo(.9, -.15, .92, -.1); (z ? c.moveTo : c.lineTo).call(c, .93, .06); c.quadraticCurveTo(.6, .16, .3, .2); c.quadraticCurveTo(.05, .23, -.14, .22); }, .4, 0, .4); /* Handrücken und Handballen von der Seite */
    sehnen([[.02, -.17, .45, -.21, .8, -.14]]);
    if (f >= 1) tupf([[.84, -.14, .07, .04, 0]], p.H, .5); /* Knöchel */
    tupf([[.34, .1, .3, .1, .1]], p.S, f < 1 ? 1 : .5); /* Daumenballen */
    finger(c, glieder(.1, .06, .14, DAUMEN[0], [0, -.08, -.08]), DAUMEN[1], p, HL, { ab: 1 }); /* Daumen liegt seitlich an der Hand an (Mittelhandknochen im Ballen) */
  } else if (art === 'offen') {
    const dpo = glieder(.12, -.21, -.8, DAUMEN[0], [0, .2, .16]); /* Daumen abgespreizt (Mittelhandknochen im Daumenballen, wird nach dem Handrücken gezeichnet) */
    const K = [[.86, -.27, -.13], [.9, -.09, -.04], [.86, .09, .05], [.78, .25, .15]];
    for (let i = 3; i >= 0; i--) finger(c, glieder(K[i][0], K[i][1], K[i][2], FI[i][0], [0, .03, .03]), FI[i][1], p, HL);
    /* Handrücken: geht ohne Kante in die Finger über; vorn liegen die Schwimmhäute etwa auf einem Drittel der Grundglieder (dort keine Kontur) */
    umriss(z => { const m = z ? c.moveTo : c.lineTo; c.moveTo(-.13, .26); m.call(c, -.13, -.25); c.quadraticCurveTo(-.02, -.27, .03, -.31); c.lineTo(.31, -.58); c.quadraticCurveTo(.42, -.6, .47, -.46); c.quadraticCurveTo(.6, -.36, .86, -.355); c.quadraticCurveTo(.96, -.345, 1.0, -.31);
      m.call(c, 1.02, -.18); q(z, 1.0, -.18, 1.06, -.12); m.call(c, 1.05, .0); q(z, 1.0, .0, 1.02, .07); m.call(c, .97, .17); q(z, .92, .17, .94, .23); m.call(c, .88, .31); c.quadraticCurveTo(.84, .34, .76, .335); c.quadraticCurveTo(.36, .36, -.13, .26); }, .4, 0, .45);
    sehnen([[.04, -.1, .45, -.2, .82, -.27], [.06, -.03, .45, -.07, .86, -.09], [.06, .04, .45, .06, .82, .09], [.04, .1, .4, .17, .74, .24]]);
    if (f >= 1) { tupf([[.87, -.27, .075, .07], [.91, -.09, .08, .072], [.87, .09, .072, .066], [.79, .25, .062, .058]], p.H, .45); tupf([[.88, -.26, .04, .04], [.92, -.08, .04, .04], [.88, .1, .04, .04]], 'rgb(190,96,84)', .1);
      tupf([[.97, -.18, .05, .018], [1.0, 0, .05, .018], [.95, .17, .045, .018]], p.D, .2); } /* Knöchel, Schatten zwischen den Fingeransätzen */
    finger(c, dpo, DAUMEN[1], p, HL, { ab: 1, ansatz: 1.2 }); /* Daumen: Grund- und Endglied über dem Rand des Handrückens */
  } else if (art === 'kugel') { handKugel(c, p, HL, umriss);
  } else { /* Ruhe: Handrücken von außen (Handfläche zum Körper), Finger geschlossen und locker gebeugt – Mittel- und Endglieder biegen vom Betrachter weg und wirken deshalb verkürzt; Daumen vorn von der Seite */
    const K = [[.86, -.25, .05], [.9, -.08, .02], [.86, .08, -.02], [.79, .22, -.06]], VK = [.8, .62]; /* Finger liegen aneinander (leicht zur Mitte geneigt) */
    for (let i = 3; i >= 0; i--) { const l = FI[i][0]; finger(c, glieder(K[i][0], K[i][1], K[i][2], [l[0], l[1] * VK[0], l[2] * VK[1]], [0, .05, .06]), FI[i][1].map(r => r * 1.06), p, HL, { grund: i === 3 ? p.D : p.S }); }
    umriss(z => { const m = z ? c.moveTo : c.lineTo; c.moveTo(-.13, .25); m.call(c, -.13, -.24); c.bezierCurveTo(.12, -.3, .34, -.4, .5, -.39); c.quadraticCurveTo(.7, -.37, .86, -.34); c.quadraticCurveTo(.96, -.33, 1.0, -.29);
      m.call(c, 1.01, -.17); q(z, .99, -.16, 1.04, -.1); m.call(c, 1.03, .0); q(z, .99, .0, 1.0, .07); m.call(c, .95, .15); q(z, .91, .15, .92, .2); m.call(c, .86, .28); c.quadraticCurveTo(.8, .31, .7, .31); c.quadraticCurveTo(.3, .32, -.13, .25); }, .4, 0, .42);
    sehnen([[.04, -.09, .45, -.18, .82, -.25], [.06, -.02, .45, -.06, .86, -.08], [.06, .04, .45, .05, .82, .08], [.04, .09, .4, .15, .74, .21]]);
    if (f >= 1) { tupf([[.87, -.25, .07, .065], [.91, -.08, .075, .068], [.87, .08, .068, .062], [.8, .22, .058, .054]], p.H, .45); tupf([[.96, -.165, .045, .017], [.99, 0, .045, .017], [.94, .15, .04, .017]], p.D, .2); }
    finger(c, [[.5, -.33], [.8, -.4], [1.02, -.35]], [.105, .09, .066], p, HL, { ansatz: 1.15 }); /* Daumen vorn am Zeigefinger, leicht gebeugt; sein Mittelhandknochen liegt im Daumenballen (Teil des Umrisses) */
  }
};
// Sportschuh (Knöchel im Ursprung, Sohle bei y = 0.75, Spitze zeigt nach +x); p = Farbstufen des Schuhs, hellS = heller Schuh (dunkle Schnürung)
const schuh = (c, p, sohle, sohleD, hellS, li) => {
  c.fillStyle = p.D; c.beginPath(); c.ellipse(-.14, -.46, .5, .16, 0, 0, 7); c.fill(); /* Schaftöffnung */
  const g = c.createLinearGradient(0, -.6, 0, .55); g.addColorStop(0, p.H); g.addColorStop(.45, p.B); g.addColorStop(1, p.S);
  c.fillStyle = g; c.beginPath(); c.moveTo(-.68, .5); c.lineTo(-.66, -.3); c.quadraticCurveTo(-.66, -.66, -.34, -.58); c.quadraticCurveTo(-.05, -.34, .3, -.5); c.quadraticCurveTo(.6, -.2, 1.0, -.06); c.bezierCurveTo(1.55, .04, 2.0, .2, 1.99, .52); c.lineTo(-.68, .52); c.closePath(); c.fill();
  c.fillStyle = p.S; c.beginPath(); c.moveTo(-.68, .5); c.lineTo(-.66, -.16); c.quadraticCurveTo(-.24, .02, -.14, .52); c.closePath(); c.fill(); /* Fersenkappe */
  c.fillStyle = p.H; c.beginPath(); c.moveTo(1.26, .52); c.quadraticCurveTo(1.3, .16, 1.6, .12); c.bezierCurveTo(1.88, .2, 2.0, .36, 1.99, .52); c.closePath(); c.fill(); /* Zehenkappe */
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(1.62, .25, .2, .06, .25, 0, 7); c.fill();
  bogen(c, -.1, .46, .3, .2, .82, -.02, p.S, .05); bogen(c, 1.26, .5, 1.3, .16, 1.6, .12, p.S, .04); /* Nähte */
  c.fillStyle = p.S; c.beginPath(); c.moveTo(.3, -.5); c.quadraticCurveTo(.6, -.2, 1.0, -.06); c.lineTo(1.12, .1); c.quadraticCurveTo(.66, -.02, .3, -.28); c.closePath(); c.fill(); /* Ösenleiste mit Schnürung */
  const ls = hellS ? stufe('#6b7480', 0, li) : stufe('#f4f6f8', 0, li); c.strokeStyle = ls; c.lineWidth = .05; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(.38 + i * .2, -.44 + i * .12); c.lineTo(.7 + i * .2, -.1 + i * .1); c.moveTo(.5 + i * .2, -.2 + i * .1); c.lineTo(.58 + i * .2, -.32 + i * .12); } c.stroke(); /* Schnürung über Kreuz */
  c.fillStyle = p.D; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(.42 + i * .2, -.44 + i * .12); c.arc(.38 + i * .2, -.44 + i * .12, .04, 0, 7); c.moveTo(.54 + i * .2, -.2 + i * .1); c.arc(.5 + i * .2, -.2 + i * .1, .04, 0, 7); } c.fill(); /* Ösen */
  c.fillStyle = sohle; L.rr(c, -.76, .46, 2.8, .29, .13); c.fill(); c.fillStyle = sohleD; L.rr(c, -.7, .67, 2.66, .09, .04); c.fill(); /* Zwischensohle, Laufsohle */
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-.5, .5, 2.3, .05);
};

M.figur = (c, x, y, s, o = {}) => {
  const bl = o.blick === -1 ? -1 : 1, g = s * (o.groesse || 1), b = o.bau || 1, lauf = o.lauf != null, ph = lauf ? o.lauf * 2 * PI : 0, li = o.licht != null ? grenze(o.licht, .3, 1.2) : 1;
  const T0 = c.getTransform(), sp = T0.a * T0.d - T0.b * T0.c < 0 ? -1 : 1; /* spiegelt der Aufrufer die Zeichenfläche, wird das Licht mitgespiegelt, damit es im Bild trotzdem von links oben kommt */
  LX = -.6 * bl * sp; LY = -.8; const VL = LX > 0; /* VL: das Licht kommt von der Gesichtsseite */
  const haut = wahl(HAUT, o.haut, 'mittel'), pH = farben(haut, li, true), pHh = farben(haut, li * .86, true);
  const kl = o.farbe || '#2f7dd1', pK = farben(kl, li), pKh = farben(kl, li * .8);
  const hose = o.hose || '#3a4a63', pB = farben(hose, li), pBh = farben(hose, li * .8);
  const sf = o.schuh || '#eef1f4', pS = farben(sf, li), pSh = farben(sf, li * .82), sohle = o.sohle || '#ffffff', hellS = hellig(sf) > .6;
  const frisur = o.haare || 'kurz', haar = wahl(HAAR, o.haarFarbe, 'dunkelbraun'), pA = farben(haar, li), dunkelH = hellig(haar) < .3;
  const kleid = o.kleidung || 'tshirt', aermel = o.aermel || (kleid === 'tshirt' ? 'kurz' : 'lang');
  const hs = o.handschuh || null, pG = hs ? farben(hs, li) : pH, pGh = hs ? farben(hs, li * .82) : pHh, weh = o.wehen || 0;
  const lokal = p => [(p[0] - x) / (g * bl), (p[1] - y) / g], welt = p => [x + p[0] * g * bl, y + p[1] * g];

  // ----- Haltung berechnen (alles in Einheiten von 10 cm, Blick nach +x) -----
  const stand = o.stand === 'h' ? 'h' : 'v', hx = lauf ? 0 : (stand === 'v' ? -.14 : .2);
  /* Option rennen (0 … 1, nur zusammen mit lauf): Laufschritt statt Gehen – kürzere Stützphase, Flugphase, längerer Schritt mit Kniehub,
     Arme im Ellbogen etwa rechtwinklig gebeugt und gegengleich zu den Beinen. Ohne rennen bleibt alles exakt wie bisher. */
  const ren = lauf && o.rennen != null ? grenze(+o.rennen || 0, 0, 1) : null;
  const renP = ren == null ? null : (() => { const u = ((ph % (2 * PI)) + 2 * PI) % (2 * PI), st = (.84 - .14 * ren) * PI, r2 = u % PI, s = r2 < st ? r2 / st : null, fp = s == null ? (r2 - st) / (PI - st) : 0, fh = s == null ? (.25 + .55 * ren) * sin(PI * fp) : 0;
    return { st, fh, hy: s != null ? -8.3 + (.18 + .14 * ren) * sin(PI * s) : -8.3 - fh }; })(); /* Hüfte: Mitte der Stützphase am tiefsten, in der Flugphase am höchsten */
  const hy = lauf ? (renP ? renP.hy : -8.2 - Math.abs(sin(ph)) * .28) : -8.5, neig = o.neigung != null ? o.neigung : (lauf ? .2 : .03), kn = o.kopfNeig || 0;
  const dreh = (tx, ty) => { const dy = ty + 8.5; return [hx + tx * cos(neig) - dy * sin(neig), hy + tx * sin(neig) + dy * cos(neig)]; }; /* Rumpfpunkt → Körperkoordinaten */
  const SV = dreh(-1.24 * b, -12.95), SH = dreh(1.03 * b, -12.95), KO = dreh(.2, -15.2), KS = .92; /* Kopf: 23 cm hoch (1/7 der Körpergröße), Kinn bei 1,41 m */
  // Beine
  let HV = [hx - .62 * b, hy + .24 + (stand === 'h' && !lauf ? .13 : 0)], HH = [hx + .56 * b, hy + .24 + (stand === 'v' && !lauf ? .13 : 0)], FV, FH, wV = 0, wH = 0;
  const fussR = p => { const u = ((p % (2 * PI)) + 2 * PI) % (2 * PI), vo = hx + 1.3 + .7 * ren, hi = hx - 1.9 - .9 * ren; /* nur bei rennen: Aufsetzen knapp vor, Abdruck hinter der Hüfte (Beinlänge begrenzt) */
    if (u < renP.st) { const t = u / renP.st; return [[vo + (hi - vo) * t, 0], -.12 + .7 * t * t]; } /* Stütze: Ferse setzt vorn auf, Fuß rollt nach hinten ab */
    const t = (u - renP.st) / (2 * PI - renP.st), lift = (1.3 + 2.4 * ren) * Math.pow(sin(PI * Math.min(1, t * 1.08)), .7) + renP.fh; /* Schwung: Ferse hoch, Knie nach vorn oben */
    return [[hi + (vo - hi) * (1 - cos(PI * t)) / 2, -lift], .55 - .7 * t]; };
  if (lauf && renP) { [FV, wV] = fussR(ph); [FH, wH] = fussR(ph + PI); }
  else if (lauf) { const fuss = p => { const lift = Math.max(0, -sin(p)) * 2.5 + (cos(p) < -.75 && sin(p) > 0 ? (-.75 - cos(p)) * 2 : 0); return [[hx + 2.5 * cos(p) - .2, -lift], Math.min(.95, lift * .38) + (cos(p) > .8 ? -.25 : 0)]; };
    [FV, wV] = fuss(ph); [FH, wH] = fuss(ph + PI); }
  else { FV = o.fussV || (stand === 'v' ? [-.8, 0] : [-.72, 0]); FH = o.fussH || (stand === 'v' ? [.74, 0] : [.84, 0]); }
  if (!lauf) { HV[0] += grenze((FV[0] - HV[0]) * .07, -.22, .22); HH[0] += grenze((FH[0] - HH[0]) * .07, -.22, .22); } /* Becken dreht beim Ausfallschritt mit: Hüftgelenk folgt dem Fuß */
  const beinV = gelenk(HV[0], HV[1], FV[0], FV[1] - .75, 3.8, 3.7, -1, .45), beinH = gelenk(HH[0], HH[1], FH[0], FH[1] - .75, 3.8, 3.7, -1, .45);
  // Arme: Oberarm 29 cm, Unterarm 25 cm. Der Ellbogen beugt sich nur nach vorn (beuge = 1; −1 nur für Sonderfälle), das Handgelenk höchstens etwa 75° gegen den Unterarm.
  // Reicht der Arm nicht bis zum Ziel, geht die Schulter mit (Schultergürtel schiebt sich bis 4,5 cm vor) – so greift die Hand wirklich zu, statt neben dem Gegenstand zu schweben.
  const wn = w => { while (w > PI) w -= 2 * PI; while (w < -PI) w += 2 * PI; return w; };
  const armRechnen = (S0, ziel, hw, beuge) => { const zu = w => [ziel[0] - cos(w) * .5, ziel[1] - sin(w) * .5];
    let W = hw != null ? zu(hw) : zu(Math.atan2(ziel[1] - S0[1], ziel[0] - S0[0])), S = S0;
    const dx = W[0] - S0[0], dy = W[1] - S0[1], d = Math.hypot(dx, dy) || 1, reich = 2.9 + 2.5 - .1;
    if (d > reich) { const v = Math.min(.45, d - reich); S = [S0[0] + dx / d * v, S0[1] + dy / d * v]; }
    let r = gelenk(S[0], S[1], W[0], W[1], 2.9, 2.5, beuge || 1, .6), w = hw;
    if (hw != null) { const fa = Math.atan2(r[3] - r[1], r[2] - r[0]), dw = wn(hw - fa); if (Math.abs(dw) > 1.3) { w = fa + Math.sign(dw) * 1.3; W = zu(w); r = gelenk(S[0], S[1], W[0], W[1], 2.9, 2.5, beuge || 1, .6); } }
    if (w == null) w = Math.atan2(r[3] - r[1], r[2] - r[0]);
    return { S, E: [r[0], r[1]], W: [r[2], r[3]], w, griff: [r[2] + cos(w) * .5, r[3] + sin(w) * .5], frei: false }; };
  const schwung = (S, p) => { const t = (cos(p) + 1) / 2; return [S[0] - 1.7 + t * 4.1, S[1] + 3.5 - t * 1.9]; };
  const renArm = (S, p) => { const th = -(.45 + .5 * ren) * cos(p - .35) + neig * .5, al = Math.atan2(cos(th), sin(th)), be = al - 1.5, E = [S[0] + 2.9 * sin(th), S[1] + 2.9 * cos(th)]; /* Oberarm pendelt um die Schulter, Unterarm ≈ 85° gebeugt */
    return { z: [E[0] + 3.0 * cos(be), E[1] + 3.0 * sin(be)], w: be }; };
  const rV = renP && !o.armV ? renArm(SV, ph) : null, rH = renP && !o.armH ? renArm(SH, ph + PI) : null;
  const zielV = o.armV ? lokal(o.armV) : rV ? rV.z : lauf ? schwung(SV, ph + PI) : [SV[0] - .12, SV[1] + 5.72], zielH = o.armH ? lokal(o.armH) : rH ? rH.z : lauf ? schwung(SH, ph) : [SH[0] + .42, SH[1] + 5.7];
  const aV = armRechnen(SV, zielV, o.handWV != null ? o.handWV : rV ? rV.w : (o.armV || lauf ? null : PI / 2 - .12), o.ellbogenV), aH = armRechnen(SH, zielH, o.handWH != null ? o.handWH : rH ? rH.w : (o.armH || lauf ? null : PI / 2 - .2), o.ellbogenH);
  aV.frei = !o.armV; aH.frei = !o.armH; /* hängende (nicht gestellte) Arme bekommen die Ruhehand */

  c.save(); c.translate(x, y); c.scale(g * bl, g); c.lineCap = 'round'; c.lineJoin = 'round';
  // ----- Bodenschatten: weicher Schatten der ganzen Figur, dazu ein dunkler Kontaktschatten unter jedem aufgesetzten Fuß -----
  if (o.schatten !== false) { const mx = (FV[0] + FH[0]) / 2 + .5, br = Math.abs(FH[0] - FV[0]) / 2 + 2.5;
    c.save(); c.translate(mx, .14); c.scale(br, .58); const sg = c.createRadialGradient(0, 0, .1, 0, 0, 1); sg.addColorStop(0, 'rgba(12,18,34,.3)'); sg.addColorStop(.6, 'rgba(12,18,34,.14)'); sg.addColorStop(1, 'rgba(12,18,34,0)'); c.fillStyle = sg; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
    c.fillStyle = 'rgba(12,18,34,.3)'; for (const Fu of [FH, FV]) if (Fu[1] > -.2) { c.beginPath(); c.ellipse(Fu[0] + .52, .06, 1.28, .17, 0, 0, 7); c.fill(); } }

  const rumpf = fn => { c.save(); c.translate(hx, hy); c.rotate(neig); c.translate(0, 8.5); fn(); c.restore(); }; /* Rumpf-Koordinaten: x relativ zur Hüftmitte */
  const kopfHaengend = fn => { c.save(); c.translate(KO[0], KO[1]); c.scale(KS, KS); fn(); c.restore(); }; /* hängende Haare: nicht mitgedreht */
  const kopf = fn => { c.save(); c.translate(KO[0], KO[1]); c.rotate(neig * .6 + kn); c.scale(KS, KS); fn(); c.restore(); };
  const fd = g > 20, nahtF = zuRgba(misch(hose, '#d9a441', .62), .6), nahtK = zuRgba(stufe(kl, .3, li), .5); /* fd: Feinheiten (Steppnähte) erst bei genügend Größe */
  const naht = (fn, farbe) => { if (!fd) return; c.save(); c.setLineDash([.07, .05]); c.strokeStyle = farbe; c.lineWidth = .024; c.beginPath(); fn(); c.stroke(); c.restore(); }; /* gestrichelte Steppnaht */
  const lv = (xa, xb) => VL ? c.createLinearGradient(xa, 0, xb, 0) : c.createLinearGradient(xb, 0, xa, 0); /* waagerechter Verlauf von der Schattenseite (Stopp 0) zur Lichtseite (Stopp 1) */
  const haarVerlauf = (x1, y1, x2, y2) => { const hg = c.createLinearGradient(x1, y1, x2, y2); hg.addColorStop(0, pA.D); hg.addColorStop(.5, pA.S); hg.addColorStop(1, pA.B); return hg; };

  // ----- 1. Haare hinter dem Körper, Kapuze -----
  if (frisur === 'lang') kopfHaengend(() => { c.fillStyle = haarVerlauf(-1.4, 0, .6, 0); c.beginPath(); c.moveTo(.5, -1); c.bezierCurveTo(-.6, -1.5, -1.35, -.8, -1.25, .2); c.bezierCurveTo(-1.2, 1.2, -1.6 + weh, 2.2, -1.4 + weh, 3.4); c.lineTo(-1.1 + weh, 3.2); c.lineTo(-.8 + weh, 3.62); c.lineTo(-.45 + weh, 3.3); c.lineTo(-.1 + weh, 3.55); c.lineTo(.3 + weh, 3.2); c.bezierCurveTo(.5, 2.3, .55, 1.2, .6, .3); c.closePath(); c.fill();
    c.fillStyle = zuRgba(pA.D, .7); straehnen(c, [[-.9, .4, -1.0, 1.8, -1.0, 3.2], [-.4, .6, -.5, 1.9, -.5, 3.3], [.1, .8, .05, 2, .0, 3.3], [-.65, .5, -.75, 1.8, -.78, 3.4]], .035, weh); c.fillStyle = zuRgba(pA.B, .6); straehnen(c, [[-.55, .4, -.62, 1.7, -.66, 3.1], [-.15, .6, -.2, 1.8, -.24, 3.2]], .03, weh); });
  if (frisur === 'bob') kopf(() => { c.fillStyle = haarVerlauf(-1.2, 0, .5, 0); c.beginPath(); c.moveTo(-.9, -.9); c.bezierCurveTo(-1.25, -.3, -1.28, .5, -1.02, 1.22); c.lineTo(-.8, 1.1); c.lineTo(-.6, 1.3); c.lineTo(-.36, 1.14); c.lineTo(-.1, 1.3); c.lineTo(.14, 1.12); c.lineTo(.34, 1.24); c.bezierCurveTo(.5, .8, .5, .2, .4, -.4); c.closePath(); c.fill(); });
  if (frisur === 'zopf') kopfHaengend(() => { c.fillStyle = haarVerlauf(-2, 0, -.8, 0); c.beginPath(); c.moveTo(-.85, -.75); c.bezierCurveTo(-1.6, -.9, -1.95 + weh * .5, -.1, -1.85 + weh, 1.1); c.bezierCurveTo(-1.8 + weh, 1.7, -1.7 + weh, 2.1, -1.5 + weh, 2.4); c.bezierCurveTo(-1.36 + weh * .6, 1.5, -1.25, .4, -.8, -.1); c.closePath(); c.fill();
    boegen(c, [[-1.1, -.6, -1.75, -.2, -1.68, 1.6], [-.95, -.4, -1.5, 0, -1.5, 1.9]], pA.D, .055, weh); boegen(c, [[-1.2, -.72, -1.9, -.4, -1.8, 1.0]], pA.H, .06, weh); });
  if (kleid === 'hoodie') rumpf(() => { const kg = c.createLinearGradient(-1.5 * b, 0, 1.3 * b, 0); kg.addColorStop(0, pK.D); kg.addColorStop(.6, pK.S); kg.addColorStop(1, pK.D); c.fillStyle = kg;
    c.beginPath(); c.moveTo(-1.56 * b, -13.2); c.bezierCurveTo(-1.4, -14.4, -.8, -14.85, .1, -14.7); c.bezierCurveTo(.8, -14.6, 1.2, -14.1, 1.34 * b, -13.25); c.closePath(); c.fill(); bogen(c, -1.2, -13.5, -.9, -14.4, -.1, -14.55, pK.S, .07); });

  // ----- 2. hinterer Arm -----
  const armMalen = (a, hinten, art, halte) => { const pk = hinten ? pKh : pK, ph2 = hinten ? pHh : pH, pg = hinten ? pGh : pG;
    const [sx, sy] = a.S, [ex, ey] = a.E, [wx, wy] = a.W, rb = b > 1 ? 1 + (b - 1) * .6 : b, ux = (wx - ex) / 2.5, uy = (wy - ey) / 2.5, ox2 = (ex - sx) / 2.9, oy2 = (ey - sy) / 2.9;
    const beuge = () => { /* Falten in der Armbeuge und am Ellbogen */ boegen(c, [[ex - ox2 * .5 + oy2 * .3, ey - oy2 * .5 - ox2 * .3, ex, ey, ex + ux * .5 + uy * .28, ey + uy * .5 - ux * .28], [ex - ox2 * .9 - oy2 * .1, ey - oy2 * .9 + ox2 * .1, ex - ox2 * .3 + oy2 * .2, ey - oy2 * .3 - ox2 * .2, ex + ux * .15 + uy * .4, ey + uy * .15 - ux * .4]], FALTE, .07); };
    if (aermel === 'kurz') { glied(c, sx, sy, .5 * rb, ex, ey, .42 * rb, ph2); glied(c, ex, ey, .42 * rb, wx, wy, .31, ph2); const mx = sx + (ex - sx) * .58, my = sy + (ey - sy) * .58;
      c.fillStyle = SCHATTEN; rohr(c, mx, my, .43 * rb, mx + ox2 * .32, my + oy2 * .32, .41 * rb); c.fill(); /* Schatten des Ärmels auf dem Arm */
      glied(c, sx, sy, .62 * rb, mx, my, .6 * rb, pk, true); linie(c, [mx - ox2 * .14 + oy2 * .58 * rb, my - oy2 * .14 - ox2 * .58 * rb, mx - ox2 * .14 - oy2 * .58 * rb, my - oy2 * .14 + ox2 * .58 * rb], pk.S, .06);
      naht(() => { c.moveTo(mx - ox2 * .3 + oy2 * .56 * rb, my - oy2 * .3 - ox2 * .56 * rb); c.lineTo(mx - ox2 * .3 - oy2 * .56 * rb, my - oy2 * .3 + ox2 * .56 * rb); }, nahtK); } /* Ärmelsaum mit Steppnaht */
    else if (aermel === 'gekrempelt') { glied(c, ex, ey, .42 * rb, wx, wy, .31, ph2); glied(c, sx, sy, .62 * rb, ex, ey, .52 * rb, pk); const mx = ex + ux * .55, my = ey + uy * .55;
      c.fillStyle = SCHATTEN; rohr(c, mx, my, .34 * rb, mx + ux * .3, my + uy * .3, .32 * rb); c.fill();
      glied(c, ex, ey, .55 * rb, mx, my, .54 * rb, hinten ? farben(kl, li * .7) : farben(kl, li * .88), true); linie(c, [ex + ux * .28 + uy * .5 * rb, ey + uy * .28 - ux * .5 * rb, ex + ux * .28 - uy * .5 * rb, ey + uy * .28 + ux * .5 * rb], pk.D, .05); beuge(); }
    else { glied(c, sx, sy, .62 * rb, ex, ey, .52 * rb, pk); glied(c, ex, ey, .52 * rb, wx, wy, .4, pk); beuge();
      const mx = ex + (wx - ex) * .86, my = ey + (wy - ey) * .86; glied(c, mx, my, .42, wx, wy, .41, hinten ? farben(kl, li * .7) : farben(kl, li * .88), true); linie(c, [mx + uy * .4, my - ux * .4, mx - uy * .4, my + ux * .4], pk.D, .05); /* Bündchen */ }
    c.save(); c.translate(wx, wy); c.rotate(a.w); if (halte) { c.save(); halte(c, a.w); c.restore(); c.lineCap = 'round'; c.lineJoin = 'round'; }
    if (hs) { c.fillStyle = pg.S; L.rr(c, -.46, -.48, .56, .96, .14); c.fill(); c.fillStyle = pg.D; c.fillRect(-.02, -.44, .06, .88); } /* Stulpe des Handschuhs */
    const cw = cos(a.w), sw = sin(a.w), pp = g * .9; /* Licht in Handkoordinaten; Detailstufe nach der Größe am Bildschirm */
    c.scale(.9, .9); hand(c, art === 'locker' ? 'ruhe' : (art || (a.frei ? 'ruhe' : 'offen')), pg, { lx: LX * cw + LY * sw, ly: -LX * sw + LY * cw, f: pp < 9 ? 0 : pp < 19 ? 1 : 2, n: !hs }); c.restore(); };
  armMalen(aH, true, o.handH || (rH ? 'faust' : undefined), o.halteH);

  // ----- 3. Schuhe und Beine (hinteres Bein dunkler) -----
  const bein = (H, r, F, w, hinten) => { const p = hinten ? pBh : pB, sD = stufe(sohle, -.5, li * (hinten ? .82 : 1));
    c.save(); c.translate(r[2], r[3]); c.rotate(w); if (!lauf && Math.abs(F[1]) < .3) c.transform(1, hinten ? .05 : .09, 0, 1, 0, 0); /* Dreiviertelansicht: Die Fußspitze zeigt schräg nach vorn zum Betrachter */
    c.scale(hinten ? .8 : .88, 1); schuh(c, hinten ? pSh : pS, stufe(sohle, 0, li * (hinten ? .84 : 1)), sD, hellS, li); c.restore();
    const kx = r[0], ky = r[1], ux = (r[2] - kx) / 3.7, uy = (r[3] - ky) / 3.7, ex = r[2] - ux * .02, ey = r[3] - uy * .02, ox2 = (kx - H[0]) / 3.8, oy2 = (ky - H[1]) / 3.8; /* Hosenbein endet am Knöchel */
    glied(c, H[0], H[1], .92 * b, kx, ky, .68 * b, p); glied(c, kx, ky, .68 * b, ex, ey, .58 * b, p, true);
    boegen(c, [[kx - ox2 * .7 - oy2 * .5, ky - oy2 * .7 + ox2 * .5, kx - ox2 * .1 - oy2 * .1, ky - oy2 * .1 + ox2 * .1, kx + ux * .5 - uy * .55, ky + uy * .5 + ux * .55], [kx - ox2 * 1.2 - oy2 * .2, ky - oy2 * 1.2 + ox2 * .2, kx - ox2 * .5 + oy2 * .1, ky - oy2 * .5 - ox2 * .1, kx + ux * .1 - uy * .6, ky + uy * .1 + ux * .6],
      [ex - ux * .7 + uy * .5 * b, ey - uy * .7 - ux * .5 * b, ex - ux * .5, ey - uy * .5, ex - ux * .62 - uy * .3 * b, ey - uy * .62 + ux * .3 * b], [ex - ux * 1.15 + uy * .2 * b, ey - uy * 1.15 - ux * .2 * b, ex - ux * .95 - uy * .1, ey - uy * .95 + ux * .1, ex - ux * 1.05 - uy * .5 * b, ey - uy * 1.05 + ux * .5 * b]], FALTE, .07); /* Falten an Knie und Knöchel */
    linie(c, [ex - ux * .2 + uy * .56 * b, ey - uy * .2 - ux * .56 * b, ex - ux * .2 - uy * .56 * b, ey - uy * .2 + ux * .56 * b], p.D, .06); /* Saumnaht */
    if (!hinten) { const n1x = -oy2, n1y = ox2, n2x = -uy, n2y = ux; /* Seitennaht auf der Außenseite des Beins (zur Schattenseite hin) und Steppnaht über dem Saum */
      c.globalAlpha = .55; bogen(c, H[0] + n1x * .5 * b, H[1] + n1y * .5 * b, kx + n1x * .44 * b, ky + n1y * .44 * b, ex + n2x * .36 * b, ey + n2y * .36 * b, p.D, .04); c.globalAlpha = 1;
      naht(() => { c.moveTo(H[0] + n1x * .4 * b, H[1] + n1y * .4 * b); c.quadraticCurveTo(kx + n1x * .34 * b, ky + n1y * .34 * b, ex + n2x * .27 * b, ey + n2y * .27 * b); c.moveTo(ex - ux * .45 + uy * .5 * b, ey - uy * .45 - ux * .5 * b); c.lineTo(ex - ux * .45 - uy * .5 * b, ey - uy * .45 + ux * .5 * b); }, nahtF); } };
  bein(HH, beinH, FH, wH, true); bein(HV, beinV, FV, wV, false);
  // Becken
  c.save(); c.beginPath(); c.moveTo(HV[0] - .92 * b, HV[1]); c.quadraticCurveTo(HV[0] - .8 * b, hy - .85, hx - .1, hy - .9); c.quadraticCurveTo(HH[0] + .78 * b, hy - .85, HH[0] + .92 * b, HH[1]); c.quadraticCurveTo(hx + .1, hy + 1.3, HV[0] - .92 * b, HV[1]); c.closePath();
  { const bg = lv(HV[0] - .92 * b, HH[0] + .92 * b); bg.addColorStop(0, pB.D); bg.addColorStop(.25, pB.S); bg.addColorStop(.6, pB.B); bg.addColorStop(.82, pB.H); bg.addColorStop(1, pB.S); c.fillStyle = bg; c.fill(); c.clip();
    boegen(c, [[hx + .34, hy - .9, hx + .3, hy + .2, hx + .08, hy + 1.05], [HV[0] - .5 * b, hy - .5, HV[0] + .1, hy - .2, HV[0] + .3 * b, hy + .5], [HH[0] + .7 * b, hy - .1, HH[0] + .3, hy + .3, hx + .3, hy + .55]], FALTE, .07);
    naht(() => { c.moveTo(hx + .48, hy - .88); c.quadraticCurveTo(hx + .46, hy + .25, hx + .16, hy + .92); c.moveTo(HV[0] - .4 * b, hy - .62); c.quadraticCurveTo(HV[0] + .2, hy - .3, HV[0] + .4 * b, hy + .42); }, nahtF); } c.restore(); /* Hosenschlitz, Taschennaht, Leistenfalte; Steppnähte */

  // ----- 4. Hals, Rumpf mit Kleidung -----
  const rumpfPfad = () => { const s1 = -1.58 * b, s2 = 1.36 * b; /* Schulterbreite etwa 38 cm, in Dreiviertelansicht verkürzt */ c.beginPath(); c.moveTo(-.52, -13.85); c.quadraticCurveTo(-1.2, -13.78, s1 + .3, -13.4); c.quadraticCurveTo(s1 - .22, -12.9, s1 + .16, -11.9);
    c.bezierCurveTo(-1.34 * b, -10.9, -1.3 * b, -10, -1.56 * b, -8.2); c.quadraticCurveTo(0, -7.9, 1.5 * b, -8.2); c.bezierCurveTo(1.26 * b, -10, 1.36 * b, -11, s2 - .1, -11.9);
    c.quadraticCurveTo(s2 + .24, -12.9, s2 - .3, -13.4); c.quadraticCurveTo(1.2, -13.78, .62, -13.85); c.quadraticCurveTo(.06, -13.42, -.52, -13.85); c.closePath(); };
  rumpf(() => {
    const ng = c.createLinearGradient(0, -14.8, 0, -13.4); ng.addColorStop(0, pH.D); ng.addColorStop(.55, pH.S); ng.addColorStop(1, pH.B); /* Hals: oben liegt der Schatten des Kinns */
    c.fillStyle = ng; c.beginPath(); c.moveTo(-.56, -13.35); c.quadraticCurveTo(-.34, -13.8, -.33, -14.75); c.lineTo(.52, -14.75); c.quadraticCurveTo(.5, -14.0, .68, -13.35); c.closePath(); c.fill(); /* Hals, unten zu Nacken und Schlüsselbein hin breiter */
    if (fd) { weich(c, -.02, -14.05, .1, .62, pH.S, .45, -.55); weich(c, .3, -13.55, .14, .08, pH.S, .4); } /* Kopfwender-Muskel schräg vom Ohr zum Brustbein, Drosselgrube */
    c.save(); rumpfPfad(); const rg = lv(-1.7 * b, 1.5 * b); rg.addColorStop(0, pK.D); rg.addColorStop(.2, pK.S); rg.addColorStop(.55, pK.B); rg.addColorStop(.8, pK.H); rg.addColorStop(1, pK.S); c.fillStyle = rg; c.fill(); c.clip();
    if (o.streifen) { c.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-3, -12.6 + i * 1.15); c.quadraticCurveTo(0, -12.45 + i * 1.15, 3, -12.6 + i * 1.15); c.lineTo(3, -12.1 + i * 1.15); c.quadraticCurveTo(0, -11.95 + i * 1.15, -3, -12.1 + i * 1.15); c.fill(); } }
    c.fillStyle = 'rgba(12,18,34,.13)'; c.beginPath(); c.ellipse(.2, -13.5, 1.0, .42, 0, 0, 7); c.fill(); /* Schatten unter dem Kinn */
    if (kleid === 'hoodie' || kleid === 'pulli') { c.fillStyle = 'rgba(12,18,34,.14)'; c.fillRect(-3, -8.8, 6, 1.1); c.strokeStyle = FALTE; c.lineWidth = .05; c.beginPath(); for (let i = -7; i <= 7; i++) { c.moveTo(i * .2 * b, -8.74); c.lineTo(i * .2 * b, -8.05); } c.stroke(); bogen(c, -1.6 * b, -8.8, 0, -8.66, 1.5 * b, -8.8, KANTE, .07); } /* geripptes Bündchen */
    else { bogen(c, -1.5 * b, -8.62, 0, -8.3, 1.45 * b, -8.62, pK.S, .06); naht(() => { c.moveTo(-1.5 * b, -8.84); c.quadraticCurveTo(0, -8.52, 1.45 * b, -8.84); }, nahtK); } /* Saumnaht mit Steppnaht */
    if (kleid === 'hoodie') { c.fillStyle = 'rgba(12,18,34,.13)'; c.beginPath(); c.moveTo(-.9 * b, -8.95); c.quadraticCurveTo(-.86 * b, -10.0, -.5 * b, -10.3); c.lineTo(.92 * b, -10.3); c.quadraticCurveTo(1.2 * b, -9.9, 1.22 * b, -8.95); c.closePath(); c.fill(); boegen(c, [[-.9 * b, -8.95, -.86 * b, -10.0, -.5 * b, -10.3], [.92 * b, -10.3, 1.2 * b, -9.9, 1.22 * b, -8.95]], pK.D, .07); linie(c, [-.5 * b, -10.3, .92 * b, -10.3], KANTE, .07); } /* Bauchtasche */
    if (kleid === 'hemd') { linie(c, [.02, -13.3, -.02, -8.2], pK.S, .07); linie(c, [.34, -13.2, .3, -8.2], FALTE, .05); for (let i = 0; i < 4; i++) { c.fillStyle = pK.D; c.beginPath(); c.arc(.17, -12.5 + i * 1.15, .085, 0, 7); c.fill(); c.fillStyle = pK.G; c.beginPath(); c.arc(.15, -12.53 + i * 1.15, .035, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(12,18,34,.1)'; L.rr(c, .72 * b, -12.3, .6 * b, .78, .06); c.fill(); c.strokeStyle = pK.S; c.lineWidth = .05; c.stroke(); linie(c, [.72 * b, -12.08, 1.32 * b, -12.08], pK.S, .05); } /* Knopfleiste, Knöpfe, Brusttasche */
    boegen(c, [[-1.32 * b, -10.55, -1.0 * b, -10.2, -.5 * b, -10.25], [-1.42 * b, -9.75, -1.0 * b, -9.45, -.66 * b, -9.6], [-1.12 * b, -12.3, -.8 * b, -11.7, -.78 * b, -11.0], [1.26 * b, -10.5, .95 * b, -10.1, .6 * b, -10.2], [-.3 * b, -9.3, .2 * b, -9.05, .7 * b, -9.3]], FALTE, .075); /* Faltenwurf */
    boegen(c, [[-1.3 * b, -10.7, -1.0 * b, -10.36, -.5 * b, -10.4], [1.24 * b, -10.66, .95 * b, -10.26, .6 * b, -10.36]], KANTE, .06);
    c.restore();
    // Schlagschatten des vorderen Arms auf dem Rumpf (in Körperkoordinaten, auf den Rumpf begrenzt)
    c.save(); rumpfPfad(); c.translate(0, -8.5); c.rotate(-neig); c.translate(-hx, -hy); c.clip(); const sx = VL ? -.45 : .45; c.strokeStyle = 'rgba(12,18,34,.07)'; for (const br of [1.9, 1.5, 1.1]) { c.lineWidth = br * b; c.beginPath(); c.moveTo(aV.S[0] + sx, aV.S[1] + .5); c.lineTo(aV.E[0] + sx, aV.E[1] + .3); c.lineTo(aV.W[0] + sx * .9, aV.W[1] + .3); c.stroke(); } /* Schatten fällt vom Licht weg */ c.restore();
    // Halsausschnitt, Kragen
    if (kleid === 'hemd') { c.fillStyle = 'rgba(12,18,34,.16)'; c.beginPath(); c.moveTo(-.62, -13.8); c.lineTo(.14, -13.1); c.lineTo(-.5, -12.66); c.lineTo(-.86, -13.5); c.closePath(); c.fill(); /* Schatten unter dem Kragen */
      c.fillStyle = pK.H; c.beginPath(); c.moveTo(-.62, -13.95); c.lineTo(.12, -13.28); c.lineTo(-.5, -12.85); c.lineTo(-.82, -13.6); c.closePath(); c.fill(); c.fillStyle = pK.G; c.beginPath(); c.moveTo(.7, -13.95); c.lineTo(.12, -13.28); c.lineTo(.72, -12.9); c.lineTo(.95, -13.6); c.closePath(); c.fill();
      linie(c, [-.5, -12.85, .12, -13.28, .72, -12.9], pK.S, .045); }
    else if (kleid === 'hoodie') { c.strokeStyle = pK.S; c.lineWidth = .46; c.beginPath(); c.moveTo(-.8, -13.9); c.quadraticCurveTo(-.5, -13.12, .1, -12.94); c.quadraticCurveTo(.72, -13.12, .9, -13.9); c.stroke(); c.strokeStyle = pK.H; c.lineWidth = .3; c.beginPath(); c.moveTo(-.78, -13.94); c.quadraticCurveTo(-.5, -13.22, .1, -13.04); c.quadraticCurveTo(.7, -13.22, .88, -13.94); c.stroke();
      const kf = stufe('#f4f6f8', 0, li); linie(c, [-.12, -12.95, -.2, -11.7], kf, .08); linie(c, [.34, -12.95, .44, -11.85], kf, .08); linie(c, [-.2, -11.74, -.21, -11.5], stufe('#9aa3ad', 0, li), .1); linie(c, [.44, -11.9, .46, -11.66], stufe('#9aa3ad', 0, li), .1); } /* Kapuzenrand, Kordeln mit Metallenden */
    else { bogen(c, -.52, -13.85, .06, -13.4, .62, -13.85, kleid === 'pulli' ? pK.S : pK.D, kleid === 'pulli' ? .34 : .2); bogen(c, -.52, -13.88, .06, -13.44, .62, -13.88, kleid === 'pulli' ? pK.H : pK.S, kleid === 'pulli' ? .2 : .1); }
  });

  // ----- 5. Haare zwischen Rumpf und Gesicht -----
  if (frisur === 'lang') kopfHaengend(() => { c.fillStyle = pA.S; c.beginPath(); c.moveTo(.5, -1); c.bezierCurveTo(.98, -.8, 1.06, -.2, 1, .4); c.bezierCurveTo(.98, 1.4, 1.36 + weh, 2.2, 1.2 + weh, 3.2); c.lineTo(1.0 + weh, 3.0); c.lineTo(.82 + weh, 3.4); c.lineTo(.6 + weh, 3.05); c.bezierCurveTo(.76, 2.2, .66, 1.2, .78, .5); c.closePath(); c.fill(); c.fillStyle = zuRgba(pA.D, .6); straehnen(c, [[.9, .5, .86, 1.8, .95, 3.0], [.8, .8, .76, 1.9, .78, 3.2]], .03, weh); c.fillStyle = zuRgba(pA.H, .5); straehnen(c, [[.86, .3, .9, 1.4, 1.0, 2.6]], .03, weh); });
  if (frisur === 'bob') kopf(() => { c.fillStyle = pA.S; c.beginPath(); c.moveTo(.5, -1); c.bezierCurveTo(1.0, -.8, 1.1, 0, 1.04, .7); c.quadraticCurveTo(1.0, 1.0, .82, 1.16); c.quadraticCurveTo(.84, .6, .76, -.3); c.closePath(); c.fill(); });

  // ----- 6. Kopf -----
  const kappe = (stirn) => { c.beginPath(); c.moveTo(.94, -.36); c.bezierCurveTo(1.06, -1.0, .56, -1.43, -.08, -1.41); c.bezierCurveTo(-.96, -1.39, -1.22, -.6, -1.08, .05); stirn(); c.closePath(); };
  const stirnlinie = () => { /* Haaransatz von der Schläfe (−0.38, −0.28) zur vorderen Stirn (0.94, −0.36) */
    if (frisur === 'seite') { c.bezierCurveTo(-.3, -.7, -.05, -.95, .12, -.96); c.bezierCurveTo(.3, -.7, .66, -.5, .94, -.36); }
    else if (frisur === 'bob') { c.bezierCurveTo(-.2, -.5, .0, -.74, .2, -.66); c.lineTo(.26, -.76); c.bezierCurveTo(.5, -.8, .8, -.62, .94, -.36); }
    else if (frisur === 'zopf' || frisur === 'dutt') c.bezierCurveTo(-.2, -.95, .55, -.95, .94, -.36);
    else if (frisur === 'lang') c.bezierCurveTo(-.3, -.95, .35, -1.0, .94, -.36);
    else { c.quadraticCurveTo(-.34, -.55, -.22, -.7); c.quadraticCurveTo(-.12, -.67, -.07, -.61); c.quadraticCurveTo(-.03, -.7, .05, -.76); c.quadraticCurveTo(.15, -.71, .19, -.65); c.quadraticCurveTo(.25, -.75, .35, -.8);
      c.quadraticCurveTo(.45, -.75, .49, -.69); c.quadraticCurveTo(.55, -.77, .65, -.78); c.quadraticCurveTo(.75, -.71, .79, -.63); c.quadraticCurveTo(.86, -.56, .94, -.36); } }; /* kurze Stirnfransen: feine, nach vorn fallende Spitzen */
  const haarForm = () => {
    if (frisur === 'locken') { c.beginPath(); c.moveTo(LOCKEN_RAND.start[0], LOCKEN_RAND.start[1]); for (const q of LOCKEN_RAND.seg) c.quadraticCurveTo(q[0], q[1], q[2], q[3]); c.closePath(); return; }
    if (frisur === 'lang') { kappe(() => { c.bezierCurveTo(-1.1, 1.4, -1.5 + weh, 2.4, -1.22 + weh, 3.4); c.lineTo(-1.0 + weh, 3.25); c.lineTo(-.8 + weh, 3.6); c.lineTo(-.58 + weh, 3.3); c.lineTo(-.36 + weh, 3.42); c.bezierCurveTo(-.5, 2.3, -.26, 1.3, -.42, .5); c.bezierCurveTo(-.5, .1, -.44, -.1, -.38, -.28); stirnlinie(); }); return; }
    if (frisur === 'bob') { kappe(() => { c.bezierCurveTo(-1.16, .55, -1.14, .95, -.96, 1.24); c.lineTo(-.82, 1.1); c.lineTo(-.68, 1.3); c.lineTo(-.52, 1.12); c.lineTo(-.38, 1.26); c.quadraticCurveTo(-.2, 1.16, -.14, .92); c.bezierCurveTo(-.3, .5, -.36, .1, -.32, -.25); stirnlinie(); }); return; }
    kappe(() => { c.bezierCurveTo(-1.04, .36, -.92, .6, -.74, .7); c.quadraticCurveTo(-.62, .34, -.5, .24); c.lineTo(-.38, -.28); stirnlinie(); });
  };
  kopf(() => {
    // Kopfform mit Stirn, Wangenknochen, Kiefer und Kinn; runder Verlauf (Licht von vorn oben)
    const kopfPfad = () => { c.beginPath(); c.moveTo(-.05, -1.16); c.bezierCurveTo(.5, -1.18, .9, -.82, .93, -.36); c.bezierCurveTo(.95, -.2, .9, -.12, .91, -.04); c.bezierCurveTo(.98, .16, .93, .42, .8, .62); c.bezierCurveTo(.72, .8, .62, .95, .5, 1.03);
      c.bezierCurveTo(.38, 1.15, .12, 1.17, -.02, 1.08); c.bezierCurveTo(-.4, .9, -.7, .6, -.8, .25); c.bezierCurveTo(-1, -.2, -.95, -1.14, -.05, -1.16); c.closePath(); };
    const fein = g * KS > 22; /* Detailstufe Gesicht: weiche Schattierung und Iris-Verlauf erst ab etwa 22 px pro 10 cm (darunter sieht man sie nicht, spart Zeit) */
    c.save(); kopfPfad(); const kg = c.createRadialGradient(VL ? .42 : -.08, -.42, .12, VL ? .18 : .06, -.1, 1.55); kg.addColorStop(0, pH.H); kg.addColorStop(.4, pH.B); kg.addColorStop(.8, pH.S); kg.addColorStop(1, pH.D); c.fillStyle = kg; c.fill(); c.clip();
    c.globalAlpha = .34; c.fillStyle = pH.S; c.beginPath(); c.moveTo(-.9, .0); c.quadraticCurveTo(-.4, .5, .1, .96); c.quadraticCurveTo(.36, 1.1, .56, .96); c.lineTo(.6, 1.3); c.lineTo(-1, 1.3); c.closePath(); c.fill(); c.globalAlpha = 1; /* Schatten unter Wange und Kiefer */
    if (fein) { weich(c, .08, -.07, .26, .15, pH.S, .5); weich(c, .63, -.07, .18, .14, pH.S, .5); weich(c, -.42, -.15, .26, .34, pH.S, .35); weich(c, .16, .42, .2, .26, pH.S, .3); /* Augenhöhlen, Schläfe, Mulde unter dem Wangenknochen */
      weich(c, VL ? .3 : .05, -.52, .42, .2, pH.H, .5); weich(c, .0, .16, .22, .12, pH.H, .4); weich(c, -.04, .4, .3, .2, 'rgb(214,110,96)', .14); weich(c, .6, .3, .1, .08, 'rgb(214,110,96)', .16); } /* Licht auf Stirn und Wangenknochen, leicht durchblutete Wange und Nasenspitze */
    else { c.globalAlpha = .3; c.fillStyle = pH.S; c.beginPath(); c.ellipse(.08, -.07, .24, .13, 0, 0, 7); c.moveTo(.8, -.07); c.ellipse(.63, -.07, .17, .12, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (frisur !== 'glatze' && frisur !== 'kopftuch') { c.globalAlpha = .3; c.save(); c.translate(.03, .09); haarForm(); c.fill(); c.restore(); c.globalAlpha = 1; } /* Schatten der Haare auf der Stirn */
    if (frisur === 'glatze') weich(c, VL ? .15 : -.2, -.86, .42, .2, '#ffffff', .25);
    c.restore();
    // Nase in Dreiviertelansicht: weich schattierte Seitenfläche, Lichtkante auf dem Nasenrücken, runde Spitze, Nasenflügel, Nasenloch, weicher Schatten auf der Oberlippe
    if (fein) { weich(c, .45, .12, .07, .26, pH.S, VL ? .75 : .5, -.15); weich(c, .42, .36, .09, .07, pH.S, .6); weich(c, VL ? .42 : .56, .49, .1, .04, pH.D, .3); }
    else { c.globalAlpha = .4; c.fillStyle = pH.S; c.beginPath(); c.moveTo(.43, -.1); c.quadraticCurveTo(.5, .12, .5, .28); c.quadraticCurveTo(.46, .38, .38, .38); c.quadraticCurveTo(.42, .22, .39, .06); c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.globalAlpha = .22; c.strokeStyle = pH.D; c.lineWidth = .02; c.beginPath(); c.moveTo(.4, .32); c.bezierCurveTo(.37, .35, .37, .4, .42, .42); c.stroke(); /* Nasenflügelfurche, nur angedeutet */
    c.globalAlpha = .38; c.lineWidth = .022; c.beginPath(); c.moveTo(.6, .35); c.quadraticCurveTo(.58, .415, .53, .425); c.stroke(); c.globalAlpha = 1; /* Unterkante der Nasenspitze */
    c.fillStyle = stufe(misch(haut, '#2a1210', .62), 0, li); c.beginPath(); c.moveTo(.47, .415); c.quadraticCurveTo(.52, .395, .57, .415); c.quadraticCurveTo(.52, .43, .47, .415); c.fill(); /* Nasenloch */
    c.globalAlpha = .4; c.strokeStyle = pH.H; c.lineWidth = .03; c.beginPath(); c.moveTo(.5, -.08); c.quadraticCurveTo(.56, .08, .57, .19); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.24)'; c.beginPath(); c.ellipse(.565, .27, .04, .045, 0, 0, 7); c.fill(); /* Glanz auf der Nasenspitze */
    // Augen: mandelförmige Lidspalte (das Oberlid deckt den oberen Irisrand knapp ab), Augapfel mit Schatten des Oberlids, Iris mit dunklem Rand, Pupille, kleiner Glanzpunkt zum Licht hin,
    // Oberlid mit Wimpernkranz, Lidfalte, Unterlid mit heller Lidkante; das hintere Auge ist in der Dreiviertelansicht schmaler
    const iris = stufe(o.augen || '#5b3a22', 0, li), irisD = stufe(o.augen || '#5b3a22', -.5, li), weiss = stufe('#efe9e3', 0, li), lid = stufe(misch(haut, '#1c1412', .82), 0, li);
    for (const [ax, aw, sc] of [[.08, .15, 1], [.62, .115, .9]]) { const oy = -.074 * sc, uy = .058 * sc;
      const oben = () => { c.moveTo(ax - aw, .016); c.bezierCurveTo(ax - aw * .55, oy * 1.3, ax + aw * .3, oy * 1.36, ax + aw, -.004); };
      c.save(); c.beginPath(); oben(); c.bezierCurveTo(ax + aw * .45, uy * 1.3, ax - aw * .5, uy * 1.25, ax - aw, .016); c.fillStyle = weiss; c.fill(); c.clip();
      const ix = ax + .016, iy = .002, ir = .064 * sc;
      if (fein) { const ig = c.createRadialGradient(ix - .008, iy - .008, ir * .15, ix, iy, ir); ig.addColorStop(0, stufe(o.augen || '#5b3a22', .3, li)); ig.addColorStop(.62, iris); ig.addColorStop(1, irisD); c.fillStyle = ig; } else c.fillStyle = iris;
      c.beginPath(); c.arc(ix, iy, ir, 0, 7); c.fill(); c.fillStyle = '#120d0b'; c.beginPath(); c.arc(ix, iy, ir * .44, 0, 7); c.fill();
      c.globalAlpha = .28; c.strokeStyle = 'rgb(70,40,30)'; c.lineWidth = .045 * sc; c.beginPath(); c.translate(0, .022); oben(); c.stroke(); c.translate(0, -.022); c.globalAlpha = 1; /* Schatten des Oberlids auf dem Augapfel */
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(ix - ir * .36, iy - ir * .38, ir * .24, 0, 7); c.fill(); c.restore();
      c.strokeStyle = lid; c.lineWidth = .034 * sc; c.beginPath(); c.moveTo(ax - aw - .01, .018); c.bezierCurveTo(ax - aw * .55, oy * 1.3 - .006, ax + aw * .3, oy * 1.36 - .006, ax + aw + .012, -.008); c.lineTo(ax + aw + .04, -.026); c.stroke(); /* Oberlid mit Wimpern, außen leicht auslaufend */
      bogen(c, ax - aw * .85, -.082 * sc, ax + aw * .05, -.2 * sc, ax + aw * .95, -.09 * sc, pH.S, .022); /* Lidfalte */
      bogen(c, ax - aw * .75, .05 * sc, ax, .1 * sc, ax + aw * .85, .024, pH.S, .018); if (fein) bogen(c, ax - aw * .6, .062 * sc, ax, .106 * sc, ax + aw * .7, .036, pH.H, .012); } /* Unterlid, helle Lidkante */
    const br = stufe(frisur === 'kopftuch' || frisur === 'glatze' ? '#3d2a22' : misch(haar, '#1a1210', hellig(haar) > .5 ? .45 : .3), 0, li);
    c.fillStyle = br; c.beginPath(); c.moveTo(-.12, -.24); c.quadraticCurveTo(.04, -.37, .27, -.33); c.quadraticCurveTo(.06, -.31, -.12, -.24); c.moveTo(.5, -.31); c.quadraticCurveTo(.58, -.37, .66, -.36); c.quadraticCurveTo(.74, -.33, .78, -.25); c.quadraticCurveTo(.7, -.31, .5, -.31); c.fill(); /* Brauen: innen kräftiger, nach außen spitz auslaufend */
    // Mund: Lippen mit Ober- und Unterlippe
    const lf = misch(haut, '#b5483f', .46), lp = farben(lf, li, true);
    if (o.mund === 'offen') { c.fillStyle = lp.S; c.beginPath(); c.moveTo(.12, .6); c.quadraticCurveTo(.26, .54, .37, .585); c.quadraticCurveTo(.48, .54, .64, .58); c.bezierCurveTo(.64, 1.06, .16, 1.06, .12, .6); c.fill();
      c.fillStyle = '#5a1d22'; c.beginPath(); c.moveTo(.17, .625); c.quadraticCurveTo(.38, .66, .59, .61); c.bezierCurveTo(.57, .96, .21, .96, .17, .625); c.fill(); c.fillStyle = stufe('#c96a6a', 0, li); c.beginPath(); c.ellipse(.38, .88, .13, .06, 0, 0, 7); c.fill();
      c.fillStyle = stufe('#fbfaf7', 0, li); c.beginPath(); c.moveTo(.19, .635); c.quadraticCurveTo(.38, .67, .57, .62); c.lineTo(.56, .71); c.quadraticCurveTo(.38, .76, .2, .72); c.fill(); }
    else if (o.mund === 'neutral') { c.fillStyle = lp.B; c.beginPath(); c.moveTo(.2, .68); c.quadraticCurveTo(.38, .7, .57, .665); c.quadraticCurveTo(.4, .82, .2, .68); c.fill(); c.fillStyle = lp.S; c.beginPath(); c.moveTo(.18, .68); c.quadraticCurveTo(.3, .62, .38, .65); c.quadraticCurveTo(.46, .62, .59, .66); c.quadraticCurveTo(.38, .715, .18, .68); c.fill(); bogen(c, .18, .68, .38, .71, .59, .66, lp.D, .035); }
    else { c.fillStyle = lp.B; c.beginPath(); c.moveTo(.15, .64); c.quadraticCurveTo(.4, .76, .63, .62); c.quadraticCurveTo(.42, .92, .15, .64); c.fill(); c.fillStyle = lp.S; c.beginPath(); c.moveTo(.13, .63); c.quadraticCurveTo(.28, .59, .37, .63); c.quadraticCurveTo(.46, .59, .65, .61); c.quadraticCurveTo(.4, .75, .13, .63); c.fill();
      bogen(c, .13, .63, .4, .76, .65, .61, lp.D, .035); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(.42, .78, .1, .025, -.1, 0, 7); c.fill(); }
    bogen(c, .26, .98, .4, 1.02, .52, .95, pH.S, .035); /* Kinnfalte */
    // Haare
    if (frisur === 'kopftuch') { const pT = farben(o.tuch || '#5b7fb8', li), tg = c.createLinearGradient(-1.4, 0, 1.1, 0); tg.addColorStop(0, pT.D); tg.addColorStop(.35, pT.S); tg.addColorStop(.7, pT.B); tg.addColorStop(.9, pT.H); tg.addColorStop(1, pT.B);
      c.fillStyle = tg; c.beginPath(); c.moveTo(.97, -.25); c.bezierCurveTo(1.06, -.95, .56, -1.4, -.08, -1.38); c.bezierCurveTo(-.95, -1.36, -1.2, -.55, -1.1, .25); c.bezierCurveTo(-1.05, .95, -1.4, 1.35, -1.5, 2.05); c.quadraticCurveTo(-.2, 2.5, 1.1, 2.05); c.bezierCurveTo(1.05, 1.6, .8, 1.35, .62, 1.14); c.bezierCurveTo(.86, .86, .99, .3, .97, -.25);
      c.moveTo(.9, -.35); c.bezierCurveTo(.93, .2, .8, .75, .55, 1); c.bezierCurveTo(.4, 1.14, .1, 1.16, -.12, .98); c.bezierCurveTo(-.5, .6, -.55, -.1, -.32, -.5); c.bezierCurveTo(-.05, -.82, .6, -.8, .9, -.35); c.fill('evenodd');
      c.fillStyle = pT.D; c.beginPath(); c.moveTo(-.12, .98); c.bezierCurveTo(.1, 1.16, .4, 1.14, .55, 1); c.lineTo(.62, 1.14); c.bezierCurveTo(.5, 1.5, .1, 1.5, -.4, 1.2); c.closePath(); c.fill(); /* Schatten unter dem Kinn */
      boegen(c, [[-.9, .9, -.6, 1.6, -.9, 2.1], [-.4, 1.3, -.2, 1.8, -.3, 2.3], [.5, 1.4, .6, 1.8, .5, 2.2], [-1.0, -.2, -.7, .4, -.6, 1.0], [-.34, -.56, -.6, -.1, -.4, .7]], zuRgba(pT.D, .55), .06); boegen(c, [[-.7, -1.05, -.2, -1.24, .4, -1.02], [-1.0, .5, -1.1, 1.2, -1.3, 1.8]], zuRgba(pT.G, .6), .07); } /* weiche Stofffalten, Glanz */
    else if (frisur !== 'glatze') {
      if (frisur === 'dutt') { const dg = c.createRadialGradient(-.6, -1.4, .05, -.72, -1.24, .56); dg.addColorStop(0, pA.H); dg.addColorStop(.5, pA.B); dg.addColorStop(1, pA.D); c.fillStyle = dg; c.beginPath(); c.arc(-.72, -1.24, .54, 0, 7); c.fill();
        boegen(c, [[-1.1, -1.1, -.9, -1.7, -.36, -1.36], [-.98, -.98, -.5, -1.5, -.34, -1.1], [-1.2, -1.36, -.76, -1.8, -.3, -1.5]], pA.D, .045); }
      const hg = c.createRadialGradient(VL ? .25 : -.35, -1.15, .1, -.1, -.5, frisur === 'lang' ? 3.6 : 1.9); hg.addColorStop(0, pA.H); hg.addColorStop(frisur === 'lang' ? .25 : .45, pA.B); hg.addColorStop(1, pA.D); c.fillStyle = hg; haarForm(); c.fill();
      c.save(); haarForm(); c.clip(); if (fein) { c.globalAlpha = .35; c.strokeStyle = pA.D; c.lineWidth = .2; haarForm(); c.stroke(); c.globalAlpha = 1; } /* Volumen: zum Rand hin dunkler (die Haare wölben sich vom Licht weg) */
      const gl = dunkelH ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.22)', sd = dunkelH ? 'rgba(0,0,0,.42)' : 'rgba(34,18,8,.3)', sh = dunkelH ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.16)', sf = dunkelH ? 'rgba(255,255,255,.07)' : 'rgba(40,20,10,.17)';
      /* Strähnen: spitz zulaufende dunkle Haarbüschel, daneben helle; dazu feine Einzelhaare */
      const str = (l, dx = 0) => { c.fillStyle = sd; straehnen(c, l, .05, dx); c.save(); c.translate(VL ? .05 : -.05, .03); c.fillStyle = sh; straehnen(c, l, .04, dx); c.restore();
        if (fein) { c.strokeStyle = sf; c.lineWidth = .012; c.beginPath(); for (const q of l) for (const e of [-.075, .07]) { c.moveTo(q[0] + e, q[1]); c.quadraticCurveTo(q[2] + e * 1.2 + dx * .5, q[3], q[4] + e * .5 + dx, q[5]); } c.stroke(); } };
      const glanz = (l, w, dx = 0) => { c.fillStyle = gl; straehnen(c, l, w, dx); };
      if (frisur === 'locken') { /* Locken: viele kleine Ringel, je eine dunkle Innenseite und eine helle Kante zum Licht */
        c.lineWidth = .03; c.strokeStyle = sd; c.beginPath(); for (const [px, py, r, a] of LOCKEN) { c.moveTo(px + cos(a) * r, py + sin(a) * r); c.arc(px, py, r, a, a + 3.6); } c.stroke();
        if (fein) { c.lineWidth = .028; c.strokeStyle = gl; c.beginPath(); for (const [px, py, r, a] of LOCKEN) { const b = VL ? 4.9 : 3.6; c.moveTo(px + cos(b) * r * 1.15, py + sin(b) * r * 1.15); c.arc(px, py, r * 1.15, b, b + 1.3); } c.stroke(); } }
      else if (frisur === 'seite') { str([[.12, -1.36, -.5, -1.3, -1.0, -.5], [.12, -1.36, -.4, -1.0, -.84, .0], [.12, -1.3, -.2, -.9, -.5, -.2], [.14, -1.36, .7, -1.2, .92, -.6], [.14, -1.3, .5, -1.0, .66, -.56], [-.9, -.9, -1.12, -.3, -.9, .46], [.1, -1.32, -.1, -1.1, -.2, -.72]]);
        glanz([[.0, -1.32, -.5, -1.14, -.8, -.6], [.24, -1.34, .62, -1.16, .8, -.76]], .06); bogen(c, .12, -1.4, .1, -1.18, .12, -.96, pA.D, .05); /* Scheitel */ }
      else if (frisur === 'lang') { str([[.1, -1.36, -.7, -1.3, -1.02, -.2], [.1, -1.36, -.5, -1.0, -.7, .1], [.2, -1.36, .7, -1.2, .9, -.6], [.15, -1.34, .3, -1.0, .4, -.8]]); c.fillStyle = sd; straehnen(c, [[-.95, .2, -1.0, 1.4, -1.06, 2.9], [-.7, .3, -.72, 1.6, -.8, 3.2], [-.52, .9, -.5, 2, -.56, 3.1], [-1.1, .6, -1.2, 1.8, -1.2, 3.1], [-.82, .5, -.9, 1.7, -.95, 3.3]], .025, weh); c.fillStyle = sh; straehnen(c, [[-.88, .3, -.92, 1.5, -.98, 3.0], [-.6, .5, -.62, 1.7, -.68, 3.2]], .022, weh);
        glanz([[-.2, -1.28, -.76, -1.0, -.9, -.3], [.3, -1.32, .66, -1.12, .82, -.7]], .065); glanz([[-.84, .6, -.86, 1.4, -.92, 2.3]], .045, weh); }
      else if (frisur === 'bob') { str([[.2, -1.38, -.6, -1.3, -1.06, -.3], [.2, -1.36, -.4, -1.0, -.74, -.1], [-1.0, -.2, -1.1, .5, -.92, 1.1], [-.74, -.1, -.86, .6, -.66, 1.2], [-.5, .0, -.6, .6, -.44, 1.16], [.24, -1.36, .72, -1.2, .92, -.6], [.2, -1.3, .1, -1.0, .2, -.7]]);
        glanz([[-.1, -1.3, -.7, -1.08, -.92, -.4], [.36, -1.32, .7, -1.14, .84, -.74]], .065); glanz([[-.88, .1, -.96, .6, -.84, 1.0]], .04); }
      else { str([[-.2, -1.38, -.8, -1.2, -1.04, -.3], [-.1, -1.36, -.6, -1.0, -.84, .2], [.1, -1.38, .5, -1.3, .86, -.74], [.0, -1.3, .2, -1.1, .2, -.8], [-.3, -1.2, -.4, -.9, -.22, -.72], [-.66, -.6, -.8, -.1, -.72, .5], [.4, -1.26, .52, -1.04, .5, -.8], [.2, -1.32, .4, -1.1, .66, -.88], [-.5, -1.1, -.7, -.7, -.62, -.2]]);
        glanz([[-.5, -1.18, .0, -1.4, .5, -1.12], [-.7, -1.0, -.86, -.7, -.92, -.3]], .06); }
      c.restore(); /* Ende Beschnitt auf die Frisur */
      if (frisur === 'zopf') { c.fillStyle = stufe(o.haargummi || '#f43f5e', 0, li); c.beginPath(); c.ellipse(-.98, -.62, .16, .3, -.5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-.96, -.72, .05, .12, -.5, 0, 7); c.fill(); }
    }
    // Ohr (bei kurzen Frisuren sichtbar): Ohrmuschel mit Krempe (Helix), Gegenleiste (Anthelix), dunkler Muschelgrube, Ohrklappe (Tragus) und Ohrläppchen
    if (!['lang', 'bob', 'kopftuch'].includes(frisur)) { const ohr = () => { c.beginPath(); c.moveTo(-.5, -.17); c.bezierCurveTo(-.66, -.27, -.87, -.15, -.85, .1); c.bezierCurveTo(-.84, .3, -.76, .44, -.64, .48); c.bezierCurveTo(-.55, .51, -.5, .43, -.52, .35); c.bezierCurveTo(-.54, .27, -.49, .18, -.49, .08); c.closePath(); };
      c.fillStyle = pH.S; ohr(); c.fill(); c.save(); c.translate(-.66, .14); c.scale(.86, .88); c.translate(.66 + .02, -.14); c.fillStyle = pH.B; ohr(); c.fill(); c.restore();
      c.globalAlpha = .55; bogen(c, -.53, -.19, -.84, -.24, -.81, .12, pH.H, .03); c.globalAlpha = 1; bogen(c, -.56, -.11, -.78, -.1, -.73, .2, pH.S, .035); /* Krempe mit Lichtkante, Falte darunter */
      c.globalAlpha = .5; bogen(c, -.6, -.04, -.7, .08, -.64, .26, pH.H, .028); c.globalAlpha = .7; c.fillStyle = pH.D; c.beginPath(); c.ellipse(-.585, .13, .05, .09, -.1, 0, 7); c.fill(); c.globalAlpha = 1; /* Gegenleiste, Muschelgrube */
      c.fillStyle = pH.B; c.beginPath(); c.ellipse(-.505, .14, .032, .05, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(214,110,96,.16)'; c.beginPath(); c.ellipse(-.62, .4, .07, .07, 0, 0, 7); c.fill(); } /* Ohrklappe, gut durchblutetes Ohrläppchen */
    if (o.brille) { /* Schutzbrille: durchgehende klare Scheibe, farbiger Bügel mit Seitenschutz */
      const rf = typeof o.brille === 'string' ? o.brille : '#f59e0b', pR = farben(rf, li);
      c.fillStyle = 'rgba(206,236,255,.38)'; c.beginPath(); c.moveTo(-.3, -.27); c.lineTo(.9, -.27); c.quadraticCurveTo(.97, .0, .88, .22); c.quadraticCurveTo(.7, .32, .5, .2); c.quadraticCurveTo(.4, .08, .3, .2); c.quadraticCurveTo(.0, .36, -.26, .22); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(60,96,132,.8)'; c.lineWidth = .045; c.stroke();
      c.fillStyle = pR.S; c.beginPath(); c.moveTo(-.3, -.3); c.lineTo(-.2, -.3); c.lineTo(-.2, .24); c.lineTo(-.36, .1); c.closePath(); c.fill(); /* Seitenschutz */
      linie(c, [-.3, -.12, -.66, -.02], pR.S, .14); linie(c, [-.3, -.14, -.64, -.05], pR.H, .05); linie(c, [-.28, -.28, .92, -.28], pR.B, .1); linie(c, [-.2, -.31, .88, -.31], pR.G, .03);
      linie(c, [-.06, .14, .1, -.14], 'rgba(255,255,255,.85)', .055); linie(c, [.06, .16, .16, -.02], 'rgba(255,255,255,.6)', .04); linie(c, [.6, .1, .7, -.1], 'rgba(255,255,255,.6)', .04); }
    if (o.kopfhoerer) { const kf = typeof o.kopfhoerer === 'string' ? o.kopfhoerer : '#e11d48', pO = farben(kf, li), sw = stufe('#1f2937', 0, li);
      c.strokeStyle = sw; c.lineWidth = .22; c.beginPath(); c.moveTo(-.66, -.25); c.bezierCurveTo(-.75, -1.25, -.2, -1.62, .2, -1.57); c.bezierCurveTo(.55, -1.55, .85, -1.2, .95, -.65); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .05; c.beginPath(); c.moveTo(-.6, -.8); c.bezierCurveTo(-.5, -1.4, -.1, -1.6, .2, -1.62); c.stroke();
      c.fillStyle = sw; L.rr(c, .88, -.35, .2, .7, .1); c.fill();
      c.fillStyle = sw; c.beginPath(); c.ellipse(-.64, .12, .46, .6, -.08, 0, 7); c.fill(); const og = c.createRadialGradient(-.76, -.04, .04, -.68, .12, .5); og.addColorStop(0, pO.G); og.addColorStop(.5, pO.B); og.addColorStop(1, pO.D); c.fillStyle = og; c.beginPath(); c.ellipse(-.68, .12, .35, .49, -.08, 0, 7); c.fill();
      c.strokeStyle = pO.D; c.lineWidth = .04; c.beginPath(); c.ellipse(-.68, .12, .2, .3, -.08, 0, 7); c.stroke(); }
  });

  // ----- 7. vorderer Arm -----
  armMalen(aV, false, o.handV || (rV ? 'faust' : undefined), o.halteV);
  c.restore();
  const kw = welt(KO);
  return { kopf: kw, kopfR: 1.25 * KS * g, scheitel: kw[1] - 1.4 * KS * g, handV: welt(aV.griff), handH: welt(aH.griff) };
};
M.figur.HAUT = HAUT; M.figur.HAAR = HAAR; M.figur.ton = ton; M.figur.farben = (hex, li = 1) => farben(hex, li, true); /* Farbstufen D, S, B, H, G der Haut (für Arme passend zur Hand) */
// einzelne Hand (Nahaufnahmen, Geräte, Prüfbilder): Ursprung = Handgelenk, Einheit 10 cm, x zeigt zu den Fingern; w = Drehung der Hand, bl = −1 spiegelt.
// art: 'locker' | 'offen' | 'faust' | 'griff' | 'flach' | 'stoss' | 'kugel' (Faust um einen Kugelknauf, Kugel bei M.figur.hand.KUGEL = [x, y, r]).
// o (optional): { handschuh: '#rrggbb' (keine Nägel), obj: c => … (Griff/Kugel, wird zwischen hinteren und vorderen Fingern gezeichnet),
//   dreh: Winkel, um den das fertige Bild später noch gedreht wird (zwischengespeicherte Bilder) }.
// Das Licht kommt im Bild immer von links oben – es wird aus der aktuellen Transformation (Spiegelung, Drehung, y nach oben) berechnet.
M.figur.hand = (c, art, haut = 'mittel', li = 1, w = 0, bl = 1, o = {}) => { c.save(); c.scale(bl, 1); c.rotate(w); c.lineCap = 'round'; c.lineJoin = 'round';
  const T = c.getTransform(), det = T.a * T.d - T.b * T.c || 1, pp = Math.sqrt(Math.abs(det)), dr = o.dreh || 0, sx = -.6 * cos(dr) - .8 * sin(dr), sy = .6 * sin(dr) - .8 * cos(dr);
  let lx = (T.d * sx - T.c * sy) / det, ly = (-T.b * sx + T.a * sy) / det; const l = Math.hypot(lx, ly) || 1; lx /= l; ly /= l;
  const p = o.handschuh ? farben(o.handschuh, li) : farben(wahl(HAUT, haut, 'mittel'), li, true);
  hand(c, art === 'locker' ? 'ruhe' : art, p, { lx, ly, f: pp < 9 ? 0 : pp < 19 ? 1 : 2, n: !o.handschuh, obj: o.obj }); c.restore(); };
M.figur.hand.KUGEL = KUGEL;
})();
