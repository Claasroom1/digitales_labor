// Digitales Labor – Technik: 3D-Drucker (FDM, Schmelzschichtung) – Schicht für Schicht.
// Eigene Zeichnung eines üblichen kartesischen Druckers mit bewegtem Druckbett (Rahmen aus Aluminiumprofilen, Bowden-Extruder), ohne Markennamen.
// Abgeglichen mit freien Fotos und Zeichnungen (Wikimedia Commons: „Prusa_i3_3D_Printer_-_Reprap_-_Completed.jpg“ (nur Bauform), „3D_Printer_Extruder.svg“,
// „FDM_printing_diagram.svg“), nichts abgepaust. Richtwerte (gerundet, übliche Herstellerangaben für PLA):
//   Düse Ø 0,4 mm, Schichthöhe 0,1 … 0,3 mm (Standard 0,2 mm), Düsentemperatur PLA 190 … 220 °C (hier 205 °C), Druckbett 50 … 60 °C,
//   PETG ≈ 230 … 250 °C / 70 … 80 °C, ABS ≈ 230 … 250 °C / 90 … 110 °C. Filament Ø 1,75 mm, PLA-Dichte ≈ 1,24 g/cm³ (1 kg ≈ 330 m).
//   Druckgeschwindigkeit ≈ 50 mm/s, Bauraum ≈ 220 × 220 × 250 mm. Schrittmotoren: 200 Schritte je Umdrehung (1,8°);
//   Zahnriemen GT2 (2 mm Teilung) mit 20-Zähne-Rad → 40 mm je Umdrehung; Gewindespindel Z: Trapezgewinde Tr8 mit 8 mm Steigung.
// Schätzung im Slicer vereinfacht: gedrucktes Volumen = Wände/Böden + Füllgrad · Innenraum (+ Stützen); Zeit = Volumen · 1,3 / (50 mm/s · 0,45 mm · Schichthöhe).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal, TAU = Math.PI * 2, PI = Math.PI, kl = L.clamp;
let c = null;

// ---------------------------------------------------------------------------------------------
// Modell: T-förmiger Halter (Fuß 30 × 30 × 36 mm, Platte 80 × 30 × 8 mm oben) – die Platte steht seitlich 25 mm über
// ---------------------------------------------------------------------------------------------
const MOD = { fuss: [30, 30, 36], platte: [80, 30, 8] }, MH = MOD.fuss[2] + MOD.platte[2];
const umriss = zz => (zz < MOD.fuss[2] ? [[-15, -15, 15, 15]] : [[-40, -15, 40, 15]]);  /* Rechtecke [x0, y0, x1, y1] der Schicht bei Höhe zz */
const schaetzung = (sh, fuell, stuetz) => { const t = .8, tb = 4 * sh; let V = 0, innen = 0;
  for (const [w, d, hh] of [MOD.fuss, MOD.platte]) { const vi = Math.max(0, (w - 2 * t) * (d - 2 * t) * (hh - 2 * tb)); innen += vi; V += w * d * hh - vi; }
  V += fuell * innen; const VS = stuetz ? 2 * 25 * 30 * MOD.fuss[2] * .15 : 0; V += VS;
  const masse = V / 1000 * 1.24, laenge = V / (PI * .875 * .875) / 1000, zeit = V * 1.3 / (50 * .45 * sh);
  return { V, VS, masse, laenge, zeit, kosten: masse / 1000 * 25 }; };
const zeitText = s => { const hh = Math.floor(s / 3600), m = Math.round((s - hh * 3600) / 60); return (hh ? hh + ' h ' : '') + m + ' min'; };

// ---------------------------------------------------------------------------------------------
// Zeichenhelfer
// ---------------------------------------------------------------------------------------------
const lin = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(Array.isArray(f) ? f[0] : i / (st.length - 1), Array.isArray(f) ? f[1] : f)); return g; };
const ALU = ['#7d8792', '#d9dee3', '#f6f8fa', '#b8c0c8', '#6c757f'], SCHWARZ = ['#121417', '#3b4047', '#565c64', '#2a2e34', '#0d0f11'];
const rechteck = (x, y, w, hh, f, r = 0, rand = 'rgba(0,0,0,.55)') => { L.rr(c, x, y, w, hh, Math.min(r, w / 2, hh / 2)); c.fillStyle = f; c.fill(); if (rand) { c.strokeStyle = rand; c.lineWidth = .8; c.stroke(); } };
// Aluminiumprofil mit Nuten: waagerecht (quer) oder senkrecht
const profil = (x, y, w, hh, quer, dunkel) => { const st = dunkel ? SCHWARZ : ALU; rechteck(x, y, w, hh, quer ? lin(0, y, 0, y + hh, st) : lin(x, 0, x + w, 0, st), 1.5);
  c.fillStyle = dunkel ? 'rgba(0,0,0,.55)' : 'rgba(40,46,54,.45)'; const n = Math.max(1, Math.round((quer ? hh : w) / 20));
  for (let i = 0; i < n; i++) { if (quer) c.fillRect(x, y + (i + .5) * hh / n - 1.6, w, 3.2); else c.fillRect(x + (i + .5) * w / n - 1.6, y, 3.2, hh); }
  c.fillStyle = 'rgba(255,255,255,.25)'; if (quer) c.fillRect(x, y + .5, w, 1); else c.fillRect(x + .5, y, 1, hh); };
// Schrittmotor (NEMA 17) von vorn: schwarzes Gehäuse, Aluminium-Deckel mit 4 Schrauben, Welle
const motorVorn = (x, y, a, ph) => { rechteck(x, y, a, a, lin(x, y, x + a, y + a, ['#d3d8dd', '#8d969f']), a * .08); rechteck(x + a * .06, y + a * .06, a * .88, a * .88, lin(x, y, x + a, y + a, ['#3a3f46', '#15171a']), a * .06, null);
  for (const [dx, dy] of [[.15, .15], [.85, .15], [.15, .85], [.85, .85]]) { c.beginPath(); c.arc(x + a * dx, y + a * dy, a * .05, 0, TAU); c.fillStyle = '#c3c9cf'; c.fill(); }
  c.beginPath(); c.arc(x + a / 2, y + a / 2, a * .27, 0, TAU); c.fillStyle = lin(x, y, x + a, y + a, ['#e5e9ed', '#7d8792']); c.fill();
  c.save(); c.translate(x + a / 2, y + a / 2); c.rotate(ph); c.beginPath(); c.arc(0, 0, a * .14, 0, TAU); c.fillStyle = '#b9c1c9'; c.fill(); c.fillStyle = '#41474f'; c.fillRect(-a * .14, -a * .03, a * .28, a * .06); c.restore(); };
// Schrittmotor von der Seite (Lagen: Deckel – Gehäuse – Deckel)
const motorSeite = (x, y, w, hh) => { rechteck(x, y, w, hh, lin(0, y, 0, y + hh, ['#2b2f35', '#4b5058', '#17191c']), 2); c.fillStyle = lin(0, y, 0, y + hh, ['#9aa2aa', '#e7ebee', '#7d8690']); c.fillRect(x, y, w * .14, hh); c.fillRect(x + w * .86, y, w * .14, hh); };
const glut = (x, y, r, a = .6) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,150,60,${a})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const FIL = { orange: ['#b8460e', '#f07a2c', '#ffb07a'], weiss: ['#b9bec4', '#eef1f4', '#ffffff'] };

