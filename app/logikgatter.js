// Digitales Labor – Logikgatter: UND, ODER, NICHT (Technik, Steuerungstechnik, Jg. 8–10). Eigene Zeichnung (Canvas 2D), keine fremden Bilder.
// Ansichten: UND (zwei Taster in Reihe) · ODER (zwei Taster parallel) · NICHT (Öffner) · XOR (Wechselschaltung) · Baukasten mit Gatter-Bausteinen ·
// Alltag (Zweihandsteuerung einer Presse, Alarmanlage, Treppenhaus) · Profi: Halbaddierer · Quiz.
//
// Fachliche Grundlagen (Schulbuchniveau Technik Jg. 8–10):
//  - Logiksymbole für binäre Elemente nach DIN EN 60617-12 (IEC 60617, rechteckige Form): Kasten mit Kennzeichen „&“ (UND), „≥1“ (ODER),
//    „=1“ (Exklusiv-ODER, XOR) und „1“ mit Negationskreis am Ausgang (NICHT). Eingänge links, Ausgang rechts.
//  - Schaltzeichen im Stromlaufplan nach DIN EN 60617-7/-8: Schließer, Öffner, Wechsler, Betätigung durch Drücken (Taster, nicht rastend),
//    Leuchte (Kreis mit Kreuz), Batterie (langer dünner Strich = Pluspol, kurzer dicker Strich = Minuspol).
//  - Zweihandschaltung an Pressen: DIN EN ISO 13851 – beide Stellteile innerhalb von etwa 0,5 s betätigen, Loslassen eines Stellteils stoppt
//    die gefährliche Bewegung; Stellteile so weit auseinander (innen mindestens etwa 260 mm), dass eine Hand nicht beide erreicht. (Richtwerte, gerundet)
//  - Wechselschaltung im Treppenhaus: siehe Versuch „Elektroinstallation im Haus“ (hauselektrik). Mit der Festlegung „Hebel oben = 1“ und der hier
//    gezeigten gekreuzten Verdrahtung leuchtet die Lampe genau dann, wenn die Schalter verschieden stehen (XOR).
//  - Flachbatterie 4,5 V (3R12) und Glühlämpchen in E10-Fassung wie im Stromkreis-Baukasten (L.malQuelle aus physik.js).
//  - Logikbausteine (TTL/CMOS) brauchen eine eigene Versorgungsspannung (meist 5 V); sie ist im Baukasten nicht gezeichnet. Offene Eingänge zählen hier als 0.
'use strict';
(function () {
const h = L.h, M = L.mal, PG = L.pg, PI = Math.PI;
const RW = 1250, RH = 770; /* Bezugsgröße der Bühne; alles wird gleichmäßig auf die echte Bühne skaliert */
const KABEL = { plus: '#dc2626', minus: '#1f2937', sonst: '#d9a40b', blau: '#2563eb' }; /* wie im Physikraum: Pluspol rot, Minuspol schwarz, sonst gelb */
const LABORKABEL = ['#d9a40b', '#2563eb', '#16a34a', '#dc2626', '#1f2937', '#7c3aed'];
const GATTER = {
  und: { zeichen: '&', n: 2, f: (a, b) => a & b, name: 'UND' },
  oder: { zeichen: '≥1', n: 2, f: (a, b) => a | b, name: 'ODER' },
  nicht: { zeichen: '1', n: 1, f: a => 1 - a, neg: true, name: 'NICHT' },
  xor: { zeichen: '=1', n: 2, f: (a, b) => a ^ b, name: 'XOR' } };
// Wahrheitstabellen zum Ausfüllen (Eingänge in der Reihenfolge 00, 01, 10, 11)
const TAB = {
  und: { ein: ['A', 'B'], aus: ['Q'], f: (a, b) => [a & b] },
  oder: { ein: ['A', 'B'], aus: ['Q'], f: (a, b) => [a | b] },
  nicht: { ein: ['A'], aus: ['Q'], f: a => [1 - a] },
  xor: { ein: ['A', 'B'], aus: ['Q'], f: (a, b) => [a ^ b] },
  ha: { ein: ['A', 'B'], aus: ['Ü', 'S'], f: (a, b) => [a & b, a ^ b] } };
const bits = (r, n) => Array.from({ length: n }, (_, i) => (r >> (n - 1 - i)) & 1);
const AUFG = [
  { id: 'frei', titel: 'Freies Bauen', text: 'Baue eine eigene Schaltung. Rechts steht die gemessene Wahrheitstabelle der Lampe Q.' },
  { id: 'und3', titel: 'Drei Sicherheitsschalter', text: 'Eine Maschine darf nur anlaufen, wenn A, B und C gedrückt sind.', ein: 'ABC', f: (a, b, c) => a & b & c },
  { id: 'nand', titel: 'Lampe aus bei A und B', text: 'Die Lampe Q soll immer leuchten – außer wenn A und B gleichzeitig gedrückt sind.', ein: 'AB', f: (a, b) => 1 - (a & b) },
  { id: 'nor', titel: 'Niemand drückt', text: 'Die Lampe Q soll nur leuchten, wenn weder A noch B gedrückt ist.', ein: 'AB', f: (a, b) => 1 - (a | b) },
  { id: 'alarm', titel: 'Alarmanlage mit Schlüsselschalter', text: 'Alarm (Lampe Q), wenn Fenster A oder Tür B offen ist – aber nur, wenn die Anlage mit C scharf geschaltet ist.', ein: 'ABC', f: (a, b, c) => (a | b) & c },
  { id: 'xor', titel: 'XOR selbst bauen', text: 'Q = 1, wenn genau einer der Taster A, B gedrückt ist. Benutze nur UND, ODER und NICHT – ohne den =1-Baustein.', ein: 'AB', f: (a, b) => a ^ b, ohne: 'xor' }];
const QUIZ = [
  ['Eine Papierschneidemaschine schneidet nur, wenn beide Hände auf den beiden Tastern liegen.', 'und'],
  ['Die Innenbeleuchtung im Auto geht an, sobald irgendeine der vier Türen geöffnet wird.', 'oder'],
  ['Die Kühlschranktür drückt im geschlossenen Zustand auf einen Kontakt. Das Licht soll leuchten, wenn der Kontakt nicht gedrückt ist.', 'nicht'],
  ['Im langen Flur kann man das Licht an jedem der beiden Enden umschalten – egal, wie der andere Schalter steht.', 'xor'],
  ['Ein Aufzug fährt nur los, wenn die Kabinentür geschlossen ist und die Schachttür geschlossen ist.', 'und'],
  ['Die Haustürklingel und die Klingel an der Hoftür lassen denselben Gong ertönen.', 'oder'],
  ['Eine Notbeleuchtung schaltet sich ein, wenn keine Netzspannung mehr anliegt.', 'nicht'],
  ['Eine Kontrolllampe zeigt an, dass genau einer von zwei Schaltern eingeschaltet ist – nicht keiner und nicht beide.', 'xor']];
const ALLTAG = { presse: 'und', alarm: 'oder', treppe: 'xor' };

L.versuch({ id: 'logikgatter', fach: 'technik', bereich: 'Steuerungstechnik', icon: '🔀', titel: 'Logikgatter: UND, ODER, NICHT', jg: '8–10',
  stichworte: 'Logikgatter Gatter Logik UND ODER NICHT XOR Exklusiv-ODER NAND NOR Verknüpfung Wahrheitstabelle Funktionstabelle Schaltzeichen Logiksymbol DIN EN 60617 Taster Schließer Öffner Wechselschalter Reihenschaltung Parallelschaltung Zweihandsteuerung Presse Alarmanlage Treppenhaus Wechselschaltung Halbaddierer Dualzahl binär Digitaltechnik Steuerung Baukasten',
  kurz: 'Taster in Reihe (UND) und parallel (ODER), Öffner (NICHT) und Wechselschaltung (XOR) mit Lampe und Batterie ausprobieren und die Wahrheitstabellen selbst ausfüllen. Gattersymbole nach DIN EN 60617, eigener Baukasten mit Gatter-Bausteinen, Alltagsbeispiele (Zweihandsteuerung, Alarmanlage, Treppenhaus), Halbaddierer als Profi-Teil und ein Quiz.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'und', zeit = 0, ziele = [], zieh = null, meldung = null;
    const tr = { ox: 0, oy: 0, u: 1 };
    const ein = { und: { A: 0, B: 0 }, oder: { A: 0, B: 0 }, nicht: { A: 0 }, xor: { A: 0, B: 0 }, ha: { A: 0, B: 0 } };
    const eintrag = {}, geprueft = {}, geloest = new Set(), gesehen = {}, besucht = new Set(['und']);
    for (const k in TAB) { eintrag[k] = Array.from({ length: 1 << TAB[k].ein.length }, () => TAB[k].aus.map(() => '')); gesehen[k] = new Set(); }
    const EINS = () => M.hd('#dc2626', '#f87171'), NULLF = () => M.hd('#64748b', '#94a3b8');
    const wert = k => TAB[k].ein.map(n => ein[k][n]);
    const zeile = k => wert(k).reduce((s, b) => s * 2 + b, 0);
    const ausgang = k => TAB[k].f(...wert(k));

    // ================= gemeinsame Zeichenhilfen (Gegenstände) =================
    const klemme = (x, y, w = 30) => { M.schatten(c, x, y + 3, w * .7, w * .2, .3); PG.kugel(c, x, y, w * .23, '#fff4c9', '#8a6212'); c.strokeStyle = 'rgba(90,60,10,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w * .13, y); c.lineTo(x + w * .13, y); c.stroke(); }; /* Messing-Rändelklemme */
    const knoten = (x, y) => { PG.kugel(c, x, y, 6.5, '#f1f5f9', '#4b5563'); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); }; /* Verbindungsstecker an Ecken wie im Stromkreis-Baukasten */
    const laenge = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
    const punktAuf = (P, d) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l) { const t = d / (l || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; } d -= l; } return P.at(-1); };
    // Laborkabel entlang eines Linienzugs; strom = true: Elektronen wandern in Richtung des Linienzugs (vom Minuspol zum Pluspol)
    const kabel = (P, f, strom) => { const d = 7.5, weg = (dx, dy) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy)); };
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = d * 1.25; weg(0, d * .5); c.stroke();
      c.strokeStyle = PG.ton(f, -.4); c.lineWidth = d; weg(0, 0); c.stroke(); c.strokeStyle = f === KABEL.minus ? '#3a4352' : f; c.lineWidth = d * .74; weg(0, -d * .06); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = d * .2; weg(-.4, -d * .27); c.stroke();
      if (strom) { const lg = laenge(P), ab = 26; for (let s = (zeit * 42) % ab; s < lg; s += ab) { const [x, y] = punktAuf(P, s); c.fillStyle = '#dbeafe'; c.beginPath(); c.arc(x, y, 4.3, 0, 7); c.fill(); c.strokeStyle = '#1d4ed8'; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(x - 2.2, y); c.lineTo(x + 2.2, y); c.stroke(); } }
      c.restore(); };
    // Glühlampe in E10-Fassung auf Sockel mit zwei Klemmen (wie im Stromkreis-Baukasten); hell 0 … 1
    const lampe = (x, y, hell, w0 = 26, o = {}) => { const an = hell > .02, by = -w0 * 1.42, br = w0 * .9; c.save(); c.translate(x, y); c.lineCap = 'round';
      if (!o.ohneSockel) { c.fillStyle = 'rgba(30,15,0,.26)'; L.rr(c, -w0 * 1.08 + 2, -w0 * .31 + 4, w0 * 2.16, w0 * .62, w0 * .16); c.fill();
        const pg = c.createLinearGradient(0, -w0 * .31, 0, w0 * .31); pg.addColorStop(0, '#64748b'); pg.addColorStop(.25, '#3b4657'); pg.addColorStop(1, '#1f2733'); c.fillStyle = pg; L.rr(c, -w0 * 1.08, -w0 * .31, w0 * 2.16, w0 * .62, w0 * .16); c.fill();
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-w0 * .95, -w0 * .27, w0 * 1.9, 1.5); klemme(-w0 * .8, 0, w0); klemme(w0 * .8, 0, w0); }
      const mg = c.createLinearGradient(-w0 * .42, 0, w0 * .42, 0); mg.addColorStop(0, '#7d5f17'); mg.addColorStop(.3, '#f3d98a'); mg.addColorStop(.55, '#c79a35'); mg.addColorStop(1, '#6a4f10'); c.fillStyle = mg; L.rr(c, -w0 * .42, -w0 * .5, w0 * .84, w0 * .5, w0 * .08); c.fill();
      c.strokeStyle = 'rgba(70,50,8,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w0 * .42, -w0 * .4 + i * w0 * .15); c.lineTo(w0 * .42, -w0 * .34 + i * w0 * .15); c.stroke(); } /* Gewinde E10 */
      if (an) M.leuchten(c, 0, by, w0 * (2.2 + hell * 2.6), [255, 220, 120], Math.min(.95, .35 + hell * .5));
      const kolben = () => { c.beginPath(); c.moveTo(-w0 * .34, -w0 * .5); c.bezierCurveTo(-w0 * .36, -w0 * .78, -br, -w0 * .95, -br, by); c.arc(0, by, br, PI, 0); c.bezierCurveTo(br, -w0 * .95, w0 * .36, -w0 * .78, w0 * .34, -w0 * .5); c.closePath(); };
      const gg = c.createRadialGradient(-br * .3, by - br * .3, br * .1, 0, by, br * 1.25); if (an) { gg.addColorStop(0, `rgba(255,253,240,${.7 + Math.min(.28, hell * .3)})`); gg.addColorStop(1, `rgba(255,214,110,${.5 + Math.min(.4, hell * .4)})`); } else { gg.addColorStop(0, 'rgba(248,252,255,.72)'); gg.addColorStop(1, 'rgba(176,200,220,.42)'); }
      kolben(); c.fillStyle = gg; c.fill(); c.strokeStyle = 'rgba(90,108,130,.85)'; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = '#8b8f97'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w0 * .14, -w0 * .5); c.lineTo(-w0 * .3, by + w0 * .05); c.moveTo(w0 * .14, -w0 * .5); c.lineTo(w0 * .3, by + w0 * .05); c.stroke(); /* Haltedrähte */
      c.strokeStyle = an ? `rgb(255,${Math.round(150 + 100 * Math.min(1, hell))},${Math.round(60 * Math.min(1, hell))})` : '#6b6258'; c.lineWidth = an ? 2.2 : 1.4; c.beginPath(); c.moveTo(-w0 * .3, by + w0 * .05); for (let i = 1; i <= 8; i++) c.lineTo(-w0 * .3 + i * w0 * .075, by + w0 * .05 + (i % 2 ? -1 : 1) * w0 * .09); c.lineTo(w0 * .3, by + w0 * .05); c.stroke(); /* Glühwendel */
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1.5, w0 * .07); c.beginPath(); c.arc(0, by, br * .72, PI * 1.08, PI * 1.4); c.stroke(); /* Glanzlicht */
      c.restore(); return [[x - w0 * .8, y], [x + w0 * .8, y]]; };
    // aufgedrucktes Schaltzeichen (klein, auf Sockeln der Bauteile)
    const aufdruck = (x, y, art, f = '#e5e7eb') => { c.save(); c.strokeStyle = f; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x - 6, y); c.moveTo(x + 7, y); c.lineTo(x + 13, y);
      if (art === 'oeffner') { c.moveTo(x + 7, y); c.lineTo(x + 7, y - 7); c.moveTo(x - 6, y); c.lineTo(x + 9, y - 8.5); } else { c.moveTo(x - 6, y); c.lineTo(x + 7, y - 7); }
      c.stroke(); c.setLineDash([2, 2]); c.beginPath(); c.moveTo(x + .5, y - 4); c.lineTo(x + .5, y - 12); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(x - 3.5, y - 9.5); c.lineTo(x - 3.5, y - 12); c.lineTo(x + 4.5, y - 12); c.lineTo(x + 4.5, y - 9.5); c.stroke(); c.restore(); };
    // Drucktaster auf Isolierstoffsockel (Draufsicht schräg): Messingklemmen links/rechts, Kappe im verchromten Ring; Öffner mit roter Kappe
    const taster = (x, y, an, oeffner, name) => { const bw = 150, bh = 64, x0 = x - bw / 2, y0 = y - bh / 2;
      c.fillStyle = 'rgba(0,0,0,.3)'; L.rr(c, x0 + 3, y0 + 6, bw, bh, 9); c.fill();
      c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + bh, ['#4b5563', '#1f2937', '#0b0f14']); L.rr(c, x0, y0, bw, bh, 9); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0 + 8, y0 + 2, bw - 16, 1.5);
      for (const s of [-1, 1]) { c.fillStyle = PG.verlauf(c, 0, y - 3, 0, y + 3, PG.MESSING); c.fillRect(s < 0 ? x - 62 : x + 24, y - 2.5, 38, 5); } /* Kontaktschienen */
      c.fillStyle = '#e5e7eb'; c.font = M.font(17, 700); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(name, x0 + 10, y0 + 21);
      aufdruck(x + 48, y + 22, oeffner ? 'oeffner' : 'schliesser');
      const r = 22; M.schatten(c, x, y + 7, 60, 14, .35);
      c.fillStyle = PG.verlauf(c, x - r, y - r, x + r, y + r, ['#f8fafc', '#94a3b8', '#475569']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(x, y, r - 3.5, 0, 7); c.fill();
      const rk = an ? r - 7 : r - 4.6, dy = an ? 1.4 : -1.6, kf = oeffner ? ['#fecaca', '#dc2626', '#7f1d1d'] : ['#9ca3af', '#27303b', '#05070a'];
      const g = c.createRadialGradient(x - rk * .35, y + dy - rk * .4, rk * .1, x, y + dy, rk); g.addColorStop(0, kf[0]); g.addColorStop(.55, kf[1]); g.addColorStop(1, kf[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y + dy, rk, 0, 7); c.fill();
      if (an) { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y + dy, rk + 1.2, PI * 1.05, PI * 1.95); c.stroke(); } /* Kappe eingedrückt: Schattenrand oben */
      else { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + dy, rk * .68, PI * 1.1, PI * 1.45); c.stroke(); }
      klemme(x - 62, y); klemme(x + 62, y);
      return [[x - 62, y], [x + 62, y]]; };
    // Umschalter (Messerschalter mit zwei Gegenkontakten) auf Sockel; sp = 1: gemeinsamer Anschluss links, −1: rechts; st = 1: Messer oben
    const umschalter = (x, y, st, sp, name) => { const bw = 156, bh = 100, x0 = x - bw / 2, y0 = y - bh / 2, X = d => x + sp * d;
      c.fillStyle = 'rgba(0,0,0,.3)'; L.rr(c, x0 + 3, y0 + 6, bw, bh, 9); c.fill();
      c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + bh, ['#4b5563', '#1f2937', '#0b0f14']); L.rr(c, x0, y0, bw, bh, 9); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0 + 8, y0 + 2, bw - 16, 1.5);
      const mess = (xa, ya, xb, yb, b) => { c.strokeStyle = '#7a5610'; c.lineWidth = b + 1.6; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xb, yb); c.stroke(); c.strokeStyle = '#d9b354'; c.lineWidth = b; c.stroke(); c.strokeStyle = 'rgba(255,246,200,.7)'; c.lineWidth = b * .3; c.beginPath(); c.moveTo(xa, ya - b * .2); c.lineTo(xb, yb - b * .2); c.stroke(); };
      c.lineCap = 'butt'; mess(X(-64), y, X(-36), y, 5); mess(X(64), y - 30, X(26), y - 30, 5); mess(X(64), y + 30, X(26), y + 30, 5);
      for (const yy of [y - 30, y + 30]) { c.fillStyle = PG.verlauf(c, 0, yy - 6, 0, yy + 6, PG.MESSING); c.fillRect(Math.min(X(20), X(28)), yy - 6, 8, 3); c.fillRect(Math.min(X(20), X(28)), yy + 3, 8, 3); } /* Kontaktgabeln */
      c.fillStyle = '#e5e7eb'; c.font = M.font(17, 700); c.textAlign = sp > 0 ? 'left' : 'right'; c.textBaseline = 'alphabetic'; c.fillText(name, sp > 0 ? x0 + 10 : x0 + bw - 10, y0 + 22);
      c.font = M.font(14, 700); c.textAlign = 'center'; c.fillText('1', X(4), y - 36); c.fillText('0', X(4), y + 47); /* aufgedruckte Stellungen */
      const ex = X(30), ey = y + (st ? -30 : 30), ang = Math.atan2(ey - y, ex - X(-36)); /* Messer vom Drehpunkt zur Gabel */
      c.lineCap = 'round'; mess(X(-36), y, ex, ey, 6);
      c.save(); c.translate(ex, ey); c.rotate(ang); const hg = c.createLinearGradient(0, -5, 0, 5); hg.addColorStop(0, '#f87171'); hg.addColorStop(.45, '#dc2626'); hg.addColorStop(1, '#7f1d1d'); c.fillStyle = hg; L.rr(c, 2, -5, 20, 10, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 1; i < 4; i++) c.fillRect(2 + i * 4.6, -5, 1, 10); c.restore(); /* Isoliergriff */
      PG.kugel(c, X(-36), y, 5, '#f1f5f9', '#475569');
      klemme(X(-64), y); klemme(X(64), y - 30); klemme(X(64), y + 30);
      return { com: [X(-64), y], k1: [X(64), y - 30], k0: [X(64), y + 30], griff: [ex + Math.cos(ang) * 12, ey + Math.sin(ang) * 12] }; };
    // Flachbatterie 4,5 V aus dem Gerätebaukasten; liefert die Enden der Messingfahnen
    const batterie = (x, y) => { c.save(); c.translate(x, y); const q = L.malQuelle(c, 4.5, 12, 1); c.restore(); return { plus: [x + q.plus[0], y + q.plus[1]], minus: [x + q.minus[0], y + q.minus[1]] }; };
    const fahnenKlemme = p => { PG.kugel(c, p[0], p[1], 4.5, '#fff4c9', '#8a6212'); };

    // ================= Schaltzeichen (Stromlaufplan und Logiksymbole) =================
    const sLinie = (...P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    const sPunkt = (x, y) => { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); };
    const sBatterie = (x, y) => { sLinie([x - 30, y], [x - 5, y]); sLinie([x + 5, y], [x + 30, y]); c.save(); c.lineWidth = 5; sLinie([x - 5, y - 8], [x - 5, y + 8]); c.lineWidth = 2; sLinie([x + 5, y - 15], [x + 5, y + 15]); c.restore();
      M.text(c, '−', x - 15, y - 9, { stufe: 'achse', al: 'center', farbe: 'text' }); M.text(c, '+', x + 16, y - 9, { stufe: 'achse', al: 'center', farbe: 'text' }); };
    const sLampe = (x, y, an) => { const r = 12; if (an) { c.save(); c.fillStyle = 'rgba(250,204,21,.55)'; c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); c.restore(); }
      c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); const d = r * .707; sLinie([x - d, y - d], [x + d, y + d]); sLinie([x - d, y + d], [x + d, y - d]); };
    const sTaster = (x, y, gedrueckt, oeffner) => { sLinie([x - 24, y], [x - 11, y]); sLinie([x + 12, y], [x + 24, y]); let ex, ey;
      if (oeffner) { sLinie([x + 12, y], [x + 12, y - 12]); [ex, ey] = gedrueckt ? [x + 8, y - 4] : [x + 16, y - 14.5]; }
      else [ex, ey] = gedrueckt ? [x + 13, y - 1] : [x + 13, y - 13];
      sLinie([x - 11, y], [ex, ey]); const mx = (x - 11 + ex) / 2, my = (y + ey) / 2; c.save(); c.setLineDash([3, 3]); sLinie([mx, my - 2], [mx, y - 27]); c.restore();
      sLinie([mx - 6, y - 23], [mx - 6, y - 27], [mx + 6, y - 27], [mx + 6, y - 23]); /* Betätigung durch Drücken */ };
    const sWechsler = (x, y, st, sp) => { sLinie([x - sp * 24, y], [x - sp * 11, y]); sLinie([x + sp * 12, y - 10], [x + sp * 24, y - 10]); sLinie([x + sp * 12, y + 10], [x + sp * 24, y + 10]);
      sLinie([x - sp * 11, y], [x + sp * 13, y + (st ? -9 : 9)]); sPunkt(x - sp * 11, y); };
    // Logiksymbol nach DIN EN 60617-12 (Mitte x, y); o: werte der Eingänge, q (Ausgang), namen, qName, gr, frage
    const logikSymbol = (x, y, typ, o = {}) => { const G = GATTER[typ], s = o.gr || 1, bw = 66 * s, bh = (G.n === 1 ? 66 : 86) * s, x0 = x - bw / 2, y0 = y - bh / 2, ink = M.farbe('text');
      const fv = w => w == null ? ink : w ? EINS() : NULLF(), namen = o.namen || ['A', 'B'];
      c.save(); c.lineCap = 'butt'; c.lineWidth = Math.max(2, 2.3 * s);
      c.fillStyle = o.fuell || M.alpha(M.farbe('surface'), .9); c.fillRect(x0, y0, bw, bh); c.strokeStyle = ink; c.strokeRect(x0, y0, bw, bh);
      c.fillStyle = o.frage ? M.farbe('muted') : ink; c.font = M.font(24 * s, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(o.frage ? '?' : G.zeichen, x, y0 + 30 * s);
      const ys = G.n === 1 ? [y] : [y0 + bh * .28, y0 + bh * .72];
      ys.forEach((yy, i) => { const w = o.werte ? o.werte[i] : null; c.strokeStyle = fv(w); c.lineWidth = Math.max(2, (w ? 3 : 2.3) * s); sLinie([x0 - 34 * s, yy], [x0, yy]);
        M.text(c, namen[i], x0 - 40 * s, yy + 5 * s, { stufe: 'text', al: 'right', farbe: 'text', k: s });
        if (w != null) M.text(c, String(w), x0 - 18 * s, yy - 6 * s, { stufe: 'achse', al: 'center', farbe: w ? EINS() : NULLF(), k: s }); });
      const q = o.q == null ? null : o.q, xa = x0 + bw + (G.neg ? 12 * s : 0); c.strokeStyle = fv(q); c.lineWidth = Math.max(2, (q ? 3 : 2.3) * s);
      if (G.neg) { c.strokeStyle = ink; c.lineWidth = Math.max(2, 2.3 * s); c.beginPath(); c.arc(x0 + bw + 6 * s, y, 6 * s, 0, 7); c.stroke(); c.strokeStyle = fv(q); c.lineWidth = Math.max(2, (q ? 3 : 2.3) * s); }
      sLinie([xa, y], [x0 + bw + 40 * s, y]); M.text(c, o.qName || 'Q', x0 + bw + 46 * s, y + 5 * s, { stufe: 'text', al: 'left', farbe: 'text', k: s });
      if (q != null) M.text(c, String(q), x0 + bw + 26 * s, y - 6 * s, { stufe: 'achse', al: 'center', farbe: q ? EINS() : NULLF(), k: s });
      c.restore(); return { x: x0 - 40 * s, y: y0, w: bw + 90 * s, h: bh }; };

    // ================= Wahrheitstabelle zum Ausfüllen =================
    const wahrheitstabelle = (key, x, y, w, o = {}) => { const T = TAB[key], n = T.ein.length, m = T.aus.length, sp = n + m, cw = Math.min(92, w / sp), ch = o.ch || 50, x0 = x + (w - cw * sp) / 2, akt = o.aktuell !== false ? zeile(key) : -1, pr = geprueft[key];
      const zelle = (cx, cy, txt, art) => { c.save(); L.rr(c, cx + 2, cy + 2, cw - 4, ch - 4, 8);
        c.fillStyle = art === 'kopf' ? M.farbe('surface2') : art === 'leer' ? M.alpha(M.fach(), .08) : 'rgba(0,0,0,0)'; c.fill();
        if (art === 'leer' || art === 'gut' || art === 'falsch') { c.strokeStyle = art === 'gut' ? M.farbe('gut') : art === 'falsch' ? M.farbe('warn') : M.alpha(M.fach(), .55); c.lineWidth = art === 'leer' ? 1.5 : 2.5; if (art === 'leer') c.setLineDash([5, 4]); c.stroke(); }
        c.restore(); };
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
      [...T.ein, ...T.aus].forEach((nm, j) => { zelle(x0 + j * cw, y, nm, 'kopf'); c.font = M.font(18, 700); c.fillStyle = j < n ? M.farbe('text') : M.fach(); c.fillText(nm, x0 + j * cw + cw / 2, y + ch / 2 + 1); });
      for (let r = 0; r < (1 << n); r++) { const yy = y + (r + 1) * ch, b = bits(r, n), soll = T.f(...b);
        if (r === akt) { c.fillStyle = M.alpha(M.fach(), .16); L.rr(c, x0, yy + 1, cw * sp, ch - 2, 10); c.fill(); }
        b.forEach((bit, j) => { c.font = M.font(20, 700); c.fillStyle = M.farbe('text'); c.fillText(String(bit), x0 + j * cw + cw / 2, yy + ch / 2 + 1); });
        T.aus.forEach((_, j) => { const cx = x0 + (n + j) * cw, e = eintrag[key][r][j], art = pr ? (e !== '' && +e === soll[j] ? 'gut' : 'falsch') : 'leer';
          zelle(cx, yy, e, art); c.font = M.font(22, 700); c.fillStyle = e === '' ? M.farbe('muted') : M.farbe('text'); c.textAlign = 'center'; c.fillText(e === '' ? '?' : e, cx + cw / 2, yy + ch / 2 + 1);
          if (pr) { c.font = M.font(15, 700); c.fillStyle = art === 'gut' ? M.farbe('gut') : M.farbe('warn'); c.fillText(art === 'gut' ? '✓' : '✗', cx + cw - 13, yy + 14); }
          ziele.push({ x: cx, y: yy, w: cw, h: ch, fn: () => { eintrag[key][r][j] = e === '' ? '0' : e === '0' ? '1' : '0'; geprueft[key] = false; } }); }); }
      c.strokeStyle = M.farbe('line'); c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + n * cw, y + 4); c.lineTo(x0 + n * cw, y + ((1 << n) + 1) * ch - 4); c.stroke(); /* Trennlinie Eingänge | Ausgänge */
      c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + 4, y + ch); c.lineTo(x0 + cw * sp - 4, y + ch); c.stroke();
      c.restore(); return y + ((1 << n) + 1) * ch; };
    const pruefeTabelle = key => { geprueft[key] = true; const T = TAB[key], n = T.ein.length; let falsch = 0;
      for (let r = 0; r < (1 << n); r++) { const soll = T.f(...bits(r, n)); T.aus.forEach((_, j) => { const e = eintrag[key][r][j]; if (e === '' || +e !== soll[j]) falsch++; }); }
      if (!falsch) geloest.add(key); return falsch; };
    const tabellenKarte = (key, x, y, w, hh, text) => { const K = M.karte(c, x, y, w, hh, { titel: 'Wahrheitstabelle', text, farbe: 'tec' });
      const T = TAB[key], n = T.ein.length, ch = n === 1 ? 56 : 50, yE = wahrheitstabelle(key, K.ix, K.iy + 4, K.ib, { ch });
      const yk = Math.max(yE + 16, y + hh - 70), pr = geprueft[key], falsch = pr ? pruefeStumm(key) : null;
      const b = M.knopf(c, K.ix, yk, 130, 50, '✓ Prüfen'); ziele.push({ ...b, fn: () => { pruefeTabelle(key); } });
      const b2 = M.knopf(c, K.ix + 140, yk, 110, 50, '↺ Leeren'); ziele.push({ ...b2, fn: () => { eintrag[key] = eintrag[key].map(z => z.map(() => '')); geprueft[key] = false; } });
      const g = gesehen[key].size, alle = 1 << n; M.text(c, `Ausprobiert: ${g} von ${alle} Stellungen`, K.ix + 264, yk + 20, { stufe: 'hinweis', farbe: g === alle ? 'gut' : 'muted' });
      if (pr) M.text(c, falsch ? `${falsch} ${falsch === 1 ? 'Feld' : 'Felder'} falsch oder leer` : 'Alles richtig!', K.ix + 264, yk + 42, { stufe: 'status', farbe: falsch ? 'warn' : 'gut' }); };
    const pruefeStumm = key => { const T = TAB[key], n = T.ein.length; let falsch = 0; for (let r = 0; r < (1 << n); r++) { const soll = T.f(...bits(r, n)); T.aus.forEach((_, j) => { const e = eintrag[key][r][j]; if (e === '' || +e !== soll[j]) falsch++; }); } return falsch; };

    // ================= Ansichten UND / ODER / NICHT / XOR: echter Aufbau =================
    const kartePlan = (key, Q) => { const K = M.karte(c, 715, 14, 525, 300, { titel: 'Schaltplan und Logiksymbol (DIN EN 60617)', farbe: 'tec' }), ink = M.farbe('text'), E = ein[key];
      c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
      const Lx = 745, R = 975, T = 110, B = 262, bx = 860;
      if (key === 'und') { sLinie([Lx, B], [Lx, T], [776, T]); sTaster(800, T, E.A); sLinie([824, T], [848, T]); sLampe(860, T, Q); sLinie([872, T], [896, T]); sTaster(920, T, E.B); sLinie([944, T], [R, T], [R, B], [bx + 30, B]); sBatterie(bx, B); sLinie([bx - 30, B], [Lx, B]);
        M.text(c, 'A', 800, T + 24, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'B', 920, T + 24, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'Q', 860, T + 32, { stufe: 'text', al: 'center', farbe: 'text' }); }
      if (key === 'oder') { const Mi = T + 66, R1 = 905, ly = 190; sLinie([Lx, B], [Lx, T], [796, T]); sTaster(820, T, E.A); sLinie([844, T], [R, T], [R, ly - 12]); sLampe(R, ly, Q); sLinie([R, ly + 12], [R, B], [bx + 30, B]); sBatterie(bx, B); sLinie([bx - 30, B], [Lx, B]);
        sLinie([Lx, Mi], [796, Mi]); sTaster(820, Mi, E.B); sLinie([844, Mi], [R1, Mi], [R1, T]); sPunkt(Lx, Mi); sPunkt(R1, T);
        M.text(c, 'A', 790, T + 22, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'B', 790, Mi + 22, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'Q', R - 20, ly + 5, { stufe: 'text', al: 'right', farbe: 'text' }); }
      if (key === 'nicht') { sLinie([Lx, B], [Lx, T], [806, T]); sTaster(830, T, E.A, true); sLinie([854, T], [908, T]); sLampe(920, T, Q); sLinie([932, T], [R, T], [R, B], [bx + 30, B]); sBatterie(bx, B); sLinie([bx - 30, B], [Lx, B]);
        M.text(c, 'A (Öffner)', 830, T + 24, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'Q', 920, T + 32, { stufe: 'text', al: 'center', farbe: 'text' }); }
      if (key === 'xor') { const Ty = T + 6, ly = 196; sLinie([Lx, B], [Lx, Ty], [776, Ty]); sWechsler(800, Ty, E.A, 1); sLinie([824, Ty - 10], [906, Ty + 10]); sLinie([824, Ty + 10], [906, Ty - 10]); sWechsler(930, Ty, E.B, -1);
        sLinie([954, Ty], [R, Ty], [R, ly - 12]); sLampe(R, ly, Q); sLinie([R, ly + 12], [R, B], [bx + 30, B]); sBatterie(bx, B); sLinie([bx - 30, B], [Lx, B]);
        M.text(c, 'A', 800, Ty + 32, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'B', 930, Ty + 32, { stufe: 'text', al: 'center', farbe: 'text' }); M.text(c, 'Q', R - 20, ly + 5, { stufe: 'text', al: 'right', farbe: 'text' });
        M.text(c, '1', 829, Ty - 14, { stufe: 'achse', al: 'left' }); M.text(c, '0', 829, Ty + 24, { stufe: 'achse', al: 'left' }); }
      c.restore();
      M.text(c, 'Stromlaufplan', 860, 300, { stufe: 'achse', al: 'center' });
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.beginPath(); c.moveTo(1010, 70); c.lineTo(1010, 296); c.stroke();
      logikSymbol(1118, 178, key, { werte: TAB[key].ein.map(n => E[n]), q: Q }); M.text(c, 'Logiksymbol', 1118, 300, { stufe: 'achse', al: 'center' }); void K; };
    const zeichneGatter = key => { const E = ein[key], Q = ausgang(key)[0], tz = [];
      gesehen[key].add(zeile(key));
      const reg = (x, y, r, fn) => ziele.push({ cx: x, cy: y, r, fn });
      if (key === 'und') { const bt = batterie(380, 600), m = bt.minus, p = bt.plus, y = 260;
        kabel([m, [90, m[1]], [90, y], [118, y]], KABEL.minus, Q); kabel([[242, y], [356, y]], KABEL.sonst, Q); kabel([[404, y], [518, y]], KABEL.sonst, Q); kabel([[642, y], [690, y], [690, p[1]], p], KABEL.plus, Q);
        [[90, m[1]], [90, y], [690, y], [690, p[1]]].forEach(q => knoten(...q)); fahnenKlemme(m); fahnenKlemme(p);
        taster(180, y, E.A, false, 'A'); lampe(380, y, Q, 30); taster(580, y, E.B, false, 'B');
        reg(180, y, 48, () => { E.A ^= 1; }); reg(580, y, 48, () => { E.B ^= 1; });
        tz.push(['Taster A', 180, y + 54], ['Lampe Q', 380, y + 54], ['Taster B', 580, y + 54], ['Flachbatterie 4,5 V', 380, 680]); }
      if (key === 'oder') { const bt = batterie(380, 640), m = bt.minus, p = bt.plus, sA = E.A ? Q : 0, sB = E.B ? Q : 0, ya = 290, yb = 450, ym = 370, yl = 170;
        kabel([m, [80, m[1]], [80, ym], [170, ym]], KABEL.minus, Q); kabel([[170, ym], [170, ya], [298, ya]], KABEL.minus, sA); kabel([[170, ym], [170, yb], [298, yb]], KABEL.minus, sB);
        kabel([[422, ya], [560, ya]], KABEL.sonst, sA); kabel([[422, yb], [560, yb], [560, ya]], KABEL.sonst, sB); kabel([[560, ya], [560, yl], [596, yl]], KABEL.sonst, Q);
        kabel([[644, yl], [690, yl], [690, p[1]], p], KABEL.plus, Q);
        [[80, m[1]], [80, ym], [170, ym], [170, ya], [170, yb], [560, yb], [560, ya], [560, yl], [690, yl], [690, p[1]]].forEach(q => knoten(...q)); fahnenKlemme(m); fahnenKlemme(p);
        taster(360, ya, E.A, false, 'A'); taster(360, yb, E.B, false, 'B'); lampe(620, yl, Q, 30);
        reg(360, ya, 48, () => { E.A ^= 1; }); reg(360, yb, 48, () => { E.B ^= 1; });
        tz.push(['Taster A', 360, ya + 54], ['Taster B', 360, yb + 54], ['Lampe Q', 620, yl + 54], ['Flachbatterie 4,5 V', 380, 720]); }
      if (key === 'nicht') { const bt = batterie(380, 600), m = bt.minus, p = bt.plus, y = 260;
        kabel([m, [90, m[1]], [90, y], [168, y]], KABEL.minus, Q); kabel([[292, y], [476, y]], KABEL.sonst, Q); kabel([[524, y], [690, y], [690, p[1]], p], KABEL.plus, Q);
        [[90, m[1]], [90, y], [690, y], [690, p[1]]].forEach(q => knoten(...q)); fahnenKlemme(m); fahnenKlemme(p);
        taster(230, y, E.A, true, 'A'); lampe(500, y, Q, 30);
        reg(230, y, 48, () => { E.A ^= 1; });
        tz.push(['Taster A (Öffner)', 230, y + 54], ['Lampe Q', 500, y + 54], ['Flachbatterie 4,5 V', 380, 680]); }
      if (key === 'xor') { const bt = batterie(230, 640), m = bt.minus, p = bt.plus, s1 = E.A && !E.B, s2 = !E.A && E.B;
        const S1 = { com: [156, 330], k1: [284, 300], k0: [284, 360] }, S2 = { com: [604, 330], k1: [476, 300], k0: [476, 360] };
        kabel([m, [80, m[1]], [80, 330], S1.com], KABEL.minus, Q);
        kabel([S1.k1, [330, 300], [430, 360], S2.k0], KABEL.sonst, s1); kabel([S1.k0, [330, 360], [430, 300], S2.k1], KABEL.blau, s2);
        kabel([S2.com, [680, 330], [680, 600], [564, 600]], KABEL.sonst, Q); kabel([[516, 600], [420, 600], [420, p[1]], p], KABEL.plus, Q);
        [[80, m[1]], [80, 330], [680, 330], [680, 600], [420, 600], [420, p[1]]].forEach(q => knoten(...q)); fahnenKlemme(m); fahnenKlemme(p);
        const a = umschalter(220, 330, E.A, 1, 'A'), b = umschalter(540, 330, E.B, -1, 'B'); lampe(540, 600, Q, 30);
        reg(220, 330, 62, () => { E.A ^= 1; }); reg(540, 330, 62, () => { E.B ^= 1; }); void a; void b;
        tz.push(['Umschalter A', 220, 402], ['Umschalter B', 540, 402], ['Lampe Q', 540, 654], ['Flachbatterie 4,5 V', 230, 720]); }
      tz.forEach(([t, x, y]) => M.schild(c, t, x, y, { al: 'center' }));
      if (key !== 'xor') ziele.filter(z => z.r).forEach((z, i) => { if (E[TAB[key].ein[i]]) M.schild(c, 'gedrückt', z.cx, z.cy - 52, { al: 'center', aktiv: true }); }); /* gedrückt gehaltene Taster deutlich kennzeichnen */
      const nm = TAB[key].ein, st = nm.map(n => key === 'xor' ? `${n}: Hebel ${E[n] ? 'oben (1)' : 'unten (0)'}` : `${n} ${E[n] ? 'gedrückt (1)' : 'nicht gedrückt (0)'}`).join(' · ');
      M.status(c, `${st}   →   Lampe ${Q ? 'leuchtet (1)' : 'leuchtet nicht (0)'}`, key === 'xor' ? 'Tippe auf einen Umschalter, um ihn umzulegen.' : 'Tippe auf einen Taster: drücken und festhalten – noch einmal tippen: loslassen.');
      if (Q) M.text(c, 'Punkte = Elektronen (vom Minuspol zum Pluspol)', 20, 760, { stufe: 'achse', halo: true });
      kartePlan(key, Q);
      const txt = key === 'xor' ? '1 = Hebel oben bzw. Lampe leuchtet, 0 = Hebel unten bzw. Lampe aus. Lege die Schalter um und trage Q ein (Feld antippen).' : '1 = gedrückt bzw. Lampe leuchtet, 0 = nicht gedrückt bzw. Lampe aus. Probiere alle Stellungen aus und trage Q ein (Feld antippen).';
      tabellenKarte(key, 715, 326, 525, 430, txt); };

    // ================= Gatter-Bausteine (Baukasten und Halbaddierer) =================
    const MASS = { ein: [122, 100], aus: [122, 116], und: [128, 104], oder: [128, 104], nicht: [128, 104], xor: [128, 104] };
    const NAMEN = { ein: 'Taster', aus: 'Lampe', und: 'UND', oder: 'ODER', nicht: 'NICHT', xor: 'XOR' };
    const buchsenVon = m => { const [w, hh] = MASS[m.typ], x0 = m.x - w / 2, l = [];
      if (m.typ === 'ein') l.push({ m, art: 'aus', i: 0, x: x0 + w - 18, y: m.y + 14 });
      else if (m.typ === 'aus') l.push({ m, art: 'ein', i: 0, x: x0 + 18, y: m.y + 18 });
      else { const G = GATTER[m.typ]; if (G.n === 1) l.push({ m, art: 'ein', i: 0, x: x0 + 17, y: m.y + 8 }); else [-1, 1].forEach((s, i) => l.push({ m, art: 'ein', i, x: x0 + 17, y: m.y + 8 + s * 20 })); l.push({ m, art: 'aus', i: 0, x: x0 + w - 17, y: m.y + 8 }); }
      return l; };
    const knopfVon = m => [m.x - 20, m.y + 12];
    const auswerten = (B, setze) => { const val = new Map(); B.mods.forEach(m => val.set(m.id, m.typ === 'ein' ? (setze ? setze(m) : m.an ? 1 : 0) : 0));
      const eingang = (m, i) => { const k = B.kabel.find(q => q.nach === m.id && q.i === i); return k ? (val.get(k.von) || 0) : 0; };
      let stabil = false;
      for (let it = 0; it < 30; it++) { let aend = false;
        for (const m of B.mods) { if (m.typ === 'ein') continue; const w = m.typ === 'aus' ? eingang(m, 0) : GATTER[m.typ].n === 1 ? GATTER[m.typ].f(eingang(m, 0)) : GATTER[m.typ].f(eingang(m, 0), eingang(m, 1));
          if (w !== val.get(m.id)) { val.set(m.id, w); aend = true; } }
        if (!aend) { stabil = true; break; } }
      return { val, eingang, stabil }; };
    const led = (x, y, an) => { if (an) M.leuchten(c, x, y, 18, [255, 60, 40], .75); const g = c.createRadialGradient(x - 1.6, y - 1.8, .5, x, y, 5.5); if (an) { g.addColorStop(0, '#fff1ee'); g.addColorStop(.4, '#ff4d3a'); g.addColorStop(1, '#b91c1c'); } else { g.addColorStop(0, '#f5a3a3'); g.addColorStop(.5, '#7f1d1d'); g.addColorStop(1, '#3b0a0a'); } c.fillStyle = g; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke(); };
    const stecker = (x, y, f) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 1.5, y + 3, 10, 0, 7); c.fill(); PG.kugel(c, x, y, 10, PG.ton(f, .45), PG.ton(f, -.45)); c.strokeStyle = PG.ton(f, -.5); c.lineWidth = 1; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - 3, y - 3.4, 2.4, 0, 7); c.fill(); }; /* 4-mm-Stecker von oben */
    const malModul = (m, R, o = {}) => { const [w, hh] = MASS[m.typ], x0 = m.x - w / 2, y0 = m.y - hh / 2, out = R ? R.val.get(m.id) : 0;
      if (!o.flach) { c.fillStyle = 'rgba(0,0,0,.32)'; L.rr(c, x0 + 3, y0 + 7, w, hh, 10); c.fill(); }
      c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + hh, ['#f3f5f7', '#d5dae0', '#aeb6bf']); L.rr(c, x0, y0, w, hh, 10); c.fill(); c.strokeStyle = o.markiert ? M.fach() : '#5b6572'; c.lineWidth = o.markiert ? 3 : 1.2; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x0 + 10, y0 + 1.5, w - 20, 1.5);
      for (const [sx, sy] of [[x0 + 8, y0 + 8], [x0 + w - 8, y0 + 8], [x0 + 8, y0 + hh - 8], [x0 + w - 8, y0 + hh - 8]]) { PG.kugel(c, sx, sy, 3.2, '#f8fafc', '#64748b'); c.strokeStyle = 'rgba(30,41,59,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - 2, sy - 1); c.lineTo(sx + 2, sy + 1); c.stroke(); } /* Befestigungsschrauben */
      c.fillStyle = '#1e293b'; c.font = M.font(14, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const B = buchsenVon(m);
      if (m.typ === 'ein') { c.textAlign = 'left'; if (!o.mini) { c.font = M.font(20, 800); c.fillText(m.name, x0 + 16, y0 + 26); c.font = M.font(13, 600); c.fillStyle = '#334155'; c.fillText('Taster', x0 + 38, y0 + 25); }
        const [kx, ky] = knopfVon(m), r = 23, an = m.an; M.schatten(c, kx, ky + 7, 62, 14, .3); c.fillStyle = PG.verlauf(c, kx - r, ky - r, kx + r, ky + r, ['#f8fafc', '#94a3b8', '#475569']); c.beginPath(); c.arc(kx, ky, r, 0, 7); c.fill(); c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(kx, ky, r - 3.5, 0, 7); c.fill();
        const rk = an ? r - 7 : r - 4.6, dy = an ? 1.4 : -1.6, g = c.createRadialGradient(kx - rk * .35, ky + dy - rk * .4, rk * .1, kx, ky + dy, rk); g.addColorStop(0, '#9ca3af'); g.addColorStop(.55, '#27303b'); g.addColorStop(1, '#05070a'); c.fillStyle = g; c.beginPath(); c.arc(kx, ky + dy, rk, 0, 7); c.fill();
        if (!an) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(kx, ky + dy, rk * .68, PI * 1.1, PI * 1.45); c.stroke(); } else { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(kx, ky + dy, rk + 1.2, PI * 1.05, PI * 1.95); c.stroke(); }
        led(B[0].x, B[0].y - 26, out); }
      else if (m.typ === 'aus') { c.textAlign = 'left'; if (!o.mini) { c.font = M.font(13, 600); c.fillStyle = '#334155'; c.fillText('Lampe', x0 + 14, y0 + 22); c.font = M.font(20, 800); c.fillStyle = '#1e293b'; c.fillText(m.name, x0 + 62, y0 + 23); }
        c.fillStyle = PG.verlauf(c, 0, m.y + 10, 0, m.y + 46, ['#64748b', '#1f2733']); L.rr(c, m.x - 4, m.y + 26, 54, 16, 4); c.fill(); /* Fassungsträger */
        lampe(m.x + 23, m.y + 36, out ? 1 : 0, 22, { ohneSockel: true }); }
      else { const G = GATTER[m.typ]; c.textAlign = 'left'; if (!o.mini) { c.font = M.font(14, 700); c.fillText(G.name, x0 + 16, y0 + 22); }
        const fx = m.x - 26, fy = m.y - 30, fw = 52, fh = 76; c.fillStyle = '#ffffff'; L.rr(c, fx, fy, fw, fh, 4); c.fill(); c.strokeStyle = 'rgba(30,41,59,.25)'; c.lineWidth = 1; c.stroke(); /* weißes Schild mit aufgedrucktem Logiksymbol */
        const kx0 = m.x - 15, kb = 30, ky0 = m.y - 22, kh = 60; c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.strokeRect(kx0, ky0, kb, kh); c.fillStyle = '#0f172a'; c.font = M.font(15, 700); c.textAlign = 'center'; c.fillText(G.zeichen, kx0 + kb / 2, ky0 + 18);
        c.lineWidth = 1.6; c.lineCap = 'butt'; buchsenVon(m).filter(b => b.art === 'ein').forEach(b => sLinie([x0 + 26, b.y], [kx0, b.y]));
        const ya = m.y + 8; if (G.neg) { c.beginPath(); c.arc(kx0 + kb + 4, ya, 4, 0, 7); c.stroke(); sLinie([kx0 + kb + 8, ya], [x0 + w - 26, ya]); } else sLinie([kx0 + kb, ya], [x0 + w - 26, ya]);
        led(x0 + w - 17, y0 + 18, out); }
      B.forEach(b => PG.buchse(c, b.x, b.y, 9, b.art === 'aus' ? '#dc2626' : '#1f2937'));
      return B; };
    // Gatter-Eingänge im aufgedruckten Symbol: Linien von den Buchsen zum Kasten (Mitte der Eingänge laut buchsenVon)
    const kabelZeichnen = (B, R, k, a, b, temp) => { const f = k ? k.farbe : '#6b7280', d = Math.hypot(b[0] - a[0], b[1] - a[1]), zug = Math.max(30, d * .38), hang = Math.min(40, d * .12), w = R && k ? R.val.get(k.von) : 0;
      void w; /* Signalzustand zeigen die Leuchtdioden an den Ausgängen, nicht die Kabel */
      PG.kabel(c, a[0], a[1], b[0], b[1], f, { stecker: false, w1: 0, w2: PI, zug, hang, dick: 6 });
      stecker(a[0], a[1], f); if (!temp) stecker(b[0], b[1], f); void B; };
    const malBrett = (B, R, o = {}) => { const ort = new Map(); B.mods.forEach(m => { if (!o.ohne || o.ohne !== m) ort.set(m.id, malModul(m, R, { markiert: o.markiert === m })); });
      B.kabel.forEach(k => { const va = ort.get(k.von), vb = ort.get(k.nach); if (!va || !vb) return; const a = va.find(b => b.art === 'aus'), b = vb.filter(q => q.art === 'ein')[k.i]; if (a && b) kabelZeichnen(B, R, k, [a.x, a.y], [b.x, b.y]); });
      return ort; };

    // ---------- Baukasten ----------
    const bk = { mods: [], kabel: [], nid: 1, fnr: 0 }; let aufgabe = 'frei', aufgErg = null; const aufgGeloest = new Set();
    const neuesModul = (typ, x, y, B = bk) => { const m = { id: B.nid++, typ, x, y, an: 0 };
      if (typ === 'ein') { const frei = 'ABCD'.split('').find(n => !B.mods.some(q => q.typ === 'ein' && q.name === n)); if (!frei) { meldung = { t: 'Höchstens 4 Taster.', z: 2.5 }; return null; } m.name = frei; }
      if (typ === 'aus') { const frei = ['Q', 'P', 'R'].find(n => !B.mods.some(q => q.typ === 'aus' && q.name === n)); if (!frei) { meldung = { t: 'Höchstens 3 Lampen.', z: 2.5 }; return null; } m.name = frei; }
      if (B.mods.length >= 16) { meldung = { t: 'Das Brett ist voll.', z: 2.5 }; return null; }
      B.mods.push(m); return m; };
    const bkStart = () => { bk.mods = []; bk.kabel = []; bk.nid = 1; neuesModul('ein', 260, 230); neuesModul('ein', 260, 480); neuesModul('aus', 860, 360); aufgErg = null; };
    bkStart();
    const KISTE = ['ein', 'und', 'oder', 'nicht', 'xor', 'aus'], KX = 8, KW = 150, BX0 = KX + KW + 14, BX1 = 978;
    const kisteFeld = i => { const fh = (RH - 60) / KISTE.length; return { x: KX + 8, y: 48 + i * fh, w: KW - 16, h: fh - 8 }; };
    const tabelleMessen = (B, namen, lampeName = 'Q') => { const lp = B.mods.find(m => m.typ === 'aus' && m.name === lampeName); if (!lp) return null;
      const zeilen = []; for (let r = 0; r < (1 << namen.length); r++) { const b = bits(r, namen.length), R = auswerten(B, m => { const i = namen.indexOf(m.name); return i < 0 ? 0 : b[i]; }); zeilen.push({ b, q: R.val.get(lp.id), stabil: R.stabil }); }
      return zeilen; };
    const pruefeAufgabe = () => { const A = AUFG.find(a => a.id === aufgabe); if (!A || !A.f) { aufgErg = null; return; }
      const namen = A.ein.split(''), fehlt = namen.filter(n => !bk.mods.some(m => m.typ === 'ein' && m.name === n));
      if (fehlt.length) { aufgErg = { ok: false, t: `Es fehlt ${fehlt.length === 1 ? 'der Taster' : 'die Taster'} ${fehlt.join(', ')}. Ziehe Taster aus der Kiste.` }; return; }
      if (!bk.mods.some(m => m.typ === 'aus' && m.name === 'Q')) { aufgErg = { ok: false, t: 'Es fehlt die Lampe Q.' }; return; }
      if (A.ohne && bk.mods.some(m => m.typ === A.ohne)) { aufgErg = { ok: false, t: 'In dieser Aufgabe ist der =1-Baustein (XOR) nicht erlaubt.' }; return; }
      const z = tabelleMessen(bk, namen); let falsch = 0; z.forEach(r => { r.soll = A.f(...r.b); if (r.soll !== r.q) falsch++; });
      aufgErg = { ok: !falsch, t: falsch ? `${falsch} von ${z.length} Zeilen stimmen nicht. Vergleiche Soll und Ist.` : 'Richtig gebaut! Alle Zeilen stimmen.', zeilen: z, namen };
      if (!falsch) aufgGeloest.add(aufgabe); };
    const zeichneBaukasten = () => { const R = auswerten(bk);
      // Bauteil-Kiste
      M.karte(c, KX, 8, KW, RH - 16, { streifen: false }); M.text(c, 'Bausteine', KX + KW / 2, 30, { stufe: 'schild', al: 'center' }); M.text(c, 'aufs Brett ziehen ↗', KX + KW / 2, 44, { stufe: 'achse', al: 'center' });
      KISTE.forEach((typ, i) => { const f = kisteFeld(i); c.fillStyle = M.farbe('surface2'); L.rr(c, f.x, f.y, f.w, f.h, 10); c.fill(); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke();
        c.save(); c.translate(f.x + f.w / 2, f.y + f.h / 2 - 8); c.scale(.62, .62); malModul({ typ, x: 0, y: 0, an: 0, name: typ === 'ein' ? 'A' : 'Q', id: -1 }, null, { flach: true, mini: true }); c.restore();
        M.text(c, NAMEN[typ], f.x + f.w / 2, f.y + f.h - 8, { stufe: 'schild', al: 'center' }); });
      // Brett
      const mz = zieh && zieh.mod ? zieh.mod : null;
      malBrett(bk, R, { markiert: mz });
      if (zieh && zieh.kabel) { const a = zieh.kabel; kabelZeichnen(bk, null, { farbe: LABORKABEL[bk.fnr % LABORKABEL.length] }, a.art === 'aus' ? [a.x, a.y] : [zieh.x, zieh.y], a.art === 'aus' ? [zieh.x, zieh.y] : [a.x, a.y], true);
        const ziel = buchseBei(zieh.x, zieh.y, 30); if (ziel && ziel.art !== a.art && ziel.m !== a.m) M.markiere(c, ziel.x - 14, ziel.y - 14, 28, 28, { r: 14 }); }
      bk.mods.filter(m => m.typ === 'ein').forEach(m => ziele.push({ cx: knopfVon(m)[0], cy: knopfVon(m)[1], r: 30, fn: () => { m.an ^= 1; } }));
      M.status(c, R.stabil ? `Taster: ${bk.mods.filter(m => m.typ === 'ein').map(m => m.name + ' = ' + m.an).join(' · ') || '–'}   →   ${bk.mods.filter(m => m.typ === 'aus').map(m => 'Lampe ' + m.name + ' = ' + R.val.get(m.id)).join(' · ') || 'keine Lampe'}` : 'Achtung: Die Schaltung schwingt (Rückkopplung)!',
        'Kabel: von Buchse zu Buchse ziehen (rot = Ausgang, schwarz = Eingang). Stecker am Eingang antippen = Kabel weg.', { x: BX0 + 6 });
      // Aufgabe und gemessene Tabelle
      const A = AUFG.find(a => a.id === aufgabe), x = 990, w = RW - x - 8;
      const K = M.karte(c, x, 8, w, RH - 16, { titel: A.titel, text: A.text, farbe: aufgGeloest.has(aufgabe) ? 'gut' : 'tec' });
      let y = K.iy + 10; const namen = A.ein ? A.ein.split('') : bk.mods.filter(m => m.typ === 'ein').map(m => m.name).sort().slice(0, 3);
      const zt = aufgErg && aufgErg.zeilen && aufgErg.namen.join('') === namen.join('') ? aufgErg.zeilen : tabelleMessen(bk, namen);
      M.text(c, 'Gemessen an Lampe Q:', K.ix, y, { stufe: 'hinweis' }); y += 10;
      if (!zt) M.text(c, 'Keine Lampe Q auf dem Brett.', K.ix, y + 20, { stufe: 'erklaerung' });
      else { const sp = [...namen, 'Q', ...(aufgErg && aufgErg.zeilen === zt ? ['Soll'] : [])], cw = Math.min(46, K.ib / sp.length), ch = namen.length > 2 ? 34 : 40;
        c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
        sp.forEach((s, j) => { c.fillStyle = M.farbe('surface2'); L.rr(c, K.ix + j * cw + 1, y + 1, cw - 2, ch - 2, 6); c.fill(); c.font = M.font(15, 700); c.fillStyle = s === 'Q' ? M.fach() : M.farbe('text'); c.fillText(s, K.ix + j * cw + cw / 2, y + ch / 2); });
        zt.forEach((r, i) => { const yy = y + (i + 1) * ch; const wv = [...r.b, r.q, ...(sp.length > namen.length + 1 ? [r.soll] : [])];
          if (sp.length > namen.length + 1) { c.fillStyle = M.alpha(r.soll === r.q ? M.farbe('gut') : M.farbe('warn'), .18); L.rr(c, K.ix, yy + 1, cw * sp.length, ch - 2, 6); c.fill(); }
          wv.forEach((b, j) => { c.font = M.font(16, j === namen.length ? 700 : 500); c.fillStyle = j === namen.length ? (b ? EINS() : M.farbe('text')) : M.farbe('text'); c.fillText(r.stabil || j !== namen.length ? String(b) : '~', K.ix + j * cw + cw / 2, yy + ch / 2); }); });
        c.restore(); y += (zt.length + 1) * ch + 8; }
      if (A.f) { const b = M.knopf(c, K.ix, y + 6, K.ib, 50, '✓ Schaltung prüfen'); ziele.push({ ...b, fn: pruefeAufgabe }); y += 70;
        if (aufgErg) { c.font = M.schrift('status'); c.fillStyle = M.farbe(aufgErg.ok ? 'gut' : 'warn'); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; M.umbruch(c, aufgErg.t, K.ix, y + 8, K.ib, 20); } }
      else { c.font = M.schrift('erklaerung'); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; M.umbruch(c, 'Wähle rechts in der Bedienung eine Aufgabe. Baustein zurück in die Kiste ziehen = entfernen.', K.ix, y + 14, K.ib, 20); } };
    const buchseBei = (x, y, r = 24, B = bk) => { let best = null, bd = r; for (const m of B.mods) for (const b of buchsenVon(m)) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } } return best; };
    const modulBei = (x, y, B = bk) => { for (let i = B.mods.length - 1; i >= 0; i--) { const m = B.mods[i], [w, hh] = MASS[m.typ]; if (Math.abs(x - m.x) < w / 2 && Math.abs(y - m.y) < hh / 2) return m; } return null; };
    const verbinde = (b1, b2) => { const aus = b1.art === 'aus' ? b1 : b2, e = b1.art === 'aus' ? b2 : b1; if (aus.art !== 'aus' || e.art !== 'ein' || aus.m === e.m) return false;
      bk.kabel = bk.kabel.filter(k => !(k.nach === e.m.id && k.i === e.i)); bk.kabel.push({ von: aus.m.id, nach: e.m.id, i: e.i, farbe: LABORKABEL[bk.fnr++ % LABORKABEL.length] }); aufgErg = null; return true; };

    // ---------- Halbaddierer (fest aufgebaut) ----------
    const ha = { mods: [], kabel: [], nid: 1 };
    { const a = neuesModul('ein', 120, 220, ha), b = neuesModul('ein', 120, 520, ha), x = neuesModul('xor', 400, 220, ha), u = neuesModul('und', 400, 520, ha), s = neuesModul('aus', 640, 220, ha), ue = neuesModul('aus', 640, 520, ha);
      s.name = 'S'; ue.name = 'Ü';
      ha.kabel.push({ von: a.id, nach: x.id, i: 0, farbe: '#d9a40b' }, { von: b.id, nach: x.id, i: 1, farbe: '#2563eb' }, { von: a.id, nach: u.id, i: 0, farbe: '#d9a40b' }, { von: b.id, nach: u.id, i: 1, farbe: '#2563eb' }, { von: x.id, nach: s.id, i: 0, farbe: '#16a34a' }, { von: u.id, nach: ue.id, i: 0, farbe: '#7c3aed' }); }
    const zeichneHalbaddierer = () => { const A = ha.mods[0], B = ha.mods[1]; A.an = ein.ha.A; B.an = ein.ha.B; const R = auswerten(ha); gesehen.ha.add(zeile('ha'));
      malBrett(ha, R);
      ha.mods.filter(m => m.typ === 'ein').forEach((m, i) => ziele.push({ cx: knopfVon(m)[0], cy: knopfVon(m)[1], r: 34, fn: () => { ein.ha[i ? 'B' : 'A'] ^= 1; } }));
      M.schild(c, 'Summe S', 640, 300, { al: 'center' }); M.schild(c, 'Übertrag Ü', 640, 600, { al: 'center' });
      const S = R.val.get(ha.mods[4].id), U = R.val.get(ha.mods[5].id);
      M.status(c, `A = ${ein.ha.A} · B = ${ein.ha.B}   →   Ü = ${U} · S = ${S}`, 'Tippe auf die Taster A und B. Rote Leuchtdioden zeigen, welche Ausgänge 1 sind.');
      // Dualzahl
      // Rechnung: Eingänge als Summanden, Ausgänge Ü und S nebeneinander als zweistellige Zahl gelesen
      const D = M.karte(c, 715, 520, 525, 236, { titel: 'Ausgänge als Zahl gelesen', farbe: 'tec' }), yz = D.iy + 54;
      c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.font = M.font(44, 700); c.fillStyle = M.farbe('text');
      const zx = [D.ix + 30, D.ix + 80, D.ix + 130, D.ix + 180, D.ix + 240, D.ix + 290]; [String(ein.ha.A), '+', String(ein.ha.B), '='].forEach((s, i) => c.fillText(s, zx[i], yz));
      c.fillStyle = M.fach(); c.fillText(String(U), zx[4], yz); c.fillText(String(S), zx[5], yz);
      c.strokeStyle = M.alpha(M.fach(), .6); c.lineWidth = 1.5; L.rr(c, zx[4] - 30, yz - 46, 110, 60, 10); c.stroke();
      M.text(c, 'Ü', zx[4], yz + 34, { stufe: 'schild', al: 'center' }); M.text(c, 'S', zx[5], yz + 34, { stufe: 'schild', al: 'center' });
      M.text(c, 'Stellenwerte im Zweiersystem: linke Stelle 2, rechte Stelle 1.', D.ix, yz + 76, { stufe: 'erklaerung' });
      tabellenKarte('ha', 715, 14, 525, 494, 'Ü = Übertrag (Lampe Ü), S = Summe (Lampe S). Probiere alle Stellungen von A und B aus und trage beide Ausgänge ein.'); };

    // ================= Alltag =================
    const alltag = { presse: { A: 0, B: 0, hub: 0 }, alarm: { A: 0, B: 0 }, treppe: { A: 0, B: 0 }, wahl: {}, falsch: {} };
    const szPresse = (w, hh, ox, oy) => { const P = alltag.presse, dk = L.dunkel(), Q = P.A & P.B;
      let g = c.createLinearGradient(0, 0, 0, hh * .82); g.addColorStop(0, dk ? '#39414c' : '#e7eaed'); g.addColorStop(1, dk ? '#2b313a' : '#d2d7dc'); c.fillStyle = g; c.fillRect(0, 0, w, hh * .82); /* Hallenwand */
      c.fillStyle = dk ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; for (let x = 0; x < w; x += 80) c.fillRect(x, 0, 2, hh * .82); /* Wandpaneele */
      g = c.createLinearGradient(0, hh * .82, 0, hh); g.addColorStop(0, dk ? '#5b616a' : '#a6abb1'); g.addColorStop(1, dk ? '#3d4249' : '#868b92'); c.fillStyle = g; c.fillRect(0, hh * .82, w, hh * .18); /* Hallenboden */
      for (let x = 150; x < 392; x += 16) { c.fillStyle = (x / 16) % 2 ? '#facc15' : '#111827'; c.beginPath(); c.moveTo(x, hh * .955); c.lineTo(x + 16, hh * .955); c.lineTo(x + 10, hh * .975); c.lineTo(x - 6, hh * .975); c.closePath(); c.fill(); } /* Bodenmarkierung Gefahrenbereich */
      const FR = ['#d4d9de', '#aeb6be', '#858e98'], fr = (x0, y0, b, h2) => { c.fillStyle = PG.verlauf(c, x0, 0, x0 + b, 0, FR); c.fillRect(x0, y0, b, h2); c.strokeStyle = 'rgba(30,41,59,.55)'; c.lineWidth = 1; c.strokeRect(x0, y0, b, h2); };
      // Hydraulikaggregat hinten rechts
      c.fillStyle = PG.verlauf(c, 0, 250, 0, 370, ['#4b6b8a', '#2f4a63']); c.fillRect(352, 250, 44, 120); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(352, 250, 44, 120);
      PG.stab(c, 358, 228, 30, 24, ['#5b6470', '#9aa4b0', '#4b5563'], true); /* Elektromotor */
      // Maschinenfuß und C-Gestell
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(268, 372, 110, 9, 0, 0, 7); c.fill();
      fr(178, 354, 180, 18);
      fr(294, 60, 58, 296); /* Ständer */
      fr(196, 54, 160, 84); /* Oberteil (Kopf) */
      fr(190, 296, 162, 58); /* Tisch / Unterteil */
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(294, 138, 8, 158); /* Schatten innen */
      c.fillStyle = '#facc15'; c.fillRect(196, 128, 98, 6); c.fillStyle = '#111827'; for (let x = 196; x < 294; x += 14) { c.beginPath(); c.moveTo(x, 134); c.lineTo(x + 7, 128); c.lineTo(x + 12, 128); c.lineTo(x + 5, 134); c.closePath(); c.fill(); } /* Warnmarkierung an der Quetschkante */
      c.fillStyle = 'rgba(15,23,42,.75)'; c.font = M.font(13, 700); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('100 kN', 324, 104);
      // Hydraulikzylinder und Stößel
      PG.stab(c, 218, 20, 52, 36, PG.STAHL); c.strokeStyle = 'rgba(30,41,59,.5)'; c.strokeRect(218, 20, 52, 36); PG.stab(c, 214, 16, 60, 8, PG.EISEN);
      c.strokeStyle = '#111827'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(270, 30); c.bezierCurveTo(330, 24, 380, 120, 374, 228); c.stroke(); c.strokeStyle = '#374151'; c.lineWidth = 3; c.stroke(); /* Hydraulikschlauch */
      const hub = P.hub, ue = 138 + 50 + hub * 74; /* Unterkante des Oberwerkzeugs */
      PG.stab(c, 232, 138, 24, ue - 26 - 138, ['#6b7280', '#e5e7eb', '#ffffff', '#cbd5e1', '#6b7280']); /* verchromte Kolbenstange */
      c.fillStyle = PG.verlauf(c, 0, ue - 26, 0, ue, ['#9ca3af', '#4b5563', '#1f2937']); c.fillRect(214, ue - 26, 60, 26); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(214, ue - 26, 60, 26); /* Oberwerkzeug */
      c.fillStyle = PG.verlauf(c, 0, 270, 0, 296, ['#9ca3af', '#4b5563', '#1f2937']); c.fillRect(212, 270, 64, 26); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(212, 270, 64, 26); /* Unterwerkzeug */
      c.fillStyle = PG.verlauf(c, 0, 265, 0, 270, PG.ALU); c.fillRect(204, 265, 80, 5); c.strokeStyle = "rgba(30,41,59,.5)"; c.lineWidth = 1; c.strokeRect(204, 265, 80, 5); /* Blechteil auf dem Unterwerkzeug */
      // Zweihand-Bedienpult auf Säule
      PG.stab(c, 88, 252, 14, 140, PG.STAHL); c.fillStyle = PG.verlauf(c, 0, 388, 0, 398, ['#6b7280', '#374151']); L.rr(c, 52, 388, 86, 10, 3); c.fill();
      c.fillStyle = PG.verlauf(c, 0, 186, 0, 196, ['#fde68a', '#eab308']); c.beginPath(); c.moveTo(26, 196); c.lineTo(38, 182); c.lineTo(152, 182); c.lineTo(164, 196); c.closePath(); c.fill(); /* Pultoberseite */
      c.fillStyle = PG.verlauf(c, 0, 196, 0, 254, ['#facc15', '#eab308', '#a16207']); L.rr(c, 26, 196, 138, 58, 4); c.fill(); c.strokeStyle = 'rgba(66,32,6,.6)'; c.lineWidth = 1; c.stroke();
      const knopf = (x, y, an) => { c.fillStyle = PG.verlauf(c, 0, y - 15, 0, y + 15, ['#fef08a', '#ca8a04', '#713f12']); c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); /* Schutzkragen */
        c.fillStyle = '#111827'; c.beginPath(); c.arc(x, y, 11.5, 0, 7); c.fill(); const r = an ? 8.5 : 10, g2 = c.createRadialGradient(x - 3, y - 3 + (an ? 1 : -1), 1, x, y, r); g2.addColorStop(0, '#6b7280'); g2.addColorStop(1, '#030712'); c.fillStyle = g2; c.beginPath(); c.arc(x, y + (an ? 1 : -1), r, 0, 7); c.fill(); };
      knopf(52, 222, P.A); knopf(138, 222, P.B);
      c.fillStyle = '#facc15'; c.beginPath(); c.arc(95, 220, 17, 0, 7); c.fill(); c.strokeStyle = '#854d0e'; c.lineWidth = 1; c.stroke(); PG.kugel(c, 95, 218, 12, '#fca5a5', '#991b1b'); /* NOT-HALT-Pilztaster */
      c.fillStyle = '#111827'; c.font = M.font(13, 800); c.textAlign = 'center'; c.fillText('A', 52, 250); c.fillText('B', 138, 250);
      ziele.push({ cx: ox + 52, cy: oy + 222, r: 30, fn: () => { P.A ^= 1; } }, { cx: ox + 138, cy: oy + 222, r: 30, fn: () => { P.B ^= 1; } });
      M.beschriftung(c, "Zweihand-Bedienpult", 34, 188, 16, 120, { leicht: true, al: "left" }); M.beschriftung(c, "NOT-HALT", 95, 207, 125, 152, { leicht: true, al: "center" });
      M.beschriftung(c, 'Stößel mit Werkzeug', 214, ue - 13, 140, 300, { leicht: true, al: 'center' }); M.beschriftung(c, "Hydraulikzylinder", 219, 44, 120, 76, { leicht: true, al: "center" });
      return Q; };
    const szAlarm = (w, hh, ox, oy) => { const P = alltag.alarm, dk = L.dunkel(), Q = P.A | P.B;
      M.landschaft(c, w, hh, { horizont: .9, boden: 'wiese', huegel: false });
      // Hausfassade (Putz) mit Dachüberstand und Sockel
      let g = c.createLinearGradient(30, 0, 370, 0); g.addColorStop(0, dk ? '#8f8676' : '#efe5d4'); g.addColorStop(1, dk ? '#6f685c' : '#d8ccb7'); c.fillStyle = g; c.fillRect(30, 70, 340, 340);
      const zf = L.zufall(17); for (let i = 0; i < 900; i++) { c.fillStyle = zf() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.08)'; c.fillRect(30 + zf() * 340, 70 + zf() * 340, 1.6, 1.6); } /* Putzkörnung */
      c.fillStyle = PG.verlauf(c, 0, 46, 0, 76, ['#7c2d12', '#5a210e', '#3b1509']); c.beginPath(); c.moveTo(14, 76); c.lineTo(386, 76); c.lineTo(374, 46); c.lineTo(26, 46); c.closePath(); c.fill(); /* Dachrand mit Ziegeln */
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let x = 30; x < 380; x += 14) { c.beginPath(); c.moveTo(x, 47); c.lineTo(x - 4, 75); c.stroke(); }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(30, 76, 340, 8);
      c.fillStyle = PG.verlauf(c, 0, 392, 0, 412, ['#9ca3af', '#6b7280']); c.fillRect(26, 392, 348, 20); /* Sockel */
      // Fenster (Kunststoffrahmen weiß), Magnetkontakt A oben rechts
      const fx = 62, fy = 150, fw = 130, fh = 150;
      c.fillStyle = '#f8fafc'; c.fillRect(fx - 6, fy - 6, fw + 12, fh + 12); c.strokeStyle = 'rgba(30,41,59,.35)'; c.strokeRect(fx - 6, fy - 6, fw + 12, fh + 12);
      if (P.A) { c.fillStyle = dk ? '#151a22' : '#3a3530'; c.fillRect(fx, fy, fw, fh); c.fillStyle = 'rgba(255,220,160,.08)'; c.fillRect(fx, fy + fh * .5, fw, fh * .5); /* dunkler Raum */
        c.fillStyle = '#f1f5f9'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 52, fy + 14); c.lineTo(fx + 52, fy + fh - 14); c.lineTo(fx, fy + fh); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,41,59,.4)'; c.stroke(); /* Flügel nach innen geöffnet */
        c.fillStyle = PG.verlauf(c, fx, 0, fx + 46, 0, ['rgba(147,197,253,.55)', 'rgba(203,213,225,.35)']); c.beginPath(); c.moveTo(fx + 7, fy + 9); c.lineTo(fx + 45, fy + 20); c.lineTo(fx + 45, fy + fh - 20); c.lineTo(fx + 7, fy + fh - 9); c.closePath(); c.fill();
        c.fillStyle = '#e2e8f0'; c.fillRect(fx + 44, fy + 22, 6, 12); /* Magnet am Flügel */ }
      else { c.fillStyle = '#f1f5f9'; c.fillRect(fx, fy, fw, fh); g = c.createLinearGradient(fx, fy, fx + fw, fy + fh); g.addColorStop(0, dk ? '#4b6584' : '#c7dcef'); g.addColorStop(.5, dk ? '#22344a' : '#90b4d6'); g.addColorStop(1, dk ? '#162232' : '#6d93b8'); c.fillStyle = g; c.fillRect(fx + 9, fy + 9, fw - 18, fh - 18);
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(fx + 20, fy + 9); c.lineTo(fx + 50, fy + 9); c.lineTo(fx + 9, fy + 60); c.lineTo(fx + 9, fy + 34); c.closePath(); c.fill();
        c.fillStyle = '#cbd5e1'; c.fillRect(fx + fw - 20, fy + fh * .45, 6, 22); /* Griff */ c.fillStyle = '#e2e8f0'; c.fillRect(fx + fw - 18, fy + 2, 12, 6); }
      c.fillStyle = '#ffffff'; c.fillRect(fx + fw - 18, fy - 6, 14, 6); c.strokeStyle = 'rgba(30,41,59,.5)'; c.strokeRect(fx + fw - 18, fy - 6, 14, 6); /* Reedkontakt am Rahmen */
      c.fillStyle = PG.verlauf(c, 0, fy + fh + 6, 0, fy + fh + 14, ['#d1d5db', '#6b7280']); c.fillRect(fx - 12, fy + fh + 6, fw + 24, 8); /* Fensterbank */
      // Haustür (Holz), Magnetkontakt B
      const tx = 248, ty = 222, tw = 94, th = 170;
      c.fillStyle = '#e5e7eb'; c.fillRect(tx - 6, ty - 6, tw + 12, th + 6);
      if (P.B) { c.fillStyle = dk ? '#121620' : '#2f2b27'; c.fillRect(tx, ty, tw, th); c.fillStyle = 'rgba(255,220,160,.07)'; c.fillRect(tx, ty + th * .6, tw, th * .4);
        c.fillStyle = PG.verlauf(c, tx, 0, tx + 34, 0, ['#7c4a24', '#5b3418']); c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 34, ty + 12); c.lineTo(tx + 34, ty + th - 6); c.lineTo(tx, ty + th); c.closePath(); c.fill(); }
      else { c.fillStyle = PG.verlauf(c, tx, 0, tx + tw, 0, ['#8b5a2b', '#a86b35', '#7a4a20']); c.fillRect(tx, ty, tw, th); c.strokeStyle = 'rgba(60,30,10,.55)'; c.lineWidth = 1.5; c.strokeRect(tx + 12, ty + 14, tw - 24, 60); c.strokeRect(tx + 12, ty + 90, tw - 24, 66);
        c.fillStyle = 'rgba(191,219,254,.5)'; c.fillRect(tx + 18, ty + 20, tw - 36, 48); PG.stab(c, tx + tw - 22, ty + 92, 14, 4, PG.STAHL, true); }
      c.fillStyle = '#ffffff'; c.fillRect(tx + tw - 22, ty - 6, 14, 6); c.strokeStyle = 'rgba(30,41,59,.5)'; c.lineWidth = 1; c.strokeRect(tx + tw - 22, ty - 6, 14, 6);
      // Außensirene mit Blitzleuchte
      const sx = 300, sy = 104; c.fillStyle = PG.verlauf(c, 0, sy, 0, sy + 54, ['#ffffff', '#d1d5db']); L.rr(c, sx - 30, sy, 60, 54, 6); c.fill(); c.strokeStyle = 'rgba(30,41,59,.45)'; c.stroke();
      c.strokeStyle = 'rgba(30,41,59,.3)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(sx - 20, sy + 26 + i * 5); c.lineTo(sx + 20, sy + 26 + i * 5); c.stroke(); }
      const blink = Q && (zeit * 3) % 1 < .5; if (blink) M.leuchten(c, sx, sy + 10, 70, [255, 110, 40], .9);
      c.fillStyle = blink ? '#fb923c' : '#c2410c'; c.beginPath(); c.ellipse(sx, sy + 12, 22, 9, 0, PI, 0); c.lineTo(sx + 22, sy + 16); c.lineTo(sx - 22, sy + 16); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(sx - 14, sy + 6, 10, 3);
      if (Q) { c.strokeStyle = M.alpha('#fb923c', .8); c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const r = 14 + ((zeit * 40 + i * 14) % 42); c.globalAlpha = 1 - r / 56; c.beginPath(); c.arc(sx + 30, sy + 32, r, -.6, .6); c.stroke(); } c.globalAlpha = 1; }
      ziele.push({ x: ox + fx - 6, y: oy + fy - 6, w: fw + 12, h: fh + 12, fn: () => { P.A ^= 1; } }, { x: ox + tx - 6, y: oy + ty - 6, w: tw + 12, h: th + 6, fn: () => { P.B ^= 1; } });
      M.beschriftung(c, "Magnetkontakt A", fx + fw - 11, fy - 3, 110, 118, { leicht: true, al: "center" }); M.beschriftung(c, "Magnetkontakt B", tx + tw - 15, ty - 3, 232, 202, { leicht: true, al: "right" });
      M.beschriftung(c, "Sirene mit Blitzleuchte", sx, sy + 54, sx, 172, { leicht: true, al: "center" });
      return Q; };
    const szTreppe = (w, hh, ox, oy) => { const P = alltag.treppe, dk = L.dunkel(), Q = P.A ^ P.B;
      let g = c.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, dk ? '#4a4640' : '#efe9df'); g.addColorStop(1, dk ? '#3a3732' : '#ddd5c8'); c.fillStyle = g; c.fillRect(0, 0, w, hh); /* Treppenhauswand */
      const beton = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = PG.verlauf(c, 0, 0, 0, hh, dk ? ['#8a8783', '#6f6c68'] : ['#bdb8b1', '#a19c95']); c.fill(); c.strokeStyle = 'rgba(30,30,30,.55)'; c.lineWidth = 1.2; c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let x = -hh; x < w; x += 9) { c.beginPath(); c.moveTo(x, hh); c.lineTo(x + hh, 0); c.stroke(); } c.restore(); }; /* Beton im Schnitt (Schraffur) */
      beton([[0, 0], [w, 0], [w, 18], [0, 18]]); /* Decke */
      beton([[0, 410], [w, 410], [w, hh], [0, hh]]); /* Fußboden EG */
      beton([[256, 236], [w, 236], [w, 256], [256, 256]]); /* Geschossdecke OG */
      const n = 10, sx0 = 70, sy0 = 410, st = (410 - 236) / n, au = 18.6, tr2 = [[sx0, sy0]];
      for (let i = 0; i < n; i++) { tr2.push([sx0 + i * au, sy0 - (i + 1) * st]); tr2.push([sx0 + (i + 1) * au, sy0 - (i + 1) * st]); }
      beton([...tr2, [256, 256], [sx0 + 40, 410]]); /* Treppenlauf mit Stufen */
      c.strokeStyle = dk ? '#cbd5e1' : '#374151'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx0 + 6, sy0 - 92); c.lineTo(256, 236 - 92); c.lineTo(w, 236 - 92); c.stroke(); /* Handlauf */
      c.lineWidth = 2; for (let i = 0; i <= n; i += 2) { const x = sx0 + 6 + i * au, y = sy0 - i * st; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y - 92 + 2); c.stroke(); }
      // Deckenleuchte
      const lx = 236, ly = 18; if (Q) { const lg = c.createRadialGradient(lx, ly + 20, 10, lx, ly + 20, 330); lg.addColorStop(0, 'rgba(255,236,170,.5)'); lg.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = lg; c.fillRect(0, 0, w, hh); }
      else if (dk) { c.fillStyle = 'rgba(5,8,16,.35)'; c.fillRect(0, 0, w, hh); }
      c.fillStyle = PG.verlauf(c, 0, ly, 0, ly + 24, Q ? ['#fffdf2', '#fde68a'] : ['#f1f5f9', '#cbd5e1']); c.beginPath(); c.ellipse(lx, ly, 34, 24, 0, 0, PI); c.fill(); c.strokeStyle = 'rgba(30,41,59,.35)'; c.lineWidth = 1; c.stroke();
      if (Q) M.leuchten(c, lx, ly + 14, 60, [255, 230, 150], .7);
      // Lichtschalter (Wechselschalter, Wippe)
      const sch = (x, y, st2, nm) => { c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, x - 19, y - 17, 40, 40, 5); c.fill(); c.fillStyle = PG.verlauf(c, 0, y - 20, 0, y + 20, ['#ffffff', '#e2e8f0']); L.rr(c, x - 20, y - 20, 40, 40, 5); c.fill(); c.strokeStyle = 'rgba(30,41,59,.4)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = PG.verlauf(c, 0, y - 13, 0, y + 13, st2 ? ['#cbd5e1', '#f8fafc', '#ffffff'] : ['#ffffff', '#f8fafc', '#cbd5e1']); L.rr(c, x - 13, y - 13, 26, 26, 3); c.fill(); c.strokeStyle = 'rgba(30,41,59,.35)'; c.stroke();
        c.strokeStyle = 'rgba(30,41,59,.3)'; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.stroke(); c.fillStyle = 'rgba(30,41,59,.55)'; c.fillRect(x - 4, st2 ? y - 9 : y + 6, 8, 2.5); /* Wippe: oben bzw. unten eingedrückt */
        c.fillStyle = dk ? '#e5e7eb' : '#111827'; c.font = M.font(14, 800); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(nm, x, y + 38); };
      sch(36, 320, P.A, 'A'); sch(350, 160, P.B, 'B');
      ziele.push({ cx: ox + 36, cy: oy + 320, r: 34, fn: () => { P.A ^= 1; } }, { cx: ox + 350, cy: oy + 160, r: 34, fn: () => { P.B ^= 1; } });
      M.beschriftung(c, 'Deckenleuchte Q', lx + 30, ly + 14, 300, 56, { leicht: true, al: 'center' }); M.text(c, 'Erdgeschoss', 330, 400, { stufe: 'leicht', al: 'center', halo: true }); M.text(c, 'Obergeschoss', 330, 226, { stufe: 'leicht', al: 'center', halo: true });
      return Q; };
    const zeichneAlltag = () => { const sz = [['presse', 'Zweihandsteuerung einer Presse', szPresse, 'A, B: linker und rechter Taster (1 = gedrückt)', 'Q: Stößel fährt nach unten (1)'],
        ['alarm', 'Alarmanlage am Haus', szAlarm, 'A: Fenster, B: Tür (1 = geöffnet)', 'Q: Sirene und Blitzleuchte an (1)'],
        ['treppe', 'Licht im Treppenhaus', szTreppe, "A: unten, B: oben (1 = Wippe oben)", 'Q: Lampe leuchtet (1)']];
      sz.forEach(([key, titel, fn, z1, z2], i) => { const x = 14 + i * 411, w = 400, y = 14, hh = 440; let Q = 0;
        M.bildfeld(c, x, y, w, hh, () => { c.save(); c.translate(x, y); Q = fn(w, hh, x, y); c.restore(); }, { titel });
        const P = alltag[key], K = M.karte(c, x, 466, w, 290, { titel: 'Welche Verknüpfung?', farbe: alltag.wahl[key] === ALLTAG[key] ? 'gut' : 'tec' });
        M.text(c, z1, K.ix, K.iy + 2, { stufe: 'erklaerung' }); M.text(c, z2, K.ix, K.iy + 24, { stufe: 'erklaerung' });
        M.text(c, `A = ${P.A} · B = ${P.B}  →  Q = ${Q}`, K.ix, K.iy + 56, { stufe: 'status' });
        const ok = alltag.wahl[key] === ALLTAG[key]; logikSymbol(x + w - 140, K.iy + 104, ok ? ALLTAG[key] : 'und', { werte: [P.A, P.B], q: Q, frage: !ok, gr: .9 });
        if (!ok && alltag.falsch[key]) M.text(c, `„${GATTER[alltag.falsch[key]].zeichen}“ passt nicht – probiere alle Stellungen aus.`, K.ix, K.iy + 92, { stufe: 'hinweis', farbe: 'warn' });
        if (ok) M.text(c, `Richtig: ${GATTER[ALLTAG[key]].name}`, K.ix, K.iy + 92, { stufe: 'status', farbe: 'gut' });
        ['und', 'oder', 'xor', 'nicht'].forEach((g2, j) => { const b = M.knopf(c, K.ix + j * 86, 690, 78, 54, GATTER[g2].zeichen, { aktiv: alltag.wahl[key] === g2 }); ziele.push({ ...b, fn: () => { if (g2 === ALLTAG[key]) { alltag.wahl[key] = g2; alltag.falsch[key] = null; } else { alltag.falsch[key] = g2; alltag.wahl[key] = null; } } }); }); });
      if (alltag.presse.A & alltag.presse.B) alltag.presse.hub = Math.min(1, alltag.presse.hub + dtJetzt * .9); else alltag.presse.hub = Math.max(0, alltag.presse.hub - dtJetzt * 1.6); };

    // ================= Quiz =================
    let qOrd = [], qNr = 0, qRichtig = 0, qAntw = null, qFehl = [], qGeloest = 0, qErster = true;
    const quizNeu = () => { const z = L.zufall(Math.floor(Math.random() * 1e6)); qOrd = QUIZ.map((q, i) => [z(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); qNr = 0; qRichtig = 0; qAntw = null; qFehl = []; qGeloest = 0; qErster = true; };
    quizNeu();
    const naechste = () => { if (!qAntw) return; qNr++; qAntw = null; qFehl = []; qErster = true; };
    const zeichneQuiz = () => { const fertig = qNr >= QUIZ.length, q = fertig ? null : QUIZ[qOrd[qNr]];
      M.status(c, `Quiz: Frage ${Math.min(qNr + 1, QUIZ.length)} von ${QUIZ.length} · beim ersten Versuch richtig: ${qRichtig}`, 'Welche Verknüpfung steckt dahinter? Tippe auf das passende Logiksymbol.');
      const K = M.karte(c, 40, 56, 1170, 150, { titel: fertig ? 'Geschafft!' : 'Situation', text: fertig ? `Alle ${QUIZ.length} Situationen zugeordnet. Beim ersten Versuch richtig: ${qRichtig} von ${QUIZ.length}.` : q[0], farbe: 'tec' }); void K;
      ['und', 'oder', 'nicht', 'xor'].forEach((g2, i) => { const x = 40 + i * 297, y = 226, w = 280, hh = 330, richtig = !fertig && g2 === q[1], falsch = qFehl.includes(g2), zeig = qAntw && richtig;
        M.karte(c, x, y, w, hh, { titel: GATTER[g2].name, farbe: zeig ? 'gut' : falsch ? 'warn' : 'tec', aktiv: zeig || falsch });
        logikSymbol(x + w / 2 - 6, y + 170, g2, { gr: 1.4 });
        if (zeig) M.text(c, '✓ richtig', x + w / 2, y + hh - 24, { stufe: 'status', al: 'center', farbe: 'gut' }); else if (falsch) M.text(c, '✗ passt nicht', x + w / 2, y + hh - 24, { stufe: 'status', al: 'center', farbe: 'warn' });
        if (!fertig) ziele.push({ x, y, w, h: hh, fn: () => { if (qAntw) return; if (g2 === q[1]) { qAntw = g2; if (qErster) qRichtig++; qGeloest++; } else { if (!qFehl.includes(g2)) qFehl.push(g2); qErster = false; if (qFehl.length >= 2) { qAntw = q[1]; qGeloest++; } } } }); });
      if (qAntw && !fertig) { const b = M.knopf(c, 1010, 600, 200, 56, 'Nächste Frage ▶', { aktiv: true }); ziele.push({ ...b, fn: naechste }); }
      if (fertig) { const b = M.knopf(c, 1010, 600, 200, 56, '↺ Neues Quiz', { aktiv: true }); ziele.push({ ...b, fn: quizNeu }); }
      M.text(c, 'Tipp: Nach zwei Fehlversuchen wird die richtige Lösung grün angezeigt.', 40, 640, { stufe: 'hinweis' }); };

    // ================= Hauptschleife =================
    let dtJetzt = 0;
    v.loop(dt => { zeit += dt; dtJetzt = dt; if (meldung && (meldung.z -= dt) <= 0) meldung = null;
      const W = C.w, H = C.h; c.clearRect(0, 0, W, H);
      M.platte(c, W, H, 'glatt', { kante: true }); /* Aufbauplatte (Bühnentyp T2) wie im Stromkreis-Baukasten */
      const u = Math.min(W / RW, H / RH); tr.u = u; tr.ox = (W - RW * u) / 2; tr.oy = (H - RH * u) / 2;
      ziele = []; c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      if (GATTER[ansicht]) zeichneGatter(ansicht); else if (ansicht === 'baukasten') zeichneBaukasten(); else if (ansicht === 'alltag') zeichneAlltag(); else if (ansicht === 'ha') zeichneHalbaddierer(); else zeichneQuiz();
      if (meldung) M.schild(c, meldung.t, RW / 2, RH - 30, { al: 'center', farbe: 'warn' });
      c.restore(); });
    const ref = p => ({ x: (p.x - tr.ox) / tr.u, y: (p.y - tr.oy) / tr.u });
    const trifft = (z, p) => z.r ? Math.hypot(p.x - z.cx, p.y - z.cy) <= z.r : p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h;
    v.zeiger(C.cv, {
      down(p0) { const p = ref(p0);
        if (ansicht === 'baukasten') {
          const b = buchseBei(p.x, p.y, 24); if (b) { zieh = { kabel: b, x: p.x, y: p.y, bewegt: false }; return; }
          for (let i = ziele.length - 1; i >= 0; i--) if (trifft(ziele[i], p)) { ziele[i].fn(); aufgErg = aufgErg && aufgErg.zeilen ? null : aufgErg; v.aktualisiere(); return; }
          if (p.x >= KX && p.x <= KX + KW) { const i = KISTE.findIndex((t, j) => { const f = kisteFeld(j); return p.y >= f.y && p.y <= f.y + f.h; }); if (i >= 0) { const m = neuesModul(KISTE[i], p.x, p.y); if (m) zieh = { mod: m, dx: 0, dy: 0, neu: true }; } return; }
          const m = modulBei(p.x, p.y); if (m) { zieh = { mod: m, dx: m.x - p.x, dy: m.y - p.y }; bk.mods.splice(bk.mods.indexOf(m), 1); bk.mods.push(m); }
          return; }
        for (let i = ziele.length - 1; i >= 0; i--) if (trifft(ziele[i], p)) { ziele[i].fn(); v.aktualisiere(); return; } },
      move(p0) { if (!zieh) return; const p = ref(p0);
        if (zieh.kabel) { zieh.x = p.x; zieh.y = p.y; if (Math.hypot(p.x - zieh.kabel.x, p.y - zieh.kabel.y) > 12) zieh.bewegt = true; }
        if (zieh.mod) { const [w, hh] = MASS[zieh.mod.typ]; zieh.mod.x = L.clamp(p.x + zieh.dx, KX + w / 2, BX1 - w / 2); zieh.mod.y = L.clamp(p.y + zieh.dy, 66 + hh / 2, RH - 8 - hh / 2); } },
      up(p0) { if (!zieh) return; const p = ref(p0);
        if (zieh.kabel) { const a = zieh.kabel, b = buchseBei(p.x, p.y, 30);
          if (b && b !== a && zieh.bewegt) { if (!verbinde(a, b)) meldung = { t: b.art === a.art ? 'Immer einen Ausgang (rot) mit einem Eingang (schwarz) verbinden.' : 'Ein Baustein kann nicht mit sich selbst verbunden werden.', z: 3 }; }
          else if (!zieh.bewegt && a.art === 'ein') { const vor = bk.kabel.length; bk.kabel = bk.kabel.filter(k => !(k.nach === a.m.id && k.i === a.i)); if (bk.kabel.length !== vor) aufgErg = null; } }
        if (zieh.mod) { const m = zieh.mod; if (p.x < KX + KW) { bk.mods = bk.mods.filter(q => q !== m); bk.kabel = bk.kabel.filter(k => k.von !== m.id && k.nach !== m.id); aufgErg = null; }
          else m.x = Math.max(m.x, BX0 + MASS[m.typ][0] / 2); }
        zieh = null; v.aktualisiere(); } });

    // ================= Bedienung =================
    const ANSICHTEN = [['und', 'UND · Reihe'], ['oder', 'ODER · parallel'], ['nicht', 'NICHT · Öffner'], ['xor', 'XOR · Wechselschaltung'], ['baukasten', '🧩 Baukasten'], ['alltag', '🏭 Alltag'], ['ha', '⭐ Profi: Halbaddierer'], ['quiz', '❓ Quiz']];
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (GATTER[ansicht] || ansicht === 'ha') { const k = ansicht, E = ein[k];
        reg.append(h('div', { class: 'reihe' }, ...TAB[k].ein.map(n => v.knopf(k === 'xor' ? `${n} umlegen` : `${n} ${E[n] ? 'loslassen' : 'drücken'}`, () => { E[n] ^= 1; zeigeReg(); }))),
          h('div', { class: 'reihe' }, v.knopf('✓ Tabelle prüfen', () => { pruefeTabelle(k); }), v.knopf('↺ Tabelle leeren', () => { eintrag[k] = eintrag[k].map(z => z.map(() => '')); geprueft[k] = false; })),
          v.text(k === 'nicht' ? 'Ein Öffner ist in Ruhe geschlossen. Drückt man ihn, öffnet er den Stromkreis.' : k === 'xor' ? 'Der Umschalter verbindet den mittleren Anschluss entweder mit „1“ (oben) oder mit „0“ (unten). Genau so arbeitet ein Wechselschalter im Haus.' : k === 'ha' ? 'Zwei Gatter-Bausteine addieren zwei einstellige Dualzahlen. Die Stromversorgung der Bausteine (5 V) ist nicht gezeichnet.' : 'Ein Taster ist ein Schließer: Nur solange er gedrückt ist, ist der Kontakt geschlossen.')); }
      if (ansicht === 'baukasten') reg.append(v.titel('Aufgabe'), v.wahl(AUFG.map(a => [a.id, (aufgGeloest.has(a.id) ? '✓ ' : '') + a.titel]), aufgabe, w => { aufgabe = w; aufgErg = null; zeigeReg(); }),
        h('div', { class: 'reihe' }, v.knopf('✓ Schaltung prüfen', () => { pruefeAufgabe(); zeigeReg(); }), v.knopf('↺ Alles neu', () => { bkStart(); }), v.knopf('Kabel lösen', () => { bk.kabel = []; aufgErg = null; })),
        v.text('Bausteine aus der Kiste aufs Brett ziehen. Kabel von einer roten Ausgangsbuchse zu einer schwarzen Eingangsbuchse ziehen. Taster antippen = drücken/loslassen. Ein offener Eingang zählt als 0.'));
      if (ansicht === 'alltag') reg.append(v.text('Tippe in den Bildern auf die Taster, das Fenster, die Tür oder die Lichtschalter. Beobachte Q und ordne dann jedem Beispiel ein Logiksymbol zu.'),
        v.text('Mehr zur Wechselschaltung im Haus: Versuch „Elektroinstallation im Haus“.'));
      if (ansicht === 'quiz') reg.append(v.knopf('↺ Neues Quiz', () => { quizNeu(); }));
    };
    const wahlAnsicht = v.wahl(ANSICHTEN, ansicht, w => { ansicht = w; besucht.add(w); zieh = null; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), wahlAnsicht, v.titel('Bedienung'), reg,
      v.text('Weiterführend: Stromkreise selbst bauen im Versuch „Stromkreise bauen und messen“, Steuern mit Druckluft im Versuch „Pneumatik“.'));
    zeigeReg();

    v.schritte([
      { text: '<b>UND:</b> Probiere alle vier Stellungen der Taster A und B aus. Fülle die Wahrheitstabelle aus und prüfe sie.', ziel: 'Wahrheitstabelle UND richtig ausfüllen.', pruef: () => geloest.has('und') },
      { text: '<b>ODER:</b> Die Taster liegen jetzt parallel. Fülle auch hier die Tabelle aus. Was ist anders als bei UND?', ziel: 'Wahrheitstabelle ODER richtig ausfüllen.', pruef: () => geloest.has('oder') },
      { text: '<b>NICHT:</b> Ein Öffner steuert die Lampe. Wann leuchtet sie?', ziel: 'Wahrheitstabelle NICHT richtig ausfüllen.', pruef: () => geloest.has('nicht') },
      { text: '<b>XOR:</b> Lege die Umschalter der Wechselschaltung um und fülle die Tabelle aus. Wo kennst du diese Schaltung?', ziel: 'Wahrheitstabelle XOR richtig ausfüllen.', tipp: 'Treppenhaus oder langer Flur: Licht an beiden Enden schalten.', pruef: () => geloest.has('xor') },
      { text: '<b>Alltag:</b> Ordne der Presse, der Alarmanlage und dem Treppenhaus jeweils das passende Logiksymbol zu.', ziel: 'Alle drei Beispiele richtig zuordnen.', pruef: () => Object.keys(ALLTAG).every(k => alltag.wahl[k] === ALLTAG[k]) },
      { text: '<b>Baukasten:</b> Wähle eine Aufgabe (z. B. „Lampe aus bei A und B“) und baue die Schaltung mit Gatter-Bausteinen.', ziel: 'Eine Baukasten-Aufgabe richtig lösen.', tipp: 'Hinter einen UND-Baustein einen NICHT-Baustein schalten.', pruef: () => aufgGeloest.size > 0 },
      { text: '<b>Profi:</b> Untersuche den Halbaddierer. Fülle die Tabelle für Ü und S aus. Warum ergibt 1 + 1 hier „10“?', ziel: 'Tabelle des Halbaddierers richtig ausfüllen.', pruef: () => geloest.has('ha') },
      { text: '<b>Quiz:</b> Ordne alle Situationen einer Verknüpfung zu.', ziel: 'Alle Quizfragen beantworten.', pruef: () => qNr >= QUIZ.length }]);
    v.auswertung(() => [
      v.tabelle(['Verknüpfung', 'Logiksymbol', 'Q = 1, wenn …', 'mit Kontakten'], [['UND', '&', 'alle Eingänge 1 sind', 'Schließer in Reihe'], ['ODER', '≥1', 'mindestens ein Eingang 1 ist', 'Schließer parallel'], ['NICHT', '1 mit Kreis am Ausgang', 'der Eingang 0 ist', 'Öffner'], ['XOR (Exklusiv-ODER)', '=1', 'genau ein Eingang 1 ist', 'Wechselschaltung']]),
      v.tabelle(['A', 'B', 'UND', 'ODER', 'XOR', 'NICHT A'], [0, 1, 2, 3].map(r => { const [a, b] = bits(r, 2); return [a, b, a & b, a | b, a ^ b, 1 - a].map(String); })),
      v.merke('Wahrheitstabelle:', 'Sie zeigt für jede Stellung der Eingänge den Ausgang. Bei zwei Eingängen gibt es 2 · 2 = 4 Zeilen, bei drei Eingängen 8 Zeilen. 1 heißt „Signal an“ (gedrückt, leuchtet), 0 heißt „Signal aus“.'),
      v.merke('Kontakte und Gatter:', 'Reihenschaltung von Schließern = UND, Parallelschaltung = ODER, Öffner = NICHT. Gatter-Bausteine machen dasselbe elektronisch – man kann sie beliebig zusammenschalten, z. B. UND + NICHT = NAND.'),
      v.merke('Sicherheit:', 'Die Zweihandsteuerung (UND) zwingt beide Hände aus dem Gefahrenbereich der Presse. Lässt man einen Taster los, stoppt die Bewegung.'),
      v.merke('Halbaddierer:', 'S = A XOR B ist die Summenstelle, Ü = A UND B der Übertrag in die nächste Stelle. So rechnen Computer mit Dualzahlen: 1 + 1 = 10 (Dualzahl) = 2.')]);
    v.intern = { zustand: () => ({ ansicht, ein: JSON.parse(JSON.stringify(ein)), geloest: [...geloest], bk: { mods: bk.mods.length, kabel: bk.kabel.length }, aufgErg, alltag: JSON.parse(JSON.stringify(alltag)), qNr }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; besucht.add(o.ansicht); wahlAnsicht.setze(o.ansicht); }
        for (const k in TAB) if (o[k]) Object.assign(ein[k], o[k]);
        if (o.eintrag) for (const k in o.eintrag) eintrag[k] = o.eintrag[k];
        if (o.pruefe) pruefeTabelle(o.pruefe);
        if (o.alltag) for (const k in o.alltag) Object.assign(alltag[k], o.alltag[k]);
        if (o.aufgabe) { aufgabe = o.aufgabe; aufgErg = null; }
        if (o.bauNand) { bkStart(); const A = bk.mods[0], B = bk.mods[1], Q = bk.mods[2], u = neuesModul('und', 480, 340), n = neuesModul('nicht', 680, 340); verbinde(buchsenVon(A)[0], buchsenVon(u)[0]); verbinde(buchsenVon(B)[0], buchsenVon(u)[1]); verbinde(buchsenVon(u)[2], buchsenVon(n)[0]); verbinde(buchsenVon(n)[1], buchsenVon(Q)[0]); }
        if (o.pruefeAufgabe) pruefeAufgabe();
        if (o.bk) for (const [i, an] of o.bk.entries()) if (bk.mods[i]) bk.mods[i].an = an;
        if (o.quiz != null) { qAntw = o.quiz === 'weiter' ? qAntw : null; }
        zeigeReg(); } };
  }
});
})();
