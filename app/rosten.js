// Digitales Labor – Rosten: Wann rostet Eisen? (Chemie, Chemische Reaktionen, Jg. 7–9). Eigene Umsetzung.
// Ansichten: Reagenzglasreihe mit Nägeln im Zeitraffer (mit Lupe), Eisenwolle-Versuch (Sauerstoffanteil der Luft), Rostschutz am Probeblech
// mit Ritz (Andreaskreuz) und Beispielen aus dem Alltag, Quiz.
// Richtwerte / Modell:
//  - Nagelreihe: qualitatives Modell nach dem üblichen Schulversuch (trocken mit Calciumchlorid, abgekochtes Wasser mit Ölschicht, Leitungswasser,
//    Salzwasser). Nach etwa einer Woche: A und B kein bzw. kaum Rost, C deutlich, D am stärksten. Rost bildet sich am stärksten nahe der
//    Wasserlinie (dort treffen Wasser und Sauerstoff zusammen). Zeitkonstanten sind Modellwerte (C ≈ 5 d, D ≈ 2,2 d).
//  - Sauerstoffanteil der Luft 20,95 Vol.-% (Umweltbundesamt / DIN ISO 2533). Eisenwolle mit Essig angefeuchtet: das Wasser steigt im Verlauf von
//    etwa 1–2 Tagen um rund 1/5 des Gasvolumens (Schulversuch). Modell: ΔV = 0,21 · V0 · (1 − e^(−t/0,6 d)); Druck der Wassersäule vernachlässigt.
//  - Rostschutz: qualitativ nach den gängigen Verfahren (Beschichtung, Einölen, Feuerverzinken, nichtrostender Stahl mit ≥ 10,5 % Chrom nach
//    DIN EN 10088, Opferanoden aus Zink oder Magnesium). Wochenangaben sind Modellwerte für feuchte, salzhaltige Luft im Freien.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const tagFmt = t => z(t, 1).replace(',0', '');
// Glasinhalt der Reihe
const GLAS = [
  { k: 'A', name: 'trocken', unter: '(Calciumchlorid)', art: 'trocken' },
  { k: 'B', name: 'abgekochtes Wasser', unter: 'mit Ölschicht', art: 'oel' },
  { k: 'C', name: 'Leitungswasser', unter: '', art: 'wasser' },
  { k: 'D', name: 'Salzwasser', unter: '', art: 'salz' }];
// Rostmenge 0…1 nach t Tagen (Modell)
const rostMenge = (art, t) => art === 'trocken' ? 0 : art === 'oel' ? .05 * (1 - Math.exp(-t / 6)) : art === 'wasser' ? .82 * (1 - Math.exp(-t / 5)) : 1 - Math.exp(-t / 2.2);
// Verteilung am Nagel: v = 0 (Kopf) … 1 (Spitze); wl = Lage der Wasserlinie (v), null = ganz im Wasser / ganz trocken
const gewicht = (art, v, wl) => { if (art === 'trocken') return 0; if (art === 'oel') return .9;
  const d = v - wl; if (Math.abs(d) < .07) return 1.35; return d > 0 ? .95 : .32; };
// Rostflecken: feste Zufallsliste je Gegenstand (u quer, v längs, s = Schwelle, r = Größe, f = Farbton)
const flecken = (seed, n) => { const r = L.zufall(seed); return Array.from({ length: n }, () => ({ u: r(), v: r(), s: r(), r: .5 + r(), f: r(), w: r() * 3, e: .55 + r() * .5 })); };
const ROST = ['#7a3212', '#93421a', '#a9521f', '#b8652b', '#6a2a10', '#c27a3a'];
// Rostkruste: dunkler Grund, orange Oberfläche, Lichtpunkt (Licht von oben links); a = Deckkraft
// --- Rost als Textur: Rauschfeld (Value-Noise, 4 Oktaven) je Gegenstand einmal berechnet; je Rostmenge wird daraus ein Bild gefärbt. ---
// Dicke Kruste dunkel rotbraun, dünner Belag orange, körnig; Rand mit leichtem braunem Hof; Licht von oben links (Relief aus dem Rauschfeld).
const hash = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967295; };
const glatt = t => t * t * (3 - 2 * t);
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = glatt(x - xi), fy = glatt(y - yi), a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c2 = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c2 - a) * fy + (a - b - c2 + d) * fx * fy; };
const fbm = (x, y, s) => (vnoise(x, y, s) * .52 + vnoise(x * 2.03, y * 2.03, s + 1) * .27 + vnoise(x * 4.1, y * 4.1, s + 2) * .14 + vnoise(x * 8.3, y * 8.3, s + 3) * .07);
const felder = new Map();
const rostFeld = (name, w, h, seed, sk) => { const key = name + '|' + w + '|' + h; let f = felder.get(key); if (f) return f;
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); const n = new Float32Array(w * h), n2 = new Float32Array(w * h), g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; n[i] = fbm(x / sk, y / sk, seed); n2[i] = vnoise(x / (sk * .22), y / (sk * .22), seed + 9); g[i] = hash(x, y, seed + 17); }
  f = { w, h, n, n2, g, cv: document.createElement('canvas'), key: null }; f.cv.width = w; f.cv.height = h; felder.set(key, f); return f; };
// deckung(u, v) → 0 … 1 (Anteil der Fläche, der rosten soll; u, v = 0…1). key: wenn gleich wie beim letzten Mal, wird das Bild wiederverwendet.
const rostBild = (f, deckung, key) => { if (f.key === key) return f.cv; f.key = key;
  const k = f.cv.getContext('2d'), im = k.createImageData(f.w, f.h), p = im.data, w = f.w, h = f.h;
  for (let y = 0; y < h; y++) { let dRow = null; for (let x = 0; x < w; x++) { const i = y * w + x, c0 = deckung(x / w, y / h); if (c0 <= 0) { p[i * 4 + 3] = 0; continue; }
    const thr = .24 + Math.min(1.2, c0) * .56, d = thr - f.n[i]; void dRow;
    if (d < -.035) { p[i * 4 + 3] = 0; continue; }
    if (d < 0) { p[i * 4] = 120; p[i * 4 + 1] = 62; p[i * 4 + 2] = 30; p[i * 4 + 3] = Math.round(70 * (1 + d / .035)); continue; } /* brauner Hof */
    const dick = Math.min(1, d * 5), m = (f.n2[i] - .5) * .55, nb = (x < w - 1 && y < h - 1 ? f.n[i + w + 1] : f.n[i]) - (x > 0 && y > 0 ? f.n[i - w - 1] : f.n[i]), licht = 1 + m + L.clamp(nb * 9, -.35, .35);
    let r = 200 - 105 * dick, gg = 108 - 66 * dick, b = 46 - 28 * dick;
    const q = f.g[i]; if (q < .07) { r *= .55; gg *= .5; b *= .5; } else if (q > .965) { r = 222; gg = 150; b = 88; } /* Körnung */
    p[i * 4] = L.clamp(r * licht, 0, 255); p[i * 4 + 1] = L.clamp(gg * licht, 0, 255); p[i * 4 + 2] = L.clamp(b * licht, 0, 255); p[i * 4 + 3] = Math.round(255 * Math.min(1, d / .025) * .97); } }
  k.putImageData(im, 0, 0); return f.cv; };
// Eisennagel senkrecht (Kopf oben): x = Mitte, y0 = Oberkante Kopf, len, d = Schaftdicke
const nagelPfad = (c, x, y0, len, d) => { const kh = d * .55, kb = d * 1.25, sp = len * .14, y1 = y0 + len;
  c.beginPath(); c.moveTo(x - kb, y0 + kh * .3); c.quadraticCurveTo(x - kb, y0, x - kb + 2, y0); c.lineTo(x + kb - 2, y0); c.quadraticCurveTo(x + kb, y0, x + kb, y0 + kh * .3); c.lineTo(x + kb, y0 + kh); c.lineTo(x + d / 2, y0 + kh + 1.5);
  c.lineTo(x + d / 2, y1 - sp); c.lineTo(x + d * .12, y1 - 1); c.lineTo(x, y1); c.lineTo(x - d * .12, y1 - 1); c.lineTo(x - d / 2, y1 - sp); c.lineTo(x - d / 2, y0 + kh + 1.5); c.lineTo(x - kb, y0 + kh); c.closePath(); };
const eisenVerlauf = (c, x0, x1, dunkel = 0) => { const g = c.createLinearGradient(x0, 0, x1, 0), f = dunkel ? ['#3d4148', '#6d737b', '#9ba1a8', '#666c74', '#2e3237'] : ['#4b5058', '#8d949c', '#d3d8dc', '#7d848c', '#353a40'];
  g.addColorStop(0, f[0]); g.addColorStop(.2, f[1]); g.addColorStop(.38, f[2]); g.addColorStop(.64, f[3]); g.addColorStop(1, f[4]); return g; };
const nagel = (c, x, y0, len, d, art, menge, wl, seed) => {
  c.save(); nagelPfad(c, x, y0, len, d); c.fillStyle = eisenVerlauf(c, x - d * 1.25, x + d * 1.25); c.fill(); c.clip();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x - d * .3, y0, 1, len); /* Ziehriefen */ c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x + d * .1, y0, 1, len);
  c.fillStyle = eisenVerlauf(c, x - d * 1.25, x + d * 1.25, 1); c.fillRect(x - d * 1.3, y0, d * 2.6, d * .55); /* Kopf etwas dunkler, Rillen unter dem Kopf */
  c.strokeStyle = 'rgba(30,32,36,.5)'; c.lineWidth = .6; for (let i = 1; i < 4; i++) { const yy = y0 + d * .55 + 2 + i * 2.2; c.beginPath(); c.moveTo(x - d / 2, yy + 1); c.lineTo(x + d / 2, yy - 1); c.stroke(); }
  if (menge > .002) { const bw = d * 2.6, f = rostFeld('nagel' + seed, bw * 3, len * 3, seed, 7), q = Math.round(menge * 40) / 40;
    c.drawImage(rostBild(f, (uu, vv) => q * gewicht(art, vv, wl), q), x - bw / 2, y0, bw, len);
    const sg = c.createLinearGradient(x - d / 2, 0, x + d / 2, 0); sg.addColorStop(0, 'rgba(0,0,0,.28)'); sg.addColorStop(.3, 'rgba(255,255,255,.12)'); sg.addColorStop(.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = sg; c.fillRect(x - bw / 2, y0, bw, len); } /* Rundung */
  c.restore();
  nagelPfad(c, x, y0, len, d); c.strokeStyle = 'rgba(20,22,26,.65)'; c.lineWidth = .8; c.stroke(); };

