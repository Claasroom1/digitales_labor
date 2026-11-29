// Digitales Labor – Biologie: Nervensystem, Nervenzelle & Synapse, Mitose & Meiose, Lernen & Gedächtnis
// Alle Zeichnungen sind eigene Canvas-Zeichnungen (Verläufe, Glanz, Schatten), keine Bilder aus Lehrwerken.
'use strict';
(function () {
const h = L.h;
const BIO = L.BEREICHE.biologie;
if (!BIO.includes('Nerven & Sinne')) { const i = BIO.indexOf('Genetik'); BIO.splice(i < 0 ? BIO.length - 1 : i, 0, 'Nerven & Sinne'); }

// ---------- gemeinsame Hilfen ----------
const fnt = (px, gew = 400) => gew + ' ' + Math.round(px) + 'px Segoe UI, sans-serif';
const umbrechen = (c, text, maxW) => { const zeilen = [];
  for (const absatz of String(text).split('\n')) { let z = '';
    for (const w of absatz.split(' ')) { const t = z ? z + ' ' + w : w; if (z && c.measureText(t).width > maxW) { zeilen.push(z); z = w; } else z = t; }
    zeilen.push(z); }
  return zeilen; };
const glatt = (c, P, zu = true) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = P.length; c.beginPath();
  if (zu) { c.moveTo(...m(P[n - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...m(p, P[(i + 1) % n]))); c.closePath(); }
  else { c.moveTo(...P[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], ...m(P[i], P[i + 1])); c.lineTo(...P[n - 1]); } };
const kugel = (c, x, y, r, innen, aussen) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, innen); g.addColorStop(1, aussen); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// Fußball: Kugel mit schwarzen Fünfecken (am Rand perspektivisch verkürzt), Nähten, Eigenschatten und Glanzlicht; dreh = Rollwinkel
const fussball = (c, x, y, r, dreh = 0) => { c.save(); c.translate(x, y); const T = Math.PI * 2;
  let g = c.createRadialGradient(-r * .35, -r * .4, r * .08, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.65, '#eceff3'); g.addColorStop(1, '#aab2be'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, T); c.fill();
  c.save(); c.clip(); c.rotate(dreh); const eck = rr => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * T / 5; i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); };
  c.strokeStyle = 'rgba(75,85,99,.8)'; c.lineWidth = r * .045; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * T / 5, b = a + T / 10; c.moveTo(Math.cos(a) * r * .34, Math.sin(a) * r * .34); c.lineTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); c.lineTo(Math.cos(b) * r * .78, Math.sin(b) * r * .78); c.moveTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); c.lineTo(Math.cos(a - T / 10) * r * .78, Math.sin(a - T / 10) * r * .78); } c.stroke(); /* Nähte */
  c.fillStyle = '#1b1f27'; eck(r * .34); c.fill(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * T / 5; c.save(); c.translate(Math.cos(a) * r * .93, Math.sin(a) * r * .93); c.rotate(a + Math.PI / 2); c.scale(1, .5); eck(r * .34); c.fill(); c.restore(); }
  c.restore(); g = c.createRadialGradient(-r * .2, -r * .25, r * .45, 0, 0, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(15,23,42,.42)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, T); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * .38, -r * .45, r * .22, r * .12, -.7, 0, T); c.fill(); c.strokeStyle = 'rgba(30,41,59,.7)'; c.lineWidth = r * .04; c.beginPath(); c.arc(0, 0, r, 0, T); c.stroke(); c.restore(); };
const ease = q => q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const wink = (a, b, t) => { let d = b - a; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };
const mittel = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
const mischen = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// ---------- Labor-Look: gemeinsame Bausteine aus malen.js ----------
const M = L.mal;
// Kategoriefarbe: im hellen Design eine Stufe dunkler, damit helle Farben (Gelb, Hellgrau) auf hellem Grund sichtbar bleiben
const kat = f => (!f || L.dunkel() ? f : M.mischen(f, '#000', .3));
// Höhe einer M.karte (Titel + Text) vorab, k = Schriftskala
const kartenH = (c, titel, text, w, k = 1, streifen = true) => { const ib = w - 28 * k - (streifen ? 12 * k : 0); c.font = M.schrift('titel', k); const tz = titel ? M.zeilen(c, titel, ib).length : 0; c.font = M.schrift('text', k); const xz = text ? M.zeilen(c, text, ib).length : 0;
  return (xz ? 27 * k + (tz ? (tz - 1) * 22 * k + 24 * k : 2 * k) + (xz - 1) * 20 * k : 27 * k + (tz - 1) * 22 * k) + 18 * k; };
const kVon = fs => L.clamp(fs / 15, .85, 1.2);
// Infotafel → M.karte mit Farbstreifen; liefert die Höhe
const tafel = (c, x, y, w, titel, text, farbe, fs) => { const k = kVon(fs), hh = kartenH(c, titel, text, w, k, !!farbe);
  M.karte(c, x, y, w, hh, { titel, text, farbe: farbe || undefined, streifen: !!farbe, k, ueberBild: true, textFarbe: 'text' }); return hh; };
// Beschriftungsschild → M.schild (Kategorie-Rand); liefert { x0, w }
const schild = (c, x, y, text, farbe, fs, ausr = 'left') => { const b = M.schild(c, text, x, y, { al: ausr, farbe: kat(farbe), k: L.clamp(fs / 14, .9, 1.25) }); return { x0: b.x, w: b.w }; };
// Beschriftung mit Linie zum Objekt (Bildschirmkoordinaten) → M.beschriftung
const beschrifte = (c, ax, ay, lx, ly, text, farbe, fs, W) => { void W; M.beschriftung(c, text, ax, ay, lx, ly, { al: lx < ax ? 'right' : 'left', farbe: kat(farbe), k: L.clamp(fs / 14, .9, 1.25) }); };
// Punkt bei Anteil q entlang eines Linienzugs, und Teil-Linienzug bis q
const laengen = P => { const d = []; let g = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); d.push(l); g += l; } return { d, g }; };
const entlang = (P, q) => { if (P.length < 2) return P[0]; const { d, g } = laengen(P); let r = L.clamp(q, 0, 1) * g;
  for (let i = 0; i < d.length; i++) { if (r <= d[i] || i === d.length - 1) { const f = d[i] ? Math.min(1, r / d[i]) : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; } r -= d[i]; }
  return P[P.length - 1]; };
const teilPfad = (P, q) => { if (P.length < 2) return P.slice(); const { d, g } = laengen(P); let r = L.clamp(q, 0, 1) * g; const out = [P[0]];
  for (let i = 0; i < d.length; i++) { if (r >= d[i]) { out.push(P[i + 1]); r -= d[i]; } else { const f = d[i] ? r / d[i] : 0; out.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]); break; } }
  return out; };
