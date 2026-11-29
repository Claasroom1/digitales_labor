// Digitales Labor – Technik: Elektrowerkzeuge im Funktionsschnitt (Schlagbohrmaschine, Winkelschleifer, Vergleich der Getriebe).
// Eigene Zeichnung, keinem Vorbild nachgezeichnet, ohne Markennamen. Zahlen sind typische, gerundete Werte für Heimwerkergeräte:
// Schlagbohrmaschine: Universalmotor ≈ 21 000 /min (Leerlauf). Getriebe: Ritzel 9 Zähne → Zwischenrad 42 (i₁ ≈ 4,67);
//   Gang 1: 12 → 48 (i₂ = 4), Gang 2: 24 → 36 (i₂ = 1,5) ⇒ i_ges ≈ 18,7 (≈ 1 125 /min) bzw. 7 (3 000 /min). Schlagwerk: 16 Rasten.
// Winkelschleifer Ø 125 mm: Motor ≈ 34 000 /min, Kegelradstufe 10 → 31 Zähne (i = 3,1) ⇒ ≈ 11 000 /min.
//   Scheibe 80 m/s ⇒ höchstens 80 · 60 / (π · 0,125) ≈ 12 230 /min (Aufdruck üblich: 12 250 min⁻¹).
// Drehmoment vereinfacht ohne Reibungsverluste: M_Spindel = M_Motor · i. Animation stark verlangsamt (etwa 1 : 300).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const TAU = Math.PI * 2;
const BOHR = { n: 21000, z1: 9, z2: 42, gang: { 1: [12, 48], 2: [24, 36] }, rasten: 16, P: 500 };
const WS = { n: 34000, z1: 10, z2: 31, d: 125, P: 700 };
const iBohr = g => BOHR.z2 / BOHR.z1 * BOHR.gang[g][1] / BOHR.gang[g][0];
const iWs = WS.z2 / WS.z1;
const VIS = 1 / 18000;                      /* Umdrehungen je Sekunde in der Animation pro 1/min */
const mot = n => Math.round(n / 10) * 10;
const zahl = n => Math.round(n).toLocaleString('de-DE').replace(/\./g, ' ');

// ---------------------------------------------------------------------------------------------
// Zeichenhelfer (arbeiten auf dem aktuellen Kontext c, Koordinaten in Entwurfseinheiten 1250 × 770)
// ---------------------------------------------------------------------------------------------
let c = null, sk = 1;
const rr = (x, y, w, hh, r) => L.rr(c, x, y, w, hh, r);
const metQ = (y, hh, art) => M.metall(c, 0, y, 0, hh, true, art);
const metS = (x, w, art) => M.metall(c, x, 0, w, 0, false, art);
const linie = (x0, y0, x1, y1, f, b) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const kreis = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
const rand = (f = 'rgba(15,23,35,.5)', b = .8) => { c.strokeStyle = f; c.lineWidth = b; c.stroke(); };
const TOENE = { stahl: [[70, 78, 88], [226, 232, 238]], dunkel: [[24, 28, 34], [120, 130, 142]], messing: [[110, 82, 26], [246, 226, 160]], kupfer: [[112, 48, 20], [246, 182, 140]], kunst: [[40, 44, 50], [150, 156, 164]] };
const ton = (art, b) => { const [a, e] = TOENE[art] || TOENE.stahl, t = L.clamp(b, 0, 1); return `rgb(${Math.round(a[0] + (e[0] - a[0]) * t)},${Math.round(a[1] + (e[1] - a[1]) * t)},${Math.round(a[2] + (e[2] - a[2]) * t)})`; };
let musterQ = null;
const schraffur = (farbe, a = 7) => { musterQ = musterQ || {}; let m = musterQ[farbe + a]; if (!m) { m = musterQ[farbe + a] = document.createElement('canvas'); m.width = m.height = a; const q = m.getContext('2d'); q.strokeStyle = farbe; q.lineWidth = 1; q.beginPath(); q.moveTo(-1, a + 1); q.lineTo(a + 1, -1); q.moveTo(-1, 1); q.lineTo(1, -1); q.moveTo(a - 1, a + 1); q.lineTo(a + 1, a - 1); q.stroke(); } return c.createPattern(m, 'repeat'); };
const schattenAn = (a = .35, b = 18, dy = 6) => { c.shadowColor = `rgba(0,6,14,${a})`; c.shadowBlur = b * sk; c.shadowOffsetY = dy * sk; c.shadowOffsetX = 0; };

// Welle (waagerecht / senkrecht)
const welleH = (x0, x1, cy, r, art = 'stahl') => { c.fillStyle = metQ(cy - r, 2 * r, art); c.fillRect(x0, cy - r, x1 - x0, 2 * r); c.strokeStyle = 'rgba(15,23,35,.45)'; c.lineWidth = .7; c.strokeRect(x0, cy - r, x1 - x0, 2 * r); };
const welleV = (cx, y0, y1, r, art = 'stahl') => { c.fillStyle = metS(cx - r, 2 * r, art); c.fillRect(cx - r, y0, 2 * r, y1 - y0); c.strokeStyle = 'rgba(15,23,35,.45)'; c.lineWidth = .7; c.strokeRect(cx - r, y0, 2 * r, y1 - y0); };

