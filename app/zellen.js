// Digitales Labor – Zellen: Zellbaukasten (Tier-/Pflanzenzelle), Pantoffeltierchen, Bakterium und Virus, Blutgefäße und Blut
// Alle Zeichnungen eigen (Canvas 2D, Verläufe), keine fremden Bilder oder Texte.
'use strict';
(function () {
const h = L.h, M = L.mal, TAU = Math.PI * 2;
const lerp = (a, b, q) => a + (b - a) * q;
const ease = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q);
const hex = f => [parseInt(f.slice(1, 3), 16), parseInt(f.slice(3, 5), 16), parseInt(f.slice(5, 7), 16)];
const rgba = (f, a) => { const x = hex(f); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };
const mischen = (f1, f2, q) => { const a = hex(f1), b = hex(f2); return `rgb(${Math.round(lerp(a[0], b[0], q))},${Math.round(lerp(a[1], b[1], q))},${Math.round(lerp(a[2], b[2], q))})`; };
const SCHRIFT = L.mal.SCHRIFT;

// Zeilenumbruch auf dem Canvas; liefert die Zahl der Zeilen
function umbruch(c, text, x, y, maxW, lh, nurZaehlen) {
  const woerter = String(text).split(/\s+/); let zeile = '', n = 0;
  for (const w of woerter) { const probe = zeile ? zeile + ' ' + w : w;
    if (zeile && c.measureText(probe).width > maxW) { if (!nurZaehlen) c.fillText(zeile, x, y + n * lh); n++; zeile = w; } else zeile = probe; }
  if (zeile) { if (!nurZaehlen) c.fillText(zeile, x, y + n * lh); n++; }
  return n;
}
// Höhe einer M.karte mit Titel + Text vorab (für Karten, die unten bündig stehen)
const kartenH = (c, titel, text, w, streifen = true) => { const ib = w - 28 - (streifen ? 12 : 0); c.font = M.schrift('titel'); const tz = titel ? M.zeilen(c, titel, ib).length : 0; c.font = M.schrift('text'); const xz = text ? M.zeilen(c, text, ib).length : 0;
  return (xz ? 27 + (tz ? (tz - 1) * 22 + 24 : 2) + (xz - 1) * 20 : 27 + (tz - 1) * 22) + 18; };
// Infotafel zum gewählten Teil → gemeinsame Karte (Labor-Look)
function infoTafel(c, W, H, name, farbe, text, oben) {
  const bw = Math.min(480, Math.max(260, W * .46), W - 28), bh = kartenH(c, name, text, bw), y0 = oben ? 14 : H - bh - 14;
  M.karte(c, 14, y0, bw, bh, { titel: name, text, farbe, ueberBild: true, textFarbe: 'text' });
}
// Textkasten oben (Überschrift + Erklärung) → gemeinsame Karte; liefert die Höhe
function kasten(c, x, y, bw, titel, text, farbe) {
  return M.karte(c, x, y, bw, null, { titel, text, farbe: farbe || 'bio', ueberBild: true, textFarbe: 'text' }).h;
}
// Beschriftungs-Schildchen → gemeinsames Schild (Kategorie-Rand); x = linke Kante, y = Mitte; liefert die Breite
function pille(c, x, y, text, farbe) { return M.schild(c, text, x, y, { farbe }).w; }
// Beschriftung links/rechts (Ankerpunkte liste: {x, y, text, farbe})
function beschriften(c, liste, cx, xl, xr, y0, y1) {
  c.save(); c.font = '600 14px ' + SCHRIFT;
  for (const links of [true, false]) {
    const g = liste.filter(l => (l.x < cx) === links).sort((a, b) => a.y - b.y); let letzt = y0 - 30; const ys = g.map(l => { const y = Math.max(l.y, letzt + 27); letzt = y; return y; });
    if (ys.length && ys[ys.length - 1] > y1) { const d = ys[ys.length - 1] - y1; for (let i = 0; i < ys.length; i++) ys[i] = Math.max(y0 + i * 3, ys[i] - d); }
    g.forEach((l, i) => { const y = ys[i], w = c.measureText(l.text).width + 16, bx = links ? Math.max(4, xl - w) : Math.min(xr, c.canvas.width / (devicePixelRatio || 1) - w - 4);
      c.strokeStyle = l.farbe; c.lineWidth = 2; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(links ? bx + w : bx, y); c.stroke(); c.fillStyle = l.farbe; c.beginPath(); c.arc(l.x, l.y, 4.5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
      pille(c, bx, y, l.text, l.farbe); c.font = '600 14px ' + SCHRIFT; });
  }
  c.restore();
}
// Beschriftung oben/unten
function beschriftenOU(c, liste, cy, yo, yu, W) {
  c.save(); c.font = '600 14px ' + SCHRIFT;
  for (const oben of [true, false]) {
    const g = liste.filter(l => (l.y <= cy) === oben).map(l => Object.assign({}, l, { w: c.measureText(l.text).width + 16 })).sort((a, b) => a.x - b.x);
    let rechts = 4; g.forEach(l => { l.lx = Math.max(l.x - l.w / 2, rechts); rechts = l.lx + l.w + 8; });
    if (rechts - 8 > W - 4) { let links = W - 4; for (let i = g.length - 1; i >= 0; i--) { g[i].lx = Math.min(g[i].lx, links - g[i].w); links = g[i].lx - 8; } }
    g.forEach(l => { const ly = oben ? yo : yu; c.strokeStyle = l.farbe; c.lineWidth = 2; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(l.lx + l.w / 2, ly + (oben ? 12 : -12)); c.stroke();
      c.fillStyle = l.farbe; c.beginPath(); c.arc(l.x, l.y, 4.5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); pille(c, l.lx, ly, l.text, l.farbe); c.font = '600 14px ' + SCHRIFT; });
  }
  c.restore();
}
// Liste der Teile mit Farbkästchen (markieren) und Namen (antippen = Info)
function teilListe(teile, an, gesehen, onWahl, filter) {
  const el = h('div', {});
  el.neu = () => { el.innerHTML = '';
    for (const t of teile) { if (filter && !filter(t)) continue;
      const cb = h('input', { type: 'checkbox', style: 'width:22px;height:22px;margin:0', onchange: e => { if (e.target.checked) an.add(t.id); else an.delete(t.id); gesehen.add(t.id); } }); cb.checked = an.has(t.id);
      el.append(h('div', { style: 'display:flex;align-items:center;gap:8px;margin:4px 0' }, cb, h('span', { style: `display:inline-block;width:16px;height:16px;border-radius:4px;flex:none;background:${t.farbe};border:1px solid rgba(0,0,0,.3)` }),
        h('span', { style: 'flex:1;cursor:pointer;padding:4px 0', onclick: () => onWahl(t) }, t.name))); } };
  el.neu(); return el;
}
// Hintergrund wie im Mikroskop / im Labor
// Labor-Look T3: gemeinsame Schemafläche mit Hauch Biologie-Grün (früher je Versuch eigene Vollfläche; hell/dunkel-Paare bleiben als Aufrufparameter ungenutzt)
function hgMikro(c, W, H) { M.schemaFlaeche(c, W, H, { ton: 'bio' }); }
// Präparat im Mikroskop: runder, weich auslaufender Lichtkreis in Wasserfarbe über der Schemafläche (keine Begrenzung für Bewegung/Treffer)
function praeparat(c, W, H, farbe, a) { const d = L.dunkel(), r = Math.hypot(W, H) * .5, g = c.createRadialGradient(W * .5, H * .5, r * .2, W * .5, H * .5, r);
  g.addColorStop(0, M.alpha(farbe, a)); g.addColorStop(.72, M.alpha(farbe, a * .8)); g.addColorStop(1, M.alpha(farbe, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); void d; }
const glatt = (c, P) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = P.length; c.beginPath(); c.moveTo(...m(P[n - 1], P[0])); P.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...m(p, P[(i + 1) % n]))); c.closePath(); };
const rrAdd = (c, x, y, w, hh, r) => { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const kapselAdd = (c, hl, r) => { const s = Math.max(0, hl - r); c.moveTo(-s, -r); c.lineTo(s, -r); c.arc(s, 0, r, -Math.PI / 2, Math.PI / 2); c.lineTo(-s, r); c.arc(-s, 0, r, Math.PI / 2, Math.PI * 1.5); c.closePath(); };
const catmull = (P, s) => { const n = P.length - 1, f = L.clamp(s, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), q = f - i, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
  const k = (a, b, cc, d) => .5 * (2 * b + (-a + cc) * q + (2 * a - 5 * b + 4 * cc - d) * q * q + (-a + 3 * b - 3 * cc + d) * q * q * q); return [k(p0[0], p1[0], p2[0], p3[0]), k(p0[1], p1[1], p2[1], p3[1])]; };

// =====================================================================
// 1  Zellbaukasten: Tier- und Pflanzenzelle
// =====================================================================
const ZT = [
  { id: 'wand', name: 'Zellwand', farbe: '#b45309', tier: false, pflanze: true, aufg: 'gibt Form und Festigkeit', info: 'feste, farblose Hülle aus Cellulose außen um die Zellmembran. Sie gibt der Pflanzenzelle ihre Form und Festigkeit. Zwischen zwei Nachbarzellen liegt die Mittellamelle; an dünnen Stellen (Tüpfeln) sind die Zellen durch feine Plasmabrücken verbunden. Tierzellen haben keine Zellwand.' },
  { id: 'membran', name: 'Zellmembran', farbe: '#f59e0b', tier: true, pflanze: true, aufg: 'grenzt ab, regelt den Stoffaustausch', info: 'dünnes, elastisches Häutchen um das Zellplasma. Es grenzt die Zelle ab und regelt, welche Stoffe hinein- und hinausgelangen.' },
  { id: 'plasma', name: 'Zellplasma', farbe: '#0ea5e9', tier: true, pflanze: true, aufg: 'Ort vieler Stoffwechselvorgänge', info: 'zähflüssige Grundsubstanz, in der alle Bestandteile liegen. Hier laufen viele Stoffwechselvorgänge ab. In Pflanzenzellen strömt das Plasma sichtbar (Plasmaströmung).' },
  { id: 'kern', name: 'Zellkern', farbe: '#7c3aed', tier: true, pflanze: true, aufg: 'enthält das Erbgut, steuert die Zelle', info: 'enthält das Erbgut (DNA) und steuert alle Lebensvorgänge der Zelle. Er ist etwa 10 µm groß. Im Lichtmikroskop sieht man ihn als Scheibe mit Kernkörperchen; erst im Elektronenmikroskop erkennt man die doppelte Kernhülle mit Poren. Im Kernkörperchen entstehen Bausteine der Ribosomen.' },
  { id: 'vakuole', name: 'Vakuole (Zellsaftraum)', farbe: '#c026d3', tier: false, pflanze: true, aufg: 'speichert Zellsaft, hält die Zelle prall', info: 'großer Raum voller Zellsaft. Er speichert Wasser, Farb-, Nähr- und Abfallstoffe und hält die Zelle prall. In einer ausgewachsenen Pflanzenzelle füllt die Zentralvakuole 80–90 % der Zelle; Zellplasma, Kern und Chloroplasten liegen dann als dünner Belag an der Wand. Eine große Vakuole gibt es nur in Pflanzenzellen.' },
  { id: 'golgi', name: 'Golgi-Apparat', farbe: '#0f766e', tier: true, pflanze: true, em: true, aufg: 'verpackt Stoffe in Bläschen und verschickt sie', info: 'Stapel aus flachen, gebogenen Membransäckchen. Hier werden Eiweiße aus dem ER fertig gebaut, in kleine Bläschen verpackt und verschickt – zum Beispiel zur Zellmembran, die sie nach außen abgibt.' },
  { id: 'er', name: 'Endoplasmatisches Retikulum (ER)', kurz: 'Endoplasm. Retikulum', farbe: '#db2777', tier: true, pflanze: true, em: true, aufg: 'Transport- und Membransystem', info: 'Netz aus Membransäckchen und -röhren, verbunden mit der Kernhülle. Es transportiert Stoffe durch die Zelle; am rauen ER sitzen Ribosomen, die Eiweiße herstellen.' },
  { id: 'mito', name: 'Mitochondrien', farbe: '#ea580c', tier: true, pflanze: true, aufg: 'Zellatmung: Energie bereitstellen', info: 'die „Kraftwerke“ der Zelle: Bei der Zellatmung wird Traubenzucker mit Sauerstoff abgebaut, dabei wird Energie für die Zelle frei. Es gibt sie in Tier- und Pflanzenzellen. Sie sind nur 1–2 µm lang – im Lichtmikroskop höchstens winzige Pünktchen; die Innenfalten (Cristae) sieht man nur im Elektronenmikroskop.' },
  { id: 'chloro', name: 'Chloroplasten', farbe: '#16a34a', tier: false, pflanze: true, aufg: 'Fotosynthese', info: 'grüne Körperchen mit Blattgrün (Chlorophyll). Hier findet die Fotosynthese statt: Aus Kohlenstoffdioxid und Wasser entstehen mit Lichtenergie Traubenzucker und Sauerstoff. Nur in grünen Pflanzenteilen. Sie sind etwa 5–8 µm lang und im Lichtmikroskop gleichmäßig grün; die gestapelten Membranen (Grana) im Inneren zeigt erst das Elektronenmikroskop.' },
  { id: 'ribo', name: 'Ribosomen', farbe: '#1d4ed8', tier: true, pflanze: true, opt: true, em: true, aufg: 'stellen Eiweiße her', info: 'winzige Körnchen, frei im Plasma oder am ER. Hier werden Eiweiße (Proteine) nach der Bauanleitung im Erbgut zusammengesetzt. (Im Lichtmikroskop nicht sichtbar.)' }
];
const ZTM = Object.fromEntries(ZT.map(t => [t.id, t]));
const ZTYP = { tier: 'Tierzelle', pflanze: 'Pflanzenzelle' };
// Detailstufe: 'lm' = Lichtmikroskop (ohne ER, Golgi, Ribosomen; Mitochondrien freiwillig), 'em' = Elektronenmikroskop (alles)
const zSicht = (t, st) => st === 'em' || !t.em;
const zOpt = (t, st) => t.opt || (st === 'lm' && t.id === 'mito');
const zPflicht = (typ, st = 'em') => ZT.filter(t => t[typ] && zSicht(t, st) && !zOpt(t, st)).map(t => t.id);
const GO = { tier: [.44, -.22, -.42], pflanze: [-1.16, .42, -.15] };
// ---------------------------------------------------------------------
// Plastische Zellbestandteile (neu 22. 11. 2026) wie in einer Schulbuch-Schnittzeichnung: Licht von oben links, Membranen als Doppellinie,
// Innenräume sichtbar. Ohne shadowBlur/filter – Hervorheben über einen mehrfach gezogenen Leuchtrand (glueh), Tiefe über Innenschatten (rundZ).
// ---------------------------------------------------------------------
const glueh = (c, farbe, px, st = 1) => { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; [[15, .1], [10, .16], [6, .26]].forEach(([w, a]) => { c.strokeStyle = rgba(farbe, a * st); c.lineWidth = w * px; c.stroke(); }); c.restore(); };
const rundZ = (c, b, rgbT, a = .4, n = 5) => { c.save(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = `rgba(${rgbT},${a / n})`; for (let i = n; i >= 1; i--) { c.lineWidth = b * 2 * i / n; c.stroke(); } c.restore(); };
const fleckZ = (c, x, y, rx, ry, rgbT, a, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${rgbT},${a})`); g.addColorStop(.55, `rgba(${rgbT},${a * .45})`); g.addColorStop(1, `rgba(${rgbT},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
// Lichtrichtung (oben links) im gedrehten Koordinatensystem eines Organells: Einheitsvektor zum Licht
const lichtIn = a => [-.5 * Math.cos(a) - .86 * Math.sin(a), .5 * Math.sin(a) - .86 * Math.cos(a)];
// Röhre/Zisterne entlang des aktuellen Pfads: dunkler Rand, Membranfarbe, heller Innenraum
const roehre = (c, w, rand, wand, innen) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = rand; c.lineWidth = w; c.stroke(); c.strokeStyle = wand; c.lineWidth = w * .78; c.stroke(); c.strokeStyle = innen; c.lineWidth = w * .36; c.stroke(); };
function golgiMalen(c, x, y, a, s, px, hl, t) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
  // gewölbte Seite (Eingang) zum Zellkern/ER hin, hohle Seite (Ausgang) zur Zellmembran; dort schnüren sich Bläschen ab
  const bogen = k => { const r = s * (1.15 + k * .24), sp = .62 - k * .04; c.beginPath(); c.arc(s * 1.55, 0, r, Math.PI - sp, Math.PI + sp); return [r, sp]; };
  if (hl) for (let k = 0; k < 4; k++) { bogen(k); glueh(c, ZTM.golgi.farbe, px, .7); }
  for (let k = 3; k >= 0; k--) { c.save(); c.translate(s * .05, s * .07); bogen(k); c.strokeStyle = 'rgba(6,50,46,.22)'; c.lineWidth = s * .22; c.stroke(); c.restore(); /* Schatten */
    const [r, sp] = bogen(k); roehre(c, s * .22, hl ? '#0b5d57' : '#0f766e', hl ? '#2dd4bf' : '#14b8a6', hl ? '#ccfbf1' : '#99f6e4');
    for (const sg of [-1, 1]) { const ex = s * 1.55 - Math.cos(sp) * r, ey = sg * Math.sin(sp) * r, g = c.createRadialGradient(ex - s * .05, ey - s * .05, s * .01, ex, ey, s * .16); g.addColorStop(0, '#ccfbf1'); g.addColorStop(.6, hl ? '#2dd4bf' : '#14b8a6'); g.addColorStop(1, '#0f766e'); c.fillStyle = g; c.beginPath(); c.arc(ex, ey, s * .15, 0, TAU); c.fill(); } } /* aufgetriebene Ränder der Zisternen */
  for (let i = 0; i < 5; i++) { const ph = (t * .12 + i / 5) % 1, vx = s * (.55 + ph * 1.5), vy = (i - 2) * s * .3 * (1 - ph * .3), g = c.createRadialGradient(vx - s * .05, vy - s * .05, s * .01, vx, vy, s * .15); g.addColorStop(0, '#f0fdfa'); g.addColorStop(.6, '#5eead4'); g.addColorStop(1, '#0f766e'); c.globalAlpha = 1 - ph; c.fillStyle = g; c.beginPath(); c.arc(vx, vy, s * .14, 0, TAU); c.fill(); c.strokeStyle = '#0f766e'; c.lineWidth = px; c.stroke(); } /* Golgi-Bläschen */
  c.globalAlpha = 1; c.restore();
}
function kernMalen(c, x, y, r, px, hl, lm) {
  c.save(); c.translate(x, y);
  if (hl) { c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); glueh(c, ZTM.kern.farbe, px); }
  if (lm) { /* Lichtmikroskop: Scheibe mit fein gekörntem Inhalt und Kernkörperchen; die Kernhülle ist nur eine Grenzlinie (keine Poren, keine Doppelmembran) */
    fleckZ(c, r * .08, r * .12, r * 1.18, r * 1.18, '40,20,90', .22);
    let g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#e6def9'); g.addColorStop(.7, '#bba9ec'); g.addColorStop(1, '#9a86d8'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.save(); c.clip(); const z = L.zufall(11); c.fillStyle = 'rgba(76,29,149,.2)'; for (let i = 0; i < 80; i++) { const a = z() * TAU, d = Math.sqrt(z()) * r * .97; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, r * (.02 + z() * .03), 0, TAU); c.fill(); } c.restore();
    const nx = r * .2, ny = r * .1, nr = r * .23; g = c.createRadialGradient(nx - nr * .3, ny - nr * .35, nr * .05, nx, ny, nr); g.addColorStop(0, '#8d72d6'); g.addColorStop(1, '#3b1a85'); c.fillStyle = g; c.beginPath(); c.arc(nx, ny, nr, 0, TAU); c.fill();
    fleckZ(c, -r * .35, -r * .4, r * .34, r * .15, '255,255,255', .4, -.7);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = hl ? '#ffffff' : 'rgba(59,21,128,.7)'; c.lineWidth = 1.1 * px; c.stroke(); c.restore(); return; }
  fleckZ(c, r * .12, r * .18, r * 1.3, r * 1.3, '40,20,90', .4); /* Schlagschatten */
  // Kernhülle: äußere Membran – Spaltraum – innere Membran
  let g = c.createRadialGradient(-r * .4, -r * .45, r * .1, 0, 0, r * 1.05); g.addColorStop(0, '#c4b5fd'); g.addColorStop(.7, '#7c3aed'); g.addColorStop(1, '#4c1d95'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.fill();
  c.fillStyle = '#ede9fe'; c.beginPath(); c.arc(0, 0, r * .995, 0, TAU); c.fill(); c.fillStyle = '#6d28d9'; c.beginPath(); c.arc(0, 0, r * .935, 0, TAU); c.fill();
  // Kernplasma mit Chromatin: dichte Schollen an der Hülle, lockeres Fadengewirr innen
  g = c.createRadialGradient(-r * .3, -r * .35, r * .05, 0, 0, r * .9); g.addColorStop(0, '#faf8ff'); g.addColorStop(.55, '#cdbffb'); g.addColorStop(1, '#9373f0'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .89, 0, TAU); c.fill();
  c.save(); c.clip();
  c.fillStyle = 'rgba(76,29,149,.32)'; for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + .3; c.beginPath(); c.ellipse(Math.cos(a) * r * .8, Math.sin(a) * r * .8, r * (.13 + (i % 3) * .03), r * .07, a + Math.PI / 2, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(76,29,149,.34)'; c.lineWidth = Math.max(1.1 * px, r * .022); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 2.4, d = r * (.25 + (i % 4) * .13), bx = Math.cos(a) * d, by = Math.sin(a) * d; c.moveTo(bx, by); c.bezierCurveTo(bx + Math.cos(a + 1.3) * r * .2, by + Math.sin(a + 1.3) * r * .2, bx + Math.cos(a + 2.6) * r * .16, by + Math.sin(a + 2.6) * r * .16, bx + Math.cos(a + .6) * r * .3, by + Math.sin(a + .6) * r * .3); } c.stroke();
  fleckZ(c, r * .25, r * .3, r * .9, r * .9, '46,16,101', .28); c.restore();
  // Kernkörperchen (Nukleolus): dicht und körnig
  const nx = r * .22, ny = r * .12, nr = r * .25; g = c.createRadialGradient(nx - nr * .35, ny - nr * .4, nr * .05, nx, ny, nr); g.addColorStop(0, '#a78bfa'); g.addColorStop(.5, '#5b21b6'); g.addColorStop(1, '#2e1065'); c.fillStyle = g; c.beginPath(); c.arc(nx, ny, nr, 0, TAU); c.fill();
  c.fillStyle = 'rgba(221,214,254,.4)'; for (let i = 0; i < 9; i++) { const a = i * 2.2, d = nr * (.2 + (i % 3) * .22); c.beginPath(); c.arc(nx + Math.cos(a) * d, ny + Math.sin(a) * d, nr * .09, 0, TAU); c.fill(); }
  // Kernporen: Öffnungen in der Doppelmembran
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .15; c.save(); c.rotate(a); c.fillStyle = '#e9e3ff'; c.fillRect(r * .91, -r * .04, r * .16, r * .08); c.fillStyle = '#4c1d95'; c.beginPath(); c.arc(r * .99, -r * .052, r * .028, 0, TAU); c.arc(r * .99, r * .052, r * .028, 0, TAU); c.fill(); c.restore(); }
  fleckZ(c, -r * .38, -r * .42, r * .42, r * .2, '255,255,255', .55, -.7); /* Glanzlicht */
  c.beginPath(); c.arc(0, 0, r * 1.05, 0, TAU); c.strokeStyle = hl ? '#ffffff' : '#3b1580'; c.lineWidth = 1.3 * px; c.stroke(); c.restore();
}
function mitoMalen(c, x, y, a, l, w, px, hl, lm) {
  if (lm) { /* Lichtmikroskop: nur ein winziges, kaum sichtbares Körnchen ohne Innenstruktur */ c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); kapselAdd(c, l / 2, w / 2); if (hl) glueh(c, ZTM.mito.farbe, px, .8); c.fillStyle = hl ? '#f97316' : 'rgba(115,92,62,.7)'; c.fill(); c.restore(); return; }
  c.save(); c.translate(x, y); c.rotate(a); const [lx, ly] = lichtIn(a), wi = w * .36, li = l / 2 - w * .14;
  if (hl) { c.beginPath(); kapselAdd(c, l / 2, w / 2); glueh(c, ZTM.mito.farbe, px); }
  c.save(); c.translate(-lx * w * .1, -ly * w * .16); c.beginPath(); kapselAdd(c, l / 2, w / 2); c.fillStyle = 'rgba(80,30,10,.22)'; c.fill(); c.restore(); /* Schlagschatten */
  // Außenmembran
  c.beginPath(); kapselAdd(c, l / 2, w / 2); let g = c.createLinearGradient(lx * w / 2, ly * w / 2, -lx * w / 2, -ly * w / 2); g.addColorStop(0, '#fed7aa'); g.addColorStop(.45, '#f97316'); g.addColorStop(1, '#9a3412'); c.fillStyle = g; c.fill(); c.strokeStyle = hl ? '#ffffff' : '#7c2d12'; c.lineWidth = 1.2 * px; c.stroke();
  // Innenraum (Matrix), begrenzt von der inneren Membran
  c.beginPath(); kapselAdd(c, li, wi); g = c.createLinearGradient(lx * wi, ly * wi, -lx * wi, -ly * wi); g.addColorStop(0, '#fff7ed'); g.addColorStop(1, '#fdc98a'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  // Cristae: Einfaltungen der inneren Membran, abwechselnd von beiden Seiten
  const n = l / px < 40 ? 3 : Math.max(4, Math.round(l / w * 2.7)), cw = Math.min(w * .13, (2 * li) / n * .3); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const xx = -li + (i + .75) * (2 * li) / (n + .5), sg = i % 2 ? 1 : -1; c.moveTo(xx, sg * wi * 1.1); c.lineTo(xx + cw * .4 * sg, -sg * wi * .34); }
  c.strokeStyle = '#c2410c'; c.lineWidth = cw * 2 + 1.1 * px; c.stroke(); c.strokeStyle = '#fdba74'; c.lineWidth = cw * 2 - .3 * px; c.stroke();
  c.fillStyle = 'rgba(154,52,18,.5)'; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(-li + (i + .25) * (2 * li) / (n + .5), (i % 2 ? -1 : 1) * wi * .3, Math.max(.6 * px, w * .022), 0, TAU); c.fill(); } /* Körnchen in der Matrix */
  c.restore(); c.beginPath(); kapselAdd(c, li, wi); c.strokeStyle = '#c2410c'; c.lineWidth = 1.1 * px; c.stroke();
  fleckZ(c, lx * w * .27, ly * w * .3, l * .3, w * .1, '255,255,255', .5, 0); c.restore();
}
function chloroMalen(c, x, y, a, l, w, px, hl, lm) {
  if (lm) { /* Lichtmikroskop: gleichmäßig grüne Linse ohne erkennbare Innenstruktur */ c.save(); c.translate(x, y); c.rotate(a); const [lx, ly] = lichtIn(a);
    if (hl) { c.beginPath(); c.ellipse(0, 0, l / 2, w / 2, 0, 0, TAU); glueh(c, '#4ade80', px); }
    c.beginPath(); c.ellipse(0, 0, l / 2, w / 2, 0, 0, TAU); const g = c.createLinearGradient(lx * w / 2, ly * w / 2, -lx * w / 2, -ly * w / 2); g.addColorStop(0, '#86c96a'); g.addColorStop(.5, '#4a9f3c'); g.addColorStop(1, '#2c7230'); c.fillStyle = g; c.fill(); c.strokeStyle = hl ? '#ffffff' : 'rgba(22,70,30,.55)'; c.lineWidth = .8 * px; c.stroke();
    fleckZ(c, lx * w * .18, ly * w * .2, l * .22, w * .12, '255,255,255', .3, 0); c.restore(); return; }
  c.save(); c.translate(x, y); c.rotate(a); const [lx, ly] = lichtIn(a), li = l / 2 - w * .1, wi = w / 2 - w * .1;
  if (hl) { c.beginPath(); c.ellipse(0, 0, l / 2, w / 2, 0, 0, TAU); glueh(c, '#4ade80', px); }
  c.save(); c.translate(-lx * w * .1, -ly * w * .15); c.beginPath(); c.ellipse(0, 0, l / 2, w / 2, 0, 0, TAU); c.fillStyle = 'rgba(10,50,20,.24)'; c.fill(); c.restore(); /* Schlagschatten */
  // Hülle (Doppelmembran)
  c.beginPath(); c.ellipse(0, 0, l / 2, w / 2, 0, 0, TAU); let g = c.createLinearGradient(lx * w / 2, ly * w / 2, -lx * w / 2, -ly * w / 2); g.addColorStop(0, '#86efac'); g.addColorStop(.5, '#16a34a'); g.addColorStop(1, '#14532d'); c.fillStyle = g; c.fill(); c.strokeStyle = hl ? '#ffffff' : '#0f3d22'; c.lineWidth = 1.1 * px; c.stroke();
  // Grundsubstanz (Stroma)
  c.beginPath(); c.ellipse(0, 0, li, wi, 0, 0, TAU); g = c.createRadialGradient(lx * wi * .5, ly * wi * .5, 0, 0, 0, li); g.addColorStop(0, '#d9fbe3'); g.addColorStop(.7, '#7ee2a0'); g.addColorStop(1, '#3fbf6c'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  // Thylakoide: Stapel flacher Membranscheiben (Grana), verbunden durch einzelne Stromathylakoide
  const n = l / w > 1.6 ? 4 : 3, gw = (2 * li) / n * .5, sh = wi * .2; c.strokeStyle = '#15803d'; c.lineWidth = Math.max(.8 * px, sh * .45); c.lineCap = 'round'; c.beginPath(); [-.3, .32].forEach(q => { c.moveTo(-li * .8, wi * q); c.lineTo(li * .8, wi * q); }); c.stroke();
  for (let i = 0; i < n; i++) { const xx = -li + (i + .5) * (2 * li) / n, m = (i === 0 || i === n - 1) ? 3 : 4; for (let k = 0; k < m; k++) { const yy = (k - (m - 1) / 2) * sh * 1.45; c.beginPath(); rrAdd(c, xx - gw / 2, yy - sh / 2, gw, sh, sh * .45); c.fillStyle = '#166534'; c.fill(); c.fillStyle = 'rgba(134,239,172,.75)'; c.fillRect(xx - gw * .38, yy - sh * .42, gw * .76, sh * .28); } }
  c.restore(); c.beginPath(); c.ellipse(0, 0, li, wi, 0, 0, TAU); c.strokeStyle = '#166534'; c.lineWidth = .9 * px; c.stroke();
  fleckZ(c, lx * w * .27, ly * w * .32, l * .28, w * .1, '255,255,255', .5, 0); c.restore();
}
function erMalen(c, cx, cy, radien, a0, a1, px, hl, ribo, b = .04) {
  c.save(); const q = b / .04;
  const pfad = (R, d = 0) => { c.beginPath(); for (let a = a0; a <= a1 + 1e-6; a += .04) { const r = R + .012 * q * Math.sin(a * 16 + R * 40); const x = cx + Math.cos(a) * r + d, y = cy + Math.sin(a) * r + d * 1.3; if (a === a0) c.moveTo(x, y); else c.lineTo(x, y); } };
  if (hl) for (const R of radien) { pfad(R); glueh(c, ZTM.er.farbe, px, .6); }
  for (const R of radien) { pfad(R, .008); c.strokeStyle = 'rgba(90,10,50,.2)'; c.lineWidth = b; c.lineCap = 'round'; c.stroke(); } /* Schatten der Zisternen */
  for (const R of radien) { pfad(R); roehre(c, b, hl ? '#9d174d' : '#9f1239', hl ? ZTM.er.farbe : '#e0528f', '#fce7f3'); }
  if (ribo) { for (const R0 of radien) for (const sg of [-1, 1]) { const R = R0 + sg * .024 * q; c.fillStyle = '#1e3a8a'; c.beginPath(); for (let a = a0 + .03; a <= a1; a += .1 * q * radien[0] / R0) { const r = R + .012 * q * Math.sin(a * 16 + R0 * 40), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.moveTo(x + .0085 * q, y); c.arc(x, y, .0085 * q, 0, TAU); } c.fill(); } } /* raues ER: Ribosomen auf beiden Seiten der Membran */
  c.restore();
}
// Maßstab (überarbeitet 25. 11. 2026): Pflanzenzelle 1 Einheit = 30 µm (Zelle ca. 75 × 47 µm), Tierzelle 1 Einheit = 20 µm (ca. 43 × 32 µm).
// Damit: Zellkern ca. 10 µm, Chloroplast ca. 6 × 2,5 µm, Mitochondrium ca. 1,5 × 0,7 µm, Zellwand je Zelle ca. 0,7 µm.
const UM = { pflanze: 30, tier: 20 };
// Pflanzenzelle: Protoplast (= Innenkante der Wand, Lage der Zellmembran) als abgerundetes Rechteck mit halben Seiten hx, hy.
// wd = Dicke einer Primärwand; zwischen zwei Nachbarzellen liegt die Mittellamelle (Abstand −wd von der Membran).
// Ausgewachsene Zelle: Zentralvakuole füllt den größten Teil, Zellplasma mit Kern und Chloroplasten nur als dünner Wandbelag.
const PF = { hx: 1.235, hy: .775, r: .09, wd: .022, kern: [-1.0, -.2, .17], kernTasche: .232, goTasche: .12 };
const TZ = { rx: 1.08, ry: .8, kern: [-.05, .02, .27] };
const CH = { l: .2, w: .085 }, MI = { pflanze: [.05, .024], tier: [.075, .034] };
const rrIn = (c, d) => rrAdd(c, -PF.hx + d, -PF.hy + d, 2 * (PF.hx - d), 2 * (PF.hy - d), Math.max(.02, PF.r - d));
// Punkt auf dem Protoplastenrand, um d nach innen versetzt; u = 0…1 im Uhrzeigersinn; liefert [x, y, Tangentenwinkel]
function rrPkt(u, d) {
  const hx = PF.hx - d, hy = PF.hy - d, r = Math.max(.02, PF.r - d), a = 2 * (hx - r), b = 2 * (hy - r), q = Math.PI * r / 2, U = 2 * a + 2 * b + 4 * q; let s = (((u % 1) + 1) % 1) * U;
  const seg = [[a, 0], [q, 1], [b, 0], [q, 1], [a, 0], [q, 1], [b, 0], [q, 1]];
  const st = [[-hx + r, -hy, 0], [hx - r, -hy + r, -Math.PI / 2], [hx, -hy + r, Math.PI / 2], [hx - r, hy - r, 0], [hx - r, hy, Math.PI], [-hx + r, hy - r, Math.PI / 2], [-hx, hy - r, -Math.PI / 2], [-hx + r, -hy + r, Math.PI]];
  for (let i = 0; i < 8; i++) { const [l0, rund] = seg[i], p = st[i]; if (s <= l0 || i === 7) { if (!rund) return [p[0] + Math.cos(p[2]) * s, p[1] + Math.sin(p[2]) * s, p[2]]; const ph = p[2] + Math.min(s, l0) / r; return [p[0] + Math.cos(ph) * r, p[1] + Math.sin(ph) * r, ph + Math.PI / 2]; } s -= l0; }
}
// Der Zellkern liegt im Wandbelag an der linken Wand; Chloroplasten und Mitochondrien strömen im Wandbelag unter ihm hindurch (vom Kern verdeckt)
const chloroPos = fl => Array.from({ length: 16 }, (_, i) => rrPkt(i / 16 + .012 * Math.sin(i * 7.3) + fl * .01, .05));
const MITO_T = (() => { const r = L.zufall(31), p = []; while (p.length < 26) { const th = r() * TAU, f = .4 + r() * .48, x = Math.cos(th) * TZ.rx * f, y = Math.sin(th) * TZ.ry * f; if (Math.hypot(x - TZ.kern[0], y - TZ.kern[1]) < TZ.kern[2] + .07 || Math.hypot(x - GO.tier[0], y - GO.tier[1]) < .13) continue; p.push([th, f, r() * TAU]); } return p; })();
const mitoPos = (typ, fl, t) => typ === 'pflanze' ? Array.from({ length: 14 }, (_, i) => rrPkt(i / 14 + .031 + .01 * Math.sin(i * 3.1) + fl * .011, .03))
  : MITO_T.map(([th, f, a], i) => { const th2 = th + .05 * Math.sin(t * .25 + i * 1.7) + fl * .002; return [Math.cos(th2) * TZ.rx * f, Math.sin(th2) * TZ.ry * f, a + .4 * Math.sin(i + t * .2)]; });
const tierR = (th, t) => 1 + .045 * Math.sin(3 * th + t * .7) + .03 * Math.sin(5 * th - t * 1.1 + 1);
const tierPfad = (c, t) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const th = i / 72 * TAU, r = tierR(th, t); const x = Math.cos(th) * TZ.rx * r, y = Math.sin(th) * TZ.ry * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); };
// Umriss der Zentralvakuole: Rand des Protoplasten nach innen versetzt; wo Chloroplasten, Zellkern und Golgi-Apparat im Plasma liegen, wird der Tonoplast nach innen gedrückt
function vakPunkte(fl, em) {
  const N = 220, P = [], [kx, ky] = PF.kern;
  const hind = [[kx, ky, 0, PF.kernTasche, PF.kernTasche]].concat(em ? [[GO.pflanze[0], GO.pflanze[1], 0, PF.goTasche, PF.goTasche]] : [], chloroPos(fl).map(p => [p[0], p[1], p[2], CH.l / 2 + .016, CH.w / 2 + .016])); /* Plasmatasche um den Kern (EM: mit ER) und um den Golgi-Apparat (nur EM) */
  for (let i = 0; i < N; i++) { const [x0, y0, th] = rrPkt(i / N, .05); let x = x0, y = y0; const nx = Math.cos(th + Math.PI / 2), ny = Math.sin(th + Math.PI / 2);
    for (const [hx, hy, ha, A, B] of hind) { const cs = Math.cos(ha), sn = Math.sin(ha), wx = ((x - hx) * cs + (y - hy) * sn) / A, wy = (-(x - hx) * sn + (y - hy) * cs) / B, c2 = wx * wx + wy * wy - 1; if (c2 >= 0) continue;
      const vx = (nx * cs + ny * sn) / A, vy = (-nx * sn + ny * cs) / B, a2 = vx * vx + vy * vy, b2 = 2 * (wx * vx + wy * vy), s = (-b2 + Math.sqrt(b2 * b2 - 4 * a2 * c2)) / (2 * a2); x += nx * s; y += ny * s; }
    P.push([x, y]); }
  for (let k = 0; k < 3; k++) { const Q = P.map(p => p.slice()); for (let i = 0; i < N; i++) { const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N]; P[i][0] = (a[0] + 2 * Q[i][0] + b[0]) / 4; P[i][1] = (a[1] + 2 * Q[i][1] + b[1]) / 4; } }
  return P;
}
const imPoly = (P, x, y) => { let drin = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) drin = !drin; } return drin; };
const polyFlaeche = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const RIBO = (() => { const r = L.zufall(77), p = [], t = [], [kx, ky, kr] = PF.kern;
  while (p.length < 70) { const q = rrPkt(r(), .008 + r() * .036); if (Math.hypot(q[0] - kx, q[1] - ky) < kr + .01) continue; p.push([q[0], q[1]]); }
  for (let i = 0; i < 22; i++) { const a = -1.15 + r() * 2.3, d = kr + .024 + r() * .03; p.push([kx + Math.cos(a) * d, ky + Math.sin(a) * d]); }
  while (t.length < 60) { const a = r() * TAU, f = Math.sqrt(r()) * .88, x = Math.cos(a) * TZ.rx * f, y = Math.sin(a) * TZ.ry * f; if (Math.hypot(x - TZ.kern[0], y - TZ.kern[1]) < TZ.kern[2] + .05) continue; t.push([x, y]); }
  return { pflanze: p, tier: t }; })();
