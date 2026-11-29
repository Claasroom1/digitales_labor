// Digitales Labor – Feuer und Löschen: Das Branddreieck (Chemie, Chemische Reaktionen, Jg. 5–8). Eigene Umsetzung.
// Ansichten: Kerzen unter Bechergläsern, Flammzonen der Kerze (Messfühler, Holzspan, Glasrohr, Porzellan), Zündtemperatur auf dem Blech,
// Zerteilungsgrad (Nagel/Eisenwolle, Mehl/Mehlstaub), Löschen am Holzfeuer mit Branddreieck, Fettbrand, Brandklassen mit Feuerlöschern (Quiz).
// Richtwerte (gerundet, je nach Quelle und Messbedingungen verschieden):
//  - Kerzenflamme: dunkle Zone um den Docht ≈ 600–800 °C, leuchtende Zone ≈ 1000–1200 °C, Flammensaum bis ≈ 1400 °C
//    (Universität Wien, Chemiedidaktik „Was brennt bei einer Kerze“; NRW-Materialdatenbank „Feuer und Flamme“).
//  - Kerze unter dem Glas erlischt, wenn der Sauerstoffanteil auf etwa 15–16 % gesunken ist (nicht 0 %). Brenndauer ≈ 30 s je Liter Luft (Modellwert).
//  - Zündtemperaturen: Zündholzkopf ≈ 80 °C, Zeitungspapier ≈ 175 °C, Fichtenholz ≈ 280 °C (Tabellen FH Münster „Zündtemperaturen“, chemie.de-Lexikon „Zündpunkt“).
//  - Oberfläche: Würfel 1 cm → 6 cm²; zerteilt in Würfel mit 1 mm Kante → 60 cm²; 0,1 mm → 600 cm² (Rechnung).
//  - Fettbrand: Speiseöl brennt ab etwa 300 °C; 1 L Wasser ergibt rund 1700 L Wasserdampf (Feuerwehr-Merkblätter, z. B. LFV Bayern „Brennen und Löschen“).
//  - Brandklassen nach DIN EN 2 (A fest, B flüssig, C Gase, D Metalle, F Speiseöle/-fette); Feuerlöscher nach DIN EN 3.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const PI = Math.PI;
const rauschen = (t, s) => Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 3.1 + s * 2.3) * .3 + Math.sin(t * 7.3 + s * 1.1) * .2;

// ---------- Kerzenflamme (Fotovorbild): Profil der halben Breite über der Höhe ----------
const PROF = [[0, .46], [.03, .74], [.08, .92], [.16, 1], [.3, .96], [.45, .84], [.6, .66], [.75, .45], [.88, .24], [.96, .09], [1, 0]];
const prof = fy => { if (fy <= 0) return PROF[0][1]; if (fy >= 1) return 0; for (let i = 1; i < PROF.length; i++) if (fy <= PROF[i][0]) { const [a, pa] = PROF[i - 1], [b, pb] = PROF[i]; return pa + (pb - pa) * (fy - a) / (b - a); } return 0; };
const flammPfad = (c, x, base, w, H, sway) => { const re = [], li = [];
  for (let i = 0; i <= 24; i++) { const fy = i / 24, hw = w / 2 * prof(fy), dx = sway * fy * fy; re.push([x + hw + dx, base - fy * H]); li.push([x - hw + dx, base - fy * H]); }
  const p = [[x, base + w * .1], ...re, ...li.reverse()]; c.beginPath(); c.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
  for (let i = 1; i < p.length; i++) { const q = p[(i + 1) % p.length]; c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); } c.closePath(); };
// a = Stärke 0…1 (Sauerstoffmangel macht die Flamme kleiner und blauer); x/base = Fuß der Flamme am Docht
const kerzenflamme = (c, x, base, H, t, a = 1, opt = {}) => { if (a <= .02) return; const dk = L.dunkel();
  const fl = 1 + rauschen(t * 2.2, x) * .035 * (opt.ruhig ? .4 : 1), Hh = H * (.35 + .65 * a) * fl, w = H * .3 * (.75 + .25 * a), sway = (opt.wind || 0) + rauschen(t * 1.3, x * .7) * w * .12;
  // Lichtschein
  const gl = c.createRadialGradient(x, base - Hh * .45, 2, x, base - Hh * .45, Hh * 1.4); gl.addColorStop(0, `rgba(255,190,90,${(dk ? .3 : .16) * a})`); gl.addColorStop(.4, `rgba(255,170,70,${(dk ? .1 : .05) * a})`); gl.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, base - Hh * .45, Hh * 1.4, 0, 7); c.fill();
  // äußerer, kaum sichtbarer Mantel
  flammPfad(c, x, base + 1, w * 1.12, Hh * 1.04, sway); c.fillStyle = `rgba(255,160,70,${.07 * a})`; c.fill();
  // leuchtender Körper
  const g = c.createLinearGradient(0, base, 0, base - Hh); g.addColorStop(0, 'rgba(255,190,90,0)'); g.addColorStop(.1, `rgba(255,196,96,${.65 * a})`); g.addColorStop(.24, `rgba(255,222,120,${.96 * a})`); g.addColorStop(.55, `rgba(255,212,96,${.97 * a})`); g.addColorStop(.82, `rgba(255,168,58,${.85 * a})`); g.addColorStop(1, 'rgba(255,120,30,.25)');
  flammPfad(c, x, base, w, Hh, sway); c.fillStyle = g; c.fill();
  // heller Kern der leuchtenden Zone (fast weiß)
  const k = c.createLinearGradient(0, base - Hh * .06, 0, base - Hh * .78); k.addColorStop(0, 'rgba(255,252,235,0)'); k.addColorStop(.28, `rgba(255,251,232,${.95 * a})`); k.addColorStop(.7, `rgba(255,246,205,${.8 * a})`); k.addColorStop(1, 'rgba(255,240,190,0)');
  flammPfad(c, x + sway * .05, base - Hh * .06, w * .64, Hh * .74, sway * .7); c.fillStyle = k; c.fill();
  // dunkle Zone um den Docht (Wachsdampf, durchscheinend bläulich-braun)
  const d = c.createLinearGradient(0, base, 0, base - Hh * .34); d.addColorStop(0, `rgba(55,48,70,${.5 * a})`); d.addColorStop(.6, `rgba(95,70,60,${.35 * a})`); d.addColorStop(1, 'rgba(120,80,60,0)');
  flammPfad(c, x, base - Hh * .005, w * .44, Hh * .34, sway * .2); c.fillStyle = d; c.fill();
  // blaue Zone am Flammenfuß
  c.save(); flammPfad(c, x, base + 1, w * 1.04, Hh, sway); flammPfad(c, x, base - Hh * .05, w * .72, Hh * .9, sway); c.clip('evenodd'); const b = c.createLinearGradient(0, base + w * .1, 0, base - Hh * .2);
  b.addColorStop(0, `rgba(60,110,255,${.85 * Math.max(a, .5)})`); b.addColorStop(.55, `rgba(80,120,255,${.45 * Math.max(a, .5)})`); b.addColorStop(1, 'rgba(90,120,255,0)'); c.fillStyle = b; c.fillRect(x - w, base - Hh * .25, w * 2, Hh * .25 + w * .2); c.restore();
  if (a < .7) { c.save(); flammPfad(c, x, base, w, Hh, sway); c.clip(); c.fillStyle = `rgba(70,110,255,${(.7 - a) * .5})`; c.fillRect(x - w, base - Hh, w * 2, Hh + 10); c.restore(); } /* wenig Sauerstoff: Flamme klein und bläulich */
  return { w, H: Hh, sway }; };
// Kerze (Stearin, elfenbein) mit Wachsteller und Docht; x = Mitte, yB = Fuß, cw = Breite, ch = Höhe; liefert y des Dochtfußes
const kerze = (c, x, yB, cw, ch, brennt, t, opt = {}) => { const yT = yB - ch, ry = cw * .13;
  M.schatten(c, x, yB + 2, cw * 1.4, 6, .3);
  const g = c.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0); g.addColorStop(0, '#cfc7b6'); g.addColorStop(.3, '#f7f2e6'); g.addColorStop(.5, '#efe8d9'); g.addColorStop(1, '#b3aa97');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - cw / 2, yT); c.lineTo(x - cw / 2, yB); c.ellipse(x, yB, cw / 2, ry, 0, PI, 0, true); c.lineTo(x + cw / 2, yT); c.closePath(); c.fill();
  if (brennt) { const sg = c.createLinearGradient(0, yT, 0, yT + ch * .45); sg.addColorStop(0, 'rgba(255,196,120,.42)'); sg.addColorStop(1, 'rgba(255,196,120,0)'); c.fillStyle = sg; c.fillRect(x - cw / 2, yT, cw, ch * .45); } /* Wachs leuchtet durch */
  c.strokeStyle = 'rgba(110,100,80,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - cw / 2, yT); c.lineTo(x - cw / 2, yB); c.ellipse(x, yB, cw / 2, ry, 0, PI, 0, true); c.lineTo(x + cw / 2, yT); c.stroke();
  // Wachsläufer
  c.fillStyle = '#f3ede0'; c.beginPath(); c.moveTo(x + cw * .22, yT + 2); c.quadraticCurveTo(x + cw * .26, yT + ch * .3, x + cw * .24, yT + ch * .34); c.arc(x + cw * .225, yT + ch * .34, cw * .03, 0, PI); c.quadraticCurveTo(x + cw * .2, yT + ch * .2, x + cw * .17, yT + 2); c.fill(); c.strokeStyle = 'rgba(140,128,105,.35)'; c.stroke();
  // Oberseite mit Wachsteller (flüssig, wenn sie brennt)
  c.fillStyle = '#e9e2d2'; c.beginPath(); c.ellipse(x, yT, cw / 2, ry, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,110,90,.5)'; c.stroke();
  const pg = c.createLinearGradient(x - cw * .4, 0, x + cw * .4, 0); pg.addColorStop(0, brennt ? 'rgba(236,214,170,.95)' : '#ddd5c3'); pg.addColorStop(.5, brennt ? 'rgba(252,240,210,.95)' : '#e6dfcf'); pg.addColorStop(1, brennt ? 'rgba(220,196,150,.95)' : '#d2c9b6');
  c.fillStyle = pg; c.beginPath(); c.ellipse(x, yT + ry * .25, cw * .4, ry * .72, 0, 0, 7); c.fill(); if (brennt) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - cw * .15, yT + ry * .05, cw * .1, ry * .18, 0, 0, 7); c.fill(); }
  // Docht: gebogen, Spitze glüht
  const dl = Math.max(6, cw * .18), dx = opt.dochtNeig == null ? cw * .05 : opt.dochtNeig; c.strokeStyle = '#1a1512'; c.lineWidth = Math.max(1.4, cw * .035); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, yT + ry * .2); c.quadraticCurveTo(x, yT - dl * .7, x + dx, yT - dl); c.stroke(); c.lineCap = 'butt';
  if (brennt || opt.glimmt) { c.fillStyle = `rgba(255,${brennt ? 120 : 90},40,${brennt ? .9 : .7})`; c.beginPath(); c.arc(x + dx, yT - dl, Math.max(1.3, cw * .028), 0, 7); c.fill(); }
  return yT - dl * .25; };
// Rauchfaden nach dem Erlöschen (weiß-grau, kräuselnd)
const rauchfaden = (c, x, y, t, a, hoehe = 140) => { if (a <= .01) return; c.save(); c.lineCap = 'round';
  for (let s = 0; s < 3; s++) { c.strokeStyle = L.dunkel() ? `rgba(215,215,215,${(.3 - s * .07) * a})` : `rgba(120,120,125,${(.32 - s * .08) * a})`; c.lineWidth = 2.5 + s * 3; c.beginPath(); c.moveTo(x, y);
    for (let i = 1; i <= 20; i++) { const f = i / 20; c.lineTo(x + Math.sin(f * 7 - t * 2.4 + s) * 9 * f + f * f * 18 * Math.sin(t * .6), y - f * hoehe); } c.stroke(); } c.restore(); };
// Holzfeuer (Fotovorbild Lagerfeuer): viele unregelmäßige Zungen, außen rot-orange und weich, innen gelb, am Fuß fast weiß; dazu
// einzelne abreißende Flammenfetzen. Drei Lagen, jede als ein Pfad gefüllt (schont das Smartboard). s = Stärke 0…1
const zungenPfad = (c, x, y, b, hh, t, s, seed, lage) => { const n = 11; c.beginPath();
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, mitte = 1 - Math.abs(f - .5) * 1.55, ph = seed * 3.1 + i * 1.93, px = x + (f - .5) * b * .92 + rauschen(t * .7, ph + 9) * b * .02;
    const hz = hh * s * (.3 + .7 * Math.max(0, mitte)) * (.7 + .4 * (rauschen(t * 2.4, ph) * .5 + .5)) * lage, wz = b / n * (2.3 - lage * .9), sw = rauschen(t * 1.7, ph + 4) * wz * .9;
    const P = []; for (let j = 0; j <= 8; j++) { const q = j / 8, br = wz / 2 * Math.pow(1 - q, .75) * (1 + .25 * Math.sin(q * 9 + t * 6 + ph)), dx = sw * q * q; P.push([px + dx - br, y + 6 - q * hz, px + dx + br]); }
    c.moveTo(P[0][0], P[0][1]); for (let j = 1; j <= 8; j++) c.lineTo(P[j][0], P[j][1]); for (let j = 8; j >= 0; j--) c.lineTo(P[j][2], P[j][1]); c.closePath();
    const fz = (t * .9 + i * .37) % 1; if (lage > .9 && mitte > .2 && fz < .7) { const fy = y - hz * (1 + fz * .5), fr = wz * .18 * (1 - fz); c.moveTo(px + sw + fr, fy); c.ellipse(px + sw, fy, fr, fr * 2.2, 0, 0, 7); } } };
