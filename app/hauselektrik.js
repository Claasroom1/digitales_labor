// Digitales Labor – Elektroinstallation im Haus (Technik, Haustechnik): Lichtschaltungen (Aus-, Wechsel-, Kreuzschaltung),
// Schutzkontaktsteckdose mit Schutzmaßnahmen (Schutzleiter, Leitungsschutzschalter, FI/RCD 30 mA) und der Weg von Strom, Wasser und Gas ins Haus.
// Eigene Zeichnungen (Canvas 2D), keine fremden Bilder. Fachlicher Rahmen auf Schulniveau: Leiterfarben nach DIN VDE (L braun/schwarz/grau,
// N blau, PE grün-gelb), Installationszonen nach DIN 18015-3, Schaltzeichen nach DIN EN 60617, 230 V / 400 V, 50 Hz, TN-C-S-Netz.
// Keine Arbeitsanleitung: Arbeiten an der Hausinstallation dürfen nur Elektrofachkräfte ausführen (Gas/Wasser: Installateur).
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const B = 1250, HO = 770, PI = Math.PI;
const LF = { L: '#7a4a22', N: '#1d5fd8', G: '#1e9a3c', Y: '#f1cd1b', gas: '#e8b90c', kalt: '#2b7bd6', warm: '#d23b2e' };

// ---------- kleine Zeichenhelfer ----------
const pfad = (c, p) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); };
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const zufall = s => { s = Math.abs(Math.round(s)) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const laenge = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
const punktAuf = (p, s) => { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= l || i === p.length - 1) { const f = l ? L.clamp(s / l, 0, 1) : 0; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; } s -= l; } return p[0]; };
// runder Strang (Ader, Rohr, Kabel) mit Kontur und Glanzlinie oben links
const strang = (c, p, w, f, glanz = .35) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  pfad(c, p); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = w + 2; c.stroke();
  pfad(c, p); c.strokeStyle = f; c.lineWidth = w; c.stroke();
  if (glanz) { c.translate(-w * .18, -w * .2); pfad(c, p); c.strokeStyle = `rgba(255,255,255,${glanz})`; c.lineWidth = Math.max(.7, w * .26); c.stroke(); }
  c.restore(); };
// isolierte Ader: 'L' braun, 'N' blau, 'PE' grün-gelb (Längsstreifen als Abschnitte), sonst Farbe
const ader = (c, p, art, w = 5) => {
  if (art !== 'PE') { strang(c, p, w, art === 'L' ? LF.L : art === 'N' ? LF.N : art); return; }
  strang(c, p, w, LF.Y, 0); c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; c.setLineDash([w * 1.5, w * 1.1]); pfad(c, p); c.strokeStyle = LF.G; c.lineWidth = w; c.stroke(); c.setLineDash([]);
  c.translate(-w * .18, -w * .2); pfad(c, p); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(.7, w * .26); c.stroke(); c.restore(); };
const text = (c, t, x, y, f = '14px Segoe UI', farbe = '#222', al = 'left') => { c.font = f; c.fillStyle = farbe; c.textAlign = al; c.fillText(t, x, y); c.textAlign = 'left'; };
// Wandputz (Ansicht): leicht körnig
const putz = (c, x, y, w, hh, dk) => { c.fillStyle = lg(c, x, y, x, y + hh, dk ? ['#9c968c', '#857f76'] : ['#f2efe9', '#e3ded4']); c.fillRect(x, y, w, hh);
  const r = zufall(x * 7 + y * 13 + w); for (let i = 0; i < w * hh / 110; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,255,.2)' : 'rgba(90,80,60,.07)'; c.fillRect(x + r() * w, y + r() * hh, 1.3, 1.3); } };
// Putz im Schnitt (Kalkzement-/Gipsputz): hell, feine Punkte
const putzSchnitt = (c, x, y, w, hh) => { c.fillStyle = '#e6e0d3'; c.fillRect(x, y, w, hh); const r = zufall(x + y * 3 + 7); for (let i = 0; i < w * hh / 14; i++) { c.fillStyle = r() < .5 ? 'rgba(120,105,80,.22)' : 'rgba(255,255,255,.5)'; c.fillRect(x + r() * w, y + r() * hh, 1, 1); } };
// Mauerwerk im Schnitt (Ziegel mit Mörtelfugen)
const mauer = (c, x, y, w, hh, sh = 10, sl = 24) => { c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip(); c.fillStyle = '#cfc6b8'; c.fillRect(x, y, w, hh); const r = zufall(x * 3 + y * 5 + 11);
  for (let yy = y, row = 0; yy < y + hh; yy += sh, row++) for (let xx = x - (row % 2) * sl / 2; xx < x + w; xx += sl) { const q = r();
    c.fillStyle = `rgb(${170 + q * 28 | 0},${86 + q * 22 | 0},${56 + q * 16 | 0})`; c.fillRect(xx + 1, yy + 1, sl - 2, sh - 2);
    c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(xx + 1, yy + 1, sl - 2, 1.2); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(xx + 1, yy + sh - 2.2, sl - 2, 1.2); }
  c.restore(); };
// Beton im Schnitt: grau mit Zuschlag (Kies)
const beton = (c, x, y, w, hh, dichte = 1) => { c.fillStyle = lg(c, x, y, x, y + hh, ['#bdbcb5', '#a2a19a']); c.fillRect(x, y, w, hh); const r = zufall(x * 5 + y * 7 + w);
  c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
  for (let i = 0; i < w * hh / 34 * dichte; i++) { const px = x + r() * w, py = y + r() * hh, rr = .5 + r() * 1.7; c.fillStyle = r() < .5 ? 'rgba(90,90,85,.45)' : 'rgba(240,240,232,.6)'; c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); }
  c.restore(); c.strokeStyle = 'rgba(60,60,58,.55)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };
// Erdreich im Schnitt
const erde = (c, x, y, w, hh, dk) => { c.fillStyle = lg(c, x, y, x, y + hh, dk ? ['#6c5238', '#4e3a27'] : ['#9a7650', '#7a5a3a']); c.fillRect(x, y, w, hh); const r = zufall(x * 11 + y + w);
  for (let i = 0; i < w * hh / 60; i++) { const px = x + r() * w, py = y + r() * hh, rr = .6 + r() * 2.2; c.fillStyle = r() < .55 ? 'rgba(50,35,20,.35)' : 'rgba(210,190,150,.35)'; c.beginPath(); c.ellipse(px, py, rr * 1.3, rr, r() * 3, 0, 7); c.fill(); } };
// Holz (Ansicht) als Verlauf
const holzFarbe = (c, x0, x1, dk) => lg(c, x0, 0, x1, 0, dk ? ['#7a5634', '#93683f', '#6e4c2c'] : ['#b5824e', '#cf9b63', '#a8743f']);

// ---------- Geräte und Bauteile (Ansicht) ----------
// Lichtschalter in Unterputz-Ausführung: Rahmen + Wippe. oben = obere Wippenhälfte gedrückt
const wippe = (c, x, y, s, oben) => {
  c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, x - s / 2 + 2, y - s / 2 + 3, s, s, s * .12); c.fill();
  c.fillStyle = lg(c, x - s / 2, y - s / 2, x + s / 2, y + s / 2, ['#ffffff', '#e6e6e0']); L.rr(c, x - s / 2, y - s / 2, s, s, s * .12); c.fill(); c.strokeStyle = 'rgba(70,70,60,.5)'; c.lineWidth = 1; c.stroke();
  const r = s * .34;
  c.fillStyle = oben ? lg(c, 0, y - r, 0, y, ['#c4c4bc', '#e6e6df']) : lg(c, 0, y - r, 0, y, ['#ffffff', '#f4f4ef']); c.fillRect(x - r, y - r, 2 * r, r);
  c.fillStyle = oben ? lg(c, 0, y, 0, y + r, ['#fcfcf8', '#f0f0ea']) : lg(c, 0, y, 0, y + r, ['#e8e8e1', '#c2c2ba']); c.fillRect(x - r, y, 2 * r, r);
  L.rr(c, x - r, y - r, 2 * r, 2 * r, r * .1); c.strokeStyle = 'rgba(60,60,52,.55)'; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.16)'; c.beginPath(); c.moveTo(x - r + 1, y); c.lineTo(x + r - 1, y); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.14)'; if (oben) c.fillRect(x - r, y - r, 2 * r, 2); else c.fillRect(x - r, y, 2 * r, 2); /* Schattenkante der gedrückten Hälfte */
};
// Schutzkontakt-Steckdose (Ansicht, klein)
const steckdoseAnsicht = (c, x, y, s) => {
  c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, x - s / 2 + 2, y - s / 2 + 3, s, s, s * .12); c.fill();
  c.fillStyle = lg(c, x - s / 2, y - s / 2, x + s / 2, y + s / 2, ['#ffffff', '#e4e4de']); L.rr(c, x - s / 2, y - s / 2, s, s, s * .12); c.fill(); c.strokeStyle = 'rgba(70,70,60,.5)'; c.lineWidth = 1; c.stroke();
  const r = s * .3; c.fillStyle = lg(c, 0, y - r, 0, y + r, ['#b9b9b1', '#efefe9']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,60,52,.5)'; c.stroke();
  c.fillStyle = '#3a3a36'; for (const dx of [-.42, .42]) { c.beginPath(); c.arc(x + dx * r, y, r * .13, 0, 7); c.fill(); }
  c.fillStyle = M.metall(c, x - r * .25, 0, r * .5, 0, false, 'chrom'); c.fillRect(x - r * .22, y - r * .98, r * .44, r * .2); c.fillRect(x - r * .22, y + r * .78, r * .44, r * .2);
};
// Tür mit Zarge, Türblatt und Drücker; yb = Oberkante Fußboden
const tuer = (c, x, yb, w, hh, dk, gs) => {
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 6, yb - hh - 4, w + 14, hh + 4);
  c.fillStyle = lg(c, x - 8, 0, x + w + 8, 0, dk ? ['#b7b4ac', '#d8d5cd', '#a9a69e'] : ['#e9e7e1', '#ffffff', '#d9d6cf']); c.fillRect(x - 8, yb - hh - 8, w + 16, hh + 8);
  c.fillStyle = holzFarbe(c, x, x + w, dk); c.fillRect(x, yb - hh, w, hh);
  const r = zufall(x + hh); c.strokeStyle = 'rgba(90,55,25,.22)'; c.lineWidth = 1;
  for (let i = 0; i < 14; i++) { const xx = x + 4 + r() * (w - 8); c.beginPath(); c.moveTo(xx, yb - hh + 3); c.bezierCurveTo(xx + 3, yb - hh * .6, xx - 3, yb - hh * .3, xx + 1, yb - 2); c.stroke(); }
  c.strokeStyle = 'rgba(60,35,15,.5)'; c.strokeRect(x + .5, yb - hh + .5, w - 1, hh - 1);
  const gy = yb - (gs || hh * .52), gx = x + w - w * .12; /* Drücker auf Höhe ≈ 1,05 m */
  c.fillStyle = M.metall(c, gx - 4, 0, 8, 0, false, 'chrom'); L.rr(c, gx - 4, gy - 14, 8, 30, 3); c.fill();
  c.fillStyle = M.metall(c, 0, gy - 3, 0, 6, true, 'chrom'); L.rr(c, gx - 24, gy - 3, 26, 6, 3); c.fill(); c.strokeStyle = 'rgba(40,40,40,.4)'; c.stroke();
};
// Fenster (nachts): Rahmen, Flügel, Glas mit Spiegelung, Fensterbank
const fenster = (c, x, y, w, hh, dk) => {
  c.fillStyle = lg(c, x, 0, x + w, 0, ['#e8e8e3', '#ffffff', '#dcdcd6']); c.fillRect(x - 6, y - 6, w + 12, hh + 12);
  const gl = (gx, gy, gw, gh) => { c.fillStyle = lg(c, gx, gy, gx, gy + gh, ['#0e1a33', '#1f3157', '#2f4670']); c.fillRect(gx, gy, gw, gh);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(gx + gw * .15, gy); c.lineTo(gx + gw * .45, gy); c.lineTo(gx + gw * .1, gy + gh); c.lineTo(gx - gw * .2 > gx ? gx : gx, gy + gh); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(gx + .5, gy + .5, gw - 1, gh - 1); };
  gl(x + 6, y + 6, w / 2 - 10, hh - 12); gl(x + w / 2 + 4, y + 6, w / 2 - 10, hh - 12);
  c.fillStyle = 'rgba(255,255,240,.75)'; c.beginPath(); c.arc(x + w * .78, y + hh * .22, 5, 0, 7); c.fill(); /* Mond */
  c.fillStyle = '#c9c9c2'; c.fillRect(x + w / 2 - 3, y + 6, 6, hh - 12);
  c.fillStyle = M.metall(c, x + w / 2 - 14, 0, 6, 0, false, 'chrom'); c.fillRect(x + w / 2 - 12, y + hh / 2 - 10, 4, 20);
  c.fillStyle = lg(c, 0, y + hh + 6, 0, y + hh + 16, ['#f4f2ec', '#c8c4ba']); c.fillRect(x - 14, y + hh + 6, w + 28, 9); /* Fensterbank */
  c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x - 14, y + hh + 15, w + 28, 3);
};
// Pendelleuchte: Baldachin, Kabel, Metallschirm, Glühlampe/LED-Lampe
const pendel = (c, x, yd, an, l = 84) => {
  c.fillStyle = lg(c, x - 16, 0, x + 16, 0, ['#cfcfc8', '#ffffff', '#b5b5ae']); c.beginPath(); c.ellipse(x, yd, 16, 7, 0, 0, PI); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke();
  c.strokeStyle = '#2b2b2b'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, yd + 6); c.lineTo(x, yd + l); c.stroke();
  const sy = yd + l;
  c.beginPath(); c.moveTo(x - 9, sy); c.bezierCurveTo(x - 20, sy + 4, x - 30, sy + 18, x - 46, sy + 40); c.lineTo(x + 46, sy + 40); c.bezierCurveTo(x + 30, sy + 18, x + 20, sy + 4, x + 9, sy); c.closePath();
  c.fillStyle = lg(c, x - 46, 0, x + 46, 0, ['#2c333b', '#6f7a86', '#a8b2bd', '#46505b', '#20262d']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = an ? '#fff4cf' : '#d5d2c8'; c.beginPath(); c.ellipse(x, sy + 40, 46, 7, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
  const g = c.createRadialGradient(x - 2, sy + 35, 1, x, sy + 37, 11); if (an) { g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#fff1b8'); g.addColorStop(1, '#ffd36b'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#e7e7e2'); g.addColorStop(1, '#a9a9a2'); }
  c.fillStyle = g; c.beginPath(); c.arc(x, sy + 38, 10, 0, PI, false); c.fill();
  return [x, sy + 40];
};
// Deckenleuchte (Opalglas, flach)
const deckenleuchte = (c, x, yd, an, r = 46) => {
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, yd + 2, r + 4, 6, 0, 0, PI); c.fill();
  c.fillStyle = M.metall(c, x - r, 0, 2 * r, 0, false, 'chrom'); c.fillRect(x - r, yd, 2 * r, 5);
  c.beginPath(); c.moveTo(x - r, yd + 5); c.bezierCurveTo(x - r, yd + 26, x + r, yd + 26, x + r, yd + 5); c.closePath();
  const g = c.createLinearGradient(0, yd + 5, 0, yd + 24); if (an) { g.addColorStop(0, '#fffdf1'); g.addColorStop(1, '#ffe49a'); } else { g.addColorStop(0, '#f2f2ee'); g.addColorStop(1, '#c6c6c0'); }
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.stroke(); return [x, yd + 20];
};
// Wandleuchte (Opalglas-Kugel auf Wandplatte)
const wandleuchte = (c, x, y, an) => {
  c.fillStyle = M.metall(c, x - 10, 0, 20, 0, false, 'chrom'); L.rr(c, x - 10, y - 16, 20, 32, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
  const g = c.createRadialGradient(x - 8, y - 8, 2, x, y, 24); if (an) { g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#fff3c6'); g.addColorStop(1, '#f6cf6a'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#dedfd9'); g.addColorStop(1, '#a8a9a2'); }
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + 4, y + 26, 18, 4, 0, 0, 7); c.fill();
  c.fillStyle = g; c.beginPath(); c.arc(x, y + 4, 22, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); return [x, y + 4];
};
const lichtschein = (c, x, y, r, a = .55) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(255,214,140,${a})`); g.addColorStop(.35, `rgba(255,190,100,${a * .35})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
// Unterputz-Abzweigdose (Deckel) für die Röntgen-Ansicht
const abzweigdose = (c, x, y) => { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 1.5, y + 2, 12, 0, 7); c.fill(); c.fillStyle = lg(c, x - 12, y - 12, x + 12, y + 12, ['#f39b4a', '#d96a1c']); c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,30,0,.6)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - 4, y - 4, 4, 0, 7); c.fill(); };

// ---------- Teil 1: Schaltungen ----------
// Räume als Wandansicht (Schnitt durch Decke und Fußboden). Maßstab: Zimmer 200 px/m, Flur 160 px/m, Treppenhaus 110 px/m.
const RAUM = {
  aus: { titel: 'Zimmer: Ausschaltung', decke: 140, boden: 640, schalter: [{ id: 's1', x: 287, y: 430, gr: 30 }], lampe: { x: 350, typ: 'pendel' } },
  wechsel: { titel: 'Treppenhaus: Wechselschaltung', decke: 65, boden: 650, schalter: [{ id: 's1', x: 136, y: 535, gr: 26, name: 'unten (EG)' }, { id: 's2', x: 528, y: 225, gr: 26, name: 'oben (1. OG)' }], lampe: { x: 318, y: 250, typ: 'wand' } },
  kreuz: { titel: 'Flur mit drei Türen: Kreuzschaltung', decke: 250, boden: 650, schalter: [{ id: 's1', x: 194, y: 482, gr: 26 }, { id: 'k', x: 402, y: 482, gr: 26 }, { id: 's2', x: 610, y: 482, gr: 26 }], lampe: { x: 340, typ: 'decke' } } };
const STUFE = { n: 14, x0: 146, g: 25.5, boden: 650, og: 340 }; /* Treppe: 14 Steigungen à 22 cm, Auftritt ≈ 23 cm */

const fussboden = (c, x, y, w, belag, dk) => { // Fußbodenaufbau im Schnitt: Belag, Estrich, Rohdecke
  c.fillStyle = belag === 'fliese' ? lg(c, 0, y, 0, y + 4, ['#d8d4cc', '#b8b3a9']) : holzFarbe(c, x, x + w, dk); c.fillRect(x, y, w, 4);
  if (belag === 'fliese') { c.strokeStyle = 'rgba(0,0,0,.25)'; for (let xx = x + 30; xx < x + w; xx += 30) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + 4); c.stroke(); } }
  c.fillStyle = '#c3bcae'; c.fillRect(x, y + 4, w, 9); c.fillStyle = 'rgba(0,0,0,.1)'; for (let xx = x; xx < x + w; xx += 3) c.fillRect(xx, y + 4 + (xx * 7 % 9), 1, 1);
  c.fillStyle = '#e9e4d6'; c.fillRect(x, y + 13, w, 3); /* Trittschalldämmung */
  beton(c, x, y + 16, w, 20);
};
const sockel = (c, x, y, w) => { c.fillStyle = lg(c, 0, y - 11, 0, y, ['#fbfbf8', '#d5d2ca']); c.fillRect(x, y - 11, w, 11); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y - 12, w, 1); };