const linienzug = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
// Liste der Bauteile mit Kästchen (farbig markieren) und Namen (Info)
const teileListe = (teile, an, gesehen, wahl) => { const el = h('div', {});
  const zeichne = () => { el.innerHTML = ''; let gr = '';
    teile.forEach(t => { if (t.gruppe && t.gruppe !== gr) { gr = t.gruppe; el.append(h('div', { class: 'hint', style: 'font-weight:700;margin:8px 0 2px' }, gr)); }
      const cb = h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) an.add(t.id); else an.delete(t.id); gesehen.add(t.id); } }); cb.checked = an.has(t.id);
      el.append(h('div', { style: 'display:flex;align-items:center;gap:6px;margin:2px 0' }, cb,
        h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:3px;background:${t.farbe};border:1px solid rgba(0,0,0,.3)` }),
        h('span', { style: 'flex:1;cursor:pointer', onclick: () => { wahl(t); zeichne(); } }, t.name))); }); };
  zeichne(); el.zeichne = zeichne; return el; };
// Bühne: gemeinsame Schemafläche mit Hauch Biologie-Grün (früher kräftig blaue Radialfläche, ohne Hell/Dunkel)
const hgBlau = (c, W, H) => M.schemaFlaeche(c, W, H, { ton: 'bio' });

/* =====================================================================
   1) Nervensystem des Menschen: ZNS/PNS, Reiz-Reaktions-Kette, Reflex
   ===================================================================== */
const NS_TEILE = [
  { id: 'grosshirn', gruppe: 'Zentrales Nervensystem (ZNS)', name: 'Großhirn', farbe: '#f472b6', box: [41.4, 4, 55.6, 13.6], anker: [49, 7.2], lab: [24, 2],
    info: 'Größter Teil des Gehirns, zwei Hälften mit stark gefalteter Rinde. Hier entstehen bewusste Wahrnehmungen; hier denkst, lernst und sprichst du und hier werden willkürliche Bewegungen geplant.' },
  { id: 'kleinhirn', gruppe: 'Zentrales Nervensystem (ZNS)', name: 'Kleinhirn', farbe: '#a78bfa', box: [41.8, 13.8, 47, 17.5], anker: [44, 16], lab: [24, 14],
    info: 'Liegt hinten unter dem Großhirn. Stimmt Bewegungen fein ab, hält das Gleichgewicht und speichert eingeübte Bewegungsabläufe, z. B. Radfahren.' },
  { id: 'hirnstamm', gruppe: 'Zentrales Nervensystem (ZNS)', name: 'Hirnstamm', farbe: '#fb923c', box: [46.8, 12.8, 50.2, 18], anker: [48.9, 15.2], lab: [24, 25],
    info: 'Verbindet Gehirn und Rückenmark. Steuert lebenswichtige Vorgänge, ohne dass du daran denken musst: Atmung, Herzschlag, Blutdruck, Schlucken, Husten.' },
  { id: 'rueckenmark', gruppe: 'Zentrales Nervensystem (ZNS)', name: 'Rückenmark', farbe: '#facc15', box: [41.4, 18, 47.6, 50.6], anker: [42.5, 42], lab: [24, 37],
    info: 'Strang aus Nervengewebe im Wirbelkanal, geschützt von den Wirbeln. Leitet Informationen zwischen Gehirn und Körper und ist die Schaltstelle für viele Reflexe. Beim Erwachsenen endet es etwa am 1./2. Lendenwirbel; darunter ziehen nur noch Nervenwurzeln im Wirbelkanal abwärts.' },
  { id: 'spinal', gruppe: 'Peripheres Nervensystem (PNS)', name: 'Rückenmarksnerven', farbe: '#34d399', box: [42.5, 26, 50, 62], anker: [46.4, 47.4], lab: [24, 49],
    info: '31 Paare Rückenmarksnerven treten zwischen den Wirbeln aus. Jeder enthält sensorische Fasern (zum Rückenmark hin) und motorische Fasern (zu den Muskeln hin). Kurz vor dem Rückenmark teilt er sich: Die sensorischen Fasern ziehen hinten (hintere Wurzel) hinein, die motorischen verlassen es vorne (vordere Wurzel).' },
  { id: 'nerven', gruppe: 'Peripheres Nervensystem (PNS)', name: 'Nerven in Armen und Beinen', farbe: '#22d3ee', box: [44, 28, 96, 106], anker: [50.9, 44], lab: [70, 40],
    info: 'Nerven sind Bündel aus vielen Nervenfasern. Sensorische Nerven leiten Informationen von den Sinneszellen zum ZNS, motorische Nerven leiten Befehle vom ZNS zu den Muskeln.' },
  { id: 'sinne', gruppe: 'Peripheres Nervensystem (PNS)', name: 'Auge mit Sehnerv', farbe: '#60a5fa', box: [49.4, 10.6, 57, 15], anker: [54, 12.9], lab: [70, 8],
    info: 'Der Augapfel liegt geschützt in der knöchernen Augenhöhle; nur die Hornhaut wölbt sich etwas vor. In der Netzhaut wandeln Lichtsinneszellen den Reiz Licht in elektrische Signale um. Der Sehnerv zieht nach hinten zur Sehnervenkreuzung, von dort leitet die Sehbahn die Signale bis zur Sehrinde im Hinterhauptslappen.' },
  { id: 'muskel', gruppe: 'Erfolgsorgan', name: 'Oberschenkelstrecker', farbe: '#ef4444', box: [51, 62.5, 80, 68.5], anker: [62, 65.2], lab: [86, 54],
    info: 'Großer Muskel vorn am Oberschenkel. Er ist das Erfolgsorgan (Effektor): Erhält er über den motorischen Nerv ein Signal, zieht er sich zusammen und streckt das Knie. In ihm liegen Dehnungssinneszellen (Muskelspindeln).' },
  { id: 'sehne', gruppe: 'Reizort', name: 'Kniescheibensehne', farbe: '#e2e8f0', box: [79.4, 68.6, 84.5, 75.5], anker: [81.6, 71.8], lab: [92, 62],
    info: 'Kräftige Sehne zwischen Kniescheibe und Schienbein. Über sie zieht der Oberschenkelstrecker am Unterschenkel. Ein leichter Schlag mit dem Reflexhammer auf diese Sehne dehnt den Muskel kurz – das ist der Reiz für den Kniesehnenreflex.' }
];
const NS_KETTE = ['Reiz', 'Sinneszellen', 'sensorischer Nerv', 'ZNS', 'motorischer Nerv', 'Muskel', 'Reaktion'];
const NS_KTEXT = {
  reflex: ['Schlag auf die Kniescheibensehne dehnt den Oberschenkelstrecker', 'Muskelspindeln (Dehnungssinneszellen) im Muskel', 'leitet durch die hintere Wurzel ins Rückenmark', 'Rückenmark: direkte Umschaltung auf die motorische Nervenzelle, ohne Gehirn', 'verlässt das Rückenmark vorne, leitet zum Muskel', 'Oberschenkelstrecker zieht sich zusammen', 'Unterschenkel schnellt nach vorn'],
  willkuer: ['Licht vom Ball fällt ins Auge', 'Lichtsinneszellen der Netzhaut', 'Sehnerv und Sehbahn leiten zur Sehrinde (Hinterkopf)', 'Großhirn erkennt und entscheidet; der Befehl läuft durchs Rückenmark', 'verlässt das Rückenmark vorne, leitet zum Muskel', 'Oberschenkelstrecker zieht sich zusammen', 'Du trittst bewusst gegen den Ball'] };
// Weltkoordinaten (Mensch sitzt seitlich, Blick nach rechts): rechts = vorne (Bauch), links = hinten (Rücken)
// Nerv L4 verlässt den Wirbelkanal bei y ≈ 57; seine Wurzeln steigen im Wirbelkanal (Pferdeschweif) bis zum Rückenmark auf, das bei y ≈ 50,4 (1./2. Lendenwirbel) endet
const NS_SENS = [[68.6, 65.3], [63, 64.4], [57.6, 63.5], [53, 62.2], [49.6, 60.6], [47.3, 59.1], [45.6, 57.9], [44.4, 56.9], [43.4, 55.4], [43.1, 53.4], [42.9, 51], [42.7, 48.4]];
const NS_MOTOR = [[43.15, 48.6], [43.3, 51], [43.5, 53.4], [43.8, 55.4], [44.6, 56.9], [45.4, 58.3], [47.3, 60.2], [49.8, 61.7], [53.2, 63.2], [57.8, 64.5], [63.2, 65.4], [68.4, 66.1]], NS_MUSK = [[68.4, 66.1], [73.6, 66.2], [79, 66.5]];
// Sehbahn (Seitenansicht): Augapfel hinten → Sehnerv durch die Augenhöhle → Sehnervenkreuzung → Sehstrang → Zwischenhirn (seitlicher Kniehöcker) → Sehstrahlung → Sehrinde am Hinterhauptspol
const NS_SEHBAHN = [[53, 13], [51.6, 13.05], [50.9, 13.2], [50.4, 13.35], [49.4, 13.25], [48.3, 12.9], [47.5, 12.5], [46.3, 12.1], [44.6, 11.9], [42.6, 11.9]];
const NS_SEG = {
  reflex: [
    { st: 0, ms: 2, P: [[82.8, 71.4], [81.4, 71.6]], f: '#fde047' },
    { st: 1, ms: 3, P: [[81.4, 71.6], [81, 68.8], [79.4, 66.2], [74, 65.4], [68.6, 65.3]], f: '#fde047' },
    { st: 2, ms: 10, P: NS_SENS, f: '#60a5fa', lupe: 'sens' },
    { st: 3, ms: 1, P: [[42.7, 48.4], [42.9, 48.5], [43.15, 48.6]], f: '#facc15', lupe: 'syn' },
    { st: 4, ms: 10, P: NS_MOTOR, f: '#f87171', lupe: 'mot' },
    { st: 5, ms: 11, P: NS_MUSK, f: '#f87171' }],
  willkuer: [
    { st: 0, ms: 0, P: [[97.5, 102.4], [55.2, 12.9]], f: '#fef9c3' },
    { st: 1, ms: 35, P: [[55.2, 12.9], [53.1, 13]], f: '#fde047' },
    { st: 2, ms: 30, P: NS_SEHBAHN, f: '#60a5fa' },
    { st: 3, ms: 120, P: [[42.6, 11.9], [43.2, 9.6], [45, 7], [47.4, 5.4], [49, 4.9]], f: '#f472b6' },
    { st: 3, ms: 12, P: [[49, 4.9], [48.9, 7.6], [48.6, 10.8], [48.5, 13.2], [48.6, 15], [48.1, 16.8], [47.4, 17.9], [47.2, 19.6], [47, 22], [46.5, 24.8], [45.6, 28], [43.6, 34], [42.5, 42], [42.6, 46.5], [42.95, 48.5], [43.15, 48.6]], f: '#facc15', lupe: 'ab' },
    { st: 4, ms: 10, P: NS_MOTOR, f: '#f87171', lupe: 'mot' },
    { st: 5, ms: 15, P: NS_MUSK, f: '#f87171' }] };
const NSG = {
  // Körper ohne Arm und Unterschenkel (Punkte werden mit einer Kurve durchlaufen)
  // Gesichtsprofil nach Kopfproportionen: Augenhöhe = halbe Kopfhöhe, Nasenwurzel–Nasenboden ≈ Nasenboden–Kinn, Ohr zwischen Brauen- und Nasenbodenhöhe
  koerper: [[41.9, 27], [42.4, 22.2], [41, 18.6], [40.4, 13.4], [41.6, 8], [45.4, 4.1], [50.4, 3.2], [54.3, 4.8], [56.1, 7.2], [56.65, 9.4], [56.75, 10.9], [56.2, 12], [56.75, 13.5], [57.6, 15], [58.3, 15.85], [58.05, 16.55], [57.1, 16.8], [56.6, 17.1], [57, 18.2], [56.6, 19], [56.9, 19.7], [56.1, 20.6], [56.6, 21.6], [55.6, 22.8], [52.2, 23.4], [51, 24.8], [51.2, 28.2], [53.2, 30.8], [57, 34.2], [58.4, 39.5], [57.9, 45.5], [58.6, 52], [58.4, 58.2], [59.6, 62],
    [66, 62.4], [73, 63.2], [78.6, 64], [81.4, 65.4], [82.4, 68], [81.8, 71], [78.6, 73.8], [73.4, 74.2], [64, 74], [52, 74], [42, 73.9], [37.2, 73], [34.8, 70.4], [34.6, 66], [36.2, 61.6], [38.6, 57], [38.6, 51], [37.4, 44], [37.2, 37.4], [38.4, 32.2], [40.4, 29.2]],
  // Unterschenkel und Fuß, Ursprung im Kniegelenk
  bein: [[4.4, -2.2], [5, 1], [4.2, 4.6], [3.8, 10], [3.4, 18], [3, 25], [3, 29.6], [4.8, 31.6], [8.6, 32.9], [12.6, 33.8], [15, 34.8], [14.2, 35.9], [6, 36], [0, 36], [-2.6, 35.8], [-4, 34.4], [-3.6, 31], [-2.8, 27], [-3.6, 21], [-5.8, 13], [-6.2, 7], [-5, 2.8], [-3.6, -1], [-1, -3.4], [2, -4.4]],
  // Arm: Hand liegt auf dem Oberschenkel
  arm: [[46.4, 30.2], [49.6, 29], [53, 30.4], [54, 35], [54, 42], [54.4, 48.6], [54.8, 52.4], [58, 55.4], [62.4, 57.6], [66, 58.8], [69.6, 59.2], [73.4, 60.4], [76.2, 61.8], [77.4, 63.1], [75.6, 63.5], [70, 63.4], [66.2, 63.2], [61.6, 62.4], [56.6, 61], [52.4, 59.4], [48.8, 57.6], [47.4, 52], [46.6, 44], [46.2, 37]],
  haar: [[54.4, 5.6], [52.6, 3.9], [48.6, 3.1], [44.2, 4.7], [41.4, 8.4], [40.3, 13.4], [41, 18.2], [42.6, 17], [43.2, 13.2], [45, 9.4], [48.6, 6.6], [52, 6.2]],
  muskel: [[51.8, 63.9], [57, 63.2], [64, 63.5], [71, 64.2], [76.6, 64.9], [79.6, 65.8], [77, 67.2], [71, 67.8], [63, 68], [56, 67.3], [52.4, 66.2]],
  becken: [[41.2, 59.4], [45.4, 57.4], [50.6, 58], [53.6, 61.4], [52, 65], [48.6, 66.6], [47.2, 70.8], [43.6, 71.6], [41.4, 67.6]],
  // Gehirn im Längsschnitt (Mittelebene): Großhirn, Balken, Kleinhirn mit Lebensbaum, Hirnstamm; Kleinhirn unter dem Hinterhauptslappen, Hirnstamm endet am großen Hinterhauptsloch (y ≈ 17,9)
  grosshirn: [[55, 9.2], [54.7, 7.2], [53.5, 5.7], [51.6, 4.75], [49, 4.4], [46.4, 4.65], [44.2, 5.6], [42.6, 7.2], [41.75, 9.1], [41.55, 11], [41.8, 12.6], [42.7, 13.55], [44.4, 13.85], [46.2, 13.6], [47.4, 12.95], [48.8, 12.8], [50.2, 13.05], [51, 12.65], [52.4, 11.9], [54, 11.05], [54.8, 10.35]],
  balken: [[52.2, 9.6], [51.9, 8.6], [50.6, 8], [48.6, 7.8], [46.6, 8], [45.2, 8.55], [44.45, 9.3], [44.75, 10], [45.5, 9.95], [46.2, 9.25], [47.6, 8.55], [49.4, 8.4], [50.8, 8.75], [51.45, 9.4], [51.3, 10], [50.85, 10.3], [51.55, 10.35], [52.05, 10.05]],
  kleinhirn: [[46.6, 14], [45, 13.8], [43.4, 14], [42.3, 14.7], [41.95, 15.7], [42.6, 16.8], [44, 17.35], [45.4, 17.2], [46.4, 16.7], [46.85, 16.05], [46.55, 15.3], [46.95, 14.6]],
  hirnstamm: [[47.2, 12.9], [48.9, 12.85], [49.35, 13.6], [49.85, 14.4], [50.05, 15.2], [49.65, 16], [48.9, 16.4], [48.45, 17.2], [48, 17.95], [47, 17.95], [47, 16.8], [47.05, 16], [46.95, 15], [47.1, 13.8]],
  mark: [[47.4, 17.9], [47.2, 19.6], [47, 22], [46.5, 24.8], [45.6, 28], [43.6, 34], [42.5, 42], [42.6, 46.5], [42.9, 50.4]],
  // Wirbelsäule (Mitte der Wirbelkörper) vom 1. Halswirbel bis zum 5. Lendenwirbel: Hals-, Brust- und Lendenkrümmung
  wirbel: [[48.7, 18.8], [48.9, 21.4], [48.6, 24], [47.7, 27], [45.8, 34], [44.8, 42], [45.2, 50], [46, 56], [46.5, 61]],
  armNerv: [[45.2, 28.4], [49.6, 31.4], [50.6, 38], [51, 46], [51.6, 54], [55, 58.4], [61, 60.4], [66, 61.2], [70.4, 61.8], [74, 62.6]],
  femoralis: [[44.6, 57.6], [47.4, 59.6], [50, 61.2], [53.4, 62.7], [58, 64], [63.4, 64.9], [68.6, 65.6]],
  ischias: [[44, 61.4], [43.8, 66.4], [45.4, 70.6], [52, 71.8], [62, 72.2], [70, 72.4], [74.2, 72.4]],
  beinNerv: [[-2.8, 2.4], [-2.4, 12], [-1.6, 24], [0, 30], [4, 33], [9, 34.2]] };
// Einteilung der Wirbelsäule: Anteile an der Länge wie beim Erwachsenen (Hals ≈ 21 %, Brust ≈ 47 %, Lende ≈ 32 %); hw = halbe Tiefe des Wirbelkörpers
const NS_WL = laengen(NSG.wirbel).g;
const NS_WIRBEL = (() => { const out = []; let s = 0;
  [[7, .205, 'H'], [12, .475, 'B'], [5, .32, 'L']].forEach(([n, anteil, t]) => { for (let i = 1; i <= n; i++) { out.push({ q0: s, q1: s + anteil / n, t, nr: i, hw: t === 'H' ? .85 + i * .025 : t === 'B' ? 1.1 + i * .025 : 1.45 + i * .03 }); s += anteil / n; } });
  return out; })();
// Lupe: Rückenmark im Querschnitt (Lendenbereich), hinten = links, vorne = rechts; eine Körperseite (unten) mit Nervenwurzeln
const LU = {
  sens: [[-5.2, 64], [-5.2, 47], [-8.6, 42.4], [-12, 38.8], [-12.4, 35], [-12.2, 30.6], [-11.6, 25], [-11.2, 20.6], [-12.4, 15], [-12.6, 9.4], [-8, 8.4], [-2, 9.6], [3.6, 12], [7.9, 13.3]],
  mot: [[10.6, 13.4], [10.8, 17], [9.6, 21.8], [7.4, 27], [4.4, 33], [.6, 39], [-2.6, 44], [-2.6, 64]],
  ab: [[-1.2, 19], [2.6, 16.4], [6.4, 14.2], [8.6, 12.4]],
  auf: [[-12.4, 15.6], [-14.6, 6], [-11, 1.8]],
  syn: [[7.9, 13.3], [9.2, 12.4]],
  grau: [[-1.5, 1.6], [-6, 4], [-11, 6.6], [-15.2, 8.4], [-14.6, 10.6], [-9, 10.2], [-4, 11.6], [1, 13.6], [6.5, 15.6], [11.6, 14.6], [13.4, 10.6], [12.6, 5.6], [9, 2.6], [3, 1.6]] };
// Kurve durch alle Punkte (Catmull-Rom); weiter = an den bestehenden Pfad anhängen
const kurve = (c, P, zu = true, weiter = false) => { const n = P.length; if (!weiter) c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  const m = zu ? n : n - 1; for (let i = 0; i < m; i++) { const p0 = P[zu ? (i - 1 + n) % n : Math.max(0, i - 1)], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[zu ? (i + 2) % n : Math.min(n - 1, i + 2)];
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (zu) c.closePath(); };
// Zeichenebene außerhalb des Bildes (gleiche Transformation), z. B. für einen sauberen Umriss aus zwei Formen
const SCHICHT = { cv: null };
const schicht = c => { if (!SCHICHT.cv) SCHICHT.cv = document.createElement('canvas'); const cv = SCHICHT.cv;
  if (cv.width !== c.canvas.width || cv.height !== c.canvas.height) { cv.width = c.canvas.width; cv.height = c.canvas.height; }
  const k = cv.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, cv.width, cv.height); k.setTransform(c.getTransform()); return k; };

L.versuch({ id: 'nervensystem', fach: 'biologie', bereich: 'Nerven & Sinne', icon: '🧠', titel: 'Nervensystem des Menschen: Reiz und Reaktion', jg: '7–9',
  kurz: 'Gläserner Mensch: Gehirn, Rückenmark und Nerven farbig markieren. Reiz-Reaktions-Kette in Zeitlupe – Kniesehnenreflex und willkürliche Reaktion im Zeitvergleich, mit Selbsttest der eigenen Reaktionszeit.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Auge_(schematisch)_vereinfachte_Beschriftung.svg.png', 'Sinnesorgan Auge'], ['Anatomy_of_the_Human_Ear_blank.svg.png', 'Sinnesorgan Ohr (Abschnitte farbig)'], ['202108_Ear_structure.svg.png', 'Ohr im Schnitt'], ['Complete_neuron_cell_diagram_de.svg.png', 'Nervenzelle']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx, KN = [76, 69], NT = {}; NS_TEILE.forEach(t => { NT[t.id] = t; });
    let an = new Set(), gew = null, gesehen = new Set(), modus = 'reflex', lupe = 40, lauf = null, messungen = [], selbst = [], test = null, zoom = false;
    const cam = { x: 62, y: 54, z: 1 };
    const geo = () => { const W = C.w, H = C.h, Hk = L.clamp(H * .2, 92, 160), seite = W > 760 ? Math.min(W * .34, 430) : 0, AW = W - seite, AH = H - Hk, s = Math.min(AW / 94, AH / 110) * cam.z;
      return { W, H, Hk, seite, AW, AH, s, ox: AW / 2 - cam.x * s, oy: AH / 2 - cam.y * s }; };
    const ziel = () => { if (!zoom) return { x: 62, y: 54, z: 1 }; if (!gew) return { x: 48, y: 16, z: 3 }; const b = gew.box;
      return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: L.clamp(46 / Math.max(b[2] - b[0], b[3] - b[1]), 1.2, 3.4) }; };
    const liste = teileListe(NS_TEILE, an, gesehen, t => { gew = gew === t ? null : t; if (gew) { an.add(t.id); gesehen.add(t.id); } });
    let wModus = null;
    const starte = art => { if (test) return; modus = art; if (wModus) wModus.setze(art); const f = .88 + Math.random() * .26;
      lauf = { art, segs: NS_SEG[art].map(s => ({ ...s, ms: s.ms * f })), i: 0, q: 0, ms: 0, t: 0, meld: 0, th: null, tf: null, fertig: false }; };
    const testNeu = () => { test = { phase: 'warten', bis: performance.now() + 1400 + Math.random() * 2600, t0: 0, ms: 0 }; };
    v.zeiger(C.cv, { down: p => {
      if (test) { const t = performance.now();
        if (test.phase === 'warten') { test.phase = 'zufrueh'; test.bis = t + 1500; }
        else if (test.phase === 'gruen') { test.ms = Math.round(t - test.t0); selbst.push(test.ms); test.phase = 'ergebnis'; }
        else if (test.phase === 'ergebnis') testNeu();
        v.aktualisiere(); return; }
      const G = geo(); if (p.x > G.AW || p.y > G.AH) return;
      const x = (p.x - G.ox) / G.s, y = (p.y - G.oy) / G.s;
      if (x > 74 && x < 87 && y > 64 && y < 78) { starte('reflex'); v.aktualisiere(); return; }
      if (Math.hypot(x - 97.5, y - 102.4) < 6) { starte('willkuer'); v.aktualisiere(); return; }
      const kand = NS_TEILE.filter(t => x >= t.box[0] && x <= t.box[2] && y >= t.box[1] && y <= t.box[3]).sort((a, b) => (a.box[2] - a.box[0]) * (a.box[3] - a.box[1]) - (b.box[2] - b.box[0]) * (b.box[3] - b.box[1]));
      gew = kand[0] || null; if (gew) { an.add(gew.id); gesehen.add(gew.id); } liste.zeichne(); v.aktualisiere(); } });

    const nerv = (P, farbe, w, hell) => { glatt(c, P, false); c.lineCap = 'round'; c.strokeStyle = 'rgba(80,60,10,.55)'; c.lineWidth = w + .35; c.stroke(); glatt(c, P, false); c.strokeStyle = farbe; c.lineWidth = w; c.stroke();
      if (hell) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = w * .3; c.stroke(); } };
    const markiert = id => an.has(id) || gew === NT[id];
    const leucht = (id, f) => { if (markiert(id)) { c.shadowColor = f || NT[id].farbe; c.shadowBlur = 14; } };
    const aus = () => { c.shadowBlur = 0; };
    // Arm der Ärztin mit Reflexhammer. Hand-Koordinaten: x = Richtung der Mittelhand, y = zur Kleinfingerseite (Einheiten wie im Bild, 1 ≈ 1,2 cm).
    // Der Stiel liegt schräg in der Faust (Ende am Kleinfingerballen, tritt zwischen Zeigefinger und Daumen aus); psi0 ist so berechnet, dass die breite Seite des Gummikopfs beim Schlag die Kniescheibensehne trifft.
    const HA = (() => { const S0 = [140, 116], K = [102.8, 88.4], fx = K[0] - S0[0], fy = K[1] - S0[1], fl = Math.hypot(fx, fy), f = [fx / fl, fy / fl], W = [K[0] + f[0] * 2.6, K[1] + f[1] * 2.6];
      const Bt = [1.2, 4.2], d = [.8, -.6], n = [.6, .8], a = 1.9, b = 2.7, T = [82.5, 71.3], D = [T[0] - W[0], T[1] - W[1]], c0 = [Bt[0] + a * n[0], Bt[1] + a * n[1]], p = c0[0] * d[0] + c0[1] * d[1];
      const Lh = -p + Math.sqrt(p * p - c0[0] ** 2 - c0[1] ** 2 + D[0] ** 2 + D[1] ** 2), V = [c0[0] + Lh * d[0], c0[1] + Lh * d[1]];
      return { S0, K, phi: Math.atan2(fy, fx), W, Bt, d, n, a, b, Lh, psi0: Math.atan2(D[1], D[0]) + Math.atan2(V[1], V[0]) }; })();
    const malHammerArm = ang => { const { S0, K, phi, W, Bt, d, n, a, b, Lh, psi0 } = HA; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      // Ärmel des Laborkittels (x = zur Hand hin, y quer; Licht von oben links fällt hier auf die +y-Seite)
      c.save(); c.translate(K[0], K[1]); c.rotate(phi); const lA = Math.hypot(S0[0] - K[0], S0[1] - K[1]) + 4;
      const oben = [[-lA, -4.6], [-26, -4.5], [-19, -4.25], [-15.5, -4.45], [-12, -4.05], [-8.6, -4.2], [-5.4, -3.85], [-2.6, -3.9], [0, -3.55]], unten = [[0, 3.55], [-2.4, 3.95], [-4.8, 3.8], [-7.6, 4.3], [-10.8, 4.1], [-14.4, 4.45], [-19, 4.3], [-26, 4.55], [-lA, 4.6]];
      kurve(c, oben.concat(unten), false); c.closePath(); const gA = c.createLinearGradient(0, -4.6, 0, 4.6); gA.addColorStop(0, '#94a0b2'); gA.addColorStop(.35, '#d3dae4'); gA.addColorStop(.72, '#f8fafc'); gA.addColorStop(1, '#c6cfdb'); c.fillStyle = gA; c.fill(); c.strokeStyle = 'rgba(71,85,105,.75)'; c.lineWidth = .3; c.stroke();
      c.save(); c.clip();
      // Falten: schräge Mulde (dunkel) mit Grat (hell) daneben, zum Bündchen hin dichter
      // [Anfang, Ende, Stärke]: Falten laufen ungleichmäßig und enden oft mitten im Stoff; am Bündchen gestauchte Querfalten
      [[[-21, -4.6], [-23.5, -.5], [-22, 4.6], 1.2], [[-14.5, -4.6], [-15.2, -1.2], [-17.8, 2.2], .9], [[-11.6, 1], [-12.6, 3], [-12, 4.6], .7], [[-8.4, -4.6], [-9.4, -2], [-8.6, .6], .75], [[-5.2, -2.4], [-6.4, .4], [-5.6, 4.6], .7], [[-3, -4.4], [-3.6, -2.6], [-2.9, -1.2], .5], [[-2.8, 1.4], [-3.4, 2.8], [-2.6, 4.3], .5]].forEach(([p0, p1, p2, s]) => {
        c.strokeStyle = 'rgba(71,85,105,.28)'; c.lineWidth = .6 * s; c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo(...p1, ...p2); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .32 * s; c.beginPath(); c.moveTo(p0[0] + .55 * s, p0[1]); c.quadraticCurveTo(p1[0] + .55 * s, p1[1], p2[0] + .55 * s, p2[1]); c.stroke(); });
      c.strokeStyle = 'rgba(100,116,139,.3)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-lA, -.8); c.quadraticCurveTo(-14, -1.4, -6, -.6); c.stroke();
      c.restore();
      // Bündchen mit Steppnaht und Öffnung, daraus der Unterarm bis zum Handgelenk
      c.fillStyle = 'rgba(148,163,184,.45)'; c.beginPath(); c.moveTo(-1.7, -3.75); c.lineTo(0, -3.55); c.lineTo(0, 3.55); c.lineTo(-1.7, 3.85); c.closePath(); c.fill();
      c.setLineDash([.35, .3]); c.strokeStyle = 'rgba(71,85,105,.6)'; c.lineWidth = .08; c.beginPath(); c.moveTo(-1.45, -3.7); c.lineTo(-1.45, 3.8); c.stroke(); c.setLineDash([]);
      const gO = c.createLinearGradient(0, -3.5, 0, 3.5); gO.addColorStop(0, '#334155'); gO.addColorStop(1, '#64748b'); c.fillStyle = gO; c.beginPath(); c.ellipse(0, 0, .75, 3.5, 0, 0, 7); c.fill();
      const gU = c.createLinearGradient(0, -2.4, 0, 2.4); gU.addColorStop(0, '#c58763'); gU.addColorStop(.6, '#ebb894'); gU.addColorStop(1, '#f4cdb0'); c.fillStyle = gU;
      c.beginPath(); c.moveTo(-.2, -2.35); c.quadraticCurveTo(1.4, -2.3, 2.9, -2.15); c.lineTo(2.9, 2.2); c.quadraticCurveTo(1.6, 2.5, -.2, 2.45); c.closePath(); c.fill(); c.strokeStyle = 'rgba(130,75,50,.5)'; c.lineWidth = .1; c.stroke();
      c.restore();
      // Hand und Hammer (gespiegelt, damit +y = Kleinfingerseite zum Knie zeigt; Licht kommt hier von +x)
      c.translate(W[0], W[1]); c.rotate(psi0 + ang); c.scale(1, -1);
      const P = s => [Bt[0] + d[0] * s, Bt[1] + d[1] * s], Hc = P(Lh), Q = (s, t) => [Hc[0] + d[0] * s + n[0] * t, Hc[1] + d[1] * s + n[1] * t], rand = 'rgba(120,68,44,.65)';
      // Stiel: flacher Metallstab
      c.save(); c.translate(Bt[0], Bt[1]); c.rotate(Math.atan2(d[1], d[0])); const gSt = c.createLinearGradient(0, -.4, 0, .4); gSt.addColorStop(0, '#f1f5f9'); gSt.addColorStop(.45, '#9aa8ba'); gSt.addColorStop(1, '#475569'); c.fillStyle = gSt; L.rr(c, -.3, -.38, Lh + .3, .76, .3); c.fill(); c.strokeStyle = 'rgba(30,41,59,.6)'; c.lineWidth = .07; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(1, -.27, Lh - 2, .1); c.restore();
      // Gummikopf (Dreieck mit gerundeten Ecken): breite Schlagfläche zum Knie, spitzes Ende gegenüber; Metallhülse am Stiel
      kurve(c, [Q(-1.25, a - .2), Q(0, a + .06), Q(1.25, a - .2), Q(1, .2), Q(.3, -b + .55), Q(0, -b), Q(-.3, -b + .55), Q(-1, .2)]);
      const gK = c.createLinearGradient(...Q(1, 0), ...Q(-1, 0)); gK.addColorStop(0, '#f87160'); gK.addColorStop(.5, '#c2311f'); gK.addColorStop(1, '#7f1d1d'); c.fillStyle = gK; c.fill(); c.strokeStyle = 'rgba(69,10,10,.8)'; c.lineWidth = .1; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .22; c.beginPath(); c.moveTo(...Q(.75, a - .5)); c.lineTo(...Q(.45, -b + 1.1)); c.stroke();
      c.strokeStyle = 'rgba(69,10,10,.35)'; c.lineWidth = .06; c.beginPath(); c.moveTo(...Q(0, a - .1)); c.lineTo(...Q(0, -b + .2)); c.stroke();
      c.fillStyle = '#cbd5e1'; c.beginPath(); c.ellipse(...Q(-1.2, 0), .3, .52, Math.atan2(d[1], d[0]), 0, 7); c.fill(); c.strokeStyle = 'rgba(30,41,59,.6)'; c.lineWidth = .06; c.stroke();
      // Handgelenk
      const gW = c.createLinearGradient(0, -2.4, 0, 2.6); gW.addColorStop(0, '#f2c8aa'); gW.addColorStop(1, '#c4866a'); c.fillStyle = gW; c.beginPath(); c.ellipse(-.3, .15, 1.5, 2.35, 0, 0, 7); c.fill();
      // Faust um den Stiel: gemeinsame Hand aus figur.js (Handrücken, eingeschlagene Finger mit Knöcheln, Daumen über dem Stiel; Licht von links oben wird aus der Lage berechnet)
      c.save(); c.scale(8.3, 8.3); L.mal.figur.hand(c, 'griff', '#eab691'); c.restore();
      c.restore(); };
    // Lupe: Querschnitt durch das Rückenmark im Lendenbereich mit Reflexbogen (hinten = links wie beim Menschen im Bild)
    const lupeMalen = (x0, y0, w, h, fs) => { const art = lauf ? lauf.art : modus, fz = Math.max(12, fs * .72), fS = '#60a5fa', fM = '#f87171';
      M.bildfeld(c, x0, y0, w, h, () => { c.fillStyle = '#141b26'; c.fillRect(x0, y0, w, h); }); c.save(); /* Lupe = Bildfeld: Präparat bleibt dunkel (wie ein Mikroskopbild), Rahmen und Schatten wie M.karte */
      c.fillStyle = '#fff'; c.font = fnt(fs * .95, 700); c.textAlign = 'left'; c.fillText('🔍 Lupe: Rückenmark im Querschnitt', x0 + 12, y0 + fs * 1.4);
      c.fillStyle = '#cbd5e1'; c.font = fnt(fz); c.fillText(art === 'reflex' ? 'Reflexbogen: sensorisch hinten hinein, motorisch vorne hinaus' : 'Befehl vom Gehirn → motorische Nervenzelle → vorne hinaus', x0 + 12, y0 + fs * 2.55);
      const top = y0 + fs * 3.1, ih = h - (top - y0) - 6, k = Math.min((w - 12) / 104, ih / 103), ox = x0 + w / 2, oy = top + (ih - 103 * k) / 2 + 37 * k, P = (x, y) => [ox + x * k, oy + y * k];
      L.rr(c, x0, y0, w, h, 12); c.clip();
      c.save(); c.translate(ox, oy); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
      // Wirbel: Wirbelkörper vorne, Wirbelbogen mit Dornfortsatz hinten
      const gb = c.createLinearGradient(24, -16, 46, 16); gb.addColorStop(0, 'rgba(241,231,206,.55)'); gb.addColorStop(1, 'rgba(241,231,206,.28)'); c.fillStyle = gb; L.rr(c, 24, -16, 22, 32, 5); c.fill();
      c.strokeStyle = 'rgba(241,231,206,.38)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 28.5, Math.PI * .82, Math.PI * 2 - .55); c.stroke();
      c.fillStyle = 'rgba(241,231,206,.38)'; c.beginPath(); c.moveTo(-26, -3.4); c.lineTo(-49, -.6); c.lineTo(-49, 1.4); c.lineTo(-26, 3.4); c.closePath(); c.fill();
      c.fillStyle = 'rgba(15,23,42,.75)'; c.font = fnt(3.2, 700); c.textAlign = 'center'; c.fillText('Wirbel-', 35, -1); c.fillText('körper', 35, 3.2);
      // Rückenmark: weiße Substanz außen, graue Substanz (Schmetterling) innen
      c.beginPath(); c.ellipse(0, 0, 17.8, 24.8, 0, 0, 7); c.fillStyle = 'rgba(226,232,240,.22)'; c.fill();
      c.beginPath(); c.ellipse(0, 0, 17, 24, 0, 0, 7); const gw = c.createRadialGradient(-4, -6, 2, 0, 0, 26); gw.addColorStop(0, '#fbf6ec'); gw.addColorStop(1, '#e2d5ba'); c.fillStyle = gw; c.fill(); c.strokeStyle = 'rgba(120,100,70,.6)'; c.lineWidth = .5; c.stroke();
      kurve(c, LU.grau.concat(LU.grau.slice().reverse().map(([x, y]) => [x, -y]))); const gg = c.createRadialGradient(2, 0, 2, 0, 0, 16); gg.addColorStop(0, '#d9b3b9'); gg.addColorStop(1, '#b8868f'); c.fillStyle = gg; c.fill(); c.strokeStyle = 'rgba(120,70,80,.5)'; c.lineWidth = .4; c.stroke();
      c.fillStyle = '#6b7280'; c.beginPath(); c.arc(.4, 0, .9, 0, 7); c.fill();
      c.strokeStyle = 'rgba(120,100,70,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(17, 0); c.lineTo(10.5, 0); c.stroke(); c.lineWidth = .4; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-5, 0); c.stroke();
      // Nervenwurzeln, Spinalganglion, Rückenmarksnerv
      const strang = (Q, b) => { kurve(c, Q, false); c.strokeStyle = 'rgba(170,130,50,.9)'; c.lineWidth = b + .8; c.stroke(); c.strokeStyle = '#f3dca4'; c.lineWidth = b; c.stroke(); };
      strang([[-11, 20.4], [-11.6, 25], [-12.2, 30.6]], 3.2); strang([[-12.2, 39.4], [-8.6, 42.4], [-4.4, 45.2]], 3.2); strang([[9.4, 21.4], [7.4, 27], [4.4, 33], [.6, 39], [-3.6, 44.6]], 3.2); strang([[-3.9, 44.4], [-3.9, 70]], 5.4);
      c.beginPath(); c.ellipse(-12.3, 35, 4, 5.4, 0, 0, 7); const gn = c.createRadialGradient(-13.4, 33.4, .5, -12.3, 35, 5.6); gn.addColorStop(0, '#fef3c7'); gn.addColorStop(1, '#d4a017'); c.fillStyle = gn; c.fill(); c.strokeStyle = 'rgba(150,110,30,.9)'; c.lineWidth = .4; c.stroke();
      // sensorische Nervenzelle (Zellkörper im Spinalganglion) und motorische Nervenzelle (Zellkörper im Vorderhorn)
      kurve(c, LU.sens, false); c.strokeStyle = fS; c.lineWidth = 1.1; c.stroke();
      c.lineWidth = .8; c.beginPath(); c.moveTo(-14.4, 35); c.lineTo(-12.4, 35); c.stroke(); kugel(c, -15.6, 35, 1.7, '#dbeafe', '#2563eb');
      c.fillStyle = '#93c5fd'; c.beginPath(); c.arc(7.9, 13.3, .95, 0, 7); c.fill();
      kurve(c, LU.mot, false); c.strokeStyle = fM; c.lineWidth = 1.3; c.stroke();
      c.lineWidth = .7; [0, 1.1, 2.2, 3.4, 4.6, 5.5].forEach(a => { c.beginPath(); c.moveTo(10.4, 11); c.lineTo(10.4 + Math.cos(a) * 4.2, 11 + Math.sin(a) * 3.2); c.stroke(); }); kugel(c, 10.4, 11, 2.1, '#fee2e2', '#dc2626');
      if (art === 'reflex') { c.setLineDash([1, 1]); kurve(c, LU.auf, false); c.strokeStyle = fS; c.lineWidth = .7; c.stroke(); c.setLineDash([]); c.strokeStyle = fS; c.lineWidth = .5; c.beginPath(); c.arc(-11, 1.8, 1.6, 0, 7); c.stroke(); c.fillStyle = fS; c.beginPath(); c.arc(-11, 1.8, .45, 0, 7); c.fill(); }
      else { kurve(c, LU.ab, false); c.strokeStyle = '#facc15'; c.lineWidth = 1; c.stroke(); c.strokeStyle = '#facc15'; c.lineWidth = .5; c.beginPath(); c.arc(-1.2, 19, 1.6, 0, 7); c.moveTo(-2.3, 17.9); c.lineTo(-.1, 20.1); c.moveTo(-.1, 17.9); c.lineTo(-2.3, 20.1); c.stroke(); }
      // laufendes Signal
      if (lauf) { const S = lauf.segs;
        for (let i = 0; i <= lauf.i; i++) { const sg = S[i]; if (!sg.lupe) continue; const Q = LU[sg.lupe], fertigSeg = i < lauf.i || lauf.fertig;
          c.strokeStyle = sg.f; c.lineWidth = 2; c.globalAlpha = .85; c.shadowColor = sg.f; c.shadowBlur = 12; linienzug(c, fertigSeg ? Q : teilPfad(Q, ease(lauf.q))); c.stroke(); c.globalAlpha = 1; c.shadowBlur = 0;
          if (!fertigSeg) { const [x, y] = entlang(Q, ease(lauf.q)); c.shadowColor = sg.f; c.shadowBlur = 16; kugel(c, x, y, 2, '#ffffff', sg.f); c.shadowBlur = 0; } }
        if (lauf.art === 'reflex' && lauf.meld > 0) { c.shadowColor = '#facc15'; c.shadowBlur = 12; c.strokeStyle = '#facc15'; c.lineWidth = 1.3; linienzug(c, LU.auf); c.stroke(); c.shadowBlur = 0; } }
      c.restore();
      // Beschriftungen (Bildschirmkoordinaten)
      const lab = (a, b, text, farbe, rechts) => { const [ax, ay] = P(...a); let [lx, ly] = P(...b); c.font = fnt(fz, 700); const tw = c.measureText(text).width + fz * 1.1; const bx = L.clamp(rechts ? lx : lx - tw, x0 + 4, x0 + w - tw - 4); ly = L.clamp(ly, top + fz * .8, y0 + h - fz);
        c.strokeStyle = farbe; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(rechts ? bx : bx + tw, ly); c.stroke(); c.fillStyle = farbe; c.beginPath(); c.arc(ax, ay, 2.2, 0, 7); c.fill(); schild(c, bx, ly, text, farbe, fz); };
      c.font = fnt(fz, 700); c.fillStyle = '#94a3b8'; c.textAlign = 'left'; const [hx, hy] = P(-50, -33); c.fillText('← hinten (Rücken)', Math.max(x0 + 8, hx), hy); c.textAlign = 'right'; const [vx, vy] = P(50, -33); c.fillText('vorne (Bauch) →', Math.min(x0 + w - 8, vx), vy);
      lab([-8, -17], [-21, -22], 'weiße Substanz', '#e2d5ba', false); lab([7, -8], [17, -25], 'graue Substanz', '#d9b3b9', true);
      lab([-11.6, 26], [-21, 25], 'hintere Wurzel', '#fde68a', false); lab([-14.8, 37], [-21, 36], 'Spinalganglion', '#fde68a', false); lab([6.4, 29], [13, 31], 'vordere Wurzel', '#fde68a', true);
      lab([-5.2, 53], [-12, 50], 'sensorische Nervenzelle', fS, false); lab([11.8, 9.6], [14, 21], 'motorische Nervenzelle', fM, true); lab([-3.9, 62], [4, 62], 'Rückenmarksnerv (zum Muskel)', '#fde68a', true);
      if (art === 'reflex') { lab([8.6, 12.8], [19, 5], 'Umschaltung (Synapse)', '#facc15', true); lab([-11, 1.8], [-21, -8], '↑ zum Gehirn', fS, false); }
      else lab([-1.2, 19], [-21, 13], '↓ Befehl vom Gehirn', '#facc15', false);
      c.restore(); };

    v.loop(dt => {
      // Ablauf der Signalkette
      if (lauf) { lauf.t += dt;
        if (!lauf.fertig) { const sg = lauf.segs[lauf.i]; lauf.q += dt / Math.max(.35, sg.ms * lupe / 1000);
          if (lauf.q >= 1) { lauf.ms += sg.ms; if (lauf.i === 0) lauf.th = lauf.t; lauf.i++; lauf.q = 0;
            if (lauf.i >= lauf.segs.length) { lauf.fertig = true; lauf.i = lauf.segs.length - 1; lauf.q = 1; lauf.tf = lauf.t; messungen.push({ art: lauf.art, ms: Math.round(lauf.ms) }); v.aktualisiere(); } } }
        if (lauf.art === 'reflex' && (lauf.fertig || lauf.segs[lauf.i].st >= 3)) lauf.meld = Math.min(1, lauf.meld + dt / Math.max(.9, 30 * lupe / 1000)); }
      if (test && test.phase === 'warten' && performance.now() >= test.bis) { test.phase = 'gruen'; test.t0 = performance.now(); }
      if (test && test.phase === 'zufrueh' && performance.now() >= test.bis) testNeu();
      const Z = ziel(), k = Math.min(1, dt * 3); cam.x += (Z.x - cam.x) * k; cam.y += (Z.y - cam.y) * k; cam.z += (Z.z - cam.z) * k;
      const G = geo(), { W, H, AW, AH, Hk, seite } = G, fs = L.clamp(Math.min(W, H) / 50, 15, 18);
      const nach = lauf && lauf.fertig ? lauf.t - lauf.tf : -1, tritt = nach >= 0 && nach < 1.3 ? Math.sin(nach / 1.3 * Math.PI) : 0;
      const phi = tritt * (lauf && lauf.art === 'willkuer' ? .95 : .6);
      const st = lauf ? (lauf.fertig ? 6 : lauf.segs[lauf.i].st) : -1, msJ = lauf ? (lauf.fertig ? lauf.ms : lauf.ms + lauf.segs[lauf.i].ms * lauf.q) : 0;
      const erregt = st === 5 || (nach >= 0 && nach < .9);
      c.clearRect(0, 0, W, H); hgBlau(c, W, H);
      c.save(); c.beginPath(); c.rect(0, 0, AW, AH); c.clip(); c.translate(G.ox, G.oy); c.scale(G.s, G.s);
      // Boden und Hocker
      const bo = c.createLinearGradient(0, 105, 0, 116); bo.addColorStop(0, 'rgba(15,23,42,.15)'); bo.addColorStop(1, 'rgba(15,23,42,.6)'); c.fillStyle = bo; c.fillRect(-80, 106, 280, 14);
      c.strokeStyle = 'rgba(148,163,184,.35)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-80, 106); c.lineTo(200, 106); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(50, 106.4, 25, 1.3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(80 + 20 * Math.sin(phi), 106.3, 6, .8, 0, 0, 7); c.fill();
      const beinH = (a, b, d, e, w, f) => { const g = c.createLinearGradient(a - 1, 0, a + 1, 0); g.addColorStop(0, f[0]); g.addColorStop(1, f[1]); c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
      beinH(39.4, 77, 38.8, 104.6, 1.3, ['#6b4423', '#4a2e16']); beinH(53.4, 77, 54, 104.6, 1.3, ['#6b4423', '#4a2e16']);
      c.strokeStyle = '#5b3a1c'; c.lineWidth = .7; c.beginPath(); c.moveTo(33, 95); c.lineTo(59.6, 95); c.stroke();
      beinH(33.2, 77, 31.4, 106, 1.8, ['#a0703f', '#5b3a1c']); beinH(58.8, 77, 60.6, 106, 1.8, ['#a0703f', '#5b3a1c']);
      const holz = c.createLinearGradient(0, 74, 0, 77.6); holz.addColorStop(0, '#e2b47a'); holz.addColorStop(.5, '#b9824a'); holz.addColorStop(1, '#6f4520'); c.fillStyle = holz; L.rr(c, 30, 74, 32, 3.6, 1.4); c.fill();
      c.strokeStyle = 'rgba(255,240,215,.35)'; c.lineWidth = .25; c.beginPath(); c.moveTo(31.5, 74.6); c.lineTo(60.5, 74.6); c.stroke();
      // Körper: durchsichtige Haut mit einem durchgehenden Umriss (Rumpf + Unterschenkel)
      const KNphi = (x, y) => [KN[0] + x * Math.cos(phi) + y * Math.sin(phi), KN[1] - x * Math.sin(phi) + y * Math.cos(phi)];
      { const k = schicht(c); k.lineJoin = 'round';
        k.beginPath(); kurve(k, NSG.koerper, true, true); k.save(); k.translate(KN[0], KN[1]); k.rotate(-phi); kurve(k, NSG.bein, true, true); k.restore();
        k.strokeStyle = 'rgba(255,236,220,.95)'; k.lineWidth = .9; k.stroke();
        k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#000'; k.fill(); k.globalCompositeOperation = 'source-over';
        const gh = k.createLinearGradient(34, 0, 86, 0); gh.addColorStop(0, 'rgba(250,206,178,.34)'); gh.addColorStop(.45, 'rgba(255,226,204,.2)'); gh.addColorStop(1, 'rgba(250,206,178,.3)'); k.fillStyle = gh; k.fill();
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k.canvas, 0, 0); c.restore(); }
      // Haare, Ohr und Gesicht
      kurve(c, NSG.haar); c.fillStyle = 'rgba(122,74,40,.42)'; c.fill(); c.strokeStyle = 'rgba(160,110,70,.4)'; c.lineWidth = .2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(53 - i * 2, 4.4 + i * .3); c.quadraticCurveTo(48 - i * 1.6, 6 + i * .8, 42.6 - i * .2, 9 + i * 1.4); c.stroke(); }
      c.strokeStyle = 'rgba(255,226,204,.75)'; c.lineWidth = .3; c.lineCap = 'round';
      // Augenbraue, Nasenflügel mit Nasenloch, Mundspalte
      c.strokeStyle = 'rgba(122,74,40,.5)'; c.lineWidth = .32; c.beginPath(); c.moveTo(53.3, 11.05); c.quadraticCurveTo(54.8, 10.45, 56.15, 10.75); c.stroke();
      c.strokeStyle = 'rgba(255,226,204,.75)'; c.lineWidth = .24;
      c.beginPath(); c.moveTo(57, 15.65); c.bezierCurveTo(56.6, 15.75, 56.55, 16.3, 56.9, 16.55); c.stroke();
      c.fillStyle = 'rgba(90,50,40,.35)'; c.beginPath(); c.ellipse(57.45, 16.55, .35, .14, -.15, 0, 7); c.fill();
      c.beginPath(); c.moveTo(56.55, 19.02); c.quadraticCurveTo(56.1, 19.2, 55.55, 19.1); c.stroke();
      // Ohrmuschel (Leiste, Gegenleiste, Läppchen, Eingang des Gehörgangs); liegt außen, wird vom Gehirn im Schnitt überdeckt
      c.strokeStyle = 'rgba(255,226,204,.7)'; c.lineWidth = .24; c.beginPath(); c.moveTo(47.1, 12.5); c.bezierCurveTo(46.5, 11.2, 44.9, 11.2, 44.5, 12.5); c.bezierCurveTo(44.1, 13.9, 44.5, 15.3, 45.3, 16.2); c.bezierCurveTo(45.8, 17.1, 46.7, 17.1, 46.85, 16.4); c.lineTo(46.95, 15.7); c.quadraticCurveTo(47.45, 15.2, 47.25, 14.3); c.stroke();
      c.lineWidth = .15; c.beginPath(); c.moveTo(46.4, 12.2); c.bezierCurveTo(45.2, 12.4, 45.1, 14.6, 46.1, 15.5); c.stroke(); c.fillStyle = 'rgba(60,35,30,.3)'; c.beginPath(); c.ellipse(46.85, 14.5, .26, .34, 0, 0, 7); c.fill();
      // Arm mit Hand auf dem Oberschenkel
      kurve(c, NSG.arm); const ga = c.createLinearGradient(43, 0, 73, 0); ga.addColorStop(0, 'rgba(250,200,170,.42)'); ga.addColorStop(1, 'rgba(255,220,196,.38)'); c.fillStyle = ga; c.fill(); c.strokeStyle = 'rgba(40,30,60,.35)'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = 'rgba(255,236,220,.95)'; c.lineWidth = .6; c.stroke();
      c.strokeStyle = 'rgba(255,236,220,.7)'; c.lineWidth = .22; [[72, 60.7, 76.2, 62.3], [71.6, 61.7, 75.8, 63]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
      c.beginPath(); c.moveTo(67.2, 60.4); c.quadraticCurveTo(70.4, 60.9, 71.2, 62.2); c.stroke();
      // Knochen (elfenbeinfarben, durchscheinend)
      const KF = 'rgba(241,231,206,.5)';
      c.save(); kurve(c, NSG.becken); c.fillStyle = 'rgba(241,231,206,.2)'; c.fill(); c.strokeStyle = 'rgba(241,231,206,.45)'; c.lineWidth = .3; c.stroke(); c.restore();
      c.lineCap = 'round'; c.strokeStyle = KF; c.lineWidth = 2.5; c.beginPath(); c.moveTo(46.6, 68.7); c.lineTo(76, 69.6); c.stroke();
      c.fillStyle = KF; c.beginPath(); c.arc(45.6, 68.3, 1.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(76.4, 70, 2.2, 1.8, 0, 0, 7); c.fill();
      // Wirbel: 7 Hals-, 12 Brust-, 5 Lendenwirbel; Wirbelkörper vorn (nach unten größer), Bandscheiben, Wirbelbogen mit Dornfortsatz hinter dem Wirbelkanal
      NS_WIRBEL.forEach(w => { const q = (w.q0 + w.q1) / 2, h = (w.q1 - w.q0) * NS_WL * .74, [x, y] = entlang(NSG.wirbel, q), [x2, y2] = entlang(NSG.wirbel, Math.min(1, q + .02)), [x1, y1] = entlang(NSG.wirbel, Math.max(0, q - .02)), a = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
        c.save(); c.translate(x, y); c.rotate(a); const atlas = w.t === 'H' && w.nr === 1;
        const g = c.createLinearGradient(-w.hw, -h / 2, w.hw, h / 2); g.addColorStop(0, 'rgba(252,248,236,.8)'); g.addColorStop(1, 'rgba(196,180,146,.6)'); c.fillStyle = g;
        if (atlas) { c.beginPath(); c.ellipse(w.hw - .45, 0, .45, h * .42, 0, 0, 7); c.fill(); } else { L.rr(c, -w.hw, -h / 2, w.hw * 2, h, Math.min(.4, h * .3)); c.fill(); c.strokeStyle = 'rgba(150,130,95,.45)'; c.lineWidth = .08; c.stroke(); }
        if (w.q1 < .999) { c.fillStyle = 'rgba(203,213,225,.42)'; L.rr(c, -w.hw + .12, h / 2 + .04, w.hw * 2 - .24, (w.q1 - w.q0) * NS_WL * .26 - .08, .2); c.fill(); }
        const xb = -w.hw - 1.25; c.fillStyle = 'rgba(232,222,198,.42)'; c.fillRect(xb, -h * .5, 1.25 - .05, h * .38);
        c.fillStyle = 'rgba(232,222,198,.5)'; c.beginPath();
        if (w.t === 'H') { const l = w.nr === 7 ? 1.7 : w.nr === 1 ? .5 : .9; c.moveTo(xb + .1, -h * .45); c.lineTo(xb - l, h * .05); c.lineTo(xb - l + .15, h * .3); c.lineTo(xb + .1, h * .45); }
        else if (w.t === 'B') { c.moveTo(xb + .1, -h * .45); c.lineTo(xb - 1.3, h * .2); c.lineTo(xb - 1.7, h * 1.15); c.lineTo(xb - 1.25, h * 1.15); c.lineTo(xb + .1, h * .45); }
        else { c.moveTo(xb + .1, -h * .4); c.lineTo(xb - 1.6, -h * .3); c.lineTo(xb - 1.7, h * .3); c.lineTo(xb + .1, h * .42); }
        c.closePath(); c.fill(); c.restore(); });
      c.fillStyle = 'rgba(241,231,206,.45)'; kurve(c, [[46.4, 61.8], [47, 64.8], [45.6, 68.8], [43.4, 71.4], [42.4, 70], [43.6, 65.6], [44.2, 62.2]]); c.fill();
      c.strokeStyle = 'rgba(241,231,206,.35)'; c.lineWidth = .9; kurve(c, [[41.2, 15.8], [41, 10.2], [43.6, 5.8], [48.4, 4], [53.4, 4.7], [55.9, 7.8], [56, 10.4]], false); c.stroke();
      // Unterschenkel innen: Schienbein, Wadenbein, Nerv
      c.save(); c.translate(KN[0], KN[1]); c.rotate(-phi);
      c.strokeStyle = KF; c.lineWidth = 2.2; c.beginPath(); c.moveTo(1, 2.4); c.lineTo(.8, 30); c.stroke(); c.fillStyle = KF; L.rr(c, -1.8, .6, 5.4, 2, .8); c.fill();
      c.lineWidth = .8; c.beginPath(); c.moveTo(-2.4, 3.6); c.lineTo(-1.8, 29.6); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(.4, 32); c.lineTo(11, 34.2); c.stroke();
      nerv(NSG.beinNerv, markiert('nerven') ? NT.nerven.farbe : '#fde68a', .5);
      c.restore();
      // Kniescheibe und Kniescheibensehne
      const [tx, ty] = KNphi(4, 4.4), msh = markiert('sehne'); leucht('sehne');
      c.strokeStyle = msh ? '#ffffff' : 'rgba(241,245,249,.92)'; c.lineWidth = 1.15; c.lineCap = 'round'; c.beginPath(); c.moveTo(81.2, 68.6); c.quadraticCurveTo(82.2, 70.6, tx, ty); c.stroke(); aus();
      c.strokeStyle = 'rgba(148,163,184,.6)'; c.lineWidth = .18; c.beginPath(); c.moveTo(81.4, 69); c.quadraticCurveTo(82.2, 70.8, tx + .2, ty - .2); c.stroke();
      c.save(); c.translate(81, 67.3); c.rotate(.15); const gp = c.createRadialGradient(-.3, -.5, .1, 0, 0, 1.8); gp.addColorStop(0, '#fffaf0'); gp.addColorStop(1, 'rgba(214,198,160,.95)'); c.fillStyle = gp; c.beginPath(); c.ellipse(0, 0, 1.05, 1.7, 0, 0, 7); c.fill(); c.restore();
      // Oberschenkelstrecker mit Muskelspindel
      c.save(); if (erregt) { c.translate(52, 65.6); c.scale(.975, 1.14); c.translate(-52, -65.6); }
      kurve(c, NSG.muskel); const gm = c.createLinearGradient(0, 63, 0, 68.2); const fm = markiert('muskel') || erregt;
      gm.addColorStop(0, erregt ? '#fecaca' : fm ? '#fca5a5' : 'rgba(239,120,120,.85)'); gm.addColorStop(.55, erregt ? '#ef4444' : fm ? '#ef4444' : 'rgba(190,50,55,.85)'); gm.addColorStop(1, erregt ? '#991b1b' : 'rgba(120,20,30,.85)'); leucht('muskel'); if (erregt) { c.shadowColor = '#f87171'; c.shadowBlur = 18; }
      c.fillStyle = gm; c.fill(); aus(); c.strokeStyle = 'rgba(90,15,20,.5)'; c.lineWidth = .2; c.stroke();
      c.save(); kurve(c, NSG.muskel); c.clip(); c.strokeStyle = 'rgba(254,226,226,.35)'; c.lineWidth = .14; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(52, 63.6 + i * .5); c.bezierCurveTo(60, 62.6 + i * .62, 70, 63.6 + i * .5, 79.5, 65.5 + i * .08); c.stroke(); } c.restore();
      c.save(); c.translate(68.8, 65.6); c.rotate(.06); c.fillStyle = 'rgba(253,230,138,.85)'; c.beginPath(); c.ellipse(0, 0, 1.5, .42, 0, 0, 7); c.fill(); c.strokeStyle = '#a16207'; c.lineWidth = .12; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * .38, 0, .14, .36, 0, 0, 7); c.stroke(); } c.restore();
      c.restore();
      c.strokeStyle = 'rgba(241,245,249,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(78.6, 65.7); c.lineTo(80.4, 66.2); c.stroke();
      // Rückenmarksnerven und periphere Nerven
      const fSp = markiert('spinal') ? NT.spinal.farbe : '#fde68a', fNe = markiert('nerven') ? NT.nerven.farbe : '#fde68a';
      const markX = y => { const P = NSG.mark; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const f = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f; } return P[P.length - 1][0]; };
      // je Wirbel ein Rückenmarksnerv durch das Zwischenwirbelloch; unterhalb des Rückenmarksendes kommen die Wurzeln aus dem Pferdeschweif im Wirbelkanal
      leucht('spinal'); c.strokeStyle = fSp; c.lineWidth = .32; NS_WIRBEL.forEach(w => { if (w.t === 'H' && w.nr < 2) return; const [bx, y] = entlang(NSG.wirbel, w.q1 - (w.q1 - w.q0) * .2), x = y < 50.4 ? markX(y) + .5 : bx - w.hw - .5;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(bx - w.hw + .4, y + .5, bx + w.hw * .6, y + 1.2 + w.hw * .5); c.stroke(); }); aus();
      leucht('nerven'); [NSG.armNerv, NSG.femoralis, NSG.ischias].forEach(P => nerv(P, fNe, .55, true)); aus();
      c.strokeStyle = fNe; c.lineWidth = .3; [[63.4, 64.9, 66, 66.9], [60, 64.4, 61.4, 66.4], [66, 65.3, 71, 65]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
      // Spinalganglion an der hinteren Wurzel (Lendenbereich)
      kugel(c, 45.2, 57.7, .75, '#fef3c7', '#d4a017');
      // Gehirn im Längsschnitt (Mittelebene)
      const mg = markiert('grosshirn'); leucht('grosshirn'); kurve(c, NSG.grosshirn); const gg = c.createRadialGradient(47.4, 6.6, .6, 48.2, 9.4, 9.6);
      gg.addColorStop(0, mg ? '#fbcfe8' : '#f6dde2'); gg.addColorStop(.7, mg ? '#ec4899' : '#d9a5b1'); gg.addColorStop(1, mg ? '#be185d' : '#b77d8c'); c.fillStyle = gg; c.fill(); aus(); c.strokeStyle = 'rgba(110,35,60,.6)'; c.lineWidth = .22; c.stroke();
      // Furchen der Innenseite: Gürtelfurche mit Randast, Zentralfurche, Scheitel-Hinterhaupt-Furche, Spornfurche (Sehrinde), dazu Nebenfurchen; heller Saum = Windung
      const sehen = ms2 => ms2 || (lauf && lauf.art === 'willkuer' && !lauf.fertig && (st === 2 || st === 3));
      c.save(); kurve(c, NSG.grosshirn); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
      if (sehen(markiert('sinne'))) { kurve(c, [[41.4, 11.1], [43.2, 10.95], [44.8, 11.45], [45.9, 12.4], [44.9, 12.75], [43.2, 12.55], [41.5, 12.8]]); c.fillStyle = 'rgba(96,165,250,.42)'; c.fill(); }
      [[[52.9, 10.7], [53.2, 9.6], [53.1, 8.5], [52.4, 7.2], [51.2, 6.5], [50, 6.3], [48.7, 6.15], [47.4, 6.35], [46.2, 6.75], [45.5, 6.8], [45.35, 5.9], [45.75, 4.75]], [[48.05, 4.45], [48.35, 5.05], [48.2, 5.7]],
        [[42.35, 6.8], [42.8, 7.6], [43.35, 8.6], [43.8, 9.6], [44.25, 10.7], [44.55, 11.6]], [[41.6, 11.85], [42.5, 11.75], [43.3, 11.95], [44.1, 11.8], [44.9, 12.25], [45.7, 12.85]],
        [[54.65, 9.7], [54.15, 9.35], [54.25, 8.8], [53.85, 8.45]], [[54.45, 7.5], [53.95, 7.45], [53.7, 6.95], [53.15, 6.75]], [[52.6, 5.3], [52.35, 5.85], [51.8, 5.75], [51.5, 6.15]], [[50.65, 4.75], [50.4, 5.25], [50.75, 5.7]],
        [[49.75, 4.6], [49.6, 5.25], [49.9, 5.8]], [[52.15, 7.9], [51.45, 7.45], [50.7, 7.5]], [[49.6, 7.15], [48.8, 6.95], [48.05, 7.15]], [[46.95, 5.25], [46.55, 5.75], [46.9, 6.25]],
        [[44.55, 5.95], [44.75, 6.6], [44.35, 7.05], [44.7, 7.6]], [[45.6, 7.5], [45.05, 7.95], [45.3, 8.45]], [[43.05, 7.25], [42.55, 8.05], [42.95, 8.6]], [[42.05, 9.6], [42.6, 10.05], [42.25, 10.6], [42.75, 11.05]],
        [[43.05, 10.15], [43.55, 10.65], [43.3, 11.15]], [[41.95, 12.7], [42.9, 12.85], [43.8, 12.7], [44.9, 13.05]], [[53.75, 10.15], [53, 10.25], [52.35, 9.85]], [[52.8, 11.2], [52, 11.35], [51.6, 11.75]]].forEach((P, i) => {
        kurve(c, P, false); c.strokeStyle = 'rgba(255,240,244,.5)'; c.lineWidth = i < 4 ? .36 : .24; c.stroke(); kurve(c, P, false); c.strokeStyle = 'rgba(105,30,55,.62)'; c.lineWidth = i < 4 ? .15 : .1; c.stroke(); });
      // Balken (Verbindung der Hirnhälften), darunter Zwischenhirn (Thalamus) und Hirnanhangsdrüse
      kurve(c, NSG.balken); const gb2 = c.createLinearGradient(0, 7.8, 0, 10.2); gb2.addColorStop(0, '#fffaf5'); gb2.addColorStop(1, '#ead9d3'); c.fillStyle = gb2; c.fill(); c.strokeStyle = 'rgba(120,60,70,.45)'; c.lineWidth = .1; c.stroke();
      c.fillStyle = 'rgba(160,95,110,.32)'; c.beginPath(); c.ellipse(48.3, 11.3, 1.75, .95, -.08, 0, 7); c.fill(); c.restore();
      kugel(c, 50.65, 14.25, .42, '#f9d5c9', '#c98a7a'); c.strokeStyle = 'rgba(190,140,130,.9)'; c.lineWidth = .16; c.beginPath(); c.moveTo(50.5, 13.4); c.lineTo(50.62, 13.9); c.stroke();
      // Kleinhirn mit „Lebensbaum“: weiße Substanz verzweigt sich in die Läppchen, dazwischen tiefe Furchen
      const mk = markiert('kleinhirn'); leucht('kleinhirn'); kurve(c, NSG.kleinhirn); const gk = c.createRadialGradient(43.8, 14.9, .4, 44.4, 15.6, 3.2); gk.addColorStop(0, mk ? '#ddd6fe' : '#efd6dc'); gk.addColorStop(1, mk ? '#7c3aed' : '#b07c8b'); c.fillStyle = gk; c.fill(); aus(); c.strokeStyle = 'rgba(90,30,60,.6)'; c.lineWidth = .16; c.stroke();
      { c.save(); kurve(c, NSG.kleinhirn); c.clip(); const T = [45.3, 15.45], rim = t => [44.35 + Math.cos(t) * 2.55, 15.6 + Math.sin(t) * 1.75], zu = (t, f) => { const r = rim(t); return [T[0] + (r[0] - T[0]) * f, T[1] + (r[1] - T[1]) * f]; }; c.lineCap = 'round';
        const ast = [[-1.62, .8], [-2.02, .74], [-2.5, .82], [-2.92, .78], [-3.34, .84], [-3.78, .76], [-4.2, .8], [-4.62, .72]];
        c.strokeStyle = 'rgba(90,30,60,.55)'; ast.forEach(([t], i) => { c.lineWidth = .1; if (i) { c.beginPath(); c.moveTo(...zu(t + .22, 1.08)); c.lineTo(...zu(t + .22, .36)); c.stroke(); }
          c.lineWidth = .06; [-.1, .1].forEach(dt => { c.beginPath(); c.moveTo(...zu(t + dt, 1.08)); c.lineTo(...zu(t + dt, .72)); c.stroke(); }); });
        c.strokeStyle = 'rgba(250,240,236,.75)'; c.lineWidth = .36; c.beginPath(); c.moveTo(46.5, 15.35); c.lineTo(...T); c.stroke();
        ast.forEach(([t, l]) => { const m = zu(t, l * .5); c.lineWidth = .24; c.beginPath(); c.moveTo(...T); c.lineTo(...m); c.stroke(); c.lineWidth = .14; c.beginPath(); c.moveTo(...m); c.lineTo(...zu(t, l)); c.stroke();
          c.lineWidth = .07; [-.11, .11].forEach(dt => { c.beginPath(); c.moveTo(...zu(t, l * .62)); c.lineTo(...zu(t + dt, l + .1)); c.stroke(); }); });
        c.restore(); }
      c.fillStyle = 'rgba(60,35,55,.45)'; kurve(c, [[46.6, 14.75], [47.05, 15.4], [46.65, 16]]); c.fill();
      // Hirnstamm: Mittelhirn, Brücke (vorgewölbt, quer gestreift), verlängertes Mark
      const ms = markiert('hirnstamm'); leucht('hirnstamm'); kurve(c, NSG.hirnstamm); const gs = c.createLinearGradient(46.6, 0, 50.2, 0); gs.addColorStop(0, ms ? '#fed7aa' : '#efd2c2'); gs.addColorStop(1, ms ? '#ea580c' : '#b98a74'); c.fillStyle = gs; c.fill(); aus(); c.strokeStyle = 'rgba(110,60,45,.5)'; c.lineWidth = .12; c.stroke();
      c.strokeStyle = 'rgba(120,70,55,.4)'; c.lineWidth = .08; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(48.4, 14.2 + i * .38); c.quadraticCurveTo(49.3, 14.05 + i * .4, 49.85, 14.3 + i * .38); c.stroke(); }
      c.beginPath(); c.moveTo(47.1, 13.9); c.quadraticCurveTo(48.4, 13.6, 49.4, 13.75); c.moveTo(47.05, 16.3); c.quadraticCurveTo(48.2, 16.5, 49.2, 16.3); c.stroke();
      // Rückenmark bis zum 1./2. Lendenwirbel, darunter die Nervenwurzeln im Wirbelkanal (Pferdeschweif)
      const mr = markiert('rueckenmark'), fR = mr ? NT.rueckenmark.farbe : '#fde68a'; leucht('rueckenmark'); nerv(NSG.mark, fR, 1, true); aus();
      c.strokeStyle = fR; c.lineWidth = .13; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(42.9, 50.2); c.quadraticCurveTo(43.05 + i * .12, 55.5, 43.55 + i * .13, 58.6 + i * .45); c.quadraticCurveTo(44.2 + i * .05, 61.4 + i * .3, 44.25 + i * .06, 62.6 + i * .7); c.stroke(); }
      // Augenhöhle (knöcherner Trichter) mit Fettgewebe und geraden Augenmuskeln; der Augapfel liegt darin, nur die Hornhaut wölbt sich etwas vor
      const msi = markiert('sinne'), fSe = msi ? NT.sinne.farbe : '#fde68a', AX = 54, AY = 12.9;
      c.beginPath(); c.moveTo(55.3, 11.05); c.quadraticCurveTo(53.3, 11.2, 51.4, 12.75); c.lineTo(51.4, 13.3); c.quadraticCurveTo(53.1, 14.5, 54.9, 14.75); c.quadraticCurveTo(55.5, 12.9, 55.3, 11.05); c.closePath();
      const go = c.createLinearGradient(51.4, 0, 55.3, 0); go.addColorStop(0, 'rgba(120,90,60,.5)'); go.addColorStop(1, 'rgba(253,230,170,.32)'); c.fillStyle = go; c.fill();
      c.lineCap = 'round'; c.strokeStyle = 'rgba(190,90,90,.75)'; c.lineWidth = .34; c.beginPath(); c.moveTo(51.6, 12.8); c.quadraticCurveTo(53, 12, 54.3, 11.95); c.moveTo(51.6, 13.25); c.quadraticCurveTo(53, 13.9, 54.3, 13.88); c.stroke();
      c.strokeStyle = 'rgba(245,236,214,.85)'; c.lineWidth = .32; c.beginPath(); c.moveTo(55.3, 11.05); c.quadraticCurveTo(53.3, 11.2, 51.4, 12.75); c.moveTo(54.9, 14.75); c.quadraticCurveTo(53.1, 14.5, 51.4, 13.3); c.stroke();
      c.fillStyle = 'rgba(245,236,214,.9)'; c.beginPath(); c.ellipse(55.2, 11.12, .38, .26, -.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(54.85, 14.7, .36, .24, .3, 0, 7); c.fill();
      // Sehnerv (dick, bis zur Kreuzung), Sehstrang und Sehstrahlung (dünner) bis zur Sehrinde
      leucht('sinne'); nerv(NS_SEHBAHN.slice(0, 4), fSe, .42, true); c.globalAlpha = .9; nerv(NS_SEHBAHN.slice(3, 6), fSe, .3); nerv(NS_SEHBAHN.slice(5), fSe, .24); c.globalAlpha = 1; aus();
      kugel(c, 50.4, 13.35, .3, '#fff7d6', msi ? '#2563eb' : '#d4a017'); kugel(c, 48.3, 12.9, .26, '#fff7d6', msi ? '#2563eb' : '#c08a1a');
      // Augapfel: Lederhaut, Netzhaut innen hinten, Linse, Regenbogenhaut mit Pupille, gewölbte Hornhaut
      kugel(c, AX, AY, 1.02, '#ffffff', '#c3ccd8'); c.strokeStyle = 'rgba(214,96,88,.6)'; c.lineWidth = .13; c.beginPath(); c.arc(AX, AY, .88, Math.PI * .6, Math.PI * 1.4); c.stroke();
      c.beginPath(); c.arc(AX + .55, AY, .62, -1.05, 1.05); c.closePath(); c.fillStyle = 'rgba(214,232,250,.75)'; c.fill(); c.strokeStyle = 'rgba(120,140,165,.7)'; c.lineWidth = .05; c.beginPath(); c.arc(AX + .55, AY, .62, -1.05, 1.05); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(AX + .5, AY, .2, .4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(148,163,184,.6)'; c.lineWidth = .04; c.stroke();
      c.fillStyle = '#7a5134'; c.fillRect(AX + .73, AY - .53, .07, .34); c.fillRect(AX + .73, AY + .19, .07, .34);
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(AX + .95, AY - .28, .07, .14, -.3, 0, 7); c.fill();
      // Ober- und Unterlid: Hautfalten, die vom Augenhöhlenrand vor den Augapfel reichen; Lidränder mit Wimpern
      const gL = c.createLinearGradient(54.7, 0, 55.5, 0); gL.addColorStop(0, 'rgba(200,130,105,.9)'); gL.addColorStop(1, 'rgba(242,196,166,.92)'); c.fillStyle = gL; c.strokeStyle = 'rgba(120,68,44,.55)'; c.lineWidth = .05;
      kurve(c, [[55.2, 11.05], [55.36, 11.45], [55.37, 11.95], [55.28, 12.38], [55.12, 12.52], [55, 12.44], [54.95, 12.15], [54.86, 11.85], [54.86, 11.5], [55, 11.2]]); c.fill(); c.stroke();
      kurve(c, [[54.9, 14.72], [55.18, 14.4], [55.3, 13.9], [55.22, 13.52], [55.06, 13.38], [54.96, 13.45], [54.93, 13.75], [54.83, 14.05], [54.76, 14.4]]); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(40,25,20,.8)'; c.lineWidth = .045; [[55.3, 12.47, 55.62, 12.36], [55.2, 12.51, 55.5, 12.5], [55.22, 13.42, 55.5, 13.55], [55.12, 13.39, 55.38, 13.6]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, Math.min(b, e) - .04, d, e); c.stroke(); });
      // Ärztin: Kittelärmel mit Falten, Unterarm, Hand mit Reflexhammer (dreieckiger Gummikopf); Schlag aus dem Handgelenk
      if (modus === 'reflex' || (lauf && lauf.art === 'reflex')) { const ang = lauf && lauf.art === 'reflex' ? (lauf.i === 0 && !lauf.fertig ? .6 * (1 - ease(lauf.q)) : Math.min(.6, (lauf.t - (lauf.th || 0)) * .9)) : .6;
        malHammerArm(ang); }
      // Ball (willkürliche Reaktion)
      if (modus === 'willkuer' || (lauf && lauf.art === 'willkuer')) { let bx = 97.5, by = 102.4; const kn = lauf && lauf.art === 'willkuer' && nach > .32 ? nach - .32 : 0;
        if (kn) { bx += kn * 70; by -= kn * 55 - kn * kn * 40; }
        if (bx < 140) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(97.5 + kn * 70, 106.3, 3.6, .8, 0, 0, 7); c.fill(); fussball(c, bx, by, 3.6, kn * 7); } }
      // Signalweg
      if (lauf) { const S = lauf.segs;
        for (let i = 0; i <= lauf.i; i++) { const sg = S[i], P = i < lauf.i || lauf.fertig ? sg.P : teilPfad(sg.P, ease(lauf.q));
          if (sg.st === 0 && lauf.art === 'willkuer') { c.setLineDash([1.2, 1.2]); c.strokeStyle = 'rgba(254,249,195,.8)'; c.lineWidth = .4; linienzug(c, P); c.stroke(); c.setLineDash([]); continue; }
          c.strokeStyle = sg.f; c.globalAlpha = .8; c.lineWidth = .8; c.lineCap = 'round'; c.shadowColor = sg.f; c.shadowBlur = 10; linienzug(c, P); c.stroke(); c.globalAlpha = 1; aus(); }
        if (!lauf.fertig) { const sg = S[lauf.i], [x, y] = entlang(sg.P, ease(lauf.q)); c.shadowColor = sg.f; c.shadowBlur = 22; kugel(c, x, y, 1.3, '#ffffff', sg.f); aus();
          if (sg.st === 3 && lauf.art === 'willkuer' && lauf.i === 3) { c.globalAlpha = .25 + .2 * Math.sin(lauf.t * 12); c.fillStyle = '#f472b6'; kurve(c, NSG.grosshirn); c.fill(); c.globalAlpha = 1; } }
        if (lauf.art === 'reflex' && lauf.meld > 0) { const MP = [[42.8, 56.1], [42.2, 50], [41.7, 42], [42.8, 34], [44.6, 27.4], [45.7, 23], [46.6, 18.6], [47.6, 13], [48.4, 6.6]];
          c.setLineDash([.8, .8]); c.strokeStyle = 'rgba(253,224,71,.8)'; c.lineWidth = .5; linienzug(c, teilPfad(MP, lauf.meld)); c.stroke(); c.setLineDash([]);
          if (lauf.meld < 1) { const [x, y] = entlang(MP, lauf.meld); kugel(c, x, y, 1, '#fff', '#facc15'); } } }
      c.restore();
      // Beschriftungen
      const PS = (x, y) => [G.ox + x * G.s, G.oy + y * G.s];
      c.save(); c.beginPath(); c.rect(0, 0, AW, AH); c.clip();
      for (const t of NS_TEILE) if (an.has(t.id) || gew === t) { const [ax, ay] = PS(...t.anker), [lx, ly] = PS(...t.lab); beschrifte(c, ax, ay, lx, L.clamp(ly, 14, AH - 14), t.name, t.farbe, fs * .95, AW); }
      if (markiert('sinne') && cam.z > 1.8) [[50.4, 13.35, 53.5, 19.6, 'Sehnervenkreuzung'], [48.3, 12.9, 44.5, 20.6, 'Zwischenhirn (Umschaltung)'], [42.8, 11.9, 37.5, 9, 'Sehrinde']].forEach(([x, y, x2, y2, txt]) => { const [ax, ay] = PS(x, y), [lx, ly] = PS(x2, y2); beschrifte(c, ax, ay, lx, L.clamp(ly, 14, AH - 14), txt, NT.sinne.farbe, fs * .8, AW); });
      if (lauf && lauf.art === 'reflex' && lauf.meld > .3) schild(c, 12, AH - fs * 1.4, '⬆ Meldung ans Gehirn: Du spürst den Schlag erst danach', '#facc15', fs * .85, 'left');
      if (!lauf && !test) M.text(c, modus === 'reflex' ? '🔨 Tippe auf das Knie, um den Reflex auszulösen.' : '⚽ Tippe auf den Ball, um die Reaktion zu starten.', 12, AH - 12, { stufe: 'hinweis', halo: true, k: kVon(fs) });
      c.restore();
      // Reiz-Reaktions-Kette unten: Schrittkarten (Labor-Look: aktiv = Rand in Fachfarbe, erledigt = Rand grün)
      c.fillStyle = M.farbe('surface2'); c.fillRect(0, AH, W, Hk); c.fillStyle = M.farbe('line'); c.fillRect(0, AH, W, 1);
      const art = lauf ? lauf.art : modus, bw = (W - 16) / 7, kfs = L.clamp(bw / 10.5, 13.6, 15), y0 = AH + 6, bh = Hk - 12;
      for (let i = 0; i < 7; i++) { const x = 8 + i * bw, akt = st === i, fertig = st > i;
        M.karte(c, x + 2, y0, bw - 14, bh, { streifen: false, rand: akt ? 'bio' : fertig ? 'gut' : undefined, r: 10 });
        c.fillStyle = akt ? M.fach('bio') : fertig ? M.farbe('gut') : M.farbe('text'); c.textAlign = 'center'; c.font = fnt(kfs * 1.05, 700); const cx = x + 2 + (bw - 14) / 2;
        umbrechen(c, NS_KETTE[i], bw - 20).forEach((s, j) => c.fillText(s, cx, y0 + kfs * 1.45 + j * kfs * 1.15));
        c.fillStyle = akt ? M.farbe('text') : M.farbe('muted'); c.font = fnt(kfs * .88); umbrechen(c, NS_KTEXT[art][i], bw - 20).slice(0, 5).forEach((s, j) => c.fillText(s, cx, y0 + kfs * 3.7 + j * kfs * 1.12));
        if (i < 6) L.pfeil(c, x + bw - 11, y0 + bh / 2, x + bw + 3, y0 + bh / 2, M.farbe('muted'), 2.5, 8); }
      // Seitenleiste: Stoppuhr und Info
      const ix = seite ? AW + 12 : 12, iw = seite ? seite - 24 : Math.min(420, W * .6);
      let iy = 12;
      { const hh = fs * 5.4; M.karte(c, seite ? ix : W - iw * .6 - 12, iy, seite ? iw : iw * .6, hh, { streifen: false });
        const tx = (seite ? ix : W - iw * .6 - 12) + fs; c.textAlign = 'left'; c.fillStyle = M.farbe('muted'); c.font = fnt(fs * .9); c.fillText('⏱ Zeit seit dem Reiz (echte Zeit)', tx, iy + fs * 1.4);
        c.fillStyle = lauf && lauf.fertig ? M.farbe('gut') : M.farbe('text'); c.font = fnt(fs * 2.3, 700); c.fillText(L.zk(Math.round(msJ), 0) + ' ms', tx, iy + fs * 3.7);
        c.fillStyle = M.farbe('muted'); c.font = fnt(fs * .85); c.fillText('= ' + L.z(msJ / 1000, 3) + ' s · Zeitlupe ' + lupe + '-fach', tx, iy + fs * 4.9); if (seite) iy += hh + 10; }
      let tH = 0;
      if (seite || !lauf) { const it = lauf && !lauf.fertig ? null : gew;
        if (it) { const hh = tafel(c, ix, seite ? iy : AH - 130, iw, it.name, it.info, it.farbe, fs * .95); if (seite) tH = hh; }
        else if (lauf && seite) { const s2 = Math.max(0, st); tH = tafel(c, ix, iy, iw, (s2 + 1) + '. ' + NS_KETTE[s2], NS_KTEXT[lauf.art][s2] + (lauf.fertig ? '. Reaktionszeit: ' + Math.round(lauf.ms) + ' ms.' : ''), '#fde047', fs * .95); }
        else if (seite) tH = tafel(c, ix, iy, iw, 'So geht es', 'Tippe einen Teil des Nervensystems an. Starte rechts eine Reaktion oder tippe auf das Knie bzw. den Ball. Das Signal läuft in Zeitlupe, die Stoppuhr zeigt die echte Zeit.', '#22d3ee', fs * .95); }
      // Lupe: Rückenmark im Querschnitt (Seitenleiste, sonst oben rechts im Bild)
      if (!test) { // ohne Seitenleiste: nur in den freien Raum rechts neben dem Kopf, über dem Oberschenkel
        const ly0 = seite ? iy + (tH ? tH + 10 : 0) : 12 + fs * 5.4 + 8, lw = seite ? iw : Math.min(AW - (G.ox + 61 * G.s) - 10, 380), lh = seite ? Math.min(AH - ly0 - 8, iw * 1.05) : Math.min(G.oy + 57 * G.s - ly0, lw * 1.05), lx0 = seite ? ix : AW - lw - 10;
        if (lh > 170 && lw > 230) lupeMalen(lx0, ly0, lw, lh, fs); }
      // Selbsttest-Überlagerung
      if (test) { c.fillStyle = M.alpha(M.farbe('bg'), .9); c.fillRect(0, 0, W, H); /* Überlagerung im Bühnenton (hell/dunkel) */ const r = Math.min(W, H) * .19, cx = W / 2, cy = H * .4;
        const col = { gruen: ['#86efac', '#15803d'], warten: ['#fca5a5', '#b91c1c'], zufrueh: ['#fdba74', '#c2410c'], ergebnis: ['#93c5fd', '#1d4ed8'] }[test.phase];
        c.shadowColor = col[1]; c.shadowBlur = 40; kugel(c, cx, cy, r, col[0], col[1]); aus();
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = fnt(r * .24, 700); c.fillText({ warten: 'Warte …', gruen: 'JETZT tippen!', zufrueh: 'Zu früh!', ergebnis: test.ms + ' ms' }[test.phase], cx, cy + r * .08);
        c.fillStyle = M.farbe('text'); c.font = fnt(fs * 1.15); c.fillText({ warten: 'Tippe, sobald der Kreis grün wird.', gruen: '', zufrueh: 'Du hast getippt, bevor der Kreis grün war – gleich geht es weiter.', ergebnis: 'Tippe für den nächsten Versuch.' }[test.phase], cx, cy + r + fs * 2);
        if (selbst.length) c.fillText('Deine Zeiten: ' + selbst.slice(-6).join(' ms · ') + ' ms   (Mittelwert ' + Math.round(mittel(selbst)) + ' ms)', cx, cy + r + fs * 3.8);
        c.font = fnt(fs * .9); c.fillStyle = M.farbe('muted'); c.fillText('Beenden: Knopf „⏱ Selbsttest“ in der Seitenleiste', cx, H - fs * 1.6); }
    });

    wModus = v.wahl([['reflex', '🔨 Kniesehnenreflex'], ['willkuer', '⚽ willkürliche Reaktion']], modus, w => { modus = w; lauf = null; });
    const testKnopf = v.knopf('⏱ Selbsttest: Reaktionszeit', () => { if (test) { test = null; testKnopf.textContent = '⏱ Selbsttest: Reaktionszeit'; } else { lauf = null; testNeu(); testKnopf.textContent = '✖ Selbsttest beenden'; } });
    v.regler.append(v.titel('Reiz-Reaktions-Kette'), wModus,
      h('div', { class: 'reihe' }, v.knopf('▶ Signal starten', () => starte(modus), 'prim'), v.knopf('Messwerte löschen', () => { messungen = []; lauf = null; })),
      v.text('Zeitlupe (wie viel langsamer als in Wirklichkeit):'), v.wahl([[100, '100-fach'], [40, '40-fach'], [10, '10-fach']], lupe, w => { lupe = w; }),
      v.titel('Selbsttest'), testKnopf, v.text('Miss deine eigene Reaktionszeit: Tippe, sobald der Kreis grün wird. Das ist eine willkürliche Reaktion.'),
      v.titel('Teile (Kästchen = markieren, Name = Info)'),
      h('div', { class: 'reihe' }, v.knopf('ZNS', () => { ['grosshirn', 'kleinhirn', 'hirnstamm', 'rueckenmark'].forEach(k => { an.add(k); gesehen.add(k); }); liste.zeichne(); }),
        v.knopf('PNS', () => { ['spinal', 'nerven', 'sinne'].forEach(k => { an.add(k); gesehen.add(k); }); liste.zeichne(); }),
        v.knopf('Alle aus', () => { an.clear(); gew = null; liste.zeichne(); }), v.knopf('🔍 Zoom', () => { zoom = !zoom; })), liste);
    const zahl = art => messungen.filter(m => m.art === art).length;
    v.schritte([
      { text: 'Markiere das <b>Zentrale Nervensystem (ZNS)</b>: Tippe Großhirn, Kleinhirn, Hirnstamm und Rückenmark an und lies ihre Aufgaben.', ziel: 'Alle vier Teile des ZNS antippen.', pruef: () => ['grosshirn', 'kleinhirn', 'hirnstamm', 'rueckenmark'].every(k => gesehen.has(k)), tipp: 'Mit „🔍 Zoom“ vergrößerst du den gewählten Teil, z. B. das Gehirn.' },
      { text: 'Markiere das <b>periphere Nervensystem (PNS)</b>. Wo verlaufen Nerven, die nicht zum ZNS gehören?', pruef: () => gesehen.has('spinal') && gesehen.has('nerven') },
      { text: 'Löse den <b>Kniesehnenreflex</b> aus: Tippe auf das Knie. Verfolge den Weg des Signals in der Kette unten.', ziel: 'Einen Reflex auslösen.', pruef: () => zahl('reflex') >= 1 },
      { text: 'Starte die <b>willkürliche Reaktion</b>: Du siehst den Ball und trittst bewusst. Welchen Umweg nimmt das Signal jetzt?', ziel: 'Eine willkürliche Reaktion starten.', pruef: () => zahl('willkuer') >= 1 },
      { text: 'Führe beide Reaktionen je <b>3-mal</b> durch und vergleiche die Zeiten. Begründe, warum der Reflex schneller ist.', ziel: 'Je 3 Messungen.', pruef: () => zahl('reflex') >= 3 && zahl('willkuer') >= 3, tipp: 'Achte darauf, wo das Signal umgeschaltet wird und wo es am längsten dauert.' },
      { text: 'Miss im <b>Selbsttest</b> mindestens 3-mal deine eigene Reaktionszeit. Passt sie zur Simulation?', ziel: '3 eigene Messungen.', pruef: () => selbst.length >= 3 },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche Reflex und willkürliche Reaktion.' }]);
    v.live = true;
    v.auswertung(() => { const r = messungen.filter(m => m.art === 'reflex').map(m => m.ms), w = messungen.filter(m => m.art === 'willkuer').map(m => m.ms), out = [];
      if (messungen.length) out.push(v.tabelle(['Nr.', 'Reaktion', 'Zeit'], messungen.map((m, i) => [i + 1, m.art === 'reflex' ? 'Kniesehnenreflex' : 'willkürlich', m.ms + ' ms'])));
      out.push(v.tabelle(['', 'Kniesehnenreflex', 'willkürliche Reaktion', 'Selbsttest'], [['Mittelwert', r.length ? Math.round(mittel(r)) + ' ms' : '–', w.length ? Math.round(mittel(w)) + ' ms' : '–', selbst.length ? Math.round(mittel(selbst)) + ' ms' : '–'],
        ['Umschaltung', 'im Rückenmark', 'im Großhirn', 'im Großhirn'], ['bewusst?', 'nein, automatisch', 'ja', 'ja']]));
      out.push(v.tabelle(['Station', 'Kniesehnenreflex', 'willkürliche Reaktion'], NS_KETTE.map((k, i) => [k, NS_KTEXT.reflex[i], NS_KTEXT.willkuer[i]])));
      out.push(v.merke('Reiz-Reaktions-Kette:', 'Reiz → Sinneszellen → sensorischer Nerv → ZNS (Gehirn oder Rückenmark) → motorischer Nerv → Muskel (Erfolgsorgan) → Reaktion.'),
        v.merke('Reflex:', 'Eine schnelle, unbewusste und immer gleich ablaufende Reaktion. Beim Kniesehnenreflex wird im Rückenmark direkt vom sensorischen auf den motorischen Nerv umgeschaltet (etwa 0,03–0,05 s). Das Gehirn wird erst danach informiert. Reflexe schützen z. B. vor Stürzen.'),
        v.merke('Willkürliche Reaktion:', 'Das Großhirn verarbeitet die Information: erkennen, bewerten, entscheiden. Das dauert länger (etwa 0,2 s und mehr), dafür kann die Reaktion an die Lage angepasst werden.'),
        v.merke('Aufbau:', 'Gehirn und Rückenmark bilden das Zentrale Nervensystem (ZNS). Alle Nerven außerhalb davon bilden das periphere Nervensystem (PNS).'));
      return out; });
    v.intern = { TEILE: NS_TEILE, starte, zustand: () => ({ messungen, selbst, lauf, modus, gesehen: [...gesehen] }),
      setze: o => { if (o.lupe) lupe = o.lupe; if (o.alle) NS_TEILE.forEach(t => { an.add(t.id); gesehen.add(t.id); }); if (o.wahl) gew = NT[o.wahl] || null; if (o.zoom != null) zoom = o.zoom; if (o.test) testNeu(); if (o.test === false) test = null; liste.zeichne(); } };
  }
});

/* =====================================================================
   2) Nervenzelle und Synapse
   ===================================================================== */
const NZ_TEILE = [
  { id: 'dendriten', gruppe: 'Nervenzelle', name: 'Dendriten', farbe: '#22c55e', info: 'Kurze, stark verzweigte Fortsätze. Sie nehmen Signale von Sinneszellen oder anderen Nervenzellen auf.' },
  { id: 'zellkoerper', gruppe: 'Nervenzelle', name: 'Zellkörper', farbe: '#f59e0b', info: 'Enthält den Zellkern und die meisten Zellbestandteile. Hier werden die ankommenden Signale zusammengefasst.' },
  { id: 'zellkern', gruppe: 'Nervenzelle', name: 'Zellkern', farbe: '#ec4899', info: 'Enthält die Erbinformation und steuert die Zelle.' },
  { id: 'axonhuegel', gruppe: 'Nervenzelle', name: 'Axonhügel', farbe: '#14b8a6', info: 'Übergang vom Zellkörper zum Axon. Hier entsteht das elektrische Signal, das weitergeleitet wird (Aktionspotenzial).' },
  { id: 'axon', gruppe: 'Nervenzelle', name: 'Axon (Nervenfaser)', farbe: '#3b82f6', info: 'Langer Fortsatz – beim Menschen bis über 1 m lang. Leitet das Signal vom Zellkörper weg bis zu den Endknöpfchen.' },
  { id: 'myelin', gruppe: 'Nervenzelle', name: 'Myelinscheide', farbe: '#facc15', info: 'Fetthaltige Hülle aus Schwann-Zellen, die das Axon abschnittsweise umwickeln. Sie isoliert elektrisch – dadurch kann das Signal springen und ist viel schneller.' },
  { id: 'schnuerring', gruppe: 'Nervenzelle', name: 'Ranvier-Schnürring', farbe: '#ef4444', info: 'Schmale Lücke zwischen zwei Abschnitten der Myelinscheide. Nur hier wird das Signal neu gebildet: Es springt von Schnürring zu Schnürring (saltatorische Erregungsleitung).' },
  { id: 'endknoepfchen', gruppe: 'Nervenzelle', name: 'Endknöpfchen', farbe: '#f97316', info: 'Verdickte Enden der Axonverzweigungen. Sie bilden mit der nächsten Zelle eine Synapse und geben dort einen Botenstoff (Transmitter) ab.' },
  { id: 'muskelfaser', gruppe: 'Folgezelle', name: 'Muskelfaser', farbe: '#dc2626', info: 'Folgezelle dieser motorischen Nervenzelle. Erreicht sie das Signal, zieht sie sich zusammen.' }];
const SY_TEILE = [
  { id: 's_endk', gruppe: 'Synapse', name: 'Endknöpfchen (vor dem Spalt)', farbe: '#a78bfa', info: 'Ende des Axons. Hier kommt das elektrische Signal an und wird in ein chemisches Signal umgewandelt.' },
  { id: 's_ves', gruppe: 'Synapse', name: 'Vesikel', farbe: '#fde047', info: 'Bläschen, gefüllt mit dem Transmitter Acetylcholin. Kommt ein Signal an, verschmelzen sie mit der Membran und schütten ihren Inhalt in den Spalt.' },
  { id: 's_ach', gruppe: 'Synapse', name: 'Transmitter Acetylcholin', farbe: '#10b981', info: 'Botenstoff, der das Signal chemisch über den Spalt trägt. Er passt wie ein Schlüssel ins Schloss der Rezeptoren.' },
  { id: 's_mito', gruppe: 'Synapse', name: 'Mitochondrium', farbe: '#fb923c', info: 'Liefert Energie, z. B. für die Herstellung neuer Transmitter und das Befüllen der Vesikel.' },
  { id: 's_spalt', gruppe: 'Synapse', name: 'Synaptischer Spalt', farbe: '#38bdf8', info: 'Sehr schmaler Spalt zwischen den Zellen (nur etwa 20 bis 50 millionstel Millimeter). Das elektrische Signal kann ihn nicht überspringen.' },
  { id: 's_rez', gruppe: 'Synapse', name: 'Rezeptoren', farbe: '#60a5fa', info: 'Eiweiße in der Membran der Folgezelle. Bindet Acetylcholin, öffnet sich ein Kanal: Natrium-Ionen strömen ein, die Muskelfaser wird erregt.' },
  { id: 's_enz', gruppe: 'Synapse', name: 'Enzym (Acetylcholinesterase)', farbe: '#f472b6', info: 'Spaltet Acetylcholin in Sekundenbruchteilen. So endet das Signal. Die Bruchstücke werden ins Endknöpfchen zurückgeholt und wiederverwertet.' },
  { id: 's_post', gruppe: 'Synapse', name: 'Membran der Muskelfaser', farbe: '#ef4444', info: 'Membran der Folgezelle (hier eine Muskelfaser, sogenannte motorische Endplatte) mit den Rezeptoren.' }];
const GIFTE = {
  keins: { name: 'kein Gift', farbe: '#94a3b8', info: 'Normale Übertragung: Acetylcholin wird ausgeschüttet, bindet kurz an die Rezeptoren und wird vom Enzym schnell gespalten.' , wirkung: 'normale Zuckung' },
  curare: { name: 'Curare', farbe: '#a855f7', info: 'Pfeilgift aus Südamerika. Es besetzt die Rezeptoren, ohne sie zu öffnen. Acetylcholin kann nicht mehr binden → keine Erregung → die Muskeln erschlaffen (Lähmung, auch der Atemmuskeln).', wirkung: 'Lähmung' },
  botox: { name: 'Botulinumgift', farbe: '#ef4444', info: 'Gift von Bakterien (z. B. in verdorbenen Konserven). Es verhindert, dass die Vesikel mit der Membran verschmelzen. Es wird kein Acetylcholin ausgeschüttet → Lähmung.', wirkung: 'Lähmung' },
  e605: { name: 'Insektengift (E 605)', farbe: '#64748b', info: 'Bestimmte Insektengifte (z. B. das verbotene E 605) hemmen das Enzym Acetylcholinesterase. Acetylcholin wird nicht abgebaut und erregt die Muskelfaser immer weiter → Dauererregung, Krämpfe.', wirkung: 'Dauererregung (Krampf)' },
  nikotin: { name: 'Nikotin', farbe: '#f59e0b', info: 'Nikotin passt in dieselben Rezeptoren wie Acetylcholin und öffnet sie. Es wird vom Enzym im Spalt nicht abgebaut und wirkt länger. Solche Rezeptoren gibt es auch im Gehirn – dort trägt Nikotin zur Abhängigkeit bei.', wirkung: 'verlängerte Erregung' } };

L.versuch({ id: 'nervenzelle', fach: 'biologie', bereich: 'Nerven & Sinne', icon: '⚡', titel: 'Nervenzelle und Synapse', jg: '9–10',
  kurz: 'Aufbau der Nervenzelle mit Signal: saltatorische Erregungsleitung mit und ohne Myelinscheide im Wettrennen. Synapse im Zoom: Vesikel, Acetylcholin, Rezeptoren – und wie Gifte die Übertragung stören.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Complete_neuron_cell_diagram_de.svg.png', 'Nervenzelle'], ['Complete_neuron_cell_diagram_without_text.svg.png', 'Nervenzelle (ohne Beschriftung)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx, TT = {}; [...NZ_TEILE, ...SY_TEILE].forEach(t => { TT[t.id] = t; });
    let ansicht = 'neuron', myel = 'mit', tempo = 1, vergleich = false, an = new Set(), gesehen = new Set(), gew = null, zeit = 0;
    let sig = null, laeufe = [], rennen = null, rennenFertig = 0, gift = 'keins', giftGetestet = new Set(), uebertragungen = 0, bindungen = 0;
    // ---------- Geometrie der Nervenzelle (Welt 200 × 100) ----------
    const rnd = L.zufall(11), DEN = [], SPITZEN = [];
    const ast = (x, y, a, l, w, tiefe, eltern) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, i = DEN.length;
      DEN.push({ x1: x, y1: y, x2, y2, w, cx: (x + x2) / 2 + (rnd() - .5) * l * .35, cy: (y + y2) / 2 + (rnd() - .5) * l * .35, eltern });
      if (tiefe > 0) { ast(x2, y2, a - .35 - rnd() * .35, l * (.62 + rnd() * .15), w * .64, tiefe - 1, i); ast(x2, y2, a + .35 + rnd() * .35, l * (.62 + rnd() * .15), w * .64, tiefe - 1, i); }
      else SPITZEN.push(i); };
    [1.75, 2.45, 3.14, 3.85, 4.55, 5.3].forEach(a => ast(30 + Math.cos(a) * 8.5, 50 + Math.sin(a) * 8.5, a, 12 + rnd() * 3, 3.2, 3, -1));
    const startSpitze = SPITZEN.reduce((b, i) => (DEN[i].x2 < DEN[b].x2 ? i : b), SPITZEN[0]);
    const denPfad = i => { const P = [[DEN[i].x2, DEN[i].y2]]; let k = i; while (k >= 0) { P.push([DEN[k].x1, DEN[k].y1]); k = DEN[k].eltern; } P.push([30, 50]); return P; };
    const SOMA = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; let r = 9; [1.75, 2.45, 3.14, 3.85, 4.55, 5.3].forEach(d => { r += 2.4 * Math.max(0, Math.cos(a - d)) ** 10; }); r += 2.5 * Math.max(0, Math.cos(a)) ** 6; SOMA.push([30 + Math.cos(a) * r, 50 + Math.sin(a) * r]); }
    const AX0 = 44, AX1 = 162, ay = x => 50 + Math.sin((x - AX0) / 18) * 1.6;
    const SEGM = [0, 1, 2, 3, 4, 5].map(k => [47.5 + k * 18.6, 63.5 + k * 18.6]);
    const KNOTEN = SEGM.slice(0, 5).map(s => s[1] + 1.3);
    const BOUT = [[183.7, 35], [184.2, 45], [184.2, 55], [183.7, 65]]; /* Endknöpfchen liegen der Muskelfaser an (motorische Endplatte) */
    const VK = 122 / 8, TJ = .13;
    const baueWeg = art => { const Wg = [{ t: 0, x: AX0 }]; let t = 0;
      const kont = x1 => { t += Math.abs(x1 - Wg[Wg.length - 1].x) / VK; Wg.push({ t, x: x1, art: 'k' }); }, sprung = x1 => { t += TJ; Wg.push({ t, x: x1, art: 's' }); };
      if (art === 'ohne') kont(AX1);
      else { SEGM.forEach(([a, b], k) => { const ende = Math.min(k < 5 ? b + 2.6 : b, AX1); if (art === 'ms' && (k === 2 || k === 3)) kont(ende); else sprung(ende); }); kont(AX1); }
      return Wg; };
    const xBei = (Wg, t) => { if (t <= 0) return Wg[0].x; for (let i = 1; i < Wg.length; i++) if (t < Wg[i].t) { const A = Wg[i - 1], B = Wg[i]; return B.art === 's' ? A.x : A.x + (B.x - A.x) * (t - A.t) / (B.t - A.t); } return Wg[Wg.length - 1].x; };
    const T_DEN = .7, T_SOMA = .25, T_END = .35;
    const reiz = () => { sig = { t: 0, weg: baueWeg(myel), art: myel, P: denPfad(startSpitze), fertig: false }; sig.tAx = sig.weg[sig.weg.length - 1].t; };
    const rennStart = () => { rennen = { t: 0, mit: baueWeg('mit'), ohne: baueWeg('ohne') }; rennen.tm = rennen.mit[rennen.mit.length - 1].t; rennen.to = rennen.ohne[rennen.ohne.length - 1].t; };
    // ---------- Synapse (Welt 200 × 120) ----------
    const yPre = x => 58 + 4 * (1 - ((x - 100) / 58) ** 2), Y_POST = 72;
    const rs = L.zufall(5), VES = [];
    while (VES.length < 16) { const x = 52 + rs() * 96, y = 22 + rs() * 30; if (Math.hypot(x - 64, y - 30) < 12 || Math.hypot(x - 136, y - 28) < 12) continue; if (y > yPre(x) - 7) continue; if (VES.some(q => Math.hypot(q.hx - x, q.hy - y) < 10)) continue; VES.push({ hx: x, hy: y, x, y, st: 'ruhe', t: 0, al: 1 }); }
    const REZ = Array.from({ length: 8 }, (_, k) => ({ x: 55 + k * 13, bel: null, t: 0, offen: 0 }));
    const ENZ = Array.from({ length: 7 }, (_, k) => ({ x: 61.5 + k * 13, y: 70.2 }));
    let teilchen = [], ionen = [], erreg = 0, kontr = 0, verlauf = [], vtakt = 0, ssig = null, dauer = false, dauerT = 0;
    const giftSetzen = g => { gift = g; teilchen = teilchen.filter(p => p.typ === 'ach'); REZ.forEach(r => { if (r.bel && r.bel.typ !== 'ach') r.bel = null; });
      if (g === 'curare' || g === 'nikotin') for (let i = 0; i < 10; i++) teilchen.push({ typ: g, x: 40 + Math.random() * 120, y: 64 + Math.random() * 6, vx: 0, vy: 0, st: 'frei', t: 0 }); };
    const sende = () => { ssig = { t: 0, frei: false }; uebertragungen++; giftGetestet.add(gift); };
    const freisetzen = () => { const kand = VES.filter(q => q.st === 'ruhe').sort((a, b) => (b.hy - Math.abs(b.hx - 100) * .2) - (a.hy - Math.abs(a.hx - 100) * .2)).slice(0, 4);
      kand.forEach((q, i) => { q.st = 'wandert'; q.t = -i * .08; q.zx = L.clamp(q.hx, 66, 134); q.zy = yPre(q.zx) - 4.2; }); };
    const synSchritt = dt => {
      if (dauer) { dauerT += dt; if (dauerT > 2.2) { dauerT = 0; sende(); } }
      if (ssig) { ssig.t += dt; if (!ssig.frei && ssig.t > .75) { ssig.frei = true; freisetzen(); } if (ssig.t > 6) ssig = null; }
      for (const q of VES) { q.t += dt;
        if (q.st === 'wandert' && q.t > 0) { const f = Math.min(1, q.t / .45); q.x = lerp(q.hx, q.zx, ease(f)); q.y = lerp(q.hy, q.zy, ease(f)); if (f >= 1) { q.st = gift === 'botox' ? 'blockiert' : 'fusion'; q.t = 0; } }
        else if (q.st === 'fusion') { if (q.t > .3) { q.st = 'leer'; q.t = 0; for (let i = 0; i < 7; i++) teilchen.push({ typ: 'ach', x: q.zx + (Math.random() - .5) * 4, y: yPre(q.zx) + 1, vx: (Math.random() - .5) * 40, vy: 20 + Math.random() * 30, st: 'frei', t: 0 }); } }
        else if (q.st === 'blockiert') { if (q.t > 2.5) { q.st = 'zurueck'; q.t = 0; } }
        else if (q.st === 'zurueck') { const f = Math.min(1, q.t / .6); q.x = lerp(q.zx, q.hx, ease(f)); q.y = lerp(q.zy, q.hy, ease(f)); if (f >= 1) { q.st = 'ruhe'; } }
        else if (q.st === 'leer') { q.x = q.hx; q.y = q.hy; q.al = Math.min(1, Math.max(0, (q.t - 2.5) / 1)); if (q.t > 3.5) { q.st = 'ruhe'; q.al = 1; } } }
      for (const p of teilchen) { p.t += dt;
        if (p.st === 'frei') { p.vx += (Math.random() - .5) * 900 * dt; p.vy += (Math.random() - .5) * 900 * dt; p.vx *= .94; p.vy *= .94; p.x += p.vx * dt; p.y += p.vy * dt;
          const yo = yPre(L.clamp(p.x, 42, 158)) + 1; if (p.y < yo) { p.y = yo; p.vy = Math.abs(p.vy); } if (p.y > Y_POST - 1) { p.y = Y_POST - 1; p.vy = -Math.abs(p.vy); }
          if (p.x < 36) { p.x = 36; p.vx = Math.abs(p.vx); } if (p.x > 164) { p.x = 164; p.vx = -Math.abs(p.vx); }
          if (p.y > Y_POST - 3.2 && p.t > .05) { const r = REZ.find(r => !r.bel && Math.abs(r.x - p.x) < 2.8); if (r) { r.bel = p; r.t = 0; p.st = 'geb'; p.r = r; p.x = r.x; p.y = Y_POST - 2.2; if (p.typ === 'ach') bindungen++; } }
          if (p.st === 'frei' && p.typ === 'ach' && gift !== 'e605') { const e = ENZ.find(e => Math.hypot(e.x - p.x, e.y - p.y) < 3.2); if (e && Math.random() < dt * 25) { p.st = 'weg'; p.t = 0;
            teilchen.push({ typ: 'cholin', x: p.x, y: p.y, vx: 0, vy: -30, st: 'frag', t: 0 }, { typ: 'acetat', x: p.x + 1, y: p.y, vx: (Math.random() - .5) * 30, vy: -8, st: 'frag', t: 0 }); } } }
        else if (p.st === 'geb') { const halte = p.typ === 'ach' ? .55 : p.typ === 'nikotin' ? 1.6 : 9; if (p.t > halte) { p.st = 'frei'; p.t = 0; p.vy = -30; p.r.bel = null; p.r = null; } }
        else if (p.st === 'frag') { p.x += p.vx * dt; p.y += p.vy * dt; } }
      teilchen = teilchen.filter(p => p.st !== 'weg' && !(p.st === 'frag' && (p.t > 1.6 || p.y < yPre(L.clamp(p.x, 42, 158)) - 1)));
      let offen = 0; REZ.forEach(r => { const o = r.bel && (r.bel.typ === 'ach' || r.bel.typ === 'nikotin') ? 1 : 0; r.offen += (o - r.offen) * Math.min(1, dt * 12); offen += o;
        if (o && Math.random() < dt * 9) ionen.push({ x: r.x + (Math.random() - .5), y: Y_POST - 4, t: 0 }); });
      ionen.forEach(i => { i.t += dt; i.y += dt * 14; }); ionen = ionen.filter(i => i.t < 1.1);
      erreg += (offen / REZ.length * 1.6 - erreg) * Math.min(1, dt * 7); erreg = L.clamp(erreg, 0, 1); kontr += ((erreg > .2 ? 1 : 0) - kontr) * Math.min(1, dt * 6);
      vtakt += dt; if (vtakt > .05) { vtakt = 0; verlauf.push(erreg); if (verlauf.length > 180) verlauf.shift(); } };
    giftSetzen('keins');

    const markiert = id => an.has(id) || gew === TT[id];
    const leucht = id => { if (markiert(id)) { c.shadowColor = TT[id].farbe; c.shadowBlur = 16; } };
    const aus = () => { c.shadowBlur = 0; };
    const teileHier = () => ansicht === 'neuron' ? NZ_TEILE : SY_TEILE;
    const liste = h('div', {}); let tl = null;
    const listeNeu = () => { liste.innerHTML = ''; tl = teileListe(teileHier(), an, gesehen, t => { gew = gew === t ? null : t; if (gew) { an.add(t.id); gesehen.add(t.id); } }); liste.append(tl); };
    const geo = () => { const W = C.w, H = C.h, hw = ansicht === 'neuron' ? (vergleich ? 128 : 104) : 122, s = Math.min(W / 204, H / hw); return { W, H, s, ox: (W - 200 * s) / 2, oy: (H - hw * s) / 2 + (ansicht === 'neuron' ? 2 * s : 0) }; };
    // Trefferpunkte (Welt) je Teil für Antippen und Beschriftung
    const ANKER = { dendriten: [DEN[startSpitze].x1, DEN[startSpitze].y1], zellkoerper: [34, 56], zellkern: [29, 49.5], axonhuegel: [41, 50], axon: [160, ay(160)], myelin: [SEGM[1][0] + 8, ay(SEGM[1][0] + 8) - 3.4], schnuerring: [KNOTEN[2], ay(KNOTEN[2])], endknoepfchen: BOUT[0], muskelfaser: [194, 74],
      s_endk: [150, 40], s_ves: null, s_ach: null, s_mito: [64, 30], s_spalt: [152, 66], s_rez: [REZ[0].x, Y_POST - 1], s_enz: [ENZ[6].x, ENZ[6].y], s_post: [172, 72.4] };
    const LAB = { dendriten: [8, 12], zellkoerper: [22, 80], zellkern: [14, 92], axonhuegel: [50, 30], axon: [150, 80], myelin: [70, 22], schnuerring: [110, 74], endknoepfchen: [168, 14], muskelfaser: [196, 92],
      s_endk: [176, 22], s_ves: [20, 18], s_ach: [16, 52], s_mito: [20, 34], s_spalt: [188, 58], s_rez: [22, 84], s_enz: [188, 74], s_post: [118, 104] };
    const anker = id => { if (id === 's_ves') { const q = VES.find(q => q.st === 'ruhe') || VES[0]; return [q.x, q.y]; } if (id === 's_ach') { const p = teilchen.find(p => p.typ === 'ach' && p.st !== 'frag'); if (p) return [p.x, p.y]; const q = VES.find(q => q.st === 'ruhe') || VES[0]; return [q.x + 1, q.y + 1]; } return ANKER[id]; };
    v.zeiger(C.cv, { down: p => { const G = geo(), x = (p.x - G.ox) / G.s, y = (p.y - G.oy) / G.s;
      if (ansicht === 'neuron') { if (SPITZEN.some(i => Math.hypot(DEN[i].x2 - x, DEN[i].y2 - y) < 6) && (!sig || sig.fertig)) { reiz(); v.aktualisiere(); return; } }
      let best = null, bd = 9; teileHier().forEach(t => { const a = anker(t.id); if (!a) return; const d = Math.hypot(a[0] - x, a[1] - y); if (d < bd) { bd = d; best = t; } });
      if (ansicht === 'synapse' && !best && y < 58 && y > 8 && x > 45 && x < 155) best = TT.s_endk;
      gew = best; if (best) { an.add(best.id); gesehen.add(best.id); } if (tl) tl.zeichne(); v.aktualisiere(); } });

    // ---------- Zeichnen: Nervenzelle ----------
    const glowPunkt = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,200,${a})`); g.addColorStop(.35, `rgba(253,224,71,${a * .6})`); g.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const zellStrich = (id, def) => markiert(id) ? TT[id].farbe : def;
    const axonZeichnen = (y0, art, x0 = AX0, x1 = AX1, dick = 2.4, lauf) => { const yy = x => ay(x) - 50 + y0;
      c.lineCap = 'round'; c.strokeStyle = 'rgba(46,16,101,.6)'; c.lineWidth = dick + .6; c.beginPath(); for (let x = x0; x <= x1; x += 2) x === x0 ? c.moveTo(x, yy(x)) : c.lineTo(x, yy(x)); c.stroke();
      c.strokeStyle = lauf ? '#a78bfa' : zellStrich('axon', '#a78bfa'); leucht(lauf ? '' : 'axon'); c.lineWidth = dick; c.stroke(); aus(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = dick * .3; c.stroke();
      if (art !== 'ohne') SEGM.forEach(([a, b], k) => { if (art === 'ms' && (k === 2 || k === 3)) { c.fillStyle = 'rgba(250,204,21,.25)'; c.beginPath(); c.ellipse(a + 4, yy(a + 4) - 3, 2.4, 1, .3, 0, 7); c.fill(); c.ellipse(b - 5, yy(b - 5) + 3, 2, .9, -.3, 0, 7); c.fill(); return; }
        const m = (a + b) / 2, hh = 7.6, g = c.createLinearGradient(0, yy(m) - hh / 2, 0, yy(m) + hh / 2), mk = !lauf && markiert('myelin');
        g.addColorStop(0, mk ? '#fef9c3' : '#fffbeb'); g.addColorStop(.35, mk ? '#facc15' : '#fde9b8'); g.addColorStop(1, mk ? '#a16207' : '#b88a4a');
        if (mk) { c.shadowColor = '#facc15'; c.shadowBlur = 12; } c.fillStyle = g; L.rr(c, a, yy(m) - hh / 2, b - a, hh, hh / 2); c.fill(); aus();
        c.save(); L.rr(c, a, yy(m) - hh / 2, b - a, hh, hh / 2); c.clip(); c.strokeStyle = 'rgba(146,98,40,.35)'; c.lineWidth = .3; for (let x = a - 4; x < b + 4; x += 1.6) { c.beginPath(); c.moveTo(x, yy(m) - hh / 2); c.lineTo(x + 3, yy(m) + hh / 2); c.stroke(); } c.restore();
        c.fillStyle = 'rgba(120,80,160,.55)'; c.beginPath(); c.ellipse(m, yy(m) - hh / 2 + .9, 2.4, 1, 0, 0, 7); c.fill(); });
      if (art !== 'ohne' && !lauf && markiert('schnuerring')) KNOTEN.forEach((x, k) => { if (art === 'ms' && (k === 1 || k === 2 || k === 3)) return; c.strokeStyle = '#ef4444'; c.lineWidth = .6; c.beginPath(); c.arc(x, yy(x), 2.4, 0, 7); c.stroke(); });
      return yy; };
    const signalAufAxon = (Wg, t, y0, art) => { const yy = x => ay(x) - 50 + y0, x = xBei(Wg, t);
      if (art === 'ohne' || Wg.some((w, i) => i && w.art === 'k' && t >= Wg[i - 1].t && t < w.t)) { for (let k = 0; k < 8; k++) glowPunkt(x - k * 1.4, yy(x - k * 1.4), 5 - k * .45, .9 - k * .1); }
      else glowPunkt(x, yy(x), 6, .95);
      Wg.forEach((w, i) => { if (i && w.art === 's' && t >= w.t) { const a = Math.exp(-(t - w.t) * 5); if (a > .05) glowPunkt(w.x, yy(w.x), 5, a * .8); } if (i && w.art === 's' && t < w.t && t > w.t - TJ * .5) { const A = Wg[i - 1], f = 1 - (w.t - t) / (TJ * .5); c.strokeStyle = 'rgba(253,224,71,.5)'; c.lineWidth = .5; c.setLineDash([1, 1]); c.beginPath(); c.moveTo(A.x, yy(A.x)); c.lineTo(lerp(A.x, w.x, f), yy(lerp(A.x, w.x, f))); c.stroke(); c.setLineDash([]); } });
      return x; };
    const zeichneNeuron = G => {
      const t = sig ? sig.t : -1, tA = T_DEN + T_SOMA, tE = sig ? tA + sig.tAx : 0, muskelErreg = sig && t > tE + T_END && t < tE + T_END + .8;
      // Muskelfaser
      { /* Ausschnitt einer Skelettmuskelfaser: Zylinder mit Querstreifung quer zur Faserachse, Zellkerne am Rand, oben die Schnittfläche */
        const zieh = muskelErreg ? 1 : 0, mk = markiert('muskelfaser'), x0 = 186.4, x1 = 199.6, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = 1.7, y0 = 12 + zieh * 2.5, y1 = 88 - zieh * 2.5;
        const huelle = () => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.ellipse(cx, y1, rx, ry, 0, Math.PI, 0, true); c.lineTo(x1, y0); c.closePath(); };
        const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, mk || zieh ? '#f9b4ae' : '#e2958c'); g.addColorStop(.28, mk || zieh ? '#ef4444' : '#c4544b'); g.addColorStop(.72, mk || zieh ? '#b91c1c' : '#953029'); g.addColorStop(1, '#4f1010');
        c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(cx + 1.2, y1 + 1.4, rx * 1.05, ry * 1.4, 0, 0, 7); c.fill(); /* weicher Schlagschatten */
        leucht('muskelfaser'); if (zieh) { c.shadowColor = '#f87171'; c.shadowBlur = 20; } huelle(); c.fillStyle = g; c.fill(); aus();
        c.save(); huelle(); c.clip(); const ab = 2.3 - zieh * .45;
        for (let y = y0 + 1; y < y1 + 2; y += ab) { c.fillStyle = 'rgba(70,8,8,.26)'; c.beginPath(); c.ellipse(cx, y, rx + .3, .55, 0, 0, Math.PI); c.ellipse(cx, y + ab * .48, rx + .3, .55, 0, Math.PI, 0, true); c.fill(); /* dunkle A-Bande, dem Zylinder folgend gekrümmt */
          c.strokeStyle = 'rgba(60,5,5,.35)'; c.lineWidth = .12; c.beginPath(); c.ellipse(cx, y + ab * .74, rx + .3, .55, 0, 0, Math.PI); c.stroke(); } /* Z-Linie in der hellen I-Bande */
        c.strokeStyle = 'rgba(255,220,215,.13)'; c.lineWidth = .18; for (let x = x0 + 1.4; x < x1; x += 1.3) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1 + 2); c.stroke(); } /* Längsstreifen der Myofibrillen */
        [[x0 + 1.15, 27, .5], [x0 + 1.15, 71, .5], [x1 - .9, 50, .3]].forEach(([x, y, a]) => { const gk = c.createRadialGradient(x - .2, y - 1, .1, x, y, 2.4); gk.addColorStop(0, `rgba(221,200,240,${a + .1})`); gk.addColorStop(1, `rgba(100,40,120,${a * .8})`); c.fillStyle = gk; c.beginPath(); c.ellipse(x, y, .75, 2.6, 0, 0, 7); c.fill(); }); /* randständige, längliche Zellkerne */
        const gl = c.createLinearGradient(x0, 0, x0 + 5, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.5, 'rgba(255,240,235,.28)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(x0 + 1.6, y0, 3.4, y1 - y0); /* Glanzstreifen, Licht von links oben */
        c.restore(); c.strokeStyle = 'rgba(60,8,8,.75)'; c.lineWidth = .3; huelle(); c.stroke();
        const gs = c.createRadialGradient(cx - 2, y0 - .4, .3, cx, y0, rx); gs.addColorStop(0, mk || zieh ? '#fecaca' : '#f2b8ae'); gs.addColorStop(1, mk || zieh ? '#dc2626' : '#b5473f'); c.fillStyle = gs; c.beginPath(); c.ellipse(cx, y0, rx, ry, 0, 0, 7); c.fill(); /* Schnittfläche mit Myofibrillen-Punkten */
        c.fillStyle = 'rgba(110,20,20,.35)'; for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 26) * .86; c.beginPath(); c.arc(cx + Math.cos(a) * r * rx, y0 + Math.sin(a) * r * ry, .22, 0, 7); c.fill(); }
        c.strokeStyle = 'rgba(60,8,8,.7)'; c.lineWidth = .25; c.beginPath(); c.ellipse(cx, y0, rx, ry, 0, 0, 7); c.stroke();
        c.save(); huelle(); c.clip(); c.fillStyle = 'rgba(80,10,40,.25)'; c.beginPath(); c.ellipse(x0 + .3, 50, 1.8, 18, 0, 0, 7); c.fill(); c.restore(); } /* motorische Endplatte unter den Endknöpfchen */
      // Dendriten
      const fD = zellStrich('dendriten', null);
      DEN.forEach(d => { c.strokeStyle = 'rgba(15,10,45,.28)'; c.lineWidth = d.w + .5; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x1 + .6, d.y1 + .8); c.quadraticCurveTo(d.cx + .6, d.cy + .8, d.x2 + .6, d.y2 + .8); c.stroke(); }); /* weicher Schatten nach rechts unten */
      DEN.forEach(d => { c.strokeStyle = 'rgba(46,16,101,.75)'; c.lineWidth = d.w + .45; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x1, d.y1); c.quadraticCurveTo(d.cx, d.cy, d.x2, d.y2); c.stroke(); }); /* Umriss */
      leucht('dendriten');
      DEN.forEach(d => { const g = c.createLinearGradient(d.x1, d.y1, d.x2, d.y2); g.addColorStop(0, fD || '#8b5cf6'); g.addColorStop(1, fD || '#c4b5fd'); c.strokeStyle = g; c.lineWidth = d.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x1, d.y1); c.quadraticCurveTo(d.cx, d.cy, d.x2, d.y2); c.stroke(); });
      aus(); DEN.forEach(d => { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = d.w * .25; c.beginPath(); c.moveTo(d.x1, d.y1 - d.w * .2); c.quadraticCurveTo(d.cx, d.cy - d.w * .2, d.x2, d.y2 - d.w * .2); c.stroke(); });
      // Axon
      axonZeichnen(50, myel);
      // Endverzweigung und Endknöpfchen
      const zweig = (by, bx) => { c.beginPath(); c.moveTo(AX1, ay(AX1)); c.quadraticCurveTo(AX1 + 8, by, bx - 2, by); };
      c.lineCap = 'round'; BOUT.forEach(([bx, by]) => { zweig(by, bx); c.strokeStyle = 'rgba(46,16,101,.75)'; c.lineWidth = 1.9; c.stroke(); });
      BOUT.forEach(([bx, by]) => { zweig(by, bx); c.strokeStyle = '#a78bfa'; c.lineWidth = 1.4; c.stroke(); c.save(); c.translate(0, -.3); zweig(by, bx); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .4; c.stroke(); c.restore(); });
      BOUT.forEach(([bx, by]) => { leucht('endknoepfchen'); const mk = markiert('endknoepfchen'); kugel(c, bx, by, 2.9, mk ? '#fed7aa' : '#ddd6fe', mk ? '#ea580c' : '#6d28d9'); aus(); });
      // Axonhügel und Zellkörper
      leucht('axonhuegel'); { const ga = c.createLinearGradient(0, 46, 0, 54); ga.addColorStop(0, markiert('axonhuegel') ? '#99f6e4' : '#c4b5fd'); ga.addColorStop(.45, zellStrich('axonhuegel', '#8b5cf6')); ga.addColorStop(1, markiert('axonhuegel') ? '#0f766e' : '#5b21b6'); c.fillStyle = ga; } c.beginPath(); c.moveTo(37, 46.2); c.quadraticCurveTo(41, 48.6, AX0 + .5, 48.8); c.lineTo(AX0 + .5, 51.2); c.quadraticCurveTo(41, 51.4, 37, 53.8); c.closePath(); c.fill(); aus();
      leucht('zellkoerper'); glatt(c, SOMA); const gs = c.createRadialGradient(27, 46, 1, 30, 50, 13), mk = markiert('zellkoerper'); gs.addColorStop(0, mk ? '#fde68a' : '#ede9fe'); gs.addColorStop(.6, mk ? '#f59e0b' : '#a78bfa'); gs.addColorStop(1, mk ? '#b45309' : '#5b21b6'); c.fillStyle = gs; c.fill(); aus();
      c.strokeStyle = 'rgba(46,16,101,.5)'; c.lineWidth = .35; c.stroke();
      c.fillStyle = 'rgba(76,29,149,.35)'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 5.6 + (i % 3) * .9; c.beginPath(); c.ellipse(30 + Math.cos(a) * r, 50 + Math.sin(a) * r, .7, .35, a, 0, 7); c.fill(); }
      leucht('zellkern'); const mz = markiert('zellkern'); kugel(c, 29, 49.5, 4.3, mz ? '#fbcfe8' : '#f5d0fe', mz ? '#be185d' : '#86198f'); aus(); kugel(c, 30, 48.6, 1.2, '#701a75', '#3b0764');
      // Signal
      if (sig) { if (t < T_DEN) { const [x, y] = entlang(sig.P, t / T_DEN); glowPunkt(x, y, 6, .95); }
        else if (t < tA) glowPunkt(30, 50, 14 * (1 - (tA - t) / T_SOMA * .3), .7);
        else if (t < tE) signalAufAxon(sig.weg, t - tA, 50, sig.art);
        else if (t < tE + T_END) { const f = (t - tE) / T_END; BOUT.forEach(([bx, by]) => glowPunkt(lerp(AX1, bx, f), lerp(ay(AX1), by, f), 4.5, .9)); }
        else if (t < tE + T_END + .8) BOUT.forEach(([bx, by]) => glowPunkt(bx, by, 5, .8 * (1 - (t - tE - T_END) / .8))); }
      // Wettrennen
      if (vergleich) { const yA = 104, yB = 118; [[yA, 'mit', 'mit Myelinscheide'], [yB, 'ohne', 'ohne Myelinscheide']].forEach(([y0, art, txt]) => {
        axonZeichnen(y0, art, AX0, AX1, 2, true); c.fillStyle = M.farbe('text'); c.font = fnt(3.6, 700); c.textAlign = 'right'; c.fillText(txt, AX0 - 3, y0 + 1.3);
        c.fillStyle = M.farbe('text'); L.rr(c, AX1 + 2, y0 - 4, 1.2, 8, .4); c.fill();
        if (rennen) { const Wg = art === 'mit' ? rennen.mit : rennen.ohne, T = art === 'mit' ? rennen.tm : rennen.to, q = Math.min(1, rennen.t / T); if (rennen.t < T) signalAufAxon(Wg, rennen.t, y0, art);
          c.fillStyle = q >= 1 ? M.farbe('gut') : M.hd('#a16207', '#fde68a'); c.font = fnt(3.4, 700); c.textAlign = 'left'; c.fillText((q >= 1 ? '🏁 ' : '') + L.zk(Math.round(q * (art === 'mit' ? 10 : 1000)), 0) + ' ms', AX1 + 5, y0 + 1.3); } });
        c.fillStyle = M.farbe('muted'); c.font = fnt(3, 400); c.textAlign = 'center'; c.fillText('Zeiten für 1 m Nervenfaser in Wirklichkeit: ca. 100 m/s mit, ca. 1 m/s ohne Myelinscheide (im Bild nur 10-fach statt 100-fach langsamer)', 100, 127); } };

    // ---------- Zeichnen: Synapse ----------
    const zeichneSynapse = () => {
      // Muskelfaser (unten)
      const gm = c.createLinearGradient(0, Y_POST, 0, 122); const mp = markiert('s_post'); gm.addColorStop(0, mp ? '#fca5a5' : '#eea29b'); gm.addColorStop(.35, mp ? '#e35d5d' : '#c8645c'); gm.addColorStop(1, '#6b1414'); c.fillStyle = gm; c.fillRect(-300, Y_POST, 800, 300);
      { /* Querstreifung der Muskelfaser (Faser liegt waagerecht): dunkle A-Banden, helle I-Banden mit Z-Linie; beim Zusammenziehen rücken sie zusammen */
        const ab = 6 - kontr * 1.6, sx = x => 100 + (x - 100) * (1 - kontr * .04);
        for (let x = -300 + (400 % ab); x < 500; x += ab) { const xa = sx(x), xb = sx(x + ab * .55), ga = c.createLinearGradient(xa, 0, xb, 0); ga.addColorStop(0, 'rgba(90,15,15,0)'); ga.addColorStop(.2, `rgba(90,15,15,${.2 + kontr * .12})`); ga.addColorStop(.8, `rgba(90,15,15,${.2 + kontr * .12})`); ga.addColorStop(1, 'rgba(90,15,15,0)'); c.fillStyle = ga; c.fillRect(xa, 81, xb - xa, 300);
          c.strokeStyle = 'rgba(70,10,10,.45)'; c.lineWidth = .3; const xz = sx(x + ab * .78); c.beginPath(); c.moveTo(xz, 81); c.lineTo(xz, 300); c.stroke(); }
        const gk = c.createRadialGradient(58, 105, .5, 60, 106, 9); gk.addColorStop(0, 'rgba(233,213,255,.45)'); gk.addColorStop(1, 'rgba(112,50,140,.4)'); c.fillStyle = gk; c.beginPath(); c.ellipse(60, 106, 12, 3.4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,20,90,.45)'; c.lineWidth = .3; c.stroke(); c.fillStyle = 'rgba(80,20,90,.25)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(52 + i * 2, 106 + Math.sin(i * 2.1) * 1.4, .35, 0, 7); c.fill(); } /* Zellkern der Muskelfaser, länglich */
        const gt = c.createLinearGradient(0, Y_POST, 0, 86); gt.addColorStop(0, 'rgba(120,20,20,.25)'); gt.addColorStop(1, 'rgba(120,20,20,0)'); c.fillStyle = gt; c.fillRect(-300, Y_POST, 800, 14); } /* Plasma unter der Endplatte, ohne Myofibrillen */
      if (erreg > .05) { c.fillStyle = `rgba(253,224,71,${erreg * .35})`; c.fillRect(-300, Y_POST, 800, 300); }
      { /* Membran der Muskelfaser mit Einfaltungen (subsynaptische Falten) zwischen den Rezeptoren */
        const FAL = []; for (let k = 0; k < 9; k++) FAL.push(48.5 + k * 13); const fb = 1.25, ft = 7.5;
        const pfad = () => { c.beginPath(); c.moveTo(-300, Y_POST); FAL.forEach(xf => { c.lineTo(xf - fb - .8, Y_POST); c.quadraticCurveTo(xf - fb, Y_POST, xf - fb, Y_POST + 1.2); c.lineTo(xf - fb, Y_POST + ft - fb); c.arc(xf, Y_POST + ft - fb, fb, Math.PI, 0, true); c.lineTo(xf + fb, Y_POST + 1.2); c.quadraticCurveTo(xf + fb, Y_POST, xf + fb + .8, Y_POST); }); c.lineTo(500, Y_POST); };
        FAL.forEach(xf => { const gf = c.createLinearGradient(xf - fb, 0, xf + fb, 0); gf.addColorStop(0, '#0d1b30'); gf.addColorStop(1, '#24385a'); c.fillStyle = gf; c.beginPath(); c.moveTo(xf - fb - .8, Y_POST - .1); c.quadraticCurveTo(xf - fb, Y_POST, xf - fb, Y_POST + 1.2); c.lineTo(xf - fb, Y_POST + ft - fb); c.arc(xf, Y_POST + ft - fb, fb, Math.PI, 0, true); c.lineTo(xf + fb, Y_POST + 1.2); c.quadraticCurveTo(xf + fb, Y_POST, xf + fb + .8, Y_POST - .1); c.closePath(); c.fill(); }); /* Falten gehören zum Spalt */
        leucht('s_post'); pfad(); c.strokeStyle = mp ? '#ef4444' : '#f8c4bd'; c.lineWidth = 1.3; c.stroke(); aus(); pfad(); c.strokeStyle = mp ? 'rgba(127,29,29,.8)' : 'rgba(127,29,29,.55)'; c.lineWidth = .3; c.stroke(); } /* Doppelstrich: Lipid-Doppelschicht angedeutet */
      // Spalt
      const ms = markiert('s_spalt'); c.fillStyle = ms ? 'rgba(56,189,248,.3)' : 'rgba(186,230,253,.07)'; c.beginPath(); c.moveTo(42, Y_POST); for (let x = 42; x <= 158; x += 4) c.lineTo(x, yPre(x)); c.lineTo(158, Y_POST); c.closePath(); c.fill();
      // Endknöpfchen
      const form = k => { k.beginPath(); k.moveTo(86, -300); k.lineTo(86, 12); k.bezierCurveTo(70, 16, 42, 22, 42, 40); k.lineTo(42, 58); for (let x = 42; x <= 158; x += 2) k.lineTo(x, yPre(x)); k.lineTo(158, 40); k.bezierCurveTo(158, 22, 130, 16, 114, 12); k.lineTo(114, -300); k.closePath(); };
      form(c); const ge = c.createLinearGradient(40, 0, 160, 0), me = markiert('s_endk'); ge.addColorStop(0, me ? '#c4b5fd' : '#a995e6'); ge.addColorStop(.45, me ? '#ede9fe' : '#d8cdf7'); ge.addColorStop(1, me ? '#7c3aed' : '#7f68c9');
      leucht('s_endk'); c.fillStyle = ge; c.fill(); aus(); c.strokeStyle = '#4c1d95'; c.lineWidth = 1.2; c.stroke();
      c.save(); form(c); c.clip(); const gl = c.createRadialGradient(80, 22, 2, 90, 30, 70); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(30, -2, 140, 70);
      // ankommendes Signal
      if (ssig && ssig.t < 1.1) { const yS = Math.min(1, ssig.t / .55) * 48; glowPunkt(100, yS, 18, .8 * (ssig.t < .9 ? 1 : (1.1 - ssig.t) / .2)); }
      // Mitochondrien
      [[64, 30, .4], [136, 28, -.5]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); leucht('s_mito'); const gmi = c.createLinearGradient(0, -4, 0, 4); gmi.addColorStop(0, markiert('s_mito') ? '#fed7aa' : '#fdba74'); gmi.addColorStop(1, '#c2410c'); c.fillStyle = gmi; c.beginPath(); c.ellipse(0, 0, 9, 4.2, 0, 0, 7); c.fill(); aus();
        /* Doppelmembran: äußere Hülle, innere Membran mit Einstülpungen (Cristae) von beiden Seiten */
        c.save(); c.beginPath(); c.ellipse(0, 0, 8.2, 3.5, 0, 0, 7); c.clip(); const gm2 = c.createLinearGradient(0, -3.5, 0, 3.5); gm2.addColorStop(0, '#fb923c'); gm2.addColorStop(1, '#9a3412'); c.fillStyle = gm2; c.fillRect(-9, -4, 18, 8);
        c.lineCap = 'round'; [-6.4, -4.2, -2, .2, 2.4, 4.6, 6.6].forEach((x, i) => { const s = i % 2 ? 1 : -1, l = 2.3 + (i % 3) * .5; c.strokeStyle = 'rgba(124,45,18,.8)'; c.lineWidth = 1.05; c.beginPath(); c.moveTo(x, s * 4); c.lineTo(x + .3, s * (4 - l - .4)); c.stroke(); c.strokeStyle = '#fed7aa'; c.lineWidth = .55; c.beginPath(); c.moveTo(x, s * 4); c.lineTo(x + .3, s * (4 - l)); c.stroke(); });
        c.restore(); c.strokeStyle = 'rgba(255,237,213,.85)'; c.lineWidth = .35; c.beginPath(); c.ellipse(0, 0, 8.25, 3.55, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(124,45,18,.85)'; c.lineWidth = .4; c.beginPath(); c.ellipse(0, 0, 9, 4.2, 0, 0, 7); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-2.5, -2.6, 4, .7, -.05, 0, 7); c.fill(); c.restore(); });
      c.restore();
      // Calcium-Kanäle und Calcium-Ionen
      [58, 142].forEach(x => { c.fillStyle = '#0ea5e9'; L.rr(c, x - 1.6, yPre(x) - 2, 3.2, 4, 1); c.fill(); });
      if (ssig && ssig.t > .5 && ssig.t < 1.4) { const f = (ssig.t - .5) / .9; [58, 142].forEach(x => { for (let i = 0; i < 4; i++) { const yy = yPre(x) + 4 - f * 14 - i * 2.5; c.fillStyle = `rgba(56,189,248,${1 - f})`; c.font = fnt(2.6, 700); c.textAlign = 'center'; c.fillText('Ca²⁺', x + (i % 2 ? 3 : -3) * f * 2, yy); } }); }
      // Botulinumgift an der Membran
      if (gift === 'botox') for (let x = 70; x <= 130; x += 10) { c.fillStyle = '#ef4444'; c.beginPath(); c.arc(x, yPre(x) - 1.6, 1.1, 0, 7); c.fill(); }
      // Vesikel
      for (const q of VES) { if (q.al <= .02) continue; c.globalAlpha = q.al; const mv = markiert('s_ves');
        if (q.st === 'fusion') { const f = q.t / .3, yy = yPre(q.x); c.strokeStyle = '#fde68a'; c.lineWidth = .9; c.beginPath(); c.arc(q.x, yy - 4.2 * (1 - f) + 1, 4.2 * (1 - f * .5), Math.PI * (.15 + f * .3), Math.PI * (.85 - f * .3), true); c.stroke(); }
        else if (q.st !== 'leer' || q.al < 1) { leucht('s_ves'); kugel(c, q.x, q.y, 4.2, mv ? '#fef9c3' : '#fff7ed', mv ? '#eab308' : '#e9c58f'); aus(); c.strokeStyle = 'rgba(146,98,40,.7)'; c.lineWidth = .4; c.beginPath(); c.arc(q.x, q.y, 4.2, 0, 7); c.stroke();
          if (q.st !== 'leer') for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + q.hx; kugel(c, q.x + Math.cos(a) * 2, q.y + Math.sin(a) * 2, .75, '#6ee7b7', '#047857'); }
          if (q.st === 'blockiert') { c.strokeStyle = '#ef4444'; c.lineWidth = .9; c.beginPath(); c.moveTo(q.x - 2.5, q.y - 2.5); c.lineTo(q.x + 2.5, q.y + 2.5); c.moveTo(q.x + 2.5, q.y - 2.5); c.lineTo(q.x - 2.5, q.y + 2.5); c.stroke(); } }
        c.globalAlpha = 1; }
      // Enzyme
      ENZ.forEach(e => { const aktiv = gift !== 'e605', me = markiert('s_enz'); leucht('s_enz'); kugel(c, e.x, e.y, 1.6, aktiv ? (me ? '#fbcfe8' : '#f9a8d4') : '#cbd5e1', aktiv ? '#be185d' : '#475569'); aus();
        c.strokeStyle = aktiv ? '#9d174d' : '#334155'; c.lineWidth = .4; c.beginPath(); c.moveTo(e.x, e.y + 1.6); c.lineTo(e.x, Y_POST); c.stroke();
        if (!aktiv) { c.fillStyle = '#334155'; c.beginPath(); c.arc(e.x + 1.4, e.y - 1, .8, 0, 7); c.fill(); } });
      // Rezeptoren (Kanäle)
      REZ.forEach(r => { const o = r.offen, mr = markiert('s_rez'), gr = c.createLinearGradient(r.x - 3, 0, r.x + 3, 0); gr.addColorStop(0, mr ? '#bfdbfe' : '#93c5fd'); gr.addColorStop(1, mr ? '#1d4ed8' : '#1e40af');
        leucht('s_rez'); c.fillStyle = gr; [-1, 1].forEach(sg => { L.rr(c, r.x + sg * (1 + o * .7) - (sg < 0 ? 2.2 : 0), Y_POST - 3.4, 2.2, 7, 1); c.fill(); }); aus();
        if (o > .5) { c.fillStyle = 'rgba(253,224,71,.5)'; c.fillRect(r.x - .8, Y_POST - 2, 1.6, 6); } });
      // Ionen
      ionen.forEach(i => { c.fillStyle = `rgba(254,240,138,${1 - i.t})`; c.font = fnt(2.4, 700); c.textAlign = 'center'; c.fillText('Na⁺', i.x, i.y); });
      // Teilchen
      for (const p of teilchen) { if (p.typ === 'ach') kugel(c, p.x, p.y, .95, '#6ee7b7', '#047857');
        else if (p.typ === 'cholin') { c.fillStyle = 'rgba(52,211,153,.7)'; c.beginPath(); c.arc(p.x, p.y, .6, 0, 7); c.fill(); }
        else if (p.typ === 'acetat') { c.fillStyle = 'rgba(167,243,208,.6)'; c.beginPath(); c.arc(p.x, p.y, .5, 0, 7); c.fill(); }
        else { const f = GIFTE[p.typ].farbe; c.fillStyle = f; c.beginPath(); c.moveTo(p.x, p.y - 1.4); c.lineTo(p.x + 1.3, p.y + .9); c.lineTo(p.x - 1.3, p.y + .9); c.closePath(); c.fill(); } } };

    v.loop(dt => { zeit += dt; const dts = dt * tempo;
      if (sig) { sig.t += dts; const ende = T_DEN + T_SOMA + sig.tAx + T_END + .8; if (!sig.fertig && sig.t > ende) { sig.fertig = true; laeufe.push({ art: sig.art }); v.aktualisiere(); } if (sig.t > ende + .5) sig = null; }
      if (rennen) { rennen.t += dts; if (rennen.t > rennen.to && !rennen.fertig) { rennen.fertig = true; rennenFertig++; v.aktualisiere(); } }
      synSchritt(ansicht === 'synapse' ? dts : dts);
      const G = geo(), { W, H, s } = G, fs = L.clamp(Math.min(W, H) / 50, 15, 18); c.clearRect(0, 0, W, H);
      hgBlau(c, W, H); /* beide Ansichten: gemeinsame Schemafläche */
      c.save(); c.translate(G.ox, G.oy); c.scale(s, s); if (ansicht === 'neuron') zeichneNeuron(G); else zeichneSynapse(); c.restore();
      const PS = (x, y) => [G.ox + x * s, G.oy + y * s];
      for (const t of teileHier()) if (an.has(t.id) || gew === t) { const a = anker(t.id); if (!a) continue; const [ax, ay2] = PS(...a), [lx, ly] = PS(...LAB[t.id]); beschrifte(c, ax, ay2, lx, L.clamp(ly, 14, H - 14), t.name, t.farbe, fs * .9, W); }
      // Kopfzeile
      c.textAlign = 'left';
      if (ansicht === 'neuron') { const txt = myel === 'mit' ? 'mit Myelinscheide: Signal springt von Schnürring zu Schnürring (ca. 100 m/s)' : myel === 'ohne' ? 'ohne Myelinscheide: Signal läuft kontinuierlich und langsam (ca. 1 m/s)' : 'Myelinscheide teilweise zerstört (z. B. bei Multipler Sklerose): Signal wird dort langsam';
        schild(c, 12, fs * 1.4, txt, myel === 'mit' ? '#facc15' : myel === 'ohne' ? '#94a3b8' : '#f97316', fs * .9);
        if (!sig && !rennen) { M.text(c, '⚡ Tippe auf eine Dendritenspitze oder auf „⚡ Reiz setzen“.', 12, H - 12, { stufe: 'hinweis', halo: true, k: kVon(fs) }); } }
      else { const g = GIFTE[gift]; let st = 'Sende ein Signal (Knopf „⚡ Signal senden“).';
        if (ssig) { const t = ssig.t; st = t < .5 ? '1  Ein elektrisches Signal erreicht das Endknöpfchen.' : t < .8 ? '2  Calcium-Ionen strömen ins Endknöpfchen.' : t < 1.4 ? (gift === 'botox' ? '3  Die Vesikel können nicht verschmelzen – kein Acetylcholin im Spalt!' : '3  Vesikel verschmelzen mit der Membran: Acetylcholin gelangt in den Spalt.') : t < 2.4 ? (gift === 'curare' ? '4  Curare blockiert die Rezeptoren – Acetylcholin kann nicht binden.' : '4  Acetylcholin bindet an Rezeptoren: Natrium-Ionen strömen ein, die Muskelfaser wird erregt.') : (gift === 'e605' ? '5  Das Enzym ist gehemmt: Acetylcholin bleibt im Spalt und erregt immer weiter.' : '5  Das Enzym spaltet Acetylcholin – das Signal endet. Bruchstücke werden zurückgeholt.'); }
        schild(c, 12, fs * 1.4, st, '#38bdf8', fs * .92);
        if (gift !== 'keins') tafel(c, 12, fs * 3, Math.min(W * .36, 380), '☠ ' + g.name, g.info, g.farbe, fs * .85);
        // Erregungsverlauf
        const gw = Math.min(280, W * .3), gh = Math.max(60, H * .12), gx = W - gw - 12, gy = H - gh - 12;
        M.karte(c, gx, gy - fs * 1.6, gw, gh + fs * 1.6, { streifen: false }); c.fillStyle = M.farbe('text'); c.font = fnt(fs * .8, 700); c.fillText('Erregung der Muskelfaser (letzte 9 s)', gx + 8, gy - fs * .4);
        c.strokeStyle = 'rgba(148,163,184,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(gx + 8, gy + gh - 8); c.lineTo(gx + gw - 8, gy + gh - 8); c.stroke();
        c.strokeStyle = M.hd('#ca8a04', '#fde047'); c.lineWidth = 2; c.beginPath(); verlauf.forEach((e, i) => { const x = gx + 8 + i / 180 * (gw - 16), y = gy + gh - 8 - e * (gh - 18); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
        c.fillStyle = kontr > .5 ? M.hd('#b91c1c', '#fca5a5') : M.farbe('muted'); c.font = fnt(fs * .85, 700); c.textAlign = 'right'; c.fillText(kontr > .5 ? 'Muskel zieht sich zusammen' : 'Muskel entspannt', gx + gw - 8, gy + 12); c.textAlign = 'left'; }
      if (gew) tafel(c, 12, H - (ansicht === 'synapse' ? Math.max(60, H * .12) + 12 : 0) - 120, Math.min(W * .4, 420), gew.name, gew.info, gew.farbe, fs * .9);
    });
    const tempoS = v.slider({ label: 'Zeitlupe / Tempo der Animation', min: .25, max: 3, step: .25, wert: tempo, format: x => L.zk(x, 2) + '×', onInput: x => { tempo = x; } });
    const wMyel = v.wahl([['mit', 'mit Myelinscheide'], ['ohne', 'ohne Myelinscheide'], ['ms', 'Myelin beschädigt']], myel, w => { myel = w; sig = null; });
    const bereichN = h('div', {}, v.titel('Nervenzelle'), wMyel,
      h('div', { class: 'reihe' }, v.knopf('⚡ Reiz setzen', () => reiz(), 'prim'), v.knopf('🏁 Wettrennen', () => { vergleich = true; rennStart(); })),
      v.knopf('Wettrennen ausblenden', () => { vergleich = false; rennen = null; }));
    const wGift = v.wahl(Object.entries(GIFTE).map(([k, g]) => [k, g.name]), gift, w => giftSetzen(w));
    const bereichS = h('div', {}, v.titel('Synapse'), h('div', { class: 'reihe' }, v.knopf('⚡ Signal senden', () => sende(), 'prim'), v.knopf('🔁 Dauerfeuer an/aus', () => { dauer = !dauer; dauerT = 2; })),
      v.titel('Gift / Droge (Modell, qualitativ)'), wGift);
    const wAnsicht = v.wahl([['neuron', '🧬 Nervenzelle'], ['synapse', '🔍 Synapse (Zoom)']], ansicht, w => { ansicht = w; gew = null; listeNeu(); zeigeBereich(); });    const zeigeBereich = () => { bereichN.style.display = ansicht === 'neuron' ? '' : 'none'; bereichS.style.display = ansicht === 'synapse' ? '' : 'none'; };
    v.regler.append(v.titel('Ansicht'), wAnsicht,
      bereichN, bereichS, tempoS, v.titel('Beschriftung (Kästchen = markieren, Name = Info)'),
      h('div', { class: 'reihe' }, v.knopf('Alle beschriften', () => { teileHier().forEach(t => { an.add(t.id); gesehen.add(t.id); }); if (tl) tl.zeichne(); }), v.knopf('Alle aus', () => { teileHier().forEach(t => an.delete(t.id)); gew = null; if (tl) tl.zeichne(); })), liste);
    listeNeu(); zeigeBereich();
    v.schritte([
      { text: 'Lerne den <b>Aufbau der Nervenzelle</b>: Tippe die Teile an oder setze Häkchen. Finde Dendriten, Zellkörper, Zellkern, Axon, Myelinscheide, Ranvier-Schnürring und Endknöpfchen.', ziel: 'Mindestens 7 Teile der Nervenzelle ansehen.', pruef: () => NZ_TEILE.filter(t => gesehen.has(t.id)).length >= 7 },
      { text: 'Setze einen <b>Reiz</b> (Dendritenspitze antippen). Verfolge das Signal: Dendrit → Zellkörper → Axon → Endknöpfchen → Muskelfaser.', ziel: 'Ein Signal komplett durchlaufen lassen.', pruef: () => laeufe.length >= 1 },
      { text: 'Schalte die <b>Myelinscheide aus</b> und setze wieder einen Reiz. Starte dann das <b>🏁 Wettrennen</b>. Was bewirkt die Myelinscheide?', ziel: 'Lauf ohne Myelinscheide und ein Wettrennen bis zum Ziel.', pruef: () => laeufe.some(l => l.art === 'ohne') && rennenFertig >= 1, tipp: 'Achte darauf, wo das Signal mit Myelinscheide „aufleuchtet“: nur an den Schnürringen.' },
      { text: 'Wechsle zur <b>Synapse</b> und sende ein Signal. Beschreibe die Übertragung in Schritten: elektrisch → chemisch → elektrisch.', ziel: 'Acetylcholin bindet an Rezeptoren.', pruef: () => ansicht === 'synapse' && bindungen > 0 },
      { text: 'Wähle nacheinander <b>zwei Gifte</b> und sende jeweils ein Signal. Wie verändert sich die Erregung der Muskelfaser?', ziel: 'Mindestens zwei verschiedene Gifte testen.', pruef: () => [...giftGetestet].filter(g => g !== 'keins').length >= 2 },
      { text: 'Öffne die <b>📊 Auswertung</b>: Bauteile, Leitungsgeschwindigkeit und Wirkung der Gifte.' }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['Bauteil', 'Aufgabe'], NZ_TEILE.slice(0, 8).map(t => [t.name, t.info])),
      v.tabelle(['Nervenfaser', 'Geschwindigkeit (ca.)', 'Zeit für 1 m'], [['mit Myelinscheide (saltatorisch)', '50–120 m/s', 'ca. 0,01 s'], ['ohne Myelinscheide (kontinuierlich)', '0,5–2 m/s', 'ca. 1 s']]),
      v.merke('Saltatorische Erregungsleitung:', 'Die Myelinscheide isoliert das Axon. Das Signal wird nur an den Ranvier-Schnürringen neu gebildet und „springt“ von Schnürring zu Schnürring – das ist viel schneller und spart Energie.'),
      v.merke('Synapse:', 'Elektrisches Signal kommt im Endknöpfchen an → Vesikel schütten den Transmitter Acetylcholin in den Spalt → Acetylcholin bindet an Rezeptoren der Folgezelle → dort entsteht ein neues elektrisches Signal → ein Enzym spaltet den Transmitter, das Signal endet.'),
      v.tabelle(['Stoff', 'Angriffsort', 'Wirkung'], [['Curare', 'Rezeptoren (blockiert)', 'Lähmung'], ['Botulinumgift', 'Vesikel (keine Ausschüttung)', 'Lähmung'], ['Insektengift E 605', 'Enzym (gehemmt)', 'Dauererregung, Krämpfe'], ['Nikotin', 'Rezeptoren (öffnet sie, wird nicht gespalten)', 'verlängerte Erregung']]),
      v.merke('Hinweis:', 'Die Simulation ist ein vereinfachtes Modell. Die Gifte zeigen qualitativ, an welcher Stelle der Synapse sie wirken.')]);
    v.intern = { reiz, rennStart, sende, giftSetzen: g => { giftSetzen(g); wGift.setze(g); }, setze: o => { if (o.ansicht) { ansicht = o.ansicht; wAnsicht.setze(o.ansicht); listeNeu(); zeigeBereich(); } if (o.myel) { myel = o.myel; wMyel.setze(o.myel); } if (o.tempo) tempo = o.tempo; if (o.vergleich != null) vergleich = o.vergleich; if (o.dauer != null) dauer = o.dauer; if (o.alle) teileHier().forEach(t => { an.add(t.id); gesehen.add(t.id); }); if (o.wahl) gew = TT[o.wahl] || null; if (tl) tl.zeichne(); },
      zustand: () => ({ laeufe: laeufe.length, rennenFertig, bindungen, erreg, kontr, gift, teilchen: teilchen.length }) };
  }
});

