// Digitales Labor – Vom Kraftwerk zur Steckdose (Physik/Technik, Energie und Elektrizität, Jg. 8–10). Eigene Umsetzung.
// Teil 1: Kraftwerkstypen schematisch im Schnitt mit animiertem Stoff- und Energiefluss: Kohlekraftwerk, Gaskraftwerk (GuD),
// Kernkraftwerk (Druckwasserreaktor), Speicherwasserkraftwerk, Windkraftanlage, Photovoltaik. Je Typ Energieumwandlungskette und
// Energieflussdiagramm (Sankey). Alle Wirkungsgrade sind gerundete Richtwerte (Bestpunkt, netto), keine Messwerte einzelner Anlagen.
// Teil 2: Transformator als idealer Trafo (U2 : U1 = N2 : N1, I2 : I1 = N1 : N2, P1 = P2) und Leitungsverluste P_V = I² · R
// im vereinfachten Modell (eine Leitung mit R = 5 Ω, Wirkleistung 10 MW, ohne Drehstrom-Faktor).
// Teil 3: Stromnetz von der Erzeugung über Höchst-, Hoch-, Mittel- und Niederspannung bis zum Hausanschluss
// (die Hausinstallation selbst ist ein eigener Versuch). Kein Bezug zu fremden Bildvorlagen.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const BW = 1250, BH = 770;
let c = null, T = 0;
const dk = () => L.dunkel();
const zuf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const vl = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rgr = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rr = (x, y, w, hh, r) => L.rr(c, x, y, w, hh, r);
const pfad = p => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
const linie = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const fnt = (px, fett) => `${fett ? '700 ' : ''}${px}px "Segoe UI", system-ui, sans-serif`;
const txt = (s, x, y, o = {}) => { c.font = fnt(o.px || 13, o.fett); c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic';
  if (o.halo) { c.lineJoin = 'round'; c.strokeStyle = dk() ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.strokeText(s, x, y); }
  c.fillStyle = o.farbe || L.farbe('text'); c.fillText(s, x, y); };
// Beschriftung mit Hinweislinie (zx, zy = Zielpunkt am Bauteil); mehrere Zeilen mit \n
const etikett = (s, x, y, zx, zy, o = {}) => { const al = o.al || 'left', zl = s.split('\n'), px = o.px || 12.5, lh = px * 1.2;
  if (zx != null) { const sx = al === 'left' ? x - 3 : al === 'right' ? x + 3 : x, sy = al === 'center' ? (zy > y ? y + (zl.length - 1) * lh + 4 : y - px - 1) : y - px * .35;
    c.strokeStyle = dk() ? 'rgba(226,232,240,.8)' : 'rgba(30,41,59,.72)'; c.lineWidth = 1; linie(sx, sy, zx, zy); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(zx, zy, 2, 0, 7); c.fill(); }
  zl.forEach((s2, i) => txt(s2, x, y + i * lh, { px, al, halo: 1, fett: o.fett && i === 0, farbe: o.farbe })); };
const umbruch = (s, x, y, bw, lh, o = {}) => { c.font = fnt(o.px || 14, o.fett); let zz = '', n = 0;
  for (const w of s.split(' ')) { const t2 = zz ? zz + ' ' + w : w; if (c.measureText(t2).width > bw && zz) { txt(zz, x, y + n * lh, o); n++; zz = w; } else zz = t2; }
  if (zz) { txt(zz, x, y + n * lh, o); n++; } return y + n * lh; };
const karte = (x, y, w, hh, titel) => { c.save(); c.shadowColor = 'rgba(0,0,0,.16)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = L.farbe('surface'); rr(x, y, w, hh, 12); c.fill(); c.restore();
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; rr(x, y, w, hh, 12); c.stroke(); if (titel) txt(titel, x + 16, y + 24, { px: 16, fett: 1 }); };
const bildfeld = (x, y, w, hh, fn) => { karte(x, y, w, hh); c.save(); rr(x, y, w, hh, 12); c.clip(); fn(); c.restore(); c.strokeStyle = L.farbe('line'); c.lineWidth = 1; rr(x, y, w, hh, 12); c.stroke(); };

// ---------- Leitungen mit animiertem Stofffluss ----------
const ROHR = { dampf: ['#b91c1c', '#fecaca'], abdampf: ['#be185d', '#fbcfe8'], wasser: ['#1d4ed8', '#bfdbfe'], warm: ['#c2410c', '#fed7aa'], kalt: ['#0369a1', '#bae6fd'],
  rauch: ['#57534e', '#d6d3d1'], abgas: ['#7c2d12', '#fdba74'], gas: ['#ca8a04', '#fef9c3'], kohle: ['#292524', '#a8a29e'], strom: ['#1f2937', '#facc15'], primaer: ['#c2410c', '#fde68a'], primkalt: ['#9a3412', '#fed7aa'], luft: ['#64748b', '#f1f5f9'] };
const rohr = (p, b, art, tempo = 30, an = true) => { const [f, hl] = ROHR[art]; c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; pfad(p);
  c.strokeStyle = 'rgba(18,22,30,.85)'; c.lineWidth = b + 2.4; c.stroke(); c.strokeStyle = f; c.lineWidth = b; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = Math.max(1, b * .3); c.stroke();
  if (an) { c.setLineDash([b * .9 + 3, b * 1.4 + 6]); c.lineDashOffset = -T * tempo; c.strokeStyle = hl; c.lineWidth = Math.max(1.3, b * .42); c.stroke(); } c.restore(); };
const pfeilSpitze = (x, y, w, gr, farbe) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = farbe; c.beginPath(); c.moveTo(gr, 0); c.lineTo(-gr * .7, -gr * .6); c.lineTo(-gr * .7, gr * .6); c.closePath(); c.fill(); c.restore(); };
// Schnittfläche Beton (Schraffur nach Zeichnungsnorm angedeutet)
const schnitt = (x, y, w, hh, art = 'beton') => { c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
  c.fillStyle = art === 'fels' ? (dk() ? '#4a4540' : '#a39a8e') : art === 'mauer' ? (dk() ? '#6b4a3a' : '#c58b6b') : (dk() ? '#585d66' : '#cbc8c1'); c.fillRect(x, y, w, hh);
  c.strokeStyle = dk() ? 'rgba(0,0,0,.45)' : 'rgba(40,40,40,.42)'; c.lineWidth = .8;
  for (let s = -hh; s < w; s += 6) linie(x + s, y + hh, x + s + hh, y);
  if (art === 'beton') { const r = zuf(Math.round(x * 7 + y)); c.fillStyle = 'rgba(40,40,40,.35)'; for (let i = 0; i < w * hh / 40; i++) c.fillRect(x + r() * w, y + r() * hh, 1.3, 1.3); }
  c.restore(); c.strokeStyle = 'rgba(25,25,25,.7)'; c.lineWidth = 1; c.strokeRect(x, y, w, hh); };
const himmel = (x, y, w, hh) => { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#0f1a2b', '#1c2f49', '#2b4262'] : ['#78acd9', '#b2d2ee', '#e1edf6']); c.fillRect(x, y, w, hh); };
const huegel = (x, w, gy, hoch, seed, farbe) => { const r = zuf(seed); const a = r() * 6, b = r() * 6; c.beginPath(); c.moveTo(x, gy);
  for (let xx = x; xx <= x + w; xx += 8) c.lineTo(xx, gy - hoch * (.55 + .25 * Math.sin(xx * .011 + a) + .2 * Math.sin(xx * .027 + b)));
  c.lineTo(x + w, gy); c.closePath(); c.fillStyle = farbe; c.fill(); };
const erde = (x, y, w, hh, gras = true) => { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#3d3126', '#2a2119'] : ['#9b7c59', '#7b6146']); c.fillRect(x, y, w, hh);
  const r = zuf(Math.round(x + y * 3)); for (let i = 0; i < w * hh / 70; i++) { c.fillStyle = r() < .5 ? 'rgba(50,32,18,.3)' : 'rgba(255,240,215,.16)'; c.fillRect(x + r() * w, y + r() * hh, 1.6, 1.3); }
  if (gras) { c.fillStyle = vl(0, y - 3, 0, y + 5, dk() ? ['#35552a', '#22381b'] : ['#6c9a43', '#46712b']); c.fillRect(x, y - 3, w, 7); } };
const hintergrund = gy => { himmel(10, 10, 810, gy - 10); huegel(10, 810, gy, 60, 3, dk() ? '#22344a' : '#b7cbd9'); huegel(10, 810, gy, 30, 9, dk() ? '#253b2c' : '#9fbf8c'); erde(10, gy, 810, 560 - gy); };

// ---------- Maschinenteile ----------
// Welle (liegend), Linien parallel zur Achse wandern beim Drehen über die Oberfläche
const welle = (x0, x1, ay, r, ph, n = 6, kupfer = false) => { c.fillStyle = M.metall(c, x0, ay - r, x1 - x0, 2 * r, true, kupfer ? 'kupfer' : 'stahl'); c.fillRect(x0, ay - r, x1 - x0, 2 * r);
  c.save(); c.beginPath(); c.rect(x0, ay - r, x1 - x0, 2 * r); c.clip();
  for (let k = 0; k < n; k++) { const a = ph + k * 2 * Math.PI / n, co = Math.cos(a); if (co <= 0) continue; const y = ay - r * Math.sin(a);
    c.strokeStyle = `rgba(25,30,40,${(.38 * co).toFixed(2)})`; c.lineWidth = Math.max(1, r * .16); linie(x0, y, x1, y); }
  c.restore(); c.strokeStyle = 'rgba(20,25,32,.6)'; c.lineWidth = .8; c.strokeRect(x0, ay - r, x1 - x0, 2 * r); };
// Turbinen-/Verdichterabschnitt im Längsschnitt: Gehäuse, aufgeschnittener Strömungskanal, Leit- und Laufschaufelreihen
const schaufelteil = (x, l, r1, r2, ay, ph, o = {}) => { const ra = r1 + 6, rb = r2 + 6, rm = Math.max(ra, rb), rn = o.nabe || 6;
  pfad([x, ay - ra, x + l, ay - rb, x + l, ay + rb, x, ay + ra]); c.closePath(); c.fillStyle = vl(0, ay - rm, 0, ay + rm, o.gehaeuse || ['#2f3640', '#8e98a4', '#e1e6ec', '#848e9a', '#262c35']); c.fill(); c.strokeStyle = '#161b22'; c.lineWidth = 1.2; c.stroke();
  pfad([x + 2, ay - r1, x + l - 2, ay - r2, x + l - 2, ay + r2, x + 2, ay + r1]); c.closePath(); c.fillStyle = o.innen || '#191e25'; c.fill();
  if (o.glut) { c.save(); c.clip(); c.fillStyle = vl(x, 0, x + l, 0, o.glut); c.fillRect(x, ay - rm, l, 2 * rm); c.restore(); }
  welle(x + 1, x + l - 1, ay, rn, ph, 6);
  const n = Math.max(3, Math.round(l / 6.5));
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, bx = x + 2 + f * (l - 4), r = r1 + (r2 - r1) * f - 1, lauf = i % 2 === 1;
    const g = lauf ? Math.round(160 + 75 * (.5 + .5 * Math.sin(ph * 4 + i * 2.1))) : 105;
    c.fillStyle = `rgb(${g},${g + 5},${g + 12})`;
    if (lauf) { c.fillRect(bx - 1.5, ay - r + 1.5, 3, r - rn - 1.5); c.fillRect(bx - 1.5, ay + rn, 3, r - rn - 1.5); }
    else { c.fillRect(bx - 1.5, ay - r, 3, r - rn - 2); c.fillRect(bx - 1.5, ay + rn + 2, 3, r - rn - 2); } }
  c.strokeStyle = '#11151b'; c.lineWidth = 2; linie(x, ay - ra - 1, x, ay + ra + 1); };
const dampfturbine = (x0, ay, ph) => { schaufelteil(x0, 40, 17, 23, ay, ph); schaufelteil(x0 + 43, 44, 26, 33, ay, ph); schaufelteil(x0 + 90, 62, 36, 43, ay, ph);
  [['HD', x0 + 20, ay - 26], ['MD', x0 + 65, ay - 42], ['ND', x0 + 121, ay - 52]].forEach(([s, x, y]) => txt(s, x, y, { px: 10, al: 'center', fett: 1, halo: 1 })); };
// Generator (liegend) im Teilschnitt: Gehäuse, Ständer-Blechpaket mit Wicklung und Wickelköpfen, Läufer mit Erregerwicklung
const generatorH = (x, ay, l, r, ph) => {
  rr(x, ay - r, l, 2 * r, r * .3); c.fillStyle = vl(0, ay - r, 0, ay + r, ['#34404b', '#8693a0', '#d5dce3', '#76828e', '#27303a']); c.fill(); c.strokeStyle = '#151a20'; c.lineWidth = 1.2; c.stroke();
  const ix = x + 6, iw = l - 12, ri = r - 5, rs = r * .46;
  c.fillStyle = '#12161b'; c.fillRect(ix, ay - ri, iw, 2 * ri);
  for (const s of [-1, 1]) { const y0 = s < 0 ? ay - ri : ay + rs + 3, hh = ri - rs - 3;
    c.fillStyle = '#4f5964'; c.fillRect(ix + 9, y0, iw - 18, hh); c.strokeStyle = 'rgba(205,214,224,.4)'; c.lineWidth = .6; for (let xx = ix + 10; xx < ix + iw - 9; xx += 2) linie(xx, y0, xx, y0 + hh);
    const yk = s < 0 ? ay - rs - 6 : ay + rs + 3; c.fillStyle = vl(0, yk, 0, yk + 3, ['#f5c08a', '#b45309']); c.fillRect(ix + 3, yk, iw - 6, 3);
    c.fillStyle = vl(ix, 0, ix + 9, 0, ['#7c2d12', '#d97706', '#fbbf77']); rr(ix + 1, s < 0 ? yk - hh * .45 : yk, 8, hh * .45 + 3, 3); c.fill();
    c.fillStyle = vl(ix + iw - 9, 0, ix + iw, 0, ['#fbbf77', '#d97706', '#7c2d12']); rr(ix + iw - 9, s < 0 ? yk - hh * .45 : yk, 8, hh * .45 + 3, 3); c.fill(); }
  c.save(); c.beginPath(); c.rect(ix + 12, ay - rs, iw - 24, 2 * rs); c.clip(); welle(ix + 12, ix + iw - 12, ay, rs, ph, 8);
  for (let k = 0; k < 8; k++) { const a = ph + k * Math.PI / 4 + .2, co = Math.cos(a); if (co <= 0) continue; c.strokeStyle = `rgba(217,119,6,${(.85 * co).toFixed(2)})`; c.lineWidth = 2.2; linie(ix + 12, ay - rs * Math.sin(a), ix + iw - 12, ay - rs * Math.sin(a)); }
  c.restore();
  c.strokeStyle = 'rgba(230,236,242,.55)'; c.lineWidth = 1; c.strokeRect(ix, ay - ri, iw, 2 * ri); };
const lager = (x, ay, r) => { c.fillStyle = vl(x - 5, 0, x + 5, 0, ['#2b323b', '#7d8792', '#2b323b']); rr(x - 5, ay - r, 10, 2 * r, 2); c.fill(); };
// Porzellan-Durchführung mit Schirmen
const durchf = (x, yb, hgt, b) => { c.fillStyle = '#6b7280'; c.fillRect(x - b * .8, yb - b * .5, b * 1.6, b * .5);
  const g = vl(x - b / 2, 0, x + b / 2, 0, ['#3f1c0c', '#9a4b22', '#d68c5c', '#8b4513', '#3a1a0b']);
  c.fillStyle = g; c.beginPath(); c.moveTo(x - b * .42, yb - b * .5); c.lineTo(x - b * .3, yb - hgt); c.lineTo(x + b * .3, yb - hgt); c.lineTo(x + b * .42, yb - b * .5); c.fill();
  for (let yy = yb - b * .9; yy > yb - hgt + b * .4; yy -= Math.max(1.8, b * .5)) { const f = 1 - (yb - yy) / hgt * .25; c.fillStyle = g; c.beginPath(); c.ellipse(x, yy, b * .78 * f, Math.max(.8, b * .17), 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .5; c.stroke(); }
  c.fillStyle = M.metall(c, x - b * .35, 0, b * .7, 0); c.fillRect(x - b * .35, yb - hgt - b * .5, b * .7, b * .6); };
// Großtransformator (Ölkessel, Radiatoren, Ausdehnungsgefäß, Ober- und Unterspannungsdurchführungen); liefert die Anschlusspunkte
const trafoGross = (x, gy, s, o = {}) => { const w = 64 * s, hh = 40 * s, x0 = x - w / 2, yb = gy - 6 * s, y0 = yb - hh;
  c.fillStyle = dk() ? '#4b5058' : '#b5b1a8'; c.fillRect(x0 - 13 * s, yb, w + 26 * s, 6 * s); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 13 * s, yb, w + 26 * s, 1.2 * s);
  for (const sx of [x0 - 12 * s, x0 + w + 1.5 * s]) { for (let i = 0; i < 5; i++) { c.fillStyle = vl(sx + i * 2.1 * s, 0, sx + i * 2.1 * s + 1.7 * s, 0, ['#55605a', '#b3bdb7', '#4f5953']); c.fillRect(sx + i * 2.1 * s, y0 + 5 * s, 1.7 * s, hh - 10 * s); }
    c.fillStyle = '#48514c'; c.fillRect(sx - .5 * s, y0 + 4 * s, 11 * s, 1.6 * s); c.fillRect(sx - .5 * s, yb - 6.5 * s, 11 * s, 1.6 * s); }
  rr(x0, y0, w, hh, 2 * s); c.fillStyle = vl(x0, 0, x0 + w, 0, ['#525d57', '#a3ada7', '#c6cfc9', '#87918b', '#48524c']); c.fill(); c.strokeStyle = '#2b312e'; c.lineWidth = 1; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.18)'; for (let i = 1; i < 6; i++) linie(x0 + w * i / 6, y0 + 3 * s, x0 + w * i / 6, yb - 2 * s);
  c.fillStyle = '#69736e'; c.fillRect(x0 - 2 * s, y0 - 2.5 * s, w + 4 * s, 3 * s);
  c.strokeStyle = '#3f4743'; c.lineWidth = 1.4 * s; linie(x0 + 5 * s, y0 - 2 * s, x0 + 5 * s, y0 - 17 * s); linie(x0 + 20 * s, y0 - 2 * s, x0 + 20 * s, y0 - 17 * s);
  rr(x0 + 1 * s, y0 - 25 * s, 24 * s, 8 * s, 4 * s); c.fillStyle = vl(0, y0 - 25 * s, 0, y0 - 17 * s, ['#7f8a84', '#d3dbd6', '#6e7873']); c.fill(); c.strokeStyle = '#2b312e'; c.lineWidth = .8; c.stroke();
  const lv = [], hv = [];
  for (let i = 0; i < 3; i++) { const bx = x0 + w * (.1 + i * .1); durchf(bx, y0 - 2.5 * s, 10 * s, 3 * s); lv.push([bx, y0 - 13 * s]); }
  for (let i = 0; i < 3; i++) { const bx = x0 + w * (.5 + i * .19); durchf(bx, y0 - 2.5 * s, 26 * s * (o.os || 1), 4.4 * s); hv.push([bx, y0 - 2.5 * s - 26 * s * (o.os || 1) - 2 * s]); }
  return { lv, hv, x0, y0, w }; };