const GRAN = (() => { const r = L.zufall(5); return Array.from({ length: 60 }, () => ({ u: r(), f: .75 + r() * .3, s: .6 + r() * .8, a: r() * TAU })); })();

// Zeichnet eine ganze Zelle in Zellkoordinaten; o.lm = Ansicht Lichtmikroskop (nur lichtmikroskopisch sichtbare Strukturen)
function zelleMalen(c, typ, o) {
  const t = o.zeit, fl = o.fluss, px = o.px, zg = o.zeige, hl = o.hl, lm = !!o.lm;
  const hi = (id, regel) => { if (!hl(id)) return; c.save(); glueh(c, ZTM[id].farbe, px); c.fillStyle = rgba(ZTM[id].farbe, .4); c.fill(regel || 'nonzero'); c.strokeStyle = ZTM[id].farbe; c.lineWidth = 2.5 * px; c.stroke(); c.restore(); };
  const ribos = () => { c.fillStyle = hl('ribo') ? ZTM.ribo.farbe : '#1e3a8a'; for (const p of RIBO[typ]) { c.beginPath(); c.arc(p[0], p[1], (hl('ribo') ? .011 : .0065), 0, TAU); c.fill(); } };
  const membran = pfad => { pfad(); if (lm) { c.strokeStyle = 'rgba(92,70,32,.9)'; c.lineWidth = 1.3 * px; c.stroke(); } else { c.strokeStyle = '#6f5420'; c.lineWidth = 3.2 * px; c.stroke(); c.strokeStyle = '#f5e9c8'; c.lineWidth = 1.1 * px; c.stroke(); } /* EM: Doppelschicht als zwei feine dunkle Linien */
    if (hl('membran')) { glueh(c, ZTM.membran.farbe, px, 1.4); c.strokeStyle = ZTM.membran.farbe; c.lineWidth = 3 * px; c.stroke(); } };
  c.save(); c.lineJoin = 'round';
  if (typ === 'pflanze') { const D = PF.wd;
    if (!zg('wand') && !zg('membran')) { c.setLineDash([8 * px, 6 * px]); c.strokeStyle = 'rgba(148,163,184,.9)'; c.lineWidth = 2 * px; c.beginPath(); rrIn(c, 0); c.stroke(); c.setLineDash([]); }
    if (zg('wand')) {
      // Nachbarzellen: deren Wandbelag mit Chloroplasten, nach außen ausgeblendet – die Wand wird von zwei Zellen gemeinsam gebildet
      { const B = .17, n = 14, ex = PF.hx + 2 * D, ey = PF.hy + 2 * D, ring = k => { c.beginPath(); c.rect(-ex - k, -ey - k, 2 * (ex + k), 2 * (ey + k)); };
        c.save(); ring(B); rrIn(c, -2 * D); c.clip('evenodd');
        for (let k = 0; k < n; k++) { ring(B * (k + 1) / n); if (k) c.rect(-ex - B * k / n, -ey - B * k / n, 2 * (ex + B * k / n), 2 * (ey + B * k / n)); else rrIn(c, -2 * D); c.fillStyle = `rgba(222,233,226,${(.5 * (1 - k / n)).toFixed(3)})`; c.fill('evenodd'); }
        c.globalAlpha = .38; for (let i = 0; i < 24; i++) { const p = rrPkt(i / 24 + .02 * Math.sin(i * 5.1), -2 * D - .05); chloroMalen(c, p[0], p[1], p[2], CH.l, CH.w, px, false, true); }
        c.globalAlpha = 1; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const gx = c.createLinearGradient(sx * ex, 0, sx * (ex + B), 0), gy = c.createLinearGradient(0, sy * ey, 0, sy * (ey + B)); for (const gg of [gx, gy]) { gg.addColorStop(0, 'rgba(225,232,210,.9)'); gg.addColorStop(1, 'rgba(225,232,210,0)'); }
          c.fillStyle = gx; c.fillRect(Math.min(sx * ex, sx * (ex + B)), sy * (ey - D) - D, B, 2 * D); c.fillStyle = gy; c.fillRect(sx * (ex - D) - D, Math.min(sy * ey, sy * (ey + B)), 2 * D, B); } /* Wände zwischen den Nachbarzellen setzen sich an den Ecken fort */
        c.beginPath(); c.rect(-ex, -ey, 2 * ex, 2 * ey); rrIn(c, -2 * D); c.fillStyle = 'rgba(225,232,210,.95)'; c.fill('evenodd'); /* Zwickel an den Zellecken: hier stoßen die Wände mehrerer Zellen zusammen */
        c.restore(); }
      // Zellwand: zwei Primärwände aus Cellulose (farblos, leicht glänzend), dazwischen die Mittellamelle
      c.beginPath(); rrIn(c, -2 * D); rrIn(c, 0); const g = c.createLinearGradient(-PF.hx, -PF.hy, PF.hx * .4, PF.hy); g.addColorStop(0, '#f6f8ee'); g.addColorStop(1, '#dce4cc'); c.fillStyle = g; c.fill('evenodd');
      c.lineWidth = .6 * px; c.strokeStyle = 'rgba(130,145,105,.35)'; for (const q of [.3, .7, 1.3, 1.7]) { c.beginPath(); rrIn(c, -q * D); c.stroke(); } /* Lagen von Cellulosefibrillen */
      c.beginPath(); rrIn(c, -D); c.strokeStyle = lm ? 'rgba(150,130,80,.55)' : 'rgba(105,80,38,.85)'; c.lineWidth = (lm ? 1 : 1.5) * px; c.stroke(); /* Mittellamelle (Pektin) */
      for (let i = 0; i < 10; i++) { const [x, y, a] = rrPkt(i / 10 + .045, -D); c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, .034, D * .97, 0, 0, TAU); c.fillStyle = 'rgba(238,244,240,.96)'; c.fill(); /* Tüpfel: dünne Stelle der Wand */
        c.strokeStyle = lm ? 'rgba(150,130,80,.45)' : 'rgba(105,80,38,.7)'; c.lineWidth = .9 * px; c.beginPath(); c.moveTo(-.034, 0); c.lineTo(.034, 0); c.stroke(); /* Schließhaut */
        if (!lm) { c.strokeStyle = 'rgba(70,95,80,.85)'; c.lineWidth = .8 * px; c.beginPath(); for (const q of [-.02, 0, .02]) { c.moveTo(q, -D); c.lineTo(q, D); } c.stroke(); } /* Plasmodesmen: Plasmabrücken zur Nachbarzelle */
        c.restore(); }
      c.lineWidth = .9 * px; c.strokeStyle = 'rgba(105,120,88,.75)'; c.beginPath(); rrIn(c, -2 * D); c.stroke(); c.beginPath(); rrIn(c, 0); c.stroke();
      c.beginPath(); rrIn(c, -2 * D); rrIn(c, 0); hi('wand', 'evenodd'); }
    // Zellplasma als Wandbelag
    c.beginPath(); rrIn(c, 0);
    if (zg('plasma')) { const g = c.createRadialGradient(0, 0, .2, 0, 0, 1.4); g.addColorStop(0, '#e4ede6'); g.addColorStop(1, '#d2dfd6'); c.fillStyle = g; c.fill(); hi('plasma');
      c.fillStyle = 'rgba(60,90,80,.35)'; for (const k of GRAN) { const p = rrPkt(k.u + fl * .01 * k.s, .008 + (k.f - .75) / .3 * .036); c.beginPath(); c.arc(p[0], p[1], .006, 0, TAU); c.fill(); } }
    else { c.fillStyle = 'rgba(148,163,184,.08)'; c.fill(); }
    if (zg('vakuole')) { const P = vakPunkte(fl, !lm); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      const g = c.createRadialGradient(-.2, -.25, .05, .1, .05, 1.3); g.addColorStop(0, 'rgba(252,250,255,.98)'); g.addColorStop(1, 'rgba(238,232,250,.96)'); c.fillStyle = g; c.fill(); rundZ(c, .05, '109,74,170', .16, 5);
      c.strokeStyle = 'rgba(109,74,170,.85)'; c.lineWidth = 1.3 * px; c.stroke(); hi('vakuole'); /* Tonoplast: feine Membran um den Zellsaftraum */
      fleckZ(c, -.3, -.3, .5, .07, '255,255,255', .5, -.15); }
    if (zg('ribo')) ribos();
    if (zg('er')) erMalen(c, PF.kern[0], PF.kern[1], [.185, .202], -1.2, 1.2, px, hl('er'), zg('ribo'), .013);
    if (zg('mito')) for (const p of mitoPos('pflanze', fl, t)) mitoMalen(c, p[0], p[1], p[2], MI.pflanze[0], MI.pflanze[1], px, hl('mito'), lm);
    if (zg('chloro')) for (const p of chloroPos(fl)) chloroMalen(c, p[0], p[1], p[2], CH.l, CH.w, px, hl('chloro'), lm);
    if (zg('golgi')) golgiMalen(c, GO.pflanze[0], GO.pflanze[1], GO.pflanze[2], .045, px, hl('golgi'), t);
    if (zg('kern')) kernMalen(c, PF.kern[0], PF.kern[1], PF.kern[2], px, hl('kern'), lm);
    if (zg('membran')) membran(() => { c.beginPath(); rrIn(c, .003); });
  } else {
    if (!zg('membran')) { tierPfad(c, t); c.setLineDash([8 * px, 6 * px]); c.strokeStyle = 'rgba(148,163,184,.9)'; c.lineWidth = 2 * px; c.stroke(); c.setLineDash([]); }
    if (zg('plasma') || zg('membran')) { c.save(); c.translate(.025, .04); tierPfad(c, t); c.fillStyle = 'rgba(60,30,20,.12)'; c.fill(); c.translate(.015, .02); tierPfad(c, t); c.fillStyle = 'rgba(60,30,20,.07)'; c.fill(); c.restore(); } /* Schlagschatten */
    tierPfad(c, t);
    if (zg('plasma')) { const g = c.createRadialGradient(-.3, -.25, .1, 0, 0, 1.15); g.addColorStop(0, '#fbf6f2'); g.addColorStop(1, '#efdcd2'); c.fillStyle = g; c.fill(); hi('plasma'); rundZ(c, .1, '150,80,60', .26, 8); fleckZ(c, -.42, -.42, .5, .16, '255,255,255', .4, -.3);
      c.fillStyle = 'rgba(120,70,55,.3)'; for (const k of GRAN) { const a = k.a + Math.sin(t * .2 * k.s + k.u * 9) * .3 + fl * .004 * k.s, f = k.f * .86; c.beginPath(); c.arc(Math.cos(a) * TZ.rx * f, Math.sin(a) * TZ.ry * f, .007, 0, TAU); c.fill(); } }
    else { c.fillStyle = 'rgba(148,163,184,.08)'; c.fill(); }
    if (zg('ribo')) ribos();
    if (zg('er')) { erMalen(c, TZ.kern[0], TZ.kern[1], [.33, .37, .41], .3, 3.5, px, hl('er'), zg('ribo'), .026); erMalen(c, TZ.kern[0], TZ.kern[1], [.33, .37], -2.3, -1.0, px, hl('er'), zg('ribo'), .026); }
    if (zg('golgi')) golgiMalen(c, GO.tier[0], GO.tier[1], GO.tier[2], .06, px, hl('golgi'), t);
    if (zg('mito')) for (const p of mitoPos('tier', fl, t)) mitoMalen(c, p[0], p[1], p[2], MI.tier[0], MI.tier[1], px, hl('mito'), lm);
    if (zg('kern')) kernMalen(c, TZ.kern[0], TZ.kern[1], TZ.kern[2], px, hl('kern'), lm);
    if (zg('membran')) membran(() => tierPfad(c, t));
  }
  c.restore();
}
// kleines Symbol für den Baukasten (Mitte x,y, Radius r); lm = Darstellung wie im Lichtmikroskop
function zIcon(c, id, x, y, r, t, lm) {
  c.save(); c.translate(x, y); c.scale(r, r); const px = 1 / r;
  const bg = c.createRadialGradient(-.3, -.3, .1, 0, 0, 1.1); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#dbe4ee'); c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(100,116,139,.6)'; c.lineWidth = px; c.stroke();
  c.save(); c.beginPath(); c.arc(0, 0, .98, 0, TAU); c.clip();
  if (id === 'kern') kernMalen(c, 0, 0, .62, px, false, lm);
  else if (id === 'mito') { if (lm) [[-.35, -.25, .5], [.3, -.1, -.4], [-.05, .35, .2]].forEach(([a, b, w]) => mitoMalen(c, a, b, w, .34, .16, px, false, true)); else mitoMalen(c, 0, 0, -.4, 1.5, .62, px, false); }
  else if (id === 'chloro') chloroMalen(c, 0, 0, .35, 1.5, .62, px, false, lm);
  else if (id === 'er') erMalen(c, -.75, .55, [.55, .85, 1.15], -1.6, .1, px * 2.5, false, true);
  else if (id === 'vakuole') { glatt(c, [[-.6, -.2], [-.2, -.6], [.5, -.45], [.65, .2], [.2, .6], [-.5, .45]]); const g = c.createRadialGradient(-.2, -.2, .05, 0, 0, .8); g.addColorStop(0, '#fcfaff'); g.addColorStop(1, '#e6dcf7'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6d4aaa'; c.lineWidth = 1.2 * px; c.stroke(); }
  else if (id === 'membran') { c.beginPath(); c.ellipse(0, 0, .72, .58, 0, 0, TAU); if (lm) { c.strokeStyle = '#5c4620'; c.lineWidth = 1.6 * px; c.stroke(); } else { c.strokeStyle = '#6f5420'; c.lineWidth = 4 * px; c.stroke(); c.strokeStyle = '#f5e9c8'; c.lineWidth = 1.4 * px; c.stroke(); } }
  else if (id === 'wand') { c.save(); c.rotate(-.35); const d = .16; c.fillStyle = 'rgba(226,236,229,.9)'; c.fillRect(-1.2, -1.2, 2.4, 1.2 - d); c.fillRect(-1.2, d, 2.4, 1.2); /* angrenzende Zellen */
    const g = c.createLinearGradient(0, -d, 0, d); g.addColorStop(0, '#f6f8ee'); g.addColorStop(1, '#d9e2c8'); c.fillStyle = g; c.fillRect(-1, -d, 2, 2 * d); c.strokeStyle = 'rgba(105,120,88,.8)'; c.lineWidth = px; c.strokeRect(-1.1, -d, 2.2, 2 * d);
    c.strokeStyle = 'rgba(105,80,38,.85)'; c.lineWidth = 1.4 * px; c.beginPath(); c.moveTo(-1, 0); c.lineTo(1, 0); c.stroke(); c.fillStyle = 'rgba(238,244,240,1)'; c.beginPath(); c.ellipse(.25, 0, .2, d * .95, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(.05, 0); c.lineTo(.45, 0); c.stroke(); c.restore(); }
  else if (id === 'plasma') { glatt(c, [[-.7, -.1], [-.3, -.6], [.4, -.55], [.7, 0], [.35, .6], [-.4, .55]]); const g = c.createRadialGradient(0, 0, .1, 0, 0, .8); g.addColorStop(0, '#f1f6f2'); g.addColorStop(1, '#bfd6cb'); c.fillStyle = g; c.fill(); c.fillStyle = 'rgba(40,80,70,.5)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4 + t * .3) * .4 * ((i % 3) / 3 + .4), Math.sin(i * 2.4 + t * .3) * .35 * ((i % 3) / 3 + .4), .04, 0, TAU); c.fill(); } }
  else if (id === 'golgi') golgiMalen(c, -.3, 0, 0, .4, px * 1.5, false, t);
  else if (id === 'ribo') { c.fillStyle = '#1e3a8a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i * 2.2) * .45 * (i % 2 ? .5 : 1), Math.sin(i * 2.2) * .45 * (i % 2 ? .5 : 1), .09, 0, TAU); c.fill(); } }
  c.restore(); c.restore();
}


L.versuch({ id: 'zellbaukasten', fach: 'biologie', bereich: 'Zelle', icon: '🧫', titel: 'Zellbaukasten: Tier- und Pflanzenzelle', jg: '5–7',
  kurz: 'Baue eine Tier- und eine Pflanzenzelle aus ihren Bestandteilen. Danach erkunden: Plasmaströmung, Chloroplasten, Zellkern & Co. farbig markieren und antippen.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Animal_cell_structure_de.svg.png', 'Tierzelle'], ['Pflanzenzelle-beschriftet.svg.png', 'Pflanzenzelle'], ['Animal_cell_structure_no_text.svg.png', 'Tierzelle (ohne Beschriftung)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let modus = 'bauen', typ = 'tier', zeit = 0, fluss = 0, stroemung = true, namen = false, gewaehlt = null, gewT = 0, fehler = 0, zieh = null, wackel = null, beobachtet = 0, stufe = 'lm';
    const platziert = { tier: new Set(), pflanze: new Set() }, an = new Set(), gesehen = new Set(), gemeldet = { tier: false, pflanze: false };
    const reihenfolgeAlle = ['kern', 'chloro', 'membran', 'vakuole', 'mito', 'golgi', 'wand', 'er', 'plasma', 'ribo'];
    let reihenfolge = reihenfolgeAlle.filter(id => zSicht(ZTM[id], stufe));
    const fertig = t => zPflicht(t, stufe).every(id => platziert[t].has(id));
    const stufeSetzen = st => { stufe = st; reihenfolge = reihenfolgeAlle.filter(id => zSicht(ZTM[id], stufe)); for (const k of ['tier', 'pflanze']) { for (const id of [...platziert[k]]) if (!zSicht(ZTM[id], stufe)) platziert[k].delete(id); gemeldet[k] = fertig(k); } gewaehlt = null; };
    const bauTyp = () => typ === 'beide' ? 'tier' : typ;
    const lay = () => { const W = C.w, H = C.h;
      if (modus === 'bauen') { const quer = W >= H * 1.05, tray = quer ? { x: W * .7, y: 44, w: W * .3 - 10, h: H - 54 } : { x: 10, y: H * .64 + 30, w: W - 20, h: H * .36 - 40 }, area = quer ? { x: 0, y: 0, w: W * .7, h: H } : { x: 0, y: 0, w: W, h: H * .64 };
        const s = Math.max(10, Math.min(area.w * .9 / 2.7, (area.h - 60) * .95 / 1.8)); return { quer, tray, zellen: [{ typ: bauTyp(), cx: area.x + area.w / 2, cy: area.y + 50 + (area.h - 50) / 2, s }] }; }
      if (typ === 'beide') { const s = Math.max(10, Math.min(W * .54 / 2.7, H * .72 / 1.8)); return { zellen: [{ typ: 'tier', cx: W * .2, cy: H * .52, s: s * UM.tier / UM.pflanze }, { typ: 'pflanze', cx: W * .67, cy: H * .52, s }] }; } /* gleicher Maßstab: Tierzelle kleiner */
      const s = Math.max(10, Math.min(W * .54 / 2.7, H * .84 / 1.8)); return { zellen: [{ typ, cx: W / 2, cy: H / 2, s }] }; };
    const tokens = () => { const Ly = lay(); if (!Ly.tray) return []; const T = Ly.tray, n = reihenfolge.length, cols = Ly.quer ? (T.h / n >= 54 ? 1 : 2) : 3, rows = Math.ceil(n / cols), cw = T.w / cols, ch = Math.min(76, T.h / rows);
      return reihenfolge.map((id, i) => ({ id, x: T.x + (i % cols) * cw + 4, y: T.y + Math.floor(i / cols) * ch + 4, w: cw - 8, h: ch - 8 })); };
    const treffer = (typ_, X, Y) => {
      if (typ_ === 'pflanze') {
        if (Math.abs(X) > PF.hx + .08 || Math.abs(Y) > PF.hy + .08) return null;
        if (!(Math.abs(X) < PF.hx && Math.abs(Y) < PF.hy)) return 'wand';
        if (Math.abs(X) > PF.hx - .022 || Math.abs(Y) > PF.hy - .022) return 'membran';
        const [kx, ky, kr] = PF.kern; if (Math.hypot(X - kx, Y - ky) < kr + .02) return 'kern';
        if (Math.hypot(X - GO.pflanze[0], Y - GO.pflanze[1]) < .08) return 'golgi';
        for (const p of chloroPos(fluss)) if (Math.hypot(X - p[0], Y - p[1]) < .09) return 'chloro';
        for (const p of mitoPos('pflanze', fluss, zeit)) if (Math.hypot(X - p[0], Y - p[1]) < .045) return 'mito';
        const d = Math.hypot(X - kx, Y - ky), a = Math.atan2(Y - ky, X - kx); if (d < kr + .075 && a > -1.3 && a < 1.3) return 'er';
        if (imPoly(vakPunkte(fluss, stufe === 'em'), X, Y)) return 'vakuole';
        for (const p of RIBO.pflanze) if (Math.hypot(X - p[0], Y - p[1]) < .03) return 'ribo';
        return 'plasma'; }
      const th = Math.atan2(Y / TZ.ry, X / TZ.rx), rho = Math.hypot(X / TZ.rx, Y / TZ.ry) / tierR(th, zeit);
      if (rho > 1.08) return null; if (rho > .93) return 'membran';
      const [kx, ky, kr] = TZ.kern; if (Math.hypot(X - kx, Y - ky) < kr + .02) return 'kern';
      if (Math.hypot(X - GO.tier[0], Y - GO.tier[1]) < .1) return 'golgi';
      for (const p of mitoPos('tier', fluss, zeit)) if (Math.hypot(X - p[0], Y - p[1]) < .055) return 'mito';
      const d = Math.hypot(X - kx, Y - ky), a = Math.atan2(Y - ky, X - kx); if (d < kr + .16 && ((a > .25 && a < 3.55) || (a > -2.35 && a < -.95))) return 'er';
      for (const p of RIBO.tier) if (Math.hypot(X - p[0], Y - p[1]) < .03) return 'ribo';
      return 'plasma'; };
    const ablegen = id => { const bt = bauTyp(), t = ZTM[id];
      if (platziert[bt].has(id)) { L.toast(`${t.name}: schon eingebaut.`); return 'doppelt'; }
      if (t[bt]) { platziert[bt].add(id); gewaehlt = t; gewT = 0; L.toast(`✔ Richtig: ${t.name} gehört in die ${ZTYP[bt]}.`);
        if (fertig(bt) && !gemeldet[bt]) { gemeldet[bt] = true; setTimeout(() => L.toast(`🎉 Die ${ZTYP[bt]} ist vollständig!` + (stufe === 'lm' ? (platziert[bt].has('mito') ? '' : ' (Mitochondrien kannst du noch ergänzen.)') : platziert[bt].has('ribo') ? '' : ' (Ribosomen kannst du noch ergänzen.)'), 3500), 1200); }
        v.aktualisiere(); return 'ok'; }
      fehler++; wackel = { id, t: .6 }; L.toast(`✖ ${t.name} gibt es in der ${ZTYP[bt]} nicht.` + (id === 'vakuole' ? ' Tierzellen haben höchstens winzige Bläschen.' : '')); v.aktualisiere(); return 'falsch'; };
    v.zeiger(C.cv, {
      down: p => { if (modus === 'bauen') for (const k of tokens()) if (p.x > k.x && p.x < k.x + k.w && p.y > k.y && p.y < k.y + k.h) { if (!platziert[bauTyp()].has(k.id)) zieh = { id: k.id, x: p.x, y: p.y, x0: p.x, y0: p.y }; else L.toast(ZTM[k.id].name + ' ist schon eingebaut.'); return; }
        for (const Z of lay().zellen) { const X = (p.x - Z.cx) / Z.s, Y = (p.y - Z.cy) / Z.s, id0 = treffer(Z.typ, X, Y), id = id0 && !zSicht(ZTM[id0], stufe) ? 'plasma' : id0; if (!id) continue;
          if (modus === 'bauen' && !platziert[Z.typ].has(id)) { L.toast('Hier ist noch nichts eingebaut – ziehe Bausteine aus dem Kasten.'); return; }
          gewaehlt = ZTM[id]; gewT = 0; gesehen.add(id); v.aktualisiere(); return; }
        gewaehlt = null; },
      move: p => { if (zieh) { zieh.x = p.x; zieh.y = p.y; } },
      up: p => { if (!zieh) return; const z = zieh; zieh = null;
        if (Math.hypot(p.x - z.x0, p.y - z.y0) < 10) { L.toast('Ziehe den Baustein in die Zelle.'); return; }
        const Z = lay().zellen[0], X = (p.x - Z.cx) / Z.s, Y = (p.y - Z.cy) / Z.s; if (Math.abs(X) < 1.5 && Math.abs(Y) < 1.05) ablegen(z.id); else L.toast('Daneben – lass den Baustein in der Zelle los.'); } });
    v.loop(dt => { zeit += dt; gewT += dt; if (stroemung) fluss += dt; if (wackel) { wackel.t -= dt; if (wackel.t <= 0) wackel = null; }
      if (modus === 'erkunden' && stroemung && typ !== 'tier' && an.has('chloro')) beobachtet += dt;
      const W = C.w, H = C.h, Ly = lay(); c.clearRect(0, 0, W, H);
      hgMikro(c, W, H, ['#f8fbff', '#d6e2ee'], ['#1e293b', '#0b1220']);
      for (const Z of Ly.zellen) { const bau = modus === 'bauen';
        const zeige = id => bau ? platziert[Z.typ].has(id) : !!ZTM[id][Z.typ] && zSicht(ZTM[id], stufe);
        const hlF = id => an.has(id) || (gewaehlt && gewaehlt.id === id && (!bau || gewT < 2.5));
        c.save(); c.translate(Z.cx, Z.cy); c.scale(Z.s, Z.s); zelleMalen(c, Z.typ, { zeit, fluss, px: 1 / Z.s, zeige, hl: hlF, lm: stufe === 'lm' }); c.restore();
        // Beschriftungen
        if (!bau) { const anker = [];
          const nah = (A, x, y) => A.reduce((b, q) => Math.hypot(q[0] - x, q[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? q : b);
          const pkt = id => { if (id === 'golgi') return GO[Z.typ]; if (id === 'ribo') return Z.typ === 'pflanze' ? nah(RIBO.pflanze, .9, .75) : RIBO[Z.typ].reduce((b, q) => (q[1] < b[1] ? q : b)); if (id === 'plasma' && Z.typ === 'tier') return [.62, .38]; if (Z.typ === 'pflanze') { switch (id) { case 'kern': return [PF.kern[0], PF.kern[1] - .06]; case 'wand': return [PF.hx + PF.wd, -.45]; case 'membran': return [PF.hx - .003, .35]; case 'plasma': return [-PF.hx + .02, .16]; case 'vakuole': return [.35, .05]; case 'er': return [PF.kern[0] + Math.cos(.5) * .208, PF.kern[1] + Math.sin(.5) * .208]; case 'mito': return nah(mitoPos('pflanze', fluss, zeit), PF.hx, -.2); case 'chloro': return chloroPos(fluss)[12]; case 'ribo': return RIBO.pflanze[0]; } }
            switch (id) { case 'kern': return [TZ.kern[0], TZ.kern[1] - .1]; case 'membran': { const r = tierR(-.5, zeit); return [Math.cos(-.5) * TZ.rx * r, Math.sin(-.5) * TZ.ry * r]; } case 'plasma': return [.55, -.35]; case 'er': return [TZ.kern[0] + Math.cos(2) * .4, TZ.kern[1] + Math.sin(2) * .4]; case 'mito': return mitoPos('tier', fluss, zeit)[0]; case 'ribo': return RIBO.tier[0]; } return [0, 0]; };
          for (const t of ZT) if (t[Z.typ] && zSicht(t, stufe) && (namen || an.has(t.id))) { const q = pkt(t.id); anker.push({ x: Z.cx + q[0] * Z.s, y: Z.cy + q[1] * Z.s, text: t.kurz || t.name, farbe: t.farbe }); }
          if (Ly.zellen.length === 1) beschriften(c, anker, Z.cx, Z.cx - 1.36 * Z.s - 12, Z.cx + 1.36 * Z.s + 12, 30, H - 30);
          else for (const a of anker) { c.strokeStyle = a.farbe; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 4, 0, TAU); c.stroke(); c.save(); c.font = '600 14px ' + SCHRIFT; const w = c.measureText(a.text).width + 16; c.restore(); pille(c, L.clamp(a.x - w / 2, 4, W - w - 4), a.y - 20, a.text, a.farbe); }
          c.fillStyle = M.farbe('text'); c.font = '700 20px ' + SCHRIFT; c.textAlign = 'center'; c.fillText(ZTYP[Z.typ], Z.cx, Z.cy - 1.0 * Ly.zellen[Ly.zellen.length - 1].s - 10);
          { const bl = 10 / UM[Z.typ] * Z.s, bx = Z.cx + (Z.typ === 'pflanze' ? PF.hx + .05 : .95) * Z.s - bl, by = Z.cy + (Z.typ === 'pflanze' ? PF.hy + .17 : .98) * Z.s; c.fillStyle = M.farbe('text'); c.fillRect(bx, by, bl, 4); c.fillRect(bx, by - 4, 1.5, 12); c.fillRect(bx + bl - 1.5, by - 4, 1.5, 12); c.font = '600 13px ' + SCHRIFT; c.textAlign = 'right'; c.fillText('10 µm', bx - 6, by + 6); /* Maßstab */
            if (stufe === 'em' && Z === Ly.zellen[Ly.zellen.length - 1]) { c.font = '12px ' + SCHRIFT; c.fillStyle = M.farbe('muted'); c.textAlign = 'right'; c.fillText('Ribosomen vergrößert gezeichnet', Z.cx + (Z.typ === 'pflanze' ? PF.hx + .05 : .95) * Z.s, by + 24); } }
        } else { const bt = Z.typ, n = zPflicht(bt, stufe).filter(id => platziert[bt].has(id)).length, m = zPflicht(bt, stufe).length;
          c.fillStyle = M.farbe('text'); c.font = '700 20px ' + SCHRIFT; c.textAlign = 'center'; c.fillText(`${ZTYP[bt]} bauen: ${n} von ${m} Bestandteilen` + (fertig(bt) ? '  ✔ vollständig!' : ''), Z.cx, 32); }
      }
      if (modus === 'bauen') { const T = Ly.tray, d = L.dunkel();
        M.karte(c, T.x - 4, T.y - 36, T.w + 8, T.h + 40, { streifen: false }); M.text(c, '🧰 Bausteine – in die Zelle ziehen', T.x + 6, T.y - 12, { stufe: 'titel' }); void d; /* Vorratsleiste als Karte, Kacheln surface2 (Leitfaden 8) */
        for (const k of tokens()) { const drin = platziert[bauTyp()].has(k.id), dx = wackel && wackel.id === k.id ? Math.sin(wackel.t * 40) * 6 : 0; c.save(); c.globalAlpha = drin ? .38 : (zieh && zieh.id === k.id ? .4 : 1); c.translate(dx, 0);
          c.fillStyle = M.farbe('surface2'); L.rr(c, k.x, k.y, k.w, k.h, 10); c.fill(); c.strokeStyle = wackel && wackel.id === k.id ? M.fach('warn') : M.farbe('line'); c.lineWidth = wackel && wackel.id === k.id ? 2 : 1; c.stroke();
          const r = Math.min(k.h * .38, 26); zIcon(c, k.id, k.x + 8 + r, k.y + k.h / 2, r, zeit, stufe === 'lm');
          const txt = (ZTM[k.id].kurz || ZTM[k.id].name) + (zOpt(ZTM[k.id], stufe) ? ' (freiwillig)' : '') + (drin ? ' ✔' : ''); let fs = Math.min(16, k.h * .3); c.font = `600 ${fs}px ${SCHRIFT}`; while (fs > 12 && c.measureText(txt).width > k.w - 2 * r - 22) { fs--; c.font = `600 ${fs}px ${SCHRIFT}`; }
          c.fillStyle = M.farbe('text'); c.textAlign = 'left'; c.fillText(txt, k.x + 2 * r + 16, k.y + k.h / 2 + fs * .35); c.restore(); }
        if (zieh) { zIcon(c, zieh.id, zieh.x, zieh.y, 34, zeit, stufe === 'lm'); pille(c, zieh.x + 38, zieh.y, ZTM[zieh.id].kurz || ZTM[zieh.id].name, ZTM[zieh.id].farbe); } }
      if (gewaehlt && (modus === 'erkunden' || gewT < 6)) infoTafel(c, W, H, gewaehlt.name, gewaehlt.farbe, gewaehlt.info + (modus === 'erkunden' ? '  Vorkommen: ' + (gewaehlt.tier && gewaehlt.pflanze ? 'Tier- und Pflanzenzelle.' : 'nur Pflanzenzelle.') : ''));
    });
    const liste = teilListe(ZT, an, gesehen, t => { gewaehlt = t; gewT = 0; gesehen.add(t.id); an.add(t.id); liste.neu(); v.aktualisiere(); }, t => zSicht(t, stufe) && (typ === 'beide' ? true : t[typ]));
    const listeBox = h('div', {}, v.titel('Bestandteile (Kästchen = markieren, Name = Info)'), liste), bauHinweis = v.text('Ziehe die Bausteine aus dem Kasten in die leere Zelle. Nicht jeder Baustein gehört in jede Zelle!');
    const ansicht = () => { listeBox.style.display = modus === 'erkunden' ? '' : 'none'; bauHinweis.style.display = modus === 'bauen' ? '' : 'none'; liste.neu(); };
    const modusWahl = v.wahl([['bauen', '🧩 Bauen'], ['erkunden', '🔍 Erkunden']], modus, w => { modus = w; if (modus === 'bauen' && typ === 'beide') { typ = 'tier'; typWahl.setze('tier'); } gewaehlt = null; ansicht(); });
    const typWahl = v.wahl([['tier', '🐾 Tierzelle'], ['pflanze', '🌿 Pflanzenzelle'], ['beide', '⇆ beide']], typ, w => { if (w === 'beide' && modus === 'bauen') { modus = 'erkunden'; modusWahl.setze('erkunden'); } typ = w; gewaehlt = null; ansicht(); });
    const stufeWahl = v.wahl([['lm', '🔬 Lichtmikroskop'], ['em', '⚡ Elektronenmikroskop']], stufe, w => { stufeSetzen(w); liste.neu(); L.toast(w === 'lm' ? 'Lichtmikroskop: nur das, was du im Mikroskop der Schule sehen kannst – ohne Feinbau der Organellen.' : 'Elektronenmikroskop: dazu ER, Golgi-Apparat, Ribosomen und der Feinbau von Kern, Mitochondrien und Chloroplasten.'); });
    v.regler.append(v.titel('Modus'), modusWahl, v.titel('Zelle'), typWahl, v.titel('Genauigkeit'), stufeWahl, bauHinweis,
      h('div', { class: 'reihe' }, v.knopf('✔ Lösung zeigen', () => { const bt = bauTyp(); ZT.forEach(t => { if (t[bt] && zSicht(t, stufe)) platziert[bt].add(t.id); }); gemeldet[bt] = true; L.toast(`Lösung: So ist die ${ZTYP[bt]} aufgebaut.`); }), v.knopf('🗑 Zelle leeren', () => { platziert[bauTyp()].clear(); gemeldet[bauTyp()] = false; gewaehlt = null; })),
      h('div', { class: 'reihe' }, v.knopf('🌊 Plasmaströmung an/aus', () => { stroemung = !stroemung; L.toast(stroemung ? 'Plasmaströmung an' : 'Plasmaströmung angehalten'); }), v.knopf('🏷 Alle Namen an/aus', () => { namen = !namen; })),
      h('div', { class: 'reihe' }, v.knopf('Alle markieren', () => { ZT.forEach(t => { an.add(t.id); gesehen.add(t.id); }); liste.neu(); }), v.knopf('Keine markieren', () => { an.clear(); liste.neu(); })), listeBox);
    ansicht();
    v.schritte([
      { text: '<b>Baue eine Tierzelle:</b> Ziehe die passenden Bausteine aus dem Kasten in die leere Zelle. Achtung: Nicht alle Bausteine gehören hinein!', ziel: 'Baue die Tierzelle vollständig.', tipp: 'Denke an deine eigene Haut: Ist sie hart wie Holz? Ist sie grün?', pruef: () => fertig('tier') },
      { text: 'Wähle <b>🌿 Pflanzenzelle</b> und baue sie. Welche Bausteine kommen zur Tierzelle dazu?', ziel: 'Baue die Pflanzenzelle vollständig.', pruef: () => fertig('pflanze') },
      { text: 'Schalte auf <b>🔍 Erkunden</b> und wähle <b>⇆ beide</b>. Tippe die drei Bestandteile an, die nur die Pflanzenzelle hat.', pruef: () => modus === 'erkunden' && ['wand', 'chloro', 'vakuole'].every(k => gesehen.has(k)) },
      { text: 'Markiere die <b>Chloroplasten</b> farbig und beobachte die <b>Plasmaströmung</b> in der Pflanzenzelle. Was wird vom Zellplasma mitgenommen?', ziel: 'Chloroplasten markieren und einige Sekunden beobachten.', pruef: () => beobachtet > 5 },
      { text: 'Begründe mit der 📊 Auswertung: Warum braucht nur die Pflanzenzelle Chloroplasten und eine feste Zellwand?' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Bestandteil', 'Tierzelle', 'Pflanzenzelle', 'Aufgabe'], ZT.filter(t => zSicht(t, stufe)).map(t => [t.name, t.tier ? '✔' : '–', t.pflanze ? '✔' : '–', t.aufg])),
      v.text(`Fehlversuche beim Bauen: ${fehler}. Gebaut: Tierzelle ${fertig('tier') ? '✔' : '…'}, Pflanzenzelle ${fertig('pflanze') ? '✔' : '…'}`),
      v.merke('Merke:', stufe === 'lm' ? 'Tier- und Pflanzenzellen haben eine Zellmembran, Zellplasma und einen Zellkern; in beiden gibt es Mitochondrien. Nur Pflanzenzellen haben zusätzlich eine Zellwand, eine große Vakuole und (in grünen Teilen) Chloroplasten. Pflanzen stellen ihre Nährstoffe durch Fotosynthese selbst her und brauchen die feste Wand, weil sie kein Skelett haben.'
        : 'Tier- und Pflanzenzellen haben Zellmembran, Zellplasma, Zellkern, Mitochondrien, ER, Golgi-Apparat und Ribosomen. Nur Pflanzenzellen haben zusätzlich eine Zellwand, eine große Vakuole und (in grünen Teilen) Chloroplasten. ER, Golgi-Apparat und Ribosomen sieht man erst im Elektronenmikroskop.')]);
    v.intern = { ZT, ablegen, vakAnteil: () => polyFlaeche(vakPunkte(fluss, stufe === 'em')) / (4 * PF.hx * PF.hy - (4 - Math.PI) * PF.r * PF.r), zustand: () => ({ modus, typ, stufe, tier: [...platziert.tier], pflanze: [...platziert.pflanze], fehler, fertigTier: fertig('tier'), fertigPflanze: fertig('pflanze') }),
      setze: o => { if (o.stufe) { stufeSetzen(o.stufe); stufeWahl.setze(o.stufe); } if (o.modus) { modus = o.modus; modusWahl.setze(modus); } if (o.typ) { typ = o.typ; typWahl.setze(typ); } if (o.alle) ZT.forEach(t => an.add(t.id)); if (o.namen != null) namen = o.namen; if (o.wahl) gewaehlt = ZTM[o.wahl] || null; ansicht(); } };
  }
});

// =====================================================================
// 2  Einzeller: Pantoffeltierchen (Paramecium), Länge ca. 0,25 mm
// Lokale Koordinaten: u entlang der Länge (−1 hinten … +1 vorn), v quer (+ = Bauchseite mit Mundfeld)
// =====================================================================
const PT = [
  { id: 'wimpern', name: 'Wimpern', farbe: '#0ea5e9', mensch: 'Beine und Muskeln (Fortbewegung)', info: 'Tausende feiner Härchen bedecken den ganzen Körper. Sie schlagen nacheinander in Wellen und treiben das Pantoffeltierchen voran. Schlagen sie umgekehrt, schwimmt es rückwärts.' },
  { id: 'membran', name: 'Zellmembran', farbe: '#f59e0b', mensch: 'Haut', info: 'begrenzt die Zelle. Darunter liegt eine feste, aber biegsame Schicht, die dem Tier seine Pantoffelform gibt.' },
  { id: 'plasma', name: 'Zellplasma', farbe: '#14b8a6', mensch: 'Blutkreislauf (Transport)', info: 'Darin liegen alle Zellbestandteile. Es strömt langsam im Kreis und trägt so die Nahrungsvakuolen durch die Zelle.' },
  { id: 'mundfeld', name: 'Mundfeld', farbe: '#22c55e', mensch: 'Mund', info: 'schräge Rinne an der Bauchseite. Die Wimpern dort strudeln Bakterien, Hefezellen und kleine Algen herein.' },
  { id: 'zellmund', name: 'Zellmund', farbe: '#15803d', mensch: 'Schlund und Speiseröhre', info: 'Am Ende des Mundfelds gelangt die Nahrung durch den Zellmund in den Zellschlund. Dort schnürt sich eine Nahrungsvakuole ab.' },
  { id: 'nahrung', name: 'Nahrungsvakuole', farbe: '#ea580c', mensch: 'Magen und Darm', info: 'Bläschen mit Nahrung. Es wandert mit dem Plasma durch die Zelle; die Nahrung wird verdaut und die Nährstoffe gehen ins Plasma über. Das Bläschen wird dabei kleiner.' },
  { id: 'zellafter', name: 'Zellafter', farbe: '#92400e', mensch: 'After', info: 'feste Stelle in der Zellhaut. Hier werden die unverdaulichen Reste aus der Nahrungsvakuole nach außen abgegeben.' },
  { id: 'pulsier', name: 'Pulsierende Vakuole', farbe: '#2563eb', mensch: 'Nieren und Harnblase', info: 'Zwei sternförmige Bläschen sammeln über Zuführkanäle überschüssiges Wasser und pumpen es regelmäßig nach außen. Ohne sie würde die Zelle im Süßwasser immer mehr Wasser aufnehmen und platzen.' },
  { id: 'grosskern', name: 'Großkern', farbe: '#9333ea', mensch: 'Gehirn (Steuerung)', info: 'steuert den Stoffwechsel und alle Lebensvorgänge der Zelle.' },
  { id: 'kleinkern', name: 'Kleinkern', farbe: '#db2777', mensch: 'Keimzellen (Fortpflanzung)', info: 'enthält das Erbgut für die Fortpflanzung. Er ist wichtig bei der Teilung und wenn zwei Pantoffeltierchen Erbgut austauschen.' }
];
const PTM = Object.fromEntries(PT.map(t => [t.id, t]));
const pHw = u => { const b = Math.sqrt(Math.max(0, 1 - u * u)); return .3 * Math.pow(b, u < 0 ? 1 : .72) * (u < 0 ? 1 - .1 * -u : 1); };
const pRinne = u => (u > -.08 && u < .56) ? .085 * Math.sin(Math.PI * (u + .08) / .64) : 0;
const pUnten = u => pHw(u) - pRinne(u);
const pKoerper = (c, k = 1) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const u = 1 - 2 * i / 60, y = -pHw(u) * k; if (i) c.lineTo(u * (k < 1 ? k + .06 : 1), y); else c.moveTo(u * (k < 1 ? k + .06 : 1), y); } for (let i = 0; i <= 60; i++) { const u = -1 + 2 * i / 60; c.lineTo(u * (k < 1 ? k + .06 : 1), pUnten(u) * k); } c.closePath(); };
const P_UM = (() => { const p = []; for (let i = 0; i <= 90; i++) { const u = 1 - 2 * i / 90; p.push([u, -pHw(u), false]); } for (let i = 1; i < 90; i++) { const u = -1 + 2 * i / 90; p.push([u, pUnten(u), u > -.08 && u < .56]); }
  let s = 0; return p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; let nx = ty / l, ny = -tx / l; if (nx * q[0] * .3 + ny * q[1] < 0) { nx = -nx; ny = -ny; } if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); return { x: q[0], y: q[1], nx, ny, s, mund: q[2] }; }); })();
const P_GK = [-.04, -.01, .19, .095], P_KK = [.15, -.075, .034], P_PV = [[.5, -.135], [-.5, -.13]], P_ZM = [-.02, .235], P_ZA = [-.64, pUnten(-.64) - .004];
const P_NVP = [[-.12, .12], [-.4, .11], [-.6, .02], [-.5, -.1], [-.15, -.15], [.25, -.14], [.55, -.06], [.62, .04], [.4, .1], [.1, .06], [-.2, .1], [-.45, .15], [-.62, .17]];
const P_GRAN = (() => { const r = L.zufall(31); const g = []; while (g.length < 70) { const u = r() * 1.8 - .9, v = (r() * 2 - 1) * .24; if (v > -pHw(u) * .8 && v < pUnten(u) * .8) g.push([u, v, r()]); } return g; })();
// Sandkorn im Durchlicht: kantiges, durchscheinendes Quarzkorn mit Bruchflächen
const sandkorn = (c, x, y, r, seed) => { const z = L.zufall(seed), n = 8 + Math.floor(z() * 3), P = Array.from({ length: n }, (_, i) => { const a = (i + z() * .5) / n * TAU, f = .72 + z() * .32; return [x + Math.cos(a) * r * f, y + Math.sin(a) * r * f * .9]; });
  const pfad = () => { c.beginPath(); const mp = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; c.moveTo(...mp(n - 1)); for (let i = 0; i < n; i++) { const q = mp(i), e = P[i]; c.lineTo(e[0] * .7 + mp(i - 1 + n)[0] * .3, e[1] * .7 + mp(i - 1 + n)[1] * .3); c.quadraticCurveTo(e[0], e[1], e[0] * .7 + q[0] * .3, e[1] * .7 + q[1] * .3); c.lineTo(q[0], q[1]); } c.closePath(); }; /* kantig, aber mit leicht gerundeten Ecken */
  c.save(); c.translate(r * .05, r * .13); pfad(); c.fillStyle = 'rgba(60,50,30,.2)'; c.fill(); c.restore(); c.save(); pfad(); const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, 'rgba(250,246,232,.88)'); g.addColorStop(.5, 'rgba(214,204,176,.82)'); g.addColorStop(1, 'rgba(150,135,100,.85)'); c.fillStyle = g; c.fill(); c.restore();
  c.save(); pfad(); c.clip(); const m = [x + r * (z() - .5) * .3, y + r * (z() - .5) * .3];
  [[0, 2, 'rgba(255,255,255,.22)'], [Math.floor(n / 2), Math.floor(n / 2) + 3, 'rgba(110,95,60,.16)']].forEach(([a, b, f]) => { c.beginPath(); c.moveTo(m[0], m[1]); for (let i = a; i <= b; i++) c.lineTo(P[i % n][0], P[i % n][1]); c.closePath(); c.fillStyle = f; c.fill(); });
  c.strokeStyle = 'rgba(90,75,45,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(P[0][0], P[0][1]); c.moveTo(m[0], m[1]); c.lineTo(P[Math.floor(n / 2) + 3][0], P[Math.floor(n / 2) + 3][1]); c.stroke();
  c.fillStyle = 'rgba(90,75,45,.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + (z() - .5) * r, y + (z() - .5) * r, 1 + z() * 1.5, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(P[n - 2][0] * .8 + x * .2, P[n - 2][1] * .8 + y * .2); c.lineTo(P[n - 1][0] * .8 + x * .2, P[n - 1][1] * .8 + y * .2); c.stroke(); c.restore();
  c.save(); pfad(); c.clip(); pfad(); c.strokeStyle = 'rgba(70,58,32,.32)'; c.lineWidth = r * .22; c.stroke(); c.strokeStyle = 'rgba(70,58,32,.25)'; c.lineWidth = r * .09; c.stroke(); c.restore(); /* dunkler Rand durch Lichtbrechung im Durchlicht */
  pfad(); c.strokeStyle = 'rgba(80,65,35,.75)'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke(); };