/* =====================================================================
   3) Chromosomen, Mitose und Meiose
   ===================================================================== */
const CHR = [{ paar: 0, h: 'm', L: 22, cz: .4 }, { paar: 0, h: 'v', L: 22, cz: .4 }, { paar: 1, h: 'm', L: 13, cz: .3 }, { paar: 1, h: 'v', L: 13, cz: .3 }];
const CFARBE = { m: ['#ffe4e6', '#f43f5e', '#881337'], v: ['#dbeafe', '#3b82f6', '#1e3a8a'] };
const OFF = [[-.38, -.28, .5], [.32, -.3, 2.3], [-.3, .34, -.6], [.36, .26, 1.1]];
const Po = (x, y, qa, k, al = 1, pol = null, pa = qa + Math.PI) => ({ x, y, pa, qa, k, al, pol });
const paar2 = (x, y, a, k, off, pols = [null, null], al1 = 1) => { const nx = -Math.sin(a), ny = Math.cos(a); return [Po(x + nx * off, y + ny * off, a, k, 1, pols[0]), Po(x - nx * off, y - ny * off, a, k, al1, pols[1])]; };
const setze2 = (A, i, pr) => { A[i * 2] = pr[0]; A[i * 2 + 1] = pr[1]; };
const kernLage = (A, ids, cx, cy, r, k, off, al1 = 1) => ids.forEach((i, n) => { const o = OFF[(n * 4 / ids.length) | 0]; setze2(A, i, paar2(cx + o[0] * r, cy + o[1] * r, o[2], k, off, [null, null], al1)); });
const einzeln = (A, cids, cx, cy, r, k) => cids.forEach((ci, n) => { const o = OFF[(n * 4 / cids.length) | 0]; A[ci] = Po(cx + o[0] * r, cy + o[1] * r, o[2] + (ci % 2) * .3, k); });
const ZAHL_M = [['1', '4', '1', '4', '2n = 4 (diploid)'], ['1', '4', '2', '8', '2n = 4'], ['1', '4', '2', '8', '2n = 4'], ['1', '4', '2', '8', '2n = 4'], ['1', '8 (je Pol 4)', '1', '8', 'je Pol 2n = 4'], ['2 (entstehen)', '4 je Kern', '1', '4 je Kern', '2n = 4'], ['2', '4 je Zelle', '1', '4 je Zelle', '2n = 4 (diploid)']];
const ZAHL_ME = [['1', '4', '1', '4', '2n = 4 (diploid)'], ['1', '4', '2', '8', '2n = 4'], ['1', '4 (2 Paare)', '2', '8', '2n = 4'], ['1', '4', '2', '8', '2n = 4'], ['1', '4 (je Pol 2)', '2', '8', 'je Pol n = 2'], ['2', '2 je Zelle', '2', '4 je Zelle', 'n = 2 (haploid)'], ['2', '2 je Zelle', '2', '4 je Zelle', 'n = 2'], ['2', '4 je Zelle (je Pol 2)', '1', '4 je Zelle', 'je Pol n = 2'], ['4', '2 je Zelle', '1', '2 je Zelle', 'n = 2 (haploid)']];
const mitosePhasen = () => { const Z1 = [[100, 60, 50], [100, 60, 50], [100, 60, 50], [100, 60, 50]], Y = [22, 64, 88, 43], ph = [], alle = [0, 1, 2, 3];
  const neu = (name, text, zellen, kerne, spindeln, A, z) => ph.push({ name, text, zellen, kerne, spindeln, A, z });
  let A = []; kernLage(A, alle, 100, 60, 26, 0, 0, 0);
  neu('Interphase', 'Arbeitsphase der Zelle. Die Chromosomen liegen als lange, dünne Fäden im Zellkern. Jedes Chromosom besteht aus einer Chromatide.', Z1, [[100, 60, 26, 1]], [], A, ZAHL_M[0]);
  A = []; kernLage(A, alle, 100, 60, 26, .05, 1.3);
  neu('Interphase: Verdopplung', 'Vor der Teilung wird die DNA jedes Chromosoms genau kopiert. Jetzt besteht jedes Chromosom aus zwei gleichen Chromatiden (Schwesterchromatiden).', Z1, [[100, 60, 26, 1]], [], A, ZAHL_M[1]);
  A = []; kernLage(A, alle, 100, 60, 32, .75, 1.8);
  neu('Prophase', 'Die Chromosomen wickeln sich eng auf (sie spiralisieren sich), werden dadurch kürzer und dicker und sind nun sichtbar. Die Kernhülle löst sich auf, der Spindelapparat bildet sich.', Z1, [[100, 60, 32, .3]], [[100, 60, 42, 0, .45]], A, ZAHL_M[2]);
  A = []; alle.forEach(i => setze2(A, i, paar2(100, Y[i], Math.PI / 2, 1, 1.8, [0, 1])));
  neu('Metaphase', 'Die Chromosomen ordnen sich in der Mitte der Zelle in einer Ebene an (Äquatorialebene). Spindelfasern setzen an den Zentromeren an.', Z1, [[100, 60, 30, 0]], [[100, 60, 46, 0, 1]], A, ZAHL_M[3]);
  A = []; alle.forEach(i => { const y = 60 + (Y[i] - 60) * .75; A[i * 2] = Po(70, y, .6, 1, 1, 0, -.6); A[i * 2 + 1] = Po(130, y, Math.PI - .6, 1, 1, 1, -(Math.PI - .6)); });
  neu('Anaphase', 'Die Spindelfasern ziehen die Schwesterchromatiden auseinander zu den beiden Zellpolen. Jeder Pol erhält von jedem Chromosom eine Chromatide.', Z1, [[100, 60, 30, 0]], [[100, 60, 46, 0, 1]], A, ZAHL_M[4]);
  A = []; einzeln(A, [0, 2, 4, 6], 72, 60, 16, .45); einzeln(A, [1, 3, 5, 7], 128, 60, 16, .45);
  neu('Telophase', 'An den Polen bilden sich neue Kernhüllen, die Chromosomen wickeln sich wieder zu langen Fäden ab. Die Zelle schnürt sich ein und teilt sich.', [[72, 60, 40], [72, 60, 40], [128, 60, 40], [128, 60, 40]], [[72, 60, 16, .75], [128, 60, 16, .75]], [[100, 60, 58, 0, .25]], A, ZAHL_M[5]);
  A = []; einzeln(A, [0, 2, 4, 6], 62, 60, 21, 0); einzeln(A, [1, 3, 5, 7], 138, 60, 21, 0);
  neu('Ergebnis: zwei Tochterzellen', 'Zwei Tochterzellen mit je 4 Chromosomen (2n = 4) – mit genau derselben Erbinformation wie die Mutterzelle. Die Mitose dient dem Wachstum und der Erneuerung von Zellen.', [[62, 60, 36], [62, 60, 36], [138, 60, 36], [138, 60, 36]], [[62, 60, 22, 1], [138, 60, 22, 1]], [], A, ZAHL_M[6]);
  return ph; };
