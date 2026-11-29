// Digitales Labor – Wasserkreislauf (Physik/Erdkunde, Wetter & Klima): großer Wasserkreislauf als Landschaft im Querschnitt,
// Wasser für die Stadt (Brunnen → Wasserwerk → Hochbehälter → Haus → Kanal → Kläranlage → Fluss) und ein Quiz
// (Begriffe zuordnen, Anlagen benennen, „Stimmt das?“). Eigene Zeichnungen (Canvas 2D), keine fremden Bilder.
// Höhen und Längen sind stark überhöht und nicht maßstäblich (100 Bildpunkte ≈ 1000 m nur für die Höhenskala).
// Gerundete Richtwerte, nur als Faktenquelle benutzt:
//   Temperaturabnahme in der Standardatmosphäre 0,65 °C je 100 m, 15 °C auf Meereshöhe, 0-°C-Grenze ≈ 2300 m (ICAO-Standardatmosphäre, DWD-Wetterlexikon);
//   aufsteigende ungesättigte Luft kühlt sich um ≈ 1 °C je 100 m ab (trockenadiabatisch, DWD-Wetterlexikon);
//   mittlerer Niederschlag in Deutschland ≈ 790 mm im Jahr (DWD, 1991–2020); ≈ 97 % des Wassers der Erde ist Salzwasser,
//   ≈ 2/3 des Süßwassers ist als Eis gebunden (UBA, USGS); weltweit stammen > 80 % der Verdunstung aus den Meeren (USGS);
//   ≈ 70 % des Trinkwassers in Deutschland aus Grund- und Quellwasser, ≈ 125 Liter Trinkwasser je Person und Tag (UBA, BDEW);
//   Faulturm ≈ 37 °C, ≈ 20 Tage Aufenthalt, Biogas überwiegend Methan; Durchlaufzeit Kläranlage ≈ 1 Tag (UBA, DWA-Lehrmaterial);
//   1 bar ≈ 10 m Wassersäule; Trinkwasserleitungen frostfrei ≈ 1,2–1,8 m tief (DVGW-Merkblätter, gerundet).
'use strict';
(function () {
const h = L.h, M = L.mal;
const B = 1250, HO = 770, PI = Math.PI;
let DK = false;

// ---------- kleine Zeichenhelfer ----------
const pfad = (c, p) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); };
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const zufall = s => { s = Math.abs(Math.round(s)) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const rgb = (f, a = 1) => `rgba(${Math.round(f[0])},${Math.round(f[1])},${Math.round(f[2])},${a})`;
const hell = (f, k) => k >= 0 ? mix(f, [255, 255, 255], k) : mix(f, [0, 0, 0], -k);
const glatt = (a, b, x) => { const t = L.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// runder Strang (Rohr) mit Kontur und Glanzlinie oben links
const strang = (c, p, w, f, glanz = .35) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  pfad(c, p); c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = w + 2; c.stroke();
  pfad(c, p); c.strokeStyle = f; c.lineWidth = w; c.stroke();
  if (glanz) { c.translate(-w * .16, -w * .2); pfad(c, p); c.strokeStyle = `rgba(255,255,255,${glanz})`; c.lineWidth = Math.max(.7, w * .25); c.stroke(); }
  c.restore(); };
// Fließrichtung: wandernde Striche entlang eines Pfades
const fliessen = (c, p, w, farbe, t, sp, mu = [3, 13]) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(mu); c.lineDashOffset = -t * sp; pfad(c, p); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); c.restore(); };
const txt = (c, t, x, y, f = '13px Segoe UI', farbe = '#1c2533', al = 'left') => { c.font = f; c.fillStyle = farbe; c.textAlign = al; c.fillText(t, x, y); c.textAlign = 'left'; };
const schild = (c, t, x, y, o = {}) => { c.font = o.f || '600 13px Segoe UI'; const w = c.measureText(t).width + 12, hh = o.h || 20, al = o.al || 'left', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  c.fillStyle = o.bg || (DK ? 'rgba(15,23,42,.84)' : 'rgba(255,255,255,.9)'); L.rr(c, x0, y - hh / 2, w, hh, 5); c.fill();
  if (o.rand) { c.strokeStyle = o.rand; c.lineWidth = 1.5; c.stroke(); }
  c.fillStyle = o.farbe || (DK ? '#e8eef6' : '#1c2533'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, x0 + 6, y + .5); c.textBaseline = 'alphabetic'; return w; };
const umbruch = (c, t, maxW) => { const z = []; let s = ''; for (const w of t.split(' ')) { const p = s ? s + ' ' + w : w; if (c.measureText(p).width > maxW && s) { z.push(s); s = w; } else s = p; } if (s) z.push(s); return z; };
const spitze = (c, x, y, wi, gr, farbe) => { c.save(); c.translate(x, y); c.rotate(wi); c.fillStyle = farbe; c.beginPath(); c.moveTo(0, 0); c.lineTo(-gr, -gr * .55); c.lineTo(-gr * .7, 0); c.lineTo(-gr, gr * .55); c.closePath(); c.fill(); c.restore(); };
const ip = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
// Catmull-Rom über y(x) für weiche Geländelinien
const cr = (P, x) => { const n = P.length; if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1];
  let i = 1; while (x > P[i][0]) i++;
  const p0 = P[Math.max(0, i - 2)][1], p1 = P[i - 1][1], p2 = P[i][1], p3 = P[Math.min(n - 1, i + 1)][1], t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), t2 = t * t;
  return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t2 * t); };
// Fläche zwischen zwei Linien oben(x) und unten(x)
const zwischen = (c, oben, unten, x0, x1, st = 4) => { c.beginPath(); c.moveTo(x0, oben(x0)); for (let x = x0 + st; x < x1; x += st) c.lineTo(x, oben(x)); c.lineTo(x1, oben(x1)); c.lineTo(x1, unten(x1)); for (let x = x1 - st; x > x0; x -= st) c.lineTo(x, unten(x)); c.lineTo(x0, unten(x0)); c.closePath(); };
// Körner (Sand, Kies, Gestein) mit kleinem Glanzlicht oben links
const koerner = (c, x0, y0, x1, y1, n, farben, r0, r1, seed, glanz = 0) => { const r = zufall(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rr = r0 + r() * (r1 - r0), wi = r() * PI, q = .55 + r() * .35;
  c.fillStyle = farben[Math.floor(r() * farben.length)]; c.beginPath(); c.ellipse(x, y, rr, rr * q, wi, 0, 7); c.fill();
  if (glanz && rr > 1.5) { c.fillStyle = `rgba(255,255,255,${glanz})`; c.beginPath(); c.ellipse(x - rr * .3, y - rr * .3, rr * .34, rr * .2, wi, 0, 7); c.fill(); } } };
// Beton im Schnitt: Schraffur (technische Zeichnung) und Zuschlag
let MUSTER = null;
const betonMuster = c => { if (!MUSTER) { const cv = document.createElement('canvas'); cv.width = cv.height = 12; const x = cv.getContext('2d');
    x.fillStyle = '#b7b2a8'; x.fillRect(0, 0, 12, 12); x.strokeStyle = 'rgba(62,58,52,.42)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 12); x.lineTo(12, 0); x.moveTo(-6, 6); x.lineTo(6, -6); x.moveTo(6, 18); x.lineTo(18, 6); x.stroke();
    x.fillStyle = 'rgba(90,85,78,.45)'; x.fillRect(3, 8, 1.2, 1.2); x.fillRect(9, 3, 1, 1); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(7, 9, 1, 1); MUSTER = cv; }
  return c.createPattern(MUSTER, 'repeat'); };
const beton = (c, x, y, w, hh) => { c.fillStyle = betonMuster(c); c.fillRect(x, y, w, hh); c.fillStyle = lg(c, x, y, x + w, y + hh, ['rgba(255,255,255,.12)', 'rgba(0,0,0,.1)']); c.fillRect(x, y, w, hh); c.strokeStyle = 'rgba(40,38,34,.6)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };
// Mauerwerk im Schnitt
const mauer = (c, x, y, w, hh) => { c.fillStyle = '#c58466'; c.fillRect(x, y, w, hh); c.strokeStyle = 'rgba(240,225,210,.7)'; c.lineWidth = .8; for (let yy = y + 5; yy < y + hh; yy += 5) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
  c.strokeStyle = 'rgba(70,40,30,.45)'; c.lineWidth = .7; c.beginPath(); for (let s = -hh; s < w; s += 4) { c.moveTo(x + s, y + hh); c.lineTo(x + s + hh, y); } c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); c.beginPath(); for (let s = -hh; s < w; s += 4) { c.moveTo(x + s, y + hh); c.lineTo(x + s + hh, y); } c.stroke(); c.restore();
  c.strokeStyle = 'rgba(40,25,20,.6)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };

// =====================================================================
// Teil 1: Landschaft im Querschnitt (Blockbild: oben die Landoberfläche schräg von vorn, vorn der Schnitt durch den Untergrund)
// =====================================================================
const SY = 430, D = 36, XS = 340, LS = 412, LX0 = 580, LX1 = 712, QX = 872, QY = 328, NULLY = 200, BAUMGR = 268, TON = 26, SONNE = [200, 86];
// Vorderkante der Oberfläche (für x < XS: Meeresgrund)
const TER = [[-20, 614], [110, 604], [210, 574], [285, 522], [318, 470], [332, 440], [340, 430.5], [352, 424], [380, 414], [430, 407], [490, 403], [540, 401], [566, 405], [580, 412], [600, 438], [645, 447], [690, 437], [712, 412],
  [740, 398], [790, 380], [838, 350], [872, 328], [912, 292], [958, 238], [1004, 186], [1046, 148], [1062, 144], [1080, 152], [1112, 186], [1150, 224], [1200, 252], [1270, 268]];
const GW = [[XS, 431], [450, 424], [580, 412], [712, 412], [790, 392], [872, 329]];                 /* Grundwasserspiegel im Tiefland */
const GWR = [[872, 329], [940, 296], [1010, 268], [1100, 258], [1200, 275], [1270, 290]];          /* Grundwasser im klüftigen Gestein des Gebirges */
const CL = [[-20, 642], [200, 602], [300, 545], [XS, 506], [580, 493], [712, 479], [790, 441], [838, 403], [872, 331], [940, 318], [1010, 300], [1100, 292], [1200, 305], [1270, 318]]; /* Oberkante Tonschicht */
const ter = x => cr(TER, x);
const surf = x => x < XS ? SY : (x >= LX0 && x <= LX1 ? LS : ter(x));
const gw = x => x <= QX ? ip(GW, x) : ip(GWR, x);
const cl = x => ip(CL, x);
const nz = x => Math.sin(x * .07) * .5 + Math.sin(x * .19 + 1) * .3 + Math.sin(x * .41 + 2) * .2;
const SHORE = f => XS - 6 + 20 * f + 5 * Math.sin(f * 6.5);                                       /* Küstenlinie in der Tiefe des Blockbilds */
const seeRand = f => [LX0 + 7 * Math.sin(PI * f), LX1 - 7 * Math.sin(PI * f)];
// Fluss, Bach und Schmelzwasser auf der Oberfläche: [x, Tiefe f] (f = 0 vorn, 1 hinten)
const FLUSS = [[586, .55], [556, .62], [532, .48], [505, .36], [476, .46], [448, .62], [418, .55], [392, .4], [366, .3], [345, .28], [326, .3]];
const BACH = [[872, .08], [856, .22], [836, .3], [812, .26], [790, .36], [766, .44], [742, .5], [722, .52], [706, .52]];
const SCHMELZ = [[1000, .5], [980, .42], [960, .5], [940, .44], [918, .36], [898, .26], [880, .14], [872, .08]];
const aufBand = P => P.map(([x, f]) => [x, surf(x) - f * D]);
const fAuf = (P, x) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if ((x - a[0]) * (x - b[0]) <= 0) return a[1] + (b[1] - a[1]) * (x - a[0]) / ((b[0] - a[0]) || 1); } return -9; };
const C1 = { meerV: hex('#2c6d98'), meerH: hex('#a9cde2'), seeV: hex('#326d90'), seeH: hex('#a3c7da'), sand: hex('#d8c494'), wiese: hex('#6b9842'), wieseB: hex('#86ad5c'), fels: hex('#958e83'), schnee: hex('#f2f5f9') };
const bodenFarbe = (x, y, f) => {
  if (x < SHORE(f)) return mix(C1.meerV, C1.meerH, Math.pow(f, .7));
  if (x >= LX0 && x <= LX1) { const [a, b] = seeRand(f); if (x > a && x < b) return mix(C1.seeV, C1.seeH, Math.pow(f, .7)); return mix(hex('#8a8f5a'), hex('#a7a978'), f * .5); }
  if (x < XS + 24 + 8 * f) return mix(C1.sand, hex('#e8dbb6'), f * .5);
  if (y < NULLY + nz(x) * 10) return C1.schnee;
  if (y < BAUMGR + nz(x * 1.7) * 14) return mix(C1.fels, hex('#b3ac9d'), f * .3);
  return mix(C1.wiese, C1.wieseB, f * .6); };
const istWasser = (x, f) => x < SHORE(f) || (x >= LX0 && x <= LX1 && x > seeRand(f)[0] && x < seeRand(f)[1]);
// Bäume (fest gesetzt): Laubwald in der Ebene, Bäume am hinteren Seeufer (spiegeln sich), Bergwald bis zur Baumgrenze
const BAEUME = (() => { const r = zufall(4711), l = [];
  for (let i = 0; i < 70; i++) { const x = 376 + r() * 196, f = r(); if (x < XS + 36 || Math.abs(f - fAuf(FLUSS, x)) < .16) continue; if (x > 384 && x < 462 && f < .34) continue; l.push({ x, f, h: 15 + r() * 8, art: r() < .85 ? 'laub' : 'nadel', s: Math.floor(r() * 1e6) }); }
  for (let x = 590; x < 704; x += 6 + r() * 6) l.push({ x, f: 1.04, h: 13 + r() * 8, art: r() < .45 ? 'nadel' : 'laub', s: Math.floor(r() * 1e6), spiegel: true });
  for (let i = 0; i < 95; i++) { const x = 722 + r() * 200, f = r(), y = surf(x) - f * D; if (y < BAUMGR + 10 || Math.abs(f - fAuf(BACH, x)) < .12 || (x < 740 && f > .4)) continue; l.push({ x, f, h: 12 + r() * 7, art: r() < .82 ? 'nadel' : 'laub', s: Math.floor(r() * 1e6) }); }
  return l.sort((a, b) => b.f - a.f); })();
const DORF = [[392, .14, 11, 7], [404, .26, 9, 6], [418, .1, 12, 7], [431, .22, 10, 6], [446, .12, 11, 7], [452, .28, 8, 5]];

const laubbaum = (k, x, y, hh, seed) => { const r = zufall(seed);
  k.fillStyle = 'rgba(25,45,15,.3)'; k.beginPath(); k.ellipse(x + hh * .28, y + .5, hh * .34, hh * .075, 0, 0, 7); k.fill();
  k.strokeStyle = '#4a3322'; k.lineWidth = Math.max(1.2, hh * .08); k.beginPath(); k.moveTo(x, y); k.lineTo(x + .3, y - hh * .5); k.stroke();
  const cx = x, cy = y - hh * .62, R = hh * .36, bl = [];
  for (let i = 0; i < 9; i++) { const wi = r() * 2 * PI, d = Math.sqrt(r()) * R * .62; bl.push([cx + Math.cos(wi) * d, cy + Math.sin(wi) * d * .8, R * (.4 + r() * .22)]); }
  bl.sort((p, q) => q[1] - p[1]);
  for (const [bx, by, br] of bl) { const g = k.createRadialGradient(bx - br * .4, by - br * .45, br * .1, bx, by, br * 1.02); g.addColorStop(0, '#a6c463'); g.addColorStop(.45, '#5d8c33'); g.addColorStop(1, '#2b4d1d'); k.fillStyle = g; k.beginPath(); k.arc(bx, by, br, 0, 7); k.fill(); } };
const nadelbaum = (k, x, y, hh, seed) => { const r = zufall(seed), w = hh * (.2 + r() * .05), n = 6;
  k.fillStyle = 'rgba(20,35,15,.3)'; k.beginPath(); k.ellipse(x + hh * .25, y + .5, hh * .26, hh * .06, 0, 0, 7); k.fill();
  k.fillStyle = '#3e2c1e'; k.fillRect(x - .8, y - hh * .14, 1.6, hh * .14);
  k.beginPath(); k.moveTo(x, y - hh);
  for (let i = 1; i <= n; i++) { const yy = y - hh + hh * .86 * i / n, ww = w * i / n; k.lineTo(x + ww * .55, yy - hh * .06); k.lineTo(x + ww, yy); }
  for (let i = n; i >= 1; i--) { const yy = y - hh + hh * .86 * i / n, ww = w * i / n; k.lineTo(x - ww, yy); k.lineTo(x - ww * .55, yy - hh * .06); }
  k.closePath(); k.fillStyle = lg(k, x - w, 0, x + w, 0, ['#5b8a45', '#2f5a2c', '#183520']); k.fill(); };
const baum = (k, b) => { const y = surf(b.x) - b.f * D; (b.art === 'laub' ? laubbaum : nadelbaum)(k, b.x, y, b.h, b.s); };
const haeuschen = (k, x, y, w, hh) => { k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(x + 2, y - 1, w + 3, 2);
  k.fillStyle = lg(k, x, 0, x + w, 0, ['#f6f1e6', '#d3ccbc']); k.fillRect(x, y - hh, w, hh);
  k.fillStyle = lg(k, x, 0, x + w, 0, ['#d06a48', '#8c3922']); k.beginPath(); k.moveTo(x - 1.5, y - hh); k.lineTo(x + w * .5, y - hh - w * .5); k.lineTo(x + w + 1.5, y - hh); k.closePath(); k.fill();
  k.fillStyle = '#56687a'; k.fillRect(x + w * .18, y - hh * .68, w * .22, hh * .3); k.fillRect(x + w * .6, y - hh * .68, w * .22, hh * .3); };
// Fluss als Band mit Ufer, Wasser und Glanz; Breite wächst zur Mündung
const flussBand = (k, P, w0, w1) => { const p = aufBand(P), n = p.length - 1;
  for (const [farbe, extra] of [['rgba(70,85,45,.55)', 3], ['#3d7fb1', 0]]) for (let i = 0; i < n; i++) { k.strokeStyle = farbe; k.lineCap = 'round'; k.lineWidth = w0 + (w1 - w0) * i / n + extra; k.beginPath(); k.moveTo(p[i][0], p[i][1]); k.lineTo(p[i + 1][0], p[i + 1][1]); k.stroke(); }
  for (let i = 0; i < n; i++) { k.strokeStyle = 'rgba(190,225,245,.55)'; k.lineWidth = Math.max(.8, (w0 + (w1 - w0) * i / n) * .3); k.beginPath(); k.moveTo(p[i][0], p[i][1] - 1); k.lineTo(p[i + 1][0], p[i + 1][1] - 1); k.stroke(); } };
