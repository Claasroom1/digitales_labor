// Digitales Labor – Biologie 5: Natürliche Selektion, Genexpression (Proteinbiosynthese), Aktionspotential (Ionen-Blick), Membrantransport und Osmose
// Eigene Umsetzungen zu PhET-Themen: eigene Modelle, eigene Canvas-Zeichnungen (Verläufe, Glanz, Schatten), eigene Texte.
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, TAU = Math.PI * 2, M = L.mal; // M = gemeinsame Bausteine (Labor-Look)

// ---------- gemeinsame Hilfen ----------
const fnt = (px, gew = 400) => M.font(Math.max(12, Math.round(px)), gew); // eine Schriftfamilie, nichts unter 12 px
const fntK = (px, gew = 400) => M.font(Math.round(px), gew); // Aufschrift IN gezeichneten Teilchen/Diagrammen (Basen, Ionen, Codesonne): Größe folgt dem Objekt
// Textfarben, die mit dem Design wechseln (hell/dunkel)
const TX = () => M.farbe('text'), MU = () => M.farbe('muted'), GELB = () => M.hd('#a16207', '#fde68a');
const lerp = (a, b, t) => a + (b - a) * t;
const ease = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
const misch = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const umbrechen = (c, text, maxW) => { const zeilen = [];
  for (const absatz of String(text).split('\n')) { let s = '';
    for (const w of absatz.split(' ')) { const t = s ? s + ' ' + w : w; if (s && c.measureText(t).width > maxW) { zeilen.push(s); s = w; } else s = t; }
    zeilen.push(s); }
  return zeilen; };
// Infotafel (dunkel, mit Farbstreifen); liefert die Höhe
const tafel = (c, x, y, w, titel, text, farbe, fs) => { c.font = fnt(fs); const zl = umbrechen(c, text, w - fs * 2.2), hh = fs * 2.7 + zl.length * fs * 1.32 + fs * .5;
  M.karte(c, x, y, w, hh, { farbe: farbe || undefined, streifen: !!farbe }); // Karte nach Leitfaden (hell/dunkel automatisch)
  c.textAlign = 'left'; c.fillStyle = TX(); c.font = fnt(fs * 1.15, 700); c.fillText(titel, x + fs * 1.3, y + fs * 1.75);
  c.font = fnt(fs); c.fillStyle = MU(); zl.forEach((s, i) => c.fillText(s, x + fs * 1.3, y + fs * 3.05 + i * fs * 1.32)); return hh; };
// Beschriftungsschild (Pille); liefert {x0, w}
const schild = (c, x, y, text, farbe, fs, ausr = 'left') => { const b = M.schild(c, text, x, y, { farbe, al: ausr, k: Math.max(12, fs) / 14 }); return { x0: b.x, w: b.w }; }; // M.schild: Pille mit Rand in der Kategoriefarbe
const kugel = (c, x, y, r, innen, aussen) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, innen); g.addColorStop(1, aussen); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
// geschlossene, geglättete Kurve durch Punkte
const glatt = (c, P) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = P.length; c.beginPath(); c.moveTo(...m(P[n - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...m(p, P[(i + 1) % n]))); c.closePath(); };
// dunkles Kästchen mit Titel (für Diagramme im Bild)
const kasten = (c, x, y, w, hh, titel, fs) => { M.karte(c, x, y, w, hh, { streifen: false }); // Karte nach Leitfaden
  if (titel) { c.fillStyle = TX(); c.font = fnt(fs, 700); c.textAlign = 'left'; c.fillText(titel, x + 10, y + fs * 1.35); } };
// kleines Liniendiagramm im Bild: reihen [{farbe, punkte:[[x,y],…], strich}]
const miniDiagramm = (c, x, y, w, hh, reihen, opt) => { const fs = opt.fs, ml = fs * 2.6, mb = fs * 1.6, px0 = x + ml, py0 = y + hh - mb, pw = w - ml - 8, ph = hh - mb - 6;
  const xs = reihen.flatMap(r => r.punkte.map(p => p[0])), ymax = opt.ymax != null ? opt.ymax : Math.max(1, ...reihen.flatMap(r => r.punkte.map(p => p[1]))), ymin = opt.ymin || 0;
  const x0 = opt.xmin != null ? opt.xmin : Math.min(...xs, 0), x1 = Math.max(opt.xmax != null ? opt.xmax : 0, ...xs, x0 + 1);
  const X = q => px0 + (q - x0) / (x1 - x0) * pw, Y = q => py0 - (q - ymin) / (ymax - ymin) * ph;
  c.strokeStyle = 'rgba(148,163,184,.35)'; c.lineWidth = 1; c.font = fnt(fs * .8); c.fillStyle = MU(); c.textAlign = 'right';
  (opt.yTicks || [ymin, (ymin + ymax) / 2, ymax]).forEach(t => { c.beginPath(); c.moveTo(px0, Y(t)); c.lineTo(px0 + pw, Y(t)); c.stroke(); c.fillText(opt.yFmt ? opt.yFmt(t) : zk(t, 0), px0 - 4, Y(t) + fs * .3); });
  c.textAlign = 'center'; c.fillText(opt.xLabel || '', px0 + pw / 2, y + hh - 4);
  (opt.linien || []).forEach(l => { c.strokeStyle = l.farbe; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(px0, Y(l.y)); c.lineTo(px0 + pw, Y(l.y)); c.stroke(); c.setLineDash([]); if (l.text) { c.fillStyle = l.farbe; c.textAlign = 'left'; c.fillText(l.text, px0 + 4, Y(l.y) - 3); } });
  c.save(); c.beginPath(); c.rect(px0, y, pw + 2, ph + 8); c.clip();
  reihen.forEach(r => { if (!r.punkte.length) return; c.strokeStyle = r.farbe; c.lineWidth = r.dicke || 2.4; c.setLineDash(r.strich ? [6, 4] : []); c.beginPath(); r.punkte.forEach(([a, b], i) => i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b))); c.stroke(); c.setLineDash([]);
    if (r.punkte.length < 40 && !r.ohnePunkte) r.punkte.forEach(([a, b]) => { c.fillStyle = r.farbe; c.beginPath(); c.arc(X(a), Y(b), 2.6, 0, TAU); c.fill(); }); });
  c.restore(); return { X, Y }; };
const hgBlau = (c, W, H, a = '#3b5b8f', b = '#0b1730') => { const g = c.createRadialGradient(W * .45, H * .4, 10, W * .5, H * .5, Math.max(W, H) * .8); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const kaestchen = (text, an, fn) => { const cb = h('input', { type: 'checkbox', style: 'width:22px;height:22px;margin:0', onchange: e => fn(e.target.checked) }); cb.checked = an;
  return h('label', { style: 'display:flex;align-items:center;gap:8px;margin:5px 0;font-size:15px;cursor:pointer' }, cb, text); };

/* =====================================================================
   1) Natürliche Selektion: Birkenspanner und Kaninchen
   Vererbung nach Mendel: Jedes Tier hat je Gen zwei Allele (gespeichert: Zahl der mutierten Allele 0, 1, 2).
   Jedes Elternteil gibt zufällig eines seiner beiden Allele weiter.
   ===================================================================== */
const SEL = {
  spanner: { name: 'Birkenspanner', tiere: 'Falter', umwelt: [['hell', '🌳 helle Birken (saubere Luft)'], ['russ', '🏭 rußige Birken (Industrie)']],
    gene: [{ id: 'farbe', name: 'Flügelfarbe', b: 'D', wild: 'hell', mut: 'dunkel', fw: '#fef3c7', fm: '#a8a29e' }], faktoren: ['feinde'] },
  kaninchen: { name: 'Kaninchen', tiere: 'Kaninchen', umwelt: [['schnee', '❄️ Schneelandschaft'], ['steppe', '🌾 Steppe']],
    gene: [{ id: 'farbe', name: 'Fellfarbe', b: 'B', wild: 'weiß', mut: 'braun', fw: '#f8fafc', fm: '#d97706' },
      { id: 'fell', name: 'Felllänge', b: 'L', wild: 'kurzes Fell', mut: 'langes Fell', fw: '#94a3b8', fm: '#c084fc' },
      { id: 'zaehne', name: 'Zähne', b: 'Z', wild: 'kurze Zähne', mut: 'lange Zähne', fw: '#94a3b8', fm: '#22d3ee' }],
    faktoren: ['feinde', 'kaelte', 'nahrung'] } };
const FAKT = { feinde: { name: 'Fressfeinde', em: '🦅', info: 'Greifvögel (beim Birkenspanner: Meisen und andere Singvögel) entdecken vor allem Tiere, die sich vom Untergrund abheben.' },
  kaelte: { name: 'Kälte', em: '🥶', info: 'Ein harter Winter: Tiere mit kurzem Fell erfrieren eher.' },
  nahrung: { name: 'Nahrungsknappheit', em: '🌿', info: 'Wenig weiches Futter: Tiere mit langen Zähnen können auch harte Rinde und Zweige fressen.' } };
// Überlebenswahrscheinlichkeit je Faktor: [ungünstiges Merkmal, günstiges Merkmal]
const P_SEL = { feinde: [.4, .9], kaelte: [.5, .92], nahrung: [.5, .9] };
const WURF = 4, KMAX = 240, KSPIEL = 24, TG = 7, ZEIGMAX = 60;

// --- Zeichnungen: Birkenspanner (ruhend, Flügel flach ausgebreitet) als vorbereitete Bildchen ---
const FALTERBILD = {};
const falterBild = (dunkel, v) => { const key = (dunkel ? 'd' : 'h') + v; if (FALTERBILD[key]) return FALTERBILD[key];
  const S = 160, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const k = cv.getContext('2d'), r = L.zufall(31 + v * 7 + (dunkel ? 100 : 0)), s = S * .47;
  k.translate(S / 2, S * .42); k.scale(s, s); k.lineCap = 'round'; k.lineJoin = 'round';
  // Ruhehaltung eines Spanners: Flügel flach ausgebreitet, Vorderflügel breit dreieckig (Vorderrand fast gerade, Spitze leicht nach hinten),
  // die gerundeten Hinterflügel schauen hinter dem Innenrand hervor. Muster: dicht und fein gesprenkelt, zwei gezackte Querlinien.
  const VF = 1, HF = 2, pfad = (P, sx) => { k.beginPath(); if (P === VF) { k.moveTo(sx * .05, -.24); k.quadraticCurveTo(sx * .5, -.24, sx * .96, -.04); k.quadraticCurveTo(sx * .99, .0, sx * .95, .04); k.quadraticCurveTo(sx * .8, .22, sx * .6, .38); k.quadraticCurveTo(sx * .3, .32, sx * .06, .2); }
    else { k.moveTo(sx * .05, .12); k.quadraticCurveTo(sx * .45, .2, sx * .66, .36); k.quadraticCurveTo(sx * .62, .56, sx * .36, .6); k.quadraticCurveTo(sx * .16, .6, sx * .05, .48); } k.closePath(); };
  const basis = dunkel ? ['#3b3936', '#2c2a28', '#1e1d1c'] : ['#f6f5ef', '#e6e3da', '#c9c5b9'];
  const linie = (pts, sx, w, a) => { k.strokeStyle = dunkel ? `rgba(0,0,0,${a * .6})` : `rgba(30,28,24,${a})`; k.lineWidth = w; k.beginPath(); pts.forEach(([px, py], i) => { const jx = (r() - .5) * .025, jy = (r() - .5) * .02; i ? k.lineTo(sx * (px + jx), py + jy) : k.moveTo(sx * px, py); }); k.stroke(); };
  for (const sx of [-1, 1]) for (const P of [HF, VF]) {
    pfad(P, sx); const g = k.createLinearGradient(0, -.3, sx * .8, .5); g.addColorStop(0, basis[0]); g.addColorStop(.6, basis[1]); g.addColorStop(1, basis[2]); k.fillStyle = g; k.fill();
    k.save(); pfad(P, sx); k.clip();
    const nP = dunkel ? 90 : 340; for (let i = 0; i < nP; i++) { const x = sx * (.03 + r() * .97), y = -.26 + r() * .88, rr = .004 + r() * r() * .011;
      k.fillStyle = dunkel ? (r() < .5 ? 'rgba(110,104,96,.45)' : 'rgba(8,8,8,.5)') : (r() < .78 ? 'rgba(26,24,21,.85)' : 'rgba(130,126,116,.6)'); k.beginPath(); k.ellipse(x, y, rr * 1.4, rr, r() * 3, 0, TAU); k.fill(); } /* feine Sprenkel */
    if (P === VF) { linie([[.24, -.23], [.22, -.12], [.27, -.06], [.2, .03], [.25, .1], [.2, .19]], sx, .012, .55); linie([[.62, -.15], [.56, -.06], [.62, .02], [.52, .12], [.57, .2], [.48, .31]], sx, .012, .55); linie([[.05, -.235], [.96, -.04]], sx, .03, .35); } /* Querlinien, Vorderrand dunkler */
    else linie([[.08, .34], [.2, .38], [.3, .34], [.42, .42], [.55, .4]], sx, .011, .45);
    k.restore(); pfad(P, sx); k.strokeStyle = dunkel ? 'rgba(0,0,0,.6)' : 'rgba(70,66,58,.7)'; k.lineWidth = .014; k.stroke(); }
  // Körper: behaarte Brust, Hinterleib zwischen den Hinterflügeln, kleiner Kopf
  const gk = k.createLinearGradient(-.07, 0, .07, 0); gk.addColorStop(0, dunkel ? '#141312' : '#7a756a'); gk.addColorStop(.5, dunkel ? '#3b3835' : '#e4e0d4'); gk.addColorStop(1, dunkel ? '#141312' : '#7a756a');
  k.fillStyle = gk; k.beginPath(); k.ellipse(0, -.1, .075, .16, 0, 0, TAU); k.fill(); k.beginPath(); k.ellipse(0, .27, .05, .25, 0, 0, TAU); k.fill(); k.beginPath(); k.ellipse(0, -.27, .05, .045, 0, 0, TAU); k.fill();
  k.strokeStyle = dunkel ? 'rgba(0,0,0,.5)' : 'rgba(60,56,48,.5)'; k.lineWidth = .008; k.beginPath(); for (let q = .1; q < .48; q += .07) { k.moveTo(-.045, q); k.quadraticCurveTo(0, q + .02, .045, q); } k.stroke(); /* Hinterleibsringe */
  k.fillStyle = dunkel ? 'rgba(8,8,8,.6)' : 'rgba(26,24,21,.75)'; for (let i = 0; i < 10; i++) { k.beginPath(); k.arc((r() - .5) * .1, -.2 + r() * .22, .008, 0, TAU); k.fill(); }
  // gefiederte Fühler (Männchen), schräg nach vorn
  k.strokeStyle = dunkel ? '#1f1d1b' : '#5e594f'; k.lineWidth = .014;
  for (const sx of [-1, 1]) { k.beginPath(); k.moveTo(sx * .025, -.3); k.quadraticCurveTo(sx * .1, -.46, sx * .26, -.52); k.stroke(); k.lineWidth = .007; for (let q = .12; q < .95; q += .08) { const x = sx * (.025 + q * .235), y = -.3 - q * .22 + q * q * .02; k.beginPath(); k.moveTo(x, y); k.lineTo(x + sx * .035 * (1 - q * .5), y - .035 * (1 - q * .5)); k.moveTo(x, y); k.lineTo(x - sx * .02 * (1 - q * .5), y - .04 * (1 - q * .5)); k.stroke(); } k.lineWidth = .014; }
  FALTERBILD[key] = cv; return cv; };
const malFalter = (c, x, y, gr, dunkel, var_, rot, alpha) => { const b = falterBild(dunkel, var_ % 4); c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot); c.drawImage(b, -gr / 2, -gr * .42, gr, gr); c.restore(); };

// --- Kaninchen (Seitenansicht, schaut nach rechts) ---
// Sitzendes Wildkaninchen: gedrungener, gegliederter Körper (Rücken über den Lenden am höchsten), kräftiger Oberschenkel, langer Hinterfuß flach am Boden,
// kurze Vorderläufe, Kopf mit stumpfer Schnauze und seitlichem Auge, Ohren etwa kopflang. Ursprung = Körpermitte, Boden bei y ≈ 0,76.
// Optionen: braun, lang (langes Fell), zaehne (lange Schneidezähne), dir, sq (Stauchung beim Hoppeln), alpha, tint.
const K_RUECKEN = [.78, -.5, .45, -.6, -.14, -.68, -.55, -.62], K_KRUPPE = [-.55, -.62, -.96, -.56, -1.18, -.28, -1.17, .08], K_BRUST = [.3, .72, .56, .7, .74, .46, .76, .16];
const kBez = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * p[0] + b * p[2] + d * p[4] + e * p[6], a * p[1] + b * p[3] + d * p[5] + e * p[7]]; };
// Jede Variante wird einmal als Bildchen vorbereitet (schnell bei vielen Tieren; beim Ein- und Ausblenden scheinen keine Körperteile durch).
const K_BILD = {}, K_PX = 96;
const malKaninchen = (c, x, y, s, o) => { const { braun, lang, zaehne, dir = 1, sq = 0, alpha = 1, tint = null } = o, key = [braun ? 1 : 0, lang ? 1 : 0, zaehne ? 1 : 0, tint || ''].join();
  let b = K_BILD[key]; if (!b) { b = K_BILD[key] = document.createElement('canvas'); b.width = Math.round(3.4 * K_PX); b.height = Math.round(2.6 * K_PX); const k = b.getContext('2d'); k.scale(K_PX, K_PX); k.translate(1.6, 1.75); kaninchenZeichnen(k, { braun, lang, zaehne, tint }); }
  c.save(); c.translate(x, y); c.scale(dir * s, s * (1 - sq * .1)); c.globalAlpha = alpha;
  if (o.schatten !== false) { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-.05, .75, 1.25, .13, 0, 0, TAU); c.fill(); }
  c.drawImage(b, -1.6, -1.75, 3.4, 2.6); c.restore(); };