// Naturzug-Nasskühlturm (Hyperboloid), unten aufgeschnitten: Wasserverteilung, Rieseleinbauten, Regenzone, Becken; Schwaden oben
const kuehlturm = (xc, yT, yb, gy, o = {}) => { const s = o.s || 1, wT = 52 * s, wTh = 46 * s, wB = 78 * s, yth = yT + (yb - yT) * .26;
  const hw = y => y < yth ? wTh + (wT - wTh) * ((yth - y) / (yth - yT)) ** 2 : wTh + (wB - wTh) * ((y - yth) / (yb - yth)) ** 2;
  const umriss = () => { c.beginPath(); for (let y = yT; y <= yb; y += 4) c.lineTo(xc - hw(y), y); for (let y = yb; y >= yT; y -= 4) c.lineTo(xc + hw(y), y); c.closePath(); };
  c.strokeStyle = dk() ? '#5b6068' : '#6b7076'; c.lineWidth = 2 * s; for (let i = 0; i <= 12; i++) { const x = xc - wB + i * wB / 6; linie(x, yb, x + (i % 2 ? -wB / 6 : wB / 6), gy); }
  umriss(); c.fillStyle = vl(xc - wB, 0, xc + wB, 0, dk() ? ['#6c7178', '#8a8f95', '#5d6268', '#3f4348'] : ['#c9cccf', '#e9ebec', '#c3c6c9', '#94989d']); c.fill();
  c.save(); umriss(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.05)'; c.lineWidth = 1; for (let y = yT + 6; y < yb; y += 7) linie(xc - wB, y, xc + wB, y); c.restore();
  umriss(); c.strokeStyle = 'rgba(40,44,50,.55)'; c.lineWidth = 1; c.stroke();
  if (o.innen !== false) { const yw = yT + (yb - yT) * .5, ySp = yb - (yb - yT) * .17, yFi = ySp + 9 * s, yFu = yFi + 14 * s;
    const fenster = () => { c.beginPath(); for (let y = yw; y <= yb; y += 4) c.lineTo(xc - hw(y) + 9 * s, y); for (let y = yb; y >= yw; y -= 4) c.lineTo(xc + hw(y) - 9 * s, y); c.closePath(); };
    fenster(); c.fillStyle = vl(xc - wB, 0, xc + wB, 0, dk() ? ['#2a2e33', '#3c4147', '#4c5258'] : ['#6f747a', '#9ea3a8', '#b9bdc1']); c.fill();
    c.save(); fenster(); c.clip();
    c.fillStyle = 'rgba(235,240,245,.18)'; for (let i = 0; i < 7; i++) { const p = (T * .12 + i / 7) % 1; c.beginPath(); c.arc(xc - 30 * s + (i * 23 % 60) * s, yFi - p * (yFi - yw), 10 * s + p * 8 * s, 0, 7); c.fill(); }
    c.fillStyle = dk() ? '#8b9096' : '#d5d8db'; c.fillRect(xc - wB, yFi, 2 * wB, yFu - yFi); c.strokeStyle = 'rgba(60,64,70,.6)'; c.lineWidth = .7; for (let x = xc - wB; x < xc + wB; x += 4) { linie(x, yFi, x + 4, yFu); linie(x + 4, yFi, x, yFu); }
    c.restore();
    c.strokeStyle = dk() ? '#7d838a' : '#8c9196'; c.lineWidth = 6 * s; c.beginPath(); for (let y = yw; y <= yb; y += 4) c.lineTo(xc - hw(y) + 5 * s, y); c.stroke(); c.beginPath(); for (let y = yw; y <= yb; y += 4) c.lineTo(xc + hw(y) - 5 * s, y); c.stroke();
    c.lineWidth = 1; c.strokeStyle = 'rgba(30,30,30,.6)'; c.beginPath(); for (let x = xc - hw(yw) + 2; x <= xc + hw(yw) - 2; x += 6) c.lineTo(x, yw + ((x / 6) % 2 ? -2 : 2)); c.stroke();
    rohr([xc - 10 * s, gy + 16, xc - 10 * s, ySp], 6 * s, 'warm', 25); rohr([xc - 55 * s, ySp, xc + 55 * s, ySp], 4 * s, 'warm', 18);
    c.fillStyle = dk() ? 'rgba(186,230,253,.75)' : 'rgba(56,130,200,.75)';
    for (let i = 0; i < 46; i++) { const x = xc - 60 * s + (i * 37 % 120) * s, y0 = i % 2 ? ySp + 2 : yFu, y1 = i % 2 ? yFi : gy - 6, y = y0 + ((T * 70 + i * 17) % (y1 - y0)); c.fillRect(x, y, 1.4, 3); }
    c.fillStyle = vl(0, gy - 7, 0, gy, ['#3b82f6', '#1e3a8a']); c.fillRect(xc - wB + 4, gy - 7, 2 * wB - 8, 7); schnitt(xc - wB - 4, gy - 9, 5, 9); schnitt(xc + wB - 1, gy - 9, 5, 9);
    rohr([xc + 40 * s, gy - 3, xc + 40 * s, gy + 32], 6 * s, 'kalt', 25, false);
    for (const sd of [-1, 1]) { const ph = (T * .6) % 1, x = xc + sd * (wB + 18 - ph * 22); c.strokeStyle = 'rgba(147,197,253,.9)'; c.lineWidth = 2; linie(x + sd * 10, (yb + gy) / 2, x, (yb + gy) / 2); pfeilSpitze(x, (yb + gy) / 2, sd < 0 ? 0 : Math.PI, 5, 'rgba(147,197,253,.95)'); } }
  for (let i = 0; i < 12; i++) { const p = (T * .045 + i / 12) % 1, x = xc + (p * 70 + Math.sin(i * 1.7) * 8) * s, y = yT - p * 150 * s + 6, r = (18 + p * 46) * s;
    c.fillStyle = rgr(x, y, 1, r, [dk() ? `rgba(210,218,228,${(.5 * (1 - p)).toFixed(2)})` : `rgba(255,255,255,${(.75 * (1 - p)).toFixed(2)})`, 'rgba(255,255,255,0)']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  return { hw }; };
const schornstein = (x, top, gy, w, rauch = .5) => { c.fillStyle = vl(x, 0, x + w, 0, dk() ? ['#6a6f76', '#8e939a', '#54585e'] : ['#b9bcbf', '#e6e8ea', '#9da1a6']);
  c.beginPath(); c.moveTo(x - 2, gy); c.lineTo(x + 2, top); c.lineTo(x + w - 2, top); c.lineTo(x + w + 2, gy); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,44,50,.5)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = '#c81e1e'; c.fillRect(x + 2, top + 6, w - 4, 7); c.fillRect(x + 2, top + 20, w - 4, 7); c.fillStyle = '#333'; c.fillRect(x + 1, top - 2, w - 2, 3);
  for (let i = 0; i < 8; i++) { const p = (T * .06 + i / 8) % 1, xx = x + w / 2 + p * 90, y = top - 6 - p * 60, r = 6 + p * 22;
    c.fillStyle = rgr(xx, y, 1, r, [`rgba(${dk() ? '200,205,212' : '235,236,238'},${(rauch * (1 - p)).toFixed(2)})`, 'rgba(240,240,240,0)']); c.beginPath(); c.arc(xx, y, r, 0, 7); c.fill(); } };
const flamme = (x, y, l, b, art) => { const f = 1 + Math.sin(T * 17 + x) * .08 + Math.sin(T * 31 + y) * .05;
  c.save(); c.translate(x, y); c.scale(l * f, b); const g = c.createRadialGradient(.25, 0, 0, .3, 0, 1);
  if (art === 'gas') { g.addColorStop(0, 'rgba(240,249,255,.95)'); g.addColorStop(.3, 'rgba(96,165,250,.85)'); g.addColorStop(.65, 'rgba(249,115,22,.55)'); g.addColorStop(1, 'rgba(249,115,22,0)'); }
  else { g.addColorStop(0, 'rgba(255,251,220,.95)'); g.addColorStop(.3, 'rgba(253,186,72,.9)'); g.addColorStop(.7, 'rgba(234,88,12,.55)'); g.addColorStop(1, 'rgba(185,28,28,0)'); }
  c.fillStyle = g; c.beginPath(); c.arc(.3, 0, 1, 0, 7); c.fill(); c.restore(); };

// ---------- Gemeinsamer Wasser-Dampf-Teil (Maschinenhaus, Kondensator, Kühlturm, Maschinentrafo) ----------
const dampfteil = o => { const gy = 500, ay = 316, ph = T * 9;
  c.fillStyle = vl(0, 264, 0, gy, dk() ? ['#2a3038', '#20252c'] : ['#e8e3d9', '#d3cdc1']); c.fillRect(310, 262, 265, gy - 262);
  for (let i = 0; i < 4; i++) { c.fillStyle = dk() ? 'rgba(90,120,160,.35)' : 'rgba(150,190,225,.7)'; rr(332 + i * 62, 284, 34, 16, 2); c.fill(); }
  c.fillStyle = '#d97706'; c.fillRect(312, 270, 261, 5); c.fillStyle = '#44403c'; c.fillRect(430, 275, 24, 7); c.strokeStyle = '#44403c'; c.lineWidth = 1; linie(442, 282, 442, 300); c.beginPath(); c.arc(442, 302, 3, 0, Math.PI); c.stroke();
  schnitt(300, 255, 10, gy - 255); schnitt(575, 255, 10, gy - 255); schnitt(296, 249, 293, 9); c.fillStyle = '#57534e'; c.fillRect(294, 245, 297, 4);
  rohr([510, 398, 520, 398, 520, 516, xT - 10, 516], 7, 'warm', 25);
  rohr([xT + 40, 532, 500, 532, 500, 444, 482, 444], 7, 'kalt', 25);
  schnitt(310, 366, 102, 10); schnitt(468, 366, 107, 10); schnitt(322, 376, 10, gy - 376); schnitt(558, 376, 10, gy - 376);
  rohr(o.dampf, 12, 'dampf', 34);
  rohr([420, 452, 420, 482, 366, 482], 5, 'wasser', 22); rohr(o.speise, 6, 'wasser', 22);
  // Kondensator mit Rohrbündel
  rr(398, 384, 112, 68, 8); c.fillStyle = vl(0, 384, 0, 452, ['#59636e', '#b8c1ca', '#7d8792', '#454d57']); c.fill(); c.strokeStyle = '#1c2128'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#1d2530'; rr(404, 390, 100, 56, 5); c.fill();
  for (let yy = 396; yy < 432; yy += 5) for (let xx = 410; xx < 500; xx += 5) { c.fillStyle = (xx + yy) % 2 ? '#7dd3fc' : '#38bdf8'; c.beginPath(); c.arc(xx, yy, 1.5, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(244,114,182,.35)'; for (let i = 0; i < 10; i++) { const p = (T * .9 + i / 10) % 1; c.beginPath(); c.arc(412 + (i * 29 % 86), 392 + p * 40, 2.2, 0, 7); c.fill(); }
  c.fillStyle = vl(0, 434, 0, 446, ['#3b82f6', '#1e40af']); c.fillRect(405, 434, 98, 11);
  // Abdampfstutzen
  pfad([414, 362, 466, 362, 476, 384, 404, 384]); c.closePath(); c.fillStyle = vl(404, 0, 476, 0, ['#4a525c', '#a3adb7', '#4a525c']); c.fill(); c.stroke();
  c.save(); c.setLineDash([5, 7]); c.lineDashOffset = -T * 25; c.strokeStyle = '#fbcfe8'; c.lineWidth = 2; linie(430, 364, 430, 384); linie(450, 364, 450, 384); c.restore();
  // Speisewasserpumpe mit Motor
  c.fillStyle = '#4b5563'; c.fillRect(318, 492, 52, 8); c.fillStyle = vl(0, 472, 0, 492, ['#1e3a8a', '#3b82f6', '#1e3a8a']); rr(320, 474, 22, 18, 3); c.fill();
  c.fillStyle = rgr(355, 480, 2, 12, ['#9ca3af', '#4b5563']); c.beginPath(); c.arc(355, 482, 10, 0, 7); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1; c.stroke();
  welle(342, 346, 483, 2.5, ph, 3);
  // Turbosatz
  welle(312, 566, ay, 5.5, ph, 6); dampfturbine(318, ay, ph); generatorH(482, ay, 80, 30, ph); lager(314, ay, 9); lager(476, ay, 10); lager(568, ay, 9);
  rohr([540, 286, 540, 280, 598, 280, 598, 462], 5, 'strom', 30);
  const tr = trafoGross(614, gy, .7);
  c.strokeStyle = '#7d858c'; c.lineWidth = 2; for (const px of [600, 646]) { linie(px - 3, gy, px - 1, 360); linie(px + 3, gy, px + 1, 360); for (let y = gy; y > 362; y -= 12) { linie(px - 3, y, px + 2, y - 12); } }
  c.lineWidth = 3; linie(596, 360, 650, 360);
  c.strokeStyle = dk() ? '#cbd5e1' : '#4b5563'; c.lineWidth = 1.2; tr.hv.forEach((p, i) => { const bx = 610 + i * 13; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0], 380, bx, 364); c.stroke(); c.beginPath(); c.moveTo(bx, 364); c.quadraticCurveTo(bx + 20, 360, 672, 336 + i * 6); c.stroke(); });
  pfeilSpitze(676, 342, -.4, 7, dk() ? '#facc15' : '#a16207');
  kuehlturm(xT, 172, 470, gy);
  etikett('Dampfturbine', 360, 232, 380, 286, { fett: 1 }); etikett('Generator', 488, 232, 520, 292, { fett: 1 }); etikett('Kondensator', 316, 418, 400, 418);
  etikett('Speisewasserpumpe', 300, 550, 345, 494); etikett('Maschinentrafo', 584, 552, 614, 484); etikett('Kühlturm', 590, 150, 688, 196, { fett: 1 });
  etikett('zum Netz', 664, 318, null, null, { px: 12 }); etikett('Kühlwasser', 640, 512, null, null, { px: 11.5 });
};
const xT = 735;

// ---------- Kraftwerksszenen (Bildfeld x 10–820, y 10–560) ----------
// Dampferzeuger (Kohle): Stahlgerüst, Kesselwand aufgeschnitten, Rohrwände, Brenner mit Flammen, Überhitzer-Heizflächen
const kessel = (x, y, w, hh, gy) => {
  c.strokeStyle = '#6b7280'; c.lineWidth = 3; linie(x - 6, y - 15, x - 6, gy); linie(x + w + 6, y - 15, x + w + 6, gy); c.lineWidth = 2; linie(x - 8, y - 15, x + w + 8, y - 15);
  for (let yy = y; yy < gy - 20; yy += 60) { c.lineWidth = 1; linie(x - 6, yy, x + w + 6, yy + 60); }
  rr(x + 5, y, w - 10, hh - 10, 3); c.fillStyle = vl(x, 0, x + w, 0, ['#8c939b', '#dfe3e7', '#a9b0b8', '#6f767e']); c.fill(); c.strokeStyle = '#262b31'; c.lineWidth = 1; c.stroke();
  const ix = x + 15, iw = w - 30, iy = y + 12, ih = hh - 34;
  c.fillStyle = '#16110e'; c.fillRect(ix, iy, iw, ih);
  const fl = .85 + .15 * Math.sin(T * 9) * Math.sin(T * 5.3);
  c.fillStyle = rgr(ix + iw / 2, iy + ih * .72, 5, iw * .95, [`rgba(255,200,90,${(.75 * fl).toFixed(2)})`, 'rgba(234,88,12,.45)', 'rgba(120,20,5,0)']); c.fillRect(ix, iy + ih * .25, iw, ih * .75);
  for (const s of [0, 1]) { const tx = s ? ix + iw - 9 : ix; for (let i = 0; i < 4; i++) { c.fillStyle = vl(0, iy + ih, 0, iy, ['#1d4ed8', '#7c3aed', '#b91c1c']); c.fillRect(tx + i * 2.3, iy, 1.6, ih); } }
  for (let i = 0; i < 6; i++) { const bx = ix + 16 + i * (iw - 32) / 5; c.strokeStyle = '#7f1d1d'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(bx - 4, iy); c.lineTo(bx - 4, iy + 78); c.arc(bx, iy + 78, 4, Math.PI, 0, true); c.lineTo(bx + 4, iy); c.stroke(); c.strokeStyle = 'rgba(254,202,202,.5)'; c.lineWidth = 1; linie(bx - 5, iy, bx - 5, iy + 76); }
  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip(); c.setLineDash([6, 14]); c.lineDashOffset = -T * 30; c.strokeStyle = 'rgba(253,186,116,.55)'; c.lineWidth = 2; for (const dx of [-25, 0, 25]) linie(ix + iw / 2 + dx, iy + ih - 20, ix + iw / 2 + dx, iy + 4); c.restore();
  pfad([ix, iy + ih, ix + iw, iy + ih, ix + iw / 2 + 10, iy + ih + 14, ix + iw / 2 - 10, iy + ih + 14]); c.closePath(); c.fillStyle = '#3f3a36'; c.fill();
  return { ix, iw, iy, ih }; };

const szKohle = () => { const gy = 500; hintergrund(gy);
  schornstein(345, 45, gy, 20, .45);
  rohr([250, 133, 262, 133], 14, 'rauch', 20); rohr([336, 113, 345, 113], 11, 'rauch', 20);
  rr(262, 88, 74, 62, 3); c.fillStyle = vl(262, 0, 336, 0, ['#5f6670', '#c7ccd2', '#7b828b']); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1; c.stroke();
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(268 + i * 17, 96, 10, 46); }
  const K = kessel(110, 110, 140, gy - 110, gy);
  // Kohlebunker auf Stützen, Zuteiler, Kohlemühle, Kohlenstaubleitung zu den Brennern
  c.strokeStyle = '#6b7280'; c.lineWidth = 3; linie(44, 335, 44, gy); linie(96, 335, 96, gy);
  pfad([38, 282, 102, 282, 102, 335, 79, 365, 61, 365, 38, 335]); c.closePath(); c.fillStyle = vl(38, 0, 102, 0, ['#5d646c', '#b6bdc5', '#6b727a']); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1; c.stroke();
  c.save(); pfad([44, 300, 96, 300, 96, 333, 76, 358, 64, 358, 44, 333]); c.closePath(); c.clip(); c.fillStyle = '#1c1917'; c.fillRect(40, 290, 60, 75); const r = zuf(5);
  for (let i = 0; i < 110; i++) { c.fillStyle = r() < .5 ? '#44403c' : '#0c0a09'; c.fillRect(44 + r() * 52, 300 + r() * 60, 2.5, 2); } c.restore();
  c.fillStyle = '#374151'; c.fillRect(64, 365, 12, 50);
  rr(46, 415, 50, 84, 5); c.fillStyle = vl(46, 0, 96, 0, ['#475569', '#a7b3c0', '#556170']); c.fill(); c.stroke(); c.fillStyle = '#1f2937'; c.fillRect(56, 470, 30, 22);
  rohr([84, 415, 84, 405, 104, 405, 104, 455, K.ix + 4, 455], 5, 'kohle', 22); rohr([104, 418, K.ix + 4, 418], 5, 'kohle', 22);
  c.save(); c.beginPath(); c.rect(K.ix, K.iy, K.iw, K.ih); c.clip(); flamme(K.ix + 4, 418, 42, 11, 'kohle'); flamme(K.ix + 4, 455, 42, 11, 'kohle'); flamme(K.ix + K.iw - 4, 436, -40, 11, 'kohle'); c.restore();
  dampfteil({ dampf: [250, 200, 330, 200, 330, 290], speise: [345, 482, 252, 482] });
  etikett('Kohlebunker', 16, 274, 44, 290); etikett('Kohlemühle', 16, 404, 50, 440); etikett('Dampferzeuger\n(Kessel)', 16, 120, 116, 150, { fett: 1 });
  etikett('Überhitzer', 16, 205, K.ix + 10, 160); etikett('Feuerraum', 16, 250, K.ix + 20, 300);
  etikett('Frischdampf\n≈ 600 °C, 250 bar', 258, 172, 290, 200);
  txt('Rauchgas-', 299, 113, { px: 11, al: 'center', fett: 1, farbe: '#111827' }); txt('reinigung', 299, 126, { px: 11, al: 'center', fett: 1, farbe: '#111827' });
  etikett('Schornstein', 372, 56, 360, 64);
};

const szGas = () => { const gy = 500, ay = 462, ph = T * 12; hintergrund(gy);
  schornstein(268, 70, gy, 22, .35);
  // Abhitzekessel (senkrecht durchströmt) mit Heizflächen und Trommel
  rr(196, 150, 66, gy - 150, 3); c.fillStyle = vl(196, 0, 262, 0, ['#7b838c', '#d9dee3', '#8f979f']); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1; c.stroke();
  c.fillStyle = '#231a16'; c.fillRect(204, 168, 50, gy - 190);
  c.fillStyle = vl(0, gy - 30, 0, 168, ['rgba(249,115,22,.5)', 'rgba(249,115,22,.15)', 'rgba(120,113,108,.1)']); c.fillRect(204, 168, 50, gy - 190);
  [['#b91c1c', 300], ['#7c3aed', 250], ['#1d4ed8', 200]].forEach(([f, yy]) => { for (let i = 0; i < 5; i++) { c.strokeStyle = f; c.lineWidth = 2; c.beginPath(); for (let x = 207; x < 252; x += 9) { c.lineTo(x, yy + i * 6); c.lineTo(x + 4.5, yy + i * 6 + 3); } c.stroke(); } });
  rr(206, 132, 46, 14, 7); c.fillStyle = vl(0, 132, 0, 146, ['#6b7280', '#e5e7eb', '#4b5563']); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.rect(204, 168, 50, gy - 190); c.clip(); c.setLineDash([6, 12]); c.lineDashOffset = -T * 30; c.strokeStyle = 'rgba(253,186,116,.7)'; c.lineWidth = 2; for (const xx of [215, 229, 243]) linie(xx, gy - 24, xx, 170); c.restore();
  rohr([262, 160, 268, 160], 10, 'abgas', 20);
  // Gasturbine: Generator, Verdichter, Brennkammer, Turbine, Abgasdiffusor
  welle(42, 196, ay, 4.5, ph, 6); generatorH(16, ay, 34, 22, ph);
  schaufelteil(62, 58, 26, 14, ay, ph, { nabe: 5 });
  rr(120, ay - 20, 26, 40, 4); c.fillStyle = vl(0, ay - 20, 0, ay + 20, ['#4b5563', '#cbd5e1', '#4b5563']); c.fill();
  for (const s of [-1, 1]) { rr(122, ay + s * 18 - (s < 0 ? 18 : 0), 22, 18, 5); c.fillStyle = vl(0, ay - 36, 0, ay + 36, ['#64748b', '#e2e8f0', '#64748b']); c.fill(); c.strokeStyle = '#1f2937'; c.stroke(); flamme(126, ay + s * 9, 16, 4.5, 'gas'); }
  schaufelteil(146, 40, 16, 27, ay, ph, { nabe: 5, glut: ['rgba(249,115,22,.55)', 'rgba(249,115,22,.15)'] });
  pfad([188, ay - 34, 204, ay - 38, 204, ay + 34, 188, ay + 34]); c.closePath(); c.fillStyle = vl(0, ay - 38, 0, ay + 34, ['#4b5563', '#9ca3af', '#4b5563']); c.fill();
  c.fillStyle = '#1f2937'; c.fillRect(14, gy - 4, 190, 4);
  // Ansaugluft mit Filterhaus, Erdgasleitung
  rr(60, 385, 50, 34, 3); c.fillStyle = vl(0, 385, 0, 419, ['#cbd5e1', '#94a3b8']); c.fill(); c.strokeStyle = '#334155'; c.stroke(); c.strokeStyle = 'rgba(30,41,59,.4)'; for (let x = 64; x < 108; x += 4) linie(x, 389, x, 415);
  rohr([85, 419, 85, ay - 32], 10, 'luft', 25); rohr([12, 370, 60, 370, 60, 372], 2, 'luft', 25, false);
  for (let i = 0; i < 3; i++) { const p = (T * .7 + i / 3) % 1; c.strokeStyle = 'rgba(147,197,253,.95)'; c.lineWidth = 2; linie(20 + p * 30, 378, 34 + p * 30, 378); pfeilSpitze(36 + p * 30, 378, 0, 5, 'rgba(147,197,253,.95)'); }
  rohr([12, 408, 40, 408, 40, 434, 133, 434, 133, ay - 36], 4, 'gas', 22); rohr([40, 434, 40, 496, 133, 496, 133, ay + 36], 4, 'gas', 22);
  dampfteil({ dampf: [262, 220, 330, 220, 330, 290], speise: [345, 482, 294, 482, 294, 250, 262, 250] });
  etikett('Gasturbine', 120, 395, 150, ay - 22, { fett: 1 }); etikett('Verdichter', 60, 535, 90, ay + 18); etikett('Brennkammer', 112, 548, 133, ay + 30); etikett('Turbine', 166, 535, 166, ay + 24);
  etikett('Generator', 14, 518, 30, ay + 14); etikett('Luft', 16, 365); etikett('Erdgas', 14, 402);
  etikett('Abhitzekessel\n(Abgas ≈ 600 °C)', 100, 180, 200, 210, { fett: 1 }); etikett('Trommel', 140, 132, 206, 138); etikett('Schornstein\n(Abgas ≈ 90 °C)', 300, 72, 286, 90);
  etikett('Frischdampf', 258, 210, 290, 220);
};

