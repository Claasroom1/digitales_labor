// Digitales Labor – Ionenbindung: Natrium und Chlor.
// Versuch Natrium + Chlor (Lehrerversuch), Elektronenübergang im Schalenmodell, Ionengitter NaCl in 3D (drehbar),
// Salzkristall unter der Lupe mit Eigenschaften, Leitfähigkeitsversuch (fest, gelöst, Schmelze), Formeln weiterer Salze ableiten.
// Den Bau des Atoms zeigt „atombau“ (chemie2.js), die Elementfamilien „periodensystem“ – hier nur verlinkt.
// Quellen der Richtwerte (gerundet):
//   Ionenradien (Koordinationszahl 6): Na⁺ 102 pm, Cl⁻ 181 pm (R. D. Shannon, Acta Cryst. A32, 1976); Gitterkonstante NaCl 564 pm, Abstand Na⁺–Cl⁻ 282 pm.
//   Natriumchlorid: Schmelztemperatur 801 °C, Siedetemperatur 1 465 °C, Dichte 2,17 g/cm³ (CRC Handbook); Mohshärte ≈ 2–2,5 (Halit).
//   Vergleich: Saccharose schmilzt bei ≈ 186 °C unter Zersetzung, Kerzenwachs (Paraffin) ≈ 50–60 °C.
//   Leitfähigkeitsversuch: Netzgerät 6 V, Glühlampe 6 V/0,5 A und Strommesser in Reihe, Graphitelektroden ≈ 1 cm Abstand.
//   Stromstärken sind Richtwerte aus Schulversuchen (fest und destilliertes Wasser: unter 0,1 mA; 10%ige Kochsalzlösung und Schmelze: Lampe leuchtet, einige 100 mA).
//   Reaktion Natrium + Chlor: Beobachtungen nach Standard-Lehrerversuch (Abzug): grell gelbe Flamme, weißer Rauch, weißer Belag.
'use strict';
(function () {
const h = L.h, M = L.mal;
const rnd = s => L.zufall(s);
const lin = (k, x0, y0, x1, y1, st) => { const g = k.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const hoch = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), tief = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const ladung = q => (q === 0 ? '' : (Math.abs(q) > 1 ? hoch(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻'));
// Kugelfarben: Na⁺ klein, grauviolett; Cl⁻ groß, grün (wie in vielen Schulbüchern); Elektron blau, Kern rot
const NA = ['#f3f0ff', '#9b8bd6', '#3d3277'], CL = ['#e3fae7', '#45b25e', '#134a26'], EL = ['#dbeafe', '#3b82f6', '#1e3a8a'], KERN = ['#fecaca', '#dc2626', '#7f1d1d'];
const kugel = (c, x, y, r, pal, a = 1) => { if (r < .5) return; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x - r * .36, y - r * .4, r * .06, x, y, r); g.addColorStop(0, pal[0]); g.addColorStop(.48, pal[1]); g.addColorStop(1, pal[2]);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .34, y - r * .4, r * .22, r * .13, -.6, 0, 7); c.fill(); c.restore(); };

// ---------------------------------------------------------------- Formeln: Ionenbildner
const METALLE = [['Li', 'Lithium', 1, 2], ['Na', 'Natrium', 1, 3], ['K', 'Kalium', 1, 4], ['Mg', 'Magnesium', 2, 3], ['Ca', 'Calcium', 2, 4], ['Al', 'Aluminium', 3, 3]];
const NICHTM = [['F', 'Fluor', 'fluorid', 7, 2], ['Cl', 'Chlor', 'chlorid', 7, 3], ['Br', 'Brom', 'bromid', 7, 4], ['I', 'Iod', 'iodid', 7, 5], ['O', 'Sauerstoff', 'oxid', 6, 2], ['S', 'Schwefel', 'sulfid', 6, 3], ['N', 'Stickstoff', 'nitrid', 5, 2]];
const AUFGABEN = [['K', 'Br'], ['Mg', 'Cl'], ['Ca', 'O'], ['Na', 'O'], ['Al', 'Cl'], ['Li', 'S'], ['Al', 'O'], ['Mg', 'N']];
const ggt = (a, b) => (b ? ggt(b, a % b) : a);
const formel = (m, a, n, b) => m + (a > 1 ? tief(a) : '') + n + (b > 1 ? tief(b) : '');
const rom = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

// Leitfähigkeit: Proben mit Richtwerten (U = 6 V, Lampe 6 V/0,5 A in Reihe)
const PROBEN = { fest: ['Kochsalz, fest', 0, 'Lampe bleibt dunkel, Zeiger bleibt bei 0'], wasser: ['destilliertes Wasser', 0, 'Lampe bleibt dunkel, kaum ein Ausschlag'], loesung: ['Kochsalzlösung', 340, 'Lampe leuchtet, an beiden Elektroden steigen Gasbläschen auf'], schmelze: ['Kochsalzschmelze (über 801 °C)', 420, 'Lampe leuchtet hell, an der Plus-Elektrode Gasbläschen'] };

L.versuch({ id: 'ionenbindung', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '🧂', titel: 'Ionenbindung: Natrium und Chlor', jg: '9–10',
  stichworte: 'Ionenbindung Ion Ionen Kation Anion Natrium Chlor Natriumchlorid Kochsalz Salz Elektronenübergang Elektronenübertragung Edelgaskonfiguration Oktettregel Schalenmodell Ionenladung Ionengitter Kristallgitter Koordinationszahl Salzkristall Würfel spröde hart Schmelztemperatur Leitfähigkeit Schmelze Lösung Elektrolyse Formel Verhältnisformel Ladungsausgleich Magnesiumchlorid Aluminiumoxid Calciumoxid',
  kurz: 'Natrium verbrennt in Chlor zu Kochsalz. Im Schalenmodell wechselt ein Elektron vom Natrium- zum Chlor-Atom: Ionen mit Edelgaskonfiguration entstehen. Ionengitter in 3D drehen, Salzkristalle unter der Lupe und mit dem Hammer prüfen, Leitfähigkeit von fester Salz, Lösung und Schmelze messen und Formeln weiterer Salze über den Ladungsausgleich ableiten.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'reaktion', T = 0;
    // Reaktion
    let rPhase = 0, rT = 0; const rGes = { fertig: false };
    // Elektronenübergang
    let stufe = 0, uebT = 0;
    // Gitter
    let gn = 4, gModell = 'packung', gUmgebung = false, gAuto = true, gYaw = .62, gPitch = -.38, zieh = null, gGedreht = 0;
    // Kristall
    let hammerT = -1, hammerGes = false, schichtModell = false;
    // Leitfähigkeit
    let probe = 'fest', teilchen = false; const getestet = new Set();
    // Formeln
    let fM = 'Mg', fN = 'Cl', qM = 0, qN = 0, anzM = 1, anzN = 1; const geloest = new Set(); let knoepfe = [];
    const dk = () => L.dunkel();

    // ================================================================ 1. Versuch Natrium + Chlor
    // Phasen: 0 Natrium über der Brennerflamme, 1 Löffel wandert in den Zylinder, 2 Reaktion, 3 fertig
    const loeffel = (x, y, kt, glut, kruste) => { /* Verbrennungslöffel: Stiel, Deckscheibe, kleiner Löffel unten */
      const st = 150 * kt; c.fillStyle = lin(c, x - 2, 0, x + 2, 0, ['#5d6670', '#e2e7ec', '#6f7882']); c.fillRect(x - 1.8 * kt, y - st, 3.6 * kt, st);
      c.fillStyle = lin(c, x - 6, 0, x + 6, 0, ['#2c2f33', '#6b7178', '#25282c']); L.rr(c, x - 5 * kt, y - st - 26 * kt, 10 * kt, 26 * kt, 3 * kt); c.fill(); /* Griff */
      c.fillStyle = lin(c, x - 14 * kt, 0, x + 14 * kt, 0, ['#4f5862', '#cfd6dd', '#5b646f']); c.beginPath(); c.moveTo(x - 13 * kt, y - 2 * kt); c.quadraticCurveTo(x - 12 * kt, y + 12 * kt, x, y + 12 * kt); c.quadraticCurveTo(x + 12 * kt, y + 12 * kt, x + 13 * kt, y - 2 * kt); c.closePath(); c.fill();
      c.fillStyle = '#3a4048'; c.beginPath(); c.ellipse(x, y - 2 * kt, 13 * kt, 3.2 * kt, 0, 0, 7); c.fill(); /* Löffelmulde */
      if (kruste) { c.fillStyle = 'rgba(245,245,240,.95)'; c.beginPath(); c.ellipse(x, y - 3 * kt, 11 * kt, 4 * kt, 0, 0, 7); c.fill(); }
      else { const g = c.createRadialGradient(x - 2.5 * kt, y - 8 * kt, 0, x, y - 5 * kt, 8 * kt); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#dfe4e8'); g.addColorStop(.8, '#80878e'); g.addColorStop(1, '#4b5157'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 6 * kt, 7.5 * kt, 0, 7); c.fill(); }
      if (glut > 0) { M.leuchten(c, x, y - 6 * kt, 130 * kt * glut, [255, 214, 90], .9 * glut); M.leuchten(c, x, y - 6 * kt, 26 * kt * glut, [255, 255, 235], 1); }
      return y - st; };
    const zeichneReaktion = (W, H, kt, dt) => { const ty = M.labor(c, W, H, .82, { raum: true }), rb = Math.min(400 * kt, W * .36);
      if (rPhase === 1) { rT += dt / 2.2; if (rT >= 1) { rPhase = 2; rT = 0; } } else if (rPhase === 2) { rT += dt / 7; if (rT >= 1) { rPhase = 3; rT = 1; rGes.fertig = true; v.aktualisiere(); } }
      const zx = 40 * kt + (W - rb - 60 * kt) * .62, zb = Math.min(110 * kt, W * .09), zh = Math.min(ty - 120 * kt, 330 * kt), zTop = ty - zh, bx = 40 * kt + (W - rb - 60 * kt) * .2;
      const rf = rPhase === 2 ? rT : rPhase === 3 ? 1 : 0, gasA = 1 - .9 * rf;
      // Brenner links
      M.brenner(c, bx, ty, 120 * kt > 130 ? 130 : 120, rPhase === 0 ? 90 : 0, T, { schlauch: -1 });
      // Standzylinder mit Chlor; Belag an den Wänden, weißer Rauch
      const ga = M.hd([.18, .5], [.1, .34]), innen = (o, u) => { const g = c.createLinearGradient(0, o, 0, u); g.addColorStop(0, `rgba(196,214,72,${(ga[0] * gasA).toFixed(3)})`); g.addColorStop(1, `rgba(170,194,40,${(ga[1] * gasA).toFixed(3)})`); c.fillStyle = g; c.fillRect(zx - zb, o, 2 * zb, u - o);
        if (rf > 0) { const z = rnd(7); for (let i = 0; i < 60; i++) { const a = z(), sx = zx + (z() - .5) * zb * .95, sy = u - (u - o) * Math.min(1, a * rf * 1.6 + rf * .2), r = (8 + z() * 16) * kt; const g2 = c.createRadialGradient(sx, sy, 0, sx, sy, r); g2.addColorStop(0, `rgba(${M.hd('206,211,217', '245,245,245')},${(M.hd(.6, .3) * Math.min(1, rf * 3) * (1 - .4 * rf)).toFixed(3)})`); g2.addColorStop(1, `rgba(${M.hd('206,211,217', '245,245,245')},0)`); c.fillStyle = g2; c.fillRect(sx - r, sy - r, 2 * r, 2 * r); }
          const bg = c.createLinearGradient(zx - zb / 2, 0, zx + zb / 2, 0); const ba = (.5 * rf).toFixed(3); bg.addColorStop(0, `rgba(250,250,248,${ba})`); bg.addColorStop(.12, `rgba(250,250,248,${(.15 * rf).toFixed(3)})`); bg.addColorStop(.88, `rgba(250,250,248,${(.15 * rf).toFixed(3)})`); bg.addColorStop(1, `rgba(250,250,248,${ba})`); c.fillStyle = bg; c.fillRect(zx - zb / 2, o, zb, u - o); } };
      standzylinder(c, zx, ty, zb, zh, innen, rPhase === 0, kt);
      // Löffel: über dem Brenner, dann Bogen hinüber und hinein
      let lx = bx, ly = ty - 120 - 70 * kt; const tief = zTop + zh * .55;
      if (rPhase === 1) { const t = rT, p0 = [bx, ly], p1 = [(bx + zx) / 2, zTop - 140 * kt], p2 = [zx, tief], u = 1 - t; lx = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]; ly = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]; }
      if (rPhase >= 2) { lx = zx; ly = tief; }
      const glut = rPhase === 2 ? Math.min(1, rT * 6) * (1 - Math.max(0, rT - .7) / .3) * (.85 + .15 * Math.sin(T * 40)) : 0;
      /* Stativ mit Klemme hält den Löffel über der Flamme; danach führt die Lehrkraft den Löffel */
      const stx = bx - 110 * kt, ay = ty - 120 - 165 * kt; L.pg.stativ(c, stx, ty, ty - ay + 40 * kt, { s: kt, arm: { y: ay, bis: bx - 8 * kt } });
      c.fillStyle = lin(c, 0, ay - 8 * kt, 0, ay + 8 * kt, ['#4b5563', '#1f2937', '#0f172a']); L.rr(c, bx - 12 * kt, ay - 8 * kt, 24 * kt, 16 * kt, 3 * kt); c.fill(); /* Klemme */
      const oben = loeffel(lx, ly, kt, glut, rPhase === 3);
      if (rPhase === 0) { c.fillStyle = lin(c, 0, ay - 8 * kt, 0, ay + 8 * kt, ['#6b7280', '#374151', '#1f2937']); L.rr(c, bx - 12 * kt, ay - 8 * kt, 24 * kt, 16 * kt, 3 * kt); c.fill(); }
      if (rPhase >= 2) { c.fillStyle = lin(c, zx - zb * .7, 0, zx + zb * .7, 0, ['#5b646f', '#d5dbe1', '#5b646f']); c.beginPath(); c.ellipse(zx, zTop - 2, zb * .7, 5 * kt, 0, 0, 7); c.fill(); } /* Deckscheibe auf dem Zylinder */
      if (glut > 0) M.leuchten(c, lx, ly, 160 * kt * glut, [255, 230, 140], .35 * glut);
      M.schild(c, 'Chlor', zx, ty + 20 * kt, { al: 'center', k: kt }); M.schild(c, 'Natrium im Verbrennungslöffel', rPhase === 0 ? bx : lx, rPhase === 0 ? ty + 20 * kt : Math.max(oben - 40 * kt, 60 * kt), { al: 'center', k: kt });
      const kx = W - rb - 14 * kt; const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Natrium reagiert mit Chlor', text: 'Lehrerversuch im Abzug. Ein Standzylinder ist mit Chlor gefüllt. Ein Stück Natrium wird im Verbrennungslöffel erhitzt und in das Chlor gesenkt.' });
      const beob = [['Natrium schmilzt zu einer silbrig glänzenden Kugel.', rPhase >= 0], ['Im Chlor glüht das Natrium mit grell gelbem Licht auf. Es wird heiß.', rPhase >= 2 && rT > .05 || rPhase === 3], ['Weißer Rauch füllt den Zylinder, an der Wand setzt sich ein weißer Belag ab.', rPhase >= 2 && rT > .3 || rPhase === 3], ['Die gelbgrüne Farbe des Chlors verschwindet fast ganz.', rPhase === 3]];
      const K2 = M.karte(c, kx, K.y + K.h + 12 * kt, rb, null, { k: kt, streifen: false, titel: 'Beobachtungen', textFarbe: 'text', text: beob.map(([t, ok]) => (ok ? '• ' + t : '• …')).join('\n') });
      M.karte(c, kx, K2.y + K2.h + 12 * kt, rb, null, { k: kt, streifen: false, text: 'Der weiße Stoff ist fest, hart und löst sich gut in Wasser. Die Lösung leitet den Strom.' });
      M.status(c, ['Natrium wird in der Brennerflamme erhitzt', 'Der Löffel wird in das Chlor gesenkt …', 'Reaktion läuft …', 'Reaktion beendet'][rPhase], rPhase === 0 ? 'Starte den Versuch im Regler' : 'Lehrerversuch – Chlor ist sehr giftig, Natrium reagiert heftig', { k: kt }); };

    // ================================================================ 2. Elektronenübergang im Schalenmodell
    const SLOTS = [2, 8, 8];
    const schalenR = (R, i) => R * (.36 + .32 * i);
    const ePos = (cx, cy, R, i, j, start = 0) => { const a = start + j * Math.PI * 2 / SLOTS[i]; return [cx + Math.cos(a) * schalenR(R, i), cy + Math.sin(a) * schalenR(R, i)]; };
    // zeichnet Atom/Ion: belegt = Liste der Slots je Schale (true/false), leer = Schale gestrichelt
    const atomBild = (cx, cy, R, p, sym, belegt, kt, o = {}) => { c.save();
      for (let i = 0; i < 3; i++) { const r = schalenR(R, i), da = belegt[i] && belegt[i].some(Boolean); if (!da && !o.leer) continue; c.strokeStyle = da ? M.hd('rgba(37,99,235,.6)', 'rgba(96,165,250,.62)') : M.hd('rgba(71,85,105,.35)', 'rgba(148,163,184,.32)'); c.lineWidth = 2; c.setLineDash(da ? [] : [6, 6]); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.setLineDash([]); }
      for (let i = 0; i < 3; i++) (belegt[i] || []).forEach((b, j) => { if (!b) return; const [x, y] = ePos(cx, cy, R, i, j, i ? Math.PI / 8 * 0 : Math.PI / 2); M.leuchten(c, x, y, 14 * kt, [96, 165, 250], .4); kugel(c, x, y, 7.5 * kt, EL); c.fillStyle = '#fff'; c.font = M.font(10 * kt + 2, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('−', x, y + .5); });
      const rk = R * .22; kugel(c, cx, cy, rk, KERN); c.fillStyle = '#fff'; c.font = M.font(Math.max(13, rk * .5), 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p + '+', cx, o.ohneSym ? cy : cy - rk * .12); if (!o.ohneSym) { c.font = M.font(Math.max(12, rk * .28), 600); c.fillText(sym, cx, cy + rk * .4); } c.textBaseline = 'alphabetic'; c.restore(); };
    const vollBelegt = (n) => SLOTS.map((s, i) => Array.from({ length: s }, (_, j) => j < Math.max(0, Math.min(s, n - SLOTS.slice(0, i).reduce((a, b) => a + b, 0)))));
    const zeichneUebergang = (W, H, kt, dt) => { M.schemaFlaeche(c, W, H, { ton: 'che' });
      if (stufe === 1) { uebT += dt / 2.4; if (uebT >= 1) { uebT = 1; stufe = 2; v.aktualisiere(); } }
      const rb = Math.min(330 * kt, W * .28), aw = W - rb - 40 * kt, R = Math.min(aw * .2, H * .27), y0 = H * .4, nx = 20 * kt + aw * .27, cx2 = 20 * kt + aw * .76;
      const naB = vollBelegt(11), clB = vollBelegt(17); clB[2] = [true, true, true, true, false, true, true, true]; /* Lücke zeigt zum Natrium */
      const nachher = stufe >= 2, wandert = stufe === 1;
      if (wandert || nachher) naB[2] = naB[2].map(() => false);
      if (nachher) clB[2][4] = true;
      /* Ionenpaar: beide rücken zusammen, bis zwischen den äußeren Schalen noch ein Spalt für die Pfeile bleibt */
      const nah = stufe === 3 ? Math.min(1, (T - stufe3T) / 1.5) : 0, ziel = Math.max(0, ((cx2 - nx) - (schalenR(R * .92, 1) + R + 140 * kt)) / 2), dx = nah * ziel;
      atomBild(nx + dx, y0, nachher ? R * .92 : R, 11, 'Na', naB, kt, { leer: stufe === 1 || stufe === 2 }); atomBild(cx2 - dx, y0, R, 17, 'Cl', clB, kt);
      if (nachher) { M.schild(c, 'Na⁺', nx + dx, y0 - schalenR(R * .92, 1) - 26 * kt, { al: 'center', k: kt, farbe: M.BEDEUTUNG.plus }); M.schild(c, 'Cl⁻', cx2 - dx, y0 - R - 26 * kt, { al: 'center', k: kt, farbe: M.BEDEUTUNG.minus }); }
      if (wandert) { const s = ePos(nx, y0, R, 2, 0), e = ePos(cx2, y0, R, 2, 4), t = uebT, u = 1 - t, m = [(s[0] + e[0]) / 2, y0 - R * 1.25], x = u * u * s[0] + 2 * u * t * m[0] + t * t * e[0], y = u * u * s[1] + 2 * u * t * m[1] + t * t * e[1];
        c.save(); c.setLineDash([5, 6]); c.strokeStyle = M.alpha(M.fach(), .6); c.lineWidth = 2; c.beginPath(); c.moveTo(s[0], s[1]); c.quadraticCurveTo(m[0], m[1], e[0], e[1]); c.stroke(); c.restore(); M.leuchten(c, x, y, 20 * kt, [96, 165, 250], .7); kugel(c, x, y, 7.5 * kt, EL); }
      if (stufe === 0) { const s = ePos(nx, y0, R, 2, 0), e = ePos(cx2, y0, R, 2, 4); M.beschriftung(c, 'ein Außenelektron', s[0], s[1], s[0] + 30 * kt, y0 - R * 1.12, { k: kt, al: 'center' }); M.beschriftung(c, 'ein Platz frei', e[0], e[1], e[0] - 30 * kt, y0 + R * 1.12, { k: kt, al: 'center' }); }
      if (stufe === 3) { const xa = nx + dx + schalenR(R * .92, 1) + 6 * kt, xb = cx2 - dx - R - 6 * kt; c.save(); c.strokeStyle = M.fach(); c.fillStyle = M.fach(); c.lineWidth = 3; for (const [x0, x1] of [[xa, xb], [xb, xa]]) { const w = Math.sign(x1 - x0); c.beginPath(); c.moveTo(x0 + (x1 - x0) * .06, y0); c.lineTo(x0 + (x1 - x0) * .36, y0); c.stroke(); c.beginPath(); c.moveTo(x0 + (x1 - x0) * .36 + w * 12, y0); c.lineTo(x0 + (x1 - x0) * .36 - w * 2, y0 - 8); c.lineTo(x0 + (x1 - x0) * .36 - w * 2, y0 + 8); c.closePath(); c.fill(); } c.restore();
        M.schild(c, 'Anziehung', (xa + xb) / 2, y0 - 22 * kt, { al: 'center', k: kt, aktiv: true }); }
      // Teilchenzahlen unter den Atomen
      const box = (x, p, e, sym, sch) => { const q = p - e, K = M.karte(c, x - 150 * kt, y0 + R * 1.25, 300 * kt, null, { k: kt, farbe: q ? (q > 0 ? M.BEDEUTUNG.plus : M.BEDEUTUNG.minus) : 'che', titel: q === 0 ? sym + '-Atom' : sym + ladung(q) + '-Ion', textFarbe: 'text',
        text: `${p} Protonen: +${p}\n${e} Elektronen: −${e}\nLadung: ${q > 0 ? '+' + q : q < 0 ? '−' + -q : '0'}\nSchalen: ${sch}` }); return K; };
      box(nx, 11, nachher ? 10 : 11, 'Na', nachher ? '2 · 8' : '2 · 8 · 1'); box(cx2, 17, nachher ? 18 : 17, 'Cl', nachher ? '2 · 8 · 8' : '2 · 8 · 7');
      // rechte Spalte: Schritt und Vergleich mit Edelgasen
      const kx = W - rb - 14 * kt, tx = [['Natrium-Atom und Chlor-Atom', 'Zähle die Elektronen auf der äußeren Schale.'], ['Ein Elektron wechselt', 'Das Außenelektron des Natrium-Atoms geht auf die äußere Schale des Chlor-Atoms über.'], ['Zwei Ionen', 'Vergleiche Protonen und Elektronen. Vergleiche die Schalen mit Neon und Argon unten.'], ['Ionenpaar', 'Das positive und das negative Ion ziehen sich an.']][stufe];
      const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, aktiv: true, titel: `${stufe + 1}/4 · ${tx[0]}`, text: tx[1] });
      const vy = K.y + K.h + 14 * kt, vh = Math.min(300 * kt, H - vy - 14 * kt), K2 = M.karte(c, kx, vy, rb, vh, { k: kt, streifen: false, titel: 'Zum Vergleich: Edelgase' });
      const r2 = Math.min(rb * .2, (vh - 70 * kt) / 2.4); if (r2 > 26) { atomBild(kx + rb * .27, vy + 56 * kt + r2, r2, 10, 'Ne', vollBelegt(10), kt * .62, { ohneSym: true }); atomBild(kx + rb * .73, vy + 56 * kt + r2, r2, 18, 'Ar', vollBelegt(18), kt * .62, { ohneSym: true });
        M.text(c, 'Neon: 2 · 8', kx + rb * .27, vy + 56 * kt + 2 * r2 + 22 * kt, { stufe: 'schild', al: 'center', k: kt }); M.text(c, 'Argon: 2 · 8 · 8', kx + rb * .73, vy + 56 * kt + 2 * r2 + 22 * kt, { stufe: 'schild', al: 'center', k: kt }); }
      M.status(c, 'Elektronenübergang im Schalenmodell', 'Weiter mit „Nächster Schritt“ im Regler', { k: kt }); };
    let stufe3T = 0;

    // ================================================================ 3. Ionengitter in 3D
    const gitterIonen = () => { const L0 = []; const m = (gn - 1) / 2; for (let i = 0; i < gn; i++) for (let j = 0; j < gn; j++) for (let k = 0; k < gn; k++) L0.push({ i, j, k, na: (i + j + k) % 2 === 0, x: i - m, y: j - m, z: k - m }); return L0; };
    const zentrum = ions => { let best = null, bd = 1e9; for (const q of ions) { if (!q.na) continue; const innen = [q.i, q.j, q.k].every(a => a > 0 && a < gn - 1); if (!innen) continue; const d = q.x * q.x + q.y * q.y + q.z * q.z; if (d < bd) { bd = d; best = q; } } return best; };
    const zeichneGitter = (W, H, kt, dt) => { M.schemaFlaeche(c, W, H, { ton: 'che' }); if (gAuto && !zieh) { gYaw += dt * .35; gGedreht += dt * .35; }
      const rb = Math.min(330 * kt, W * .28), aw = W - rb - 40 * kt, cx = 20 * kt + aw / 2, cy = H * .5, ions = gitterIonen(), zent = gUmgebung ? zentrum(ions) : null;
      const sc = Math.min(aw, H - 90 * kt) * .62 / (gn - 1 + 1.3), cyw = Math.cos(gYaw), syw = Math.sin(gYaw), cp = Math.cos(gPitch), sp = Math.sin(gPitch), D = (gn + 4) * 1.6;
      const proj = (x, y, z) => { const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, f = D / (D + z2); return [cx + x1 * sc * f, cy + y1 * sc * f, z2, f]; };
      const rFak = gModell === 'packung' ? 1 : .32, rNa = 102 / 282 * rFak, rCl = 181 / 282 * rFak; /* Radien relativ zum Abstand Na⁺–Cl⁻ (282 pm) */
      const liste = [];
      const nachbar = q => zent && Math.abs(q.i - zent.i) + Math.abs(q.j - zent.j) + Math.abs(q.k - zent.k) === 1;
      for (const q of ions) { const [x, y, z, f] = proj(q.x, q.y, q.z), hv = !zent || q === zent || nachbar(q); liste.push({ t: 'k', z, x, y, r: (q.na ? rNa : rCl) * sc * f, pal: q.na ? NA : CL, a: hv ? 1 : .16, q }); }
      if (gModell === 'stab') for (const q of ions) for (const [di, dj, dk2] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const p2 = ions.find(o => o.i === q.i + di && o.j === q.j + dj && o.k === q.k + dk2); if (!p2) continue;
        const A = proj(q.x, q.y, q.z), B = proj(p2.x, p2.y, p2.z), hv = !zent || ((q === zent || nachbar(q)) && (p2 === zent || nachbar(p2)) && (q === zent || p2 === zent)); liste.push({ t: 's', z: (A[2] + B[2]) / 2 + .01, A, B, a: hv ? 1 : .12 }); }
      liste.sort((a, b) => b.z - a.z);
      for (const e of liste) { if (e.t === 'k') kugel(c, e.x, e.y, e.r, e.pal, e.a); else { c.save(); c.globalAlpha = e.a; c.lineCap = 'round'; c.strokeStyle = M.hd('#64748b', '#94a3b8'); c.lineWidth = 5 * e.A[3] * kt; c.beginPath(); c.moveTo(e.A[0], e.A[1]); c.lineTo(e.B[0], e.B[1]); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5 * kt; c.stroke(); c.restore(); } }
      if (zent) { const Z = proj(zent.x, zent.y, zent.z); M.beschriftung(c, 'Na⁺ mit seinen nächsten Nachbarn', Z[0], Z[1], Z[0], Math.max(60 * kt, cy - (gn / 2 + .6) * sc), { k: kt, al: 'center', aktiv: true }); }
      const nNa = ions.filter(q => q.na).length, nCl = ions.length - nNa, kx = W - rb - 14 * kt;
      const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Ionengitter von Natriumchlorid', text: (gModell === 'packung' ? 'Kugelpackungsmodell: Größen maßstäblich (Na⁺ 102 pm, Cl⁻ 181 pm).' : 'Kugel-Stab-Modell: Kugeln verkleinert, Stäbe zeigen die nächsten Nachbarn.') + '\nZiehen = drehen.' });
      let y = K.y + K.h + 12 * kt; const K2 = M.karte(c, kx, y, rb, null, { k: kt, streifen: false, titel: 'Im Bild gezählt', textFarbe: 'text', text: `Natrium-Ionen Na⁺: ${nNa}\nChlorid-Ionen Cl⁻: ${nCl}\nAbstand Na⁺ bis Cl⁻: 282 pm` + (zent ? '\nNächste Nachbarn eines Na⁺: 6 Cl⁻' : '') });
      y += K2.h + 12 * kt; const lg = (pal, t, yy, r) => { kugel(c, kx + 30 * kt, yy, r, pal); M.text(c, t, kx + 56 * kt, yy + 5 * kt, { stufe: 'schild', k: kt }); };
      const K3 = M.karte(c, kx, y, rb, 96 * kt, { k: kt, streifen: false }); lg(NA, 'Natrium-Ion Na⁺', y + 30 * kt, 102 / 181 * 14 * kt); lg(CL, 'Chlorid-Ion Cl⁻', y + 66 * kt, 14 * kt);
      M.status(c, 'Ionengitter NaCl · ' + gn + ' × ' + gn + ' × ' + gn + ' Ionen', gAuto ? 'dreht sich – zum Anhalten ziehen oder „Drehen aus“' : 'Ziehen zum Drehen', { k: kt }); };

    // ================================================================ 4. Salzkristall unter der Lupe, Eigenschaften
    const wuerfel = (k, cx, cy, s, yaw, pitch, alpha, o = {}) => { /* durchscheinender Kochsalzwürfel, orthografisch */
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), hs = s / 2, sx = o.sx || 1, sy2 = o.sy || 1, sz = o.sz || 1;
      const P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const X = x * hs * sx, Y = y * hs * sy2, Z = z * hs * sz, x1 = X * cyw + Z * syw, z1 = -X * syw + Z * cyw, y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp; P.push([cx + x1, cy + y1, z2]); }
      const F = [[0, 1, 3, 2, [-1, 0, 0]], [4, 6, 7, 5, [1, 0, 0]], [0, 4, 5, 1, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 5, 7, 3, [0, 0, 1]]];
      const rot = n => { const [x, y, z] = n, x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; return [x1, y1, z2]; };
      k.save(); k.globalAlpha *= alpha;
      const sicht = F.map(f => ({ f, n: rot(f[4]) })).filter(q => q.n[2] < 0);
      for (const { f, n } of sicht) { const hell = L.clamp(.55 - n[0] * .3 - n[1] * .45, .15, 1); k.beginPath(); f.slice(0, 4).forEach((i, q) => q ? k.lineTo(P[i][0], P[i][1]) : k.moveTo(P[i][0], P[i][1])); k.closePath();
        const g = k.createLinearGradient(P[f[0]][0], P[f[0]][1], P[f[2]][0], P[f[2]][1]); g.addColorStop(0, `rgba(250,252,255,${(.35 + .5 * hell).toFixed(3)})`); g.addColorStop(1, `rgba(200,212,224,${(.18 + .4 * hell).toFixed(3)})`); k.fillStyle = g; k.fill();
        if (o.treppe && n[1] < -.5) { k.save(); k.clip(); k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = 1; const mx = f.slice(0, 4).reduce((a, i) => a + P[i][0], 0) / 4, my = f.slice(0, 4).reduce((a, i) => a + P[i][1], 0) / 4;
          for (const t of [.7, .45, .22]) { k.beginPath(); f.slice(0, 4).forEach((i, q) => { const x = mx + (P[i][0] - mx) * t, y = my + (P[i][1] - my) * t; q ? k.lineTo(x, y) : k.moveTo(x, y); }); k.closePath(); k.stroke(); } k.restore(); }
        k.strokeStyle = 'rgba(255,255,255,.9)'; k.lineWidth = 1.2; k.lineJoin = 'round'; k.stroke(); }
      k.restore(); };
    const lupenBild = (k, w, hh) => { const g = k.createRadialGradient(w * .45, hh * .45, 0, w * .5, hh * .5, Math.max(w, hh) * .7); g.addColorStop(0, '#2b2d31'); g.addColorStop(1, '#0b0c0e'); k.fillStyle = g; k.fillRect(0, 0, w, hh); /* schwarzer Samt */
      const z = rnd(31), e = Math.min(w, hh) / 100, liste = []; for (let i = 0; i < 400 && liste.length < 34; i++) { const x = w * (.1 + z() * .8), y = hh * (.14 + z() * .74), s = (4 + z() * 8) * e; if (liste.some(q => Math.hypot(q[0] - x, q[1] - y) < (q[2] + s) * .75)) continue; liste.push([x, y, s, z() * 1.5, -.35 - z() * .5, z() > .72, z() > .8 ? [1, 1, .55] : [1, 1, 1]]); }
      liste.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, yw, pt, tr, f]) => { const sch = k.createRadialGradient(x + s * .2, y + s * .55, 0, x + s * .2, y + s * .55, s * .9); sch.addColorStop(0, 'rgba(0,0,0,.6)'); sch.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = sch; k.fillRect(x - s, y - s, 2 * s, 2 * s);
        wuerfel(k, x, y, s, yw, pt, 1, { treppe: tr, sx: f[0], sy: f[1], sz: f[2] }); }); };
    const lupeCache = new Map();
    const zeichneKristall = (W, H, kt, dt) => { M.schemaFlaeche(c, W, H, { ton: 'che' }); if (hammerT >= 0) { hammerT += dt; if (hammerT > .5 && !hammerGes) { hammerGes = true; v.aktualisiere(); } }
      const lw = Math.min(W * .44, H * .9), lx = 14 * kt, ly = 50 * kt, lh = Math.min(lw, H - ly - 20 * kt);
      M.bildfeld(c, lx, ly, lw, lh, () => { const d = devicePixelRatio || 1, key = Math.round(lw) + 'x' + Math.round(lh) + d; let b = lupeCache.get(key);
        if (!b) { b = document.createElement('canvas'); b.width = Math.round(lw * d); b.height = Math.round(lh * d); const k = b.getContext('2d'); k.scale(d, d); lupenBild(k, lw, lh); lupeCache.clear(); lupeCache.set(key, b); }
        c.drawImage(b, lx, ly, lw, lh); /* Lupenrand: Bild nur im Kreis scharf */ const r = Math.min(lw, lh) * .47, mx = lx + lw / 2, my = ly + lh / 2; c.save(); c.beginPath(); c.rect(lx, ly, lw, lh); c.moveTo(mx + r, my); c.arc(mx, my, r, 0, Math.PI * 2, true); c.fillStyle = 'rgba(10,12,16,.82)'; c.fill('evenodd'); c.restore();
        c.save(); c.lineWidth = 12 * kt; c.strokeStyle = lin(c, mx - r, my - r, mx + r, my + r, ['#d9dde2', '#6b737d', '#2a2f36', '#9aa3ad']); c.beginPath(); c.arc(mx, my, r + 6 * kt, 0, 7); c.stroke(); c.restore(); }, { k: kt, titel: 'Kochsalz unter der Lupe (etwa 10-fach)' });
      // rechte Seite: Hammerschlag-Vergleich und Messwerte
      const rx = lx + lw + 18 * kt, rw = W - rx - 14 * kt, hb = Math.min(230 * kt, H * .34);
      M.bildfeld(c, rx, ly, rw, hb, () => hammerSzene(rx, ly, rw, hb, kt), { k: kt, titel: 'Schlag mit dem Hammer' });
      let y = ly + hb + 12 * kt;
      const K = M.karte(c, rx, y, rw, null, { k: kt, streifen: false, titel: 'Messwerte und Beobachtungen', textFarbe: 'text', text: 'Kristallform: Würfel, glatte Flächen, oft treppenartige Vertiefungen\nKratzprobe: der Fingernagel ritzt kaum, eine Kupfermünze ritzt (Mohshärte ≈ 2,5)\nDichte: 2,17 g/cm³' + (hammerGes ? '\nHammer: Der Kristall zerspringt in kleine Würfel und Quader. Das Bleistück wird nur platt gedrückt.' : '') });
      y += K.h + 12 * kt; const bh = Math.min(150 * kt, H - y - 14 * kt);
      if (bh > 100 * kt) { const K2 = M.karte(c, rx, y, rw, bh, { k: kt, streifen: false, titel: 'Schmelztemperaturen' }); const daten = [['Kerzenwachs', 55], ['Zucker', 186], ['Kochsalz', 801]], bx = rx + 130 * kt, bw = rw - 200 * kt;
        daten.forEach(([n, t], i) => { const yy = K2.iy + 4 * kt + i * 28 * kt; M.text(c, n, rx + 14 * kt, yy + 12 * kt, { stufe: 'text', k: kt }); c.fillStyle = M.alpha(i === 2 ? M.fach() : M.farbe('muted'), i === 2 ? .85 : .5); L.rr(c, bx, yy, Math.max(4, bw * t / 850), 16 * kt, 4); c.fill(); M.text(c, '≈ ' + t + ' °C', bx + bw * t / 850 + 8 * kt, yy + 12 * kt, { stufe: 'text', k: kt }); }); }
      if (schichtModell) schichtBild(lx + 20 * kt, ly + lh - 170 * kt, Math.min(lw - 40 * kt, 360 * kt), 150 * kt, kt);
      M.status(c, 'Salzkristalle untersuchen', 'Kochsalz (Natriumchlorid) – Körner aus dem Salzstreuer', { k: kt }); };
    const hammerSzene = (x, y, w, hh, kt) => { c.save(); c.fillStyle = M.hd('#d9dde2', '#2a3039'); c.fillRect(x, y, w, hh); const boden = y + hh * .78, t = hammerT;
      c.fillStyle = lin(c, 0, boden, 0, y + hh, M.hd(['#9aa3ad', '#6b737d'], ['#3b4450', '#232a33'])); c.fillRect(x, boden, w, y + hh - boden); /* Amboss/Unterlage */
      for (const [mx, salz] of [[x + w * .28, true], [x + w * .72, false]]) { const s = 34 * kt, fall = t < 0 ? 0 : Math.min(1, t / .22), hy = boden - s - 60 * kt + fall * 60 * kt - (t > .3 ? Math.min(1, (t - .3) / .4) * 60 * kt : 0);
        if (salz) { if (t < .22) wuerfel(c, mx, boden - s * .5, s, .5, -.35, 1); else { const z = rnd(5), dtt = Math.min(1, (t - .22) / .5); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * z()), sp = (40 + 60 * z()) * kt, fx = mx + Math.cos(a) * sp * dtt * (z() > .5 ? 1 : -1), fy = boden - 8 * kt - Math.max(0, Math.sin(-a) * sp * dtt - 120 * kt * dtt * dtt) ; wuerfel(c, fx, Math.min(fy, boden - 6 * kt), (8 + z() * 9) * kt, z() * 3, -.4, 1, { sx: 1, sy: .7 + z() * .5, sz: 1 }); } } }
        else { const pl = t < .22 ? 0 : 1; c.fillStyle = lin(c, mx - 30 * kt, 0, mx + 30 * kt, 0, ['#3c434c', '#8a929c', '#4b525b']); const bw2 = (36 + 26 * pl) * kt, bh2 = (24 - 12 * pl) * kt; L.rr(c, mx - bw2 / 2, boden - bh2, bw2, bh2, 4 * kt); c.fill(); c.strokeStyle = 'rgba(20,24,30,.5)'; c.lineWidth = 1; c.stroke(); }
        /* Hammer: Kopf aus Stahl, Holzstiel */
        if (t >= 0 && t < 1) { c.fillStyle = lin(c, 0, hy - 20 * kt, 0, hy, ['#c8cdd2', '#6c737b', '#3a4047']); L.rr(c, mx - 22 * kt, hy - 22 * kt, 44 * kt, 22 * kt, 3 * kt); c.fill();
        c.fillStyle = lin(c, mx + 20 * kt, 0, mx + 90 * kt, 0, ['#b07a43', '#d9a56b', '#8e5a2b']); L.rr(c, mx + 20 * kt, hy - 15 * kt, 70 * kt, 9 * kt, 4 * kt); c.fill(); }
        M.text(c, salz ? 'Kochsalzkristall' : 'Bleistück', mx, y + hh - 8 * kt, { stufe: 'schild', al: 'center', k: kt }); }
      c.restore(); };
    const schichtBild = (x, y, w, hh, kt) => { const K = M.karte(c, x, y, w, hh, { k: kt, ueberBild: true, titel: 'Modell: Schicht verschoben' }); const r = 11 * kt, d = 2.3 * r, x0 = x + 30 * kt, y0 = y + 56 * kt, n = Math.floor((w - 60 * kt) / d);
      for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const vers = row === 0 ? d : 0, na = (i + row) % 2 === 0, xx = x0 + i * d + vers, yy = y0 + row * d; if (xx > x + w - 20 * kt) continue; kugel(c, xx, yy, na ? r * .62 : r, na ? NA : CL); c.fillStyle = '#fff'; c.font = M.font(12 * kt, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(na ? '+' : '−', xx, yy + .5); c.textBaseline = 'alphabetic'; }
      M.text(c, 'Obere Schicht um ein Ion verschoben: gleiche Ladungen übereinander', x + 14 * kt, y + hh - 12 * kt, { stufe: 'achse', k: kt }); };

    // ================================================================ 5. Leitfähigkeit
    let anz = 0; // Zeigerwert (gedämpft)
    const gluehlampe = (x, y, kt, hell) => { /* Fassung E10 auf Grundplatte, Glaskolben mit Wendel */
      c.fillStyle = lin(c, x - 30 * kt, 0, x + 30 * kt, 0, ['#1c2128', '#3d4552', '#1c2128']); L.rr(c, x - 30 * kt, y - 10 * kt, 60 * kt, 10 * kt, 3 * kt); c.fill();
      c.fillStyle = lin(c, x - 12 * kt, 0, x + 12 * kt, 0, ['#2a2f36', '#596270', '#2a2f36']); L.rr(c, x - 12 * kt, y - 28 * kt, 24 * kt, 18 * kt, 2 * kt); c.fill();
      c.fillStyle = lin(c, x - 8 * kt, 0, x + 8 * kt, 0, ['#8a7a3a', '#e8d9a0', '#8a7a3a']); c.fillRect(x - 7 * kt, y - 36 * kt, 14 * kt, 8 * kt); /* Gewinde */
      if (hell > 0) M.leuchten(c, x, y - 52 * kt, 90 * kt * hell, [255, 214, 140], .85 * hell);
      c.fillStyle = hell > 0 ? `rgba(255,245,220,${(.25 + .5 * hell).toFixed(3)})` : 'rgba(220,232,240,.28)'; c.strokeStyle = 'rgba(200,215,228,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 7 * kt, y - 36 * kt); c.bezierCurveTo(x - 7 * kt, y - 44 * kt, x - 15 * kt, y - 46 * kt, x - 15 * kt, y - 56 * kt); c.arc(x, y - 56 * kt, 15 * kt, Math.PI, 0); c.bezierCurveTo(x + 15 * kt, y - 46 * kt, x + 7 * kt, y - 44 * kt, x + 7 * kt, y - 36 * kt); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = hell > 0 ? '#fff7d6' : '#6b5d40'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 4 * kt, y - 38 * kt); c.lineTo(x - 5 * kt, y - 56 * kt); for (let i = 0; i <= 6; i++) c.lineTo(x - 5 * kt + i * 10 / 6 * kt, y - 56 * kt + (i % 2 ? -2 : 2) * kt); c.lineTo(x + 4 * kt, y - 38 * kt); c.stroke();
      return { a: [x - 24 * kt, y - 5 * kt], b: [x + 24 * kt, y - 5 * kt] }; };
    const zeichneLeitung = (W, H, kt, dt) => { const ty = M.labor(c, W, H, .84, { raum: true }), rb = Math.min(360 * kt, W * .32), aw = W - rb - 30 * kt, P = PROBEN[probe], I = P[1];
      anz += (I - anz) * Math.min(1, dt * 5); const hell = L.clamp(anz / 450, 0, 1);
      const PG = L.pg; const nx = 20 * kt, nw = Math.min(170 * kt, aw * .2), nh = nw * .78;
      const N = PG.netzgeraet(c, nx, ty - nh, nw, nh, { U: '6.0', an: true, titel: 'Netzgerät' });
      const lpx = nx + nw + aw * .11; const Lp = gluehlampe(lpx, ty, kt, hell);
      const mw = Math.min(160 * kt, aw * .19), mh = mw * 1.05, mx = lpx + aw * .09; const Mg = PG.messgeraet(c, mx, ty - mh, mw, mh, anz / 600, { zahlen: ['', '0,2', '0,4', ''], einheit: 'A', name: 'Strommesser' });
      // Stativ mit Elektrodenhalter und Gefäß
      const sx = 20 * kt + aw * .9, ex = sx - aw * .17, eh = 190 * kt; let unten = ty - 30 * kt, gefaess = null;
      const schmelze = probe === 'schmelze', gy = schmelze ? ty - 175 * kt : ty;
      PG.stativ(c, sx, ty, eh + (schmelze ? 300 : 220) * kt, { s: kt, versatz: 0 });
      if (schmelze) { /* Stativring mit Tondreieck, Porzellantiegel, Brenner darunter */ c.strokeStyle = lin(c, ex - 40 * kt, 0, ex + 40 * kt, 0, ['#3a424d', '#a9b2bd', '#3a424d']); c.lineWidth = 4 * kt; c.beginPath(); c.ellipse(ex, gy + 4 * kt, 34 * kt, 8 * kt, 0, 0, 7); c.stroke(); c.lineWidth = 3 * kt; c.beginPath(); c.moveTo(ex + 34 * kt, gy + 4 * kt); c.lineTo(sx, gy + 4 * kt); c.stroke(); L.pg.muffe(c, sx, gy + 4 * kt, kt * .8);
        M.brenner(c, ex, ty, 130, gy - (ty - 130) > 0 ? 0 : (ty - 130) - gy - 8, T, { schlauch: 1, art: 'rauschend' }); }
      // Gefäß
      if (probe === 'fest') { const b = 110 * kt; c.fillStyle = lin(c, ex - b / 2, 0, ex + b / 2, 0, ['#cfcac0', '#fbfaf6', '#bdb7ab']); c.beginPath(); c.moveTo(ex - b / 2, gy - 34 * kt); c.quadraticCurveTo(ex - b * .45, gy, ex, gy); c.quadraticCurveTo(ex + b * .45, gy, ex + b / 2, gy - 34 * kt); c.closePath(); c.fill(); /* Porzellanschale */
        const z = rnd(3); for (let i = 0; i < 70; i++) { const x = ex + (z() - .5) * b * .8, y = gy - 34 * kt + 6 * kt - z() * 12 * kt * (1 - Math.abs(x - ex) / (b * .45)); wuerfel(c, x, y, (3 + z() * 3) * kt, z() * 3, -.4, 1); }
        c.strokeStyle = 'rgba(120,112,100,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(ex, gy - 34 * kt, b / 2, 6 * kt, 0, 0, 7); c.stroke(); unten = gy - 26 * kt; }
      else if (schmelze) { const b = 50 * kt, hh = 44 * kt; c.fillStyle = lin(c, ex - b / 2, 0, ex + b / 2, 0, ['#b9b3a7', '#f4f2ec', '#a8a296']); c.beginPath(); c.moveTo(ex - b / 2, gy - hh); c.lineTo(ex - b * .36, gy); c.lineTo(ex + b * .36, gy); c.lineTo(ex + b / 2, gy - hh); c.closePath(); c.fill();
        const gl = c.createLinearGradient(0, gy - hh * .7, 0, gy); gl.addColorStop(0, '#ffd27a'); gl.addColorStop(.5, '#ff9a3c'); gl.addColorStop(1, '#e0561c'); c.fillStyle = gl; c.beginPath(); c.ellipse(ex, gy - hh * .72, b * .46, 4 * kt, 0, 0, 7); c.fill(); M.leuchten(c, ex, gy - hh * .7, 50 * kt, [255, 170, 80], .45);
        c.fillStyle = 'rgba(255,170,80,.25)'; c.beginPath(); c.moveTo(ex - b / 2, gy - hh); c.lineTo(ex - b * .36, gy); c.lineTo(ex + b * .36, gy); c.lineTo(ex + b / 2, gy - hh); c.closePath(); c.fill(); unten = gy - 16 * kt; }
      else { const b = 120 * kt, hh = 140 * kt, fy = gy - hh * .62; gefaess = M.becherglas(c, ex, gy, b, hh, fy, M.hd('rgba(186,226,250,.5)', 'rgba(120,180,230,.24)'), { welle: .3, zeit: T, innen: () => {
          if (probe === 'loesung') { const z = rnd(9); for (let i = 0; i < 18; i++) for (const sd of [-1, 1]) { const by = gy - 30 * kt - ((T * 40 + i * 23 + (sd > 0 ? 11 : 0)) % (hh * .45)), bxx = ex + sd * 14 * kt + (z() - .5) * 5 * kt; M.blase(c, bxx, by, 1.4 + z() * (sd > 0 ? 1.4 : .9)); } } } }); unten = gy - 28 * kt; }
      if (schmelze) { const z = rnd(11); for (let i = 0; i < 6; i++) { const by = unten - ((T * 30 + i * 9) % 22) * kt; M.blase(c, ex + 14 * kt + (z() - .5) * 4 * kt, by, 1.5); } }
      // Elektrodenhalter (Kunststoffleiste) und zwei Graphitstäbe
      const hy = unten - eh; c.fillStyle = lin(c, 0, hy - 10 * kt, 0, hy + 10 * kt, ['#3a3f46', '#1b1f24']); L.rr(c, ex - 40 * kt, hy - 10 * kt, sx - ex + 40 * kt, 20 * kt, 4 * kt); c.fill(); L.pg.muffe(c, sx, hy, kt * .8);
      for (const sd of [-1, 1]) { const x = ex + sd * 14 * kt; c.fillStyle = lin(c, x - 4 * kt, 0, x + 4 * kt, 0, ['#111316', '#5a5f66', '#1c1f23']); c.fillRect(x - 4 * kt, hy - 16 * kt, 8 * kt, unten - hy + 16 * kt); }
      M.text(c, '+', ex + 14 * kt, hy - 22 * kt, { stufe: 'status', al: 'center', k: kt, farbe: M.BEDEUTUNG.plus }); M.text(c, '−', ex - 14 * kt, hy - 22 * kt, { stufe: 'status', al: 'center', k: kt, farbe: M.BEDEUTUNG.minus });
      // Leitungen: + → Lampe → Strommesser → Plus-Elektrode; Minus-Elektrode → −
      const PGk = (a, b, f, o) => PG.kabel(c, a[0], a[1], b[0], b[1], f, Object.assign({ s: kt, boden: ty - 2 }, o));
      PGk(N.plus, Lp.a, '#dc2626', { w1: Math.PI / 2, w2: Math.PI / 2 }); PGk(Lp.b, Mg.a, '#dc2626', { w1: Math.PI / 2, w2: Math.PI / 2 });
      PG.kabel(c, Mg.b[0], Mg.b[1], ex + 14 * kt, hy - 16 * kt, '#dc2626', { s: kt, w1: Math.PI / 2, w2: -Math.PI / 2, stecker: false, hang: -40 * kt });
      PG.kabel(c, N.minus[0], N.minus[1], ex - 14 * kt, hy - 16 * kt, '#2563eb', { s: kt, w1: Math.PI / 2, w2: -Math.PI / 2, stecker: false, hang: -70 * kt });
      // Teilchenansicht (Modell)
      if (teilchen) teilchenBild(20 * kt, 46 * kt, Math.min(300 * kt, aw * .4), 170 * kt, kt);
      // Messwerte-Karte
      const kx = W - rb - 14 * kt; const K = M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Leitet die Probe den Strom?', text: 'Netzgerät 6 V, Glühlampe und Strommesser in Reihe, zwei Graphit-Elektroden.' });
      const zeilen = Object.keys(PROBEN).map(p => { const q = PROBEN[p]; return getestet.has(p) ? `• ${q[0]}: ${q[1] ? '≈ ' + (q[1] / 1000).toFixed(2).replace('.', ',') + ' A' : '0 A'}
→ ${q[2]}` : `• ${q[0]}: …`; });
      M.karte(c, kx, K.y + K.h + 12 * kt, rb, null, { k: kt, streifen: false, titel: 'Messwerte', textFarbe: 'text', text: zeilen.join('\n') });
      M.status(c, P[0] + ' · I ≈ ' + (anz / 1000).toFixed(2).replace('.', ',') + ' A', I ? 'Die Lampe leuchtet' : 'Die Lampe bleibt dunkel', { k: kt }); };
    const teilchenBild = (x, y, w, hh, kt) => { M.bildfeld(c, x, y, w, hh, () => { c.fillStyle = M.hd('#eef2f6', '#151b24'); c.fillRect(x, y, w, hh);
        const r = 8 * kt, z = rnd(4), pl = x + 18 * kt, pr = x + w - 18 * kt; c.fillStyle = M.alpha(M.BEDEUTUNG.minus, .7); c.fillRect(pl - 6 * kt, y + 30 * kt, 6 * kt, hh - 40 * kt); c.fillStyle = M.alpha(M.BEDEUTUNG.plus, .7); c.fillRect(pr, y + 30 * kt, 6 * kt, hh - 40 * kt);
        if (probe === 'fest') { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const na = (i + j) % 2 === 0, xx = pl + 22 * kt + i * (w - 80 * kt) / 8 + Math.sin(T * 9 + i * 3 + j) * 1.2, yy = y + 46 * kt + j * 30 * kt + Math.cos(T * 8 + i + j * 2) * 1.2; kugel(c, xx, yy, na ? r * .6 : r, na ? NA : CL); } }
        else if (probe === 'wasser') { for (let i = 0; i < 16; i++) { const xx = pl + 20 * kt + z() * (w - 76 * kt), yy = y + 40 * kt + z() * (hh - 60 * kt); kugel(c, xx, yy, r * .8, ['#fee2e2', '#ef4444', '#7f1d1d']); kugel(c, xx - r * .7, yy - r * .55, r * .4, ['#ffffff', '#e5e7eb', '#9ca3af']); kugel(c, xx + r * .7, yy - r * .55, r * .4, ['#ffffff', '#e5e7eb', '#9ca3af']); } }
        else { for (let i = 0; i < 18; i++) { const na = i % 2 === 0, w0 = z() * (w - 76 * kt), dir = na ? -1 : 1, xx = pl + 20 * kt + ((w0 + dir * T * 18 * kt) % (w - 76 * kt) + (w - 76 * kt)) % (w - 76 * kt), yy = y + 40 * kt + z() * (hh - 60 * kt);
            if (probe === 'loesung') { c.strokeStyle = 'rgba(96,165,250,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(xx, yy, r * 1.6, 0, 7); c.stroke(); } kugel(c, xx, yy, na ? r * .6 : r, na ? NA : CL); } } }, { k: kt, titel: 'Teilchenmodell' }); };

    // ================================================================ 6. Formeln ableiten
    const zeichneFormeln = (W, H, kt) => { M.schemaFlaeche(c, W, H, { ton: 'che' }); knoepfe = []; const rb = Math.min(320 * kt, W * .27), aw = W - rb - 40 * kt, x0 = 16 * kt;
      const mE = METALLE.find(q => q[0] === fM), nE = NICHTM.find(q => q[0] === fN), qMok = qM === mE[2], qNok = qN === -(8 - nE[3]);
      const kachel = (x, y, w, hh, sym, unter, akt, fn) => { const b = M.knopf(c, x, y, w, hh, '', { k: kt, aktiv: akt }); c.font = M.font(24 * kt, 800); c.fillStyle = akt ? '#fff' : M.farbe('text'); c.textAlign = 'center'; c.fillText(sym, x + w / 2, y + hh * .52); c.font = M.font(12 * kt, 600); c.fillStyle = akt ? 'rgba(255,255,255,.85)' : M.farbe('muted'); c.fillText(unter, x + w / 2, y + hh - 9 * kt); knoepfe.push({ b, fn }); };
      let y = 76 * kt; const tw = Math.min(84 * kt, (aw - 6 * 8 * kt) / 7);
      M.text(c, '1 · Metall wählen', x0, y, { stufe: 'titel', k: kt }); y += 12 * kt;
      METALLE.forEach(([s, n, q, p], i) => kachel(x0 + i * (tw + 8 * kt), y, tw, 66 * kt, s, rom[q] + '. HG', s === fM, () => { fM = s; qM = 0; anzM = 1; anzN = 1; }));
      y += 66 * kt + 30 * kt; M.text(c, '2 · Nichtmetall wählen', x0, y, { stufe: 'titel', k: kt }); y += 12 * kt;
      NICHTM.forEach(([s, n, end, hg], i) => kachel(x0 + i * (tw + 8 * kt), y, tw, 66 * kt, s, rom[hg] + '. HG', s === fN, () => { fN = s; qN = 0; anzM = 1; anzN = 1; }));
      y += 66 * kt + 30 * kt; M.text(c, '3 · Ladung der Ionen bestimmen', x0, y, { stufe: 'titel', k: kt }); y += 12 * kt;
      const lk = (x, yy, t, akt, fn) => { knoepfe.push({ b: M.knopf(c, x, yy, 56 * kt, 46 * kt, t, { k: kt, aktiv: akt }), fn }); };
      M.text(c, mE[1] + '-Ion:', x0, y + 30 * kt, { stufe: 'status', k: kt }); [1, 2, 3].forEach((q, i) => lk(x0 + 130 * kt + i * 62 * kt, y, '+' + q, qM === q, () => { qM = q; }));
      if (qM) M.text(c, qMok ? '✓' : '✗', x0 + 130 * kt + 3 * 62 * kt + 4 * kt, y + 30 * kt, { stufe: 'status', k: kt, farbe: qMok ? 'gut' : 'warn' });
      const x2 = x0 + Math.max(aw * .5, 440 * kt); M.text(c, nE[2].charAt(0).toUpperCase() + nE[2].slice(1) + '-Ion:', x2, y + 30 * kt, { stufe: 'status', k: kt }); [1, 2, 3].forEach((q, i) => lk(x2 + 150 * kt + i * 62 * kt, y, '−' + q, qN === -q, () => { qN = -q; }));
      if (qN) M.text(c, qNok ? '✓' : '✗', x2 + 150 * kt + 3 * 62 * kt + 4 * kt, y + 30 * kt, { stufe: 'status', k: kt, farbe: qNok ? 'gut' : 'warn' });
      y += 46 * kt + 34 * kt;
      if (!(qMok && qNok)) { M.karte(c, x0, y, aw, null, { k: kt, streifen: false, text: qM && !qMok || qN && !qNok ? 'Tipp: Metall-Atome geben ihre Außenelektronen ab, Nichtmetall-Atome nehmen so viele auf, bis die äußere Schale 8 Elektronen hat. Die Hauptgruppe nennt die Zahl der Außenelektronen.' : 'Wähle die Ladungen. Die Hauptgruppe (HG) steht auf den Kacheln.' }); }
      else { M.text(c, '4 · Ionen zusammenstellen, bis die Ladungen ausgeglichen sind', x0, y, { stufe: 'titel', k: kt }); y += 14 * kt;
        const zaehler = (x, yy, t, wert, set) => { M.text(c, t, x, yy + 30 * kt, { stufe: 'status', k: kt }); knoepfe.push({ b: M.knopf(c, x + 120 * kt, yy, 46 * kt, 46 * kt, '−', { k: kt }), fn: () => set(Math.max(1, wert - 1)) }); M.text(c, String(wert), x + 190 * kt, yy + 32 * kt, { stufe: 'zahl', al: 'center', k: kt }); knoepfe.push({ b: M.knopf(c, x + 214 * kt, yy, 46 * kt, 46 * kt, '+', { k: kt }), fn: () => set(Math.min(3, wert + 1)) }); };
        zaehler(x0, y, fM + ladung(qM) + '-Ionen', anzM, w => { anzM = w; }); zaehler(x2, y, fN + ladung(qN) + '-Ionen', anzN, w => { anzN = w; });
        y += 60 * kt; const r = 27 * kt; let xx = x0 + r; for (let i = 0; i < anzM; i++) { kugel(c, xx, y + r, r * .8, NA); c.fillStyle = '#fff'; c.font = M.font(13 * kt, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fM + ladung(qM), xx, y + r); xx += r * 1.9; }
        xx += r; for (let i = 0; i < anzN; i++) { kugel(c, xx, y + r, r, CL); c.fillStyle = '#fff'; c.font = M.font(13 * kt, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fN + ladung(qN), xx, y + r); xx += r * 2.2; } c.textBaseline = 'alphabetic';
        const summe = qM * anzM + qN * anzN, aus = summe === 0, kurz = aus && ggt(anzM, anzN) === 1;
        M.text(c, `Ladungen: ${anzM} · (+${qM}) + ${anzN} · (−${-qN}) = ${summe > 0 ? '+' : summe < 0 ? '−' : ''}${Math.abs(summe)}`, xx + 20 * kt, y + r + 6 * kt, { stufe: 'status', k: kt, farbe: aus ? 'gut' : null });
        y += 2 * r + 24 * kt;
        if (kurz) { const name = mE[1] + nE[2], f = formel(fM, anzM, fN, anzN); geloest.add(fM + fN); M.karte(c, x0, y, aw, null, { k: kt, farbe: 'gut', aktiv: true, titel: 'Formel: ' + f + '  ·  ' + name, text: `Verhältnis ${fM}${ladung(qM)} : ${fN}${ladung(qN)} = ${anzM} : ${anzN}. Die Formel nennt das kleinste ganzzahlige Verhältnis der Ionen.` }); }
        else if (aus) M.karte(c, x0, y, aw, null, { k: kt, farbe: 'warn', text: 'Ausgeglichen – aber nicht das kleinste Verhältnis. Kürze!' });
        else M.karte(c, x0, y, aw, null, { k: kt, streifen: false, text: summe > 0 ? 'Es ist noch zu viel positive Ladung da.' : 'Es ist noch zu viel negative Ladung da.' }); }
      // Aufgaben
      const kx = W - rb - 14 * kt; M.karte(c, kx, 14 * kt, rb, null, { k: kt, farbe: 'che', titel: 'Aufgaben: Bilde die Salze', textFarbe: 'text', text: AUFGABEN.map(([m, n], i) => (geloest.has(m + n) ? '✓ ' : '○ ') + METALLE.find(q => q[0] === m)[1] + NICHTM.find(q => q[0] === n)[2] + (i === AUFGABEN.length - 1 ? ' (Profi)' : '')).join('\n') + `\n\nGelöst: ${AUFGABEN.filter(([m, n]) => geloest.has(m + n)).length} von ${AUFGABEN.length}` });
      M.status(c, 'Formeln von Salzen ableiten', 'Beispiel: Natriumchlorid NaCl – ein Na⁺ und ein Cl⁻', { k: kt }); };

    // ================================================================ Schleife und Bedienung
    v.loop(dt => { T += dt; const W = C.w, H = C.h, kt = Math.max(1, M.skala(W, H)); c.clearRect(0, 0, W, H);
      if (ansicht === 'reaktion') zeichneReaktion(W, H, kt, dt); else if (ansicht === 'uebergang') zeichneUebergang(W, H, kt, dt); else if (ansicht === 'gitter') zeichneGitter(W, H, kt, dt);
      else if (ansicht === 'kristall') zeichneKristall(W, H, kt, dt); else if (ansicht === 'leitung') zeichneLeitung(W, H, kt, dt); else zeichneFormeln(W, H, kt); });
    v.zeiger(C.cv, { down: p => { if (ansicht === 'gitter') { zieh = { x: p.x, y: p.y, yaw: gYaw, pitch: gPitch }; return; }
        if (ansicht === 'formeln') { const b = knoepfe.find(q => p.x >= q.b.x && p.x <= q.b.x + q.b.w && p.y >= q.b.y && p.y <= q.b.y + q.b.h); if (b) { b.fn(); v.aktualisiere(); } } },
      move: p => { if (zieh) { gYaw = zieh.yaw + (p.x - zieh.x) * .01; gPitch = L.clamp(zieh.pitch + (p.y - zieh.y) * .01, -1.4, 1.4); gGedreht += Math.abs(p.x - zieh.x) * .0002; } },
      up: () => { if (zieh) { gGedreht += 1; v.aktualisiere(); } zieh = null; } });

    const box = h('div');
    const zeigeRegler = () => { box.innerHTML = '';
      if (ansicht === 'reaktion') box.append(h('div', { class: 'reihe' }, v.knopf('▶ Natrium in das Chlor senken', () => { if (rPhase === 0) { rPhase = 1; rT = 0; } }, 'prim'), v.knopf('↺ Von vorn', () => { rPhase = 0; rT = 0; })),
        v.text('Nur als Lehrerversuch im Abzug: Chlor ist sehr giftig, Natrium reagiert heftig. Schutzbrille, kleine Natriumstücke.'));
      if (ansicht === 'uebergang') box.append(h('div', { class: 'reihe' }, v.knopf('Nächster Schritt ▶', () => { if (stufe === 0) { stufe = 1; uebT = 0; } else if (stufe === 2) { stufe = 3; stufe3T = T; } }, 'prim'), v.knopf('↺ Von vorn', () => { stufe = 0; uebT = 0; })),
        v.text('Blau: Elektronen auf den Schalen (K, L, M). Rot: Atomkern mit der Zahl der Protonen.'), h('div', { class: 'reihe' }, v.knopf('⚛️ Atome selbst bauen: Versuch „Atombau“', () => { location.hash = 'atombau'; })));
      if (ansicht === 'gitter') box.append(v.titel('Modell'), v.wahl([['packung', '⚪ Kugelpackung'], ['stab', '🔗 Kugel-Stab']], gModell, w => { gModell = w; }),
        v.slider({ label: 'Ionen je Kante', min: 2, max: 6, step: 1, wert: gn, format: w => w + ' × ' + w + ' × ' + w, onInput: w => { gn = w; } }),
        h('div', { class: 'reihe' }, v.knopf('🔄 Drehen ein/aus', () => { gAuto = !gAuto; }), v.knopf('🎯 Nachbarn eines Na⁺', () => { gUmgebung = !gUmgebung; if (gn < 3) { gn = 3; zeigeRegler(); } })),
        v.text('Auf der Bühne ziehen, um das Gitter zu drehen. Zähle die Nachbarn eines Ions.'));
      if (ansicht === 'kristall') box.append(h('div', { class: 'reihe' }, v.knopf('🔨 Hammerschlag', () => { hammerT = 0; }, 'prim'), v.knopf('↺', () => { hammerT = -1; })), h('div', { class: 'reihe' }, v.knopf('🧩 Modell zum Hammerschlag ein/aus', () => { schichtModell = !schichtModell; })),
        v.text('Schutzbrille beim Hammerschlag – Splitter fliegen weg. Vergleiche Kochsalz mit einem Metall (Blei).'));
      if (ansicht === 'leitung') box.append(v.titel('Probe'), v.wahl(Object.keys(PROBEN).map(p => [p, { fest: '🧂 Salz fest', wasser: '💧 dest. Wasser', loesung: '🥛 Salzlösung', schmelze: '🔥 Salzschmelze' }[p]]), probe, w => { probe = w; getestet.add(w); }),
        h('div', { class: 'reihe' }, v.knopf('🔬 Teilchenmodell ein/aus', () => { teilchen = !teilchen; })), v.text('Die Kochsalzschmelze braucht über 801 °C: nur Lehrerversuch mit Porzellantiegel und kräftiger Flamme.'));
      if (ansicht === 'formeln') box.append(v.text('Tippe auf der Bühne: Metall, Nichtmetall, dann die Ladungen und die Anzahl der Ionen. Die Summe der Ladungen muss 0 sein.'), v.knopf('↺ Auswahl zurücksetzen', () => { qM = 0; qN = 0; anzM = 1; anzN = 1; })); };
    const ansWahl = v.wahl([['reaktion', '🔥 Versuch'], ['uebergang', '⚛️ Elektronenübergang'], ['gitter', '🧊 Ionengitter 3D'], ['kristall', '🔍 Salzkristall'], ['leitung', '💡 Leitfähigkeit'], ['formeln', '🧮 Formeln']], ansicht, w => { ansicht = w; if (w === 'leitung') getestet.add(probe); zeigeRegler(); });
    v.regler.append(v.titel('Ansicht'), ansWahl, box); zeigeRegler();

    v.schritte([
      { text: '<b>Versuch:</b> Senke das Natrium in das Chlor. Notiere deine Beobachtungen.', pruef: () => rGes.fertig },
      { text: '<b>Elektronenübergang:</b> Gehe alle Schritte durch. Wie viele Protonen und Elektronen haben Na⁺ und Cl⁻? Vergleiche ihre Schalen mit Neon und Argon.', pruef: () => stufe === 3 },
      { text: '<b>Ionengitter:</b> Drehe das Gitter und zeige die Nachbarn eines Na⁺. Wie viele Cl⁻ umgeben ein Na⁺? In welchem Zahlenverhältnis stehen Na⁺ und Cl⁻?', pruef: () => gUmgebung && gGedreht > .5 },
      { text: '<b>Salzkristall:</b> Beschreibe die Form der Kristalle. Führe den Hammerschlag aus und vergleiche mit Blei.', pruef: () => hammerGes },
      { text: '<b>Leitfähigkeit:</b> Teste alle vier Proben. Wann leitet Kochsalz den Strom?', pruef: () => Object.keys(PROBEN).every(p => getestet.has(p)), tipp: 'Strom ist bewegte Ladung. Welche Teilchen tragen hier Ladung – und wann können sie sich bewegen?' },
      { text: '<b>Formeln:</b> Bilde mindestens vier Salze aus der Aufgabenliste.', pruef: () => AUFGABEN.filter(([m, n]) => geloest.has(m + n)).length >= 4 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => [
      v.tabelle(['Teilchen', 'Protonen', 'Elektronen', 'Ladung', 'Schalen'], [['Natrium-Atom Na', '11', '11', '0', '2 · 8 · 1'], ['Natrium-Ion Na⁺', '11', '10', '+1', '2 · 8 (wie Neon)'], ['Chlor-Atom Cl', '17', '17', '0', '2 · 8 · 7'], ['Chlorid-Ion Cl⁻', '17', '18', '−1', '2 · 8 · 8 (wie Argon)']]),
      v.merke('Ionenbindung:', 'Metall-Atome geben ihre Außenelektronen ab und werden zu positiven Ionen (Kationen). Nichtmetall-Atome nehmen Elektronen auf und werden zu negativen Ionen (Anionen). Beide erreichen so die Edelgaskonfiguration. 2 Na + Cl₂ → 2 NaCl.'),
      v.merke('Ionengitter:', 'Entgegengesetzt geladene Ionen ziehen sich in alle Richtungen an. Sie bilden ein regelmäßiges Gitter: Im Natriumchlorid ist jedes Na⁺ von 6 Cl⁻ umgeben und umgekehrt. Verhältnis 1 : 1, Formel NaCl.'),
      v.merke('Eigenschaften von Salzen:', 'Salze bilden Kristalle, sind hart und spröde und haben hohe Schmelztemperaturen (NaCl 801 °C), weil die Anziehung im ganzen Gitter stark ist. Beim Schlag verschieben sich Ionenschichten: Gleiche Ladungen stehen sich gegenüber und stoßen sich ab – der Kristall zerspringt.'),
      v.merke('Leitfähigkeit:', 'Festes Salz leitet nicht, weil die Ionen im Gitter festsitzen. In der Lösung und in der Schmelze sind die Ionen frei beweglich und tragen den Strom. Destilliertes Wasser leitet praktisch nicht.'),
      v.tabelle(['Salz', 'Ionen', 'Ladungsausgleich', 'Formel'], [['Natriumchlorid', 'Na⁺, Cl⁻', '(+1) + (−1) = 0', 'NaCl'], ['Magnesiumchlorid', 'Mg²⁺, Cl⁻', '(+2) + 2 · (−1) = 0', 'MgCl₂'], ['Aluminiumoxid', 'Al³⁺, O²⁻', '2 · (+3) + 3 · (−2) = 0', 'Al₂O₃']]),
      v.text('Mehr zum Schalenmodell im Versuch „Atombau: Schalenmodell“, zu Alkalimetallen und Halogenen im „Periodensystem der Elemente“, zum Lösen von Salz in „Konzentration und Sättigung“ und zur Elektronenpaarbindung in „Moleküle bauen“.')]);
    v.intern = { zustand: () => ({ ansicht, rPhase, stufe, gn, gModell, gUmgebung, probe, getestet: [...getestet], geloest: [...geloest], hammerGes }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansWahl.setze(o.ansicht); if (o.ansicht === 'leitung') getestet.add(probe); } if (o.rPhase != null) { rPhase = o.rPhase; rT = o.rT || 0; if (rPhase === 3) rGes.fertig = true; } if (o.stufe != null) { stufe = o.stufe; uebT = o.uebT || 0; stufe3T = T - 5; }
        if (o.gn) gn = o.gn; if (o.gModell) gModell = o.gModell; if (o.gUmgebung != null) gUmgebung = o.gUmgebung; if (o.gAuto != null) gAuto = o.gAuto; if (o.yaw != null) gYaw = o.yaw; if (o.pitch != null) gPitch = o.pitch;
        if (o.hammerT != null) { hammerT = o.hammerT; if (hammerT > .5) hammerGes = true; } if (o.schicht != null) schichtModell = o.schicht; if (o.probe) { probe = o.probe; getestet.add(o.probe); anz = PROBEN[o.probe][1]; } if (o.teilchen != null) teilchen = o.teilchen;
        if (o.fM) fM = o.fM; if (o.fN) fN = o.fN; if (o.qM != null) qM = o.qM; if (o.qN != null) qN = o.qN; if (o.anzM) anzM = o.anzM; if (o.anzN) anzN = o.anzN; zeigeRegler(); } };
  }
});

// Standzylinder mit Fuß; innen(o, u) zeichnet den Inhalt; platte = aufgelegte Glasplatte
function standzylinder(c, cx, boden, b, hh, innen, platte, kt) { const top = boden - hh, ry = b * .12;
  M.schatten(c, cx, boden + 2, b * 1.4, 5, .3);
  c.fillStyle = L.dunkel() ? 'rgba(176,208,230,.2)' : 'rgba(210,225,235,.5)'; c.beginPath(); c.ellipse(cx, boden - 3, b * .85, ry * 1.3, 0, 0, 7); c.fill(); c.strokeStyle = M.kante(); c.lineWidth = 1; c.stroke();
  const form = k => { k.beginPath(); k.moveTo(cx - b / 2, top); k.lineTo(cx - b / 2, boden - 6); k.lineTo(cx + b / 2, boden - 6); k.lineTo(cx + b / 2, top); };
  M.glas(c, form, { x: cx - b / 2, y: top, w: b, h: hh - 6 }, () => innen(top, boden - 6));
  c.strokeStyle = M.kante(); c.lineWidth = 1.4; c.beginPath(); c.ellipse(cx, top, b / 2 + 1, ry, 0, 0, 7); c.stroke();
  if (platte) { c.fillStyle = L.dunkel() ? 'rgba(190,220,240,.22)' : 'rgba(215,235,245,.6)'; c.beginPath(); c.ellipse(cx, top - 2, b * .72, ry * 1.25, 0, 0, 7); c.fill(); c.strokeStyle = M.kante(); c.lineWidth = 1.1; c.stroke(); } }
})();
