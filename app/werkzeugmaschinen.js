// Digitales Labor – Technik: Drehmaschine und Fräsmaschine (konventionelle Werkzeugmaschinen der Metallwerkstatt).
// Eigene Zeichnung nach dem Aufbau üblicher Leit- und Zugspindeldrehmaschinen und Konsol-Senkrechtfräsmaschinen, ohne Markennamen.
// Abgeglichen mit Fotos freier Lizenz (Wikimedia Commons: „HwacheonCentreLathe_460x1000.jpg“, „Sharp_3_Axis_Vertical_Mill_Full_View.jpg“, „Conventional-lathe.jpg“),
// nichts abgepaust. Maße (gerundete, typische Werte):
//   Drehmaschine: Spitzenhöhe 180 mm, Spitzenweite 1 000 mm, Länge ≈ 1,9 m, Höhe ≈ 1,4 m (mit Spritzwand), Drehachse ≈ 1,14 m über dem Boden,
//     Dreibackenfutter Ø 200 mm, Drehzahlstufen 63 … 2 000 /min, Motor ≈ 4 kW, Vorschub 0,05 … 0,8 mm/U.
//   Fräsmaschine: Tisch 1 200 × 230 mm, Höhe ≈ 2,1 m, Spindeldrehzahlen ≈ 90 … 2 800 /min, Handrad 1 Umdrehung = 5 mm (Spindelsteigung), Skalenring 100 Teile.
// Schnittgeschwindigkeiten: grobe Richtwerte für Schülerarbeiten, sinngemäß nach Tabellenbuch Metall (Europa-Lehrmittel) und Herstellerkatalogen,
//   auf runde Werte gebracht. Drehzahl n = v_c · 1000 / (π · d).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal, TAU = Math.PI * 2, PI = Math.PI, kl = L.clamp;

// ---------------------------------------------------------------------------------------------
// Zeichenhelfer im Maschinen-Koordinatensystem: 1 Einheit = 1 mm, y zeigt nach OBEN (Boden y = 0)
// ---------------------------------------------------------------------------------------------
let c = null, PX = 1;
const tn = (f, k, a = 1) => { const add = k > 1 ? (k - 1) * 95 : 0, m = k > 1 ? 1 : k; return `rgba(${f.map(v => Math.round(kl(v * m + add, 0, 255))).join(',')},${a})`; };
const B = (x0, y0, x1, y1, r = 0) => L.rr(c, x0, -y1, x1 - x0, y1 - y0, Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2)));
const VG = (y0, y1, st) => { const g = c.createLinearGradient(0, -y1, 0, -y0); st.forEach(s => g.addColorStop(s[0], s[1])); return g; }; /* Stopp 0 = oben */
const HG = (x0, x1, st) => { const g = c.createLinearGradient(x0, 0, x1, 0); st.forEach(s => g.addColorStop(s[0], s[1])); return g; };
const strich = (f, b = 1) => { c.strokeStyle = f; c.lineWidth = b * PX; c.stroke(); };
const linie = (x0, y0, x1, y1, f, b = 1) => { c.beginPath(); c.moveTo(x0, -y0); c.lineTo(x1, -y1); strich(f, b); };
const kreis = (x, y, r) => { c.beginPath(); c.arc(x, -y, Math.max(.01, r), 0, TAU); };
const metH = (y0, y1, art = 'stahl') => M.metall(c, 0, -y1, 0, y1 - y0, true, art);
const metV = (x0, x1, art = 'stahl') => M.metall(c, x0, 0, x1 - x0, 0, false, art);
const STAHL_ROH = ['#59616a', '#8f98a2', '#b9c0c7', '#8a939c', '#464d55'];
const metRoh = (y0, y1) => { const g = c.createLinearGradient(0, -y1, 0, -y0); STAHL_ROH.forEach((f, i) => g.addColorStop([0, .18, .38, .65, 1][i], f)); return g; };
const rund = (x0, x1, ym, r, art = 'stahl') => { c.fillStyle = art === 'roh' ? metRoh(ym - r, ym + r) : metH(ym - r, ym + r, art); c.fillRect(x0, -ym - r, x1 - x0, 2 * r); c.strokeStyle = 'rgba(12,16,22,.55)'; c.lineWidth = .7 * PX; c.strokeRect(x0, -ym - r, x1 - x0, 2 * r); };
// lackierter Gussteil-Kasten: Licht von oben links, Kantenlicht, dunkle Kontur
const lack = (F, x0, y0, x1, y1, o = {}) => { const r = o.r == null ? 8 : o.r;
  c.save(); B(x0, y0, x1, y1, r); c.fillStyle = VG(y0, y1, [[0, tn(F, 1.22)], [.04, tn(F, 1.08)], [.5, tn(F, .96)], [1, tn(F, o.u || .78)]]); c.fill();
  c.fillStyle = HG(x0, x1, [[0, 'rgba(255,255,255,.10)'], [.08, 'rgba(255,255,255,0)'], [.86, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]); c.fill();
  strich(tn(F, .42, .95), 1);
  if (o.kante !== false) { c.beginPath(); c.moveTo(x0 + r, -y1 + 1.2 * PX); c.lineTo(x1 - r, -y1 + 1.2 * PX); strich('rgba(255,255,255,.32)', 1); }
  c.restore(); };
const blech = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, -y1, x1, -y0); g.addColorStop(0, '#eef1f4'); g.addColorStop(.5, '#c5ccd3'); g.addColorStop(1, '#9ea7b0'); return g; }; /* Schild aus mattem Aluminiumblech */
const fuge = (x0, y0, x1, y1, r = 6) => { B(x0, y0, x1, y1, r); strich('rgba(0,0,0,.38)', 1.1); B(x0 + PX, y0 - PX, x1 + PX, y1 - PX, r); strich('rgba(255,255,255,.13)', 1); };
const schraube = (x, y, r = 6) => { const Y = -y, g = c.createRadialGradient(x - r * .3, Y - r * .35, r * .1, x, Y, r); g.addColorStop(0, '#f3f5f8'); g.addColorStop(.5, '#9aa3ad'); g.addColorStop(1, '#4a525c');
  kreis(x, y, r); c.fillStyle = g; c.fill(); strich('rgba(0,0,0,.5)', .5); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; c.lineTo(x + r * .45 * Math.cos(a), Y + r * .45 * Math.sin(a)); } c.closePath(); c.fillStyle = '#1d2229'; c.fill(); };
const knauf = (x, y, r) => { const Y = -y, g = c.createRadialGradient(x - r * .35, Y - r * .4, r * .1, x, Y, r); g.addColorStop(0, '#70757d'); g.addColorStop(.45, '#24272c'); g.addColorStop(1, '#08090b'); kreis(x, y, r); c.fillStyle = g; c.fill(); };
const hebel = (x0, y0, x1, y1, r = 9) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, -y0); c.lineTo(x1, -y1); c.lineWidth = r * .62; c.strokeStyle = '#3a3f46'; c.stroke();
  c.lineWidth = r * .42; c.strokeStyle = HG(Math.min(x0, x1) - r, Math.max(x0, x1) + r, [[0, '#aeb6bf'], [.5, '#f5f7f9'], [1, '#7c858f']]); c.stroke(); c.lineCap = 'butt'; knauf(x1, y1, r); };
// Handrad von vorn (Achse zeigt zum Betrachter): Kranz, Speichen, Skalenring mit Nullmarke, Ballengriff
const handrad = (cx, cy, R, ph, o = {}) => { const Y = -cy, sp = o.speichen || 3;
  c.save(); c.beginPath(); c.arc(cx + R * .05, Y + R * .07, R * (o.kurbel ? .4 : 1.02), 0, TAU); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill();
  const arm = (a, r0, r1, b0, b1) => { c.save(); c.translate(cx, Y); c.rotate(a); c.beginPath(); c.moveTo(r0, -b0); c.lineTo(r1, -b1); c.lineTo(r1, b1); c.lineTo(r0, b0); c.closePath(); c.fillStyle = M.metall(c, 0, -b0, 0, 2 * b0, true, 'chrom'); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .6 * PX; c.stroke(); c.restore(); };
  if (o.kurbel) arm(ph, R * .1, R * .92, R * .11, R * .08);
  else { for (let k = 0; k < sp; k++) arm(ph + k * TAU / sp, R * .25, R * .86, R * .09, R * .055);
    c.beginPath(); c.arc(cx, Y, R, 0, TAU); c.arc(cx, Y, R * .83, 0, TAU, true); const g = c.createLinearGradient(cx - R, Y - R, cx + R, Y + R); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#c3cad2'); g.addColorStop(.55, '#78828d'); g.addColorStop(.8, '#d5dbe1'); g.addColorStop(1, '#545d68'); c.fillStyle = g; c.fill('evenodd'); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .7 * PX; c.stroke(); }
  if (o.skala) { const r1 = R * (o.kurbel ? .55 : .44), r0 = r1 * .62; c.beginPath(); c.arc(cx, Y, r1, 0, TAU); c.arc(cx, Y, r0, 0, TAU, true); const g2 = c.createLinearGradient(cx - r1, Y - r1, cx + r1, Y + r1); g2.addColorStop(0, '#f1f3f5'); g2.addColorStop(1, '#87909a'); c.fillStyle = g2; c.fill('evenodd'); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .5 * PX; c.stroke();
    c.strokeStyle = '#1f252c'; for (let i = 0; i < 50; i++) { const a = ph + i * TAU / 50, l = i % 10 === 0 ? .62 : i % 5 === 0 ? .45 : .28; c.lineWidth = (i % 10 ? .45 : .9) * PX; c.beginPath(); c.moveTo(cx + r1 * Math.cos(a), Y + r1 * Math.sin(a)); c.lineTo(cx + (r1 - (r1 - r0) * l) * Math.cos(a), Y + (r1 - (r1 - r0) * l) * Math.sin(a)); c.stroke(); }
    c.fillStyle = '#d11f1f'; c.beginPath(); c.moveTo(cx, Y - r1 - R * .01); c.lineTo(cx - R * .06, Y - r1 - R * .13); c.lineTo(cx + R * .06, Y - r1 - R * .13); c.closePath(); c.fill(); }
  const rn = R * (o.skala ? (o.kurbel ? .3 : .25) : .28); c.beginPath(); c.arc(cx, Y, rn, 0, TAU); const g3 = c.createRadialGradient(cx - rn * .3, Y - rn * .4, rn * .1, cx, Y, rn); g3.addColorStop(0, '#ffffff'); g3.addColorStop(.5, '#a9b1ba'); g3.addColorStop(1, '#4c545e'); c.fillStyle = g3; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .6 * PX; c.stroke();
  c.beginPath(); c.arc(cx, Y, rn * .38, 0, TAU); c.fillStyle = '#2a3038'; c.fill();
  if (o.griff !== false) { const a = o.kurbel ? ph : ph + PI / sp, rr = R * (o.kurbel ? .92 : .915), gx = cx + rr * Math.cos(a), gy = Y + rr * Math.sin(a), rg = R * (o.kurbel ? .2 : .13);
    c.beginPath(); c.arc(gx + rg * .45, gy + rg * .6, rg * 1.05, 0, TAU); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
    const g4 = c.createRadialGradient(gx - rg * .35, gy - rg * .4, rg * .1, gx, gy, rg); g4.addColorStop(0, '#6b7078'); g4.addColorStop(.5, '#24272c'); g4.addColorStop(1, '#0b0c0e'); c.beginPath(); c.arc(gx, gy, rg, 0, TAU); c.fillStyle = g4; c.fill(); }
  c.restore(); };
// Handrad von der Kante (Achse waagerecht in Bildebene): s = +1 Griff zeigt nach rechts, −1 nach links
const handradKante = (cx, cy, R, ph, s = 1) => { const Y = -cy, rx = R * .2, a = ph, gy = Y - R * .82 * Math.sin(a), vorn = Math.cos(a) > 0, lg = R * .5, rg = R * .12;
  const griff = () => { c.fillStyle = M.metall(c, 0, gy - rg, 0, 2 * rg, true, 'dunkel'); const x0 = cx + s * rx * .3, x1 = x0 + s * lg; c.beginPath(); c.rect(Math.min(x0, x1), gy - rg, Math.abs(x1 - x0), 2 * rg); c.fill(); c.beginPath(); c.ellipse(x1, gy, rg * .5, rg, 0, 0, TAU); c.fillStyle = '#3a3e44'; c.fill(); };
  if (!vorn) griff();
  c.beginPath(); c.ellipse(cx, Y, rx, R, 0, 0, TAU); c.strokeStyle = HG(cx - rx, cx + rx, [[0, '#7d8792'], [.4, '#f4f6f8'], [1, '#5c6570']]); c.lineWidth = R * .16; c.stroke();
  c.beginPath(); c.ellipse(cx, Y, rx, R * 1.08, 0, 0, TAU); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .6 * PX; c.stroke();
  c.fillStyle = metV(cx - rx * .8, cx + rx * .8, 'chrom'); c.fillRect(cx - rx * .8, Y - R * .26, rx * 1.6, R * .52);
  if (vorn) griff(); };
// Rundstab mit Trapezgewinde (Leitspindel), Welle mit Längsnut (Zugspindel)
const gewindeStab = (x0, x1, y, r, ph, steig) => { rund(x0, x1, y, r, 'stahl'); c.save(); c.beginPath(); c.rect(x0, -y - r, x1 - x0, 2 * r); c.clip();
  const off = ((ph / TAU * steig) % steig + steig) % steig; c.beginPath(); for (let x = x0 - 3 * r + off; x < x1 + 3 * r; x += steig) { c.moveTo(x, -y - r); c.lineTo(x + r * .55, -y + r); } c.strokeStyle = 'rgba(25,32,42,.55)'; c.lineWidth = steig * .32; c.stroke();
  c.beginPath(); for (let x = x0 - 3 * r + off + steig * .45; x < x1 + 3 * r; x += steig) { c.moveTo(x, -y - r); c.lineTo(x + r * .55, -y + r); } c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.2 * PX; c.stroke(); c.restore(); };
const nutWelle = (x0, x1, y, r, ph) => { rund(x0, x1, y, r, 'stahl'); const co = Math.cos(ph); if (co > 0) { const yy = y + r * .8 * Math.sin(ph); c.fillStyle = `rgba(20,26,34,${(.3 + .4 * co).toFixed(2)})`; c.fillRect(x0, -yy - 2.2 * co, x1 - x0, 4.4 * co); } };
// Pilztaster Not-Aus auf gelbem Schild
const notaus = (x, y, R, gedrueckt) => { const Y = -y; kreis(x, y, R * 1.55); c.fillStyle = '#f2c500'; c.fill(); strich('rgba(80,60,0,.6)', .8);
  kreis(x, y, R * 1.05); c.fillStyle = '#2a2a2a'; c.fill();
  const r = gedrueckt ? R * .92 : R, g = c.createRadialGradient(x - r * .35, Y - r * .4, r * .1, x, Y, r); g.addColorStop(0, gedrueckt ? '#d9534f' : '#ff7a70'); g.addColorStop(.45, gedrueckt ? '#a3140f' : '#d4170f'); g.addColorStop(1, '#5e0705'); kreis(x, y, r); c.fillStyle = g; c.fill(); strich('rgba(40,0,0,.7)', .6); };

// Späne: gelockte Wendelspäne (Stahl angelaufen strohgelb/blau oder blank)
const SPANFARBE = ['#c3c9cf', '#9aa2ab', '#dde1e5', '#b8a27a']; /* metallisch blank, einzelne Späne leicht strohgelb angelaufen */
const span = (x, y, s, a, f, mm = true) => { c.save(); c.translate(x, mm ? -y : y); c.rotate(a); c.beginPath();
  for (let i = 0; i <= 26; i++) { const t = i / 26 * TAU * 2.2; c.lineTo(i * s * .045 + Math.cos(t) * s * .16, Math.sin(t) * s * .22); }
  c.strokeStyle = f; c.lineWidth = s * .07; c.lineCap = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = s * .025; c.stroke(); c.restore(); };
// Frässpäne: kurze, eingerollte Metallspäne (dunkler Rand, metallische Fläche, Glanzlinie)
const komma = (x, y, s, a, f, mm = false) => { c.save(); c.translate(x, mm ? -y : y); c.rotate(a); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= 16; i++) { const tt = i / 16, w = tt * PI * 1.75, rr = s * (1 - .55 * tt), px = Math.cos(w) * rr, py = Math.sin(w) * rr * .75; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.strokeStyle = 'rgba(30,34,40,.75)'; c.lineWidth = s * .42; c.stroke(); c.strokeStyle = f; c.lineWidth = s * .28; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = s * .08; c.stroke(); c.restore(); };

// ---------------------------------------------------------------------------------------------
// Drehmaschine (Ansicht von vorn)
// ---------------------------------------------------------------------------------------------
const LACK_D = [112, 138, 110], LACK_F = [120, 133, 146];
const DM = { A: 1140, fx0: 508, fx1: 600, fR: 102, bx: 622, wEnd: 772, D0: 40, d1: 36, x0L: 795, x1L: 648 };
const DREHZAHL = [63, 125, 250, 500, 1000, 2000], FRAESZAHL = [90, 180, 355, 710, 1400, 2800];

// Dreibackenfutter mit Werkstück; ph = Drehwinkel
const futter = (ph, o) => { const A = DM.A, R = DM.fR, x0 = DM.fx0, x1 = DM.fx1;
  // Spindelnase und Futterkörper
  rund(498, x0, A, 72, 'stahl'); c.fillStyle = metH(A - R, A + R, 'stahl'); B(x0, A - R, x1, A + R, 6); c.fill(); strich('rgba(10,14,20,.6)', .8);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0 + 10, -A - R, 3, 2 * R); c.fillRect(x1 - 14, -A - R, 2, 2 * R); /* Absätze am Körper */
  // Vierkantlöcher für den Futterschlüssel (drehen mit)
  for (let k = 0; k < 3; k++) { const a = ph + PI / 3 + k * TAU / 3, co = Math.cos(a); if (co < .15) continue; const yy = A + R * Math.sin(a); c.fillStyle = `rgba(10,12,16,${(.5 + .4 * co).toFixed(2)})`; c.fillRect(x0 + 34, -yy - 7 * co, 16, 14 * co); }
  // Backen (gestuft), hintere zuerst
  const backe = (a, vorn) => { const sn = Math.sin(a), co = Math.cos(a), rI = o.D / 2, f = vorn ? .55 + .45 * co : .35;
    const st = [[rI, rI + 30, 22], [rI + 30, rI + 55, 14], [rI + 55, R - 6, 7]];
    for (const [ra, rb, l] of st) { const ys = [ra * sn - 12 * co, ra * sn + 12 * co, rb * sn - 12 * co, rb * sn + 12 * co].map(v => A + v), y0 = Math.min(...ys), y1 = Math.max(...ys);
      c.fillStyle = `rgb(${Math.round(70 + 120 * f)},${Math.round(76 + 124 * f)},${Math.round(84 + 126 * f)})`; c.fillRect(x1, -y1, l, Math.max(.8, y1 - y0)); c.strokeStyle = 'rgba(10,14,20,.5)'; c.lineWidth = .5 * PX; c.strokeRect(x1, -y1, l, Math.max(.8, y1 - y0)); } };
  const as = [0, 1, 2].map(k => ph + k * TAU / 3);
  as.filter(a => Math.cos(a) < 0).forEach(a => backe(a, false));
  return () => as.filter(a => Math.cos(a) >= 0).forEach(a => backe(a, true)); };

