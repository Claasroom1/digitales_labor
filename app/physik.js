// Digitales Labor – Physik: Stromkreise bauen und messen, Freier Fall, Brechung & Reflexion
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;

// =====================================================================
// Gerätebaukasten Physik (L.pg): eigene, realistisch gezeichnete Schulgeräte für alle Physik-Dateien.
// Alles in Pixeln, s = Maßstab. Kein shadowBlur, keine Filter – nur Verläufe, damit jedes Bild schnell bleibt.
// =====================================================================
const PG = L.pg = {};
PG.STAHL = ['#59636f', '#a7b1bc', '#f3f6f8', '#b3bcc6', '#646e7a'];
PG.EISEN = ['#2e3238', '#636a75', '#a2a9b3', '#5f6670', '#2b2f35'];
PG.MESSING = ['#73520f', '#c39a33', '#f7e6a6', '#c9a03a', '#6f4f0e'];
PG.KUPFER = ['#6f3516', '#bf6b33', '#f4bd90', '#b9622c', '#693113'];
PG.ALU = ['#8b949e', '#cfd6dd', '#fbfcfd', '#d5dbe1', '#929ba5'];
PG.verlauf = (c, x0, y0, x1, y1, stufen) => { const g = c.createLinearGradient(x0, y0, x1, y1); stufen.forEach((f, i) => g.addColorStop(i / (stufen.length - 1), f)); return g; };
PG.ton = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = w => Math.round(t > 0 ? w + (255 - w) * t : w * (1 + t)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }; /* #rrggbb heller (t > 0) oder dunkler (t < 0) */
// runder Stab/Zylinder als Rechteck mit Glanzverlauf; quer = true: waagerecht liegender Stab
PG.stab = (c, x, y, w, hh, stufen, quer) => { c.fillStyle = quer ? PG.verlauf(c, 0, y, 0, y + hh, stufen) : PG.verlauf(c, x, 0, x + w, 0, stufen); c.fillRect(x, y, w, hh); };
PG.kugel = (c, x, y, r, hell, dunkel) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); g.addColorStop(0, hell); g.addColorStop(1, dunkel); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// 4-mm-Sicherheitsbuchse (von vorn)
PG.buchse = (c, x, y, r, farbe) => { c.fillStyle = PG.ton(farbe, -.45); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = farbe; c.beginPath(); c.arc(x, y - r * .06, r * .86, 0, 7); c.fill();
  c.fillStyle = PG.ton(farbe, .35); c.beginPath(); c.arc(x, y - r * .1, r * .86, Math.PI * 1.1, Math.PI * 1.9); c.arc(x, y + r * .12, r * .8, Math.PI * 1.9, Math.PI * 1.1, true); c.fill();
  c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(x, y, r * .46, 0, 7); c.fill(); c.fillStyle = 'rgba(214,180,90,.55)'; c.beginPath(); c.arc(x, y + r * .1, r * .2, 0, 7); c.fill(); };
// 4-mm-Laborstecker: steckt bei (x, y), das Kabel verlässt ihn in Richtung w (Bogenmaß). steckerEnde liefert den Kabelaustritt.
PG.steckerEnde = (x, y, w, s = 1) => [x + Math.cos(w) * 30 * s, y + Math.sin(w) * 30 * s];
PG.stecker = (c, x, y, w, farbe, s = 1) => { c.save(); c.translate(x, y); c.rotate(w);
  c.fillStyle = PG.verlauf(c, 0, -2.2 * s, 0, 2.2 * s, PG.MESSING); c.fillRect(-1 * s, -2 * s, 6 * s, 4 * s);
  c.fillStyle = PG.verlauf(c, 0, -5 * s, 0, 5 * s, [PG.ton(farbe, .32), farbe, PG.ton(farbe, -.12), PG.ton(farbe, -.42)]); L.rr(c, 4 * s, -4.8 * s, 19 * s, 9.6 * s, 2.6 * s); c.fill();
  c.beginPath(); c.moveTo(22.5 * s, -3.6 * s); c.lineTo(30.5 * s, -2.1 * s); c.lineTo(30.5 * s, 2.1 * s); c.lineTo(22.5 * s, 3.6 * s); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) c.fillRect((9 + i * 3) * s, -4.8 * s, 1.1 * s, 9.6 * s);
  c.fillStyle = 'rgba(255,255,255,.3)'; L.rr(c, 5.2 * s, -3.9 * s, 16 * s, 1.7 * s, .8 * s); c.fill();
  c.restore(); return PG.steckerEnde(x, y, w, s); };
// Laborkabel mit Steckern: hängt als weiche Kurve durch. o: s, w1/w2 (Steckerrichtungen), zug (Länge der Kurvenarme), hang (zusätzlicher Durchhang),
// boden (y, unter das die Kurve nicht fällt), stecker: false (blanke Enden), dick (Kabeldurchmesser in Pixeln)
PG.kabel = (c, x1, y1, x2, y2, farbe, o = {}) => { const s = o.s || 1, w1 = o.w1 == null ? Math.PI / 2 : o.w1, w2 = o.w2 == null ? Math.PI / 2 : o.w2, mit = o.stecker !== false;
  const a = mit ? PG.steckerEnde(x1, y1, w1, s) : [x1, y1], b = mit ? PG.steckerEnde(x2, y2, w2, s) : [x2, y2], d = Math.hypot(b[0] - a[0], b[1] - a[1]), zug = o.zug == null ? Math.max(26 * s, d * .38) : o.zug, hang = o.hang || 0, dick = o.dick || 3.4 * s;
  let k1 = [a[0] + Math.cos(w1) * zug, a[1] + Math.sin(w1) * zug + hang], k2 = [b[0] + Math.cos(w2) * zug, b[1] + Math.sin(w2) * zug + hang];
  if (o.boden != null) { k1[1] = Math.min(k1[1], o.boden + (o.boden - a[1]) * .33); k2[1] = Math.min(k2[1], o.boden + (o.boden - b[1]) * .33); }
  const zieh = (dx, dy) => { c.beginPath(); c.moveTo(a[0] + dx, a[1] + dy); c.bezierCurveTo(k1[0] + dx, k1[1] + dy, k2[0] + dx, k2[1] + dy, b[0] + dx, b[1] + dy); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.schatten !== false) { c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = dick * 1.15; zieh(1.2 * s, 2.6 * s); c.stroke(); }
  c.strokeStyle = PG.ton(farbe, -.4); c.lineWidth = dick * 1.2; zieh(0, 0); c.stroke(); c.strokeStyle = farbe; c.lineWidth = dick * .86; zieh(0, -dick * .08); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = dick * .22; zieh(-dick * .1, -dick * .3); c.stroke(); c.restore();
  if (mit) { PG.stecker(c, x1, y1, w1, farbe, s); PG.stecker(c, x2, y2, w2, farbe, s); }
  return { a, b, k1, k2 }; };
// Punkt auf der Kabelkurve (t = 0 … 1), z. B. für wandernde Ladungen
PG.kabelPunkt = (K, t) => { const u = 1 - t, f = i => u * u * u * K.a[i] + 3 * u * u * t * K.k1[i] + 3 * u * t * t * K.k2[i] + t * t * t * K.b[i]; return [f(0), f(1)]; };
// Gerätegehäuse (Frontansicht, steht auf dem Tisch): Blechgehäuse mit Frontplatte, Füßen und Schlagschatten. o: farbe, front, r, fuss: false
PG.gehaeuse = (c, x, y, w, hh, o = {}) => { const r = o.r == null ? Math.min(10, hh * .08) : o.r, farbe = o.farbe || '#dfe4ea', front = o.front || '#eef1f4', rand = o.rand == null ? Math.max(3, Math.min(w, hh) * .035) : o.rand;
  if (o.schatten !== false) L.mal.schatten(c, x + w / 2, y + hh + 2, w * 1.12, Math.max(5, hh * .06), .32);
  if (o.fuss !== false) { c.fillStyle = '#1f252d'; L.rr(c, x + w * .08, y + hh - 2, w * .12, 6, 2); c.fill(); L.rr(c, x + w * .8, y + hh - 2, w * .12, 6, 2); c.fill(); }
  c.fillStyle = PG.verlauf(c, 0, y, 0, y + hh, [PG.ton(farbe, .25), farbe, PG.ton(farbe, -.22)]); L.rr(c, x, y, w, hh, r); c.fill();
  c.strokeStyle = PG.ton(farbe, -.5); c.lineWidth = 1.2; c.stroke();
  c.fillStyle = PG.verlauf(c, 0, y, 0, y + hh, [PG.ton(front, .3), front, PG.ton(front, -.1)]); L.rr(c, x + rand, y + rand, w - 2 * rand, hh - 2 * rand, Math.max(1, r - rand * .6)); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x + r, y + 1, w - 2 * r, 1.2); };
// Anzeige (LED-/LCD-Feld) mit Ziffern. o: farbe, aus (dunkel), px (Schriftgröße), lcd: true (grau-grünes LCD mit dunklen Ziffern)
PG.anzeige = (c, x, y, w, hh, text, o = {}) => { const lcd = !!o.lcd, farbe = o.farbe || '#4ade80';
  c.fillStyle = '#11161d'; L.rr(c, x - 2, y - 2, w + 4, hh + 4, 5); c.fill();
  c.fillStyle = lcd ? PG.verlauf(c, 0, y, 0, y + hh, ['#aebba0', '#c3ceb4']) : PG.verlauf(c, 0, y, 0, y + hh, ['#04090d', '#0b141b']); L.rr(c, x, y, w, hh, 3); c.fill();
  c.font = `700 ${Math.round(o.px || hh * .62)}px Consolas, "Courier New", monospace`; c.textAlign = o.links ? 'left' : 'right'; c.textBaseline = 'middle';
  if (!lcd && !o.aus) { c.fillStyle = PG.ton(farbe, -.82); c.fillText(String(text).replace(/[0-9]/g, '8').replace(/[A-Za-z]/g, ' '), o.links ? x + w * .06 : x + w * .94, y + hh * .54); }
  c.fillStyle = o.aus ? (lcd ? 'rgba(40,50,35,.12)' : 'rgba(120,140,150,.14)') : lcd ? '#1c2619' : farbe; c.fillText(text, o.links ? x + w * .06 : x + w * .94, y + hh * .54); c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .55, y); c.lineTo(x + w * .35, y + hh); c.lineTo(x, y + hh); c.closePath(); c.fill(); };
// Drehknopf mit Griffrillen und Zeigerstrich; winkel: 0 = nach oben, positiv im Uhrzeigersinn. o: skala (Zahl der Teilstriche), farbe
PG.drehknopf = (c, x, y, r, winkel, o = {}) => { const farbe = o.farbe || '#2a313b';
  if (o.skala) { c.strokeStyle = o.skalaFarbe || 'rgba(40,50,62,.7)'; c.lineWidth = 1.2; for (let i = 0; i <= o.skala; i++) { const a = -Math.PI * 1.25 + i / o.skala * Math.PI * 1.5, l = i % (o.gross || 5) ? .16 : .3; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22); c.lineTo(x + Math.cos(a) * r * (1.22 + l), y + Math.sin(a) * r * (1.22 + l)); c.stroke(); } }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + r * .08, y + r * .16, r * 1.06, r * 1.04, 0, 0, 7); c.fill();
  c.fillStyle = PG.verlauf(c, x - r, y - r, x + r, y + r, [PG.ton(farbe, .3), farbe, PG.ton(farbe, -.45)]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = Math.max(.8, r * .06); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + winkel; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); c.lineTo(x + Math.cos(a) * r * .98, y + Math.sin(a) * r * .98); c.stroke(); }
  c.fillStyle = PG.verlauf(c, x - r, y - r, x + r, y + r, [PG.ton(farbe, .42), PG.ton(farbe, .1), PG.ton(farbe, -.3)]); c.beginPath(); c.arc(x, y, r * .74, 0, 7); c.fill();
  const a = winkel - Math.PI / 2; c.strokeStyle = o.strich || '#f8fafc'; c.lineWidth = Math.max(1.6, r * .14); c.lineCap = 'round'; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28); c.lineTo(x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9); c.stroke(); c.lineCap = 'butt'; };
// Zeigerinstrument: Skalenbogen mit Teilstrichen und Zahlen, Spiegelbogen, Zeiger. anteil = 0 … 1 (bzw. −1 … 1 bei mitteNull).
// o: zahlen ['0', '1', …] (gleichmäßig verteilt), teile (kleine Teilstriche), einheit, mitteNull, farbe (Zeiger), titel
PG.zeigerfeld = (c, x, y, w, hh, anteil, o = {}) => { const zahlen = o.zahlen || ['0', '1', '2', '3'], teile = o.teile || (zahlen.length - 1) * 5, mx = x + w / 2, my = y + hh * 1.12, r = Math.min(hh * .95, w * .62), sp = Math.min(.92, Math.asin(Math.min(.98, w * .44 / r)));
  c.fillStyle = '#11161d'; L.rr(c, x - 2, y - 2, w + 4, hh + 4, 6); c.fill();
  c.fillStyle = PG.verlauf(c, 0, y, 0, y + hh, ['#fdfcf6', '#efece0']); L.rr(c, x, y, w, hh, 4); c.fill();
  c.save(); L.rr(c, x, y, w, hh, 4); c.clip();
  const win = t => -Math.PI / 2 + (t * 2 - 1) * sp;
  c.strokeStyle = '#b9c4cc'; c.lineWidth = r * .045; c.beginPath(); c.arc(mx, my, r * .76, win(0), win(1)); c.stroke(); /* Spiegelbogen gegen Ablesefehler */
  c.strokeStyle = '#1b2530'; c.lineWidth = 1.3; c.beginPath(); c.arc(mx, my, r * .9, win(0), win(1)); c.stroke();
  for (let i = 0; i <= teile; i++) { const a = win(i / teile), gross = !(i % (teile / (zahlen.length - 1))), l = gross ? .1 : .055; c.lineWidth = gross ? 1.6 : .9; c.beginPath(); c.moveTo(mx + Math.cos(a) * r * .9, my + Math.sin(a) * r * .9); c.lineTo(mx + Math.cos(a) * r * (.9 + l), my + Math.sin(a) * r * (.9 + l)); c.stroke(); }
  c.fillStyle = '#1b2530'; c.font = `600 ${Math.max(8, Math.round(r * .105))}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  zahlen.forEach((t, i) => { const a = win(i / (zahlen.length - 1)); c.fillText(t, mx + Math.cos(a) * r * 1.09, my + Math.sin(a) * r * 1.09); });
  if (o.einheit) { c.font = `700 ${Math.max(10, Math.round(r * .16))}px Segoe UI, sans-serif`; c.fillText(o.einheit, mx, y + hh * .66); }
  if (o.titel) { c.font = `600 ${Math.max(8, Math.round(r * .09))}px Segoe UI, sans-serif`; c.fillStyle = '#64748b'; c.fillText(o.titel, mx, y + hh * .82); }
  c.textBaseline = 'alphabetic';
  const t = o.mitteNull ? .5 + L.clamp(anteil, -1.06, 1.06) / 2 : L.clamp(anteil, -.04, 1.05), a = win(t);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx + 2, my + 3); c.lineTo(mx + 2 + Math.cos(a) * r * .97, my + 3 + Math.sin(a) * r * .97); c.stroke();
  c.strokeStyle = o.farbe || '#c81e1e'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(a) * r * .98, my + Math.sin(a) * r * .98); c.stroke();
  c.fillStyle = '#20262e'; c.beginPath(); c.arc(mx, y + hh + r * .02, r * .2, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .42, y); c.lineTo(x + w * .2, y + hh); c.lineTo(x, y + hh); c.closePath(); c.fill(); c.restore(); };
// Schraubenfeder zwischen zwei Punkten: hintere Halbwindungen dunkel, vordere hell mit Glanz (wirkt räumlich). n = Windungen, r = Radius
PG.feder = (c, x1, y1, x2, y2, n, r, o = {}) => { const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ax = dx / len, ay = dy / len, nx = -ay, ny = ax, dick = o.dick || Math.max(1.4, r * .2), oese = Math.min(len * .12, r * .9), l0 = len - 2 * oese;
  const P = t => { const w = t * n * 2 * Math.PI, l = oese + t * l0; return [x1 + ax * l + nx * Math.cos(w) * r, y1 + ay * l + ny * Math.cos(w) * r]; };
  const halb = (i, vorn) => { c.beginPath(); for (let k = 0; k <= 10; k++) { const p = P((i + k / 10) / (2 * n)); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.strokeStyle = vorn ? (o.hell || '#dfe5ea') : (o.dunkel || '#6b7480'); c.lineWidth = vorn ? dick : dick * .85; c.stroke();
    if (vorn) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = dick * .3; c.beginPath(); for (let k = 3; k <= 7; k++) { const p = P((i + k / 10) / (2 * n)); k > 3 ? c.lineTo(p[0] - ax * dick * .22, p[1] - ay * dick * .22) : c.moveTo(p[0] - ax * dick * .22, p[1] - ay * dick * .22); } c.stroke(); } };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 1; i < 2 * n; i += 2) halb(i, false);
  c.strokeStyle = o.hell || '#dfe5ea'; c.lineWidth = dick; const p0 = P(0), p1 = P(1); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + ax * oese * .4, y1 + ay * oese * .4); c.lineTo(p0[0], p0[1]); c.moveTo(x2, y2); c.lineTo(x2 - ax * oese * .4, y2 - ay * oese * .4); c.lineTo(p1[0], p1[1]); c.stroke();
  for (let i = 0; i < 2 * n; i += 2) { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = dick * 1.5; c.beginPath(); for (let k = 0; k <= 10; k++) { const p = P((i + k / 10) / (2 * n)); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); halb(i, true); }
  c.restore(); };
// Stativ: gusseiserne Fußplatte, Stahlstange; o: s, arm: { y, bis } (Querstange mit Kreuzmuffe), platte (Breite), versatz (Stange sitzt links/rechts der Plattenmitte)
PG.muffe = (c, x, y, s = 1) => { c.fillStyle = PG.verlauf(c, 0, y - 11 * s, 0, y + 11 * s, ['#5b6470', '#3a424d', '#232a33']); L.rr(c, x - 11 * s, y - 11 * s, 22 * s, 22 * s, 3 * s); c.fill();
  c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 9 * s, y - 10 * s, 18 * s, 1.5 * s);
  PG.stab(c, x - 17 * s, y - 2.2 * s, 7 * s, 4.4 * s, PG.STAHL, true); c.fillStyle = PG.verlauf(c, 0, y - 6 * s, 0, y + 6 * s, ['#4b5563', '#1f2937', '#0f172a']); L.rr(c, x - 22 * s, y - 6 * s, 6 * s, 12 * s, 1.5 * s); c.fill(); /* Flügelschraube */
  PG.stab(c, x - 2.2 * s, y + 10 * s, 4.4 * s, 6 * s, PG.STAHL); c.fillStyle = PG.verlauf(c, x - 6 * s, 0, x + 6 * s, 0, ['#4b5563', '#1f2937', '#0f172a']); L.rr(c, x - 6 * s, y + 15 * s, 12 * s, 6 * s, 1.5 * s); c.fill(); };
PG.stativ = (c, x, tischY, hoehe, o = {}) => { const s = o.s || 1, pb = o.platte || 150 * s, vers = o.versatz == null ? pb * .22 : o.versatz, px = x - pb / 2 + vers, d = 8.5 * s;
  if (o.schatten !== false) L.mal.schatten(c, px + pb / 2, tischY + 2, pb * 1.15, 6 * s, .32);
  c.fillStyle = '#3b4350'; c.beginPath(); c.moveTo(px + 8 * s, tischY - 15 * s); c.lineTo(px + pb - 8 * s, tischY - 15 * s); c.lineTo(px + pb, tischY - 9 * s); c.lineTo(px, tischY - 9 * s); c.closePath(); c.fill(); /* Oberseite der Platte */
  c.fillStyle = PG.verlauf(c, 0, tischY - 9 * s, 0, tischY, ['#2a313b', '#161b22']); L.rr(c, px, tischY - 9.5 * s, pb, 9.5 * s, 2 * s); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(px + 2 * s, tischY - 9.5 * s, pb - 4 * s, 1.2 * s);
  c.fillStyle = '#20262e'; c.beginPath(); c.ellipse(x, tischY - 12.5 * s, d * 1.5, 2.6 * s, 0, 0, 7); c.fill();
  PG.stab(c, x - d / 2, tischY - hoehe, d, hoehe - 12.5 * s, PG.STAHL); c.fillStyle = '#8f99a5'; c.beginPath(); c.ellipse(x, tischY - hoehe, d / 2, 1.6 * s, 0, 0, 7); c.fill();
  if (o.arm) { const bis = o.arm.bis, von = Math.min(x, bis) - (bis > x ? 16 * s : 0), l = Math.abs(bis - x) + 16 * s; PG.stab(c, von, o.arm.y - d * .43, l, d * .86, PG.STAHL, true); c.fillStyle = '#7f8995'; c.beginPath(); c.ellipse(bis, o.arm.y, 1.6 * s, d * .43, 0, 0, 7); c.fill(); PG.muffe(c, x, o.arm.y, s); } };
// Hakengewicht aus Messing (y = oberes Hakenende): Zylinder mit Glanz, Haken oben, Öse unten, eingeprägte Masse
PG.hakengewicht = (c, x, y, b, hh, text, o = {}) => { const st = o.stufen || PG.MESSING, hk = o.haken == null ? b * .42 : o.haken;
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#8b97a3'; c.lineWidth = Math.max(1.4, b * .07);
  c.beginPath(); c.arc(x, y + hk * .38, hk * .3, Math.PI * 1.25, Math.PI * .75); c.lineTo(x, y + hk); c.stroke();
  if (o.oese !== false) { c.beginPath(); c.moveTo(x, y + hk + hh); c.lineTo(x, y + hk + hh + hk * .3); c.arc(x, y + hk + hh + hk * .58, hk * .28, -Math.PI / 2, Math.PI * 1.2); c.stroke(); }
  c.fillStyle = PG.verlauf(c, x - b / 2, 0, x + b / 2, 0, st); L.rr(c, x - b / 2, y + hk, b, hh, Math.min(3, hh * .2)); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - b / 2, y + hk + hh - Math.max(1.5, hh * .1), b, Math.max(1.5, hh * .1)); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - b / 2, y + hk, b, Math.max(1, hh * .07));
  if (text) { c.fillStyle = 'rgba(60,40,5,.8)'; c.font = `700 ${Math.max(8, Math.round(Math.min(hh * .5, b * .3)))}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + hk + hh / 2 + .5); c.textBaseline = 'alphabetic'; }
  c.restore(); return y + hk + hh + (o.oese !== false ? hk * .86 : 0); };