const gwSymbol = (k, x, y) => { k.fillStyle = '#1d5fc4'; k.beginPath(); k.moveTo(x - 6, y - 9); k.lineTo(x + 6, y - 9); k.lineTo(x, y - 1); k.closePath(); k.fill(); k.strokeStyle = '#1d5fc4'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(x - 6, y + 3); k.lineTo(x + 6, y + 3); k.moveTo(x - 3.5, y + 6); k.lineTo(x + 3.5, y + 6); k.stroke(); };

const landStatisch = (k, dk) => { DK = dk; const F = dk ? '#e8eef6' : '#1c2533', Fm = dk ? '#c3cedc' : '#3f4a5a';
  // Himmel
  k.fillStyle = lg(k, 0, 0, 0, SY, dk ? ['#15355a', '#2c5c8b', '#7da4c3'] : ['#3a80cb', '#8bbde6', '#e0eff9']); k.fillRect(-20, -20, B + 40, SY + 30);
  let g = k.createRadialGradient(SONNE[0], SONNE[1], 8, SONNE[0], SONNE[1], 230); g.addColorStop(0, 'rgba(255,250,215,.95)'); g.addColorStop(.18, 'rgba(255,240,180,.42)'); g.addColorStop(1, 'rgba(255,240,180,0)'); k.fillStyle = g; k.fillRect(-20, -20, 480, 360);
  g = k.createRadialGradient(SONNE[0] - 9, SONNE[1] - 9, 2, SONNE[0], SONNE[1], 29); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#fff4b8'); g.addColorStop(1, '#ffd24a'); k.fillStyle = g; k.beginPath(); k.arc(SONNE[0], SONNE[1], 28, 0, 7); k.fill();
  // 0-°C-Grenze (nur am Himmel sichtbar, Gelände liegt darüber)
  k.save(); k.setLineDash([7, 6]); k.strokeStyle = dk ? 'rgba(200,225,250,.5)' : 'rgba(255,255,255,.75)'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(146, NULLY); k.lineTo(B, NULLY); k.stroke(); k.restore();
  txt(k, '0-°C-Grenze ≈ 2300 m', 150, NULLY - 6, '600 12px Segoe UI', dk ? '#dbe7f3' : '#25466b');
  // ferne Bergkette und Hügel (Luftperspektive: blass und bläulich)
  const fern = (pts, f1, f2) => { k.beginPath(); k.moveTo(pts[0][0], SY); for (const [x, y] of pts) k.lineTo(x, y); k.lineTo(pts[pts.length - 1][0], SY); k.closePath(); k.fillStyle = lg(k, 0, Math.min(...pts.map(p => p[1])), 0, SY - 40, [f1, f2]); k.fill(); };
  fern([[860, 330], [930, 252], [990, 206], [1040, 176], [1100, 142], [1150, 122], [1190, 140], [1230, 166], [1270, 190]], dk ? '#5a728c' : '#a6b9cb', dk ? '#6a8096' : '#c4d1dd');
  k.save(); k.beginPath(); k.rect(1100, 100, 170, 66); k.clip(); fern([[1100, 142], [1150, 122], [1190, 140], [1230, 166], [1270, 190]], 'rgba(245,248,252,.85)', 'rgba(245,248,252,.0)'); k.restore();
  fern([[300, 376], [360, 356], [420, 346], [480, 352], [540, 340], [600, 348], [660, 336], [720, 344], [790, 330], [860, 334]], dk ? '#4e6a5c' : '#9db5a3', dk ? '#5b7567' : '#bccbbd');
  // ---------- Oberfläche (Band) in Streifen: Licht von oben links, hinten blasser ----------
  for (let x = -20; x < 1270; x += 3) { const x1 = x + 3, s = (surf(x1 + 1) - surf(x - 1)) / 5, licht = L.clamp(-s * .5, -.3, .3);
    for (let j = 0; j < 6; j++) { const f0 = j / 6, f1 = (j + 1) / 6, fm = (f0 + f1) / 2, xm = x + 1.5, ym = surf(xm) - fm * D;
      let col = bodenFarbe(xm, ym, fm); if (!istWasser(xm, fm)) col = hell(col, licht + fm * .08);
      k.fillStyle = rgb(col); k.beginPath(); k.moveTo(x, surf(x) - f0 * D + .5); k.lineTo(x1 + .7, surf(x1) - f0 * D + .5); k.lineTo(x1 + .7, surf(x1) - f1 * D - .5); k.lineTo(x, surf(x) - f1 * D - .5); k.closePath(); k.fill(); } }
  k.save(); zwischen(k, x => surf(x) - D, surf, -20, 1270, 3); k.clip();
  // Gras, Fels und Schnee: feine Struktur
  { const r = zufall(808); for (let i = 0; i < 2600; i++) { const x = -20 + r() * 1290, f = r(), y = surf(x) - f * D; if (istWasser(x, f)) continue; const col = bodenFarbe(x, y, f);
      k.fillStyle = col === C1.schnee ? 'rgba(160,180,205,.35)' : (r() < .5 ? 'rgba(25,45,15,.28)' : 'rgba(255,255,230,.22)'); k.fillRect(x, y, 1.3 + r(), 1); } }
  // Wellen auf dem Meer und dem See (zur Tiefe hin kleiner)
  { const r = zufall(99); for (let i = 0; i < 260; i++) { const f = Math.pow(r(), .8), x = -20 + r() * 760, y = SY - f * D; const see = x >= LX0 && x <= LX1; if (!istWasser(x, f) || (x > XS && !see)) continue; const yy = see ? LS - f * D : y, l = 3 + (1 - f) * 7;
      k.strokeStyle = r() < .5 ? 'rgba(255,255,255,.3)' : 'rgba(10,40,70,.22)'; k.lineWidth = .8 + (1 - f) * .6; k.beginPath(); k.moveTo(x - l, yy); k.quadraticCurveTo(x, yy - 1.2, x + l, yy); k.stroke(); } }
  // Sonnenglitzern (Spiegelung der Sonne)
  g = k.createRadialGradient(SONNE[0], SY - 18, 2, SONNE[0], SY - 18, 70); g.addColorStop(0, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)'); k.fillStyle = g; k.save(); k.translate(SONNE[0], SY - 18); k.scale(1, .3); k.translate(-SONNE[0], -(SY - 18)); k.fillRect(SONNE[0] - 80, SY - 100, 160, 170); k.restore();
  k.restore();
  // Brandung an der Küste
  k.strokeStyle = 'rgba(255,255,255,.8)'; k.lineWidth = 1.6; k.beginPath(); for (let f = 0; f <= 1.001; f += .05) k.lineTo(SHORE(f) - 1, SY - f * D); k.stroke();
  k.strokeStyle = 'rgba(255,255,255,.35)'; k.lineWidth = 1; k.beginPath(); for (let f = 0; f <= 1.001; f += .05) k.lineTo(SHORE(f) - 5, SY - f * D); k.stroke();
  // hinteres Seeufer, dann Fluss und Bäche
  zwischen(k, x => LS - D - 3.5, x => LS - D + .6, LX0, LX1, 4); k.fillStyle = '#4f7a35'; k.fill();
  flussBand(k, FLUSS, 3, 7.5); flussBand(k, BACH, 2.2, 3.4); flussBand(k, SCHMELZ, 1.6, 2.4);
  // Spiegelung der Uferbäume im See
  k.save(); zwischen(k, x => LS - D, x => LS, LX0 + 3, LX1 - 3, 3); k.clip(); k.globalAlpha = .3; k.translate(0, 2 * (LS - D) + 1); k.scale(1, -1);
  for (const b of BAEUME) if (b.spiegel) baum(k, b); k.restore();
  k.save(); zwischen(k, x => LS - D, x => LS, LX0 + 3, LX1 - 3, 3); k.clip(); k.strokeStyle = 'rgba(220,240,255,.35)'; k.lineWidth = .8; for (let y = LS - D + 4; y < LS; y += 3.2) { k.beginPath(); k.moveTo(LX0, y); k.lineTo(LX1, y); k.stroke(); } k.restore();
  // Dorf und Bäume (hinten zuerst)
  for (const [x, f, w, hh] of DORF) haeuschen(k, x, surf(x) - f * D, w, hh);
  for (const b of BAEUME) baum(k, b);
  // Hinterkante der Landoberfläche leicht betonen
  k.strokeStyle = 'rgba(0,0,0,.14)'; k.lineWidth = 1; k.beginPath(); for (let x = XS + 20; x <= 1270; x += 4) k.lineTo(x, surf(x) - D); k.stroke();

  // ---------- Schnitt durch den Untergrund ----------
  k.save(); zwischen(k, surf, () => HO + 10, -20, 1270); k.clip();
  k.fillStyle = lg(k, 0, 300, 0, HO, ['#857a6e', '#5d544b']); k.fillRect(-20, 0, B + 40, HO + 10);                         /* Festgestein */
  koerner(k, -20, 300, 1270, HO, 700, ['rgba(35,30,25,.22)', 'rgba(255,255,255,.07)'], .8, 2.6, 77);
  k.strokeStyle = 'rgba(35,30,25,.38)'; k.lineWidth = 1.2;
  for (const d of [46, 92, 142, 196, 250]) { k.beginPath(); for (let x = -20; x <= 1270; x += 8) k.lineTo(x, cl(x) + TON + d + Math.sin(x * .021 + d) * 3); k.stroke(); }
  { const r = zufall(5); k.lineWidth = .9; for (let i = 0; i < 90; i++) { const x = r() * 1250, y0 = cl(x) + TON + 8 + r() * 300, l = 8 + r() * 22; k.beginPath(); k.moveTo(x, y0); k.lineTo(x + (r() - .5) * 4, y0 + l); k.stroke(); } }
  // Ton (Grundwassernichtleiter): feine Schichtung
  k.save(); zwischen(k, cl, x => cl(x) + TON, -20, 1270); k.clip(); k.fillStyle = lg(k, 0, 300, 0, 640, ['#9a8f86', '#7b7169']); k.fillRect(-20, 0, B + 40, HO);
  k.strokeStyle = 'rgba(60,52,46,.35)'; k.lineWidth = .8; for (let d = 5; d < TON; d += 5) { k.beginPath(); for (let x = -20; x <= 1270; x += 8) k.lineTo(x, cl(x) + d + Math.sin(x * .05 + d) * .8); k.stroke(); }
  k.restore();
  // Sediment am Meeresgrund (wassergesättigt)
  k.save(); zwischen(k, ter, cl, -20, XS + 4); k.clip(); k.fillStyle = '#8e8a70'; k.fillRect(-20, 0, 400, HO); koerner(k, -20, 420, XS + 4, 660, 520, ['#a39c7c', '#766e55', '#b8b190'], .8, 2.2, 31); k.fillStyle = 'rgba(30,90,150,.24)'; k.fillRect(-20, 0, 400, HO); k.restore();
  // Grundwasserleiter: Sand und Kies, alle Poren mit Wasser gefüllt; im Gebirge klüftiges Gestein
  k.save(); zwischen(k, x => Math.max(gw(x), ter(x)), cl, XS, 1270); k.clip(); k.fillStyle = '#bb9d66'; k.fillRect(XS - 4, 0, B, HO);
  koerner(k, XS, 230, 1270, 530, 1600, ['#d4b680', '#a8865a', '#e0c99a', '#977650', '#c3a574', '#b0a08a'], 1.2, 3.8, 91, .35);
  k.fillStyle = lg(k, 830, 0, 900, 0, ['rgba(124,120,112,0)', 'rgba(124,120,112,.92)']); k.fillRect(830, 0, 440, HO);
  k.strokeStyle = 'rgba(40,40,45,.45)'; k.lineWidth = 1; { const r = zufall(17); for (let i = 0; i < 40; i++) { const x = 880 + r() * 390, y = 250 + r() * 70; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 6 - r() * 12, y + 8 + r() * 10); k.stroke(); } }
  k.fillStyle = 'rgba(25,110,225,.24)'; k.fillRect(XS - 4, 0, B, HO);
  k.restore();
  // Sickerzone: Poren mit Luft und etwas Wasser (Sand), im Gebirge klüftiger Fels
  k.save(); zwischen(k, surf, x => Math.max(surf(x), gw(x)), XS, 1270, 3); k.clip(); k.fillStyle = '#ccb589'; k.fillRect(XS - 4, 0, B, HO);
  koerner(k, XS, 140, 1270, 450, 1500, ['#dcc79c', '#b39d72', '#e6d6b2', '#a38d64'], .9, 2.8, 57, .3);
  k.fillStyle = lg(k, 830, 0, 900, 0, ['rgba(136,131,122,0)', 'rgba(136,131,122,.95)']); k.fillRect(830, 0, 440, HO);
  { const r = zufall(23); k.strokeStyle = 'rgba(45,42,40,.5)'; k.lineWidth = 1; for (let i = 0; i < 70; i++) { const x = 880 + r() * 390, y = surf(x) + 6 + r() * Math.max(4, gw(x) - surf(x) - 8); k.beginPath(); k.moveTo(x, y); k.lineTo(x + 7 - r() * 14, y + 6 + r() * 12); k.stroke(); }
    koerner(k, 880, 140, 1270, 330, 260, ['rgba(70,68,64,.35)', 'rgba(220,220,215,.3)'], 1, 3, 29); }
  k.restore();
  // Meer im Schnitt
  k.save(); zwischen(k, () => SY, ter, -20, XS + 2); k.clip(); k.fillStyle = lg(k, 0, SY, 0, 620, ['#3b8ec1', '#1c5e91', '#0e3961']); k.fillRect(-20, SY, XS + 30, 300);
  for (const [x, w] of [[40, 26], [120, 18], [205, 30], [270, 16]]) { k.fillStyle = lg(k, 0, SY, 0, 560, ['rgba(255,255,255,.16)', 'rgba(255,255,255,0)']); k.beginPath(); k.moveTo(x, SY); k.lineTo(x + w, SY); k.lineTo(x + w * 2.2 - 40, 600); k.lineTo(x - 40, 600); k.closePath(); k.fill(); }
  k.restore();
  // See im Schnitt
  k.save(); zwischen(k, () => LS, ter, LX0, LX1, 3); k.clip(); k.fillStyle = lg(k, 0, LS, 0, 450, ['#4a90b8', '#2a6a96']); k.fillRect(LX0, LS, LX1 - LX0, 50); k.restore();
  // Mutterboden mit Wurzeln, im Gebirge dünner Schutt, oben Schnee
  for (const [a, b] of [[XS + 2, LX0], [LX1, 950]]) { k.save(); zwischen(k, surf, x => surf(x) + 9, a, b, 3); k.clip(); k.fillStyle = lg(k, 0, 300, 0, 450, ['#5a4030', '#45311f']); k.fillRect(a, 100, b - a, 400);
    { const r = zufall(a); k.strokeStyle = 'rgba(205,180,140,.5)'; k.lineWidth = .7; for (let i = 0; i < (b - a) / 3; i++) { const x = a + r() * (b - a), y = surf(x) + 1; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + 2 - r() * 4, y + 4, x + 3 - r() * 6, y + 8); k.stroke(); } }
    k.restore(); }
  k.save(); zwischen(k, surf, x => surf(x) + 4, 950, 1270, 3); k.clip(); k.fillStyle = '#6f675d'; k.fillRect(950, 100, 330, 300); k.restore();
  k.save(); k.beginPath(); k.rect(-20, -20, B + 40, NULLY + 22); k.clip(); zwischen(k, x => surf(x) - .5, x => surf(x) + 6, 940, 1270, 3); k.fillStyle = '#eef3f8'; k.fill(); k.restore();
  // Schnitt wird nach unten dunkler (Tiefe)
  k.fillStyle = lg(k, 0, 380, 0, HO, ['rgba(0,0,0,0)', 'rgba(0,0,0,.2)']); k.fillRect(-20, 0, B + 40, HO + 10);
  k.restore();
  // Schnittkante
  k.strokeStyle = 'rgba(255,255,255,.4)'; k.lineWidth = 1; k.beginPath(); for (let x = -20; x <= 1270; x += 3) k.lineTo(x, surf(x) - .6); k.stroke();
  k.strokeStyle = 'rgba(0,0,0,.35)'; k.beginPath(); for (let x = -20; x <= 1270; x += 3) k.lineTo(x, surf(x) + 1); k.stroke();
  // Grundwasserspiegel (gestrichelt, mit Zeichen ▽)
  k.save(); k.setLineDash([7, 4]); k.strokeStyle = '#1d5fc4'; k.lineWidth = 1.8;
  for (const [a, b] of [[XS + 2, LX0], [LX1, QX], [QX, 1270]]) { k.beginPath(); for (let x = a; x <= b; x += 3) k.lineTo(x, Math.max(gw(x), surf(x) + .5)); k.stroke(); }
  k.restore(); gwSymbol(k, 470, gw(470)); gwSymbol(k, 1150, gw(1150));
  schild(k, 'Grundwasserspiegel', 480, gw(470) - 10, { f: '600 11px Segoe UI', h: 16 });
  // Schichten-Legende (unten rechts auf dem Festgestein)
  const lx = 952, ly = 596;
  k.fillStyle = dk ? 'rgba(15,23,42,.82)' : 'rgba(255,255,255,.88)'; L.rr(k, lx, ly, 288, 166, 9); k.fill(); k.strokeStyle = dk ? '#55657c' : '#a3adbb'; k.lineWidth = 1; k.stroke();
  txt(k, 'Bodenschichten im Schnitt', lx + 10, ly + 19, '700 13px Segoe UI', F);
  [['#4d3727', 'Mutterboden (Humus, Wurzeln)'], ['#ccb589', 'Sickerzone: Poren mit Luft und Wasser'], ['#7493b0', 'Grundwasserleiter: Poren voll Wasser'], ['gw', 'Grundwasserspiegel'], ['#8c827a', 'Ton: Grundwassernichtleiter (dicht)'], ['#6d6359', 'Festgestein']].forEach(([f, t], i) => { const y = ly + 38 + i * 21;
    if (f === 'gw') { k.save(); k.setLineDash([5, 3]); k.strokeStyle = '#1d5fc4'; k.lineWidth = 2; k.beginPath(); k.moveTo(lx + 10, y); k.lineTo(lx + 34, y); k.stroke(); k.restore(); }
    else { k.fillStyle = f; k.fillRect(lx + 10, y - 7, 24, 13); k.strokeStyle = 'rgba(0,0,0,.4)'; k.strokeRect(lx + 10.5, y - 6.5, 23, 12); }
    txt(k, t, lx + 42, y + 4, '12px Segoe UI', F); });
  // Höhen- und Temperaturskala (links)
  k.fillStyle = dk ? 'rgba(15,23,42,.74)' : 'rgba(255,255,255,.76)'; L.rr(k, 10, 56, 132, 400, 9); k.fill(); k.strokeStyle = dk ? '#55657c' : '#a3adbb'; k.lineWidth = 1; k.stroke();
  txt(k, 'Höhe · Temperatur', 18, 74, '700 12px Segoe UI', F); txt(k, 'Mittelwerte; Höhen', 18, 89, '11px Segoe UI', Fm); txt(k, 'im Bild überhöht', 18, 102, '11px Segoe UI', Fm);
  k.fillStyle = lg(k, 0, 112, 0, SY, ['#5b8fd6', '#cfe3f5', '#f4b57c']); L.rr(k, 20, 112, 9, SY - 112, 4); k.fill(); k.strokeStyle = 'rgba(0,0,0,.35)'; k.stroke();
  for (const [m, T] of [[0, '15'], [1000, '8,5'], [2000, '2'], [3000, '−4,5']]) { const y = SY - m / 10; k.strokeStyle = F; k.lineWidth = 1.2; k.beginPath(); k.moveTo(29, y); k.lineTo(37, y); k.stroke();
    txt(k, m === 0 ? '0 m' : m + ' m', 40, y - 2, '700 12px Segoe UI', F); txt(k, '≈ ' + T + ' °C', 40, y + 12, '12px Segoe UI', Fm); }
  // feste Hinweise
  schild(k, 'Luv-Seite', 735, 344, { f: '600 12px Segoe UI', h: 18 });
};

