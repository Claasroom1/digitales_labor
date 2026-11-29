// Digitales Labor – Evolution (Biologie, Jg. 9–10): Darwinfinken, Homologie der Vorderextremitäten, Zeitleiste der Erdgeschichte.
// Eigene Umsetzung, alle Zeichnungen frei mit Canvas 2D (keine Bildvorlagen). Ergänzt den Versuch „Natürliche Selektion“
// (Birkenspanner, Kaninchen: ein Gen, dominant/rezessiv) um ein messbares, fließend verteiltes Merkmal.
// Modell Finken: 300 Mittlere Grundfinken, Schnabeltiefe = Erbanteil + Umweltanteil (Erblichkeit h² = 0,75, Richtwert aus
// Freilandstudien auf der Galápagos-Insel Daphne Major). Nachkommen erben den Mittelwert der Eltern-Erbanteile plus Streuung.
// Dürrejahr: kleine weiche Samen fehlen, es bleiben große harte Samen (Burzeldorn) – Vögel mit tieferem Schnabel überleben eher.
// Richtwerte Dürre 1977: etwa 15 % überlebten, die mittlere Schnabeltiefe der Nachkommen stieg um rund 0,5 mm.
// Zeitleiste: Grenzen nach der Internationalen Chronostratigraphischen Tabelle (gerundet), Ereignisse als gerundete Richtwerte.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const rgb = (f, a = 1) => `rgba(${f[0]},${f[1]},${f[2]},${a})`;
const WEISS = [255, 255, 255], SCHWARZ = [0, 0, 0];
const randn = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const umbruch = (c, txt, x, y, b, lh) => { let zl = ''; for (const w of txt.split(' ')) { const p = zl ? zl + ' ' + w : w; if (c.measureText(p).width > b && zl) { c.fillText(zl, x, y); y += lh; zl = w; } else zl = p; } if (zl) c.fillText(zl, x, y); return y + lh; };
const DW = 1250, DH = 770;
const hinter = (c, W, H) => M.schemaFlaeche(c, W, H, { ton: 'bio' }); /* Labor-Look: gemeinsame Schemafläche (gleiche Werte wie vorher, Licht im Hauch Biologie) */
const tafel = (c, x, y, w, hh) => M.karte(c, x, y, w, hh, { streifen: false }); /* Labor-Look: gemeinsame Karte statt eigenem Verlauf */

// =====================================================================================================
// Teil 1: Darwinfinken – Vogel, Schnabel, Samen
// =====================================================================================================
const GEF = { schwarz: [[66, 62, 60], [20, 19, 20]], braun: [[156, 124, 90], [82, 62, 44]], oliv: [[150, 146, 102], [86, 84, 56]] };
const schnabelForm = (c, bx, by, d, lb, sp, teil) => { /* Ober- (teil 'o') oder Unterschnabel ('u'); bx,by = Mundwinkel */
  const tipY = by + d * .06 - sp * d * .02;
  if (teil === 'o') { c.moveTo(bx - 3, by - d * .56); c.bezierCurveTo(bx + lb * (.3 + sp * .2), by - d * (.66 - sp * .3), bx + lb * (.8 + sp * .05), by - d * (.3 - sp * .22), bx + lb, tipY); c.quadraticCurveTo(bx + lb * .5, by + d * .02, bx, by + d * .03); c.closePath(); }
  else { c.moveTo(bx, by + d * .03); c.quadraticCurveTo(bx + lb * .5, by + d * .02, bx + lb * .97, tipY + d * .02); c.bezierCurveTo(bx + lb * .75, by + d * (.32 - sp * .14), bx + lb * .3, by + d * (.46 - sp * .1), bx - 3, by + d * .44); c.closePath(); }
};
const fink = (c, x, y, s, o = {}) => { /* Grundfink von der Seite: gedrungener Rumpf, großer Kopf ohne abgesetzten Hals, steile Stirn am Schnabel, kurzer Schwanz */
  const gf = GEF[o.gefieder || 'schwarz'], hell = gf[0], dun = gf[1], td = o.tiefe || 1, tl = o.laenge || 1, sp = o.spitz || 0;
  const hx = 30, hy = -26, hr = 16 + td * 1.6, bx = hx + hr * .72, by = hy + 4, d = 19 * td, lb = 17 * tl;
  const sum = (i, a, b) => Math.sin(i * a + b) * .5 + .5; /* feste Streuung ohne Zufall */
  c.save(); c.translate(x, y); c.scale(s * (o.blick || 1), s); c.lineJoin = 'round';
  // Schwanz: kurze, leicht gefächerte Steuerfedern, Verlängerung der Rückenlinie
  for (let i = 0; i < 4; i++) { const a = .5 + i * .07, l = 40 - i * 2, x0 = -26 - i, y0 = 2 + i * 3;
    c.save(); c.translate(x0, y0); c.rotate(Math.PI - a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, rgb(mix(dun, hell, .4))); g.addColorStop(1, rgb(mix(dun, SCHWARZ, .25)));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(l * .6, -5, l, -3.4); c.quadraticCurveTo(l + 2, 0, l, 3.2); c.quadraticCurveTo(l * .6, 4.6, 0, 4); c.closePath(); c.fill();
    c.strokeStyle = rgb(mix(hell, WEISS, .3), .3); c.lineWidth = .6; c.stroke(); c.strokeStyle = rgb(mix(hell, WEISS, .2), .18); c.beginPath(); c.moveTo(2, -.6); c.quadraticCurveTo(l * .5, -1, l - 3, -.9); c.stroke(); c.restore(); }
  // Beine: Lauf (Tarsometatarsus) mit Hornschildern, drei Zehen nach vorn, eine nach hinten, um den Ast gekrallt
  const bein = (bx0, fx, dunkler) => { const fy = 37, col = dunkler ? '#1d1b1b' : '#2f2c2c';
    c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx0, 21); c.lineTo(fx, fy - 1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = .5; for (let k = 1; k < 5; k++) { const t = k / 5, px = bx0 + (fx - bx0) * t, py = 21 + (fy - 1 - 21) * t; c.beginPath(); c.moveTo(px - 1.3, py); c.lineTo(px + 1.3, py - .4); c.stroke(); }
    c.strokeStyle = col; c.lineWidth = 1.8; for (const [ex, ey] of [[10, 1.6], [7, 3.2], [4, 3.6]]) { c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + ex * .6, fy + ey * .2, fx + ex, fy + ey); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(fx + ex, fy + ey); c.quadraticCurveTo(fx + ex + 1.6, fy + ey + 1, fx + ex + .6, fy + ey + 2.6); c.stroke(); c.lineWidth = 1.8; }
    c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx - 4, fy + .5, fx - 7, fy + 2.6); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 7, fy + 2.6); c.quadraticCurveTo(fx - 8.4, fy + 3.8, fx - 7.2, fy + 5); c.stroke(); c.lineCap = 'butt'; };
  bein(0, -2, true);
  // Umriss von Kopf und Rumpf in einem Zug: Stirn – Scheitel – Nacken – Rücken – Bürzel – Unterschwanz – Bauch – Brust – Kehle
  const umriss = () => { c.beginPath(); c.moveTo(bx - 3, by - d * .56);
    c.bezierCurveTo(bx - 5, by - d * .56 - 7, hx + 9, hy - hr - 1, hx - 3, hy - hr);
    c.bezierCurveTo(hx - 15, hy - hr + 1, 6, -35, -6, -28);
    c.bezierCurveTo(-18, -22, -28, -14, -33, -5); c.lineTo(-30, 2);
    c.bezierCurveTo(-28, 10, -24, 16, -17, 19); c.bezierCurveTo(-8, 24, 6, 24, 14, 19);
    c.bezierCurveTo(25, 13, 33, 5, 35, -3); c.bezierCurveTo(37, -9, bx - 7, by + d * .44 + 3, bx - 3, by + d * .44); c.lineTo(bx + 1, by + d * .05); c.closePath(); };
  umriss(); const kg = c.createRadialGradient(hx - 14, hy - 4, 3, 4, -6, 62); kg.addColorStop(0, rgb(mix(hell, WEISS, .18))); kg.addColorStop(.45, rgb(hell)); kg.addColorStop(1, rgb(mix(dun, SCHWARZ, .15)));
  c.fillStyle = kg; c.fill();
  c.save(); umriss(); c.clip();
  if (o.gefieder === 'braun' || o.gefieder === 'oliv') { const bg = c.createLinearGradient(0, -6, 0, 24); bg.addColorStop(0, 'rgba(255,245,225,0)'); bg.addColorStop(1, 'rgba(236,222,190,.6)'); c.fillStyle = bg; c.fillRect(-40, -10, 90, 36); }
  if (o.gefieder === 'braun') { c.strokeStyle = rgb(dun, .5); c.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const sx = -6 + (i * 7.3) % 38, sy = -4 + (i * 5.1) % 22; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 1.2, sy + 4.5); c.stroke(); } } /* Längsstreifen der Brust */
  // Konturfedern: kleine, nach hinten weisende Schuppenbögen, am Kopf feiner
  for (let i = 0; i < 260; i++) { const fx = -34 + sum(i, 12.9898, .3) * 80, fy = -46 + sum(i, 78.233, 1.1) * 70, kl = (fx > 14 && fy < -8 ? .6 : 1) * (.7 + sum(i, 3.7, .5) * .6), a = .35 + sum(i, 5.3, 2) * .5;
    c.strokeStyle = rgb(mix(dun, SCHWARZ, .35), .1 + .08 * sum(i, 9.1, 0)); c.lineWidth = .6; c.beginPath(); c.arc(fx, fy, 2.4 * kl, Math.PI * a, Math.PI * (a + .55)); c.stroke();
    if (i % 3 === 0) { c.strokeStyle = rgb(mix(hell, WEISS, .5), .1); c.beginPath(); c.moveTo(fx + .6, fy - .8); c.lineTo(fx - 2.2 * kl, fy - .2); c.stroke(); } } /* Konturfedern: unregelmäßige, weiche Federspitzen */
  // Schattenseite unten und Glanz auf Scheitel und Rücken
  const sg = c.createLinearGradient(0, -10, 0, 26); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = sg; c.fillRect(-40, -10, 90, 40);
  c.restore();
  // Flügel angelegt: Deckfedern-Reihen, Schirmfedern mit hellen Säumen, Handschwingen als gestaffelte Spitzen
  const fl = () => { c.beginPath(); c.moveTo(18, -14); c.bezierCurveTo(10, -22, -6, -23, -18, -16); c.bezierCurveTo(-30, -9, -40, 2, -47, 12); c.bezierCurveTo(-38, 11, -20, 9, -6, 6); c.bezierCurveTo(8, 3, 18, -4, 18, -14); c.closePath(); };
  fl(); const fg = c.createLinearGradient(-6, -22, -14, 12); fg.addColorStop(0, rgb(mix(hell, WEISS, .1))); fg.addColorStop(1, rgb(mix(dun, SCHWARZ, .2))); c.fillStyle = fg; c.fill();
  c.save(); fl(); c.clip();
  for (let i = 0; i < 5; i++) { const t = i / 4, px = -16 - t * 20, py = 3 + t * 5; c.fillStyle = rgb(mix(dun, SCHWARZ, .25 + t * .1)); c.beginPath(); c.moveTo(px + 14, py - 6); c.quadraticCurveTo(px - 6, py - 3 + i, px - 12 - i * 1.2, py + 3 + i * .6); c.quadraticCurveTo(px - 2, py + 3, px + 14, py); c.fill(); c.strokeStyle = rgb(mix(hell, WEISS, .3), .35); c.lineWidth = .6; c.stroke(); } /* Handschwingen */
  for (let i = 0; i < 3; i++) { const px = -4 - i * 7, py = -8 + i * 4; c.fillStyle = rgb(mix(hell, dun, .35 + i * .12)); c.beginPath(); c.moveTo(px + 10, py - 6); c.quadraticCurveTo(px - 10, py - 3, px - 16, py + 7); c.quadraticCurveTo(px - 2, py + 7, px + 12, py + 2); c.closePath(); c.fill(); c.strokeStyle = rgb(mix(hell, WEISS, .45), .55); c.lineWidth = .8; c.beginPath(); c.moveTo(px - 16, py + 7); c.quadraticCurveTo(px - 2, py + 7, px + 12, py + 2); c.stroke(); } /* Schirmfedern */
  for (const [y0, n, gr, hel, dx] of [[-6, 6, 5.4, .32, 0], [-12, 7, 4, .24, 2.2], [-17, 8, 2.8, .18, .8]]) for (let i = 0; i < n; i++) { const px = 13 - i * (4.6 + gr * .25) - (y0 + 18) * .4 + dx + sum(i + y0, 2.3, 1) * 1.2, py = y0 + i * 1.5 + sum(i * 3 + y0, 1.9, 0) * .8, b = gr * (.85 + sum(i, 4.1, y0) * .3);
    c.fillStyle = rgb(mix(hell, dun, .2 + sum(i, 7.7, y0) * .15), .9); c.beginPath(); c.moveTo(px + b * 1.4, py - b * .9); c.quadraticCurveTo(px - b * .4, py - b, px - b * 1.2, py + b * .5); c.quadraticCurveTo(px + b * .2, py + b * .9, px + b * 1.4, py + b * .2); c.closePath(); c.fill();
    c.strokeStyle = rgb(mix(hell, WEISS, hel), .38); c.lineWidth = .6; c.beginPath(); c.moveTo(px - b * 1.2, py + b * .5); c.quadraticCurveTo(px + b * .2, py + b * .9, px + b * 1.4, py + b * .2); c.stroke(); } /* Deckfedern in versetzten Reihen, Größe nach hinten zunehmend */
  c.restore(); fl(); c.strokeStyle = rgb(mix(dun, SCHWARZ, .4), .5); c.lineWidth = .7; c.stroke();
  // Schnabel
  const dunkelS = o.schnabel !== 'hell', sc = dunkelS ? [[96, 92, 92], [28, 26, 28]] : [[226, 204, 160], [146, 116, 76]];
  c.beginPath(); schnabelForm(c, bx, by, d, lb, sp, 'u'); const ug = c.createLinearGradient(0, by, 0, by + d * .5); ug.addColorStop(0, rgb(sc[1])); ug.addColorStop(.5, rgb(mix(sc[0], sc[1], .35))); ug.addColorStop(1, rgb(sc[1])); c.fillStyle = ug; c.fill();
  c.beginPath(); schnabelForm(c, bx, by, d, lb, sp, 'o'); const og = c.createLinearGradient(0, by - d * .6, 0, by); og.addColorStop(0, rgb(mix(sc[0], WEISS, .25))); og.addColorStop(.45, rgb(sc[0])); og.addColorStop(1, rgb(sc[1])); c.fillStyle = og; c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx + 1, by - d * .45); c.quadraticCurveTo(bx + lb * .35, by - d * (.5 - sp * .25), bx + lb * .6, by - d * (.3 - sp * .15)); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - 2, by + d * .03); c.quadraticCurveTo(bx + lb * .5, by + d * .02, bx + lb * .96, by + d * .07); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(bx + 3, by - d * .36, 1.3, .7, -.3, 0, 7); c.fill(); /* Nasenloch, halb von Federn bedeckt */
  // Stirnfedern greifen über den Schnabelansatz; Zügel und Kinn
  c.strokeStyle = rgb(mix(hell, dun, .45), .85); c.lineWidth = .9; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const t = i / 5, py = by - d * .55 + t * d * .95; c.beginPath(); c.moveTo(bx - 4, py); c.quadraticCurveTo(bx - 1, py + .4, bx + 1.2 - Math.abs(t - .55) * 2, py + 1); c.stroke(); } c.lineCap = 'butt';
  if (o.geist) { c.setLineDash([3, 2.5]); c.strokeStyle = L.dunkel() ? 'rgba(255,255,255,.85)' : 'rgba(20,30,50,.8)'; c.lineWidth = 1.1; c.beginPath(); schnabelForm(c, bx, by, 19 * o.geist, lb, sp, 'o'); c.stroke(); c.beginPath(); schnabelForm(c, bx, by, 19 * o.geist, lb, sp, 'u'); c.stroke(); c.setLineDash([]); }
  // Auge: klein, dunkelbraun, mit schmalem Lidrand; liegt etwa eine Augenbreite hinter dem Schnabelansatz über der Mundspalte
  const ex = bx - 11 - td, ey = by - 7 - d * .08, er = 2.5;
  c.fillStyle = rgb(mix(dun, SCHWARZ, .35)); c.beginPath(); c.ellipse(ex - .3, ey, er + 1.6, er + 1.2, 0, 0, 7); c.fill(); /* Lidrand */
  const ag = c.createRadialGradient(ex - .6, ey - .6, .2, ex, ey, er); ag.addColorStop(0, '#4a3326'); ag.addColorStop(1, '#0c0907'); c.fillStyle = ag; c.beginPath(); c.ellipse(ex, ey + .2, er * 1.05, er * .92, 0, 0, 7); c.fill();
  c.strokeStyle = rgb(mix(hell, WEISS, .3), .55); c.lineWidth = .6; c.beginPath(); c.ellipse(ex - .3, ey, er + 1.6, er + 1.2, 0, Math.PI * .1, Math.PI * .9); c.stroke(); /* Unterlid, schwach hell */
  c.strokeStyle = rgb(mix(dun, SCHWARZ, .6), .8); c.lineWidth = .9; c.beginPath(); c.ellipse(ex, ey + .4, er + 1, er + .6, 0, Math.PI * 1.1, Math.PI * 1.95); c.stroke(); /* Oberlid */
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(ex - .9, ey - .7, .45, 0, 7); c.fill();
  // vorderes Bein, Oberschenkel im Gefieder
  bein(8, 9, false);
  c.restore();
};
const samenKlein = (c, x, y, s = 1, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); const g = c.createRadialGradient(-1, -1, .3, 0, 0, 3.6); g.addColorStop(0, '#e7cf94'); g.addColorStop(1, '#8a6a32'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 3.4, 2.2, 0, 0, 7); c.fill(); c.restore(); };
const burzeldorn = (c, x, y, s = 1, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); /* Teilfrucht des Burzeldorns: verholzter Keil mit zwei Dornen */
  const g = c.createLinearGradient(0, -6, 0, 5); g.addColorStop(0, '#c7a874'); g.addColorStop(.55, '#94733f'); g.addColorStop(1, '#5a4220'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-8, 3); c.quadraticCurveTo(-7, -5, 0, -6); c.quadraticCurveTo(7, -5, 8, 3); c.quadraticCurveTo(0, 5.5, -8, 3); c.fill(); c.strokeStyle = 'rgba(60,40,15,.55)'; c.lineWidth = .6; c.stroke();
  c.strokeStyle = 'rgba(70,48,20,.45)'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 2.6, -5.2 + Math.abs(i) * .5); c.quadraticCurveTo(i * 3.2, -1, i * 3.4, 3.6); c.stroke(); } /* Rippen */
  c.fillStyle = 'rgba(90,64,30,.8)'; for (const [a, b] of [[-4, -3], [3, -3.4], [-1, -1], [5, -.5], [-6, 0]]) { c.beginPath(); c.arc(a, b, .55, 0, 7); c.fill(); } /* Höcker */
  const dorn = (x0, x1, y1) => { const dg = c.createLinearGradient(x0, -5, x1, y1); dg.addColorStop(0, '#9a7a48'); dg.addColorStop(1, '#e6d6b0'); c.fillStyle = dg; c.beginPath(); c.moveTo(x0 - 1.1, -5); c.lineTo(x1, y1); c.lineTo(x0 + 1.1, -5); c.closePath(); c.fill(); };
  dorn(-2.4, -8, -13); dorn(2.4, 8.5, -12.5); c.restore(); };