const werkstueckDreh = (o) => { const A = DM.A, x0 = DM.bx - 22, xe = o.wEnd;
  const xc = kl(o.xCut, x0, xe); rund(x0, xc, A, o.D / 2, 'roh'); if (xc < xe) rund(xc, xe, A, o.d / 2, 'chrom');
  c.beginPath(); c.moveTo(xe, -A - o.dE / 2); c.lineTo(xe + 1.5, -A - o.dE / 2 + 1.5); c.lineTo(xe + 1.5, -A + o.dE / 2 - 1.5); c.lineTo(xe, -A + o.dE / 2); c.fillStyle = '#9aa3ad'; c.fill();
  // Drehung sichtbar machen: feine Linien (Riefen) wandern über den Umfang
  c.save(); c.beginPath(); c.rect(x0, -A - o.D / 2, xe - x0, o.D); c.clip(); for (let k = 0; k < 5; k++) { const a = o.ph * 1 + k * TAU / 5, co = Math.cos(a); if (co < .1) continue; const r = xc < xe ? o.d / 2 : o.D / 2;
    c.fillStyle = `rgba(30,36,44,${(.12 + .2 * co).toFixed(2)})`; c.fillRect(x0 + 2, -A - o.D / 2 * Math.sin(a) - .6, xc - x0 - 2, 1.2); c.fillRect(xc, -A - r * Math.sin(a) - .5, xe - xc, 1); } c.restore(); };

// ganze Maschine; o: { ph, xs, haube (0 zu … 1 offen), notaus, lauf, schluessel, messschieber, wst:{…}, spaene, wanne, fehler }
const maleDreh = o => { const F = LACK_D, A = DM.A, xs = o.xs, xp = xs + 56, dk = L.dunkel();
  c.fillStyle = dk ? 'rgba(0,0,0,.45)' : 'rgba(30,40,50,.25)'; c.beginPath(); c.ellipse(950, 6, 1010, 30, 0, 0, TAU); c.fill();
  // Spritzwand hinten
  lack(F.map(v => v * .72), 500, 940, 1720, 1410, { r: 12 });
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(500, -1060, 1220, 120); /* Schatten des Betts auf der Wand */
  // Unterbau Mitte (zurückgesetzt), dunkler Raum unter dem Bett
  lack(F.map(v => v * .8), 520, 30, 1570, 520, { r: 4 }); fuge(560, 70, 1040, 480, 6); fuge(1060, 70, 1530, 480, 6);
  c.fillStyle = VG(560, 722, [[0, 'rgba(6,9,13,.97)'], [1, 'rgba(16,20,26,.85)']]); c.fillRect(520, -722, 1050, 166);
  // Spänewanne (Edelstahlblech): Rückwand und Boden schräg von oben sichtbar, vorn die Kante
  c.fillStyle = VG(560, 640, [[0, '#5d666f'], [1, '#2c3238']]); c.fillRect(500, -640, 1090, 80);
  c.fillStyle = VG(518, 566, [[0, '#e3e8ec'], [.12, '#b9c1c8'], [1, '#8b949c']]); B(500, 518, 1590, 566, 3); c.fill(); strich('rgba(20,26,34,.6)', .8);
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(504, -566, 1082, 2.5);
  for (const q of o.wanne) span(q.x, q.y, q.s, q.a, q.f);
  // Füße
  for (const x of [70, 470, 1610, 1830]) { c.fillStyle = '#16181b'; B(x - 34, 0, x + 34, 34, 4); c.fill(); }
  // linker Unterbau (Motor, Elektrik) und rechter Unterbau
  lack(F, 20, 30, 520, 722, { r: 10 }); fuge(62, 90, 478, 640, 8);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,.45)'; B(120, 470 + i * 22, 300, 478 + i * 22, 4); c.fill(); }
  c.fillStyle = '#f2c500'; B(380, 520, 460, 600, 6); c.fill(); strich('rgba(70,50,0,.6)', .8); kreis(420, 560, 28); c.fillStyle = '#1c1c1c'; c.fill();
  c.save(); c.translate(420, -560); c.rotate(-.5); c.fillStyle = '#c81812'; B(-9, -36, 9, 36, 6); c.fill(); c.restore(); /* Hauptschalter */
  lack(F, 1570, 30, 1880, 722, { r: 10 }); fuge(1610, 90, 1842, 640, 8);
  // Maschinenbett mit Führungen und Zahnstange
  lack(F, 380, 722, 1880, 958, { r: 6 }); for (const x of [700, 1000, 1300, 1600]) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, -930, 3, 200); }
  c.fillStyle = metH(936, 962, 'chrom'); c.fillRect(380, -962, 1500, 26); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(380, -949, 1500, 1.5);
  c.fillStyle = metH(898, 924, 'dunkel'); c.fillRect(420, -924, 1420, 26); c.save(); c.beginPath(); c.rect(420, -924, 1420, 26); c.clip(); c.fillStyle = 'rgba(0,0,0,.45)'; for (let x = 422; x < 1840; x += 6.3) c.fillRect(x, -924, 2.2, 10); c.restore();
  // Vorschubgetriebe (Norton-Kasten)
  lack(F, 20, 722, 520, 958, { r: 6 }); fuge(40, 742, 500, 940, 6);
  c.fillStyle = blech(64, 790, 300, 920); B(64, 790, 300, 920, 4); c.fill(); strich('rgba(0,0,0,.4)', .6);
  c.strokeStyle = 'rgba(30,36,44,.55)'; c.lineWidth = .7 * PX; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(64, -790 - i * 21.6); c.lineTo(300, -790 - i * 21.6); } for (let i = 1; i < 5; i++) { c.moveTo(64 + i * 47, -790); c.lineTo(64 + i * 47, -920); } c.stroke();
  for (const [x, a] of [[350, -.6], [420, .4], [480, -.2]]) { kreis(x, 850, 22); c.fillStyle = metV(x - 22, x + 22, 'chrom'); c.fill(); strich('rgba(0,0,0,.45)', .6); hebel(x, 850, x + 48 * Math.sin(a), 850 + 48 * Math.cos(a), 10); }
  // Spindelstock
  lack(F, 20, 958, 502, 1318, { r: 16 }); fuge(44, 978, 480, 1300, 12);
  c.fillStyle = blech(276, 1200, 456, 1288); B(276, 1200, 456, 1288, 4); c.fill(); strich('rgba(0,0,0,.4)', .6); c.strokeStyle = 'rgba(30,36,44,.5)'; c.lineWidth = .7 * PX; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(276, -1200 - i * 22); c.lineTo(456, -1200 - i * 22); } for (let i = 1; i < 3; i++) { c.moveTo(276 + i * 60, -1200); c.lineTo(276 + i * 60, -1288); } c.stroke(); /* Drehzahlschild */
  for (const [x, a] of [[110, -.5], [210, .35]]) { kreis(x, 1120, 34); c.fillStyle = metV(x - 34, x + 34, 'chrom'); c.fill(); strich('rgba(0,0,0,.45)', .6); schraube(x, 1120, 9); hebel(x, 1120, x + 82 * Math.sin(a), 1120 + 82 * Math.cos(a), 13); }
  kreis(70, 1010, 14); c.fillStyle = 'rgba(214,160,40,.85)'; c.fill(); strich('rgba(0,0,0,.5)', .8); /* Ölschauglas */
  notaus(420, 1060, 26, o.notaus);
  // Schutzschalter der Futterhaube
  c.fillStyle = '#2a2f36'; B(464, 1262, 500, 1300, 4); c.fill();
  // Reitstock
  const rx = 1470; lack(F, rx - 70, 958, rx + 200, 1012, { r: 4 }); lack(F, rx - 30, 1012, rx + 176, 1222, { r: 26 }); fuge(rx - 12, 1030, rx + 160, 1200, 18);
  rund(rx - 120, rx - 30, A, 34, 'chrom'); c.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 6; i++) c.fillRect(rx - 116 + i * 14, -A - 34, 1, 8); /* Skala der Pinole */
  rund(rx - 160, rx - 120, A, 24, 'stahl'); c.beginPath(); c.moveTo(rx - 160, -A - 18); c.lineTo(rx - 204, -A); c.lineTo(rx - 160, -A + 18); c.closePath(); c.fillStyle = metH(A - 18, A + 18, 'chrom'); c.fill(); strich('rgba(0,0,0,.5)', .6);
  hebel(rx + 20, 1222, rx - 20, 1290, 10); hebel(rx + 150, 985, rx + 210, 940, 10);
  handradKante(rx + 196, A, 82, o.phR || 0, 1);
  // Leitspindel, Zugspindel, Schaltstange (vor dem Bett)
  const phL = o.phL || 0; c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(520, -838, 1330, 120);
  c.fillStyle = metH(760 - 9, 760 + 9, 'chrom'); c.fillRect(520, -769, 1330, 18); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .6 * PX; c.strokeRect(520, -769, 1330, 18);
  nutWelle(520, 1850, 806, 11, phL * 1.7); gewindeStab(520, 1850, 856, 15, o.phLeit || 0, 12);
  lack(F, 1830, 735, 1880, 895, { r: 4 });
  // Futterschutz geöffnet: hinter dem Futter hochgeklappt
  const hb = o.haube; if (hb > .02) haube(hb);
  // Futter, Backen und Werkstück
  const vorn = futter(o.ph, o.wst); werkstueckDreh(Object.assign({ ph: o.ph }, o.wst)); vorn();
  if (o.schluessel) { c.save(); c.translate(DM.fx0 + 42, -A - DM.fR); c.fillStyle = metV(-7, 7, 'dunkel'); c.fillRect(-7, -150, 14, 150); c.fillStyle = metH(0, 0, 'dunkel'); c.fillStyle = M.metall(c, 0, -170, 0, 22, true, 'dunkel'); B(-80, 148, 80, 170, 8); c.fill(); c.restore(); } /* steckender Futterschlüssel (Fehler!) */
  // Bettschlitten mit Schlosskasten
  lack(F, xp - 185, 952, xp + 185, 1002, { r: 4 });
  lack(F, xp - 172, 640, xp + 150, 964, { r: 12 }); fuge(xp - 150, 662, xp + 128, 944, 8);
  hebel(xp + 70, 905, xp + 108, 935, 9); hebel(xp + 70, 760, xp + 104, 728, 11); /* Schlossmutter- und Vorschubhebel */
  const sx = xp + 180, sa = o.lauf ? .55 : 0; c.fillStyle = metV(sx - 12, sx + 12, 'stahl'); c.fillRect(sx - 12, -790, 24, 60); hebel(sx, 770, sx + 150 * Math.sin(sa), 770 + 150 * Math.cos(sa), 13); /* Schalthebel an der Schaltstange */
  handrad(xp - 76, 812, 80, o.phH || 0, { skala: true });
  // Planschlitten, Oberschlitten, Stahlhalter, Drehmeißel
  lack(F, xp - 125, 1000, xp + 125, 1046, { r: 3 }); lack(F, xp - 90, 1046, xp + 90, 1080, { r: 3, u: .85 });
  c.fillStyle = VG(1080, 1180, [[0, '#5a6069'], [.15, '#3a3f46'], [1, '#202328']]); B(xp - 50, 1080, xp + 50, 1182, 4); c.fill(); strich('rgba(0,0,0,.7)', .8);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(xp - 48, -1180, 6, 98); for (const x of [xp - 26, xp + 26]) { c.fillStyle = metV(x - 8, x + 8, 'stahl'); c.fillRect(x - 8, -1196, 16, 16); } hebel(xp, 1182, xp + 60, 1238, 10);
  // Drehmeißel: Halterkopf und Wendeschneidplatte (Spitze bei xs auf Spitzenhöhe)
  c.beginPath(); c.moveTo(xp - 50, -A - 13); c.lineTo(xs + 10, -A - 13); c.lineTo(xs + 4, -A - 2); c.lineTo(xs + 10, -A + 12); c.lineTo(xp - 50, -A + 12); c.closePath(); c.fillStyle = VG(A - 12, A + 13, [[0, '#4b525b'], [1, '#1b1e22']]); c.fill(); strich('rgba(0,0,0,.7)', .6);
  c.beginPath(); c.moveTo(xs, -A); c.lineTo(xs + 12, -A - 9); c.lineTo(xs + 20, -A); c.lineTo(xs + 12, -A + 6); c.closePath(); c.fillStyle = '#c9a43f'; c.fill(); strich('rgba(60,40,0,.7)', .5);
  handrad(xp, 1000, 54, o.phP || 0, { skala: true, speichen: 3 });
  // Messschieber auf dem Bett (Fehlerbild)
  if (o.messschieber) { c.fillStyle = metH(962, 972, 'chrom'); c.fillRect(1160, -972, 220, 10); c.fillRect(1160, -1010, 10, 48); c.fillRect(1200, -998, 12, 36); c.fillStyle = '#1c2026'; c.fillRect(1176, -974, 40, 6); }
  // Späne
  for (const q of o.spaene) span(q.x, q.y, q.s, q.a, q.f);
  // Futterschutz geschlossen (durchsichtig, vor dem Futter)
  if (hb <= .02) haube(0);
};
// Futterschutzhaube: Polycarbonat-Schale im Stahlrahmen; a = 0 zu, 1 hochgeklappt
const haube = a => { const A = DM.A, y0 = A - 22 + a * 190, y1 = A + 150 + a * 120, x0 = 482, x1 = 664;
  c.save(); B(x0, y0, x1, y1, 70 - a * 40); c.fillStyle = a > .5 ? 'rgba(150,180,200,.26)' : 'rgba(176,210,232,.20)'; c.fill(); c.strokeStyle = '#2f343b'; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1 * PX; c.stroke();
  c.beginPath(); c.moveTo(x0 + 30, -y1 + 30); c.quadraticCurveTo(x0 + 60, -y1 + 10, x0 + 110, -y1 + 16); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#2a2f36'; c.fillRect(470, -y1 + 10, x0 - 470 + 10, 16); c.restore(); };

// ---------------------------------------------------------------------------------------------
// Senkrecht-Fräsmaschine (Konsolbauart, Ansicht von vorn). x = 0: Mitte Ständer/Spindel
// ---------------------------------------------------------------------------------------------
const FM = { CT: 1070, rF: 6, wx: 100, wy: 60, wh: 40, zel: 2, nx: 50, ny: 30, zMax: 40 };
const LACK_SR = [64, 78, 98];   /* Schraubstock: dunkler Lack */
const fraeser = (x, yTip, ph, lang = 34) => { const r = FM.rF; c.fillStyle = metV(x - r, x + r, 'chrom'); c.fillRect(x - r, -(yTip + lang + 32), 2 * r, 32);
  c.fillStyle = metV(x - r, x + r, 'stahl'); c.fillRect(x - r, -(yTip + lang), 2 * r, lang); c.save(); c.beginPath(); c.rect(x - r, -(yTip + lang), 2 * r, lang); c.clip();
  for (let k = 0; k < 4; k++) { const a = ph + k * TAU / 4; for (let yy = yTip - 20; yy < yTip + lang + 20; yy += 1.5) { const aa = a + (yy - yTip) / 9, s = Math.sin(aa), co = Math.cos(aa); if (co < 0) continue; c.fillStyle = `rgba(20,26,34,${(.15 + .5 * co).toFixed(2)})`; c.fillRect(x + r * s - .9, -yy - 1.6, 1.8, 1.6); } } c.restore();
  c.beginPath(); c.moveTo(x - r, -yTip); c.lineTo(x + r, -yTip); strich('rgba(0,0,0,.6)', .8); };
const maleFraes = o => { const F = LACK_F, k0 = 395 + o.Zh, T = k0 + 515, tx = -o.X, dk = L.dunkel(), CT = FM.CT;
  c.fillStyle = dk ? 'rgba(0,0,0,.45)' : 'rgba(30,40,50,.25)'; c.beginPath(); c.ellipse(0, 6, 470, 26, 0, 0, TAU); c.fill();
  // Ständer mit Führungsbahn
  lack(F, -240, 110, 240, 1610, { r: 10 }); c.fillStyle = metV(-150, -118, 'stahl'); c.fillRect(-150, -1560, 32, 1440); c.fillStyle = metV(118, 150, 'stahl'); c.fillRect(118, -1560, 32, 1440);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-118, -1560, 236, 1440);
  // Fuß
  lack(F, -350, 0, 350, 120, { r: 14 }); fuge(-310, 22, 310, 98, 8);
  // Hubspindel der Konsole (Teleskoprohr)
  const ku = k0 - 190; c.fillStyle = metV(-56, 56, 'dunkel'); c.fillRect(-56, -170, 112, 50); c.fillStyle = metV(-26, 26, 'chrom'); c.fillRect(-26, -ku, 52, ku - 170);
  // Konsole: nach unten verjüngter Gusskörper mit Rippen, Z-Kurbel vorn links
  c.save(); c.beginPath(); c.moveTo(-272, -(k0 + 330)); c.lineTo(272, -(k0 + 330)); c.lineTo(272, -(k0 + 150)); c.lineTo(150, -ku); c.lineTo(-150, -ku); c.lineTo(-272, -(k0 + 150)); c.closePath();
  c.fillStyle = VG(ku, k0 + 330, [[0, tn(F, 1.2)], [.04, tn(F, 1.06)], [.5, tn(F, .95)], [1, tn(F, .72)]]); c.fill(); c.fillStyle = HG(-272, 272, [[0, 'rgba(255,255,255,.1)'], [.1, 'rgba(255,255,255,0)'], [.85, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]); c.fill(); strich(tn(F, .42, .95), 1); c.restore();
  fuge(-246, k0 + 170, 246, k0 + 306, 8);
  for (const x of [-90, 90]) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 3, -(k0 + 160), 6, 330); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 3, -(k0 + 160), 2, 330); }
  handrad(-196, k0 + 238, 54, o.phZ, { kurbel: true, skala: true });
  // Querschlitten mit Y-Handrad
  lack(F, -292, k0 + 330, 292, k0 + 426, { r: 4 }); for (const x of [-250, 250]) hebel(x, k0 + 378, x + (x < 0 ? -40 : 40), k0 + 400, 8);
  handrad(0, k0 + 330, 66, o.phY, { skala: true });
  // Maschinentisch mit Endstücken und X-Handrädern
  lack(F, tx - 600, k0 + 426, tx + 600, k0 + 506, { r: 3 }); c.fillStyle = metH(k0 + 504, k0 + 516, 'chrom'); c.fillRect(tx - 600, -(k0 + 516), 1200, 12);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(tx - 600, -(k0 + 470), 1200, 3);
  for (const s of [-1, 1]) { lack(F, s < 0 ? tx - 640 : tx + 600, k0 + 440, s < 0 ? tx - 600 : tx + 640, k0 + 496, { r: 3 }); handradKante(tx + s * 664, k0 + 468, 70, o.phX, s); }
  // Schraubstock (Spindel zeigt nach vorn), feste Backe hinten, Werkstück, bewegliche Backe vorn
  const S = LACK_SR; lack(S, tx - 132, T, tx + 132, T + 28, { r: 4 }); lack(S, tx - 112, T + 28, tx + 112, T + 92, { r: 4 });
  lack(S.map(v => v * .8), tx - 90, T + 60, tx + 90, T + 122, { r: 3 }); c.fillStyle = metH(T + 108, T + 122, 'stahl'); c.fillRect(tx - 86, -(T + 122), 172, 14);
  // Werkstück (Aluminium): Umriss von vorn aus dem Materialraster
  const mat = o.mat, wx0 = tx - FM.wx / 2, cw = FM.zel; c.beginPath(); c.moveTo(wx0, -(T + 90));
  for (let i = 0; i < FM.nx; i++) { let m = 1e9; for (let j = 0; j < FM.ny; j++) m = Math.min(m, mat[i * FM.ny + j]); const top = T + 90 + FM.wh - m; c.lineTo(wx0 + i * cw, -top); c.lineTo(wx0 + (i + 1) * cw, -top); }
  c.lineTo(wx0 + FM.wx, -(T + 90)); c.closePath(); c.fillStyle = VG(T + 90, T + 130, [[0, '#eef2f5'], [.25, '#c4ccd3'], [1, '#8e979f']]); c.fill(); strich('rgba(20,26,34,.6)', .8);
  // bewegliche Backe vorn mit Spindelkopf und Hebel
  lack(S, tx - 92, T + 30, tx + 92, T + 108, { r: 4 }); c.fillStyle = metH(T + 98, T + 112, 'stahl'); c.fillRect(tx - 88, -(T + 112), 176, 14); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .6 * PX; c.strokeRect(tx - 88, -(T + 112), 176, 14);
  kreis(tx, T + 60, 18); c.fillStyle = metV(tx - 18, tx + 18, 'chrom'); c.fill(); strich('rgba(0,0,0,.5)', .6); c.fillStyle = metH(T + 54, T + 66, 'chrom'); c.fillRect(tx - 90, -(T + 66), 180, 12); knauf(tx - 92, T + 60, 10); knauf(tx + 92, T + 60, 10);
  // Turm und Ausleger
  lack(F, -205, 1610, 205, 1652, { r: 4, u: .85 }); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .7 * PX; c.beginPath(); for (let x = -180; x <= 180; x += 20) { c.moveTo(x, -1652); c.lineTo(x, -1640 - (x % 60 === 0 ? -6 : 0)); } c.stroke();
  lack(F, -190, 1652, 190, 1790, { r: 18 }); c.beginPath(); c.moveTo(-150, -1790); c.lineTo(-110, -1700); c.lineTo(110, -1700); c.lineTo(150, -1790); strich('rgba(0,0,0,.3)', 1);
  // Fräskopf: Riemengehäuse, Getriebekörper, Pinolengehäuse, Motor
  lack(F, -130, 1800, 130, 2070, { r: 30 }); c.fillStyle = 'rgba(0,0,0,.22)'; for (let x = -110; x <= 110; x += 18) c.fillRect(x - 2, -2050, 4, 230); /* Kühlrippen des Motors */
  lack(F.map(v => v * .9), -100, 2050, 100, 2085, { r: 10 }); lack(F, -60, 1860, -14, 1950, { r: 4, u: .9 }); /* Lüfterhaube, Klemmenkasten */
  lack(F, -212, 1690, 212, 1810, { r: 20 }); lack(F, -152, 1330, 152, 1700, { r: 16 }); fuge(-130, 1360, 130, 1680, 12);
  c.fillStyle = metV(-80, 80, 'stahl'); B(-80, 1250, 80, 1336, 6); c.fill(); strich('rgba(0,0,0,.5)', .7);
  kreis(118, 1745, 28); c.fillStyle = metV(90, 146, 'chrom'); c.fill(); strich('rgba(0,0,0,.4)', .6); hebel(118, 1745, 150, 1770, 9); /* Drehzahlwahl */
  c.fillStyle = '#2a2f36'; B(-200, 1700, -122, 1800, 6); c.fill(); notaus(-161, 1750, 20, o.notaus);
  // Tiefenanschlag und Pinolenhebel (Dreistern)
  c.fillStyle = metV(98, 112, 'stahl'); c.fillRect(98, -1450, 14, 150); for (const y of [1380, 1395]) { c.fillStyle = metV(92, 118, 'chrom'); c.fillRect(92, -y, 26, 10); }
  c.fillStyle = metV(150, 184, 'chrom'); c.fillRect(150, -1470, 34, 40); for (let k = 0; k < 3; k++) { const a = -PI / 2 + k * TAU / 3 + .3; hebel(184, 1450, 184 + 95 * Math.cos(a) * .55, 1450 - 95 * Math.sin(a), 11); }
  // Pinole, Spannzangenfutter, Fräser
  c.fillStyle = metV(-44, 44, 'chrom'); c.fillRect(-44, -1252, 88, 70); c.fillStyle = metV(-34, 34, 'stahl'); B(-34, 1128, 34, 1184, 5); c.fill();
  c.save(); c.beginPath(); c.rect(-34, -1184, 68, 56); c.clip(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .7 * PX; c.beginPath(); for (let x = -40; x < 40; x += 3) { c.moveTo(x, -1184); c.lineTo(x + 8, -1128); } c.stroke(); c.restore();
  fraeser(0, CT, o.ph, 30);
  // Fräserschutz (Polycarbonat, durchsichtig)
  if (o.schutz !== false) { c.save(); B(-92, CT - 8, 92, 1246, 14); c.fillStyle = 'rgba(176,210,232,.16)'; c.fill(); c.strokeStyle = '#3a4048'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(-70, -1230); c.lineTo(-70, -CT - 10); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.stroke(); c.restore(); }
  // Positionsanzeige am Schwenkarm
  c.fillStyle = metH(1395, 1415, 'dunkel'); c.fillRect(240, -1415, 90, 20); c.fillStyle = VG(1360, 1560, [[0, '#3a3f46'], [1, '#17191c']]); B(320, 1360, 520, 1560, 10); c.fill(); strich('rgba(0,0,0,.8)', 1);
  c.fillStyle = '#071a10'; B(338, 1400, 502, 1544, 4); c.fill(); c.fillStyle = '#39ff8e'; c.font = '700 38px Consolas, monospace'; c.textAlign = 'right'; c.textBaseline = 'middle';
  [['X', o.X], ['Y', o.Y], ['Z', 30 - o.Zh]].forEach(([n, w], i) => { c.fillText((w < 0 ? '−' : ' ') + z(Math.abs(w), 2), 496, -1520 + i * 44); c.textAlign = 'left'; c.fillText(n, 344, -1520 + i * 44); c.textAlign = 'right'; });
  for (const q of o.spaene) komma(q.x, q.y, q.s * .7, q.a, q.f, true);
  return { T, tx, k0 }; };