const kaninchenZeichnen = (c, o) => { const { braun, lang, zaehne, tint = null } = o, r = L.zufall(11);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  // Farben: Wildfärbung (Rücken dunkler, Flanken heller, Bauch weißlich) bzw. weißes Fell mit kühlen Schatten
  let f1 = braun ? '#c9a57a' : '#ffffff', f2 = braun ? '#9a7149' : '#e2e8f0', f3 = braun ? '#5a3b20' : '#a6b3c4', bauch = braun ? '#efe3d0' : '#ffffff', kontur = braun ? 'rgba(48,28,10,.5)' : 'rgba(92,108,128,.5)', haar = braun ? '52,32,14' : '112,128,150', ohrIn = braun ? '#d8b6a2' : '#efd3d3';
  if (tint === 'frost') { f1 = '#e0f2fe'; f2 = '#93c5fd'; f3 = '#3b82f6'; bauch = '#eff6ff'; kontur = 'rgba(30,64,175,.5)'; haar = '30,64,175'; ohrIn = '#bfdbfe'; }
  else if (tint === 'hunger') { f1 = braun ? '#a8957f' : '#e5e7eb'; f2 = '#9ca3af'; f3 = '#6b7280'; bauch = '#e5e7eb'; kontur = 'rgba(55,65,81,.5)'; haar = '55,65,81'; ohrIn = '#d1d5db'; }
  const fleck = (x, y, rx, ry, rgb, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const rand = (pfad, b, a, rgb = haar) => { c.save(); pfad(); c.clip(); for (let i = 4; i >= 1; i--) { pfad(); c.lineWidth = b * i / 2; c.strokeStyle = `rgba(${rgb},${a / 4})`; c.stroke(); } c.restore(); }; /* Innenschatten am Rand: wirkt rund */
  const haare = (pfad, n, x0, y0, w, hh, wink, l, a) => { c.save(); pfad(); c.clip(); c.lineWidth = .012; for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * hh, wa = wink(x, y) + (r() - .5) * .5, ll = l * (.6 + r() * .6); c.strokeStyle = r() < .6 ? `rgba(${haar},${a})` : `rgba(255,250,240,${a * .9})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(wa) * ll, y + Math.sin(wa) * ll); c.stroke(); } c.restore(); }; /* kurze Fellstriche in Wuchsrichtung */
  // Ohr: löffelförmig, etwa so lang wie der Kopf (beim Feldhasen deutlich länger und mit schwarzer Spitze)
  const ohr = (bx, by, a, vorn) => { c.save(); c.translate(bx, by); c.rotate(a); const pf = () => { c.beginPath(); c.moveTo(-.075, .04); c.bezierCurveTo(-.13, -.16, -.12, -.44, -.035, -.57); c.quadraticCurveTo(.01, -.62, .05, -.57); c.bezierCurveTo(.115, -.43, .105, -.15, .075, .04); c.closePath(); };
    pf(); const go = c.createLinearGradient(-.12, 0, .12, 0); go.addColorStop(0, vorn ? f2 : f3); go.addColorStop(.5, vorn ? f1 : f2); go.addColorStop(1, vorn ? f2 : f3); c.fillStyle = go; c.fill();
    if (vorn) { c.beginPath(); c.moveTo(-.03, -.02); c.bezierCurveTo(-.085, -.18, -.075, -.42, -.015, -.52); c.bezierCurveTo(.04, -.42, .05, -.18, .035, -.02); c.closePath(); c.fillStyle = ohrIn; c.globalAlpha = .85; c.fill(); c.globalAlpha = 1;
      c.strokeStyle = `rgba(${haar},.35)`; c.lineWidth = .008; c.beginPath(); for (let k = 0; k < 7; k++) { const yy = -.06 - k * .065; c.moveTo(-.04 + k * .003, yy); c.lineTo(.0, yy - .05); } c.stroke(); } /* Ohrmuschel mit feinen Haaren */
    rand(pf, .04, .5); pf(); c.strokeStyle = kontur; c.lineWidth = .014; c.stroke(); c.restore(); };
  // Vorderlauf: kurz, leicht schräg nach vorn, Pfote flach
  const vorder = (dx, fern) => { const pf = () => { c.beginPath(); c.moveTo(.45 + dx, .3); c.bezierCurveTo(.48 + dx, .45, .52 + dx, .59, .55 + dx, .68); c.quadraticCurveTo(.55 + dx, .765, .62 + dx, .765); c.lineTo(.8 + dx, .765); c.quadraticCurveTo(.85 + dx, .76, .83 + dx, .73); c.quadraticCurveTo(.79 + dx, .705, .66 + dx, .69); c.bezierCurveTo(.62 + dx, .57, .6 + dx, .44, .6 + dx, .3); c.closePath(); };
    pf(); const g = c.createLinearGradient(.45 + dx, 0, .64 + dx, 0); g.addColorStop(0, fern ? f3 : f2); g.addColorStop(.45, fern ? f2 : f1); g.addColorStop(1, fern ? f3 : f2); c.fillStyle = g; c.fill();
    if (!fern) { rand(pf, .03, .45); c.save(); pf(); c.clip(); const gt = c.createLinearGradient(0, .28, 0, .46); gt.addColorStop(0, f1); gt.addColorStop(1, f1 + "00"); c.fillStyle = gt; c.fillRect(.4 + dx, .25, .3, .25); c.restore(); /* oben ohne Kante in die Brust übergehend */
      c.strokeStyle = kontur; c.lineWidth = .014; c.beginPath(); c.moveTo(.6 + dx, .42); c.bezierCurveTo(.61 + dx, .54, .63 + dx, .62, .66 + dx, .69); c.quadraticCurveTo(.79 + dx, .705, .83 + dx, .73); c.moveTo(.45 + dx, .36); c.bezierCurveTo(.49 + dx, .5, .52 + dx, .6, .55 + dx, .68); c.stroke();
      c.strokeStyle = `rgba(${haar},.4)`; c.lineWidth = .01; c.beginPath(); c.moveTo(.74 + dx, .765); c.lineTo(.735 + dx, .72); c.moveTo(.79 + dx, .765); c.lineTo(.78 + dx, .725); c.stroke(); } }; /* Zehen angedeutet */
  const franse = (px, py, nx, ny, l) => { c.beginPath(); c.moveTo(px - nx * .05, py - ny * .05); c.quadraticCurveTo(px + nx * l * .6, py + ny * l * .6, px + nx * l - .07, py + ny * l + .05); c.stroke(); };
  const kopfT = () => { c.translate(.76, -.44); c.scale(1.1, 1.1); c.translate(-.72, .5); };
  c.save(); kopfT(); ohr(.8, -.88, -.66, false); c.restore(); vorder(.11, true);
  // Blume (Schwanz): kurz, oben dunkel, unten weiß, liegt an der Kruppe an
  { c.fillStyle = tint ? f1 : '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.arc(-1.18 + Math.cos(a) * .045, -.06 + Math.sin(a) * .05, .055, 0, TAU); } c.fill();
    if (braun && !tint) { c.fillStyle = '#4b3422'; c.beginPath(); c.ellipse(-1.15, -.1, .07, .05, -.6, 0, TAU); c.fill(); } }
  if (lang) { c.lineWidth = .032; for (const [P, n] of [[K_RUECKEN, 34], [K_KRUPPE, 24], [K_BRUST, 14]]) for (let i = 0; i <= n; i++) { const [px, py] = kBez(P, i / n), [qx, qy] = kBez(P, Math.min(1, i / n + .01)), d = Math.hypot(qx - px, qy - py) || 1, nx = -(qy - py) / d, ny = (qx - px) / d, l = .13 + r() * .13, ex = nx * .5 - .6, ey = ny * .5 + .55, el = Math.hypot(ex, ey);
    c.strokeStyle = i % 3 ? f2 : f1; c.beginPath(); c.moveTo(px - nx * .06, py - ny * .06); c.quadraticCurveTo(px + nx * l * .45, py + ny * l * .45, px + ex / el * l, py + ey / el * l); c.stroke(); } } /* langes Fell: feine Strähnen, die nach hinten unten fallen */
  // Rumpf: gedrungen, Rücken gewölbt mit dem höchsten Punkt über den Lenden
  const rumpf = () => { c.beginPath(); c.moveTo(K_RUECKEN[0], K_RUECKEN[1]); c.bezierCurveTo(...K_RUECKEN.slice(2)); c.bezierCurveTo(...K_KRUPPE.slice(2)); c.bezierCurveTo(-1.15, .4, -1.05, .66, -.86, .72); c.lineTo(.3, .72); c.bezierCurveTo(...K_BRUST.slice(2)); c.bezierCurveTo(.84, -.04, .96, -.2, .95, -.33); c.lineTo(.78, -.5); c.closePath(); };
  rumpf(); let g = c.createLinearGradient(0, -.8, 0, .72); g.addColorStop(0, f3); g.addColorStop(.28, f2); g.addColorStop(.62, f1); g.addColorStop(1, f1); c.fillStyle = g; c.fill();
  c.save(); rumpf(); c.clip(); fleck(.45, .5, .45, .32, braun && !tint ? '239,227,208' : '255,255,255', .9); fleck(-.3, -.5, .55, .2, '255,248,235', .25); c.restore(); /* heller Bauch, Licht von oben links */
  haare(rumpf, 200, -1.2, -.75, 2.05, 1.5, (x, y) => Math.PI - .25 + y * .5, .05, .12);
  if (braun && !tint) { c.save(); rumpf(); c.clip(); for (let i = 0; i < 120; i++) { c.fillStyle = r() < .5 ? 'rgba(30,18,8,.28)' : 'rgba(235,215,180,.3)'; c.beginPath(); c.ellipse(-1.1 + r() * 1.8, -.72 + r() * .7, .01, .005, -.2, 0, TAU); c.fill(); } c.restore(); } /* Wildfärbung: gesprenkelte Haarspitzen */
  rand(rumpf, .07, .45); rumpf(); c.strokeStyle = kontur; c.lineWidth = .018; c.stroke();
  if (lang) { c.save(); rumpf(); c.clip(); c.strokeStyle = braun || tint ? 'rgba(255,255,255,.22)' : 'rgba(120,135,155,.3)'; c.lineWidth = .014; for (let i = 0; i < 40; i++) { const fx = -1 + (i * .37) % 1.8, fy = -.6 + (i * .23) % 1.1; c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx - .06, fy + .1, fx - .14, fy + .17); c.stroke(); } c.restore(); }
  // Hinterfuß: lang, liegt von der Ferse (hinten) bis unter das Knie flach auf
  const fuss = () => { c.beginPath(); c.moveTo(-1.0, .6); c.bezierCurveTo(-.8, .59, -.45, .62, -.15, .645); c.bezierCurveTo(.03, .66, .15, .69, .18, .725); c.quadraticCurveTo(.19, .765, .12, .765); c.lineTo(-.96, .765); c.quadraticCurveTo(-1.07, .76, -1.07, .69); c.quadraticCurveTo(-1.07, .615, -1.0, .6); c.closePath(); };
  fuss(); g = c.createLinearGradient(0, .59, 0, .77); g.addColorStop(0, f2); g.addColorStop(.6, f1); g.addColorStop(1, bauch); c.fillStyle = g; c.fill(); rand(fuss, .025, .4); fuss(); c.strokeStyle = kontur; c.lineWidth = .014; c.stroke();
  c.strokeStyle = `rgba(${haar},.4)`; c.lineWidth = .01; c.beginPath(); c.moveTo(.06, .765); c.lineTo(.05, .7); c.moveTo(.12, .765); c.lineTo(.11, .71); c.stroke();
  // Oberschenkel als kräftige Muskelform: vorne bis zum Knie gewölbt, oben ohne Kante in die Flanke übergehend
  const keule = () => { c.beginPath(); c.moveTo(-.26, -.3); c.bezierCurveTo(-.02, -.18, .1, .12, .0, .42); c.bezierCurveTo(-.06, .55, -.28, .61, -.58, .615); c.bezierCurveTo(-.86, .62, -1.05, .55, -1.1, .3); c.bezierCurveTo(-1.13, .02, -1.0, -.25, -.78, -.36); c.bezierCurveTo(-.6, -.44, -.4, -.4, -.26, -.3); c.closePath(); };
  c.save(); keule(); c.clip(); g = c.createRadialGradient(-.5, -.2, .05, -.45, .05, .75); g.addColorStop(0, f1); g.addColorStop(.6, f2); g.addColorStop(1, f3); c.globalAlpha = .4; c.fillStyle = g; c.fillRect(-1.2, -.6, 1.4, 1.3); c.globalAlpha = 1;
  c.lineWidth = .09; c.strokeStyle = `rgba(${haar},.18)`; c.beginPath(); c.moveTo(-.26, -.3); c.bezierCurveTo(-.02, -.18, .1, .12, .0, .42); c.bezierCurveTo(-.06, .55, -.28, .61, -.58, .615); c.stroke(); c.restore();
  haare(keule, 90, -1.1, -.45, 1.15, 1.05, (x, y) => Math.atan2(.4 - y, -.3 - x) + Math.PI * .5, .05, .1);
  c.strokeStyle = kontur; c.lineWidth = .02; c.beginPath(); c.moveTo(-.04, -.06); c.bezierCurveTo(.06, .06, .08, .26, .0, .42); c.bezierCurveTo(-.06, .55, -.28, .61, -.58, .615); c.bezierCurveTo(-.78, .62, -.92, .6, -1.0, .56); c.stroke();
  fleck(-.55, -.05, .35, .3, "255,248,235", .18); /* Wölbung des Oberschenkels im Licht */
  if (lang) { c.strokeStyle = f2; c.lineWidth = .03; for (let i = 0; i < 10; i++) franse(.04 - i * .015, -.05 + i * .05, .7, .7, .12 + (i % 3) * .03); }
  vorder(0, false);
  // Kopf: gewölbte Stirn, stumpfe Schnauze, kräftige Wange (etwas größer gezeichnet, Drehpunkt am Hals)
  c.save(); kopfT();
  const kopf = () => { c.beginPath(); c.moveTo(.7, -.6); c.bezierCurveTo(.68, -.8, .8, -.94, .98, -.94); c.bezierCurveTo(1.15, -.94, 1.3, -.8, 1.38, -.62); c.bezierCurveTo(1.43, -.53, 1.44, -.47, 1.41, -.43); c.bezierCurveTo(1.38, -.39, 1.34, -.38, 1.31, -.385); c.bezierCurveTo(1.28, -.33, 1.22, -.3, 1.14, -.31); c.bezierCurveTo(1.0, -.32, .88, -.36, .8, -.42); c.bezierCurveTo(.74, -.46, .7, -.52, .7, -.6); c.closePath(); };
  if (lang) { c.strokeStyle = f2; c.lineWidth = .03; for (let i = 0; i < 10; i++) franse(.78 + i * .045, -.34 + (i % 2) * .03, -.3, 1, .13 + (i % 3) * .03); }
  kopf(); g = c.createRadialGradient(.98, -.82, .04, 1.02, -.6, .55); g.addColorStop(0, f2); g.addColorStop(.5, f1); g.addColorStop(1, f2); c.fillStyle = g; c.fill();
  c.save(); kopf(); c.clip(); fleck(1.02, -.44, .22, .13, braun && !tint ? '239,227,208' : '255,255,255', .75); fleck(.92, -.86, .25, .1, haar, .3); if (braun && !tint) fleck(.74, -.62, .1, .14, '170,100,45', .55); c.restore(); /* helle Wange, dunkler Scheitel, rötlicher Nackenfleck */
  haare(kopf, 80, .7, -.95, .74, .65, (x, y) => Math.PI - .1 + (y + .6) * .8, .04, .12);
  rand(kopf, .05, .4); kopf(); c.strokeStyle = kontur; c.lineWidth = .016; c.stroke();
  fleck(.98, -.5, .16, .1, haar, .18); /* Schatten unter der Wange (Kaumuskel) */
  // Auge: seitlich, mandelförmig, mit hellem Augenring und Lid
  c.save(); c.translate(1.08, -.7); c.rotate(-.12);
  c.fillStyle = bauch; c.globalAlpha = .75; c.beginPath(); c.ellipse(0, 0, .1, .078, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  const auge = () => { c.beginPath(); c.moveTo(-.07, .004); c.bezierCurveTo(-.05, -.05, .04, -.062, .072, -.006); c.bezierCurveTo(.05, .05, -.04, .056, -.07, .004); c.closePath(); };
  auge(); const ga = c.createRadialGradient(-.012, -.01, .005, 0, 0, .07); ga.addColorStop(0, '#5a3a22'); ga.addColorStop(.6, '#25150b'); ga.addColorStop(1, '#0a0604'); c.fillStyle = ga; c.fill();
  c.strokeStyle = 'rgba(25,14,6,.85)'; c.lineWidth = .016; c.beginPath(); c.moveTo(-.074, .006); c.bezierCurveTo(-.05, -.056, .04, -.068, .078, -.006); c.stroke(); /* Oberlid */
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(.018, -.026, .02, .009, -.3, 0, TAU); c.fill(); c.restore();
  // Nase, gespaltene Oberlippe, Maul, Tasthaare
  fleck(1.34, -.45, .07, .05, braun && !tint ? '245,235,220' : '255,255,255', .7);
  c.fillStyle = braun && !tint ? '#9c6b5c' : tint ? f2 : '#d7a0a6'; c.beginPath(); c.moveTo(1.43, -.5); c.quadraticCurveTo(1.43, -.45, 1.405, -.44); c.quadraticCurveTo(1.39, -.47, 1.4, -.5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(50,28,16,.7)'; c.lineWidth = .012; c.beginPath(); c.moveTo(1.425, -.505); c.quadraticCurveTo(1.39, -.49, 1.385, -.455); c.moveTo(1.405, -.44); c.quadraticCurveTo(1.39, -.41, 1.36, -.39); c.quadraticCurveTo(1.32, -.37, 1.27, -.365); c.stroke();
  c.strokeStyle = braun ? 'rgba(255,245,230,.7)' : 'rgba(100,110,125,.55)'; c.lineWidth = .008; for (const d of [-.1, -.03, .04, .1]) { c.beginPath(); c.moveTo(1.36, -.44); c.quadraticCurveTo(1.5, -.44 + d * .5, 1.68, -.47 + d * 1.6); c.stroke(); }
  // Schneidezähne (Nagezähne): normal kaum sichtbar, als Mutation lang
  const zl = zaehne ? .22 : 0; if (zl) { c.fillStyle = '#fbf6e6'; c.strokeStyle = 'rgba(90,70,45,.6)'; c.lineWidth = .012; c.beginPath(); c.moveTo(1.315, -.39); c.lineTo(1.315, -.39 + zl - .015); c.quadraticCurveTo(1.34, -.39 + zl + .008, 1.365, -.39 + zl - .015); c.lineTo(1.365, -.39); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(1.34, -.39); c.lineTo(1.34, -.39 + zl - .01); c.stroke(); }
  ohr(.88, -.9, -.4, true); c.restore();
  c.restore(); };

// --- Vögel: Kohlmeise (frisst Falter) und Mäusebussard (jagt Kaninchen) ---
const malVogel = (c, x, y, s, art, flap, dir) => { c.save(); c.translate(x, y); c.scale(dir * s, s);
  const meise = art === 'meise';
  const fluegel = (vorn) => { const ty = -.25 - 1.35 * flap * (vorn ? 1 : .8), tx = meise ? -.75 : -.9, sp = meise ? 1 : 1.5;
    if (meise) { c.fillStyle = vorn ? '#64748b' : '#475569'; c.beginPath(); c.moveTo(.3, -.2); c.quadraticCurveTo(0, ty * .5 * sp, tx * .5, ty * sp); c.quadraticCurveTo(tx * .8, ty * .5 * sp, -.45, -.05); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .06; c.beginPath(); c.moveTo(.05, -.18 + ty * .2); c.lineTo(-.25, ty * .5); c.stroke(); return; }
    // Bussard: breite Flügel mit gespreizten Handschwingen („Finger“)
    const wy = -.3 - 2.6 * flap * (vorn ? 1 : .85), wx = -.25 + (vorn ? 0 : .2);
    const g = c.createLinearGradient(.3, -.2, wx, wy); g.addColorStop(0, vorn ? '#8b5a2b' : '#5e3a1a'); g.addColorStop(1, vorn ? '#3f2a14' : '#2e1f0f'); c.fillStyle = g;
    c.beginPath(); c.moveTo(.45, -.22); c.quadraticCurveTo(.42, wy * .5, wx + .15, wy); c.lineTo(wx - .45, wy * .96); c.quadraticCurveTo(-.75, wy * .45, -.6, -.08); c.closePath(); c.fill();
    c.strokeStyle = vorn ? '#2e1f0f' : '#20160a'; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const fx = wx + .12 - i * .14, fy = wy * (1 - i * .012), a = -.35 + i * .2, l = .2 + (i === 1 || i === 2 ? .1 : 0) + (i === 4 ? -.06 : 0), sg = wy < 0 ? -1 : 1; c.lineWidth = .06 - i * .004; c.beginPath(); c.moveTo(fx, fy - sg * .04); c.lineTo(fx + Math.sin(a) * l, fy + sg * Math.cos(a) * l); c.stroke(); }
    if (vorn) { c.strokeStyle = 'rgba(232,212,175,.55)'; c.lineWidth = .04; for (let i = 1; i < 4; i++) { const q = i / 4; c.beginPath(); c.moveTo(lerp(.4, -.55, q * .9), lerp(-.25, -.1, q)); c.lineTo(lerp(wx + .2, wx - .5, q), wy * .9); c.stroke(); } } };
  fluegel(false);
  c.fillStyle = meise ? '#475569' : '#5b3a1a'; c.beginPath(); c.moveTo(-.75, -.12); c.lineTo(-1.7, meise ? -.2 : -.05); c.lineTo(-1.72, meise ? .08 : .3); c.lineTo(-.75, .16); c.closePath(); c.fill();
  const g = c.createLinearGradient(0, -.55, 0, .55); g.addColorStop(0, meise ? '#6b8e23' : '#7c4a1e'); g.addColorStop(.5, meise ? '#facc15' : '#c8a776'); g.addColorStop(1, meise ? '#eab308' : '#efe2c7'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 1, .52, 0, 0, TAU); c.fill();
  if (meise) { c.fillStyle = '#111827'; c.beginPath(); c.ellipse(.25, .12, .55, .08, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = 'rgba(90,50,20,.55)'; c.lineWidth = .05; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-.3 + i * .22, .15); c.quadraticCurveTo(-.2 + i * .22, .3, -.1 + i * .22, .2); c.stroke(); } c.strokeStyle = '#eab308'; c.lineWidth = .07; c.beginPath(); c.moveTo(.2, .45); c.lineTo(.3, .7); c.moveTo(.35, .45); c.lineTo(.5, .68); c.stroke(); }
  if (meise) { c.fillStyle = '#0f172a'; c.beginPath(); c.arc(.88, -.28, .42, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(.98, -.18, .24, .16, 0, 0, TAU); c.fill();
    c.fillStyle = '#1e293b'; c.beginPath(); c.moveTo(1.22, -.36); c.quadraticCurveTo(1.62, -.3, 1.52, -.22); c.lineTo(1.22, -.18); c.closePath(); c.fill();
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(1.02, -.38, .07, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(1.03, -.38, .04, 0, TAU); c.fill(); }
  else { const gk = c.createRadialGradient(.85, -.4, .05, .9, -.28, .4); gk.addColorStop(0, '#9a6a3a'); gk.addColorStop(1, '#5b3a1a'); c.fillStyle = gk; c.beginPath(); c.ellipse(.92, -.28, .36, .3, -.2, 0, TAU); c.fill();
    c.fillStyle = '#e8d6b4'; c.beginPath(); c.ellipse(1, -.12, .2, .12, 0, 0, TAU); c.fill();
    c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(1.16, -.38); c.lineTo(1.3, -.38); c.lineTo(1.3, -.2); c.lineTo(1.16, -.2); c.closePath(); c.fill();
    c.fillStyle = '#334155'; c.beginPath(); c.moveTo(1.28, -.4); c.quadraticCurveTo(1.58, -.42, 1.52, -.06); c.quadraticCurveTo(1.46, -.18, 1.28, -.19); c.closePath(); c.fill();
    c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(1.04, -.36, .065, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(1.05, -.36, .035, 0, TAU); c.fill();
    c.strokeStyle = '#3f2a14'; c.lineWidth = .05; c.beginPath(); c.moveTo(.95, -.45); c.lineTo(1.13, -.43); c.stroke(); }
  fluegel(true); c.restore(); };

// --- Hintergründe (einmal gezeichnet, zwischengespeichert) ---
const malStamm = (k, s, russ, r) => { const { x, w, top, bottom } = s, g = k.createLinearGradient(x, 0, x + w, 0);
  if (russ) { g.addColorStop(0, '#191817'); g.addColorStop(.32, '#4a4743'); g.addColorStop(.62, '#3a3835'); g.addColorStop(1, '#121110'); }
  else { g.addColorStop(0, '#8f8b81'); g.addColorStop(.3, '#f5f3ec'); g.addColorStop(.62, '#e8e5db'); g.addColorStop(1, '#77736a'); }
  k.fillStyle = g; k.fillRect(x, top, w, bottom - top); k.save(); k.beginPath(); k.rect(x, top, w, bottom - top); k.clip();
  const A = w * (bottom - top);
  for (let i = 0; i < A / 34; i++) { const px = x + r() * w, py = top + r() * (bottom - top), rr = .5 + r() * 1.1, q = r();
    k.fillStyle = russ ? (q < .5 ? 'rgba(8,8,8,.55)' : 'rgba(115,110,102,.35)') : (q < .35 ? 'rgba(40,38,34,.6)' : q < .7 ? 'rgba(150,160,140,.5)' : 'rgba(255,255,255,.75)'); k.beginPath(); k.ellipse(px, py, rr * 1.6, rr, 0, 0, TAU); k.fill(); }
  if (!russ) for (let i = 0; i < A / 2600; i++) { const px = x + r() * w, py = top + r() * (bottom - top); for (let j = 0; j < 14; j++) { k.fillStyle = r() < .5 ? 'rgba(170,180,160,.55)' : 'rgba(205,210,195,.6)'; k.beginPath(); k.arc(px + (r() - .5) * 18, py + (r() - .5) * 12, 1.5 + r() * 3, 0, TAU); k.fill(); } }
  for (let i = 0; i < (bottom - top) / 8; i++) { const py = top + r() * (bottom - top), px = x + r() * w * .85, l = 4 + r() * w * .32; k.strokeStyle = russ ? 'rgba(0,0,0,.6)' : 'rgba(35,32,28,.8)'; k.lineWidth = 1 + r() * 1.6; k.beginPath(); k.moveTo(px, py); k.lineTo(Math.min(x + w, px + l), py + (r() - .5) * 1.5); k.stroke(); }
  for (let i = 0; i < (bottom - top) / 120; i++) { const py = top + r() * (bottom - top), px = x + r() * w, bw = 6 + r() * w * .3, bh = 4 + r() * 10; k.fillStyle = russ ? 'rgba(0,0,0,.65)' : 'rgba(25,23,20,.85)'; k.beginPath(); k.moveTo(px - bw / 2, py); k.lineTo(px, py - bh / 2); k.lineTo(px + bw / 2, py); k.lineTo(px, py + bh / 2); k.closePath(); k.fill(); }
  k.restore(); };
// Birkenblatt: dreieckig-eiförmig mit Spitze, Stiel und Mittelrippe; Stiel bei (x, y)
const blatt = (k, x, y, s, a, f) => { k.save(); k.translate(x, y); k.rotate(a); k.fillStyle = f; k.beginPath(); k.moveTo(0, s * .18); k.bezierCurveTo(-s * .62, s * .3, -s * .3, s * .78, 0, s); k.bezierCurveTo(s * .3, s * .78, s * .62, s * .3, 0, s * .18); k.fill();
  k.strokeStyle = 'rgba(0,0,0,.22)'; k.lineWidth = Math.max(.6, s * .06); k.beginPath(); k.moveTo(0, 0); k.lineTo(0, s * .9); k.stroke(); k.restore(); };
// Industriekulisse für die Rußzeit: Fabrikhallen mit Sheddächern, Ziegelschornsteine, Rauchfahnen
const malFabriken = (k, W, boden, r) => { const yb = boden * .8;
  k.fillStyle = 'rgba(70,64,56,.5)'; k.fillRect(0, yb, W, boden - yb);
  for (let i = 0; i < 4; i++) { const x = W * (.04 + i * .26 + r() * .05), bw = W * (.12 + r() * .06), bh = boden * (.08 + r() * .05), yt = yb - bh;
    k.fillStyle = 'rgba(58,52,46,.8)'; k.fillRect(x, yt, bw, bh + 2); const z = 4 + (r() * 3 | 0), zw = bw / z;
    for (let j = 0; j < z; j++) { k.beginPath(); k.moveTo(x + j * zw, yt); k.lineTo(x + j * zw, yt - zw * .55); k.lineTo(x + (j + 1) * zw, yt); k.closePath(); k.fill(); }
    k.fillStyle = 'rgba(30,28,25,.55)'; for (let j = 0; j < z; j++) k.fillRect(x + j * zw + zw * .25, yt + bh * .35, zw * .5, bh * .25);
    const sx = x + bw * (.2 + r() * .6), sw = W * .016, st = boden * (.22 + r() * .1), g = k.createLinearGradient(sx - sw / 2, 0, sx + sw / 2, 0); g.addColorStop(0, 'rgba(60,38,30,.85)'); g.addColorStop(.5, 'rgba(98,62,48,.85)'); g.addColorStop(1, 'rgba(50,32,26,.85)');
    k.fillStyle = g; k.beginPath(); k.moveTo(sx - sw * .65, yt); k.lineTo(sx - sw * .45, yt - st); k.lineTo(sx + sw * .45, yt - st); k.lineTo(sx + sw * .65, yt); k.closePath(); k.fill();
    k.fillStyle = 'rgba(30,28,25,.7)'; k.fillRect(sx - sw * .55, yt - st - 3, sw * 1.1, 4);
    for (let j = 0; j < 40; j++) { const q = j / 39, px = sx + q * W * .16 + Math.sin(q * 5 + i) * 8, py = yt - st - 6 - q * boden * .2, pr = 7 + q * 36, gr = k.createRadialGradient(px, py, 1, px, py, pr);
      gr.addColorStop(0, `rgba(48,44,40,${.2 - q * .14})`); gr.addColorStop(1, 'rgba(48,44,40,0)'); k.fillStyle = gr; k.beginPath(); k.arc(px, py, pr, 0, TAU); k.fill(); } }
  const dg = k.createLinearGradient(0, yb - boden * .3, 0, boden); dg.addColorStop(0, 'rgba(120,110,95,0)'); dg.addColorStop(1, 'rgba(120,110,95,.35)'); k.fillStyle = dg; k.fillRect(0, yb - boden * .3, W, boden * .5); };
const malWald = (k, W, H, russ) => { const r = L.zufall(77), boden = H * .87;
  const dk = L.dunkel(); /* dunkles Design: Abenddämmerung (Leitfaden T4); Birken und Falter bleiben unverändert hell bzw. dunkel */
  let g = k.createLinearGradient(0, 0, 0, boden); if (russ) { g.addColorStop(0, dk ? '#3e3a33' : '#857c6d'); g.addColorStop(.6, dk ? '#5a5448' : '#ada28d'); g.addColorStop(1, dk ? '#3a372f' : '#6a6556'); } else if (dk) { g.addColorStop(0, '#173153'); g.addColorStop(.6, '#2c4f78'); g.addColorStop(1, '#3f6a63'); } else { g.addColorStop(0, '#93c9ec'); g.addColorStop(.6, '#dcf0fa'); g.addColorStop(1, '#c4e4bf'); } k.fillStyle = g; k.fillRect(0, 0, W, boden);
  if (russ) malFabriken(k, W, boden, L.zufall(5));
  // Birken im Hintergrund (blass, durch Dunst)
  for (let i = 0; i < 16; i++) { const x = r() * W, bw = 6 + r() * 14, gb = k.createLinearGradient(x, 0, x + bw, 0); gb.addColorStop(0, russ ? 'rgba(52,49,45,.55)' : 'rgba(196,200,190,.7)'); gb.addColorStop(.4, russ ? 'rgba(82,78,72,.5)' : 'rgba(238,240,232,.8)'); gb.addColorStop(1, russ ? 'rgba(52,49,45,.55)' : 'rgba(196,200,190,.7)'); k.fillStyle = gb; k.fillRect(x, H * .08, bw, boden - H * .08);
    k.fillStyle = russ ? 'rgba(20,20,18,.35)' : 'rgba(60,60,55,.35)'; for (let j = 0; j < 12; j++) k.fillRect(x + r() * bw * .5, H * .1 + r() * (boden - H * .1), bw * (.3 + r() * .4), 1.5); }
  // Laub hinten (dichtes Kronendach, etwas dunkler)
  const LF = russ ? [[74, 20, 24], [80, 16, 30], [66, 14, 20], [88, 12, 34]] : [[92, 48, 38], [100, 52, 44], [84, 46, 34], [108, 44, 50]];
  const lf = (dh = 0) => { const p = LF[r() * LF.length | 0]; return `hsl(${p[0] + (r() - .5) * 8},${p[1]}%,${Math.max(8, p[2] + dh + (r() - .5) * 10)}%)`; };
  for (let i = 0; i < W * 2.2; i++) { const x = r() * W, y = Math.pow(r(), 1.7) * H * .13 - 8; blatt(k, x, y, W * (.008 + r() * .004), (r() - .5) * 1.6, lf(-8)); }
  const n = 6, staemme = []; for (let i = 0; i < n; i++) { const w = W * (.07 + r() * .035), x = W * (i + .5) / n + (r() - .5) * W * .035 - w / 2; staemme.push({ x, w, top: 0, bottom: boden + 8 }); }
  staemme.forEach(s => malStamm(k, s, russ, r));
  // Äste mit hängenden Zweigen und Blättern (Hängebirke)
  staemme.forEach((s, si) => { const cx = s.x + s.w / 2;
    for (let j = 0; j < 4; j++) { const sd = (j + si) % 2 ? 1 : -1, y0 = H * (.02 + j * .045 + r() * .02), x0 = cx + sd * s.w * .42, ex = x0 + sd * W * (.05 + r() * .07), ey = y0 - H * (.01 + r() * .05), mx = (x0 + ex) / 2, my = Math.min(y0, ey) - H * .02;
      k.strokeStyle = russ ? '#1d1b19' : '#3d3631'; k.lineCap = 'round'; for (let q = 0; q < 6; q++) { const t0 = q / 6, t1 = (q + 1) / 6, B = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * ex, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * ey], a = B(t0), b = B(t1);
        k.lineWidth = Math.max(1.2, s.w * .085 * (1 - t0 * .8)); k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); }
      for (let t = .25; t <= 1.001; t += .15) { const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * ey, lz = H * (.05 + r() * .07), dx = sd * W * (.004 + r() * .01);
        const tx = px + dx, ty = Math.min(H * .24, py + lz); k.strokeStyle = russ ? 'rgba(25,23,21,.9)' : 'rgba(70,58,50,.9)'; k.lineWidth = 1.1; k.beginPath(); k.moveTo(px, py); k.quadraticCurveTo(px + dx * 1.6, py + lz * .3, tx, ty); k.stroke();
        for (let q = .15; q <= 1; q += .14) { const lx = px + (tx - px) * q + dx * .6 * Math.sin(q * 3), ly = py + (ty - py) * q, sg = (q * 7 | 0) % 2 ? 1 : -1; blatt(k, lx, ly, W * (.0075 + r() * .004), sg * (.5 + r() * .5), lf(r() < .3 ? 8 : 0)); } } } });
  // Laub vorn am oberen Rand
  for (let i = 0; i < W * .9; i++) { const x = r() * W, y = Math.pow(r(), 2.2) * H * .1 - 6; blatt(k, x, y, W * (.0085 + r() * .004), (r() - .5) * 1.8, lf(4)); }
  g = k.createLinearGradient(0, boden, 0, H); g.addColorStop(0, russ ? (dk ? '#3a3727' : '#4d4934') : (dk ? '#2f5a2c' : '#6b8f3a')); g.addColorStop(1, russ ? (dk ? '#201e16' : '#2a271d') : (dk ? '#1f3d1f' : '#3d5d21')); k.fillStyle = g; k.fillRect(0, boden, W, H - boden);
  k.lineWidth = 1.5; for (let i = 0; i < W / 3; i++) { const x = r() * W, y = boden + r() * (H - boden), l = 6 + r() * 14; k.strokeStyle = russ ? 'rgba(90,85,55,.7)' : `rgba(${60 + r() * 60 | 0},${120 + r() * 60 | 0},${30 + r() * 30 | 0},.8)`; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + 2, y - l / 2, x + (r() - .5) * 8, y - l); k.stroke(); }
  return { staemme, boden }; };
const malLand = (k, W, H, schnee) => { const r = L.zufall(19), horiz = H * .5;
  const dk = L.dunkel(); /* dunkles Design: Dämmerhimmel; Schnee und Steppe bleiben in ihrer Farbe (Tarnung) */
  let g = k.createLinearGradient(0, 0, 0, horiz); if (dk) { g.addColorStop(0, '#173153'); g.addColorStop(.7, '#2c4f78'); g.addColorStop(1, schnee ? '#8aa3bf' : '#8a7a62'); } else if (schnee) { g.addColorStop(0, '#a9c9e6'); g.addColorStop(1, '#eef4fa'); } else { g.addColorStop(0, '#7cc4ec'); g.addColorStop(1, '#fbefc9'); } k.fillStyle = g; k.fillRect(0, 0, W, horiz + 2);
  // Berge / Hügel
  // Bergkette: weicher Kamm aus überlagerten Wellen, Licht von links (Schattenhänge dunkler), im Schnee mit Felsrippen
  const berge = (y0, amp, f1, f2, seed, fels) => { const rr = L.zufall(seed), ph = [rr() * 6, rr() * 6, rr() * 6], fq = [1.6 + rr(), 4 + rr() * 2, 9 + rr() * 4];
    const yk = x => { const u = x / W; return y0 - amp * (.55 + .3 * Math.sin(u * fq[0] * Math.PI + ph[0]) + .12 * Math.sin(u * fq[1] * Math.PI + ph[1]) + .04 * Math.sin(u * fq[2] * Math.PI + ph[2])); };
    const pfad = () => { k.beginPath(); k.moveTo(0, horiz + 4); for (let x = 0; x <= W + 6; x += 6) k.lineTo(x, yk(x)); k.lineTo(W, horiz + 4); k.closePath(); };
    pfad(); const gg = k.createLinearGradient(0, y0 - amp, 0, horiz); gg.addColorStop(0, f1); gg.addColorStop(1, f2); k.fillStyle = gg; k.fill();
    k.save(); pfad(); k.clip();
    for (let x = 0; x < W; x += 2) { const sl = (yk(x + 12) - yk(x - 12)) / 24, al = L.clamp(sl * .8, 0, fels ? .26 : .2); if (al < .01) continue; const y = yk(x), gs = k.createLinearGradient(0, y, 0, y + amp * .9);
      gs.addColorStop(0, fels ? `rgba(84,106,138,${al})` : `rgba(96,82,40,${al})`); gs.addColorStop(1, fels ? 'rgba(84,106,138,0)' : 'rgba(96,82,40,0)'); k.fillStyle = gs; k.fillRect(x, y - 1, 2, amp * .9); }
    k.restore(); };
  if (schnee) { berge(horiz * .8, H * .2, '#ffffff', '#c3d4e8', 4, true); berge(horiz * .93, H * .09, '#f8fbff', '#d3e0ee', 9, true); } else { berge(horiz * .86, H * .1, '#a7a46e', '#c9b97a', 4, false); berge(horiz * .96, H * .055, '#bba968', '#d6c27f', 9, false); }
  g = k.createLinearGradient(0, horiz, 0, H); if (schnee) { g.addColorStop(0, '#e8f0f8'); g.addColorStop(1, '#ffffff'); } else { g.addColorStop(0, '#cdb878'); g.addColorStop(1, '#a88b4c'); } k.fillStyle = g; k.fillRect(0, horiz, W, H - horiz);
  if (schnee) { for (let i = 0; i < 40; i++) { const x = r() * W, y = horiz + r() * (H - horiz); k.fillStyle = 'rgba(147,180,214,.25)'; k.beginPath(); k.ellipse(x, y, 30 + r() * 70, 4 + r() * 6, 0, 0, TAU); k.fill(); } }
  else { k.lineWidth = 1.4; for (let i = 0; i < W * 1.2; i++) { const x = r() * W, y = horiz + r() * (H - horiz), l = (4 + r() * 10) * (.6 + (y - horiz) / (H - horiz)); k.strokeStyle = `rgba(${150 + r() * 50 | 0},${120 + r() * 40 | 0},${50 + r() * 30 | 0},.7)`; k.beginPath(); k.moveTo(x, y); k.lineTo(x + (r() - .5) * 5, y - l); k.stroke(); } }
  // Bäume am Horizont
  for (let i = 0; i < 9; i++) { const x = r() * W, y = horiz + r() * H * .06, s = 18 + r() * 26;
    if (schnee) { /* verschneite Fichte: schmaler Kegel aus hängenden Astetagen, Licht von links, Schnee liegt oben auf den Ästen */
      k.fillStyle = 'rgba(70,96,130,.22)'; k.beginPath(); k.ellipse(x + s * .25, y + 1, s * .55, s * .07, 0, 0, TAU); k.fill();
      k.fillStyle = '#3b2a1c'; k.fillRect(x - s * .04, y - s * .3, s * .08, s * .3);
      const n = 6, hoch = s * 1.9;
      for (let j = 0; j < n; j++) { const q = j / (n - 1), yb = y - s * .2 - j * hoch * .14, w = s * (.5 - q * .36), yt = yb - hoch * .2, dr = s * .08 * (1 - q * .5);
        const etage = () => { k.beginPath(); k.moveTo(x, yt); k.quadraticCurveTo(x - w * .5, yb - hoch * .08, x - w, yb + dr); for (let z = 1; z <= 6; z++) { const zx = x - w + 2 * w * z / 6; k.lineTo(zx - w / 6 * .5, yb - dr * .2 + (z % 2) * dr * .6); k.lineTo(zx, yb + dr * (1 - Math.abs(z / 3 - 1) * .6)); } k.quadraticCurveTo(x + w * .5, yb - hoch * .08, x, yt); k.closePath(); };
        const gf = k.createLinearGradient(x - w, 0, x + w, 0); gf.addColorStop(0, '#3f6b4c'); gf.addColorStop(.45, '#24452f'); gf.addColorStop(1, '#13271b'); etage(); k.fillStyle = gf; k.fill();
        k.save(); etage(); k.clip(); const gs = k.createLinearGradient(0, yt, 0, yb); gs.addColorStop(0, 'rgba(255,255,255,.97)'); gs.addColorStop(.5, 'rgba(240,246,252,.9)'); gs.addColorStop(.62, 'rgba(225,235,246,0)'); k.fillStyle = gs; k.beginPath(); k.moveTo(x, yt - 2); k.quadraticCurveTo(x - w * .55, yb - hoch * .1, x - w * 1.02, yb - dr * .4); k.quadraticCurveTo(x - w * .3, yb - hoch * .02, x + w * .1, yb - hoch * .06); k.quadraticCurveTo(x + w * .6, yb - hoch * .02, x + w * 1.02, yb - dr * .3); k.quadraticCurveTo(x + w * .5, yb - hoch * .1, x, yt - 2); k.fill();
        k.fillStyle = 'rgba(120,150,190,.25)'; k.fillRect(x + w * .25, yt, w, yb - yt + dr); k.restore(); } }
    else { /* einzelner Steppenbaum: verzweigter Stamm, schirmförmige, unregelmäßige Krone */
      k.strokeStyle = '#4a3a22'; k.lineCap = 'round'; k.lineWidth = Math.max(1.5, s * .1); k.beginPath(); k.moveTo(x, y); k.lineTo(x, y - s * .45); k.moveTo(x, y - s * .4); k.lineTo(x - s * .35, y - s * .72); k.moveTo(x, y - s * .45); k.lineTo(x + s * .3, y - s * .78); k.stroke();
      const P = []; for (let q = 0; q < 14; q++) { const a = q / 14 * TAU, rx = s * .62, ry = s * .3 * (Math.sin(a) < 0 ? 1.1 : .5); P.push([x + Math.cos(a) * rx * (.85 + r() * .3), y - s * .82 + Math.sin(a) * ry * (.8 + r() * .4)]); }
      const gk = k.createLinearGradient(x - s * .6, y - s * 1.1, x + s * .5, y - s * .6); gk.addColorStop(0, '#8f9a52'); gk.addColorStop(1, '#4e5a24'); k.fillStyle = gk; glatt(k, P); k.fill();
      k.fillStyle = 'rgba(40,48,18,.35)'; for (let q = 0; q < 10; q++) { k.beginPath(); k.arc(x + (r() - .5) * s, y - s * (.72 + r() * .12), s * (.06 + r() * .06), 0, TAU); k.fill(); }
      k.fillStyle = 'rgba(0,0,0,.18)'; k.beginPath(); k.ellipse(x + s * .1, y + 1, s * .5, s * .06, 0, 0, TAU); k.fill(); } }
  const futter = []; for (let i = 0; i < 30; i++) futter.push([.03 + r() * .94, .56 + r() * .4, r()]);
  return { futter, horiz }; };
// Futterpflanzen: im Schnee ein niedriger Zwergstrauch (verzweigte Zweige, kleine Blätter, Schneereste), in der Steppe Grasbüschel
const malFutter = (c, x, y, s, schnee, karg) => { if (schnee) { const r = L.zufall(Math.round(x * 13 + y)), zw = [];
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i / 5 - .5) * 1.9 + (r() - .5) * .25, l = s * (.55 + r() * .35), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * .9, mx = x + Math.cos(a) * l * .45 + (r() - .5) * s * .1, my = y + Math.sin(a) * l * .5;
      c.strokeStyle = karg ? '#7a5f45' : '#5b4330'; c.lineWidth = Math.max(1.2, s * .05); c.beginPath(); c.moveTo(x + (i - 2.5) * s * .03, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); zw.push([ex, ey, a]);
      const bx = (x + mx) / 2 + (mx - x) * .6, by = (y + my) / 2 + (my - y) * .6, ba = a + (r() < .5 ? -.6 : .6); c.lineWidth = Math.max(.8, s * .03); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(ba) * l * .35, by + Math.sin(ba) * l * .35); c.stroke(); zw.push([bx + Math.cos(ba) * l * .35, by + Math.sin(ba) * l * .35, ba]); }
    if (!karg) zw.forEach(([ex, ey, a]) => { for (let q = 0; q < 3; q++) { const lx = ex - Math.cos(a) * s * q * .09, ly = ey - Math.sin(a) * s * q * .09, la = a + (q % 2 ? 1 : -1) * .9, g = c.createLinearGradient(lx - s * .05, ly - s * .05, lx + s * .05, ly + s * .05);
      g.addColorStop(0, '#65a30d'); g.addColorStop(1, '#2f4a10'); c.fillStyle = g; c.beginPath(); c.ellipse(lx + Math.cos(la) * s * .05, ly + Math.sin(la) * s * .05, s * .075, s * .026, la, 0, TAU); c.fill(); } });
    c.fillStyle = 'rgba(255,255,255,.92)'; zw.forEach(([ex, ey], i) => { if (i % 3 === 0) { c.beginPath(); c.ellipse(ex, ey - s * .02, s * .06, s * .025, 0, 0, TAU); c.fill(); } });
    const gs = c.createRadialGradient(x, y - s * .05, 1, x, y, s * .55); gs.addColorStop(0, '#ffffff'); gs.addColorStop(1, 'rgba(226,236,248,.0)'); c.fillStyle = gs; c.beginPath(); c.ellipse(x, y, s * .55, s * .14, 0, 0, TAU); c.fill(); }
  else { for (let i = -3; i <= 3; i++) { c.strokeStyle = karg ? '#a08850' : (i % 2 ? '#4d7c0f' : '#65a30d'); c.lineWidth = 2; c.beginPath(); c.moveTo(x + i * 2, y); c.quadraticCurveTo(x + i * s * .12, y - s * .5, x + i * s * .22, y - s * (.75 - Math.abs(i) * .06)); c.stroke(); } } };

L.versuch({ id: 'selektion', fach: 'biologie', bereich: 'Ökologie', icon: '🦋', titel: 'Natürliche Selektion: Birkenspanner und Kaninchen', jg: '8–10', stichworte: 'Tiere Birkenspanner Falter Schmetterling Kaninchen Fellfarbe Tarnung Evolution Anpassung Industriemelanismus',
  kurz: 'Eine Population über viele Generationen: Mutationen (dominant oder rezessiv) einführen, Fressfeinde, Kälte oder Nahrungsmangel einschalten, die Umwelt wechseln. Diagramm, Allelanteile, Stammbaum – und als Vogel selbst Falter jagen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let sz = 'spanner', umw = 'hell', fakt = new Set(), tempo = 1, laeuft = false, tg = 0, gen = 1, pop = [], verlauf = [], idz = 0, zeit = 0;
    let mut = {}, domWahl = {}, wartet = new Set(), wahlT = null, voegel = [], flocken = [], ausgestorben = false, spiel = null, spielRunden = 0;
    let umwWechsel = [], rezSichtbar = false, gensMitFeind = 0, sofortGen = 0, hg = null, letzteFakt = '', einT = 0;
    const S = () => SEL[sz], GEN = () => S().gene;
    // ---------- Genetik ----------
    const istMut = (t, gi) => { const gd = GEN()[gi], m = mut[gd.id]; if (!m) return false; const k = t.g[gi]; return m.dom ? k >= 1 : k === 2; };
    const getarnt = t => { const d = istMut(t, 0); return sz === 'spanner' ? (d ? umw === 'russ' : umw === 'hell') : (d ? umw === 'steppe' : umw === 'schnee'); };
    const vorteil = (t, f) => f === 'feinde' ? getarnt(t) : f === 'kaelte' ? istMut(t, 1) : istMut(t, 2);
    const tier = (g, eltern) => ({ id: ++idz, g, eltern, va: Math.floor(Math.random() * 4), x: .04 + Math.random() * .92, y: Math.random(), dir: Math.random() < .5 ? -1 : 1, hop: 0, hopT: Math.random() * 3,
      st: Math.floor(Math.random() * 6), ry: .2 + Math.random() * .72, rx: (Math.random() - .5) * .56, rot: (Math.random() - .5) * .7, stirbt: null, tTod: 9, vogel: false });
    const kind = (a, b) => tier(a.g.map((ka, i) => (Math.random() < ka / 2 ? 1 : 0) + (Math.random() < b.g[i] / 2 ? 1 : 0)), [a, b]);
    const schicksal = (abT = 0) => { for (const t of pop) { if (abT && (t.tot || t.tTod <= abT)) continue; t.stirbt = null; t.tTod = 9; t.vogel = false;
      if (spiel) continue;
      for (const f of S().faktoren) if (fakt.has(f) && Math.random() > P_SEL[f][vorteil(t, f) ? 1 : 0]) { t.stirbt = f; t.tTod = Math.max(abT, 1.3) + Math.random() * (4.8 - Math.max(abT, 1.3)); break; } } };
    const zaehle = () => { const e = { gen, n: pop.length, phen: {}, allel: {}, geno: {}, umw, fakt: [...fakt].join(',') };
      GEN().forEach((gd, gi) => { const gn = [0, 0, 0]; pop.forEach(t => gn[t.g[gi]]++); e.geno[gd.id] = gn; e.phen[gd.id] = pop.filter(t => istMut(t, gi)).length; e.allel[gd.id] = pop.length ? (gn[1] + 2 * gn[2]) / (2 * pop.length) : 0; });
      return e; };
    const merke = () => { const e = zaehle(); const i = verlauf.findIndex(x => x.gen === e.gen); if (i >= 0) verlauf[i] = e; else verlauf.push(e);
      GEN().forEach((gd, gi) => { const m = mut[gd.id]; if (m && !m.dom && e.phen[gd.id] > 0) rezSichtbar = true; }); };
    const neuePopulation = (n = 20, pAllel = 0) => { pop = []; for (let i = 0; i < n; i++) pop.push(tier(GEN().map((_, gi) => gi === 0 && pAllel ? (Math.random() < pAllel ? 1 : 0) + (Math.random() < pAllel ? 1 : 0) : 0), null)); pop = misch(pop);
      gen = 1; verlauf = []; tg = 0; einT = 0; ausgestorben = false; wahlT = null; voegel = []; schicksal(); merke(); };
    const fortpflanzen = () => {
      const leb = misch(pop.filter(t => !t.stirbt && !t.gefressen)), kinder = [];
      for (let i = 0; i + 1 < leb.length; i += 2) for (let k = 0; k < WURF; k++) kinder.push(kind(leb[i], leb[i + 1]));
      // nur Eltern und Großeltern merken (für den Stammbaum)
      leb.forEach(p => { if (p.eltern) p.eltern.forEach(e => { e.eltern = null; }); });
      let neu = misch(kinder); const kmax = spiel ? KSPIEL : KMAX; if (neu.length > kmax) neu = neu.slice(0, kmax);
      // wartende Mutationen: bei einigen Nachkommen ist ein Allel verändert
      if (neu.length) for (const gid of wartet) { const gi = GEN().findIndex(g => g.id === gid); misch(neu).slice(0, Math.min(3, neu.length)).forEach(t => { if (t.g[gi] === 0) t.g[gi] = 1; t.neuMut = gid; }); mut[gid] = { dom: domWahl[gid] !== false, seit: gen + 1 }; }
      if (neu.length) wartet.clear();
      pop = neu; gen++; tg = 0; einT = 0; voegel = []; if (wahlT && !pop.includes(wahlT)) wahlT = null;
      if (fakt.has('feinde')) gensMitFeind++; umwWechsel.forEach(u => { if (gen > u.gen) u.danach = gen - u.gen; });
      if (pop.length < 2) { ausgestorben = pop.length === 0 || leb.length < 2; if (pop.length === 0) laeuft = false; }
      schicksal(); merke(); reglerBauen(); v.aktualisiere(); };
    const sofort = n => { for (let i = 0; i < n && pop.length; i++) { pop.forEach(t => { if (t.stirbt) t.tot = true; }); fortpflanzen(); sofortGen++; } };
    const umweltSetzen = w => { if (w === umw) return; umw = w; umwWechsel.push({ gen, nach: w, danach: 0 }); schicksal(tg); hg = null; };
    neuePopulation();
    // ---------- Spielmodus: Du bist der Vogel ----------
    const spielStart = () => { sz = 'spanner'; hg = null; if (!mut.farbe) { mut.farbe = { dom: domWahl.farbe !== false, seit: 1 }; } spiel = { phase: 'jagen', t: 0, dauer: 20, hell: 0, dunkel: 0, n: 0, limit: 0, daneben: 0, summe: { hell: 0, dunkel: 0 } };
      fakt.delete('feinde'); neuePopulation(KSPIEL, .3); spiel.limit = Math.floor(pop.length / 2); laeuft = false; reglerBauen(); };
    const spielRundeEnde = () => { spiel.phase = 'pause'; spielRunden++; v.aktualisiere(); };
    const spielWeiter = () => { if (!spiel) return; pop.forEach(t => { if (t.gefressen) t.stirbt = 'feinde'; }); fortpflanzen(); if (!pop.length) { spiel.phase = 'ende'; return; } spiel.phase = 'jagen'; spiel.t = 0; spiel.hell = 0; spiel.dunkel = 0; spiel.n = 0; spiel.daneben = 0; spiel.limit = Math.floor(pop.length / 2); };
    const spielEnde = () => { spiel = null; neuePopulation(); reglerBauen(); };
    const picke = t => { if (!spiel || spiel.phase !== 'jagen' || t.gefressen) return; t.gefressen = true; t.tFr = zeit; const d = istMut(t, 0); spiel[d ? 'dunkel' : 'hell']++; spiel.summe[d ? 'dunkel' : 'hell']++; spiel.n++;
      const G = geo(), p = posVon(t, G); voegel.push({ x0: p[0] > G.W / 2 ? -60 : G.W + 60, y0: G.H * .1, zx: p[0], zy: p[1], t0: zeit, spiel: true }); if (spiel.n >= spiel.limit) spielRundeEnde(); };
    // ---------- Geometrie ----------
    const geo = () => { const W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 52, 11, 17); if (!hg || hg.W !== W || hg.H !== H || hg.sz !== sz || hg.umw !== umw || hg.dk !== L.dunkel()) {
        const cv = document.createElement('canvas'), d = devicePixelRatio || 1; cv.width = Math.round(W * d); cv.height = Math.round(H * d); const k = cv.getContext('2d'); k.setTransform(d, 0, 0, d, 0, 0);
        hg = Object.assign({ cv, W, H, sz, umw, dk: L.dunkel() }, sz === 'spanner' ? malWald(k, W, H, umw === 'russ') : malLand(k, W, H, umw === 'schnee')); }
      return { W, H, fs, hg }; };
    const posVon = (t, G) => { if (sz === 'spanner') { const s = G.hg.staemme[t.st % G.hg.staemme.length], y0 = G.H * .2, y1 = G.hg.boden - G.H * .04; return [s.x + s.w / 2 + t.rx * s.w, y0 + t.ry * (y1 - y0)]; }
      const y0 = G.H * .6, y1 = G.H * .93; return [t.x * G.W, y0 + t.y * (y1 - y0)]; };
    const groesse = (t, G) => sz === 'spanner' ? (spiel ? Math.min(G.W, G.H) * .062 : Math.min(G.W, G.H) * .05) : G.H * .042 * (.7 + .55 * t.y);
    const sichtbar = () => spiel ? pop : pop.slice(0, ZEIGMAX);
    v.zeiger(C.cv, { down: p => { const G = geo(); let best = null, bd = 1e9;
      if (spiel && spiel.phase === 'pause') { spielWeiter(); v.aktualisiere(); return; }
      for (const t of sichtbar()) { if (t.tot || t.gefressen) continue; const [x, y] = posVon(t, G), gr = groesse(t, G), d = Math.hypot(p.x - x, p.y - (sz === 'spanner' ? y : y - gr * .2)); if (d < gr * (sz === 'spanner' ? .62 : 1.3) && d < bd) { bd = d; best = t; } }
      if (spiel) { if (best) picke(best); else if (spiel.phase === 'jagen') spiel.daneben++; v.aktualisiere(); return; }
      wahlT = best === wahlT ? null : best; } });
    // ---------- Zeichnen ----------
    const genoText = t => { const teile = []; GEN().forEach((gd, gi) => { const m = mut[gd.id]; if (!m) return; const M = m.dom ? gd.b : gd.b.toLowerCase(), w = m.dom ? gd.b.toLowerCase() : gd.b, k = t.g[gi]; teile.push(m.dom ? (k === 2 ? M + M : k === 1 ? M + w : w + w) : (k === 0 ? w + w : k === 1 ? w + M : M + M)); }); return teile.join(' ') || 'nur Wildtyp'; };
    const malTier = (t, x, y, gr, alpha, tint) => { if (sz === 'spanner') malFalter(c, x, y, gr, istMut(t, 0), t.va, t.rot, alpha);
      else malKaninchen(c, x, y, gr, { braun: istMut(t, 0), lang: istMut(t, 1), zaehne: istMut(t, 2), dir: t.dir, sq: t.hop > 0 ? Math.sin(t.hop * Math.PI) : 0, alpha, tint }); };
    v.loop(dt => { zeit += dt; einT += dt; const G = geo(), { W, H, fs } = G;
      if (laeuft && !spiel && pop.length) { tg += dt * tempo; if (tg >= TG) fortpflanzen(); }
      if (spiel && spiel.phase === 'jagen') { spiel.t += dt; if (spiel.t >= spiel.dauer) spielRundeEnde(); }
      c.clearRect(0, 0, W, H); c.drawImage(G.hg.cv, 0, 0, W, H);
      const karg = fakt.has('nahrung');
      if (sz === 'kaninchen') G.hg.futter.forEach(([fx, fy, q], i) => { if (karg && i % 5) return; malFutter(c, fx * W, H * .6 + (fy - .56) / .4 * H * .33, H * .05 * (.7 + q * .5), umw === 'schnee', karg); });
      // Tiere
      const liste = sichtbar().map(t => ({ t, p: posVon(t, G) })).sort((a, b) => a.p[1] - b.p[1]);
      for (const { t, p } of liste) { let alpha = 1, tint = null; const gr = groesse(t, G);
        if (t.gefressen) { if (zeit - t.tFr > .28) continue; }
        if (!spiel && t.stirbt && tg >= t.tTod) { t.tot = true; if (t.stirbt === 'feinde' && t.vogel === true) continue; alpha = 1 - (tg - t.tTod) / .9; tint = t.stirbt === 'kaelte' ? 'frost' : t.stirbt === 'nahrung' ? 'hunger' : null; if (alpha <= 0) continue; }
        if (!spiel && einT < .7) alpha = Math.min(alpha, ease(einT / .7 + .15));
        if (sz === 'kaninchen' && laeuft) { if (t.hop > 0) { t.hop += dt * tempo * 2.2; t.x += t.dir * dt * tempo * .03; if (t.hop >= 1) t.hop = 0; if (t.x < .04 || t.x > .96) { t.dir *= -1; t.x = L.clamp(t.x, .04, .96); } } else if ((t.hopT -= dt * tempo) < 0) { t.hop = .01; t.hopT = 1 + Math.random() * 4; if (Math.random() < .2) t.dir *= -1; } }
        const yy = p[1] - (t.hop > 0 ? Math.sin(t.hop * Math.PI) * gr * .6 : 0);
        malTier(t, p[0], yy, gr, alpha, tint);
        if (t === wahlT) { c.strokeStyle = '#f43f5e'; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.arc(p[0], sz === 'spanner' ? p[1] : p[1] - gr * .2, gr * (sz === 'spanner' ? .62 : 1.45), 0, TAU); c.stroke(); c.setLineDash([]); }
        if (t.neuMut && mut[t.neuMut] && gen === mut[t.neuMut].seit && !spiel) { c.fillStyle = '#facc15'; c.font = fnt(fs * 1.2, 700); c.textAlign = 'center'; c.fillText('✦', p[0] + gr * .5, p[1] - gr * .5); }
        // Greifvogel / Meise holt sich das Tier
        if (!spiel && t.stirbt === 'feinde' && !t.vogel && tg >= t.tTod - .75 && tg < t.tTod) { t.vogel = voegel.length < 4 ? true : 'ohne'; if (t.vogel === true) voegel.push({ x0: p[0] > W / 2 ? -80 : W + 80, y0: -40 + Math.random() * H * .15, zx: p[0], zy: yy, ta: t.tTod - .75, tier: t }); } }
      // Vögel
      voegel = voegel.filter(b => { let q, x, y, flap, dir;
        if (b.spiel) { q = (zeit - b.t0) / .28; if (q > 2.2) return false; } else { q = (tg - b.ta) / .75; if (q > 2.1 || q < 0) return q <= 2.1 && q >= 0 ? true : q < 0; }
        if (q <= 1) { const e = ease(q); x = lerp(b.x0, b.zx, e); y = lerp(b.y0, b.zy, e) - Math.sin(e * Math.PI) * H * .08; dir = b.zx > b.x0 ? 1 : -1; } else { const e = ease(q - 1); x = lerp(b.zx, b.zx + (b.zx > b.x0 ? 1 : -1) * W * .5, e); y = lerp(b.zy, -80, e); dir = b.zx > b.x0 ? 1 : -1; }
        flap = sz === 'spanner' ? Math.sin(zeit * 18 + b.x0) : .55 + .2 * Math.sin(zeit * 5 + b.x0); const gr = sz === 'spanner' ? Math.min(W, H) * .028 : H * .05;
        if (q > 1 && !b.spiel && sz === 'kaninchen' && b.tier) malKaninchen(c, x, y + gr * .9, gr * .45, { braun: istMut(b.tier, 0), lang: istMut(b.tier, 1), zaehne: istMut(b.tier, 2), dir, schatten: false });
        malVogel(c, x, y, gr, sz === 'spanner' ? 'meise' : 'bussard', flap, dir); return true; });
      // Kälte: Schneegestöber
      if (fakt.has('kaelte') && sz === 'kaninchen') { c.fillStyle = 'rgba(191,219,254,.16)'; c.fillRect(0, 0, W, H); while (flocken.length < 140) flocken.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.5, v: 30 + Math.random() * 50 });
        c.fillStyle = 'rgba(255,255,255,.9)'; flocken.forEach(f => { f.y += f.v * dt; f.x += Math.sin(zeit + f.r * 3) * 20 * dt; if (f.y > H) { f.y = -5; f.x = Math.random() * W; } c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); }); }
      // ---------- Anzeigen ----------
      c.textAlign = 'left';
      const aktF = S().faktoren.filter(f => fakt.has(f)).map(f => FAKT[f].name), N = pop.length;
      let txt;
      if (spiel) txt = spiel.phase === 'jagen' ? `🐦 Runde ${spielRunden + 1}: Du bist die Meise! Tippe auf Falter, die du siehst. Noch ${Math.max(0, Math.ceil(spiel.dauer - spiel.t))} s · gefressen ${spiel.n} von höchstens ${spiel.limit}` : spiel.phase === 'pause' ? `Runde ${spielRunden} vorbei – tippe ins Bild: Die übrigen Falter bekommen Nachwuchs.` : 'Die Population ist ausgestorben.';
      else if (ausgestorben || !N) txt = `☠ Generation ${gen}: Die Population ist ausgestorben.`;
      else txt = `Generation ${gen} · ${N} ${S().tiere}` + (N > ZEIGMAX ? ` (im Bild ${ZEIGMAX})` : '') + ' · ' + (tg < 1.2 ? 'neue Generation' : tg < 5 ? (aktF.length ? 'Selektion: ' + aktF.join(', ') : 'keine Selektionsfaktoren') : 'Fortpflanzung (Vererbung nach Mendel)');
      schild(c, 12, fs * 1.5, txt, spiel ? '#facc15' : '#4ade80', fs * .95);
      if (!spiel && !laeuft && N) { M.schild(c, '⏸ angehalten – „▶ Start“ drücken', 12, fs * 3.8, { k: Math.max(12, fs) / 14 }); }
      // Spiel: Zähler und Rundenbilanz
      if (spiel) { const bw = Math.min(330, W * .32), x0 = W - bw - 12; kasten(c, x0, 12, bw, fs * 6.4, 'Deine Beute', fs);
        [['hell', false, 'helle'], ['dunkel', true, 'dunkle']].forEach(([n, d, wort], i) => { malFalter(c, x0 + 26, 12 + fs * 3 + i * fs * 2, fs * 2, d, 0, 0, 1); c.fillStyle = TX(); c.font = fnt(fs); c.fillText(`${wort} Falter: diese Runde ${spiel[n]}, insgesamt ${spiel.summe[n]}`, x0 + 48, 12 + fs * 3.3 + i * fs * 2); });
        if (spiel.phase === 'pause') { const leb = pop.filter(t => !t.gefressen), dk = leb.filter(t => istMut(t, 0)).length; tafel(c, W / 2 - Math.min(260, W * .3), H * .3, Math.min(520, W * .6), `Runde ${spielRunden}: Bilanz`, `Gefressen: ${spiel.hell} helle und ${spiel.dunkel} dunkle Falter (${spiel.daneben}× daneben). Überlebt haben ${leb.length - dk} helle und ${dk} dunkle. Nur sie pflanzen sich fort – tippe, um die nächste Generation zu sehen.`, '#facc15', fs); } }
      // Diagramm im Bild
      if (zeigDia && verlauf.length) { const dw = Math.min(W * .42, 470), dh = Math.min(H * .3, 230), dx = 12, dy = H - dh - 12; kasten(c, dx, dy, dw, dh, spiel ? 'Falter je Runde' : 'Population über die Generationen', fs * .85);
        const reihen = [{ farbe: M.hd('#0284c7', '#38bdf8'), punkte: verlauf.map(e => [e.gen, e.n]) }];
        GEN().forEach(gd => { if (!mut[gd.id]) return; reihen.push({ farbe: gd.fm, punkte: verlauf.map(e => [e.gen, e.phen[gd.id] || 0]) }); if (gd.id === 'farbe') reihen.push({ farbe: gd.fw, strich: true, punkte: verlauf.map(e => [e.gen, e.n - (e.phen.farbe || 0)]) }); });
        const vs = verlauf.slice(-30), x0 = vs[0].gen;
        reihen.forEach(r => { r.punkte = r.punkte.filter(p => p[0] >= x0); });
        const ym = Math.max(10, ...vs.map(e => e.n)); miniDiagramm(c, dx, dy + fs * 2.9, dw, dh - fs * 3.1, reihen, { fs: fs * .9, xmin: x0, xmax: Math.max(x0 + 5, gen), ymin: 0, ymax: Math.ceil(ym / 10) * 10, xLabel: 'Generation' });
        let lx = dx + 12; c.font = fnt(fs * .75, 600); c.textAlign = 'left'; const leg = [['gesamt', M.hd('#0284c7', '#38bdf8')]].concat(GEN().filter(gd => mut[gd.id]).flatMap(gd => gd.id === 'farbe' ? [[gd.mut, gd.fm], [gd.wild, gd.fw]] : [[gd.mut, gd.fm]]));
        leg.forEach(([t2, f]) => { c.fillStyle = f; c.fillText('■ ' + t2, lx, dy + fs * 2.75); lx += c.measureText('■ ' + t2).width + 12; }); }
      // Allelanteile
      const mg = GEN().filter(gd => mut[gd.id]);
      if (zeigAllel && mg.length && pop.length && !(spiel && spiel.phase === 'pause')) { const aw = Math.min(W * .3, 330), zh = fs * 3.4, ah = fs * 2 + mg.length * zh, ax = W - aw - 12, ay = H - ah - 12, e = verlauf[verlauf.length - 1]; kasten(c, ax, ay, aw, ah, 'Allelanteile (Genpool)', fs * .85);
        mg.forEach((gd, i) => { const m = mut[gd.id], gn = e.geno[gd.id], n = e.n || 1, y = ay + fs * 2.1 + i * zh, M = m.dom ? gd.b : gd.b.toLowerCase(), w = m.dom ? gd.b.toLowerCase() : gd.b;
          c.fillStyle = TX(); c.font = fnt(fs * .8, 600); c.textAlign = 'left'; c.fillText(`${gd.name}: Allel ${M} (${gd.mut}, ${m.dom ? 'dominant' : 'rezessiv'}) ${zk(e.allel[gd.id] * 100, 0)} %`, ax + 10, y + fs * .6);
          let bx = ax + 10; const bw2 = aw - 20; [[gn[0], w + w, gd.fw], [gn[1], m.dom ? M + w : w + M, m.dom ? gd.fm : gd.fw], [gn[2], M + M, gd.fm]].forEach(([k, lab, f], j) => { const ww = bw2 * k / n; if (ww <= 0) return; c.fillStyle = f; c.globalAlpha = j === 1 ? .7 : 1; c.fillRect(bx, y + fs * 1.1, ww, fs * 1.3); c.globalAlpha = 1; c.strokeStyle = 'rgba(15,23,42,.9)'; c.strokeRect(bx, y + fs * 1.1, ww, fs * 1.3); if (ww > fs * 2.2) { c.fillStyle = '#0f172a'; c.font = fnt(fs * .75, 700); c.textAlign = 'center'; c.fillText(lab, bx + ww / 2, y + fs * 2.05); } bx += ww; }); }); }
      // Stammbaum des gewählten Tiers
      if (wahlT && !spiel) { const sw = Math.min(W * .42, 430), sh = fs * 14, sx = W - sw - 12, sy = 12; kasten(c, sx, sy, sw, sh, 'Stammbaum des markierten Tiers', fs * .9);
        const knoten = (t, x, y, gr2) => { if (!t) { c.fillStyle = MU(); c.font = fnt(fs * .75); c.textAlign = 'center'; c.fillText('unbekannt', x, y + 4); return; } c.save(); if (sz === 'kaninchen') malKaninchen(c, x, y, gr2 * .55, { braun: istMut(t, 0), lang: istMut(t, 1), zaehne: istMut(t, 2), dir: 1 }); else malFalter(c, x, y, gr2 * 1.5, istMut(t, 0), t.va, 0, 1); c.restore();
          c.fillStyle = GELB(); c.font = fnt(fs * .78, 700); c.textAlign = 'center'; c.fillText(genoText(t), x, y + gr2 * 1.05); };
        const e1 = wahlT.eltern, gr2 = fs * 1.5, yK = sy + sh - fs * 2.6, yE = sy + sh * .52, yG = sy + fs * 3.5, mx = sx + sw / 2;
        c.strokeStyle = 'rgba(148,163,184,.6)'; c.lineWidth = 1.5;
        if (e1) { [0, 1].forEach(i => { const ex = mx + (i ? 1 : -1) * sw * .24; c.beginPath(); c.moveTo(mx, yK - gr2 * .8); c.lineTo(mx, yE + gr2 * 1.6); c.lineTo(ex, yE + gr2 * 1.6); c.lineTo(ex, yE + gr2 * 1.2); c.stroke(); const g2 = e1[i].eltern;
          if (g2) [0, 1].forEach(j => { const gx = ex + (j ? 1 : -1) * sw * .11; c.beginPath(); c.moveTo(ex, yE - gr2 * .8); c.lineTo(ex, yG + gr2 * 1.5); c.lineTo(gx, yG + gr2 * 1.5); c.lineTo(gx, yG + gr2 * 1.2); c.stroke(); knoten(g2[j], gx, yG, gr2 * .8); }); else { c.fillStyle = MU(); c.font = fnt(fs * .72); c.textAlign = 'center'; c.fillText('Gründertier', ex, yG + gr2 * .4); }
          knoten(e1[i], ex, yE, gr2); }); } else { c.fillStyle = MU(); c.font = fnt(fs * .8); c.textAlign = 'center'; c.fillText('Gründertier der Population – Eltern unbekannt', mx, yE); }
        knoten(wahlT, mx, yK, gr2); }
      if (!spiel && !N) tafel(c, W / 2 - Math.min(250, W * .3), H * .35, Math.min(500, W * .6), 'Ausgestorben', 'Es haben zu wenige Tiere überlebt, um sich fortzupflanzen. Starte eine neue Population (↺) und versuche es mit weniger Selektionsfaktoren oder einer passenden Mutation.', '#ef4444', fs);
    });
    // ---------- Regler ----------
    let zeigDia = true, zeigAllel = true, startKnopf = null;
    const reglerBauen = () => { v.regler.innerHTML = '';
      if (spiel) { v.regler.append(v.titel('🐦 Spielmodus: Du bist die Meise'), v.text('Tippe auf Falter, die du auf der Rinde entdeckst. Pro Runde darfst du höchstens die Hälfte fressen. Die übrigen pflanzen sich fort – ihre Erbanlagen gehen an die nächste Generation.'),
          v.titel('Birken'), v.wahl(S().umwelt, umw, w => { umweltSetzen(w); }), v.titel('Erbgang der dunklen Farbe'), v.wahl([[true, 'dunkel dominant (wie in der Natur)'], [false, 'dunkel rezessiv']], mut.farbe ? mut.farbe.dom : true, w => { mut.farbe.dom = w; domWahl.farbe = w; merke(); }),
          h('div', { class: 'reihe' }, v.knopf('▶ Nächste Runde', () => { if (spiel.phase !== 'jagen') spielWeiter(); else spielRundeEnde(); }, 'prim'), v.knopf('✖ Spiel beenden', () => spielEnde())),
          kaestchen('Diagramm im Bild', zeigDia, a => { zeigDia = a; })); return; }
      const mb = h('div', {});
      GEN().forEach(gd => { const m = mut[gd.id];
        if (m) mb.append(h('p', { class: 'hint' }, `✓ ${gd.name}: ${gd.mut} – ${m.dom ? 'dominant' : 'rezessiv'} (seit Generation ${m.seit})`));
        else if (wartet.has(gd.id)) mb.append(h('p', { class: 'hint' }, `⏳ ${gd.name}: ${gd.mut} – tritt in der nächsten Generation bei einigen Nachkommen auf`));
        else { if (domWahl[gd.id] == null) domWahl[gd.id] = true; mb.append(h('div', { style: 'margin:6px 0 2px;font-weight:700' }, `${gd.name}: ${gd.mut}`), v.wahl([[true, 'dominant'], [false, 'rezessiv']], domWahl[gd.id], w => { domWahl[gd.id] = w; }),
          v.knopf('🧬 Mutation einführen', () => { wartet.add(gd.id); L.toast('Die Mutation tritt bei einigen Nachkommen der nächsten Generation auf.'); reglerBauen(); }, 'prim')); } });
      startKnopf = v.knopf(laeuft ? '⏸ Pause' : '▶ Start', () => { laeuft = !laeuft; startKnopf.textContent = laeuft ? '⏸ Pause' : '▶ Start'; }, 'prim');
      v.regler.append(v.titel('Tierart'), v.wahl([['spanner', '🦋 Birkenspanner'], ['kaninchen', '🐇 Kaninchen']], sz, w => { sz = w; umw = S().umwelt[0][0]; mut = {}; wartet.clear(); fakt = new Set([...fakt].filter(f => S().faktoren.includes(f))); hg = null; neuePopulation(); reglerBauen(); }),
        v.titel('Ablauf'), h('div', { class: 'reihe' }, startKnopf, v.knopf('⏭ 1 Generation', () => sofort(1)), v.knopf('⏩ 10', () => sofort(10)), v.knopf('↺ Neu', () => { mut = {}; wartet.clear(); neuePopulation(); reglerBauen(); })),
        v.slider({ label: 'Tempo', min: .5, max: 4, step: .5, wert: tempo, format: x => zk(x, 1) + '×', onInput: x => { tempo = x; } }),
        v.titel('Lebensraum'), v.wahl(S().umwelt, umw, w => umweltSetzen(w)),
        v.titel('Selektionsfaktoren'), ...S().faktoren.map(f => kaestchen(FAKT[f].em + ' ' + FAKT[f].name, fakt.has(f), a => { if (a) fakt.add(f); else fakt.delete(f); schicksal(tg); })),
        v.titel('Mutation (neues Allel)'), mb,
        v.titel('Anzeige'), kaestchen('Diagramm im Bild', zeigDia, a => { zeigDia = a; }), kaestchen('Allelanteile', zeigAllel, a => { zeigAllel = a; }),
        v.text('Tippe ein Tier an: Stammbaum mit Erbanlagen (Großbuchstabe = dominantes Allel).'),
        sz === 'spanner' ? h('div', {}, v.titel('Spielmodus'), v.knopf('🐦 Du bist der Vogel!', () => spielStart(), 'prim')) : '');
    };
    reglerBauen();
    v.schritte([
      { text: 'Starte die Population der <b>Birkenspanner</b> ohne Selektionsfaktoren und beobachte mindestens 4 Generationen. Wie verändert sich die Zahl der Falter?', ziel: 'Generation 5 erreichen.', pruef: () => gen >= 5 },
      { text: 'Führe die Mutation <b>dunkle Flügelfarbe</b> ein (in der Natur ist sie <b>dominant</b>). Wie viele dunkle Falter gibt es in der nächsten Generation?', ziel: 'Mutation Flügelfarbe ist aufgetreten.', pruef: () => sz === 'spanner' && !!mut.farbe },
      { text: 'Stelle <b>rußige Birken</b> ein (Industriezeitalter) und schalte die <b>Fressfeinde</b> ein. Beobachte 6 Generationen: Wie ändert sich der Anteil der dunklen Falter?', ziel: 'Rußige Birken, Fressfeinde, 6 Generationen.', pruef: () => sz === 'spanner' && umw === 'russ' && fakt.has('feinde') && gensMitFeind >= 6, tipp: 'Mit „⏩ 10“ geht es schneller. Achte auf das Diagramm und die Allelanteile.' },
      { text: 'Die Luft wird sauberer: Wechsle zu <b>hellen Birken</b>. Was passiert jetzt? Verschwindet das Allel für „dunkel“ ganz?', ziel: 'Nach einem Wechsel zu hellen Birken 5 Generationen.', pruef: () => umwWechsel.some(u => u.nach === 'hell' && u.danach >= 5) },
      { text: 'Wechsle zu den <b>Kaninchen</b>. Führe <b>langes Fell</b> als <b>rezessive</b> Mutation ein und schalte die <b>Kälte</b> ein. Nach wie vielen Generationen siehst du das erste Kaninchen mit langem Fell? Warum dauert es so lange?', ziel: 'Rezessives Merkmal wird sichtbar.', pruef: () => sz === 'kaninchen' && rezSichtbar },
      { text: '<b>Spielmodus</b> (Birkenspanner): Sei selbst der Vogel! Spiele mindestens <b>3 Runden</b> – einmal auf hellen, einmal auf rußigen Birken.', ziel: '3 Spielrunden.', pruef: () => spielRunden >= 3 },
      { text: 'Öffne die <b>📊 Auswertung</b>: Erkläre mit den Begriffen Mutation, Variation, Überproduktion, Selektion und Vererbung, wie sich die Population angepasst hat.' }]);
    v.live = true;
    v.auswertung(() => { const out = [], mg = GEN().filter(gd => mut[gd.id]);
      if (verlauf.length > 1) { const reihen = [{ name: 'alle', farbe: '#2563eb', punkte: verlauf.map(e => [e.gen, e.n]) }]; mg.forEach((gd, i) => reihen.push({ name: gd.mut, farbe: ['#78350f', '#7c3aed', '#0891b2'][GEN().indexOf(gd)], punkte: verlauf.map(e => [e.gen, e.phen[gd.id]]) }));
        out.push(v.titel(spiel ? 'Falter je Runde' : 'Populationsgröße'), v.diagramm({ xLabel: 'Generation', yLabel: 'Anzahl', xmin: verlauf[0].gen, ymin: 0, reihen }));
        if (mg.length) out.push(v.titel('Anteil der mutierten Allele im Genpool'), v.diagramm({ xLabel: 'Generation', yLabel: 'Allelanteil in %', xmin: verlauf[0].gen, ymin: 0, ymax: 100, reihen: mg.map(gd => ({ name: gd.mut + ' (' + (mut[gd.id].dom ? 'dominant' : 'rezessiv') + ')', farbe: ['#78350f', '#7c3aed', '#0891b2'][GEN().indexOf(gd)], punkte: verlauf.map(e => [e.gen, e.allel[gd.id] * 100]) })) }));
        out.push(v.tabelle(['Gen.', 'Tiere', ...mg.map(gd => gd.mut), 'Umwelt / Faktoren'], verlauf.slice(-8).map(e => [e.gen, e.n, ...mg.map(gd => `${e.phen[gd.id]} (${zk(e.allel[gd.id] * 100, 0)} % Allele)`), (SEL[sz].umwelt.find(u => u[0] === e.umw) || ['', e.umw])[1] + (e.fakt ? ' · ' + e.fakt.split(',').map(f => FAKT[f] ? FAKT[f].name : f).join(', ') : '')]))); }
      out.push(v.merke('Natürliche Selektion (Darwin):', 'Die Tiere einer Art unterscheiden sich (Variation) – neue Merkmale entstehen zufällig durch Mutation. Es werden mehr Nachkommen geboren, als überleben können. Tiere mit vorteilhaften Merkmalen überleben häufiger und haben mehr Nachkommen. Sie vererben ihre Allele. So wird die Population über viele Generationen an ihre Umwelt angepasst.'),
        v.merke('Industriemelanismus:', 'Um 1850 waren in englischen Industriegebieten die Birken schwarz vom Ruß. Dunkle Birkenspanner waren dort gut getarnt und wurden seltener von Vögeln gefressen – nach 50 Jahren waren fast alle Falter dunkel. Seit die Luft sauberer ist, sind wieder die hellen Falter häufig.'),
        v.merke('Dominant und rezessiv:', 'Ein dominantes Allel zeigt sich schon, wenn es einmal vorhanden ist. Ein rezessives Allel zeigt sich nur, wenn es doppelt vorhanden ist (reinerbig). Mischerbige Tiere tragen es unsichtbar weiter – deshalb verschwindet ein rezessives Allel durch Selektion fast nie ganz.'),
        v.merke('Wichtig:', 'Die Tiere passen sich nicht absichtlich an. Die Mutation entsteht zufällig – die Umwelt „wählt“ nur aus, wer überlebt.'));
      return out; });
    v.intern = {
      setze: o => { if (o.sz && o.sz !== sz) { sz = o.sz; umw = S().umwelt[0][0]; mut = {}; wartet.clear(); hg = null; neuePopulation(); } if (o.umw) umweltSetzen(o.umw); if (o.fakt) { fakt = new Set(o.fakt); schicksal(tg); } if (o.tempo) tempo = o.tempo; if (o.laeuft != null) laeuft = o.laeuft; if (o.tg != null) tg = o.tg; if (o.n) neuePopulation(o.n, o.p || 0); if (o.wahl != null) wahlT = pop[o.wahl] || null; reglerBauen(); },
      mutation: (gid, dom = true) => { domWahl[gid] = dom; wartet.add(gid); reglerBauen(); },
      generationen: n => sofort(n),
      zustand: () => ({ gen, n: pop.length, letzte: verlauf[verlauf.length - 1], ausgestorben, mut: JSON.parse(JSON.stringify(mut)), rezSichtbar, spielRunden }),
      // Mendel-Test: k1, k2 = Zahl der mutierten Allele der Eltern; liefert Anteile der Nachkommen mit 0/1/2 mutierten Allelen
      kreuzung: (k1, k2, n = 40000) => { const a = { g: [k1, 0, 0] }, b = { g: [k2, 0, 0] }, z3 = [0, 0, 0]; for (let i = 0; i < n; i++) z3[kind(a, b).g[0]]++; return z3.map(x => x / n); },
      ueberleben: (f, gut) => P_SEL[f][gut ? 1 : 0],
      spielStart, spielWeiter, spielRundeEnde, picke: dunkel => { const t = pop.find(t => !t.gefressen && istMut(t, 0) === dunkel); if (t) picke(t); return !!t; },
      spiel: () => spiel && { phase: spiel.phase, hell: spiel.hell, dunkel: spiel.dunkel, limit: spiel.limit, n: pop.length } };
  }
});

/* =====================================================================
   2) Genexpression: Transkription und Translation (Proteinbiosynthese)
   Standard-Code: Reihenfolge der Basen U, C, A, G für 1., 2. und 3. Base.
   ===================================================================== */
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', BIDX = { U: 0, C: 1, A: 2, G: 3 }, BASEN4 = 'UCAG';
const codon2as = cd => CODE[BIDX[cd[0]] * 16 + BIDX[cd[1]] * 4 + BIDX[cd[2]]];
const AS = { F: ['Phe', 'Phenylalanin', 'u'], L: ['Leu', 'Leucin', 'u'], I: ['Ile', 'Isoleucin', 'u'], M: ['Met', 'Methionin', 'u'], V: ['Val', 'Valin', 'u'], S: ['Ser', 'Serin', 'p'], P: ['Pro', 'Prolin', 'u'],
  T: ['Thr', 'Threonin', 'p'], A: ['Ala', 'Alanin', 'u'], Y: ['Tyr', 'Tyrosin', 'p'], H: ['His', 'Histidin', 'b'], Q: ['Gln', 'Glutamin', 'p'], N: ['Asn', 'Asparagin', 'p'], K: ['Lys', 'Lysin', 'b'],
  D: ['Asp', 'Asparaginsäure', 's'], E: ['Glu', 'Glutaminsäure', 's'], C: ['Cys', 'Cystein', 'p'], W: ['Trp', 'Tryptophan', 'u'], R: ['Arg', 'Arginin', 'b'], G: ['Gly', 'Glycin', 'u'], '*': ['Stopp', 'Stopp-Codon', 'x'] };
const AS_KL = { u: ['unpolar (wasserabweisend)', '#f59e0b'], p: ['polar (wasserliebend)', '#22c55e'], s: ['sauer (negativ geladen)', '#ef4444'], b: ['basisch (positiv geladen)', '#3b82f6'], x: ['Stopp', '#64748b'] };
const BFARBE = { A: '#e11d48', T: '#d97706', U: '#9333ea', G: '#16a34a', C: '#2563eb' };
const KOMP = { A: 'T', T: 'A', G: 'C', C: 'G' }, ZU_RNA = { A: 'U', T: 'A', G: 'C', C: 'G' }, ANTI = { A: 'U', U: 'A', G: 'C', C: 'G' };
// Modellgen (codierender Strang 5'→3'): Promotor mit TATA-Box · 5'-Ende · offenes Leseraster (11 Aminosäuren + Stopp) · 3'-Ende · Terminator
const PROM = 'CTATAAAG', UTR5 = 'GCC', ORF = 'ATGGCCAAGTGGGAGCTGAAATTCGGTAATTACTAA', UTR3 = 'GCA', TERM = 'TTTT';
const GEN0 = PROM + UTR5 + ORF + UTR3 + TERM, NP = PROM.length, NT = TERM.length;
const uebersetze = m => { const s = m.indexOf('AUG'); if (s < 0) return { start: -1, codons: [], aa: '', stop: false };
  const codons = [], aa = []; let stop = false; for (let i = s; i + 3 <= m.length; i += 3) { const cd = m.slice(i, i + 3), a = codon2as(cd); codons.push(cd); if (a === '*') { stop = true; break; } aa.push(a); }
  return { start: s, codons, aa: aa.join(''), stop }; };
const rnaVon = arr => arr.slice(NP, arr.length - NT).join('').replace(/T/g, 'U');
const TR0 = uebersetze(rnaVon(GEN0.split('')));
const MUT_BSP = { original: ['Original-Gen', null], stumm: ['Stumme Mutation (AAA → AAG)', ['tausch', 31, 'G']], missense: ['Missense (GAG → GTG)', ['tausch', 24, 'T']], nonsense: ['Nonsense (TGG → TAG)', ['tausch', 21, 'A']],
  insertion: ['Rasterschub: Insertion', ['ein', 17, 'G']], deletion: ['Rasterschub: Deletion', ['weg', 17]], start: ['Start-Codon zerstört (ATG → ACG)', ['tausch', 12, 'C']], promotor: ['TATA-Box zerstört', ['tausch', 2, 'G']] };
const aufhellen = (f, q) => { const x = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)); return `rgb(${x.map(k => Math.round(k + (255 - k) * q)).join(',')})`; };
// Codesonne: innen 1. Base (5'), dann 2. und 3. Base, außen die Aminosäure
const malSonne = (c, cx, cy, R, hl) => { const r1 = R * .2, r2 = R * .38, r3 = R * .56, r4 = R * .72, a0 = -Math.PI / 2;
  c.save(); c.shadowColor = M.hd('rgba(20,30,50,.18)', 'rgba(0,0,0,.4)'); c.shadowBlur = 14; c.fillStyle = M.farbe('surface'); c.beginPath(); c.arc(cx, cy, R * 1.04, 0, TAU); c.fill(); c.restore();
  const sektor = (ri, ra, w1, w2, fill, stroke) => { c.beginPath(); c.arc(cx, cy, ra, w1, w2); c.arc(cx, cy, ri, w2, w1, true); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
  const txt = (t, r, w, fs, farbe, gew = 700) => { c.save(); c.translate(cx + Math.cos(w) * r, cy + Math.sin(w) * r); let rot = w + Math.PI / 2; if (Math.sin(w) > .2) rot += Math.PI; c.rotate(rot); c.fillStyle = farbe; c.font = fntK(fs, gew); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); };
  const radialTxt = (t, r, w, fs, farbe) => { c.save(); c.translate(cx + Math.cos(w) * r, cy + Math.sin(w) * r); let rot = w; const links = Math.cos(w) < 0; if (links) rot += Math.PI; c.rotate(rot); c.fillStyle = farbe; c.font = fntK(fs, 700); c.textAlign = links ? 'right' : 'left'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); };
  for (let i = 0; i < 4; i++) { const b1 = BASEN4[i], w1 = a0 + i * TAU / 4, w2 = w1 + TAU / 4, on1 = hl && hl[0] === b1;
    sektor(r1, r2, w1, w2, on1 ? BFARBE[b1] : aufhellen(BFARBE[b1], .55), '#0f172a'); txt(b1, (r1 + r2) / 2, (w1 + w2) / 2, R * .1, on1 ? '#fff' : '#0f172a', 800);
    for (let j = 0; j < 4; j++) { const b2 = BASEN4[j], v1 = w1 + j * TAU / 16, v2 = v1 + TAU / 16, on2 = on1 && hl[1] === b2;
      sektor(r2, r3, v1, v2, on2 ? BFARBE[b2] : aufhellen(BFARBE[b2], .7), '#0f172a'); txt(b2, (r2 + r3) / 2, (v1 + v2) / 2, R * .07, on2 ? '#fff' : '#0f172a', 800);
      let lauf = 0;
      for (let k = 0; k < 4; k++) { const b3 = BASEN4[k], u1 = v1 + k * TAU / 64, u2 = u1 + TAU / 64, on3 = on2 && hl[2] === b3;
        sektor(r3, r4, u1, u2, on3 ? BFARBE[b3] : aufhellen(BFARBE[b3], .8), '#0f172a'); txt(b3, (r3 + r4) / 2, (u1 + u2) / 2, R * .05, on3 ? '#fff' : '#0f172a', 800);
        const a = CODE[i * 16 + j * 4 + k], an = k < 3 ? CODE[i * 16 + j * 4 + k + 1] : null;
        if (a !== an) { const s1 = v1 + (k - lauf) * TAU / 64, s2 = u2, onA = hl && on2 && [...Array(lauf + 1)].some((_, q) => hl[2] === BASEN4[k - q]);
          const kl = AS[a][2]; sektor(r4 + 1, R, s1, s2, onA ? AS_KL[kl][1] : aufhellen(AS_KL[kl][1], .65), '#0f172a');
          const lab = a === '*' ? 'Stopp' : AS[a][0] + (i === 2 && j === 0 && k === 3 ? ' (Start)' : ''); radialTxt(lab, r4 + R * .03, (s1 + s2) / 2, R * (lauf ? .058 : .048), onA ? '#fff' : '#0f172a'); lauf = 0; } else lauf++; } } }
  c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(cx, cy, r1 - 1, 0, TAU); c.fill(); c.fillStyle = '#0f172a'; c.font = fntK(R * .085, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("5'", cx, cy - R * .04); c.font = fntK(R * .05, 600); c.fillText('→ außen', cx, cy + R * .07); c.textBaseline = 'alphabetic'; };

L.versuch({ id: 'genexpression', fach: 'biologie', bereich: 'Genetik', icon: '🧫', titel: 'Vom Gen zum Protein: Transkription und Translation', jg: '9–10',
  kurz: 'Die RNA-Polymerase liest ein Gen ab, die mRNA wandert durch die Kernpore zum Ribosom, tRNAs bringen Aminosäuren, das Protein faltet sich. Mutationen einbauen: stumm, Missense, Nonsense, Rasterschub. Mit Codesonne.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let dna = GEN0.split(''), phase = 'bereit', pt = 0, pos = NP, mrna = '', laeuft = false, tempo = 1, zeit = 0;
    let tr = null, kA = 1, sub = 0, kette = [], weg = [], prot = null, sonne = false, codonWahl = null, zeigVgl = true, fertigZahl = 0, klassen = new Set(), mutZahl = 0, phasenGesehen = new Set();
    let trD = uebersetze(rnaVon(dna)), startKnopf = null;
    const promOk = () => dna.slice(1, 7).join('') === 'TATAAA';
    const neu = () => { phase = 'bereit'; pt = 0; pos = NP; mrna = ''; tr = null; kA = 1; sub = 0; kette = []; weg = []; prot = null; trD = uebersetze(rnaVon(dna)); };
    const klasse = () => { const s = dna.join('');
      if (s === GEN0) return { name: 'Original-Gen', text: `Unverändertes Gen: Es entsteht das normale Protein aus ${TR0.aa.length} Aminosäuren.`, farbe: '#4ade80' };
      if (!promOk()) return { name: 'Mutation im Promotor', text: 'Die TATA-Box ist verändert. Die RNA-Polymerase erkennt den Promotor nicht mehr – das Gen wird nicht abgelesen, es entsteht kein Protein.', farbe: '#ef4444' };
      if (trD.start < 0) return { name: 'Start-Codon zerstört', text: 'Die mRNA enthält kein AUG mehr. Das Ribosom findet keinen Startpunkt – es entsteht kein Protein.', farbe: '#ef4444' };
      const dl = s.length - GEN0.length, a0 = TR0.aa, a1 = trD.aa;
      if (dl % 3 !== 0) { let i = [...a1].findIndex((x, k) => x !== a0[k]); if (i < 0) i = a1.length;
        return { name: `Rasterschub-Mutation (${dl > 0 ? 'Insertion' : 'Deletion'})`, text: `Durch ${dl > 0 ? 'eine eingefügte' : 'eine fehlende'} Base ist das Leseraster ab der Mutation verschoben. Ab Aminosäure ${i + 1} stimmt nichts mehr${trD.stop ? `, und schon nach ${a1.length} Aminosäuren folgt ein Stopp-Codon` : ''}. Das Protein ist funktionslos.`, farbe: '#ef4444' }; }
      if (dl !== 0) return { name: 'Insertion/Deletion ohne Rasterschub', text: `${Math.abs(dl)} Basen (ein Vielfaches von 3) wurden ${dl > 0 ? 'eingefügt' : 'entfernt'}. Das Leseraster bleibt, aber Aminosäuren kommen hinzu oder fehlen.`, farbe: '#f59e0b' };
      if (trD.start !== TR0.start) return { name: 'Neues Start-Codon', text: 'Vor dem eigentlichen Start ist ein neues AUG entstanden. Das Ribosom beginnt dort – in einem anderen Leseraster entsteht ein ganz anderes Eiweiß.', farbe: '#ef4444' };
      const unterschied = []; for (let i = 0; i < s.length; i++) if (s[i] !== GEN0[i]) unterschied.push(i);
      const o0 = NP + TR0.start, o1 = o0 + TR0.codons.length * 3;
      if (a1 === a0 && trD.stop) return unterschied.some(i => i >= o0 && i < o1) ? { name: 'Stumme Mutation', text: 'Ein Codon ist verändert, es codiert aber für dieselbe Aminosäure (der genetische Code ist „redundant“: viele Aminosäuren haben mehrere Codons). Das Protein bleibt gleich.', farbe: '#4ade80' }
        : { name: 'Mutation außerhalb des Leserasters', text: 'Die Veränderung liegt nicht zwischen Start- und Stopp-Codon. Das Protein bleibt gleich.', farbe: '#4ade80' };
      if (!trD.stop || a1.length > a0.length) return { name: 'Stopp-Codon verloren', text: 'Das Stopp-Codon ist verändert. Das Ribosom liest weiter' + (trD.stop ? ' bis zum nächsten Stopp-Codon – das Protein wird länger.' : ' bis zum Ende der mRNA – das Protein ist unvollständig und wird abgebaut.'), farbe: '#f59e0b' };
      if (a1.length < a0.length) { const cd = trD.codons[trD.codons.length - 1]; return { name: 'Nonsense-Mutation', text: `Ein Codon ist zum Stopp-Codon ${cd} geworden. Die Kette bricht nach ${a1.length} statt ${a0.length} Aminosäuren ab – das Protein ist meist funktionslos.`, farbe: '#ef4444' }; }
      const di = [...a1].map((x, k) => x !== a0[k] ? k : -1).filter(k => k >= 0), w = di.map(k => `${AS[a0[k]][0]} → ${AS[a1[k]][0]} (Nr. ${k + 1})`).join(', ');
      return { name: 'Missense-Mutation', text: `Eine Aminosäure ist ausgetauscht: ${w}. Das Protein kann sich anders falten und seine Aufgabe schlechter erfüllen.` + (di.some(k => a0[k] === 'E' && a1[k] === 'V') ? ' Genau so ein Austausch (Glu → Val) im Hämoglobin verursacht die Sichelzellanämie.' : ''), farbe: '#f59e0b' }; };
    const mutiere = (art, i, b) => { if (art === 'tausch') dna[i] = b; else if (art === 'ein') dna.splice(i, 0, b); else if (art === 'weg') dna.splice(i, 1); mutZahl++; neu(); v.amObjektZu(); if (startKnopf) startKnopf.textContent = '▶ Start'; laeuft = false; v.aktualisiere(); };
    const beispiel = k => { dna = GEN0.split(''); const m = MUT_BSP[k][1]; if (m) mutiere(...m); else { neu(); laeuft = false; v.aktualisiere(); } };
    const starten = () => { if (['bereit', 'fertig', 'fehl', 'keinstart'].includes(phase)) { neu(); phase = 'binden'; } laeuft = true; };
    const sofortFertig = () => { if (phase === 'bereit' || phase === 'fertig' || phase === 'fehl' || phase === 'keinstart') starten(); let n = 0; while (!['fertig', 'fehl', 'keinstart'].includes(phase) && n++ < 20000) schritt(.05); };
    // ---------- Ablauf ----------
    const exportDauer = () => 1.4 + mrna.length * .045;
    const initDauer = () => tr && tr.start >= 0 ? 1.2 + tr.start * .12 + .9 : 1.2 + mrna.length * .06;
    const ZYK = 1.7, ANK = .7, BIND = 1.1;
    const schritt = s => { pt += s; phasenGesehen.add(phase);
      if (phase === 'binden') { if (pt >= 1.4) { pt = 0; if (!promOk()) { phase = 'fehl'; klassen.add(klasse().name); } else { phase = 'trans'; pos = NP; } } }
      else if (phase === 'trans') { while (pt >= .16 && phase === 'trans') { pt -= .16; if (pos < dna.length - NT) { mrna += ZU_RNA[KOMP[dna[pos]]]; pos++; } else { phase = 'term'; pt = 0; } } }
      else if (phase === 'term') { if (pt >= 1.4) { phase = 'export'; pt = 0; tr = uebersetze(mrna); } }
      else if (phase === 'export') { if (pt >= exportDauer()) { phase = 'init'; pt = 0; } }
      else if (phase === 'init') { if (pt >= initDauer()) { pt = 0; if (tr.start < 0) { phase = 'keinstart'; klassen.add(klasse().name); } else { phase = 'transl'; kette = ['M']; kA = 1; sub = 0; } } }
      else if (phase === 'transl') { const ende = kA >= tr.codons.length, stopp = !ende && codon2as(tr.codons[kA]) === '*'; const alt = sub; sub += s;
        if (ende) { if (sub > .8) { phase = 'release'; pt = 0; } }
        else if (stopp) { if (sub > 1.1) { phase = 'release'; pt = 0; } }
        else { if (alt < BIND && sub >= BIND) kette.push(codon2as(tr.codons[kA])); if (sub >= ZYK) { weg.push({ k: kA - 1, t: 0 }); kA++; sub = 0; } } pt = 0; }
      else if (phase === 'release') { if (pt >= 1.6) { phase = 'falten'; pt = 0; } }
      else if (phase === 'falten') { if (pt >= 4) { phase = 'fertig'; pt = 0; fertigZahl++; klassen.add(klasse().name); v.aktualisiere(); } }
      weg.forEach(w => { w.t += s; }); weg = weg.filter(w => w.t < 1.2); };
    // ---------- Geometrie ----------
    const geo = () => { const W = C.w, H = C.h, n = dna.length, d = Math.min(30, (W - 80) / (n + 1)), bh = d * 1.15, fs = L.clamp(Math.min(W, H) / 52, 11, 17), m = Math.max(mrna.length, 1);
      const yMid = H * .2; return { W, H, n, d, bh, fs, x0: (W - n * d) / 2, yMid, yR: yMid + bh * 2 + 18, yE: H * .41, yMb: H * .735, xm0: (W - m * d) / 2 }; };
    const lift = (i, G) => { if (phase !== 'trans' && phase !== 'term' && phase !== 'binden') return 0; let f = 0;
      if (phase === 'trans') { const a = pos - 9, b = pos + 1; f = i < a - 2 || i > b + 2 ? 0 : i < a ? (i - a + 3) / 3 : i > b ? (b + 3 - i) / 3 : 1; }
      else if (phase === 'term') { const a = pos - 9, b = pos + 1, q = Math.max(0, 1 - pt / .8); f = (i < a - 2 || i > b + 2 ? 0 : i < a ? (i - a + 3) / 3 : i > b ? (b + 3 - i) / 3 : 1) * q; }
      return ease(L.clamp(f, 0, 1)) * G.bh * 1.25; };
    const xCodon = (k, G) => G.xm0 + (tr.start + 3 * k + 1.5) * G.d; /* Mitte von Codon k (k = 0: Start-Codon) */
    const ribX = G => { if (phase === 'init') { const q = L.clamp(pt / (initDauer() - .9), 0, 1); return tr.start >= 0 ? lerp(G.xm0 + 1.5 * G.d, xCodon(1, G) - 1.5 * G.d, ease(q)) : lerp(G.xm0, G.xm0 + mrna.length * G.d, q); }
      if (phase === 'transl') { const x = xCodon(kA, G) - 1.5 * G.d; return sub > BIND && !(kA >= tr.codons.length || codon2as(tr.codons[kA]) === '*') ? lerp(x, x + 3 * G.d, ease((sub - BIND) / (ZYK - BIND))) : x; }
      return xCodon(Math.min(kA, tr.codons.length), G) - 1.5 * G.d; };
    // ---------- Zeichenhilfen ----------
    const basePl = (x, y, w, hh, b, alpha = 1, rna) => { const f = BFARBE[b]; c.globalAlpha = alpha; const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, f); g.addColorStop(.45, aufhellen(f, .35)); g.addColorStop(1, f);
      c.fillStyle = g; L.rr(c, x + w * .09, y, w * .82, hh, Math.min(4, w * .2)); c.fill(); if (rna) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.stroke(); }
      c.fillStyle = '#fff'; c.font = fntK(w * .56, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b, x + w / 2, y + hh / 2 + 1); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; };
    const rueckgrat = (pts, farbe, w) => { if (pts.length < 2) return; c.strokeStyle = farbe; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      c.fillStyle = aufhellen(farbe.startsWith('#') ? farbe : '#64748b', .5); pts.forEach(([x, y], i) => { if (i % 1 === 0) { c.beginPath(); c.arc(x, y, w * .38, 0, TAU); c.fill(); } }); };
    const asKugel = (x, y, r, a, alpha = 1, rand) => { const f = AS_KL[AS[a][2]][1]; c.globalAlpha = alpha; kugel(c, x, y, r, aufhellen(f, .55), f); if (rand) { c.strokeStyle = rand; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 2, 0, TAU); c.stroke(); }
      c.fillStyle = '#0f172a'; c.font = fntK(r * .78, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(AS[a][0], x, y + 1); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; };
    // tRNA (vereinfachtes Kleeblatt): unten das Anticodon, oben die Aminosäure-Bindestelle
    const malTRNA = (x, yUnten, G, codon, aa, alpha = 1, mitAS = true) => { const d = G.d, w = 3 * d, hh = d * 2.7, top = yUnten - G.bh - hh, ym = top + hh * .4, fl = '#f9a8d4', rand = '#9d174d', b = w * .15; c.globalAlpha = alpha;
      const stamm = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, nx = -uy * b / 2, ny = ux * b / 2; c.fillStyle = fl; c.beginPath(); c.moveTo(x1 + nx, y1 + ny); c.lineTo(x2 + nx, y2 + ny); c.lineTo(x2 - nx, y2 - ny); c.lineTo(x1 - nx, y1 - ny); c.closePath(); c.fill(); c.strokeStyle = rand; c.lineWidth = 1.3; c.stroke();
        c.lineWidth = 1; c.strokeStyle = 'rgba(157,23,77,.55)'; for (let q = .2; q < .95; q += .2) { c.beginPath(); c.moveTo(x1 + ux * l * q + nx, y1 + uy * l * q + ny); c.lineTo(x1 + ux * l * q - nx, y1 + uy * l * q - ny); c.stroke(); } };
      const schlaufe = (cx, cy, r) => { const g = c.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); g.addColorStop(0, '#fdf2f8'); g.addColorStop(1, '#ec4899'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.strokeStyle = rand; c.lineWidth = 1.4; c.stroke(); };
      stamm(x, ym, x, top + d * .15); stamm(x, ym, x - w * .27, ym); stamm(x, ym, x + w * .27, ym); stamm(x, ym, x, yUnten - G.bh - d * .45);
      schlaufe(x - w * .36, ym, w * .12); schlaufe(x + w * .36, ym, w * .12);
      c.fillStyle = fl; c.beginPath(); c.moveTo(x - b / 2, yUnten - G.bh - d * .5); c.quadraticCurveTo(x - w * .5, yUnten - G.bh - d * .45, x - w * .5, yUnten - G.bh); c.lineTo(x + w * .5, yUnten - G.bh); c.quadraticCurveTo(x + w * .5, yUnten - G.bh - d * .45, x + b / 2, yUnten - G.bh - d * .5); c.closePath(); c.fill(); c.strokeStyle = rand; c.lineWidth = 1.3; c.stroke();
      c.fillStyle = rand; c.font = fntK(d * .32, 800); c.textAlign = 'center'; c.fillText('CCA', x + b * 1.6, top + d * .45);
      c.globalAlpha = 1; if (codon) for (let i = 0; i < 3; i++) basePl(x - 1.5 * d + i * d, yUnten - G.bh, d, G.bh, ANTI[codon[i]], alpha, true);
      if (aa && mitAS) asKugel(x, top - d * .4, d * .5, aa, alpha);
      return [x, top - d * .4]; };
    // Ribosom: kleine Untereinheit (hinter der mRNA) und große Untereinheit (durchscheinend, mit den Bindestellen E, P, A)
    const malRiboKlein = (x, G, auf = 0, alpha = 1) => { const d = G.d, y = G.yMb; c.globalAlpha = alpha * .95; const yy = y + G.bh * .75 + auf * 30;
      const g = c.createRadialGradient(x - d, yy - d * .3, d * .4, x, yy, d * 5); g.addColorStop(0, '#bfdbfe'); g.addColorStop(1, '#2563eb'); c.fillStyle = g; c.beginPath(); c.ellipse(x - d * .3, yy, d * 5.4, G.bh * .9 + d * .55, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,64,175,.9)'; c.lineWidth = 2; c.stroke();
      if (!auf) { c.fillStyle = '#0f172a'; c.font = fntK(d * .5, 800); c.textAlign = 'center'; [['E', -4.5], ['P', -1.5], ['A', 1.5]].forEach(([t, k]) => c.fillText(t, x + k * d, y + G.bh + d * .95)); } c.globalAlpha = 1; };
    const malRiboGross = (x, G, auf = 0, alpha = 1) => { const d = G.d, y = G.yMb; c.globalAlpha = alpha;
      const g = c.createRadialGradient(x - d * 1.5, y - d * 3.6 - auf * 30, d * .5, x, y - d * 2.4 - auf * 30, d * 6); g.addColorStop(0, 'rgba(191,219,254,.7)'); g.addColorStop(1, 'rgba(37,99,235,.55)'); c.fillStyle = g;
      c.beginPath(); c.ellipse(x - d * .3, y - d * 2.6 - auf * 40, d * 5.4, d * 2.8, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(30,64,175,.85)'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; };
    // ---------- Antippen: Basenpaar ändern, Codon zeigen ----------
    v.zeiger(C.cv, { down: p => { const G = geo(), i = Math.floor((p.x - G.x0) / G.d);
      if (p.y > G.yMid - G.bh * 2.4 && p.y < G.yMid + G.bh * 1.1 && i >= 0 && i < dna.length) { if (i >= dna.length - NT) { L.toast('Der Terminator bleibt in diesem Modell unverändert.'); return; }
        const b = dna[i], paar = bb => bb + '–' + KOMP[bb];
        const reihe = (liste, fn) => h('div', { class: 'reihe' }, ...liste.map(([t, f, aus]) => h('button', { class: 'knopf', disabled: !!aus, onclick: f }, t)));
        v.amObjekt(p.x, p.y, `Basenpaar ${i + 1}: ${paar(b)}`, h('div', { class: 'hint' }, i < NP ? 'liegt im Promotor' + (i >= 1 && i <= 6 ? ' (TATA-Box)' : '') : 'codierender – codogener Strang'),
          h('div', { class: 'hint' }, 'Austausch (Punktmutation):'), reihe(['A', 'T', 'G', 'C'].map(nb => [paar(nb), () => mutiere('tausch', i, nb), nb === b])),
          i >= NP ? [h('div', { class: 'hint' }, 'Basenpaar davor einfügen (Insertion):'), reihe(['A', 'T', 'G', 'C'].map(nb => ['+ ' + paar(nb), () => mutiere('ein', i, nb)])), reihe([['✂ Basenpaar löschen (Deletion)', () => mutiere('weg', i)]])] : '');
        return; }
      if (tr && tr.start >= 0 && ['init', 'transl', 'release', 'falten', 'fertig'].includes(phase) && Math.abs(p.y - (G.yMb + G.bh / 2)) < G.bh * 1.2) { const j = Math.floor((p.x - G.xm0) / G.d) - tr.start, k = Math.floor(j / 3);
        if (j >= 0 && k < tr.codons.length) { codonWahl = tr.codons[k]; sonne = true; const a = codon2as(codonWahl); L.toast(`Codon ${codonWahl} → ${a === '*' ? 'Stopp' : AS[a][0] + ' (' + AS[a][1] + ')'}`); if (sonneK) sonneK.querySelector('input').checked = true; } } } });
    // ---------- Zeichnen ----------
    v.loop(dt => { zeit += dt; if (laeuft) schritt(dt * tempo); const G = geo(), { W, H, d, bh, fs, x0, yMid, yR, yE, yMb } = G;
      c.clearRect(0, 0, W, H);
      // Zellplasma und Zellkern
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); let g; // T3 Schemafläche; Zellkern nur als leichte Tönung
      for (let i = 0; i < 40; i++) { const x = (i * 97.3 % 1) * W, y = yE + 20 + ((i * 53.7) % 1) * (H - yE - 30); c.fillStyle = 'rgba(148,163,184,.08)'; c.beginPath(); c.arc(x, y, 3 + i % 4, 0, TAU); c.fill(); }
      c.fillStyle = M.alpha('#7c3aed', L.dunkel() ? .14 : .08); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, yE); for (let x = W; x >= 0; x -= 10) c.lineTo(x, yE + Math.sin(x / 90) * 4); c.closePath(); c.fill();
      const pore = W * .5; c.lineWidth = 3; [M.hd('#7c3aed', '#c4b5fd'), M.hd('#8b5cf6', '#a78bfa')].forEach((f, k) => { c.strokeStyle = f; c.beginPath(); let an = false; for (let x = 0; x <= W; x += 6) { const y = yE + Math.sin(x / 90) * 4 + k * 7; if (Math.abs(x - pore) < d * 1.4) { an = false; continue; } if (!an) { c.moveTo(x, y); an = true; } else c.lineTo(x, y); } c.stroke(); });
      c.fillStyle = '#7c3aed'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(pore + s * d * 1.45, yE + 3.5 + Math.sin(pore / 90) * 4, d * .3, 8, 0, 0, TAU); c.fill(); });
      c.fillStyle = MU(); c.font = fnt(fs * .9, 700); c.textAlign = 'right'; c.fillText('Zellkern', W - 12, yE - 12); c.fillText('Zellplasma', W - 12, yE + 28); c.textAlign = 'center'; c.font = fnt(fs * .75, 600); c.fillText('Kernpore', pore, yE + 30);
      // Bereiche des Gens
      const xi = i => x0 + i * d, n = dna.length, yTop = yMid - bh * 3;
      const klammer = (a, b, t, f) => { c.strokeStyle = f; c.lineWidth = 2; c.beginPath(); c.moveTo(xi(a) + 2, yTop + 6); c.lineTo(xi(a) + 2, yTop); c.lineTo(xi(b) - 2, yTop); c.lineTo(xi(b) - 2, yTop + 6); c.stroke(); c.fillStyle = f; c.font = fnt(fs * .8, 700); c.textAlign = 'center'; c.fillText(t, (xi(a) + xi(b)) / 2, yTop - 5); };
      klammer(0, NP, 'Promotor (TATA-Box)', promOk() ? M.hd('#b45309', '#fbbf24') : M.farbe('warn')); klammer(NP, n - NT, 'Gen: dieser Abschnitt wird abgelesen', M.hd('#15803d', '#86efac')); klammer(n - NT, n, 'Terminator', M.hd('#1d4ed8', '#93c5fd'));
      c.fillStyle = 'rgba(251,191,36,.18)'; c.fillRect(xi(1), yMid - bh - 2, 6 * d, 2 * bh + 4);
      // DNA-Doppelstrang
      const oben = [], unten = [];
      for (let i = 0; i < n; i++) { const L1 = lift(i, G); oben.push([xi(i) + d / 2, yMid - bh - 3 - L1]); unten.push([xi(i) + d / 2, yMid + bh + 3]); }
      rueckgrat(oben, '#64748b', d * .26); rueckgrat(unten, '#64748b', d * .26);
      for (let i = 0; i < n; i++) { const L1 = lift(i, G); basePl(xi(i), yMid - bh - L1, d, bh, dna[i]); basePl(xi(i), yMid, d, bh, KOMP[dna[i]]); if (L1 < 2) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(xi(i) + d * .3, yMid); c.lineTo(xi(i) + d * .7, yMid); c.stroke(); } }
      // Leseraster auf dem codierenden Strang (aktuelle DNA)
      if (trD.start >= 0) { c.strokeStyle = M.hd('rgba(30,41,59,.7)', 'rgba(255,255,255,.75)'); c.lineWidth = 1.5; for (let k = 0; k <= trD.codons.length; k++) { const x = xi(NP + trD.start + 3 * k); c.beginPath(); c.moveTo(x, yMid - bh * 1.05 - lift(NP + trD.start + 3 * k, G) - 3); c.lineTo(x, yMid - bh * 1.05 - lift(NP + trD.start + 3 * k, G) - 9); c.stroke(); } }
      c.fillStyle = TX(); c.font = fnt(fs * .85, 700); c.textAlign = 'right'; c.fillText("5'", x0 - 6, yMid - bh * .5); c.fillText("3'", x0 - 6, yMid + bh * .6); c.textAlign = 'left'; c.fillText("3'", xi(n) + 6, yMid - bh * .5); c.fillText("5'", xi(n) + 6, yMid + bh * .6);
      c.font = fnt(fs * .72, 600); c.fillStyle = MU(); c.textAlign = 'left'; c.fillText('codierender Strang', x0, yMid - bh * 1.35 - Math.max(lift(0, G), lift(4, G), lift(9, G))); c.fillText('codogener Strang (Matrize)', x0, yMid + bh * 2 + 8);
      // mRNA im Kern (während und nach der Transkription)
      const imKern = ['trans', 'term'].includes(phase), mx = j => xi(NP + j);
      if (imKern && mrna.length) { const hyb = phase === 'trans' ? pos - 8 : 1e9, reihe = [], hy = [];
        for (let j = 0; j < mrna.length; j++) { if (NP + j >= hyb) hy.push(j); else reihe.push(j); }
        rueckgrat(reihe.map(j => [mx(j) + d / 2, yR + bh + 3]), '#a855f7', d * .22); if (hy.length) rueckgrat(hy.map(j => [mx(j) + d / 2, yMid - bh - 3]), '#a855f7', d * .22);
        if (reihe.length && hy.length) { c.strokeStyle = '#a855f7'; c.lineWidth = d * .22; c.beginPath(); c.moveTo(mx(reihe[reihe.length - 1]) + d / 2, yR + bh + 3); c.bezierCurveTo(mx(hy[0]) + d * 2, yR + bh + 20, mx(hy[0]) - d * 2, yMid - bh - 30, mx(hy[0]) + d / 2, yMid - bh - 3); c.stroke(); }
        reihe.forEach(j => basePl(mx(j), yR, d, bh, mrna[j], 1, true)); hy.forEach(j => basePl(mx(j), yMid - bh, d, bh, mrna[j], 1, true));
        c.fillStyle = M.hd('#7e22ce', '#e9d5ff'); c.font = fnt(fs * .85, 800); c.textAlign = 'right'; c.fillText("mRNA 5'", mx(0) - 4, yR + bh * .7); }
      // RNA-Polymerase
      if (['binden', 'trans', 'term', 'fehl'].includes(phase)) { let px, al = .5;
        if (phase === 'binden') px = lerp(-W * .1, xi(NP / 2 + 1), ease(pt / 1.4)); else if (phase === 'trans') px = xi(pos - 3.5); else if (phase === 'term') { px = xi(pos - 3.5); al = .5 * Math.max(0, 1 - pt / 1.2); } else { px = xi(NP / 2 + 1) - Math.min(1, pt / 1.5) * W * .25; al = .5 * Math.max(0, 1 - pt / 2); }
        const py = yMid - (phase === 'term' ? pt * 40 : 0); c.save(); c.globalAlpha = al; const gp = c.createRadialGradient(px - d * 2, py - bh, d, px, py, d * 7); gp.addColorStop(0, '#99f6e4'); gp.addColorStop(1, '#0d9488'); c.fillStyle = gp; c.beginPath(); c.ellipse(px, py, d * 6, bh * 2.3, 0, 0, TAU); c.fill(); c.globalAlpha = Math.min(1, al * 2); c.strokeStyle = '#5eead4'; c.lineWidth = 2.5; c.stroke(); c.restore();
        if (al > .15) { c.fillStyle = M.hd('#0f766e', '#ccfbf1'); c.font = fnt(fs * .85, 800); c.textAlign = 'center'; c.fillText('RNA-Polymerase', px, py + bh * 2.75); if (phase === 'trans') L.pfeil(c, px + d * 4, py + bh * 3.2, px + d * 6.5, py + bh * 3.2, '#5eead4', 2.5, 9); } }
      // mRNA wandert durch die Kernpore
      if (phase === 'export') { const pts = [], q0 = pt; for (let j = 0; j < mrna.length; j++) { const q = L.clamp((q0 - j * .045) / 1.4, 0, 1), sx = mx(j) + d / 2, sy = yR + bh / 2, ex = G.xm0 + j * d + d / 2, ey = yMb + bh / 2;
          let x, y; if (q < .5) { const e = ease(q * 2); x = lerp(sx, pore, e); y = lerp(sy, yE, e); } else { const e = ease((q - .5) * 2); x = lerp(pore, ex, e); y = lerp(yE + 4, ey, e); } pts.push([x, y]); }
        rueckgrat(pts, '#a855f7', d * .22); pts.forEach(([x, y], j) => basePl(x - d / 2, y - bh / 2, d, bh, mrna[j], 1, true)); }
      // mRNA im Zellplasma, Ribosom, tRNAs, Kette
      const imPlasma = ['init', 'transl', 'release', 'falten', 'fertig', 'keinstart'].includes(phase);
      if (imPlasma) { const xm = j => G.xm0 + j * d, mitRibo = ['init', 'transl', 'release'].includes(phase);
        const rx = mitRibo ? ribX(G) : 0, auf = phase === 'release' ? ease(pt / 1.6) : 0, ral = phase === 'release' ? 1 - ease(pt / 1.6) : 1;
        if (mitRibo && ral > .02) malRiboKlein(rx, G, auf, ral);
        rueckgrat(Array.from(mrna, (_, j) => [xm(j) + d / 2, yMb + bh + 3]), '#a855f7', d * .22);
        for (let j = 0; j < mrna.length; j++) basePl(xm(j), yMb, d, bh, mrna[j], 1, true);
        c.fillStyle = M.hd('#7e22ce', '#e9d5ff'); c.font = fnt(fs * .85, 800); c.textAlign = 'right'; c.fillText("5'", xm(0) - 4, yMb + bh * .7); c.textAlign = 'left'; c.fillText("3'", xm(mrna.length) + 4, yMb + bh * .7);
        if (tr.start >= 0) { c.strokeStyle = M.hd('rgba(30,41,59,.65)', 'rgba(255,255,255,.7)'); c.lineWidth = 1.5; for (let k = 0; k <= tr.codons.length; k++) { const x = xm(tr.start + 3 * k); c.beginPath(); c.moveTo(x, yMb + bh + 8); c.lineTo(x, yMb + bh + 14); c.stroke(); }
          c.fillStyle = M.hd('#15803d', '#86efac'); c.font = fnt(fs * .75, 700); c.textAlign = 'center'; c.fillText('Start', xCodon(0, G), yMb + bh + 27); if (tr.stop) { c.fillStyle = M.hd('#b91c1c', '#fca5a5'); c.fillText('Stopp', xCodon(tr.codons.length - 1, G), yMb + bh + 27); } }
        // Ribosom und tRNAs
        if (mitRibo) {
          if (ral > .02) malRiboGross(rx, G, auf, ral);
          let anker = null;
          if (phase === 'init' && tr.start >= 0) { const q = L.clamp((pt - (initDauer() - .9)) / .9, 0, 1); if (q > 0) { const e = ease(q); anker = malTRNA(lerp(xCodon(0, G) + d * 6, xCodon(0, G), e), lerp(yMb - d * 6, yMb, e), G, tr.codons[0], 'M', 1); } }
          if (phase === 'transl') { const stopp = kA < tr.codons.length && codon2as(tr.codons[kA]) === '*', ende = kA >= tr.codons.length;
            // tRNA im P-Ort (Codon kA-1); nach der Peptidbindung leer
            const pP = malTRNA(xCodon(kA - 1, G), yMb, G, tr.codons[kA - 1], null, 1, false);
            if (!ende && !stopp) { const e = ease(Math.min(1, sub / ANK)), tx = lerp(xCodon(kA, G) + d * 7, xCodon(kA, G), e), ty = lerp(yMb - d * 7, yMb, e), aNeu = codon2as(tr.codons[kA]);
              const pA = malTRNA(tx, ty, G, tr.codons[kA], aNeu, Math.min(1, sub / .25), sub < BIND); anker = sub < ANK ? pP : sub < BIND ? [lerp(pP[0], pA[0], ease((sub - ANK) / (BIND - ANK))), lerp(pP[1], pA[1], ease((sub - ANK) / (BIND - ANK)))] : pA;
              if (sub > ANK && sub < BIND) { c.strokeStyle = M.hd('#ca8a04', '#fde047'); c.lineWidth = 3; c.beginPath(); c.moveTo(pP[0], pP[1]); c.lineTo(pA[0], pA[1]); c.stroke(); } }
            else { anker = pP; if (stopp) { const e = ease(Math.min(1, sub / ANK)), fx = lerp(xCodon(kA, G) + d * 7, xCodon(kA, G), e), fy = lerp(yMb - d * 7, yMb - bh - d * 1.4, e); c.fillStyle = '#94a3b8'; c.beginPath(); c.ellipse(fx, fy, d * 1.4, d * 1.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#334155'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#0f172a'; c.font = fntK(d * .42, 800); c.textAlign = 'center'; c.fillText('Freisetzungs-', fx, fy - 2); c.fillText('faktor', fx, fy + d * .45); } } }
          // abgehende leere tRNAs
          weg.forEach(w => { if (w.k < 0 || !tr.codons[w.k]) return; const e = ease(w.t / 1.2); malTRNA(xCodon(w.k, G) - e * d * 4, yMb - e * d * 6, G, tr.codons[w.k], null, 1 - e, false); });
          // Aminosäurekette
          if (anker && kette.length && phase !== 'release') { const P = kettenPunkte(anker, d, kette.length); c.strokeStyle = M.hd('#ca8a04', '#fde047'); c.lineWidth = 2.5; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); P.forEach(([x, y], i) => asKugel(x, y, d * .5, kette[kette.length - 1 - i])); letzteKette = P; } }
        // Freisetzen und Faltung
        if ((phase === 'release' || phase === 'falten' || phase === 'fertig') && kette.length) { if (!prot) prot = faltStart(letzteKette || kettenPunkte([W * .3, H * .6], d, kette.length), kette, d);
          if (phase === 'release') { const q = ease(pt / 1.6); prot.pts.forEach(p => { p.x = lerp(p.sx, p.sx + prot.dx, q); p.y = lerp(p.sy, p.sy + prot.dy, q); }); }
          else for (let k = 0; k < (phase === 'falten' ? 4 + 2 * tempo : 2); k++) faltSchritt(prot);
          const P = prot.pts; c.strokeStyle = M.hd('#ca8a04', '#fde047'); c.lineWidth = 2.5; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); P.forEach(p => asKugel(p.x, p.y, d * .5, p.a));
          if (phase !== 'release') { c.fillStyle = TX(); c.font = fnt(fs * .85, 700); c.textAlign = 'center'; c.fillText(phase === 'fertig' ? `fertiges Protein (${kette.length} Aminosäuren, Modell)` : 'Faltung …', L.clamp(P.reduce((s, p) => s + p.x, 0) / P.length, fs * 9, W - fs * 9), Math.min(...P.map(p => p.y)) - d * .9); } } }
      // ---------- Anzeigen ----------
      const TXT = { bereit: 'Drücke „▶ Start“: Die RNA-Polymerase liest das Gen ab. Tippe auf ein Basenpaar, um die DNA zu verändern.', binden: '1  Die RNA-Polymerase erkennt den Promotor (TATA-Box) und setzt sich an die DNA.',
        fehl: '✖  Die RNA-Polymerase erkennt den veränderten Promotor nicht – das Gen wird nicht abgelesen.', trans: '2  Transkription: Die DNA öffnet sich. Die RNA-Polymerase baut die mRNA passend zum codogenen Strang (A–U, T–A, G–C, C–G).',
        term: '3  Am Terminator löst sich die RNA-Polymerase. Die DNA schließt sich wieder.', export: '4  Die mRNA verlässt den Zellkern durch eine Kernpore.', init: '5  Ein Ribosom setzt sich an die mRNA und sucht das Start-Codon AUG. Die erste tRNA bringt Methionin.',
        keinstart: '✖  Das Ribosom findet kein Start-Codon AUG – es entsteht kein Protein.', release: '7  Stopp-Codon: Keine tRNA passt. Ein Freisetzungsfaktor löst die Kette, das Ribosom zerfällt.', falten: '8  Die Aminosäurekette faltet sich zu ihrer räumlichen Form (Modell).',
        fertig: '✓  Fertig! Verändere die DNA (Basenpaar antippen oder Beispiel wählen) und vergleiche die Proteine.' };
      let st = TXT[phase] || ''; if (phase === 'transl') { const cd = tr.codons[kA], a = cd ? codon2as(cd) : null; st = !cd ? '6  Ende der mRNA erreicht – kein Stopp-Codon.' : a === '*' ? `7  Stopp-Codon ${cd}: Keine tRNA passt. Ein Freisetzungsfaktor kommt.` : `6  Translation: Codon 5'-${cd}-3' – die tRNA mit dem passenden Anticodon 3'-${[...cd].map(b => ANTI[b]).join('')}-5' bringt ${AS[a][0]} (${AS[a][1]}).`; }
      c.font = fnt(fs * .92, 700); const zl = umbrechen(c, st, W * .8); zl.forEach((s, i) => schild(c, 12, fs * 1.4 + i * fs * 1.75, s, phase === 'fehl' || phase === 'keinstart' ? '#ef4444' : '#a78bfa', fs * .92));
      // Vergleich Original / jetzt
      if (zeigVgl) { const r = Math.min(d * .5, 13), by = H - r * 4.4, k = klasse(), kein = phase === 'fehl' || phase === 'keinstart';
        M.karte(c, 8, by - r * 1.9, W - 16, r * 6.1, { streifen: false });
        const zeile = (y, aa, titel, ref, leer) => { c.fillStyle = MU(); c.font = fnt(fs * .8, 700); c.textAlign = 'left'; c.fillText(titel, 18, y + 4); [...aa].forEach((a, i) => { const x = 18 + fs * 7.5 + i * r * 2.3; asKugel(x, y, r, a, 1, ref && ref[i] !== a ? '#ef4444' : null); });
          if (!aa.length) { c.fillStyle = kein ? M.farbe('warn') : MU(); c.font = fnt(fs * .8, 600); c.fillText(leer, 18 + fs * 7.5, y + 4); } };
        zeile(by, TR0.aa, 'Original:', null, '');
        const jetzt = kein ? '' : phase === 'fertig' ? trD.aa : ['transl', 'release', 'falten'].includes(phase) ? kette.join('') : '';
        zeile(by + r * 2.6, jetzt, 'Dein Protein:', TR0.aa, kein ? '— kein Protein —' : '(entsteht beim Ablauf)');
        const kx = 18 + fs * 7.5 + Math.max(TR0.aa.length, jetzt.length) * r * 2.3 + 16; if (W - kx > 200) { c.font = fnt(fs * .72); const zl2 = umbrechen(c, k.text, W - kx - 24); schild(c, kx, by - r * .4, k.name, k.farbe, fs * .82); c.fillStyle = TX(); c.font = fnt(fs * .72); zl2.slice(0, 3).forEach((s, i) => c.fillText(s, kx, by + fs * 1.15 + i * fs * .95)); } }
      if (sonne) { const R = Math.max(110, Math.min(W * .16, H * .2)), rx = tr && ['init', 'transl', 'release'].includes(phase) ? ribX(G) : 0, cx = rx > W * .52 ? R + 16 : W - R - 16, cy = yMb - R * 1.06 - 8;
        const hl = codonWahl || (phase === 'transl' && tr && tr.codons[kA]) || null; malSonne(c, cx, cy, R, hl);
        c.font = fnt(fs * .8, 700); c.textAlign = 'center'; schild(c, cx, cy - R * 1.04 - fs, 'Codesonne: von innen (5\') nach außen lesen' + (hl ? ` · ${hl} → ${codon2as(hl) === '*' ? 'Stopp' : AS[codon2as(hl)][0]}` : ''), '#facc15', fs * .78, 'center'); }
    });
    let letzteKette = null;
    // Kette: neueste Aminosäure an der tRNA, ältere wandern durch den Tunnel nach oben und dann nach links
    const kettenPunkte = ([ax, ay], d, n) => { const P = [], r = d * .5, s = r * 2.05; for (let i = 0; i < n; i++) { if (i < 4) P.push([ax + Math.sin(i * 1.4) * r * .5, ay - i * s]); else P.push([ax - (i - 3) * s, ay - 3 * s - Math.sin((i - 3) * 1.2) * r * .7]); } return P; };
    const faltStart = (P, kt, d) => { const pts = P.map(([x, y], i) => ({ x, y, sx: x, sy: y, vx: 0, vy: 0, a: kt[kt.length - 1 - i] })).reverse(), cx = C.w * .22, cy = C.h * .58;
      const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length, my = pts.reduce((s, p) => s + p.y, 0) / pts.length; return { pts, dx: cx - mx, dy: cy - my, cx, cy, r: d * .5 }; };
    // vereinfachtes Faltungsmodell: Bindungen als Federn, unpolare Aminosäuren ziehen sich an (Kern), geladene stoßen sich ab bzw. ziehen sich an
    // (in Einheiten des Kugelradius gerechnet, damit es bei jeder Bildschirmgröße stabil bleibt)
    const faltSchritt = P => { const p = P.pts, n = p.length, r = P.r, kl = q => AS[q.a][2], h2 = .05; if (n < 2) return; let mx = 0, my = 0; p.forEach(q => { mx += q.x; my += q.y; q.fx = 0; q.fy = 0; }); mx /= n; my /= n;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = p[i], b = p[j], dx = (b.x - a.x) / r, dy = (b.y - a.y) / r, dd = Math.hypot(dx, dy) || .01, ux = dx / dd, uy = dy / dd; let f = 0;
        if (j === i + 1) f += 8 * (dd - 2.1); else if (dd < 2.25) f -= 14 * (2.25 - dd);
        if (j > i + 1) { const ka = kl(a), kb = kl(b); if (ka === 'u' && kb === 'u' && dd < 8) f += .7; if ((ka === 's' && kb === 'b') || (ka === 'b' && kb === 's')) { if (dd < 9) f += .6; } if (ka === kb && (ka === 's' || ka === 'b') && dd < 6) f -= .7; }
        f = L.clamp(f, -20, 20); a.fx += f * ux; a.fy += f * uy; b.fx -= f * ux; b.fy -= f * uy; }
      p.forEach(q => { const k = kl(q) === 'u' ? .22 : .06; q.fx += (mx - q.x) / r * k; q.fy += (my - q.y) / r * k; q.vx = (q.vx + q.fx * h2) * .9; q.vy = (q.vy + q.fy * h2) * .9; q.x += q.vx * h2 * r; q.y += q.vy * h2 * r; });
      const ox = P.cx - p.reduce((s, q) => s + q.x, 0) / n, oy = P.cy - p.reduce((s, q) => s + q.y, 0) / n; p.forEach(q => { q.x += ox * .05; q.y += oy * .05; }); };
    // ---------- Regler ----------
    let sonneK = null;
    startKnopf = v.knopf('▶ Start', () => { if (laeuft && !['fertig', 'fehl', 'keinstart'].includes(phase)) { laeuft = false; startKnopf.textContent = '▶ Weiter'; } else { starten(); startKnopf.textContent = '⏸ Pause'; } }, 'prim');
    const wBsp = v.wahl(Object.entries(MUT_BSP).map(([k, m]) => [k, m[0]]), 'original', k => beispiel(k));
    sonneK = kaestchen('🌞 Codesonne zeigen', sonne, a => { sonne = a; if (!a) codonWahl = null; });
    v.regler.append(v.titel('Ablauf'), h('div', { class: 'reihe' }, startKnopf, v.knopf('⏭ Sofort fertig', () => { sofortFertig(); laeuft = false; startKnopf.textContent = '▶ Start'; }), v.knopf('↺ Zurück', () => { neu(); laeuft = false; startKnopf.textContent = '▶ Start'; })),
      v.slider({ label: 'Tempo', min: .5, max: 4, step: .5, wert: tempo, format: x => zk(x, 1) + '×', onInput: x => { tempo = x; } }),
      v.titel('Mutation einbauen (Beispiele)'), wBsp,
      v.text('Oder selbst: Tippe auf ein Basenpaar der DNA – austauschen, einfügen oder löschen.'),
      v.titel('Anzeige'), sonneK, kaestchen('Vergleich Original / Mutation', zeigVgl, a => { zeigVgl = a; }),
      v.text('Tippe während der Translation auf ein Codon der mRNA: Die Codesonne zeigt, wie du es liest.'),
      h('div', { class: 'hint', style: 'margin-top:8px' }, 'Aminosäuren: ', ...Object.values(AS_KL).slice(0, 4).map(([t, f]) => h('span', { style: `display:inline-block;margin:2px 6px 2px 0;padding:1px 8px;border-radius:10px;background:${f};color:#0f172a;font-weight:700` }, t))));
    v.schritte([
      { text: 'Starte die <b>Genexpression</b> mit dem Original-Gen und beobachte die Transkription. Prüfe an drei Stellen: Welche RNA-Base gehört zu welcher DNA-Base des codogenen Strangs?', ziel: 'Transkription läuft.', pruef: () => phasenGesehen.has('trans') },
      { text: 'Verfolge die mRNA bis zum <b>Ribosom</b>. Schalte die <b>Codesonne</b> ein und lies die ersten drei Codons selbst: Welche Aminosäuren entstehen?', ziel: 'Translation läuft, Codesonne an.', pruef: () => phasenGesehen.has('transl') && sonne },
      { text: 'Lass das Protein fertig werden. Notiere die Aminosäuresequenz.', ziel: 'Ein Protein ist fertig.', pruef: () => fertigZahl >= 1 },
      { text: 'Baue eine <b>stumme Mutation</b> und eine <b>Missense-Mutation</b> ein und lass jeweils das Protein bauen. Was ist der Unterschied?', ziel: 'Stumme und Missense-Mutation untersucht.', pruef: () => klassen.has('Stumme Mutation') && klassen.has('Missense-Mutation') },
      { text: 'Untersuche eine <b>Nonsense-Mutation</b> und einen <b>Rasterschub</b>. Warum ist ein Rasterschub meist besonders schlimm?', ziel: 'Nonsense und Rasterschub untersucht.', pruef: () => klassen.has('Nonsense-Mutation') && [...klassen].some(k => k.startsWith('Rasterschub')) },
      { text: 'Verändere selbst ein Basenpaar in der <b>TATA-Box</b> des Promotors. Was passiert?', ziel: 'Promotor-Mutation untersucht.', pruef: () => klassen.has('Mutation im Promotor') },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.live = true;
    v.auswertung(() => { const k = klasse(), mr = rnaVon(dna);
      return [v.tabelle(['', 'Sequenz (5\' → 3\')'], [['codierender DNA-Strang (Gen)', dna.slice(NP, dna.length - NT).join('')], ['mRNA', mr], ['Protein jetzt', !promOk() ? '– (kein Ablesen)' : trD.start < 0 ? '– (kein Start-Codon)' : [...trD.aa].map(a => AS[a][0]).join('-') + (trD.stop ? '' : ' … (kein Stopp)')], ['Original-Protein', [...TR0.aa].map(a => AS[a][0]).join('-')]]),
        v.merke(k.name + ':', k.text),
        v.tabelle(['Schritt', 'Ort', 'Was passiert?'], [['Transkription', 'Zellkern', 'Die RNA-Polymerase bindet am Promotor, trennt die DNA-Stränge und baut eine mRNA. Sie ist komplementär zum codogenen Strang (A–U, T–A, G–C, C–G) und hat dieselbe Basenfolge wie der codierende Strang – nur U statt T.'],
          ['Transport', 'Kernpore', 'Die mRNA verlässt den Zellkern. (Bei echten Zellen wird sie vorher noch bearbeitet: Spleißen, Kappe und Poly-A-Schwanz – hier weggelassen.)'],
          ['Translation', 'Ribosom im Zellplasma', 'Das Ribosom liest die mRNA ab dem Start-Codon AUG in Dreiergruppen (Codons). Passende tRNAs mit dem Anticodon bringen Aminosäuren. Diese werden durch Peptidbindungen verknüpft. Am Stopp-Codon (UAA, UAG, UGA) endet die Kette.'],
          ['Faltung', 'Zellplasma', 'Die Kette faltet sich je nach Aminosäurefolge zu einer bestimmten Form. Die Form bestimmt die Aufgabe des Proteins.']]),
        v.tabelle(['Mutation', 'Veränderung', 'Folge für das Protein'], [['stumm', 'Basenaustausch, Codon codiert dieselbe Aminosäure', 'keine'], ['Missense', 'Basenaustausch, andere Aminosäure', 'eine Aminosäure anders – Funktion evtl. gestört'], ['Nonsense', 'Basenaustausch erzeugt ein Stopp-Codon', 'Kette bricht vorzeitig ab'], ['Rasterschub', 'Einfügen oder Löschen einer Base', 'ab der Mutation alle Aminosäuren falsch, meist früher Stopp']]),
        v.merke('Genetischer Code:', 'Je drei Basen der mRNA (ein Codon) stehen für eine Aminosäure. Es gibt 64 Codons für 20 Aminosäuren: 61 codieren Aminosäuren, 3 sind Stopp-Codons. AUG (Methionin) ist das Start-Codon. Der Code ist bei fast allen Lebewesen gleich (universell).')]; });
    v.intern = { code: codon2as, uebersetze, rna: () => rnaVon(dna), dna: () => dna.join(''), protein: () => trD.aa, klasse, beispiel, mutiere, sofortFertig, phase: () => phase,
      setze: o => { if (o.sonne != null) { sonne = o.sonne; sonneK.querySelector('input').checked = sonne; } if (o.codon) codonWahl = o.codon; if (o.tempo) tempo = o.tempo; if (o.laeuft != null) laeuft = o.laeuft; },
      starten, schritt, zustand: () => ({ phase, pos, mrna, kA, sub, kette: kette.join(''), fertigZahl, klassen: [...klassen] }), TR0, GEN0 };
  }
});

/* =====================================================================
   3) Aktionspotential: Ionen-Blick auf die Membran (Ergänzung zu „Nervenzelle und Synapse“)
   Modell: Hodgkin-Huxley-Gleichungen (Kinetik ×3 beschleunigt, Spannungen um −5 mV verschoben,
   Na⁺-Aktivierung um +5 mV verschoben, gNa = 160 mS/cm²). Ergebnis: Ruhepotential −70 mV, Schwelle ca. −55 mV,
   Spitze ca. +30 bis +40 mV, Nachhyperpolarisation ca. −80 mV, Refraktärzeit einige Millisekunden.
   ===================================================================== */
const AP = { S: -5, ms: 5, phi: 3, gNa: 160, gK: 36, gL: .3, ENa: 50, EK: -82, V0: -70 };
const vtrap = (x, y) => Math.abs(x / y) < 1e-6 ? y * (1 - x / y / 2) : x / (Math.exp(x / y) - 1);
const apAB = V => { const u = V - AP.S, um = u - AP.ms; return { am: .1 * vtrap(-(um + 40), 10), bm: 4 * Math.exp(-(um + 65) / 18), ah: .07 * Math.exp(-(u + 65) / 20), bh: 1 / (1 + Math.exp(-(u + 35) / 10)), an: .01 * vtrap(-(u + 55), 10), bn: .125 * Math.exp(-(u + 65) / 80) }; };
const apInf = V => { const r = apAB(V); return { m: r.am / (r.am + r.bm), h: r.ah / (r.ah + r.bh), n: r.an / (r.an + r.bn) }; };
const AP_G0 = apInf(AP.V0), AP_EL = AP.V0 + (AP.gNa * AP_G0.m ** 3 * AP_G0.h * (AP.V0 - AP.ENa) + AP.gK * AP_G0.n ** 4 * (AP.V0 - AP.EK)) / AP.gL;
const apNeu = () => ({ V: AP.V0, m: AP_G0.m, h: AP_G0.h, n: AP_G0.n, t: 0, INa: 0, IK: 0 });
const apSchritt = (s, dt, Iext, fNa, fK) => { const r = apAB(s.V), gate = (x, a, b) => { const xi = a / (a + b); return xi + (x - xi) * Math.exp(-dt * AP.phi * (a + b)); };
  s.m = gate(s.m, r.am, r.bm); s.h = gate(s.h, r.ah, r.bh); s.n = gate(s.n, r.an, r.bn);
  s.gNa = fNa * AP.gNa * s.m ** 3 * s.h; s.gK = fK * AP.gK * s.n ** 4; s.INa = s.gNa * (s.V - AP.ENa); s.IK = s.gK * (s.V - AP.EK);
  s.V += (Iext - s.INa - s.IK - AP.gL * (s.V - AP_EL)) * dt; s.t += dt; };
const AP_GIFTE = { keins: ['kein Gift', 1, 'Normale Nervenzelle.'], ttx: ['Tetrodotoxin (TTX)', 0, 'Gift des Kugelfischs: verstopft die Na⁺-Kanäle von außen. Es kann kein Na⁺ einströmen – kein Aktionspotential, die Nerven sind gelähmt.'],
  lido: ['Lidocain (Betäubung)', .5, 'Mittel zur örtlichen Betäubung (z. B. beim Zahnarzt): blockiert einen Teil der Na⁺-Kanäle. Die Schwelle steigt – schwache Reize lösen keine Aktionspotentiale mehr aus, du spürst keinen Schmerz.'] };
const ION = { na: { name: 'Na⁺', r: .9, f: ['#fde68a', '#d97706'], q: '+' }, k: { name: 'K⁺', r: 1.1, f: ['#e9d5ff', '#7c3aed'], q: '+' }, cl: { name: 'Cl⁻', r: 1, f: ['#bbf7d0', '#16a34a'], q: '−' }, a: { name: 'A⁻', r: 1.9, f: ['#bfdbfe', '#1d4ed8'], q: '−' } };
const AP_KAN = [{ typ: 'leck', x: .13 }, { typ: 'na', x: .22, um: .12, uh: .25 }, { typ: 'k', x: .31, u: .15 }, { typ: 'pumpe', x: .43 }, { typ: 'na', x: .55, um: .3, uh: .45 }, { typ: 'k', x: .64, u: .4 }, { typ: 'na', x: .74, um: .5, uh: .62 }, { typ: 'k', x: .83, u: .65 }, { typ: 'leck', x: .93 }];

L.versuch({ id: 'aktionspotential', fach: 'biologie', bereich: 'Nerven & Sinne', icon: '📈', titel: 'Aktionspotential: Ionen an der Membran', jg: '9–10',
  kurz: 'Blick auf die Membran des Axons: Na⁺- und K⁺-Kanäle, Na⁺-K⁺-Pumpe, Ionen als Teilchen. Ruhepotential, Reiz unter und über der Schwelle, Aktionspotential live am Oszilloskop, Refraktärzeit, Gift TTX.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let s = apNeu(), zeitlupe = 1, staerke = 25, abstand = 8, gift = 'keins', laeuft = true, zeit = 0, zeigG = false, zeigQ = true, zeigLab = true;
    let spur = [], spurT = 0, pulse = [], reize = [], aps = [], ob = false, apPeak = -999, apMin = 999, letzteSpitze = -1e9, phaseTxt = 'ruhe', maxV = -999, doppelTests = [];
    const fNa = () => AP_GIFTE[gift][1];
    // ---------- Ionen ----------
    let ionen = [], pumpe = { t: 0, phase: 0 }, kanalAkku = AP_KAN.map(() => 0);
    const neueIonen = () => { ionen = []; const add = (typ, seite, n) => { for (let i = 0; i < n; i++) ionen.push({ typ, seite, x: Math.random(), y: Math.random(), vx: 0, vy: 0, tr: null }); };
      add('na', 'aussen', 30); add('cl', 'aussen', 22); add('k', 'aussen', 4); add('k', 'innen', 30); add('na', 'innen', 4); add('a', 'innen', 9); add('cl', 'innen', 3); };
    neueIonen();
    const NA_INNEN0 = 4;
    // ---------- Reize ----------
    const reiz = (dV = staerke, verz = .2) => { const t0 = s.t + verz; pulse.push({ t: t0, dV }); reize.push({ t: t0, dV, ap: false, peak: null, gift }); v.aktualisiere(); };
    const doppel = () => { reiz(staerke, .2); reiz(staerke, .2 + abstand); doppelTests.push({ t1: s.t + .2, t2: s.t + .2 + abstand, d: abstand, zweiter: null }); };
    // ---------- Modell weiterrechnen ----------
    const rechne = msGesamt => { const dt = .005; let n = Math.ceil(msGesamt / dt);
      while (n-- > 0) { let I = 0; for (const p of pulse) if (s.t >= p.t && s.t < p.t + .1) I += p.dV * 10;
        apSchritt(s, dt, I, fNa(), 1);
        if (!ob && s.V > 0) { ob = true; apPeak = s.V; letzteSpitze = s.t; const r = [...reize].reverse().find(r => r.t <= s.t && s.t - r.t < 3); if (r) r.ap = true; const dz = doppelTests.find(d => s.t - d.t2 > 0 && s.t - d.t2 < 3); if (dz) dz.zweiter = true; }
        if (ob) { apPeak = Math.max(apPeak, s.V); if (s.V < -20) { ob = false; const r = [...reize].reverse().find(r => r.ap && r.peak == null); if (r) r.peak = apPeak; aps.push({ t: letzteSpitze, peak: apPeak, min: null }); apMin = 999; } }
        if (aps.length && s.t - aps[aps.length - 1].t < 15) { apMin = Math.min(apMin, s.V); aps[aps.length - 1].min = apMin; }
        spurT += dt; if (spurT >= .025) { spurT = 0; spur.push([s.t, s.V, s.gNa || 0, s.gK || 0]); if (spur.length > 2400) spur.shift(); } }
      doppelTests.forEach(d => { if (d.zweiter == null && s.t - d.t2 > 3) d.zweiter = false; });
      pulse = pulse.filter(p => s.t < p.t + .2); };
    const kanalZustand = k => { if (k.typ === 'na') { if (fNa() === 0) return 'blockiert'; const hn = s.h / AP_G0.h; if (k.uh > hn) return 'inakt'; return k.um < s.m ** 3 / .55 ? 'offen' : 'zu'; }
      if (k.typ === 'k') { const q = (s.n ** 4 - AP_G0.n ** 4) / .25; return k.u < q ? 'offen' : 'zu'; } return 'offen'; };
    const phaseBestimmen = () => { const dV = spur.length > 2 ? spur[spur.length - 1][1] - spur[spur.length - 3][1] : 0, seit = s.t - letzteSpitze, hn = s.h / AP_G0.h;
      if (s.V > -50 && dV > 0 && (ob || seit > 2)) return 'depol'; if (seit < 3 && s.V > -71 && dV <= 0) return 'repol'; if (seit < 12 && s.V < -71.5) return 'hyper';
      if (s.V > -68) return seit > 3 ? 'unter' : 'repol'; return 'ruhe'; };
    // Grenzen aus dem Modell bestimmt (Doppelreiz): bis h ≈ 70 % kein zweites Aktionspotential, danach nur mit kleinerer Spitze
    const refraktaer = () => { const seit = s.t - letzteSpitze, hn = s.h / AP_G0.h; if (seit > 15 || seit < 0 || phaseBestimmen() === 'depol') return null; if (hn < .7) return 'absolut'; if (hn < .97 || s.n > AP_G0.n + .03) return 'relativ'; return null; };
    // ---------- Geometrie ----------
    const geo = () => { const W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 52, 11, 17), sh = H * .55, yM = sh * .52, th = L.clamp(sh * .17, 36, 72), rI = L.clamp(Math.min(W, H) * .0145, 9, 17);
      return { W, H, fs, sh, yM, th, rI, aussen: [10 + rI, yM - th / 2 - 8 - rI], innen: [yM + th / 2 + 8 + rI, sh - 8 - rI], xL: W * .07, xR: W - 10 }; };
    const ionPos = (io, G) => { const [a, b] = io.seite === 'aussen' ? G.aussen : G.innen; return [G.xL + io.x * (G.xR - G.xL), a + io.y * (b - a)]; };
    // ---------- Zeichenhilfen ----------
    const malIon = (x, y, typ, G, alpha = 1) => { const I = ION[typ], r = G.rI * I.r; c.globalAlpha = alpha; kugel(c, x, y, r, I.f[0], I.f[1]); c.fillStyle = typ === 'na' ? '#451a03' : '#fff'; c.font = fntK(r * (typ === 'a' ? .7 : .78), 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I.name, x, y + 1); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; };
    const malMembran = G => { const { yM, th, W } = G, kr = th * .13, ab = kr * 2.25;
      c.fillStyle = 'rgba(253,230,138,.25)'; c.fillRect(0, yM - th / 2 + kr, W, th - 2 * kr);
      for (let x = kr; x < W; x += ab) { if (AP_KAN.some(k => Math.abs(x - k.x * W) < th * (k.typ === 'pumpe' ? .85 : .55))) continue;
        [[-1, yM - th / 2 + kr], [1, yM + th / 2 - kr]].forEach(([sg, y]) => { c.strokeStyle = '#ca8a04'; c.lineWidth = 1.6; [-kr * .35, kr * .35].forEach((dx, i) => { c.beginPath(); c.moveTo(x + dx, y); for (let q = 1; q <= 6; q++) c.lineTo(x + dx + (q % 2 ? 1 : -1) * kr * .25 + (i && q > 3 ? kr * .3 : 0), y - sg * q * (th / 2 - kr * 1.2) / 6); c.stroke(); });
          kugel(c, x, y, kr, '#fef3c7', '#d97706'); }); } };
    const proteinHaelfte = (x, y1, y2, w, f1, f2) => { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, f2); g.addColorStop(.45, f1); g.addColorStop(1, f2); c.fillStyle = g; L.rr(c, x - w / 2, y1, w, y2 - y1, w * .45); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); };
    const malKanal = (k, G, zst, blitz) => { const x = k.x * G.W, { yM, th, fs } = G, y1 = yM - th / 2 - th * .22, y2 = yM + th / 2 + th * .22, w = th * .42, p = th * .26;
      if (k.typ === 'pumpe') { const ph = pumpe.phase, dreh = ph === 1 || ph === 3 ? Math.sin(pumpe.t * Math.PI) * .25 : 0, ww = th * 1.5;
        c.save(); c.translate(x, yM); c.rotate(dreh); const g = c.createRadialGradient(-ww * .2, -th * .3, 2, 0, 0, ww); g.addColorStop(0, '#a7f3d0'); g.addColorStop(1, '#047857'); c.fillStyle = g; glatt(c, [[-ww * .55, -th * .75], [0, -th * .9], [ww * .55, -th * .75], [ww * .62, 0], [ww * .55, th * .8], [0, th * .95], [-ww * .55, th * .8], [-ww * .62, 0]]); c.fill(); c.strokeStyle = '#065f46'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = 'rgba(6,78,59,.55)'; L.rr(c, -p / 2, -th * .6, p, th * 1.2, p / 2); c.fill(); c.restore();
        return; }
      const farbe = k.typ === 'na' ? ['#fdba74', '#c2410c'] : k.typ === 'k' ? ['#c4b5fd', '#6d28d9'] : ['#ddd6fe', '#8b5cf6'];
      if (blitz > 0) { c.save(); c.shadowColor = k.typ === 'na' ? '#fbbf24' : '#a78bfa'; c.shadowBlur = 18 * blitz; }
      proteinHaelfte(x - p / 2 - w / 2, y1, y2, w, ...farbe); proteinHaelfte(x + p / 2 + w / 2, y1, y2, w, ...farbe); if (blitz > 0) c.restore();
      c.fillStyle = zst === 'offen' ? 'rgba(186,230,253,.55)' : 'rgba(30,41,59,.35)'; c.fillRect(x - p / 2, y1 + 4, p, y2 - y1 - 8);
      if (k.typ === 'na') { /* Aktivierungstor außen, Inaktivierungskugel innen */
        c.strokeStyle = '#7c2d12'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (zst === 'offen' || zst === 'inakt') { c.moveTo(x - p / 2, y1 + th * .2); c.lineTo(x - p / 2 - p * .1, y1 - th * .1); } else { c.moveTo(x - p / 2, y1 + th * .2); c.lineTo(x + p / 2, y1 + th * .2); } c.stroke();
        const kx = zst === 'inakt' ? x : x + p / 2 + w * .7, ky = zst === 'inakt' ? y2 - th * .1 : y2 + th * .35; c.strokeStyle = '#7c2d12'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + p / 2 + w * .2, y2 - 2); c.quadraticCurveTo(x + p / 2 + w * .3, y2 + th * .3, kx, ky); c.stroke(); kugel(c, kx, ky, p * .42, '#fecaca', '#b91c1c');
        if (zst === 'blockiert') { c.fillStyle = '#334155'; glatt(c, [[x - p * .7, y1 - p * .2], [x, y1 - p * .9], [x + p * .7, y1 - p * .2], [x, y1 + p * .5]]); c.fill(); c.fillStyle = '#f8fafc'; c.font = fnt(fs * .62, 800); c.textAlign = 'center'; c.fillText('TTX', x, y1 - p * .2); } }
      else if (k.typ === 'k') { c.strokeStyle = '#3b0764'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); if (zst === 'offen') { c.moveTo(x + p / 2, y2 - th * .2); c.lineTo(x + p / 2 + p * .15, y2 + th * .1); } else { c.moveTo(x - p / 2, y2 - th * .2); c.lineTo(x + p / 2, y2 - th * .2); } c.stroke(); } };
    // Beschriftungen der Kanäle und der Pumpe: erst nach den Ionen zeichnen, damit nichts verdeckt wird
    const kLab = (t, x, y, farbe) => M.schild(c, t, x, y, { al: 'center', farbe, k: .82, px: 13 / .82 }); // kleines Schild 13 px (Kanäle, Pumpe)
    const malKanalLab = (k, G, zst) => { const x = k.x * G.W, { yM, th, fs } = G, y1 = yM - th / 2 - th * .22, y2 = yM + th / 2 + th * .22;
      if (k.typ === 'pumpe') { if (!zeigLab && pumpe.phase !== 1) return; const yl = yM + th * .95 + 6;
        if (zeigLab) kLab('Na⁺-K⁺-Pumpe', x, yl + fs * .48, M.hd('#047857', '#6ee7b7'));
        if (pumpe.phase === 1) kLab('ATP → ADP + P', x, yl + fs * 1.15 + fs * .53 + 4, M.hd('#a16207', '#fef08a'));
        return; }
      if (zeigLab) { const t = k.typ === 'na' ? 'Na⁺-Kanal' : k.typ === 'k' ? 'K⁺-Kanal' : 'K⁺-Leckkanal'; kLab(t, x, y2 + th * .5 + fs * .48, k.typ === 'na' ? M.hd('#c2410c', '#fdba74') : M.hd('#6d28d9', '#c4b5fd'));
        if (k.typ !== 'leck') { const zt = { offen: 'offen', zu: 'geschlossen', inakt: 'inaktiviert', blockiert: 'blockiert' }[zst]; kLab(zt, x, y1 - th * .5 - fs * .48, zst === 'offen' ? M.farbe('gut') : zst === 'inakt' ? M.farbe('warn') : M.farbe('muted')); } } };
    // Durchtritt eines Ions durch einen Kanal (Animation in Echtzeit)
    const durch = (typ, vonSeite, k, G) => { const kand = ionen.filter(i => i.typ === typ && i.seite === vonSeite && !i.tr); let io;
      if (kand.length) { const kx = (k.x * G.W - G.xL) / (G.xR - G.xL); io = kand.reduce((b, i) => Math.abs(i.x - kx) + (vonSeite === 'aussen' ? 1 - i.y : i.y) * .3 < Math.abs(b.x - kx) + (vonSeite === 'aussen' ? 1 - b.y : b.y) * .3 ? i : b); }
      else { io = { typ, seite: vonSeite, x: Math.random(), y: vonSeite === 'aussen' ? 0 : 1, vx: 0, vy: 0, tr: null }; ionen.push(io); }
      const [x0, y0] = ionPos(io, G); io.tr = { x0, y0, k, q: 0, nach: vonSeite === 'aussen' ? 'innen' : 'aussen' }; };
    // ---------- Antippen: Reiz an der Reizelektrode ----------
    v.zeiger(C.cv, { down: p => { const G = geo(); if (p.y < G.sh && p.x < G.W * .1) { reiz(); } } });
    // ---------- Schleife ----------
    v.loop(dt => { zeit += dt; const G = geo(), { W, H, fs, sh, yM, th } = G;
      if (laeuft) rechne(dt * zeitlupe);
      const dtm = laeuft ? dt * zeitlupe : 0;
      // Ionenströme als Teilchen: Rate je offenem Kanal hängt von der treibenden Spannung ab
      AP_KAN.forEach((k, i) => { const zst = kanalZustand(k); k.zst = zst; if (!laeuft || zst !== 'offen') return; let rate = 0, typ, von;
        if (k.typ === 'na') { rate = .22 * Math.abs(s.V - AP.ENa); typ = 'na'; von = 'aussen'; } else if (k.typ === 'k') { rate = .06 * Math.abs(s.V - AP.EK); typ = 'k'; von = 'innen'; } else if (k.typ === 'leck') { rate = .0035 * Math.abs(s.V - AP.EK); typ = 'k'; von = 'innen'; }
        kanalAkku[i] += rate * dtm; while (kanalAkku[i] >= 1) { kanalAkku[i] -= 1; durch(typ, von, k, G); k.blitz = 1; } });
      // Na⁺-K⁺-Pumpe: 3 Na⁺ hinaus, 2 K⁺ hinein, je Takt 1 ATP
      if (laeuft) { const naIn = ionen.filter(i => i.typ === 'na' && i.seite === 'innen' && !i.tr).length, kAus = ionen.filter(i => i.typ === 'k' && i.seite === 'aussen' && !i.tr).length, tempoP = .5 + Math.max(0, naIn - NA_INNEN0) * .25;
        pumpe.t += dt * tempoP; if (pumpe.t >= 1) { pumpe.t = 0; pumpe.phase = (pumpe.phase + 1) % 4; const pk = AP_KAN.find(k => k.typ === 'pumpe');
          if (pumpe.phase === 1 && naIn > 2) for (let j = 0; j < 3; j++) durch('na', 'innen', pk, G); if (pumpe.phase === 3 && kAus > 3) for (let j = 0; j < 2; j++) durch('k', 'aussen', pk, G); } }
      // ---------- Zeichnen: Membranausschnitt ----------
      c.clearRect(0, 0, W, H);
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); const dkA = L.dunkel(); let g; // T3 Schemafläche; Membranausschnitt als Bildfeld, außen/innen nur leicht getönt
      M.bildfeld(c, 6, 4, W - 12, sh - 4, () => { c.fillStyle = M.alpha('#0284c7', dkA ? .2 : .12); c.fillRect(0, 0, W, yM); c.fillStyle = M.alpha('#7c3aed', dkA ? .22 : .12); c.fillRect(0, yM, W, sh - yM); });
      [['außen (Gewebeflüssigkeit)', fs * 1.3 + 4], ['innen (Axon)', sh - 10]].forEach(([t, y]) => M.text(c, t, W - 18, y, { stufe: 'status', al: 'right', halo: true, k: Math.max(12, fs * .85) / 15 })); // mit Halo, lesbar auch über Ionen
      malMembran(G);
      AP_KAN.forEach(k => { k.blitz = Math.max(0, (k.blitz || 0) - dt * 3); malKanal(k, G, k.zst || kanalZustand(k), k.blitz); });
      // Ladungen an der Membran
      if (zeigQ && Math.abs(s.V) > 4) { const n = Math.round(Math.min(1.3, Math.abs(s.V) / 70) * 30), aussenPlus = s.V < 0, rq = Math.max(6, th * .11);
        const q = (x, y, plus) => { c.fillStyle = plus ? '#ef4444' : '#2563eb'; c.beginPath(); c.arc(x, y, rq, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - rq * .55, y); c.lineTo(x + rq * .55, y); if (plus) { c.moveTo(x, y - rq * .55); c.lineTo(x, y + rq * .55); } c.stroke(); };
        for (let i = 0; i < n; i++) { const x = W * (.08 + .9 * (i + .5) / n); if (AP_KAN.some(k => Math.abs(x - k.x * W) < th * (k.typ === 'pumpe' ? .95 : .62))) continue; q(x, yM - th / 2 - rq * .4, aussenPlus); q(x, yM + th / 2 + rq * .4, !aussenPlus); } }
      // Ionen bewegen und zeichnen
      ionen.forEach(io => { if (io.tr) { const t = io.tr, kx = t.k.x * W, vonA = t.nach === 'innen', ya = yM - th / 2 - th * .35, yb = yM + th / 2 + th * .35; t.q += dt / (t.k.typ === 'pumpe' ? .9 : .5);
          let x, y; if (t.q < .35) { const e = ease(t.q / .35); x = lerp(t.x0, kx, e); y = lerp(t.y0, vonA ? ya : yb, e); } else if (t.q < .7) { const e = (t.q - .35) / .35; x = kx; y = lerp(vonA ? ya : yb, vonA ? yb : ya, e); } else { const e = ease((t.q - .7) / .3); x = kx + (io.zx == null ? (io.zx = (Math.random() - .5) * .08) : io.zx) * W * e; y = (vonA ? yb : ya) + (vonA ? 1 : -1) * th * .5 * e; }
          if (t.q >= 1) { io.seite = t.nach; const [a, b] = io.seite === 'aussen' ? G.aussen : G.innen; io.x = L.clamp((x - G.xL) / (G.xR - G.xL), 0, 1); io.y = L.clamp((y - a) / (b - a), 0, 1); io.tr = null; io.zx = null; }
          malIon(x, y, io.typ, G); if (t.q > .3 && t.q < .75) { c.lineWidth = 2; L.pfeil(c, kx + th * .55, vonA ? ya : yb, kx + th * .55, vonA ? yb : ya, io.typ === 'na' ? M.hd('#d97706', '#fbbf24') : M.hd('#7c3aed', '#a78bfa'), 2.5, 8); } return; }
        const sp = io.typ === 'a' ? .02 : .09; io.vx += (Math.random() - .5) * sp * dt * 60 * .1; io.vy += (Math.random() - .5) * sp * dt * 60 * .25; io.vx *= .96; io.vy *= .96; io.x += io.vx * dt; io.y += io.vy * dt;
        if (io.x < 0 || io.x > 1) { io.vx *= -1; io.x = L.clamp(io.x, 0, 1); } if (io.y < 0 || io.y > 1) { io.vy *= -1; io.y = L.clamp(io.y, 0, 1); }
        const [x, y] = ionPos(io, G); malIon(x, y, io.typ, G); });
      AP_KAN.forEach(k => malKanalLab(k, G, k.zst || kanalZustand(k)));
      // Elektroden: Mess-, Bezugs- und Reizelektrode
      const ex = W * .035, aktiv = pulse.some(p => s.t >= p.t && s.t < p.t + .15);
      const elektrode = (x, yS, farbe, txt, i) => { c.fillStyle = M.hd('rgba(71,85,105,.45)', 'rgba(226,232,240,.5)'); c.beginPath(); c.moveTo(x - 6, 0); c.lineTo(x + 6, 0); c.lineTo(x + 1.2, yS); c.lineTo(x - 1.2, yS); c.closePath(); c.fill(); c.strokeStyle = farbe; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, yS - 3); c.stroke();
        c.fillStyle = farbe; c.beginPath(); c.arc(x, yS, 3, 0, TAU); c.fill(); const ly = fs * (1.2 + i * 1.5); c.strokeStyle = farbe; c.lineWidth = 1; c.beginPath(); c.moveTo(x, ly); c.lineTo(W * .075, ly); c.stroke(); schild(c, W * .075, ly, txt, farbe, fs * .68); };
      elektrode(W * .018, yM - th * .9, M.hd('#64748b', '#94a3b8'), 'Bezugselektrode (außen)', 0); elektrode(ex, yM + th * 1.1, M.hd('#0284c7', '#38bdf8'), 'Messelektrode (innen)', 1); elektrode(W * .052, yM + th * 1.35, aktiv ? '#facc15' : M.hd('#ca8a04', '#fde68a'), 'Reizelektrode – antippen = Reiz', 2);
      if (aktiv) { c.save(); c.shadowColor = '#facc15'; c.shadowBlur = 20; c.fillStyle = '#fde047'; c.beginPath(); c.arc(W * .055, yM + th * 1.3, 7, 0, TAU); c.fill(); c.restore(); c.fillStyle = M.hd('#a16207', '#fde047'); c.font = fnt(fs, 800); c.textAlign = 'left'; c.fillText('⚡ Reiz', W * .065, yM + th * 1.3 + 5); }
      // ---------- Oszilloskop ----------
      const ox = 10, oy = sh + 10, ow = W * .64, oh = H - sh - 20; kasten(c, ox, oy, ow, oh, '', fs);
      const px0 = ox + fs * 3.2, py0 = oy + 10, pw = ow - fs * 3.2 - 12, ph = oh - fs * 2.4 - 8, Vmin = -100, Vmax = 60, Tw = 15, t1 = Math.max(Tw, s.t), t0 = t1 - Tw;
      c.fillStyle = M.farbe('surface2'); c.fillRect(px0, py0, pw, ph); const gitter = M.alpha(M.farbe('muted'), .28), gitter2 = M.alpha(M.farbe('muted'), .1); // Diagramm im Stil von L.diagramm (statt grünem Oszilloskop-Schirm)
      const X = t => px0 + (t - t0) / Tw * pw, Y = V => py0 + (Vmax - V) / (Vmax - Vmin) * ph;
      c.strokeStyle = gitter2; c.lineWidth = 1; for (let V = -100; V <= 60; V += 20) { c.beginPath(); c.moveTo(px0, Y(V)); c.lineTo(px0 + pw, Y(V)); c.stroke(); c.fillStyle = MU(); c.font = fnt(fs * .72); c.textAlign = 'right'; c.fillText(V, px0 - 4, Y(V) + 4); }
      for (let t = Math.ceil(t0); t <= t1; t++) { c.strokeStyle = t % 5 === 0 ? gitter : gitter2; c.beginPath(); c.moveTo(X(t), py0); c.lineTo(X(t), py0 + ph); c.stroke(); if (t % 5 === 0) { c.fillStyle = MU(); c.textAlign = 'center'; c.fillText(t + ' ms', X(t), py0 + ph + fs * .95); } }
      c.save(); c.translate(ox + fs * .9, py0 + ph / 2); c.rotate(-Math.PI / 2); c.fillStyle = MU(); c.font = fnt(fs * .75, 700); c.textAlign = 'center'; c.fillText('Membranpotential in mV', 0, 0); c.restore();
      [[-70, M.hd('#0891b2', '#22d3ee'), 'Ruhepotential −70 mV'], [-55, M.farbe('warn'), 'Schwelle ca. −55 mV'], [0, MU(), '0 mV']].forEach(([V, f, t]) => { c.strokeStyle = f; c.setLineDash([6, 5]); c.lineWidth = 1.3; c.beginPath(); c.moveTo(px0, Y(V)); c.lineTo(px0 + pw, Y(V)); c.stroke(); c.setLineDash([]); schild(c, px0 + pw - 6, Y(V) - fs * .62, t, f, fs * .66, 'right'); });
      c.save(); c.beginPath(); c.rect(px0, py0, pw, ph); c.clip();
      reize.forEach(r => { if (r.t < t0 || r.t > t1) return; c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(X(r.t), py0 + ph); c.lineTo(X(r.t) - 6, py0 + ph - 12); c.lineTo(X(r.t) + 6, py0 + ph - 12); c.closePath(); c.fill(); });
      const sp = spur.filter(q => q[0] >= t0);
      if (zeigG && sp.length) { [[2, M.hd('#ea580c', '#fb923c'), 'Na⁺-Leitfähigkeit'], [3, M.hd('#9333ea', '#c084fc'), 'K⁺-Leitfähigkeit']].forEach(([i, f, t], j) => { c.strokeStyle = f; c.lineWidth = 2; c.beginPath(); sp.forEach((q, k) => { const y = py0 + ph - q[i] / 60 * ph * .9; k ? c.lineTo(X(q[0]), y) : c.moveTo(X(q[0]), y); }); c.stroke(); c.fillStyle = f; c.font = fnt(fs * .72, 700); c.textAlign = 'right'; c.fillText(t, px0 + pw - 6, py0 + 14 + j * fs); }); }
      c.strokeStyle = M.fach(); c.lineWidth = 2.6; c.beginPath(); sp.forEach((q, k) => k ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1]))); c.stroke();
      if (sp.length) { const q = sp[sp.length - 1]; c.fillStyle = TX(); c.beginPath(); c.arc(X(q[0]), Y(q[1]), 4, 0, TAU); c.fill(); }
      c.restore(); c.fillStyle = MU(); c.font = fnt(fs * .75, 700); c.textAlign = 'center'; c.fillText('Zeit', px0 + pw / 2, oy + oh - 4);
      // ---------- Infotafel ----------
      const ph2 = phaseBestimmen(), rf = refraktaer(); phaseTxt = ph2;
      const PH = { ruhe: ['Ruhepotential', '#22d3ee', 'Nur die K⁺-Leckkanäle sind offen. Einige K⁺-Ionen strömen hinaus, die großen Eiweiß-Anionen (A⁻) können nicht folgen. Darum ist das Innere negativ geladen (ca. −70 mV). Die Na⁺-K⁺-Pumpe erhält die Konzentrationsunterschiede.'],
        unter: ['Unterschwellige Depolarisation', '#fde047', 'Der Reiz macht das Innere etwas weniger negativ. Die Schwelle (ca. −55 mV) wird nicht erreicht: Es öffnen nicht genug Na⁺-Kanäle – das Potential kehrt zurück.'],
        depol: ['Depolarisation', '#fb923c', 'Schwelle überschritten: Spannungsgesteuerte Na⁺-Kanäle öffnen sich, Na⁺ strömt ein. Das öffnet weitere Na⁺-Kanäle – das Innere wird kurz positiv (ca. +30 mV).'],
        repol: ['Repolarisation', '#c084fc', 'Die Na⁺-Kanäle werden inaktiviert (Kugel verschließt sie). Jetzt sind die spannungsgesteuerten K⁺-Kanäle offen: K⁺ strömt hinaus, das Innere wird wieder negativ.'],
        hyper: ['Hyperpolarisation', '#60a5fa', 'Die K⁺-Kanäle schließen sich nur langsam. Es strömt noch K⁺ hinaus – das Potential sinkt kurz unter das Ruhepotential (ca. −80 mV).'] };
      const P = PH[ph2], ix = ox + ow + 10, iw = W - ix - 10; if (iw > 140) { kasten(c, ix, oy, iw, oh, '', fs);
        c.fillStyle = TX(); c.font = fnt(fs * .8, 700); c.textAlign = 'left'; c.fillText('Membranpotential', ix + 12, oy + fs * 1.4); c.fillStyle = M.fach(); c.font = fnt(fs * 2.2, 800); c.fillText(`${s.V > 0 ? '+' : s.V < -.5 ? '−' : ''}${zk(Math.abs(s.V), 0)} mV`, ix + 12, oy + fs * 3.6);
        let y = oy + fs * 4.6; const bh = tafel(c, ix + 6, y, iw - 12, P[0], P[2], P[1], fs * .78); y += bh + 6;
        if (rf) { const t2 = rf === 'absolut' ? 'Absolute Refraktärzeit: Die Na⁺-Kanäle sind inaktiviert – kein Reiz kann jetzt ein neues Aktionspotential auslösen.' : 'Relative Refraktärzeit: Nur ein stärkerer Reiz löst ein (kleineres) Aktionspotential aus.'; y += tafel(c, ix + 6, y, iw - 12, rf === 'absolut' ? 'Absolute Refraktärzeit' : 'Relative Refraktärzeit', t2, '#f43f5e', fs * .74) + 6; }
        if (gift !== 'keins' && y < oy + oh - fs * 4) tafel(c, ix + 6, y, iw - 12, '☠ ' + AP_GIFTE[gift][0], AP_GIFTE[gift][2], '#94a3b8', fs * .74); }
      if (!laeuft) schild(c, W * .09, sh - fs * 1.2, '⏸ angehalten', '#facc15', fs * .9);
    });
    // ---------- Regler ----------
    const pauseK = v.knopf('⏸ Anhalten', () => { laeuft = !laeuft; pauseK.textContent = laeuft ? '⏸ Anhalten' : '▶ Weiter'; });
    const wGift = v.wahl(Object.entries(AP_GIFTE).map(([k, g]) => [k, g[0]]), gift, w => { gift = w; });
    v.regler.append(v.titel('Reiz'), v.slider({ label: 'Reizstärke', min: 2, max: 40, step: 1, wert: staerke, format: x => `+${x} mV (auf ${-70 + x} mV)`, onInput: x => { staerke = x; } }),
      h('div', { class: 'reihe' }, v.knopf('⚡ Reiz setzen', () => reiz(), 'prim')),
      v.slider({ label: 'Abstand beim Doppelreiz', min: 1, max: 15, step: .5, wert: abstand, format: x => zk(x, 1) + ' ms', onInput: x => { abstand = x; } }), v.knopf('⚡⚡ Doppelreiz', () => doppel()),
      v.titel('Zeitlupe'), v.slider({ label: 'Tempo', min: .25, max: 4, step: .25, wert: zeitlupe, format: x => zk(x, 2) + ' ms pro Sekunde', onInput: x => { zeitlupe = x; } }), pauseK,
      v.titel('Gift'), wGift,
      v.titel('Anzeige'), kaestchen('Leitfähigkeit für Na⁺ und K⁺ im Oszilloskop', zeigG, a => { zeigG = a; }), kaestchen('Ladungen an der Membran (+ / −)', zeigQ, a => { zeigQ = a; }), kaestchen('Kanäle beschriften', zeigLab, a => { zeigLab = a; }),
      v.text('Tipp: Auch ein Tippen auf die Reizelektrode (links) löst einen Reiz aus. In echt dauert ein Aktionspotential nur etwa 1 bis 2 ms – hier läuft alles in Zeitlupe.'),
      h('div', { class: 'hint', style: 'margin-top:6px' }, ...Object.entries(ION).map(([k, I]) => h('span', { style: `display:inline-block;margin:2px 8px 2px 0;padding:1px 8px;border-radius:10px;background:${I.f[1]};color:#fff;font-weight:700` }, I.name + (k === 'a' ? ' (Eiweiß-Anion)' : '')))));
    v.schritte([
      { text: 'Beobachte die Membran in Ruhe: Welche Ionen sind außen, welche innen in der Überzahl? Welche Kanäle sind offen? Lies das <b>Ruhepotential</b> ab.', ziel: 'Einige Millisekunden beobachten.', pruef: () => s.t > 4 },
      { text: 'Setze einen <b>schwachen Reiz</b> (unter 15 mV). Was zeigt das Oszilloskop?', ziel: 'Ein unterschwelliger Reiz ohne Aktionspotential.', pruef: () => reize.some(r => !r.ap && s.t - r.t > 3 && r.gift === 'keins') },
      { text: 'Setze einen <b>starken Reiz</b> (über 20 mV). Beschreibe den Verlauf: Depolarisation, Repolarisation, Hyperpolarisation. Welche Ionen fließen wann?', ziel: 'Ein Aktionspotential auslösen.', pruef: () => aps.length >= 1 },
      { text: '<b>Alles-oder-Nichts</b>: Löse Aktionspotentiale mit zwei sehr verschiedenen Reizstärken aus (z. B. 20 mV und 40 mV). Ist die Spitze verschieden hoch?', ziel: 'Zwei Aktionspotentiale mit mindestens 10 mV Unterschied in der Reizstärke.', pruef: () => { const r = reize.filter(r => r.ap); return r.length >= 2 && Math.max(...r.map(x => x.dV)) - Math.min(...r.map(x => x.dV)) >= 10; } },
      { text: '<b>Refraktärzeit</b>: Setze einen Doppelreiz mit 2 ms Abstand und einen mit 10 ms Abstand. Wann entsteht ein zweites Aktionspotential?', ziel: 'Doppelreiz kurz (ohne 2. AP) und lang (mit 2. AP).', pruef: () => doppelTests.some(d => d.zweiter === false) && doppelTests.some(d => d.zweiter === true), tipp: 'Schau auf die Na⁺-Kanäle: Solange die Kugel den Kanal verschließt, kann er sich nicht öffnen.' },
      { text: 'Gib das Gift <b>TTX</b> dazu und setze einen starken Reiz. Erkläre, warum Kugelfisch-Gift lebensgefährlich ist.', ziel: 'Reiz unter TTX.', pruef: () => reize.some(r => r.gift === 'ttx') },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.live = true;
    v.auswertung(() => { const out = [], sp = spur.slice(-600);
      if (sp.length > 10) out.push(v.diagramm({ xLabel: 'Zeit in ms', yLabel: 'Membranpotential in mV', ymin: -100, ymax: 60, reihen: [{ name: 'Membranpotential', farbe: '#16a34a', punkte: sp.filter((_, i) => i % 3 === 0).map(q => [+(q[0]).toFixed(2), q[1]]) }], linien: [{ y: -70, farbe: '#0891b2', strich: true, text: 'Ruhepotential' }, { y: -55, farbe: '#dc2626', strich: true, text: 'Schwelle' }] }));
      if (reize.length) out.push(v.tabelle(['Reiz', 'Stärke', 'Gift', 'Aktionspotential?', 'Spitze'], reize.slice(-10).map((r, i) => [i + 1, '+' + r.dV + ' mV', AP_GIFTE[r.gift][0], r.ap ? 'ja' : s.t - r.t < 3 ? '…' : 'nein', r.peak != null ? (r.peak > 0 ? '+' : '') + zk(r.peak, 0) + ' mV' : '–'])));
      out.push(v.tabelle(['Ion', 'außen (mmol/l)', 'innen (mmol/l)'], [['Na⁺', 'ca. 145', 'ca. 12'], ['K⁺', 'ca. 4', 'ca. 140'], ['Cl⁻', 'ca. 120', 'ca. 5–10'], ['A⁻ (Eiweiß-Anionen)', '–', 'viele']]),
        v.merke('Ruhepotential:', 'Innen sind viele K⁺-Ionen und Eiweiß-Anionen, außen viele Na⁺- und Cl⁻-Ionen. Durch die offenen K⁺-Leckkanäle strömen K⁺-Ionen hinaus, die Anionen bleiben zurück: Innen ist es um etwa 70 mV negativer als außen. Die Na⁺-K⁺-Pumpe (3 Na⁺ hinaus, 2 K⁺ hinein, mit ATP) hält die Unterschiede aufrecht.'),
        v.merke('Aktionspotential:', 'Ein Reiz über der Schwelle (ca. −55 mV) öffnet spannungsgesteuerte Na⁺-Kanäle: Na⁺ strömt ein (Depolarisation bis ca. +30 mV). Die Na⁺-Kanäle werden inaktiviert, K⁺-Kanäle öffnen: K⁺ strömt aus (Repolarisation). Weil die K⁺-Kanäle langsam schließen, folgt eine kurze Hyperpolarisation.'),
        v.merke('Alles-oder-Nichts-Prinzip:', 'Unter der Schwelle entsteht kein Aktionspotential. Über der Schwelle entsteht immer ein gleich hohes. Die Reizstärke wird nicht über die Höhe, sondern über die Anzahl der Aktionspotentiale pro Sekunde weitergegeben.'),
        v.merke('Refraktärzeit:', 'Direkt nach einem Aktionspotential sind die Na⁺-Kanäle inaktiviert – es kann kein neues entstehen (absolute Refraktärzeit). Danach braucht man einen stärkeren Reiz (relative). Darum läuft die Erregung auf dem Axon nur in eine Richtung.'),
        v.merke('Hinweis:', 'Es fließen nur sehr wenige Ionen – die Konzentrationen innen und außen ändern sich dabei kaum. Die Teilchen im Bild sind stark vereinfacht und nicht maßstabsgetreu. Das Modell beruht auf den Gleichungen von Hodgkin und Huxley.'));
      return out; });
    v.intern = { reiz, doppel, rechne, zustand: () => ({ V: s.V, t: s.t, m: s.m, h: s.h, n: s.n, phase: phaseBestimmen(), refr: refraktaer(), aps: aps.map(a => ({ t: +a.t.toFixed(2), peak: +a.peak.toFixed(1), min: a.min && +a.min.toFixed(1) })), reize: reize.map(r => ({ dV: r.dV, ap: r.ap, peak: r.peak && +r.peak.toFixed(1) })), doppel: doppelTests, kanaele: AP_KAN.map(k => k.typ + ':' + kanalZustand(k)).join(' ') }),
      setze: o => { if (o.gift) { gift = o.gift; wGift.setze(o.gift); } if (o.staerke) staerke = o.staerke; if (o.abstand) abstand = o.abstand; if (o.zeitlupe) zeitlupe = o.zeitlupe; if (o.laeuft != null) laeuft = o.laeuft; if (o.zeigG != null) zeigG = o.zeigG; },
      // Schwelle durch Probieren an einer Kopie des Modells bestimmen (in mV)
      schwelle: (f = fNa()) => { const test = dV => { const k = apNeu(); let ok = false; for (let t = 0; t < 8; t += .005) { apSchritt(k, .005, t < .1 ? dV * 10 : 0, f, 1); if (k.V > 0) ok = true; } return ok; }; if (!test(60)) return null; let a = 0, b = 60; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (test(m)) b = m; else a = m; } return AP.V0 + b; },
      EL: AP_EL };
  }
});

