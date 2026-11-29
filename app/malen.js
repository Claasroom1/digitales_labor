// Digitales Labor – Zeichenbaukasten für realistische Laborgeräte (Canvas 2D)
// Laborbank, Glasgeräte mit Wandstärke, Kantenlicht und Flüssigkeit (Meniskus, Wellen), Stativ, Brenner, Dreifuß, Thermometer, Blasen, Leuchten.
'use strict';
(function () {
const M = L.mal = {};
const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
M.rgba = rgba;

// Hintergrund: Fachraum mit Wand, Fliesenspiegel, Steckdosenleiste und Laborbank (Steinplatte mit Kante, Schrankfronten).
// opt.raum = true: zusätzlich Einrichtung im Hintergrund (Fenster, Tafel, Glasschränke mit Geräten), leicht „unscharf“,
// damit der Versuch vorne lesbar bleibt. Liefert die Höhe der Tischoberfläche. Das Bild wird zwischengespeichert.
const raumCache = new Map();
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const raumMalen = (k, W, H, ty, dunkel, raum) => {
  const z = zufall(4711);
  // Wand: matter, heller Anstrich
  const wand = k.createLinearGradient(0, 0, 0, ty); wand.addColorStop(0, dunkel ? '#18202c' : '#eef1f4'); wand.addColorStop(1, dunkel ? '#212b39' : '#e2e7ed');
  k.fillStyle = wand; k.fillRect(0, 0, W, ty);
  if (raum && ty > 150) {
    k.save(); k.filter = 'blur(1.2px)';
    // Fenster links mit Himmel, Bäumen und Gebäude gegenüber
    const fx = W * .03, fy = ty * .1, fw = Math.min(W * .22, 300), fh = ty * .58;
    const him = k.createLinearGradient(0, fy, 0, fy + fh); him.addColorStop(0, dunkel ? '#22344d' : '#a9cdea'); him.addColorStop(1, dunkel ? '#2e3f52' : '#dcecf6');
    k.fillStyle = him; k.fillRect(fx, fy, fw, fh);
    k.fillStyle = dunkel ? '#2b3746' : '#c9d2da'; k.fillRect(fx + fw * .45, fy + fh * .25, fw * .55, fh * .75);
    k.fillStyle = dunkel ? '#3a4a5c' : '#9fb3c4'; for (let r = 0; r < 4; r++) for (let s = 0; s < 3; s++) k.fillRect(fx + fw * .5 + s * fw * .16, fy + fh * .32 + r * fh * .17, fw * .1, fh * .09);
    k.fillStyle = dunkel ? '#22382c' : '#7fa57a'; for (let i = 0; i < 5; i++) { k.beginPath(); k.arc(fx + fw * (.08 + i * .1), fy + fh * (.78 - (i % 2) * .06), fw * .1, 0, 7); k.fill(); }
    k.fillStyle = dunkel ? '#566273' : '#f4f6f8'; k.fillRect(fx - 6, fy - 6, fw + 12, 8); k.fillRect(fx - 6, fy + fh - 2, fw + 12, 10); k.fillRect(fx - 6, fy, 7, fh); k.fillRect(fx + fw - 1, fy, 7, fh); k.fillRect(fx + fw / 2 - 3, fy, 6, fh);
    k.fillStyle = 'rgba(255,255,255,.25)'; k.beginPath(); k.moveTo(fx + fw * .1, fy); k.lineTo(fx + fw * .25, fy); k.lineTo(fx + fw * .05, fy + fh); k.lineTo(fx, fy + fh); k.closePath(); k.fill();
    // Wandtafel in der Mitte (grün, Kreidespuren, Ablage)
    const bx = W * .33, by = ty * .1, bw = Math.min(W * .3, 420), bh = ty * .42;
    k.fillStyle = dunkel ? '#7c8794' : '#b9c1ca'; k.fillRect(bx - 8, by - 8, bw + 16, bh + 16);
    const tg = k.createLinearGradient(bx, by, bx + bw, by + bh); tg.addColorStop(0, dunkel ? '#183126' : '#2f5d46'); tg.addColorStop(1, dunkel ? '#122a20' : '#264f3b'); k.fillStyle = tg; k.fillRect(bx, by, bw, bh);
    k.strokeStyle = 'rgba(255,255,255,.08)'; k.lineWidth = 10; for (let i = 0; i < 3; i++) { k.beginPath(); k.moveTo(bx + bw * (.1 + i * .3), by + bh * .3); k.quadraticCurveTo(bx + bw * (.2 + i * .3), by + bh * .5, bx + bw * (.05 + i * .3), by + bh * .75); k.stroke(); }
    k.fillStyle = dunkel ? '#8a95a2' : '#cfd5db'; k.fillRect(bx - 4, by + bh + 8, bw + 8, 6);
    // Glasschränke rechts mit Geräten in den Fächern
    const sx = W * .7, sw = W - sx - W * .02, sy = ty * .03, sh = ty - sy - 34;
    k.fillStyle = dunkel ? '#3b4654' : '#d3d9df'; k.fillRect(sx, sy, sw, sh);
    const tueren = Math.max(2, Math.round(sw / 110)), tw = sw / tueren;
    for (let t = 0; t < tueren; t++) {
      const x0 = sx + t * tw + 6, w0 = tw - 12;
      k.fillStyle = dunkel ? '#26303c' : '#eef1f3'; k.fillRect(x0, sy + 6, w0, sh - 12);
      for (let f = 1; f <= 3; f++) {
        const yb = sy + 6 + (sh - 12) * f / 3.2; k.fillStyle = dunkel ? '#4a5563' : '#b8c0c8'; k.fillRect(x0, yb, w0, 3);
        for (let g = 0; g < 4; g++) { if (z() < .25) continue; const gx = x0 + 6 + g * (w0 - 12) / 4, gb = (w0 - 12) / 4 - 6, gh = 14 + z() * 22, farbe = ['#8fa3b8', '#c98f5b', '#6f8f6f', '#b45f5f', '#9a8fbf', '#c7b37a'][Math.floor(z() * 6)];
          k.globalAlpha = dunkel ? .45 : .6; k.fillStyle = farbe; if (z() < .5) { k.fillRect(gx, yb - gh, gb, gh); } else { k.beginPath(); k.moveTo(gx + gb * .35, yb - gh); k.lineTo(gx + gb * .65, yb - gh); k.lineTo(gx + gb * .65, yb - gh * .6); k.lineTo(gx + gb, yb); k.lineTo(gx, yb); k.lineTo(gx + gb * .35, yb - gh * .6); k.fill(); } k.globalAlpha = 1; }
      }
      k.fillStyle = 'rgba(255,255,255,.18)'; k.beginPath(); k.moveTo(x0 + w0 * .15, sy + 6); k.lineTo(x0 + w0 * .4, sy + 6); k.lineTo(x0 + w0 * .1, sy + sh - 6); k.lineTo(x0, sy + sh - 6); k.lineTo(x0, sy + sh * .4); k.closePath(); k.fill();
      k.fillStyle = dunkel ? '#8a95a2' : '#7d8894'; k.fillRect(x0 + (t % 2 ? 4 : w0 - 8), sy + sh * .45, 4, 26);
    }
    k.restore();
    // Dunst davor: schiebt die Einrichtung optisch nach hinten
    k.fillStyle = dunkel ? 'rgba(24,32,44,.45)' : 'rgba(238,241,244,.42)'; k.fillRect(0, 0, W, ty);
  }
  // Fliesenspiegel über der Arbeitsplatte
  const fsH = Math.min(70, ty * .35), fsY = ty - fsH;
  k.fillStyle = dunkel ? '#26303d' : '#f3f5f7'; k.fillRect(0, fsY, W, fsH);
  k.strokeStyle = dunkel ? 'rgba(255,255,255,.05)' : 'rgba(40,60,80,.10)'; k.lineWidth = 1;
  for (let x = 0; x < W; x += 34) { k.beginPath(); k.moveTo(x + .5, fsY); k.lineTo(x + .5, ty); k.stroke(); }
  for (let y = ty; y > fsY; y -= 34) { k.beginPath(); k.moveTo(0, y + .5); k.lineTo(W, y + .5); k.stroke(); }
  // Medienleiste mit Steckdosen (Schuko) an der Wand
  if (ty > 120) {
    const ly = fsY + fsH * .3, lh = Math.min(22, fsH * .4); k.fillStyle = dunkel ? '#3a4452' : '#d5dbe1'; L.rr(k, W * .06, ly, W * .88, lh, 4); k.fill();
    k.fillStyle = dunkel ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,.08)'; k.fillRect(W * .06, ly + lh, W * .88, 2);
    for (let x = W * .1; x < W * .92; x += Math.max(120, W / 9)) { k.fillStyle = dunkel ? '#4b5665' : '#f6f7f9'; L.rr(k, x, ly + 2, lh + 2, lh - 4, 3); k.fill(); k.fillStyle = dunkel ? '#232b36' : '#9aa4af'; k.beginPath(); k.arc(x + lh / 2 + 1, ly + lh / 2, lh * .28, 0, 7); k.fill(); k.fillStyle = dunkel ? '#4b5665' : '#f6f7f9'; k.fillRect(x + lh / 2 - lh * .18, ly + lh / 2 - 1, lh * .36 + 2, 2); }
  }
  // Arbeitsplatte: Steinplatte (Draufsicht-Streifen), Vorderkante, darunter Schrankfronten
  const platte = Math.max(8, Math.min(18, (H - ty) * .35)), kante = Math.max(5, Math.min(12, (H - ty) * .22));
  const pg = k.createLinearGradient(0, ty, 0, ty + platte); pg.addColorStop(0, dunkel ? '#4a5260' : '#cdd2d7'); pg.addColorStop(1, dunkel ? '#3d4552' : '#bfc5cb');
  k.fillStyle = pg; k.fillRect(0, ty, W, platte);
  k.fillStyle = dunkel ? '#2e3540' : '#a7aeb6'; k.fillRect(0, ty + platte, W, kante);
  for (let i = 0; i < W * (platte + kante) / 55; i++) { const x = z() * W, y = ty + z() * (platte + kante); k.fillStyle = z() < .5 ? (dunkel ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.55)') : (dunkel ? 'rgba(0,0,0,.25)' : 'rgba(60,70,80,.22)'); k.fillRect(x, y, 1.4, 1.4); }
  k.fillStyle = dunkel ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.7)'; k.fillRect(0, ty, W, 1.5);
  k.fillStyle = dunkel ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.45)'; k.fillRect(0, ty + platte, W, 1);
  const u = ty + platte + kante;
  if (H - u > 4) {
    const sg = k.createLinearGradient(0, u, 0, H); sg.addColorStop(0, dunkel ? '#1d232c' : '#8e99a6'); sg.addColorStop(1, dunkel ? '#151a21' : '#7b8693'); k.fillStyle = sg; k.fillRect(0, u, W, H - u);
    k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(0, u, W, 3);
    if (H - u > 24) { const tb = 170; for (let x = 4; x < W; x += tb) { k.strokeStyle = dunkel ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.28)'; k.lineWidth = 1; k.strokeRect(x + .5, u + 6.5, tb - 8, H - u - 6); k.fillStyle = dunkel ? '#6b7684' : '#c3cad2'; L.rr(k, x + tb / 2 - 20, u + 12, 40, 5, 2.5); k.fill(); } }
  }
};
M.labor = (c, W, H, tischAnteil = 0.82, opt = {}) => {
  const dunkel = L.dunkel(), ty = Math.round(H * tischAnteil), raum = !!opt.raum;
  const d = (c.getTransform ? Math.abs(c.getTransform().a) : 1) || 1, key = [Math.round(W), Math.round(H), ty, dunkel, raum, d].join('|');
  let bild = raumCache.get(key);
  if (!bild) {
    bild = document.createElement('canvas'); bild.width = Math.max(1, Math.round(W * d)); bild.height = Math.max(1, Math.round(H * d));
    const k = bild.getContext('2d'); k.scale(d, d); raumMalen(k, W, H, ty, dunkel, raum);
    if (raumCache.size > 12) raumCache.delete(raumCache.keys().next().value);
    raumCache.set(key, bild);
  }
  c.drawImage(bild, 0, 0, W, H);
  return ty;
};
// weicher Schatten unter einem Gerät
M.schatten = (c, x, y, b, hh = 10, a = .25) => { const g = c.createRadialGradient(x, y, 1, x, y, b / 2); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .45})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y); c.scale(1, hh / (b / 2)); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, b / 2, 0, 7); c.fill(); c.restore(); };
// Leuchten (z. B. Lampe, Flamme)
M.leuchten = (c, x, y, r, rgb, a = .8) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(rgb, a)); g.addColorStop(.4, rgba(rgb, a * .35)); g.addColorStop(1, rgba(rgb, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
// Metallfläche (blanker Stahl, Messing, Gusseisen …): Verlauf quer zur Achse eines Rundstabs. quer = true: Stab liegt waagerecht.
const METALL = { stahl: ['#59636f', '#aab3bd', '#f4f7fa', '#b9c1ca', '#4a535e'], dunkel: ['#1b2028', '#3b4350', '#6c7786', '#353c48', '#14181e'], messing: ['#6f5318', '#c39a3c', '#f6e3a0', '#b98f33', '#5a4312'], kupfer: ['#6e2f14', '#c06a3a', '#f3b48a', '#b55f31', '#5a2610'], chrom: ['#4d5661', '#c9d1d9', '#ffffff', '#9aa5b1', '#3d454f'] };
M.metall = (c, x, y, w, hh, quer = false, art = 'stahl') => { const f = METALL[art] || METALL.stahl, g = quer ? c.createLinearGradient(0, y, 0, y + hh) : c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, f[0]); g.addColorStop(.18, f[1]); g.addColorStop(.36, f[2]); g.addColorStop(.62, f[3]); g.addColorStop(1, f[4]); return g; };
const glasKante = () => L.dunkel() ? 'rgba(206,229,243,.82)' : 'rgba(58,84,108,.85)';
const glasFuellung = () => L.dunkel() ? 'rgba(176,208,230,.16)' : 'rgba(226,240,250,.6)';
M.kante = glasKante;

// Glas: Körper mit Wandstärke, Kantenlicht, Lichtreflexen; die Flüssigkeit wird am Glasrand dunkler (Lichtbrechung).
// form(c) zeichnet den Umriss als Pfad (oben offen). opt.wand = Wandstärke in px.
let letzteFl = null;
M.glas = (c, form, box, fluessig, opt = {}) => {
  const dunkel = L.dunkel(), wand = opt.wand || L.clamp(box.w * .03, 2.2, 4.2), x0 = box.x, x1 = box.x + box.w;
  const tg = c.createLinearGradient(x0, 0, x1, 0), fk = 1 - .85 * L.clamp((box.w - 90) / 200, 0, 1); /* große Gefäße: Mitte klarer, sonst wirkt das Glas milchig */
  if (dunkel) { tg.addColorStop(0, 'rgba(170,205,230,.17)'); tg.addColorStop(.3, `rgba(170,205,230,${(.05 * fk).toFixed(3)})`); tg.addColorStop(.7, `rgba(170,205,230,${(.04 * fk).toFixed(3)})`); tg.addColorStop(1, 'rgba(150,190,220,.15)'); }
  else { tg.addColorStop(0, 'rgba(196,220,236,.62)'); tg.addColorStop(.12, `rgba(220,236,246,${(.42 * fk).toFixed(3)})`); tg.addColorStop(.3, `rgba(236,246,252,${(.3 * fk).toFixed(3)})`); tg.addColorStop(.7, `rgba(232,243,250,${(.26 * fk).toFixed(3)})`); tg.addColorStop(.88, `rgba(200,222,238,${(.4 * fk).toFixed(3)})`); tg.addColorStop(1, 'rgba(178,206,226,.6)'); }
  form(c); c.fillStyle = tg; c.fill();
  letzteFl = null;
  if (fluessig) { c.save(); form(c); c.clip(); fluessig();
    if (letzteFl && letzteFl.unten - letzteFl.oben > 3) { c.beginPath(); c.rect(x0 - 6, letzteFl.oben, box.w + 12, letzteFl.unten - letzteFl.oben + 12); c.clip(); c.lineJoin = 'round'; form(c); c.strokeStyle = 'rgba(8,22,44,.09)'; c.lineWidth = wand * 6; c.stroke(); c.lineWidth = wand * 3; c.stroke(); }
    c.restore(); }
  c.save(); form(c); c.clip(); c.lineJoin = 'round';
  /* Wandstärke: heller Glasrand innen an der Kontur, zur Flüssigkeit hin eine feine Innenkante */
  form(c); c.strokeStyle = dunkel ? 'rgba(215,236,250,.2)' : 'rgba(70,100,128,.2)'; c.lineWidth = wand * 2 + 1.4; c.stroke();
  form(c); c.strokeStyle = dunkel ? 'rgba(190,222,244,.2)' : 'rgba(255,255,255,.62)'; c.lineWidth = wand * 2; c.stroke();
  /* Lichtreflexe: breites weiches Fensterlicht links, scharfer Glanzstreifen, schwacher Gegenreflex rechts */
  /* Die Streifen laufen an beiden Enden weich aus und sind durch die Fenstersprosse unterbrochen; in sehr großen Gefäßen (Fallrohr, Aquarium)
     rücken sie weiter von der Wand weg, werden breiter und blasser – sonst stehen sie wie Balken im Glas. */
  if (!opt.ohneReflex) { const gr = L.clamp((box.w - 110) / 260, 0, 1), k = (dunkel ? .75 : 1) * (1 - .4 * gr), ab = L.clamp(box.w * .1, 4.5, 17 + 16 * gr), br = L.clamp(box.w * .032, 1.8, 4.5 + 1.5 * gr);
    /* Streifen mit weichen Seitenkanten: breite Streifen werden in drei Lagen (breit/blass → schmal/kräftig) gezeichnet, damit sie nicht wie Balken mit harter Kante wirken */
    const streif = (x, ya, yb, lw, a) => { const y1 = box.y + box.h * ya, y2 = box.y + box.h * yb, lagen = lw > 3 ? [[1, .3], [.6, .35], [.28, .45]] : [[1, 1]];
      for (const [fw, fa] of lagen) { const g = c.createLinearGradient(0, y1, 0, y2), f = `rgba(255,255,255,${(a * k * fa).toFixed(3)})`; g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.14, f); g.addColorStop(.72, f); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = lw * fw; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); } };
    streif(x0 + ab + br * 1.4, .05, .9, br * (6 + 5 * gr), .05); streif(x0 + ab + br, .07, .88, br * 3.4, .06);
    streif(x0 + ab, .08, .5, br, .6); streif(x0 + ab, .535, .86, br, .42); streif(x0 + ab + br * 2.2, .14, .46, br * .4, .34); streif(x0 + ab + br * 2.2, .55, .7, br * .4, .2);
    streif(x1 - ab, .1, .78, br * 3.2, .045); streif(x1 - ab, .12, .5, br * .7, .24); streif(x1 - ab, .54, .74, br * .7, .15); }
  if (!dunkel) { const s = c.createLinearGradient(x0, 0, x1, 0); s.addColorStop(.6, 'rgba(40,70,100,0)'); s.addColorStop(.8, 'rgba(40,70,100,.07)'); s.addColorStop(.86, 'rgba(40,70,100,0)'); s.addColorStop(.95, 'rgba(40,70,100,.1)'); s.addColorStop(1, 'rgba(40,70,100,.16)'); c.fillStyle = s; c.fillRect(x0, box.y, box.w, box.h); }
  c.restore();
  form(c); c.lineJoin = 'round'; c.strokeStyle = glasKante(); c.lineWidth = 1.6; c.stroke();
};
// Flüssigkeit mit Oberfläche (Wellen) in einem schon geclippten Bereich. opt.xl/opt.xr = Glaswand in Höhe des Spiegels:
// dann wird der Flüssigkeitsspiegel räumlich (als flache Ellipse) mit hochgezogenem Meniskus an der Wand gezeichnet.
M.fluessigkeit = (c, x0, x1, oben, unten, farbe, welle = 0, zeit = 0, opt = {}) => {
  // Eine Flüssigkeit steht nie ganz still: leichte Oberflächenbewegung und wanderndes Lichtspiel
  const jetzt = performance.now() / 1000, ruhig = welle < 1; welle = Math.max(welle, .35); if (!zeit) zeit = jetzt;
  letzteFl = { oben, unten };
  c.beginPath(); c.moveTo(x0 - 2, oben + 4);
  for (let x = x0; x <= x1; x += 4) c.lineTo(x, oben + Math.sin(x / 11 + zeit * 6) * welle + Math.sin(x / 5 - zeit * 9) * welle * .4);
  c.lineTo(x1 + 2, oben + 4); c.lineTo(x1 + 2, unten + 2); c.lineTo(x0 - 2, unten + 2); c.closePath();
  c.fillStyle = farbe; c.fill();
  const g = c.createLinearGradient(0, oben, 0, unten); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.22, 'rgba(255,255,255,.02)'); g.addColorStop(1, 'rgba(0,10,30,.16)'); c.fillStyle = g; c.fill();
  /* Zylinderwirkung: zur Mitte heller, zu den Rändern dunkler */
  if (unten - oben > 6) { const zg = c.createLinearGradient(x0, 0, x1, 0); zg.addColorStop(0, 'rgba(0,12,32,.12)'); zg.addColorStop(.22, 'rgba(0,12,32,0)'); zg.addColorStop(.42, 'rgba(255,255,255,.07)'); zg.addColorStop(.6, 'rgba(255,255,255,0)'); zg.addColorStop(1, 'rgba(0,12,32,.15)'); c.fillStyle = zg; c.fillRect(x0, oben + 1, x1 - x0, unten - oben); }
  const xl = opt.xl, xr = opt.xr;
  if (xl != null && xr != null && ruhig && xr - xl > 8 && unten - oben > 2) { const mx = (xl + xr) / 2, rx = (xr - xl) / 2, ry = Math.min(6.5, Math.max(1.6, rx * .075));
    c.beginPath(); c.ellipse(mx, oben, rx, ry, 0, 0, 7); c.fillStyle = farbe; c.fill(); const sg = c.createLinearGradient(xl, 0, xr, 0); sg.addColorStop(0, 'rgba(255,255,255,.1)'); sg.addColorStop(.3, 'rgba(255,255,255,.42)'); sg.addColorStop(.62, 'rgba(255,255,255,.16)'); sg.addColorStop(1, 'rgba(255,255,255,.26)'); c.fillStyle = sg; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(mx, oben, rx, ry, 0, .12, Math.PI - .12); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.beginPath(); c.ellipse(mx, oben, rx, ry, 0, Math.PI, 2 * Math.PI); c.stroke();
    /* Meniskus: Wasser zieht sich an der Glaswand ein Stück hoch */
    for (const [xw, s] of [[xl, 1], [xr, -1]]) { c.beginPath(); c.moveTo(xw, oben - ry - 2.5); c.quadraticCurveTo(xw + s * 1.5, oben - .5, xw + s * Math.min(10, rx * .3), oben + ry * .2); c.lineTo(xw, oben + ry); c.closePath(); c.fillStyle = farbe; c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); }
  } else { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, oben); c.lineTo(x1, oben); c.stroke(); }
  if (unten - oben > 12) { const b = x1 - x0, lx = x0 + b * (.5 + .38 * Math.sin(jetzt * .45 + x0 * .01)), lg = c.createLinearGradient(lx - b * .12, 0, lx + b * .12, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.1)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fillRect(lx - b * .12, oben + 3, b * .24, unten - oben - 3); }
};
// Glasrand (Öffnung) räumlich: flache Ellipse mit Randwulst; hintere Kante schwächer
const glasRand = (c, x, y, rx, wulst = 1.6) => { const ry = Math.min(6, Math.max(1.5, rx * .085)), ka = glasKante();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = L.dunkel() ? 'rgba(190,220,240,.07)' : 'rgba(255,255,255,.28)'; c.fill();
  c.globalAlpha = .45; c.strokeStyle = ka; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 2 * Math.PI); c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = L.dunkel() ? 'rgba(225,240,250,.55)' : 'rgba(255,255,255,.9)'; c.lineWidth = wulst * 2 + 1.2; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.stroke();
  c.strokeStyle = ka; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y + wulst, rx + .6, ry, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse(x, y - wulst, rx - .4, ry, 0, .1, Math.PI - .1); c.globalAlpha = .5; c.stroke(); c.globalAlpha = 1; };