const lavaStein = (c, x, y, b, hh) => { c.save(); M.schatten(c, x, y + hh * .45, b * 1.1, 8, .3);
  const g = c.createRadialGradient(x - b * .2, y - hh * .5, 4, x, y, b * .65); g.addColorStop(0, '#77706a'); g.addColorStop(.6, '#46403c'); g.addColorStop(1, '#25211f'); c.fillStyle = g;
  c.beginPath(); c.moveTo(x - b / 2, y + hh * .4); c.quadraticCurveTo(x - b * .48, y - hh * .3, x - b * .2, y - hh * .5); c.quadraticCurveTo(x + b * .1, y - hh * .62, x + b * .36, y - hh * .35); c.quadraticCurveTo(x + b * .54, y, x + b / 2, y + hh * .4); c.closePath(); c.fill();
  c.fillStyle = 'rgba(15,12,10,.5)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(x - b * .4 + (i * 37) % (b * .8), y - hh * .3 + (i * 23) % (hh * .65), 1.2 + (i % 3) * .7, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse(x - b * .15, y - hh * .38, b * .2, hh * .08, -.2, 0, 7); c.fill(); c.restore(); };
const insekt = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 6; i++) { const g = c.createRadialGradient(i * 4 - 1, -1, .3, i * 4, 0, 3); g.addColorStop(0, '#bef264'); g.addColorStop(1, '#4d7c0f'); c.fillStyle = g; c.beginPath(); c.arc(i * 4, Math.sin(i * .9) * 1.5, 2.8, 0, 7); c.fill(); } c.fillStyle = '#3f3f1f'; c.beginPath(); c.arc(22, Math.sin(5.4) * 1.5, 2.6, 0, 7); c.fill(); c.restore(); };
const kaktus = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); const g = c.createRadialGradient(-4, -10, 2, 0, -4, 16); g.addColorStop(0, '#86c06a'); g.addColorStop(1, '#2f6b2a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -2, 9, 14, .1, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,250,220,.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-4 + (i * 5) % 9, -10 + i * 3, .8, 0, 7); c.fill(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(4 + Math.cos(a) * 4, -17 + Math.sin(a) * 4, 3.6, 2.2, a, 0, 7); c.fill(); } c.fillStyle = '#b45309'; c.beginPath(); c.arc(4, -17, 2, 0, 7); c.fill(); c.restore(); };
const ARTEN = [
  { id: 'waldsaenger', name: 'Waldsängerfink', tiefe: .42, laenge: .95, spitz: 1, gefieder: 'oliv', gr: .82, schnabel: 'hell', nahrung: 'Insekten', text: 'Dünner, spitzer Schnabel wie eine Pinzette: liest kleine Insekten von Blättern und Zweigen ab. Er gehört zur ältesten Abzweigung im Stammbaum der Darwinfinken.' },
  { id: 'specht', name: 'Spechtfink', tiefe: .86, laenge: 1.3, spitz: .7, gefieder: 'braun', gr: 1, schnabel: 'hell', nahrung: 'Larven (mit Werkzeug)', text: 'Kräftiger, gerader Schnabel. Er stochert mit einem Kaktusstachel oder Zweig Insektenlarven aus Rinde und Holz – ein Vogel, der Werkzeuge benutzt.' },
  { id: 'kaktus', name: 'Kaktusgrundfink', tiefe: .86, laenge: 1.55, spitz: .85, gefieder: 'schwarz', gr: 1, nahrung: 'Kaktusblüten, -früchte', text: 'Langer, spitzer Schnabel: frisst Nektar, Pollen, Fruchtfleisch und Samen der Opuntien-Kakteen.' },
  { id: 'klein', name: 'Kleiner Grundfink', tiefe: .78, laenge: .8, spitz: .2, gefieder: 'schwarz', gr: .86, nahrung: 'kleine, weiche Samen', text: 'Kleiner, spitzer Kegelschnabel: frisst kleine, weiche Samen.' },
  { id: 'mittel', name: 'Mittlerer Grundfink', tiefe: 1.1, laenge: .95, spitz: .1, gefieder: 'schwarz', gr: 1, nahrung: 'mittlere Samen', text: 'Mittelgroßer Kegelschnabel: frisst Samen verschiedener Größe. Nach Dürrejahren haben seine Nachkommen im Mittel tiefere Schnäbel (siehe Simulation).' },
  { id: 'gross', name: 'Großer Grundfink', tiefe: 1.55, laenge: 1.05, spitz: 0, gefieder: 'schwarz', gr: 1.15, nahrung: 'große, harte Samen', text: 'Sehr dicker, kräftiger Schnabel wie eine Zange: knackt große, harte Samen.' }];
const nahrungsBild = (c, id, x, y) => {
  if (id === 'waldsaenger') { insekt(c, x - 12, y, 1); }
  else if (id === 'specht') { c.strokeStyle = '#a3a07a'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 22, y - 8); c.lineTo(x + 6, y + 2); c.stroke(); c.lineCap = 'butt'; insekt(c, x + 6, y + 6, .6); }
  else if (id === 'kaktus') kaktus(c, x, y + 10, .9);
  else if (id === 'klein') { for (let i = 0; i < 5; i++) samenKlein(c, x - 12 + i * 6, y + (i % 2) * 3, .7, i); }
  else if (id === 'mittel') { for (let i = 0; i < 3; i++) samenKlein(c, x - 14 + i * 9, y, 1.2, i); burzeldorn(c, x + 16, y, .8); }
  else { burzeldorn(c, x - 8, y, 1.2, .3); burzeldorn(c, x + 12, y + 1, 1.1, -.4); } };

// Selektion: Überlebenswahrscheinlichkeit je Schnabeltiefe (mm)
const N = 300, M0 = 9.2, VA = .6, VE = .2, BLO = 6, BHI = 13, BB = .25, NB = (BHI - BLO) / BB;
const UMW = {
  normal: { name: 'Normales Jahr', em: '🌾', farbe: '#16a34a', p: zz => .6 * Math.exp(-((zz - 9.3) ** 2) / 8), text: 'kleine und große Samen' },
  duerre: { name: 'Dürrejahr', em: '☀', farbe: '#ea580c', p: zz => .04 + .5 / (1 + Math.exp(-(zz - 10.2) / .5)), text: 'nur große, harte Samen' },
  regen: { name: 'Regenjahr', em: '🌧', farbe: '#2563eb', p: zz => .2 + .5 / (1 + Math.exp((zz - 9.2) / .6)), text: 'viele kleine, weiche Samen' } };
const mittel = a => a.length ? a.reduce((s, t) => s + t.z, 0) / a.length : NaN;
const hist = a => { const n = new Array(NB).fill(0); for (const t of a) { const i = Math.floor((t.z - BLO) / BB); if (i >= 0 && i < NB) n[i]++; } return n; };

// =====================================================================================================
// Teil 2: Homologie – Knochen der Vorderextremität
// =====================================================================================================
const GRUPPEN = {
  oa: { name: 'Oberarmknochen', fach: 'Humerus', farbe: [214, 84, 58], text: 'Ein einziger kräftiger Knochen zwischen Schulter und Ellenbogen – bei allen fünf Tieren.' },
  el: { name: 'Elle', fach: 'Ulna', farbe: [44, 104, 196], text: 'Unterarmknochen auf der Seite des kleinen Fingers. Bei der Fledermaus ist die Elle dünn, kurz und mit der Speiche verwachsen. Beim Vogel ist sie der dickere Unterarmknochen – an ihr sitzen die Armschwingen.' },
  sp: { name: 'Speiche', fach: 'Radius', farbe: [64, 170, 222], text: 'Unterarmknochen auf der Daumenseite. Bei der Fledermaus trägt die lange Speiche den Flügel fast allein.' },
  hw: { name: 'Handwurzelknochen', fach: 'Carpalia', farbe: [226, 170, 16], text: 'Viele kleine Knochen am Handgelenk (Mensch: 8). Beim Vogel sind nur noch zwei frei, die übrigen sind mit den Mittelhandknochen verwachsen.' },
  mh: { name: 'Mittelhandknochen', fach: 'Metacarpalia', farbe: [34, 158, 88], text: 'Beim Menschen fünf in der Handfläche. Bei der Fledermaus sehr lang (sie spannen die Flughaut), beim Vogel zu einem Knochen verwachsen, bei der Katze steil aufgerichtet (Zehengänger).' },
  fi: { name: 'Fingerknochen', fach: 'Phalangen', farbe: [146, 84, 200], text: 'Mensch: Daumen 2, sonst je 3 Fingerglieder. Der Wal hat in der Flosse viele zusätzliche Fingerglieder, die Fledermaus sehr lange Finger, der Vogel nur noch drei kurze Finger.' } };
const ELFENBEIN = [236, 226, 202];
// Ein Finger = Liste von Segmenten [Länge, Winkel, Breite]; das erste Segment ist der Mittelhandknochen
const finger = (x, y, segs, opt = {}) => { const out = []; let px = x, py = y;
  segs.forEach(([l, a, w], i) => { const qx = px + Math.cos(a) * l, qy = py + Math.sin(a) * l; out.push({ g: i === 0 && !opt.ohneMh ? 'mh' : 'fi', a: [px, py], b: [qx, qy], w, k1: 1.05, k2: .95, schaft: .6, kralle: opt.kralle && i === segs.length - 1 ? opt.kralle : 0 }); px = qx + Math.cos(a) * 1.6; py = qy + Math.sin(a) * 1.6; });
  return out; };
const dreh = (p, m, a) => { const dx = p[0] - m[0], dy = p[1] - m[1], co = Math.cos(a), si = Math.sin(a); return [m[0] + dx * co - dy * si, m[1] + dx * si + dy * co]; };
const GLIED = (() => {
  const G = {};
  // Mensch (1 Einheit ≈ 2 mm): Arm seitlich angehoben, Ellenbogen gebeugt, Handfläche nach vorn, Daumen zum Körper
  { const kn = [
      { g: 'el', a: [150, 17], b: [280, 23], w: 12, k1: 1.3, k2: .7, schaft: .5 },
      { g: 'sp', a: [164, 3], b: [282, 9], w: 11, k1: .8, k2: 1.4, schaft: .48 },
      ...finger(293, -2, [[22, -.75, 6], [16, -.65, 5.4], [12, -.58, 4.8]]),
      ...finger(301, 4, [[32, -.12, 5.6], [20, -.12, 5], [12, -.12, 4.3], [9, -.12, 3.8]]),
      ...finger(301, 12, [[32, -.02, 5.6], [22, -.02, 5.1], [14, -.02, 4.4], [10, -.02, 3.9]]),
      ...finger(300, 20, [[30, .1, 5.3], [21, .12, 4.9], [13, .12, 4.1], [9, .12, 3.6]]),
      ...finger(298, 27, [[26, .24, 5], [16, .27, 4.4], [10, .28, 3.8], [8, .3, 3.4]])];
    const hw = [[289, 2, 8, 7, .1], [289, 10, 7, 7, 0], [289, 18, 7, 7, 0], [285, 25, 5, 5, 0], [297, -2, 7, 7, -.3], [298, 5, 6, 6, 0], [298, 12, 7, 8, 0], [297, 20, 7, 8, .1]];
    const haut = [[[[154, 8], [222, 9]], 42], [[[222, 10], [292, 14]], 34], [[[290, 13], [326, 15]], 38], [[[292, 4], [306, -14]], 18]];
    const m = [158, 10], a = -1.25;
    const bd = b => ({ ...b, a: dreh(b.a, m, a), b: dreh(b.b, m, a) });
    G.mensch = { name: 'Mensch', teil: 'Arm', funktion: 'Greifen', fac: 2.25, hautF: [232, 196, 172], hautR: [168, 120, 96],
      knochen: [{ g: 'oa', a: [0, 0], b: [160, 6], w: 24, k1: 1.05, k2: 1.15, schaft: .42 }, ...kn.map(bd)],
      hw: hw.map(([x, y, w, hh, r]) => { const p = dreh([x, y], m, a); return [p[0], p[1], w, hh, r + a]; }),
      haut: [[[[-14, 0], [160, 6]], 54], ...haut.map(([pts, w]) => [pts.map(p => dreh(p, m, a)), w])],
      info: 'Greifhand: fünf bewegliche Finger, der Daumen kann den anderen Fingern gegenübergestellt werden.' }; }
  // Katze (1 Einheit ≈ 1 mm): linkes Vorderbein von der Seite, Zehengänger, Krallen eingezogen
  { const kn = [{ g: 'oa', a: [0, 0], b: [-22, 100], w: 16, k1: 1.2, k2: 1.1, schaft: .45 },
      { g: 'el', a: [-34, 84], b: [-14, 202], w: 10, k1: 1.4, k2: .7, schaft: .5 },
      { g: 'sp', a: [-14, 104], b: [-4, 203], w: 9, k1: .8, k2: 1.3, schaft: .5 },
      ...finger(4, 212, [[11, 1.45, 4.6], [8, 1.0, 3.8], [7, .2, 3.4]], { kralle: 1 })];
    const zehen = [[16, 34], [11, 38], [6, 38], [0, 31]]; /* Zehen II–V; vorn = rechts = Laufrichtung */
    zehen.forEach(([dx, l], i) => kn.push(...finger(-9 + dx, 219 - i, [[l, 1.25, 6], [18, .45, 5], [12, .08, 4.4], [9, .45, 3.8]], { kralle: 1 })));
    G.katze = { name: 'Katze', teil: 'Vorderbein', funktion: 'Laufen', fac: 2.4, hautF: [196, 176, 150], hautR: [120, 100, 80], knochen: kn,
      hw: [[-12, 209, 8, 7, 0], [-3, 209, 8, 7, 0], [5, 208, 6, 6, 0], [-23, 207, 7, 6, .3], [-9, 216, 7, 6, 0], [-2, 216, 7, 6, 0], [5, 215, 6, 6, 0]],
      haut: [[[[-6, -24], [2, 0], [-22, 98]], 52], [[[-24, 96], [-8, 206]], 32], [[[-8, 212], [6, 248], [24, 263], [48, 266]], 20]], boden: 278,
      info: 'Zehengänger: Die Katze läuft auf den Fingern, Mittelhand und Handwurzel stehen schräg über dem Boden. Die Krallen sind eingezogen; der Daumen (Afterkralle) berührt den Boden nicht.' }; }
  // Wal (Delfin, Brustflosse, 1 Einheit ≈ 1,5 mm): kurze, flache Knochen, viele Fingerglieder
  { const kn = [{ g: 'oa', a: [-6, -1], b: [40, 8], w: 30, k1: 1.15, k2: .9, schaft: .72 },
      { g: 'sp', a: [46, 1], b: [96, 5], w: 20, k1: .9, k2: 1, schaft: .82 },
      { g: 'el', a: [44, 22], b: [90, 26], w: 18, k1: .95, k2: .95, schaft: .8 },
      ...finger(126, -10, [[14, -.25, 7], [10, -.2, 6], [8, -.18, 5]]),
      ...finger(128, 0, [[26, .04, 9], [22, .05, 8.5], [19, .06, 8], [17, .07, 7.5], [15, .08, 7], [13, .09, 6.5], [11, .1, 6], [9, .11, 5.2], [7, .12, 4.5]]),
      ...finger(128, 11, [[24, .12, 8.5], [20, .14, 8], [17, .16, 7.5], [15, .18, 7], [13, .2, 6.2], [11, .22, 5.5], [8, .24, 4.5]]),
      ...finger(126, 21, [[20, .28, 7.5], [15, .32, 6.5], [12, .36, 5.5], [9, .4, 4.5]]),
      ...finger(121, 30, [[13, .5, 6], [9, .55, 4.5]])];
    G.wal = { name: 'Wal (Delfin)', teil: 'Brustflosse', funktion: 'Schwimmen, Steuern', fac: 0, hautF: [120, 140, 158], hautR: [60, 76, 92], knochen: kn,
      hw: [[104, 0, 10, 10, 0], [104, 12, 10, 10, .1], [104, 24, 9, 9, 0], [117, -5, 9, 9, 0], [117, 6, 10, 10, 0], [117, 17, 9, 9, 0], [114, 28, 8, 8, .2]],
      flaeche: [[-26, -18], [40, -24], [120, -28], [190, -18], [250, 2], [288, 20], [266, 28], [210, 38], [150, 52], [90, 50], [30, 42], [-26, 22]],
      info: 'Flosse: kurze, flache Knochen, durch Bindegewebe fest verbunden. Viele zusätzliche Fingerglieder verlängern die Flosse.' }; }
  // Fledermaus (1 Einheit ≈ 0,5 mm): lange Speiche, Elle zurückgebildet, sehr lange Mittelhand- und Fingerknochen
  { const kn = [{ g: 'oa', a: [0, 0], b: [62, -16], w: 10, k1: 1.3, k2: 1.2, schaft: .45 },
      { g: 'el', a: [60, -7], b: [112, -20], w: 4.4, k1: 1.4, k2: .5, schaft: .5 },
      { g: 'sp', a: [64, -17], b: [186, -48], w: 8, k1: 1, k2: 1.2, schaft: .45 },
      ...finger(194, -56, [[8, -1.3, 4], [7, -1.25, 3.5], [6, -.7, 3]], { kralle: 1 }),
      ...finger(198, -53, [[100, -.42, 3.6], [14, -.42, 3]]),
      ...finger(199, -48, [[108, -.24, 3.8], [44, -.2, 3], [40, -.15, 2.6], [16, -.1, 2.2]]),
      ...finger(198, -44, [[100, .28, 3.6], [36, .38, 2.8], [30, .46, 2.4]]),
      ...finger(196, -41, [[92, .92, 3.6], [32, 1.04, 2.8], [26, 1.14, 2.4]])];
    G.fledermaus = { name: 'Fledermaus', teil: 'Flügel', funktion: 'Fliegen (Flughaut)', fac: 0, hautF: [118, 94, 80], hautR: [70, 54, 46], knochen: kn,
      hw: [[189, -52, 6, 6, 0], [191, -45, 6, 6, 0], [197, -49, 5, 5, 0]], membran: true, haut: [[[[-2, 0], [62, -16]], 13], [[[62, -16], [190, -50]], 8]],
      info: 'Flughaut: Sie spannt sich zwischen den sehr langen Fingern, dem Körper und dem Bein. Der kurze Daumen mit Kralle bleibt frei.' }; }
  // Vogel (Taube, 1 Einheit ≈ 0,5 mm): Elle dicker als Speiche, Handwurzel-Mittelhand-Knochen verwachsen, drei Finger
  { const kn = [{ g: 'oa', a: [0, 0], b: [88, 10], w: 14, k1: 1.4, k2: 1.2, schaft: .5 },
      { g: 'el', a: [90, 19], b: [200, 22], w: 10, k1: 1.2, k2: 1, schaft: .55 },
      { g: 'sp', a: [95, 7], b: [198, 9], w: 6.5, k1: 1, k2: 1.2, schaft: .5 },
      { g: 'mh', a: [210, 9], b: [278, 10], w: 8, k1: 1.2, k2: 1, schaft: .6 },
      { g: 'mh', a: [214, 17], b: [274, 16], w: 5, k1: 1, k2: 1, schaft: .6 },
      { g: 'mh', a: [210, 9], b: [213, 17], w: 9, k1: 1, k2: 1, schaft: 1 },
      { g: 'mh', a: [276, 10], b: [274, 16], w: 6, k1: 1, k2: 1, schaft: 1 },
      ...finger(211, 4, [[7, -.7, 5], [16, -.45, 3.6]]),
      ...finger(282, 10, [[26, .02, 7], [20, .04, 5]], { ohneMh: true }),
      ...finger(277, 18, [[12, .3, 3.5]], { ohneMh: true })];
    G.vogel = { name: 'Vogel (Taube)', teil: 'Flügel', funktion: 'Fliegen (Federn)', fac: 0, hautF: [168, 172, 182], hautR: [96, 100, 112], knochen: kn,
      hw: [[204, 5, 7, 7, 0], [203, 21, 7, 8, 0]], federn: true,
      info: 'Federflügel: Handwurzel- und Mittelhandknochen sind zu einem Knochen verwachsen, es gibt nur drei Finger. Die Fläche bilden die Federn.' }; }
  return G;
})();
const TIERE = ['mensch', 'katze', 'wal', 'fledermaus', 'vogel'];
const bbox = d => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (x, y, r = 0) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  d.knochen.forEach(b => { add(...b.a, b.w); add(...b.b, b.w); }); (d.flaeche || []).forEach(p => add(...p, 4)); (d.haut || []).forEach(([pts, w]) => pts.forEach(p => add(...p, w / 2)));
  if (d.membran) { add(-46, -62); add(-40, 158); } if (d.federn) { add(552, 62); add(334, 148); add(80, 136); add(-8, -26); } if (d.boden) add(0, d.boden + 4);
  return [x0, y0, x1, y1]; };
