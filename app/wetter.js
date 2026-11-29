// Digitales Labor – Wetter und Wind: Luftdruck, Wind, Wolken, Golfstrom (Physik/Erdkunde, Wetter & Klima, Jg. 5–9). Eigene Umsetzung.
// Teil 1 Luftdruck und Wind: Hoch und Tief durch ungleiche Erwärmung, Wind weht vom Hoch zum Tief und wird durch die Erddrehung
// abgelenkt (Corioliskraft; Nordhalbkugel: nach rechts, um das Tief gegen den Uhrzeigersinn), Land-See-Wind, Dosenbarometer,
// Schalenkreuz-Anemometer, Windfahne, Beaufort-Skala (Stufen in km/h nach DWD, gerundet).
// Teil 2 Wolken und Niederschlag: aufsteigende Luft kühlt trocken um ≈ 1 °C je 100 m, in der Wolke um ≈ 0,6 °C je 100 m ab; der
// Taupunkt der aufsteigenden Luft sinkt um ≈ 0,2 °C je 100 m, daher Wolkenuntergrenze ≈ 125 m × (Temperatur − Taupunkt)
// (Faustregel, DWD-Wetterlexikon). Wolkengattungen nach dem Internationalen Wolkenatlas der WMO, Hagel ab 5 mm Durchmesser (DWD).
// Warm- und Kaltfront im Querschnitt, Wetterkarte mit Isobaren im Abstand von 5 hPa (Modellfeld, keine echte Wetterlage).
// Teil 3 Golfstrom: Oberflächenströmungen im Nordatlantik schematisch, Umwälzströmung (AMOC, thermohaline Zirkulation; Aussage zur
// Abschwächung nach IPCC AR6, 2021), Klimavergleich gleicher Breiten mit gerundeten Klimanormalwerten (Monatsmittel) nach Daten
// nationaler Wetterdienste (DWD, MET Norway, Environment Canada) – nur Richtwerte. Küstenlinien frei und vereinfacht gezeichnet.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const BW = 1250, BH = 770, BX = 10, BY = 10, BB = 862, BHH = 750, KX = 884, KB = 356;
let c = null, T = 0, ziele = [];
const dk = () => L.dunkel();
const zuf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const vl = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rgr = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rr = (x, y, w, hh, r) => L.rr(c, x, y, w, hh, r);
const pfad = p => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
const linie = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const rgb = (f, a = 1) => `rgba(${f[0]},${f[1]},${f[2]},${a})`;
const mische = (a, b, t) => a.map((q, i) => Math.round(q + (b[i] - q) * L.clamp(t, 0, 1)));
const fnt = (px, fett) => `${fett ? '700 ' : ''}${px}px "Segoe UI", system-ui, sans-serif`;
const txt = (s, x, y, o = {}) => { c.font = fnt(o.px || 14, o.fett); c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic';
  if (o.halo) { c.lineJoin = 'round'; c.strokeStyle = o.halo === 'w' ? 'rgba(255,255,255,.9)' : o.halo === 's' ? 'rgba(10,15,25,.82)' : dk() ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.strokeText(s, x, y); }
  c.fillStyle = o.farbe || L.farbe('text'); c.fillText(s, x, y); };
// Beschriftung mit Hinweislinie (zx, zy = Zielpunkt), mehrere Zeilen mit \n; hell = Text auf Bild (immer helle Schrift mit dunklem Rand)
const etikett = (s, x, y, zx, zy, o = {}) => { const al = o.al || 'left', zl = s.split('\n'), px = o.px || 13.5, lh = px * 1.2, aufBild = o.bild;
  if (zx != null && !aufBild) { M.beschriftung(c, s, zx, zy, x, y - .35 * 13 + (zl.length - 1) * 13 * 1.25 / 2, { leicht: true, al, farbe: o.farbe }); return; } /* Labor-Look: gemeinsame Beschriftung mit Leitlinie */
  const lf = aufBild ? 'rgba(255,255,255,.9)' : dk() ? 'rgba(226,232,240,.8)' : 'rgba(30,41,59,.72)';
  if (zx != null) { const sx = al === 'left' ? x - 3 : al === 'right' ? x + 3 : x, sy = al === 'center' ? (zy > y ? y + (zl.length - 1) * lh + 4 : y - px - 1) : y - px * .35;
    c.strokeStyle = aufBild ? 'rgba(10,15,25,.6)' : 'rgba(0,0,0,0)'; c.lineWidth = 3; linie(sx, sy, zx, zy); c.strokeStyle = lf; c.lineWidth = 1.2; linie(sx, sy, zx, zy); c.fillStyle = lf; c.beginPath(); c.arc(zx, zy, 2.4, 0, 7); c.fill(); }
  zl.forEach((s2, i) => txt(s2, x, y + i * lh, { px, al, halo: aufBild ? 's' : 1, fett: o.fett && i === 0, farbe: aufBild ? '#f8fafc' : o.farbe })); };
const umbruch = (s, x, y, bw, lh, o = {}) => { c.font = fnt(o.px || 15, o.fett); let zz = '', n = 0;
  for (const w of s.split(' ')) { const t2 = zz ? zz + ' ' + w : w; c.font = fnt(o.px || 15, o.fett); if (c.measureText(t2).width > bw && zz) { txt(zz, x, y + n * lh, o); n++; zz = w; } else zz = t2; }
  if (zz) { txt(zz, x, y + n * lh, o); n++; } return y + n * lh; };
/* Labor-Look: Karte, Bildfeld und neutrales Schild kommen aus den gemeinsamen Bausteinen (malen.js) */
const karte = (x, y, w, hh, titel) => { M.karte(c, x, y, w, hh, { titel, streifen: false }); };
const bildfeld = (x, y, w, hh, fn) => { M.bildfeld(c, x, y, w, hh, fn); };
const schild = (s, x, y, o = {}) => { const px0 = o.px || 14;
  if (!o.grund && !o.rand) return M.schild(c, s, x, y - (px0 + 12) / 2 + 4, { al: o.al === 'center' ? 'center' : 'left', px: px0, farbe: o.farbe }).w; /* y = Grundlinie wie bisher */
  c.font = fnt(o.px || 14, o.fett !== 0); const w = c.measureText(s).width + 18, hh = (o.px || 14) + 12;
  c.fillStyle = o.grund || (dk() ? 'rgba(15,23,42,.82)' : 'rgba(255,255,255,.88)'); rr(x - (o.al === 'center' ? w / 2 : 0), y - hh + 4, w, hh, 7); c.fill();
  c.strokeStyle = o.rand || (dk() ? 'rgba(148,163,184,.5)' : 'rgba(71,85,105,.35)'); c.lineWidth = 1; c.stroke();
  txt(s, x + (o.al === 'center' ? 0 : 9), y - 4, { px: o.px || 14, fett: o.fett !== 0, al: o.al === 'center' ? 'center' : 'left', farbe: o.farbe }); return w; };
// Tippziele: werden je Bild neu gesammelt
const ziel = (id, x, y, r) => ziele.push({ id, x, y, r });
const markiert = (x, y, r, an) => { if (!an) return; c.save(); c.strokeStyle = '#f59e0b'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -T * 20; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); };
const tippPunkt = (x, y, an) => { const p = 1 + Math.sin(T * 4) * .12; c.fillStyle = an ? 'rgba(245,158,11,.95)' : 'rgba(37,99,235,.85)'; c.beginPath(); c.arc(x, y, 9 * p, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); txt('i', x, y + 5, { px: 13, fett: 1, al: 'center', farbe: '#fff' }); };

// ---------- Pfeile und Strömungen ----------
const spitze = (x, y, w, gr, farbe) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = farbe; c.beginPath(); c.moveTo(gr, 0); c.lineTo(-gr * .75, -gr * .62); c.lineTo(-gr * .45, 0); c.lineTo(-gr * .75, gr * .62); c.closePath(); c.fill(); c.restore(); };
// glatte Linie durch Punkte [[x,y],…], mit Pfeilspitze am Ende
const glatt = pts => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); };
const bogen = (pts, farbe, b = 10, o = {}) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  glatt(pts); c.strokeStyle = o.rand || 'rgba(10,15,25,.35)'; c.lineWidth = b + 3; c.stroke();
  glatt(pts); c.strokeStyle = farbe; c.lineWidth = b; c.stroke();
  glatt(pts); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = Math.max(1, b * .28); c.stroke();
  const a = pts[pts.length - 2], e = pts[pts.length - 1], w = Math.atan2(e[1] - a[1], e[0] - a[0]);
  spitze(e[0] + Math.cos(w) * b * .6, e[1] + Math.sin(w) * b * .6, w, b * 1.6 + 6, farbe); c.restore(); };
const pfeil = (x0, y0, x1, y1, farbe, b = 4) => bogen([[x0, y0], [x1, y1]], farbe, b);
const LANG = new WeakMap();
const laengen = P => { let cum = LANG.get(P); if (cum) return cum; cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); LANG.set(P, cum); return cum; };
const aufPfad = (P, s) => { const cum = laengen(P), d = cum[cum.length - 1] * s; let i = 1; while (i < P.length - 1 && cum[i] < d) i++;
  const a = P[i - 1], b = P[i], t = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
// geglätteten Pfad als Punktliste (für Teilchen)
const glattPunkte = (pts, zu = false) => { const P = zu ? pts.concat([pts[0], pts[1]]) : pts, out = [];
  if (!zu) out.push(pts[0]);
  for (let i = 1; i < P.length - 1; i++) { const a = i === 1 && !zu ? P[0] : [(P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2], b = P[i], e = i === P.length - 2 && !zu ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
    for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * e[0], u * u * a[1] + 2 * u * t * b[1] + t * t * e[1]]); } }
  return out; };
const pfeilchen = (x, y, w, gr, farbe) => { c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(gr, 0); c.lineTo(-gr * .8, -gr * .62); c.lineTo(-gr * .35, 0); c.lineTo(-gr * .8, gr * .62); c.closePath();
  c.strokeStyle = 'rgba(10,15,25,.55)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = farbe; c.fill(); c.restore(); };
// Teilchen wandern entlang eines (geglätteten) Pfades; farbe(s) liefert die Farbe abhängig von der Stelle s (0…1)
const teilchen = (P, n, tempo, farbe, gr = 7, versatz = 0) => { const cum = laengen(P), lg = cum[cum.length - 1];
  for (let i = 0; i < n; i++) { const s = ((i / n + T * tempo / lg + versatz) % 1 + 1) % 1, [x, y, w] = aufPfad(P, s); pfeilchen(x, y, w, gr, typeof farbe === 'function' ? farbe(s, x, y) : farbe); } };

// ---------- Wolken mit Volumen (Bild wird zwischengespeichert) ----------
const WC = new Map(), WQ = 2, WR = 26;
const hexA = (hx, a) => { const n = parseInt(hx.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const puff = (k, x, y, r, f) => { const g = k.createRadialGradient(x - r * .32, y - r * .4, 0, x, y, r); g.addColorStop(0, f[0]); g.addColorStop(.5, f[1]); g.addColorStop(.86, f[2]); g.addColorStop(1, hexA(f[2], 0)); k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); };
// Ballenform (Wolke, Laubkrone): Umriss im Schattenton, darüber weichgezeichnete, nach oben links versetzte Lichtflächen
const BTMP = document.createElement('canvas');
const ballen = (k, ps, schatten, licht, bl) => { const cv = k.canvas; if (BTMP.width !== cv.width || BTMP.height !== cv.height) { BTMP.width = cv.width; BTMP.height = cv.height; }
  const t = BTMP.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, BTMP.width, BTMP.height); t.setTransform(k.getTransform());
  k.fillStyle = schatten; ps.forEach(p => { k.beginPath(); k.arc(p[0], p[1], p[2], 0, 7); k.fill(); });
  t.fillStyle = licht; ps.forEach(p => { t.beginPath(); t.arc(p[0] - p[2] * .2, p[1] - p[2] * .27, p[2] * .8, 0, 7); t.fill(); });
  const m = ps.reduce((s, p) => s + p[2], 0) / Math.max(1, ps.length) * k.getTransform().a;
  k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.filter = `blur(${(m * bl).toFixed(1)}px)`; k.drawImage(BTMP, 0, 0);
  k.filter = `blur(${(m * bl * .3).toFixed(1)}px)`; k.globalAlpha = .45; k.drawImage(BTMP, 0, 0); k.restore(); };
const wolkeBild = (art, w, hh, seed) => { w = Math.round(w); hh = Math.round(hh); const key = art + '|' + w + '|' + hh + '|' + seed + '|' + (dk() ? 1 : 0);
  let cv = WC.get(key); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = (w + 2 * WR) * WQ; cv.height = (hh + 2 * WR) * WQ; const k = cv.getContext('2d'); k.scale(WQ, WQ); k.translate(WR, WR);
  const r = zuf(seed * 7919 + 17), d = dk();
  const hellF = d ? ['#eef2f6', '#d9e0e8', '#b4bfcc'] : ['#ffffff', '#f3f6f9', '#d6dde6'], grauF = d ? ['#b9c2cd', '#949fad', '#5f6a79'] : ['#e4e8ee', '#c3cad4', '#8a95a4'], dunkF = d ? ['#8a94a2', '#636d7b', '#3a424e'] : ['#b5bcc6', '#8f98a5', '#5b6472'];
  const schatten = (k2, st) => { const g = k2.createLinearGradient(0, 0, 0, hh); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); k2.globalCompositeOperation = 'source-atop'; k2.fillStyle = g; k2.fillRect(-WR, -WR, w + 2 * WR, hh + 2 * WR);
    const g2 = k2.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.6, 'rgba(60,70,90,0)'); g2.addColorStop(1, 'rgba(50,60,80,.22)'); k2.fillStyle = g2; k2.fillRect(-WR, -WR, w + 2 * WR, hh + 2 * WR); k2.globalCompositeOperation = 'source-over'; };
  if (art === 'cumulus' || art === 'congestus') { const yb = hh * .94, cg = art === 'congestus', ps = [], kuppe = t => Math.pow(Math.max(0, 1 - Math.pow((t - .5) * 2.05, 2)), cg ? .3 : .6);
    for (let i = 0; i < (cg ? 46 : 30); i++) { const t = r(), dome = kuppe(t), top = yb - hh * .92 * dome, rad = Math.min(w * .5, hh) * (cg ? .2 : .3) * (.7 + r() * .5) * (.5 + .55 * dome); if (dome < .1) continue;
      ps.push([w * (.04 + .92 * t), top + rad * .92 + r() * Math.max(0, yb - rad * .4 - top - rad * .92), rad]); }
    for (let i = 0; i < (cg ? 16 : 10); i++) { const t = .12 + r() * .76, dome = kuppe(t), rad = Math.min(w * .5, hh) * .11 * (.7 + r() * .6); ps.push([w * (.04 + .92 * t), yb - hh * .92 * dome + rad * 1.05, rad]); }
    ballen(k, ps, d ? '#7f8a9a' : '#a9b3c1', d ? '#e8edf3' : '#ffffff', .3);
    /* weiche Schattenfugen zwischen den Ballen (Licht von oben links) */ k.globalCompositeOperation = 'source-atop'; if (!cg) ps.forEach(p => { const g = k.createRadialGradient(p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .75, p[0] - p[2] * .1, p[1] - p[2] * .1, p[2] * 1.05); g.addColorStop(0, 'rgba(90,105,128,0)'); g.addColorStop(.6, 'rgba(90,105,128,.10)'); g.addColorStop(1, 'rgba(90,105,128,0)'); k.fillStyle = g; k.beginPath(); k.arc(p[0], p[1], p[2] * 1.1, 0, 7); k.fill(); }); k.globalCompositeOperation = 'source-over';
    k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.moveTo(-WR, yb + 30); for (let x = -WR; x <= w + WR; x += 6) k.lineTo(x, yb + Math.sin(x * .08 + seed) * 1.5); k.lineTo(w + WR, hh + WR); k.lineTo(-WR, hh + WR); k.closePath(); k.fill(); k.globalCompositeOperation = 'source-over';
    schatten(k, ['rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(110,122,142,.12)', 'rgba(70,82,104,.5)']); }
  else if (art === 'cb') { /* Cumulonimbus: breiter Turm, oben flacher Amboss an der Tropopause (nach rechts ausgezogen), dunkle Basis */
    const yb = hh * .97, tx = w * .4, ps = [], prof = f => f < .78 ? w * (.3 - f * .07) : w * (.25 + (f - .78) / .22 * .27);
    for (let i = 0; i < 60; i++) { const x = tx - w * .26 + r() * (w * .97 - tx + w * .26), sp = 1 - Math.abs((x - tx) / (w * .6)), y = hh * (.05 + r() * (.06 + .1 * Math.max(0, sp))); ps.push([x, y, w * (.035 + r() * .03)]); }
    for (let i = 0; i < 150; i++) { const f = Math.pow(r(), .9) * .86, y = yb - f * hh * .93, hb = prof(f), off = f > .78 ? (f - .78) / .22 * w * .2 : 0, x = tx + off + (r() * 2 - 1) * hb * .85, rad = w * (f > .8 ? .045 : .075) * (.7 + r() * .6); ps.push([x, y, rad]); }
    ballen(k, ps, d ? '#6f7a8a' : '#9aa4b3', d ? '#e3e9f0' : '#ffffff', .35);
    k.globalCompositeOperation = 'destination-out'; k.fillRect(-WR, -WR, w + 2 * WR, hh * .035 + WR); k.fillRect(-WR, yb, w + 2 * WR, WR + 10); k.globalCompositeOperation = 'source-over';
    schatten(k, ['rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(80,90,110,.18)', 'rgba(50,58,74,.5)', 'rgba(28,33,44,.8)']); }
  else if (art === 'stratus' || art === 'nimbo' || art === 'alto') { /* Schichtwolke: geschlossene, weich begrenzte Decke mit leichter Struktur */
    const fo = art === 'nimbo' ? (d ? ['#7c8694', '#4b5461', '#2c333d'] : ['#a7afba', '#7b8592', '#4e5763']) : art === 'alto' ? (d ? ['#c9d2dc', '#a8b3c0', '#7e8a99'] : ['#eef2f6', '#d3dae3', '#aab4c1']) : (d ? ['#a3adb9', '#7f8995', '#5a6370'] : ['#d5dbe2', '#b3bbc6', '#8a94a1']);
    k.save(); k.filter = `blur(${Math.max(2, hh * .08).toFixed(1)}px)`; k.beginPath(); k.moveTo(w * .02, hh * .5);
    for (let x = 0; x <= w; x += w / 24) k.lineTo(x, hh * (.18 + .1 * Math.sin(x * .05 + seed) + .06 * r()));
    for (let x = w; x >= 0; x -= w / 24) k.lineTo(x, hh * (.86 + .06 * Math.sin(x * .07 + seed * 2) + .04 * r()));
    k.closePath(); const g = k.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, fo[0]); g.addColorStop(.5, fo[1]); g.addColorStop(1, fo[2]); k.fillStyle = g; k.fill(); k.restore();
    k.globalCompositeOperation = 'source-atop'; k.save(); k.filter = 'blur(3px)'; for (let i = 0; i < w / 8; i++) { k.fillStyle = r() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(40,48,60,.12)'; k.beginPath(); k.ellipse(r() * w, hh * (.25 + r() * .55), w * (.04 + r() * .06), hh * (.06 + r() * .08), 0, 0, 7); k.fill(); } k.restore();
    k.globalCompositeOperation = 'destination-in'; const gr = k.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.07, 'rgba(0,0,0,1)'); gr.addColorStop(.93, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = gr; k.fillRect(-WR, -WR, w + 2 * WR, hh + 2 * WR); k.globalCompositeOperation = 'source-over'; }
  else if (art === 'cirrus' || art === 'cirrostratus') { k.lineCap = 'round'; /* feine Eisfasern: lange, gebogene Schleier mit Haken (Cirrus uncinus), weich gezeichnet */
    if (art === 'cirrostratus') { k.save(); k.filter = 'blur(6px)'; const g = k.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, d ? 'rgba(210,220,232,.35)' : 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(w * .03, hh * .1, w * .94, hh * .8); k.restore(); }
    const gruppen = art === 'cirrus' ? 4 : 3;
    for (let gI = 0; gI < gruppen; gI++) { const gx = w * (.05 + r() * .55), gy = hh * (.3 + r() * .45), lg = w * (.25 + r() * .2), hk = hh * (.25 + r() * .3);
      for (let i = 0; i < 14; i++) { const sx = gx + (r() - .5) * 20, sy = gy + (i - 7) * 1.6 + (r() - .5) * 3, l = lg * (.6 + r() * .45), a = d ? .12 + r() * .18 : .18 + r() * .3;
        k.save(); k.filter = `blur(${(.6 + r() * 1.4).toFixed(1)}px)`; k.strokeStyle = d ? `rgba(228,234,242,${a})` : `rgba(255,255,255,${a})`; k.lineWidth = .8 + r() * 2.2;
        k.beginPath(); k.moveTo(sx, sy); k.bezierCurveTo(sx + l * .35, sy + hk * .12, sx + l * .7, sy - hk * .05, sx + l, sy - hk * (.6 + r() * .4)); k.stroke(); k.restore(); }
      k.save(); k.filter = 'blur(4px)'; k.strokeStyle = d ? 'rgba(228,234,242,.15)' : 'rgba(255,255,255,.28)'; k.lineWidth = 7; k.beginPath(); k.moveTo(gx, gy); k.bezierCurveTo(gx + lg * .35, gy + hk * .12, gx + lg * .7, gy - hk * .05, gx + lg, gy - hk * .8); k.stroke(); k.restore(); } }
  WC.set(key, cv); if (WC.size > 160) WC.delete(WC.keys().next().value); return cv; };
const wolke = (art, x, y, w, hh, seed, a = 1) => { const b = wolkeBild(art, w, hh, seed); c.save(); c.globalAlpha = a; c.drawImage(b, x - WR, y - WR, w + 2 * WR, hh + 2 * WR); c.restore(); };
// Regen unter einer Wolke (fallende Striche), Schnee (Flocken), Hagel (Körner)
const regen = (x0, x1, y0, y1, dichte = 1, art = 'regen', wind = 0) => { c.save(); c.beginPath(); c.rect(x0 - 40, y0, x1 - x0 + 80, y1 - y0); c.clip(); const r = zuf(Math.round(x0 * 3 + y0)), n = Math.round((x1 - x0) * .5 * dichte);
  for (let i = 0; i < n; i++) { const bx = x0 + r() * (x1 - x0), sp = art === 'schnee' ? 40 + r() * 20 : art === 'hagel' ? 260 + r() * 80 : 330 + r() * 120, ph = r(), y = y0 + (((T * sp) / (y1 - y0) + ph) % 1) * (y1 - y0), x = bx + wind * (y - y0) / (y1 - y0) + (art === 'schnee' ? Math.sin(T * 2 + i) * 6 : 0);
    if (art === 'regen') { c.strokeStyle = dk() ? 'rgba(186,214,240,.6)' : 'rgba(70,110,160,.55)'; c.lineWidth = 1.3; linie(x, y, x + wind * .05, y + 12); }
    else if (art === 'schnee') { c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,140,170,.5)'; c.lineWidth = .6; c.stroke(); }
    else { const g = rgr(x - 1, y - 1, .3, 3.4, ['#ffffff', '#dbe7f3', '#8ea6c0']); c.fillStyle = g; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); } }
  c.restore(); };
const blitz = (x, y0, y1, seed) => { const r = zuf(seed), p = [[x, y0]]; let xx = x; for (let y = y0; y < y1; y += 18 + r() * 16) { xx += (r() - .5) * 34; p.push([xx, y]); } p.push([xx + (r() - .5) * 10, y1]);
  c.save(); c.lineJoin = 'round'; c.shadowColor = '#c7d2fe'; c.shadowBlur = 18; c.strokeStyle = 'rgba(224,231,255,.9)'; c.lineWidth = 4; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke(); const m = p[Math.floor(p.length / 2)]; c.lineWidth = 1.2; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + 26, m[1] + 30); c.lineTo(m[0] + 30, m[1] + 52); c.stroke(); c.restore(); };

// ---------- Landschaft ----------
const himmel = (x, y, w, hh, nacht = false) => { c.fillStyle = vl(0, y, 0, y + hh, nacht ? ['#030814', '#0b1730', '#1b2b4a'] : dk() ? ['#173153', '#2c4f78', '#557aa1'] : ['#4f8fd0', '#93c0e9', '#d8eaf7']); c.fillRect(x, y, w, hh);
  if (nacht) { const r = zuf(5); for (let i = 0; i < 90; i++) { const a = .3 + .5 * Math.abs(Math.sin(T * .7 + i)); c.fillStyle = `rgba(255,255,255,${a * r()})`; c.fillRect(x + r() * w, y + r() * hh * .7, 1.6, 1.6); } } };