const meiosePhasen = (o, co) => { const Z1 = [[100, 60, 50], [100, 60, 50], [100, 60, 50], [100, 60, 50]], Z2 = [[62, 60, 36], [62, 60, 36], [138, 60, 36], [138, 60, 36]], ph = [], alle = [0, 1, 2, 3];
  const links = i => (CHR[i].h === 'm') === (o[CHR[i].paar] === 0);
  const neu = (name, text, zellen, kerne, spindeln, A, z) => ph.push({ name, text, zellen, kerne, spindeln, A, z });
  const ofPaar = p => { const ids = alle.filter(i => CHR[i].paar === p); return [ids.find(links), ids.find(i => !links(i))]; };
  const LI = alle.filter(links), RE = alle.filter(i => !links(i));
  let A = []; kernLage(A, alle, 100, 60, 26, 0, 0, 0);
  neu('Interphase', 'Zelle in einer Keimdrüse (Hoden oder Eierstock) mit doppeltem Chromosomensatz 2n = 4. Rot: Chromosomen von der Mutter, blau: vom Vater. Lang und kurz: zwei verschiedene Chromosomenpaare.', Z1, [[100, 60, 26, 1]], [], A, ZAHL_ME[0]);
  A = []; kernLage(A, alle, 100, 60, 26, .05, 1.3);
  neu('Interphase: Verdopplung', 'Die DNA wird verdoppelt: Jedes Chromosom besteht jetzt aus zwei Schwesterchromatiden.', Z1, [[100, 60, 26, 1]], [], A, ZAHL_ME[1]);
  A = []; [0, 1].forEach(p => { const [l, r] = ofPaar(p), cx = p ? 108 : 93, cy = p ? 68 : 48; setze2(A, l, paar2(cx - 2.9, cy, Math.PI / 2, .8, 1.6)); setze2(A, r, paar2(cx + 2.9, cy, Math.PI / 2, .8, 1.6)); });
  neu('Prophase I', 'Die Chromosomen verkürzen sich. Gleich gebaute (homologe) Chromosomen von Mutter und Vater legen sich paarweise eng aneinander.' + (co ? ' Dabei können sie Stücke austauschen (Crossing-over).' : ''), Z1, [[100, 60, 32, .35]], [[100, 60, 42, 0, .4]], A, ZAHL_ME[2]);
  A = []; [0, 1].forEach(p => { const [l, r] = ofPaar(p), y = p ? 80 : 40; setze2(A, l, paar2(95, y, Math.PI / 2, 1, 1.6, [0, 0])); setze2(A, r, paar2(105, y, Math.PI / 2, 1, 1.6, [1, 1])); });
  neu('Metaphase I', 'Die Chromosomenpaare ordnen sich in der Zellmitte an. Ob das mütterliche oder das väterliche Chromosom eines Paares zur linken Seite zeigt, ist Zufall.', Z1, [[100, 60, 30, 0]], [[100, 60, 46, 0, 1]], A, ZAHL_ME[3]);
  A = []; [0, 1].forEach(p => { const [l, r] = ofPaar(p), y = p ? 76 : 44; A[l * 2] = Po(66, y - 1.8, .6, 1, 1, 0, -.6); A[l * 2 + 1] = Po(66, y + 1.8, .6, 1, 1, 0, -.6); A[r * 2] = Po(134, y - 1.8, Math.PI - .6, 1, 1, 1, -(Math.PI - .6)); A[r * 2 + 1] = Po(134, y + 1.8, Math.PI - .6, 1, 1, 1, -(Math.PI - .6)); });
  neu('Anaphase I', 'Die homologen Chromosomen werden getrennt: Jedes wandert mit beiden Chromatiden zu einem Pol. Der Chromosomensatz wird halbiert.', Z1, [[100, 60, 30, 0]], [[100, 60, 46, 0, 1]], A, ZAHL_ME[4]);
  A = []; [[LI, 62], [RE, 138]].forEach(([ids, cx]) => ids.forEach(i => setze2(A, i, paar2(cx, CHR[i].paar ? 72 : 50, Math.PI / 2, .8, 1.7))));
  neu('Telophase I', 'Zwei Zellen mit je 2 Chromosomen – nur noch ein einfacher Chromosomensatz (n = 2, haploid). Jedes Chromosom besteht noch aus zwei Chromatiden.', Z2, [[62, 60, 20, .45], [138, 60, 20, .45]], [[100, 60, 60, 0, .2]], A, ZAHL_ME[5]);
  A = []; [[LI, 62], [RE, 138]].forEach(([ids, cx]) => ids.forEach(i => setze2(A, i, paar2(CHR[i].paar ? cx + 12 : cx - 10, 60, Math.PI, 1, 1.6, [0, 1]))));
  neu('Metaphase II', 'Zweite Reifeteilung – ohne neue Verdopplung: In beiden Zellen ordnen sich die Chromosomen in der Mitte an. Die Spindelfasern setzen an den Zentromeren an.', Z2, [[62, 60, 20, 0], [138, 60, 20, 0]], [[62, 60, 30, Math.PI / 2, 1], [138, 60, 30, Math.PI / 2, 1]], A, ZAHL_ME[6]);
  A = []; [[LI, 62], [RE, 138]].forEach(([ids, cx]) => ids.forEach(i => { const x = CHR[i].paar ? cx + 12 : cx - 10; A[i * 2] = Po(x, 40, Math.PI / 2 + .6, 1, 1, 0, Math.PI / 2 - .6); A[i * 2 + 1] = Po(x, 80, -Math.PI / 2 - .6, 1, 1, 1, -Math.PI / 2 + .6); }));
  neu('Anaphase II', 'Jetzt werden die Schwesterchromatiden getrennt und zu den Polen gezogen – wie bei der Mitose.', Z2, [[62, 60, 20, 0], [138, 60, 20, 0]], [[62, 60, 30, Math.PI / 2, 1], [138, 60, 30, Math.PI / 2, 1]], A, ZAHL_ME[7]);
  A = []; [[LI, 62], [RE, 138]].forEach(([ids, cx]) => { einzeln(A, ids.map(i => i * 2), cx, 32, 8, .2); einzeln(A, ids.map(i => i * 2 + 1), cx, 88, 8, .2); });
  neu('Ergebnis: vier Keimzellen', 'Vier Keimzellen mit je 2 Chromosomen (n = 2). Sie unterscheiden sich untereinander und von der Ausgangszelle: Die Erbanlagen wurden neu kombiniert.', [[62, 32, 27], [62, 88, 27], [138, 32, 27], [138, 88, 27]], [[62, 32, 17, 1], [62, 88, 17, 1], [138, 32, 17, 1], [138, 88, 17, 1]], [], A, ZAHL_ME[8]);
  ph.links = links; return ph; };