const zwFlaechen = new Map();
const zwischen = (n, w, h) => { let cv = zwFlaechen.get(n); if (!cv) { cv = document.createElement('canvas'); zwFlaechen.set(n, cv); } if (cv.width < w || cv.height < h || cv.width > w * 2 || cv.height > h * 2) { cv.width = w; cv.height = h; } return cv; };
const feuer = (c, x, y, b, hh, t, s, seed = 1) => { if (s <= .01) return; const dk = L.dunkel();
  const gl = c.createRadialGradient(x, y - hh * .35, 5, x, y - hh * .35, b * 1.1); gl.addColorStop(0, `rgba(255,150,50,${(dk ? .35 : .18) * s})`); gl.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y - hh * .35, b * 1.1, 0, 7); c.fill();
  const lagen = [[1, ['rgba(255,140,40,.85)', 'rgba(235,80,20,.75)', 'rgba(170,40,15,.35)', 'rgba(120,30,10,0)'], .03], [.72, ['rgba(255,225,120,.95)', 'rgba(255,170,50,.9)', 'rgba(250,120,30,.4)', 'rgba(240,100,20,0)'], .012], [.36, ['rgba(255,250,225,.9)', 'rgba(255,236,160,.8)', 'rgba(255,210,100,.35)', 'rgba(255,200,90,0)'], .006]];
  /* Weiche Außenlagen ohne teuren Weichzeichner: in eine kleine Zwischenfläche (Auflösung je nach Lage 1/4 bzw. 1/2) zeichnen und hochskaliert einsetzen */
  const T = c.getTransform ? c.getTransform() : { a: 1 }, px = Math.abs(T.a) || 1, x0 = x - b * .75, y0 = y - hh * 1.6, bw = b * 1.5, bh = hh * 1.6 + 14;
  for (const [lage, f, bl] of lagen) { const gr = (k, xx, yy) => { const g = k.createLinearGradient(0, yy + 6, 0, yy - hh * s * lage * 1.1); [0, .35, .75, 1].forEach((p, i) => g.addColorStop(p, f[i])); return g; };
    if (!bl) { c.save(); c.globalAlpha = Math.min(1, s * 1.5); zungenPfad(c, x, y, b, hh, t, s, seed, lage); c.fillStyle = gr(c, x, y); c.fill(); c.restore(); continue; }
    const q = bl > .02 ? .25 : .5, w = Math.max(2, Math.ceil(bw * px * q)), h2 = Math.max(2, Math.ceil(bh * px * q)), cv = zwischen(lage, w, h2), k = cv.getContext('2d');
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, w, h2); k.setTransform(w / bw, 0, 0, h2 / bh, -x0 * w / bw, -y0 * h2 / bh); zungenPfad(k, x, y, b, hh, t, s, seed, lage); k.fillStyle = gr(k, x, y); k.fill();
    c.save(); c.globalAlpha = Math.min(1, s * 1.5); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, w, h2, x0, y0, bw, bh); c.restore(); }
  const bg = c.createRadialGradient(x, y + 2, 2, x, y + 2, b * .5); bg.addColorStop(0, `rgba(255,240,190,${.7 * s})`); bg.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = bg; c.beginPath(); c.ellipse(x, y + 2, b * .5, b * .12, 0, 0, 7); c.fill(); };
const rauchwolke = (c, x, y, r, a, grau = 200) => { if (a <= .01) return; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${grau},${grau},${grau},${a})`); g.addColorStop(1, `rgba(${grau},${grau},${grau},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// Feuerball (Verpuffung): viele unregelmäßige Ballen – außen dunkelrot und rauchig, innen orange, Kern gelb-weiß; weich gezeichnet
const feuerball = (c, x, y, r, a, seed = 1) => { if (a <= .01) return; const zr = L.zufall(seed), t = performance.now() / 1000;
  const ballen = (n, d0, d1, s0, s1, f) => { for (let i = 0; i < n; i++) { const w = zr() * 6.283, d = (d0 + zr() * (d1 - d0)) * r, rr = (s0 + zr() * (s1 - s0)) * r, bx = x + Math.cos(w) * d + Math.sin(t * 2 + i) * r * .03, by = y + Math.sin(w) * d * .8;
    const g = c.createRadialGradient(bx, by, 1, bx, by, rr); g.addColorStop(0, f[0]); g.addColorStop(.55, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.beginPath(); c.arc(bx, by, rr, 0, 7); c.fill(); } };
  c.save();
  ballen(16, .55, .95, .25, .4, [`rgba(90,35,20,${.45 * a})`, `rgba(70,30,20,${.25 * a})`, 'rgba(60,30,20,0)']);
  ballen(26, 0, .75, .22, .42, [`rgba(255,160,50,${.85 * a})`, `rgba(230,90,25,${.55 * a})`, 'rgba(200,60,20,0)']);
  ballen(14, 0, .42, .16, .3, [`rgba(255,248,210,${.9 * a})`, `rgba(255,214,110,${.6 * a})`, 'rgba(255,180,70,0)']);
  c.restore(); };
// Holzscheit (schräg liegend) mit Rinde, Hirnholz und Verkohlung
const scheit = (c, x1, y1, x2, y2, d, kohle, glut, t) => { const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1); c.save(); c.translate(x1, y1); c.rotate(ang);
  const g = c.createLinearGradient(0, -d / 2, 0, d / 2); g.addColorStop(0, '#6b4a2e'); g.addColorStop(.35, '#4f3420'); g.addColorStop(1, '#2a1a0f'); c.fillStyle = g; c.fillRect(0, -d / 2, len, d);
  c.strokeStyle = 'rgba(20,12,6,.55)'; c.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const yy = -d / 2 + (i + .5) * d / 7; c.beginPath(); c.moveTo(0, yy); for (let xx = 0; xx <= len; xx += 12) c.lineTo(xx, yy + Math.sin(xx * .2 + i * 2) * 1.2); c.stroke(); } /* Rinde */
  if (kohle > 0) { c.fillStyle = `rgba(18,14,12,${Math.min(.92, kohle)})`; c.fillRect(len * .25, -d / 2, len * .75, d); c.strokeStyle = `rgba(60,50,45,${kohle * .6})`; c.lineWidth = 1; for (let i = 0; i < 9; i++) { const xx = len * (.3 + ((i * 37) % 9) / 9 * .68); c.beginPath(); c.moveTo(xx, -d / 2); c.lineTo(xx + 4 * Math.sin(i * 5), 0); c.lineTo(xx + 2, d / 2); c.stroke(); } } /* Holzkohle mit Querrissen */
  if (glut > 0) { const zr = L.zufall(len | 0); const gg = c.createLinearGradient(0, -d / 2, 0, d / 2); gg.addColorStop(0, 'rgba(255,90,20,0)'); gg.addColorStop(1, `rgba(255,90,20,${.35 * glut})`); c.fillStyle = gg; c.fillRect(len * .25, -d / 2, len * .75, d); /* Glut von unten */
    for (let i = 0; i < 16; i++) { const xx = len * (.28 + zr() * .7), fl = .55 + .45 * Math.sin(t * 2.5 + i * 1.7); c.strokeStyle = `rgba(255,${120 + 70 * fl | 0},40,${glut * fl * .8})`; c.lineWidth = 1 + zr() * 1.2; c.beginPath(); let yy = -d / 2 + 2 + zr() * 4, xp = xx; c.moveTo(xp, yy); while (yy < d / 2 - 3) { yy += 3 + zr() * 4; xp += (zr() - .5) * 4; c.lineTo(xp, yy); } c.stroke(); } }
  c.restore(); /* Hirnholz am vorderen Ende */
  c.save(); c.translate(x1, y1); c.rotate(ang); c.fillStyle = '#c99a62'; c.beginPath(); c.ellipse(0, 0, d * .18, d / 2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,80,40,.55)'; c.lineWidth = .8; for (let r = .3; r < 1; r += .25) { c.beginPath(); c.ellipse(0, 0, d * .18 * r, d / 2 * r, 0, 0, 7); c.stroke(); } c.strokeStyle = '#3a2614'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, d * .18, d / 2, 0, 0, 7); c.stroke(); c.restore(); };
// Feuerlöscher (Dauerdruck): x = Mitte, yB = Fuß, s = Maßstab; art: 'wasser' | 'schaum' | 'abc' | 'co2' | 'fett' | 'd'
const LOESCHER = { wasser: ['Wasser', ['A']], schaum: ['Schaum', ['A', 'B']], abc: ['ABC-\nPulver', ['A', 'B', 'C']], co2: ['CO₂', ['B']], fett: ['Fett-\nbrand', ['F', 'A']], d: ['Metall-\nbrand', ['D']] };
const feuerloescher = (c, x, yB, s, art, aktiv) => { const co2 = art === 'co2', b = (co2 ? 46 : 52) * s, hh = (co2 ? 170 : 150) * s, yT = yB - hh;
  M.schatten(c, x, yB + 2, b * 1.5, 5 * s, .35);
  const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, '#6e0a12'); g.addColorStop(.22, '#c8202c'); g.addColorStop(.4, '#ee5a5a'); g.addColorStop(.6, '#c41c28'); g.addColorStop(1, '#5c0810');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - b / 2, yB - 6 * s); c.lineTo(x - b / 2, yT + b * .45); c.quadraticCurveTo(x - b / 2, yT, x, yT); c.quadraticCurveTo(x + b / 2, yT, x + b / 2, yT + b * .45); c.lineTo(x + b / 2, yB - 6 * s); c.quadraticCurveTo(x, yB + 2 * s, x - b / 2, yB - 6 * s); c.fill();
  c.strokeStyle = aktiv ? M.fach() : 'rgba(40,5,8,.7)'; c.lineWidth = aktiv ? 3 : 1; c.stroke();
  c.fillStyle = '#1b1d21'; c.fillRect(x - b / 2, yB - 10 * s, b, 6 * s); /* Fußring */
  // Etikett mit Löschmittel
  c.fillStyle = '#f4f1ea'; L.rr(c, x - b * .44, yT + hh * .3, b * .88, hh * .46, 3 * s); c.fill(); c.fillStyle = '#c8202c'; c.fillRect(x - b * .44, yT + hh * .3, b * .88, 6 * s);
  c.fillStyle = '#1b1d21'; c.font = M.font(Math.max(12, (co2 ? 10 : 11) * s), 700); c.textAlign = 'center'; const zl = LOESCHER[art][0].split('\n'); zl.forEach((t, i) => c.fillText(t, x, yT + hh * .32 + 22 * s + i * 13 * s));
  c.font = M.font(Math.max(12, 10 * s), 700); c.fillText(LOESCHER[art][1].join(' '), x, yT + hh * .7);
  // Ventil, Griff, Manometer, Schlauch
  c.fillStyle = '#26282d'; c.fillRect(x - 8 * s, yT - 14 * s, 16 * s, 16 * s); c.fillStyle = M.metall(c, x - 6 * s, 0, 12 * s, 0, false, 'chrom'); c.fillRect(x - 6 * s, yT - 22 * s, 12 * s, 9 * s);
  c.fillStyle = '#1b1d21'; c.beginPath(); c.moveTo(x - 4 * s, yT - 22 * s); c.lineTo(x + 34 * s, yT - 30 * s); c.lineTo(x + 34 * s, yT - 24 * s); c.lineTo(x + 2 * s, yT - 16 * s); c.fill(); /* Hebel */
  c.beginPath(); c.moveTo(x - 2 * s, yT - 10 * s); c.lineTo(x + 30 * s, yT - 14 * s); c.lineTo(x + 30 * s, yT - 8 * s); c.lineTo(x, yT - 4 * s); c.fill();
  if (!co2) { c.fillStyle = '#e8e9eb'; c.beginPath(); c.arc(x - 14 * s, yT - 8 * s, 6 * s, 0, 7); c.fill(); c.strokeStyle = '#26282d'; c.lineWidth = 1.5 * s; c.stroke(); c.fillStyle = '#16a34a'; c.beginPath(); c.moveTo(x - 14 * s, yT - 8 * s); c.arc(x - 14 * s, yT - 8 * s, 5 * s, -2.3, -1.2); c.fill(); }
  c.strokeStyle = '#111317'; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 6 * s, yT - 6 * s); c.bezierCurveTo(x + b * 1.05, yT + 4 * s, x + b * .95, yT + hh * .3, x + b * .78, yT + hh * .44); c.stroke(); c.lineCap = 'butt';
  if (co2) { const hg = c.createLinearGradient(x + b * .6, 0, x + b * 1.02, 0); hg.addColorStop(0, '#0b0c0e'); hg.addColorStop(.4, '#3a3d43'); hg.addColorStop(1, '#0b0c0e'); c.fillStyle = hg; c.beginPath(); c.moveTo(x + b * .74, yT + hh * .44); c.lineTo(x + b * .82, yT + hh * .44); c.lineTo(x + b * 1.02, yT + hh * .86); c.quadraticCurveTo(x + b * .81, yT + hh * .9, x + b * .6, yT + hh * .86); c.closePath(); c.fill(); } /* Schneerohr hängt seitlich */
  else { c.fillStyle = '#111317'; L.rr(c, x + b * .74, yT + hh * .43, 9 * s, 22 * s, 3 * s); c.fill(); }
  return { x: x - b / 2 - 6, y: yT - 30 * s, w: b + 40 * s, h: hh + 32 * s }; };