/* =====================================================================
   4) Membrantransport: Diffusion, Kanäle, Carrier, aktiver Transport, Osmose, Zellen in Lösungen
   ===================================================================== */
const MT = { o2: { name: 'O₂', lang: 'Sauerstoff', r: .75, f: ['#bae6fd', '#0284c7'], weg: 'lipid', tempo: 1.6 }, co2: { name: 'CO₂', lang: 'Kohlenstoffdioxid', r: .85, f: ['#e5e7eb', '#4b5563'], weg: 'lipid', tempo: 1.4 },
  na: { name: 'Na⁺', lang: 'Natrium-Ionen', r: .8, f: ['#fde68a', '#d97706'], weg: 'kanal', tempo: 1.4 }, k: { name: 'K⁺', lang: 'Kalium-Ionen', r: .95, f: ['#e9d5ff', '#7c3aed'], weg: 'kanal', tempo: 1.4 },
  glc: { name: 'Glucose', lang: 'Traubenzucker', r: 1.25, f: ['#fef9c3', '#ca8a04'], weg: 'carrier', tempo: .95 }, prot: { name: 'Eiweiß', lang: 'Eiweiß (Protein)', r: 2.2, f: ['#a7f3d0', '#047857'], weg: 'keiner', tempo: .25 } };