L.versuch({ id: 'pantoffeltier', fach: 'biologie', bereich: 'Zelle', icon: '🥿', titel: 'Einzeller: Das Pantoffeltierchen', jg: '5–7', stichworte: 'Tiere Einzeller Pantoffeltier Wimpern Mikroskop',
  kurz: 'Ein Lebewesen aus nur einer Zelle: schlagende Wimpern, Nahrungsvakuolen, pulsierende Vakuolen, Groß- und Kleinkern. Tippe es an – es weicht zurück, dreht sich und schwimmt weiter.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Paramecium-anatomy_diagram.svg.png', 'Pantoffeltierchen (nummeriert)'], ['Paramecium_diagram.svg.png', 'Pantoffeltierchen (englisch beschriftet)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'schwimmen', zeit = 0, gewaehlt = null, namen = false, reaktionen = 0, kontraktionen = 0, gebildet = 0, gefressen = 0, schwimmZeit = 0, nvTimer = 1, rueckNah = 0;
    const an = new Set(), gesehen = new Set();
    const P = { fx: .45, fy: .55, a: -.3, zustand: 'vor', tz: 0, dreh: 0, wander: 0 };
    const NV = [{ s: .55, r: .045, phase: 'wandern' }, { s: .25, r: .05, phase: 'wandern' }, { s: .8, r: .038, phase: 'wandern' }], AUS = [], RIP = [];
    const pvAlt = [0, 0];
    const HIND = [{ x: .16, y: .26, r: .07, s: 3 }, { x: .82, y: .72, r: .09, s: 7 }, { x: .64, y: .16, r: .05, s: 11 }, { x: .3, y: .84, r: .06, s: 13 }];
    const zr = L.zufall(99), FUT = Array.from({ length: 90 }, () => { const w = zr(); return { x: zr(), y: zr(), a: zr() * TAU, t: w < .62 ? 'b' : w < .9 ? 'h' : 'a', k: zr() < .35 }; });
    const geo = () => { const W = C.w, H = C.h; if (ansicht === 'nah') { const Lp = Math.min(W * .6, H * 1.5); return { W, H, Lp, k: Lp / 2, x: W * .5, y: H * .52, a: .03 * Math.sin(zeit * .6) }; }
      const Lp = Math.min(W, H) * .3; return { W, H, Lp, k: Lp / 2, x: P.fx * W, y: P.fy * H, a: P.a }; };
    const zuBild = (G, u, w) => [G.x + (Math.cos(G.a) * u - Math.sin(G.a) * w) * G.k, G.y + (Math.sin(G.a) * u + Math.cos(G.a) * w) * G.k];
    const zuLokal = (G, x, y) => { const dx = (x - G.x) / G.k, dy = (y - G.y) / G.k; return [Math.cos(G.a) * dx + Math.sin(G.a) * dy, -Math.sin(G.a) * dx + Math.cos(G.a) * dy]; };
    const rueck = () => P.zustand === 'zurueck' || rueckNah > 0;
    const reaktion = grund => { if (ansicht === 'nah') { if (rueckNah <= 0) { rueckNah = 1.2; reaktionen++; L.toast('Reiz! Die Wimpern schlagen kurz andersherum.'); } v.aktualisiere(); return; }
      if (P.zustand !== 'vor') return; P.zustand = 'zurueck'; P.tz = 0; P.dreh = (Math.random() < .5 ? -1 : 1) * (1.1 + Math.random() * 1.2); reaktionen++;
      if (grund) L.toast(grund); v.aktualisiere(); };
    const pvPhase = (i) => (zeit / 6 + (i ? .5 : 0)) % 1;
    const pvRadius = ph => ph < .82 ? .014 + .045 * ease(ph / .82) : .059 * (1 - ease((ph - .82) / .18)) + .01;
    const treffer = (u, w) => {
      if (Math.hypot(u - P_KK[0], w - P_KK[1]) < .05) return 'kleinkern';
      if (((u - P_GK[0]) / P_GK[2]) ** 2 + ((w - P_GK[1]) / P_GK[3]) ** 2 < 1) return 'grosskern';
      for (const q of P_PV) if (Math.hypot(u - q[0], w - q[1]) < .08) return 'pulsier';
      for (const n of NV) { const q = catmull(P_NVP, n.s); if (Math.hypot(u - q[0], w - q[1]) < n.r + .025) return 'nahrung'; }
      if (Math.hypot(u - P_ZA[0], w - P_ZA[1]) < .07) return 'zellafter';
      if (Math.hypot(u - P_ZM[0], w - P_ZM[1]) < .06) return 'zellmund';
      if (Math.abs(u) > 1.1) return null;
      const innen = Math.abs(u) <= 1 && w > -pHw(u) && w < pUnten(u);
      if (u > -.08 && u < .56 && w > pUnten(u) - .07 && w < pUnten(u) + .04) return 'mundfeld';
      if (!innen) { const d = w < 0 ? -pHw(u) - w : w - pUnten(u); return d < .1 ? 'wimpern' : null; }
      const d = Math.min(w + pHw(u), pUnten(u) - w); return d < .03 ? 'membran' : 'plasma'; };
    v.zeiger(C.cv, { down: p => { const G = geo();
      if (ansicht === 'nah') { const [u, w] = zuLokal(G, p.x, p.y), id = treffer(u, w); if (id) { gewaehlt = PTM[id]; gesehen.add(id); } else gewaehlt = null; v.aktualisiere(); return; }
      RIP.push({ x: p.x, y: p.y, t: 0 }); const vorn = zuBild(G, 1, 0);
      if (Math.hypot(p.x - vorn[0], p.y - vorn[1]) < G.Lp * .55 || Math.hypot(p.x - G.x, p.y - G.y) < G.Lp * .45) reaktion('Reiz! Es fährt zurück, dreht sich und schwimmt weiter.');
      else L.toast('Tippe dicht vor das Vorderende des Pantoffeltierchens.'); } });
    const malTier = G => {
      const px = 1 / G.k, hl = id => an.has(id) || (gewaehlt && gewaehlt.id === id);
      c.save(); c.translate(G.x, G.y); c.rotate(G.a); c.scale(G.k, G.k * (ansicht === 'schwimmen' ? 1 - .05 * Math.sin(zeit * 2.5) : 1)); c.lineJoin = c.lineCap = 'round';
      // Wimpern (metachrone Wellen)
      c.beginPath(); const rw = rueck() ? 1 : -1;
      for (let i = 0; i < P_UM.length; i += 1) { const q = P_UM[i]; if (Math.abs(q.x) > .995) continue; const ph = zeit * 13 - q.s * 26, th = .35 + .55 * (.5 + .5 * Math.sin(ph)), len = q.mund ? .075 : .05;
        const dx = q.nx * Math.cos(th) + rw * Math.sin(th), dy = q.ny * Math.cos(th); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + q.nx * len * .6, q.y + q.ny * len * .6, q.x + dx * len, q.y + dy * len); }
      c.strokeStyle = hl('wimpern') ? PTM.wimpern.farbe : 'rgba(70,110,90,.75)'; c.lineWidth = (hl('wimpern') ? 1.8 : 1.1) * px; c.stroke();
      // Körper
      for (const e of [.035, .022, .01]) { c.save(); c.translate(0, .03); c.scale(1 + e, 1 + e * 2.5); pKoerper(c); c.fillStyle = 'rgba(0,0,0,.065)'; c.fill(); c.restore(); } /* weicher Schatten ohne Filter */ c.save(); pKoerper(c); const g = c.createLinearGradient(0, -.3, 0, .3); g.addColorStop(0, 'rgba(206,232,214,.92)'); g.addColorStop(.5, 'rgba(236,248,239,.92)'); g.addColorStop(1, 'rgba(196,224,206,.92)'); c.fillStyle = g; c.fill(); c.restore();
      pKoerper(c, .82); c.fillStyle = hl('plasma') ? rgba(PTM.plasma.farbe, .35) : 'rgba(165,200,170,.35)'; c.fill();
      c.fillStyle = 'rgba(80,110,80,.45)'; for (const q of P_GRAN) { const u = q[0] + .03 * Math.sin(zeit * .5 + q[2] * 9); c.beginPath(); c.arc(u, q[1] + .01 * Math.cos(zeit * .7 + q[2] * 5), .008, 0, TAU); c.fill(); }
      // Trichocysten-Saum
      c.strokeStyle = 'rgba(90,130,100,.25)'; c.lineWidth = .8 * px; c.beginPath(); for (let i = 0; i < P_UM.length; i += 2) { const q = P_UM[i]; c.moveTo(q.x - q.nx * .006, q.y - q.ny * .006); c.lineTo(q.x - q.nx * .03, q.y - q.ny * .03); } c.stroke();
      // Mundfeld und Zellmund
      c.beginPath(); for (let u = .56; u >= -.08; u -= .02) c.lineTo(u, pUnten(u) + .005); for (let u = -.08; u <= .56; u += .02) c.lineTo(u, pUnten(u) - .045 - pRinne(u) * .3); c.closePath();
      const gm = c.createLinearGradient(0, .15, 0, .3); gm.addColorStop(0, hl('mundfeld') ? rgba(PTM.mundfeld.farbe, .7) : 'rgba(110,150,110,.55)'); gm.addColorStop(1, 'rgba(160,200,160,.2)'); c.fillStyle = gm; c.fill();
      c.beginPath(); c.moveTo(P_ZM[0], P_ZM[1]); c.quadraticCurveTo(-.04, .17, -.12, .12); c.strokeStyle = hl('zellmund') ? PTM.zellmund.farbe : 'rgba(80,115,80,.75)'; c.lineWidth = (hl('zellmund') ? .04 : .028); c.stroke();
      // Großkern, Kleinkern
      c.save(); c.translate(P_GK[0], P_GK[1]); c.rotate(-.12); c.beginPath(); c.ellipse(0, 0, P_GK[2], P_GK[3], 0, 0, TAU); const gk = c.createRadialGradient(-.05, -.03, .01, 0, 0, .2); gk.addColorStop(0, '#ede9fe'); gk.addColorStop(1, hl('grosskern') ? PTM.grosskern.farbe : '#8b5cf6'); c.globalAlpha = .9; c.fillStyle = gk; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#5b21b6'; c.lineWidth = 1.2 * px; c.stroke();
      c.fillStyle = 'rgba(76,29,149,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(Math.cos(i * 2.3) * .12 * ((i % 4) / 4 + .2), Math.sin(i * 2.3) * .06 * ((i % 3) / 3 + .3), .01, 0, TAU); c.fill(); } c.restore();
      c.beginPath(); c.arc(P_KK[0], P_KK[1], P_KK[2], 0, TAU); const gkk = c.createRadialGradient(P_KK[0] - .01, P_KK[1] - .01, 0, P_KK[0], P_KK[1], P_KK[2]); gkk.addColorStop(0, '#fbcfe8'); gkk.addColorStop(1, hl('kleinkern') ? PTM.kleinkern.farbe : '#7e22ce'); c.fillStyle = gkk; c.fill();
      // Nahrungsvakuolen
      for (const n of NV) { const q = n.phase === 'bilden' ? P_NVP[0] : catmull(P_NVP, n.s), s = n.phase === 'bilden' ? 0 : n.s;
        const f = s < .3 ? mischen('#7c9a3a', '#b45309', s / .3) : s < .65 ? mischen('#b45309', '#e8a87c', (s - .3) / .35) : mischen('#e8a87c', '#d9c38f', (s - .65) / .35);
        c.beginPath(); c.arc(q[0], q[1], n.r, 0, TAU); const gv = c.createRadialGradient(q[0] - n.r * .3, q[1] - n.r * .3, 0, q[0], q[1], n.r); gv.addColorStop(0, 'rgba(255,255,255,.7)'); gv.addColorStop(.4, f); gv.addColorStop(1, f); c.fillStyle = gv; c.fill();
        c.strokeStyle = hl('nahrung') ? PTM.nahrung.farbe : 'rgba(120,70,30,.6)'; c.lineWidth = (hl('nahrung') ? 2.2 : 1) * px; c.stroke();
        c.fillStyle = 'rgba(60,50,20,.55)'; const m = Math.round(5 * (1 - s)); for (let i = 0; i < m; i++) { c.beginPath(); c.arc(q[0] + Math.cos(i * 2.5 + s * 6) * n.r * .45, q[1] + Math.sin(i * 2.5 + s * 6) * n.r * .45, n.r * .14, 0, TAU); c.fill(); } }
      // Pulsierende Vakuolen mit Zuführkanälen
      P_PV.forEach((q, i) => { const ph = pvPhase(i), r = pvRadius(ph), kw = ph < .82 ? .012 * Math.sin(Math.PI * Math.min(1, ph / .7)) + .003 : .003, hh = hl('pulsier');
        c.fillStyle = hh ? rgba(PTM.pulsier.farbe, .6) : 'rgba(96,165,250,.55)'; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + .2, ex = q[0] + Math.cos(a) * .12, ey = q[1] + Math.sin(a) * .085; c.beginPath(); c.moveTo(q[0] + Math.cos(a + 1.5) * kw, q[1] + Math.sin(a + 1.5) * kw); c.quadraticCurveTo((q[0] + ex) / 2 + Math.cos(a + 1.5) * kw * 1.4, (q[1] + ey) / 2 + Math.sin(a + 1.5) * kw * 1.4, ex, ey); c.quadraticCurveTo((q[0] + ex) / 2 - Math.cos(a + 1.5) * kw * 1.4, (q[1] + ey) / 2 - Math.sin(a + 1.5) * kw * 1.4, q[0] - Math.cos(a + 1.5) * kw, q[1] - Math.sin(a + 1.5) * kw); c.fill(); }
        c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); const gp = c.createRadialGradient(q[0] - r * .3, q[1] - r * .3, 0, q[0], q[1], r); gp.addColorStop(0, 'rgba(255,255,255,.95)'); gp.addColorStop(1, hh ? rgba(PTM.pulsier.farbe, .7) : 'rgba(147,197,253,.8)'); c.fillStyle = gp; c.fill(); c.strokeStyle = 'rgba(37,99,235,.7)'; c.lineWidth = 1 * px; c.stroke(); });
      // Zellafter und ausgestoßene Reste
      c.beginPath(); c.moveTo(P_ZA[0] - .03, P_ZA[1] - .01); c.lineTo(P_ZA[0] + .03, P_ZA[1] + .005); c.strokeStyle = hl('zellafter') ? PTM.zellafter.farbe : 'rgba(110,80,40,.5)'; c.lineWidth = (hl('zellafter') ? 3 : 1.5) * px; c.stroke();
      c.fillStyle = 'rgba(120,90,40,.7)'; for (const a of AUS) { c.globalAlpha = Math.max(0, 1 - a.t / 2.5); c.beginPath(); c.arc(a.x, a.y, .012, 0, TAU); c.fill(); } c.globalAlpha = 1;
      // Zellmembran
      pKoerper(c); c.strokeStyle = hl('membran') ? PTM.membran.farbe : 'rgba(70,120,90,.9)'; c.lineWidth = (hl('membran') ? 3 : 1.6) * px; c.stroke();
      c.restore();
      return hl; };
    v.loop(dt => { zeit += dt; const G = geo(), { W, H, Lp } = G; c.clearRect(0, 0, W, H);
      hgMikro(c, W, H); praeparat(c, W, H, L.dunkel() ? '#8a8a52' : '#c8c09a', L.dunkel() ? .34 : .34); /* Wasser im Präparat: Oliv-Ton als runder Lichtkreis */
      // Nahrungsvakuolen: bilden, wandern, ausscheiden
      nvTimer -= dt; if (nvTimer <= 0 && NV.length < 7) { NV.push({ s: 0, r: .015, phase: 'bilden', t: 0 }); nvTimer = 5; }
      for (let i = NV.length - 1; i >= 0; i--) { const n = NV[i]; if (n.phase === 'bilden') { n.t += dt; n.r = .015 + .04 * ease(n.t / 3); if (n.t > 3) { n.phase = 'wandern'; gebildet++; } }
        else { n.s += dt / 26; n.r = .055 - .025 * n.s; if (n.s >= 1) { for (let k = 0; k < 5; k++) AUS.push({ x: P_ZA[0], y: P_ZA[1], vx: (Math.random() - .5) * .05, vy: .03 + Math.random() * .04, t: 0 }); NV.splice(i, 1); } } }
      for (let i = AUS.length - 1; i >= 0; i--) { const a = AUS[i]; a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.t > 2.5) AUS.splice(i, 1); }
      P_PV.forEach((q, i) => { const ph = pvPhase(i); if (pvAlt[i] < .9 && ph >= .9) kontraktionen++; pvAlt[i] = ph; });
      if (rueckNah > 0) rueckNah -= dt;
      // Schwimmen mit Fluchtreaktion
      if (ansicht === 'schwimmen') { const sp = Lp * .8, bew = (s) => { P.fx += Math.cos(P.a) * s * dt / W; P.fy += Math.sin(P.a) * s * dt / H; };
        if (P.zustand === 'vor') { P.wander = L.clamp(P.wander + (Math.random() - .5) * dt * 1.5, -.5, .5); P.a += (Math.sin(zeit * 1.3) * .35 + P.wander) * dt; bew(sp); schwimmZeit += dt;
          const vorn = zuBild(G, 1.05, 0), m = Math.min(W, H);
          if (vorn[0] < 6 || vorn[0] > W - 6 || vorn[1] < 6 || vorn[1] > H - 6) reaktion();
          else for (const o of HIND) if (Math.hypot(vorn[0] - o.x * W, vorn[1] - o.y * H) < o.r * m) { reaktion('Zusammenstoß mit einem Sandkorn: Fluchtreaktion!'); break; } }
        else if (P.zustand === 'zurueck') { bew(-sp * .6); P.tz += dt; if (P.tz > .7) { P.zustand = 'drehen'; P.tz = 0; } }
        else { P.a += P.dreh * dt / .9; bew(-sp * .08); P.tz += dt; if (P.tz > .9) { P.zustand = 'vor'; P.tz = 0; } }
        P.fx = L.clamp(P.fx, .03, .97); P.fy = L.clamp(P.fy, .03, .97);
        for (const o of HIND) sandkorn(c, o.x * W, o.y * H, o.r * Math.min(W, H), o.s); }
      // Nahrungsteilchen (Bakterien, Hefe)
      const G2 = geo(), mund = zuBild(G2, P_ZM[0] + .05, P_ZM[1] + .05);
      for (const f of FUT) { let x = f.x * W, y = f.y * H; f.a += (Math.random() - .5) * dt * 3;
        if (ansicht === 'nah') x += (rueck() ? 1 : -1) * W * .1 * dt; x += Math.cos(f.a) * 6 * dt; y += Math.sin(f.a) * 6 * dt;
        const d = Math.hypot(x - mund[0], y - mund[1]);
        if (d < Lp * .3) { x += (mund[0] - x) * dt * 2.5; y += (mund[1] - y) * dt * 2.5; if (d < Lp * .03) { gefressen++; x = ansicht === 'nah' ? W + 5 : Math.random() * W; y = Math.random() * H; } }
        if (x < -10) x = W + 5; if (x > W + 10) x = -5; if (y < -10) y = H + 5; if (y > H + 10) y = -5; f.x = x / W; f.y = y / H;
        // Größen im Maßstab: Bakterium ≈ 2 µm, Hefezelle ≈ 6 µm (oft mit Knospe), Grünalge ≈ 6 µm
        const um = Lp / 250 * (ansicht === 'nah' ? 1 : 1); c.save(); c.translate(x, y); c.rotate(f.a);
        if (f.t === 'b') { c.fillStyle = 'rgba(70,90,50,.85)'; c.beginPath(); c.ellipse(0, 0, Math.max(1.3, um * 1.1), Math.max(.7, um * .45), 0, 0, TAU); c.fill(); }
        else if (f.t === 'h') { const rh = Math.max(2.4, um * 3); c.fillStyle = 'rgba(236,224,190,.9)'; c.strokeStyle = 'rgba(120,100,60,.85)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, rh, rh * .82, 0, 0, TAU); c.fill(); c.stroke(); if (f.k) { c.beginPath(); c.arc(rh * 1.15, 0, rh * .45, 0, TAU); c.fill(); c.stroke(); } }
        else { const ra = Math.max(2.2, um * 2.8); const ga = c.createRadialGradient(-ra * .3, -ra * .3, .3, 0, 0, ra); ga.addColorStop(0, '#bef264'); ga.addColorStop(1, '#4d7c0f'); c.fillStyle = ga; c.beginPath(); c.arc(0, 0, ra, 0, TAU); c.fill(); }
        c.restore(); }
      const hl = malTier(G2);
      for (let i = RIP.length - 1; i >= 0; i--) { const r = RIP[i]; r.t += dt; c.strokeStyle = `rgba(37,99,235,${Math.max(0, .8 - r.t)})`; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y, 8 + r.t * 70, 0, TAU); c.stroke(); if (r.t > .8) RIP.splice(i, 1); }
      // Beschriftung (Nahansicht)
      if (ansicht === 'nah') { const anker = [], pk = { wimpern: [.3, -pHw(.3) - .04], membran: [-.3, -pHw(-.3)], plasma: [.62, -.05], mundfeld: [.3, pUnten(.3) - .01], zellmund: P_ZM, zellafter: P_ZA, pulsier: P_PV[0], grosskern: [P_GK[0] - .08, P_GK[1]], kleinkern: [P_KK[0], P_KK[1]] };
        const nv = NV.find(n => n.phase === 'wandern'); pk.nahrung = nv ? catmull(P_NVP, nv.s) : P_NVP[0];
        for (const t of PT) if (namen || an.has(t.id)) { const q = zuBild(G2, pk[t.id][0], pk[t.id][1]); anker.push({ x: q[0], y: q[1], text: t.name, farbe: t.farbe }); }
        beschriften(c, anker, G2.x, G2.x - Lp * .52 - 8, G2.x + Lp * .52 + 8, 30, H - 30); }
      // Maßstab, Hinweise
      const mm = ansicht === 'nah' ? .05 : .1, bl = Lp * mm / .25, d = L.dunkel();
      c.fillStyle = M.farbe('text'); c.fillRect(W - 24 - bl, H - 24, bl, 5); c.font = '600 14px ' + SCHRIFT; c.textAlign = 'right'; c.fillText(L.zk(mm, 2) + ' mm', W - 24, H - 32);
      M.status(c, ansicht === 'schwimmen' ? `Zeitlupe · Fluchtreaktionen: ${reaktionen}` : `Kontraktionen der pulsierenden Vakuolen: ${kontraktionen}`); c.textAlign = 'left';
      if (ansicht === 'schwimmen') { M.text(c, 'Im gleichen Maßstab: winzige Punkte = Bakterien, helle Kügelchen = Hefezellen, grüne = Algen, große Körner = Sand', 16, H - 16, { stufe: 'hinweis', halo: true });
        const o = HIND[1], m = Math.min(W, H); pille(c, o.x * W - 36, o.y * H + o.r * m + 18, 'Sandkorn', '#a8a29e'); }
      if (ansicht === 'schwimmen' && P.zustand !== 'vor') { const tx = P.zustand === 'zurueck' ? '① zurückfahren (Wimpern schlagen umgekehrt)' : '② drehen → ③ weiterschwimmen'; pille(c, 16, 50, tx, '#f59e0b'); }
      if (gewaehlt && ansicht === 'nah') infoTafel(c, W, H, gewaehlt.name, gewaehlt.farbe, gewaehlt.info);
      void hl; });
    const liste = teilListe(PT, an, gesehen, t => { gewaehlt = t; gesehen.add(t.id); an.add(t.id); if (ansicht !== 'nah') { ansicht = 'nah'; ansWahl.setze('nah'); } liste.neu(); v.aktualisiere(); });
    const ansWahl = v.wahl([['schwimmen', '🏊 Schwimmen'], ['nah', '🔍 Nahansicht']], ansicht, w => { ansicht = w; gewaehlt = null; });
    v.regler.append(v.titel('Ansicht'), ansWahl, v.text('Schwimmen: Tippe dicht vor das Vorderende (Reiz). Nahansicht: Tippe auf einen Zellbestandteil.'),
      h('div', { class: 'reihe' }, v.knopf('⚡ Reiz geben', () => reaktion('Reiz! Es fährt zurück, dreht sich und schwimmt weiter.')), v.knopf('🏷 Alle Namen an/aus', () => { namen = !namen; if (namen && ansicht !== 'nah') { ansicht = 'nah'; ansWahl.setze('nah'); } })),
      v.titel('Zellbestandteile (Kästchen = markieren)'), liste);
    v.schritte([
      { text: 'Beobachte das Pantoffeltierchen beim <b>Schwimmen</b>. Wie bewegt es sich fort? Schau dir danach in der Nahansicht die <b>Wimpern</b> an.', ziel: 'Einige Sekunden beim Schwimmen zusehen.', pruef: () => schwimmZeit > 6 },
      { text: '<b>Tippe dicht vor das Vorderende</b> oder warte, bis es an ein Sandkorn stößt. Beschreibe die Reaktion in drei Schritten.', ziel: 'Zwei Fluchtreaktionen auslösen.', pruef: () => reaktionen >= 2 },
      { text: 'Wechsle zur <b>🔍 Nahansicht</b>. Verfolge den Weg der Nahrung: Tippe nacheinander auf <b>Mundfeld, Zellmund, Nahrungsvakuole</b> und <b>Zellafter</b>.', pruef: () => ['mundfeld', 'zellmund', 'nahrung', 'zellafter'].every(k => gesehen.has(k)) },
      { text: 'Tippe eine <b>pulsierende Vakuole</b> an und beobachte sie. Wie oft zieht sie sich in der Simulation pro Minute zusammen? Warum braucht ein Einzeller im Süßwasser sie?', ziel: 'Pulsierende Vakuole antippen und 4 Kontraktionen beobachten.', pruef: () => gesehen.has('pulsier') && kontraktionen >= 4 },
      { text: 'Vergleiche in der 📊 Auswertung: Welche Zellbestandteile übernehmen Aufgaben, für die du ganze Organe hast?' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Zellbestandteil', 'Aufgabe', 'vergleichbar beim Menschen'], PT.map(t => [t.name, t.info.split('. ')[0].replace(/\.$/, '') + '.', t.mensch])),
      v.tabelle(['Beobachtung', 'Anzahl'], [['Fluchtreaktionen', String(reaktionen)], ['neu gebildete Nahrungsvakuolen', String(gebildet)], ['gefressene Nahrungsteilchen', String(gefressen)], ['Kontraktionen der pulsierenden Vakuolen', String(kontraktionen)]]),
      v.merke('Merke:', 'Das Pantoffeltierchen ist ein Einzeller: Eine einzige Zelle erfüllt alle Kennzeichen des Lebens – Bewegung, Reizbarkeit, Ernährung und Stoffwechsel, Ausscheidung, Wachstum und Fortpflanzung (durch Teilung). Statt Organen hat es Zellbestandteile mit besonderen Aufgaben.')]);
    v.intern = { PT, reaktion, zustand: () => ({ ansicht, reaktionen, kontraktionen, gebildet, gefressen, nv: NV.length, zustand: P.zustand }), treffer, setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansWahl.setze(ansicht); } if (o.alle) PT.forEach(t => an.add(t.id)); if (o.namen != null) namen = o.namen; if (o.wahl) gewaehlt = PTM[o.wahl] || null; liste.neu(); } };
  }
});