TIERE.forEach(t => { GLIED[t].box = bbox(GLIED[t]); });

// Röhrenknochen mit Gelenkenden; Licht von oben links
const knochen = (c, a, b, w, col, opt = {}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], lg = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
  const r1 = w * .5 * (opt.k1 || 1), r2 = w * .5 * (opt.k2 || 1), s = w * .5 * (opt.schaft || .55), R = Math.max(r1, r2);
  c.save(); c.translate(a[0], a[1]); c.rotate(an); c.beginPath();
  if (lg < (r1 + r2) * 1.25) { L.rr(c, -r1, -R, lg + r1 + r2, 2 * R, R); }
  else { const e1 = Math.min(lg * .42, r1 * 2.2), e2 = Math.max(lg * .58, lg - r2 * 2.2);
    c.moveTo(0, -r1); c.bezierCurveTo(r1 * .9, -r1, e1 * .7, -s, e1, -s); c.lineTo(e2, -s); c.bezierCurveTo(lg - (lg - e2) * .7, -s, lg - r2 * .9, -r2, lg, -r2);
    c.arc(lg, 0, r2, -Math.PI / 2, Math.PI / 2); c.bezierCurveTo(lg - r2 * .9, r2, lg - (lg - e2) * .7, s, e2, s); c.lineTo(e1, s); c.bezierCurveTo(e1 * .7, s, r1 * .9, r1, 0, r1);
    c.arc(0, 0, r1, Math.PI / 2, Math.PI * 1.5); c.closePath(); }
  const lit = .6 * Math.sin(an) - .8 * Math.cos(an) > 0;
  const g = c.createLinearGradient(0, lit ? R : -R, 0, lit ? -R : R);
  g.addColorStop(0, rgb(mix(col, WEISS, .6))); g.addColorStop(.32, rgb(mix(col, WEISS, .18))); g.addColorStop(.7, rgb(col)); g.addColorStop(1, rgb(mix(col, SCHWARZ, .42)));
  c.fillStyle = g; c.fill(); c.lineJoin = 'round'; c.strokeStyle = rgb(mix(col, SCHWARZ, .58), .9); c.lineWidth = opt.lw || 1; c.stroke();
  if (lg > (r1 + r2) * 1.6) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(opt.lw || 1, s * .32); c.lineCap = 'round'; const yy = (lit ? 1 : -1) * s * .42;
    c.beginPath(); c.moveTo(r1 * 1.5, yy); c.lineTo(lg - r2 * 1.5, yy); c.stroke(); c.lineCap = 'butt'; }
  c.restore(); };
const kloetzchen = (c, x, y, w, hh, rot, col, lw) => { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createRadialGradient(-w * .25, -hh * .3, .5, 0, 0, Math.max(w, hh) * .75);
  g.addColorStop(0, rgb(mix(col, WEISS, .55))); g.addColorStop(.6, rgb(col)); g.addColorStop(1, rgb(mix(col, SCHWARZ, .38))); c.fillStyle = g; L.rr(c, -w / 2, -hh / 2, w, hh, Math.min(w, hh) * .4); c.fill();
  c.strokeStyle = rgb(mix(col, SCHWARZ, .58), .9); c.lineWidth = lw; c.stroke(); c.restore(); };
const kralle = (c, b, w, lw) => { const an = Math.atan2(b.b[1] - b.a[1], b.b[0] - b.a[0]); c.save(); c.translate(b.b[0], b.b[1]); c.rotate(an); const l = w * 2.6;
  const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#8a8178'); g.addColorStop(1, '#2d2723'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-w * 1.2, -w * .75); c.quadraticCurveTo(l * .6, -w * .9, l, w * .7); c.quadraticCurveTo(l * .45, w * .2, -w * 1.2, w * .7); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = lw; c.stroke(); c.restore(); };
const glatt = (c, pts) => { const n = pts.length; c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); };

// =====================================================================================================
// Teil 3: Zeitleiste der Erdgeschichte (Mio. Jahre vor heute)
// =====================================================================================================
const AEONEN = [['Erdurzeit (Präkambrium)', 4600, 539, [222, 60, 110]], ['Erdaltertum (Paläozoikum)', 539, 252, [140, 186, 130]], ['Erdmittelalter (Mesozoikum)', 252, 66, [92, 190, 200]], ['Erdneuzeit (Känozoikum)', 66, 0, [236, 224, 60]]];
const PERIODEN = [['Hadaikum', 4600, 4000, [174, 2, 126]], ['Archaikum', 4000, 2500, [240, 4, 127]], ['Proterozoikum', 2500, 539, [247, 53, 99]],
  ['Kambrium', 539, 485, [127, 160, 86]], ['Ordovizium', 485, 444, [0, 146, 112]], ['Silur', 444, 419, [179, 225, 182]], ['Devon', 419, 359, [203, 140, 55]], ['Karbon', 359, 299, [103, 165, 153]], ['Perm', 299, 252, [240, 64, 40]],
  ['Trias', 252, 201, [129, 43, 146]], ['Jura', 201, 145, [52, 178, 201]], ['Kreide', 145, 66, [127, 198, 78]], ['Paläogen', 66, 23, [253, 154, 82]], ['Neogen', 23, 2.6, [255, 230, 25]], ['Quartär', 2.6, 0, [249, 249, 127]]];
const EREIG = [
  [4600, 'erde', 'Entstehung der Erde', 'Die Erde entsteht aus Staub und Gestein um die junge Sonne. Anfangs ist sie glühend heiß, Leben ist unmöglich.'],
  [3800, 'zelle', 'Erste Lebewesen', 'Erste einfache Einzeller ohne Zellkern (Bakterien) im Meer. Älteste Spuren: etwa 3,8 bis 3,5 Milliarden Jahre.'],
  [3500, 'stromatolith', 'Stromatolithen', 'Bakterienmatten bilden geschichtete Kalkhügel (Stromatolithen) – die ältesten sichtbaren Fossilien.'],
  [2400, 'sauerstoff', 'Sauerstoff in der Luft', 'Cyanobakterien betreiben Fotosynthese. Der freigesetzte Sauerstoff reichert sich in Meer und Luft an.'],
  [2000, 'eukaryot', 'Zellen mit Zellkern', 'Erste Einzeller mit Zellkern (Eukaryoten). Aus solchen Zellen bestehen später alle Pflanzen, Pilze und Tiere.'],
  [600, 'qualle', 'Erste Vielzeller', 'Weichhäutige Vielzeller im Meer, zum Teil quallenähnlich – noch ohne Schalen und Knochen.'],
  [539, 'trilobit', 'Tiere mit Panzer', '„Kambrische Explosion“: In kurzer Zeit entstehen viele Tiergruppen mit Schalen und Panzern, zum Beispiel Trilobiten.'],
  [500, 'fisch', 'Erste Fische', 'Erste Wirbeltiere: kieferlose Fische mit Knochenpanzer am Kopf.'],
  [470, 'moos', 'Erste Landpflanzen', 'Moosähnliche Pflanzen besiedeln das Land. Später kommen Pflanzen mit Leitbündeln dazu.'],
  [370, 'amphib', 'Erste Amphibien', 'Erste Wirbeltiere mit vier Beinen gehen an Land. Zur Fortpflanzung brauchen sie weiterhin Wasser.'],
  [330, 'farn', 'Steinkohlewälder', 'Riesige Wälder aus Baumfarnen, Schachtelhalmen und Bärlappen. Aus ihnen entsteht die Steinkohle.'],
  [315, 'reptil', 'Erste Reptilien', 'Reptilien legen Eier mit fester Schale – sie sind nicht mehr ans Wasser gebunden.'],
  [252, 'vulkan', 'Großes Massenaussterben', 'Am Ende des Perm sterben etwa 90 % der Meeresarten aus – vermutlich durch gewaltige Vulkanausbrüche.'],
  [230, 'dino', 'Erste Dinosaurier', 'Dinosaurier entstehen und beherrschen danach rund 160 Millionen Jahre lang das Land.'],
  [200, 'saeuger', 'Erste Säugetiere', 'Kleine, spitzmausähnliche Säugetiere leben im Schatten der Dinosaurier, meist nachts.'],
  [150, 'vogel', 'Urvogel', 'Archaeopteryx: Federn wie ein Vogel, aber Zähne, Krallen an den Flügeln und ein langer Knochenschwanz wie ein Reptil.'],
  [130, 'bluete', 'Erste Blütenpflanzen', 'Pflanzen mit Blüten entstehen und werden von Insekten bestäubt.'],
  [66, 'meteor', 'Aussterben der Dinosaurier', 'Ein Asteroid schlägt ein. Die Dinosaurier sterben aus – nur ihre Nachfahren, die Vögel, überleben. Die Säugetiere breiten sich aus.'],
  [7, 'gabel', 'Mensch und Schimpanse trennen sich', 'Vor etwa 7 Millionen Jahren trennen sich die Entwicklungslinien, die zum Menschen und zum Schimpansen führen.'],
  [2.5, 'faustkeil', 'Gattung Homo', 'Frühe Menschen (Gattung Homo) stellen Steinwerkzeuge her.'],
  [.3, 'mensch', 'Homo sapiens', 'Der moderne Mensch (Homo sapiens) entsteht vor etwa 300 000 Jahren in Afrika.']];