// Federkraftmesser mit Klarsichthülse: Aufhängeöse, farbige Kappen, Skala auf der Hülse, Feder innen, Zeigerscheibe, Zugstange mit Haken.
// x = Mitte, y = oberes Ende der Öse. o: s, F, max (Messbereich in N), hub (Skalenlänge in Pixeln), schritt (beschrifteter Abstand in N), fein (Teilstriche je Schritt),
// farbe (Kappen), b (Hülsenbreite), stange (Länge unter der Hülse bei F = 0). Rückgabe: { haken: [x, y], unten, marke }
PG.kraftmesser = (c, x, y, o = {}) => { const s = o.s || 1, max = o.max || 5, F = L.clamp(o.F || 0, 0, max * 1.04), hub = o.hub || 120 * s, b = o.b || 26 * s, farbe = o.farbe || '#dc2626', schritt = o.schritt || 1, fein = o.fein || 5;
  const ring = 9 * s, kappe = 9 * s, vor = 22 * s, y0 = y + ring * 2 + kappe, null0 = y0 + vor, y1 = null0 + hub + 16 * s, weg = F / max * hub, marke = null0 + weg, stange = o.stange == null ? 14 * s : o.stange, hy = y1 + kappe + stange + weg;
  c.save(); c.lineCap = 'round';
  c.strokeStyle = '#8b97a3'; c.lineWidth = 2.4 * s; c.beginPath(); c.arc(x, y + ring, ring * .78, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .8 * s; c.beginPath(); c.arc(x, y + ring, ring * .78, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  /* Zugstange mit Haken (unter der Hülse) */
  c.strokeStyle = '#7d8894'; c.lineWidth = 2.2 * s; c.beginPath(); c.moveTo(x, marke); c.lineTo(x, hy - 9 * s); c.arc(x, hy - 4.5 * s, 4.5 * s, -Math.PI / 2, Math.PI * .95); c.stroke();
  /* Hülse: Rückseite, Feder, Zeigerscheibe, dann Glasglanz und Skala */
  c.fillStyle = L.dunkel() ? 'rgba(226,236,244,.2)' : 'rgba(236,244,250,.78)'; c.fillRect(x - b / 2, y0, b, y1 - y0);
  PG.feder(c, x, y0 + 2 * s, x, marke - 2 * s, o.windungen || 14, b * .27, { dick: 1.5 * s });
  c.fillStyle = PG.verlauf(c, x - b / 2, 0, x + b / 2, 0, [PG.ton(farbe, -.3), farbe, PG.ton(farbe, .35), farbe, PG.ton(farbe, -.35)]); c.fillRect(x - b * .44, marke - 2.2 * s, b * .88, 4.4 * s);
  c.fillStyle = PG.verlauf(c, x - b / 2, 0, x + b / 2, 0, ['rgba(255,255,255,.05)', 'rgba(255,255,255,.6)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.28)', 'rgba(120,140,160,.25)']); c.fillRect(x - b / 2, y0, b, y1 - y0);
  c.strokeStyle = L.dunkel() ? 'rgba(210,225,238,.75)' : 'rgba(70,90,112,.8)'; c.lineWidth = 1.1; c.strokeRect(x - b / 2, y0, b, y1 - y0);
  const n = Math.round(max / schritt * fein); c.strokeStyle = L.dunkel() ? '#f1f5f9' : '#16202b'; c.fillStyle = c.strokeStyle; c.font = `600 ${Math.max(8, Math.round(9.5 * s))}px Segoe UI, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.lineCap = 'butt';
  for (let i = 0; i <= n; i++) { const yy = null0 + i / n * hub, gross = !(i % fein), halb = fein % 2 === 0 && i % fein === fein / 2; c.lineWidth = gross ? 1.3 : .8; c.beginPath(); c.moveTo(x + b / 2, yy); c.lineTo(x + b / 2 - (gross ? b * .42 : halb ? b * .3 : b * .2), yy); c.stroke(); if (gross && o.zahlen !== false) c.fillText(L.zk(i / fein * schritt, 2), x - b / 2 - 4 * s, yy); }
  if (o.zahlen !== false) { c.textAlign = 'right'; c.fillText('N', x - b / 2 - 4 * s, y0 + 7 * s); } c.textBaseline = 'alphabetic';
  [[y0 - kappe, 1], [y1, 0]].forEach(([yy]) => { c.fillStyle = PG.verlauf(c, x - b / 2, 0, x + b / 2, 0, [PG.ton(farbe, -.42), farbe, PG.ton(farbe, .4), farbe, PG.ton(farbe, -.45)]); L.rr(c, x - b / 2 - 1.5 * s, yy, b + 3 * s, kappe, 2 * s); c.fill(); });
  c.fillStyle = '#8b97a3'; c.fillRect(x - 1.6 * s, y + ring * 1.78, 3.2 * s, y0 - kappe - y - ring * 1.78 + 1);
  c.restore(); return { haken: [x, hy], unten: y1 + kappe, marke, oben: y0 - kappe }; };
// Spule auf Kunststoff-Spulenkörper. achse 'v' (Öffnung oben/unten sichtbar als Seitenansicht) oder 'h'. x, y = Mitte; b = Breite, hh = Höhe des Wickels.
// o: lagen (gezeichnete Drahtwindungen), flansch (Farbe), kern (Farbe der Öffnung/Hülse), text, draht (Verlauf)
PG.spule = (c, x, y, b, hh, o = {}) => { const quer = o.achse === 'h', lang = quer ? b : hh, dick = quer ? hh : b, fl = Math.max(5, lang * .07), n = o.lagen || Math.max(12, Math.round((lang - 2 * fl) / 3.2)), fa = o.flansch || '#20262e', draht = o.draht || PG.KUPFER;
  c.save(); c.translate(x, y); if (quer) c.rotate(-Math.PI / 2);
  /* jetzt: Achse senkrecht, Wickel von −lang/2 … lang/2, Breite dick */
  const w0 = -lang / 2 + fl, w1 = lang / 2 - fl, wb = dick * .86;
  c.fillStyle = PG.verlauf(c, -wb / 2, 0, wb / 2, 0, draht); c.fillRect(-wb / 2, w0, wb, w1 - w0);
  c.lineWidth = Math.max(.6, (w1 - w0) / n * .34); for (let i = 0; i <= n; i++) { const yy = w0 + (w1 - w0) * i / n; c.strokeStyle = 'rgba(70,30,8,.5)'; c.beginPath(); c.moveTo(-wb / 2, yy); c.quadraticCurveTo(0, yy + (w1 - w0) / n * .7, wb / 2, yy); c.stroke(); c.strokeStyle = 'rgba(255,225,190,.22)'; c.beginPath(); c.moveTo(-wb * .2, yy + (w1 - w0) / n * .7); c.lineTo(wb * .05, yy + (w1 - w0) / n * .75); c.stroke(); }
  [[-lang / 2, fl], [w1, fl]].forEach(([yy, d]) => { c.fillStyle = PG.verlauf(c, -dick / 2, 0, dick / 2, 0, [PG.ton(fa, -.2), PG.ton(fa, .25), fa, PG.ton(fa, -.35)]); L.rr(c, -dick / 2, yy, dick, d, Math.min(3, d * .3)); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-dick / 2 + 2, yy + .6, dick - 4, 1); });
  c.restore();
  if (o.text) { c.font = `700 ${Math.max(9, Math.round(Math.min(b, hh) * .13))}px Segoe UI, sans-serif`; const tw = c.measureText(o.text).width + 12, th = Math.max(15, Math.min(b, hh) * .2); c.fillStyle = '#f5f1e4'; L.rr(c, x - tw / 2, y - th / 2, tw, th, 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1b2530'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.text, x, y + .5); c.textBaseline = 'alphabetic'; } };
// Schulnetzgerät (Frontansicht): Anzeige(n), Drehknopf, Netzschalter mit Kontrollleuchte, zwei Buchsen. Rückgabe: Buchsen und Trefferflächen.
// o: U (Text der Spannungsanzeige), I (Text der Stromanzeige oder null), an, knopf (Winkel), titel, wechsel (∼ statt =)
PG.netzgeraet = (c, x, y, w, hh, o = {}) => { PG.gehaeuse(c, x, y, w, hh, { farbe: '#cfd6dd', front: '#eef1f4' });
  const p = Math.max(6, w * .05), zwei = o.I != null, aw = zwei ? (w - 3 * p) / 2 : w - 2 * p, ah = hh * .26, ay = y + p + hh * .04, px = Math.max(9, Math.round(ah * .6));
  PG.anzeige(c, x + p, ay, aw, ah, o.U == null ? '' : o.U, { aus: !o.an, farbe: '#ff5a4d', px }); if (zwei) PG.anzeige(c, x + 2 * p + aw, ay, aw, ah, o.I, { aus: !o.an, farbe: '#4ade80', px });
  c.fillStyle = '#475569'; c.font = `700 ${Math.max(8, Math.round(hh * .075))}px Segoe UI, sans-serif`; c.textAlign = 'left'; c.fillText(o.label || (o.wechsel ? 'V ∼' : 'V ⎓'), x + p, ay + ah + hh * .1); if (zwei) c.fillText('A', x + 2 * p + aw, ay + ah + hh * .1);
  if (o.titel) { c.textAlign = 'right'; c.fillStyle = '#64748b'; c.fillText(o.titel, x + w - p, ay + ah + hh * .1); }
  const ky = y + hh * .7, kr = Math.min(hh * .15, w * .1), kx = x + w * .5; PG.drehknopf(c, kx, ky, kr, o.knopf || 0, { skala: 10 });
  const sx = x + p + w * .07, sy = ky; c.fillStyle = '#1f252d'; L.rr(c, sx - w * .06, sy - hh * .11, w * .12, hh * .22, 3); c.fill(); /* Wippschalter */
  c.fillStyle = o.an ? PG.verlauf(c, 0, sy - hh * .09, 0, sy + hh * .09, ['#7f1d1d', '#ef4444', '#fca5a5']) : PG.verlauf(c, 0, sy - hh * .09, 0, sy + hh * .09, ['#9f3a3a', '#7f1d1d', '#5b1414']); L.rr(c, sx - w * .045, sy - hh * .09, w * .09, hh * .18, 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.font = `700 ${Math.max(7, Math.round(hh * .065))}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.an ? 'I' : '0', sx, sy + (o.an ? -hh * .04 : hh * .04)); c.textBaseline = 'alphabetic';
  if (o.an) L.mal.leuchten(c, sx, sy, hh * .16, [248, 113, 113], .35);
  const br = Math.min(hh * .075, w * .045), bx = x + w - p - br * 1.2, plus = [bx - br * 3.4, ky + hh * .04], minus = [bx, ky + hh * .04]; PG.buchse(c, plus[0], plus[1], br, '#dc2626'); PG.buchse(c, minus[0], minus[1], br, o.wechsel ? '#dc2626' : '#2563eb');
  c.fillStyle = '#334155'; c.font = `800 ${Math.max(8, Math.round(hh * .08))}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.fillText(o.wechsel ? '∼' : '+', plus[0], plus[1] - br * 1.5); c.fillText(o.wechsel ? '∼' : '−', minus[0], minus[1] - br * 1.5);
  return { plus, minus, knopf: [kx, ky, kr], schalter: [sx - w * .06, sy - hh * .11, w * .12, hh * .22], br }; };
// Demonstrations-Messgerät (Zeigerinstrument im Gehäuse mit zwei Buchsen). o wie zeigerfeld; Rückgabe: Buchsenpositionen
PG.messgeraet = (c, x, y, w, hh, anteil, o = {}) => { PG.gehaeuse(c, x, y, w, hh, { farbe: o.gehaeuse || '#2b333d', front: o.front || '#3a434f' });
  const p = Math.max(5, w * .06); PG.zeigerfeld(c, x + p, y + p, w - 2 * p, hh * .62, anteil, o);
  const br = Math.min(hh * .065, w * .05), by = y + hh * .89, a = [x + w * .28, by], b = [x + w * .72, by]; PG.buchse(c, a[0], a[1], br, '#dc2626'); PG.buchse(c, b[0], b[1], br, '#1f2937');
  if (o.name) { c.fillStyle = '#e2e8f0'; c.font = `700 ${Math.max(8, Math.round(hh * .075))}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.fillText(o.name, x + w / 2, by - br * 1.9); }
  return { a, b, br }; };

// Spannungsquelle passend zur eingestellten Spannung (von oben gesehen, liegt auf Brett oder Tisch), Mitte = (0, 0), e = Pixel je cm:
//   4,5 V          → Flachbatterie 3R12 (6,2 × 6,5 cm) mit zwei Messingfahnen oben: kurze Fahne = Pluspol, lange Fahne = Minuspol
//   1,5 / 3 / 6 V  → Batteriehalter mit 1, 2 bzw. 4 Mignonzellen (AA, 1,5 V) in Reihe, rote und schwarze Anschlusslitze
//   sonst          → Netzgerät (Gleichspannung, einstellbar) mit Anzeige, Drehknopf und Buchsen + (rot) / − (schwarz)
// sp = +1: Pluspol rechts, −1: links. Rückgabe: Anschlusspunkte plus/minus (dort beginnen die Kabel nach außen) und die Art.
const quellenArt = U => { const n = Math.round(U / 1.5); return Math.abs(U - 4.5) < .01 ? 'flach' : n >= 1 && n <= 4 && n !== 3 && Math.abs(U - n * 1.5) < .01 ? 'halter' : 'netz'; };
L.quellenArt = quellenArt;
L.malQuelle = (c, U, e, sp = 1, o = {}) => { const art = quellenArt(U), txt = s => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); };
  c.save(); c.lineJoin = 'round';
  if (art === 'flach') { const bw = 6.2 * e, bh = 6.5 * e, y0 = -bh / 2;
    c.fillStyle = 'rgba(30,15,0,.3)'; L.rr(c, -bw / 2 + .35 * e, y0 + .5 * e, bw, bh + .3 * e, .35 * e); c.fill(); /* Schlagschatten */
    c.fillStyle = PG.verlauf(c, 0, bh / 2 - .2 * e, 0, bh / 2 + .55 * e, ['#7f1d1d', '#450a0a']); L.rr(c, -bw / 2, y0 + .4 * e, bw, bh + .15 * e, .35 * e); c.fill(); /* Seitenfläche (2,2 cm dick, schräg gesehen) */
    c.fillStyle = PG.verlauf(c, -bw / 2, 0, bw / 2, 0, ['#9f1239', '#e11d48', '#f43f5e', '#be123c', '#881337']); L.rr(c, -bw / 2, y0, bw, bh, .35 * e); c.fill();
    c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + .9 * e, ['#4b5563', '#1f2937']); L.rr(c, -bw / 2, y0, bw, .9 * e, .3 * e); c.fill(); /* Deckel aus Vergussmasse */
    c.fillStyle = 'rgba(255,255,255,.9)'; L.rr(c, -bw * .36, y0 + 2.0 * e, bw * .72, 2.5 * e, .25 * e); c.fill();
    c.fillStyle = '#9f1239'; c.font = `800 ${Math.max(8, 1.25 * e)}px Segoe UI`; c.save(); c.translate(0, y0 + 2.95 * e); txt('4,5 V'); c.restore(); c.fillStyle = '#334155'; c.font = `700 ${Math.max(6, .6 * e)}px Segoe UI`; c.save(); c.translate(0, y0 + 3.95 * e); txt('3R12'); c.restore();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-bw / 2 + .3 * e, y0 + 1.0 * e, .35 * e, bh - 1.4 * e); /* Glanzkante */
    /* Messingfahnen: kurz = +, lang = − (aus dem Deckel nach oben, dann nach außen umgebogen) */
    const fahne = (x, lang) => { const fb = .55 * e, yo = y0 - 1.15 * e, xe = x + Math.sign(x) * lang; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - fb / 2 + .15 * e, yo + .2 * e, fb, y0 - yo + .2 * e);
      const g = PG.verlauf(c, x - fb / 2, 0, x + fb / 2, 0, ['#8a6414', '#f8e39a', '#c79a35', '#7a5610']); c.fillStyle = g; c.fillRect(x - fb / 2, yo, fb, y0 - yo + .1 * e);
      c.fillStyle = PG.verlauf(c, 0, yo - fb / 2, 0, yo + fb / 2, ['#f8e39a', '#c79a35', '#7a5610']); const xa = Math.min(x - Math.sign(x) * fb / 2, xe), xb = Math.max(x - Math.sign(x) * fb / 2, xe); L.rr(c, xa, yo - fb / 2, xb - xa, fb, fb * .3); c.fill(); return [xe, yo]; };
    const pT = fahne(sp * .95 * e, 1.0 * e), mT = fahne(-sp * .95 * e, 2.3 * e);
    c.font = `800 ${Math.max(9, 1.0 * e)}px Segoe UI`; c.fillStyle = '#fca5a5'; c.save(); c.translate(sp * 2.1 * e, y0 + .48 * e); txt('+'); c.restore(); c.fillStyle = '#e2e8f0'; c.save(); c.translate(-sp * 2.1 * e, y0 + .48 * e); txt('−'); c.restore();
    /* Krokodilklemmen an den Fahnenenden (rot am Pluspol, schwarz am Minuspol) */
    const klemme = ([x, y], f) => { const r = Math.sign(x), l = 1.6 * e, hb = .75 * e; c.fillStyle = PG.verlauf(c, 0, y - hb / 2, 0, y + hb / 2, ['#e5e7eb', '#9ca3af', '#4b5563']); c.beginPath(); c.moveTo(x - r * .5 * e, y - hb * .5); c.lineTo(x + r * .35 * e, y - hb * .32); c.lineTo(x + r * .35 * e, y + hb * .32); c.lineTo(x - r * .5 * e, y + hb * .5); c.fill(); /* Zähne */
      c.fillStyle = PG.verlauf(c, 0, y - hb / 2, 0, y + hb / 2, [PG.ton(f, .35), f, PG.ton(f, -.45)]); L.rr(c, Math.min(x + r * .3 * e, x + r * (l + .3 * e)), y - hb / 2, l, hb, hb * .35); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 4; i++) c.fillRect(x + r * (.3 * e + l * i / 4), y - hb / 2, .1 * e, hb); return [x + r * (l + .3 * e), y]; };
    c.restore(); c.save(); const plus = klemme(pT, '#dc2626'), minus = klemme(mT, '#1f2937'); c.restore(); return { art, plus, minus }; }
  if (art === 'halter') { const n = Math.round(U / 1.5), zb = 1.5 * e, bw = n * zb + .6 * e, bh = 6.0 * e, y0 = -bh / 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; L.rr(c, -bw / 2 + .3 * e, y0 + .4 * e, bw, bh, .4 * e); c.fill();
    c.fillStyle = PG.verlauf(c, -bw / 2, 0, bw / 2, 0, ['#2a2f36', '#4b525c', '#1b1f24']); L.rr(c, -bw / 2, y0, bw, bh, .4 * e); c.fill(); c.fillStyle = '#0d1014'; L.rr(c, -bw / 2 + .25 * e, y0 + .35 * e, bw - .5 * e, bh - .7 * e, .25 * e); c.fill(); /* Kunststoffwanne */
    for (let i = 0; i < n; i++) { const x = -bw / 2 + .3 * e + (i + .5) * zb, pOben = i % 2 === 0, zl = 5.0 * e, zy0 = -zl / 2 + .05 * e, cw = 1.4 * e;
      c.fillStyle = PG.verlauf(c, x - cw / 2, 0, x + cw / 2, 0, ['#14532d', '#22c55e', '#86efac', '#16a34a', '#0b3b1f']); L.rr(c, x - cw / 2, zy0, cw, zl, .2 * e); c.fill(); /* Zellenmantel */
      c.fillStyle = PG.verlauf(c, x - cw / 2, 0, x + cw / 2, 0, ['#475569', '#e2e8f0', '#94a3b8']); const pk = pOben ? zy0 : zy0 + zl - .25 * e; c.fillRect(x - cw / 2, pk, cw, .25 * e); c.fillRect(x - cw * .22, pOben ? zy0 - .15 * e : zy0 + zl, cw * .44, .15 * e); /* Pluspol-Kappe mit Nippel */
      c.fillStyle = 'rgba(255,255,255,.9)'; c.save(); c.translate(x, 0); c.rotate(-Math.PI / 2); c.font = `700 ${Math.max(6, .62 * e)}px Segoe UI`; txt('1,5 V'); c.restore();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = Math.max(1, .1 * e); c.beginPath(); const fy = pOben ? zy0 + zl + .05 * e : zy0 - .05 * e, ri = pOben ? 1 : -1; for (let j = 0; j <= 6; j++) c.lineTo(x + (j % 2 ? .35 : -.35) * e, fy + ri * j * .05 * e); c.stroke(); } /* Feder am Minuspol */
    const a = bw / 2 - .55 * e, ye = y0 - .9 * e, litze = (x, f) => { c.lineCap = 'round'; c.strokeStyle = PG.ton(f, -.4); c.lineWidth = .5 * e; c.beginPath(); c.moveTo(x, y0 + .3 * e); c.lineTo(x, ye); c.stroke(); c.strokeStyle = f; c.lineWidth = .34 * e; c.stroke(); return [x, ye]; };
    const plus = litze(sp * a, '#dc2626'), minus = litze(-sp * a, '#1f2937');
    c.restore(); return { art, plus, minus, n }; }
  /* Netzgerät */
  const bw = 8.4 * e, bh = 6.0 * e, y0 = -bh / 2; c.fillStyle = 'rgba(0,0,0,.3)'; L.rr(c, -bw / 2 + .3 * e, y0 + .45 * e, bw, bh, .45 * e); c.fill();
  c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + bh, ['#e2e8f0', '#b8c2cd', '#8a96a3']); L.rr(c, -bw / 2, y0, bw, bh, .45 * e); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-bw / 2 + .4 * e, y0 + .12 * e, bw - .8 * e, .12 * e);
  c.fillStyle = '#0b1018'; L.rr(c, -bw * .26, y0 + .55 * e, bw * .52, 1.9 * e, .2 * e); c.fill(); c.fillStyle = '#ef4444'; c.font = `700 ${Math.max(7, 1.05 * e)}px Consolas, monospace`; c.save(); c.translate(0, y0 + 1.55 * e); txt(z(U, 1) + ' V'); c.restore();
  c.fillStyle = '#334155'; c.font = `700 ${Math.max(6, .62 * e)}px Segoe UI`; c.save(); c.translate(0, y0 + 2.95 * e); txt('Netzgerät  ⎓'); c.restore(); /* Buchsen oben neben der Anzeige, damit die Kabel nicht über die Front laufen */
  PG.drehknopf(c, 0, y0 + 4.5 * e, .95 * e, -2.2 + U / 24 * 4.4, { farbe: '#334155', strich: '#f8fafc' });
  const plus = [sp * 3.3 * e, y0 + 1.2 * e], minus = [-sp * 3.3 * e, y0 + 1.2 * e]; PG.buchse(c, plus[0], plus[1], .55 * e, '#dc2626'); PG.buchse(c, minus[0], minus[1], .55 * e, '#1f2937');
  c.fillStyle = '#1f2937'; c.font = `800 ${Math.max(7, .75 * e)}px Segoe UI`; c.save(); c.translate(plus[0], plus[1] + 1.15 * e); txt('+'); c.restore(); c.save(); c.translate(minus[0], minus[1] + 1.15 * e); txt('−'); c.restore();
  c.restore(); return { art, plus, minus }; };