L.versuch({ id: 'rosten', fach: 'chemie', bereich: 'Chemische Reaktionen', icon: '🔩', titel: 'Rosten: Wann rostet Eisen?', jg: '7–9',
  stichworte: 'Rosten Rost Korrosion Eisen Nagel Eisennagel Reagenzglas Versuchsreihe Trockenmittel Calciumchlorid abgekochtes Wasser Ölschicht Leitungswasser Salzwasser Streusalz Sauerstoff Wasser Luftfeuchtigkeit Eisenoxid Eisenwolle Sauerstoffanteil Luft ein Fünftel 21 Prozent Rostschutz Korrosionsschutz Lack Lackieren Ölen Einfetten Verzinken Feuerverzinken Zink Edelstahl nichtrostend Chrom Opferanode Magnesium Fahrradkette Leitplanke Geländer Schiff Oxidation Zeitraffer',
  kurz: 'Vier Reagenzgläser mit Eisennägeln: trocken, abgekochtes Wasser unter Öl, Leitungswasser, Salzwasser – im Zeitraffer beobachten, wann sich Rost bildet. Dazu der Eisenwolle-Versuch zum Sauerstoffanteil der Luft, Rostschutz am Probeblech mit Kratzer und ein Quiz.',
  start(v) {
    const C = v.canvas(); let c = C.ctx;
    const tr = { u: 1, ox: 0, oy: 0 }, kText = () => Math.max(1, .92 / tr.u);
    let ansicht = 'reihe', tag = 0, laeuft = false, lupe = 2, tagEW = 0, laeuftEW = false, schutz = 'lack', kratzer = true, woche = 0, laeuftS = false, zeit = 0;
    const gesehen = new Set(), schutzGesehen = new Set();
    let tippFlaechen = [];

    // ================= Ansicht 1: Reagenzglasreihe =================
    const RX0 = 150, RAB = 160, RB = 56, RHH = 330, TF = 9;
    const holz = (x, y, w, hh2) => { if (w <= 0) return; const g = c.createLinearGradient(0, y, 0, y + hh2); g.addColorStop(0, '#e2b47c'); g.addColorStop(.12, '#d19c62'); g.addColorStop(1, '#96602f'); c.fillStyle = g; c.fillRect(x, y, w, hh2);
      c.save(); c.beginPath(); c.rect(x, y, w, hh2); c.clip(); c.strokeStyle = 'rgba(110,65,25,.22)'; c.lineWidth = 1; const quer = w > hh2;
      for (let i = 0; i < (quer ? hh2 : w); i += 3.2) { c.beginPath(); if (quer) { c.moveTo(x, y + i); c.bezierCurveTo(x + w * .3, y + i + 1.6, x + w * .6, y + i - 1.6, x + w, y + i + .8); } else { c.moveTo(x + i, y); c.bezierCurveTo(x + i + 1.6, y + hh2 * .3, x + i - 1.6, y + hh2 * .6, x + i + .8, y + hh2); } c.stroke(); }
      c.fillStyle = 'rgba(255,240,215,.5)'; c.fillRect(x, y, w, 1.5); c.fillStyle = 'rgba(60,30,8,.25)'; c.fillRect(x, y + hh2 - 2, w, 2); c.restore(); c.strokeStyle = 'rgba(80,45,15,.6)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh2 - 1); };
    const deckel = (x, y, w) => { const g = c.createLinearGradient(0, y - TF, 0, y); g.addColorStop(0, '#c48d55'); g.addColorStop(1, '#ebc28e'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 6, y - TF); c.lineTo(x + w - 6, y - TF); c.lineTo(x + w, y); c.lineTo(x, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(110,65,25,.35)'; c.lineWidth = .8; c.stroke(); };
    const wasserFarbe = (art, m) => { const a = .36, t = Math.min(.6, m * (art === 'salz' ? .6 : .45));
      return `rgba(${Math.round(196 + 14 * t)},${Math.round(222 - 60 * t)},${Math.round(238 - 140 * t)},${(a + .15 * t).toFixed(3)})`; };
    const glasGeo = (i, TY) => { const x = RX0 + i * RAB, oben = TY - RHH - 12 - TF * .5, unten = oben + RHH; return { x, oben, unten }; };
    const nagelGeo = (g, art) => { const len = 150, d = 10; let tip = g.unten - 6; if (art === 'trocken') tip = g.unten - 92; return { len, d, y0: tip - len, tip, wl: art === 'wasser' || art === 'salz' ? .5 : null }; };
    function reiheZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(), TY = 693; const ty = M.labor(c, W, H, (tr.oy + TY * u) / H, { raum: true }); void ty;
      if (laeuft) { tag = Math.min(7, tag + dt * .5); if (tag >= 7) { laeuft = false; zeigeReg(); } }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const n = 4, rx0 = RX0 - RAB / 2 + 2, rw = RAB * n - 4, bY = TY - 54, lochR = RB / 2 + 3;
      M.schatten(c, rx0 + rw / 2, TY + 2, rw * 1.06, 7, .28); holz(rx0, bY - 2, 14, TY - bY + 2); holz(rx0 + rw - 14, bY - 2, 14, TY - bY + 2); deckel(rx0, TY - 12, rw); holz(rx0, TY - 12, rw, 12);
      deckel(rx0, bY, rw); GLAS.forEach((_, i) => { const x = RX0 + i * RAB, g = c.createLinearGradient(0, bY - TF, 0, bY); g.addColorStop(0, 'rgba(40,20,4,.95)'); g.addColorStop(1, 'rgba(90,50,15,.85)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, bY - TF / 2, lochR, TF / 2 - .5, 0, 0, 7); c.fill(); });
      tippFlaechen = [];
      GLAS.forEach((gl, i) => { const g = glasGeo(i, TY), m = rostMenge(gl.art, tag), N = nagelGeo(g, gl.art), x = g.x;
        let fuell = g.unten - 1, farbe = 'rgba(0,0,0,0)';
        if (gl.art === 'oel') { fuell = N.y0 - 34; farbe = wasserFarbe('oel', 0); }
        if (gl.art === 'wasser' || gl.art === 'salz') { fuell = N.y0 + N.len * N.wl; farbe = wasserFarbe(gl.art, m); }
        M.reagenzglas(c, x, g.oben, RB, RHH, fuell, farbe, { welle: .15, zeit, innen: () => {
          if (gl.art === 'trocken') { /* Calciumchlorid-Körnchen unten, darüber ein Wattebausch */
            const zr = L.zufall(31); for (let j = 0; j < 150; j++) { const yy = g.unten - 4 - zr() * 52, xx = x - RB / 2 + zr() * RB, r = 2 + zr() * 3.2; c.fillStyle = `rgb(${226 + zr() * 22 | 0},${226 + zr() * 22 | 0},${222 + zr() * 22 | 0})`; c.beginPath(); c.ellipse(xx, yy, r, r * .8, zr() * 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,120,115,.45)'; c.lineWidth = .6; c.stroke(); }
            for (let j = 0; j < 46; j++) { const yy = g.unten - 58 - zr() * 32, xx = x - RB / 2 + zr() * RB, r = 5 + zr() * 7; c.fillStyle = `rgba(250,250,248,${.55 + zr() * .35})`; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); }
            c.strokeStyle = 'rgba(200,200,195,.6)'; c.lineWidth = .7; for (let j = 0; j < 30; j++) { const yy = g.unten - 58 - zr() * 32, xx = x - RB / 2 + zr() * RB; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 6, yy - 4, xx + 10 * (zr() - .3), yy + 5); c.stroke(); } }
          c.save(); c.translate(x, N.tip); c.rotate(.035); c.translate(-x, -N.tip); nagel(c, x, N.y0, N.len, N.d, gl.art, m, N.wl == null ? .5 : N.wl, 100 + i * 17); c.restore();
          if (gl.art !== 'trocken' && fuell < g.unten - 2) { c.fillStyle = farbe; c.globalAlpha = .45; c.fillRect(x - RB / 2, fuell + 2, RB, g.unten - fuell); c.globalAlpha = 1; } /* Nagel unter Wasser leicht verschleiert */
          if (gl.art === 'oel') { const og = c.createLinearGradient(0, fuell - 2, 0, fuell + 22); og.addColorStop(0, 'rgba(236,200,70,.9)'); og.addColorStop(1, 'rgba(214,170,40,.8)'); c.fillStyle = og; c.fillRect(x - RB / 2, fuell - 1, RB, 23);
            c.fillStyle = 'rgba(255,245,200,.5)'; c.fillRect(x - RB / 2, fuell - 1, RB, 2); c.fillStyle = 'rgba(120,90,10,.35)'; c.fillRect(x - RB / 2, fuell + 21, RB, 1.4); }
          if ((gl.art === 'wasser' || gl.art === 'salz') && m > .05) { /* abgelöste Rostteilchen: Bodensatz und Schwebeteilchen */
            const zr = L.zufall(70 + i), nb = Math.round(60 * m); for (let j = 0; j < nb; j++) { const xx = x - RB / 2 + 4 + zr() * (RB - 8), yy = g.unten - 3 - zr() * (4 + 10 * m); c.fillStyle = ROST[Math.floor(zr() * ROST.length)]; c.globalAlpha = .85; c.beginPath(); c.ellipse(xx, yy, 1.2 + zr() * 2.2, 1 + zr() * 1.3, zr() * 3, 0, 7); c.fill(); }
            for (let j = 0; j < Math.round(14 * m); j++) { const xx = x - RB / 2 + 6 + zr() * (RB - 12), yy = fuell + 10 + zr() * (g.unten - fuell - 26); c.fillStyle = ROST[2]; c.globalAlpha = .55; c.beginPath(); c.arc(xx, yy, .9 + zr() * 1.3, 0, 7); c.fill(); } c.globalAlpha = 1; }
        } });
        if (gl.art === 'trocken') { /* Gummistopfen */ const sb = RB + 10, st = RB - 6, sy = g.oben - 14, sh = 36; const sg = c.createLinearGradient(x - sb / 2, 0, x + sb / 2, 0); sg.addColorStop(0, '#3b3f46'); sg.addColorStop(.3, '#7b808a'); sg.addColorStop(.55, '#5d626b'); sg.addColorStop(1, '#2a2d33');
          c.fillStyle = sg; c.beginPath(); c.moveTo(x - sb / 2, sy); c.lineTo(x + sb / 2, sy); c.lineTo(x + st / 2, sy + sh); c.lineTo(x - st / 2, sy + sh); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,17,20,.7)'; c.lineWidth = 1; c.stroke();
          c.fillStyle = '#8d929b'; c.beginPath(); c.ellipse(x, sy, sb / 2, 4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,22,26,.6)'; c.stroke(); }
        tippFlaechen.push({ i, x0: x - RAB / 2, x1: x + RAB / 2, y0: g.oben - 70, y1: TY + 60 });
      });
      GLAS.forEach((_, i) => { const x = RX0 + i * RAB, g = c.createLinearGradient(0, bY - TF, 0, bY); g.addColorStop(0, '#c48d55'); g.addColorStop(1, '#ebc28e'); c.fillStyle = g; c.beginPath(); c.ellipse(x, bY - TF / 2, lochR, TF / 2 - .5, 0, 0, Math.PI); c.lineTo(x - lochR - 1, bY); c.lineTo(x + lochR + 1, bY); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(70,38,10,.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, bY - TF / 2, lochR, TF / 2 - .5, 0, 0, Math.PI); c.stroke(); });
      holz(rx0, bY, rw, 16);
      // Beschriftung: Glas oben, Beobachtung unten
      GLAS.forEach((gl, i) => { const g = glasGeo(i, TY); M.schild(c, gl.k + ' · ' + gl.name + (gl.unter ? '\n' + gl.unter : ''), g.x, g.oben - (gl.art === 'trocken' ? 58 : 40) - (gl.unter ? 8 : 0), { al: 'center', aktiv: lupe === i, k: kt });
        const m = rostMenge(gl.art, tag), N = nagelGeo(g, gl.art), fl = Math.round(100 * flaeche(gl.art, m, N.wl));
        M.schild(c, tag < .05 ? 'blank' : fl < 1 ? 'kein Rost' : fl < 6 ? 'kaum Rost' : fl < 50 ? 'Rost' : 'viel Rost', g.x, TY + 36, { al: 'center', farbe: fl >= 6 ? '#b45309' : null, k: kt }); });
      M.beschriftung(c, 'Trockenmittel', RX0 - RB / 2 + 8, glasGeo(0, TY).unten - 24, RX0 - 52, glasGeo(0, TY).unten - 150, { leicht: true, al: 'right', k: kt });
      M.beschriftung(c, 'Watte', RX0 - RB / 2 + 6, glasGeo(0, TY).unten - 74, RX0 - 52, glasGeo(0, TY).unten - 120, { leicht: true, al: 'right', k: kt });
      { const g = glasGeo(1, TY), N = nagelGeo(g, 'oel'); M.beschriftung(c, 'Öl', g.x + RB / 2 - 6, N.y0 - 24, g.x + RB / 2 + 16, N.y0 - 70, { leicht: true, k: kt }); }
      // Lupe rechts
      const gl = GLAS[lupe], g = glasGeo(lupe, TY), N = nagelGeo(g, gl.art), m = rostMenge(gl.art, tag);
      M.bildfeld(c, 735, 70, 490, 360, () => lupeZeichnen(735, 70, 490, 360, gl, m, N.wl), { titel: '🔍 Lupe: Nagel ' + gl.k + (N.wl != null ? ' an der Wasserlinie' : ''), k: kt });
      const K = M.karte(c, 735, 448, 490, 172, { titel: 'Rostfläche am Nagel (geschätzt)', farbe: 'che', k: kt });
      GLAS.forEach((q, i) => { const gg = glasGeo(i, TY), NN = nagelGeo(gg, q.art), fl = flaeche(q.art, rostMenge(q.art, tag), NN.wl), y = K.iy + 4 + i * 28 * kt, bx = K.ix + 210 * kt, bw = 160 * kt;
        M.text(c, q.k + '  ' + q.name, K.ix, y, { stufe: 'text', k: kt });
        c.fillStyle = M.farbe('surface2'); L.rr(c, bx, y - 12 * kt, bw, 14 * kt, 4); c.fill(); c.fillStyle = '#a9521f'; if (fl > .004) { L.rr(c, bx, y - 12 * kt, Math.max(4, bw * fl), 14 * kt, 4); c.fill(); }
        M.text(c, Math.round(fl * 100) + ' %', bx + bw + 10 * kt, y, { stufe: 'schild', k: kt }); });
      c.restore();
      M.status(c, 'Tag ' + tagFmt(tag) + (laeuft ? ' · Zeitraffer läuft' : ''), 'Tippe auf ein Glas, um den Nagel mit der Lupe anzusehen.', { k: kText() * tr.u });
    }
    const flaeche = (art, m, wl) => { if (m <= 0) return 0; let s = 0; for (let i = 0; i < 40; i++) s += Math.min(1, m * gewicht(art, (i + .5) / 40, wl == null ? .5 : wl)); return L.clamp(s / 40 * (art === 'oel' ? .4 : .92), 0, 1); };
    // Lupe: Ausschnitt des Nagelschafts, senkrecht, rund 6-fach vergrößert
    function lupeZeichnen(x, y, w, hh, gl, m, wl) {
      const dk = L.dunkel(), nassAb = gl.art === 'oel' ? y - 10 : wl != null ? y + hh * .5 : null; /* Lupenausschnitt: v von .25 bis .75 des Nagels */
      const hg = c.createLinearGradient(0, y, 0, y + hh); hg.addColorStop(0, dk ? '#2a3442' : '#e8eef3'); hg.addColorStop(1, dk ? '#222a36' : '#dfe6ec'); c.fillStyle = hg; c.fillRect(x, y, w, hh);
      if (gl.art === 'trocken') { c.fillStyle = dk ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.4)'; c.fillRect(x, y, w, hh); }
      if (nassAb != null) { const wf = gl.art === 'oel' ? 'rgba(140,190,220,.32)' : `rgba(${Math.round(90 + 90 * m)},${Math.round(150 - 20 * m)},${Math.round(205 - 110 * m)},${(.32 + .1 * m).toFixed(3)})`; c.fillStyle = wf; c.fillRect(x, nassAb, w, y + hh - nassAb);
        if (gl.art !== 'oel') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, nassAb); c.lineTo(x + w, nassAb); c.stroke(); } }
      const sx = x + w / 2, sb = 130, x0 = sx - sb / 2;
      c.save(); c.beginPath(); c.rect(x0, y - 2, sb, hh + 4); c.fillStyle = eisenVerlauf(c, x0, x0 + sb); c.fill(); c.clip();
      const zr = L.zufall(9); c.lineWidth = 1; for (let i = 0; i < 70; i++) { const xx = x0 + zr() * sb; c.strokeStyle = zr() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + (zr() - .5) * 2, y + hh); c.stroke(); } /* Ziehriefen */
      if (m > .002) { const f = rostFeld('lupe' + lupe, sb, hh, 500 + lupe * 7, 26), q = Math.round(m * 50) / 50; c.drawImage(rostBild(f, (uu, vv) => q * gewicht(gl.art, .25 + vv * .5, wl == null ? .5 : wl), q), x0, y, sb, hh); }
      const sg = c.createLinearGradient(x0, 0, x0 + sb, 0); sg.addColorStop(0, 'rgba(0,0,0,.32)'); sg.addColorStop(.25, 'rgba(255,255,255,.1)'); sg.addColorStop(.38, 'rgba(255,255,255,.04)'); sg.addColorStop(.7, 'rgba(0,0,0,.05)'); sg.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = sg; c.fillRect(x0, y, sb, hh); /* Rundung des Schafts */
      c.restore();
      c.strokeStyle = 'rgba(20,22,26,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y + hh); c.moveTo(x0 + sb, y); c.lineTo(x0 + sb, y + hh); c.stroke();
      if (nassAb != null && gl.art !== 'oel') { M.text(c, 'Luft', x + w - 16, nassAb - 12, { stufe: 'leicht', al: 'right', halo: true }); M.text(c, gl.art === 'salz' ? 'Salzwasser' : 'Wasser', x + w - 16, nassAb + 24, { stufe: 'leicht', al: 'right', halo: true }); }
      else M.text(c, gl.art === 'oel' ? 'abgekochtes Wasser' : 'trockene Luft', x + w - 16, y + hh - 16, { stufe: 'leicht', al: 'right', halo: true });
    }

    // ================= Ansicht 2: Eisenwolle =================
    const EW = { yT: 150, ml: 7, V0: 50 };
    const mlY = vml => EW.yT + 8 + vml * EW.ml;
    const gasV = (mitWolle, t) => mitWolle ? EW.V0 - .21 * EW.V0 * (1 - Math.exp(-t / .6)) : EW.V0;
    const rohr = (x, mitWolle, t, TY) => { const b = 44, yB = TY - 52, Vg = gasV(mitWolle, t), wy = mlY(Vg), dk = L.dunkel(), bx = x, wasserOben = mlY(EW.V0);
      M.stativ(c, x - 150, TY, 600, 250, x - b / 2 - 4);
      M.becherglas(c, bx, TY, 230, 236, wasserOben, 'rgba(96,150,214,.5)', { welle: .2, zeit, innen: () => {} });
      // Messrohr (oben zu): Glas, Inhalt
      const form = k => { k.beginPath(); k.moveTo(x - b / 2, yB); k.lineTo(x - b / 2, EW.yT + b / 2); k.arc(x, EW.yT + b / 2, b / 2, Math.PI, 0); k.lineTo(x + b / 2, yB); };
      M.glas(c, form, { x: x - b / 2, y: EW.yT, w: b, h: yB - EW.yT }, () => {
        c.fillStyle = 'rgba(96,150,214,.55)'; c.fillRect(x - b / 2, wy, b, yB - wy + 4); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - b / 2, wy); c.quadraticCurveTo(x, wy + 4, x + b / 2, wy); c.stroke();
        if (mitWolle) { const p = 1 - Math.exp(-t / .6), zr = L.zufall(12); /* feuchte Eisenwolle: sehr feine, gekräuselte Stahlfasern; sie werden nach und nach rostbraun */
          const grau = ['#6f757c', '#9aa0a7', '#c6cbd0', '#80868d'], braun = ['#7a3212', '#93421a', '#a9521f', '#6a2a10'];
          for (let i = 0; i < 340; i++) { const yy = EW.yT + 6 + zr() * 64, xx = x - b / 2 + zr() * b, r = zr(), f = r < p * (.75 + .25 * ((yy - EW.yT) / 64)) ? braun[Math.floor(zr() * 4)] : grau[Math.floor(zr() * 4)];
            c.strokeStyle = f; c.lineWidth = .45 + zr() * .5; c.beginPath(); c.moveTo(xx, yy); let px = xx, py = yy; for (let j = 0; j < 4; j++) { const nx = px + (zr() - .5) * 12, ny = py + (zr() - .5) * 9; c.quadraticCurveTo(px + (zr() - .5) * 10, py + (zr() - .5) * 10, nx, ny); px = nx; py = ny; } c.stroke(); } }
      }, { wand: 2.4 });
      c.fillStyle = 'rgba(96,150,214,.18)'; c.fillRect(x - b / 2 - 1, wasserOben + 3, b + 2, yB - wasserOben - 3); /* Teil des Rohrs im Wasser des Becherglases */
      // Skala (mL Gas), eingebrannt
      c.strokeStyle = dk ? 'rgba(236,244,250,.85)' : 'rgba(30,64,110,.8)'; c.fillStyle = c.strokeStyle; c.lineWidth = 1; c.font = M.font(12, 600); c.textAlign = 'left';
      for (let vml = 0; vml <= 50; vml += 2) { const yy = mlY(vml), l = vml % 10 ? (vml % 5 ? 6 : 9) : 13; c.beginPath(); c.moveTo(x + b / 2 - 2 - l, yy); c.lineTo(x + b / 2 - 2, yy); c.stroke(); if (!(vml % 10)) c.fillText(String(vml), x + b / 2 + 4, yy + 4); }
      c.fillText('mL', x + b / 2 + 4, mlY(0) - 14);
      // Klemme mit Korkfutter
      const kg = c.createLinearGradient(x - b / 2 - 8, 0, x + b / 2 + 8, 0); kg.addColorStop(0, '#2b2f36'); kg.addColorStop(.4, '#7d838c'); kg.addColorStop(1, '#22262c'); c.fillStyle = kg; L.rr(c, x - b / 2 - 8, 240, b + 16, 20, 4); c.fill(); c.fillStyle = '#a8794c'; c.fillRect(x - b / 2 - 1, 243, b + 2, 14); c.fillStyle = 'rgba(60,35,15,.35)'; for (let i = 0; i < 12; i++) c.fillRect(x - b / 2 + i * 4, 245 + (i % 3) * 3, 1.6, 1.6);
      c.fillStyle = M.metall(c, 0, 244, 0, 12, true, 'chrom'); c.fillRect(x + b / 2 + 8, 245, 16, 10); L.rr(c, x + b / 2 + 22, 238, 8, 24, 3); c.fill();
      return { wy, Vg };
    };
    function eisenwolleZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(), TY = 693; M.labor(c, W, H, (tr.oy + TY * u) / H, { raum: true });
      if (laeuftEW) { tagEW = Math.min(3, tagEW + dt * .35); if (tagEW >= 3) { laeuftEW = false; zeigeReg(); } }
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const a = rohr(270, true, tagEW, TY), b = rohr(600, false, tagEW, TY);
      M.beschriftung(c, 'feuchte Eisenwolle\n(mit Essig)', 270 + 20, EW.yT + 40, 340, EW.yT - 34, { leicht: true, k: kt });
      M.schild(c, 'mit Eisenwolle', 270, TY + 36, { al: 'center', k: kt }); M.schild(c, 'ohne Eisenwolle (Kontrolle)', 600, TY + 36, { al: 'center', k: kt });
      M.beschriftung(c, 'Wasser (angefärbt)', 270 + 100, TY - 80, 400, TY - 130, { leicht: true, k: kt });
      // Messwerte
      const K = M.karte(c, 800, 60, 430, 470, { titel: 'Messwerte: Gasvolumen im Rohr', text: 'Am Anfang sind in beiden Rohren 50 mL Luft eingeschlossen.', farbe: 'che', k: kt });
      const gx = K.ix + 40, gy = K.iy + 18, gw = K.ib - 54, gh = 210, X = t => gx + t / 3 * gw, Y = vml => gy + gh - (vml - 35) / 17 * gh;
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; for (let vml = 36; vml <= 52; vml += 2) { c.beginPath(); c.moveTo(gx, Y(vml)); c.lineTo(gx + gw, Y(vml)); c.stroke(); if (!(vml % 4)) M.text(c, String(vml), gx - 6, Y(vml) + 4, { stufe: 'achse', al: 'right', k: kt }); }
      for (let t = 0; t <= 3; t++) { M.text(c, String(t), X(t), gy + gh + 16 * kt, { stufe: 'achse', al: 'center', k: kt }); }
      M.text(c, 'Zeit in Tagen', gx + gw, gy + gh + 32 * kt, { stufe: 'achse', al: 'right', k: kt }); M.text(c, 'V in mL', gx - 6, gy - 8, { stufe: 'achse', k: kt });
      const kurve = (mit, farbe) => { c.strokeStyle = farbe; c.lineWidth = 2.6; c.beginPath(); for (let t = 0; t <= tagEW + 1e-6; t += .02) { const px = X(Math.min(t, tagEW)), py = Y(gasV(mit, Math.min(t, tagEW))); t ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.fillStyle = farbe; c.beginPath(); c.arc(X(tagEW), Y(gasV(mit, tagEW)), 4.5, 0, 7); c.fill(); };
      kurve(false, M.hd('#64748b', '#94a3b8')); kurve(true, M.fach('che'));
      const ly = gy + gh + 58 * kt; M.text(c, '● mit Eisenwolle: ' + z(a.Vg, 1) + ' mL', K.ix, ly, { stufe: 'schild', farbe: M.fach('che'), k: kt }); M.text(c, '● ohne Eisenwolle: ' + z(b.Vg, 1) + ' mL', K.ix, ly + 24 * kt, { stufe: 'schild', farbe: M.hd('#475569', '#94a3b8'), k: kt });
      M.text(c, 'Abnahme: ' + z(EW.V0 - a.Vg, 1) + ' mL von 50 mL', K.ix, ly + 48 * kt, { stufe: 'text', k: kt });
      c.restore();
      M.status(c, 'Tag ' + tagFmt(tagEW) + (laeuftEW ? ' · Zeitraffer läuft' : ''), 'Lies das Gasvolumen an der Skala ab (Wasserstand im Rohr).', { k: kText() * tr.u });
    }

    // ================= Ansicht 3: Rostschutz =================
    const SCHUTZ = {
      ohne: { n: 'ohne Schutz', bsp: 'Rostige Kette: blanker Stahl ohne Schutz rostet draußen schnell.', bild: 'kette_rost' },
      lack: { n: 'Lack', bsp: 'Geländer, Autos, Brücken, Fahrradrahmen: Die Farbschicht trennt das Eisen von Wasser und Luft – solange sie heil ist.', bild: 'gelaender' },
      oel: { n: 'Ölen / Fetten', bsp: 'Fahrradkette, Werkzeug, Maschinenteile: Ein Ölfilm hält Wasser fern. Er wird abgewaschen und muss erneuert werden.', bild: 'kette' },
      zink: { n: 'Verzinken', bsp: 'Leitplanken, Zaunpfosten, Laternenmasten, Gitterroste: Stahl wird in flüssiges Zink getaucht (Feuerverzinken). Zink ist unedler als Eisen.', bild: 'leitplanke' },
      edel: { n: 'Edelstahl', bsp: 'Besteck, Spülbecken, Kochtöpfe: Stahl mit mindestens 10,5 % Chrom. Das Chrom bildet eine dünne, dichte Schutzschicht.', bild: 'besteck' },
      anode: { n: 'Opferanode', bsp: 'Schiffsrümpfe, Warmwasserspeicher, Rohrleitungen in der Erde: Ein Block aus Zink oder Magnesium ist leitend mit dem Stahl verbunden.', bild: 'schiff' } };
    const SW = 12; /* Wochen */
    // Rost am Probeblech: liefert { flaeche (0…1 rot), weiss (Weißrost), ritz (Rost im Ritz), unter (Unterrostung in px), anode (Rest 0…1) }
    const schutzZustand = (art, w, ritz) => {
      const e = (tau) => 1 - Math.exp(-w / tau);
      if (art === 'ohne') return { flaeche: .95 * e(2.5), ritz: 1, unter: 0 };
      if (art === 'lack') return { flaeche: 0, ritz: ritz ? e(1.5) : 0, unter: ritz ? 2 + w * 1.6 : 0 };
      if (art === 'oel') return { flaeche: Math.max(0, (w - 5) / 7) * .4, ritz: 0, unter: 0 };
      if (art === 'zink') return { flaeche: 0, weiss: e(8) * .22, ritz: 0, ritzWeiss: ritz ? e(4) : 0 };
      if (art === 'edel') return { flaeche: 0, ritz: 0 };
      return { flaeche: 0, ritz: 0, anode: 1 - w * .055, ohneAnode: .9 * e(2.2) };
    };
    const PB = { x: 60, y: 135, w: 470, h: 380 };
    const ritzPunkte = (x, y, w, hh) => [[x + w * .14, y + hh * .2, x + w * .86, y + hh * .8], [x + w * .86, y + hh * .2, x + w * .14, y + hh * .8]];
    function blech(x, y, w, hh, art, w0, ritz, seed, opt = {}) {
      const Z = opt.zustand || schutzZustand(art, w0, ritz), zr = L.zufall(seed);
      M.schatten(c, x + w / 2, y + hh + 6, w * 1.05, 8, .3);
      c.save(); L.rr(c, x, y, w, hh, 4); c.clip();
      // Grundfläche je nach Schutz
      if (art === 'lack') { const g = c.createLinearGradient(x, y, x + w, y + hh); g.addColorStop(0, '#3f6e5a'); g.addColorStop(.45, '#2f5b48'); g.addColorStop(1, '#22443a'); c.fillStyle = g; c.fillRect(x, y, w, hh);
        const gl = c.createLinearGradient(x, y, x + w * .6, y + hh * .6); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.4, 'rgba(255,255,255,.04)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(x, y, w, hh); }
      else if (art === 'zink') { c.fillStyle = '#a7adb3'; c.fillRect(x, y, w, hh); /* Zinkblumen: Kristallfelder mit wechselndem Glanz */
        for (let i = 0; i < 70; i++) { const cx = x + zr() * w, cy = y + zr() * hh, r = 18 + zr() * 30, n = 5 + (zr() * 3 | 0); c.beginPath(); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + zr() * .5, rr = r * (.7 + zr() * .5); j ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath();
          const t = zr(); c.fillStyle = `rgba(${t < .5 ? '255,255,255' : '60,66,74'},${(.05 + zr() * .09).toFixed(3)})`; c.fill(); c.strokeStyle = 'rgba(70,76,84,.18)'; c.lineWidth = .7; c.stroke(); }
        const gl = c.createLinearGradient(x, y, x + w, y + hh); gl.addColorStop(0, 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = gl; c.fillRect(x, y, w, hh); }
      else if (art === 'edel') { const g = c.createLinearGradient(x, y, x + w, y + hh); g.addColorStop(0, '#d7dce1'); g.addColorStop(.35, '#f4f6f8'); g.addColorStop(.6, '#b9c0c7'); g.addColorStop(1, '#e3e7eb'); c.fillStyle = g; c.fillRect(x, y, w, hh);
        c.lineWidth = .8; for (let i = 0; i < hh; i += 1.6) { c.strokeStyle = zr() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(90,100,110,.14)'; c.beginPath(); c.moveTo(x, y + i); c.lineTo(x + w, y + i + (zr() - .5)); c.stroke(); } } /* Schliff */
      else { const g = c.createLinearGradient(x, y, x + w, y + hh); g.addColorStop(0, '#8a9097'); g.addColorStop(.4, '#b9bfc5'); g.addColorStop(.7, '#7f868d'); g.addColorStop(1, '#9aa1a8'); c.fillStyle = g; c.fillRect(x, y, w, hh);
        c.lineWidth = 1; for (let i = 0; i < 90; i++) { const yy = y + zr() * hh; c.strokeStyle = zr() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(30,34,40,.14)'; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy + (zr() - .5) * 6); c.stroke(); } /* Walzhaut und Schleifspuren */
        if (art === 'oel') { const og = c.createLinearGradient(x, y, x + w, y + hh); og.addColorStop(0, 'rgba(200,170,60,.16)'); og.addColorStop(.3, 'rgba(120,180,200,.08)'); og.addColorStop(.6, 'rgba(190,120,200,.08)'); og.addColorStop(1, 'rgba(200,170,60,.14)');
          c.fillStyle = og; c.globalAlpha = L.clamp(1 - w0 / 8, .15, 1); c.fillRect(x, y, w, hh); c.globalAlpha = 1; c.fillStyle = 'rgba(30,25,10,.12)'; c.fillRect(x, y, w, hh); } }
      // Roter Rost auf der Fläche
      const strecken = ritzPunkte(0, 0, 1, 1), ritzAbst = (uu, vv) => Math.min(...strecken.map(([x1, y1, x2, y2]) => { const ax = (uu - x1) * w, ay = (vv - y1) * hh, bx = (x2 - x1) * w, by = (y2 - y1) * hh, t = L.clamp((ax * bx + ay * by) / (bx * bx + by * by), 0, 1); return Math.hypot(ax - bx * t, ay - by * t); }));
      const qf = Math.round((Z.flaeche || 0) * 60) / 60, qr = Math.round((Z.ritz || 0) * 30) / 30, qu = Math.round((Z.unter || 0) * 2) / 2;
      if (qf > 0 || (ritz && art !== 'ohne' && qr > 0)) { const f = rostFeld('blech' + seed + '|' + w + 'x' + hh, w, hh, seed, 16);
        c.drawImage(rostBild(f, (uu, vv) => { let d0 = qf * (art === 'oel' ? .55 + vv * .9 : 1); if (ritz && art !== 'ohne' && qr > 0) { const a = ritzAbst(uu, vv); if (a < qu + 6) d0 = Math.max(d0, qr * Math.min(1.25, 1.3 - a / (qu + 6))); } return d0; }, [art, qf, qr, qu, ritz].join('|')), x, y, w, hh); }
      if (Z.flaeche > .002) {
        if (Z.flaeche > .3) { c.globalAlpha = (Z.flaeche - .3) * .7; for (let i = 0; i < 22; i++) { const fx = x + zr() * w, fy = y + zr() * hh * .5, lg = 40 + zr() * 100, g = c.createLinearGradient(0, fy, 0, fy + lg); g.addColorStop(0, 'rgba(140,60,20,.55)'); g.addColorStop(1, 'rgba(140,60,20,0)'); c.fillStyle = g; c.fillRect(fx, fy, 1.5 + zr() * 3, lg); } c.globalAlpha = 1; } }
      if (Z.weiss > .01) for (const f of flecken(seed + 2, 200)) { if (f.s > Z.weiss) continue; c.fillStyle = `rgba(236,236,230,${(.3 + f.r * .25).toFixed(3)})`; c.beginPath(); c.ellipse(x + f.u * w, y + f.v * hh, 1.5 + 2.5 * f.r, 1 + 2 * f.r, f.w, 0, 7); c.fill(); }
      // Ritz (Andreaskreuz) bis auf den Stahl
      if (ritz && art !== 'ohne') for (const [x1, y1, x2, y2] of ritzPunkte(x, y, w, hh)) { const L2 = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L2, ny = (x2 - x1) / L2;
        c.globalAlpha = 1 - .85 * (Z.ritz || 0); c.strokeStyle = art === 'zink' ? '#5d636a' : '#9aa1a8'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(20,22,26,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1 + nx * 2, y1 + ny * 2); c.lineTo(x2 + nx * 2, y2 + ny * 2); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x1 - nx * 2, y1 - ny * 2); c.lineTo(x2 - nx * 2, y2 - ny * 2); c.stroke(); c.lineCap = 'butt'; c.globalAlpha = 1;
        if (Z.ritz > .3) { c.globalAlpha = (Z.ritz - .3) * .7; for (let j = 0; j < 9; j++) { const s = zr(), lg = 20 + zr() * 50, px = x1 + (x2 - x1) * s, py = y1 + (y2 - y1) * s, g = c.createLinearGradient(0, py, 0, py + lg); g.addColorStop(0, 'rgba(150,65,22,.6)'); g.addColorStop(1, 'rgba(150,65,22,0)'); c.fillStyle = g; c.fillRect(px - 1, py, 1.5 + zr() * 2.5, lg); } c.globalAlpha = 1; } /* Rostfahnen nach unten */
        if (Z.ritzWeiss > .01) for (let s = 0; s <= 1; s += .015) { if (zr() > Z.ritzWeiss) continue; c.fillStyle = 'rgba(244,244,238,.85)'; c.beginPath(); c.arc(x1 + (x2 - x1) * s + (zr() - .5) * 8, y1 + (y2 - y1) * s + (zr() - .5) * 8, 1.5 + zr() * 2.5, 0, 7); c.fill(); } }
      c.restore();
      L.rr(c, x, y, w, hh, 4); c.strokeStyle = 'rgba(20,24,30,.6)'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x + 4, y + 1); c.lineTo(x + w - 4, y + 1); c.stroke();
      // Bohrung zum Aufhängen
      c.fillStyle = M.hd('#c8d0d8', '#1b222c'); c.beginPath(); c.arc(x + w / 2, y + 14, 6, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,24,30,.6)'; c.lineWidth = 1; c.stroke();
    }
    function schutzZeichnen(W, H, dt) {
      const u = tr.u, kt = kText(); M.schemaFlaeche(c, W, H, { ton: 'che' });
      if (laeuftS) { woche = Math.min(SW, woche + dt * 1.2); if (woche >= SW) { laeuftS = false; zeigeReg(); } }
      if (woche >= 8) schutzGesehen.add(schutz + (kratzer ? ':r' : ''));
      c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      const Z = schutzZustand(schutz, woche, kratzer);
      if (schutz === 'anode') { /* zwei Bleche in Salzwasser: mit und ohne Opferanode */
        M.text(c, 'Stahlbleche in Salzwasser', 70, 108, { stufe: 'titel', k: kt });
        const wx = 60, wy = 140, ww = 460, wh = 330; const wg = c.createLinearGradient(0, wy, 0, wy + wh); wg.addColorStop(0, 'rgba(120,170,205,.35)'); wg.addColorStop(1, 'rgba(70,120,170,.45)');
        M.glas(c, k => { k.beginPath(); k.moveTo(wx, wy); k.lineTo(wx, wy + wh); k.lineTo(wx + ww, wy + wh); k.lineTo(wx + ww, wy); }, { x: wx, y: wy, w: ww, h: wh }, () => { M.fluessigkeit(c, wx, wx + ww, wy + 40, wy + wh, 'rgba(120,175,210,.38)', .3, zeit); });
        c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
        blech(wx + 30, wy + 60, 170, 240, 'ohne', woche, false, 41, { zustand: { flaeche: 0 } }); blech(wx + 260, wy + 60, 170, 240, 'ohne', woche, false, 43, { zustand: { flaeche: Z.ohneAnode } });
        // Magnesiumblock, mit Draht verbunden; wird kleiner und bekommt weißen Belag
        const ar = Math.max(.25, Z.anode), aw = 60 * ar, ah = 90 * ar, ax = wx + 115 - aw / 2, ay = wy + 200;
        const ag = c.createLinearGradient(ax, 0, ax + aw, 0); ag.addColorStop(0, '#9da3a9'); ag.addColorStop(.4, '#dfe3e6'); ag.addColorStop(1, '#8b9197'); c.fillStyle = ag; c.beginPath(); const zr = L.zufall(5); c.moveTo(ax, ay); for (let i = 0; i <= 8; i++) c.lineTo(ax + aw * i / 8, ay - (1 - ar) * 6 * zr()); c.lineTo(ax + aw, ay + ah); c.lineTo(ax, ay + ah); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,44,50,.6)'; c.lineWidth = 1; c.stroke();
        for (let i = 0; i < 40 * (1 - ar); i++) { c.fillStyle = 'rgba(248,248,244,.8)'; c.beginPath(); c.arc(ax + zr() * aw, ay + zr() * ah, 1.5 + zr() * 2.5, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(240,240,236,.75)'; c.beginPath(); c.ellipse(ax + aw / 2, wy + wh - 6, 30 * (1 - ar) + 4, 5, 0, 0, 7); c.fill(); /* Bodensatz (Magnesiumhydroxid) */
        c.restore();
        c.fillStyle = M.metall(c, 0, 0, 0, 0, false, 'chrom'); for (const sy of [ay + 10, ay + ah - 10]) { c.beginPath(); c.arc(ax + aw / 2, sy, 4, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,34,40,.7)'; c.lineWidth = 1; c.stroke(); } /* angeschraubt: leitende Verbindung */
        M.schild(c, 'mit Opferanode (Magnesium)', wx + 115, wy + wh + 28, { al: 'center', k: kt }); M.schild(c, 'ohne Opferanode', wx + 345, wy + wh + 28, { al: 'center', k: kt });
        M.beschriftung(c, 'Magnesiumblock (angeschraubt)', ax + aw / 2, ay + 4, wx + 20, wy + 22, { leicht: true, k: kt });
        M.text(c, 'Masse des Magnesiumblocks: ' + Math.round(Math.max(25, Z.anode * 100)) + ' %', 70, wy + wh + 70, { stufe: 'text', k: kt });
      } else {
        M.text(c, 'Probeblech: ' + SCHUTZ[schutz].n + (kratzer && schutz !== 'ohne' ? ', mit Kratzer bis auf den Stahl' : ''), PB.x, 108, { stufe: 'titel', k: kt });
        blech(PB.x, PB.y, PB.w, PB.h, schutz, woche, kratzer, 61);
        M.text(c, 'im Freien, feuchte salzhaltige Luft (Winter mit Streusalz)', PB.x, PB.y + PB.h + 34, { stufe: 'erklaerung', k: kt });
      }
      // Alltagsbeispiel
      M.bildfeld(c, 580, 70, 640, 420, () => alltag(SCHUTZ[schutz].bild, 580, 70, 640, 420), { titel: 'Im Alltag: ' + SCHUTZ[schutz].n, k: kt });
      M.karte(c, 580, 510, 640, null, { titel: SCHUTZ[schutz].n, text: SCHUTZ[schutz].bsp, farbe: 'che', k: kt });
      c.restore();
      M.status(c, 'Woche ' + tagFmt(woche) + ' von ' + SW + (laeuftS ? ' · Zeitraffer läuft' : ''), 'Wähle ein Schutzverfahren, mit oder ohne Kratzer, und lass die Zeit laufen.', { k: kText() * tr.u });
    }
    // --- Alltagsbilder ---
    // Rollenkette entlang einer Folge von Rollenmitten P (Teilung p): Innen- und Außenlaschen im Wechsel, Rollen, Bolzen
    const kette = (P, p, rost) => { const r0 = p * .3;
      const st = rost ? ['#b2612c', '#8a3e18', '#4e200c'] : ['#e9edf0', '#a9b0b7', '#4c535a'], st2 = rost ? ['#9a4f22', '#6e3013', '#3c180a'] : ['#c4cad0', '#80878f', '#3a4046'];
      const lasche = (A, B, hh, ob) => { const rr = hh / 2, l = Math.hypot(B[0] - A[0], B[1] - A[1]); c.save(); c.translate(A[0], A[1]); c.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]));
        c.beginPath(); c.arc(0, 0, rr, Math.PI / 2, Math.PI * 1.5); c.quadraticCurveTo(l / 2, -rr * .6, l, -rr); c.arc(l, 0, rr, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(l / 2, rr * .6, 0, rr); c.closePath();
        const g = c.createLinearGradient(0, -rr, 0, rr); g.addColorStop(0, ob[0]); g.addColorStop(.35, ob[1]); g.addColorStop(1, ob[2]); c.fillStyle = g; c.fill();
        if (rost) { c.save(); c.clip(); c.drawImage(rostBild(rostFeld('kette', 120, 60, 901, 6), () => .8, 1), -rr, -rr, l + 2 * rr, 2 * rr); c.restore(); }
        c.strokeStyle = 'rgba(20,22,26,.7)'; c.lineWidth = 1.2; c.stroke(); if (!rost) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(l * .2, -rr * .62, l * .6, 1.6); } c.restore(); };
      for (let i = 0; i < P.length - 1; i++) if (!(i % 2)) lasche(P[i], P[i + 1], p * .7, st2);
      for (let i = 0; i < P.length - 1; i++) if (i % 2) lasche(P[i], P[i + 1], p * .82, st);
      for (const [xx, yy] of P) { const g = c.createRadialGradient(xx - r0 * .3, yy - r0 * .3, 1, xx, yy, r0); g.addColorStop(0, rost ? '#c47a40' : '#f2f4f6'); g.addColorStop(1, rost ? '#5a260e' : '#5d646b'); c.fillStyle = g; c.beginPath(); c.arc(xx, yy, r0 * .62, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,22,26,.6)'; c.lineWidth = 1; c.stroke(); c.fillStyle = rost ? '#3e1a08' : '#2a2e33'; c.beginPath(); c.arc(xx, yy, r0 * .28, 0, 7); c.fill(); } };
    // Kettenrad: Zahnlücken als Kreisbögen, in denen die Rollen sitzen
    const kettenrad = (rx, ry, nz, p, rost) => { const Rp = p / (2 * Math.sin(Math.PI / nz)), rs = p * .3 * .62 + 1.5, Ra = Rp + p * .28; c.beginPath();
      for (let i = 0; i <= 720; i++) { const a = i / 720 * 6.2832, k = Math.round(a / (6.2832 / nz)), d = a - k * 6.2832 / nz, sd = Rp * Math.sin(Math.abs(d)); let r = Ra - Math.abs(d) * Rp * .25;
        if (sd < rs) r = Math.min(r, Rp * Math.cos(d) - Math.sqrt(rs * rs - sd * sd)); i ? c.lineTo(rx + Math.cos(a) * r, ry + Math.sin(a) * r) : c.moveTo(rx + Math.cos(a) * r, ry + Math.sin(a) * r); } c.closePath();
      const rg = c.createRadialGradient(rx - Rp * .35, ry - Rp * .35, 10, rx, ry, Ra); rg.addColorStop(0, rost ? '#a4643a' : '#e2e6ea'); rg.addColorStop(1, rost ? '#4a200c' : '#5b6168'); c.fillStyle = rg; c.fill(); c.strokeStyle = 'rgba(20,22,26,.7)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(rx, ry, Rp * .72, 0, 7); c.stroke(); c.fillStyle = L.dunkel() ? '#1e2126' : '#b3ada2'; c.beginPath(); c.arc(rx, ry, Rp * .3, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,22,26,.6)'; c.lineWidth = 1; c.stroke(); return Rp; };
    function alltag(art, x, y, w, hh) {
      const dk = L.dunkel(), cx = x + w / 2;
      if (art === 'kette' || art === 'kette_rost') { const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, dk ? '#2b2f35' : '#c9c3b8'); g.addColorStop(1, dk ? '#1e2126' : '#a8a196'); c.fillStyle = g; c.fillRect(x, y, w, hh); /* Werkbank */
        const zr = L.zufall(3); for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${zr() * .08})`; c.fillRect(x + zr() * w, y + zr() * hh, 2, 2); }
        // Kettenrad links, die Kette läuft darum herum nach rechts
        const rx = x + 170, ry = y + hh * .48, p = 40, nz = 14, rost = art === 'kette_rost', Rp = kettenrad(rx, ry, nz, p, rost), n = Math.floor((x + w - 30 - rx) / p), P = [];
        for (let i = n; i >= 0; i--) P.push([rx + i * p, ry - Rp]); for (let k2 = 1; k2 < nz / 2; k2++) { const a = -Math.PI / 2 - k2 * 2 * Math.PI / nz; P.push([rx + Math.cos(a) * Rp, ry + Math.sin(a) * Rp]); } for (let i = 0; i <= n; i++) P.push([rx + i * p, ry + Rp]);
        kette(P, p, rost);
        if (art === 'kette') { /* Öltropfen an der Kette */ c.fillStyle = 'rgba(150,110,20,.75)'; c.beginPath(); c.ellipse(x + 380, ry + Rp + 26, 5, 7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,240,200,.7)'; c.beginPath(); c.arc(x + 378, ry + Rp + 23, 1.6, 0, 7); c.fill(); }
        return; }
      if (art === 'gelaender') { const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, dk ? '#3a4150' : '#d9dde2'); g.addColorStop(1, dk ? '#2b313c' : '#c3c8ce'); c.fillStyle = g; c.fillRect(x, y, w, hh); /* Hauswand */
        c.strokeStyle = dk ? 'rgba(0,0,0,.25)' : 'rgba(80,90,100,.18)'; c.lineWidth = 1; for (let yy = y + 30; yy < y + hh; yy += 32) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
        // Treppe (Betonstufen)
        for (let i = 0; i < 6; i++) { const sx = x + 40 + i * 95, sy = y + hh - 40 - i * 44; c.fillStyle = dk ? '#5b6170' : '#a9adb2'; c.fillRect(sx, sy, w, 44); c.fillStyle = dk ? '#727887' : '#c4c8cc'; c.fillRect(sx, sy, w, 6); }
        // Geländer anthrazit lackiert: Handlauf schräg, Stäbe
        const hx0 = x + 30, hy0 = y + hh - 150, hx1 = x + w - 20, hy1 = y + 50, gy = (xx) => hy0 + (hy1 - hy0) * (xx - hx0) / (hx1 - hx0);
        const lackStab = (x1, y1, x2, y2, br) => { c.lineCap = 'round'; c.strokeStyle = '#1d2126'; c.lineWidth = br; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = br * .22; c.beginPath(); c.moveTo(x1 - br * .2, y1); c.lineTo(x2 - br * .2, y2); c.stroke(); c.lineCap = 'butt'; };
        for (let xx = hx0 + 30; xx < hx1 - 10; xx += 46) { const sy = y + hh - 40 - Math.max(0, Math.floor((xx - x - 40) / 95)) * 44; lackStab(xx, gy(xx), xx, sy, 9); }
        lackStab(hx0, hy0, hx1, hy1, 16);
        // Abgeplatzter Lack mit Rost am Fuß eines Stabs
        const fx = hx0 + 30 + 46 * 4, fy = y + hh - 40 - Math.floor((fx - x - 40) / 95) * 44; c.drawImage(rostBild(rostFeld("gel", 12, 40, 77, 4), (uu, vv) => .25 + vv * .9, 1), fx - 5, fy - 34, 10, 34);
        c.globalAlpha = .6; const rg = c.createLinearGradient(0, fy - 4, 0, fy + 40); rg.addColorStop(0, 'rgba(140,60,20,.8)'); rg.addColorStop(1, 'rgba(140,60,20,0)'); c.fillStyle = rg; c.fillRect(fx - 6, fy - 2, 14, 40); c.globalAlpha = 1;
        M.beschriftung(c, 'Lack beschädigt → Rost', fx + 6, fy - 16, fx + 40, fy - 70, { leicht: true });
        return; }
      if (art === 'leitplanke') { M.himmel(c, x, y, w, hh * .55, {}); const gy = y + hh * .55; c.fillStyle = dk ? '#2a4631' : '#7fae68'; c.fillRect(x, gy, w, hh * .2); c.fillStyle = dk ? '#3a3d42' : '#6b6f75'; c.fillRect(x, gy + hh * .2, w, hh * .25); /* Wiese, Fahrbahn */
        c.fillStyle = '#f5f5f0'; for (let xx = x + 20; xx < x + w; xx += 120) c.fillRect(xx, y + hh * .88, 60, 6);
        // Pfosten (Sigma-Profil, verzinkt)
        const zink = (x0, x1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#7f868d'); g.addColorStop(.35, '#d2d6da'); g.addColorStop(.6, '#9ea4aa'); g.addColorStop(1, '#6d737a'); return g; };
        for (let xx = x + 60; xx < x + w; xx += 200) { c.fillStyle = zink(xx, xx + 18); c.fillRect(xx, y + 150, 18, hh * .7 - 150); c.strokeStyle = 'rgba(40,44,50,.5)'; c.strokeRect(xx, y + 150, 18, hh * .7 - 150); }
        // W-Profil-Holm: zwei Wellen übereinander
        const by = y + 130, bh = 110, g = c.createLinearGradient(0, by, 0, by + bh); [[0, '#6f767d'], [.12, '#e1e5e8'], [.28, '#a7adb3'], [.44, '#5f666d'], [.56, '#8f969c'], [.7, '#dde1e4'], [.86, '#9aa1a7'], [1, '#61686f']].forEach(([s, f]) => g.addColorStop(s, f));
        c.fillStyle = g; c.fillRect(x, by, w, bh); c.strokeStyle = 'rgba(40,44,50,.55)'; c.lineWidth = 1; c.strokeRect(x - 1, by, w + 2, bh);
        const zr = L.zufall(8); for (let i = 0; i < 160; i++) { const sx = x + zr() * w, sy = by + zr() * bh, r = 8 + zr() * 16; c.fillStyle = `rgba(${zr() < .5 ? '255,255,255' : '50,55,60'},${(.025 + zr() * .05).toFixed(3)})`; c.beginPath(); c.moveTo(sx, sy - r * .6); c.lineTo(sx + r, sy - r * .1); c.lineTo(sx + r * .4, sy + r * .6); c.lineTo(sx - r * .7, sy + r * .3); c.closePath(); c.fill(); } /* Zinkblumen */
        for (let xx = x + 69; xx < x + w; xx += 200) for (const dy of [30, 80]) { c.fillStyle = zink(xx - 7, xx + 7); c.beginPath(); c.arc(xx, by + dy, 7, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,34,40,.6)'; c.stroke(); }
        M.beschriftung(c, 'feuerverzinkt: Zinkblumen', x + 300, by + 50, x + 330, by - 34, { leicht: true });
        return; }
      if (art === 'besteck') { const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, dk ? '#33302c' : '#e9e2d6'); g.addColorStop(1, dk ? '#24221f' : '#d6cdbd'); c.fillStyle = g; c.fillRect(x, y, w, hh); /* Leinentuch */
        c.strokeStyle = dk ? 'rgba(255,255,255,.03)' : 'rgba(120,100,70,.08)'; for (let i = 0; i < w; i += 3) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + hh); c.stroke(); }
        const stahl = (x0, x1) => { const g2 = c.createLinearGradient(x0, 0, x1, 0); g2.addColorStop(0, '#8d949b'); g2.addColorStop(.3, '#f6f8fa'); g2.addColorStop(.55, '#b6bdc4'); g2.addColorStop(.8, '#e9edf0'); g2.addColorStop(1, '#7c838a'); return g2; };
        const teil = (xm, pfad) => { c.save(); M.schatten(c, xm + 8, y + hh - 40, 120, 8, .25); pfad(); c.fillStyle = stahl(xm - 30, xm + 30); c.fill(); c.strokeStyle = 'rgba(40,46,52,.55)'; c.lineWidth = 1; c.stroke(); c.restore(); };
        const y0 = y + 50, y1 = y + hh - 40;
        teil(cx - 140, () => { const xm = cx - 140; c.beginPath(); c.moveTo(xm - 9, y1); c.lineTo(xm - 9, y0 + 150); c.quadraticCurveTo(xm - 22, y0 + 110, xm - 20, y0); c.lineTo(xm - 14, y0); c.lineTo(xm - 12, y0 + 90); c.lineTo(xm - 8, y0 + 90); c.lineTo(xm - 7, y0); c.lineTo(xm - 1, y0); c.lineTo(xm, y0 + 90); c.lineTo(xm + 4, y0 + 90); c.lineTo(xm + 5, y0); c.lineTo(xm + 11, y0); c.lineTo(xm + 12, y0 + 90); c.lineTo(xm + 16, y0 + 90); c.lineTo(xm + 18, y0); c.lineTo(xm + 24, y0); c.quadraticCurveTo(xm + 26, y0 + 110, xm + 11, y0 + 150); c.lineTo(xm + 11, y1); c.quadraticCurveTo(xm + 1, y1 + 10, xm - 9, y1); c.closePath(); });
        teil(cx, () => { const xm = cx; c.beginPath(); c.ellipse(xm, y0 + 60, 34, 60, 0, 0, 7); c.moveTo(xm - 7, y0 + 118); c.lineTo(xm - 10, y1); c.quadraticCurveTo(xm, y1 + 12, xm + 10, y1); c.lineTo(xm + 7, y0 + 118); c.closePath(); });
        c.save(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(cx - 12, y0 + 40, 8, 26, -.2, 0, 7); c.fill(); c.restore();
        teil(cx + 140, () => { const xm = cx + 140; c.beginPath(); c.moveTo(xm - 12, y0 + 170); c.lineTo(xm - 12, y0 + 10); c.quadraticCurveTo(xm - 8, y0 - 10, xm + 6, y0 - 4); c.quadraticCurveTo(xm + 16, y0 + 60, xm + 10, y0 + 170); c.closePath(); c.moveTo(xm - 12, y0 + 176); c.lineTo(xm + 12, y0 + 176); c.lineTo(xm + 12, y1); c.quadraticCurveTo(xm, y1 + 10, xm - 12, y1); c.closePath(); });
        M.beschriftung(c, 'rostfreier Stahl (Chrom-Nickel-Stahl)', cx + 30, y0 + 30, cx + 70, y + 30, { leicht: true });
        return; }
      if (art === 'schiff') { M.himmel(c, x, y, w, hh * .32, {}); const wl = y + hh * .32; const wg = c.createLinearGradient(0, wl, 0, y + hh); wg.addColorStop(0, '#2f6f86'); wg.addColorStop(1, '#0f2f45'); c.fillStyle = wg; c.fillRect(x, wl, w, hh); /* Wasser */
        // Heck eines Frachtschiffs im Schnitt unter Wasser: schwarzer Überwasserteil, rotes Unterwasserschiff
        const hx = x + 60, hy = y + 40; c.beginPath(); c.moveTo(hx, hy); c.lineTo(x + w - 10, hy); c.lineTo(x + w - 10, y + hh - 60); c.lineTo(x + 330, y + hh - 60); c.bezierCurveTo(x + 250, y + hh - 60, x + 230, y + hh - 130, x + 190, y + hh * .5); c.bezierCurveTo(x + 150, wl, hx + 10, wl - 20, hx, hy); c.closePath();
        const sg = c.createLinearGradient(0, hy, 0, y + hh); sg.addColorStop(0, '#20242a'); sg.addColorStop(.26, '#2b3038'); sg.addColorStop(.27, '#8e2a22'); sg.addColorStop(1, '#5a1712'); c.fillStyle = sg; c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
        c.fillStyle = 'rgba(15,50,70,.35)'; c.fillRect(x, wl, w, hh); /* unter Wasser etwas abgedunkelt */
        // Ruder und Propeller (Bronze)
        const px = x + 205, py = y + hh * .66; c.fillStyle = '#3a3d42'; c.fillRect(px - 104, wl - 40, 12, py - 30 - wl); c.fillStyle = '#5e1814'; c.fillRect(px - 120, py - 70, 44, 170); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(px - 120, py - 70, 44, 170); c.fillStyle = M.metall(c, 0, py - 5, 0, 10, true, 'stahl'); c.fillRect(px - 4, py - 5, 70, 10);
        const bz = c.createLinearGradient(px - 20, py - 70, px + 20, py + 70); bz.addColorStop(0, '#e2c07a'); bz.addColorStop(.5, '#a77b2e'); bz.addColorStop(1, '#5e4214'); c.fillStyle = bz;
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(px - 30, py); c.bezierCurveTo(px - 50, py + s * 30, px - 40, py + s * 75, px - 22, py + s * 80); c.bezierCurveTo(px - 10, py + s * 60, px - 12, py + s * 20, px - 30, py); c.fill(); c.strokeStyle = 'rgba(60,40,10,.6)'; c.stroke(); }
        c.fillStyle = '#8b6a2c'; L.rr(c, px - 40, py - 12, 40, 24, 8); c.fill();
        // Opferanoden: Zinkblöcke auf dem Rumpf und am Ruder
        const anode = (ax, ay) => { const ag = c.createLinearGradient(ax, ay, ax, ay + 16); ag.addColorStop(0, '#e3e6e8'); ag.addColorStop(1, '#8c9298'); c.fillStyle = ag; L.rr(c, ax, ay, 48, 16, 3); c.fill(); c.strokeStyle = 'rgba(30,34,40,.7)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(250,250,246,.6)'; c.fillRect(ax + 6, ay + 4, 8, 3); c.fillRect(ax + 28, ay + 9, 10, 3); };
        anode(x + 330, y + hh - 110); anode(x + 420, y + hh - 110); anode(x + 510, y + hh - 110); anode(px - 122, py - 20); anode(x + 280, wl + 60);
        M.beschriftung(c, 'Opferanoden aus Zink', x + 354, y + hh - 102, x + 390, wl + 30, { leicht: true });
        return; }
    }

    // ================= Ansicht 4: Quiz =================
    const FRAGEN = [
      ['Ein Eisennagel liegt eine Woche in trockenem Speiseöl. Was beobachtest du?', ['kaum oder kein Rost', 'viel Rost', 'Der Nagel löst sich auf'], 0, 'Im Öl fehlt Wasser, und Sauerstoff kommt kaum heran.'],
      ['Warum rosten Autos im Winter schneller?', ['wegen der Kälte', 'wegen des Streusalzes', 'wegen der Dunkelheit'], 1, 'Salzwasser beschleunigt das Rosten.'],
      ['Welcher Rostschutz passt zur Fahrradkette?', ['Lackieren', 'regelmäßig ölen', 'Opferanode'], 1, 'Lack würde in den Gelenken sofort abplatzen; Öl schützt und schmiert.'],
      ['Leitplanken an der Autobahn sind meist …', ['verzinkt', 'aus Edelstahl', 'eingeölt'], 0, 'Feuerverzinken schützt jahrzehntelang und ist günstiger als Edelstahl.'],
      ['Was braucht Eisen, um zu rosten?', ['Wasser und Sauerstoff', 'Wasser und Salz', 'Licht und Wärme'], 0, 'Fehlt eines davon, bildet sich kein Rost. Salz beschleunigt nur.'],
      ['Im Eisenwolle-Versuch steigt das Wasser im Rohr um etwa …', ['die Hälfte des Gasvolumens', 'ein Fünftel des Gasvolumens', 'gar nicht'], 1, 'Die Eisenwolle verbraucht den Sauerstoff – er macht rund 21 % der Luft aus.'],
      ['Ein lackiertes Geländer hat einen Kratzer bis aufs Metall. Was passiert?', ['nichts, der Lack schützt weiter', 'Rost bildet sich im Kratzer und kriecht unter den Lack', 'der Lack wird wieder heil'], 1, 'Am Kratzer kommen Wasser und Sauerstoff an das Eisen.'],
      ['Ein verzinktes Blech hat einen Kratzer. Was passiert zuerst?', ['Das Eisen rostet sofort rot', 'Das Zink wird angegriffen, das Eisen bleibt geschützt', 'Mit beiden Metallen passiert nichts'], 1, 'Zink ist unedler als Eisen und „opfert“ sich – es entsteht weißer Zinkbelag.'],
      ['Warum schützt eine Schicht Rost das Eisen darunter nicht?', ['Rost ist porös und blättert ab', 'Rost ist wasserdicht', 'Rost ist ein Metall'], 0, 'Wasser und Luft dringen durch die lockere Rostschicht weiter vor.'],
      ['Ein Schiffsrumpf bekommt Blöcke aus Zink. Was geschieht mit ihnen?', ['Sie werden mit der Zeit verbraucht', 'Sie wachsen', 'Sie rosten rot'], 0, 'Opferanoden lösen sich langsam auf und müssen ersetzt werden.']];
    let qNr = 0, qRichtig = 0, qFalsch = 0, qAntwort = null, qReihe = [];
    const qNeu = () => { qReihe = FRAGEN.map((_, i) => i).sort(() => Math.random() - .5); qNr = 0; qRichtig = 0; qFalsch = 0; qAntwort = null; };
    qNeu();
    let qKnoepfe = [];
    function quizZeichnen(W, H) {
      const u = tr.u, kt = kText(); M.schemaFlaeche(c, W, H, { ton: 'che' }); c.save(); c.translate(tr.ox, tr.oy); c.scale(u, u);
      qKnoepfe = [];
      if (qNr >= qReihe.length) { const K = M.karte(c, 225, 200, 800, null, { titel: 'Geschafft!', text: `Richtig: ${qRichtig} · Falsch: ${qFalsch}. Tippe auf „Nochmal“, um neu zu mischen.`, aktiv: true, k: kt }); qKnoepfe.push({ b: M.knopf(c, 525, K.y + K.h + 30, 200, 56, '↺ Nochmal', { k: kt }), i: -1 }); c.restore(); return; }
      const F = FRAGEN[qReihe[qNr]];
      const K = M.karte(c, 125, 80, 1000, null, { titel: 'Frage ' + (qNr + 1) + ' von ' + qReihe.length, text: F[0], farbe: 'che', k: kt });
      c.font = M.schrift('titel', kt); c.fillStyle = M.farbe('text');
      F[1].forEach((t, i) => { const by = K.y + K.h + 30 + i * 84; const ok = qAntwort != null && i === F[2], falsch = qAntwort === i && i !== F[2];
        const b = M.knopf(c, 225, by, 800, 66, t, { aktiv: ok, farbe: ok ? 'gut' : null, k: kt }); if (falsch) { L.rr(c, b.x, b.y, b.w, b.h, 12); c.strokeStyle = M.farbe('warn'); c.lineWidth = 3; c.stroke(); } qKnoepfe.push({ b, i }); });
      if (qAntwort != null) { const ok = qAntwort === F[2]; const K2 = M.karte(c, 225, K.y + K.h + 30 + 3 * 84 + 10, 800, null, { titel: ok ? '✔ Richtig' : '✖ Leider falsch', text: F[3], rand: ok ? 'gut' : 'warn', streifen: false, k: kt });
        qKnoepfe.push({ b: M.knopf(c, 825, K2.y + K2.h + 16, 200, 52, 'Weiter →', { k: kt }), i: -2 }); }
      c.restore(); M.status(c, `✔ ${qRichtig}   ✖ ${qFalsch}`, 'Tippe auf eine Antwort.', { k: kText() * tr.u });
    }
    const quizTipp = (x, y) => { for (const q of qKnoepfe) { const b = q.b; if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) continue;
      if (q.i === -1) qNeu(); else if (q.i === -2) { qNr++; qAntwort = null; } else if (qAntwort == null) { qAntwort = q.i; if (q.i === FRAGEN[qReihe[qNr]][2]) qRichtig++; else qFalsch++; } v.aktualisiere(); return; } };

    // ================= Hauptschleife, Zeiger =================
    v.loop(dt => { const W = C.w, H = C.h; c.clearRect(0, 0, W, H); zeit += dt;
      tr.u = Math.min(W / 1250, H / 770); tr.ox = (W - 1250 * tr.u) / 2; tr.oy = (H - 770 * tr.u) / 2;
      if (ansicht === 'reihe') { reiheZeichnen(W, H, dt); gesehen.add('lupe' + lupe + (tag >= 5 ? '+' : '')); }
      else if (ansicht === 'eisenwolle') eisenwolleZeichnen(W, H, dt); else if (ansicht === 'schutz') schutzZeichnen(W, H, dt); else quizZeichnen(W, H); });
    v.zeiger(C.cv, { down(p) { const x = (p.x - tr.ox) / tr.u, y = (p.y - tr.oy) / tr.u;
      if (ansicht === 'reihe') { const t = tippFlaechen.find(f => x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1); if (t) { lupe = t.i; v.aktualisiere(); } }
      if (ansicht === 'quiz') quizTipp(x, y); } });

    // ================= Regler =================
    const ANSICHTEN = [['reihe', '🧪 Nagelreihe'], ['eisenwolle', '🧽 Eisenwolle'], ['schutz', '🛡 Rostschutz'], ['quiz', '❓ Quiz']];
    const reg = h('div', {});
    let tagSl = null;
    const zeigeReg = () => { reg.innerHTML = '';
      if (ansicht === 'reihe') { tagSl = v.slider({ label: 'Zeit', min: 0, max: 7, step: .1, wert: tag, einheit: 'Tage', format: q => tagFmt(q), onInput: w => { tag = w; laeuft = false; } });
        reg.append(h('div', { class: 'reihe' }, v.knopf(laeuft ? '⏸ Anhalten' : '▶ Zeitraffer', () => { if (tag >= 7) tag = 0; laeuft = !laeuft; zeigeReg(); }, 'prim'), v.knopf('↺ Tag 0', () => { tag = 0; laeuft = false; zeigeReg(); })), tagSl,
          v.wahl(GLAS.map((g, i) => [i, '🔍 ' + g.k]), lupe, w => { lupe = w; }),
          v.text('A: Nagel über Calciumchlorid (bindet Wasserdampf), Glas mit Stopfen verschlossen. B: Wasser vorher abgekocht, abgekühlt, Ölschicht darauf. C und D: Nagel halb im Wasser, Glas offen. D: 1 Teelöffel Kochsalz auf 100 mL Wasser.')); }
      if (ansicht === 'eisenwolle') reg.append(h('div', { class: 'reihe' }, v.knopf(laeuftEW ? '⏸ Anhalten' : '▶ Zeitraffer', () => { if (tagEW >= 3) tagEW = 0; laeuftEW = !laeuftEW; zeigeReg(); }, 'prim'), v.knopf('↺ Neu', () => { tagEW = 0; laeuftEW = false; zeigeReg(); })),
        v.slider({ label: 'Zeit', min: 0, max: 3, step: .05, wert: tagEW, einheit: 'Tage', format: q => z(q, 1), onInput: w => { tagEW = w; laeuftEW = false; } }),
        v.text('Ein Bausch Eisenwolle wird mit Essig angefeuchtet und oben in das Messrohr geschoben. Das Rohr steht mit der Öffnung im Wasser. Rechts ein gleiches Rohr ohne Eisenwolle zum Vergleich.'));
      if (ansicht === 'schutz') reg.append(v.wahl(Object.entries(SCHUTZ).map(([k, s]) => [k, s.n]), schutz, w => { schutz = w; woche = 0; laeuftS = false; zeigeReg(); }),
        schutz === 'anode' ? v.text('Beide Bleche liegen in Salzwasser. Das linke ist über einen Draht mit einem Magnesiumblock verbunden.') : v.wahl([[true, '✕ mit Kratzer'], [false, 'ohne Kratzer']], kratzer, w => { kratzer = w; }),
        h('div', { class: 'reihe' }, v.knopf(laeuftS ? '⏸ Anhalten' : '▶ Zeitraffer', () => { if (woche >= SW) woche = 0; laeuftS = !laeuftS; zeigeReg(); }, 'prim'), v.knopf('↺ Woche 0', () => { woche = 0; laeuftS = false; zeigeReg(); })),
        v.slider({ label: 'Zeit', min: 0, max: SW, step: .1, wert: woche, einheit: 'Wochen', format: q => tagFmt(q), onInput: w => { woche = w; laeuftS = false; } }));
      if (ansicht === 'quiz') reg.append(v.text('Tippe auf der Bühne auf die richtige Antwort.'), v.knopf('↺ Neu mischen', () => qNeu()));
    };
    const wahlAnsicht = v.wahl(ANSICHTEN, ansicht, w => { ansicht = w; zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), wahlAnsicht, v.titel('Bedienung'), reg,
      h('p', { class: 'hint' }, 'Weiter: ', h('a', { href: '#reaktion' }, 'Reaktionsgeschwindigkeit'), ' · ', h('a', { href: '#batterie' }, 'Batterie: unedle und edle Metalle'), ' · ', h('a', { href: '#branddreieck' }, 'Feuer und Löschen')));
    zeigeReg();

    v.schritte([
      { text: 'Lass die <b>Nagelreihe</b> eine Woche im Zeitraffer laufen. In welchen Gläsern rostet der Nagel?', ziel: 'Bis Tag 7 laufen lassen.', pruef: () => tag >= 7 },
      { text: 'Vergleiche <b>A</b> und <b>C</b> mit der Lupe. Was ist in C vorhanden, das in A fehlt?', ziel: 'Lupe auf A und auf C (ab Tag 5).', pruef: () => gesehen.has('lupe0+') && gesehen.has('lupe2+') },
      { text: 'Vergleiche <b>B</b> und <b>C</b>. Warum wurde das Wasser in B abgekocht und mit Öl bedeckt?', ziel: 'Lupe auf B (ab Tag 5).', tipp: 'Beim Abkochen entweicht die im Wasser gelöste Luft. Das Öl verhindert, dass neue Luft hineinkommt.', pruef: () => gesehen.has('lupe1+') },
      { text: 'Vergleiche <b>C</b> und <b>D</b>. Wo am Nagel ist der Rost am dicksten?', ziel: 'Lupe auf D (ab Tag 5).', pruef: () => gesehen.has('lupe3+') },
      { text: '<b>Eisenwolle:</b> Lies das Gasvolumen nach 3 Tagen ab. Welcher Anteil der Luft wurde verbraucht?', ziel: 'Eisenwolle-Versuch 3 Tage laufen lassen.', tipp: 'Abnahme : Anfangsvolumen = ? : 50 mL', pruef: () => tagEW >= 2.9 },
      { text: '<b>Rostschutz:</b> Teste Lack mit Kratzer und verzinktes Blech mit Kratzer je 8 Wochen. Was ist der Unterschied?', ziel: 'Lack und Verzinken mit Kratzer ab Woche 8.', pruef: () => schutzGesehen.has('lack:r') && schutzGesehen.has('zink:r') },
      { text: 'Vergleiche die Bleche <b>mit und ohne Opferanode</b>. Was passiert mit dem Magnesium?', pruef: () => schutzGesehen.has('anode') || schutzGesehen.has('anode:r') },
      { text: '<b>Quiz:</b> Beantworte 7 Fragen richtig.', pruef: () => qRichtig >= 7 }]);
    v.live = true;
    v.auswertung(() => { const N = i => Math.round(100 * flaeche(GLAS[i].art, rostMenge(GLAS[i].art, tag), GLAS[i].art === 'wasser' || GLAS[i].art === 'salz' ? .5 : null));
      return [v.tabelle(['Glas', 'Wasser', 'Sauerstoff (Luft)', 'Salz', `Rostfläche nach ${tagFmt(tag)} Tagen`], [
        ['A trocken', 'nein', 'ja', 'nein', N(0) + ' %'], ['B abgekocht + Öl', 'ja', 'kaum', 'nein', N(1) + ' %'], ['C Leitungswasser', 'ja', 'ja', 'nein', N(2) + ' %'], ['D Salzwasser', 'ja', 'ja', 'ja', N(3) + ' %']]),
        v.tabelle(['Eisenwolle-Versuch', 'Gasvolumen'], [['am Anfang', '50,0 mL'], [`nach ${z(tagEW, 1)} Tagen`, z(gasV(true, tagEW), 1) + ' mL'], ['Abnahme', z(50 - gasV(true, tagEW), 1) + ' mL = ' + Math.round((50 - gasV(true, tagEW)) * 2) + ' %']]),
        v.merke('Rosten:', 'Eisen rostet nur, wenn Wasser und Sauerstoff zusammenkommen. Am stärksten rostet der Nagel an der Wasserlinie. Salz beschleunigt das Rosten. Wortgleichung (vereinfacht): Eisen + Sauerstoff → Eisenoxid (Rost); Wasser ist dafür nötig. Rost ist ein neuer Stoff mit anderen Eigenschaften (braun, porös, spröde): Es hat eine chemische Reaktion stattgefunden.'),
        v.merke('Sauerstoff in der Luft:', 'Beim Rosten verbraucht die Eisenwolle den Sauerstoff aus dem eingeschlossenen Gas. Das Wasser steigt um etwa ein Fünftel: Luft besteht zu rund 21 % aus Sauerstoff. Der Rest (vor allem Stickstoff) reagiert nicht mit dem Eisen.'),
        v.merke('Rostschutz:', 'Lack, Öl oder Fett halten Wasser und Luft vom Eisen fern – aber nur, solange die Schicht heil ist. Zink und Magnesium sind unedler als Eisen: Sie werden statt des Eisens angegriffen (Verzinken, Opferanode). Edelstahl enthält Chrom, das eine dünne, dichte Schutzschicht bildet.'),
        v.merke('Gut zu wissen:', 'Rost ist porös und blättert ab. Darum rostet Eisen immer weiter, bis es ganz durchgerostet ist. Die Schutzschicht von Zink, Aluminium oder Chrom dagegen ist dicht und haftet fest.')]; });
    v.intern = { zustand: () => ({ ansicht, tag, lupe, tagEW, schutz, kratzer, woche, qNr, qRichtig }),
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; wahlAnsicht.setze(o.ansicht); } if (o.tag != null) tag = o.tag; if (o.lupe != null) lupe = o.lupe; if (o.tagEW != null) tagEW = o.tagEW;
        if (o.schutz) schutz = o.schutz; if (o.kratzer != null) kratzer = !!o.kratzer; if (o.woche != null) woche = o.woche; if (o.antwort != null) { qAntwort = o.antwort; } zeigeReg(); } };
  }
});
})();