const ERDALTER = 4600, TMIN = .15;
const fmtT = t => t >= 1000 ? z(t / 1000, Math.abs(t / 1000 - Math.round(t / 1000)) > .04 ? 1 : 0) + ' Mrd.' : t >= 1 ? z(t, t < 10 && Math.abs(t - Math.round(t)) > .04 ? 1 : 0) + ' Mio.' : z(t * 1000, 0) + ' Tsd.';
const erduhr = t => { const s = Math.round(86400 * (1 - t / ERDALTER)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return [hh, mm, ss].map(x => String(x).padStart(2, '0')).join(':'); };
const ikon = (c, art, x, y, r) => {
  c.save(); c.translate(x, y); const k = r / 26; c.scale(k, k);
  const kreis = (g) => { c.fillStyle = g; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); };
  const lin = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  c.beginPath(); c.arc(0, 0, 26, 0, 7); c.clip();
  const meer = () => kreis(lin(-26, 26, '#7cc4e8', '#1d5f8a')), luft = () => kreis(lin(-26, 26, '#cfe8f7', '#f4efe2'));
  if (art === 'erde') { kreis(lin(-26, 26, '#120a14', '#2a1020')); const g = c.createRadialGradient(-6, -7, 2, 0, 0, 21); g.addColorStop(0, '#ffd27a'); g.addColorStop(.45, '#e4571b'); g.addColorStop(1, '#5a1a08'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill();
    c.fillStyle = 'rgba(40,14,8,.55)'; [[-8, 4, 6, 3], [6, -6, 5, 2.5], [7, 9, 7, 3], [-4, -12, 4, 2]].forEach(([a, b, w, hh]) => { c.beginPath(); c.ellipse(a, b, w, hh, .4, 0, 7); c.fill(); }); }
  else if (art === 'zelle') { meer(); [[-9, -6, .5], [6, 2, -.4], [-2, 11, .1]].forEach(([a, b, ro]) => { c.save(); c.translate(a, b); c.rotate(ro); const g = c.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, 'rgba(210,255,200,.95)'); g.addColorStop(1, 'rgba(60,140,80,.9)'); c.fillStyle = g; L.rr(c, -9, -4, 18, 8, 4); c.fill(); c.strokeStyle = 'rgba(20,70,40,.7)'; c.lineWidth = 1; c.stroke(); c.restore(); }); }
  else if (art === 'stromatolith') { meer(); for (const [a, w] of [[-10, 12], [8, 14]]) for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#a7845a' : '#cfae7e'; c.beginPath(); c.ellipse(a, 26, w - i * 2, 22 - i * 3.6, 0, Math.PI, 0); c.fill(); } }
  else if (art === 'sauerstoff') { meer(); [[-8, 8, 5], [5, -2, 6], [-2, -14, 4], [10, 12, 3.5]].forEach(([a, b, rr]) => M.blase(c, a, b, rr)); c.fillStyle = '#fff'; c.font = '700 11px Segoe UI'; c.textAlign = 'center'; c.fillText('O₂', 5, 2); c.textAlign = 'left'; }
  else if (art === 'eukaryot') { meer(); const g = c.createRadialGradient(-5, -5, 2, 0, 0, 18); g.addColorStop(0, 'rgba(255,240,230,.95)'); g.addColorStop(1, 'rgba(220,170,170,.85)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 18, 15, .3, 0, 7); c.fill(); c.strokeStyle = 'rgba(140,70,70,.7)'; c.lineWidth = 1.2; c.stroke();
    const k2 = c.createRadialGradient(1, -1, 1, 3, 1, 7); k2.addColorStop(0, '#c4a2e8'); k2.addColorStop(1, '#5b3a8c'); c.fillStyle = k2; c.beginPath(); c.arc(3, 1, 6.5, 0, 7); c.fill(); c.fillStyle = 'rgba(80,140,60,.8)'; c.beginPath(); c.ellipse(-9, 4, 3.5, 2, .5, 0, 7); c.fill(); c.beginPath(); c.ellipse(-4, -9, 3, 1.8, -.3, 0, 7); c.fill(); }
  else if (art === 'qualle') { meer(); const g = c.createRadialGradient(-3, -10, 2, 0, -4, 16); g.addColorStop(0, 'rgba(255,235,250,.95)'); g.addColorStop(1, 'rgba(220,140,200,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -2, 15, 12, 0, Math.PI, 0); c.quadraticCurveTo(0, 2, -15, -2); c.fill();
    c.strokeStyle = 'rgba(240,180,225,.8)'; c.lineWidth = 1.2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 4, 0); c.bezierCurveTo(i * 4 + 4, 8, i * 4 - 4, 14, i * 4 + 1, 22); c.stroke(); } }
  else if (art === 'trilobit') { kreis(lin(-26, 26, '#d8c9a8', '#8f7a58')); const g = c.createRadialGradient(-4, -8, 2, 0, 0, 20); g.addColorStop(0, '#9b8a78'); g.addColorStop(1, '#3d3229'); c.fillStyle = g;
    c.beginPath(); c.ellipse(0, -9, 15, 9, 0, Math.PI, 0); c.lineTo(15, -9); c.quadraticCurveTo(13, 12, 0, 20); c.quadraticCurveTo(-13, 12, -15, -9); c.fill(); c.strokeStyle = 'rgba(230,215,190,.55)'; c.lineWidth = 1;
    for (let i = 0; i < 7; i++) { const yy = -6 + i * 3.6, w = 13 - i * 1.3; c.beginPath(); c.moveTo(-w, yy); c.lineTo(w, yy); c.stroke(); } c.beginPath(); c.moveTo(-4, -16); c.lineTo(-4, 16); c.moveTo(4, -16); c.lineTo(4, 16); c.stroke(); }
  else if (art === 'fisch') { meer(); const g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#9aa7b1'); g.addColorStop(1, '#3d4954'); c.fillStyle = g; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-10, -10, 8, -5); c.lineTo(18, -10); c.lineTo(15, 0); c.lineTo(18, 9); c.lineTo(8, 4); c.quadraticCurveTo(-10, 9, -20, 0); c.fill();
    c.fillStyle = 'rgba(200,180,140,.8)'; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-14, -8, -5, -6); c.lineTo(-5, 5); c.quadraticCurveTo(-14, 6, -20, 0); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(-14, -2, 1.5, 0, 7); c.fill(); }
  else if (art === 'moos') { luft(); c.fillStyle = '#7a5a3a'; c.fillRect(-26, 12, 52, 14); c.strokeStyle = '#3f7a2a'; c.lineWidth = 2; c.lineCap = 'round';
    for (const [a, hh] of [[-10, 20], [0, 26], [10, 18]]) { c.beginPath(); c.moveTo(a, 13); c.lineTo(a, 13 - hh * .6); c.lineTo(a - 4, 13 - hh); c.moveTo(a, 13 - hh * .6); c.lineTo(a + 4, 13 - hh); c.stroke(); c.fillStyle = '#c29a3a'; for (const d of [-4, 4]) { c.beginPath(); c.ellipse(a + d, 13 - hh - 2, 2, 3, 0, 0, 7); c.fill(); } }
    c.fillStyle = '#4f8a32'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-21 + i * 6, 13, 3.5, Math.PI, 0); c.fill(); } c.lineCap = 'butt'; }
  else if (art === 'amphib') { luft(); c.fillStyle = '#6b8fb3'; c.fillRect(-26, 10, 52, 16); const g = c.createLinearGradient(0, -6, 0, 8); g.addColorStop(0, '#8a9a5a'); g.addColorStop(1, '#3f4a26'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-22, 4); c.quadraticCurveTo(-10, -6, 8, -3); c.quadraticCurveTo(18, -4, 22, 1); c.quadraticCurveTo(14, 5, 6, 4); c.quadraticCurveTo(-8, 8, -22, 4); c.fill();
    c.strokeStyle = '#3f4a26'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, 3); c.lineTo(10, 11); c.moveTo(-8, 4); c.lineTo(-12, 11); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#111'; c.beginPath(); c.arc(16, -1, 1.2, 0, 7); c.fill(); }
  else if (art === 'farn') { luft(); c.strokeStyle = '#2f6b2a'; c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(s * 6, 0, s * 16, -20); c.stroke();
    for (let i = 1; i < 9; i++) { const t = i / 9, px = s * (6 * 2 * t * (1 - t) + 16 * t * t) * 1, py = 26 - 46 * t; c.fillStyle = 'rgba(70,140,50,.85)'; c.beginPath(); c.ellipse(px - 5, py, 5 - t * 2, 1.6, -.5 * s, 0, 7); c.ellipse(px + 5, py, 5 - t * 2, 1.6, .5 * s, 0, 7); c.fill(); } } }
  else if (art === 'reptil') { kreis(lin(-26, 26, '#f2dfb5', '#c8a070')); const g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#7f8f4a'); g.addColorStop(1, '#3c4420'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-24, 6); c.quadraticCurveTo(-10, -2, 4, -3); c.quadraticCurveTo(16, -6, 20, -1); c.quadraticCurveTo(14, 3, 4, 3); c.quadraticCurveTo(-10, 6, -24, 6); c.fill();
    c.strokeStyle = '#3c4420'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 2); c.lineTo(12, 9); c.moveTo(-4, 3); c.lineTo(-9, 9); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#111'; c.beginPath(); c.arc(16, -3, 1, 0, 7); c.fill(); }
  else if (art === 'vulkan') { kreis(lin(-26, 26, '#5a4a4a', '#2a1c1c')); c.fillStyle = 'rgba(120,110,110,.7)'; c.beginPath(); c.arc(-4, -16, 9, 0, 7); c.arc(6, -20, 7, 0, 7); c.fill();
    const g = c.createLinearGradient(0, -6, 0, 26); g.addColorStop(0, '#4a3a34'); g.addColorStop(1, '#1a1210'); c.fillStyle = g; c.beginPath(); c.moveTo(-26, 26); c.lineTo(-6, -6); c.lineTo(6, -6); c.lineTo(26, 26); c.fill();
    c.strokeStyle = '#ff7a1a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-3, 8, -8, 24); c.moveTo(2, -6); c.quadraticCurveTo(6, 6, 10, 22); c.stroke(); M.leuchten(c, 0, -7, 9, [255, 140, 40], .9); }
  else if (art === 'dino') { kreis(lin(-26, 26, '#cfe6c4', '#8fb070')); const g = c.createLinearGradient(0, -10, 0, 12); g.addColorStop(0, '#8b8f6a'); g.addColorStop(1, '#45472f'); c.fillStyle = g;
    c.beginPath(); c.moveTo(-26, 6); c.quadraticCurveTo(-14, -2, -6, -3); c.quadraticCurveTo(2, -8, 8, -6); c.quadraticCurveTo(12, -16, 16, -22); c.quadraticCurveTo(21, -24, 21, -20); c.quadraticCurveTo(16, -12, 14, 0); c.quadraticCurveTo(10, 6, 4, 7); c.quadraticCurveTo(-10, 8, -26, 6); c.fill();
    c.strokeStyle = '#45472f'; c.lineWidth = 4; c.lineCap = 'round'; for (const a of [-4, 0, 6, 10]) { c.beginPath(); c.moveTo(a, 5); c.lineTo(a, 15); c.stroke(); } c.lineCap = 'butt'; }
  else if (art === 'saeuger') { kreis(lin(-26, 26, '#3a3f2c', '#1d2016')); const g = c.createRadialGradient(-2, -5, 1, 0, 0, 16); g.addColorStop(0, '#a08870'); g.addColorStop(1, '#4b3b2c'); c.fillStyle = g;
    c.beginPath(); c.ellipse(-2, 2, 13, 8, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(8, -3); c.quadraticCurveTo(20, -2, 22, 3); c.quadraticCurveTo(16, 6, 8, 6); c.fill();
    c.strokeStyle = '#6b5644'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(-22, 2, -25, 8); c.stroke(); c.fillStyle = '#d6b8a0'; c.beginPath(); c.arc(8, -4, 2.5, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(13, -1, 1.1, 0, 7); c.fill(); }
  else if (art === 'vogel') { kreis(lin(-26, 26, '#d7ecf7', '#9cc7df')); const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, '#8b6c4a'); g.addColorStop(1, '#3a2a1c'); c.fillStyle = g;
    c.beginPath(); c.ellipse(2, 2, 9, 6, -.3, 0, 7); c.fill(); c.beginPath(); c.arc(10, -5, 4, 0, 7); c.fill(); c.beginPath(); c.moveTo(13, -5); c.lineTo(19, -4); c.lineTo(13, -3); c.fill();
    c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(-8, -20, 6, -22); c.quadraticCurveTo(4, -10, 6, -2); c.fill(); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-8 - i * 3, 6 + i * .8, 4, 1.6, .3, 0, 7); c.fill(); } }
  else if (art === 'bluete') { luft(); c.strokeStyle = '#3f7a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, 4); c.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const g = c.createRadialGradient(Math.cos(a) * 6, Math.sin(a) * 6 - 4, 1, Math.cos(a) * 9, Math.sin(a) * 9 - 4, 9); g.addColorStop(0, '#fff7fb'); g.addColorStop(1, '#e7a7c5'); c.fillStyle = g; c.beginPath(); c.ellipse(Math.cos(a) * 9, Math.sin(a) * 9 - 4, 8, 4.5, a, 0, 7); c.fill(); }
    c.fillStyle = '#eab308'; c.beginPath(); c.arc(0, -4, 4, 0, 7); c.fill(); }
  else if (art === 'meteor') { kreis(lin(-26, 26, '#0f1630', '#3a2a40')); const g = c.createLinearGradient(-20, -20, 8, 8); g.addColorStop(0, 'rgba(255,200,80,0)'); g.addColorStop(1, 'rgba(255,160,60,.95)'); c.strokeStyle = g; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, -22); c.lineTo(6, 6); c.stroke(); c.lineCap = 'butt';
    M.leuchten(c, 7, 7, 12, [255, 200, 120], .9); c.fillStyle = '#5a4a40'; c.beginPath(); c.arc(7, 7, 5, 0, 7); c.fill(); c.fillStyle = '#3a4a2a'; c.fillRect(-26, 18, 52, 8); }
  else if (art === 'gabel') { kreis(lin(-26, 26, '#e9f0e0', '#c3d3b0')); c.strokeStyle = '#6b4a2a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, 4); c.lineTo(-12, -14); c.moveTo(0, 4); c.lineTo(12, -14); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#b45309'; c.beginPath(); c.arc(-12, -15, 3.5, 0, 7); c.fill(); c.fillStyle = '#4b5563'; c.beginPath(); c.arc(12, -15, 3.5, 0, 7); c.fill(); }
  else if (art === 'faustkeil') { kreis(lin(-26, 26, '#efe4cf', '#c7b38f')); const g = c.createLinearGradient(-10, -16, 10, 16); g.addColorStop(0, '#b9a58a'); g.addColorStop(.5, '#7a6650'); g.addColorStop(1, '#3d3226'); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(12, -4, 11, 10); c.quadraticCurveTo(6, 19, 0, 19); c.quadraticCurveTo(-6, 19, -11, 10); c.quadraticCurveTo(-12, -4, 0, -20); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; [[-6, -6, 3, 0], [-8, 6, 1, 12], [4, -10, 9, 2], [3, 6, 9, 13]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2 + 2, (b + e) / 2, d, e); c.stroke(); }); }
  else if (art === 'mensch') { kreis(lin(-26, 26, '#e6eef6', '#b8c6d4')); try { M.figur(c, 0, 25, 2.9, { haare: 'kurz', haarFarbe: 'dunkelbraun', haut: 'mittel' }); } catch (e) { /* Figur nicht verfügbar */ } }
  c.restore();
};