const ERBE = [['Zelle', 'Jede Körperzelle enthält einen Zellkern. In ihm liegt die Erbinformation.'], ['Zellkern', 'Im Zellkern liegen die Chromosomen. Während der Zellteilung sind sie eng aufgewickelt (spiralisiert) und gut sichtbar (hier vereinfacht 2n = 4; beim Menschen 2n = 46).'],
  ['Chromosom', 'Ein Chromosom nach der Verdopplung besteht aus zwei gleichen Chromatiden, die am Zentromer zusammenhängen.'], ['Chromatide', 'Eine Chromatide ist ein einziger, sehr langer DNA-Faden. Er ist um Eiweißkugeln gewickelt und vielfach aufgewickelt.'],
  ['DNA', 'Die DNA ist eine Doppelhelix aus zwei Strängen. Die Basen A–T und G–C bilden Paare. Ein Gen ist ein Abschnitt der DNA, der eine Erbanlage enthält. Chromosomen sind also die Träger der Erbanlagen.']];

L.versuch({ id: 'mitose', fach: 'biologie', bereich: 'Genetik', icon: '🧬', titel: 'Chromosomen, Mitose und Meiose', jg: '9–10',
  kurz: 'Vom Zellkern bis zur DNA zoomen: Chromosomen als Träger der Erbanlagen. Mitose und Meiose Phase für Phase mit farbigen Chromosomen (mütterlich/väterlich), Crossing-over, Zählern und Vergleichstabelle.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'erbe', zoomZ = 0, zoomIst = 0, maxZoom = 0, co = true, ori = [0, 1], ph = mitosePhasen(), von = 0, nach = 0, t = 1, spielt = false, halt = 0, besucht = { mitose: new Set([0]), meiose: new Set([0]) }, gemischt = 0, endeNachMischen = false, coAmEnde = false, zeit = 0;
    const neuPhasen = () => { ph = modus === 'meiose' ? meiosePhasen(ori, co) : mitosePhasen(); };
    const geh = n => { if (modus === 'erbe') return; n = L.clamp(n, 0, ph.length - 1); if (n === nach && t >= 1) return; von = t < 1 ? nach : nach; nach = n; t = Math.abs(n - von) > 1 ? .999 : 0; if (Math.abs(n - von) > 1) { von = n; t = 1; } besucht[modus].add(n);
      if (modus === 'meiose' && n === ph.length - 1) { if (gemischt) endeNachMischen = true; if (co) coAmEnde = true; } phasenAnzeige(); };
    const mischenNeu = () => { ori = [Math.random() < .5 ? 0 : 1, Math.random() < .5 ? 0 : 1]; gemischt++; neuPhasen(); von = nach = 0; t = 1; phasenAnzeige(); };
    // ---------- Chromatide zeichnen (Weltkoordinaten) ----------
    const chromatide = (p, ch, split, h2, seed) => { if (!p || p.al <= .01) return;
      // entspiralisiert (k klein): länger und dünner, aber stark geknäuelt, damit der Faden im Zellkern bleibt
      const k = p.k, len = ch.L * (1 + (1 - k) * .3), w = .9 + 2.6 * k;
      const arm = (ang, l, sgn) => { const pts = [[p.x, p.y]]; let a = ang, x = p.x, y = p.y; for (let i = 1; i <= 16; i++) { a += (1 - k) * 1.25 * Math.sin(i * 1.9 + seed * 3.1 + sgn); x += Math.cos(a) * l / 16; y += Math.sin(a) * l / 16; pts.push([x, y]); } return pts; };
      /* plastisch: Schlagschatten, dunkler Rand, Körperfarbe, Eigenschatten unten rechts, Glanzstreifen oben links; aufgewickelt (k groß) mit Windungen */
      const linie = (pts, f) => { [[w + .7, 'rgba(0,0,0,.28)', k, w * .3, w * .42], [w + .7, f[2], 1, 0, 0], [w, f[1], 1, 0, 0], [w * .42, f[2], .38, w * .2, w * .2], [w * .3, f[0], .8, -w * .22, -w * .24]].forEach(([b, col, al, ox, oy]) => { c.strokeStyle = col; c.lineWidth = b; c.globalAlpha = p.al * al; c.beginPath(); pts.forEach(([x, y], j) => j ? c.lineTo(x + ox, y + oy) : c.moveTo(x + ox, y + oy)); c.stroke(); });
        if (k > .3) { c.globalAlpha = p.al * (k - .3) * .5; c.strokeStyle = f[2]; c.lineWidth = Math.max(.25, w * .12); c.lineCap = 'butt'; c.beginPath(); for (let j = 1; j < pts.length - 1; j++) { const a = Math.atan2(pts[j + 1][1] - pts[j - 1][1], pts[j + 1][0] - pts[j - 1][0]) + 1.05, r = w * .46; c.moveTo(pts[j][0] - Math.cos(a) * r, pts[j][1] - Math.sin(a) * r); c.lineTo(pts[j][0] + Math.cos(a) * r, pts[j][1] + Math.sin(a) * r); } c.stroke(); c.lineCap = 'round'; }
        c.globalAlpha = 1; };
      c.lineCap = 'round'; c.lineJoin = 'round';
      const pp = arm(p.pa, len * ch.cz, 0), qq = arm(p.qa, len * (1 - ch.cz), 1), F = CFARBE[ch.h];
      linie(pp, F); if (split) { linie(qq.slice(0, 9), F); linie(qq.slice(8), CFARBE[h2]); } else linie(qq, F);
      if (k > .4) { const nx = -Math.sin(p.qa), ny = Math.cos(p.qa); c.globalAlpha = p.al * k; c.lineCap = 'butt'; c.strokeStyle = F[2]; c.lineWidth = w * .55; c.beginPath(); c.moveTo(p.x - nx * (w * .5 + .35), p.y - ny * (w * .5 + .35)); c.lineTo(p.x + nx * (w * .5 + .35), p.y + ny * (w * .5 + .35)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = w * .12; c.beginPath(); c.moveTo(p.x - nx * w * .4 - w * .12, p.y - ny * w * .4 - w * .12); c.lineTo(p.x + nx * w * .1 - w * .12, p.y + ny * w * .1 - w * .12); c.stroke(); c.lineCap = 'round'; c.globalAlpha = 1; } }; /* Zentromer: eingeschnürte, dunklere Stelle */
    const mix = (A, B, e) => { const r = {};
      r.zellen = A.zellen.map((z, i) => { const b = B.zellen[i]; return [lerp(z[0], b[0], e), lerp(z[1], b[1], e), lerp(z[2], b[2], e)]; });
      const pad = (l, n) => { const o = l.slice(); while (o.length < n) o.push(l.length ? [...l[o.length % l.length].slice(0, l[0].length - 1), 0] : null); return o; };
      const n1 = Math.max(A.kerne.length, B.kerne.length), ka = pad(A.kerne, n1), kb = pad(B.kerne, n1); r.kerne = ka.map((k, i) => k.map((x, j) => lerp(x, kb[i][j], e)));
      const n2 = Math.max(A.spindeln.length, B.spindeln.length); const sa = A.spindeln.length ? pad(A.spindeln, n2) : B.spindeln.map(s => [...s.slice(0, 4), 0]), sb = B.spindeln.length ? pad(B.spindeln, n2) : sa.map(s => [...s.slice(0, 4), 0]);
      r.spindeln = sa.map((s, i) => [lerp(s[0], sb[i][0], e), lerp(s[1], sb[i][1], e), lerp(s[2], sb[i][2], e), wink(s[3], sb[i][3], e), lerp(s[4], sb[i][4], e)]);
      r.A = A.A.map((p, i) => { const q = B.A[i]; return { x: lerp(p.x, q.x, e), y: lerp(p.y, q.y, e), pa: wink(p.pa, q.pa, e), qa: wink(p.qa, q.qa, e), k: lerp(p.k, q.k, e), al: lerp(p.al, q.al, e), pol: e > .5 ? q.pol : p.pol }; });
      return r; };
    const zeichneZellen = S => {
      const Zs = S.zellen, uniq = Zs.filter((z, i) => Zs.findIndex(y => Math.hypot(y[0] - z[0], y[1] - z[1]) < .5 && Math.abs(y[2] - z[2]) < .5) === i);
      uniq.forEach(([x, y, r]) => { const g = c.createRadialGradient(x, y + r * .98, 1, x, y + r * .98, r * .8); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y + r * .98); c.scale(1, .12); c.translate(-x, -(y + r * .98)); c.fillStyle = g; c.beginPath(); c.arc(x, y + r * .98, r * .8, 0, 7); c.fill(); c.restore(); });
      Zs.forEach(([x, y, r]) => { c.strokeStyle = 'rgba(165,243,252,.95)'; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); });
      Zs.forEach(([x, y, r]) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, 'rgba(240,253,250,.95)'); g.addColorStop(.7, 'rgba(167,215,220,.92)'); g.addColorStop(1, 'rgba(94,160,175,.95)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r - .6, 0, 7); c.fill(); });
      uniq.forEach(([x, y, r], n) => { const rr = L.zufall(31 + n); for (let i = 0; i < 7; i++) { const a = rr() * 6.28, d = r * (.55 + rr() * .33); c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); c.rotate(a + 1.2); const gm = c.createLinearGradient(0, -r * .03, 0, r * .03); gm.addColorStop(0, 'rgba(253,186,116,.75)'); gm.addColorStop(1, 'rgba(194,65,12,.7)'); c.fillStyle = gm; c.beginPath(); c.ellipse(0, 0, r * .07, r * .03, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(124,45,18,.55)'; c.lineWidth = .3; c.stroke(); c.beginPath(); for (let q = -2; q <= 2; q++) { c.moveTo(q * r * .022, -r * .018); c.lineTo(q * r * .022 + r * .008, r * .018); } c.stroke(); c.restore(); } }); /* Mitochondrien mit angedeuteten Einfaltungen */
      S.kerne.forEach(([x, y, r, al]) => { if (al <= .01) return; c.globalAlpha = al; const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, 'rgba(237,233,254,.9)'); g.addColorStop(1, 'rgba(167,139,250,.75)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.save(); c.clip(); c.strokeStyle = 'rgba(76,29,149,.09)'; for (let i = 5; i >= 1; i--) { c.lineWidth = r * .34 * i / 5; c.stroke(); } c.restore(); /* Kern als Kugel: Rand dunkler */
        c.strokeStyle = 'rgba(91,33,182,.85)'; c.lineWidth = 1.5; c.setLineDash([3, 1.2]); c.stroke(); c.strokeStyle = 'rgba(237,233,254,.9)'; c.lineWidth = .45; c.stroke(); c.setLineDash([]); /* Kernhülle: Doppelmembran mit Poren (Lücken) */
        const gg = c.createRadialGradient(x - r * .4, y - r * .45, 0, x - r * .4, y - r * .45, r * .5); gg.addColorStop(0, 'rgba(255,255,255,.5)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; });
      S.spindeln.forEach(([x, y, l, a, al]) => { if (al <= .01) return; const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, p1 = [x - ux * l, y - uy * l], p2 = [x + ux * l, y + uy * l];
        c.strokeStyle = `rgba(250,250,250,${.28 * al})`; c.lineWidth = .4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(...p1); c.quadraticCurveTo(x + nx * i * 7, y + ny * i * 7, ...p2); c.stroke(); }
        [p1, p2].forEach(([px, py]) => { c.strokeStyle = `rgba(254,240,138,${.5 * al})`; for (let i = 0; i < 10; i++) { const w = i / 10 * 6.28; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(w) * 4, py + Math.sin(w) * 4); c.stroke(); } c.globalAlpha = al; kugel(c, px, py, 1.6, '#fef9c3', '#ca8a04'); c.globalAlpha = 1; }); });
      // Spindelfasern zu den Zentromeren
      S.A.forEach(p => { if (p.pol == null || p.al < .1) return; let best = null, bd = 1e9; S.spindeln.forEach(s => { if (s[4] < .05) return; const d = Math.hypot(s[0] - p.x, s[1] - p.y); if (d < bd) { bd = d; best = s; } }); if (!best) return;
        const sg = p.pol ? 1 : -1, px = best[0] + Math.cos(best[3]) * best[2] * sg, py = best[1] + Math.sin(best[3]) * best[2] * sg; c.strokeStyle = `rgba(254,249,195,${.75 * best[4]})`; c.lineWidth = .5; c.beginPath(); c.moveTo(px, py); c.lineTo(p.x, p.y); c.stroke(); }); };
    const zeichneChromosomen = (S, phase) => { const links = ph.links, coAn = modus === 'meiose' && co && (phase > 2 || (phase === 2 && t > .5) || (von > 2));
      S.A.forEach((p, idx) => { const i = idx >> 1, j = idx & 1, ch = CHR[i]; let split = false, h2 = ch.h;
        if (coAn && ch.paar === 0 && links) { const innen = (links(i) && j === 1) || (!links(i) && j === 0); if (innen) { split = true; h2 = ch.h === 'm' ? 'v' : 'm'; } }
        chromatide(p, ch, split, h2, i * 1.7 + j * 0); }); };
    // ---------- Erbanlagen-Zoom: fünf Ebenen ----------
    const DNA_F = { A: '#ef4444', T: '#facc15', G: '#22c55e', C: '#3b82f6' };
    const ebene = (n, cx, cy, S, fs) => { // liefert Zoomziel {x, y, r} (Pixel)
      if (n === 0) { const g = c.createRadialGradient(cx - S * .15, cy - S * .15, S * .05, cx, cy, S * .44); g.addColorStop(0, '#ecfeff'); g.addColorStop(.75, '#99d5dc'); g.addColorStop(1, '#4b9aa8'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, S * .46, S * .38, -.15, 0, 7); c.fill(); c.strokeStyle = '#cffafe'; c.lineWidth = 3; c.stroke();
        /* Mitochondrien mit Doppelmembran und Cristae; sie liegen im Zellplasma, nicht auf dem Zellkern */
        const mito = (x, y, a, l, b) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(15,60,70,.18)'; c.beginPath(); c.ellipse(l * .08, b * .35, l, b, 0, 0, 7); c.fill();
          const gm = c.createLinearGradient(0, -b, 0, b); gm.addColorStop(0, '#fdba74'); gm.addColorStop(1, '#b13c0c'); c.fillStyle = gm; c.beginPath(); c.ellipse(0, 0, l, b, 0, 0, 7); c.fill();
          c.save(); c.beginPath(); c.ellipse(0, 0, l * .88, b * .74, 0, 0, 7); c.clip(); c.fillStyle = '#d9631f'; c.fillRect(-l, -b, 2 * l, 2 * b); c.lineCap = 'round';
          for (let k = -3; k <= 3; k++) { const s = k % 2 ? 1 : -1; c.strokeStyle = '#ffedd5'; c.lineWidth = Math.max(.6, b * .22); c.beginPath(); c.moveTo(k * l * .25, s * b); c.lineTo(k * l * .25 + l * .04, s * b * .05); c.stroke(); }
          c.restore(); c.strokeStyle = 'rgba(124,45,18,.9)'; c.lineWidth = Math.max(.6, b * .1); c.beginPath(); c.ellipse(0, 0, l, b, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-l * .25, -b * .62, l * .45, b * .14, 0, 0, 7); c.fill(); c.restore(); };
        const rr = L.zufall(4), kx = cx + S * .05, MI = []; for (let i = 0; i < 40 && MI.length < 11; i++) { const a = rr() * 6.28, d = S * (.24 + rr() * .14), x = cx + Math.cos(a) * d * 1.1, y = cy + Math.sin(a) * d * .9;
          const wa = Math.atan2(y - cy, x - kx); if (Math.hypot(x - kx, y - cy) < S * .23 || (wa > -1.15 && wa < 1.05 && Math.hypot(x - kx, y - cy) < S * .36) || ((x - cx) / (S * .42)) ** 2 + ((y - cy) / (S * .34)) ** 2 > 1 || MI.some(m => Math.hypot(m[0] - x, m[1] - y) < S * .1)) continue; MI.push([x, y, a]); }
        /* raues ER: abgeflachte Membransäckchen, die an die Kernhülle anschließen, mit Ribosomen */
        for (let i = 0; i < 4; i++) { const r = S * (.178 + i * .03), a0 = -.95 + i * .08, a1 = .75 + i * .06; c.lineCap = 'round'; c.strokeStyle = 'rgba(14,90,110,.55)'; c.lineWidth = S * .016; c.beginPath(); c.arc(kx, cy, r, a0, a1); c.stroke(); c.strokeStyle = 'rgba(207,250,254,.85)'; c.lineWidth = S * .008; c.stroke();
          c.fillStyle = 'rgba(30,64,175,.75)'; for (let a = a0 + .05; a < a1; a += .09) { c.beginPath(); c.arc(kx + Math.cos(a) * (r + S * .011), cy + Math.sin(a) * (r + S * .011), Math.max(.8, S * .0035), 0, 7); c.fill(); } }
        MI.forEach(([x, y, a]) => mito(x, y, a, S * .048, S * .022));
        c.fillStyle = 'rgba(15,60,70,.2)'; c.beginPath(); c.arc(kx + S * .012, cy + S * .018, S * .165, 0, 7); c.fill(); /* Schatten des Zellkerns */
        kugel(c, kx, cy, S * .16, '#f5f3ff', '#7c3aed'); c.strokeStyle = 'rgba(76,29,149,.8)'; c.lineWidth = Math.max(1.2, S * .006); c.beginPath(); c.arc(kx, cy, S * .16, 0, 7); c.stroke();
        c.fillStyle = 'rgba(237,233,254,.9)'; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; c.beginPath(); c.arc(kx + Math.cos(a) * S * .16, cy + Math.sin(a) * S * .16, Math.max(.8, S * .0045), 0, 7); c.fill(); } /* Kernporen */
        c.strokeStyle = 'rgba(76,29,149,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(cx + S * (.0 + (i % 3) * .04), cy + S * (-.06 + (i % 4) * .04), S * .03, i, i + 2.5); c.stroke(); } /* Chromatin */
        kugel(c, cx + S * .09, cy - S * .03, S * .04, '#a78bfa', '#4c1d95');
        return { x: cx + S * .05, y: cy, r: S * .17 }; }
      if (n === 1) { const g = c.createRadialGradient(cx - S * .12, cy - S * .12, S * .05, cx, cy, S * .42); g.addColorStop(0, '#f5f3ff'); g.addColorStop(1, '#a78bfa'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, S * .42, 0, 7); c.fill();
        c.strokeStyle = '#5b21b6'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ddd6fe'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, S * .4, 0, 7); c.stroke();
        for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; c.fillStyle = '#4c1d95'; c.beginPath(); c.arc(cx + Math.cos(a) * S * .41, cy + Math.sin(a) * S * .41, S * .008, 0, 7); c.fill(); }
        c.save(); c.translate(cx, cy); c.scale(S / 90, S / 90);
        const L4 = [[-12, -6, 1.2], [8, -12, 2.2], [-6, 14, -.4], [14, 8, .9]]; L4.forEach(([x, y, a], i) => { const ch = CHR[i], [p0, p1] = paar2(x, y, a, 1, 1.7); chromatide(p0, ch, false, ch.h, i); chromatide(p1, ch, false, ch.h, i); }); c.restore();
        return { x: cx - 12 * S / 90, y: cy - 6 * S / 90, r: S * .15 }; }
      if (n === 2) { const hh = S * .8, w = S * .1, zy = cy - hh * .12, y0 = cy - hh / 2 + w / 2, y1 = cy + hh / 2 - w / 2;
        // Mittellinie jeder Chromatide: am Zentromer eng beieinander, zu den Enden leicht gespreizt; Einschnürung am Zentromer
        const mitte = (sg, y) => cx + sg * (w * .5 + Math.abs(y - zy) / (hh / 2) * w * .5), breite = y => w / 2 * (1 - .3 * Math.exp(-(((y - zy) / (w * .7)) ** 2)));
        [-1, 1].forEach(sg => { const N = 30, ys = Array.from({ length: N + 1 }, (_, i) => y0 + (y1 - y0) * i / N);
          const pfad = () => { c.beginPath(); c.arc(mitte(sg, y0), y0, breite(y0), Math.PI, 0); ys.forEach(y => c.lineTo(mitte(sg, y) + breite(y), y)); c.arc(mitte(sg, y1), y1, breite(y1), 0, Math.PI); ys.slice().reverse().forEach(y => c.lineTo(mitte(sg, y) - breite(y), y)); c.closePath(); };
          const xm = mitte(sg, cy + hh * .3), g = c.createLinearGradient(xm - w * .6, 0, xm + w * .6, 0); g.addColorStop(0, '#881337'); g.addColorStop(.35, '#fb7185'); g.addColorStop(.6, '#f43f5e'); g.addColorStop(1, '#4c0519');
          c.save(); c.translate(w * .12, w * .16); pfad(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); c.restore(); pfad(); c.fillStyle = g; c.fill();
          c.save(); pfad(); c.clip(); c.fillStyle = 'rgba(76,5,25,.42)'; [.12, .2, .33, .55, .64, .75, .86].forEach((q, k) => { const y = y0 + (y1 - y0) * q; if (Math.abs(y - zy) > w * .5) c.fillRect(cx - S * .3, y, S * .6, hh * (k % 2 ? .022 : .038)); });
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = w * .1; c.beginPath(); ys.forEach((y, i) => { const x = mitte(sg, y) - breite(y) * .45; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.restore(); });
        kugel(c, cx, zy, w * .3, '#fda4af', '#4c0519');
        c.fillStyle = M.farbe('text'); c.font = fnt(fs, 700); c.textAlign = 'left'; c.fillText('← Zentromer', cx + w * 1.5, zy + fs * .35); c.textAlign = 'right'; c.fillText('Chromatide', cx - w * 1.6, cy + hh * .3); c.textAlign = 'left'; c.fillText('Chromatide', cx + w * 1.6, cy + hh * .3);
        return { x: mitte(1, cy + hh * .22), y: cy + hh * .22, r: S * .08 }; }
      if (n === 3) { const r = S * .12; c.save(); for (let i = 0; i < 38; i++) { const q = i / 37, y = cy - S * .42 + q * S * .84, a = q * Math.PI * 12, x = cx + Math.cos(a) * r, z = Math.sin(a);
          if (z < 0) { c.globalAlpha = .55; } kugel(c, x, y, S * .03 * (1 + z * .15), '#fecdd3', '#9f1239'); c.globalAlpha = 1; }
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 300; i++) { const q = i / 300, y = cy - S * .42 + q * S * .84, a = q * Math.PI * 12; i ? c.lineTo(cx + Math.cos(a) * r, y) : c.moveTo(cx + Math.cos(a) * r, y); } c.stroke(); c.restore();
        // herausgezogener Faden mit Eiweißkugeln
        c.strokeStyle = '#e0f2fe'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + r, cy + S * .15); c.bezierCurveTo(cx + S * .25, cy + S * .1, cx + S * .3, cy + S * .3, cx + S * .45, cy + S * .25); c.stroke();
        [[.22, .17], [.3, .24], [.38, .27]].forEach(([a, b]) => { kugel(c, cx + S * a, cy + S * b, S * .026, '#fde68a', '#b45309'); });
        c.fillStyle = M.farbe('text'); c.font = fnt(fs, 700); c.textAlign = 'left'; c.fillText('Eiweißkugeln (Histone)', cx + S * .2, cy + S * .08); c.fillText('DNA-Faden', cx + S * .3, cy + S * .36);
        return { x: cx + S * .34, y: cy + S * .25, r: S * .05 }; }
      // n === 4: DNA-Doppelhelix
      const x0 = cx - S * .48, x1 = cx + S * .48, amp = S * .12, per = S * .32, seq = 'ATGCGTACCTAGGCATTGCA';
      for (let i = 0; i < seq.length; i++) { const x = x0 + (i + .5) / seq.length * (x1 - x0), ph1 = (x - x0) / per * 6.283, y1 = cy + Math.sin(ph1) * amp, y2 = cy - Math.sin(ph1) * amp, b = seq[i], gg = { A: 'T', T: 'A', G: 'C', C: 'G' }[b];
        c.lineWidth = S * .016; c.strokeStyle = DNA_F[b]; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, cy); c.stroke(); c.strokeStyle = DNA_F[gg]; c.beginPath(); c.moveTo(x, cy); c.lineTo(x, y2); c.stroke();
        if (Math.abs(y1 - y2) > fs * 2.6) { c.fillStyle = '#0f172a'; c.font = fnt(fs * .8, 700); c.textAlign = 'center'; c.fillText(b, x, (y1 + cy) / 2 + fs * .3); c.fillText(gg, x, (y2 + cy) / 2 + fs * .3); } }
      [1, -1].forEach(sg => { c.lineWidth = S * .03; const g = c.createLinearGradient(0, cy - amp, 0, cy + amp); g.addColorStop(0, sg > 0 ? '#e2e8f0' : '#c4b5fd'); g.addColorStop(1, sg > 0 ? '#64748b' : '#6d28d9'); c.strokeStyle = g; c.beginPath(); for (let x = x0; x <= x1; x += 3) { const y = cy + sg * Math.sin((x - x0) / per * 6.283) * amp; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
      const gx0 = x0 + (x1 - x0) * .3, gx1 = x0 + (x1 - x0) * .75; c.strokeStyle = M.hd('#a16207', '#fde047'); c.lineWidth = 3; c.beginPath(); c.moveTo(gx0, cy + amp * 1.5); c.lineTo(gx0, cy + amp * 1.75); c.lineTo(gx1, cy + amp * 1.75); c.lineTo(gx1, cy + amp * 1.5); c.stroke();
      c.fillStyle = M.hd('#a16207', '#fde047'); c.font = fnt(fs * 1.05, 700); c.textAlign = 'center'; c.fillText('Gen = Abschnitt der DNA mit einer Erbanlage', (gx0 + gx1) / 2, cy + amp * 1.75 + fs * 1.5);
      c.fillStyle = M.farbe('text'); c.font = fnt(fs * .95); c.fillText('Basenpaare: A–T und G–C', cx, cy - amp * 1.55);
      return null; };
    // ---------- Hauptschleife ----------
    v.loop(dt => { zeit += dt;
      if (modus === 'erbe') { zoomIst += (zoomZ - zoomIst) * Math.min(1, dt * 3); if (Math.abs(zoomZ - zoomIst) < .003) zoomIst = zoomZ; maxZoom = Math.max(maxZoom, zoomIst); }
      else { if (t < 1) { t = Math.min(1, t + dt / 1.5); if (t >= 1) halt = 0; } else if (spielt) { halt += dt; if (halt > 2.4) { if (nach < ph.length - 1) geh(nach + 1); else { spielt = false; spielKnopf.textContent = '⏵ Abspielen'; } } } }
      const W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 46, 15, 18); c.clearRect(0, 0, W, H);
      hgBlau(c, W, H); /* Labor-Look T3 statt eigenem Navy-Verlauf */
      if (modus === 'erbe') { const li = Math.min(3, Math.floor(zoomIst)), f = zoomIst - li, S = Math.min(W * .9, (H - fs * 6) * 1.05), cx = W / 2, cy = fs * 4.6 + (H - fs * 4.6) / 2;
        const sm = (a, b, x) => L.clamp((x - a) / (b - a), 0, 1);
        const box = [{ x: S * .05, y: 0, r: S * .17 }, { x: -12 * S / 90, y: -6 * S / 90, r: S * .15 }, { x: S * .084, y: S * .176, r: S * .08 }, { x: S * .34, y: S * .25, r: S * .05 }][li], bx = box.x + cx, by = box.y + cy, Zf = (.45 * S) / box.r, sc = Zf ** f, g = (sc - 1) / (Zf - 1), Fx = lerp(cx, bx, g), Fy = lerp(cy, by, g);
        c.save(); c.globalAlpha = 1 - sm(.5, 1, f); c.translate(cx, cy); c.scale(sc, sc); c.translate(-Fx, -Fy); if (c.globalAlpha > .01) { ebene(li, cx, cy, S, fs);
          if (li < 4 && f < .5) { c.strokeStyle = M.hd('#a16207', '#fde047'); c.lineWidth = 2.5 / sc; c.setLineDash([8 / sc, 5 / sc]); c.strokeRect(bx - box.r, by - box.r, box.r * 2, box.r * 2); c.setLineDash([]); } } c.restore();
        if (f > .02 && li < 4) { c.save(); c.globalAlpha = sm(.3, 1, f); c.translate(cx, cy); c.scale(sc / Zf, sc / Zf); c.translate(-cx, -cy); ebene(li + 1, cx, cy, S, fs); c.restore(); }
        const n = Math.round(zoomIst), [ti, tx] = ERBE[n];
        M.karte(c, 12, 10, W - 24, fs * 4.2, { farbe: 'bio', ueberBild: true }); c.fillStyle = M.fach('bio'); c.font = fnt(fs * 1.25, 700); c.textAlign = 'left';
        c.fillText(['Zelle', 'Zellkern', 'Chromosom', 'Chromatide', 'DNA'].map((x, i) => i === n ? '[' + x + ']' : x).join('  →  '), 30, 10 + fs * 1.6);
        c.fillStyle = M.farbe('text'); c.font = fnt(fs * .95); umbrechen(c, ti + ': ' + tx, W - 56).slice(0, 2).forEach((s, i) => c.fillText(s, 30, 10 + fs * 2.8 + i * fs * 1.2)); return; }
      // Zellteilung
      const top = fs * 6.4, leg = fs * 2.2, s = Math.min(W / 204, (H - top - leg) / 122), ox = (W - 200 * s) / 2, oy = top + (H - top - leg - 120 * s) / 2;
      const e = ease(t), S = t >= 1 ? ph[nach] : mix(ph[von], ph[nach], e), curI = t > .5 ? nach : von, cur = ph[curI]; /* Nummer und Name im Titel wechseln gemeinsam */
      c.save(); c.translate(ox, oy); c.scale(s, s); zeichneZellen(S); zeichneChromosomen(S, nach); c.restore();
      // Kopf: Phase, Text, Zähler
      M.karte(c, 12, 10, W - 24, top, { farbe: 'bio', ueberBild: true }); /* Kopf: gemeinsame Karte mit Bio-Streifen */
      c.textAlign = 'left'; c.fillStyle = M.fach('bio'); c.font = fnt(fs * 1.25, 700); c.fillText((modus === 'mitose' ? 'Mitose' : 'Meiose') + ' – ' + (curI + 1) + '/' + ph.length + ': ' + cur.name, 30, 10 + fs * 1.55);
      c.fillStyle = M.farbe('text'); c.font = fnt(fs * .92); umbrechen(c, cur.text, W - 56).slice(0, 2).forEach((x, i) => c.fillText(x, 30, 10 + fs * 2.75 + i * fs * 1.18));
      const chips = [['Zellen', cur.z[0]], ['Chromosomen', cur.z[1]], ['Chromatiden je Chromosom', cur.z[2]], ['Chromatiden', cur.z[3]], ['Satz', cur.z[4]]]; let cx = 30; c.font = fnt(fs * .85, 700);
      chips.forEach(([a, b]) => { const txt = a + ': ' + b, w = c.measureText(txt).width + fs; if (cx + w > W - 20) return; const sb = M.schild(c, txt, cx, 10 + fs * 5.3, { k: L.clamp(fs / 16, .9, 1.15), klemmen: false }); cx += sb.w + 8; c.font = fnt(fs * .85, 700); }); /* Zähler als neutrale Schilder */
      // Legende
      const ly = H - leg * .45; c.font = fnt(fs * .85); c.textAlign = 'left'; let lx = 16;
      [['#f43f5e', 'von der Mutter'], ['#3b82f6', 'vom Vater']].forEach(([f, t2]) => { c.fillStyle = f; L.rr(c, lx, ly - fs * .55, fs * 1.6, fs * .6, 3); c.fill(); c.fillStyle = M.farbe('text'); c.fillText(t2, lx + fs * 2, ly); lx += c.measureText(t2).width + fs * 3.4; });
      c.fillText('lang / kurz = Chromosomenpaar 1 / 2' + (modus === 'meiose' && co ? ' · zweifarbig = nach Crossing-over' : ''), lx, ly);
    });
    // ---------- Bedienung ----------
    const phasenEl = h('div', {});
    const phasenAnzeige = () => { phasenEl.innerHTML = ''; if (modus === 'erbe') return; ph.forEach((p, i) => phasenEl.append(h('button', { class: 'knopf' + (i === nach ? ' prim' : ''), style: 'display:block;width:100%;text-align:left;margin:2px 0;min-height:0;padding:4px 8px', onclick: () => { spielt = false; spielKnopf.textContent = '⏵ Abspielen'; geh(i); } }, (i + 1) + '. ' + p.name))); };
    const spielKnopf = v.knopf('⏵ Abspielen', () => { spielt = !spielt; if (spielt && nach >= ph.length - 1) { von = nach = 0; t = 1; besucht[modus].add(0); } halt = 2; spielKnopf.textContent = spielt ? '⏸ Pause' : '⏵ Abspielen'; phasenAnzeige(); });
    const coKnopf = v.knopf('Crossing-over: an', () => { co = !co; coKnopf.textContent = 'Crossing-over: ' + (co ? 'an' : 'aus'); neuPhasen(); phasenAnzeige(); });
    const zoomS = v.slider({ label: 'Vergrößerung', min: 0, max: 4, step: .05, wert: 0, format: x => ['Zelle', 'Zellkern', 'Chromosom', 'Chromatide', 'DNA'][Math.round(x)], onInput: x => { zoomZ = x; } });
    const bereichE = h('div', {}, v.titel('Vom Zellkern zur DNA'), zoomS, h('div', { class: 'reihe' }, v.knopf('🔍 − kleiner', () => { zoomZ = Math.max(0, Math.ceil(zoomZ - 1.001)); zoomS.setze(zoomZ); }), v.knopf('🔍 + größer', () => { zoomZ = Math.min(4, Math.floor(zoomZ + 1.001)); zoomS.setze(zoomZ); }, 'prim')));
    const bereichT = h('div', {}, v.titel('Phasen'), h('div', { class: 'reihe' }, v.knopf('⏮', () => { spielt = false; geh(0); }), v.knopf('◀ zurück', () => geh(nach - 1)), v.knopf('weiter ▶', () => geh(nach + 1), 'prim')), spielKnopf,
      h('div', { class: 'nurMeiose' }, v.titel('Meiose'), coKnopf, v.knopf('🎲 Neu mischen (Zufallsverteilung)', () => mischenNeu())), phasenEl);
    const zeigeBereich = () => { bereichE.style.display = modus === 'erbe' ? '' : 'none'; bereichT.style.display = modus === 'erbe' ? 'none' : ''; bereichT.querySelector('.nurMeiose').style.display = modus === 'meiose' ? '' : 'none'; };
    const wModus = v.wahl([['erbe', '🧬 Erbanlagen (Zoom)'], ['mitose', '➗ Mitose'], ['meiose', '🥚 Meiose']], modus, w => { modus = w; spielt = false; spielKnopf.textContent = '⏵ Abspielen'; neuPhasen(); von = nach = 0; t = 1; zeigeBereich(); phasenAnzeige(); });
    v.regler.append(v.titel('Modus'), wModus,
      bereichE, bereichT, v.text('Modell mit 2n = 4 Chromosomen, damit man alles verfolgen kann. Der Mensch hat 2n = 46.'));
    zeigeBereich(); phasenAnzeige();
    v.schritte([
      { text: '<b>Erbanlagen:</b> Zoome von der Zelle bis zur DNA. Wo genau liegen die Erbanlagen (Gene)?', ziel: 'Bis zur DNA vergrößern.', pruef: () => maxZoom > 3.9 },
      { text: 'Wähle <b>Mitose</b> und gehe Phase für Phase durch. Beobachte die Zähler oben.', ziel: 'Alle Phasen der Mitose ansehen.', pruef: () => besucht.mitose.size >= 7 },
      { text: 'Gehe zurück zur <b>Anaphase</b> der Mitose. Was wird hier getrennt – ganze Chromosomen oder Chromatiden?', ziel: 'Mitose: Anaphase anzeigen.', pruef: () => modus === 'mitose' && nach === 4 },
      { text: 'Wähle <b>Meiose</b> mit Crossing-over und spiele sie bis zum Ende ab. Vergleiche die Zahl der Chromosomen am Anfang und am Ende.', ziel: 'Meiose mit Crossing-over bis zu den Keimzellen.', pruef: () => coAmEnde },
      { text: '<b>🎲 Neu mischen</b> und noch einmal bis zum Ende. Sind die Keimzellen jetzt anders kombiniert?', ziel: 'Nach dem Mischen bis zum Ende.', pruef: () => endeNachMischen, tipp: 'Bei 2 Chromosomenpaaren gibt es schon 2 · 2 = 4 Möglichkeiten, beim Menschen mit 23 Paaren über 8 Millionen – ohne Crossing-over!' },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche Mitose und Meiose.' }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['', 'Mitose', 'Meiose'], [['Wozu?', 'Wachstum, Erneuerung, Wundheilung', 'Bildung der Keimzellen (Ei- und Spermienzellen)'], ['Wo?', 'in fast allen Körperzellen', 'in Hoden und Eierstöcken'], ['Teilungen', '1', '2 (Reifeteilung I und II)'],
        ['Tochterzellen', '2', '4'], ['Chromosomensatz', 'bleibt diploid (2n → 2n)', 'wird halbiert (2n → n)'], ['Paarung homologer Chromosomen', 'nein', 'ja, in der Prophase I'], ['Crossing-over', 'nein', 'möglich'], ['Erbinformation der Tochterzellen', 'gleich wie Mutterzelle', 'verschieden (neu kombiniert)']]),
      modus !== 'erbe' ? v.tabelle(['Phase', 'Zellen', 'Chromosomen', 'Chromatiden je Chromosom', 'Satz'], ph.map((p, i) => [(i === nach ? '▶ ' : '') + p.name, p.z[0], p.z[1], p.z[2], p.z[4]])) : '',
      v.merke('Chromosomen sind Träger der Erbanlagen:', 'Die Erbinformation liegt als DNA im Zellkern. Jedes Chromosom ist ein langer, aufgewickelter DNA-Faden; ein Gen ist ein Abschnitt davon. Homologe Chromosomen stammen je eines von der Mutter und vom Vater.'),
      v.merke('Mitose:', 'Erbgleiche Teilung – zwei Tochterzellen mit genau denselben Chromosomen wie die Mutterzelle. Vorher wird jedes Chromosom verdoppelt (zwei Chromatiden), in der Anaphase werden die Chromatiden getrennt.'),
      v.merke('Meiose:', 'Reduktionsteilung – in der Reifeteilung I werden die homologen Chromosomen getrennt (2n → n), in der Reifeteilung II die Chromatiden. Zufallsverteilung und Crossing-over sorgen für neue Kombinationen der Erbanlagen.')]);
    v.intern = { geh, mischenNeu, setze: o => { if (o.modus) { modus = o.modus; wModus.setze(o.modus); neuPhasen(); von = nach = 0; t = 1; zeigeBereich(); phasenAnzeige(); } if (o.zoom != null) { zoomZ = o.zoom; zoomIst = o.zoom; zoomS.setze(o.zoom); maxZoom = Math.max(maxZoom, o.zoom); } if (o.co != null) { co = o.co; neuPhasen(); } if (o.spielt != null) spielt = o.spielt; },
      zustand: () => ({ modus, nach, t, phasen: ph.map(p => p.name), maxZoom, besucht: { mitose: besucht.mitose.size, meiose: besucht.meiose.size } }) };
  }
});