// =====================================================================
// Stromkreise bauen und messen – vereint den früheren „Stromkreis-Baukasten“ (Steckbrett) und das „E-Labor“ (freier Tisch).
// Bauteile liegen frei auf der Experimentierplatte, Kabel sind dehnbar, Enden werden zusammengesteckt. Berechnung mit
// Knotenpotentialen; die Spannungsquelle hat einen Innenwiderstand (begrenzt den Kurzschlussstrom), Lampen brennen bei
// Überlast durch, die Sicherung schmilzt. Zwei Ansichten: realistisch und Schaltplan (Schaltzeichen nach DIN EN 60617).
// Alte Adresse #elabor führt über L.ALIAS (kern.js) hierher.
// =====================================================================
{
const LAENGE = { kabel: 110, batterie: 120, lampe: 100, widerstand: 100, schalter: 100, sicherung: 90, amperemeter: 110 };
const NAME = { kabel: 'Kabel', batterie: 'Batterie', lampe: 'Glühlampe', widerstand: 'Widerstand', schalter: 'Schalter', sicherung: 'Sicherung', amperemeter: 'Amperemeter' };
const KISTE = ['kabel', 'batterie', 'lampe', 'widerstand', 'schalter', 'sicherung', 'amperemeter'];
const KABEL = { plus: '#dc2626', minus: '#1f2937', sonst: '#d9a40b' }; /* wie im Physikraum: am Pluspol rot, am Minuspol schwarz, sonst gelb */
const RI = .2, R_KLEIN = .01;   /* Innenwiderstand der Spannungsquelle (Flachbatterie ca. 0,2–1 Ω), Widerstand von Kabel, Schalter und Amperemeter */
const FARBRING = ['#111', '#7c2d12', '#dc2626', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#6b7280', '#f8fafc'];
/* Farbcode: zwei Ziffern und Multiplikator (Gold = × 0,1), vierter Ring Gold = 5 % Toleranz */
const ringe = R => { const e = Math.floor(Math.log10(R)) - 1, m = Math.round(R / 10 ** e); return [FARBRING[Math.floor(m / 10) % 10], FARBRING[m % 10], e < 0 ? '#c9a227' : FARBRING[Math.min(9, e)], '#c9a227']; };
function loeseLGS(A, b) { const n = b.length;
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-15) return null;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; } return x; }
const lampeR = t => t.nennU / t.nennI; /* Lampe vereinfacht als fester Widerstand aus den Nennwerten */
const widerstandVon = t => ({ kabel: R_KLEIN, amperemeter: R_KLEIN, widerstand: t.wert, lampe: t.kaputt ? null : lampeR(t), schalter: t.offen ? null : R_KLEIN, sicherung: t.durch ? null : .05, batterie: RI })[t.typ];
/* Knotenpotentiale: Quelle als Ersatzstromquelle U/Ri parallel zu Ri (Pluspol am Ende b). I = Strom von a nach b durch das Bauteil (technische Richtung). */
function rechneKreis(ecken, teile) {
  const ids = [...ecken.keys()], ix = new Map(ids.map((id, i) => [id, i])), n = ids.length; if (!n) return { V: () => 0, erg: new Map() };
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0); for (let i = 0; i < n; i++) A[i][i] += 1e-9;
  for (const t of teile) { const r = widerstandVon(t); if (r == null || t.a === t.b) continue; const i = ix.get(t.a), j = ix.get(t.b), g = 1 / r; A[i][i] += g; A[j][j] += g; A[i][j] -= g; A[j][i] -= g;
    if (t.typ === 'batterie') { b[j] += t.wert / RI; b[i] -= t.wert / RI; } }
  const x = loeseLGS(A, b) || new Array(n).fill(0), V = id => x[ix.get(id)] || 0, erg = new Map();
  for (const t of teile) { const r = widerstandVon(t), Ua = V(t.a), Ub = V(t.b); let I = 0;
    if (r != null) I = t.typ === 'batterie' ? (t.wert - (Ub - Ua)) / RI : (Ua - Ub) / r;
    const r4 = w => Math.round(w * 1e4) / 1e4; erg.set(t, { U: r4(Math.abs(Ua - Ub)), I: r4(I), P: r == null ? 0 : t.typ === 'batterie' ? Math.abs(r4(I) * (Ub - Ua)) : I * I * r }); }
  return { V, erg };
}