// ---------------------------------------------------------------------------------------------
// Drucker von vorn (leicht von oben): Weltkoordinaten in mm, x quer, y Tiefe (+ = hinten), zz Höhe
// ---------------------------------------------------------------------------------------------
const KY = .32;
const malDrucker = (X0, Y0, s, st) => { const P = (x, y, zz) => [X0 + x * s, Y0 - (zz + y * KY) * s];
  const zBett = 100, zN = zBett + st.zDruck, yB = st.yB, xN = st.xN, zG = zN + 46; /* zN: Düsenspitze, zG: Unterkante X-Träger */
  const Rx = (x0, y, z0, x1, z1) => { const [a, b] = P(x0, y, z1), [cc, d] = P(x1, y, z0); return [a, b, cc - a, d - b]; };
  // Schatten auf dem Tisch
  c.fillStyle = L.dunkel() ? 'rgba(0,0,0,.45)' : 'rgba(20,30,40,.22)'; c.beginPath(); const [sx, sy] = P(0, 0, 0); c.ellipse(sx, sy, 310 * s, 70 * s, 0, 0, TAU); c.fill();
  // Grundrahmen: hintere Querstrebe, zwei Längsprofile (Oberseite sichtbar, nach hinten verkürzt), vordere Querstrebe
  { const [x, y, w, hh] = Rx(-215, 190, 0, 215, 40); profil(x, y, w, hh, true); }
  for (const xx of [-150, 150]) { const [a, b] = P(xx - 20, 190, 40), [cc, d] = P(xx + 20, -170, 40); rechteck(a, b, cc - a, d - b, lin(0, b, 0, d, ['#262a30', '#4a525b', '#8d969f']), 1);
    c.fillStyle = 'rgba(30,36,44,.5)'; c.fillRect(a + (cc - a) / 2 - 1.5, b, 3, d - b); }
  { const [x, y, w, hh] = Rx(-215, -190, 0, 215, 40); profil(x, y, w, hh, true); }
  for (const xx of [-195, 195]) { const [a, b] = P(xx - 14, -196, 6), [cc, d] = P(xx + 14, -196, -4); rechteck(a, b, cc - a, d - b + 3, '#141618', 3); } /* Gummifüße */
  // Y-Riemen und Wagen des Druckbetts
  { const [a, b] = P(-3, 180, 44), [cc, d] = P(3, -180, 40); c.fillStyle = '#1c1f23'; c.fillRect(a, b, cc - a, d - b); }
  // Druckbett: Wagenplatte, Federn mit Rändelmuttern, Heizbett, Druckplatte (Federstahl mit PEI)
  const bett = (y0, y1) => { const [a, b] = P(-117, y1, zBett), [cc] = P(117, y1, zBett), [, d] = P(-117, y0, zBett); return [a, b, cc - a, d - b]; };
  { const [a, b, w] = bett(yB - 117, yB + 117); const [, dd] = P(0, yB - 117, zBett); c.fillStyle = '#2b2f35'; const [x0, y0] = P(-110, yB - 110, 74); const [x1, y1] = P(110, yB - 110, 70);
    c.fillStyle = lin(0, y0, 0, y1 + 10, ['#5d646c', '#2c3036']); c.beginPath(); const p1 = P(-110, yB + 110, 76), p2 = P(110, yB + 110, 76), p3 = P(110, yB - 110, 76), p4 = P(-110, yB - 110, 76); c.moveTo(...p1); c.lineTo(...p2); c.lineTo(...p3); c.lineTo(...p4); c.closePath(); c.fill();
    const [q0, q1] = P(-110, yB - 110, 76), [q2, q3] = P(110, yB - 110, 70); rechteck(q0, q1, q2 - q0, q3 - q1 + 4 * s, lin(0, q1, 0, q3, ALU), 1);
    for (const [xx, yy] of [[-100, 100], [100, 100], [-100, -100], [100, -100]]) { const [fx, fy] = P(xx, yB + yy, 76), [, fy2] = P(xx, yB + yy, zBett - 4); c.strokeStyle = '#c9d0d6'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(fx + (i % 2 ? 4 : -4) * s, fy + (fy2 - fy) * i / 8); c.stroke();
      if (yy < 0) { rechteck(fx - 11 * s, fy - 2 * s, 22 * s, 8 * s, lin(0, fy - 2 * s, 0, fy + 6 * s, ['#f5c542', '#c79610']), 2 * s); c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = -9; i <= 9; i += 3) c.fillRect(fx + i * s, fy - 2 * s, 1, 8 * s); } }
    // Heizbett (Aluminium) + Druckplatte: Oberseite als Parallelogramm, Vorderkante
    const o1 = P(-117, yB + 117, zBett), o2 = P(117, yB + 117, zBett), o3 = P(117, yB - 117, zBett), o4 = P(-117, yB - 117, zBett);
    c.beginPath(); c.moveTo(...o1); c.lineTo(...o2); c.lineTo(...o3); c.lineTo(...o4); c.closePath(); c.fillStyle = lin(0, o1[1], 0, o4[1], ['#3a3530', '#2a2520']); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(214,170,90,.10)'; for (let i = 0; i < 260; i++) { const rx = ((i * 73) % 234) - 117, ry = ((i * 151) % 234) - 117, [px, py] = P(rx, yB + ry, zBett); c.fillRect(px, py, 1.2, 1.2); } c.restore(); /* Strukturoberfläche */
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.stroke();
    const [e0, e1] = P(-117, yB - 117, zBett); const [e2, e3] = P(117, yB - 117, zBett - 6); rechteck(e0, e1, e2 - e0, e3 - e1, lin(0, e1, 0, e3, ['#c8a35a', '#6b5428']), 1); /* Kante: Federstahlblech auf Heizbett */
    const [l0, l1] = P(-117, yB - 117, zBett - 2); rechteck(e0, l1, 234 * s, 4 * s, lin(0, l1, 0, l1 + 4 * s, ALU), 0, null);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e0 + 4 * s, e3, 30 * s, 2.5 * s); /* Lasche */ }
  // gedrucktes Objekt auf dem Bett (liegt an Bettposition yB)
  maleObjektVorn(P, yB, zBett, st);
  // senkrechte Profile, Z-Motor, Gewindespindel, oberer Querträger
  for (const xx of [-245, 225]) { const [x, y, w, hh] = Rx(xx, 25, 40, xx + 20, 470); profil(x, y, w, hh, false); }
  { const [x, y, w, hh] = Rx(-245, 25, 470, 245, 490); profil(x, y, w, hh, true); }
  { const [x, y] = P(-266, 10, 86); rechteck(x, y, 50 * s, 46 * s, lin(0, y, 0, y + 46 * s, ['#3a3f46', '#1d2024']), 2); motorVorn(x + 4 * s, y + 2 * s, 42 * s, st.zDruck * .8); } /* Z-Motor unten am Profil */
  { const [a, b] = P(-216, 10, 440), [cc, d] = P(-208, 10, 90); c.fillStyle = lin(a, 0, cc, 0, ['#8b939b', '#f3f5f7', '#9aa3ab']); c.fillRect(a, b, cc - a, d - b);
    c.save(); c.beginPath(); c.rect(a, b, cc - a, d - b); c.clip(); c.strokeStyle = 'rgba(40,46,54,.55)'; c.lineWidth = 1; const off = (st.zDruck * 1.6) % 4; for (let yy = b - 4 + off; yy < d; yy += 2.2 * s) { c.beginPath(); c.moveTo(a, yy); c.lineTo(cc, yy + 2 * s); c.stroke(); } c.restore();
    const [k0, k1] = P(-219, 10, 112), [k2, k3] = P(-205, 10, 90); rechteck(k0, k1, k2 - k0, k3 - k1, lin(k0, 0, k2, 0, ALU), 2); /* Kupplung */ }
  // Bowden-Extruder am linken Profil, Filament vom Spulenhalter
  const fil = FIL[st.farbe] || FIL.orange;
  { const [x, y] = P(-300, 30, 420); motorVorn(x, y, 42 * s, st.phE); c.save(); c.translate(x + 21 * s, y + 21 * s); c.fillStyle = lin(-30 * s, 0, 30 * s, 0, ['#b3261e', '#e04b3d', '#8c1c16']); L.rr(c, -26 * s, -26 * s, 30 * s, 52 * s, 4 * s); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
    c.beginPath(); c.arc(0, 0, 6 * s, 0, TAU); c.fillStyle = '#c9a44a'; c.fill(); c.beginPath(); c.arc(-14 * s, 8 * s, 5 * s, 0, TAU); c.fillStyle = '#d7dce1'; c.fill(); c.restore(); /* Hebel mit Förderrad (Messing) und Andruckrolle */ }
  // Spulenhalter oben, Spule von vorn
  { const [mx, my] = P(0, 40, 600), R = 100 * s; const [h0, h1] = P(-8, 40, 490), [h2] = P(8, 40, 490); c.fillStyle = lin(h0, 0, h2, 0, ALU); c.fillRect(h0, my, h2 - h0, h1 - my);
    c.beginPath(); c.arc(mx + 3 * s, my + 4 * s, R, 0, TAU); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
    c.beginPath(); c.arc(mx, my, R, 0, TAU); c.fillStyle = lin(mx - R, my - R, mx + R, my + R, ['#3b4047', '#15171a']); c.fill(); /* Spulenflansch */
    const rr = R * (.55 + .38 * st.rest); c.beginPath(); c.arc(mx, my, rr, 0, TAU);
    { const g = c.createRadialGradient(mx - rr * .25, my - rr * .3, rr * .1, mx, my, rr); g.addColorStop(0, fil[2]); g.addColorStop(.6, fil[1]); g.addColorStop(1, fil[0]); c.fillStyle = g; c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = .8; for (let r2 = R * .56; r2 < rr; r2 += 2.2) { c.beginPath(); c.arc(mx, my, r2, 0, TAU); c.stroke(); }
    c.beginPath(); c.arc(mx, my, R * .5, 0, TAU); c.fillStyle = '#1d2024'; c.fill(); for (let k = 0; k < 6; k++) { const a = st.phS + k * TAU / 6; c.beginPath(); c.arc(mx + R * .33 * Math.cos(a), my + R * .33 * Math.sin(a), R * .1, 0, TAU); c.fillStyle = '#4a5058'; c.fill(); }
    c.beginPath(); c.arc(mx, my, R * .14, 0, TAU); c.fillStyle = lin(mx - 10, my - 10, mx + 10, my + 10, ALU); c.fill();
    // Filamentweg: Spule → Extruder
    const [ex, ey] = P(-279, 30, 420); c.strokeStyle = fil[1]; c.lineWidth = 1.75 * s * 1.3; c.beginPath(); c.moveTo(mx - rr * .95, my + rr * .3); c.bezierCurveTo(mx - rr * 1.6, my + R * 1.6, ex + 10, ey - 140 * s, ex + 2 * s, ey - 2 * s); c.stroke(); }
  // X-Träger mit Riemen, Motor links, Spannrolle rechts
  { const [x, y, w, hh] = Rx(-245, 25, zG, 245, zG + 20); profil(x, y, w, hh, true); }
  { const [a, b] = P(-232, 20, zG + 22), [cc] = P(232, 20, zG + 22); c.fillStyle = '#16181b'; c.fillRect(a, b, cc - a, 2.2 * s); const [, b2] = P(0, 20, -2 + zG); c.fillRect(a, b2, cc - a, 2.2 * s);
    c.fillStyle = 'rgba(255,255,255,.18)'; const off = ((xN * s) % (2 * s) + 2 * s) % (2 * s); for (let xx = a + off; xx < cc; xx += 2 * s) { c.fillRect(xx, b, .8, 2.2 * s); } }
  { const [x, y] = P(-268, 0, zG + 54); rechteck(x, y, 60 * s, 70 * s, lin(0, y, 0, y + 70 * s, ['#33383f', '#16181b']), 3 * s); motorVorn(x + 9 * s, y + 6 * s, 42 * s, st.phX); /* X-Motor */
    const [x2, y2] = P(226, 0, zG + 40); rechteck(x2, y2, 44 * s, 56 * s, lin(0, y2, 0, y2 + 56 * s, ['#33383f', '#16181b']), 3 * s); c.beginPath(); c.arc(x2 + 22 * s, y2 + 28 * s, 9 * s, 0, TAU); c.fillStyle = lin(x2, 0, x2 + 44 * s, 0, ALU); c.fill(); /* Umlenkrolle */
    // Z-Mutter (Messing) im linken Block
    const [m0, m1] = P(-222, 10, zG + 4); rechteck(m0, m1, 20 * s, 8 * s, lin(m0, 0, m0 + 20 * s, 0, ['#8c6a22', '#e9c66b', '#8c6a22']), 1); }
  // Druckkopf: Schlitten mit Rollen, Kühlkörper, Hitzebarriere, Heizblock, Düse, Bauteillüfter
  const [hx, hy] = P(xN, 0, zN); const S = s;
  { rechteck(hx - 34 * S, hy - 92 * S, 68 * S, 54 * S, lin(0, hy - 92 * S, 0, hy - 38 * S, ['#3a3f46', '#1a1c20']), 4 * S); for (const [dx, dy] of [[-24, -84], [24, -84], [-24, -46], [24, -46]]) { c.beginPath(); c.arc(hx + dx * S, hy + dy * S, 6 * S, 0, TAU); c.fillStyle = '#16181b'; c.fill(); c.beginPath(); c.arc(hx + dx * S, hy + dy * S, 2.4 * S, 0, TAU); c.fillStyle = '#9aa2aa'; c.fill(); } }
  // PTFE-Schlauch (Bowden) vom Extruder zum Druckkopf
  { const [ex, ey] = P(-279, 30, 400); c.strokeStyle = 'rgba(236,240,244,.85)'; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(ex, ey + 10 * S); c.bezierCurveTo(ex + 20 * S, ey + 200 * S, hx - 120 * S, hy - 200 * S, hx, hy - 50 * S); c.stroke(); c.strokeStyle = fil[1]; c.lineWidth = 1.6 * S; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.stroke(); }
  // Kühlkörper (Rippen)
  for (let i = 0; i < 9; i++) { const yy = hy - 44 * S + i * 3.2 * S; rechteck(hx - 11 * S, yy, 22 * S, 2 * S, lin(hx - 11 * S, 0, hx + 11 * S, 0, ALU), 0, null); }
  c.fillStyle = lin(hx - 4 * S, 0, hx + 4 * S, 0, ALU); c.fillRect(hx - 3.5 * S, hy - 48 * S, 7 * S, 6 * S); c.fillRect(hx - 2 * S, hy - 15 * S, 4 * S, 3 * S); /* Halsrohr / Hitzebarriere */
  // Heizblock mit Heizpatrone, Thermistor, Düse
  rechteck(hx - 10 * S, hy - 12 * S, 20 * S, 9 * S, lin(0, hy - 12 * S, 0, hy - 3 * S, ['#e1e6ea', '#9aa3ab']), 1 * S); c.beginPath(); c.arc(hx - 5 * S, hy - 7.5 * S, 2.6 * S, 0, TAU); c.fillStyle = '#5a5f66'; c.fill();
  c.strokeStyle = '#c23b2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx - 7 * S, hy - 7 * S); c.quadraticCurveTo(hx - 26 * S, hy - 12 * S, hx - 30 * S, hy - 50 * S); c.stroke(); c.strokeStyle = '#e8e8e8'; c.beginPath(); c.moveTo(hx + 6 * S, hy - 6 * S); c.quadraticCurveTo(hx + 24 * S, hy - 14 * S, hx + 30 * S, hy - 50 * S); c.stroke();
  c.beginPath(); c.moveTo(hx - 4 * S, hy - 3 * S); c.lineTo(hx + 4 * S, hy - 3 * S); c.lineTo(hx + 4 * S, hy - 1.6 * S); c.lineTo(hx + 1 * S, hy); c.lineTo(hx - 1 * S, hy); c.lineTo(hx - 4 * S, hy - 1.6 * S); c.closePath(); c.fillStyle = lin(hx - 4 * S, 0, hx + 4 * S, 0, ['#8a6a1e', '#f2d37a', '#9c7a26']); c.fill();
  if (st.heiss) glut(hx, hy - 6 * S, 18 * S, .45);
  // Bauteillüfter (Radiallüfter) rechts mit Luftführung zur Düse
  rechteck(hx + 14 * S, hy - 46 * S, 30 * S, 30 * S, lin(0, hy - 46 * S, 0, hy - 16 * S, ['#3a3f46', '#15171a']), 6 * S); c.beginPath(); c.arc(hx + 29 * S, hy - 31 * S, 9 * S, 0, TAU); c.fillStyle = '#0b0c0e'; c.fill();
  c.save(); c.translate(hx + 29 * S, hy - 31 * S); c.rotate(st.phL); c.strokeStyle = '#4a5058'; c.lineWidth = 1; for (let k = 0; k < 9; k++) { c.rotate(TAU / 9); c.beginPath(); c.moveTo(2 * S, 0); c.lineTo(8 * S, 2 * S); c.stroke(); } c.restore();
  c.beginPath(); c.moveTo(hx + 14 * S, hy - 20 * S); c.lineTo(hx + 22 * S, hy - 20 * S); c.lineTo(hx + 8 * S, hy - 2 * S); c.lineTo(hx + 4 * S, hy - 4 * S); c.closePath(); c.fillStyle = '#23262b'; c.fill();
  // Kühlkörperlüfter links (40 mm, von der Seite)
  rechteck(hx - 24 * S, hy - 46 * S, 11 * S, 34 * S, lin(hx - 24 * S, 0, hx - 13 * S, 0, ['#2a2e34', '#4a5058', '#1a1c20']), 2 * S);
  // Steuerung mit Anzeige vorn rechts
  { const [x, y] = P(150, -205, 70); rechteck(x, y, 110 * s, 58 * s, lin(0, y, 0, y + 58 * s, ['#2f343b', '#141619']), 5 * s); rechteck(x + 8 * s, y + 8 * s, 64 * s, 40 * s, '#0b1d2b', 2 * s); c.fillStyle = '#6fd0ff'; c.font = `600 ${Math.max(6, 7 * s)}px Consolas, monospace`; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(Math.round(st.tD) + '°', x + 12 * s, y + 12 * s); c.fillText(Math.round(st.tB) + '°', x + 12 * s, y + 24 * s); c.fillText(Math.round(st.fort * 100) + '%', x + 42 * s, y + 18 * s);
    c.beginPath(); c.arc(x + 90 * s, y + 29 * s, 11 * s, 0, TAU); c.fillStyle = lin(x + 80 * s, y + 18 * s, x + 100 * s, y + 40 * s, ALU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); }
  return { P, hx, hy, zN, zG, yB };
};
// Objekt im Drucker: Schichten (Vorderseite mit Schichtlinien + Oberseite), Stützen unter der Platte
const maleObjektVorn = (P, yB, zBett, st) => { const hgt = st.zDruck, oy = yB, f = FIL[st.farbe] || FIL.orange;
  if (hgt <= 0.01) return;
  const quader = (x0, x1, y0, y1, z0, z1, farbe, lin2) => { if (z1 <= z0) return; const a = P(x0, oy + y0, zBett + z1), b = P(x1, oy + y0, zBett + z0), top = [P(x0, oy + y1, zBett + z1), P(x1, oy + y1, zBett + z1), P(x1, oy + y0, zBett + z1), P(x0, oy + y0, zBett + z1)];
    c.beginPath(); top.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = farbe[2]; c.fill();
    c.fillStyle = lin(0, a[1], 0, b[1], [farbe[1], farbe[0]]); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    if (lin2) { c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip(); c.fillStyle = 'rgba(0,0,0,.12)'; const dz = Math.max(1.2, (P(0, 0, 0)[1] - P(0, 0, 1)[1])); for (let yy = b[1]; yy > a[1]; yy -= dz) c.fillRect(a[0], yy - .5, b[0] - a[0], .6); c.restore(); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .6; c.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  const sz = MOD.fuss[2];
  if (st.stuetz) { const sF = ['#a8a39c', '#d6d1ca', '#ece8e2']; for (const s0 of [-1, 1]) { const x0 = s0 < 0 ? -38 : 17, x1 = s0 < 0 ? -17 : 38; quader(x0, x1, -13, 13, 0, Math.min(hgt, sz), [f[0], f[1], f[2]].map((q, i) => M.mischen(q, '#ffffff', .45)), false);
      const a = P(x0, oy - 13, zBett + Math.min(hgt, sz)), b = P(x1, oy - 13, zBett); c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (let xx = a[0] - 40; xx < b[0]; xx += 5) { c.beginPath(); c.moveTo(xx, b[1]); c.lineTo(xx + 40, a[1]); c.stroke(); } c.restore(); } }
  quader(-15, 15, -15, 15, 0, Math.min(hgt, sz), f, true);
  if (hgt > sz) { if (!st.stuetz && st.fehlerOhneStuetz) { /* hängende Fäden unter der Platte */ c.strokeStyle = f[1]; c.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const xx = i < 7 ? -38 + i * 3 : 17 + (i - 7) * 3, a = P(xx, oy - 10, zBett + sz + 1), sag = 8 + (i * 37) % 12; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + 4, a[1] + sag * 2, a[0] + 8, a[1] + sag * 3); c.stroke(); } }
    quader(-40, 40, -15, 15, sz, hgt, f, true); } };