// =====================================================================
// 3  Bakterium und Virus
// Bakterium (Stäbchen, ca. 2 µm): lokale Koordinaten, Körper −1…+1, Radius 0,34; Geißel rechts
// =====================================================================
const BT = [
  { id: 'wand', name: 'Zellwand', farbe: '#16a34a', info: 'feste Hülle: schützt das Bakterium und gibt ihm seine Form (hier ein Stäbchen). Manche Antibiotika, z. B. Penicillin, stören den Aufbau der Zellwand.' },
  { id: 'membran', name: 'Zellmembran', farbe: '#f59e0b', info: 'liegt innen an der Zellwand und regelt den Stoffaustausch mit der Umgebung.' },
  { id: 'plasma', name: 'Zellplasma', farbe: '#0ea5e9', info: 'Hier laufen alle Stoffwechselvorgänge ab: Das Bakterium nimmt Nährstoffe auf, gewinnt Energie, wächst und vermehrt sich selbstständig.' },
  { id: 'dna', name: 'Erbgut (Ring-DNA)', farbe: '#2563eb', info: 'Das Erbgut ist ein einziges, ringförmiges DNA-Molekül, das frei im Plasma liegt. Bakterien haben keinen Zellkern!' },
  { id: 'plasmid', name: 'Plasmide', farbe: '#db2777', info: 'kleine, zusätzliche DNA-Ringe. Sie können z. B. Gene tragen, die gegen Antibiotika unempfindlich machen, und an andere Bakterien weitergegeben werden.' },
  { id: 'ribo', name: 'Ribosomen', farbe: '#7c3aed', info: 'Hier werden Eiweiße hergestellt. Die Ribosomen der Bakterien sind kleiner als die von Pflanzen- und Tierzellen.' },
  { id: 'geissel', name: 'Geißel', farbe: '#a16207', info: 'langer, schraubenförmiger Faden. Er dreht sich wie eine Schiffsschraube und treibt das Bakterium an. Nicht alle Bakterien haben Geißeln.' }
];
const BTM = Object.fromEntries(BT.map(t => [t.id, t]));
const VT = [
  { id: 'spikes', name: 'Oberflächeneiweiße (Spikes)', farbe: '#ea580c', info: 'Eiweiße auf der Hülle. Sie passen wie ein Schlüssel ins Schloss zu bestimmten Andockstellen (Rezeptoren) einer Wirtszelle. Darum befällt jedes Virus nur bestimmte Zellen.' },
  { id: 'huelle', name: 'Hülle', farbe: '#ca8a04', info: 'Manche Viren, z. B. Grippe- oder Coronaviren, haben eine Hülle aus Membran. Sie stammt von der Wirtszelle, aus der das Virus ausgetreten ist.' },
  { id: 'kapsid', name: 'Kapsid', farbe: '#2563eb', info: 'Schutzhülle aus vielen gleichen Eiweißbausteinen. Sie umschließt das Erbgut.' },
  { id: 'erbgut', name: 'Erbgut (RNA oder DNA)', farbe: '#dc2626', info: 'die Bauanleitung für neue Viren. Ein Virus hat keinen eigenen Stoffwechsel: Es vermehrt sich nur, indem es eine Wirtszelle zwingt, nach dieser Anleitung neue Viren zu bauen.' }
];
const VTM = Object.fromEntries(VT.map(t => [t.id, t]));
// Ring-DNA als geschlossene, vielfach verschlungene Schleife (Kernäquivalent)
const B_DNA = Array.from({ length: 121 }, (_, i) => { const th = i / 120 * TAU; return [Math.cos(th) * .44 + .045 * Math.cos(9 * th + .6) + .02 * Math.sin(23 * th), Math.sin(th) * .115 + .045 * Math.sin(7 * th) + .022 * Math.cos(19 * th + 1)]; }); /* Ring-DNA: geschlossener, unregelmäßig verknäuelter Faden */
const B_PLAS = [[-.66, .13, .05], [.52, -.17, .045], [.72, .14, .04]];
const B_RIBO = (() => { const r = L.zufall(17), p = []; while (p.length < 50) { const x = r() * 2.2 - 1.1, y = r() * .44 - .22; if (Math.hypot(Math.max(Math.abs(x) - .66, 0), y) < .22) p.push([x, y]); } return p; })();
const B_PHASEN = [
  ['Anheften', 'Das Virus trifft zufällig auf eine passende Wirtszelle. Seine Oberflächeneiweiße passen genau zu Andockstellen (Rezeptoren) auf der Zellmembran.'],
  ['Eindringen', 'Die Zelle stülpt ihre Membran um das Virus und nimmt es auf. Die Hülle verschmilzt, das Kapsid zerfällt – das Erbgut des Virus wird frei.'],
  ['Vermehrung', 'Das Virus-Erbgut „programmiert“ die Zelle um: Mit ihren Bausteinen, Ribosomen und ihrer Energie stellt die Zelle viele Kopien des Virus-Erbguts und neue Kapsid-Eiweiße her. Daraus bauen sich neue Viren zusammen.'],
  ['Freisetzung', 'Die neuen Viren schnüren sich an der Zellmembran ab und nehmen dabei ein Stück Membran als Hülle mit. Die geschwächte Zelle stirbt oft ab – die Viren befallen weitere Zellen.']];