// Stirnrad von der Seite (Achse waagerecht): Zähne laufen beim Drehen sichtbar über die Mantelfläche
const zrH = (x0, x1, cy, zz, rp, ph, art = 'stahl') => {
  const m = 2 * rp / zz, ra = rp + m, rf = rp - 1.25 * m, d = TAU / zz * .24, zahn = (a, vorn) => {
    const ys = [rf * Math.sin(a - d * 1.5), ra * Math.sin(a - d), ra * Math.sin(a + d), rf * Math.sin(a + d * 1.5)].map(y => cy + y);
    const y0 = Math.min(...ys), y1 = Math.max(...ys), b = .55 - .4 * Math.sin(a) * (vorn ? 1 : .3) + .15 * Math.cos(a);
    c.fillStyle = ton(art, b * (vorn ? 1 : .55)); c.fillRect(x0, y0, x1 - x0, Math.max(.6, y1 - y0));
    if (vorn && Math.cos(a) > .15) { c.fillStyle = `rgba(0,0,0,${(.35 * Math.cos(a)).toFixed(3)})`; c.fillRect(x0, cy + ra * Math.sin(a + d) - .3, x1 - x0, Math.max(.5, (rf * Math.sin(a + d * 1.5) - ra * Math.sin(a + d)) * 1)); } };
  const as = []; for (let k = 0; k < zz; k++) as.push(ph + k * TAU / zz);
  as.filter(a => Math.cos(a) < 0).forEach(a => zahn(a, false));
  c.fillStyle = metQ(cy - rf, 2 * rf, art); c.fillRect(x0, cy - rf, x1 - x0, 2 * rf);
  as.filter(a => Math.cos(a) >= 0).sort((a, b) => Math.cos(a) - Math.cos(b)).forEach(a => zahn(a, true));
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x1 - 1.2, cy - ra, 1.2, 2 * ra); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x0, cy - ra, 1, 2 * ra);
};
// Stirnrad von vorn (Achse zeigt zum Betrachter)
const zrV = (cx, cy, zz, m, ph, opt = {}) => {
  const rp = m * zz / 2, ra = rp + m, rf = rp - 1.25 * m, tp = TAU / zz;
  c.save(); schattenAn(.3, 10, 4);
  c.beginPath();
  for (let k = 0; k < zz; k++) { const a = ph + k * tp; c.arc(cx, cy, rf, a - tp * .5, a - tp * .27); c.arc(cx, cy, ra, a - tp * .13, a + tp * .13); c.arc(cx, cy, rf, a + tp * .27, a + tp * .5); }
  c.closePath(); const g = c.createLinearGradient(cx - ra, cy - ra, cx + ra, cy + ra); const art = opt.art || 'stahl', [a0, e0] = TOENE[art];
  g.addColorStop(0, `rgb(${e0})`); g.addColorStop(.45, ton(art, .72)); g.addColorStop(1, ton(art, .25)); c.fillStyle = g; c.fill(); c.restore();
  c.strokeStyle = 'rgba(15,23,35,.6)'; c.lineWidth = .9; c.stroke();
  if (opt.kraft) { c.strokeStyle = 'rgba(234,88,12,.85)'; c.lineWidth = 2.2; c.stroke(); }
  // Stirnfläche etwas zurückgesetzt, Nabe, Bohrung mit Passfedernut
  if (zz > 20) { c.beginPath(); c.arc(cx, cy, rf * .8, 0, TAU); const g2 = c.createLinearGradient(cx - rf, cy - rf, cx + rf, cy + rf); g2.addColorStop(0, ton(art, .35)); g2.addColorStop(1, ton(art, .8)); c.fillStyle = g2; c.fill(); rand('rgba(15,23,35,.3)', .7); }
  const rn = Math.max(5, Math.min(rf * .45, 16)); c.beginPath(); c.arc(cx, cy, rn, 0, TAU); const g3 = c.createLinearGradient(cx - rn, cy - rn, cx + rn, cy + rn); g3.addColorStop(0, ton(art, .95)); g3.addColorStop(1, ton(art, .4)); c.fillStyle = g3; c.fill(); rand('rgba(15,23,35,.45)', .7);
  const rb = rn * .5; c.save(); c.translate(cx, cy); c.rotate(ph); c.beginPath(); c.arc(0, 0, rb, -1.25, Math.PI * 2 - 1.95); c.lineTo(-rb * .25, -rb * 1.3); c.lineTo(rb * .25, -rb * 1.3); c.closePath(); c.fillStyle = '#1e242b'; c.fill(); c.restore();
  return ra;
};
// Kugellager im Schnitt (beide Hälften); waagerechte Welle bei cy oder senkrechte Welle bei cx
const lagerBlock = (x, y, w, hh, aussen) => { /* aussen: 'o' | 'u' | 'l' | 'r' = Lage des Außenrings */
  const quer = aussen === 'o' || aussen === 'u', d = (quer ? hh : w) * .26;
  const ring = (rx, ry, rw, rh) => { c.fillStyle = quer ? metQ(ry, rh) : metS(rx, rw); c.fillRect(rx, ry, rw, rh); c.strokeStyle = 'rgba(15,23,35,.5)'; c.lineWidth = .6; c.strokeRect(rx, ry, rw, rh); };
  if (aussen === 'o') { ring(x, y, w, d); ring(x, y + hh - d, w, d); }
  if (aussen === 'u') { ring(x, y + hh - d, w, d); ring(x, y, w, d); }
  if (aussen === 'l' || aussen === 'r') { ring(x, y, d, hh); ring(x + w - d, y, d, hh); }
  const bx = x + w / 2, by = y + hh / 2, br = Math.min(w, hh) * .3, g = c.createRadialGradient(bx - br * .35, by - br * .4, br * .1, bx, by, br);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#b9c2cc'); g.addColorStop(1, '#3c444e'); kreis(bx, by, br, g);
};
const lagerH = (x0, x1, cy, ri, ro) => { lagerBlock(x0, cy - ro, x1 - x0, ro - ri, 'o'); lagerBlock(x0, cy + ri, x1 - x0, ro - ri, 'u'); };
const lagerV = (y0, y1, cx, ri, ro) => { lagerBlock(cx - ro, y0, ro - ri, y1 - y0, 'l'); lagerBlock(cx + ri, y0, ro - ri, y1 - y0, 'r'); };
// Kupferwicklung (Wickelkopf) mit Drahtstruktur
const kupfer = (x, y, w, hh, r = 5, schraeg = 0) => {
  c.save(); rr(x, y, w, hh, Math.min(r, w / 2, hh / 2)); c.fillStyle = metQ(y, hh, 'kupfer'); c.fill(); c.clip();
  c.strokeStyle = 'rgba(95,38,10,.42)'; c.lineWidth = .75; for (let i = -hh; i < w + hh; i += 2.1) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + schraeg * hh, y + hh); c.stroke(); }
  c.strokeStyle = 'rgba(255,220,190,.35)'; c.lineWidth = .5; for (let i = -hh + 1; i < w + hh; i += 4.2) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + schraeg * hh, y + hh); c.stroke(); }
  c.restore(); rr(x, y, w, hh, Math.min(r, w / 2, hh / 2)); rand('rgba(80,30,8,.65)', .8);
};
// Elektroblech-Paket (Lamellen)
const blech = (x, y, w, hh) => {
  c.fillStyle = metQ(y, hh, 'stahl'); c.fillRect(x, y, w, hh); c.fillStyle = 'rgba(52,72,104,.28)'; c.fillRect(x, y, w, hh);
  c.strokeStyle = 'rgba(18,28,44,.25)'; c.lineWidth = .55; c.beginPath(); for (let i = x + 1.4; i < x + w; i += 2.3) { c.moveTo(i, y); c.lineTo(i, y + hh); } c.stroke();
  c.strokeStyle = 'rgba(15,23,35,.6)'; c.lineWidth = .8; c.strokeRect(x, y, w, hh);
};
// Lüfterrad von der Seite: radiale Schaufeln aus Kunststoff, dahinter die Deckscheibe
const luefter = (x0, x1, cy, ri, ra, ph, links) => {
  const n = 11, schaufel = (a, vorn) => { const y0 = cy + ri * Math.sin(a), y1 = cy + ra * Math.sin(a), b = .35 + .45 * Math.abs(Math.cos(a)) * (vorn ? 1 : .4);
    c.fillStyle = ton('kunst', b + .4); c.fillRect(x0, Math.min(y0, y1) - 1.6, x1 - x0 - 5, Math.abs(y1 - y0) + 3.2); c.strokeStyle = 'rgba(10,12,16,.35)'; c.lineWidth = .6; c.strokeRect(x0, Math.min(y0, y1) - 1.6, x1 - x0 - 5, Math.abs(y1 - y0) + 3.2); };
  const as = []; for (let k = 0; k < n; k++) as.push(ph + k * TAU / n);
  as.filter(a => Math.cos(a) < 0).forEach(a => schaufel(a, false));
  const dx = links ? x0 - 1 : x1 - 6; c.fillStyle = metQ(cy - ra, 2 * ra, 'dunkel'); c.fillRect(dx, cy - ra - 2, 6, 2 * ra + 4); /* Deckscheibe */
  c.fillStyle = ton('kunst', .55); c.fillRect(x0 - 2, cy - ri, x1 - x0 + 2, 2 * ri); c.strokeStyle = 'rgba(10,12,16,.4)'; c.strokeRect(x0 - 2, cy - ri, x1 - x0 + 2, 2 * ri); /* Nabe */
  as.filter(a => Math.cos(a) >= 0).sort((a, b) => Math.cos(a) - Math.cos(b)).forEach(a => schaufel(a, true));
};
// Stator: Blechpaket oben und unten im Schnitt, Feldwicklung als Wickelköpfe an beiden Enden
const stator = (x0, x1, cy, ri, ro, kh) => {
  for (const s of [-1, 1]) { const ya = cy + s * ri, yb = cy + s * ro; blech(x0, Math.min(ya, yb), x1 - x0, Math.abs(yb - ya));
    const k0 = cy + s * (ri + 1), k1 = cy + s * (ro - 5);
    kupfer(x0 - kh, Math.min(k0, k1), kh + 3, Math.abs(k1 - k0), 6); kupfer(x1 - 3, Math.min(k0, k1), kh + 3, Math.abs(k1 - k0), 6);
    c.fillStyle = '#e9dcb4'; c.fillRect(x0 - kh + 3, s < 0 ? k1 - 1.5 : k1, kh - 3, 1.5); c.fillRect(x1 + 1, s < 0 ? k1 - 1.5 : k1, kh - 3, 1.5); /* Isolierpapier */ }
};
// Anker: Blechpaket mit schräg verlaufenden Nuten, Wickelköpfe
const anker = (x0, x1, cy, r, kh, ph) => {
  kupfer(x0 - kh, cy - r + 4, kh + 2, 2 * r - 8, 7, .35); kupfer(x1 - 2, cy - r + 4, kh + 2, 2 * r - 8, 7, -.35);
  blech(x0, cy - r, x1 - x0, 2 * r);
  const n = 12, sch = .32; for (let k = 0; k < n; k++) { const a = ph + k * TAU / n, co = Math.cos(a + sch / 2); if (co < .08) continue;
    const y0 = cy + r * Math.sin(a), y1 = cy + r * Math.sin(a + sch);
    c.strokeStyle = `rgba(150,70,30,${(.25 + .55 * co).toFixed(3)})`; c.lineWidth = 1 + 2.4 * co; c.beginPath(); c.moveTo(x0 + 1, y0); c.lineTo(x1 - 1, y1); c.stroke();
    c.strokeStyle = `rgba(15,20,30,${(.35 * co).toFixed(3)})`; c.lineWidth = .7; c.beginPath(); c.moveTo(x0 + 1, y0 - 1.6 * co); c.lineTo(x1 - 1, y1 - 1.6 * co); c.stroke(); }
  const g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = g; c.fillRect(x0, cy - r, x1 - x0, 2 * r);
};
// Kommutator: Kupferlamellen mit Glimmer-/Kunststoffisolation, Fahnen zum Anschluss der Ankerspulen
const kommutator = (x0, x1, cy, r, ph, fahneLinks = true) => {
  const fx = fahneLinks ? x0 - 6 : x1; c.fillStyle = metQ(cy - r - 3, 2 * r + 6, 'kupfer'); c.fillRect(fx, cy - r - 3, 6, 2 * r + 6); c.strokeStyle = 'rgba(80,30,8,.55)'; c.lineWidth = .6; c.strokeRect(fx, cy - r - 3, 6, 2 * r + 6);
  c.fillStyle = metQ(cy - r, 2 * r, 'kupfer'); c.fillRect(x0, cy - r, x1 - x0, 2 * r);
  const n = 22; for (let k = 0; k < n; k++) { const a = ph + k * TAU / n, co = Math.cos(a); if (co < .05) continue; const y = cy + r * Math.sin(a); c.fillStyle = `rgba(30,18,10,${(.25 + .5 * co).toFixed(3)})`; c.fillRect(x0, y - .5 * co - .3, x1 - x0, co + .6); }
  c.fillStyle = 'rgba(40,30,25,.25)'; const mx = (x0 + x1) / 2; c.fillRect(mx - 5, cy - r, 10, 2 * r); /* Laufspur der Bürsten */
  c.strokeStyle = 'rgba(80,30,8,.6)'; c.lineWidth = .8; c.strokeRect(x0, cy - r, x1 - x0, 2 * r);
};
// Kohlebürste im Messing-Köcher mit Druckfeder und Litze; s = −1 oben, +1 unten
const buerste = (xc, cy, rk, s, hl) => {
  const hk = 34, w = 24, y0 = s < 0 ? cy - rk - 2 - hk : cy + rk + 2;
  c.fillStyle = metS(xc - w / 2, w, 'messing'); c.fillRect(xc - w / 2, y0, w, hk); c.strokeStyle = 'rgba(70,50,10,.7)'; c.lineWidth = .8; c.strokeRect(xc - w / 2, y0, w, hk);
  c.fillStyle = 'rgba(40,28,6,.55)'; c.fillRect(xc - w / 2 + 3, y0 + 2, w - 6, hk - 4); /* offener Köcher (Schnitt) */
  const bh = 20, by = s < 0 ? cy - rk - bh : cy + rk; const g = c.createLinearGradient(xc - 8, 0, xc + 8, 0); g.addColorStop(0, '#1c1e22'); g.addColorStop(.4, '#4b4f57'); g.addColorStop(1, '#202226'); c.fillStyle = g; c.fillRect(xc - 8, by, 16, bh); c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeRect(xc - 8, by, 16, bh);
  c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 9; i++) c.fillRect(xc - 7 + (i * 5) % 14, by + (i * 7) % bh, 1, 1);
  const fy0 = s < 0 ? y0 + 3 : by + bh, fy1 = s < 0 ? by : y0 + hk - 3; c.strokeStyle = '#c9d1d9'; c.lineWidth = 1.2; c.beginPath(); const nz = 6; for (let i = 0; i <= nz; i++) { const yy = fy0 + (fy1 - fy0) * i / nz; c.lineTo(xc + (i % 2 ? 6 : -6), yy); } c.stroke(); /* Feder */
  c.strokeStyle = '#b8683a'; c.lineWidth = 2; c.setLineDash([2, 1.2]); c.beginPath(); c.moveTo(xc + 6, s < 0 ? by + 3 : by + bh - 3); c.quadraticCurveTo(xc + 18, s < 0 ? by - 2 : by + bh + 2, xc + 16, s < 0 ? y0 + 4 : y0 + hk - 4); c.stroke(); c.setLineDash([]); /* Litze */
  if (hl) { c.fillStyle = 'rgba(253,224,71,.9)'; for (let i = 0; i < 3; i++) kreis(xc - 6 + i * 6, s < 0 ? cy - rk - .5 : cy + rk + .5, .9 + (i % 2) * .5, 'rgba(255,236,150,.9)'); } /* Bürstenfeuer */
};
// Kunststoffgehäuse im Schnitt: Innenseite der hinteren Schale, Schnittfläche (Wand) mit Schraffur
const schale = (pfad, innen = true, alu = false) => {
  const dk = L.dunkel();
  c.save(); schattenAn(dk ? .55 : .3, 26, 12); pfad(); c.fillStyle = alu ? '#5d646d' : '#353b44'; c.fill(); c.restore();
  if (innen) { c.save(); pfad(); c.clip(); const b = c.canvas; pfad(); c.lineWidth = 46; c.strokeStyle = alu ? 'rgba(40,46,54,.35)' : 'rgba(0,0,0,.35)'; c.filter = `blur(${(6 * sk).toFixed(1)}px)`; c.stroke(); c.filter = 'none'; c.restore(); }
};
const schnittwand = (pfad, wand, alu = false) => {
  c.save(); pfad(); c.clip(); pfad(); c.lineJoin = 'round'; c.lineWidth = wand * 2;
  c.strokeStyle = alu ? '#c3cad2' : '#5d6672'; c.stroke(); c.strokeStyle = schraffur(alu ? 'rgba(40,48,58,.55)' : 'rgba(18,22,28,.45)', alu ? 6 : 5); c.stroke(); c.restore();
  pfad(); c.strokeStyle = L.dunkel() ? 'rgba(170,184,200,.55)' : (alu ? 'rgba(30,36,44,.8)' : 'rgba(8,10,14,.85)'); c.lineWidth = 1.2; c.stroke();
};
const pfeil = (x0, y0, x1, y1, f, b = 3, sp = 10) => { const w = Math.atan2(y1 - y0, x1 - x0); linie(x0, y0, x1 - Math.cos(w) * sp * .6, y1 - Math.sin(w) * sp * .6, f, b); c.fillStyle = f; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(w - .45) * sp, y1 - Math.sin(w - .45) * sp); c.lineTo(x1 - Math.cos(w + .45) * sp, y1 - Math.sin(w + .45) * sp); c.closePath(); c.fill(); };
const umbruch = (t, x, y, w, lh) => { let zeile = ''; for (const wd of t.split(' ')) { const p = zeile ? zeile + ' ' + wd : wd; if (c.measureText(p).width > w && zeile) { c.fillText(zeile, x, y); y += lh; zeile = wd; } else zeile = p; } if (zeile) { c.fillText(zeile, x, y); y += lh; } return y; };
const tafel = (x, y, w, hh, r = 12) => { const dk = L.dunkel(); c.save(); schattenAn(dk ? .4 : .14, 16, 4); rr(x, y, w, hh, r); c.fillStyle = dk ? 'rgba(30,41,59,.94)' : 'rgba(255,255,255,.94)'; c.fill(); c.restore(); rr(x, y, w, hh, r); c.strokeStyle = dk ? 'rgba(148,163,184,.35)' : 'rgba(100,116,139,.28)'; c.lineWidth = 1; c.stroke(); };
const hintergrund = (W, H) => { M.schemaFlaeche(c, W, H, { raster: true }); /* Labor-Look: gemeinsame Schemafläche (vorher dieselben Werte lokal) */
};
// Beschriftung mit Führungslinie
const schild = (t, tx, ty, ax, ay, akt) => {
  const dk = L.dunkel(); c.font = '600 13px Segoe UI'; const w = c.measureText(t).width + 14;
  linie(ax, ay, tx + (ax < tx ? 0 : ax > tx + w ? w : w / 2), ty + (ay > ty + 11 ? 22 : ay < ty ? 0 : 11), akt ? '#0284c7' : (dk ? 'rgba(203,213,225,.7)' : 'rgba(51,65,85,.6)'), akt ? 1.6 : 1);
  kreis(ax, ay, 2.6, akt ? '#0284c7' : (dk ? '#cbd5e1' : '#334155'));
  rr(tx, ty, w, 22, 11); c.fillStyle = akt ? '#0284c7' : (dk ? 'rgba(30,41,59,.92)' : 'rgba(255,255,255,.92)'); c.fill(); c.strokeStyle = akt ? '#0369a1' : (dk ? 'rgba(148,163,184,.5)' : 'rgba(100,116,139,.45)'); c.lineWidth = 1; c.stroke();
  c.fillStyle = akt ? '#fff' : L.farbe('text'); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, tx + 7, ty + 11.5); c.textBaseline = 'alphabetic';
};
const zeilenZahl = (t, w) => { let n = 0, zeile = ''; for (const wd of t.split(' ')) { const p = zeile ? zeile + ' ' + wd : wd; if (c.measureText(p).width > w && zeile) { n++; zeile = wd; } else zeile = p; } return n + 1; };
const infoKasten = (x, y, w, teil, hinweis) => {
  let hh = 60, nt = 1;
  if (teil) { c.font = '700 16px Segoe UI'; nt = zeilenZahl(teil.name, w - 28); c.font = '15px Segoe UI'; hh = 34 + nt * 21 + zeilenZahl(teil.text, w - 28) * 20; }
  tafel(x, y, w, hh); c.textAlign = 'left';
  if (!teil) { c.fillStyle = L.farbe('muted'); c.font = '15px Segoe UI'; umbruch(hinweis, x + 14, y + 26, w - 28, 20); return y + hh; }
  c.fillStyle = L.dunkel() ? '#38bdf8' : '#0369a1'; c.font = '700 16px Segoe UI'; const yt = umbruch(teil.name, x + 14, y + 26, w - 28, 21); c.fillStyle = L.farbe('text'); c.font = '15px Segoe UI'; umbruch(teil.text, x + 14, yt + 4, w - 28, 20); return y + hh;
};
const markiere = b => { const [x0, y0, x1, y1] = b; c.save(); c.shadowColor = 'rgba(14,165,233,.9)'; c.shadowBlur = 12 * sk; rr(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6, 8); c.strokeStyle = '#0ea5e9'; c.lineWidth = 2.5; c.setLineDash([7, 4]); c.stroke(); c.restore(); c.setLineDash([]); };
// Kraftfluss: breite, halbtransparente Bahn mit laufenden Strichen und Pfeilspitze
const kraftBahn = (pkte, t) => {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); pkte.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = 'rgba(249,115,22,.28)'; c.lineWidth = 12; c.stroke();
  c.setLineDash([10, 9]); c.lineDashOffset = -t * 40; c.strokeStyle = 'rgba(234,88,12,.95)'; c.lineWidth = 3.2; c.stroke(); c.setLineDash([]);
  const [a, b] = pkte.slice(-2); pfeil(a[0], a[1], b[0], b[1], '#ea580c', 3.2, 16); c.restore();
};
// Strom als wandernde Punkte auf einem Leiterzug; Wechselstrom: Richtung wechselt (verlangsamt)
const leiter = (pkte, farbe, b = 2.6) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); pkte.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = b + 1.4; c.stroke(); c.strokeStyle = farbe; c.lineWidth = b; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = b * .35; c.stroke(); c.restore(); };
const stromPunkte = (pkte, s) => { let lg = 0; const seg = []; for (let i = 1; i < pkte.length; i++) { const l = Math.hypot(pkte[i][0] - pkte[i - 1][0], pkte[i][1] - pkte[i - 1][1]); seg.push([lg, l, pkte[i - 1], pkte[i]]); lg += l; }
  for (let d = ((s % 18) + 18) % 18; d < lg; d += 18) { const q = seg.find(e => d >= e[0] && d <= e[0] + e[1]); if (!q) continue; const t = (d - q[0]) / (q[1] || 1); kreis(q[2][0] + (q[3][0] - q[2][0]) * t, q[2][1] + (q[3][1] - q[2][1]) * t, 2.2, 'rgba(253,224,71,.95)'); } };
const kuehlluft = (pkte, t) => { c.save(); c.lineCap = 'round'; c.beginPath(); pkte.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.setLineDash([6, 10]); c.lineDashOffset = -t * 60; c.strokeStyle = 'rgba(56,189,248,.75)'; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]); const [a, b] = pkte.slice(-2); pfeil(a[0], a[1], b[0], b[1], 'rgba(56,189,248,.9)', 2.2, 10); c.restore(); };