const raumStatisch = (c, art, dk) => {
  const R = RAUM[art];
  if (art === 'aus') {
    putz(c, 20, R.decke, 620, R.boden - R.decke, dk); beton(c, 20, R.decke - 28, 620, 28); fussboden(c, 20, R.boden, 620, 'holz', dk); sockel(c, 20, R.boden, 620);
    tuer(c, 70, R.boden, 177, 402, dk, 210); fenster(c, 440, 200, 170, 250, dk); steckdoseAnsicht(c, 300, 580, 28);
  } else if (art === 'kreuz') {
    putz(c, 20, R.decke, 620, R.boden - R.decke, dk); beton(c, 20, R.decke - 24, 620, 24); fussboden(c, 20, R.boden, 620, 'fliese', dk); sockel(c, 20, R.boden, 620);
    for (const x of [44, 252, 460]) tuer(c, x, R.boden, 128, 320, dk, 168);
    steckdoseAnsicht(c, 240, 602, 24);
  } else { // Treppenhaus über zwei Geschosse
    const T = STUFE, r = (T.boden - T.og) / T.n, xOben = T.x0 + (T.n - 1) * T.g;
    putz(c, 20, R.decke, 620, T.boden - R.decke, dk); beton(c, 20, R.decke - 20, 620, 20); fussboden(c, 20, T.boden, 620, 'fliese', dk);
    fussboden(c, xOben, T.og, 640 - xOben, 'fliese', dk); c.fillStyle = '#f0ede6'; c.fillRect(xOben, T.og + 36, 640 - xOben, 4); /* Deckenputz unten */
    sockel(c, 20, T.boden, T.x0 - 20); sockel(c, xOben + 2, T.og, 640 - xOben - 2);
    tuer(c, 26, T.boden, 84, 220, dk, 115); tuer(c, 556, T.og, 84, 220, dk, 115);
    // Treppenlauf: Wange (Holz) unter den Stufen, Tritt- und Setzstufen
    const nase = i => [T.x0 + i * T.g, T.boden - (i + 1) * r];
    c.beginPath(); c.moveTo(T.x0 - 4, T.boden); for (let i = 0; i < T.n; i++) { const [x, y] = nase(i); c.lineTo(x - 4, y); c.lineTo(x + T.g - 4, y); }
    c.lineTo(xOben, T.og + 36); c.lineTo(xOben - 2, T.og + 70); c.lineTo(T.x0 + 40, T.boden); c.closePath();
    c.fillStyle = holzFarbe(c, T.x0, xOben, dk); c.fill(); c.strokeStyle = 'rgba(60,35,15,.55)'; c.lineWidth = 1; c.stroke();
    for (let i = 0; i < T.n - 1; i++) { const [x, y] = nase(i);
      c.fillStyle = '#f4f1ea'; c.fillRect(x - 2, y, 3, r); /* Setzstufe (Kante) */
      c.fillStyle = lg(c, 0, y - 4, 0, y + 1, dk ? ['#a07247', '#7c5331'] : ['#d9a46b', '#a9733f']); c.fillRect(x - 6, y - 4, T.g + 4, 5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 6, y + 1, T.g + 4, 1.2); }
    // Geländer: Handlauf auf ≈ 0,9 m über der Stufenvorderkante, senkrechte Stäbe
    const hy = x => T.boden - r - (x - T.x0) / T.g * r - 99, xa = T.x0 + 6, xe = xOben - 6;
    c.strokeStyle = 'rgba(40,40,40,.75)'; c.lineWidth = 2; for (let i = 0; i < T.n - 1; i += 1) { const [x, y] = nase(i); const xm = x + T.g * .5; c.beginPath(); c.moveTo(xm, y - 4); c.lineTo(xm, hy(xm)); c.stroke(); }
    strang(c, [[xa, hy(xa)], [xe, hy(xe)]], 6, '#8c5a2c', .4); strang(c, [[xe, hy(xe)], [xOben + 60, hy(xe)]], 6, '#8c5a2c', .4);
    text(c, 'Erdgeschoss', 40, T.boden - 236, '600 13px Segoe UI', dk ? '#2a2a2a' : '#555');
    text(c, '1. Obergeschoss', xOben + 8, T.og - 236, '600 13px Segoe UI', dk ? '#2a2a2a' : '#555');
  }
  c.strokeStyle = 'rgba(40,40,40,.5)'; c.lineWidth = 1; c.strokeRect(20.5, R.decke - 28.5, 619, 712 - R.decke);
};

// Zustände der Schaltungen → Lampe an? und Stromweg
const STELL = { aus: ['s1'], wechsel: ['s1', 's2'], kreuz: ['s1', 'k', 's2'] };
const lampeAn = (art, s) => art === 'aus' ? !!s.s1 : art === 'wechsel' ? s.s1 === s.s2 : ((s.k ? 1 - s.s1 : s.s1) === s.s2);
// Stromlaufplan: Leiter als Segmente {p, an (mit L verbunden), typ}, dazu der Stromweg
const PLAN_Y = 220, KO = 180, KU = 260, NY = 384;
const planGeo = (art, s) => {
  const seg = [], on = lampeAn(art, s), yk = q => q ? KU : KO;
  let lx, RX, weg, kont = [], schalterPos = {};
  if (art === 'aus') { lx = 1060; RX = 1180;
    seg.push({ p: [[700, PLAN_Y], [800, PLAN_Y]], an: 1 }, { p: [[880, PLAN_Y], [lx - 22, PLAN_Y]], an: s.s1 });
    kont.push([800, PLAN_Y, 1], [880, PLAN_Y, 0]); schalterPos.s1 = [840, PLAN_Y];
    weg = [[700, PLAN_Y], [800, PLAN_Y], [880, PLAN_Y], [lx - 22, PLAN_Y]];
  } else if (art === 'wechsel') { lx = 1125; RX = 1190; const c1 = 860, c2 = 980, p1 = 790, p2 = 1050;
    seg.push({ p: [[700, PLAN_Y], [p1, PLAN_Y]], an: 1 }, { p: [[c1, KO], [c2, KO]], an: s.s1 === 0 }, { p: [[c1, KU], [c2, KU]], an: s.s1 === 1 }, { p: [[p2, PLAN_Y], [lx - 22, PLAN_Y]], an: on });
    kont.push([p1, PLAN_Y, 1], [c1, KO, 0], [c1, KU, 0], [c2, KO, 0], [c2, KU, 0], [p2, PLAN_Y, 1]); schalterPos.s1 = [825, PLAN_Y]; schalterPos.s2 = [1015, PLAN_Y];
    weg = [[700, PLAN_Y], [p1, PLAN_Y], [c1, yk(s.s1)], [c2, yk(s.s1)], [p2, PLAN_Y], [lx - 22, PLAN_Y]];
  } else { lx = 1135; RX = 1196; const p1 = 740, c1 = 800, ki = 862, ka = 938, c2 = 1000, p2 = 1060, o = s.k ? 1 - s.s1 : s.s1;
    const inL = [s.s1 === 0, s.s1 === 1], outL = s.k ? [inL[1], inL[0]] : inL;
    seg.push({ p: [[700, PLAN_Y], [p1, PLAN_Y]], an: 1 }, { p: [[c1, KO], [ki, KO]], an: inL[0] }, { p: [[c1, KU], [ki, KU]], an: inL[1] },
      { p: [[ka, KO], [c2, KO]], an: outL[0] }, { p: [[ka, KU], [c2, KU]], an: outL[1] }, { p: [[p2, PLAN_Y], [lx - 22, PLAN_Y]], an: on });
    kont.push([p1, PLAN_Y, 1], [c1, KO, 0], [c1, KU, 0], [ki, KO, 0], [ki, KU, 0], [ka, KO, 0], [ka, KU, 0], [c2, KO, 0], [c2, KU, 0], [p2, PLAN_Y, 1]);
    schalterPos.s1 = [770, PLAN_Y]; schalterPos.k = [900, PLAN_Y]; schalterPos.s2 = [1030, PLAN_Y];
    weg = [[700, PLAN_Y], [p1, PLAN_Y], [c1, yk(s.s1)], [ki, yk(s.s1)], [ka, yk(o)], [c2, yk(o)], [p2, PLAN_Y], [lx - 22, PLAN_Y]];
  }
  const nWeg = [[lx + 22, PLAN_Y], [RX, PLAN_Y], [RX, NY], [700, NY]];
  return { seg, on, lx, RX, weg: weg.concat(nWeg), nWeg, kont, schalterPos };
};

// Stromlaufplan zeichnen (DIN EN 60617: Schalter als Kontakt mit Drehpunkt, Leuchte als Kreis mit Kreuz)
const planZeichnen = (c, art, s, dk, t, modus) => {
  const P = planGeo(art, s), ink = dk ? '#dbe3ee' : '#1f2630', tot = dk ? '#8b97a8' : '#4b5563', braun = dk ? '#c58a52' : LF.L, blau = dk ? '#6aa0ff' : LF.N;
  const px = 668, py = 40, pw = 562, ph = 440;
  c.fillStyle = dk ? '#1b222d' : '#ffffff'; L.rr(c, px, py, pw, ph, 12); c.fill(); c.strokeStyle = dk ? '#394456' : '#cfd6e0'; c.lineWidth = 1.2; c.stroke();
  c.strokeStyle = dk ? 'rgba(255,255,255,.04)' : 'rgba(30,60,120,.05)'; c.lineWidth = 1; for (let x = px + 20; x < px + pw; x += 20) { c.beginPath(); c.moveTo(x, py + 50); c.lineTo(x, py + ph - 70); c.stroke(); } for (let y = py + 50; y < py + ph - 70; y += 20) { c.beginPath(); c.moveTo(px + 8, y); c.lineTo(px + pw - 8, y); c.stroke(); }
  text(c, 'Stromlaufplan (aufgelöste Darstellung)', px + 16, py + 28, '700 17px Segoe UI', ink);
  // Klemmen L und N
  text(c, 'L', 684, PLAN_Y + 5, '700 16px Segoe UI', braun); text(c, 'N', 683, NY + 5, '700 16px Segoe UI', blau);
  text(c, '230 V ~ 50 Hz zwischen L und N', 700, NY - 14, '12px Segoe UI', dk ? '#9aa5b8' : '#5f6a7d');
  c.lineCap = 'round';
  for (const g of P.seg) { pfad(c, g.p); c.strokeStyle = g.an ? braun : tot; c.lineWidth = g.an ? 3.6 : 2.2; c.stroke(); }
  pfad(c, P.nWeg); c.strokeStyle = blau; c.lineWidth = 3; c.stroke();
  // Schaltglieder
  const blatt = (x0, y0, x1, y1, an) => { c.strokeStyle = an ? braun : tot; c.lineWidth = an ? 3.6 : 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const y = q => q ? KU : KO;
  if (art === 'aus') blatt(800, PLAN_Y, s.s1 ? 880 : 872, s.s1 ? PLAN_Y : PLAN_Y - 34, 1);
  if (art === 'wechsel') { blatt(790, PLAN_Y, 860, y(s.s1), 1); blatt(1050, PLAN_Y, 980, y(s.s2), s.s1 === s.s2); }
  if (art === 'kreuz') { const inL = [s.s1 === 0, s.s1 === 1], o = s.k ? [inL[1], inL[0]] : inL;
    blatt(740, PLAN_Y, 800, y(s.s1), 1);
    if (!s.k) { blatt(862, KO, 938, KO, inL[0]); blatt(862, KU, 938, KU, inL[1]); }
    else { blatt(862, KO, 938, KU, inL[0]); blatt(862, KU, 938, KO, inL[1]); }
    c.setLineDash([4, 4]); c.strokeStyle = tot; c.lineWidth = 1.2; c.strokeRect(850, KO - 22, 100, KU - KO + 44); c.beginPath(); c.moveTo(900, KO - 22); c.lineTo(900, KO - 2); c.moveTo(900, KU + 2); c.lineTo(900, KU + 22); c.stroke(); c.setLineDash([]);
    blatt(1060, PLAN_Y, 1000, y(s.s2), o[s.s2]); }
  for (const [x, yy, dreh] of P.kont) { c.fillStyle = dreh ? ink : (dk ? '#1b222d' : '#fff'); c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath(); c.arc(x, yy, 4, 0, 7); c.fill(); c.stroke(); }
  // Stromweg-Animation
  if (P.on) {
    if (modus === 'strom') { c.save(); pfad(c, P.weg); c.strokeStyle = 'rgba(245,158,11,.28)'; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke();
      c.setLineDash([2, 18]); c.lineDashOffset = -t * 60; c.strokeStyle = '#f59e0b'; c.lineWidth = 7; c.stroke(); c.restore();
      const Lg = laenge(P.weg); for (let i = 0; i < 4; i++) { const sPos = ((i + .5) / 4 * Lg + t * 60) % Lg, a = punktAuf(P.weg, sPos), b = punktAuf(P.weg, sPos + 4), w = Math.atan2(b[1] - a[1], b[0] - a[0]);
        c.save(); c.translate(a[0], a[1]); c.rotate(w); c.fillStyle = '#d97706'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -6); c.lineTo(-6, 6); c.closePath(); c.fill(); c.restore(); }
    } else { const Lg = laenge(P.weg), aus = Math.sin(t * 2 * PI * .7) * 7; c.fillStyle = '#38bdf8'; c.strokeStyle = dk ? '#0b2540' : '#0c4a6e'; c.lineWidth = 1;
      for (let sPos = 6; sPos < Lg; sPos += 17) { const a = punktAuf(P.weg, L.clamp(sPos + aus, 0, Lg)); c.beginPath(); c.arc(a[0], a[1], 3.2, 0, 7); c.fill(); c.stroke(); } }
  }
  // Leuchte E1
  const lx = P.lx; if (P.on) { const g = c.createRadialGradient(lx, PLAN_Y, 4, lx, PLAN_Y, 46); g.addColorStop(0, 'rgba(255,214,90,.85)'); g.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(lx, PLAN_Y, 46, 0, 7); c.fill(); }
  c.fillStyle = P.on ? '#ffe9a0' : (dk ? '#1b222d' : '#fff'); c.strokeStyle = ink; c.lineWidth = 2.2; c.beginPath(); c.arc(lx, PLAN_Y, 20, 0, 7); c.fill(); c.stroke();
  c.beginPath(); const q = 20 * Math.SQRT1_2; c.moveTo(lx - q, PLAN_Y - q); c.lineTo(lx + q, PLAN_Y + q); c.moveTo(lx + q, PLAN_Y - q); c.lineTo(lx - q, PLAN_Y + q); c.stroke();
  // Bezeichnungen
  const bez = (t1, t2, x, yy) => { text(c, t1, x, yy, '700 14px Segoe UI', ink, 'center'); if (t2) text(c, t2, x, yy + 16, '12px Segoe UI', dk ? '#9aa5b8' : '#5f6a7d', 'center'); };
  if (art === 'aus') bez('S1', 'Ausschalter', 840, PLAN_Y + 46);
  if (art === 'wechsel') { bez('S1', 'Wechselschalter', 822, KU + 34); bez('S2', 'Wechselschalter', 1016, KU + 34); text(c, 'korrespondierende Leitungen', 920, KO - 14, '12px Segoe UI', dk ? '#9aa5b8' : '#5f6a7d', 'center'); }
  if (art === 'kreuz') { bez('S1', 'Wechselschalter', 770, KU + 34); bez('S2', 'Kreuzschalter', 900, KU + 40); bez('S3', 'Wechselschalter', 1040, KU + 34); text(c, s.k ? 'gekreuzt' : 'gerade', 900, KO - 28, '600 12px Segoe UI', dk ? '#9aa5b8' : '#5f6a7d', 'center'); }
  bez('E1', 'Leuchte', lx, PLAN_Y - 52);
  // Legende
  const ly = py + ph - 52; c.lineWidth = 3.6; c.strokeStyle = braun; c.beginPath(); c.moveTo(px + 16, ly); c.lineTo(px + 44, ly); c.stroke();
  text(c, 'unter Spannung (mit L verbunden)', px + 52, ly + 4, '12px Segoe UI', ink);
  c.strokeStyle = blau; c.lineWidth = 3; c.beginPath(); c.moveTo(px + 290, ly); c.lineTo(px + 318, ly); c.stroke(); text(c, 'Neutralleiter N', px + 326, ly + 4, '12px Segoe UI', ink);
  if (modus === 'strom') { c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(px + 30, ly + 22, 4, 0, 7); c.fill(); text(c, 'Stromweg, Pfeile = technische Stromrichtung (+ → −) in einer Halbperiode;', px + 52, ly + 26, '12px Segoe UI', ink); text(c, 'bei Wechselstrom (50 Hz) kehrt sie 100-mal pro Sekunde um.', px + 52, ly + 41, '12px Segoe UI', ink); }
  else { c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(px + 30, ly + 22, 4, 0, 7); c.fill(); text(c, 'Elektronen in Zeitlupe: Sie schwingen nur hin und her (50-mal pro Sekunde),', px + 52, ly + 26, '12px Segoe UI', ink); text(c, 'die Energie gelangt trotzdem über die Leitungen zur Lampe.', px + 52, ly + 41, '12px Segoe UI', ink); }
  return P;
};
// Schaltertabelle unter dem Plan
const NAMEN = { s1: 'S1', k: 'S2', s2: 'S3' };
const stellText = (art, id, w) => art === 'aus' ? (w ? 'ein' : 'aus') : id === 'k' ? (w ? 'gekreuzt' : 'gerade') : (w ? 'Stellung 2' : 'Stellung 1');
const tabZeilen = art => { const ids = STELL[art], n = ids.length, z0 = []; for (let i = 0; i < 1 << n; i++) { const s = {}; ids.forEach((id, j) => { s[id] = (i >> (n - 1 - j)) & 1; }); z0.push(s); } return z0; };
const spalteName = (art, id) => art === 'wechsel' ? (id === 's1' ? 'S1' : 'S2') : art === 'aus' ? 'S1' : NAMEN[id];
const tabelleZeichnen = (c, art, s, dk) => {
  const ids = STELL[art], zeilen = tabZeilen(art), ink = dk ? '#dbe3ee' : '#1f2630', x0 = 668, y0 = 494, cw = 562 / (ids.length + 1), rh = Math.min(26, 220 / (zeilen.length + 1));
  c.fillStyle = dk ? '#1b222d' : '#ffffff'; L.rr(c, x0, y0, 562, rh * (zeilen.length + 1) + 6, 10); c.fill(); c.strokeStyle = dk ? '#394456' : '#cfd6e0'; c.stroke();
  [...ids.map(id => spalteName(art, id)), 'Lampe E1'].forEach((k, i) => text(c, k, x0 + cw * (i + .5), y0 + rh * .72, '700 13px Segoe UI', ink, 'center'));
  zeilen.forEach((zs, r) => { const yy = y0 + rh * (r + 1) + 3, akt = ids.every(id => zs[id] === s[id]), an = lampeAn(art, zs);
    if (akt) { c.fillStyle = dk ? 'rgba(45,212,191,.22)' : 'rgba(15,118,110,.13)'; c.fillRect(x0 + 4, yy, 554, rh - 2); }
    ids.forEach((id, i) => text(c, stellText(art, id, zs[id]), x0 + cw * (i + .5), yy + rh * .68, (akt ? '700 ' : '') + '13px Segoe UI', ink, 'center'));
    text(c, an ? 'leuchtet' : 'aus', x0 + cw * (ids.length + .5), yy + rh * .68, (akt ? '700 ' : '') + '13px Segoe UI', an ? (dk ? '#fcd34d' : '#b45309') : ink, 'center'); });
};
// Röntgenblick: Leitungen unter Putz in den Installationszonen (waagerecht 15–45 cm unter der Decke, senkrecht neben Türen)
const UNTERPUTZ = {
  aus: { kabel: [[[20, 200], [287, 200]], [[287, 200], [287, 418]], [[287, 200], [287, 125], [350, 125], [350, 140]], [[295, 200], [295, 568]]], dosen: [[287, 200]], hinweis: [[30, 190, 'Zuleitung vom Stromkreisverteiler (NYM-J 3 × 1,5 mm²)']] },
  wechsel: { kabel: [[[20, 120], [318, 120]], [[318, 120], [318, 232]], [[318, 120], [136, 120], [136, 523]], [[318, 120], [528, 120], [528, 213]]], dosen: [[318, 120]], hinweis: [[30, 110, 'Zuleitung']] },
  kreuz: { kabel: [[[20, 298], [610, 298]], [[194, 298], [194, 470]], [[402, 298], [402, 470]], [[610, 298], [610, 470]], [[340, 298], [340, 236], [340, 250]]], dosen: [[194, 298], [340, 298], [402, 298], [610, 298]], hinweis: [[30, 288, 'Zuleitung']] } };
const raumDynamisch = (c, art, s, dk, zeig, t) => {
  const R = RAUM[art], an = lampeAn(art, s);
  // Leuchte
  let lp; if (R.lampe.typ === 'pendel') lp = pendel(c, R.lampe.x, R.decke, an); else if (R.lampe.typ === 'decke') lp = deckenleuchte(c, R.lampe.x, R.decke, an); else lp = wandleuchte(c, R.lampe.x, R.lampe.y, an);
  // Röntgenblick
  if (zeig) { const U = UNTERPUTZ[art]; c.save(); c.globalAlpha = .92;
    for (const k of U.kabel) strang(c, k, 6, '#9aa0a6', .35);
    for (const [x, y] of U.dosen) abzweigdose(c, x, y);
    c.globalAlpha = 1; for (const [x, y, tx] of U.hinweis) text(c, tx, x, y, '600 12px Segoe UI', '#3b3f46');
    c.restore(); }
  // Raumhelligkeit: ausgeschaltet ist es dunkel (Nacht), eingeschaltet warmes Licht um die Leuchte
  c.save(); c.beginPath(); c.rect(20, R.decke, 620, R.boden - R.decke);
  if (art === 'wechsel') { c.rect(20, R.decke, 620, 650 - R.decke); }
  c.clip(); if (!an) { c.fillStyle = 'rgba(8,14,32,.5)'; c.fillRect(20, R.decke, 620, 700); } else { const g = c.createRadialGradient(lp[0], lp[1], 10, lp[0], lp[1], 520); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,14,0,.18)'); c.fillStyle = g; c.fillRect(20, R.decke, 620, 700); lichtschein(c, lp[0], lp[1], 300, .5); } c.restore();
  if (an) { c.save(); c.beginPath(); c.rect(20, R.decke, 620, 700); c.clip(); lichtschein(c, lp[0], lp[1], 60, .6); c.restore(); }
  // Schalter (antippbar)
  R.schalter.forEach(sw => { wippe(c, sw.x, sw.y, sw.gr, !!s[sw.id]);
    const pul = .5 + .5 * Math.sin(t * 3); c.strokeStyle = `rgba(45,212,191,${.35 + .35 * pul})`; c.lineWidth = 2.5; c.beginPath(); c.arc(sw.x, sw.y, sw.gr * .95 + 4, 0, 7); c.stroke();
    const nm = art === 'aus' ? 'S1' : art === 'wechsel' ? (sw.id === 's1' ? 'S1' : 'S2') : NAMEN[sw.id];
    c.fillStyle = 'rgba(15,23,42,.78)'; L.rr(c, sw.x - 15, sw.y - sw.gr / 2 - 30, 30, 20, 6); c.fill(); text(c, nm, sw.x, sw.y - sw.gr / 2 - 15, '700 13px Segoe UI', '#fff', 'center'); });
  return an;
};