L.versuch({ id: 'stromkreis', fach: 'physik', bereich: 'Elektrizität', icon: '💡', titel: 'Stromkreise bauen und messen', jg: '5–10',
  stichworte: 'E-Labor Stromkreis-Baukasten Schaltkreis Schaltplan Schaltzeichen Reihenschaltung Parallelschaltung Ohmsches Gesetz Kurzschluss Sicherung Amperemeter Voltmeter Vielfachmessgerät Multimeter Elektronen',
  kurz: 'Batterie, Lampen, Widerstände, Schalter, Sicherung und Kabel frei auf der Experimentierplatte verbinden – realistisch oder als Schaltplan. Vielfachmessgerät mit Messspitzen, Amperemeter, Elektronenfluss, Reihen- und Parallelschaltung, Ohmsches Gesetz, Kurzschluss und Sicherung.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M_ = L.mal, KW = 112; let SK = 1; const LG = typ => LAENGE[typ] * SK; /* Bauteilgröße wächst mit der Tafel */
    let aufgebaut = false, ecken = new Map(), teile = [], nid = 1, zeit = 0, R = rechneKreis(ecken, teile), zieh = null, ansicht = 'echt', richtung = 'elektronen', werte = true;
    let hatSchalter = false, sicherungAus = false, ohm = [], netzFarbe = new Map(), hinweis = '', modusWahl = null, ansichtWahl = null;
    /* Vielfachmessgerät: modus 'V' (Spannung, parallel) oder 'A' (Stromstärke, in Reihe). Eine Messspitze, die an einem Verbindungspunkt sitzt, merkt sich dessen id und wandert mit. */
    const vm = { an: true, modus: 'V', x: 0, y: 0, rot: { x: 0, y: 0, id: null }, schwarz: { x: 0, y: 0, id: null }, gesetzt: false }, vmA = { typ: 'amperemeter', a: 0, b: 0, mess: true };
    const GRIFF = () => 24 + 6 * SK, FANG = () => 22 + 7 * SK; /* Trefferradius für Enden und Fangradius beim Zusammenstecken – groß genug für Finger am Board */
    const neueEcke = (x, y) => { const id = nid++; ecken.set(id, { x, y }); return id; };
    const vmTeile = () => { for (const k of ['rot', 'schwarz']) if (vm[k].id != null && !ecken.has(vm[k].id)) vm[k].id = null;
      if (!vm.an || vm.modus !== 'A' || vm.rot.id == null || vm.schwarz.id == null || vm.rot.id === vm.schwarz.id) return []; vmA.a = vm.rot.id; vmA.b = vm.schwarz.id; return [vmA]; };
    /* Fehlschaltungen der Messgeräte erkennen und erklären */
    const fehlschaltung = () => { const er = t => R.erg.get(t) || { U: 0, I: 0 }, fliesst = RR => teile.some(t => (t.typ === 'lampe' || t.typ === 'widerstand') && Math.abs((RR.erg.get(t) || {}).I || 0) > 1e-3);
      if (vmTeile().length && Math.abs(er(vmA).I) > 8) return 'Kurzschluss über das Messgerät! Im Bereich A hat es fast keinen Widerstand – nur IN REIHE in eine Lücke schalten, nie parallel zu Lampe oder Batterie.';
      if (teile.some(t => t.typ === 'amperemeter' && Math.abs(er(t).I) > 8)) return 'Kurzschluss über das Amperemeter! Es hat fast keinen Widerstand – immer IN REIHE in den Stromkreis schalten, nie parallel.';
      if (vm.an && vm.modus === 'V' && vm.rot.id != null && vm.schwarz.id != null && vm.rot.id !== vm.schwarz.id && ecken.has(vm.rot.id) && ecken.has(vm.schwarz.id) && Math.abs(R.V(vm.rot.id) - R.V(vm.schwarz.id)) > .1 && !fliesst(R)) { const R2 = rechneKreis(ecken, teile.concat([{ typ: 'kabel', a: vm.rot.id, b: vm.schwarz.id }])); if (fliesst(R2) && !teile.some(t => t.typ === 'batterie' && Math.abs((R2.erg.get(t) || {}).I || 0) > 8)) return 'Die Messspitzen überbrücken eine Lücke – so liegt das Voltmeter IN REIHE und es fließt fast kein Strom. Lücke schließen und PARALLEL zum Bauteil messen.'; }
      return ''; };
    const neu = () => { R = rechneKreis(ecken, teile.concat(vmTeile())); hinweis = fehlschaltung(); };
    const teil = (typ, a, b, o = {}) => { const t = { id: nid++, typ, a, b, wert: typ === 'batterie' ? 4.5 : typ === 'widerstand' ? 10 : 0, nennU: 6, nennI: .5, Imax: 1, phase: 0, ueber: 0, len: LG(typ), ...o }; teile.push(t); return t; };
    const E = id => ecken.get(id);
    const abst = (p, A, B) => { const dx = B.x - A.x, dy = B.y - A.y, t = L.clamp(((p.x - A.x) * dx + (p.y - A.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [Math.hypot(A.x + t * dx - p.x, A.y + t * dy - p.y), t]; };
    const grad = id => teile.filter(t => t.a === id || t.b === id).length;
    const aufraeumen = () => { for (const id of [...ecken.keys()]) if (!grad(id)) ecken.delete(id); };
    /* Ecken zusammenstecken: Ende in der Nähe eines anderen Endes → gleicher Knoten */
    const steck = id => { const p = E(id); if (!p) return false; for (const [j, q] of ecken) { if (j === id || teile.some(t => (t.a === id && t.b === j) || (t.b === id && t.a === j))) continue;
        if (Math.hypot(p.x - q.x, p.y - q.y) < FANG()) { teile.forEach(t => { if (t.a === id) t.a = j; if (t.b === id) t.b = j; }); for (const k of ['rot', 'schwarz']) if (vm[k].id === id) vm[k].id = j; ecken.delete(id); return true; } } return false; };
    /* Welche freien Enden würden beim Loslassen einrasten? (Vorschau „Hier verbinden“) */
    const fangZiele = () => { if (!zieh || !zieh.bewegt) return []; const ids = zieh.ecke != null ? [zieh.ecke] : zieh.teil && (zieh.neu || zieh.start.size === 2) ? [zieh.teil.a, zieh.teil.b] : [], aus = [];
      for (const id of ids) { const p = E(id); if (!p) continue; for (const [j, q] of ecken) { if (j === id || ids.includes(j) || teile.some(t => (t.a === id && t.b === j) || (t.b === id && t.a === j))) continue; if (Math.hypot(p.x - q.x, p.y - q.y) < FANG()) { aus.push(j); break; } } } return aus; };
    const gruppe = start => { const g = new Set(start), q = [...start]; while (q.length) { const id = q.pop(); teile.forEach(t => { if (t.a === id && !g.has(t.b)) { g.add(t.b); q.push(t.b); } if (t.b === id && !g.has(t.a)) { g.add(t.a); q.push(t.a); } }); } return g; };
    /* Kabelfarben: alles, was ohne Bauteil dazwischen am Pluspol hängt, ist rot, am Minuspol schwarz, die übrigen Laborkabel gelb */
    const netzeFaerben = () => { const p = new Map(), f = a => { while (p.has(a) && p.get(a) !== a) a = p.get(a); return a; }, farbe = new Map();
      teile.forEach(t => { if (t.typ !== 'kabel') return; const ra = f(t.a), rb = f(t.b); if (ra !== rb) p.set(ra, rb); });
      teile.forEach(t => { if (t.typ !== 'batterie') return; if (!farbe.has(f(t.a))) farbe.set(f(t.a), KABEL.minus); farbe.set(f(t.b), KABEL.plus); });
      netzFarbe = new Map(); teile.forEach(t => { if (t.typ === 'kabel') netzFarbe.set(t, farbe.get(f(t.a)) || KABEL.sonst); }); };
    /* Beispiele aufbauen: Kante p→q mit Bauteilen in Reihe (dazwischen Kabel) */
    const reihe = (p, q, typen) => { const n = typen.length, dx = q.x - p.x, dy = q.y - p.y, lg = Math.hypot(dx, dy), ux = dx / lg, uy = dy / lg, rest = lg - typen.reduce((s, t) => s + LG(t), 0), luecke = rest / (n + 1), neue = [];
      let pos = 0, letzt = p.id; typen.forEach(t => { pos += luecke; const a = neueEcke(p.x + ux * pos, p.y + uy * pos); teil('kabel', letzt, a); pos += LG(t); const b = neueEcke(p.x + ux * pos, p.y + uy * pos); neue.push(teil(t, a, b)); letzt = b; }); teil('kabel', letzt, q.id); return neue; };
    const pkt = (x, y) => ({ id: neueEcke(x, y), x, y });
    const beispiel = art => { ecken = new Map(); teile = []; v.amObjektZu(); for (const k of ['rot', 'schwarz']) vm[k].id = null; vmParken();
      const rechts = vm.an ? vm.x - 24 : C.w - 24, cx = (KW + rechts) / 2, cy = C.h / 2 + 30 * SK, w = Math.min(230 * SK, (rechts - KW) * .38), hh = Math.min(140 * SK, C.h * .29);
      const TL = pkt(cx - w, cy - hh), TR = pkt(cx + w, cy - hh), BR = pkt(cx + w, cy + hh), BL = pkt(cx - w, cy + hh);
      if (art === 'einfach') { reihe(TL, TR, ['lampe']); reihe(TR, BR, ['schalter']); reihe(BR, BL, ['batterie']); teil('kabel', BL.id, TL.id); }
      if (art === 'reihe') { reihe(TL, TR, ['lampe', 'lampe']); reihe(TR, BR, ['schalter']); reihe(BR, BL, ['batterie']); teil('kabel', BL.id, TL.id); }
      if (art === 'parallel') { const ML = pkt(cx - w, cy), MR = pkt(cx + w, cy); reihe(TL, TR, ['lampe']); reihe(ML, MR, ['lampe']); teil('kabel', TL.id, ML.id); teil('kabel', TR.id, MR.id); teil('kabel', ML.id, BL.id); reihe(MR, BR, ['schalter']); reihe(BR, BL, ['batterie']); }
      if (art === 'ohm') { const [am, wd] = reihe(TL, TR, ['amperemeter', 'widerstand']); void am; teil('kabel', TR.id, BR.id); reihe(BR, BL, ['batterie']).forEach(t => { t.wert = 2; }); teil('kabel', BL.id, TL.id);
        vm.modus = 'V'; modusWahl && modusWahl.setze('V'); vm.rot.id = wd.b; vm.schwarz.id = wd.a; /* Messspitzen parallel zum Widerstand: rot an die Seite zum Pluspol */ }
      teile.filter(t => t.typ === 'batterie').forEach(t => { [t.a, t.b] = [t.b, t.a]; }); /* Pluspol nach rechts unten */
      neu(); };
    /* Voltmeter-Messspitzen: Potential am Berührpunkt (Ecke oder auf einem Bauteil) */
    const potential = p => { if (p.id != null && ecken.has(p.id)) return { id: p.id, V: R.V(p.id), fest: true };
      let best = null, bd = FANG(); for (const [id, q] of ecken) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = { id, V: R.V(id), fest: true }; } } if (best) return best;
      for (const t of teile) { const [d, s] = abst(p, E(t.a), E(t.b)); if (d < 16) { const lin = t.typ === 'kabel' || t.typ === 'widerstand' || t.typ === 'lampe'; return { id: s < .5 ? t.a : t.b, V: lin ? R.V(t.a) + (R.V(t.b) - R.V(t.a)) * s : R.V(s < .5 ? t.a : t.b) }; } } return null; };
    const messung = () => { if (!vm.an) return null; if (vm.modus === 'A') return vmTeile().length ? (R.erg.get(vmA) || { I: 0 }).I : null; const r = potential(vm.rot), s = potential(vm.schwarz); if (!r || !s || !gruppe([r.id]).has(s.id)) return null; return r.V - s.V; };
    const VMS = () => 1.1 * SK, vmHit = p => vm.an && p.x > vm.x && p.x < vm.x + 116 * VMS() && p.y > vm.y && p.y < vm.y + 150 * VMS();
    const vmParken = () => { const m = VMS(), y = Math.min(C.h - 60 * SK, vm.y + 150 * m + 56); if (vm.rot.id == null) { vm.rot.x = vm.x + 80 * m; vm.rot.y = y; } if (vm.schwarz.id == null) { vm.schwarz.x = vm.x + 36 * m; vm.schwarz.y = y; } };
    const spitzeHit = p => { for (const k of ['rot', 'schwarz']) { const q = vm[k]; if (Math.hypot(p.x - q.x, p.y - q.y) < 30 || (Math.abs(p.x - q.x) < 22 && p.y > q.y - 10 && p.y < q.y + 62 * SK)) return k; } return null; };
    const kisteTyp = p => p.x < KW ? KISTE[Math.floor((p.y - 44) / ((C.h - 50) / KISTE.length))] : null;
    const setzeModus = w => { vm.modus = w; modusWahl && modusWahl.setze(w); neu(); };
    const einstellen = t => { const A = E(t.a), B = E(t.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2 - 20, er = R.erg.get(t) || { U: 0, I: 0 };
      const loeschen = v.knopf('🗑 Entfernen', () => { teile = teile.filter(q => q !== t); aufraeumen(); neu(); v.amObjektZu(); });
      const info = h('div', { class: 'hint' }, `U = ${z(er.U, 2)} V · I = ${z(Math.abs(er.I), 3)} A`);
      if (t.typ === 'batterie') v.amObjekt(x, y, '🔋 Spannungsquelle', v.stufen({ label: 'Spannung (4,5 V: Flachbatterie; 1,5 / 3 / 6 V: Batteriehalter; sonst Netzgerät)', min: 0, max: 24, step: .5, wert: t.wert, einheit: 'V', format: q => z(q, 1), onInput: q => { t.wert = q; neu(); } }), h('div', { class: 'reihe' }, v.knopf('⇄ Umpolen', () => { [t.a, t.b] = [t.b, t.a]; neu(); }), loeschen), info);
      else if (t.typ === 'widerstand') v.amObjekt(x, y, '▭ Widerstand', v.stufen({ label: 'Widerstand', min: 1, max: 1000, step: 1, wert: t.wert, einheit: 'Ω', format: q => zk(q, 0), onInput: q => { t.wert = q; neu(); } }), loeschen, info);
      else if (t.typ === 'lampe') { const rInfo = h('div', { class: 'hint' }), zeigeR = () => { rInfo.textContent = `Modell: fester Widerstand R = U : I = ${zk(lampeR(t), 1)} Ω (eine kalte Glühwendel hat weniger). Bei mehr als etwa der 1,5-fachen Nennspannung brennt sie durch.`; };
        v.amObjekt(x, y, '💡 Glühlampe – Nennwerte', t.kaputt ? v.knopf('🔄 Neue Lampe einsetzen', () => { t.kaputt = false; t.ueber = 0; neu(); v.amObjektZu(); }, 'prim') : '', v.stufen({ label: 'Nennspannung (auf dem Sockel)', min: 1.5, max: 24, step: .5, wert: t.nennU, einheit: 'V', format: q => z(q, 1), onInput: q => { t.nennU = q; zeigeR(); neu(); } }), h('div', { class: 'hint' }, 'Nennstrom'), v.wahl([[.1, '0,1 A'], [.2, '0,2 A'], [.3, '0,3 A'], [.5, '0,5 A'], [1, '1 A']], t.nennI, q => { t.nennI = q; zeigeR(); neu(); }), rInfo, loeschen, info); zeigeR(); }
      else if (t.typ === 'sicherung') v.amObjekt(x, y, '🧯 Feinsicherung', t.durch ? v.knopf('🔄 Neue Sicherung einsetzen', () => { t.durch = false; t.ueber = 0; neu(); v.amObjektZu(); }, 'prim') : '', h('div', { class: 'hint' }, 'Auslösestrom'), v.wahl([[.5, '0,5 A'], [1, '1 A'], [2, '2 A'], [5, '5 A']], t.Imax, q => { t.Imax = q; }), loeschen, info);
      else v.amObjekt(x, y, NAME[t.typ], loeschen, info); };
    const eckeMenue = id => { const p = E(id); v.amObjekt(p.x, p.y - 10, '🔗 Verbindung', v.knopf('✂ Trennen', () => { const an = teile.filter(t => t.a === id || t.b === id); an.slice(1).forEach(t => { const w = Math.atan2(E(t.a === id ? t.b : t.a).y - p.y, E(t.a === id ? t.b : t.a).x - p.x), ab = t.typ === 'kabel' ? FANG() + 14 : 22, n2 = neueEcke(p.x + Math.cos(w) * ab, p.y + Math.sin(w) * ab); /* Kabelenden weit genug wegziehen, damit die Lücke deutlich zu sehen ist und nicht sofort wieder einrastet */ if (t.a === id) t.a = n2; else t.b = n2; }); neu(); v.amObjektZu(); }, 'prim')); };
    /* Richtung „nach oben“ eines Bauteils (Glaskolben der Lampe, Schild auf der Gegenseite); Lampe, Quelle und Schalter werden bei Drehung über 90° umgedreht, damit nichts kopfüber steht */
    const oben = (A, B) => { const w = Math.atan2(B.y - A.y, B.x - A.x), s = Math.cos(w) < -.01 ? -1 : 1; return [Math.sin(w) * s, -Math.cos(w) * s]; };
    v.zeiger(C.cv, {
      down: p => { v.amObjektZu();
        if (vm.an) { const k = spitzeHit(p); if (k) { zieh = { spitze: k, dx: vm[k].x - p.x, dy: Math.min(vm[k].y - p.y, p.typ === 'touch' ? -34 : 0) }; vm[k].id = null; vm[k].x = p.x + zieh.dx; vm[k].y = p.y + zieh.dy; neu(); return; }
          if (vmHit(p)) { const m = VMS(), kx = vm.x + 58 * m, ky = vm.y + 88 * m; if (Math.hypot(p.x - kx, p.y - ky) < Math.max(30, 26 * m)) { zieh = { knopf: true }; return; } /* Drehschalter: antippen schaltet um */
            zieh = { vm: true, dx: p.x - vm.x, dy: p.y - vm.y, sx: ['rot', 'schwarz'].map(k => vm[k].id == null ? [vm[k].x - vm.x, vm[k].y - vm.y] : null) }; return; } }
        const kt = kisteTyp(p); if (kt) { const l = LG(kt), a = neueEcke(p.x - l / 2, p.y), b = neueEcke(p.x + l / 2, p.y), t = teil(kt, a, b); zieh = { teil: t, x: p.x, y: p.y, start: new Map([[a, { x: p.x - l / 2, y: p.y }], [b, { x: p.x + l / 2, y: p.y }]]), neu: true, bewegt: true }; neu(); return; }
        let best = null, bd = GRIFF(); for (const [id, q] of ecken) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = id; } }
        if (best != null) { zieh = { ecke: best, x: p.x, y: p.y, bewegt: false }; return; }
        for (let i = teile.length - 1; i >= 0; i--) { const t = teile[i], A = E(t.a), B = E(t.b), [d] = abst(p, A, B), [ox, oy] = oben(A, B), kolben = t.typ === 'lampe' && ansicht === 'echt' && Math.hypot(p.x - (A.x + B.x) / 2 - ox * 34 * SK, p.y - (A.y + B.y) / 2 - oy * 34 * SK) < 26 * SK; /* Lampe: auch der Glaskolben zählt */
          if (d < (t.typ === 'lampe' || t.typ === 'amperemeter' || t.typ === 'batterie' ? 32 : 24) * Math.max(1, SK * .85) || kolben) { const g = gruppe([t.a, t.b]); zieh = { teil: t, x: p.x, y: p.y, start: new Map([...g].map(id => [id, { ...E(id) }])), bewegt: false }; return; } } },
      move: p => { if (!zieh) return;
        if (zieh.knopf) return;
        if (zieh.spitze) { vm[zieh.spitze].x = p.x + zieh.dx; vm[zieh.spitze].y = p.y + zieh.dy; return; }
        if (zieh.vm) { vm.x = L.clamp(p.x - zieh.dx, KW + 4, C.w - 60); vm.y = L.clamp(p.y - zieh.dy, 4, C.h - 60); ['rot', 'schwarz'].forEach((k, i) => { if (zieh.sx[i]) { vm[k].x = vm.x + zieh.sx[i][0]; vm[k].y = vm.y + zieh.sx[i][1]; } }); return; } /* angeschlossene Spitzen bleiben am Stromkreis */
        if (Math.hypot(p.x - zieh.x, p.y - zieh.y) > 6) zieh.bewegt = true; if (!zieh.bewegt) return;
        if (zieh.ecke != null) { const q = E(zieh.ecke), starr = teile.filter(t => t.typ !== 'kabel' && (t.a === zieh.ecke || t.b === zieh.ecke));
          if (starr.length === 1) { const s = starr[0], o = E(s.a === zieh.ecke ? s.b : s.a), w = Math.atan2(p.y - o.y, p.x - o.x); q.x = o.x + Math.cos(w) * s.len; q.y = o.y + Math.sin(w) * s.len; } /* starre Bauteile drehen sich um das andere Ende */
          else { q.x = p.x; q.y = p.y; } return; }
        if (zieh.teil) { const dx = p.x - zieh.x, dy = p.y - zieh.y; zieh.start.forEach((s, id) => { const q = E(id); if (q) { q.x = s.x + dx; q.y = s.y + dy; } }); } },
      up: p => { const zz = zieh; zieh = null; if (!zz) return;
        if (zz.knopf) { setzeModus(vm.modus === 'V' ? 'A' : 'V'); v.aktualisiere(); return; }
        if (zz.spitze) { const q = vm[zz.spitze]; let best = null, bd = FANG(); for (const [id, e] of ecken) { const d = Math.hypot(q.x - e.x, q.y - e.y); if (d < bd) { bd = d; best = id; } } q.id = best; if (best != null) { q.x = E(best).x; q.y = E(best).y; } neu(); v.aktualisiere(); return; } /* Spitze rastet am nächsten Verbindungspunkt ein */
        if (zz.ecke != null) { if (zz.bewegt) { steck(zz.ecke); neu(); } else if (grad(zz.ecke) >= 2) eckeMenue(zz.ecke); v.aktualisiere(); return; }
        if (zz.teil) { const t = zz.teil;
          if (zz.bewegt && p.x < KW) { teile = teile.filter(q => q !== t); aufraeumen(); neu(); v.aktualisiere(); return; } /* zurück in die Kiste = entfernen */
          if (zz.bewegt) { if (zz.start.size === 2 || zz.neu) { steck(t.a); steck(t.b); } neu(); }
          else if (t.typ === 'schalter') { t.offen = !t.offen; hatSchalter = true; neu(); } else einstellen(t); v.aktualisiere(); } } });

    // ---------- Zeichnen: realistische Ansicht ----------
    const tisch = () => { const W = C.w, Hh = C.h, dk = L.dunkel();
      if (ansicht === 'echt') L.mal.platte(c, W, Hh, 'glatt', { kante: true }); /* Experimentiertisch: gemeinsame Aufbauplatte (Kunstharz, anthrazit bzw. hellgrau, Alu-Kantenprofil hinten) – hell/dunkel über malen.js */
      else { c.fillStyle = L.farbe('surface'); c.fillRect(0, 0, W, Hh); c.fillStyle = dk ? 'rgba(255,255,255,.05)' : 'rgba(30,64,120,.08)'; for (let x = KW + 14; x < W; x += 28) for (let y = 14; y < Hh; y += 28) { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); } } /* Karopunkte wie auf Schaltplanpapier */
      /* Bauteil-Kiste */
      /* Bauteil-Kiste als Karte mit Kacheln (Labor-Look: surface / surface2, Radius 10) */
      void dk; M_.karte(c, 4, 4, KW - 8, Hh - 8, { streifen: false }); M_.text(c, 'Bauteil-Kiste', KW / 2, 24, { stufe: 'schild', al: 'center' }); M_.text(c, 'herausziehen ↗', KW / 2, 39, { stufe: 'achse', al: 'center' });
      const fh = (Hh - 50) / KISTE.length; KISTE.forEach((typ, i) => { const y = 44 + i * fh; c.fillStyle = M_.farbe('surface2'); L.rr(c, 10, y + 3, KW - 20, fh - 6, 10); c.fill(); c.strokeStyle = M_.farbe('line'); c.lineWidth = 1; c.stroke();
        const t = { typ, wert: 4.5, nennU: 6, nennI: .5, Imax: 1, offen: true }, l = Math.min(LAENGE[typ] * .72, KW - 26), A = { x: KW / 2 - l / 2, y: y + fh * .5 }, B = { x: KW / 2 + l / 2, y: y + fh * .5 };
        if (ansicht === 'echt') malTeil(t, A, B, null, .72); else malSymbol(t, A, B, null, .8, M_.farbe('text'));
        M_.text(c, NAME[typ], KW / 2, y + fh - 10, { stufe: 'achse', al: 'center', farbe: 'text' }); }); };
    const schattenRR = (x0, y0, b, hh, rad) => { c.fillStyle = 'rgba(30,15,0,.26)'; L.rr(c, x0 + 2, y0 + 4, b, hh, rad); c.fill(); };
    const klemme = (x, y, w) => { M_.schatten(c, x, y + 3, w * .7, w * .2, .3); PG.kugel(c, x, y, w * .23, '#fff4c9', '#8a6212'); c.strokeStyle = 'rgba(90,60,10,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - w * .13, y); c.lineTo(x + w * .13, y); c.stroke(); }; /* Messing-Rändelklemme */
    const malTeil = (t, A, B, er, sk = SK) => { const lg = Math.hypot(B.x - A.x, B.y - A.y), w = Math.atan2(B.y - A.y, B.x - A.x), I = er ? Math.abs(er.I) : 0, flip = Math.cos(w) < -.01;
      c.save(); c.translate(A.x, A.y); c.rotate(w); c.lineCap = 'round';
      const leit = (x1, x2) => { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3.4 * sk; c.beginPath(); c.moveTo(x1, 1.5); c.lineTo(x2, 1.5); c.stroke(); c.strokeStyle = '#b6bcc4'; c.lineWidth = 2.6 * sk; c.beginPath(); c.moveTo(x1, 0); c.lineTo(x2, 0); c.stroke(); }; /* blanker Anschlussdraht */
      const dreh = m => { c.translate(m, 0); if (flip) c.rotate(Math.PI); }; /* Mitte des Bauteils, aufrecht */
      if (t.typ === 'kabel') { const f = netzFarbe.get(t) || KABEL.sonst, heiss = I > 8, d = 7.5 * sk; /* Laborkabel: runde Litze mit Glanz */
        c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = d * 1.25; c.beginPath(); c.moveTo(0, d * .5); c.lineTo(lg, d * .5); c.stroke();
        c.strokeStyle = PG.ton(heiss ? '#f97316' : f, -.4); c.lineWidth = d; c.beginPath(); c.moveTo(0, 0); c.lineTo(lg, 0); c.stroke(); c.strokeStyle = heiss ? '#f97316' : f === KABEL.minus ? '#3a4352' : f; c.lineWidth = d * .74; c.beginPath(); c.moveTo(0, -d * .06); c.lineTo(lg, -d * .06); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = d * .2; c.beginPath(); c.moveTo(3, -d * .27); c.lineTo(lg - 3, -d * .27); c.stroke();
        if (heiss) { c.strokeStyle = `rgba(255,200,80,${.4 + .3 * Math.sin(zeit * 20)})`; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0); c.lineTo(lg, 0); c.stroke(); } }
      else if (t.typ === 'batterie') { /* Spannungsquelle passend zur eingestellten Spannung (4,5 V: Flachbatterie, 1,5/3/6 V: Batteriehalter, sonst Netzgerät), liegt neben der Leitung.
           Anschlussleitungen: schwarz vom Minuspol zum Ende A, rot vom Pluspol zum Ende B. */
        const e = 7.4 * sk, sp = flip ? -1 : 1, art = L.quellenArt(t.wert), my = art === 'flach' ? 1.2 * e : art === 'halter' ? .9 * e : 0;
        c.save(); c.translate(lg / 2, 0); if (flip) c.rotate(Math.PI);
        c.save(); c.translate(0, my); const q = L.malQuelle(c, t.wert, e, sp); c.restore();
        const ader = ([tx, ty], ex, f) => { const sx = Math.sign(ex) || 1, y0 = ty + my; c.lineCap = 'round'; const weg = () => { c.beginPath(); c.moveTo(tx, y0); c.bezierCurveTo(tx + sx * 14 * sk, y0, ex - sx * 16 * sk, 0, ex, 0); };
          c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 6 * sk; c.save(); c.translate(1.5, 2.5); weg(); c.stroke(); c.restore(); c.strokeStyle = PG.ton(f, -.4); c.lineWidth = 5 * sk; weg(); c.stroke(); c.strokeStyle = f === KABEL.minus ? '#3a4352' : f; c.lineWidth = 3.6 * sk; weg(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.1 * sk; c.save(); c.translate(0, -1.1 * sk); weg(); c.stroke(); c.restore();
          if (art === 'netz') { c.fillStyle = PG.ton(f, -.4); c.beginPath(); c.arc(tx, y0, 4.6 * sk, 0, 7); c.fill(); c.fillStyle = f; c.beginPath(); c.arc(tx - .6 * sk, y0 - .6 * sk, 3.4 * sk, 0, 7); c.fill(); } }; /* 4-mm-Stecker in den Buchsen */
        ader(q.minus, -sp * lg / 2, KABEL.minus); ader(q.plus, sp * lg / 2, KABEL.plus);
        if (I > 8) { for (let k = 0; k < 5; k++) { const tt = (zeit * .7 + k / 5) % 1; c.fillStyle = `rgba(120,120,120,${.5 * (1 - tt)})`; c.beginPath(); c.arc(Math.sin(k * 3 + zeit) * 10, my - 3.5 * e - tt * 50, 6 + tt * 14, 0, 7); c.fill(); } } /* Kurzschluss: die Batterie wird heiß */
        c.restore(); }
      else if (t.typ === 'lampe') { /* Glühlampe in E10-Fassung auf einem Sockel mit zwei Klemmen: Messinggewinde, Glaskolben mit Haltedrähten und Wendel */
        const m = lg / 2, w0 = 19 * sk, hell = t.kaputt || !er ? 0 : L.clamp(er.P / (t.nennU * t.nennI), 0, 2.2), an = hell > .02, by = -w0 * 1.42, br = w0 * .9;
        leit(0, m - w0 * .8); leit(m + w0 * .8, lg); c.save(); dreh(m);
        schattenRR(-w0 * 1.08, w0 * .2 - w0 * .51, w0 * 2.16, w0 * .62, w0 * .16); const pg = c.createLinearGradient(0, -w0 * .31, 0, w0 * .31); pg.addColorStop(0, '#64748b'); pg.addColorStop(.25, '#3b4657'); pg.addColorStop(1, '#1f2733'); c.fillStyle = pg; L.rr(c, -w0 * 1.08, -w0 * .31, w0 * 2.16, w0 * .62, w0 * .16); c.fill();
        c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-w0 * .95, -w0 * .27, w0 * 1.9, 1.5); klemme(-w0 * .8, 0, w0); klemme(w0 * .8, 0, w0);
        const mg = c.createLinearGradient(-w0 * .42, 0, w0 * .42, 0); mg.addColorStop(0, '#7d5f17'); mg.addColorStop(.3, '#f3d98a'); mg.addColorStop(.55, '#c79a35'); mg.addColorStop(1, '#6a4f10'); c.fillStyle = mg; L.rr(c, -w0 * .42, -w0 * .5, w0 * .84, w0 * .5, w0 * .08); c.fill();
        c.strokeStyle = 'rgba(70,50,8,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-w0 * .42, -w0 * .4 + i * w0 * .15); c.lineTo(w0 * .42, -w0 * .34 + i * w0 * .15); c.stroke(); } /* Gewinde E10 */
        if (an) M_.leuchten(c, 0, by, w0 * (2.2 + hell * 2.6), [255, 220, 120], Math.min(.95, .35 + hell * .5));
        const kolben = () => { c.beginPath(); c.moveTo(-w0 * .34, -w0 * .5); c.bezierCurveTo(-w0 * .36, -w0 * .78, -br, -w0 * .95, -br, by); c.arc(0, by, br, Math.PI, 0); c.bezierCurveTo(br, -w0 * .95, w0 * .36, -w0 * .78, w0 * .34, -w0 * .5); c.closePath(); };
        const gg = c.createRadialGradient(-br * .3, by - br * .3, br * .1, 0, by, br * 1.25); if (t.kaputt) { gg.addColorStop(0, 'rgba(120,120,125,.55)'); gg.addColorStop(1, 'rgba(60,60,66,.6)'); } else if (an) { gg.addColorStop(0, `rgba(255,253,240,${.7 + Math.min(.28, hell * .3)})`); gg.addColorStop(1, `rgba(255,214,110,${.5 + Math.min(.4, hell * .4)})`); } else { gg.addColorStop(0, 'rgba(248,252,255,.72)'); gg.addColorStop(1, 'rgba(176,200,220,.42)'); }
        kolben(); c.fillStyle = gg; c.fill(); c.strokeStyle = 'rgba(90,108,130,.85)'; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = t.kaputt ? '#57534e' : '#8b8f97'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w0 * .14, -w0 * .5); c.lineTo(-w0 * .3, by + w0 * .05); c.moveTo(w0 * .14, -w0 * .5); c.lineTo(w0 * .3, by + w0 * .05); c.stroke(); /* Haltedrähte */
        c.strokeStyle = an ? `rgb(255,${Math.round(150 + 100 * Math.min(1, hell))},${Math.round(60 * Math.min(1, hell))})` : '#6b6258'; c.lineWidth = an ? 2.2 : 1.4; c.beginPath(); c.moveTo(-w0 * .3, by + w0 * .05); for (let i = 1; i <= (t.kaputt ? 3 : 8); i++) c.lineTo(-w0 * .3 + i * w0 * .075, by + w0 * .05 + (i % 2 ? -1 : 1) * w0 * .09); if (!t.kaputt) c.lineTo(w0 * .3, by + w0 * .05); c.stroke(); /* Glühwendel (durchgebrannt: gerissen) */
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1.5, w0 * .07); c.lineCap = 'round'; c.beginPath(); c.arc(0, by, br * .72, Math.PI * 1.08, Math.PI * 1.4); c.stroke(); /* Glanzlicht */
        c.restore(); }
      else if (t.typ === 'widerstand') { /* Kohleschichtwiderstand: beiger Körper mit Farbringen, verzinnte Anschlussdrähte */
        const m = lg / 2, w0 = 19 * sk; leit(0, m - w0 * .9); leit(m + w0 * .9, lg); c.save(); c.translate(m, 0);
        schattenRR(-w0 * 1.05, -w0 * .42, w0 * 2.1, w0 * .84, w0 * .36); const kg = c.createLinearGradient(0, -w0 * .42, 0, w0 * .42); kg.addColorStop(0, '#f1ddb0'); kg.addColorStop(.45, '#e3cc98'); kg.addColorStop(1, '#b8945c'); c.fillStyle = kg; L.rr(c, -w0 * 1.05, -w0 * .42, w0 * 2.1, w0 * .84, w0 * .36); c.fill();
        c.save(); c.beginPath(); L.rr(c, -w0 * 1.05, -w0 * .42, w0 * 2.1, w0 * .84, w0 * .36); c.clip(); ringe(t.wert || 10).forEach((f, i) => { c.fillStyle = f; c.fillRect(i < 3 ? -w0 * .7 + i * w0 * .36 : w0 * .58, -w0 * .42, w0 * .17, w0 * .84); });
        const og = c.createLinearGradient(0, -w0 * .42, 0, w0 * .42); og.addColorStop(0, 'rgba(255,255,255,.5)'); og.addColorStop(.3, 'rgba(255,255,255,.08)'); og.addColorStop(1, 'rgba(60,35,0,.38)'); c.fillStyle = og; c.fillRect(-w0 * 1.05, -w0 * .42, w0 * 2.1, w0 * .84);
        if (er && er.P > 2) { c.fillStyle = `rgba(239,68,68,${Math.min(.5, er.P / 20)})`; c.fillRect(-w0 * 1.05, -w0 * .42, w0 * 2.1, w0 * .84); } c.restore(); c.restore(); } /* zu große Leistung: Widerstand wird heiß */
      else if (t.typ === 'schalter') { /* Hebelschalter (Messerschalter) schräg von vorn: Isolierstoffsockel, Lagerbock mit Drehachse am Ende A, Kontaktfeder (Gabel) am Ende B,
           Messingmesser mit rotem Isoliergriff. Geschlossen liegt das Messer fast waagerecht in der Gabel, offen ist es hochgeklappt. */
        c.save(); if (flip) { c.translate(lg / 2, 0); c.rotate(Math.PI); c.translate(-lg / 2, 0); }
        const x1 = 16 * sk, x2 = lg - 24 * sk, ya = -9 * sk, ml = x2 - x1 + 20 * sk, wk = t.offen ? -.62 : -.012; leit(0, x1); leit(x2, lg);
        c.fillStyle = 'rgba(0,0,0,.28)'; L.rr(c, x1 - 10 * sk + 3, -5 * sk + 5, x2 - x1 + 22 * sk, 14 * sk, 3 * sk); c.fill();
        let g = c.createLinearGradient(0, -5 * sk, 0, 9 * sk); g.addColorStop(0, '#4b5563'); g.addColorStop(.25, '#1f2937'); g.addColorStop(1, '#0b0f14'); c.fillStyle = g; L.rr(c, x1 - 10 * sk, -5 * sk, x2 - x1 + 22 * sk, 14 * sk, 3 * sk); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x1 - 8 * sk, -4.4 * sk, x2 - x1 + 18 * sk, 1.2 * sk); /* Sockel */
        const mess = (x, y, b, hh) => { const gm = c.createLinearGradient(x, 0, x + b, 0); gm.addColorStop(0, '#8a6414'); gm.addColorStop(.45, '#f8e39a'); gm.addColorStop(1, '#7a5610'); c.fillStyle = gm; c.fillRect(x, y, b, hh); };
        mess(x1 - 3.5 * sk, ya - 1 * sk, 7 * sk, -ya + 1 * sk); mess(x2 + 1.6 * sk, ya - 2.5 * sk, 2.4 * sk, -ya + 2.5 * sk); /* Lagerbock, hintere Gabelzinke */
        c.save(); c.translate(x1, ya); c.rotate(wk); /* Messer mit Griff */
        g = c.createLinearGradient(0, -2 * sk, 0, 2 * sk); g.addColorStop(0, '#fff3c4'); g.addColorStop(.5, '#d9a93c'); g.addColorStop(1, '#7a5610'); c.fillStyle = g; c.fillRect(0, -1.8 * sk, ml - 9 * sk, 3.6 * sk);
        g = c.createLinearGradient(0, -3.6 * sk, 0, 3.6 * sk); g.addColorStop(0, '#f87171'); g.addColorStop(.45, '#dc2626'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; L.rr(c, ml - 11 * sk, -3.6 * sk, 13 * sk, 7.2 * sk, 3 * sk); c.fill(); c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 1; i < 4; i++) c.fillRect(ml - 11 * sk + i * 3.2 * sk, -3.6 * sk, .8 * sk, 7.2 * sk); c.restore();
        mess(x2 - 4 * sk, ya - 2.5 * sk, 2.4 * sk, -ya + 2.5 * sk); /* vordere Gabelzinke */
        PG.kugel(c, x1, ya, 2.4 * sk, '#f1f5f9', '#475569'); [x1, x2].forEach(x => PG.kugel(c, x, 2.2 * sk, 3.2 * sk, '#fde68a', '#7a5610')); /* Drehachse, Anschlussschrauben */
        c.restore(); }
      else if (t.typ === 'sicherung') { /* Feinsicherung (Glasrohr 5 × 20 mm) im Sicherungshalter: Metallkappen, dünner Schmelzdraht; durchgebrannt: Draht gerissen, Glas verrußt */
        const m = lg / 2, sw = 46 * sk, sh = 12 * sk; leit(0, m - sw / 2 - 4 * sk); leit(m + sw / 2 + 4 * sk, lg); c.save(); c.translate(m, 0);
        schattenRR(-sw / 2 - 7 * sk, -sh / 2 - 4 * sk, sw + 14 * sk, sh + 8 * sk, 3 * sk); c.fillStyle = PG.verlauf(c, 0, -sh / 2 - 4 * sk, 0, sh / 2 + 4 * sk, ['#4b5563', '#1f2937', '#0b0f14']); L.rr(c, -sw / 2 - 7 * sk, -sh / 2 - 4 * sk, sw + 14 * sk, sh + 8 * sk, 3 * sk); c.fill(); /* Halter */
        [-1, 1].forEach(s => { c.fillStyle = PG.verlauf(c, 0, -sh / 2 - 3 * sk, 0, sh / 2 + 3 * sk, PG.MESSING); c.fillRect(s * (sw / 2 + 1 * sk) - 2 * sk, -sh / 2 - 3 * sk, 4 * sk, sh + 6 * sk); }); /* Federklemmen */
        c.fillStyle = t.durch ? 'rgba(120,110,100,.55)' : 'rgba(219,234,254,.42)'; L.rr(c, -sw / 2 + 8 * sk, -sh / 2, sw - 16 * sk, sh, 2 * sk); c.fill(); c.strokeStyle = 'rgba(148,163,184,.8)'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = t.durch ? '#44403c' : '#cbd5e1'; c.lineWidth = 1.1; c.beginPath(); if (t.durch) { c.moveTo(-sw / 2 + 8 * sk, .5); c.lineTo(-3 * sk, 1.5); c.moveTo(4 * sk, -1); c.lineTo(sw / 2 - 8 * sk, 0); } else { c.moveTo(-sw / 2 + 8 * sk, .5); c.lineTo(sw / 2 - 8 * sk, -.5); } c.stroke();
        if (t.durch) { c.fillStyle = 'rgba(41,37,36,.45)'; c.beginPath(); c.ellipse(0, 0, 7 * sk, 4 * sk, 0, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-sw / 2 + 9 * sk, -sh / 2 + 1.5 * sk, sw - 18 * sk, 1.4 * sk); /* Glanz am Glas */
        [-1, 1].forEach(s => { c.fillStyle = PG.verlauf(c, 0, -sh / 2, 0, sh / 2, PG.STAHL); L.rr(c, s > 0 ? sw / 2 - 9 * sk : -sw / 2, -sh / 2 - .5 * sk, 9 * sk, sh + 1 * sk, 1.5 * sk); c.fill(); }); /* Metallkappen */
        c.restore(); }
      else if (t.typ === 'amperemeter') { const m = lg / 2; leit(0, m - 20 * sk); leit(m + 20 * sk, lg); c.save(); c.rotate(-w); /* Messgerät immer aufrecht */
        /* zweites Digitalmessgerät, fest im Bereich A: gut lesbare Anzeige (mA unter 1 A), Buchsen COM und A */
        const cx = Math.cos(w) * m, cy = Math.sin(w) * m, bw = 34 * sk, bh = 30 * sk, Ia = er ? Math.abs(er.I) : 0; c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, cx - bw + 3, cy - bh + 4, 2 * bw, 2 * bh, 7 * sk); c.fill();
        const gg = c.createLinearGradient(0, cy - bh, 0, cy + bh); gg.addColorStop(0, '#fde047'); gg.addColorStop(1, '#ca8a04'); c.fillStyle = gg; L.rr(c, cx - bw, cy - bh, 2 * bw, 2 * bh, 7 * sk); c.fill(); c.fillStyle = '#1b2129'; L.rr(c, cx - bw + 4 * sk, cy - bh + 4 * sk, 2 * bw - 8 * sk, 2 * bh - 8 * sk, 5 * sk); c.fill();
        c.fillStyle = '#c3cfb5'; L.rr(c, cx - bw + 8 * sk, cy - bh + 8 * sk, 2 * bw - 16 * sk, 22 * sk, 3); c.fill(); c.fillStyle = '#18220f'; c.font = `700 ${14 * sk}px Consolas, monospace`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(Ia > 10 ? 'OL' : Ia < .9995 ? zk(Ia * 1000, 0) + ' mA' : z(Ia, 2) + ' A', cx, cy - bh + 24 * sk);
        c.fillStyle = '#fde047'; c.font = `800 ${13 * sk}px Segoe UI`; c.fillText('A', cx, cy + bh - 9 * sk); c.fillStyle = '#111'; c.beginPath(); c.arc(cx - 18 * sk, cy + bh - 13 * sk, 3.4 * sk, 0, 7); c.fill(); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(cx + 18 * sk, cy + bh - 13 * sk, 3.4 * sk, 0, 7); c.fill(); c.restore(); }
      c.restore(); };

    // ---------- Zeichnen: Schaltplan (Schaltzeichen nach DIN EN 60617) ----------
    const malSymbol = (t, A, B, er, sk = SK, ink = L.farbe('text')) => { const lg = Math.hypot(B.x - A.x, B.y - A.y), w = Math.atan2(B.y - A.y, B.x - A.x), m = lg / 2, g = 13 * sk, lw = Math.max(2, 2.4 * sk);
      c.save(); c.translate(A.x, A.y); c.rotate(w); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
      const leit = (x1, x2) => { c.beginPath(); c.moveTo(x1, 0); c.lineTo(x2, 0); c.stroke(); };
      const text = (s, x, y, gr, f = ink) => { c.save(); c.translate(x, y); c.rotate(-w); c.fillStyle = f; c.font = `800 ${Math.round(gr)}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 1); c.restore(); };
      const ny = Math.cos(w) < -.01 ? 1 : -1; /* Seite „oben“ für Beschriftungen */
      if (t.typ === 'kabel') leit(0, lg);
      else if (t.typ === 'batterie') { const d = g * .3; leit(0, m - d); leit(m + d, lg); /* Pluspol am Ende B: langer dünner Strich = +, kurzer dicker Strich = − */
        c.beginPath(); c.moveTo(m + d, -g * 1.15); c.lineTo(m + d, g * 1.15); c.stroke(); c.lineWidth = lw * 3; c.lineCap = 'butt'; c.beginPath(); c.moveTo(m - d, -g * .6); c.lineTo(m - d, g * .6); c.stroke();
        text('+', m + d + g * .7, ny * g * 1.05, g * 1.05, sk < 1 ? ink : L.farbe('warn')); text('−', m - d - g * .7, ny * g * 1.05, g * 1.05); }
      else if (t.typ === 'lampe') { const r = g * .95, hell = t.kaputt || !er ? 0 : L.clamp(er.P / (t.nennU * t.nennI), 0, 2.2); leit(0, m - r); leit(m + r, lg); /* Leuchte: Kreis mit Kreuz */
        if (hell > .02) { const gl = c.createRadialGradient(m, 0, r * .3, m, 0, r * (1.7 + hell * 1.6)); gl.addColorStop(0, `rgba(255,214,0,${.35 + .5 * Math.min(1, hell)})`); gl.addColorStop(1, 'rgba(255,214,0,0)'); c.fillStyle = gl; c.beginPath(); c.arc(m, 0, r * (1.7 + hell * 1.6), 0, 7); c.fill(); c.fillStyle = `rgba(255,224,60,${Math.min(1, hell)})`; c.beginPath(); c.arc(m, 0, r, 0, 7); c.fill(); }
        c.beginPath(); c.arc(m, 0, r, 0, 7); c.stroke(); const d = r * .7; c.beginPath(); c.moveTo(m - d, -d); c.lineTo(m + d, d); c.moveTo(m + d, -d); c.lineTo(m - d, d); c.stroke();
        if (t.kaputt) { c.strokeStyle = L.farbe('warn'); c.lineWidth = lw * .8; c.beginPath(); c.moveTo(m - r * 1.4, r * 1.4); c.lineTo(m + r * 1.4, -r * 1.4); c.stroke(); } }
      else if (t.typ === 'widerstand') { leit(0, m - g * 1.3); leit(m + g * 1.3, lg); c.strokeRect(m - g * 1.3, -g * .5, g * 2.6, g); } /* Widerstand: Rechteck */
      else if (t.typ === 'schalter') { /* Schließer: Drehpunkt links, Gegenkontakt rechts als kurzer Querstrich; geschlossen liegt der Hebel leicht schräg auf */
        const s = Math.cos(w) < -.01 ? -1 : 1, x0 = m - s * g, x1 = m + s * g; leit(0, Math.min(x0, x1)); leit(Math.max(x0, x1), lg); c.beginPath(); c.moveTo(x1, 0); c.lineTo(x1, ny * g * .42); c.stroke();
        c.beginPath(); c.moveTo(x0, 0); if (t.offen) c.lineTo(x0 + s * g * 1.95, ny * g * 1.15); else c.lineTo(x0 + s * g * 2.22, ny * g * .466); c.stroke(); c.beginPath(); c.arc(x0, 0, lw * 1.4, 0, 7); c.fill(); }
      else if (t.typ === 'sicherung') { leit(0, m - g * 1.3); leit(m + g * 1.3, lg); c.strokeRect(m - g * 1.3, -g * .45, g * 2.6, g * .9); /* Sicherung: Rechteck mit durchgehendem Strich */
        c.lineWidth = lw * .8; c.beginPath(); if (t.durch) { c.moveTo(m - g * 1.3, 0); c.lineTo(m - g * .3, 0); c.moveTo(m + g * .3, 0); c.lineTo(m + g * 1.3, 0); } else { c.moveTo(m - g * 1.3, 0); c.lineTo(m + g * 1.3, 0); } c.stroke(); }
      else if (t.typ === 'amperemeter') { const r = g * .95; leit(0, m - r); leit(m + r, lg); c.beginPath(); c.arc(m, 0, r, 0, 7); c.stroke(); text('A', m, 0, r * 1.25); }
      c.restore(); };
    /* Vielfachmessgerät im Schaltplan: Kreis mit V bzw. A, Messleitungen als Klammer zu den beiden Anschlusspunkten */
    const malMessSymbol = ink => { if (!vm.an || vm.rot.id == null || vm.schwarz.id == null || vm.rot.id === vm.schwarz.id || !ecken.has(vm.rot.id) || !ecken.has(vm.schwarz.id)) return;
      const p = E(vm.rot.id), q = E(vm.schwarz.id), lg = Math.hypot(q.x - p.x, q.y - p.y); if (lg < 4) return;
      let sx = 0, sy = 0; ecken.forEach(e => { sx += e.x; sy += e.y; }); sx /= ecken.size; sy /= ecken.size;
      let nx = -(q.y - p.y) / lg, ny = (q.x - p.x) / lg; const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; if ((mx - sx) * nx + (my - sy) * ny < 0) { nx = -nx; ny = -ny; }
      const d = 62 * SK, r = 15 * SK, P2 = [p.x + nx * d, p.y + ny * d], Q2 = [q.x + nx * d, q.y + ny * d], M2 = [(P2[0] + Q2[0]) / 2, (P2[1] + Q2[1]) / 2], ux = (q.x - p.x) / lg, uy = (q.y - p.y) / lg;
      c.save(); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = Math.max(2, 2.2 * SK); c.lineCap = 'round';
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(P2[0], P2[1]); c.lineTo(M2[0] - ux * r, M2[1] - uy * r); c.moveTo(q.x, q.y); c.lineTo(Q2[0], Q2[1]); c.lineTo(M2[0] + ux * r, M2[1] + uy * r); c.stroke();
      c.fillStyle = L.farbe('surface'); c.beginPath(); c.arc(M2[0], M2[1], r, 0, 7); c.fill(); c.stroke(); c.fillStyle = ink; c.font = `800 ${Math.round(r * 1.25)}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(vm.modus, M2[0], M2[1] + 1);
      [p, q].forEach(e => { c.beginPath(); c.arc(e.x, e.y, 4 * SK, 0, 7); c.fill(); }); c.textBaseline = 'alphabetic'; c.restore(); };
    const schild = (txt, x, y, farbe) => { c.font = M_.font(14, 600); const tw = c.measureText(txt).width + 16; x = L.clamp(x, KW + tw / 2 + 4, C.w - tw / 2 - 4); M_.schild(c, txt, x, Math.max(16, y), { al: 'center', aktiv: true, farbe }); };
    let ziele = [];
    const malEcke = (id, q) => { const n = grad(id), ziel = ziele.includes(id), spitze = zieh && zieh.spitze && Math.hypot(vm[zieh.spitze].x - q.x, vm[zieh.spitze].y - q.y) < FANG();
      if (ziel || spitze) { c.fillStyle = 'rgba(22,163,74,.22)'; c.beginPath(); c.arc(q.x, q.y, FANG() * .8, 0, 7); c.fill(); c.strokeStyle = '#16a34a'; c.lineWidth = 3; c.setLineDash([6, 4]); c.stroke(); c.setLineDash([]); schild(spitze ? 'Hier anschließen' : 'Hier verbinden', q.x, q.y - FANG() - 14, '#15803d'); }
      else if (zieh && zieh.spitze) { c.strokeStyle = 'rgba(22,163,74,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 12, 0, 7); c.stroke(); }
      if (ansicht === 'plan') { const ink = L.farbe('text'); if (n >= 3) { c.fillStyle = ink; c.beginPath(); c.arc(q.x, q.y, 4.5 * SK, 0, 7); c.fill(); } /* Knotenpunkt */
        else if (n === 1) { c.fillStyle = L.farbe('surface'); c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 4.5 * SK, 0, 7); c.fill(); c.stroke(); } /* offenes Ende (Anschlussstelle) */
        else { c.fillStyle = L.farbe('muted'); c.globalAlpha = .45; c.beginPath(); c.arc(q.x, q.y, 3, 0, 7); c.fill(); c.globalAlpha = 1; } return; }
      /* Steckverbindung: 4-mm-Stecker aufeinander (Rändelhülse) */
      const g = c.createRadialGradient(q.x - 2, q.y - 2, 1, q.x, q.y, 8); g.addColorStop(0, '#f5f5f4'); g.addColorStop(1, n > 1 ? '#57534e' : '#a8a29e'); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(q.x + 1, q.y + 2.5, n > 1 ? 7.5 : 6.5, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, n > 1 ? 7 : 6, 0, 7); c.fill(); c.fillStyle = '#292524'; c.beginPath(); c.arc(q.x, q.y, 2.2, 0, 7); c.fill(); };
    /* Vielfachmessgerät: Gummischutz, LCD, Drehschalter V / A, Buchsen COM und V·A, Messleitungen mit Prüfspitzen (Spitze oben, Griff darunter) */
    const malVoltmeter = () => { if (!vm.an) return; const U = messung(), x = vm.x, y = vm.y, m = VMS(), Am = vm.modus === 'A';
      [['schwarz', '#1f2937', x + 36 * m], ['rot', '#dc2626', x + 80 * m]].forEach(([k, f, bx]) => { const s = vm[k], gl = 44 * SK, gb = 12 * SK; if (s.id != null && ecken.has(s.id)) { s.x = E(s.id).x; s.y = E(s.id).y; }
        PG.kabel(c, bx, y + 138 * m, s.x, s.y + gl + 8, f, { stecker: false, w1: Math.PI / 2, w2: Math.PI / 2, zug: Math.max(50, Math.abs(s.x - bx) * .35), boden: C.h - 8, dick: 4 * SK });
        c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, s.x - gb / 2 + 2, s.y + 12, gb, gl, 5); c.fill(); PG.stab(c, s.x - 1.7, s.y - 1, 3.4, 14, PG.STAHL); c.fillStyle = '#d9dee4'; c.beginPath(); c.moveTo(s.x - 1.7, s.y); c.lineTo(s.x, s.y - 5); c.lineTo(s.x + 1.7, s.y); c.fill();
        c.fillStyle = PG.verlauf(c, s.x - gb / 2, 0, s.x + gb / 2, 0, [PG.ton(f, -.3), PG.ton(f, .3), f, PG.ton(f, -.45)]); L.rr(c, s.x - gb / 2, s.y + 10, gb, gl, 5); c.fill(); L.rr(c, s.x - gb * .75, s.y + 16, gb * 1.5, 5, 2); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) c.fillRect(s.x - gb / 2, s.y + 28 + i * 6, gb, 1.4);
        const pp = potential(s); if (pp) { c.strokeStyle = f === '#1f2937' ? '#94a3b8' : f; c.lineWidth = 2.5; c.beginPath(); c.arc(s.x, s.y, 9, 0, 7); c.stroke(); } });
      c.save(); c.translate(x, y); c.scale(m, m); M_.schatten(c, 58, 154, 124, 8, .3);
      c.fillStyle = PG.verlauf(c, 0, 0, 116, 0, ['#b45309', '#f59e0b', '#fbbf24', '#f59e0b', '#92400e']); L.rr(c, 0, 0, 116, 150, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; L.rr(c, 12, 2, 92, 2.5, 1.2); c.fill();
      c.fillStyle = PG.verlauf(c, 0, 0, 0, 150, ['#39424d', '#1b2129', '#11161c']); L.rr(c, 7, 7, 102, 136, 11); c.fill();
      c.fillStyle = '#0b0f14'; L.rr(c, 12, 12, 92, 38, 5); c.fill(); c.fillStyle = PG.verlauf(c, 0, 14, 0, 48, ['#b4c2a6', '#c8d3ba']); L.rr(c, 14, 14, 88, 34, 3); c.fill();
      const ueber = Am && U != null && Math.abs(U) > 10, txt = U == null ? '– – –' : ueber ? 'OL' : Am ? (Math.abs(U) < .0005 ? '0' : Math.abs(U) < .9995 ? zk(U * 1000, 0) : z(U, 2)) : Math.abs(U) < .005 ? '0,00' : z(U, Math.abs(U) < 10 ? 2 : 1), einh = Am ? (U != null && Math.abs(U) >= .9995 ? 'A' : 'mA') : 'V';
      c.fillStyle = '#18220f'; c.font = '700 21px Consolas, "Courier New", monospace'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(txt, 80, 39); c.font = '700 11px Segoe UI'; c.textAlign = 'left'; c.fillText(einh, 82, 39); c.font = '700 7px Segoe UI'; c.fillText('DC', 17, 23);
      [['V ⎓', -.75, !Am], ['A ⎓', .75, Am]].forEach(([t, a, akt]) => { c.font = `800 ${akt ? 12 : 10}px Segoe UI`; c.textAlign = 'center'; c.fillStyle = akt ? '#fde047' : '#cbd5e1'; c.fillText(t, 58 + Math.sin(a) * 37, 88 - Math.cos(a) * 30 + 4); });
      PG.drehknopf(c, 58, 90, 19, Am ? .75 : -.75, { farbe: '#3a424d', strich: '#fde047' });
      c.fillStyle = '#cbd5e1'; c.font = '700 8.5px Segoe UI'; c.textAlign = 'center'; c.fillText('COM', 36, 126); c.fillText('V · A', 80, 126); PG.buchse(c, 36, 136, 5.5, '#1f2937'); PG.buchse(c, 80, 136, 5.5, '#dc2626'); c.restore();
      if (vm.rot.id == null && vm.schwarz.id == null && !(zieh && zieh.spitze)) { M_.text(c, 'Messspitzen am Griff', x + 58 * m, Math.min(C.h - 22, vm.rot.y + 62 * SK + 18), { stufe: 'leicht', al: 'center', halo: true }); M_.text(c, 'auf zwei Punkte ziehen', x + 58 * m, Math.min(C.h - 7, vm.rot.y + 62 * SK + 34), { stufe: 'leicht', al: 'center', halo: true }); } };
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh); SK = L.clamp(Math.min((W - KW) / 720, Hh / 500), 1, 1.9);
      if (!vm.gesetzt && W > 300) { vm.gesetzt = true; vm.x = W - 116 * VMS() - 14; vm.y = 16; vmParken(); }
      if (!aufgebaut && W > 300) { aufgebaut = true; beispiel('einfach'); }
      /* Überlast: Lampe brennt durch, Sicherung schmilzt */
      let nochmal = false; teile.forEach(t => { const er = R.erg.get(t); if (!er) return;
        if (t.typ === 'lampe' && !t.kaputt) { t.ueber = er.P > 2.2 * t.nennU * t.nennI ? t.ueber + dt : 0; if (t.ueber > .5) { t.kaputt = true; nochmal = true; L.toast('💥 Die Lampe ist durchgebrannt – die Spannung war viel zu hoch für ihre Nennwerte.', 3500); } }
        if (t.typ === 'sicherung' && !t.durch) { t.ueber = Math.abs(er.I) > t.Imax ? t.ueber + dt : 0; if (t.ueber > .15) { t.durch = true; sicherungAus = true; nochmal = true; L.toast('🔥 Die Sicherung ist durchgeschmolzen und hat den Stromkreis unterbrochen.', 3500); } } });
      if (nochmal) { neu(); v.aktualisiere(); }
      const kurz = teile.some(t => t.typ === 'batterie' && Math.abs((R.erg.get(t) || {}).I || 0) > 8), echt = ansicht === 'echt', ink = L.farbe('text');
      tisch(); netzeFaerben();
      if (echt) { teile.forEach(t => { if (t.typ === 'kabel') malTeil(t, E(t.a), E(t.b), R.erg.get(t)); }); teile.forEach(t => { if (t.typ !== 'kabel') malTeil(t, E(t.a), E(t.b), R.erg.get(t)); }); }
      else { teile.forEach(t => malSymbol(t, E(t.a), E(t.b), R.erg.get(t), SK, ink)); malMessSymbol(L.farbe('acc2')); }
      /* Ladungsträger als bewegte Punkte: Elektronen (blau, − → +) oder technische Stromrichtung (rot, + → −); in Quelle und Schalter verdecken Gehäuse bzw. Sockel sie */
      if (richtung !== 'aus') teile.forEach(t => { const er = R.erg.get(t); if (!er || Math.abs(er.I) < 1e-4 || t.typ === 'batterie' || (echt && t.typ === 'schalter')) return; const A = E(t.a), B = E(t.b), lg = Math.hypot(B.x - A.x, B.y - A.y); if (lg < 1) return;
        const el = richtung === 'elektronen', vt = Math.sign(er.I) * Math.min(240, 18 + 110 * Math.abs(er.I)) * (el ? -1 : 1); const ab = echt ? 16 : 22; t.phase = ((t.phase + vt * dt) % ab + ab) % ab;
        const halb = (echt ? { lampe: 23, widerstand: 22, sicherung: 31, amperemeter: 37 } : { lampe: 13, widerstand: 18, sicherung: 18, amperemeter: 13, schalter: 27 })[t.typ] * SK || 0; /* nicht über den Bauteilkörper malen */
        for (let s = t.phase * SK; s < lg; s += ab * SK) { if (Math.abs(s - lg / 2) < halb) continue; const x = A.x + (B.x - A.x) * s / lg, y = A.y + (B.y - A.y) * s / lg; c.fillStyle = el ? '#2563eb' : '#dc2626'; c.beginPath(); c.arc(x, y, 3.2 * SK, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1; c.stroke(); if (el) { c.fillStyle = '#fff'; c.fillRect(x - 1.8, y - .5, 3.6, 1); } } });
      ziele = fangZiele(); ecken.forEach((q, id) => malEcke(id, q));
      if (werte) teile.forEach(t => { if (t.typ === 'kabel' || (echt && t.typ === 'amperemeter')) return; const A = E(t.a), B = E(t.b), er = R.erg.get(t) || { U: 0, I: 0 }, [ox, oy] = oben(A, B), bat = t.typ === 'batterie';
        const txt = bat ? `${z(t.wert, 1)} V` : t.typ === 'widerstand' ? `${zk(t.wert, 0)} Ω` : t.typ === 'lampe' ? (t.kaputt ? 'durchgebrannt' : `${z(er.U, 2)} V · ${z(Math.abs(er.I), 2)} A`) : t.typ === 'sicherung' ? (t.durch ? 'durch' : `${z(t.Imax, 1)} A`) : t.typ === 'amperemeter' ? (Math.abs(er.I) < .9995 ? zk(Math.abs(er.I) * 1000, 0) + ' mA' : z(Math.abs(er.I), 2) + ' A') : t.offen ? 'offen' : 'zu';
        const fs = Math.max(14, Math.round(11 + 2.5 * SK)); c.font = M_.font(fs, 600); const tw = c.measureText(txt).width + 16, ab = (echt ? (bat ? 50 * SK + 10 : 24) : 26) + Math.abs(ox) * tw / 2; /* Schild auf der Gegenseite von Kolben bzw. Beschriftung; bei der Quelle unter dem Gehäuse */
        const x = (A.x + B.x) / 2 - ox * ab, y = (A.y + B.y) / 2 - oy * ab + 4; M_.schild(c, txt, x, y - fs * .25, { al: 'center', px: fs, aktiv: !!(t.kaputt || t.durch), farbe: t.kaputt || t.durch ? 'warn' : null }); });
      malVoltmeter();
      if (kurz || hinweis) { const txt = '⚠ ' + (hinweis || 'Kurzschluss! Plus- und Minuspol sind ohne Lampe oder Widerstand verbunden – der Strom ist sehr groß, Batterie und Kabel werden heiß.'), gr = L.clamp(W / 70, 13, 17), bb = Math.min(W - KW - 40, 860, vm.an && vm.y < 90 && vm.x - KW > 300 ? vm.x - KW - 30 : 1e4); c.font = `700 ${gr}px Segoe UI, sans-serif`; const zeilen = []; let zl = ''; for (const wort of txt.split(' ')) { const t = zl ? zl + ' ' + wort : wort; if (zl && c.measureText(t).width > bb - 28) { zeilen.push(zl); zl = wort; } else zl = t; } zeilen.push(zl);
        c.fillStyle = `rgba(200,30,30,${kurz ? .82 + .13 * Math.sin(zeit * 8) : .95})`; L.rr(c, KW + 16, 10, bb, zeilen.length * gr * 1.35 + 14, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; zeilen.forEach((t, i) => c.fillText(t, KW + 30, 10 + 9 + gr * .9 + i * gr * 1.35)); }
      if (!teile.length) { c.fillStyle = L.farbe('text'); c.font = M_.font(18, 600); c.textAlign = 'center'; c.fillText('Ziehe Bauteile aus der Kiste auf den Tisch – oder wähle rechts ein Beispiel.', KW + (W - KW) / 2, Hh / 2); }
    });
    // ---------- Regler ----------
    const merkeOhm = () => { const am = teile.find(t => t.typ === 'amperemeter' && Math.abs((R.erg.get(t) || {}).I || 0) > 1e-4), w = messung();
      /* Spannung: Vielfachmessgerät im Bereich V; Stromstärke: Amperemeter im Stromkreis oder Vielfachmessgerät im Bereich A */
      const Um = vm.an && vm.modus === 'V' && w != null ? Math.abs(w) : null, Im = am ? Math.abs(R.erg.get(am).I) : vm.an && vm.modus === 'A' && w != null ? Math.abs(w) : null;
      if (Um == null || Im == null || hinweis) { L.toast('Dafür braucht es gleichzeitig eine Spannungs- und eine Strommessung: Amperemeter in Reihe im Stromkreis und die Messspitzen (Bereich V) parallel zum Widerstand – oder das Beispiel „Ohmsches Gesetz“.', 5500); return; }
      ohm.push([Um, Im]); L.toast(`Gemerkt: U = ${z(Um, 2)} V, I = ${Im < .9995 ? zk(Im * 1000, 0) + ' mA' : z(Im, 2) + ' A'} (${ohm.length}. Messwert)`); };
    ansichtWahl = v.wahl([['echt', '🔌 Realistisch'], ['plan', '📐 Schaltplan']], ansicht, w => { ansicht = w; });
    modusWahl = v.wahl([['V', 'Spannung (V) – parallel'], ['A', 'Stromstärke (A) – in Reihe']], vm.modus, w => setzeModus(w));
    v.regler.append(v.titel('Ansicht'), ansichtWahl,
      v.titel('Beispiel aufbauen'), h('div', { class: 'reihe' }, v.knopf('Einfacher Stromkreis', () => beispiel('einfach')), v.knopf('Reihenschaltung', () => beispiel('reihe')), v.knopf('Parallelschaltung', () => beispiel('parallel')), v.knopf('Ohmsches Gesetz', () => beispiel('ohm'))),
      v.knopf('🗑 Tisch leeren', () => { ecken = new Map(); teile = []; v.amObjektZu(); neu(); }, 'warn'),
      v.titel('Vielfachmessgerät'), modusWahl, v.knopf('📟 Messgerät ein/aus', () => { vm.an = !vm.an; neu(); }),
      v.titel('Ohmsches Gesetz messen'), h('div', { class: 'reihe' }, v.knopf('📏 U und I merken', merkeOhm, 'prim'), v.knopf('Messreihe löschen', () => { ohm = []; })),
      v.titel('Ladungsträger zeigen'), v.wahl([['aus', 'aus'], ['technisch', 'Strom (+ → −)'], ['elektronen', 'Elektronen (− → +)']], richtung, w => { richtung = w; }),
      v.knopf('🏷 Werte ein/aus', () => { werte = !werte; }),
      v.text('Bedienung: Bauteile aus der Kiste links ziehen. Enden zusammenschieben = verbinden (grüner Kreis „Hier verbinden“). Verbindungspunkt antippen = trennen. Bauteil antippen = einstellen, Schalter antippen = umschalten. Zurück in die Kiste ziehen = entfernen. Messgerät: Messspitzen am Griff anfassen und auf zwei Verbindungspunkte ziehen – sie rasten ein. Spannung: an beide Anschlüsse des Bauteils (parallel). Stromstärke: Verbindung trennen und die Lücke mit den Messspitzen schließen (in Reihe) – oder das Amperemeter aus der Kiste einbauen. Der Drehschalter am Gerät lässt sich antippen.'),
      v.text('Modell: Kabel, Schalter und Amperemeter fast ohne Widerstand, Lampe vereinfacht als fester Widerstand (Nennspannung : Nennstrom), Spannungsquelle mit Innenwiderstand 0,2 Ω.'));
    // ---------- Anleitung ----------
    const lampen = () => teile.filter(t => t.typ === 'lampe').map(t => R.erg.get(t) || { U: 0, I: 0, P: 0 }), leuchtet = e => e.P > .05;
    const quelle = () => teile.filter(t => t.typ === 'batterie').map(t => R.erg.get(t) || { U: 0, I: 0 }), ub = () => quelle().reduce((s, e) => s + e.U, 0), ib = () => Math.max(0, ...quelle().map(e => Math.abs(e.I)));
    const istReihe = () => { const l = lampen(); return l.length === 2 && l.every(leuchtet) && Math.abs(Math.abs(l[0].I) - Math.abs(l[1].I)) < 1e-3 && Math.abs(l[0].U + l[1].U - ub()) < .05 * ub(); };
    const istParallel = () => { const l = lampen(); return l.length === 2 && l.every(leuchtet) && Math.abs(l[0].U - l[1].U) < .02 && Math.abs(Math.abs(l[0].I) + Math.abs(l[1].I) - ib()) < .02 * ib(); };
    v.schritte([
      { text: 'Baue einen <b>einfachen Stromkreis</b> aus Batterie, Lampe und Kabeln (oder Beispiel wählen). Die Lampe muss leuchten.', pruef: () => lampen().some(leuchtet), tipp: 'Der Strom braucht einen geschlossenen Weg: vom Pluspol durch die Lampe zurück zum Minuspol.' },
      { text: 'Baue einen <b>Schalter</b> ein und schalte die Lampe <b>aus und wieder an</b>.', pruef: () => hatSchalter && teile.some(t => t.typ === 'schalter' && !t.offen) && lampen().some(leuchtet), tipp: 'Schalter antippen.' },
      { text: 'Schalte in den Ansichten <b>🔌 Realistisch</b> und <b>📐 Schaltplan</b> hin und her. Welches Schaltzeichen gehört zu welchem Bauteil?', pruef: () => ansicht === 'plan' },
      { text: 'Miss die <b>Stromstärke</b>: Baue das <b>Amperemeter</b> aus der Kiste <b>in Reihe</b> ein (oder Vielfachmessgerät im Bereich A in eine Lücke).', pruef: () => !hinweis && (teile.some(t => t.typ === 'amperemeter' && Math.abs((R.erg.get(t) || {}).I || 0) > .01) || (vm.modus === 'A' && Math.abs(messung() || 0) > .01)), tipp: 'Der ganze Strom muss durch das Messgerät fließen – also mitten in den Kreis, nicht daneben.' },
      { text: 'Miss mit dem <b>Vielfachmessgerät</b> (Bereich V) die <b>Spannung an der Lampe</b>: rote und schwarze Messspitze auf die beiden Verbindungspunkte neben der Lampe ziehen (<b>parallel</b>).', pruef: () => { const U = messung(); return vm.modus === 'V' && U != null && Math.abs(U) > .5 && !hinweis; }, tipp: 'Die Messspitzen am Griff anfassen. Ein grüner Kreis zeigt, wo die Spitze einrastet.' },
      { text: '<b>Reihenschaltung:</b> Zwei Lampen <b>hintereinander</b> (oder Beispiel). Wie hell leuchten sie im Vergleich zu einer Lampe? Miss die Teilspannungen.', pruef: istReihe, tipp: 'In Reihe heißt: Der Strom muss erst durch die eine, dann durch die andere Lampe.' },
      { text: '<b>Parallelschaltung:</b> Zwei Lampen <b>nebeneinander</b>, jede in einem eigenen Zweig (oder Beispiel). Vergleiche Helligkeit und Stromstärken.', pruef: istParallel, tipp: 'Beide Lampen sind direkt mit beiden Polen verbunden.' },
      { text: '<b>Ohmsches Gesetz:</b> Beispiel „Ohmsches Gesetz“ laden. Spannung der Quelle in Schritten ändern und jedes Mal „📏 U und I merken“ (mindestens 3 Messwerte).', pruef: () => ohm.length >= 3, tipp: 'Quelle antippen und die Spannung mit + und − ändern.' },
      { text: '<b>Kurzschluss:</b> Verbinde die Pole der Quelle direkt mit einem Kabel. Baue dann eine <b>Sicherung</b> in den Kreis ein – was passiert?', pruef: () => sicherungAus, tipp: 'Sicherung aus der Kiste in die Leitung einbauen, dann den Kurzschluss herstellen.' },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche die Messwerte mit den Regeln.' }]);
    // ---------- Auswertung ----------
    v.live = true;
    v.auswertung(() => { const zeilen = [], nr = {};
      teile.forEach(t => { if (t.typ === 'kabel') return; const e = R.erg.get(t) || { U: 0, I: 0, P: 0 }; nr[t.typ] = (nr[t.typ] || 0) + 1; const Rw = t.typ === 'lampe' ? (t.kaputt ? null : lampeR(t)) : t.typ === 'widerstand' ? t.wert : null, offen = (t.typ === 'schalter' && t.offen) || t.kaputt || t.durch;
        zeilen.push([`${NAME[t.typ]} ${nr[t.typ]}`, t.typ === 'schalter' ? (t.offen ? 'offen' : 'geschlossen') : z(e.U, 2) + ' V', offen ? '–' : z(Math.abs(e.I), 3) + ' A', Rw ? zk(Rw, 1) + ' Ω' : '–', ['lampe', 'widerstand', 'batterie'].includes(t.typ) ? z(e.P, 2) + ' W' : '–']); });
      const aus = [];
      if (teile.some(t => t.typ === 'batterie' && Math.abs((R.erg.get(t) || {}).I || 0) > 8)) aus.push(v.merke('⚠ Kurzschluss:', 'Plus- und Minuspol sind ohne Lampe oder Widerstand direkt verbunden. Der Strom wird sehr groß – das ist gefährlich.'));
      aus.push(zeilen.length ? v.tabelle(['Bauteil', 'Spannung U', 'Stromstärke I', 'Widerstand R', 'Leistung P'], zeilen) : v.text('Noch keine Bauteile auf dem Tisch.'));
      const l = lampen();
      if (istReihe()) aus.push(v.merke('Reihenschaltung erkannt:', `Durch beide Lampen fließt der gleiche Strom: I₁ = I₂ = ${z(Math.abs(l[0].I), 3)} A. Die Teilspannungen addieren sich: U₁ + U₂ = ${z(l[0].U, 2)} V + ${z(l[1].U, 2)} V = ${z(l[0].U + l[1].U, 2)} V.`));
      else if (istParallel()) aus.push(v.merke('Parallelschaltung erkannt:', `An beiden Lampen liegt die gleiche Spannung: U₁ = U₂ = ${z(l[0].U, 2)} V. Die Ströme addieren sich: I₁ + I₂ = ${z(Math.abs(l[0].I), 3)} A + ${z(Math.abs(l[1].I), 3)} A = ${z(Math.abs(l[0].I) + Math.abs(l[1].I), 3)} A (Gesamtstrom ${z(ib(), 3)} A).`));
      aus.push(v.merke('Reihenschaltung:', 'Überall fließt der gleiche Strom; die Spannung der Quelle teilt sich auf die Bauteile auf. Fällt eine Lampe aus, gehen alle aus.'),
        v.merke('Parallelschaltung:', 'An jedem Zweig liegt die volle Spannung der Quelle; die Ströme der Zweige addieren sich zum Gesamtstrom. Jede Lampe leuchtet unabhängig von den anderen.'),
        v.merke('Messen:', 'Spannungsmesser (Voltmeter) parallel zum Bauteil, Strommesser (Amperemeter) in Reihe in den Stromkreis.'),
        v.merke('Kurzschluss:', 'Ohne Verbraucher ist der Widerstand fast null – der Strom wird sehr groß, Kabel und Batterie werden heiß. Eine Sicherung unterbricht dann den Stromkreis.'),
        v.merke('Ohmsches Gesetz:', 'R = U : I. Bei einem festen Widerstand ist die Stromstärke proportional zur Spannung.'));
      if (ohm.length) { const pkt = ohm.slice().sort((p, q) => p[0] - q[0]);
        aus.push(v.titel('Messreihe Ohmsches Gesetz'), v.tabelle(['U in V', 'I in A', 'R = U : I in Ω'], pkt.map(([u, i]) => [z(u, 2), z(i, 3), i > 1e-6 ? z(u / i, 1) : '–'])),
          v.diagramm({ xLabel: 'Spannung U in V', yLabel: 'Stromstärke I in A', reihen: [{ name: 'Messwerte', farbe: L.farbe('acc2'), punkte: pkt, linie: false }], linien: [{ x1: 0, y1: 0, x2: pkt.at(-1)[0] * 1.1, y2: pkt.at(-1)[1] * 1.1, strich: true, farbe: L.farbe('muted') }] })); }
      else aus.push(v.text('Tipp: Beispiel „Ohmsches Gesetz“ laden, die Spannung der Quelle ändern und jeweils „📏 U und I merken“ – dann erscheint hier ein U-I-Diagramm.'));
      return aus; });
    v.intern = { ecken: () => ecken, teile: () => teile, R: () => R, beispiel, vm, messung, hinweis: () => hinweis, neu: () => neu(), setzeModus, ansicht: w => { ansicht = w; ansichtWahl.setze(w); }, merkeOhm, ohm: () => ohm,
      roh: { teil, neueEcke }, schalte: i => { const s = teile.filter(t => t.typ === 'schalter')[i]; s.offen = !s.offen; hatSchalter = true; neu(); }, einstellen: i => einstellen(teile.filter(t => t.typ !== 'kabel')[i]) }; /* für Tests */
  }
});
}