// ---------- Wolken: Haufenwolken mit flacher Unterseite, Eigenschatten unten rechts; Regenwolken dunkler ----------
const WS = {};
const wolkeSprite = (seed, regen) => { const key = seed + (regen ? 'r' : 'n'); if (WS[key]) return WS[key];
  const cv = document.createElement('canvas'); cv.width = 720; cv.height = 400; const k = cv.getContext('2d'); k.scale(2, 2);
  const r = zufall(seed * 977 + 13), yb = 172, puffs = [], n = 26 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) { const x = 34 + r() * 292, m = Math.max(0, 1 - Math.abs(x - 180) / 175), rr = 12 + m * 26 + r() * 12; puffs.push([x, yb - rr * .5 - m * (60 + 40 * r()) * r() - 8, rr]); }
  for (let x = 44; x <= 316; x += 14) puffs.push([x + r() * 6, yb - 10 - r() * 6, 14 + r() * 7]);
  puffs.sort((a, b) => b[1] - a[1]);
  k.save(); k.beginPath(); k.rect(0, 0, 360, yb + 4); k.clip();
  const st = regen ? ['#e3e7ec', '#bec6d0', '#97a2b0', '#7a8594'] : ['#ffffff', '#f6f8fb', '#dfe5ec', '#c4ced9'];
  for (const [x, y, rr] of puffs) { const g = k.createRadialGradient(x - rr * .35, y - rr * .4, rr * .08, x, y, rr * 1.08); g.addColorStop(0, st[0]); g.addColorStop(.5, st[1]); g.addColorStop(.8, st[2]); g.addColorStop(.93, st[3]); g.addColorStop(1, st[3] + '00'); k.fillStyle = g; k.beginPath(); k.arc(x, y, rr, 0, 7); k.fill(); }
  k.globalCompositeOperation = 'source-atop';
  k.fillStyle = lg(k, 0, yb - 110, 0, yb, ['rgba(60,75,95,0)', regen ? 'rgba(50,60,75,.62)' : 'rgba(80,95,115,.42)']); k.fillRect(0, 0, 360, yb);
  k.fillStyle = lg(k, 40, 0, 330, 0, ['rgba(255,255,255,.12)', 'rgba(60,70,90,.18)']); k.fillRect(0, 0, 360, yb);
  k.globalCompositeOperation = "destination-out"; k.fillStyle = lg(k, 0, yb - 7, 0, yb + 3, ["rgba(0,0,0,0)", "rgba(0,0,0,1)"]); k.fillRect(0, yb - 8, 360, 20);
  k.restore();
  const cv2 = document.createElement("canvas"); cv2.width = 720; cv2.height = 400; const k2 = cv2.getContext("2d"); k2.filter = "blur(2.4px)"; k2.drawImage(cv, 0, 0); k2.filter = "none"; k2.globalAlpha = .55; k2.drawImage(cv, 0, 0);
  return WS[key] = cv2; };
const WIND = 26;
const wolkeBasis = x => Math.min(300, surf(x) - D - 62);
const wolkeBreite = x => { const w = x < 760 ? 92 + (x - 100) * .165 : x < 1060 ? 201 + (x - 760) * .1 : 231 * Math.max(0, 1 - (x - 1060) / 175); return Math.max(0, Math.min(w, (wolkeBasis(x) + 30) / .478)); };
const wolkeAlpha = x => glatt(90, 150, x) * (1 - glatt(1150, 1232, x));
const regenStaerke = x => glatt(770, 840, x) * (1 - glatt(1035, 1075, x)) + .3 * glatt(410, 450, x) * (1 - glatt(600, 650, x));
const wolkeMalen = (c, x, yb, w, seed, dunkel, a) => { const hh = w * 200 / 360, y0 = yb - w * 172 / 360; c.globalAlpha = a; c.drawImage(wolkeSprite(seed, false), x - w / 2, y0, w, hh);
  if (dunkel > .02) { c.globalAlpha = a * Math.min(1, dunkel); c.drawImage(wolkeSprite(seed, true), x - w / 2, y0, w, hh); } c.globalAlpha = 1; };

// ---------- Teilchen-Simulation des Kreislaufs ----------
const kSim = () => ({ wolken: [], regen: [], dampf: [], sicker: [], gwp: [], acc: { w: 0, d: 0, s: 0, tr: 0 }, n: 0 });
const BAUM_TR = BAEUME.filter(b => !b.spiegel);
const kSchritt = (K, dt) => {
  K.acc.w += dt * WIND; if (K.acc.w >= 165 || !K.wolken.length) { K.acc.w = K.acc.w % 165; K.wolken.push({ x: 96, seed: K.n++ % 4, rq: 0 }); }
  for (const w of K.wolken) w.x += WIND * dt; K.wolken = K.wolken.filter(w => w.x < 1236);
  // Niederschlag aus den Wolken (über dem Gebirge stark: Steigungsregen)
  for (const w of K.wolken) { const rs = regenStaerke(w.x), bw = wolkeBreite(w.x); if (rs < .02 || bw < 30) continue; w.rq += rs * dt * bw * .55;
    while (w.rq > 1) { w.rq--; const x = w.x + (Math.random() - .5) * bw * .6; K.regen.push({ x, y: wolkeBasis(x) - 4, z: .15 + Math.random() * .75 }); } }
  for (const p of K.regen) { const schnee = p.y < NULLY; p.y += (schnee ? 46 : 290) * dt; p.x += (schnee ? 10 + Math.sin(p.y * .1) * 14 : 30) * dt; }
  K.regen = K.regen.filter(p => p.y < surf(p.x) - p.z * D);
  // Verdunstung (Meer, See) und Transpiration (Bäume): Wasserdampf steigt bis zum Kondensationsniveau
  K.acc.d += dt * 24; while (K.acc.d > 1) { K.acc.d--; const f = Math.random(); K.dampf.push({ x: 150 + Math.random() * 175, y: SY - f * D, vx: 6 + Math.random() * 6, vy: -(22 + Math.random() * 10), tr: 0, l: 0 }); }
  K.acc.s += dt * 5; while (K.acc.s > 1) { K.acc.s--; const f = Math.random(); K.dampf.push({ x: 598 + Math.random() * 100, y: LS - f * D, vx: 6, vy: -(20 + Math.random() * 8), tr: 0, l: 0 }); }
  K.acc.tr += dt * 11; while (K.acc.tr > 1) { K.acc.tr--; const b = BAUM_TR[Math.floor(Math.random() * BAUM_TR.length)]; K.dampf.push({ x: b.x + (Math.random() - .5) * 6, y: surf(b.x) - b.f * D - b.h * .85, vx: 7, vy: -(18 + Math.random() * 8), tr: 1, l: 0 }); }
  for (const p of K.dampf) { p.x += p.vx * dt; p.y += p.vy * dt; p.l += dt; }
  K.dampf = K.dampf.filter(p => p.y > Math.min(312, wolkeBasis(p.x) + 6));
  // Versickerung: Tropfen sickern durch die Poren bis zum Grundwasser
  K.acc.v = (K.acc.v || 0) + dt * 9; while (K.acc.v > 1) { K.acc.v--; const z = Math.random(); let x;
    if (z < .45) x = XS + 34 + Math.random() * (LX0 - XS - 40); else if (z < .75) x = LX1 + 8 + Math.random() * 140; else x = 884 + Math.random() * 190;
    K.sicker.push({ x, y: surf(x) + 10, v: 12 + Math.random() * 6, ph: Math.random() * 6 }); }
  for (const p of K.sicker) { p.y += p.v * dt; p.x += Math.sin(p.y * .3 + p.ph) * 4 * dt; if (p.y >= gw(p.x)) { p.weg = 1; K.gwp.push({ x: p.x, f: .08 + Math.random() * .84 }); } }
  K.sicker = K.sicker.filter(p => !p.weg);
  // Grundwasser fließt langsam hangabwärts: im Tiefland zum See, Fluss und Meer, im Gebirge zur Quelle
  for (const p of K.gwp) { const berg = p.x > QX + 1; p.x -= (berg ? 11 : 9) * dt; if (berg && p.x <= QX + 1) p.weg = 1; if (!berg && p.x < XS + 3) p.weg = 1; }
  K.gwp = K.gwp.filter(p => !p.weg);
};
const gwY = p => { const top = p.x > QX ? gw(p.x) : Math.max(gw(p.x), ter(p.x) + 2); return top + p.f * (cl(p.x) - top); };
const kWarm = K => { for (let x = 96; x < 1230; x += 165) K.wolken.push({ x, seed: K.n++ % 4, rq: 0 }); K.acc.w = 40; for (let i = 0; i < 520; i++) kSchritt(K, .1); };