// ---------- Beschriftungen zum Antippen (Teil 2 und 3) ----------
const chip = (c, x, y, txt, dk, opt = {}) => { c.font = '600 13px Segoe UI'; const w = c.measureText(txt).width + 16, hh = 22, x0 = opt.rechts ? x - w : opt.mitte ? x - w / 2 : x;
  c.fillStyle = opt.akt ? '#0f766e' : (dk ? 'rgba(26,32,43,.93)' : 'rgba(255,255,255,.95)'); L.rr(c, x0, y - hh / 2, w, hh, 7); c.fill();
  c.strokeStyle = opt.farbe || (dk ? '#56667e' : '#8d99aa'); c.lineWidth = opt.farbe ? 2 : 1.2; c.stroke();
  c.fillStyle = opt.akt ? '#fff' : (dk ? '#e8ecf3' : '#182030'); c.textBaseline = 'middle'; c.fillText(txt, x0 + 8, y + .5); c.textBaseline = 'alphabetic';
  return { x: x0, y: y - hh / 2, w, h: hh }; };
// Beschriftung mit Hinweislinie; registriert eine Tippfläche
const beschrift = (c, X, key, tx, ty, px, py, txt, erkl, opt = {}) => { const dk = X.dk;
  c.font = '600 13px Segoe UI'; const w = c.measureText(txt).width + 16, x0 = opt.rechts ? tx - w : opt.mitte ? tx - w / 2 : tx;
  if (px != null) { const ax = px < x0 ? x0 : px > x0 + w ? x0 + w : px; c.strokeStyle = dk ? 'rgba(226,232,240,.85)' : 'rgba(20,28,40,.8)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(ax, ty); c.lineTo(px, py); c.stroke();
    c.fillStyle = dk ? '#e2e8f0' : '#141c28'; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill(); c.strokeStyle = dk ? '#141c28' : '#fff'; c.lineWidth = 1; c.stroke(); }
  const r = chip(c, tx, ty, txt, dk, { ...opt, akt: X.S.aktiv === key });
  X.ziele.push({ ...r, key, titel: opt.titel || txt, erkl }); return r; };
const zielTipp = (q, X, gesehen) => { for (let i = X.ziele.length - 1; i >= 0; i--) { const z = X.ziele[i];
  if (q.x >= z.x - 6 && q.x <= z.x + z.w + 6 && q.y >= z.y - 8 && q.y <= z.y + z.h + 8) { X.S.aktiv = z.key; if (gesehen) gesehen.add(z.key); X.info(z.x + z.w / 2, z.y, z.titel, z.erkl); X.v.aktualisiere(); return true; } }
  X.S.aktiv = null; X.v.amObjektZu(); return false; };
const bez = (p0, p1, p2, p3, n = 16) => { const r = []; for (let i = 0; i <= n; i++) { const s = i / n, a = (1 - s) ** 3, b = 3 * s * (1 - s) ** 2, d = 3 * s * s * (1 - s), e = s ** 3; r.push([a * p0[0] + b * p1[0] + d * p2[0] + e * p3[0], a * p0[1] + b * p1[1] + d * p2[1] + e * p3[1]]); } return r; };
// Kunststoff im Schnitt: Fläche + feine Schraffur (45°)
const schraff = (c, form, farbe, linie = 'rgba(0,0,0,.28)', abst = 6) => { c.save(); form(c); c.fillStyle = farbe; c.fill(); c.clip(); c.strokeStyle = linie; c.lineWidth = .8; c.beginPath(); for (let d = -800; d < 1600; d += abst) { c.moveTo(d, 0); c.lineTo(d + 800, 800); } c.stroke(); c.restore(); form(c); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.2; c.stroke(); };
const rechteck = (x, y, w, hh) => k => { k.beginPath(); k.rect(x, y, w, hh); };
const vieleck = p => k => pfad(k, p);

// ---------- Teil 2a: Schutzkontaktsteckdose im Schnitt ----------
// Maßstab 4,4 px/mm. Wandoberfläche bei WF, Achse bei AY. Dose Ø 60 mm, Tiefe 47 mm; Steckmulde Ø 39 mm, 17,5 mm tief; Stifte Ø 4,8 mm, 19 mm lang.
const WF = 360, AY = 380, DR = 132, DT = 207, MB = WF - 33;
const doseStatisch = (c, dk) => {
  mauer(c, 20, 70, WF - 66 - 20, 620, 15, 36); putzSchnitt(c, WF - 66, 70, 66, 620);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(WF + .5, 70); c.lineTo(WF + .5, 690); c.stroke();
  // Schlitz mit Gips für die Leitung und Gipsbett um die Dose
  const gips = (x, y, w, hh) => { c.fillStyle = '#eeede7'; c.fillRect(x, y, w, hh); const r = zufall(x + y); for (let i = 0; i < w * hh / 20; i++) { c.fillStyle = 'rgba(120,120,110,.18)'; c.fillRect(x + r() * w, y + r() * hh, 1, 1); } };
  gips(246, 70, 52, AY - DR - 70); gips(WF - DT - 12, AY - DR - 12, DT - 54, 2 * DR + 24);
  // Leitung NYM-J 3 × 1,5 mm² (Mantel grau, Ø ≈ 9 mm)
  strang(c, [[272, 70], [272, AY - DR + 6]], 36, '#c9cdd1', .45); c.fillStyle = '#a9aeb3'; c.fillRect(254, AY - DR - 2, 36, 8);
  // Unterputzdose (Kunststoff, orange) im Schnitt
  c.fillStyle = lg(c, WF - DT, 0, WF, 0, ['#211b18', '#3a2f29', '#4a3d34']); c.fillRect(WF - DT, AY - DR, DT, 2 * DR);
  const orange = lg(c, 0, AY - DR, 0, AY + DR, ['#f08a35', '#d9661b', '#f08a35']);
  schraff(c, rechteck(WF - DT, AY - DR, DT, 9), orange, 'rgba(90,30,0,.35)'); schraff(c, rechteck(WF - DT, AY + DR - 9, DT, 9), orange, 'rgba(90,30,0,.35)');
  schraff(c, rechteck(WF - DT, AY - DR, 9, 2 * DR), orange, 'rgba(90,30,0,.35)');
  c.fillStyle = '#3a2f29'; c.fillRect(256, AY - DR - 1, 32, 11); /* Einführung für die Leitung */
  // Adern in der Dose (abisoliert an den Klemmen)
  const sx = 272, sy = AY - DR + 10;
  ader(c, bez([sx - 8, sy], [sx - 12, sy + 60], [WF - 150, AY - 40], [WF - 110, AY - 18]), 'L', 12);
  ader(c, bez([sx, sy], [sx - 2, sy + 110], [WF - 160, AY + 40], [WF - 110, AY + 16]), 'N', 12);
  ader(c, bez([sx + 8, sy], [sx + 10, sy + 20], [WF - 150, AY - 70], [WF - 132, AY - 62]), 'PE', 12);
  // Sockel des Einsatzes (Kunststoff) im Schnitt
  const grau = lg(c, 0, AY - 110, 0, AY + 110, ['#d8d9d4', '#c4c5bf', '#d8d9d4']);
  schraff(c, vieleck([[WF - 150, AY - 104], [WF - 144, AY - 110], [MB, AY - 110], [MB, AY - 13], [WF - 100, AY - 13], [WF - 100, AY + 13], [MB, AY + 13], [MB, AY + 110], [WF - 144, AY + 110], [WF - 150, AY + 104]]), grau);
  schraff(c, rechteck(MB, AY - 110, 33, 24), grau); schraff(c, rechteck(MB, AY + 86, 33, 24), grau);
  // Kontaktbuchse (Messing): Klemmkörper hinten, zwei Federn im Kanal
  c.fillStyle = M.metall(c, 0, AY - 13, 0, 26, true, 'messing'); c.fillRect(WF - 100, AY - 13, 67, 26);
  c.fillStyle = '#2a2622'; c.beginPath(); c.moveTo(MB, AY - 10.5); c.lineTo(WF - 60, AY - 10.5); c.lineTo(WF - 64, AY - 6); c.lineTo(WF - 96, AY - 6); c.lineTo(WF - 96, AY + 6); c.lineTo(WF - 64, AY + 6); c.lineTo(WF - 60, AY + 10.5); c.lineTo(MB, AY + 10.5); c.closePath(); c.fill();
  c.fillStyle = M.metall(c, 0, AY - 30, 0, 60, true, 'messing'); c.fillRect(WF - 118, AY - 30, 20, 60); c.strokeStyle = 'rgba(60,40,0,.6)'; c.strokeRect(WF - 118, AY - 30, 20, 60);
  for (const yy of [AY - 18, AY + 16]) { c.fillStyle = M.metall(c, WF - 116, 0, 16, 0, false, 'chrom'); c.beginPath(); c.arc(WF - 108, yy, 6, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); c.beginPath(); c.moveTo(WF - 112, yy); c.lineTo(WF - 104, yy); c.stroke(); }
  // Schutzkontaktbügel (Federstahl, vernickelt) oben und unten, über einen Bügel hinten mit der PE-Klemme verbunden
  const bueg = sg => { const y = AY + sg * 86, yi = AY + sg * 96; strang(c, [[WF + 40, y], [WF + 24, y - sg * 7], [WF + 8, y], [MB - 4, y], [MB - 8, yi], [WF - 128, yi], [WF - 128, AY]], 5, '#b9c2cb', .6); };
  bueg(-1); bueg(1);
  c.fillStyle = M.metall(c, WF - 140, 0, 24, 0, false, 'chrom'); L.rr(c, WF - 140, AY - 74, 24, 24, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke();
  c.fillStyle = M.metall(c, WF - 134, 0, 12, 0, false, 'stahl'); c.beginPath(); c.arc(WF - 128, AY - 62, 6, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
  // Tragring (Stahlblech) mit Spreizkrallen
  for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, WF - 5, 0, 5, 0, false, 'stahl'); c.fillRect(WF - 5, sg < 0 ? AY - 156 : AY + 110, 5, 46);
    c.fillStyle = M.metall(c, 0, AY + sg * 122 - 3, 0, 6, true, 'stahl'); c.fillRect(WF - 58, AY + sg * 122 - 3, 56, 6); /* Krallenschraube */
    c.fillStyle = '#5b636d'; c.beginPath(); c.moveTo(WF - 62, AY + sg * 118); c.lineTo(WF - 40, AY + sg * 118); c.lineTo(WF - 44, AY + sg * (DR - 9)); c.lineTo(WF - 58, AY + sg * (DR - 9)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke(); }
  // Abdeckung (Rahmen + Zentralplatte, Kunststoff weiß) im Schnitt
  const weiss = lg(c, WF, 0, WF + 44, 0, ['#f6f6f2', '#ffffff', '#e4e4de']);
  for (const sg of [-1, 1]) { const P = [[WF, AY + sg * 176], [WF + 26, AY + sg * 176], [WF + 35, AY + sg * 167], [WF + 35, AY + sg * 122], [WF + 44, AY + sg * 118], [WF + 44, AY + sg * 86], [WF, AY + sg * 86]];
    schraff(c, vieleck(P), weiss, 'rgba(0,0,0,.18)'); }
};
// Stecker (Ansicht von der Seite): beide Stifte liegen hintereinander, Schutzkontakte oben und unten am Körper
const steckerSeite = (c, xF) => {
  const pin = lg(c, 0, AY - 10.5, 0, AY + 10.5, ['#6f7882', '#e9eef2', '#ffffff', '#9aa4ae', '#4e565f']);
  c.fillStyle = pin; c.beginPath(); c.moveTo(xF, AY - 10.5); c.lineTo(xF - 78, AY - 10.5); c.quadraticCurveTo(xF - 84, AY - 10.5, xF - 84, AY - 4); c.lineTo(xF - 84, AY + 4); c.quadraticCurveTo(xF - 84, AY + 10.5, xF - 78, AY + 10.5); c.lineTo(xF, AY + 10.5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke();
  const P = [[xF, AY - 81], [xF + 119, AY - 81], [xF + 130, AY - 101], [xF + 198, AY - 101], [xF + 214, AY - 84], [xF + 250, AY - 26], [xF + 250, AY + 26], [xF + 214, AY + 84], [xF + 198, AY + 101], [xF + 130, AY + 101], [xF + 119, AY + 81], [xF, AY + 81]];
  c.fillStyle = 'rgba(0,0,0,.2)'; c.save(); c.translate(4, 6); pfad(c, P); c.fill(); c.restore();
  pfad(c, P); c.closePath(); c.fillStyle = lg(c, 0, AY - 101, 0, AY + 101, ['#16181b', '#4c525a', '#2a2e33', '#141619', '#0c0d0f']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.8)'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let x = xF + 140; x < xF + 196; x += 9) { c.beginPath(); c.moveTo(x, AY - 97); c.lineTo(x, AY + 97); c.stroke(); } /* Griffrillen */
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(xF + 4, AY - 70, 112, 5);
  for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, 0, AY + sg * 81 - 4, 0, 8, true, 'chrom'); c.fillRect(xF + 6, sg < 0 ? AY - 81 : AY + 75, 56, 6); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(xF + 6, sg < 0 ? AY - 81 : AY + 75, 56, 6); }
  strang(c, [[xF + 250, AY], [xF + 330, AY]], 30, '#202327', .25);
};
// Vorderansicht Steckdose / Stecker / Einsatz von hinten (k = px pro mm)
const doseFront = (c, x, y, k) => { const f = 40 * k;
  c.fillStyle = 'rgba(0,0,0,.22)'; L.rr(c, x - f + 3, y - f + 5, 2 * f, 2 * f, 7 * k); c.fill();
  c.fillStyle = lg(c, x - f, y - f, x + f, y + f, ['#ffffff', '#ececE6', '#d9d9d2']); L.rr(c, x - f, y - f, 2 * f, 2 * f, 7 * k); c.fill(); c.strokeStyle = 'rgba(60,60,52,.5)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = lg(c, x - 25 * k, y - 25 * k, x + 25 * k, y + 25 * k, ['#fbfbf8', '#e6e6e0']); L.rr(c, x - 25 * k, y - 25 * k, 50 * k, 50 * k, 5 * k); c.fill(); c.strokeStyle = 'rgba(60,60,52,.35)'; c.stroke();
  const r = 19.5 * k, g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, '#d7d7d0'); g.addColorStop(.8, '#b7b7af'); g.addColorStop(1, '#8f8f88'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,40,35,.6)'; c.stroke();
  for (const dx of [-9.5, 9.5]) { c.fillStyle = '#c9c9c2'; c.beginPath(); c.arc(x + dx * k, y, 4 * k, 0, 7); c.fill(); c.fillStyle = '#1d1d1b'; c.beginPath(); c.arc(x + dx * k, y, 2.5 * k, 0, 7); c.fill(); }
  for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, x - 5 * k, 0, 10 * k, 0, false, 'chrom'); c.fillRect(x - 5 * k, sg < 0 ? y - r : y + r - 3.5 * k, 10 * k, 3.5 * k); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x - 5 * k, sg < 0 ? y - r : y + r - 3.5 * k, 10 * k, 3.5 * k); }
};
const steckerFront = (c, x, y, k) => { const r = 18.5 * k;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 3, y + 5, 23 * k, 0, 7); c.fill();
  c.fillStyle = lg(c, x - 23 * k, y - 23 * k, x + 23 * k, y + 23 * k, ['#4a5058', '#1a1c20']); c.beginPath(); c.arc(x, y, 23 * k, 0, 7); c.fill(); /* Griff dahinter */
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#50565e'); g.addColorStop(1, '#141619'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.8)'; c.stroke();
  for (const sg of [-1, 1]) { c.fillStyle = '#0b0c0e'; c.fillRect(x - 6 * k, sg < 0 ? y - r : y + r - 3 * k, 12 * k, 3 * k); c.fillStyle = M.metall(c, x - 5 * k, 0, 10 * k, 0, false, 'chrom'); c.fillRect(x - 5 * k, sg < 0 ? y - r + .4 * k : y + r - 2.4 * k, 10 * k, 2 * k); }
  for (const dx of [-9.5, 9.5]) { const p = c.createRadialGradient(x + dx * k - k, y - k, .2 * k, x + dx * k, y, 2.4 * k); p.addColorStop(0, '#ffffff'); p.addColorStop(1, '#7d8792'); c.fillStyle = p; c.beginPath(); c.arc(x + dx * k, y, 2.4 * k, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); }
};
const einsatzHinten = (c, x, y, k) => {
  c.fillStyle = M.metall(c, x - 35.5 * k, 0, 71 * k, 0, false, 'stahl'); L.rr(c, x - 35.5 * k, y - 35.5 * k, 71 * k, 71 * k, 4 * k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x, y, 27 * k, 0, 7); c.fill();
  const g = c.createRadialGradient(x - 8 * k, y - 8 * k, 2 * k, x, y, 26 * k); g.addColorStop(0, '#ececE7'); g.addColorStop(1, '#b4b5ae'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 26 * k, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
  c.fillStyle = M.metall(c, x - 2 * k, 0, 4 * k, 0, false, 'chrom'); c.fillRect(x - 2 * k, y - 22 * k, 4 * k, 44 * k); /* PE-Verbindung zu beiden Bügeln */
  const klemme = (kx, ky, f) => { c.fillStyle = M.metall(c, kx - 5 * k, 0, 10 * k, 0, false, f); L.rr(c, kx - 5 * k, ky - 4 * k, 10 * k, 8 * k, 1.5 * k); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(kx, ky, 1.6 * k, 0, 7); c.fill(); };
  klemme(x - 13 * k, y - 4 * k, 'messing'); klemme(x + 13 * k, y - 4 * k, 'messing'); klemme(x, y + 12 * k, 'chrom');
  ader(c, bez([x - 8 * k, y - 55 * k], [x - 8 * k, y - 35 * k], [x - 16 * k, y - 20 * k], [x - 13 * k, y - 8 * k]), 'L', 2.4 * k);
  ader(c, bez([x + 8 * k, y - 55 * k], [x + 8 * k, y - 35 * k], [x + 16 * k, y - 20 * k], [x + 13 * k, y - 8 * k]), 'N', 2.4 * k);
  ader(c, bez([x, y - 55 * k], [x + 30 * k, y - 30 * k], [x + 26 * k, y + 14 * k], [x + 4 * k, y + 12 * k]), 'PE', 2.4 * k);
  strang(c, [[x, y - 70 * k], [x, y - 55 * k]], 9 * k, '#c9cdd1', .45);
};

// ---------- Teil 2b: Fehlerfall Gehäuseschluss ----------
// Raum (Waschkeller) 220 px/m: Fußboden bei FY. Person 1,65 m (figur.js, s = 22 px pro 10 cm).
const FY = 640, MX = 560, MW = 132, MH = 187, KAN = { L: [[170, 300], [170, 575], [458, 575]], N: [[180, 300], [180, 565], [458, 565]], PE: [[190, 300], [190, 555], [458, 555]] };
const fehlerStatisch = (c, dk) => {
  putz(c, 20, 40, 1210, FY - 40, dk);
  c.fillStyle = lg(c, 0, FY, 0, FY + 6, ['#cfcac0', '#a9a397']); c.fillRect(20, FY, 1210, 6); c.strokeStyle = 'rgba(0,0,0,.25)'; for (let x = 50; x < 1230; x += 60) { c.beginPath(); c.moveTo(x, FY); c.lineTo(x, FY + 6); c.stroke(); }
  c.fillStyle = '#c3bcae'; c.fillRect(20, FY + 6, 1210, 12); beton(c, 20, FY + 18, 1210, 40); erde(c, 20, FY + 58, 1210, 772 - FY - 58, dk);
  // Fundamenterder (Bandstahl in der Bodenplatte) und Verbindung zur Haupterdungsschiene
  c.fillStyle = M.metall(c, 0, FY + 44, 0, 6, true, 'stahl'); c.fillRect(20, FY + 44, 1210, 5); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(20, FY + 44, 1210, 5);
  // Kabelkanal (Kunststoff, Deckel abgenommen)
  const kanal = (x, y, w, hh) => { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 3, y + 4, w, hh); c.fillStyle = lg(c, x, y, x + w, y + hh, ['#f8f8f4', '#dedbd3']); c.fillRect(x, y, w, hh); c.fillStyle = '#c9c6bd'; c.fillRect(x + 4, y + 4, w - 8, hh - 8); c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };
  kanal(158, 300, 44, 290); kanal(158, 546, 300, 44);
  // Aufputz-Steckdose
  c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, 460, 539, 58, 58, 8); c.fill(); c.fillStyle = lg(c, 458, 534, 516, 592, ['#ffffff', '#dddad2']); L.rr(c, 456, 534, 58, 58, 8); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
  // Unterverteilung (vergrößert dargestellt): Gehäuse, Hutschiene
  c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, 46, 66, 260, 240, 8); c.fill();
  c.fillStyle = lg(c, 40, 60, 300, 300, ['#f4f4f0', '#d8d6cf']); L.rr(c, 40, 60, 260, 240, 8); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke();
  c.fillStyle = '#9ea4ab'; c.fillRect(54, 74, 232, 212); c.fillStyle = lg(c, 0, 74, 0, 286, ['#c2c7cc', '#a7adb3']); c.fillRect(56, 76, 228, 208);
  c.fillStyle = M.metall(c, 0, 176, 0, 12, true, 'stahl'); c.fillRect(60, 176, 220, 12);
  // N- und PE-Klemmen
  c.fillStyle = lg(c, 0, 236, 0, 252, ['#5b8def', '#1d4fbf']); c.fillRect(206, 236, 70, 16); c.fillStyle = lg(c, 0, 262, 0, 278, ['#4cc06a', '#1f8a3c']); c.fillRect(206, 262, 70, 16);
  for (let x = 212; x < 276; x += 12) { for (const y of [244, 270]) { c.fillStyle = M.metall(c, x - 3, 0, 6, 0, false, 'chrom'); c.beginPath(); c.arc(x + 2, y, 3.5, 0, 7); c.fill(); } }
  c.fillStyle = LF.Y; for (let x = 206; x < 276; x += 14) c.fillRect(x, 262, 7, 16);
  text(c, 'N', 280, 249, '700 11px Segoe UI', '#1d4fbf'); text(c, 'PE', 280, 275, '700 11px Segoe UI', '#1f8a3c');
};
// Reiheneinbaugerät (FI oder LS) in Vorderansicht mit Schaltknebel
const reg_geraet = (c, x, y, w, hh, beschr, an, fi, ausgeloest) => {
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 2, y + 3, w, hh);
  c.fillStyle = lg(c, x, 0, x + w, 0, ['#e9e9e5', '#ffffff', '#d6d6d0']); c.fillRect(x, y, w, hh); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(x + .5, y + .5, w - 1, hh - 1);
  c.fillStyle = lg(c, 0, y + hh * .3, 0, y + hh * .7, ['#d4d4ce', '#f2f2ee']); c.fillRect(x + 3, y + hh * .3, w - 6, hh * .4);
  for (let i = 0; i < (fi ? 4 : 2); i++) { const sx = x + (i + .5) * w / (fi ? 4 : 2); c.fillStyle = M.metall(c, sx - 4, 0, 8, 0, false, 'chrom'); c.beginPath(); c.arc(sx, y + 9, 4.2, 0, 7); c.arc(sx, y + hh - 9, 4.2, 0, 7); c.fill(); }
  const kx = x + w / 2 - 8, ky = y + hh / 2; c.fillStyle = '#4b5563'; c.fillRect(kx - 2, ky - 22, 20, 44);
  c.fillStyle = fi ? lg(c, kx, 0, kx + 16, 0, ['#2563eb', '#1e3a8a']) : lg(c, kx, 0, kx + 16, 0, ['#334155', '#0f172a']);
  if (an) c.fillRect(kx, ky - 20, 16, 22); else c.fillRect(kx, ky - 2, 16, 22);
  c.fillStyle = an ? '#dc2626' : '#16a34a'; c.fillRect(x + w - 12, y + hh * .3 + 4, 7, 7); /* Schaltstellungsanzeige: rot = ein, grün = aus */
  if (fi) { c.fillStyle = lg(c, 0, y + hh * .72, 0, y + hh * .72 + 14, ['#f6d860', '#d4a90e']); L.rr(c, x + 8, y + hh * .72, 18, 14, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); text(c, 'T', x + 17, y + hh * .72 + 11, '700 10px Segoe UI', '#333', 'center'); }
  text(c, beschr[0], x + w / 2, y + hh * .23, '700 11px Segoe UI', '#1f2937', 'center'); text(c, beschr[1], x + w / 2, y + hh * .23 + 13, '10px Segoe UI', '#374151', 'center');
  if (ausgeloest) { c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.strokeRect(x - 3, y - 3, w + 6, hh + 6); }
};
const waschmaschine = (c, t, laeuft, gefahr) => {
  const x = MX, y = FY - MH, w = MW;
  M.schatten(c, x + w / 2, FY + 2, w * 1.1, 6, .3);
  c.fillStyle = '#3a3d42'; for (const fx of [x + 10, x + w - 22]) c.fillRect(fx, FY - 6, 12, 6);
  c.fillStyle = lg(c, x, 0, x + w, 0, ['#e7e8e4', '#ffffff', '#f4f4f0', '#d4d5d0']); c.fillRect(x, y, w, MH - 6); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, MH - 7);
  c.fillStyle = lg(c, 0, y, 0, y + 26, ['#f0f0ec', '#d9dad5']); c.fillRect(x + 2, y + 2, w - 4, 26); c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(x, y + 28); c.lineTo(x + w, y + 28); c.stroke();
  c.fillStyle = lg(c, 0, y + 6, 0, y + 22, ['#ffffff', '#cfd0cb']); c.fillRect(x + 6, y + 6, 34, 16); c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(x + 6, y + 6, 34, 16);
  c.fillStyle = laeuft ? '#0e7490' : '#1f2937'; c.fillRect(x + 50, y + 9, 34, 11); if (laeuft) text(c, '1:12', x + 67, y + 18, '700 9px Segoe UI', '#a5f3fc', 'center');
  const kg = c.createRadialGradient(x + w - 22, y + 12, 1, x + w - 20, y + 14, 10); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#9ca3af'); c.fillStyle = kg; c.beginPath(); c.arc(x + w - 20, y + 14, 9, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
  const cx = x + w / 2, cy = y + 104, R = 48;
  c.fillStyle = lg(c, cx - R, cy - R, cx + R, cy + R, ['#f2f3f5', '#9aa1a9']); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
  c.fillStyle = '#1b2430'; c.beginPath(); c.arc(cx, cy, R - 9, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, R - 10, 0, 7); c.clip(); const dr = laeuft ? t * 4 : .4;
  for (let i = 0; i < 5; i++) { const a = dr + i * 1.26; c.fillStyle = ['#2563eb', '#dc2626', '#f8fafc', '#16a34a', '#facc15'][i]; c.beginPath(); c.ellipse(cx + Math.cos(a) * 20, cy + 14 + Math.sin(a) * 12, 16, 9, a, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(180,200,220,.18)'; c.beginPath(); c.arc(cx - 10, cy - 10, R - 16, 0, 7); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(cx - 16, cy - 20, 12, 6, -.6, 0, 7); c.fill();
  c.fillStyle = '#cfd0cb'; c.fillRect(x + 4, FY - 30, w - 8, 18); c.strokeStyle = 'rgba(0,0,0,.2)'; c.strokeRect(x + 4, FY - 30, w - 8, 18);
  if (gefahr) { const a = .45 + .4 * Math.sin(t * 8); c.strokeStyle = `rgba(239,68,68,${a})`; c.lineWidth = 6; c.strokeRect(x - 4, y - 4, w + 8, MH + 2); }
};
// Strompfade im Fehlerfall
const pfadAnim = (c, p, t, farbe, staerke = 1) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; pfad(c, p); c.strokeStyle = farbe.replace('1)', '.25)'); c.lineWidth = 10 * staerke; c.stroke(); c.setLineDash([2, 16]); c.lineDashOffset = -t * 70; pfad(c, p); c.strokeStyle = farbe; c.lineWidth = 6 * staerke; c.stroke(); c.restore(); };