// ---------------------------------------------------------------------------------------------
// Teil 1: Schlagbohrmaschine im Schnitt
// ---------------------------------------------------------------------------------------------
const AY = 250;                                         /* Achse Motor = Spindel */
const IY = 306;                                         /* Zwischenwelle */
const TEILE_B = [
  { id: 'rasten', name: 'Rastenscheiben (Schlagwerk)', box: [338, 220, 364, 280], lab: [246, 124], an: [352, 224], text: 'Zwei Scheiben mit Rasten (Sägezahnform): eine fest im Gehäuse, eine auf der Spindel. Beim Schlagbohren drückt man die Maschine an, die Rasten gleiten übereinander und schieben die Spindel bei jeder Raste ein Stück vor und zurück. 16 Rasten × 3 000 /min = 48 000 Schläge pro Minute. Beim Bohren hält ein Anschlag die Scheiben auseinander.' },
  { id: 'gang', name: 'Gangwahlschalter und Schaltmuffe', box: [364, 162, 402, 238], lab: [300, 92], an: [384, 172], text: 'Der Schieber oben bewegt über eine Gabel die Schaltmuffe auf der Spindel. Sie kuppelt eines der beiden Spindelräder: Gang 1 = langsam mit großem Drehmoment (große Bohrer, Schrauben), Gang 2 = schnell (kleine Bohrer, Holz). Nur im Stillstand umschalten!' },
  { id: 'modus', name: 'Umschalter Bohren / Schlagbohren', box: [414, 150, 462, 184], lab: [450, 92], an: [438, 160], text: 'Stellt den Anschlag für die Spindel um. Bohren: Die Rastenscheiben berühren sich nicht – für Holz, Metall, Fliesen. Schlagbohren: Die Rasten greifen ineinander – für Mauerwerk und Beton, nur mit Steinbohrer.' },
  { id: 'getriebe', name: 'Getriebe (zwei Zahnradstufen)', box: [364, 252, 470, 356], lab: [300, 400], an: [430, 340], text: 'Das Ritzel auf der Motorwelle (9 Zähne) treibt das Zwischenrad (42 Zähne): i₁ = 42 : 9 ≈ 4,7. Zweite Stufe: Gang 1 12 → 48 Zähne (i₂ = 4), Gang 2 24 → 36 Zähne (i₂ = 1,5). Die Drehzahl wird kleiner, das Drehmoment größer. Das Gehäuse ist aus Aluminium-Druckguss und leitet Wärme ab.' },
  { id: 'spindel', name: 'Spindel mit Kugellagern', box: [288, 228, 340, 272], lab: [186, 400], an: [304, 268], text: 'Die Spindel trägt vorn das Bohrfutter (aufgeschraubt) und ist in Kugellagern gelagert. Der Spindelhals hat 43 mm Durchmesser – dort wird der Zusatzhandgriff festgeklemmt.' },
  { id: 'futter', name: 'Zahnkranzbohrfutter', box: [162, 208, 292, 292], lab: [70, 128], an: [230, 214], text: 'Drei Backen spannen den Bohrer genau mittig. Mit dem Bohrfutterschlüssel am Zahnkranz festziehen – und den Schlüssel sofort wieder abziehen!' },
  { id: 'bohrer', name: 'Bohrer', box: [36, 236, 166, 264], lab: [40, 186], an: [92, 243], text: 'Bohren: Spiralbohrer aus Schnellarbeitsstahl (HSS) für Metall und Holz. Schlagbohren: Steinbohrer mit aufgelöteter Hartmetallplatte. Metallbohrer nie im Schlagbetrieb verwenden – die Schneiden brechen.' },
  { id: 'luefter', name: 'Lüfterrad', box: [478, 186, 524, 314], lab: [492, 134], an: [496, 192], text: 'Sitzt auf der Ankerwelle. Es saugt Kühlluft hinten durch die Lüftungsschlitze an, führt sie durch den Motor und bläst sie vorn wieder hinaus. Lüftungsschlitze nie zuhalten – sonst überhitzt der Motor.' },
  { id: 'kommutator', name: 'Kommutator (Stromwender)', box: [718, 228, 772, 272], lab: [790, 130], an: [760, 250], text: 'Viele Kupferlamellen, gegeneinander isoliert. Jede ist mit einer Ankerspule verbunden. Er schaltet den Strom in den Ankerspulen immer so um, dass der Anker in dieselbe Richtung weitergedreht wird.' },
  { id: 'buersten', name: 'Kohlebürsten', box: [734, 192, 768, 233], lab: [790, 96], an: [758, 205], text: 'Graphitklötze, die von Federn auf den Kommutator gedrückt werden. Über sie fließt der Strom in den drehenden Anker. Sie nutzen sich ab und werden gewechselt, wenn sie zu kurz sind. Kleine Funken am Kommutator sind normal.' },
  { id: 'anker', name: 'Anker (Rotor)', box: [552, 214, 708, 286], lab: [596, 400], an: [630, 282], text: 'Drehendes Blechpaket mit vielen Spulen aus Kupferlackdraht in schrägen Nuten. Im Magnetfeld des Stators wirkt auf die stromdurchflossenen Leiter eine Kraft – der Anker dreht sich. Die Bleche sind gegeneinander isoliert, damit sich das Eisen weniger erwärmt.' },
  { id: 'stator', name: 'Stator mit Feldwicklung (Universalmotor)', box: [548, 180, 710, 214], lab: [640, 124], an: [626, 192], text: 'Feststehendes Blechpaket mit zwei Feldspulen: ein Elektromagnet. Feldspulen und Anker sind in Reihe geschaltet (Reihenschlussmotor). Bei Wechselstrom polen sich beide Magnetfelder gleichzeitig um, die Kraft wirkt weiter in dieselbe Richtung. Darum heißt er Universalmotor: Er läuft mit Gleich- und Wechselstrom.' },
  { id: 'schalter', name: 'Schalter mit Drehzahlregelung', box: [690, 334, 800, 446], lab: [880, 380], an: [790, 404], text: 'Der Drücker schaltet ein. Je tiefer er gedrückt wird, desto schneller dreht der Motor: Die Elektronik lässt nur einen Teil jeder Netz-Halbwelle durch (Phasenanschnitt). Mit dem Stellrad wird die Höchstdrehzahl vorgewählt, der Hebel darüber schaltet Rechts-/Linkslauf – nur im Stillstand.' },
  { id: 'kabel', name: 'Netzkabel mit Knickschutz', box: [770, 560, 870, 720], lab: [880, 560], an: [822, 668], text: 'Zweiadrig: Außenleiter L (braun) und Neutralleiter N (blau). Die Maschine ist schutzisoliert (Schutzklasse II, Zeichen: zwei ineinanderliegende Quadrate) – darum gibt es keinen Schutzleiter. Der Knickschutz aus Gummi verhindert, dass die Leitung an der Austrittsstelle bricht; innen hält eine Zugentlastung die Leitung fest. Beschädigte Leitung: Gerät nicht benutzen!' },
  { id: 'gehaeuse', name: 'Gehäuse (schutzisoliert)', box: [740, 452, 856, 600], lab: [880, 500], an: [846, 520], text: 'Glasfaserverstärkter Kunststoff: stabil, leicht und elektrisch isolierend. Alle spannungsführenden Teile sind zusätzlich isoliert (Schutzisolierung). Am Griff sorgt eine weiche Gummierung für sicheren Halt.' }
];
const pfadBohr = () => { c.beginPath(); c.moveTo(466, 177); c.lineTo(820, 170); c.bezierCurveTo(884, 168, 914, 194, 915, 240); c.bezierCurveTo(916, 292, 902, 318, 882, 332);
  c.bezierCurveTo(870, 430, 856, 520, 853, 592); c.bezierCurveTo(852, 614, 862, 624, 860, 636); c.lineTo(770, 640); c.bezierCurveTo(748, 640, 738, 628, 738, 612);
  c.bezierCurveTo(731, 520, 724, 440, 714, 350); c.quadraticCurveTo(711, 330, 690, 328); c.lineTo(466, 325); c.closePath(); };
const pfadGetr = () => { c.beginPath(); c.moveTo(288, 214); c.lineTo(334, 214); c.lineTo(338, 196); c.quadraticCurveTo(341, 184, 356, 183); c.lineTo(472, 179); c.lineTo(472, 360); c.lineTo(362, 362);
  c.quadraticCurveTo(342, 362, 339, 342); c.lineTo(334, 286); c.lineTo(288, 286); c.closePath(); };