const landDyn = (c, S, t) => { const K = S.K;
  // Sonnenstrahlen (leicht pulsierend)
  c.save(); c.translate(SONNE[0], SONNE[1]); c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const wi = i / 14 * 2 * PI + t * .03, l = 46 + 10 * Math.sin(t * 1.3 + i * 2.1); c.strokeStyle = 'rgba(255,236,160,.38)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(Math.cos(wi) * 35, Math.sin(wi) * 35); c.lineTo(Math.cos(wi) * l, Math.sin(wi) * l); c.stroke(); }
  c.restore();
  // Glitzern auf dem Meer unter der Sonne und kleine Lichtreflexe auf dem See
  for (let i = 0; i < 60; i++) { const f = (i * .618034) % 1, x = SONNE[0] + Math.sin(i * 12.9898) * (18 + f * 70), a = Math.max(0, Math.sin(t * 2.6 + i * 1.91)); if (a < .25 || x > SHORE(f) - 4 || x < 145) continue;
    c.fillStyle = `rgba(255,255,235,${a * .9})`; c.beginPath(); c.ellipse(x, SY - f * D, 2.4 + (1 - f) * 1.6, .75, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 14; i++) { const f = (i * .381966) % 1, [a0, b0] = seeRand(f), x = a0 + 6 + ((i * 37.7) % 1) * 0 + ((i * 53) % (b0 - a0 - 12)), a = Math.max(0, Math.sin(t * 2 + i * 2.3)); if (a < .4) continue; c.fillStyle = `rgba(255,255,240,${a * .7})`; c.fillRect(x, LS - f * D, 3, .8); }
  // Wolkenschatten auf dem Land
  c.save(); zwischen(c, x => surf(x) - D, surf, XS, 1270, 6); c.clip(); for (const w of K.wolken) { const bw = wolkeBreite(w.x); if (bw < 20 || w.x < XS) continue; const sx = w.x + 30, a = wolkeAlpha(w.x) * .13 * (1 + regenStaerke(w.x)); c.fillStyle = `rgba(15,25,40,${a})`; c.beginPath(); c.ellipse(sx, surf(sx) - D * .5, bw * .4, D * .3, 0, 0, 7); c.fill(); } c.restore();
  // Wasserdampf (eigentlich unsichtbar – hier als Punkte gezeigt)
  if (S.dampf) for (const p of K.dampf) { const a = glatt(312, 350, p.y) * Math.min(1, p.l * 2) * .7; if (a < .03) continue; c.fillStyle = p.tr ? `rgba(225,250,215,${a})` : `rgba(235,246,255,${a})`; c.beginPath(); c.arc(p.x, p.y, 1.8, 0, 7); c.fill(); }
  // Wolken
  for (const w of K.wolken) { const bw = wolkeBreite(w.x); if (bw < 8) continue; wolkeMalen(c, w.x, wolkeBasis(w.x), bw, w.seed, regenStaerke(w.x) * 1.15, wolkeAlpha(w.x)); }
  // Niederschlag: oberhalb der 0-°C-Grenze Schnee, darunter Regen
  c.lineCap = 'round';
  for (const p of K.regen) { if (p.y < NULLY) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(p.x, p.y, 1.9, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,140,170,.5)'; c.lineWidth = .6; c.stroke(); }
    else { c.strokeStyle = DK ? 'rgba(190,215,245,.85)' : 'rgba(70,110,170,.75)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - 1, p.y - 9); c.stroke(); } }
  // Wind, aufsteigende Luft (Luv) und absinkende Luft (Lee)
  const luft = (pts, farbe, sp) => { fliessen(c, pts, 2.6, farbe, t, sp, [16, 10]); const a = pts[pts.length - 2], b = pts[pts.length - 1]; spitze(c, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 12, farbe); };
  for (const [y, x0] of [[236, 430], [262, 470]]) luft([[x0, y], [x0 + 90, y - 4], [x0 + 180, y - 2], [x0 + 250, y - 7]], DK ? 'rgba(230,240,255,.8)' : 'rgba(255,255,255,.92)', 30);
  const luv = []; for (let x = 742; x <= 1010; x += 12) luv.push([x, surf(x) - D - 34]); luft(luv, DK ? 'rgba(230,240,255,.75)' : 'rgba(255,255,255,.9)', 30);
  const lee = []; for (let x = 1086; x <= 1214; x += 12) lee.push([x, surf(x) - D - 30]); luft(lee, 'rgba(255,196,140,.95)', 30);

  // Fließrichtung in Fluss und Bächen
  fliessen(c, aufBand(FLUSS), 1.6, 'rgba(235,248,255,.85)', t, 16, [3, 11]); fliessen(c, aufBand(BACH), 1.3, 'rgba(235,248,255,.85)', t, 18, [3, 10]); fliessen(c, aufBand(SCHMELZ), 1.1, 'rgba(235,248,255,.8)', t, 18, [2, 9]);
  // Quelle: Wasser tritt aus dem Hang
  for (let i = 0; i < 4; i++) { const ph = (t * 1.4 + i / 4) % 1; c.strokeStyle = `rgba(200,235,255,${(1 - ph) * .9})`; c.lineWidth = 1.2; c.beginPath(); c.arc(QX - 1, QY - 3, 2 + ph * 7, PI * .9, PI * 1.9); c.stroke(); }
  // Sickerwasser und Grundwasser
  for (const p of K.sicker) { c.fillStyle = '#2f80e0'; c.beginPath(); c.arc(p.x, p.y, 1.8, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(p.x - .9, p.y - 1, .8, .8); }
  c.fillStyle = 'rgba(16,72,190,.85)'; for (const p of K.gwp) { c.beginPath(); c.arc(p.x, gwY(p), 1.6, 0, 7); c.fill(); }
  if (S.beschr) { const y = gwY({ x: 520, f: .55 }); schild(c, '◀ Grundwasser fließt langsam', 380, y + 18, { f: '600 11px Segoe UI', h: 16 }); }
};

// Stationen Teil 1: [id, Nummer, x, y, Name, Erklärung]
const ST1 = [
  ['sonne', 1, 238, 112, 'Sonne', 'Die Sonne liefert die Energie für den Wasserkreislauf. Sie erwärmt Meer, Seen und Boden. Dadurch verdunstet Wasser, und erwärmte Luft steigt auf.'],
  ['meer', 2, 160, 500, 'Meer', 'Etwa 97 % des Wassers der Erde ist salziges Meerwasser. Nur etwa 3 % sind Süßwasser – und davon sind rund zwei Drittel als Eis gebunden.'],
  ['verdunstung', 3, 262, 372, 'Verdunstung', 'Aus Meer, Seen, Flüssen und feuchtem Boden verdunstet Wasser – auch weit unter 100 °C. Es wird zu unsichtbarem Wasserdampf (Gas). Das Salz bleibt im Meer zurück: Der Wasserdampf ist Süßwasser. Weltweit kommt der größte Teil der Verdunstung aus den Meeren.'],
  ['transpiration', 4, 520, 338, 'Transpiration', 'Pflanzen nehmen mit den Wurzeln Wasser aus dem Boden auf und geben es über die Spaltöffnungen der Blätter als Wasserdampf ab. Eine große Buche verdunstet an einem heißen Sommertag mehrere hundert Liter Wasser.'],
  ['kondensation', 5, 300, 252, 'Kondensation (Wolken)', 'Warme, feuchte Luft steigt auf. Oben ist der Luftdruck geringer, die Luft dehnt sich aus und kühlt ab (ohne Wolke etwa 1 °C je 100 m). Kalte Luft kann weniger Wasserdampf aufnehmen. Am Taupunkt kondensiert der Wasserdampf an winzigen Staub- und Salzteilchen zu Tröpfchen: Eine Wolke entsteht. Wolken bestehen aus Wassertröpfchen und Eiskristallen, nicht aus Wasserdampf.'],
  ['wind', 6, 610, 214, 'Wind', 'Der Wind treibt die Wolken vom Meer über das Land. So gelangt Wasser, das über dem Meer verdunstet ist, als Niederschlag aufs Festland. In Deutschland weht der Wind meist aus Westen.'],
  ['steigung', 7, 858, 178, 'Steigungsregen', 'Am Gebirge muss die Luft aufsteigen (Luv-Seite). Sie kühlt weiter ab, die Wolken werden dicker und es regnet besonders viel. Deshalb fällt an den Westseiten der Mittelgebirge und Alpen viel mehr Niederschlag als im Flachland.'],
  ['niederschlag', 8, 790, 300, 'Niederschlag', 'In der Wolke stoßen Tröpfchen zusammen und wachsen. Werden die Tropfen zu schwer (etwa 1–2 mm), fallen sie als Regen. Bei Kälte bilden sich Eiskristalle: Schnee, Graupel oder Hagel. In Deutschland fallen im Mittel etwa 790 mm Niederschlag im Jahr – das sind 790 Liter auf jeden Quadratmeter.'],
  ['schnee', 9, 1004, 150, 'Schnee und Eis', 'Oberhalb der 0-°C-Grenze fällt der Niederschlag als Schnee. Schnee und Gletscher speichern Wasser oft monatelang oder viele Jahre. Im Frühjahr schmilzt der Schnee, das Schmelzwasser fließt in Bäche und Flüsse.'],
  ['lee', 10, 1196, 164, 'Lee-Seite (Föhn)', 'Hinter dem Gebirge sinkt die Luft ab. Sie wird zusammengedrückt und erwärmt sich (etwa 1 °C je 100 m). Die Wolken lösen sich auf, es bleibt trocken und warm: Föhn. Im Regenschatten des Gebirges fällt wenig Niederschlag.'],
  ['abfluss', 11, 770, 372, 'Oberflächenabfluss', 'Regen, der nicht versickert oder verdunstet, fließt an der Oberfläche ab: in Rinnsale, Bäche, Flüsse und Seen. Auf steilen Hängen, gefrorenem oder versiegeltem Boden (Asphalt, Dächer) fließt besonders viel ab – dann droht Hochwasser.'],
  ['see', 12, 646, 432, 'See', 'Ein See sammelt Wasser aus Bächen, Regen und Grundwasser. Sein Wasserspiegel liegt auf der Höhe des Grundwasserspiegels ringsum. Von der Oberfläche verdunstet Wasser, ein Fluss führt Wasser ab.'],
  ['versickerung', 13, 506, 392, 'Versickerung', 'Ein Teil des Regens versickert im Boden. Das Wasser sickert durch die Poren von Mutterboden, Sand und Kies nach unten. Dabei wird es gefiltert: Schwebstoffe und viele Keime bleiben hängen. Bis es das Grundwasser erreicht, können Wochen bis Jahre vergehen.'],
  ['grundwasser', 14, 470, 462, 'Grundwasser', 'Grundwasser füllt alle Poren im Grundwasserleiter (Sand, Kies, klüftiges Gestein) – es ist kein unterirdischer See. Seine Oberfläche heißt Grundwasserspiegel. Darunter liegt eine dichte Tonschicht (Grundwassernichtleiter). Grundwasser fließt sehr langsam, meist Zentimeter bis wenige Meter am Tag, zu Flüssen, Seen und zum Meer. In Deutschland kommen etwa 70 % des Trinkwassers aus Grund- und Quellwasser.'],
  ['quelle', 15, 902, 338, 'Quelle', 'Wo der Grundwasserspiegel die Erdoberfläche schneidet, tritt Grundwasser aus: eine Quelle. Hier tritt die dichte Tonschicht unter dem Grundwasserleiter am Hang zutage (Schichtquelle). Aus der Quelle entsteht ein Bach.'],
  ['muendung', 16, 334, 400, 'Rückfluss ins Meer', 'Flüsse bringen das Wasser zurück ins Meer, auch Grundwasser fließt unterirdisch dorthin. Der Kreislauf ist geschlossen: Wasser geht nicht verloren, es wechselt nur Ort und Zustand (fest, flüssig, gasförmig).'],
  ['hoehe', '°C', 112, 160, 'Temperatur und Höhe', 'In der unteren Atmosphäre wird es nach oben im Mittel um etwa 0,65 °C je 100 m kälter. Bei 15 °C am Meer liegt die 0-°C-Grenze dann bei etwa 2300 m – darüber fällt Schnee. Die Höhen im Bild sind stark überhöht (nicht maßstäblich).']];

// =====================================================================
// Teil 2: Wasser für die Stadt – oben Trinkwasser (Brunnen → Wasserwerk → Hochbehälter → Haus), unten Abwasser (Kanal → Kläranlage → Fluss)
// =====================================================================
const PA = [8, 40, 1234, 334], PB = [8, 386, 1234, 379], GA = 262, GB = 596;
const HUEGEL = [[548, 262], [592, 254], [640, 214], [682, 156], [724, 128], [782, 123], [832, 135], [870, 178], [902, 234], [930, 262]];
const huegel = x => x <= 548 || x >= 930 ? GA : cr(HUEGEL, x);
const gwA = x => 300 + 28 * Math.exp(-Math.pow((x - 92) / 44, 2));            /* Grundwasserspiegel mit Absenktrichter am Brunnen */
const FARBE = { roh: '#4a93cf', rein: '#2b7bd6', ab: '#8e979f', abw: '#7a6448', schlamm: '#5a3d22', luft: '#c8d3dc', gas: '#e2b52a' };
const RA = { roh: [[92, 334], [92, 244], [112, 244], [112, 284], [192, 284], [192, 140], [208, 140]],
  saug1: [[494, 320], [516, 320], [516, 262]], saug2: [[516, 320], [544, 320], [544, 262]],
  druck: [[516, 252], [570, 252], [590, 252], [590, 286], [684, 286], [684, 218], [704, 218]],
  fall: [[820, 224], [846, 224], [846, 286], [1018, 286]], hyd: [[980, 286], [980, 262]],
  hausE: [[1018, 286], [1092, 286]], steig: [[1092, 286], [1092, 124]], dusche: [[1092, 124], [1058, 124], [1058, 128]],
  bad: [[1092, 150], [1190, 150], [1190, 143]], kueche: [[1092, 244], [1166, 244], [1166, 231]], wm: [[1092, 236], [1072, 236]] };
const AB = { fallr: [[1205, 84], [1205, 326]], dD: [[1052, 184], [1052, 190], [1205, 190]], dWC: [[1146, 184], [1146, 190]], dB: [[1182, 170], [1205, 170]],
  dK: [[1166, 252], [1205, 252]], dWM: [[1074, 256], [1205, 256]], grund: [[1205, 326], [1226, 326]] };
const RB = { ablauf: [[300, 606], [290, 606], [290, 618], [112, 618], [100, 628]], rueck: [[395, 748], [764, 748], [764, 612], [752, 612]],
  schlamm: [[884, 748], [884, 758], [236, 758], [236, 596]], ueber: [[432, 748], [432, 758]],
  luft: [[526, 590], [526, 598], [512, 598], [512, 714], [742, 714]], gas: [[236, 438], [236, 424], [152, 424], [152, 556]],
  zuNK: [[500, 614], [414, 614]], ue1: [[1048, 616], [1022, 616]], ue2: [[928, 610], [902, 610]], ue3: [[784, 608], [744, 608]] };
const KANAL = [[1226, 326], [1238, 326], [1238, 652], [1228, 652]];
const SCHNECKE = [[1214, 700], [1138, 604]];
// Becken (Innenkontur: links oben → Boden → rechts oben)
const BK = { sumpf: [[1188, 590], [1188, 708], [1234, 708], [1234, 590]], rechen: [[1040, 590], [1040, 652], [1130, 652], [1130, 590]],
  sand: [[920, 590], [920, 676], [946, 700], [946, 712], [966, 712], [966, 700], [990, 688], [1030, 688], [1030, 590]],
  vk: [[776, 590], [776, 700], [862, 710], [872, 748], [896, 748], [910, 712], [910, 590]],
  bb: [[500, 590], [500, 724], [752, 724], [752, 590]],
  nk: [[300, 590], [300, 698], [388, 744], [402, 744], [490, 698], [490, 590]] };
const becken = (k, P, wy, fl) => { k.save(); k.lineJoin = 'miter';
  pfad(k, P); k.strokeStyle = betonMuster(k); k.lineWidth = 16; k.stroke();
  pfad(k, P); k.closePath(); k.fillStyle = lg(k, 0, P[0][1], 0, wy, ['#d3cec4', '#bdb7ab']); k.fill();
  k.save(); pfad(k, P); k.closePath(); k.clip(); k.fillStyle = fl; k.fillRect(0, wy, B, HO - wy); k.fillStyle = 'rgba(255,255,255,.22)'; k.fillRect(0, wy - 1, B, 3); k.fillStyle = 'rgba(0,0,0,.12)'; k.fillRect(0, wy + 2, B, 2); k.restore();
  pfad(k, P); k.strokeStyle = 'rgba(30,28,24,.75)'; k.lineWidth = 1.2; k.stroke();
  k.restore(); };
const inBecken = (k, P, fn) => { k.save(); pfad(k, P); k.closePath(); k.clip(); fn(); k.restore(); };
const ventil = (k, x, y, f = '#1d4ed8') => { k.fillStyle = M.metall(k, x - 6, 0, 12, 0, false, 'messing'); k.fillRect(x - 6, y - 5, 12, 10); k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 1; k.strokeRect(x - 6, y - 5, 12, 10); k.fillStyle = M.metall(k, x - 1.5, 0, 3, 0, false, 'stahl'); k.fillRect(x - 1.5, y - 13, 3, 8); k.fillStyle = f; L.rr(k, x - 7, y - 16, 14, 4, 2); k.fill(); };
const pumpe = (k, x, y) => { k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(x - 13, y - 2, 28, 3);
  k.fillStyle = M.metall(k, x - 12, 0, 24, 0, false, 'stahl'); L.rr(k, x - 12, y - 16, 24, 14, 3); k.fill(); k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = 1; k.stroke();
  k.fillStyle = lg(k, x - 9, 0, x + 9, 0, ['#173e70', '#3f7fd0', '#1e4f8f', '#122f55']); L.rr(k, x - 9, y - 42, 18, 26, 3); k.fill(); k.stroke();
  k.strokeStyle = 'rgba(255,255,255,.25)'; for (let yy = y - 38; yy < y - 18; yy += 4) { k.beginPath(); k.moveTo(x - 8, yy); k.lineTo(x + 8, yy); k.stroke(); } };
const keramik = (k, x0, y0, x1, y1) => lg(k, x0, y0, x1, y1, ['#ffffff', '#e9edf1', '#c3cad2']);

const stadtStatisch = (k, dk) => { DK = dk; const F = dk ? '#e8eef6' : '#1c2533', Fm = dk ? '#c3cedc' : '#3f4a5a', klein = '600 11px Segoe UI';
  const rahmen = (P, titel) => { k.save(); k.shadowColor = 'rgba(0,0,0,.25)'; k.shadowBlur = 8; k.shadowOffsetY = 3; L.rr(k, ...P, 12); k.fillStyle = dk ? '#1b2433' : '#eef2f6'; k.fill(); k.restore(); };
  rahmen(PA); rahmen(PB);
  // ================= Feld A: Trinkwasser =================
  k.save(); L.rr(k, ...PA, 12); k.clip();
  k.fillStyle = lg(k, 0, 40, 0, GA, dk ? ['#18385c', '#3f6990', '#8fb0ca'] : ['#5d9bd8', '#a8cfee', '#e4f1fa']); k.fillRect(8, 40, 1234, GA - 40);
  // ferner Waldrand
  { const r = zufall(321); for (let x = 8; x < 1242; x += 7) { const hh = 8 + r() * 10; k.fillStyle = dk ? 'rgba(52,80,62,.85)' : 'rgba(110,145,110,.8)'; k.beginPath(); k.ellipse(x, GA - 6, 6, hh, 0, 0, 7); k.fill(); } }
  // Untergrund: Sand (Sickerzone), Grundwasserleiter, Ton
  zwischen(k, huegel, () => 380, 8, 1242, 3); k.fillStyle = '#ccb589'; k.fill();
  k.save(); zwischen(k, huegel, () => 380, 8, 1242, 3); k.clip(); koerner(k, 8, 120, 1242, 380, 1500, ['#dcc79c', '#b39d72', '#e6d6b2', '#a38d64'], .9, 2.6, 61, .3);
  zwischen(k, huegel, () => GA, 548, 930, 3); k.fillStyle = '#8c6c4a'; k.fill(); koerner(k, 548, 120, 930, GA, 500, ['rgba(60,40,25,.35)', 'rgba(230,200,160,.25)'], .8, 2, 62);   /* Erdüberdeckung des Hochbehälters */
  zwischen(k, gwA, () => 350, 8, 1242, 3); k.fillStyle = '#ad9870'; k.fill();
  k.save(); zwischen(k, gwA, () => 350, 8, 1242, 3); k.clip(); koerner(k, 8, 290, 1242, 352, 900, ['#c9b48a', '#9c8762', '#d7c7a2', '#8d7a5a', '#b7a684'], 1.2, 3.4, 92, .35); k.fillStyle = 'rgba(35,115,210,.36)'; k.fillRect(8, 280, 1234, 80); k.restore();
  k.fillStyle = lg(k, 0, 350, 0, 374, ['#968b82', '#7b7169']); k.fillRect(8, 350, 1234, 30);
  zwischen(k, huegel, x => huegel(x) + 8, 8, 1242, 3); k.fillStyle = '#4d3727'; k.fill();
  k.restore();
  // Grasnarbe als schmales Oberflächenband
  zwischen(k, x => huegel(x) - 7, huegel, 8, 1242, 3); k.fillStyle = lg(k, 0, 120, 0, GA, ['#8db35f', '#6b9a43']); k.fill();
  k.save(); k.setLineDash([7, 4]); k.strokeStyle = '#1d5fc4'; k.lineWidth = 1.8; k.beginPath(); for (let x = 8; x <= 1242; x += 3) k.lineTo(x, gwA(x)); k.stroke(); k.restore();
  gwSymbol(k, 300, 300); schild(k, 'Grundwasserspiegel', 312, 292, { f: klein, h: 16 }); txt(k, 'Absenktrichter', 10, 292, '600 10px Segoe UI', '#1e3a5f');
  txt(k, 'Grundwasserleiter (Sand und Kies)', 232, 350, '600 11px Segoe UI', '#f2f6fb'); txt(k, 'Ton (dicht)', 640, 366, '600 11px Segoe UI', '#efe9e2');
  // Straße mit Hydrant
  k.fillStyle = lg(k, 0, GA - 7, 0, GA + 5, ['#6b7076', '#45494e']); k.fillRect(930, GA - 7, 88, 12); k.fillStyle = 'rgba(255,255,255,.5)'; k.fillRect(950, GA - 3, 14, 1.5); k.fillRect(980, GA - 3, 14, 1.5);
  // --- Brunnen ---
  k.fillStyle = '#d6cfc0'; k.fillRect(64, 214, 56, 48); beton(k, 54, 206, 76, 8); beton(k, 58, 214, 6, 48); beton(k, 120, 214, 6, 48); beton(k, 58, GA, 68, 6);
  k.fillStyle = '#a7aaa0'; k.fillRect(79, 298, 26, 54); koerner(k, 79, 298, 105, 352, 70, ['#d8cdb4', '#9b8f78', '#bdb29a'], 1.4, 2.6, 7, .4);   /* Kiesschüttung */
  k.fillStyle = M.metall(k, 85, 0, 14, 0, false, 'stahl'); k.fillRect(85, GA, 14, 90); k.fillStyle = lg(k, 0, 328, 0, 352, ['#5aa2dc', '#2c6aa8']); k.fillRect(87, 328, 10, 22);
  k.fillStyle = '#20262e'; for (let y = 306; y < 348; y += 5) { k.fillRect(85, y, 3, 2); k.fillRect(96, y, 3, 2); }                                 /* Schlitze im Filterrohr */
  k.fillStyle = lg(k, 87, 0, 97, 0, ['#2d3440', '#7d8896', '#2d3440']); L.rr(k, 88, 334, 8, 15, 2); k.fill();                                     /* Unterwasserpumpe */
  // --- Wasserwerk (im Schnitt) ---
  k.fillStyle = lg(k, 0, 134, 0, GA, ['#e6e2d8', '#cbc5b7']); k.fillRect(178, 134, 384, GA - 134);
  k.strokeStyle = 'rgba(120,112,100,.18)'; k.lineWidth = .7; for (let y = 144; y < GA; y += 10) { k.beginPath(); k.moveTo(178, y); k.lineTo(562, y); k.stroke(); }
  for (const fx of [306, 412, 500]) { k.fillStyle = lg(k, fx, 144, fx + 40, 172, ['#d4eaf8', '#8ab4d6']); k.fillRect(fx, 144, 40, 28); k.strokeStyle = '#6b7280'; k.lineWidth = 2; k.strokeRect(fx, 144, 40, 28); k.beginPath(); k.moveTo(fx + 20, 144); k.lineTo(fx + 20, 172); k.stroke(); }
  k.fillStyle = lg(k, 0, 270, 0, 332, ['#bdb6a8', '#a39c8e']); k.fillRect(178, 270, 384, 62);
  beton(k, 166, 126, 408, 8); beton(k, 170, 134, 8, 206); beton(k, 562, 134, 8, 206); beton(k, 170, 332, 400, 8); beton(k, 178, GA, 104, 8); beton(k, 494, GA, 68, 8);
  // Belüftung (Kaskade)
  for (const [x0, x1, y] of [[200, 254, 146], [222, 268, 164], [240, 282, 182]]) { k.fillStyle = M.metall(k, 0, y, 0, 7, true, 'stahl'); k.fillRect(x0, y, x1 - x0, 7); k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 1; k.strokeRect(x0 + .5, y + .5, x1 - x0 - 1, 6); k.fillStyle = 'rgba(80,150,210,.9)'; k.fillRect(x0 + 2, y + 1, x1 - x0 - 4, 3);
    k.strokeStyle = '#6b7280'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(x0 + 4, y + 7); k.lineTo(x0 + 4, y + 18); k.stroke(); }
  k.fillStyle = M.metall(k, 0, 192, 0, 8, true, 'stahl'); k.fillRect(256, 192, 34, 8); k.fillStyle = 'rgba(80,150,210,.9)'; k.fillRect(258, 193, 30, 4);

  // Zulaufrinne und zwei Filter
  k.fillStyle = betonMuster(k); k.fillRect(290, 186, 198, 4); k.fillStyle = 'rgba(80,150,210,.9)'; k.fillRect(290, 190, 198, 8); k.strokeStyle = 'rgba(30,28,24,.6)'; k.lineWidth = 1; k.strokeRect(290.5, 186.5, 197, 11);
  for (const [x0, x1] of [[296, 382], [396, 482]]) { const w = x1 - x0;
    beton(k, x0 - 6, 198, 6, 102); beton(k, x1, 198, 6, 102); k.fillStyle = '#c9c4b9'; k.fillRect(x0, 198, w, 8);
    k.fillStyle = lg(k, 0, 206, 0, 228, ['#8cc3e6', '#5d9ccc']); k.fillRect(x0, 206, w, 22);
    k.fillStyle = '#d8c79f'; k.fillRect(x0, 228, w, 40); koerner(k, x0, 228, x1, 268, 240, ['#c9b68a', '#e8dab8', '#b5a079'], .6, 1.4, x0); k.fillStyle = 'rgba(60,140,210,.3)'; k.fillRect(x0, 228, w, 40);
    k.save(); k.beginPath(); k.rect(x0, 268, w, 18); k.clip(); k.fillStyle = '#9c8f7c'; k.fillRect(x0, 268, w, 18); koerner(k, x0 - 3, 266, x1 + 3, 288, 60, ['#b7a990', '#8a7d6a', '#cfc3ad', '#7b705f'], 2.2, 4, x0 + 7, .4); k.fillStyle = 'rgba(60,140,210,.26)'; k.fillRect(x0, 268, w, 18); k.restore();
    beton(k, x0, 286, w, 6); k.fillStyle = '#2c3440'; for (let x = x0 + 5; x < x1 - 2; x += 9) k.fillRect(x, 283.5, 3, 3);
    k.fillStyle = 'rgba(120,180,230,.75)'; k.fillRect(x0, 292, w, 8);
    koerner(k, x0 + 2, 225.5, x1 - 2, 230, 70, ['rgba(150,80,30,.9)', 'rgba(120,60,25,.85)'], .7, 1.4, x0 + 3); }
  txt(k, 'Sand', 300, 252, klein, '#5b4a2e'); txt(k, 'Kies', 300, 281, klein, '#f1ede6');
  // Reinwasserbehälter
  beton(k, 282, 300, 212, 6); beton(k, 282, 306, 6, 26); beton(k, 488, 306, 6, 26); k.fillStyle = '#cfcac0'; k.fillRect(288, 306, 200, 6); k.fillStyle = lg(k, 0, 312, 0, 332, ['#86c0e6', '#3f86bd']); k.fillRect(288, 312, 200, 20);
  txt(k, 'Reinwasser (Trinkwasser)', 300, 326, '600 11px Segoe UI', '#f4f9ff');
  for (const p of [RA.saug1, RA.saug2]) strang(k, p, 5, FARBE.rein);
  pumpe(k, 516, GA); pumpe(k, 544, GA);
  // --- Hochbehälter im Hügel ---
  beton(k, 696, 150, 132, 8); beton(k, 696, 158, 8, 80); beton(k, 820, 158, 8, 80); beton(k, 704, 230, 116, 8); beton(k, 760, 158, 4, 72);
  k.fillStyle = lg(k, 0, 158, 0, 172, ['#d6d1c6', '#c3bdb1']); k.fillRect(704, 158, 56, 14); k.fillRect(764, 158, 56, 14);
  k.fillStyle = lg(k, 0, 172, 0, 230, ['#7ab8e2', '#2f78b3']); k.fillRect(704, 172, 56, 58); k.fillRect(764, 172, 56, 58);
  k.fillStyle = M.metall(k, 755, 0, 10, 0, false, 'stahl'); k.fillRect(757, 112, 6, 38); k.fillStyle = M.metall(k, 748, 0, 24, 0, false, 'stahl'); L.rr(k, 748, 106, 24, 8, 3); k.fill(); k.strokeStyle = 'rgba(0,0,0,.4)'; k.lineWidth = 1; k.stroke();
  txt(k, 'Kammer 1', 732, 204, '600 10px Segoe UI', '#eaf4ff', 'center'); txt(k, 'Kammer 2', 792, 204, '600 10px Segoe UI', '#eaf4ff', 'center');
  // Höhenunterschied → Druck
  k.save(); k.setLineDash([4, 4]); k.strokeStyle = dk ? '#cbd5e1' : '#334155'; k.lineWidth = 1; k.beginPath(); k.moveTo(828, 172); k.lineTo(940, 172); k.stroke(); k.restore();
  k.strokeStyle = dk ? '#e2e8f0' : '#1f2937'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(936, 176); k.lineTo(936, GA - 10); k.stroke(); spitze(k, 936, 173, -PI / 2, 8, dk ? '#e2e8f0' : '#1f2937'); spitze(k, 936, GA - 8, PI / 2, 8, dk ? '#e2e8f0' : '#1f2937');
  schild(k, 'z. B. 40 m höher', 930, 198, { f: klein, h: 16, al: 'right' }); schild(k, '≈ 4 bar Druck', 930, 216, { f: klein, h: 16, al: 'right' });
  // Hydrant
  for (const p of [RA.hyd]) strang(k, p, 5, FARBE.rein);
  k.fillStyle = lg(k, 974, 0, 986, 0, ['#b91c1c', '#ef4444', '#991b1b']); L.rr(k, 974, 234, 12, 28, 3); k.fill(); k.fillRect(970, 240, 20, 5); L.rr(k, 972, 230, 16, 6, 3); k.fill(); k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 1; k.stroke();
  // --- Haus im Schnitt ---
  k.fillStyle = lg(k, 0, 118, 0, 186, ['#e2eaf1', '#c8d3dd']); k.fillRect(1028, 118, 188, 68);
  k.strokeStyle = 'rgba(120,135,150,.25)'; k.lineWidth = .7; for (let y = 124; y < 186; y += 8) { k.beginPath(); k.moveTo(1028, y); k.lineTo(1216, y); k.stroke(); } for (let x = 1036; x < 1216; x += 8) { k.beginPath(); k.moveTo(x, 118); k.lineTo(x, 186); k.stroke(); }
  k.fillStyle = lg(k, 0, 194, 0, GA, ['#f1e8d8', '#d9cdb7']); k.fillRect(1028, 194, 188, 68);
  k.fillStyle = lg(k, 0, 270, 0, 338, ['#c9c3b8', '#aea799']); k.fillRect(1028, 270, 188, 68);
  k.fillStyle = '#d9c7a3'; k.beginPath(); k.moveTo(1026, 110); k.lineTo(1122, 60); k.lineTo(1218, 110); k.closePath(); k.fill();                 /* Dachboden */
  k.strokeStyle = 'rgba(110,80,50,.45)'; k.lineWidth = 1; for (let x = 1050; x < 1200; x += 24) { k.beginPath(); k.moveTo(x, 110); k.lineTo(x, 110 - Math.max(0, 50 - Math.abs(x - 1122) * 50 / 96)); k.stroke(); }
  k.save(); k.lineCap = 'butt'; k.lineJoin = 'miter'; k.beginPath(); k.moveTo(1004, 116); k.lineTo(1122, 54); k.lineTo(1240, 116);
  k.strokeStyle = '#7a2e1c'; k.lineWidth = 12; k.stroke(); k.setLineDash([3, 4]); k.strokeStyle = '#b5523a'; k.lineWidth = 9; k.stroke(); k.restore();
  mauer(k, 1018, 118, 10, 144); mauer(k, 1216, 118, 10, 144); beton(k, 1018, GA, 10, 84); beton(k, 1216, GA, 10, 84);
  beton(k, 1018, 110, 208, 8); beton(k, 1028, 186, 188, 8); beton(k, 1018, GA, 208, 8); beton(k, 1018, 338, 208, 8);
  // Abwasserleitungen (grau) hinter den Geräten
  for (const p of Object.values(AB)) strang(k, p, p === AB.fallr ? 6 : 3.6, FARBE.ab, .3);
  k.fillStyle = M.metall(k, 1200, 0, 10, 0, false, 'stahl'); L.rr(k, 1199, 78, 12, 6, 2); k.fill();                                                /* Lüftung über Dach */
  // Wasserleitungen (kalt, blau)
  for (const k2 of ['hausE', 'steig', 'dusche', 'bad', 'kueche', 'wm']) strang(k, RA[k2], 3.4, FARBE.rein, .35);
  // Hausanschluss: Absperrventil, Wasserzähler, Filter
  ventil(k, 1038, 286); k.fillStyle = M.metall(k, 1048, 0, 18, 0, false, 'messing'); L.rr(k, 1048, 279, 18, 14, 3); k.fill(); k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = 1; k.stroke();
  k.fillStyle = '#f8fafc'; k.beginPath(); k.arc(1057, 286, 4.5, 0, 7); k.fill(); k.strokeStyle = '#334155'; k.stroke();
  k.fillStyle = 'rgba(200,225,245,.9)'; L.rr(k, 1072, 288, 9, 13, 3); k.fill(); k.strokeStyle = '#64748b'; k.stroke(); k.fillStyle = M.metall(k, 1070, 0, 13, 0, false, 'chrom'); k.fillRect(1070, 283, 13, 5);
  // Bad: Dusche, WC, Waschbecken mit Geruchsverschluss
  k.fillStyle = keramik(k, 1030, 180, 1030, 186); k.fillRect(1030, 180, 46, 6); k.strokeStyle = 'rgba(0,0,0,.3)'; k.strokeRect(1030.5, 180.5, 45, 5);
  k.fillStyle = 'rgba(190,220,240,.35)'; k.fillRect(1074, 126, 3, 54); k.fillStyle = M.metall(k, 1050, 0, 16, 0, false, 'chrom'); L.rr(k, 1050, 127, 16, 4, 2); k.fill();
  k.fillStyle = keramik(k, 1136, 136, 1154, 160); L.rr(k, 1138, 136, 16, 24, 2); k.fill(); k.strokeStyle = 'rgba(0,0,0,.3)'; k.stroke();
  k.beginPath(); k.moveTo(1126, 186); k.lineTo(1124, 176); k.quadraticCurveTo(1110, 176, 1110, 168); k.lineTo(1152, 168); k.lineTo(1150, 176); k.lineTo(1148, 186); k.closePath(); k.fillStyle = keramik(k, 1110, 166, 1150, 186); k.fill(); k.stroke();
  k.fillStyle = '#e5e7eb'; k.fillRect(1108, 165, 44, 3); k.strokeRect(1108, 165, 44, 3);
  k.fillStyle = keramik(k, 1162, 150, 1198, 158); k.beginPath(); k.moveTo(1162, 150); k.lineTo(1200, 150); k.lineTo(1196, 158); k.quadraticCurveTo(1182, 162, 1166, 158); k.closePath(); k.fill(); k.strokeStyle = 'rgba(0,0,0,.3)'; k.stroke();
  k.fillStyle = M.metall(k, 1186, 0, 6, 0, false, 'chrom'); k.fillRect(1186, 141, 6, 4); k.fillRect(1180, 141, 8, 3);
  const siphon = (x, y0, y1, xe) => { k.save(); k.lineCap = 'round'; k.lineJoin = 'round'; k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 5.6; k.beginPath(); k.moveTo(x, y0); k.lineTo(x, y1); k.arc(x + 4, y1, 4, PI, 0, true); k.lineTo(x + 8, y1 - 4); k.lineTo(xe, y1 - 4); k.stroke();
    k.strokeStyle = '#c7ccd2'; k.lineWidth = 3.6; k.stroke(); k.restore(); };
  siphon(1180, 158, 172, 1205); siphon(1158, 240, 256, 1205);
  // Küche: Spüle, Unterschrank im Schnitt, Waschmaschine
  k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(1100, 231, 96, 31); k.strokeStyle = '#9a8b74'; k.lineWidth = 1.5; k.strokeRect(1100, 231, 96, 31);
  k.fillStyle = lg(k, 0, 226, 0, 231, ['#4b5563', '#1f2937']); k.fillRect(1098, 226, 100, 5);
  k.fillStyle = M.metall(k, 1142, 0, 30, 0, false, 'chrom'); k.fillRect(1142, 226, 30, 14); k.strokeStyle = 'rgba(0,0,0,.4)'; k.lineWidth = 1; k.strokeRect(1142, 226, 30, 14);
  k.save(); k.lineCap = 'round'; k.strokeStyle = '#a7b0b9'; k.lineWidth = 3; k.beginPath(); k.moveTo(1166, 226); k.lineTo(1166, 210); k.quadraticCurveTo(1166, 204, 1160, 204); k.quadraticCurveTo(1154, 204, 1154, 212); k.stroke(); k.restore();
  k.fillStyle = lg(k, 1034, 0, 1076, 0, ['#ffffff', '#e5e7eb', '#c9ced4']); L.rr(k, 1034, 222, 42, 40, 3); k.fill(); k.strokeStyle = 'rgba(0,0,0,.35)'; k.stroke();
  k.fillStyle = '#9aa6b2'; k.beginPath(); k.arc(1055, 245, 11, 0, 7); k.fill(); k.fillStyle = 'rgba(190,220,245,.8)'; k.beginPath(); k.arc(1055, 245, 8, 0, 7); k.fill(); k.fillStyle = '#334155'; k.fillRect(1040, 226, 18, 4);
  for (const [t, x, y] of [['Bad', 1100, 132], ['Küche', 1102, 208], ['Keller', 1100, 330]]) txt(k, t, x, y, '600 11px Segoe UI', '#5b5b55');
  // Leitungen Trinkwasser (außen)
  for (const p of [RA.roh, RA.druck, RA.fall]) strang(k, p, 5, p === RA.roh ? FARBE.roh : FARBE.rein);
  ventil(k, 102, 244, '#1d4ed8');
  txt(k, 'Trinkwasser: vom Grundwasser zum Wasserhahn', 22, 64, '700 17px Segoe UI', F);
  k.restore();

  // ================= Feld B: Abwasser =================
  k.save(); L.rr(k, ...PB, 12); k.clip();
  k.fillStyle = lg(k, 0, 386, 0, 640, dk ? ['#18385c', '#3f6990', '#8fb0ca'] : ['#5d9bd8', '#a8cfee', '#e4f1fa']); k.fillRect(8, 386, 1234, 260);
  { const r = zufall(654); for (let x = 140; x < 1242; x += 8) { const hh = 7 + r() * 11; k.fillStyle = dk ? 'rgba(52,80,62,.85)' : 'rgba(110,145,110,.75)'; k.beginPath(); k.ellipse(x, GB - 5, 7, hh, 0, 0, 7); k.fill(); } }
  // Erdreich mit Flussbett links
  k.beginPath(); k.moveTo(132, GB); k.lineTo(1242, GB); k.lineTo(1242, 770); k.lineTo(8, 770); k.lineTo(8, 716); k.lineTo(74, 700); k.lineTo(96, 632); k.closePath();
  k.fillStyle = lg(k, 0, GB, 0, 765, ['#8d7152', '#6c553d']); k.fill();
  k.save(); k.clip(); koerner(k, 8, GB, 1242, 770, 1400, ['rgba(60,40,25,.3)', 'rgba(230,200,160,.22)', 'rgba(120,100,70,.4)'], .8, 2.4, 63); k.fillStyle = '#4d3727'; k.fillRect(8, GB, 1234, 7); k.restore();
  k.beginPath(); k.moveTo(132, GB - 6); k.lineTo(1242, GB - 6); k.lineTo(1242, GB); k.lineTo(132, GB); k.closePath(); k.fillStyle = lg(k, 0, GB - 6, 0, GB, ['#8db35f', '#6b9a43']); k.fill();
  // Fluss mit Wasseroberfläche (Spiegelung des Himmels)
  k.beginPath(); k.moveTo(8, 632); k.lineTo(96, 632); k.lineTo(74, 700); k.lineTo(8, 716); k.closePath(); k.fillStyle = lg(k, 0, 632, 0, 716, ['#3f86b5', '#1d5684']); k.fill();
  k.beginPath(); k.moveTo(8, 622); k.lineTo(100, 622); k.lineTo(96, 632); k.lineTo(8, 632); k.closePath(); k.fillStyle = lg(k, 0, 622, 0, 632, ['#bcd9ea', '#5f9dc6']); k.fill();
  k.fillStyle = '#5d8a3c'; k.fillRect(8, 618, 94, 4);
  // Becken
  becken(k, BK.sumpf, 648, lg(k, 0, 648, 0, 708, ['#6e5d45', '#57483a']));
  becken(k, BK.rechen, 614, lg(k, 0, 614, 0, 652, ['#6f5e46', '#5a4a39']));
  becken(k, BK.sand, 606, lg(k, 0, 606, 0, 712, ['#77674c', '#5f513e']));
  inBecken(k, BK.sand, () => { k.fillStyle = '#cdb27a'; k.beginPath(); k.moveTo(940, 712); k.lineTo(940, 702); k.quadraticCurveTo(956, 692, 972, 702); k.lineTo(972, 712); k.closePath(); k.fill(); koerner(k, 944, 694, 970, 712, 60, ['#e1cb98', '#a88d58'], .6, 1.4, 4); k.fillStyle = 'rgba(230,200,90,.85)'; k.fillRect(920, 605, 38, 3); });
  becken(k, BK.vk, 606, lg(k, 0, 606, 0, 748, ['#7f7256', '#62563f']));
  inBecken(k, BK.vk, () => { k.fillStyle = lg(k, 0, 696, 0, 748, ['rgba(72,52,30,0)', 'rgba(72,52,30,.95)', '#3f2c18']); k.fillRect(776, 694, 140, 60); });
  becken(k, BK.bb, 604, lg(k, 0, 604, 0, 724, ['#8b6c43', '#6f5434']));
  inBecken(k, BK.bb, () => { koerner(k, 504, 608, 748, 720, 260, ['rgba(70,45,20,.55)', 'rgba(110,75,35,.5)'], .8, 2.2, 8); strang(k, RB.luft.slice(3), 4, '#6b7280', .3); k.fillStyle = '#374151'; for (let x = 520; x < 740; x += 18) { L.rr(k, x - 6, 709, 12, 4, 2); k.fill(); } });
  becken(k, BK.nk, 602, lg(k, 0, 602, 0, 744, ['#6f9aa6', '#6b8f94', '#79704f']));
  inBecken(k, BK.nk, () => { k.fillStyle = lg(k, 0, 676, 0, 744, ['rgba(95,70,40,0)', 'rgba(95,70,40,.9)', '#4f3a22']); k.fillRect(300, 672, 192, 76);
    k.fillStyle = M.metall(k, 388, 0, 14, 0, false, 'stahl'); k.fillRect(390, 590, 10, 54); k.strokeStyle = 'rgba(40,50,60,.7)'; k.lineWidth = 1.4; k.strokeRect(376, 606, 38, 36); k.fillStyle = 'rgba(200,210,215,.18)'; k.fillRect(376, 606, 38, 36);
    k.fillStyle = M.metall(k, 300, 0, 16, 0, false, 'stahl'); k.fillRect(300, 598, 16, 10); });
  // Räumer, Gebläse, Rechen, Container, Faulturm, BHKW
  k.fillStyle = M.metall(k, 0, 578, 0, 8, true, 'stahl'); k.fillRect(390, 578, 104, 7); k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 1; k.strokeRect(390, 578, 104, 7);
  k.strokeStyle = '#4b5563'; k.lineWidth = 2; k.beginPath(); k.moveTo(470, 585); k.lineTo(470, 702); k.lineTo(410, 740); k.stroke();
  k.fillStyle = lg(k, 506, 0, 548, 0, ['#5d6b7a', '#9aa8b6', '#4b5866']); L.rr(k, 506, 560, 42, 30, 4); k.fill(); k.strokeStyle = 'rgba(0,0,0,.5)'; k.stroke(); k.strokeStyle = '#d1d5db'; k.lineWidth = 1; k.beginPath(); k.arc(527, 575, 9, 0, 7); k.stroke(); for (let i = 0; i < 4; i++) { const a = i * PI / 2; k.beginPath(); k.moveTo(527, 575); k.lineTo(527 + Math.cos(a) * 8, 575 + Math.sin(a) * 8); k.stroke(); }
  strang(k, RB.luft.slice(0, 4), 4, '#6b7280', .3);
  k.save(); k.strokeStyle = '#4b5563'; k.lineWidth = 1.6; for (let i = -2; i <= 2; i++) { k.beginPath(); k.moveTo(1112 + i * 2.5, 652); k.lineTo(1070 + i * 2.5, 574); k.stroke(); } k.restore();
  k.strokeStyle = 'rgba(0,0,0,.55)'; k.lineWidth = 2.4; k.beginPath(); k.moveTo(1118, 652); k.lineTo(1076, 572); k.moveTo(1106, 652); k.lineTo(1064, 572); k.stroke();
  k.fillStyle = lg(k, 1036, 0, 1068, 0, ['#2f6b3f', '#4c9a5f', '#24543a']); k.beginPath(); k.moveTo(1034, 566); k.lineTo(1070, 566); k.lineTo(1066, 590); k.lineTo(1038, 590); k.closePath(); k.fill(); k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = 1; k.stroke();
  koerner(k, 1040, 560, 1064, 568, 18, ['#e5e7eb', '#9ca3af', '#78716c', '#d6d3d1'], 1.4, 2.8, 12);
  // Schnecke im Trog
  { const [a, b] = SCHNECKE; k.save(); k.lineCap = 'butt'; k.strokeStyle = betonMuster(k); k.lineWidth = 34; k.beginPath(); k.moveTo(a[0] + 6, a[1] + 8); k.lineTo(b[0] - 4, b[1] + 2); k.stroke();
    k.strokeStyle = '#c9c4b9'; k.lineWidth = 26; k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); k.restore();
    k.fillStyle = lg(k, 1118, 0, 1150, 0, ['#3b4350', '#8b96a5', '#2f3640']); L.rr(k, 1118, 578, 30, 24, 4); k.fill(); k.strokeStyle = 'rgba(0,0,0,.5)'; k.stroke(); }
  // Faulturm (Ei-Form, im Schnitt) und Blockheizkraftwerk
  const ei = (cx, top, bot, r) => { const mid = top + (bot - top) * .52; k.beginPath(); k.moveTo(cx, top); k.bezierCurveTo(cx + r * .62, top, cx + r, mid - (mid - top) * .55, cx + r, mid); k.bezierCurveTo(cx + r, mid + (bot - mid) * .6, cx + r * .5, bot, cx, bot); k.bezierCurveTo(cx - r * .5, bot, cx - r, mid + (bot - mid) * .6, cx - r, mid); k.bezierCurveTo(cx - r, mid - (mid - top) * .55, cx - r * .62, top, cx, top); k.closePath(); };
  k.fillStyle = 'rgba(0,0,0,.25)'; k.beginPath(); k.ellipse(250, GB, 48, 5, 0, 0, 7); k.fill();
  ei(236, 436, 592, 44); k.fillStyle = lg(k, 192, 0, 280, 0, ['#7d8a96', '#dfe6ec', '#a7b2bc', '#66727e']); k.fill(); k.strokeStyle = 'rgba(0,0,0,.45)'; k.lineWidth = 1; k.stroke();
  k.save(); ei(236, 436, 592, 44); k.clip(); k.strokeStyle = 'rgba(40,50,60,.25)'; for (let x = 196; x < 280; x += 9) { k.beginPath(); k.moveTo(x, 430); k.lineTo(x, 600); k.stroke(); } k.restore();
  k.save(); k.beginPath(); k.rect(236, 420, 60, 180); k.clip(); ei(236, 436, 592, 44); k.fillStyle = betonMuster(k); k.fill(); ei(236, 444, 584, 36); k.fillStyle = '#3a2b1d'; k.fill();
    k.save(); ei(236, 444, 584, 36); k.clip(); k.fillStyle = 'rgba(225,200,90,.55)'; k.fillRect(236, 440, 60, 18); k.fillStyle = lg(k, 0, 458, 0, 584, ['#5a4128', '#2c2016']); k.fillRect(236, 458, 60, 130); k.restore(); k.restore();
  k.strokeStyle = 'rgba(0,0,0,.55)'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(236, 436); k.lineTo(236, 592); k.stroke();
  k.fillStyle = M.metall(k, 233, 0, 6, 0, false, 'stahl'); k.fillRect(234, 452, 3, 110); k.fillRect(236, 556, 22, 3);
  beton(k, 196, 588, 84, 8);
  k.fillStyle = lg(k, 0, 556, 0, GB, ['#d8d3c8', '#b9b3a6']); k.fillRect(126, 556, 52, 40); k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = 1; k.strokeRect(126.5, 556.5, 51, 39);
  k.fillStyle = M.metall(k, 162, 0, 8, 0, false, 'stahl'); k.fillRect(164, 526, 6, 30); k.fillStyle = '#4b5563'; k.fillRect(132, 574, 20, 16); k.fillStyle = '#1d4ed8'; k.fillRect(152, 576, 16, 12);
  txt(k, 'BHKW', 132, 570, '700 10px Segoe UI', '#1f2937');
  // Rohre und Kanäle
  for (const [p, f, w] of [[RB.ablauf, '#5b9bc0', 6], [RB.rueck, FARBE.schlamm, 4.5], [RB.schlamm, FARBE.schlamm, 4.5], [RB.ueber, FARBE.schlamm, 4.5], [RB.gas, FARBE.gas, 4], [RB.zuNK, '#8a7a5c', 5], [RB.ue1, FARBE.abw, 7], [RB.ue2, FARBE.abw, 7], [RB.ue3, '#8b6c43', 7]]) strang(k, p, w, f, .3);
  for (const [t, x, y, c2] of [['Rücklaufschlamm', 560, 742, '#f4e9d8'], ['Schlamm', 242, 706, '#f4e9d8'], ['Biogas', 168, 418, F], ['Luft', 554, 560, F], ['Rechengut', 1032, 556, F], ['Sand', 974, 722, '#f4e9d8'], ['Fett', 922, 600, '#fde68a']]) txt(k, t, x, y, klein, c2);
  txt(k, 'Abwasser: vom Abfluss zurück in den Fluss', 22, 410, '700 17px Segoe UI', F);
  txt(k, '◀ Fließrichtung', 22, 430, '600 12px Segoe UI', Fm);
  k.restore();
  // Verbindung Haus → Kanal (über beide Felder)
  strang(k, KANAL, 8, '#7d8590', .3);
};

const stadtDyn = (c, S, t) => {
  // Trinkwasser fließt
  for (const p of [RA.roh, RA.druck, RA.fall, RA.saug1, RA.saug2, RA.hausE, RA.steig, RA.bad, RA.kueche, RA.dusche]) fliessen(c, p, 1.6, 'rgba(235,248,255,.95)', t, 26, [3, 12]);
  // Grundwasser strömt zum Brunnen (durch die Schlitze des Filterrohres)
  for (let i = 0; i < 16; i++) { const s = i % 2 ? -1 : 1, d = 66 - ((t * 14 + i * 9) % 60), y = 308 + (i * 7) % 38; c.fillStyle = 'rgba(16,72,190,.85)'; c.beginPath(); c.arc(92 + s * (9 + d), y + d * .08 * (i % 3 - 1), 1.6, 0, 7); c.fill(); }
  // Belüftung: Wasserschleier fallen, Luftbläschen
  for (const [x, y0, y1] of [[252, 152, 164], [266, 170, 182], [280, 188, 192], [206, 141, 146]]) { c.fillStyle = 'rgba(120,180,230,.55)'; c.fillRect(x - 1.5, y0, 3, y1 - y0); for (let i = 0; i < 3; i++) { const y = y0 + ((t * 40 + i * 5) % (y1 - y0 + .1)); c.fillStyle = 'rgba(220,240,255,.95)'; c.beginPath(); c.arc(x + (i - 1) * 1.5, y, 1.1, 0, 7); c.fill(); } }
  for (const x of [330, 446]) { for (let i = 0; i < 3; i++) { const y = 198 + ((t * 30 + i * 3) % 8); c.fillStyle = 'rgba(220,240,255,.9)'; c.beginPath(); c.arc(x + i - 1, y, 1, 0, 7); c.fill(); } }
  // Wasser sickert durch Sand und Kies, Filtrat tropft in den Reinwasserbehälter
  for (const x0 of [296, 396]) for (let i = 0; i < 9; i++) { const x = x0 + 6 + i * 9.3, y = 210 + ((t * 9 + i * 11) % 82); c.fillStyle = 'rgba(30,100,210,.75)'; c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill(); }
  for (let i = 0; i < 6; i++) { const x = 304 + i * 33, y = 300 + ((t * 28 + i * 4) % 12); c.fillStyle = 'rgba(200,230,255,.95)'; c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill(); }
  // Wasserspiegel im Hochbehälter und im Reinwasserbehälter (leichtes Schwappen)
  for (const [x0, x1, y] of [[704, 760, 172], [764, 820, 172], [288, 488, 312]]) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); for (let x = x0; x <= x1; x += 4) c.lineTo(x, y + Math.sin(x * .2 + t * 2) * .8); c.stroke(); }
  // Wasserhahn und Dusche laufen
  c.fillStyle = 'rgba(150,200,240,.75)'; c.fillRect(1153, 213, 2.2, 14); for (let i = 0; i < 3; i++) { const y = 213 + ((t * 50 + i * 5) % 14); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(1153.4, y, 1.4, 2); }
  for (let i = 0; i < 12; i++) { const y = 132 + ((t * 70 + i * 13) % 48), x = 1052 + (i % 6) * 2.4 + (y - 132) * ((i % 6) - 2.5) * .05; c.fillStyle = 'rgba(120,180,230,.85)'; c.fillRect(x, y, 1.2, 3); }
  // Abwasser fließt
  for (const p of [AB.fallr.slice(0), AB.dD, AB.dB, AB.dK, AB.dWM, AB.grund, KANAL]) fliessen(c, p === AB.fallr ? [[1205, 172], [1205, 326]] : p, 1.8, 'rgba(120,90,55,.95)', t, 22, [3, 11]);
  for (const p of [RB.ue1, RB.ue2, RB.ue3, RB.zuNK]) fliessen(c, p, 2, 'rgba(235,220,190,.9)', t, 18, [3, 8]);
  fliessen(c, RB.ablauf, 2, 'rgba(225,245,255,.95)', t, 24, [3, 11]);
  for (const p of [RB.rueck, RB.schlamm, RB.ueber]) fliessen(c, p, 1.8, 'rgba(200,150,90,.95)', t, 14, [3, 10]);
  fliessen(c, RB.gas, 1.6, 'rgba(255,250,200,.95)', t, 20, [2, 9]); fliessen(c, RB.luft, 1.5, 'rgba(255,255,255,.95)', t, 30, [2, 8]);
  // Förderschnecke dreht sich, hebt das Abwasser an
  { const [a, b] = SCHNECKE, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    c.save(); c.beginPath(); c.moveTo(a[0] + nx * 13, a[1] + ny * 13); c.lineTo(b[0] + nx * 13, b[1] + ny * 13); c.lineTo(b[0] - nx * 13, b[1] - ny * 13); c.lineTo(a[0] - nx * 13, a[1] - ny * 13); c.closePath(); c.clip();
    for (let i = 0; i < 16; i++) { const s = ((i / 16) + t * .1) % 1, px = a[0] + dx * s, py = a[1] + dy * s; c.fillStyle = 'rgba(110,90,60,.85)'; c.beginPath(); c.ellipse(px + nx * 7 - ux * 4, py + ny * 7 - uy * 4, 6, 4, Math.atan2(dy, dx), 0, 7); c.fill();
      c.strokeStyle = '#b8c0c8'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px - nx * 12 + ux * 4, py - ny * 12 + uy * 4); c.lineTo(px + nx * 12 - ux * 4, py + ny * 12 - uy * 4); c.stroke(); }
    c.restore(); strang(c, [a, b], 6, '#8b96a5', .4); }
  for (let i = 0; i < 4; i++) { const y = 606 + ((t * 40 + i * 4) % 10); c.fillStyle = 'rgba(140,115,80,.9)'; c.beginPath(); c.arc(1132, y, 1.6, 0, 7); c.fill(); }
  // Rechen: Harke hebt das Rechengut nach oben
  for (let i = 0; i < 5; i++) { const s = ((t * .08) + i / 5) % 1, x = 1110 - 42 * s, y = 648 - 76 * s; c.fillStyle = ['#e5e7eb', '#a8a29e', '#d6d3d1', '#fef3c7', '#9ca3af'][i]; c.beginPath(); c.ellipse(x + 3, y, 3, 2, -1.1, 0, 7); c.fill(); }
  // Sandfang: Luftblasen rechts, Sandkörner sinken
  for (let i = 0; i < 14; i++) { const y = 686 - ((t * 34 + i * 6.3) % 80), x = 1018 - (i % 3) * 4 + Math.sin(y * .2 + i) * 1.5; if (y > 608) { c.strokeStyle = 'rgba(230,240,250,.8)'; c.lineWidth = .8; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.stroke(); } }
  for (let i = 0; i < 10; i++) { const y = 612 + ((t * 12 + i * 9) % 90), x = 948 + (i * 7) % 22; c.fillStyle = 'rgba(225,200,140,.95)'; c.fillRect(x, y, 1.6, 1.6); }
  // Vorklärbecken: Flocken sinken, Räumerbrücke fährt
  for (let i = 0; i < 16; i++) { const y = 612 + ((t * 7 + i * 8.7) % 92), x = 786 + (i * 41) % 116; c.fillStyle = 'rgba(70,50,30,.75)'; c.beginPath(); c.ellipse(x, y, 1.8, 1.2, i, 0, 7); c.fill(); }
  { const rx = 843 + Math.sin(t * .25) * 50; c.fillStyle = M.metall(c, 0, 578, 0, 8, true, 'stahl'); c.fillRect(770, 578, 146, 7); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.strokeRect(770, 578, 146, 7);
    c.fillStyle = '#374151'; c.beginPath(); c.arc(774, 588, 3, 0, 7); c.arc(912, 588, 3, 0, 7); c.fill(); c.strokeStyle = '#4b5563'; c.lineWidth = 2; c.beginPath(); c.moveTo(rx, 585); c.lineTo(rx, 700 + (rx - 780) * .1); c.stroke(); c.fillStyle = '#4b5563'; c.fillRect(rx - 6, 700 + (rx - 780) * .1 - 4, 12, 5); }
  // Belebungsbecken: feinblasige Belüftung, Schlammflocken schweben
  for (let i = 0; i < 60; i++) { const x = 518 + (i * 37) % 224, y = 708 - ((t * (38 + (i % 5) * 4) + i * 11) % 102) , xx = x + Math.sin(y * .15 + i) * 2; c.strokeStyle = 'rgba(235,240,245,.75)'; c.lineWidth = .8; c.beginPath(); c.arc(xx, y, 1.3 + (i % 3) * .4, 0, 7); c.stroke(); }
  for (let i = 0; i < 26; i++) { const a = t * .4 + i * 1.7, x = 626 + Math.cos(a) * (40 + (i * 13) % 80), y = 664 + Math.sin(a * 1.3) * 40; c.fillStyle = 'rgba(80,50,22,.7)'; c.beginPath(); c.ellipse(x, y, 2.4, 1.6, a, 0, 7); c.fill(); }
  // Nachklärbecken: Flocken sinken in den Trichter, klares Wasser läuft oben über
  for (let i = 0; i < 18; i++) { const y = 616 + ((t * 6 + i * 7.5) % 96), x = 318 + (i * 47) % 160, xx = x + (395 - x) * (y - 616) / 260; c.fillStyle = 'rgba(85,60,35,.75)'; c.beginPath(); c.ellipse(xx, y, 1.8, 1.2, i, 0, 7); c.fill(); }
  // Auslauf in den Fluss, Glitzern auf dem Fluss, Biogasblasen im Faulturm
  c.fillStyle = 'rgba(170,215,240,.85)'; c.fillRect(97, 626, 3, 8); for (let i = 0; i < 8; i++) { const a = Math.max(0, Math.sin(t * 2.3 + i * 1.9)); c.fillStyle = `rgba(255,255,255,${a * .8})`; c.fillRect(14 + i * 11, 624 + (i % 3) * 2.5, 4, .9); }
  for (let i = 0; i < 9; i++) { const y = 580 - ((t * 16 + i * 14) % 120), x = 244 + (i * 7) % 26 + Math.sin(y * .1) * 2; if (y > 460) { c.strokeStyle = 'rgba(240,220,130,.85)'; c.lineWidth = .9; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.stroke(); } }
  // Lupe: Belebtschlamm im Mikroskop
  if (S.lupe && !S.quiz.aktiv) lupe(c, 626, 474, 58, t);
};
const LUPE_FL = (() => { const r = zufall(2024), l = []; for (const [cx, cy, n] of [[-22, 8, 70], [20, -14, 55], [14, 26, 40]]) for (let i = 0; i < n; i++) { const a = r() * 2 * PI, d = Math.pow(r(), .7) * 18; l.push([cx + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d, r() * PI, r() < .55]); } return l; })();
const lupe = (c, x, y, r, t) => {
  c.save(); c.strokeStyle = DK ? '#e2e8f0' : '#334155'; c.lineWidth = 1.2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(x + r * .5, y + r * .85); c.lineTo(640, 650); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 3, y + 4, r + 5, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  const g = c.createRadialGradient(x - r * .2, y - r * .2, 4, x, y, r); g.addColorStop(0, '#efe3c2'); g.addColorStop(1, '#bda673'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  // Bakterienflocken: Stäbchen und Kokken in Schleim eingebettet
  for (const [cx, cy, rr] of [[-22, 8, 26], [20, -14, 22], [14, 26, 17]]) { c.fillStyle = 'rgba(150,110,55,.35)'; c.beginPath(); c.ellipse(x + cx, y + cy, rr * 1.2, rr * .9, .4, 0, 7); c.fill(); }
  for (const [dx, dy, wi, stab] of LUPE_FL) { c.fillStyle = stab ? 'rgba(95,60,25,.85)' : 'rgba(120,80,35,.85)'; c.beginPath(); if (stab) c.ellipse(x + dx, y + dy, 2.6, 1, wi, 0, 7); else c.arc(x + dx, y + dy, 1.2, 0, 7); c.fill(); }
  // Glockentierchen auf Stiel (Wimpern schlagen)
  for (const [sx, sy, ex, ey, ph] of [[-14, 18, -34, -24, 0], [24, 2, 38, -32, 1.7]]) { const k1 = Math.sin(t * 3 + ph) * 3;
    c.strokeStyle = 'rgba(110,90,60,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + sx, y + sy); c.quadraticCurveTo(x + (sx + ex) / 2 + 6, y + (sy + ey) / 2, x + ex, y + ey + 8); c.stroke();
    const bx = x + ex, by = y + ey; c.fillStyle = 'rgba(235,240,230,.55)'; c.strokeStyle = 'rgba(90,80,60,.85)'; c.beginPath(); c.moveTo(bx - 2, by + 8); c.quadraticCurveTo(bx - 9, by + 2, bx - 8, by - 4); c.lineTo(bx + 8, by - 4); c.quadraticCurveTo(bx + 9, by + 2, bx + 2, by + 8); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = .7; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(bx + i * 2.4, by - 4); c.lineTo(bx + i * 2.6 + k1 * .4, by - 8 - Math.abs(k1) * .4); c.stroke(); }
    c.fillStyle = 'rgba(120,100,70,.6)'; c.beginPath(); c.ellipse(bx, by + 1, 3, 2, 0, 0, 7); c.fill(); }
  // frei schwimmende Bakterien
  for (let i = 0; i < 10; i++) { const a = t * .6 + i * 2.1, bx = x + Math.cos(a + i) * r * .7, by = y + Math.sin(a * 1.2 + i) * r * .6; c.fillStyle = 'rgba(90,60,25,.8)'; c.beginPath(); c.ellipse(bx, by, 2.4, .9, a, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = M.metall(c, x - r, 0, 2 * r, 0, false, 'stahl'); c.lineWidth = 5; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x - r * .35, y - r * .45, r * .35, r * .16, -.6, 0, 7); c.fill();
  schild(c, 'Belebtschlamm im Mikroskop', x, y - r - 14, { f: '600 11px Segoe UI', h: 17, al: 'center' });
};

// Stationen Teil 2: [id, Nummer, x, y, Name, Erklärung, Bereich]
const ST2 = [
  ['rohwasser', 1, 600, 324, 'Grundwasser (Rohwasser)', 'Das Wasserwerk fördert Grundwasser aus dem Grundwasserleiter. Es ist durch die Bodenschichten schon gut gefiltert, enthält aber oft gelöstes Eisen und Mangan.', 'a'],
  ['brunnen', 2, 146, 228, 'Brunnen', 'Ein Bohrbrunnen reicht oft 20 bis über 100 m tief bis in den Grundwasserleiter. Unten hat das Rohr Schlitze (Filterrohr) mit Kies ringsum. Eine Unterwasserpumpe fördert das Wasser nach oben. Um den Brunnen senkt sich der Grundwasserspiegel trichterförmig ab (Absenktrichter).', 'a'],
  ['belueftung', 3, 232, 112, 'Belüftung', 'Das Rohwasser rieselt über Kaskaden und kommt mit viel Luft in Kontakt. Sauerstoff löst sich im Wasser. Gelöstes Eisen und Mangan reagieren damit zu winzigen braunen, unlöslichen Flocken. Unerwünschte Gase entweichen.', 'a'],
  ['filter', 4, 392, 112, 'Filter aus Sand und Kies', 'Das Wasser sickert langsam von oben durch eine Sandschicht und darunter durch Kies. Die braunen Eisen- und Manganflocken bleiben im Sand hängen. Ist der Filter verschmutzt, wird er von unten mit Wasser und Luft zurückgespült.', 'a'],
  ['reinwasser', 5, 530, 206, 'Reinwasserbehälter und Pumpen', 'Das fertige Trinkwasser wird gesammelt und regelmäßig im Labor untersucht (Trinkwasserverordnung). Bei Bedarf wird es desinfiziert, z. B. mit UV-Licht. Pumpen drücken es zum Hochbehälter.', 'a'],
  ['hochbehaelter', 6, 716, 104, 'Hochbehälter', 'Ein großer Wasserspeicher aus Beton, mit Erde bedeckt (kühl und dunkel). Er liegt höher als die Häuser: Je 10 m Höhenunterschied entsteht etwa 1 bar Wasserdruck. Er gleicht Verbrauchsspitzen am Morgen und am Abend aus. Ein Wasserturm arbeitet genauso.', 'a'],
  ['netz', 7, 820, 308, 'Leitungsnetz', 'Unter den Straßen liegt ein Netz aus Wasserleitungen, frostfrei etwa 1,2–1,8 m tief. Schieber teilen es in Abschnitte, Hydranten liefern Löschwasser für die Feuerwehr.', 'a'],
  ['hausanschluss', 8, 1060, 325, 'Hausanschluss', 'Die Hausanschlussleitung führt durch die Kellerwand. Dahinter: Absperrventil, Wasserzähler (misst m³; 1 m³ = 1000 Liter) und Filter. Kaltwasserleitungen sind blau gekennzeichnet.', 'a'],
  ['verbrauch', 9, 1096, 100, 'Wasser im Haus', 'Jede Person in Deutschland verbraucht etwa 125 Liter Trinkwasser am Tag. Am meisten für Körperpflege (Duschen, Baden) und Toilettenspülung – zum Trinken und Kochen nur wenige Liter.', 'a'],
  ['siphon', 10, 1140, 300, 'Geruchsverschluss', 'Unter jedem Waschbecken und in jeder Toilette steht etwas Wasser im gebogenen Rohr (Siphon). Es sperrt die Kanalgase ab. Die Fallleitung wird über das Dach belüftet.', 'a'],
  ['kanal', 11, 1210, 738, 'Kanal und Förderschnecke', 'Das Abwasser fließt mit Gefälle durch Kanalrohre zur Kläranlage. Im Mischsystem fließt auch Regenwasser mit, im Trennsystem gibt es einen eigenen Regenwasserkanal. Eine Förderschnecke hebt das Abwasser an – danach fließt es von selbst durch alle Becken.', 'b'],
  ['rechen', 12, 1092, 542, 'Rechen', 'Mechanische Reinigung: Ein Rechen aus Stäben (Abstand wenige Millimeter) hält grobe Stoffe zurück: Feuchttücher, Hygieneartikel, Papier, Äste. Das Rechengut wird verbrannt.', 'b'],
  ['sandfang', 13, 990, 572, 'Sandfang', 'Das Wasser fließt langsamer. Schwerer Sand, Kies und Splitt sinken zu Boden und werden abgepumpt. Eingeblasene Luft hält leichtere Schmutzteilchen in der Schwebe. Fett schwimmt auf und wird abgeschöpft (Fettfang).', 'b'],
  ['vorklaer', 14, 843, 544, 'Vorklärbecken', 'Das Wasser fließt hier sehr langsam (etwa 1–2 Stunden). Ungelöste Schwebstoffe sinken als Schlamm zu Boden. Ein Räumer schiebt den Schlamm in einen Trichter (Primärschlamm → Faulturm). Ende der mechanischen Stufe.', 'b'],
  ['belebung', 15, 712, 574, 'Belebungsbecken', 'Biologische Reinigung: Bakterien und andere Kleinstlebewesen (Belebtschlamm) fressen die gelösten Schmutzstoffe. Dafür brauchen sie Sauerstoff – Gebläse drücken Luft durch Belüfter am Boden. In Zonen ohne Belüftung bauen Bakterien Stickstoffverbindungen ab. Phosphat wird mit Eisen- oder Aluminiumsalzen ausgefällt (chemische Reinigung).', 'b'],
  ['nachklaer', 16, 330, 560, 'Nachklärbecken', 'Die Schlammflocken mit den Bakterien sinken zu Boden. Oben läuft klares Wasser über eine Rinne ab. Der meiste Schlamm geht als Rücklaufschlamm zurück ins Belebungsbecken, der Überschuss in den Faulturm.', 'b'],
  ['faulturm', 17, 296, 450, 'Faulturm und BHKW', 'Im Faulturm wird der Schlamm bei etwa 37 °C rund drei Wochen lang ohne Sauerstoff von Bakterien zersetzt. Dabei entsteht Biogas (vor allem Methan). Ein Blockheizkraftwerk (BHKW) erzeugt daraus Strom und Wärme für die Kläranlage. Der Faulschlamm wird entwässert und verbrannt.', 'b'],
  ['ablauf', 18, 52, 598, 'Ablauf in den Fluss', 'Das gereinigte Wasser fließt in den Fluss. Der größte Teil der Schmutzstoffe ist entfernt – trotzdem ist es kein Trinkwasser. Das Abwasser braucht etwa einen Tag durch die Kläranlage. Im Fluss geht der Wasserkreislauf weiter.', 'b']];

// =====================================================================
// Teil 3: Quiz – Begriffe zuordnen (Landschaft), Anlagen benennen (Stadt), „Stimmt das?“
// =====================================================================
const QS = .82, QOX = (B - B * QS) / 2, QOY = 4, SW = 168, SH = 32;
// [id, Begriff, Ankerpunkt x, y, Feld x, y] in Bildkoordinaten
const ZIEL_A = [['verdunstung', 'Verdunstung', 262, 372, 240, 340], ['transpiration', 'Transpiration', 520, 338, 530, 300], ['kondensation', 'Kondensation', 300, 280, 360, 200],
  ['niederschlag', 'Niederschlag', 790, 300, 690, 250], ['schnee', 'Schnee und Eis', 1004, 160, 1110, 90], ['abfluss', 'Oberflächenabfluss', 770, 378, 780, 470],
  ['versickerung', 'Versickerung', 506, 400, 420, 560], ['grundwasser', 'Grundwasser', 470, 462, 640, 610], ['quelle', 'Quelle', 876, 330, 990, 420], ['muendung', 'Rückfluss ins Meer', 334, 412, 170, 462]];
const ZIEL_B = [['brunnen', 'Brunnen', 92, 300, 95, 180], ['belueftung', 'Belüftung', 240, 166, 240, 95], ['filter', 'Sandfilter', 388, 240, 420, 95], ['hochbehaelter', 'Hochbehälter', 762, 190, 790, 85],
  ['hausanschluss', 'Wasserzähler', 1057, 286, 940, 335], ['rechen', 'Rechen', 1090, 612, 1130, 520], ['sandfang', 'Sandfang', 975, 650, 975, 470], ['vorklaer', 'Vorklärbecken', 843, 660, 820, 520],
  ['belebung', 'Belebungsbecken', 626, 660, 620, 470], ['nachklaer', 'Nachklärbecken', 395, 660, 400, 520]];
const FRAGEN = [
  ['Wolken bestehen aus Wasserdampf.', false, 'Wasserdampf ist unsichtbar. Wolken bestehen aus winzigen Wassertröpfchen und Eiskristallen.'],
  ['Wasser verdunstet auch, wenn es nicht kocht.', true, 'Verdunstung geschieht bei jeder Temperatur – an warmen, windigen Tagen besonders schnell.'],
  ['Wenn Meerwasser verdunstet, bleibt das Salz im Meer zurück.', true, 'Deshalb ist Regen Süßwasser.'],
  ['Aufsteigende Luft erwärmt sich.', false, 'Aufsteigende Luft dehnt sich aus und kühlt ab. Darum kondensiert der Wasserdampf in der Höhe.'],
  ['Auf der Luv-Seite eines Gebirges regnet es meist mehr als auf der Lee-Seite.', true, 'Die Luft muss aufsteigen und kühlt ab (Steigungsregen). Im Lee sinkt sie ab, wird wärmer und trockener.'],
  ['Grundwasser ist ein großer See in einer Höhle unter der Erde.', false, 'Grundwasser füllt die Poren zwischen Sand- und Kieskörnern oder die Klüfte im Gestein.'],
  ['Eine Tonschicht lässt kaum Wasser durch.', true, 'Ton ist ein Grundwassernichtleiter. Auf ihm sammelt sich das Grundwasser.'],
  ['Der Hochbehälter liegt höher als die Häuser, damit das Wasser mit Druck aus dem Hahn kommt.', true, 'Je 10 m Höhenunterschied entsteht etwa 1 bar Wasserdruck.'],
  ['Im Belebungsbecken reinigen Bakterien das Abwasser.', true, 'Sie fressen gelöste Schmutzstoffe und brauchen dafür Sauerstoff aus der eingeblasenen Luft.'],
  ['Feuchttücher und Bratfett dürfen in die Toilette.', false, 'Sie verstopfen Rohre und Pumpen. Beides gehört in den Restmüll.'],
  ['Durch den Wasserkreislauf gibt es auf der Erde immer weniger Wasser.', false, 'Das Wasser geht nicht verloren. Es wechselt nur Ort und Zustand.'],
  ['Das Wasser aus der Kläranlage ist Trinkwasser.', false, 'Es fließt gereinigt in den Fluss. Trinkwasser wird im Wasserwerk gewonnen und streng kontrolliert.']];
const mischen = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const zuL = (x, y) => [QOX + x * QS, QOY + y * QS];

L.versuch({ id: 'wasserkreislauf', fach: 'physik', bereich: 'Wetter & Klima', icon: '💧', titel: 'Wasserkreislauf: Verdunstung, Wolken, Niederschlag, Grundwasser', jg: '5–8',
  kurz: 'Der große Wasserkreislauf als Landschaft im Schnitt: Verdunstung, Transpiration, Wolkenbildung, Steigungsregen, Schnee, Abfluss, Versickerung, Grundwasser und Quelle. Dazu der Weg des Wassers durch Wasserwerk, Haus und Kläranlage – und ein Quiz.',
  stichworte: 'Wasserkreislauf Verdunstung Kondensation Niederschlag Regen Schnee Wolke Wolkenbildung Wasserdampf Transpiration Versickerung Grundwasser Grundwasserspiegel Grundwasserleiter Quelle Fluss See Meer Steigungsregen Luv Lee Föhn Wasserwerk Brunnen Hochbehälter Wasserturm Trinkwasser Abwasser Kanal Kläranlage Rechen Sandfang Vorklärbecken Belebungsbecken Nachklärbecken Faulturm Bakterien Erdkunde',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    const S = { teil: 'kreis', st: null, beschr: true, dampf: true, pause: false, lupe: true, K: kSim(), gesehen: new Set(),
      quiz: { aktiv: false, modus: 'begriffe', karten: [], fehler: 0, geschafft: new Set(), zieh: null, reihe: mischen(FRAGEN.map((_, i) => i)), i: 0, antwort: null, richtig: 0, falsch: 0 } };
    kWarm(S.K);
    let t = 0, G = { u: 1, ox: 0, oy: 0 }; const cache = {};
    const statisch = (key, W, Hh, fn) => { const d = devicePixelRatio || 1, k = [key, W, Hh, d, L.dunkel()].join('|'); let e = cache[key];
      if (!e || e.k !== k) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * d)); cv.height = Math.max(1, Math.round(Hh * d)); const x = cv.getContext('2d'); x.setTransform(d * G.u, 0, 0, d * G.u, d * G.ox, d * G.oy); fn(x); e = cache[key] = { k, cv }; }
      c.drawImage(e.cv, 0, 0, W, Hh); };
    const liste = () => S.teil === 'stadt' ? ST2 : ST1;
    const zeigeStation = id => { const s = liste().find(q => q[0] === id); if (!s) return; S.st = id; S.gesehen.add(id);
      v.amObjekt(s[2] * G.u + G.ox, (s[3] - 14) * G.u + G.oy, s[4], h('p', { class: 'hint', style: { margin: 0, fontSize: '15px', lineHeight: '1.4' } }, s[5])); v.aktualisiere(); };
    // ---------- Quiz ----------
    const ziele = () => S.quiz.modus === 'anlagen' ? ZIEL_B : ZIEL_A;
    const neuQuiz = () => { const Q = S.quiz; Q.fehler = 0; Q.zieh = null; Q.antwort = null;
      if (Q.modus === 'stimmt') { Q.reihe = mischen(FRAGEN.map((_, i) => i)); Q.i = 0; Q.richtig = 0; Q.falsch = 0; return; }
      Q.karten = mischen(ziele()).map((z, i) => { const x = 255 + (i % 5) * 148 + 69, y = 682 + Math.floor(i / 5) * 40; return { id: z[0], name: z[1], hx: x, hy: y, x, y, fertig: false }; }); };
    const antworte = w => { const Q = S.quiz; if (Q.antwort !== null || Q.i >= FRAGEN.length) return; const f = FRAGEN[Q.reihe[Q.i]]; Q.antwort = w; if (w === f[1]) Q.richtig++; else Q.falsch++; v.aktualisiere(); };
    const weiter = () => { const Q = S.quiz; if (Q.antwort === null) return; Q.i++; Q.antwort = null; if (Q.i >= FRAGEN.length) L.toast(`Fertig: ${Q.richtig} von ${FRAGEN.length} richtig.`, 3500); v.aktualisiere(); };
    const KN = { ja: [395, 470, 200, 64], nein: [655, 470, 200, 64], weiter: [525, 470, 200, 64] };
    const inR = (q, r) => q.x > r[0] && q.x < r[0] + r[2] && q.y > r[1] && q.y < r[1] + r[3];
    v.zeiger(C.cv, {
      down: p => { const q = { x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u };
        if (S.teil === 'quiz') { const Q = S.quiz;
          if (Q.modus === 'stimmt') { if (Q.antwort === null) { if (inR(q, KN.ja)) antworte(true); else if (inR(q, KN.nein)) antworte(false); } else if (inR(q, KN.weiter)) weiter(); return; }
          const k = Q.karten.slice().reverse().find(k => !k.fertig && Math.abs(q.x - k.x) < SW * QS / 2 && Math.abs(q.y - k.y) < SH * QS / 2 + 3);
          if (k) Q.zieh = { k, dx: q.x - k.x, dy: q.y - k.y }; return; }
        const s = liste().find(s => Math.hypot(q.x - s[2], q.y - s[3]) < 22); if (s) zeigeStation(s[0]); },
      move: p => { const Z = S.quiz.zieh; if (!Z) return; const q = { x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u }; Z.k.x = q.x - Z.dx; Z.k.y = q.y - Z.dy; },
      up: () => { const Q = S.quiz, Z = Q.zieh; if (!Z) return; Q.zieh = null; const k = Z.k;
        const ziel = ziele().find(z => { const [sx, sy] = zuL(z[4], z[5]); return Math.abs(k.x - sx) < SW * QS / 2 + 8 && Math.abs(k.y - sy) < SH * QS / 2 + 10; });
        if (ziel && ziel[0] === k.id && !Q.karten.some(o => o.fertig && o.id === ziel[0])) { const [sx, sy] = zuL(ziel[4], ziel[5]); k.x = sx; k.y = sy; k.fertig = true;
          if (Q.karten.every(o => o.fertig)) { Q.geschafft.add(Q.modus); L.toast(`✔ Alles richtig zugeordnet! Fehlversuche: ${Q.fehler}`, 3500); } }
        else { if (ziel) { Q.fehler++; L.toast('✖ „' + k.name + '“ passt dort nicht – versuch es noch einmal.'); } k.x = k.hx; k.y = k.hy; }
        v.aktualisiere(); } });
    const quizZeichnen = (dk, F, Fm) => { const Q = S.quiz;
      if (Q.modus === 'stimmt') { const W = C.w, Hh = C.h; statisch('land', W, Hh, k => landStatisch(k, dk)); c.save(); c.translate(G.ox, G.oy); c.scale(G.u, G.u); landDyn(c, { ...S, beschr: false }, t);
        c.fillStyle = dk ? 'rgba(10,15,25,.55)' : 'rgba(255,255,255,.45)'; c.fillRect(0, 0, B, HO);
        c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 16; c.fillStyle = dk ? '#1e293b' : '#ffffff'; L.rr(c, 300, 200, 650, 360, 18); c.fill(); c.restore(); c.strokeStyle = dk ? '#64748b' : '#94a3b8'; c.lineWidth = 1.5; L.rr(c, 300, 200, 650, 360, 18); c.stroke();
        txt(c, 'Stimmt das?', 330, 240, '700 22px Segoe UI', F); txt(c, `Aussage ${Math.min(Q.i + 1, FRAGEN.length)} von ${FRAGEN.length}   ·   richtig: ${Q.richtig}   ·   falsch: ${Q.falsch}`, 330, 266, '15px Segoe UI', Fm);
        if (Q.i >= FRAGEN.length) { txt(c, `Geschafft: ${Q.richtig} von ${FRAGEN.length} Aussagen richtig beurteilt.`, 330, 330, '700 22px Segoe UI', F); txt(c, '„↺ Neu mischen“ startet eine neue Runde.', 330, 370, '17px Segoe UI', Fm); c.restore(); return; }
        const f = FRAGEN[Q.reihe[Q.i]]; c.font = '700 26px Segoe UI'; umbruch(c, '„' + f[0] + '“', 590).forEach((z, i) => txt(c, z, 330, 318 + i * 34, '700 26px Segoe UI', F));
        const knopf = (r, t2, farbe) => { c.fillStyle = farbe; L.rr(c, ...r, 14); c.fill(); txt(c, t2, r[0] + r[2] / 2, r[1] + 41, '700 22px Segoe UI', '#fff', 'center'); };
        if (Q.antwort === null) { knopf(KN.ja, '✔ Stimmt', '#15803d'); knopf(KN.nein, '✘ Stimmt nicht', '#b91c1c'); }
        else { const ok = Q.antwort === f[1]; txt(c, (ok ? '✔ Richtig! ' : '✘ Leider falsch. ') + (f[1] ? 'Die Aussage stimmt.' : 'Die Aussage stimmt nicht.'), 330, 402, '700 18px Segoe UI', ok ? '#16a34a' : '#dc2626');
          c.font = '16px Segoe UI'; umbruch(c, f[2], 590).forEach((z, i) => txt(c, z, 330, 428 + i * 21, '16px Segoe UI', F)); knopf(KN.weiter, 'Weiter ›', '#2563eb'); }
        c.restore(); return; }
      const W = C.w, Hh = C.h, stadt = Q.modus === 'anlagen';
      statisch(stadt ? 'stadt-q' : 'land-q', W, Hh, k => { k.save(); k.beginPath(); k.rect(QOX, QOY, B * QS, HO * QS); k.clip(); k.translate(QOX, QOY); k.scale(QS, QS); (stadt ? stadtStatisch : landStatisch)(k, dk); k.restore(); });
      c.save(); c.translate(G.ox, G.oy); c.scale(G.u, G.u);
      c.save(); c.beginPath(); c.rect(QOX, QOY, B * QS, HO * QS); c.clip(); c.translate(QOX, QOY); c.scale(QS, QS); if (stadt) stadtDyn(c, S, t); else landDyn(c, { ...S, beschr: false }, t); c.restore();
      // Zielfelder mit Hinweislinie
      for (const z of ziele()) { const [ax, ay] = zuL(z[2], z[3]), [sx, sy] = zuL(z[4], z[5]), w = SW * QS, hh = SH * QS, voll = Q.karten.some(k => k.fertig && k.id === z[0]);
        c.strokeStyle = dk ? 'rgba(255,255,255,.85)' : 'rgba(20,30,45,.85)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ax, ay); c.stroke(); c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(ax, ay, 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.stroke();
        if (!voll) { c.fillStyle = dk ? 'rgba(15,23,42,.8)' : 'rgba(255,255,255,.82)'; L.rr(c, sx - w / 2, sy - hh / 2, w, hh, 7); c.fill(); c.save(); c.setLineDash([5, 4]); c.strokeStyle = '#f59e0b'; c.lineWidth = 2; c.stroke(); c.restore(); txt(c, '?', sx, sy + 5, '700 15px Segoe UI', '#f59e0b', 'center'); } }
      // Ablage
      const fertig = Q.karten.filter(k => k.fertig).length; c.fillStyle = dk ? 'rgba(17,24,39,.92)' : 'rgba(241,245,249,.95)'; L.rr(c, 240, 636, 770, 130, 12); c.fill();
      txt(c, (stadt ? 'Benenne die Anlagen: ' : 'Ordne die Begriffe zu: ') + 'Ziehe jede Karte auf das passende Feld.', 255, 654, '700 15px Segoe UI', F);
      txt(c, `${fertig} von ${Q.karten.length} richtig · Fehlversuche: ${Q.fehler}`, 995, 654, '600 14px Segoe UI', Fm, 'right');
      const karten = Q.karten.slice().sort((a, b) => (a === (Q.zieh && Q.zieh.k)) - (b === (Q.zieh && Q.zieh.k)));
      for (const k of karten) { const w = SW * QS, hh = SH * QS; c.save(); if (Q.zieh && Q.zieh.k === k) { c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 12; c.shadowOffsetY = 4; }
        c.fillStyle = k.fertig ? '#16a34a' : (dk ? '#334155' : '#ffffff'); L.rr(c, k.x - w / 2, k.y - hh / 2, w, hh, 7); c.fill(); c.restore();
        c.strokeStyle = k.fertig ? '#0f6e33' : '#2563eb'; c.lineWidth = 2; L.rr(c, k.x - w / 2, k.y - hh / 2, w, hh, 7); c.stroke();
        txt(c, k.name, k.x, k.y + 4.5, '700 13px Segoe UI', k.fertig ? '#fff' : F, 'center'); }
      c.restore(); };
    // ---------- Zeichnen ----------
    v.loop(dt => { t += dt; const W = C.w, Hh = C.h, dk = L.dunkel(); DK = dk; c.clearRect(0, 0, W, Hh); const u = Math.min(W / B, Hh / HO); G = { u, ox: (W - B * u) / 2, oy: (Hh - HO * u) / 2 };
      const F = L.farbe('text') || (dk ? '#e8eef6' : '#1c2533'), Fm = L.farbe('muted') || '#64748b';
      if (!S.pause) kSchritt(S.K, Math.min(dt, .05));
      if (S.teil === 'quiz') { quizZeichnen(dk, F, Fm); return; }
      const stadt = S.teil === 'stadt';
      statisch(stadt ? 'stadt' : 'land', W, Hh, k => (stadt ? stadtStatisch : landStatisch)(k, dk));
      c.save(); c.translate(G.ox, G.oy); c.scale(u, u);
      const tz = S.pause ? 0 : t; if (stadt) stadtDyn(c, S, tz); else landDyn(c, S, tz);
      if (!stadt) { schild(c, 'Großer Wasserkreislauf – Nummern antippen', 150, 22, { f: '700 15px Segoe UI', h: 26 }); }
      // Stationen
      for (const s of liste()) { const [id, nr, x, y, name, , ber] = s, an = S.st === id, farbe = ber === 'b' ? ['#d97706', '#92400e'] : ['#3b82f6', '#1e40af'];
        if (an) { const pr = 18 + 4 * Math.sin(t * 5); c.strokeStyle = '#facc15'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, pr, 0, 7); c.stroke(); }
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 1.5, y + 2, 14, 0, 7); c.fill(); void farbe;
        L.mal.nummer(c, nr, x, y, { r: 13, aktiv: an, farbe: ber === 'b' ? '#d97706' : undefined }); /* Labor-Look: Nummernmarke in Physikfarbe (Stationen der Abwasserreinigung wie bisher bernsteinfarben) */
        const li = x > (S.teil === 'stadt' ? 1040 : 1100); if (S.beschr || an) schild(c, name, li ? x - 18 : x + 18, y, { f: '600 12px Segoe UI', h: 19, al: li ? 'right' : 'left', rand: an ? '#facc15' : null }); }
      c.restore(); });
    // ---------- Regler ----------
    const reg = h('div', {});
    const kn = (t2, fn, an) => h('button', { class: 'knopf' + (an ? ' prim' : ''), style: { minHeight: '40px', fontSize: '14px', padding: '4px 10px' }, onclick: () => { fn(); v.aktualisiere(); } }, t2);
    const stKnoepfe = l => h('div', { class: 'reihe' }, ...l.map(s => kn(s[1] + ' ' + s[4], () => { zeigeStation(s[0]); zeigeReg(); }, S.st === s[0])));
    const zeigeReg = () => { reg.innerHTML = '';
      if (S.teil === 'kreis') reg.append(v.titel('Stationen'), stKnoepfe(ST1), v.titel('Anzeige'),
        v.wahl([['an', '🏷 Beschriftungen an'], ['aus', 'aus']], S.beschr ? 'an' : 'aus', w => { S.beschr = w === 'an'; }),
        v.wahl([['an', '💨 Wasserdampf zeigen'], ['aus', 'ausblenden']], S.dampf ? 'an' : 'aus', w => { S.dampf = w === 'an'; }),
        v.wahl([['lauf', '▶ Animation'], ['pause', '⏸ Pause']], S.pause ? 'pause' : 'lauf', w => { S.pause = w === 'pause'; }),
        v.text('Wasserdampf ist ein unsichtbares Gas – die hellen Punkte zeigen nur, wohin er steigt. Blaue Punkte im Boden: Sickerwasser und Grundwasser. Höhen und Entfernungen sind stark überhöht.'));
      else if (S.teil === 'stadt') reg.append(v.titel('Trinkwasser'), stKnoepfe(ST2.filter(s => s[6] === 'a')), v.titel('Abwasser'), stKnoepfe(ST2.filter(s => s[6] === 'b')), v.titel('Anzeige'),
        v.wahl([['an', '🏷 Beschriftungen an'], ['aus', 'aus']], S.beschr ? 'an' : 'aus', w => { S.beschr = w === 'an'; }),
        v.wahl([['an', '🔬 Lupe Belebtschlamm'], ['aus', 'aus']], S.lupe ? 'an' : 'aus', w => { S.lupe = w === 'an'; }),
        v.text('Blaue Leitungen: Trinkwasser. Graue Leitungen und braunes Wasser: Abwasser. Die Kläranlage reinigt in drei Stufen: mechanisch (Rechen, Sandfang, Vorklärbecken), biologisch (Belebungs- und Nachklärbecken) und chemisch (Phosphatfällung). Den Hausanschluss mit Strom und Gas zeigt der Versuch „Elektroinstallation im Haus“.'));
      else { const Q = S.quiz; reg.append(v.titel('Quiz'), v.wahl([['begriffe', '🧩 Begriffe zuordnen'], ['anlagen', '🏭 Anlagen benennen'], ['stimmt', '✔✘ Stimmt das?']], Q.modus, w => { Q.modus = w; neuQuiz(); zeigeReg(); }),
        h('div', { class: 'reihe' }, v.knopf('↺ Neu mischen', () => { neuQuiz(); })));
        if (Q.modus === 'stimmt') reg.append(h('div', { class: 'reihe' }, v.knopf('✔ Stimmt', () => antworte(true)), v.knopf('✘ Stimmt nicht', () => antworte(false)), v.knopf('Weiter ›', weiter, 'prim')));
        reg.append(v.text(Q.modus === 'stimmt' ? 'Lies die Aussage und entscheide. Danach erscheint die Begründung.' : 'Ziehe die Karten mit dem Finger auf die Felder mit „?“. Falsche Karten springen zurück.')); } };
    v.regler.append(v.titel('Teil'), v.wahl([['kreis', '🌍 Wasserkreislauf'], ['stadt', '🏙 Wasser für die Stadt'], ['quiz', '❓ Quiz']], S.teil, w => { S.teil = w; S.st = null; S.quiz.aktiv = w === 'quiz'; if (w === 'quiz' && !S.quiz.karten.length) neuQuiz(); v.amObjektZu(); zeigeReg(); }), reg);
    zeigeReg();
    const ges = (...ids) => ids.every(i => S.gesehen.has(i));
    v.schritte([
      { text: 'Starte am <b>Meer</b>: Tippe auf <b>Sonne</b>, <b>Verdunstung</b> und <b>Kondensation</b>. Warum entstehen Wolken erst in der Höhe?', pruef: () => ges('sonne', 'verdunstung', 'kondensation') },
      { text: 'Verfolge eine Wolke mit dem <b>Wind</b> zum Gebirge. Tippe auf <b>Steigungsregen</b>, <b>Schnee und Eis</b> und <b>Lee-Seite</b>. Wo fällt Schnee, wo Regen – und warum ist es hinter dem Berg trocken?', pruef: () => ges('steigung', 'schnee', 'lee'), tipp: 'Schau auf die Höhenskala links: Über der 0-°C-Grenze schneit es.' },
      { text: 'Was passiert mit dem Regen am Boden? Tippe auf <b>Oberflächenabfluss</b>, <b>Versickerung</b>, <b>Grundwasser</b> und <b>Quelle</b>.', pruef: () => ges('abfluss', 'versickerung', 'grundwasser', 'quelle') },
      { text: 'Teil <b>Wasser für die Stadt</b>: Verfolge das Trinkwasser vom <b>Brunnen</b> über <b>Belüftung</b> und <b>Filter</b> zum <b>Hochbehälter</b>. Warum liegt er so hoch?', pruef: () => ges('brunnen', 'belueftung', 'filter', 'hochbehaelter') },
      { text: 'Verfolge das Abwasser durch die <b>Kläranlage</b>: Rechen, Sandfang, Vorklärbecken, Belebungsbecken, Nachklärbecken. Welche Stufen sind mechanisch, welche biologisch?', pruef: () => ges('rechen', 'sandfang', 'vorklaer', 'belebung', 'nachklaer') },
      { text: '<b>Quiz:</b> Ordne die Begriffe im Wasserkreislauf richtig zu.', pruef: () => S.quiz.geschafft.has('begriffe') },
      { text: '<b>Quiz:</b> Benenne die Anlagen von Wasserwerk und Kläranlage.', pruef: () => S.quiz.geschafft.has('anlagen') },
      { text: '<b>Stimmt das?</b> Beurteile mindestens 8 Aussagen richtig.', pruef: () => S.quiz.richtig >= 8 }]);
    v.live = true;
    v.auswertung(() => {
      if (S.teil === 'stadt') return [v.tabelle(['Stufe', 'Was passiert?', 'Art'], [
          ['Rechen', 'grobe Stoffe zurückhalten', 'mechanisch'], ['Sandfang', 'Sand und Kies setzen sich ab, Fett schwimmt auf', 'mechanisch'], ['Vorklärbecken', 'Schwebstoffe sinken als Schlamm ab', 'mechanisch'],
          ['Belebungsbecken', 'Bakterien bauen gelöste Stoffe ab (mit Sauerstoff); Phosphatfällung', 'biologisch / chemisch'], ['Nachklärbecken', 'Bakterienflocken sinken ab, klares Wasser läuft ab', 'biologisch'], ['Faulturm', 'Schlamm wird ohne Sauerstoff zersetzt → Biogas', 'Schlammbehandlung']]),
        v.merke('Trinkwasser:', 'Grundwasser wird aus Brunnen gefördert, im Wasserwerk belüftet und gefiltert, im Hochbehälter gespeichert und fließt mit Druck durch das Leitungsnetz in die Häuser. Trinkwasser ist eines der am strengsten kontrollierten Lebensmittel.'),
        v.merke('Abwasser:', 'Abwasser fließt durch den Kanal zur Kläranlage. Sie reinigt mechanisch, biologisch und chemisch. Das gereinigte Wasser fließt in den Fluss und damit zurück in den Wasserkreislauf.'),
        v.merke('Umwelt:', 'In die Toilette gehören nur Toilettenpapier und Ausscheidungen. Feuchttücher, Watte, Fett und Essensreste kommen in den Müll, alte Medikamente zur Apotheke oder Schadstoffsammlung – manche Stoffe kann auch die Kläranlage nicht entfernen. Wasser sparen: duschen statt baden, Wasser beim Zähneputzen abdrehen.')];
      if (S.teil === 'quiz') { const Q = S.quiz; return [v.tabelle(['Aufgabe', 'Ergebnis'], [['Begriffe zuordnen', Q.geschafft.has('begriffe') ? '✔ geschafft' : 'offen'], ['Anlagen benennen', Q.geschafft.has('anlagen') ? '✔ geschafft' : 'offen'], ['Stimmt das?', `${Q.richtig} richtig, ${Q.falsch} falsch`]]),
        v.merke('Merke:', 'Verdunsten: flüssig → gasförmig. Kondensieren: gasförmig → flüssig. Gefrieren: flüssig → fest. Schmelzen: fest → flüssig. Im Wasserkreislauf kommen alle diese Zustandsänderungen vor.')]; }
      return [v.tabelle(['Vorgang', 'Zustandsänderung', 'Wo?'], [
          ['Verdunstung', 'flüssig → gasförmig (Wasserdampf)', 'Meer, See, Fluss, Boden'], ['Transpiration', 'flüssig → gasförmig', 'Blätter der Pflanzen'], ['Kondensation', 'gasförmig → flüssig (Tröpfchen)', 'Wolken in der Höhe'],
          ['Niederschlag', 'fällt als Regen (flüssig) oder Schnee (fest)', 'aus den Wolken, viel am Gebirge'], ['Schmelzen', 'fest → flüssig', 'Schnee und Eis im Frühjahr'], ['Versickerung / Abfluss', 'bleibt flüssig', 'Boden, Grundwasser, Bäche, Flüsse']]),
        v.merke('Wasserkreislauf:', 'Die Sonne lässt Wasser verdunsten. Der Wasserdampf steigt auf, kühlt ab und kondensiert zu Wolken. Der Wind trägt die Wolken über das Land, dort fällt Niederschlag. Das Wasser fließt oberirdisch ab oder versickert ins Grundwasser und gelangt über Flüsse zurück ins Meer. Dabei geht kein Wasser verloren.'),
        v.merke('Grundwasser:', 'Grundwasser füllt die Poren im Grundwasserleiter (Sand, Kies). Darunter liegt eine dichte Schicht (Ton). Die Oberfläche des Grundwassers heißt Grundwasserspiegel. Wo er die Oberfläche schneidet, entspringt eine Quelle.'),
        v.merke('Gut zu wissen:', 'Mit der Höhe sinkt die Temperatur im Mittel um etwa 0,65 °C je 100 m. Darum liegt auf hohen Bergen Schnee, während es unten regnet. Auf der Luv-Seite der Gebirge regnet es viel, auf der Lee-Seite ist es trockener.')]; });
    v.intern = { S, zustand: () => ({ teil: S.teil, st: S.st, gesehen: [...S.gesehen], wolken: S.K.wolken.length, regen: S.K.regen.length, dampf: S.K.dampf.length, gw: S.K.gwp.length, quiz: { modus: S.quiz.modus, fertig: S.quiz.karten.filter(k => k.fertig).length, fehler: S.quiz.fehler, richtig: S.quiz.richtig } }),
      setze: o => { if (o.teil) { S.teil = o.teil; S.quiz.aktiv = o.teil === 'quiz'; if (o.teil === 'quiz' && !S.quiz.karten.length) neuQuiz(); }
        if (o.modus) { S.quiz.modus = o.modus; neuQuiz(); } if (o.beschr != null) S.beschr = !!o.beschr; if (o.lupe != null) S.lupe = !!o.lupe;
        if (o.loesen) { const Q = S.quiz; Q.karten.slice(0, o.loesen).forEach(k => { const z = ziele().find(z => z[0] === k.id), [sx, sy] = zuL(z[4], z[5]); k.x = sx; k.y = sy; k.fertig = true; }); }
        if (o.antwort != null) antworte(!!o.antwort);
        zeigeReg(); if (o.station) zeigeStation(o.station); },
      ziehe: (id, ox = 0, oy = 0) => { const Q = S.quiz, k = Q.karten.find(k => k.id === id), z = ziele().find(z => z[0] === id); if (!k || !z) return; const [sx, sy] = zuL(z[4], z[5]); Q.zieh = { k, dx: 0, dy: 0 }; k.x = sx + ox; k.y = sy + oy; } };
  }
});
})();