const MT_LOES = { hypo: ['hypotonisch', 'destilliertes Wasser', 'destilliertem Wasser'], iso: ['isotonisch', 'gleich konzentrierte Lösung', 'gleich konzentrierter Lösung'], hyper: ['hypertonisch', 'konzentrierte Salzlösung', 'konzentrierter Salzlösung'] };

L.versuch({ id: 'membrantransport', fach: 'biologie', bereich: 'Zelle', icon: '🫧', titel: 'Membrantransport und Osmose', jg: '8–10',
  kurz: 'Teilchen links und rechts der Zellmembran: Diffusion von O₂ und CO₂, Ionenkanäle, Carrier für Glucose, Na⁺-K⁺-Pumpe mit ATP. Osmose mit Wasserstand – und rote Blutzellen und Zwiebelzellen in hypo-, iso- und hypertonischer Lösung (Plasmolyse).',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'teilchen', tempo = 1, zeit = 0, simT = 0, wahlTyp = 'o2', mitKanal = false, mitCarrier = false, mitPumpe = false, atp = 30, verlauf = [], vTakt = 0;
    let teil = [], durchZ = { o2: 0, co2: 0, na: 0, k: 0, glc: 0 }, pumpZyklen = 0, laeuft = true;
    // ---------- Teilchen-Ansicht ----------
    const neuTeil = (typ, seite, u, w) => ({ typ, seite, u: u != null ? u : Math.random(), w: w != null ? w : Math.random(), vu: 0, vw: 0, tr: null, geb: null });
    const dazu = (typ, seite, n = 10, u, w) => { for (let i = 0; i < n; i++) teil.push(neuTeil(typ, seite, u != null ? L.clamp(u + (Math.random() - .5) * .15, 0, 1) : null, w != null ? L.clamp(w + (Math.random() - .5) * .15, 0, 1) : null)); };
    dazu('o2', 'L', 24);
    const carrier = { offen: 'L', t: 0, geb: null }, pumpe = { ph: 0, t: 0, ladung: [] };
    const PROT_Y = { na: .12, k: .32, glc: .54, pumpe: .82 };
    const geoT = () => { const W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 52, 11, 17), xm = W * .5, th = L.clamp(W * .045, 36, 64), yT = H * .06, yB = H * .74, r = L.clamp(Math.min(W, H) * .016, 9, 16);
      return { W, H, fs, xm, th, yT, yB, r, L0: W * .03 + r, L1: xm - th / 2 - r - 2, R0: xm + th / 2 + r + 2, R1: W * .97 - r }; };
    const tPos = (p, G) => [p.seite === 'L' ? lerp(G.L0, G.L1, p.u) : lerp(G.R0, G.R1, p.u), lerp(G.yT + G.r * 2, G.yB - G.r * 2, p.w)];
    const yProt = (k, G) => lerp(G.yT, G.yB, PROT_Y[k]);
    const gibt = k => k === 'na' || k === 'k' ? mitKanal : k === 'glc' ? mitCarrier : k === 'pumpe' ? mitPumpe : false;
    const transit = (p, G, via, dauer = .45) => { const [x0, y0] = tPos(p, G); p.tr = { x0, y0, via, q: 0, dauer, nach: p.seite === 'L' ? 'R' : 'L', yE: via != null ? via : L.clamp(y0 + (Math.random() - .5) * G.th, G.yT + G.r * 2, G.yB - G.r * 2) }; };
    const teilchenSchritt = (dt, G) => {
      for (const p of teil) { if (p.tr || p.geb) continue; const T = MT[p.typ], st = T.tempo * .9;
        p.vu += (Math.random() - .5) * st * dt * 26; p.vw += (Math.random() - .5) * st * dt * 20; p.vu *= .93; p.vw *= .93; p.u += p.vu * dt; p.w += p.vw * dt;
        if (p.w < 0 || p.w > 1) { p.vw *= -1; p.w = L.clamp(p.w, 0, 1); }
        const zurMembran = (p.seite === 'L' && p.u > 1) || (p.seite === 'R' && p.u < 0);
        if (p.u < 0 && p.seite === 'L' || p.u > 1 && p.seite === 'R') { p.vu *= -1; p.u = L.clamp(p.u, 0, 1); }
        if (zurMembran) { const [, y] = tPos(p, G); let durch = false;
          if (T.weg === 'lipid' && Math.random() < .5) { transit(p, G, null, .35); durch = true; }
          else if (T.weg === 'kanal' && mitKanal && Math.abs(y - yProt(p.typ, G)) < G.th * 1.1) { transit(p, G, yProt(p.typ, G)); durch = true; }
          else if (T.weg === 'carrier' && mitCarrier && !carrier.geb && carrier.offen === p.seite && Math.abs(y - yProt('glc', G)) < G.th * 1.1) { carrier.geb = p; p.geb = 'carrier'; carrier.t = 0; durch = true; }
          if (!durch) { p.vu *= -1; p.u = L.clamp(p.u, 0, 1); } } }
      // Carrier: klappt um; mit gebundener Glucose wird sie auf der anderen Seite frei
      carrier.t += dt; if (carrier.geb && carrier.t > .55) { const p = carrier.geb; carrier.offen = carrier.offen === 'L' ? 'R' : 'L'; p.seite = carrier.offen; p.u = p.seite === 'L' ? .97 : .03; p.w = (yProt('glc', G) - G.yT - G.r * 2) / (G.yB - G.yT - G.r * 4); p.vu = p.seite === 'L' ? -.4 : .4; p.geb = null; carrier.geb = null; carrier.t = 0; durchZ.glc++; }
      else if (!carrier.geb && carrier.t > .9 + Math.random() * .6) { carrier.offen = carrier.offen === 'L' ? 'R' : 'L'; carrier.t = 0; }
      // Na⁺-K⁺-Pumpe: 3 Na⁺ von innen (rechts) nach außen (links), 2 K⁺ von außen nach innen, je 1 ATP
      if (mitPumpe) { pumpe.t += dt; const yp = yProt('pumpe', G);
        const hole = (typ, seite, n) => { const kand = teil.filter(p => p.typ === typ && p.seite === seite && !p.tr && !p.geb); if (kand.length < n) return false;
          kand.map(p => ({ p, d: Math.abs(tPos(p, G)[1] - yp) + (seite === 'L' ? 1 - p.u : p.u) * 200 })).sort((a, b) => a.d - b.d).slice(0, n).forEach(({ p }, i) => { p.geb = 'pumpe'; const [x, y] = tPos(p, G); p.hx = x; p.hy = y; p.hq = 0; p.slot = i; pumpe.ladung.push(p); }); return true; };
        if (pumpe.ph === 0 && pumpe.t > .4) { if (atp > 0 && hole('na', 'R', 3)) { pumpe.ph = 1; pumpe.t = 0; } }
        else if (pumpe.ph === 1 && pumpe.t > .9) { atp--; pumpe.ph = 2; pumpe.t = 0; }
        else if (pumpe.ph === 2 && pumpe.t > .7) { pumpe.ladung.forEach((p, i) => { p.geb = null; p.seite = 'L'; p.u = .95; p.w = L.clamp((yp - G.yT - G.r * 2) / (G.yB - G.yT - G.r * 4) + (i - 1) * .04, 0, 1); p.vu = -.5; }); pumpe.ladung = []; pumpe.ph = 3; pumpe.t = 0; }
        else if (pumpe.ph === 3 && pumpe.t > .4) { if (hole('k', 'L', 2)) { pumpe.ph = 4; pumpe.t = 0; } }
        else if (pumpe.ph === 4 && pumpe.t > 1.2) { pumpe.ladung.forEach((p, i) => { p.geb = null; p.seite = 'R'; p.u = .05; p.w = L.clamp((yp - G.yT - G.r * 2) / (G.yB - G.yT - G.r * 4) + (i - .5) * .05, 0, 1); p.vu = .5; }); pumpe.ladung = []; pumpe.ph = 0; pumpe.t = 0; pumpZyklen++; }
        pumpe.ladung.forEach(p => { p.hq = Math.min(1, p.hq + dt * 2.5); }); }
      teil.forEach(p => { if (!p.tr) return; p.tr.q += dt / p.tr.dauer; if (p.tr.q >= 1) { p.seite = p.tr.nach; p.u = p.seite === 'L' ? .97 : .03; p.vu = p.seite === 'L' ? -.3 : .3; const [a, b] = [G.yT + G.r * 2, G.yB - G.r * 2]; p.w = L.clamp((p.tr.yE - a) / (b - a), 0, 1); durchZ[p.typ] = (durchZ[p.typ] || 0) + 1; p.tr = null; } }); };
    // ---------- Osmose ----------
    let osm = { hL: .5, hR: .5, nL: 0, nR: 0, wasser: [], quer: [] };
    const OSM_A = .005, OSM_K = .5;
    const osmFluss = () => (osm.nR / osm.hR - osm.nL / osm.hL) * OSM_A - (osm.hR - osm.hL);
    const osmSchritt = dt => { const J = osmFluss() * OSM_K; let d = J * dt; d = L.clamp(d, -.05, .05); osm.hR = L.clamp(osm.hR + d, .08, .96); osm.hL = L.clamp(1 - osm.hR, .04, .92); osm.hL = 1 - osm.hR; };
    // ---------- Zellen ----------
    let zTyp = 'blut', loes = 'iso', zellen = [], zVerlauf = [], zT = 0, hamolyse = 0, plasmo = false, geplatzt = 0, wahlZ = null, wahlZw = 9;
    const zellenNeu = () => { const r = L.zufall(zTyp === 'blut' ? 3 : 8); zellen = [];
      if (zTyp === 'blut') { let n = 0; while (zellen.length < 48 && n++ < 8000) { const x = .06 + r() * .88, y = .06 + r() * .88; if (Math.hypot(x - .5, y - .5) > .43 || zellen.some(z => Math.hypot(z.x - x, z.y - y) < .095)) continue;
          /* Lage im Präparat: meist flach (Aufsicht), einige schräg, wenige hochkant (Seitenansicht) */
          const q = r(), tilt = q < .64 ? .88 + r() * .12 : q < .87 ? .45 + r() * .35 : 0;
          zellen.push({ x, y, vr: 1, platz: 1.45 + r() * .2, kaputt: 0, rot: r() * 6, tilt, seed: zellen.length }); } }
      else for (let i = 0; i < 20; i++) zellen.push({ i, vr: 1, seed: i, k: .85 + r() * .3 });
      hamolyse = 0; geplatzt = 0; zT = 0; zVerlauf = []; };
    zellenNeu();
    const zielVR = () => zTyp === 'blut' ? { hypo: 1.75, iso: 1, hyper: .62 }[loes] : { hypo: 1, iso: .93, hyper: .42 }[loes];
    const zellSchritt = dt => { zT += dt; const ziel = zielVR();
      zellen.forEach(z => { if (z.kaputt) { z.kaputt = Math.min(1, z.kaputt + dt * .8); return; } const k = zTyp === 'blut' ? .55 : .3 * z.k; z.vr += (ziel - z.vr) * Math.min(1, dt * k);
        if (zTyp === 'blut' && z.vr > z.platz) { z.kaputt = .01; geplatzt++; } });
      if (zTyp === 'blut') hamolyse += (geplatzt / zellen.length - hamolyse) * Math.min(1, dt);
      if (zTyp === 'pflanze' && zellen.some(z => z.vr < .7)) plasmo = true; };
    // ---------- Geschwindigkeit, Verlauf ----------
    const zaehlen = () => { const o = {}; Object.keys(MT).forEach(k => { o[k] = [teil.filter(p => p.typ === k && (p.tr ? p.tr.nach !== 'L' && p.seite === 'L' : p.seite === 'L')).length, 0]; o[k][1] = teil.filter(p => p.typ === k).length - o[k][0]; }); return o; };
    const zeichneProteine = G => { const { xm, th } = G;
      const halb = (x, y1, y2, f1, f2) => { const g = c.createLinearGradient(x - th * .7, 0, x + th * .7, 0); g.addColorStop(0, f2); g.addColorStop(.5, f1); g.addColorStop(1, f2); c.fillStyle = g; L.rr(c, x - th * .68, y1, th * 1.36, y2 - y1, th * .25); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.2; c.stroke(); };
      const lab = (t, y, f) => M.schild(c, t, xm, y + G.fs * .53, { al: 'center', farbe: f, k: .82, px: 13 / .82 }); // kleines Schild 13 px
      if (mitKanal) [['na', '#fdba74', '#c2410c', 'Na⁺-Kanal'], ['k', '#c4b5fd', '#6d28d9', 'K⁺-Kanal']].forEach(([k, f1, f2, t]) => { const y = yProt(k, G), p = G.r * 1.4; halb(xm, y - th * .62, y - p, f1, f2); halb(xm, y + p, y + th * .62, f1, f2); c.fillStyle = 'rgba(186,230,253,.4)'; c.fillRect(xm - th * .68, y - p, th * 1.36, 2 * p); lab(t, y + th * .66, M.hd(f2, f1)); });
      if (mitCarrier) { const y = yProt('glc', G), kipp = carrier.geb ? ease(Math.min(1, carrier.t / .55)) : 0, R = th * .95, w0 = carrier.offen === 'R' ? 0 : Math.PI, wk = w0 + kipp * Math.PI, auf = .5;
        // Carrier als Eiweiß mit Bindetasche: Die Öffnung zeigt zu einer Seite und klappt nach dem Binden zur anderen Seite um
        c.save(); c.translate(xm, y); c.rotate(wk); const g = c.createRadialGradient(-R * .3, -R * .3, 2, 0, 0, R * 1.1); g.addColorStop(0, '#fecdd3'); g.addColorStop(1, '#be123c'); c.fillStyle = g;
        c.beginPath(); c.moveTo(R * .05, 0); c.arc(0, 0, R, auf, TAU - auf); c.closePath(); c.fill(); c.strokeStyle = '#881337'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = 'rgba(15,23,42,.35)'; c.beginPath(); c.arc(R * .08, 0, G.r * 1.35, 0, TAU); c.fill(); c.restore();
        if (carrier.geb) malT(xm, y, 'glc', G); lab('Carrier (Glucose)', y + R * 1.05, M.hd('#be123c', '#fda4af')); }
      if (mitPumpe) { const y = yProt('pumpe', G), ph = pumpe.ph, kipp = ph === 2 ? Math.min(1, pumpe.t / .5) : ph === 4 ? 1 - Math.min(1, pumpe.t / .8) : ph === 3 ? 1 : 0, ww = th * 1.6;
        c.save(); c.translate(xm, y); c.rotate((kipp - .5) * .3); const g = c.createRadialGradient(-ww * .2, -th * .3, 2, 0, 0, ww); g.addColorStop(0, '#a7f3d0'); g.addColorStop(1, '#047857'); c.fillStyle = g; glatt(c, [[-th * .8, -ww * .55], [0, -ww * .65], [th * .8, -ww * .55], [th * .9, 0], [th * .8, ww * .55], [0, ww * .65], [-th * .8, ww * .55], [-th * .9, 0]]); c.fill(); c.strokeStyle = '#065f46'; c.lineWidth = 1.5; c.stroke(); c.restore();
        pumpe.ladung.forEach((p, i) => { const tx = xm + (p.typ === 'na' ? (kipp > .5 ? -1 : 1) : (kipp > .5 ? -1 : 1)) * th * .25, ty = y + (i - (pumpe.ladung.length - 1) / 2) * G.r * 2.1; malT(lerp(p.hx, tx, ease(p.hq)), lerp(p.hy, ty, ease(p.hq)), p.typ, G); });
        if (ph === 1 || ph === 2) { c.fillStyle = M.hd('#a16207', '#fef08a'); c.font = fnt(G.fs * .8, 800); c.textAlign = 'left'; c.fillText('ATP → ADP + P', xm + th * 1.05, y + ww * .5); }
        lab('Na⁺-K⁺-Pumpe' + (atp <= 0 ? ' (kein ATP!)' : ''), y + ww * .7, atp <= 0 ? M.farbe('warn') : M.hd('#047857', '#6ee7b7')); } };
    const malT = (x, y, typ, G, alpha = 1) => { const T = MT[typ], r = G.r * T.r; c.globalAlpha = alpha;
      if (typ === 'o2') { kugel(c, x - r * .45, y, r * .7, '#fecaca', '#dc2626'); kugel(c, x + r * .45, y, r * .7, '#fecaca', '#dc2626'); }
      else if (typ === 'co2') { kugel(c, x - r * .75, y, r * .55, '#fecaca', '#dc2626'); kugel(c, x + r * .75, y, r * .55, '#fecaca', '#dc2626'); kugel(c, x, y, r * .6, '#6b7280', '#111827'); }
      else if (typ === 'glc') { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, T.f[0]); g.addColorStop(1, T.f[1]); c.fillStyle = g; c.fill(); c.strokeStyle = '#854d0e'; c.lineWidth = 1.2; c.stroke(); }
      else if (typ === 'prot') { const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, T.f[0]); g.addColorStop(1, T.f[1]); c.fillStyle = g; glatt(c, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, rr = r * (.8 + .25 * Math.sin(i * 2.3)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; })); c.fill(); }
      else { kugel(c, x, y, r, T.f[0], T.f[1]); c.fillStyle = typ === 'na' ? '#451a03' : '#fff'; c.font = fntK(r * .85, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(T.name, x, y + 1); c.textBaseline = 'alphabetic'; }
      c.globalAlpha = 1; };
    // senkrechte Doppelschicht aus Phospholipiden (Köpfe außen, Fettsäureschwänze innen)
    const membranSenkrecht = (xm, y0, y1, th, luecken, kr) => { const ab = kr * 2.2;
      c.fillStyle = 'rgba(253,230,138,.22)'; c.fillRect(xm - th / 2 + kr, y0, th - 2 * kr, y1 - y0);
      for (let y = y0 + kr; y < y1; y += ab) { if (luecken.some(([a, b]) => y > a - kr && y < b + kr)) continue;
        [[-1, xm - th / 2 + kr], [1, xm + th / 2 - kr]].forEach(([sg, x]) => { c.strokeStyle = '#ca8a04'; c.lineWidth = 1.5; [-kr * .35, kr * .35].forEach((dy, i) => { c.beginPath(); c.moveTo(x, y + dy); for (let q = 1; q <= 6; q++) c.lineTo(x - sg * q * (th / 2 - kr * 1.2) / 6, y + dy + (q % 2 ? 1 : -1) * kr * .22 + (i && q > 3 ? kr * .28 : 0)); c.stroke(); });
          kugel(c, x, y, kr, '#fef3c7', '#d97706'); }); } };
    v.zeiger(C.cv, { down: p => {
      if (ansicht === 'zellen') { /* Antippen: Blutzelle in die Lupe holen bzw. Zwiebelzelle beschriften */
        let best = null, bd = 1e9; zellen.forEach((z, i) => { if (z.sx == null) return; const d = Math.hypot(p.x - z.sx, p.y - z.sy); if (d < bd) { bd = d; best = i; } });
        if (best == null) return; if (zTyp === 'blut') { if (bd < Math.min(C.w, C.h) * .06) wahlZ = zellen[best]; } else if (bd < Math.min(C.w, C.h) * .12) wahlZw = best; return; }
      if (ansicht !== 'teilchen') return; const G = geoT(); if (p.y < G.yT || p.y > G.yB) return;
      if (p.x < G.xm - G.th / 2) dazu(wahlTyp, 'L', 5, (p.x - G.L0) / (G.L1 - G.L0), (p.y - G.yT) / (G.yB - G.yT)); else if (p.x > G.xm + G.th / 2) dazu(wahlTyp, 'R', 5, (p.x - G.R0) / (G.R1 - G.R0), (p.y - G.yT) / (G.yB - G.yT)); v.aktualisiere(); } });
    // ---------- Schleife ----------
    v.loop(dt => { zeit += dt; const dts = laeuft ? dt * tempo : 0; simT += dts; const W = C.w, H = C.h, fs = L.clamp(Math.min(W, H) / 52, 11, 17);
      c.clearRect(0, 0, W, H);
      if (ansicht === 'teilchen') { const G = geoT(), { xm, th, yT, yB } = G; if (dts) teilchenSchritt(dts, G);
        vTakt += dts; if (vTakt > .5) { vTakt = 0; verlauf.push({ t: +simT.toFixed(1), z: zaehlen() }); if (verlauf.length > 400) verlauf.shift(); }
        M.schemaFlaeche(c, W, H, { ton: 'bio' }); const dkM = L.dunkel(); c.fillStyle = M.alpha('#0284c7', dkM ? .12 : .08); c.fillRect(0, 0, xm, H); // T3; außen/innen nur als leichte Tönung
        c.fillStyle = M.alpha('#7c3aed', dkM ? .12 : .08); c.fillRect(xm, 0, W - xm, H);
        c.fillStyle = TX(); c.font = fnt(fs, 800); c.textAlign = 'center'; c.fillText('außen (links)', (G.L0 + G.L1) / 2, yT - 6 + fs * .3); c.fillText('Zellinneres (rechts)', (G.R0 + G.R1) / 2, yT - 6 + fs * .3);
        const luecken = []; if (mitKanal) ['na', 'k'].forEach(k => luecken.push([yProt(k, G) - th * .62, yProt(k, G) + th * .62])); if (mitCarrier) luecken.push([yProt('glc', G) - th, yProt('glc', G) + th]); if (mitPumpe) luecken.push([yProt('pumpe', G) - th * 1.05, yProt('pumpe', G) + th * 1.05]);
        membranSenkrecht(xm, yT, yB, th, luecken, th * .13);
        zeichneProteine(G);
        teil.forEach(p => { if (p.geb) return; if (p.tr) { const t = p.tr, q = ease(t.q), x1 = t.nach === 'R' ? G.R0 : G.L1;
            let x, y; if (t.via != null) { if (t.q < .3) { x = lerp(t.x0, t.nach === 'R' ? xm - th * .7 : xm + th * .7, ease(t.q / .3)); y = lerp(t.y0, t.via, ease(t.q / .3)); } else { const e = ease((t.q - .3) / .7); x = lerp(t.nach === 'R' ? xm - th * .7 : xm + th * .7, x1, e); y = t.via; } } else { x = lerp(t.x0, x1, q); y = lerp(t.y0, t.yE, q); }
            malT(x, y, p.typ, G); return; }
          const [x, y] = tPos(p, G); malT(x, y, p.typ, G); });
        // Konzentrationsbalken
        const z = zaehlen(), typen = Object.keys(MT).filter(k => z[k][0] + z[k][1] > 0), by = yB + fs * .8, bh = H - by - 8; kasten(c, 8, by, W - 16, bh, 'Teilchen links | rechts', fs * .85);
        const sw = Math.min(170, (W * .55 - 20) / Math.max(1, typen.length)); typen.forEach((k, i) => { const x = 20 + i * sw, maxN = Math.max(10, ...typen.map(t => Math.max(...z[t]))), hh = bh - fs * 4;
          [0, 1].forEach(sd => { const hb = z[k][sd] / maxN * hh; c.fillStyle = sd ? M.hd('#7c3aed', '#a78bfa') : M.hd('#0284c7', '#38bdf8'); c.fillRect(x + sd * (sw * .38), by + fs * 2 + hh - hb, sw * .34, hb); c.fillStyle = TX(); c.font = fnt(fs * .75, 700); c.textAlign = 'center'; c.fillText(z[k][sd], x + sd * sw * .38 + sw * .17, by + fs * 1.9 + hh - hb); });
          c.fillStyle = L.dunkel() ? (MT[k].f[1] === '#4b5563' ? '#d1d5db' : aufhellen(MT[k].f[1], .3)) : MT[k].f[1]; c.font = fnt(fs * .8, 800); c.fillText(MT[k].name, x + sw * .36, by + bh - 6); });
        // kleines Zeitdiagramm für den gewählten Stoff
        const dw = Math.min(W * .4, 420), dx = W - dw - 16, vs = verlauf.slice(-120); if (vs.length > 2 && bh > 70) { const k = z[wahlTyp][0] + z[wahlTyp][1] ? wahlTyp : typen[0]; if (k) {
          c.fillStyle = TX(); c.font = fnt(fs * .78, 700); c.textAlign = 'left'; c.fillText(`${MT[k].name}: links (blau) und rechts (lila) über die Zeit`, dx, by + fs * 1.3);
          miniDiagramm(c, dx - 8, by + fs * 1.6, dw + 8, bh - fs * 1.7, [{ farbe: M.hd('#0284c7', '#38bdf8'), punkte: vs.map(e => [e.t, e.z[k][0]]) }, { farbe: M.hd('#7c3aed', '#a78bfa'), punkte: vs.map(e => [e.t, e.z[k][1]]) }], { fs: fs * .85, xmin: vs[0].t, ymin: 0, xLabel: 'Zeit in s', yFmt: q => zk(q, 0) }); } }
        if (mitPumpe) schild(c, W - 12, yT + fs * 1.6, `ATP in der Zelle: ${atp}`, atp > 5 ? '#4ade80' : '#ef4444', fs * .85, 'right');
        c.fillStyle = MU(); c.font = fnt(fs * .75, 600); c.textAlign = 'left'; c.fillText('Tippe links oder rechts ins Bild: 5 Teilchen dazugeben', 12, H - 10 - (H - by)); }
      else if (ansicht === 'osmose') { if (dts) osmSchritt(dts); zeichneOsmose(W, H, fs, dt, dts); vTakt += dts; if (vTakt > .5) { vTakt = 0; zVerlauf.push([+simT.toFixed(1), (osm.hR - osm.hL) * 100]); if (zVerlauf.length > 400) zVerlauf.shift(); } }
      else { if (dts) zellSchritt(dts); zeichneZellen(W, H, fs); vTakt += dts; if (vTakt > .5) { vTakt = 0; const m = zellen.filter(z => !z.kaputt); zVerlauf.push([+simT.toFixed(1), m.length ? m.reduce((s, z) => s + z.vr, 0) / m.length * 100 : 0]); if (zVerlauf.length > 400) zVerlauf.shift(); } }
    });
    // ---------- Zeichnen: Osmose ----------
    const zeichneOsmose = (W, H, fs, dt, dts) => { const x0 = W * .1, x1 = W * .9, xm = W * .5, yB = H * .86, yT = H * .1, hh = yB - yT, th = L.clamp(W * .03, 26, 44), yL = yB - osm.hL * hh, yR = yB - osm.hR * hh;
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); // T3 Schemafläche
      // Gefäß
      c.fillStyle = 'rgba(148,163,184,.12)'; c.fillRect(x0, yT, x1 - x0, hh);
      [[x0, yL, xm - th / 2], [xm + th / 2, yR, x1]].forEach(([a, y, b]) => { const g = c.createLinearGradient(0, y, 0, yB); g.addColorStop(0, 'rgba(56,189,248,.55)'); g.addColorStop(1, 'rgba(14,116,144,.75)'); c.fillStyle = g; c.fillRect(a, y, b - a, yB - y); c.strokeStyle = 'rgba(224,242,254,.9)'; c.lineWidth = 2; c.beginPath(); for (let x = a; x <= b; x += 6) c.lineTo(x, y + Math.sin(x * .05 + zeit * 2) * 1.5); c.stroke(); });
      c.strokeStyle = M.hd('#64748b', '#cbd5e1'); c.lineWidth = 5; c.beginPath(); c.moveTo(x0, yT); c.lineTo(x0, yB); c.lineTo(x1, yB); c.lineTo(x1, yT); c.stroke();
      // Membran mit Aquaporinen (nur unterhalb des niedrigeren Wasserstands sinnvoll)
      const aq = [.25, .5, .75].map(q => lerp(yB - hh * .05, yB - Math.min(osm.hL, osm.hR) * hh * .95, q));
      membranSenkrecht(xm, Math.min(yL, yR) - 10, yB, th, aq.map(y => [y - th * .5, y + th * .5]), th * .14);
      aq.forEach(y => { const g = c.createLinearGradient(xm - th, 0, xm + th, 0); g.addColorStop(0, '#1e3a8a'); g.addColorStop(.5, '#93c5fd'); g.addColorStop(1, '#1e3a8a'); c.fillStyle = g; c.strokeStyle = 'rgba(15,23,42,.6)'; c.lineWidth = 1.2;
        // Aquaporin: Eiweiß mit enger Pore (Sanduhrform), nur Wassermoleküle passen hindurch
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(xm - th * .7, y + s * th * .58); c.lineTo(xm + th * .7, y + s * th * .58); c.lineTo(xm + th * .7, y + s * th * .2); c.quadraticCurveTo(xm, y + s * th * .02, xm - th * .7, y + s * th * .2); c.closePath(); c.fill(); c.stroke(); }); });
      c.fillStyle = M.hd('#1d4ed8', '#bfdbfe'); c.font = fnt(fs * .7, 700); c.textAlign = 'center'; c.fillText('Aquaporine', xm, yB + fs * 1.2); c.fillText('Membran (nur für Wasser durchlässig)', xm, yB + fs * 2.3);
      // Wasserteilchen und Zuckerteilchen
      const rnd = L.zufall(5), J = osmFluss();
      for (let i = 0; i < 160; i++) { const links = i % 2 === 0, a = links ? x0 + 6 : xm + th / 2 + 4, b = links ? xm - th / 2 - 4 : x1 - 6, y0 = links ? yL : yR, x = a + ((rnd() + zeit * .02 * (rnd() - .5)) % 1 + 1) % 1 * (b - a), y = y0 + 6 + ((rnd() + zeit * .015 * (rnd() - .5)) % 1 + 1) % 1 * (yB - y0 - 12); c.fillStyle = 'rgba(224,242,254,.75)'; c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
      const zucker = (n, a, b, y0, s) => { const r2 = L.zufall(s); for (let i = 0; i < n; i++) { const x = a + 12 + ((r2() + Math.sin(zeit * .5 + i) * .01) % 1) * (b - a - 24), y = y0 + 14 + r2() * (yB - y0 - 28); malT(x, y, 'glc', { r: L.clamp(W * .007, 6, 10) }); } };
      zucker(osm.nL, x0, xm - th / 2, yL, 11); zucker(osm.nR, xm + th / 2, x1, yR, 23);
      // Wasser wandert durch die Aquaporine
      if (dts) { const r1 = .6 + Math.max(0, J) * 30, r2 = .6 + Math.max(0, -J) * 30; if (Math.random() < r1 * dts) osm.quer.push({ q: 0, nachR: true, y: aq[Math.floor(Math.random() * 3)] }); if (Math.random() < r2 * dts) osm.quer.push({ q: 0, nachR: false, y: aq[Math.floor(Math.random() * 3)] }); }
      osm.quer.forEach(w => { w.q += dt * 1.4; const x = lerp(w.nachR ? xm - th * 1.2 : xm + th * 1.2, w.nachR ? xm + th * 1.2 : xm - th * 1.2, w.q); kugel(c, x, w.y, 4, '#e0f2fe', '#0284c7'); }); osm.quer = osm.quer.filter(w => w.q < 1);
      // Beschriftungen
      const d = (osm.hR - osm.hL) * 100;
      if (Math.abs(J) > .004) { const nachR = J > 0; L.pfeil(c, nachR ? xm - th * 2.5 : xm + th * 2.5, yB - hh * .08, nachR ? xm + th * 2.5 : xm - th * 2.5, yB - hh * .08, M.hd('#ca8a04', '#fde047'), 4, 14); schild(c, xm, yB - hh * .08 - fs * 1.6, 'Wasser strömt ' + (nachR ? 'nach rechts' : 'nach links'), M.hd('#ca8a04', '#fde047'), fs * .8, 'center'); }
      [[x0, yL, osm.nL, osm.hL, 'links'], [xm + th / 2, yR, osm.nR, osm.hR, 'rechts']].forEach(([a, y, n, hh2, t], i) => { const b = i ? x1 : xm - th / 2; schild(c, (a + b) / 2, Math.max(yT + fs, y - fs * 1.4), `${t}: ${n ? n + ' Zuckerteilchen' : 'reines Wasser'}`, i ? '#a78bfa' : '#38bdf8', fs * .8, 'center'); });
      if (Math.abs(d) > 1) { const xs = x1 + 14; c.strokeStyle = M.hd('#ca8a04', '#fde047'); c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x0, yL); c.lineTo(xs + 6, yL); c.moveTo(xm, yR); c.lineTo(xs + 6, yR); c.stroke(); c.setLineDash([]); L.pfeil(c, xs, (yL + yR) / 2, xs, yR, M.hd('#ca8a04', '#fde047'), 2, 8); L.pfeil(c, xs, (yL + yR) / 2, xs, yL, M.hd('#ca8a04', '#fde047'), 2, 8);
        schild(c, xs - 10, (yL + yR) / 2, `Höhenunterschied ${zk(Math.abs(d) * .2, 1)} cm`, M.hd('#ca8a04', '#fde047'), fs * .8, 'right'); }
      schild(c, 12, fs * 1.4, Math.abs(J) > .004 ? 'Osmose: Wasser wandert durch die Membran zur Seite mit mehr gelösten Teilchen.' : osm.nL || osm.nR ? 'Gleichgewicht: Der Wasserdruck der höheren Säule gleicht den Sog der Teilchen aus.' : 'Gib Zucker auf eine Seite (Regler rechts).', '#38bdf8', fs * .9); };
    // ---------- Zeichnen: Zellen in Lösungen ----------
    const zeichneZellen = (W, H, fs) => { const blut = zTyp === 'blut', LO = MT_LOES[loes];
      // Mikroskop-Sehfeld
      const cx = W * .38, cy = H * .5, R = Math.min(W * .36, H * .46);
      M.schemaFlaeche(c, W, H, { ton: 'bio' }); // T3; das runde Mikroskop-Sehfeld bleibt
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
      const tint = blut ? hamolyse : 0, g = c.createRadialGradient(cx - R * .2, cy - R * .2, R * .1, cx, cy, R); g.addColorStop(0, blut ? `rgb(${255},${Math.round(250 - tint * 90)},${Math.round(240 - tint * 110)})` : '#fdfcf5'); g.addColorStop(1, blut ? `rgb(${Math.round(235 - tint * 20)},${Math.round(225 - tint * 100)},${Math.round(210 - tint * 110)})` : '#ece9da'); c.fillStyle = g; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      if (blut) { zellen.forEach(z => { z.sx = cx - R + z.x * 2 * R; z.sy = cy - R + z.y * 2 * R; malBlutzelle(z.sx, z.sy, R * .056, z, fs); });
        const wz = wahlZ && zellen.includes(wahlZ) ? wahlZ : null; if (wz) { c.strokeStyle = '#facc15'; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.arc(wz.sx, wz.sy, R * .095, 0, TAU); c.stroke(); c.setLineDash([]); } }
      else malZwiebel(cx, cy, R, fs);
      c.restore(); c.strokeStyle = '#334155'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R + 5, 0, TAU); c.stroke();
      if (!blut && zwLab) zwLab();
      // Infotafel rechts
      const ix = cx + R + 24, iw = W - ix - 12; if (iw > 160) { let y = 14; const m = zellen.filter(z => !z.kaputt), vr = m.length ? m.reduce((s, z) => s + z.vr, 0) / m.length : 0;
        const titel = blut ? 'Rote Blutzellen' : 'Zellen der roten Zwiebel', zust = blut ? (geplatzt >= zellen.length * .5 ? 'Hämolyse: Die Zellen sind geplatzt. Der rote Blutfarbstoff ist im Wasser verteilt. Übrig bleiben blasse, leere Zellhüllen.' : vr > 1.15 ? 'Die Zellen nehmen Wasser auf, schwellen an und werden kugelig.' : vr < .85 ? 'Die Zellen verlieren Wasser und schrumpfen – sie bekommen eine stachelige Form (Stechapfelform).' : 'Gleich viel Wasser strömt hinein wie hinaus – die Zellen behalten ihre Form.')
          : (vr < .7 ? 'Plasmolyse: Die Vakuole verliert Wasser, der Zellinhalt löst sich von der Zellwand. Zwischen Wand und Membran ist Außenlösung.' : vr < .97 ? 'Grenzplasmolyse: Der Zellinhalt beginnt sich an den Ecken von der Zellwand zu lösen.' : loes === 'hypo' ? 'Turgor: Die Vakuole ist prall gefüllt und drückt den Zellinhalt gegen die feste Zellwand. Die Wand verhindert das Platzen.' : 'Die Zellen sind prall.');
        y += tafel(c, ix, y, iw, `${titel} in ${LO[2]}`, `Die Außenlösung ist ${LO[0]} – ${loes === 'hypo' ? 'außen sind weniger gelöste Teilchen als in der Zelle. Wasser strömt hinein.' : loes === 'iso' ? 'außen und innen sind gleich viele gelöste Teilchen.' : 'außen sind mehr gelöste Teilchen als in der Zelle. Wasser strömt hinaus.'}`, '#38bdf8', fs * .8) + 8;
        y += tafel(c, ix, y, iw, 'Beobachtung', zust, blut ? '#ef4444' : '#a855f7', fs * .8) + 8;
        const dh = Math.min(H - y - 12, 190); if (dh > 80 && zVerlauf.length > 1) { kasten(c, ix, y, iw, dh, (blut ? 'Volumen der Blutzellen' : 'Volumen des Zellinhalts') + ' in %', fs * .8); const vs = zVerlauf.slice(-160);
          miniDiagramm(c, ix, y + fs * 1.6, iw, dh - fs * 1.7, [{ farbe: blut ? '#f87171' : '#c084fc', punkte: vs }], { fs: fs * .8, xmin: vs[0][0], ymin: 0, ymax: blut ? 200 : 120, xLabel: 'Zeit in s', linien: [{ y: 100, farbe: M.alpha(M.farbe('muted'), .6) }], yTicks: blut ? [0, 100, 200] : [0, 50, 100] }); y += dh + 8; }
        // Lupe: eine Blutzelle groß – Aufsicht und Seitenansicht (Schnitt)
        const lh = Math.min(H - y - 12, 240); if (blut && lh > 150) { const wz = wahlZ && zellen.includes(wahlZ) ? wahlZ : zellen.find(q => q.tilt > .85) || zellen[0];
          kasten(c, ix, y, iw, lh, wahlZ ? 'Lupe: die angetippte Blutzelle' : 'Lupe: eine Blutzelle (tippe eine an)', fs * .8);
          const rl = Math.min(iw * .17, (lh - fs * 4.6) * .42), ay = y + fs * 2.2 + rl + 4, ax = ix + iw * .27, sx2 = ix + iw * .7, kopie = Object.assign({}, wz, { kaputt: wz.kaputt, rot: 0 });
          const gh = c.createRadialGradient(ix + iw / 2, ay, 4, ix + iw / 2, ay, iw * .6); gh.addColorStop(0, blut && hamolyse > .3 ? '#f3b29c' : '#fdf8ee'); gh.addColorStop(1, blut && hamolyse > .3 ? '#d98a74' : '#e8dfcc'); c.fillStyle = gh; L.rr(c, ix + 8, ay - rl - 8, iw - 16, rl * 2 + 16, 10); c.fill();
          malBlutzelle(ax, ay, rl, Object.assign({}, kopie, { tilt: 1 }), fs); malBlutzelle(sx2, ay, rl, Object.assign({}, kopie, { tilt: 0 }), fs);
          c.fillStyle = MU(); c.font = fnt(fs * .72, 700); c.textAlign = 'center'; c.fillText('von oben', ax, ay + rl + fs * 1.1); c.fillText('von der Seite', sx2, ay + rl + fs * 1.1);
          const vz = wz.vr, txt = wz.kaputt ? 'Geplatzt: nur die leere Hülle (Membran) ist übrig.' : vz > 1.12 ? 'Angeschwollen: fast eine Kugel – die Delle in der Mitte ist verschwunden.' : vz < .9 ? 'Geschrumpft: Die Membran wirft kleine Höcker auf.' : 'Normal: eine runde Scheibe, in der Mitte eingedellt (bikonkav). Durchmesser etwa 7,5 µm.';
          c.font = fnt(fs * .74); c.fillStyle = TX(); c.textAlign = 'left'; umbrechen(c, txt, iw - 20).slice(0, 3).forEach((s, i) => c.fillText(s, ix + 10, ay + rl + fs * 2.4 + i * fs * .98)); } }
      // Wasserpfeile
      const pf = loes === 'iso' ? 0 : loes === 'hypo' ? 1 : -1; if (!(blut && geplatzt === zellen.length)) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + zeit * .2, r1 = R * 1.08, r2 = R * .9, x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1, x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2;
        if (pf > 0) L.pfeil(c, x1, y1, x2, y2, M.hd('#0284c7', '#38bdf8'), 3, 10); else if (pf < 0) L.pfeil(c, x2, y2, x1, y1, M.hd('#0284c7', '#38bdf8'), 3, 10); else { L.pfeil(c, x1, y1, lerp(x1, x2, .55), lerp(y1, y2, .55), M.hd('#0284c7', '#38bdf8'), 2, 7); L.pfeil(c, x2, y2, lerp(x2, x1, .55), lerp(y2, y1, .55), M.hd('#0284c7', '#38bdf8'), 2, 7); } }
      schild(c, 12, fs * 1.4, `💧 Wasser: ${pf > 0 ? 'strömt in die Zellen' : pf < 0 ? 'strömt aus den Zellen' : 'gleich viel hinein wie hinaus'}`, '#38bdf8', fs * .9); };
    const malBlutzelle = (x, y, r, z, fs) => { const vr = z.vr;
      if (z.kaputt) { /* geplatzt: der rote Farbstoff verteilt sich, übrig bleibt eine blasse, leere Zellhülle */
        if (z.kaputt < 1) { const rw = r * (1 + z.kaputt * 4.5), g = c.createRadialGradient(x, y, r * .3, x, y, rw); g.addColorStop(0, `rgba(210,40,40,${.55 * (1 - z.kaputt)})`); g.addColorStop(1, 'rgba(210,40,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rw, 0, TAU); c.fill(); }
        const rg = r * .92; c.fillStyle = `rgba(255,226,220,${.15 + .2 * z.kaputt})`; c.strokeStyle = `rgba(170,70,70,${.3 + .25 * z.kaputt})`; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = rg * (1 + .025 * Math.sin(a * 3 + z.seed)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); return; }
      // bik = 1: bikonkave Scheibe (Mitte dünner, darum heller) · bik = 0: aufgequollene Kugel (gleichmäßig rot, glänzend)
      // sp > 0: Wasserverlust → geschrumpft, Rand mit vielen kleinen, abgerundeten Ausstülpungen (Stechapfelform)
      const bik = vr <= 1 ? 1 : L.clamp(1 - (vr - 1) / .42, 0, 1), sp = vr < .93 ? L.clamp((.93 - vr) / .24, 0, 1) : 0;
      const rr = r * (vr > 1 ? 1 - (1 - bik) * .14 : 1 - sp * .2), mix = (a, b, q) => `rgb(${a.map((k, i) => Math.round(lerp(k, b[i], q))).join(',')})`;
      const ROT = [214, 40, 40], BLASS = [246, 176, 168], RAND = [176, 26, 26], DUNKEL = [122, 22, 22];
      c.save(); c.translate(x, y); c.rotate(z.rot);
      if (z.tilt === 0 && sp === 0) { /* hochkant: Seitenansicht wie eine Hantel – am Rand dick, in der Mitte dünn */
        const hf = u => lerp(rr * (.13 + .24 * u * u) * Math.sqrt(Math.max(0, 1 - u ** 6)), rr * Math.sqrt(Math.max(0, 1 - u * u)), 1 - bik);
        c.beginPath(); for (let i = 0; i <= 40; i++) { const u = -1 + i / 20; c.lineTo(u * rr, -hf(u)); } for (let i = 40; i >= 0; i--) { const u = -1 + i / 20; c.lineTo(u * rr, hf(u)); } c.closePath();
        const g = c.createLinearGradient(0, -rr * .4, 0, rr * .4); g.addColorStop(0, mix([232, 92, 88], ROT, 1 - bik)); g.addColorStop(.5, mix(RAND, ROT, 1 - bik)); g.addColorStop(1, mix(DUNKEL, [150, 28, 28], 1 - bik)); c.fillStyle = g; c.fill();
        c.strokeStyle = 'rgba(110,18,18,.75)'; c.lineWidth = 1; c.stroke();
        const gs = c.createRadialGradient(-rr * .3, -rr * .35, 1, -rr * .2, -rr * .2, rr * .8); gs.addColorStop(0, `rgba(255,255,255,${.1 + .3 * (1 - bik)})`); gs.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gs; c.fill(); c.restore(); return; }
      const te = lerp(z.tilt === 0 ? .32 : z.tilt, 1, 1 - bik), n = 13 + z.seed % 4; c.scale(1, te);
      c.beginPath(); for (let i = 0; i <= 216; i++) { const a = i / 216 * TAU, rad = rr * (1 - .06 * sp + .16 * sp * Math.pow(Math.max(0, Math.cos(n * a + z.seed)), 4)); c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath();
      const pal = bik * (1 - sp * .75), g = c.createRadialGradient(0, 0, 0, 0, 0, rr);
      g.addColorStop(0, mix(ROT, BLASS, pal)); g.addColorStop(.32, mix(ROT, BLASS, pal * .9)); g.addColorStop(.62, mix(ROT, [200, 34, 34], bik)); g.addColorStop(.86, mix([190, 30, 30], RAND, bik)); g.addColorStop(1, mix([140, 22, 22], DUNKEL, bik));
      c.fillStyle = sp > 0 ? (() => { const g3 = c.createRadialGradient(0, 0, 0, 0, 0, rr); g3.addColorStop(0, mix([196, 46, 46], BLASS, pal)); g3.addColorStop(.6, '#a61b1b'); g3.addColorStop(1, '#6f1414'); return g3; })() : g; c.fill();
      c.strokeStyle = 'rgba(105,18,18,.7)'; c.lineWidth = 1.1; c.stroke();
      const gl = c.createRadialGradient(-rr * .38, -rr * .4, 1, -rr * .3, -rr * .3, rr * .75); gl.addColorStop(0, `rgba(255,255,255,${.12 + .4 * (1 - bik)})`); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fill();
      c.restore(); };
    const malZwiebel = (cx, cy, R, fs) => { const sp = 4, zl = 5, cw = R * 2 / 3.1, ch = R * 2 / zl * .9, x0 = cx - sp * cw / 2, y0 = cy - zl * (ch + 4) / 2;
      const zPos = z => { const i = z.i % sp, j = Math.floor(z.i / sp); return [x0 + i * cw + (j % 2 ? cw * .25 : -cw * .25) + cw * .25, y0 + j * (ch + 4)]; };
      // Geometrie einer Zelle: Protoplast (Zellplasma + Vakuole), Lage des Zellkerns; Fläche des Protoplasten ≈ vr
      const form = z => { const [x, y] = zPos(z), vr = L.clamp(z.vr, .3, 1), hw = (cw - 4) / 2 - 3.5, hh = ch / 2 - 3.5, mx = x + (cw - 4) / 2, my = y + ch / 2;
        const ex = vr >= .985 ? 14 : 2.2 + 11 * Math.pow(L.clamp((vr - .55) / .43, 0, 1), 2), kx = Math.min(1, Math.pow(vr, .68)), ky = Math.min(1, Math.pow(vr, .32)), rx = hw * kx, ry = hh * ky;
        const P = []; for (let q = 0; q < 48; q++) { const a = q / 48 * TAU, ca = Math.cos(a), sa = Math.sin(a); P.push([mx + Math.sign(ca) * Math.abs(ca) ** (2 / ex) * rx, my + Math.sign(sa) * Math.abs(sa) ** (2 / ex) * ry]); }
        const nr = Math.min(hw, hh) * .2, kz = [mx - rx * .5, my + ry - nr * 1.05 - Math.max(2.5, ch * .035)];
        return { x, y, vr, hw, hh, mx, my, rx, ry, P, nr, kz }; };
      zellen.forEach(z => { const F = form(z), { x, y, vr, hw, hh, mx, my, rx, ry, P, nr, kz } = F, t = Math.max(2.5, ch * .035);
        /* antippbar nur Zellen nahe der Mitte, damit die Beschriftung ins Sehfeld passt */ z.sx = Math.hypot(mx - cx, my - cy) < R * .5 ? mx : null; z.sy = my;
        // Zellwand (fest, aus Cellulose); innen: Außenlösung, sobald sich der Protoplast ablöst
        c.fillStyle = 'rgba(232,242,248,.95)'; L.rr(c, x, y, cw - 4, ch, 5); c.fill(); c.strokeStyle = '#b8ad86'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.stroke();
        // Plasmafäden (Hecht-Fäden): Die Membran haftet an einigen Stellen noch an der Wand
        if (vr < .93) { c.strokeStyle = 'rgba(120,118,98,.5)'; c.lineWidth = .8; const rs = L.zufall(z.seed + 7);
          [0, 9, 15, 24, 33, 40].forEach(q0 => { if (rs() < .4) return; const q = (q0 + (rs() * 4 | 0)) % 48, [px, py] = P[q], dx = px - mx, dy = py - my, waag = Math.abs(dx) / hw > Math.abs(dy) / hh, ex = waag ? mx + Math.sign(dx) * hw : px + dx * .05, ey = waag ? py + dy * .05 : my + Math.sign(dy) * hh;
            c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + ex) / 2 + (waag ? 0 : 2), (py + ey) / 2 + (waag ? 2 : 0), ex, ey); c.stroke(); }); }
        // Zellplasma: dünne, farblose Schicht mit feinen Körnchen
        c.fillStyle = 'rgba(214,214,198,.95)'; glatt(c, P); c.fill();
        // Vakuole (Zellsaft mit rotem Farbstoff, wird bei Wasserverlust kleiner und dunkler)
        const Q = P.map(([px, py]) => [mx + (px - mx) * (1 - t / rx), my + (py - my) * (1 - t / ry)]), dk = L.clamp((1 - vr) * 1.5, 0, 1), gv = c.createRadialGradient(mx - rx * .3, my - ry * .3, 2, mx, my, Math.max(rx, ry));
        gv.addColorStop(0, `rgb(${Math.round(lerp(206, 140, dk))},${Math.round(lerp(98, 34, dk))},${Math.round(lerp(176, 128, dk))})`); gv.addColorStop(1, `rgb(${Math.round(lerp(168, 98, dk))},${Math.round(lerp(62, 18, dk))},${Math.round(lerp(146, 98, dk))})`); c.fillStyle = gv; glatt(c, Q); c.fill();
        // Zellkern liegt im Zellplasma am Rand (nicht in der Vakuole)
        c.fillStyle = 'rgba(214,214,198,1)'; c.beginPath(); c.ellipse(kz[0], kz[1], nr * 1.45, nr * 1.25, 0, 0, TAU); c.fill();
        const gk = c.createRadialGradient(kz[0] - nr * .3, kz[1] - nr * .3, 1, kz[0], kz[1], nr); gk.addColorStop(0, '#eeece6'); gk.addColorStop(1, '#8f8a7e'); c.fillStyle = gk; c.beginPath(); c.ellipse(kz[0], kz[1], nr * 1.1, nr * .9, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(80,76,66,.7)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = '#57534e'; c.beginPath(); c.arc(kz[0] + nr * .2, kz[1] - nr * .1, nr * .28, 0, TAU); c.fill();
        const rk = L.zufall(z.seed + 40); c.fillStyle = 'rgba(120,116,100,.55)'; for (let i = 0; i < 10; i++) { const [px, py] = P[(rk() * 48) | 0]; c.beginPath(); c.arc(lerp(px, mx, .02 + rk() * .02), lerp(py, my, .02 + rk() * .03), .9, 0, TAU); c.fill(); }
        // Zellmembran
        glatt(c, P); c.strokeStyle = '#5f6150'; c.lineWidth = 1.3; c.stroke(); });
      // Beschriftung der mittleren Zelle (kurze Linien, Schilder in der Nähe)
      zwLab = () => { const z = zellen[wahlZw] || zellen[9]; if (z) { const { x, y, vr, mx, my, rx, ry, nr, kz, P } = form(z);
        c.strokeStyle = 'rgba(250,204,21,.9)'; c.lineWidth = 3; c.setLineDash([7, 5]); L.rr(c, x - 4, y - 4, cw + 4, ch + 8, 8); c.stroke(); c.setLineDash([]);
        const lab = (ax, ay, lx, ly, t, f) => { c.strokeStyle = '#0f172a'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lx, ly); c.stroke(); c.strokeStyle = f; c.lineWidth = 1.6; c.stroke(); c.fillStyle = f; c.beginPath(); c.arc(ax, ay, 3, 0, TAU); c.fill(); schild(c, lx, ly, t, f, fs * .72, lx < ax ? 'right' : 'left'); };
        /* liegt die Zelle rechts im Sehfeld, werden die Schilder gespiegelt (zur Mitte hin) */ const M = mx > cx + R * .08, fx = v => M ? 2 * mx - v : v;
        lab(fx(x + 1), my - ch * .1, fx(x - cw * .12), y - ch * .45, 'Zellwand', '#78716c'); lab(mx + rx * .2, my - ry * .1, fx(mx + cw * .62), my + ch * .45, 'Vakuole', '#a855f7'); lab(kz[0], kz[1], fx(mx - cw * .05), y + ch * 1.1, 'Zellkern', '#64748b');
        const pm = M ? P[30] : P[42]; lab(pm[0], pm[1], fx(mx + cw * .45), y - ch * .2, vr < .9 ? 'Zellmembran' : 'Zellmembran (liegt an der Wand)', '#65a30d');
        if (vr < .8) lab(fx(x + (mx - rx - x) * .5 + 1), my + ch * .08, fx(x - cw * .12), y + ch * 1.2, 'Außenlösung', '#38bdf8'); } }; };
    let zwLab = null; /* Beschriftung der gewählten Zwiebelzelle – wird nach dem Sehfeld gezeichnet, damit nichts abgeschnitten wird */
    // ---------- Regler ----------
    const bT = h('div', {}), bO = h('div', {}), bZ = h('div', {});
    const wTyp = v.wahl(Object.entries(MT).map(([k, T]) => [k, T.name]), wahlTyp, w => { wahlTyp = w; });
    bT.append(v.titel('Teilchen dazugeben'), wTyp, h('div', { class: 'reihe' }, v.knopf('＋10 links (außen)', () => dazu(wahlTyp, 'L', 10)), v.knopf('＋10 rechts (innen)', () => dazu(wahlTyp, 'R', 10))), v.knopf('🗑 Alle Teilchen entfernen', () => { teil = []; carrier.geb = null; pumpe.ladung = []; pumpe.ph = 0; }),
      v.titel('Eiweiße in der Membran'), kaestchen('Ionenkanäle (Na⁺ und K⁺)', mitKanal, a => { mitKanal = a; }), kaestchen('Carrier für Glucose', mitCarrier, a => { mitCarrier = a; carrier.geb = null; teil.forEach(p => { if (p.geb === 'carrier') p.geb = null; }); }),
      kaestchen('Na⁺-K⁺-Pumpe (braucht ATP)', mitPumpe, a => { mitPumpe = a; if (!a) { pumpe.ladung.forEach(p => { p.geb = null; }); pumpe.ladung = []; pumpe.ph = 0; } }), v.knopf('🔋 ATP nachfüllen (+20)', () => { atp += 20; }),
      v.text('O₂ und CO₂ sind klein und fettlöslich: Sie gehen direkt durch die Lipid-Doppelschicht. Ionen brauchen Kanäle, Glucose einen Carrier. Eiweiße sind zu groß.'));
    bO.append(v.titel('Zucker zugeben'), h('div', { class: 'reihe' }, v.knopf('＋10 links', () => { osm.nL += 10; }), v.knopf('＋10 rechts', () => { osm.nR += 10; })), v.knopf('↺ Nur Wasser (neu)', () => { osm = { hL: .5, hR: .5, nL: 0, nR: 0, wasser: [], quer: [] }; zVerlauf = []; }),
      v.text('Die Membran lässt Wasser durch (Aquaporine), aber keine Zuckerteilchen. Wasser wandert zur Seite mit der höheren Konzentration, bis der Druck der höheren Wassersäule dagegenhält.'));
    const wZT = v.wahl([['blut', '🩸 Rote Blutzellen'], ['pflanze', '🧅 Zwiebelzellen']], zTyp, w => { zTyp = w; zellenNeu(); });
    const wL = v.wahl(Object.entries(MT_LOES).map(([k, l]) => [k, `${l[0]} (${l[1]})`]), loes, w => { loes = w; if (zTyp === 'blut') geplatzt = zellen.filter(z => z.kaputt).length; });
    bZ.append(v.titel('Zellen'), wZT, v.titel('Außenlösung'), wL, v.knopf('↺ Frische Zellen', () => { zellenNeu(); }), v.text('Rote Blutzellen haben keine Zellwand – im Wasser platzen sie. Pflanzenzellen schützt die feste Zellwand. Die Zwiebelzellen sind rot, weil ihre Vakuole einen Farbstoff enthält.'), v.text('Tippe eine Zelle an: Eine Blutzelle kommt in die Lupe, eine Zwiebelzelle wird beschriftet.'));
    const zeigeB = () => { bT.style.display = ansicht === 'teilchen' ? '' : 'none'; bO.style.display = ansicht === 'osmose' ? '' : 'none'; bZ.style.display = ansicht === 'zellen' ? '' : 'none'; };
    const wAns = v.wahl([['teilchen', '⚪ Teilchen und Membran'], ['osmose', '💧 Osmose'], ['zellen', '🔬 Zellen in Lösungen']], ansicht, w => { ansicht = w; zVerlauf = []; zeigeB(); });
    v.regler.append(v.titel('Ansicht'), wAns, bT, bO, bZ, v.titel('Ablauf'), v.slider({ label: 'Tempo', min: .25, max: 4, step: .25, wert: tempo, format: x => zk(x, 2) + '×', onInput: x => { tempo = x; } }), (() => { const k = v.knopf('⏸ Anhalten', () => { laeuft = !laeuft; k.textContent = laeuft ? '⏸ Anhalten' : '▶ Weiter'; }); return k; })());
    zeigeB();
    v.schritte([
      { text: 'Links sind O₂-Teilchen. Beobachte: Wohin wandern sie? Wann hört die Wanderung „scheinbar“ auf?', ziel: 'Auf beiden Seiten O₂.', pruef: () => { const z = zaehlen().o2; return z[1] >= 6 && simT > 6; } },
      { text: 'Gib <b>Na⁺-Ionen</b> nach links. Kommen sie durch die Membran? Baue dann <b>Ionenkanäle</b> ein.', ziel: 'Na⁺ durch einen Kanal.', pruef: () => durchZ.na >= 3, tipp: 'Ionen sind geladen und von einer Wasserhülle umgeben – die fettige Innenschicht der Membran lässt sie nicht durch.' },
      { text: 'Gib <b>Glucose</b> nach links und baue den <b>Carrier</b> ein. Wie gelangt die Glucose hinüber? Warum ist das langsamer als bei O₂?', ziel: 'Glucose über den Carrier.', pruef: () => durchZ.glc >= 3 },
      { text: 'Gib rechts (innen) <b>Na⁺</b> und links <b>K⁺</b> dazu und schalte die <b>Pumpe</b> ein. Was transportiert sie – auch gegen das Konzentrationsgefälle? Was passiert, wenn das ATP verbraucht ist?', ziel: 'Zwei Pumpzyklen.', pruef: () => pumpZyklen >= 2 },
      { text: 'Wechsle zu <b>Osmose</b>. Gib rechts Zucker dazu. Was passiert mit dem Wasserstand?', ziel: 'Deutlicher Höhenunterschied.', pruef: () => ansicht === 'osmose' && Math.abs(osm.hR - osm.hL) > .1 },
      { text: 'Wechsle zu <b>Zellen in Lösungen</b>: Lege rote Blutzellen in destilliertes Wasser und Zwiebelzellen in Salzlösung. Erkläre Hämolyse und Plasmolyse.', ziel: 'Hämolyse und Plasmolyse beobachtet.', pruef: () => geplatztJemals && plasmo },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    let geplatztJemals = false; /* Merker: einmal Hämolyse gesehen */
    v.live = true;
    v.auswertung(() => { const out = [];
      if (ansicht === 'teilchen' && verlauf.length > 2) { const typen = Object.keys(MT).filter(k => verlauf.some(e => e.z[k][0] + e.z[k][1] > 0)).slice(0, 3), F = ['#0284c7', '#d97706', '#7c3aed'];
        out.push(v.diagramm({ xLabel: 'Zeit in s', yLabel: 'Teilchen', ymin: 0, reihen: typen.flatMap((k, i) => [{ name: MT[k].name + ' links', farbe: F[i], punkte: verlauf.map(e => [e.t, e.z[k][0]]) }, { name: MT[k].name + ' rechts', farbe: aufhellen(F[i], .45), punkte: verlauf.map(e => [e.t, e.z[k][1]]) }]) }));
        out.push(v.tabelle(['Stoff', 'links', 'rechts', 'schon durch die Membran'], Object.keys(MT).filter(k => teil.some(p => p.typ === k)).map(k => { const z = zaehlen()[k]; return [MT[k].lang, z[0], z[1], durchZ[k] || 0]; }))); }
      if (ansicht !== 'teilchen' && zVerlauf.length > 2) out.push(v.diagramm({ xLabel: 'Zeit in s', yLabel: ansicht === 'osmose' ? 'Höhenunterschied (rechts − links)' : 'Zellvolumen in %', ymin: ansicht === 'osmose' ? undefined : 0, reihen: [{ name: ansicht === 'osmose' ? 'Wasserstand' : 'Volumen', farbe: '#0284c7', punkte: zVerlauf }] }));
      out.push(v.tabelle(['Transportweg', 'Beispiele', 'Energie?', 'Richtung'], [['einfache Diffusion durch die Lipidschicht', 'O₂, CO₂, (Wasser)', 'nein (passiv)', 'mit dem Konzentrationsgefälle'], ['Kanalprotein', 'Na⁺, K⁺, Cl⁻; Wasser durch Aquaporine', 'nein (passiv)', 'mit dem Gefälle'], ['Carrier (erleichterte Diffusion)', 'Glucose, Aminosäuren', 'nein (passiv)', 'mit dem Gefälle, begrenzte Geschwindigkeit'], ['Pumpe (aktiver Transport)', 'Na⁺-K⁺-Pumpe', 'ja: ATP', 'auch gegen das Gefälle']]),
        v.merke('Diffusion:', 'Teilchen bewegen sich ständig zufällig. Dadurch verteilen sie sich von selbst vom Ort hoher zum Ort niedriger Konzentration, bis die Konzentration überall gleich ist. Die Teilchen bewegen sich danach weiter – im Mittel wandern aber gleich viele hin und her.'),
        v.merke('Osmose:', 'Diffusion von Wasser durch eine halbdurchlässige (selektiv permeable) Membran: Wasser strömt zur Seite mit der höheren Konzentration gelöster Teilchen.'),
        v.merke('Zellen in Lösungen:', 'Hypotonisch (z. B. Wasser): Wasser strömt in die Zelle – rote Blutzellen platzen (Hämolyse), Pflanzenzellen werden prall (Turgor). Isotonisch (z. B. 0,9 % Kochsalzlösung für Blutzellen): kein Netto-Wasserstrom. Hypertonisch: Wasser strömt hinaus – Blutzellen schrumpfen, bei Pflanzenzellen löst sich der Zellinhalt von der Wand (Plasmolyse).'),
        v.merke('Darum:', 'Infusionen sind isotonisch (physiologische Kochsalzlösung). Salz auf Unkraut oder zu viel Dünger lässt Pflanzen welken.'));
      return out; });
    v.intern = { dazu, zaehlen, setze: o => { if (o.ansicht) { ansicht = o.ansicht; wAns.setze(o.ansicht); zeigeB(); zVerlauf = []; } if (o.kanal != null) mitKanal = o.kanal; if (o.carrier != null) mitCarrier = o.carrier; if (o.pumpe != null) mitPumpe = o.pumpe; if (o.atp != null) atp = o.atp; if (o.tempo) tempo = o.tempo;
        if (o.zTyp) { zTyp = o.zTyp; wZT.setze(o.zTyp); zellenNeu(); } if (o.loes) { loes = o.loes; wL.setze(o.loes); } if (o.wahlZelle != null) { if (zTyp === 'blut') wahlZ = zellen[o.wahlZelle] || null; else wahlZw = o.wahlZelle; } if (o.nL != null) osm.nL = o.nL; if (o.nR != null) osm.nR = o.nR; if (o.typ) wahlTyp = o.typ; },
      osmose: n => { for (let i = 0; i < n; i++) osmSchritt(.05); return { hL: osm.hL, hR: osm.hR, J: osmFluss() }; },
      zellen: n => { for (let i = 0; i < n; i++) { zellSchritt(.05); if (geplatzt) geplatztJemals = true; } return { vr: zellen.map(z => +z.vr.toFixed(2)), geplatzt, plasmo }; },
      zustand: () => ({ simT, durchZ, pumpZyklen, atp, z: zaehlen(), osm: { hL: osm.hL, hR: osm.hR, nL: osm.nL, nR: osm.nR }, geplatzt, plasmo }) };
    // Merker „Hämolyse gesehen“ auch im normalen Ablauf setzen
    const iv = setInterval(() => { if (geplatzt) geplatztJemals = true; }, 300); v.ende.push(() => clearInterval(iv));
  }
});
})();