// ---------------------------------------------------------------------------------------------
// Isometrische Darstellung für Slicer und Weg (Bühnenkoordinaten)
// ---------------------------------------------------------------------------------------------
const ISO = (cx, cy, s) => (x, y, zz) => [cx + (x - y) * .866 * s, cy + (x + y) * .5 * s - zz * s];
const isoQuader = (P, x0, y0, z0, x1, y1, z1, farbe, kanten = true) => { const fl = (pts, f) => { c.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = f; c.fill(); if (kanten) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke(); } };
  fl([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], farbe[1]); fl([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], farbe[0]); fl([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], farbe[2]); };

// ---------------------------------------------------------------------------------------------
// Fehlerbilder (Nahaufnahmen)
// ---------------------------------------------------------------------------------------------
const FEHLER = [
  { id: 'warping', name: 'Warping (Verzug)', frage: 'Die Ecken haben sich vom Druckbett gelöst und nach oben gebogen. Was ist die Ursache?',
    opt: [['Der Kunststoff zieht sich beim Abkühlen zusammen, unten haftet er nicht gut genug.', true], ['Die Düse war verstopft.', false], ['Die Schichten waren zu dünn.', false]],
    abhilfe: 'Druckbett reinigen (fettfrei) und heizen (PLA ≈ 60 °C), erste Schicht langsamer und etwas angedrückt drucken, Rand („Brim“) mitdrucken, Zugluft vermeiden.' },
  { id: 'support', name: 'Fehlender Support', frage: 'Unter den überstehenden Armen hängen Fäden herunter. Was ist die Ursache?',
    opt: [['Die Düse war zu heiß.', false], ['Unter dem Überhang war nichts, worauf die Schicht liegen kann.', true], ['Das Filament war zu dick.', false]],
    abhilfe: 'Im Slicer Stützstrukturen (Support) einschalten oder das Modell anders hinlegen. Überhänge bis etwa 45° gehen ohne Stützen, waagerechte Überhänge nicht.' },
  { id: 'faeden', name: 'Fäden (Stringing)', frage: 'Zwischen den Türmchen hängen feine Fäden wie Spinnweben. Was ist die Ursache?',
    opt: [['Beim Überfahren tropft flüssiger Kunststoff aus der heißen Düse.', true], ['Das Druckbett war zu kalt.', false], ['Der Lüfter war zu stark.', false]],
    abhilfe: 'Rückzug (Retraction) einschalten bzw. erhöhen, Düsentemperatur etwas senken (z. B. 200 statt 215 °C), Filament trocken lagern.' }];