// ---------------------------------------------------------------------------------------------
// Draufsichten (Arbeitsraum von oben) – Koordinaten der Bühne (Entwurfsmaß 1250 × 770)
// ---------------------------------------------------------------------------------------------
const pfeil = (x0, y0, x1, y1, f, b = 4) => { const a = Math.atan2(y1 - y0, x1 - x0), sp = b * 3; c.strokeStyle = f; c.fillStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - sp * .7 * Math.cos(a), y1 - sp * .7 * Math.sin(a)); c.stroke(); c.lineCap = 'butt';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - sp * Math.cos(a - .45), y1 - sp * Math.sin(a - .45)); c.lineTo(x1 - sp * Math.cos(a + .45), y1 - sp * Math.sin(a + .45)); c.closePath(); c.fill(); };
const bogenPfeil = (cx, cy, rx, ry, a0, a1, f, b = 4) => { c.strokeStyle = f; c.fillStyle = f; c.lineWidth = b; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, a0, a1, a1 < a0); c.stroke();
  const ex = cx + rx * Math.cos(a1), ey = cy + ry * Math.sin(a1), tx = -rx * Math.sin(a1) * Math.sign(a1 - a0), ty = ry * Math.cos(a1) * Math.sign(a1 - a0), l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, sp = b * 3;
  c.beginPath(); c.moveTo(ex + ux * sp * .8, ey + uy * sp * .8); c.lineTo(ex - ux * sp * .5 - uy * sp * .55, ey - uy * sp * .5 + ux * sp * .55); c.lineTo(ex - ux * sp * .5 + uy * sp * .55, ey - uy * sp * .5 - ux * sp * .55); c.closePath(); c.fill(); };
const FARBE_SCHNITT = () => M.hd('#c81e1e', '#f87171'), FARBE_VOR = () => M.hd('#1d4ed8', '#60a5fa');