/* =====================================================================
   4) Lernen und Erinnern: Mehrspeichermodell und Merkspiel
   ===================================================================== */
const DINGE = [['🍎', 'Apfel'], ['🚲', 'Fahrrad'], ['🐘', 'Elefant'], ['⚽', 'Ball'], ['🎸', 'Gitarre'], ['🌵', 'Kaktus'], ['🔑', 'Schlüssel'], ['🚀', 'Rakete'], ['🦊', 'Fuchs'], ['🍕', 'Pizza'], ['⏰', 'Wecker'], ['☂️', 'Schirm'], ['🐢', 'Schildkröte'], ['🎈', 'Ballon'], ['🧲', 'Magnet'],
  ['🕯️', 'Kerze'], ['🦉', 'Eule'], ['🍌', 'Banane'], ['🚂', 'Lok'], ['📚', 'Bücher'], ['🧀', 'Käse'], ['🐝', 'Biene'], ['⛵', 'Segelboot'], ['🎩', 'Hut'], ['🌻', 'Sonnenblume'], ['🐙', 'Krake'], ['🥕', 'Möhre'], ['🔔', 'Glocke'], ['🧦', 'Socke'], ['🦋', 'Schmetterling']];
const SPEICHER = [['Ultrakurzzeit-gedächtnis', 'Bruchteile von Sekunden bis ca. 2 s', 'sehr groß: alles, was die Sinne aufnehmen', '#38bdf8'], ['Kurzzeit-gedächtnis', 'Sekunden bis wenige Minuten', 'klein: etwa 7 Einheiten', '#facc15'], ['Langzeit-gedächtnis', 'Tage bis lebenslang', 'praktisch unbegrenzt', '#4ade80']];
// Emoji einmal in ein kleines Bild zeichnen und zwischenspeichern (schneller als jedes Mal fillText)
const EMOJI = new Map();
const emojiBild = (e, px) => { const k = e + '|' + px; let b = EMOJI.get(k); if (b) return b;
  const d = Math.min(2, devicePixelRatio || 1); b = document.createElement('canvas'); b.width = Math.ceil(px * 1.4 * d); b.height = Math.ceil(px * 1.4 * d); b.w = b.width / d; b.h = b.height / d; const g = b.getContext('2d');
  g.font = Math.round(px * d) + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#111'; g.fillText(e, b.width / 2, b.height * .72);
  if (EMOJI.size > 400) EMOJI.clear(); EMOJI.set(k, b); return b; };