function bakteriumMalen(c, s, zeit, hl, px) {
  c.save(); c.lineJoin = c.lineCap = 'round';
  // Geißel: Basalkörper in Membran und Wand, kurzer gebogener Haken, dann der schraubenförmige Faden (dreht sich)
  { const gf = hl('geissel'), x0 = 1.13, y0 = .035, pk = x => { const a = .13 * Math.min(1, (x - x0) / .4), ph = (x - x0) * 7.5 - zeit * 14; return [x, y0 + a * Math.sin(ph), Math.cos(ph)]; };
    if (gf) { c.beginPath(); for (let i = 0; i <= 90; i++) { const A = pk(x0 + i / 90 * 1.85); c.lineTo(A[0], A[1]); } glueh(c, BTM.geissel.farbe, px); }
    for (const vorn of [false, true]) for (let i = 0; i < 90; i++) { const xa = x0 + i / 90 * 1.85, xb = x0 + (i + 1) / 90 * 1.85, A = pk(xa), B = pk(xb), z = (A[2] + B[2]) / 2; if ((z >= 0) !== vorn) continue;
      c.strokeStyle = gf ? BTM.geissel.farbe : vorn ? '#a8743f' : '#6b4423'; c.lineWidth = (vorn ? 3.4 : 2.6) * px; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
      if (vorn) { c.strokeStyle = 'rgba(255,240,210,.55)'; c.lineWidth = 1 * px; c.beginPath(); c.moveTo(A[0], A[1] - .006); c.lineTo(B[0], B[1] - .006); c.stroke(); } }
    c.strokeStyle = gf ? BTM.geissel.farbe : '#7a4a22'; c.lineWidth = 4.2 * px; c.beginPath(); c.moveTo(.985, 0); c.quadraticCurveTo(1.08, -.005, x0, y0); c.stroke(); }
  // Zellwand
  c.fillStyle = 'rgba(0,0,0,.035)'; for (const e of [.05, .04, .03, .02, .01]) { c.beginPath(); c.save(); c.translate(0, .025); kapselAdd(c, 1 + e, .34 + e); c.restore(); c.fill(); } /* weicher Schatten ohne Filter */
  c.beginPath(); kapselAdd(c, 1, .34); const gw = c.createLinearGradient(0, -.34, 0, .34); gw.addColorStop(0, '#d3ead6'); gw.addColorStop(.35, '#9cc9a5'); gw.addColorStop(.75, '#6aa277'); gw.addColorStop(1, '#3f7a4c'); c.fillStyle = gw; c.fill(); c.strokeStyle = '#2f5f3a'; c.lineWidth = 1.4 * px; c.stroke();
  c.beginPath(); kapselAdd(c, .985, .312); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2 * px; c.stroke(); /* Lichtkante der Zellwand */
  if (hl('wand')) { c.beginPath(); kapselAdd(c, 1, .34); kapselAdd(c, .97, .27); c.fillStyle = rgba(BTM.wand.farbe, .55); c.fill('evenodd'); }
  // Membran
  c.beginPath(); kapselAdd(c, .965, .265); c.strokeStyle = hl('membran') ? BTM.membran.farbe : '#d9a35a'; c.lineWidth = (hl('membran') ? 4 : 2.5) * px; c.stroke();
  // Plasma
  c.beginPath(); kapselAdd(c, .955, .255); const gp = c.createRadialGradient(-.2, -.1, .05, 0, 0, 1); gp.addColorStop(0, '#f4fbef'); gp.addColorStop(1, '#d5ead0'); c.fillStyle = hl('plasma') ? rgba(BTM.plasma.farbe, .35) : gp; c.fill(); rundZ(c, .08, '40,90,50', .42, 7); /* Tiefe: Plasma am Rand dunkler */
  // Ribosomen
  { const gn = c.createRadialGradient(0, 0, .05, 0, 0, .5); gn.addColorStop(0, 'rgba(147,197,253,.28)'); gn.addColorStop(1, 'rgba(147,197,253,0)'); c.save(); c.scale(1, .3); c.fillStyle = gn; c.beginPath(); c.arc(0, 0, .5, 0, TAU); c.fill(); c.restore(); } /* Kernregion (Nucleoid): dichteres Plasma um die DNA, ohne Hülle */
  for (const p of B_RIBO) { const x = p[0] + .004 * Math.sin(zeit * 3 + p[1] * 50), y = p[1], r = hl('ribo') ? .018 : .012; /* Ribosom: große und kleine Untereinheit, gerundet */
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, hl('ribo') ? '#c4b5fd' : '#8b6fd6'); g.addColorStop(1, hl('ribo') ? BTM.ribo.farbe : '#3b1a7a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.beginPath(); c.arc(x + r * .55, y - r * .55, r * .62, 0, TAU); c.fill(); }
  // Ring-DNA
  c.beginPath(); B_DNA.forEach((p, i) => { const y = p[1] + .01 * Math.sin(zeit * 1.5 + i * .3); if (i) c.lineTo(p[0], y); else c.moveTo(p[0], y); }); c.closePath();
  if (hl('dna')) glueh(c, BTM.dna.farbe, px); c.strokeStyle = hl('dna') ? '#2563eb' : '#1e3a8a'; c.lineWidth = 3.2 * px; c.stroke(); c.strokeStyle = hl('dna') ? '#93c5fd' : '#60a5fa'; c.lineWidth = 1.2 * px; c.stroke(); /* Faden als Röhre: dunkler Rand, heller Kern */
  // Plasmide
  for (const q of B_PLAS) { const pfad = () => { c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, w = 1 + .045 * Math.sin(a * 3 + q[0] * 9), xx = Math.cos(a) * q[2] * w, yy = Math.sin(a) * q[2] * .75 * w, d = zeit * .3, x = q[0] + xx * Math.cos(d) - yy * Math.sin(d), y = q[1] + xx * Math.sin(d) + yy * Math.cos(d); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); }; /* kleiner DNA-Ring, leicht verdrillt, als Röhre */
    pfad(); c.strokeStyle = hl('plasmid') ? BTM.plasmid.farbe : '#831843'; c.lineWidth = (hl('plasmid') ? 3.4 : 2.6) * px; c.stroke(); c.strokeStyle = hl('plasmid') ? '#fbcfe8' : '#f472b6'; c.lineWidth = .9 * px; c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-.1, -.27, .7, .03, 0, 0, TAU); c.fill();
  // Basalkörper der Geißel (Ringe in Membran und Zellwand)
  c.fillStyle = hl('geissel') ? BTM.geissel.farbe : 'rgba(91,58,28,.75)'; for (const xr of [.93, .962]) { c.fillRect(xr - .006, -.032, .012, .064); } c.fillRect(.915, -.007, .085, .014);
  c.restore(); void s;
}
// Virus mit Hülle im Schnitt: Lipid-Doppelschicht mit keulenförmigen Oberflächeneiweißen, Kapsid aus Eiweißbausteinen, aufgewickeltes Erbgut.
// Bei kleinem R wird vereinfacht gezeichnet (in der Vermehrungs-Ansicht sind viele Viren gleichzeitig im Bild). Keine Schatten-Filter.
function virusMalen(c, x, y, R, rot, o) {
  o = o || {}; const hl = o.hl || (() => false), huelle = o.huelle !== false, t = o.zeit || 0, fein = R > 60, mittel = R > 14;
  c.save(); c.translate(x, y); if (o.alpha != null) c.globalAlpha = o.alpha; c.lineCap = 'round'; c.lineJoin = 'round';
  if (huelle) {
    // Oberflächeneiweiße: Stiel in der Hülle verankert, keulenförmiger Kopf (ein Verlauf für alle, er dreht sich mit)
    const sh = hl('spikes'), gs = c.createLinearGradient(R * .96, 0, R * 1.32, 0); gs.addColorStop(0, sh ? '#ea580c' : '#9a3412'); gs.addColorStop(.55, sh ? '#fb923c' : '#ea580c'); gs.addColorStop(1, sh ? '#fed7aa' : '#fdba74');
    for (let i = 0; i < 20; i++) { c.save(); c.rotate(rot + i / 20 * TAU + Math.sin(t * 2 + i) * .03);
      c.beginPath(); c.moveTo(R * .95, -R * .022); c.lineTo(R * 1.12, -R * .026); c.bezierCurveTo(R * 1.15, -R * .1, R * 1.24, -R * .115, R * 1.29, -R * .07); c.quadraticCurveTo(R * 1.325, 0, R * 1.29, R * .07); c.bezierCurveTo(R * 1.24, R * .115, R * 1.15, R * .1, R * 1.12, R * .026); c.lineTo(R * .95, R * .022); c.closePath();
      c.fillStyle = gs; c.fill(); const li = Math.cos(rot + i / 20 * TAU + Math.PI * .75); c.fillStyle = li < 0 ? `rgba(60,20,5,${-li * .38})` : `rgba(255,236,210,${li * .18})`; c.fill(); /* Licht von links oben: abgewandte Keulen dunkler */
      if (mittel) { c.strokeStyle = sh ? '#c2410c' : '#7c2d12'; c.lineWidth = Math.max(.7, R * .008); c.stroke(); }
      if (fein && li > -.2) { c.fillStyle = `rgba(255,240,220,${.15 + li * .25})`; c.beginPath(); c.ellipse(R * 1.23, -R * .04, R * .04, R * .016, .4, 0, TAU); c.fill(); }
      c.restore(); }
    // Innenraum und Hülle (Lipid-Doppelschicht)
    const hh = hl('huelle'); c.beginPath(); c.arc(0, 0, R, 0, TAU); const gm = c.createRadialGradient(-R * .25, -R * .3, R * .1, 0, 0, R); gm.addColorStop(0, '#fffbe6'); gm.addColorStop(.8, '#f1e5b4'); gm.addColorStop(1, '#d9c27a'); c.fillStyle = gm; c.fill();
    c.beginPath(); c.arc(0, 0, R, 0, TAU); c.arc(0, 0, R * .88, 0, TAU, true); const gh = c.createRadialGradient(0, 0, R * .88, 0, 0, R); gh.addColorStop(0, hh ? '#fbbf24' : '#e8b93a'); gh.addColorStop(.5, hh ? '#fef3c7' : '#fff1bd'); gh.addColorStop(1, hh ? '#f59e0b' : '#dba51f'); c.fillStyle = gh; c.fill();
    c.strokeStyle = '#8a5a06'; c.lineWidth = Math.max(.8, R * .012); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, R * .88, 0, TAU); c.stroke();
    if (fein) { const n = 84; c.strokeStyle = 'rgba(146,95,10,.45)'; c.lineWidth = Math.max(.8, R * .006); c.beginPath(); /* Schwänze der Lipide zeigen zueinander, Köpfchen nach außen und innen */
      for (let i = 0; i < n; i++) { const a = i / n * TAU + rot, cs = Math.cos(a), sn = Math.sin(a); c.moveTo(cs * R * .965, sn * R * .965); c.lineTo(cs * R * .945, sn * R * .945); c.moveTo(cs * R * .935, sn * R * .935); c.lineTo(cs * R * .915, sn * R * .915); } c.stroke();
      c.fillStyle = '#b7791f'; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + rot, cs = Math.cos(a), sn = Math.sin(a); c.moveTo(cs * R * .98 + R * .013, sn * R * .98); c.arc(cs * R * .98, sn * R * .98, R * .013, 0, TAU); c.moveTo(cs * R * .9 + R * .013, sn * R * .9); c.arc(cs * R * .9, sn * R * .9, R * .013, 0, TAU); } c.fill(); }
    if (mittel) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, R * .02); c.beginPath(); c.arc(0, 0, R * .94, Math.PI * 1.08, Math.PI * 1.42); c.stroke(); }
  }
  // Kapsid: sechseckiger Schnitt, die Eiweißbausteine als Kügelchen entlang der Kanten
  const kh = hl('kapsid'), ecken = Array.from({ length: 6 }, (_, k) => [Math.cos(rot * .6 + k * TAU / 6) * R * .66, Math.sin(rot * .6 + k * TAU / 6) * R * .66]);
  c.beginPath(); ecken.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); const gk = c.createRadialGradient(-R * .2, -R * .2, R * .05, 0, 0, R * .7); gk.addColorStop(0, '#f4f8ff'); gk.addColorStop(1, kh ? '#93c5fd' : '#c6dbfb'); c.fillStyle = gk; c.fill();
  const rb = R * .058, gb = c.createRadialGradient(-rb * .35, -rb * .35, rb * .1, 0, 0, rb); gb.addColorStop(0, kh ? '#dbeafe' : '#a5c8fd'); gb.addColorStop(.6, kh ? '#60a5fa' : '#3b82f6'); gb.addColorStop(1, kh ? '#2563eb' : '#1e3a8a');
  for (let k = 0; k < 6; k++) { const a = ecken[k], b = ecken[(k + 1) % 6]; for (let j = 0; j < 5; j++) { const q = j / 5; c.save(); c.translate(lerp(a[0], b[0], q), lerp(a[1], b[1], q)); c.beginPath(); c.arc(0, 0, rb, 0, TAU); c.fillStyle = mittel ? gb : '#3b82f6'; c.fill(); if (mittel) { c.strokeStyle = '#1e3a8a'; c.lineWidth = Math.max(.6, R * .008); c.stroke(); } c.restore(); } }
  // Erbgut: aufgewickelter Faden (eine Schraube, zum Ring gelegt); die hinteren Windungen sind dunkler
  const eh = hl('erbgut'), nW = 11, nP = fein ? 260 : 110, ra = R * .3, rw = R * .11 * (1 + .05 * Math.sin(t * 1.3)), pkt = i => { const th = i / nP * TAU * .95 + rot + .3; return [Math.cos(th) * ra + Math.cos(th * nW) * rw, Math.sin(th) * ra + Math.sin(th * nW) * rw, Math.sin(th * (nW - 1))]; };
  for (const vorn of [false, true]) { c.beginPath(); let p0 = pkt(0); for (let i = 1; i <= nP; i++) { const p1 = pkt(i); if ((p0[2] + p1[2] >= 0) === vorn) { c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); } p0 = p1; }
    c.strokeStyle = vorn ? (eh ? '#f87171' : '#dc2626') : (eh ? '#b91c1c' : '#8f1d1d'); c.lineWidth = Math.max(1.2, R * (vorn ? .036 : .03) * (eh ? 1.3 : 1)); c.stroke(); }
  c.restore();
}
// kleines Bakterium für die Kolonie: wächst, verdoppelt die Ring-DNA und schnürt sich ein (p = 0 … 1 einer Generation)
const miniBak = (c, x, y, a, p, r) => { c.save(); c.translate(x, y); c.rotate(a); const hl = .5 * (1 + p);
  const kap = (dx, l) => { c.save(); c.translate(dx, 0); c.beginPath(); kapselAdd(c, l, r); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#d2ecd5'); g.addColorStop(.45, '#8fc79a'); g.addColorStop(1, '#3f7f4b'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2f5f3a'; c.lineWidth = r * .12; c.stroke();
    c.beginPath(); kapselAdd(c, l - r * .25, r * .72); c.fillStyle = 'rgba(240,250,236,.55)'; c.fill(); c.restore(); };
  if (p < .75) kap(0, hl); else { const ov = (1 - (p - .75) / .25) * r * .6; kap(-hl / 2 + ov / 2, hl / 2 + ov / 2); kap(hl / 2 - ov / 2, hl / 2 + ov / 2); }
  c.strokeStyle = '#1d4ed8'; c.lineWidth = r * .14; c.lineJoin = 'round'; const dna = dx => { c.beginPath(); for (let i = 0; i <= 120; i += 2) { const q = B_DNA[i], xx = dx + q[0] * hl * .5, yy = q[1] * r * 1.7; if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); } c.closePath(); c.stroke(); };
  if (p < .4) dna(0); else { dna(-hl * .45); dna(hl * .45); } c.restore(); };
// großes Bakterium bei der Zweiteilung (Zellkoordinaten wie bakteriumMalen; pd = 0 … 1)
function zweiteilung(c, pd, zeit, px) {
  const R = .34, hl = 1 + .95 * ease(L.clamp(pd / .55, 0, 1)), pinch = ease(L.clamp((pd - .55) / .3, 0, 1)), sep = ease(L.clamp((pd - .85) / .15, 0, 1)) * .22;
  const breite = (x, ri = 0) => { const R0 = R - ri, k = hl - R, ax = Math.abs(x), b = ax <= k ? R0 : Math.sqrt(Math.max(0, R0 * R0 - (ax - k) ** 2)); return b * (1 - pinch * Math.exp(-((x / .2) ** 2))); };
  const form = (ri, dx) => { c.beginPath(); const n = 120, h0 = hl - ri; for (let i = 0; i <= n; i++) { const x = -h0 * Math.cos(Math.PI * i / n); c.lineTo(x + dx, -breite(x, ri)); } for (let i = n; i >= 0; i--) { const x = -h0 * Math.cos(Math.PI * i / n); c.lineTo(x + dx, breite(x, ri)); } c.closePath(); };
  c.save(); c.lineJoin = 'round';
  const teile = sep > 0 ? [[-1, -sep], [1, sep]] : [[0, 0]];
  for (const [seite, dx] of teile) { c.save(); if (seite) { c.beginPath(); c.rect(seite < 0 ? -10 + dx : dx, -2, 10, 4); c.clip(); }
    for (const e of [.06, .04, .02]) { c.save(); c.translate(0, .03); form(-e, dx); c.fillStyle = 'rgba(0,0,0,.07)'; c.fill(); c.restore(); } /* weicher Schatten ohne Filter */
    c.save(); form(0, dx); const gw = c.createLinearGradient(0, -R, 0, R); gw.addColorStop(0, '#c7e3cc'); gw.addColorStop(.5, '#8fbf98'); gw.addColorStop(1, '#4f8a5b'); c.fillStyle = gw; c.fill(); c.restore();
    form(.075, dx); c.strokeStyle = '#d9a35a'; c.lineWidth = 2.4 * px; c.stroke(); const gp = c.createRadialGradient(dx - .2, -.1, .05, dx, 0, hl); gp.addColorStop(0, '#f4fbef'); gp.addColorStop(1, '#d5ead0'); c.fillStyle = gp; c.fill();
    c.restore(); }
  // Ribosomen
  c.fillStyle = '#4c1d95'; const zr = L.zufall(9); for (let i = 0; i < 70; i++) { const u = zr() * 2 - 1, v = zr() * 2 - 1, x = u * (hl - .12), off = x < 0 ? -sep : sep; if (Math.abs(v) * .2 > breite(x) * .7) continue; c.beginPath(); c.arc(x + off, v * .2 * Math.min(1, breite(x) / R), .011, 0, TAU); c.fill(); }
  // Ring-DNA: wird verdoppelt, die Kopien wandern zu den Zellhälften
  const rep = L.clamp((pd - .2) / .35, 0, 1), d = ease(rep) * hl * .5, ring = (dx, al, gestr) => { c.save(); c.globalAlpha = al; c.beginPath(); B_DNA.forEach((q, i) => { const xx = dx + q[0] * .52, yy = q[1] * .9 + .008 * Math.sin(zeit * 1.5 + i * .3); if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); }); c.closePath(); if (gestr) c.setLineDash([.03, .02]); c.strokeStyle = '#1d4ed8'; c.lineWidth = 2.4 * px; c.stroke(); c.restore(); };
  if (pd < .2) ring(0, 1); else { ring(-d - sep, 1); ring(d + sep, Math.min(1, rep * 2.5), rep < .4); }
  // Plasmide werden ebenfalls kopiert
  c.strokeStyle = '#be185d'; c.lineWidth = 1.8 * px; [[-.35, .14], [.35, -.14]].forEach(([fx, fy], i) => { const x = (i ? 1 : -1) * Math.max(.3, hl * .62) + (i ? sep : -sep); c.beginPath(); c.ellipse(x, fy * (1 - pinch * .3), .04, .03, zeit * .3, 0, TAU); c.stroke(); void fx; });
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(0, -R * .78, hl * .6, .025, 0, 0, TAU); c.fill();
  c.restore(); return { hl, pinch, sep };
}
const TEIL_SCHRITTE = ['① Das Bakterium nimmt Nährstoffe auf, wächst und wird länger.', '② Die Ring-DNA wird verdoppelt. Die beiden Kopien wandern auseinander.', '③ In der Mitte wächst von außen eine Querwand ein: Die Zelle schnürt sich ab.', '④ Zwei gleiche Tochterzellen. Jede hat eine vollständige Kopie der Ring-DNA.'];