const draufsichtDreh = (x, y, w, hh, st, k) => M.bildfeld(c, x, y, w, hh, () => {
  const sc = w / 275, X = mm => x + (mm - 540) * sc, ay = y + hh * .45, R = r => ay + r * sc, A = DM;
  c.fillStyle = (() => { const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#30353d'); g.addColorStop(1, '#16191d'); return g; })(); c.fillRect(x, y, w, hh);
  const gb = c.createLinearGradient(0, R(60), 0, y + hh); gb.addColorStop(0, '#7c8a78'); gb.addColorStop(1, '#4f5a4d'); c.fillStyle = gb; c.fillRect(x, R(60), w, y + hh - R(60)); /* Bettschlitten unten */
  // Futter von oben
  const g = c.createLinearGradient(0, R(-A.fR), 0, R(A.fR)); ['#4c545e', '#b9c1ca', '#f4f7fa', '#aab3bd', '#59636f'].forEach((f, i) => g.addColorStop(i / 4, f)); c.fillStyle = g; c.fillRect(X(A.fx0), R(-A.fR), (A.fx1 - A.fx0) * sc, 2 * A.fR * sc);
  for (let kk = 0; kk < 3; kk++) { const a = st.ph + kk * TAU / 3; if (Math.sin(a) < -.05) continue; const co = Math.cos(a), sn = Math.sin(a), f = .45 + .5 * sn;
    for (const [ra, rb, l] of [[st.D / 2, st.D / 2 + 30, 22], [st.D / 2 + 30, st.D / 2 + 55, 14], [st.D / 2 + 55, A.fR - 6, 7]]) { const ys = [ra * co - 12 * sn, ra * co + 12 * sn, rb * co - 12 * sn, rb * co + 12 * sn].map(R); const y0 = Math.min(...ys), y1 = Math.max(...ys);
      c.fillStyle = `rgb(${Math.round(70 + 120 * f)},${Math.round(76 + 124 * f)},${Math.round(84 + 126 * f)})`; c.fillRect(X(A.fx1), y0, l * sc, Math.max(1, y1 - y0)); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .6; c.strokeRect(X(A.fx1), y0, l * sc, Math.max(1, y1 - y0)); } }
  // Werkstück
  const zyl = (x0, x1, r, roh) => { const gg = c.createLinearGradient(0, R(-r), 0, R(r)); (roh ? STAHL_ROH : ['#5a646e', '#c8d0d7', '#ffffff', '#b4bcc5', '#4d5560']).forEach((f, i) => gg.addColorStop(i / 4, f)); c.fillStyle = gg; c.fillRect(X(x0), R(-r), (x1 - x0) * sc, 2 * r * sc); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = .8; c.strokeRect(X(x0), R(-r), (x1 - x0) * sc, 2 * r * sc); };
  const xc = kl(st.xCut, A.bx - 22, st.wEnd); zyl(A.bx - 22 + 22, xc, st.D / 2, true); if (xc < st.wEnd) zyl(xc, st.wEnd, st.d / 2, false); if (st.stub > 0) zyl(st.wEnd, st.wEnd + 2, st.stub, false);
  c.save(); c.beginPath(); c.rect(X(A.bx), R(-st.D / 2), (st.wEnd - A.bx) * sc, st.D * sc); c.clip(); for (let kk = 0; kk < 7; kk++) { const a = st.ph + kk * TAU / 7; if (Math.sin(a) < 0) continue; c.fillStyle = `rgba(20,26,34,${(.1 + .22 * Math.sin(a)).toFixed(2)})`; c.fillRect(X(A.bx), R(st.D / 2 * Math.cos(a)) - .6, (xc - A.bx) * sc, 1.2); if (xc < st.wEnd) c.fillRect(X(xc), R(st.d / 2 * Math.cos(a)) - .5, (st.wEnd - xc) * sc, 1); } c.restore();
  // Drehmeißel von vorn (unten im Bild): Halter und Wendeschneidplatte
  const tx = X(st.xs), ty = R(st.rT); c.save(); c.translate(tx, ty);
  const gs = c.createLinearGradient(4, 0, 34 * sc, 0); gs.addColorStop(0, '#5b626b'); gs.addColorStop(.5, '#353a41'); gs.addColorStop(1, '#1b1e22'); c.fillStyle = gs;
  c.beginPath(); c.moveTo(2 * sc, 4 * sc); c.lineTo(26 * sc, 10 * sc); c.lineTo(28 * sc, hh); c.lineTo(4 * sc, hh); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(0, 0); c.lineTo(12 * sc, -3 * sc); c.lineTo(18 * sc, 10 * sc); c.lineTo(5 * sc, 13 * sc); c.closePath(); c.fillStyle = '#c9a43f'; c.fill(); c.strokeStyle = 'rgba(60,40,0,.8)'; c.stroke(); c.restore();
  // Späne
  for (const q of st.spaeneO) span(q.x, q.y, q.s, q.a, q.f, false);
  // Bewegungspfeile
  const fs = FARBE_SCHNITT(), fv = FARBE_VOR(), lauf = st.lauf;
  if (lauf) { const sx = X(st.verfahren === 'plan' ? 700 : 690); pfeil(sx, R(-st.D / 2) + 6, sx, R(st.D / 2) - 6, fs, 4); M.text(c, 'Schnittbewegung', sx - 8, R(-st.D / 2) - 8, { stufe: 'leicht', al: 'right', halo: true, k, farbe: fs }); }
  if (st.verfahren === 'laengs') { pfeil(tx + 26 * sc, ty + 30 * sc, tx - 40 * sc, ty + 30 * sc, fv, 4); M.text(c, 'Vorschub f', tx - 44 * sc, ty + 36 * sc, { stufe: 'leicht', al: 'right', halo: true, k, farbe: fv }); }
  else { pfeil(tx - 14 * sc, ty + 22 * sc, tx - 14 * sc, ty - 8 * sc, fv, 4); M.text(c, 'Vorschub f', tx - 20 * sc, ty + 20 * sc, { stufe: 'leicht', al: 'right', halo: true, k, farbe: fv }); }
  M.text(c, 'Drehfutter', X(578), y + hh - 14, { stufe: 'leicht', al: 'center', halo: true, k }); M.text(c, 'Drehmeißel', tx > x + w - 140 ? tx - 6 : tx + 34 * sc, y + hh - 14, { stufe: 'leicht', al: tx > x + w - 140 ? 'right' : 'left', halo: true, k });
}, { titel: 'Arbeitsraum von oben', k });

// Draufsicht Fräsen: Spindel/Fräser fest in der Mitte, Tisch mit Schraubstock und Werkstück bewegt sich darunter
let matBild = null, matStand = -1;
const draufsichtFraes = (x, y, w, hh, st, k) => M.bildfeld(c, x, y, w, hh, () => {
  const sc = 1.5, cx = x + w / 2, cy = y + hh / 2 + 10, P = (wx, wy) => [cx + (wx - st.X) * sc, cy - (wy - st.Y) * sc];
  c.fillStyle = '#15181c'; c.fillRect(x, y, w, hh);
  // Tisch mit T-Nuten
  const [t0x, t0y] = P(-600, 115); const tg = c.createLinearGradient(0, t0y, 0, t0y + 230 * sc); tg.addColorStop(0, '#9aa4ae'); tg.addColorStop(1, '#6f7881'); c.fillStyle = tg; c.fillRect(t0x, t0y, 1200 * sc, 230 * sc);
  for (const ny of [-63, 0, 63]) { const [, yy] = P(0, ny + 8); c.fillStyle = '#23272c'; c.fillRect(t0x, yy, 1200 * sc, 16 * sc); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(t0x, yy + 16 * sc, 1200 * sc, 1); }
  // Schraubstock
  const box = (x0, y0, x1, y1, f0, f1) => { const [a, b] = P(x0, y1), g = c.createLinearGradient(0, b, 0, b + (y1 - y0) * sc); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fillRect(a, b, (x1 - x0) * sc, (y1 - y0) * sc); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.strokeRect(a, b, (x1 - x0) * sc, (y1 - y0) * sc); };
  box(-112, -175, 112, 75, '#55657c', '#36404f'); box(-90, 30, 90, 48, '#c3cad1', '#8a939c'); box(-90, -48, 90, -30, '#c3cad1', '#8a939c'); box(-14, -205, 14, -175, '#e5e9ed', '#9aa3ad'); box(-90, -212, 90, -200, '#e5e9ed', '#8a939c');
  // Werkstück aus dem Materialraster (zwischengespeichert)
  if (!matBild || matStand !== st.matStand) { matStand = st.matStand; matBild = matBild || document.createElement('canvas'); matBild.width = FM.nx * 4; matBild.height = FM.ny * 4; const q = matBild.getContext('2d');
    for (let i = 0; i < FM.nx; i++) for (let j = 0; j < FM.ny; j++) { const d = st.mat[i * FM.ny + j], t = d / 10; q.fillStyle = d > 0 ? `rgb(${Math.round(150 - 60 * t)},${Math.round(160 - 60 * t)},${Math.round(170 - 58 * t)})` : '#d4dade'; q.fillRect(i * 4, (FM.ny - 1 - j) * 4, 4, 4);
      if (d > 0) { q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(i * 4 + ((i + j) % 3), (FM.ny - 1 - j) * 4 + 1, 1, 1); } } }
  const [w0x, w0y] = P(-FM.wx / 2, FM.wy / 2); c.imageSmoothingEnabled = true; c.drawImage(matBild, w0x, w0y, FM.wx * sc, FM.wy * sc); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.strokeRect(w0x, w0y, FM.wx * sc, FM.wy * sc);
  // Fräser von oben: 4 Schneiden
  const r = FM.rF * sc; c.save(); c.translate(cx, cy); c.beginPath(); c.arc(0, 0, r + 3, 0, TAU); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
  const fg = c.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r); fg.addColorStop(0, '#f4f6f8'); fg.addColorStop(1, '#69737e'); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = fg; c.fill(); c.strokeStyle = '#1b1f24'; c.lineWidth = 1.2; c.stroke();
  c.rotate(-st.ph); for (let kk = 0; kk < 4; kk++) { c.rotate(TAU / 4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .5, -r * .15, r, -r * .1); c.strokeStyle = '#1b1f24'; c.lineWidth = 1.6; c.stroke(); } c.restore();
  for (const q of st.spaeneO) komma(q.x, q.y, q.s * .6, q.a, q.f);
  // Achsen
  const ax = x + 22, ayy = y + hh - 24, fv = FARBE_VOR(); pfeil(ax, ayy, ax + 60, ayy, fv, 3); pfeil(ax, ayy, ax, ayy - 60, fv, 3); M.text(c, 'X', ax + 66, ayy + 5, { stufe: 'schild', k, farbe: fv }); M.text(c, 'Y', ax - 5, ayy - 68, { stufe: 'schild', k, farbe: fv });
  M.text(c, 'Fräser (Mitte, fest)', cx + r + 8, cy - r - 6, { stufe: 'leicht', al: 'left', halo: true, k });
  M.text(c, 'Tisch, Schraubstock und Werkstück bewegen sich', x + w - 12, y + hh - 12, { stufe: 'leicht', al: 'right', halo: true, k });
}, { titel: 'Arbeitsraum von oben', k });

// ---------------------------------------------------------------------------------------------
// Nahansichten für den Vergleich (Drehen / Fräsen) – Bühnenkoordinaten
// ---------------------------------------------------------------------------------------------
const nahDrehen = (x, y, w, hh, ph, t, zeigen, k) => M.bildfeld(c, x, y, w, hh, () => {
  const g0 = c.createLinearGradient(0, y, 0, y + hh); g0.addColorStop(0, '#2c3138'); g0.addColorStop(1, '#14171b'); c.fillStyle = g0; c.fillRect(x, y, w, hh);
  const ay = y + hh * .44, r = hh * .17, x0 = x + 40, x1 = x + w * .78, ex = r * .32, vor = ((t * .05) % 1);
  // Backen des Futters links
  const fg = c.createLinearGradient(0, ay - r * 2.6, 0, ay + r * 2.6); ['#4c545e', '#b9c1ca', '#f4f7fa', '#aab3bd', '#59636f'].forEach((f, i) => fg.addColorStop(i / 4, f)); c.fillStyle = fg; c.fillRect(x, ay - r * 2.6, 46, r * 5.2);
  for (let kk = 0; kk < 3; kk++) { const a = ph + kk * TAU / 3, s = Math.sin(a), co = Math.cos(a); if (co < -.2) continue; const ya = ay + (r + 6) * s, yb = ay + r * 2.3 * s; c.fillStyle = `rgba(${Math.round(90 + 110 * co)},${Math.round(96 + 110 * co)},${Math.round(104 + 110 * co)},1)`; c.fillRect(x + 46, Math.min(ya, yb) - 10 * Math.abs(co), 26, Math.abs(yb - ya) + 20 * Math.abs(co)); }
  // Werkstück: Rohteil links, gedrehter Teil rechts von der Schneide
  const xt = x1 - (x1 - x0 - 60) * vor, rd = r * .86;
  const zyl = (a0, a1, rr, roh) => { const g = c.createLinearGradient(0, ay - rr, 0, ay + rr); (roh ? STAHL_ROH : ['#5a646e', '#c8d0d7', '#ffffff', '#b4bcc5', '#4d5560']).forEach((f, i) => g.addColorStop(i / 4, f)); c.fillStyle = g; c.fillRect(a0, ay - rr, a1 - a0, 2 * rr); };
  zyl(x0 + 30, xt, r, true); zyl(xt, x1, rd, false);
  c.beginPath(); c.ellipse(x1, ay, ex * .86, rd, 0, 0, TAU); const eg = c.createLinearGradient(x1 - ex, ay - rd, x1 + ex, ay + rd); eg.addColorStop(0, '#e8ecef'); eg.addColorStop(1, '#7c858f'); c.fillStyle = eg; c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke();
  c.beginPath(); c.moveTo(x1, ay); c.lineTo(x1 + ex * .8 * Math.cos(ph), ay + rd * .9 * Math.sin(ph)); c.strokeStyle = '#2a3038'; c.lineWidth = 2.5; c.stroke(); kreis2(x1, ay, 3, '#2a3038'); /* Markierung auf der Stirnfläche dreht mit */
  c.save(); c.beginPath(); c.rect(x0 + 30, ay - r, x1 - x0 - 30, 2 * r); c.clip(); for (let kk = 0; kk < 6; kk++) { const a = ph + kk * TAU / 6, s = Math.sin(a); if (Math.cos(a) < 0) continue; c.fillStyle = 'rgba(20,26,34,.25)'; c.fillRect(x0 + 30, ay + r * s - 1, xt - x0 - 30, 2); c.fillRect(xt, ay + rd * s - 1, x1 - xt, 2); } c.restore();
  // Drehmeißel von vorn unten, Span
  c.save(); c.translate(xt, ay + rd * .15); c.fillStyle = (() => { const g = c.createLinearGradient(0, 0, 60, 0); g.addColorStop(0, '#5b626b'); g.addColorStop(1, '#1d2024'); return g; })();
  c.beginPath(); c.moveTo(4, 8); c.lineTo(34, 2); c.lineTo(110, hh); c.lineTo(50, hh); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(20, -6); c.lineTo(30, 10); c.lineTo(8, 16); c.closePath(); c.fillStyle = '#c9a43f'; c.fill(); c.strokeStyle = 'rgba(60,40,0,.8)'; c.lineWidth = 1; c.stroke(); c.restore();
  for (let i = 0; i < 3; i++) { const tt = (t * 1.3 + i / 3) % 1; span(xt + 10 + tt * 60, ay + rd * .3 + tt * tt * 120, 26 + 8 * i, .8 + tt * 2, SPANFARBE[i % 3], false); }
  if (zeigen) { const fs = FARBE_SCHNITT(), fv = FARBE_VOR(); bogenPfeil(x1 + 8, ay, ex * 2.2, rd * 1.35, -2.2, 1.6, fs, 4); M.schild(c, 'Werkstück dreht sich: Schnittbewegung', x1 - 10, y + 30, { al: 'right', farbe: fs, k });
    pfeil(xt + 40, y + hh - 34, xt - 70, y + hh - 34, fv, 4); M.schild(c, 'Werkzeug bewegt sich geradlinig: Vorschub', xt - 76, y + hh - 34, { al: 'right', farbe: fv, k }); }
}, { titel: 'Drehen', k });
const kreis2 = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
const nahFraesen = (x, y, w, hh, ph, t, zeigen, k) => M.bildfeld(c, x, y, w, hh, () => {
  const g0 = c.createLinearGradient(0, y, 0, y + hh); g0.addColorStop(0, '#2c3138'); g0.addColorStop(1, '#14171b'); c.fillStyle = g0; c.fillRect(x, y, w, hh);
  const vor = (t * .05) % 1, cxF = x + w * .5, top = y + hh * .6, bh = hh * .24, bl = w * .5, dx = 90, dy = 56, tief = 16, r = 17, bx0 = cxF + 30 - vor * (bl - 60);
  // Werkstück (Quader im Schrägbild): Punkt (u längs, f Tiefe 0 vorn … 1 hinten, zz Höhe unter der Oberseite)
  const P = (u, f, zz = 0) => [bx0 + u + f * dx, top - f * dy + zz], fl = (pts, f) => { c.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke(); };
  /* Das Werkstück fährt nach links unter dem Fräser durch: Die Nut liegt hinter dem Fräser (u = 0 … ue), davor ist der Block noch unbearbeitet */
  const uc = cxF - bx0 - .5 * dx, ue = kl(uc, 0, bl), f0 = .28, f1 = .72, nut = ue > 0, durch = ue >= bl;
  fl([[bl, 0], [bl, 1], [bl, 1, bh], [bl, 0, bh]], '#7d868f'); if (durch) fl([[bl, f0], [bl, f1], [bl, f1, tief], [bl, f0, tief]], '#1d2126'); /* rechte Stirnseite, nach dem Durchfräsen mit U-förmigem Ausschnitt */
  fl([[0, f1], [bl, f1], [bl, 1], [0, 1]], '#d9dfe4'); if (ue < bl) fl([[ue, f0], [bl, f0], [bl, f1], [ue, f1]], '#d9dfe4'); /* Oberseite: hinten ganz, in der Mitte nur der noch unbearbeitete Teil */
  if (nut) { fl([[0, f0, tief], [ue, f0, tief], [ue, f1, tief], [0, f1, tief]], '#5b636c'); const pw = P(0, f1), gw = c.createLinearGradient(0, pw[1], 0, pw[1] + tief); gw.addColorStop(0, '#6a727b'); gw.addColorStop(1, '#3a4047'); fl([[0, f1, 0], [ue, f1, 0], [ue, f1, tief], [0, f1, tief]], gw); /* Nutgrund tiefer als die Oberseite, hintere Seitenwand im Schatten */
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; for (let u = 6; u < ue; u += 7) { const a = P(u, f0 + .02, tief), b = P(u, f1 - .02, tief); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke(); } } /* bogenförmige Frässpuren im Nutgrund */
  // Fräser senkrecht (Achse bei f = 0,5), Spannzangenfutter darüber
  const yt = P(uc, .5, tief)[1], gk = c.createLinearGradient(cxF - 40, 0, cxF + 40, 0); ['#59636f', '#e9edf1', '#ffffff', '#9aa5b1', '#3d454f'].forEach((f, i) => gk.addColorStop(i / 4, f));
  c.fillStyle = gk; L.rr(c, cxF - 40, y - 10, 80, 70, 8); c.fill(); c.fillStyle = (() => { const g = c.createLinearGradient(cxF - r, 0, cxF + r, 0); ['#59636f', '#aab3bd', '#f4f7fa', '#b9c1ca', '#4a535e'].forEach((f, i) => g.addColorStop(i / 4, f)); return g; })(); c.fillRect(cxF - r, y + 60, 2 * r, yt - y - 60);
  c.save(); c.beginPath(); c.rect(cxF - r, y + 60, 2 * r, yt - y - 60); c.clip(); for (let kk = 0; kk < 4; kk++) { const a = ph + kk * TAU / 4; for (let yy = y + 120; yy < yt + 4; yy += 2) { const aa = a + (yy - yt) / 22, s = Math.sin(aa), co = Math.cos(aa); if (co < 0) continue; c.fillStyle = `rgba(20,26,34,${(.15 + .55 * co).toFixed(2)})`; c.fillRect(cxF + r * s - 1.5, yy, 3, 2); } } c.restore();
  fl([[0, 0], [bl, 0], [bl, f0], [0, f0]], '#d9dfe4'); /* vorderer Teil der Oberseite verdeckt den Fräser unterhalb der Oberfläche */
  fl([[0, 0], [bl, 0], [bl, 0, bh], [0, 0, bh]], (() => { const g = c.createLinearGradient(0, top, 0, top + bh); g.addColorStop(0, '#c3cad1'); g.addColorStop(1, '#8e979f'); return g; })());
  for (let i = 0; i < 14; i++) { const u = ((i * 37) % 100) / 100 * ue, f = i % 2 ? f1 + .06 + (i % 3) * .05 : f0 - .12 - (i % 3) * .06; if (u < 4) continue; const p = P(u, f); komma(p[0], p[1] - 2, 5 + (i % 3), i * 1.7, SPANFARBE[i % 4]); } /* liegengebliebene Späne neben der Nut */
  if (uc > -r && uc < bl + r) for (let i = 0; i < 6; i++) { const tt = (t * 1.6 + i / 6) % 1, s = i % 2 ? 1 : -1; komma(cxF + s * (r + tt * 90), top - dy * .5 - 4 - tt * 70 + tt * tt * 60, 7, tt * 7 + i, SPANFARBE[i % 4]); } /* Späne fliegen von der Schneide weg */
  if (zeigen) { const fs = FARBE_SCHNITT(), fv = FARBE_VOR(); bogenPfeil(cxF, y + 100, r * 2.4, 12, PI * .15, PI * 1.75, fs, 4); M.schild(c, 'Werkzeug dreht sich: Schnittbewegung', cxF + 50, y + 92, { al: 'left', farbe: fs, k });
    pfeil(bx0 + bl * .7, top + bh + 26, bx0 + bl * .7 - 110, top + bh + 26, fv, 4); M.schild(c, 'Werkstück bewegt sich: Vorschub', bx0 + bl * .7 - 116, top + bh + 26, { al: 'right', farbe: fv, k }); }
}, { titel: 'Fräsen', k });

// ---------------------------------------------------------------------------------------------
// Werkstücke für das Quiz (Schrägbild bzw. Seitenansicht, Bühnenkoordinaten)
// ---------------------------------------------------------------------------------------------
const STAHL_BLANK = ['#4d5560', '#b4bcc5', '#ffffff', '#c8d0d7', '#5a646e'];
const zylS = (x0, x1, cy, r, opt = {}) => { const g = c.createLinearGradient(0, cy - r, 0, cy + r); STAHL_BLANK.forEach((f, i) => g.addColorStop([0, .2, .38, .62, 1][i], f)); c.fillStyle = g; c.fillRect(x0, cy - r, x1 - x0, 2 * r); c.strokeStyle = 'rgba(15,20,28,.55)'; c.lineWidth = 1; c.strokeRect(x0, cy - r, x1 - x0, 2 * r);
  if (opt.gewinde) { c.save(); c.beginPath(); c.rect(x0, cy - r, x1 - x0, 2 * r); c.clip(); c.strokeStyle = 'rgba(25,30,38,.6)'; c.lineWidth = 2; c.beginPath(); for (let x = x0 - r; x < x1 + r; x += 7) { c.moveTo(x, cy - r); c.lineTo(x + r * .35, cy + r); } c.stroke(); c.restore(); } };
const stirn = (x, cy, r, opt = {}) => { c.beginPath(); c.ellipse(x, cy, r * .3, r, 0, 0, TAU); const g = c.createLinearGradient(x - r * .3, cy - r, x + r * .3, cy + r); g.addColorStop(0, '#f1f4f6'); g.addColorStop(1, '#8a939c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(15,20,28,.55)'; c.lineWidth = 1; c.stroke();
  if (opt.bohrung) { c.beginPath(); c.ellipse(x, cy, r * .3 * opt.bohrung, r * opt.bohrung, 0, 0, TAU); c.fillStyle = '#1e2227'; c.fill(); } };
const iso = (cx, cy, s) => (X, Y, Z) => [cx + (X - Y) * .866 * s, cy + (X + Y) * .5 * s - Z * s];
const flaeche = (P, pts, f) => { c.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = 1.2; c.stroke(); };
const quader = (P, x0, y0, z0, x1, y1, z1, t = 1) => { flaeche(P, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], `rgb(${Math.round(150 * t)},${Math.round(158 * t)},${Math.round(166 * t)})`); flaeche(P, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], `rgb(${Math.round(112 * t)},${Math.round(120 * t)},${Math.round(128 * t)})`); flaeche(P, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], `rgb(${Math.round(214 * t)},${Math.round(220 * t)},${Math.round(226 * t)})`); };
const QUIZ = [
  { id: 'welle', name: 'Stufenwelle', loes: 'dreh', grund: 'Sie ist rund (drehsymmetrisch) und hat Absätze mit verschiedenen Durchmessern: typisches Drehteil, Längsdrehen.' },
  { id: 'nut', name: 'Quader mit Nut', loes: 'fraes', grund: 'Ebene Flächen und eine gerade Nut: Der Fräser dreht sich, das Werkstück fährt unter ihm durch.' },
  { id: 'bolzen', name: 'Gewindebolzen', loes: 'dreh', grund: 'Rundteil mit Außengewinde: Das Gewinde schneidet man auf der Drehmaschine mit der Leitspindel (oder mit dem Schneideisen).' },
  { id: 'tasche', name: 'Platte mit Tasche', loes: 'fraes', grund: 'Eine rechteckige Vertiefung mit runden Ecken (Fräserradius) entsteht durch Fräsen in X- und Y-Richtung.' },
  { id: 'flansch', name: 'Flansch mit Bohrung', loes: 'dreh', grund: 'Runde Scheibe mit mittiger Bohrung: Plandrehen der Stirnflächen und Bohren auf der Drehmaschine.' },
  { id: 'winkel', name: 'Stufenblock (Absatz)', loes: 'fraes', grund: 'Rechtwinklige Absätze an einem Quader fräst man mit dem Schaftfräser.' },
  { id: 'kegel', name: 'Kegelspitze', loes: 'dreh', grund: 'Ein Kegel ist drehsymmetrisch: Man dreht ihn mit geschwenktem Oberschlitten.' },
  { id: 'platte', name: 'Platte mit Schlitz', loes: 'fraes', grund: 'Ein durchgehender Langschlitz mit runden Enden ist eine typische Fräsarbeit (Langloch).' }];