const BEDINGUNG = { sofort: 'sofort abfragen', pause: '15 s warten', ablenkung: '15 s Ablenkung (Rechnen)', wdh: 'zweimal ansehen + 15 s warten' };

L.versuch({ id: 'gedaechtnis', fach: 'biologie', bereich: 'Nerven & Sinne', icon: '💭', titel: 'Lernen und Erinnern: Gedächtnismodell', jg: '7–9',
  kurz: 'Mehrspeichermodell zum Ausprobieren: Ultrakurzzeit-, Kurzzeit- und Langzeitgedächtnis. Aufmerksamkeit, Wiederholen und Vergessen erleben – und im Merkspiel das eigene Gedächtnis testen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'modell', strom = false, naechste = 0, raffer = 1, uk = [], kz = [], lz = [], weg = [], puls = [0, 0, 0, 0], stat = { ukVerloren: 0, verdraengt: 0, verblasst: 0, insLZ: 0, abgerufen: 0 }, treffer = [];
    let anzahl = 10, bed = 'sofort', spiel = null, ergebnisse = [];
    const frei = () => { const benutzt = new Set([...uk, ...kz, ...lz].map(x => x.w)); const pool = DINGE.filter(d => !benutzt.has(d[1])); return pool[Math.floor(Math.random() * pool.length)]; };
    const neuerEindruck = () => { const d = frei(); if (!d) return; uk.push({ e: d[0], w: d[1], t: 0, x: null, y: null }); if (uk.length > 4) { const a = uk.shift(); weg.push({ ...a, t: 0 }); stat.ukVerloren++; } };
    const insKZ = it => { uk = uk.filter(x => x !== it); if (kz.length >= 7) { const sw = kz.reduce((a, b) => (b.s < a.s ? b : a)); kz = kz.filter(x => x !== sw); weg.push({ ...sw, t: 0 }); stat.verdraengt++; L.toast('Kurzzeitgedächtnis voll – „' + sw.w + '“ wurde verdrängt.'); }
      kz.push({ ...it, s: 1, wdh: 0 }); puls[0] = 1; };
    const wiederhole = it => { it.s = 1; it.wdh++; puls[1] = .6; if (it.wdh >= 3) { kz = kz.filter(x => x !== it); lz.push({ ...it, s: 1, hz: 60 }); stat.insLZ++; puls[1] = 1; L.toast('„' + it.w + '“ ist jetzt im Langzeitgedächtnis.'); } };
    const abrufen = it => { it.s = 1; it.hz *= 2; stat.abgerufen++; puls[2] = 1; };
    const lay = () => { const W = C.w, H = C.h, gap = L.clamp(W * .022, 10, 28), top = L.clamp(H * .05, 12, 40), bw = (W - gap * 4) / 3, bh = H * .64, vy = top + bh + gap * 1.4, vh = H - vy - 10; return { W, H, gap, top, bw, bh, vy, vh, box: i => [gap + i * (bw + gap), top, bw, bh] }; };
    // ---------- Merkspiel ----------
    const rechenAufgabe = () => { const a = 20 + Math.floor(Math.random() * 70), b = 3 + Math.floor(Math.random() * 9), plus = Math.random() < .5, r = plus ? a + b : a - b; return { text: a + (plus ? ' + ' : ' − ') + b + ' = ?', r, opts: mischen([r, r + 2, r - 1]) }; };
    const spielStart = () => { const d = mischen(DINGE), ziele = d.slice(0, anzahl), stoer = d.slice(anzahl, anzahl * 2);
      spiel = { phase: 'zeigen', t: 0, dauer: anzahl * .9 + 1.5, runde: 1, ziele, karten: mischen([...ziele, ...stoer]), gew: new Set(), rechnen: 0, aufg: rechenAufgabe() }; };
    const spielWeiter = () => { const s = spiel; s.t = 0;
      if (s.phase === 'zeigen') { if (bed === 'wdh' && s.runde === 1) { s.phase = 'pause'; s.dauer = 2; } else if (bed === 'sofort') { s.phase = 'abfrage'; } else { s.phase = 'warten'; s.dauer = 15; } }
      else if (s.phase === 'pause') { s.phase = 'zeigen'; s.runde = 2; s.dauer = anzahl * .9 + 1.5; }
      else if (s.phase === 'warten') s.phase = 'abfrage'; };
    const auswerten = () => { if (!spiel || spiel.phase !== 'abfrage') return; const ziel = new Set(spiel.ziele.map(z => z[1])), tr = [...spiel.gew].filter(w => ziel.has(w)).length, fe = [...spiel.gew].filter(w => !ziel.has(w)).length;
      ergebnisse.push({ bed, n: anzahl, treffer: tr, fehler: fe }); spiel.phase = 'ergebnis'; spiel.tr = tr; spiel.fe = fe; v.aktualisiere(); };
    const kartenLayout = (n, x0, y0, AW, AH) => { const cols = Math.max(1, Math.ceil(Math.sqrt(n * AW / AH))), rows = Math.ceil(n / cols), g = Math.min(AW / cols, AH / rows), sz = g * .86;
      return i => ({ x: x0 + (AW - cols * g) / 2 + (i % cols) * g + (g - sz) / 2, y: y0 + (AH - rows * g) / 2 + Math.floor(i / cols) * g + (g - sz) / 2, s: sz }); };
    const kachel = (x, y, s, e, w, opt = {}) => { c.save(); c.globalAlpha = opt.al == null ? 1 : opt.al; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
      c.fillStyle = opt.grau ? M.farbe('field') : M.farbe('surface2'); /* Kachel im Labor-Look (surface2) */ L.rr(c, x, y, s, s, s * .14); c.fill(); c.restore();
      c.save(); c.globalAlpha = opt.al == null ? 1 : opt.al; if (opt.rand) { c.strokeStyle = opt.rand; c.lineWidth = Math.max(3, s * .05); if (opt.strich) c.setLineDash([6, 4]); L.rr(c, x, y, s, s, s * .14); c.stroke(); c.setLineDash([]); }
      c.textAlign = 'center'; const eb = emojiBild(e, Math.round(s * .46)); c.drawImage(eb, x + s / 2 - eb.w / 2, y + s * .58 - eb.h * .72, eb.w, eb.h);
      c.font = fnt(Math.max(12, s * .14), 700); c.fillStyle = M.farbe('text'); c.fillText(w, x + s / 2, y + s * .86);
      if (opt.balken != null) { c.fillStyle = 'rgba(15,23,42,.2)'; L.rr(c, x + s * .1, y + s * .92, s * .8, s * .05, 2); c.fill(); c.fillStyle = opt.balken > .5 ? '#22c55e' : opt.balken > .25 ? '#f59e0b' : '#ef4444'; L.rr(c, x + s * .1, y + s * .92, s * .8 * L.clamp(opt.balken, 0, 1), s * .05, 2); c.fill(); }
      if (opt.marke) { c.fillStyle = '#0f172a'; c.beginPath(); c.arc(x + s * .86, y + s * .14, s * .12, 0, 7); c.fill(); c.fillStyle = '#fde047'; c.font = fnt(s * .13, 700); c.fillText(opt.marke, x + s * .86, y + s * .19); }
      c.restore(); };
    v.zeiger(C.cv, { down: p => { const hit = treffer.slice().reverse().find(t => p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h); if (!hit) return; hit.fn(); v.aktualisiere(); } });
    const pfeilChip = (x, y, text, farbe, fs, p) => { c.save(); if (p > 0) { c.shadowColor = farbe; c.shadowBlur = 25 * p; } schild(c, x, y, text, farbe, fs, 'center'); c.restore(); };

    v.loop(dt => { const T = treffer = [], W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 50, 15, 18); puls = puls.map(x => Math.max(0, x - dt * 1.2));
      c.clearRect(0, 0, W, H); hgBlau(c, W, H); /* Labor-Look T3 statt Violett-Verlauf */
      if (modus === 'modell') { const Ly = lay(), d = dt * raffer;
        if (strom) { naechste -= dt; if (naechste <= 0) { naechste = 1.7; neuerEindruck(); } }
        uk.forEach(it => { it.t += dt; }); uk = uk.filter(it => { if (it.t > 2.6) { weg.push({ ...it, t: 0 }); stat.ukVerloren++; return false; } return true; });
        kz.forEach(it => { it.s -= d / 20; }); kz = kz.filter(it => { if (it.s <= 0) { weg.push({ ...it, t: 0 }); stat.verblasst++; return false; } return true; });
        lz.forEach(it => { it.s *= Math.pow(.5, d / it.hz); });
        weg.forEach(it => { it.t += dt; }); weg = weg.filter(it => it.t < 6).slice(-12);
        // Speicherkästen
        SPEICHER.forEach(([name, dauer, kap, farbe], i) => { const [x, y, w, hh] = Ly.box(i);
          M.karte(c, x, y, w, hh, { farbe: kat(farbe) }); /* Speicher = Karte mit Farbstreifen (statt greller Vollrand) */
          c.fillStyle = kat(farbe); c.font = fnt(fs * 1.12, 700); c.textAlign = 'center'; umbrechen(c, name.replace('-', ''), w - 16).forEach((z, j) => c.fillText(z, x + w / 2, y + fs * 1.6 + j * fs * 1.2));
          c.fillStyle = M.farbe('muted'); c.font = fnt(fs * .8); c.fillText('⏱ ' + dauer, x + w / 2, y + fs * 3.2); c.fillText('📦 ' + kap, x + w / 2, y + fs * 4.25); });
        const area = i => { const [x, y, w, hh] = Ly.box(i); return [x + 8, y + fs * 5.5, w - 16, hh - fs * 5.5 - 8]; };
        const lagere = (liste, i, cols, rows) => { const [x, y, w, hh] = area(i), g = Math.min(w / cols, hh / rows), s = g * .88;
          liste.forEach((it, n) => { const tx = x + (w - cols * g) / 2 + (n % cols) * g + (g - s) / 2, ty = y + Math.floor(n / cols) * g + (g - s) / 2; if (it.x == null) { it.x = tx; it.y = ty; } it.x += (tx - it.x) * Math.min(1, dt * 7); it.y += (ty - it.y) * Math.min(1, dt * 7); it.sz = s; }); };
        lagere(uk, 0, 1, 4); lagere(kz, 1, 2, 4); lagere(lz, 2, lz.length > 15 ? 4 : 3, lz.length > 15 ? 6 : 5);
        uk.forEach(it => { const al = 1 - Math.max(0, it.t - 1.2) / 1.4; kachel(it.x, it.y, it.sz, it.e, it.w, { al, rand: '#38bdf8' }); T.push({ x: it.x, y: it.y, w: it.sz, h: it.sz, fn: () => insKZ(it) }); });
        kz.forEach(it => { kachel(it.x, it.y, it.sz, it.e, it.w, { al: .35 + it.s * .65, balken: it.s, marke: it.wdh ? it.wdh + '×' : null, rand: '#facc15' }); T.push({ x: it.x, y: it.y, w: it.sz, h: it.sz, fn: () => wiederhole(it) }); });
        lz.forEach(it => { kachel(it.x, it.y, it.sz, it.e, it.w, { al: .3 + it.s * .7, balken: it.s, rand: it.s < .3 ? '#64748b' : '#4ade80', strich: it.s < .3 }); T.push({ x: it.x, y: it.y, w: it.sz, h: it.sz, fn: () => abrufen(it) }); });
        // Übergänge
        const [b0x, , b0w] = Ly.box(0), [b1x, , b1w] = Ly.box(1), my = Ly.top + Ly.bh * .5;
        pfeilChip(b0x + b0w + Ly.gap / 2, my - fs * 1.2, '➜ Aufmerksamkeit', '#38bdf8', fs * .8, puls[0]);
        pfeilChip(b1x + b1w + Ly.gap / 2, my - fs * 1.2, '➜ Wiederholen, Üben', '#facc15', fs * .8, puls[1]);
        pfeilChip(b1x + b1w + Ly.gap / 2, my + fs * 1.2, '⟵ Abrufen', '#4ade80', fs * .8, puls[2]);
        // Vergessen
        c.fillStyle = M.alpha(M.farbe('surface'), .75); L.rr(c, Ly.gap, Ly.vy, W - Ly.gap * 2, Ly.vh, 14); c.fill(); c.strokeStyle = M.farbe('field'); c.setLineDash([6, 5]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
        c.fillStyle = M.farbe('muted'); c.font = fnt(fs * .9, 700); c.textAlign = 'left'; c.fillText('🌫 Vergessen', Ly.gap + 12, Ly.vy + fs * 1.4);
        c.font = fnt(fs * .8); c.fillText(`nicht beachtet: ${stat.ukVerloren} · verdrängt: ${stat.verdraengt} · verblasst: ${stat.verblasst} · ins Langzeitgedächtnis: ${stat.insLZ}`, Ly.gap + 12, Ly.vy + fs * 2.6);
        const vs = Math.min(Ly.vh * .62, 60); weg.slice(-10).forEach((it, n) => { kachel(W - Ly.gap - 12 - (n + 1) * (vs + 6), Ly.vy + Ly.vh - vs - 6 + Math.min(1, it.t) * 2, vs, it.e, it.w, { al: Math.max(0, .55 - it.t * .09), grau: true }); });
        if (!strom && !uk.length && !kz.length && !lz.length) { M.text(c, 'Starte rechts „▶ Sinneseindrücke“. Tippe Bilder an, um sie zu beachten oder zu wiederholen.', W / 2, Ly.top + Ly.bh * .92, { stufe: 'status', al: 'center', halo: true, k: fs / 15 }); c.textAlign = 'center'; }
        return; }
      // ---------- Merkspiel ----------
      const s = spiel, top = fs * 5.2;
      // Modellstreifen oben
      const aktivI = !s ? -1 : s.phase === 'zeigen' ? 0 : s.phase === 'abfrage' || s.phase === 'ergebnis' ? 2 : 1;
      const hinweis = !s ? 'Stelle rechts die Bedingung ein und starte eine Runde.' : s.phase === 'zeigen' ? (s.runde === 2 ? 'Zweites Ansehen: Wiederholung hilft beim Einspeichern ins Langzeitgedächtnis.' : 'Präge dir alle Bilder ein! Was du beachtest, gelangt ins Kurzzeitgedächtnis.') : s.phase === 'pause' ? 'Kurze Pause …' : s.phase === 'warten' ? (bed === 'ablenkung' ? 'Rechne! Neue Inhalte im Kurzzeitgedächtnis verdrängen die Bilder.' : 'Warten: Ohne Wiederholen verblassen Inhalte im Kurzzeitgedächtnis.') : s.phase === 'abfrage' ? 'Abrufen: Tippe alle Bilder an, die du gesehen hast, dann auf „✓ Fertig“.' : `Ergebnis: ${s.tr} von ${s.ziele.length} richtig erkannt, ${s.fe} falsch gewählt.`;
      const sw = (W - 48) / 3; SPEICHER.forEach(([name, , , farbe], i) => { const x = 12 + i * (sw + 12); M.karte(c, x, 10, sw, fs * 2, { aktiv: i === aktivI, farbe: kat(farbe), streifen: i === aktivI, r: 10 }); c.fillStyle = i === aktivI ? M.farbe('text') : M.farbe('muted'); c.font = fnt(fs * .85, 700); c.textAlign = 'center'; c.fillText(name.replace('-', ''), x + sw / 2, 10 + fs * 1.35); });
      c.fillStyle = M.farbe('text'); c.font = fnt(fs * .95); c.textAlign = 'center'; umbrechen(c, hinweis, W - 40).slice(0, 2).forEach((z, i) => c.fillText(z, W / 2, 10 + fs * 3.3 + i * fs * 1.2));
      const AW = W - 24, AH = H - top - fs * 4;
      if (!s) { c.fillStyle = M.farbe('muted'); c.font = fnt(fs * 1.1); c.fillText('🎮 Merkspiel: ' + anzahl + ' Bilder · ' + BEDINGUNG[bed], W / 2, top + AH / 2); return; }
      s.t += dt;
      if ((s.phase === 'zeigen' || s.phase === 'pause' || s.phase === 'warten') && s.t >= s.dauer) spielWeiter();
      const balken = (q, farbe) => { c.fillStyle = 'rgba(148,163,184,.25)'; L.rr(c, 12, H - fs * 2.2, W - 24, fs * .9, fs * .45); c.fill(); c.fillStyle = farbe; L.rr(c, 12, H - fs * 2.2, (W - 24) * L.clamp(q, 0, 1), fs * .9, fs * .45); c.fill(); };
      if (s.phase === 'zeigen') { const P = kartenLayout(s.ziele.length, 12, top, AW, AH); s.ziele.forEach(([e, w], i) => { const q = P(i); kachel(q.x, q.y, q.s, e, w, { al: Math.min(1, s.t * 3) }); }); balken(1 - s.t / s.dauer, '#38bdf8'); }
      else if (s.phase === 'pause') { c.fillStyle = M.farbe('muted'); c.font = fnt(fs * 1.4, 700); c.fillText('…', W / 2, top + AH / 2); }
      else if (s.phase === 'warten') { balken(1 - s.t / s.dauer, '#facc15'); c.fillStyle = M.hd('#a16207', '#fde68a'); c.font = fnt(fs * 3, 700); c.fillText(Math.ceil(s.dauer - s.t) + ' s', W / 2, top + AH * .28);
        if (bed === 'ablenkung') { const A = s.aufg; c.fillStyle = M.farbe('text'); c.font = fnt(fs * 2.2, 700); c.fillText(A.text, W / 2, top + AH * .5); const bw = Math.min(160, W * .2), bh = fs * 3;
          A.opts.forEach((o, i) => { const x = W / 2 + (i - 1) * (bw + 16) - bw / 2, y = top + AH * .62; M.knopf(c, x, y, bw, bh, '', {}); c.fillStyle = M.farbe('text'); c.font = fnt(fs * 1.6, 700); c.textAlign = 'center'; c.fillText(String(o), x + bw / 2, y + bh * .66); /* Antwort-Knopf wie .knopf */
            T.push({ x, y, w: bw, h: bh, fn: () => { if (o === A.r) s.rechnen++; s.aufg = rechenAufgabe(); } }); });
          c.fillStyle = M.farbe('muted'); c.font = fnt(fs); c.fillText('richtig gerechnet: ' + s.rechnen, W / 2, top + AH * .62 + bh + fs * 2); }
        else { c.fillStyle = M.farbe('muted'); c.font = fnt(fs * 1.1); c.fillText('Schau weg vom Bildschirm und warte …', W / 2, top + AH * .5); } }
      else { const P = kartenLayout(s.karten.length, 12, top, AW, AH - fs * 3.4), ziel = new Set(s.ziele.map(z => z[1]));
        s.karten.forEach(([e, w], i) => { const q = P(i), gw = s.gew.has(w), erg = s.phase === 'ergebnis';
          const rand = erg ? (gw && ziel.has(w) ? '#22c55e' : gw ? '#ef4444' : ziel.has(w) ? '#f59e0b' : null) : gw ? '#38bdf8' : null;
          kachel(q.x, q.y, q.s, e, w, { rand, strich: erg && !gw && ziel.has(w), al: erg && !gw && !ziel.has(w) ? .45 : 1, marke: erg ? (gw && ziel.has(w) ? '✓' : gw ? '✗' : null) : null });
          if (!erg) T.push({ x: q.x, y: q.y, w: q.s, h: q.s, fn: () => { if (s.gew.has(w)) s.gew.delete(w); else s.gew.add(w); } }); });
        const bw = Math.min(260, W * .4), bh = fs * 2.4, bx = W / 2 - bw / 2, by = H - bh - fs * .8; M.knopf(c, bx, by, bw, bh, '', { aktiv: true }); c.textAlign = 'center'; /* Hauptknopf in Fachfarbe */
        c.fillStyle = '#fff'; c.font = fnt(fs * 1.1, 700); c.fillText(s.phase === 'abfrage' ? '✓ Fertig (' + s.gew.size + ' gewählt)' : '↻ Neue Runde', W / 2, by + bh * .66);
        T.push({ x: bx, y: by, w: bw, h: bh, fn: () => { if (s.phase === 'abfrage') auswerten(); else spielStart(); } });
        if (s.phase === 'ergebnis') { c.font = fnt(fs * .85); c.fillStyle = M.farbe('muted'); c.fillText('grün = richtig erkannt · rot = falsch gewählt · orange gestrichelt = übersehen', W / 2, by - fs * .6); } }
    });
    // ---------- Bedienung ----------
    const stromK = v.knopf('▶ Sinneseindrücke starten', () => { strom = !strom; naechste = 0; stromK.textContent = strom ? '⏸ Sinneseindrücke anhalten' : '▶ Sinneseindrücke starten'; }, 'prim');
    const bereichM = h('div', {}, v.titel('Modell erkunden'), stromK, v.text('Bilder erscheinen kurz im Ultrakurzzeitgedächtnis. Antippen = beachten (→ Kurzzeitgedächtnis). Im Kurzzeitgedächtnis antippen = wiederholen; nach 3 Wiederholungen → Langzeitgedächtnis. Im Langzeitgedächtnis antippen = abrufen, das festigt.'),
      v.slider({ label: 'Zeitraffer für das Vergessen', min: 1, max: 10, step: 1, wert: 1, format: x => x + '×', onInput: x => { raffer = x; } }),
      v.knopf('Alles leeren', () => { uk = []; kz = []; lz = []; weg = []; }));
    const wAnz = v.wahl([[6, '6'], [10, '10'], [14, '14']], anzahl, w => { anzahl = w; }), wBed = v.wahl(Object.entries(BEDINGUNG), bed, w => { bed = w; });
    const bereichS = h('div', {}, v.titel('Merkspiel (Selbsttest)'), v.text('Anzahl der Bilder:'), wAnz, v.text('Bedingung:'), wBed,
      h('div', { class: 'reihe' }, v.knopf('▶ Runde starten', () => spielStart(), 'prim'), v.knopf('✓ Fertig', () => auswerten())));
    const zeigeBereich = () => { bereichM.style.display = modus === 'modell' ? '' : 'none'; bereichS.style.display = modus === 'spiel' ? '' : 'none'; };
    const wM = v.wahl([['modell', '🧠 Modell erkunden'], ['spiel', '🎮 Merkspiel']], modus, w => { modus = w; zeigeBereich(); });
    v.regler.append(v.titel('Modus'), wM, bereichM, bereichS,
      v.text('Achtung Modell: Das Gedächtnis besteht nicht aus drei „Kästen“. Erinnerungen beruhen auf veränderten Verbindungen zwischen vielen Nervenzellen im Gehirn.'));
    zeigeBereich();
    const hat = b => ergebnisse.some(e => e.bed === b);
    v.schritte([
      { text: 'Starte die <b>Sinneseindrücke</b> und tippe nichts an. Was passiert mit den Bildern im Ultrakurzzeitgedächtnis?', ziel: '3 Bilder unbeachtet verschwinden lassen.', pruef: () => stat.ukVerloren >= 3 },
      { text: 'Tippe Bilder an (<b>Aufmerksamkeit</b>), bis das Kurzzeitgedächtnis voll ist. Was geschieht mit dem achten Bild?', ziel: 'Ein Bild wird verdrängt.', pruef: () => stat.verdraengt >= 1, tipp: 'Das Kurzzeitgedächtnis fasst nur etwa 7 Einheiten.' },
      { text: 'Halte Bilder durch <b>Wiederholen</b> fest (im Kurzzeitgedächtnis antippen), bis 3 im Langzeitgedächtnis sind.', ziel: '3 Bilder im Langzeitgedächtnis.', pruef: () => stat.insLZ >= 3 },
      { text: 'Stelle den <b>Zeitraffer</b> hoch und beobachte das Vergessen. <b>Rufe</b> ein Bild im Langzeitgedächtnis ab. Was bewirkt das Abrufen?', ziel: 'Ein Bild abrufen.', pruef: () => stat.abgerufen >= 1 },
      { text: '<b>Merkspiel:</b> Spiele je eine Runde „sofort abfragen“ und „15 s Ablenkung“. Wann behältst du mehr?', ziel: 'Beide Bedingungen spielen.', pruef: () => hat('sofort') && hat('ablenkung') },
      { text: 'Spiele „zweimal ansehen + 15 s warten“. Vergleiche mit „15 s warten“ oder „Ablenkung“.', ziel: 'Bedingung mit Wiederholung spielen.', pruef: () => hat('wdh') },
      { text: 'Öffne die <b>📊 Auswertung</b> und leite Lerntipps ab.' }]);
    v.live = true;
    v.auswertung(() => { const out = [];
      if (ergebnisse.length) { out.push(v.tabelle(['Nr.', 'Bedingung', 'Bilder', 'richtig erkannt', 'falsch gewählt', 'Anteil'], ergebnisse.map((e, i) => [i + 1, BEDINGUNG[e.bed], e.n, e.treffer, e.fehler, Math.round(e.treffer / e.n * 100) + ' %'])));
        const reihen = Object.keys(BEDINGUNG).filter(hat).map(b => [BEDINGUNG[b], Math.round(mittel(ergebnisse.filter(e => e.bed === b).map(e => e.treffer / e.n * 100))) + ' %']); out.push(v.tabelle(['Bedingung', 'Mittelwert richtig'], reihen)); }
      else out.push(v.text('Noch keine Merkspiel-Runden gespielt.'));
      out.push(v.tabelle(['Speicher', 'Dauer', 'Kapazität', 'weiter durch'], [['Ultrakurzzeitgedächtnis', SPEICHER[0][1], SPEICHER[0][2], 'Aufmerksamkeit'], ['Kurzzeitgedächtnis (Arbeitsgedächtnis)', SPEICHER[1][1], 'etwa 7 (± 2) Einheiten', 'Wiederholen, Üben, Verknüpfen'], ['Langzeitgedächtnis', SPEICHER[2][1], SPEICHER[2][2], 'Abrufen (Erinnern)']]),
        v.tabelle(['im Modell', 'beobachtet'], [['nicht beachtet (aus dem UKZG)', stat.ukVerloren], ['verdrängt (KZG voll)', stat.verdraengt], ['verblasst (KZG)', stat.verblasst], ['ins Langzeitgedächtnis', stat.insLZ], ['abgerufen', stat.abgerufen]]),
        v.merke('Mehrspeichermodell:', 'Informationen durchlaufen im Modell drei Speicher. Nur was beachtet wird, kommt ins Kurzzeitgedächtnis; nur was wiederholt, geübt oder mit Bekanntem verknüpft wird, gelangt ins Langzeitgedächtnis.'),
        v.merke('Lerntipps:', 'In mehreren kurzen Abständen wiederholen statt einmal lange; mit Bekanntem verknüpfen; mit mehreren Sinnen lernen; Ablenkung vermeiden; Pausen und Schlaf helfen beim Festigen.'),
        v.merke('Modellcharakter:', 'Das Modell vereinfacht stark. Die Zeiten und die Zahl 7 sind grobe Richtwerte. Im Gehirn gibt es keine getrennten Kästen; Lernen verändert die Verbindungen (Synapsen) zwischen Nervenzellen.'));
      return out; });
    v.intern = { neuerEindruck, insKZ: n => uk[n] && insKZ(uk[n]), wiederhole: n => kz[n] && wiederhole(kz[n]), abrufen: n => lz[n] && abrufen(lz[n]), spielStart, spielWeiter, auswerten,
      setze: o => { if (o.modus) { modus = o.modus; wM.setze(o.modus); zeigeBereich(); } if (o.bed) { bed = o.bed; wBed.setze(o.bed); } if (o.anzahl) { anzahl = o.anzahl; wAnz.setze(o.anzahl); } if (o.raffer) raffer = o.raffer; if (o.strom != null) strom = o.strom; if (o.waehle && spiel) spiel.ziele.slice(0, o.waehle).forEach(z => spiel.gew.add(z[1])); },
      zustand: () => ({ uk: uk.length, kz: kz.length, lz: lz.length, stat, ergebnisse, phase: spiel && spiel.phase }) };
  }
});
})();