const szAtom = () => { const gy = 500; hintergrund(gy);
  const cx = 155, cyB = 268, R = 137;
  // Reaktorgebäude: Stahlbetonhülle mit Kuppel im Schnitt, darin Sicherheitsbehälter aus Stahl (Kugel)
  c.beginPath(); c.moveTo(cx - R, gy); c.lineTo(cx - R, cyB); c.arc(cx, cyB, R, Math.PI, 0); c.lineTo(cx + R, gy); c.closePath(); c.fillStyle = dk() ? '#585d66' : '#c9c6bf'; c.fill();
  c.save(); c.clip(); c.strokeStyle = dk() ? 'rgba(0,0,0,.45)' : 'rgba(40,40,40,.42)'; c.lineWidth = .8; for (let s = -400; s < 400; s += 6) linie(cx - R + s, gy, cx - R + s + 400, gy - 400); c.restore();
  c.beginPath(); c.moveTo(cx - R + 11, gy); c.lineTo(cx - R + 11, cyB); c.arc(cx, cyB, R - 11, Math.PI, 0); c.lineTo(cx + R - 11, gy); c.closePath(); c.fillStyle = vl(0, 130, 0, gy, dk() ? ['#262b33', '#1d2128'] : ['#eceae5', '#d9d5cc']); c.fill();
  c.beginPath(); c.arc(cx, 330, 112, 0, 7); c.strokeStyle = '#6b7280'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, 330, 110, 3.6, 4.6); c.stroke();
  schnitt(cx - R + 11, 440, 2 * R - 22, 10);
  // Reaktordruckbehälter mit Brennelementen, Steuerstäben und Antrieben
  const rx = 98, rw = 52, ry = 300, rh = 132;
  c.strokeStyle = '#475569'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const sx = rx + 10 + i * 11; linie(sx, ry - 34, sx, ry - 4); c.fillStyle = '#334155'; c.fillRect(sx - 3, ry - 40, 6, 8); }
  rr(rx, ry, rw, rh, 22); c.fillStyle = vl(rx, 0, rx + rw, 0, ['#3b4350', '#aab3bd', '#e8edf2', '#8994a0', '#2c333c']); c.fill(); c.strokeStyle = '#1a1f26'; c.lineWidth = 1.2; c.stroke();
  rr(rx - 4, ry - 6, rw + 8, 12, 5); c.fillStyle = vl(0, ry - 6, 0, ry + 6, ['#59636e', '#dfe4ea', '#59636e']); c.fill(); c.stroke();
  rr(rx + 6, ry + 10, rw - 12, rh - 18, 16); c.fillStyle = vl(0, ry, 0, ry + rh, ['#93c5fd', '#2563eb', '#1e3a8a']); c.fill();
  const kern0 = ry + 62, kern1 = ry + 112; c.fillStyle = 'rgba(251,146,60,.28)'; c.fillRect(rx + 9, kern0 - 4, rw - 18, kern1 - kern0 + 8);
  for (let i = 0; i < 7; i++) { const bx = rx + 11 + i * 5; c.fillStyle = vl(bx, 0, bx + 3.4, 0, ['#9ca3af', '#f3f4f6', '#6b7280']); c.fillRect(bx, kern0, 3.4, kern1 - kern0); }
  const tief = 24 + 6 * Math.sin(T * .3); c.fillStyle = '#111827'; for (let i = 0; i < 4; i++) { c.fillRect(rx + 12 + i * 11, ry - 4, 2.6, 30 + tief); }
  for (let i = 0; i < 8; i++) { const p = (T * .5 + i / 8) % 1; c.fillStyle = `rgba(254,215,170,${(.6 * (1 - p)).toFixed(2)})`; c.beginPath(); c.arc(rx + 12 + (i * 13 % 30), kern0 - p * 50, 1.8, 0, 7); c.fill(); }
  // Dampferzeuger (U-Rohre), Druckhalter, Hauptkühlmittelpumpe, Primärkreis
  const dx = 200, dw = 40, dy = 240, dh = 180;
  rohr([rx + rw - 2, ry + 36, dx + 6, ry + 36, dx + 6, dy + dh - 30], 9, 'primaer', 28);
  rohr([dx + 30, dy + dh - 6, dx + 30, 438, 168, 438, 140, 438, 140, ry + rh - 6], 9, 'primkalt', 28);
  rohr([182, ry + 36, 182, 300], 3, 'primaer', 0, false);
  rr(dx, dy, dw, dh, 18); c.fillStyle = vl(dx, 0, dx + dw, 0, ['#3b4350', '#aab3bd', '#e8edf2', '#8994a0', '#2c333c']); c.fill(); c.strokeStyle = '#1a1f26'; c.stroke();
  rr(dx + 5, dy + 60, dw - 10, dh - 70, 10); c.fillStyle = '#1e3a8a'; c.fill();
  for (let i = 0; i < 4; i++) { const ux = dx + 9 + i * 3.4; c.strokeStyle = i % 2 ? '#fb923c' : '#f97316'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ux, dy + dh - 14); c.lineTo(ux, dy + 80 - i * 3); c.arc(dx + dw / 2, dy + 80 - i * 3, dx + dw / 2 - ux, Math.PI, 0); c.lineTo(dx + dw - (ux - dx), dy + dh - 14); c.stroke(); }
  c.fillStyle = 'rgba(241,245,249,.25)'; for (let i = 0; i < 9; i++) { const p = (T * .6 + i / 9) % 1; c.beginPath(); c.arc(dx + 10 + (i * 11 % 22), dy + 60 - p * 45, 2.5 + p * 2, 0, 7); c.fill(); }
  rr(172, 260, 20, 46, 9); c.fillStyle = vl(172, 0, 192, 0, ['#4b5563', '#d1d5db', '#4b5563']); c.fill(); c.strokeStyle = '#1f2937'; c.stroke();
  c.fillStyle = rgr(160, 436, 2, 13, ['#cbd5e1', '#475569']); c.beginPath(); c.arc(160, 438, 11, 0, 7); c.fill(); c.strokeStyle = '#1f2937'; c.stroke(); c.fillStyle = '#334155'; rr(152, 410, 16, 18, 3); c.fill();
  dampfteil({ dampf: [dx + 20, dy, dx + 20, 205, 330, 205, 330, 290], speise: [345, 482, 270, 482, 270, 395, dx + dw, 395] });
  etikett('Sicherheitsbehälter (Stahl)\nund Reaktorgebäude (Stahlbeton)', 16, 108, 70, 245, { fett: 1 });
  etikett('Steuerstäbe', 16, 214, rx + 14, ry - 30); etikett('Reaktordruckbehälter', 16, 470, rx + 4, ry + 100); etikett('Brennelemente\n(Uran)', 16, 380, rx + 12, kern0 + 26);
  etikett('Dampferzeuger', 252, 470, dx + dw - 6, dy + dh - 20); etikett('Druckhalter', 152, 236, 182, 262); etikett('Hauptkühlmittelpumpe', 112, 548, 160, 448);
  etikett('Primärkreis: Wasser\n320 °C, 155 bar', 16, 280, 168, ry + 36, { px: 11.5 });
  etikett('Frischdampf\n(Sekundärkreis)', 258, 180, 290, 205);
};