L.versuch({ id: 'branddreieck', fach: 'chemie', bereich: 'Chemische Reaktionen', icon: '🔥', titel: 'Feuer und Löschen: Das Branddreieck', jg: '5–8',
  stichworte: 'Feuer Verbrennung Brand Branddreieck Verbrennungsdreieck Brennstoff Sauerstoff Luft Zündtemperatur Entzündungstemperatur Wärme Kerze Kerzenflamme Flammzonen Docht Wachsdampf leuchtende Zone dunkle Zone Flammensaum Ruß Becherglas Kerze unter dem Glas Streichholz Papier Holz Zerteilungsgrad Oberfläche Eisenwolle Nagel Mehl Mehlstaub Staubexplosion Löschen Löschmittel Wasser Löschdecke Sand Kohlenstoffdioxid CO2 Feuerlöscher Pulverlöscher Schaumlöscher Fettbrand Fettbrandlöscher Brandklassen A B C D F Brandschutz Rückzündung Glut ersticken kühlen',
  kurz: 'Was braucht ein Feuer? Kerzen unter verschieden großen Bechergläsern, die Zonen der Kerzenflamme, Zündtemperaturen auf dem heißen Blech und der Zerteilungsgrad. Danach ein Holzfeuer mit Wasser, Decke, CO₂ und Sand löschen, den Fettbrand verstehen und Feuerlöscher den Brandklassen zuordnen.',
  start(v) {
    const C = v.canvas(); const c = C.ctx;
    const tr = { u: 1, ox: 0, oy: 0 }, kText = () => Math.max(1, .92 / tr.u);
    let ansicht = 'kerze', zeit = 0, tipp = [];
    const besucht = new Set();
    const tischAnteil = (H, TY) => (tr.oy + TY * tr.u) / H;
    const status = (a, b) => M.status(c, a, b, { k: kText() * tr.u });

    // ================= 1 Kerze unter dem Becherglas =================
    const GL = [{ v: .25, n: '250 mL', b: 150, hh: 200, x: 190 }, { v: .6, n: '600 mL', b: 196, hh: 268, x: 450 }, { v: 1, n: '1000 mL', b: 230, hh: 320, x: 760 }];
    const K1 = { phase: 'offen', t: 0, senk: 0, spalt: false, zeiten: [null, null, null], laeufe: [] };
    const k1Neu = () => { K1.phase = 'offen'; K1.t = 0; K1.senk = 0; K1.zeiten = [null, null, null]; };
    const tEnde = i => 30 * GL[i].v; /* s bis zum Erlöschen (Modell) */
    function kerzeZeichnen(W, H, dt) {
      const TY = 693, u = tr.u, kt = kText(); M.labor(c, W, H, tischAnteil(H, TY), { raum: true });
      if (K1.phase === 'senken') { K1.senk = Math.min(1, K1.senk + dt * 1.6); if (K1.senk >= 1) { K1.phase = 'zu'; K1.t = 0; } }
      if (K1.phase === 'zu') { K1.t += dt; GL.forEach((g, i) => { if (K1.zeiten[i] == null && !(i === 2 && K1.spalt) && K1.t >= tEnde(i)) K1.zeiten[i] = tEnde(i); });
        if (GL.every((g, i) => K1.zeiten[i] != null || (i === 2 && K1.spalt)) && !K1.gemeldet) { K1.gemeldet = true; K1.laeufe.push({ spalt: K1.spalt, z: K1.zeiten.slice() }); } }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      GL.forEach((g, i) => { const cw = 64, ch = 92, aus = K1.zeiten[i] != null, tz = K1.phase === 'zu' ? K1.t : 0, rest = i === 2 && K1.spalt ? .8 : aus ? 0 : 1 - tz / tEnde(i), a = aus ? 0 : K1.phase === 'zu' ? Math.max(.12, Math.sqrt(Math.max(0, rest))) : 1;
        const yD = kerze(c, g.x, TY, cw, ch, !aus, zeit, { glimmt: aus && tz - K1.zeiten[i] < 1.2 });
        kerzenflamme(c, g.x + 3, yD, 60, zeit + i * 2, a, { ruhig: K1.phase === 'zu' });
        if (aus) { const ta = K1.t - K1.zeiten[i]; rauchfaden(c, g.x + 3, yD - 4, zeit, Math.max(0, 1 - ta / 9), Math.min(g.hh - ch - 20, 40 + ta * 60)); }
        // Becherglas: steht daneben (offen) oder wird umgedreht über die Kerze gestülpt
        const sp = i === 2 && K1.spalt ? 14 : 0;
        if (sp) for (const s of [-1, 1]) { const bx = g.x + s * (g.b / 2 - 6); M.holz(c, cc => { cc.beginPath(); cc.rect(bx - 14, TY - sp, 28, sp); }, bx - 14, TY - sp, 28, sp); }
        if (K1.phase === 'offen') { /* nichts: Gläser stehen hinter der Reihe bereit (rechts unten in der Karte erklärt) */ }
        else { const dy = (1 - K1.senk) * -(g.hh + 120), rand = TY - sp + dy, mitte = rand - g.hh / 2; c.save(); c.beginPath(); c.rect(g.x - g.b, rand - g.hh - .5, g.b * 2, g.hh + 30); c.clip(); /* Schatten des umgedrehten Glases (läge jetzt oben) abschneiden */ c.translate(g.x, mitte); c.rotate(PI); c.translate(-g.x, -mitte);
          M.becherglas(c, g.x, mitte + g.hh / 2, g.b, g.hh, null, null); c.restore();
          if (K1.phase === 'zu') { const bes = Math.min(1, tz / (tEnde(i) * 1.2)) * (i === 2 && K1.spalt ? .45 : 1); /* Beschlag: Wassertröpfchen innen oben */
            const zr = L.zufall(40 + i), yO = rand - g.hh + 6, xl = g.x - g.b / 2 + 4, bb = g.b - 8; c.save(); c.beginPath(); c.rect(xl, yO, bb, g.hh - 10); c.clip();
            const hz = c.createLinearGradient(0, yO, 0, yO + g.hh * .6); hz.addColorStop(0, `rgba(225,234,242,${.2 * bes})`); hz.addColorStop(1, 'rgba(225,234,242,0)'); c.fillStyle = hz; c.fillRect(xl, yO, bb, g.hh * .6); /* feiner Beschlag, oben am dichtesten */
            for (let j = 0; j < 420 * bes; j++) { const xx = xl + zr() * bb, yy = yO + Math.pow(zr(), 1.8) * g.hh * .6, r = .35 + zr() * zr() * 1.5; c.fillStyle = `rgba(240,246,250,${(.25 + zr() * .35).toFixed(2)})`; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); }
            if (aus) { const ta = K1.t - K1.zeiten[i], rg = c.createLinearGradient(0, yO, 0, yO + Math.min(g.hh * .7, 20 + ta * 25)); rg.addColorStop(0, `rgba(200,200,200,${Math.max(0, .16 - ta * .012)})`); rg.addColorStop(1, 'rgba(200,200,200,0)'); c.fillStyle = rg; c.fillRect(xl, yO, bb, g.hh * .7); } c.restore(); } }
        M.schild(c, g.n + (sp ? ' · mit Spalt' : ''), g.x, TY + 36, { al: 'center', k: kt });
      });
      // Stoppuhren / Messwerte
      const K = M.karte(c, 930, 60, 300, 340, { titel: 'Stoppuhr', text: 'Zeit vom Überstülpen bis zum Erlöschen', farbe: 'che', k: kt });
      GL.forEach((g, i) => { const y = K.iy + 26 + i * 70, lauf = K1.phase === 'zu' ? (K1.zeiten[i] ?? K1.t) : 0, fertig = K1.zeiten[i] != null, weiter = i === 2 && K1.spalt && K1.phase === 'zu';
        M.text(c, g.n + (i === 2 && K1.spalt ? ' (Spalt)' : ''), K.ix, y, { stufe: 'schild', k: kt });
        c.fillStyle = '#0f1a14'; L.rr(c, K.ix, y + 8, 150, 38, 6); c.fill(); c.strokeStyle = M.farbe('line'); c.stroke(); c.fillStyle = fertig ? '#7cf29a' : '#c9f7d6'; c.font = M.font(24, 700, M.MONO); c.textAlign = 'right'; c.fillText(z(lauf, 1) + ' s', K.ix + 140, y + 36); c.textAlign = 'left';
        if (weiter) M.text(c, 'brennt weiter', K.ix + 162, y + 33, { stufe: 'hinweis', k: kt }); else if (fertig) M.text(c, 'erloschen', K.ix + 162, y + 33, { stufe: 'hinweis', k: kt }); });
      if (K1.laeufe.length) M.text(c, 'Durchgänge: ' + K1.laeufe.length, K.ix, K.y + K.h - 18, { stufe: 'hinweis', k: kt });
      c.restore();
      status(K1.phase === 'offen' ? 'Drei gleiche Kerzen brennen.' : K1.phase === 'senken' ? 'Die Gläser werden übergestülpt …' : 'Gläser übergestülpt · ' + z(K1.t, 1) + ' s', K1.phase === 'offen' ? 'Stülpe die Gläser gleichzeitig über die Kerzen und stoppe die Zeit.' : 'Beobachte die Flammen und die Innenseite der Gläser.');
    }

    // ================= 2 Flammzonen =================
    const FZ = { x: 400, yD: 560, H: 400, mess: [], probe: null, aktion: null, at: 0, span: false, rohr: false, schale: false };
    const flammGeo = () => ({ w: FZ.H * .3, H: FZ.H, base: FZ.yD });
    const zoneVon = (x, y) => { const G = flammGeo(), fy = (G.base - y) / G.H, hw = G.w / 2 * prof(fy), fx = (x - FZ.x) / Math.max(1, hw);
      if (fy < -.03 || fy > 1.25 || Math.abs(x - FZ.x) > G.w * .8) return { n: 'Luft neben der Flamme', T: 60 + Math.max(0, 200 - Math.abs(x - FZ.x)) * .4 };
      if (fy > 1 || Math.abs(fx) > 1.08) return { n: 'heiße Abgase über/neben der Flamme', T: fy > 1 ? 900 - (fy - 1) * 1800 : 450 };
      if (Math.abs(fx) > .86) return { n: 'äußerer Rand (Flammensaum)', T: 1400 - Math.max(0, fy - .6) * 400, k: 'saum' };
      if (fy < .3 && Math.abs(fx) < .48) return { n: 'dunkle Zone um den Docht', T: 600 + fy / .3 * 200, k: 'kern' };
      if (fy < .12) return { n: 'blaue Zone am Flammenfuß', T: 900, k: 'blau' };
      return { n: 'leuchtende Zone', T: 1000 + Math.min(1, fy / .6) * 200 - Math.max(0, fy - .8) * 300, k: 'leucht' }; };
    function zonenZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(); M.schemaFlaeche(c, W, H, { ton: 'che' });
      if (FZ.aktion) FZ.at += dt;
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      // große Kerze (etwa 4-fach vergrößert)
      const yD = kerze(c, FZ.x, 760, 230, 190, true, zeit, { dochtNeig: 10 }); FZ.yD = yD;
      let wind = 0; if (FZ.aktion === 'schale' && FZ.at < 4) wind = 0;
      const sch = FZ.aktion === 'schale' && FZ.at < 4.5;
      const ff = kerzenflamme(c, FZ.x, yD, FZ.H * (sch ? .9 : 1), zeit, 1, { wind });
      const G = flammGeo();
      // Holzspan quer durch die Flamme
      if (FZ.aktion === 'span') { const yy = G.base - G.H * .22, p = Math.min(1, FZ.at / .6), aus = FZ.at > 2.6, xs = FZ.x - 250 + (aus ? -(FZ.at - 2.6) * 600 : 0); if (FZ.at > 3.2) { FZ.aktion = null; FZ.span = true; }
        else { M.holz(c, cc => { cc.beginPath(); cc.rect(xs - 160 + p * 160, yy - 6, 520, 12); }, xs - 160 + p * 160, yy - 6, 520, 12); } }
      // Glasrohr in die dunkle Zone, Wachsdampf tritt aus, Tochterflamme
      if (FZ.aktion === 'rohr' || FZ.rohr) { const x0 = FZ.x + 4, y0 = G.base - G.H * .1, x1 = FZ.x + 210, y1 = G.base - G.H * .5; FZ.rohr = true;
        c.save(); c.lineCap = 'round'; c.strokeStyle = M.hd('rgba(120,150,175,.65)', 'rgba(200,225,240,.5)'); c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 + 3, y0 - 6); c.lineTo(x1 + 3, y1 - 6); c.stroke(); c.restore();
        const ta = FZ.aktion === 'rohr' ? FZ.at : 10; for (let i = 0; i < 6; i++) rauchwolke(c, x1 + 10 + i * 10 + Math.sin(zeit * 2 + i) * 4, y1 - 10 - i * 16, 10 + i * 4, Math.min(.35, ta * .3) * (1 - i / 7), L.dunkel() ? 240 : 165);
        if (ta > 1.8) kerzenflamme(c, x1 + 8, y1 - 4, 70, zeit + 5, Math.min(1, (ta - 1.8) * 2), { wind: 6 });
        if (FZ.aktion === 'rohr' && FZ.at > 4) FZ.aktion = null;
        M.beschriftung(c, ta > 1.8 ? 'Tochterflamme' : 'weißer Dampf', x1 + 12, y1 - 36, x1 - 10, y1 - 120, { leicht: true, al: 'center', k: kt }); }
      // Porzellanschale in die leuchtende Zone
      if (sch) { const yy = G.base - G.H * .55, p = Math.min(1, FZ.at / .5); const sx = FZ.x - 300 + p * 300; if (FZ.at > 4) { FZ.aktion = null; FZ.schale = true; }
        for (let i = 0; i < 5; i++) rauchwolke(c, sx + (i - 2) * 40, yy - 20 - Math.sin(zeit * 2 + i) * 6, 24, .18 * p, 50);
        const pg = c.createLinearGradient(0, yy - 22, 0, yy + 14); pg.addColorStop(0, '#fbfbf8'); pg.addColorStop(1, '#c9c7c0'); c.fillStyle = pg; c.beginPath(); c.ellipse(sx, yy - 4, 110, 18, 0, 0, PI); c.lineTo(sx - 110, yy - 10); c.ellipse(sx, yy - 10, 110, 12, 0, PI, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,90,85,.6)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = `rgba(20,18,16,${Math.min(.85, FZ.at * .4)})`; c.beginPath(); c.ellipse(sx, yy + 10, 70 * Math.min(1, FZ.at * .5), 8, 0, 0, 7); c.fill(); }
      // Messfühler
      for (const m of FZ.mess) { c.fillStyle = M.hd('#334155', '#e2e8f0'); c.beginPath(); c.arc(m.x, m.y, 4, 0, 7); c.fill(); M.text(c, String(m.i), m.x + 8, m.y - 6, { stufe: 'leicht', halo: true, k: kt }); }
      if (FZ.probe) { const p = FZ.probe; c.save(); c.lineCap = 'round'; c.strokeStyle = '#8b939c'; c.lineWidth = 7; c.beginPath(); c.moveTo(720, p.y + 40); c.lineTo(p.x + 6, p.y); c.stroke(); c.strokeStyle = '#d6d3cc'; c.lineWidth = 4; c.beginPath(); c.moveTo(p.x + 40, p.y - 2.2); c.lineTo(p.x + 3, p.y); c.stroke(); c.restore(); c.fillStyle = '#f97316'; c.beginPath(); c.arc(p.x, p.y, 3.5, 0, 7); c.fill(); }
      // rechte Seite: Messwerte und Ergebnisse
      const K = M.karte(c, 760, 40, 470, 300, { titel: 'Thermoelement: Temperatur in der Flamme', text: 'Tippe in die Flamme, um dort zu messen.', farbe: 'che', k: kt });
      FZ.mess.slice(-6).forEach((m, j) => M.text(c, m.i + '   ' + m.n + ':  ≈ ' + (Math.round(m.T / 50) * 50) + ' °C', K.ix, K.iy + 14 + j * 26 * kt, { stufe: 'text', k: kt }));
      const E = M.karte(c, 760, 356, 470, 390, { titel: 'Beobachtungen', farbe: 'che', k: kt }); let ey = E.iy + 6;
      if (FZ.span) { M.text(c, 'Holzspan nach 2 s quer in der Flamme:', E.ix, ey, { stufe: 'text', k: kt }); const sx = E.ix, sy = ey + 14, sw = 400; M.holz(c, cc => { cc.beginPath(); cc.rect(sx, sy, sw, 16); }, sx, sy, sw, 16);
        const hw = G.w / 2 * prof(.22), sk = sw / 520, mx = sx + 250 * sk; for (const s of [-1, 1]) { const g = c.createRadialGradient(mx + s * hw * sk * 1.1, sy + 8, 1, mx + s * hw * sk * 1.1, sy + 8, 26 * sk + 14); g.addColorStop(0, 'rgba(15,10,6,.95)'); g.addColorStop(.6, 'rgba(60,35,15,.6)'); g.addColorStop(1, 'rgba(60,35,15,0)'); c.fillStyle = g; c.fillRect(mx + s * hw * sk * 1.1 - 40, sy, 80, 16); }
        ey += 56; }
      if (FZ.rohr) { M.text(c, 'Glasrohr aus der dunklen Zone: weißer Dampf tritt aus;', E.ix, ey, { stufe: 'text', k: kt }); M.text(c, 'am Rohrende lässt er sich anzünden.', E.ix, ey + 20, { stufe: 'text', k: kt }); ey += 50; }
      if (FZ.schale) { M.text(c, 'Porzellanschale in der leuchtenden Zone:', E.ix, ey, { stufe: 'text', k: kt }); const px = E.ix + 70, py = ey + 34; c.fillStyle = '#efeee9'; c.beginPath(); c.ellipse(px, py, 60, 18, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,90,85,.6)'; c.stroke();
        const rg = c.createRadialGradient(px, py, 2, px, py, 40); rg.addColorStop(0, 'rgba(15,13,12,.95)'); rg.addColorStop(.6, 'rgba(30,26,24,.7)'); rg.addColorStop(1, 'rgba(30,26,24,0)'); c.fillStyle = rg; c.beginPath(); c.ellipse(px, py, 44, 13, 0, 0, 7); c.fill();
        M.text(c, 'schwarzer Belag (Ruß) auf der Unterseite', px + 76, py + 5, { stufe: 'text', k: kt }); ey += 66; }
      if (!FZ.span && !FZ.rohr && !FZ.schale) M.text(c, 'Noch kein Versuch gemacht.', E.ix, ey, { stufe: 'erklaerung', k: kt });
      c.restore();
      status('Kerzenflamme (vergrößert)', FZ.mess.length ? 'Letzte Messung: ' + FZ.mess[FZ.mess.length - 1].n : 'Tippe in die Flamme oder starte einen Versuch.');
      void ff;
    }

    // ================= 3 Zündtemperatur =================
    const PROBEN = [{ n: 'Streichholzkopf', T: 80, a: -PI / 2 - .2 }, { n: 'Zeitungspapier', T: 175, a: PI / 6 + .3 }, { n: 'Holzspan (Fichte)', T: 280, a: PI * 5 / 6 - .3 }];
    const ZT = { an: false, t: 0, zuend: [null, null, null] };
    const ztNeu = () => { ZT.an = false; ZT.t = 0; ZT.zuend = [null, null, null]; };
    const blechT = () => 20 + 340 * (1 - Math.exp(-ZT.t / 45));
    function zuendZeichnen(W, H, dt) {
      const TY = 693, u = tr.u, kt = kText(); M.labor(c, W, H, tischAnteil(H, TY), { raum: true });
      if (ZT.an) { ZT.t += dt * 5; PROBEN.forEach((p, i) => { if (ZT.zuend[i] == null && blechT() >= p.T) ZT.zuend[i] = { T: Math.round(blechT()), t: ZT.t }; }); }
      const T = blechT();
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const x = 400, gz = TY - 190;
      { /* Dreifuß in derselben Schrägansicht wie das Blech: Ring (Ellipse) mit drei Beinen */ const ry0 = gz - 8 - 55 + 8, rx = 128, ryy = 33, bein = (a, vorn) => { const x0 = x + Math.cos(a) * rx, y0 = ry0 + Math.sin(a) * ryy, x1 = x + Math.cos(a) * (rx + 34), y1 = TY - (vorn ? 2 : 34);
          const g = c.createLinearGradient(Math.min(x0, x1) - 4, 0, Math.max(x0, x1) + 4, 0); g.addColorStop(0, '#20252d'); g.addColorStop(.45, '#7d8794'); g.addColorStop(1, '#1a1e25'); c.strokeStyle = g; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.lineCap = 'butt'; };
        M.schatten(c, x, TY - 14, 330, 16, .22); bein(-PI / 2, false);
        M.brenner(c, x, TY, 120, ZT.an ? (TY - 120) - (ry0 + 4) : 0, zeit, { art: 'rauschend', schlauch: -1 });
        c.strokeStyle = '#2a303a'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, ry0, rx, ryy, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(190,200,212,.5)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, ry0 - 1.5, rx, ryy, 0, .1, PI - .1); c.stroke();
        bein(PI / 2 + .9, true); bein(PI / 2 - .9, true); }
      // Eisenblech schräg von oben: Viereck mit Anlauffarben in der Mitte
      const bw = 360, bt = 110, yO = gz - 8, poly = [[x - bw / 2, yO], [x + bw / 2, yO], [x + bw / 2 - 40, yO - bt], [x - bw / 2 + 40, yO - bt]];
      c.fillStyle = '#3a3f46'; c.beginPath(); c.moveTo(x - bw / 2, yO); c.lineTo(x + bw / 2, yO); c.lineTo(x + bw / 2, yO + 5); c.lineTo(x - bw / 2, yO + 5); c.fill();
      c.save(); c.beginPath(); poly.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); const bg = c.createLinearGradient(x - bw / 2, yO - bt, x + bw / 2, yO); bg.addColorStop(0, '#9aa1a8'); bg.addColorStop(.5, '#757c84'); bg.addColorStop(1, '#5b6168'); c.fillStyle = bg; c.fill(); c.clip();
      const cy = yO - bt / 2, w1 = (T - 20) / 340; if (w1 > .2) { const af = c.createRadialGradient(x, cy, 4, x, cy, 120); /* Anlauffarben von Stahl: strohgelb ≈ 220 °C, braun ≈ 250 °C, blau ≈ 300 °C */
        af.addColorStop(0, T > 290 ? 'rgba(60,80,170,.75)' : T > 240 ? 'rgba(130,70,40,.7)' : 'rgba(200,170,80,.55)'); af.addColorStop(.35, T > 240 ? 'rgba(160,110,50,.55)' : 'rgba(210,185,100,.35)'); af.addColorStop(.7, 'rgba(210,185,100,.25)'); af.addColorStop(1, 'rgba(210,185,100,0)'); c.save(); c.translate(x, cy); c.scale(1, .32); c.translate(-x, -cy); c.fillStyle = af; c.beginPath(); c.arc(x, cy, 120, 0, 7); c.fill(); c.restore(); }
      c.restore(); c.strokeStyle = 'rgba(20,24,30,.65)'; c.lineWidth = 1; c.beginPath(); poly.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke();
      // Proben auf dem Kreis um die Mitte (gleicher Abstand zur Flamme)
      const lage = p => [x + Math.cos(p.a) * 112, cy + Math.sin(p.a) * 34];
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([4, 4]); c.beginPath(); c.ellipse(x, cy, 112, 34, 0, 0, 7); c.stroke(); c.setLineDash([]);
      const order = PROBEN.map((p, i) => i).sort((a, b) => lage(PROBEN[a])[1] - lage(PROBEN[b])[1]);
      for (const i of order) { const p = PROBEN[i], [px, py] = lage(p), zd = ZT.zuend[i], ta = zd ? ZT.t - zd.t : -1;
        if (i === 0) { /* Streichholz: Holzstäbchen mit Kopf */ c.save(); c.translate(px, py); c.rotate(-.25); M.holz(c, cc => { cc.beginPath(); cc.rect(-10, -3, 70, 6); }, -10, -3, 70, 6); if (ta > 0) { c.fillStyle = `rgba(20,14,10,${Math.min(.9, ta / 30)})`; c.fillRect(-10, -3, Math.min(70, 8 + ta * 1.2), 6); }
          c.fillStyle = ta > 0 ? '#2a1d16' : '#9b1c1c'; c.beginPath(); c.ellipse(-14, 0, 9, 6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,10,10,.6)'; c.stroke(); c.restore();
          if (ta >= 0 && ta < 2) { feuerball(c, px - 14, py - 6, 14 + ta * 10, 1 - ta / 2); } if (ta >= 0 && ta < 40) kerzenflamme(c, px - 14, py - 2, 38, zeit + 3, Math.min(1, .6 + ta * .1) * (1 - ta / 40), { wind: 4 }); }
        if (i === 1) { /* Zeitungspapier: zerknülltes Stück mit Druckzeilen */ const br = ta > 0 ? Math.min(1, ta / 8) : 0; c.save(); c.translate(px, py); c.beginPath(); c.moveTo(-26, 6); c.lineTo(-22, -12); c.lineTo(-4, -20); c.lineTo(18, -14); c.lineTo(28, 2); c.lineTo(14, 10); c.lineTo(-10, 12); c.closePath();
          const pg = c.createLinearGradient(-26, -20, 28, 12); pg.addColorStop(0, br > .5 ? '#1d1a17' : '#ecebe4'); pg.addColorStop(1, br > .5 ? '#3a3632' : '#c9c7bd'); c.fillStyle = pg; c.fill(); c.strokeStyle = 'rgba(90,90,80,.6)'; c.stroke(); c.clip();
          if (br <= .5) { c.fillStyle = 'rgba(60,60,60,.45)'; for (let j = 0; j < 6; j++) c.fillRect(-20, -14 + j * 4.5, 36, 1.4); } if (T > 140 && !zd) { c.fillStyle = `rgba(150,100,40,${Math.min(.5, (T - 140) / 80)})`; c.fillRect(-30, -24, 60, 40); } c.restore();
          if (ta >= 0 && ta < 14) feuer(c, px, py + 6, 50, 70, zeit + 2, Math.min(1, ta * 1.5) * (1 - ta / 14), 3); }
        if (i === 2) { /* Holzspan */ c.save(); c.translate(px, py); c.rotate(.2); M.holz(c, cc => { cc.beginPath(); cc.rect(-36, -5, 72, 10); }, -36, -5, 72, 10); if (T > 220) { c.fillStyle = `rgba(30,18,10,${Math.min(.85, (T - 220) / 90 + (ta > 0 ? ta / 20 : 0))})`; c.fillRect(-36, -5, 72, 10); } c.restore();
          if (T > 230 && !zd) for (let j = 0; j < 3; j++) rauchwolke(c, px + Math.sin(zeit + j) * 6, py - 14 - j * 14 - (zeit * 20 % 14), 10 + j * 4, .12, 220);
          if (ta >= 0) feuer(c, px, py + 2, 60, 60, zeit + 4, Math.min(1, ta * .8), 5); }
        M.schild(c, p.n, px + (i === 0 ? -10 : i === 1 ? 40 : -40), py + (i === 0 ? -56 : 36), { al: i === 1 ? 'left' : i === 2 ? 'right' : 'center', k: kt }); }
      // Thermometer mit Messfühler
      const tx = 700, ty = 330; c.strokeStyle = '#1b1d21'; c.lineWidth = 4; c.beginPath(); c.moveTo(tx, ty + 80); c.bezierCurveTo(tx - 40, ty + 160, x + 200, cy + 60, x + 140, cy + 8); c.stroke(); c.strokeStyle = '#8b939c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 140, cy + 8); c.lineTo(x + 118, cy + 2); c.stroke();
      c.fillStyle = '#e8b923'; L.rr(c, tx - 70, ty - 20, 140, 110, 14); c.fill(); c.strokeStyle = 'rgba(60,45,5,.6)'; c.stroke(); c.fillStyle = '#c5d4be'; L.rr(c, tx - 56, ty - 6, 112, 46, 6); c.fill(); c.fillStyle = '#16211a'; c.font = M.font(30, 700, M.MONO); c.textAlign = 'right'; c.fillText(Math.round(T) + '°C', tx + 50, ty + 28); c.textAlign = 'left';
      c.fillStyle = '#2b2e33'; c.font = M.font(12, 600); c.fillText('Oberfläche', tx - 52, ty + 64);
      // Messwerte
      const K = M.karte(c, 860, 60, 370, 250, { titel: 'Beobachtung', text: 'Alle Proben liegen gleich weit von der Flammenmitte entfernt.', farbe: 'che', k: kt });
      PROBEN.forEach((p, i) => M.text(c, p.n + ': ' + (ZT.zuend[i] ? 'entzündet bei ' + ZT.zuend[i].T + ' °C' : '–'), K.ix, K.iy + 16 + i * 28, { stufe: 'text', k: kt }));
      M.text(c, 'Heizdauer: ' + Math.round(ZT.t) + ' s', K.ix, K.iy + 16 + 3 * 28, { stufe: 'hinweis', k: kt });
      c.restore();
      status('Blech: ' + Math.round(T) + ' °C', ZT.an ? 'Der Brenner heizt die Blechmitte (Zeitraffer).' : 'Zünde den Brenner unter dem Blech an.');
    }

    // ================= 4 Zerteilungsgrad =================
    const ZE = { probe: 'nagel', t: -1, ergebnisse: {} };
    const ZPROBEN = { nagel: 'Eisennagel', wolle: 'Eisenwolle', mehl: 'Mehl (Häufchen)', staub: 'Mehlstaub (aufgewirbelt)' };
    const ZERG = { nagel: 'glüht an der Spitze rot, brennt nicht', wolle: 'glüht auf und verbrennt mit Funken', mehl: 'wird an der Oberfläche braun, brennt nicht', staub: 'verpufft in einer großen Stichflamme' };
    function zerteilZeichnen(W, H, dt) {
      const TY = 693, u = tr.u, kt = kText(); M.labor(c, W, H, tischAnteil(H, TY), { raum: true });
      if (ZE.t >= 0) { ZE.t = ZE.fix != null ? ZE.fix : ZE.t + dt; if (ZE.t > 4.5 && !ZE.ergebnisse[ZE.probe]) ZE.ergebnisse[ZE.probe] = ZERG[ZE.probe]; }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const x = 380, top = M.brenner(c, x, TY, 150, 0, zeit, { schlauch: -1 }); const fH = 150; const fy = top - 1;
      M.brennerflamme(c, x, fy, fH, zeit, 'rauschend', 8);
      const p = ZE.probe, t = ZE.t, drin = t >= 0 && t < 4.6, sy = fy - fH * .5, px = x;
      // Tiegelzange von rechts (zwei gekreuzte Stahlschenkel)
      const zange = (ex, ey) => { c.save(); c.lineCap = 'round'; for (const s of [-1, 1]) { c.strokeStyle = '#59616b'; c.lineWidth = 6; c.beginPath(); c.moveTo(ex + 6, ey + s * 3); c.quadraticCurveTo(ex + 60, ey + s * 6, ex + 90, ey); c.lineTo(ex + 330, ey - s * 18); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex + 92, ey - 2); c.lineTo(ex + 330, ey - s * 18 - 2); c.stroke(); }
        c.fillStyle = M.metall(c, ex + 84, 0, 12, 0, false, 'chrom'); c.beginPath(); c.arc(ex + 90, ey, 6, 0, 7); c.fill(); c.restore(); };
      const ex = drin ? px + 8 : px + 240, ey = drin ? sy : TY - 260;
      if (p === 'nagel') { const gl = drin ? Math.min(1, t / 3) : 0; c.save(); c.translate(ex, ey); const g = c.createLinearGradient(-90, 0, 0, 0); g.addColorStop(0, `rgb(${Math.round(120 + 135 * gl)},${Math.round(125 + 20 * gl)},${Math.round(132 - 90 * gl)})`); g.addColorStop(.5, '#7b828a'); g.addColorStop(1, '#5d646b');
        c.fillStyle = g; c.fillRect(-90, -4, 92, 8); c.beginPath(); c.moveTo(-90, -4); c.lineTo(-104, 0); c.lineTo(-90, 4); c.fill(); c.fillStyle = '#4b5158'; c.fillRect(0, -9, 5, 18); if (gl > .3) M.leuchten(c, -92, 0, 22, [255, 120, 40], gl * .6); c.restore(); zange(ex + 5, ey); }
      if (p === 'wolle') { const br = drin ? Math.min(1, t / 3.2) : 0; const zr = L.zufall(9); c.save(); c.lineWidth = .6;
        for (let i = 0; i < 260; i++) { const xx = ex - 70 + zr() * 70, yy = ey - 22 + zr() * 44, glu = br > 0 && zr() < br * (1.2 - (xx - ex + 70) / 70); c.strokeStyle = glu ? (zr() < .5 ? '#ffb347' : '#ff7a1a') : (br > .8 && zr() < .6 ? '#3a3632' : zr() < .5 ? '#8b9097' : '#c3c8ce');
          c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + (zr() - .5) * 16, yy + (zr() - .5) * 16, xx + (zr() - .5) * 18, yy + (zr() - .5) * 12); c.stroke(); } c.restore();
        if (br > 0 && br < 1) { M.leuchten(c, ex - 40, ey, 60, [255, 150, 50], .55 * br); for (let i = 0; i < 26; i++) { const ph = (zeit * 1.5 + i * .37) % 1, a = i * 2.4, r = 20 + ph * 90; c.strokeStyle = `rgba(255,${200 - ph * 80 | 0},90,${1 - ph})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ex - 40 + Math.cos(a) * r, ey + Math.sin(a) * r * .7 - ph * 30); c.lineTo(ex - 40 + Math.cos(a) * (r + 8), ey + Math.sin(a) * (r + 8) * .7 - ph * 30); c.stroke(); } }
        zange(ex, ey); }
      if (p === 'mehl') { const yS = drin ? sy + 10 : ey, xS = drin ? px - 40 : ex - 40; /* Verbrennungslöffel / Spatel mit Mehlhäufchen */ c.fillStyle = M.metall(c, 0, yS - 2, 0, 5, true, 'stahl'); c.fillRect(xS + 40, yS - 2, 300, 5); c.fillStyle = M.metall(c, xS - 40, 0, 80, 0, false, 'stahl'); c.beginPath(); c.ellipse(xS, yS, 40, 9, 0, 0, PI); c.fill();
        const br = drin ? Math.min(1, t / 3) : 0; const mg = c.createLinearGradient(0, yS - 22, 0, yS); mg.addColorStop(0, br > .5 ? '#7b5a35' : '#f6f2e8'); mg.addColorStop(1, br > .5 ? '#a68456' : '#e3dccb'); c.fillStyle = mg; c.beginPath(); c.moveTo(xS - 34, yS); c.quadraticCurveTo(xS - 10, yS - 30, xS, yS - 28); c.quadraticCurveTo(xS + 12, yS - 30, xS + 34, yS); c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,110,90,.4)'; c.stroke(); }
      if (p === 'staub') { /* Glasrohr mit Gummiball, Mehl wird durch die Flamme geblasen */ const rx = px - 260, ry = sy + 120; c.save(); c.lineCap = 'round'; c.strokeStyle = M.hd('rgba(120,150,175,.65)', 'rgba(200,225,240,.5)'); c.lineWidth = 14; c.beginPath(); c.moveTo(rx, ry); c.lineTo(px - 60, sy + 30); c.stroke(); c.restore();
        const bg = c.createRadialGradient(rx - 30, ry + 10, 4, rx - 24, ry + 14, 36); bg.addColorStop(0, '#e07a4f'); bg.addColorStop(1, '#8c2d12'); c.fillStyle = bg; const dr = drin && t < .4 ? .7 : 1; c.beginPath(); c.ellipse(rx - 24, ry + 14, 34 * dr, 28 * dr, -.6, 0, 7); c.fill();
        if (drin) { const ph = Math.min(1, t / .5); const zs = L.zufall(77); for (let i = 0; i < 90; i++) { const f = zs(), xx = px - 60 + f * 120 * ph + (zs() - .5) * 30 * f, yy = sy + 30 - f * 60 * ph + (zs() - .5) * 40 * f, r = 6 + f * 16; /* Mehlstaubwolke: weich, fächert sich auf */
            const g = c.createRadialGradient(xx, yy, 0, xx, yy, r); g.addColorStop(0, `rgba(240,234,220,${(.28 * (1 - f * .5)).toFixed(3)})`); g.addColorStop(1, 'rgba(240,234,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); }
          if (t > .4 && t < 2.2) feuerball(c, px + 20, sy - 70, 60 + (t - .4) * 70, 1 - (t - .4) / 1.8); if (t > 1.6) for (let i = 0; i < 4; i++) rauchwolke(c, px + 20 + i * 15, sy - 160 - (t - 1.6) * 40 - i * 20, 40, Math.max(0, .25 - (t - 1.6) * .08), 120); } }
      // Karte: Oberfläche
      const K = M.karte(c, 760, 50, 470, 190, { titel: 'Ein Würfel wird zerteilt', farbe: 'che', k: kt });
      const zeilen = [['Kantenlänge', 'Anzahl Würfel', 'Oberfläche'], ['1 cm', '1', '6 cm²'], ['1 mm', '1000', '60 cm²'], ['0,1 mm', '1 000 000', '600 cm²']];
      zeilen.forEach((r, i) => r.forEach((s, j) => M.text(c, s, K.ix + j * 150, K.iy + 10 + i * 26, { stufe: i ? 'text' : 'schild', k: kt })));
      const E = M.karte(c, 760, 290, 470, 300, { titel: 'Beobachtungen in der Brennerflamme', farbe: 'che', k: kt });
      Object.keys(ZPROBEN).forEach((k2, i) => { M.text(c, ZPROBEN[k2] + ':', E.ix, E.iy + 14 + i * 52, { stufe: 'schild', k: kt }); M.text(c, ZE.ergebnisse[k2] || '–', E.ix, E.iy + 36 + i * 52, { stufe: 'text', k: kt }); });
      M.text(c, '⚠ Mehlstaub nur als Lehrerversuch, Schutzbrille, Abstand.', 760, 616, { stufe: 'status', farbe: M.hd('#b45309', '#fbbf24'), halo: true, k: kt });
      c.restore();
      status('Probe: ' + ZPROBEN[p], drin ? 'Die Probe ist in der Flamme.' : 'Halte die Probe in die heißeste Stelle der Flamme.');
    }

    // ================= 5 Löschen am Holzfeuer =================
    const LM = { wasser: ['💧 Wasser', 'zuend'], decke: ['🟫 Löschdecke', 'sauer'], co2: ['🧯 CO₂-Löscher', 'sauer'], sand: ['⛱ Sand', 'sauer'], abbrennen: ['🪵 kein Holz nachlegen', 'brenn'] };
    const SEITEN = { brenn: 'Brennstoff', sauer: 'Sauerstoff', zuend: 'Zündtemperatur' };
    const LO = { mittel: 'wasser', t: -1, staerke: 1, glut: 1, nass: 0, zugeordnet: {}, antwort: null };
    const loNeu = () => { LO.t = -1; LO.staerke = 1; LO.glut = 1; LO.nass = 0; LO.antwort = null; LO.decke = 0; LO.sand = 0; LO.holz = 1; LO.rueck = false; };
    loNeu();
    let dreieckTipp = [];
    function loeschenZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(), gy = M.landschaft(c, W, H, { horizont: (tr.oy + 430 * u) / H, boden: 'wiese' }); void gy;
      const m = LO.mittel; if (LO.t >= 0) LO.t += dt; const t = LO.t;
      if (t >= 0) { if (m === 'wasser') { LO.staerke = Math.max(0, 1 - t / 2.2); LO.glut = Math.max(0, 1 - t / 3); LO.nass = Math.min(1, t / 2.5); }
        if (m === 'decke') { LO.decke = Math.min(1, t / .8); LO.staerke = Math.max(0, 1 - t / 1.2); LO.glut = Math.max(0, 1 - t / 8); }
        if (m === 'sand') { LO.sand = Math.min(1, t / 2.4); LO.staerke = Math.max(0, 1 - t / 2.4); LO.glut = Math.max(0, 1 - t / 3); }
        if (m === 'co2') { const r = t > 7; LO.rueck = r; LO.staerke = r ? Math.min(.8, (t - 7) * .3) : Math.max(0, 1 - t / 1.4); LO.glut = 1; }
        if (m === 'abbrennen') { LO.holz = Math.max(0, 1 - t / 9); LO.staerke = Math.max(0, Math.min(1, LO.holz * 1.6)); LO.glut = Math.max(0, Math.min(1, LO.holz * 2.5)); } }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      // Pflaster unter der Feuerschale
      const bx = 380, by = 600; { const zr = L.zufall(21); c.fillStyle = M.hd('rgba(120,100,75,.55)', 'rgba(60,50,38,.6)'); c.beginPath(); c.ellipse(bx, by + 38, 250, 34, 0, 0, 7); c.fill(); /* Kiesfläche unter der Feuerschale */
        for (let i = 0; i < 500; i++) { const a = zr() * 6.283, r = Math.sqrt(zr()); c.fillStyle = zr() < .5 ? M.hd('rgba(230,222,205,.5)', 'rgba(150,140,125,.45)') : 'rgba(30,25,20,.3)'; c.fillRect(bx + Math.cos(a) * r * 245, by + 38 + Math.sin(a) * r * 32, 2, 1.5); } }
      // Feuerschale: Stahlschale auf drei Beinen
      M.schatten(c, bx, by + 44, 320, 14, .35);
      for (const s of [-1, 0, 1]) { c.strokeStyle = '#1d1f23'; c.lineWidth = 7; c.beginPath(); c.moveTo(bx + s * 110, by - 20); c.lineTo(bx + s * 130, by + 40); c.stroke(); }
      const sg = c.createLinearGradient(bx - 170, 0, bx + 170, 0); sg.addColorStop(0, '#16181b'); sg.addColorStop(.35, '#3c4046'); sg.addColorStop(.6, '#2a2d32'); sg.addColorStop(1, '#101113'); c.fillStyle = sg; c.beginPath(); c.ellipse(bx, by - 70, 170, 34, 0, 0, PI); c.quadraticCurveTo(bx - 160, by + 4, bx, by + 6); c.quadraticCurveTo(bx + 160, by + 4, bx + 170, by - 70); c.closePath(); c.fill();
      c.fillStyle = 'rgba(120,60,30,.35)'; c.beginPath(); c.ellipse(bx + 40, by - 30, 70, 20, 0, 0, 7); c.fill(); /* Flugrost außen */
      // Holz (liegt in der Schale), Glut
      const ko = 1 - LO.holz * .4, hz = LO.holz;
      c.fillStyle = '#2b2522'; c.beginPath(); c.ellipse(bx, by - 72, 160, 30, 0, 0, 7); c.fill(); /* Asche */
      if (LO.glut > 0) { const gg = c.createRadialGradient(bx, by - 76, 5, bx, by - 76, 130); gg.addColorStop(0, `rgba(255,120,30,${.75 * LO.glut})`); gg.addColorStop(.6, `rgba(200,50,10,${.4 * LO.glut})`); gg.addColorStop(1, 'rgba(120,20,5,0)'); c.fillStyle = gg; c.beginPath(); c.ellipse(bx, by - 76, 150, 28, 0, 0, 7); c.fill(); }
      const dS = 34 * Math.max(.4, hz); if (hz > .05) { scheit(c, bx - 120, by - 74, bx + 60, by - 118, dS, ko, LO.glut * .8, zeit); scheit(c, bx + 130, by - 70, bx - 40, by - 122, dS, ko, LO.glut * .8, zeit + 1); }
      if (LO.nass > 0) { c.fillStyle = `rgba(20,20,22,${.35 * LO.nass})`; c.beginPath(); c.ellipse(bx, by - 76, 140, 24, 0, 0, 7); c.fill(); }
      feuer(c, bx, by - 84, 230 * Math.max(.4, hz), 260 * (LO.rueck ? .8 : 1), zeit, LO.staerke, 1);
      if (hz > .05) scheit(c, bx - 140, by - 64, bx + 110, by - 78, dS * .95, ko * .8, LO.glut * .9, zeit + 2);
      if (LO.staerke < .9 && (LO.glut > .1 || m === 'wasser')) for (let i = 0; i < 6; i++) rauchwolke(c, bx + Math.sin(zeit * .7 + i) * 40, by - 160 - ((zeit * 30 + i * 40) % 220), 40 + i * 6, (m === 'wasser' && t >= 0 && t < 6 ? .45 : .18) * (1 - i / 7), m === 'wasser' ? 235 : 150);
      // Löschmittel im Einsatz
      if (m === 'wasser' && t >= 0 && t < 3) { c.strokeStyle = 'rgba(160,205,240,.8)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 300); c.quadraticCurveTo(200, 230, bx - 20, by - 100); c.stroke(); c.lineCap = 'butt';
        for (let i = 0; i < 30; i++) { const f = ((zeit * 2 + i * .13) % 1); c.fillStyle = 'rgba(190,225,250,.8)'; c.beginPath(); c.arc(bx - 60 + Math.sin(i * 7.7) * 90, by - 110 + f * 50, 2.5, 0, 7); c.fill(); } }
      if (m === 'decke' && LO.decke > 0) { const dd = LO.decke, hb = 200 * (1 - dd), top = by - 142 - hb, saum = by - 40 - hb, rim = by - 78 - hb; /* Löschdecke (Glasfasergewebe, etwa 1 m × 1 m): liegt auf den Scheiten, fällt über den Rand, Ecken hängen herab */
        const zr = L.zufall(8), H0 = [[-205, saum + 62], [-160, saum + 14], [-100, saum + 22], [-30, saum + 12], [40, saum + 24], [110, saum + 10], [165, saum + 18], [208, saum + 64]];
        c.beginPath(); c.moveTo(bx - 205, saum + 62); c.quadraticCurveTo(bx - 200, rim + 8, bx - 178, rim); c.quadraticCurveTo(bx - 140, top + 16, bx - 70, top + 2); c.quadraticCurveTo(bx - 20, top - 10, bx + 20, top - 4); c.quadraticCurveTo(bx + 60, top + 6, bx + 90, top + 6);
        c.quadraticCurveTo(bx + 150, top + 18, bx + 176, rim); c.quadraticCurveTo(bx + 198, rim + 10, bx + 208, saum + 64);
        for (let i = H0.length - 2; i >= 0; i--) { const [xa, ya] = H0[i + 1], [xb, yb] = H0[i]; c.quadraticCurveTo(bx + (xa + xb) / 2, Math.max(ya, yb) + 6 + zr() * 6, bx + xb, yb); } c.closePath();
        const dg = c.createLinearGradient(bx - 150, top, bx + 120, saum + 40); dg.addColorStop(0, '#e3dccd'); dg.addColorStop(.5, '#c7beab'); dg.addColorStop(1, '#958c79'); c.fillStyle = dg; c.fill(); c.strokeStyle = 'rgba(60,55,45,.55)'; c.lineWidth = 1; c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(90,82,68,.12)'; for (let i = -70; i < 70; i++) { c.beginPath(); c.moveTo(bx + i * 6, top - 10); c.lineTo(bx + i * 6 + 24, saum + 70); c.stroke(); } /* Gewebe */
        for (const [fx, w0] of [[-200, 30], [-120, 20], [-40, 16], [50, 18], [130, 22], [205, 30]]) { const ox = bx + fx * .25, oy = top + 14; /* Falten laufen keilförmig zum Saum aus */
          c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx + fx - w0 * .2, saum + 30); c.lineTo(bx + fx + w0 * .5, saum + 30); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx + fx + w0 * .5, saum + 30); c.lineTo(bx + fx + w0, saum + 30); c.closePath(); c.fill(); }
        c.restore(); }
      if (m === 'sand' && LO.sand > 0) { const sd = LO.sand; if (t < 2.4) { c.fillStyle = 'rgba(214,186,130,.85)'; for (let i = 0; i < 50; i++) { const f = (zeit * 3 + i * .07) % 1; c.beginPath(); c.arc(bx - 40 + Math.sin(i * 4.1) * 30 + f * 20, by - 300 + f * 190, 2, 0, 7); c.fill(); } }
        const sg2 = c.createLinearGradient(0, by - 70 - 70 * sd, 0, by - 60); sg2.addColorStop(0, '#e2c58f'); sg2.addColorStop(1, '#b8955a'); c.fillStyle = sg2; c.beginPath(); c.moveTo(bx - 168, by - 70); c.quadraticCurveTo(bx - 60, by - 70 - 90 * sd, bx, by - 72 - 95 * sd); c.quadraticCurveTo(bx + 60, by - 70 - 90 * sd, bx + 168, by - 70); c.closePath(); c.fill();
        const zr = L.zufall(4); c.fillStyle = 'rgba(120,95,50,.4)'; for (let i = 0; i < 160 * sd; i++) c.fillRect(bx - 150 + zr() * 300, by - 75 - zr() * 80 * sd, 1.6, 1.6); }
      if (m === 'co2' && t >= 0 && t < 3) { feuerloescher(c, 120, by + 20, .9, 'co2'); for (let i = 0; i < 14; i++) { const f = ((zeit * 1.5 + i * .07) % 1); rauchwolke(c, 170 + f * (bx - 170), by - 120 + Math.sin(i * 3) * 30 * f, 20 + f * 50, .5 * (1 - f * .5), 245); } }
      // Branddreieck
      const dx0 = 820, dy0 = 120, ds = 320, P = [[dx0 + ds / 2, dy0], [dx0, dy0 + ds * .87], [dx0 + ds, dy0 + ds * .87]];
      const kanten = { sauer: [P[0], P[2]], brenn: [P[0], P[1]], zuend: [P[1], P[2]] }; dreieckTipp = [];
      const fertig = LO.t > 3 && LO.staerke < .05 || (m === 'abbrennen' && LO.holz <= 0) || (m === 'co2' && LO.t > 2);
      for (const [k2, [a, b]] of Object.entries(kanten)) { const weg = LO.antwort === k2 && LO.antwort === LM[m][1]; c.strokeStyle = weg ? M.alpha(M.fach('che'), .35) : LO.antwort === k2 ? M.farbe('warn') : M.hd('#b45309', '#fb923c'); c.lineWidth = 14; c.lineCap = 'round'; if (weg) c.setLineDash([10, 16]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = k2 === 'sauer' ? 70 : k2 === 'brenn' ? -70 : 0, oy = k2 === 'zuend' ? 34 : -6; const bx2 = M.schild(c, SEITEN[k2], mx + ox, my + oy, { al: 'center', aktiv: LO.antwort === k2, k: kt }); dreieckTipp.push({ k: k2, b: bx2, a, b2: b }); }
      M.text(c, 'Feuer', dx0 + ds / 2, dy0 + ds * .62, { stufe: 'titel', al: 'center', k: kt });
      if (fertig && !LO.antwort) M.text(c, 'Welche Seite wurde entfernt? Tippe sie an.', dx0 + ds / 2, dy0 + ds * .87 + 80, { stufe: 'status', al: 'center', farbe: M.fach('che'), k: kt });
      if (LO.antwort) { const ok = LO.antwort === LM[m][1]; M.karte(c, 780, dy0 + ds * .87 + 66, 440, null, { titel: ok ? '✔ Richtig' : '✖ Noch einmal überlegen', text: ok ? ({ wasser: 'Wasser kühlt das Holz unter die Zündtemperatur (Verdampfen braucht viel Wärme).', decke: 'Die Decke schneidet die Luftzufuhr ab – das Feuer erstickt.', co2: 'CO₂ verdrängt den Sauerstoff. Aber: Die Glut bleibt heiß – sie kann sich wieder entzünden.', sand: 'Der Sand deckt die Glut ab und hält die Luft fern.', abbrennen: 'Ohne Brennstoff erlischt das Feuer – so wirken auch Schneisen bei Waldbränden.' })[m] : 'Überlege: Was hat das Löschmittel weggenommen?', rand: ok ? 'gut' : 'warn', streifen: false, k: kt }); }
      c.restore();
      const zust = t < 0 ? 'Das Feuer brennt.' : LO.rueck ? 'Nach einigen Sekunden brennt es wieder!' : LO.staerke < .05 ? (LO.glut > .2 ? 'Die Flammen sind aus – die Glut ist noch heiß.' : 'Das Feuer ist aus.') : 'Löschen läuft …';
      status(zust, 'Löschmittel: ' + LM[m][0].replace(/^\S+ /, ''));
    }

    // ================= 6 Fettbrand =================
    const FB = { aktion: null, t: 0, aus: false };
    function fettZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(); M.schemaFlaeche(c, W, H, { ton: 'che' }); if (FB.aktion) FB.t = FB.fix != null ? FB.fix : FB.t + dt; const t = FB.t, a = FB.aktion; /* fix: feste Zeit nur für Prüfbilder (v.intern) */
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      // Küchenwand mit Fliesen (Bildfeld), Arbeitsplatte, Kochfeld
      M.bildfeld(c, 30, 40, 700, 700, () => {
        const dk = L.dunkel(); c.fillStyle = dk ? '#2c333d' : '#e9ecef'; c.fillRect(30, 40, 700, 520); c.strokeStyle = dk ? 'rgba(0,0,0,.35)' : 'rgba(120,130,140,.35)'; c.lineWidth = 1.5; for (let x = 30; x < 730; x += 70) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 560); c.stroke(); } for (let y = 40; y < 560; y += 70) { c.beginPath(); c.moveTo(30, y); c.lineTo(730, y); c.stroke(); }
        const ag = c.createLinearGradient(0, 560, 0, 740); ag.addColorStop(0, '#8a7458'); ag.addColorStop(.08, '#6b5841'); ag.addColorStop(.1, dk ? '#3b3f46' : '#d7d9dc'); ag.addColorStop(1, dk ? '#2a2d33' : '#b9bcc0'); c.fillStyle = ag; c.fillRect(30, 560, 700, 180); /* Arbeitsplatte, Schrankfront */
        c.fillStyle = '#121418'; c.beginPath(); c.moveTo(120, 560); c.lineTo(640, 560); c.lineTo(610, 520); c.lineTo(150, 520); c.closePath(); c.fill(); /* Glaskeramik */
        const ring = c.createRadialGradient(380, 542, 4, 380, 542, 120); ring.addColorStop(0, FB.aus ? 'rgba(160,30,20,.35)' : 'rgba(255,60,30,.8)'); ring.addColorStop(.7, FB.aus ? 'rgba(120,20,10,.2)' : 'rgba(200,30,10,.45)'); ring.addColorStop(1, 'rgba(120,20,10,0)'); c.save(); c.translate(380, 542); c.scale(1, .16); c.translate(-380, -542); c.fillStyle = ring; c.beginPath(); c.arc(380, 542, 120, 0, 7); c.fill(); c.restore();
        // Topf (Edelstahl) mit brennendem Öl
        const tx = 380, tyB = 548, tb = 230, th = 110; const tg = c.createLinearGradient(tx - tb / 2, 0, tx + tb / 2, 0); tg.addColorStop(0, '#5d646b'); tg.addColorStop(.25, '#e4e8eb'); tg.addColorStop(.45, '#9aa1a8'); tg.addColorStop(.75, '#c9ced3'); tg.addColorStop(1, '#4b5158');
        c.fillStyle = tg; c.fillRect(tx - tb / 2, tyB - th, tb, th); c.beginPath(); c.ellipse(tx, tyB, tb / 2, 10, 0, 0, PI); c.fill(); for (const s of [-1, 1]) { const hx = tx + s * (tb / 2 + 22); c.strokeStyle = "#2a2d31"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(tx + s * (tb / 2 - 2), tyB - th + 14); c.lineTo(hx, tyB - th + 12); c.lineTo(hx, tyB - th + 30); c.lineTo(tx + s * (tb / 2 - 2), tyB - th + 32); c.stroke(); c.lineCap = "butt"; }
        c.fillStyle = '#6b5a1e'; c.beginPath(); c.ellipse(tx, tyB - th + 2, tb / 2 - 2, 14, 0, 0, 7); c.fill(); c.strokeStyle = '#d9dde1'; c.lineWidth = 3; c.beginPath(); c.ellipse(tx, tyB - th, tb / 2, 15, 0, 0, 7); c.stroke();
        // Verlauf je nach Aktion
        let st = FB.aus ? 0 : 1; if (a === 'deckel') st = Math.max(0, 1 - t / .6); if (a === 'loescher') st = Math.max(0, 1 - t / 2);
        if (a === 'wasser') { if (t < .5) { c.save(); c.translate(240 - t * 40, tyB - th - 150); c.rotate(-.3 - t * 1.6); const glas = () => { c.beginPath(); c.moveTo(-27, -42); c.lineTo(-21, 40); c.quadraticCurveTo(0, 44, 21, 40); c.lineTo(27, -42); }; glas(); c.fillStyle = 'rgba(210,230,245,.25)'; c.fill(); c.save(); glas(); c.clip(); c.fillStyle = 'rgba(150,195,230,.55)'; c.fillRect(-30, -42 + 30 + t * 60, 60, 90); c.restore(); glas(); c.strokeStyle = 'rgba(200,225,245,.9)'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(-19, -34); c.lineTo(-15, 32); c.stroke(); c.restore(); }
          if (t > .3 && t < .8) { c.strokeStyle = 'rgba(160,205,240,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(250, tyB - th - 160); c.quadraticCurveTo(300, tyB - th - 100, tx - 20, tyB - th); c.stroke(); }
          if (t > .8) { const e = t - .8, r = Math.min(300, 60 + e * 600), al = Math.max(0, 1 - Math.max(0, e - .7) / 1.2), fy = tyB - th - 60 - Math.min(220, e * 360); feuer(c, tx, tyB - th + 4, tb * .9, Math.max(60, tyB - th - fy), zeit, al, 11); feuerball(c, tx, fy, r * .85, al, 3); for (let i = 0; i < 24; i++) { const ph = e * 1.4, an = -PI / 2 + (i / 24 - .5) * 2.6; c.fillStyle = `rgba(255,170,60,${Math.max(0, .9 - ph)})`; c.beginPath(); c.arc(tx + Math.cos(an) * ph * 300, tyB - th + Math.sin(an) * ph * 300 + ph * ph * 120, 3, 0, 7); c.fill(); } } }
        if (st > 0) feuer(c, tx, tyB - th + 4, tb * .95, 230, zeit, st, 7);
        if (a === 'deckel') { const y = tyB - th - 6 - Math.max(0, .6 - t) * 300; const dg = c.createLinearGradient(tx - tb / 2, 0, tx + tb / 2, 0); dg.addColorStop(0, '#6d747b'); dg.addColorStop(.3, '#eef1f3'); dg.addColorStop(1, '#5b6168'); c.fillStyle = dg; c.beginPath(); c.ellipse(tx, y, tb / 2 + 6, 22, 0, PI, 0); c.lineTo(tx + tb / 2 + 6, y + 3); c.lineTo(tx - tb / 2 - 6, y + 3); c.fill(); c.fillStyle = '#2a2d31'; L.rr(c, tx - 22, y - 34, 44, 12, 5); c.fill();
          if (t > .6 && t < 4) for (let i = 0; i < 3; i++) rauchwolke(c, tx + (i - 1) * 90, y - 30 - ((zeit * 20 + i * 30) % 80), 24, .14, 140); }
        if (a === 'loescher') { feuerloescher(c, 640, 650, 1, 'fett'); if (t < 2.4) for (let i = 0; i < 16; i++) { const f = ((zeit * 1.6 + i * .06) % 1); rauchwolke(c, 600 - f * (600 - tx), tyB - th - 40 + f * 30, 14 + f * 30, .6, 250); } if (t > 1) { c.fillStyle = 'rgba(245,245,235,.85)'; c.beginPath(); c.ellipse(tx, tyB - th + 2, tb / 2 - 6, 12, 0, 0, 7); c.fill(); } }
      }, { titel: 'Küche', k: kt });
      // Infokarten
      const K = M.karte(c, 760, 40, 470, null, { titel: 'Zahlen und Fakten', text: 'Speiseöl brennt, wenn es auf über 300 °C erhitzt wird. Wasser siedet schon bei 100 °C. Aus 1 Liter Wasser entstehen beim Verdampfen rund 1700 Liter Wasserdampf.', farbe: 'che', k: kt });
      const K2 = M.karte(c, 760, K.y + K.h + 16, 470, null, { titel: '⚠ Niemals mit Wasser löschen!', text: 'Diese Ansicht zeigt nur, warum. Nicht nachmachen – auch nicht mit kleinen Mengen.', rand: 'warn', streifen: false, k: kt });
      let txt = 'Wähle rechts, was du tun würdest.';
      if (a === 'wasser') txt = t < .8 ? 'Wasser fällt in das heiße Öl …' : 'Das Wasser sinkt unter das Öl und verdampft schlagartig. Der Dampf reißt brennendes Öl mit nach oben: eine Stichflamme bis zur Decke (Fettexplosion).';
      if (a === 'deckel') txt = t < 1 ? 'Der Deckel wird aufgelegt …' : 'Die Flammen sind aus. Herd ausschalten, Deckel liegen lassen, bis das Öl abgekühlt ist.';
      if (a === 'loescher') txt = t < 2 ? 'Der Fettbrandlöscher sprüht einen feinen Nebel …' : 'Die Flammen sind aus. Auf dem Öl liegt eine Schicht, die Luft abhält und kühlt.';
      M.karte(c, 760, K2.y + K2.h + 16, 470, null, { titel: 'Beobachtung', text: txt, k: kt });
      c.restore();
      status(a === 'wasser' && t > .8 ? 'Fettexplosion!' : FB.aus ? 'Der Fettbrand ist gelöscht.' : 'Öl brennt im Topf.', 'Herd zuerst ausschalten, wenn es gefahrlos geht.');
      if ((a === 'deckel' && t > .7) || (a === 'loescher' && t > 2.1)) FB.aus = true;
      if (a === 'wasser' && t > 3.2) FB.aktion = null;
    }

    // ================= 7 Brandklassen =================
    const KLASSEN = [['A', 'Feste Stoffe (mit Glut)', 'Holz, Papier, Textilien, Kohle'], ['B', 'Flüssige oder flüssig werdende Stoffe', 'Benzin, Spiritus, Lacke, Wachs'], ['C', 'Gase', 'Erdgas, Propan, Wasserstoff'], ['D', 'Metalle', 'Magnesium, Aluminiumpulver, Natrium'], ['F', 'Speiseöle und -fette', 'Fritteuse, Pfanne']];
    const KQ = [['Ein Papierkorb brennt.', ['wasser', 'schaum', 'abc']], ['Benzin brennt in einer Auffangwanne.', ['schaum', 'abc', 'co2']], ['Öl in der Fritteuse brennt.', ['fett']], ['Magnesiumspäne brennen in der Werkstatt.', ['d']], ['Gas brennt an einer Gasflasche (zuerst das Ventil schließen, wenn es gefahrlos geht).', ['abc']], ['Spiritus brennt in einer Porzellanschale.', ['schaum', 'abc', 'co2']], ['Ein Stapel Holzbretter brennt.', ['wasser', 'schaum', 'abc']], ['Ein Computer im Büro brennt (Strom abschalten).', ['co2', 'abc']]];
    const BK = { modus: 'erkunden', wahl: null, q: 0, richtig: 0, falsch: 0, antwort: null, reihe: [] };
    const bkNeu = () => { BK.reihe = KQ.map((_, i) => i).sort(() => Math.random() - .5); BK.q = 0; BK.richtig = 0; BK.falsch = 0; BK.antwort = null; };
    bkNeu();
    const klasseBild = (k, x, y, w, hh) => { /* kleine, realistische Szene je Brandklasse */
      const cx = x + w / 2, by = y + hh - 8;
      if (k === 'A') { scheit(c, cx - 50, by - 6, cx + 40, by - 26, 18, .6, .7, zeit); scheit(c, cx + 50, by - 6, cx - 30, by - 30, 18, .6, .7, zeit + 1); feuer(c, cx, by - 18, 80, 70, zeit, .9, 2); }
      if (k === 'B') { c.fillStyle = '#20242a'; c.beginPath(); c.ellipse(cx, by - 6, 60, 10, 0, 0, 7); c.fill(); feuer(c, cx, by - 8, 110, 70, zeit + 1, .9, 4); }
      if (k === 'C') { const g = c.createLinearGradient(cx - 22, 0, cx + 22, 0); g.addColorStop(0, '#5b6e86'); g.addColorStop(.35, '#a9bdd4'); g.addColorStop(1, '#44546a'); c.fillStyle = g; L.rr(c, cx - 22, by - 70, 44, 70, 12); c.fill(); c.fillStyle = '#7b828a'; c.fillRect(cx - 5, by - 84, 10, 14); c.fillRect(cx, by - 80, 18, 6);
        c.save(); c.translate(cx + 22, by - 77); c.rotate(PI / 2); kerzenflamme(c, 0, 0, 60, zeit, 1, {}); c.restore(); }
      if (k === 'D') { const zr = L.zufall(3); for (let i = 0; i < 40; i++) { c.strokeStyle = zr() < .5 ? '#c9ced3' : '#8b9198'; c.lineWidth = 1.5; c.beginPath(); const xx = cx - 50 + zr() * 100, yy = by - 6 - zr() * 14; c.arc(xx, yy, 4 + zr() * 5, 0, 4); c.stroke(); }
        M.leuchten(c, cx, by - 24, 70, [255, 255, 255], .9); M.leuchten(c, cx, by - 24, 30, [255, 255, 250], 1); }
      if (k === 'F') { c.fillStyle = '#2a2d31'; c.beginPath(); c.moveTo(cx - 60, by - 22); c.lineTo(cx + 60, by - 22); c.lineTo(cx + 50, by - 4); c.lineTo(cx - 50, by - 4); c.fill(); c.fillRect(cx + 58, by - 20, 50, 7); feuer(c, cx, by - 22, 110, 70, zeit + 2, .9, 6); } };
    const LOE = Object.keys(LOESCHER);
    let bkTipp = [];
    function klassenZeichnen(W, H) {
      const u = tr.u, kt = kText(); M.schemaFlaeche(c, W, H, { ton: 'che' }); c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const markiert = BK.modus === 'erkunden' && BK.wahl ? LOESCHER[BK.wahl][1] : [];
      KLASSEN.forEach(([k, n, bsp], i) => { const x = 25 + i * 243, y = 58, w = 230, hh = 282, an = markiert.includes(k);
        M.karte(c, x, y, w, hh, { aktiv: an, k: kt }); M.bildfeld(c, x + 10, y + 10, w - 20, 130, () => { const dk = L.dunkel(); c.fillStyle = dk ? '#151a22' : '#2a313c'; c.fillRect(x + 10, y + 10, w - 20, 130); klasseBild(k, x + 10, y + 10, w - 20, 130); });
        c.fillStyle = an ? M.fach('che') : M.farbe('text'); c.font = M.font(40 * kt, 800); c.textAlign = 'left'; c.fillText(k, x + 14, y + 190);
        c.font = M.schrift('titel', kt); c.fillStyle = M.farbe('text'); M.umbruch(c, n, x + 62, y + 168, w - 74, 21 * kt); c.font = M.schrift('text', kt); c.fillStyle = M.farbe('muted'); M.umbruch(c, bsp, x + 14, y + 230, w - 26, 20 * kt); });
      bkTipp = [];
      LOE.forEach((art, i) => { const x = 120 + i * 200, aktiv = BK.wahl === art || (BK.antwort != null && KQ[BK.reihe[BK.q]] && KQ[BK.reihe[BK.q]][1].includes(art) && BK.antwort !== null); const b = feuerloescher(c, x, 690, 1.3, art, aktiv); bkTipp.push({ art, b });
        if (BK.modus === 'erkunden') M.text(c, LOESCHER[art][1].join(', '), x, 726, { stufe: 'schild', al: 'center', k: kt }); });
      if (BK.modus === 'quiz') { if (BK.q < BK.reihe.length) { const Q = KQ[BK.reihe[BK.q]]; M.karte(c, 25, 356, 1200, 54, { aktiv: true, titel: 'Welcher Feuerlöscher passt? ' + Q[0], k: kt });
          if (BK.antwort != null) M.text(c, (Q[1].includes(BK.antwort) ? '✔ Richtig. ' : '✖ Nicht geeignet. ') + 'Geeignet: ' + Q[1].map(a => LOESCHER[a][0].replace(/-\n([a-zäöü])/, '$1').replace('\n', '')).join(', ') + ' – tippe zum Weitermachen.', 625, 740, { stufe: 'status', al: 'center', farbe: Q[1].includes(BK.antwort) ? 'gut' : 'warn', k: kt }); }
        else M.karte(c, 25, 356, 1200, 54, { aktiv: true, titel: `Geschafft: ${BK.richtig} richtig, ${BK.falsch} falsch. „Neu mischen“ startet von vorn.`, k: kt }); }
      else M.text(c, 'Tippe auf einen Feuerlöscher: Für welche Brandklassen ist er geeignet?', 625, 388, { stufe: 'status', al: 'center', k: kt });
      c.restore();
      status(BK.modus === 'quiz' ? `Quiz: ✔ ${BK.richtig}   ✖ ${BK.falsch}` : 'Brandklassen und Feuerlöscher', BK.wahl && BK.modus === 'erkunden' ? 'Löscher: ' + LOESCHER[BK.wahl][0].replace(/-\n([a-zäöü])/, '$1').replace('\n', '') : 'Auf dem Etikett eines Feuerlöschers stehen die Buchstaben der Brandklassen.');
    }

    // ================= Schleife, Zeiger =================
    v.loop(dt => { const W = C.w, H = C.h; c.clearRect(0, 0, W, H); zeit += dt; tr.u = Math.min(W / 1250, H / 770); tr.ox = (W - 1250 * tr.u) / 2; tr.oy = (H - 770 * tr.u) / 2;
      besucht.add(ansicht);
      if (ansicht === 'kerze') kerzeZeichnen(W, H, dt); else if (ansicht === 'zonen') zonenZeichnen(W, H, dt); else if (ansicht === 'zuend') zuendZeichnen(W, H, dt); else if (ansicht === 'zerteil') zerteilZeichnen(W, H, dt);
      else if (ansicht === 'loeschen') loeschenZeichnen(W, H, dt); else if (ansicht === 'fett') fettZeichnen(W, H, dt); else klassenZeichnen(W, H); });
    v.zeiger(C.cv, { down(p) { const x = (p.x - tr.ox) / tr.u, y = (p.y - tr.oy) / tr.u;
      if (ansicht === 'zonen' && x < 740) { const zn = zoneVon(x, y); FZ.probe = { x, y }; FZ.mess.push({ x, y, n: zn.n, T: zn.T, k: zn.k, i: FZ.mess.length + 1 }); v.aktualisiere(); }
      if (ansicht === 'loeschen') for (const d of dreieckTipp) { const b = d.b, nah = x >= b.x - 10 && x <= b.x + b.w + 10 && y >= b.y - 10 && y <= b.y + b.h + 10; const [a, e] = [d.a, d.b2], L2 = (e[0] - a[0]) ** 2 + (e[1] - a[1]) ** 2, tt = L.clamp(((x - a[0]) * (e[0] - a[0]) + (y - a[1]) * (e[1] - a[1])) / L2, 0, 1), ab = Math.hypot(x - a[0] - tt * (e[0] - a[0]), y - a[1] - tt * (e[1] - a[1]));
        if (nah || ab < 22) { if (LO.t > 0) { LO.antwort = d.k; if (d.k === LM[LO.mittel][1]) LO.zugeordnet[LO.mittel] = true; } v.aktualisiere(); return; } }
      if (ansicht === 'klassen') { if (BK.modus === 'quiz' && BK.antwort != null) { BK.q++; BK.antwort = null; v.aktualisiere(); return; }
        for (const q of bkTipp) { const b = q.b; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h + 10) { if (BK.modus === 'erkunden') BK.wahl = q.art; else if (BK.q < BK.reihe.length) { BK.antwort = q.art; if (KQ[BK.reihe[BK.q]][1].includes(q.art)) BK.richtig++; else BK.falsch++; } v.aktualisiere(); return; } } } } });

    // ================= Regler =================
    const ANSICHTEN = [['kerze', '🕯 Kerze unter dem Glas'], ['zonen', '🔥 Flammzonen'], ['zuend', '🌡 Zündtemperatur'], ['zerteil', '✨ Zerteilungsgrad'], ['loeschen', '🧯 Löschen'], ['fett', '🍳 Fettbrand'], ['klassen', '🅰 Brandklassen']];
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'kerze') reg.append(h('div', { class: 'reihe' }, v.knopf('⬇ Gläser überstülpen', () => { k1Neu(); K1.gemeldet = false; K1.phase = 'senken'; }, 'prim'), v.knopf('↺ Gläser abnehmen', () => { k1Neu(); })),
        v.wahl([[false, '1000-mL-Glas dicht'], [true, '1000-mL-Glas auf Klötzchen (Spalt)']], K1.spalt, w => { K1.spalt = w; k1Neu(); }), v.text('Drei gleiche Kerzen, Bechergläser mit 250 mL, 600 mL und 1000 mL. Achte auch auf die Innenseite der Gläser.'));
      if (ansicht === 'zonen') reg.append(h('div', { class: 'reihe' }, v.knopf('🪵 Holzspan quer durch', () => { FZ.aktion = 'span'; FZ.at = 0; }), v.knopf('🧪 Glasrohr in die dunkle Zone', () => { FZ.aktion = 'rohr'; FZ.at = 0; FZ.rohr = false; }), v.knopf('🥣 Porzellan in die leuchtende Zone', () => { FZ.aktion = 'schale'; FZ.at = 0; })),
        v.knopf('Messungen löschen', () => { FZ.mess = []; FZ.probe = null; }), v.text('Tippe in die Flamme: Das Thermoelement misst dort die Temperatur. Werte sind gerundete Richtwerte.'));
      if (ansicht === 'zuend') reg.append(h('div', { class: 'reihe' }, v.knopf(ZT.an ? '⏸ Brenner aus' : '🔥 Brenner an', () => { ZT.an = !ZT.an; zeigeReg(); }, 'prim'), v.knopf('↺ Neue Proben', () => { ztNeu(); zeigeReg(); })), v.text('Auf einem Eisenblech liegen ein Streichholzkopf, ein Stück Zeitungspapier und ein Holzspan – alle gleich weit von der Mitte. Zeitraffer: 5-fach.'));
      if (ansicht === 'zerteil') reg.append(v.wahl(Object.entries(ZPROBEN), ZE.probe, w => { ZE.probe = w; ZE.t = -1; }), v.knopf('▶ In die Flamme', () => { ZE.t = 0; }, 'prim'), v.text('Eisen und Mehl gibt es jeweils als großes Stück und fein verteilt. Vergleiche.'));
      if (ansicht === 'loeschen') reg.append(v.wahl(Object.entries(LM).map(([k2, l]) => [k2, l[0]]), LO.mittel, w => { LO.mittel = w; loNeu(); }), h('div', { class: 'reihe' }, v.knopf('▶ Löschen', () => { loNeu(); LO.t = 0; }, 'prim'), v.knopf('🔥 Neu anzünden', () => loNeu())),
        v.text('Nach dem Löschen: Tippe im Branddreieck auf die Seite, die das Löschmittel entfernt hat.'));
      if (ansicht === 'fett') reg.append(v.knopf('🍳 Topfdeckel auflegen', () => { FB.aktion = 'deckel'; FB.t = 0; FB.aus = false; }, 'prim'), v.knopf('🧯 Fettbrandlöscher', () => { FB.aktion = 'loescher'; FB.t = 0; FB.aus = false; }), v.knopf('⚠ Wasser (nur ansehen!)', () => { FB.aktion = 'wasser'; FB.t = 0; FB.aus = false; FB.wasserGesehen = true; }), v.knopf('↺ Neu', () => { FB.aktion = null; FB.t = 0; FB.aus = false; }));
      if (ansicht === 'klassen') reg.append(v.wahl([['erkunden', '🔍 Erkunden'], ['quiz', '❓ Quiz']], BK.modus, w => { BK.modus = w; BK.wahl = null; if (w === 'quiz') bkNeu(); }), v.knopf('↺ Neu mischen', () => bkNeu()), v.text('Brandklassen nach DIN EN 2. Im Fachraum: Wo hängt der Feuerlöscher, welche Klassen stehen darauf?'));
    };
    const wahlAnsicht = v.wahl(ANSICHTEN, ansicht, w => { ansicht = w; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), wahlAnsicht, v.titel('Bedienung'), reg,
      h('p', { class: 'hint' }, 'Sicherheit im Fachraum: ', h('a', { href: '#fachraum' }, 'Begehbarer Fachraum (Feuerlöscher, Löschdecke)'), ' · ', h('a', { href: '#regeln' }, 'Regeln im Fachraum'), ' · ', h('a', { href: '#ghs' }, 'Gefahrenpiktogramme'), ' · ', h('a', { href: '#rosten' }, 'Rosten: Eisen und Sauerstoff')));
    zeigeReg();

    v.schritte([
      { text: 'Stülpe die <b>Bechergläser</b> über die Kerzen. Welche Kerze brennt am längsten? Was siehst du an der Innenseite der Gläser?', ziel: 'Alle drei Kerzen erlöschen lassen.', pruef: () => K1.laeufe.some(l => !l.spalt) },
      { text: 'Lege das große Glas auf <b>Klötzchen</b>, sodass unten ein Spalt bleibt. Was ändert sich?', pruef: () => K1.spalt && K1.phase === 'zu' && K1.t > 32 },
      { text: 'Miss die <b>Temperatur</b> an mindestens vier Stellen der Kerzenflamme. Wo ist es am heißesten?', ziel: 'Vier Messungen in verschiedenen Zonen.', pruef: () => new Set(FZ.mess.map(m => m.k).filter(Boolean)).size >= 3 && FZ.mess.length >= 4 },
      { text: 'Mache die drei Versuche an der Flamme: Holzspan, Glasrohr, Porzellanschale. Was brennt bei einer Kerze eigentlich?', pruef: () => FZ.span && FZ.rohr && FZ.schale },
      { text: 'Heize das Blech. In welcher Reihenfolge entzünden sich die Proben? Notiere die Temperaturen.', pruef: () => ZT.zuend.every(Boolean) },
      { text: 'Vergleiche <b>Nagel und Eisenwolle</b>, <b>Mehl und Mehlstaub</b> in der Flamme.', ziel: 'Alle vier Proben testen.', pruef: () => Object.keys(ZPROBEN).every(k2 => ZE.ergebnisse[k2]) },
      { text: '<b>Löschen:</b> Lösche das Feuer mit allen fünf Möglichkeiten und ordne sie im Branddreieck zu.', ziel: 'Fünf richtige Zuordnungen.', pruef: () => Object.keys(LM).every(k2 => LO.zugeordnet[k2]) },
      { text: '<b>Fettbrand:</b> Vergleiche Deckel und Wasser. Warum darf man Fett nie mit Wasser löschen?', pruef: () => FB.wasserGesehen && besucht.has('fett') },
      { text: '<b>Brandklassen-Quiz:</b> Wähle für 6 Brände den richtigen Feuerlöscher.', pruef: () => BK.richtig >= 6 }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['Becherglas', 'Zeit bis zum Erlöschen'], GL.map((g, i) => [g.n, K1.laeufe.length ? (K1.laeufe[K1.laeufe.length - 1].z[i] != null ? z(K1.laeufe[K1.laeufe.length - 1].z[i], 1) + ' s' : 'brennt weiter (Spalt)') : '–'])),
      v.tabelle(['Probe auf dem Blech', 'entzündet bei'], PROBEN.map((p, i) => [p.n, ZT.zuend[i] ? ZT.zuend[i].T + ' °C' : '–'])),
      v.tabelle(['Löschmittel', 'entfernt'], Object.entries(LM).map(([k2, l]) => [l[0].replace(/^\S+ /, ''), LO.zugeordnet[k2] ? SEITEN[l[1]] : '?'])),
      v.merke('Branddreieck:', 'Ein Feuer braucht drei Dinge gleichzeitig: einen Brennstoff, Sauerstoff (aus der Luft) und eine ausreichend hohe Temperatur (Zündtemperatur). Fehlt eines davon, erlischt das Feuer.'),
      v.merke('Kerze:', 'Unter dem Glas erlischt die Kerze, wenn nicht mehr genug Sauerstoff da ist – im großen Glas später als im kleinen. Ganz verbraucht ist der Sauerstoff dabei nicht (es bleiben etwa 15 %). Die Gläser beschlagen: Bei der Verbrennung entsteht Wasser. Es brennt nicht das feste Wachs, sondern Wachsdampf. In der leuchtenden Zone glühen Rußteilchen; am heißesten ist der äußere Rand der Flamme.'),
      v.merke('Zündtemperatur und Zerteilung:', 'Jeder Stoff hat eine eigene Zündtemperatur. Fein verteilte Stoffe (Eisenwolle, Mehlstaub) haben eine viel größere Oberfläche und kommen mit viel mehr Sauerstoff in Berührung – sie brennen schneller, Staub kann sogar explodieren.'),
      v.merke('Löschen:', 'Wasser kühlt unter die Zündtemperatur. Decke, Sand und CO₂ halten den Sauerstoff fern (Ersticken). Ohne Brennstoff erlischt das Feuer ebenfalls. CO₂ kühlt kaum – Glut kann sich wieder entzünden.'),
      v.merke('Fettbrand:', 'Niemals mit Wasser löschen: Das Wasser verdampft unter dem heißen Öl schlagartig und schleudert brennendes Fett heraus. Richtig: Deckel auflegen, Herd aus, Topf stehen lassen; oder Fettbrandlöscher (Brandklasse F). Im Notfall 112 anrufen.')]);
    v.intern = { zustand: () => ({ ansicht, K1: { phase: K1.phase, t: K1.t, zeiten: K1.zeiten }, mess: FZ.mess.length, ZT: { t: ZT.t, zuend: ZT.zuend }, ZE: ZE.ergebnisse, LO: { mittel: LO.mittel, t: LO.t, antwort: LO.antwort }, FB, BK: { modus: BK.modus, richtig: BK.richtig } }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; wahlAnsicht.setze(o.ansicht); }
        if (o.kerze) { k1Neu(); K1.phase = 'zu'; K1.senk = 1; K1.t = o.kerze; GL.forEach((g, i) => { if (!(i === 2 && K1.spalt) && K1.t >= tEnde(i)) K1.zeiten[i] = tEnde(i); }); } if (o.spalt != null) K1.spalt = !!o.spalt;
        if (o.messe) for (const [x, y] of o.messe) { const zn = zoneVon(x, y); FZ.probe = { x, y }; FZ.mess.push({ x, y, n: zn.n, T: zn.T, k: zn.k, i: FZ.mess.length + 1 }); }
        if (o.fz) Object.assign(FZ, o.fz); if (o.zt != null) { ZT.an = true; ZT.t = o.zt; PROBEN.forEach((p, i) => { if (ZT.zuend[i] == null && blechT() >= p.T) ZT.zuend[i] = { T: p.T + 3, t: ZT.t - 2 }; }); }
        if (o.probe) { ZE.probe = o.probe; ZE.t = o.zeT == null ? -1 : o.zeT; ZE.fix = o.zeFix; }
        if (o.mittel) { LO.mittel = o.mittel; loNeu(); if (o.loT != null) LO.t = o.loT; } if (o.antwort) LO.antwort = o.antwort;
        if (o.fett) { FB.aktion = o.fett; FB.t = o.fettT || 0; FB.aus = false; FB.fix = o.fettFix; } if (o.bk) Object.assign(BK, o.bk); zeigeReg(); } };
  }
});
})();