const maleTeil = (id, cx, cy, s) => { c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
  if (id === 'welle') { let x = cx - 150 * s; [[50, 28], [90, 40], [70, 32], [40, 22]].forEach(([l, r]) => { zylS(x, x + l * s, cy, r * s); x += l * s; }); stirn(x, cy, 22 * s, { bohrung: .18 }); }
  if (id === 'bolzen') { zylS(cx - 140 * s, cx - 60 * s, cy, 36 * s); stirn(cx - 60 * s, cy, 36 * s); zylS(cx - 60 * s, cx + 120 * s, cy, 24 * s, { gewinde: true }); stirn(cx + 120 * s, cy, 22 * s); }
  if (id === 'flansch') { zylS(cx - 30 * s, cx + 20 * s, cy, 90 * s); zylS(cx + 20 * s, cx + 60 * s, cy, 50 * s); stirn(cx + 60 * s, cy, 50 * s, { bohrung: .45 }); }
  if (id === 'kegel') { zylS(cx - 140 * s, cx, cy, 34 * s); c.beginPath(); c.moveTo(cx, cy - 34 * s); c.lineTo(cx + 130 * s, cy); c.lineTo(cx, cy + 34 * s); c.closePath(); const g = c.createLinearGradient(0, cy - 34 * s, 0, cy + 34 * s); STAHL_BLANK.forEach((f, i) => g.addColorStop(i / 4, f)); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(15,20,28,.55)'; c.stroke(); }
  c.shadowColor = 'transparent';
  const P = iso(cx, cy + 10 * s, s * 1.15);
  if (id === 'nut') { quader(P, -70, -40, 0, 70, 40, 50); flaeche(P, [[-70, -12, 50], [70, -12, 50], [70, -12, 30], [-70, -12, 30]], 'rgb(96,104,112)'); flaeche(P, [[-70, -12, 30], [70, -12, 30], [70, 12, 30], [-70, 12, 30]], 'rgb(170,178,186)'); flaeche(P, [[-70, 12, 30], [-70, 12, 50], [-70, -12, 50], [-70, -12, 30]], 'rgb(70,76,84)'); }
  if (id === 'tasche') { quader(P, -80, -55, 0, 80, 55, 26);
    const rund4 = (x0, y0, x1, y1, r, zz) => { const pts = []; [[x1 - r, y0 + r, -PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2], [x0 + r, y0 + r, PI]].forEach(([mx, my, a0]) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * PI / 2; pts.push(P(mx + r * Math.cos(a), my + r * Math.sin(a), zz)); } }); c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
    c.save(); rund4(-45, -25, 45, 25, 8, 26); c.fillStyle = '#4f565e'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.2; c.stroke(); c.clip(); rund4(-45, -25, 45, 25, 8, 12); c.fillStyle = '#aab3bb'; c.fill(); c.restore(); }
  if (id === 'winkel') { quader(P, -60, -40, 0, 60, 40, 30); quader(P, -60, -40, 30, 0, 40, 70); }
  if (id === 'platte') { quader(P, -90, -50, 0, 90, 50, 16); const a = P(-50, 0, 16), b = P(50, 0, 16), r = 13 * s; c.save(); c.translate(0, 0); c.beginPath(); c.moveTo(a[0] - r * .7, a[1] - r * .4); c.lineTo(b[0] - r * .7, b[1] - r * .4); c.arc(b[0], b[1], r, -2.6, .55); c.lineTo(a[0] + r * .7, a[1] + r * .4); c.arc(a[0], a[1], r, .55, -2.6); c.closePath(); c.fillStyle = '#1e2227'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.stroke(); c.restore(); }
  c.restore(); };

// ---------------------------------------------------------------------------------------------
// Bauteile zum Antippen
// ---------------------------------------------------------------------------------------------
const TEILE_D = [
  { id: 'spindelstock', name: 'Spindelstock', box: () => [20, 958, 502, 1318], an: [150, 1250], lab: [70, 80, 'center'], text: 'Enthält die Hauptspindel mit ihren Lagern und das Zahnradgetriebe. Mit den Wählhebeln stellt man die Drehzahl in Stufen ein (hier 63 bis 2 000 /min). Angetrieben wird über Keilriemen vom Drehstrommotor im Unterbau.' },
  { id: 'futter', name: 'Dreibackenfutter', box: () => [500, 1030, 640, 1250], an: [545, 1052], lab: [150, 108, 'center'], text: 'Spannt das Werkstück. Dreht man mit dem Futterschlüssel, laufen alle drei Backen gleichzeitig zur Mitte: Runde Werkstücke sitzen sofort mittig. Nach dem Spannen den Futterschlüssel sofort abziehen!' },
  { id: 'haube', name: 'Futterschutz', box: () => [470, 1250, 670, 1480], an: [640, 1290], lab: [230, 80, 'center'], text: 'Durchsichtige Schutzhaube über dem Futter. Sie hält Späne und Kühlschmierstoff zurück. Ein Sicherheitsschalter verhindert, dass die Spindel bei offener Haube anläuft.' },
  { id: 'werkstueck', name: 'Werkstück', box: () => [620, 1110, 780, 1170], an: [752, 1150], lab: [320, 108, 'center'], text: 'Rundstahl Ø 40 mm aus Baustahl. Das Werkstück dreht sich – das ist beim Drehen die Schnittbewegung.' },
  { id: 'stahlhalter', name: 'Stahlhalter mit Drehmeißel', box: o => [o.xs - 4, 1078, o.xs + 110, 1240], an: o => [o.xs + 70, 1170], lab: [420, 80, 'center'], text: 'Vierfach-Stahlhalter: Er hält bis zu vier Drehmeißel, die man durch Schwenken schnell wechselt. Die Schneide (hier eine Wendeschneidplatte aus Hartmetall) muss genau auf Mitte des Werkstücks stehen (Spitzenhöhe).' },
  { id: 'oberschlitten', name: 'Oberschlitten', box: o => [o.xs - 36, 1046, o.xs + 148, 1080], an: o => [o.xs + 130, 1063], lab: [500, 108, 'center'], text: 'Kleiner, schwenkbarer Schlitten ganz oben. Damit dreht man kurze Kegel, z. B. Fasen und Spitzen.' },
  { id: 'planschlitten', name: 'Planschlitten mit Handrad', box: o => [o.xs - 70, 945, o.xs + 182, 1046], an: o => [o.xs + 160, 1024], lab: [560, 136, 'center'], text: 'Bewegt das Werkzeug quer zur Drehachse (X-Richtung): zum Zustellen und zum Plandrehen. Am Skalenring liest man ab, wie weit zugestellt wird.' },
  { id: 'reitstock', name: 'Reitstock', box: () => [1260, 958, 1700, 1300], an: [1560, 1200], lab: [688, 190, 'left'], text: 'Steht rechts auf dem Bett und lässt sich verschieben. In der Pinole sitzt eine mitlaufende Körnerspitze, die lange Werkstücke abstützt, oder ein Bohrfutter zum Bohren.' },
  { id: 'bett', name: 'Maschinenbett', box: () => [520, 722, 1880, 962], an: [1720, 940], lab: [688, 296, 'left'], text: 'Schwerer Körper aus Grauguss mit gehärteten, geschliffenen Führungen. Darauf gleiten Bettschlitten und Reitstock. Das Bett muss sehr steif sein, damit nichts schwingt.' },
  { id: 'schlosskasten', name: 'Bettschlitten mit Handrad', box: o => [o.xs - 116, 640, o.xs + 206, 945], an: o => [o.xs - 60, 660], lab: [290, 690, 'center'], text: 'Der Bettschlitten (Support) gleitet längs auf dem Bett (Z-Richtung). Vorn hängt der Schlosskasten: Mit dem großen Handrad fährt man den Schlitten von Hand (Ritzel und Zahnstange). Hebel schalten den selbsttätigen Vorschub ein.' },
  { id: 'schalthebel', name: 'Schalthebel', box: o => [o.xs + 220, 740, o.xs + 330, 930], an: o => [o.xs + 236, 770], lab: [470, 420, 'left'], text: 'Sitzt auf der Schaltstange und schaltet die Spindel vom Schlitten aus: nach oben Rechtslauf, Mitte Halt, nach unten Linkslauf.' },
  { id: 'zugspindel', name: 'Zugspindel', box: () => [1200, 793, 1830, 819], an: [1700, 806], lab: [688, 368, 'left'], text: 'Glatte Welle mit Längsnut. Sie treibt den selbsttätigen Vorschub zum Längs- und Plandrehen an (z. B. 0,2 mm je Umdrehung).' },
  { id: 'leitspindel', name: 'Leitspindel', box: () => [1200, 840, 1830, 872], an: [1760, 856], lab: [688, 338, 'left'], text: 'Spindel mit Trapezgewinde, nur zum Gewindeschneiden. Die Schlossmutter umschließt sie; je Umdrehung des Werkstücks wandert der Schlitten genau um die Gewindesteigung weiter.' },
  { id: 'vorschubgetriebe', name: 'Vorschubgetriebe', box: () => [20, 722, 520, 958], an: [180, 760], lab: [70, 690, 'center'], text: 'Hier stellt man mit Hebeln den Vorschub und die Gewindesteigung ein. Die Tabelle zeigt die Stellungen.' },
  { id: 'notaus', name: 'Not-Aus', box: () => [376, 1016, 464, 1104], an: [420, 1060], lab: [190, 712, 'center'], text: 'Roter Pilztaster auf gelbem Grund. Ein Schlag darauf stoppt die Maschine sofort. Danach muss man ihn durch Drehen entriegeln. (Antippen drückt ihn.)' },
  { id: 'unterbau', name: 'Unterbau mit Motor', box: () => [20, 30, 520, 722], an: [300, 420], lab: [90, 740, 'center'], text: 'Im linken Unterbau sitzen der Drehstrommotor (etwa 4 kW) und die elektrische Ausrüstung mit dem Hauptschalter (gelb-rot).' },
  { id: 'wanne', name: 'Spänewanne', box: () => [500, 518, 1590, 640], an: [1300, 545], lab: [688, 455, 'left'], text: 'Fängt Späne und Kühlschmierstoff auf. Späne nie mit der Hand entfernen: nur mit Spänehaken oder Handfeger und nur bei Stillstand.' }];
const TEILE_F = [
  { id: 'motor', name: 'Motor', box: () => [-130, 1800, 130, 2090], an: [100, 1950], lab: [590, 110, 'left'], text: 'Drehstrommotor (etwa 2 kW). Über Keilriemen und Getriebe im Fräskopf treibt er die Frässpindel an.' },
  { id: 'fraeskopf', name: 'Fräskopf', box: () => [-212, 1330, 212, 1810], an: [140, 1600], lab: [590, 190, 'left'], text: 'Enthält Frässpindel, Riementrieb und Drehzahlwahl. Der Kopf lässt sich schwenken. Oben links: Schaltkasten mit Not-Aus.' },
  { id: 'notaus', name: 'Not-Aus', box: () => [-200, 1700, -122, 1800], an: [-161, 1750], lab: [14, 150, 'left'], text: 'Roter Pilztaster: stoppt Spindel und Vorschub sofort. Danach durch Drehen entriegeln. (Antippen drückt ihn.)' },
  { id: 'ausleger', name: 'Ausleger', box: () => [-205, 1610, 205, 1690], an: [-170, 1660], lab: [14, 200, 'left'], text: 'Der Ausleger (Stößel) liegt oben auf dem Ständer. Er lässt sich nach vorn schieben und drehen – so erreicht der Fräskopf jede Stelle des Tisches.' },
  { id: 'pinole', name: 'Pinole mit Pinolenhebel', box: () => [-80, 1128, 240, 1470], an: [184, 1450], lab: [590, 250, 'left'], text: 'Die Pinole führt die Frässpindel. Mit dem Dreisternhebel fährt man sie zum Bohren nach unten; der Tiefenanschlag begrenzt die Bohrtiefe.' },
  { id: 'fraeser', name: 'Schaftfräser', box: () => [-14, 1060, 14, 1130], an: [-6, 1085], lab: [14, 330, 'left'], text: 'Schaftfräser Ø 12 mm aus Schnellarbeitsstahl (HSS) mit vier Schneiden, im Spannzangenfutter gespannt. Er dreht sich – beim Fräsen ist das die Schnittbewegung.' },
  { id: 'schutz', name: 'Fräserschutz', box: () => [-92, 1062, 92, 1246], an: [80, 1200], lab: [590, 350, 'left'], text: 'Durchsichtiger Schutzschirm um den Fräser: Er hält fliegende Späne zurück. Trotzdem immer Schutzbrille tragen.' },
  { id: 'anzeige', name: 'Positionsanzeige', box: () => [320, 1360, 520, 1560], an: [500, 1400], lab: [590, 300, 'left'], text: 'Digitale Anzeige der Tischstellung in X, Y und Z (in mm). Z zeigt den Abstand der Fräserspitze zur Oberseite des Werkstücks; negativ = so tief wird gefräst.' },
  { id: 'werkstueck', name: 'Werkstück', box: o => [o.tx - 50, o.T + 100, o.tx + 50, o.T + 135], an: o => [o.tx - 40, o.T + 125], lab: [14, 380, 'left'], text: 'Aluminiumblock 100 × 60 × 40 mm. Er ist im Schraubstock gespannt und bewegt sich mit dem Tisch – beim Fräsen ist das der Vorschub.' },
  { id: 'schraubstock', name: 'Maschinenschraubstock', box: o => [o.tx - 132, o.T, o.tx + 132, o.T + 100], an: o => [o.tx + 100, o.T + 50], lab: [590, 420, 'left'], text: 'Spannt das Werkstück fest auf dem Tisch. Bewegliche Backe vorn, feste Backe hinten; gespannt wird mit dem Hebel an der Schraubstockspindel.' },
  { id: 'tisch', name: 'Tisch mit Handrädern X', box: o => [o.tx - 700, o.k0 + 426, o.tx + 700, o.k0 + 516], an: o => [o.tx - 560, o.k0 + 440], lab: [14, 510, 'left'], text: 'Der Maschinentisch hat T-Nuten zum Aufspannen. Mit den Handrädern an den Tischenden fährt er nach links und rechts (X-Achse). 1 Umdrehung = 5 mm, der Skalenring hat 100 Teilstriche (je 0,05 mm).' },
  { id: 'querschlitten', name: 'Querschlitten mit Handrad Y', box: o => [-292, o.k0 + 264, 292, o.k0 + 426], an: o => [60, o.k0 + 360], lab: [590, 500, 'left'], text: 'Trägt den Tisch und bewegt ihn nach vorn und hinten (Y-Achse). Das Handrad sitzt vorn in der Mitte.' },
  { id: 'konsole', name: 'Konsole mit Kurbel Z', box: o => [-272, o.k0 - 190, 272, o.k0 + 300], an: o => [-196, o.k0 + 238], lab: [14, 570, 'left'], text: 'Die Konsole trägt Querschlitten und Tisch und gleitet am Ständer auf und ab (Z-Achse). Mit der Kurbel hebt man das Werkstück zum Fräser – so stellt man die Frästiefe ein.' },
  { id: 'staender', name: 'Ständer', box: () => [-240, 120, 240, 1610], an: [200, 1300], lab: [590, 620, 'left'], text: 'Kastenförmiger Ständer aus Grauguss. Vorn hat er senkrechte Führungen für die Konsole. Er macht die Maschine steif.' },
  { id: 'fuss', name: 'Maschinenfuß', box: () => [-350, 0, 350, 120], an: [-250, 60], lab: [14, 720, 'left'], text: 'Schwerer Fuß, oft mit Behälter für Kühlschmierstoff. Die Maschine wird mit dem Boden verschraubt.' }];