// =====================================================================
// Freier Fall: zwei Körper gleichzeitig fallen lassen – in Luft oder im Vakuum.
// Bewegungsgleichung: m·a = m·g − ½·ρ·c_w·A·v²   (im Vakuum ohne Luftwiderstand)
// =====================================================================
const G = 9.81, RHO_LUFT = 1.2;
const KOERPER = {
  eisen: { name: 'Eisenkugel', m: 0.89, A: Math.PI * 0.03 ** 2, cw: 0.45, farbe: '#64748b', r: 1, form: 'kugel', info: 'Ø 6 cm, 890 g' },
  styropor: { name: 'Styroporkugel', m: 0.0034, A: Math.PI * 0.03 ** 2, cw: 0.45, farbe: '#f8fafc', r: 1, form: 'kugel', info: 'Ø 6 cm, 3,4 g' },
  tennis: { name: 'Tennisball', m: 0.058, A: Math.PI * 0.0335 ** 2, cw: 0.55, farbe: '#d9f99d', r: 1.1, form: 'kugel', info: 'Ø 6,7 cm, 58 g' },
  papierkugel: { name: 'Papier (zerknüllt)', m: 0.005, A: Math.PI * 0.025 ** 2, cw: 0.6, farbe: '#e5e7eb', r: .85, form: 'knaeuel', info: 'Ø 5 cm, 5 g' },
  papier: { name: 'Blatt Papier (flach)', m: 0.005, A: 0.21 * 0.297, cw: 1.2, farbe: '#ffffff', r: 1, form: 'blatt', info: 'DIN A4, 5 g' },
  feder: { name: 'Feder', m: 0.00003, A: 0.0006, cw: 1.0, farbe: '#d6c7a3', r: 1, form: 'feder', info: '0,03 g' }
};
L.versuch({ id: 'freierfall', fach: 'physik', bereich: 'Mechanik', icon: '🪶', titel: 'Freier Fall & Luftwiderstand', jg: '7–10',
  kurz: 'Zwei Körper gleichzeitig fallen lassen – in Luft oder im luftleeren Rohr. Fallzeit, Geschwindigkeit, s-t- und v-t-Diagramm.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let wahl = ['eisen', 'feder'], vakuum = true, hoehe = 2, tempo = 1, laeuft = false, t = 0, kz = [], verlauf = [[], []], laeufe = [];
    let blitze = [[], []], naechsterBlitz = 0, strobo = true;
    const blitzAbstand = () => hoehe <= 3 ? 0.1 : hoehe <= 15 ? 0.2 : 0.5;
    const reset = () => { laeuft = false; t = 0; kz = wahl.map(() => ({ s: 0, v: 0, unten: null })); verlauf = [[], []]; blitze = [[], []]; naechsterBlitz = 0; };
    reset();
    const schritt = dts => { // feste Schrittweite 1 ms (stabil, genau genug)
      for (let i = 0; i < 2; i++) { const k = kz[i], K = KOERPER[wahl[i]]; if (k.unten != null) continue;
        const a = G - (vakuum ? 0 : 0.5 * RHO_LUFT * K.cw * K.A * k.v * k.v / K.m), v0 = k.v; k.v += a * dts; k.s += (v0 + k.v) / 2 * dts; // Mittelwert-Verfahren: bei konstanter Beschleunigung exakt
        if (k.s >= hoehe) { const ueber = (k.s - hoehe) / Math.max(k.v, 1e-9); k.unten = t + dts - ueber; k.s = hoehe; } }
      t += dts;
      if (t >= naechsterBlitz - 1e-9) { kz.forEach((k, i) => { if (k.unten == null || k.unten > naechsterBlitz - 1e-6) blitze[i].push(k.s); }); naechsterBlitz += blitzAbstand(); } // Stroboskop
    };
    let aufz = 0;
    v.loop(dt => {
      if (laeuft) { const ziel = dt * tempo; let n = Math.round(ziel / 0.001); while (n-- > 0) { schritt(0.001); aufz += 0.001;
          if (aufz >= Math.max(0.01, hoehe / 400)) { aufz = 0; kz.forEach((k, i) => { if (k.unten == null || !verlauf[i].length || verlauf[i].at(-1)[1] < hoehe) verlauf[i].push([t, k.s, k.v]); }); } }
        if (kz.every(k => k.unten != null) || t > 300) { laeuft = false; laeufe.push({ hoehe, vakuum, koerper: wahl.slice(), zeiten: kz.map(k => k.unten), vEnde: kz.map(k => k.v) }); v.aktualisiere(); } }
      zeichne();
    });
    function zeichne() {
      const W = C.w, H = C.h, M = L.mal; c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .93, { raum: true }), top = 80, unten = tisch - 50, rx = W / 2 - 150, rw = 300, ink = L.farbe('text');
      // Fallrohr aus Glas mit Metallkappen, Pumpe und Druckanzeige
      const rohr = k => { k.beginPath(); k.rect(rx, top - 30, rw, unten - top + 56); };
      M.glas(c, rohr, { x: rx, y: top - 30, w: rw, h: unten - top + 56 }, vakuum ? null : () => { c.fillStyle = 'rgba(186,230,253,.10)'; c.fillRect(rx, top - 30, rw, unten - top + 56); });
      /* Verschlusskappen aus Aluminium: Flansch mit Gummidichtung, Schrauben, Glanzkante */
      const kappe = (y, unten2) => { c.fillStyle = M.metall(c, 0, y, 0, 22, true, 'stahl'); L.rr(c, rx - 12, y, rw + 24, 22, 5); c.fill(); c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(rx - 8, y + 2, rw + 16, 1.4); c.fillStyle = '#1d2229'; c.fillRect(rx - 2, unten2 ? y - 3 : y + 21, rw + 4, 3); /* Dichtring */
        for (const sx of [rx - 2, rx + rw / 2, rx + rw + 2]) { c.fillStyle = M.metall(c, sx - 4, 0, 8, 0, false, 'chrom'); c.beginPath(); c.arc(sx, y + 11, 4, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,38,48,.6)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.moveTo(sx - 2.6, y + 11); c.lineTo(sx + 2.6, y + 11); c.stroke(); } };
      M.schatten(c, W / 2, unten + 50, rw + 70, 8, .34); kappe(top - 50, false); kappe(unten + 26, true);
      /* Vakuumpumpe mit Manometer (Zeiger 0 … 1000 hPa), Vakuumschlauch aus dickwandigem Gummi */
      const px = rx + rw + 100, pw = 128, ph = 96, py = tisch - ph - 4;
      M.schlauch(c, [rx + rw + 12, unten + 37, rx + rw + 46, unten + 40, px - pw / 2 - 18, py + ph * .55, px - pw / 2, py + ph * .62], [176, 58, 36], 9);
      L.pg.gehaeuse(c, px - pw / 2, py, pw, ph, { farbe: '#3a4350', front: '#4a5463' });
      L.pg.zeigerfeld(c, px - pw / 2 + 9, py + 9, pw - 18, ph * .52, (vakuum ? 2 : 1013) / 1000, { zahlen: ['0', '500', '1000'], teile: 10, einheit: 'hPa', farbe: '#c81e1e' });
      c.fillStyle = '#e2e8f0'; c.font = '600 11px Segoe UI'; c.textAlign = 'center'; c.fillText(vakuum ? '≈ 0 hPa' : '1013 hPa', px, py + ph * .52 + 26); c.fillStyle = L.farbe('muted'); c.fillText('Vakuumpumpe', px, py - 8);
      if (vakuum) L.mal.leuchten(c, px + pw / 2 - 14, py + ph - 14, 10, [74, 222, 128], .5); c.fillStyle = vakuum ? '#4ade80' : '#14532d'; c.beginPath(); c.arc(px + pw / 2 - 14, py + ph - 14, 3.2, 0, 7); c.fill();
      c.fillStyle = ink; c.font = '700 16px Segoe UI'; c.fillText(vakuum ? 'Vakuum (Luft abgepumpt)' : 'mit Luft gefüllt', W / 2, top - 62);
      // Maßstab
      c.textAlign = 'right'; c.font = '13px Segoe UI'; c.strokeStyle = ink; c.lineWidth = 1;
      const st = [0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 20, 25].find(x => hoehe / x <= 10);
      for (let m = 0; m <= hoehe + 1e-9; m += st) { const y = top + m / hoehe * (unten - top); c.beginPath(); c.moveTo(rx - 10, y); c.lineTo(rx, y); c.stroke(); c.fillStyle = ink; c.fillText(zk(m, 2) + ' m', rx - 14, y + 4); }
      { const pg = c.createLinearGradient(0, unten + 16, 0, unten + 26); pg.addColorStop(0, '#6b7686'); pg.addColorStop(.3, '#4b5563'); pg.addColorStop(1, '#262c35'); c.fillStyle = pg; L.rr(c, rx + 6, unten + 16, rw - 12, 10, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(rx + 10, unten + 17, rw - 20, 1.2); } /* Auffangpolster (Schaumstoff) */
      // Stroboskop: blasse Abbilder in festen Zeitabständen
      if (strobo) for (let i = 0; i < 2; i++) { const K = KOERPER[wahl[i]], x = rx + rw * (i ? .72 : .28); c.globalAlpha = .28; for (const sp of blitze[i]) { const y = top + sp / hoehe * (unten - top); c.fillStyle = K.farbe === '#ffffff' || K.farbe === '#f8fafc' ? '#cbd5e1' : K.farbe; c.beginPath(); c.arc(x, y, 9 * K.r, 0, 7); c.fill(); } c.globalAlpha = 1; }
      // Körper
      for (let i = 0; i < 2; i++) { const K = KOERPER[wahl[i]], k = kz[i], x = rx + rw * (i ? .72 : .28), y = top + k.s / hoehe * (unten - top), r = 16 * K.r;
        if (laeuft && k.unten == null && k.v > 1) { c.strokeStyle = 'rgba(148,163,184,.35)'; c.lineWidth = r * 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - Math.min(60, k.v * 4)); c.lineTo(x, y); c.stroke(); } // Bewegungsunschärfe
        c.save(); c.translate(x, y);
        if (K.form === 'blatt') { /* DIN-A4-Blatt flach liegend, schräg von vorn gesehen: helle Oberseite, schmale Schattenkante */
          M.schatten(c, 0, 8, 70, 3, .12); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-30, -5); c.lineTo(36, -5); c.lineTo(32, 3); c.lineTo(-34, 3); c.closePath(); const bg = c.createLinearGradient(-34, 0, 36, 0); bg.addColorStop(0, '#f1f4f7'); bg.addColorStop(.4, '#ffffff'); bg.addColorStop(1, '#dfe4ea'); c.fillStyle = bg; c.fill();
          c.fillStyle = '#b8c1cc'; c.fillRect(-34, 3, 66, 1.6); c.strokeStyle = 'rgba(100,116,139,.7)'; c.lineWidth = .9; c.stroke(); }
        else if (K.form === 'feder') { // Vogelfeder: Kiel, Schaft und zwei Fahnen aus feinen Ästen (leicht schräg liegend)
          c.rotate(-.35); const L0 = 26, sch = u => [-L0 + u * 2 * L0, -Math.sin(u * Math.PI) * 4]; // Schaft leicht gebogen
          const breite = u => u < .12 ? 0 : 9.5 * Math.sin(Math.min(1, (u - .12) / .8) * Math.PI * .92);
          const fg = c.createLinearGradient(0, -12, 0, 12); fg.addColorStop(0, '#f8f4ea'); fg.addColorStop(.5, '#e7dcc2'); fg.addColorStop(1, '#c9b48a'); c.fillStyle = fg; c.beginPath();
          for (let i = 0; i <= 24; i++) { const u = i / 24, [x, y] = sch(u); c.lineTo(x + breite(u) * .35, y - breite(u)); } for (let i = 24; i >= 0; i--) { const u = i / 24, [x, y] = sch(u); c.lineTo(x + breite(u) * .35, y + breite(u) * .85); } c.closePath(); c.fill();
          c.strokeStyle = 'rgba(120,98,60,.45)'; c.lineWidth = .7; for (let i = 3; i <= 23; i++) { const u = i / 24, [x, y] = sch(u), b = breite(u); c.beginPath(); c.moveTo(x, y); c.lineTo(x + b * .45, y - b); c.moveTo(x, y); c.lineTo(x + b * .45, y + b * .85); c.stroke(); }
          c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = sch(i / 20); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-L0 - 2, 1); c.lineTo(-L0 + 6, 0); c.stroke(); }
        else if (K.form === 'knaeuel') { /* zerknülltes Papier: unregelmäßiger Umriss, Knickkanten mit Licht und Schatten */
          const pkt = []; for (let a = 0; a < 6.28; a += .45) pkt.push([a, r * (0.8 + 0.14 * Math.sin(a * 5) + .06 * Math.cos(a * 11))]);
          const pg = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); pg.addColorStop(0, '#ffffff'); pg.addColorStop(.6, '#e6e9ed'); pg.addColorStop(1, '#a9b2bd'); c.fillStyle = pg; c.beginPath(); pkt.forEach(([a, rr]) => c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(71,85,105,.7)'; c.lineWidth = 1; c.stroke();
          c.lineWidth = .9; [[-.6, -.5, .1, .2, .5, -.3], [-.4, .5, 0, .1, .3, .6], [.2, -.7, .05, -.1, -.5, .3]].forEach(([a, b, d, e, f, g]) => { c.strokeStyle = 'rgba(100,116,139,.55)'; c.beginPath(); c.moveTo(a * r, b * r); c.lineTo(d * r, e * r); c.lineTo(f * r, g * r); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(a * r - .8, b * r - .8); c.lineTo(d * r - .8, e * r - .8); c.stroke(); }); }
        else { /* Kugel: Licht von oben links, Glanzpunkt, Schattenseite unten rechts; je nach Stoff eigene Oberfläche */
          const st = { eisen: ['#e3e8ee', '#7b8592', '#2a3038'], styropor: ['#ffffff', '#eef1f4', '#a9b3bf'], tennis: ['#f4ffa0', '#cde14a', '#7f9418'] }[wahl[i]] || ['#ffffff', K.farbe, '#64748b'];
          const kg = c.createRadialGradient(-r * .38, -r * .42, r * .05, 0, 0, r); kg.addColorStop(0, st[0]); kg.addColorStop(.55, st[1]); kg.addColorStop(1, st[2]); c.fillStyle = kg; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
          c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip();
          if (wahl[i] === 'styropor') { c.strokeStyle = 'rgba(120,135,150,.22)'; c.lineWidth = .7; for (let q = 0; q < 26; q++) { const a = q * 2.4, d = r * ((q * .37) % 1); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r * .16, 0, 7); c.stroke(); } } /* verschweißte Schaumperlen */
          if (wahl[i] === 'tennis') { c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = Math.max(1.6, r * .1); c.beginPath(); c.arc(-r * 1.05, 0, r * .78, -1.1, 1.1); c.stroke(); c.beginPath(); c.arc(r * 1.05, 0, r * .78, Math.PI - 1.1, Math.PI + 1.1); c.stroke(); } /* Naht */
          if (wahl[i] === 'eisen') { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-r, r * .25, r * 2, r * .12); } /* Spiegelung der hellen Tischkante */
          c.restore();
          c.fillStyle = `rgba(255,255,255,${wahl[i] === 'eisen' ? .9 : .55})`; c.beginPath(); c.ellipse(-r * .38, -r * .45, r * .2, r * .13, -.6, 0, 7); c.fill();
          c.strokeStyle = 'rgba(30,41,59,.45)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
        c.restore();
        c.fillStyle = ink; c.textAlign = 'center'; c.font = '600 15px Segoe UI'; c.fillText(K.name, x, tisch + 20);
        c.font = '600 13px Segoe UI'; const vt = k.unten != null ? `unten nach ${z(k.unten, 2)} s` : `v = ${z(k.v, 2)} m/s`, vw = c.measureText(vt).width + 12;
        c.fillStyle = L.dunkel() ? 'rgba(15,23,42,.78)' : 'rgba(255,255,255,.85)'; L.rr(c, x - vw / 2, tisch + 26, vw, 18, 6); c.fill();
        c.fillStyle = k.unten != null ? L.farbe('gut') : ink; c.fillText(vt, x, tisch + 39.5);
      }
      c.fillStyle = ink; c.font = '700 26px Segoe UI'; c.textAlign = 'left'; c.fillText(`t = ${z(t, 2)} s`, 20, 40);
      if (strobo) { c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Stroboskop: alle ${zk(blitzAbstand(), 1)} s ein Bild`, 20, 62); }
    }
    // Regler
    const anz = v.anzeige(), tick = setInterval(() => { anz.innerHTML = kz.map((k, i) => `<b>${KOERPER[wahl[i]].name}:</b> s = ${z(k.s, 2)} m, v = ${z(k.v, 2)} m/s` + (k.unten != null ? ` – unten nach <b>${z(k.unten, 2)} s</b>` : '')).join('<br>'); }, 100);
    v.ende.push(() => clearInterval(tick));
    const opt = Object.entries(KOERPER).map(([k, K]) => [k, K.name]);
    const wahlL = v.wahl(opt, wahl[0], w => { wahl[0] = w; reset(); }), wahlR = v.wahl(opt, wahl[1], w => { wahl[1] = w; reset(); });
    v.regler.append(v.titel('Umgebung'), v.wahl([[true, '🫙 Vakuum'], [false, '💨 Luft']], vakuum, w => { vakuum = w; reset(); }),
      v.slider({ label: 'Fallhöhe', min: 1, max: 50, step: 1, wert: hoehe, einheit: 'm', onInput: x => { hoehe = x; reset(); } }),
      v.titel('Körper links'), wahlL, v.titel('Körper rechts'), wahlR,
      v.titel('Zeit'), v.wahl([[0.25, 'Zeitlupe ¼'], [1, 'Echtzeit'], [4, 'Zeitraffer 4×']], tempo, w => { tempo = w; }),
      v.titel('Stroboskop-Aufnahme'), v.wahl([[true, 'an'], [false, 'aus']], strobo, w => { strobo = w; }),
      h('div', { class: 'reihe' }, v.knopf('▶ Fallen lassen', () => { reset(); laeuft = true; }, 'prim'), v.knopf('↺ Nach oben', () => reset())), anz,
      v.text('Daten: ' + Object.values(KOERPER).map(K => `${K.name} (${K.info})`).join(' · ') + '. Das Blatt fällt im Modell flach ohne Flattern.'));
    v.intern = { lauf: (hh, vak, w) => { hoehe = hh; vakuum = vak; wahl = w.slice(); reset(); while (kz.some(k => k.unten == null) && t < 400) schritt(0.001); return kz.map(k => ({ t: k.unten, v: k.v })); } }; // für Tests
    v.schritte([
      { text: 'Stelle <b>🫙 Vakuum</b> ein. Links eine <b>Eisenkugel</b>, rechts eine <b>Feder</b>. Was vermutest du: Was ist zuerst unten?', pruef: () => vakuum && wahl.includes('eisen') && wahl.includes('feder') },
      { text: 'Tippe auf <b>▶ Fallen lassen</b> und beobachte.', ziel: 'Versuch im Vakuum durchführen.', pruef: () => laeufe.some(l => l.vakuum && l.koerper.includes('feder')), tipp: 'Mit „Zeitlupe ¼“ siehst du genauer hin.' },
      { text: 'Stelle auf <b>💨 Luft</b> um und lass beide noch einmal fallen. Was ändert sich?', ziel: 'Versuch in Luft mit Feder durchführen.', pruef: () => laeufe.some(l => !l.vakuum && l.koerper.includes('feder')) },
      { text: 'Gleiche Größe, andere Masse: <b>Eisenkugel</b> gegen <b>Styroporkugel</b> – in <b>Luft</b> bei <b>20 m</b> oder mehr.', ziel: 'Eisen gegen Styropor in Luft, mindestens 20 m.', pruef: () => laeufe.some(l => !l.vakuum && l.hoehe >= 20 && l.koerper.includes('eisen') && l.koerper.includes('styropor')), tipp: 'Beide Kugeln haben dieselbe Form – nur die Masse ist verschieden.' },
      { text: 'Öffne die <b>📊 Auswertung</b>: Vergleiche die gemessenen Fallzeiten mit der Formel t = √(2h : g).' }
    ]);
    v.live = true;
    v.auswertung(() => {
      const out = [];
      const fb = [L.farbe('acc2'), L.farbe('che')];
      if (verlauf[0].length > 1) {
        out.push(v.titel('Aktueller Versuch'), v.diagramm({ xLabel: 'Zeit t in s', yLabel: 'Fallweg s in m', reihen: verlauf.map((r, i) => ({ name: KOERPER[wahl[i]].name, farbe: fb[i], punkte: r.map(p => [p[0], p[1]]) })) }),
          v.diagramm({ xLabel: 'Zeit t in s', yLabel: 'Geschwindigkeit v in m/s', reihen: verlauf.map((r, i) => ({ name: KOERPER[wahl[i]].name, farbe: fb[i], punkte: r.map(p => [p[0], p[2]]) })) }));
      }
      if (laeufe.length) out.push(v.titel('Alle Versuche'), v.tabelle(['Höhe', 'Umgebung', 'Körper', 'Fallzeit', 'Endgeschw.'], laeufe.slice(-8).flatMap(l => l.koerper.map((k, i) => [zk(l.hoehe) + ' m', l.vakuum ? 'Vakuum' : 'Luft', KOERPER[k].name, z(l.zeiten[i], 2) + ' s', z(l.vEnde[i], 1) + ' m/s']))));
      const tTh = Math.sqrt(2 * hoehe / G);
      out.push(v.merke('Theorie (ohne Luft):', `s = ½ · g · t²  →  t = √(2h : g) = √(2 · ${zk(hoehe)} m : 9,81 m/s²) = ${z(tTh, 2)} s. Endgeschwindigkeit v = g · t = ${z(G * tTh, 1)} m/s.`),
        v.merke('Im Vakuum:', 'Alle Körper fallen gleich schnell – unabhängig von Masse und Form. Die Geschwindigkeit nimmt gleichmäßig zu (gleichmäßig beschleunigte Bewegung, g = 9,81 m/s²).'),
        v.merke('In Luft:', 'Der Luftwiderstand bremst. Er wächst mit der Geschwindigkeit und mit der Querschnittsfläche. Körper mit großer Fläche und kleiner Masse (Feder, Blatt, Styropor) werden stark gebremst und erreichen bald eine konstante Endgeschwindigkeit.'));
      return out;
    });
  }
});

// =====================================================================
// Brechung & Reflexion: Lichtstrahl trifft auf eine Grenzfläche.
// Reflexionsgesetz α' = α, Brechungsgesetz n₁·sin α = n₂·sin β, Totalreflexion,
// Helligkeit der Strahlen nach den Fresnel-Formeln (unpolarisiertes Licht).
// =====================================================================
const STOFFE = [['luft', 'Luft', 1.00], ['wasser', 'Wasser', 1.33], ['plexi', 'Plexiglas', 1.49], ['glas', 'Glas', 1.50], ['diamant', 'Diamant', 2.42]];
const nVon = k => STOFFE.find(s => s[0] === k)[2], nameVon = k => STOFFE.find(s => s[0] === k)[1];
L.versuch({ id: 'brechung', fach: 'physik', bereich: 'Optik', icon: '🔦', titel: 'Brechung & Reflexion', jg: '7–9',
  kurz: 'Ein Laserstrahl trifft auf Wasser, Glas oder Diamant: Reflexion, Brechung zum Lot hin oder vom Lot weg, Totalreflexion.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let oben = 'luft', unten = 'wasser', alpha = 30, vonUnten = false, winkelmesser = true, messungen = [], totalGesehen = false;
    const rechne = () => { const n1 = nVon(vonUnten ? unten : oben), n2 = nVon(vonUnten ? oben : unten), a = alpha * Math.PI / 180, s = n1 * Math.sin(a) / n2;
      if (s > 1) return { n1, n2, total: true, R: 1 };
      const b = Math.asin(s), ci = Math.cos(a), ct = Math.cos(b), rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
      return { n1, n2, total: false, beta: b * 180 / Math.PI, R: (rs * rs + rp * rp) / 2 }; };
    let zieh = false;
    v.zeiger(C.cv, { down: p => { zieh = true; setzeWinkel(p); }, move: p => zieh && setzeWinkel(p), up: () => { zieh = false; } });
    const setzeWinkel = p => { const mx = C.w / 2, my = C.h / 2, dy = vonUnten ? p.y - my : my - p.y; if (dy <= 0) return;
      alpha = Math.round(L.clamp(Math.atan2(Math.abs(p.x - mx), dy) * 180 / Math.PI, 0, 89)); sl.setze(alpha); v.aktualisiere(); };
    /* Laserstrahl: rotes Streulicht außen, kräftiger Kern, fast weißer heller Mittelfaden */
    const strahl = (x1, y1, x2, y2, a, breite = 5) => { c.save(); c.globalAlpha = a; c.lineCap = 'round'; const z0 = () => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
      c.strokeStyle = 'rgba(239,68,68,.16)'; c.lineWidth = breite * 3.4; z0(); c.strokeStyle = 'rgba(239,68,68,.3)'; c.lineWidth = breite * 1.9; z0();
      c.strokeStyle = '#ef4444'; c.lineWidth = breite; c.shadowColor = '#ef4444'; c.shadowBlur = 10; z0(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,214,214,.9)'; c.lineWidth = breite * .32; z0(); c.restore(); };
    const bogen = (r, w1, w2, farbe, txt) => { const mx = C.w / 2, my = C.h / 2; c.strokeStyle = farbe; c.lineWidth = 2.5; c.beginPath(); c.arc(mx, my, r, Math.min(w1, w2), Math.max(w1, w2)); c.stroke();
      const wm = (w1 + w2) / 2, tx = mx + Math.cos(wm) * (r + 34), ty = my + Math.sin(wm) * (r + 34); L.mal.schild(c, txt, tx, ty, { al: 'center', px: 16, farbe }); };
    v.loop(() => {
      const W = C.w, H = C.h, mx = W / 2, my = H / 2, R = Math.min(W, H) * .42, e = rechne(), ink = L.farbe('text');
      c.clearRect(0, 0, W, H);
      /* Stoffe räumlich: Wasser mit Tiefenverlauf, Glas/Plexiglas/Diamant als Block mit grünlich-kühler Glaskante und Lichtreflexen.
         Die Grenzfläche ist eine glatte, glänzende Oberfläche (helle Kante, darunter leichte Verschattung). */
      const STIL = { wasser: ['rgba(125,205,245,.26)', 'rgba(40,140,210,.36)'], plexi: ['rgba(226,234,242,.34)', 'rgba(178,196,214,.42)'], glas: ['rgba(190,226,222,.34)', 'rgba(120,180,178,.44)'], diamant: ['rgba(222,214,255,.34)', 'rgba(170,156,240,.42)'] };
      const stoff = (k, y0, y1, nachUnten) => { if (k === 'luft') return; const [a0, a1] = STIL[k], g = c.createLinearGradient(0, nachUnten ? y0 : y1, 0, nachUnten ? y1 : y0); g.addColorStop(0, a0); g.addColorStop(1, a1); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
        if (k !== 'wasser') { c.fillStyle = L.dunkel() ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(W * .06, y0); c.lineTo(W * .14, y0); c.lineTo(W * .1, y1); c.lineTo(W * .02, y1); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(W * .86, y0); c.lineTo(W * .9, y0); c.lineTo(W * .88, y1); c.lineTo(W * .84, y1); c.closePath(); c.fill(); }
        else { c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1.2; for (let q = 0; q < 7; q++) { const yy = nachUnten ? y0 + 30 + q * 46 : y1 - 30 - q * 46; c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, yy + Math.sin(x / 70 + q * 1.7) * 3); c.stroke(); } } };
      L.mal.schemaFlaeche(c, W, H, { ton: 'phy' }); /* Schemafläche (Labor-Look T3), darauf die Stoffe */
      stoff(oben, 0, my, false); stoff(unten, my, H, true);
      const gk = c.createLinearGradient(0, my - 3, 0, my + 8); gk.addColorStop(0, 'rgba(255,255,255,0)'); gk.addColorStop(.3, L.dunkel() ? 'rgba(220,235,250,.35)' : 'rgba(255,255,255,.85)'); gk.addColorStop(1, 'rgba(20,60,100,0)'); c.fillStyle = gk; c.fillRect(0, my - 3, W, 11);
      c.strokeStyle = L.dunkel() ? 'rgba(186,214,240,.7)' : 'rgba(51,86,120,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, my); c.lineTo(W, my); c.stroke();
      void ink; L.mal.status(c, `${nameVon(oben)} (n = ${z(nVon(oben), 2)})`); L.mal.text(c, `${nameVon(unten)} (n = ${z(nVon(unten), 2)})`, 14, H - 16, { stufe: 'status', halo: true });
      // Winkelmesser
      if (winkelmesser) { c.strokeStyle = L.mal.hd('rgba(71,85,105,.55)', 'rgba(203,213,225,.45)'); c.lineWidth = 1; c.beginPath(); c.arc(mx, my, R, 0, 7); c.stroke(); c.fillStyle = L.farbe('muted'); c.font = L.mal.schrift('achse'); c.textAlign = 'center';
        for (let g = 0; g < 360; g += 5) { const w = g * Math.PI / 180, l = g % 10 ? 6 : 12; c.beginPath(); c.moveTo(mx + Math.cos(w) * R, my + Math.sin(w) * R); c.lineTo(mx + Math.cos(w) * (R - l), my + Math.sin(w) * (R - l)); c.stroke();
          if (g % 30 === 0) { const gw = (g + 90) % 180, an = gw > 90 ? 180 - gw : gw; c.fillText(String(an) + '°', mx + Math.cos(w) * (R - 24), my + Math.sin(w) * (R - 24) + 4); } } }
      // Lot
      c.setLineDash([8, 7]); c.strokeStyle = L.farbe('muted'); c.lineWidth = 2; c.beginPath(); c.moveTo(mx, my - R - 10); c.lineTo(mx, my + R + 10); c.stroke(); c.setLineDash([]);
      L.mal.text(c, 'Lot', mx + (alpha < 8 && !vonUnten ? 22 : 6), my - R - 14, { stufe: 'leicht', halo: true, farbe: 'muted' });
      // Strahlen (Einfall von links oben bzw. links unten)
      const a = alpha * Math.PI / 180, sy = vonUnten ? 1 : -1;
      const ex = mx - Math.sin(a) * R, ey = my + sy * Math.cos(a) * R;
      strahl(ex, ey, mx, my, 1);
      strahl(mx, my, mx + Math.sin(a) * R, my + sy * Math.cos(a) * R, Math.max(0.12, e.R)); // reflektiert
      if (!e.total) { const b = e.beta * Math.PI / 180; strahl(mx, my, mx + Math.sin(b) * R, my - sy * Math.cos(b) * R, Math.max(0.12, 1 - e.R)); }
      // Laser
      /* Laser-Lichtquelle: eloxiertes Metallgehäuse mit Kühlrippen, Warnschild, verchromter Austrittskopf */
      c.save(); c.translate(ex, ey); c.rotate(Math.atan2(my - ey, mx - ex));
      c.fillStyle = 'rgba(0,0,0,.22)'; L.rr(c, -80, -10, 80, 26, 7); c.fill();
      c.fillStyle = L.pg.verlauf(c, 0, -14, 0, 14, ['#5d6b7d', '#3a4656', '#1f2733', '#121821']); L.rr(c, -82, -14, 66, 28, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-78, -12.5, 58, 1.4); c.fillStyle = 'rgba(0,0,0,.35)'; for (let q = 0; q < 5; q++) c.fillRect(-76 + q * 5, -14, 1.6, 28);
      c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(-42, 7); c.lineTo(-34, -7); c.lineTo(-26, 7); c.closePath(); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#111'; c.fillRect(-34.6, -2, 1.2, 5); /* Laser-Warnzeichen */
      c.fillStyle = L.pg.verlauf(c, 0, -9, 0, 9, L.pg.STAHL); L.rr(c, -17, -9, 15, 18, 2); c.fill(); c.strokeStyle = 'rgba(30,38,48,.6)'; c.lineWidth = .8; c.stroke();
      c.fillStyle = '#1b1f26'; c.fillRect(-3, -4.5, 3, 9); c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(-1, 0, 2.4, 0, 7); c.fill(); c.restore();
      // Winkel (Canvas: 0 = rechts, im Uhrzeigersinn positiv). Einfallsstrahl liegt bei Lot + sy·α,
      // reflektierter Strahl bei Lot − sy·α, gebrochener Strahl bei Gegen-Lot + sy·β
      const lotEinfall = vonUnten ? Math.PI / 2 : -Math.PI / 2, lotBrech = -lotEinfall;
      if (alpha > 0) { bogen(60, lotEinfall, lotEinfall + sy * a, '#ef4444', `α = ${alpha}°`); bogen(84, lotEinfall, lotEinfall - sy * a, '#f59e0b', `α' = ${alpha}°`); }
      if (!e.total && e.beta > 0.05) { const b = e.beta * Math.PI / 180; bogen(70, lotBrech, lotBrech + sy * b, L.mal.hd('#2563eb', '#60a5fa'), `β = ${z(e.beta, 1)}°`); }
      else if (!e.total) L.mal.text(c, 'α = 0°: Der Strahl geht ohne Knick durch.', mx + 14, vonUnten ? my - 30 : my + 34, { stufe: 'status', halo: true, farbe: 'muted' });
      else { totalGesehen = true; c.save(); c.font = L.mal.font(22, 700); c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = L.mal.hd('rgba(255,255,255,.9)', 'rgba(15,20,28,.86)'); c.lineWidth = 4; c.strokeText('Totalreflexion!', mx, vonUnten ? my - 40 : my + 50); c.fillStyle = L.farbe('warn'); c.fillText('Totalreflexion!', mx, vonUnten ? my - 40 : my + 50); c.restore(); }
    });
    const sl = v.slider({ label: 'Einfallswinkel α', min: 0, max: 89, step: 1, wert: alpha, einheit: '°', onInput: x => { alpha = x; } });
    const stoffWahl = (w, set) => v.wahl(STOFFE.map(s => [s[0], s[1]]), w, set);
    const anz = v.anzeige(), tick = setInterval(() => { const e = rechne(); anz.innerHTML = `Einfallswinkel α = <b>${alpha}°</b><br>Reflexionswinkel α' = <b>${alpha}°</b><br>` + (e.total ? '<b style="color:var(--warn)">Totalreflexion – kein gebrochener Strahl</b>' : `Brechungswinkel β = <b>${z(e.beta, 1)}°</b><br>reflektiert: ${zk(e.R * 100, 0)} % des Lichts`); }, 150);
    v.ende.push(() => clearInterval(tick));
    v.regler.append(v.titel('Stoff oben'), stoffWahl(oben, w => { oben = w; }), v.titel('Stoff unten'), stoffWahl(unten, w => { unten = w; }),
      v.titel('Licht kommt …'), v.wahl([[false, 'von oben'], [true, 'von unten']], vonUnten, w => { vonUnten = w; }),
      sl, v.text('Du kannst den Laser auch direkt auf der Tafel ziehen.'), anz,
      h('div', { class: 'reihe' }, v.knopf('📏 Messwert speichern', () => { const e = rechne(); messungen.push({ a: alpha, b: e.total ? null : e.beta, von: nameVon(vonUnten ? unten : oben), nach: nameVon(vonUnten ? oben : unten), n1: e.n1, n2: e.n2 }); L.toast(`Gespeichert: α = ${alpha}°` + (e.total ? ', Totalreflexion' : `, β = ${z(e.beta, 1)}°`)); }, 'prim'), v.knopf('Messreihe löschen', () => { messungen = []; })),
      v.titel('Anzeige'), v.wahl([[true, 'Winkelmesser an'], [false, 'aus']], winkelmesser, w => { winkelmesser = w; }));
    v.intern = { rechne: (o, u, a, vu) => { oben = o; unten = u; alpha = a; vonUnten = vu; return rechne(); } }; // für Tests
    v.schritte([
      { text: 'Oben <b>Luft</b>, unten <b>Wasser</b>, Licht <b>von oben</b>. Stelle den Einfallswinkel auf <b>30°</b>.', pruef: () => oben === 'luft' && unten === 'wasser' && !vonUnten && alpha === 30 },
      { text: 'Beobachte: Ein Teil des Lichts wird <b>reflektiert</b>, ein Teil geht ins Wasser und wird <b>gebrochen</b>. Wird der Strahl zum Lot hin oder vom Lot weg gebrochen?' },
      { text: 'Miss bei <b>drei verschiedenen Winkeln</b> und tippe jeweils auf <b>📏 Messwert speichern</b>.', ziel: 'Drei Messwerte speichern.', pruef: () => new Set(messungen.map(m => m.a)).size >= 3 },
      { text: 'Stelle unten <b>Glas</b> oder <b>Diamant</b> ein. Wie ändert sich der Brechungswinkel bei gleichem Einfallswinkel?', pruef: () => ['glas', 'diamant'].includes(unten) },
      { text: 'Jetzt kommt das Licht <b>von unten aus Glas</b> in die Luft (oben Luft, unten Glas, „von unten“). Vergrößere α langsam, bis kein gebrochener Strahl mehr da ist.', ziel: 'Totalreflexion finden.', pruef: () => vonUnten && totalGesehen && unten !== 'luft', tipp: 'Ab dem Grenzwinkel wird das ganze Licht reflektiert. Bei Glas → Luft liegt er bei etwa 42°.' },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche deine Messwerte mit dem Brechungsgesetz.' }
    ]);
    v.live = true;
    v.auswertung(() => {
      const e = rechne(), n1 = e.n1, n2 = e.n2, out = [];
      if (messungen.length) { const m = messungen.slice().sort((p, q) => p.a - q.a);
        out.push(v.tabelle(['von → nach', 'α', 'β', 'sin α : sin β'], m.map(x => [`${x.von} → ${x.nach}`, x.a + '°', x.b == null ? 'Totalreflexion' : z(x.b, 1) + '°', x.b == null || x.a === 0 ? '–' : z(Math.sin(x.a * Math.PI / 180) / Math.sin(x.b * Math.PI / 180), 2)])));
        const theo = []; for (let a = 0; a <= 89; a += 1) { const s = n1 * Math.sin(a * Math.PI / 180) / n2; if (s <= 1) theo.push([a, Math.asin(s) * 180 / Math.PI]); }
        out.push(v.diagramm({ xLabel: 'Einfallswinkel α in °', yLabel: 'Brechungswinkel β in °', xmin: 0, xmax: 90, ymin: 0, ymax: 90, reihen: [{ name: `Brechungsgesetz (${nameVon(vonUnten ? unten : oben)} → ${nameVon(vonUnten ? oben : unten)})`, farbe: L.farbe('muted'), punkte: theo }, { name: 'Messwerte', farbe: '#ef4444', punkte: m.filter(x => x.b != null).map(x => [x.a, x.b]), linie: false }] })); }
      else out.push(v.text('Noch keine Messwerte – mit „📏 Messwert speichern“ sammeln.'));
      out.push(v.merke('Reflexionsgesetz:', 'Einfallswinkel = Reflexionswinkel (α = α\'). Alle Winkel werden zum Lot gemessen.'),
        v.merke('Brechungsgesetz:', `n₁ · sin α = n₂ · sin β. Hier: sin α : sin β = n₂ : n₁ = ${z(n2 / n1, 2)}.`),
        v.merke('Merke:', 'Geht Licht in ein optisch dichteres Medium (größeres n), wird es zum Lot hin gebrochen. Geht es in ein optisch dünneres Medium, wird es vom Lot weg gebrochen.'));
      if (n1 > n2) out.push(v.merke('Totalreflexion:', `Von ${nameVon(vonUnten ? unten : oben)} nach ${nameVon(vonUnten ? oben : unten)} gibt es ab dem Grenzwinkel α_G = arcsin(n₂ : n₁) = ${z(Math.asin(n2 / n1) * 180 / Math.PI, 1)}° keinen gebrochenen Strahl mehr – alles Licht wird reflektiert (z. B. in Glasfaserkabeln).`));
      return out;
    });
  }
});
})();