L.versuch({ id: 'bakterienvirus', fach: 'biologie', bereich: 'Zelle', icon: '🦠', titel: 'Bakterium und Virus', jg: '7–9',
  kurz: 'Aufbau eines Bakteriums mit Ring-DNA und Geißel, Vermehrung durch Zweiteilung (alle 20 Minuten) mit Wachstumskurve; Aufbau eines Virus und seine Vermehrung in einer Wirtszelle; Größenvergleich.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'bakterium', zeit = 0, gewaehlt = null, namen = false, tmin = 0, laeuft = false, tempo = 10, phaseT = 0, phAnz = 0, spielt = false, zellen = [{ x: 0, y: 0, a: 0 }], gen = 0, cam = { x: 0, y: 0, s: 60 };
    const an = new Set(), gesehen = new Set(), phasenGesehen = new Set(), ansichtenGesehen = new Set(['bakterium']);
    const anzahl = () => Math.pow(2, Math.floor(tmin / 20));
    const zr = L.zufall(41);
    const teilen = () => { if (zellen.length >= 256) return; zellen = zellen.flatMap(z => { const cs = Math.cos(z.a) * .5, sn = Math.sin(z.a) * .5; return [{ x: z.x + cs, y: z.y + sn, a: z.a + (zr() - .5) * .7 }, { x: z.x - cs, y: z.y - sn, a: z.a + (zr() - .5) * .7 }]; }); };
    const zuruecksetzen = () => { tmin = 0; gen = 0; zellen = [{ x: 0, y: 0, a: 0 }]; laeuft = false; };
    const bGeo = () => { const W = C.w, H = C.h, s = Math.min(W * .74 / 3.9, H * .5); return { W, H, s, cx: W * .36, cy: H * .52 }; };
    const vGeo = () => { const W = C.w, H = C.h, R = Math.min(W * .2, H * .3); return { W, H, R, cx: W * .42, cy: H * .52 }; };
    const trefferB = (x, y) => { if (x > 1 && x < 2.95 && Math.abs(y) < .25) return 'geissel'; const d = Math.hypot(Math.max(Math.abs(x) - .66, 0), y); if (d > .37) return null; if (d > .272) return 'wand'; if (d > .245) return 'membran';
      for (const q of B_PLAS) if (Math.hypot(x - q[0], y - q[1]) < q[2] + .03) return 'plasmid'; for (const p of B_DNA) if (Math.hypot(x - p[0], y - p[1]) < .035) return 'dna'; for (const p of B_RIBO) if (Math.hypot(x - p[0], y - p[1]) < .02) return 'ribo'; return 'plasma'; };
    const trefferV = r => r < .45 ? 'erbgut' : r < .72 ? 'kapsid' : r < 1.03 ? 'huelle' : r < 1.36 ? 'spikes' : null;
    v.zeiger(C.cv, { down: p => {
      if (ansicht === 'bakterium') { const G = bGeo(), id = trefferB((p.x - G.cx) / G.s, (p.y - G.cy) / G.s); gewaehlt = id ? BTM[id] : null; if (id) gesehen.add(id); }
      else if (ansicht === 'virus') { const G = vGeo(), id = trefferV(Math.hypot(p.x - G.cx, p.y - G.cy) / G.R); gewaehlt = id ? VTM[id] : null; if (id) gesehen.add('v_' + id); }
      else if (ansicht === 'teilung') { laeuft = !laeuft; L.toast(laeuft ? '▶ Zellteilung läuft' : '⏸ angehalten'); }
      else if (ansicht === 'vermehrung') { spielt = !spielt; if (spielt && phaseT >= 4) phaseT = 0; }
      v.aktualisiere(); } });
    const zeit2txt = m => { const hh = Math.floor(m / 60), mm = Math.floor(m % 60); return (hh ? hh + ' h ' : '') + mm + ' min'; };
    // ---------- Ansichten ----------
    const malBakterium = (W, H) => { hgMikro(c, W, H, ['#f2f7ef', '#c9d8c3'], ['#1d2a22', '#0b120d']); const G = bGeo(), hl = id => an.has(id) || (gewaehlt && gewaehlt.id === id);
      c.save(); c.translate(G.cx + Math.sin(zeit * .7) * 4, G.cy + Math.sin(zeit * 1.1) * 3); c.scale(G.s, G.s); bakteriumMalen(c, G.s, zeit, hl, 1 / G.s); c.restore();
      const pk = { wand: [-.3, -.31], membran: [.3, .262], plasma: [-.35, .17], dna: B_DNA[30], plasmid: B_PLAS[0], ribo: B_RIBO[3], geissel: [2.2, .1] }, anker = [];
      for (const t of BT) if (namen || an.has(t.id)) anker.push({ x: G.cx + pk[t.id][0] * G.s, y: G.cy + pk[t.id][1] * G.s, text: t.name, farbe: t.farbe });
      beschriftenOU(c, anker, G.cy, G.cy - .34 * G.s - 46, G.cy + .34 * G.s + 46, W);
      const bl = G.s; c.fillStyle = M.farbe('text'); c.fillRect(W - 24 - bl, H - 24, bl, 5); c.font = '600 14px ' + SCHRIFT; c.textAlign = 'right'; c.fillText('1 µm = 0,001 mm', W - 24, H - 32);
      if (gewaehlt) infoTafel(c, W, H, gewaehlt.name, gewaehlt.farbe, gewaehlt.info); };
    const malTeilung = (W, H, dt) => { hgMikro(c, W, H, ['#f6f2e4', '#ddd2b0'], ['#2a2618', '#100e08']);
      if (laeuft) { tmin = Math.min(600, tmin + dt * tempo); if (tmin >= 600) laeuft = false; }
      while (gen < Math.floor(tmin / 20)) { gen++; teilen(); }
      const p = zellen.length >= 256 ? 0 : (tmin % 20) / 20;
      const minD = .75 + .35 * p; for (let it = 0; it < 2; it++) for (let i = 0; i < zellen.length; i++) for (let j = i + 1; j < zellen.length; j++) { const a = zellen[i], b = zellen[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01; if (d < minD) { const k = (minD - d) / d * .12; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
      const breit = W > H * 1.2, d = L.dunkel(), tx = M.farbe('text');
      const A1 = breit ? { x: 0, y: 84, w: W * .58, h: H * .42 - 84 } : { x: 0, y: 84, w: W, h: H * .3 - 84 }, area = breit ? { x: 0, y: H * .44, w: W * .58, h: H * .56 } : { x: 0, y: H * .32, w: W, h: H * .28 };
      // 1) Ablauf der Zweiteilung an einem großen Bakterium (eigene, ruhige Zeitlupe)
      { const pd = (zeit % 10) / 10, s1 = Math.max(12, Math.min(A1.w * .86 / 4.6, A1.h * .55 / .72)), cx = A1.x + A1.w / 2, cy = A1.y + A1.h * .42;
        c.save(); c.globalAlpha = pd > .96 ? 1 - (pd - .96) / .04 : pd < .03 ? pd / .03 : 1; c.translate(cx, cy); c.scale(s1, s1); zweiteilung(c, pd, zeit, 1 / s1); c.restore();
        const sch = pd < .2 ? 0 : pd < .55 ? 1 : pd < .85 ? 2 : 3; c.font = '600 15px ' + SCHRIFT; c.textAlign = 'center'; c.fillStyle = tx; umbruch(c, TEIL_SCHRITTE[sch], cx, cy + .55 * s1 + 22, A1.w - 30, 19);
        for (let i = 0; i < 4; i++) { const x = cx + (i - 1.5) * 26, y = A1.y + A1.h - 4; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fillStyle = i < sch ? '#16a34a' : i === sch ? '#f59e0b' : 'rgba(148,163,184,.6)'; c.fill(); c.fillStyle = '#fff'; c.font = '700 12px ' + SCHRIFT; c.fillText(String(i + 1), x, y + 4); }
        c.fillStyle = M.farbe('muted'); c.font = '13px ' + SCHRIFT; c.textAlign = 'left'; c.fillText('Zweiteilung in Zeitlupe (ein Bakterium):', 16, A1.y + 14); /* unter der (jetzt etwas höheren) Karte */ }
      // 2) Kolonie: alle Bakterien teilen sich (Zeit wie oben im Zähler)
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const z of zellen) { x0 = Math.min(x0, z.x); x1 = Math.max(x1, z.x); y0 = Math.min(y0, z.y); y1 = Math.max(y1, z.y); }
      const zs = Math.min(area.w * .8 / (x1 - x0 + 2.4), area.h * .8 / (y1 - y0 + 2.4), Math.min(W, H) * .16); cam.s += (zs - cam.s) * Math.min(1, dt * 2); cam.x += ((x0 + x1) / 2 - cam.x) * Math.min(1, dt * 2); cam.y += ((y0 + y1) / 2 - cam.y) * Math.min(1, dt * 2);
      M.bildfeld(c, area.x + 10, area.y, area.w - 20, area.h - 10, () => { c.fillStyle = M.alpha(M.fach('bio'), .05); c.fillRect(area.x, area.y, area.w, area.h); });
      c.fillStyle = M.farbe('muted'); c.font = '13px ' + SCHRIFT; c.textAlign = 'left'; c.fillText('Kolonie: Aus einem Bakterium werden viele.', area.x + 22, area.y + 20);
      c.save(); L.rr(c, area.x + 10, area.y, area.w - 20, area.h - 10, 14); c.clip(); c.translate(area.x + area.w / 2, area.y + area.h / 2 + 6); c.scale(cam.s, cam.s); c.translate(-cam.x, -cam.y); for (const z of zellen) miniBak(c, z.x, z.y, z.a, p, .22); c.restore();
      const n = anzahl(); kasten(c, 14, 14, Math.min(A1.w - 28, 440), `⏱ ${zeit2txt(tmin)}   ·   Bakterien: ${n.toLocaleString('de-DE')}`, zellen.length >= 256 && n > 256 ? 'Zu viele zum Zeichnen – die Anzahl wird weiter berechnet.' : (laeuft ? 'Tippe auf das Bild zum Anhalten.' : 'Tippe auf das Bild oder auf ▶ Start.'), '#4ade80');
      // 3) Wachstumskurve mit Gitter und Werten
      const D = breit ? { x: W * .64, y: H * .12, w: W * .32, h: H * .66 } : { x: 64, y: H * .66, w: W - 90, h: H * .24 }, tmax = Math.max(120, Math.ceil(tmin / 60) * 60), n2 = Math.pow(2, tmax / 20);
      const nmax = (() => { const z = Math.max(8, n) / 4, e = Math.pow(10, Math.floor(Math.log10(z))); for (const f of [1, 2, 5, 10]) if (f * e >= z) return 4 * f * e; return 40 * e; })(); /* vier gleiche Schritte mit ganzzahliger Teilung (2, 4, 6, 8 · 5, 10, 15, 20 …) */
      M.karte(c, D.x - 58, D.y - 46, D.w + 72, D.h + 96, { streifen: false });
      c.fillStyle = tx; c.font = '700 16px ' + SCHRIFT; c.textAlign = 'left'; c.fillText('Wachstumskurve', D.x - 44, D.y - 24);
      const X = t => D.x + t / tmax * D.w, Y = q => D.y + D.h - q / nmax * D.h;
      c.lineWidth = 1; c.font = '12px ' + SCHRIFT;
      for (let i = 0; i <= 4; i++) { const q = nmax * i / 4, y = Y(q); c.strokeStyle = d ? 'rgba(148,163,184,.25)' : 'rgba(100,116,139,.22)'; c.beginPath(); c.moveTo(D.x, y); c.lineTo(D.x + D.w, y); c.stroke(); c.fillStyle = tx; c.textAlign = 'right'; c.fillText(q.toLocaleString('de-DE'), D.x - 6, y + 4); }
      const dtx = tmax <= 180 ? 20 : 60; for (let t = 0; t <= tmax; t += dtx) { const x = X(t); c.strokeStyle = d ? 'rgba(148,163,184,.2)' : 'rgba(100,116,139,.18)'; c.beginPath(); c.moveTo(x, D.y); c.lineTo(x, D.y + D.h); c.stroke(); if (t % 60 === 0) { c.fillStyle = tx; c.textAlign = 'center'; c.fillText(String(t), x, D.y + D.h + 16); } }
      c.strokeStyle = d ? '#cbd5e1' : '#334155'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(D.x, D.y); c.lineTo(D.x, D.y + D.h); c.lineTo(D.x + D.w, D.y + D.h); c.stroke();
      c.fillStyle = tx; c.font = '13px ' + SCHRIFT; c.textAlign = 'center'; c.fillText('Zeit in min', D.x + D.w / 2, D.y + D.h + 34); c.save(); c.translate(D.x - 46, D.y + D.h / 2); c.rotate(-Math.PI / 2); c.fillText('Anzahl der Bakterien', 0, 0); c.restore();
      // gestrichelt: so geht es weiter, wenn die Bedingungen gut bleiben
      c.save(); c.beginPath(); c.rect(D.x, D.y - 2, D.w + 2, D.h + 4); c.clip(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(22,163,74,.45)'; c.lineWidth = 2; c.beginPath(); for (let t = 0; t <= tmax; t += 2) { const y = Y(Math.pow(2, t / 20)); if (t) c.lineTo(X(t), y); else c.moveTo(X(t), y); } c.stroke(); c.restore();
      c.strokeStyle = '#16a34a'; c.lineWidth = 2.8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(0), Y(1)); for (let t = 20; t <= tmin; t += 20) { c.lineTo(X(t), Y(Math.pow(2, t / 20 - 1))); c.lineTo(X(t), Y(Math.pow(2, t / 20))); } c.lineTo(X(tmin), Y(n)); c.stroke();
      c.fillStyle = '#16a34a'; for (let t = 0; t <= tmin; t += 20) { c.beginPath(); c.arc(X(t), Y(Math.pow(2, t / 20)), 3.5, 0, TAU); c.fill(); }
      if (tmin > 0) { const lx = X(tmin), ly = Y(n); pille(c, Math.min(lx + 8, D.x + D.w - 90), Math.max(D.y + 12, ly - 16), n.toLocaleString('de-DE'), '#16a34a'); }
      c.fillStyle = M.farbe('muted'); c.font = '12px ' + SCHRIFT; c.textAlign = 'left'; c.fillText('gestrichelt: Verdopplung alle 20 min geht weiter', D.x - 44, D.y + D.h + 54); void n2; };
    const malVirus = (W, H) => { hgMikro(c, W, H, ['#f5f3ff', '#cfc8e8'], ['#1e1b2e', '#0c0a14']); const G = vGeo(), hl = id => an.has('v_' + id) || (gewaehlt && gewaehlt.id === id);
      virusMalen(c, G.cx, G.cy, G.R, zeit * .15, { hl, zeit });
      const anker = [], pk = { spikes: [Math.cos(-.8) * 1.22, Math.sin(-.8) * 1.22], huelle: [Math.cos(2.4) * .94, Math.sin(2.4) * .94], kapsid: [.62, .1], erbgut: [-.2, .1] };
      for (const t of VT) if (namen || an.has('v_' + t.id)) anker.push({ x: G.cx + pk[t.id][0] * G.R, y: G.cy + pk[t.id][1] * G.R, text: t.name, farbe: t.farbe });
      beschriften(c, anker, G.cx, G.cx - G.R * 1.35 - 12, G.cx + G.R * 1.35 + 12, 30, H - 30);
      c.fillStyle = M.farbe('text'); c.fillRect(W - 24 - G.R, H - 24, G.R, 5); c.font = '600 14px ' + SCHRIFT; c.textAlign = 'right'; c.fillText('50 nm = 0,00005 mm', W - 24, H - 32);
      M.text(c, 'Modell eines Virus mit Hülle, Durchmesser ca. 100 nm – im Schnitt (Form der Kapside je nach Virus verschieden)', 14, 24, { stufe: 'hinweis', halo: true });
      if (gewaehlt) infoTafel(c, W, H, gewaehlt.name, gewaehlt.farbe, gewaehlt.info); };
    const malVermehrung = (W, H, dt) => { hgMikro(c, W, H, ['#fdf6f0', '#e8d5c4'], ['#2a1f1a', '#0f0a08']);
      if (spielt) { phaseT = Math.min(4, phaseT + dt / 7); if (phaseT >= 4) spielt = false; }
      const ph = Math.min(3, Math.floor(phaseT)), q = phaseT >= 4 ? 1 : phaseT - ph; if (q > .4) phasenGesehen.add(ph); if (ph !== phAnz) { phAnz = ph; phWahl.setze(ph); }
      const R = Math.min(W, H) * .05, vx = W * .36, top = x => H * .44 + Math.pow((x - W / 2) / W, 2) * H * .5;
      let dip = 0; if (ph === 1) dip = q < .35 ? ease(q / .35) * R * 2.8 : q < .5 ? (1 - ease((q - .35) / .15)) * R * 2.8 : 0;
      const neu = Array.from({ length: 8 }, (_, i) => ({ x: W * (.12 + i * .057), y: H * (.6 + (i % 3) * .08) }));
      // Knospung: Das neue Kapsid drückt die Membran nach außen; die Membran umhüllt es und schnürt sich ab
      const Rv = R * .8, vpos = i => { const n = neu[i], qi = L.clamp((q - i * .07) / .4, 0, 1); let x = n.x, y;
        if (qi < .45) y = lerp(n.y, top(x) + Rv * 1.1, ease(qi / .45)); else if (qi < .85) y = top(x) + Rv * 1.1 - ease((qi - .45) / .4) * Rv * 2.5; else { y = top(x) - Rv * 1.4 - (qi - .85) * H * 1.2; x += (qi - .85) * (i % 2 ? 1 : -1) * W * .3; }
        return { x, y, qi }; };
      const bulge = x => { if (ph !== 3) return 0; let b = 0; neu.forEach((n, i) => { const V = vpos(i); if (V.qi > .45 && V.qi < .85) { const h0 = top(V.x) - V.y + Rv * 1.02; if (h0 > 0) b = Math.max(b, h0 * Math.exp(-(((x - V.x) / (Rv * .95)) ** 2))); } }); return b; };
      const memY = x => top(x) + dip * Math.exp(-(((x - vx) / (R * 1.6)) ** 2)) - bulge(x);
      // Wirtszelle
      c.beginPath(); for (let i = 0; i <= 120; i++) { const x = W * i / 120; c.lineTo(x, memY(x)); } c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      const gz = c.createLinearGradient(0, H * .4, 0, H); gz.addColorStop(0, '#fbe6da'); gz.addColorStop(1, '#e9b79e'); c.fillStyle = gz; c.fill();
      if (ph === 3) { c.fillStyle = `rgba(60,30,20,${q * .3})`; c.fill(); }
      rundZ(c, 46, '150,70,50', .36, 8); c.strokeStyle = '#b45309'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fde68a'; c.lineWidth = 4; c.stroke(); /* Plasma unter der Membran dunkler; Membran als Doppelschicht */
      /* Wirtszelle plastisch wie im Zellbaukasten: Zellkern mit Kernhülle und Poren, raues ER, Mitochondrien, Golgi-Apparat */
      { const S = Math.min(W * .62, H * 1.05), kx = W * .68, ky = H * .86, pxE = 1 / S; c.save(); c.translate(kx, ky); c.scale(S, S);
        erMalen(c, 0, 0, [.26, .31], 3.3, 5.6, pxE, false, true); kernMalen(c, 0, 0, .2, pxE, false);
        mitoMalen(c, .42, -.22, -.3, .2, .09, pxE, false); mitoMalen(c, -.86, .05, -.8, .18, .085, pxE, false); golgiMalen(c, -.36, -.02, 2.6, .09, pxE, false, zeit); c.restore();
        pille(c, Math.min(W - 190, kx + S * .24), ky + S * .05, 'Zellkern der Wirtszelle', ZTM.kern.farbe); }
      c.fillStyle = '#4c1d95'; for (const p of B_RIBO) { const x = W * (.12 + (p[0] + 1.1) / 2.2 * .45), y = H * (.62 + (p[1] + .22) / .44 * .3); c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
      // Rezeptoren
      for (let x = W * .06; x < W; x += W * .06) { const y = memY(x), nah = Math.abs(x - vx) < W * .03 && ph === 0 && q > .75; c.strokeStyle = nah ? '#2563eb' : '#60a5fa'; c.lineWidth = nah ? 4 : 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 10); c.lineTo(x - 6, y - 17); c.moveTo(x, y - 10); c.lineTo(x + 6, y - 17); c.stroke(); }
      // Virus
      if (ph === 0) virusMalen(c, vx + Math.sin(q * 6) * R * .5 * (1 - q), lerp(H * .1, top(vx) - R * 1.3, ease(q / .8)), R, zeit * .3, { zeit });
      if (ph === 1) { if (q < .35) virusMalen(c, vx, top(vx) - R * 1.3 + dip, R, 0, { zeit });
        else if (q < .75) { const yv = top(vx) + R * 1.6 + ease((q - .35) / .4) * H * .12, fade = q < .5 ? 1 : 1 - (q - .5) / .25; c.beginPath(); c.arc(vx, yv, R * 1.45, 0, TAU); c.strokeStyle = `rgba(217,119,6,${fade})`; c.lineWidth = 3; c.stroke(); virusMalen(c, vx, yv, R, 0, { zeit, huelle: q < .55 }); }
        else { const yv = top(vx) + R * 1.6 + H * .12, k = (q - .75) / .25; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.fillStyle = `rgba(59,130,246,${1 - k})`; c.beginPath(); c.arc(vx + Math.cos(a) * R * (.5 + k * 1.5), yv + Math.sin(a) * R * (.5 + k * 1.5), R * .12, 0, TAU); c.fill(); }
          c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 40; i++) { const x = lerp(vx, W * .5, k) - R + i / 40 * R * 2, y = lerp(yv, H * .66, k) + Math.sin(i * .6 + zeit * 4) * 5; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } }
      if (ph === 2) { const zs = L.zufall(5), nr = 1 + Math.floor(ease(q / .6) * 7);
        for (let i = 0; i < nr; i++) { const x0 = W * (.3 + zs() * .3), y0 = H * (.58 + zs() * .25); c.strokeStyle = '#dc2626'; c.lineWidth = 2.5; c.beginPath(); for (let j = 0; j <= 24; j++) { const x = x0 + j * 2.4, y = y0 + Math.sin(j * .7 + zeit * 3 + i) * 4; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
        const np = Math.floor(q * 60); c.fillStyle = '#3b82f6'; for (let i = 0; i < np; i++) { c.beginPath(); c.arc(W * (.1 + zs() * .5) + Math.sin(zeit * 2 + i) * 3, H * (.56 + zs() * .36), 3, 0, TAU); c.fill(); }
        const nk = Math.floor(L.clamp((q - .3) / .6, 0, 1) * 8); for (let i = 0; i < nk; i++) virusMalen(c, neu[i].x, neu[i].y, R * .8, zeit * .2 + i, { zeit, huelle: false }); }
      if (ph === 3) neu.forEach((n, i) => { const V = vpos(i); virusMalen(c, V.x, V.y, Rv, zeit * .2 + i, { zeit, huelle: V.qi > .5 && top(V.x) - V.y > -Rv * .2 || V.qi >= .85 }); });
      // Phasenanzeige
      const bw = Math.min(W - 28, 560); kasten(c, 14, 14, bw, `${ph + 1}. ${B_PHASEN[ph][0]}`, B_PHASEN[ph][1], '#fca5a5');
      for (let i = 0; i < 4; i++) { const x = W - 30 - (3 - i) * 26; c.beginPath(); c.arc(x, 30, 9, 0, TAU); c.fillStyle = i < ph ? '#16a34a' : i === ph ? '#f59e0b' : 'rgba(148,163,184,.6)'; c.fill(); }
      c.fillStyle = M.farbe('text'); c.font = '13px ' + SCHRIFT; c.textAlign = 'right'; c.fillText(spielt ? 'Tippen = anhalten' : 'Tippen = abspielen', W - 16, 56); };
    const malGroesse = (W, H) => { hgMikro(c, W, H, ['#f8fafc', '#d5dde8'], ['#1e293b', '#0b1220']); const d = L.dunkel(), tx = M.farbe('text');
      const D = Math.min(H * .58, W * .34), zx = W * .24, zy = H * .5;
      c.beginPath(); c.ellipse(zx, zy, D / 2, D / 2 * .9, 0, 0, TAU); const g = c.createRadialGradient(zx - D * .15, zy - D * .15, 5, zx, zy, D / 2); g.addColorStop(0, '#fff7f3'); g.addColorStop(1, '#f2c9b8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#d97706'; c.lineWidth = 2.5; c.stroke();
      kernMalen(c, zx - D * .08, zy, D * .15, 1, false);
      const bx = zx + D * .28, by = zy + D * .18, bl = D / 10; c.save(); c.translate(bx, by); c.scale(bl, bl); miniBak(c, 0, 0, .3, 0, .22); c.restore();
      c.fillStyle = tx; c.font = '700 16px ' + SCHRIFT; c.textAlign = 'center'; c.fillText('Tierzelle ≈ 20 µm', zx, zy - D / 2 * .9 - 14);
      const mx = W * .7, my = H * .42, mr = Math.min(W * .22, H * .3);
      c.strokeStyle = 'rgba(100,116,139,.8)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(bx, by - 6); c.lineTo(mx - mr * .7, my - mr * .7); c.moveTo(bx, by + 6); c.lineTo(mx - mr * .7, my + mr * .7); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(bx, by, bl * .8, 0, TAU); c.stroke();
      c.save(); c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fillStyle = d ? '#14251b' : '#eef7ea'; c.fill(); c.clip(); const bs = mr * .55; c.translate(mx - mr * .15, my); c.scale(bs, bs); bakteriumMalen(c, bs, zeit, () => false, 1 / bs); c.restore();
      c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.strokeStyle = '#475569'; c.lineWidth = 4; c.stroke();
      const vr = bs * 2 / 20 / 2; virusMalen(c, mx + mr * .45, my - mr * .55, Math.max(2.5, vr), zeit, { zeit }); pille(c, mx + mr * .45 + 10, my - mr * .55, 'Virus ≈ 0,1 µm', '#dc2626');
      c.fillStyle = tx; c.font = '700 16px ' + SCHRIFT; c.textAlign = 'center'; c.fillText('Lupe ' + Math.round(2 * bs / bl) + '×: Bakterium ≈ 2 µm', mx, my + mr + 24);
      c.font = '15px ' + SCHRIFT; c.textAlign = 'left'; const zeilen = ['Wäre das Bakterium so groß wie ein Fußball (22 cm), dann wäre die Tierzelle etwa 2,2 m groß und das Virus nur etwa 1 cm.', 'Lichtmikroskop: Zellen gut sichtbar, Bakterien gerade noch – Viren nur im Elektronenmikroskop.'];
      let y = H - 58; for (const z of zeilen) { umbruch(c, z, 16, y, W - 32, 19); y += 24; } };
    v.loop(dt => { zeit += dt; const W = C.w, H = C.h; c.clearRect(0, 0, W, H);
      if (ansicht === 'bakterium') malBakterium(W, H); else if (ansicht === 'teilung') malTeilung(W, H, dt); else if (ansicht === 'virus') malVirus(W, H); else if (ansicht === 'vermehrung') malVermehrung(W, H, dt); else malGroesse(W, H); });
    const listeB = teilListe(BT, an, gesehen, t => { gewaehlt = t; gesehen.add(t.id); an.add(t.id); listeB.neu(); v.aktualisiere(); });
    const VTl = VT.map(t => Object.assign({}, t, { id: 'v_' + t.id }));
    const listeV = teilListe(VTl, an, gesehen, t => { gewaehlt = VTM[t.id.slice(2)]; gesehen.add(t.id); an.add(t.id); listeV.neu(); v.aktualisiere(); });
    const boxB = h('div', {}, v.titel('Bakterium (Kästchen = markieren)'), listeB), boxV = h('div', {}, v.titel('Virus (Kästchen = markieren)'), listeV);
    const boxT = h('div', {}, v.titel('Zellteilung'), h('div', { class: 'reihe' }, v.knopf('▶ Start / ⏸ Pause', () => { laeuft = !laeuft; if (tmin >= 600) zuruecksetzen(); }), v.knopf('↺ Von vorn', zuruecksetzen)),
      v.text('Tempo (Minuten pro Sekunde):'), v.wahl([[5, '5'], [10, '10'], [30, '30'], [60, '60']], tempo, w => { tempo = w; }));
    const phWahl = v.wahl(B_PHASEN.map((p, i) => [i, (i + 1) + '. ' + p[0]]), 0, w => { phaseT = w; spielt = true; });
    const boxP = h('div', {}, v.titel('Virusvermehrung'), phWahl, h('div', { class: 'reihe' }, v.knopf('▶ Abspielen / ⏸', () => { spielt = !spielt; if (spielt && phaseT >= 4) phaseT = 0; }), v.knopf('↺ Von vorn', () => { phaseT = 0; spielt = true; })));
    const zeigeBoxen = () => { boxB.style.display = ansicht === 'bakterium' ? '' : 'none'; boxV.style.display = ansicht === 'virus' ? '' : 'none'; boxT.style.display = ansicht === 'teilung' ? '' : 'none'; boxP.style.display = ansicht === 'vermehrung' ? '' : 'none'; };
    const ansWahl = v.wahl([['bakterium', '🦠 Bakterium'], ['teilung', '➗ Zellteilung'], ['virus', '🧬 Virus'], ['vermehrung', '🔁 Virusvermehrung'], ['groesse', '📏 Größenvergleich']], ansicht, w => { ansicht = w; ansichtenGesehen.add(w); gewaehlt = null; zeigeBoxen(); });
    v.regler.append(v.titel('Ansicht'), ansWahl, h('div', { class: 'reihe' }, v.knopf('🏷 Alle Namen an/aus', () => { namen = !namen; })), boxB, boxV, boxT, boxP);
    zeigeBoxen();
    v.schritte([
      { text: '<b>Bakterium:</b> Tippe auf das Erbgut, die Plasmide und die Geißel. Wo liegt das Erbgut – hat das Bakterium einen Zellkern?', pruef: () => ['dna', 'plasmid', 'geissel'].every(k => gesehen.has(k)) },
      { text: 'Wähle <b>➗ Zellteilung</b> und starte. Wie viele Bakterien sind es nach 1 Stunde, nach 2 und nach 3 Stunden? Notiere die Werte.', ziel: 'Lass die Zeit bis 3 Stunden laufen.', pruef: () => tmin >= 180 },
      { text: '<b>🧬 Virus:</b> Tippe auf Oberflächeneiweiße, Hülle, Kapsid und Erbgut. Was fehlt dem Virus im Vergleich zum Bakterium?', pruef: () => ['spikes', 'huelle', 'kapsid', 'erbgut'].every(k => gesehen.has('v_' + k)) },
      { text: '<b>🔁 Virusvermehrung:</b> Spiele alle vier Phasen ab. Warum kann sich ein Virus nicht allein vermehren?', ziel: 'Alle vier Phasen ansehen.', pruef: () => phasenGesehen.size >= 4 },
      { text: '<b>📏 Größenvergleich:</b> Wie viel kleiner ist ein Virus als ein Bakterium? Vergleiche dann in der 📊 Auswertung.', pruef: () => ansichtenGesehen.has('groesse') }]);
    v.live = true;
    v.auswertung(() => { const punkte = []; for (let t = 0; t <= Math.max(tmin, 0) && t <= 600; t += 20) punkte.push([t, Math.pow(2, t / 20)]);
      return [v.tabelle(['Merkmal', 'Bakterium', 'Virus'], [['Aufbau', 'Zelle mit Zellwand, Zellmembran, Plasma, Ring-DNA, Ribosomen', 'keine Zelle: Erbgut in einer Eiweißhülle (Kapsid), manchmal mit Hülle'], ['Größe', 'ca. 1–5 µm (Lichtmikroskop)', 'ca. 0,02–0,3 µm (nur Elektronenmikroskop)'], ['eigener Stoffwechsel', 'ja', 'nein'], ['Vermehrung', 'selbstständig durch Zweiteilung', 'nur in einer Wirtszelle'], ['Lebewesen?', 'ja', 'nein – gilt nicht als Lebewesen'], ['Mittel bei Krankheit', 'Antibiotika', 'Antibiotika wirken nicht; Impfung schützt vorbeugend']]),
        v.tabelle(['Zeit', 'Anzahl Bakterien'], [0, 60, 120, 180, 240, 300].filter(t => t <= tmin).map(t => [zeit2txt(t), Math.pow(2, t / 20).toLocaleString('de-DE')])),
        punkte.length > 1 ? v.diagramm({ xLabel: 'Zeit in min', yLabel: 'Anzahl', reihen: [{ name: 'Bakterien (Verdopplung alle 20 min)', farbe: '#16a34a', punkte }] }) : v.text('Starte die Zellteilung, um die Wachstumskurve zu sehen.'),
        v.merke('Merke:', 'Bakterien sind einzellige Lebewesen ohne Zellkern; bei guten Bedingungen verdoppeln sie sich etwa alle 20 Minuten (exponentielles Wachstum – bis Nährstoffe fehlen und Abfallstoffe es bremsen). Viren sind viel kleiner, haben keinen eigenen Stoffwechsel und vermehren sich nur in Wirtszellen: Anheften, Eindringen, Vermehrung, Freisetzung.')]; });
    v.intern = { BT, VT, zustand: () => ({ ansicht, tmin, anzahl: anzahl(), gezeichnet: zellen.length, phaseT, phasen: [...phasenGesehen] }), trefferB, trefferV,
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansWahl.setze(ansicht); ansichtenGesehen.add(ansicht); zeigeBoxen(); } if (o.tmin != null) tmin = o.tmin; if (o.laeuft != null) laeuft = o.laeuft; if (o.tempo) tempo = o.tempo; if (o.phaseT != null) phaseT = o.phaseT; if (o.spielt != null) spielt = o.spielt; if (o.alle) { BT.forEach(t => an.add(t.id)); VT.forEach(t => an.add('v_' + t.id)); } if (o.namen != null) namen = o.namen; } };
  }
});

// =====================================================================
// 4  Blutgefäße und Blut: Arterie, Vene (mit Venenklappen, Muskelpumpe), Kapillare (Gasaustausch)
// =====================================================================
const GT = [
  { id: 'rbc', name: 'Rote Blutkörperchen', farbe: '#dc2626', info: 'scheibenförmig, in der Mitte eingedellt, ohne Zellkern. Sie enthalten den roten Blutfarbstoff Hämoglobin und transportieren Sauerstoff. Etwa 5 Millionen in 1 mm³ Blut.', anz: 'ca. 4,5–5,5 Millionen', aufg: 'Sauerstofftransport' },
  { id: 'wbc', name: 'Weiße Blutkörperchen', farbe: '#a855f7', info: 'größer als die roten, mit Zellkern. Sie wehren Krankheitserreger ab, z. B. indem sie Bakterien umfließen und auflösen. Sie können die Blutbahn verlassen. Etwa 4000–10 000 in 1 mm³.', anz: 'ca. 4000–10 000', aufg: 'Abwehr von Krankheitserregern' },
  { id: 'plt', name: 'Blutplättchen', farbe: '#eab308', info: 'winzige Zellbruchstücke ohne Kern. Bei einer Verletzung verkleben sie und starten die Blutgerinnung – die Wunde wird verschlossen. Etwa 150 000–400 000 in 1 mm³.', anz: 'ca. 150 000–400 000', aufg: 'Blutgerinnung, Wundverschluss' },
  { id: 'plasma', name: 'Blutplasma', farbe: '#f59e0b', info: 'gelbliche Flüssigkeit, etwas mehr als die Hälfte des Blutes, zu etwa 90 % Wasser. Es transportiert gelöste Nährstoffe, Salze, Hormone, Abfallstoffe, Kohlenstoffdioxid und Wärme.', anz: '–', aufg: 'Transport gelöster Stoffe und Wärme' },
  { id: 'innen', name: 'Innenschicht (Endothel)', farbe: '#0ea5e9', info: 'glatte, dünne Zellschicht, die jedes Blutgefäß innen auskleidet – das Blut fließt mit wenig Reibung. Die Kapillarwand besteht nur aus dieser einen Zellschicht.' },
  { id: 'muskel', name: 'Muskelschicht', farbe: '#e11d48', info: 'ringförmige glatte Muskeln und elastische Fasern. Bei Arterien besonders dick: Sie halten dem hohen Druck jedes Herzschlags stand und federn die Druckwelle (Puls) ab. Bei Venen ist sie dünn.' },
  { id: 'aussen', name: 'Außenschicht (Bindegewebe)', farbe: '#65a30d', info: 'festes Bindegewebe, das das Gefäß im umliegenden Gewebe verankert.' },
  { id: 'klappe', name: 'Venenklappen', farbe: '#06b6d4', info: 'taschenförmige Klappen in den Venen. Sie lassen das Blut nur in Richtung Herz fließen und verhindern, dass es zurücksackt – z. B. in den Beinen.' },
  { id: 'skelett', name: 'Skelettmuskeln (Muskelpumpe)', farbe: '#be123c', info: 'Wenn sich die Beinmuskeln zusammenziehen, drücken sie die Venen zusammen. Weil die Klappen nur eine Richtung zulassen, wird das Blut zum Herzen gepresst. Bewegung hilft also dem Blutkreislauf.' },
  { id: 'gewebe', name: 'Gewebezellen', farbe: '#14b8a6', info: 'Körperzellen rund um die Kapillaren. Sie erhalten Sauerstoff und Nährstoffe aus dem Blut und geben Kohlenstoffdioxid und andere Abfallstoffe ab.' }
];
const GTM = Object.fromEntries(GT.map(t => [t.id, t]));
const GEF = { arterie: { name: 'Arterie (Schlagader)', info: 'führt Blut vom Herzen weg (im Körperkreislauf sauerstoffreich, hellrot). Dicke, elastische Muskelwand wegen des hohen Drucks; der Puls ist fühlbar.' },
  vene: { name: 'Vene', info: 'führt Blut zum Herzen hin (im Körperkreislauf sauerstoffarm, dunkelrot). Dünne Wand, weiter Innenraum, niedriger Druck; Venenklappen verhindern den Rückfluss.' },
  kapillare: { name: 'Kapillare (Haargefäß)', info: 'so eng, dass die roten Blutkörperchen nur einzeln hindurchpassen. Die Wand ist nur eine Zellschicht dünn – hier findet der Stoffaustausch mit den Körperzellen statt.' } };
const rbcFarbe = o2 => mischen('#7f1d3a', '#ef3b3b', L.clamp(o2, 0, 1));
function rbcMalen(c, x, y, d, kipp, o2, hl) { const rx = d / 2, ry = Math.max(d * .16, d / 2 * Math.abs(Math.cos(kipp))), f = rbcFarbe(o2);
  c.save(); c.translate(x, y); c.rotate(kipp * .3); if (hl) { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); const g = c.createRadialGradient(0, 0, rx * .1, 0, 0, rx); g.addColorStop(0, mischen('#7f1d3a', '#ff8a8a', L.clamp(o2, 0, 1))); g.addColorStop(.55, f); g.addColorStop(1, mischen('#4c0519', '#b91c1c', o2)); c.fillStyle = g; c.fill();
  c.beginPath(); c.ellipse(0, 0, rx * .5, ry * .5, 0, 0, TAU); const gd = c.createLinearGradient(0, -ry * .5, 0, ry * .5); gd.addColorStop(0, 'rgba(70,0,15,.4)'); gd.addColorStop(.55, 'rgba(70,0,15,.05)'); gd.addColorStop(1, 'rgba(255,205,205,.4)'); c.fillStyle = gd; c.fill(); /* Delle der beidseitig eingedellten Scheibe: oben Schatten, unten Licht */
  c.strokeStyle = 'rgba(255,235,235,.5)'; c.lineWidth = Math.max(1, rx * .11); c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, rx * .82, ry * .82, 0, Math.PI * 1.08, Math.PI * 1.55); c.stroke(); c.strokeStyle = 'rgba(60,0,12,.45)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke(); c.restore(); }
function wbcMalen(c, x, y, r, t, hl) { c.save(); c.translate(x, y);
  const P = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, f = 1 + .08 * Math.sin(i * 3 + t * 2); return [Math.cos(a) * r * f, Math.sin(a) * r * f]; }); glatt(c, P);
  const g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#faf5ff'); g.addColorStop(1, '#d8c8ee'); if (hl) { c.strokeStyle = 'rgba(233,213,255,.3)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(233,213,255,.5)'; c.lineWidth = 5; c.stroke(); } c.fillStyle = g; c.fill(); c.strokeStyle = '#8b5cf6'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = 'rgba(167,139,250,.35)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(Math.cos(i * 2.4) * r * .7 * ((i % 3 + 1) / 3), Math.sin(i * 2.4) * r * .7 * ((i % 3 + 1) / 3), r * .05, 0, TAU); c.fill(); }
  c.fillStyle = '#6d28d9'; [[-.3, -.1], [.05, -.25], [.3, .05]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a * r, b * r, r * .24, r * .18, a * 2, 0, TAU); c.fill(); }); c.restore(); }