const szWasser = () => { const gy = 470, ph = T * 6, dk_ = dk();
  himmel(10, 10, 810, 560); huegel(10, 810, 480, 380, 21, dk_ ? '#24364b' : '#b9c9d6'); huegel(10, 810, 480, 250, 23, dk_ ? '#2a3d50' : '#a9bccb');
  const gel = [10, 290, 120, 296, 205, 304, 300, 312, 360, 300, 420, 330, 520, 400, 600, gy, 820, gy + 4, 820, 560, 10, 560];
  pfad([10, 140, 30, 140, 60, 175, 110, 240, 160, 290, 205, 300, 205, 304].concat(gel.slice(4))); c.closePath();
  c.fillStyle = vl(0, 140, 0, 560, dk_ ? ['#4a4540', '#2e2a26'] : ['#a99f92', '#7e746a']); c.fill();
  c.save(); c.clip(); const r = zuf(17); c.strokeStyle = 'rgba(40,32,24,.25)'; c.lineWidth = 1; for (let i = 0; i < 26; i++) { const yy = 200 + i * 14; c.beginPath(); c.moveTo(10, yy); for (let x = 10; x < 820; x += 40) c.lineTo(x, yy + Math.sin(x * .02 + i) * 4 + (x - 400) * .12); c.stroke(); }
  for (let i = 0; i < 300; i++) { c.fillStyle = r() < .5 ? 'rgba(30,25,20,.25)' : 'rgba(255,250,240,.15)'; c.fillRect(10 + r() * 810, 140 + r() * 420, 2, 1.5); } c.restore();
  c.fillStyle = vl(0, 140, 0, 145, dk_ ? ['#33552a', '#22381b'] : ['#6c9a43', '#46712b']); c.fillRect(10, 136, 22, 5);
  pfad([300, 312, 360, 300, 420, 330, 520, 400, 600, gy, 740, gy]); c.strokeStyle = dk_ ? '#35552a' : '#5b8a37'; c.lineWidth = 5; c.stroke();
  pfad([740, gy, 752, 492, 820, 492, 820, 560, 752, 560]); c.closePath(); c.fillStyle = vl(0, 492, 0, 560, dk_ ? ['#1e4a7a', '#0f2a4a'] : ['#4f93cf', '#1e4f86']); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2; c.beginPath(); for (let x = 752; x < 820; x += 4) c.lineTo(x, 492 + Math.sin(x * .3 + T * 3) * .8); c.stroke();
  // Stausee
  pfad([28, 160, 205, 160, 205, 302, 160, 290, 110, 240, 60, 182]); c.closePath(); c.fillStyle = vl(0, 160, 0, 300, dk_ ? ['#1e4a7a', '#0f2a4a'] : ['#5aa0d8', '#1e5a96']); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); for (let x = 30; x < 204; x += 4) c.lineTo(x, 160 + Math.sin(x * .2 + T * 2) * .9); c.stroke();
  // Staumauer (Gewichtsmauer) im Schnitt
  pfad([205, 140, 228, 140, 300, 312, 205, 304]); c.closePath(); c.save(); c.clip(); schnitt(200, 135, 105, 180); c.restore(); pfad([205, 140, 228, 140, 300, 312, 205, 304]); c.closePath(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.2; c.stroke();
  // Einlauf mit Rechen, Druckstollen, Wasserschloss, Druckrohrleitung, Krafthaus
  c.strokeStyle = '#334155'; c.lineWidth = 1; for (let y = 270; y < 296; y += 4) linie(190, y, 200, y);
  rohr([196, 284, 230, 322, 348, 322, 348, 336], 9, 'wasser', 45); rohr([348, 322, 348, 262], 9, 'wasser', 0, false);
  c.fillStyle = vl(0, 262, 0, 322, ['#3b82f6', '#1e40af']); c.fillRect(344, 262 + 8 + Math.sin(T) * 3, 8, 56);
  rr(362, 290, 26, 18, 2); c.fillStyle = vl(362, 0, 388, 0, ['#d6d3d1', '#f5f5f4', '#a8a29e']); c.fill(); c.strokeStyle = '#44403c'; c.stroke(); c.fillStyle = '#7f1d1d'; c.fillRect(360, 286, 30, 4);
  const penstock = [348, 336, 380, 322, 420, 342, 520, 412, 586, 456, 600, 492, 620, 492];
  for (const [sx, sy] of [[430, 352], [470, 380], [510, 408], [550, 436]]) { c.fillStyle = dk_ ? '#5b6068' : '#bdbab3'; c.fillRect(sx - 6, sy, 12, 12); }
  rohr(penstock, 11, 'wasser', 70);
  const kx = 590, kb = 160, ky = 372;
  c.fillStyle = vl(0, ky, 0, gy, dk_ ? ['#2a3038', '#20252c'] : ['#ebe6dc', '#d6d0c4']); c.fillRect(kx + 8, ky + 8, kb - 16, gy - ky - 8);
  schnitt(kx, ky, 8, gy - ky + 60); schnitt(kx + kb - 8, ky, 8, gy - ky + 30); schnitt(kx - 4, ky - 6, kb + 8, 8); schnitt(kx + 8, gy - 6, kb - 16, 6);
  schnitt(kx + 8, gy, 36, 68); schnitt(kx + 112, gy, 40, 36);
  // Francis-Turbine (Spirale im Schnitt, Laufrad), Saugrohr ins Unterwasser
  const tx = 670, tyy = 500;
  c.fillStyle = vl(0, gy, 0, 560, ['#1e40af', '#1e3a8a']); pfad([tx - 18, tyy + 12, tx + 18, tyy + 12, tx + 30, 538, 756, 538, 756, 556, tx - 30, 556]); c.closePath(); c.fill();
  c.fillStyle = '#334155'; pfad([tx - 20, tyy + 12, tx - 32, 556, tx - 36, 556, tx - 24, tyy + 12]); c.closePath(); c.fill();
  for (const [ex, er] of [[tx - 34, 16], [tx + 32, 11]]) { c.fillStyle = vl(0, tyy - er, 0, tyy + er, ['#475569', '#cbd5e1', '#334155']); c.beginPath(); c.arc(ex, tyy, er + 3, 0, 7); c.fill(); c.fillStyle = '#2563eb'; c.beginPath(); c.arc(ex, tyy, er, 0, 7); c.fill(); }
  c.fillStyle = vl(tx - 20, 0, tx + 20, 0, ['#64748b', '#e2e8f0', '#94a3b8']); rr(tx - 20, tyy - 12, 40, 24, 5); c.fill();
  for (let k = 0; k < 7; k++) { const a = ph + k * 2 * Math.PI / 7, co = Math.cos(a); if (co <= 0) continue; const xx = tx + 16 * Math.sin(a); c.strokeStyle = `rgba(30,41,59,${(.7 * co).toFixed(2)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(xx - 3, tyy - 10); c.quadraticCurveTo(xx + 4, tyy, xx - 1, tyy + 11); c.stroke(); }
  c.save(); c.setLineDash([6, 10]); c.lineDashOffset = -T * 40; c.strokeStyle = '#bfdbfe'; c.lineWidth = 2; linie(tx, tyy + 14, tx + 8, 548); linie(tx + 20, 548, 790, 548); c.restore();
  // senkrechte Welle, Generator mit Ständer und Polrad, Kran
  c.save(); c.translate(tx, tyy - 12); c.rotate(-Math.PI / 2); welle(0, 52, 0, 4, ph, 6); generatorH(46, 0, 56, 36, ph); c.restore();
  c.fillStyle = '#d97706'; c.fillRect(kx + 10, ky + 14, kb - 20, 4);
  rohr([tx, tyy - 70, tx, ky + 30, kx + kb + 20, ky + 30], 4, 'strom', 30); pfeilSpitze(kx + kb + 24, ky + 30, 0, 7, '#facc15');
  // Fallhöhe
  c.strokeStyle = dk_ ? 'rgba(226,232,240,.7)' : 'rgba(30,41,59,.7)'; c.lineWidth = 1; c.setLineDash([4, 4]); linie(205, 160, 800, 160); linie(700, tyy, 800, tyy); c.setLineDash([]);
  linie(790, 166, 790, tyy - 6); pfeilSpitze(790, 164, -Math.PI / 2, 6, c.strokeStyle); pfeilSpitze(790, tyy - 4, Math.PI / 2, 6, c.strokeStyle);
  etikett('Fallhöhe h', 784, 330, null, null, { al: 'right', fett: 1 });
  etikett('Stausee (Speicher)', 40, 150, null, null, { fett: 1 }); etikett('Staumauer', 236, 128, 222, 150); etikett('Einlauf mit Rechen', 40, 330, 194, 284);
  etikett('Druckstollen', 250, 352, 270, 322); etikett('Wasserschloss', 330, 248, 348, 264); etikett('Schieberhaus', 400, 282, 388, 296);
  etikett('Druckrohrleitung', 470, 356, 470, 384, { fett: 1 }); etikett('Krafthaus', 676, 362, null, null, { al: 'center', fett: 1 });
  etikett('Generator', 712, 418, tx + 30, 425); etikett('Francis-Turbine', 470, 520, tx - 50, tyy); etikett('Saugrohr', 560, 552, tx - 6, 536); etikett('Unterwasser (Fluss)', 812, 512, null, null, { al: 'right' });
};

// Windkraftanlage: links Gesamtansicht (Rotor dreht), rechts Gondel im Längsschnitt (vergrößert)
const wind = { teilchen: [] };
for (let i = 0; i < 46; i++) wind.teilchen.push({ x: 352 + (i * 97) % 460, y: [44, 64, 84, 104, 316, 340, 364, 388, 412][i % 9], l: i });
const blatt = (R, b) => { c.beginPath(); c.moveTo(10, -b * .3); c.lineTo(22, -b * .42);
  for (let r = .2; r <= 1.001; r += .05) { const ch = b * (r < .22 ? .9 + r : 1.12 - .95 * (r - .22)); c.lineTo(r * R, -ch * .34); }
  for (let r = 1; r >= .2; r -= .05) { const ch = b * (r < .22 ? .9 + r : 1.12 - .95 * (r - .22)); c.lineTo(r * R, ch * .66); } c.lineTo(22, b * .5); c.lineTo(10, b * .3); c.closePath(); };
const szWind = dt => { const gy = 505, xc = 175, hy = 168, R = 140, rot = T * 1.4;
  himmel(10, 10, 810, gy - 10); huegel(10, 810, gy, 40, 31, dk() ? '#22344a' : '#b7cbd9'); erde(10, gy, 810, 55);
  pfad([xc - 30, gy, xc + 30, gy, xc + 40, gy + 34, xc - 40, gy + 34]); c.closePath(); c.save(); c.clip(); schnitt(xc - 42, gy, 84, 36); c.restore();
  c.fillStyle = vl(xc - 12, 0, xc + 12, 0, ['#a7afb8', '#f8fafc', '#e2e8f0', '#9aa3ad']); pfad([xc - 12, gy, xc + 12, gy, xc + 5.5, hy + 12, xc - 5.5, hy + 12]); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,90,100,.5)'; c.lineWidth = .8; c.stroke();
  for (const f of [.3, .55, .78]) { const y = gy - (gy - hy) * f, b = 12 - 6.5 * f; c.strokeStyle = 'rgba(90,100,110,.35)'; linie(xc - b, y, xc + b, y); }
  c.fillStyle = '#5b6470'; rr(xc - 4, gy - 20, 8, 14, 2); c.fill();
  rr(218, gy - 28, 34, 28, 2); c.fillStyle = vl(218, 0, 252, 0, ['#cfd4d8', '#f1f3f4', '#aeb4ba']); c.fill(); c.strokeStyle = '#4b5563'; c.stroke(); txt('Trafo', 235, gy - 11, { px: 10, al: 'center', farbe: '#1f2937' });
  rohr([xc + 8, gy + 12, 235, gy + 12, 235, gy], 3, 'strom', 25); rohr([252, gy + 18, 330, gy + 18], 3, 'strom', 25); pfeilSpitze(334, gy + 18, 0, 6, '#facc15');
  rr(xc - 17, hy - 12, 34, 24, 6); c.fillStyle = vl(0, hy - 12, 0, hy + 12, ['#ffffff', '#e2e8f0', '#94a3b8']); c.fill(); c.strokeStyle = 'rgba(70,80,90,.6)'; c.stroke();
  for (let k = 0; k < 3; k++) { c.save(); c.translate(xc, hy); c.rotate(rot + k * 2 * Math.PI / 3 - Math.PI / 2); blatt(R, 13); c.fillStyle = vl(0, -6, 0, 9, ['#c7ced6', '#ffffff', '#e5e9ee', '#b5bdc6']); c.fill();
    c.save(); blatt(R, 13); c.clip(); c.fillStyle = '#dc2626'; c.fillRect(R - 18, -20, 6, 40); c.fillRect(R - 6, -20, 7, 40); c.restore(); blatt(R, 13); c.strokeStyle = 'rgba(80,90,100,.7)'; c.lineWidth = .8; c.stroke(); c.restore(); }
  c.fillStyle = rgr(xc - 3, hy - 3, 1, 11, ['#ffffff', '#cbd5e1']); c.beginPath(); c.arc(xc, hy, 9, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,90,100,.6)'; c.stroke();
  c.setLineDash([4, 3]); c.strokeStyle = dk() ? '#e2e8f0' : '#334155'; c.lineWidth = 1.2; c.beginPath(); c.arc(xc, hy, 26, 0, 7); c.stroke(); linie(xc + 20, hy - 17, 350, 28); linie(xc + 20, hy + 17, 350, 440); c.setLineDash([]);
  // Vergrößerung
  const X0 = 350, Y0 = 28, X1 = 812, Y1 = 440, A = 230; c.save(); rr(X0, Y0, X1 - X0, Y1 - Y0, 10); c.fillStyle = dk() ? 'rgba(22,30,42,.94)' : 'rgba(240,246,251,.95)'; c.fill(); c.strokeStyle = dk() ? '#64748b' : '#64748b'; c.lineWidth = 1.5; c.stroke(); c.clip();
  wind.teilchen.forEach(p => { const v = p.x < 418 ? 75 - (p.x - 352) * .35 : 25; p.x += v * dt; if (p.x > X1) p.x = X0 + 2; const d = p.x > 418 ? Math.min(1, (p.x - 418) / 200) : 0, y = p.y + (p.y - A) * .1 * d;
    c.strokeStyle = dk() ? 'rgba(186,230,253,.7)' : 'rgba(37,99,235,.55)'; c.lineWidth = 1.6; linie(p.x - v * .22, y, p.x, y); });
  const tx0 = 562; c.fillStyle = vl(tx0 - 34, 0, tx0 + 34, 0, ['#a7afb8', '#f1f5f9', '#cbd5e1', '#8c96a0']); pfad([tx0 - 27, 272, tx0 + 27, 272, tx0 + 33, Y1, tx0 - 33, Y1]); c.closePath(); c.fill();
  c.fillStyle = dk() ? '#1f2630' : '#dfe4e9'; pfad([tx0 - 22, 276, tx0 + 22, 276, tx0 + 28, Y1, tx0 - 28, Y1]); c.closePath(); c.fill();
  c.strokeStyle = '#6b7280'; c.lineWidth = 1.2; linie(tx0 - 12, 280, tx0 - 14, Y1); linie(tx0 - 2, 280, tx0 - 3, Y1); for (let y = 288; y < Y1; y += 9) linie(tx0 - 13, y, tx0 - 2.5, y);
  rohr([tx0 + 10, 262, tx0 + 10, 330, tx0 + 4, 360, tx0 + 12, 390, tx0 + 10, Y1], 4, 'strom', 30);
  c.fillStyle = '#374151'; c.fillRect(tx0 - 34, 262, 68, 10); c.fillStyle = '#9ca3af'; for (let x = tx0 - 32; x < tx0 + 34; x += 4) c.fillRect(x, 268, 2, 4);
  // Gondelgehäuse im Schnitt
  pfad([444, 112, 772, 112, 804, 150, 804, 238, 776, 272, 444, 272]); c.closePath(); c.fillStyle = dk() ? '#2a313b' : '#cfd6dd'; c.fill(); c.strokeStyle = dk() ? '#e2e8f0' : '#f8fafc'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke();
  pfad([444, 246, 520, 246, 520, 262, 452, 262]); c.closePath(); c.fillStyle = vl(0, 240, 0, 262, ['#4b5563', '#9ca3af', '#374151']); c.fill(); c.strokeStyle = '#111827'; c.stroke();
  c.fillStyle = vl(0, 240, 0, 262, ['#4b5563', '#9ca3af', '#374151']); c.fillRect(640, 246, 150, 10);
  const back = [], front = []; for (let k = 0; k < 3; k++) { const f = rot + k * 2 * Math.PI / 3; (Math.sin(f) < 0 ? back : front).push(f); }
  const wurzel = f => { const co = Math.cos(f), y0 = A - 50 * co, y1 = A - 196 * co, sh = .8 + .2 * Math.abs(Math.sin(f));
    c.fillStyle = vl(404, 0, 434, 0, [`rgba(${Math.round(150 * sh)},${Math.round(160 * sh)},${Math.round(170 * sh)},1)`, `rgba(${Math.round(250 * sh)},${Math.round(252 * sh)},${Math.round(255 * sh)},1)`, `rgba(${Math.round(170 * sh)},${Math.round(178 * sh)},${Math.round(188 * sh)},1)`]);
    const yA = Math.min(y0, y1), yB = Math.max(y0, y1); if (yB - yA < 4) return; c.fillRect(405, yA, 28, yB - yA); c.fillStyle = '#6b7280'; c.fillRect(403, co > 0 ? y0 - 6 : y0, 32, 6);
    c.strokeStyle = '#475569'; c.lineWidth = 1; const ye = y1; c.beginPath(); c.moveTo(403, ye); c.lineTo(412, ye - 4); c.lineTo(421, ye + 4); c.lineTo(435, ye); c.stroke(); };
  back.forEach(wurzel);
  for (const sx of [tx0 - 36, tx0 + 26]) { c.fillStyle = vl(sx, 0, sx + 11, 0, ['#1e3a8a', '#60a5fa', '#1e3a8a']); rr(sx, 226, 11, 44, 2); c.fill(); c.strokeStyle = '#0f172a'; c.lineWidth = .8; c.stroke(); }
  welle(432, 566, A, 15, rot, 6); rr(462, A - 26, 40, 52, 4); c.fillStyle = vl(462, 0, 502, 0, ['#334155', '#94a3b8', '#334155']); c.fill(); c.strokeStyle = '#0f172a'; c.stroke();
  // Getriebe: Planetenstufe (Hohlrad, Planeten, Sonne) und Stirnradstufe, im Längsschnitt
  rohr([694, 236, 668, 236, 668, 266, tx0 + 10, 266, tx0 + 10, 274], 3.5, 'strom', 30);
  const af = A - 46; rr(566, A - 66, 80, 120, 6); c.fillStyle = vl(0, A - 66, 0, A + 54, ['#475569', '#a3b1bf', '#64748b']); c.fill(); c.strokeStyle = '#0f172a'; c.stroke();
  c.fillStyle = dk() ? '#141a22' : '#e8edf2'; rr(571, A - 61, 70, 110, 4); c.fill();
  c.fillStyle = '#6b7280'; c.fillRect(574, A - 46, 30, 6); c.fillRect(574, A + 40, 30, 6);
  const zahn = (x, y0, w, hh, ph2, n) => { c.fillStyle = M.metall(c, x, y0, w, hh, true); c.fillRect(x, y0, w, hh); c.save(); c.beginPath(); c.rect(x, y0, w, hh); c.clip();
    for (let k = 0; k < n; k++) { const a = ph2 + k * 2 * Math.PI / n, co = Math.cos(a); if (co <= 0) continue; const yy = y0 + hh / 2 - hh / 2 * Math.sin(a); c.strokeStyle = `rgba(20,25,35,${(.5 * co).toFixed(2)})`; c.lineWidth = .9; linie(x, yy, x + w, yy); } c.restore(); c.strokeStyle = '#1f2937'; c.lineWidth = .8; c.strokeRect(x, y0, w, hh); };
  c.fillStyle = '#4b5563'; c.fillRect(568, A - 42, 5, 84);
  zahn(577, A - 40, 24, 22, -rot * 4, 14); zahn(577, A + 18, 24, 22, -rot * 4, 14); zahn(575, A - 16, 28, 32, rot * 6, 16);
  zahn(608, A - 34, 16, 68, rot * 6, 30); zahn(608, af - 10, 16, 20, rot * 60, 12);
  welle(603, 608, A, 5, rot * 6, 4); welle(624, 690, af, 5, rot * 60, 4);
  rr(651, af - 26, 4, 52, 1); c.fillStyle = '#9ca3af'; c.fill(); c.fillStyle = '#b91c1c'; c.fillRect(646, af - 33, 14, 9);
  rr(666, af - 10, 12, 20, 3); c.fillStyle = '#1f2937'; c.fill();
  generatorH(690, af, 76, 34, rot * 60);
  rr(694, 210, 84, 34, 3); c.fillStyle = vl(0, 210, 0, 244, ['#9ca3af', '#e5e7eb', '#9ca3af']); c.fill(); c.strokeStyle = '#374151'; c.stroke(); c.fillStyle = '#374151'; for (let x = 700; x < 772; x += 6) c.fillRect(x, 216, 3, 14);
  // Spinner (Nabenverkleidung) mit Blattwurzeln, Windmessung
  c.beginPath(); c.moveTo(444, A - 52); c.bezierCurveTo(400, A - 50, 372, A - 26, 366, A); c.bezierCurveTo(372, A + 26, 400, A + 50, 444, A + 52); c.closePath(); c.fillStyle = vl(0, A - 52, 0, A + 52, ['#f8fafc', '#ffffff', '#cbd5e1', '#94a3b8']); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 1; c.stroke();
  front.forEach(wurzel);
  c.strokeStyle = '#475569'; c.lineWidth = 2; linie(770, 112, 770, 82); linie(788, 112, 788, 90);
  for (let k = 0; k < 3; k++) { const a = T * 6 + k * 2 * Math.PI / 3, xx = 770 + 12 * Math.cos(a); c.strokeStyle = '#475569'; c.lineWidth = 1; linie(770, 82, xx, 82); c.fillStyle = Math.sin(a) > 0 ? '#1f2937' : '#6b7280'; c.beginPath(); c.arc(xx, 82, 3, 0, 7); c.fill(); }
  c.fillStyle = '#475569'; pfad([788, 90, 806, 86, 806, 94]); c.closePath(); c.fill();
  c.restore();
  txt('Gondel im Schnitt (vergrößert)', X1 - 12, Y1 - 12, { px: 14, fett: 1, halo: 1, al: 'right' });
  etikett('Rotorblatt\n(Wurzel)', 362, 60, 412, 92); etikett('Nabe mit Spinner', 362, 312, 380, 248); etikett('Rotorwelle\n≈ 10–15 U/min', 448, 92, 450, A - 10); etikett('Hauptlager', 456, 300, 480, A + 24);
  etikett('Getriebe', 590, 100, 600, A - 64, { fett: 1 }); etikett('Bremse', 626, 300, 652, af + 24); etikett('Generator\n≈ 1500 U/min', 688, 80, 720, af - 30, { fett: 1 });
  etikett('Umrichter', 700, 292, 730, 244); etikett('Windmessung', 708, 60, 770, 80); etikett('Azimutantrieb', 470, 330, tx0 - 31, 262); etikett('Turm', 612, 380, tx0 + 24, 380); etikett('Kabel', 612, 412, tx0 + 12, 410);
  etikett('Wind', 360, 128, null, null, { fett: 1, farbe: dk() ? '#93c5fd' : '#1d4ed8' });
  etikett('Windkraftanlage', 30, 34, null, null, { fett: 1 }); etikett('Trafo 0,69 → 20 kV', 200, 545, 235, gy - 2); etikett('Fundament', 60, 545, xc - 30, gy + 20);
};

const szPV = dt => { const gy = 470;
  himmel(10, 10, 810, gy - 10); huegel(10, 810, gy, 40, 41, dk() ? '#22344a' : '#b7cbd9'); erde(10, gy, 810, 90);
  c.fillStyle = rgr(70, 64, 4, 70, ['rgba(255,251,215,1)', 'rgba(253,224,71,.6)', 'rgba(253,224,71,0)']); c.beginPath(); c.arc(70, 64, 70, 0, 7); c.fill(); c.fillStyle = rgr(66, 60, 2, 24, ['#fffbeb', '#fde047']); c.beginPath(); c.arc(70, 64, 22, 0, 7); c.fill();
  const tische = [[40, 360, 120], [175, 360, 120], [310, 360, 120]];
  tische.forEach(([x, y, w], i) => {
    c.save(); c.strokeStyle = 'rgba(253,224,71,.28)'; c.lineWidth = 1.2; linie(92, 84, x + w * .5, y + 22); c.setLineDash([14, 70]); c.lineDashOffset = -T * 110 - i * 23; c.strokeStyle = 'rgba(250,204,21,.95)'; c.lineWidth = 2.4; linie(92, 84, x + w * .5, y + 22); c.restore();
    M.schatten(c, x + w / 2 + 14, gy + 2, w * 1.15, 6, .35);
    c.strokeStyle = '#6b7280'; c.lineWidth = 3; for (const f of [.12, .88]) { linie(x + w * f, y + 70, x + w * f, gy); linie(x + w * f + 8, y + 2, x + w * f + 8, gy - 4); }
    pfad([x + 6, y, x + w - 6, y, x + w, y + 70, x, y + 70]); c.closePath(); c.fillStyle = '#c0c6cc'; c.fill(); c.strokeStyle = '#4b5563'; c.lineWidth = 1; c.stroke();
    const P = (u, v) => [x + 6 * (1 - v) + u * (w - 12 * (1 - v)) + 0, y + 70 * v];
    for (let m = 0; m < 3; m++) for (let rz = 0; rz < 5; rz++) for (let sp = 0; sp < 4; sp++) {
      const u0 = (m * 4 + sp) / 12 + .004, u1 = (m * 4 + sp + 1) / 12 - .004, v0 = rz / 5 + .015, v1 = (rz + 1) / 5 - .015, a = P(u0, v0), b = P(u1, v0), d = P(u1, v1), e = P(u0, v1);
      pfad([a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]]); c.closePath(); c.fillStyle = vl(x, y, x + w, y + 70, ['#1e3a8a', '#1e40af', '#172554']); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.14)'; pfad([x + 10, y, x + 40, y, x + 22, y + 70, x - 8 + 8, y + 70]); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(203,213,225,.7)'; c.lineWidth = .5; for (let k = 1; k < 3; k++) { const a = P(k / 3, 0), b = P(k / 3, 1); c.lineWidth = 1.6; c.strokeStyle = '#c0c6cc'; linie(a[0], a[1], b[0], b[1]); }
    rohr([x + w * .5, y + 72, x + w * .5, gy - 4, 450, gy - 4], 2.5, 'strom', 40);
  });
  // Wechselrichter, Trafostation, Netzanschluss
  c.strokeStyle = '#6b7280'; c.lineWidth = 3; linie(452, gy, 452, 390); linie(492, gy, 492, 390);
  rr(440, 370, 64, 60, 4); c.fillStyle = vl(440, 0, 504, 0, ['#cbd5e1', '#f8fafc', '#94a3b8']); c.fill(); c.strokeStyle = '#334155'; c.stroke(); c.fillStyle = '#0f172a'; rr(452, 380, 26, 12, 2); c.fill(); c.fillStyle = '#4ade80'; txt('~', 465, 390, { px: 11, al: 'center', farbe: '#4ade80' });
  c.fillStyle = '#94a3b8'; for (let i = 0; i < 6; i++) c.fillRect(484, 378 + i * 7, 14, 3);
  rohr([472, 430, 472, gy + 16, 590, gy + 16, 590, gy], 3, 'strom', 40);
  rr(560, 396, 110, 74, 2); c.fillStyle = vl(0, 396, 0, 470, dk() ? ['#8f8a80', '#6f6a62'] : ['#e7e1d3', '#cfc7b5']); c.fill(); c.strokeStyle = '#57534e'; c.stroke();
  c.fillStyle = '#57534e'; c.fillRect(556, 392, 118, 6); for (const dx of [8, 46, 84]) { rr(560 + dx, 412, 26, 50, 1); c.fillStyle = '#9ca3af'; c.fill(); c.strokeStyle = '#4b5563'; c.stroke(); c.fillStyle = '#6b7280'; for (let y = 416; y < 440; y += 4) c.fillRect(564 + dx, y, 18, 1.5); c.fillStyle = '#57534e'; }
  c.fillStyle = '#facc15'; pfad([615, 446, 625, 446, 620, 437]); c.closePath(); c.fill();
  rohr([670, gy + 22, 812, gy + 22], 4, 'strom', 40); pfeilSpitze(812, gy + 22, 0, 7, '#facc15');
  // Einschub: Solarzelle im Schnitt
  const X0 = 430, Y0 = 22, X1 = 812, Y1 = 268; rr(X0, Y0, X1 - X0, Y1 - Y0, 10); c.fillStyle = dk() ? 'rgba(22,30,42,.95)' : 'rgba(248,250,252,.96)'; c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 1.5; c.stroke();
  txt('Solarzelle im Schnitt (vergrößert)', X0 + 12, Y0 + 20, { px: 14, fett: 1 });
  const zx = 448, zw = 200, yF = 92, yN = 100, yJ = 118, yP = 178, yR = 190;
  c.fillStyle = vl(0, yN, 0, yJ, ['#5b7fd6', '#3b5fc0']); c.fillRect(zx, yN, zw, yJ - yN);
  c.fillStyle = vl(0, yJ, 0, yP, ['#334a8f', '#24376e']); c.fillRect(zx, yJ, zw, yP - yJ);
  c.fillStyle = '#1e1b4b'; c.fillRect(zx, yN - 2.5, zw, 2.5);
  c.fillStyle = vl(0, yP, 0, yR, ['#d1d5db', '#9ca3af', '#6b7280']); c.fillRect(zx, yP, zw, yR - yP);
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([3, 3]); c.lineWidth = 1; linie(zx, yJ, zx + zw, yJ); c.setLineDash([]);
  for (let i = 0; i < 7; i++) { const fx = zx + 10 + i * 30; c.fillStyle = vl(fx, 0, fx + 8, 0, ['#9ca3af', '#f9fafb', '#9ca3af']); c.fillRect(fx, yF, 8, yN - yF - 2); }
  c.fillStyle = vl(0, 80, 0, 86, ['#d1d5db', '#f9fafb', '#9ca3af']); c.fillRect(zx + 10, 82, 190, 5); c.strokeStyle = '#4b5563'; c.lineWidth = 2; linie(zx + 14, 87, zx + 14, yF);
  for (let i = 0; i < 6; i++) { const p = (T * .8 + i / 6) % 1, sx = zx + 30 + i * 32 - 30 + p * 30, sy = 70 + p * (yN - 72); c.strokeStyle = 'rgba(234,179,8,.95)'; c.lineWidth = 1.8; c.beginPath(); for (let k = 0; k < 12; k++) { const q = k / 11; c.lineTo(sx - 20 + q * 20 + Math.sin(q * 12) * 2, sy - 20 + q * 20 - Math.sin(q * 12) * 2); } c.stroke(); pfeilSpitze(sx, sy, Math.PI / 4, 4.5, 'rgba(234,179,8,.95)'); }
  for (let i = 0; i < 9; i++) { const p = (T * .5 + i / 9) % 1, ex = zx + 15 + (i * 23 % 180); c.fillStyle = '#93c5fd'; c.beginPath(); c.arc(ex, yJ - p * (yJ - yN - 3), 3, 0, 7); c.fill(); txt('−', ex, yJ - p * (yJ - yN - 3) + 3, { px: 9, al: 'center', farbe: '#0f172a', fett: 1 });
    c.fillStyle = '#fca5a5'; c.beginPath(); c.arc(ex + 9, yJ + p * (yP - yJ - 4), 3, 0, 7); c.fill(); txt('+', ex + 9, yJ + p * (yP - yJ - 4) + 3, { px: 9, al: 'center', farbe: '#7f1d1d', fett: 1 }); }
  const draht = [zx + 14, 82, zx + 14, 62, 772, 62, 772, 112, 772, 160, 772, 214, zx + zw - 20, 214, zx + zw - 20, yR];
  c.strokeStyle = '#334155'; c.lineWidth = 2.5; pfad(draht); c.stroke();
  const len = [], dpt = []; let L0 = 0; for (let i = 2; i < draht.length; i += 2) { const l = Math.hypot(draht[i] - draht[i - 2], draht[i + 1] - draht[i - 1]); len.push(l); L0 += l; }
  for (let k = 0; k < 18; k++) { let s = ((T * 40 + k * L0 / 18) % L0); for (let i = 0; i < len.length; i++) { if (s <= len[i]) { const f = s / len[i]; dpt.push([draht[i * 2] + (draht[i * 2 + 2] - draht[i * 2]) * f, draht[i * 2 + 1] + (draht[i * 2 + 3] - draht[i * 2 + 1]) * f]); break; } s -= len[i]; } }
  dpt.forEach(([x, y]) => { c.fillStyle = '#60a5fa'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); });
  M.leuchten(c, 772, 134, 34, [253, 224, 71], .7); c.fillStyle = rgr(768, 128, 1, 13, ['#fffbeb', '#fde68a', '#f59e0b']); c.beginPath(); c.arc(772, 132, 12, 0, 7); c.fill(); c.fillStyle = '#6b7280'; c.fillRect(765, 143, 14, 10);
  etikett('Frontkontakt (−)', 660, 88, zx + zw - 8, 92, { px: 11.5 }); etikett('n-Silicium', 660, 110, zx + zw - 4, 108, { px: 11.5 }); etikett('p-n-Übergang', 660, 125, zx + zw - 4, yJ, { px: 11.5 });
  etikett('p-Silicium', 660, 150, zx + zw - 4, 150, { px: 11.5 }); etikett('Rückkontakt (+)', 660, 186, zx + zw - 22, 186, { px: 11.5 }); etikett('Verbraucher', 790, 168, null, null, { px: 11.5, al: 'right' });
  txt('Licht löst Elektronen (−) aus; das Feld am p-n-Übergang trennt', X0 + 14, 236, { px: 12, farbe: L.farbe('muted') });
  txt('sie: Elektronen fließen außen vom Minus- zum Pluspol.', X0 + 14, 252, { px: 12, farbe: L.farbe('muted') });
  etikett('Solarmodule', 40, 345, null, null, { fett: 1 }); etikett('Gleichstrom (DC)', 220, 500, 300, gy - 4); etikett('Wechselrichter', 400, 352, 450, 372, { fett: 1 }); etikett('Wechselstrom 400 V', 470, 520, 520, gy + 16);
  etikett('Trafostation 0,4 → 20 kV', 560, 384, null, null, { fett: 1 }); etikett('zum Mittelspannungsnetz', 808, 512, null, null, { al: 'right' }); etikett('Sonne', 104, 40, null, null, { fett: 1 });
};

// ---------- Energieformen, Kraftwerksdaten (Richtwerte) ----------
const EF = { chem: ['#92400e', 'chemische Energie'], therm: ['#dc2626', 'thermische Energie'], rot: ['#15803d', 'Bewegungsenergie'], kin: ['#0e7490', 'Bewegungsenergie'],
  lage: ['#4338ca', 'Lageenergie'], strahl: ['#d97706', 'Strahlungsenergie'], el: ['#a16207', 'elektrische Energie'], kern: ['#7c3aed', 'Kernenergie'] };
const DRH = 'Drehstrom 50 Hz';
const TYPEN = {
  kohle: { name: 'Kohlekraftwerk', knopf: '🏭 Kohle', mal: () => szKohle(), eta: 40, start: ['chem', 'Kohle'],
    stufen: [['Kessel', 10, 'Abgas und Kesselverluste', 'therm'], ['Turbine', 46, 'Abwärme über Kondensator und Kühlturm', 'rot'], ['Generator', 1, 'Wärme im Generator', 'el'], ['Eigenbedarf', 3, 'Eigenbedarf (Mühlen, Pumpen)', null]],
    kette: [['chem', 'Kohle'], 'Verbrennung\nim Kessel', ['therm', 'heißer Dampf'], 'Dampf-\nturbine', ['rot', 'drehende Welle'], 'Generator', ['el', DRH]],
    info: 'Ursprung: Sonnenenergie, vor Millionen Jahren in Pflanzen gespeichert (fossiler Brennstoff). Die Rauchgasreinigung entfernt Staub, Schwefel- und Stickoxide – das klimaschädliche CO₂ bleibt.' },
  gas: { name: 'Gaskraftwerk (GuD)', knopf: '🔥 Gas (GuD)', mal: () => szGas(), eta: 58, start: ['chem', 'Erdgas'],
    stufen: [['Verbrennung', 8, 'Abgas über den Schornstein', 'therm'], ['Gas- und Dampfturbine', 31, 'Abwärme über Kondensator und Kühlturm', 'rot'], ['Generatoren', 1, 'Wärme in den Generatoren', 'el'], ['Eigenbedarf', 2, 'Eigenbedarf (Pumpen)', null]],
    kette: [['chem', 'Erdgas'], 'Verbrennung\n(Brennkammer)', ['therm', 'heißes Gas, Dampf'], 'Gas- und\nDampfturbine', ['rot', 'drehende Wellen'], 'Generatoren', ['el', DRH]],
    info: 'GuD = Gas und Dampf: Das heiße Abgas der Gasturbine (≈ 600 °C) erzeugt im Abhitzekessel Dampf für eine Dampfturbine. Die Wärme wird zweimal genutzt – darum der hohe Wirkungsgrad. Gaskraftwerke können schnell an- und abgefahren werden.' },
  atom: { name: 'Kernkraftwerk (Druckwasserreaktor)', knopf: '⚛ Kernkraft', mal: () => szAtom(), eta: 34, start: ['kern', 'Uran'],
    stufen: [['Reaktor', 1, 'Wärmeverluste', 'therm'], ['Turbine', 62, 'Abwärme über Kondensator und Kühlturm', 'rot'], ['Generator', 1, 'Wärme im Generator', 'el'], ['Eigenbedarf', 2, 'Eigenbedarf (Pumpen)', null]],
    kette: [['kern', 'Uran-235'], 'Kernspaltung\nim Reaktor', ['therm', 'Primärkreis, Dampf'], 'Dampf-\nturbine', ['rot', 'drehende Welle'], 'Generator', ['el', DRH]],
    info: 'Kernspaltung von Uran-235 setzt Wärme frei; Steuerstäbe regeln die Kettenreaktion. Kein CO₂ beim Betrieb, aber hochradioaktive Abfälle, die sehr lange sicher gelagert werden müssen. Deutschland hat im April 2023 die letzten Kernkraftwerke abgeschaltet.' },
  wasser: { name: 'Speicherwasserkraftwerk', knopf: '💧 Wasser', mal: () => szWasser(), eta: 89, start: ['lage', 'Wasser im Stausee'],
    stufen: [['Stollen, Rohr', 3, 'Reibung in Stollen und Rohr', 'kin'], ['Turbine', 6, 'Reibung, Wirbel, Restströmung', 'rot'], ['Generator', 2, 'Wärme im Generator', 'el']],
    kette: [['lage', 'Wasser im Stausee'], 'Druck-\nrohrleitung', ['kin', 'strömendes Wasser'], 'Turbine', ['rot', 'drehende Welle'], 'Generator', ['el', DRH]],
    info: 'Ursprung: Die Sonne verdunstet Wasser, Regen füllt den Stausee. Laufwasserkraftwerke an Flüssen nutzen wenig Fallhöhe, aber viel Wasser. Pumpspeicherwerke pumpen bei Stromüberschuss Wasser nach oben und speichern so Energie.' },
  wind: { name: 'Windkraftanlage', knopf: '🌬 Wind', mal: dt => szWind(dt), eta: 41, start: ['kin', 'Wind'],
    stufen: [['Rotor', 53, 'bleibt im Wind (höchstens 59 % nutzbar)', 'rot'], ['Getriebe, Lager', 2, 'Reibung in Getriebe und Lagern', null], ['Generator, Umrichter', 4, 'Wärme in Generator und Umrichter', 'el']],
    kette: [['kin', 'strömende Luft'], 'Rotor', ['rot', 'langsame Welle'], 'Getriebe', ['rot', 'schnelle Welle'], 'Generator,\nUmrichter', ['el', DRH]],
    info: 'Ursprung: Die Sonne erwärmt die Erde ungleich, so entsteht Wind. Der Wind darf nicht ganz abgebremst werden, sonst könnte er nicht abfließen: höchstens 59 % sind nutzbar (Betz-Gesetz). Viele Anlagen arbeiten ohne Getriebe mit großem Ringgenerator.' },
  pv: { name: 'Photovoltaikanlage', knopf: '☀ Photovoltaik', mal: dt => szPV(dt), eta: 19, start: ['strahl', 'Sonnenlicht'],
    stufen: [['Solarzelle', 80, 'Reflexion und Wärme im Modul', 'el'], ['Wechselrichter', 1, 'Wärme im Wechselrichter', null]],
    kette: [['strahl', 'Sonnenlicht'], 'Solarzelle', ['el', 'Gleichstrom'], 'Wechsel-\nrichter', ['el', 'Wechselstrom 50 Hz']],
    info: 'Keine bewegten Teile: Die Solarzelle wandelt Licht direkt in elektrische Energie um (Gleichstrom). Der Wechselrichter erzeugt daraus netzgerechten Wechselstrom. Nachts liefert die Anlage nichts, bei Wolken wenig.' } };

// Energieflussdiagramm (senkrecht): Verluste zweigen nach rechts ab, Breite ∝ Anteil
const sankey = (x, y, w, hh, d) => { karte(x, y, w, hh, 'Energieflussdiagramm');
  txt('gerundete Richtwerte', x + w - 14, y + 24, { px: 11.5, al: 'right', farbe: L.farbe('muted') });
  const s = 1.3, x0 = x + 104, r = 12, xE = x + 266, wl = []; let wid = 100, yy = y + 66, form = d.start[0];
  txt(`${d.start[1]}: ${EF[form][1]}`, x + 16, yy - 6, { px: 13, fett: 1, farbe: dk() ? L.farbe('text') : EF[form][0] });  const band = (y0, y1, f) => { c.fillStyle = vl(x0, 0, x0 + wid * s, 0, [EF[f][0], EF[f][0] + 'cc']); c.fillRect(x0, y0, wid * s, y1 - y0); };
  let seg = 26; band(yy, yy + seg, form); txt('100 %', x0 + 6, yy + 17, { px: 12, fett: 1, farbe: '#ffffff' });
  d.stufen.forEach(([wandler, v, name, neu]) => { const ys = yy + seg, wv = v * s, xb = x0 + wid * s; band(yy, ys, form);
    c.beginPath(); c.moveTo(xb, ys); c.arc(xb + r, ys, r, Math.PI, Math.PI / 2, true); c.lineTo(xE, ys + r); c.lineTo(xE + 11, ys + r + wv / 2); c.lineTo(xE, ys + r + wv); c.lineTo(xb + r, ys + r + wv);
    c.arc(xb + r, ys, r + wv, Math.PI / 2, Math.PI, false); c.closePath(); c.fillStyle = dk() ? '#64748b' : '#a8b3c1'; c.fill();
    const ly = ys + r + wv / 2; txt(v + ' %', xE + 16, ly - 2, { px: 13, fett: 1 }); umbruch(name, xE + 16, ly + 13, w - (xE - x) - 22, 13, { px: 11.5, farbe: L.farbe('muted') });
    wid -= v; if (neu) form = neu;
    wl.push([wandler, ys]);
    yy = ys; seg = Math.max(r + wv + 34, 54); });
  const ye = yy + 30; band(yy, ye, form); c.fillStyle = EF[form][0]; c.beginPath(); c.moveTo(x0 - 8, ye); c.lineTo(x0 + wid * s + 8, ye); c.lineTo(x0 + wid * s / 2, ye + 18); c.closePath(); c.fill();
  wl.forEach(([n, ys]) => { c.strokeStyle = L.farbe('muted'); c.lineWidth = 1; linie(x0 - 6, ys, x0, ys); umbruch(n, x0 - 9, ys + 4, 82, 13, { px: 11.5, fett: 1, al: 'right' }); });
  txt(`${EF[form][1]}: ≈ ${d.eta} %`, x + 16, ye + 40, { px: 14, fett: 1, farbe: dk() ? '#facc15' : EF.el[0] });
  txt(`Wirkungsgrad η ≈ ${d.eta} %`, x + 16, ye + 60, { px: 14, fett: 1 });
  txt('η = nutzbare Energie : zugeführte Energie', x + 16, y + hh - 16, { px: 12, farbe: L.farbe('muted') }); };
const kette = (x, y, w, hh, d) => { karte(x, y, w, hh, 'Energieumwandlungskette – ' + d.name);
  const boxen = d.kette.filter(e => Array.isArray(e)), n = boxen.length, aw = 118, bw = (w - 32 - (n - 1) * aw) / n, by = y + 40, bh = 66; let bx = x + 16;
  d.kette.forEach(e => { if (Array.isArray(e)) { const [f, det] = e; c.save(); c.shadowColor = 'rgba(0,0,0,.15)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = L.farbe('surface2'); rr(bx, by, bw, bh, 9); c.fill(); c.restore();
      c.fillStyle = EF[f][0]; rr(bx, by, 9, bh, 4); c.fill(); c.strokeStyle = EF[f][0]; c.lineWidth = 1.5; rr(bx, by, bw, bh, 9); c.stroke();
      txt(EF[f][1], bx + 18, by + 28, { px: 15, fett: 1, farbe: dk() && f !== 'el' ? L.farbe('text') : (dk() ? '#facc15' : EF[f][0]) }); txt(det, bx + 18, by + 50, { px: 13, farbe: L.farbe('muted') }); bx += bw;
    } else { const ay = by + bh / 2; c.strokeStyle = L.farbe('muted'); c.lineWidth = 3; linie(bx + 8, ay, bx + aw - 14, ay); pfeilSpitze(bx + aw - 10, ay, 0, 8, L.farbe('muted'));
      e.split('\n').forEach((zz, i, a) => txt(zz, bx + aw / 2 - 3, ay - 10 - (a.length - 1 - i) * 14, { px: 12, al: 'center', fett: 1 })); bx += aw; } });
  umbruch(d.info, x + 16, y + hh - 34, w - 32, 16, { px: 13, farbe: L.farbe('muted') }); };

// ---------- Teil 2: Transformator ----------
const tr = { N1: 600, N2: 1200, U1: 6, zu: true, RL: 28.8 };
const trWerte = () => { const U2 = tr.U1 * tr.N2 / tr.N1, I2 = tr.zu ? U2 / tr.RL : 0, I1 = I2 * tr.N2 / tr.N1; return { U2, I2, I1, P1: tr.U1 * I1, P2: U2 * I2 }; };
const OMEGA = 2 * Math.PI * .5; /* Zeitlupe: 50 Hz werden als 0,5 Hz gezeigt */
const bez = (p, s) => { const q = 1 - s; return [q * q * q * p[0] + 3 * q * q * s * p[2] + 3 * q * s * s * p[4] + s * s * s * p[6], q * q * q * p[1] + 3 * q * q * s * p[3] + 3 * q * s * s * p[5] + s * s * s * p[7]]; };
const kabel = (p, farbe, strom = 0) => { c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = farbe; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.stroke(); c.restore();
  for (const [x, y] of [[p[0], p[1]], [p[6], p[7]]]) { c.fillStyle = farbe; rr(x - 3.5, y - 9, 7, 10, 2); c.fill(); }
  if (strom > 0) { const a = Math.min(.035, strom * .025), n = 14; for (let i = 0; i < n; i++) { const s = L.clamp((i + .5) / n + a * Math.sin(OMEGA * T), .02, .98), [x, y] = bez(p, s); c.fillStyle = '#60a5fa'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); c.strokeStyle = '#1e3a8a'; c.lineWidth = .6; c.stroke(); } } };
const messgeraet = (x, y, w, hh, wert, einheit, art) => { M.schatten(c, x + w / 2, y + hh, w * 1.1, 5, .3);
  rr(x, y, w, hh, 8); c.fillStyle = vl(x, 0, x + w, 0, ['#ca8a04', '#facc15', '#ca8a04']); c.fill(); rr(x + 5, y + 5, w - 10, hh - 10, 6); c.fillStyle = vl(0, y, 0, y + hh, ['#374151', '#1f2937']); c.fill();
  rr(x + 10, y + 10, w - 20, 36, 3); c.fillStyle = '#b7c4a7'; c.fill(); c.strokeStyle = '#0f172a'; c.lineWidth = 1; c.stroke();
  txt(wert, x + w - 14, y + 32, { px: 17, fett: 1, al: 'right', farbe: '#111827' }); txt(einheit, x + w - 14, y + 43, { px: 9, farbe: '#111827', fett: 1, al: 'right' });
  c.fillStyle = rgr(x + w / 2, y + 66, 2, 14, ['#9ca3af', '#111827']); c.beginPath(); c.arc(x + w / 2, y + 66, 12, 0, 7); c.fill(); c.strokeStyle = '#e5e7eb'; c.lineWidth = 2; linie(x + w / 2, y + 66, x + w / 2 + 8, y + 58);
  txt(art, x + w / 2, y + 92, { px: 11, al: 'center', farbe: '#e5e7eb', fett: 1 });
  const bu = [[x + w * .3, y + hh - 16, '#111827'], [x + w * .7, y + hh - 16, '#b91c1c']]; bu.forEach(([bx, by, f]) => { c.fillStyle = f; c.beginPath(); c.arc(bx, by, 6, 0, 7); c.fill(); c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(bx, by, 2.2, 0, 7); c.fill(); }); return bu; };
const trGeo = { x0: 470, y0: 180, w: 330, hh: 292, lw: 62, yw: 62, dx: 40, dy: -26 };
const spule = (lx, N, nr) => { const { lw, dx, dy } = trGeo, Fx = lx - 26, Fy = 257, Fw = lw + 36, Fh = 146, Dx = dx + 16, Dy = dy - 10;
  const quader = (x, y, w, hh, front, oben, seite) => { pfad([x + w, y, x + w + Dx, y + Dy, x + w + Dx, y + hh + Dy, x + w, y + hh]); c.closePath(); c.fillStyle = seite; c.fill();
    pfad([x, y, x + w, y, x + w + Dx, y + Dy, x + Dx, y + Dy]); c.closePath(); c.fillStyle = oben; c.fill(); c.fillStyle = front; c.fillRect(x, y, w, hh); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .8; c.strokeRect(x, y, w, hh); };
  quader(Fx - 6, Fy + Fh, Fw + 12, 8, '#27272a', '#3f3f46', '#18181b');
  quader(Fx, Fy, Fw, Fh, vl(Fx, 0, Fx + Fw, 0, ['#7c2d12', '#c2410c', '#f59e0b', '#c2410c', '#7c2d12']), '#b45309', '#7c2d12');
  const n = L.clamp(Math.round(N / 50), 1, 48), p = Fh / n, lw2 = L.clamp(p * .78, 1.2, 9);
  c.save(); c.beginPath(); c.rect(Fx, Fy, Fw + Dx + 2, Fh + 2); c.clip();
  for (let i = 0; i < n; i++) { const y = Fy + (i + .5) * p; c.strokeStyle = '#9a3412'; c.lineWidth = lw2; linie(Fx, y + p * .22, Fx + Fw, y - p * .22); c.strokeStyle = 'rgba(253,230,138,.75)'; c.lineWidth = Math.max(.6, lw2 * .3); linie(Fx, y + p * .22 - lw2 * .25, Fx + Fw, y - p * .22 - lw2 * .25);
    c.strokeStyle = '#7c2d12'; c.lineWidth = lw2; linie(Fx + Fw, y - p * .22, Fx + Fw + Dx, y - p * .22 + Dy); }
  c.restore();
  quader(Fx - 6, Fy - 8, Fw + 12, 8, '#27272a', '#52525b', '#18181b');
  const so = [[Fx + 14, Fy + Fh + 4], [Fx + Fw - 14, Fy + Fh + 4]];
  so.forEach(([x, y]) => { c.fillStyle = '#52525b'; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill(); c.fillStyle = '#111827'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(x, y, 1.5, 0, 7); c.fill(); });
  rr(Fx + Fw / 2 - 30, Fy + Fh / 2 - 15, 60, 30, 3); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.strokeStyle = '#334155'; c.lineWidth = 1; c.stroke();
  txt(`N${nr} = ${N}`, Fx + Fw / 2, Fy + Fh / 2 + 5, { px: 13, fett: 1, al: 'center', farbe: '#0f172a' });
  return so; };
const kern = (nurJoch) => { const { x0, y0, w, hh, lw, yw, dx, dy } = trGeo;
  const top = () => { pfad([x0, y0, x0 + w, y0, x0 + w + dx, y0 + dy, x0 + dx, y0 + dy]); c.closePath(); c.fillStyle = '#8d97a3'; c.fill(); c.strokeStyle = 'rgba(30,35,45,.35)'; c.lineWidth = .6;
    for (let k = 1; k < 18; k++) { const f = k / 18; linie(x0 + f * dx, y0 + f * dy, x0 + w + f * dx, y0 + f * dy); } };
  const seite = (yA, yB) => { pfad([x0 + w, yA, x0 + w + dx, yA + dy, x0 + w + dx, yB + dy, x0 + w, yB]); c.closePath(); c.fillStyle = '#353d48'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .6;
    for (let k = 1; k < 18; k++) { const f = k / 18; linie(x0 + w + f * dx, yA + f * dy, x0 + w + f * dx, yB + f * dy); } };
  const front = (yA, yB, fenster) => { c.beginPath(); c.rect(x0, yA, w, yB - yA); if (fenster) c.rect(x0 + lw, y0 + yw, w - 2 * lw, hh - 2 * yw); c.fillStyle = vl(x0, y0, x0 + w, y0 + hh, ['#5d6774', '#949eab', '#69737f', '#525b67']); c.fill('evenodd'); c.strokeStyle = '#1f2630'; c.lineWidth = 1; c.stroke(); };
  if (nurJoch) { seite(y0, y0 + yw); front(y0, y0 + yw, false); top();
    for (const sx of [x0 + 80, x0 + w - 80]) { const [px, py] = [sx + dx * .5, y0 + dy * .5]; c.fillStyle = M.metall(c, px - 6, 0, 12, 0); c.fillRect(px - 6, py - 14, 12, 14); c.fillStyle = '#111827'; c.beginPath(); c.ellipse(px, py - 14, 9, 4, 0, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(15,20,28,.8)'; c.lineWidth = 1.2; linie(x0, y0 + yw, x0 + w, y0 + yw); return; }
  M.schatten(c, x0 + w / 2 + 20, y0 + hh, w * 1.2, 10, .35);
  seite(y0, y0 + hh);
  pfad([x0 + lw, y0 + yw, x0 + lw + dx, y0 + yw + dy, x0 + lw + dx, y0 + hh - yw + dy, x0 + lw, y0 + hh - yw]); c.closePath(); c.fillStyle = '#2a313b'; c.fill();
  pfad([x0 + lw, y0 + hh - yw, x0 + w - lw, y0 + hh - yw, x0 + w - lw + dx, y0 + hh - yw + dy, x0 + lw + dx, y0 + hh - yw + dy]); c.closePath(); c.fillStyle = '#7d8793'; c.fill();
  c.strokeStyle = 'rgba(30,35,45,.35)'; c.lineWidth = .6; for (let k = 1; k < 18; k++) { const f = k / 18; linie(x0 + lw + f * dx, y0 + hh - yw + f * dy, x0 + w - lw + f * dx, y0 + hh - yw + f * dy); }
  front(y0, y0 + hh, true); top(); };
const fluss = phi => { const { x0, y0, w, hh, lw, yw } = trGeo, a = Math.abs(phi); if (a < .05) return; const col = `rgba(192,38,211,${(.25 + .7 * a).toFixed(2)})`;
  for (let i = 0; i < 5; i++) { const x = x0 + lw / 2 + 40 + i * (w - lw - 80) / 4; pfeilSpitze(x, y0 + yw / 2, phi > 0 ? 0 : Math.PI, 7 + 4 * a, col); pfeilSpitze(x, y0 + hh - yw / 2, phi > 0 ? Math.PI : 0, 7 + 4 * a, col); }
  pfeilSpitze(x0 + lw / 2, y0 + hh - yw / 2 - 14, phi > 0 ? -Math.PI / 2 : Math.PI / 2, 7 + 4 * a, col); pfeilSpitze(x0 + w - lw / 2, y0 + yw / 2 + 14, phi > 0 ? Math.PI / 2 : -Math.PI / 2, 7 + 4 * a, col);
  txt('Φ', x0 + w / 2, y0 + yw / 2 - 12, { px: 15, fett: 1, al: 'center', farbe: col }); };
const schalter = { x: 1062, y: 448 };
const malTrafo = () => { const W2 = trWerte(), ph = OMEGA * T, u1 = Math.sin(ph), phi = -Math.cos(ph);
  bildfeld(10, 10, 1230, 550, () => { c.save(); c.translate(10, 10); M.labor(c, 1230, 550, .84); c.restore();
    // Netzgerät (Kleinspannung, Wechselspannung)
    const nx = 36, ny = 332; M.schatten(c, nx + 100, 472, 220, 6, .3); rr(nx, ny, 200, 140, 8); c.fillStyle = vl(0, ny, 0, ny + 140, ['#e5e7eb', '#cbd5e1', '#94a3b8']); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke();
    rr(nx + 14, ny + 16, 110, 36, 4); c.fillStyle = '#0b1220'; c.fill(); txt(z(tr.U1, 1) + ' V ~', nx + 116, ny + 42, { px: 20, fett: 1, al: 'right', farbe: '#4ade80' });
    c.fillStyle = rgr(nx + 160, ny + 36, 2, 20, ['#f3f4f6', '#374151']); c.beginPath(); c.arc(nx + 160, ny + 36, 18, 0, 7); c.fill(); c.strokeStyle = '#111827'; c.lineWidth = 2.5; const ka = -2.4 + tr.U1 / 12 * 4.8; linie(nx + 160, ny + 36, nx + 160 + 13 * Math.cos(ka), ny + 36 + 13 * Math.sin(ka));
    txt('Netzgerät  Wechselspannung 0 … 12 V', nx + 14, ny + 72, { px: 11, fett: 1, farbe: '#1f2937' }); const nb = [[nx + 140, ny + 112], [nx + 176, ny + 112]];
    nb.forEach(([x, y]) => { c.fillStyle = '#ca8a04'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); }); txt('~', nx + 158, ny + 116, { px: 16, al: 'center', fett: 1, farbe: '#1f2937' });
    const A1 = messgeraet(250, 362, 86, 110, z(W2.I1, W2.I1 < 10 ? 2 : 1), 'A ~', 'I1'), V1 = messgeraet(348, 362, 86, 110, z(tr.U1, 1), 'V ~', 'U1');
    kern(false); const s1 = spule(trGeo.x0, tr.N1, 1), s2 = spule(trGeo.x0 + trGeo.w - trGeo.lw, tr.N2, 2); kern(true); fluss(phi);
    const V2 = messgeraet(888, 362, 86, 110, z(W2.U2, W2.U2 < 100 ? 1 : 0), 'V ~', 'U2'), A2 = messgeraet(986, 362, 86, 110, z(W2.I2, 2), 'A ~', 'I2');
    // Schalter (antippbar) und Lampe 12 V / 5 W
    const sx = schalter.x + 30, sy = schalter.y; M.schatten(c, sx + 40, 472, 110, 4, .3); M.holz(c, k => { k.beginPath(); k.rect(sx, 452, 82, 20); }, sx, 452, 82, 20);
    for (const px of [sx + 12, sx + 70]) { c.fillStyle = M.metall(c, px - 6, 0, 12, 0, false, 'messing'); c.fillRect(px - 6, 438, 12, 14); }
    c.save(); c.translate(sx + 12, 440); c.rotate(tr.zu ? 0 : -.6); c.fillStyle = M.metall(c, 0, -3, 0, 6, true, 'kupfer'); rr(0, -3, 62, 6, 2); c.fill(); c.fillStyle = '#111827'; rr(54, -7, 16, 14, 4); c.fill(); c.restore();
    txt(tr.zu ? 'Schalter: ein' : 'Schalter: aus', sx + 41, 424, { px: 13, al: 'center', fett: 1, halo: 1 });
    const lx = 1196, hell = L.clamp(W2.P2 / 5, 0, 1.8); M.schatten(c, lx, 472, 70, 4, .3); rr(lx - 30, 456, 60, 16, 3); c.fillStyle = '#1f2937'; c.fill(); c.fillStyle = M.metall(c, lx - 9, 0, 18, 0, false, 'messing'); c.fillRect(lx - 9, 430, 18, 26);
    if (hell > .02) M.leuchten(c, lx, 408, 40 + 50 * hell, [255, 214, 120], Math.min(.9, .3 + hell * .5));
    c.fillStyle = `rgba(${hell > .02 ? '255,240,200' : '220,230,240'},${hell > .02 ? Math.min(.95, .35 + hell * .5).toFixed(2) : '.35'})`; c.beginPath(); c.arc(lx, 410, 18, 0, 7); c.fill(); c.strokeStyle = 'rgba(100,116,139,.8)'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = hell > .05 ? '#fff7d6' : '#57534e'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(lx - 5, 428); c.lineTo(lx - 5, 412); for (let i = 0; i < 6; i++) c.lineTo(lx - 5 + i * 2 + 1, 408 + (i % 2 ? 3 : -3)); c.lineTo(lx + 5, 412); c.lineTo(lx + 5, 428); c.stroke();
    // Leitungen: Hauptstromkreise mit Elektronen, Messleitungen ohne
    const k = (a, b, f, i, up = 60) => kabel([a[0], a[1], a[0], a[1] + (a[1] < 300 ? -up : 40), b[0], b[1] + (b[1] < 300 ? -up : 40), b[0], b[1]], f, i);
    k(nb[0], A1[0], '#1f2937', W2.I1); k(A1[1], s1[0], '#dc2626', W2.I1, 90); k(nb[1], s1[1], '#2563eb', W2.I1, 50);
    k(V1[0], s1[0], '#111827', 0, 70); k(V1[1], s1[1], '#b91c1c', 0, 40);
    k(s2[0], V2[0], '#111827', 0, 40); k(s2[1], V2[1], '#b91c1c', 0, 70);
    k(s2[0], A2[0], '#16a34a', W2.I2, 90); k(A2[1], [sx + 12, 444], '#dc2626', W2.I2, 30); k([sx + 70, 444], [lx - 22, 462], '#2563eb', W2.I2, 20); k([lx + 22, 462], s2[1], '#2563eb', W2.I2, 110);
    etikett('Eisenkern aus Blechpaket\n(U-Kern mit Joch)', 560, 150, 600, 196, { fett: 1 }); etikett('Primärspule', 470, 236, 470, 254); etikett('Sekundärspule', 770, 236, 790, 254);
    if (W2.U2 > 25) { c.fillStyle = dk() ? 'rgba(127,29,29,.92)' : 'rgba(254,226,226,.96)'; rr(690, 26, 540, 58, 10); c.fill(); c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.stroke();
      txt(`⚠ U2 = ${z(W2.U2, 0)} V – über der Kleinspannung!`, 706, 50, { px: 15, fett: 1, farbe: dk() ? '#fecaca' : '#991b1b' });
      txt(W2.U2 > 50 ? 'Berührungsgefährlich. Im Schülerversuch höchstens 25 V ~ (nur Simulation).' : 'Im Schülerversuch sind höchstens 25 V Wechselspannung erlaubt.', 706, 72, { px: 13, farbe: dk() ? '#fecaca' : '#991b1b' }); }
    if (hell > 1.3) txt('Lampe überlastet!', lx + 28, 368, { px: 13, al: 'right', fett: 1, farbe: '#dc2626', halo: 1 });
    txt('Elektronen (blau) schwingen hin und her: Wechselstrom 50 Hz, hier stark verlangsamt.', 24, 36, { px: 13, halo: 1 });
    txt('Magnetischer Fluss Φ im Eisenkern (violett) wechselt ebenfalls die Richtung.', 24, 54, { px: 13, halo: 1, farbe: dk() ? '#f0abfc' : '#86198f' });
  });
  // Oszilloskop
  karte(10, 572, 510, 188, 'Spannungsverlauf (Zeitlupe)'); const ox = 30, oy = 606, ow = 470, oh = 140, my = oy + oh / 2;
  c.fillStyle = '#0b1220'; rr(ox, oy, ow, oh, 6); c.fill(); c.strokeStyle = 'rgba(74,222,128,.15)'; c.lineWidth = 1; for (let i = 1; i < 10; i++) linie(ox + i * ow / 10, oy, ox + i * ow / 10, oy + oh); for (let i = 1; i < 6; i++) linie(ox, oy + i * oh / 6, ox + ow, oy + i * oh / 6);
  const m = Math.max(tr.U1, W2.U2) * Math.SQRT2, sk = (oh / 2 - 8) / m;
  [[tr.U1, '#60a5fa', 'u1'], [W2.U2, '#fb923c', 'u2']].forEach(([U, f, n], j) => { c.strokeStyle = f; c.lineWidth = 2.2; c.beginPath(); for (let x = 0; x <= ow; x += 3) { const y = my - U * Math.SQRT2 * sk * Math.sin(x / ow * 4 * Math.PI - ph); x ? c.lineTo(ox + x, y) : c.moveTo(ox + x, y); } c.stroke();
    txt(`${n}: Effektivwert ${z(U, U < 100 ? 1 : 0)} V`, ox + 10 + j * 220, oy + 16, { px: 12, fett: 1, farbe: f }); });
  // Rechnung
  karte(532, 572, 708, 188, 'Idealer Transformator'); const ue = tr.N2 / tr.N1, art = ue > 1.001 ? 'Aufwärtstransformator (U2 > U1)' : ue < .999 ? 'Abwärtstransformator (U2 < U1)' : 'Übersetzung 1 : 1';
  const zl = [`N2 : N1 = ${tr.N2} : ${tr.N1} = ${L.zk(ue, 3)}   →   ${art}`, `U2 : U1 = N2 : N1   →   U2 = ${z(tr.U1, 1)} V · ${L.zk(ue, 3)} = ${z(W2.U2, 2)} V`,
    tr.zu ? `I2 = U2 : R(Lampe) = ${z(W2.U2, 2)} V : 28,8 Ω = ${z(W2.I2, 2)} A` : 'Schalter aus: kein Strom im Sekundärkreis (I2 = 0, I1 ≈ 0)',
    `I1 : I2 = N2 : N1   →   I1 = ${z(W2.I2, 2)} A · ${L.zk(ue, 3)} = ${z(W2.I1, 2)} A`, `P1 = U1 · I1 = ${z(W2.P1, 2)} W   =   P2 = U2 · I2 = ${z(W2.P2, 2)} W`];
  zl.forEach((s, i) => txt(s, 550, 624 + i * 25, { px: 15, fett: i === 0 }));
  txt('Reale Transformatoren: kleine Verluste im Kern und in den Wicklungen (Wirkungsgrad großer Trafos über 99 %).', 550, 746, { px: 12, farbe: L.farbe('muted') }); };

// Warum Hochspannung? P = 10 MW über eine Leitung mit R = 5 Ω
const HS = { P: 10e6, R: 5, U: 110, stufen: [.4, 10, 20, 110, 220, 380] };
const hsWerte = U => { const I = HS.P / (U * 1000), PV = I * I * HS.R; return { I, PV, f: PV / HS.P }; };
const leistung = w => w >= 1e9 ? z(w / 1e9, 2) + ' GW' : w >= 1e6 ? z(w / 1e6, 2) + ' MW' : w >= 1e3 ? z(w / 1e3, 1) + ' kW' : z(w, 0) + ' W';
const strom = i => i >= 1000 ? L.zk(Math.round(i), 0).replace(/,.*/, '') + ' A' : z(i, i < 100 ? 1 : 0) + ' A';
const malHochsp = () => { const w = hsWerte(HS.U), f = Math.min(1, w.f), gy = 380;
  bildfeld(10, 10, 1230, 430, () => { himmel(10, 10, 1230, gy); huegel(10, 1230, gy, 50, 51, dk() ? '#22344a' : '#b7cbd9'); erde(10, gy, 1230, 60);
    kuehlturm(90, 200, 340, gy, { s: .55, innen: false }); rr(140, 290, 60, 90, 2); c.fillStyle = vl(140, 0, 200, 0, ['#94a3b8', '#e2e8f0', '#94a3b8']); c.fill(); trafoGross(240, gy, .6);
    const masten = [340, 560, 780, 1000], top = gy - 200, ly = [top + 40, top + 62, top + 84];
    masten.forEach(x => { c.strokeStyle = '#7d858c'; c.lineWidth = 2.4; linie(x - 22, gy, x - 4, top); linie(x + 22, gy, x + 4, top); c.lineWidth = 1; for (let y = gy; y > top + 10; y -= 18) { const b = 4 + (y - top) / 200 * 18; linie(x - b, y, x + b * .9, y - 18); linie(x + b, y, x - b * .9, y - 18); }
      c.lineWidth = 2; for (const yy of ly) { linie(x - 34, yy - 8, x + 34, yy - 8); c.fillStyle = '#9a4b22'; c.fillRect(x - 33, yy - 8, 3, 10); c.fillRect(x + 30, yy - 8, 3, 10); } });
    const glut = f < .001 ? (dk() ? '#cbd5e1' : '#4b5563') : `rgb(${Math.round(120 + 135 * Math.min(1, f * 4))},${Math.round(110 - 60 * Math.min(1, f * 3) + 120 * Math.max(0, f - .5))},${Math.round(110 - 90 * Math.min(1, f * 3))})`;
    const xs = [250].concat(masten.map(x => x - 32), [1100]);
    for (const yy of ly) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + (i ? 64 : 0), b = xs[i + 1], ya = i ? yy : gy - 42, yb = i === xs.length - 2 ? gy - 66 : yy; c.save(); if (f > .01) { c.shadowColor = 'rgba(239,68,68,.9)'; c.shadowBlur = 4 + 18 * f; }
      c.strokeStyle = glut; c.lineWidth = 1.6 + 2.5 * f; c.beginPath(); c.moveTo(a, ya); c.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 + 26, b, yb); c.stroke(); c.restore();
      if (f > .02) { c.strokeStyle = `rgba(254,202,202,${(.6 * f).toFixed(2)})`; c.lineWidth = 1; for (let k = 0; k < 3; k++) { const xm = a + (b - a) * (.25 + k * .25), ph = T * 3 + k + i; c.beginPath(); for (let q = 0; q < 20; q++) c.lineTo(xm + Math.sin(ph + q * .6) * 3, yy + 14 - q * 1.6 - ((T * 20) % 10)); c.stroke(); } } }
    for (let i = 0; i < 6; i++) { const hx = 1110 + (i % 3) * 40, hy = gy - 40 - Math.floor(i / 3) * 52; c.fillStyle = dk() ? '#57534e' : '#e7e5e4'; c.fillRect(hx, hy, 34, 40); c.fillStyle = '#7f1d1d'; pfad([hx - 4, hy, hx + 17, hy - 16, hx + 38, hy]); c.closePath(); c.fill();
      const an = (1 - f) > (i + .5) / 6; c.fillStyle = an ? '#fde047' : (dk() ? '#1f2937' : '#64748b'); c.fillRect(hx + 6, hy + 10, 9, 9); c.fillRect(hx + 20, hy + 10, 9, 9); if (an) M.leuchten(c, hx + 17, hy + 15, 22, [253, 224, 71], .35); }
    etikett('Kraftwerk mit Maschinentrafo', 40, 410, null, null, { fett: 1 }); etikett('Stadt (Verbraucher)', 1100, 410, null, null, { fett: 1 });
    rr(330, 30, 600, 92, 12); c.fillStyle = dk() ? 'rgba(17,24,39,.85)' : 'rgba(255,255,255,.88)'; c.fill(); c.strokeStyle = L.farbe('line'); c.stroke();
    txt(`Übertragungsspannung U = ${HS.U < 1 ? '400 V' : HS.U + ' kV'}`, 350, 58, { px: 18, fett: 1 });
    txt(`Stromstärke I = P : U = 10 MW : ${HS.U < 1 ? '0,4 kV' : HS.U + ' kV'} = ${strom(w.I)}`, 350, 84, { px: 15 });
    txt(`Leitungsverlust P_V = I² · R = ${leistung(w.PV)}  (${w.f > 1 ? 'mehr als die ganze Leistung – unmöglich!' : z(w.f * 100, w.f < .01 ? 3 : 1) + ' % von 10 MW'})`, 350, 108, { px: 15, fett: 1, farbe: w.f > .05 ? '#dc2626' : (dk() ? '#4ade80' : '#15803d') }); });
  karte(10, 452, 1230, 308, 'Vergleich: 10 MW über dieselbe Leitung (R = 5 Ω, vereinfachtes Modell)');
  const kx = [30, 190, 360, 560, 760], ky = 500; ['Spannung U', 'Stromstärke I = P : U', 'Verlust P_V = I² · R', 'Anteil der Leistung, der als Wärme verloren geht'].forEach((s, i) => txt(s, kx[i], ky, { px: 13, fett: 1, farbe: L.farbe('muted') }));
  HS.stufen.forEach((U, j) => { const q = hsWerte(U), y = ky + 34 + j * 36, an = U === HS.U; if (an) { c.fillStyle = L.farbe('acc-soft'); rr(20, y - 22, 1210, 32, 8); c.fill(); }
    txt(U < 1 ? '400 V' : U + ' kV', kx[0], y, { px: 15, fett: an }); txt(strom(q.I), kx[1], y, { px: 15, fett: an }); txt(leistung(q.PV), kx[2], y, { px: 15, fett: an });
    const bw = Math.max(3, 480 * Math.min(1, q.f)); c.fillStyle = L.farbe('surface2'); rr(kx[3], y - 14, 480, 16, 4); c.fill(); c.fillStyle = q.f > .05 ? '#dc2626' : '#16a34a'; rr(kx[3], y - 14, bw, 16, Math.min(4, bw / 2)); c.fill();
    txt(q.f > 1 ? '> 100 % – unmöglich' : z(q.f * 100, q.f < .01 ? 3 : 1) + ' %', kx[3] + 492, y, { px: 14, fett: an }); });
  txt('Doppelte Spannung → halbe Stromstärke → nur ein Viertel der Verluste. Deshalb wird über weite Strecken mit Hoch- und Höchstspannung übertragen.', 30, 748, { px: 14, fett: 1 }); };

// ---------- Teil 3: Stromnetz ----------
const DX = .3, DY = -.17, tiefe = (x, y, d) => [x + DX * d, y + DY * d];
const STAHL = () => dk() ? '#9aa3ab' : '#6f7880';
const isolator = (x, y, l, b = 2.2, nach = 1) => { c.strokeStyle = '#6b7280'; c.lineWidth = 1; linie(x, y, x, y + nach * l);
  for (let k = 2; k < l - 1; k += 2) { const yy = y + nach * k; c.fillStyle = vl(x - b * 1.6, 0, x + b * 1.6, 0, ['#4b5563', '#a8b0b8', '#4b5563']); c.beginPath(); c.ellipse(x, yy, b * 1.5, .9, 0, 0, 7); c.fill(); } };
const mastDonau = (x, gy, H) => { const yA = gy - H * .64, yB = gy - H * .82, lA = H * .3, lB = H * .19, li = Math.max(8, H * .085), pkt = [];
  for (const s of [1, -1]) pkt.push([yA, s * lA], [yA, s * lA * .55], [yB, s * lB]);
  return { art: 'donau', x, gy, H, yA, yB, lA, lB, li, pkt, leiter: pkt.map(([py, d]) => { const [tx, ty] = tiefe(x, py, d); return [tx, ty + li, d]; }), spitze: [x, gy - H] }; };
const mastBeton = (x, gy, H) => { const yA = gy - H * .86, l = H * .2, li = 8, pkt = [[yA, l], [yA - H * .1, 0], [yA, -l]];
  return { art: 'beton', x, gy, H, yA, l, li, pkt, leiter: pkt.map(([py, d]) => { const [tx, ty] = tiefe(x, py, d); return [tx, ty - li, d]; }) }; };
const mastArm = (m, py, d) => { const [tx, ty] = tiefe(m.x, py, d), ah = m.H * .028; c.strokeStyle = STAHL(); c.lineWidth = 2; linie(m.x, py, tx, ty); linie(m.x, py + ah, tx, ty);
  c.lineWidth = .7; for (let f = .15; f < .95; f += .17) { const [ax, ay] = tiefe(m.x, py, d * f), [bx, by] = tiefe(m.x, py + ah * (1 - f - .1), d * (f + .09)); linie(ax, ay, bx, by + ah * (1 - f) * .0); } };
const mastTeil = (m, teil) => { const { x, gy, H } = m;
  if (m.art === 'donau') {
    if (teil !== 'koerper') { const s = teil === 'hinten' ? 1 : -1; mastArm(m, m.yA, s * m.lA); mastArm(m, m.yB, s * m.lB);
      m.pkt.forEach(([py, d], i) => { if (Math.sign(d) !== s) return; const [tx, ty] = tiefe(x, py, d); isolator(tx, ty, m.li); }); return; }
    const bw = H * .11, tw = H * .035, yT = m.yB - H * .06; c.strokeStyle = STAHL(); c.lineWidth = 2;
    linie(x - bw, gy, x - tw, yT); linie(x + bw, gy, x + tw, yT); linie(x - tw, yT, x - 2, gy - H + 4); linie(x + tw, yT, x + 2, gy - H + 4);
    c.lineWidth = .8; let y = gy; while (y > yT + 4) { const f = (gy - y) / (gy - yT), b = bw + (tw - bw) * f, y2 = y - Math.max(8, b * 1.5), f2 = (gy - y2) / (gy - yT), b2 = bw + (tw - bw) * Math.min(1, f2); linie(x - b, y, x + b2, Math.max(y2, yT)); linie(x + b, y, x - b2, Math.max(y2, yT)); linie(x - b, y, x + b, y); y = y2; }
    c.fillStyle = dk() ? '#64748b' : '#9ca3af'; c.fillRect(x - bw - 4, gy - 3, 8, 4); c.fillRect(x + bw - 4, gy - 3, 8, 4); return; }
  if (teil === 'koerper') { const b0 = H * .045, b1 = H * .022; c.fillStyle = vl(x - b0, 0, x + b0, 0, dk() ? ['#6b7076', '#9aa0a6', '#5a5f65'] : ['#a3a7ab', '#e3e5e7', '#8d9196']);
    pfad([x - b0, gy, x + b0, gy, x + b1, gy - H, x - b1, gy - H]); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,44,50,.5)'; c.lineWidth = .8; c.stroke();
    const [ax, ay] = tiefe(x, m.yA, -m.l * 1.15), [bx, by] = tiefe(x, m.yA, m.l * 1.15); c.strokeStyle = STAHL(); c.lineWidth = 2.4; linie(ax, ay, bx, by);
    m.pkt.forEach(([py, d]) => { const [tx, ty] = tiefe(x, py, d); c.fillStyle = vl(tx - 3, 0, tx + 3, 0, ['#5a2a14', '#c2703f', '#5a2a14']); for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(tx, ty - 2 - k * 2.6, 3.4 - k * .5, 1.2, 0, 0, 7); c.fill(); } c.fillRect(tx - 1.2, ty - m.li, 2.4, m.li); }); } };
const durchhang = (a, b, sag, farbe, lw = 1.2, buendel = 1) => { for (let k = 0; k < buendel; k++) { const o = (k - (buendel - 1) / 2) * 2.2; c.strokeStyle = farbe; c.lineWidth = lw; c.beginPath(); c.moveTo(a[0], a[1] + o); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag + o, b[0], b[1] + o); c.stroke(); } };
const portal = (x, gy, hgt, tiefen, li = 6) => { const dm = Math.max(...tiefen.map(Math.abs)) + 6, ty = gy - hgt;
  c.strokeStyle = STAHL(); for (const d of [dm, -dm]) { const [bx, by] = tiefe(x, gy, d), [tx2, ty2] = tiefe(x, ty, d); c.lineWidth = 2; linie(bx - 2, by, tx2 - 1, ty2); linie(bx + 2, by, tx2 + 1, ty2); c.lineWidth = .6; for (let f = 0; f < 1; f += .12) { const y1 = by + (ty2 - by) * f, y2 = by + (ty2 - by) * (f + .12); linie(bx - 2, y1, bx + 2, y2); } }
  const [a1, a2] = tiefe(x, ty, -dm), [b1, b2] = tiefe(x, ty, dm); c.lineWidth = 2.6; linie(a1, a2, b1, b2);
  return tiefen.map(d => { const [px, py] = tiefe(x, ty, d); isolator(px, py, li, 1.6); return [px, py + li, d]; }); };
const NETZ = [
  { id: 'kw', nr: 1, titel: 'Kraftwerk', u: 'Generatorspannung ≈ 10–27 kV', ebene: 'erz', m: [92, 196], box: [14, 196, 178, 440],
    text: 'Der Generator erzeugt Drehstrom: drei Wechselspannungen mit 50 Hz. Große Kraftwerke speisen ins Höchstspannungsnetz ein, Wind- und Solarparks meist ins Mittel- oder Hochspannungsnetz.' },
  { id: 'mt', nr: 2, titel: 'Maschinentransformator', u: 'z. B. 21 kV → 380 kV', ebene: 'erz', m: [200, 318], box: [178, 318, 246, 440],
    text: 'Er spannt die Generatorspannung hoch. Bei gleicher Leistung fließt dann ein viel kleinerer Strom – die Leitungsverluste (P_V = I² · R) sinken stark.' },
  { id: 'hoe', nr: 3, titel: 'Höchstspannung 380 kV / 220 kV', u: 'Übertragungsnetz', ebene: 'hoe', m: [362, 104], box: [246, 96, 462, 440],
    text: 'Freileitungen auf Stahlgittermasten (meist 50–80 m hoch) übertragen die Energie über weite Strecken, auch zu den Nachbarländern. Die Leiterseile aus Aluminium mit Stahlkern hängen an langen Isolatoren, bei 380 kV vier Seile je Leiter im Bündel. Das oberste Seil (Erdseil) schützt vor Blitzeinschlag.' },
  { id: 'uw1', nr: 4, titel: 'Umspannwerk 380 kV / 110 kV', u: 'Transformator, Schalter, Sammelschienen', ebene: 'hoe', m: [520, 286], box: [462, 286, 590, 440],
    text: 'Großtransformatoren spannen auf 110 kV herunter. Leistungsschalter und Trenner schalten Leitungen zu oder ab, Messwandler überwachen Strom und Spannung. Betreten verboten – Lebensgefahr!' },
  { id: 'hs', nr: 5, titel: 'Hochspannung 110 kV', u: 'überregionales Verteilnetz', ebene: 'hs', m: [676, 208], box: [590, 200, 766, 440],
    text: 'Das 110-kV-Netz verteilt die Energie in Regionen und Großstädte; große Industriebetriebe sind direkt angeschlossen. Freileitung auf kleineren Gittermasten oder als Erdkabel.' },
  { id: 'uw2', nr: 6, titel: 'Umspannwerk 110 kV / 20 kV', u: 'Transformator', ebene: 'hs', m: [815, 322], box: [766, 322, 870, 440],
    text: 'Hier wird auf Mittelspannung (meist 10 oder 20 kV) heruntergespannt. Von hier gehen viele Mittelspannungsleitungen in die Orte.' },
  { id: 'ms', nr: 7, titel: 'Mittelspannung 10–20 kV', u: 'Verteilnetz in Städten und Gemeinden', ebene: 'ms', m: [932, 278], box: [870, 270, 994, 540],
    text: 'Auf dem Land Freileitung auf Beton- oder Holzmasten mit Stützisolatoren, in Städten fast nur Erdkabel. Am Kabelendmast geht die Freileitung in ein Erdkabel über. Angeschlossen sind Ortsnetzstationen, Betriebe, Krankenhäuser, Windparks.' },
  { id: 'ons', nr: 8, titel: 'Ortsnetzstation 20 kV / 0,4 kV', u: 'Transformator z. B. 630 kVA', ebene: 'ns', m: [1042, 352], box: [994, 352, 1090, 444],
    text: 'Kleines Gebäude im Wohngebiet mit Transformator, Mittelspannungs-Schaltanlage und Niederspannungsverteilung mit Sicherungen. Von hier führen die Kabel in die Straßen.' },
  { id: 'ns', nr: 9, titel: 'Niederspannung 400 V / 230 V', u: 'Ortsnetz (Erdkabel)', ebene: 'ns', m: [1092, 520], box: [994, 444, 1112, 540],
    text: 'Erdkabel unter dem Gehweg (etwa 0,6–0,8 m tief) mit vier Leitern: drei Außenleiter L1, L2, L3 und PEN. Zwischen zwei Außenleitern liegen 400 V, zwischen Außenleiter und Neutralleiter 230 V.' },
  { id: 'hak', nr: 10, titel: 'Hausanschluss', u: 'Hausanschlusskasten (HAK)', ebene: 'ns', m: [1180, 216], box: [1112, 216, 1240, 540],
    text: 'Das Kabel kommt durch eine dichte Hauseinführung in den Hausanschlusskasten mit Sicherungen. Er trennt das Netz des Netzbetreibers von der Hausinstallation (Zähler, Verteiler, Leitungen). Arbeiten daran nur durch Elektrofachkräfte!' }];
const EBENE = { erz: ['#7c3aed', 'Erzeugung'], hoe: ['#dc2626', 'Höchstspannung 380/220 kV'], hs: ['#ea580c', 'Hochspannung 110 kV'], ms: ['#16a34a', 'Mittelspannung 10–20 kV'], ns: ['#2563eb', 'Niederspannung 400/230 V'] };
let netzWahl = 'kw';
const flussPunkte = (a, b, sag, farbe, n, tempo) => { for (let k = 0; k < n; k++) { const s = ((T * tempo + k / n) % 1), q = 1 - s, x = q * q * a[0] + 2 * q * s * (a[0] + b[0]) / 2 + s * s * b[0], y = q * q * a[1] + 2 * q * s * ((a[1] + b[1]) / 2 + sag) + s * s * b[1];
  c.fillStyle = farbe; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } };
const malNetz = () => { const gy = 440, sel = NETZ.find(s => s.id === netzWahl) || NETZ[0], dkk = dk(), seil = dkk ? '#cbd5e1' : '#525b66';
  bildfeld(10, 10, 1230, 530, () => {
    himmel(10, 10, 1230, gy - 10); huegel(10, 1230, gy, 70, 61, dkk ? '#22344a' : '#bccddb'); huegel(10, 1230, gy, 34, 67, dkk ? '#253b2c' : '#a3c290'); erde(10, gy, 1230, 100);
    let xe = 14; [['erz', 232], ['hoe', 344], ['hs', 280], ['ms', 140], ['ns', 230]].forEach(([e, w]) => { c.fillStyle = EBENE[e][0]; rr(xe, 16, w - 4, 22, 6); c.fill(); txt(EBENE[e][1], xe + (w - 4) / 2, 32, { px: 12, fett: 1, al: 'center', farbe: '#ffffff' }); xe += w; });
    // Kraftwerk
    kuehlturm(52, 248, 410, gy, { s: .5, innen: false }); schornstein(108, 214, gy, 9, .3);
    rr(98, 300, 44, 140, 2); c.fillStyle = vl(98, 0, 142, 0, ['#94a3b8', '#e2e8f0', '#94a3b8']); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke();
    rr(142, 368, 40, 72, 2); c.fillStyle = vl(142, 0, 182, 0, ['#cbd5e1', '#f1f5f9', '#94a3b8']); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(59,130,246,.4)'; c.fillRect(146 + i * 12, 378, 8, 10); }
    const mt = trafoGross(206, gy, .5);
    const m1 = mastDonau(300, gy, 300), m2 = mastDonau(410, gy, 300), m3 = mastDonau(640, gy, 190), m4 = mastDonau(722, gy, 190), m5 = mastBeton(905, gy, 112), m6 = mastBeton(962, gy, 104);
    // Umspannwerke: Schotterfläche, Zaun, Trafo, Leistungsschalter
    const uw = (x0, x1, s) => { c.fillStyle = dkk ? '#4b5058' : '#bdb8ae'; c.fillRect(x0, gy - 3, x1 - x0, 6); return trafoGross((x0 + x1) / 2, gy, s); };
    const t1 = uw(470, 584, .62), t2 = uw(776, 862, .46);
    const lschalter = (x, hgt) => { for (let i = 0; i < 3; i++) { const [px, py] = tiefe(x, gy, (i - 1) * 12); c.fillStyle = '#6b7280'; c.fillRect(px - 1.5, py - 10, 3, 10); durchf(px, py - 10, hgt, 3); } };
    lschalter(492, 28); lschalter(574, 22); lschalter(796, 18);
    const tf = m1.pkt.map(([, d]) => d), tf2 = m3.pkt.map(([, d]) => d), tf3 = m5.pkt.map(([, d]) => d);
    // Leiterseile: hinten, Masten, vorn
    const pA = portal(232, gy, 96, tf), pB = portal(478, gy, 104, tf), pC = portal(586, gy, 74, tf2.map(d => d * .9)), pD = portal(782, gy, 66, tf2.map(d => d * .9)), pE = portal(858, gy, 48, tf3);
    const spann = [[pA, m1.leiter, 22, 2], [m1.leiter, m2.leiter, 30, 2], [m2.leiter, pB, 18, 2], [pC, m3.leiter, 12, 1], [m3.leiter, m4.leiter, 18, 1], [m4.leiter, pD, 10, 1], [pE, m5.leiter, 8, 1], [m5.leiter, m6.leiter, 9, 1]];
    [m1, m2, m3, m4].forEach(m => mastTeil(m, 'hinten'));
    spann.forEach(([A, B, sag, bd]) => A.forEach((a, i) => { if (a[2] > 0 && B[i]) durchhang(a, B[i], sag, dkk ? 'rgba(203,213,225,.7)' : 'rgba(82,91,102,.75)', 1, bd); }));
    [m1, m2, m3, m4, m5, m6].forEach(m => mastTeil(m, 'koerper'));
    [m1, m2, m3, m4].forEach(m => mastTeil(m, 'vorn'));
    spann.forEach(([A, B, sag, bd]) => A.forEach((a, i) => { if (a[2] <= 0 && B[i]) durchhang(a, B[i], sag, seil, 1.2, bd); }));
    c.strokeStyle = seil; c.lineWidth = .8; durchhang(m1.spitze, m2.spitze, 24, seil, .8); durchhang(m3.spitze, m4.spitze, 14, seil, .8);
    // Anschlüsse Trafo – Portal (Seile)
    const verb = (a, b) => { c.strokeStyle = seil; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 6, b[0], b[1]); c.stroke(); };
    mt.hv.forEach((p, i) => verb(p, pA[i])); t1.hv.forEach((p, i) => verb(p, pB[i])); t1.lv.forEach((p, i) => verb(p, pC[i])); t2.hv.forEach((p, i) => verb(p, pD[i])); t2.lv.forEach((p, i) => verb(p, pE[i]));
    // Kabelendmast: Endverschlüsse, Kabel im Schutzrohr in die Erde, Mittelspannungskabel zur Ortsnetzstation
    m6.leiter.forEach(([x, y], i) => { c.strokeStyle = seil; c.lineWidth = 1; linie(x, y, 966, gy - 66 + i * 2); });
    c.fillStyle = '#9ca3af'; c.fillRect(964, gy - 66, 10, 66); c.strokeStyle = '#4b5563'; c.lineWidth = .8; c.strokeRect(964, gy - 66, 10, 66);
    for (let i = 0; i < 3; i++) { c.fillStyle = vl(966 + i * 4, 0, 968 + i * 4, 0, ['#5a2a14', '#c2703f']); c.fillRect(965 + i * 3, gy - 78, 2.4, 12); }
    c.fillStyle = dkk ? '#6f6551' : '#e8dcbc'; c.fillRect(960, 478, 120, 30); c.fillRect(1060, 462, 76, 26);
    rohr([969, gy, 969, 494, 1020, 494, 1020, gy - 6], 5, 'strom', 26); rohr([1068, gy - 6, 1068, 476, 1128, 476], 5, 'strom', 26);
    // Ortsnetzstation mit Aufschnitt (Trafo, Schaltanlage)
    const ox = 1000, ow = 86, oy = 368; rr(ox, oy, ow, gy - oy, 2); c.fillStyle = vl(0, oy, 0, gy, dkk ? ['#8f8a80', '#6f6a62'] : ['#ece6d8', '#d2cab8']); c.fill(); c.strokeStyle = '#57534e'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#57534e'; c.fillRect(ox - 4, oy - 5, ow + 8, 6);
    c.fillStyle = dkk ? '#1f252d' : '#3f4650'; c.fillRect(ox + 6, oy + 10, 46, gy - oy - 14); const tO = trafoGross(ox + 29, gy - 4, .32); c.fillStyle = '#9ca3af'; c.fillRect(ox + 58, oy + 12, 22, 58); c.fillStyle = '#4b5563'; for (let y = oy + 16; y < oy + 66; y += 8) c.fillRect(ox + 61, y, 16, 4);
    c.fillStyle = '#facc15'; pfad([ox + 66, oy + 2 + 4, ox + 74, oy + 6, ox + 70, oy - 1 + 4]); c.closePath(); c.fill();
    // Haus mit Hausanschlussraum (Keller im Schnitt), Hausinstallation nicht dargestellt
    const hx = 1116; c.fillStyle = dkk ? '#5c5750' : '#efe6d6'; c.fillRect(hx, 300, 124, gy - 300); c.fillStyle = '#7f1d1d'; pfad([hx - 10, 302, hx + 62, 228, hx + 134, 302]); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let y = 240; y < 300; y += 8) linie(hx + 62 - (y - 228) * .97, y, hx + 62 + (y - 228) * .97, y);
    for (const [wx, wy] of [[hx + 16, 320], [hx + 76, 320], [hx + 16, 380]]) { c.fillStyle = dkk ? '#fde68a' : '#bfdbfe'; c.fillRect(wx, wy, 30, 30); c.strokeStyle = '#f8fafc'; c.lineWidth = 2.5; c.strokeRect(wx, wy, 30, 30); linie(wx + 15, wy, wx + 15, wy + 30); }
    c.fillStyle = '#78350f'; c.fillRect(hx + 80, 380, 26, 60);
    schnitt(hx, gy, 12, 84, 'mauer'); schnitt(hx, gy - 2, 124, 8); schnitt(hx, gy + 78, 124, 8);
    c.fillStyle = dkk ? '#2c323b' : '#ece9e2'; c.fillRect(hx + 12, gy + 6, 112, 72);
    rr(hx + 20, gy + 18, 34, 40, 2); c.fillStyle = vl(hx + 20, 0, hx + 54, 0, ['#9ca3af', '#e5e7eb', '#9ca3af']); c.fill(); c.strokeStyle = '#374151'; c.stroke(); for (let i = 0; i < 3; i++) { c.fillStyle = '#1f2937'; c.fillRect(hx + 25 + i * 9, gy + 26, 6, 14); c.fillStyle = '#e5e7eb'; c.fillRect(hx + 26 + i * 9, gy + 30, 4, 6); }
    rohr([1128, 476, hx + 37, 476, hx + 37, gy + 58], 4, 'strom', 26);
    c.setLineDash([4, 4]); c.strokeStyle = L.farbe('muted'); c.lineWidth = 1.5; linie(hx + 60, gy + 30, hx + 118, gy + 30); c.setLineDash([]);
    txt('→ Zähler …', hx + 60, gy + 24, { px: 10, farbe: L.farbe('muted') }); txt('Hausinstallation:', hx + 58, gy + 46, { px: 9, farbe: L.farbe('muted') }); txt('eigener Versuch', hx + 58, gy + 58, { px: 9, farbe: L.farbe('muted') });
    // Energiefluss
    const fp = [[[214, gy - 30], pA[1], 4, 'erz'], [pA[1], m1.leiter[1], 22, 'hoe'], [m1.leiter[1], m2.leiter[1], 30, 'hoe'], [m2.leiter[1], pB[1], 18, 'hoe'], [pC[1], m3.leiter[1], 12, 'hs'], [m3.leiter[1], m4.leiter[1], 18, 'hs'], [m4.leiter[1], pD[1], 10, 'hs'], [pE[1], m5.leiter[1], 8, 'ms'], [m5.leiter[1], m6.leiter[1], 9, 'ms']];
    fp.forEach(([a, b, sag, e]) => flussPunkte(a, b, sag, EBENE[e][0] === '#dc2626' ? '#fca5a5' : '#fde047', 3, .45));
    // Stationsmarken
    NETZ.forEach(s => { const an = s.id === netzWahl, [mx, my] = s.m; if (an) { const b = s.box; c.save(); c.strokeStyle = '#f59e0b'; c.lineWidth = 3; c.setLineDash([8, 5]); c.lineDashOffset = -T * 20; rr(b[0], b[1], b[2] - b[0], b[3] - b[1], 10); c.stroke(); c.restore(); M.leuchten(c, mx, my, 30, [245, 158, 11], .6); }
      c.fillStyle = an ? '#f59e0b' : EBENE[s.ebene][0]; c.beginPath(); c.arc(mx, my, 14, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); txt(String(s.nr), mx, my + 5, { px: 14, fett: 1, al: 'center', farbe: '#ffffff' }); });
    txt('Tippe auf eine Nummer.', 1236, 60, { px: 13, al: 'right', halo: 1, farbe: L.farbe('muted') });
    txt('Punkte auf den Leitungen: Energiefluss (keine Elektronen – die schwingen beim Wechselstrom nur hin und her).', 20, 532, { px: 11.5, halo: 1 });
  });
  // Infokarte
  karte(10, 552, 1230, 208); const E = EBENE[sel.ebene];
  c.fillStyle = E[0]; c.beginPath(); c.arc(46, 594, 20, 0, 7); c.fill(); txt(String(sel.nr), 46, 601, { px: 19, fett: 1, al: 'center', farbe: '#ffffff' });
  txt(sel.titel, 78, 590, { px: 19, fett: 1 }); txt(sel.u, 78, 612, { px: 14, fett: 1, farbe: dk() ? '#fbbf24' : '#b45309' });
  umbruch(sel.text, 30, 644, 600, 20, { px: 15 });
  const lx = 660; Object.keys(EBENE).forEach((e, i) => { const an = e === sel.ebene, y = 580 + i * 30; c.fillStyle = EBENE[e][0]; rr(lx, y, an ? 18 : 12, 18, 4); c.fill(); txt(EBENE[e][1], lx + 28, y + 14, { px: 13, fett: an, farbe: an ? L.farbe('text') : L.farbe('muted') }); });
  detail(sel.id, 900, 562); };
// Detailbilder in der Infokarte
const symTrafo = (x, y, o, u) => { c.strokeStyle = L.farbe('text'); c.lineWidth = 2.2; c.beginPath(); c.arc(x, y - 18, 24, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y + 18, 24, 0, 7); c.stroke();
  txt(o, x + 34, y - 16, { px: 13, fett: 1 }); txt(u, x + 34, y + 30, { px: 13, fett: 1 }); txt('Schaltzeichen Transformator', x - 30, y + 74, { px: 11.5, farbe: L.farbe('muted') }); };
const detail = (id, x, y) => {
  if (['mt', 'uw1', 'uw2', 'ons'].includes(id)) { const tx = { mt: ['21 kV', '380 kV'], uw1: ['380 kV', '110 kV'], uw2: ['110 kV', '20 kV'], ons: ['20 kV', '0,4 kV'] }[id]; symTrafo(x + 60, y + 86, tx[0], tx[1]); return; }
  if (id === 'kw') { c.strokeStyle = L.farbe('text'); c.lineWidth = 2.2; c.beginPath(); c.arc(x + 80, y + 80, 34, 0, 7); c.stroke(); txt('G', x + 80, y + 78, { px: 22, fett: 1, al: 'center' }); txt('3~', x + 80, y + 100, { px: 15, al: 'center' }); txt('Schaltzeichen Drehstromgenerator', x + 20, y + 160, { px: 11.5, farbe: L.farbe('muted') }); return; }
  if (id === 'hoe' || id === 'hs') { const cx = x + 90, cy = y + 86, r = 8; const kreis = (px, py, f) => { c.fillStyle = rgr(px - 2, py - 2, 1, r, f); c.beginPath(); c.arc(px, py, r - .6, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .6; c.stroke(); };
    const st = ['#f3f4f6', '#6b7280'], al = ['#ffffff', '#b8c0c8']; kreis(cx, cy, st); for (let i = 0; i < 6; i++) kreis(cx + 2 * r * Math.cos(i * Math.PI / 3), cy + 2 * r * Math.sin(i * Math.PI / 3), st);
    for (let i = 0; i < 10; i++) kreis(cx + 3.6 * r * Math.cos(i * Math.PI / 5 + .3), cy + 3.6 * r * Math.sin(i * Math.PI / 5 + .3), al); for (let i = 0; i < 16; i++) kreis(cx + 5.5 * r * Math.cos(i * Math.PI / 8), cy + 5.5 * r * Math.sin(i * Math.PI / 8), al);
    txt('Leiterseil im Schnitt', x + 160, y + 50, { px: 13, fett: 1 }); txt('innen: Stahl (trägt)', x + 160, y + 74, { px: 12 }); txt('außen: Aluminium', x + 160, y + 94, { px: 12 }); txt('(leitet gut, ist leicht)', x + 160, y + 110, { px: 12 }); return; }
  if (id === 'ms') { const cx = x + 80, cy = y + 90; [[48, '#111827', 'Mantel (PE)'], [42, '#b45309', 'Kupferschirm'], [38, '#1f2937', 'Leitschicht'], [35, '#f1f5f9', 'Isolierung (VPE)'], [16, '#1f2937', ''], [14, '#cbd5e1', 'Leiter (Aluminium)']].forEach(([r, f, n], i) => {
      c.fillStyle = f; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); if (n) { const yy = y + 36 + i * 22; txt(n, x + 160, yy + 4, { px: 12 }); c.strokeStyle = L.farbe('muted'); c.lineWidth = .8; linie(x + 156, yy, cx + r * .7, cy - r * .7 + i * 4); } });
    c.strokeStyle = '#facc15'; c.lineWidth = 1; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; c.beginPath(); c.arc(cx + 40 * Math.cos(a), cy + 40 * Math.sin(a), 1.6, 0, 7); c.stroke(); } txt('Mittelspannungskabel (je Leiter ein Kabel)', x, y + 186, { px: 11.5, farbe: L.farbe('muted') }); return; }
  if (id === 'ns') { const cx = x + 80, cy = y + 90; c.fillStyle = '#111827'; c.beginPath(); c.arc(cx, cy, 50, 0, 7); c.fill(); c.fillStyle = '#374151'; c.beginPath(); c.arc(cx, cy, 44, 0, 7); c.fill();
    [['#22c55e', 'PEN (grün-gelb)'], ['#7c4a1e', 'L1 (braun)'], ['#111111', 'L2 (schwarz)'], ['#9ca3af', 'L3 (grau)']].forEach(([f, n], i) => { const a = -Math.PI / 4 + i * Math.PI / 2; c.save(); c.translate(cx, cy); c.rotate(a);
      c.beginPath(); c.moveTo(3, -3); c.arc(0, 0, 41, -.7, .7); c.closePath(); c.fillStyle = f; c.fill(); if (i === 0) { c.save(); c.clip(); c.fillStyle = '#facc15'; for (let k = -40; k < 40; k += 10) c.fillRect(k, -45, 5, 90); c.restore(); }
      c.beginPath(); c.moveTo(9, -2); c.arc(0, 0, 33, -.55, .55); c.closePath(); c.fillStyle = vl(-30, 0, 30, 0, ['#9ca3af', '#e5e7eb', '#9ca3af']); c.fill(); c.restore();
      txt(n, x + 162, y + 46 + i * 24, { px: 12.5 }); c.fillStyle = f; c.fillRect(x + 145, y + 36 + i * 24, 12, 12); if (i === 0) { c.fillStyle = '#facc15'; c.fillRect(x + 149, y + 36, 4, 12); } });
    txt('Niederspannungskabel, Leiter aus Aluminium', x, y + 186, { px: 11.5, farbe: L.farbe('muted') }); return; }
  if (id === 'hak') { rr(x + 30, y + 20, 120, 150, 6); c.fillStyle = vl(x + 30, 0, x + 150, 0, ['#9ca3af', '#e5e7eb', '#9ca3af']); c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 1.2; c.stroke();
    for (let i = 0; i < 3; i++) { const fx = x + 46 + i * 34; c.fillStyle = '#1f2937'; c.fillRect(fx, y + 44, 22, 70); c.fillStyle = vl(fx, 0, fx + 22, 0, ['#d6d3d1', '#fafaf9', '#a8a29e']); c.fillRect(fx + 3, y + 56, 16, 46); c.fillStyle = '#b45309'; c.fillRect(fx + 3, y + 48, 16, 6); c.fillRect(fx + 3, y + 104, 16, 6); }
    c.fillStyle = '#22c55e'; c.fillRect(x + 46, y + 126, 88, 10); c.fillStyle = '#facc15'; for (let k = 0; k < 88; k += 12) c.fillRect(x + 46 + k, y + 126, 6, 10);
    txt('Sicherungen L1, L2, L3', x + 160, y + 70, { px: 12 }); txt('PEN-Schiene', x + 160, y + 134, { px: 12 }); txt('plombiert: nur der', x + 160, y + 156, { px: 12, fett: 1 }); txt('Netzbetreiber öffnet', x + 160, y + 172, { px: 12, fett: 1 }); return; }
};

L.versuch({ id: 'kraftwerk', fach: 'technik', bereich: 'Energietechnik', icon: '🏭', titel: 'Vom Kraftwerk zur Steckdose', jg: '8–10',
  stichworte: 'Kraftwerk Kohlekraftwerk Gaskraftwerk GuD Kernkraftwerk Atomkraftwerk Druckwasserreaktor Wasserkraft Windkraft Windrad Photovoltaik Solar Turbine Generator Transformator Trafo Hochspannung Stromnetz Umspannwerk Ortsnetzstation Hausanschluss Wirkungsgrad Sankey Energieumwandlung Technik',
  kurz: 'Kohle-, Gas-, Kern- und Wasserkraftwerk, Windkraftanlage und Photovoltaik im Schnitt mit Energiefluss und Wirkungsgrad. Der Transformator mit Windungszahlen, warum Hochspannung, und der Weg der Energie durch das Stromnetz bis zum Hausanschluss.',
  start(v) {
    const C = v.canvas(); c = C.ctx; T = 0;
    let teil = 'kw', typ = 'kohle', sub = 'aufbau', geo = { u: 1, ox: 0, oy: 0 };
    const gesehen = { typ: new Set(['kohle']), st: new Set(['kw']), u: new Set([110]) }, test = { auf: false, ab: false };
    tr.N1 = 600; tr.N2 = 1200; tr.U1 = 6; tr.zu = true; HS.U = 110; netzWahl = 'kw';
    v.loop(dt => { T += dt; c = C.ctx; const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh);
      const u = Math.min(W / BW, Hh / BH), ox = (W - BW * u) / 2, oy = (Hh - BH * u) / 2; geo = { u, ox, oy };
      c.save(); c.translate(ox, oy); c.scale(u, u);
      if (teil === 'kw') { const d = TYPEN[typ]; bildfeld(10, 10, 810, 550, () => d.mal(dt));sankey(832, 10, 408, 550, d); kette(10, 572, 1230, 188, d); }
      else if (teil === 'trafo') { if (sub === 'aufbau') malTrafo(); else malHochsp(); }
      else malNetz();
      c.restore();
      const w = trWerte(); if (tr.zu && tr.N2 === 2 * tr.N1) test.auf = true; if (tr.zu && tr.N2 < tr.N1 && w.I2 > w.I1) test.ab = true; });
    const punkt = p => [(p.x - geo.ox) / geo.u, (p.y - geo.oy) / geo.u];
    v.zeiger(C.cv, { down: p => { const [x, y] = punkt(p);
      if (teil === 'trafo' && sub === 'aufbau' && x > schalter.x && x < schalter.x + 130 && y > 400 && y < 500) { tr.zu = !tr.zu; v.aktualisiere(); zeigeReg(); return; }
      if (teil === 'netz') { let best = null, bd = 44; NETZ.forEach(s => { const d = Math.hypot(x - s.m[0], y - s.m[1]); if (d < bd) { bd = d; best = s; } });
        if (!best) best = NETZ.find(s => x >= s.box[0] && x <= s.box[2] && y >= s.box[1] && y <= s.box[3]); if (best) { netzWahl = best.id; gesehen.st.add(best.id); if (stWahl) stWahl.setze(best.id); v.aktualisiere(); } } } });
    const reg = h('div', {}); let stWahl = null;
    const zeigeReg = () => { reg.innerHTML = ''; stWahl = null;
      if (teil === 'kw') { reg.append(v.titel('Kraftwerkstyp'), v.wahl(Object.entries(TYPEN).map(([k, d]) => [k, d.knopf]), typ, w => { typ = w; gesehen.typ.add(w); }),
        v.text('Farben der Leitungen: rot = Dampf, blau = Speisewasser/Kondensat, orange = warmes, hellblau = kaltes Kühlwasser, gelb gestrichelt = elektrische Energie. Die Bilder sind schematisch und nicht maßstäblich.')); }
      else if (teil === 'trafo') { reg.append(v.titel('Ansicht'), v.wahl([['aufbau', '🔁 Aufbau und Messung'], ['hochsp', '⚡ Warum Hochspannung?']], sub, w => { sub = w; zeigeReg(); }));
        if (sub === 'aufbau') reg.append(v.stufen({ label: 'Primärspule N1 (Windungen)', min: 50, max: 1200, step: 50, wert: tr.N1, onInput: w => { tr.N1 = w; } }),
          v.stufen({ label: 'Sekundärspule N2 (Windungen)', min: 25, max: 2400, step: 25, wert: tr.N2, onInput: w => { tr.N2 = w; } }),
          v.stufen({ label: 'Eingangsspannung U1 (Netzgerät)', min: 1, max: 12, step: 1, wert: tr.U1, einheit: 'V ~', onInput: w => { tr.U1 = w; } }),
          h('div', { class: 'reihe' }, v.knopf(tr.zu ? '⏻ Schalter ausschalten' : '⏻ Schalter einschalten', () => { tr.zu = !tr.zu; zeigeReg(); }),
            v.knopf('1 : 2', () => { tr.N1 = 600; tr.N2 = 1200; zeigeReg(); }), v.knopf('2 : 1', () => { tr.N1 = 1200; tr.N2 = 600; zeigeReg(); }), v.knopf('600 : 25', () => { tr.N1 = 600; tr.N2 = 25; zeigeReg(); })),
          v.text('Lampe 12 V / 5 W als Verbraucher. Der Schalter lässt sich auch im Bild antippen. Idealer Trafo: ohne Verluste.'));
        else reg.append(v.titel('Übertragungsspannung'), v.wahl(HS.stufen.map(U => [U, U < 1 ? '400 V' : U + ' kV']), HS.U, w => { HS.U = w; gesehen.u.add(w); }),
          v.text('Gleiche Leistung (10 MW), gleiche Leitung (R = 5 Ω): Nur die Spannung ändert sich. Vereinfachtes Modell ohne Drehstrom.')); }
      else { stWahl = v.wahl(NETZ.map(s => [s.id, s.nr + ' ' + s.titel.replace(/ \d.*/, '').replace('Maschinentransformator', 'Maschinentrafo')]), netzWahl, w => { netzWahl = w; gesehen.st.add(w); });
        reg.append(v.titel('Station'), stWahl, v.text('Die Hausinstallation hinter dem Hausanschluss ist ein eigener Versuch. Arbeiten an der Hausinstallation nur durch Elektrofachkräfte!')); } };
    v.regler.append(v.titel('Teil'), v.wahl([['kw', '🏭 Kraftwerke'], ['trafo', '🔁 Transformator'], ['netz', '🗼 Stromnetz']], teil, w => { teil = w; zeigeReg(); }), reg);
    zeigeReg();
    v.schritte([
      { text: 'Sieh dir das <b>Kohlekraftwerk</b> an und verfolge den Weg der Energie: Kohle → Kessel → Dampf → Turbine → Generator. Wo geht die meiste Energie verloren?', pruef: () => teil === 'kw' && typ === 'kohle', tipp: 'Schau im Energieflussdiagramm auf den breitesten grauen Pfeil.' },
      { text: 'Vergleiche alle <b>sechs Kraftwerkstypen</b>. Welcher hat den höchsten, welcher den kleinsten Wirkungsgrad? Welche brauchen keinen Kühlturm?', pruef: () => gesehen.typ.size >= 6 },
      { text: 'Transformator: Stelle <b>N2 doppelt so groß wie N1</b> ein und schalte die Lampe ein. Wie ändern sich Spannung und Stromstärke?', pruef: () => test.auf },
      { text: 'Baue einen <b>Abwärtstransformator</b> (N2 kleiner als N1). Vergleiche I1 und I2.', pruef: () => test.ab, tipp: 'Knopf „600 : 25“ – so arbeitet ein Trafo für sehr große Ströme.' },
      { text: '„Warum Hochspannung?“: Vergleiche die Verluste bei <b>10 kV</b> und bei <b>380 kV</b>.', pruef: () => gesehen.u.has(10) && gesehen.u.has(380) },
      { text: 'Stromnetz: Tippe die Stationen <b>1 bis 10</b> nacheinander an – vom Kraftwerk bis zum Hausanschluss.', pruef: () => gesehen.st.size >= 10 }]);
    v.live = true;
    v.auswertung(() => { const w = trWerte(), q = hsWerte(HS.U);
      return [v.tabelle(['Kraftwerk', 'Energieumwandlung', 'Wirkungsgrad (Richtwert)'], Object.values(TYPEN).map(d => [d.name, d.kette.filter(Array.isArray).map(e => EF[e[0]][1]).filter((e, i, a) => e !== a[i - 1]).join(' → '), '≈ ' + d.eta + ' %'])),
        v.tabelle(['Transformator', 'Wert'], [['N1 : N2', tr.N1 + ' : ' + tr.N2], ['U1 / U2', z(tr.U1, 1) + ' V / ' + z(w.U2, 2) + ' V'], ['I1 / I2', z(w.I1, 2) + ' A / ' + z(w.I2, 2) + ' A'], ['Verlust bei ' + (HS.U < 1 ? '400 V' : HS.U + ' kV'), leistung(q.PV) + (q.f > 1 ? ' (unmöglich)' : ' = ' + z(q.f * 100, 3) + ' %')]]),
        v.merke('Kraftwerke:', 'Fast alle Kraftwerke drehen einen Generator: Dampf, Wasser oder Wind treiben eine Turbine. Wärmekraftwerke (Kohle, Gas, Kern) geben über Kondensator und Kühlturm mehr als die Hälfte der Energie als Abwärme ab. Photovoltaik wandelt Licht direkt um.'),
        v.merke('Wirkungsgrad:', 'η = nutzbare Energie : zugeführte Energie. Energie geht nie verloren, sie wird nur zum Teil in nicht nutzbare Wärme umgewandelt.'),
        v.merke('Transformator:', 'Wechselstrom in der Primärspule erzeugt im Eisenkern ein wechselndes Magnetfeld; es induziert in der Sekundärspule eine Wechselspannung. Idealer Trafo: U2 : U1 = N2 : N1 und I2 : I1 = N1 : N2. Mit Gleichstrom funktioniert er nicht.'),
        v.merke('Hochspannung:', 'Bei gleicher Leistung bedeutet hohe Spannung kleine Stromstärke. Die Verluste P_V = I² · R werden dadurch sehr klein. Netzebenen: Höchstspannung 380/220 kV, Hochspannung 110 kV, Mittelspannung 10–20 kV, Niederspannung 400/230 V (50 Hz).'),
        v.merke('Sicherheit:', 'Arbeiten an der Hausinstallation und am Netz nur durch Elektrofachkräfte! Nie Masten besteigen, Umspannwerke oder Trafostationen betreten; keine Drachen oder Drohnen nahe Freileitungen. Bei einer heruntergefallenen Leitung mindestens 20 m Abstand halten und 112 anrufen. Im Schülerversuch höchstens 25 V Wechselspannung – ein Trafo kann auch hohe Spannungen erzeugen.')]; });
    v.intern = { zustand: () => ({ teil, typ, sub, N1: tr.N1, N2: tr.N2, U1: tr.U1, zu: tr.zu, U: HS.U, station: netzWahl, test: { ...test }, gesehen: { typ: [...gesehen.typ], st: [...gesehen.st], u: [...gesehen.u] } }),
      setze: o => { if (o.teil) teil = o.teil; if (o.typ) { typ = o.typ; gesehen.typ.add(o.typ); } if (o.sub) sub = o.sub; if (o.N1) tr.N1 = o.N1; if (o.N2) tr.N2 = o.N2; if (o.U1) tr.U1 = o.U1; if (o.zu != null) tr.zu = !!o.zu;
        if (o.U != null) { HS.U = o.U; gesehen.u.add(o.U); } if (o.station) { netzWahl = o.station; gesehen.st.add(o.station); } if (o.t != null) T = o.t; zeigeReg(); } };
  }
});
})();