const maleBohr = st => {
  const { phM, phI, phS, gang, schlag, dx, lauf, kraft, t } = st, dk = L.dunkel();
  const off = (schlag ? 0 : -4) + dx;                    /* axiale Lage der Spindel */
  // Schatten auf der Unterlage
  M.schatten(c, 520, 700, 820, 16, dk ? .35 : .16);
  // ---------- Gehäuse-Innenseiten ----------
  schale(pfadBohr); schale(pfadGetr, true, true);
  // ---------- Motor ----------
  welleH(436, 828, AY, 6);
  luefter(482, 512, AY, 16, 56, phM, false);
  c.fillStyle = '#2d3239'; c.fillRect(516, AY - 74, 7, 32); c.fillRect(516, AY + 42, 7, 32); /* Luftleitring */
  stator(566, 692, AY, 39, 68, 17);
  anker(572, 686, AY, 35, 15, phM);
  kommutator(726, 768, AY, 17, phM);
  buerste(748, AY, 17, -1, lauf); buerste(748, AY, 17, 1, lauf);
  c.fillStyle = '#4a515a'; c.fillRect(796, AY - 26, 24, 52); lagerH(800, 816, AY, 6, 17); /* hinteres Lager im Lagerschild */
  // ---------- Getriebe ----------
  // Lagerwände aus Aluminium
  c.fillStyle = metS(414, 16, 'stahl'); c.globalAlpha = .55; c.fillRect(414, 222, 16, 56); c.globalAlpha = 1; c.strokeStyle = 'rgba(30,36,44,.5)'; c.strokeRect(414, 222, 16, 56);
  welleH(348, 468, IY, 6);
  lagerH(346, 356, IY, 6, 13); lagerH(458, 470, IY, 6, 14); lagerH(458, 472, AY, 6, 15);
  const [gs1, gg1] = BOHR.gang[1], [gs2, gg2] = BOHR.gang[2], m2 = 56 / 30, m1 = 56.1 / 51;
  zrH(366, 380, IY, gs2, gs2 * m2 / 2, phI, 'stahl'); zrH(398, 412, IY, gs1, gs1 * m2 / 2, phI + .2, 'stahl');
  zrH(440, 456, IY, BOHR.z2, BOHR.z2 * m1 / 2, phI + .1, 'stahl');
  // Spindel mit Rädern (die Räder drehen nur, wenn die Schaltmuffe sie kuppelt; das andere läuft lose mit)
  welleH(176 + off, 428, AY, 9);
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 180 + off; x < 196 + off; x += 2.4) c.fillRect(x, AY - 9, 1, 18); /* Gewinde für das Bohrfutter */
  const phLos1 = -phI * gs1 / gg1, phLos2 = -phI * gs2 / gg2;
  zrH(366, 380, AY, gg2, gg2 * m2 / 2, gang === 2 ? phS : phLos2, 'stahl'); zrH(398, 412, AY, gg1, gg1 * m2 / 2, gang === 1 ? phS : phLos1, 'stahl');
  const mx = gang === 1 ? 386 : 382; c.fillStyle = metQ(AY - 16, 32, 'stahl'); c.fillRect(mx, AY - 16, 12, 32); c.fillStyle = 'rgba(20,24,30,.55)'; c.fillRect(mx + 4, AY - 16, 4, 32); c.strokeStyle = 'rgba(15,23,35,.6)'; c.strokeRect(mx, AY - 16, 12, 32); /* Schaltmuffe mit Nut */
  c.fillStyle = metS(mx + 4, 4, 'stahl'); c.fillRect(mx + 4.5, 176, 3, AY - 16 - 176 + 4); /* Schaltgabel */
  lagerH(416, 428, AY, 9, 20);
  // Ritzel auf der Motorwelle
  zrH(440, 458, AY, BOHR.z1, BOHR.z1 * m1 / 2, phM, 'stahl');
  // Rastenscheiben: vorne die mitdrehende (auf der Spindel), dahinter die feste
  const rast = (x0, x1, ph, rechts) => { c.fillStyle = metQ(AY - 27, 54, 'stahl'); c.fillRect(x0, AY - 27, x1 - x0, 54); c.strokeStyle = 'rgba(15,23,35,.55)'; c.lineWidth = .7; c.strokeRect(x0, AY - 27, x1 - x0, 54);
    c.fillStyle = 'rgba(30,36,44,.65)'; c.beginPath(); const xf = rechts ? x1 : x0, sgn = rechts ? 1 : -1; c.moveTo(xf, AY - 27);
    for (let y = -27; y <= 27; y += 1.5) { const a = Math.asin(L.clamp(y / 27, -1, 1)), fr = (((a + ph) / TAU * BOHR.rasten) % 1 + 1) % 1; c.lineTo(xf + sgn * 3.2 * fr, AY + y); } c.lineTo(xf, AY + 27); c.closePath(); c.fill(); };
  rast(346 + off, 354 + off, phS, true); rast(354, 362, 0, false);
  c.fillStyle = metS(357, 2, 'stahl'); c.fillRect(356, AY - 34, 3, 7); c.fillRect(356, AY + 27, 3, 7); /* Haltestifte der festen Scheibe */
  lagerH(296 + Math.min(0, off) * 0, 312, AY, 9, 25);
  // ---------- Schalter, Leitungen im Griff ----------
  const swX = 724, swY = 352; c.save(); schattenAn(.35, 6, 2); rr(swX, swY, 70, 88, 6); const sg = c.createLinearGradient(swX, 0, swX + 70, 0); sg.addColorStop(0, '#1d2127'); sg.addColorStop(.5, '#353b44'); sg.addColorStop(1, '#1a1e23'); c.fillStyle = sg; c.fill(); c.restore();
  c.fillStyle = '#9aa3ad'; for (let i = 0; i < 4; i++) c.fillRect(swX + 10 + i * 14, swY + 92, 8, 6); /* Klemmen */
  c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '9px Segoe UI'; c.textAlign = 'center'; c.fillText('Elektronik', swX + 35, swY + 48); c.textAlign = 'left';
  // Drücker mit Stellrad, Drehrichtungsumschalter
  const tz = lauf ? 10 * st.druck : 0;
  c.save(); schattenAn(.3, 5, 2); c.beginPath(); c.moveTo(726 - 0, 356); c.lineTo(700 + tz, 356); c.quadraticCurveTo(686 + tz, 360, 688 + tz, 380); c.quadraticCurveTo(694 + tz, 392, 690 + tz, 410); c.quadraticCurveTo(694 + tz, 424, 726, 424); c.closePath();
  const tg = c.createLinearGradient(688, 0, 726, 0); tg.addColorStop(0, '#5b636d'); tg.addColorStop(.4, '#2b3037'); tg.addColorStop(1, '#16191d'); c.fillStyle = tg; c.fill(); c.restore();
  c.fillStyle = '#c9cfd6'; rr(691 + tz, 364, 9, 14, 3); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 5; i++) c.fillRect(692 + tz, 365 + i * 2.6, 7, .8); /* Stellrad */
  c.fillStyle = '#2b3037'; rr(712, 336, 28, 9, 3); c.fill(); c.fillStyle = '#6b7480'; c.fillRect(714, 338, 10, 5);
  // Netzleitung im Griff: Zugentlastung, Adern zum Schalter
  leiter([[806, 600], [800, 560], [770, 470], [760, 446]], '#8b5a2b'); leiter([[814, 600], [812, 560], [790, 470], [786, 446]], '#2563eb');
  c.fillStyle = '#20242a'; rr(796, 596, 26, 46, 6); c.fill(); c.fillStyle = metQ(588, 10, 'stahl'); c.fillRect(788, 588, 42, 9); kreis(792, 592, 3, '#d5dbe1'); kreis(826, 592, 3, '#d5dbe1'); /* Mantel + Zugentlastungsbügel */
  // Motorleitungen (L über Schalter → Feldspule oben → Bürste oben; Bürste unten → Feldspule unten → N)
  const wL = [[748, swY + 2], [748, 346], [872, 300], [884, 214], [860, 188], [712, 186], [706, 196]];
  const wB1 = [[702, 190], [718, 180], [748, 180], [748, 196]];
  const wB2 = [[748, 304], [748, 318], [718, 318], [702, 310]];
  const wN = [[700, 312], [706, 326], [740, 334], [772, 346], [772, swY + 2]];
  leiter(wL, '#8b5a2b', 2.2); leiter(wB1, '#2f2f33', 2); leiter(wB2, '#2f2f33', 2); leiter(wN, '#2563eb', 2.2);
  if (st.strom && lauf) { const s = Math.sin(t * TAU * .25) * 60; [[[806, 600], [800, 560], [770, 470], [760, 446]], wL, wB1, wB2, wN, [[786, 446], [790, 470], [812, 560], [814, 600]]].forEach((p, i) => stromPunkte(p, s * (i % 2 ? 1 : 1) + i * 5)); }
  // ---------- Gehäusewände (Schnittflächen) ----------
  schnittwand(pfadBohr, 7); schnittwand(pfadGetr, 6, true);
  // Lüftungsschlitze
  c.fillStyle = dk ? '#0f141b' : '#1a1f26';
  for (let i = 0; i < 4; i++) { c.fillRect(836 + i * 16, 168, 7, 10); } for (let i = 0; i < 3; i++) { c.fillRect(486 + i * 14, 174, 6, 9); c.fillRect(486 + i * 14, 320, 6, 9); }
  // ---------- außen: Gangschieber, Umschalter, Bohrfutter, Bohrer, Knickschutz, Leitung ----------
  c.save(); schattenAn(.3, 5, 2); c.fillStyle = '#2b3037'; rr(370, 168, 34, 12, 4); c.fill(); c.restore(); c.fillStyle = '#4b5360'; rr(mx - 2, 165, 16, 11, 3); c.fill(); c.fillStyle = '#e2e8f0'; c.font = '700 10px Segoe UI'; c.textAlign = 'center'; c.fillText(String(gang), mx + 6, 174);
  c.save(); schattenAn(.3, 6, 2); c.beginPath(); c.ellipse(438, 170, 22, 9, 0, 0, TAU); const kg = c.createLinearGradient(0, 160, 0, 180); kg.addColorStop(0, '#5a636e'); kg.addColorStop(1, '#22272d'); c.fillStyle = kg; c.fill(); c.restore();
  c.fillStyle = '#20252b'; c.fillRect(434, 172, 8, 8); c.fillStyle = '#e2e8f0'; c.font = '700 10px Segoe UI'; c.fillText(schlag ? 'SCHLAG' : 'BOHREN', 438, 173.5); c.textAlign = 'left';
  // Bohrfutter (mit Spindel axial beweglich)
  const fx = off; c.save(); c.translate(fx, 0);
  c.save(); schattenAn(.3, 10, 4);
  c.beginPath(); c.moveTo(292, AY - 38); c.lineTo(292, AY + 38); c.lineTo(272, AY + 40); c.lineTo(214, AY + 36); c.lineTo(170, AY + 20); c.lineTo(164, AY + 12); c.lineTo(164, AY - 12); c.lineTo(170, AY - 20); c.lineTo(214, AY - 36); c.lineTo(272, AY - 40); c.closePath(); c.fillStyle = metQ(AY - 40, 80, 'stahl'); c.fill(); c.restore();
  c.fillStyle = metQ(AY - 36, 72, 'dunkel'); c.fillRect(216, AY - 36, 52, 72); /* Hülse */
  for (let k = 0; k < 44; k++) { const a = phS * (st.zeigeDrehung ? 1 : 1) + k * TAU / 44, co = Math.cos(a); if (co < .05) continue; const y = AY + 36 * Math.sin(a); c.fillStyle = `rgba(255,255,255,${(.08 + .18 * co).toFixed(3)})`; c.fillRect(218, y - .5, 48, .9 + co); } /* Rändel */
  c.fillStyle = metQ(AY - 41, 82, 'stahl'); c.fillRect(270, AY - 41, 14, 82); /* Zahnkranz */
  for (let k = 0; k < 30; k++) { const a = phS + k * TAU / 30, co = Math.cos(a); if (co < .05) continue; const y = AY + 41 * Math.sin(a); c.fillStyle = `rgba(20,26,34,${(.25 + .4 * co).toFixed(3)})`; c.fillRect(270, y - 1.2 * co, 14, 1.2 + co); }
  c.strokeStyle = 'rgba(15,23,35,.55)'; c.lineWidth = .8; c.strokeRect(216, AY - 36, 52, 72); c.strokeRect(270, AY - 41, 14, 82);
  c.fillStyle = metQ(AY - 12, 24, 'stahl'); c.beginPath(); c.moveTo(158, AY - 9); c.lineTo(172, AY - 13); c.lineTo(172, AY + 13); c.lineTo(158, AY + 9); c.closePath(); c.fill(); rand(); /* Backen vorn */
  // Bohrer
  const bx0 = 40, bx1 = 162, rb = schlag ? 7 : 8;
  c.save(); c.beginPath(); if (schlag) { c.moveTo(bx0, AY); c.lineTo(bx0 + 7, AY - 9); c.lineTo(bx0 + 15, AY - 9); c.lineTo(bx0 + 15, AY - rb); c.lineTo(bx1, AY - rb); c.lineTo(bx1, AY + rb); c.lineTo(bx0 + 15, AY + rb); c.lineTo(bx0 + 15, AY + 9); c.lineTo(bx0 + 7, AY + 9); }
  else { c.moveTo(bx0, AY); c.lineTo(bx0 + 5, AY - rb); c.lineTo(bx1, AY - rb); c.lineTo(bx1, AY + rb); c.lineTo(bx0 + 5, AY + rb); } c.closePath();
  c.fillStyle = metQ(AY - rb, 2 * rb, schlag ? 'stahl' : 'stahl'); c.fill(); c.clip();
  if (schlag) { c.fillStyle = 'rgba(40,70,110,.25)'; c.fillRect(bx0, AY - 10, bx1 - bx0, 20); }
  const steig = schlag ? 30 : 26, schief = rb * 1.15;
  for (let k = -2; k < 10; k++) { const x = bx0 + 14 + k * steig / 2 + ((phS / TAU * steig) % (steig / 2)); c.beginPath(); c.moveTo(x, AY - rb); c.lineTo(x + 7, AY - rb); c.lineTo(x + 7 - schief, AY + rb); c.lineTo(x - schief, AY + rb); c.closePath(); c.fillStyle = 'rgba(18,24,32,.55)'; c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 7.5, AY - rb, 1.2, 3); }
  c.fillStyle = metQ(AY - rb, 2 * rb, 'stahl'); c.fillRect(bx1 - 14, AY - rb, 14, 2 * rb); /* Schaft */
  c.restore();
  if (schlag) { c.fillStyle = metQ(AY - 9, 18, 'chrom'); c.beginPath(); c.moveTo(bx0, AY); c.lineTo(bx0 + 7, AY - 9); c.lineTo(bx0 + 13, AY - 9); c.lineTo(bx0 + 13, AY + 9); c.lineTo(bx0 + 7, AY + 9); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,23,35,.6)'; c.stroke(); } /* Hartmetallplatte */
  c.restore();
  // Knickschutz und Netzleitung außen
  c.save(); schattenAn(.3, 8, 3); c.beginPath(); c.moveTo(796, 636); c.lineTo(828, 636); c.lineTo(838, 700); c.lineTo(822, 702); c.closePath(); const ks = c.createLinearGradient(796, 0, 830, 0); ks.addColorStop(0, '#2a2e34'); ks.addColorStop(.45, '#555c66'); ks.addColorStop(1, '#1d2025'); c.fillStyle = ks; c.fill(); c.restore();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const y = 646 + i * 9; c.beginPath(); c.moveTo(799 + i * 1.3, y); c.lineTo(829 + i * .4, y); c.stroke(); } /* Rippen */
  c.lineCap = 'round'; c.strokeStyle = '#15181c'; c.lineWidth = 11; c.beginPath(); c.moveTo(830, 700); c.bezierCurveTo(838, 740, 870, 760, 930, 772); c.stroke(); c.strokeStyle = '#3a4048'; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); c.lineCap = 'butt';
  // Schutzklasse-II-Zeichen auf dem Griff
  c.strokeStyle = dk ? '#cbd5e1' : '#e2e8f0'; c.lineWidth = 1.2; c.strokeRect(864, 238, 22, 22); c.strokeRect(869, 243, 12, 12);
  // ---------- Kühlluft, Kraftfluss ----------
  if (lauf) { kuehlluft([[866, 160], [858, 186], [800, 210], [720, 230], [600, 222], [530, 210], [505, 186], [500, 160]], t); kuehlluft([[862, 342], [840, 300], [780, 292], [640, 294], [530, 292], [505, 312], [497, 340]], t + .3); }
  if (kraft) { const xs = gang === 1 ? 405 : 373; kraftBahn([[640, AY - 14], [450, AY - 14], [450, IY - 2], [xs, IY - 2], [xs, AY + 2], [290 + off, AY + 2], [160 + off, AY + 2], [44 + off, AY + 2]], t); }
};

// Getriebe von vorn (Einblendung): Stufe 1 und Stufe 2 nebeneinander
const maleGetriebeVorn = (x, y, w, hh, st) => {
  tafel(x, y, w, hh); c.fillStyle = L.farbe('text'); c.font = '700 15px Segoe UI'; c.textAlign = 'left'; c.fillText('Getriebe von vorn gesehen (Gang ' + st.gang + ')', x + 14, y + 24);
  const [zs, zg] = BOHR.gang[st.gang], m1 = 2.6, m2 = 2.5, cy = y + hh / 2 + 18;
  const ax = x + 70, bx = ax + m1 * (BOHR.z1 + BOHR.z2) / 2;
  const pA = st.phM, pB = Math.PI + Math.PI / BOHR.z2 - pA * BOHR.z1 / BOHR.z2;
  zrV(bx, cy, BOHR.z2, m1, pB, { kraft: st.kraft }); zrV(ax, cy, BOHR.z1, m1, pA, { kraft: st.kraft });
  const b2 = bx + 190, c2 = b2 + m2 * (zs + zg) / 2, pB2 = pB * 1, pC = Math.PI + Math.PI / zg - pB2 * zs / zg;
  zrV(c2, cy, zg, m2, pC, { kraft: st.kraft }); zrV(b2, cy, zs, m2, pB2, { kraft: st.kraft });
  c.setLineDash([5, 4]); linie(bx, cy, b2, cy, L.farbe('muted'), 1.2); c.setLineDash([]);
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'center';
  c.fillText('Ritzel ' + BOHR.z1 + ' Z.', ax, cy + 62); c.fillText('Zwischenrad ' + BOHR.z2 + ' Z.', bx, cy + 82);
  c.fillText(zs + ' Z.', b2, cy + 62); c.fillText('Spindelrad ' + zg + ' Z.', c2, cy + 82); c.fillText('gleiche Welle', (bx + m1 * BOHR.z2 / 2 + b2 - m2 * zs / 2) / 2, cy - 8);
  c.fillStyle = L.farbe('text'); c.font = '600 14px Segoe UI'; const i1 = BOHR.z2 / BOHR.z1, i2 = zg / zs;
  c.fillText(`Stufe 1: i₁ = ${BOHR.z2} : ${BOHR.z1} ≈ ${z(i1, 2)}`, (ax + bx) / 2, y + 48); c.fillText(`Stufe 2: i₂ = ${zg} : ${zs} = ${L.zk(i2, 2)}`, (b2 + c2) / 2, y + 48);
  c.fillText(`i gesamt = i₁ · i₂ ≈ ${z(i1 * i2, 1)}`, x + w / 2, y + hh - 12); c.textAlign = 'left';
};

