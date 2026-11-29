// Digitales Labor – Brücken und Fachwerk: Warum Dreiecke? (Technik, Bautechnik, Jg. 7–10). Eigene Zeichnungen und Rechnungen, nichts abgepaust.
// Statik: ebenes, statisch bestimmtes Fachwerk (Stäbe gelenkig, Lasten nur in Knoten), Knotenverfahren: je Knoten ΣFx = 0 und ΣFy = 0, Festlager links, Loslager rechts,
//   lineares Gleichungssystem (Gauß), Stabkraft > 0 = Zug, < 0 = Druck. Eigengewicht der Brücke ist weggelassen (nur die Verkehrslast).
//   Lkw (Zweiachser, zulässiges Gesamtgewicht 18 t nach StVZO § 34): Vorderachse ≈ 7 t ≈ 70 kN, Hinterachse ≈ 11 t ≈ 110 kN, Achsabstand ≈ 4,5 m (gerundet, g ≈ 10 N/kg).
//   Fahrbahn liegt auf Querträgern in den Untergurtknoten: Achslast wird auf die beiden Nachbarknoten verteilt (Hebelgesetz).
// Brückentypen, größte Stützweiten (gerundet, Stand 2025; Quellen: Fachliteratur Brückenbau, Angaben der Bauherren):
//   Balken (Spannbeton) bis ≈ 300 m, üblich 20–150 m · Bogen bis ≈ 550 m · Fachwerk bis ≈ 550 m (Kragträger) · Schrägseil bis ≈ 1 100 m · Hängebrücke bis ≈ 2 000 m.
//   Beispiele: Hochmoselbrücke (Balken, Felder bis 210 m), Müngstener Brücke (Stahlbogen, 170 m), Rendsburger Hochbrücke (Fachwerk, 140 m),
//   Köhlbrandbrücke Hamburg (Schrägseil, 325 m), Rheinbrücke Emmerich (Hängebrücke, 500 m).
// Profile (Stahl S235, E = 210 000 N/mm², Tabellenwerte DIN EN 10365 / DIN EN 10220 / DIN EN 10058): IPE 80: A = 7,64 cm², I = 80,1 cm⁴, 6,0 kg/m ·
//   Rohr 60,3 × 4,5: A = 7,89 cm², I = 30,9 cm⁴, 6,2 kg/m · Flachstahl 80 × 10: A = 8,0 cm², I = 42,7 cm⁴ (hochkant) bzw. 0,67 cm⁴ (flach), 6,3 kg/m.
//   Durchbiegung in der Mitte, Einzellast F, Stützweite l = 1 m: f = F · l³ / (48 · E · I).
'use strict';
(function () {
const h = L.h, M = L.mal, zk = L.zk;
const TAU = Math.PI * 2, GRAD = Math.PI / 180;
const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ZUG = () => M.hd('#1d4ed8', '#60a5fa'), DRUCK = () => M.hd('#b91c1c', '#f87171'); // Bedeutungsfarben: Zug blau (M.KRAFT.zug), Druck rot (M.BEDEUTUNG.plus), im dunklen Design heller
const STAHL = ['#eef1f4', '#a9b2bc', '#6b7480', '#3a414a'], ROT = ['#f0a39b', '#c0392b', '#8e2219', '#5a140e'], HOLZ = ['#8a5a36', '#5e3a20', '#3e2614'];
const verlauf = (c, x0, y0, x1, y1, f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((s, i) => g.addColorStop(i / (f.length - 1), s)); return g; };
const poly = (c, P) => { c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
// Stab als flaches Profil (Seitenansicht), Verlauf quer zur Achse, Licht oben links
function stab(c, a, b, d, f, rand = 'rgba(0,0,0,.55)') { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = (nx * -.6 + ny * -.8) >= 0 ? 1 : -1, m = lp(a, b, .5);
  const g = c.createLinearGradient(m[0] + nx * s * d / 2, m[1] + ny * s * d / 2, m[0] - nx * s * d / 2, m[1] - ny * s * d / 2); g.addColorStop(0, f[1]); g.addColorStop(.2, f[0]); g.addColorStop(.5, f[1]); g.addColorStop(.85, f[2]); g.addColorStop(1, f[3]);
  poly(c, [[a[0] + nx * d / 2, a[1] + ny * d / 2], [b[0] + nx * d / 2, b[1] + ny * d / 2], [b[0] - nx * d / 2, b[1] - ny * d / 2], [a[0] - nx * d / 2, a[1] - ny * d / 2]]); c.fillStyle = g; c.fill(); c.strokeStyle = rand; c.lineWidth = 1; c.stroke(); }
const mutter = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = verlauf(c, x - r, y - r, x + r, y + r, ['#f4f6f8', '#9aa3ad', '#4b535c']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke(); };

// ---------- Statik: Knotenverfahren ----------
const PANEEL = 5, HOEHE = 5, FELDER = 6, SPANN = PANEEL * FELDER;
function fachwerkVon(typ) { const N = [], E = [], art = [];
  for (let i = 0; i <= FELDER; i++) N.push([i * PANEEL, 0]);
  const stabNeu = (i, j, a) => { E.push([i, j]); art.push(a); };
  for (let i = 0; i < FELDER; i++) stabNeu(i, i + 1, 'Untergurt');
  if (typ === 'warren') { for (let i = 1; i <= FELDER; i++) N.push([(i - .5) * PANEEL, HOEHE]); for (let k = 0; k < FELDER - 1; k++) stabNeu(7 + k, 8 + k, 'Obergurt');
    for (let i = 1; i <= FELDER; i++) { stabNeu(i - 1, 6 + i, 'Diagonale'); stabNeu(6 + i, i, 'Diagonale'); } }
  else { for (let i = 1; i < FELDER; i++) N.push([i * PANEEL, HOEHE]); for (let k = 0; k < FELDER - 2; k++) stabNeu(7 + k, 8 + k, 'Obergurt');
    for (let i = 1; i < FELDER; i++) stabNeu(i, 6 + i, 'Pfosten'); stabNeu(0, 7, 'Endstrebe'); stabNeu(FELDER, 11, 'Endstrebe');
    if (typ === 'pratt') { stabNeu(7, 2, 'Diagonale'); stabNeu(8, 3, 'Diagonale'); stabNeu(10, 3, 'Diagonale'); stabNeu(11, 4, 'Diagonale'); }
    else { stabNeu(1, 8, 'Diagonale'); stabNeu(2, 9, 'Diagonale'); stabNeu(9, 4, 'Diagonale'); stabNeu(10, 5, 'Diagonale'); } }
  return { N, E, art, los: FELDER }; }
function loese(F, P) { const N = F.N, E = F.E, m = E.length, n = 2 * N.length; if (m + 3 !== n) return null;
  const A = Array.from({ length: n }, () => new Float64Array(n + 1));
  E.forEach(([i, j], s) => { const dx = N[j][0] - N[i][0], dy = N[j][1] - N[i][1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; A[2 * i][s] += ux; A[2 * i + 1][s] += uy; A[2 * j][s] -= ux; A[2 * j + 1][s] -= uy; });
  A[0][m] = 1; A[1][m + 1] = 1; A[2 * F.los + 1][m + 2] = 1;
  for (let j = 0; j < N.length; j++) { A[2 * j][n] = -(P[j] ? P[j][0] : 0); A[2 * j + 1][n] = -(P[j] ? P[j][1] : 0); }
  for (let col = 0; col < n; col++) { let pv = col; for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[pv][col])) pv = r; if (Math.abs(A[pv][col]) < 1e-12) return null;
    [A[col], A[pv]] = [A[pv], A[col]]; for (let r = 0; r < n; r++) { if (r === col) continue; const f = A[r][col] / A[col][col]; if (f) for (let k = col; k <= n; k++) A[r][k] -= f * A[col][k]; } }
  const x = A.map((r, i) => r[n] / r[i]); return { N: x.slice(0, m), RAx: x[m], RAy: x[m + 1], RBy: x[m + 2] }; }
// Achslasten (kN) an Position x (m) auf die Untergurtknoten verteilen
function knotenlasten(F, achsen) { const P = F.N.map(() => [0, 0]); for (const [x, q] of achsen) { if (x < 0 || x > SPANN) continue; const i = Math.min(FELDER - 1, Math.floor(x / PANEEL)), t = x / PANEEL - i; P[i][1] -= q * (1 - t); P[i + 1][1] -= q * t; } return P; }
const LKW = { vorn: 70, hinten: 110, abstand: 4.5 };

// ---------- Lkw (Seitenansicht, fährt nach rechts), Maße in m ----------
function lkw(c, X, Y, s, xh) { const xv = xh + LKW.abstand, x0 = xh - 2.0, x1 = xv + 1.4, P = (x, y) => [X(x), Y(y)];
  c.save(); c.lineJoin = 'round';
  // Fahrgestell
  c.fillStyle = '#1f2328'; c.fillRect(X(x0 + .3), Y(1.05), (x1 - x0 - .6) * s, .25 * s);
  // Kofferaufbau
  const kx0 = x0, kx1 = xv - 1.0; c.fillStyle = verlauf(c, 0, Y(3.75), 0, Y(1.15), ['#f4f6f8', '#d7dce2', '#b4bcc5']); c.fillRect(X(kx0), Y(3.75), (kx1 - kx0) * s, 2.6 * s); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.strokeRect(X(kx0), Y(3.75), (kx1 - kx0) * s, 2.6 * s);
  c.strokeStyle = 'rgba(60,70,80,.25)'; c.beginPath(); for (let x = kx0 + .6; x < kx1; x += .6) { c.moveTo(X(x), Y(3.7)); c.lineTo(X(x), Y(1.2)); } c.stroke(); c.fillStyle = '#9aa3ad'; c.fillRect(X(kx0), Y(1.25), (kx1 - kx0) * s, .1 * s);
  // Fahrerhaus (Frontlenker)
  const fx0 = xv - .85; c.beginPath(); c.moveTo(...P(fx0, 1.0)); c.lineTo(...P(fx0, 3.45)); c.lineTo(...P(x1 - .25, 3.45)); c.quadraticCurveTo(...P(x1, 3.4), ...P(x1, 3.0)); c.lineTo(...P(x1 + .05, 1.0)); c.closePath();
  c.fillStyle = verlauf(c, X(fx0), Y(3.4), X(x1), Y(1), ['#ffffff', '#dfe4ea', '#aab3bd']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
  poly(c, [P(x1 - .9, 3.25), P(x1 - .12, 3.25), P(x1 - .05, 2.3), P(x1 - .9, 2.3)]); c.fillStyle = verlauf(c, X(x1 - .9), Y(3.2), X(x1), Y(2.3), ['#9fb8cc', '#3d566b']); c.fill(); c.stroke(); /* Seitenfenster */
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(...P(x1 - .95, 3.3)); c.lineTo(...P(x1 - .95, 1.2)); c.moveTo(...P(fx0 + .1, 1.7)); c.lineTo(...P(x1, 1.7)); c.stroke();
  c.fillStyle = '#2a2e34'; c.fillRect(X(x1 - .1), Y(1.25), .2 * s, .35 * s); c.fillStyle = '#fef3c7'; c.fillRect(X(x1 - .05), Y(1.5), .08 * s, .12 * s); c.fillStyle = '#20252b'; c.fillRect(X(x1 - .2), Y(3.1), .06 * s, .55 * s); /* Stoßfänger, Scheinwerfer, Spiegel */
  // Räder
  for (const [x, dop] of [[xh, true], [xv, false]]) { const p = P(x, .5), r = .5 * s; c.fillStyle = '#121316'; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.fillStyle = verlauf(c, p[0] - r, p[1] - r, p[0] + r, p[1] + r, ['#dfe4ea', '#8f98a2', '#4b535c']); c.beginPath(); c.arc(p[0], p[1], r * .55, 0, TAU); c.fill();
    c.fillStyle = '#2a2e34'; c.beginPath(); c.arc(p[0], p[1], r * .18, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,22,26,.9)'; c.beginPath(); c.arc(p[0], p[1] - r * .05, r * 1.18, Math.PI, TAU); c.lineTo(p[0] + r * 1.18, p[1] - r * .05); c.fill(); c.fillStyle = '#121316'; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.fillStyle = verlauf(c, p[0] - r, p[1] - r, p[0] + r, p[1] + r, ['#dfe4ea', '#8f98a2', '#4b535c']); c.beginPath(); c.arc(p[0], p[1], r * .55, 0, TAU); c.fill(); c.fillStyle = '#2a2e34'; c.beginPath(); c.arc(p[0], p[1], r * .18, 0, TAU); c.fill(); }
  c.restore(); }

// ---------- Fachwerkhaus: Bauteile (Maße in m, x von links, y nach oben ab Gelände) ----------
const HB = 9.0, SOCKEL = .5, EG = 2.9, OG = 2.7, KRAG = .35, FELD = HB / 8;
const HAUS_TEILE = {
  sockel: ['Sockel', 'Mauer aus Feldsteinen. Sie hält das Holz vom feuchten Boden fern.'],
  schwelle: ['Schwelle', 'Unterster waagerechter Balken. Auf ihr stehen die Ständer; sie verteilt die Last auf den Sockel.'],
  staender: ['Ständer', 'Senkrechte Balken (Stiele). Sie tragen die Lasten von Dach und Decken nach unten – sie werden gedrückt.'],
  rahm: ['Rähm', 'Oberer waagerechter Balken eines Stockwerks. Er verbindet die Ständer und trägt die Deckenbalken.'],
  riegel: ['Riegel', 'Waagerechte Hölzer zwischen den Ständern, z. B. Brust- und Sturzriegel an den Fenstern. Sie teilen die Wand in Gefache.'],
  strebe: ['Strebe', 'Schräges Holz. Es teilt ein Rechteck in Dreiecke – so kann sich die Wand bei Wind nicht verschieben.'],
  gefach: ['Gefach (Ausfachung)', 'Feld zwischen den Hölzern. Gefüllt mit Lehm-Flechtwerk und Putz oder mit Ziegeln, hier unten im Zierverband. Es trägt nicht mit.'],
  balkenkopf: ['Balkenkopf', 'Ende eines Deckenbalkens. Die Balken ragen vor: Das obere Stockwerk kragt aus (Stockwerksüberstand).'],
  knagge: ['Knagge', 'Kurzes, oft verziertes Kantholz unter dem Überstand. Es stützt den vorkragenden Balken.'],
  stockschwelle: ['Stockschwelle', 'Schwelle des oberen Stockwerks, sie liegt auf den Balkenköpfen.'] };

// ---------- Profile ----------
const PROFILE = { ipe: { name: 'I-Träger (IPE 80)', I: 80.1e4, kg: 6.0, h: 80, b: 46 }, rohr: { name: 'Rohr 60,3 × 4,5', I: 30.9e4, kg: 6.2, h: 60.3, b: 60.3 },
  hoch: { name: 'Flachstahl 80 × 10 hochkant', I: 42.7e4, kg: 6.3, h: 80, b: 10 }, flach: { name: 'Flachstahl 80 × 10 flach', I: .667e4, kg: 6.3, h: 10, b: 80 } };
const E_STAHL = 210000, L_PROBE = 1000;
const biegung = (F, I) => F * Math.pow(L_PROBE, 3) / (48 * E_STAHL * I);

L.versuch({ id: 'fachwerk', fach: 'technik', bereich: 'Bautechnik', icon: '🌉', titel: 'Brücken und Fachwerk: Warum Dreiecke?', jg: '7–10',
  stichworte: 'Fachwerk Dreieck Viereck Stabilität stabil Brücke Brücken Fachwerkbrücke Balkenbrücke Bogenbrücke Hängebrücke Schrägseilbrücke Zug Druck Stabkraft Knoten Knotenverfahren Obergurt Untergurt Diagonale Pfosten Lager Festlager Loslager Statik Fachwerkhaus Ständer Riegel Strebe Schwelle Rähm Gefach Profil I-Träger Doppel-T Rohr Flachstahl Durchbiegung Steifigkeit Bautechnik',
  kurz: 'Warum Dreiecke stabil sind: Viereck und Dreieck drücken, eine Fachwerkbrücke mit einem Lkw belasten und Zug und Druck in jedem Stab sehen, Brückentypen vergleichen, ein niedersächsisches Fachwerkhaus erkunden und Profile auf Biegung prüfen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'dreieck', kraft = 0, kraftZiel = 0, strebeRichtung = 'zug', kraefte = true, scher = 0;
    let typ = 'pratt', xLkw = 6, zahlen = false, quiz = false, qStab = 0, qPunkte = 0, qVersuche = 0, qAntwort = null, wahlStab = null, lkwLauf = false;
    let bruecke = 'balken', bKraefte = false, hausWahl = null, wind = false, profil = 'ipe', last = 500, gemessen = new Map();
    const gesehenTypen = new Set(), gesehenHaus = new Set(), gesehenStrebe = new Set(); let gedrueckt = new Set(), lkwStellen = new Set();
    let tipp = [];
    const F = { pratt: fachwerkVon('pratt'), howe: fachwerkVon('howe'), warren: fachwerkVon('warren') };
    const rechne = () => { const f = F[typ]; return { f, r: loese(f, knotenlasten(f, [[xLkw, LKW.hinten], [xLkw + LKW.abstand, LKW.vorn]])) }; };
    const qNeu = () => { const f = F[typ]; let i; do { i = Math.floor(Math.random() * f.E.length); } while (i === qStab && f.E.length > 1); qStab = i; qAntwort = null; };

    // ---------- Ansicht 1: Viereck und Dreieck ----------
    const zeichneDreieck = (W, H, k) => { M.platte(c, W, H, 'loch', { weite: 22 }); const a = Math.min(W / 5.4, H * .42), y0 = H * .78, fz = M.hd(M.KRAFT.zug, '#60a5fa');
      const phi = scher * 38 * GRAD, el = kraft / 100 * .6 * GRAD, modelle = [['viereck', W * .16], ['strebe', W * .53], ['dreieck', W * .83]];
      const leiste = (p, q, f = STAHL) => { stab(c, p, q, 14 * k, f); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(l / (16 * k))); c.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 1; i < n; i++) { const m = lp(p, q, i / n); c.beginPath(); c.arc(m[0], m[1], 2.6 * k, 0, TAU); c.fill(); } };
      const winkel = (c0, p, q) => Math.round(Math.abs(Math.atan2(q[1] - c0[1], q[0] - c0[0]) - Math.atan2(p[1] - c0[1], p[0] - c0[0])) / GRAD);
      for (const [m, cx] of modelle) { const BL = [cx - a / 2, y0], BR = [cx + a / 2, y0], ph = m === 'viereck' ? phi : el, d = [Math.sin(ph) * a, -Math.cos(ph) * a];
        // Halter auf der Platte
        for (const p of [BL, BR]) { c.fillStyle = verlauf(c, p[0] - 16 * k, p[1], p[0] + 16 * k, p[1] + 26 * k, STAHL); c.fillRect(p[0] - 16 * k, p[1] - 4 * k, 32 * k, 26 * k); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(p[0] - 16 * k, p[1] - 4 * k, 32 * k, 26 * k); mutter(c, p[0] - 9 * k, p[1] + 14 * k, 4 * k); mutter(c, p[0] + 9 * k, p[1] + 14 * k, 4 * k); }
        let oben, stabFarben = [];
        if (m === 'dreieck') { const S = [cx + Math.sin(el) * a, y0 - a * .87]; oben = S;
          const fL = kraefte && kraft > 2 ? ZUG() : null, fR = kraefte && kraft > 2 ? DRUCK() : null; leiste(BL, BR); leiste(BL, S, fL ? [M.mischen(fL, '#fff', .5), fL, M.mischen(fL, '#000', .3), M.mischen(fL, '#000', .55)] : STAHL); leiste(BR, S, fR ? [M.mischen(fR, '#fff', .5), fR, M.mischen(fR, '#000', .3), M.mischen(fR, '#000', .55)] : STAHL);
          for (const p of [BL, BR, S]) mutter(c, p[0], p[1], 7 * k);
          M.schild(c, `Winkel unten links: ${winkel(BL, BR, S)}°`, cx, y0 + 46 * k, { al: 'center', k }); }
        else { const TL = [BL[0] + d[0], BL[1] + d[1]], TR = [BR[0] + d[0], BR[1] + d[1]]; oben = TL;
          leiste(BL, BR); leiste(BL, TL); leiste(BR, TR); leiste(TL, TR);
          if (m === 'strebe') { const zugS = strebeRichtung === 'zug', p = zugS ? BL : TL, q = zugS ? TR : BR, f = kraefte && kraft > 2 ? (zugS ? ZUG() : DRUCK()) : null; leiste(p, q, f ? [M.mischen(f, '#fff', .5), f, M.mischen(f, '#000', .3), M.mischen(f, '#000', .55)] : STAHL); }
          for (const p of [BL, BR, TL, TR]) mutter(c, p[0], p[1], 7 * k);
          M.schild(c, `Winkel unten links: ${winkel(BL, BR, TL)}°`, cx, y0 + 46 * k, { al: 'center', k }); }
        // angreifende Kraft (Druck mit dem Finger nach rechts)
        if (kraft > 1) { const l = 30 + kraft * .9, p = [oben[0] - 12 * k, oben[1]]; c.strokeStyle = fz; c.fillStyle = fz; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0] - l, p[1]); c.lineTo(p[0] - 14, p[1]); c.stroke(); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - 16, p[1] - 9); c.lineTo(p[0] - 16, p[1] + 9); c.closePath(); c.fill(); M.schild(c, 'F', p[0] - l - 6, p[1], { al: 'right', farbe: fz, k }); }
        M.text(c, m === 'viereck' ? 'Viereck' : m === 'strebe' ? 'Viereck mit Strebe' : 'Dreieck', cx, y0 - a - 34 * k, { stufe: 'titel', al: 'center', halo: true, k }); }
      M.status(c, kraft > 1 ? `Kraft F = ${Math.round(kraft)} % – alle Gelenke sind nur mit einer Schraube verbunden` : 'Metallbaukasten: Leisten mit je einer Schraube an jeder Ecke (drehbar)', kraft > 1 ? '' : 'Drücke oben links gegen die Modelle (Regler oder Knopf „Drücken“).', { k });
      if (kraefte && kraft > 2) { M.schild(c, '■ Zug', W - 200 * k, 24 * k, { farbe: ZUG(), k }); M.schild(c, '■ Druck', W - 110 * k, 24 * k, { farbe: DRUCK(), k }); } };

    // ---------- Ansicht 2: Fachwerkbrücke ----------
    const brueckenMass = (W, H) => { const s = Math.min(W * .8 / SPANN, H * .48 / (HOEHE + 3)), x0 = (W - SPANN * s) / 2, yb = H * .66; return { s, x0, yb, X: x => x0 + x * s, Y: y => yb - y * s }; };
    const zeichneBruecke = (W, H, k) => { const B = brueckenMass(W, H), { s, X, Y } = B, { f, r } = rechne(); const gy = M.landschaft(c, W, H, { horizont: .7, boden: 'wasser' });
      // Ufer und Widerlager
      for (const sg of [-1, 1]) { const xe = sg < 0 ? X(0) : X(SPANN), aus = sg < 0 ? 0 : W; c.fillStyle = verlauf(c, 0, Y(0), 0, H, L.dunkel() ? ['#3a4a2a', '#2a2418', '#1c1710'] : ['#6aa84f', '#7a6045', '#5a4632']);
        c.beginPath(); c.moveTo(aus, Y(-.3)); c.lineTo(xe - sg * 1.4 * s, Y(-.3)); c.lineTo(xe + sg * 1.5 * s, H); c.lineTo(aus, H); c.closePath(); c.fill();
        c.fillStyle = verlauf(c, xe - 1.2 * s, 0, xe + 1.2 * s, 0, ['#c9ccd0', '#9aa0a6', '#6f757c']); poly(c, [[xe - sg * 1.6 * s, Y(-.35)], [xe + sg * .6 * s, Y(-.35)], [xe + sg * .9 * s, gy + 22 * k], [xe - sg * 2.2 * s, gy + 22 * k]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.12)'; for (let y = Y(-.35) + 10; y < gy + 20 * k; y += 12) { c.beginPath(); c.moveTo(xe - sg * 1.6 * s, y); c.lineTo(xe + sg * .7 * s, y); c.stroke(); }
        // Lager: links fest (Kipplager), rechts beweglich (Rollen)
        const lx = sg < 0 ? X(0) : X(SPANN), ly = Y(0) + .2 * s; c.fillStyle = verlauf(c, lx - 14, ly, lx + 14, ly + 18, STAHL); poly(c, [[lx - 6, ly - 4], [lx + 6, ly - 4], [lx + 14, ly + 12], [lx - 14, ly + 12]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke();
        if (sg > 0) { c.fillStyle = '#6b7480'; for (const d of [-9, 0, 9]) { c.beginPath(); c.arc(lx + d, ly + 16, 4, 0, TAU); c.fill(); } c.fillStyle = '#4b535c'; c.fillRect(lx - 18, ly + 20, 36, 4); } else { c.fillStyle = '#4b535c'; c.fillRect(lx - 18, ly + 12, 36, 8); } }
      // Fahrbahn und Lkw (zwischen den Hauptträgern)
      c.fillStyle = verlauf(c, 0, Y(.1), 0, Y(-.55), ['#8c939b', '#5b626a', '#3a4047']); c.fillRect(X(-.4), Y(.15), (SPANN + .8) * s, .7 * s);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X(-.4), Y(-.55), (SPANN + .8) * s, 3);
      lkw(c, X, Y, s, xLkw);
      // ferner Hauptträger (blass) – man sieht ihn hinter dem Lkw nur oben
      // Stäbe
      const Nmax = r ? Math.max(1, ...r.N.map(Math.abs)) : 1, farbe = i => { if (!r || !kraefte || quiz) return null; const n = r.N[i]; if (Math.abs(n) < .5) return null; return n > 0 ? ZUG() : DRUCK(); };
      tipp = [];
      f.E.forEach(([i, j], e) => { const a = [X(f.N[i][0]), Y(f.N[i][1])], b = [X(f.N[j][0]), Y(f.N[j][1])], gurt = f.art[e] === 'Obergurt' || f.art[e] === 'Untergurt' || f.art[e] === 'Endstrebe';
        const fb = farbe(e), d = (gurt ? .42 : .3) * s * (fb ? .7 + .9 * Math.abs(r.N[e]) / Nmax : 1);
        stab(c, a, b, Math.max(5, d), fb ? [M.mischen(fb, '#fff', .45), fb, M.mischen(fb, '#000', .3), M.mischen(fb, '#000', .55)] : ['#b7c3cf', '#6e8193', '#455768', '#2b3946']);
        tipp.push([e, a, b]); });
      // Knotenbleche mit Nieten
      f.N.forEach(p => { const q = [X(p[0]), Y(p[1])], rr = .38 * s; c.fillStyle = verlauf(c, q[0] - rr, q[1] - rr, q[0] + rr, q[1] + rr, ['#c4ced8', '#6e8193', '#3b4a58']); c.beginPath(); c.arc(q[0], q[1], rr, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
        c.fillStyle = 'rgba(240,244,248,.85)'; for (let t = 0; t < 6; t++) { const w = t * TAU / 6; c.beginPath(); c.arc(q[0] + Math.cos(w) * rr * .6, q[1] + Math.sin(w) * rr * .6, 1.6, 0, TAU); c.fill(); } });
      // Markierung (Quiz bzw. angetippter Stab) und Zahlen
      const mark = quiz ? qStab : wahlStab;
      if (mark != null && f.E[mark]) { const [i, j] = f.E[mark], a = [X(f.N[i][0]), Y(f.N[i][1])], b = [X(f.N[j][0]), Y(f.N[j][1])]; c.save(); c.strokeStyle = M.fach(); c.shadowColor = M.fach(); c.shadowBlur = 14; c.lineWidth = 4; c.setLineDash([9, 5]); c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.restore(); }
      if (r && zahlen && !quiz) f.E.forEach(([i, j], e) => { const m = lp([X(f.N[i][0]), Y(f.N[i][1])], [X(f.N[j][0]), Y(f.N[j][1])], .5), n = r.N[e]; M.schild(c, Math.abs(n) < .5 ? '0' : zk(Math.abs(n), 0), m[0], m[1], { al: 'center', k, px: 13, farbe: Math.abs(n) < .5 ? undefined : n > 0 ? ZUG() : DRUCK() }); });
      // Lagerkräfte
      if (r) { const fa = M.hd('#15803d', '#4ade80'); for (const [x, R] of [[0, r.RAy], [SPANN, r.RBy]]) { const p = [X(x), Y(0) + 1.4 * s]; c.strokeStyle = fa; c.fillStyle = fa; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], p[1] + 40 * k); c.lineTo(p[0], p[1] + 12); c.stroke(); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] - 8, p[1] + 14); c.lineTo(p[0] + 8, p[1] + 14); c.closePath(); c.fill(); M.schild(c, zk(R, 0) + ' kN', p[0], p[1] + 56 * k, { al: 'center', farbe: fa, k }); } }
      // Maßstab

      const nameTyp = typ === 'pratt' ? 'Fachwerk mit Pfosten, Diagonalen fallen zur Mitte' : typ === 'howe' ? 'Fachwerk mit Pfosten, Diagonalen steigen zur Mitte' : 'Fachwerk ohne Pfosten (Strebenfachwerk)';
      if (quiz) M.status(c, `Zug oder Druck? Punkte: ${qPunkte} von ${qVersuche}`, qAntwort ? qAntwort : 'Der markierte Stab: Wird er gezogen oder gedrückt? Antworte rechts.', { k });
      else if (wahlStab != null && r) { const n = r.N[wahlStab]; M.status(c, `${f.art[wahlStab]}: ${Math.abs(n) < .5 ? 'fast keine Kraft (Nullstab)' : (n > 0 ? 'Zug ' : 'Druck ') + zk(Math.abs(n), 0) + ' kN'}`, `Lkw 18 t, Hinterachse bei ${zk(xLkw, 1)} m · ${nameTyp}`, { k }); }
      else M.status(c, `Lkw 18 t, Hinterachse bei ${zk(xLkw, 1)} m · Lager links ${r ? zk(r.RAy, 0) : '–'} kN, rechts ${r ? zk(r.RBy, 0) : '–'} kN`, nameTyp + ' · Spannweite 30 m, Höhe 5 m · Tippe auf einen Stab.', { k });
      if (!quiz && kraefte) { M.schild(c, '■ Zug', W - 200 * k, 70 * k, { farbe: ZUG(), k }); M.schild(c, '■ Druck', W - 110 * k, 70 * k, { farbe: DRUCK(), k }); } };

    // ---------- Ansicht 3: Brückentypen ----------
    const TYPEN = { balken: ['Balkenbrücke', 'Spannbeton-Hohlkasten auf Pfeilern', 'üblich 20–150 m, Rekord ≈ 300 m', 'Hochmoselbrücke (Felder bis 210 m)'], bogen: ['Bogenbrücke', 'Stahl- oder Betonbogen, Fahrbahn auf Stützen', 'bis ≈ 550 m', 'Müngstener Brücke (Stahlbogen 170 m)'],
      fachwerk: ['Fachwerkbrücke', 'Stahlstäbe in Dreiecken', 'bis ≈ 550 m', 'Rendsburger Hochbrücke (140 m)'], haenge: ['Hängebrücke', 'Tragkabel über zwei Pylone, Hänger tragen die Fahrbahn', 'bis ≈ 2 000 m', 'Rheinbrücke Emmerich (500 m)'],
      schraeg: ['Schrägseilbrücke', 'Seile laufen schräg vom Pylon direkt zur Fahrbahn', 'bis ≈ 1 100 m', 'Köhlbrandbrücke Hamburg (325 m)'] };
    const zeichneTypen = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'tec' }); const t = TYPEN[bruecke], bx = 14, by = 52 * k, bw = W - 28, bh = H * .64;
      M.status(c, t[0], t[1], { k });
      M.bildfeld(c, bx, by, bw, bh, () => { const gy = M.landschaft(c, bw, bh, { x: bx, y: by, horizont: .66, boden: 'wasser' }), x0 = bx + bw * .06, x1 = bx + bw * .94, yd = by + bh * .38, wl = gy;
        const ufer = (xe, sg) => { c.fillStyle = verlauf(c, 0, yd, 0, by + bh, L.dunkel() ? ['#33452a', '#2a2418', '#1c1710'] : ['#6aa84f', '#7a6045', '#5a4632']); c.beginPath(); c.moveTo(sg < 0 ? bx : bx + bw, yd + 14); c.lineTo(xe, yd + 14); c.lineTo(xe - sg * bw * .08, by + bh); c.lineTo(sg < 0 ? bx : bx + bw, by + bh); c.closePath(); c.fill(); };
        ufer(x0 + 10, -1); ufer(x1 - 10, 1);
        const beton = (P) => { poly(c, P); c.fillStyle = verlauf(c, P[0][0], P[0][1], P[2][0], P[2][1], ['#d6d9dc', '#a7adb3', '#787f86']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke(); };
        const fahrbahn = (dick) => { c.fillStyle = verlauf(c, 0, yd - dick / 2, 0, yd + dick / 2, ['#cfd3d7', '#8d949b', '#5b626a']); c.fillRect(x0, yd - dick / 2, x1 - x0, dick); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x0, yd - dick / 2, x1 - x0, dick);
          c.strokeStyle = M.hd('#6b7280', '#9ca3af'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, yd - dick / 2 - 8); c.lineTo(x1, yd - dick / 2 - 8); for (let x = x0; x <= x1; x += 14) { c.moveTo(x, yd - dick / 2); c.lineTo(x, yd - dick / 2 - 8); } c.stroke(); };
        const linie = (pts, f, d) => { c.strokeStyle = f; c.lineWidth = d; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
        const Z = ZUG(), D = DRUCK(), Lm = x1 - x0;
        if (bruecke === 'balken') { const d = 26 * k; for (const t2 of [1 / 3, 2 / 3]) { const x = x0 + Lm * t2; beton([[x - 16 * k, yd + d / 2], [x + 16 * k, yd + d / 2], [x + 22 * k, wl + 30 * k], [x - 22 * k, wl + 30 * k]]); }
          c.fillStyle = verlauf(c, 0, yd - d / 2, 0, yd + d / 2, ['#dfe2e5', '#a9afb5', '#6f767d']); c.fillRect(x0, yd - d / 2, Lm, d); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x0, yd - d / 2, Lm, d); fahrbahn(8 * k);
          if (bKraefte) for (const [a, b] of [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1]]) { const xa = x0 + Lm * a + 8, xb = x0 + Lm * b - 8; linie([[xa + (xb - xa) * .15, yd - d / 2 + 4], [xb - (xb - xa) * .15, yd - d / 2 + 4]], D, 5); linie([[xa + (xb - xa) * .15, yd + d / 2 - 4], [xb - (xb - xa) * .15, yd + d / 2 - 4]], Z, 5); } }
        if (bruecke === 'bogen') { const ys = wl - 4 * k, sp = (x1 - x0) * .9, xm = (x0 + x1) / 2, hb = ys - yd - 10 * k, bogen = u => [xm - sp / 2 + sp * u, ys - hb * 4 * u * (1 - u)];
          for (let i = 1; i < 14; i++) { const p = bogen(i / 14); c.fillStyle = verlauf(c, p[0] - 4, 0, p[0] + 4, 0, ['#e8ebee', '#a9afb5', '#6f767d']); c.fillRect(p[0] - 3 * k, yd, 6 * k, p[1] - yd); }
          const P = []; for (let i = 0; i <= 60; i++) P.push(bogen(i / 60)); linie(P, '#3b4a58', 18 * k); linie(P, '#7d8ea0', 12 * k); linie(P.map(p => [p[0] - 1, p[1] - 3 * k]), 'rgba(230,236,242,.6)', 2.5 * k);
          for (const u of [0, 1]) beton([[bogen(u)[0] - 18 * k, ys - 8], [bogen(u)[0] + 18 * k, ys - 8], [bogen(u)[0] + 26 * k, wl + 30 * k], [bogen(u)[0] - 26 * k, wl + 30 * k]]);
          fahrbahn(12 * k); if (bKraefte) { linie(P, D, 6); for (let i = 1; i < 14; i++) { const p = bogen(i / 14); linie([[p[0], yd + 8], [p[0], p[1] - 8]], D, 3); } } }
        if (bruecke === 'fachwerk') { const n = 8, pw = Lm / n, ht = Math.min(70 * k, (wl - yd) * .5), Nn = []; for (let i = 0; i <= n; i++) Nn.push([x0 + i * pw, yd]); for (let i = 1; i < n; i++) Nn.push([x0 + i * pw, yd - ht]);
          for (const t2 of [.5]) { const x = x0 + Lm * t2; beton([[x - 14 * k, yd + 8], [x + 14 * k, yd + 8], [x + 20 * k, wl + 30 * k], [x - 20 * k, wl + 30 * k]]); }
          fahrbahn(10 * k); const Sx = [], T = i => Nn[n + i]; for (let i = 0; i < n; i++) Sx.push([Nn[i], Nn[i + 1], 'u']); for (let i = 1; i < n - 1; i++) Sx.push([T(i), T(i + 1), 'o']);
          for (let i = 1; i < n; i++) Sx.push([Nn[i], T(i), 'p']); Sx.push([Nn[0], T(1), 'e']); Sx.push([Nn[n], T(n - 1), 'e']); for (let i = 1; i < n / 2; i++) Sx.push([T(i), Nn[i + 1], 'd']); for (let i = n / 2 + 1; i < n; i++) Sx.push([T(i), Nn[i - 1], 'd']);
          for (const [a, b, a2] of Sx) { const f = bKraefte ? (a2 === 'o' || a2 === 'e' || a2 === 'p' ? D : Z) : null; stab(c, a, b, (a2 === 'd' || a2 === 'p' ? 4.5 : 6.5) * k, f ? [M.mischen(f, '#fff', .45), f, M.mischen(f, '#000', .3), M.mischen(f, '#000', .55)] : ['#b7c3cf', '#6e8193', '#455768', '#2b3946']); } }
        if (bruecke === 'haenge' || bruecke === 'schraeg') { const xa = x0 + Lm * (bruecke === 'haenge' ? .2 : .3), xb = x0 + Lm * (bruecke === 'haenge' ? .8 : .7), top = by + bh * .07;
          fahrbahn(10 * k);
          const pylon = x => { beton([[x - 10 * k, top], [x + 10 * k, top], [x + 16 * k, wl + 30 * k], [x - 16 * k, wl + 30 * k]]); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x - 10 * k, yd - 8 * k, 20 * k, 16 * k); };
          const sf = bKraefte ? Z : M.hd('#4b5563', '#cbd5e1');
          if (bruecke === 'haenge') { const durch = (xa2, xb2, u) => { const xm = (xa2 + xb2) / 2, w2 = (xb2 - xa2) / 2; return top + 6 + (yd - top - 18 * k) * (1 - Math.pow((u - xm) / w2, 2)); };
            const K = []; for (let i = 0; i <= 60; i++) { const x = xa + (xb - xa) * i / 60; K.push([x, durch(xa, xb, x)]); }
            c.strokeStyle = sf; c.lineWidth = 1.2; c.beginPath(); for (let x = xa + 12; x < xb - 6; x += 12) { c.moveTo(x, durch(xa, xb, x)); c.lineTo(x, yd - 5 * k); } c.stroke();
            linie(K, sf, 4 * k); linie([[xa, top + 6], [x0 + 8, yd - 6 * k]], sf, 4 * k); linie([[xb, top + 6], [x1 - 8, yd - 6 * k]], sf, 4 * k);
            for (const x of [x0 + 2, x1 - 2]) beton([[x - 14 * k, yd - 10 * k], [x + 14 * k, yd - 10 * k], [x + 18 * k, yd + 20 * k], [x - 18 * k, yd + 20 * k]]); /* Ankerblöcke */
            pylon(xa); pylon(xb); if (bKraefte) for (const x of [xa, xb]) linie([[x, top + 10], [x, wl]], D, 6); }
          else { for (const x of [xa, xb]) { c.strokeStyle = sf; c.lineWidth = 1.6; c.beginPath(); for (let i = 1; i <= 9; i++) for (const sg of [-1, 1]) { c.moveTo(x, top + 8 + i * 4 * k); c.lineTo(x + sg * i * (xb - xa) / 20, yd - 5 * k); } c.stroke(); }
            pylon(xa); pylon(xb); if (bKraefte) { for (const x of [xa, xb]) linie([[x, top + 10], [x, wl]], D, 6); linie([[x0 + 30, yd], [x1 - 30, yd]], D, 3); } } }
        if (bKraefte) { M.schild(c, '■ Zug', bx + bw - 190 * k, by + 24 * k, { farbe: Z, k }); M.schild(c, '■ Druck', bx + bw - 100 * k, by + 24 * k, { farbe: D, k }); } }, { titel: t[0] + ' (Ansicht von der Seite)', k });
      const ky = by + bh + 14, kh = H - ky - 14;
      const K = M.karte(c, 14, ky, (W - 42) / 2, kh, { titel: 'Steckbrief', k }); let y = K.iy + 2 * k;
      for (const [a, b] of [['Tragwerk', t[1]], ['größte Stützweiten', t[2]], ['Beispiel', t[3]]]) { M.text(c, a, K.ix, y, { stufe: 'erklaerung', k }); c.font = M.schrift('text', k); c.fillStyle = M.farbe('text'); y = M.umbruch(c, b, K.ix + K.ib * .38, y, K.ib * .62, 20 * k) + 6 * k; }
      const K2 = M.karte(c, 28 + (W - 42) / 2, ky, (W - 42) / 2, kh, { titel: 'Beobachte', text: bKraefte ? 'Welche Teile werden gedrückt, welche gezogen? Woraus sind sie gebaut – Beton, Stahlstäbe oder Seile?' : 'Schalte „Zug und Druck zeigen“ ein. Vergleiche Bogen, Hängebrücke und Schrägseilbrücke.', k }); };

    // ---------- Ansicht 4: Fachwerkhaus ----------
    const hausMass = (W, H) => { const s = Math.min(W * .62 / HB, H * .8 / (SOCKEL + EG + OG + 4.2)), x0 = W * .1, y0 = H - 30; return { s, x0, y0, X: x => x0 + x * s, Y: y => y0 - y * s }; };
    const zeichneHaus = (W, H, k) => { const S = hausMass(W, H), { s, X, Y } = S; const gy = M.landschaft(c, W, H, { horizont: (S.y0) / H, boden: 'wiese', huegel: true });
      const yS = SOCKEL, yR1 = SOCKEL + EG, yS2 = yR1 + .25, yR2 = yS2 + OG, xl = 0, xr = HB, d = .2, tw = Math.max(5, .2 * s), fb = (x0, y0, x1, y1) => { c.fillRect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s); };
      const holz = (a, b, w = tw) => stab(c, a, b, w, ['#a8754b', '#6e4527', '#4a2c16', '#2c190b'], 'rgba(20,10,4,.75)'), hx = (x, y) => [X(x), Y(y)];
      tipp = [];
      // Dach (Traufseite): rote Tonpfannen, Dachüberstand
      const yF = yR2 + 4.1; c.fillStyle = verlauf(c, 0, Y(yF), 0, Y(yR2), ['#a84a32', '#8c3a25', '#6d2b1a']); poly(c, [hx(xl - .5, yR2 - .1), hx(xr + .5, yR2 - .1), hx(xr + .2, yF), hx(xl - .2, yF)]); c.fill(); c.save(); c.clip();
      c.strokeStyle = 'rgba(40,10,4,.35)'; c.lineWidth = 1; for (let y = yR2 + .25; y < yF; y += .33) { c.beginPath(); c.moveTo(X(xl - .45), Y(y)); c.lineTo(X(xr + .45), Y(y)); c.stroke(); }
      c.strokeStyle = 'rgba(255,200,170,.12)'; for (let x = xl - .4; x < xr + .4; x += .24) { c.beginPath(); c.moveTo(X(x), Y(yR2)); c.lineTo(X(x), Y(yF)); c.stroke(); } c.restore();
      c.fillStyle = verlauf(c, 0, Y(yR2 - .02), 0, Y(yR2 - .2), ['#b8c0c8', '#6b7480']); fb(xl - .55, yR2 - .22, xr + .55, yR2 - .04); /* Dachrinne */
      c.fillStyle = '#7b2d1c'; fb(5.9, yF - 1.0, 6.5, yF + 1.1); c.fillStyle = '#4b1d12'; fb(5.85, yF + 1.0, 6.55, yF + 1.15); /* Schornstein */
      // Sockel aus Feldsteinen
      c.fillStyle = verlauf(c, 0, Y(yS), 0, Y(0), ['#9a958c', '#79746b', '#5a564f']); fb(-.1, 0, HB + .1, yS); const z = L.zufall(7); for (let i = 0; i < 46; i++) { const x = z() * (HB - .2), y = z() * (yS - .12) + .06; { const gr = 120 + z() * 60; c.fillStyle = `rgba(${gr + 10},${gr},${gr - 15},.8)`; }; c.beginPath(); c.ellipse(X(x), Y(y), (.12 + z() * .1) * s, (.07 + z() * .05) * s, z(), 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); }
      tipp.push(['sockel', [X(.3), Y(yS * .5)], [X(-.5), Y(yS * .5)]]);
      // Gefache EG: Ziegel im Zierverband, OG: Lehmputz weiß
      const ziegel = (x0, y0, x1, y1, art) => { c.save(); c.beginPath(); c.rect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s); c.clip(); c.fillStyle = '#a24a2c'; c.fill(); const zh = .07 * s, zl = .25 * s;
        c.strokeStyle = 'rgba(235,225,205,.75)'; c.lineWidth = Math.max(1, .012 * s);
        if (art === 'fisch') { for (let r2 = 0; Y(y1) + r2 * zh < Y(y0) + zh; r2++) for (let q = -2; X(x0) + q * zl < X(x1) + zl; q++) { const x = X(x0) + q * zl + (r2 % 2) * zl / 2, y = Y(y1) + r2 * zh; c.beginPath(); c.moveTo(x, y); c.lineTo(x + zl / 2, y + zh); c.lineTo(x + zl, y); c.stroke(); } }
        else { for (let y = Y(y1); y < Y(y0); y += zh) { c.beginPath(); c.moveTo(X(x0), y); c.lineTo(X(x1), y); c.stroke(); const r2 = Math.round((y - Y(y1)) / zh); for (let x = X(x0) + (r2 % 2) * zl / 2; x < X(x1); x += zl) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + zh); c.stroke(); } } }
        const zf = L.zufall(Math.round(x0 * 100 + y0 * 7)); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(${zf() < .5 ? '60,20,10' : '230,160,120'},.12)`; c.fillRect(X(x0) + zf() * (x1 - x0) * s, Y(y1) + zf() * (y1 - y0) * s, zl * .9, zh * .8); } c.restore(); };
      const putz = (x0, y0, x1, y1) => { c.fillStyle = verlauf(c, X(x0), Y(y1), X(x1), Y(y0), ['#f4efe4', '#e7dfcf', '#d6ccb8']); fb(x0, y0, x1, y1); };
      const fenster = (x0, y0, x1, y1) => { c.fillStyle = '#f2efe8'; fb(x0, y0, x1, y1); const r = .07; c.fillStyle = verlauf(c, X(x0), Y(y1), X(x1), Y(y0), ['#5f7a90', '#2b3c4c', '#1b2733']); fb(x0 + r, y0 + r, x1 - r, y1 - r);
        c.fillStyle = 'rgba(255,255,255,.18)'; poly(c, [hx(x0 + r, y1 - r), hx(x0 + (x1 - x0) * .45, y1 - r), hx(x0 + r, y0 + (y1 - y0) * .5)]); c.fill(); c.fillStyle = '#f2efe8'; const xm = (x0 + x1) / 2; fb(xm - .03, y0, xm + .03, y1); fb(x0, y0 + (y1 - y0) * .62, x1, y0 + (y1 - y0) * .62 + .05);
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.strokeRect(X(x0), Y(y1), (x1 - x0) * s, (y1 - y0) * s); };
      const nF = 8, br = .95, st = .9 + 1.25; // Brüstungsriegel, Sturzriegel (EG)
      const fensterEG = [1, 2, 5, 6], tuerEG = 4, fensterOG = [1, 2, 3, 5, 6];
      for (let i = 0; i < nF; i++) { const xa = i * FELD, xb = xa + FELD;
        if (i === 0 || i === nF - 1) { ziegel(xa, yS, xb, yR1, 'fisch'); continue; }
        if (i === tuerEG) { c.fillStyle = verlauf(c, X(xa), 0, X(xb), 0, ['#6b3f22', '#4a2a14', '#5c351b']); fb(xa, yS, xb, yS + 2.15); c.strokeStyle = 'rgba(0,0,0,.4)'; for (let q = 1; q < 4; q++) { c.beginPath(); c.moveTo(X(xa + q * FELD / 4), Y(yS)); c.lineTo(X(xa + q * FELD / 4), Y(yS + 2.15)); c.stroke(); } putz(xa, yS + 2.15, xb, yR1); continue; }
        ziegel(xa, yS, xb, yS + br, i % 2 ? 'fisch' : 'block'); if (fensterEG.includes(i)) fenster(xa + .03, yS + br, xb - .03, yS + st - .02); else ziegel(xa, yS + br, xb, yS + st, 'block'); putz(xa, yS + st, xb, yR1); }
      for (let i = 0; i < nF; i++) { const xa = xl + i * HB / nF, xb = xa + HB / nF; putz(xa, yS2, xb, yR2); if (fensterOG.includes(i)) fenster(xa + .05, yS2 + .85, xb - .05, yS2 + 2.05); }
      tipp.push(['gefach', [X(.5 * FELD), Y(yS + 1.4)], [X(-.6), Y(yS + 1.6)]]);
      // Hölzer EG
      holz(hx(-.05, yS + d / 2), hx(HB + .05, yS + d / 2), d * s); tipp.push(['schwelle', [X(1.2), Y(yS + .1)], [X(-.6), Y(yS + .25)]]);
      for (let i = 0; i <= nF; i++) holz(hx(i * FELD, yS + d), hx(i * FELD, yR1 - d)); tipp.push(['staender', [X(3 * FELD), Y(yS + 1.7)], null]);
      holz(hx(-.05, yR1 - d / 2), hx(HB + .05, yR1 - d / 2), d * s); tipp.push(['rahm', [X(HB - 1.5), Y(yR1 - .1)], null]);
      for (let i = 1; i < nF - 1; i++) { if (i === tuerEG) { holz(hx(i * FELD, yS + 2.15), hx((i + 1) * FELD, yS + 2.15), .14 * s); continue; } holz(hx(i * FELD, yS + br), hx((i + 1) * FELD, yS + br), .14 * s); holz(hx(i * FELD, yS + st), hx((i + 1) * FELD, yS + st), .14 * s); }
      tipp.push(['riegel', [X(2.5 * FELD), Y(yS + br)], null]);
      const windF = wind, sZ = windF ? ZUG() : null, sD = windF ? DRUCK() : null, farbHolz = f => (f ? [M.mischen(f, '#fff', .45), f, M.mischen(f, '#000', .3), M.mischen(f, '#000', .55)] : null);
      const strebe = (a, b, f) => { if (f) stab(c, a, b, tw * 1.05, farbHolz(f)); else holz(a, b); };
      strebe(hx(FELD, yS + d), hx(0, yR1 - d), sD); strebe(hx(HB - FELD, yS + d), hx(HB, yR1 - d), sZ); /* Streben in den Eckgefachen, gegengleich */
      tipp.push(['strebe', [X(FELD * .5), Y(yS + EG * .5)], null]);
      c.fillStyle = 'rgba(0,0,0,.28)'; fb(0, yR1 - .45, HB, yR1 - .02); /* Schatten des vorkragenden Obergeschosses */
      // Balkenköpfe, Füllhölzer, Knaggen, Stockschwelle
      for (let i = 0; i <= nF; i++) { const x = i * FELD; c.fillStyle = verlauf(c, X(x - .12), Y(yR1 + .2), X(x + .12), Y(yR1), ['#8a5a36', '#5e3a20', '#3e2614']); fb(x - .11, yR1 - .02, x + .11, yR1 + .22); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(X(x - .11), Y(yR1 + .22), .22 * s, .24 * s);
        if (i > 0 && i < nF) { c.fillStyle = '#4a2c16'; poly(c, [hx(x - .06, yR1 - .02), hx(x + .06, yR1 - .02), hx(x + .06, yR1 - .5), hx(x - .06, yR1 - .5)]); c.fill(); c.fillStyle = '#5e3a20'; poly(c, [hx(x - .06, yR1 - .02), hx(x + .06, yR1 - .02), hx(x + .06, yR1 - .5)]); c.fill(); } }
      tipp.push(['balkenkopf', [X(2 * FELD), Y(yR1 + .1)], null]); tipp.push(['knagge', [X(3 * FELD), Y(yR1 - .3)], null]);
      holz(hx(xl, yS2 + d / 2), hx(xr, yS2 + d / 2), d * s); tipp.push(['stockschwelle', [X(HB - 2.4), Y(yS2 + .1)], null]);
      // Hölzer OG
      const fo = HB / nF; for (let i = 0; i <= nF; i++) holz(hx(xl + i * fo, yS2 + d), hx(xl + i * fo, yR2 - d)); holz(hx(xl, yR2 - d / 2), hx(xr, yR2 - d / 2), d * s);
      for (let i = 0; i < nF; i++) { const xa = xl + i * fo, xb = xa + fo; if (fensterOG.includes(i)) { holz(hx(xa, yS2 + .85), hx(xb, yS2 + .85), .13 * s); holz(hx(xa, yS2 + 2.05), hx(xb, yS2 + 2.05), .13 * s); } else holz(hx(xa, yS2 + 1.3), hx(xb, yS2 + 1.3), .13 * s); }
      strebe(hx(xl + fo, yS2 + d), hx(xl, yR2 - d), sD); strebe(hx(xr - fo, yS2 + d), hx(xr, yR2 - d), sZ); strebe(hx(xl + 4 * fo, yS2 + d), hx(xl + 5 * fo, yS2 + 1.3), sZ); strebe(hx(xl + 5 * fo, yS2 + d), hx(xl + 4 * fo, yS2 + 1.3), sD);
      // Wind
      if (windF) { const wf = M.hd('#0369a1', '#7dd3fc'); c.strokeStyle = wf; c.fillStyle = wf; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = Y(yS + .8 + i * 1.4), x = X(xl) - 18; c.beginPath(); c.moveTo(x - 70 * k, y); c.lineTo(x - 12, y); c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y - 8); c.lineTo(x - 14, y + 8); c.closePath(); c.fill(); }
        M.schild(c, 'Wind', X(xl) - 60 * k, Y(yS + 6.5), { al: 'center', farbe: wf, k }); }
      // Beschriftungen
      const rx = X(xr) + 30 * k, liste = tipp.map(([id, a]) => ({ id, text: HAUS_TEILE[id][0], x: a[0], y: a[1], seite: 'rechts', aktiv: hausWahl === id }));
      M.beschriftungen(c, liste, { rechts: rx, oben: 70 * k, unten: H - 30 * k, leicht: false, k, abstand: 34 });
      tipp = liste.map(e => [e.id, e.box]);
      if (hausWahl) { const t = HAUS_TEILE[hausWahl]; M.karte(c, W - Math.min(330 * k, W * .28) - 14, 50 * k, Math.min(330 * k, W * .28), null, { titel: t[0], text: t[1], k, ueberBild: true }); }
      M.status(c, 'Niedersächsisches Fachwerkhaus (Traufseite)', wind ? 'Wind von links: Rot = Druck, Blau = Zug in den Streben' : 'Tippe auf ein Schild.', { k }); };

    // ---------- Ansicht 5: Profile auf Biegung ----------
    const zeichneProfile = (W, H, k) => { M.schemaFlaeche(c, W, H, { ton: 'tec', raster: true }); const p = PROFILE[profil], f = biegung(last, p.I), ueber = 10;
      const tb = W * .64, x0 = 40 * k, s = (tb - 80 * k) / (L_PROBE + 160), xa = x0 + 80 * s, xb = xa + L_PROBE * s, yb = H * .46, hb = Math.max(3, p.h * s * 1.3);
      M.status(c, `${p.name} · Last F = ${zk(last, 0)} N · Durchbiegung f = ${zk(f, f < 1 ? 3 : 1)} mm`, `Stützweite 1 m, Masse je Meter ≈ ${zk(p.kg, 1)} kg · Biegung im Bild ${ueber}-fach vergrößert`, { k });
      // Tischplatte und Auflager
      c.fillStyle = verlauf(c, 0, yb + 160 * k, 0, H, M.hd(['#d6dbe0', '#b9c0c8'], ['#3a414a', '#2a3038'])); c.fillRect(x0 - 20, yb + 150 * k, tb + 20 * k, H - yb - 150 * k);
      for (const x of [xa, xb]) { poly(c, [[x - 12 * k, yb + hb / 2 + 4], [x + 12 * k, yb + hb / 2 + 4], [x + 34 * k, yb + 150 * k], [x - 34 * k, yb + 150 * k]]); c.fillStyle = verlauf(c, x - 30, 0, x + 30, 0, STAHL); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
        c.fillStyle = verlauf(c, x - 8, 0, x + 8, 0, ['#f4f6f8', '#8f98a2']); c.beginPath(); c.arc(x, yb + hb / 2 + 4, 8 * k, Math.PI, TAU); c.fill(); }
      // Träger gebogen (Biegelinie bei Einzellast in der Mitte)
      const yf = x => { const u = (x - xa) / (xb - xa); if (u <= 0 || u >= 1) return 0; const t = u <= .5 ? u : 1 - u; return f * ueber * s * (3 * t - 4 * t * t * t) * 1; };
      const oben = [], unten = []; for (let i = 0; i <= 80; i++) { const x = xa - 50 * s + (L_PROBE + 100) * s * i / 80, dy = yf(x); oben.push([x, yb - hb / 2 + dy]); unten.push([x, yb + hb / 2 + dy]); }
      c.beginPath(); oben.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); for (let i = unten.length - 1; i >= 0; i--) c.lineTo(...unten[i]); c.closePath();
      const g = c.createLinearGradient(0, yb - hb / 2, 0, yb + hb / 2); if (profil === 'rohr') { g.addColorStop(0, '#5b6672'); g.addColorStop(.25, '#e9edf1'); g.addColorStop(.55, '#9aa3ad'); g.addColorStop(1, '#3b444f'); } else { g.addColorStop(0, '#dfe4ea'); g.addColorStop(.5, '#9aa3ad'); g.addColorStop(1, '#5b6672'); } c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
      if (profil === 'ipe') { const tf = Math.max(1.5, 5.2 * s * 1.3); c.strokeStyle = 'rgba(0,0,0,.45)'; for (const yo of [-hb / 2 + tf, hb / 2 - tf]) { c.beginPath(); oben.forEach((q, i) => (i ? c.lineTo(q[0], q[1] + hb / 2 + yo) : c.moveTo(q[0], q[1] + hb / 2 + yo))); c.stroke(); } }
      // Last: Haken mit Gewichtsscheiben (je 100 N ≈ 10 kg)
      const xm = (xa + xb) / 2, ym = yb + hb / 2 + yf(xm), n = Math.round(last / 100); c.strokeStyle = '#4b535c'; c.lineWidth = 3; c.beginPath(); c.moveTo(xm, ym - hb); c.lineTo(xm, ym + 30 * k); c.stroke(); c.lineWidth = 2.5; L.rr(c, xm - 6 * k, ym - hb - 6, 12 * k, hb + 8, 4); c.stroke(); /* Lastbügel um den Träger */
      for (let i = 0; i < n; i++) { const y = ym + 30 * k + i * 11 * k; c.fillStyle = verlauf(c, xm - 34 * k, 0, xm + 34 * k, 0, ['#5b636c', '#c9d0d7', '#4b535c']); L.rr(c, xm - 34 * k, y, 68 * k, 10 * k, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke(); }
      M.beschriftung(c, `${n} Gewichtsscheiben je 100 N`, xm + 34 * k, ym + 30 * k + n * 5.5 * k, xm + 70 * k, ym + 30 * k + n * 5.5 * k, { leicht: true, al: 'left', k });
      // Messuhr über der Mitte (Taster auf der Oberseite)
      const mx = xm - 110 * k, my = yb - 120 * k, R = 44 * k, tast = yb - hb / 2 + yf(xm); c.strokeStyle = '#9aa3ad'; c.lineWidth = 4; c.beginPath(); c.moveTo(mx + R * .6, my + R * .6); c.lineTo(xm, my + R + 8); c.lineTo(xm, tast - 2); c.stroke();
      c.fillStyle = verlauf(c, mx - R, my - R, mx + R, my + R, ['#f4f6f8', '#9aa3ad', '#4b535c']); c.beginPath(); c.arc(mx, my, R + 5, 0, TAU); c.fill(); c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1;
      for (let i = 0; i < 100; i++) { const a = -Math.PI / 2 + i / 100 * TAU, l = i % 10 ? 4 : 8; c.beginPath(); c.moveTo(mx + Math.cos(a) * (R - 2), my + Math.sin(a) * (R - 2)); c.lineTo(mx + Math.cos(a) * (R - 2 - l), my + Math.sin(a) * (R - 2 - l)); c.stroke(); }
      const a = -Math.PI / 2 + (f % 1) * TAU; c.strokeStyle = '#b91c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(a) * (R - 8), my + Math.sin(a) * (R - 8)); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(mx, my, 3, 0, TAU); c.fill();
      M.text(c, zk(f, f < 1 ? 3 : 2) + ' mm', mx, my + R + 26 * k, { stufe: 'titel', al: 'center', halo: true, k }); M.text(c, 'Messuhr (1 Umdrehung = 1 mm)', mx, my - R - 14 * k, { stufe: 'achse', al: 'center', halo: true, k });
      // Querschnitt rechts (maßstäblich 4:1) mit Druck oben / Zug unten
      const qx = tb + 20 * k, qw = W - qx - 14, qh = H * .5; M.bildfeld(c, qx, 52 * k, qw, qh, () => { const cx = qx + qw / 2, cy = 52 * k + qh * .52, q = Math.min(qw * .6 / 80, qh * .55 / 80), D = DRUCK(), Z = ZUG();
          const pfad = new Path2D(); if (profil === 'ipe') { const hh = 80 * q / 2, bb = 46 * q / 2, tf = 5.2 * q, tw2 = 3.8 * q / 2; pfad.moveTo(cx - bb, cy - hh); pfad.lineTo(cx + bb, cy - hh); pfad.lineTo(cx + bb, cy - hh + tf); pfad.lineTo(cx + tw2, cy - hh + tf); pfad.lineTo(cx + tw2, cy + hh - tf); pfad.lineTo(cx + bb, cy + hh - tf); pfad.lineTo(cx + bb, cy + hh); pfad.lineTo(cx - bb, cy + hh); pfad.lineTo(cx - bb, cy + hh - tf); pfad.lineTo(cx - tw2, cy + hh - tf); pfad.lineTo(cx - tw2, cy - hh + tf); pfad.lineTo(cx - bb, cy - hh + tf); pfad.closePath(); }
          else if (profil === 'rohr') { pfad.arc(cx, cy, 30.15 * q, 0, TAU); pfad.moveTo(cx + 25.65 * q, cy); pfad.arc(cx, cy, 25.65 * q, 0, TAU, true); } else pfad.rect(cx - p.b * q / 2, cy - p.h * q / 2, p.b * q, p.h * q);
          const gg = c.createLinearGradient(0, cy - p.h * q / 2, 0, cy + p.h * q / 2); gg.addColorStop(0, D); gg.addColorStop(.5, M.hd('#e5e7eb', '#475569')); gg.addColorStop(1, Z); c.fillStyle = gg; c.fill(pfad, 'evenodd'); c.strokeStyle = M.farbe('text'); c.lineWidth = 1.5; c.stroke(pfad);
          c.setLineDash([6, 4]); c.strokeStyle = M.farbe('muted'); c.beginPath(); c.moveTo(cx - 60 * q, cy); c.lineTo(cx + 60 * q, cy); c.stroke(); c.setLineDash([]);
          M.text(c, 'gedrückt (Druck)', cx, cy - Math.max(p.h * q / 2, 20) - 12 * k, { stufe: 'schild', al: 'center', farbe: D, halo: true, k }); M.text(c, 'gezogen (Zug)', cx, cy + Math.max(p.h * q / 2, 20) + 22 * k, { stufe: 'schild', al: 'center', farbe: Z, halo: true, k });
          M.text(c, `Höhe ${zk(p.h, 1)} mm · Breite ${zk(p.b, 1)} mm`, qx + 12, 52 * k + qh - 12 * k, { stufe: 'achse', k }); }, { titel: 'Querschnitt (vergrößert)', k });
      // Messtabelle
      const ty = 52 * k + qh + 14, K = M.karte(c, qx, ty, W - qx - 14, H - ty - 14, { titel: 'Gemessen bei gleicher Last', k }); let y = K.iy + 2 * k;
      for (const [id, q] of Object.entries(PROFILE)) { const g2 = gemessen.get(id); M.text(c, q.name.replace(' hochkant', ' hoch').replace('Flachstahl ', 'Flach '), K.ix, y, { stufe: id === profil ? 'status' : 'text', k }); M.text(c, g2 ? zk(g2.f, g2.f < 1 ? 3 : 1) + ' mm' : '–', K.ix + K.ib, y, { stufe: 'text', al: 'right', k }); y += 22 * k; }
      M.text(c, gemessen.size ? `bei F = ${zk([...gemessen.values()][0].F, 0)} N` : 'Wähle Profile aus.', K.ix, y + 2 * k, { stufe: 'achse', k }); };

    // ---------- Schleife ----------
    v.loop(dt => { const W = C.w, Hh = C.h, k = M.skala(W, Hh);
      kraft += (kraftZiel - kraft) * Math.min(1, dt * 4); scher += (L.clamp(kraft / 100, 0, 1) - scher) * Math.min(1, dt * 3);
      if (ansicht === 'bruecke' && lkwLauf) { xLkw += dt * 3; if (xLkw > SPANN - LKW.abstand) { xLkw = SPANN - LKW.abstand; lkwLauf = false; } lkwStellen.add(Math.round(xLkw / 5)); }
      if (ansicht === 'profile') { const g = gemessen.get(profil); if (!g || g.F !== last) { if (gemessen.size && [...gemessen.values()][0].F !== last) gemessen.clear(); gemessen.set(profil, { f: biegung(last, PROFILE[profil].I), F: last }); } }
      c.clearRect(0, 0, W, Hh);
      if (ansicht === 'dreieck') zeichneDreieck(W, Hh, k); else if (ansicht === 'bruecke') zeichneBruecke(W, Hh, k); else if (ansicht === 'typen') zeichneTypen(W, Hh, k); else if (ansicht === 'haus') zeichneHaus(W, Hh, k); else zeichneProfile(W, Hh, k); });

    // ---------- Antippen ----------
    v.zeiger(C.cv, { down: p => {
      if (ansicht === 'bruecke' && !quiz) { let best = null, bd = 18; for (const [e, a, b] of tipp) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = L.clamp(((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l, 0, 1), d = Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy); if (d < bd) { bd = d; best = e; } } wahlStab = best === wahlStab ? null : best; v.aktualisiere(); }
      if (ansicht === 'haus') { const hit = tipp.find(([, b]) => b && p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6); hausWahl = hit ? (hausWahl === hit[0] ? null : hit[0]) : null; if (hausWahl) gesehenHaus.add(hausWahl); v.aktualisiere(); } } });

    // ---------- Regler ----------
    const reg = h('div', {});
    const antwort = a => { if (qAntwort) return; const { r } = rechne(); if (!r) return; const n = r.N[qStab], soll = Math.abs(n) < .5 ? 'null' : n > 0 ? 'zug' : 'druck'; qVersuche++;
      const txt = soll === 'null' ? 'fast keine Kraft (Nullstab)' : (soll === 'zug' ? 'Zug, ' : 'Druck, ') + zk(Math.abs(n), 0) + ' kN'; if (a === soll) { qPunkte++; qAntwort = '✓ Richtig: ' + txt; } else qAntwort = '✗ Leider nicht – es ist ' + txt; };
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'dreieck') reg.append(v.slider({ label: 'Kraft oben links', min: 0, max: 100, step: 5, wert: kraftZiel, einheit: '%', onInput: q => { kraftZiel = q; if (q >= 60) gedrueckt.add(strebeRichtung); } }),
        h('div', { class: 'reihe' }, v.knopf('👉 Drücken', () => { kraftZiel = 100; gedrueckt.add(strebeRichtung); zeigeReg(); }, 'prim'), v.knopf('↺ Loslassen', () => { kraftZiel = 0; zeigeReg(); })),
        v.titel('Strebe im Viereck'), v.wahl([['zug', '⟋ von unten links nach oben rechts'], ['druck', '⟍ von oben links nach unten rechts']], strebeRichtung, w => { strebeRichtung = w; if (kraftZiel >= 60) gedrueckt.add(w); }),
        v.wahl([['an', '🎨 Zug und Druck zeigen'], ['aus', 'ohne Farben']], kraefte ? 'an' : 'aus', w => { kraefte = w === 'an'; }),
        v.text('Die Leisten sind an jeder Ecke nur mit einer Schraube verbunden – wie Gelenke. Vergleiche, was beim Drücken passiert.'));
      if (ansicht === 'bruecke') reg.append(v.titel('Fachwerk'), v.wahl([['pratt', 'mit Pfosten ⟍⟋'], ['howe', 'mit Pfosten ⟋⟍'], ['warren', 'ohne Pfosten ⋀⋀']], typ, w => { typ = w; wahlStab = null; qNeu(); }),
        v.slider({ label: 'Lkw (18 t): Hinterachse bei', min: 0, max: SPANN - LKW.abstand, step: .5, wert: xLkw, einheit: 'm', onInput: q => { xLkw = q; lkwStellen.add(Math.round(q / 5)); } }),
        h('div', { class: 'reihe' }, v.knopf('🚚 Lkw fahren lassen', () => { xLkw = 0; lkwLauf = true; }, 'prim')),
        v.wahl([['an', '🎨 Zug und Druck zeigen'], ['aus', 'ohne Farben']], kraefte ? 'an' : 'aus', w => { kraefte = w === 'an'; }), v.wahl([['aus', 'ohne Zahlen'], ['an', '🔢 Stabkräfte in kN']], zahlen ? 'an' : 'aus', w => { zahlen = w === 'an'; }),
        v.titel('Quiz: Zug oder Druck?'), v.wahl([['aus', 'Quiz aus'], ['an', '🎯 Quiz an']], quiz ? 'an' : 'aus', w => { quiz = w === 'an'; if (quiz) qNeu(); zeigeReg(); }),
        ...(quiz ? [h('div', { class: 'reihe' }, v.knopf('⟷ Zug', () => antwort('zug')), v.knopf('→← Druck', () => antwort('druck')), v.knopf('0 fast keine', () => antwort('null'))), v.knopf('Nächster Stab ▶', () => qNeu(), 'prim')] : []),
        v.text('Die Stäbe sind in den Knoten gelenkig verbunden. Die Kräfte sind mit dem Knotenverfahren berechnet (nur die Last des Lkw, ohne Eigengewicht der Brücke).'));
      if (ansicht === 'typen') reg.append(v.titel('Brückentyp'), v.wahl(Object.entries(TYPEN).map(([id, t]) => [id, t[0]]), bruecke, w => { bruecke = w; gesehenTypen.add(w); }),
        v.wahl([['aus', 'ohne Farben'], ['an', '🎨 Zug und Druck zeigen']], bKraefte ? 'an' : 'aus', w => { bKraefte = w === 'an'; }));
      if (ansicht === 'haus') reg.append(v.wahl([['aus', 'ohne Wind'], ['an', '💨 Wind von links']], wind ? 'an' : 'aus', w => { wind = w === 'an'; if (wind) gesehenStrebe.add('wind'); }),
        v.text('Fachwerkhäuser sind in Niedersachsen häufig (z. B. in Celle, Hann. Münden, Wolfenbüttel, Einbeck). Das Holzgerüst trägt, die Gefache füllen nur aus. Holzverbindungen (Zapfen) übertragen vor allem Druck.'));
      if (ansicht === 'profile') reg.append(v.titel('Profil (alle etwa 6 kg je Meter)'), v.wahl(Object.entries(PROFILE).map(([id, q]) => [id, q.name]), profil, w => { profil = w; }),
        v.slider({ label: 'Last in der Mitte', min: 100, max: 1000, step: 100, wert: last, einheit: 'N', onInput: q => { last = q; } }),
        v.text('Alle vier Stäbe sind aus gleich viel Stahl. Die Messuhr zeigt, wie weit sich die Mitte durchbiegt. Im Bild ist die Biegung 10-fach vergrößert.')); };
    const ansichtWahl = v.wahl([['dreieck', '△ Viereck oder Dreieck?'], ['bruecke', '🌉 Fachwerkbrücke belasten'], ['typen', '🏗 Brückentypen'], ['haus', '🏠 Fachwerkhaus'], ['profile', '⌶ Profile biegen']], ansicht, w => { ansicht = w; wahlStab = null; gesehenTypen.add(bruecke); zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg();

    v.schritte([
      { text: 'Drücke oben links gegen <b>Viereck</b>, <b>Viereck mit Strebe</b> und <b>Dreieck</b>. Welche Form verformt sich, welche bleibt stabil? Miss die Winkel.', pruef: () => gedrueckt.size >= 1 && kraft > 60 },
      { text: 'Baue die <b>Strebe andersherum</b> ein und drücke wieder. Wird die Strebe jetzt gezogen oder gedrückt?', pruef: () => gedrueckt.has('zug') && gedrueckt.has('druck') },
      { text: '<b>Fachwerkbrücke:</b> Lass den Lkw über die Brücke fahren. Welche Stäbe sind immer rot (Druck), welche immer blau (Zug)?', pruef: () => lkwStellen.size >= 4 },
      { text: 'Schalte das <b>Quiz</b> ein und bestimme bei 5 Stäben, ob sie gezogen oder gedrückt werden.', pruef: () => qVersuche >= 5 },
      { text: '<b>Brückentypen:</b> Vergleiche Bogen-, Hänge- und Schrägseilbrücke mit „Zug und Druck zeigen“.', pruef: () => ['bogen', 'haenge', 'schraeg'].every(q => gesehenTypen.has(q)) },
      { text: '<b>Fachwerkhaus:</b> Tippe Ständer, Riegel und Strebe an und schalte den Wind ein. Welche Strebe wird gedrückt?', pruef: () => ['staender', 'riegel', 'strebe'].every(q => gesehenHaus.has(q)) && gesehenStrebe.has('wind') },
      { text: '<b>Profile:</b> Miss alle vier Profile bei gleicher Last. Welches biegt sich am wenigsten, welches am meisten?', pruef: () => gemessen.size >= 4 }]);
    v.auswertung(() => { const { f, r } = rechne(), zeilen = r ? f.E.map((e, i) => [i, f.art[i], r.N[i]]) : [], grp = a => zeilen.filter(z => z[1] === a);
      const bereich = a => { const g = grp(a); if (!g.length) return ['–', '–']; const z = g.filter(q => q[2] > .5).length, d = g.filter(q => q[2] < -.5).length; return [a, `${z} × Zug, ${d} × Druck, ${g.length - z - d} × fast 0 · größte Kraft ${zk(Math.max(...g.map(q => Math.abs(q[2]))), 0)} kN`]; };
      return [v.tabelle(['Stabgruppe (Lkw bei ' + zk(xLkw, 1) + ' m)', 'Ergebnis'], ['Obergurt', 'Untergurt', 'Endstrebe', 'Pfosten', 'Diagonale'].filter(a => grp(a).length).map(bereich)),
        v.tabelle(['Profil (≈ 6 kg/m)', 'Durchbiegung bei ' + zk(last, 0) + ' N'], Object.entries(PROFILE).map(([id, q]) => [q.name, gemessen.has(id) ? zk(gemessen.get(id).f, gemessen.get(id).f < 1 ? 3 : 1) + ' mm' : 'noch nicht gemessen'])),
        v.merke('Dreieck:', 'Ein Viereck mit Gelenken lässt sich verschieben. Ein Dreieck nicht: Seine Form ist durch die drei Seitenlängen festgelegt. Eine Strebe teilt das Viereck in zwei Dreiecke – dann ist es stabil.'),
        v.merke('Fachwerk:', 'Eine Fachwerkbrücke besteht nur aus Dreiecken. Die Stäbe werden nur gezogen (Zug) oder gedrückt (Druck). Bei einer Last von oben wird der Obergurt gedrückt und der Untergurt gezogen.'),
        v.merke('Brücken:', 'Ein Bogen wird gedrückt – darum geht Stein und Beton. Seile können nur ziehen – Hänge- und Schrägseilbrücken hängen an Seilen, die Pylone werden gedrückt.'),
        v.merke('Profile:', 'Je weiter der Stahl von der Mitte entfernt ist (oben und unten), desto steifer ist der Träger. Beim I-Träger sitzt der meiste Stahl oben (Druck) und unten (Zug). Ein Flachstahl hochkant biegt sich 64-mal weniger als flach.'),
        v.text('Fachwerkhaus: Die Streben stehen gegengleich. Bei Wind von links wird die linke Strebe gedrückt, die rechte gezogen – bei Wind von rechts umgekehrt. Mehr zu Kräften im Versuch „Kräfte darstellen und zusammensetzen“.')]; });
    v.intern = { zustand: () => { const { r } = rechne(); return { ansicht, typ, xLkw, N: r ? r.N.map(n => Math.round(n * 10) / 10) : null, RA: r && r.RAy, RB: r && r.RBy, gemessen: [...gemessen.keys()] }; },
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); } for (const key of ['typ', 'xLkw', 'zahlen', 'kraefte', 'bruecke', 'bKraefte', 'hausWahl', 'wind', 'profil', 'last', 'strebeRichtung']) if (key in o) { if (key === 'typ') typ = o.typ; if (key === 'xLkw') xLkw = o.xLkw; if (key === 'zahlen') zahlen = o.zahlen; if (key === 'kraefte') kraefte = o.kraefte; if (key === 'bruecke') bruecke = o.bruecke; if (key === 'bKraefte') bKraefte = o.bKraefte; if (key === 'hausWahl') hausWahl = o.hausWahl; if (key === 'wind') wind = o.wind; if (key === 'profil') profil = o.profil; if (key === 'last') last = o.last; if (key === 'strebeRichtung') strebeRichtung = o.strebeRichtung; }
        if (o.kraft != null) { kraft = kraftZiel = o.kraft; scher = o.kraft / 100; } if (o.wahlStab !== undefined) wahlStab = o.wahlStab; if (o.quiz != null) { quiz = o.quiz; if (quiz) qNeu(); } zeigeReg(); } };
  }
});
})();