// dicker Glasboden: zweite, hellere Kante knapp über dem Boden
const glasBoden = (c, xa, xb, y, d = 3.5) => { c.strokeStyle = L.dunkel() ? 'rgba(220,238,250,.4)' : 'rgba(255,255,255,.8)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(xa, y - d); c.lineTo(xb, y - d); c.stroke();
  c.strokeStyle = L.dunkel() ? 'rgba(200,225,240,.22)' : 'rgba(60,90,116,.3)'; c.lineWidth = .8; c.beginPath(); c.moveTo(xa + 1, y - d - 1.4); c.lineTo(xb - 1, y - d - 1.4); c.stroke(); c.lineCap = 'butt'; };

// Erlenmeyerkolben: x = Mitte, boden = y des Bodens; liefert Geometrie
M.erlenmeyer = (c, x, boden, b, hh, fuellY, farbe, opt = {}) => {
  const hals = b * .3, bauch = boden - hh * .68, oben = boden - hh, r = Math.min(12, b * .1), yK = boden - r, xK = b / 2 - r * .4, s = Math.min(hh * .07, 12);
  const wandX = y => y <= bauch ? hals / 2 : hals / 2 + (xK - hals / 2) * Math.min(1, (y - bauch) / (yK - bauch));
  const form = k => { k.beginPath(); k.moveTo(x - hals / 2, oben); k.lineTo(x - hals / 2, bauch - s); k.quadraticCurveTo(x - hals / 2, bauch + s * .2, x - wandX(bauch + s * 1.3), bauch + s * 1.3); k.lineTo(x - xK, yK); k.quadraticCurveTo(x - b / 2, boden, x - b / 2 + r, boden); k.lineTo(x + b / 2 - r, boden); k.quadraticCurveTo(x + b / 2, boden, x + xK, yK); k.lineTo(x + wandX(bauch + s * 1.3), bauch + s * 1.3); k.quadraticCurveTo(x + hals / 2, bauch + s * .2, x + hals / 2, bauch - s); k.lineTo(x + hals / 2, oben); };
  M.schatten(c, x, boden + 2, b * 1.12, 7, .3);
  M.glas(c, form, { x: x - b / 2, y: oben, w: b, h: hh }, fuellY == null ? null : () => { const w = Math.max(hals / 2, wandX(fuellY) - 1); M.fluessigkeit(c, x - b / 2, x + b / 2, fuellY, boden, farbe, opt.welle || 0, opt.zeit || 0, fuellY < boden - 2 ? { xl: x - w, xr: x + w } : {}); opt.innen && opt.innen(); }, { ohneReflex: true });
  /* Lichtreflex folgt der schrägen Wand */
  c.save(); form(c); c.clip(); c.lineCap = 'round'; c.strokeStyle = L.dunkel() ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2, b * .028); const ya = bauch + (yK - bauch) * .18, yb = bauch + (yK - bauch) * .86; c.beginPath(); c.moveTo(x - wandX(ya) + b * .055, ya); c.lineTo(x - wandX(yb) + b * .06, yb); c.stroke();
  c.globalAlpha = .4; c.lineWidth = Math.max(1.4, b * .016); c.beginPath(); c.moveTo(x + wandX(ya) - b * .05, ya + 4); c.lineTo(x + wandX(yb) - b * .055, bauch + (yK - bauch) * .7); c.stroke(); c.globalAlpha = 1;
  c.lineWidth = Math.max(1.5, hals * .09); c.beginPath(); c.moveTo(x - hals / 2 + Math.max(3, hals * .2), oben + 8); c.lineTo(x - hals / 2 + Math.max(3, hals * .2), bauch - s); c.stroke(); c.lineCap = 'butt'; c.restore();
  glasBoden(c, x - b / 2 + r, x + b / 2 - r, boden);
  glasRand(c, x, oben, hals / 2 + 1.5, 1.8);
  return { oben, bauch, boden, hals, b };
};
// Becherglas mit Ausguss, Bördelrand und Graduierung
M.becherglas = (c, x, boden, b, hh, fuellY, farbe, opt = {}) => {
  const oben = boden - hh, r = Math.min(14, b * .09), dunkel = L.dunkel();
  const form = k => { k.beginPath(); k.moveTo(x - b / 2 - 7, oben - 1); k.quadraticCurveTo(x - b / 2 - .5, oben + 2, x - b / 2, oben + 11); k.lineTo(x - b / 2, boden - r); k.quadraticCurveTo(x - b / 2, boden, x - b / 2 + r, boden); k.lineTo(x + b / 2 - r, boden); k.quadraticCurveTo(x + b / 2, boden, x + b / 2, boden - r); k.lineTo(x + b / 2, oben + 5); k.quadraticCurveTo(x + b / 2, oben + 1, x + b / 2 + 2.5, oben); };
  M.schatten(c, x, boden + 2, b * 1.18, 7, .3);
  M.glas(c, form, { x: x - b / 2, y: oben, w: b, h: hh }, fuellY == null ? null : () => { M.fluessigkeit(c, x - b / 2, x + b / 2, fuellY, boden, farbe, opt.welle || 0, opt.zeit || 0, fuellY < boden - 2 && fuellY > oben + 4 ? { xl: x - b / 2 + 1, xr: x + b / 2 - 1 } : {}); opt.innen && opt.innen(); });
  glasBoden(c, x - b / 2 + r, x + b / 2 - r, boden, 4);
  if (opt.skala) { /* eingebrannte Graduierung: Skalenstrich-Leiter mit Zahlen, wie bei Bechergläsern üblich nur als Näherung */
    c.strokeStyle = dunkel ? 'rgba(236,244,250,.78)' : 'rgba(30,64,110,.7)'; c.fillStyle = c.strokeStyle; c.lineWidth = 1.1; c.font = '10px Segoe UI'; c.textAlign = 'left'; const sx = x - b / 2 + Math.max(7, b * .06);
    c.beginPath(); c.moveTo(sx, boden - hh * .85 / opt.skala.n); c.lineTo(sx, boden - hh * .85); c.stroke();
    for (let i = 1; i <= opt.skala.n; i++) { const y = boden - hh * .85 * i / opt.skala.n; c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + (i % 2 ? 6 : 11), y); c.stroke(); if (!(i % 2)) c.fillText(opt.skala.t(i), sx + 14, y + 3.5); } }
  /* Öffnung räumlich; der Ausguss sitzt links */
  glasRand(c, x + .5, oben + 2.5, b / 2 + 1.5, 1.7);
  c.fillStyle = glasFuellung(); c.strokeStyle = glasKante(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - b / 2 + 3, oben + 5); c.quadraticCurveTo(x - b / 2 - 2, oben + 1, x - b / 2 - 8.5, oben - 1.5); c.quadraticCurveTo(x - b / 2 - 3, oben + 5, x - b / 2 + .5, oben + 10); c.fill(); c.stroke();
  return { oben, boden };
};
// Reagenzglas (senkrecht) mit Bördelrand
M.reagenzglas = (c, x, oben, b, hh, fuellY, farbe, opt = {}) => {
  const unten = oben + hh, form = k => { k.beginPath(); k.moveTo(x - b / 2, oben); k.lineTo(x - b / 2, unten - b / 2); k.arc(x, unten - b / 2, b / 2, Math.PI, 0, true); k.lineTo(x + b / 2, oben); };
  M.glas(c, form, { x: x - b / 2, y: oben, w: b, h: hh }, fuellY == null ? null : () => { M.fluessigkeit(c, x - b / 2, x + b / 2, fuellY, unten, farbe, opt.welle || 0, opt.zeit || 0, fuellY < unten - b / 2 ? { xl: x - b / 2 + 1, xr: x + b / 2 - 1 } : {}); opt.innen && opt.innen(); }, { wand: L.clamp(b * .07, 1.4, 2.6) });
  glasRand(c, x, oben, b / 2 + 1.6, 1.3);
};
// Rundkolben: x = Mitte, cy = Mitte der Kugel, R = Radius; Hals (Breite halsB) reicht bis y = halsOben. Liefert die Form (für eigene Zusätze).
M.rundkolben = (c, x, cy, R, halsOben, halsB, fuellY, farbe, opt = {}) => {
  const w = Math.asin(Math.min(.9, halsB / 2 / R)), yS = cy - R * Math.cos(w), s = Math.min(10, R * .16);
  const form = k => { k.beginPath(); k.moveTo(x - halsB / 2, halsOben); k.lineTo(x - halsB / 2, yS - s); k.quadraticCurveTo(x - halsB / 2, yS, x - R * Math.sin(w + .16), cy - R * Math.cos(w + .16)); k.arc(x, cy, R, -Math.PI / 2 - w - .16, -Math.PI / 2 + w + .16, true); k.quadraticCurveTo(x + halsB / 2, yS, x + halsB / 2, yS - s); k.lineTo(x + halsB / 2, halsOben); };
  M.glas(c, form, { x: x - R, y: halsOben, w: 2 * R, h: cy + R - halsOben }, fuellY == null ? null : () => { const dy = fuellY - cy, hw = Math.abs(dy) < R ? Math.sqrt(R * R - dy * dy) - 1.5 : 0; M.fluessigkeit(c, x - R, x + R, fuellY, cy + R, farbe, opt.welle || 0, opt.zeit || 0, hw > 6 ? { xl: x - hw, xr: x + hw } : {}); opt.innen && opt.innen(); }, { wand: L.clamp(R * .05, 2, 3.6), ohneReflex: true });
  /* Kugelwirkung: Glanzlicht (Fenster) oben links, schwacher Gegenreflex unten rechts */
  c.save(); form(c); c.clip(); const d = L.dunkel() ? .75 : 1;
  const hg = c.createRadialGradient(x - R * .42, cy - R * .45, 0, x - R * .42, cy - R * .45, R * .5); hg.addColorStop(0, `rgba(255,255,255,${.55 * d})`); hg.addColorStop(.35, `rgba(255,255,255,${.16 * d})`); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(x - R, cy - R, 2 * R, 2 * R);
  c.strokeStyle = `rgba(255,255,255,${.5 * d})`; c.lineWidth = Math.max(2, R * .05); c.lineCap = 'round'; c.beginPath(); c.arc(x, cy, R * .84, Math.PI * .86, Math.PI * 1.22); c.stroke(); c.strokeStyle = `rgba(255,255,255,${.2 * d})`; c.lineWidth = Math.max(1.5, R * .035); c.beginPath(); c.arc(x, cy, R * .86, Math.PI * .08, Math.PI * .32); c.stroke(); c.lineCap = 'butt';
  const rg = c.createRadialGradient(x, cy, R * .7, x, cy, R); rg.addColorStop(0, 'rgba(10,30,55,0)'); rg.addColorStop(1, L.dunkel() ? 'rgba(0,0,0,.2)' : 'rgba(10,30,55,.13)'); c.fillStyle = rg; c.fillRect(x - R, cy - R, 2 * R, 2 * R); c.restore();
  if (!opt.ohneRand) glasRand(c, x, halsOben, halsB / 2 + 1.5, 1.6);
  return { form, yS };
};
// Laborthermometer (Stabthermometer aus Glas, rote Flüssigkeitssäule): Kugel-Mitte bei (x, unten), reicht bis y = oben.
// opt: { min, max, skalaUnten, skalaOben (y-Werte für min und max), zahlen: Schritt der Zahlen, seite: -1 links / 1 rechts }. Liefert tY(T).
M.thermometer = (c, x, oben, unten, T, opt = {}) => {
  const min = opt.min ?? 0, max = opt.max ?? 100, yU = opt.skalaUnten ?? unten - 16, yO = opt.skalaOben ?? oben + 14, tY = t => yU + (yO - yU) * (t - min) / (max - min), b = opt.b || 9, dunkel = L.dunkel(), seite = opt.seite || -1;
  const g = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); g.addColorStop(0, 'rgba(176,196,214,.92)'); g.addColorStop(.22, 'rgba(255,255,255,.97)'); g.addColorStop(.5, 'rgba(240,246,250,.95)'); g.addColorStop(.8, 'rgba(206,220,232,.94)'); g.addColorStop(1, 'rgba(140,162,184,.94)');
  c.fillStyle = g; L.rr(c, x - b / 2, oben, b, unten - oben - 2, b / 2); c.fill(); c.strokeStyle = 'rgba(71,90,112,.75)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = 'rgba(100,116,139,.3)'; c.fillRect(x - .9, oben + 8, 1.8, unten - oben - 12); /* Kapillare */
  const yT = tY(L.clamp(T, min - 4, max + 4)); c.fillStyle = '#d61f2c'; c.fillRect(x - 1.1, yT, 2.2, unten - yT);
  const kg = c.createRadialGradient(x - b * .18, unten - b * .2, .5, x, unten, b * .62); kg.addColorStop(0, '#ff8a8f'); kg.addColorStop(.4, '#dc2430'); kg.addColorStop(1, '#8f0f1a'); c.fillStyle = kg; c.beginPath(); c.ellipse(x, unten, b * .56, b * .7, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(71,90,112,.7)'; c.stroke();
  c.strokeStyle = 'rgba(30,41,59,.8)'; c.fillStyle = dunkel ? '#d5dee8' : '#334155'; c.font = '10px Segoe UI'; c.textAlign = seite < 0 ? 'right' : 'left'; c.lineWidth = .9; const zs = opt.zahlen || 20;
  for (let t = Math.ceil(min / 10) * 10; t <= max; t += 10) { const y = tY(t); if (y < oben + 6) break; c.beginPath(); c.moveTo(x - b / 2 + 1, y); c.lineTo(x - b / 2 + (t % 50 ? b * .5 : b * .8), y); c.stroke(); if (!(t % zs) && (opt.zahlBis == null || y < opt.zahlBis)) c.fillText(t, x + seite * (b / 2 + 3), y + 3.5); }
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x + b * .2, oben + 6, 1.2, unten - oben - 18);
  return tY;
};
// Stativ mit gusseiserner Fußplatte, Stativstange, Doppelmuffe und Klemmenstange
M.stativ = (c, x, tischY, hoehe, klemmenY, klemmeBis) => {
  M.schatten(c, x + 15, tischY + 2, 176, 6, .32);
  const pg = c.createLinearGradient(0, tischY - 13, 0, tischY); pg.addColorStop(0, '#596270'); pg.addColorStop(.18, '#3a414d'); pg.addColorStop(.8, '#252a33'); pg.addColorStop(1, '#171b21'); c.fillStyle = pg; L.rr(c, x - 60, tischY - 13, 150, 14, 3.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x - 56, tischY - 12.5, 142, 1.3); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x - 58, tischY - 2, 146, 2);
  c.fillStyle = M.metall(c, x - 5, 0, 10, 0); c.fillRect(x - 5, tischY - hoehe, 10, hoehe - 14); c.beginPath(); c.ellipse(x, tischY - hoehe, 5, 1.8, 0, 0, 7); c.fillStyle = '#dfe5eb'; c.fill(); c.strokeStyle = 'rgba(40,50,62,.5)'; c.lineWidth = .8; c.stroke();
  c.fillStyle = M.metall(c, x - 9, 0, 18, 0, false, 'chrom'); L.rr(c, x - 9, tischY - 21, 18, 9, 2); c.fill(); c.strokeStyle = 'rgba(30,38,48,.55)'; c.lineWidth = .8; c.stroke(); /* Sechskantmutter am Fuß */
  c.strokeStyle = 'rgba(30,38,48,.3)'; c.beginPath(); c.moveTo(x - 3.5, tischY - 21); c.lineTo(x - 3.5, tischY - 12); c.moveTo(x + 3.5, tischY - 21); c.lineTo(x + 3.5, tischY - 12); c.stroke();
  if (klemmenY != null) { const bis = klemmeBis || x + 80, re = bis >= x, x1 = re ? x + 7 : bis, lg = Math.abs(bis - x) - 7;
    if (lg > 0) { c.fillStyle = M.metall(c, 0, klemmenY - 3.5, 0, 7, true); c.fillRect(x1, klemmenY - 3.5, lg, 7); c.strokeStyle = 'rgba(30,38,48,.35)'; c.lineWidth = .7; c.strokeRect(x1, klemmenY - 3.5, lg, 7); }
    /* Doppelmuffe: Gusskörper mit zwei Aufnahmen, Flügelschrauben */
    const mg = c.createLinearGradient(x - 12, klemmenY - 11, x + 12, klemmenY + 11); mg.addColorStop(0, '#77818f'); mg.addColorStop(.35, '#4a5361'); mg.addColorStop(1, '#262c35'); c.fillStyle = mg; L.rr(c, x - 12, klemmenY - 11, 24, 22, 4); c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 9, klemmenY - 10, 18, 1.5);
    const sr = re ? -1 : 1; c.fillStyle = M.metall(c, 0, klemmenY - 2, 0, 4, true, 'chrom'); c.fillRect(Math.min(x + sr * 12, x + sr * 20), klemmenY - 2, 8, 4); c.fillStyle = M.metall(c, x + sr * 22 - 3.5, 0, 7, 0, false, 'chrom'); L.rr(c, x + sr * 22 - 3.5, klemmenY - 9, 7, 18, 3); c.fill(); c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = .8; c.stroke();
    c.fillStyle = M.metall(c, x - 3, 0, 6, 0, false, 'chrom'); c.beginPath(); c.arc(x - sr * 5, klemmenY + 5, 3.2, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(30,38,48,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - sr * 5 - 2, klemmenY + 5); c.lineTo(x - sr * 5 + 2, klemmenY + 5); c.stroke(); }
};
// Blasen: einfache Teilchen, steigen auf, wackeln, platzen an der Oberfläche
M.blase = (c, x, y, r) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.55, 'rgba(255,255,255,.08)'); g.addColorStop(.85, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,.55)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8; c.stroke();
  if (r > 1.6) { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(x - r * .38, y - r * .4, r * .26, r * .17, -.7, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,40,70,.22)'; c.lineWidth = .8; c.beginPath(); c.arc(x, y, r * .82, .35, 1.5); c.stroke(); } };
M.blasen = () => { const liste = [];
  return { neu: (x, y, r = 3, v = 60) => liste.push({ x, y, r, v, ph: Math.random() * 6 }),
    schritt: (dt, oberflaeche) => { for (const b of liste) { b.y -= b.v * dt; b.ph += dt * 8; b.x += Math.sin(b.ph) * .4; } for (let i = liste.length - 1; i >= 0; i--) if (liste[i].y <= (typeof oberflaeche === 'function' ? oberflaeche(liste[i].x) : oberflaeche)) liste.splice(i, 1); },
    zeichne: c => { for (const b of liste) M.blase(c, b.x, b.y, b.r); },
    get anzahl() { return liste.length; }, leeren: () => { liste.length = 0; } }; };
// Holz (für Rampen, Bänke)
M.holz = (c, pfad, x, y, w, h) => { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#d9a86c'); g.addColorStop(1, '#a8743f'); c.save(); pfad(c); c.fillStyle = g; c.fill(); c.clip(); c.strokeStyle = 'rgba(110,65,25,.25)'; c.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) { const yy = y + (i / 26) * h; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + w * .3, yy + 4, x + w * .6, yy - 4, x + w, yy + 2); c.stroke(); } c.restore(); pfad(c); c.strokeStyle = 'rgba(90,55,20,.7)'; c.lineWidth = 2; c.stroke(); };
// Kerzenflamme (flackert): blauer Saum unten, dunkle Zone über dem Docht, hell leuchtender Mantel, nach oben auslaufend
M.flamme = (c, x, y, gr, t) => { const f = 1 + Math.sin(t * 13) * .06 + Math.sin(t * 29) * .04, sw = Math.sin(t * 7) * gr * .09, hh = gr * 2.05 * f;
  M.leuchten(c, x, y - gr * .9, gr * 3.2, [255, 190, 80], .42);
  const tropfen = (b, hk, dx) => { c.beginPath(); c.moveTo(x, y + gr * .04); c.bezierCurveTo(x - b * 1.25, y - hk * .04, x - b * .95, y - hk * .5, x + dx, y - hk); c.bezierCurveTo(x + b * .95, y - hk * .5, x + b * 1.25, y - hk * .04, x, y + gr * .04); };
  const g = c.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, 'rgba(70,120,255,.75)'); g.addColorStop(.1, 'rgba(255,170,60,.85)'); g.addColorStop(.3, 'rgba(255,214,90,.96)'); g.addColorStop(.62, 'rgba(255,238,170,.95)'); g.addColorStop(.88, 'rgba(255,190,80,.6)'); g.addColorStop(1, 'rgba(255,140,40,0)');
  tropfen(gr * .46, hh, sw); c.fillStyle = g; c.fill();
  const k = c.createLinearGradient(0, y, 0, y - hh * .7); k.addColorStop(0, 'rgba(255,255,255,0)'); k.addColorStop(.35, 'rgba(255,252,232,.9)'); k.addColorStop(1, 'rgba(255,250,220,0)'); tropfen(gr * .24, hh * .74, sw * .6); c.fillStyle = k; c.fill();
  c.fillStyle = 'rgba(70,40,30,.42)'; c.beginPath(); c.ellipse(x, y - gr * .2, gr * .1, gr * .26, 0, 0, 7); c.fill(); /* dunkle Zone: unverbrannter Wachsdampf */
  c.fillStyle = 'rgba(70,125,255,.5)'; c.beginPath(); c.ellipse(x, y - gr * .06, gr * .26, gr * .13, 0, 0, 7); c.fill(); };
// Brennerflamme. art: 'leuchtend' (Luftzufuhr zu, gelb, rußend, ca. 1000 °C), 'nichtleuchtend' (blassblau, ohne Kegel) oder
// 'rauschend' (Luftzufuhr offen: blassblauer Außenkegel, scharfer hellblauer Innenkegel; heißeste Stelle knapp über dessen Spitze). b = halbe Rohrbreite.
M.brennerflamme = (c, x, y, hh, t, art = 'rauschend', b = 8) => { if (hh < 2) return;
  const f = 1 + Math.sin(t * 23) * .04 + Math.sin(t * 37) * .03, sw = Math.sin(t * 9) * (art === 'leuchtend' ? 3.5 : 1.3), H = hh * f * (art === 'leuchtend' ? 1.18 : 1); /* die leuchtende Flamme ist bei gleicher Gaszufuhr länger und flackert stärker */
  const kegel = (bb, hk, dx) => { c.beginPath(); c.moveTo(x - bb * .9, y); c.bezierCurveTo(x - bb * 1.5, y - hk * .22, x - bb * .85, y - hk * .62, x + dx, y - hk); c.bezierCurveTo(x + bb * .85, y - hk * .62, x + bb * 1.5, y - hk * .22, x + bb * .9, y); c.closePath(); };
  if (art === 'leuchtend') { M.leuchten(c, x, y - H * .5, H * .95, [255, 180, 70], .3);
    const g = c.createLinearGradient(0, y, 0, y - H); g.addColorStop(0, 'rgba(80,130,255,.6)'); g.addColorStop(.12, 'rgba(255,160,50,.8)'); g.addColorStop(.4, 'rgba(255,214,80,.95)'); g.addColorStop(.75, 'rgba(255,190,70,.8)'); g.addColorStop(1, 'rgba(255,120,30,0)'); kegel(b * 1.25, H, sw); c.fillStyle = g; c.fill();
    const k = c.createLinearGradient(0, y, 0, y - H * .7); k.addColorStop(0, 'rgba(255,250,220,0)'); k.addColorStop(.4, 'rgba(255,248,214,.85)'); k.addColorStop(1, 'rgba(255,240,190,0)'); kegel(b * .6, H * .72, sw * .6); c.fillStyle = k; c.fill(); return; }
  M.leuchten(c, x, y - H * .45, H * .8, [96, 150, 255], .2);
  const g = c.createLinearGradient(0, y, 0, y - H); g.addColorStop(0, 'rgba(70,140,255,.62)'); g.addColorStop(.35, 'rgba(84,120,250,.42)'); g.addColorStop(.75, 'rgba(120,110,245,.24)'); g.addColorStop(1, 'rgba(150,120,250,0)'); kegel(b * 1.2, H, sw); c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(130,175,255,.3)'; c.lineWidth = 1.2; c.stroke();
  const m = c.createLinearGradient(x - b * 1.4, 0, x + b * 1.4, 0); m.addColorStop(0, 'rgba(110,160,255,.35)'); m.addColorStop(.3, 'rgba(110,160,255,0)'); m.addColorStop(.7, 'rgba(110,160,255,0)'); m.addColorStop(1, 'rgba(110,160,255,.35)'); kegel(b * 1.2, H, sw); c.fillStyle = m; c.fill(); /* Flammensaum: der Mantel leuchtet am Rand stärker */
  if (art === 'rauschend') { const hk = H * .4; const ig = c.createLinearGradient(0, y, 0, y - hk); ig.addColorStop(0, 'rgba(120,225,255,.9)'); ig.addColorStop(.7, 'rgba(90,200,255,.8)'); ig.addColorStop(1, 'rgba(160,235,255,.95)'); kegel(b * .68, hk, sw * .2); c.fillStyle = ig; c.fill(); c.strokeStyle = 'rgba(215,248,255,.9)'; c.lineWidth = 1; c.stroke();
    kegel(b * .36, hk * .78, 0); c.fillStyle = 'rgba(20,60,130,.35)'; c.fill(); } /* im Innenkegel: noch unverbranntes Gas-Luft-Gemisch */
};
// Gasbrenner (Teclubrenner): Gussfuß, Schlauchtülle mit Gasschlauch, Gasregulierschraube, Luftregulierung (Rändelscheibe unter dem
// kegelförmigen Mischrohr), verchromtes Brennerrohr. Rohröffnung bei tischY − rohrH. opt: { art, schlauch: Richtung −1/1/0, schlauchL }
M.brenner = (c, x, tischY, rohrH, flammH, t, opt = {}) => { const top = tischY - rohrH, sr = opt.schlauch == null ? -1 : opt.schlauch, art = opt.art || 'rauschend';
  if (sr) { const l = opt.schlauchL || 170; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + sr * 34, tischY - 15); c.bezierCurveTo(x + sr * 74, tischY - 14, x + sr * 92, tischY - 5, x + sr * l, tischY - 4);
    c.strokeStyle = '#6b2a0c'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#c2531a'; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = 'rgba(255,190,140,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + sr * 36, tischY - 17); c.bezierCurveTo(x + sr * 74, tischY - 16, x + sr * 92, tischY - 7, x + sr * (l - 4), tischY - 6); c.stroke(); c.lineCap = 'butt';
    /* Schlauchtülle (gerillt) und Gasregulierschraube */
    c.fillStyle = M.metall(c, 0, tischY - 19, 0, 8, true, 'messing'); const tx0 = sr < 0 ? x - 40 : x + 22; c.fillRect(tx0, tischY - 19, 18, 8); c.strokeStyle = 'rgba(60,40,10,.55)'; c.lineWidth = .8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(tx0 + 3 + i * 4, tischY - 19); c.lineTo(tx0 + 3 + i * 4, tischY - 11); c.stroke(); } }
  M.schatten(c, x, tischY + 1, 96, 5, .32);
  /* Fuß: flacher, gewölbter Gussteller */
  const fg = c.createLinearGradient(x - 36, 0, x + 36, 0); fg.addColorStop(0, '#1a1f27'); fg.addColorStop(.3, '#59626f'); fg.addColorStop(.48, '#7a8492'); fg.addColorStop(.7, '#333a45'); fg.addColorStop(1, '#12161c');
  c.fillStyle = fg; c.beginPath(); c.moveTo(x - 36, tischY - 1); c.lineTo(x - 36, tischY - 5); c.bezierCurveTo(x - 30, tischY - 11, x - 16, tischY - 13, x - 13, tischY - 24); c.lineTo(x + 13, tischY - 24); c.bezierCurveTo(x + 16, tischY - 13, x + 30, tischY - 11, x + 36, tischY - 5); c.lineTo(x + 36, tischY - 1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(8,10,14,.7)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 36, tischY - 3, 72, 2);
  /* Gasregulierschraube (Rändelschraube) gegenüber der Schlauchtülle */
  { const gs = sr ? -sr : 1, gx = x + gs * 14; c.fillStyle = M.metall(c, 0, tischY - 18, 0, 5, true, 'messing'); c.fillRect(Math.min(gx, gx + gs * 10), tischY - 18, 10, 5); c.fillStyle = M.metall(c, 0, tischY - 22, 0, 13, true, 'messing'); L.rr(c, gx + gs * 10 - (gs < 0 ? 5 : 0), tischY - 22, 5, 13, 1.5); c.fill(); c.strokeStyle = 'rgba(60,40,10,.6)'; c.lineWidth = .7; c.stroke(); for (let i = -4; i <= 4; i += 2.6) { c.beginPath(); c.moveTo(gx + gs * 10 - (gs < 0 ? 5 : 0), tischY - 15.5 + i); c.lineTo(gx + gs * 10 + (gs < 0 ? 0 : 5), tischY - 15.5 + i); c.stroke(); } }
  /* Luftregulierung: Rändelscheibe, darüber das kegelige Mischrohr mit Luftspalt */
  c.fillStyle = M.metall(c, x - 15, 0, 30, 0, false, 'messing'); L.rr(c, x - 15, tischY - 31, 30, 7, 2); c.fill(); c.strokeStyle = 'rgba(60,40,10,.6)'; c.lineWidth = .8; c.stroke(); for (let i = -13; i <= 13; i += 3.2) { c.beginPath(); c.moveTo(x + i, tischY - 30.5); c.lineTo(x + i, tischY - 24.5); c.stroke(); }
  c.fillStyle = '#0d1014'; c.fillRect(x - 8, tischY - 35, 16, 4);
  const hk = Math.min(40, rohrH * .38), ky = tischY - 35; /* langes kegeliges Mischrohr wie beim Teclubrenner */ c.fillStyle = M.metall(c, x - 15, 0, 30, 0, false, 'chrom'); c.beginPath(); c.moveTo(x - 15, ky); c.lineTo(x + 15, ky); c.lineTo(x + 8, ky - hk); c.lineTo(x - 8, ky - hk); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,38,48,.6)'; c.lineWidth = .9; c.stroke();
  /* Brennerrohr */
  c.fillStyle = M.metall(c, x - 8, 0, 16, 0, false, 'chrom'); c.fillRect(x - 8, top, 16, ky - hk - top + .5); c.strokeStyle = 'rgba(30,38,48,.55)'; c.strokeRect(x - 8, top, 16, ky - hk - top + .5);
  c.fillStyle = M.metall(c, x - 9.5, 0, 19, 0, false, 'stahl'); L.rr(c, x - 9.5, top - 1, 19, 5, 1.5); c.fill(); c.stroke(); c.fillStyle = '#0d1014'; c.beginPath(); c.ellipse(x, top - .5, 7, 1.6, 0, 0, 7); c.fill();
  if (flammH > 0) M.brennerflamme(c, x, top - 1, flammH, t, art, 8);
  return top; };