// ---------------------------------------------------------------------------------------------
// Teil 2: Winkelschleifer im Schnitt
// ---------------------------------------------------------------------------------------------
const WY = 330, SX = 205;
const TEILE_W = [
  { id: 'arretierung', name: 'Spindelarretierung', box: [160, 244, 192, 300], lab: [40, 210], an: [168, 256], text: 'Knopf drücken und die Scheibe von Hand drehen, bis der Stift in eine Bohrung des Tellerrads einrastet. Dann lässt sich die Spannmutter mit dem Zweilochschlüssel lösen. Nur im Stillstand drücken – und vorher den Netzstecker ziehen!' },
  { id: 'handgriff', name: 'Zusatzhandgriff', box: [232, 58, 300, 262], lab: [80, 110], an: [240, 140], text: 'Den Winkelschleifer immer mit beiden Händen führen – nur so lässt sich ein Rückschlag abfangen. Der Griff kann je nach Arbeit links, rechts oder oben eingeschraubt werden.' },
  { id: 'kegelrad', name: 'Kegelradgetriebe (90°-Umlenkung)', box: [154, 312, 268, 372], lab: [40, 286], an: [180, 350], text: 'Das kleine Kegelrad (Ritzel, 10 Zähne) auf der Motorwelle treibt das große Kegelrad (Tellerrad, 31 Zähne) auf der senkrechten Spindel. Die Drehbewegung wird um 90° umgelenkt und untersetzt: i = 31 : 10 = 3,1. Die schräge (spiralförmige) Verzahnung macht das Getriebe leiser.' },
  { id: 'spindelW', name: 'Spindel mit Lagern', box: [190, 276, 222, 400], lab: [40, 386], an: [200, 384], text: 'Die senkrechte Spindel läuft oben in einem Nadellager und unten in einem Kugellager im Lagerflansch. Unten hat sie ein Gewinde M14 für die Spannmutter.' },
  { id: 'haube', name: 'Schutzhaube', box: [196, 398, 344, 492], lab: [356, 446], an: [334, 470], text: 'Fängt Bruchstücke der Scheibe ab und lenkt Funken ab. Sie muss immer montiert sein und so gedreht werden, dass sie zwischen Scheibe und Körper liegt. Zum Trennen von Metall und Stein ist eine geschlossene Trennschutzhaube vorgeschrieben.' },
  { id: 'scheibe', name: 'Trennscheibe / Schruppscheibe', box: [76, 440, 196, 476], lab: [40, 474], an: [110, 455], text: 'Trennscheiben sind dünn (etwa 1 mm) und nur zum Trennen da – niemals seitlich damit schleifen, sie bricht. Schruppscheiben sind dick (etwa 6 mm) und gekröpft und werden schräg (30–40°) über die Fläche geführt. Auf jeder Scheibe stehen Durchmesser, höchste Umfangsgeschwindigkeit und höchste zulässige Drehzahl – sie muss mindestens so groß sein wie die Drehzahl der Maschine.' },
  { id: 'flansch', name: 'Spannflansch und Spannmutter', box: [182, 436, 228, 472], lab: [190, 500], an: [196, 462], text: 'Die Scheibe sitzt zwischen Aufnahmeflansch und Spannmutter und wird nur durch Reibung mitgenommen. Spannmutter mit dem Zweilochschlüssel festziehen – nicht mit Hammer und Meißel.' },
  { id: 'luefterW', name: 'Lüfterrad', box: [308, 272, 352, 388], lab: [320, 200], an: [326, 280], text: 'Saugt die Kühlluft hinten an und bläst sie vorn am Getriebekopf hinaus. Dabei wird auch Schleifstaub aus dem Motor gehalten. Lüftungsschlitze freihalten und regelmäßig ausblasen.' },
  { id: 'motorW', name: 'Universalmotor (längs im Griff)', box: [382, 274, 540, 386], lab: [440, 200], an: [460, 282], text: 'Ein Universalmotor wie in der Bohrmaschine: Stator mit Feldspulen, Anker mit Kommutator und Kohlebürsten. Er liegt längs im schlanken Griffgehäuse und dreht im Leerlauf etwa 34 000-mal pro Minute.' },
  { id: 'buerstenW', name: 'Kommutator und Kohlebürsten', box: [544, 280, 600, 380], lab: [580, 200], an: [574, 290], text: 'Die Kohlebürsten leiten den Strom über den Kommutator in die Ankerspulen. Viele Winkelschleifer schalten bei abgenutzten Bürsten selbst ab (Abschaltkohlen).' },
  { id: 'schalterW', name: 'Paddelschalter mit Einschaltsperre', box: [420, 388, 700, 418], lab: [520, 434], an: [560, 404], text: 'Der Schalter muss gedrückt gehalten werden (Totmannschalter): Lässt man los, schaltet der Motor ab. Vorher muss die Einschaltsperre gelöst werden. Die Elektronik sorgt für sanften Anlauf und verhindert, dass die Maschine nach einem Stromausfall von selbst wieder anläuft (Wiederanlaufschutz).' },
  { id: 'kabelW', name: 'Netzkabel mit Knickschutz', box: [780, 310, 900, 360], lab: [800, 270], an: [830, 334], text: 'Zweiadrig: L (braun) und N (blau), schutzisoliert (Schutzklasse II) – kein Schutzleiter. Der Knickschutz verhindert Kabelbruch. Die Leitung immer nach hinten weg von der Scheibe führen!' }
];
const pfadWKopf = () => { c.beginPath(); c.moveTo(150, 296); c.quadraticCurveTo(150, 264, 184, 263); c.lineTo(304, 262); c.lineTo(304, 372); c.lineTo(250, 372); c.lineTo(250, 380); c.lineTo(160, 380); c.lineTo(160, 372); c.quadraticCurveTo(150, 372, 150, 356); c.closePath(); };
const pfadWFlansch = () => { c.beginPath(); c.moveTo(160, 380); c.lineTo(250, 380); c.lineTo(250, 398); c.lineTo(234, 398); c.lineTo(234, 418); c.lineTo(176, 418); c.lineTo(176, 398); c.lineTo(160, 398); c.closePath(); };
const pfadWMotor = () => { c.beginPath(); c.moveTo(302, 272); c.lineTo(686, 272); c.bezierCurveTo(740, 272, 772, 290, 788, 316); c.lineTo(790, 344); c.bezierCurveTo(772, 370, 740, 388, 686, 388); c.lineTo(302, 388); c.closePath(); };

const maleSchleifer = st => {
  const { phM, phS, lauf, kraft, t, scheibe, arret } = st, dk = L.dunkel();
  M.schatten(c, 470, 560, 820, 14, dk ? .3 : .14);
  // ---------- Zusatzhandgriff (oben eingeschraubt) ----------
  c.save(); schattenAn(.3, 12, 5);
  c.fillStyle = metS(260, 12, 'stahl'); c.fillRect(260, 238, 12, 26);
  c.beginPath(); c.moveTo(246, 240); c.lineTo(286, 240); c.lineTo(282, 222); c.lineTo(250, 222); c.closePath(); c.fillStyle = metS(246, 40, 'dunkel'); c.fill();
  rr(240, 70, 52, 154, 18); const hg = c.createLinearGradient(240, 0, 292, 0); hg.addColorStop(0, '#1b1f24'); hg.addColorStop(.3, '#4a525c'); hg.addColorStop(.55, '#2c3138'); hg.addColorStop(1, '#16191d'); c.fillStyle = hg; c.fill(); c.restore();
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 92; y < 210; y += 9) { rr(242, y, 48, 3.5, 1.7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.08)'; rr(250, 76, 8, 140, 4); c.fill();
  // ---------- Gehäuse-Innenseiten ----------
  schale(pfadWMotor); schale(pfadWKopf, true, true); schale(pfadWFlansch, true, true);
  // ---------- Motor ----------
  welleH(240, 630, WY, 4.5);
  luefter(312, 340, WY, 12, 52, phM, true);
  c.fillStyle = '#2d3239'; c.fillRect(344, WY - 58, 6, 18); c.fillRect(344, WY + 40, 6, 18);
  stator(402, 520, WY, 31, 54, 15); anker(406, 516, WY, 27, 13, phM); kommutator(554, 592, WY, 13, phM);
  buerste(574, WY, 13, -1, lauf); buerste(574, WY, 13, 1, lauf);
  c.fillStyle = '#4a515a'; c.fillRect(608, WY - 22, 20, 44); lagerH(612, 626, WY, 4.5, 13);
  // Schalter-Elektronik hinten, Leitungen
  c.save(); schattenAn(.3, 5, 2); rr(640, 342, 62, 36, 5); c.fillStyle = '#23272d'; c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '9px Segoe UI'; c.textAlign = 'center'; c.fillText('Elektronik', 671, 363); c.textAlign = 'left';
  const wL = [[786, 326], [730, 326], [700, 352]], wN = [[786, 334], [740, 340], [702, 366]];
  const wF = [[642, 350], [610, 296], [540, 286], [532, 290]], wB = [[574, 300 - 14], [596, 288], [640, 296]], wR = [[642, 372], [600, 380], [574, 363]];
  leiter(wL, '#8b5a2b', 2); leiter(wN, '#2563eb', 2); leiter(wF, '#8b5a2b', 1.8); leiter(wB, '#2f2f33', 1.6); leiter(wR, '#2563eb', 1.8);
  if (st.strom && lauf) { const s = Math.sin(t * TAU * .25) * 60; [wL, wF, wB, wR, wN].forEach((p, i) => stromPunkte(p, s + i * 5)); }
  // ---------- Kegelradgetriebe, Spindel ----------
  lagerH(282, 296, WY, 4.5, 13);
  // Spindel (senkrecht)
  welleV(SX, 282, 470, 7);
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 452; y < 470; y += 2.2) c.fillRect(SX - 7, y, 14, .9); /* Gewinde M14 */
  lagerV(282, 298, SX, 7, 14); lagerV(380, 396, SX, 7, 19);
  // Tellerrad: Körper, kegelige Zahnfläche oben
  const g0 = 341, g1 = 345.5, gu = 358;
  c.save(); schattenAn(.25, 5, 2); c.beginPath(); c.moveTo(SX - 48, g1); c.lineTo(SX - 34, g0); c.lineTo(SX + 34, g0); c.lineTo(SX + 48, g1); c.lineTo(SX + 48, gu); c.lineTo(SX + 14, gu); c.lineTo(SX + 14, 368); c.lineTo(SX - 14, 368); c.lineTo(SX - 14, gu); c.lineTo(SX - 48, gu); c.closePath();
  c.fillStyle = metS(SX - 48, 96, 'stahl'); c.fill(); c.restore(); rand('rgba(15,23,35,.55)');
  for (let k = 0; k < WS.z2; k++) { const a = phS + k * TAU / WS.z2, co = Math.cos(a); if (co < .02) continue; const s = Math.sin(a);
    c.strokeStyle = `rgba(20,26,34,${(.3 + .45 * co).toFixed(3)})`; c.lineWidth = .8 + 1.6 * co; c.beginPath(); c.moveTo(SX + 34 * s, g0 + .6); c.lineTo(SX + 48 * s + 2 * s, g1 + 2); c.stroke();
    c.strokeStyle = `rgba(255,255,255,${(.35 * co).toFixed(3)})`; c.lineWidth = .7; c.beginPath(); c.moveTo(SX + 34 * s + 2, g0 + .4); c.lineTo(SX + 48 * s + 2 * s + 2, g1 + 1.4); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(SX - 33, gu - 9, 6, 9); /* Bohrung für den Arretierstift (Schnitt) */
  // Ritzel (Kegelrad auf der Motorwelle)
  const rx0 = 240, rx1 = 258, r0 = 11.3, r1 = 17.1;
  c.beginPath(); c.moveTo(rx0, WY - r0); c.lineTo(rx1, WY - r1); c.lineTo(rx1, WY + r1); c.lineTo(rx0, WY + r0); c.closePath(); c.fillStyle = metQ(WY - r1, 2 * r1, 'stahl'); c.fill(); rand('rgba(15,23,35,.55)');
  for (let k = 0; k < WS.z1; k++) { const a = phM + k * TAU / WS.z1, co = Math.cos(a); if (co < .02) continue; const s = Math.sin(a); c.strokeStyle = `rgba(20,26,34,${(.35 + .45 * co).toFixed(3)})`; c.lineWidth = 1 + 2.4 * co; c.beginPath(); c.moveTo(rx0 + 1, WY + r0 * s); c.lineTo(rx1 - 1, WY + r1 * s); c.stroke(); }
  c.fillStyle = metQ(WY - 10, 20, 'stahl'); c.fillRect(rx1, WY - 10, 10, 20);
  // Spindelarretierung: Knopf oben, Stift mit Feder
  const ap = arret ? 11 : 0; welleV(175, 262 + ap, 334 + ap, 3); c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(175 + (i % 2 ? 6 : -6), 268 + ap + i * (20 - ap) / 8); c.stroke();
  // Spindel-Hals, Flansch, Scheibe, Spannmutter
  const trenn = scheibe === 'trenn';
  // ---------- Gehäusewände ----------
  schnittwand(pfadWMotor, 6); schnittwand(pfadWKopf, 6, true); schnittwand(pfadWFlansch, 5, true);
  c.fillStyle = dk ? '#0f141b' : '#1a1f26'; for (let i = 0; i < 4; i++) { c.fillRect(706 + i * 15, 271, 7, 8); c.fillRect(706 + i * 15, 381, 7, 8); } for (let i = 0; i < 3; i++) { c.fillRect(312 + i * 12, 268, 5, 9); c.fillRect(312 + i * 12, 383, 5, 9); }
  c.save(); schattenAn(.35, 4, 2); rr(164, 250 + ap * .6, 22, 14, 4); const ak = c.createLinearGradient(0, 250, 0, 264); ak.addColorStop(0, '#6b7480'); ak.addColorStop(1, '#2a3037'); c.fillStyle = ak; c.fill(); c.restore();
  // Schutzhaube im Schnitt: hintere Hälfte des Mantels (Innenseite, dunkel) hinter der Scheibe
  { const hi = c.createLinearGradient(205, 0, 334, 0); hi.addColorStop(0, '#3b424b'); hi.addColorStop(.7, '#59616b'); hi.addColorStop(1, '#3a4048'); c.fillStyle = hi; c.beginPath(); c.moveTo(236, 418); c.lineTo(332, 432); c.lineTo(332, 488); c.lineTo(205, 488); c.lineTo(205, 436); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(205, 476, 127, 12); }
  // Aufnahmeflansch, Scheibe, Spannmutter
  welleV(SX, 418, 452, 7);
  c.fillStyle = metQ(440, 12, 'stahl'); c.fillRect(SX - 20, 440, 40, 12); c.strokeStyle = 'rgba(15,23,35,.55)'; c.strokeRect(SX - 20, 440, 40, 12);
  const R = 125;
  if (trenn) { const sg = c.createLinearGradient(0, 452, 0, 456); sg.addColorStop(0, '#6b6259'); sg.addColorStop(1, '#2d2925'); c.fillStyle = sg; c.fillRect(SX - R, 452, 2 * R, 3.4); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(SX - R, 455, 2 * R, .8); }
  else { c.beginPath(); c.moveTo(SX - 30, 452); c.lineTo(SX + 30, 452); c.lineTo(SX + 42, 458); c.lineTo(SX + R, 458); c.lineTo(SX + R, 470); c.lineTo(SX + 40, 470); c.lineTo(SX + 30, 464); c.lineTo(SX - 30, 464); c.lineTo(SX - 40, 470); c.lineTo(SX - R, 470); c.lineTo(SX - R, 458); c.lineTo(SX - 42, 458); c.closePath();
    const sg = c.createLinearGradient(0, 452, 0, 470); sg.addColorStop(0, '#7a7068'); sg.addColorStop(.5, '#4a433d'); sg.addColorStop(1, '#2a2622'); c.fillStyle = sg; c.fill(); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 70; i++) c.fillRect(SX - R + (i * 37) % (2 * R), 459 + (i * 13) % 10, 1.3, 1.3); rand('rgba(0,0,0,.6)'); }
  const ny = trenn ? 455.4 : 464; c.fillStyle = metQ(ny, 9, 'stahl'); c.fillRect(SX - 17, ny, 34, 9); c.strokeStyle = 'rgba(15,23,35,.55)'; c.strokeRect(SX - 17, ny, 34, 9); c.fillStyle = '#1f252c'; c.fillRect(SX - 11, ny + 2, 4, 5); c.fillRect(SX + 7, ny + 2, 4, 5);
  if (lauf) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(SX - R, trenn ? 451 : 457, 2 * R, trenn ? 5 : 14); }
  // Schutzhaube (Stahlblech): Spannband am Hals, Deckblech, Mantel über der hinteren Hälfte
  // Schnittkanten des Stahlblechs: Deckblech (schräg vom Spannband) und Mantel mit eingebördeltem Rand
  const blechSchnitt = () => { c.beginPath(); c.moveTo(232, 412); c.lineTo(338, 427); c.lineTo(338, 492); c.lineTo(322, 492); c.lineTo(322, 487); c.lineTo(332, 487); c.lineTo(332, 433); c.lineTo(232, 419); c.closePath(); };
  c.save(); schattenAn(.3, 6, 2); blechSchnitt(); c.fillStyle = '#c9d0d8'; c.fill(); c.restore(); blechSchnitt(); c.fillStyle = schraffur('rgba(40,48,58,.6)', 5); c.fill(); rand('rgba(15,23,35,.8)', 1);
  c.fillStyle = metQ(400, 18, 'stahl'); c.fillRect(176, 400, 60, 18); c.strokeStyle = 'rgba(15,23,35,.55)'; c.strokeRect(176, 400, 60, 18); kreis(240, 409, 5, '#3a4048'); kreis(240, 409, 2.4, '#9aa3ad'); /* Spannband mit Schraube */
  // ---------- Paddelschalter, Leitung, Knickschutz ----------
  const pd = lauf ? -5 : 0; c.save(); schattenAn(.35, 6, 3); c.beginPath(); c.moveTo(696, 390); c.lineTo(696, 402 + pd * .1); c.lineTo(450, 410 + pd); c.quadraticCurveTo(424, 412 + pd, 422, 398 + pd); c.lineTo(430, 394 + pd); c.lineTo(686, 388); c.closePath();
  const pg = c.createLinearGradient(0, 388, 0, 412); pg.addColorStop(0, '#4b535d'); pg.addColorStop(1, '#1b1f24'); c.fillStyle = pg; c.fill(); c.restore(); kreis(690, 394, 3.5, '#9aa3ad');
  c.fillStyle = '#6b7480'; c.save(); c.translate(452, 410 + pd); c.rotate(lauf ? -.5 : 0); c.fillRect(-3, 0, 6, 15); c.restore(); /* Einschaltsperre */
  c.save(); schattenAn(.3, 8, 3); c.beginPath(); c.moveTo(788, 318); c.lineTo(854, 324); c.lineTo(854, 336); c.lineTo(788, 342); c.closePath(); const ks = c.createLinearGradient(0, 318, 0, 342); ks.addColorStop(0, '#555c66'); ks.addColorStop(.5, '#2a2e34'); ks.addColorStop(1, '#1b1e22'); c.fillStyle = ks; c.fill(); c.restore();
  c.strokeStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 6; i++) linie(796 + i * 10, 320 + i * .5, 796 + i * 10, 340 - i * .5, 'rgba(0,0,0,.45)', 1);
  c.lineCap = 'round'; c.strokeStyle = '#15181c'; c.lineWidth = 10; c.beginPath(); c.moveTo(852, 330); c.bezierCurveTo(910, 332, 945, 360, 948, 430); c.lineTo(950, 772); c.stroke(); c.strokeStyle = '#3a4048'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.stroke(); c.lineCap = 'butt';
  c.strokeStyle = dk ? '#cbd5e1' : '#e2e8f0'; c.lineWidth = 1.2; c.strokeRect(724, 312, 18, 18); c.strokeRect(728, 316, 10, 10);
  // ---------- Kühlluft und Kraftfluss ----------
  if (lauf) { kuehlluft([[742, 262], [720, 292], [600, 300], [450, 292], [360, 296], [330, 286], [318, 256]], t); kuehlluft([[742, 398], [720, 368], [600, 362], [450, 368], [360, 364], [330, 374], [318, 404]], t + .3); }
  if (kraft) kraftBahn([[480, WY - 12], [262, WY - 12], [SX + 16, WY - 12], [SX + 16, 470]], t);
};