const sonne = (x, y, r) => { c.fillStyle = rgr(x, y, r * .6, r * 4.2, ['rgba(255,244,200,.55)', 'rgba(255,230,160,.18)', 'rgba(255,220,140,0)']); c.beginPath(); c.arc(x, y, r * 4.2, 0, 7); c.fill();
  c.fillStyle = rgr(x - r * .2, y - r * .2, r * .1, r, ['#fffbea', '#fde68a', '#fbbf24']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const mond = (x, y, r) => { c.fillStyle = rgr(x, y, r, r * 3.5, ['rgba(220,230,255,.25)', 'rgba(220,230,255,0)']); c.beginPath(); c.arc(x, y, r * 3.5, 0, 7); c.fill();
  c.fillStyle = rgr(x - r * .3, y - r * .3, r * .1, r, ['#fefce8', '#e5e7eb', '#a8aeb8']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(120,125,140,.35)'; [[.3, -.2, .22], [-.25, .3, .16], [.1, .45, .1]].forEach(([a, b, q]) => { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); }); };
const huegel = (x, w, gy, hoch, seed, farbe) => { const r = zuf(seed), a = r() * 6, b = r() * 6; c.beginPath(); c.moveTo(x, gy);
  for (let xx = x; xx <= x + w; xx += 8) c.lineTo(xx, gy - hoch * (.55 + .25 * Math.sin(xx * .011 + a) + .2 * Math.sin(xx * .027 + b))); c.lineTo(x + w, gy); c.closePath(); c.fillStyle = farbe; c.fill(); };
const wiese = (x, y, w, hh, o = {}) => { const n = o.nacht; c.fillStyle = vl(0, y, 0, y + hh, n ? ['#1d3020', '#132016'] : o.trocken ? ['#a3a35a', '#7d7a40'] : dk() ? ['#3f6b2f', '#28461f'] : ['#78ad4c', '#4f7f30']); c.fillRect(x, y, w, hh);
  const r = zuf(Math.round(x * 3 + y)); for (let i = 0; i < w * hh / 90; i++) { const gx = x + r() * w, gy = y + r() * hh; c.strokeStyle = r() < .5 ? 'rgba(20,50,10,.28)' : 'rgba(210,240,170,.22)'; c.lineWidth = 1; linie(gx, gy, gx + (r() - .5) * 3, gy - 3 - r() * 3); } };
const erdschnitt = (x, y, w, hh) => { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#4a3a2a', '#2d241b'] : ['#8b6c4c', '#634b33']); c.fillRect(x, y, w, hh); const r = zuf(Math.round(x + y * 7)); for (let i = 0; i < w * hh / 60; i++) { c.fillStyle = r() < .5 ? 'rgba(40,25,12,.3)' : 'rgba(255,235,205,.14)'; c.fillRect(x + r() * w, y + r() * hh, 2, 1.5); } };
// Laubbaum: Stamm mit Ästen, Krone aus belaubten Ballen; biege = seitliche Auslenkung der Krone (Wind)
const KRONE = document.createElement('canvas');
const baum = (x, gy, hh, biege = 0, seed = 1, o = {}) => { const r = zuf(seed * 31 + 7), sw = hh * .075, kx = x + biege, ky = gy - hh * .64, kr = hh * .34;
  M.schatten(c, x + 6, gy + 1, hh * .55, 5, .3);
  c.fillStyle = vl(x - sw, 0, x + sw, 0, ['#3b2a1c', '#6b4f36', '#4a3524']); c.beginPath(); c.moveTo(x - sw, gy); c.quadraticCurveTo(x - sw * .7, gy - hh * .3, kx - sw * .4, ky + kr * .3); c.lineTo(kx + sw * .4, ky + kr * .3); c.quadraticCurveTo(x + sw * .7, gy - hh * .3, x + sw, gy); c.closePath(); c.fill();
  c.strokeStyle = '#4a3524'; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * .55, by = gy - hh * (.38 + i * .04); c.lineWidth = sw * .5; c.beginPath(); c.moveTo(x + biege * .5, by); c.quadraticCurveTo(x + biege * .7 + Math.cos(a) * kr * .4, by - kr * .3, kx + Math.cos(a) * kr * .75, ky + Math.sin(a) * kr * .5); c.stroke(); }
  /* Krone in einem Zwischenbild: viele weiche Laubballen, Blattstruktur, Licht von oben links */
  const d = dk() || o.nacht, S2 = Math.ceil(kr * 3), q = 2; if (KRONE.width < S2 * q) { KRONE.width = KRONE.height = S2 * q; }
  const k = KRONE.getContext('2d'); k.setTransform(q, 0, 0, q, 0, 0); k.clearRect(0, 0, S2, S2); const cx = S2 / 2, cy = S2 / 2, ps = [];
  const f1 = d ? ['#5c8a3c', '#34592a', '#1b3313'] : ['#9ccc6a', '#5a943a', '#2f5d22'];
  for (let i = 0; i < 38; i++) { const a = r() * Math.PI * 2, qd = Math.sqrt(r()) * .78; ps.push([cx + Math.cos(a) * kr * qd * 1.12 - biege * .18 * Math.sin(a) * (o.wind ? 1 : 0), cy + Math.sin(a) * kr * qd * .86, kr * (.2 + r() * .13)]); }
  ballen(k, ps, d ? '#1c3514' : '#2c5720', d ? '#5f8f3f' : '#93c463', .35);
  k.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 320; i++) { const p = ps[Math.floor(r() * ps.length)], a = r() * 7, qd = r() * p[2] * .95, lx = p[0] + Math.cos(a) * qd, ly = p[1] + Math.sin(a) * qd, hell = (cx - lx) + (cy - ly) > 0;
    k.fillStyle = r() < .5 ? (hell ? (d ? 'rgba(150,200,110,.35)' : 'rgba(205,240,150,.45)') : 'rgba(15,40,10,.35)') : (d ? 'rgba(20,45,15,.4)' : 'rgba(40,90,30,.4)'); k.beginPath(); k.ellipse(lx, ly, 2.6, 1.5, r() * 3, 0, 7); k.fill(); }
  const gs2 = k.createLinearGradient(cx - kr, cy - kr, cx + kr, cy + kr); gs2.addColorStop(0, 'rgba(255,250,200,.12)'); gs2.addColorStop(.5, 'rgba(0,0,0,0)'); gs2.addColorStop(1, 'rgba(5,20,5,.45)'); k.fillStyle = gs2; k.fillRect(0, 0, S2, S2); k.globalCompositeOperation = 'source-over';
  c.drawImage(KRONE, 0, 0, S2 * q, S2 * q, kx - cx, ky - cy, S2, S2);
  return [kx, ky, kr]; };
const tanne = (x, gy, hh, biege = 0, seed = 1) => { const r = zuf(seed * 13 + 5), d = dk(); M.schatten(c, x + 4, gy + 1, hh * .4, 4, .3);
  c.fillStyle = '#3b2a1c'; c.fillRect(x - hh * .025, gy - hh * .18, hh * .05, hh * .18);
  for (let i = 0; i < 6; i++) { const f = i / 6, yb = gy - hh * (.12 + f * .8), b = hh * .34 * (1 - f * .8), sp = gy - hh * (.12 + (f + .3) * .8) + hh * .06, bx = x + biege * (f + .15);
    c.fillStyle = vl(bx - b, 0, bx + b, 0, d ? ['#1e3a24', '#2f5233', '#14281a'] : ['#2f5d3a', '#3f7a48', '#1f4128']); c.beginPath(); c.moveTo(bx - b, yb); c.quadraticCurveTo(bx - b * .4, yb - hh * .04, bx, sp); c.quadraticCurveTo(bx + b * .4, yb - hh * .04, bx + b, yb); c.quadraticCurveTo(bx, yb + hh * .035, bx - b, yb); c.fill();
    c.strokeStyle = 'rgba(10,30,15,.4)'; c.lineWidth = .8; for (let k = 0; k < 6; k++) { const xx = bx - b * .8 + k * b * .32; linie(xx, yb - 1, xx + (bx - xx) * .2, yb - hh * .05 - r() * 4); } } };
// Haus mit Satteldach; gibt die Schornsteinöffnung zurück
const haus = (x, gy, w, hh, o = {}) => { const d = dk() || o.nacht, dh = hh * .55, wy = gy - hh;
  M.schatten(c, x + w / 2 + 8, gy + 1, w * 1.2, 5, .3);
  c.fillStyle = vl(x, 0, x + w, 0, d ? ['#8d8577', '#a39b8c', '#6e675c'] : ['#e9e1d2', '#f6f0e4', '#cfc5b3']); c.fillRect(x, wy, w, hh);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + w * .82, wy, w * .18, hh);
  const fen = (fx, fy, fw, fh) => { c.fillStyle = '#e5e7eb'; c.fillRect(fx - 2, fy - 2, fw + 4, fh + 4); c.fillStyle = o.nacht ? 'rgba(253,224,140,.9)' : vl(fx, fy, fx + fw, fy + fh, ['#9cc3e4', '#3f6687']); c.fillRect(fx, fy, fw, fh); c.strokeStyle = '#e5e7eb'; c.lineWidth = 1.5; linie(fx + fw / 2, fy, fx + fw / 2, fy + fh); linie(fx, fy + fh / 2, fx + fw, fy + fh / 2); };
  fen(x + w * .14, wy + hh * .22, w * .2, hh * .28); fen(x + w * .62, wy + hh * .22, w * .2, hh * .28);
  c.fillStyle = vl(0, gy - hh * .5, 0, gy, ['#7c4a2a', '#5a3620']); c.fillRect(x + w * .4, gy - hh * .5, w * .18, hh * .5);
  const kx = x + w * .7, ky = wy - dh * .62; c.fillStyle = vl(kx, 0, kx + w * .1, 0, ['#7f3b2a', '#a0533c', '#6c3123']); c.fillRect(kx, ky, w * .1, dh * .5);
  c.fillStyle = '#4b2a1e'; c.fillRect(kx - 2, ky - 4, w * .1 + 4, 5);
  c.beginPath(); c.moveTo(x - w * .08, wy + 2); c.lineTo(x + w / 2, wy - dh); c.lineTo(x + w * 1.08, wy + 2); c.closePath(); c.fillStyle = vl(0, wy - dh, 0, wy, d ? ['#6e2d1f', '#4a1d14'] : ['#b5482e', '#8a3220']); c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(40,10,5,.35)'; c.lineWidth = 1; for (let yy = wy - dh; yy < wy; yy += 6) linie(x - w * .1, yy, x + w * 1.1, yy); for (let xx = x - w * .1; xx < x + w * 1.1; xx += 9) linie(xx, wy - dh, xx, wy); c.restore();
  c.strokeStyle = 'rgba(30,10,5,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - w * .08, wy + 2); c.lineTo(x + w / 2, wy - dh); c.lineTo(x + w * 1.08, wy + 2); c.stroke();
  return [kx + w * .05, ky - 3]; };
// Rauch aus dem Schornstein: steigt bei Windstille senkrecht, wird mit zunehmendem Wind flach abgetrieben
const rauch = (x, y, wind, staerke = 1) => { const n = 14; for (let i = n - 1; i >= 0; i--) { const a = ((T * .35 + i / n) % 1), wf = Math.min(1, wind / 6);
    const xx = x + a * 170 * wf + Math.sin(a * 9 + T) * 6 * (1 - wf), yy = y - a * 150 * (1 - wf * .85) - a * 8, rad = 5 + a * 22 * (1 - wf * .4);
    c.fillStyle = rgr(xx, yy, 1, rad, [`rgba(225,228,232,${(1 - a) * .55 * staerke})`, `rgba(190,196,204,${(1 - a) * .3 * staerke})`, 'rgba(190,196,204,0)']); c.beginPath(); c.arc(xx, yy, rad, 0, 7); c.fill(); } };
// Fahne am Mast: hängt bei Windstille, ab Stufe 3 gestreckt, flattert stärker mit dem Wind
const fahne = (x, gy, hoch, bft) => { const top = gy - hoch; c.fillStyle = M.metall(c, x - 3, 0, 6, 0); c.fillRect(x - 3, top, 6, hoch); c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(x, top - 3, 5, 0, 7); c.fill();
  const lg = 90, bh = 56, ab = (1 - Math.min(1, bft / 3.2)) * 1.35, amp = bft < 1 ? 1 : 2 + bft * 1.1, fr = 3 + bft * .9, P = [];
  for (let i = 0; i <= 12; i++) { const f = i / 12, w = ab * (1 - Math.cos(f * Math.PI / 2) * .1), dx = Math.cos(w) * lg * f, dy = Math.sin(w) * lg * f + Math.sin(f * 5 - T * fr) * amp * f; P.push([x + dx, top + 6 + dy]); }
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = 12; i >= 0; i--) { const p = P[i], w = ab; c.lineTo(p[0] - Math.sin(w) * bh * (bft < 3 ? 1 : 1), p[1] + Math.cos(w) * bh); } c.closePath();
  c.fillStyle = vl(x, 0, x + lg, 0, ['#1d4ed8', '#2563eb', '#1e40af']); c.fill(); c.strokeStyle = 'rgba(15,23,42,.5)'; c.lineWidth = 1; c.stroke();
  c.save(); c.clip(); for (let i = 0; i < 12; i++) { const p = P[i], q = P[i + 1], hell = Math.sin(i / 12 * 5 - T * fr) * .5 + .5; c.fillStyle = `rgba(255,255,255,${hell * .22})`; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(q[0], q[1] + bh + 4); c.lineTo(p[0], p[1] + bh + 4); c.fill(); } c.restore(); };
// Meeresoberfläche mit Wellen; a = Wellenhöhe (px), schaum = Schaumkronen
const meer = (x0, x1, y, unten, a, schaum = 0, o = {}) => { const n = o.nacht, wl = 70 + a * 3;
  const fl = x => y + Math.sin(x / wl * 6.283 - T * (1.2 + a * .05)) * a * .5 + Math.sin(x / (wl * .43) * 6.283 + T * 1.7) * a * .2;
  c.beginPath(); c.moveTo(x0, unten); for (let x = x0; x <= x1; x += 4) c.lineTo(x, fl(x)); c.lineTo(x1, unten); c.closePath();
  c.fillStyle = vl(0, y - a, 0, unten, n ? ['#16304a', '#0a1a2c'] : dk() ? ['#2a6a8f', '#123a55'] : ['#4f9cc8', '#1f5f8c']); c.fill();
  c.strokeStyle = n ? 'rgba(200,220,255,.25)' : 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); for (let x = x0; x <= x1; x += 4) c.lineTo(x, fl(x)); c.stroke();
  for (let k = 1; k < 5; k++) { const yy = y + k * 14 + a * .4 * k; if (yy > unten) break; c.strokeStyle = `rgba(255,255,255,${.12 - k * .02})`; c.beginPath(); for (let x = x0; x <= x1; x += 6) c.lineTo(x, yy + Math.sin(x / (wl * .7) * 6.28 - T * 1.1 + k) * a * .18); c.stroke(); }
  if (schaum > 0) { const r = zuf(3); for (let i = 0; i < 26 * schaum; i++) { const bx = x0 + r() * (x1 - x0), ph = Math.sin(bx / wl * 6.283 - T * (1.2 + a * .05)); if (ph > .55) { c.fillStyle = `rgba(255,255,255,${(ph - .55) * 2 * .85})`; c.beginPath(); c.ellipse(bx, fl(bx) - 1, 6 + schaum * 4, 2.5, 0, 0, 7); c.fill(); } } }
  return fl; };

// ---------- Zustand ----------
const S = { teil: 'druck', sicht: { druck: 'hochtief', wolken: 'aufstieg', golf: 'stroemung' }, coriolis: true, tag: true, p: 1013, pRef: 1013, bft: 4, richt: 'W',
  T0: 20, Td: 12, hz: 0, steigt: true, nieder: 'regen', front: 'kalt', auswahl: null, schmelz: false, paar: 'hamburg' };
const BFT = [[0, 'Windstille', 0, 1, 'Rauch steigt senkrecht auf, das Wasser ist spiegelglatt.'], [1, 'leiser Zug', 1, 5, 'Rauch treibt leicht ab, die Windfahne bewegt sich noch nicht.'],
  [2, 'leichte Brise', 6, 11, 'Wind im Gesicht spürbar, Blätter rascheln, die Windfahne dreht sich.'], [3, 'schwache Brise', 12, 19, 'Blätter und dünne Zweige bewegen sich, Fahnen werden gestreckt.'],
  [4, 'mäßige Brise', 20, 28, 'Zweige bewegen sich, Staub und loses Papier fliegen auf.'], [5, 'frische Brise', 29, 38, 'Kleine Laubbäume schwanken, auf Seen bilden sich Schaumkronen.'],
  [6, 'starker Wind', 39, 49, 'Dicke Äste bewegen sich, Leitungen pfeifen, Schirme sind schwer zu halten.'], [7, 'steifer Wind', 50, 61, 'Ganze Bäume bewegen sich, Gehen gegen den Wind ist mühsam.'],
  [8, 'stürmischer Wind', 62, 74, 'Zweige brechen ab, das Gehen ist erheblich erschwert.'], [9, 'Sturm', 75, 88, 'Kleinere Schäden an Häusern, Dachziegel werden abgehoben.'],
  [10, 'schwerer Sturm', 89, 102, 'Bäume werden entwurzelt, große Schäden an Häusern.'], [11, 'orkanartiger Sturm', 103, 117, 'Schwere Sturmschäden in weitem Umkreis.'], [12, 'Orkan', 118, null, 'Schwerste Verwüstungen.']];
const kmh = b => b === 0 ? 0 : b === 12 ? 125 : (BFT[b][2] + BFT[b][3]) / 2;
const WARM = [220, 38, 38], KALT = [37, 99, 235];

// ---------- Infokarte rechts ----------
const info = (titel, abs, o = {}) => { karte(KX, BY, KB, BHH, null); let y = BY + 36; y = umbruch(titel, KX + 18, y, KB - 36, 24, { px: 20, fett: 1 }) + 8;
  for (const a of abs) { if (a === '') { y += 8; continue; } if (a[0] === '!') { const yy = y; c.save(); c.fillStyle = dk() ? 'rgba(245,158,11,.14)' : 'rgba(254,243,199,.8)'; const hh = 24 * Math.ceil(c.measureText(a).width / (KB - 60)) + 30; c.restore();
      const e = umbruch(a.slice(1), KX + 28, yy + 22, KB - 56, 21, { px: 15, fett: 1, farbe: dk() ? '#fcd34d' : '#92400e' }); c.strokeStyle = '#f59e0b'; c.lineWidth = 3; linie(KX + 18, yy + 6, KX + 18, e - 6); y = e + 8; continue; }
    y = umbruch(a, KX + 18, y + 2, KB - 36, 21, { px: 15 }) + 8; }
  if (o.danach) o.danach(y); return y; };
const tippHinweis = s => txt(s, KX + 18, BY + BHH - 18, { px: 13, farbe: L.farbe('muted') });
// Thermometer (Skala −20 … 40 °C)
const thermo = (x, y, t, o = {}) => { const hh = o.h || 86, top = y - hh, f = L.clamp((t + 20) / 60, 0, 1);
  c.fillStyle = 'rgba(255,255,255,.85)'; rr(x - 6, top, 12, hh, 6); c.fill(); c.strokeStyle = 'rgba(40,55,75,.7)'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#dc2626'; c.fillRect(x - 2.2, y - 4 - (hh - 12) * f, 4.4, (hh - 12) * f + 4); c.fillStyle = rgr(x - 2, y + 3, 1, 9, ['#fca5a5', '#dc2626', '#991b1b']); c.beginPath(); c.arc(x, y + 6, 9, 0, 7); c.fill();
  c.strokeStyle = 'rgba(40,55,75,.6)'; c.lineWidth = 1; for (let i = 0; i <= 6; i++) { const yy = y - 4 - (hh - 12) * i / 6; linie(x + 6, yy, x + (i % 2 ? 9 : 12), yy); }
  if (o.text !== false) schild((o.text || '') + z(t, 0) + ' °C', x + 16, y - hh * .35, { px: 15 }); };
const druckLabel = (bu, x, y, farbe, unter) => { c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 6; txt(bu, x, y, { px: 54, fett: 1, al: 'center', farbe }); c.restore(); if (unter) txt(unter, x, y + 22, { px: 14, fett: 1, al: 'center', farbe: '#f8fafc', halo: 's' }); };

