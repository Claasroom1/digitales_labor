// Digitales Labor – Chemie 4: Moleküle bauen (Lewis-Formel, EPA-Modell, Polarität), Reaktionsgleichungen ausgleichen, Konzentration und Sättigung
// Eigene Umsetzungen zu Themen, die es auch als PhET-Simulation gibt – Zeichnungen, Texte und Abläufe sind selbst entworfen.
// Ergänzt chemie2.js/chemie3.js (Atombau, Isotope, Atommodelle) und chemie.js (Teilchenmodell, Titration, Reaktionsgeschwindigkeit).
(function () {
'use strict';
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const skal = C => L.clamp(Math.min(C.w / 1050, C.h / 640), .62, 1.7);
const schrift = (c, px, gew) => { c.font = (gew || 600) + ' ' + Math.max(9, Math.round(px)) + 'px Segoe UI, sans-serif'; };
// eigener Zeilenumbruch für Canvas-Text; liefert die y-Position nach der letzten Zeile
const umbruch = (c, text, x, y, maxB, zh) => { let zeile = '';
  for (const wort of String(text).split(' ')) { const t = zeile ? zeile + ' ' + wort : wort; if (zeile && c.measureText(t).width > maxB) { c.fillText(zeile, x, y); y += zh; zeile = wort; } else zeile = t; }
  if (zeile) { c.fillText(zeile, x, y); y += zh; } return y; };
const kugel = (c, x, y, r, hell, dunkel) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, hell); g.addColorStop(1, dunkel); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const karte = (c, x, y, w, hh) => M.karte(c, x, y, w, hh, { streifen: false }); /* gemeinsame Karte (Labor-Look) */
const kachel = (c, x, y, w, hh) => { L.rr(c, x, y, w, hh, 10); c.fillStyle = M.farbe('surface2'); c.fill(); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke(); };
const mitte = (c, t, x, y) => { c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
const raum = (c, W, H) => M.schemaFlaeche(c, W, H, { ton: 'che' }); /* Bühnentyp T3 */
const tief = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const ff = s => String(s).replace(/\d+/g, m => tief(m)); // Formel mit tiefgestellten Indizes
const wdiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const rad = g => g * Math.PI / 180;
const pille = (c, x, y, txt, bg, fg, px) => M.schild(c, txt, x, y, { al: 'center', farbe: bg, k: Math.max(12, px) / 14 }); /* Hinweis-Schild mit Farbrand statt vollfarbiger Pille */
// Ein-/Aus-Schalter für den Reglerbereich
const schalter = (v, txt, get, set) => { const b = h('button', { class: 'knopf' }); const zeige = () => { b.className = 'knopf' + (get() ? ' prim' : ''); b.textContent = (get() ? '☑ ' : '☐ ') + txt; };
  b.addEventListener('click', () => { set(!get()); zeige(); v.aktualisiere(); }); zeige(); b.zeige = zeige; return b; };

// Elemente: Farben (angelehnt an die übliche Kugelmodell-Farbgebung), relative Größe, Bindigkeit, Außenelektronen, Elektronegativität (Pauling)
const EL = {
  H: { name: 'Wasserstoff', f: ['#ffffff', '#94a3b8'], t: '#334155', r: .62, bind: 1, ve: 1, en: 2.20 },
  C: { name: 'Kohlenstoff', f: ['#9ca3af', '#1f2937'], t: '#fff', r: .9, bind: 4, ve: 4, en: 2.55 },
  N: { name: 'Stickstoff', f: ['#bfdbfe', '#1d4ed8'], t: '#fff', r: .88, bind: 3, ve: 5, en: 3.04 },
  O: { name: 'Sauerstoff', f: ['#fecaca', '#dc2626'], t: '#fff', r: .86, bind: 2, ve: 6, en: 3.44 },
  Cl: { name: 'Chlor', f: ['#bbf7d0', '#16a34a'], t: '#fff', r: 1, bind: 1, ve: 7, en: 3.16 },
  F: { name: 'Fluor', f: ['#ecfccb', '#65a30d'], t: '#1f2937', r: .76, bind: 1, ve: 7, en: 3.98 },
  B: { name: 'Bor', f: ['#fed7aa', '#ea580c'], t: '#fff', r: .86, bind: 3, ve: 3, en: 2.04 },
  Mg: { name: 'Magnesium', f: ['#f8fafc', '#64748b'], t: '#1f2937', r: 1.1 },
  Na: { name: 'Natrium', f: ['#e9d5ff', '#7e22ce'], t: '#fff', r: 1.15 },
  Fe: { name: 'Eisen', f: ['#fdba74', '#9a3412'], t: '#fff', r: 1.05 },
  Al: { name: 'Aluminium', f: ['#f5e1e1', '#9f8585'], t: '#1f2937', r: 1.05 },
  Cu: { name: 'Kupfer', f: ['#fde68a', '#b45309'], t: '#fff', r: 1.05 },
  Zn: { name: 'Zink', f: ['#c7d2fe', '#4f46e5'], t: '#fff', r: 1.05 },
  P: { name: 'Phosphor', f: ['#fed7aa', '#c2410c'], t: '#fff', r: 1.0 },
  Ca: { name: 'Calcium', f: ['#d9f99d', '#4d7c0f'], t: '#fff', r: 1.15 }
};
const atomKugel = (c, x, y, r, el, txt = true) => { const E = EL[el]; kugel(c, x, y, r, E.f[0], E.f[1]); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  if (txt && r >= 8) { c.fillStyle = E.t; schrift(c, r * (el.length > 1 ? .8 : .98), 800); c.textAlign = 'center'; mitte(c, el, x, y + r * .05); } };

// =====================================================================
// 1) Moleküle bauen: Bindigkeit, Mehrfachbindungen, Lewis-Formel; Molekülgeometrie nach dem EPA-Modell (VSEPR), Polarität
// Erkennen: Zusammenhangskomponenten → Summenformel; Struktur über verfeinerte Atom-Kennzahlen (Morgan-Verfahren)
// =====================================================================
const KENN = new Map(), kid = s => { if (!KENN.has(s)) KENN.set(s, KENN.size); return KENN.get(s); };
const signatur = (els, bonds) => { const nb = els.map(() => []); bonds.forEach(([i, j, n]) => { nb[i].push([j, n]); nb[j].push([i, n]); });
  let lab = els.map(e => kid(e));
  for (let it = 0; it < 5; it++) lab = els.map((e, i) => kid(lab[i] + '|' + nb[i].map(([j, n]) => n + ':' + lab[j]).sort().join(',')));
  return els.length + '#' + lab.slice().sort((a, b) => a - b).join('.'); };
const MOL = [
  ['h2', 'Wasserstoff', 'H₂', '', 'H H', '0-1', 'Leichtestes Gas. Verbrennt mit Sauerstoff zu Wasser (Knallgas).'],
  ['o2', 'Sauerstoff', 'O₂', '', 'O O', '0=1', 'Doppelbindung. 21 % der Luft – nötig für Atmung und Verbrennung.'],
  ['n2', 'Stickstoff', 'N₂', '', 'N N', '0#1', 'Dreifachbindung – sehr stabil und reaktionsträge. 78 % der Luft.'],
  ['cl2', 'Chlor', 'Cl₂', '', 'Cl Cl', '0-1', 'Gelbgrünes, giftiges Gas.'],
  ['hcl', 'Chlorwasserstoff', 'HCl', '', 'H Cl', '0-1', 'Stechend riechendes Gas. In Wasser gelöst: Salzsäure.', 'hcl'],
  ['h2o', 'Wasser', 'H₂O', '', 'O H H', '0-1,0-2', 'Gewinkeltes, polares Molekül.', 'h2o'],
  ['h2o2', 'Wasserstoffperoxid', 'H₂O₂', 'HO–OH', 'O O H H', '0-1,0-2,1-3', 'Bleich- und Desinfektionsmittel; zerfällt zu Wasser und Sauerstoff.'],
  ['nh3', 'Ammoniak', 'NH₃', '', 'N H H H', '0-1,0-2,0-3', 'Stechend riechendes Gas; Grundstoff für Dünger.', 'nh3'],
  ['n2h4', 'Hydrazin', 'N₂H₄', 'H₂N–NH₂', 'N N H H H H', '0-1,0-2,0-3,1-4,1-5', 'Giftig; wird als Raketentreibstoff genutzt.'],
  ['ch4', 'Methan', 'CH₄', '', 'C H H H H', '0-1,0-2,0-3,0-4', 'Hauptbestandteil von Erdgas; Treibhausgas.', 'ch4'],
  ['co2', 'Kohlenstoffdioxid', 'CO₂', 'O=C=O', 'C O O', '0=1,0=2', 'Entsteht bei Verbrennung und Atmung; Treibhausgas.', 'co2'],
  ['hcn', 'Cyanwasserstoff (Blausäure)', 'HCN', 'H–C≡N', 'C H N', '0-1,0#2', 'Sehr giftig, riecht nach Bittermandeln.', 'hcn'],
  ['ch2o', 'Methanal (Formaldehyd)', 'CH₂O', 'HCHO', 'C O H H', '0=1,0-2,0-3', 'Stechend riechend und giftig; Desinfektionsmittel.', 'ch2o'],
  ['ch3oh', 'Methanol', 'CH₄O', 'CH₃–OH', 'C O H H H H', '0-1,0-2,0-3,0-4,1-5', 'Giftiger Alkohol.'],
  ['c2h6', 'Ethan', 'C₂H₆', 'CH₃–CH₃', 'C C H H H H H H', '0-1,0-2,0-3,0-4,1-5,1-6,1-7', 'Bestandteil von Erdgas.'],
  ['c2h4', 'Ethen', 'C₂H₄', 'CH₂=CH₂', 'C C H H H H', '0=1,0-2,0-3,1-4,1-5', 'C=C-Doppelbindung. Lässt Früchte reifen; Ausgangsstoff für Polyethen (PE).'],
  ['c2h2', 'Ethin (Acetylen)', 'C₂H₂', 'HC≡CH', 'C C H H', '0#1,0-2,1-3', 'Schweißgas – brennt mit sehr heißer Flamme.'],
  ['ethanol', 'Ethanol', 'C₂H₆O', 'CH₃–CH₂–OH', 'C C O H H H H H H', '0-1,1-2,0-3,0-4,0-5,1-6,1-7,2-8', 'Trinkalkohol; Lösemittel und Brennstoff (Brennspiritus).'],
  ['dme', 'Dimethylether', 'C₂H₆O', 'CH₃–O–CH₃', 'C O C H H H H H H', '0-1,1-2,0-3,0-4,0-5,2-6,2-7,2-8', 'Gleiche Summenformel wie Ethanol, andere Struktur: ein Isomer! Treibgas in Sprühdosen.'],
  ['ethanal', 'Ethanal (Acetaldehyd)', 'C₂H₄O', 'CH₃–CHO', 'C C O H H H H', '0-1,1=2,0-3,0-4,0-5,1-6', 'Entsteht im Körper beim Abbau von Alkohol.'],
  ['ch3cl', 'Chlormethan', 'CH₃Cl', '', 'C Cl H H H', '0-1,0-2,0-3,0-4', 'Ein Wasserstoffatom von Methan ist durch Chlor ersetzt.', 'ch3cl'],
  ['ch2cl2', 'Dichlormethan', 'CH₂Cl₂', '', 'C Cl Cl H H', '0-1,0-2,0-3,0-4', 'Lösemittel, z. B. in Abbeizmitteln.'],
  ['chcl3', 'Trichlormethan (Chloroform)', 'CHCl₃', '', 'C Cl Cl Cl H', '0-1,0-2,0-3,0-4', 'Früher als Narkosemittel verwendet.'],
  ['ccl4', 'Tetrachlormethan', 'CCl₄', '', 'C Cl Cl Cl Cl', '0-1,0-2,0-3,0-4', 'Giftig; früher Lösemittel und Löschmittel.', 'ccl4'],
  ['hocl', 'Hypochlorige Säure', 'HClO', 'H–O–Cl', 'O H Cl', '0-1,0-2', 'Wirkt desinfizierend – entsteht z. B. im Schwimmbad aus Chlor und Wasser.'],
  ['c3h8', 'Propan', 'C₃H₈', 'CH₃–CH₂–CH₃', 'C C C H H H H H H H H', '0-1,1-2,0-3,0-4,0-5,1-6,1-7,2-8,2-9,2-10', 'Flüssiggas für Campingkocher und Gasgrill.'],
  ['hcooh', 'Methansäure (Ameisensäure)', 'CH₂O₂', 'HCOOH', 'C O O H H', '0=1,0-2,0-3,2-4', 'Im Gift von Ameisen und Brennnesseln.'],
  ['essig', 'Ethansäure (Essigsäure)', 'C₂H₄O₂', 'CH₃–COOH', 'C C O O H H H H', '0-1,1=2,1-3,3-4,0-5,0-6,0-7', 'Säure im Speiseessig.'],
  ['ch3nh2', 'Methanamin (Methylamin)', 'CH₅N', 'CH₃–NH₂', 'C N H H H H H', '0-1,0-2,0-3,0-4,1-5,1-6', 'Riecht fischartig.'],
  ['harnstoff', 'Harnstoff', 'CH₄N₂O', 'CO(NH₂)₂', 'C O N N H H H H', '0=1,0-2,0-3,2-4,2-5,3-6,3-7', 'Wird mit dem Urin ausgeschieden; wichtiger Dünger.']
].map(([id, name, sf, hf, a, b, info, geo]) => { const els = a.split(' '), bonds = b.split(',').map(s => { const q = s.match(/(\d+)([-=#])(\d+)/); return [+q[1], +q[3], { '-': 1, '=': 2, '#': 3 }[q[2]]]; });
  return { id, name, sf, hf, info, geo: geo || null, els, bonds, sig: signatur(els, bonds) }; });
const BEISPIELE = ['h2o', 'nh3', 'ch4', 'co2', 'c2h4', 'ethanol', 'essig'];

// --- räumliche Richtungen der Bindungen (Einheitsvektoren; y nach oben, z zum Betrachter) ---
const TET = (() => { const r = Math.sqrt(8) / 3; return [[0, 1, 0], ...[90, 210, 330].map(p => [r * Math.cos(rad(p)), -1 / 3, r * Math.sin(rad(p))])]; })();
const PYR = a => { const s2 = (1 - Math.cos(rad(a))) / 1.5, s = Math.sqrt(s2), co = Math.sqrt(1 - s2); return [90, 210, 330].map(p => [s * Math.cos(rad(p)), -co, s * Math.sin(rad(p))]); }; // drei Bindungen mit Winkel a zueinander
const GEW = a => [[-Math.sin(rad(a / 2)), -Math.cos(rad(a / 2)), 0], [Math.sin(rad(a / 2)), -Math.cos(rad(a / 2)), 0]];
const GEO = {
  ch4: { name: 'Methan', sf: 'CH₄', z: 'C', lig: ['H', 'H', 'H', 'H'], ord: [1, 1, 1, 1], dirs: TET, lp: [], form: 'tetraedrisch', winkel: [[1, 2, '109,5°']],
    warum: 'Vier bindende Elektronenpaare stoßen sich gleich stark ab. Sie zeigen in die vier Ecken eines Tetraeders.' },
  nh3: { name: 'Ammoniak', sf: 'NH₃', z: 'N', lig: ['H', 'H', 'H'], ord: [1, 1, 1], dirs: PYR(107), lp: [[0, 1, 0]], form: 'trigonal-pyramidal', winkel: [[0, 1, '107°']],
    warum: 'Drei bindende und ein freies Elektronenpaar. Das freie Paar braucht mehr Platz und drückt die N–H-Bindungen etwas zusammen: 107° statt 109,5°.' },
  h2o: { name: 'Wasser', sf: 'H₂O', z: 'O', lig: ['H', 'H'], ord: [1, 1], dirs: GEW(104.5), lp: [[0, Math.cos(rad(60)), Math.sin(rad(60))], [0, Math.cos(rad(60)), -Math.sin(rad(60))]], form: 'gewinkelt', winkel: [[0, 1, '104,5°']],
    warum: 'Zwei bindende und zwei freie Elektronenpaare. Die beiden freien Paare drücken die O–H-Bindungen noch stärker zusammen: 104,5°.' },
  co2: { name: 'Kohlenstoffdioxid', sf: 'CO₂', z: 'C', lig: ['O', 'O'], ord: [2, 2], dirs: [[-1, 0, 0], [1, 0, 0]], lp: [], form: 'linear', winkel: [[0, 1, '180°']],
    warum: 'Zwei Doppelbindungen sind zwei Elektronenpaar-Bereiche. Sie liegen sich genau gegenüber.' },
  bf3: { name: 'Bortrifluorid', sf: 'BF₃', z: 'B', lig: ['F', 'F', 'F'], ord: [1, 1, 1], dirs: [90, 210, 330].map(p => [Math.cos(rad(p)), Math.sin(rad(p)), 0]), lp: [], form: 'trigonal-planar', winkel: [[0, 1, '120°']],
    warum: 'Bor hat nur drei Außenelektronen: drei bindende Paare, kein freies Paar. Sie bilden ein gleichseitiges Dreieck. Ausnahme: Bor erreicht kein Elektronen-Oktett.' },
  hcn: { name: 'Cyanwasserstoff', sf: 'HCN', z: 'C', lig: ['H', 'N'], ord: [1, 3], dirs: [[-1, 0, 0], [1, 0, 0]], lp: [], form: 'linear', winkel: [[0, 1, '180°']],
    warum: 'Eine Einfach- und eine Dreifachbindung sind zwei Bereiche. Sie liegen sich gegenüber.' },
  ch2o: { name: 'Methanal', sf: 'CH₂O', z: 'C', lig: ['O', 'H', 'H'], ord: [2, 1, 1], dirs: [[0, 1, 0], [-Math.sin(rad(58)), -Math.cos(rad(58)), 0], [Math.sin(rad(58)), -Math.cos(rad(58)), 0]], lp: [], form: 'trigonal-planar', winkel: [[1, 2, '116°'], [0, 2, '122°']],
    warum: 'Drei Bereiche (eine Doppelbindung, zwei Einfachbindungen) liegen in einer Ebene. Die Doppelbindung braucht etwas mehr Platz: H–C–H nur 116°.' },
  ccl4: { name: 'Tetrachlormethan', sf: 'CCl₄', z: 'C', lig: ['Cl', 'Cl', 'Cl', 'Cl'], ord: [1, 1, 1, 1], dirs: TET, lp: [], form: 'tetraedrisch', winkel: [[1, 2, '109,5°']],
    warum: 'Ein Tetraeder wie Methan. Die vier C–Cl-Bindungen sind polar, aber ihre Teilladungen heben sich wegen der symmetrischen Form auf.' },
  ch3cl: { name: 'Chlormethan', sf: 'CH₃Cl', z: 'C', lig: ['Cl', 'H', 'H', 'H'], ord: [1, 1, 1, 1], dirs: TET, lp: [], form: 'tetraedrisch (leicht verzerrt)', winkel: [[1, 2, '≈ 110°']],
    warum: 'Fast ein Tetraeder. Nur die C–Cl-Bindung ist deutlich polar – darum ist das Molekül ein Dipol.' },
  hcl: { name: 'Chlorwasserstoff', sf: 'HCl', z: 'Cl', lig: ['H'], ord: [1], dirs: [[0, -1, 0]], lp: TET.slice(1).map(q => [q[0], -q[1], q[2]]), form: 'linear (zweiatomig)', winkel: [],
    warum: 'Zwei Atome liegen immer auf einer Linie. Das Chloratom hat außerdem drei freie Elektronenpaare.' }
};
const GEO_LISTE = ['ch4', 'nh3', 'h2o', 'co2', 'bf3', 'hcn', 'ch2o', 'ccl4', 'ch3cl', 'hcl'];
/* Kalottenmodell: Van-der-Waals-Radien (Bondi) und Bindungslängen in pm */
const VDW = { H: 120, C: 170, N: 155, O: 152, F: 147, Cl: 175, B: 192 };
const BL = { 'C-H': 109, 'N-H': 101, 'O-H': 96, 'C=O': 116, 'B-F': 131, 'C#N': 116, 'C-Cl': 177, 'Cl-H': 127 };
const BLAENGE = (a, b, n, id) => { const s = n === 3 ? '#' : n === 2 ? '=' : '-'; return id === 'ch2o' && s === '=' ? 121 : id === 'hcn' && b === 'H' ? 107 : BL[a + s + b] || BL[b + s + a] || 120; }; /* C=O in Methanal etwas länger als in CO₂ */
const winkelZw = (u, w) => Math.acos(L.clamp(u[0] * w[0] + u[1] * w[1] + u[2] * w[2], -1, 1)) * 180 / Math.PI;
// Dipol: Summe der Bindungsdipole (Richtung zum elektronegativeren Atom, Betrag ΔEN)
const dipol = G => { const mu = [0, 0, 0]; G.lig.forEach((l, i) => { const d = EL[l].en - EL[G.z].en; for (let q = 0; q < 3; q++) mu[q] += G.dirs[i][q] * d; }); return { mu, b: Math.hypot(...mu) }; };
const polBindung = d => d < .4 ? 'kaum polar' : d < 1.7 ? 'polar' : 'stark polar';

L.versuch({ id: 'molekuele', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '🔗', titel: 'Moleküle bauen: Lewis-Formel und Molekülgeometrie', jg: '8–10',
  kurz: 'Atome (H, C, N, O, Cl) per Ziehen verbinden – die Bindigkeit wird beachtet, Bindung antippen ergibt Doppel- und Dreifachbindungen. Fertige Moleküle werden erkannt. Räumliches Kugel-Stab-Modell nach dem EPA-Modell mit Winkeln und Teilladungen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, PAL = ['H', 'C', 'N', 'O', 'Cl'];
    let atome = [], bindungen = [], ansicht = 'bauen', darst = 'kugel', werkzeug = 'bauen', zeigeE = true, zieh = null, vorschau = null, sperre = null, zeit = 0, mols = [];
    let geoM = 'h2o', rx = -.32, ry = .55, dreh = null, autoDreh = true, zeigeLP = true, zeigeW = true, zeigePol = false, zeigeK = false, modell = 'stab';
    const gefunden = new Set(), geoGes = new Set(), polGes = new Set();
    const geo = () => { const W = C.w, H = C.h, k = skal(C), binW = 168 * k, infoW = Math.min(330 * k, W * .3); return { W, H, k, binW, infoX: W - infoW - 12, infoW, bl: 76 * k, ra: 21 * k }; };
    const binRect = i => { const G = geo(), bh = Math.min(112 * G.k, (G.H - 24) / 5); return { x: 10, y: 12 + i * bh, w: G.binW, h: bh - 8 }; };

    // --- Bindungslehre ---
    const bind = a => bindungen.reduce((s, b) => s + (b.a === a || b.b === a ? b.n : 0), 0);
    const frei = a => EL[a.el].bind - bind(a);
    const lpZahl = a => (EL[a.el].ve - EL[a.el].bind) / 2;
    const nachbarn = a => bindungen.filter(b => b.a === a || b.b === a).map(b => [b.a === a ? b.b : b.a, b.n]);
    const gebunden = (a, b) => bindungen.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    const teile = () => { const rest = new Set(atome), out = [];
      while (rest.size) { const s = rest.values().next().value, comp = [s]; rest.delete(s); for (let i = 0; i < comp.length; i++) for (const [n] of nachbarn(comp[i])) if (rest.has(n)) { rest.delete(n); comp.push(n); } out.push(comp); }
      return out; };
    const summenformel = els => { const n = {}; els.forEach(e => { n[e] = (n[e] || 0) + 1; });
      const ord = n.C ? ['C', 'H', ...Object.keys(n).filter(e => e !== 'C' && e !== 'H').sort()] : Object.keys(n).sort((a, b) => EL[a].en - EL[b].en);
      return ord.filter(e => n[e]).map(e => e + (n[e] > 1 ? tief(n[e]) : '')).join(''); };
    const analysiere = comp => { const idx = new Map(comp.map((a, i) => [a, i])), els = comp.map(a => a.el), bs = bindungen.filter(b => idx.has(b.a)).map(b => [idx.get(b.a), idx.get(b.b), b.n]);
      const fehl = comp.reduce((s, a) => s + frei(a), 0), sig = signatur(els, bs); return { comp, els, fehl, mol: fehl === 0 ? MOL.find(m => m.sig === sig) || null : null, sf: summenformel(els) }; };
    const pruefeMol = () => { mols = teile().map(analysiere); for (const m of mols) if (m.mol && !gefunden.has(m.mol.id)) { gefunden.add(m.mol.id); L.toast('Neues Molekül entdeckt: ' + m.mol.name + ' (' + m.mol.sf + ')'); } };
    // Plätze der Elektronenpaar-Bereiche um ein Atom (2D-Lewis-Formel): gleichmäßig verteilt, Nachbarn auf den nächstgelegenen Plätzen
    const slots = (a, nb) => { const lp = lpZahl(a), fr = frei(a), d = nb.length + lp + fr; if (!d) return null; const st = 2 * Math.PI / d;
      const th = nb.map(([n]) => Math.atan2(n.y - a.y, n.x - a.x)), kand = [a.phi]; th.forEach(t => { for (let j = 0; j < d; j++) kand.push(t - j * st); });
      let best = null;
      for (const phi of kand) { const offen = new Array(d).fill(true), zu = []; let cost = 0;
        th.forEach(t => { let bj = 0, bd = 9; for (let j = 0; j < d; j++) if (offen[j]) { const dd = Math.abs(wdiff(t, phi + j * st)); if (dd < bd) { bd = dd; bj = j; } } offen[bj] = false; zu.push(phi + bj * st); cost += bd * bd; });
        cost += .02 * Math.abs(wdiff(phi, a.phi)); /* träge, damit die Elektronenpaare nicht springen */
        if (!best || cost < best.cost - 1e-9) best = { cost, phi, zu, rest: offen.map((o, j) => o ? phi + j * st : null).filter(x => x != null) }; }
      a.phi = best.phi; return { zu: best.zu, rest: best.rest, lp, fr }; };
    const relax = dt => { const G = geo(), f = Math.min(1, dt * 20), bl = G.bl, x0 = G.binW + 24 + G.ra, x1 = G.infoX - 12 - G.ra, y0 = 14 + G.ra, y1 = G.H - 34 * G.k - G.ra;
      const mv = (a, dx, dy) => { if (zieh && zieh.a === a) return; a.x += dx; a.y += dy; }, laenge = n => bl * [1, 1, .9, .84][n];
      for (const b of bindungen) { const dx = b.b.x - b.a.x, dy = b.b.y - b.a.y, d = Math.hypot(dx, dy) || 1, q = (d - laenge(b.n)) / d * .5 * f; mv(b.a, dx * q, dy * q); mv(b.b, -dx * q, -dy * q); }
      for (const a of atome) { const nb = nachbarn(a); a.sl = slots(a, nb); if (nb.length < 2 || !a.sl) continue;
        nb.forEach(([n, o], i) => { const tx = a.x + Math.cos(a.sl.zu[i]) * laenge(o), ty = a.y + Math.sin(a.sl.zu[i]) * laenge(o); mv(n, (tx - n.x) * .22 * f, (ty - n.y) * .22 * f); mv(a, -(tx - n.x) * .06 * f, -(ty - n.y) * .06 * f); }); }
      for (let i = 0; i < atome.length; i++) for (let j = i + 1; j < atome.length; j++) { const a = atome[i], b = atome[j]; if ((zieh && (zieh.a === a || zieh.a === b)) || gebunden(a, b)) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, min = bl * 1.18; if (d < min) { const q = (min - d) / d * .25 * f; mv(a, -dx * q, -dy * q); mv(b, dx * q, dy * q); } }
      for (const a of atome) if (!(zieh && zieh.a === a)) { a.x = L.clamp(a.x, x0, x1); a.y = L.clamp(a.y, y0, y1); } };
    const neuesAtom = (el, x, y) => { if (atome.length >= 48) { L.toast('Die Arbeitsfläche ist voll – räume zuerst etwas ab.'); return null; } const a = { el, x, y, phi: -Math.PI / 2 }; atome.push(a); return a; };
    const entferne = a => { atome = atome.filter(x => x !== a); bindungen = bindungen.filter(b => b.a !== a && b.b !== a); };
    const verbinde = (a, b) => { bindungen.push({ a, b, n: 1 }); const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, bl = geo().bl; if (nachbarn(a).length === 1) { a.x = b.x + (a.x - b.x) / d * bl; a.y = b.y + (a.y - b.y) / d * bl; } };
    const naechster = a => { const G = geo(); let best = null, bd = G.bl * 1.6; for (const b of atome) { if (b === a || gebunden(a, b)) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd) { bd = d; best = b; } } return best; };
    const bindungTippen = b => {
      if (werkzeug === 'trennen') { bindungen.splice(bindungen.indexOf(b), 1); }
      else if (b.n < 3 && frei(b.a) > 0 && frei(b.b) > 0) b.n++;
      else if (b.n > 1) b.n = 1;
      else { const g = frei(b.a) === 0 ? b.a : b.b; L.toast(`${EL[g.el].name} (${g.el}) ist schon abgesättigt: Bindigkeit ${EL[g.el].bind}. Eine Mehrfachbindung geht hier nicht.`, 3500); }
      pruefeMol(); v.aktualisiere(); };
    const strecke = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, t = L.clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
    const atomBei = p => { const G = geo(); let best = null, bd = 1e9; for (const a of atome) { const d = Math.hypot(p.x - a.x, p.y - a.y), r = Math.max(G.ra * EL[a.el].r, 17 * G.k) + 5; if (d < r && d < bd) { bd = d; best = a; } } return best; };
    const beispiel = id => { const m = MOL.find(q => q.id === id), G = geo(); atome = []; bindungen = [];
      const cx = (G.binW + G.infoX) / 2, cy = G.H * .46, A = m.els.map(el => ({ el, x: cx, y: cy, phi: -Math.PI / 2 })), nb = m.els.map(() => []);
      m.bonds.forEach(([i, j, n]) => { nb[i].push(j); nb[j].push(i); bindungen.push({ a: A[i], b: A[j], n }); });
      const gesetzt = new Set([0]), q = [[0, null]];
      while (q.length) { const [i, w0] = q.shift(), ki = nb[i].filter(j => !gesetzt.has(j)), n = ki.length;
        ki.forEach((j, s) => { const w = w0 == null ? s * 2 * Math.PI / n : w0 + (s - (n - 1) / 2) * Math.PI / 2; A[j].x = A[i].x + Math.cos(w) * G.bl; A[j].y = A[i].y + Math.sin(w) * G.bl; gesetzt.add(j); q.push([j, w]); }); }
      atome = A; pruefeMol(); };
    const auffuellen = () => { const bl = geo().bl; let n = 0;
      for (const a of atome.slice()) { if (a.el === 'H') continue; const f = frei(a); if (!f) continue; const s = slots(a, nachbarn(a)), w = s ? s.rest.slice(s.lp).concat(s.rest.slice(0, s.lp)) : [];
        for (let i = 0; i < f; i++) { const wi = w[i] != null ? w[i] : Math.random() * 6.28, hA = neuesAtom('H', a.x + Math.cos(wi) * bl, a.y + Math.sin(wi) * bl); if (!hA) break; bindungen.push({ a, b: hA, n: 1 }); n++; } }
      if (!n) L.toast('Alle Bindungen sind schon besetzt.'); pruefeMol(); };

    v.zeiger(C.cv, {
      down: p => { if (ansicht === 'geo') { dreh = { x: p.x, y: p.y, rx, ry }; autoDreh = false; autoK && autoK.zeige(); return; }
        for (let i = 0; i < PAL.length; i++) { const r = binRect(i); if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { const a = neuesAtom(PAL[i], p.x, p.y); if (a) zieh = { a, dx: 0, dy: 0, x0: p.x, y0: p.y, bewegt: true }; return; } }
        const a = atomBei(p); if (a) { zieh = { a, dx: a.x - p.x, dy: a.y - p.y, x0: p.x, y0: p.y, bewegt: false }; return; }
        const G = geo(); for (const b of bindungen) if (strecke(p, b.a, b.b) < 12 * G.k + 4) { bindungTippen(b); return; } },
      move: p => { if (dreh) { ry = dreh.ry + (p.x - dreh.x) * .011; rx = L.clamp(dreh.rx + (p.y - dreh.y) * .011, -1.5, 1.5); return; }
        if (!zieh) return; zieh.a.x = p.x + zieh.dx; zieh.a.y = p.y + zieh.dy; if (Math.hypot(p.x - zieh.x0, p.y - zieh.y0) > 6) zieh.bewegt = true;
        const b = naechster(zieh.a); vorschau = sperre = null; if (b) { if (frei(zieh.a) > 0 && frei(b) > 0) vorschau = b; else sperre = { b, g: frei(zieh.a) === 0 ? zieh.a : b }; } },
      up: () => { if (dreh) { dreh = null; return; } if (!zieh) return; const a = zieh.a, G = geo();
        if (a.x < G.binW + 14) entferne(a); else if (vorschau) verbinde(a, vorschau);
        else if (!zieh.bewegt && werkzeug === 'trennen') bindungen = bindungen.filter(b => b.a !== a && b.b !== a);
        zieh = null; vorschau = sperre = null; pruefeMol(); v.aktualisiere(); } });

    // --- Zeichnen: Elektronen (Strich = freies Elektronenpaar, Punkt = einzelnes Elektron) ---
    const elektronen = (x, y, r, winkel, lp, fr, farbe, k) => { c.strokeStyle = c.fillStyle = farbe; c.lineWidth = 3 * k; c.lineCap = 'round';
      winkel.forEach((w, i) => { const d = r + 7 * k, px = x + Math.cos(w) * d, py = y + Math.sin(w) * d;
        if (i < lp) { const tx = -Math.sin(w) * 7.5 * k, ty = Math.cos(w) * 7.5 * k; c.beginPath(); c.moveTo(px - tx, py - ty); c.lineTo(px + tx, py + ty); c.stroke(); }
        else if (i < lp + fr) { c.beginPath(); c.arc(px, py, 3.3 * k, 0, 7); c.fill(); } });
      c.lineCap = 'butt'; };
    const linien = (x1, y1, x2, y2, n, farbe, breite, k1, k2, k) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, offs = n === 1 ? [0] : n === 2 ? [-1, 1] : [-1.6, 0, 1.6];
      c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = 'round'; offs.forEach(o => { const ox = nx * o * 4.6 * k, oy = ny * o * 4.6 * k; c.beginPath(); c.moveTo(x1 + ux * k1 + ox, y1 + uy * k1 + oy); c.lineTo(x2 - ux * k2 + ox, y2 - uy * k2 + oy); c.stroke(); }); c.lineCap = 'butt'; };
    const lewisFarbe = el => { const d = L.dunkel(); return { N: d ? '#60a5fa' : '#1d4ed8', O: d ? '#f87171' : '#dc2626', Cl: d ? '#4ade80' : '#15803d' }[el] || L.farbe('text'); };
    const lewisR = (el, k) => (el.length > 1 ? 21 : 15) * k;

    const zeichneBauen = () => { const G = geo(), { W, H, k, bl } = G, ink = L.farbe('text'), mut = L.farbe('muted'); raum(c, W, H);
      // Vorrat
      { const r0 = binRect(0), rn = binRect(PAL.length - 1); karte(c, r0.x - 6, r0.y - 6, r0.w + 12, rn.y + rn.h - r0.y + 12); } /* Vorrat als Karte mit Kacheln */
      PAL.forEach((el, i) => { const r = binRect(i), E = EL[el], ax = r.x + 34 * k, ay = r.y + r.h / 2, rr = G.ra * E.r; kachel(c, r.x, r.y, r.w, r.h);
        const lp = (E.ve - E.bind) / 2, d = lp + E.bind; atomKugel(c, ax, ay, rr, el); elektronen(ax, ay, rr, Array.from({ length: d }, (_, j) => -Math.PI / 2 + j * 2 * Math.PI / d), lp, E.bind, ink, k * .85);
        c.textAlign = 'left'; c.fillStyle = ink; schrift(c, 14 * k, 800); c.fillText(E.name, ax + 38 * k, ay - 4 * k); c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText(`${E.bind} Bindung${E.bind > 1 ? 'en' : ''}`, ax + 38 * k, ay + 14 * k); });
      // fertige Moleküle leicht hervorheben
      for (const m of mols) if (m.mol) for (const a of m.comp) M.leuchten(c, a.x, a.y, G.ra * 2.4, [74, 222, 128], .32);
      const lew = darst === 'lewis';
      for (const b of bindungen) { const r1 = lew ? lewisR(b.a.el, k) : 0, r2 = lew ? lewisR(b.b.el, k) : 0; linien(b.a.x, b.a.y, b.b.x, b.b.y, b.n, lew ? ink : (L.dunkel() ? '#cbd5e1' : '#334155'), lew ? 3.2 * k : 4.2 * k, r1, r2, k); }
      if (zieh && vorschau) { c.setLineDash([7, 6]); linien(zieh.a.x, zieh.a.y, vorschau.x, vorschau.y, 1, L.farbe('gut'), 3 * k, 0, 0, k); c.setLineDash([]); }
      if (zieh && sperre) { c.setLineDash([4, 6]); linien(zieh.a.x, zieh.a.y, sperre.b.x, sperre.b.y, 1, L.farbe('warn'), 2.5 * k, 0, 0, k); c.setLineDash([]); pille(c, (zieh.a.x + sperre.b.x) / 2, (zieh.a.y + sperre.b.y) / 2 - 22 * k, `${sperre.g.el} ist abgesättigt (${EL[sperre.g.el].bind} Bindung${EL[sperre.g.el].bind > 1 ? 'en' : ''})`, 'rgba(220,38,38,.92)', '#fff', 12.5 * k); }
      const reihe = atome.filter(a => !(zieh && zieh.a === a)).concat(zieh ? [zieh.a] : []);
      for (const a of reihe) { const s = a.sl;
        if (lew) { c.fillStyle = lewisFarbe(a.el); schrift(c, 30 * k, 700); c.textAlign = 'center'; mitte(c, a.el, a.x, a.y + 1); if (s) elektronen(a.x, a.y, lewisR(a.el, k) - 2 * k, s.rest, s.lp, s.fr, ink, k); }
        else { const r = G.ra * EL[a.el].r; M.schatten(c, a.x + 3, a.y + r * .9, r * 1.6, r * .25, .18); atomKugel(c, a.x, a.y, r, a.el); if (zeigeE && s) elektronen(a.x, a.y, r, s.rest, s.lp, s.fr, ink, k); } }
      for (const m of mols) if (m.mol) { const ys = m.comp.map(a => a.y), xs = m.comp.map(a => a.x); pille(c, xs.reduce((p, q) => p + q, 0) / xs.length, Math.max(...ys) + 40 * k, m.mol.name + ' · ' + m.mol.sf, 'rgba(22,163,74,.92)', '#fff', 13 * k); }
      // Hinweis
      c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.textAlign = 'center'; const hx = (G.binW + G.infoX) / 2 + 6;
      if (werkzeug === 'trennen') { c.fillText('✂ Bindung antippen = Bindung lösen', hx, H - 30 * k); c.fillText('Atom antippen = alle seine Bindungen lösen', hx, H - 12 * k); }
      else { c.fillText('Atom aus dem Vorrat ziehen und an ein anderes heranschieben = Bindung', hx, H - 30 * k); c.fillText('Bindung antippen = Doppel-/Dreifachbindung · Atom zurück in den Vorrat = löschen', hx, H - 12 * k); }
      // Infokarte
      const ix = G.infoX, iw = G.infoW, x = ix + 14; karte(c, ix, 12, iw, H - 24, 14); c.textAlign = 'left';
      let y = 12 + 28 * k; c.fillStyle = ink; schrift(c, 17 * k, 800); c.fillText('Deine Teilchen', x, y); y += 10 * k;
      if (!mols.length) { c.fillStyle = mut; schrift(c, 13 * k, 500); y = umbruch(c, 'Ziehe Atome aus dem Vorrat auf die Arbeitsfläche. Jedes Atom zeigt seine Außenelektronen: Punkte sind einzelne Elektronen, Striche sind freie Elektronenpaare. Zwei Punkte zusammen ergeben eine Bindung.', x, y + 18 * k, iw - 28, 17 * k); }
      const sort = mols.slice().sort((a, b) => (b.mol ? 2 : b.fehl === 0 ? 1 : 0) - (a.mol ? 2 : a.fehl === 0 ? 1 : 0));
      let rest = 0;
      for (const m of sort) { if (y > H - 110 * k) { rest++; continue; } y += 22 * k;
        if (m.mol) { c.fillStyle = L.farbe('gut'); schrift(c, 15 * k, 800); c.fillText('✓ ' + m.mol.name, x, y); y += 19 * k; c.fillStyle = ink; schrift(c, 13.5 * k, 600); c.fillText('Summenformel ' + m.mol.sf + (m.mol.hf ? '  ·  ' + m.mol.hf : ''), x, y); y += 17 * k; c.fillStyle = mut; schrift(c, 12.5 * k, 500); y = umbruch(c, m.mol.info, x, y, iw - 28, 16 * k) - 12 * k; }
        else if (m.fehl === 0) { c.fillStyle = L.farbe('gut'); schrift(c, 15 * k, 800); c.fillText('✓ gültiges Molekül ' + m.sf, x, y); y += 18 * k; c.fillStyle = mut; schrift(c, 12.5 * k, 500); c.fillText('Alle Bindigkeiten erfüllt – nicht in der Sammlung.', x, y); }
        else if (m.comp.length === 1) { const a = m.comp[0]; c.fillStyle = ink; schrift(c, 14 * k, 700); c.fillText(`${a.el}-Atom (${EL[a.el].name})`, x, y); y += 18 * k; c.fillStyle = mut; schrift(c, 12.5 * k, 500); c.fillText(`braucht noch ${frei(a)} Bindung${frei(a) > 1 ? 'en' : ''}`, x, y); }
        else { c.fillStyle = L.farbe('gelb'); schrift(c, 14 * k, 700); c.fillText('⋯ unfertig: ' + m.sf, x, y); y += 18 * k; c.fillStyle = mut; schrift(c, 12.5 * k, 500); c.fillText(`noch ${m.fehl} freie Bindung${m.fehl > 1 ? 'en' : ''} (einzelne Elektronen)`, x, y); } }
      if (rest) { y += 20 * k; c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText(`… und ${rest} weitere`, x, y); }
      c.fillStyle = mut; schrift(c, 13 * k, 700); c.fillText(`Sammlung: ${gefunden.size} von ${MOL.length} Molekülen entdeckt`, x, H - 24 * k);
      const bw = iw - 28; c.fillStyle = L.dunkel() ? 'rgba(148,163,184,.25)' : 'rgba(100,116,139,.18)'; L.rr(c, x, H - 18 * k, bw, 6 * k, 3 * k); c.fill(); c.fillStyle = L.farbe('gut'); L.rr(c, x, H - 18 * k, Math.max(6 * k, bw * gefunden.size / MOL.length), 6 * k, 3 * k); c.fill();
    };

    // --- räumliches Kugel-Stab-Modell (Perspektive, Tiefensortierung, Schattierung) ---
    const zeichneGeo = () => { const G = geo(), { W, H, k } = G, Gm = GEO[geoM], ink = L.farbe('text'), mut = L.farbe('muted'); raum(c, W, H);
      const cx = W * .33, cy = H * .5, R = Math.min(W * .17, H * .27), D = 4.6;
      const rot = p => { let [x, y, zz] = p; const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx); [x, zz] = [x * cY + zz * sY, -x * sY + zz * cY]; [y, zz] = [y * cX - zz * sX, y * sX + zz * cX]; return [x, y, zz]; };
      const pj = p => { const q = rot(p), s = D / (D - q[2]); return { x: cx + q[0] * R * s, y: cy - q[1] * R * s, s, z: q[2] }; };
      const mal = (p, f) => p.map(q => q * f);
      // Teilladungen: nur Bindungen mit ΔEN ≥ 0,4 zählen
      const qL = Gm.lig.map(l => { const d = EL[l].en - EL[Gm.z].en; return Math.abs(d) >= .4 ? -d / 2 : 0; }), qZ = -qL.reduce((s, q) => s + q, 0);
      // Bodenschatten
      M.schatten(c, cx, cy + R * 1.45, R * 2.4, R * .2, .22);
      const O = pj([0, 0, 0]), it = [];
      const atom3 = (P, el, rr, q) => { const r = rr * P.s; if (zeigePol && Math.abs(q) > .05) { const a = Math.min(.55, .2 + Math.abs(q) * .45), g = c.createRadialGradient(P.x, P.y, r * .8, P.x, P.y, r * 1.9), rgb = q < 0 ? '239,68,68' : '59,130,246'; g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(P.x, P.y, r * 1.9, 0, 7); c.fill(); }
        const gross = r > 34 * k; atomKugel(c, P.x, P.y, r, el, !gross); const gl = c.createRadialGradient(P.x - r * .4, P.y - r * .45, 0, P.x - r * .4, P.y - r * .45, r * .55); gl.addColorStop(0, 'rgba(255,255,255,.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(P.x, P.y, r, 0, 7); c.fill();
        if (gross) { const rg = c.createRadialGradient(P.x, P.y, r * .72, P.x, P.y, r); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = rg; c.beginPath(); c.arc(P.x, P.y, r, 0, 7); c.fill(); c.fillStyle = EL[el].t; c.globalAlpha = .85; schrift(c, 30 * k, 800); c.textAlign = 'center'; mitte(c, el, P.x, P.y); c.globalAlpha = 1; } }; /* große Kalotten: Randabdunklung, Beschriftung nicht riesig */
      const stab = (A, B, n, w) => { const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, offs = n === 1 ? [0] : n === 2 ? [-.75, .75] : [-1.25, 0, 1.25], bw = n === 1 ? w : w * .62;
        offs.forEach(o => { const ox = nx * o * w, oy = ny * o * w, mx = (A.x + B.x) / 2 + ox, my = (A.y + B.y) / 2 + oy, g = c.createLinearGradient(mx + nx * bw / 2, my + ny * bw / 2, mx - nx * bw / 2, my - ny * bw / 2);
          g.addColorStop(0, '#475569'); g.addColorStop(.38, '#f1f5f9'); g.addColorStop(1, '#334155'); c.strokeStyle = g; c.lineWidth = bw; c.beginPath(); c.moveTo(A.x + ox, A.y + oy); c.lineTo(B.x + ox, B.y + oy); c.stroke(); }); };
      const wolke = (P, T) => { const a = Math.atan2(T.y - O.y, T.x - O.x), l = Math.hypot(T.x - O.x, T.y - O.y), gr = Math.max(R * .2 * P.s, l * .4), kl = R * .21 * P.s;
        c.save(); c.translate(P.x, P.y); c.rotate(a); const g = c.createRadialGradient(gr * .2, 0, 0, 0, 0, gr); g.addColorStop(0, 'rgba(221,214,254,.55)'); g.addColorStop(1, 'rgba(139,92,246,.22)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, gr, kl, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(124,58,237,.55)'; c.lineWidth = 1.5; c.stroke();
        [-1, 1].forEach(s => { kugel(c, gr * .15, s * kl * .38, 3.8 * k, '#c7d2fe', '#4338ca'); }); c.restore(); };
      /* Kalottenmodell: Kugeln mit Van-der-Waals-Radien im Abstand der echten Bindungslängen (Maßstab 230 pm = R) – die Atome durchdringen sich */
      const kal = modell === 'kalotte', posL = Gm.dirs.map((d, i) => kal ? mal(d, BLAENGE(Gm.z, Gm.lig[i], Gm.ord[i], geoM) / 230) : d), radL = Gm.lig.map(l => kal ? R * VDW[l] / 230 : R * .3 * EL[l].r), radZ = kal ? R * VDW[Gm.z] / 230 : R * .3 * EL[Gm.z].r;
      it.push({ z: O.z, f: () => atom3(O, Gm.z, radZ, qZ) });
      posL.forEach((d, i) => { const P = pj(d), Mi = pj(mal(d, .5)), el = Gm.lig[i]; if (!kal) it.push({ z: Math.min(O.z, P.z) - 1e-3, f: () => stab(O, P, Gm.ord[i], R * .085 * Mi.s) }); /* Stab direkt vor dem hinteren seiner beiden Atome zeichnen */ it.push({ z: P.z, f: () => atom3(P, el, radL[i], qL[i]) }); });
      if (zeigeLP && !kal) Gm.lp.forEach(d => { const P = pj(mal(d, .6)), T = pj(mal(d, .98)); it.push({ z: P.z + .02, f: () => wolke(P, T) }); });
      it.sort((a, b) => a.z - b.z).forEach(q => q.f());
      // Grundkörper (Tetraeder, Dreieck)
      if (zeigeK && !kal && Gm.dirs.length >= 3) { c.setLineDash([6, 5]); c.strokeStyle = L.dunkel() ? 'rgba(226,232,240,.6)' : 'rgba(30,41,59,.5)'; c.lineWidth = 1.6; for (let i = 0; i < Gm.dirs.length; i++) for (let j = i + 1; j < Gm.dirs.length; j++) { const A = pj(Gm.dirs[i]), B = pj(Gm.dirs[j]); c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); } c.setLineDash([]); }
      // Bindungswinkel als Bogen
      if (zeigeW && !kal) Gm.winkel.forEach(([i, j, txt]) => { const u = Gm.dirs[i], w = Gm.dirs[j], dot = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], ang = Math.acos(L.clamp(dot, -1, 1));
        let e = [w[0] - dot * u[0], w[1] - dot * u[1], w[2] - dot * u[2]], le = Math.hypot(...e); if (le < 1e-6) { e = [0, 1, 0]; const d2 = e[0] * u[0] + e[1] * u[1] + e[2] * u[2]; e = [e[0] - d2 * u[0], e[1] - d2 * u[1], e[2] - d2 * u[2]]; le = Math.hypot(...e); } e = e.map(q => q / le);
        const pt = (t, r) => pj([0, 1, 2].map(q => (u[q] * Math.cos(t) + e[q] * Math.sin(t)) * r));
        c.strokeStyle = '#f59e0b'; c.lineWidth = 3 * k; c.beginPath(); for (let s = 0; s <= 30; s++) { const P = pt(ang * s / 30, .5); s ? c.lineTo(P.x, P.y) : c.moveTo(P.x, P.y); } c.stroke();
        const Pm = pt(ang / 2, .78); pille(c, Pm.x, Pm.y, txt, 'rgba(180,83,9,.92)', '#fff', 14 * k); });
      // Teilladungen und Dipol
      if (zeigePol) { const lab = (P, q, rr) => { if (Math.abs(q) < .05) return; c.fillStyle = q < 0 ? '#dc2626' : '#2563eb'; schrift(c, 19 * k, 800); c.textAlign = 'left'; c.strokeStyle = L.dunkel() ? '#0b1120' : '#fff'; c.lineWidth = 4; const t = q < 0 ? 'δ−' : 'δ+', x = P.x + rr * P.s * .75, y = P.y - rr * P.s * .75; c.strokeText(t, x, y); c.fillText(t, x, y); };
        lab(O, qZ, radZ); posL.forEach((d, i) => lab(pj(d), qL[i], radL[i]));
        // Dipolpfeil neben dem Molekül: Schwanz mit Querstrich am positiven Ende, Spitze zeigt zum negativen Ende
        const dp = dipol(Gm); if (dp.b > .05) { const u = dp.mu.map(q => q / dp.b), A0 = pj(mal(u, -.9)), B0 = pj(mal(u, .9)); let dx = B0.x - A0.x, dy = B0.y - A0.y; const l0 = Math.hypot(dx, dy);
          if (l0 < R * .5) { dx = 0; dy = -R * 1.6; } else { dx *= R * 1.6 / l0; dy *= R * 1.6 / l0; } const l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, sgn = nx >= 0 ? 1 : -1, ox = cx + nx * sgn * R * 1.3, oy = cy + ny * sgn * R * 1.3;
          const A = { x: ox - dx / 2, y: oy - dy / 2 }, B = { x: ox + dx / 2, y: oy + dy / 2 }; L.pfeil(c, A.x, A.y, B.x, B.y, 'rgba(124,58,237,.92)', 5 * k, 18 * k);
          const tx = A.x + dx / l * 16 * k, ty = A.y + dy / l * 16 * k; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(tx - nx * 10 * k, ty - ny * 10 * k); c.lineTo(tx + nx * 10 * k, ty + ny * 10 * k); c.stroke();
          pille(c, ox + nx * sgn * 34 * k, oy + ny * sgn * 34 * k, 'Dipol', 'rgba(124,58,237,.92)', '#fff', 13 * k); } }
      c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.textAlign = 'center'; c.fillText('Ziehen = Modell drehen', cx, H - 30 * k); c.fillText(kal ? 'Kalottenmodell: Kugeln zeigen den Raum der Elektronenhüllen – gebundene Atome durchdringen sich' : 'Kugeln = Atome · Stäbe = bindende Elektronenpaare' + (Gm.lp.length && zeigeLP ? ' · Wolken = freie Paare' : ''), cx, H - 12 * k);
      // Infokarte
      const ix = W * .62, iw = W * .38 - 12, x = ix + 16, bm = iw - 32; karte(c, ix, 12, iw, H - 24, 14); c.textAlign = 'left';
      const bp = Gm.ord.reduce((s, q) => s + q, 0), fp = Gm.lp.length, ber = Gm.lig.length + fp, dp = dipol(Gm), polar = dp.b > .05, polB = Gm.lig.some(l => Math.abs(EL[l].en - EL[Gm.z].en) >= .4);
      let y = 12 + 32 * k; c.fillStyle = ink; schrift(c, 21 * k, 800); c.fillText(`${Gm.name} (${Gm.sf})`, x, y); y += 30 * k;
      const zeile = (titel, txt, farbe) => { c.fillStyle = mut; schrift(c, 12.5 * k, 700); c.fillText(titel, x, y); y += 18 * k; c.fillStyle = farbe || ink; schrift(c, 14 * k, 600); y = umbruch(c, txt, x, y, bm, 18 * k) + 8 * k; };
      zeile('Elektronenpaare am Zentralatom ' + Gm.z, `${bp} bindende${Gm.ord.some(q => q > 1) ? ' (' + Gm.ord.filter(q => q > 1).map(q => q === 2 ? 'Doppelbindung' : 'Dreifachbindung').join(', ') + ')' : ''} und ${fp} freie → ${ber} Elektronenpaar-Bereich${ber > 1 ? 'e' : ''}: ${{ 1: 'eine Richtung', 2: 'gegenüber (linear)', 3: 'Dreieck in einer Ebene', 4: 'Tetraeder' }[ber]}.`);
      zeile('Molekülform', Gm.form + (Gm.winkel.length ? ' · Bindungswinkel ' + Gm.winkel.map(w => w[2]).join(' bzw. ') : ''), '#b45309');
      zeile('Warum?', Gm.warum);
      const ligE = [...new Set(Gm.lig)]; zeile('Elektronegativität (Pauling)', ligE.map(l => { const d = Math.abs(EL[l].en - EL[Gm.z].en); return `${Gm.z}–${l}: ${z(EL[Gm.z].en, 2)} und ${z(EL[l].en, 2)} → ΔEN = ${z(d, 2)} (${polBindung(d)})`; }).join('; '));
      zeile('Polarität des Moleküls', polar ? 'polar – ein Dipol: Die Schwerpunkte der positiven und negativen Teilladungen fallen nicht zusammen.' : polB ? 'unpolar – die Bindungen sind polar, aber die Teilladungen heben sich wegen der symmetrischen Form auf.' : 'unpolar – die Bindungen sind kaum polar (ΔEN < 0,4), die Form ist symmetrisch.', polar ? '#7c3aed' : L.farbe('gut'));
    };

    v.loop(dt => { zeit += dt;
      if (ansicht === 'bauen') { relax(dt); relax(dt); zeichneBauen(); }
      else { if (autoDreh && !dreh) ry += dt * .35; geoGes.add(geoM); if (zeigePol) polGes.add(geoM); zeichneGeo(); } });

    // --- Regler ---
    const box = h('div'); let autoK = null;
    const ansichtW = v.wahl([['bauen', '🧱 Moleküle bauen'], ['geo', '🧊 Molekülgeometrie (EPA)']], ansicht, w => { ansicht = w; baueRegler(); });
    const raeumlich = () => { const m = mols.find(q => q.mol && q.mol.geo); if (!m) { L.toast('Baue zuerst ein Molekül mit Zentralatom, z. B. Wasser, Ammoniak, Methan oder CO₂.', 3500); return; } geoM = m.mol.geo; ansicht = 'geo'; ansichtW.setze('geo'); baueRegler(); };
    const baueRegler = () => { box.innerHTML = ''; autoK = null;
      if (ansicht === 'bauen') box.append(v.titel('Darstellung'), v.wahl([['kugel', '🔵 Kugelmodell'], ['lewis', '✏️ Lewis-Formel']], darst, w => { darst = w; }), schalter(v, 'Elektronen zeigen (Kugelmodell)', () => zeigeE, w => { zeigeE = w; }),
        v.titel('Werkzeug'), v.wahl([['bauen', '🔗 Verbinden'], ['trennen', '✂️ Bindung lösen']], werkzeug, w => { werkzeug = w; }),
        h('div', { class: 'reihe' }, v.knopf('H auffüllen', auffuellen), v.knopf('🗑 Alles abräumen', () => { atome = []; bindungen = []; pruefeMol(); })),
        v.knopf('🧊 Räumlich ansehen (EPA-Modell)', raeumlich, 'prim'),
        v.titel('Beispiel aufbauen'), v.wahl(BEISPIELE.map(id => [id, MOL.find(m => m.id === id).name]), null, w => beispiel(w)),
        v.text('Ein Atom geht so viele Bindungen ein, wie es einzelne Elektronen hat (Bindigkeit). Jede Bindung ist ein gemeinsames Elektronenpaar. „H auffüllen“ setzt an alle freien Stellen Wasserstoff.'));
      else { autoK = schalter(v, 'automatisch drehen', () => autoDreh, w => { autoDreh = w; });
        box.append(v.titel('Molekül'), v.wahl(GEO_LISTE.map(q => [q, GEO[q].sf]), geoM, w => { geoM = w; }),
          v.titel('Modell'), v.wahl([['stab', '⚫ Kugel-Stab-Modell'], ['kalotte', '🟣 Kalottenmodell']], modell, w => { modell = w; }),
          v.titel('Anzeigen'), schalter(v, 'freie Elektronenpaare', () => zeigeLP, w => { zeigeLP = w; }), schalter(v, 'Bindungswinkel', () => zeigeW, w => { zeigeW = w; }),
          schalter(v, 'Teilladungen δ+/δ− und Dipol', () => zeigePol, w => { zeigePol = w; }), schalter(v, 'Grundkörper (Tetraeder, Dreieck)', () => zeigeK, w => { zeigeK = w; }), autoK,
          v.text('EPA-Modell (Elektronenpaar-Abstoßung): Alle Elektronenpaare um das Zentralatom stoßen sich ab und ordnen sich so weit wie möglich voneinander entfernt an. Eine Doppel- oder Dreifachbindung zählt wie ein Bereich.')); } };
    v.regler.append(v.titel('Ansicht'), ansichtW, box); baueRegler();

    v.schritte([
      { text: 'Ziehe zwei <b>Wasserstoffatome</b> aus dem Vorrat und schiebe sie aneinander. Es entsteht H₂.', pruef: () => gefunden.has('h2'), tipp: 'Jedes H-Atom hat ein einzelnes Elektron (Punkt). Zwei Punkte bilden zusammen ein bindendes Elektronenpaar – den Strich.' },
      { text: 'Baue ein <b>Wassermolekül</b> H₂O. Wie viele Bindungen geht das Sauerstoffatom ein? Wie viele freie Elektronenpaare hat es?', pruef: () => gefunden.has('h2o'), tipp: 'Sauerstoff hat 6 Außenelektronen: 2 freie Elektronenpaare und 2 einzelne Elektronen. Also ist er zweibindig.' },
      { text: 'Baue <b>Sauerstoff O₂</b> und <b>Stickstoff N₂</b>. Tippe dazu auf die Bindung: So entsteht eine Doppel- bzw. Dreifachbindung.', pruef: () => gefunden.has('o2') && gefunden.has('n2'), tipp: 'Sauerstoff ist zweibindig, Stickstoff dreibindig. Jedes Antippen macht aus der Bindung eine Mehrfachbindung.' },
      { text: 'Baue <b>Methan</b> CH₄, <b>Ammoniak</b> NH₃ und <b>Kohlenstoffdioxid</b> CO₂. Schalte auch einmal auf die <b>Lewis-Formel</b> um.', pruef: () => ['ch4', 'nh3', 'co2'].every(q => gefunden.has(q)) },
      { text: 'Baue <b>Ethanol</b> und <b>Dimethylether</b>: gleiche Summenformel C₂H₆O, aber eine andere Struktur. Wie nennt man solche Moleküle?', pruef: () => gefunden.has('ethanol') && gefunden.has('dme'), tipp: 'Verbinde zuerst die C- und O-Atome und nutze dann „H auffüllen“. Moleküle mit gleicher Summenformel, aber anderer Struktur heißen Isomere.' },
      { text: 'Wechsle zur <b>Molekülgeometrie</b>. Vergleiche die Bindungswinkel von CH₄, NH₃ und H₂O. Warum werden sie kleiner?', pruef: () => ['ch4', 'nh3', 'h2o'].every(q => geoGes.has(q)), tipp: 'Zähle die freien Elektronenpaare am Zentralatom: 0, 1, 2. Freie Elektronenpaare brauchen mehr Platz als bindende.' },
      { text: 'Schalte die <b>Teilladungen</b> ein. Vergleiche H₂O und CO₂: Beide haben polare Bindungen – aber welches Molekül ist ein Dipol?', pruef: () => polGes.has('h2o') && polGes.has('co2'), tipp: 'Bei CO₂ zeigen die beiden Bindungsdipole genau gegeneinander und heben sich auf. Beim gewinkelten Wassermolekül geht das nicht.' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    const bindText = m => { const n = [0, 0, 0, 0]; m.bonds.forEach(b => n[b[2]]++); return [n[1] && n[1] + '× Einfach', n[2] && n[2] + '× Doppel', n[3] && n[3] + '× Dreifach'].filter(Boolean).join(', '); };
    v.auswertung(() => [
      v.tabelle(['Element', 'Außenelektronen', 'Bindigkeit', 'freie Elektronenpaare'], PAL.map(e => [EL[e].name + ' (' + e + ')', String(EL[e].ve), String(EL[e].bind), String((EL[e].ve - EL[e].bind) / 2)])),
      gefunden.size ? v.tabelle(['Entdeckt', 'Summenformel', 'Bindungen'], MOL.filter(m => gefunden.has(m.id)).map(m => [m.name, m.sf + (m.hf ? ' (' + m.hf + ')' : ''), bindText(m)])) : v.text('Noch kein Molekül entdeckt.'),
      v.tabelle(['Molekül', 'Elektronenpaare am Zentralatom', 'Form', 'Winkel', 'Molekül'], GEO_LISTE.map(q => { const G = GEO[q]; return [G.sf, `${G.ord.reduce((s, o) => s + o, 0)} bindend, ${G.lp.length} frei`, G.form, G.winkel.map(w => w[2]).join(' / ') || '–', dipol(G).b > .05 ? 'polar' : 'unpolar']; })),
      v.merke('Elektronenpaarbindung:', 'Zwei Atome teilen sich ein Elektronenpaar (Strich). So erreichen beide die Edelgaskonfiguration: H hat dann 2 Elektronen, C, N, O und Cl haben je 8 (Oktettregel).'),
      v.merke('Bindigkeit:', 'H und Cl bilden 1 Bindung, O bildet 2, N bildet 3, C bildet 4. Mehrfachbindungen: O=O, N≡N, O=C=O.'),
      v.merke('EPA-Modell:', 'Die Elektronenpaare um ein Zentralatom stoßen sich ab und ordnen sich möglichst weit voneinander entfernt an. Freie Elektronenpaare brauchen mehr Platz: CH₄ 109,5°, NH₃ 107°, H₂O 104,5°. Eine Mehrfachbindung zählt wie ein Bereich: CO₂ ist linear (180°).'),
      v.merke('Polarität:', 'Ist die Elektronegativitätsdifferenz ΔEN ≥ 0,4, ist die Bindung polar (δ+ / δ−). Ein Molekül ist ein Dipol, wenn sich die Teilladungen wegen seiner Form nicht aufheben (H₂O, NH₃, HCl). CO₂, CH₄ und CCl₄ sind unpolar.'),
      v.text('Grenzen: Manche Teilchen wie Kohlenstoffmonooxid CO oder Ozon O₃ passen nicht in diese einfache Bindigkeitsregel. Elektronegativität nach Pauling (manche Schulbücher runden anders, z. B. O 3,5). Die Grenzen 0,4 und 1,7 sind Faustregeln.')
    ]);
    v.intern = {
      bibliothek: () => MOL.map(m => { const b = m.els.map(() => 0); m.bonds.forEach(([i, j, n]) => { b[i] += n; b[j] += n; }); return { id: m.id, valenzOk: m.els.every((e, i) => b[i] === EL[e].bind), eindeutig: MOL.filter(q => q.sig === m.sig).length === 1 }; }),
      baue: id => { beispiel(id); for (let i = 0; i < 240; i++) relax(1 / 60); pruefeMol(); return mols.map(m => m.mol ? m.mol.id : m.sf); },
      winkel: q => GEO[q].winkel.map(([i, j]) => winkelZw(GEO[q].dirs[i], GEO[q].dirs[j])),
      dipol: q => dipol(GEO[q]).b,
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtW.setze(o.ansicht); baueRegler(); } ({ geoM = geoM, zeigePol = zeigePol, zeigeK = zeigeK, zeigeLP = zeigeLP, darst = darst, rx = rx, ry = ry, autoDreh = autoDreh, modell = modell } = o); },
      atom: (el, x, y) => { const a = neuesAtom(el, x, y); pruefeMol(); return atome.indexOf(a); },
      verbinde: (i, j) => { verbinde(atome[i], atome[j]); pruefeMol(); },
      tippe: i => bindungTippen(bindungen[i]),
      fuelle: () => auffuellen(),
      relax: n => { for (let i = 0; i < n; i++) relax(1 / 60); },
      zustand: () => ({ atome: atome.length, bindungen: bindungen.map(b => b.a.el + b.n + b.b.el), mols: mols.map(m => m.mol ? m.mol.id : m.sf + ':' + m.fehl), gefunden: [...gefunden] })
    };
  }
});

// =====================================================================
// 2) Reaktionsgleichungen ausgleichen: Koeffizienten, Teilchenbild, Atom-Waage, Umgruppieren der Atome, Spielmodus
// Prüfung: alle Elemente links = rechts und ggT der Koeffizienten = 1 (kleinste ganze Zahlen)
// =====================================================================
const parseF = s => { let i = 0; const grp = () => { const m = {}; while (i < s.length && s[i] !== ')') { let teil;
      if (s[i] === '(') { i++; teil = grp(); i++; } else { let e = s[i++]; while (i < s.length && /[a-z]/.test(s[i])) e += s[i++]; teil = { [e]: 1 }; }
      let n = ''; while (i < s.length && /\d/.test(s[i])) n += s[i++]; const k = n ? +n : 1; for (const [e, a] of Object.entries(teil)) m[e] = (m[e] || 0) + a * k; } return m; }; return grp(); };
const FC = {}, F = s => FC[s] || (FC[s] = parseF(s));
const AUFG = [
  ['hcl', 1, 'H2 Cl2', 'HCl', [1, 1, 2], 'Wasserstoff reagiert mit Chlor'],
  ['h2o', 1, 'H2 O2', 'H2O', [2, 1, 2], 'Knallgasreaktion: Wasserstoff verbrennt'],
  ['mgo', 1, 'Mg O2', 'MgO', [2, 1, 2], 'Magnesium verbrennt'],
  ['nacl', 1, 'Na Cl2', 'NaCl', [2, 1, 2], 'Natrium reagiert mit Chlor zu Kochsalz'],
  ['kohle', 1, 'C O2', 'CO2', [1, 1, 1], 'Kohlenstoff verbrennt (Ist die Gleichung schon ausgeglichen?)'],
  ['nh3', 2, 'N2 H2', 'NH3', [1, 3, 2], 'Ammoniak-Synthese (Haber-Bosch-Verfahren)'],
  ['zink', 2, 'Zn HCl', 'ZnCl2 H2', [1, 2, 1, 1], 'Zink reagiert mit Chlorwasserstoff (Salzsäure)'],
  ['methan', 2, 'CH4 O2', 'CO2 H2O', [1, 2, 1, 2], 'Methan (Erdgas) verbrennt'],
  ['h2o2', 2, 'H2O2', 'H2O O2', [2, 2, 1], 'Wasserstoffperoxid zerfällt'],
  ['cuo', 2, 'CuO C', 'Cu CO2', [2, 1, 2, 1], 'Kupferoxid wird mit Kohlenstoff reduziert'],
  ['alcl3', 2, 'Al Cl2', 'AlCl3', [2, 3, 2], 'Aluminium reagiert mit Chlor'],
  ['naoh', 2, 'Na H2O', 'NaOH H2', [2, 2, 2, 1], 'Natrium reagiert mit Wasser'],
  ['calcium', 2, 'Ca H2O', 'Ca(OH)2 H2', [1, 2, 1, 1], 'Calcium reagiert mit Wasser'],
  ['fe2o3', 3, 'Fe O2', 'Fe2O3', [4, 3, 2], 'Eisen reagiert mit Sauerstoff zu Eisen(III)-oxid'],
  ['thermit', 3, 'Fe2O3 Al', 'Fe Al2O3', [1, 2, 2, 1], 'Thermitreaktion (Schweißen von Schienen)'],
  ['fec', 3, 'Fe2O3 C', 'Fe CO2', [2, 3, 4, 3], 'Eisenoxid wird mit Kohlenstoff reduziert'],
  ['hochofen', 3, 'Fe2O3 CO', 'Fe CO2', [1, 3, 2, 3], 'Hochofen: Kohlenstoffmonooxid reduziert Eisenoxid'],
  ['alhcl', 3, 'Al HCl', 'AlCl3 H2', [2, 6, 2, 3], 'Aluminium reagiert mit Chlorwasserstoff'],
  ['propan', 3, 'C3H8 O2', 'CO2 H2O', [1, 5, 3, 4], 'Propan verbrennt (Gasgrill)'],
  ['phosphor', 3, 'P4 O2', 'P4O10', [1, 5, 1], 'Weißer Phosphor verbrennt'],
  ['ethanol', 3, 'C2H5OH O2', 'CO2 H2O', [1, 3, 2, 3], 'Ethanol (Brennspiritus) verbrennt'],
  ['ethan', 4, 'C2H6 O2', 'CO2 H2O', [2, 7, 4, 6], 'Ethan verbrennt'],
  ['ostwald', 4, 'NH3 O2', 'NO H2O', [4, 5, 4, 6], 'Ostwald-Verfahren: Ammoniak wird zu Stickstoffmonooxid oxidiert'],
  ['atmung', 4, 'C6H12O6 O2', 'CO2 H2O', [1, 6, 6, 6], 'Zellatmung: Traubenzucker wird abgebaut'],
  ['fotosynthese', 4, 'CO2 H2O', 'C6H12O6 O2', [6, 6, 1, 6], 'Fotosynthese: Pflanzen bauen Traubenzucker auf'],
  ['butan', 4, 'C4H10 O2', 'CO2 H2O', [2, 13, 8, 10], 'Butan (Feuerzeuggas) verbrennt']
].map(([id, s, e, p, l, name]) => ({ id, s, e: e.split(' '), p: p.split(' '), l, name }));
const STUFEN = [[1, 'leicht'], [2, 'mittel'], [3, 'schwer'], [4, 'sehr schwer']];
const KMAX = 16;
// Teilchenbilder: Atomlagen in Einheiten (Radius eines Atoms = EL.r · 0,5); Salze als Formeleinheit, Metalle und Kohlenstoff als Einzelatom
const radU = el => EL[el].r * .5;
const alkan = n => { const A = [], x0 = -(n - 1) * .385; for (let i = 0; i < n; i++) { const x = x0 + i * .77; A.push(['C', x, 0], ['H', x, -.65], ['H', x, .65]); } A.push(['H', x0 - .65, 0], ['H', -x0 + .65, 0]); return A; };
const zick = (m, x) => [[x, -1.3, .24], [m, -.65, -.2], [x, 0, .24], [m, .65, -.2], [x, 1.3, .24]];
const LAY = {
  H2: [['H', -.26, 0], ['H', .26, 0]], O2: [['O', -.37, 0], ['O', .37, 0]], N2: [['N', -.37, 0], ['N', .37, 0]], Cl2: [['Cl', -.43, 0], ['Cl', .43, 0]],
  HCl: [['H', -.45, 0], ['Cl', .24, 0]], CO: [['C', -.37, 0], ['O', .37, 0]], NO: [['N', -.37, 0], ['O', .37, 0]],
  H2O: [['O', 0, -.15], ['H', -.5, .24], ['H', .5, .24]], H2O2: [['O', -.37, 0], ['O', .37, 0], ['H', -.82, -.45], ['H', .82, .45]],
  CO2: [['O', -.75, 0], ['C', 0, 0], ['O', .75, 0]], CH4: [['C', 0, 0], ['H', -.46, -.46], ['H', .46, -.46], ['H', -.46, .46], ['H', .46, .46]],
  NH3: [['N', 0, -.05], ['H', 0, .59], ['H', -.55, -.37], ['H', .55, -.37]],
  MgO: [['Mg', -.42, 0], ['O', .42, 0]], NaCl: [['Na', -.46, 0], ['Cl', .46, 0]], CuO: [['Cu', -.4, 0], ['O', .4, 0]],
  ZnCl2: [['Cl', -.87, 0], ['Zn', 0, 0], ['Cl', .87, 0]], AlCl3: [['Al', 0, 0], ['Cl', 0, -.87], ['Cl', .753, .435], ['Cl', -.753, .435]], Fe2O3: zick('Fe', 'O'), Al2O3: zick('Al', 'O'),
  NaOH: [['Na', -.6, 0], ['O', .25, 0], ['H', .73, -.4]], 'Ca(OH)2': [['O', -.83, 0], ['Ca', 0, 0], ['O', .83, 0], ['H', -1.31, -.4], ['H', 1.31, -.4]],
  C2H6: alkan(2), C3H8: alkan(3), C4H10: alkan(4),
  C2H5OH: [['C', -.7, 0], ['H', -.7, -.65], ['H', -.7, .65], ['H', -1.35, 0], ['C', .07, 0], ['H', .07, -.65], ['H', .07, .65], ['O', .82, 0], ['H', 1.27, -.45]]
};
const kompakt = s => { const f = F(s), schwer = [], leicht = []; for (const [e, n] of Object.entries(f)) for (let i = 0; i < n; i++) (e === 'H' ? leicht : schwer).push(e);
  const A = schwer.map((e, i) => { const r = .62 * Math.sqrt(i), w = i * 2.39996; return [e, Math.cos(w) * r, Math.sin(w) * r]; });
  const R0 = schwer.length > 1 ? Math.max(...A.map(a => Math.hypot(a[1], a[2]))) + .55 : .6; leicht.forEach((e, i) => { const w = i / leicht.length * Math.PI * 2 + .3; A.push([e, Math.cos(w) * R0, Math.sin(w) * R0]); }); return A; };
const LC = {}, layout = s => LC[s] || (LC[s] = (() => { const A = LAY[s] || (Object.keys(F(s)).length === 1 && F(s)[Object.keys(F(s))[0]] === 1 ? [[s, 0, 0]] : kompakt(s));
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; A.forEach(([e, x, y]) => { const r = radU(e); x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); });
  return { A, x0, y0, w: x1 - x0, h: y1 - y0 }; })());
const glText = (a, k) => { const t = (liste, off) => liste.map((s, i) => (k[off + i] > 1 ? k[off + i] + ' ' : '') + ff(s)).join(' + '); return t(a.e, 0) + ' → ' + t(a.p, a.e.length); };
const ggT = (a, b) => b ? ggT(b, a % b) : a;
const elemente = a => { const out = []; [...a.e, ...a.p].forEach(s => Object.keys(F(s)).forEach(e => { if (!out.includes(e)) out.push(e); })); return out; };
const zaehleK = (a, k) => { const l = {}, r = {}; a.e.forEach((s, i) => { for (const [e, n] of Object.entries(F(s))) l[e] = (l[e] || 0) + n * k[i]; }); a.p.forEach((s, i) => { for (const [e, n] of Object.entries(F(s))) r[e] = (r[e] || 0) + n * k[a.e.length + i]; });
  const els = elemente(a); return { l, r, els, ok: els.every(e => (l[e] || 0) === (r[e] || 0)) }; };

L.versuch({ id: 'gleichungen', fach: 'chemie', bereich: 'Chemische Reaktionen', icon: '⚖️', titel: 'Reaktionsgleichungen ausgleichen', jg: '8–10',
  kurz: 'Koeffizienten vor die Formeln setzen, bis links und rechts gleich viele Atome jeder Sorte stehen. Teilchenbild und Atom-Waage zeigen den Stand, die Atome gruppieren sich neu. Von H₂ + O₂ bis zur Verbrennung von Butan – mit Spielmodus und Punkten.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'ueben', stufe = 1, ai = 1, koef = [], zeigeWaage = true, meldung = null, anim = null, zeit = 0, zonen = [], animOK = false, waagen = {}, spiel = null, best = 0, spieleFertig = 0, gesehen = new Set();
    const gel = new Map();
    try { best = +localStorage.getItem('labor.gleichungen.best') || 0; } catch (e) {}
    const A = () => AUFG[ai], alle = () => [...A().e, ...A().p];
    const setzeAufgabe = i => { ai = i; koef = alle().map(() => 1); anim = null; meldung = null; waagen = {}; gesehen.add(A().id); koefAnz(); };
    const bewerte = () => { const Z = zaehleK(A(), koef); if (!Z.ok) { const e = Z.els.find(q => (Z.l[q] || 0) !== (Z.r[q] || 0)); return { ok: false, e, text: `Noch nicht ausgeglichen: ${EL[e].name}-Atome (${e}) links ${Z.l[e] || 0}, rechts ${Z.r[e] || 0}.` }; }
      const g = koef.reduce(ggT); if (g > 1) return { ok: false, aus: true, text: `Ausgeglichen – aber nicht mit den kleinsten Zahlen. Teile alle Koeffizienten durch ${g}.` };
      return { ok: true, text: '✓ Richtig! Die Gleichung ist ausgeglichen – mit den kleinsten ganzen Zahlen.' }; };
    const aendern = (i, d) => { if (spiel && spiel.fertig) return; koef[i] = L.clamp(koef[i] + d, 1, KMAX); anim = null; if (modus === 'ueben') { meldung = null; const b = bewerte(); if (b.ok && !gel.has(A().id)) gel.set(A().id, glText(A(), koef)); } koefAnz(); v.aktualisiere(); };
    const pruefen = () => { const b = bewerte();
      if (modus === 'spiel' && spiel && !spiel.fertig) { if (spiel.weiter) return;
        if (b.ok) { const pts = Math.max(2, 10 * A().s - 3 * spiel.fehler - (spiel.hilfe ? 5 : 0)); spiel.punkte += pts; spiel.log.push([A().id, pts]); gel.set(A().id, glText(A(), koef)); meldung = { t: `✓ Richtig! +${pts} Punkte`, ok: true, bis: zeit + 2 }; spiel.weiter = zeit + 1.8; }
        else { spiel.fehler++; meldung = { t: (b.aus ? b.text : 'Noch nicht ausgeglichen – zähle die Atome noch einmal.') + ' (−3 Punkte)', ok: false, bis: zeit + 3.5 }; } }
      else { meldung = { t: b.text, ok: b.ok, bis: zeit + 4 }; if (b.ok) gel.set(A().id, glText(A(), koef)); } v.aktualisiere(); };
    const reaktion = () => { anim = { t: 0, start: true, ok: zaehleK(A(), koef).ok }; };
    const neuesSpiel = () => { const zieh = s => { const l = AUFG.map((a, i) => [a, i]).filter(([a]) => a.s === s && a.id !== 'kohle').map(q => q[1]); return l.sort(() => Math.random() - .5); };
      const p1 = zieh(1), p2 = zieh(2), p3 = zieh(3), p4 = zieh(4); spiel = { runde: 0, punkte: 0, liste: [p1[0], p1[1], p2[0], p2[1], p3[0], p4[0]], fehler: 0, hilfe: false, fertig: false, log: [], weiter: 0 };
      modus = 'spiel'; zeigeWaage = false; setzeAufgabe(spiel.liste[0]); baueRegler(); };
    const naechste = () => { spiel.runde++; spiel.fehler = 0; spiel.hilfe = false; spiel.weiter = 0; zeigeWaage = false;
      if (spiel.runde >= spiel.liste.length) { spiel.fertig = true; spieleFertig++; if (spiel.punkte > best) { best = spiel.punkte; try { localStorage.setItem('labor.gleichungen.best', best); } catch (e) {} } meldung = null; }
      else setzeAufgabe(spiel.liste[spiel.runde]); baueRegler(); v.aktualisiere(); };

    v.zeiger(C.cv, { down: p => { for (const zn of zonen) if (Math.hypot(p.x - zn.x, p.y - zn.y) < zn.r) { zn.fn(); return; } } });

    // --- Teilchenbild: Positionen aller Atome links und rechts ---
    const bild = (W, k, y0, y1) => { const pad = 12, gap = 74 * k, pw = (W - 2 * pad - gap) / 2, P = [{ x: pad, y: y0, w: pw, h: y1 - y0 }, { x: W - pad - pw, y: y0, w: pw, h: y1 - y0 }];
      const seiten = [A().e, A().p].map((liste, si) => { const off = si ? A().e.length : 0; const info = liste.map((s, i) => ({ s, L: layout(s), n: koef[off + i] })), sumW = info.reduce((q, o) => q + Math.max(o.L.w, 1.4) + .6, 0), avW = P[si].w - 20 - (liste.length - 1) * 24 * k, avH = P[si].h - 54 * k;
        info.forEach(o => { o.cw = avW * (Math.max(o.L.w, 1.4) + .6) / sumW; }); return { info, avW, avH, P: P[si] }; });
      const passt = u => seiten.every(S => S.info.every(o => { const cell = (o.L.w + .3) * u, pro = Math.max(1, Math.floor(o.cw / cell)); return cell <= o.cw + 1 && Math.ceil(o.n / pro) * (o.L.h + .3) * u <= S.avH; }));
      let u = 70 * k; while (u > 4 && !passt(u)) u -= .5;
      const out = seiten.map((S, si) => { const atoms = [], plus = [], label = []; let x = S.P.x + 10;
        S.info.forEach((o, i) => { const cellW = (o.L.w + .3) * u, cellH = (o.L.h + .3) * u, pro = Math.max(1, Math.min(o.n, Math.floor(o.cw / cellW))), rows = Math.ceil(o.n / pro), yy0 = S.P.y + 30 * k + (S.avH - rows * cellH) / 2;
          for (let j = 0; j < o.n; j++) { const r = Math.floor(j / pro), inR = Math.min(pro, o.n - r * pro), col = j % pro, mx = x + o.cw / 2 + (col - (inR - 1) / 2) * cellW, my = yy0 + (r + .5) * cellH, wob = Math.sin(zeit * 1.7 + j * 1.3 + i * 2 + si) * 1.3;
            const ox = mx - (o.L.x0 + o.L.w / 2) * u, oy = my - (o.L.y0 + o.L.h / 2) * u; o.L.A.forEach(([el, ax, ay]) => atoms.push({ el, x: ox + ax * u + wob, y: oy + ay * u + wob * .6, r: Math.max(2.5, radU(el) * u) })); }
          label.push([x + o.cw / 2, o.n + ' × ' + ff(o.s)]); x += o.cw; if (i < S.info.length - 1) { plus.push(x + 12 * k); x += 24 * k; } });
        return { atoms, plus, label, P: S.P }; });
      return { u, L: out[0], R: out[1] }; };
    const malAtome = (liste, alpha) => { c.globalAlpha = alpha == null ? 1 : alpha; for (const a of liste) atomKugel(c, a.x, a.y, a.r, a.el, a.r >= 9); c.globalAlpha = 1; };
    // --- Waage je Element ---
    const zeichneWaagen = (W, k, y0, y1, Z, dt, ink, mut) => { const n = Z.els.length, bw = Math.min(250 * k, (W - 30) / n);
      Z.els.forEach((e, i) => { const cx = (W - n * bw) / 2 + (i + .5) * bw, l = Z.l[e] || 0, r = Z.r[e] || 0, ok = l === r, wg = waagen[e] || (waagen[e] = { a: 0, w: 0 }), ziel = L.clamp((l - r) / Math.max(l, r, 1) * .32, -.32, .32);
        wg.w += (ziel - wg.a) * 45 * dt; wg.w *= Math.max(0, 1 - 5 * dt); wg.a += wg.w * dt;
        const arm = Math.min(bw * .29, 80 * k), py = y0 + 34 * k, lx = cx - Math.cos(wg.a) * arm, ly = py + Math.sin(wg.a) * arm, rx = cx + Math.cos(wg.a) * arm, ry = py - Math.sin(wg.a) * arm, met = L.dunkel() ? '#94a3b8' : '#475569';
        c.fillStyle = met; c.beginPath(); c.moveTo(cx, py); c.lineTo(cx - 8 * k, y1 - 14 * k); c.lineTo(cx + 8 * k, y1 - 14 * k); c.closePath(); c.fill(); L.rr(c, cx - 34 * k, y1 - 14 * k, 68 * k, 9 * k, 4 * k); c.fill();
        c.strokeStyle = met; c.lineWidth = 6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx, ly); c.lineTo(rx, ry); c.stroke(); c.lineCap = 'butt';
        kugel(c, cx, py, 7 * k, '#f8fafc', met);
        [[lx, ly, l, 'links'], [rx, ry, r, 'rechts']].forEach(([sx, sy, nAt, seite]) => { const sh = 74 * k, pb = sy + sh, sw = Math.min(32 * k, arm * .42); c.strokeStyle = mut; c.lineWidth = 1.3; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - sw, pb); c.moveTo(sx, sy); c.lineTo(sx + sw, pb); c.stroke();
          const zeig = Math.min(nAt, 18), rs = Math.min(6.5 * k, sw / 6.2); let j = 0;
          for (let ri = 0; ri < 4 && j < zeig; ri++) { const cnt = Math.min(6 - ri, zeig - j); for (let q = 0; q < cnt; q++, j++) atomKugel(c, sx + (q - (cnt - 1) / 2) * rs * 2.05, pb - rs - ri * rs * 1.8, rs, e, false); }
          c.fillStyle = L.dunkel() ? '#64748b' : '#94a3b8'; c.beginPath(); c.moveTo(sx - sw - 4 * k, pb); c.quadraticCurveTo(sx, pb + 20 * k, sx + sw + 4 * k, pb); c.closePath(); c.fill();
          c.fillStyle = ok ? L.farbe('gut') : L.farbe('warn'); schrift(c, 21 * k, 800); c.textAlign = 'center'; c.fillText(String(nAt), sx, pb + 34 * k); c.fillStyle = mut; schrift(c, Math.max(12, 11 * k), 600); c.fillText(nAt > 18 ? seite + ' (18 gezeigt)' : seite, sx, pb + 48 * k); });
        pille(c, cx, py - 20 * k, `${e}: ${l} ${ok ? '=' : '≠'} ${r}`, ok ? 'rgba(22,163,74,.92)' : 'rgba(220,38,38,.9)', '#fff', 14 * k); }); };

    v.loop(dt => { zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted'); raum(c, W, H); zonen = [];
      if (spiel && spiel.weiter && zeit > spiel.weiter) naechste();
      if (spiel && spiel.fertig) { karte(c, W * .2, H * .18, W * .6, H * .62, 18); c.textAlign = 'center'; c.fillStyle = ink; schrift(c, 30 * k, 800); c.fillText('🏆 Spiel beendet!', W / 2, H * .3);
        schrift(c, 46 * k, 800); c.fillStyle = L.farbe('gut'); c.fillText(spiel.punkte + ' Punkte', W / 2, H * .42); c.fillStyle = mut; schrift(c, 16 * k, 600); c.fillText('Bestwert auf diesem Gerät: ' + best + ' Punkte', W / 2, H * .5);
        schrift(c, 14 * k, 500); spiel.log.forEach(([id, p], i) => { const a = AUFG.find(q => q.id === id); c.fillText(`${a.name}: +${p}`, W / 2, H * .57 + i * 20 * k); });
        c.fillStyle = ink; schrift(c, 14 * k, 700); c.fillText('Neues Spiel oder zurück zum Üben: rechts im Regler.', W / 2, H * .76); return; }
      const Z = zaehleK(A(), koef), b = bewerte(), mitW = zeigeWaage;
      // 1) Gleichung mit Koeffizienten-Stufen
      const sp = alle(), n1 = A().e.length; let fs = 30 * k, teile = [], tw = 0;
      const mess = () => { schrift(c, fs, 700); const bw = fs * 1.55, gp = fs * .32; teile = []; let x = 0;
        sp.forEach((s, i) => { if (i === n1) { teile.push({ t: 'pfeil', x, w: fs * 1.9 }); x += fs * 1.9; } else if (i) { teile.push({ t: 'plus', x, w: fs * 1.1 }); x += fs * 1.1; }
          teile.push({ t: 'k', i, x, w: bw }); x += bw + gp; const fw = c.measureText(ff(s)).width; teile.push({ t: 'f', s, x, w: fw }); x += fw + gp; }); return x; };
      tw = mess(); if (tw > W * .95) { fs *= W * .95 / tw; tw = mess(); }
      const x0 = (W - tw) / 2, gy = Math.max(fs * 1.35 + fs * .55, 66 * k);
      teile.forEach(t => { const x = x0 + t.x;
        if (t.t === 'pfeil') { L.pfeil(c, x + fs * .2, gy, x + t.w - fs * .2, gy, ink, 3 * k, 13 * k); }
        else if (t.t === 'plus') { c.fillStyle = ink; schrift(c, fs, 700); c.textAlign = 'center'; mitte(c, '+', x + t.w / 2, gy); }
        else if (t.t === 'f') { c.fillStyle = ink; schrift(c, fs, 700); c.textAlign = 'left'; mitte(c, ff(t.s), x, gy); }
        else { const kv = koef[t.i], bh = fs * 1.5; c.fillStyle = L.dunkel() ? '#0f172a' : '#fff'; L.rr(c, x, gy - bh / 2, t.w, bh, 10 * k); c.fill(); c.strokeStyle = L.farbe('acc'); c.lineWidth = 2.5 * k; c.stroke();
          c.fillStyle = kv === 1 ? mut : L.farbe('acc'); schrift(c, fs * 1.05, 800); c.textAlign = 'center'; mitte(c, String(kv), x + t.w / 2, gy + 1);
          const rr = fs * .48; [[-1, gy - bh / 2 - rr - 3 * k, '▲'], [1, gy + bh / 2 + rr + 3 * k, '▼']].forEach(([d, yy, sym]) => { const xx = x + t.w / 2, an = d < 0 ? kv < KMAX : kv > 1; c.fillStyle = an ? L.farbe('acc') : (L.dunkel() ? '#334155' : '#cbd5e1'); c.beginPath(); c.arc(xx, yy, rr, 0, 7); c.fill(); c.fillStyle = '#fff'; schrift(c, rr * 1.1, 800); mitte(c, sym, xx, yy + 1);
            zonen.push({ x: xx, y: yy, r: rr * 1.25, fn: () => aendern(t.i, -d) }); }); } });
      // Statuszeile
      const sy = gy + fs * 1.35 + fs * .55 + 14 * k; c.textAlign = 'center';
      if (meldung && zeit < meldung.bis) pille(c, W / 2, sy, meldung.t, meldung.ok ? 'rgba(22,163,74,.95)' : 'rgba(220,38,38,.92)', '#fff', 14 * k);
      else if (modus === 'ueben' && mitW) { c.fillStyle = b.ok ? L.farbe('gut') : mut; schrift(c, 14 * k, 700); mitte(c, b.ok ? b.text : b.aus ? b.text : 'Ändere nur die Koeffizienten (große Zahlen davor), nie die kleinen Indizes!', W / 2, sy); }
      else if (modus === 'spiel') { c.fillStyle = ink; schrift(c, 14 * k, 700); mitte(c, `🎮 Aufgabe ${spiel.runde + 1} von ${spiel.liste.length} · Stufe: ${STUFEN[A().s - 1][1]} · Punkte: ${spiel.punkte}${spiel.fehler ? ' · Fehlversuche: ' + spiel.fehler : ''}`, W / 2, sy); }
      c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.textAlign = 'center'; c.fillText(A().name, W / 2, sy + 22 * k);
      // 2) Teilchenbild
      const ty0 = sy + 34 * k, ty1 = mitW ? H * .63 : H - 16 * k, B = bild(W, k, ty0, ty1);
      [B.L, B.R].forEach((S, si) => { karte(c, S.P.x, S.P.y, S.P.w, S.P.h, 14); c.fillStyle = mut; schrift(c, 13 * k, 700); c.textAlign = 'left'; c.fillText(si ? 'Produkte (Reaktionsprodukte)' : 'Edukte (Ausgangsstoffe)', S.P.x + 12, S.P.y + 20 * k);
        c.textAlign = 'center'; schrift(c, 12.5 * k, 600); S.label.forEach(([x, t]) => c.fillText(t, x, S.P.y + S.P.h - 10 * k)); c.fillStyle = ink; schrift(c, 26 * k, 700); S.plus.forEach(x => mitte(c, '+', x, S.P.y + S.P.h / 2)); });
      L.pfeil(c, W / 2 - 26 * k, (ty0 + ty1) / 2, W / 2 + 26 * k, (ty0 + ty1) / 2, ink, 4 * k, 15 * k);
      if (!anim) { malAtome(B.L.atoms); malAtome(B.R.atoms); }
      else { if (anim.start) { anim.start = false; const paare = [], uebrig = [], fehlt = []; elemente(A()).forEach(e => { const l = B.L.atoms.filter(a => a.el === e), r = B.R.atoms.filter(a => a.el === e); for (let i = 0; i < Math.max(l.length, r.length); i++) { if (l[i] && r[i]) paare.push([l[i], r[i]]); else if (l[i]) uebrig.push(l[i]); else fehlt.push(r[i]); } }); Object.assign(anim, { paare, uebrig, fehlt }); }
        anim.t += dt; const t = L.clamp(anim.t / 2.4, 0, 1), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        anim.fehlt.forEach(a => { c.setLineDash([4, 4]); c.strokeStyle = L.farbe('warn'); c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, a.r, 0, 7); c.stroke(); c.setLineDash([]); });
        anim.paare.forEach(([p, q], i) => { const x = p.x + (q.x - p.x) * e, y = p.y + (q.y - p.y) * e - Math.sin(e * Math.PI) * (30 + (i % 5) * 8) * k; atomKugel(c, x, y, p.r + (q.r - p.r) * e, p.el, p.r >= 9); });
        anim.uebrig.forEach(a => { atomKugel(c, a.x, a.y, a.r, a.el, a.r >= 9); c.strokeStyle = `rgba(220,38,38,${.5 + .5 * Math.sin(zeit * 8)})`; c.lineWidth = 3; c.beginPath(); c.arc(a.x, a.y, a.r + 3, 0, 7); c.stroke(); });
        if (t >= 1) { const txt = anim.ok ? '✓ Alle Atome finden einen Platz: Die Masse bleibt erhalten.' : `✗ ${anim.uebrig.length} Atom(e) übrig, ${anim.fehlt.length} fehlen (gestrichelt) – noch nicht ausgeglichen.`; pille(c, W / 2, ty1 - 30 * k, txt, anim.ok ? 'rgba(22,163,74,.95)' : 'rgba(220,38,38,.92)', '#fff', 14 * k); if (anim.ok) animOK = true; }
        if (anim.t > 5) anim = null; }
      // 3) Atom-Waage
      if (mitW) zeichneWaagen(W, k, H * .655, H - 6, Z, dt, ink, mut);
      else if (modus === 'spiel') { c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.textAlign = 'center'; c.fillText('Tipp: Die Atom-Waage kannst du im Regler einblenden (kostet 5 Punkte).', W / 2, H - 4 * k); }
    });

    // --- Regler ---
    const koefBox = h('div'), box = h('div');
    const koefAnz = () => { koefBox.innerHTML = ''; alle().forEach((s, i) => { if (i === A().e.length) koefBox.append(h('div', { class: 'hint', style: { margin: '2px 0 2px 70px', fontSize: '18px' } }, '↓ reagiert zu')); koefBox.append(h('div', { class: 'reihe' }, h('button', { class: 'knopf gross', onclick: () => aendern(i, -1) }, '−'), h('b', { style: { minWidth: '34px', textAlign: 'center', fontSize: '22px' } }, String(koef[i])), h('button', { class: 'knopf gross', onclick: () => aendern(i, 1) }, '+'), h('span', { style: { fontSize: '20px', fontWeight: 700, marginLeft: '6px' } }, ff(s)))); }); };
    const aufgWahl = () => v.wahl(AUFG.map((a, i) => [i, a]).filter(([, a]) => a.s === stufe).map(([i, a]) => [i, a.e.map(ff).join(' + ') + ' → ' + a.p.map(ff).join(' + ')]), ai, w => setzeAufgabe(w));
    const baueRegler = () => { box.innerHTML = '';
      if (modus === 'ueben') box.append(v.titel('Schwierigkeit'), v.wahl(STUFEN, stufe, w => { stufe = w; setzeAufgabe(AUFG.findIndex(a => a.s === w)); baueRegler(); }), v.titel('Aufgabe'), aufgWahl(),
        h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', pruefen, 'prim'), v.knopf('▶ Reaktion ablaufen lassen', reaktion)), h('div', { class: 'reihe' }, v.knopf('↺ Alle auf 1', () => setzeAufgabe(ai)), schalter(v, 'Atom-Waage', () => zeigeWaage, w => { zeigeWaage = w; })));
      else box.append(v.titel('Spiel'), h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', pruefen, 'prim'), v.knopf('⚖ Waage einblenden (−5)', () => { if (spiel && !spiel.fertig) { spiel.hilfe = true; zeigeWaage = true; } })),
        h('div', { class: 'reihe' }, v.knopf('⏭ Überspringen (0 Punkte)', () => { if (spiel && !spiel.fertig) { spiel.log.push([A().id, 0]); naechste(); } }), v.knopf('🎮 Neues Spiel', neuesSpiel)),
        v.text('6 Aufgaben von leicht bis sehr schwer. Punkte: 10 × Stufe; jeder Fehlversuch −3, die Waage −5.'));
      box.append(v.titel('Modus'), v.wahl([['ueben', '📝 Üben'], ['spiel', '🎮 Spiel mit Punkten']], modus, w => { if (w === 'spiel') neuesSpiel(); else { modus = 'ueben'; spiel = null; zeigeWaage = true; setzeAufgabe(ai); baueRegler(); } })); };
    v.regler.append(v.titel('Koeffizienten'), koefBox, box,
      v.text('Die kleinen Zahlen (Indizes) gehören zur Formel des Stoffes und dürfen nie geändert werden – sonst entsteht ein anderer Stoff. Nur die großen Zahlen davor (Koeffizienten) zählen die Teilchen. Eine 1 schreibt man nicht.'),
      v.text('Salze (z. B. MgO, NaCl) bilden Ionengitter: Im Bild steht eine Formeleinheit. Metalle und Kohlenstoff sind als einzelne Atome gezeigt.'));
    setzeAufgabe(ai); baueRegler();

    v.schritte([
      { text: 'Wähle die Aufgabe <b>H₂ + O₂ → H₂O</b>. Zähle: Wie viele O-Atome stehen links, wie viele rechts?', pruef: () => A().id === 'h2o' },
      { text: 'Ändere nur die <b>Koeffizienten</b> (▲/▼), bis jede Waage im Gleichgewicht ist. Drücke dann <b>Prüfen</b>.', pruef: () => gel.has('h2o'), tipp: 'Rechts fehlt ein O-Atom: Setze vor H₂O eine 2. Jetzt fehlen links H-Atome …' },
      { text: 'Tippe auf <b>▶ Reaktion ablaufen lassen</b>: Die Atome werden nur neu verbunden – keines verschwindet, keines kommt hinzu.', pruef: () => animOK },
      { text: 'Stufe <b>mittel</b>: Gleiche die Verbrennung von <b>Methan</b> aus: CH₄ + O₂ → CO₂ + H₂O.', pruef: () => gel.has('methan'), tipp: 'Beginne mit C, dann H. Sauerstoff kommt in zwei Produkten vor – den gleichst du zuletzt aus.' },
      { text: 'Stufe <b>schwer</b>: Eisen reagiert mit Sauerstoff zu <b>Fe₂O₃</b>.', pruef: () => gel.has('fe2o3'), tipp: 'Rechts brauchst du eine gerade Anzahl an O-Atomen, weil links O₂ steht: 2 Fe₂O₃ enthalten 6 O-Atome.' },
      { text: 'Spiele eine Runde im <b>🎮 Spielmodus</b>. Wie viele Punkte schaffst du?', pruef: () => spieleFertig > 0 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [
      gel.size ? v.tabelle(['Reaktion', 'Ausgeglichene Gleichung'], [...gel.entries()].map(([id, t]) => [AUFG.find(a => a.id === id).name, t])) : v.text('Noch keine Gleichung ausgeglichen.'),
      v.merke('Erhaltung der Masse:', 'Bei einer chemischen Reaktion werden Atome nicht vernichtet und nicht neu gebildet – sie werden nur neu verbunden. Darum stehen links und rechts gleich viele Atome jeder Sorte.'),
      v.merke('Koeffizient und Index:', '2 H₂O bedeutet: 2 Wasserteilchen (Koeffizient 2) mit je 2 H-Atomen (Index 2) und 1 O-Atom. Ausgleichen darf man nur mit Koeffizienten, und zwar mit den kleinsten ganzen Zahlen.'),
      v.merke('So gehst du vor:', '1. Atome jeder Sorte links und rechts zählen. 2. Ein Element ausgleichen, das nur in je einem Stoff vorkommt. 3. Elemente, die als Element-Molekül (O₂, H₂) vorkommen, zuletzt ausgleichen. 4. Prüfen und durch den größten gemeinsamen Teiler kürzen.'),
      v.text('Spiele: ' + spieleFertig + ' beendet · Bestwert: ' + best + ' Punkte')]);
    v.intern = {
      pruefeAlle: () => AUFG.map(a => { const n = a.e.length + a.p.length, k = new Array(n).fill(1), loes = []; const rek = i => { if (i === n) { if (zaehleK(a, k).ok && k.reduce(ggT) === 1) loes.push(k.join(',')); return; } for (let q = 1; q <= KMAX; q++) { k[i] = q; rek(i + 1); } }; rek(0);
        return { id: a.id, loesungen: loes, ok: loes.length === 1 && loes[0] === a.l.join(','), max: Math.max(...a.l) }; }),
      setze: (id, k) => { const i = AUFG.findIndex(a => a.id === id); if (i >= 0) { stufe = AUFG[i].s; setzeAufgabe(i); baueRegler(); } if (k) { koef = k.slice(); koefAnz(); } },
      bewerte: () => bewerte(), zaehle: () => zaehleK(A(), koef), pruefen, reaktion, neuesSpiel, loese: () => { koef = A().l.slice(); koefAnz(); }, spiel: () => spiel, waage: w => { zeigeWaage = w; },
      zustand: () => ({ aufgabe: A().id, koef: koef.slice(), gel: [...gel.keys()], animOK, modus })
    };
  }
});

// =====================================================================
// 3) Konzentration und Sättigung
// Modell (20 °C, Annahmen dokumentiert in der Auswertung):
//   ρ(Wasser) = 1 g/mL; V(Lösung) = V(Wasser) + vs · m(gelöst)  (vs aus Dichten gesättigter Lösungen bestimmt)
//   Sättigung: m(gelöst) ≤ los · m(Wasser);  β = m/V,  c = n/V = m/(M·V)
//   Kochsalz: 35,9 g / 100 g Wasser; Saccharose ≈ 200 g / 100 g Wasser; CuSO₄·5H₂O ≈ 36 g / 100 g Wasser (= 20,0–20,7 g wasserfreies CuSO₄)
//   Kontrolle gesättigter Lösungen: NaCl 26,4 %, ρ ≈ 1,197 g/mL → ≈ 316 g/L; CuSO₄·5H₂O laut Sicherheitsdatenblättern ≈ 317 g/L Lösung
//   Fotometer: E = ε · c · d mit ε(Cu²⁺ aq, ≈ 800 nm) ≈ 12 L/(mol·cm), d = 1 cm (Lambert-Beer)
// =====================================================================
const STOFFE = {
  cuso4: { name: 'Kupfersulfat', formel: 'CuSO₄ · 5 H₂O', voll: 'Kupfer(II)-sulfat-Pentahydrat', M: 249.69, los: .36, vs: .39, rho: 2.29, stamm: 1.0, farbig: true, kr: ['#a5e0fb', '#2b9fe0'] /* Pentahydrat: leuchtend hellblaues Kristallpulver */, losText: '≈ 36 g' },
  nacl: { name: 'Kochsalz', formel: 'NaCl', voll: 'Natriumchlorid', M: 58.44, los: .359, vs: .37, rho: 2.17, stamm: 2.0, farbig: false, kr: ['#ffffff', '#cbd5e1'], losText: '35,9 g' },
  zucker: { name: 'Zucker', formel: 'C₁₂H₂₂O₁₁', voll: 'Saccharose (Haushaltszucker)', M: 342.30, los: 2.0, vs: .63, rho: 1.59, stamm: 1.0, farbig: false, kr: ['#ffffff', '#e2e8f0'], losText: '≈ 200 g' }
};
const EPS = 12; // L/(mol·cm)
const satt = s => { const S = STOFFE[s], m = S.los * 1000, V = 1000 + S.vs * m; return { beta: m / V * 1000, c: m / S.M / V * 1000 }; };
const AUFG_K = [
  { id: 'k1', titel: '① 250 mL Kochsalzlösung, β = 20 g/L', text: 'Stelle 250 mL Kochsalzlösung mit der Massenkonzentration β = 20 g/L her. Wie viel Salz brauchst du?', start: { stoff: 'nacl', mw: 0 },
    pruef: s => Math.abs(s.V - 250) <= 8 && Math.abs(s.beta - 20) <= 1 && s.mb < .01, loesung: 'm = β · V = 20 g/L · 0,25 L = 5 g Salz. Salz lösen und mit Wasser bis 250 mL auffüllen.' },
  { id: 'k2', titel: '② Kupfersulfatlösung verdünnen', text: 'Im Becherglas sind 100 mL Kupfersulfatlösung mit c = 0,5 mol/L. Verdünne sie auf c = 0,1 mol/L. Wie viel Wasser musst du zugeben?', start: { stoff: 'cuso4', V: 100, c: .5 },
    pruef: s => Math.abs(s.c - .1) <= .005 && s.mb < .01, loesung: 'c₁ · V₁ = c₂ · V₂ → V₂ = 0,5 mol/L · 100 mL : 0,1 mol/L = 500 mL. Du gibst also 400 mL Wasser zu.' },
  { id: 'k3', titel: '③ Zuckerlösung eindampfen', text: 'Im Becherglas sind 400 mL Zuckerlösung mit β = 25 g/L. Lass Wasser verdunsten, bis β = 100 g/L ist.', start: { stoff: 'zucker', V: 400, beta: 25 },
    pruef: s => Math.abs(s.beta - 100) <= 4, loesung: 'Die Zuckermasse bleibt gleich: m = 25 g/L · 0,4 L = 10 g. V₂ = 10 g : 100 g/L = 0,1 L. Es müssen etwa 300 mL Wasser verdunsten.' },
  { id: 'k4', titel: '④ Wie viel Salz löst sich?', text: 'Gib zu 100 mL Wasser so lange Kochsalz (5-g-Löffel), bis ein Bodensatz liegen bleibt. Wie viel Salz löst sich in 100 mL Wasser?', start: { stoff: 'nacl', mw: 100 },
    pruef: s => s.satt && s.mw >= 95, loesung: 'Bei 20 °C lösen sich in 100 mL Wasser höchstens 35,9 g Kochsalz. Was darüber hinaus zugegeben wird, bleibt als Bodensatz liegen: Die Lösung ist gesättigt.' },
  { id: 'k5', titel: '⑤ 250 mL Kupfersulfatlösung, c = 0,4 mol/L', text: 'Stelle 250 mL Kupfersulfatlösung mit c = 0,4 mol/L her. M(CuSO₄ · 5 H₂O) = 249,7 g/mol.', start: { stoff: 'cuso4', mw: 0 },
    pruef: s => Math.abs(s.V - 250) <= 8 && Math.abs(s.c - .4) <= .02 && s.mb < .01, loesung: 'n = c · V = 0,4 mol/L · 0,25 L = 0,1 mol; m = n · M = 0,1 mol · 249,7 g/mol ≈ 25 g. Salz lösen, dann bis 250 mL auffüllen.' },
  { id: 'k6', titel: '⑥ Aus der Stammlösung mischen', text: 'Stelle aus der Kochsalz-Stammlösung (c = 2 mol/L) 400 mL Lösung mit c = 0,5 mol/L her.', start: { stoff: 'nacl', mw: 0 },
    pruef: s => Math.abs(s.V - 400) <= 12 && Math.abs(s.c - .5) <= .025 && s.mb < .01, loesung: 'c₁ · V₁ = c₂ · V₂ → V₁ = 0,5 mol/L · 400 mL : 2 mol/L = 100 mL Stammlösung, dazu 300 mL Wasser.' }
];

L.versuch({ id: 'konzentration', fach: 'chemie', bereich: 'Teilchenmodell', icon: '🧂', titel: 'Konzentration und Sättigung', jg: '7–10',
  kurz: 'Salz, Zucker oder Kupfersulfat in Wasser lösen, verdünnen, eindampfen und abgießen. Messgerät und Fotometer zeigen Konzentration (g/L, mol/L) und Extinktion; ab der Löslichkeitsgrenze bleibt ein Bodensatz. Teilchenlupe und Verdünnungsaufgaben.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let stoff = 'cuso4', mw = 250, mg = 0, mb = 0, zugabe = 0, ruehren = false, verd = 0, giessen = null, loeffel = 5, modus = 'konz', werte = false, lupeAn = false, zeit = 0, phase = 0;
    let sonde = { x: .5, y: .5 }, lupe = { x: .3, y: .8 }, zieh = null, krist = [], lAnim = null, abfall = 0, loest = 0, mess = [], aufg = null, aufgMeld = null, schlieren = 0;
    let ruehrerBenutzt = false, gemessen = false, wasserNach = 0, verdSatt = 0, lupeL = false, lupeK = false, imGlas = false;
    const aufgGel = new Set(), TL = [], TW = [];
    const S = () => STOFFE[stoff];
    const Vol = () => mw + S().vs * mg, beta = () => Vol() > .5 ? mg / Vol() * 1000 : 0, konz = () => beta() / S().M, gesaettigt = () => mb > .05 && mw > .5 && mg >= S().los * mw * .995;
    const ext = () => S().farbig ? EPS * konz() : 0;
    let voll = false;
    const neu = (V, st) => { if (st) stoff = st; mw = V; mg = 0; mb = 0; zugabe = 0; abfall = 0; krist = []; TL.length = 0; lAnim = null; };
    const wasser = d => { const frei = 1000 - Vol(); d = Math.min(d, frei); if (d <= 0) { if (giessen !== 'wasser' || !voll) L.toast('Das Becherglas ist voll (1 L).'); voll = true; return; } voll = false; mw += d; if (gemessen) wasserNach += d; };
    const stamm = d => { const frei = 1000 - Vol(); d = Math.min(d, frei); if (d <= 0) { if (!voll) L.toast('Das Becherglas ist voll (1 L).'); voll = true; return; } voll = false; const m = S().stamm * S().M * d / 1000; mw += d - S().vs * m; mg += m; };
    const ab = d => { const V0 = Vol(); if (V0 <= .01) { mw = 0; mg = 0; return; } d = Math.min(d, V0); const f = d / V0; mw -= f * mw; mg -= f * mg; abfall += d; if (mw < 1e-3) { mw = 0; mg = 0; } };
    const verdunste = d => { d = Math.min(mw, d); if (gesaettigt()) verdSatt += d; mw -= d; };
    const loeffelGeben = () => { const St = S(), ges = mg + mb + loeffel, cap = St.los * mw, Vp = mw + St.vs * Math.min(ges, cap) + Math.max(0, ges - cap) / St.rho;
      if (Vp > 1060) { L.toast('Das Becherglas würde überlaufen – gieße zuerst etwas ab.'); return; } mb += loeffel; zugabe += loeffel; lAnim = { t: 0, g: loeffel, fallen: false }; };
    const geo = () => { const W = C.w, H = C.h, k = skal(C), tisch = Math.round(H * .9), b = Math.min(W * .25, H * .36), hh = b * 1.22, bx = W * .3, boden = tisch - 26 * k; return { W, H, k, tisch, b, hh, bx, boden, oben: boden - hh, px: W * .58, dx: bx - b * .62 - 62 * k }; };
    const pegel = G => G.boden - G.hh * .85 * (Vol() + mb / S().rho) / 1000;
    const haufen = G => mb > .05 ? Math.max(3 * G.k, Math.min(G.hh * .5, (mb / S().rho) / 1000 * G.hh * .85 * 2.6)) : 0;
    const zonen = G => { const k = G.k; return [['hahn', G.bx - G.b * .2 - 62 * k, G.oben - 124 * k, 84 * k, 90 * k], ['flasche', G.bx + G.b * .16, G.oben - 130 * k, 76 * k, 110 * k], ['dose', G.dx - 36 * k, G.tisch - 100 * k, 72 * k, 136 * k],
      ['ablass', G.bx + G.b / 2 - 4 * k, G.boden - 40 * k, 72 * k, 44 * k], ['ruehrer', G.bx - G.b * .62, G.boden, G.b * 1.24, 26 * k]]; };
    const aktion = art => { if (art === 'hahn') giessen = 'wasser'; else if (art === 'flasche') giessen = 'stamm'; else if (art === 'ablass') giessen = 'ab'; else if (art === 'dose') loeffelGeben(); else if (art === 'ruehrer') { ruehren = !ruehren; ruehrerBenutzt = ruehrerBenutzt || ruehren; ruehrK.zeige(); } v.aktualisiere(); };
    v.zeiger(C.cv, {
      down: p => { const G = geo(), k = G.k, sx = sonde.x * G.W, sy = sonde.y * G.H;
        if (Math.abs(p.x - sx) < 20 * k && p.y > sy - 140 * k && p.y < sy + 10) { zieh = { art: 'sonde', dx: sx - p.x, dy: sy - p.y }; return; }
        if (lupeAn) { const lx = lupe.x * G.W, ly = lupe.y * G.H; if (Math.hypot(p.x - lx, p.y - ly) < 86 * k || Math.hypot(p.x - (lx + 86 * k), p.y - (ly + 86 * k)) < 34 * k) { zieh = { art: 'lupe', dx: lx - p.x, dy: ly - p.y }; return; } }
        for (const [art, x, y, w, hh] of zonen(G)) if (p.x > x && p.x < x + w && p.y > y && p.y < y + hh) { aktion(art); return; } },
      move: p => { if (!zieh) return; const G = geo(), o = zieh.art === 'sonde' ? sonde : lupe; o.x = L.clamp((p.x + zieh.dx) / G.W, .03, .97); o.y = L.clamp((p.y + zieh.dy) / G.H, zieh.art === 'sonde' ? .3 : .12, .97); },
      up: () => { zieh = null; giessen = null; v.aktualisiere(); } });

    // --- Physik je Zeitschritt ---
    const schritt = dt => { const St = S();
      if (giessen === 'wasser') wasser(90 * dt); else if (giessen === 'stamm') stamm(45 * dt); else if (giessen === 'ab') ab(70 * dt);
      if (verd > 0 && mw > 0) verdunste(verd * dt);
      const cap = St.los * mw; loest = 0;
      if (mb > 0 && mg < cap) { const d = Math.min(mb, cap - mg, (ruehren ? 4 : .9) * (1 + 1.2 * Math.sqrt(mb)) * dt * Math.max(.5, 1 - mg / Math.max(cap, 1e-9))); mg += d; mb -= d; loest = d / dt; } /* Zeitraffer: Rühren beschleunigt das Lösen etwa 4-fach */
      else if (mg > cap + 1e-9) { const ex = mg - cap, d = Math.min(ex, Math.max(ex * Math.min(1, dt * 2.5), .5 * dt)); mg -= d; mb += d; }
      if (mb < 1e-6) mb = 0; if (mg < 1e-9) mg = 0;
      schlieren += ((loest > .03 ? 1 : 0) - schlieren) * Math.min(1, dt * 2);
      if (ruehren) phase += dt * 14; };
    // Farbe der Lösung: Wasser leicht bläulich; Kupfersulfat nach Lambert-Beer (Rot wird am stärksten absorbiert)
    const fluessigFarbe = () => { const cc = S().farbig ? konz() : 0, T = [2.2, .75, .18].map(a => Math.pow(10, -a * cc)); return `rgba(${Math.round(196 * T[0])},${Math.round(226 * T[1])},${Math.round(250 * T[2])},${(.5 + .42 * (1 - T[0])).toFixed(3)})`; };
    const fmtB = b => b < 10 ? z(b, 2) : b < 100 ? z(b, 1) : z(b, 0), fmtC = q => q < 1 ? z(q, 3) : z(q, 2);
    const sondeIn = G => { const sx = sonde.x * G.W, sy = sonde.y * G.H; return Vol() > 2 && Math.abs(sx - G.bx) < G.b / 2 - 8 * G.k && sy > pegel(G) + 4 && sy < G.boden - 2; };

    // --- Teilchen in der Lupe ---
    const neuT = t => ({ x: Math.random() * 1.6 - .8, y: Math.random() * 1.6 - .8, w: Math.random() * 6.28, t, ph: Math.random() * 6.28 });
    const wasserM = (x, y, w, s) => { kugel(c, x, y, 5.2 * s, '#fecaca', '#dc2626'); [-1, 1].forEach(q => kugel(c, x + Math.cos(w + q * .91) * 5.6 * s, y + Math.sin(w + q * .91) * 5.6 * s, 3.3 * s, '#ffffff', '#94a3b8')); };
    const ion = (x, y, r, f, txt, s) => { kugel(c, x, y, r, f[0], f[1]); c.fillStyle = '#fff'; schrift(c, Math.max(9, r * .95), 800); c.textAlign = 'center'; mitte(c, txt, x, y + .5); };
    const sulfat = (x, y, w, s) => { [0, 1, 2, 3].forEach(q => kugel(c, x + Math.cos(w + q * Math.PI / 2) * 6.6 * s, y + Math.sin(w + q * Math.PI / 2) * 6.6 * s, 4 * s, '#fecaca', '#dc2626')); kugel(c, x, y, 4.8 * s, '#fef08a', '#ca8a04'); c.fillStyle = '#7c2d12'; schrift(c, 9 * s, 800); c.textAlign = 'center'; c.fillText('2−', x + 9 * s, y - 8 * s); };
    const saccharose = (x, y, w, s) => { c.save(); c.translate(x, y); c.rotate(w); const ring = (cx, n, r, oI) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .3; P.push([cx + Math.cos(a) * r, Math.sin(a) * r]); }
        c.strokeStyle = 'rgba(71,85,105,.8)'; c.lineWidth = 1.6 * s; c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.stroke(); P.forEach(([px, py], i) => kugel(c, px, py, (i === oI ? 2.8 : 2.6) * s, i === oI ? '#fecaca' : '#cbd5e1', i === oI ? '#dc2626' : '#475569'));
        P.forEach(([px, py], i) => { if (i !== oI && i % 2) kugel(c, px * 1.45 - cx * .45, py * 1.45, 2.3 * s, '#fecaca', '#dc2626'); }); };
      ring(-8 * s, 6, 6.5 * s, 0); ring(8.5 * s, 5, 5.6 * s, 3); kugel(c, 0, -1 * s, 2.6 * s, '#fecaca', '#dc2626'); c.restore(); };
    const gitter = (x0, y0, w, hh, s) => { const St = stoff, d = St === 'zucker' ? 26 * s : 15 * s; for (let gy = y0 + d * .5, r = 0; gy < y0 + hh; gy += d, r++) for (let gx = x0 + d * .5 + (r % 2) * (St === 'zucker' ? d * .5 : 0), q = 0; gx < x0 + w; gx += d, q++) {
      if (St === 'nacl') { if ((q + r) % 2) ion(gx, gy, 7 * s, ['#bbf7d0', '#16a34a'], '−', s); else ion(gx, gy, 4.6 * s, ['#e9d5ff', '#7e22ce'], '+', s); }
      else if (St === 'cuso4') { if ((q + r) % 2) sulfat(gx, gy, .3, s * .75); else ion(gx, gy, 4.8 * s, ['#93c5fd', '#1d4ed8'], '2+', s); }
      else saccharose(gx, gy, .4 * ((q + r) % 2 ? 1 : -1), s * .7); } };
    const zeichneLupe = (G, fl, hH) => { const k = G.k, lx = lupe.x * G.W, ly = lupe.y * G.H, R = 80 * k, innen = Math.abs(lx - G.bx) < G.b / 2 - 4 * k && ly < G.boden && ly > G.oben, nass = innen && ly > fl && Vol() > 2;
      const nD = nass && konz() > .002 ? L.clamp(Math.round(konz() * 2.6), 1, 14) : 0, ionisch = stoff !== 'zucker', soll = ionisch ? nD * 2 : nD; /* Teilchenzahl proportional zu c (nicht maßstäblich) */
      while (TL.length < soll) TL.push(neuT(TL.length % 2)); TL.length = soll; while (TW.length < 28) TW.push(neuT(0));
      const kr = innen && mb > .05 && ly > G.boden - hH - R * .7; lupeL = lupeL || (nass && nD > 0); lupeK = lupeK || kr;
      c.save(); c.beginPath(); c.arc(lx, ly, R, 0, 7); c.clip();
      c.fillStyle = nass ? (S().farbig ? fluessigFarbe().replace(/[\d.]+\)$/, '1)') : (L.dunkel() ? '#1e3a5f' : '#e0f2fe')) : (L.dunkel() ? '#111827' : '#f8fafc'); c.fillRect(lx - R, ly - R, 2 * R, 2 * R);
      if (nass) { const s = k * 1.15, gb = kr ? L.clamp(ly + (G.boden - hH - ly) * 3, ly - R * .7, ly + R * .55) : ly + R * 2; /* Kristalloberfläche, etwa 3-fach vergrößert */ const bew = (p, f) => { p.x += (Math.random() - .5) * .05 * f; p.y += (Math.random() - .5) * .05 * f; p.w += (Math.random() - .5) * .3; const d = Math.hypot(p.x, p.y); if (d > .9) { p.x *= .9 / d; p.y *= .9 / d; } };
        TW.forEach(p => { bew(p, 1); const px = lx + p.x * R, py = ly + p.y * R; if (py < gb - 5 * s) wasserM(px, py, p.w, s); });
        TL.forEach(p => { bew(p, .6); const px = lx + p.x * R, py = ly + p.y * R; if (py > gb - 6 * s) return;
          if (stoff === 'nacl') { if (p.t) ion(px, py, 7 * s, ['#bbf7d0', '#16a34a'], '−', s); else ion(px, py, 4.6 * s, ['#e9d5ff', '#7e22ce'], '+', s); }
          else if (stoff === 'cuso4') { if (p.t) sulfat(px, py, p.w, s); else ion(px, py, 5 * s, ['#93c5fd', '#1d4ed8'], '2+', s); }
          else saccharose(px, py, p.w, s); });
        if (kr) { c.fillStyle = S().farbig ? 'rgba(30,64,175,.25)' : 'rgba(226,232,240,.8)'; c.fillRect(lx - R, gb, 2 * R, R * 2); gitter(lx - R, gb + 2, 2 * R, R * 2, s); } }
      else { c.fillStyle = L.farbe('muted'); schrift(c, 13 * k, 600); c.textAlign = 'center'; c.fillText(innen ? 'Luft über der Lösung' : 'Lupe über die', lx, ly - 4 * k); if (!innen) c.fillText('Lösung schieben', lx, ly + 14 * k); }
      c.restore();
      c.strokeStyle = '#334155'; c.lineWidth = 9 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + R * .74, ly + R * .74); c.lineTo(lx + R * 1.12, ly + R * 1.12); c.stroke(); c.lineCap = 'butt';
      c.strokeStyle = '#1f2937'; c.lineWidth = 6 * k; c.beginPath(); c.arc(lx, ly, R, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly, R - 4 * k, 3.5, 4.6); c.stroke();
      pille(c, lx, ly - R - 14 * k, nass ? (nD ? (stoff === 'nacl' ? 'Na⁺ und Cl⁻ zwischen Wassermolekülen' : stoff === 'cuso4' ? 'Cu²⁺ und SO₄²⁻ zwischen Wassermolekülen' : 'Zuckermoleküle zwischen Wassermolekülen') : 'nur Wassermoleküle') + (kr ? ' · unten: Kristall' : '') : 'Teilchenlupe', 'rgba(15,23,42,.85)', '#fff', 12 * k); };

    v.loop(dt => { zeit += dt; schritt(dt); const G = geo(), { W, H, k, b, hh, bx, boden, oben, tisch } = G, ink = L.farbe('text'), mut = L.farbe('muted'), St = S(); c.clearRect(0, 0, W, H); M.labor(c, W, H, .9, { raum: true });
      const fl = pegel(G), hH = haufen(G), farbe = fluessigFarbe(), lfl = Vol() > .5 ? fl : boden + 4;
      // Magnetrührer (Platte bleibt bei 20 °C)
      { /* Magnetrührer: lackiertes Gehäuse, weiße Keramik-Stellfläche, Bedienfolie mit Anzeige, Leuchte und Drehknopf */
        const rx0 = bx - b * .62, rw = b * 1.24, rh = tisch - boden, my = boden + rh * .58; M.schatten(c, bx, tisch + 2, rw * 1.1, 8);
        const gg = c.createLinearGradient(0, boden, 0, tisch); gg.addColorStop(0, '#f3f5f7'); gg.addColorStop(.25, '#d9dee4'); gg.addColorStop(1, '#9aa3ae'); c.fillStyle = gg; L.rr(c, rx0, boden, rw, rh, 6 * k); c.fill(); c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = 1; c.stroke();
        const kg = c.createLinearGradient(rx0, 0, rx0 + rw, 0); kg.addColorStop(0, '#d7dade'); kg.addColorStop(.3, '#ffffff'); kg.addColorStop(1, '#c9cdd3'); c.fillStyle = kg; L.rr(c, rx0 + 6 * k, boden + 1, rw - 12 * k, 5 * k, 2 * k); c.fill(); c.strokeStyle = 'rgba(60,70,84,.35)'; c.stroke();
        const fx = rx0 + 8 * k, fw = rw * .58, fh = rh - 12 * k, fy = boden + 8 * k, fg = c.createLinearGradient(0, fy, 0, fy + fh); fg.addColorStop(0, '#39424f'); fg.addColorStop(1, '#1c222b'); c.fillStyle = fg; L.rr(c, fx, fy, fw, fh, 3 * k); c.fill();
        c.fillStyle = '#05070a'; L.rr(c, fx + 4 * k, fy + 2.5 * k, fw * .5, fh - 5 * k, 2 * k); c.fill(); c.fillStyle = ruehren ? '#7ee2a8' : '#5b6675'; schrift(c, Math.min(10 * k, fh * .62), 700); c.textAlign = 'center'; mitte(c, ruehren ? 'Rührer an' : 'Rührer aus', fx + 4 * k + fw * .25, fy + fh / 2);
        c.fillStyle = '#c7d0da'; schrift(c, 9.5 * k, 700); mitte(c, '20 °C', fx + fw * .78, fy + fh / 2);
        c.fillStyle = ruehren ? '#22c55e' : '#3d4652'; c.beginPath(); c.arc(rx0 + rw - 40 * k, my, 3.6 * k, 0, 7); c.fill(); if (ruehren) M.leuchten(c, rx0 + rw - 40 * k, my, 12 * k, [34, 197, 94], .6);
        const kx = rx0 + rw - 18 * k, kr = Math.min(9 * k, rh * .36), kn = c.createRadialGradient(kx - kr * .35, my - kr * .4, 1, kx, my, kr); kn.addColorStop(0, '#6b7482'); kn.addColorStop(1, '#14181e'); c.fillStyle = kn; c.beginPath(); c.arc(kx, my, kr, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .8; c.stroke();
        const wa = ruehren ? -.4 : -2.4; c.strokeStyle = '#f1f5f9'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(kx, my); c.lineTo(kx + Math.cos(wa) * kr * .75, my + Math.sin(wa) * kr * .75); c.stroke(); }
      // Messsonde (vor dem Becherglas gezeichnet: der eingetauchte Teil liegt hinter der Lösung)
      const sx = sonde.x * W, sy = sonde.y * H, rod = 132 * k;
      { /* Tauchsonde: schwarzer Kunststoffschaft mit Griffzone und Knickschutz; Messkopf mit zwei Edelstahl-Elektroden bzw. (Fotometer) mit Messspalt, LED und Fotodiode */
        const sw = 12 * k, sg = c.createLinearGradient(sx - sw / 2, 0, sx + sw / 2, 0); sg.addColorStop(0, '#07090c'); sg.addColorStop(.28, '#4b5462'); sg.addColorStop(.55, '#232933'); sg.addColorStop(1, '#05070a');
        c.fillStyle = '#111418'; c.beginPath(); c.moveTo(sx - 3 * k, sy - rod - 12 * k); c.lineTo(sx + 3 * k, sy - rod - 12 * k); c.lineTo(sx + 5.5 * k, sy - rod + 1); c.lineTo(sx - 5.5 * k, sy - rod + 1); c.closePath(); c.fill(); /* Knickschutz */
        c.fillStyle = sg; L.rr(c, sx - sw / 2, sy - rod, sw, rod - (modus === 'foto' ? 30 : 26) * k, 4 * k); c.fill();
        const gw = 15 * k, gg2 = c.createLinearGradient(sx - gw / 2, 0, sx + gw / 2, 0); gg2.addColorStop(0, '#0b0e12'); gg2.addColorStop(.3, '#5a6371'); gg2.addColorStop(.6, '#2a313b'); gg2.addColorStop(1, '#090b0e'); c.fillStyle = gg2; L.rr(c, sx - gw / 2, sy - rod + 2 * k, gw, 34 * k, 5 * k); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const yy = sy - rod + 8 * k + i * 5 * k; c.beginPath(); c.moveTo(sx - gw / 2 + 2, yy); c.lineTo(sx + gw / 2 - 2, yy); c.stroke(); } /* Griffrillen */
        if (modus === 'foto') { const hy = sy - 30 * k; c.fillStyle = sg; L.rr(c, sx - 8 * k, hy, 16 * k, 10 * k, 2 * k); c.fill(); for (const s of [-1, 1]) { c.fillStyle = sg; L.rr(c, sx + s * 5.5 * k - 2.5 * k, hy + 8 * k, 5 * k, 22 * k, 2 * k); c.fill(); }
          c.fillStyle = '#ef4444'; c.beginPath(); c.arc(sx - 3 * k, sy - 10 * k, 1.6 * k, 0, 7); c.fill(); M.leuchten(c, sx - 3 * k, sy - 10 * k, 6 * k, [239, 68, 68], .8); c.fillStyle = '#93c5fd'; c.fillRect(sx + 2.4 * k, sy - 12 * k, 1.4 * k, 4 * k); }
        else { const hy = sy - 26 * k, hg = c.createLinearGradient(sx - 6 * k, 0, sx + 6 * k, 0); hg.addColorStop(0, '#5b6472'); hg.addColorStop(.35, '#c3cad3'); hg.addColorStop(1, '#4a525e'); c.fillStyle = hg; L.rr(c, sx - 6 * k, hy, 12 * k, 26 * k, 3 * k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8; c.stroke();
          c.fillStyle = 'rgba(10,14,20,.55)'; L.rr(c, sx - 4.5 * k, hy + 8 * k, 9 * k, 16 * k, 2 * k); c.fill(); for (const s of [-1, 1]) { c.fillStyle = M.metall(c, sx + s * 2.2 * k - 1, 0, 2, 0, false, 'chrom'); c.fillRect(sx + s * 2.2 * k - .9 * k, hy + 9 * k, 1.8 * k, 14 * k); } } }
      c.fillStyle = '#e2e8f0'; schrift(c, 8.5 * k, 700); c.save(); c.translate(sx + 3 * k, sy - rod + 72 * k); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText(modus === 'foto' ? 'FOTOMETER' : 'SONDE', 0, 0); c.restore();
      // Becherglas (1000 mL) mit Lösung, Bodensatz, Rührfisch, Schlieren
      M.becherglas(c, bx, boden, b, hh, lfl, farbe, { skala: { n: 10, t: i => (i * 100) + ' mL' }, welle: ruehren ? 1.2 : (giessen ? 1.6 : .4), innen: () => {
        const fw = b * .3, sw = Math.abs(Math.cos(phase)) * fw + 6 * k; c.fillStyle = '#f8fafc'; L.rr(c, bx - sw / 2, boden - 9 * k, sw, 7 * k, 3.5 * k); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke();
        if (ruehren && Vol() > 30) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const y = boden - (boden - fl) * (.25 + i * .18), a = phase * .3 + i; c.beginPath(); c.ellipse(bx, y, b * .32 - i * 6 * k, 5 * k, 0, a, a + 2.2); c.stroke(); } }
        if (hH > 0) { const w = Math.min(b * .92, hH * 5 + 30 * k), g = c.createLinearGradient(0, boden - hH, 0, boden); g.addColorStop(0, St.kr[0]); g.addColorStop(1, St.kr[1]); c.fillStyle = g;
          c.beginPath(); c.moveTo(bx - w / 2, boden); c.bezierCurveTo(bx - w * .28, boden - hH * .9, bx - w * .12, boden - hH, bx, boden - hH); c.bezierCurveTo(bx + w * .12, boden - hH, bx + w * .28, boden - hH * .9, bx + w / 2, boden); c.closePath(); c.fill();
          const rnd = L.zufall(5); for (let i = 0; i < Math.min(60, 8 + mb); i++) { const qx = (rnd() - .5) * w * .8, qy = boden - rnd() * hH * (1 - Math.abs(qx) / (w * .5)) * .9, s = (2 + rnd() * 2.5) * k; c.fillStyle = stoff === 'cuso4' ? (rnd() < .5 ? '#1e40af' : '#60a5fa') : (rnd() < .5 ? '#ffffff' : '#cbd5e1'); c.save(); c.translate(bx + qx, qy); c.rotate(stoff === 'cuso4' ? .7 : stoff === 'nacl' ? 0 : rnd()); c.fillRect(-s / 2, -s / 2, s, s * (stoff === 'cuso4' ? 1.6 : 1)); c.restore(); } }
        if (schlieren > .02 && Vol() > 5) { c.strokeStyle = St.farbig ? `rgba(29,78,216,${.4 * schlieren})` : `rgba(255,255,255,${.5 * schlieren})`; c.lineWidth = 2.5 * k; for (let i = 0; i < 6; i++) { const x0 = bx + (i - 2.5) * b * .07; c.beginPath(); for (let y = boden - hH; y > fl + 6; y -= 5) { const q = (boden - hH - y) / Math.max(1, boden - hH - fl); c.lineTo(x0 + Math.sin(y * .06 + zeit * 2 + i) * 6 * k * (1 + q * 2) + (ruehren ? Math.sin(phase * .2) * q * 20 * k : 0), y); } c.stroke(); } }
        krist.forEach(p => { if (p.y > fl) { c.fillStyle = St.kr[1]; c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } }); } });
      // Ablasshahn rechts unten, Abfallbecher
      const ax = bx + b / 2, ay = boden - 16 * k, ox = ax + 58 * k, kante4 = 'rgba(30,38,48,.55)'; /* Ablaufrohr mit Kugelhahn: Hebel quer zum Rohr = zu (rot), längs = offen (grün) */
      c.lineWidth = .8; c.strokeStyle = kante4; c.fillStyle = M.metall(c, 0, ay - 4.5 * k, 0, 9 * k, true, 'chrom'); c.fillRect(ax - 1, ay - 4.5 * k, 62 * k, 9 * k); c.strokeRect(ax - 1, ay - 4.5 * k, 62 * k, 9 * k);
      c.fillStyle = M.metall(c, ox - 4.5 * k, 0, 9 * k, 0, false, 'chrom'); c.fillRect(ox - 4.5 * k, ay - 4.5 * k, 9 * k, 16 * k); c.strokeRect(ox - 4.5 * k, ay - 4.5 * k, 9 * k, 16 * k); c.fillStyle = M.metall(c, ax + 12 * k, 0, 19 * k, 0); L.rr(c, ax + 12 * k, ay - 8 * k, 19 * k, 16 * k, 3 * k); c.fill(); c.stroke(); c.fillStyle = M.metall(c, ax + 19 * k, 0, 5 * k, 0, false, 'chrom'); c.fillRect(ax + 19 * k, ay - 13 * k, 5 * k, 6 * k);
      { const auf = giessen === 'ab', hg = c.createLinearGradient(0, -4 * k, 0, 4 * k); hg.addColorStop(0, auf ? '#4ade80' : '#f87171'); hg.addColorStop(.45, auf ? '#16a34a' : '#dc2626'); hg.addColorStop(1, auf ? '#14532d' : '#7f1d1d'); c.save(); c.translate(ax + 21.5 * k, ay - 15 * k); c.rotate(auf ? 0 : -Math.PI / 2 + .25); c.fillStyle = hg; L.rr(c, -5 * k, -4 * k, 26 * k, 8 * k, 4 * k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, -2.6 * k, 16 * k, 1.2 * k); c.restore(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.arc(ax + 21.5 * k, ay - 15 * k, 2.6 * k, 0, 7); c.fill(); c.strokeStyle = kante4; c.stroke(); }
      const wb = 62 * k, wh = 28 * k; /* flache Auffangschale unter dem Auslauf */
      if (giessen === 'ab' && Vol() > .5 && fl < ay) { c.fillStyle = farbe; c.fillRect(ox - 2 * k, ay + 11 * k, 5 * k, tisch - 4 * k - ay - 11 * k); }
      M.becherglas(c, ox, tisch, wb, wh, abfall > 0 ? tisch - wh * .85 * Math.min(1, .15 + abfall / 2500) : null, 'rgba(148,163,184,.55)');
      c.fillStyle = mut; schrift(c, Math.max(12, 10.5 * k), 700); c.textAlign = 'center'; c.fillText('Auffangschale', ox, tisch + 14 * k); c.textAlign = 'left'; c.fillText('Ablasshahn (halten)', ax + 8 * k, ay - 46 * k);
      // Wasserhahn
      const hx = bx - b * .2, hy = oben - 52 * k, ry = hy - 39 * k, vx2 = hx - 52 * k; /* Wandarmatur: verchromtes Rohr mit Bogen, Ventil mit blauem Griff (kaltes Wasser), Strahlregler */
      c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = .8; c.fillStyle = M.metall(c, 0, ry - 7 * k, 0, 14 * k, true, 'chrom'); c.fillRect(0, ry - 7 * k, hx - 14 * k, 14 * k); c.strokeRect(-2, ry - 7 * k, hx - 14 * k + 2, 14 * k); c.fillStyle = M.metall(c, 0, ry - 13 * k, 0, 26 * k, true); c.fillRect(0, ry - 13 * k, 7 * k, 26 * k); c.strokeRect(-2, ry - 13 * k, 9 * k, 26 * k);
      c.lineCap = 'butt'; c.beginPath(); c.arc(hx - 14 * k, ry + 14 * k, 14 * k, -Math.PI / 2, 0); c.strokeStyle = '#4d5661'; c.lineWidth = 14 * k + 1.6; c.stroke(); c.strokeStyle = '#aab4bf'; c.lineWidth = 14 * k; c.stroke(); c.beginPath(); c.arc(hx - 14 * k, ry + 14 * k, 16.5 * k, -Math.PI / 2, 0); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3 * k; c.stroke(); c.beginPath(); c.arc(hx - 14 * k, ry + 14 * k, 9.5 * k, -Math.PI / 2, 0); c.strokeStyle = 'rgba(40,50,62,.35)'; c.lineWidth = 3 * k; c.stroke();
      c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = .8; c.fillStyle = M.metall(c, hx - 7 * k, 0, 14 * k, 0, false, 'chrom'); c.fillRect(hx - 7 * k, ry + 14 * k, 14 * k, hy - ry - 22 * k); c.strokeRect(hx - 7 * k, ry + 14 * k, 14 * k, hy - ry - 22 * k); c.fillStyle = M.metall(c, hx - 9 * k, 0, 18 * k, 0); L.rr(c, hx - 9 * k, hy - 10 * k, 18 * k, 10 * k, 2 * k); c.fill(); c.stroke(); c.beginPath(); for (let i = -6; i <= 6; i += 3) { c.moveTo(hx + i * k, hy - 8 * k); c.lineTo(hx + i * k, hy - 1); } c.stroke();
      c.fillStyle = M.metall(c, vx2 - 10 * k, 0, 20 * k, 0); L.rr(c, vx2 - 10 * k, ry - 11 * k, 20 * k, 22 * k, 4 * k); c.fill(); c.stroke(); c.fillStyle = M.metall(c, vx2 - 3.5 * k, 0, 7 * k, 0, false, 'chrom'); c.fillRect(vx2 - 3.5 * k, ry - 22 * k, 7 * k, 11 * k); c.strokeRect(vx2 - 3.5 * k, ry - 22 * k, 7 * k, 11 * k);
      { const gg = c.createLinearGradient(0, -5 * k, 0, 5 * k); gg.addColorStop(0, '#93c5fd'); gg.addColorStop(.45, '#2563eb'); gg.addColorStop(1, '#1e3a8a'); c.save(); c.translate(vx2, ry - 25 * k); c.rotate(giessen === 'wasser' ? .6 : 0); c.fillStyle = gg; L.rr(c, -18 * k, -5 * k, 36 * k, 10 * k, 5 * k); c.fill(); c.strokeStyle = 'rgba(10,20,60,.55)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-12 * k, -3.4 * k, 24 * k, 1.4 * k); c.fillStyle = '#e5e7eb'; c.beginPath(); c.arc(0, 0, 3.2 * k, 0, 7); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = mut; schrift(c, Math.max(12, 11 * k), 700); c.textAlign = 'center'; c.fillText('Wasser (halten)', hx - 20 * k, hy - 72 * k);
      if (giessen === 'wasser' && !voll) { const g = c.createLinearGradient(hx - 4 * k, 0, hx + 6 * k, 0); g.addColorStop(0, 'rgba(147,197,253,.5)'); g.addColorStop(.5, 'rgba(219,234,254,.95)'); g.addColorStop(1, 'rgba(147,197,253,.5)'); c.fillStyle = g; c.fillRect(hx - 3 * k, hy, 8 * k, Math.min(fl, boden) - hy); }
      // Vorratsflasche (Stammlösung)
      const fx = G.bx + b * .16 + 38 * k, fy = oben - 76 * k, kipp = giessen === 'stamm' ? -1.05 : 0; c.save(); c.translate(fx, fy); c.rotate(kipp); /* Braunglasflasche mit Schulter, Hals und Schraubkappe */
      const flForm = () => { c.beginPath(); c.moveTo(-9 * k, -54 * k); c.lineTo(-9 * k, -42 * k); c.bezierCurveTo(-9 * k, -34 * k, -26 * k, -36 * k, -26 * k, -22 * k); c.lineTo(-26 * k, 33 * k); c.quadraticCurveTo(-26 * k, 40 * k, -19 * k, 40 * k); c.lineTo(19 * k, 40 * k); c.quadraticCurveTo(26 * k, 40 * k, 26 * k, 33 * k); c.lineTo(26 * k, -22 * k); c.bezierCurveTo(26 * k, -36 * k, 9 * k, -34 * k, 9 * k, -42 * k); c.lineTo(9 * k, -54 * k); c.closePath(); };
      const fg = c.createLinearGradient(-26 * k, 0, 26 * k, 0); fg.addColorStop(0, 'rgba(84,32,6,.95)'); fg.addColorStop(.16, 'rgba(160,80,24,.9)'); fg.addColorStop(.32, 'rgba(214,134,58,.86)'); fg.addColorStop(.52, 'rgba(165,84,26,.9)'); fg.addColorStop(1, 'rgba(70,26,4,.96)'); flForm(); c.fillStyle = fg; c.fill();
      c.save(); flForm(); c.clip(); c.fillStyle = 'rgba(40,14,0,.32)'; c.fillRect(-26 * k, -16 * k, 52 * k, 58 * k); c.fillStyle = 'rgba(255,225,190,.5)'; L.rr(c, -20 * k, -24 * k, 3.6 * k, 58 * k, 1.8 * k); c.fill(); c.fillStyle = 'rgba(255,225,190,.22)'; c.fillRect(17 * k, -20 * k, 2.4 * k, 52 * k); c.fillStyle = 'rgba(255,225,190,.5)'; c.fillRect(-6 * k, -52 * k, 2 * k, 12 * k); c.restore(); flForm(); c.strokeStyle = 'rgba(40,14,0,.8)'; c.lineWidth = 1.1; c.stroke();
      if (!kipp) { c.fillStyle = M.metall(c, -11 * k, 0, 22 * k, 0, false, 'dunkel'); L.rr(c, -11 * k, -63 * k, 22 * k, 13 * k, 2.5 * k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .8; c.stroke(); c.beginPath(); for (let i = -8; i <= 8; i += 3.2) { c.moveTo(i * k, -61 * k); c.lineTo(i * k, -52 * k); } c.stroke(); } else { c.fillStyle = 'rgba(30,10,0,.7)'; c.beginPath(); c.ellipse(0, -54 * k, 9 * k, 2.4 * k, 0, 0, 7); c.fill(); }
      c.fillStyle = '#fdfdfb'; L.rr(c, -22 * k, -16 * k, 44 * k, 36 * k, 3 * k); c.fill(); { const eg = c.createLinearGradient(-22 * k, 0, 22 * k, 0); eg.addColorStop(0, 'rgba(0,0,0,.2)'); eg.addColorStop(.25, 'rgba(0,0,0,0)'); eg.addColorStop(.75, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.24)'); c.fillStyle = eg; c.fill(); } c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = '#111827'; schrift(c, 8.5 * k, 800); c.textAlign = 'center'; c.fillText(St.formel.split(' ')[0], 0, -5 * k); schrift(c, 8 * k, 700); c.fillText('c = ' + z(St.stamm, 1), 0, 6 * k); c.fillText('mol/L', 0, 15 * k); c.restore();
      c.fillStyle = mut; schrift(c, Math.max(12, 11 * k), 700); c.textAlign = 'center'; c.fillText('Stammlösung (halten)', fx, oben - 148 * k);
      if (giessen === 'stamm' && !voll) { const mx = fx + 52 * k * Math.sin(kipp), my = fy - 52 * k * Math.cos(kipp); /* Flaschenhals nach dem Kippen */ c.strokeStyle = St.farbig ? 'rgba(37,99,235,.75)' : 'rgba(219,234,254,.95)'; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(mx, my); c.quadraticCurveTo(mx - 10 * k, my + 10 * k, mx - 12 * k, Math.min(fl, boden)); c.stroke(); }
      // Vorratsdose mit Löffel
      const dx0 = G.dx, dkl = L.dunkel(); M.schatten(c, dx0, tisch + 2, 80 * k, 5, .28); /* Vorratsdose (Kunststoff, offen): Zylinder mit Pulver, farbiges Etikett */
      { const dg = c.createLinearGradient(dx0 - 30 * k, 0, dx0 + 30 * k, 0); dg.addColorStop(0, dkl ? '#2f3a48' : '#b9c2cc'); dg.addColorStop(.3, dkl ? '#64748b' : '#ffffff'); dg.addColorStop(.6, dkl ? '#4b5a6c' : '#eef1f4'); dg.addColorStop(1, dkl ? '#232c38' : '#a3adb8'); c.fillStyle = dg; L.rr(c, dx0 - 30 * k, tisch - 60 * k, 60 * k, 60 * k, 6 * k); c.fill(); c.strokeStyle = 'rgba(51,65,85,.7)'; c.lineWidth = 1.1; c.stroke();
        c.fillStyle = St.kr[1]; L.rr(c, dx0 - 30 * k, tisch - 44 * k, 60 * k, 36 * k, 1); c.fill(); const eg = c.createLinearGradient(dx0 - 30 * k, 0, dx0 + 30 * k, 0); eg.addColorStop(0, 'rgba(0,0,0,.28)'); eg.addColorStop(.3, 'rgba(255,255,255,.22)'); eg.addColorStop(.6, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = eg; c.fill();
        c.beginPath(); c.ellipse(dx0, tisch - 60 * k, 30 * k, 6 * k, 0, 0, 7); c.fillStyle = dkl ? '#56657a' : '#e8ecf0'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(dx0, tisch - 59.4 * k, 26 * k, 4.4 * k, 0, 0, 7); c.fillStyle = St.kr[1]; c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 12; i++) c.fillRect(dx0 - 20 * k + ((i * 37) % 40) * k, tisch - 61.5 * k + ((i * 13) % 5) * k, 1.6 * k, 1.2 * k); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(dx0, tisch - 61 * k, 26 * k, 3, 0, Math.PI, 2 * Math.PI); c.fill(); }
      c.fillStyle = St.farbig ? '#fff' : '#334155'; schrift(c, 9.5 * k, 800); c.textAlign = 'center'; c.fillText(St.formel.split(' ')[0], dx0, tisch - 22 * k);
      c.fillStyle = ink; schrift(c, Math.max(12, 11 * k), 800); c.fillText(St.name, dx0, tisch + 15 * k); c.fillStyle = mut; schrift(c, Math.max(12, 10.5 * k), 700); c.fillText(`Löffel ${loeffel} g · antippen`, dx0, tisch + 29 * k);
      let lx = dx0 + 4 * k, ly = tisch - 76 * k, lw = 1.25;
      if (lAnim) { lAnim.t += dt; const t = lAnim.t, q = Math.min(1, t / .5), zx = bx - b * .05, zy = oben - 22 * k; lx = dx0 + 4 * k + (zx - dx0 - 4 * k) * q; ly = tisch - 76 * k + (zy - tisch + 76 * k) * q - Math.sin(q * Math.PI) * 50 * k; lw = t < .5 ? 1.25 - .95 * q : t < .8 ? .3 + (t - .5) * 4 : 1.5;
        if (t > .55 && !lAnim.fallen) { lAnim.fallen = true; const n = Math.min(40, 6 + lAnim.g); for (let i = 0; i < n; i++) krist.push({ x: lx + 16 * k + (Math.random() - .5) * 14 * k, y: ly + 4 * k, vy: Math.random() * 40, s: (2 + Math.random() * 2.5) * k }); }
        if (t > 1.2) lAnim = null; }
      c.save(); c.translate(lx, ly); c.rotate(lw); c.fillStyle = M.metall(c, 0, -2.5 * k, 0, 5 * k, true, 'chrom'); c.fillRect(-40 * k, -2.5 * k, 44 * k, 5 * k); c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = .7; c.strokeRect(-40 * k, -2.5 * k, 44 * k, 5 * k); { const lg2 = c.createRadialGradient(8 * k, -2.5 * k, 1, 12 * k, 0, 13 * k); lg2.addColorStop(0, '#fbfcfd'); lg2.addColorStop(.55, '#aab3bd'); lg2.addColorStop(1, '#56606c'); c.fillStyle = lg2; } c.beginPath(); c.ellipse(12 * k, 0, 12 * k, 7 * k, 0, 0, 7); c.fill(); c.stroke(); if (lAnim && lAnim.t < .6) { c.fillStyle = St.kr[1]; c.beginPath(); c.moveTo(3 * k, -1 * k); c.quadraticCurveTo(12 * k, -11 * k, 21 * k, -1 * k); c.quadraticCurveTo(12 * k, 3 * k, 3 * k, -1 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(9 * k, -5.5 * k, 2 * k, 1.4 * k); c.fillRect(14 * k, -3.6 * k, 1.6 * k, 1.2 * k); } c.restore(); /* Löffelspatel aus Edelstahl */
      krist.forEach(p => { p.vy += 900 * dt; p.y += p.vy * dt; }); krist = krist.filter(p => p.y < boden - hH * .6);
      krist.forEach(p => { if (p.y <= fl) { c.fillStyle = St.kr[1]; c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } });
      // Verdunsten: Dampfschwaden
      if (verd > 0 && Vol() > 1) { c.strokeStyle = L.dunkel() ? 'rgba(226,232,240,.35)' : 'rgba(148,163,184,.45)'; c.lineWidth = 3 * k; for (let i = 0; i < 4; i++) { const x0 = bx + (i - 1.5) * b * .2, t = (zeit * .6 + i * .27) % 1; c.globalAlpha = 1 - t; c.beginPath(); for (let s2 = 0; s2 < 40; s2++) { const y = fl - s2 * 3 * k - t * 50 * k; c.lineTo(x0 + Math.sin(s2 * .3 + zeit * 3 + i) * 7 * k, y); } c.stroke(); } c.globalAlpha = 1; c.fillStyle = mut; schrift(c, Math.max(12, 11 * k), 700); c.textAlign = 'center'; c.fillText('⏩ Wasser verdunstet (Zeitraffer)', bx, oben - 6 * k); }
      // Messgerät mit Kabel zur Sonde
      const mx0 = G.px, my0 = 12, mw0 = W - G.px - 12, mh = 124 * k; c.strokeStyle = '#1f2937'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(mx0, my0 + mh - 26 * k); c.bezierCurveTo(mx0 - 140 * k, my0 + mh - 10 * k, sx, sy - rod - 150 * k, sx, sy - rod); c.stroke(); /* Kabel verlässt das Gerät nach links */
      { /* Tischmessgerät: Gehäuse mit Fase und Kantenlicht, eingelassenes Display mit Schattenrand, Buchse für das Sondenkabel */
        const hg = c.createLinearGradient(0, my0, 0, my0 + mh); hg.addColorStop(0, '#4b5768'); hg.addColorStop(.08, '#334155'); hg.addColorStop(.9, '#1f2937'); hg.addColorStop(1, '#111827'); c.fillStyle = hg; L.rr(c, mx0, my0, mw0, mh, 14); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(mx0 + 12, my0 + 1.2, mw0 - 24, 1.3);
        c.fillStyle = '#070b0f'; L.rr(c, mx0 + 9, my0 + 23 * k, mw0 - 18, mh - 32 * k, 10); c.fill();
        const dg = c.createLinearGradient(0, my0 + 26 * k, 0, my0 + mh - 12 * k); dg.addColorStop(0, '#0a2016'); dg.addColorStop(.5, '#0f2a1d'); dg.addColorStop(1, '#0c2419'); c.fillStyle = dg; L.rr(c, mx0 + 12, my0 + 26 * k, mw0 - 24, mh - 38 * k, 8); c.fill();
        c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(mx0 + 14, my0 + 28 * k); c.lineTo(mx0 + mw0 * .55, my0 + 28 * k); c.lineTo(mx0 + mw0 * .4, my0 + mh - 14 * k); c.lineTo(mx0 + 14, my0 + mh - 14 * k); c.closePath(); c.fill(); /* Spiegelung auf der Scheibe */
        c.fillStyle = M.metall(c, 0, my0 + mh - 32 * k, 0, 12 * k, true, 'chrom'); L.rr(c, mx0 - 6 * k, my0 + mh - 32 * k, 10 * k, 12 * k, 2 * k); c.fill(); }
      c.fillStyle = '#cbd5e1'; schrift(c, 12 * k, 700); c.textAlign = 'left'; c.fillText(modus === 'foto' ? 'Fotometer (Tauchsonde) · λ = 800 nm · d = 1 cm' : 'Konzentrations-Messgerät (Modell)', mx0 + 14, my0 + 18 * k);
      imGlas = sondeIn(G); c.fillStyle = '#4ade80'; c.textAlign = 'center';
      if (!imGlas) { schrift(c, 26 * k, 700); mitte(c, '– – –', mx0 + mw0 / 2, my0 + 26 * k + (mh - 38 * k) * .42); schrift(c, 12 * k, 600); c.fillText('Sonde in die Lösung tauchen', mx0 + mw0 / 2, my0 + mh - 18 * k); }
      else { gemessen = true; const E = ext(), cc = konz();
        if (modus === 'konz') { schrift(c, 26 * k, 800); mitte(c, 'β = ' + fmtB(beta()) + ' g/L', mx0 + mw0 / 2, my0 + 26 * k + (mh - 38 * k) * .32); schrift(c, 22 * k, 700); mitte(c, 'c = ' + fmtC(cc) + ' mol/L', mx0 + mw0 / 2, my0 + 26 * k + (mh - 38 * k) * .72); }
        else { schrift(c, 26 * k, 800); mitte(c, E > 3 ? 'E > 3,0' : 'E = ' + z(E, 2), mx0 + mw0 / 2, my0 + 26 * k + (mh - 38 * k) * .32); schrift(c, 15 * k, 700); mitte(c, E > 3 ? 'zu dunkel – bitte verdünnen' : St.farbig ? 'Transmission T = ' + z(100 * Math.pow(10, -E), 1) + ' %' : 'farblos: kein Licht wird absorbiert', mx0 + mw0 / 2, my0 + 26 * k + (mh - 38 * k) * .72); } }
      // Infokarte
      const ix = G.px, iy = my0 + mh + 12, iw = mw0, x = ix + 14, bm = iw - 28; karte(c, ix, iy, iw, H - iy - 12, 14); c.textAlign = 'left';
      let y = iy + 26 * k; c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText(`${St.name} (${St.formel})`, x, y); y += 19 * k;
      c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText(`${St.voll} · M = ${z(St.M, 2)} g/mol`, x, y); y += 17 * k; c.fillText(`Löslichkeit bei 20 °C: ${St.losText} in 100 mL Wasser`, x, y); y += 24 * k;
      c.fillStyle = ink; schrift(c, 14 * k, 600); c.fillText(`Volumen der Lösung: ${zk(Vol(), 0)} mL   ·   zugegeben: ${zk(zugabe, 1)} g`, x, y); y += 20 * k;
      if (werte) { c.fillText(`gelöst: ${z(mg, 1)} g · Bodensatz: ${z(mb, 1)} g · Wasser: ${zk(mw, 0)} mL`, x, y); y += 20 * k; c.fillStyle = L.farbe('acc'); schrift(c, 14 * k, 700); c.fillText(`β = ${fmtB(beta())} g/L  ·  c = ${fmtC(konz())} mol/L`, x, y); y += 20 * k; }
      const st = mw < .5 && mb > 0 ? ['kein Wasser mehr – nur noch Kristalle', '#b45309'] : gesaettigt() ? ['gesättigt: Es löst sich nichts mehr – der Bodensatz bleibt liegen', L.farbe('warn')] : loest > .03 ? ['der Stoff löst sich gerade …', '#2563eb'] : Vol() > .5 ? (mg > 0 ? ['ungesättigt: Es würde sich noch mehr lösen', L.farbe('gut')] : ['reines Wasser', mut]) : ['Becherglas leer', mut];
      c.fillStyle = st[1]; schrift(c, 14 * k, 800); y = umbruch(c, '● ' + st[0], x, y + 4 * k, bm, 18 * k);
      if (aufg) { const A = AUFG_K.find(q => q.id === aufg); y += 8 * k; c.fillStyle = L.dunkel() ? 'rgba(45,212,191,.12)' : 'rgba(15,118,110,.08)'; L.rr(c, ix + 8, y - 4 * k, iw - 16, H - 20 - y + 4 * k, 10); c.fill(); y += 16 * k;
        c.fillStyle = L.farbe('acc'); schrift(c, 14 * k, 800); c.fillText('Aufgabe ' + A.titel, x, y); y += 19 * k; c.fillStyle = ink; schrift(c, 13.5 * k, 500); y = umbruch(c, A.text, x, y, bm, 17 * k);
        if (aufgMeld) { c.fillStyle = aufgMeld.ok ? L.farbe('gut') : aufgMeld.info ? ink : L.farbe('warn'); schrift(c, 13.5 * k, 700); umbruch(c, aufgMeld.t, x, y + 6 * k, bm, 17 * k); } }
      if (lupeAn) zeichneLupe(G, fl, hH);
      c.fillStyle = mut; schrift(c, Math.max(12, 11.5 * k), 600); c.textAlign = 'left'; c.fillText('Rührer antippen = ein/aus · Sonde und Lupe verschieben', 10, H - 6 * k);
    });

    // --- Regler ---
    const wahlStoff = v.wahl(Object.entries(STOFFE).map(([q, s]) => [q, s.name]), stoff, w => { neu(250, w); aufg = null; aufgMeld = null; aufgWahl.setze(null); });
    const ruehrK = schalter(v, '🌀 Magnetrührer', () => ruehren, w => { ruehren = w; ruehrerBenutzt = ruehrerBenutzt || w; });
    const starteAufg = w => { const A = AUFG_K.find(q => q.id === w), s = A.start; neu(s.mw || 0, s.stoff); wahlStoff.setze(s.stoff); if (s.V) { mg = s.c ? s.c * S().M * s.V / 1000 : s.beta * s.V / 1000; mw = s.V - S().vs * mg; } aufg = w; aufgMeld = null; if (A.id === 'k4') { loeffel = 5; loeffelW.setze(5); } };
    const aufgWahl = v.wahl(AUFG_K.map(a => [a.id, a.titel]), null, w => starteAufg(w));
    const loeffelW = v.wahl([1, 5, 10, 50, 100].map(g => [g, g + ' g']), loeffel, w => { loeffel = w; });
    const notiere = () => { if (!imGlas) { L.toast('Tauche zuerst die Sonde in die Lösung.'); return; } mess.push({ stoff, V: Vol(), beta: beta(), c: konz(), E: ext() }); L.toast('Notiert: c = ' + fmtC(konz()) + ' mol/L'); };
    const pruefeAufg = () => { if (!aufg) { L.toast('Wähle zuerst eine Aufgabe.'); return; } const A = AUFG_K.find(q => q.id === aufg), s = { V: Vol(), beta: beta(), c: konz(), mb, mw, satt: gesaettigt() };
      if (A.pruef(s)) { aufgGel.add(A.id); aufgMeld = { ok: true, t: '✓ Geschafft! ' + A.loesung }; } else aufgMeld = { ok: false, t: '✗ Noch nicht. Jetzt: V = ' + zk(s.V, 0) + ' mL' + (A.id === 'k4' ? (s.satt ? '' : ', noch kein Bodensatz') : ', β = ' + fmtB(s.beta) + ' g/L, c = ' + fmtC(s.c) + ' mol/L') + (s.mb > .01 && A.id !== 'k4' ? ', es liegt noch ungelöster Stoff am Boden (Rührer!)' : '') + '.' }; };
    v.regler.append(v.titel('Stoff'), wahlStoff,
      v.titel('Zugeben'), loeffelW, v.knopf('🥄 Löffel zugeben', loeffelGeben, 'prim'),
      h('div', { class: 'reihe' }, v.knopf('💧 +10 mL Wasser', () => wasser(10)), v.knopf('+100 mL', () => wasser(100))),
      h('div', { class: 'reihe' }, v.knopf('🧪 +10 mL Stammlösung', () => stamm(10)), v.knopf('+50 mL', () => stamm(50))), ruehrK,
      v.titel('Entfernen'), h('div', { class: 'reihe' }, v.knopf('⤵ 10 mL abgießen', () => ab(10)), v.knopf('100 mL', () => ab(100))),
      v.slider({ label: 'Verdunsten (Zeitraffer)', min: 0, max: 20, step: 1, wert: 0, format: q => q ? q + ' mL/s' : 'aus', onInput: q => { verd = q; } }), v.knopf('♨ 10 mL verdunsten lassen', () => verdunste(10)),
      v.titel('Messen'), v.wahl([['konz', '📟 Konzentration'], ['foto', '💡 Fotometer']], modus, w => { modus = w; }), v.knopf('📏 Messwert notieren', notiere),
      schalter(v, '🔍 Teilchenlupe', () => lupeAn, w => { lupeAn = w; }), schalter(v, '🔢 Werte auch in der Tafel', () => werte, w => { werte = w; }),
      v.titel('Aufgaben'), aufgWahl, h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', pruefeAufg, 'prim'), v.knopf('💡 Lösungsweg', () => { if (aufg) aufgMeld = { info: true, t: AUFG_K.find(q => q.id === aufg).loesung }; })),
      v.titel('Becherglas'), h('div', { class: 'reihe' }, v.knopf('↺ 250 mL Wasser', () => neu(250)), v.knopf('🗑 Leeren', () => neu(0))),
      v.text('Auf der Bühne: Wasserhahn, Vorratsflasche und Ablasshahn gedrückt halten; Vorratsdose antippen = ein Löffel. Alle Werte gelten für 20 °C. Die Volumenskala zeigt das Volumen der Lösung.'));

    v.schritte([
      { text: 'Gib mit dem <b>Löffel</b> Kupfersulfat ins Wasser und schalte den <b>Magnetrührer</b> ein. Was beobachtest du?', pruef: () => stoff === 'cuso4' && zugabe >= 5 && ruehrerBenutzt, tipp: 'Die Vorratsdose links antippen oder im Regler „Löffel zugeben“ drücken. Den Rührer auf der Platte unter dem Becherglas antippen.' },
      { text: 'Ziehe die <b>Messsonde</b> in die Lösung und lies die Konzentration ab.', pruef: () => gemessen },
      { text: 'Gib <b>Wasser</b> dazu (Wasserhahn gedrückt halten). Wie ändern sich Farbe und Konzentration – und wie die Masse des gelösten Stoffes?', pruef: () => wasserNach >= 50 },
      { text: 'Gib so viel Kupfersulfat zu, bis ein <b>Bodensatz</b> liegen bleibt. Die Lösung ist gesättigt. Steigt die Konzentration jetzt noch?', pruef: () => stoff === 'cuso4' && gesaettigt(), tipp: 'Nimm größere Löffel (50 g). In 100 mL Wasser lösen sich bei 20 °C nur etwa 36 g Kupfersulfat.' },
      { text: 'Lass bei der gesättigten Lösung <b>Wasser verdunsten</b>. Was passiert mit dem Bodensatz – und mit der Konzentration?', pruef: () => verdSatt >= 30, tipp: 'Die Konzentration bleibt gleich, solange ein Bodensatz da ist: Mit dem Wasser „verschwindet“ auch Platz für gelösten Stoff – er kristallisiert aus.' },
      { text: 'Schalte die <b>Teilchenlupe</b> ein. Schiebe sie in die Lösung und dann an den Bodensatz. Was ist der Unterschied?', pruef: () => lupeL && lupeK },
      { text: '<b>Fotometer:</b> Miss die Extinktion E bei mindestens drei verschiedenen Kupfersulfat-Konzentrationen und notiere jeweils. Wie hängen E und c zusammen?', pruef: () => new Set(mess.filter(m => m.stoff === 'cuso4' && m.E > 0 && m.E <= 3).map(m => m.c.toFixed(3))).size >= 3, tipp: 'Beginne mit wenig Kupfersulfat (1-g-Löffel) in 250 mL Wasser und gib schrittweise mehr dazu. Über E = 3 misst das Gerät nicht mehr zuverlässig.' },
      { text: 'Löse eine <b>Verdünnungsaufgabe</b> (Regler: Aufgaben) und drücke Prüfen.', pruef: () => aufgGel.size >= 1 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => { const cu = mess.filter(m => m.stoff === 'cuso4' && m.E <= 3);
      return [mess.length ? v.tabelle(['Stoff', 'V', 'β', 'c', 'E'], mess.map(m => [STOFFE[m.stoff].name, zk(m.V, 0) + ' mL', fmtB(m.beta) + ' g/L', fmtC(m.c) + ' mol/L', STOFFE[m.stoff].farbig ? z(m.E, 2) : '–'])) : v.text('Noch keine Messwerte notiert (Sonde eintauchen, dann „Messwert notieren“).'),
        cu.length >= 2 ? v.diagramm({ xLabel: 'Konzentration c in mol/L', yLabel: 'Extinktion E', xmin: 0, ymin: 0, reihen: [{ name: 'Kupfersulfat (Messwerte)', farbe: '#2563eb', punkte: cu.map(m => [m.c, m.E]).sort((a, b) => a[0] - b[0]) }] }) : '',
        v.tabelle(['Stoff (20 °C)', 'Löslichkeit je 100 mL Wasser', 'gesättigte Lösung β', 'gesättigte Lösung c'], Object.keys(STOFFE).map(q => { const s = satt(q); return [STOFFE[q].name + ' (' + STOFFE[q].formel + ')', STOFFE[q].losText, '≈ ' + z(s.beta, 0) + ' g/L', '≈ ' + z(s.c, 2) + ' mol/L']; })),
        v.merke('Konzentration:', 'Massenkonzentration β = m(gelöster Stoff) : V(Lösung), Einheit g/L. Stoffmengenkonzentration c = n : V mit n = m : M, Einheit mol/L.'),
        v.merke('Verdünnen:', 'Beim Verdünnen bleibt die Stoffmenge gleich: c₁ · V₁ = c₂ · V₂. Doppeltes Volumen → halbe Konzentration. Beim Abgießen ändert sich die Konzentration nicht.'),
        v.merke('Sättigung:', 'Jeder Stoff löst sich nur bis zu einer Grenze (Löslichkeit). In einer gesättigten Lösung bleibt zusätzlicher Stoff als Bodensatz liegen. Verdunstet Wasser, kristallisiert Stoff aus – die Konzentration bleibt gleich.'),
        v.merke('Fotometer:', 'Je höher die Konzentration einer farbigen Lösung, desto mehr Licht wird absorbiert. Die Extinktion ist proportional zur Konzentration: E = ε · c · d (Lambert-Beer).'),
        v.text('Quellen und Annahmen (20 °C): Löslichkeit Kochsalz 35,9 g je 100 g Wasser (CRC Handbook, GESTIS: 358 g/L Wasser); Saccharose etwa 200 g je 100 g Wasser; Kupfersulfat-Pentahydrat etwa 36 g je 100 g Wasser (entspricht 20,0 bis 20,7 g wasserfreiem CuSO₄; Sicherheitsdatenblätter nennen ≈ 317 g/L). 1 mL Wasser ≈ 1 g. Das Volumen der Lösung wächst je Gramm gelöstem Stoff um 0,37 mL (NaCl), 0,63 mL (Zucker) bzw. 0,39 mL (CuSO₄ · 5 H₂O), abgeleitet aus Dichten gesättigter Lösungen. Fotometer: ε(Cu²⁺, ≈ 800 nm) ≈ 12 L/(mol·cm). Ein echtes „Konzentrations-Messgerät“ gibt es so nicht – man misst z. B. die Leitfähigkeit oder die Extinktion.')].filter(Boolean); });
    v.intern = {
      setze: o => { if (o.stoff) { neu(o.mw != null ? o.mw : 250, o.stoff); wahlStoff.setze(o.stoff); } ({ mw = mw, mg = mg, mb = mb, ruehren = ruehren, verd = verd, modus = modus, lupeAn = lupeAn, werte = werte } = o); if (o.sonde) sonde = o.sonde; if (o.lupe) lupe = o.lupe; },
      gib: g => { mb += g; zugabe += g; }, wasser, stamm, ab, verdunste,
      schritt: (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) schritt(dt); },
      zustand: () => ({ stoff, V: Vol(), mw, mg, mb, beta: beta(), c: konz(), E: ext(), satt: gesaettigt(), cap: S().los * mw }),
      saettigung: q => satt(q), aufgabe: id => { aufgWahl.setze(id); starteAufg(id); }, pruefeAufg, aufgMeld: () => aufgMeld, notiere, mess: () => mess
    };
  }
});
})();