const malFehler = (id, x, y, w, hh, t) => { const dk = L.dunkel(), f = FIL.orange;
  // Druckplatte als Untergrund
  // Hintergrund und Druckplatte (Strukturblech, schräg von oben): Vorderkante bei by
  const by = y + hh * .82, hz = y + hh * .5; c.fillStyle = lin(0, y, 0, hz, ['#2a2f36', '#1b1f24']); c.fillRect(x, y, w, hz - y);
  c.fillStyle = lin(0, hz, 0, y + hh, ['#2a241e', '#4a4036']); c.fillRect(x, hz, w, y + hh - hz); c.fillStyle = 'rgba(214,170,90,.14)'; for (let i = 0; i < 420; i++) { const yy = hz + (i * 53) % (y + hh - hz); c.fillRect(x + (i * 97) % w, yy, 1 + (yy - hz) / 120, 1 + (yy - hz) / 120); }
  const DX = .55, DY = -.38, SL = 3; /* Tiefe → Bild: nach rechts oben */
  // Quader im Schrägbild mit Schichtlinien; lift(x) hebt die Unterkante (Warping)
  const block = (x0, x1, yb, yt, tief, lift) => { const dx = tief * DX, dy = tief * DY, L0 = lift || (() => 0);
    const unten = []; for (let i = 0; i <= 24; i++) { const xx = x0 + (x1 - x0) * i / 24; unten.push([xx, yb - L0((xx - x0) / (x1 - x0))]); }
    c.beginPath(); c.moveTo(x1, yt); c.lineTo(x1 + dx, yt + dy); c.lineTo(x1 + dx, yb + dy - L0(1) * .3); c.lineTo(x1, yb - L0(1)); c.closePath(); c.fillStyle = lin(0, yt, 0, yb, [f[0], M.mischen(f[0], '#000', .25)]); c.fill(); /* rechte Seite */
    c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = yb; yy > yt - 40; yy -= SL) { c.beginPath(); c.moveTo(x1, yy); c.lineTo(x1 + dx, yy + dy); c.lineTo(x1 + dx, yy + dy - .8); c.lineTo(x1, yy - .8); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(x0, yt); c.lineTo(x1, yt); c.lineTo(x1 + dx, yt + dy); c.lineTo(x0 + dx, yt + dy); c.closePath(); c.fillStyle = lin(x0, yt + dy, x1, yt, [f[2], f[1]]); c.fill(); /* Oberseite */
    c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 1; for (let d = -tief; d < x1 - x0 + tief; d += 3) { c.beginPath(); c.moveTo(x0 + d, yt); c.lineTo(x0 + d + dx * .9, yt + dy * .9); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(x0, yt); c.lineTo(x1, yt); unten.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = lin(0, yt, 0, yb, [f[1], M.mischen(f[1], '#000', .12)]); c.fill(); /* Vorderseite */
    c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .9; const n = Math.ceil((yb - yt) / SL); for (let i = 0; i < n; i++) { const fr = i / n; c.beginPath(); for (let j = 0; j <= 24; j++) { const u = j / 24; c.lineTo(x0 + (x1 - x0) * u, yb - i * SL - L0(u) * Math.pow(1 - fr, 2)); } c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.strokeRect(x0, yt, 0, 0); };
  if (id === 'warping') { const x0 = x + w * .2, x1 = x + w * .72, yb = by - 10, lift = u => 22 * Math.pow(Math.abs(u - .5) * 2, 3);
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.moveTo(x0, yb); c.lineTo(x1, yb); c.lineTo(x1 + 70 * DX, yb + 70 * DY); c.lineTo(x0 + 70 * DX, yb + 70 * DY); c.closePath(); c.fill(); /* Schatten im Spalt */
    block(x0, x1, yb, yb - 110, 70, lift);
    M.beschriftung(c, 'Ecke hebt sich vom Bett ab', x0 + 6, yb - 14, x0 - 6, by + 40, { al: 'left', leicht: true }); }
  if (id === 'support') { const xc = x + w * .45, yb = by - 10, tief = 60;
    block(xc - 40, xc + 40, yb, yb - 140, tief);
    c.strokeStyle = f[1]; c.lineWidth = 1.8; for (let i = 0; i < 40; i++) { const links = i < 20, j = i % 20, xx = links ? xc - 175 + j * 7 : xc + 42 + j * 7, d = (i * 37) % tief, sx = xx + d * DX, sy = yb - 140 + d * DY, sag = 25 + (i * 53) % 60;
      c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx + 12, sy + sag * .7, sx - 10, sy + sag, sx + 4 + (i % 3) * 3, sy + sag * 1.25); c.stroke(); }
    block(xc - 175, xc + 175, yb - 140, yb - 172, tief);
    M.beschriftung(c, 'Fäden hängen durch', xc + 120, yb - 90, xc + 200, by + 40, { al: 'center', leicht: true }); }
  if (id === 'faeden') { const yb = by - 10, tief = 34, xa = x + w * .28, xb = x + w * .62;
    block(xa - 24, xa + 24, yb, yb - 170, tief);
    c.strokeStyle = 'rgba(245,150,80,.75)'; c.lineWidth = .7; for (let i = 0; i < 22; i++) { const ya = yb - 160 + (i * 29) % 150, yb2 = ya + (i * 13) % 26 - 8, d = (i * 7) % tief; c.beginPath(); c.moveTo(xa + 24 + d * DX * .5, ya + d * DY * .5); c.quadraticCurveTo((xa + xb) / 2, ya + 24 + (i % 5) * 5, xb - 24 + d * DX * .3, yb2); c.stroke(); }
    block(xb - 24, xb + 24, yb, yb - 170, tief);
    M.beschriftung(c, 'feine Fäden zwischen den Türmen', (xa + xb) / 2, yb - 100, (xa + xb) / 2, y + 40, { al: 'center', leicht: true }); }
};

// ---------------------------------------------------------------------------------------------
// Teile zum Antippen (Weltkoordinaten des Druckers; Box in Bühnenkoordinaten über P)
// ---------------------------------------------------------------------------------------------
const TEILE = [
  { id: 'rahmen', name: 'Rahmen (Aluminiumprofile)', w: [225, 25, 300], lab: [940, 0, 'left'], text: 'Stabiler Rahmen aus Aluminium-Strangpressprofilen mit Nuten. Je steifer der Rahmen, desto genauer der Druck.' },
  { id: 'bett', name: 'Druckbett (beheizt)', w: [90, 'bett', 100], lab: [940, 0, 'left'], text: 'Beheizte Aluminiumplatte mit magnetischer Druckplatte aus Federstahl (PEI-Beschichtung). Die erste Schicht muss gut haften; das Bett wird für PLA auf etwa 60 °C geheizt. Das Bett fährt vor und zurück (Y-Achse).' },
  { id: 'nivellier', name: 'Rändelmuttern zum Ausrichten', w: [-100, 'bettV', 76], lab: [-20, 0, 'right'], text: 'Unter dem Bett sitzen vier Federn mit Rändelmuttern. Damit richtet man das Bett genau parallel zur Düse aus (Abstand etwa ein Blatt Papier).' },
  { id: 'duese', name: 'Düse (Messing, Ø 0,4 mm)', w: ['xN', 0, 'zN'], lab: [940, 0, 'left'], text: 'Aus der feinen Öffnung (0,4 mm) tritt der geschmolzene Kunststoff als dünner Strang. Die Düse ist etwa 200 °C heiß!' },
  { id: 'heizblock', name: 'Heizblock mit Heizpatrone', w: ['xN', 0, 'zN+8'], lab: [-20, 0, 'right'], text: 'Aluminiumblock mit elektrischer Heizpatrone (≈ 40 W) und Temperaturfühler (Thermistor). Die Steuerung regelt die Temperatur auf den eingestellten Wert, z. B. 205 °C für PLA.' },
  { id: 'kuehlkoerper', name: 'Kühlkörper mit Lüfter', w: ['xN', 0, 'zN+30'], lab: [-20, 0, 'right'], text: 'Die Rippen und der Lüfter halten den oberen Teil kühl. Nur in der Düse soll der Kunststoff schmelzen, sonst verstopft der Druckkopf.' },
  { id: 'bauteilluefter', name: 'Bauteillüfter', w: ['xN+28', 0, 'zN+30'], lab: [940, 0, 'left'], text: 'Bläst auf den frisch gedruckten Strang, damit er schnell fest wird – wichtig für Überhänge und feine Details.' },
  { id: 'xmotor', name: 'Schrittmotor X mit Zahnriemen', w: [-238, 0, 'zG+20'], lab: [-20, 0, 'right'], text: 'Schrittmotor: dreht sich in genauen Schritten (200 je Umdrehung). Über ein Zahnrad mit 20 Zähnen und den Zahnriemen (2 mm Teilung) fährt der Druckkopf 40 mm je Umdrehung nach links und rechts (X-Achse).' },
  { id: 'riemen', name: 'Zahnriemen', w: [120, 20, 'zG+22'], lab: [940, 0, 'left'], text: 'Gummiriemen mit Glasfasern und Zähnen. Er überträgt die Drehung des Motors ohne Schlupf auf den Druckkopf.' },
  { id: 'zspindel', name: 'Gewindespindel Z mit Motor', w: [-212, 10, 250], lab: [-20, 0, 'right'], text: 'Der Z-Motor dreht die Gewindespindel (Trapezgewinde, 8 mm je Umdrehung). Eine Messingmutter im X-Träger hebt dabei den ganzen Druckkopf nach jeder Schicht um die Schichthöhe an (z. B. 0,2 mm).' },
  { id: 'extruder', name: 'Extruder (Vorschub Filament)', w: [-279, 30, 400], lab: [-20, 0, 'right'], text: 'Ein Schrittmotor mit gezahntem Förderrad schiebt das Filament durch den Bowdenschlauch zum Druckkopf. Eine Andruckrolle drückt es gegen das Rad.' },
  { id: 'bowden', name: 'Bowdenschlauch (PTFE)', w: [-200, 20, 470], lab: [-20, 0, 'right'], text: 'Glatter Teflonschlauch, in dem das Filament zum Druckkopf gleitet. So muss der schwere Extruder-Motor nicht mitfahren.' },
  { id: 'spule', name: 'Filamentrolle', w: [0, 40, 640], lab: [940, 0, 'left'], text: 'Kunststoffdraht (Filament) mit 1,75 mm Durchmesser, z. B. PLA aus Maisstärke. Eine 1-kg-Rolle ist etwa 330 m lang.' },
  { id: 'steuerung', name: 'Steuerung mit Anzeige', w: [205, -205, 50], lab: [940, 0, 'left'], text: 'Elektronik mit Mikrocontroller: liest den G-Code von der Speicherkarte, steuert Motoren, Heizung und Lüfter. Anzeige: Düse, Bett, Fortschritt.' }];

// ---------------------------------------------------------------------------------------------
L.versuch({ id: 'druck3d', fach: 'technik', bereich: 'Maschinen & Werkzeuge', icon: '🖨️', titel: '3D-Drucker: Schicht für Schicht', jg: '5–10',
  stichworte: '3D-Drucker 3D-Druck FDM FFF Schmelzschichtung Filament PLA PETG Düse Hotend Extruder Druckbett Schrittmotor Zahnriemen Gewindespindel Slicer G-Code STL CAD Infill Füllung Support Stützstruktur Schichthöhe Warping Stringing additive Fertigung',
  kurz: 'Ein FDM-3D-Drucker zum Antippen: Rahmen, Druckbett, Düse, Extruder, Schrittmotoren, Riemen und Gewindespindel. Ein Halter entsteht Schicht für Schicht. Im Slicer Schichten, Füllung und Stützen einstellen und Zeit und Material schätzen. Vom CAD-Modell über STL und G-Code zum Objekt, typische Druckfehler erkennen.',
  start(v) {
    const C = v.canvas(), cv = C.cv;
    let ansicht = 'drucker', t = 0, sel = null, beschr = true, geo = { u: 1, ox: 0, oy: 0 }, boxen = [], knoepfe = [];
    // Druck
    const D = { laeuft: false, z: 0, sh: .2, fuell: .2, stuetz: true, farbe: 'orange', tD: 22, tB: 22, ph: 0, phS: 0, phE: 0, phX: 0, phL: 0, xN: 0, yB: 0, bahnT: 0, fertig: false, ohneStuetzGesehen: false };
    // Slicer, Weg, Fehler
    let schicht = 120, weg = 0, fehler = 'warping', antwort = null; const wegGesehen = new Set(), fehlerRichtig = new Set(), teileGesehen = new Set(); let schaetzGesehen = new Set(), sliceGesehen = false;
    const zielT = () => ({ d: 205, b: 60 });
    const starte = () => { if (D.fertig) { D.z = 0; D.fertig = false; } D.laeuft = true; };
    const neu = () => { D.z = 0; D.fertig = false; D.laeuft = false; };

    v.zeiger(cv, { down: p => { const x = (p.x - geo.ox) / geo.u, y = (p.y - geo.oy) / geo.u;
      const kn = knoepfe.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); if (kn) { kn.fn(); zeigeReg(); v.aktualisiere(); return; }
      const tr = boxen.slice().reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (ansicht === 'drucker') { sel = tr ? tr.id : null; if (tr) teileGesehen.add(tr.id); }
      if (ansicht === 'weg' && tr) { weg = +tr.id; wegGesehen.add(weg); }
      v.aktualisiere(); } });

    // ---------- Hauptschleife ----------
    v.loop(dt => { t += dt; const W = C.w, Hh = C.h, dpr = cv.width / Math.max(1, W); c = C.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Heizen und Drucken (Zeitraffer)
      const Z = zielT(), heizen = D.laeuft || D.z > 0 && !D.fertig; D.tD += ((heizen ? Z.d : 22) - D.tD) * Math.min(1, dt * (heizen ? .5 : .15)); D.tB += ((heizen ? Z.b : 22) - D.tB) * Math.min(1, dt * (heizen ? .35 : .1));
      if (D.laeuft && D.tD > Z.d - 8 && D.tB > Z.b - 6) { D.bahnT += dt * 1.6; D.z += dt * 1.5; D.phX += dt * 9; D.phE += dt * 3; D.phL += dt * 25;
        const umr = umriss(D.z), r0 = umr[0], u = (D.bahnT % 1), pe = 2 * ((r0[2] - r0[0]) + (r0[3] - r0[1])); let d = u * pe; const w = r0[2] - r0[0], dd = r0[3] - r0[1];
        let px, py; if (d < w) { px = r0[0] + d; py = r0[1]; } else if ((d -= w) < dd) { px = r0[2]; py = r0[1] + d; } else if ((d -= dd) < w) { px = r0[2] - d; py = r0[3]; } else { d -= w; px = r0[0]; py = r0[3] - d; }
        D.xN = px; D.yB = -py;
        if (D.z >= MH) { D.z = MH; D.laeuft = false; D.fertig = true; if (!D.stuetz) D.ohneStuetzGesehen = true; zeigeReg(); } }
      else if (!D.laeuft) { D.xN += (0 - D.xN) * Math.min(1, dt * 2); }
      D.phS += D.laeuft ? dt * .05 : 0;
      c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'tec' });
      const u = Math.min(W / 1250, Hh / 770), ox = (W - 1250 * u) / 2, oy = (Hh - 770 * u) / 2; geo = { u, ox, oy }; const k = kl(1 / u, 1, 1.25) / M.schriftFaktor();
      c.save(); c.translate(ox, oy); c.scale(u, u); boxen = []; knoepfe = [];
      if (ansicht === 'drucker') zeichneDrucker(k); else if (ansicht === 'slicer') zeichneSlicer(k); else if (ansicht === 'weg') zeichneWeg(k); else zeichneFehler(k);
      c.restore(); });

    // ---------- Ansicht Drucker ----------
    const zeichneDrucker = k => { const s = .8, X0 = 440, Y0 = 690, rest = 1 - (D.z / MH) * .08;
      const G = malDrucker(X0, Y0, s, { zDruck: D.z, xN: D.xN, yB: D.yB, phS: D.phS, phE: D.phE, phX: D.phX, phL: D.phL, rest, farbe: D.farbe, heiss: D.tD > 60, tD: D.tD, tB: D.tB, fort: D.z / MH, stuetz: D.stuetz, fehlerOhneStuetz: true });
      // Beschriftungen und Tippflächen
      const linksX = 120, rechtsX = 712, P = G.P, wert = (q, i) => (typeof q === 'number' ? q : q === 'xN' ? D.xN : q === 'xN+28' ? D.xN + 28 : q === 'zN' ? G.zN : q === 'zN+8' ? G.zN + 8 : q === 'zN+30' ? G.zN + 30 : q === 'zG+20' ? G.zG + 20 : q === 'zG+22' ? G.zG + 22 : q === 'bett' ? G.yB - 80 : q === 'bettV' ? G.yB - 100 : 0);
      const liste = TEILE.map(q => { const [ax, ay] = P(wert(q.w[0]), wert(q.w[1]), wert(q.w[2])); return { q, text: q.name, x: ax, y: ay, seite: q.lab[2] === 'right' ? 'links' : 'rechts', aktiv: sel === q.id }; });
      if (beschr) { M.beschriftungen(c, liste, { links: linksX + 70, rechts: rechtsX + 20, oben: 70, unten: 740, leicht: true, k, abstand: 30 }); liste.forEach(e => e.box && boxen.push({ id: e.q.id, x: e.box.x - 4, y: e.box.y - 4, w: e.box.w + 8, h: e.box.h + 8 })); }
      liste.forEach(e => boxen.push({ id: e.q.id, x: e.x - 18, y: e.y - 18, w: 36, h: 36 }));
      // Lupe: Düse und Schichten
      lupe(900, 16, 334, 300, k);
      const q = TEILE.find(e => e.id === sel), K = q ? M.karte(c, 900, 330, 334, null, { titel: q.name, text: q.text, aktiv: true, k }) : M.karte(c, 900, 330, 334, null, { titel: '⚠ Heiß!', text: 'Düse ≈ 200 °C, Druckbett ≈ 60 °C: nicht anfassen, auch nach dem Druck nicht gleich. Beim Drucken lüften. Nie unbeaufsichtigt drucken lassen.', farbe: 'warn', k });
      const E = schaetzung(D.sh, D.fuell, D.stuetz), K2 = M.karte(c, 900, K.y + K.h + 12, 334, 136 * k, { titel: 'Druckauftrag', k, farbe: 'tec' }); let y = K2.iy + 2;
      [['Schicht', Math.min(Math.ceil(D.z / D.sh), Math.round(MH / D.sh)) + ' von ' + Math.round(MH / D.sh)], ['Höhe', z(D.z, 1) + ' von ' + MH + ' mm'], ['Düse / Bett', Math.round(D.tD) + ' °C / ' + Math.round(D.tB) + ' °C'], ['Druckzeit (echt)', '≈ ' + zeitText(E.zeit)]].forEach(([a, b]) => { M.text(c, a, K2.ix, y, { k }); M.text(c, b, K2.x + K2.w - 14, y, { k, al: 'right', stufe: 'status' }); y += 21 * k; });
      M.status(c, D.fertig ? 'Fertig gedruckt' + (D.stuetz ? ' – Stützen abbrechen' : ' – ohne Stützen hängen Fäden durch!') : D.laeuft ? (D.tD < 197 || D.tB < 54 ? 'Aufheizen …' : 'Druck läuft – Schicht für Schicht') : 'Drucker bereit',
        D.laeuft ? 'Zeitraffer: Der echte Druck dauert etwa ' + zeitText(E.zeit) + '.' : 'Bauteile antippen · rechts „Drucken“', { k }); };
    // Lupe: Düse legt Strang auf die Schichten
    const lupe = (x, y, w, hh, k) => M.bildfeld(c, x, y, w, hh, () => { const f = FIL[D.farbe], sc = 120; /* px je mm */
      c.fillStyle = lin(0, y, 0, y + hh, ['#252a31', '#15181c']); c.fillRect(x, y, w, hh);
      const basis = y + hh - 36, n = 4, sh = D.sh * sc, bahn = .45 * sc, dx = ((t * (D.laeuft ? 60 : 0)) % bahn);
      for (let i = 0; i < n; i++) { const yy = basis - (i + 1) * sh; for (let xx = x - bahn + dx * (i === n - 1 ? 0 : 0); xx < x + w + bahn; xx += bahn) { const g = c.createRadialGradient(xx + bahn / 2 - 8, yy + sh * .3, 2, xx + bahn / 2, yy + sh / 2, bahn * .6); g.addColorStop(0, f[2]); g.addColorStop(.6, f[1]); g.addColorStop(1, f[0]); c.fillStyle = g; c.beginPath(); c.ellipse(xx + bahn / 2, yy + sh / 2, bahn / 2 + 1, sh / 2 + 1, 0, 0, TAU); c.fill(); } }
      c.fillStyle = lin(0, basis, 0, y + hh, ['#3a3530', '#1f1b17']); c.fillRect(x, basis, w, y + hh - basis);
      // aktuelle Schicht wird gelegt: Düse über der obersten Schicht
      const nx = x + w * .55, top = basis - n * sh, ny = top - sh; const lauf = D.laeuft;
      if (lauf) { c.fillStyle = lin(0, ny, 0, ny + sh, [f[2], f[0]]); c.beginPath(); c.moveTo(x, ny + 2); c.lineTo(nx, ny + 2); c.quadraticCurveTo(nx + 8, ny + sh / 2, nx, ny + sh); c.lineTo(x, ny + sh); c.closePath(); c.fill(); }
      c.beginPath(); c.moveTo(nx - 70, y - 4); c.lineTo(nx + 70, y - 4); c.lineTo(nx + 70, ny - 120); c.lineTo(nx + 34, ny - 70); c.lineTo(nx + 24, ny - 10); c.lineTo(nx - 24, ny - 10); c.lineTo(nx - 34, ny - 70); c.lineTo(nx - 70, ny - 120); c.closePath();
      c.fillStyle = lin(nx - 70, 0, nx + 70, 0, ['#8a6a1e', '#f2d37a', '#d8b55a', '#9c7a26']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = lin(0, ny - 10, 0, ny, ['#d8b55a', '#7c5e18']); c.beginPath(); c.moveTo(nx - 24, ny - 10); c.lineTo(nx + 24, ny - 10); c.lineTo(nx + 12, ny); c.lineTo(nx - 12, ny); c.closePath(); c.fill();
      c.fillStyle = 'rgba(20,20,20,.55)'; c.fillRect(nx - .2 * sc / 2, y, .2 * sc, ny - y - 4); /* Kanal mit Schmelze (Schnitt) */
      c.fillStyle = M.alpha(f[1], .9); c.fillRect(nx - .2 * sc / 2 + 2, y, .2 * sc - 4, ny - y - 4);
      if (D.tD > 60) glut(nx, ny - 60, 90, .25);
      // Maße
      const mf = '#e2e8f0'; c.strokeStyle = mf; c.fillStyle = mf; c.lineWidth = 1.2; const mx = x + 24; c.beginPath(); c.moveTo(mx, top + sh); c.lineTo(mx, top); c.stroke(); c.beginPath(); c.moveTo(mx - 6, top); c.lineTo(mx + 6, top); c.moveTo(mx - 6, top + sh); c.lineTo(mx + 6, top + sh); c.stroke();
      M.text(c, 'Schicht ' + z(D.sh, 1) + ' mm', mx + 10, top + sh / 2 + 5, { stufe: 'leicht', k, halo: true });
      M.text(c, 'Düse Ø 0,4 mm', nx + 44, ny - 64, { stufe: 'leicht', k, halo: true }); M.text(c, Math.round(D.tD) + ' °C', nx - 40, ny - 40, { stufe: 'leicht', al: 'right', k, halo: true, farbe: M.hd('#fdba74', '#fdba74') });
      if (lauf) { const fy = ny - 26; c.strokeStyle = '#93c5fd'; c.fillStyle = c.strokeStyle; c.lineWidth = 3; c.beginPath(); c.moveTo(nx + 40, fy); c.lineTo(nx + 90, fy); c.stroke(); c.beginPath(); c.moveTo(nx + 100, fy); c.lineTo(nx + 88, fy - 7); c.lineTo(nx + 88, fy + 7); c.closePath(); c.fill(); M.text(c, 'Fahrtrichtung', nx + 40, fy - 10, { stufe: 'leicht', k, halo: true, farbe: '#93c5fd' }); }
    }, { titel: 'Lupe: Düse und Schichten', k });

    // ---------- Ansicht Slicer ----------
    const zeichneSlicer = k => { sliceGesehen = true; const N = Math.round(MH / D.sh), sn = Math.min(schicht, N), zz = sn * D.sh, f = FIL[D.farbe];
      // links: Modell isometrisch, Schichten bis zur gewählten Höhe, darüber durchsichtig
      M.bildfeld(c, 16, 60, 560, 520, () => { c.fillStyle = M.hd('#e7ecf1', '#1b2128'); c.fillRect(16, 60, 560, 520); const P = ISO(296, 420, 3.6);
        // Druckplatte
        const pl = [P(-60, -45, 0), P(60, -45, 0), P(60, 45, 0), P(-60, 45, 0)]; c.beginPath(); pl.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = M.hd('#cbd3db', '#2c333c'); c.fill(); c.strokeStyle = M.hd('#94a3b8', '#475569'); c.stroke();
        c.strokeStyle = M.hd('rgba(100,116,139,.35)', 'rgba(148,163,184,.18)'); c.lineWidth = 1; for (let i = -60; i <= 60; i += 10) { c.beginPath(); c.moveTo(...P(i, -45, 0)); c.lineTo(...P(i, 45, 0)); c.stroke(); } for (let j = -45; j <= 45; j += 10) { c.beginPath(); c.moveTo(...P(-60, j, 0)); c.lineTo(...P(60, j, 0)); c.stroke(); }
        const sF = [M.mischen(f[0], '#888', .5), M.mischen(f[1], '#999', .5), M.mischen(f[2], '#bbb', .5)];
        if (D.stuetz) isoQuader(P, -38, -13, 0, -17, 13, Math.min(zz, MOD.fuss[2]), sF);
        isoQuader(P, -15, -15, 0, 15, 15, Math.min(zz, MOD.fuss[2]), f); if (D.stuetz) isoQuader(P, 17, -13, 0, 38, 13, Math.min(zz, MOD.fuss[2]), sF); if (zz > MOD.fuss[2]) isoQuader(P, -40, -15, MOD.fuss[2], 40, 15, zz, f);
        // Schichtlinien auf den sichtbaren Flächen
        c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .7; for (let hz = 2; hz < zz; hz += 2) { const r = umriss(hz)[0]; c.beginPath(); c.moveTo(...P(r[0], r[3], hz)); c.lineTo(...P(r[2], r[3], hz)); c.lineTo(...P(r[2], r[1], hz)); c.stroke(); }
        // Rest durchsichtig
        c.globalAlpha = .18; if (zz < MOD.fuss[2]) isoQuader(P, -15, -15, zz, 15, 15, MOD.fuss[2], ['#94a3b8', '#cbd5e1', '#e2e8f0']); isoQuader(P, -40, -15, Math.max(zz, MOD.fuss[2]), 40, 15, MH, ['#94a3b8', '#cbd5e1', '#e2e8f0']); c.globalAlpha = 1;
        const r = umriss(zz)[0]; c.strokeStyle = M.fach(); c.lineWidth = 2.5; c.beginPath(); [P(r[0], r[1], zz), P(r[2], r[1], zz), P(r[2], r[3], zz), P(r[0], r[3], zz)].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.stroke();
        M.text(c, 'Schicht ' + sn + ' von ' + N + ' · Höhe ' + z(zz, 1) + ' mm', 36, 560, { stufe: 'status', k, halo: true }); }, { titel: 'Modell in Schichten zerlegt', k });
      // rechts: die gewählte Schicht von oben – Wände, Füllung, Stützen
      M.bildfeld(c, 592, 60, 642, 330, () => { c.fillStyle = M.hd('#e7ecf1', '#1b2128'); c.fillRect(592, 60, 642, 330); const cx = 913, cy = 225, sc = 6.4, R = q => [cx + q[0] * sc, cy - q[1] * sc];
        const r = umriss(zz)[0], [a0, b0] = R([r[0], r[3]]), [a1, b1] = R([r[2], r[1]]), wW = .45 * sc;
        const fw = M.hd(M.mischen(f[1], '#000', .2), f[1]);
        if (D.stuetz && zz < MOD.fuss[2]) for (const [x0, x1] of [[-38, -17], [17, 38]]) { const [p0, q0] = R([x0, 13]), [p1, q1] = R([x1, -13]); c.strokeStyle = M.hd('#7c8a99', '#94a3b8'); c.lineWidth = 2; c.beginPath(); for (let xx = p0, i = 0; xx <= p1; xx += 9, i++) { c.lineTo(xx, i % 2 ? q0 : q1); } c.stroke(); c.setLineDash([4, 4]); c.strokeRect(p0, q0, p1 - p0, q1 - q0); c.setLineDash([]); }
        c.strokeStyle = fw; c.lineWidth = wW; for (let i = 0; i < 2; i++) c.strokeRect(a0 + wW * (i + .5), b0 + wW * (i + .5), a1 - a0 - wW * (2 * i + 1), b1 - b0 - wW * (2 * i + 1));
        const dicht = (zz < 4 * D.sh || zz > MOD.fuss[2] - 4 * D.sh && zz < MOD.fuss[2] && false || zz > MH - 4 * D.sh) ? 1 : D.fuell; const ab = dicht >= 1 ? wW : Math.max(wW * 1.2, 2 * .45 / Math.max(.05, dicht) * sc);
        c.save(); c.beginPath(); c.rect(a0 + 2 * wW, b0 + 2 * wW, a1 - a0 - 4 * wW, b1 - b0 - 4 * wW); c.clip(); c.strokeStyle = M.alpha(fw, .9); c.lineWidth = wW * .8; const dir = Math.round(zz / D.sh) % 2 ? 1 : -1;
        for (let d = -800; d < 800; d += ab) { c.beginPath(); c.moveTo(cx + d - 400, cy + 400 * dir); c.lineTo(cx + d + 400, cy - 400 * dir); c.stroke(); } c.restore();
        M.text(c, dicht >= 1 ? 'Boden/Deckel: ganz gefüllt' : 'Füllung ' + Math.round(D.fuell * 100) + ' % (Gitter, je Schicht gedreht)', 612, 372, { stufe: 'leicht', k, halo: true });
        M.text(c, 'Wand: 2 Bahnen à 0,45 mm', 1214, 372, { stufe: 'leicht', al: 'right', k, halo: true }); }, { titel: 'Schicht von oben', k });
      const E = schaetzung(D.sh, D.fuell, D.stuetz); schaetzGesehen.add(D.sh + '|' + D.fuell + '|' + D.stuetz);
      const K = M.karte(c, 592, 404, 642, 166 * k, { titel: 'Schätzung des Slicers', k, farbe: 'tec' }); let y = K.iy + 4;
      [['Druckzeit', '≈ ' + zeitText(E.zeit)], ['Material', '≈ ' + z(E.masse, 0) + ' g PLA (' + z(E.laenge, 1) + ' m Filament)'], ['davon Stützen', D.stuetz ? '≈ ' + z(E.VS / 1000 * 1.24, 0) + ' g' : 'keine'], ['Materialkosten (25 €/kg)', '≈ ' + z(E.kosten, 2) + ' €'], ['Einstellung', z(D.sh, 1) + ' mm Schichthöhe · ' + Math.round(D.fuell * 100) + ' % Füllung']].forEach(([a, b]) => { M.text(c, a, K.ix, y, { k }); M.text(c, b, K.x + K.w - 14, y, { k, al: 'right', stufe: 'status' }); y += 22 * k; });
      M.karte(c, 16, 594, 560, null, { titel: 'Probiere aus', text: 'Vergleiche 0,1 mm und 0,3 mm Schichthöhe sowie 10 % und 50 % Füllung. Was ändert sich bei Zeit und Material? Schalte die Stützen aus und sieh dir Schicht 181 an.', k });
      M.status(c, 'Slicer: Das Modell wird in Schichten zerlegt', 'Schicht, Schichthöhe, Füllung und Stützen rechts einstellen', { k }); };

    // ---------- Ansicht Vom Modell zum Objekt ----------
    const SCHRITTE = [
      { n: 'CAD-Modell', t: 'Am Computer wird das Teil mit einem CAD-Programm konstruiert: Grundkörper, Maße, Bohrungen. So wie beim technischen Zeichnen, nur dreidimensional.', fakt: 'Maße hier: Fuß 30 × 30 × 36 mm, Platte 80 × 30 × 8 mm.' },
      { n: 'STL-Datei', t: 'Das Modell wird als STL-Datei gespeichert: Die Oberfläche besteht nur noch aus vielen kleinen Dreiecken. Runde Flächen werden dabei eckig angenähert.', fakt: 'Dieser Quader-Halter braucht nur 28 Dreiecke, eine Kugel oft Tausende.' },
      { n: 'Slicer', t: 'Das Slicer-Programm „schneidet“ das Modell in waagerechte Schichten und plant für jede Schicht die Bahnen der Düse: Wände, Füllung, Stützen.', fakt: 'Bei 0,2 mm Schichthöhe: 44 mm : 0,2 mm = 220 Schichten.' },
      { n: 'G-Code', t: 'Der Slicer schreibt die Bahnen als G-Code: eine lange Liste von Befehlen mit Koordinaten, Temperatur und Vorschub. Die Datei kommt auf die Speicherkarte.', fakt: 'G1 X10 Y5 E0.4 heißt: fahre geradlinig nach X 10, Y 5 und fördere dabei 0,4 mm Filament.' },
      { n: 'Druck', t: 'Der Drucker arbeitet den G-Code Zeile für Zeile ab: aufheizen, Schicht für Schicht drucken, abkühlen. Danach Stützen entfernen.', fakt: 'Additive Fertigung: Material wird aufgebaut – beim Drehen und Fräsen wird es abgetragen.' }];
    const zeichneWeg = k => { const bw = 226, gap = 18, y0 = 70, bh = 230;
      SCHRITTE.forEach((s2, i) => { const x0 = 16 + i * (bw + gap), akt = i === weg;
        M.bildfeld(c, x0, y0, bw, bh, () => { c.fillStyle = M.hd('#e7ecf1', '#1b2128'); c.fillRect(x0, y0, bw, bh); bildWeg(i, x0 + bw / 2, y0 + bh / 2 + 16, k); }, { titel: (i + 1) + ' ' + s2.n, k });
        if (akt) M.markiere(c, x0, y0, bw, bh); boxen.push({ id: String(i), x: x0, y: y0, w: bw, h: bh });
        if (i < 4) { const ax = x0 + bw + 2, ay = y0 + bh / 2; c.fillStyle = M.fach(); c.beginPath(); c.moveTo(ax, ay - 8); c.lineTo(ax + gap - 4, ay); c.lineTo(ax, ay + 8); c.closePath(); c.fill(); } });
      const s2 = SCHRITTE[weg]; const K = M.karte(c, 16, 320, 1218, null, { titel: (weg + 1) + '. ' + s2.n, text: s2.t, k, aktiv: true });
      M.merke(c, 16, K.y + K.h + 12, 1218, null, { titel: 'Beispiel', text: s2.fakt, k });
      if (weg === 3) { const yy = K.y + K.h + 100; M.bildfeld(c, 16, yy, 1218, 770 - yy - 10, () => { c.fillStyle = '#0d1117'; c.fillRect(16, yy, 1218, 770 - yy - 10); c.font = M.font(15 * k, 400, M.MONO); c.textAlign = 'left';
        const zl = [['M104 S205', 'Düse auf 205 °C heizen'], ['M140 S60', 'Bett auf 60 °C heizen'], ['G28', 'alle Achsen zum Nullpunkt fahren'], ['G1 Z0.2 F600', 'Düse auf 0,2 mm Höhe'], ['G1 X85 Y95 E2.1 F1800', 'Bahn drucken, 2,1 mm Filament fördern'], ['G1 X115 Y95 E3.2', '…']];
        zl.forEach(([a, b], i) => { c.fillStyle = '#7ee787'; c.fillText(a, 40, yy + 34 + i * 24); c.fillStyle = '#8b949e'; c.fillText('; ' + b, 330, yy + 34 + i * 24); }); }); }
      else M.text(c, 'Mehr zum Konstruieren mit Maßen: Versuch „Technisches Zeichnen: Dreitafelprojektion“.', 16, 752, { stufe: 'hinweis', k });
      M.status(c, 'Vom Modell zum Objekt', 'Tippe auf einen Schritt.', { k }); };
    const bildWeg = (i, cx, cy, k) => { const P = ISO(cx, cy + 30, 1.35), f = FIL[D.farbe], blau = ['#5b7fa8', '#8fb3d9', '#c9dcf0'];
      if (i === 0) { isoQuader(P, -15, -15, 0, 15, 15, 36, blau); isoQuader(P, -40, -15, 36, 40, 15, 44, blau); c.strokeStyle = M.hd('#334155', '#e2e8f0'); c.fillStyle = c.strokeStyle; c.lineWidth = 1; const a = P(-40, 15, 52), b = P(40, 15, 52); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); M.text(c, '80', (a[0] + b[0]) / 2 - 8, (a[1] + b[1]) / 2 - 4, { stufe: 'achse', k, farbe: c.strokeStyle }); }
      if (i === 1) { const kante = (p) => { c.beginPath(); p.forEach((q, j) => (j ? c.lineTo(...P(...q)) : c.moveTo(...P(...q)))); c.closePath(); c.fillStyle = M.hd('rgba(148,163,184,.25)', 'rgba(148,163,184,.15)'); c.fill(); c.strokeStyle = M.hd('#334155', '#cbd5e1'); c.lineWidth = .9; c.stroke(); };
        for (const [x0, y0, z0, x1, y1, z1] of [[-15, -15, 0, 15, 15, 36], [-40, -15, 36, 40, 15, 44]]) { kante([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1]]); kante([[x0, y1, z0], [x1, y1, z1], [x0, y1, z1]]); kante([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); kante([[x1, y0, z0], [x1, y1, z1], [x1, y0, z1]]); kante([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1]]); kante([[x0, y0, z1], [x1, y1, z1], [x0, y1, z1]]); } }
      if (i === 2) { for (let hz = 0; hz < 44; hz += 4) { const r = umriss(hz + 2)[0]; isoQuader(P, r[0], r[1], hz, r[2], r[3], hz + 3, f); } }
      if (i === 3) { c.fillStyle = '#0d1117'; L.rr(c, cx - 90, cy - 70, 180, 130, 8); c.fill(); c.font = M.font(12 * k, 400, M.MONO); c.textAlign = 'left'; ['G28', 'G1 Z0.2', 'G1 X85 Y95 E2.1', 'G1 X115 Y95 E3.2', 'G1 X115 Y125 E4.3', '…'].forEach((s2, j) => { c.fillStyle = '#7ee787'; c.fillText(s2, cx - 78, cy - 48 + j * 19); }); }
      if (i === 4) { isoQuader(P, -15, -15, 0, 15, 15, 36, f); isoQuader(P, -40, -15, 36, 40, 15, 44, f); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .6; for (let hz = 1; hz < 44; hz += 1.2) { const r = umriss(hz)[0]; c.beginPath(); c.moveTo(...P(r[0], r[3], hz)); c.lineTo(...P(r[2], r[3], hz)); c.lineTo(...P(r[2], r[1], hz)); c.stroke(); } } };

    // ---------- Ansicht Druckfehler ----------
    const zeichneFehler = k => { const F = FEHLER.find(q => q.id === fehler);
      M.bildfeld(c, 16, 60, 700, 440, () => malFehler(fehler, 16, 60, 700, 440, t), { titel: F.name, k });
      const K = M.karte(c, 734, 60, 500, null, { titel: 'Was ist die Ursache?', text: F.frage, k, farbe: 'tec' }); let y = K.y + K.h + 12;
      F.opt.forEach(([txt, ok], i) => { const gew = antwort === i, b = M.karte(c, 734, y, 500, null, { titel: String.fromCharCode(65 + i) + ')', text: txt, k, aktiv: gew, farbe: gew ? (ok ? 'gut' : 'warn') : null }); knoepfe.push({ x: b.x, y: b.y, w: b.w, h: b.h, fn: () => { antwort = i; if (ok) fehlerRichtig.add(fehler); } }); y += b.h + 8; });
      if (antwort != null) { const ok = F.opt[antwort][1]; M.karte(c, 734, y + 4, 500, null, { titel: ok ? '✓ Richtig – so hilft man:' : '✗ Noch nicht. Tipp: Was passiert mit warmem Kunststoff?', text: ok ? F.abhilfe : 'Schau dir das Bild genau an und versuche es noch einmal.', k, farbe: ok ? 'gut' : 'warn' }); }
      M.karte(c, 16, 516, 700, null, { titel: '⚠ Sicherheit am 3D-Drucker', text: 'Düse ≈ 200 °C und Druckbett ≈ 60 °C – Verbrennungsgefahr, auch kurz nach dem Druck. Beim Schmelzen entstehen feinste Partikel und Gerüche: Raum lüften, Drucker nicht direkt neben dem Arbeitsplatz. Nicht unbeaufsichtigt drucken. Fertige Teile mit dem Spachtel vorsichtig vom Bett lösen.', k, farbe: 'warn' });
      M.status(c, 'Typische Druckfehler erkennen', 'Wähle die Ursache rechts aus.', { k }); };

    // ---------- Regler ----------
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'drucker') reg.append(h('div', { class: 'reihe' }, v.knopf(D.laeuft ? '⏸ Pause' : D.fertig ? '↺ Neu drucken' : '▶ Drucken', () => { if (D.laeuft) D.laeuft = false; else starte(); zeigeReg(); }, 'prim'), v.knopf('⏹ Abbrechen', () => { neu(); zeigeReg(); })),
        v.titel('Stützen (Support)'), v.wahl([['an', '🧱 mit Stützen'], ['aus', 'ohne Stützen']], D.stuetz ? 'an' : 'aus', w => { D.stuetz = w === 'an'; }),
        v.titel('Filament'), v.wahl([['orange', 'PLA orange'], ['weiss', 'PLA weiß']], D.farbe, w => { D.farbe = w; }),
        v.titel('Anzeige'), v.wahl([['an', '🏷 Beschriftung an'], ['aus', 'Beschriftung aus']], beschr ? 'an' : 'aus', w => { beschr = w === 'an'; }),
        v.text('Druck im Zeitraffer. Erst wenn Düse und Bett heiß sind, beginnt der Druck. Der Drucker fährt den Druckkopf in X, das Bett in Y und hebt nach jeder Schicht den Druckkopf in Z.'));
      if (ansicht === 'slicer') { const N = Math.round(MH / D.sh); schicht = Math.min(schicht, N);
        reg.append(v.slider({ label: 'Schicht', min: 1, max: N, step: 1, wert: schicht, onInput: w => { schicht = w; } }),
          v.titel('Schichthöhe'), v.wahl([[.1, '0,1 mm (fein)'], [.2, '0,2 mm'], [.3, '0,3 mm (grob)']], D.sh, w => { const hz = schicht * D.sh; D.sh = w; schicht = Math.max(1, Math.round(hz / w)); zeigeReg(); }),
          v.slider({ label: 'Füllung (Infill)', min: 0, max: 100, step: 5, wert: Math.round(D.fuell * 100), einheit: '%', onInput: w => { D.fuell = w / 100; } }),
          v.titel('Stützen'), v.wahl([['an', '🧱 Stützen an'], ['aus', 'Stützen aus']], D.stuetz ? 'an' : 'aus', w => { D.stuetz = w === 'an'; }),
          v.text('Wand = äußere Bahnen. Füllung = Gitter im Inneren (spart Material und Zeit). Stützen tragen Überhänge und werden nach dem Druck abgebrochen.')); }
      if (ansicht === 'weg') reg.append(v.wahl(SCHRITTE.map((s2, i) => [i, (i + 1) + ' ' + s2.n]), weg, w => { weg = w; wegGesehen.add(w); }), v.text('CAD → STL → Slicer → G-Code → Druck'));
      if (ansicht === 'fehler') reg.append(v.titel('Fehlerbild'), v.wahl(FEHLER.map(q => [q.id, q.name]), fehler, w => { fehler = w; antwort = null; }), v.text('Wähle rechts im Bild die Ursache. Danach erscheint, wie man den Fehler vermeidet.'));
    };
    const ansichtWahl = v.wahl([['drucker', '🖨 Drucker'], ['slicer', '🔪 Slicer'], ['weg', '➡ Vom Modell zum Objekt'], ['fehler', '⚠ Druckfehler und Sicherheit']], ansicht, w => { ansicht = w; sel = null; if (w === 'weg') wegGesehen.add(weg); zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg); zeigeReg();

    v.schritte([
      { text: 'Tippe am Drucker mindestens <b>6 Bauteile</b> an, darunter Düse, Extruder und Gewindespindel Z. Wie gelangt das Filament zur Düse?', pruef: () => teileGesehen.size >= 6 && ['duese', 'extruder', 'zspindel'].every(i => teileGesehen.has(i)) },
      { text: 'Starte den <b>Druck</b>. Beobachte: Welches Teil bewegt sich in X, welches in Y, welches in Z?', pruef: () => D.fertig || D.z > 10 },
      { text: 'Lupe: Wie hoch ist eine Schicht, wie breit die Düse? Wie viele Schichten braucht der 44 mm hohe Halter bei 0,2 mm?', pruef: () => D.z > 20 || D.fertig },
      { text: 'Slicer: Vergleiche <b>drei Einstellungen</b> (Schichthöhe, Füllung). Wovon hängt die Druckzeit am stärksten ab?', pruef: () => schaetzGesehen.size >= 3 },
      { text: 'Drucke einmal <b>ohne Stützen</b>. Was passiert unter der überstehenden Platte?', pruef: () => D.ohneStuetzGesehen },
      { text: 'Vom Modell zum Objekt: Sieh dir alle <b>5 Schritte</b> an.', pruef: () => wegGesehen.size >= 5 },
      { text: 'Druckfehler: Finde für <b>alle drei Fehlerbilder</b> die richtige Ursache.', pruef: () => fehlerRichtig.size >= 3 }]);
    v.auswertung(() => { const E1 = schaetzung(.2, .2, true), E2 = schaetzung(.1, .2, true), E3 = schaetzung(.2, .5, true); return [
      v.tabelle(['Achse', 'bewegt wird', 'Antrieb'], [['X (links/rechts)', 'Druckkopf', 'Schrittmotor + Zahnriemen (40 mm je Umdrehung)'], ['Y (vor/zurück)', 'Druckbett', 'Schrittmotor + Zahnriemen'], ['Z (hoch)', 'X-Träger mit Druckkopf', 'Schrittmotor + Gewindespindel (8 mm je Umdrehung)'], ['E (Filament)', 'Filament', 'Extruder: Schrittmotor + Förderrad']]),
      v.tabelle(['Einstellung', 'Druckzeit', 'Material'], [['0,2 mm, 20 % Füllung', zeitText(E1.zeit), z(E1.masse, 0) + ' g'], ['0,1 mm, 20 % Füllung', zeitText(E2.zeit), z(E2.masse, 0) + ' g'], ['0,2 mm, 50 % Füllung', zeitText(E3.zeit), z(E3.masse, 0) + ' g']]),
      v.merke('Schmelzschichtung (FDM):', 'Ein Kunststoffdraht (Filament) wird in der heißen Düse geschmolzen und als dünner Strang Bahn für Bahn abgelegt. Nach jeder Schicht fährt die Düse um die Schichthöhe nach oben. So entsteht das Objekt Schicht für Schicht (additive Fertigung).'),
      v.merke('Vom Modell zum Objekt:', 'CAD-Modell → STL-Datei (Oberfläche aus Dreiecken) → Slicer (Schichten, Bahnen, Füllung, Stützen) → G-Code (Befehle für den Drucker) → Druck.'),
      v.merke('Zeit und Material:', 'Dünnere Schichten ergeben glattere Flächen, dauern aber länger (doppelt so viele Schichten). Mehr Füllung macht das Teil stabiler, braucht aber mehr Material und Zeit. Überhänge brauchen Stützen.'),
      v.merke('Sicherheit:', 'Düse ≈ 200 °C, Bett ≈ 60 °C: nicht berühren. Raum lüften, nicht unbeaufsichtigt drucken, Teile mit dem Spachtel vom Körper weg lösen.'),
      v.text('Weiter: „Technisches Zeichnen: Dreitafelprojektion“ (Maße fürs CAD-Modell), „Drehmaschine und Fräsmaschine“ (abtragende Fertigung).')]; });
    v.intern = { zustand: () => ({ ansicht, z: D.z, laeuft: D.laeuft, fertig: D.fertig, tD: D.tD, sel, schicht, weg, fehler, antwort }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); zeigeReg(); } if ('sel' in o) sel = o.sel; if (o.z != null) D.z = o.z; if (o.heiss) { D.tD = 205; D.tB = 60; } if (o.laeuft != null) D.laeuft = o.laeuft;
        if (o.stuetz != null) D.stuetz = o.stuetz; if (o.fertig) { D.z = MH; D.fertig = true; D.laeuft = false; } if (o.sh) D.sh = o.sh; if (o.fuell != null) D.fuell = o.fuell; if (o.schicht) schicht = o.schicht; if (o.weg != null) weg = o.weg;
        if (o.fehler) fehler = o.fehler; if ('antwort' in o) antwort = o.antwort; if (o.farbe) D.farbe = o.farbe; if (o.xN != null) D.xN = o.xN; if (o.yB != null) D.yB = o.yB; if (o.beschr != null) beschr = o.beschr; } };
  }
});
})();