// Ansicht auf die Scheibe beim Trennen mit Funkenflug
const maleTrennen = (x, y, w, hh, st) => {
  const dk = L.dunkel(); tafel(x, y, w, hh); c.fillStyle = L.farbe('text'); c.font = '700 15px Segoe UI'; c.textAlign = 'left'; c.fillText('Trennen – Blick auf die Scheibe', x + 14, y + 24);
  c.save(); rr(x + 1, y + 34, w - 2, hh - 35, 10); c.clip();
  const cx = x + w * .44, cy = y + 142, R = 80, yb = cy + R - 14;
  // Getriebekopf und Motorgehäuse hinter der Scheibe
  c.save(); schattenAn(.3, 10, 4); const mg = c.createLinearGradient(0, cy - 38, 0, cy + 38); mg.addColorStop(0, '#5c646f'); mg.addColorStop(.35, '#3a4049'); mg.addColorStop(1, '#1d2127'); c.fillStyle = mg; rr(cx + 40, cy - 38, w, 76, 20); c.fill(); c.restore();
  c.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 4; i++) rr(cx + 230 + i * 16, cy - 30, 7, 14, 3), c.fill();
  // Scheibe
  const sp = st.phS; c.save(); schattenAn(.35, 10, 4); kreis(cx, cy, R, '#3d3833'); c.restore();
  const sg = c.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, R); sg.addColorStop(0, '#6d655d'); sg.addColorStop(1, '#2f2a26'); kreis(cx, cy, R, sg);
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; c.translate(cx, cy); c.rotate(sp); for (let i = -R; i < R; i += 7) { c.beginPath(); c.moveTo(i, -R); c.lineTo(i, R); c.stroke(); c.beginPath(); c.moveTo(-R, i); c.lineTo(R, i); c.stroke(); } c.restore(); /* Gewebe */
  // Etikett (dreht mit)
  c.save(); c.translate(cx, cy); c.rotate(sp); const eg = c.createRadialGradient(0, 0, 10, 0, 0, 52); eg.addColorStop(0, '#e8ecf0'); eg.addColorStop(1, '#c6ced6'); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.arc(0, 0, 19, 0, TAU, true); c.fillStyle = eg; c.fill('evenodd');
  const ok = st.etikett === 'ok'; c.fillStyle = ok ? '#1d4ed8' : '#7c3aed'; c.beginPath(); c.arc(0, 0, 50, -2.6, -.55); c.arc(0, 0, 36, -.55, -2.6, true); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.font = '700 10px Segoe UI'; c.textAlign = 'center'; c.fillText(ok ? '80 m/s' : '50 m/s', 0, -38); c.fillStyle = '#1e293b'; c.font = '700 11px Segoe UI'; c.fillText('Ø 125 × 1,0', 0, 30); c.font = '700 10px Segoe UI'; c.fillText(ok ? 'max. 12 250 min⁻¹' : 'max. 7 640 min⁻¹', 0, 43); c.restore();
  c.fillStyle = metS(cx - 18, 36, 'stahl'); kreis(cx, cy, 18, metS(cx - 18, 36, 'stahl')); kreis(cx, cy, 7, '#1f252c'); for (const a of [0, Math.PI]) kreis(cx + Math.cos(a + sp) * 12, cy + Math.sin(a + sp) * 12, 2.4, '#1f252c');
  if (st.lauf) { c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.arc(cx, cy, 20, 0, TAU, true); c.fillStyle = 'rgba(80,72,64,.45)'; c.fill('evenodd'); c.restore(); }
  // Werkstück: Flachstahl quer zur Scheibe (Stirnseite zu sehen), im Schraubstock; die Scheibe steckt in der Schnittfuge
  const bw = 82; c.fillStyle = '#34506e'; rr(cx - bw - 46, yb - 6, 46, 58, 3); c.fill(); rr(cx + bw, yb - 6, 46, 58, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(cx - bw - 44, yb - 4, 42, 3); c.fillRect(cx + bw + 2, yb - 4, 42, 3); /* Schraubstockbacken */
  c.save(); schattenAn(.25, 6, 2); const bg = c.createLinearGradient(cx - bw, yb, cx + bw, yb + 44); bg.addColorStop(0, '#a9b1ba'); bg.addColorStop(1, '#6f7882'); c.fillStyle = bg; c.fillRect(cx - bw, yb, 2 * bw, 44); c.restore(); c.strokeStyle = 'rgba(15,23,35,.55)'; c.lineWidth = 1; c.strokeRect(cx - bw, yb, 2 * bw, 44);
  c.strokeStyle = 'rgba(40,50,60,.18)'; for (let i = 0; i < 14; i++) linie(cx - bw + 4, yb + 4 + i * 3, cx + bw - 4, yb + 3 + i * 3, 'rgba(40,50,60,.14)', .8); /* Sägeriefen der Stirnseite */
  const fx = Math.sqrt(R * R - (R - 14) ** 2); c.fillStyle = 'rgba(15,18,22,.75)'; c.fillRect(cx - fx, yb - 1, 2 * fx, 2.5); /* Schnittfuge oben */
  // Schutzhaube (Mantel um die obere, dem Körper zugewandte Hälfte)
  const a0 = -Math.PI - .25, a1 = .3; c.save(); schattenAn(.3, 8, 3); c.beginPath(); c.arc(cx, cy, R + 14, a0, a1); c.arc(cx, cy, R + 3, a1, a0, true); c.closePath(); const hg = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R); hg.addColorStop(0, '#eef1f4'); hg.addColorStop(.5, '#aab2bb'); hg.addColorStop(1, '#5d666f'); c.fillStyle = hg; c.fill(); c.restore(); rand('rgba(15,23,35,.55)', 1);
  c.strokeStyle = '#b91c1c'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 8.5, -1.9, -1.2); c.stroke(); const pa = -1.2; pfeil(cx + Math.cos(pa - .05) * (R + 8.5), cy + Math.sin(pa - .05) * (R + 8.5), cx + Math.cos(pa + .12) * (R + 8.5), cy + Math.sin(pa + .12) * (R + 8.5), '#b91c1c', 3, 10);
  // Funken: tangential in Drehrichtung aus der Schnittfuge, Schwerkraft biegt die Bahn nach unten
  c.globalCompositeOperation = dk ? 'lighter' : 'source-over';
  for (const f of st.funken) { const al = Math.max(0, 1 - f.t / f.l); c.strokeStyle = `rgba(255,${Math.round(180 + 60 * al)},${Math.round(60 + 100 * al)},${(.95 * al).toFixed(3)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x - f.vx * .018, f.y - f.vy * .018); c.stroke(); }
  c.globalCompositeOperation = 'source-over';
  if (st.lauf && st.scheibe === 'trenn') M.leuchten(c, cx - fx, yb, 26, [255, 190, 90], .75);
  c.restore();
  // Beschriftung
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'left';
  c.fillText('Schutzhaube zum Körper hin', cx + R - 6, y + 52); c.fillText('Funken fliegen in Drehrichtung', x + 16, y + 52); c.fillText('nach vorn, weg vom Körper', x + 16, y + 68);
  c.textAlign = 'right'; c.fillText('Bedienperson steht hier →', x + w - 12, y + hh - 10); c.textAlign = 'left';
  return { cx, cy, R, yb };
};

// ---------------------------------------------------------------------------------------------
// Teil 3: Vergleich (Drehzahl, Drehmoment, Übersetzung)
// ---------------------------------------------------------------------------------------------
const AUFGABEN = [
  { t: 'Bohrmaschine, Gang 1: Der Motor dreht 21 000-mal pro Minute, die Übersetzung ist i ≈ 18,7. Wie schnell dreht die Spindel?', l: 'n_Spindel = n_Motor : i = 21 000 /min : 18,7 ≈ 1 120 /min.' },
  { t: 'Bohrmaschine, Gang 2: Die Spindel dreht 3 000 /min, der Motor 21 000 /min. Berechne die Übersetzung i.', l: 'i = n_Motor : n_Spindel = 21 000 : 3 000 = 7. Der Motor dreht 7-mal so schnell wie die Spindel.' },
  { t: 'Bohrmaschine, Stufe für Stufe: Ritzel 9 Zähne → Zwischenrad 42 Zähne, dann 12 → 48 Zähne. Berechne i₁, i₂ und i gesamt.', l: 'i₁ = 42 : 9 ≈ 4,67;  i₂ = 48 : 12 = 4;  i = i₁ · i₂ ≈ 4,67 · 4 ≈ 18,7.' },
  { t: 'Winkelschleifer: Ritzel 10 Zähne, Tellerrad 31 Zähne, Motor 34 000 /min. Berechne i und die Drehzahl der Scheibe.', l: 'i = 31 : 10 = 3,1;  n_Spindel = 34 000 /min : 3,1 ≈ 11 000 /min.' },
  { t: 'Umfangsgeschwindigkeit: Scheibe Ø 125 mm, n = 11 000 /min. Wie schnell ist der Rand? Darf eine Scheibe mit „80 m/s“ benutzt werden? (v = π · d · n)', l: 'v = 3,14 · 0,125 m · 11 000 : 60 s ≈ 72 m/s. 72 m/s < 80 m/s → zulässig. Eine 50-m/s-Scheibe wäre zu schwach – sie kann zerplatzen.' },
  { t: 'Drehmoment: Der Bohrmaschinenmotor hat 0,23 Nm. Wie groß ist das Drehmoment an der Spindel in Gang 1 (i = 18,7) und in Gang 2 (i = 7)? (ohne Verluste: M_Spindel = M_Motor · i)', l: 'Gang 1: 0,23 Nm · 18,7 ≈ 4,3 Nm;  Gang 2: 0,23 Nm · 7 ≈ 1,6 Nm. Langsamer Gang = mehr Drehmoment.' }
];
const maleVergleich = st => {
  const dk = L.dunkel(), g = st.gangV, iB = iBohr(g), nMB = BOHR.n * st.druck, nSB = nMB / iB, MmB = BOHR.P / (TAU * BOHR.n / 60), MsB = MmB * iB;
  const nSW = WS.n / iWs, MmW = WS.P / (TAU * WS.n / 60), MsW = MmW * iWs;
  const karte = (x, ti) => { tafel(x, 20, 590, 520); c.fillStyle = L.farbe('text'); c.font = '700 18px Segoe UI'; c.textAlign = 'left'; c.fillText(ti, x + 18, 50); };
  karte(20, 'Schlagbohrmaschine – Gang ' + g); karte(640, 'Winkelschleifer Ø 125 mm');
  // Bohrmaschine: Getriebe von vorn
  const [zs, zg] = BOHR.gang[g], m1 = 3, m2 = 2.7, cy = 190, ax = 90, bx = ax + m1 * (BOHR.z1 + BOHR.z2) / 2, b2 = bx + 170, c2 = b2 + m2 * (zs + zg) / 2;
  const pA = st.phMV, pB = Math.PI + Math.PI / BOHR.z2 - pA * BOHR.z1 / BOHR.z2, pC = Math.PI + Math.PI / zg - pB * zs / zg;
  zrV(bx, cy, BOHR.z2, m1, pB); zrV(ax, cy, BOHR.z1, m1, pA); zrV(c2, cy, zg, m2, pC); zrV(b2, cy, zs, m2, pB);
  c.setLineDash([5, 4]); linie(bx, cy, b2, cy, L.farbe('muted'), 1.2); c.setLineDash([]);
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'center'; c.fillText('Motor: ' + BOHR.z1 + ' Z.', ax, cy - 64); c.fillText(BOHR.z2 + ' Z.', bx, cy + 82); c.fillText(zs + ' Z.', b2, cy + 70); c.fillText('Spindel: ' + zg + ' Z.', c2, cy + 82);
  // Winkelschleifer: Kegelradpaar vergrößert (Seitenansicht)
  c.save(); c.translate(640 + 300 - 2.2 * SX, 175 - 2.2 * WY); c.scale(2.2, 2.2);
  const p0 = 341, p1 = 345.5, pu = 358;
  welleV(SX, 300, 395, 7); welleH(240, 330, WY, 4.5);
  c.beginPath(); c.moveTo(SX - 48, p1); c.lineTo(SX - 34, p0); c.lineTo(SX + 34, p0); c.lineTo(SX + 48, p1); c.lineTo(SX + 48, pu); c.lineTo(SX - 48, pu); c.closePath(); c.fillStyle = metS(SX - 48, 96, 'stahl'); c.fill(); rand('rgba(15,23,35,.55)', .5);
  for (let k = 0; k < WS.z2; k++) { const a = st.phSWV + k * TAU / WS.z2, co = Math.cos(a); if (co < .02) continue; const s = Math.sin(a); c.strokeStyle = `rgba(20,26,34,${(.3 + .45 * co).toFixed(3)})`; c.lineWidth = .5 + .9 * co; c.beginPath(); c.moveTo(SX + 34 * s, p0 + .6); c.lineTo(SX + 50 * s, p1 + 2); c.stroke(); }
  c.beginPath(); c.moveTo(240, WY - 11.3); c.lineTo(258, WY - 17.1); c.lineTo(258, WY + 17.1); c.lineTo(240, WY + 11.3); c.closePath(); c.fillStyle = metQ(WY - 17.1, 34.2, 'stahl'); c.fill(); rand('rgba(15,23,35,.55)', .5);
  for (let k = 0; k < WS.z1; k++) { const a = st.phMWV + k * TAU / WS.z1, co = Math.cos(a); if (co < .02) continue; const s = Math.sin(a); c.strokeStyle = `rgba(20,26,34,${(.35 + .45 * co).toFixed(3)})`; c.lineWidth = .6 + 1.4 * co; c.beginPath(); c.moveTo(241, WY + 11.3 * s); c.lineTo(257, WY + 17.1 * s); c.stroke(); }
  c.restore();
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'left'; c.fillText('Motorwelle, Ritzel ' + WS.z1 + ' Z. →', 990, 110); c.fillText('Tellerrad ' + WS.z2 + ' Z. auf der Spindel', 990, 250); c.fillText('↓ Spindel mit Scheibe', 900, 330);
  // Werte und Balken
  const zeile = (x, y, txt, wert, anteil, farbe) => { c.textAlign = 'left'; c.fillStyle = L.farbe('text'); c.font = '15px Segoe UI'; c.fillText(txt, x, y); c.font = '700 15px Segoe UI'; c.textAlign = 'right'; c.fillText(wert, x + 550, y); c.textAlign = 'left';
    rr(x, y + 7, 550, 10, 5); c.fillStyle = dk ? 'rgba(148,163,184,.15)' : 'rgba(100,116,139,.15)'; c.fill(); if (anteil > 0) { rr(x, y + 7, Math.max(10, 550 * Math.min(1, anteil)), 10, 5); c.fillStyle = farbe; c.fill(); } };
  const nmax = 35000, mmax = 5;
  zeile(40, 330, 'Drehzahl Motor n_Motor', zahl(nMB) + ' /min', nMB / nmax, '#64748b'); zeile(40, 372, 'Übersetzung i = n_Motor : n_Spindel', '≈ ' + z(iB, 1), 0, '#000');
  zeile(40, 414, 'Drehzahl Spindel n_Spindel', zahl(nSB) + ' /min', nSB / nmax, '#0284c7'); zeile(40, 456, 'Drehmoment an der Spindel (Rechenwert)', z(MsB * st.druck ** 0, 1) + ' Nm', MsB / mmax, '#ea580c');
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Motor: ${z(MmB, 2)} Nm · i ≈ ${z(iB, 1)} → ${z(MsB, 1)} Nm (ohne Reibungsverluste)`, 40, 505);
  zeile(660, 330, 'Drehzahl Motor n_Motor', zahl(WS.n) + ' /min', WS.n / nmax, '#64748b'); zeile(660, 372, 'Übersetzung i = 31 : 10', '= ' + z(iWs, 1), 0, '#000');
  zeile(660, 414, 'Drehzahl Spindel n_Spindel', '≈ ' + zahl(Math.round(nSW / 100) * 100) + ' /min', nSW / nmax, '#0284c7'); zeile(660, 456, 'Drehmoment an der Spindel (Rechenwert)', z(MsW, 2) + ' Nm', MsW / mmax, '#ea580c');
  c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Motor: ${z(MmW, 2)} Nm · i = 3,1 → ${z(MsW, 2)} Nm · Rand der Scheibe: v = π · d · n ≈ ${z(Math.PI * .125 * nSW / 60, 0)} m/s`, 660, 505);
  // Aufgabe
  tafel(20, 556, 1210, 194); const a = AUFGABEN[st.aufgabe]; c.fillStyle = dk ? '#38bdf8' : '#0369a1'; c.font = '700 17px Segoe UI'; c.fillText('Aufgabe ' + (st.aufgabe + 1) + ' von ' + AUFGABEN.length, 40, 588);
  c.fillStyle = L.farbe('text'); c.font = '17px Segoe UI'; let yy = umbruch(a.t, 40, 618, 1170, 24);
  if (st.loesung) { c.fillStyle = dk ? '#86efac' : '#15803d'; c.font = '600 17px Segoe UI'; umbruch('Lösung: ' + a.l, 40, yy + 10, 1170, 24); } else { c.fillStyle = L.farbe('muted'); c.font = 'italic 15px Segoe UI'; c.fillText('Erst selbst rechnen, dann „Lösung zeigen“ antippen.', 40, yy + 12); }
};

// ---------------------------------------------------------------------------------------------
L.versuch({ id: 'elektrowerkzeuge', fach: 'technik', bereich: 'Maschinen & Werkzeuge', icon: '🔩', titel: 'Elektrowerkzeuge im Funktionsschnitt', jg: '7–10',
  kurz: 'Schlagbohrmaschine und Winkelschleifer aufgeschnitten: Universalmotor, Kommutator und Kohlebürsten, Zahnrad- und Kegelradgetriebe, Schlagwerk, Schutzhaube. Bauteile antippen, Kraftfluss verfolgen, Drehzahl, Drehmoment und Übersetzung berechnen.',
  stichworte: 'Bohrmaschine Schlagbohrmaschine Winkelschleifer Flex Universalmotor Getriebe Übersetzung Drehmoment Kegelrad Schutzklasse',
  start(v) {
    const C = v.canvas(), cv = C.cv;
    let ansicht = 'bohr', t = 0, sel = null, selW = null, beschr = true, kraft = true, strom = true;
    // Bohrmaschine
    let laeuft = false, druck = 1, nRel = 0, gang = 1, schlag = false, phM = 0, phI = 0, phS = 0;
    // Winkelschleifer
    let laeuftW = false, nRelW = 0, scheibe = 'trenn', etikett = 'ok', arret = false, phMW = 0, phSW = 0, funken = [], warnW = '', warnZeit = 0;
    // Vergleich
    let gangV = 1, druckV = 1, aufgabe = 0, loesung = false, phMV = 0, phMWV = 0, phSWV = 0;
    const entdeckt = new Set(), entdecktW = new Set(), gaenge = new Set(), loesungen = new Set(); let schlagGesehen = false, kraftGesehen = false, falschGesehen = false;
    let geo = { u: 1, ox: 0, oy: 0 }, trennGeo = null;

    v.zeiger(cv, { down: p => { const x = (p.x - geo.ox) / geo.u, y = (p.y - geo.oy) / geo.u;
      const liste = ansicht === 'bohr' ? TEILE_B : ansicht === 'schleifer' ? TEILE_W : null; if (!liste) return;
      const tr = liste.find(q => x >= q.box[0] && x <= q.box[2] && y >= q.box[1] && y <= q.box[3]);
      if (ansicht === 'bohr') { sel = tr || null; if (tr) entdeckt.add(tr.id); if (tr && tr.id === 'modus') { schlag = !schlag; zeigeReg(); } if (tr && tr.id === 'gang') { if (laeuft) L.toast('Gang nur im Stillstand umschalten!', 2500); else { gang = gang === 1 ? 2 : 1; zeigeReg(); } } }
      else { selW = tr || null; if (tr) entdecktW.add(tr.id); if (tr && tr.id === 'arretierung') druckeArret(); }
      v.aktualisiere(); } });

    const druckeArret = () => { if (laeuftW || nRelW > .02) { warnW = 'Spindelarretierung nur im Stillstand drücken – sonst bricht der Sperrstift oder das Getriebe!'; warnZeit = 4; falschGesehen = true; return; } arret = !arret; };
    const startW = () => { if (laeuftW) { laeuftW = false; return; } if (arret) { warnW = 'Erst die Spindelarretierung lösen!'; warnZeit = 3; return; }
      if (etikett !== 'ok') { warnW = 'Nicht einschalten! Die Scheibe ist nur bis 7 640 /min zugelassen, die Maschine dreht 11 000 /min – sie kann zerplatzen.'; warnZeit = 5; falschGesehen = true; return; }
      laeuftW = true; warnW = ''; };

    v.loop(dt => {
      t += dt; const W = C.w, Hh = C.h, dk = L.dunkel(); c = C.ctx; c.setTransform(1, 0, 0, 1, 0, 0); const dpr = cv.width / Math.max(1, W); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Bewegung
      nRel += ((laeuft ? druck : 0) - nRel) * Math.min(1, dt * 2.2);
      const nM = BOHR.n * nRel, wM = nM * VIS * TAU; phM += wM * dt; phI = -phM * BOHR.z1 / BOHR.z2; phS = -phI * BOHR.gang[gang][0] / BOHR.gang[gang][1];
      if (laeuft && nRel > .2) gaenge.add(gang); if (laeuft && schlag) schlagGesehen = true; if (laeuft && kraft) kraftGesehen = true;
      nRelW += ((laeuftW ? 1 : 0) - nRelW) * Math.min(1, dt * 1.6); phMW += WS.n * nRelW * VIS * TAU * dt; phSW = phMW / iWs;
      phMV += BOHR.n * druckV * VIS * TAU * dt; phMWV += WS.n * VIS * TAU * dt * .5; phSWV = phMWV / iWs;
      if (warnZeit > 0) warnZeit -= dt;
      // Funken
      if (trennGeo && laeuftW && scheibe === 'trenn' && nRelW > .5) { const { cx, cy, R, yb } = trennGeo, ex = cx - Math.sqrt(R * R - (R - 14) ** 2), ey = yb, tx = -(yb - cy) / R, ty = (ex - cx) / R; /* Tangente bei Drehung im Uhrzeigersinn */
        for (let i = 0; i < 6; i++) { const sp = 280 + Math.random() * 360, st = (Math.random() - .5) * .35, vx = tx * Math.cos(st) - ty * Math.sin(st), vy = tx * Math.sin(st) + ty * Math.cos(st); funken.push({ x: ex - Math.random() * 3, y: ey - Math.random() * 2, vx: vx * sp, vy: vy * sp, t: 0, l: .35 + Math.random() * .5 }); } }
      for (const f of funken) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 900 * dt; f.vx *= (1 - dt * .6); }
      funken = funken.filter(f => f.t < f.l); if (funken.length > 400) funken.splice(0, funken.length - 400);
      // Zeichnen
      sk = dpr; c.clearRect(0, 0, W, Hh); hintergrund(W, Hh);
      const u = Math.min(W / 1250, Hh / 770), ox = (W - 1250 * u) / 2, oy = (Hh - 770 * u) / 2; geo = { u, ox, oy }; sk = dpr * u;
      c.save(); c.translate(ox, oy); c.scale(u, u);
      if (ansicht === 'bohr') {
        const fr = ((phS / TAU * BOHR.rasten) % 1 + 1) % 1, dx = laeuft && schlag && nRel > .1 ? -3 * fr : 0;
        maleBohr({ phM, phI, phS, gang, schlag, dx, lauf: laeuft && nRel > .05, druck, kraft, strom, t });
        c.fillStyle = L.farbe('text'); c.font = '700 19px Segoe UI'; c.textAlign = 'left'; c.fillText('Schlagbohrmaschine im Schnitt', 24, 36);
        c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Bauteile antippen · ${entdeckt.size} von ${TEILE_B.length} entdeckt` + (laeuft ? ' · Animation etwa 300-fach verlangsamt' : ''), 24, 58);
        if (beschr) for (const q of TEILE_B) schild(q.name.replace(/ \(.*\)/, '').replace(' mit Drehzahlregelung', '').replace(' und Schaltmuffe', '').replace(' mit Kugellagern', '').replace(' mit Feldwicklung', '').replace(' mit Knickschutz', '').replace(' / Schlagbohren', '/Schlag'), q.lab[0], q.lab[1], q.an[0], q.an[1], sel === q);
        if (sel) markiere(sel.box);
        const yi = infoKasten(962, 20, 272, sel, 'Tippe ein Bauteil in der Schnittzeichnung an. Die Erklärung erscheint hier.');
        // Messwerte
        const nSp = BOHR.n * nRel / iBohr(gang); tafel(962, yi + 12, 272, 150); c.textAlign = 'left'; c.font = '14px Segoe UI'; c.fillStyle = L.farbe('text');
        const zl = [['Motor', zahl(mot(BOHR.n * nRel)) + ' /min'], ['Gang ' + gang + ', i ≈ ' + z(iBohr(gang), 1), ''], ['Spindel', zahl(mot(nSp)) + ' /min'], ['Schläge', schlag ? zahl(mot(nSp * BOHR.rasten)) + ' /min' : 'aus']];
        zl.forEach(([a, b], i) => { c.fillText(a, 976, yi + 40 + i * 24); c.textAlign = 'right'; c.font = '700 14px Segoe UI'; c.fillText(b, 1220, yi + 40 + i * 24); c.textAlign = 'left'; c.font = '14px Segoe UI'; });
        c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.fillText('Leerlaufdrehzahlen, typische Werte', 976, yi + 146);
        // Legende
        let ly = yi + 184; c.font = '13px Segoe UI';
        const leg = (f, txt, punkt) => { if (punkt) { kreis(976, ly - 4, 4, f); } else { linie(966, ly - 4, 990, ly - 4, f, 4); } c.fillStyle = L.farbe('text'); c.fillText(txt, 998, ly); ly += 20; };
        if (kraft) leg('#ea580c', 'Kraftfluss Motor → Bohrer');
        leg('#8b5a2b', 'Außenleiter L (braun)'); leg('#2563eb', 'Neutralleiter N (blau)'); if (strom) leg('rgba(234,179,8,1)', 'Strom: Wechselstrom 50 Hz', true);
        if (strom) { c.fillStyle = L.farbe('muted'); c.fillText('(Richtung wechselt, stark verlangsamt)', 998, ly - 3); ly += 18; }
        leg('rgba(56,189,248,1)', 'Kühlluft');
        maleGetriebeVorn(24, 470, 520, 286, { gang, phM, kraft });
      } else if (ansicht === 'schleifer') {
        maleSchleifer({ phM: phMW, phS: phSW, lauf: laeuftW || nRelW > .05, kraft, strom, t, scheibe, arret });
        c.fillStyle = L.farbe('text'); c.font = '700 19px Segoe UI'; c.textAlign = 'left'; c.fillText('Winkelschleifer im Schnitt', 24, 36);
        c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Bauteile antippen · ${entdecktW.size} von ${TEILE_W.length} entdeckt`, 24, 58);
        if (beschr) for (const q of TEILE_W) schild(q.name.replace(/ \(.*\)/, '').replace(' mit Einschaltsperre', '').replace(' mit Knickschutz', '').replace(' mit Lagern', '').replace('Trennscheibe / Schruppscheibe', scheibe === 'trenn' ? 'Trennscheibe' : 'Schruppscheibe'), q.lab[0], q.lab[1], q.an[0], q.an[1], selW === q);
        if (selW) markiere(selW.box);
        const yi = infoKasten(962, 20, 272, selW, 'Tippe ein Bauteil an. Die Erklärung erscheint hier.');
        tafel(962, yi + 12, 272, 104); c.font = '14px Segoe UI'; c.fillStyle = L.farbe('text'); c.textAlign = 'left';
        [['Motor', zahl(mot(WS.n * nRelW)) + ' /min'], ['Kegelrad i = 31 : 10', '3,1'], ['Scheibe', zahl(mot(WS.n * nRelW / iWs)) + ' /min']].forEach(([a, b], i) => { c.fillText(a, 976, yi + 40 + i * 24); c.textAlign = 'right'; c.font = '700 14px Segoe UI'; c.fillText(b, 1220, yi + 40 + i * 24); c.textAlign = 'left'; c.font = '14px Segoe UI'; });
        // Sicherheitsregeln
        const sx = 24, sy = 530; tafel(sx, sy, 370, 230); c.fillStyle = dk ? '#fca5a5' : '#b91c1c'; c.font = '700 15px Segoe UI'; c.fillText('⚠ Sicherheit am Winkelschleifer', sx + 14, sy + 24);
        c.fillStyle = L.farbe('text'); c.font = '13px Segoe UI'; let yy = sy + 44;
        for (const r of ['Schutzhaube immer montiert, zwischen Scheibe und Körper', 'Schutzbrille (besser Gesichtsschutz), Gehörschutz, Handschuhe, eng anliegende Kleidung', 'Mit beiden Händen führen – Rückschlag, wenn die Scheibe klemmt', 'Scheibe: zulässige Drehzahl ≥ Drehzahl der Maschine, passender Durchmesser, unbeschädigt', 'Funken nie auf Personen oder Brennbares richten; Werkstück einspannen'])
          yy = umbruch('• ' + r, sx + 14, yy, 346, 17) + 2;
        trennGeo = maleTrennen(404, 500, 530, 260, { phS: phSW, lauf: (laeuftW || nRelW > .05) && scheibe === 'trenn', funken, etikett, scheibe });
        if (scheibe !== 'trenn') { c.fillStyle = dk ? 'rgba(15,23,42,.82)' : 'rgba(255,255,255,.86)'; rr(420, 600, 498, 70, 10); c.fill(); c.fillStyle = L.farbe('text'); c.font = '600 14px Segoe UI'; umbruch('Mit der Schruppscheibe wird nicht getrennt: Sie wird schräg (30–40°) über die Fläche geführt, z. B. um Schweißnähte abzuschleifen.', 434, 626, 470, 19); }
        if (warnZeit > 0 && warnW) { c.fillStyle = dk ? 'rgba(127,29,29,.95)' : 'rgba(254,226,226,.97)'; rr(330, 70, 600, 70, 12); c.fill(); c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.stroke(); c.fillStyle = dk ? '#fecaca' : '#991b1b'; c.font = '700 15px Segoe UI'; umbruch(warnW, 348, 98, 564, 20); }
        if (kraft) { c.font = '13px Segoe UI'; linie(966, yi + 140, 990, yi + 140, '#ea580c', 4); c.fillStyle = L.farbe('text'); c.fillText('Kraftfluss Motor → Scheibe', 998, yi + 144); }
      } else {
        maleVergleich({ gangV, druck: druckV, phMV, phMWV, phSWV, aufgabe, loesung });
      }
      c.restore();
    });

    // ---------- Regler ----------
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'bohr') reg.append(
        h('div', { class: 'reihe' }, v.knopf(laeuft ? '⏹ Ausschalten' : '▶ Einschalten', () => { laeuft = !laeuft; zeigeReg(); })),
        v.slider({ label: 'Drücker (Drehzahl)', min: 20, max: 100, step: 5, wert: druck * 100, einheit: '%', onInput: w => { druck = w / 100; } }),
        v.wahl([[1, '⚙ Gang 1 (langsam)'], [2, '⚙ Gang 2 (schnell)']], gang, w => { if (laeuft) { L.toast('Gang nur im Stillstand umschalten – erst ausschalten!', 2800); zeigeReg(); return; } gang = w; }),
        v.wahl([['bohren', '🔩 Bohren'], ['schlag', '🧱 Schlagbohren']], schlag ? 'schlag' : 'bohren', w => { schlag = w === 'schlag'; }));
      else if (ansicht === 'schleifer') reg.append(
        h('div', { class: 'reihe' }, v.knopf(laeuftW ? '⏹ Loslassen (aus)' : '▶ Einschalten', () => { startW(); zeigeReg(); }), v.knopf(arret ? '🔓 Arretierung lösen' : '🔒 Spindelarretierung', () => { druckeArret(); zeigeReg(); })),
        v.wahl([['trenn', '➖ Trennscheibe'], ['schrupp', '▬ Schruppscheibe']], scheibe, w => { scheibe = w; }),
        v.titel('Scheibe prüfen'), v.wahl([['ok', '✅ Etikett: 80 m/s, max. 12 250 /min'], ['falsch', '❓ Etikett: 50 m/s, max. 7 640 /min']], etikett, w => { etikett = w; if (w !== 'ok' && laeuftW) { laeuftW = false; warnW = 'Sofort ausschalten! Diese Scheibe ist für 11 000 /min nicht zugelassen.'; warnZeit = 4; falschGesehen = true; zeigeReg(); } }));
      else reg.append(
        v.wahl([[1, '⚙ Bohrmaschine Gang 1'], [2, '⚙ Gang 2']], gangV, w => { gangV = w; }),
        v.slider({ label: 'Drücker Bohrmaschine', min: 20, max: 100, step: 5, wert: druckV * 100, einheit: '%', onInput: w => { druckV = w / 100; } }),
        v.titel('Rechenaufgaben'), v.wahl(AUFGABEN.map((a, i) => [i, String(i + 1)]), aufgabe, w => { aufgabe = w; loesung = false; zeigeReg(); }),
        h('div', { class: 'reihe' }, v.knopf(loesung ? '🙈 Lösung verbergen' : '💡 Lösung zeigen', () => { loesung = !loesung; if (loesung) loesungen.add(aufgabe); zeigeReg(); }), v.knopf('▶ Nächste Aufgabe', () => { aufgabe = (aufgabe + 1) % AUFGABEN.length; loesung = false; zeigeReg(); })),
        v.text('i = n_Motor : n_Spindel = Zähnezahl getriebenes Rad : Zähnezahl treibendes Rad. Ohne Verluste gilt: M_Spindel = M_Motor · i.'));
    };
    const anzeige = h('div', {});
    const zeigeAnz = () => { anzeige.innerHTML = ''; if (ansicht === 'vergleich') return; anzeige.append(v.titel('Anzeigen'),
      v.wahl([['an', '🏷 Beschriftung an'], ['aus', 'Beschriftung aus']], beschr ? 'an' : 'aus', w => { beschr = w === 'an'; }),
      v.wahl([['an', '➡ Kraftfluss zeigen'], ['aus', 'Kraftfluss aus']], kraft ? 'an' : 'aus', w => { kraft = w === 'an'; }),
      v.wahl([['an', '⚡ Strom zeigen'], ['aus', 'Strom aus']], strom ? 'an' : 'aus', w => { strom = w === 'an'; })); };
    v.regler.append(v.titel('Gerät'), v.wahl([['bohr', '🔩 Schlagbohrmaschine'], ['schleifer', '💥 Winkelschleifer'], ['vergleich', '🧮 Vergleich & Rechnen']], ansicht, w => { ansicht = w; zeigeReg(); zeigeAnz(); }),
      reg, anzeige, v.text('Schnittmodell: Gehäuse aufgeschnitten (Schnittflächen schraffiert). Typische Werte für Heimwerkergeräte. Arbeiten an Netzleitungen und Steckern nur durch Elektrofachkräfte.'));
    zeigeReg(); zeigeAnz();

    v.schritte([
      { text: 'Schlagbohrmaschine: Tippe mindestens <b>6 Bauteile</b> an, darunter Anker, Kommutator und Kohlebürsten. Wie bekommt der drehende Anker Strom?', pruef: () => entdeckt.size >= 6 && ['anker', 'kommutator', 'buersten'].every(i => entdeckt.has(i)) },
      { text: 'Schalte ein und verfolge den <b>Kraftfluss</b> vom Motor bis zum Bohrer. Über wie viele Zahnradpaare läuft er?', pruef: () => kraftGesehen },
      { text: 'Vergleiche <b>Gang 1 und Gang 2</b>: Wie ändern sich die Spindeldrehzahl und die Übersetzung? (Gang nur im Stillstand wechseln)', pruef: () => gaenge.has(1) && gaenge.has(2) },
      { text: 'Stelle auf <b>Schlagbohren</b> und beobachte die Rastenscheiben. Wie entstehen die Schläge? Welcher Bohrer wird eingesetzt?', pruef: () => schlagGesehen },
      { text: 'Winkelschleifer: Tippe das <b>Kegelradgetriebe</b>, die <b>Schutzhaube</b> und den <b>Zusatzhandgriff</b> an. Warum ist die Spindel um 90° gedreht?', pruef: () => ['kegelrad', 'haube', 'handgriff'].every(i => entdecktW.has(i)) },
      { text: 'Prüfe das <b>Etikett der Scheibe</b>: Versuche, mit der 50-m/s-Scheibe einzuschalten. Warum verhindert die Lehrkraft das?', pruef: () => falschGesehen },
      { text: 'Vergleich & Rechnen: Löse mindestens <b>3 Aufgaben</b> und kontrolliere mit „Lösung zeigen“.', pruef: () => loesungen.size >= 3 }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['', 'Schlagbohrmaschine', 'Winkelschleifer'], [
        ['Motor', 'Universalmotor ≈ 21 000 /min', 'Universalmotor ≈ 34 000 /min'],
        ['Getriebe', 'zwei Stirnradstufen, 2 Gänge', 'Kegelradstufe (90°-Umlenkung)'],
        ['Übersetzung i', `Gang 1 ≈ ${z(iBohr(1), 1)} · Gang 2 = ${z(iBohr(2), 0)}`, '31 : 10 = 3,1'],
        ['Drehzahl Werkzeug', `≈ ${zahl(mot(BOHR.n / iBohr(1)))} bzw. ${zahl(BOHR.n / iBohr(2))} /min`, '≈ 11 000 /min'],
        ['Drehmoment (Rechenwert)', `≈ ${z(BOHR.P / (TAU * BOHR.n / 60) * iBohr(1), 1)} bzw. ${z(BOHR.P / (TAU * BOHR.n / 60) * iBohr(2), 1)} Nm`, `≈ ${z(WS.P / (TAU * WS.n / 60) * iWs, 1)} Nm`],
        ['Anwendung', 'Löcher bohren, mit Schlagwerk auch in Stein', 'Metall und Stein trennen, schruppen']]),
      v.merke('Übersetzung:', 'i = n_Motor : n_Spindel = Zähnezahl des getriebenen Rads : Zähnezahl des treibenden Rads. Bei mehreren Stufen werden die Übersetzungen multipliziert. Ins Langsame übersetzt: Die Drehzahl sinkt, das Drehmoment steigt (ohne Verluste M_Spindel = M_Motor · i).'),
      v.merke('Universalmotor:', 'Feldspulen und Anker sind in Reihe geschaltet. Kommutator und Kohlebürsten führen den Strom in den drehenden Anker und polen ihn passend um. Weil sich bei Wechselstrom beide Magnetfelder gleichzeitig umpolen, läuft der Motor mit Gleich- und Wechselstrom.'),
      v.merke('Schutzisolierung:', 'Handgeführte Elektrowerkzeuge sind meist schutzisoliert (Schutzklasse II, Zeichen: Doppelquadrat). Die Leitung hat nur L (braun) und N (blau), keinen Schutzleiter. Gehäuse und Leitung vor jedem Einsatz prüfen; Reparaturen an Leitung, Stecker und Gerät nur durch Elektrofachkräfte.'),
      v.merke('Sicherheit Bohrmaschine:', 'Schutzbrille, Haare zusammenbinden, eng anliegende Kleidung, keine Handschuhe beim Bohren (sie können erfasst werden). Werkstück einspannen, Bohrfutterschlüssel abziehen, vor dem Bohren in Wände mit einem Leitungssucher nach Strom-, Gas- und Wasserleitungen suchen.'),
      v.merke('Sicherheit Winkelschleifer:', 'Schutzhaube immer montiert, Schutzbrille/Gesichtsschutz, Gehörschutz, Handschuhe. Mit beiden Händen führen; klemmt die Scheibe, schlägt die Maschine zurück (Rückschlag). Nur Scheiben verwenden, deren zulässige Drehzahl mindestens so groß ist wie die Maschinendrehzahl. Spindelarretierung nur im Stillstand, beim Scheibenwechsel Stecker ziehen. Im Unterricht nur nach Einweisung und mit Erlaubnis der Lehrkraft.')]);
    v.intern = { zustand: () => ({ ansicht, laeuft, gang, schlag, nRel, laeuftW, scheibe, etikett, arret, aufgabe, loesung, entdeckt: [...entdeckt], entdecktW: [...entdecktW], funken: funken.length }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; zeigeReg(); zeigeAnz(); } if (o.laeuft != null) { laeuft = !!o.laeuft; nRel = laeuft ? druck : 0; } if (o.gang) gang = o.gang; if (o.schlag != null) schlag = !!o.schlag;
        if (o.sel) sel = TEILE_B.find(q => q.id === o.sel) || null; if (o.selW) selW = TEILE_W.find(q => q.id === o.selW) || null; if (o.scheibe) scheibe = o.scheibe; if (o.etikett) etikett = o.etikett;
        if (o.laeuftW != null) { laeuftW = !!o.laeuftW; nRelW = laeuftW ? 1 : 0; } if (o.arret != null) arret = !!o.arret; if (o.aufgabe != null) aufgabe = o.aufgabe; if (o.loesung != null) loesung = !!o.loesung;
        if (o.beschr != null) beschr = !!o.beschr; if (o.kraft != null) kraft = !!o.kraft; if (o.strom != null) strom = !!o.strom; if (o.t != null) { phM += o.t; phMW += o.t; } if (o.warn) { warnW = o.warn; warnZeit = 5; } } };
  }
});
})();