// ---------- Teil 1a: Hoch und Tief ----------
const HT_PFAD = glattPunkte([[690, 362], [450, 366], [235, 362], [205, 280], [215, 160], [300, 92], [560, 92], [668, 160], [690, 300]], true);
const malHochTief = () => { const gy = 376;
  himmel(BX, BY, BB, gy - BY); sonne(90, 62, 24);
  /* Hintergrund: Hügel */ huegel(BX, BB, gy, 70, 4, dk() ? '#2f4a5e' : '#a9c3d6'); huegel(BX, BB, gy, 36, 8, dk() ? '#33523a' : '#94b882');
  wiese(BX, gy, 450, 80, { trocken: 1 }); /* sonnenbeschienenes Feld */
  wiese(460, gy, BB + BX - 460, 80); c.fillStyle = vl(0, gy - 4, 0, gy + 30, dk() ? ['#2a5878', '#173a52'] : ['#6aa6cf', '#3a77a3']); c.beginPath(); c.ellipse(560, gy + 16, 100, 13, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; linie(490, gy + 12, 560, gy + 12); linie(570, gy + 20, 630, gy + 20);
  for (let i = 0; i < 6; i++) tanne(745 + i * 22 + (i % 2) * 6, gy + 4 + (i % 2) * 6, 70 + (i * 37 % 20), 0, i + 3);
  erdschnitt(BX, gy + 70, BB, 30);
  /* Hitzeflimmern über dem Feld */ c.strokeStyle = 'rgba(255,214,150,.35)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = 70 + i * 60, ph = (T * .5 + i * .37) % 1; c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(x + Math.sin(k * 1.4 + T * 4) * 4, gy - 6 - ph * 40 - k * 5); c.stroke(); }
  /* Luftsäulen: am Boden unter dem Hoch mehr Luftteilchen, unter dem Tief weniger */
  const saeule = (x0, mehr) => { c.fillStyle = mehr ? 'rgba(96,165,250,.13)' : 'rgba(248,113,113,.12)'; c.fillRect(x0, BY + 160, 110, gy - BY - 160); c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([5, 5]); c.strokeRect(x0, BY + 160, 110, gy - BY - 160); c.setLineDash([]);
    const r = zuf(mehr ? 7 : 3); for (let i = 0; i < 150; i++) { const x = x0 + 4 + r() * 102, f = r(), y = gy - 4 - f * (gy - BY - 168), q = r(); if (q > (mehr ? 1.25 - f * .7 : .35 + f * .5)) continue;
      c.fillStyle = dk() ? 'rgba(226,232,240,.75)' : 'rgba(30,58,95,.6)'; c.beginPath(); c.arc(x + Math.sin(T * 3 + i) * 1.5, y + Math.cos(T * 2.6 + i) * 1.5, 2, 0, 7); c.fill(); } };
  saeule(170, false); saeule(605, true);
  wolke('cumulus', 110, 36, 220, 110, 3);
  /* Zirkulation */ c.save(); c.globalAlpha = .5; glatt(HT_PFAD); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 16; c.stroke(); c.restore();
  teilchen(HT_PFAD, 26, 70, (s, x) => rgb(mische(WARM, KALT, (x - 230) / 430)), 9);
  druckLabel('T', 225, gy + 52, '#dc2626'); druckLabel('H', 660, gy + 52, '#2563eb');
  schild('Tief: 1008 hPa', 262, gy + 40, { px: 14 }); schild('Hoch: 1022 hPa', 697, gy + 40, { px: 14 });
  thermo(70, gy - 26, 24); thermo(800, gy - 120, 16);
  etikett('warme Luft dehnt sich aus\nund steigt auf', 250, 250, 212, 262, { bild: 1, px: 15, fett: 1 });
  etikett('kalte Luft\nsinkt ab', 520, 230, 676, 230, { bild: 1, px: 15, fett: 1 });
  etikett('in der Höhe strömt Luft\nzum kalten Gebiet', 360, 66, 430, 92, { bild: 1, px: 14 });
  txt('←  Wind am Boden: vom Hoch zum Tief', 450, gy - 26, { px: 17, fett: 1, al: 'center', farbe: '#f8fafc', halo: 's' });
  txt('weniger Luft', 225, BY + 178, { px: 13, fett: 1, al: 'center', farbe: '#fff', halo: 's' }); txt('mehr Luft', 660, BY + 178, { px: 13, fett: 1, al: 'center', farbe: '#fff', halo: 's' });
  /* Draufsicht */
  const fl = (x, y, w, hh, tief) => { c.save(); rr(x, y, w, hh, 10); c.clip();
    c.fillStyle = vl(x, y, x + w, y + hh, dk() ? ['#28452f', '#1f3a3e'] : ['#b9d4a0', '#a5c7b6']); c.fillRect(x, y, w, hh);
    
    const cx = x + w * .5, cy = y + hh * .55;
    for (let k = 1; k <= 4; k++) { c.strokeStyle = dk() ? 'rgba(241,245,249,.7)' : 'rgba(30,41,59,.65)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(cx, cy, 34 * k, 26 * k, -.15, 0, 7); c.stroke();
      txt(String(tief ? 995 + k * 5 : 1035 - k * 5), cx + 34 * k * .72, cy - 26 * k * .72 - 3, { px: 12, fett: 1, halo: 1 }); }
    const n = 8, P = []; for (let i = 0; i < n; i++) { const a0 = i / n * 6.283 + .3, pts = [];
      for (let k = 0; k <= 24; k++) { const t = k / 24, rad = tief ? 150 * (1 - t * .8) : 26 + t * 130, a = a0 + (S.coriolis ? (tief ? -1 : 1) * t * 1.7 : 0); pts.push([cx + Math.cos(a) * rad * 1.3 * .95, cy + Math.sin(a) * rad]); } P.push(pts); }
    P.forEach((pts, i) => { c.strokeStyle = dk() ? 'rgba(186,230,253,.35)' : 'rgba(29,78,216,.28)'; c.lineWidth = 2; c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      teilchen(pts, 2, 34, tief ? '#60a5fa' : '#93c5fd', 8, i * .13); });
    druckLabel(tief ? 'T' : 'H', cx, cy + 18, tief ? '#dc2626' : '#2563eb');
    c.restore(); c.strokeStyle = L.farbe('line'); rr(x, y, w, hh, 10); c.stroke();
    txt(tief ? 'Tief von oben' : 'Hoch von oben', x + 12, y + 24, { px: 16, fett: 1, halo: 1 });
    txt(S.coriolis ? (tief ? 'gegen den Uhrzeigersinn hinein' : 'im Uhrzeigersinn heraus') : (tief ? 'gedacht: geradlinig hinein' : 'gedacht: geradlinig heraus'), x + 12, y + 44, { px: 14, halo: 1 });
    txt('N', x + w - 24, y + 24, { px: 15, fett: 1, al: 'center', halo: 1 }); pfeil(x + w - 24, y + 52, x + w - 24, y + 34, L.farbe('text'), 2.5); };
  fl(24, 486, 404, 262, true); fl(444, 486, 414, 262, false);
};

// ---------- Teil 1b: Land-See-Wind ----------
const LS_TAG = glattPunkte([[150, 398], [420, 398], [640, 390], [680, 300], [660, 160], [470, 112], [230, 118], [140, 190], [130, 330]], true);
const LS_NACHT = glattPunkte([[680, 390], [420, 398], [170, 395], [130, 300], [150, 170], [330, 115], [570, 118], [690, 190], [700, 330]], true);
const malLandSee = () => { const tag = S.tag, gy = 400, sy = 410, n = !tag, d = dk();
  himmel(BX, BY, BB, sy - BY + 10, n); if (tag) sonne(720, 70, 28); else mond(700, 72, 20);
  huegel(500, 372, gy - 8, 40, 6, n ? '#13241c' : d ? '#2f4a3a' : '#9fbe8f');
  /* Querschnitt: Meeresboden steigt zum Strand an, dahinter Düne und Land */
  const boden = [[BX, 610], [200, 570], [330, 492], [420, sy + 2], [470, gy - 14], [505, gy - 24], [540, gy - 12], [BX + BB, gy - 12]];
  c.beginPath(); c.moveTo(BX, BY + BHH); boden.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(BX + BB, BY + BHH); c.closePath(); c.fillStyle = vl(0, gy, 0, BY + BHH, n ? ['#2a2218', '#15110c'] : d ? ['#5a4532', '#33271c'] : ['#9b7a55', '#6e5438']); c.fill();
  c.save(); c.clip(); const r = zuf(8); for (let i = 0; i < 500; i++) { c.fillStyle = r() < .5 ? 'rgba(40,25,12,.3)' : 'rgba(255,235,205,.12)'; c.fillRect(BX + r() * BB, gy + r() * 360, 2, 1.5); } c.restore();
  c.save(); c.lineJoin = 'round'; c.strokeStyle = n ? '#4a4434' : d ? '#a08c62' : '#e3cf98'; c.lineWidth = 14; c.beginPath(); boden.slice(0, 7).forEach((p, i) => i ? c.lineTo(p[0], p[1] + 6) : c.moveTo(p[0], p[1] + 6)); c.stroke(); c.restore();
  wiese(540, gy - 12, BB + BX - 540, 14, { nacht: n });
  c.strokeStyle = 'rgba(120,150,70,.7)'; c.lineWidth = 1.2; for (let i = 0; i < 30; i++) { const x = 478 + i * 2.2, y = gy - 18 - Math.sin(i * .2) * 6; linie(x, y, x + 2, y - 9); }
  haus(600, gy - 10, 60, 44, { nacht: n }); haus(690, gy - 10, 52, 40, { nacht: n }); baum(780, gy - 10, 90, Math.sin(T * 1.5) * 2, 3, { nacht: n }); baum(835, gy - 8, 70, Math.sin(T * 1.3) * 2, 5, { nacht: n });
  /* Meer im Schnitt */ c.save(); c.beginPath(); c.moveTo(BX, sy - 30); c.lineTo(430, sy - 30); boden.slice(0, 4).reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip(); meer(BX, 440, sy, 640, 4, 0, { nacht: n }); c.restore();
  txt(tag ? 'Wasser erwärmt sich langsam:' : 'Wasser kühlt langsam ab:', 30, 470, { px: 15, farbe: '#e0f2fe', halo: 's' }); txt('Wärme verteilt sich in die Tiefe', 30, 490, { px: 15, farbe: '#e0f2fe', halo: 's' });
  txt(tag ? 'Der Boden erwärmt sich am Tag schnell,' : 'Der Boden kühlt in der Nacht schnell ab,', 545, 600, { px: 15, farbe: '#f8fafc', halo: 's' }); txt('nur eine dünne Schicht nimmt Wärme auf', 545, 620, { px: 15, farbe: '#f8fafc', halo: 's' });
  if (tag) { c.fillStyle = rgr(650, gy, 10, 260, ['rgba(255,170,60,.16)', 'rgba(255,170,60,0)']); c.fillRect(400, 140, 470, gy - 140); wolke('cumulus', 580, 82, 190, 92, 7); }
  const P = tag ? LS_TAG : LS_NACHT; c.save(); c.globalAlpha = .45; glatt(P); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 16; c.stroke(); c.restore();
  teilchen(P, 24, 70, (s, x) => rgb(tag ? mische(KALT, WARM, (x - 150) / 520) : mische(WARM, KALT, (x - 150) / 520)), 9);
  druckLabel(tag ? 'T' : 'H', 650, 480, tag ? '#dc2626' : '#2563eb'); druckLabel(tag ? 'H' : 'T', 180, 545, tag ? '#2563eb' : '#dc2626');
  thermo(300, 436, tag ? 18 : 17, { text: 'Meer ', h: 76 }); thermo(560, 384, tag ? 28 : 12, { text: 'Land ', h: 76 });
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; txt(tag ? 'Seewind (am Tag)' : 'Landwind (in der Nacht)', 410, 236, { px: 26, fett: 1, al: 'center', farbe: '#fff', halo: 's' }); c.restore();
  txt(tag ? 'Wind am Boden: vom Meer zum Land' : 'Wind am Boden: vom Land zum Meer', 410, 262, { px: 16, al: 'center', farbe: '#f8fafc', halo: 's' });
  etikett(tag ? 'Luft über dem warmen\nLand steigt auf' : 'Luft über dem kühlen\nLand sinkt ab', 700, 250, 674, 262, { bild: 1, px: 15 });
  etikett(tag ? 'Luft über dem kühleren\nMeer sinkt ab' : 'Luft über dem wärmeren\nMeer steigt auf', 30, 330, 130, 300, { bild: 1, px: 15 });
};

// ---------- Teil 1c: Messgeräte ----------
const malMessen = () => { const gy = 690, d = dk(), b = S.bft, v = kmh(b);
  /* Freifläche mit Messmast */ c.save(); rr(18, 18, 430, 734, 10); c.clip(); himmel(18, 18, 430, gy - 18); huegel(18, 430, gy, 50, 12, d ? '#2f4a3a' : '#a8c49a'); wiese(18, gy, 430, 70);
  const wr = { N: 0, NO: 45, O: 90, SO: 135, S: 180, SW: 225, W: 270, NW: 315 }[S.richt] * Math.PI / 180, wx = -Math.sin(wr), wy = Math.cos(wr) * .35; /* Wind weht in Gegenrichtung der Herkunft */
  const r = zuf(4); for (let i = 0; i < 40; i++) { const ph = (r() + T * (.08 + v * .004)) % 1, x0 = 233 + (r() - .5) * 400, y0 = 60 + r() * 560, x = x0 + wx * (ph - .5) * 420, y = y0 + wy * (ph - .5) * 300;
    if (b === 0) continue; c.strokeStyle = `rgba(255,255,255,${.35 * Math.sin(ph * Math.PI)})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + wx * 30, y + wy * 30 - 4, x + wx * 60, y + wy * 60); c.stroke(); }
  const mx = 233; c.fillStyle = vl(mx - 5, 0, mx + 5, 0, ['#6b7280', '#e5e7eb', '#6b7280']); c.fillRect(mx - 5, 210, 10, gy - 210); M.schatten(c, mx, gy + 2, 70, 6, .3);
  for (let y = 260; y < gy; y += 46) { c.strokeStyle = 'rgba(80,90,100,.6)'; c.lineWidth = 1.2; linie(mx - 5, y, mx + 5, y + 20); }
  c.fillStyle = M.metall(c, 0, 206, 0, 8, true); c.fillRect(mx - 120, 206, 240, 8); /* Querträger */
  /* Schalenkreuz-Anemometer links */ const ax = mx - 105, ay = 150, rot = S.rot || 0;
  c.fillStyle = M.metall(c, ax - 3, 0, 6, 0); c.fillRect(ax - 3, ay, 6, 58); c.fillStyle = M.metall(c, ax - 10, 0, 20, 0, false, 'dunkel'); rr(ax - 10, ay + 30, 20, 26, 4); c.fill();
  /* Halbkugel-Schalen: die Öffnung zeigt entgegen der Drehrichtung (die gewölbte Seite läuft voraus) */
  const becher = []; for (let i = 0; i < 3; i++) { const a = rot + i * 2.094; becher.push([a, Math.sin(a)]); }
  becher.sort((p, q) => p[1] - q[1]).forEach(([a, tiefe]) => { const R = 62, bx = ax + Math.cos(a) * R, by = ay + Math.sin(a) * R * .22, gr = 19 * (1 + tiefe * .08), nx = Math.sin(a), nz = -Math.cos(a), rx = Math.max(1.5, gr * Math.abs(nz)), s = nx > 0 ? -1 : 1;
    c.strokeStyle = '#9ca3af'; c.lineWidth = 3; linie(ax, ay, bx, by);
    c.save(); c.translate(bx, by); c.beginPath(); if (s > 0) { c.arc(0, 0, gr, -Math.PI / 2, Math.PI / 2); c.ellipse(0, 0, rx, gr, 0, Math.PI / 2, Math.PI * 1.5); } else { c.arc(0, 0, gr, Math.PI / 2, Math.PI * 1.5); c.ellipse(0, 0, rx, gr, 0, -Math.PI / 2, Math.PI / 2); } c.closePath();
    c.fillStyle = rgr(-gr * .35 + s * gr * .2, -gr * .4, 1, gr * 1.2, ['#ffffff', '#b8c0ca', '#4b5563']); c.fill(); c.strokeStyle = 'rgba(30,41,59,.5)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.ellipse(0, 0, rx, gr, 0, 0, 7); if (nz > 0) { c.fillStyle = rgr(-s * rx * .3, gr * .2, 1, gr, ['#111827', '#374151', '#6b7280']); c.fill(); } c.strokeStyle = '#e5e7eb'; c.lineWidth = 1.6; c.stroke();
    c.restore(); });
  c.fillStyle = M.metall(c, ax - 6, 0, 12, 0); c.beginPath(); c.arc(ax, ay, 7, 0, 7); c.fill();
  /* Windfahne rechts */ const fx = mx + 105, fy = 150; c.fillStyle = M.metall(c, fx - 3, 0, 6, 0); c.fillRect(fx - 3, fy, 6, 58);
  /* Himmelsrichtungen am Kreuz (Blick nach Norden) */ for (const [bu, w] of [['N', 0], ['O', 90], ['S', 180], ['W', 270]]) { const q = w * Math.PI / 180, ex = fx + Math.sin(q) * 46, ey = fy + 44 - Math.cos(q) * 46 * .35; c.strokeStyle = '#6b7280'; c.lineWidth = 2.5; linie(fx, fy + 44, ex, ey); txt(bu, ex + Math.sin(q) * 12, ey - Math.cos(q) * 6 + 5, { px: 15, fett: 1, al: 'center', farbe: '#fff', halo: 's' }); }
  const sp = (lg) => [fx + Math.sin(wr) * lg, fy - Math.cos(wr) * lg * .35]; const [sx, sy] = sp(64), [ex2, ey2] = sp(-62), [e3x, e3y] = sp(-30);
  c.strokeStyle = '#1f2937'; c.lineWidth = 4; linie(sx, sy, ex2, ey2); c.fillStyle = '#b91c1c'; spitze(sx, sy, Math.atan2(sy - ey2, sx - ex2), 18, '#b91c1c');
  c.fillStyle = vl(0, fy - 40, 0, fy + 10, ['#9ca3af', '#4b5563']); c.beginPath(); c.moveTo(ex2, ey2); c.lineTo(e3x, e3y); c.lineTo(e3x, e3y - 34); c.lineTo(ex2, ey2 - 30); c.closePath(); c.fill(); c.strokeStyle = '#111827'; c.lineWidth = 1; c.stroke();
  c.fillStyle = M.metall(c, fx - 5, 0, 10, 0); c.beginPath(); c.arc(fx, fy, 6, 0, 7); c.fill();
  etikett('Schalenkreuz-\nAnemometer', 30, 74, ax - 20, ay - 18, { bild: 1, px: 15, fett: 1 }); etikett('Windfahne', 330, 84, fx + 10, fy - 14, { bild: 1, px: 15, fett: 1 });
  etikett('Messmast,\nca. 10 m hoch', 260, 420, mx + 5, 420, { bild: 1, px: 14 });
  /* Wetterhütte */ const hx = 70, hw = 76, hy = gy - 120; c.fillStyle = '#e5e7eb'; for (const lx of [hx + 8, hx + hw - 12]) c.fillRect(lx, hy + 70, 5, gy - hy - 70);
  c.fillStyle = vl(hx, 0, hx + hw, 0, ['#f3f4f6', '#ffffff', '#d1d5db']); c.fillRect(hx, hy, hw, 70); c.strokeStyle = 'rgba(100,110,120,.6)'; c.lineWidth = 1; for (let y = hy + 5; y < hy + 68; y += 6) linie(hx + 4, y, hx + hw - 4, y + 3);
  c.fillStyle = '#f9fafb'; c.beginPath(); c.moveTo(hx - 6, hy); c.lineTo(hx + hw / 2, hy - 14); c.lineTo(hx + hw + 6, hy); c.closePath(); c.fill(); c.strokeStyle = '#9ca3af'; c.stroke();
  etikett('Wetterhütte: Temperatur und\nLuftfeuchte in 2 m Höhe', 30, hy - 40, hx + hw / 2, hy - 10, { bild: 1, px: 13 });
  c.restore(); c.strokeStyle = L.farbe('line'); rr(18, 18, 430, 734, 10); c.stroke();
  schild(`Wind aus ${{ N: 'Nord', NO: 'Nordost', O: 'Ost', SO: 'Südost', S: 'Süd', SW: 'Südwest', W: 'West', NW: 'Nordwest' }[S.richt]}`, 262, 560, { px: 15 });
  schild(`${z(v, 0)} km/h ≈ ${z(v / 3.6, 1)} m/s`, 262, 596, { px: 15 }); schild(`Windstärke ${b} Bft`, 262, 632, { px: 15 });
  /* Dosenbarometer */ const bx = 650, by = 220, R = 150, p = S.p, wi = p2 => (-150 + (p2 - 960) / 100 * 300) * Math.PI / 180;
  c.fillStyle = vl(460, 18, 860, 470, d ? ['#3a2a1d', '#24190f'] : ['#9a6b3f', '#6f4a28']); rr(462, 18, 396, 450, 10); c.fill(); c.save(); rr(462, 18, 396, 450, 10); c.clip(); c.strokeStyle = 'rgba(40,20,5,.25)'; for (let i = 0; i < 30; i++) { c.lineWidth = 1 + (i % 3); c.beginPath(); c.moveTo(462, 30 + i * 15); c.bezierCurveTo(600, 20 + i * 15 + Math.sin(i) * 8, 720, 40 + i * 15, 860, 28 + i * 15); c.stroke(); } c.restore();
  M.schatten(c, bx + 10, by + R + 8, R * 2, 14, .35);
  c.fillStyle = rgr(bx - 50, by - 60, 10, R + 12, ['#f6e3a0', '#c39a3c', '#6f5318']); c.beginPath(); c.arc(bx, by, R + 12, 0, 7); c.fill();
  c.fillStyle = rgr(bx + 30, by + 40, 10, R, ['#ffffff', '#f8f5ec', '#e2dccb']); c.beginPath(); c.arc(bx, by, R - 2, 0, 7); c.fill();
  c.strokeStyle = '#1f2937'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, R - 22, wi(960) - Math.PI / 2, wi(1060) - Math.PI / 2); c.stroke();
  for (let q = 960; q <= 1060; q += 2) { const a = wi(q) - Math.PI / 2, l = q % 10 ? 7 : 15; c.lineWidth = q % 10 ? 1 : 2; linie(bx + Math.cos(a) * (R - 22), by + Math.sin(a) * (R - 22), bx + Math.cos(a) * (R - 22 - l), by + Math.sin(a) * (R - 22 - l));
    if (!(q % 20)) txt(String(q), bx + Math.cos(a) * (R - 52), by + Math.sin(a) * (R - 52) + 5, { px: 14, fett: 1, al: 'center', farbe: '#1f2937' }); }
  [['Sturm', 968], ['Regen', 988], ['Veränderlich', 1010], ['Schön', 1030], ['Sehr trocken', 1050]].forEach(([s, q]) => { const a = wi(q) - Math.PI / 2; c.save(); c.translate(bx + Math.cos(a) * (R - 10), by + Math.sin(a) * (R - 10)); c.rotate(a + Math.PI / 2); txt(s, 0, 4, { px: 12, al: 'center', farbe: '#7c2d12', fett: 1 }); c.restore(); });
  txt('hPa', bx, by + 52, { px: 15, al: 'center', farbe: '#374151', fett: 1 });
  const zeiger = (q, farbe, br, lg) => { const a = wi(q) - Math.PI / 2; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 4; c.shadowOffsetY = 2; c.strokeStyle = farbe; c.lineCap = 'round'; c.lineWidth = br; linie(bx - Math.cos(a) * 30, by - Math.sin(a) * 30, bx + Math.cos(a) * lg, by + Math.sin(a) * lg); c.restore(); };
  zeiger(S.pRef, '#b98f33', 3, R - 30); zeiger(p, '#111827', 4, R - 24); c.fillStyle = M.metall(c, bx - 9, 0, 18, 0, false, 'messing'); c.beginPath(); c.arc(bx, by, 9, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(bx - 55, by - 70, 60, 30, -.6, 0, 7); c.fill();
  schild(`Luftdruck: ${p} hPa`, 480, 420, { px: 16 }); const dif = p - S.pRef; schild(dif < -1 ? 'fällt → eher schlechteres Wetter' : dif > 1 ? 'steigt → eher besseres Wetter' : 'gleichbleibend', 480, 456, { px: 14 });
  /* Blick ins Innere: Vidie-Dose */ const ix = 470, iy = 486, iw = 380, ih = 262; karte(ix, iy, iw, ih); txt('Blick ins Innere', ix + 14, iy + 26, { px: 16, fett: 1 });
  const dh2 = 34 - (p - 960) / 100 * 18, dy0 = iy + 200, dx0 = ix + 40;
  c.fillStyle = M.metall(c, 0, dy0, 0, 12, true); c.fillRect(ix + 20, dy0, 220, 12);
  c.beginPath(); c.moveTo(dx0, dy0); for (let i = 0; i <= 10; i++) c.lineTo(dx0 + 10 + i * 14, dy0 - dh2 - (i % 2 ? 3 : 0)); c.lineTo(dx0 + 160, dy0); c.closePath(); c.fillStyle = M.metall(c, dx0, 0, 160, 0, false, 'chrom'); c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = 'rgba(0,0,0,.1)'; txt('luftleere Dose (Vidie-Dose)', dx0 + 80, dy0 + 32, { px: 13, al: 'center' });
  const top = dy0 - dh2 - 2; c.strokeStyle = '#6b7280'; c.lineWidth = 3; linie(dx0 + 80, top, dx0 + 80, top - 30); linie(dx0 + 80, top - 30, dx0 + 250, iy + 80 + dh2 * .8);
  c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(dx0 + 250, iy + 80 + dh2 * .8, 4, 0, 7); c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 1.5; linie(dx0 + 250, iy + 80 + dh2 * .8, dx0 + 290, iy + 70); c.beginPath(); c.arc(dx0 + 300, iy + 70, 10, 0, 7); c.stroke();
  txt('Hebel und Kette drehen den Zeiger', dx0 + 120, iy + 60, { px: 13 });
  for (let i = 0; i < 5; i++) { const xx = dx0 + 20 + i * 30; pfeil(xx, top - 52, xx, top - 30 + (p - 1013) * .06, 'rgba(37,99,235,.8)', 2); }
  txt('Luftdruck drückt die Dose zusammen', dx0, iy + 98 + 0, { px: 13, farbe: '#2563eb', fett: 1 });
};

// ---------- Teil 1d: Beaufort-Skala ----------
// See in Blickrichtung (Perspektive): Wellenreihen werden zum Betrachter hin größer, ab Stufe 4 Schaumkronen
const seeFlaeche = (x0, x1, yH, yB, b) => { const d = dk(); c.fillStyle = vl(0, yH, 0, yB, d ? ['#4d6f8c', '#244a68', '#123049'] : ['#8fb6d3', '#3f7fae', '#1d5683']); c.fillRect(x0, yH, x1 - x0, yB - yH);
  const r = zuf(13); for (let i = 0; i < 26; i++) { const t = i / 25, y = yH + (yB - yH) * Math.pow(t, 1.7), amp = (.4 + b * .9) * (.15 + t * 1.2), wl = 30 + t * 130, ph = r() * 6, sp = 1 + b * .12;
    const fl = x => y + Math.sin(x / wl * 6.283 - T * sp * 2 + ph) * amp;
    c.strokeStyle = d ? 'rgba(10,25,40,.45)' : 'rgba(10,40,70,.3)'; c.lineWidth = 1 + t * 2.5; c.beginPath(); for (let x = x0; x <= x1; x += 5) c.lineTo(x, fl(x) + amp * .6); c.stroke();
    c.strokeStyle = d ? 'rgba(200,225,245,.25)' : 'rgba(255,255,255,.35)'; c.lineWidth = .8 + t * 1.5; c.beginPath(); for (let x = x0; x <= x1; x += 5) c.lineTo(x, fl(x) - amp * .2); c.stroke();
    if (b >= 4) for (let x = x0 + r() * 40; x < x1; x += wl * (1.4 - b * .06) + r() * 40) { const s = Math.sin(x / wl * 6.283 - T * sp * 2 + ph); if (s < -.2) continue;
      c.fillStyle = `rgba(255,255,255,${Math.min(.95, (b - 3) * .14 + .2) * (s + .2)})`; c.beginPath(); c.ellipse(x, fl(x) - amp * .45, (3 + b * .9) * (.35 + t), (.7 + b * .12) * (.35 + t), 0, 0, 7); c.fill(); c.fillRect(x, fl(x) - amp * .45, (8 + b * 2) * (.35 + t), .8 + t); } }
  if (b >= 8) { c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 30; i++) { const x = x0 + ((i * 97 + T * 160) % (x1 - x0)), y = yH + 20 + (i * 53) % (yB - yH - 20); c.beginPath(); c.ellipse(x, y, 30 + b * 3, 2, -.05, 0, 7); c.fill(); } } };
const malBeaufort = () => { const b = S.bft, v = kmh(b), hz = 470, d = dk(), wind = b;
  himmel(BX, BY, BB, hz - BY + 4); if (b <= 3) sonne(120, 90, 24);
  const wz = (v * .9 + 4) * T; for (let i = 0; i < 5; i++) { const x = ((i * 260 + wz) % 1200) - 220; wolke(b >= 7 ? 'congestus' : 'cumulus', x, 140 + (i % 3) * 36, 170 + (i % 2) * 60, 80 + (i % 2) * 30, 20 + i, b >= 9 ? .9 : 1); }
  if (b >= 8) { c.fillStyle = 'rgba(50,60,80,.28)'; c.fillRect(BX, BY, BB, hz - BY); }
  seeFlaeche(BX, BX + BB, hz, BY + BHH, b);
  /* Land im Vordergrund links mit Strand */ c.beginPath(); c.moveTo(BX, hz); for (let x = BX; x <= 640; x += 8) c.lineTo(x, hz - 58 * (.6 + .25 * Math.sin(x * .013 + 1) + .15 * Math.sin(x * .031)) * Math.min(1, (640 - x) / 160)); c.lineTo(640, hz); c.closePath(); c.fillStyle = d ? '#2f4a3a' : '#9dbb8f'; c.fill();
  const ufer = [[BX, hz], [520, hz], [600, 560], [650, 660], [690, BY + BHH]]; c.beginPath(); c.moveTo(BX, BY + BHH); ufer.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = d ? '#8a7a5a' : '#e2cf9c'; c.fill();
  c.beginPath(); c.moveTo(BX, BY + BHH); [[BX, hz], [500, hz], [570, 560], [612, 660], [645, BY + BHH]].forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.save(); c.clip(); wiese(BX, hz - 4, 660, BY + BHH - hz + 4); c.restore();
  /* Baum: biegt sich, ab Stufe 10 entwurzelt */ const kipp = b >= 10 ? (b - 9) * .28 : 0, bx = 170, by = 668;
  c.save(); if (kipp) { c.translate(bx + 22, by); c.rotate(kipp); c.translate(-(bx + 22), -by); }
  const biege = Math.pow(b / 12, 1.4) * 70 + Math.sin(T * (1 + b * .4)) * (b * 1.7), kr = baum(bx, by, 300, kipp ? 30 : biege, 2, { wind: 1 }); c.restore();
  if (kipp) { c.fillStyle = vl(0, by - 50, 0, by + 10, ['#6b4f36', '#3b2a1c']); c.beginPath(); c.ellipse(bx - 10, by - 12, 18, 44, kipp, 0, 7); c.fill(); c.strokeStyle = '#3b2a1c'; c.lineWidth = 2; for (let i = 0; i < 6; i++) linie(bx - 10, by - 30 + i * 8, bx - 34 - i * 2, by - 40 + i * 12); }
  if (b >= 4) { const r = zuf(9); for (let i = 0; i < b * 5; i++) { const ph = (r() + T * (.2 + b * .05)) % 1, x = kr[0] + 40 + ph * (360 + b * 30), y = kr[1] - 30 + r() * 120 + Math.sin(ph * 10 + i) * 14 + ph * 50; c.fillStyle = r() < .5 ? '#65a30d' : '#a16207'; c.beginPath(); c.ellipse(x, y, 4, 2.2, ph * 9, 0, 7); c.fill(); } }
  if (b >= 8) { c.strokeStyle = '#4a3524'; c.lineWidth = 3.5; c.lineCap = 'round'; const ph = (T * .4) % 1, x = kr[0] + 60 + ph * 320, y = kr[1] + 20 + ph * 90; linie(x, y, x + 26 * Math.cos(T * 5), y + 26 * Math.sin(T * 5)); }
  const sch = haus(330, 600, 120, 80); if (b >= 9) { const r = zuf(5); for (let i = 0; i < (b - 8) * 5; i++) { const ph = (r() + T * .5) % 1; c.fillStyle = '#a0402a'; c.save(); c.translate(400 + ph * 300, 470 - ph * 40 + Math.sin(ph * 12) * 14); c.rotate(ph * 12); c.fillRect(-6, -3.5, 12, 7); c.restore(); } }
  rauch(sch[0], sch[1], wind);
  fahne(520, 700, 240, b);
  txt(`Stärke ${b}: ${BFT[b][1]}`, BX + 24, BY + 40, { px: 26, fett: 1, farbe: '#fff', halo: 's' });
  txt(b === 12 ? 'ab 118 km/h' : b === 0 ? 'unter 1 km/h' : `${BFT[b][2]}–${BFT[b][3]} km/h`, BX + 24, BY + 70, { px: 18, fett: 1, farbe: '#fff', halo: 's' });
  umbruch(BFT[b][4], BX + 24, BY + 98, 480, 22, { px: 16, farbe: '#fff', halo: 's' });
  if (b >= 6) txt(b >= 9 ? '⚠ Sturm: Gebäude aufsuchen, Wald meiden' : '⚠ Vorsicht im Freien', BX + 24, 744, { px: 18, fett: 1, farbe: '#fde68a', halo: 's' });
};

// ---------- Teil 2a: aufsteigende Luft, Taupunkt, Wolkenbildung ----------
const tdB = () => Math.min(S.Td, S.T0), basis = () => Math.max(0, 125 * (S.T0 - tdB()));                      /* Wolkenuntergrenze in m (Faustregel) */
const tPaket = hm => { const hb = basis(); return hm <= hb ? S.T0 - .01 * hm : S.T0 - .01 * hb - .006 * (hm - hb); };
const tdPaket = hm => { const hb = basis(); return hm <= hb ? tdB() - .002 * hm : tPaket(hm); };
let wolkeWuchs = 0;
const malAufstieg = dt => { const gy = 700, Y = hm => gy - hm * .19, hb = basis(), d = dk();
  if (S.steigt) { S.hz += dt * 260; if (S.hz > 3000) { S.hz = 0; } } if (S.hz >= hb && hb <= 3000) wolkeWuchs = Math.min(1, wolkeWuchs + dt * .5);
  himmel(BX, BY, 500, gy - BY); sonne(400, 60, 22); huegel(BX, 500, gy, 60, 21, d ? '#2f4a3a' : '#a6c39a');
  wiese(BX, gy, 500, 60, { trocken: 1 }); c.strokeStyle = 'rgba(255,214,150,.4)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = 200 + i * 40, ph = (T * .5 + i * .37) % 1; c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(x + Math.sin(k * 1.4 + T * 4) * 4, gy - 6 - ph * 40 - k * 5); c.stroke(); }
  /* Höhenachse */ c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; linie(84, Y(0), 84, Y(3000));
  for (let hm = 0; hm <= 3000; hm += 500) { linie(78, Y(hm), 90, Y(hm)); txt(z(hm, 0) + ' m', 74, Y(hm) + 5, { px: 13, fett: 1, al: 'right', farbe: '#fff', halo: 's' }); }
  /* Wolke an der Untergrenze */ if (hb <= 3000) { const yb = Y(hb), g = .35 + wolkeWuchs * .65, ww = 260 * g, wh = 70 + 120 * wolkeWuchs; wolke('congestus', 280 - ww / 2, yb - wh * .94, ww, wh, 31, Math.min(1, wolkeWuchs * 1.5));
    c.save(); c.setLineDash([8, 6]); c.strokeStyle = '#fde68a'; c.lineWidth = 2; linie(70, yb, 500, yb); c.restore(); txt('Wolkenuntergrenze ≈ ' + z(Math.round(hb / 10) * 10, 0) + ' m', 380, yb + 20, { px: 14, fett: 1, al: 'center', farbe: '#fde68a', halo: 's' }); }
  /* Luftpaket */ const hm = S.hz, py = Y(hm) - 34, pr = 34 * Math.pow(1013 / (1013 * Math.exp(-hm / 8400)), 1 / 3), tp = tPaket(hm), inW = hm >= hb;
  c.fillStyle = rgr(280 - pr * .3, py - pr * .3, 2, pr, [inW ? 'rgba(255,255,255,.7)' : 'rgba(255,220,200,.4)', inW ? 'rgba(230,236,244,.55)' : rgb(mische(KALT, WARM, (tp + 5) / 30), .25), 'rgba(255,255,255,.15)']); c.beginPath(); c.arc(280, py, pr, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.setLineDash([5, 4]); c.stroke(); c.setLineDash([]);
  txt(z(tp, 1) + ' °C', 280, py + 6, { px: 16, fett: 1, al: 'center', farbe: '#fff', halo: 's' });
  for (let i = 0; i < 3; i++) { const yy = py + pr + 10 + i * 12; c.strokeStyle = `rgba(255,255,255,${.5 - i * .15})`; c.lineWidth = 2; linie(270, yy, 280, yy - 6); linie(290, yy, 280, yy - 6); }
  etikett('Luftpaket: dehnt sich beim\nAufsteigen aus und kühlt ab', 330, Math.min(gy - 90, py + 70), 280 + pr * .7, py + pr * .5, { bild: 1, px: 14 });
  /* Diagramm Höhe – Temperatur */ const dx = 520, dw = 340, X = t => dx + 50 + (t + 10) / 45 * (dw - 70);
  karte(dx, BY, dw + 2, BHH); txt('Temperatur des Luftpakets', dx + 16, BY + 30, { px: 17, fett: 1 });
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; for (let t = -10; t <= 35; t += 5) linie(X(t), Y(0), X(t), Y(3000)); for (let q = 0; q <= 3000; q += 500) linie(X(-10), Y(q), X(35), Y(q));
  c.strokeStyle = L.farbe('text'); c.lineWidth = 1.5; linie(X(-10), Y(0), X(35), Y(0)); linie(X(-10), Y(0), X(-10), Y(3000));
  for (let t = -10; t <= 35; t += 10) txt(t + ' °C', X(t), Y(0) + 20, { px: 12, al: 'center' }); for (let q = 0; q <= 3000; q += 1000) txt(q + ' m', X(-10) - 6, Y(q) + 4, { px: 12, al: 'right' });
  const kurve = (f, farbe, strich) => { c.save(); c.strokeStyle = farbe; c.lineWidth = 3; if (strich) c.setLineDash([8, 5]); c.beginPath(); for (let q = 0; q <= 3000; q += 50) { const x = X(L.clamp(f(q), -10, 35)), y = Y(q); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); };
  kurve(tPaket, '#dc2626'); kurve(tdPaket, '#2563eb', 1);
  if (hb <= 3000) { c.fillStyle = 'rgba(148,163,184,.2)'; c.fillRect(X(-10), Y(3000), X(35) - X(-10), Y(hb) - Y(3000)); txt('Wolke', X(30), Y(Math.min(3000, hb + 150)), { px: 14, fett: 1, al: 'center', farbe: L.farbe('muted') }); c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(X(tPaket(hb)), Y(hb), 7, 0, 7); c.fill(); }
  c.fillStyle = '#dc2626'; c.beginPath(); c.arc(X(tp), Y(hm), 6, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  txt('Temperatur', X(S.T0) + 8, Y(150), { px: 13, fett: 1, farbe: '#dc2626' }); txt('Taupunkt', X(tdB()) - 8, Y(150), { px: 13, fett: 1, farbe: '#2563eb', al: 'right' });
  const bz = BY + 60; txt('trocken: −1 °C je 100 m', dx + 16, bz, { px: 14, farbe: '#dc2626', fett: 1 }); txt('in der Wolke: −0,6 °C je 100 m', dx + 16, bz + 20, { px: 14, farbe: '#dc2626' });
  txt('Taupunkt sinkt: −0,2 °C je 100 m', dx + 16, bz + 40, { px: 14, farbe: '#2563eb' });
  txt(`Höhe ${z(Math.round(hm / 10) * 10, 0)} m:  ${z(tp, 1)} °C`, dx + 16, Y(0) + 46, { px: 15, fett: 1 });
  txt(inW ? 'Kondensation → Wolke' : `${z(Math.max(0, tp - tdPaket(hm)), 1)} °C über dem Taupunkt`, dx + 200, Y(0) + 46, { px: 13, farbe: inW ? '#d97706' : L.farbe('muted'), fett: 1 });
};
const lupeKondensation = y => { const cx = KX + KB / 2, cy = y + 90, R = 78; if (cy + R > BY + BHH - 30) return;
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.fillStyle = dk() ? '#1e293b' : '#eef4fb'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  c.strokeStyle = L.farbe('line'); linie(cx - R, cy, cx + R, cy); const r = zuf(17);
  for (let i = 0; i < 26; i++) { const x = cx - R + r() * 2 * R, yy = cy + 8 + r() * (R - 12); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(x + Math.sin(T * 4 + i) * 3, yy, 3, 0, 7); c.fill(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(x + Math.sin(T * 4 + i) * 3 - 3, yy - 2, 1.6, 0, 7); c.arc(x + Math.sin(T * 4 + i) * 3 + 3, yy - 2, 1.6, 0, 7); c.fill(); }
  for (let i = 0; i < 5; i++) { const x = cx - 50 + i * 25, yy = cy - 30 - (i % 2) * 18; c.fillStyle = '#78716c'; c.beginPath(); c.arc(x, yy, 3, 0, 7); c.fill(); c.fillStyle = 'rgba(96,165,250,.55)'; c.beginPath(); c.arc(x, yy, 10, 0, 7); c.fill(); c.strokeStyle = 'rgba(37,99,235,.6)'; c.lineWidth = 1; c.stroke(); }
  c.restore(); c.strokeStyle = '#64748b'; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  txt('oben: Tröpfchen um Staubteilchen', cx, cy - R - 10, { px: 13, al: 'center', fett: 1 }); txt('unten: unsichtbarer Wasserdampf (Gas)', cx, cy + R + 18, { px: 13, al: 'center', fett: 1 }); };

// ---------- Teil 2b: Wolkenarten ----------
const WOLKEN = {
  cirrus: { t: 'Cirrus (Federwolke)', x: ['lat. cirrus = Haarlocke, Faser. Weiße, faserige Wolke in großer Höhe (etwa 6–12 km).', 'Besteht aus Eiskristallen, denn dort ist es sehr kalt (unter −30 °C).', 'Ziehen Cirren auf und verdichten sich, kündigt sich oft eine Warmfront an: Regen in den nächsten ein bis zwei Tagen ist möglich.'] },
  stratus: { t: 'Stratus (Schichtwolke)', x: ['lat. stratus = ausgebreitet. Graue, gleichmäßige Wolkendecke, tief (unter 2 km), manchmal bis auf den Boden: dann ist es Nebel.', 'Besteht aus Wassertröpfchen. Bringt höchstens Nieselregen.', 'Entsteht, wenn eine ganze Luftschicht langsam abkühlt, z. B. bei ruhigem Herbstwetter.'] },
  cumulus: { t: 'Cumulus (Haufenwolke)', x: ['lat. cumulus = Haufen. Blumenkohlartig, oben weiß und gewölbt, unten flach und grau. Untergrenze meist 0,5–2 km.', 'Entsteht, wenn warme Luft über dem sonnenbeschienenen Boden aufsteigt und bis zum Taupunkt abkühlt (Wolkenbildung wie im Versuch „Aufsteigende Luft“).', 'Kleine Cumuli = Schönwetterwolken. Wachsen sie stark in die Höhe, können Schauer entstehen.'] },
  cb: { t: 'Cumulonimbus (Gewitterwolke)', x: ['lat. nimbus = Regenwolke. Riesige Haufenwolke vom unteren Bereich (ca. 1 km) bis an die Obergrenze des Wetters (Tropopause, bei uns etwa 11 km).', 'Oben breitet sie sich als „Amboss“ aus Eiskristallen aus. In ihr gibt es starke Aufwinde.', 'Bringt Gewitter mit Blitz und Donner, Starkregen, Hagel und Sturmböen.', '!Bei Gewitter: Gebäude oder Auto aufsuchen, nicht unter einzelne Bäume stellen, Wasser und Anhöhen verlassen.'] },
  tropo: { t: 'Tropopause', x: ['Obergrenze der untersten Luftschicht (Troposphäre), bei uns in etwa 11 km Höhe.', 'Fast alles Wetter spielt sich darunter ab. Darüber nimmt die Temperatur nicht mehr ab – aufsteigende Luft kommt nicht weiter und breitet sich aus (Amboss der Gewitterwolke).'] } };
const malArten = () => { const gy = 700, Y = km => gy - km * 48, d = dk();
  himmel(BX, BY, BB, gy - BY); huegel(BX, BB, gy, 60, 31, d ? '#2c4636' : '#9fbc90'); wiese(BX, gy, BB, 60);
  for (let i = 0; i < 5; i++) baum(80 + i * 50 + (i % 2) * 12, gy + 6, 50 + (i * 13 % 18), 0, i + 40);
  haus(420, gy + 4, 60, 40); for (let i = 0; i < 4; i++) tanne(700 + i * 30, gy + 6, 60 + i * 7, 0, i + 9);
  /* Höhenachse */ c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; linie(80, Y(0), 80, Y(13));
  for (let km = 0; km <= 13; km++) { linie(74, Y(km), 86, Y(km)); if (!(km % 2) || km === 11) txt(km + ' km', 70, Y(km) + 5, { px: 13, fett: 1, al: 'right', farbe: '#fff', halo: 's' }); }
  c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; linie(90, Y(11), BX + BB, Y(11)); c.restore(); txt('Tropopause', 96, Y(11) - 8, { px: 14, fett: 1, farbe: '#fff', halo: 's' }); ziel('tropo', 140, Y(11), 26);
  c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(BX, Y(11), BB, 4);
  wolke('cirrus', 80, Y(9.6), 380, 70, 4); wolke('cirrus', 230, Y(8.4), 240, 48, 9, .8);
  wolke('stratus', 30, Y(1.6), 340, 50, 5); c.fillStyle = 'rgba(120,130,145,.18)'; c.fillRect(BX, Y(1.0), 360, Y(0) - Y(1.0));
  wolke('cumulus', 360, Y(2.6), 150, 70, 6);
  const cbx = 520, cbw = 340, cbt = Y(11.4), cbb = Y(1.1), cbh = (cbb - cbt) / .97; wolke('cb', cbx, cbt, cbw, cbh, 8);
  regen(cbx + 40, cbx + 250, cbb, gy, 1.4, 'regen', -10); regen(cbx + 120, cbx + 200, cbb, gy, .5, 'hagel');
  const fl = (T % 6); if (fl < .12 || (fl > .25 && fl < .32)) { c.fillStyle = 'rgba(220,225,255,.18)'; c.fillRect(BX, BY, BB, BHH); blitz(cbx + 170, cbb, gy - 4, Math.floor(T / 6) + 3); }
  const tags = [['cirrus', 'Cirrus', 400, Y(9.4), 260, Y(9.2)], ['stratus', 'Stratus', 100, Y(1.9), 160, Y(1.25)], ['cumulus', 'Cumulus', 420, Y(3.1), 430, Y(2.2)], ['cb', 'Cumulonimbus', 600, Y(6), 670, Y(6)]];
  for (const [id, n, x, y, zx, zy] of tags) { const an = S.auswahl === id; schild(n, x, y, { px: 16, grund: an ? 'rgba(245,158,11,.92)' : undefined, farbe: an ? '#1f2937' : undefined }); ziel(id, zx, zy, 60); ziel(id, x + 40, y - 10, 40); tippPunkt(x - 12, y - 10, an); }
  txt('Antippen: Wolkenart erklären', 96, BY + 30, { px: 15, fett: 1, farbe: '#fff', halo: 's' });
};

// ---------- Teil 2c: Niederschlag ----------
const schneeflocke = (x, y, r, w = 0) => { c.save(); c.translate(x, y); c.rotate(w); c.strokeStyle = dk() ? '#e0f2fe' : '#3b82f6'; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); c.lineWidth = r * .08; linie(0, 0, 0, -r);
    for (let k = 1; k <= 3; k++) { const a = -r * (.28 + k * .2), l = r * (.32 - k * .06); c.lineWidth = r * .05; linie(0, a, l * .85, a - l * .5); linie(0, a, -l * .85, a - l * .5); } c.restore(); }
  c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(0, 0, r * .1, 0, 7); c.fill(); c.restore(); };
const malNieder = () => { const art = S.nieder, gy = 700, d = dk(), Y = km => gy - km * 52;
  himmel(BX, BY, 480, gy - BY); const ng = art === 'schnee' ? -.05 : art === 'hagel' ? 3.6 : 1.6, tB = art === 'schnee' ? -2 : art === 'hagel' ? 24 : 8;
  if (art === 'schnee') { c.fillStyle = 'rgba(230,236,244,.25)'; c.fillRect(BX, BY, 480, gy - BY); }
  huegel(BX, 480, gy, 50, 7, art === 'schnee' ? (d ? '#9aa7b4' : '#eef2f6') : d ? '#2f4a3a' : '#a6c39a');
  if (art === 'schnee') { c.fillStyle = vl(0, gy - 3, 0, gy + 60, ['#ffffff', '#dfe7ef']); c.fillRect(BX, gy - 3, 480, 63); } else wiese(BX, gy, 480, 60, { trocken: art === 'hagel' ? 1 : 0 });
  if (art === 'schnee') for (let i = 0; i < 4; i++) { tanne(120 + i * 90, gy + 4, 70, 0, i + 3); c.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(120 + i * 90, gy - 20 - k * 12, 14 - k * 3, 3, 0, 0, 7); c.fill(); } }
  else for (let i = 0; i < 3; i++) baum(110 + i * 140, gy + 6, 70, 0, i + 11);
  /* Wolke */ if (art === 'hagel') wolke('cb', 40, Y(11.6), 420, (Y(1) - Y(11.6)) / .97, 14); else wolke('nimbo', 20, Y(6), 460, Y(1) - Y(6) + 10, 15);
  const wb = art === 'hagel' ? Y(1) : Y(1) + 5;
  /* Nullgradgrenze */ if (ng > 0) { c.save(); c.setLineDash([10, 6]); c.strokeStyle = '#fde68a'; c.lineWidth = 2.5; linie(BX, Y(ng), 490, Y(ng)); c.restore(); txt('0 °C-Grenze (≈ ' + z(ng * 1000, 0) + ' m)', 30, Y(ng) - 8, { px: 14, fett: 1, farbe: '#fde68a', halo: 's' }); }
  /* Höhenachse */ c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; linie(470, Y(0), 470, Y(12)); for (let km = 0; km <= 12; km += 2) { linie(464, Y(km), 476, Y(km)); txt(km + ' km', 460, Y(km) + 5, { px: 12, al: 'right', fett: 1, farbe: '#fff', halo: 's' }); }
  if (art === 'regen') { regen(60, 430, wb, gy, 1.2, 'regen', -12); const r = zuf(3); for (let i = 0; i < 40; i++) { const ph = (r() + T * .08) % 1, x = 60 + r() * 370, y = Y(5.5) + ph * (Y(ng) - Y(5.5)); schneeflocke(x, y, 4, T + i); } }
  else if (art === 'schnee') { const r = zuf(5); for (let i = 0; i < 90; i++) { const ph = (r() + T * .05) % 1, x = 40 + r() * 420 + Math.sin(T * 1.5 + i) * 8, y = Y(5.5) + ph * (gy - Y(5.5)); schneeflocke(x, y, 4.5, T * .5 + i); } }
  else { regen(90, 330, wb, gy, 1.2, 'regen', -8); regen(150, 290, wb, gy, .45, 'hagel', -4);
    /* Aufwind */ for (let i = 0; i < 3; i++) { const x = 228 + i * 38; bogen([[x, Y(1.2)], [x - 6, Y(4)], [x - 10, Y(7.5)]], 'rgba(239,68,68,.75)', 7); } txt('starker Aufwind', 210, Y(8.4), { px: 15, fett: 1, farbe: '#fff', halo: 's' });
    /* Hagelkorn auf seiner Bahn */ const ph = (T * .12) % 1, kreis = ph * 3 * Math.PI * 2, hx = 240 + Math.sin(kreis) * 45 - ph * 50, hy = Y(4.5 + Math.cos(kreis) * 2.6 * (1 - ph * .3)) + ph * 40, hr = 4 + ph * 9;
    c.fillStyle = rgr(hx - hr * .3, hy - hr * .3, 1, hr, ['#ffffff', '#dbeafe', '#93a7bf']); c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke(); etikett('Hagelkorn wird mehrmals\nauf- und abgewirbelt', 60, Y(1.9), hx, hy, { bild: 1, px: 14 }); }
  thermo(40, gy - 20, tB, { h: 70, text: 'Boden ' });
  /* rechts: Lupe */ const lx = 500, lw = 362; karte(lx, BY, lw, BHH); const cx = lx + lw / 2;
  if (art === 'regen') { txt('Vom Wolkentröpfchen zum Regentropfen', lx + 16, BY + 30, { px: 17, fett: 1 });
    c.fillStyle = 'rgba(96,165,250,.55)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(lx + 40 + (i % 8) * 16, BY + 70 + Math.floor(i / 8) * 16, 2.5, 0, 7); c.fill(); }
    txt('Wolkentröpfchen ≈ 0,01 mm', lx + 180, BY + 82, { px: 14 }); txt('schweben in der Luft', lx + 180, BY + 100, { px: 14, farbe: L.farbe('muted') });
    const tr = (x, y, r) => { c.fillStyle = rgr(x - r * .3, y - r * .3, 1, r, ['#eff6ff', '#60a5fa', '#1d4ed8']); c.beginPath(); c.moveTo(x, y - r * 1.5); c.bezierCurveTo(x + r * .3, y - r, x + r, y - r * .2, x + r, y + r * .2); c.arc(x, y + r * .2, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * .2, x - r * .3, y - r, x, y - r * 1.5); c.fill(); };
    tr(lx + 60, BY + 170, 16); txt('Regentropfen ≈ 0,5–5 mm', lx + 100, BY + 168, { px: 14 }); txt('fast eine Million Tröpfchen', lx + 100, BY + 186, { px: 14, farbe: L.farbe('muted') });
    let y = BY + 230; for (const s of ['In unserer Gegend fallen die meisten Regentropfen zuerst als Schnee oder Eiskristalle aus dem oberen, kalten Teil der Wolke.', 'Eiskristalle wachsen in der Wolke auf Kosten der unterkühlten Tröpfchen, werden schwer und fallen.', 'Unter der Nullgradgrenze schmelzen sie zu Regentropfen.', 'In warmen Wolken stoßen Tröpfchen zusammen und wachsen so zu Tropfen.'])
      y = umbruch('• ' + s, lx + 16, y, lw - 32, 21, { px: 15 }) + 8;
    for (let i = 0; i < 3; i++) schneeflocke(lx + 60 + i * 50, BY + 560, 14, i); pfeil(lx + 200, BY + 560, lx + 240, BY + 560, '#94a3b8', 3); tr(lx + 280, BY + 565, 14); txt('schmilzt unter 0 °C-Grenze', lx + 16, BY + 610, { px: 14, farbe: L.farbe('muted') }); }
  else if (art === 'schnee') { txt('Eiskristall und Schneeflocke', lx + 16, BY + 30, { px: 17, fett: 1 }); schneeflocke(cx, BY + 170, 100, 0);
    let y = BY + 300; for (const s of ['Eiskristalle wachsen in der Wolke aus Wasserdampf. Sie sind immer sechseckig, weil sich die Wassermoleküle im Eis so anordnen.', 'Viele Kristalle haken sich zu Schneeflocken zusammen (meist wenige Millimeter, bis über 1 cm).', 'Liegt die Nullgradgrenze sehr tief (am Boden), schmelzen die Flocken nicht und es schneit.', 'Ist es knapp über 0 °C, fällt Schneeregen.'])
      y = umbruch('• ' + s, lx + 16, y, lw - 32, 21, { px: 15 }) + 8; }
  else { txt('Hagelkorn im Schnitt', lx + 16, BY + 30, { px: 17, fett: 1 }); const hy = BY + 170, R = 90;
    for (let i = 6; i >= 0; i--) { const rr2 = R * (i + 1) / 7 + Math.sin(i * 2.3) * 3; c.fillStyle = i % 2 ? (dk() ? '#b4c6d8' : '#f1f5f9') : (dk() ? '#7f9bb8' : '#cbdbe9'); c.beginPath(); for (let a = 0; a <= 6.3; a += .2) { const q = rr2 * (1 + Math.sin(a * 3 + i) * .03); c.lineTo(cx + Math.cos(a) * q, hy + Math.sin(a) * q); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(71,85,105,.35)'; c.lineWidth = 1; c.stroke(); }
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(cx, hy, 9, 0, 7); c.fill(); txt('Kern (Graupel)', cx + 100, hy - 60, { px: 13 }); c.strokeStyle = L.farbe('muted'); linie(cx + 98, hy - 64, cx + 8, hy - 4);
    txt('Schalen aus klarem und milchigem Eis', cx, hy + R + 22, { px: 13, al: 'center' });
    let y = BY + 300; for (const s of ['Hagel entsteht nur in Gewitterwolken (Cumulonimbus) mit starken Aufwinden.', 'Eisteilchen werden immer wieder nach oben gerissen. Dabei frieren unterkühlte Tröpfchen an – Schicht für Schicht wie bei einer Zwiebel.', 'Wenn das Korn zu schwer ist, fällt es heraus. Es ist so groß, dass es auch durch warme Luft nicht ganz schmilzt – deshalb hagelt es vor allem im Sommer.', 'Hagel: Körner ab 5 mm, selten größer als ein Tischtennisball.'])
      y = umbruch('• ' + s, lx + 16, y, lw - 32, 21, { px: 15 }) + 8; }
};

// ---------- Teil 2d: Warm- und Kaltfront im Querschnitt ----------
const malFront = () => { const gy = 610, d = dk(), xk = 300, xw = 620, sel = S.front;
  himmel(BX, BY, BB, gy - BY);
  const kaltL = [[BX, gy], [xk, gy], [xk - 36, gy - 120], [xk - 110, gy - 300], [BX, gy - 360]], kaltR = [[xw, gy], [BX + BB, gy - 200], [BX + BB, gy]];
  c.fillStyle = 'rgba(251,146,60,.09)'; c.fillRect(BX, BY, BB, gy - BY);
  c.fillStyle = 'rgba(59,130,246,.26)'; c.beginPath(); kaltL.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
  c.beginPath(); kaltR.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
  /* Frontflächen */ c.lineWidth = 3; c.strokeStyle = '#1d4ed8'; c.beginPath(); c.moveTo(xk, gy); c.quadraticCurveTo(xk - 30, gy - 150, xk - 110, gy - 300); c.stroke(); c.strokeStyle = '#dc2626'; linie(xw, gy, BX + BB, gy - 200);
  if (sel === 'kalt') markiert(xk - 40, gy - 150, 120, 1); else markiert(xw + 130, gy - 80, 140, 1);
  /* Wolken: Kaltfront mit Cumulonimbus, Warmfront mit Nimbostratus, Altostratus, Cirrostratus, Cirrus */
  wolke('cb', xk - 150, 60, 250, 470, 41); regen(xk - 90, xk + 30, 516, gy, 1.6, 'regen', 8); const fl = T % 5; if (fl < .1) blitz(xk - 30, 520, gy - 4, Math.floor(T / 5));
  wolke('cumulus', 40, 420, 110, 60, 43); wolke('cumulus', 150, 470, 70, 40, 44);
  wolke('nimbo', xw - 80, 420, 270, 150, 45); regen(xw - 60, xw + 160, 560, gy, .9, 'regen', -6);
  wolke('alto', xw + 120, 330, 250, 60, 46); wolke('cirrostratus', xw + 60, 150, 200, 60, 47); wolke('cirrus', xw + 140, 70, 220, 60, 48);
  wolke('stratus', xk + 40, 470, 220, 40, 49, .7);
  /* Frontflächen über den Wolken nachziehen */ c.save(); c.setLineDash([12, 7]); c.lineWidth = 4; c.strokeStyle = '#60a5fa'; c.beginPath(); c.moveTo(xk, gy); c.quadraticCurveTo(xk - 30, gy - 150, xk - 110, gy - 300); c.stroke(); c.strokeStyle = '#f87171'; linie(xw, gy, BX + BB, gy - 200); c.restore();
  txt('Kaltfront', xk - 128, gy - 310, { px: 15, fett: 1, farbe: '#93c5fd', halo: 's' }); txt('Warmfront', xw - 12, gy - 14, { al: 'right', px: 15, fett: 1, farbe: '#fca5a5', halo: 's' });
  /* Luftbewegung */ bogen([[xw + 10, gy - 30], [xw + 110, gy - 95], [xw + 220, gy - 170]], 'rgba(239,68,68,.85)', 8); bogen([[xk + 60, gy - 30], [xk + 10, gy - 140], [xk - 30, gy - 300]], 'rgba(239,68,68,.85)', 8);
  bogen([[60, gy - 40], [190, gy - 40]], 'rgba(37,99,235,.9)', 10); bogen([[xw + 120, gy - 20], [xw + 200, gy - 20]], 'rgba(37,99,235,.7)', 7);
  txt('Zugrichtung der Fronten (meist von West nach Ost)  →', 440, 40, { px: 17, fett: 1, al: 'center', farbe: '#fff', halo: 's' });
  /* Boden */ wiese(BX, gy, BB, 40); for (let i = 0; i < 7; i++) baum(40 + i * 130, gy + 8, 34, 0, 60 + i);
  etikett('Kaltluft schiebt sich\nunter die Warmluft', 30, 340, 120, 400, { bild: 1, px: 15, fett: 1 });
  etikett('Warmluft wird steil\nnach oben gedrückt', xk + 30, 230, xk + 10, 320, { bild: 1, px: 14 });
  etikett('Warmluft gleitet langsam\nauf die Kaltluft auf', xw + 70, 270 + 0, xw + 150, gy - 130, { bild: 1, px: 14 });
  txt('Kaltluft', 90, gy - 70, { px: 18, fett: 1, farbe: '#dbeafe', halo: 's' }); txt('Warmluft (Warmsektor)', (xk + xw) / 2, gy - 60, { px: 18, fett: 1, al: 'center', farbe: '#ffedd5', halo: 's' }); txt('Kaltluft', xw + 150, gy - 40 + 0, { px: 18, fett: 1, farbe: '#dbeafe', halo: 's' });
  [['Cumulonimbus', xk - 40, 120], ['Nimbostratus', xw + 30, 460], ['Altostratus', xw + 200, 345], ['Cirrostratus', xw + 100, 160], ['Cirrus', xw + 250, 85]].forEach(([s, x, y]) => txt(s, x, y, { px: 13, fett: 1, farbe: '#fff', halo: 's' }));
  /* Draufsicht wie auf der Wetterkarte */ const sy = 660; c.fillStyle = d ? '#1f3326' : '#dbe7cf'; c.fillRect(BX, sy - 10, BB, 110);
  txt('So steht es auf der Wetterkarte (von oben gesehen):', 24, sy + 12, { px: 14, fett: 1 });
  frontLinie([[xk, sy + 96], [xk + 8, sy + 20]], 'kalt', 10); frontLinie([[xw, sy + 96], [xw + 8, sy + 20]], 'warm', 10);
  txt('Kaltfront', xk + 26, sy + 64, { px: 15, fett: 1, farbe: '#1d4ed8' }); txt('Warmfront', xw + 26, sy + 64, { px: 15, fett: 1, farbe: '#dc2626' });
  thermo(150, gy - 120, 9, { h: 60, text: '' }); thermo(470, gy - 120, 16, { h: 60, text: '' }); thermo(800, gy - 110, 10, { h: 60, text: '' });
  ziel('kalt', xk - 30, gy - 160, 130); ziel('warm', xw + 130, gy - 90, 150);
};
// Frontlinie mit Symbolen: Dreiecke (Kaltfront), Halbkreise (Warmfront), beides abwechselnd (Okklusion); Symbole zeigen in Zugrichtung (rechts der Laufrichtung)
const frontLinie = (P, art, gr = 9, seite = 1) => { const farbe = art === 'kalt' ? '#1d4ed8' : art === 'warm' ? '#dc2626' : '#7e22ce', Q = P.length > 2 ? glattPunkte(P) : P, cum = laengen(Q), lg = cum[cum.length - 1];
  c.save(); c.lineJoin = 'round'; c.strokeStyle = farbe; c.lineWidth = Math.max(2.5, gr * .28); c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.fillStyle = farbe;
  const ab = gr * 2.6; let k = 0; for (let s = ab * .6; s < lg - gr; s += ab, k++) { const [x, y, w] = aufPfad(Q, s / lg), nx = -Math.sin(w) * -seite, ny = Math.cos(w) * -seite, typ = art === 'okkl' ? (k % 2 ? 'warm' : 'kalt') : art;
    const ex = Math.cos(w), ey = Math.sin(w); c.beginPath();
    if (typ === 'kalt') { c.moveTo(x - ex * gr * .55, y - ey * gr * .55); c.lineTo(x + ex * gr * .55, y + ey * gr * .55); c.lineTo(x - nx * gr * .95, y - ny * gr * .95); }
    else { const a0 = Math.atan2(-ny, -nx); c.arc(x, y, gr * .5, a0 - Math.PI / 2, a0 + Math.PI / 2); }
    c.closePath(); c.fill(); }
  c.restore(); };

// ---------- Karten: vereinfachte Küstenlinien (Länge, Breite in Grad; frei gezeichnet, nicht maßstabsgenau) ----------
const LAND = {
  amerika: [-97.5, 25.9, -97.2, 27.8, -94.8, 29.3, -91, 29.3, -89.2, 29.1, -89.6, 30.2, -88, 30.4, -85.5, 30, -84.2, 30, -83, 29, -82.7, 27.7, -81.8, 26.1, -81, 25.1, -80.4, 25.2, -80.1, 26.6, -80.6, 28.4,
    -81.4, 30.4, -81.1, 32, -79, 33.5, -77.9, 34, -75.5, 35.2, -76, 36.9, -75.3, 38.2, -74, 39.6, -74, 40.6, -72, 41, -70, 41.6, -70, 42.1, -70.8, 42.8, -70.2, 43.7, -68, 44.4, -66.9, 44.8, -65.5, 43.5,
    -63.5, 44.6, -60, 45.7, -61.5, 47, -64.5, 49, -66.5, 50.2, -60, 50.2, -57.1, 51.4, -56, 52.5, -55.7, 53.7, -57.5, 54.6, -60, 55.5, -61.5, 56.5, -62.5, 58, -64.3, 59.5, -64.7, 60.3, -67, 58.5, -69.5, 59,
    -71, 61.5, -78, 62.4, -78, 58, -77, 55.5, -79, 54.5, -80, 51.5, -82, 52.5, -85, 55.2, -89, 56.8, -92.5, 57, -94.5, 59, -94.8, 61, -90.5, 63.5, -94, 65, -100, 67.8, -100, 17, -96.5, 15.7, -94, 16,
    -91, 13.9, -87.5, 13, -85.7, 10, -83, 8.3, -80.5, 8, -79.5, 7.5, -77.5, 7.5, -77.3, 4, -78, 1.5, -80, 0, -50, 0, -50, 1.8, -51, 4.2, -53, 5.5, -57, 6, -60.5, 8.5, -61.8, 10.7, -64, 10.6, -68, 10.5,
    -70, 11.5, -71.5, 12.3, -74.8, 11, -76, 9.4, -77.5, 8.6, -79.5, 9.4, -82, 9, -83.6, 11.5, -83.3, 15, -86, 15.9, -88.5, 15.8, -88.2, 17.5, -87.5, 19.6, -87, 21.5, -90.3, 21, -90.5, 19.5, -92, 18.6,
    -94.5, 18.2, -96.1, 19.1, -97.4, 20.5, -97.7, 22],
  baffin: [-64.5, 62.5, -63, 65, -61.8, 66.6, -66, 68.3, -68.5, 70.3, -73, 71.5, -78, 72.6, -85, 73.5, -90, 72.5, -88, 70, -82, 69.5, -81.5, 68, -84, 66.5, -78, 64.5, -74, 64, -71, 62.8, -68, 62.3],
  arktis: [-100, 74.5, -92, 74.6, -80, 76, -78, 78, -70, 82, -100, 82],
  groenland: [-73, 78.3, -68.5, 76.5, -62, 76, -58, 75.5, -56, 73, -55, 71, -53, 70.3, -51, 69, -53.5, 66.5, -51.5, 64.2, -49.5, 62, -48, 61, -44.5, 59.8, -43, 60, -41.5, 62.5, -40.5, 64.5, -37.5, 65.6,
    -33, 68, -27, 68.8, -22, 70.5, -21.5, 72, -18.5, 74.5, -19.5, 77, -17.5, 79.5, -12, 81.5, -60, 82.5],
  island: [-22.5, 63.9, -24, 64.9, -22.5, 65.5, -24.3, 65.6, -22.3, 66.4, -18.5, 66.2, -16.5, 66.5, -14.6, 65.9, -13.5, 65.1, -15, 64.3, -18, 63.4, -20.5, 63.6],
  spitzbergen: [11, 78.5, 13, 79.8, 18, 80.4, 24, 80.2, 27, 79.4, 21, 78, 18, 76.6, 15, 77.2],
  europa: [-5.6, 36, -6.3, 36.8, -7.4, 37.2, -8.9, 37, -8.8, 38.6, -9.5, 38.8, -8.8, 40.5, -8.8, 42, -9.3, 43, -8, 43.7, -5.5, 43.6, -1.8, 43.4, -1.3, 44.5, -1.2, 46, -2.2, 47.2, -4.5, 47.8, -4.6, 48.5,
    -3, 48.8, -1.6, 48.7, -1.3, 49.7, .1, 49.5, 1.6, 50.4, 2.5, 51.1, 3.6, 51.5, 4.6, 52.5, 4.7, 53, 6.9, 53.5, 8.6, 53.9, 8.9, 54.4, 8.6, 55.5, 8.1, 56.5, 8.6, 57.1, 10.6, 57.7, 10.3, 56.5, 10, 55.5,
    9.8, 54.9, 10.9, 54.4, 12.5, 54.4, 14.2, 53.9, 16.5, 54.5, 18.6, 54.7, 19.9, 54.4, 21.1, 55.7, 21, 57, 22.5, 57.7, 24, 57, 23.5, 58.5, 23.5, 59.2, 28, 59.5, 30, 59.9, 29, 60.5, 25, 60.2, 22.5, 59.9,
    21.4, 60.8, 21.5, 62.5, 25, 64.9, 25.5, 65.2, 22, 65.8, 21, 64.5, 19.5, 63.5, 17.5, 62.3, 17.2, 60.7, 18.7, 59.7, 16.7, 57.9, 16.5, 56.5, 14.3, 55.5, 12.9, 55.4, 12.8, 56.6, 11.8, 57.7, 11.1, 59,
    10.5, 59.3, 9.5, 58.9, 8, 58.1, 6.6, 58.1, 5.6, 58.8, 5, 60.3, 5, 61.5, 6.3, 62.5, 8.3, 63.4, 10.5, 64.4, 12.5, 65.9, 14.3, 67.3, 16, 68.5, 18.5, 69.8, 21.5, 70.2, 23.7, 70.7, 25.8, 71.1, 28.5, 70.9,
    31, 70.3, 33, 69.4, 36.5, 69.1, 41, 67.6, 41, 41.2, 29, 41.1, 26.2, 40.6, 24, 40.9, 22.9, 40.6, 23.6, 39.6, 22.6, 38.2, 24, 38, 23, 36.5, 21.7, 36.8, 21.1, 37.9, 21, 39.3, 19.4, 40.4, 19.5, 41.8,
    18.5, 42.5, 16, 43.5, 15, 44.5, 13.7, 45.6, 12.3, 45.3, 12.4, 44.2, 13.6, 43.5, 16, 41.9, 18.5, 40.1, 17, 39.1, 16.5, 39.7, 15.6, 38, 15.7, 40, 14, 40.8, 12.5, 41.7, 10.6, 42.9, 10.2, 43.9, 8.8, 44.4,
    7.5, 43.8, 6, 43.1, 4.8, 43.4, 3.2, 43.2, 3.2, 42, .9, 41, -.3, 39.5, .2, 38.8, -.7, 37.6, -2.1, 36.7, -4.4, 36.7],
  schwarzesMeer: [28, 41.3, 31, 41.1, 36, 41.6, 41, 41.4, 41, 43.3, 39, 44.5, 37.5, 45.2, 34.5, 44.5, 33, 45.5, 31, 46.6, 30, 45.8, 29.6, 44.8, 28.6, 43.8, 27.9, 42.6],
  grossbritannien: [-5.7, 50.1, -3.5, 50.3, -1, 50.7, 1.4, 51.2, 1.7, 52.7, .3, 53.4, -.5, 54.5, -1.5, 55.6, -2.6, 56.3, -1.8, 57.6, -3.5, 57.7, -3.1, 58.6, -5, 58.6, -5.8, 57.5, -5.6, 56.4, -5.1, 55,
    -3.5, 54.9, -3, 53.4, -4.6, 53.3, -4.2, 52.3, -5.2, 51.8, -3.2, 51.4, -4.5, 51.1],
  irland: [-6, 52.1, -6.2, 53.3, -5.7, 54.7, -7.3, 55.4, -8.3, 55.2, -10, 54.2, -9.9, 53.5, -10.2, 52, -9.5, 51.6, -8, 51.8],
  afrika: [41, 31.2, 32, 31.3, 29, 30.9, 25, 31.6, 20, 32.2, 19.5, 30.3, 15.5, 31.3, 13, 32.9, 11, 33.3, 10.2, 34.8, 11, 35.5, 10.3, 36.9, 9.7, 37.3, 8, 36.9, 3, 36.8, -1, 35.6, -2.5, 35.2, -5.4, 35.9,
    -6.8, 34, -8.6, 33.2, -9.8, 31, -9.7, 29.5, -11.2, 28.2, -13, 27.5, -14.5, 26, -16, 23.8, -17, 21, -16.5, 19.5, -16.2, 17, -17.4, 14.7, -16.8, 12.3, -15, 11, -13.3, 9.5, -13.2, 8.5, -11.4, 6.9,
    -9, 5, -7.5, 4.4, -4, 5.2, -2, 4.8, 0, 5.6, 1.5, 6.2, 2.7, 6.4, 4.5, 6.3, 6, 4.3, 7, 4.4, 8.5, 4.5, 9.5, 3.8, 9.8, 2.5, 9.6, 1, 9.3, -5, 41, -5],
  kuba: [-84.9, 21.9, -83, 22.9, -80.5, 23.1, -77.5, 21.8, -75.6, 20.7, -74.2, 20.2, -77.5, 19.9, -78.5, 21.3, -81.5, 22, -83.5, 21.9],
  hispaniola: [-74.4, 18.4, -72.8, 19.9, -70, 19.7, -68.4, 18.6, -70, 18.2, -71.5, 17.6],
  inseln: [8.2, 39, 9.8, 39.2, 9.7, 41.1, 8.3, 40.9, NaN, NaN, 8.6, 41.4, 9.5, 41.4, 9.5, 43, 8.6, 42.4, NaN, NaN, 12.4, 37.9, 15.6, 38.3, 15.1, 36.7, NaN, NaN, 23.5, 35.3, 26.3, 35.2, 26, 35.6, 23.6, 35.6,
    NaN, NaN, -78.3, 18.3, -76.2, 18, -76.8, 17.8, NaN, NaN, -67.2, 18.5, -65.6, 18.4, -65.7, 18, -67.2, 18, NaN, NaN, -7.2, 62.2, -6.6, 62.3, -6.8, 61.4] };
const LANDFOLGE = ['amerika', 'baffin', 'arktis', 'groenland', 'island', 'spitzbergen', 'europa', 'grossbritannien', 'irland', 'afrika', 'kuba', 'hispaniola', 'inseln'];
const proj = (x0, y0, w, hh, lon0, lon1, lat0, lat1) => { const kx = w / (lon1 - lon0), ky = hh / (lat1 - lat0); return { x0, y0, w, hh, lon0, lon1, lat0, lat1, kx, ky, P: (lo, la) => [x0 + (lo - lon0) * kx, y0 + (lat1 - la) * ky] }; };
const landZeichnen = (pr, o = {}) => { const d = dk();
  c.fillStyle = vl(0, pr.y0, 0, pr.y0 + pr.hh, o.meer || (d ? ['#123552', '#0f2c46', '#0d2a40'] : ['#a9cfe6', '#8fc0de', '#7db3d6'])); c.fillRect(pr.x0, pr.y0, pr.w, pr.hh);
  const umriss = name => { const a = LAND[name]; c.beginPath(); let neu = true; for (let i = 0; i < a.length; i += 2) { if (isNaN(a[i])) { c.closePath(); neu = true; continue; } const [x, y] = pr.P(a[i], a[i + 1]); if (neu) { c.moveTo(x, y); neu = false; } else c.lineTo(x, y); } c.closePath(); };
  for (const n of LANDFOLGE) { umriss(n); c.save(); c.shadowColor = 'rgba(0,30,60,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = n === 'groenland' || n === 'arktis' || n === 'spitzbergen' ? (d ? '#9aa8b5' : '#eef3f7') : vl(0, pr.y0, 0, pr.y0 + pr.hh, d ? ['#55634a', '#4a5a3a', '#6b5f3e'] : ['#c9d5b0', '#b5c98f', '#d9c48f']); c.fill(); c.restore();
    c.strokeStyle = d ? 'rgba(226,232,240,.55)' : 'rgba(51,65,85,.55)'; c.lineWidth = 1.1; c.stroke(); }
  umriss('schwarzesMeer'); c.fillStyle = d ? '#123552' : '#94c4e0'; c.fill(); c.strokeStyle = d ? 'rgba(226,232,240,.55)' : 'rgba(51,65,85,.55)'; c.stroke();
  /* Inlandeis-Schattierung Grönland */ umriss('groenland'); c.save(); c.clip(); const [gx, gyy] = pr.P(-40, 73); c.fillStyle = rgr(gx, gyy, 5, pr.kx * 18, ['rgba(255,255,255,.7)', 'rgba(200,215,230,0)']); c.fillRect(pr.x0, pr.y0, pr.w, pr.hh); c.restore(); };
const breiten = (pr, liste, o = {}) => { c.save(); c.setLineDash([4, 6]); c.strokeStyle = dk() ? 'rgba(226,232,240,.35)' : 'rgba(30,41,59,.3)'; c.lineWidth = 1;
  for (const la of liste) { const [, y] = pr.P(0, la); linie(pr.x0, y, pr.x0 + pr.w, y); txt(la + '° N', pr.x0 + 6, y - 4, { px: 12, halo: 1, farbe: L.farbe('muted') }); } c.restore(); };
const stadt = (pr, lo, la, name, o = {}) => { const [x, y] = pr.P(lo, la); c.fillStyle = o.farbe || '#111827'; c.beginPath(); c.arc(x, y, o.r || 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
  if (name) txt(name, x + (o.links ? -8 : 8), y + (o.dy || -6), { px: o.px || 13, fett: o.fett, al: o.links ? 'right' : 'left', halo: 1 }); return [x, y]; };

// ---------- Teil 2e: Wetterkarte ----------
const G2 = (dx, dy, sx, sy) => Math.exp(-(dx * dx / (sx * sx) + dy * dy / (sy * sy)));
const FRONTEN = { okkl: [[-18, 60.5], [-12.5, 61.2], [-9, 59.8], [-7, 57.5]], warm: [[-7, 57.5], [-2, 56.2], [3, 54.6], [7.5, 52.3]], kalt: [[-7, 57.5], [-10.5, 53.5], [-14.5, 49.3], [-19.5, 45.3], [-26, 41.5]] };
const abstandLinie = (lo, la, P) => { let best = 1e9; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0] * .64, ay = P[i - 1][1], bx = P[i][0] * .64, by = P[i][1], px = lo * .64, py = la, vx = bx - ax, vy = by - ay, t = L.clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy), 0, 1); best = Math.min(best, Math.hypot(px - ax - vx * t, py - ay - vy * t)); } return best; };
const druckFeld = (lo, la) => { let p = 1013 - 34 * G2(lo + 18, la - 60, 13, 8.5) + 18 * G2(lo + 28, la - 37, 16, 8) + 12 * G2(lo - 25, la - 54, 15, 9.5) - 3 * G2(lo - 15, la - 39, 9, 4);
  for (const k of ['kalt', 'warm']) p -= 3.2 * Math.exp(-Math.pow(abstandLinie(lo, la, FRONTEN[k]) / 1.6, 2)) * L.clamp((la - 38) / 6, 0, 1); return p; };
let ISO = null;
const isobaren = () => { if (ISO) return ISO; const lo0 = -42, lo1 = 37, la0 = 29, la1 = 74, st = .5, nx = Math.round((lo1 - lo0) / st), ny = Math.round((la1 - la0) / st), F = [];
  for (let j = 0; j <= ny; j++) { F.push([]); for (let i = 0; i <= nx; i++) F[j].push(druckFeld(lo0 + i * st, la0 + j * st)); }
  const seg = {}; for (let lev = 975; lev <= 1040; lev += 5) { const s = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = [F[j][i], F[j][i + 1], F[j + 1][i + 1], F[j + 1][i]], q = [[0, 0], [1, 0], [1, 1], [0, 1]], pk = [];
      for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - lev) * (b - lev) < 0) { const t = (lev - a) / (b - a), A = q[e], B = q[(e + 1) % 4]; pk.push([lo0 + (i + A[0] + (B[0] - A[0]) * t) * st, la0 + (j + A[1] + (B[1] - A[1]) * t) * st]); } }
      if (pk.length >= 2) s.push(pk[0], pk[1]); if (pk.length === 4) s.push(pk[2], pk[3]); } if (s.length) seg[lev] = s; }
  let tief = [0, 0, 1e9], hoch = [[0, 0, 0], [0, 0, 0]]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = F[j][i], lo = lo0 + i * st, la = la0 + j * st; if (p < tief[2]) tief = [lo, la, p]; const k = lo < 0 ? 0 : 1; if (p > hoch[k][2]) hoch[k] = [lo, la, p]; }
  return ISO = { seg, tief, hoch }; };
const KARTE_INFO = {
  tief: { t: 'Tief (T) – Tiefdruckgebiet', x: ['Im Kern ist der Luftdruck am niedrigsten (hier etwa 980 hPa). Die Luft strömt am Boden gegen den Uhrzeigersinn hinein und steigt auf.', 'Aufsteigende Luft kühlt ab → Wolken und Niederschlag. Tiefs ziehen bei uns meist vom Atlantik nach Osten und bringen wechselhaftes Wetter.'] },
  hoch: { t: 'Hoch (H) – Hochdruckgebiet', x: ['Der Luftdruck ist höher als in der Umgebung (hier etwa 1030 hPa beim Azorenhoch). Die Luft sinkt ab und strömt am Boden im Uhrzeigersinn heraus.', 'Absinkende Luft erwärmt sich, Wolken lösen sich auf → meist trockenes, im Sommer sonniges Wetter, im Winter oft kalt, manchmal Nebel.'] },
  isobare: { t: 'Isobaren', x: ['Linien gleichen Luftdrucks (iso = gleich, baros = Schwere), hier im Abstand von 5 hPa. Der Luftdruck ist auf Meereshöhe umgerechnet.', 'Liegen die Isobaren eng beieinander, ändert sich der Druck auf kurzer Strecke stark → starker Wind. Weit auseinander → schwacher Wind.', 'Der Wind weht fast parallel zu den Isobaren, am Boden etwas schräg zum Tief hin.'] },
  kalt: { t: 'Kaltfront (blau, Dreiecke)', x: ['Hier schiebt sich kalte Luft unter die warme Luft. Die Dreiecke zeigen in die Zugrichtung.', 'Wetter beim Durchzug: kurz, aber heftig – Schauer, Gewitter, Böen. Danach wird es kühler, die Sicht ist gut, es gibt Schauer und Aufheiterungen.'] },
  warm: { t: 'Warmfront (rot, Halbkreise)', x: ['Hier gleitet warme Luft auf die kalte Luft auf. Die Halbkreise zeigen in die Zugrichtung.', 'Vorher: Cirren, dann eine dichter werdende Wolkendecke und lang anhaltender, gleichmäßiger Regen (Landregen). Danach wird es milder.'] },
  okkl: { t: 'Okklusion (violett)', x: ['Die schnellere Kaltfront hat die Warmfront eingeholt. Die warme Luft wird vom Boden abgehoben.', 'Eine Okklusion bringt meist Wolken und Regen. Sie zeigt, dass das Tief älter wird und sich bald auflöst.'] },
  sektor: { t: 'Warmsektor', x: ['Das Gebiet zwischen Warmfront und Kaltfront. Hier liegt warme, feuchte Luft aus dem Süden.', 'Oft bewölkt und mild, manchmal Nieselregen. Mit der Kaltfront endet der Warmsektor.'] },
  wind: { t: 'Windpfeile', x: ['Die Pfeile zeigen, wohin der Wind weht. Um das Tief kreist er gegen den Uhrzeigersinn, um das Hoch im Uhrzeigersinn.', 'Die Pfeile sind länger, wo die Isobaren eng liegen.'] } };
const malKarte = () => { const pr = proj(BX, BY, BB, BHH, -40, 35, 30, 73), I = isobaren(), d = dk(), sel = S.auswahl;
  landZeichnen(pr);
  /* Warmsektor leicht getönt */ c.save(); const ws = [...FRONTEN.warm].reverse().concat(FRONTEN.kalt.slice(0, 4)).map(p => pr.P(p[0], p[1])); c.beginPath(); ws.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); const [sx, sy] = pr.P(-3, 47); c.lineTo(sx, sy); c.closePath(); c.fillStyle = sel === 'sektor' ? 'rgba(249,115,22,.3)' : 'rgba(249,115,22,.12)'; c.fill(); c.restore();
  /* Isobaren */ c.strokeStyle = sel === 'isobare' ? '#f59e0b' : d ? 'rgba(241,245,249,.75)' : 'rgba(30,41,59,.7)'; c.lineWidth = sel === 'isobare' ? 2.4 : 1.6; let labelPkt = null;
  const marken = [];
  for (const lev in I.seg) { const s = I.seg[lev]; c.beginPath(); for (let i = 0; i < s.length; i += 2) { const a = pr.P(s[i][0], s[i][1]), b = pr.P(s[i + 1][0], s[i + 1][1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
    for (let i = 0; i < s.length; i += 2) { const q = s[i]; if (!(Math.abs(q[0] + 31) < .26 || Math.abs(q[0] - 26) < .26) || q[1] < 32 || q[1] > 71) continue; const [x, y] = pr.P(q[0], q[1]); if (marken.some(m => Math.hypot(m[0] - x, m[1] - y) < 46)) continue; marken.push([x, y, lev]); } }
  c.lineWidth = 1; for (const [x, y, lev] of marken) { c.fillStyle = d ? '#123552' : '#d9e9f3'; c.beginPath(); c.ellipse(x, y, 19, 9, 0, 0, 7); c.fill(); txt(lev, x, y + 4.5, { px: 12, fett: 1, al: 'center' }); if (+lev === 1010 && !labelPkt) labelPkt = [x, y]; }
  if (!labelPkt && marken.length) labelPkt = marken[0];
  if (labelPkt) ziel('isobare', labelPkt[0], labelPkt[1], 30);
  /* Windpfeile aus dem Druckfeld: parallel zu den Isobaren, tiefer Druck links (Nordhalbkugel), 25° zum Tief hin */
  for (let lo = -36; lo <= 32; lo += 6) for (let la = 34; la <= 70; la += 4) { const e = .3, gx = (druckFeld(lo + e, la) - druckFeld(lo - e, la)) / (2 * e) / .64, gyv = (druckFeld(lo, la + e) - druckFeld(lo, la - e)) / (2 * e), g = Math.hypot(gx, gyv); if (g < .25) continue;
    const nx = -gx / g, ny = gyv / g /* Bildschirm: zum Tief */, dx = -ny, dy = nx, k = Math.cos(.44), s2 = Math.sin(.44), wx = dx * k + nx * s2, wy = dy * k + ny * s2, l = L.clamp(g * 7, 10, 30), [x, y] = pr.P(lo, la);
    c.strokeStyle = d ? 'rgba(125,211,252,.7)' : 'rgba(3,105,161,.6)'; c.lineWidth = 2; linie(x - wx * l / 2, y - wy * l / 2, x + wx * l / 2, y + wy * l / 2); spitze(x + wx * l / 2, y + wy * l / 2, Math.atan2(wy, wx), 7, d ? 'rgba(125,211,252,.8)' : 'rgba(3,105,161,.7)'); }
  ziel('wind', pr.P(-30, 54)[0], pr.P(-30, 54)[1], 26);
  /* Fronten */ for (const [k, art] of [['okkl', 'okkl'], ['warm', 'warm'], ['kalt', 'kalt']]) { const P = FRONTEN[k].map(p => pr.P(p[0], p[1])); if (sel === k) { c.save(); c.globalAlpha = .45; c.strokeStyle = '#f59e0b'; c.lineWidth = 16; c.lineCap = 'round'; glatt(P); c.stroke(); c.restore(); } frontLinie(P, art, 11, -1);
    const m = aufPfad(glattPunkte(P), .5); ziel(k, m[0], m[1], 34); }
  /* Städte */ for (const [n, lo, la, li] of [['Hamburg', 10, 53.55], ['Berlin', 13.4, 52.5], ['London', -.1, 51.5, 1], ['Paris', 2.35, 48.85], ['Madrid', -3.7, 40.4], ['Rom', 12.5, 41.9], ['Oslo', 10.75, 59.9], ['Stockholm', 18.07, 59.33], ['Reykjavík', -21.9, 64.1, 1]]) stadt(pr, lo, la, n, { links: li, r: 3.5 });
  /* H und T */ const [tx, ty] = pr.P(I.tief[0], I.tief[1]); druckLabel('T', tx, ty + 18, '#dc2626'); txt(String(Math.round(I.tief[2])), tx, ty + 40, { px: 13, fett: 1, al: 'center', halo: 1 }); ziel('tief', tx, ty, 34); markiert(tx, ty, 36, sel === 'tief');
  for (const q of I.hoch) { const [hx, hy] = pr.P(q[0], q[1]); druckLabel('H', hx, hy + 18, '#2563eb'); txt(String(Math.round(q[2])), hx, hy + 40, { px: 13, fett: 1, al: 'center', halo: 1 }); ziel('hoch', hx, hy, 34); markiert(hx, hy, 36, sel === 'hoch'); }
  ziel('sektor', pr.P(-6, 49)[0], pr.P(-6, 49)[1], 30);
  [['tief', tx + 30, ty - 20], ['hoch', pr.P(I.hoch[0][0], I.hoch[0][1])[0] + 30, pr.P(I.hoch[0][0], I.hoch[0][1])[1] - 20], ['kalt', ...aufPfad(glattPunkte(FRONTEN.kalt.map(p => pr.P(p[0], p[1]))), .6).slice(0, 2).map((v, i) => v + (i ? 0 : -24))],
    ['warm', ...aufPfad(glattPunkte(FRONTEN.warm.map(p => pr.P(p[0], p[1]))), .55).slice(0, 2).map((v, i) => v + (i ? -26 : 0))], ['sektor', pr.P(-6, 49)[0], pr.P(-6, 49)[1]], ['isobare', labelPkt ? labelPkt[0] + 28 : -99, labelPkt ? labelPkt[1] - 14 : -99], ['wind', pr.P(-30, 54)[0], pr.P(-30, 54)[1]], ['okkl', ...aufPfad(glattPunkte(FRONTEN.okkl.map(p => pr.P(p[0], p[1]))), .5).slice(0, 2).map((v, i) => v + (i ? -22 : 0))]]
    .forEach(([id, x, y]) => tippPunkt(x, y, sel === id));
  schild('Bodenwetterkarte (Modell, keine echte Wetterlage) · Isobaren in hPa', BX + 14, BY + BHH - 14, { px: 13 }); txt('Tippe auf die Punkte  i', BX + 16, BY + 30, { px: 15, fett: 1, halo: 1 }); };

// ---------- Teil 3a: Meeresströmungen im Nordatlantik ----------
const STROM = {
  golf: { n: 'Golfstrom', w: 1, p: [[-87, 23.5], [-84, 23.8], [-81, 24.1], [-80, 25.6], [-79.8, 28], [-79.2, 31], [-76, 34.5], [-73, 37], [-67, 39.5], [-58, 41], [-48, 42.6]], x: ['Warme Meeresströmung (an der Oberfläche bis etwa 25 °C) aus dem Golf von Mexiko, durch die Floridastraße entlang der Küste Nordamerikas.', 'Er ist schnell (bis etwa 2 m/s) und transportiert sehr viel Wärme nach Norden.'] },
  nas: { n: 'Nordatlantikstrom', w: 1, p: [[-48, 42.6], [-40, 45.5], [-32, 49], [-24, 52.5], [-16, 55.6], [-10, 58.6], [-4, 61], [3, 63.5]], x: ['Fortsetzung des Golfstroms quer über den Atlantik nach Nordosten bis vor Irland, Großbritannien und Norwegen.', 'Das Wasser gibt Wärme an die Luft ab. Die Westwinde tragen diese milde, feuchte Meeresluft nach Europa: milde Winter, kühle Sommer (Seeklima).'] },
  norw: { n: 'Norwegischer Strom', w: 1, p: [[3, 63.5], [9, 66.5], [14, 69.5], [20, 71.5], [29, 72.8]], x: ['Ausläufer des Nordatlantikstroms entlang der norwegischen Küste bis in die Barentssee.', 'Deshalb frieren die Häfen in Nordnorwegen (z. B. Hammerfest, 70 °N) im Winter nicht zu.'] },
  irm: { n: 'Irmingerstrom', w: 1, p: [[-24, 57], [-29, 60.5], [-35, 63.4]], x: ['Ein Zweig des Nordatlantikstroms Richtung Island und Grönland.'] },
  naeq: { n: 'Nordäquatorialstrom', w: 1, p: [[-24, 14.5], [-35, 13.8], [-48, 14.2], [-58, 15.2], [-66, 15.5], [-75, 16], [-83, 18.8], [-86.5, 21.8]], x: ['Warme Strömung, die von den Passatwinden (Wind aus Nordost) nach Westen in die Karibik getrieben wird.', 'Sie füllt den Golf von Mexiko auf, aus dem der Golfstrom kommt.'] },
  ant: { n: 'Antillenstrom', w: 1, p: [[-52, 20], [-62, 23], [-72, 26.2], [-78.6, 29]], x: ['Warme Strömung nördlich der Karibik, sie verstärkt den Golfstrom.'] },
  kan: { n: 'Kanarenstrom', w: 0, p: [[-15.5, 43], [-13.8, 37], [-14.6, 31], [-17.6, 25], [-20, 19.5], [-24, 14.5]], x: ['Kühle Strömung, die entlang der Küste Nordwestafrikas nach Süden fließt.', 'Sie schließt den großen Kreislauf im Nordatlantik (im Uhrzeigersinn um das Azorenhoch).'] },
  lab: { n: 'Labradorstrom', w: 0, p: [[-61, 70], [-62, 66], [-60.5, 61.8], [-58, 57.5], [-55, 53.8], [-52.6, 50.2], [-50.8, 46.8], [-52, 43.6]], x: ['Kalte Strömung aus der Arktis entlang der Küste von Labrador nach Süden.', 'Sie bringt Treibeis und Eisberge bis vor Neufundland (die „Titanic“ sank 1912 in diesem Gebiet). Die Küste Labradors liegt im Winter unter Eis.'] },
  ogr: { n: 'Ostgrönlandstrom', w: 0, p: [[-10, 78.5], [-14.5, 75], [-18.6, 71.6], [-24.5, 68.2], [-31.5, 65.5], [-38, 63], [-42.3, 60.3], [-46.5, 59.5]], x: ['Kalte Strömung aus dem Nordpolarmeer entlang der Ostküste Grönlands, mit Meereis.'] } };
const SINKEN = [[-3, 73.5, 'grön'], [-54, 58.5, 'lab']];
const ORTE = { bergen: ['Bergen', 5.3, 60.4, 2, 15, 8], nain: ['Nain (Labrador)', -61.7, 56.5, -18, 10, -2], hamburg: ['Hamburg', 10, 53.55, 2, 18, 10], goose: ['Goose Bay (Labrador)', -60.4, 53.3, -17, 16, 0] };
const PAARE = { hamburg: ['hamburg', 'goose'], bergen: ['bergen', 'nain'] };
let STROM_P = null, STROM_PR = null;
const malStroemung = () => { const pr = proj(BX, BY, BB, BHH - 70, -100, 30, 0, 78), sel = S.auswahl, d = dk();
  landZeichnen(pr); breiten(pr, [10, 20, 30, 40, 50, 60, 70]);
  if (STROM_PR !== d || !STROM_P) { STROM_P = {}; for (const k in STROM) STROM_P[k] = glattPunkte(STROM[k].p.map(q => pr.P(q[0], q[1]))); STROM_PR = d; }
  for (const k in STROM) { const s = STROM[k], P = STROM_P[k], f = s.w ? [220, 38, 38] : [37, 99, 235], an = sel === k;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = an ? 'rgba(245,158,11,.6)' : rgb(f, .22); c.lineWidth = an ? 26 : 20; c.stroke();
    c.strokeStyle = rgb(f, .55); c.lineWidth = 5; c.stroke(); c.restore();
    teilchen(P, Math.max(3, Math.round(laengen(P)[P.length - 1] / 45)), 26, rgb(s.w ? [248, 113, 113] : [96, 165, 250]), 8);
    const m = aufPfad(P, .5); ziel(k, m[0], m[1], 30); }
  /* Absinken im Nordatlantik */ for (const [lo, la] of SINKEN) { const [x, y] = pr.P(lo, la); c.strokeStyle = '#1e3a8a'; c.fillStyle = 'rgba(30,58,138,.35)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.stroke(); linie(x - 10, y - 10, x + 10, y + 10); linie(x + 10, y - 10, x - 10, y + 10); ziel('sinken', x, y, 26); markiert(x, y, 22, sel === 'sinken'); }
  /* Namen */ const nam = [['golf', -82, 33, 1], ['nas', -34, 46.3], ['norw', 4, 67.2], ['naeq', -52, 11.2], ['kan', -24, 30], ['lab', -64, 51], ['ogr', -33, 70], ['ant', -66, 28.5], ['irm', -29, 63.2]];
  for (const [k, lo, la, li] of nam) { const [x, y] = pr.P(lo, la), an = sel === k; txt(STROM[k].n, x, y, { px: 13.5, fett: 1, al: li ? 'right' : 'left', farbe: an ? '#b45309' : STROM[k].w ? (d ? '#fca5a5' : '#991b1b') : (d ? '#93c5fd' : '#1e3a8a'), halo: 1 }); }
  /* Orte */ for (const k of ['bergen', 'nain', 'hamburg', 'goose']) { const o = ORTE[k], [x, y] = stadt(pr, o[1], o[2], `${o[0]}: Jan. ${o[3] > 0 ? '+' : ''}${o[3]} °C`, { links: o[1] < 0, fett: 1, px: 13, farbe: o[3] < 0 ? '#1d4ed8' : '#b91c1c', r: 5 }); ziel('ort_' + k, x, y, 22); markiert(x, y, 14, sel === 'ort_' + k); }
  /* Westwind */ for (let i = 0; i < 3; i++) { const [x, y] = pr.P(-24 + i * 7, 47.5 + i * .4); bogen([[x, y], [x + 30, y - 3], [x + 58, y]], 'rgba(255,255,255,.85)', 4); } { const [x, y] = pr.P(-23, 49.6); txt('Westwind', x, y, { px: 13, fett: 1, halo: 1 }); }
  /* Legende */ const ly = BY + BHH - 52; c.fillStyle = L.farbe('surface'); c.fillRect(BX, ly - 18, BB, 70);
  pfeil(BX + 20, ly + 6, BX + 70, ly + 6, '#dc2626', 5); txt('warme Meeresströmung', BX + 84, ly + 11, { px: 14 }); pfeil(BX + 270, ly + 6, BX + 320, ly + 6, '#2563eb', 5); txt('kalte Meeresströmung', BX + 334, ly + 11, { px: 14 });
  c.fillStyle = 'rgba(30,58,138,.35)'; c.beginPath(); c.arc(BX + 540, ly + 6, 11, 0, 7); c.fill(); c.strokeStyle = '#1e3a8a'; c.lineWidth = 2; c.stroke(); linie(BX + 533, ly - 1, BX + 547, ly + 13); linie(BX + 547, ly - 1, BX + 533, ly + 13); txt('Absinken in die Tiefe', BX + 558, ly + 11, { px: 14 });
  txt('Schematisch, vereinfachte Küsten. Temperaturen: mittlere Januartemperatur der Luft (gerundet).', BX + 20, ly + 38, { px: 13, farbe: L.farbe('muted') });
  txt('Antippen: Strömung oder Ort', BX + 16, BY + 26, { px: 15, fett: 1, halo: 1 }); };

// ---------- Teil 3b: Umwälzströmung im Querschnitt (Süd → Nord) ----------
const UM_PFAD = glattPunkte([[60, 228], [300, 226], [560, 230], [740, 234], [800, 240], [826, 262], [820, 290], [770, 298], [735, 312], [712, 400], [690, 520], [600, 556], [380, 572], [120, 588], [40, 598]]);
const UM_AUF = glattPunkte([[40, 640], [26, 520], [30, 300], [50, 232]]);
const malUmwaelz = () => { const d = dk(), ob = 220, schm = S.schmelz, Y = m => ob + m * .118, tempo = schm ? 22 : 46;
  c.fillStyle = vl(0, BY, 0, ob, d ? ['#173153', '#3c5f86'] : ['#5b9bd6', '#cde3f3']); c.fillRect(BX, BY, BB, ob - BY); sonne(90, 70, 24);
  /* Meer: links warm, rechts kalt */ c.fillStyle = vl(BX, 0, BX + BB, 0, d ? ['#1c5a7a', '#173f63', '#15345a'] : ['#2f8fbf', '#2a6fa5', '#1f4f86']); c.fillRect(BX, ob, BB, BY + BHH - ob);
  c.fillStyle = vl(0, ob, 0, Y(400), [schm ? 'rgba(200,240,255,.0)' : 'rgba(255,120,80,.35)', 'rgba(255,120,80,0)']); c.fillRect(BX, ob, 600, Y(400) - ob);
  if (schm) { c.fillStyle = vl(0, ob, 0, ob + 40, ['rgba(220,245,255,.55)', 'rgba(220,245,255,0)']); c.fillRect(600, ob, 272, 40); }
  /* Meeresboden mit dem Grönland-Schottland-Rücken (Schwelle in ≈ 700 m Tiefe) */ c.beginPath(); c.moveTo(BX, BY + BHH); for (let x = BX; x <= 640; x += 20) c.lineTo(x, Y(4350 + Math.sin(x * .03) * 120));
  c.lineTo(665, Y(3900)); c.lineTo(690, Y(3000)); c.lineTo(750, Y(800)); c.lineTo(770, Y(720)); c.lineTo(792, Y(1500)); c.lineTo(830, Y(3000)); c.lineTo(BX + BB, Y(3000)); c.lineTo(BX + BB, BY + BHH); c.closePath(); c.fillStyle = vl(0, Y(2000), 0, BY + BHH, d ? ['#4a4036', '#2c2620'] : ['#8a7a64', '#5b4f40']); c.fill();
  /* Land und Eis im Norden */ c.fillStyle = d ? '#c0cad3' : '#f1f5f9'; c.beginPath(); c.moveTo(810, ob); c.lineTo(BX + BB, ob - 44); c.lineTo(BX + BB, ob); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) { rr(700 + i * 30, ob - 4, 24, 7, 3); c.fill(); }
  /* Tiefenachse */ c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; for (let m = 0; m <= 4000; m += 1000) { linie(BX, Y(m), BX + 12, Y(m)); txt(m + ' m', BX + 16, Y(m) + 5, { px: 12, fett: 1, farbe: '#fff', halo: 's' }); }
  c.save(); c.globalAlpha = .35; glatt(UM_PFAD); c.strokeStyle = '#fff'; c.lineWidth = 14; c.stroke(); c.restore();
  teilchen(UM_PFAD, 34, tempo, (s, x, y) => rgb(y < ob + 30 && x < 740 ? mische([239, 68, 68], [96, 165, 250], (x - 300) / 460) : [96, 165, 250]), 9);

  /* Wärmeabgabe */ for (let i = 0; i < 4; i++) { const x = 560 + i * 50, ph = (T * .6 + i * .3) % 1; c.strokeStyle = `rgba(248,113,113,${(1 - ph) * .9})`; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 10; k++) { const yy = ob - 10 - ph * 50 - k * 6; c.lineTo(x + Math.sin(k + T * 3) * 4, yy); } c.stroke(); }
  bogen([[560, 110], [700, 104], [840, 110]], 'rgba(255,255,255,.9)', 6); txt('Westwind trägt die Wärme nach Europa', 700, 90, { px: 15, fett: 1, al: 'center', farbe: '#fff', halo: 's' });
  /* Verdunstung im Süden */ for (let i = 0; i < 4; i++) { const x = 140 + i * 50, ph = (T * .4 + i * .25) % 1; c.fillStyle = `rgba(255,255,255,${(1 - ph) * .6})`; c.beginPath(); c.arc(x + Math.sin(ph * 6) * 4, ob - 8 - ph * 60, 3, 0, 7); c.fill(); }
  etikett('Verdunstung: Wasser\nwird salzhaltiger', 150, 150, 170, ob - 20, { bild: 1, px: 14 });
  etikett('warm und salzig', 260, ob + 36, 300, ob + 8, { bild: 1, px: 15, fett: 1 });
  etikett(schm ? 'Schmelzwasser: Oberfläche\nwird süßer und leichter' : 'Wasser gibt Wärme ab, kühlt ab,\nMeereis bildet sich (Salz bleibt im Wasser)', 470, ob + 80, 700, ob + 10, { bild: 1, px: 14 });
  etikett(schm ? 'sinkt schwächer ab' : 'kalt, salzig, dicht:\nsinkt in die Tiefe', 560, Y(1150), 818, 282, { bild: 1, px: 15, fett: 1 });
  etikett('Grönland-Schottland-\nRücken', 760, Y(2300), 760, Y(950), { bild: 1, px: 12, al: 'center' });
  etikett('kaltes Tiefenwasser fließt\nnach Süden (≈ 1500–4000 m)', 330, Y(2300), 420, Y(2950), { bild: 1, px: 15 });
  etikett('weiter in den Südatlantik; steigt\nerst nach Jahrhunderten wieder auf', 60, Y(3300), 32, Y(3200), { bild: 1, px: 13 });
  txt('Süden (Äquator)', BX + 14, BY + BHH - 12, { px: 15, fett: 1, farbe: '#fff', halo: 's' }); txt('Norden (Nordmeer)', BX + BB - 14, BY + BHH - 12, { px: 15, fett: 1, al: 'right', farbe: '#fff', halo: 's' });
  if (schm) schild('Modellvorstellung: schwächere Umwälzung', BX + 230, BY + 30, { px: 15, grund: 'rgba(254,243,199,.95)', farbe: '#92400e' }); };

// ---------- Teil 3c: Klimavergleich gleicher Breiten ----------
const malVergleich = () => { const [a, b] = PAARE[S.paar], d = dk();
  const szene = (x, w, k) => { const o = ORTE[k], kalt = o[3] < 0, gy = 330; c.save(); rr(x, 20, w, 400, 10); c.clip();
    c.fillStyle = vl(0, 20, 0, gy, kalt ? (d ? ['#26364a', '#566c84'] : ['#9fb3c8', '#dfe7ef']) : (d ? ['#1f3550', '#4b6584'] : ['#8eb3d3', '#d5e3ee'])); c.fillRect(x, 20, w, gy - 20);
    huegel(x, w, gy - 30, 70, k.length * 7, kalt ? '#e8eef4' : (d ? '#3c4b44' : '#7f9483'));
    if (kalt) { /* Meereis */ c.fillStyle = vl(0, gy - 30, 0, 420, ['#f1f5f9', '#cbd5e1']); c.fillRect(x, gy - 30, w, 450 - gy); c.strokeStyle = 'rgba(100,116,139,.45)'; c.lineWidth = 1.2; const r = zuf(3); for (let i = 0; i < 26; i++) { const px = x + r() * w, py = gy - 20 + r() * 80; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 20 + r() * 30, py + (r() - .5) * 10); c.stroke(); }
      for (let i = 0; i < 6; i++) { tanne(x + 30 + i * 34, gy - 24, 70 + (i % 3) * 14, 0, i + 2); c.fillStyle = 'rgba(255,255,255,.9)'; for (let q = 0; q < 4; q++) { c.beginPath(); c.ellipse(x + 30 + i * 34, gy - 46 - q * 13, 13 - q * 2.5, 3, 0, 0, 7); c.fill(); } }
      regen(x, x + w, 20, gy + 60, .4, 'schnee'); }
    else { meer(x, x + w, gy - 10, 420, 4, 0); c.fillStyle = vl(0, gy - 40, 0, gy - 10, d ? ['#4b5563', '#374151'] : ['#9ca3af', '#6b7280']); c.fillRect(x + w * .55, gy - 30, w * .45, 22);
      for (let i = 0; i < 4; i++) haus(x + w * .58 + i * 34, gy - 30, 28, 34 + (i % 2) * 8);
      c.fillStyle = '#7f1d1d'; c.beginPath(); c.moveTo(x + 40, gy + 6); c.lineTo(x + 130, gy + 6); c.lineTo(x + 116, gy + 24); c.lineTo(x + 52, gy + 24); c.closePath(); c.fill(); c.fillStyle = '#f9fafb'; c.fillRect(x + 70, gy - 16, 34, 22); }
    c.restore(); c.strokeStyle = L.farbe('line'); c.lineWidth = 1; rr(x, 20, w, 400, 10); c.stroke();
    schild(o[0], x + 12, 56, { px: 17 }); schild(o === ORTE.bergen ? '60,4 °N' : o === ORTE.nain ? '56,5 °N' : o === ORTE.hamburg ? '53,6 °N' : '53,3 °N', x + 12, 92, { px: 14 });
    schild(kalt ? 'Januar: Meer zugefroren, Schnee' : 'Januar: Hafen eisfrei', x + 12, 410 - 4, { px: 14 });
    thermo(x + w - 110, 250, o[3], { h: 150, text: 'Jan. ' }); };
  szene(20, 420, a); szene(452, 410, b);
  /* Diagramm */ karte(20, 432, 842, 318, 'Mittlere Lufttemperatur (gerundete Richtwerte)'); const gx = 90, gw = 740, Y0 = 592, sk = 4.1, Yt = t => Y0 - t * sk;
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; for (let t = -20; t <= 20; t += 10) { linie(gx, Yt(t), gx + gw, Yt(t)); txt(t + ' °C', gx - 8, Yt(t) + 4, { px: 12, al: 'right' }); }
  c.strokeStyle = L.farbe('text'); c.lineWidth = 1.5; linie(gx, Yt(0), gx + gw, Yt(0));
  [['Januar', 3], ['Juli', 4], ['Jahr', 5]].forEach(([n, i], g) => { const x0 = gx + 40 + g * 240;
    [a, b].forEach((k, j) => { const t = ORTE[k][i], x = x0 + j * 80, f = j ? [37, 99, 235] : [220, 38, 38]; c.fillStyle = vl(x, 0, x + 60, 0, [rgb(f, .95), rgb(mische(f, [255, 255, 255], .35), .95), rgb(f, .95)]); const y1 = Math.min(Yt(t), Yt(0)), hh = Math.max(2, Math.abs(Yt(t) - Yt(0))); c.fillRect(x, y1, 60, hh);
      txt((t > 0 ? '+' : '') + t + ' °C', x + 30, t >= 0 ? y1 - 6 : y1 + hh + 16, { px: 14, fett: 1, al: 'center' }); });
    txt(n, x0 + 70, Y0 + 112, { px: 15, fett: 1, al: 'center' }); });
  c.fillStyle = '#dc2626'; c.fillRect(gx + 10, 470, 14, 14); txt(ORTE[a][0], gx + 30, 482, { px: 14 }); c.fillStyle = '#2563eb'; c.fillRect(gx + 250, 470, 14, 14); txt(ORTE[b][0], gx + 270, 482, { px: 14 });
  const dj = ORTE[a][3] - ORTE[b][3]; txt(`Unterschied im Januar: ${dj} °C`, gx + 520, 482, { px: 15, fett: 1, farbe: '#b45309' }); };

// ---------- Infotexte der Ansichten ----------
const INFO = {
  hochtief: () => ['Hoch und Tief', ['Die Sonne erwärmt den Boden unterschiedlich stark (Feld schneller als See und Wald). Über dem warmen Boden dehnt sich die Luft aus und steigt auf: Am Boden entsteht ein Tief (T) mit weniger Luft über einer Fläche.', 'Über dem kühlen Gebiet sinkt Luft ab: Am Boden entsteht ein Hoch (H).', 'Die Luft strömt am Boden vom Hoch zum Tief – das ist Wind. In der Höhe fließt sie zurück.',
    S.coriolis ? 'Die Erde dreht sich unter der strömenden Luft weg. Deshalb wird jede Luftströmung auf der Nordhalbkugel nach rechts abgelenkt (Corioliskraft). Die Luft strömt spiralförmig gegen den Uhrzeigersinn ins Tief und im Uhrzeigersinn aus dem Hoch. Auf der Südhalbkugel ist es umgekehrt.' : 'Ohne Erddrehung würde die Luft geradlinig ins Tief strömen. So ist es aber nicht – schalte die Erddrehung wieder ein!',
    '!Merke: Wind weht immer vom Hoch zum Tief.']],
  landsee: () => [S.tag ? 'Seewind am Tag' : 'Landwind in der Nacht', S.tag ? ['Am Tag erwärmt sich das Land schneller als das Meer. Über dem Land steigt warme Luft auf, am Boden entsteht ein Tief.', 'Über dem kühleren Meer sinkt Luft ab (Hoch). Am Boden weht Wind vom Meer zum Land: der Seewind. Über dem Land bilden sich oft Quellwolken.', '!Das Land erwärmt sich schneller und kühlt schneller ab als das Wasser.']
    : ['In der Nacht kühlt das Land schneller ab als das Meer. Jetzt ist die Luft über dem Meer wärmer und steigt auf.', 'Über dem kalten Land sinkt Luft ab. Am Boden weht der Wind vom Land zum Meer: der Landwind.', 'Wasser speichert viel Wärme und gibt sie nur langsam ab. Darum ist das Meer nachts wärmer als das Land.', '!Der Wind weht immer vom kühleren (Hoch) zum wärmeren Gebiet (Tief).']],
  messen: () => ['Wetter messen', ['Das Barometer misst den Luftdruck in Hektopascal (hPa). Auf Meereshöhe sind es im Mittel 1013 hPa. In einer luftleeren Metalldose wird der Deckel je nach Luftdruck mehr oder weniger eingedrückt; ein Hebel überträgt das auf den Zeiger.', 'Wichtiger als der Wert ist die Änderung: Fällt der Luftdruck, kommt meist schlechteres Wetter. Mit dem goldenen Vergleichszeiger merkt man sich den letzten Wert.',
    'Das Schalenkreuz-Anemometer dreht sich umso schneller, je stärker der Wind ist. Die Windfahne zeigt mit der Spitze dorthin, woher der Wind kommt. Ein Westwind kommt aus dem Westen.', 'Gemessen wird in 10 m Höhe über freiem Gelände, die Temperatur in 2 m Höhe im Schatten (Wetterhütte).']],
  beaufort: () => ['Beaufort-Skala', ['Mit der Beaufort-Skala schätzt man die Windstärke an ihren Wirkungen – ohne Messgerät. Stufe 0 bis 12:']],
  aufstieg: () => ['Wie entsteht eine Wolke?', ['Mit der Höhe nimmt der Luftdruck ab. Aufsteigende Luft dehnt sich aus und kühlt dabei ab: um etwa 1 °C je 100 m.', 'Der Taupunkt ist die Temperatur, bei der die Luft so viel Wasserdampf enthält, wie sie höchstens aufnehmen kann. Kühlt sie weiter ab, kondensiert der Wasserdampf an winzigen Staubteilchen zu Tröpfchen: Eine Wolke entsteht.',
    'In der Wolke kühlt die Luft nur noch um etwa 0,6 °C je 100 m ab, weil beim Kondensieren Wärme frei wird.', `Faustregel: Wolkenuntergrenze ≈ 125 m × (Temperatur − Taupunkt) = 125 m × ${S.T0 - tdB()} = ${z(basis(), 0)} m.`]],
  arten: () => S.auswahl && WOLKEN[S.auswahl] ? [WOLKEN[S.auswahl].t, WOLKEN[S.auswahl].x] : ['Wolkenarten', ['Wolken werden nach ihrer Form und Höhe benannt. Die lateinischen Namen sind international gleich.', 'Haufenwolken (Cumulus) entstehen durch aufsteigende Luftblasen, Schichtwolken (Stratus) durch langsames Abkühlen einer ganzen Schicht. Hohe Wolken (Cirrus) bestehen aus Eiskristallen.', 'Tippe eine Wolke an.']],
  nieder: () => [{ regen: 'Regen', schnee: 'Schnee', hagel: 'Hagel' }[S.nieder], { regen: ['Regen fällt, wenn Wolkentröpfchen oder Eiskristalle so groß und schwer werden, dass der Aufwind sie nicht mehr tragen kann.', 'Unterhalb der Nullgradgrenze schmelzen Schneeflocken zu Regentropfen.'], schnee: ['Schnee fällt, wenn es von der Wolke bis zum Boden kälter als etwa 0 °C ist.', 'Die Eiskristalle wachsen in der Wolke direkt aus Wasserdampf.'], hagel: ['Hagel entsteht in Gewitterwolken mit sehr starken Aufwinden.', '!Bei Hagel und Gewitter in ein Gebäude oder Auto gehen.'] }[S.nieder]],
  front: () => S.front === 'kalt' ? ['Kaltfront', ['Kalte Luft schiebt sich wie ein Keil unter die warme Luft und hebt sie schnell und steil an.', 'Es bilden sich hoch aufgetürmte Wolken (Cumulonimbus): kurze, heftige Schauer, oft Gewitter und Böen.', 'Nach dem Durchzug wird es kühler, die Luft ist klar, es gibt Schauer und Aufheiterungen.', 'Auf der Wetterkarte: blaue Linie mit Dreiecken in Zugrichtung.']]
    : ['Warmfront', ['Warme Luft gleitet langsam auf die kältere Luft auf. Die Grenzfläche ist sehr flach (auf 100 km nur etwa 1 km höher).', 'Schon lange vorher ziehen hohe Cirren auf, dann wird die Wolkendecke dichter und tiefer (Altostratus, Nimbostratus): lang anhaltender Regen.', 'Danach wird es milder.', 'Auf der Wetterkarte: rote Linie mit Halbkreisen in Zugrichtung.']],
  karte: () => S.auswahl && KARTE_INFO[S.auswahl] ? [KARTE_INFO[S.auswahl].t, KARTE_INFO[S.auswahl].x] : ['Die Wetterkarte', ['Die Bodenwetterkarte zeigt Hochs (H) und Tiefs (T), Linien gleichen Luftdrucks (Isobaren) und Wetterfronten.', 'Das Tief über dem Atlantik bringt mit seinen Fronten Wolken und Regen nach Westeuropa, das Hoch im Osten trockenes Wetter.', 'Tippe auf die Punkte.']],
  stroemung: () => { const s = S.auswahl; if (s && STROM[s]) return [STROM[s].n + (STROM[s].w ? ' (warm)' : ' (kalt)'), STROM[s].x];
    if (s === 'sinken') return ['Absinken im Nordatlantik', ['In der Grönlandsee und der Labradorsee kühlt das Oberflächenwasser im Winter stark ab. Kaltes und salzreiches Wasser ist dichter (schwerer) und sinkt in die Tiefe.', 'Als kaltes Tiefenwasser fließt es nach Süden. So wird immer wieder warmes Wasser von Süden nachgezogen (siehe „Umwälzströmung“).']];
    if (s && s.startsWith('ort_')) { const o = ORTE[s.slice(4)]; return [o[0], [`Mittlere Lufttemperatur: Januar ${o[3]} °C, Juli ${o[4]} °C, Jahr ${o[5]} °C (gerundet).`, o[3] > 0 ? 'Der Nordatlantikstrom und die Westwinde bringen milde Meeresluft: milde Winter, das Meer friert nicht zu.' : 'Hier fließt der kalte Labradorstrom, und im Winter weht oft eiskalte Luft vom Festland: Das Meer friert zu.']]; }
    return ['Der Golfstrom', ['Meeresströmungen sind wie Flüsse im Meer. Warme Strömungen (rot) kommen aus den Tropen, kalte (blau) aus den Polargebieten.', 'Der Golfstrom und seine Fortsetzung, der Nordatlantikstrom, bringen warmes Wasser bis vor Norwegen. Das Meer gibt Wärme an die Luft ab, die Westwinde tragen sie nach Europa.', 'Darum ist es bei uns viel milder als an der Ostküste Kanadas auf derselben geografischen Breite.', 'Tippe eine Strömung oder einen Ort an.']]; },
  umwaelz: () => ['Umwälzströmung (thermohaline Zirkulation)', ['Thermo = Wärme, halin = Salz: Temperatur und Salzgehalt bestimmen die Dichte des Meerwassers. Kaltes, salzreiches Wasser ist dichter und sinkt ab.', 'Im Nordatlantik kühlt das warme Wasser ab, sinkt bis in 2000–4000 m Tiefe und fließt am Meeresgrund nach Süden. An der Oberfläche strömt warmes Wasser nach. Ein ganzer Umlauf durch die Weltmeere dauert etwa 1000 Jahre.',
    S.schmelz ? 'Schmelzwasser vom Grönlandeis und mehr Regen machen das Oberflächenwasser süßer und leichter. Es sinkt schwerer ab. Nach dem Weltklimarat (IPCC, 2021) wird sich die Umwälzströmung in diesem Jahrhundert sehr wahrscheinlich abschwächen. Wie stark, wird noch erforscht.' : 'Wind (Westwinde, Passate) treibt die Strömungen an der Oberfläche an, das Absinken im Norden hält die Umwälzung in Gang.',
    'Versuch: Gefärbtes, kaltes Salzwasser in ein Becken mit warmem Leitungswasser gießen – es sinkt nach unten.']],
  vergleich: () => ['Gleiche Breite – anderes Klima', [S.paar === 'hamburg' ? 'Hamburg und Goose Bay in Labrador liegen fast auf derselben geografischen Breite (53 °N). Im Januar ist es in Goose Bay im Mittel fast 20 °C kälter.' : 'Bergen liegt sogar weiter nördlich als Nain in Labrador. Trotzdem ist der Januar in Bergen rund 20 °C wärmer.',
    'Grund: Vor Europa fließt der warme Nordatlantikstrom, die Westwinde bringen milde Meeresluft. Vor Labrador fließt der kalte Labradorstrom, und der Wind kommt im Winter oft vom eiskalten Festland.', 'Im Sommer ist der Unterschied viel kleiner.', 'Gerundete Klimamittelwerte (Richtwerte).']] };

// ---------- Teil 4: Wetterstation – Wetterelemente messen und protokollieren ----------
// Messregeln (vereinfacht nach DWD-Beobachterhandbuch): Lufttemperatur und Luftfeuchte in 2 m Höhe über kurzem Gras, im Schatten
// einer weißen, belüfteten Wetterhütte (Lamellenwände, Tür nach Norden); Niederschlag mit dem Hellmann-Messer (Auffangfläche 200 cm²,
// 1 m über Grund), 1 mm Niederschlag = 1 Liter je m²; Wind in 10 m Höhe über freiem Gelände; Luftdruck im Gebäude gemessen und auf
// Meereshöhe umgerechnet. Die Wetterlagen sind ausgedachte, typische Verläufe (keine Messreihe).
const ST = { lage: 'tief', h: 7, lauf: false, prot: [], letzt: 7 };
const pl = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
const LAGEN = {
  tief: { n: 'Ein Tief zieht durch (2 Tage)', dauer: 47 },
  hoch: { n: 'Hochdruckwetter im Sommer (1 Tag)', dauer: 23 } };
// Wetter zur Stunde h: Luftdruck (hPa), Temperatur (°C), relative Luftfeuchte (%), Niederschlag (mm/h), Windstärke (Bft), Richtung, Bewölkung (Achtel), Wolkenart
const wetterUm = (lage, h) => { const tg = h % 24, tag = Math.sin((tg - 9) / 24 * 2 * Math.PI);
  if (lage === 'hoch') { const T0 = 19 + 8 * tag; return { p: 1025 - .8 * Math.sin(tg / 24 * 2 * Math.PI), T: T0, rf: L.clamp(62 - 24 * tag, 35, 95), rr: 0, bft: tg > 10 && tg < 18 ? 2 : 1, richt: 'O', n: tg > 11 && tg < 18 ? 2 : 0, art: 'cumulus' }; }
  const p = pl([[0, 1021], [10, 1019], [22, 1006], [30, 1000], [32, 1002], [47, 1014]], h);
  let T = 11 + 5 * tag; if (h > 23 && h < 31) T += 4; if (h >= 33) T -= 4; if (h >= 31 && h < 33) T -= (h - 31) * 2;
  let rr = 0; if (h >= 17 && h < 24) rr = 1.2; if (h >= 31 && h < 32.5) rr = 5; if (h >= 36 && h < 37) rr = .8; if (h >= 40 && h < 40.7) rr = 1;
  const rf = L.clamp(rr > 0 ? 95 : 72 - 18 * tag + (h > 14 && h < 31 ? 10 : 0), 30, 98);
  const bft = Math.round(pl([[0, 2], [14, 3], [20, 4], [30, 4], [31.5, 7], [34, 5], [40, 4], [47, 3]], h));
  const richt = h < 14 ? 'SO' : h < 22 ? 'S' : h < 31 ? 'SW' : h < 38 ? 'W' : 'NW';
  const n = h < 8 ? 1 : h < 14 ? 3 : h < 17 ? 6 : h < 24 ? 8 : h < 30.5 ? 7 : h < 33 ? 8 : h < 41 ? 5 : 3;
  const art = h < 8 ? 'klar' : h < 14 ? 'cirrus' : h < 17 ? 'alto' : h < 24 ? 'nimbo' : h < 30.5 ? 'stratus' : h < 33 ? 'cb' : 'cumulus';
  return { p, T, rf, rr, bft, richt, n, art }; };
const regenSumme = (lage, a, b) => { let s = 0; for (let x = a; x < b; x += .05) s += wetterUm(lage, x).rr * .05; return s; };
const uhr = h => `${h >= 24 ? 'Tag 2, ' : ST.lage === 'tief' ? 'Tag 1, ' : ''}${String(Math.floor(h % 24)).padStart(2, '0')}:${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')} Uhr`;
const RICHT_W = { N: 0, NO: 45, O: 90, SO: 135, S: 180, SW: 225, W: 270, NW: 315 };
const eintragen = () => { const w = wetterUm(ST.lage, ST.h), mm = regenSumme(ST.lage, ST.letzt, ST.h);
  ST.prot.push({ h: ST.h, zeit: uhr(ST.h), T: w.T, rf: w.rf, p: w.p, mm, bft: w.bft, richt: w.richt, n: w.n }); ST.letzt = ST.h; if (ST.prot.length > 14) ST.prot.shift(); };

const malStation = dt => { const lage = ST.lage, dauer = LAGEN[lage].dauer;
  if (ST.lauf) { ST.h = Math.min(dauer, ST.h + dt * 1.2); if (ST.h >= dauer) ST.lauf = false; }
  const h = ST.h, w = wetterUm(lage, h), tg = h % 24, licht = L.clamp(Math.sin((tg - 6) / 12 * Math.PI) * 1.6, 0, 1), d = dk(), gy = 400, wind = w.bft;
  /* Himmel, Tageslicht und Bewölkung */ himmel(BX, BY, BB, gy - BY); if (w.n >= 7) { c.fillStyle = 'rgba(70,80,95,.45)'; c.fillRect(BX, BY, BB, gy - BY); }
  if (licht > 0 && w.n < 7) sonne(140 + (tg - 6) / 12 * 600, 230 - licht * 170, 22);
  if (licht < 1) { c.fillStyle = `rgba(4,9,22,${(1 - licht) * .78})`; c.fillRect(BX, BY, BB, gy - BY); if (w.n < 5) { const r = zuf(5); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${(1 - licht) * .7 * r()})`; c.fillRect(BX + r() * BB, BY + r() * 220, 1.6, 1.6); } } }
  const zug = T * (6 + wind * 4), ga = .55 + licht * .45;
  if (w.art === 'cirrus') { wolke('cirrus', ((80 + zug) % 1000) - 120, 40, 360, 70, 4, ga); wolke('cirrus', ((520 + zug) % 1000) - 120, 80, 300, 60, 9, ga); }
  else if (w.art === 'alto') wolke('alto', BX - 20, 60, BB + 40, 90, 11, ga);
  else if (w.art === 'nimbo') wolke('nimbo', BX - 30, 30, BB + 60, 170, 12, ga);
  else if (w.art === 'stratus') wolke('stratus', BX - 30, 70, BB + 60, 110, 13, ga);
  else if (w.art === 'cb') { wolke('cb', 200, -40, 560, 380, 14, ga); }
  else if (w.art === 'cumulus' && w.n > 0) for (let i = 0; i < Math.ceil(w.n / 2) + 1; i++) wolke('cumulus', ((i * 300 + zug) % 1100) - 200, 90 + (i % 2) * 40, 170, 80, 30 + i, ga);
  if (w.rr > 0) regen(BX, BX + BB, 120, gy + 60, Math.min(2.2, .4 + w.rr * .35), 'regen', -wind * 4);
  if (w.art === 'cb' && (T % 4) < .1) blitz(470, 300, gy - 4, Math.floor(T / 4));
  huegel(BX, BB, gy, 50, 3, d ? '#2c4636' : '#a3bf95'); wiese(BX, gy, BB, 40);
  if (licht < 1) { c.fillStyle = `rgba(4,9,22,${(1 - licht) * .5})`; c.fillRect(BX, gy - 60, BB, 100); }
  for (let i = 0; i < 4; i++) baum(760 + i * 28, gy + 4, 90 + i * 9, Math.sin(T * (1 + wind * .3) + i) * wind * 1.2 + wind * 2, 50 + i);
  /* Zaun */ c.strokeStyle = d ? '#8b7a63' : '#a68b67'; c.lineWidth = 3; for (let x = 30; x < 700; x += 40) linie(x, gy + 26, x, gy - 4); c.lineWidth = 2; linie(30, gy + 6, 690, gy + 6); linie(30, gy + 16, 690, gy + 16);
  /* Wetterhütte: weiß, Lamellen, auf Gestell, Messfühler in 2 m Höhe */ const hx = 110, hw = 110, hh2 = 96, hy = gy - 150;
  for (const lx of [hx + 10, hx + hw - 16]) { c.fillStyle = vl(lx, 0, lx + 7, 0, ['#d1d5db', '#ffffff', '#9ca3af']); c.fillRect(lx, hy + hh2, 7, gy - hy - hh2 + 6); }
  c.fillStyle = vl(hx, 0, hx + hw, 0, ['#e5e7eb', '#ffffff', '#cbd5e1']); c.fillRect(hx, hy, hw, hh2);
  c.strokeStyle = 'rgba(100,116,139,.55)'; c.lineWidth = 1.2; for (let y = hy + 6; y < hy + hh2 - 2; y += 6) { linie(hx + 5, y, hx + hw / 2 - 3, y + 3); linie(hx + hw / 2 + 3, y, hx + hw - 5, y + 3); }
  c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.strokeRect(hx, hy, hw, hh2); linie(hx + hw / 2, hy, hx + hw / 2, hy + hh2);
  c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(hx - 8, hy + 2); c.lineTo(hx + hw / 2, hy - 18); c.lineTo(hx + hw + 8, hy + 2); c.closePath(); c.fill(); c.strokeStyle = '#94a3b8'; c.stroke();
  M.schatten(c, hx + hw / 2, gy + 4, hw * 1.4, 6, .3);
  c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; linie(hx - 26, gy, hx - 26, hy + hh2 / 2); c.restore(); txt('2 m', hx - 30, (gy + hy + hh2 / 2) / 2, { px: 13, fett: 1, al: 'right', farbe: '#fff', halo: 's' });
  etikett('Wetterhütte: Thermometer und\nHygrometer im Schatten, belüftet', 40, hy - 60, hx + hw / 2, hy - 14, { bild: 1, px: 14 });
  /* Niederschlagsmesser nach Hellmann (1 m) */ const rx = 330, rtop = gy - 92; c.fillStyle = M.metall(c, rx - 3, 0, 6, 0); c.fillRect(rx - 3, rtop + 40, 6, gy - rtop - 40);
  c.fillStyle = M.metall(c, rx - 17, 0, 34, 0, false, 'chrom'); c.fillRect(rx - 17, rtop, 34, 46); c.fillStyle = '#334155'; c.beginPath(); c.ellipse(rx, rtop, 17, 4, 0, 0, 7); c.fill(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 1.5; c.stroke();
  etikett('Niederschlagsmesser\n(1 m hoch)', 360, rtop - 30, rx + 12, rtop + 6, { bild: 1, px: 14 });
  /* Messmast 10 m (verkürzt) mit Schalenkreuz und Windfahne */ const mx = 560, mt = 120; c.fillStyle = vl(mx - 4, 0, mx + 4, 0, ['#6b7280', '#e5e7eb', '#6b7280']); c.fillRect(mx - 4, mt, 8, gy - mt);
  c.fillStyle = M.metall(c, 0, mt, 0, 6, true); c.fillRect(mx - 60, mt, 120, 6);
  const ax = mx - 52, ay = mt - 26; c.fillStyle = M.metall(c, ax - 2, 0, 4, 0); c.fillRect(ax - 2, ay, 4, 26);
  for (let i = 0; i < 3; i++) { const a = (S.rot || 0) + i * 2.094, bx = ax + Math.cos(a) * 30, by = ay + Math.sin(a) * 7; c.strokeStyle = '#9ca3af'; c.lineWidth = 2; linie(ax, ay, bx, by); c.fillStyle = rgr(bx - 3, by - 3, 1, 10, ['#ffffff', '#9ca3af', '#4b5563']); c.beginPath(); c.arc(bx, by, 8, 0, 7); c.fill(); }
  const fx = mx + 52, fy = mt - 22, wr = RICHT_W[w.richt] * Math.PI / 180; c.fillStyle = M.metall(c, fx - 2, 0, 4, 0); c.fillRect(fx - 2, fy, 4, 22);
  const tipX = fx + Math.sin(wr) * 34, tipY = fy - Math.cos(wr) * 34 * .35, enX = fx - Math.sin(wr) * 32, enY = fy + Math.cos(wr) * 32 * .35; c.strokeStyle = '#1f2937'; c.lineWidth = 3; linie(tipX, tipY, enX, enY); spitze(tipX, tipY, Math.atan2(tipY - enY, tipX - enX), 12, '#b91c1c');
  c.fillStyle = '#6b7280'; c.fillRect(enX - 3, enY - 18, 6, 18);
  etikett('Wind in 10 m Höhe\n(Mast verkürzt)', 600, mt + 60, mx + 4, mt + 50, { bild: 1, px: 14 });
  /* Uhrzeit */ schild(uhr(h) + '  ·  ' + LAGEN[lage].n, BX + 14, BY + 34, { px: 16 });
  /* Ablesung: fünf Instrumente */ const iy = 436, ih = 318, kw = 166; c.fillStyle = d ? '#1e293b' : '#e2e8f0'; c.fillRect(BX, iy - 10, BB, BY + BHH - iy + 10);
  const kachel = (i, titel) => { const x = BX + 8 + i * (kw + 3); karte(x, iy, kw, ih); txt(titel, x + kw / 2, iy + 24, { px: 14, fett: 1, al: 'center' }); return x; };
  /* 1 Thermometer */ { const x = kachel(0, 'Thermometer'), cx = x + 44, top = iy + 50, un = iy + 250, f = t => un - (t + 10) / 50 * (un - top);
    c.fillStyle = d ? '#e2e8f0' : '#ffffff'; rr(cx - 26, top - 12, 52, un - top + 46, 8); c.fill(); c.strokeStyle = '#94a3b8'; c.stroke();
    for (let t = -10; t <= 40; t += 2) { const y = f(t); c.strokeStyle = '#334155'; c.lineWidth = t % 10 ? .8 : 1.5; linie(cx + 6, y, cx + (t % 10 ? 12 : 18), y); if (!(t % 10)) txt(String(t), cx - 8, y + 4, { px: 12, al: 'right', farbe: '#334155' }); }
    c.fillStyle = 'rgba(203,213,225,.9)'; rr(cx - 3, top - 6, 6, un - top + 12, 3); c.fill(); c.fillStyle = '#dc2626'; c.fillRect(cx - 1.8, f(w.T), 3.6, un - f(w.T) + 8); c.fillStyle = rgr(cx - 2, un + 14, 1, 8, ['#fca5a5', '#dc2626', '#7f1d1d']); c.beginPath(); c.arc(cx, un + 16, 7, 0, 7); c.fill();
    txt(z(w.T, 1) + ' °C', x + kw - 12, iy + 150, { px: 20, fett: 1, al: 'right' }); txt('Lufttemperatur', x + kw - 12, iy + 172, { px: 12, al: 'right', farbe: L.farbe('muted') }); }
  /* 2 Hygrometer */ { const x = kachel(1, 'Hygrometer'), cx = x + kw / 2, cy = iy + 130, R = 62, wi = q => (-135 + q * 2.7) * Math.PI / 180 - Math.PI / 2;
    c.fillStyle = rgr(cx - 20, cy - 20, 5, R + 8, ['#f6e3a0', '#c39a3c', '#6f5318']); c.beginPath(); c.arc(cx, cy, R + 7, 0, 7); c.fill(); c.fillStyle = '#fbfaf5'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.lineWidth = 8; for (const [a, b, f] of [[0, 30, '#f59e0b'], [30, 70, '#22c55e'], [70, 100, '#3b82f6']]) { c.strokeStyle = f; c.beginPath(); c.arc(cx, cy, R - 10, wi(a), wi(b)); c.stroke(); }
    for (let q = 0; q <= 100; q += 10) { const a = wi(q); c.strokeStyle = '#1f2937'; c.lineWidth = 1.5; linie(cx + Math.cos(a) * (R - 16), cy + Math.sin(a) * (R - 16), cx + Math.cos(a) * (R - 24), cy + Math.sin(a) * (R - 24)); if (!(q % 20)) txt(String(q), cx + Math.cos(a) * (R - 34), cy + Math.sin(a) * (R - 34) + 4, { px: 12, al: 'center', farbe: '#1f2937', fett: 1 }); }
    const a = wi(w.rf); c.strokeStyle = '#111827'; c.lineWidth = 2.5; linie(cx, cy, cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14)); c.fillStyle = '#b98f33'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill(); txt('%', cx, cy + 26, { px: 12, al: 'center', farbe: '#374151' });
    txt(z(w.rf, 0) + ' %', cx, iy + 232, { px: 20, fett: 1, al: 'center' }); txt('relative Luftfeuchte', cx, iy + 254, { px: 12, al: 'center', farbe: L.farbe('muted') }); txt('trocken · normal · feucht', cx, iy + 274, { px: 12, al: 'center', farbe: L.farbe('muted') }); }
  /* 3 Barometer mit Tendenz */ { const x = kachel(2, 'Barometer'), cx = x + kw / 2, cy = iy + 120, R = 58, wi = q => (-150 + (q - 960) / 90 * 300) * Math.PI / 180 - Math.PI / 2, dp = w.p - wetterUm(lage, Math.max(0, h - 3)).p;
    c.fillStyle = rgr(cx - 20, cy - 20, 5, R + 8, ['#f6e3a0', '#c39a3c', '#6f5318']); c.beginPath(); c.arc(cx, cy, R + 7, 0, 7); c.fill(); c.fillStyle = '#fbfaf5'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    for (let q = 960; q <= 1050; q += 5) { const a = wi(q); c.strokeStyle = '#1f2937'; c.lineWidth = q % 10 ? .8 : 1.6; linie(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6), cx + Math.cos(a) * (R - (q % 10 ? 11 : 15)), cy + Math.sin(a) * (R - (q % 10 ? 11 : 15))); if (!(q % 20)) txt(String(q), cx + Math.cos(a) * (R - 27), cy + Math.sin(a) * (R - 27) + 4, { px: 12, al: 'center', farbe: '#1f2937', fett: 1 }); }
    const a = wi(w.p); c.strokeStyle = '#111827'; c.lineWidth = 2.5; linie(cx, cy, cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10)); c.fillStyle = '#b98f33'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
    txt(z(w.p, 0) + ' hPa', cx, iy + 214, { px: 20, fett: 1, al: 'center' }); const fa = dp < -1 ? '#dc2626' : dp > 1 ? '#16a34a' : L.farbe('muted');
    txt(`in 3 h: ${dp > 0 ? '+' : ''}${z(dp, 1)} hPa ${dp < -1 ? '↘' : dp > 1 ? '↗' : '→'}`, cx, iy + 238, { px: 13, fett: 1, al: 'center', farbe: fa });
    umbruch(dp < -1 ? 'fällt: Tief kommt, Wetter wird schlechter' : dp > 1 ? 'steigt: Wetter bessert sich' : 'gleichbleibend', x + 10, iy + 260, kw - 20, 17, { px: 12, farbe: fa }); }
  /* 4 Niederschlagsmesser: Auffanggefäß und Messglas */ { const x = kachel(3, 'Niederschlag'), mm = regenSumme(lage, ST.letzt, h), gx = x + 40, top = iy + 60, un = iy + 240, k2 = (un - top) / 20;
    c.fillStyle = M.metall(c, gx - 22, 0, 44, 0, false, 'chrom'); c.fillRect(gx - 22, top - 6, 44, 30); c.fillStyle = '#475569'; c.beginPath(); c.moveTo(gx - 20, top - 4); c.lineTo(gx + 20, top - 4); c.lineTo(gx + 3, top + 20); c.lineTo(gx - 3, top + 20); c.closePath(); c.fill();
    txt('Trichter', gx, top - 12, { px: 12, al: 'center', farbe: L.farbe('muted') });
    const mx2 = x + 112; c.fillStyle = 'rgba(219,234,254,.35)'; rr(mx2 - 16, top, 32, un - top, 5); c.fill(); c.strokeStyle = M.kante(); c.lineWidth = 1.5; c.stroke();
    const fy = un - Math.min(20, mm) * k2; c.fillStyle = 'rgba(59,130,246,.65)'; c.fillRect(mx2 - 14, fy, 28, un - fy - 2);
    for (let q = 0; q <= 20; q++) { const y = un - q * k2; c.strokeStyle = '#334155'; c.lineWidth = q % 5 ? .7 : 1.4; linie(mx2 + 16, y, mx2 + (q % 5 ? 21 : 26), y); if (!(q % 5)) txt(String(q), mx2 + 30, y + 4, { px: 12 }); }
    txt('Messglas (mm)', mx2, un + 16, { px: 12, al: 'center', farbe: L.farbe('muted') });
    txt(z(mm, 1) + ' mm', gx + 6, iy + 150, { px: 18, fett: 1, al: 'center' }); txt('= ' + z(mm, 1) + ' l/m²', gx + 6, iy + 170, { px: 12, al: 'center', farbe: L.farbe('muted') });
    txt('seit letzter Ablesung', x + kw / 2, iy + 290, { px: 12, al: 'center', farbe: L.farbe('muted') }); txt(w.rr > 0 ? `jetzt: ${z(w.rr, 1)} mm/h` : 'jetzt: kein Regen', x + kw / 2, iy + 306, { px: 12, fett: 1, al: 'center' }); }
  /* 5 Wind */ { const x = kachel(4, 'Wind'), cx = x + kw / 2, cy = iy + 112, R = 54, wr2 = RICHT_W[w.richt] * Math.PI / 180;
    c.fillStyle = d ? '#0f172a' : '#f8fafc'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.stroke();
    for (const [bu, g] of [['N', 0], ['O', 90], ['S', 180], ['W', 270]]) { const a = g * Math.PI / 180; txt(bu, cx + Math.sin(a) * (R - 12), cy - Math.cos(a) * (R - 12) + 5, { px: 13, fett: 1, al: 'center' }); }
    const fxp = cx + Math.sin(wr2) * (R - 28), fyp = cy - Math.cos(wr2) * (R - 28), txp = cx - Math.sin(wr2) * (R - 42), typ = cy + Math.cos(wr2) * (R - 42); pfeil(fxp, fyp, txp, typ, '#2563eb', 4);
    txt(`aus ${w.richt}`, cx, iy + 196, { px: 16, fett: 1, al: 'center' }); txt(`${z(kmh(w.bft), 0)} km/h`, cx, iy + 222, { px: 18, fett: 1, al: 'center' }); txt(`Stärke ${w.bft} Bft`, cx, iy + 244, { px: 13, al: 'center' }); txt(BFT[w.bft][1], cx, iy + 262, { px: 12, al: 'center', farbe: L.farbe('muted') });
    txt(`Bewölkung: ${w.n}/8`, cx, iy + 296, { px: 12, fett: 1, al: 'center' }); }
};
// Protokoll in der Infokarte
const protokoll = y => { const x0 = KX + 12, sp = [0, 82, 136, 180, 236, 282]; let yy = y + 4;
  const kopf = ['Zeit', '°C', '%', 'hPa', 'mm', 'Wind']; kopf.forEach((k, i) => txt(k, x0 + sp[i], yy, { px: 12, fett: 1, farbe: L.farbe('muted') })); yy += 6; c.strokeStyle = L.farbe('line'); linie(x0, yy, KX + KB - 12, yy); yy += 18;
  if (!ST.prot.length) { umbruch('Noch keine Messwerte. Stelle eine Uhrzeit ein und tippe auf „Messwerte eintragen“.', x0, yy, KB - 30, 19, { px: 14, farbe: L.farbe('muted') }); return; }
  ST.prot.forEach((e, i) => { const vor = ST.prot[i - 1], dp = vor ? e.p - vor.p : 0;
    txt(e.zeit.replace(' Uhr', '').replace('Tag ', 'T'), x0 + sp[0], yy, { px: 12 }); txt(z(e.T, 1), x0 + sp[1], yy, { px: 12 }); txt(z(e.rf, 0), x0 + sp[2], yy, { px: 12 });
    txt(z(e.p, 0) + (dp < -1 ? ' ↘' : dp > 1 ? ' ↗' : ''), x0 + sp[3], yy, { px: 12, fett: dp < -1 || dp > 1, farbe: dp < -1 ? '#dc2626' : dp > 1 ? '#16a34a' : undefined }); txt(z(e.mm, 1), x0 + sp[4], yy, { px: 12 }); txt(e.bft + ' ' + e.richt, x0 + sp[5], yy, { px: 12 }); yy += 21; });
  /* Verlauf Luftdruck und Temperatur aus dem Protokoll */ if (ST.prot.length >= 2) { const gx = x0 + 28, gw = KB - 60, gt = yy + 14, gh = 110, ps = ST.prot.map(e => e.p), ts = ST.prot.map(e => e.T), h0 = ST.prot[0].h, h1 = Math.max(h0 + 1, ST.prot[ST.prot.length - 1].h);
    const pmin = Math.min(...ps) - 2, pmax = Math.max(...ps) + 2, tmin = Math.min(...ts) - 2, tmax = Math.max(...ts) + 2, X = hh => gx + (hh - h0) / (h1 - h0) * gw;
    c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.strokeRect(gx, gt, gw, gh); txt('Luftdruck', gx, gt - 4, { px: 12, fett: 1, farbe: '#2563eb' }); txt('Temperatur', gx + gw, gt - 4, { px: 12, fett: 1, al: 'right', farbe: '#dc2626' });
    for (const [arr, mn, mx3, f] of [[ps, pmin, pmax, '#2563eb'], [ts, tmin, tmax, '#dc2626']]) { c.strokeStyle = f; c.lineWidth = 2.5; c.beginPath(); ST.prot.forEach((e, i) => { const yv = gt + gh - (arr[i] - mn) / (mx3 - mn) * gh; i ? c.lineTo(X(e.h), yv) : c.moveTo(X(e.h), yv); }); c.stroke(); ST.prot.forEach((e, i) => { c.fillStyle = f; c.beginPath(); c.arc(X(e.h), gt + gh - (arr[i] - mn) / (mx3 - mn) * gh, 3, 0, 7); c.fill(); }); }
    txt(z(pmax - 2, 0) + ' hPa', gx - 4, gt + 10, { px: 12, al: 'right', farbe: '#2563eb' }); txt(z(pmin + 2, 0), gx - 4, gt + gh, { px: 12, al: 'right', farbe: '#2563eb' }); } };
INFO.station = () => ['Wetterprotokoll', ['Lies die Messgeräte ab und trage die Werte ein. Achte darauf, wie sich die Werte gemeinsam ändern.']];

// ---------- Versuch ----------
const SICHTEN = { druck: [['hochtief', '⬆️ Hoch und Tief'], ['landsee', '🏖️ Land-See-Wind'], ['beaufort', '🌬️ Beaufort-Skala']],
  wolken: [['aufstieg', '☁️ Wolkenbildung'], ['arten', '🌥️ Wolkenarten'], ['nieder', '🌧️ Regen, Schnee, Hagel'], ['front', '↔️ Warm- und Kaltfront'], ['karte', '🗺️ Wetterkarte']],
  golf: [['stroemung', '🌊 Meeresströmungen'], ['umwaelz', '🔄 Umwälzströmung'], ['vergleich', '🌡️ Klimavergleich']],
  station: [['station', '📋 Wetterstation und Protokoll'], ['messen', '🧭 Barometer und Windmesser im Detail']] };
const MAL = { hochtief: malHochTief, landsee: malLandSee, messen: malMessen, beaufort: malBeaufort, aufstieg: malAufstieg, arten: malArten, nieder: malNieder, front: malFront, karte: malKarte, stroemung: malStroemung, umwaelz: malUmwaelz, vergleich: malVergleich, station: malStation };
const sicht = () => S.sicht[S.teil];

L.versuch({ id: 'wetter', fach: 'physik', bereich: 'Wetter & Klima', icon: '🌦️', titel: 'Wetter und Wind: Luftdruck, Wind, Wolken, Golfstrom', jg: '5–9',
  stichworte: 'Wetter Luftdruck Hochdruck Tiefdruck Hoch Tief Wind Corioliskraft Erddrehung Seewind Landwind Barometer Anemometer Windmesser Windfahne Windrichtung Beaufort Windstärke Sturm Orkan Wolken Wolkenbildung Taupunkt Kondensation Cumulus Stratus Cirrus Cumulonimbus Gewitter Blitz Regen Schnee Hagel Niederschlag Warmfront Kaltfront Okklusion Wetterkarte Isobaren Golfstrom Nordatlantikstrom Meeresströmung Labradorstrom thermohaline Zirkulation Umwälzströmung Klima Seeklima Erdkunde Wetterstation Wetterhütte Thermometer Hygrometer Luftfeuchte Niederschlagsmesser Regenmesser Wetterprotokoll Wetterbeobachtung',
  kurz: 'Wie Hoch und Tief entstehen und warum der Wind vom Hoch zum Tief weht, Land-See-Wind, Barometer, Windmesser und Beaufort-Skala. Wolkenbildung und Taupunkt, Wolkenarten, Regen, Schnee und Hagel, Fronten und Wetterkarte. Golfstrom, Umwälzströmung und das milde Klima Europas. Eine Wetterstation: Messwerte ablesen und ins Wetterprotokoll eintragen.',
  start(v) {
    const C = v.canvas(); c = C.ctx; T = 0; let geo = { u: 1, ox: 0, oy: 0 };
    Object.assign(S, { teil: 'druck', sicht: { druck: 'hochtief', wolken: 'aufstieg', golf: 'stroemung', station: 'station' }, coriolis: true, tag: true, p: 1013, pRef: 1013, bft: 4, richt: 'W', T0: 20, Td: 12, hz: 0, steigt: true, nieder: 'regen', front: 'kalt', auswahl: null, schmelz: false, paar: 'hamburg', rot: 0 });
    const gs = new Set(['hochtief']); let erreicht = false; wolkeWuchs = 0;
    v.loop(dt => { T += dt; c = C.ctx; const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh); ziele = [];
      const u = Math.min(W / BW, Hh / BH), ox = (W - BW * u) / 2, oy = (Hh - BH * u) / 2; geo = { u, ox, oy };
      S.rot = (S.rot || 0) + dt * kmh(sicht() === 'station' ? wetterUm(ST.lage, ST.h).bft : S.bft) * .045;
      c.save(); c.translate(ox, oy); c.scale(u, u);
      const s = sicht(); bildfeld(BX, BY, BB, BHH, () => MAL[s](dt));
      const [ti, abs] = INFO[s]();
      info(ti, abs, { danach: y => {
        if (s === 'beaufort') { let yy = y + 4; BFT.forEach(([n, name, a, b]) => { const an = n === S.bft; if (an) { c.fillStyle = 'rgba(245,158,11,.25)'; rr(KX + 12, yy - 16, KB - 24, 23, 5); c.fill(); }
          txt(String(n), KX + 30, yy, { px: 15, fett: 1, al: 'center' }); txt(name, KX + 50, yy, { px: 15, fett: an }); txt(n === 0 ? '< 1' : n === 12 ? '≥ 118' : `${a}–${b}`, KX + KB - 70, yy, { px: 14, al: 'right' }); txt('km/h', KX + KB - 22, yy, { px: 12, al: 'right', farbe: L.farbe('muted') }); yy += 25; }); }
        if (s === 'aufstieg') lupeKondensation(y);
        if (s === 'station') protokoll(y);
        if (s === 'arten' || s === 'karte' || s === 'stroemung') tippHinweis(S.auswahl ? 'Im Bild andere Stelle antippen' : 'Im Bild antippen'); } });
      c.restore();
      if (s === 'aufstieg' && S.hz >= basis() && basis() <= 3000) erreicht = true; });
    const punkt = p => [(p.x - geo.ox) / geo.u, (p.y - geo.oy) / geo.u];
    v.zeiger(C.cv, { down: p => { const [x, y] = punkt(p); let best = null, bd = 1e9; for (const q of ziele) { const dd = Math.hypot(x - q.x, y - q.y); if (dd < q.r && dd < bd) { bd = dd; best = q; } }
      if (!best) return; const s = sicht(); if (s === 'front') { S.front = best.id; gs.add('front_' + best.id); zeigeReg(); } else { S.auswahl = best.id; gs.add(s + '_' + best.id); } v.aktualisiere(); } });
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = ''; const s = sicht();
      reg.append(v.titel('Ansicht'), v.wahl(SICHTEN[S.teil], s, w => { S.sicht[S.teil] = w; S.auswahl = null; gs.add(w); if (w === 'aufstieg') { S.hz = 0; wolkeWuchs = 0; } zeigeReg(); }));
      if (s === 'hochtief') reg.append(v.titel('Erddrehung'), v.wahl([['an', '🌍 mit Erddrehung (Nordhalbkugel)'], ['aus', '◯ gedacht: ohne Erddrehung']], S.coriolis ? 'an' : 'aus', w => { S.coriolis = w === 'an'; gs.add('cor-' + w); }));
      else if (s === 'landsee') reg.append(v.titel('Tageszeit'), v.wahl([['tag', '☀️ Tag'], ['nacht', '🌙 Nacht']], S.tag ? 'tag' : 'nacht', w => { S.tag = w === 'tag'; gs.add(w); }));
      else if (s === 'messen') reg.append(v.stufen({ label: 'Luftdruck (Barometer)', min: 960, max: 1050, step: 1, wert: S.p, einheit: 'hPa', onInput: w => { S.p = w; } }),
        h('div', { class: 'reihe' }, v.knopf('🔁 Vergleichszeiger einstellen', () => { S.pRef = S.p; }), v.knopf('1013 hPa', () => { S.p = 1013; zeigeReg(); })),
        v.titel('Wind kommt aus'), v.wahl(['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'].map(k => [k, k]), S.richt, w => { S.richt = w; gs.add('richt'); }),
        v.stufen({ label: 'Windstärke (Beaufort)', min: 0, max: 12, step: 1, wert: S.bft, einheit: 'Bft', onInput: w => { S.bft = w; gs.add('bft' + w); } }));
      else if (s === 'beaufort') reg.append(v.stufen({ label: 'Windstärke (Beaufort)', min: 0, max: 12, step: 1, wert: S.bft, einheit: 'Bft', onInput: w => { S.bft = w; gs.add('bft' + w); } }), v.text('Die Bilder zeigen typische Wirkungen des Windes an Land und auf dem Wasser.'));
      else if (s === 'aufstieg') reg.append(v.stufen({ label: 'Temperatur am Boden', min: 5, max: 32, step: 1, wert: S.T0, einheit: '°C', onInput: w => { S.T0 = w; S.hz = 0; wolkeWuchs = 0; } }),
        v.stufen({ label: 'Taupunkt am Boden (Luftfeuchte)', min: 0, max: 30, step: 1, wert: S.Td, einheit: '°C', onInput: w => { S.Td = Math.min(w, S.T0); S.hz = 0; wolkeWuchs = 0; gs.add('td'); } }),
        h('div', { class: 'reihe' }, v.knopf('↺ Luftpaket neu starten', () => { S.hz = 0; wolkeWuchs = 0; S.steigt = true; }), v.knopf(S.steigt ? '⏸ Anhalten' : '▶ Weiter', () => { S.steigt = !S.steigt; zeigeReg(); })),
        v.text('Feuchte Luft hat einen hohen Taupunkt. Je näher Temperatur und Taupunkt beieinander liegen, desto tiefer bildet sich die Wolke.'));
      else if (s === 'nieder') reg.append(v.titel('Niederschlag'), v.wahl([['regen', '🌧️ Regen'], ['schnee', '❄️ Schnee'], ['hagel', '🧊 Hagel']], S.nieder, w => { S.nieder = w; gs.add(w); }));
      else if (s === 'front') reg.append(v.titel('Front'), v.wahl([['kalt', '🔵 Kaltfront'], ['warm', '🔴 Warmfront']], S.front, w => { S.front = w; gs.add('front_' + w); }), v.text('Schematischer Querschnitt, stark überhöht: In Wirklichkeit ist eine Warmfront mehrere hundert Kilometer breit.'));
      else if (s === 'arten' || s === 'karte' || s === 'stroemung') reg.append(v.text(s === 'arten' ? 'Tippe im Bild auf eine Wolke oder die Tropopause.' : s === 'karte' ? 'Tippe auf H, T, Fronten, Isobaren, Warmsektor oder Windpfeile.' : 'Tippe auf eine Strömung, einen Ort oder ein Absinkgebiet (⊗).'), v.knopf('Auswahl aufheben', () => { S.auswahl = null; }));
      else if (s === 'umwaelz') reg.append(v.titel('Nordatlantik'), v.wahl([['heute', '🌊 heutiger Zustand'], ['schmelz', '🧊 viel Schmelzwasser (Modell)']], S.schmelz ? 'schmelz' : 'heute', w => { S.schmelz = w === 'schmelz'; gs.add('um_' + w); }));
      else if (s === 'station') reg.append(v.titel('Wetterlage'), v.wahl(Object.entries(LAGEN).map(([k, l]) => [k, (k === 'tief' ? '🌧️ ' : '☀️ ') + l.n]), ST.lage, w => { ST.lage = w; ST.h = 7; ST.letzt = 7; ST.prot = []; ST.lauf = false; gs.add('lage_' + w); zeigeReg(); }),
        v.stufen({ label: 'Uhrzeit (Stunden seit Mitternacht)', min: 0, max: LAGEN[ST.lage].dauer, step: 1, wert: Math.round(ST.h), einheit: 'h', onInput: w => { ST.h = w; ST.lauf = false; } }),
        h('div', { class: 'reihe' }, v.knopf(ST.lauf ? '⏸ Anhalten' : '▶ Zeit laufen lassen', () => { if (ST.h >= LAGEN[ST.lage].dauer) ST.h = 0; ST.lauf = !ST.lauf; zeigeReg(); }), v.knopf('📝 Messwerte eintragen', () => { eintragen(); gs.add('prot'); }), v.knopf('🗑 Protokoll leeren', () => { ST.prot = []; ST.letzt = ST.h; })),
        v.text('Früher wurde um 7, 14 und 21 Uhr abgelesen. Der Regenmesser wird beim Ablesen geleert: Er zeigt den Niederschlag seit der letzten Ablesung.'));
      else if (s === 'vergleich') reg.append(v.titel('Orte vergleichen'), v.wahl([['hamburg', 'Hamburg ↔ Goose Bay (53 °N)'], ['bergen', 'Bergen (60 °N) ↔ Nain (57 °N)']], S.paar, w => { S.paar = w; gs.add('paar_' + w); }));
      if (S.teil === 'golf') reg.append(h('div', { class: 'reihe' }, v.knopf('🌊 Ausführlich: Versuch „Golfstrom: Wirkung auf Wetter und Klima“', () => { location.hash = 'golfstrom'; }))); };
    v.regler.append(v.titel('Teil'), v.wahl([['druck', '🌬️ Luftdruck und Wind'], ['wolken', '☁️ Wolken und Niederschlag'], ['golf', '🌊 Golfstrom'], ['station', '🌡️ Wetterstation']], S.teil, w => { S.teil = w; S.auswahl = null; gs.add(sicht()); zeigeReg(); }), reg);
    zeigeReg();
    const tippe = (pre, ids) => ids.every(i => gs.has(pre + '_' + i));
    v.schritte([
      { text: '<b>Hoch und Tief:</b> Wo steigt die Luft auf, wo sinkt sie ab? In welche Richtung weht der Wind am Boden?', pruef: () => S.teil === 'druck' && sicht() === 'hochtief' },
      { text: 'Schalte die <b>Erddrehung</b> aus und wieder ein. Wie strömt die Luft auf der Nordhalbkugel in ein Tief?', pruef: () => gs.has('cor-aus') && S.coriolis, tipp: 'Achte in der Draufsicht auf die Pfeile: gegen oder mit dem Uhrzeigersinn?' },
      { text: '<b>Land-See-Wind:</b> Vergleiche Tag und Nacht. Warum dreht der Wind?', pruef: () => gs.has('nacht') && gs.has('tag') },
      { text: '<b>Wetterstation:</b> Lass das Tief durchziehen und trage mindestens fünf Messwerte ins Protokoll ein (z. B. alle 6 Stunden). Wann fällt der Luftdruck, wann regnet es, wann dreht der Wind?', pruef: () => ST.lage === 'tief' && ST.prot.length >= 5, tipp: 'Fällt der Luftdruck, kommt das Tief näher.' },
      { text: '<b>Barometer im Detail:</b> Lass den Luftdruck unter 1000 hPa fallen. Welches Wetter ist zu erwarten?', pruef: () => sicht() === 'messen' && S.p < 1000 },
      { text: '<b>Beaufort-Skala:</b> Woran erkennst du Windstärke 8? Ab welcher Stärke spricht man von Sturm?', pruef: () => gs.has('bft8') },
      { text: '<b>Wolkenbildung:</b> Stelle 24 °C am Boden und einen Taupunkt von 16 °C ein. In welcher Höhe bildet sich die Wolke? Rechne nach.', pruef: () => S.T0 === 24 && tdB() === 16 && erreicht, tipp: '125 m × (24 − 16)' },
      { text: '<b>Wolkenarten:</b> Tippe Cirrus, Stratus, Cumulus und Cumulonimbus an.', pruef: () => tippe('arten', ['cirrus', 'stratus', 'cumulus', 'cb']) },
      { text: '<b>Niederschlag:</b> Vergleiche Regen, Schnee und Hagel. Warum hagelt es meist im Sommer?', pruef: () => ['regen', 'schnee', 'hagel'].every(k => gs.has(k)) },
      { text: '<b>Fronten und Wetterkarte:</b> Tippe auf der Wetterkarte das Tief, die Kaltfront und die Warmfront an.', pruef: () => tippe('karte', ['tief', 'kalt', 'warm']) },
      { text: '<b>Golfstrom:</b> Vergleiche Hamburg mit Goose Bay und Bergen mit Nain. Sieh dir die Umwälzströmung an.', pruef: () => gs.has('paar_bergen') && gs.has('vergleich') && gs.has('umwaelz') }]);
    v.live = true;
    v.auswertung(() => [
      v.tabelle(['Stufe', 'Bezeichnung', 'km/h', 'Erkennungsmerkmal'], BFT.map(([n, name, a, b, x]) => [String(n), name, n === 0 ? '< 1' : n === 12 ? '≥ 118' : a + '–' + b, x])),
      v.tabelle(['Zeit', 'Temperatur', 'Luftfeuchte', 'Luftdruck', 'Niederschlag', 'Wind', 'Bewölkung'], ST.prot.length ? ST.prot.map(e => [e.zeit, z(e.T, 1) + ' °C', z(e.rf, 0) + ' %', z(e.p, 0) + ' hPa', z(e.mm, 1) + ' mm', e.bft + ' Bft aus ' + e.richt, e.n + '/8']) : [['noch keine Messwerte', '', '', '', '', '', '']]),
      v.tabelle(['Ort', 'Breite', 'Januar', 'Juli', 'Jahr'], [['Hamburg', '53,6 °N', '+2 °C', '18 °C', '10 °C'], ['Goose Bay (Labrador)', '53,3 °N', '−17 °C', '16 °C', '0 °C'], ['Bergen', '60,4 °N', '+2 °C', '15 °C', '8 °C'], ['Nain (Labrador)', '56,5 °N', '−18 °C', '10 °C', '−2 °C']]),
      v.merke('Luftdruck und Wind:', 'Warme Luft steigt auf, am Boden entsteht ein Tief. Kalte Luft sinkt ab, am Boden entsteht ein Hoch. Wind ist strömende Luft: Er weht vom Hoch zum Tief. Durch die Erddrehung wird er auf der Nordhalbkugel nach rechts abgelenkt und weht gegen den Uhrzeigersinn ins Tief, im Uhrzeigersinn aus dem Hoch.'),
      v.merke('Land-See-Wind:', 'Land erwärmt sich schneller und kühlt schneller ab als Wasser. Am Tag weht Seewind (vom Meer zum Land), in der Nacht Landwind.'),
      v.merke('Wetterstation:', 'Temperatur und Luftfeuchte werden in 2 m Höhe im Schatten einer belüfteten Wetterhütte gemessen, der Wind in 10 m Höhe, der Niederschlag mit einem Auffanggefäß in 1 m Höhe. 1 mm Niederschlag = 1 Liter Wasser je Quadratmeter. Fällt der Luftdruck, nähert sich meist ein Tief: Wolken, Regen und mehr Wind.'),
      v.merke('Messen:', 'Luftdruck: Barometer (hPa, Mittel 1013 hPa). Windgeschwindigkeit: Anemometer. Windrichtung: Windfahne – die Windrichtung gibt an, woher der Wind kommt. Windstärke: Beaufort-Skala 0 bis 12.'),
      v.merke('Wolken:', 'Aufsteigende Luft kühlt um etwa 1 °C je 100 m ab. Am Taupunkt kondensiert der Wasserdampf zu Tröpfchen – es entsteht eine Wolke. Cumulus = Haufenwolke, Stratus = Schichtwolke, Cirrus = Federwolke aus Eis, Cumulonimbus = Gewitterwolke.'),
      v.merke('Fronten:', 'An der Warmfront gleitet warme Luft auf kalte Luft auf: lang anhaltender Regen, danach milder. An der Kaltfront schiebt sich kalte Luft unter warme Luft: Schauer und Gewitter, danach kühler.'),
      v.merke('Golfstrom:', 'Der Golfstrom und der Nordatlantikstrom bringen warmes Wasser aus den Tropen nach Norden. Die Westwinde tragen die Wärme nach Europa. Deshalb ist es bei uns viel milder als in Kanada auf gleicher Breite. Im Nordmeer sinkt abgekühltes, salziges Wasser ab und fließt in der Tiefe zurück (Umwälzströmung).'),
      v.merke('Sicherheit:', 'Bei Gewitter Gebäude oder Auto aufsuchen, nicht unter einzelne Bäume, raus aus dem Wasser und von Anhöhen herunter. Bei Sturm Wälder und Alleen meiden. Unwetterwarnungen gibt der Deutsche Wetterdienst heraus.')]);
    v.intern = { zustand: () => ({ ...S, sicht: { ...S.sicht }, gesehen: [...gs], basis: basis(), erreicht }),
      setze: o => { if (o.station) Object.assign(ST, o.station); if (o.eintragen) o.eintragen.forEach(hh => { ST.h = hh; eintragen(); }); for (const k of ['teil', 'coriolis', 'tag', 'p', 'pRef', 'bft', 'richt', 'T0', 'Td', 'hz', 'steigt', 'nieder', 'front', 'auswahl', 'schmelz', 'paar']) if (o[k] !== undefined) S[k] = o[k];
        if (o.sicht) { S.sicht[S.teil] = o.sicht; gs.add(o.sicht); } if (o.t != null) T = o.t; if (o.wuchs != null) wolkeWuchs = o.wuchs; if (o.gs) o.gs.forEach(g => gs.add(g)); zeigeReg(); } };
  }
});
})();