// ---------- Teil 2c: Leitungsschutzschalter und FI im Schnitt ----------
const lsSchnitt = (c, x0, y0, X, zust) => { // zust: { strom, waerme 0..1, anker 0..1, offen, bogen }
  const dk = X.dk, t = X.t, w = 300, hh = 380;
  c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, x0 + 5, y0 + 7, w, hh, 14); c.fill();
  c.fillStyle = lg(c, x0, y0, x0 + w, y0 + hh, ['#5a6068', '#383d44']); L.rr(c, x0, y0, w, hh, 14); c.fill();
  c.fillStyle = lg(c, x0, y0, x0 + w, y0 + hh, ['#e9e7e1', '#d5d2ca']); L.rr(c, x0 + 10, y0 + 10, w - 20, hh - 20, 8); c.fill();
  c.fillStyle = '#3d4249'; c.fillRect(x0 + w - 12, y0 + hh / 2 - 40, 26, 80); c.fillStyle = M.metall(c, 0, y0 + hh / 2 - 34, 0, 68, true, 'stahl'); c.fillRect(x0 + w + 8, y0 + hh / 2 - 34, 10, 68); /* Hutschiene */
  // Anschlussklemmen
  const klemme = y => { c.fillStyle = M.metall(c, x0 + 22, 0, 54, 0, false, 'messing'); c.fillRect(x0 + 22, y, 54, 30); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(x0 + 22, y, 54, 30); c.fillStyle = M.metall(c, x0 + 36, 0, 26, 0, false, 'chrom'); c.beginPath(); c.arc(x0 + 49, y + 15, 10, 0, 7); c.fill(); c.strokeStyle = '#333'; c.beginPath(); c.moveTo(x0 + 42, y + 15); c.lineTo(x0 + 56, y + 15); c.stroke(); };
  klemme(y0 + 24); klemme(y0 + hh - 54);
  // Stromweg: Klemme oben → Magnetspule → fester Kontakt | beweglicher Kontakt → Litze → Bimetall → Klemme unten
  const kont = [x0 + 120, y0 + 196], dreh = [x0 + 196, y0 + 222], bew = zust.offen ? [x0 + 150, y0 + 236] : [x0 + 126, y0 + 200];
  const leiter = [[[x0 + 76, y0 + 39], [x0 + 150, y0 + 39], [x0 + 150, y0 + 66]], [[x0 + 150, y0 + 146], [x0 + 150, y0 + 170], [kont[0], y0 + 170], kont], [[dreh[0], dreh[1]], [x0 + 236, y0 + 240]], [[x0 + 236, y0 + 330], [x0 + 236, y0 + hh - 39], [x0 + 76, y0 + hh - 39]]];
  leiter.forEach(p => strang(c, p, 8, '#c17a3a', .45));
  // Magnetspule (Kupferwicklung) mit Schlaganker
  c.fillStyle = lg(c, x0 + 118, 0, x0 + 182, 0, ['#7a3b14', '#d38a4c', '#7a3b14']); c.fillRect(x0 + 118, y0 + 66, 64, 80); c.strokeStyle = 'rgba(70,30,0,.5)'; for (let y = y0 + 69; y < y0 + 146; y += 5) { c.beginPath(); c.moveTo(x0 + 118, y); c.lineTo(x0 + 182, y + 2); c.stroke(); }
  if (zust.anker > 0 && !zust.offen || zust.feld) { c.strokeStyle = `rgba(56,189,248,${.4 + .3 * Math.sin(t * 20)})`; c.lineWidth = 2; for (const r of [44, 56]) { c.beginPath(); c.ellipse(x0 + 150, y0 + 106, r * .8, r, 0, 0, 7); c.stroke(); } }
  const ay = y0 + 120 + zust.anker * 40; c.fillStyle = M.metall(c, x0 + 143, 0, 14, 0, false, 'stahl'); c.fillRect(x0 + 143, y0 + 82, 14, ay - y0 - 82 + 40); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(x0 + 143, y0 + 82, 14, ay - y0 - 82 + 40);
  // Lichtbogen-Löschkammer (Löschbleche)
  for (let i = 0; i < 8; i++) { const y = y0 + 238 + i * 11; c.fillStyle = M.metall(c, 0, y, 0, 6, true, 'stahl'); c.fillRect(x0 + 34, y, 70, 6); c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(x0 + 34, y, 70, 6); }
  if (zust.bogen > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(150,200,255,${zust.bogen * (.8 - i * .2)})`; c.lineWidth = 6 - i * 2; c.beginPath(); c.moveTo(kont[0], kont[1]); for (let k = 1; k <= 6; k++) c.lineTo(x0 + 120 - k * 10 + Math.sin(t * 60 + k * 2 + i) * 6, y0 + 200 + k * 14); c.stroke(); } M.leuchten(c, x0 + 100, y0 + 230, 60, [160, 210, 255], zust.bogen * .7); c.restore(); }
  // Kontakte und Schaltschloss
  c.fillStyle = M.metall(c, 0, kont[1] - 6, 0, 12, true, 'chrom'); c.beginPath(); c.arc(kont[0], kont[1], 7, 0, 7); c.fill();
  strang(c, [dreh, bew], 9, '#b7bfc8', .5); c.fillStyle = M.metall(c, 0, bew[1] - 6, 0, 12, true, 'chrom'); c.beginPath(); c.arc(bew[0], bew[1], 7, 0, 7); c.fill();
  c.fillStyle = '#4b5563'; c.beginPath(); c.arc(dreh[0], dreh[1], 9, 0, 7); c.fill();
  strang(c, [[dreh[0], dreh[1]], [x0 + 210, y0 + 250], [x0 + 236, y0 + 240]], 4, '#c88a4e', .3); /* Litze */
  // Bimetall (zwei Metalle, erwärmt krümmt es sich)
  const bk = zust.waerme * 26, bm = [[x0 + 236, y0 + 240], [x0 + 236 - bk * .4, y0 + 270], [x0 + 236 - bk, y0 + 300], [x0 + 236 - bk * 1.1, y0 + 330]];
  const heiss = zust.waerme; strang(c, bm, 12, `rgb(${150 + heiss * 100 | 0},${150 - heiss * 60 | 0},${150 - heiss * 110 | 0})`, .35); strang(c, bm.map(([a, b]) => [a + 4, b]), 4, '#8b6b3d', 0);
  strang(c, [[x0 + 236 - bk * 1.1, y0 + 330], [x0 + 236, y0 + 345], [x0 + 236, y0 + hh - 39]], 4, '#c88a4e', .3);
  // Schaltknebel vorn (links)
  c.save(); c.translate(x0 + 8, y0 + 196); c.rotate(zust.offen ? .5 : -.5); c.fillStyle = lg(c, -60, 0, 0, 0, ['#111827', '#374151']); L.rr(c, -62, -12, 64, 24, 6); c.fill(); c.restore();
  text(c, zust.offen ? 'AUS (0)' : 'EIN (I)', x0 - 60, y0 + (zust.offen ? 262 : 140), '700 13px Segoe UI', zust.offen ? '#16a34a' : '#dc2626');
  if (zust.strom > 0 && !zust.offen) { const weg = [[x0 + 76, y0 + 39], [x0 + 150, y0 + 39], [x0 + 150, y0 + 170], [kont[0], y0 + 170], kont, bew, dreh, [x0 + 236, y0 + 240], ...bm.slice(1), [x0 + 236, y0 + 345], [x0 + 236, y0 + hh - 39], [x0 + 76, y0 + hh - 39]];
    pfadAnim(c, weg, t * Math.min(3, .6 + zust.strom / 12), 'rgba(245,158,11,1)', zust.strom > 100 ? 1.3 : 1); }
  return { kont, dreh, bm, anker: [x0 + 150, ay + 40] };
};
const fiSchnitt = (c, x0, y0, X, zust) => { // zust: { iL, iN, offen, pruef }
  const t = X.t, w = 400, hh = 380, dk = X.dk;
  c.fillStyle = 'rgba(0,0,0,.25)'; L.rr(c, x0 + 5, y0 + 7, w, hh, 14); c.fill();
  c.fillStyle = lg(c, x0, y0, x0 + w, y0 + hh, ['#5a6068', '#383d44']); L.rr(c, x0, y0, w, hh, 14); c.fill();
  c.fillStyle = lg(c, x0, y0, x0 + w, y0 + hh, ['#e9e7e1', '#d5d2ca']); L.rr(c, x0 + 10, y0 + 10, w - 20, hh - 20, 8); c.fill();
  const xl = x0 + 130, xn = x0 + 200, kY = y0 + 120, rY = y0 + 230;
  // Leiter L und N (oben Eingang, unten Ausgang), Schaltkontakte
  const kontakt = (x, f) => { strang(c, [[x, y0 + 18], [x, kY - 16]], 8, f, .4); const ende = zust.offen ? [x + 26, kY + 10] : [x + 2, kY + 16]; strang(c, [[x, kY + 30], ende], 7, '#b7bfc8', .5); strang(c, [[x, kY + 30], [x, hh + y0 - 18]], 8, f, .4); c.fillStyle = M.metall(c, 0, kY - 18, 0, 8, true, 'chrom'); c.beginPath(); c.arc(x, kY - 14, 6, 0, 7); c.fill(); };
  kontakt(xl, LF.L); kontakt(xn, LF.N);
  c.strokeStyle = '#6b7280'; c.lineWidth = 4; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(xl + 16, kY + 16); c.lineTo(xn + 24, kY + 16); c.lineTo(x0 + 320, kY + 16); c.stroke(); c.setLineDash([]); /* Schaltschloss-Kopplung */
  // Summenstromwandler (Ringkern) um L und N
  const ring = (vorn) => { c.save(); c.beginPath(); c.ellipse((xl + xn) / 2, rY, 92, 30, 0, vorn ? 0 : PI, vorn ? PI : 2 * PI); c.strokeStyle = '#4b5563'; c.lineWidth = 22; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 5; c.stroke(); c.restore(); };
  ring(false); strang(c, [[xl, rY - 40], [xl, rY + 40]], 8, LF.L, .4); strang(c, [[xn, rY - 40], [xn, rY + 40]], 8, LF.N, .4); ring(true);
  // Sekundärwicklung → Auslöser (Haltemagnet)
  for (let i = 0; i < 7; i++) { const a = .15 + i * .09; c.strokeStyle = '#b45309'; c.lineWidth = 3; c.beginPath(); c.ellipse((xl + xn) / 2 + Math.cos(a) * 92, rY + Math.sin(a) * 30, 6, 13, 0, 0, 7); c.stroke(); }
  const ax = x0 + 320, ay = y0 + 210; strang(c, [[(xl + xn) / 2 + 82, rY + 16], [ax - 20, rY + 16], [ax - 20, ay + 40]], 3, '#b45309', .2); strang(c, [[(xl + xn) / 2 + 88, rY + 2], [ax + 20, rY + 2], [ax + 20, ay + 40]], 3, '#b45309', .2);
  c.fillStyle = lg(c, ax - 32, 0, ax + 32, 0, ['#374151', '#9ca3af', '#374151']); c.fillRect(ax - 32, ay - 10, 64, 50); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(ax - 32, ay - 10, 64, 50);
  c.fillStyle = M.metall(c, ax - 6, 0, 12, 0, false, 'stahl'); c.fillRect(ax - 6, ay - 50 - (zust.offen ? 18 : 0), 12, 42); /* Auslösestößel */
  const diff = Math.abs(zust.iL - zust.iN);
  if (!zust.offen && diff > .001) { c.strokeStyle = `rgba(250,204,21,${.5 + .4 * Math.sin(t * 18)})`; c.lineWidth = 3; c.beginPath(); c.ellipse((xl + xn) / 2, rY, 108, 40, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse((xl + xn) / 2, rY, 78, 21, 0, 0, 7); c.stroke(); }
  // Prüftaste mit Prüfwiderstand: L hinter dem Wandler → N vor dem Wandler
  const px = x0 + 50; c.fillStyle = lg(c, 0, y0 + 60, 0, y0 + 84, zust.pruef ? ['#b8860b', '#f6d860'] : ['#f6d860', '#c79a0b']); L.rr(c, px - 18, y0 + 60, 36, 24, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke(); text(c, 'T', px, y0 + 77, '700 13px Segoe UI', '#333', 'center');
  c.strokeStyle = '#6b7280'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, y0 + 84); c.lineTo(px, y0 + 290); c.lineTo(xl, y0 + 290); c.moveTo(px, y0 + 160); c.lineTo(xn - 1, y0 + 160); c.stroke();
  c.fillStyle = '#f5f5f4'; c.fillRect(px - 9, y0 + 190, 18, 46); c.strokeStyle = '#444'; c.strokeRect(px - 9, y0 + 190, 18, 46); text(c, 'R', px, y0 + 218, '700 11px Segoe UI', '#333', 'center');
  // Ströme
  if (!zust.offen) { pfadAnim(c, [[xl, y0 + 20], [xl, y0 + hh - 20]], t, 'rgba(245,158,11,1)', .8); pfadAnim(c, [[xn, y0 + hh - 20], [xn, y0 + 20]], t * (zust.iN / Math.max(.01, zust.iL)), 'rgba(245,158,11,1)', .8); }
  return { xl, xn, rY, ax, ay };
};

// ---------- Teil 2: Zeichnen, Antippen, Regler, Auswertung ----------
const fehlerFall = F2 => { const strom = !F2.lsAus && !(F2.fi && F2.fiAus);
  if (!strom) return 'aus'; if (!F2.fehler) return 'normal'; if (F2.pe) return 'kurzschluss'; return F2.person ? 'person' : 'gefahr'; };
const FALLTEXT = {
  aus: ['Stromkreis abgeschaltet', 'Kein Strom. Erst den Fehler beheben, dann LS/FI wieder einschalten.', 'gut'],
  normal: ['Normalbetrieb', 'Im Außenleiter L fließen 2,0 A hin, im Neutralleiter N 2,0 A zurück. Differenz 0 mA – der FI bleibt eingeschaltet.', 'gut'],
  kurzschluss: ['Gehäuseschluss mit Schutzleiter', 'Der Fehlerstrom fließt über den Schutzleiter PE zurück: Kurzschluss, etwa 250 A. Der LS löst magnetisch in Millisekunden aus (Zeitlupe).', 'warn'],
  gefahr: ['Gehäuse unter Spannung!', 'Ohne Schutzleiter liegt das Metallgehäuse an 230 V gegen Erde. Es fließt noch kein Strom – deshalb schalten weder LS noch FI ab. Wer das Gerät berührt, ist in Gefahr.', 'gefahr'],
  person: ['Strom durch den Körper!', 'Strom fließt von der Hand durch den Körper zu den Füßen und über das Erdreich zurück zum Transformator: etwa 230 V : 2000 Ω ≈ 115 mA.', 'gefahr'] };
const steckZeichnen = (c, X) => {
  const S = X.S, dk = X.dk, t = X.t, dt = X.dt, F = X.F; X.ziele = [];
  const dunkelText = dk ? '#e8ecf3' : '#182030';
  if (S.sv === 'dose') {
    const D = S.dose; D.p = D.ein ? Math.min(1, D.p + dt * .28) : Math.max(0, D.p - dt * .6);
    X.statisch('dose', X.W, X.H, k => { doseStatisch(k, dk); doseFront(k, 860, 215, 2.2); steckerFront(k, 1100, 215, 2.2); einsatzHinten(k, 985, 560, 2.3); });
    c.save(); c.translate(X.G.ox, X.G.oy); c.scale(X.G.u, X.G.u);
    text(c, 'Schutzkontaktsteckdose im Schnitt (Unterputzdose in der Wand)', 22, 30, '700 18px Segoe UI', F.text);
    text(c, 'Maßstab etwa 4 : 1 – Beschriftungen antippen', 22, 52, '14px Segoe UI', F.muted);
    text(c, 'Steckdose von vorn', 860, 100, '700 15px Segoe UI', F.text, 'center'); text(c, 'Stecker von vorn', 1100, 100, '700 15px Segoe UI', F.text, 'center');
    text(c, 'Einsatz von hinten: Anschlüsse', 985, 370, '700 15px Segoe UI', F.text, 'center');
    const xF = MB + 2 + (1 - D.p) * 170, pe = xF <= WF + 40, ln = xF - 84 <= WF - 63;
    steckerSeite(c, xF);
    if (pe) for (const sg of [-1, 1]) M.leuchten(c, WF + 24, AY + sg * 80, 22, [74, 222, 128], .8);
    if (ln) M.leuchten(c, WF - 78, AY, 28, [251, 191, 36], .8);
    // Ablauf beim Einstecken
    const zeile = (y, ok, txt) => { c.fillStyle = ok ? (dk ? 'rgba(22,163,74,.35)' : 'rgba(22,163,74,.14)') : (dk ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)'); L.rr(c, 400, y - 16, 330, 26, 7); c.fill(); text(c, (ok ? '✓ ' : '○ ') + txt, 410, y + 2, (ok ? '700 ' : '') + '13px Segoe UI', dunkelText); };
    zeile(608, pe, '1. Schutzkontakte berühren die Bügel (PE)'); zeile(640, ln, '2. Stifte erreichen die Kontaktfedern (L, N)');
    text(c, 'Der Schutzleiter ist „voreilend“: verbunden, bevor Spannung anliegt.', 400, 676, '12px Segoe UI', F.muted);
    // Beschriftungen
    const B2 = (k, tx, ty, px, py, txt, erkl, o) => beschrift(c, X, k, tx, ty, px, py, txt, erkl, o);
    B2('mauer', 34, 94, 110, 150, 'Mauerwerk', 'Die Wand besteht hier aus Ziegelmauerwerk. Für Dose und Leitung wird ein Loch gebohrt und ein Schlitz gefräst – nur in den Installationszonen.');
    B2('leitung', 140, 94, 286, 140, 'Leitung NYM-J 3 × 1,5 mm²', 'Mantelleitung mit grauem Kunststoffmantel. Drei Adern: L (braun) = Außenleiter, N (blau) = Neutralleiter, PE (grün-gelb) = Schutzleiter. 1,5 mm² Querschnitt pro Ader, abgesichert mit 16 A.');
    B2('adern', 34, 300, 214, AY - 66, 'Adern L, N, PE', 'L braun (auch schwarz oder grau): führt 230 V gegen Erde. N blau: Rückleiter. PE grün-gelb: Schutzleiter, nur für den Fehlerfall – im Normalbetrieb fließt darüber kein Strom. Grün-gelb darf nie für etwas anderes verwendet werden.');
    B2('dose', 34, 540, WF - DT + 5, AY + DR - 40, 'Unterputzdose', 'Geräte-Dose aus Kunststoff (Ø 60 mm), eingegipst in die Wand. Sie nimmt den Steckdoseneinsatz und die Adern auf.');
    B2('putz', 34, 660, WF - 30, 660, 'Wandputz', 'Putzschicht (etwa 1,5 cm) auf dem Mauerwerk. Die Abdeckung der Steckdose liegt auf dem Putz.');
    B2('tragring', 420, 96, WF - 3, AY - 140, 'Tragring mit Spreizkrallen', 'Der Steckdoseneinsatz hängt an einem Tragring aus Stahlblech. Beim Festschrauben spreizen sich die Krallen und drücken gegen die Dosenwand.');
    B2('buegel', 420, 140, WF + 24, AY - 82, 'Schutzkontaktbügel', 'Zwei federnde Metallbügel oben und unten in der Steckmulde. Sie sind mit der PE-Klemme verbunden. „Schuko“ = Schutzkontakt.');
    B2('buchse', 420, 700, WF - 72, AY + 6, 'Kontaktbuchse (L und N)', 'Zwei Kontaktbuchsen aus Messing liegen nebeneinander (im Schnitt hintereinander). Federn klemmen die Stifte. Schuko ist nicht verpolungssicher: L kann links oder rechts liegen.');
    B2('abdeckung', 420, 570, WF + 30, AY + 150, 'Abdeckung (Kunststoff)', 'Abdeckrahmen und Zentralplatte isolieren alle Metallteile. Ist die Abdeckung beschädigt, darf die Steckdose nicht mehr benutzt werden.');
    B2('stecker', Math.min(xF + 60, 600), 250, xF + 40, AY - 80, 'Stecker mit Schutzkontakten', 'Schutzkontaktstecker: zwei Stifte (Ø 4,8 mm, 19 mm lang) und zwei Metallstreifen am Körper. Beim Einstecken berühren zuerst die Schutzkontakte die Bügel, dann die Stifte die Kontaktfedern.');
    B2('pe', 34, 250, WF - 128, AY - 62, 'PE-Klemme', 'Hier wird die grün-gelbe Ader angeklemmt. Sie verbindet die Schutzkontaktbügel – und damit über den Stecker das Metallgehäuse eines Geräts – mit dem Schutzleiter der Hausinstallation.');
    // Vorderansicht
    B2('f_buegel', 950, 150, 860, 215 - 41, 'Schutzkontakt', 'Die Schutzkontaktbügel liegen oben und unten in der Steckmulde. Steckerstifte gehören in die zwei Löcher.', {});
    B2('f_l', 890, 470, 985 - 30, 551, 'L', 'Außenleiter L (braun) an einer Buchse.', { mitte: true, farbe: LF.L });
    B2('f_n', 1085, 470, 985 + 30, 551, 'N', 'Neutralleiter N (blau) an der anderen Buchse.', { mitte: true, farbe: LF.N });
    B2('f_pe', 1105, 660, 985 + 6, 588, 'PE an beiden Bügeln', 'Schutzleiter PE (grün-gelb) an der Schutzleiterklemme. Ein Metallstreifen verbindet sie mit beiden Schutzkontaktbügeln.', { farbe: LF.G });
    c.restore(); return;
  }
  if (S.sv === 'fehler') {
    const F2 = S.f, fall = fehlerFall(F2);
    if (fall === 'kurzschluss' || (fall === 'person' && F2.fi)) { F2.tf += dt; if (F2.tf > 1.1) { if (fall === 'kurzschluss') { F2.lsAus = true; if (F2.fi) F2.fiAus = true; F2.faelle.add('pe'); } else { F2.fiAus = true; F2.faelle.add('person-fi'); } F2.tf = 0; X.akt(); } }
    else if (fall === 'person') { F2.tf += dt; if (F2.tf > 1.2 && !F2.faelle.has('person-ohne')) { F2.faelle.add('person-ohne'); X.v.aktualisiere(); } }
    else F2.tf = 0;
    X.statisch('fehler', X.W, X.H, k => fehlerStatisch(k, dk));
    c.save(); c.translate(X.G.ox, X.G.oy); c.scale(X.G.u, X.G.u);
    text(c, 'Fehlerfall Gehäuseschluss: Waschmaschine mit Metallgehäuse', 330, 30, '700 18px Segoe UI', F.text);
    // Geräte in der Unterverteilung
    if (F2.fi) reg_geraet(c, 66, 100, 65, 162, ['RCD', '40 A 30 mA'], !F2.fiAus, true, F2.fiAus); else { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(66, 100, 65, 162); }
    reg_geraet(c, 138, 100, 32, 162, ['B16', ''], !F2.lsAus, false, F2.lsAus);
    const W3 = 3;
    ader(c, [[118, 40], [118, 60]], '#c9cdd1', 14);
    ader(c, [[112, 66], [82, 66], [82, 100]], 'L', W3); ader(c, [[118, 66], [118, 100]], 'N', W3); ader(c, [[124, 66], [262, 66], [262, 262]], 'PE', W3);
    if (!F2.fi) { ader(c, [[82, 100], [82, 262]], 'L', W3); ader(c, [[118, 100], [118, 262]], 'N', W3); }
    ader(c, [[82, 262], [82, 280], [134.5, 280], [134.5, 92], [154, 92], [154, 100]], 'L', W3);
    if (!F2.fi) { c.fillStyle = 'rgba(255,255,255,.9)'; L.rr(c, 72, 150, 54, 22, 5); c.fill(); text(c, 'kein FI', 99, 166, '700 12px Segoe UI', '#475569', 'center'); }
    ader(c, [[154, 262], [154, 292], [170, 292], [170, 300]], 'L', W3); ader(c, [[118, 262], [118, 270], [198, 270], [198, 244], [206, 244]], 'N', W3);
    ader(c, [[214, 252], [214, 288], [180, 288], [180, 300]], 'N', W3); ader(c, [[226, 278], [226, 296], [190, 296], [190, 300]], 'PE', W3);
    ader(c, [[250, 278], [250, 300], [250, FY + 44]], 'PE', 4);
    text(c, 'zur Haupterdungsschiene / Fundamenterder', 258, FY - 8, '600 12px Segoe UI', '#3b3f46');
    text(c, 'vom Zählerschrank (L, N, PE)', 132, 50, '600 12px Segoe UI', '#3b3f46');
    // Leitungen im Kabelkanal; Schutzleiter ggf. unterbrochen
    ader(c, KAN.L, 'L', 5); ader(c, KAN.N, 'N', 5);
    if (F2.pe) ader(c, KAN.PE, 'PE', 5); else { ader(c, [[190, 300], [190, 555], [292, 555], [298, 549]], 'PE', 5); ader(c, [[312, 561], [318, 555], [458, 555]], 'PE', 5); c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); c.arc(305, 555, 17, 0, 7); c.stroke(); }
    // Stecker in der Steckdose, Geräteleitung zur Maschine
    c.fillStyle = lg(c, 470, 548, 500, 580, ['#4a5058', '#16181b']); c.beginPath(); c.arc(485, 563, 19, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.stroke();
    strang(c, [[485, 580], [486, 612], [500, 632], [530, 634], [MX + 4, 600]], 8, '#25282c', .3);
    const strom = fall !== 'aus', laeuft = strom;
    waschmaschine(c, t, laeuft, fall === 'gefahr' || fall === 'person');
    // Lupe: Fehlerstelle im Gerät
    const lx = 600, ly = 350, lr = 56; c.strokeStyle = dk ? 'rgba(226,232,240,.7)' : 'rgba(30,41,59,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lx - 30, ly + 46); c.lineTo(MX + 24, FY - MH + 32); c.stroke();
    c.save(); c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.clip(); c.fillStyle = '#2b3038'; c.fillRect(lx - lr, ly - lr, 2 * lr, 2 * lr);
    c.fillStyle = M.metall(c, 0, ly + 18, 0, 20, true, 'stahl'); c.fillRect(lx - lr, ly + 18, 2 * lr, 18); text(c, 'Gehäuseblech', lx, ly + 31, '600 10px Segoe UI', '#1f2937', 'center');
    const dr = F2.fehler ? [[lx - lr, ly - 22], [lx - 20, ly - 18], [lx + 4, ly + 4], [lx + 10, ly + 17]] : [[lx - lr, ly - 22], [lx - 10, ly - 20], [lx + 20, ly - 22], [lx + lr, ly - 26]];
    ader(c, dr, 'L', 9); if (F2.fehler) { c.fillStyle = M.metall(c, lx, 0, 12, 0, false, 'kupfer'); c.beginPath(); c.arc(lx + 8, ly + 13, 5, 0, 7); c.fill(); if (strom) M.leuchten(c, lx + 9, ly + 17, 26, [255, 220, 120], .6 + .3 * Math.sin(t * 30)); }
    c.restore(); c.strokeStyle = '#94a3b8'; c.lineWidth = 4; c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.stroke();
    text(c, F2.fehler ? 'Fehler: L berührt das Gehäuse' : 'Gerät innen: Ader L isoliert', lx, ly - lr - 8, '600 12px Segoe UI', F.text, 'center');
    // Person
    const px = F2.person ? 748 : 860, hand = [MX + MW - 18, FY - MH - 4]; /* Griffpunkt = Mitte der flachen Hand; die Handfläche liegt damit auf dem Gehäusedeckel */
    if (fall === 'person') M.leuchten(c, px, FY - 180, 150, [239, 68, 68], .25 + .15 * Math.sin(t * 10));
    const fo = { blick: -1, kleidung: 'pulli', farbe: '#64748b', hose: '#1e3a5f', haare: 'kurz', haarFarbe: 'dunkelbraun', haut: 'hell' }; if (F2.person) Object.assign(fo, { armV: hand, handV: 'flach', handWV: 0, neigung: .2 }); /* leicht vorgebeugt, damit der Arm den Deckel erreicht */
    M.figur(c, px, FY, 22, fo);
    // Strompfade
    const lWeg = [[154, 262], [154, 292], [170, 292], ...KAN.L, [485, 566], [486, 612], [500, 632], [530, 634], [MX + 4, 600]];
    if (fall === 'normal') { pfadAnim(c, lWeg, t, 'rgba(245,158,11,1)', .7); pfadAnim(c, [[MX + 4, 606], [530, 640], [458, 565], ...KAN.N.slice().reverse(), [214, 288], [214, 252]], t, 'rgba(245,158,11,1)', .7); }
    if (fall === 'kurzschluss') { pfadAnim(c, [...lWeg, [MX + 24, FY - MH + 32]], t * 2.4, 'rgba(239,68,68,1)', 1.3); pfadAnim(c, [[MX + 24, FY - MH + 32], [MX + 4, 600], [530, 638], [458, 555], ...KAN.PE.slice().reverse(), [190, 296], [226, 296], [226, 278], [262, 262], [262, 66], [124, 66], [118, 40]], t * 2.4, 'rgba(239,68,68,1)', 1.3); }
    if (fall === 'person') { pfadAnim(c, [...lWeg, [MX + 60, FY - MH + 40], hand], t, 'rgba(239,68,68,1)', 1); pfadAnim(c, [hand, [px + 4, FY - 270], [px + 6, FY - 160], [px + 2, FY - 6], [px, FY + 70], [px - 200, FY + 110], [30, FY + 110]], t, 'rgba(239,68,68,1)', 1);
      text(c, '← über das Erdreich zum geerdeten Sternpunkt des Ortsnetztransformators', 40, FY + 100, '700 13px Segoe UI', '#fecaca'); }
    // Statusfeld
    const [ti, tx, art] = FALLTEXT[fall]; let titel = ti, erkl = tx, farbe = art;
    if (fall === 'person') { if (F2.fi) { titel = 'FI erkennt 115 mA Differenz'; erkl = 'Hin fließen 115 mA mehr als über N zurück. Ab 30 mA schaltet der FI ab – in weniger als 0,3 s (hier in Zeitlupe). Die Person spürt einen Schlag, Lebensgefahr wird aber abgewendet.'; farbe = 'warn'; }
      else { titel = 'LEBENSGEFAHR – kein FI!'; erkl = 'Etwa 115 mA fließen dauerhaft durch den Körper. Der LS (16 A) „merkt“ davon nichts. Schon ab etwa 50 mA kann Herzkammerflimmern auftreten.'; } }
    if (fall === 'aus' && (F2.lsAus || F2.fiAus) && F2.fehler) { titel = F2.lsAus && F2.fiAus ? 'LS und FI haben abgeschaltet' : (F2.lsAus ? 'LS' : 'FI') + ' hat abgeschaltet'; erkl = 'Das Gerät ist spannungsfrei. Vor dem Wiedereinschalten muss das defekte Gerät vom Netz getrennt und repariert werden – sonst schaltet die Sicherung sofort wieder ab.'; farbe = 'gut'; }
    const bx = 880, by = 60, bw = 345, bh = 165, rot = farbe === 'gefahr', blink = rot ? .7 + .3 * Math.sin(t * 8) : 1;
    c.fillStyle = farbe === 'gut' ? (dk ? 'rgba(20,83,45,.92)' : 'rgba(220,252,231,.96)') : farbe === 'warn' ? (dk ? 'rgba(120,53,15,.92)' : 'rgba(254,243,199,.96)') : `rgba(${dk ? '127,29,29' : '254,226,226'},${.96 * blink})`;
    L.rr(c, bx, by, bw, bh, 12); c.fill(); c.strokeStyle = farbe === 'gut' ? '#16a34a' : farbe === 'warn' ? '#d97706' : '#dc2626'; c.lineWidth = 2; c.stroke();
    text(c, titel, bx + 14, by + 28, '700 17px Segoe UI', dunkelText);
    c.font = '14px Segoe UI'; let yy = by + 52, zeile = ''; for (const wort of erkl.split(' ')) { if (c.measureText(zeile + wort).width > bw - 28) { text(c, zeile, bx + 14, yy, '14px Segoe UI', dunkelText); yy += 19; zeile = ''; } zeile += wort + ' '; } text(c, zeile, bx + 14, yy, '14px Segoe UI', dunkelText);
    const werte = [['Schutzleiter', F2.pe ? 'angeschlossen' : 'unterbrochen'], ['FI (RCD 30 mA)', F2.fi ? (F2.fiAus ? 'ausgelöst' : 'ein') : 'nicht vorhanden'], ['Gehäuse gegen Erde', fall === 'gefahr' || fall === 'person' ? '230 V' : '0 V'], ['Strom durch die Person', fall === 'person' ? '≈ 115 mA' : '0 mA']];
    c.fillStyle = dk ? 'rgba(26,32,43,.9)' : 'rgba(255,255,255,.9)'; L.rr(c, bx, by + bh + 8, bw, 96, 10); c.fill();
    werte.forEach(([k, w], i) => { text(c, k, bx + 14, by + bh + 26 + i * 21, '13px Segoe UI', F.muted); text(c, w, bx + bw - 10, by + bh + 26 + i * 21, '700 13px Segoe UI', F.text, 'right'); });
    const B2 = (k, tx, ty, px2, py2, txt, erkl2, o) => beschrift(c, X, k, tx, ty, px2, py2, txt, erkl2, o);
    B2('uv', 40, 330, 60, 296, 'Stromkreisverteiler', 'Unterverteilung mit FI-Schutzschalter (RCD) und Leitungsschutzschalter (LS). Der Schutzleiter ist über die Haupterdungsschiene mit dem Fundamenterder und dem PEN-Leiter des Netzes verbunden.');
    B2('ls', 186, 92, 160, 112, 'LS B16', 'Leitungsschutzschalter 16 A, Auslösecharakteristik B. Er schützt die Leitung vor Überlast (Bimetall, langsam) und Kurzschluss (Magnetauslöser, in Millisekunden). Menschen schützt er nicht vor kleinen Fehlerströmen.');
    if (F2.fi) B2('fi', 40, 360, 80, 262, 'FI / RCD 30 mA', 'Fehlerstrom-Schutzschalter: vergleicht den Strom in L mit dem in N. Fehlen 30 mA oder mehr (Strom fließt woanders hin, z. B. durch einen Menschen), schaltet er in weniger als 0,3 s ab. Vorgeschrieben z. B. für Steckdosen bis 32 A.');
    B2('pe_kanal', 310, 520, 305, 552, F2.pe ? 'Schutzleiter (antippen: abklemmen)' : 'Schutzleiter unterbrochen', 'Antippen schaltet den Schutzleiter um. Ein unterbrochener Schutzleiter fällt im Normalbetrieb nicht auf – erst im Fehlerfall wird es gefährlich.', { farbe: LF.G });
    B2('erder', 600, FY + 36, 640, FY + 46, 'Fundamenterder', 'Bandstahl in der Bodenplatte. Er verbindet die Schutzleiter und den Potentialausgleich mit dem Erdreich.');
    B2('geraet', MX - 10, FY - MH - 24 + 230, MX + 20, FY - 90, 'Gerät antippen: Fehler', 'Antippen löst einen Gehäuseschluss aus (oder behebt ihn). Gehäuseschluss: Die Isolation einer Ader im Gerät ist beschädigt, der Außenleiter berührt das Metallgehäuse.', { rechts: true });
    c.restore(); return;
  }
  // Teil 2c: LS und FI von innen
  const G2 = S.ger; G2.tt += dt; const fl = G2.fall, tt = G2.tt;
  const lsZ = { strom: 10, waerme: .12, anker: 0, offen: false, bogen: 0 };
  if (fl === 'ueberlast') { lsZ.strom = 24; lsZ.waerme = Math.min(1, .12 + tt / 6); lsZ.offen = tt > 6.2; }
  if (fl === 'kurz') { lsZ.strom = 500; lsZ.anker = Math.min(1, tt / .5); lsZ.feld = tt < .6; lsZ.offen = tt > .55; lsZ.bogen = tt > .55 && tt < 1.4 ? 1 - (tt - .55) / .85 : 0; }
  if (lsZ.offen) { lsZ.strom = 0; if (!G2.gesehen.has(fl)) { G2.gesehen.add(fl); X.v.aktualisiere(); } }
  const fiZ = { iL: 5, iN: 5, offen: false, pruef: fl === 'pruef' };
  if (fl === 'fehler') { fiZ.iL = 5.115; fiZ.offen = tt > 1.4; }
  if (fl === 'pruef') { fiZ.iL = 5.03; fiZ.offen = tt > 1.4; }
  if (fiZ.offen && !G2.gesehen.has(fl)) { G2.gesehen.add(fl); X.v.aktualisiere(); }
  c.save(); c.translate(X.G.ox, X.G.oy); c.scale(X.G.u, X.G.u);
  text(c, 'Leitungsschutzschalter (LS) im Schnitt', 120, 40, '700 18px Segoe UI', F.text); text(c, 'Fehlerstrom-Schutzschalter (FI/RCD) – Prinzip', 690, 40, '700 18px Segoe UI', F.text);
  const LP = lsSchnitt(c, 170, 110, X, lsZ), FP = fiSchnitt(c, 700, 110, X, fiZ);
  const lsTxt = lsZ.offen ? (fl === 'kurz' ? 'Kurzschluss: Der Magnetauslöser hat in wenigen Millisekunden abgeschaltet. Der Lichtbogen wird in der Löschkammer gelöscht.' : 'Überlast: Das erwärmte Bimetall hat sich gekrümmt und das Schaltschloss ausgelöst.')
    : fl === 'ueberlast' ? 'Überlast 24 A (1,5 × 16 A): Das Bimetall erwärmt sich langsam (in Wirklichkeit Sekunden bis Minuten).' : fl === 'kurz' ? 'Kurzschluss: Riesiger Strom → starkes Magnetfeld in der Spule, der Schlaganker schlägt die Kontakte auf.' : 'Normalbetrieb: 10 A < 16 A. Bimetall bleibt gerade, die Spule zieht nicht an.';
  const fiTxt = fiZ.offen ? 'Ausgelöst: Die Differenz hat im Ringkern ein Magnetfeld erzeugt, die Sekundärspule den Auslöser betätigt – L und N sind getrennt.'
    : fl === 'fehler' ? 'Fehlerstrom: In L fließen 5,115 A hin, in N nur 5,000 A zurück. 115 mA fehlen (fließen über einen Menschen oder PE ab).' : fl === 'pruef' ? 'Prüftaste: Ein Widerstand leitet einen kleinen Strom am Ringkern vorbei – der FI muss auslösen. Halbjährlich drücken!' : 'Normalbetrieb: L hin 5,000 A, N zurück 5,000 A. Die Magnetfelder heben sich im Ringkern auf.';
  const absatz = (s, x, y, b) => { c.font = '14px Segoe UI'; let zz = '', yy = y; for (const w of s.split(' ')) { if (c.measureText(zz + w).width > b) { text(c, zz, x, yy, '14px Segoe UI', F.text); yy += 19; zz = ''; } zz += w + ' '; } text(c, zz, x, yy, '14px Segoe UI', F.text); };
  absatz(lsTxt, 120, 530, 450); absatz(fiTxt, 700, 530, 440);
  text(c, `I(L) = ${z(fiZ.offen ? 0 : fiZ.iL, 3)} A`, FP.xl - 60, 106, '700 13px Segoe UI', LF.L === '#7a4a22' && dk ? '#d9a06b' : LF.L, 'center'); text(c, `I(N) = ${z(fiZ.offen ? 0 : fiZ.iN, 3)} A`, FP.xn + 60, 106, '700 13px Segoe UI', dk ? '#7fb0ff' : LF.N, 'center');
  text(c, `Differenz: ${fiZ.offen ? 0 : Math.round((fiZ.iL - fiZ.iN) * 1000)} mA`, 900, 506, '700 15px Segoe UI', (fiZ.iL - fiZ.iN) * 1000 >= 30 && !fiZ.offen ? '#dc2626' : F.text, 'center');
  text(c, `Strom: ${lsZ.offen ? 0 : lsZ.strom} A`, 320, 506, '700 15px Segoe UI', lsZ.strom > 16 && !lsZ.offen ? '#dc2626' : F.text, 'center');
  const B2 = (k, tx, ty, px2, py2, txt, erkl2, o) => beschrift(c, X, k, tx, ty, px2, py2, txt, erkl2, o);
  B2('magnet', 20, 160, 172 + 118 - 4, 110 + 100, 'Magnetauslöser', 'Spule mit Schlaganker. Bei Kurzschluss (ab dem 3- bis 5-Fachen von 16 A bei Typ B) zieht das Magnetfeld den Anker blitzschnell an – Abschaltung in wenigen Millisekunden.');
  B2('bimetall', 500, 420, 170 + 230, 110 + 290, 'Bimetall', 'Zwei fest verbundene Metallstreifen, die sich verschieden stark ausdehnen. Bei Überlast erwärmt der Strom das Bimetall, es krümmt sich und löst das Schaltschloss aus – je größer der Strom, desto schneller.', { rechts: true });
  B2('loesch', 20, 400, 170 + 36, 110 + 270, 'Löschkammer', 'Beim Öffnen unter Last entsteht ein Lichtbogen. Die Löschbleche teilen und kühlen ihn, bis er erlischt.');
  B2('kontakt', 20, 300, LP.kont[0] - 6, LP.kont[1], 'Schaltkontakte', 'Fester und beweglicher Kontakt. Das Schaltschloss reißt den beweglichen Kontakt auf, wenn Bimetall oder Magnetauslöser auslösen – auch wenn jemand den Knebel festhält (Freiauslösung).');
  B2('wandler', 920, 500 - 120 + 30, FP.xn + 70, FP.rY + 20, 'Summenstromwandler', 'Ringkern, durch den L und N hindurchgehen. Sind beide Ströme gleich groß, heben sich ihre Magnetfelder auf. Fehlt Strom auf dem Rückweg, bleibt ein Magnetfeld übrig und induziert in der Sekundärspule eine Spannung.', { rechts: false });
  B2('ausloeser', 1100, 200, FP.ax + 30, FP.ay + 10, 'Auslöser', 'Ein empfindlicher Haltemagnet-Auslöser. Er wird von der Sekundärspule betätigt und öffnet über das Schaltschloss die Kontakte in L und N.', { rechts: false });
  B2('pruef', 600, 150, 724, 178, 'Prüftaste T', 'Die Prüftaste erzeugt über einen Widerstand künstlich einen Fehlerstrom. Löst der FI aus, funktioniert er. Empfehlung: regelmäßig (etwa halbjährlich) prüfen.', { rechts: true });
  c.restore();
};
const steckTipp = (q, X) => { const S = X.S;
  if (S.sv === 'dose') return zielTipp(q, X, S.dose.gesehen);
  if (S.sv === 'ls') return zielTipp(q, X, S.ger.gesehen);
  const F2 = S.f;
  for (let i = X.ziele.length - 1; i >= 0; i--) { const z0 = X.ziele[i]; if (q.x >= z0.x - 6 && q.x <= z0.x + z0.w + 6 && q.y >= z0.y - 8 && q.y <= z0.y + z0.h + 8) {
    if (z0.key === 'pe_kanal') { F2.pe = !F2.pe; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); return true; } if (z0.key === 'geraet') { F2.fehler = !F2.fehler; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); return true; } return zielTipp(q, X); } }
  if (q.x > MX && q.x < MX + MW && q.y > FY - MH && q.y < FY) { F2.fehler = !F2.fehler; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); return true; }
  if (Math.hypot(q.x - 305, q.y - 555) < 26) { F2.pe = !F2.pe; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); return true; }
  if (q.x > (F2.person ? 720 : 800) && q.x < (F2.person ? 840 : 920) && q.y > 260 && q.y < FY) { F2.person = !F2.person; if (F2.person) { F2.lsAus = false; F2.fiAus = false; F2.tf = 0; } X.akt(); return true; }
  if (q.x > 60 && q.x < 176 && q.y > 95 && q.y < 268) { F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); return true; }
  X.v.amObjektZu(); return false; };
const steckRegler = X => { const v = X.v, S = X.S, F2 = S.f;
  const el = [v.titel('Ansicht'), v.wahl([['dose', '🔌 Steckdose im Schnitt'], ['fehler', '⚡ Fehlerfall (Simulation)'], ['ls', '🔧 LS und FI von innen']], S.sv, w => { S.sv = w; S.aktiv = null; v.amObjektZu(); X.akt(); })];
  if (S.sv === 'dose') el.push(v.knopf(S.dose.ein ? '⬅ Stecker herausziehen' : '➡ Stecker langsam einstecken', () => { S.dose.ein = !S.dose.ein; X.akt(); }, 'prim'),
    v.text('Schutzkontaktsteckdose („Schuko“): Außenleiter L und Neutralleiter N liegen an den Buchsen, der Schutzleiter PE an den beiden Bügeln. Beim Stecker mit Schutzkontakt wird so das Metallgehäuse des Geräts mit PE verbunden.'));
  if (S.sv === 'fehler') el.push(v.titel('Schutzleiter'), v.wahl([['ja', '🟢 angeschlossen'], ['nein', '✂ unterbrochen']], F2.pe ? 'ja' : 'nein', w => { F2.pe = w === "ja"; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); }),
    v.titel('FI-Schutzschalter'), v.wahl([['ja', '🛡 FI 30 mA vorhanden'], ['nein', 'ohne FI (alte Anlage)']], F2.fi ? 'ja' : 'nein', w => { F2.fi = w === "ja"; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); }),
    v.titel('Simulation'), h('div', { class: 'reihe' }, v.knopf(F2.fehler ? '🔧 Fehler beheben' : '⚡ Gehäuseschluss auslösen', () => { F2.fehler = !F2.fehler; F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); }, F2.fehler ? '' : 'prim'),
      v.knopf(F2.person ? '🚶 Person geht weg' : '✋ Person berührt Gerät', () => { F2.person = !F2.person; if (F2.person) { F2.lsAus = false; F2.fiAus = false; F2.tf = 0; } X.akt(); })),
    v.knopf('↺ LS / FI wieder einschalten', () => { F2.lsAus = false; F2.fiAus = false; F2.tf = 0; X.akt(); }),
    v.text('Abläufe in Zeitlupe. In Wirklichkeit schaltet der LS bei Kurzschluss in wenigen Millisekunden, der FI in höchstens 0,3 s (meist 20–40 ms).'));
  if (S.sv === 'ls') el.push(v.titel('Fall'), v.wahl([['normal', '✅ Normalbetrieb'], ['ueberlast', '🔥 Überlast (LS)'], ['kurz', '💥 Kurzschluss (LS)'], ['fehler', '🧍 Fehlerstrom (FI)'], ['pruef', '🟡 Prüftaste T (FI)']], S.ger.fall, w => { S.ger.fall = w; S.ger.tt = 0; X.akt(); }),
    v.knopf('↺ Wieder einschalten (Normalbetrieb)', () => { S.ger.fall = 'normal'; S.ger.tt = 0; X.akt(); }),
    v.text('LS = Schutz der Leitung (Überlast, Kurzschluss). FI = Schutz von Menschen (Fehlerstrom ab 30 mA). Beide ergänzen sich – oft als FI/LS-Kombination in einem Gerät.'));
  return el; };
const steckAusw = X => { const v = X.v, S = X.S;
  return [v.tabelle(['Fall', 'Was passiert?', 'Wer schaltet ab?'], [
      ['Normalbetrieb', 'Strom L hin = Strom N zurück', '—'],
      ['Gehäuseschluss mit PE', 'Kurzschluss über PE (≈ 250 A)', S.f.faelle.has('pe') ? 'LS (und FI) sofort ✓' : 'LS (und FI) sofort'],
      ['Gehäuseschluss ohne PE', 'Gehäuse liegt an 230 V gegen Erde', 'niemand – Gefahr!'],
      ['… Person berührt, mit FI', 'Strom durch den Körper ≈ 115 mA', S.f.faelle.has('person-fi') ? 'FI in < 0,3 s ✓' : 'FI in < 0,3 s'],
      ['… Person berührt, ohne FI', 'Strom fließt weiter', S.f.faelle.has('person-ohne') ? 'niemand – Lebensgefahr ✓' : 'niemand – Lebensgefahr']]),
    v.merke('Merke:', 'Der Schutzleiter PE (grün-gelb) verbindet Metallgehäuse mit der Erde. Bei einem Gehäuseschluss entsteht dann ein Kurzschluss und der Leitungsschutzschalter schaltet ab. Der FI-Schutzschalter (RCD) vergleicht den hin- und zurückfließenden Strom und schaltet ab 30 mA Differenz in Sekundenbruchteilen ab – er schützt Menschen.'),
    v.merke('Leitungsschutzschalter:', 'schützt Leitungen vor Überlast (Bimetall, verzögert) und Kurzschluss (Magnetauslöser, sofort). Eine Leitung mit 1,5 mm² wird mit 16 A abgesichert. Alte Schmelzsicherungen erfüllen dieselbe Aufgabe.'),
    v.merke('Sicherheit:', 'Geräte mit beschädigtem Gehäuse, Kabel oder Stecker sofort vom Netz trennen und nicht mehr benutzen. Löst ein FI oder LS immer wieder aus, liegt ein Fehler vor – Elektrofachkraft rufen. FI-Prüftaste regelmäßig drücken. Arbeiten an Steckdosen und Verteilern nur durch Elektrofachkräfte!')]; };

// ---------- Teil 3: Vom Netz ins Haus (Hausschnitt, etwa 60 px/m) ----------
// Gelände bei GY. Geschosse: Keller 488–630, EG 318–470, OG 145–300, Dach darüber. Hausanschlussraum im Keller links (zur Straße).
const GY = 455, HX0 = 330, HX1 = 1230, IW = 780;
const SK = { k1: ['#f97316', 'Küche Steckdosen'], k2: ['#7c3aed', 'Herd 400 V'], k3: ['#0d9488', 'Licht EG'], k4: ['#db2777', 'Wohnzimmer Steckdosen'], k5: ['#65a30d', 'Bad'], k6: ['#c026d3', 'Kinderzimmer'], k7: ['#a16207', 'Keller / Heizung'] };
const LEIT = {
  strom: [{ p: [[118, GY], [118, 497], [318, 497], [338, 512], [362, 512]], f: '#2a2c30', w: 8 }, { p: [[387, 494], [387, 486], [480, 486], [480, 494]], f: '#2a2c30', w: 6 },
    { p: [[446, 494], [446, 340], [400, 340], [400, 398]], f: SK.k1[0] }, { p: [[446, 340], [640, 340], [640, 398]], f: SK.k1[0] },
    { p: [[456, 494], [456, 350], [560, 350], [560, 424]], f: SK.k2[0] }, { p: [[466, 494], [466, 330], [1000, 330], [1000, 318]], f: SK.k3[0] }, { p: [[600, 330], [600, 318]], f: SK.k3[0] },
    { p: [[476, 494], [476, 345], [900, 345], [900, 450]], f: SK.k4[0] }, { p: [[486, 494], [486, 165], [430, 165], [430, 210]], f: SK.k5[0] }, { p: [[486, 165], [600, 165], [600, 145]], f: SK.k5[0] },
    { p: [[496, 494], [496, 175], [1000, 175], [1000, 145]], f: SK.k6[0] }, { p: [[900, 175], [900, 282]], f: SK.k6[0] }, { p: [[506, 494], [506, 491], [930, 491], [930, 500]], f: SK.k7[0] }],
  gas: [{ p: [[270, 535], [300, 545], [352, 560], [418, 560], [418, 612], [540, 612], [540, 494], [562, 494], [562, 502]], f: LF.gas, w: 7 }, { p: [[592, 502], [592, 490], [860, 490], [860, 588], [902, 588], [902, 576]], f: LF.gas, w: 7 }],
  wasser: [{ p: [[210, 575], [352, 592], [384, 592], [384, 622], [630, 622], [630, 598], [756, 598], [756, 280], [432, 280], [432, 258]], f: LF.kalt, w: 7 }, { p: [[756, 452], [452, 452], [452, 424]], f: LF.kalt, w: 6 }, { p: [[756, 540], [968, 540], [968, 618], [982, 618]], f: LF.kalt, w: 7 }, { p: [[756, 280], [690, 280], [690, 236]], f: LF.kalt, w: 6 },
    { p: [[1016, 520], [1016, 506], [770, 506], [770, 288], [444, 288], [444, 258]], f: LF.warm, w: 7 }, { p: [[770, 460], [464, 460], [464, 424]], f: LF.warm, w: 6 }, { p: [[770, 288], [702, 288], [702, 236]], f: LF.warm, w: 6 }] };
const fensterSchnitt = (c, x, y, w, hh) => { c.fillStyle = '#e9edf0'; c.fillRect(x, y, w, hh); c.fillStyle = 'rgba(150,200,235,.55)'; c.fillRect(x + w * .35, y + 4, w * .3, hh - 8); c.strokeStyle = '#7d8790'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); c.strokeRect(x + w * .3, y + 2, w * .4, hh - 4); c.fillStyle = '#d9d6cf'; c.fillRect(x - 4, y + hh, w + 8, 4); };
const moebel = (c, x, y, w, hh, f1, f2) => { c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + 3, y + 3, w, hh); c.fillStyle = lg(c, x, y, x + w, y + hh, [f1, f2]); c.fillRect(x, y, w, hh); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };
const hausStatisch = (c, dk) => {
  // Himmel, Gelände, Erdreich
  c.fillStyle = lg(c, 0, 0, 0, GY, dk ? ['#0d1828', '#1e3150'] : ['#b9d7ef', '#e9f2f8']); c.fillRect(0, 0, B, GY);
  erde(c, 0, GY, B, HO - GY, dk); c.fillStyle = dk ? '#3d5a2c' : '#6e9a45'; c.fillRect(0, GY - 4, HX0, 6);
  // Straße im Schnitt: Asphalt, Tragschicht; Gehweg mit Bordstein
  c.fillStyle = '#3f4246'; c.fillRect(150, GY - 2, 130, 10); c.fillStyle = '#9a958a'; c.fillRect(150, GY + 8, 130, 18); c.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 152; x < 280; x += 7) c.fillRect(x, GY + 10 + (x * 3 % 12), 3, 2);
  c.fillStyle = '#bdb9b0'; c.fillRect(280, GY - 6, 8, 18); c.fillStyle = '#c9c4ba'; c.fillRect(288, GY - 3, 42, 8);
  text(c, 'Straße', 215, GY - 10, '600 12px Segoe UI', dk ? '#cbd5e1' : '#334155', 'center');
  // Kabelwarnband über dem Erdkabel
  c.fillStyle = '#e8c21a'; c.fillRect(150, 482, 150, 3); c.fillStyle = '#d32f2f'; for (let x = 150; x < 300; x += 12) c.fillRect(x, 482, 6, 3);
  // Versorgungsleitungen in der Straße (quer geschnitten)
  const rohrQ = (x, y, r, f, rand) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 1.5, y + 2, r, 0, 7); c.fill(); const g = c.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, f); g.addColorStop(1, rand); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x, y, r * .55, 0, 7); c.fill(); };
  rohrQ(270, 535, 9, '#f2cf3a', '#a77f06'); rohrQ(210, 575, 12, '#4f8fdc', '#1d4f99');
  // Ortsnetzstation (Kompaktstation aus Beton)
  const ox = 34, ow = 112, oh = 92; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ox + 6, GY - oh + 6, ow, oh - 4);
  c.fillStyle = lg(c, ox, 0, ox + ow, 0, ['#c9c5bb', '#e4e0d6', '#b3afa5']); c.fillRect(ox, GY - oh, ow, oh); c.fillStyle = lg(c, 0, GY - oh - 10, 0, GY - oh, ['#8f8b82', '#6f6b63']); c.fillRect(ox - 6, GY - oh - 10, ow + 12, 10);
  for (const dx of [8, 60]) { c.fillStyle = lg(c, ox + dx, 0, ox + dx + 44, 0, ['#8c9399', '#b9c0c6', '#7e858b']); c.fillRect(ox + dx, GY - oh + 16, 44, oh - 20); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(ox + dx + .5, GY - oh + 16.5, 43, oh - 21); for (let y = GY - oh + 22; y < GY - 30; y += 5) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ox + dx + 6, y, 32, 2); } }
  c.fillStyle = '#f5c518'; c.beginPath(); c.moveTo(ox + 30, GY - 30); c.lineTo(ox + 40, GY - 14); c.lineTo(ox + 20, GY - 14); c.closePath(); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 1; c.stroke(); c.strokeStyle = '#111'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ox + 31, GY - 26); c.lineTo(ox + 28, GY - 21); c.lineTo(ox + 32, GY - 21); c.lineTo(ox + 29, GY - 16); c.stroke();
  strang(c, [[0, 520], [60, 520], [80, GY]], 9, '#1f2124', .25); text(c, '20 kV', 6, 512, '600 11px Segoe UI', '#f1f5f9');
  // Haus: Keller (Beton), darüber Mauerwerk; Abdichtung außen
  const geschoss = (y0, y1, beton2) => { if (beton2) { beton(c, HX0, y0, 22, y1 - y0); beton(c, HX1 - 22, y0, 22, y1 - y0); beton(c, IW, y0, 16, y1 - y0); } else { mauer(c, HX0, y0, 22, y1 - y0, 8, 20); mauer(c, HX1 - 22, y0, 22, y1 - y0, 8, 20); mauer(c, IW, y0, 16, y1 - y0, 8, 20); } };
  putz(c, HX0 + 22, 145, HX1 - HX0 - 44, 155, dk); putz(c, HX0 + 22, 318, HX1 - HX0 - 44, 152, dk);
  c.fillStyle = dk ? '#7a776f' : '#d8d4ca'; c.fillRect(HX0 + 22, 488, HX1 - HX0 - 44, 142); /* Kellerwand (Beton, gestrichen) */
  const r0 = zufall(5); for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(80,80,70,.12)'; c.fillRect(HX0 + 22 + r0() * (HX1 - HX0 - 44), 488 + r0() * 142, 1.4, 1.4); }
  geschoss(470, 652, true); geschoss(145, 470, false);
  c.fillStyle = '#1c1c1c'; c.fillRect(HX0 - 3, GY, 3, 652 - GY);
  beton(c, HX0, 630, HX1 - HX0, 24); beton(c, HX0, 470, HX1 - HX0, 18); beton(c, HX0, 300, HX1 - HX0, 18); beton(c, HX0, 127, HX1 - HX0, 18);
  c.fillStyle = M.metall(c, 0, 641, 0, 4, true, 'stahl'); c.fillRect(HX0 + 6, 641, HX1 - HX0 - 12, 4); /* Fundamenterder */
  for (const y of [318, 145]) { c.fillStyle = holzFarbe(c, HX0, HX1, dk); c.fillRect(HX0 + 22, y - 4 + (y === 318 ? 152 : 155), HX1 - HX0 - 44, 4); }
  c.fillStyle = '#c3bcae'; c.fillRect(HX0 + 22, 626, HX1 - HX0 - 44, 4);
  // Fenster in den Außenwänden
  fensterSchnitt(c, HX0, 352, 22, 76); fensterSchnitt(c, HX0, 182, 22, 76); fensterSchnitt(c, HX1 - 22, 352, 22, 76); fensterSchnitt(c, HX1 - 22, 182, 22, 76);
  // Dach: Sparren mit Dämmung und Ziegeln
  const dach = (dy) => { c.beginPath(); c.moveTo(HX0 - 30, 140 + dy); c.lineTo(IW + 8, 22 + dy); c.lineTo(HX1 + 20, 140 + dy); };
  c.fillStyle = dk ? '#3b3427' : '#efe4c8'; c.beginPath(); c.moveTo(HX0 + 8, 127); c.lineTo(IW + 8, 38); c.lineTo(HX1 - 8, 127); c.closePath(); c.fill(); /* Dachraum */
  dach(0); c.lineWidth = 24; c.strokeStyle = '#a14a2c'; c.lineJoin = 'miter'; c.stroke(); dach(0); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
  dach(18); c.lineWidth = 12; c.strokeStyle = '#e7c75a'; c.stroke(); dach(26); c.lineWidth = 4; c.strokeStyle = '#9b7146'; c.stroke();
  c.lineJoin = 'round';
  // Abgasleitung (Edelstahl im Schacht) von der Therme über Dach
  c.fillStyle = M.metall(c, 1150, 0, 18, 0, false, 'chrom'); c.fillRect(1150, 62, 18, 432); c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(1150.5, 62.5, 17, 431); c.fillStyle = '#555'; c.fillRect(1146, 58, 26, 6);
  // Möbel und Geräte (schlicht, nicht maßgenau)
  // Küche
  moebel(c, 360, 416, 230, 54, '#f3f1ec', '#d9d5cc'); c.fillStyle = '#6b5b4a'; c.fillRect(356, 412, 238, 6); for (let x = 360; x < 590; x += 46) { c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(x + 2, 422, 42, 44); }
  c.fillStyle = M.metall(c, 436, 0, 40, 0, false, 'chrom'); c.fillRect(436, 410, 40, 4); strang(c, [[458, 410], [458, 394], [470, 394]], 3, '#c9d1d9', .6);
  moebel(c, 538, 420, 46, 42, '#2b2f35', '#4b5058'); c.fillStyle = '#111'; c.fillRect(542, 426, 38, 24); /* Backofen */
  moebel(c, 360, 336, 230, 40, '#f3f1ec', '#d9d5cc'); moebel(c, 690, 350, 60, 120, '#f6f6f3', '#d4d4cf'); c.fillStyle = '#9ca3af'; c.fillRect(740, 372, 3, 30);
  // Wohnzimmer
  moebel(c, 960, 430, 170, 34, '#56708f', '#3b5170'); moebel(c, 950, 414, 190, 20, '#6a84a3', '#4a6283'); moebel(c, 820, 444, 90, 26, '#a0764c', '#7e5734');
  // Bad: Waschtisch mit Spiegel, WC, Dusche
  moebel(c, 410, 248, 56, 12, '#ffffff', '#d8dde2'); c.fillStyle = lg(c, 410, 200, 466, 240, ['#dfe9f1', '#9fb6c8']); c.fillRect(414, 196, 48, 40); c.strokeStyle = '#8a959f'; c.strokeRect(414, 196, 48, 40);
  moebel(c, 520, 262, 40, 38, '#ffffff', '#d8dde2'); moebel(c, 516, 236, 22, 28, '#ffffff', '#e1e5e9');
  c.fillStyle = 'rgba(170,205,230,.35)'; c.fillRect(640, 170, 110, 128); c.strokeStyle = '#9fb3c4'; c.strokeRect(640, 170, 110, 128); c.fillStyle = M.metall(c, 0, 186, 0, 10, true, 'chrom'); c.beginPath(); c.ellipse(696, 192, 12, 5, 0, 0, 7); c.fill();
  strang(c, [[696, 236], [696, 192]], 3, '#c9d1d9', .6);
  // Kinderzimmer: Bett, Schreibtisch
  moebel(c, 1020, 266, 150, 30, '#c8a27a', '#9a7552'); moebel(c, 1026, 250, 136, 18, '#e2e8f0', '#b8c2cf'); moebel(c, 830, 250, 100, 8, '#b98b5d', '#8c6238'); c.fillStyle = '#8c6238'; c.fillRect(834, 258, 6, 42); c.fillRect(920, 258, 6, 42);
  // Steckdosen (klein) und Deckenleuchten
  for (const [x, y] of [[400, 398], [640, 398], [900, 450], [900, 282], [430, 212]]) steckdoseAnsicht(c, x, y, 13);
  for (const [x, y] of [[600, 318], [1000, 318], [600, 145], [1000, 145]]) { c.fillStyle = '#f2f2ee'; c.beginPath(); c.ellipse(x, y + 3, 16, 6, 0, 0, PI); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.stroke(); }
  // Hausanschlussraum: Hausanschlusskasten mit NH-Sicherungen
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(366, 498, 50, 46); c.fillStyle = lg(c, 362, 0, 412, 0, ['#9aa1a8', '#c8ced3', '#8c939a']); c.fillRect(362, 494, 50, 46); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(362.5, 494.5, 49, 45);
  for (let i = 0; i < 3; i++) { c.fillStyle = lg(c, 0, 500, 0, 532, ['#f4efe2', '#cfc7b4']); c.fillRect(368 + i * 14, 500, 10, 32); c.fillStyle = M.metall(c, 368 + i * 14, 0, 10, 0, false, 'chrom'); c.fillRect(369 + i * 14, 498, 8, 4); c.fillRect(369 + i * 14, 530, 8, 4); }
  // Zählerschrank mit Zähler und Verteilerfeld
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(434, 498, 104, 104); c.fillStyle = lg(c, 430, 0, 534, 0, ['#f2f2ee', '#ffffff', '#dcdcd6']); c.fillRect(430, 494, 104, 104); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(430.5, 494.5, 103, 103);
  c.fillStyle = '#e5e7eb'; c.fillRect(436, 500, 92, 92);
  c.fillStyle = lg(c, 0, 502, 0, 538, ['#e9ecef', '#b9c0c6']); c.fillRect(452, 502, 60, 36); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(452.5, 502.5, 59, 35); c.fillStyle = '#9fb59b'; c.fillRect(458, 508, 40, 10); c.fillStyle = '#1f2937'; c.font = '700 8px Segoe UI'; c.fillText('12 345 kWh', 460, 516); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(505, 528, 2, 0, 7); c.fill();
  c.fillStyle = M.metall(c, 0, 552, 0, 6, true, 'stahl'); c.fillRect(438, 552, 88, 5);
  const mod = (x, n, f, ts) => { c.fillStyle = lg(c, x, 0, x + n * 7, 0, ['#ffffff', '#e2e2dc']); c.fillRect(x, 544, n * 7 - 1, 24); c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(x + .5, 544.5, n * 7 - 2, 23); c.fillStyle = f; c.fillRect(x + n * 3.5 - 3, 551, 5, 8); if (ts) { c.fillStyle = '#e8c21a'; c.fillRect(x + 2, 562, 4, 3); } };
  mod(438, 3, '#111827'); mod(459, 4, '#1d4ed8', true); for (let i = 0; i < 6; i++) mod(487 + i * 7, 1, '#111827');
  c.fillStyle = '#2563eb'; c.fillRect(440, 578, 40, 6); c.fillStyle = LF.Y; c.fillRect(484, 578, 40, 6); c.fillStyle = LF.G; for (let x = 484; x < 524; x += 8) c.fillRect(x, 578, 4, 6);
  // Potentialausgleichsschiene mit Anschlüssen
  c.fillStyle = M.metall(c, 0, 572, 0, 8, true, 'messing'); c.fillRect(360, 572, 52, 8); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(360.5, 572.5, 51, 7);
  ader(c, [[372, 580], [372, 600], [400, 600], [418, 598]], 'PE', 3); ader(c, [[380, 580], [380, 610], [384, 616]], 'PE', 3); ader(c, [[392, 580], [392, 641]], 'PE', 4); ader(c, [[404, 572], [404, 540]], 'PE', 3);
  // Gas: Hauptabsperreinrichtung (HAE), Gaszähler
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(551, 505, 56, 48); c.fillStyle = lg(c, 548, 0, 604, 0, ['#9da3a8', '#d5d9dc', '#8e959b']); L.rr(c, 548, 502, 56, 48, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
  c.fillStyle = '#f8fafc'; c.fillRect(556, 512, 40, 14); c.fillStyle = '#111'; c.font = '700 8px Segoe UI'; c.fillText('0 4 2 1 7 m³', 559, 522);
  // Wasser: Zähler, Absperrventile, Filter
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(663, 590, 40, 22);
};
// Armaturen, die über den Leitungen liegen
const hausArmaturen = (c) => {
  const ventil = (x, y, f) => { c.fillStyle = M.metall(c, x - 8, 0, 16, 0, false, 'messing'); c.fillRect(x - 8, y - 6, 16, 12); c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x - 8, y - 6, 16, 12); c.fillStyle = M.metall(c, x - 2, 0, 4, 0, false, 'stahl'); c.fillRect(x - 2, y - 16, 4, 10); c.fillStyle = f; L.rr(c, x - 9, y - 20, 18, 6, 2); c.fill(); };
  ventil(376, 560, '#f5c518'); /* HAE: gelber Hebel */ ventil(372, 592, '#1d4ed8'); ventil(648, 598, '#1d4ed8'); ventil(714, 598, '#1d4ed8');
  c.fillStyle = M.metall(c, 660, 0, 40, 0, false, 'messing'); L.rr(c, 660, 588, 40, 20, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(680, 598, 7, 0, 7); c.fill(); c.strokeStyle = '#334155'; c.stroke(); c.strokeStyle = '#dc2626'; c.beginPath(); c.moveTo(680, 598); c.lineTo(684, 594); c.stroke();
  c.fillStyle = 'rgba(200,225,245,.85)'; L.rr(c, 728, 600, 16, 22, 4); c.fill(); c.strokeStyle = '#64748b'; c.stroke(); c.fillStyle = M.metall(c, 726, 0, 20, 0, false, 'chrom'); c.fillRect(726, 594, 20, 7);
  // Gastherme (Brennwert, wandhängend) und Warmwasserspeicher
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(885, 504, 72, 76); c.fillStyle = lg(c, 880, 0, 952, 0, ['#f2f2ee', '#ffffff', '#d6d6d0']); L.rr(c, 880, 500, 72, 76, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke(); c.fillStyle = '#1f2937'; c.fillRect(896, 548, 40, 10); c.fillStyle = '#38bdf8'; c.fillRect(900, 551, 14, 4);
  strang(c, [[916, 500], [916, 494], [1150, 494]], 10, '#cfd5db', .5);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(986, 524, 70, 106); c.fillStyle = lg(c, 980, 0, 1052, 0, ['#d3d8dc', '#ffffff', '#b8bfc5']); L.rr(c, 980, 520, 72, 108, 10); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
  c.fillStyle = lg(c, 0, 520, 0, 628, ['rgba(220,38,38,.35)', 'rgba(37,99,235,.3)']); L.rr(c, 984, 524, 64, 100, 8); c.fill();
};
const NETZZIELE = [
  // Strom
  ['ons', 'strom', 8, 300, 90, 380, 'Ortsnetzstation', 'Der Transformator der Ortsnetzstation setzt die Mittelspannung (meist 10 oder 20 kV) auf Niederspannung herab: 400 V zwischen den Außenleitern, 230 V zwischen Außenleiter und Neutralleiter. Netzebenen: Höchstspannung 380/220 kV → Hochspannung 110 kV → Mittelspannung 10–30 kV → Niederspannung 400/230 V.'],
  ['erdkabel', 'strom', 150, 400, 230, 497, 'Erdkabel', 'Niederspannungskabel (vier Leiter: L1, L2, L3 und PEN) liegt etwa 0,6–0,8 m tief, darüber ein Warnband. Es führt von der Ortsnetzstation zum Hausanschlusskasten. Bei Bauarbeiten: vorher Leitungspläne einholen!'],
  ['hak', 'strom', 232, 676, 387, 512, 'Hausanschlusskasten', 'Hier endet das Netz des Netzbetreibers. Drei Hauptsicherungen (NH-Sicherungen, z. B. 63 A) schützen den Hausanschluss. Der PEN-Leiter wird hier bzw. im Zählerschrank in N und PE aufgeteilt (TN-C-S-Netz). Der Kasten ist plombiert.'],
  ['zaehler', 'strom', 420, 706, 482, 520, 'Stromzähler', 'Der Zähler misst die elektrische Energie in Kilowattstunden (kWh). Heute meist ein digitaler Zähler (moderne Messeinrichtung), oft mit Anbindung ans Internet (intelligentes Messsystem).'],
  ['fi', 'strom', 560, 736, 473, 556, 'FI-Schutzschalter', 'Fehlerstrom-Schutzschalter (RCD) 30 mA im Verteilerfeld: schaltet ab, wenn Strom über einen Menschen oder den Schutzleiter abfließt. Vorgeschrieben für Steckdosen, Bäder und Außenbereiche.'],
  ['ls', 'strom', 560, 706, 505, 556, 'Leitungsschutzschalter', 'Jeder Stromkreis hat einen eigenen Leitungsschutzschalter (z. B. B16 für 1,5 mm²). Er schützt die Leitung vor Überlast und Kurzschluss. Der Herd hat drei LS – er wird mit 400 V (drei Außenleiter) angeschlossen.'],
  ['sh', 'strom', 400, 676, 448, 556, 'Hauptschalter (SH-Schalter)', 'Selektiver Hauptleitungsschutzschalter hinter dem Zähler: schützt die Hauptleitung und schaltet die ganze Anlage ab.'],
  ['stromkreise', 'strom', 520, 380, 476, 345, 'Stromkreise', 'Vom Verteiler führt zu jedem Raum ein eigener Stromkreis (hier farbig unterschieden). Die Leitungen liegen in den Installationszonen unter Putz, oft in Leerrohren, damit man sie später austauschen kann.'],
  ['herd', 'strom', 600, 404, 560, 428, 'Herd 400 V', 'Elektroherd und Durchlauferhitzer brauchen viel Leistung. Sie werden an alle drei Außenleiter angeschlossen (400 V Drehstrom) und über eine Herdanschlussdose fest angeschlossen.'],
  ['pas', 'strom', 250, 706, 386, 576, 'Potentialausgleich', 'Haupterdungsschiene: Schutzleiter, PEN, Wasser- und Gasleitung, Heizungsrohre und Fundamenterder werden hier grün-gelb verbunden. So kann zwischen berührbaren Metallteilen keine gefährliche Spannung entstehen.'],
  ['erder', 'strom', 250, 744, 420, 643, 'Fundamenterder', 'Bandstahl im Beton der Bodenplatte. Er verbindet den Potentialausgleich gut leitend mit dem Erdreich.'],
  // Wasser
  ['wasser_str', 'wasser', 8, 620, 210, 575, 'Wasser-Versorgungsleitung', 'Das Trinkwasser kommt vom Wasserwerk über Hochbehälter und Versorgungsleitungen unter der Straße. Die Leitung liegt frostfrei (etwa 1,2–1,8 m tief).'],
  ['kfr', 'wasser', 8, 676, 372, 592, 'Absperrventil (Hauptabsperrung)', 'Absperrventil vor dem Wasserzähler: Bei einem Rohrbruch hier das Wasser für das ganze Haus abdrehen.'],
  ['wz', 'wasser', 740, 676, 680, 598, 'Wasserzähler', 'Der Wasserzähler misst die verbrauchte Wassermenge in Kubikmetern (1 m³ = 1000 Liter). Dahinter: Absperrventil mit Rückflussverhinderer und Filter.'],
  ['filter', 'wasser', 830, 706, 736, 612, 'Filter', 'Ein Feinfilter hält Sand und Rostteilchen zurück, die mit dem Wasser kommen.'],
  ['kalt', 'wasser', 620, 252, 756, 240, 'Kaltwasser', 'Kaltwasserleitung (Kennzeichnung blau oder grün) zu Küche, Bad und Warmwasserspeicher.'],
  ['warm', 'wasser', 790, 252, 770, 230, 'Warmwasser', 'Warmwasserleitung (Kennzeichnung rot) vom Speicher zu den Zapfstellen. Warmwasser über 60 °C im Speicher verhindert Legionellen.'],
  ['speicher', 'wasser', 1080, 640, 1052, 575, 'Warmwasserspeicher', 'Der Speicher wird von der Gasheizung erwärmt. Kaltes Wasser strömt unten hinein, warmes Wasser wird oben entnommen.'],
  // Gas
  ['gas_str', 'gas', 8, 560, 270, 535, 'Gas-Versorgungsleitung', 'Erdgas kommt über das Gasnetz (Rohre aus Kunststoff oder Stahl, etwa 1 m tief) mit geringem Überdruck. Die Hausanschlussleitung führt durch die Kellerwand.'],
  ['hae', 'gas', 250, 646, 376, 552, 'Hauptabsperreinrichtung (HAE)', 'Gelber Hebel direkt hinter der Hauswand: Damit wird die Gaszufuhr für das ganze Haus abgesperrt. Bei Gasgeruch: kein Licht schalten, keine Klingel, kein Feuer, Fenster öffnen, HAE schließen (wenn gefahrlos möglich), Haus verlassen, von draußen den Notruf des Gasversorgers bzw. 112 anrufen.'],
  ['gaszaehler', 'gas', 620, 470, 576, 502, 'Gaszähler', 'Der Balgengaszähler misst die Gasmenge in Kubikmetern. Aus m³ und Brennwert berechnet der Versorger die Energie in kWh.'],
  ['gasleitung', 'gas', 640, 520, 700, 490, 'Gasleitung (gelb)', 'Gasleitungen im Haus sind gelb gestrichen oder gelb gekennzeichnet. Sie dürfen nur von zugelassenen Installateuren verlegt und geprüft werden.'],
  ['therme', 'gas', 960, 470, 930, 512, 'Gas-Brennwerttherme', 'Die Heizung verbrennt Erdgas und erwärmt Heizungswasser und Trinkwasser. Sie braucht auch Strom (Pumpe, Steuerung) – eigener Stromkreis.'],
  ['abgas', 'gas', 1040, 96, 1159, 120, 'Abgasleitung', 'Die Abgase der Gasheizung werden durch einen Schacht über das Dach abgeführt. Der Schornsteinfeger prüft die Anlage.']];
const netzZeichnen = (c, X) => {
  const S = X.S, dk = X.dk, t = X.t, F = X.F, fil = S.netz.filter; X.ziele = [];
  X.statisch('haus', X.W, X.H, k => { hausStatisch(k, dk);
    for (const s of ['wasser', 'gas']) for (const l of LEIT[s]) strang(k, l.p, l.w || 6, l.f, .45);
    for (const l of LEIT.strom) { if (l.w) strang(k, l.p, l.w, l.f, .3); else { k.save(); k.lineCap = 'round'; k.lineJoin = 'round'; pfad(k, l.p); k.strokeStyle = 'rgba(0,0,0,.35)'; k.lineWidth = 4.5; k.stroke(); pfad(k, l.p); k.strokeStyle = l.f; k.lineWidth = 2.8; k.stroke(); k.restore(); } }
    k.save(); k.setLineDash([3, 3]); for (const l of LEIT.gas) { pfad(k, l.p); k.strokeStyle = 'rgba(0,0,0,.35)'; k.lineWidth = 1; k.stroke(); } k.restore();
    hausArmaturen(k); });
  c.save(); c.translate(X.G.ox, X.G.oy); c.scale(X.G.u, X.G.u);
  if (fil !== 'alle') { c.fillStyle = dk ? 'rgba(10,14,20,.55)' : 'rgba(250,250,250,.55)'; c.fillRect(0, 0, B, HO);
    for (const l of LEIT[fil]) strang(c, l.p, (l.w || 3) + 1, l.f, .45); if (fil === 'gas') hausArmaturen(c); }
  // Fließrichtung
  for (const s of fil === 'alle' ? ['strom', 'wasser', 'gas'] : [fil]) for (const l of LEIT[s]) { c.save(); c.lineCap = 'round'; c.setLineDash([2, 14]); c.lineDashOffset = -t * (s === 'strom' ? 40 : 18); pfad(c, l.p); c.strokeStyle = s === 'strom' ? 'rgba(255,240,180,.95)' : 'rgba(255,255,255,.9)'; c.lineWidth = s === 'strom' && !l.w ? 2 : 3; c.stroke(); c.restore(); }
  text(c, 'Vom Netz ins Haus: Strom, Wasser und Gas', 12, 28, '700 18px Segoe UI', dk ? '#e8ecf3' : '#182030');
  text(c, 'Beschriftungen antippen', 12, 50, '14px Segoe UI', dk ? '#cbd5e1' : '#475569');
  // Raumnamen
  for (const [tx, x, y] of [['Küche', 366, 333], ['Wohnzimmer', 1030, 340], ['Bad', 366, 160], ['Kinderzimmer', 1060, 160], ['Hausanschlussraum', 630, 556], ['Heizungsraum', 1066, 522]]) text(c, tx, x, y, '600 12px Segoe UI', dk ? '#2b2b2b' : '#5b5b55', 'left');
  // Stromkreis-Legende
  if (fil === 'alle' || fil === 'strom') {
    c.fillStyle = dk ? 'rgba(26,32,43,.9)' : 'rgba(255,255,255,.9)'; L.rr(c, 8, 70, 190, 150, 8); c.fill(); c.strokeStyle = dk ? '#56667e' : '#a3adbb'; c.lineWidth = 1; c.stroke();
    text(c, 'Stromkreise', 18, 90, '700 13px Segoe UI', dk ? '#e8ecf3' : '#182030'); Object.values(SK).forEach(([f, n], i) => { c.fillStyle = f; c.fillRect(18, 100 + i * 16, 18, 5); text(c, n, 42, 106 + i * 16, '12px Segoe UI', dk ? '#e8ecf3' : '#182030'); }); }
  for (const [key, sp, tx, ty, px, py, txt, erkl] of NETZZIELE) { if (fil !== 'alle' && sp !== fil) continue;
    beschrift(c, X, key, tx, ty, px, py, txt, erkl, { farbe: sp === 'strom' ? '#d97706' : sp === 'gas' ? '#ca8a04' : '#2563eb', titel: txt }); }
  c.restore();
};
const netzTipp = (q, X) => zielTipp(q, X, X.S.netz.gesehen);
const netzRegler = X => { const v = X.v, S = X.S;
  return [v.titel('Zeigen'), v.wahl([['alle', '🏠 alles'], ['strom', '⚡ Strom'], ['wasser', '💧 Wasser'], ['gas', '🔥 Gas']], S.netz.filter, w => { S.netz.filter = w; S.aktiv = null; v.amObjektZu(); }),
    v.text('Strom, Wasser und Gas kommen unter der Straße zum Haus und treten im Hausanschlussraum durch die Kellerwand (oft gemeinsam in einer Mehrsparten-Hauseinführung). Jede Sparte hat eine Absperrung bzw. Sicherung und einen Zähler.'),
    v.text('Wie der Strom vom Kraftwerk zur Ortsnetzstation kommt, zeigt der Versuch zum Stromnetz (Netzebenen).')]; };
const netzAusw = X => { const v = X.v, g = X.S.netz.gesehen, k = s => g.has(s) ? ' ✓' : '';
  return [v.tabelle(['', 'Strom', 'Wasser', 'Gas'], [
      ['kommt von', 'Kraftwerk → Ortsnetzstation' + k('ons'), 'Wasserwerk' + k('wasser_str'), 'Gasnetz' + k('gas_str')],
      ['Absperrung / Sicherung', 'Hauptsicherungen im Hausanschlusskasten' + k('hak'), 'Absperrventil' + k('kfr'), 'Hauptabsperreinrichtung (gelb)' + k('hae')],
      ['Zähler', 'Stromzähler (kWh)' + k('zaehler'), 'Wasserzähler (m³)' + k('wz'), 'Gaszähler (m³)' + k('gaszaehler')],
      ['Verteilung', 'Verteiler mit FI und LS je Stromkreis' + k('fi') + k('ls'), 'Kalt- und Warmwasserleitungen' + k('kalt') + k('warm'), 'gelbe Gasleitung zur Heizung' + k('gasleitung')]]),
    v.merke('Merke:', 'Hausanschlusskasten, Zähler und Absperrungen liegen im Hausanschlussraum. Alle Metallleitungen (Wasser, Gas, Heizung) und der Schutzleiter sind über die Haupterdungsschiene mit dem Fundamenterder verbunden (Schutzpotentialausgleich). Spannungen im Haus: 230 V (Außenleiter–Neutralleiter), 400 V zwischen zwei Außenleitern (Herd), Frequenz 50 Hz.'),
    v.merke('Sicherheit:', 'Gasgeruch: keine Schalter, keine Klingel, kein Handy im Haus, kein Feuer – Fenster auf, Gas absperren, Haus verlassen, von draußen Notruf. Rohrbruch: Hauptabsperrventil zudrehen. Stromunfall: Stromkreis abschalten, dann helfen, 112 rufen. Arbeiten an Strom-, Gas- und Wasseranschlüssen nur durch Fachbetriebe.')]; };

// ---------- Versuch ----------
L.versuch({ id: 'hauselektrik', fach: 'technik', bereich: 'Haustechnik', icon: '💡', titel: 'Elektroinstallation im Haus', jg: '7–10',
  kurz: 'Ausschaltung, Wechselschaltung (Treppenhaus) und Kreuzschaltung an der Wand und im Stromlaufplan schalten; Schutzkontaktsteckdose, Schutzleiter, Leitungsschutzschalter und FI im Fehlerfall; der Weg von Strom, Wasser und Gas ins Haus.',
  stichworte: 'Hausinstallation Lichtschalter Treppenhaus Wechselschalter Kreuzschalter Schuko Steckdose Schutzleiter PE FI RCD Fehlerstrom LS Sicherung Zähler Hausanschluss Zählerschrank Potentialausgleich Gas Wasser Ortsnetzstation',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    const S = { teil: 'schalt', art: 'aus', st: { aus: { s1: 0 }, wechsel: { s1: 0, s2: 1 }, kreuz: { s1: 0, k: 0, s2: 1 } }, modus: 'strom', putz: false,
      sv: 'dose', dose: { ein: false, p: 0, gesehen: new Set() },
      f: { pe: true, fi: true, fehler: false, person: false, lsAus: false, fiAus: false, tf: 0, faelle: new Set() },
      ger: { art: 'ls', fall: 'normal', tt: 0, gesehen: new Set() },
      netz: { filter: 'alle', gesehen: new Set() } };
    const log = { aus: new Set(), wechsel: new Set(), kreuz: new Set() };
    let t = 0, G = { u: 1, ox: 0, oy: 0 }; const cache = {};
    const statisch = (key, W, Hh, fn) => { const d = devicePixelRatio || 1, k = [key, W, Hh, d, L.dunkel()].join('|'); let e = cache[key];
      if (!e || e.k !== k) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * d)); cv.height = Math.max(1, Math.round(Hh * d)); const x = cv.getContext('2d'); x.setTransform(d * G.u, 0, 0, d * G.u, d * G.ox, d * G.oy); fn(x); e = cache[key] = { k, cv }; }
      c.drawImage(e.cv, 0, 0, W, Hh); };
    const zuBild = (x, y) => [x * G.u + G.ox, y * G.u + G.oy];
    const info = (x, y, titel, txt) => { const [bx, by] = zuBild(x, y); v.amObjekt(bx, by, titel, h('p', { class: 'hint', style: { margin: 0, fontSize: '15px', lineHeight: '1.4' } }, txt)); };
    const reg = h('div', {});
    const X = { v, S, info, zuBild, statisch, akt: () => { zeigeReg(); v.aktualisiere(); } };
    const schalte = id => { const st = S.st[S.art], vor = lampeAn(S.art, st); st[id] = 1 - st[id]; const nach = lampeAn(S.art, st); if (nach !== vor) log[S.art].add(id + (nach ? '+' : '-')); zeigeReg(); v.aktualisiere(); };
    v.zeiger(C.cv, { down: p => { const q = { x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u };
      if (S.teil === 'schalt') { const R = RAUM[S.art];
        for (const sw of R.schalter) if (Math.hypot(q.x - sw.x, q.y - sw.y) < sw.gr + 18) { schalte(sw.id); return; }
        const P = planGeo(S.art, S.st[S.art]); for (const [id, [x, y]] of Object.entries(P.schalterPos)) if (Math.hypot(q.x - x, q.y - y) < 48) { schalte(id); return; }
        if (Math.hypot(q.x - P.lx, q.y - PLAN_Y) < 30) info(P.lx, PLAN_Y - 24, 'Leuchte E1', 'Schaltzeichen nach DIN EN 60617: Kreis mit Kreuz. Die Lampe liegt zwischen dem geschalteten Leiter (vom Schalter) und dem Neutralleiter N. Das Gehäuse einer Metallleuchte ist zusätzlich am Schutzleiter PE angeschlossen (hier nicht gezeichnet).');
        return; }
      if (S.teil === 'steck') steckTipp(q, X); else netzTipp(q, X); } });

    v.loop(dt => { t += dt; const W = C.w, Hh = C.h, dk = L.dunkel(); c.clearRect(0, 0, W, Hh); const u = Math.min(W / B, Hh / HO); G = { u, ox: (W - B * u) / 2, oy: (Hh - HO * u) / 2 };
      const F = { text: L.farbe('text'), muted: L.farbe('muted') }; X.F = F; X.dk = dk; X.t = t; X.dt = dt; X.W = W; X.H = Hh; X.G = G;
      if (S.teil === 'schalt') {
        statisch('raum-' + S.art, W, Hh, k => raumStatisch(k, S.art, dk));
        c.save(); c.translate(G.ox, G.oy); c.scale(u, u);
        text(c, RAUM[S.art].titel, 22, 28, '700 18px Segoe UI', F.text);
        text(c, 'Schalter antippen – im Raum oder im Stromlaufplan', 22, S.art === 'wechsel' ? 712 : 52, '14px Segoe UI', F.muted);
        raumDynamisch(c, S.art, S.st[S.art], dk, S.putz, t);
        if (S.putz) text(c, 'Röntgenblick: Leitungen (grau) liegen in den Installationszonen unter dem Putz', 24, 735, '600 13px Segoe UI', F.muted);
        planZeichnen(c, S.art, S.st[S.art], dk, t, S.modus); tabelleZeichnen(c, S.art, S.st[S.art], dk);
        c.restore();
      } else if (S.teil === 'steck') steckZeichnen(c, X); else netzZeichnen(c, X);
    });

    const zeigeReg = () => { reg.innerHTML = '';
      if (S.teil === 'schalt') { const st = S.st[S.art];
        reg.append(v.titel('Schaltung'), v.wahl([['aus', '💡 Ausschaltung'], ['wechsel', '🪜 Wechselschaltung'], ['kreuz', '🚪 Kreuzschaltung']], S.art, w => { S.art = w; v.amObjektZu(); zeigeReg(); }),
          h('div', { class: 'reihe' }, ...STELL[S.art].map(id => v.knopf('⇅ ' + spalteName(S.art, id) + ': ' + stellText(S.art, id, st[id]), () => schalte(id)))),
          v.titel('Darstellung'), v.wahl([['strom', '➜ Stromweg'], ['elektronen', '● Elektronen (Zeitlupe)']], S.modus, w => { S.modus = w; }),
          v.wahl([['zu', '🧱 Wand geschlossen'], ['auf', '🔍 Leitungen unter Putz']], S.putz ? 'auf' : 'zu', w => { S.putz = w === 'auf'; }),
          v.text({ aus: 'Ausschaltung: Ein Schalter unterbricht den Außenleiter L. Geschaltet wird immer L, nie N – sonst stünde die ausgeschaltete Lampe noch unter Spannung.',
            wechsel: 'Wechselschaltung: Zwei Wechselschalter sind über zwei korrespondierende Leitungen verbunden. Von jeder Stelle aus kann man das Licht ein- oder ausschalten.',
            kreuz: 'Kreuzschaltung: Zwischen die zwei Wechselschalter kommt ein Kreuzschalter. Er vertauscht die beiden korrespondierenden Leitungen. Für jede weitere Schaltstelle kommt ein weiterer Kreuzschalter dazu.' }[S.art])); }
      else if (S.teil === 'steck') reg.append(...steckRegler(X)); else reg.append(...netzRegler(X)); };
    v.regler.append(v.titel('Teil'), v.wahl([['schalt', '💡 Schaltungen'], ['steck', '🔌 Steckdose und Schutz'], ['netz', '🏠 Vom Netz ins Haus']], S.teil, w => { S.teil = w; v.amObjektZu(); zeigeReg(); }), reg,
      h('p', { class: 'hint', style: { fontWeight: '700', color: 'var(--warn)' } }, '⚠ Arbeiten an der Hausinstallation dürfen nur Elektrofachkräfte ausführen. Nie selbst an Steckdosen, Schaltern oder Leitungen schrauben!'));
    zeigeReg();

    v.schritte([
      { text: '<b>Ausschaltung:</b> Schalte die Lampe im Zimmer ein und wieder aus. Welcher Leiter wird unterbrochen?', pruef: () => log.aus.has('s1+') && log.aus.has('s1-'), tipp: 'Tippe auf den Schalter neben der Tür oder auf S1 im Stromlaufplan.' },
      { text: '<b>Wechselschaltung:</b> Schalte das Licht im Treppenhaus von <b>unten und von oben</b>. Verfolge den Stromweg über die korrespondierenden Leitungen.', pruef: () => [...log.wechsel].some(e => e[1] === '1') && [...log.wechsel].some(e => e[1] === '2') },
      { text: '<b>Kreuzschaltung:</b> Schalte die Flurlampe von allen <b>drei</b> Stellen. Was macht der Kreuzschalter?', pruef: () => ['s1', 'k', 's2'].every(id => [...log.kreuz].some(e => e.startsWith(id))), tipp: 'Gerade: oben–oben und unten–unten. Gekreuzt: oben–unten und unten–oben.' },
      { text: '<b>Steckdose:</b> Stecke den Stecker ein. Welcher Kontakt berührt zuerst – Schutzkontakt oder Stifte?', pruef: () => S.dose.p > .97 },
      { text: '<b>Fehlerfall mit Schutzleiter:</b> Löse einen Gehäuseschluss an der Waschmaschine aus. Was passiert?', pruef: () => S.f.faelle.has('pe') },
      { text: '<b>Ohne Schutzleiter:</b> Klemme den Schutzleiter ab und lass die Person das Gerät berühren – einmal <b>mit</b> und einmal <b>ohne FI</b>.', pruef: () => S.f.faelle.has('person-fi') && S.f.faelle.has('person-ohne') },
      { text: '<b>Vom Netz ins Haus:</b> Finde Hausanschlusskasten, Zähler, FI, Wasserzähler und Gas-Hauptabsperreinrichtung und tippe sie an.', pruef: () => ['hak', 'zaehler', 'fi', 'wz', 'hae'].every(k => S.netz.gesehen.has(k)) }]);
    v.live = true;
    v.auswertung(() => {
      if (S.teil === 'schalt') { const ids = STELL[S.art];
        return [v.tabelle([...ids.map(id => spalteName(S.art, id)), 'Lampe'], tabZeilen(S.art).map(zs => [...ids.map(id => stellText(S.art, id, zs[id])), lampeAn(S.art, zs) ? 'leuchtet' : 'aus'])),
          v.merke('Merke:', 'Der Schalter liegt immer im Außenleiter L (braun). Die Lampe ist mit dem Neutralleiter N (blau) verbunden, ihr Metallgehäuse mit dem Schutzleiter PE (grün-gelb). Ausschaltung: 1 Schaltstelle. Wechselschaltung: 2 Wechselschalter, 2 Schaltstellen. Kreuzschaltung: 2 Wechselschalter + 1 Kreuzschalter je weiterer Stelle.'),
          v.merke('Gut zu wissen:', 'In Treppenhäusern und langen Fluren wird heute oft eine Tasterschaltung mit Stromstoßschalter oder Treppenlicht-Zeitschalter eingebaut. Leitungen liegen in festen Installationszonen: waagerecht 15–45 cm unter der Decke und über dem Fußboden, senkrecht 10–30 cm neben Türen, Fenstern und Raumecken. Vor dem Bohren deshalb nie in diese Zonen bohren.'),
          v.merke('Sicherheit:', 'Schalter, Leuchten und Leitungen anschließen dürfen nur Elektrofachkräfte. Vor jeder Arbeit wird freigeschaltet, gegen Wiedereinschalten gesichert und Spannungsfreiheit festgestellt (5 Sicherheitsregeln).')]; }
      if (S.teil === 'steck') return steckAusw(X);
      return netzAusw(X); });
    v.intern = { S, log, zeigeReg, zustand: () => ({ teil: S.teil, art: S.art, st: { ...S.st[S.art] }, an: lampeAn(S.art, S.st[S.art]), f: { ...S.f, faelle: [...S.f.faelle] } }),
      setze: o => { Object.assign(S, o); zeigeReg(); } };
  }
});
})();