function pltMalen(c, x, y, r, a, hl) { c.save(); c.translate(x, y); c.rotate(a); glatt(c, [[-r, 0], [-r * .3, -r * .7], [r * .6, -r * .5], [r, r * .2], [r * .2, r * .7], [-r * .6, r * .5]]); c.fillStyle = hl ? '#fde047' : '#e9c46a'; c.fill(); c.strokeStyle = '#a16207'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(126,34,206,.45)'; c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fill(); c.restore(); }

L.versuch({ id: 'blutgefaesse', fach: 'biologie', bereich: 'Mensch', icon: '🩸', titel: 'Blutgefäße und Blut', jg: '7–9',
  kurz: 'Arterie, Vene und Kapillare im Längs- und Querschnitt: strömendes Blut mit roten und weißen Blutkörperchen und Blutplättchen, Puls, Venenklappen mit Muskelpumpe, Gasaustausch an den Kapillaren.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let gef = 'arterie', schnitt = 'laengs', zeit = 0, gewaehlt = null, gefInfo = true, namen = false, gas = false, pumpe = false, defekt = false, pumpZeit = 0, gasZeit = 0, quer = false;
    const an = new Set(), gesehen = new Set(), gefGesehen = new Set(['arterie']), ov = [.8, .8], MOL = [];
    let T = [];
    const zr = L.zufall(3);
    const init = () => { T = []; if (gef === 'kapillare') { for (let i = 0; i < 9; i++) T.push({ typ: 'rbc', x: i / 9 + zr() * .03, r: 0, k: 0, sp: 0 }); T.push({ typ: 'wbc', x: .55, r: 0, k: 0, sp: 0 }); for (let i = 0; i < 4; i++) T.push({ typ: 'plt', x: zr(), r: (zr() - .5) * 1.2, k: zr() * 6, sp: 1 }); return; }
      for (let i = 0; i < 70; i++) T.push({ typ: 'rbc', x: zr(), r: zr() * 1.8 - .9, k: zr() * 6, sp: (zr() - .5) * 3 });
      for (let i = 0; i < 2; i++) T.push({ typ: 'wbc', x: zr(), r: (zr() < .5 ? -1 : 1) * .72, k: 0, sp: 0 });
      for (let i = 0; i < 12; i++) T.push({ typ: 'plt', x: zr(), r: zr() * 1.8 - .9, k: zr() * 6, sp: (zr() - .5) * 2 }); };
    init();
    const puls = () => { const ph = (zeit / .85) % 1; return Math.exp(-(((ph - .12) / .08) ** 2)) + .35 * Math.exp(-(((ph - .38) / .07) ** 2)); };
    const pumpC = () => { if (!pumpe) return { c: 0, phase: 'ruhe' }; const ph = (zeit % 2.6) / 2.6; if (ph < .35) return { c: ease(ph / .35), phase: 'zieht' }; if (ph < .5) return { c: 1, phase: 'halt' }; if (ph < .85) return { c: 1 - ease((ph - .5) / .35), phase: 'erschlafft' }; return { c: 0, phase: 'ruhe' }; };
    const VK = [.3, .7];
    const geo = () => { const W = C.w, H = C.h, cy = H * .54, pu = gef === 'arterie' ? puls() : 0;
      if (gef === 'arterie') return { W, H, cy, Ri: H * .15 * (1 + .07 * pu), d1: H * .014, d2: H * .12, d3: H * .06 };
      if (gef === 'vene') return { W, H, cy, Ri: H * .2, d1: H * .01, d2: H * .03, d3: H * .035 };
      return { W, H, cy, Ri: H * .075, d1: H * .02, d2: 0, d3: H * .008 }; };
    const RiX = (G, x) => gef === 'vene' ? G.Ri * (1 - .38 * pumpC().c * Math.exp(-(((x / G.W - .5) / .13) ** 2)) + VK.reduce((s, xv) => s + .09 * Math.exp(-(((x - xv * G.W - G.Ri * .8) / (G.Ri * .55)) ** 2)), 0)) : G.Ri;
    const vel = (G, xf, r) => { const W = G.W;
      if (gef === 'arterie') return W * .16 * (.4 + 1.3 * puls()) * (1 - .75 * r * r);
      if (gef === 'kapillare') return W * .05;
      const prof = 1 - .7 * r * r; if (!pumpe) return W * .07 * prof; const P = pumpC(), seg = xf < VK[0] ? 0 : xf < VK[1] ? 1 : 2;
      if (defekt) { if (P.phase === 'zieht') return (seg === 0 ? -W * .1 : seg === 1 ? (xf < .5 ? -W * .15 : W * .15) : W * .2) * prof; if (P.phase === 'erschlafft') return (seg === 0 ? W * .02 : -W * .12) * prof; return W * .02 * prof; }
      if (P.phase === 'zieht') return (seg === 0 ? W * .005 : W * .3) * prof; if (P.phase === 'erschlafft') return (seg === 0 ? W * .18 : seg === 1 ? W * .04 : W * .015) * prof; return W * .04 * prof; };
    const qGeo = () => { const W = C.w, H = C.h, R = Math.min(W * .13, H * .3); return { W, H, R, A: [W * .19, H * .5, R], V: [W * .51, H * .5, R * 1.12], K: [W * .83, H * .5, R * .62] }; };
    const trefferL = (x, y) => { const G = geo(), d = Math.abs(y - G.cy), Ri = RiX(G, x);
      let best = null, bd = 1e9; for (const p of T) { const px = p.x * G.W, py = G.cy + p.r * Ri * (gef === 'kapillare' ? 0 : .85), dd = Math.hypot(px - x, py - y), lim = p.typ === 'wbc' ? Ri * (gef === 'kapillare' ? .9 : .2) : p.typ === 'rbc' ? Ri * (gef === 'kapillare' ? .8 : .12) : Ri * .08 + 6; if (dd < lim && dd < bd) { bd = dd; best = p.typ; } } if (best) return best;
      if (gef === 'vene') for (const xv of VK) if (Math.abs(x - (xv * G.W + Ri * .5)) < Ri * .7 && d < Ri * 1.05) return 'klappe';
      if (d < Ri) return 'plasma'; if (d < Ri + G.d1) return 'innen'; if (d < Ri + G.d1 + G.d2) return 'muskel'; if (d < Ri + G.d1 + G.d2 + G.d3 + 3) return 'aussen';
      if (gef === 'vene' && x > G.W * .3 && x < G.W * .7) return 'skelett'; if (gef === 'kapillare') return 'gewebe'; return null; };
    const trefferQ = (x, y) => { const Q = qGeo(); for (const [k, A] of [['arterie', Q.A], ['vene', Q.V], ['kapillare', Q.K]]) { const r = Math.hypot(x - A[0], y - A[1]) / A[2]; if (r > 1.02) continue; gefGesehen.add(k);
      if (k === 'arterie') return r < .45 ? 'plasma' : r < .5 ? 'innen' : r < .82 ? 'muskel' : 'aussen'; if (k === 'vene') return r < .78 ? 'plasma' : r < .82 ? 'innen' : r < .9 ? 'muskel' : 'aussen'; return r < .72 ? 'rbc' : 'innen'; } return null; };
    v.zeiger(C.cv, { down: p => { const id = schnitt === 'quer' ? trefferQ(p.x, p.y) : trefferL(p.x, p.y); gewaehlt = id ? GTM[id] : null; if (id) gesehen.add(id); v.aktualisiere(); } });
    const hlF = id => an.has(id) || (gewaehlt && gewaehlt.id === id);
    const malLaengs = (W, H, dt) => { const G = geo(), cy = G.cy, n = 72, P = pumpC();
      const bg = c.createLinearGradient(0, 0, 0, H), dkG = L.dunkel(); bg.addColorStop(0, dkG ? M.mischen('#f6e7dc', '#3a1f1a', .45) : '#f6e7dc'); bg.addColorStop(1, dkG ? M.mischen('#ead2c3', '#3a1f1a', .5) : '#ead2c3'); c.fillStyle = bg; c.fillRect(0, 0, W, H); /* Gewebe im Längsschnitt: im dunklen Design abgedunkelt (Leitfaden 5d) */
      if (gef === 'kapillare') { const z = L.zufall(8), zh = H * .16; for (const sg of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = -1; i < W / zh + 1; i++) { const x = i * zh * 1.1 + (row % 2) * zh * .55 + z() * 8, y = cy + sg * (G.Ri + G.d1 + G.d3 + 18 + zh * .55 + row * zh); if (y < -zh || y > H + zh) continue;
        c.beginPath(); rrAdd(c, x - zh * .5, y - zh * .45, zh * 1.0, zh * .9, zh * .25); const gz = c.createRadialGradient(x - zh * .2, y - zh * .2, 2, x, y, zh * .7); gz.addColorStop(0, hlF('gewebe') ? '#99f6e4' : '#fbe9e1'); gz.addColorStop(1, hlF('gewebe') ? '#14b8a6' : '#e8c3b2'); c.fillStyle = gz; c.fill(); c.strokeStyle = 'rgba(150,90,70,.5)'; c.lineWidth = 1.2; c.stroke();
        { const kx = x + z() * 6 - 3, ky = y + z() * 6 - 3, gk = c.createRadialGradient(kx - zh * .05, ky - zh * .05, 1, kx, ky, zh * .14); gk.addColorStop(0, '#cdb8f0'); gk.addColorStop(1, '#7c5cc4'); c.beginPath(); c.arc(kx, ky, zh * .14, 0, TAU); c.fillStyle = gk; c.fill(); c.strokeStyle = 'rgba(80,50,140,.45)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(70,40,120,.55)'; c.beginPath(); c.arc(kx + zh * .03, ky - zh * .02, zh * .035, 0, TAU); c.fill(); } } }
      const band = (sg, f0, f1, fill) => { c.beginPath(); for (let i = 0; i <= n; i++) { const x = W * i / n; c.lineTo(x, cy + sg * f0(x)); } for (let i = n; i >= 0; i--) { const x = W * i / n; c.lineTo(x, cy + sg * f1(x)); } c.closePath(); c.fillStyle = fill; c.fill(); };
      const r0 = x => RiX(G, x), r1 = x => r0(x) + G.d1, r2 = x => r1(x) + G.d2, r3 = x => r2(x) + G.d3;
      // Skelettmuskeln (Vene)
      // Skelettmuskeln neben der Vene: spindelförmiger Muskelbauch, an beiden Enden Sehnen; beim Zusammenziehen kürzer und dicker
      if (gef === 'vene') for (const sg of [-1, 1]) { const xa = W * .17, xb = W * .83, kz = P.c, ba = W * (.3 + .035 * kz), bb = W * (.7 - .035 * kz), dick = H * (.085 + .045 * kz), N = 60;
        const prof = x => { if (x <= ba || x >= bb) { const d = x <= ba ? (ba - x) / (ba - xa) : (x - bb) / (xb - bb); return dick * .1 * (1 - .4 * d); } const v = (x - ba) / (bb - ba); return dick * (.1 + .9 * Math.pow(Math.sin(Math.PI * v), .7)); };
        const innen = x => cy + sg * (r3(x) + 3), aussen = x => innen(x) + sg * prof(x), mitte = (x, f) => innen(x) + sg * prof(x) * f;
        const pfad = (x0, x1) => { c.beginPath(); for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; c.lineTo(x, innen(x)); } for (let i = N; i >= 0; i--) { const x = x0 + (x1 - x0) * i / N; c.lineTo(x, aussen(x)); } c.closePath(); };
        pfad(xa, xb); const gt = c.createLinearGradient(0, innen(xa), 0, aussen(xa) + sg * 4); gt.addColorStop(0, '#f8fafc'); gt.addColorStop(1, '#cbd5e1'); c.fillStyle = gt; c.fill(); c.strokeStyle = 'rgba(100,116,139,.6)'; c.lineWidth = 1; c.stroke();
        pfad(ba - W * .015, bb + W * .015); const gm = c.createLinearGradient(0, innen(W / 2), 0, aussen(W / 2)); gm.addColorStop(0, hlF('skelett') ? '#fb7185' : '#d9465a'); gm.addColorStop(.55, hlF('skelett') ? '#e11d48' : '#b4283c'); gm.addColorStop(1, '#6d1023'); c.fillStyle = gm; c.fill(); c.strokeStyle = 'rgba(80,10,25,.6)'; c.lineWidth = 1.2; c.stroke();
        c.save(); c.clip(); c.lineWidth = 1; for (let k = 1; k < 12; k++) { const f = k / 12; c.strokeStyle = k % 3 ? 'rgba(255,205,215,.25)' : 'rgba(70,5,20,.35)'; c.beginPath(); for (let i = 0; i <= N; i++) { const x = ba - W * .015 + (bb - ba + W * .03) * i / N; c.lineTo(x, mitte(x, f)); } c.stroke(); }
          const gl = c.createLinearGradient(0, innen(W / 2), 0, aussen(W / 2)); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.25, 'rgba(255,255,255,.18)'); gl.addColorStop(.45, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(0, Math.min(innen(W / 2), aussen(W / 2)) - 5, W, dick + 10); c.restore();
        if (kz > .05) for (const xs of [ba + (bb - ba) * .35, ba + (bb - ba) * .65]) L.pfeil(c, xs, aussen(xs) + sg * 4, xs, innen(xs) + sg * 6, 'rgba(255,255,255,' + (.55 * kz) + ')', 3, 10); }
      // Wandschichten
      for (const sg of [-1, 1]) {
        band(sg, r2, r3, hlF('aussen') ? rgba(GTM.aussen.farbe, .7) : '#eadfb8');
        if (G.d2 > 0) { band(sg, r1, r2, hlF('muskel') ? rgba(GTM.muskel.farbe, .85) : (gef === 'arterie' ? '#c65252' : '#c97a7a')); c.strokeStyle = 'rgba(255,225,225,.5)'; c.lineWidth = 1.2; for (let k = 1; k < 4; k++) { c.beginPath(); for (let i = 0; i <= n; i++) { const x = W * i / n; c.lineTo(x, cy + sg * (r1(x) + G.d2 * k / 4 + Math.sin(x / 14 + k) * 2)); } c.stroke(); }
          c.fillStyle = 'rgba(88,28,135,.4)'; for (let x = 8; x < W; x += 22) { const k = (Math.floor(x / 22) % 3) / 3; c.beginPath(); c.ellipse(x, cy + sg * (r1(x) + G.d2 * (.2 + k * .65)), 2, Math.max(3, G.d2 * .08), 0, 0, TAU); c.fill(); } }
        band(sg, r0, r1, hlF('innen') ? rgba(GTM.innen.farbe, .85) : '#f3c4cf'); c.fillStyle = 'rgba(91,33,182,.55)'; for (let x = 20; x < W; x += 70) { c.beginPath(); c.ellipse(x, cy + sg * (r0(x) + G.d1 * .5), Math.max(6, G.d1 * 1.6), Math.max(1.5, G.d1 * .32), 0, 0, TAU); c.fill(); }
        c.strokeStyle = 'rgba(120,60,50,.35)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= n; i++) { const x = W * i / n; c.lineTo(x, cy + sg * (r2(x) + G.d3 * (k + .5) / 3 + Math.sin(x / 9 + k * 2) * 1.5)); } c.stroke(); }
        { const ya = cy + sg * G.Ri, yb = cy + sg * (G.Ri + G.d1 + G.d2 + G.d3), gs = c.createLinearGradient(0, ya, 0, yb); gs.addColorStop(0, 'rgba(255,255,255,.2)'); gs.addColorStop(.35, 'rgba(255,255,255,0)'); gs.addColorStop(1, sg > 0 ? 'rgba(50,15,10,.38)' : 'rgba(50,15,10,.2)'); band(sg, r0, r3, gs); } } /* Gefäßwand als Röhre: zum Hohlraum hin hell, außen (vor allem unten) im Schatten */
      // Lumen mit Plasma
      c.beginPath(); for (let i = 0; i <= n; i++) { const x = W * i / n; c.lineTo(x, cy - r0(x)); } for (let i = n; i >= 0; i--) { const x = W * i / n; c.lineTo(x, cy + r0(x)); } c.closePath();
      c.fillStyle = hlF('plasma') ? 'rgba(253,224,71,.75)' : 'rgba(250,228,160,.85)'; c.fill(); c.save(); c.clip();
      { const gl = c.createLinearGradient(0, cy - G.Ri, 0, cy + G.Ri); gl.addColorStop(0, 'rgba(130,45,30,.42)'); gl.addColorStop(.2, 'rgba(130,45,30,0)'); gl.addColorStop(.42, 'rgba(255,255,255,.2)'); gl.addColorStop(.7, 'rgba(130,45,30,0)'); gl.addColorStop(1, 'rgba(130,45,30,.5)'); c.fillStyle = gl; c.fillRect(0, cy - G.Ri * 1.8, W, G.Ri * 3.6); } /* Hohlraum der Röhre: an den Wänden dunkel, in der Mitte Glanz */
      // Venenklappen
      if (gef === 'vene') VK.forEach((xv, i) => { const ziel = defekt ? 1 : !pumpe ? .85 : i === 0 ? (P.phase === 'zieht' || P.phase === 'halt' ? 0 : 1) : (P.phase === 'erschlafft' ? 0 : P.phase === 'ruhe' ? .7 : 1); ov[i] += (ziel - ov[i]) * Math.min(1, dt * 8);
        // Taschenklappe: Segel am Rand angewachsen, freier Rand zeigt zum Herzen (rechts); dahinter die Tasche
        const x0 = xv * W, Ri = G.Ri, len = Ri * (defekt ? .55 : 1.2), o = ov[i], hk = hlF('klappe'); for (const sg of [-1, 1]) {
          const wand = x => cy + sg * r0(x), tx = x0 + len, ty = cy + sg * lerp(defekt ? Ri * .45 : Ri * .04, Ri * .8, o), kx = x0 + len * .55, ky = cy + sg * lerp(Ri * .55, Ri * .97, o), dk = Ri * .07;
          // Tasche (zwischen Segel und Wand): füllt sich beim Schließen mit zurückfließendem Blut
          c.beginPath(); c.moveTo(x0, wand(x0)); c.quadraticCurveTo(kx, ky, tx, ty); for (let k = 0; k <= 10; k++) { const x = tx - (tx - x0) * k / 10; c.lineTo(x, wand(x)); } c.closePath(); const gt = c.createLinearGradient(x0, 0, tx, 0); gt.addColorStop(0, `rgba(120,20,45,${.1 + .32 * (1 - o)})`); gt.addColorStop(1, `rgba(120,20,45,${.03 + .1 * (1 - o)})`); c.fillStyle = gt; c.fill();
          // Segel als dünne, gewölbte Haut mit Dicke
          c.beginPath(); c.moveTo(x0 - dk * .5, wand(x0)); c.quadraticCurveTo(kx, ky - sg * dk, tx, ty); c.arc(tx, ty, dk * .55, sg > 0 ? -Math.PI / 2 : Math.PI / 2, sg > 0 ? Math.PI / 2 : -Math.PI / 2, sg < 0); c.quadraticCurveTo(kx + dk, ky + sg * dk * .6, x0 + dk, wand(x0)); c.closePath();
          const gk = c.createLinearGradient(x0, 0, tx, 0); gk.addColorStop(0, hk ? '#67e8f9' : '#f4b8c8'); gk.addColorStop(1, hk ? GTM.klappe.farbe : '#fde4ea'); c.fillStyle = gk; c.fill(); c.strokeStyle = hk ? '#0e7490' : 'rgba(150,60,90,.7)'; c.lineWidth = 1.2; c.stroke(); } });
      // Blutbestandteile
      for (const p of T) { let v0 = vel(G, p.x, gef === 'kapillare' ? 0 : p.r) * (p.typ === 'wbc' ? .45 : 1);
        if (gef === 'vene' && !defekt) for (let i = 0; i < 2; i++) if (ov[i] < .4 && v0 > 0 && p.x > VK[i] - .015 && p.x < VK[i] + G.Ri * 1.25 / W) v0 = 0; // geschlossene Klappe: kein Durchfluss
        p.x += v0 * dt / W; p.k += p.sp * dt; if (p.x > 1.05) p.x -= 1.1; if (p.x < -.05) p.x += 1.1;
        const x = p.x * W, Ri = r0(x), o2 = gef === 'arterie' ? 1 : gef === 'vene' ? .15 : 1 - .75 * L.clamp(p.x, 0, 1);
        if (gef === 'kapillare') { if (p.typ === 'rbc') { const w = Ri * .7, hh = Ri * .92; c.save(); c.translate(x, cy); c.beginPath(); c.moveTo(-w * .35, -hh); c.quadraticCurveTo(w * 1.05, -hh * 1.05, w * 1.05, 0); c.quadraticCurveTo(w * 1.05, hh * 1.05, -w * .35, hh); c.quadraticCurveTo(w * .1, 0, -w * .35, -hh);
            const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, mischen('#4c0519', '#b91c1c', o2)); g.addColorStop(1, rbcFarbe(o2)); c.fillStyle = g; if (hlF('rbc')) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.stroke(); } c.fill(); c.restore(); }
          else if (p.typ === 'wbc') { c.save(); c.translate(x, cy); c.scale(1.5, .95); wbcMalen(c, 0, 0, Ri * .95, zeit, hlF('wbc')); c.restore(); }
          else pltMalen(c, x, cy + p.r * Ri * .5, Ri * .14, p.k, hlF('plt')); continue; }
        const y = cy + p.r * Ri * .85, d = Ri * .2;
        if (p.typ === 'rbc') rbcMalen(c, x, y, d, p.k, o2, hlF('rbc')); else if (p.typ === 'wbc') wbcMalen(c, x, y, d * .9, zeit, hlF('wbc')); else pltMalen(c, x, y, d * .16, p.k, hlF('plt')); }
      c.restore();
      // Gasaustausch
      if (gef === 'kapillare' && gas) { gasZeit += dt; const wand = G.Ri + G.d1 + G.d3;
        if (Math.random() < dt * 9) { const rb = T.filter(p => p.typ === 'rbc' && p.x > .02 && p.x < .7); const p = rb[Math.floor(Math.random() * rb.length)]; if (p) MOL.push({ typ: 'o2', x: p.x * W, y: cy + (Math.random() - .5) * G.Ri, sg: Math.random() < .5 ? -1 : 1, t: 0 }); }
        if (Math.random() < dt * 7) { const sg = Math.random() < .5 ? -1 : 1; MOL.push({ typ: 'co2', x: Math.random() * W, y: cy + sg * (wand + 20 + Math.random() * H * .25), sg: -sg, t: 0 }); }
        for (let i = MOL.length - 1; i >= 0; i--) { const m = MOL[i]; m.t += dt; m.x += (Math.random() - .5) * 40 * dt + W * .01 * dt; m.y += m.sg * 38 * dt + (Math.random() - .5) * 30 * dt;
          const dd = Math.abs(m.y - cy); if (m.t > 4 || (m.typ === 'o2' && dd > wand + H * .3) || (m.typ === 'co2' && dd < G.Ri * .4)) { MOL.splice(i, 1); continue; }
          c.save(); c.translate(m.x, m.y); if (m.typ === 'o2') { c.fillStyle = '#ef4444'; c.beginPath(); c.arc(-3, 0, 4, 0, TAU); c.arc(3, 0, 4, 0, TAU); c.fill(); c.strokeStyle = '#7f1d1d'; c.lineWidth = 1; c.stroke(); }
          else { c.fillStyle = '#ef4444'; c.beginPath(); c.arc(-6, 0, 3.5, 0, TAU); c.arc(6, 0, 3.5, 0, TAU); c.fill(); c.fillStyle = '#334155'; c.beginPath(); c.arc(0, 0, 4.2, 0, TAU); c.fill(); } c.restore(); }
        c.globalAlpha = .75; L.pfeil(c, W * .2, cy - wand + 6, W * .2, cy - wand - 70, '#ef4444', 6, 18); L.pfeil(c, W * .8, cy - wand - 70, W * .8, cy - wand + 6, '#475569', 6, 18); L.pfeil(c, W * .2, cy + wand - 6, W * .2, cy + wand + 70, '#ef4444', 6, 18); c.globalAlpha = 1;
        pille(c, W * .2 + 12, cy - wand - 50, 'O₂ ins Gewebe', '#ef4444'); pille(c, W * .8 + 12, cy - wand - 50, 'CO₂ ins Blut', '#475569'); }
      // Fließrichtung, Beschriftung
      L.pfeil(c, W * .04, cy, W * .12, cy, 'rgba(15,23,42,.45)', 4, 14); pille(c, W * .02, cy - 22, gef === 'arterie' ? 'vom Herzen weg ➜' : gef === 'vene' ? 'zum Herzen hin ➜' : 'Blutfluss ➜', gef === 'arterie' ? '#ef4444' : gef === 'vene' ? '#3b82f6' : '#f59e0b');
      const anker = [], pkt = id => { const p = T.find(q => q.typ === id); if (p) return [p.x * W, cy + (gef === 'kapillare' ? (id === 'plt' ? p.r * G.Ri * .5 : 0) : p.r * r0(p.x * W) * .85)];
        const x = W * .18; switch (id) { case 'plasma': return [W * .62, cy + G.Ri * .5]; case 'innen': return [x, cy - r0(x) - G.d1 / 2]; case 'muskel': return [W * .3, cy - r1(W * .3) - G.d2 / 2]; case 'aussen': return [W * .42, cy - r2(W * .42) - G.d3 / 2]; case 'klappe': return [VK[1] * W + G.Ri * .6, cy - G.Ri * .6]; case 'skelett': return [W * .5, cy + r3(W * .5) + H * .06]; case 'gewebe': return [W * .55, cy + G.Ri + 60]; } return null; };
      for (const t of GT) { if (!(namen || an.has(t.id))) continue; if (t.id === 'muskel' && gef === 'kapillare') continue; if ((t.id === 'klappe' || t.id === 'skelett') && gef !== 'vene') continue; if (t.id === 'gewebe' && gef !== 'kapillare') continue; const q = pkt(t.id); if (q) anker.push({ x: q[0], y: q[1], text: t.name, farbe: t.farbe }); }
      beschriftenOU(c, anker, cy, Math.max(70, cy - r3(W / 2) - 40), Math.min(H - 20, cy + r3(W / 2) + (gef === 'vene' ? H * .12 : 40)), W);
      if (gef === 'arterie') { const pu = puls(); c.save(); c.translate(W - 50, 40); c.scale(1 + pu * .25, 1 + pu * .25); c.fillStyle = '#dc2626'; c.font = '30px ' + SCHRIFT; c.textAlign = 'center'; c.fillText('❤', 0, 10); c.restore(); M.text(c, 'Puls ≈ 70 / min', W - 50, 74, { stufe: 'leicht', al: 'center', halo: true, farbe: M.hd('#7f1d1d', '#fecaca') }); }
      if (gef === 'vene' && pumpe) pille(c, W - 230, 30, { zieht: 'Muskel zieht sich zusammen', halt: 'Muskel angespannt', erschlafft: 'Muskel erschlafft', ruhe: 'Muskel in Ruhe' }[P.phase], '#be123c');
      M.text(c, gef === 'kapillare' ? 'Kapillare ≈ 0,008 mm Durchmesser · Zeitlupe' : 'Blutzellen stark vergrößert dargestellt', W - 14, H - 12, { stufe: 'hinweis', al: 'right', halo: true, farbe: M.hd('#7c2d12', '#fde2d4') }); };
    const malQuer = (W, H) => { const Q = qGeo(); hgMikro(c, W, H, ['#f8ece4', '#e5cbbd'], ['#2a1d19', '#120b09']); const pu = puls();
      const ring = (x, y, r0, r1, fill) => { c.beginPath(); c.arc(x, y, r1, 0, TAU); c.arc(x, y, r0, 0, TAU, true); c.fillStyle = fill; c.fill('evenodd'); };
      /* Blutzellen in Arterie und Vene im gleichen Maßstab (echt ca. 7,5 µm, hier stark vergrößert: dAbs gleich für beide Gefäße) */
      const dRbc = Q.R * .075, blut = (x, y, rad, o2, n, seed, dAbs, sy = 1) => { const z = L.zufall(seed); for (let i = 0; i < n; i++) { const a = z() * TAU, f = Math.sqrt(z()) * .86, k = z() * 6 + zeit * (z() - .5) * 2; rbcMalen(c, x + Math.cos(a) * rad * f + Math.sin(zeit * 3 + i) * 2, y + Math.sin(a) * rad * f * sy, dAbs, k, o2, hlF('rbc')); } };
      /* plastische Schnittflächen: Licht von links oben, weicher Schlagschatten, Gewebestruktur je Schicht */
      const schatten = (x, y, r, sy = 1) => { const g = c.createRadialGradient(x + r * .05, y + r * .1, r * .75, x + r * .05, y + r * .1, r * 1.14); g.addColorStop(0, 'rgba(70,35,25,.3)'); g.addColorStop(1, 'rgba(70,35,25,0)'); c.save(); c.translate(x + r * .05, y + r * .1); c.scale(1, sy); c.translate(-(x + r * .05), -(y + r * .1)); c.fillStyle = g; c.beginPath(); c.arc(x + r * .05, y + r * .1, r * 1.14, 0, TAU); c.fill(); c.restore(); };
      const licht = (x, y, r) => { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,10,10,.16)'); return g; };
      const innenSchatten = (x, y, r) => { const g = c.createRadialGradient(x + r * .06, y + r * .08, r * .72, x, y, r); g.addColorStop(0, 'rgba(120,60,20,0)'); g.addColorStop(1, 'rgba(120,60,20,.3)'); return g; };
      const kerne = (P, n, seed, l, b, farbe) => { const z = L.zufall(seed); for (let i = 0; i < n; i++) { const [px, py, w] = P(z(), z()); c.save(); c.translate(px, py); c.rotate(w); const g = c.createRadialGradient(-l * .3, -b * .3, b * .1, 0, 0, l); g.addColorStop(0, 'rgba(200,170,235,.9)'); g.addColorStop(1, farbe); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, l, b, 0, 0, TAU); c.fill(); c.restore(); } };
      const fasern = (P, n, seed, farbe, w) => { const z = L.zufall(seed); c.strokeStyle = farbe; c.lineWidth = w; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = z(), v = z(), du = .035 + z() * .04; c.beginPath(); for (let k = 0; k <= 6; k++) { const [px, py] = P(u + du * k / 6, v + .06 * Math.sin(k * 1.3 + i)); k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } };
      // Arterie
      { const [x, y, R0] = Q.A, R = R0 * (1 + .04 * pu), P = (r0, r1) => (u, v) => { const a = u * TAU, r = R * (r0 + (r1 - r0) * v); return [x + Math.cos(a) * r, y + Math.sin(a) * r, a + Math.PI / 2]; };
        schatten(x, y, R);
        ring(x, y, R * .82, R, hlF('aussen') ? rgba(GTM.aussen.farbe, .75) : '#eadcb2'); fasern(P(.84, .98), 70, 21, 'rgba(150,115,55,.38)', 1.1); /* Bindegewebe mit gewellten Kollagenfasern */
        const gmu = c.createRadialGradient(x, y, R * .5, x, y, R * .82); gmu.addColorStop(0, hlF('muskel') ? rgba(GTM.muskel.farbe, .85) : '#cf5f5a'); gmu.addColorStop(1, hlF('muskel') ? rgba(GTM.muskel.farbe, .95) : '#b04444'); ring(x, y, R * .5, R * .82, gmu);
        c.strokeStyle = 'rgba(255,228,225,.45)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = R * (.5 + .32 * k / 6) + Math.sin(a * 40 + k) * .8; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.stroke(); } /* elastische Lamellen */
        kerne(P(.53, .79), 90, 7, R * .03, R * .008, 'rgba(95,25,60,.65)'); /* ringförmig angeordnete glatte Muskelzellen: längliche Kerne */
        c.beginPath(); c.arc(x, y, R * .505, 0, TAU); c.fillStyle = hlF('innen') ? GTM.innen.farbe : '#f1c0cb'; c.fill(); /* keine Lücke zwischen Innenschicht und Muskelschicht */
        c.strokeStyle = '#fff1c2'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, r = R * (.49 + .012 * Math.sin(a * 22)); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.stroke(); /* innere elastische Membran, gewellt */
        c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, r = R * (.47 + .012 * Math.sin(a * 22)); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = hlF('innen') ? GTM.innen.farbe : '#f1c0cb'; c.fill();
        c.beginPath(); c.arc(x, y, R * .45, 0, TAU); c.fillStyle = hlF('plasma') ? 'rgba(253,224,71,.85)' : 'rgba(250,228,160,.95)'; c.fill(); kerne(P(.455, .47), 9, 3, R * .028, R * .01, 'rgba(110,50,150,.75)'); /* flache Endothelkerne */
        c.fillStyle = innenSchatten(x, y, R * .45); c.beginPath(); c.arc(x, y, R * .45, 0, TAU); c.fill(); blut(x, y, R * .45, 1, 14, 2, dRbc);
        c.fillStyle = licht(x, y, R); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,90,50,.45)'; c.lineWidth = 1; c.stroke(); }
      // Vene
      { const [x, y, R] = Q.V, rk = (a, k) => R * k * (1 + .06 * Math.sin(a * 3 + 1)), form = (k) => { c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, r = rk(a, k); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .78); } c.closePath(); };
        const P = (k0, k1) => (u, v) => { const a = u * TAU, r = rk(a, k0 + (k1 - k0) * v); return [x + Math.cos(a) * r, y + Math.sin(a) * r * .78, Math.atan2(Math.cos(a) * .78, -Math.sin(a))]; };
        schatten(x, y, R, .8);
        form(1); c.fillStyle = hlF('aussen') ? rgba(GTM.aussen.farbe, .75) : '#eadcb2'; c.fill(); fasern(P(.91, .99), 55, 22, 'rgba(150,115,55,.38)', 1.1);
        form(.9); c.fillStyle = hlF('muskel') ? rgba(GTM.muskel.farbe, .85) : '#c47676'; c.fill(); kerne(P(.83, .89), 40, 8, R * .028, R * .007, 'rgba(95,25,60,.6)');
        form(.82); c.fillStyle = hlF('innen') ? GTM.innen.farbe : '#f1c0cb'; c.fill(); form(.78); c.fillStyle = hlF('plasma') ? 'rgba(253,224,71,.85)' : 'rgba(250,228,160,.95)'; c.fill();
        c.save(); c.clip(); kerne(P(.78, .8), 10, 4, R * .026, R * .009, 'rgba(110,50,150,.75)'); const gi = c.createRadialGradient(x + R * .05, y + R * .06, R * .5, x, y, R * .82); gi.addColorStop(0, 'rgba(120,60,20,0)'); gi.addColorStop(1, 'rgba(120,60,20,.28)'); c.fillStyle = gi; c.fillRect(x - R, y - R, 2 * R, 2 * R); blut(x, y, R * .72, .12, 34, 4, dRbc, .78); c.restore();
        form(1); c.fillStyle = licht(x, y, R); c.fill(); c.strokeStyle = 'rgba(120,90,50,.45)'; c.lineWidth = 1; c.stroke(); }
      // Kapillare (stark vergrößert)
      { const [x, y, R] = Q.K; const gu = c.createRadialGradient(x, y, R, x, y, R * 1.6); gu.addColorStop(0, L.dunkel() ? 'rgba(232,195,178,.22)' : 'rgba(232,195,178,.65)'); gu.addColorStop(1, 'rgba(232,195,178,0)'); c.fillStyle = gu; c.beginPath(); c.arc(x, y, R * 1.6, 0, TAU); c.fill(); /* umgebendes Gewebe, ausgeblendet */
        schatten(x, y, R * 1.02);
        const ge = c.createRadialGradient(x - R * .3, y - R * .35, R * .2, x, y, R); ge.addColorStop(0, hlF('innen') ? GTM.innen.farbe : '#f8d3db'); ge.addColorStop(1, hlF('innen') ? GTM.innen.farbe : '#e2a3b2'); ring(x, y, R * .74, R, ge);
        c.strokeStyle = 'rgba(150,90,90,.55)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, R * 1.01, 0, TAU); c.stroke(); /* Basalmembran */
        c.strokeStyle = 'rgba(150,80,100,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - R * .54, y - R * .54); c.lineTo(x - R * .69, y - R * .69); c.stroke(); /* Grenze zwischen zwei Endothelzellen */
        const gkn = c.createRadialGradient(x + R * .84, y - R * .1, R * .02, x + R * .87, y, R * .3); gkn.addColorStop(0, '#c4b5fd'); gkn.addColorStop(1, '#5b21b6'); c.fillStyle = gkn; c.beginPath(); c.ellipse(x + R * .87, y, R * .1, R * .3, 0, 0, TAU); c.fill(); /* Kern der Endothelzelle */
        c.beginPath(); c.arc(x, y, R * .72, 0, TAU); c.fillStyle = 'rgba(250,228,160,.95)'; c.fill(); c.fillStyle = innenSchatten(x, y, R * .72); c.fill();
        rbcMalen(c, x, y, R * 1.32, Math.sin(zeit) * .2, .6, hlF('rbc')); c.fillStyle = licht(x, y, R); c.beginPath(); c.arc(x, y, R, 0, TAU); c.arc(x, y, R * .74, 0, TAU, true); c.fill('evenodd'); }
      const tx = M.farbe('text'); c.fillStyle = tx; c.textAlign = 'center';
      [[Q.A, 'Arterie', 'z. B. Armarterie, Ø ≈ 4 mm', 'arterie'], [Q.V, 'Vene', 'Ø ≈ 5 mm', 'vene'], [Q.K, 'Kapillare', 'Ø ≈ 0,008 mm (rund 300-mal stärker vergrößert)', 'kapillare']].forEach(([A, n, s, k]) => { c.fillStyle = k === gef ? '#dc2626' : tx; c.font = '700 18px ' + SCHRIFT; c.fillText(n, A[0], H * .5 + Q.R * 1.25 + 26); c.font = '13px ' + SCHRIFT; c.fillStyle = tx; umbruch(c, s, A[0], H * .5 + Q.R * 1.25 + 46, W * .3, 16); });
      c.font = '13px ' + SCHRIFT; c.fillStyle = M.farbe('muted'); umbruch(c, 'Arterie und Vene im gleichen Maßstab. Die Blutzellen sind darin stark vergrößert gezeichnet – ein rotes Blutkörperchen misst nur etwa 0,0075 mm und wäre hier nur ein Pünktchen.', (Q.A[0] + Q.V[0]) / 2, Math.min(H - 34, H * .5 + Q.R * 1.25 + 84), W * .6, 16);
      if (namen || an.size) { const [x, y, R] = Q.A, L2 = []; const add = (id, r) => { if (namen || an.has(id)) L2.push({ x: x + Math.cos(-2.2) * R * r, y: y + Math.sin(-2.2) * R * r, text: GTM[id].name, farbe: GTM[id].farbe }); };
        add('aussen', .91); add('muskel', .66); add('innen', .48); add('plasma', .2); L2.forEach((l, i) => { c.strokeStyle = l.farbe; c.lineWidth = 2; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(Math.max(10, x - R * 1.1), 40 + i * 30); c.stroke(); c.fillStyle = l.farbe; c.beginPath(); c.arc(l.x, l.y, 4, 0, TAU); c.fill(); pille(c, Math.max(4, x - R * 1.1 - 20), 40 + i * 30, l.text, l.farbe); }); } };
    v.loop(dt => { zeit += dt; if (pumpe && gef === 'vene') pumpZeit += dt; const W = C.w, H = C.h; c.clearRect(0, 0, W, H);
      if (schnitt === 'quer') malQuer(W, H); else malLaengs(W, H, dt);
      if (gefInfo && !gewaehlt && schnitt === 'laengs') kasten(c, 14, 12, Math.min(W - 120, 560), GEF[gef].name, GEF[gef].info, gef === 'arterie' ? '#f87171' : gef === 'vene' ? '#93c5fd' : '#fcd34d');
      if (gewaehlt) infoTafel(c, W, H, gewaehlt.name, gewaehlt.farbe, gewaehlt.info, true); });
    const liste = teilListe(GT, an, gesehen, t => { gewaehlt = t; gesehen.add(t.id); an.add(t.id); liste.neu(); v.aktualisiere(); });
    const gefWahl = v.wahl([['arterie', '🔴 Arterie'], ['vene', '🔵 Vene'], ['kapillare', '〰 Kapillare']], gef, w => { gef = w; gefGesehen.add(w); gewaehlt = null; init(); MOL.length = 0; });
    const schnittWahl = v.wahl([['laengs', '↔ Längsschnitt'], ['quer', '◎ Querschnitt']], schnitt, w => { schnitt = w; if (w === 'quer') quer = true; gewaehlt = null; });
    v.regler.append(v.titel('Blutgefäß'), gefWahl, v.titel('Schnitt'), schnittWahl,
      h('div', { class: 'reihe' }, v.knopf('🦵 Muskelpumpe an/aus', () => { pumpe = !pumpe; if (pumpe && gef !== 'vene') { gef = 'vene'; gefWahl.setze('vene'); init(); } L.toast(pumpe ? 'Muskelpumpe an: Die Beinmuskeln arbeiten.' : 'Muskelpumpe aus'); }), v.knopf('🚫 Klappen defekt an/aus', () => { defekt = !defekt; L.toast(defekt ? 'Die Venenklappen schließen nicht mehr (wie bei Krampfadern).' : 'Venenklappen wieder in Ordnung'); })),
      h('div', { class: 'reihe' }, v.knopf('💨 Gasaustausch an/aus', () => { gas = !gas; if (gas && gef !== 'kapillare') { gef = 'kapillare'; gefWahl.setze('kapillare'); gefGesehen.add('kapillare'); init(); } schnitt = 'laengs'; schnittWahl.setze('laengs'); }), v.knopf('🏷 Alle Namen an/aus', () => { namen = !namen; }), v.knopf('ℹ Gefäß-Info an/aus', () => { gefInfo = !gefInfo; })),
      v.titel('Bestandteile (Kästchen = markieren, Name = Info)'), liste);
    v.schritte([
      { text: '<b>Arterie im Längsschnitt:</b> Beobachte den Puls. Tippe auf die <b>Muskelschicht</b>. Warum ist sie bei Arterien so dick?', pruef: () => gef === 'arterie' && gesehen.has('muskel') },
      { text: 'Wähle die <b>Vene</b> und schalte die <b>🦵 Muskelpumpe</b> ein. Beobachte die Venenklappen: Wann schließen sie, wann öffnen sie?', ziel: 'Muskelpumpe einige Sekunden beobachten.', pruef: () => pumpZeit > 6 },
      { text: 'Schalte <b>🚫 Klappen defekt</b> ein. Was passiert mit dem Blut? (So entstehen Krampfadern.)', pruef: () => defekt && gef === 'vene' },
      { text: 'Wähle die <b>Kapillare</b> und schalte den <b>💨 Gasaustausch</b> ein. Wie ändert sich die Farbe der roten Blutkörperchen? Wohin wandern O₂ und CO₂?', ziel: 'Gasaustausch einige Sekunden beobachten.', pruef: () => gasZeit > 5 },
      { text: 'Vergleiche die drei Gefäße im <b>◎ Querschnitt</b>. Tippe dann im Längsschnitt auf ein <b>weißes Blutkörperchen</b> und ein <b>Blutplättchen</b>.', pruef: () => quer && gesehen.has('wbc') && gesehen.has('plt') }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Gefäß', 'Wand', 'Innenraum', 'Blutfluss', 'Aufgabe'], [['Arterie', 'dick, viel Muskeln und elastische Fasern', 'eng, rund', 'schnell, stoßweise (Puls), hoher Druck', 'Blut vom Herzen weg'], ['Vene', 'dünn, wenig Muskeln', 'weit, oft zusammengedrückt; Venenklappen', 'langsam, niedriger Druck; Muskelpumpe hilft', 'Blut zum Herzen hin'], ['Kapillare', 'nur eine Zellschicht', 'sehr eng (≈ 0,008 mm)', 'sehr langsam', 'Stoff- und Gasaustausch mit den Zellen']]),
      v.tabelle(['Blutbestandteil', 'Anzahl in 1 mm³', 'Aufgabe'], GT.filter(t => t.anz).map(t => [t.name, t.anz, t.aufg])),
      v.merke('Merke:', 'Arterien führen Blut vom Herzen weg, Venen zum Herzen hin. Nur in den Kapillaren ist die Wand so dünn, dass Sauerstoff und Nährstoffe ins Gewebe und Kohlenstoffdioxid ins Blut gelangen. Im Körperkreislauf ist das Blut in Arterien sauerstoffreich (hellrot) und in Venen sauerstoffarm (dunkelrot) – im Lungenkreislauf ist es umgekehrt.')]);
    v.intern = { GT, zustand: () => ({ gef, schnitt, pumpe, defekt, gas, mol: MOL.length, teilchen: T.length, ov: ov.slice() }), trefferL, trefferQ,
      setze: o => { if (o.gef) { gef = o.gef; gefWahl.setze(gef); init(); } if (o.schnitt) { schnitt = o.schnitt; schnittWahl.setze(schnitt); if (schnitt === 'quer') quer = true; } if (o.pumpe != null) pumpe = o.pumpe; if (o.defekt != null) defekt = o.defekt; if (o.gas != null) gas = o.gas; if (o.alle) GT.forEach(t => an.add(t.id)); if (o.namen != null) namen = o.namen; if (o.wahl) gewaehlt = GTM[o.wahl] || null; } };
  }
});
})();