// Dreifuß mit Drahtnetz (Keramikmitte); gz = Oberseite des Drahtnetzes. opt.glut 0…1: Netzmitte glüht über der Flamme.
M.dreifuss = (c, x, gz, b, tischY, opt = {}) => { const ring = gz + 5, bein = (xo, xu, br) => { const g = c.createLinearGradient(Math.min(xo, xu) - br, 0, Math.max(xo, xu) + br, 0); g.addColorStop(0, '#20252d'); g.addColorStop(.45, '#7d8794'); g.addColorStop(1, '#1a1e25'); c.strokeStyle = g; c.lineWidth = br; c.lineCap = 'round'; c.beginPath(); c.moveTo(xo, ring); c.lineTo(xu, tischY - 2); c.stroke(); c.lineCap = 'butt'; };
  M.schatten(c, x, tischY + 1, b * 1.25, 5, .22);
  bein(x + 3, x + 6, 4); /* hinteres Bein */
  c.strokeStyle = '#2a303a'; c.lineWidth = 4.5; c.beginPath(); c.ellipse(x, ring, b * .47, 5.5, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(190,200,212,.55)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, ring - 1.2, b * .47, 5.5, 0, Math.PI * .1, Math.PI * .9); c.stroke();
  bein(x - b * .46, x - b * .56, 5.5); bein(x + b * .46, x + b * .56, 5.5);
  /* Drahtnetz: Gewebe von der Kante gesehen, leicht räumlich; Keramikfeld in der Mitte */
  c.save(); c.beginPath(); c.ellipse(x, gz + 1.5, b / 2, 5, 0, 0, 7); c.fillStyle = '#6f7885'; c.fill(); c.clip(); c.strokeStyle = 'rgba(25,30,38,.55)'; c.lineWidth = .8; for (let i = -b / 2; i < b / 2; i += 4) { c.beginPath(); c.moveTo(x + i, gz - 4); c.lineTo(x + i * .9, gz + 7); c.stroke(); } for (let j = -3; j <= 6; j += 2.2) { c.beginPath(); c.moveTo(x - b / 2, gz + j); c.lineTo(x + b / 2, gz + j); c.stroke(); }
  c.beginPath(); c.ellipse(x, gz + 1.5, b * .3, 3.3, 0, 0, 7); const kg = c.createLinearGradient(x - b * .3, 0, x + b * .3, 0); kg.addColorStop(0, '#b9b4ac'); kg.addColorStop(.4, '#f1eee8'); kg.addColorStop(1, '#a9a49b'); c.fillStyle = kg; c.fill();
  if (opt.glut > 0) { const gg = c.createRadialGradient(x + (opt.glutX || 0), gz + 2, 1, x + (opt.glutX || 0), gz + 2, b * .22); gg.addColorStop(0, `rgba(255,120,40,${.85 * opt.glut})`); gg.addColorStop(1, 'rgba(255,80,30,0)'); c.fillStyle = gg; c.fillRect(x - b / 2, gz - 5, b, 14); }
  c.restore(); c.strokeStyle = 'rgba(20,25,32,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, gz + 1.5, b / 2, 5, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(225,232,240,.5)'; c.beginPath(); c.ellipse(x, gz + 1, b / 2 - 1, 5, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); };