// Fehlerbild für die Sicherheitsseite
const FEHLER = [
  { id: 'brille', name: 'Keine Schutzbrille', text: 'Späne fliegen mit hoher Geschwindigkeit: An Dreh- und Fräsmaschinen immer Schutzbrille tragen.' },
  { id: 'haare', name: 'Lange Haare offen', text: 'Offene lange Haare kann die drehende Spindel erfassen und aufwickeln – lebensgefährlich! Haare zusammenbinden, Haarnetz oder Mütze.' },
  { id: 'hand', name: 'Handschuhe und Hand in den Spänen', text: 'Handschuhe werden von drehenden Teilen erfasst und reißen die Hand mit. An Dreh- und Fräsmaschinen keine Handschuhe! Späne nie mit der Hand entfernen – nur Spänehaken oder Handfeger bei Stillstand.' },
  { id: 'kleidung', name: 'Weite Kleidung mit Kordeln', text: 'Weite Ärmel, Kordeln und Schals können sich um das Werkstück wickeln. Eng anliegende Arbeitskleidung tragen, Ärmel geschlossen, kein Schmuck.' },
  { id: 'schluessel', name: 'Futterschlüssel steckt', text: 'Läuft die Spindel mit steckendem Futterschlüssel an, wird er herausgeschleudert. Nach dem Spannen den Schlüssel sofort abziehen.' },
  { id: 'haube', name: 'Schutzhaube offen', text: 'Die Futterschutzhaube muss beim Drehen geschlossen sein. Ein Sicherheitsschalter darf nie überbrückt werden.' },
  { id: 'messschieber', name: 'Messschieber auf dem Bett', text: 'Werkzeuge und Messzeuge nie auf dem Maschinenbett ablegen: Der Schlitten kann sie erfassen. Gemessen wird nur bei Stillstand.' }];

// Schnittgeschwindigkeit: grobe Richtwerte in m/min (siehe Kopf)
const WERKSTOFFE = [
  { id: 'stahl', name: 'Baustahl (S235)', dHSS: 30, dHM: 150, fHSS: 25 },
  { id: 'alu', name: 'Aluminium', dHSS: 150, dHM: 400, fHSS: 100 },
  { id: 'messing', name: 'Messing', dHSS: 60, dHM: 200, fHSS: 50 },
  { id: 'kunst', name: 'Kunststoff (POM)', dHSS: 100, dHM: 300, fHSS: 100 }];
const nVon = (vc, d) => vc * 1000 / (PI * d);
const stufe = (n, liste) => liste.filter(s => s <= n * 1.0001).pop() || liste[0];
const zahl = n => Math.round(n).toLocaleString('de-DE').replace(/\./g, ' ');