L.versuch({ id: 'evolution', fach: 'biologie', bereich: 'Evolution', icon: '🐦', titel: 'Evolution: Darwinfinken, Vorderbeine im Vergleich, Erdgeschichte', jg: '9–10', stichworte: 'Tiere Darwinfinken Finken Galapagos Schnabel Homologie Vorderbein Arm Mensch Katze Wal Delfin Fledermaus Taube Vogel Flügel Erdgeschichte Zeitleiste Dinosaurier Lamarck Darwin',
  kurz: 'Darwinfinken: Ein Dürrejahr verschiebt die mittlere Schnabelgröße über Generationen (Variation, Vererbung, Selektion; Histogramm). Homologe Knochen in Arm, Bein, Flosse und Flügeln. Maßstäbliche Zeitleiste der Erdgeschichte mit Zoom. Lamarck und Darwin im Vergleich.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let teil = 'finken';
    // ---------- Zustand Finken ----------
    let fModus = 'sim', umw = 'normal', erbe = true, vari = true, pop = [], verlauf = [], phase = 'ruhe', pt = 0, lebt = null, neuPop = null, histU = null, rest = 0, ausgestorben = false, startHist = null, startM = M0, schnell = false;
    let artWahl = 'mittel'; const artenGesehen = new Set(); let duerreMitErbe = false, duerreOhneErbe = false;
    const neuStart = () => { pop = []; for (let i = 0; i < N; i++) { const g = M0 + (vari ? randn() * Math.sqrt(VA) : 0); pop.push({ g, z: g + (vari ? randn() * Math.sqrt(VE) : 0) }); }
      verlauf = []; phase = 'ruhe'; pt = 0; lebt = null; neuPop = null; rest = 0; ausgestorben = false; startHist = hist(pop); startM = mittel(pop); };
    const nachwuchs = ueb => { const out = []; for (let i = 0; i < N; i++) { const a = ueb[Math.floor(Math.random() * ueb.length)], b = ueb[Math.floor(Math.random() * ueb.length)];
      const g = !vari ? M0 : erbe ? (a.g + b.g) / 2 + randn() * Math.sqrt(VA / 2) : M0 + randn() * Math.sqrt(VA); out.push({ g, z: g + (vari ? randn() * Math.sqrt(VE) : 0) }); } return out; };
    const auslese = () => { lebt = pop.map(t => Math.random() < UMW[umw].p(t.z)); };
    const abschluss = () => { const ueb = pop.filter((t, i) => lebt[i]); const e = { jahr: verlauf.length + 1, umw, n: pop.length, nU: ueb.length, mV: mittel(pop), mU: mittel(ueb), erbe, vari, mN: NaN };
      if (umw === 'duerre' && vari) { if (erbe) duerreMitErbe = true; else duerreOhneErbe = true; }
      histU = hist(ueb); if (ueb.length < 2) { ausgestorben = true; neuPop = []; } else { neuPop = nachwuchs(ueb); e.mN = mittel(neuPop); } verlauf.push(e); };
    const jahrStart = () => { if (phase !== 'ruhe' || ausgestorben) return; auslese(); phase = 'auslese'; pt = 0; };
    const sofort = n => { for (let k = 0; k < n && !ausgestorben; k++) { auslese(); abschluss(); if (!ausgestorben) pop = neuPop; } phase = 'ruhe'; lebt = null; };
    neuStart();
    // ---------- Zustand Homologie ----------
    let hAnsicht = 'alle', hFarbe = true, hUmriss = true, hSel = null; const hGesehen = new Set(); let treffer = [];
    // ---------- Zustand Zeitleiste ----------
    let lgT = Math.log10(ERDALTER), lgZ = lgT, zSel = 0; const zGesehen = new Set([0]); let zTreffer = [];
    const slPos = t => Math.round(100 * (Math.log10(ERDALTER) - Math.log10(t)) / (Math.log10(ERDALTER) - Math.log10(TMIN)));
    const slT = w => 10 ** (Math.log10(ERDALTER) - w / 100 * (Math.log10(ERDALTER) - Math.log10(TMIN)));
    let minT = ERDALTER;

    const geo = () => { const u = Math.min(C.w / DW, C.h / DH); return { u, ox: (C.w / u - DW) / 2, oy: (C.h / u - DH) / 2 }; };

    // =============================== Zeichnen: Finken ===============================
    const szene = (x, y, w, hh) => { const dk = L.dunkel();
      c.save(); L.rr(c, x, y, w, hh, 16); c.clip();
      const himmel = c.createLinearGradient(0, y, 0, y + hh * .7); himmel.addColorStop(0, umw === 'regen' ? '#9fb7c9' : '#8cc8ee'); himmel.addColorStop(1, umw === 'duerre' ? '#f4dfb4' : '#e3f1f6'); c.fillStyle = himmel; c.fillRect(x, y, w, hh);
      c.fillStyle = umw === 'duerre' ? 'rgba(150,120,80,.45)' : 'rgba(90,110,90,.45)'; c.beginPath(); c.moveTo(x, y + hh * .5); c.quadraticCurveTo(x + w * .3, y + hh * .3, x + w * .55, y + hh * .46); c.quadraticCurveTo(x + w * .8, y + hh * .36, x + w, y + hh * .48); c.lineTo(x + w, y + hh); c.lineTo(x, y + hh); c.fill(); /* Inselberg */
      const by = y + hh * .62, bg = c.createLinearGradient(0, by, 0, y + hh); bg.addColorStop(0, umw === 'duerre' ? '#b49264' : umw === 'regen' ? '#6f7f4c' : '#9a8762'); bg.addColorStop(1, umw === 'duerre' ? '#7a5a36' : '#4a4630'); c.fillStyle = bg; c.fillRect(x, by, w, y + hh - by);
      if (umw === 'duerre') { c.strokeStyle = 'rgba(70,45,20,.45)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const sx = x + 20 + i * w / 9; c.beginPath(); c.moveTo(sx, by + 20 + (i % 3) * 18); c.lineTo(sx + 18, by + 30 + (i % 2) * 22); c.lineTo(sx + 10, by + 58); c.stroke(); } }
      if (umw !== 'duerre') { c.strokeStyle = umw === 'regen' ? '#4f8a32' : '#7a8a40'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < (umw === 'regen' ? 26 : 10); i++) { const sx = x + 14 + (i * 53) % (w - 28), sy = by + 12 + (i * 29) % (hh * .3); c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - 4, sy - 8, sx - 7, sy - 14); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 3, sy - 9, sx + 6, sy - 13); c.stroke(); } c.lineCap = 'butt'; }
      const nK = umw === 'regen' ? 30 : umw === 'normal' ? 12 : 0, nG = umw === 'duerre' ? 6 : umw === 'normal' ? 4 : 2;
      for (let i = 0; i < nK; i++) samenKlein(c, x + 24 + (i * 47) % (w - 48), by + 22 + (i * 31) % (hh * .3), 1.1, i);
      for (let i = 0; i < nG; i++) burzeldorn(c, x + 50 + (i * 97) % (w - 100), by + 34 + (i * 41) % (hh * .26), 1.5, i * 1.3);
      lavaStein(c, x + w * .5, y + hh * .64, 230, 70);
      const m = mittel(phase === 'nachwuchs' && neuPop && neuPop.length ? neuPop : pop) || M0, td = 1 + (m - 9.5) * .14;
      fink(c, x + w * .47, y + hh * .64 - 128, 2.3, { tiefe: td, geist: verlauf.length ? 1 + (startM - 9.5) * .14 : 0 });
      if (dk) { c.fillStyle = 'rgba(10,15,25,.22)'; c.fillRect(x, y, w, hh); }
      c.restore();
      const kopf = `${UMW[umw].em} ${UMW[umw].name}: ${UMW[umw].text}`; c.font = '700 16px Segoe UI'; c.fillStyle = 'rgba(0,0,0,.55)'; L.rr(c, x + 12, y + 12, c.measureText(kopf).width + 24, 32, 8); c.fill(); c.fillStyle = '#fff'; c.fillText(kopf, x + 24, y + 34);
      c.fillStyle = 'rgba(0,0,0,.55)'; L.rr(c, x + 12, y + hh - 66, w - 24, 54, 8); c.fill(); c.fillStyle = '#fff'; c.font = '700 15px Segoe UI';
      c.fillText(`Vogel mit mittlerer Schnabeltiefe: ${z(m, 2)} mm`, x + 24, y + hh - 43); c.font = '13px Segoe UI'; c.fillText(verlauf.length ? `Jahr ${verlauf.length} · gestrichelt: Schnabel beim Start (${z(startM, 2)} mm)` : 'Start: Mittlere Grundfinken auf Daphne Major', x + 24, y + hh - 22); };
    const histogramm = (x, y, w, hh) => { const dk = L.dunkel(); tafel(c, x - 60, y - 44, w + 80, hh + 100);
      c.fillStyle = L.farbe('text'); c.font = '700 17px Segoe UI'; c.fillText('Schnabeltiefe der Population', x - 40, y - 18);
      const zeigeAlt = phase === 'auslese' ? hist(pop) : phase === 'nachwuchs' ? histU : hist(pop);
      const zeigeU = phase === 'auslese' ? hist(pop.filter((t, i) => lebt[i])) : null, zeigeN = phase === 'nachwuchs' && neuPop ? hist(neuPop) : null;
      const ymax = Math.max(40, Math.ceil(Math.max(...zeigeAlt, ...(zeigeN || [0])) / 10) * 10), X = m => x + (m - BLO) / (BHI - BLO) * w, Y = n => y + hh - n / ymax * hh;
      c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'right';
      for (let n = 0; n <= ymax; n += 10) { c.beginPath(); c.moveTo(x, Y(n)); c.lineTo(x + w, Y(n)); c.stroke(); c.fillText(String(n), x - 6, Y(n) + 4); }
      c.textAlign = 'center'; for (let m = BLO; m <= BHI; m++) c.fillText(String(m), X(m), y + hh + 18); c.fillText('Schnabeltiefe in mm', x + w / 2, y + hh + 38);
      c.save(); c.translate(x - 34, y + hh / 2); c.rotate(-Math.PI / 2); c.fillText('Anzahl Vögel', 0, 0); c.restore(); c.textAlign = 'left';
      const balken = (i, n, f0, f1, a = 1) => { if (n <= 0) return; const bx = X(BLO + i * BB) + 1, bw = w / NB - 2, g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, rgb(f0, a)); g.addColorStop(1, rgb(f1, a)); c.fillStyle = g; c.fillRect(bx, Y(n), bw, Y(0) - Y(n)); };
      const fb = [[96, 165, 250], [37, 99, 235]], fu = [[251, 146, 60], [194, 65, 12]], fg = [[200, 205, 214], [150, 158, 170]];
      if (startHist && verlauf.length) { c.strokeStyle = L.farbe('muted'); c.setLineDash([4, 3]); c.lineWidth = 1.2; c.beginPath(); startHist.forEach((n, i) => { const x0 = X(BLO + i * BB), x1 = X(BLO + (i + 1) * BB); c.lineTo(x0, Y(n)); c.lineTo(x1, Y(n)); }); c.stroke(); c.setLineDash([]); }
      if (phase === 'auslese') { const e = Math.min(1, pt * 1.4); zeigeAlt.forEach((n, i) => { balken(i, n, fg[0], fg[1], 1 - e * .55); balken(i, zeigeU[i], fu[0], fu[1], e); }); }
      else if (phase === 'nachwuchs') { const e = pt * pt * (3 - 2 * pt); zeigeAlt.forEach((n, i) => balken(i, n + ((zeigeN ? zeigeN[i] : 0) - n) * e, mix(fu[0], fb[0], e), mix(fu[1], fb[1], e))); }
      else zeigeAlt.forEach((n, i) => balken(i, n, fb[0], fb[1]));
      const mm = phase === 'nachwuchs' && neuPop && neuPop.length ? mittel(neuPop) : mittel(pop);
      if (Number.isFinite(mm)) { c.strokeStyle = dk ? '#fbbf24' : '#b45309'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(mm), y - 4); c.lineTo(X(mm), y + hh); c.stroke(); c.fillStyle = c.strokeStyle; c.font = '700 14px Segoe UI'; c.fillText('Mittelwert ' + z(mm, 2) + ' mm', X(mm) + 6, y + 10); }
      if (verlauf.length) { c.strokeStyle = L.farbe('muted'); c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(startM), y + 18); c.lineTo(X(startM), y + hh); c.stroke(); c.setLineDash([]); c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.textAlign = 'right'; c.fillText('Start ' + z(startM, 2), X(startM) - 5, y + 30); c.textAlign = 'left'; }
      // Legende
      const lx = x + 12; c.font = '13px Segoe UI';
      const leg = (i, f, t) => { c.fillStyle = rgb(f[1]); c.fillRect(lx, y + 4 + i * 20, 14, 12); c.fillStyle = L.farbe('text'); c.fillText(t, lx + 20, y + 15 + i * 20); };
      if (phase === 'auslese') { leg(0, fg, 'verhungert'); leg(1, fu, 'überlebt (' + lebt.filter(Boolean).length + ' von ' + pop.length + ')'); }
      else if (phase === 'nachwuchs') { leg(0, fb, 'Nachkommen der Überlebenden'); }
      else { leg(0, fb, pop.length + ' Vögel dieses Jahrgangs'); }
      if (ausgestorben && phase === 'ruhe') { c.fillStyle = dk ? 'rgba(127,29,29,.9)' : 'rgba(254,226,226,.96)'; L.rr(c, x + w / 2 - 190, y + hh / 2 - 30, 380, 54, 10); c.fill(); c.fillStyle = dk ? '#fecaca' : '#991b1b'; c.font = '700 16px Segoe UI'; c.textAlign = 'center'; c.fillText('Zu wenige Vögel überlebt – Population erloschen.', x + w / 2, y + hh / 2 + 2); c.textAlign = 'left'; }
    };
    const verlaufDiag = (x, y, w, hh) => { tafel(c, x - 60, y - 40, w + 80, hh + 78); c.fillStyle = L.farbe('text'); c.font = '700 16px Segoe UI'; c.fillText('Mittlere Schnabeltiefe der Nachkommen', x - 40, y - 15);
      const pts = [[0, startM], ...verlauf.filter(e => Number.isFinite(e.mN)).map(e => [e.jahr, e.mN])], jmax = Math.max(10, verlauf.length);
      let lo = Math.min(8.6, ...pts.map(p => p[1])) , hi = Math.max(10.4, ...pts.map(p => p[1])); lo = Math.floor(lo * 2) / 2; hi = Math.ceil(hi * 2) / 2;
      const X = j => x + j / jmax * w, Y = m => y + hh - (m - lo) / (hi - lo) * hh;
      c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'right';
      for (let m = lo; m <= hi + 1e-9; m += .5) { c.beginPath(); c.moveTo(x, Y(m)); c.lineTo(x + w, Y(m)); c.stroke(); c.fillText(z(m, 1), x - 6, Y(m) + 4); }
      c.textAlign = 'center'; const st = jmax > 20 ? 5 : jmax > 10 ? 2 : 1; for (let j = 0; j <= jmax; j += st) c.fillText(String(j), X(j), y + hh + 16); c.fillText('Jahr (Generation)', x + w / 2, y + hh + 32); c.textAlign = 'left';
      verlauf.forEach(e => { const f = UMW[e.umw].farbe; c.fillStyle = f; c.globalAlpha = .14; c.fillRect(X(e.jahr - 1), y, X(1) - X(0), hh); c.globalAlpha = 1; });
      c.strokeStyle = L.dunkel() ? '#fbbf24' : '#b45309'; c.lineWidth = 2.4; c.beginPath(); pts.forEach(([j, m], i) => i ? c.lineTo(X(j), Y(m)) : c.moveTo(X(j), Y(m))); c.stroke();
      pts.forEach(([j, m]) => { c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(X(j), Y(m), 4, 0, 7); c.fill(); });
      c.font = '12px Segoe UI'; let lx = x + w - 330; for (const k of ['normal', 'duerre', 'regen']) { c.fillStyle = UMW[k].farbe; c.globalAlpha = .4; c.fillRect(lx, y - 26, 12, 10); c.globalAlpha = 1; c.fillStyle = L.farbe('muted'); c.fillText(UMW[k].name, lx + 16, y - 17); lx += 110; }
    };
    const artenBild = () => { const dk = L.dunkel();
      c.fillStyle = L.farbe('text'); c.font = '700 20px Segoe UI'; c.fillText('Darwinfinken: eine Ausgangsart – viele Schnabelformen', 30, 38);
      c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('Tippe einen Vogel an. Alle Arten stammen von einer Finkenart ab, die vor 2–3 Mio. Jahren vom südamerikanischen Festland auf die Galápagos-Inseln kam.', 30, 62);
      const lx = i => 115 + i * 204, ly = 330, wurzel = [400, 690], k1 = [560, 610], k2 = [770, 520];
      c.strokeStyle = dk ? '#a3b18a' : '#6b7a4a'; c.lineWidth = 5; c.lineCap = 'round';
      const ast = (a, b) => { c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0], a[1] - (a[1] - b[1]) * .5, b[0], b[1] + (a[1] - b[1]) * .5, b[0], b[1]); c.stroke(); };
      ast(wurzel, [lx(0), ly]); ast(wurzel, k1); ast(k1, [lx(1), ly]); ast(k1, k2); for (let i = 2; i < 6; i++) ast(k2, [lx(i), ly]); c.lineCap = 'butt';
      for (const p of [wurzel, k1, k2]) { c.fillStyle = dk ? '#d9e4c4' : '#4b5a30'; c.beginPath(); c.arc(p[0], p[1], 7, 0, 7); c.fill(); }
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Grundfinken', k2[0] + 12, k2[1] + 4);
      fink(c, wurzel[0] - 150, wurzel[1] - 8, .95, { tiefe: .9, laenge: .95, spitz: .3, gefieder: 'braun', schnabel: 'hell' });
      c.fillStyle = L.farbe('text'); c.font = '700 14px Segoe UI'; c.fillText('gemeinsamer Vorfahr', wurzel[0] - 200, wurzel[1] + 50); c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('(Finkenart vom Festland)', wurzel[0] - 200, wurzel[1] + 68);
      ARTEN.forEach((a, i) => { const x = lx(i), y = 170, an = artWahl === a.id;
        if (an) { c.fillStyle = dk ? 'rgba(45,212,191,.16)' : 'rgba(15,118,110,.1)'; L.rr(c, x - 98, 80, 196, 262, 14); c.fill(); c.strokeStyle = L.farbe('acc'); c.lineWidth = 2; c.stroke(); }
        const ast2 = c.createLinearGradient(x - 70, 0, x + 70, 0); ast2.addColorStop(0, '#6b4a2a'); ast2.addColorStop(.5, '#a07850'); ast2.addColorStop(1, '#5a3a20'); c.fillStyle = ast2; L.rr(c, x - 70, y + 4 + 37.5 * a.gr * .95, 140, 9, 4); c.fill();
        fink(c, x - 4, y + 4, a.gr * .95, a);
        c.textAlign = 'center'; c.fillStyle = L.farbe('text'); c.font = '700 15px Segoe UI'; c.fillText(a.name, x, 262); c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(a.nahrung, x, 282); c.textAlign = 'left';
        c.save(); c.translate(x, 306); c.scale(1.6, 1.6); nahrungsBild(c, a.id, 0, 0); c.restore(); });
      const a = ARTEN.find(q => q.id === artWahl); tafel(c, 830, 560, 400, 190); c.fillStyle = L.farbe('text'); c.font = '700 17px Segoe UI'; c.fillText(a.name, 850, 590); c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); umbruch(c, a.text, 850, 616, 360, 20);
      tafel(c, 600, 640, 210, 110); c.font = '13px Segoe UI'; c.fillStyle = L.farbe('text'); umbruch(c, 'Auf verschiedenen Inseln gab es verschiedene Nahrung. So entstanden aus einer Art viele angepasste Arten (adaptive Radiation).', 614, 662, 186, 17);
    };
    // =============================== Zeichnen: Homologie ===============================
    const glied = (d, x0, y0, bw, bh, lw0) => { const [a, b, cc, dd] = d.box, k = Math.min(bw / (cc - a), bh / (dd - b)), ox = x0 + (bw - (cc - a) * k) / 2 - a * k, oy = y0 + (bh - (dd - b) * k) / 2 - b * k, dk = L.dunkel();
      c.save(); c.translate(ox, oy); c.scale(k, k); const lw = lw0 / k;
      const farbe = g => { const f = hFarbe ? mix(GRUPPEN[g].farbe, ELFENBEIN, .28) : ELFENBEIN; return hSel && hSel !== g ? mix(f, dk ? [70, 78, 92] : [214, 218, 224], .72) : f; };
      if (hUmriss) {
        if (d.boden) { c.fillStyle = dk ? 'rgba(255,255,255,.08)' : 'rgba(60,50,40,.12)'; c.fillRect(-60, d.boden, 140, 3 / k); }
        if (d.flaeche) { c.beginPath(); glatt(c, d.flaeche); const g = c.createLinearGradient(0, -24, 0, 60); g.addColorStop(0, rgb(mix(d.hautF, WEISS, .3), .75)); g.addColorStop(1, rgb(d.hautR, .75)); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(d.hautR, .9); c.lineWidth = lw * 1.4; c.stroke(); }
        if (d.membran) { /* Fledermaus von unten: schlanker Rumpf, Kopf mit Schnauze und großen Ohren, dünne Flughaut */
          const fi = d.knochen.filter(q => q.g === 'fi'), mhs = d.knochen.filter(q => q.g === 'mh'), tII = fi[2].b, tIII = fi[5].b, tIV = fi[7].b, tV = fi[9].b;
          const hand = [194, -50], huefte = [-6, 62], knie = [14, 84], fuss = [30, 116], schwanz = [-16, 150], schwanzB = [-16, 70];
          const ein = (p, q, t, z0 = hand) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; c.quadraticCurveTo(mx + (z0[0] - mx) * t, my + (z0[1] - my) * t, q[0], q[1]); }; /* eingebuchteter Hautrand */
          const flughaut = () => { c.beginPath(); c.moveTo(-4, -6); c.quadraticCurveTo(90, -44, 194, -60); c.lineTo(tII[0], tII[1]); c.lineTo(tIII[0], tIII[1]);
            ein(tIII, tIV, .3); ein(tIV, tV, .32); ein(tV, fuss, .3); c.lineTo(knie[0], knie[1]); c.lineTo(huefte[0], huefte[1]); c.lineTo(-2, 10); c.closePath(); };
          const schwanzhaut = () => { c.beginPath(); c.moveTo(huefte[0], huefte[1]); c.lineTo(knie[0], knie[1]); c.lineTo(fuss[0], fuss[1]); ein(fuss, schwanz, .28, [-10, 70]); c.lineTo(schwanzB[0], schwanzB[1]); c.closePath(); };
          const hautFarbe = (a) => { const g = c.createRadialGradient(hand[0], hand[1], 20, hand[0], hand[1], 320); g.addColorStop(0, `rgba(96,66,52,${a})`); g.addColorStop(1, `rgba(62,42,34,${a + .1})`); return g; };
          for (const f of [flughaut, schwanzhaut]) { f(); c.fillStyle = hautFarbe(dk ? .5 : .36); c.fill(); }
          // Elastinfasern quer zwischen den Fingern und feine Blutgefäße entlang der Knochen
          flughaut(); c.save(); c.clip(); c.strokeStyle = dk ? 'rgba(200,180,170,.16)' : 'rgba(40,28,24,.2)'; c.lineWidth = lw * .7;
          const auf = (b, t) => [b.a[0] + (b.b[0] - b.a[0]) * t, b.a[1] + (b.b[1] - b.a[1]) * t];
          const mIII = mhs[2], mIV = mhs[3], mV = mhs[4];
          for (const [A, B] of [[mIII, mIV], [mIV, mV]]) for (let k = 1; k < 9; k++) { const p = auf(A, k / 9), q = auf(B, k / 9); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2 + 4, (p[1] + q[1]) / 2 + 3, q[0], q[1]); c.stroke(); }
          for (let k = 1; k < 7; k++) { const p = auf(mV, k / 7 - .04 * (k % 2)), q = [huefte[0] + (fuss[0] - huefte[0]) * (k / 7) + 2, 18 + k * 14 + (k % 3) * 3]; c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[0] - 30, p[1] + 6 + k * 2, q[0] + 40, q[1] + 10 - (k % 2) * 8, q[0], q[1]); c.stroke(); }
          c.strokeStyle = 'rgba(150,60,60,.22)'; c.lineWidth = lw * .8; for (const b of [mIII, mIV, mV]) for (let k = 2; k < 8; k += 2) { const p = auf(b, k / 9); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + 8, p[1] + 10, p[0] + 3, p[1] + 20); c.stroke(); }
          c.restore();
          flughaut(); c.strokeStyle = 'rgba(40,30,26,.75)'; c.lineWidth = lw * 1.1; c.stroke(); schwanzhaut(); c.stroke();
          // Schwanz: feingliedrige Schwanzwirbel, die in der Schwanzflughaut liegen (durch die dünne Haut sichtbar)
          const sw = []; { let px = -16, py = 68; for (let i = 0; i < 11; i++) { const l = 9 - i * .45, an = 1.57 - i * .012; sw.push([[px, py], [px + Math.cos(an) * l, py + Math.sin(an) * l], 3.4 - i * .2]); px += Math.cos(an) * (l + .8); py += Math.sin(an) * (l + .8); } }
          for (const [a, b, w] of sw) knochen(c, a, b, w, [150, 122, 104], { k1: 1.15, k2: 1.05, schaft: .7, lw: lw * .6 });
          schwanzhaut(); c.fillStyle = dk ? 'rgba(80,56,46,.28)' : 'rgba(96,66,52,.2)'; c.fill();
          c.save(); schwanzhaut(); c.clip(); c.strokeStyle = dk ? 'rgba(200,180,170,.14)' : 'rgba(40,28,24,.18)'; c.lineWidth = lw * .6;
          for (let k = 1; k < 9; k++) { const t = k / 9, p = [-15, 70 + t * 78], q = [knie[0] + (fuss[0] - knie[0]) * t * .9 + 2, knie[1] + (fuss[1] - knie[1]) * t * .9 + t * 20]; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 6, q[0], q[1]); c.stroke(); } c.restore();
          // Sporn (Calcar): Knorpelstab vom Fußgelenk am Rand der Schwanzflughaut entlang
          const rk = [(fuss[0] + schwanz[0]) / 2 + (-10 - (fuss[0] + schwanz[0]) / 2) * .28, (fuss[1] + schwanz[1]) / 2 + (70 - (fuss[1] + schwanz[1]) / 2) * .28], rand = t => [(1 - t) ** 2 * fuss[0] + 2 * t * (1 - t) * rk[0] + t * t * schwanz[0], (1 - t) ** 2 * fuss[1] + 2 * t * (1 - t) * rk[1] + t * t * schwanz[1]];
          c.lineCap = 'round'; c.strokeStyle = 'rgba(214,196,176,.95)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(fuss[0], fuss[1]); for (let k = 1; k <= 10; k++) { const q = rand(k * .05); c.lineTo(q[0] + .6, q[1] - .8); } c.stroke();
          c.strokeStyle = 'rgba(90,70,60,.6)'; c.lineWidth = .5; c.stroke();
          // Hinterbein: Oberschenkel (behaart), Unterschenkel (nackte Haut), Fuß mit fünf gleich langen Zehen und gebogenen Krallen
          const glied2 = (p, q, w1, w2, f0, f1) => { const an = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(an), ny = Math.cos(an);
            c.beginPath(); c.moveTo(p[0] + nx * w1, p[1] + ny * w1); c.lineTo(q[0] + nx * w2, q[1] + ny * w2); c.arc(q[0], q[1], w2, an + Math.PI / 2, an - Math.PI / 2, true); c.lineTo(p[0] - nx * w1, p[1] - ny * w1); c.arc(p[0], p[1], w1, an - Math.PI / 2, an + Math.PI / 2, true); c.closePath();
            const g = c.createLinearGradient(p[0] + nx * w1, p[1] + ny * w1, p[0] - nx * w1, p[1] - ny * w1); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(40,28,22,.55)'; c.lineWidth = lw * .7; c.stroke(); };
          glied2(knie, fuss, 2.4, 1.7, '#8a6c5c', '#5a443a');
          glied2(huefte, knie, 4.6, 2.8, '#7d6352', '#4d3b31');
          c.save(); c.beginPath(); c.arc(huefte[0], huefte[1], 6, 0, 7); c.moveTo(huefte[0], huefte[1]); c.lineTo(knie[0], knie[1]); c.lineTo(knie[0] - 6, knie[1] - 9); c.closePath(); c.clip(); c.lineWidth = .5;
          for (let i = 0; i < 40; i++) { const t = (i * .618) % 1, px = huefte[0] + (knie[0] - huefte[0]) * t * .8 + Math.sin(i * 2.3) * 2.5, py = huefte[1] + (knie[1] - huefte[1]) * t * .8 + Math.cos(i * 1.7) * 2.5; c.strokeStyle = i % 2 ? 'rgba(180,150,125,.4)' : 'rgba(40,30,24,.35)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 1.6, py + 2); c.stroke(); } c.restore();
          c.fillStyle = '#6e5546'; c.beginPath(); c.ellipse(fuss[0] + 2.5, fuss[1] + 4, 2.6, 5, -.5, 0, 7); c.fill(); /* Fußsohle */
          for (let i = 0; i < 5; i++) { const sx = fuss[0] + 1.2 + i * 1.5, sy = fuss[1] + 7.5 - i * .5, ex = sx + 1.6 + i * .3, ey = sy + 8;
            c.strokeStyle = '#5e4a3e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = 'rgba(30,22,18,.6)'; c.lineWidth = .4; c.beginPath(); c.moveTo(sx + (ex - sx) * .5 - .7, sy + (ey - sy) * .5); c.lineTo(sx + (ex - sx) * .5 + .7, sy + (ey - sy) * .5); c.stroke();
            c.fillStyle = '#1e1612'; c.beginPath(); c.moveTo(ex - .7, ey - .4); c.quadraticCurveTo(ex + 1.8, ey + 1.2, ex - .4, ey + 3.6); c.quadraticCurveTo(ex + .4, ey + 1.6, ex + .6, ey - .2); c.closePath(); c.fill(); } /* hakenförmige Krallen zum Aufhängen */
          c.lineCap = 'butt';
          // Rumpf von unten: breiter, gewölbter Brustkorb, schmalere Taille, Becken; dichtes, kurzes Bauchfell
          const rumpf = () => { c.beginPath(); c.moveTo(-16, -14); c.bezierCurveTo(-8, -14, -2, -9, 1, -3); c.bezierCurveTo(5, 4, 5, 17, 1.5, 27); c.bezierCurveTo(-1.5, 36, -4, 44, -4.5, 54);
            c.bezierCurveTo(-4, 62, -9, 68, -13, 71); c.lineTo(-19, 71); c.bezierCurveTo(-23, 68, -28, 62, -28, 54); c.bezierCurveTo(-27.5, 44, -30.5, 36, -33.5, 27); c.bezierCurveTo(-37, 17, -37, 4, -33, -3); c.bezierCurveTo(-30, -9, -24, -14, -16, -14); c.closePath(); };
          rumpf(); const rg = c.createRadialGradient(-20, 6, 3, -16, 16, 40); rg.addColorStop(0, '#b49880'); rg.addColorStop(.45, '#94785f'); rg.addColorStop(1, '#5a463a'); c.fillStyle = rg; c.fill();
          c.save(); rumpf(); c.clip();
          const bh = c.createLinearGradient(0, 30, 0, 70); bh.addColorStop(0, 'rgba(60,44,36,0)'); bh.addColorStop(1, 'rgba(60,44,36,.35)'); c.fillStyle = bh; c.fillRect(-40, 30, 50, 45); /* Bauch tiefer als die Brustwölbung */
          c.strokeStyle = 'rgba(70,52,42,.1)'; c.lineWidth = .8; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-16 + s * 3, 2 + k * 7); c.quadraticCurveTo(-16 + s * 14, 4 + k * 7.5, -16 + s * 18, 12 + k * 8); c.stroke(); } /* Rippenbögen schwach unter dem Fell */
          c.lineWidth = .5; const hz = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 900; i++) { const x = -37 + hz(i, 1) * 42, y = -15 + hz(i, 2) * 88, a = 1.57 + (x + 16) * .045 + Math.sin(i * 2.7) * .3, l = 1.8 + (i % 4) * .4;
            c.strokeStyle = i % 3 === 0 ? 'rgba(60,44,34,.3)' : 'rgba(214,190,166,.22)'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + .4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
          c.restore();
          rumpf(); c.strokeStyle = 'rgba(50,38,30,.5)'; c.lineWidth = lw * .8; c.stroke();
          c.strokeStyle = 'rgba(120,96,80,.3)'; c.lineWidth = .45; for (let i = 0; i < 46; i++) { const t = i / 46, y = -6 + t * 66, xr = t < .5 ? 2.5 - Math.abs(t - .25) * 6 : -1 - (t - .5) * 8; for (const x of [xr, -32 - xr]) { c.beginPath(); c.moveTo(x - (x > -16 ? 1 : -1), y); c.lineTo(x + (x > -16 ? 1.4 : -1.4), y + 1.6); c.stroke(); } } /* Haarspitzen am Rand */
          // Ohren: große, an der Basis breite, abgerundete Ohrmuscheln mit Querfalten und schmalem, spitzem Tragus
          const ohr = s => { c.save(); c.translate(-16 + s * 8, -28); c.scale(s, 1); c.rotate(.38);
            const muschel = () => { c.beginPath(); c.moveTo(-6, 3); c.bezierCurveTo(-9, -4, -7, -16, -4, -24); c.bezierCurveTo(-2, -30, 4, -31, 6, -27); c.bezierCurveTo(9, -21, 11, -10, 9, -2); c.bezierCurveTo(8, 3, 6, 7, 2, 8); c.bezierCurveTo(-1, 8, -4, 6, -6, 3); c.closePath(); };
            muschel(); const og = c.createLinearGradient(-8, 0, 12, -10); og.addColorStop(0, '#7a5c4e'); og.addColorStop(.5, '#9a7766'); og.addColorStop(1, '#5c443a'); c.fillStyle = og; c.fill();
            c.save(); muschel(); c.clip(); const ig = c.createRadialGradient(1, -12, 1, 1, -12, 14); ig.addColorStop(0, 'rgba(196,150,132,.55)'); ig.addColorStop(1, 'rgba(196,150,132,0)'); c.fillStyle = ig; c.fillRect(-10, -32, 24, 38);
            c.strokeStyle = 'rgba(60,40,32,.3)'; c.lineWidth = .6; for (let k = 0; k < 6; k++) { const v = -3 - k * 3.6, r = 9.6 - Math.abs(k - 2) * .6; c.beginPath(); c.moveTo(r, v); c.lineTo(3, v + .3); c.stroke(); }
            c.strokeStyle = 'rgba(230,200,185,.18)'; for (let k = 0; k < 6; k++) { const v = -2.3 - k * 3.6, r = 9.4 - Math.abs(k - 2) * .6; c.beginPath(); c.moveTo(r, v); c.lineTo(3.2, v + .3); c.stroke(); } c.restore(); /* Querfalten der hinteren Ohrhälfte */
            muschel(); c.strokeStyle = 'rgba(46,32,26,.75)'; c.lineWidth = .8; c.stroke();
            c.beginPath(); c.moveTo(-4, 4); c.bezierCurveTo(-4.6, -2, -3.8, -8, -2.4, -12); c.quadraticCurveTo(-1.6, -13, -1.1, -12); c.bezierCurveTo(-.6, -7, -.4, -1, -1.2, 4); c.closePath(); c.fillStyle = '#a07e6c'; c.fill(); c.strokeStyle = 'rgba(60,40,32,.6)'; c.lineWidth = .5; c.stroke(); /* Tragus */
            c.restore(); };
          ohr(-1); ohr(1);
          // Kopf: breiter Hirnschädel, nach vorn verjüngte Schnauze mit Nasenpolster; kleine Augen seitlich vor den Ohren
          const kopf = () => { c.beginPath(); c.moveTo(-16, -50); c.bezierCurveTo(-13, -50, -11.5, -47, -11.2, -43); c.bezierCurveTo(-11, -40, -9, -37, -6.5, -34); c.bezierCurveTo(-4, -30, -4, -20, -8, -15); c.bezierCurveTo(-10, -13, -13, -12, -16, -12);
            c.bezierCurveTo(-19, -12, -22, -13, -24, -15); c.bezierCurveTo(-28, -20, -28, -30, -25.5, -34); c.bezierCurveTo(-23, -37, -21, -40, -20.8, -43); c.bezierCurveTo(-20.5, -47, -19, -50, -16, -50); c.closePath(); };
          kopf(); const kg2 = c.createRadialGradient(-19, -34, 1, -16, -28, 18); kg2.addColorStop(0, '#a98c74'); kg2.addColorStop(.6, '#86695a'); kg2.addColorStop(1, '#55423a'); c.fillStyle = kg2; c.fill();
          c.save(); kopf(); c.clip(); c.lineWidth = .45; for (let i = 0; i < 200; i++) { const x = -27 + ((i * 23.7) % 22), y = -40 + ((i * 37.3) % 29), a = 1.57 + (x + 16) * .08; c.strokeStyle = i % 3 ? 'rgba(200,174,150,.25)' : 'rgba(50,36,30,.3)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6); c.stroke(); }
          const sn = c.createLinearGradient(0, -49, 0, -38); sn.addColorStop(0, 'rgba(120,88,74,.9)'); sn.addColorStop(1, 'rgba(120,88,74,0)'); c.fillStyle = sn; c.fillRect(-24, -50, 16, 13); c.restore(); /* fast nackte Schnauze */
          kopf(); c.strokeStyle = 'rgba(46,34,28,.55)'; c.lineWidth = lw * .7; c.stroke();
          c.fillStyle = '#4a3530'; c.beginPath(); c.ellipse(-16, -47.2, 3.6, 2, 0, 0, 7); c.fill(); c.fillStyle = '#1a1210'; c.beginPath(); c.ellipse(-17.6, -47.4, .9, .6, -.5, 0, 7); c.ellipse(-14.4, -47.4, .9, .6, .5, 0, 7); c.fill(); /* Nasenpolster mit Nasenlöchern */
          c.strokeStyle = 'rgba(40,28,24,.45)'; c.lineWidth = .5; c.beginPath(); c.moveTo(-16, -45.4); c.lineTo(-16, -43.6); c.stroke(); for (const s of [-1, 1]) { const dg = c.createRadialGradient(-16 + s * 2.8, -42, .3, -16 + s * 2.8, -42, 3); dg.addColorStop(0, 'rgba(190,150,128,.55)'); dg.addColorStop(1, 'rgba(190,150,128,0)'); c.fillStyle = dg; c.beginPath(); c.arc(-16 + s * 2.8, -42, 3, 0, 7); c.fill(); } /* Nasenrinne, Drüsenpolster der Schnauze */
          for (const s of [-1, 1]) { const ex = -16 + s * 5.4, ey = -35.5; c.fillStyle = 'rgba(70,52,42,.7)'; c.beginPath(); c.ellipse(ex, ey, 1.5, 1, s * .6, 0, 7); c.fill(); c.fillStyle = '#120c0a'; c.beginPath(); c.ellipse(ex + s * .1, ey, .85, .6, s * .6, 0, 7); c.fill(); } /* kleine Augen, halb im Fell */
          }
        if (d.federn) {
          // Taubenflügel von oben. Dachziegelartig: die körpernähere Feder liegt jeweils über der äußeren. Handschwingen außen-hinten gefächert und lang,
          // Armschwingen kürzer und nach hinten, Schirmfedern am Körper; Deckfedern in versetzten Reihen über den Federkielen, Daumenfittich am Daumen.
          const hz = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
          const grau = d.hautF, schiefer = [112, 116, 128];
          const feder = (px, py, an, l, br, o) => { c.save(); c.translate(px, py); c.rotate(an);
            const bo = br * (o.aussen || .34), bi = br - bo, kr = o.krumm != null ? o.krumm : l * .05, ys = x => kr * (x / l) ** 2;
            const form = () => { c.beginPath(); c.moveTo(0, -bo * .5);
            if (o.spitz) { c.bezierCurveTo(l * .35, -bo, l * .78, ys(l * .78) - bo * (o.kerbe ? .5 : .9), l * .98, ys(l) - bo * .2); c.quadraticCurveTo(l * 1.02, ys(l) + bi * .25, l * .95, ys(l) + bi * .6);
              if (o.kerbe) c.bezierCurveTo(l * .86, ys(l * .86) + bi * .62, l * .76, ys(l * .76) + bi * .6, l * .68, ys(l * .68) + bi);
              else c.quadraticCurveTo(l * .86, ys(l * .86) + bi * 1.02, l * .72, ys(l * .72) + bi * 1.04);
              c.bezierCurveTo(l * .45, ys(l * .45) + bi * 1.04, l * .15, bi * .9, 0, bi * .6); }
            else { c.bezierCurveTo(l * .4, -bo, l * .85, ys(l * .85) - bo, l * .98, ys(l) - bo * .55); c.quadraticCurveTo(l * 1.03, ys(l) + bi * .25, l * .97, ys(l) + bi * .72);
              c.quadraticCurveTo(l * .92, ys(l) + bi * 1.02, l * .78, ys(l * .78) + bi); c.bezierCurveTo(l * .5, ys(l * .5) + bi * 1.04, l * .15, bi * .9, 0, bi * .6); }
            c.closePath(); }; form();
            c.save(); c.shadowColor = dk ? 'rgba(0,0,0,.5)' : 'rgba(20,24,34,.32)'; c.shadowBlur = 5; c.shadowOffsetX = -1; c.shadowOffsetY = 2;
            const g = c.createLinearGradient(0, -bo, 0, bi); g.addColorStop(0, rgb(mix(o.farbe, WEISS, .28))); g.addColorStop(.35, rgb(o.farbe)); g.addColorStop(1, rgb(mix(o.farbe, SCHWARZ, .16)));
            c.fillStyle = g; c.fill(); c.restore();
            c.save(); c.clip();
            if (o.dunkel) { const sg = c.createLinearGradient(l * .4, 0, l, 0); sg.addColorStop(0, 'rgba(38,40,48,0)'); sg.addColorStop(1, `rgba(38,40,48,${o.dunkel})`); c.fillStyle = sg; c.fillRect(l * .35, -br * 2, l * .75, br * 4); }
            if (!o.glatt) { c.lineWidth = lw * .5; for (let k = 0; k < 80; k++) { const x = 3 + k * 3.4 + hz(k, px) * 1.4; if (x > l * .95) break; const y0 = ys(x);
              c.strokeStyle = `rgba(30,34,44,${.05 + hz(k, py) * .06})`; c.beginPath(); c.moveTo(x, y0); c.lineTo(x + bi * .8, y0 + bi * 1.1); c.moveTo(x, y0); c.lineTo(x + bo * 1.3, y0 - bo * 1.1); c.stroke(); } } /* Äste */
            c.restore();
            form(); c.strokeStyle = rgb(mix(o.farbe, SCHWARZ, .5), o.glatt ? .3 : .5); c.lineWidth = lw * .7; c.stroke(); if (o.glatt) { c.restore(); return; }
            c.strokeStyle = `rgba(255,255,255,${o.schaftA || .55})`; c.lineWidth = lw * (o.schaft || 1); c.beginPath(); c.moveTo(0, 0); for (let k = 1; k <= 8; k++) { const x = l * .92 * k / 8; c.lineTo(x, ys(x)); } c.stroke(); /* Schaft */
            c.restore(); };
          const le = x => { if (x > 206) return -8 + (x - 206) / 112 * 8; const t = (x + 8) / 214; return (1 - t) ** 2 * -12 + 2 * t * (1 - t) * -24 + t * t * -8; }; /* Vorderkante */
          // Flughaut des Arms (Propatagium) als Unterlage
          c.beginPath(); c.moveTo(-8, -12); for (let x = 0; x <= 318; x += 8) c.lineTo(x, le(x)); c.lineTo(318, 12); c.lineTo(206, 20); c.lineTo(-8, 28); c.closePath(); c.fillStyle = rgb(mix(grau, SCHWARZ, .1)); c.fill();
          // Handschwingen (10): innen kurz und steil nach hinten, außen lang und flach nach außen; äußere mit Verengung (Kerbe) der Innenfahne
          const HS = []; for (let i = 0; i < 10; i++) { const t = i / 9; HS.push([212 + t * 110, 14 - t * 5, 1.18 - 1.04 * t ** .85, (128 + 110 * Math.sin(t * Math.PI / 2)) * (i === 9 ? .96 : 1), 36 - t * 8,
            { spitz: true, aussen: .32 - t * .12, kerbe: i >= 7, dunkel: .5 + t * .3, farbe: mix(grau, schiefer, .3 + t * .5) }]); }
          for (let i = 9; i >= 0; i--) feder(...HS[i]);
          // Armschwingen (11): kürzer, breit, stumpf, nach hinten; Schirmfedern (4) am Körper zunehmend kürzer
          const AS = []; for (let j = 0; j < 11; j++) { const t = j / 10; AS.push([202 - t * 100, 23 + t * 3, 1.33 + t * .27, 118 - t * 6 + hz(j, 3) * 3, 30, { aussen: .36, dunkel: .38, farbe: mix(grau, schiefer, .15), krumm: 4, schaftA: .3 }]); }
          for (let k = 0; k < 4; k++) AS.push([92 - k * 18, 25 + k, 1.7 + k * .07, 104 - k * 13, 30 - k * 2, { aussen: .42, dunkel: .1, farbe: mix(grau, WEISS, .06), krumm: 3, schaftA: .3 }]);
          AS.forEach(f => feder(...f));
          // Handdecken über den Kielen der Handschwingen
          for (let i = 9; i >= 0; i--) { const [x, y, an, , , o] = HS[i], t = i / 9; feder(x - 2, y - 7, an * .88 + .04, 46 + t * 20, 20 - t * 4, { spitz: true, aussen: .35, dunkel: .2, farbe: mix(grau, schiefer, .2 + t * .3), krumm: 1 }); void o; }
          // Große Armdecken, eine je Armschwinge
          AS.forEach(([x, y, an, , br], j) => feder(x + 3, 14 + (j > 10 ? 1 : 0), an - .04, j > 10 ? 44 - (j - 11) * 4 : 50 + hz(j, 7) * 4, br * .86, { aussen: .4, dunkel: 0, farbe: mix(grau, WEISS, .1), krumm: 1.5 }));
          // Mittlere Armdecken (versetzt) und kleine Deckfedern in mehreren Reihen bis zur Vorderkante
          for (let m = 0; m < 15; m++) { const x = 206 - m * 14.5 + 7, y = Math.max(le(x) + 15, 6); feder(x, y, 1.42 + m * .02, 30 + hz(m, 5) * 4, 20, { aussen: .42, farbe: mix(grau, WEISS, .16), krumm: 1 }); }
          for (let r = 3; r >= 0; r--) for (let m = 0; m < 26 - r * 2; m++) { const x = 202 - m * (8.5 + r * .8) - (r % 2) * 4 + hz(m, r) * 2; if (x < -6) break; const y = le(x) + 3 + r * 5.2;
            feder(x, y, 1.2 + r * .05 + hz(m, r + 9) * .15, 11 + r * 2.4 + hz(m, r + 4) * 2.5, 14 + r * 1.8, { aussen: .45, farbe: mix(grau, WEISS, .2 - r * .03), krumm: .5, glatt: true }); }
          for (let m = 0; m < 10; m++) { const x = 312 - m * 11, y = le(x) + 2; feder(x, y, .45 + m * .05, 15 + m * .6, 13, { aussen: .45, farbe: mix(grau, WEISS, .14), krumm: .5, glatt: true }); } /* Randdecken der Hand */
          // Daumenfittich (Alula): drei kleine, spitze Federn am Daumen
          [[46, .16], [39, .07], [31, -.02]].forEach(([l, an], k) => feder(208 + k * 3, 1 + k, an, l, 13 - k, { spitz: true, aussen: .3, dunkel: .35, farbe: mix(grau, schiefer, .45), krumm: 1.5 }));
        }
        if (d.haut || d.fac) { const linie = (pts, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
          for (const pass of [0, 1]) { const f = pass ? rgb(d.hautF) : rgb(d.hautR), plus = pass ? 0 : lw * 3;
            (d.haut || []).forEach(([pts, w]) => linie(pts, w + plus, f)); if (d.fac) d.knochen.forEach(b => { if (b.g === 'fi' || b.g === 'mh' || d.membran) linie([b.a, b.b], b.w * d.fac + plus, f); }); }
          c.lineCap = 'butt'; if (d.boden) { c.fillStyle = 'rgba(60,40,40,.5)'; c.beginPath(); c.ellipse(16, d.boden - 4, 10, 4.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(40, d.boden - 3.5, 11, 3.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-24, 214, 7, 4, 1.2, 0, 7); c.fill(); } }
      }
      // Knochen: erst Unterarm, dann Oberarm darüber; Hand zuletzt
      const ord = ['el', 'sp', 'oa', 'mh', 'fi'];
      ord.forEach(g => d.knochen.forEach(b => { if (b.g !== g) return; knochen(c, b.a, b.b, b.w, farbe(g), { k1: b.k1, k2: b.k2, schaft: b.schaft, lw });
        treffer.push({ g, a: [ox + b.a[0] * k, oy + b.a[1] * k], b: [ox + b.b[0] * k, oy + b.b[1] * k], w: b.w * k }); if (b.kralle) kralle(c, b, b.w * .5, lw); }));
      d.hw.forEach(([x, y, w, hh, r]) => { kloetzchen(c, x, y, w, hh, r, farbe('hw'), lw); treffer.push({ g: 'hw', a: [ox + x * k, oy + y * k], b: [ox + x * k, oy + y * k], w: Math.max(w, hh) * k }); });
      c.restore(); };
    const legende = (x, y, w, hh) => { tafel(c, x, y, w, hh); c.fillStyle = L.farbe('text'); c.font = '700 17px Segoe UI'; c.fillText('Gleiche Knochen – gleiche Farbe', x + 18, y + 30);
      Object.entries(GRUPPEN).forEach(([g, d], i) => { const yy = y + 50 + i * 31, an = hSel === g; if (an) { c.fillStyle = L.dunkel() ? 'rgba(45,212,191,.15)' : 'rgba(15,118,110,.1)'; L.rr(c, x + 10, yy - 4, w - 20, 30, 8); c.fill(); }
        knochen(c, [x + 26, yy + 11], [x + 66, yy + 11], 12, hFarbe ? mix(d.farbe, ELFENBEIN, .28) : ELFENBEIN, { k1: 1, k2: 1, schaft: .5, lw: 1 });
        c.fillStyle = L.farbe('text'); c.font = (an ? '700 ' : '') + '15px Segoe UI'; c.fillText(d.name, x + 82, yy + 16); const nb = c.measureText(d.name).width; c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText(d.fach, x + 92 + nb, yy + 16);
        treffer.push({ g, a: [x + 20, yy + 11], b: [x + w - 20, yy + 11], w: 28, leg: true }); });
      c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); const ty = y + 50 + 6 * 31 + 14;
      umbruch(c, hSel ? GRUPPEN[hSel].name + ': ' + GRUPPEN[hSel].text : 'Tippe einen Knochen oder eine Zeile an: Die gleichen Knochen leuchten bei allen Tieren auf. Nicht maßstäblich zueinander.', x + 18, ty, w - 36, 19); };
    const homologie = () => { treffer = []; const dk = L.dunkel();
      if (hAnsicht === 'alle') { TIERE.forEach((t, i) => { const d = GLIED[t], x = 20 + (i % 3) * 410, y = 14 + Math.floor(i / 3) * 378; tafel(c, x, y, 396, 364);
          c.fillStyle = L.farbe('text'); c.font = '700 17px Segoe UI'; c.fillText(d.name + ' – ' + d.teil, x + 16, y + 28); c.font = '14px Segoe UI'; c.fillStyle = L.farbe('acc'); c.textAlign = 'right'; c.fillText(d.funktion, x + 380, y + 28); c.textAlign = 'left';
          glied(d, x + 14, y + 42, 368, 310, 1); });
        legende(840, 392, 396, 364); }
      else { const d = GLIED[hAnsicht]; tafel(c, 14, 14, 800, 742); c.fillStyle = L.farbe('text'); c.font = '700 22px Segoe UI'; c.fillText(d.name + ' – ' + d.teil, 34, 50); c.font = '16px Segoe UI'; c.fillStyle = L.farbe('acc'); c.fillText('Aufgabe: ' + d.funktion, 34, 76);
        glied(d, 34, 96, 760, 560, 1.2); c.font = '15px Segoe UI'; c.fillStyle = L.farbe('muted'); umbruch(c, d.info, 34, 690, 760, 21);
        legende(830, 14, 406, 742); }
      void dk; };
    // =============================== Zeichnen: Zeitleiste ===============================
    const zeitleiste = () => { const dk = L.dunkel(), T = 10 ** lgT, x0 = 60, x1 = 1190, ay = 456, X = t => x1 - t / T * (x1 - x0); zTreffer = [];
      c.fillStyle = L.farbe('text'); c.font = '700 20px Segoe UI'; c.fillText('Zeitleiste der Erdgeschichte (maßstäblich)', 30, 36);
      c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('Ausschnitt: die letzten ' + fmtT(T) + ' Jahre · ein Zehntel der Breite = ' + fmtT(T / 10) + ' Jahre', 30, 58);
      // Zeitstrahl mit Äonen/Perioden
      c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, DH); c.clip();
      const band = (liste, y, hh, schrift) => liste.forEach(([n, a, b, f]) => { const xa = Math.max(x0, X(a)), xb = Math.min(x1, X(b)); if (xb < x0 || xa > x1 || xb - xa < .5) return;
        const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, rgb(mix(f, WEISS, .35))); g.addColorStop(.5, rgb(f)); g.addColorStop(1, rgb(mix(f, SCHWARZ, .2))); c.fillStyle = g; c.fillRect(xa, y, xb - xa, hh);
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(xa, y); c.lineTo(xa, y + hh); c.stroke();
        c.font = schrift; const hellF = f[0] * .3 + f[1] * .59 + f[2] * .11 > 150; c.fillStyle = hellF ? '#1f2937' : '#fff'; const tw = c.measureText(n).width; if (tw + 8 < xb - xa) { c.textAlign = 'center'; c.fillText(n, (xa + xb) / 2, y + hh / 2 + 5); c.textAlign = 'left'; } });
      band(AEONEN, ay + 2, 32, '700 14px Segoe UI'); band(PERIODEN, ay + 36, 24, '12px Segoe UI');
      c.restore();
      c.strokeStyle = L.farbe('text'); c.lineWidth = 2; c.beginPath(); c.moveTo(x0, ay); c.lineTo(x1, ay); c.stroke();
      c.fillStyle = L.farbe('text'); c.beginPath(); c.moveTo(x1 + 12, ay); c.lineTo(x1, ay - 6); c.lineTo(x1, ay + 6); c.fill();
      // Skala
      const schritte = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, .5, .2, .1, .05, .02, .01]; let st = schritte[0]; for (const s of schritte) { if (T / s >= 4) { st = s; break; } }
      c.font = '13px Segoe UI'; c.textAlign = 'center'; c.fillStyle = L.farbe('muted');
      for (let kk = 0; kk * st <= T * (1 + 1e-9); kk++) { const t = kk * st, xx = X(t); c.strokeStyle = L.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(xx, ay - 6); c.lineTo(xx, ay + 2); c.stroke(); if (xx > x0 + 20 || t === 0) c.fillText(t === 0 ? 'heute' : fmtT(t), xx, ay + 80); }
      c.fillText('Jahre vor heute', (x0 + x1) / 2, ay + 98); c.textAlign = 'left';
      // Übersicht: ganzer Zeitraum mit markiertem Ausschnitt
      const uy = ay + 112, Xu = t => x1 - t / ERDALTER * (x1 - x0);
      AEONEN.forEach(([n, a, b, f]) => { c.fillStyle = rgb(f, .85); c.fillRect(Xu(a), uy, Xu(b) - Xu(a), 10); });
      c.strokeStyle = dk ? '#fbbf24' : '#b45309'; c.lineWidth = 2.5; c.strokeRect(Math.max(x0, Xu(T)) - 1, uy - 4, Math.max(3, x1 - Xu(T)) + 2, 18);
      c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('Übersicht: 4,6 Mrd. Jahre – der Rahmen zeigt den Ausschnitt', x0, uy + 26);
      // Ereignisse
      const sicht = EREIG.map((e, i) => [e, i]).filter(([e]) => e[0] <= T * 1.0001).sort((p, q) => X(p[0][0]) - X(q[0][0]));
      const reihen = [375, 285, 195, 105], letzt = [-1e9, -1e9, -1e9, -1e9];
      const aelter = EREIG.filter(e => e[0] > T * 1.0001).length;
      if (aelter) { c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('← ' + aelter + ' ältere Ereignisse', x0, ay + 98); }
      const plaetze = []; sicht.slice().sort((p, q) => (p[1] === zSel ? -1 : q[1] === zSel ? 1 : 0)).forEach(([e, i]) => { const xx = Math.max(x0 + 34, Math.min(x1 - 34, X(e[0]))); let r = -1;
        for (let k = 0; k < 4; k++) if (plaetze.every(p => p.r !== k || Math.abs(p.x - xx) > 118)) { r = k; break; } plaetze.push({ e, i, x: xx, xr: X(e[0]), r }); });
      plaetze.sort((p, q) => q.r - p.r);
      for (const p of plaetze) { const an = p.i === zSel;
        c.fillStyle = an ? (dk ? '#fbbf24' : '#b45309') : L.farbe('text'); c.beginPath(); c.arc(p.xr, ay, an ? 6 : 4, 0, 7); c.fill();
        if (p.r < 0) { zTreffer.push({ i: p.i, x: p.xr, y: ay, r: 10 }); continue; }
        const yy = reihen[p.r]; c.strokeStyle = an ? (dk ? '#fbbf24' : '#b45309') : L.farbe('muted'); c.lineWidth = an ? 2 : 1; c.beginPath(); c.moveTo(p.xr, ay); c.lineTo(p.x, yy + 58); c.lineTo(p.x, yy + 32); c.stroke();
        c.fillStyle = 'rgba(0,0,0,' + (dk ? .4 : .14) + ')'; c.beginPath(); c.arc(p.x + 2, yy + 4, 30, 0, 7); c.fill();
        ikon(c, p.e[1], p.x, yy, 29); c.strokeStyle = an ? (dk ? '#fbbf24' : '#b45309') : (dk ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.95)'); c.lineWidth = an ? 3.5 : 2.5; c.beginPath(); c.arc(p.x, yy, 29, 0, 7); c.stroke();
        const g = c.createRadialGradient(p.x - 12, yy - 14, 1, p.x - 8, yy - 10, 18); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, yy, 29, 0, 7); c.fill();
        c.textAlign = 'center'; c.font = (an ? '700 ' : '') + '13px Segoe UI'; const tt = p.e[2], wo = tt.split(' '), zwei = c.measureText(tt).width > 116 && wo.length > 1, hlf = Math.ceil(wo.length / 2);
        const zl = zwei ? [wo.slice(0, hlf).join(' '), wo.slice(hlf).join(' ')] : [tt], bw = Math.max(...zl.map(q => c.measureText(q).width)) + 10;
        c.fillStyle = dk ? 'rgba(21,27,36,.82)' : 'rgba(251,252,254,.85)'; L.rr(c, p.x - bw / 2, yy + 33, bw, zwei ? 30 : 17, 5); c.fill();
        c.fillStyle = L.farbe('text'); zl.forEach((q, j) => c.fillText(q, p.x, yy + 46 + j * 14));
        c.textAlign = 'left'; zTreffer.push({ i: p.i, x: p.x, y: yy, r: 32 }); }
      // Info zum gewählten Ereignis mit Erd-Uhr
      const e = EREIG[zSel], iy = 610; tafel(c, 30, iy, 1190, 145);
      ikon(c, e[1], 100, iy + 75, 50); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(100, iy + 75, 50, 0, 7); c.stroke();
      c.fillStyle = L.farbe('text'); c.font = '700 19px Segoe UI'; c.fillText(e[2] + ' – vor etwa ' + fmtT(e[0]) + ' Jahren', 175, iy + 36);
      c.font = '15px Segoe UI'; c.fillStyle = L.farbe('muted'); umbruch(c, e[3], 175, iy + 64, 700, 21);
      // 24-Stunden-Uhr
      const ux = 1110, uy2 = iy + 75, ur = 56, s = 86400 * (1 - e[0] / ERDALTER);
      const zg = c.createRadialGradient(ux - 18, uy2 - 20, 4, ux, uy2, ur); zg.addColorStop(0, dk ? '#3a4558' : '#ffffff'); zg.addColorStop(1, dk ? '#1c2330' : '#dde3ea'); c.fillStyle = zg; c.beginPath(); c.arc(ux, uy2, ur, 0, 7); c.fill();
      c.strokeStyle = M.metall(c, ux - ur, uy2 - ur, 2 * ur, 2 * ur, true); c.lineWidth = 5; c.stroke();
      c.fillStyle = L.farbe('text'); c.font = '11px Segoe UI'; c.textAlign = 'center'; for (let hh = 0; hh < 24; hh += 3) { const a = hh / 24 * 6.283 - Math.PI / 2; c.fillText(String(hh), ux + Math.cos(a) * (ur - 14), uy2 + Math.sin(a) * (ur - 14) + 4); }
      const a = s / 86400 * 6.283 - Math.PI / 2; c.strokeStyle = dk ? '#fbbf24' : '#b45309'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(ux, uy2); c.lineTo(ux + Math.cos(a) * (ur - 8), uy2 + Math.sin(a) * (ur - 8)); c.stroke(); c.lineCap = 'butt';
      c.fillStyle = L.farbe('text'); c.beginPath(); c.arc(ux, uy2, 4, 0, 7); c.fill();
      c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('Erdgeschichte als 1 Tag:', ux - 140, uy2 - 18); c.fillStyle = L.farbe('text'); c.font = '700 18px Segoe UI'; c.fillText(erduhr(e[0]) + ' Uhr', ux - 140, uy2 + 6); c.textAlign = 'left'; };

    v.loop(dt => {
      const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh); hinter(c, W, Hh);
      const G = geo(); c.save(); c.scale(G.u, G.u); c.translate(G.ox, G.oy);
      if (teil === 'finken') {
        if (phase === 'auslese') { pt += dt / (schnell ? .5 : 1.4); if (pt >= 1) { abschluss(); phase = 'nachwuchs'; pt = 0; } }
        else if (phase === 'nachwuchs') { pt += dt / (schnell ? .35 : .9); if (pt >= 1) { if (!ausgestorben) pop = neuPop; phase = 'ruhe'; pt = 0; lebt = null; if (rest > 0 && !ausgestorben) { rest--; jahrStart(); } else schnell = false; v.aktualisiere(); } }
        if (fModus === 'sim') { szene(20, 20, 470, 730); histogramm(590, 78, 620, 330); verlaufDiag(590, 548, 620, 170); }
        else artenBild();
      } else if (teil === 'homologie') homologie();
      else { lgT += (lgZ - lgT) * Math.min(1, dt * 5); if (Math.abs(lgZ - lgT) < 1e-4) lgT = lgZ; minT = Math.min(minT, 10 ** lgT); zeitleiste(); }
      c.restore();
    });
    v.zeiger(C.cv, { down: p => { const G = geo(), x = p.x / G.u - G.ox, y = p.y / G.u - G.oy;
      if (teil === 'finken' && fModus === 'arten') { const i = Math.floor((x - 13) / 204); if (y > 80 && y < 340 && i >= 0 && i < 6) { artWahl = ARTEN[i].id; artenGesehen.add(artWahl); v.aktualisiere(); } }
      else if (teil === 'homologie') { let best = null, bd = 1e9;
        for (const t of treffer) { const dx = t.b[0] - t.a[0], dy = t.b[1] - t.a[1], l2 = dx * dx + dy * dy || 1, s = Math.max(0, Math.min(1, ((x - t.a[0]) * dx + (y - t.a[1]) * dy) / l2)), d = Math.hypot(x - t.a[0] - s * dx, y - t.a[1] - s * dy) - t.w / 2; if (d < bd) { bd = d; best = t; } }
        if (best && bd < 8) { hSel = hSel === best.g && best.leg ? null : best.g; hGesehen.add(best.g); } else hSel = null; v.aktualisiere(); }
      else if (teil === 'zeit') { for (const t of zTreffer) if (Math.hypot(x - t.x, y - t.y) < t.r) { zSel = t.i; zGesehen.add(t.i); v.aktualisiere(); break; } } } });

    // ---------- Regler ----------
    const reg = h('div', {});
    let zSlider = null;
    const setzeZoom = t => { lgZ = Math.log10(Math.max(TMIN, Math.min(ERDALTER, t))); if (zSlider) zSlider.setze(slPos(10 ** lgZ)); };
    const baue = () => { reg.innerHTML = '';
      if (teil === 'finken') {
        reg.append(v.wahl([['sim', '📊 Dürre und Schnabelgröße'], ['arten', '🏝 Schnabelformen der Arten']], fModus, w => { fModus = w; baue(); }));
        if (fModus === 'sim') reg.append(v.titel('Nahrung im nächsten Jahr'), v.wahl(Object.entries(UMW).map(([k, u]) => [k, u.em + ' ' + u.name]), umw, w => { umw = w; }),
          h('div', { class: 'reihe' }, v.knopf('▶ Ein Jahr', () => { schnell = false; jahrStart(); }), v.knopf('⏩ 5 Jahre', () => { if (phase === 'ruhe') { rest = 4; schnell = true; jahrStart(); } }), v.knopf('↺ Neu', neuStart)),
          v.titel('Darwins Bedingungen'), v.wahl([['ja', '🎲 Variation: ja'], ['nein', 'keine Variation']], vari ? 'ja' : 'nein', w => { vari = w === 'ja'; neuStart(); }),
          v.wahl([['ja', '🧬 Vererbung: ja'], ['nein', 'keine Vererbung']], erbe ? 'ja' : 'nein', w => { erbe = w === 'ja'; }),
          v.text('Ein Jahr: Erst sterben Vögel (Selektion), dann bekommen die Überlebenden Nachkommen, bis wieder 300 Vögel leben. Die Schnabeltiefe ist zu etwa drei Vierteln erblich.'));
        else reg.append(v.text('Tippe die Vögel an. Gestrichelt in der Simulation: dieselbe Schnabelform wie beim Mittleren Grundfink.'));
      } else if (teil === 'homologie') {
        reg.append(v.titel('Ansicht'), v.wahl([['alle', 'Alle fünf'], ...TIERE.map(t => [t, GLIED[t].name.replace(/ \(.*/, '')])], hAnsicht, w => { hAnsicht = w; }),
          v.wahl([['farbe', '🎨 Knochen farbig'], ['natur', '🦴 natürliche Farbe']], hFarbe ? 'farbe' : 'natur', w => { hFarbe = w === 'farbe'; }),
          v.wahl([['an', 'Umriss zeigen'], ['aus', 'nur Knochen']], hUmriss ? 'an' : 'aus', w => { hUmriss = w === 'an'; }),
          v.text('Homologe Organe: gleicher Grundbauplan aus denselben Knochen in derselben Lage – aber verschiedene Form und Aufgabe. Das spricht für einen gemeinsamen Vorfahren.'));
      } else {
        zSlider = v.slider({ label: 'Zoom: Zeitausschnitt', min: 0, max: 100, step: 1, wert: slPos(10 ** lgZ), format: w => 'letzte ' + fmtT(slT(w)) + ' J.', onInput: w => { lgZ = Math.log10(slT(w)); } });
        reg.append(v.titel('Ausschnitt'), v.wahl([['4600', 'Ganze Erdgeschichte'], ['600', 'Letzte 600 Mio.'], ['260', 'Letzte 260 Mio.'], ['70', 'Letzte 70 Mio.'], ['8', 'Letzte 8 Mio.'], ['0.5', 'Letzte 500 000']], '4600', w => setzeZoom(+w)), zSlider,
          v.text('Tippe ein Bild an. Die Zeitleiste ist maßstäblich: Vergleiche, wie kurz es Menschen gibt.'));
      } };
    v.regler.append(v.titel('Teil'), v.wahl([['finken', '🐦 Darwinfinken'], ['homologie', '🦴 Homologie'], ['zeit', '🕰 Erdgeschichte']], teil, w => { teil = w; baue(); }), reg);
    baue();
    v.schritte([
      { text: '<b>Darwinfinken:</b> Lass ein <b>normales Jahr</b> ablaufen. Unterscheiden sich die Vögel in ihrer Schnabeltiefe?', pruef: () => verlauf.length >= 1 },
      { text: 'Stelle ein <b>Dürrejahr</b> ein. Welche Vögel überleben? Wie verändert sich die mittlere Schnabeltiefe der <b>Nachkommen</b>?', pruef: () => duerreMitErbe },
      { text: 'Schalte die <b>Vererbung aus</b> (↺ Neu) und lass wieder Dürrejahre kommen. Was ändert sich – und warum?', pruef: () => duerreOhneErbe },
      { text: 'Sieh dir die <b>Schnabelformen der Arten</b> an und tippe mindestens drei Vögel an. Erkläre den Zusammenhang von Schnabel und Nahrung.', pruef: () => artenGesehen.size >= 3 },
      { text: '<b>Homologie:</b> Tippe nacheinander Oberarm, Elle, Speiche, Handwurzel, Mittelhand und Finger an. Vergleiche die fünf Tiere.', pruef: () => hGesehen.size >= 6 },
      { text: '<b>Erdgeschichte:</b> Zoome bis zu den ersten Menschen. Wann – auf der Erd-Uhr – erscheint der Homo sapiens?', pruef: () => minT < 1 && zGesehen.has(EREIG.length - 1) },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche die Erklärungen von <b>Lamarck</b> und <b>Darwin</b>.' }]);
    v.live = true;
    v.auswertung(() => { const out = [];
      if (verlauf.length) out.push(v.titel('Darwinfinken – Jahr für Jahr'), v.tabelle(['Jahr', 'Nahrung', 'Vögel', 'überlebt', 'Mittelwert alle', 'Mittelwert Überlebende', 'Mittelwert Nachkommen'],
        verlauf.slice(-10).map(e => [e.jahr, UMW[e.umw].name + (e.erbe ? '' : ' (ohne Vererbung)') + (e.vari ? '' : ' (ohne Variation)'), e.n, e.nU + ' (' + z(e.nU / e.n * 100, 0) + ' %)', z(e.mV, 2) + ' mm', Number.isFinite(e.mU) ? z(e.mU, 2) + ' mm' : '–', Number.isFinite(e.mN) ? z(e.mN, 2) + ' mm' : '–'])));
      out.push(v.merke('Evolution nach Darwin:', 'Die Lebewesen einer Art unterscheiden sich (Variation). Es entstehen mehr Nachkommen, als überleben können. Wer besser an die Umwelt angepasst ist, überlebt häufiger und hat mehr Nachkommen (natürliche Selektion). Erbliche Merkmale werden weitergegeben – so verändert sich die Art über viele Generationen.'),
        v.merke('Darwinfinken:', 'Nach der Dürre 1977 auf der Galápagos-Insel Daphne Major überlebten nur etwa 15 % der Mittleren Grundfinken – vor allem Vögel mit tieferen Schnäbeln, die die großen, harten Samen knacken konnten. Ihre Nachkommen hatten im Mittel rund 0,5 mm tiefere Schnäbel. Ohne Vererbung oder ohne Variation ändert sich nichts.'),
        v.titel('Lamarck und Darwin im Vergleich (Beispiel: Hals der Giraffe)'),
        v.tabelle(['', 'Lamarck (1809)', 'Darwin (1859)'], [
          ['Ausgangspunkt', 'Alle Giraffen haben zunächst kurze Hälse.', 'Die Giraffen haben unterschiedlich lange Hälse (Variation).'],
          ['Ursache der Veränderung', 'Jede Giraffe streckt sich nach den Blättern – der Hals wird durch Gebrauch länger.', 'In Notzeiten erreichen Giraffen mit längerem Hals mehr Blätter, überleben eher und haben mehr Nachkommen (Selektion).'],
          ['Vererbung', 'Die im Leben erworbene Eigenschaft wird vererbt.', 'Nur das angeborene, erbliche Merkmal wird vererbt.'],
          ['Heute', 'widerlegt: Im Leben Erworbenes (z. B. Muskeln, Narben) wird nicht vererbt.', 'bestätigt und durch die Genetik ergänzt (Mutation, Rekombination).']]),
        v.merke('Homologie:', 'Arm, Vorderbein, Flosse und Flügel bestehen aus denselben Knochen in derselben Anordnung: Oberarm – Elle und Speiche – Handwurzel – Mittelhand – Finger. Sie sind homolog: gleicher Bauplan, verschiedene Aufgabe. Das spricht für die Abstammung von einem gemeinsamen Vorfahren.'),
        v.merke('Analog:', 'Insektenflügel und Vogelflügel haben dieselbe Aufgabe (Fliegen), aber einen ganz anderen Bau – sie sind analog und kein Hinweis auf enge Verwandtschaft.'),
        v.titel('Erdgeschichte auf einen Tag verkürzt'),
        v.tabelle(['Ereignis', 'vor … Jahren', 'Uhrzeit auf der Erd-Uhr'], EREIG.map(e => [e[2], fmtT(e[0]), erduhr(e[0])])),
        v.merke('Erdgeschichte:', 'Fast neun Zehntel der Erdgeschichte gehören zur Erdurzeit (Präkambrium): erst gab es kein Leben, dann lange nur Einzeller und zuletzt einfache Vielzeller. Wäre die Erdgeschichte ein Tag, erschiene der Homo sapiens erst etwa sechs Sekunden vor Mitternacht.'));
      return out; });
    v.intern = { zustand: () => ({ teil, fModus, umw, erbe, vari, jahr: verlauf.length, mittel: mittel(pop), verlauf: verlauf.slice(), phase, hSel, hAnsicht, T: 10 ** lgT, zSel }),
      setze: o => { if (o.teil) { teil = o.teil; baue(); } if (o.fModus) { fModus = o.fModus; baue(); } if (o.umw) umw = o.umw; if (o.erbe != null) erbe = !!o.erbe; if (o.vari != null) { vari = !!o.vari; neuStart(); }
        if (o.art) artWahl = o.art; if (o.hAnsicht) hAnsicht = o.hAnsicht; if (o.hSel !== undefined) hSel = o.hSel; if (o.hFarbe != null) hFarbe = !!o.hFarbe; if (o.hUmriss != null) hUmriss = !!o.hUmriss;
        if (o.T) { lgZ = lgT = Math.log10(o.T); } if (o.zSel != null) zSel = o.zSel; if (o.phase === 'auslese') { jahrStart(); pt = o.pt || .6; } baue(); },
      jahre: (n, u) => { if (u) umw = u; sofort(n); }, neu: neuStart,
      test: (u, n = 400) => { const p = []; for (let i = 0; i < n; i++) { const g = M0 + randn() * Math.sqrt(VA); p.push({ g, z: g + randn() * Math.sqrt(VE) }); } const ueb = p.filter(t => Math.random() < UMW[u].p(t.z)); return { anteil: ueb.length / n, S: mittel(ueb) - mittel(p), R: .75 * (mittel(ueb) - mittel(p)) }; } };
  }
});
})();