// Schlauch (Gummi/Silikon) entlang einer Bézierkurve: p = [x0, y0, cx1, cy1, cx2, cy2, x1, y1]
M.schlauch = (c, p, farbe = [200, 90, 30], d = 8) => { c.lineCap = 'round'; const z = () => { c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); };
  z(); c.strokeStyle = rgba(farbe.map(q => Math.round(q * .45)), 1); c.lineWidth = d + 2; c.stroke(); z(); c.strokeStyle = rgba(farbe, 1); c.lineWidth = d - .6; c.stroke();
  c.save(); c.translate(-d * .12, -d * .2); z(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = d * .22; c.stroke(); c.restore(); c.lineCap = 'butt'; };

// ======================================================================================================
// LABOR-LOOK – gemeinsame Bausteine nach dem Stilleitfaden (26. 11. 2026)
// Bühnentypen: Laborraum (M.labor), Aufbauplatte (M.platte), Schemafläche (M.schemaFlaeche), Landschaft (M.landschaft),
// Karten-Layout (Schemafläche + M.karte). Dazu ein Schild, eine Beschriftung, eine Karte, eine Schriftleiter, feste Farben.
// Farben kommen aus den CSS-Variablen (M.farbe / L.farbe) oder aus Hell/Dunkel-Paaren hier – so funktioniert hell und dunkel von selbst.
// Hintergründe werden je Größe, Design und Bildschirmauflösung einmal vorgezeichnet und danach nur noch kopiert.
// ======================================================================================================
const thema = () => document.documentElement.dataset.theme || 'light';
// --- Farben ---
const fCache = new Map(); let fThema = '';
M.farbe = n => { const t = thema(); if (t !== fThema) { fCache.clear(); fThema = t; } let f = fCache.get(n); if (f === undefined) { f = L.farbe(n); fCache.set(n, f); } return f; };
M.hd = (hell, dunkel) => (L.dunkel() ? dunkel : hell);
const rgbCache = new Map();
M.rgb = f => { f = String(f || '').trim(); const v = /^var\(--([\w-]+)\)$/.exec(f); if (v) f = M.farbe(v[1]);
  let r = rgbCache.get(f); if (r) return r;
  let m = /^#([0-9a-f]{3})$/i.exec(f); if (m) r = [...m[1]].map(h => parseInt(h + h, 16));
  else if ((m = /^#([0-9a-f]{6})/i.exec(f))) r = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  else if ((m = /^rgba?\(([^)]+)\)/i.exec(f))) r = m[1].split(/[ ,\/]+/).slice(0, 3).map(Number);
  else r = [128, 128, 128];
  if (rgbCache.size > 200) rgbCache.clear(); rgbCache.set(f, r); return r; };
M.alpha = (f, a) => { const [r, g, b] = M.rgb(f); return `rgba(${r},${g},${b},${a})`; };
M.mischen = (f1, f2, t) => { const a = M.rgb(f1), b = M.rgb(f2); return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`; };
const FACH_KURZ = { phy: 'physik', che: 'chemie', bio: 'biologie', tec: 'technik', sic: 'sicherheit' };
// Fachfarbe als fertige Farbe für Canvas: M.fach() = Fach des laufenden Versuchs, M.fach('bio') / M.fach('biologie'), Farben werden durchgereicht
M.fach = f => { if (f && /^(#|rgb|hsl)/i.test(f)) return f; if (f && /^var\(/.test(f)) return M.farbe(/^var\(--([\w-]+)\)$/.exec(f)[1]);
  if (f && !FACH_KURZ[f] && !L.FAECHER[f]) return M.farbe(f) || f; /* CSS-Variable wie 'text', 'warn', 'gut' oder Farbname */
  const k = FACH_KURZ[f] || f || L.aktivFach || (L.aktiv && L.aktiv.def && L.aktiv.def.fach), F = L.FAECHER[k];
  return F ? M.fach(F.farbe) : M.farbe('acc'); };
// Bedeutungsfarben (überall gleich, Leitfaden 5c)
M.KRAFT = { gewicht: '#dc2626', zug: '#2563eb', normal: '#16a34a', reibung: '#f59e0b' };
M.BEDEUTUNG = { plus: '#dc2626', minus: '#2563eb', waerme: '#ea580c', kaelte: '#38bdf8', o2reich: '#dc2626', o2arm: '#2563eb' };

// --- Schrift: eine Familie, feste Leiter ---
M.SCHRIFT = '"Segoe UI", system-ui, sans-serif';
M.MONO = 'Consolas, "Cascadia Mono", monospace';
M.font = (px, gew = 400, fam = M.SCHRIFT) => `${gew} ${Math.round(px * 10) / 10}px ${fam}`;
M.skala = (W, H) => L.clamp(Math.min(W / 1250, H / 770), .85, 1.4);
M.LEITER = { status: [15, 700, 'text'], hinweis: [13, 400, 'muted'], titel: [17, 700, 'text'], text: [15, 400, 'text'], erklaerung: [15, 400, 'muted'],
  schild: [14, 600, 'text'], leicht: [13, 600, 'text'], achse: [12, 400, 'muted'], zahl: [28, 700, 'fach'] };
const stufeVon = s => M.LEITER[s] || M.LEITER.text;
/* Am großen Bildschirm (Smartboard, 1920 px) wächst die Leiter mit: bis 1280 px Faktor 1, ab 1920 px Faktor 1,2 */
M.schriftFaktor = () => L.clamp(1 + ((typeof innerWidth === "number" ? innerWidth : 1280) - 1280) / 640 * .2, 1, 1.2);
M.schrift = (stufe = "text", k = 1) => { const [px, gew] = stufeVon(stufe); return M.font(px * k * M.schriftFaktor(), gew); };
M.schriftFarbe = (stufe = 'text') => { const f = stufeVon(stufe)[2]; return f === 'fach' ? M.fach() : M.farbe(f); };
const haloFarbe = () => (L.dunkel() ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.9)');
// Text in einer Stufe der Leiter: M.text(c, 'U = 4,5 V', x, y, { stufe: 'status', al: 'left', bl: 'alphabetic', farbe, halo, k })
M.text = (c, s, x, y, o = {}) => { const st = o.stufe || 'text'; c.font = M.schrift(st, o.k || 1); c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic';
  if (o.halo) { c.lineJoin = 'round'; c.strokeStyle = haloFarbe(); c.lineWidth = 4 * (o.k || 1); c.strokeText(s, x, y); }
  c.fillStyle = o.farbe ? M.fach(o.farbe) : M.schriftFarbe(st); c.fillText(s, x, y); return c.measureText(s).width; };
// Statuszeile oben links: Zeile 1 = Messwert/Zustand (15/700), Zeile 2 = Hinweis (13/400 muted)
M.status = (c, z1, z2, o = {}) => { const k = o.k || 1, x = o.x == null ? 14 : o.x, y = o.y == null ? 24 * k : o.y;
  c.save(); if (z1) M.text(c, z1, x, y, { stufe: 'status', k, halo: true, farbe: o.farbe }); if (z2) M.text(c, z2, x, y + 19 * k, { stufe: 'hinweis', k, halo: true }); c.restore(); };

// --- Zeilenumbruch (ein gemeinsamer Helfer) ---
// M.zeilen: Text in Zeilen für die Breite b (nutzt c.font); '\n' erzwingt einen Umbruch
M.zeilen = (c, text, b) => { const aus = []; for (const abs of String(text == null ? '' : text).split('\n')) { let z = '';
  for (const w of abs.split(' ')) { const p = z ? z + ' ' + w : w; if (z && c.measureText(p).width > b) { aus.push(z); z = w; } else z = p; } aus.push(z); } return aus; };
// M.umbruch: schreibt umbrochen ab Grundlinie y (aktuelle Schrift, Farbe, Ausrichtung) und liefert die y-Grundlinie NACH der letzten Zeile
M.umbruch = (c, text, x, y, b, lh, nurZaehlen) => { const z = M.zeilen(c, text, b); if (!nurZaehlen) z.forEach((s, i) => c.fillText(s, x, y + i * lh)); return y + z.length * lh; };

// --- Hilfen für Bühnengröße (für das Klemmen an den Rand) ---
const buehne = (c, o) => { if (o && o.W) return [0, 0, o.W, o.H]; const t = c.getTransform ? c.getTransform() : { a: 1, d: 1, e: 0, f: 0 }, a = t.a || 1, d = t.d || 1;
  return [-t.e / a, -t.f / d, (c.canvas.width - t.e) / a, (c.canvas.height - t.f) / d]; };
const pixel = c => (c.getTransform ? Math.abs(c.getTransform().a) : 1) || 1;
// Zwischenspeicher für vorgezeichnete Hintergründe
const bildCache = new Map();
const gecacht = (c, key, W, H, malen) => { const d = pixel(c), k2 = key + '|' + d; let b = bildCache.get(k2);
  if (!b) { b = document.createElement('canvas'); b.width = Math.max(1, Math.round(W * d)); b.height = Math.max(1, Math.round(H * d)); const k = b.getContext('2d'); k.scale(d, d); malen(k);
    if (bildCache.size > 24) bildCache.delete(bildCache.keys().next().value); bildCache.set(k2, b); }
  return b; };

// --- T3 Schemafläche: ruhiger Schiefer-Verlauf, optional 24-px-Raster, Licht oben links (auf Wunsch im Hauch der Fachfarbe) ---
// M.schemaFlaeche(c, W, H, { raster: false, ton: null | 'phy' | 'che' | 'bio' | 'tec' | 'sic' | true (= Fach des Versuchs), x: 0, y: 0, weite: 24 })
M.schemaFlaeche = (c, W, H, o = {}) => { const dk = L.dunkel(), ton = o.ton ? M.fach(o.ton === true ? undefined : o.ton) : '', weite = o.weite || 24;
  const bild = gecacht(c, ['schema', Math.round(W), Math.round(H), dk, !!o.raster, ton, weite].join('|'), W, H, k => {
    const g = k.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dk ? '#1a2230' : '#f1f4f7'); g.addColorStop(1, dk ? '#111720' : '#dfe5eb'); k.fillStyle = g; k.fillRect(0, 0, W, H);
    if (o.raster) { k.strokeStyle = dk ? 'rgba(148,163,184,.05)' : 'rgba(71,85,105,.06)'; k.lineWidth = 1; k.beginPath(); for (let x = 0; x < W; x += weite) { k.moveTo(x + .5, 0); k.lineTo(x + .5, H); } for (let y = 0; y < H; y += weite) { k.moveTo(0, y + .5); k.lineTo(W, y + .5); } k.stroke(); }
    const R = Math.max(W, H) * .75, licht = f => { const r = k.createRadialGradient(W * .38, H * .38, 40, W * .38, H * .38, R); r.addColorStop(0, f); r.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = r; k.fillRect(0, 0, W, H); };
    licht(dk ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.55)'); if (ton) licht(M.alpha(ton, .06)); });
  c.drawImage(bild, o.x || 0, o.y || 0, W, H); };

// --- T2 Aufbauplatte (Draufsicht): matte Kunstharzplatte mit Körnung; art 'glatt' | 'loch' (Lochblech) | 'nut' (Profilplatte mit Nuten) ---
// M.platte(c, W, H, 'glatt', { x: 0, y: 0, kante: false (Alu-Kantenprofil oben), weite: 20 (Loch-/Nutabstand) })
M.platte = (c, W, H, art = 'glatt', o = {}) => { const dk = L.dunkel(), weite = o.weite || (art === 'nut' ? 40 : 20);
  const bild = gecacht(c, ['platte', Math.round(W), Math.round(H), dk, art, !!o.kante, weite].join('|'), W, H, k => {
    const g = k.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dk ? '#262d38' : '#e3e7ec'); g.addColorStop(1, dk ? '#1c222b' : '#d3d9e0'); k.fillStyle = g; k.fillRect(0, 0, W, H);
    const lg = k.createRadialGradient(W * .28, H * .18, 10, W * .28, H * .18, Math.max(W, H) * .85); lg.addColorStop(0, dk ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.45)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = lg; k.fillRect(0, 0, W, H);
    const z = zufall(4711); for (let i = 0; i < W * H / 90; i++) { const x = z() * W, y = z() * H, a = z(); k.fillStyle = a < .5 ? `rgba(0,0,0,${(dk ? .10 : .05) * (1 - a)})` : `rgba(255,255,255,${(dk ? .05 : .16) * a})`; k.fillRect(x, y, 1.2, 1.2); }
    if (art === 'loch') { const r = Math.max(1.6, weite * .11); for (let y = weite / 2; y < H; y += weite) for (let x = weite / 2; x < W; x += weite) {
      k.fillStyle = dk ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.7)'; k.beginPath(); k.arc(x + .6, y + .8, r, 0, 7); k.fill();
      k.fillStyle = dk ? 'rgba(0,0,0,.55)' : 'rgba(30,41,59,.32)'; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); } }
    if (art === 'nut') for (let y = weite / 2; y < H; y += weite) { k.fillStyle = dk ? 'rgba(0,0,0,.38)' : 'rgba(30,41,59,.16)'; k.fillRect(0, y - 3, W, 6);
      k.fillStyle = dk ? 'rgba(0,0,0,.5)' : 'rgba(30,41,59,.22)'; k.fillRect(0, y - 1, W, 2); k.fillStyle = dk ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.7)'; k.fillRect(0, y + 3, W, 1); }
    const vg = k.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dk ? 'rgba(0,0,0,.35)' : 'rgba(40,50,60,.14)'); k.fillStyle = vg; k.fillRect(0, 0, W, H);
    if (o.kante) { const ag = k.createLinearGradient(0, 0, 0, 9); ag.addColorStop(0, dk ? '#c9d0d8' : '#f4f6f8'); ag.addColorStop(.45, '#9aa3ad'); ag.addColorStop(1, '#5d6670'); k.fillStyle = ag; k.fillRect(0, 0, W, 9); k.fillStyle = dk ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.14)'; k.fillRect(0, 9, W, 2); } });
  c.drawImage(bild, o.x || 0, o.y || 0, W, H); };

// --- T4 Landschaft: Himmel (hell = Tag, dunkel = Abenddämmerung, 'nacht' nur wenn nötig), Hügel, Boden ---
const HIMMEL = { tag: ['#4f8fd0', '#93c0e9', '#d8eaf7'], daemmerung: ['#173153', '#2c4f78', '#557aa1'], nacht: ['#030814', '#0b1730', '#1b2b4a'] };
const himmelArt = zeit => (zeit === 'nacht' ? 'nacht' : zeit === 'daemmerung' || L.dunkel() ? 'daemmerung' : 'tag');
// M.himmel(c, x, y, w, h, { zeit: 'tag' | 'nacht' | 'daemmerung', t }) – t (Sekunden) lässt Sterne funkeln
M.himmel = (c, x, y, w, h, o = {}) => { const art = himmelArt(o.zeit), f = HIMMEL[art], g = c.createLinearGradient(0, y, 0, y + h); f.forEach((s, i) => g.addColorStop(i / (f.length - 1), s)); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (art === 'nacht') { const z = zufall(5); for (let i = 0; i < w * h / 5000; i++) { const a = .3 + .5 * (o.t == null ? .6 : Math.abs(Math.sin(o.t * .7 + i))); c.fillStyle = `rgba(255,255,255,${(a * z()).toFixed(3)})`; c.fillRect(x + z() * w, y + z() * h * .75, 1.6, 1.6); } } };
M.sonne = (c, x, y, r) => { let g = c.createRadialGradient(x, y, r * .6, x, y, r * 4.2); g.addColorStop(0, 'rgba(255,244,200,.55)'); g.addColorStop(.5, 'rgba(255,230,160,.18)'); g.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 4.2, 0, 7); c.fill();
  g = c.createRadialGradient(x - r * .2, y - r * .2, r * .1, x, y, r); g.addColorStop(0, '#fffbea'); g.addColorStop(.5, '#fde68a'); g.addColorStop(1, '#fbbf24'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
M.mond = (c, x, y, r) => { let g = c.createRadialGradient(x, y, r, x, y, r * 3.5); g.addColorStop(0, 'rgba(220,230,255,.25)'); g.addColorStop(1, 'rgba(220,230,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.5, 0, 7); c.fill();
  g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, '#fefce8'); g.addColorStop(.5, '#e5e7eb'); g.addColorStop(1, '#a8aeb8'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = 'rgba(120,125,140,.35)'; [[.3, -.2, .22], [-.25, .3, .16], [.1, .45, .1]].forEach(([a, b, q]) => { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); }); };
// Haufenwolke mit flacher Unterseite; s = Größe (1 ≈ 120 px breit); o.a = Deckkraft, o.grau = 0…1 (Regenwolke)
M.wolke = (c, x, y, s = 1, o = {}) => { const dk = L.dunkel(), gr = o.grau || 0, hell = M.mischen(dk ? '#dfe7f1' : '#ffffff', '#6b7480', gr * .7), tief = M.mischen(dk ? '#8c9bb0' : '#c9d5e2', '#4b5563', gr * .7);
  c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; const b = [[-42, 0, 24], [-14, -16, 30], [20, -10, 26], [44, 2, 20], [0, 4, 26]];
  const g = c.createLinearGradient(0, y - 46 * s, 0, y + 22 * s); g.addColorStop(0, hell); g.addColorStop(1, tief); c.fillStyle = g;
  c.beginPath(); b.forEach(([dx, dy, r]) => { c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); }); c.fill();
  c.fillRect(x - 46 * s, y, 92 * s, 20 * s); c.restore(); };
// M.landschaft(c, W, H, { horizont: .72, boden: 'wiese' | 'acker' | 'schnitt' | 'wasser', zeit: 'tag' | 'nacht' | 'daemmerung', huegel: true, x: 0, y: 0 })
// Liefert die Höhe der Horizontlinie (Bodenoberkante) in Bühnenkoordinaten.
M.landschaft = (c, W, H, o = {}) => { const dk = L.dunkel(), art = himmelArt(o.zeit), boden = o.boden || 'wiese', gy = Math.round(H * (o.horizont || .72)), huegel = o.huegel !== false;
  const bild = gecacht(c, ['land', Math.round(W), Math.round(H), dk, art, boden, gy, huegel].join('|'), W, H, k => {
    M.himmel(k, 0, 0, W, gy + 2, { zeit: art });
    const nacht = art === 'nacht', dk = art !== 'tag'; /* Hügel und Boden passen zur Tageszeit des Himmels (Dämmerung auch im hellen Design dunkler) */
    if (huegel) { const hz = (seed, hoch, farbe) => { const z = zufall(seed), a = z() * 6, b = z() * 6; k.beginPath(); k.moveTo(0, gy + 1); for (let x = 0; x <= W + 8; x += 8) k.lineTo(x, gy - hoch * (.55 + .25 * Math.sin(x * .006 + a) + .2 * Math.sin(x * .017 + b))); k.lineTo(W, gy + 1); k.closePath(); k.fillStyle = farbe; k.fill(); };
      hz(11, H * .09, nacht ? '#14202f' : dk ? '#34506b' : '#9fb7c9'); hz(23, H * .05, nacht ? '#132016' : dk ? '#2a4631' : '#7fae68'); }
    const z = zufall(gy * 7 + 3), bh = H - gy, verlauf = (f0, f1, y0 = gy, h0 = bh) => { const g = k.createLinearGradient(0, y0, 0, y0 + h0); g.addColorStop(0, f0); g.addColorStop(1, f1); return g; };
    const gras = (y0, h0) => { for (let i = 0; i < W * h0 / 90; i++) { const x = z() * W, y = y0 + z() * h0; k.strokeStyle = z() < .5 ? 'rgba(20,50,10,.28)' : (nacht ? 'rgba(160,200,140,.08)' : 'rgba(210,240,170,.2)'); k.lineWidth = 1; k.beginPath(); k.moveTo(x, y); k.lineTo(x + (z() - .5) * 3, y - 3 - z() * 3); k.stroke(); } };
    const wieseF = nacht ? ['#1d3020', '#132016'] : dk ? ['#2f5a2c', '#1f3d1f'] : ['#6aa84f', '#4e8a3a'];
    if (boden === 'wasser') { k.fillStyle = verlauf(...(nacht ? ['#0c1a2c', '#060e18'] : dk ? ['#1d3d5c', '#0f2236'] : ['#5b9bd0', '#2a6496'])); k.fillRect(0, gy, W, bh);
      k.strokeStyle = dk || nacht ? 'rgba(186,214,240,.14)' : 'rgba(255,255,255,.35)'; k.lineWidth = 1.2; for (let i = 0; i < W * bh / 2500; i++) { const x = z() * W, y = gy + 4 + z() * (bh - 4), l = 10 + z() * 26 * (y - gy) / bh; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + l / 2, y - 2, x + l, y); k.stroke(); } }
    else if (boden === 'schnitt') { const gs = Math.min(14, bh * .12); k.fillStyle = verlauf(...wieseF, gy, gs); k.fillRect(0, gy, W, gs); gras(gy, gs);
      const oben = gy + gs, mu = bh - gs; k.fillStyle = dk ? verlauf('#3b2e22', '#4a3a2a', oben, mu * .45) : verlauf('#5e4630', '#8b6c4c', oben, mu * .45); k.fillRect(0, oben, W, mu * .45);
      k.fillStyle = verlauf(...(dk ? ['#4a3a2a', '#2d241b'] : ['#9a7b58', '#6f5539']), oben + mu * .45, mu * .55); k.fillRect(0, oben + mu * .45, W, mu * .55);
      for (let i = 0; i < W * mu / 60; i++) { k.fillStyle = z() < .5 ? 'rgba(40,25,12,.3)' : 'rgba(255,235,205,.13)'; k.fillRect(z() * W, oben + z() * mu, 2, 1.5); }
      for (let i = 0; i < W * mu / 4000; i++) { const x = z() * W, y = oben + mu * (.35 + z() * .6), r = 2 + z() * 4; k.fillStyle = dk ? '#5d5a55' : '#a8a29e'; k.beginPath(); k.ellipse(x, y, r * 1.3, r, z() * 3, 0, 7); k.fill(); } }
    else if (boden === 'acker') { k.fillStyle = verlauf(...(nacht ? ['#241c14', '#140f0a'] : dk ? ['#4a3a2a', '#2d241b'] : ['#8b6c4c', '#634b33'])); k.fillRect(0, gy, W, bh);
      for (let y = gy + 4, s = 4; y < H; y += s, s *= 1.12) { k.fillStyle = dk || nacht ? 'rgba(0,0,0,.22)' : 'rgba(60,40,20,.22)'; k.fillRect(0, y, W, Math.max(1, s * .35)); k.fillStyle = 'rgba(255,235,205,.06)'; k.fillRect(0, y + s * .4, W, 1); } }
    else { k.fillStyle = verlauf(...wieseF); k.fillRect(0, gy, W, bh); gras(gy, bh); }
    k.fillStyle = 'rgba(0,0,0,.12)'; k.fillRect(0, gy, W, 1.5); });
  c.drawImage(bild, o.x || 0, o.y || 0, W, H); return (o.y || 0) + gy; };

// --- Schild (Pille) ---
// M.schild(c, text, x, y, { al: 'left' | 'center' | 'right', farbe, aktiv, fach, k: 1, px: 14, klemmen: true }) – (x | y): y = senkrechte Mitte,
// x je nach al linke Kante / Mitte / rechte Kante. Liefert { x, y, w, h } (für Tippflächen). '\n' = mehrzeilig.
const schildMass = (c, text, x, y, o) => { const k = o.k || 1, px = (o.px || 14) * k, zl = String(text).split('\n'), lh = px * 1.3; c.font = M.font(px, 600);
  const w = Math.ceil(Math.max(...zl.map(s => c.measureText(s).width))) + 16 * k, h = 24 * k + (zl.length - 1) * lh, al = o.al || 'left';
  let x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x, y0 = y - h / 2;
  if (o.klemmen !== false) { const [bx0, by0, bx1, by1] = buehne(c, o); x0 = L.clamp(x0, bx0 + 4, Math.max(bx0 + 4, bx1 - w - 4)); y0 = L.clamp(y0, by0 + 4, Math.max(by0 + 4, by1 - h - 4)); }
  return { x: x0, y: y0, w, h, zl, px, lh, k }; };
const schildMalen = (c, b, o) => { const dk = L.dunkel(), akt = !!o.aktiv, f = o.farbe ? M.fach(o.farbe) : null, fa = akt ? (f || M.fach(o.fach)) : null;
  c.save(); L.rr(c, b.x, b.y, b.w, b.h, Math.min(b.h / 2, 12 * b.k));
  c.fillStyle = akt ? (dk ? M.mischen(fa, '#000', .35) : fa) : (dk ? 'rgba(30,41,59,.92)' : 'rgba(255,255,255,.94)'); c.fill();
  if (akt) { c.strokeStyle = dk ? fa : M.mischen(fa, '#000', .25); c.lineWidth = 1.5; } else if (f) { c.strokeStyle = f; c.lineWidth = 2; } else { c.strokeStyle = dk ? 'rgba(148,163,184,.45)' : 'rgba(100,116,139,.40)'; c.lineWidth = 1; }
  c.stroke(); c.font = M.font(b.px, 600); c.fillStyle = akt ? '#fff' : M.farbe('text'); c.textAlign = 'center'; c.textBaseline = 'middle';
  const y1 = b.y + b.h / 2 - (b.zl.length - 1) * b.lh / 2 + .5; b.zl.forEach((s, i) => c.fillText(s, b.x + b.w / 2, y1 + i * b.lh)); c.restore(); };
M.schild = (c, text, x, y, o = {}) => { const b = schildMass(c, text, x, y, o); schildMalen(c, b, o); return { x: b.x, y: b.y, w: b.w, h: b.h }; };

// --- Beschriftung mit Leitlinie und Ankerpunkt ---
// M.beschriftung(c, text, ax, ay, lx, ly, { al, farbe, aktiv, leicht, k }) – (ax | ay) = Punkt am Objekt, (lx | ly) = Schildposition wie bei M.schild.
// leicht: true → kein Kasten, Text 13 px mit Halo (für dichte Listen). Liefert { x, y, w, h } des Schilds.
M.beschriftung = (c, text, ax, ay, lx, ly, o = {}) => { const dk = L.dunkel(), k = o.k || 1, akt = !!o.aktiv, f = o.farbe ? M.fach(o.farbe) : null;
  let b; if (o.leicht) { const zl = String(text).split('\n'), px = 13 * k, lh = px * 1.25; c.font = M.font(px, 600); const w = Math.max(...zl.map(s => c.measureText(s).width)), h = px + (zl.length - 1) * lh, al = o.al || 'left';
    b = { x: al === 'center' ? lx - w / 2 : al === 'right' ? lx - w : lx, y: ly - h / 2, w, h, zl, px, lh }; }
  else b = schildMass(c, text, lx, ly, o);
  const lf = akt ? (f || M.fach()) : f || (dk ? 'rgba(203,213,225,.7)' : 'rgba(51,65,85,.6)'), pad = o.leicht ? 4 * k : 0;
  const ex = L.clamp(ax, b.x - pad, b.x + b.w + pad), ey = L.clamp(ay, b.y, b.y + b.h);
  c.save(); if (Math.hypot(ex - ax, ey - ay) > 2) { c.strokeStyle = lf; c.lineWidth = (akt ? 1.8 : 1.2) * k; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex, ey); c.stroke(); }
  c.fillStyle = lf; c.beginPath(); c.arc(ax, ay, 3 * k, 0, 7); c.fill(); c.strokeStyle = dk ? 'rgba(15,20,28,.9)' : 'rgba(255,255,255,.95)'; c.lineWidth = 1; c.stroke(); c.restore();
  if (o.leicht) { c.save(); c.font = M.font(b.px, 600); c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    b.zl.forEach((s, i) => { const yy = b.y + b.px / 2 + i * b.lh, xx = o.al === 'right' ? b.x + b.w - c.measureText(s).width : o.al === 'center' ? b.x + (b.w - c.measureText(s).width) / 2 : b.x;
      c.strokeStyle = haloFarbe(); c.lineWidth = 4 * k; c.strokeText(s, xx, yy); c.fillStyle = akt ? (f || M.fach()) : M.farbe('text'); c.fillText(s, xx, yy); }); c.restore(); }
  else schildMalen(c, b, o);
  return { x: b.x, y: b.y, w: b.w, h: b.h }; };
// Mehrere Beschriftungen links/rechts eines Objekts, automatisch ohne Überlappung gestapelt.
// liste: [{ text, x, y (Ankerpunkt), seite: 'links' | 'rechts', aktiv, farbe }], o: { links: x-Kante links, rechts: x-Kante rechts, oben, unten, abstand: 30, leicht, k }
// Liefert die Liste mit .box (Tippfläche) an jedem Eintrag.
M.beschriftungen = (c, liste, o = {}) => { const k = o.k || 1, ab = (o.abstand || (o.leicht ? 22 : 30)) * k, [, by0, , by1] = buehne(c, o), oben = o.oben == null ? by0 + 16 * k : o.oben, unten = o.unten == null ? by1 - 16 * k : o.unten;
  for (const seite of ['links', 'rechts']) { const t = liste.filter(e => (e.seite || 'rechts') === seite).sort((a, b) => a.y - b.y); let y = -1e9;
    t.forEach(e => { e._ly = Math.max(e.y, y + ab, oben); y = e._ly; });
    for (let i = t.length - 1, nx = unten + ab; i >= 0; i--) { t[i]._ly = Math.min(t[i]._ly, nx - ab); nx = t[i]._ly; }
    t.forEach(e => { e.box = M.beschriftung(c, e.text, e.x, e.y, seite === 'links' ? o.links : o.rechts, e._ly, { al: seite === 'links' ? 'right' : 'left', aktiv: e.aktiv, farbe: e.farbe, leicht: o.leicht, k }); }); }
  return liste; };
// Nummernmarke: Kreis r = 11 in Fachfarbe, weiße Ziffer, weißer Rand
M.nummer = (c, n, x, y, o = {}) => { const k = o.k || 1, r = (o.r || 11) * k, f = M.fach(o.farbe); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7);
  c.fillStyle = L.dunkel() ? M.mischen(f, '#000', .3) : f; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = (o.aktiv ? 2.5 : 1.5) * k; c.stroke();
  c.fillStyle = '#fff'; c.font = M.font(12 * k * (r / (11 * k)), 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), x, y + .5); c.restore(); return { x: x - r, y: y - r, w: 2 * r, h: 2 * r }; };

// --- Karte (Infokasten) ---
// M.karte(c, x, y, w, h, { titel, text, farbe (Streifen/Akzent, Standard Fachfarbe), streifen, aktiv, ueberBild, textFarbe: 'muted', titelFarbe, rand, fuellung, k, r })
// h = null → Höhe aus Titel + Text. Liefert { x, y, w, h, ix, iy, ib }: ix/ib = Innenrand links/Innenbreite, iy = Grundlinie unter dem Text (für weitere Zeilen).
const kartenSchatten = c => { const dk = L.dunkel(); c.shadowColor = dk ? 'rgba(0,0,0,.40)' : 'rgba(20,30,50,.14)'; c.shadowBlur = 16; c.shadowOffsetY = 4; };
M.karte = (c, x, y, w, h, o = {}) => { const k = o.k || 1, st = o.streifen !== false && (o.streifen || o.farbe || o.aktiv), f = M.fach(o.farbe), pad = 14 * k, ix = x + pad + (st ? 12 * k : 0), ib = w - (ix - x) - pad;
  let hh = h; c.save();
  const tz = o.titel ? (c.font = M.schrift('titel', k), M.zeilen(c, o.titel, ib)) : [], xz = o.text ? (c.font = M.schrift('text', k), M.zeilen(c, o.text, ib)) : [];
  const yT = y + pad + 13 * k, yX = yT + (tz.length ? (tz.length - 1) * 22 * k + 24 * k : 2 * k);
  if (hh == null) hh = (xz.length ? yX + (xz.length - 1) * 20 * k : yT + (tz.length - 1) * 22 * k) - y + pad + 4 * k;
  const r = o.r || (hh < 120 ? 10 : 12);
  kartenSchatten(c); L.rr(c, x, y, w, hh, r); c.fillStyle = o.fuellung ? M.fach(o.fuellung) : o.ueberBild ? M.alpha(M.farbe('surface'), .96) : M.farbe('surface'); c.fill(); c.restore();
  c.save(); L.rr(c, x, y, w, hh, r); if (o.aktiv || o.rand) { c.strokeStyle = o.rand ? M.fach(o.rand) : f; c.lineWidth = 2; } else { c.strokeStyle = M.farbe('line'); c.lineWidth = 1; } c.stroke();
  if (st) { c.fillStyle = f; L.rr(c, x + 6 * k, y + 6 * k, 6 * k, hh - 12 * k, 3 * k); c.fill(); }
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (tz.length) { c.font = M.schrift('titel', k); c.fillStyle = o.titelFarbe ? M.fach(o.titelFarbe) : (!st && o.farbe ? f : M.farbe('text')); tz.forEach((s, i) => c.fillText(s, ix, yT + i * 22 * k)); }
  let iy = tz.length ? yT + tz.length * 22 * k : yT - 13 * k;
  if (xz.length) { c.font = M.schrift('text', k); c.fillStyle = M.farbe(o.textFarbe || 'muted'); xz.forEach((s, i) => c.fillText(s, ix, yX + i * 20 * k)); iy = yX + xz.length * 20 * k; }
  c.restore(); return { x, y, w, h: hh, ix, iy, ib }; };
// Bildfeld: Karte mit Radius 12, Inhalt fn() wird darin geclippt. o.titel → kleines Schild oben links im Bild
M.bildfeld = (c, x, y, w, h, fn, o = {}) => { const r = o.r || 12; c.save(); kartenSchatten(c); L.rr(c, x, y, w, h, r); c.fillStyle = M.farbe('surface'); c.fill(); c.restore();
  c.save(); L.rr(c, x, y, w, h, r); c.clip(); fn && fn(); c.restore();
  c.save(); L.rr(c, x, y, w, h, r); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke(); c.restore();
  if (o.titel) M.schild(c, o.titel, x + 10, y + 22, { k: o.k, klemmen: false }); return { x, y, w, h }; };
// Merke-Kasten wie .merke in labor.css
M.merke = (c, x, y, w, h, o = {}) => M.karte(c, x, y, w, h, Object.assign({ streifen: false, rand: 'acc', fuellung: 'acc-soft', textFarbe: 'text' }, o));

// --- Bühnen-Knopf und Markierung ---
// M.knopf(c, x, y, w, h, text, { aktiv, k }) – Füllung surface2, Radius 12, Mindestgröße 44 × 44. Liefert { x, y, w, h }.
M.knopf = (c, x, y, w, h, text, o = {}) => { const k = o.k || 1, dk = L.dunkel(), fa = M.fach(o.farbe); w = Math.max(w, 44 * k); h = Math.max(h, 44 * k); c.save();
  L.rr(c, x, y, w, h, 12 * k); c.fillStyle = o.aktiv ? (dk ? M.mischen(fa, '#000', .35) : fa) : M.farbe('surface2'); c.fill(); c.strokeStyle = o.aktiv ? fa : M.farbe('line'); c.lineWidth = o.aktiv ? 2 : 1; c.stroke();
  c.font = M.font(15 * k, 600); c.fillStyle = o.aktiv ? '#fff' : M.farbe('text'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x + w / 2, y + h / 2 + .5); c.restore(); return { x, y, w, h }; };
// „Hier tippen / ausgewählt“: gestrichelter Rahmen 2,5 px in Fachfarbe mit Leuchten
M.markiere = (c, x, y, w, h, o = {}) => { const f = M.fach(o.farbe); c.save(); c.shadowColor = f; c.shadowBlur = 12; L.rr(c, x - 3, y - 3, w + 6, h + 6, o.r || 8); c.strokeStyle = f; c.lineWidth = 2.5; c.setLineDash([7, 4]); c.stroke(); c.restore(); };
})();