// ---------------------------------------------------------------------------------------------
L.versuch({ id: 'werkzeugmaschinen', fach: 'technik', bereich: 'Maschinen & Werkzeuge', icon: '🛠️', titel: 'Drehmaschine und Fräsmaschine', jg: '7–10',
  stichworte: 'Drehmaschine Drehbank Fräsmaschine Fräsen Drehen Längsdrehen Plandrehen Drehfutter Dreibackenfutter Reitstock Spindelstock Bettschlitten Support Planschlitten Oberschlitten Stahlhalter Drehmeißel Leitspindel Zugspindel Schaftfräser Schraubstock Konsole Handrad Kurbel Schnittgeschwindigkeit Drehzahl Vorschub Späne Not-Aus Schutzbrille Metallbearbeitung Werkstatt Zerspanen',
  kurz: 'Eine konventionelle Drehmaschine und eine Senkrecht-Fräsmaschine wie in der Werkstatt: Bauteile antippen, längs- und plandrehen, mit den Kurbeln X, Y und Z selbst eine Nut fräsen. Vergleichen, was sich dreht, Drehzahl aus der Schnittgeschwindigkeit berechnen, Sicherheitsfehler finden und Werkstücke zuordnen.',
  start(v) {
    const C = v.canvas(), cv = C.cv;
    let ansicht = 'dreh', t = 0, sel = null, beschr = true, geo = { u: 1, ox: 0, oy: 0 };
    // Drehen
    const D = { verfahren: 'laengs', n: 500, lauf: false, vorschub: false, notaus: false, haube: 0, haubeZiel: 0, xs: DM.x0L, xCut: DM.wEnd, rT: 22, stub: 0, wEnd: DM.wEnd, ph: 0, phL: 0, phH: 0, phP: 0, fertig: false, spaene: [], spaeneO: [], wanne: [] };
    const neuDreh = () => { Object.assign(D, { vorschub: false, xs: D.verfahren === 'laengs' ? DM.x0L : DM.wEnd - 2, xCut: DM.wEnd, rT: D.verfahren === 'laengs' ? DM.d1 / 2 : 23, stub: 0, wEnd: DM.wEnd, fertig: false, spaene: [], spaeneO: [] }); };
    neuDreh();
    // Fräsen
    const Fz = { X: -70, Y: 0, Zh: 20, ziel: { X: -70, Y: 0, Zh: 20 }, lauf: false, notaus: false, auto: false, schritt: 5, ph: 0, phX: 0, phY: 0, phZ: 0, mat: new Float32Array(FM.nx * FM.ny), matStand: 0, spaene: [], spaeneO: [], warn: '', warnT: 0 };
    // Vergleich, Rechnen, Sicherheit, Quiz
    let zeigeVergleich = false, werkstoff = 'stahl', rechVerf = 'dreh', schneid = 'HSS', dmm = 40, fehlerModus = true, phS = 0;
    const gefunden = new Set(), dSel = new Set(), fSel = new Set(), verfahrenGesehen = new Set(), rechnungen = new Set(); let tiefsteNut = 0, notausGesehen = false;
    let qNr = 0, qAntw = null, qPunkte = 0, qErgebnis = [];
    let boxen = [], knoepfe = [], fig = null;

    // ---------- Zustand ----------
    const spindelAn = an => { if (an) { if (D.notaus) { L.toast('Not-Aus ist gedrückt – erst entriegeln.', 2600); return; } if (D.haubeZiel > 0) { L.toast('Futterschutz offen – der Sicherheitsschalter verhindert den Anlauf.', 3000); return; } }
      D.lauf = an; if (!an) D.vorschub = false; };
    const vorschubAn = an => { if (an && !D.lauf) { L.toast('Erst die Spindel einschalten!', 2400); return; } if (an && D.fertig) { L.toast('Fertig gedreht – „Neues Werkstück“ wählen.', 2400); return; } D.vorschub = an; };
    const notausDreh = () => { D.notaus = !D.notaus; if (D.notaus) { D.lauf = false; D.vorschub = false; notausGesehen = true; } };
    const kannFraesen = () => Fz.lauf;
    const tiefeAn = (X, Y, Zh) => { const d = Zh - 30; if (d <= 0) return 0; return d; };
    const imWerkstueck = (X, Y) => Math.abs(X) < FM.wx / 2 + FM.rF && Math.abs(Y) < FM.wy / 2 + FM.rF;
    const schneide = () => { const d = Fz.Zh - 30; if (d <= 0) return false; let geschnitten = false; const r = FM.rF;
      for (let i = 0; i < FM.nx; i++) { const cx = -FM.wx / 2 + (i + .5) * FM.zel; if (Math.abs(cx - Fz.X) > r + 1) continue; for (let j = 0; j < FM.ny; j++) { const cy = -FM.wy / 2 + (j + .5) * FM.zel; if ((cx - Fz.X) ** 2 + (cy - Fz.Y) ** 2 <= r * r && Fz.mat[i * FM.ny + j] < d - .01) { Fz.mat[i * FM.ny + j] = d; geschnitten = true; } } }
      if (geschnitten) Fz.matStand++; return geschnitten; };
    const nutTiefe = () => { let best = 0; for (let i = 0; i < FM.nx; i++) { let m = 1e9; for (let j = 0; j < FM.ny; j++) m = Math.min(m, Fz.mat[i * FM.ny + j]); best = Math.max(best, m); } return best; };
    const fahre = (achse, delta) => { if (Fz.notaus) { L.toast('Not-Aus ist gedrückt.', 2000); return; } const z0 = Object.assign({}, Fz.ziel); z0[achse] += delta;
      const lim = { X: [-140, 140], Y: [-80, 80], Zh: [0, FM.zMax] }[achse]; z0[achse] = kl(z0[achse], lim[0], lim[1]);
      if (!Fz.lauf && z0.Zh > 30 && imWerkstueck(z0.X, z0.Y)) { Fz.warn = 'Halt! Der Fräser steht still. Erst die Spindel einschalten, dann ins Material fahren.'; Fz.warnT = 3.5; return; }
      Fz.ziel = z0; };
    const neuFraes = () => { Fz.mat.fill(0); Fz.matStand++; Fz.X = Fz.ziel.X = -70; Fz.Y = Fz.ziel.Y = 0; Fz.Zh = Fz.ziel.Zh = 20; Fz.auto = false; Fz.spaene = []; Fz.spaeneO = []; };

    v.zeiger(cv, { down: p => { const x = (p.x - geo.ox) / geo.u, y = (p.y - geo.oy) / geo.u;
      const kn = knoepfe.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (kn) { kn.fn(); zeigeReg(); v.aktualisiere(); return; }
      const tr = boxen.slice().reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (ansicht === 'sicher') { if (tr && fehlerModus) { gefunden.add(tr.id); sel = tr.id; } v.aktualisiere(); return; }
      if (ansicht === 'dreh' || ansicht === 'fraes') { sel = tr ? tr.id : null; if (tr) (ansicht === 'dreh' ? dSel : fSel).add(tr.id);
        if (tr && tr.id === 'notaus') { if (ansicht === 'dreh') notausDreh(); else { Fz.notaus = !Fz.notaus; if (Fz.notaus) { Fz.lauf = false; Fz.auto = false; notausGesehen = true; } } zeigeReg(); }
        if (tr && tr.id === 'haube' && ansicht === 'dreh') { D.haubeZiel = D.haubeZiel ? 0 : 1; if (D.haubeZiel && D.lauf) { D.lauf = false; D.vorschub = false; L.toast('Haube geöffnet: Der Sicherheitsschalter stoppt die Spindel.', 3000); } zeigeReg(); } }
      v.aktualisiere(); } });

    // ---------- Hauptschleife ----------
    v.loop(dt => {
      t += dt; const W = C.w, Hh = C.h, dpr = cv.width / Math.max(1, W); c = C.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // --- Drehen: Bewegung
      const wD = TAU * (.25 + .18 * Math.log2(D.n / 63)), aktivD = D.lauf || ansicht === 'sicher'; if (D.lauf) D.ph -= wD * dt; if (ansicht === 'sicher') phS -= TAU * .9 * dt;
      D.haube += (D.haubeZiel - D.haube) * Math.min(1, dt * 5);
      if (D.lauf && D.vorschub && !D.fertig) { const zr = 6, f = D.verfahren === 'laengs' ? .2 : .1, vf = f * D.n / 60 * zr; D.phL += dt * 6;
        if (D.verfahren === 'laengs') { D.xs -= vf * dt; D.phH = -D.xs / 20 * TAU; if (D.xs < DM.wEnd) D.xCut = Math.min(D.xCut, D.xs); if (D.xs <= DM.x1L) { D.xs = DM.x1L; D.vorschub = false; D.fertig = true; verfahrenGesehen.add('laengs'); zeigeReg(); } }
        else { D.rT -= vf * dt; D.phP = D.rT / 4 * TAU; D.wEnd = DM.wEnd - 2; D.stub = Math.max(0, D.rT); if (D.rT <= 0) { D.rT = 0; D.stub = 0; D.vorschub = false; D.fertig = true; verfahrenGesehen.add('plan'); zeigeReg(); } }
        const imMat = D.verfahren === 'laengs' ? D.xs < DM.wEnd : D.rT < DM.D0 / 2;
        if (imMat && Math.random() < dt * 9) D.spaene.push({ x: D.xs + 8, y: DM.A - 4, vx: 20 + Math.random() * 60, vy: 40 + Math.random() * 80, a: Math.random() * 6, va: (Math.random() - .5) * 6, s: 24 + Math.random() * 18, f: SPANFARBE[Math.floor(Math.random() * 3)] });
        if (imMat && Math.random() < dt * 14) D.spaeneO.push({ t: 0, a: Math.random() * 6, s: 16 + Math.random() * 10, f: SPANFARBE[Math.floor(Math.random() * 3)], vx: (D.verfahren === 'laengs' ? 40 : 30) + Math.random() * 40, vy: 30 + Math.random() * 50 }); }
      for (const q of D.spaene) { q.vy -= 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y < 968) { q.y = 962 + Math.random() * 8; q.ruht = true; D.wanne.push(q); } }
      D.spaene = D.spaene.filter(q => !q.ruht); if (D.wanne.length > 70) D.wanne.splice(0, D.wanne.length - 70);
      for (const q of D.spaeneO) { q.t += dt; } D.spaeneO = D.spaeneO.filter(q => q.t < 1.1);
      // --- Fräsen: Bewegung zu den Zielwerten (Handrad 1 Umdrehung = 5 mm)
      if (Fz.lauf) Fz.ph += TAU * 1.6 * dt;
      if (Fz.auto && Fz.lauf) { Fz.ziel.X = kl(Fz.ziel.X + 8 * dt, -140, 140); if (Fz.ziel.X >= 140) Fz.auto = false; }
      const vmax = Fz.auto ? 8 : 30; let schnitt = false;
      for (const a of ['X', 'Y', 'Zh']) { const d = Fz.ziel[a] - Fz[a]; if (Math.abs(d) < 1e-3) continue; const step = Math.sign(d) * Math.min(Math.abs(d), vmax * dt);
        const n = Math.max(1, Math.ceil(Math.abs(step) / .8)); for (let i = 0; i < n; i++) { Fz[a] += step / n; if (Fz.lauf && schneide()) schnitt = true; }
        if (a === 'X') Fz.phX += step / 5 * TAU; if (a === 'Y') Fz.phY += step / 5 * TAU; if (a === 'Zh') Fz.phZ += step / 2.5 * TAU; }
      if (Fz.lauf && schneide()) schnitt = true; tiefsteNut = Math.max(tiefsteNut, nutTiefe());
      if (schnitt) { if (Math.random() < dt * 30) Fz.spaene.push({ x: (Math.random() - .5) * 20, y: FM.CT + 4, vx: (Math.random() - .5) * 300, vy: 60 + Math.random() * 120, a: Math.random() * 6, va: (Math.random() - .5) * 8, s: 12 + Math.random() * 8, f: SPANFARBE[Math.floor(Math.random() * 4)], t: 0 });
        if (Math.random() < dt * 30) { const a = Math.random() * TAU; Fz.spaeneO.push({ t: 0, a, s: 10 + Math.random() * 6, f: SPANFARBE[Math.floor(Math.random() * 4)], vx: Math.cos(a + 1.2) * 120, vy: Math.sin(a + 1.2) * 120, r: FM.rF }); } }
      for (const q of Fz.spaene) { q.t += dt; q.vy -= 700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; } Fz.spaene = Fz.spaene.filter(q => q.t < 1.4 && q.y > 900);
      for (const q of Fz.spaeneO) q.t += dt; Fz.spaeneO = Fz.spaeneO.filter(q => q.t < .7); if (Fz.warnT > 0) Fz.warnT -= dt;
      // --- Zeichnen
      c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'tec' });
      const u = Math.min(W / 1250, Hh / 770), ox = (W - 1250 * u) / 2, oy = (Hh - 770 * u) / 2; geo = { u, ox, oy }; const k = kl(1 / u, 1, 1.25) / M.schriftFaktor();
      c.save(); c.translate(ox, oy); c.scale(u, u); boxen = []; knoepfe = [];
      if (ansicht === 'dreh') zeichneDreh(k); else if (ansicht === 'fraes') zeichneFraes(k); else if (ansicht === 'vergleich') zeichneVergleich(k); else if (ansicht === 'rechnen') zeichneRechnen(k); else if (ansicht === 'sicher') zeichneSicher(k); else zeichneQuiz(k);
      c.restore();
    });
    // Maschine in mm zeichnen: (mx | fy) = Bühnenpunkt des Bodens bei x = 0, s = px je mm
    const imMass = (mx, fy, s, fn) => { c.save(); c.translate(mx, fy); c.scale(s, s); PX = 1 / s; fn(); c.restore(); };
    const nachB = (mx, fy, s) => (x, y) => [mx + x * s, fy - y * s];
    const beschrifte = (liste, o, mx, fy, s, aktiv, k) => { const P = nachB(mx, fy, s);
      for (const q of liste) { const b = q.box(o), [x0, y0] = P(b[0], b[3]), [x1, y1] = P(b[2], b[1]); boxen.push({ id: q.id, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); }
      if (beschr) for (const q of liste) { const an = typeof q.an === 'function' ? q.an(o) : q.an, [ax, ay] = P(an[0], an[1]); const b = M.beschriftung(c, q.name, ax, ay, q.lab[0], q.lab[1], { al: q.lab[2], aktiv: aktiv === q.id, k, leicht: true }); boxen.push({ id: q.id, x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }); }
      const s0 = liste.find(q => q.id === aktiv); if (s0) { const b = s0.box(o), [x0, y0] = P(b[0], b[3]), [x1, y1] = P(b[2], b[1]); M.markiere(c, x0, y0, x1 - x0, y1 - y0); } };
    const infoKarte = (liste, x, y, w, k, leer) => { const q = liste.find(e => e.id === sel); return q ? M.karte(c, x, y, w, null, { titel: q.name, text: q.text, aktiv: true, k }) : M.karte(c, x, y, w, null, { titel: 'Bauteile', text: leer, k }); };

    // ---------- Ansicht Drehmaschine ----------
    const zeichneDreh = k => { const mx = 20, fy = 646, s = .35;
      const o = { ph: D.ph, xs: D.xs, haube: D.haube, notaus: D.notaus, lauf: D.lauf, phL: D.vorschub ? D.phL : 0, phH: D.phH, phP: D.phP, phR: 0, wst: { D: DM.D0, d: DM.d1, xCut: D.xCut, wEnd: D.wEnd, dE: D.xCut < D.wEnd ? DM.d1 : DM.D0 }, spaene: D.spaene, wanne: D.wanne };
      imMass(mx, fy, s, () => maleDreh(o));
      beschrifte(TEILE_D, { xs: D.xs }, mx, fy, s, sel, k);
      const st = { ph: D.ph, D: DM.D0, d: DM.d1, xCut: D.xCut, wEnd: D.wEnd, stub: D.stub, xs: D.verfahren === 'laengs' ? D.xs : DM.wEnd - 2, rT: D.verfahren === 'laengs' ? DM.d1 / 2 : D.rT, verfahren: D.verfahren, lauf: D.lauf, spaeneO: [] };
      const bx = 790, by = 16, bw = 446, bh = 290, sc = bw / 275, tx = bx + (st.xs - 540) * sc, ty = by + bh * .45 + st.rT * sc;
      st.spaeneO = D.spaeneO.map(q => ({ x: tx + 10 + q.vx * q.t, y: ty + 8 + q.vy * q.t + 120 * q.t * q.t, s: q.s, a: q.a + q.t * 5, f: q.f }));
      draufsichtDreh(bx, by, bw, bh, st, k);
      const K = infoKarte(TEILE_D, bx, by + bh + 12, bw, k, 'Tippe ein Bauteil der Drehmaschine an – die Erklärung erscheint hier. ' + dSel.size + ' von ' + TEILE_D.length + ' angesehen.');
      // Prozessdaten
      const d = D.verfahren === 'laengs' ? DM.D0 : DM.D0, vc = PI * d * D.n / 1000, f = D.verfahren === 'laengs' ? .2 : .1;
      const K2 = M.karte(c, bx, K.y + K.h + 12, bw, 136 * k, { titel: D.verfahren === 'laengs' ? 'Längsdrehen: Ø 40 → Ø 36 mm' : 'Plandrehen: Stirnfläche 2 mm abnehmen', k, farbe: 'tec' });
      const zl = [['Drehzahl n', zahl(D.n) + ' /min'], ['Vorschub f', z(f, 1) + ' mm je Umdrehung'], ['Schnitttiefe a_p', '2 mm'], ['Schnittgeschwindigkeit v_c = π · d · n', '≈ ' + zahl(vc) + ' m/min']];
      let yy = K2.iy + 2; zl.forEach(([a, b]) => { M.text(c, a, K2.ix, yy, { k }); M.text(c, b, K2.x + K2.w - 14, yy, { k, al: 'right', stufe: 'status' }); yy += 21 * k; });
      M.status(c, D.notaus ? 'NOT-AUS gedrückt – Maschine steht' : D.lauf ? (D.vorschub ? (D.verfahren === 'laengs' ? 'Längsdrehen läuft' : 'Plandrehen läuft') : 'Spindel dreht – Vorschub aus') : D.fertig ? 'Fertig – Spindel steht' : 'Spindel steht',
        D.lauf ? 'Drehung im Bild verlangsamt, Vorschub im Zeitraffer (6-fach)' : 'Bauteile antippen · Spindel und Vorschub rechts einschalten', { k }); };

    // ---------- Ansicht Fräsmaschine ----------
    const zeichneFraes = k => { const mx = 330, fy = 752, s = .33; let g = null;
      imMass(mx, fy, s, () => { g = maleFraes({ X: Fz.X, Y: Fz.Y, Zh: Fz.Zh, ph: Fz.ph, notaus: Fz.notaus, mat: Fz.mat, phX: Fz.phX, phY: Fz.phY, phZ: Fz.phZ, spaene: Fz.spaene.map(q => ({ x: q.x + 0, y: q.y, s: q.s, a: q.a, f: q.f })) }); });
      beschrifte(TEILE_F, g, mx, fy, s, sel, k);
      const bx = 790, by = 16, bw = 446, bh = 300, cx = bx + bw / 2, cy = by + bh / 2 + 10;
      draufsichtFraes(bx, by, bw, bh, { X: Fz.X, Y: Fz.Y, ph: Fz.ph, mat: Fz.mat, matStand: Fz.matStand, spaeneO: Fz.spaeneO.map(q => ({ x: cx + Math.cos(q.a) * q.r * 1.5 + q.vx * q.t, y: cy + Math.sin(q.a) * q.r * 1.5 + q.vy * q.t, s: q.s, a: q.a + q.t * 9, f: q.f })) }, k);
      const K = infoKarte(TEILE_F, bx, by + bh + 12, bw, k, 'Tippe ein Bauteil der Fräsmaschine an. Mit den Kurbeln (rechts: X, Y, Z) bewegst du den Tisch. Aufgabe: Fräse eine Nut quer über das Werkstück, 5 mm tief.');
      const tiefe = Math.max(0, Fz.Zh - 30), K2 = M.karte(c, bx, K.y + K.h + 12, bw, 136 * k, { titel: 'Positionsanzeige', k, farbe: 'tec' });
      let yy = K2.iy + 2; [['X (Tisch links/rechts)', z(Fz.X, 2) + ' mm'], ['Y (Tisch vor/zurück)', z(Fz.Y, 2) + ' mm'], ['Z (Fräserspitze über Werkstück)', z(30 - Fz.Zh, 2) + ' mm'], ['tiefste Nut quer durch', z(nutTiefe(), 1) + ' mm']].forEach(([a, b]) => { M.text(c, a, K2.ix, yy, { k }); M.text(c, b, K2.x + K2.w - 14, yy, { k, al: 'right', stufe: 'status' }); yy += 21 * k; });
      M.status(c, Fz.notaus ? 'NOT-AUS gedrückt – Maschine steht' : Fz.lauf ? (tiefe > 0 && imWerkstueck(Fz.X, Fz.Y) ? 'Fräser schneidet ' + z(tiefe, 1) + ' mm tief' : 'Spindel dreht') : 'Spindel steht', 'Kurbeln: 1 Umdrehung = 5 mm · Drehung im Bild verlangsamt', { k });
      if (Fz.warnT > 0) { const K3 = M.karte(c, 180, 330, 420, null, { titel: '⚠ Achtung', text: Fz.warn, farbe: 'warn', k }); } };

    // ---------- Ansicht Vergleich ----------
    const zeichneVergleich = k => { nahDrehen(16, 60, 600, 440, D.ph * 0 + t * -2.2, t, zeigeVergleich, k); nahFraesen(634, 60, 600, 440, t * 3.2, t, zeigeVergleich, k);
      const q = [['Was dreht sich beim Drehen?', 'Was bewegt sich geradlinig?'], ['Was dreht sich beim Fräsen?', 'Was bewegt sich geradlinig?']];
      M.karte(c, 16, 516, 600, null, { titel: 'Beobachte beim Drehen', text: zeigeVergleich ? 'Das Werkstück dreht sich (Schnittbewegung). Der Drehmeißel steht und wird nur geradlinig verschoben (Vorschub). Er hat eine Schneide.' : q[0].join(' ') + ' Welches Werkzeug hat wie viele Schneiden?', k, farbe: 'tec' });
      M.karte(c, 634, 516, 600, null, { titel: 'Beobachte beim Fräsen', text: zeigeVergleich ? 'Der Fräser dreht sich (Schnittbewegung). Das Werkstück wird mit dem Tisch geradlinig verschoben (Vorschub). Der Fräser hat mehrere Schneiden (hier vier).' : q[1].join(' ') + ' Zähle die Schneiden des Fräsers.', k, farbe: 'tec' });
      M.status(c, 'Drehen und Fräsen im Vergleich (stark verlangsamt)', zeigeVergleich ? 'Rot: Schnittbewegung · Blau: Vorschubbewegung' : 'Beobachte genau, dann „Pfeile und Lösung zeigen“ antippen.', { k }); };

    // ---------- Ansicht Rechnen ----------
    const zeichneRechnen = k => { const fs = FARBE_SCHNITT();
      const K = M.karte(c, 16, 60, 600, 300, { titel: 'Richtwerte Schnittgeschwindigkeit v_c in m/min', k, farbe: 'tec' }); let y = K.iy + 6;
      const sp = [K.ix, K.ix + 210, K.ix + 320, K.ix + 440]; M.text(c, 'Werkstoff', sp[0], y, { k, stufe: 'leicht' }); M.text(c, 'Drehen HSS', sp[1], y, { k, stufe: 'leicht' }); M.text(c, 'Drehen HM', sp[2], y, { k, stufe: 'leicht' }); M.text(c, 'Fräsen HSS', sp[3], y, { k, stufe: 'leicht' }); y += 10;
      c.fillStyle = M.farbe('line'); c.fillRect(K.ix, y, K.ib, 1); y += 24;
      WERKSTOFFE.forEach(w => { const akt = w.id === werkstoff; if (akt) { c.fillStyle = M.alpha(M.fach(), .16); c.fillRect(K.ix - 6, y - 17, K.ib + 12, 26); }
        M.text(c, w.name, sp[0], y, { k, stufe: akt ? 'status' : 'text' }); M.text(c, String(w.dHSS), sp[1] + 40, y, { k, al: 'right' }); M.text(c, String(w.dHM), sp[2] + 40, y, { k, al: 'right' }); M.text(c, String(w.fHSS), sp[3] + 40, y, { k, al: 'right' }); y += 30; });
      c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; M.umbruch(c, 'HSS = Schnellarbeitsstahl, HM = Hartmetall. Grobe Richtwerte; genaue Werte stehen im Tabellenbuch und beim Werkzeughersteller.', K.ix, y + 4, K.ib, 18);
      // Bild: Umfang π · d
      M.bildfeld(c, 16, 374, 600, 380, () => { const cx = 200, cy = 572, r = 120, ph = -t * 1.2, g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#eef1f4'); g.addColorStop(1, '#8d969f');
        c.fillStyle = M.hd('#e8edf2', '#1e242c'); c.fillRect(16, 372, 600, 380); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = 'rgba(40,46,54,.18)'; c.lineWidth = 1; for (let rr = 12; rr < r; rr += 5) { c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.stroke(); } /* Drehriefen auf der Stirnfläche */
        c.beginPath(); c.arc(cx, cy, 8, 0, TAU); c.fillStyle = '#2a3038'; c.fill(); c.strokeStyle = M.hd('#1e293b', '#e2e8f0'); c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx + r, cy); c.stroke(); c.setLineDash([]);
        M.text(c, 'd', cx + 30, cy - 8, { stufe: 'titel', k, halo: true });
        const px = cx + r * Math.cos(ph), py = cy + r * Math.sin(ph); c.beginPath(); c.arc(px, py, 7, 0, TAU); c.fillStyle = fs; c.fill(); bogenPfeil(cx, cy, r + 18, r + 18, ph + .2, ph + 1.3, fs, 4);
        c.font = M.schrift('text', k); c.fillStyle = M.farbe('text'); c.textAlign = 'left'; const yb = M.umbruch(c, 'Ein Punkt am Umfang legt je Umdrehung den Weg π · d zurück. Bei n Umdrehungen je Minute ist das die Schnittgeschwindigkeit:', 350, 440, 250, 20);
        M.text(c, 'v_c = π · d · n', 350, yb + 40, { k, stufe: 'zahl' }); c.font = M.schrift('erklaerung', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; M.umbruch(c, 'umgestellt: n = v_c · 1000 / (π · d)\n(d in mm, v_c in m/min, n in 1/min)', 350, yb + 84, 250, 20); }, { titel: 'Schnittgeschwindigkeit', k });
      // Rechner
      const w = WERKSTOFFE.find(q => q.id === werkstoff), vc = rechVerf === 'fraes' ? w.fHSS : schneid === 'HM' ? w.dHM : w.dHSS, n = nVon(vc, dmm), stufen = rechVerf === 'fraes' ? FRAESZAHL : DREHZAHL, ns = stufe(n, stufen);
      const R = M.karte(c, 634, 60, 600, 340, { titel: 'Drehzahl berechnen', text: (rechVerf === 'fraes' ? 'Fräsen mit HSS-Schaftfräser' : 'Drehen mit ' + (schneid === 'HM' ? 'Hartmetall' : 'HSS')) + ' · ' + w.name + ' · ' + (rechVerf === 'fraes' ? 'Fräser-Ø' : 'Werkstück-Ø') + ' d = ' + dmm + ' mm', k, farbe: 'tec' });
      let y2 = R.iy + 18; const zeile = (a, b, st2) => { M.text(c, a, R.ix, y2, { k, stufe: st2 || 'text' }); if (b) M.text(c, b, R.x + R.w - 14, y2, { k, al: 'right', stufe: 'status' }); y2 += 30 * k; };
      zeile('1. Richtwert aus der Tabelle', 'v_c = ' + vc + ' m/min'); zeile('2. Formel', 'n = v_c · 1000 / (π · d)'); zeile('3. Einsetzen', 'n = ' + vc + ' · 1000 / (π · ' + dmm + ')'); zeile('4. Ergebnis', 'n ≈ ' + zahl(n) + ' /min');
      zeile('5. An der Maschine einstellen:', 'nächstkleinere Stufe ' + zahl(ns) + ' /min');
      c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; y2 = M.umbruch(c, 'Man nimmt die nächstkleinere Drehzahlstufe, damit die Schneide nicht zu heiß wird. Drehzahlstufen der Maschine: ' + stufen.map(zahl).join(' · ') + ' /min.', R.ix, y2, R.ib, 18);
      const R2 = M.karte(c, 634, R.y + R.h + 14, 600, null, { titel: 'Erkenntnis selbst finden', text: 'Stelle denselben Werkstoff mit d = 10 mm und mit d = 100 mm ein. Wie ändert sich die Drehzahl? Vergleiche auch Stahl und Aluminium.', k });
      M.status(c, 'Schnittgeschwindigkeit und Drehzahl', 'Werkstoff, Verfahren und Durchmesser rechts wählen', { k }); };

    // ---------- Ansicht Sicherheit (Fehler finden) ----------
    const zeichneSicher = k => { const mx = 26, fy = 700, s = .335, P = nachB(mx, fy, s), f = fehlerModus;
      const xs = 760, wanne = [], sp = [];
      if (f) for (let i = 0; i < 10; i++) wanne.push({ x: 640 + i * 9, y: 1080 + (i % 3) * 20, s: 30, a: i, f: SPANFARBE[i % 3] }); /* Späne am Futter */
      imMass(mx, fy, s, () => maleDreh({ ph: phS, xs, haube: f ? 1 : 0, notaus: false, lauf: true, phL: 0, phH: 0, phP: 0, schluessel: f, messschieber: f, wst: { D: 40, d: 36, xCut: 720, wEnd: 772, dE: 36 }, spaene: sp, wanne }));
      // Person (über die gemeinsame Figur), Blick nach links zum Futter
      const [px, py] = P(1080, 0), fs = s * 100, hand = f ? P(690, 1120) : P(xs + 56 - 76 + 58, 812 + 20), hand2 = f ? P(900, 990) : P(1040, 900);
      fig = M.figur(c, px, py, fs, { blick: -1, haare: f ? 'lang' : 'dutt', haarFarbe: f ? 'blond' : 'dunkelbraun', brille: f ? false : '#f59e0b', handschuh: f ? '#c9a15a' : null, kleidung: f ? 'hoodie' : 'hemd', aermel: 'lang', farbe: f ? '#b04a6a' : '#2b4a7a', hose: '#2f3a4c', schuh: '#2a2d33', sohle: '#1a1b1e', armV: hand, armH: hand2, handV: f ? 'offen' : 'griff', licht: L.dunkel() ? .88 : 1, haut: 'hell' });
      if (f) { const kx = fig.kopf[0], ky = fig.kopf[1], r = fig.kopfR;
        boxen.push({ id: 'hand', x: fig.handV[0] - 34, y: fig.handV[1] - 34, w: 68, h: 68 }, { id: 'brille', x: kx - r * 1.3, y: ky - r * .8, w: r * 1.5, h: r * 1.2 }, { id: 'haare', x: kx + r * .2, y: ky - r * 1.2, w: r * 1.5, h: r * 4.2 },
          { id: 'kleidung', x: kx - r * 2.2, y: ky + r * 1.6, w: r * 4, h: r * 5 }); const b = (x0, y0, x1, y1, id) => { const [a, bb] = P(x0, y1), [cc, d] = P(x1, y0); boxen.push({ id, x: a, y: bb, w: cc - a, h: d - bb }); };
        b(450, 1240, 640, 1450, 'schluessel'); b(470, 1330, 680, 1560, 'haube'); b(1140, 955, 1400, 1020, 'messschieber');
        for (const id of gefunden) { const q = boxen.find(e => e.id === id); if (q) M.markiere(c, q.x, q.y, q.w, q.h, { farbe: 'warn' }); } }
      const K = M.karte(c, 760, 16, 474, null, { titel: f ? `Fehler finden: ${gefunden.size} von ${FEHLER.length}` : 'So ist es richtig', text: f ? 'Hier arbeitet jemand gefährlich. Tippe auf jeden Fehler im Bild.' : 'Schutzbrille, Haare zusammengebunden, eng anliegende Arbeitskleidung, keine Handschuhe, Haube zu, Futterschlüssel abgezogen, Hände am Handrad.', k, farbe: f ? 'warn' : 'gut' });
      let y = K.y + K.h + 12;
      if (f) for (const q of FEHLER) { if (!gefunden.has(q.id)) continue; const Kq = M.karte(c, 760, y, 474, null, { titel: '✗ ' + q.name, text: sel === q.id ? q.text : '', k, farbe: 'warn', aktiv: sel === q.id }); y += Kq.h + 8; if (y > 740) break; }
      M.status(c, f ? 'Sicherheit an der Drehmaschine: Was ist falsch?' : 'Sicherheit an der Drehmaschine: richtig angezogen', f ? 'Tippe auf Person, Futter und Maschinenbett.' : 'Vergleiche mit dem Fehlerbild.', { k }); };

    // ---------- Ansicht Quiz ----------
    const zeichneQuiz = k => { const fertig = qNr >= QUIZ.length, q = QUIZ[Math.min(qNr, QUIZ.length - 1)];
      M.bildfeld(c, 230, 60, 790, 380, () => { c.fillStyle = M.hd('#e9eef3', '#1c222a'); c.fillRect(230, 60, 790, 380); if (!fertig) maleTeil(q.id, 625, 260, 1.5); else { M.text(c, 'Geschafft!', 625, 230, { stufe: 'zahl', al: 'center', k }); M.text(c, `${qPunkte} von ${QUIZ.length} richtig`, 625, 280, { stufe: 'titel', al: 'center', k }); } }, { titel: fertig ? 'Ergebnis' : `Werkstück ${qNr + 1} von ${QUIZ.length}: ${q.name}`, k });
      if (!fertig) { const a = qAntw; knoepfe.push(Object.assign(M.knopf(c, 330, 460, 280, 64, '🛠 Drehmaschine', { k, aktiv: a === 'dreh' }), { fn: () => antworte('dreh') }), Object.assign(M.knopf(c, 640, 460, 280, 64, '⚙ Fräsmaschine', { k, aktiv: a === 'fraes' }), { fn: () => antworte('fraes') }));
        if (a) { const ok = a === q.loes; M.karte(c, 230, 546, 790, null, { titel: ok ? '✓ Richtig' : '✗ Leider falsch – ' + (q.loes === 'dreh' ? 'Drehmaschine' : 'Fräsmaschine'), text: q.grund, k, farbe: ok ? 'gut' : 'warn' }); knoepfe.push(Object.assign(M.knopf(c, 820, 690, 200, 50, 'Weiter ▶', { k }), { fn: () => { qNr++; qAntw = null; } })); }
        else M.karte(c, 230, 546, 790, null, { titel: 'Auf welcher Maschine stellt man dieses Teil her?', text: 'Tipp: Ist das Teil rund (drehsymmetrisch) oder hat es ebene Flächen, Nuten und Taschen?', k }); }
      else knoepfe.push(Object.assign(M.knopf(c, 525, 470, 200, 56, '↺ Nochmal', { k }), { fn: () => { qNr = 0; qAntw = null; qPunkte = 0; qErgebnis = []; } }));
      QUIZ.forEach((e, i) => { const r = qErgebnis[i]; M.nummer(c, i + 1, 250 + i * 36, 750 - 14, { k, aktiv: i === qNr, farbe: r == null ? 'tec' : r ? 'gut' : 'warn' }); });
      M.status(c, 'Drehen oder Fräsen?', 'Ordne jedes Werkstück der passenden Maschine zu.', { k }); };
    const antworte = a => { if (qAntw) return; qAntw = a; const ok = a === QUIZ[qNr].loes; qErgebnis[qNr] = ok; if (ok) qPunkte++; };

    // ---------- Regler ----------
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'dreh') reg.append(v.titel('Verfahren'), v.wahl([['laengs', '⟵ Längsdrehen'], ['plan', '↥ Plandrehen']], D.verfahren, w => { D.verfahren = w; D.lauf = D.lauf; neuDreh(); zeigeReg(); }),
        v.titel('Drehzahl'), v.wahl(DREHZAHL.map(n => [n, zahl(n)]), D.n, w => { D.n = w; }),
        h('div', { class: 'reihe' }, v.knopf(D.lauf ? '⏹ Spindel aus' : '▶ Spindel ein', () => { spindelAn(!D.lauf); zeigeReg(); }, 'prim'), v.knopf(D.vorschub ? '⏸ Vorschub aus' : '➡ Vorschub ein', () => { vorschubAn(!D.vorschub); zeigeReg(); })),
        h('div', { class: 'reihe' }, v.knopf(D.notaus ? '↻ Not-Aus entriegeln' : '🛑 Not-Aus', () => { notausDreh(); zeigeReg(); }, D.notaus ? '' : 'warn'), v.knopf(D.haubeZiel ? '🔒 Haube schließen' : '🔓 Haube öffnen', () => { D.haubeZiel = D.haubeZiel ? 0 : 1; if (D.haubeZiel && D.lauf) { D.lauf = false; D.vorschub = false; L.toast('Haube geöffnet: Der Sicherheitsschalter stoppt die Spindel.', 3000); } zeigeReg(); })),
        v.knopf('↺ Neues Werkstück', () => { neuDreh(); D.wanne = []; zeigeReg(); }),
        v.text('Längsdrehen: Der Schlitten fährt parallel zur Drehachse, der Durchmesser wird kleiner. Plandrehen: Der Planschlitten fährt quer zur Achse zur Mitte, die Stirnfläche wird eben.'));
      if (ansicht === 'fraes') { const st = v.wahl([[1, '1 mm'], [5, '5 mm = 1 Umdrehung']], Fz.schritt, w => { Fz.schritt = w; zeigeReg(); }), s = () => Fz.schritt;
        reg.append(h('div', { class: 'reihe' }, v.knopf(Fz.lauf ? '⏹ Spindel aus' : '▶ Spindel ein', () => { if (Fz.notaus) { L.toast('Not-Aus ist gedrückt – erst entriegeln.', 2400); return; } Fz.lauf = !Fz.lauf; if (!Fz.lauf) Fz.auto = false; zeigeReg(); }, 'prim'),
            v.knopf(Fz.notaus ? '↻ Not-Aus entriegeln' : '🛑 Not-Aus', () => { Fz.notaus = !Fz.notaus; if (Fz.notaus) { Fz.lauf = false; Fz.auto = false; notausGesehen = true; Fz.ziel = { X: Fz.X, Y: Fz.Y, Zh: Fz.Zh }; } zeigeReg(); }, Fz.notaus ? '' : 'warn')),
          v.titel('Kurbeln (Schrittweite)'), st,
          v.titel('X – Tischhandrad (links/rechts)'), h('div', { class: 'reihe' }, v.knopf('◀ X −', () => fahre('X', -s())), v.knopf('X + ▶', () => fahre('X', s()))),
          v.titel('Y – Handrad vorn (vor/zurück)'), h('div', { class: 'reihe' }, v.knopf('▼ Y − (vor)', () => fahre('Y', -s())), v.knopf('▲ Y + (zurück)', () => fahre('Y', s()))),
          v.titel('Z – Kurbel an der Konsole'), h('div', { class: 'reihe' }, v.knopf('⬇ Tisch senken', () => fahre('Zh', -s())), v.knopf('⬆ Tisch heben', () => fahre('Zh', s()))),
          h('div', { class: 'reihe' }, v.knopf(Fz.auto ? '⏸ Vorschub X aus' : '➡ Vorschub X (automatisch)', () => { if (!Fz.lauf) { L.toast('Erst die Spindel einschalten!', 2400); return; } Fz.auto = !Fz.auto; zeigeReg(); }), v.knopf('↺ Neues Werkstück', () => { neuFraes(); zeigeReg(); })),
          v.text('Z = 0: Fräserspitze berührt die Oberseite. Höchstens 10 mm tief fräsen. Nur bei laufender Spindel ins Material fahren.')); }
      if (ansicht === 'vergleich') reg.append(v.knopf(zeigeVergleich ? '🙈 Pfeile und Lösung ausblenden' : '💡 Pfeile und Lösung zeigen', () => { zeigeVergleich = !zeigeVergleich; zeigeReg(); }, 'prim'),
        v.text('Schnittbewegung: die Drehbewegung, die den Span abhebt. Vorschubbewegung: die geradlinige Bewegung, durch die immer neuer Werkstoff an die Schneide kommt.'));
      if (ansicht === 'rechnen') reg.append(v.titel('Werkstoff'), v.wahl(WERKSTOFFE.map(w => [w.id, w.name]), werkstoff, w => { werkstoff = w; rechnungen.add(werkstoff + dmm); }),
        v.titel('Verfahren'), v.wahl([['dreh', '🛠 Drehen'], ['fraes', '⚙ Fräsen']], rechVerf, w => { rechVerf = w; zeigeReg(); }),
        rechVerf === 'dreh' ? v.wahl([['HSS', 'Schneide HSS'], ['HM', 'Schneide Hartmetall']], schneid, w => { schneid = w; }) : '',
        v.slider({ label: rechVerf === 'fraes' ? 'Fräser-Durchmesser d' : 'Werkstück-Durchmesser d', min: 4, max: 120, step: 2, wert: dmm, einheit: 'mm', onInput: w => { dmm = w; rechnungen.add(werkstoff + dmm); } }));
      if (ansicht === 'sicher') reg.append(v.wahl([['f', '⚠ Fehlerbild'], ['r', '✅ So ist es richtig']], fehlerModus ? 'f' : 'r', w => { fehlerModus = w === 'f'; sel = null; }),
        v.knopf('↺ Neu beginnen', () => { gefunden.clear(); sel = null; }), v.text('Mehr zur Sicherheit an Maschinen: Versuch „Bohrmaschinen-Führerschein“.'));
      if (ansicht === 'quiz') reg.append(v.text('Tippe unter dem Bild auf „Drehmaschine“ oder „Fräsmaschine“. Nach jeder Antwort steht eine Begründung.'), v.knopf('↺ Quiz neu starten', () => { qNr = 0; qAntw = null; qPunkte = 0; qErgebnis = []; }));
      if (ansicht === 'dreh' || ansicht === 'fraes') reg.append(v.titel('Anzeige'), v.wahl([['an', '🏷 Beschriftung an'], ['aus', 'Beschriftung aus']], beschr ? 'an' : 'aus', w => { beschr = w === 'an'; }));
    };
    const ansichtWahl = v.wahl([['dreh', '🛠 Drehmaschine'], ['fraes', '⚙ Fräsmaschine'], ['vergleich', '🔄 Was dreht sich?'], ['rechnen', '🧮 Drehzahl berechnen'], ['sicher', '⚠ Sicherheit'], ['quiz', '❓ Drehen oder Fräsen?']], ansicht, w => { ansicht = w; sel = null; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg();

    v.schritte([
      { text: 'Drehmaschine: Tippe mindestens <b>6 Bauteile</b> an, darunter Drehfutter, Reitstock und Leitspindel. Wo sitzt das Werkzeug?', pruef: () => dSel.size >= 6 && ['futter', 'reitstock', 'leitspindel'].every(i => dSel.has(i)) },
      { text: 'Öffne den <b>Futterschutz</b> und versuche, die Spindel einzuschalten. Was passiert? Drücke einmal den <b>Not-Aus</b>.', pruef: () => notausGesehen },
      { text: 'Drehe ein Werkstück <b>längs</b> und eines <b>plan</b>. Beobachte im Bild von oben: In welche Richtung fährt der Drehmeißel jeweils?', pruef: () => verfahrenGesehen.has('laengs') && verfahrenGesehen.has('plan') },
      { text: 'Fräsmaschine: Fräse mit den Kurbeln X, Y und Z eine <b>Nut quer über das Werkstück, mindestens 5 mm tief</b>. Welche Kurbel stellt die Tiefe ein?', pruef: () => tiefsteNut >= 4.9 },
      { text: '„Was dreht sich?“: Vergleiche Drehen und Fräsen. Was dreht sich jeweils, was bewegt sich geradlinig? Schreibe es auf, dann Lösung zeigen.', pruef: () => zeigeVergleich },
      { text: 'Berechne die Drehzahl für <b>Baustahl, d = 40 mm</b> und für <b>Aluminium, d = 40 mm</b> (Drehen, HSS). Warum unterscheiden sich die Werte so stark?', pruef: () => rechnungen.has('stahl40') && rechnungen.has('alu40') },
      { text: 'Sicherheit: Finde <b>alle 7 Fehler</b> im Fehlerbild.', pruef: () => gefunden.size >= FEHLER.length },
      { text: 'Quiz: Ordne alle <b>8 Werkstücke</b> der passenden Maschine zu.', pruef: () => qNr >= QUIZ.length }]);
    v.auswertung(() => [
      v.tabelle(['', 'Drehen', 'Fräsen'], [
        ['Was dreht sich? (Schnittbewegung)', 'das Werkstück', 'das Werkzeug (Fräser)'],
        ['Was bewegt sich geradlinig? (Vorschub)', 'das Werkzeug (Schlitten)', 'das Werkstück (Tisch)'],
        ['Werkzeug', 'Drehmeißel, eine Schneide', 'Fräser, mehrere Schneiden'],
        ['typische Formen', 'runde Teile: Wellen, Bolzen, Gewinde, Scheiben', 'ebene Flächen, Nuten, Taschen, Absätze'],
        ['Achsen (von Hand)', 'Z längs (Bettschlitten), X quer (Planschlitten)', 'X Tisch, Y Querschlitten, Z Konsole']]),
      v.tabelle(['Werkstoff', 'v_c Drehen HSS', 'n bei d = 40 mm', 'Stufe an der Maschine'], WERKSTOFFE.map(w => [w.name, w.dHSS + ' m/min', '≈ ' + zahl(nVon(w.dHSS, 40)) + ' /min', zahl(stufe(nVon(w.dHSS, 40), DREHZAHL)) + ' /min'])),
      v.merke('Drehen und Fräsen:', 'Beide Verfahren trennen Späne vom Werkstück ab (Zerspanen). Beim Drehen dreht sich das Werkstück und der Drehmeißel wird geradlinig geführt. Beim Fräsen dreht sich das Werkzeug und das Werkstück wird mit dem Tisch geführt.'),
      v.merke('Drehzahl:', 'n = v_c · 1000 / (π · d). Großer Durchmesser → kleine Drehzahl. Harter Werkstoff (Stahl) → kleine Schnittgeschwindigkeit → kleine Drehzahl. Man stellt die nächstkleinere Stufe ein.'),
      v.merke('Sicherheit an Dreh- und Fräsmaschinen:', 'Schutzbrille, eng anliegende Kleidung, Haare zusammenbinden, kein Schmuck, keine Handschuhe an drehenden Teilen. Futterschlüssel sofort abziehen, Schutzhaube schließen. Späne nie mit der Hand entfernen – Spänehaken oder Handfeger bei Stillstand. Messen nur bei Stillstand. Not-Aus kennen. Arbeiten nur nach Einweisung und mit Erlaubnis der Lehrkraft.'),
      v.text('Weiter: „Bohrmaschinen-Führerschein“ (Sicherheit), „Elektrowerkzeuge im Funktionsschnitt“ (Motor und Getriebe), „Getriebe: Zahnrad, Riemen, Kette“ (Übersetzung).')]);
    v.intern = { zustand: () => ({ ansicht, D: { lauf: D.lauf, vorschub: D.vorschub, xs: D.xs, rT: D.rT, fertig: D.fertig, notaus: D.notaus, haube: D.haubeZiel }, F: { X: Fz.X, Y: Fz.Y, Zh: Fz.Zh, lauf: Fz.lauf, nut: nutTiefe() }, gefunden: [...gefunden], qNr, sel }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); zeigeReg(); } if ('sel' in o) sel = o.sel; if (o.verfahren) { D.verfahren = o.verfahren; neuDreh(); }
        if (o.dLauf != null) { D.lauf = o.dLauf; D.vorschub = !!o.dVorschub; } if (o.xs != null) { D.xs = o.xs; D.xCut = Math.min(D.wEnd, o.xs); } if (o.rT != null) { D.rT = o.rT; D.stub = o.rT; D.wEnd = DM.wEnd - 2; } if (o.haube != null) D.haubeZiel = D.haube = o.haube; if (o.notaus != null) D.notaus = o.notaus;
        if (o.fLauf != null) Fz.lauf = o.fLauf; if (o.fraes) { for (const [X, Y, Zh] of o.fraes) { Fz.X = X; Fz.Y = Y; Fz.Zh = Zh; schneide(); } Fz.ziel = { X: Fz.X, Y: Fz.Y, Zh: Fz.Zh }; } if (o.F) { Object.assign(Fz, o.F); Fz.ziel = { X: Fz.X, Y: Fz.Y, Zh: Fz.Zh }; }
        if (o.vergleich != null) zeigeVergleich = o.vergleich; if (o.werkstoff) werkstoff = o.werkstoff; if (o.dmm) dmm = o.dmm; if (o.rechVerf) rechVerf = o.rechVerf; if (o.fehler != null) fehlerModus = o.fehler; if (o.gefunden) o.gefunden.forEach(i => gefunden.add(i));
        if (o.qNr != null) qNr = o.qNr; if (o.qAntw) antworte(o.qAntw); if (o.beschr != null) beschr = o.beschr;
        if (o.spaene) { for (let i = 0; i < o.spaene; i++) D.wanne.push({ x: D.xs + 20 + Math.random() * 60, y: 962 + Math.random() * 8, s: 26, a: Math.random() * 6, f: SPANFARBE[i % 3] }); } } };
  }
});
})();
