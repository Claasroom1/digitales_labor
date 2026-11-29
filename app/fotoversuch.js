// Digitales Labor – Foto → digitaler Versuch
// Ein Foto vom echten Aufbau dient als Vorlage. Darauf werden Geräte aus der Teile-Kiste gelegt, in Größe und Lage angepasst,
// dann wird das Foto ausgeblendet: Es bleibt eine saubere Versuchsskizze. Anders als eine reine Grafik funktionieren die Geräte:
// Brenner und Heizplatte heizen, das Thermometer misst, Flüssigkeiten mischen sich (Indikatoren!), sieden und verdampfen,
// Trichter mit Filter trennen, Strom fließt durch Kabel, Lampen leuchten, Messgeräte zeigen U und I.
// Eigene Idee, eigener Code – alles offline, keine Daten verlassen das Gerät.
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const WW = 1600, WH = 1000, TISCH = 900, RAUM = 20, SNAP = 30;

// ---------------------------------------------------------------- Stoffe (Flüssigkeiten)
// rgb/a: Farbe; d: Dichte g/mL; c: spez. Wärmekapazität J/(g·K); s: Siedetemperatur °C; lv: Verdampfungswärme J/g;
// ph: pH-Wert; k: Farbkraft beim Mischen; rest: [Rückstand, g je mL] beim Eindampfen; ind: Farbumschlag (pH → Farbe)
const STOFF = {
  wasser: { n: 'Wasser', rgb: [175, 215, 240], a: .42, d: 1, c: 4.19, s: 100, lv: 2257, ph: 7, k: .25 },
  salzwasser: { n: 'Salzwasser', rgb: [185, 220, 238], a: .48, d: 1.07, c: 3.9, s: 101, lv: 2257, ph: 7, k: .25, rest: ['salz', .1] },
  sandwasser: { n: 'Wasser mit Sand', rgb: [168, 138, 92], a: .78, d: 1.1, c: 3.8, s: 100, lv: 2257, ph: 7, k: 1.4, rest: ['sand', .15] },
  tinte: { n: 'Wasser mit Tinte', rgb: [45, 70, 190], a: .72, d: 1, c: 4.19, s: 100, lv: 2257, ph: 7, k: 3, rest: ['farbstoff', .01] },
  kupfersulfat: { n: 'Kupfersulfatlösung', rgb: [40, 125, 225], a: .7, d: 1.1, c: 3.8, s: 101, lv: 2257, ph: 4, k: 2.5, rest: ['kupfersulfat', .15] },
  essig: { n: 'Essig', rgb: [240, 236, 215], a: .48, d: 1.01, c: 4.1, s: 100, lv: 2257, ph: 2.9, k: .35 },
  zitrone: { n: 'Zitronensaft', rgb: [245, 235, 150], a: .7, d: 1.03, c: 4, s: 100, lv: 2257, ph: 2.4, k: .8 },
  salzsaeure: { n: 'verdünnte Salzsäure', rgb: [230, 242, 232], a: .42, d: 1, c: 4.1, s: 100, lv: 2257, ph: 1, k: .25 },
  seife: { n: 'Seifenlauge', rgb: [232, 232, 222], a: .8, d: 1.01, c: 4.1, s: 100, lv: 2257, ph: 10, k: .7 },
  natronlauge: { n: 'verdünnte Natronlauge', rgb: [232, 238, 248], a: .42, d: 1.04, c: 4, s: 100, lv: 2257, ph: 13, k: .25 },
  ethanol: { n: 'Ethanol (Brennspiritus)', rgb: [225, 235, 252], a: .38, d: .79, c: 2.44, s: 78, lv: 846, ph: 7, k: .2 },
  oel: { n: 'Speiseöl', rgb: [228, 186, 58], a: .78, d: .92, c: 1.97, s: 999, lv: 0, ph: 7, k: 1, schicht: true },
  universal: { n: 'Universalindikator', rgb: [70, 160, 70], a: .8, d: 1, c: 4.1, s: 100, lv: 2257, ph: 7, k: 1,
    ind: [[1, [215, 30, 35]], [3, [240, 110, 30]], [5, [238, 200, 40]], [7, [60, 160, 70]], [9, [30, 110, 190]], [11, [60, 50, 160]], [13, [110, 40, 140]]] },
  rotkohl: { n: 'Rotkohlsaft', rgb: [115, 65, 170], a: .8, d: 1, c: 4.1, s: 100, lv: 2257, ph: 7, k: 1,
    ind: [[1, [220, 40, 70]], [4, [170, 50, 120]], [7, [115, 65, 170]], [9, [40, 90, 190]], [11, [30, 150, 110]], [13, [215, 200, 40]]] },
  phenol: { n: 'Phenolphthalein', rgb: [238, 240, 246], a: .3, d: .9, c: 3, s: 100, lv: 2257, ph: 7, k: 1,
    ind: [[1, [238, 240, 246]], [8.2, [238, 240, 246]], [9.2, [240, 140, 200]], [10, [228, 40, 150]], [13, [220, 40, 150]]] }
};
const RUECK = { salz: ['Kochsalz', '#f8fafc'], sand: ['Sand', '#b08850'], farbstoff: ['Farbstoff', '#1e3a8a'], kupfersulfat: ['Kupfersulfat-Kristalle', '#2563eb'] };
const summe = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const lerpF = (st, x) => { if (x <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) if (x <= st[i][0]) { const [a, fa] = st[i - 1], [b, fb] = st[i], q = (x - a) / (b - a); return fa.map((v, j) => Math.round(v + (fb[j] - v) * q)); } return st.at(-1)[1]; };
// pH der Mischung: Überschuss an H⁺ bzw. OH⁻ (starke Säuren/Basen, Näherung), mit Eigendissoziation des Wassers
const phVon = inh => { let v = 0, net = 0; for (const [s, ml] of Object.entries(inh || {})) { const S = STOFF[s]; if (!S || S.schicht || ml <= 0) continue; v += ml; net += ml * (10 ** -S.ph - 10 ** (S.ph - 14)); }
  if (v <= 0) return null; net /= v; return -Math.log10((net + Math.sqrt(net * net + 4e-14)) / 2); };
const farbeVon = inh => { const ph = phVon(inh); let ind = null, indMl = 0, v = 0, r = 0, g = 0, b = 0, a = 0, w = 0;
  for (const [s, ml] of Object.entries(inh || {})) { const S = STOFF[s]; if (!S || S.schicht || ml <= 0) continue; v += ml; if (S.ind && ml > indMl) { ind = S; indMl = ml; } const q = ml * S.k; r += S.rgb[0] * q; g += S.rgb[1] * q; b += S.rgb[2] * q; a += S.a * q; w += q; }
  if (!v || !w) return null; const basis = [r / w, g / w, b / w];
  if (ind) { const f = lerpF(ind.ind, ph), anteil = Math.min(1, indMl / v * 10); return { rgb: f.map((x, j) => Math.round(basis[j] * (1 - anteil) + x * anteil)), a: Math.max(a / w, .5 + .3 * anteil), ph }; }
  return { rgb: basis.map(Math.round), a: a / w, ph }; };
const inhaltText = inh => { const e = Object.entries(inh || {}).filter(([, ml]) => ml >= .05); return e.length ? e.map(([s, ml]) => `${STOFF[s].n} ${zk(ml, ml < 10 ? 1 : 0)} mL`).join(' · ') : 'leer'; };

// Gefäßprofil: Radius (mm) über der Höhe (mm, ab Innenboden) → Volumentabelle (mL)
const profil = (H, rFn) => { const tab = [0]; let v = 0; for (let y = 0; y < H; y++) { const r = rFn(y + .5); v += Math.PI * r * r / 1000; tab.push(v); } return { H, rFn, tab, max: v }; };
const hoehe = (P, ml) => { if (ml <= 0) return 0; const t = P.tab; for (let y = 1; y < t.length; y++) if (t[y] >= ml) return y - 1 + (ml - t[y - 1]) / (t[y] - t[y - 1]); return P.H; };

// ---------------------------------------------------------------- Zeichenhilfen
const met = (c, x, y, w, hh, waag) => { const g = waag ? c.createLinearGradient(0, y, 0, y + hh) : c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#5f6a78'); g.addColorStop(.45, '#e2e8ef'); g.addColorStop(1, '#4f5966'); c.fillStyle = g; c.fillRect(x, y, w, hh); };
const brett = (c, x0, x1, y0, y1) => M.holz(c, k => L.rr(k, x0, y0, x1 - x0, y1 - y0, 2), x0, y0, x1 - x0, y1 - y0);
const klemmeSchraube = (c, x, y) => { const g = c.createRadialGradient(x - 1.5, y - 1.5, .5, x, y, 5); g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#a16207'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.strokeStyle = '#713f12'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.stroke(); };
const lcd = (c, x, y, w, hh, txt, farbe = '#0f172a', grund = '#c7d8b4') => { c.fillStyle = grund; L.rr(c, x, y, w, hh, 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = farbe; c.font = `700 ${hh * .62}px Consolas, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w / 2, y + hh / 2 + 1); c.textBaseline = 'alphabetic'; };
const glanzKugel = (c, x, y, r, f1, f2) => { const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, f1); g.addColorStop(1, f2); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

// ---------------------------------------------------------------- Geräte
// w,h: Größe in mm (Ursprung = Mitte unten); m: Masse in g; g: Gefäß; anker: Andockpunkte; sitz: womit das Teil andockt
const GEF = (t) => TYP[t.typ].g;
const TYP = {};
const gefaess = (key, def) => { TYP[key] = Object.assign({ kat: 'glas', sitz: { art: 'auflage', x: 0, y: 0 } }, def); TYP[key].anker = [{ art: 'mund', x: 0, y: -def.g.mund }, ...(def.anker || [])]; };

gefaess('becherglas', { n: 'Becherglas', w: 82, h: 96, m: 110,
  g: { P: profil(93, () => 33.5), b0: 1.5, mund: 95, rand: 35 },
  form: k => { k.beginPath(); k.moveTo(-41, -95); k.lineTo(-35, -89); k.lineTo(-35, -5); k.quadraticCurveTo(-35, 0, -30, 0); k.lineTo(30, 0); k.quadraticCurveTo(35, 0, 35, -5); k.lineTo(35, -95); },
  skala: [50, 100, 150, 200, 250], skalaText: ml => ml === 250 ? '250 mL' : String(ml) });
gefaess('erlenmeyer', { n: 'Erlenmeyerkolben', w: 86, h: 146, m: 120,
  g: { P: profil(143, y => y < 98 ? 40.5 - 24 * y / 98 : 16), b0: 1.5, mund: 146, rand: 18 },
  form: k => { k.beginPath(); k.moveTo(-17.5, -146); k.lineTo(-17.5, -100); k.lineTo(-41, -7); k.quadraticCurveTo(-43, 0, -36, 0); k.lineTo(36, 0); k.quadraticCurveTo(43, 0, 41, -7); k.lineTo(17.5, -100); k.lineTo(17.5, -146); },
  skala: [50, 100, 150, 200], skalaText: ml => String(ml), rundRand: true });
gefaess('rundkolben', { n: 'Rundkolben', w: 86, h: 150, m: 100,
  g: { P: profil(148, y => { const yy = y + 1.5; return yy < 82 ? Math.sqrt(Math.max(0, 40.5 * 40.5 - (yy - 42) ** 2)) : 12; }), b0: 1.5, mund: 150, rand: 13 },
  form: k => { k.beginPath(); k.moveTo(-13, -150); k.lineTo(-13, -82); k.arc(0, -42, 42, -1.8838, -1.2578, true); k.lineTo(13, -150); }, rundRand: true, korkring: true });
gefaess('reagenzglas', { n: 'Reagenzglas', w: 20, h: 160, m: 15,
  g: { P: profil(158, y => { const yy = y + 1; return yy < 8 ? Math.sqrt(Math.max(0, 49 - (8 - yy) ** 2)) : 7; }), b0: 1, mund: 160, rand: 8.5 },
  form: k => { k.beginPath(); k.moveTo(-9.5, -160); k.lineTo(-8, -158); k.lineTo(-8, -8); k.arc(0, -8, 8, Math.PI, 0, true); k.lineTo(8, -158); k.lineTo(9.5, -160); } });
gefaess('messzylinder', { n: 'Messzylinder (100 mL)', w: 70, h: 232, m: 160,
  g: { P: profil(222, () => 13.5), b0: 9, mund: 232, rand: 15 },
  form: k => { k.beginPath(); k.moveTo(-19, -232); k.lineTo(-15, -228); k.lineTo(-15, -8); k.lineTo(15, -8); k.lineTo(15, -230); },
  skala: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], skalaText: ml => ml % 20 ? '' : String(ml), fuss: true });
gefaess('petrischale', { n: 'Petrischale', w: 92, h: 15, m: 40,
  g: { P: profil(13, () => 44), b0: 1.5, mund: 15, rand: 45 },
  form: k => { k.beginPath(); k.moveTo(-45, -15); k.lineTo(-45, -2); k.quadraticCurveTo(-45, 0, -43, 0); k.lineTo(43, 0); k.quadraticCurveTo(45, 0, 45, -2); k.lineTo(45, -15); } });
gefaess('trichter', { n: 'Trichter', w: 82, h: 120, m: 60, sitz: { art: 'auflage', x: 0, y: -96 },
  g: { P: profil(120, y => y < 60 ? 2.5 : 3 + 36 * (y - 60) / 60), b0: 0, mund: 120, rand: 40, trichter: true },
  form: k => { k.beginPath(); k.moveTo(-41, -120); k.lineTo(-4.5, -62); k.lineTo(-3.5, 0); k.lineTo(3.5, 0); k.lineTo(4.5, -62); k.lineTo(41, -120); } });

Object.assign(TYP, {
  stativ: { n: 'Stativ', kat: 'halter', w: 230, h: 600, m: 2500, box: [-62, -600, 165, 0],
    anker: [{ art: 'stange', x: 0, y0: -40, y1: -585 }],
    treffer: (x, y) => (Math.abs(x) < 12 && y > -606 && y < 4) || (y > -18 && y < 4 && x > -64 && x < 168),
    zeichne: c => { M.schatten(c, 50, 2, 250, 7, .3); { const g = c.createLinearGradient(0, -14, 0, 0); g.addColorStop(0, '#4b5563'); g.addColorStop(.4, '#2f3540'); g.addColorStop(1, '#1a1f27'); c.fillStyle = g; } L.rr(c, -60, -14, 222, 14, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-56, -13, 214, 1.5); /* Stativplatte (Guss) */
      met(c, -6, -598, 12, 586); c.fillStyle = '#9aa4b1'; c.beginPath(); c.ellipse(0, -598, 6, 2, 0, 0, 7); c.fill(); c.fillStyle = '#1f2937'; L.rr(c, -12, -22, 24, 9, 2); c.fill(); } },
  klemme: { n: 'Muffe mit Klemme', kat: 'halter', w: 160, h: 50, m: 250, box: [-84, -48, 82, 0], sitz: { art: 'stange', x: -70, y: -25 },
    anker: [{ art: 'achse', x: 55, y: -25 }],
    zeichne: c => { c.fillStyle = '#374151'; L.rr(c, -82, -44, 24, 38, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-80, -42, 4, 34); klemmeSchraube(c, -86, -25);
      met(c, -58, -28, 92, 6, true);
      c.strokeStyle = '#4b5563'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(32, -25); c.quadraticCurveTo(38, -46, 55, -46); c.quadraticCurveTo(72, -46, 76, -36); c.stroke(); c.beginPath(); c.moveTo(32, -25); c.quadraticCurveTo(38, -4, 55, -4); c.quadraticCurveTo(72, -4, 76, -14); c.stroke(); c.lineCap = 'butt';
      c.fillStyle = '#b45309'; c.fillRect(45, -44, 20, 5); c.fillRect(45, -9, 20, 5); klemmeSchraube(c, 80, -25); } },
  ring: { n: 'Stativring mit Muffe', kat: 'halter', w: 160, h: 30, m: 200, box: [-84, -44, 75, 0], sitz: { art: 'stange', x: -70, y: -25 },
    anker: [{ art: 'auflage', x: 30, y: -27 }],
    zeichne: c => { c.fillStyle = '#374151'; L.rr(c, -82, -44, 24, 38, 4); c.fill(); klemmeSchraube(c, -86, -25); met(c, -58, -28, 34, 6, true);
      c.strokeStyle = '#6b7280'; c.lineWidth = 5; c.beginPath(); c.ellipse(30, -25, 40, 8, 0, Math.PI, 0); c.stroke(); c.strokeStyle = '#9ca3af'; c.beginPath(); c.ellipse(30, -25, 40, 8, 0, 0, Math.PI); c.stroke(); } },
  dreifuss: { n: 'Dreifuß mit Drahtnetz', kat: 'halter', w: 150, h: 216, m: 600, box: [-75, -218, 75, 0],
    anker: [{ art: 'auflage', x: 0, y: -216 }], p: { netz: true },
    treffer: (x, y) => y < -196 || Math.abs(Math.abs(x) - (64 - 14 * (-y) / 205)) < 11, /* das hintere Bein zählt nicht – dort steht meist der Brenner */
    zeichne: (c, t) => { const bein = (x0, x1, f) => { c.strokeStyle = f; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, -205); c.lineTo(x1, -2); c.stroke(); c.lineCap = 'butt'; };
      bein(0, 0, '#6b7280'); bein(-50, -64, '#374151'); bein(50, 64, '#374151'); c.fillStyle = '#374151'; L.rr(c, -56, -211, 112, 7, 3); c.fill();
      if (t.p.netz !== false) { c.fillStyle = '#9ca3af'; c.fillRect(-72, -216, 144, 4); c.strokeStyle = 'rgba(55,65,81,.6)'; c.lineWidth = .7; for (let x = -70; x < 72; x += 4) { c.beginPath(); c.moveTo(x, -216); c.lineTo(x + 2, -212); c.stroke(); }
        c.fillStyle = '#e5e7eb'; c.beginPath(); c.ellipse(0, -214, 36, 2.6, 0, 0, 7); c.fill(); } } },
  staender: { n: 'Reagenzglasständer', kat: 'halter', w: 190, h: 90, m: 300, box: [-95, -90, 95, 0],
    anker: [-63, -21, 21, 63].map(x => ({ art: 'auflage', x, y: -10 })), vorne: true,
    zeichne: c => { brett(c, -95, 95, -10, 0); c.fillStyle = '#b07a43'; c.fillRect(-92, -90, 7, 82); c.fillRect(85, -90, 7, 82); },
    zeichneVorne: c => { brett(c, -95, 95, -82, -66); c.fillStyle = 'rgba(60,35,10,.55)'; for (const x of [-63, -21, 21, 63]) { c.beginPath(); c.ellipse(x, -81, 10, 2.2, 0, 0, 7); c.fill(); } } },
  bunsenbrenner: { n: 'Bunsenbrenner', kat: 'waerme', w: 72, h: 150, m: 500, p: { an: false, luft: .8 }, box: [-55, -152, 36, 0],
    anker: [{ art: 'tuelle', x: -50, y: -7 }], tipp: 'an',
    zeichne: (c, t, Z) => { M.schatten(c, 0, 2, 90, 6); c.fillStyle = '#1f2937'; L.rr(c, -35, -13, 70, 13, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-32, -12, 64, 2);
      met(c, -50, -10, 16, 5, true); met(c, -8, -150, 16, 138); c.fillStyle = '#9ca3af'; L.rr(c, -11, -48, 22, 18, 3); c.fill();
      c.fillStyle = t.p.luft > .5 ? '#111827' : '#4b5563'; c.beginPath(); c.ellipse(0, -39, 4, 2 + 4 * t.p.luft, 0, 0, 7); c.fill();
      if (t.p.an) flammeMalen(c, 0, -150, t.p.luft, Z.zeit); } },
  heizplatte: { n: 'Heizplatte mit Magnetrührer', kat: 'waerme', w: 170, h: 62, m: 2500, p: { an: false, stufe: 3, ruehren: false }, tipp: 'an',
    anker: [{ art: 'auflage', x: 0, y: -62 }],
    zeichne: (c, t) => { M.schatten(c, 0, 2, 190, 6); const g = c.createLinearGradient(0, -55, 0, 0); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#cbd5e1'); c.fillStyle = g; L.rr(c, -82, -55, 164, 55, 8); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#1e293b'; L.rr(c, -70, -44, 140, 30, 5); c.fill(); for (const [x, wert] of [[-45, t.p.stufe / 5], [45, t.p.ruehren ? .8 : 0]]) { glanzKugel(c, x, -29, 10, '#e5e7eb', '#6b7280'); c.strokeStyle = '#111'; c.lineWidth = 2; const a = -Math.PI * .75 + wert * Math.PI * 1.5; c.beginPath(); c.moveTo(x, -29); c.lineTo(x + Math.cos(a - Math.PI / 2) * 8, -29 + Math.sin(a - Math.PI / 2) * 8); c.stroke(); }
      c.fillStyle = t.p.an ? '#ef4444' : '#7f1d1d'; c.beginPath(); c.arc(0, -36, 3.5, 0, 7); c.fill(); c.fillStyle = '#94a3b8'; c.font = '7px Segoe UI'; c.textAlign = 'center'; c.fillText('Heizen', -45, -11.5); c.fillText('Rühren', 45, -11.5);
      const hot = t.p.an ? t.p.stufe / 5 : 0, pg = c.createLinearGradient(-72, 0, 72, 0); pg.addColorStop(0, '#6b7280'); pg.addColorStop(.5, hot ? `rgb(${150 + 100 * hot},${120 - 60 * hot},${110 - 70 * hot})` : '#d1d5db'); pg.addColorStop(1, '#6b7280'); c.fillStyle = pg; L.rr(c, -72, -62, 144, 8, 2); c.fill();
      if (hot) M.leuchten(c, 0, -60, 60, [255, 90, 40], .25 * hot); } },
  kerze: { n: 'Teelicht', kat: 'waerme', w: 40, h: 18, m: 20, p: { an: true }, tipp: 'an', box: [-21, -60, 21, 0],
    zeichne: (c, t, Z) => { M.schatten(c, 0, 2, 50, 4); met(c, -20, -16, 40, 16); c.fillStyle = '#fefce8'; c.beginPath(); c.ellipse(0, -16, 18, 3, 0, 0, 7); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -16); c.lineTo(0, -21); c.stroke(); if (t.p.an) M.flamme(c, 0, -20, 11, Z.zeit); } },
  thermometer: { n: 'Thermometer', kat: 'messen', w: 16, h: 300, m: 20, box: [-10, -300, 10, 0],
    zeichne: (c, t, Z) => { const T = Z.sim.anzeigeT ?? RAUM, yT = T0 => -40 - (L.clamp(T0, -10, 112) + 10) / 120 * 240;
      c.fillStyle = 'rgba(235,245,252,.85)'; L.rr(c, -6, -300, 12, 290, 6); c.fill(); c.strokeStyle = 'rgba(70,95,120,.8)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#fff'; c.fillRect(-4.5, -288, 9, 254); c.fillStyle = '#dc2626'; c.fillRect(-1, yT(T), 2, -yT(T) - 12); glanzKugel(c, 0, -8, 6.5, '#fca5a5', '#b91c1c');
      c.fillStyle = '#111'; c.font = '5px Segoe UI'; c.textAlign = 'left'; c.lineWidth = .5; c.strokeStyle = '#111';
      for (let T0 = -10; T0 <= 110; T0 += 2) { const y = yT(T0), lang = T0 % 10 === 0; c.beginPath(); c.moveTo(-4.5, y); c.lineTo(lang ? -.5 : -2.5, y); c.stroke(); if (lang && T0 % 20 === 0) c.fillText(String(T0), 1, y + 2); }
      if (Z.messwerte) { c.save(); c.translate(0, -312); c.scale(1 / Math.max(.6, (t.s || 1)), 1 / Math.max(.6, (t.s || 1))); c.fillStyle = 'rgba(15,23,42,.88)'; L.rr(c, -26, -12, 52, 18, 5); c.fill(); c.fillStyle = T > 110 ? '#fca5a5' : '#fff'; c.font = '700 11px Segoe UI'; c.textAlign = 'center'; c.fillText(T > 110 ? '> 110 °C' : zk(T, 0) + ' °C', 0, 2); c.restore(); } } },
  waage: { n: 'Digitalwaage', kat: 'messen', w: 180, h: 52, m: 1500, p: { tara: 0 }, tipp: 'tara',
    anker: [{ art: 'auflage', x: 0, y: -52 }],
    zeichne: (c, t, Z) => { M.schatten(c, 0, 2, 200, 6); c.fillStyle = '#374151'; L.rr(c, -90, -40, 180, 40, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-86, -38, 172, 2);
      lcd(c, -70, -31, 74, 20, zk(Z.sim.masse ?? 0, 1) + ' g'); c.fillStyle = '#e5e7eb'; L.rr(c, 30, -30, 34, 16, 4); c.fill(); c.fillStyle = '#111'; c.font = '700 8px Segoe UI'; c.textAlign = 'center'; c.fillText('TARA', 47, -19);
      met(c, -72, -52, 144, 7, true); c.fillStyle = '#4b5563'; c.fillRect(-10, -45, 20, 5); } },
  stoppuhr: { n: 'Stoppuhr', kat: 'messen', w: 70, h: 86, m: 80, p: { laeuft: false, t: 0 }, tipp: 'uhr',
    zeichne: (c, t) => { M.schatten(c, 0, 2, 70, 5); met(c, -6, -86, 12, 10); c.fillStyle = '#9ca3af'; L.rr(c, -9, -90, 18, 6, 2); c.fill();
      glanzKugel(c, 0, -40, 34, '#f3f4f6', '#6b7280'); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -40, 28, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = .8;
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 3 : 6; c.beginPath(); c.moveTo(Math.sin(a) * 27, -40 - Math.cos(a) * 27); c.lineTo(Math.sin(a) * (27 - l), -40 - Math.cos(a) * (27 - l)); c.stroke(); }
      lcd(c, -16, -30, 32, 9, zk(t.p.t, 1) + ' s', '#111', '#e5e7eb');
      const a = (t.p.t % 60) / 60 * Math.PI * 2; c.strokeStyle = '#dc2626'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -40); c.lineTo(Math.sin(a) * 24, -40 - Math.cos(a) * 24); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(0, -40, 2.2, 0, 7); c.fill(); } },
  batterie: { n: 'Flachbatterie 4,5 V', kat: 'strom', w: 90, h: 146, m: 160, box: [-45, -146, 45, 0],
    anker: [{ art: 'pol', x: -20, y: -121, t: '+' }, { art: 'pol', x: 20, y: -140, t: '−' }],
    el: t => ({ U: 4.5, R: .5, quelle: true }),
    zeichne: (c, t, Z) => { M.schatten(c, 0, 2, 100, 6); const g = c.createLinearGradient(-45, 0, 45, 0); g.addColorStop(0, '#991b1b'); g.addColorStop(.5, '#ef4444'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; L.rr(c, -45, -105, 90, 105, 5); c.fill();
      c.fillStyle = '#1e3a8a'; c.fillRect(-45, -60, 90, 22); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-45, -60, 90, 3); c.fillStyle = '#fff'; c.font = '700 15px Segoe UI'; c.textAlign = 'center'; c.fillText('4,5 V', 0, -44);
      { const g = c.createLinearGradient(-45, 0, 45, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.22)'); g.addColorStop(.42, 'rgba(255,255,255,0)'); c.fillStyle = g; L.rr(c, -45, -105, 90, 105, 5); c.fill(); } /* Glanzstreifen auf der Pappe */
      { const g = c.createLinearGradient(0, -108, 0, -102); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#9ca3af'); c.fillStyle = g; } L.rr(c, -45, -108, 90, 6, 2); c.fill();
      for (const [x0, y0, hh] of [[-26.5, -126, 22], [13.5, -145, 41]]) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 + 2, y0 + 3, 13, hh); const g = c.createLinearGradient(x0, 0, x0 + 13, 0); g.addColorStop(0, '#a87a22'); g.addColorStop(.15, '#e6c467'); g.addColorStop(.85, '#d6ae4c'); g.addColorStop(1, '#94691a'); c.fillStyle = g; L.rr(c, x0, y0, 13, hh, 1); c.fill(); c.fillStyle = 'rgba(255,250,220,.35)'; c.fillRect(x0 + 2, y0 + 2, 2, hh - 4); /* flacher Messingstreifen, kein Stift */ c.fillStyle = 'rgba(90,60,10,.5)'; c.fillRect(x0, y0 + hh - 4, 13, 1.2); } /* zwei Messingfahnen aus dem Deckel: kurze Fahne = Pluspol, lange Fahne = Minuspol */ c.fillStyle = '#111'; c.font = '700 12px Segoe UI'; c.fillText('+', -20, -82); c.fillText('−', 20, -82);
      if (Z.el && Z.el.I > 3) { M.leuchten(c, 0, -55, 80, [255, 80, 30], .45); c.fillStyle = '#fff'; c.font = '700 9px Segoe UI'; c.fillText('KURZSCHLUSS!', 0, -18); } } },
  lampe: { n: 'Glühlampe (3,8 V / 0,3 A)', kat: 'strom', w: 76, h: 90, m: 120, p: { durch: false }, box: [-38, -90, 38, 0],
    anker: [{ art: 'pol', x: -28, y: -12 }, { art: 'pol', x: 28, y: -12 }],
    el: t => t.p.durch ? null : { R: 12.7, Pn: 1.14 },
    zeichne: (c, t, Z) => { brett(c, -38, 38, -12, 0); [-28, 28].forEach(x => klemmeSchraube(c, x, -12));
      c.fillStyle = '#1f2937'; L.rr(c, -15, -22, 30, 10, 2); c.fill(); /* Fassungssockel aus Kunststoff */
      met(c, -11, -38, 22, 17); c.strokeStyle = 'rgba(40,48,58,.55)'; c.lineWidth = 1.2; for (let y = -35; y < -22; y += 3.2) { c.beginPath(); c.moveTo(-11, y); c.quadraticCurveTo(0, y + 1.6, 11, y + .8); c.stroke(); } /* Gewinde (E10) */
      const hell = Z.el ? L.clamp(Z.el.P / 1.14, 0, 2) : 0, h1 = Math.min(1, hell); if (hell > .03) M.leuchten(c, 0, -62, 30 + 70 * Math.min(1.4, hell), [255, 220, 120], .35 + .5 * h1);
      c.beginPath(); c.moveTo(-6, -38); c.bezierCurveTo(-8, -44, -22, -48, -22, -62); c.arc(0, -62, 22, Math.PI, 0); c.bezierCurveTo(22, -48, 8, -44, 6, -38); c.closePath(); /* Glaskolben mit Hals */
      const bg = c.createRadialGradient(-7, -70, 2, 0, -62, 24); if (hell > .05) { bg.addColorStop(0, `rgba(255,252,235,${.55 + .4 * h1})`); bg.addColorStop(1, `rgba(255,${210 - 30 * h1},${140 - 80 * h1},${.35 + .45 * h1})`); } else { bg.addColorStop(0, 'rgba(248,252,255,.55)'); bg.addColorStop(.7, 'rgba(215,230,242,.32)'); bg.addColorStop(1, 'rgba(160,185,205,.5)'); }
      c.fillStyle = bg; c.fill(); c.strokeStyle = 'rgba(70,95,120,.8)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(120,130,140,.9)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-4, -38); c.lineTo(-6, -60); c.moveTo(4, -38); c.lineTo(6, -60); c.stroke(); /* Haltedrähte */
      c.strokeStyle = t.p.durch ? '#6b7280' : hell > .05 ? '#fff7cc' : '#57534e'; c.lineWidth = hell > .05 ? 1.6 : 1; c.beginPath(); c.moveTo(-6, -60); for (let i = 0; i <= 8; i++) c.lineTo(-6 + i * 1.5, -60 - (i % 2 ? 3 : 0)); c.stroke();
      if (t.p.durch) { c.strokeStyle = '#111'; c.beginPath(); c.moveTo(-3, -66); c.lineTo(2, -60); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, -62, 16, -2.7, -1.9); c.stroke(); c.lineCap = 'butt'; } }, /* Glanzlicht oben links */
  schalter: { n: 'Schalter', kat: 'strom', w: 100, h: 34, m: 80, p: { zu: false }, tipp: 'schalter', box: [-50, -36, 50, 0],
    anker: [{ art: 'pol', x: -38, y: -12 }, { art: 'pol', x: 38, y: -12 }],
    el: t => t.p.zu ? { kurz: true } : null,
    zeichne: (c, t) => { brett(c, -50, 50, -12, 0); [-38, 38].forEach(x => klemmeSchraube(c, x, -12)); c.fillStyle = '#4b5563'; c.fillRect(-24, -20, 8, 8); c.fillRect(16, -20, 8, 8);
      c.save(); c.translate(-20, -20); c.rotate(t.p.zu ? 0 : -.55); c.fillStyle = '#d6a64b'; c.fillRect(0, -3, 44, 4); c.fillStyle = '#111'; L.rr(c, 38, -8, 12, 12, 3); c.fill(); c.restore(); } },
  motor: { n: 'Elektromotor mit Propeller', kat: 'strom', w: 100, h: 80, m: 200, box: [-50, -80, 66, 0],
    anker: [{ art: 'pol', x: -38, y: -12 }, { art: 'pol', x: 38, y: -12 }],
    el: t => ({ R: 8 }),
    zeichne: (c, t, Z) => { brett(c, -50, 50, -12, 0); [-38, 38].forEach(x => klemmeSchraube(c, x, -12)); c.fillStyle = '#374151'; c.fillRect(-26, -20, 52, 8);
      const g = c.createLinearGradient(0, -62, 0, -20); g.addColorStop(0, '#93a3b8'); g.addColorStop(.4, '#e2e8f0'); g.addColorStop(1, '#475569'); c.fillStyle = g; L.rr(c, -26, -62, 46, 42, 6); c.fill(); c.fillStyle = '#1f2937'; c.fillRect(20, -46, 6, 10); met(c, 26, -43, 16, 4, true);
      const w = Z.sim.winkel || 0; c.fillStyle = '#2563eb'; for (let i = 0; i < 3; i++) { const a = w + i * 2.094, hb = Math.cos(a) * 28; c.beginPath(); c.ellipse(46, -41 - hb / 2, 4, Math.abs(hb / 2) + .5, 0, 0, 7); c.fill(); } c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(46, -41, 4, 0, 7); c.fill(); } },
  widerstand: { n: 'Widerstand', kat: 'strom', w: 100, h: 30, m: 40, p: { R: 47 }, box: [-50, -30, 50, 0],
    anker: [{ art: 'pol', x: -42, y: -12 }, { art: 'pol', x: 42, y: -12 }],
    el: t => ({ R: t.p.R }),
    zeichne: (c, t) => { brett(c, -50, 50, -12, 0); [-42, 42].forEach(x => klemmeSchraube(c, x, -12)); c.strokeStyle = '#9ca3af'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-42, -12); c.lineTo(-36, -21); c.lineTo(36, -21); c.lineTo(42, -12); c.stroke();
      c.fillStyle = '#e7d3a8'; L.rr(c, -22, -27, 44, 12, 5); c.fill(); const FB = ['#111', '#7c2d12', '#dc2626', '#ea580c', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#6b7280', '#fff'], R = t.p.R, e = Math.floor(Math.log10(R)) - 1, ziff = String(Math.round(R / 10 ** e)).padStart(2, '0');
      [FB[+ziff[0]], FB[+ziff[1]], FB[Math.max(0, e)], '#d4af37'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-16 + i * 9 + (i === 3 ? 5 : 0), -27, 4, 12); }); } },
  messgeraet: { n: 'Messgerät (Volt / Ampere)', kat: 'strom', w: 100, h: 140, m: 300, p: { modus: 'V' },
    anker: [{ art: 'pol', x: 22, y: -16, t: 'V/A' }, { art: 'pol', x: -22, y: -16, t: 'COM' }],
    el: t => ({ R: t.p.modus === 'A' ? .05 : 1e7, mess: true }),
    zeichne: (c, t, Z) => { M.schatten(c, 0, 2, 110, 5); { const g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, '#e0a80a'); g.addColorStop(.3, '#fde047'); g.addColorStop(1, '#b8860b'); c.fillStyle = g; } L.rr(c, -50, -140, 100, 140, 10); c.fill(); c.strokeStyle = 'rgba(120,80,0,.5)'; c.lineWidth = 1; c.stroke(); /* Gummi-Schutzhülle */
      { const g = c.createLinearGradient(0, -134, 0, -6); g.addColorStop(0, '#374151'); g.addColorStop(1, '#111827'); c.fillStyle = g; } L.rr(c, -44, -134, 88, 128, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-40, -132, 80, 2);
      const e = Z.el, wert = !e ? '0,00' : t.p.modus === 'A' ? (Math.abs(e.Iab) < 1 ? zk(e.Iab * 1000, 0) + ' mA' : z(e.Iab, 2) + ' A') : z(e.Uab, 2) + ' V';
      lcd(c, -38, -126, 76, 28, wert); c.fillStyle = '#fff'; c.font = '700 9px Segoe UI'; c.textAlign = 'center'; c.fillText(t.p.modus === 'A' ? 'Amperemeter' : 'Voltmeter', 0, -86);
      glanzKugel(c, 0, -58, 16, '#9ca3af', '#111827'); c.strokeStyle = '#fff'; c.lineWidth = 3; const a = t.p.modus === 'A' ? .7 : -.7; c.beginPath(); c.moveTo(0, -58); c.lineTo(Math.sin(a) * 13, -58 - Math.cos(a) * 13); c.stroke();
      c.fillStyle = '#d1d5db'; c.font = '8px Segoe UI'; c.fillText('V', -18, -74); c.fillText('A', 18, -74);
      glanzKugel(c, -22, -16, 6, '#4b5563', '#030712'); glanzKugel(c, 22, -16, 6, '#f87171', '#991b1b'); c.fillStyle = '#d1d5db'; c.font = '7px Segoe UI'; c.fillText('COM', -22, -26); c.fillText(t.p.modus, 22, -26); } },
  mikroskop: { n: 'Mikroskop', kat: 'bio', w: 150, h: 270, m: 3000, p: { praep: 'zwiebel' }, tipp: 'mikro', box: [-75, -270, 75, 0],
    zeichne: c => { M.schatten(c, 0, 2, 170, 7); { const g = c.createLinearGradient(0, -18, 0, 0); g.addColorStop(0, '#4b5563'); g.addColorStop(.35, '#1f2937'); g.addColorStop(1, '#111827'); c.fillStyle = g; } L.rr(c, -70, -18, 140, 18, 8); c.fill();
      { const g = c.createLinearGradient(18, 0, 62, 0); g.addColorStop(0, '#64748b'); g.addColorStop(.4, '#475569'); g.addColorStop(1, '#1e293b'); c.fillStyle = g; } c.beginPath(); c.moveTo(40, -18); c.quadraticCurveTo(70, -120, 40, -205); c.lineTo(20, -200); c.quadraticCurveTo(45, -120, 18, -18); c.fill();
      L.rr(c, -28, -214, 70, 48, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-22, -212, 56, 3); /* Stativkopf: trägt Tubus und Objektivrevolver */
      c.fillStyle = '#111827'; c.fillRect(-55, -112, 95, 8); c.fillStyle = 'rgba(220,240,255,.8)'; c.fillRect(-28, -116, 40, 4); glanzKugel(c, -8, -60, 12, '#fff7cc', '#6b7280');
      glanzKugel(c, 38, -95, 13, '#9ca3af', '#1f2937'); glanzKugel(c, 38, -95, 7, '#d1d5db', '#4b5563');
      c.save(); c.translate(-8, -205); c.rotate(-.35); c.fillStyle = '#e5e7eb'; L.rr(c, -12, -70, 24, 70, 3); c.fill(); c.strokeStyle = '#6b7280'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1f2937'; L.rr(c, -9, -92, 18, 24, 3); c.fill(); c.restore();
      c.fillStyle = '#374151'; c.beginPath(); c.ellipse(-8, -160, 26, 9, 0, 0, 7); c.fill(); [[-22, -138, 7], [-8, -140, 6], [6, -138, 5]].forEach(([x, y, w]) => { c.fillStyle = '#d1d5db'; c.fillRect(x - w / 2, y - 18, w, 20); c.fillStyle = '#facc15'; c.fillRect(x - w / 2, y - 6, w, 2); }); } },
  pflanze: { n: 'Topfpflanze', kat: 'bio', w: 130, h: 230, m: 900, box: [-65, -230, 65, 0],
    zeichne: c => { M.schatten(c, 0, 2, 100, 6); { const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#9a3412'); g.addColorStop(.32, '#e0612a'); g.addColorStop(1, '#7c2d12'); c.fillStyle = g; } c.beginPath(); c.moveTo(-40, -70); c.lineTo(40, -70); c.lineTo(30, 0); c.lineTo(-30, 0); c.fill(); /* Tontopf, rund schattiert */
      { const g = c.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, '#7c2d12'); g.addColorStop(.32, '#c2511c'); g.addColorStop(1, '#6b260f'); c.fillStyle = g; } c.fillRect(-44, -76, 88, 10); c.fillStyle = '#3f2a1d'; c.fillRect(-40, -78, 80, 4);
      c.strokeStyle = '#3f6212'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -78); c.quadraticCurveTo(6, -150, 0, -222); c.stroke();
      const blatt = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -l * .3, 0, l * .3); g.addColorStop(0, '#4d7c0f'); g.addColorStop(1, '#65a30d'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .32, l, 0); c.quadraticCurveTo(l * .5, l * .32, 0, 0); c.fill(); c.strokeStyle = 'rgba(236,252,203,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .95, 0); for (let i = 1; i < 5; i++) { c.moveTo(l * i / 5, 0); c.lineTo(l * i / 5 + 8, -6); c.moveTo(l * i / 5, 0); c.lineTo(l * i / 5 + 8, 6); } c.stroke(); c.restore(); };
      blatt(2, -110, -.5, 60); blatt(3, -140, Math.PI + .45, 58); blatt(2, -175, -.7, 52); blatt(1, -200, Math.PI + .7, 46); blatt(0, -222, -1.5, 30); } },
  lupe: { n: 'Lupe', kat: 'bio', w: 120, h: 60, m: 80, box: [-60, -62, 60, 0],
    zeichne: c => { c.save(); c.translate(10, -21); c.rotate(.35); { const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#4b5563'); g.addColorStop(.4, '#1f2937'); g.addColorStop(1, '#0b0f17'); c.fillStyle = g; } L.rr(c, 4, -6, 60, 12, 6); c.fill(); c.fillStyle = '#6b7280'; L.rr(c, 0, -4, 8, 8, 2); c.fill(); c.restore(); /* Griff schließt direkt an die Fassung an */ c.fillStyle = 'rgba(200,230,255,.35)'; c.beginPath(); c.arc(-15, -31, 28, 0, 7); c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(-15, -31, 20, -2.6, -1.6); c.stroke(); } },
  stopfen: { n: 'Stopfen mit Glasrohr', kat: 'verb', w: 30, h: 24, m: 15, p: { rohr: 'gewinkelt' }, sitz: { art: 'mund', x: 0, y: -8 }, box: [-16, -90, 80, 0],
    anker: [{ art: 'tuelle', x: 70, y: -62 }],
    zeichne: (c, t) => { const g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#7f1d1d'); g.addColorStop(.5, '#b91c1c'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; c.beginPath(); c.moveTo(-14, -24); c.lineTo(14, -24); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill();
      if (t.p.rohr !== 'keins') { c.strokeStyle = 'rgba(190,220,240,.9)'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, t.p.rohr === 'gerade' ? -80 : -62); if (t.p.rohr === 'gewinkelt') c.lineTo(72, -62); c.stroke(); c.strokeStyle = 'rgba(70,95,120,.7)'; c.lineWidth = 1; c.stroke(); } } },
  kuehler: { n: 'Liebigkühler', kat: 'glas', w: 300, h: 50, m: 400, p: { wasser: true }, box: [-152, -50, 152, 0],
    anker: [{ art: 'tuelle', x: -95, y: -45 }, { art: 'tuelle', x: 95, y: -5 }],
    zeichne: (c, t, Z) => { const form = k => { k.beginPath(); L.rr(k, -115, -40, 230, 30, 12); }; M.glas(c, form, { x: -115, y: -40, w: 230, h: 30 }, t.p.wasser ? () => { c.fillStyle = 'rgba(96,165,250,.35)'; c.fillRect(-120, -42, 240, 34); c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const x = 110 - ((Z.zeit * 40 + i * 27) % 220); /* Kühlwasser: unten rechts hinein, oben links hinaus – im Gegenstrom zum Dampf */ c.beginPath(); c.arc(x, -18 - (i % 3) * 6, 1.6, 0, 7); c.fill(); } } : null);
      c.fillStyle = 'rgba(225,240,250,.6)'; c.fillRect(-150, -27, 300, 4); c.strokeStyle = 'rgba(70,95,120,.85)'; c.lineWidth = 1.2; c.strokeRect(-150, -27, 300, 4);
      [[-95, -40, -50], [95, -10, 0]].forEach(([x, y0, y1]) => { c.fillStyle = 'rgba(225,240,250,.7)'; c.fillRect(x - 4, Math.min(y0, y1), 8, Math.abs(y1 - y0)); c.strokeRect(x - 4, Math.min(y0, y1), 8, Math.abs(y1 - y0)); }); } },
  kabel: { n: 'Kabel', kat: 'strom', linie: true, p: { farbe: 'rot' } },
  schlauch: { n: 'Schlauch', kat: 'verb', linie: true, p: {} },
  text: { n: 'Beschriftung', kat: 'schild', linie: true, p: { text: 'Beschriftung' } },
  pfeil: { n: 'Pfeil', kat: 'schild', linie: true, p: { farbe: 'rot', text: '' } }
});
const KABELF = { rot: '#dc2626', schwarz: '#111827', blau: '#2563eb', gelb: '#eab308', gruen: '#16a34a' };
const KATS = [['glas', '🧪 Glas'], ['halter', '🔩 Halten'], ['waerme', '🔥 Heizen'], ['messen', '🌡 Messen'], ['strom', '🔌 Strom'], ['bio', '🌿 Biologie'], ['verb', '➰ Verbinden'], ['schild', '🏷 Beschriften']];
const VOLL = { becherglas: 250, erlenmeyer: 250, rundkolben: 250, reagenzglas: 15, messzylinder: 100, petrischale: 40, trichter: 0 };

// Flamme des Bunsenbrenners: Luftzufuhr 0 = leuchtende, gelbe Flamme; 1 = rauschende, blaue Flamme mit innerem Kegel
function flammeMalen(c, x, y, luft, t) {
  const f = 1 + Math.sin(t * 17) * .05 + Math.sin(t * 31) * .03, hoch = (110 - 45 * luft) * f;
  M.leuchten(c, x, y - hoch * .5, hoch * 1.1, luft > .5 ? [120, 150, 255] : [255, 170, 60], .25 + .2 * (1 - luft));
  const gelb = 1 - luft; c.save(); c.globalAlpha = .85;
  const g = c.createLinearGradient(0, y, 0, y - hoch); g.addColorStop(0, `rgba(${80 + 175 * gelb},${120 + 80 * gelb},${255 - 200 * gelb},.9)`); g.addColorStop(.6, `rgba(${120 + 135 * gelb},${140 + 60 * gelb},${255 - 220 * gelb},.7)`); g.addColorStop(1, `rgba(255,${200 * gelb},${80 * (1 - gelb)},0)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 8, y); c.bezierCurveTo(x - 15, y - hoch * .4, x - 4 + Math.sin(t * 9) * 3, y - hoch * .8, x + Math.sin(t * 11) * 2, y - hoch); c.bezierCurveTo(x + 4 + Math.sin(t * 9) * 3, y - hoch * .8, x + 15, y - hoch * .4, x + 8, y); c.fill();
  if (luft > .35) { c.globalAlpha = luft; c.fillStyle = 'rgba(150,200,255,.95)'; c.beginPath(); c.moveTo(x - 6, y); c.quadraticCurveTo(x, y - 60 * luft, x + 6, y); c.fill(); }
  if (luft < .3) { c.globalAlpha = .25 * (1 - luft); c.fillStyle = '#111'; c.beginPath(); c.arc(x + Math.sin(t * 3) * 6, y - hoch - 8 - (t * 30 % 20), 4, 0, 7); c.fill(); }
  c.restore();
}

// ---------------------------------------------------------------- Präparate unter dem Mikroskop
const PRAEP = { zwiebel: 'Zwiebelhaut', wasserpest: 'Wasserpest-Blatt', mund: 'Mundschleimhaut (angefärbt)', kork: 'Korkschnitt' };
function praeparatMalen(c, art, cx, cy, R) {
  const rnd = L.zufall(art.length * 977 + 13); c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  c.fillStyle = art === 'mund' ? '#e8eef8' : '#f3f7ea'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  if (art === 'zwiebel' || art === 'wasserpest') { const zh = R * (art === 'zwiebel' ? .2 : .16), zb = zh * (art === 'zwiebel' ? 3.4 : 2.4);
    for (let r = -6; r <= 6; r++) for (let s = -5; s <= 5; s++) { const x = cx + s * zb + (r % 2 ? zb / 2 : 0), y = cy + r * zh;
      c.fillStyle = art === 'zwiebel' ? 'rgba(248,240,236,.9)' : 'rgba(225,245,215,.9)'; c.fillRect(x - zb / 2, y - zh / 2, zb, zh); c.strokeStyle = art === 'zwiebel' ? '#8b7d6b' : '#4d7c0f'; c.lineWidth = 2.2; c.strokeRect(x - zb / 2, y - zh / 2, zb, zh);
      if (art === 'zwiebel') { c.fillStyle = 'rgba(120,100,90,.55)'; c.beginPath(); c.ellipse(x - zb * .2 + rnd() * zb * .3, y + (rnd() - .5) * zh * .3, zh * .16, zh * .13, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(80,60,55,.6)'; c.beginPath(); c.arc(x - zb * .2 + 2, y, 1.6, 0, 7); c.fill(); }
      else for (let k = 0; k < 14; k++) { const u = rnd(), am = u < .5; const px = x - zb / 2 + 4 + rnd() * (zb - 8), py = am ? y - zh / 2 + 4 + rnd() * 3 : y + zh / 2 - 4 - rnd() * 3; c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(px, py, 3.2, 2.2, rnd(), 0, 7); c.fill(); } } }
  else if (art === 'mund') { for (let i = 0; i < 9; i++) { const x = cx + (rnd() - .5) * R * 1.5, y = cy + (rnd() - .5) * R * 1.5, rr = R * (.18 + rnd() * .08); c.fillStyle = 'rgba(147,197,253,.35)'; c.strokeStyle = 'rgba(37,99,235,.55)'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rnd() * .4, q = rr * (.75 + rnd() * .3); k ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1d4ed8'; c.beginPath(); c.ellipse(x, y, rr * .17, rr * .14, 0, 0, 7); c.fill(); } }
  else { const r0 = R * .1; for (let r = -9; r <= 9; r++) for (let s = -9; s <= 9; s++) { const x = cx + s * r0 * 1.75 + (r % 2 ? r0 * .87 : 0), y = cy + r * r0 * 1.5; c.strokeStyle = '#7c5a3a'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .52; k ? c.lineTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0) : c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); } c.closePath(); c.stroke(); } }
  const v = c.createRadialGradient(cx, cy, R * .7, cx, cy, R); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = v; c.fillRect(cx - R, cy - R, 2 * R, 2 * R); c.restore();
  c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, R + 4, 0, 7); c.stroke();
}

// ---------------------------------------------------------------- Vorlagen (Beispielaufbauten)
const VORLAGEN = {
  sieden: { n: 'Wasser erhitzen (Siedekurve)', teile: [
    { typ: 'stativ', x: 425, y: 900 }, { typ: 'bunsenbrenner', x: 600, y: 900, p: { an: false, luft: .8 } }, { typ: 'dreifuss', x: 600, y: 900 },
    { typ: 'becherglas', x: 600, y: 597.6, p: { inhalt: { wasser: 200 } } }, { typ: 'thermometer', x: 600, y: 590 }, { typ: 'klemme', x: 523, y: 415 }, { typ: 'stoppuhr', x: 980, y: 900 } ] },
  filtration: { n: 'Filtration: Sand und Wasser trennen', teile: [
    { typ: 'stativ', x: 470, y: 900 }, { typ: 'ring', x: 568, y: 640 }, { typ: 'trichter', x: 610, y: 736.6, p: { filter: true } }, { typ: 'erlenmeyer', x: 610, y: 900 },
    { typ: 'becherglas', x: 900, y: 900, p: { inhalt: { sandwasser: 150 } } } ] },
  stromkreis: { n: 'Einfacher Stromkreis mit Messgerät', teile: [
    { typ: 'batterie', x: 420, y: 900 }, { typ: 'schalter', x: 640, y: 900 }, { typ: 'lampe', x: 860, y: 900 }, { typ: 'messgeraet', x: 1100, y: 900 },
    { typ: 'kabel', a: { ref: [0, 0] }, b: { ref: [1, 0] }, p: { farbe: 'rot' } }, { typ: 'kabel', a: { ref: [1, 1] }, b: { ref: [2, 0] }, p: { farbe: 'rot' } },
    { typ: 'kabel', a: { ref: [2, 1] }, b: { ref: [0, 1] }, p: { farbe: 'schwarz' } },
    { typ: 'kabel', a: { ref: [2, 0] }, b: { ref: [3, 0] }, p: { farbe: 'gelb' } }, { typ: 'kabel', a: { ref: [2, 1] }, b: { ref: [3, 1] }, p: { farbe: 'blau' } } ] },
  indikator: { n: 'Säuren und Laugen mit Rotkohlsaft', teile: [
    { typ: 'staender', x: 700, y: 900 }, ...[['essig', 612], ['wasser', 671], ['seife', 729], ['natronlauge', 788]].map(([s, x]) => ({ typ: 'reagenzglas', x, y: 886, p: { inhalt: { [s]: 8 } } })),
    { typ: 'becherglas', x: 1050, y: 900, p: { inhalt: { rotkohl: 120 } } } ] }
};

// ---------------------------------------------------------------- der Versuch (einmal je Fach auf der Startseite)
const START = { physik: 'stromkreis', chemie: 'sieden', biologie: null };
for (const fach of ['physik', 'chemie', 'biologie']) L.versuch({ id: 'foto-' + fach, fach, bereich: 'Eigene Versuche (Foto)', icon: '📷', titel: 'Foto → digitaler Versuch', jg: '5–10',
  kurz: 'Fotografiere einen echten Versuchsaufbau, lege Geräte aus der Teile-Kiste darauf und blende das Foto aus: Es entsteht eine saubere Versuchsskizze – und die Geräte funktionieren (heizen, messen, mischen, leuchten).',
  start(v) { baukasten(v, fach); } });

function baukasten(v, fach) {
  const C = v.canvas(), c = C.ctx, SPEICHER = 'labor.foto.' + fach;
  let teile = [], nid = 1, G = 1.4, modus = 'bauen', foto = null, fotoBild = null, deckkraft = .6, fotoAn = true, bg = 'labor', zeitraffer = 10, simZeit = 0, zeit = 0;
  let wahl = null, zug = null, kat = 'glas', stoffWahl = 'wasser', verdeckt = false, mikroAuf = null, gespeichert = false, name = '', notiz = '', mess = [], autoMess = false, letzteAuto = 0, kurzWarn = false, snapZeig = null;
  const SIM = {}, EL = {}, rueck = [];
  const sim = t => SIM[t.id] || (SIM[t.id] = { T: RAUM, anzeigeT: RAUM, blasen: [], dampf: [], winkel: 0 });
  const T_ = t => TYP[t.typ];
  // --- Koordinaten
  const ansicht = () => { const k = Math.min(C.w / WW, C.h / WH); return { k, ox: (C.w - WW * k) / 2, oy: (C.h - WH * k) / 2 }; };
  const skal = t => (t.s || 1) * G;
  const welt = (t, lx, ly) => { const s = skal(t), f = t.f || 1, r = t.rot || 0, X = lx * s * f, Y = ly * s; return { x: t.x + X * Math.cos(r) - Y * Math.sin(r), y: t.y + X * Math.sin(r) + Y * Math.cos(r) }; };
  const lokal = (t, wx, wy) => { const s = skal(t), f = t.f || 1, r = t.rot || 0, dx = wx - t.x, dy = wy - t.y; return { x: (dx * Math.cos(r) + dy * Math.sin(r)) / (s * f), y: (-dx * Math.sin(r) + dy * Math.cos(r)) / s }; };
  const zuWelt = p => { const A = ansicht(); return { x: (p.x - A.ox) / A.k, y: (p.y - A.oy) / A.k }; };
  const zuSchirm = p => { const A = ansicht(); return { x: A.ox + p.x * A.k, y: A.oy + p.y * A.k }; };
  const finde = id => teile.find(t => t.id === id);
  const ende = e => { if (e.ref) { const o = finde(e.ref.id); if (o) { const a = T_(o).anker[e.ref.i]; if (a) { const p = welt(o, a.x, a.y); e.x = p.x; e.y = p.y; } } else delete e.ref; } return e; };
  const boxVon = t => T_(t).box || [-T_(t).w / 2, -T_(t).h, T_(t).w / 2, 0];

  // --- Teile anlegen
  const neuesTeil = (typ, x, y, extra = {}) => { const T = TYP[typ], t = { id: 'p' + nid++, typ, x, y, s: 1, rot: 0, f: 1, p: JSON.parse(JSON.stringify(T.p || {})) };
    if (T.g && !T.g.trichter) t.p.inhalt = {}; if (typ === 'trichter') { t.p.inhalt = {}; t.p.filter = true; } if (T.g) t.p.rest = {};
    if (T.linie) { t.a = { x: x - 70, y }; t.b = { x: x + 70, y }; if (typ === 'text') { t.a = { x: x + 90, y: y - 60 }; t.b = { x, y }; } }
    const ep = extra.p; Object.assign(t, extra); t.p = Object.assign(JSON.parse(JSON.stringify(T.p || {})), t.typ && T.g ? { inhalt: {}, rest: {} } : {}, typ === 'trichter' ? { filter: true } : {}, ep ? JSON.parse(JSON.stringify(ep)) : {}); return t; };
  const merken = () => { rueck.push(JSON.stringify({ teile, nid })); if (rueck.length > 40) rueck.shift(); };
  const rueckgaengig = () => { const s = rueck.pop(); if (!s) { L.toast('Nichts zum Zurücknehmen.'); return; } const o = JSON.parse(s); teile = o.teile; nid = o.nid; wahl = null; v.amObjektZu(); };
  const vorlage = key => { const V = VORLAGEN[key]; if (!V) return; merken(); teile = []; Object.keys(SIM).forEach(k => delete SIM[k]); simZeit = 0; mess = [];
    const ids = []; for (const d of V.teile) { const t = neuesTeil(d.typ, d.x ?? 800, d.y ?? 900, { p: d.p });
      if (TYP[d.typ].linie) { for (const s of ['a', 'b']) if (d[s] && d[s].ref) t[s] = { x: 0, y: 0, ref: { id: ids[d[s].ref[0]], i: d[s].ref[1] } }; }
      teile.push(t); ids.push(t.id); } name = V.n; L.toast('Vorlage: ' + V.n); };

  // --- Andocken (Snapping)
  function andocken(t) { const T = T_(t); snapZeig = null; if (T.linie || Math.abs(t.rot || 0) > .02) return;
    const sz = T.sitz || { art: 'auflage', x: 0, y: 0 }; let best = null, bd = SNAP;
    for (const o of teile) { if (o === t || T_(o).linie) continue; for (const a of T_(o).anker || []) {
      if (a.art === 'stange' && sz.art === 'stange') { const p0 = welt(o, a.x, a.y0), p1 = welt(o, a.x, a.y1), sp = welt(t, sz.x, sz.y), d = Math.abs(sp.x - p0.x); if (d < bd && sp.y < p0.y && sp.y > p1.y) { bd = d; best = { dx: p0.x - sp.x, dy: 0, p: { x: p0.x, y: sp.y } }; } }
      else if ((a.art === 'auflage' || a.art === 'mund') && a.art === sz.art) { const ap = welt(o, a.x, a.y), sp = welt(t, sz.x, sz.y), d = Math.hypot(ap.x - sp.x, ap.y - sp.y); if (d < bd) { bd = d; best = { dx: ap.x - sp.x, dy: ap.y - sp.y, p: ap }; } }
      else if (a.art === 'achse' && (T.g || t.typ === 'thermometer')) { const ap = welt(o, a.x, a.y), top = welt(t, 0, -T.h), bot = welt(t, 0, 0), d = Math.abs(ap.x - bot.x); if (d < bd && ap.y > top.y && ap.y < bot.y) { bd = d; best = { dx: ap.x - bot.x, dy: 0, p: ap }; } } } }
    if (!best && sz.art === 'auflage') { const sp = welt(t, sz.x, sz.y); if (Math.abs(sp.y - TISCH) < SNAP) best = { dx: 0, dy: TISCH - sp.y, p: { x: sp.x, y: TISCH } }; }
    if (best) { t.x += best.dx; t.y += best.dy; snapZeig = best.p; } }
  const polNah = (p, ohne) => { let best = null, bd = SNAP * 1.2; for (const o of teile) { if (o === ohne || T_(o).linie) continue; (T_(o).anker || []).forEach((a, i) => { if (a.art !== 'pol' && a.art !== 'tuelle') return; const ap = welt(o, a.x, a.y), d = Math.hypot(ap.x - p.x, ap.y - p.y); if (d < bd) { bd = d; best = { id: o.id, i, art: a.art }; } }); } return best; };

  // --- Treffer
  const trifft = (t, w) => { const T = T_(t); if (T.linie) return null; const l = lokal(t, w.x, w.y), b = boxVon(t), r = 5 / skal(t);
    if (l.x < b[0] - r || l.x > b[2] + r || l.y < b[1] - r || l.y > b[3] + r) return false; return T.treffer ? T.treffer(l.x, l.y) : true; };
  const griffe = t => { if (!t || T_(t).linie) return null; const b = boxVon(t), A = ansicht(); return { dreh: welt(t, (b[0] + b[2]) / 2, b[1] - 34 / A.k / skal(t)), gross: welt(t, b[2], b[3]) }; };

  // --- Simulation
  function quellen() { const Q = []; for (const t of teile) {
    if (t.typ === 'bunsenbrenner' && t.p.an) { const p = welt(t, 0, -150); Q.push({ art: 'flamme', x: p.x, y: p.y, b: 26 * skal(t), hoch: (110 - 45 * t.p.luft) * skal(t), P: 550 + 450 * t.p.luft }); }
    if (t.typ === 'kerze' && t.p.an) { const p = welt(t, 0, -20); Q.push({ art: 'flamme', x: p.x, y: p.y, b: 12 * skal(t), hoch: 30 * skal(t), P: 35 }); }
    if (t.typ === 'heizplatte') { const p = welt(t, 0, -62); Q.push({ art: 'platte', x: p.x, y: p.y, b: 72 * skal(t), P: t.p.an ? 160 * t.p.stufe : 0, ruehren: t.p.ruehren, id: t.id }); } } return Q; }
  const gefaesse = () => teile.filter(t => T_(t).g);
  const fluessigMl = t => summe(t.p.inhalt);
  const mundPunkte = t => { const g = T_(t).g; return [welt(t, -g.rand, -g.mund), welt(t, g.rand, -g.mund)]; };
  const oberflaeche = t => { const g = T_(t).g; return welt(t, 0, -(g.b0 + hoehe(g.P, fluessigMl(t)))); };
  const umfuellen = (von, nach, ml) => { const ges = fluessigMl(von); if (ges <= 0) return 0; ml = Math.min(ml, ges); const q = ml / ges;
    for (const [s, m] of Object.entries(von.p.inhalt)) { const d = m * q; von.p.inhalt[s] = m - d; if (von.p.inhalt[s] < 1e-4) delete von.p.inhalt[s]; if (nach) nach.p.inhalt[s] = (nach.p.inhalt[s] || 0) + d; }
    if (nach && SIM[von.id]) { const sv = sim(von), sn = sim(nach), mn = fluessigMl(nach); sn.T = (sn.T * (mn - ml) + sv.T * ml) / Math.max(mn, 1e-6); } return ml; };
  const ziel = (x, yVon, ohne) => { let best = null, by = Infinity; for (const o of gefaesse()) { if (o === ohne || Math.abs(o.rot || 0) > .5) continue; const [a, b] = mundPunkte(o), x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x); if (x > x0 && x < x1 && a.y > yVon - 2 && a.y < by) { by = a.y; best = o; } } return best; };
  const stroeme = [];
  function simuliere(dt) {
    const sdt = dt * zeitraffer; simZeit += sdt; stroeme.length = 0; const Q = quellen();
    for (const t of gefaesse()) { const T = T_(t), g = T.g, S = sim(t), inh = t.p.inhalt || {}, ml = summe(inh), boden = welt(t, 0, 0), halb = g.rand * skal(t) * .9;
      if (ml > g.P.max) { umfuellen(t, null, ml - g.P.max); S.verschuettet = (S.verschuettet || 0) + ml - g.P.max; if (!S.ueberWarn) { L.toast('💦 Das Gefäß läuft über!'); S.ueberWarn = true; } } else S.ueberWarn = false;
      let P = 0; S.ruehr = false;
      for (const q of Q) { if (Math.abs(boden.x - q.x) > halb + q.b) continue;
        if (q.art === 'flamme') { const ueber = q.y - boden.y; if (ueber > -4 && ueber < q.hoch * 1.05) P += q.P * (.25 + .75 * Math.min(1, ueber / (q.hoch * .7))) * .5; }
        else if (Math.abs(boden.y - q.y) < 12) { P += q.P * .7; if (q.ruehren) S.ruehr = true; } }
      // Wärmekapazität: Inhalt + Glas (0,84 J/(g·K))
      let Cap = T.m * .84; for (const [s, m] of Object.entries(inh)) Cap += m * STOFF[s].d * STOFF[s].c;
      const verlust = (S.T - RAUM) * (.3 + .004 * ml); /* Wärmeabgabe an die Luft (W) */
      let dT = (P - verlust) * sdt / Cap; const fl = Object.entries(inh).filter(([s, m]) => m > .05 && STOFF[s].lv > 0).sort((a, b) => STOFF[a[0]].s - STOFF[b[0]].s);
      const sied = fl.length ? STOFF[fl[0][0]].s : null;
      if (sied != null && S.T + dT >= sied) { const ueber = (S.T + dT - sied) * Cap; S.T = sied; const st = fl[0][0], gramm = ueber / STOFF[st].lv, mlWeg = Math.min(inh[st], gramm / STOFF[st].d);
        inh[st] -= mlWeg; const R = STOFF[st].rest; if (R) t.p.rest[R[0]] = (t.p.rest[R[0]] || 0) + mlWeg * R[1]; if (inh[st] < .05) { delete inh[st]; } S.siedet = true;
        if (Math.random() < dt * 14) { const m = welt(t, (Math.random() - .5) * g.rand, -g.mund); S.dampf.push({ x: m.x, y: m.y, r: 6 + Math.random() * 8, a: .5, vx: (Math.random() - .5) * 12 }); } }
      else { S.T = Math.min(450, S.T + dT); S.siedet = false; }
      // Blasen: Sieden = große Blasen am Boden; Erwärmen = vereinzelte kleine
      const fh = hoehe(g.P, ml); if (ml > .5) { const rate = S.siedet ? 40 : S.T > 60 ? (S.T - 60) * .25 : 0; if (Math.random() < dt * rate) S.blasen.push({ x: (Math.random() - .5) * g.P.rFn(2) * 1.4, y: -(g.b0 + 1), r: S.siedet ? 1.5 + Math.random() * 3 : .8 + Math.random(), ph: Math.random() * 6 }); }
      S.blasen.forEach(b => { b.y -= dt * (30 + b.r * 12); b.ph += dt * 9; b.x += Math.sin(b.ph) * .25; b.r *= 1 + dt * .25; }); S.blasen = S.blasen.filter(b => -b.y < g.b0 + fh - 1);
      S.dampf.forEach(d => { d.y -= dt * 45; d.x += d.vx * dt; d.r += dt * 9; d.a -= dt * .3; }); S.dampf = S.dampf.filter(d => d.a > 0);
      // Ausgießen: Liegt der untere Rand der Öffnung tiefer als die Flüssigkeitsoberfläche, läuft Flüssigkeit aus
      if (ml > .01 && Math.abs(t.rot || 0) > .25 && !g.trichter) { const [a, b] = mundPunkte(t), lip = a.y > b.y ? a : b, of = oberflaeche(t), tief = lip.y - of.y;
        if (tief > -2) { const rate = Math.min(ml, (6 + L.clamp(tief, 0, 40) * 1.2) * dt) /* echtes Ausgießen: bis etwa 50 mL/s */, z2 = ziel(lip.x, lip.y, t); umfuellen(t, z2, rate); stroeme.push({ x: lip.x, y: lip.y, y1: z2 ? (fluessigMl(z2) > .1 ? oberflaeche(z2).y : welt(z2, 0, 0).y) : TISCH, farbe: farbeVon(inh) }); if (!z2) S.verschuettet = (S.verschuettet || 0) + rate; } }
      // Trichter: läuft unten aus; das Filterpapier hält den Sand zurück
      if (g.trichter && ml > .01) { const aus = welt(t, 0, 0), z2 = ziel(aus.x, aus.y - 55 * skal(t), t), rate = Math.min(ml, (t.p.filter ? 4 : 12) * dt);
        if (t.p.filter && inh.sandwasser) { const d = inh.sandwasser; delete inh.sandwasser; t.p.rest.sand = (t.p.rest.sand || 0) + d * .15; inh.wasser = (inh.wasser || 0) + d * .9; } /* Sand bleibt im Filterpapier, gelöste Stoffe und Tinte gehen hindurch */
        umfuellen(t, z2, rate); stroeme.push({ x: aus.x, y: aus.y, y1: z2 ? (fluessigMl(z2) > .1 ? oberflaeche(z2).y : welt(z2, 0, 0).y) : TISCH, farbe: farbeVon(t.p.inhalt), duenn: true }); } }
    // Thermometer: Kugel in einer Flüssigkeit? über einer Flamme?
    for (const t of teile.filter(x => x.typ === 'thermometer')) { const S = sim(t), kugel = welt(t, 0, -8); let Tz = RAUM;
      for (const o of gefaesse()) { const g = T_(o).g, l = lokal(o, kugel.x, kugel.y), fh = hoehe(g.P, fluessigMl(o)); if (fluessigMl(o) > .3 && -l.y > g.b0 - 1 && -l.y < g.b0 + fh && Math.abs(l.x) < g.P.rFn(Math.max(0, -l.y - g.b0))) { Tz = sim(o).T; break; }
        if (fluessigMl(o) > .3 && -l.y >= g.b0 + fh && -l.y < g.mund && Math.abs(l.x) < g.P.rFn(Math.max(0, -l.y - g.b0))) { const So = sim(o); Tz = So.siedet ? So.T : RAUM + (So.T - RAUM) * .3; break; } } /* Kugel über der Flüssigkeit im Gefäß: im Dampf über siedendem Wasser rund 100 °C, sonst nur lauwarme Luft */
      for (const q of Q) if (q.art === 'flamme' && Math.abs(kugel.x - q.x) < q.b && kugel.y < q.y && kugel.y > q.y - q.hoch) Tz = 600;
      S.anzeigeT += (Tz - S.anzeigeT) * Math.min(1, dt * zeitraffer * .35); }
    // Waage: alles, was auf der Platte steht (mit Inhalt)
    for (const t of teile.filter(x => x.typ === 'waage')) { const p = welt(t, 0, -52); let m = 0;
      for (const o of teile) { if (o === t || T_(o).linie) continue; const sz = T_(o).sitz || { x: 0, y: 0 }, sp = welt(o, sz.x, sz.y); if (Math.abs(sp.y - p.y) < 10 && Math.abs(sp.x - p.x) < 75 * skal(t)) { m += T_(o).m; if (o.p.inhalt) for (const [s, ml] of Object.entries(o.p.inhalt)) m += ml * STOFF[s].d; for (const g of Object.values(o.p.rest || {})) m += g; } }
      sim(t).masse = m - (t.p.tara || 0); }
    for (const t of teile) if (t.typ === 'stoppuhr' && t.p.laeuft) t.p.t += sdt;
    stromkreis(dt);
    if (autoMess && simZeit - letzteAuto >= 30) { letzteAuto = simZeit; notieren(true); } }

  // Stromkreis: Knotenpotentialverfahren; Kabel und geschlossene Schalter verbinden Pole
  function stromkreis(dt) {
    Object.keys(EL).forEach(k => delete EL[k]); const par = {}, f = a => par[a] === a ? a : (par[a] = f(par[a])), uni = (a, b) => { par[f(a)] = f(b); };
    const elem = [];
    for (const t of teile) { const T = T_(t); if (!T.el) continue; T.anker.forEach((a, i) => { if (a.art === 'pol') par[t.id + ':' + i] = t.id + ':' + i; }); }
    for (const t of teile) if (t.typ === 'kabel' && t.a.ref && t.b.ref) { const a = t.a.ref.id + ':' + t.a.ref.i, b = t.b.ref.id + ':' + t.b.ref.i; if (par[a] && par[b]) uni(a, b); }
    for (const t of teile) { const T = T_(t); if (!T.el) continue; const e = T.el(t), pol = T.anker.map((a, i) => a.art === 'pol' ? t.id + ':' + i : null).filter(Boolean); if (!e) continue; if (e.kurz) { uni(pol[0], pol[1]); continue; } elem.push(Object.assign(e, { t, a: pol[0], b: pol[1] })); }
    if (!elem.some(e => e.quelle)) { elem.forEach(e => { EL[e.t.id] = { U: 0, I: 0, P: 0, Uab: 0, Iab: 0 }; }); return; }
    const ids = [...new Set(elem.flatMap(e => [f(e.a), f(e.b)]))], ix = Object.fromEntries(ids.map((k, i) => [k, i])), n = ids.length;
    const Gm = Array.from({ length: n }, () => new Array(n).fill(0)), I = new Array(n).fill(0);
    for (const e of elem) { const a = ix[f(e.a)], b = ix[f(e.b)], g = 1 / e.R; if (a !== b) { Gm[a][a] += g; Gm[b][b] += g; Gm[a][b] -= g; Gm[b][a] -= g; } if (e.quelle && a !== b) { I[a] += e.U / e.R; I[b] -= e.U / e.R; } }
    for (let i = 0; i < n; i++) Gm[i][i] += 1e-9;
    // Knoten 0 = Bezugspotential
    const m = n - 1, A = Gm.slice(1).map((r, i) => [...r.slice(1), I[i + 1]]);
    for (let i = 0; i < m; i++) { let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i] || 1e-12; for (let r = 0; r < m; r++) if (r !== i) { const q = A[r][i] / d; if (q) for (let k = i; k <= m; k++) A[r][k] -= q * A[i][k]; } }
    const pot = [0, ...A.map((r, i) => r[m] / (r[i] || 1e-12))];
    let kurz = false;
    for (const e of elem) { const Uab = pot[ix[f(e.a)]] - pot[ix[f(e.b)]], Iab = e.quelle ? (e.U - Uab) / e.R : Uab / e.R; EL[e.t.id] = { Uab, Iab, U: Math.abs(Uab), I: Math.abs(Iab), P: Math.abs(Uab * Iab) };
      if (e.quelle && Math.abs(Iab) > 3) kurz = true;
      if (e.t.typ === 'lampe' && EL[e.t.id].P / e.Pn > 2.4) { e.t.p.durch = true; L.toast('💥 Die Lampe ist durchgebrannt – die Spannung war zu groß.'); }
      if (e.t.typ === 'motor') sim(e.t).winkel = (sim(e.t).winkel || 0) + Iab * dt * 18; }
    if (kurz && !kurzWarn) L.toast('⚠️ Kurzschluss! Der Strom fließt fast ohne Widerstand – die Batterie wird heiß.'); kurzWarn = kurz; }

  // --- Zeichnen
  function hintergrund(k2) { if (bg === 'labor') M.labor(k2, WW, WH, TISCH / WH, { raum: true }); else { if (bg === 'weiss') { k2.fillStyle = '#fff'; k2.fillRect(0, 0, WW, WH); } else M.schemaFlaeche(k2, WW, WH);
      if (bg === 'raster') { k2.strokeStyle = M.hd('rgba(71,85,105,.16)', 'rgba(148,163,184,.13)'); k2.lineWidth = 1; for (let x = 0; x <= WW; x += 25) { k2.beginPath(); k2.moveTo(x, 0); k2.lineTo(x, WH); k2.stroke(); } for (let y = 0; y <= WH; y += 25) { k2.beginPath(); k2.moveTo(0, y); k2.lineTo(WW, y); k2.stroke(); } }
      k2.strokeStyle = bg === 'weiss' ? '#64748b' : M.hd('#64748b', '#94a3b8'); k2.lineWidth = 3; k2.beginPath(); k2.moveTo(0, TISCH); k2.lineTo(WW, TISCH); k2.stroke(); } }
  function gefaessMalen(k2, t, Z) { const T = T_(t), g = T.g, inh = t.p.inhalt || {}, ges = summe(inh), oel = inh.oel || 0, S = Z.sim;
    if (!(Math.abs(t.rot || 0) > .1)) M.schatten(k2, 0, 2, T.w * 1.1, 6);
    if (T.fuss) { k2.fillStyle = 'rgba(37,99,235,.85)'; k2.beginPath(); k2.moveTo(-35, 0); k2.lineTo(-30, -9); k2.lineTo(30, -9); k2.lineTo(35, 0); k2.fill(); }
    if (T.korkring) { k2.fillStyle = '#a16207'; k2.beginPath(); k2.ellipse(0, -3, 30, 5, 0, 0, 7); k2.fill(); k2.fillStyle = '#ca8a04'; k2.beginPath(); k2.ellipse(0, -5, 22, 3, 0, 0, 7); k2.fill(); }
    const box = { x: -T.w / 2, y: -T.h, w: T.w, h: T.h };
    if (g.trichter && t.p.filter) { k2.fillStyle = 'rgba(255,255,255,.9)'; k2.beginPath(); k2.moveTo(-37, -118); k2.lineTo(0, -64); k2.lineTo(37, -118); k2.fill(); k2.strokeStyle = 'rgba(148,163,184,.8)'; k2.lineWidth = .8; k2.beginPath(); k2.moveTo(-12, -118); k2.lineTo(0, -64); k2.lineTo(12, -118); k2.stroke(); }
    M.glas(k2, T.form, box, () => {
      const rest = t.p.rest || {}; let ry = -g.b0; for (const [r, gr] of Object.entries(rest)) { if (gr < .02 || (g.trichter && r === 'sand')) continue; const hh = Math.min(10, 1 + Math.sqrt(gr) * 1.4); k2.fillStyle = RUECK[r][1]; const rnd = L.zufall(r.length * 31); for (let i = 0; i < 40 * Math.min(1, gr / 3 + .2); i++) { const x = (rnd() - .5) * g.P.rFn(1) * 1.8, y = ry - rnd() * hh; k2.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); } ry -= hh * .6; }
      if (ges > .01) { const hw = hoehe(g.P, ges - oel), ho = hoehe(g.P, ges), fa = farbeVon(inh);
        k2.save(); k2.translate(0, -(g.b0 + ho)); k2.scale(t.f || 1, 1); k2.rotate(-(t.rot || 0)); const B = 420;
        if (oel > .01) M.fluessigkeit(k2, -B, B, 0, ho - hw + .5, `rgba(${STOFF.oel.rgb},${STOFF.oel.a})`, S.siedet ? 1.5 : 0, Z.zeit);
        if (ges - oel > .01 && fa) M.fluessigkeit(k2, -B, B, oel > .01 ? ho - hw : 0, B, `rgba(${fa.rgb},${fa.a})`, S.siedet ? 1.8 : S.ruehr ? 1 : 0, Z.zeit);
        k2.restore();
        S.blasen.forEach(b => { k2.fillStyle = 'rgba(255,255,255,.35)'; k2.strokeStyle = 'rgba(255,255,255,.85)'; k2.lineWidth = .6; k2.beginPath(); k2.arc(b.x, b.y, b.r, 0, 7); k2.fill(); k2.stroke(); });
        if (S.ruehr) { const a = Z.zeit * 9; k2.fillStyle = '#f8fafc'; k2.strokeStyle = '#94a3b8'; k2.lineWidth = .8; k2.beginPath(); k2.ellipse(0, -g.b0 - 3, Math.abs(Math.cos(a)) * 14 + 3, 3, 0, 0, 7); k2.fill(); k2.stroke(); } }
      if (g.trichter && t.p.filter && (rest.sand || 0) > .05) { k2.fillStyle = RUECK.sand[1]; k2.beginPath(); const hh = Math.min(30, 4 + rest.sand * 2); k2.moveTo(-hh * .6, -64 - hh); k2.lineTo(0, -64); k2.lineTo(hh * .6, -64 - hh); k2.fill(); } });
    if (T.skala) { k2.strokeStyle = L.dunkel() ? 'rgba(220,235,245,.65)' : 'rgba(40,60,80,.6)'; k2.fillStyle = k2.strokeStyle; k2.lineWidth = .7; k2.font = '6px Segoe UI'; k2.textAlign = 'left';
      const x0 = t.typ === 'messzylinder' ? -15 : -g.P.rFn(5) + 2; for (const ml of T.skala) { const y = -(g.b0 + hoehe(g.P, ml)), xl = t.typ === 'erlenmeyer' ? -g.P.rFn(hoehe(g.P, ml)) + 2 : x0; k2.beginPath(); k2.moveTo(xl, y); k2.lineTo(xl + (T.skalaText(ml) ? 8 : 5), y); k2.stroke(); if (T.skalaText(ml)) k2.fillText(T.skalaText(ml), xl + 10, y + 2); }
      if (t.typ === 'messzylinder') for (let ml = 2; ml < 100; ml += 2) if (ml % 10) { const y = -(g.b0 + hoehe(g.P, ml)); k2.beginPath(); k2.moveTo(-15, y); k2.lineTo(-12, y); k2.stroke(); } }
    if (T.rundRand) { k2.strokeStyle = L.dunkel() ? 'rgba(200,225,240,.8)' : 'rgba(70,95,120,.9)'; k2.lineWidth = 2.5; k2.beginPath(); k2.moveTo(-g.rand - 2, -g.mund); k2.lineTo(g.rand + 2, -g.mund); k2.stroke(); } }
  function teilMalen(k2, t, opt = {}) { const T = T_(t); if (T.linie) return; const Z = { zeit, sim: sim(t), el: EL[t.id], messwerte: opt.messwerte };
    k2.save(); k2.translate(t.x, t.y); k2.rotate(t.rot || 0); k2.scale(skal(t) * (t.f || 1), skal(t));
    if (T.g) gefaessMalen(k2, t, Z); else T.zeichne(k2, t, Z); k2.restore(); }
  function linieMalen(k2, t, opt = {}) { const a = ende(t.a), b = ende(t.b), A = ansicht();
    if (t.typ === 'kabel' || t.typ === 'schlauch') { const d = Math.hypot(b.x - a.x, b.y - a.y), mx = (a.x + b.x) / 2, my = Math.max(a.y, b.y) + 20 + d * .18;
      const farbe = t.typ === 'kabel' ? KABELF[t.p.farbe] || '#dc2626' : 'rgba(234,120,40,.75)';
      k2.strokeStyle = 'rgba(0,0,0,.25)'; k2.lineWidth = (t.typ === 'kabel' ? 7 : 12) * G / 1.4; k2.lineCap = 'round'; k2.beginPath(); k2.moveTo(a.x, a.y + 2); k2.quadraticCurveTo(mx, my + 3, b.x, b.y + 2); k2.stroke();
      k2.strokeStyle = farbe; k2.lineWidth = (t.typ === 'kabel' ? 5.5 : 10) * G / 1.4; k2.beginPath(); k2.moveTo(a.x, a.y); k2.quadraticCurveTo(mx, my, b.x, b.y); k2.stroke();
      k2.strokeStyle = 'rgba(255,255,255,.35)'; k2.lineWidth = 1.5; k2.stroke(); k2.lineCap = 'butt';
      for (const e of [a, b]) { k2.fillStyle = t.typ === 'kabel' ? farbe : 'rgba(234,120,40,.9)'; k2.beginPath(); k2.arc(e.x, e.y, (t.typ === 'kabel' ? 6 : 8) * G / 1.4, 0, 7); k2.fill(); if (!e.ref && opt.griffe) { k2.strokeStyle = '#f59e0b'; k2.lineWidth = 2.5 / A.k; k2.setLineDash([4 / A.k, 3 / A.k]); k2.beginPath(); k2.arc(e.x, e.y, 13 / A.k, 0, 7); k2.stroke(); k2.setLineDash([]); } } return; }
    if (t.typ === 'pfeil') { const ang = Math.atan2(b.y - a.y, b.x - a.x), farbe = KABELF[t.p.farbe] || '#dc2626', sp = 18 * G / 1.4; k2.strokeStyle = farbe; k2.fillStyle = farbe; k2.lineWidth = 6 * G / 1.4; k2.lineCap = 'round'; k2.beginPath(); k2.moveTo(a.x, a.y); k2.lineTo(b.x - Math.cos(ang) * sp * .8, b.y - Math.sin(ang) * sp * .8); k2.stroke(); k2.lineCap = 'butt';
      k2.beginPath(); k2.moveTo(b.x, b.y); k2.lineTo(b.x - Math.cos(ang - .45) * sp, b.y - Math.sin(ang - .45) * sp); k2.lineTo(b.x - Math.cos(ang + .45) * sp, b.y - Math.sin(ang + .45) * sp); k2.fill();
      if (t.p.text) { k2.font = `700 ${22 * G / 1.4}px Segoe UI`; k2.textAlign = 'center'; k2.fillText(t.p.text, (a.x + b.x) / 2, (a.y + b.y) / 2 - 12); } return; }
    if (t.typ === 'text') { const fs = 24, txt = verdeckt ? (t.p.nr ? String(t.p.nr) : '?') : t.p.text || '…'; k2.font = `600 ${fs}px Segoe UI`; const tw = verdeckt ? Math.max(150, k2.measureText(t.p.text || '').width) + 24 : k2.measureText(txt).width + 24, th = fs + 14;
      const bx = a.x - tw / 2, by = a.y - th / 2, ex = L.clamp(b.x, bx, bx + tw), ey = L.clamp(b.y, by, by + th);
      k2.strokeStyle = L.dunkel() && bg !== 'weiss' ? '#e2e8f0' : '#1e293b'; k2.lineWidth = 2; k2.beginPath(); k2.moveTo(ex, ey); k2.lineTo(b.x, b.y); k2.stroke(); k2.fillStyle = k2.strokeStyle; k2.beginPath(); k2.arc(b.x, b.y, 4.5, 0, 7); k2.fill();
      k2.fillStyle = L.dunkel() && bg !== 'weiss' ? 'rgba(15,23,42,.92)' : 'rgba(255,255,255,.95)'; L.rr(k2, bx, by, tw, th, 8); k2.fill(); k2.lineWidth = 2; k2.stroke();
      if (verdeckt) { k2.fillStyle = M.fach(); k2.beginPath(); k2.arc(bx, by, 15, 0, 7); k2.fill(); k2.fillStyle = '#fff'; k2.font = '700 16px Segoe UI'; k2.textAlign = 'center'; k2.fillText(txt, bx, by + 6); }
      else { k2.fillStyle = L.dunkel() && bg !== 'weiss' ? '#f8fafc' : '#0f172a'; k2.textAlign = 'center'; k2.fillText(txt, a.x, a.y + fs * .36); } } }
  function szene(k2, opt) {
    hintergrund(k2);
    if (opt.foto && fotoBild && fotoAn) { const iw = fotoBild.naturalWidth || fotoBild.width, ih = fotoBild.naturalHeight || fotoBild.height, q = Math.min(WW / iw, WH / ih); k2.globalAlpha = deckkraft; k2.drawImage(fotoBild, (WW - iw * q) / 2, (WH - ih * q) / 2, iw * q, ih * q); k2.globalAlpha = 1; }
    for (const t of teile) if (t.typ === 'schlauch') linieMalen(k2, t, opt);
    for (const t of teile) teilMalen(k2, t, opt);
    for (const t of teile) if (T_(t).zeichneVorne) { k2.save(); k2.translate(t.x, t.y); k2.rotate(t.rot || 0); k2.scale(skal(t) * (t.f || 1), skal(t)); T_(t).zeichneVorne(k2, t); k2.restore(); }
    for (const s of stroeme) { const fa = s.farbe; k2.strokeStyle = fa ? `rgba(${fa.rgb},${Math.min(.9, fa.a + .2)})` : 'rgba(150,200,240,.7)'; k2.lineWidth = s.duenn ? 2.5 : 5; k2.beginPath(); k2.moveTo(s.x, s.y); for (let y = s.y; y <= s.y1; y += 6) k2.lineTo(s.x + Math.sin(y * .2 + zeit * 20) * .8, y); k2.stroke(); }
    for (const t of gefaesse()) for (const d of sim(t).dampf) { k2.fillStyle = `rgba(255,255,255,${d.a * .6})`; k2.beginPath(); k2.arc(d.x, d.y, d.r, 0, 7); k2.fill(); }
    for (const t of teile) if (t.typ === 'kabel' || t.typ === 'pfeil') linieMalen(k2, t, opt);
    for (const t of teile) if (t.typ === 'text') linieMalen(k2, t, opt);
  }
  // Auswahlrahmen und Griffe
  function auswahlMalen(k2) { const A = ansicht(); if (!wahl) return; const t = finde(wahl); if (!t) { wahl = null; return; } const T = T_(t);
    if (T.linie) { for (const e of [ende(t.a), ende(t.b)]) { k2.strokeStyle = '#2563eb'; k2.lineWidth = 3 / A.k; k2.beginPath(); k2.arc(e.x, e.y, 15 / A.k, 0, 7); k2.stroke(); } return; }
    const b = boxVon(t), ecken = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => welt(t, x, y));
    k2.strokeStyle = '#2563eb'; k2.lineWidth = 2 / A.k; k2.setLineDash([7 / A.k, 5 / A.k]); k2.beginPath(); ecken.forEach((p, i) => i ? k2.lineTo(p.x, p.y) : k2.moveTo(p.x, p.y)); k2.closePath(); k2.stroke(); k2.setLineDash([]);
    const gr = griffe(t), oben = welt(t, (b[0] + b[2]) / 2, b[1]); if (modus === 'bauen' || T.g || t.typ === 'thermometer') { k2.strokeStyle = '#2563eb'; k2.beginPath(); k2.moveTo(oben.x, oben.y); k2.lineTo(gr.dreh.x, gr.dreh.y); k2.stroke(); k2.fillStyle = '#fff'; k2.beginPath(); k2.arc(gr.dreh.x, gr.dreh.y, 13 / A.k, 0, 7); k2.fill(); k2.stroke(); k2.fillStyle = '#2563eb'; k2.font = `700 ${16 / A.k}px Segoe UI`; k2.textAlign = 'center'; k2.fillText('↻', gr.dreh.x, gr.dreh.y + 6 / A.k); }
    if (modus === 'bauen') { k2.fillStyle = '#2563eb'; k2.fillRect(gr.gross.x - 10 / A.k, gr.gross.y - 10 / A.k, 20 / A.k, 20 / A.k); k2.fillStyle = '#fff'; k2.font = `700 ${13 / A.k}px Segoe UI`; k2.fillText('⤡', gr.gross.x, gr.gross.y + 5 / A.k); } }

  v.loop(dt => { zeit += dt; simuliere(dt); const W = C.w, Hh = C.h, A = ansicht(); c.clearRect(0, 0, W, Hh); c.fillStyle = L.dunkel() ? '#0b1220' : '#e2e8f0'; c.fillRect(0, 0, W, Hh);
    c.save(); c.translate(A.ox, A.oy); c.scale(A.k, A.k); c.beginPath(); c.rect(0, 0, WW, WH); c.clip(); szene(c, { foto: true, griffe: true, messwerte: true });
    if (snapZeig && zug) { c.strokeStyle = '#16a34a'; c.lineWidth = 3 / A.k; c.beginPath(); c.arc(snapZeig.x, snapZeig.y, 12 / A.k, 0, 7); c.stroke(); }
    auswahlMalen(c); c.restore();
    if (!teile.length) { c.fillStyle = L.farbe('text'); c.font = '600 20px Segoe UI'; c.textAlign = 'center'; c.fillText(foto ? 'Jetzt Geräte aus der Teile-Kiste (rechts) auf das Foto legen.' : '📷 Foto aufnehmen oder laden – oder rechts eine Vorlage wählen.', W / 2, Hh / 2); c.font = '15px Segoe UI'; c.fillText('Geräte ziehen = verschieben · antippen = einstellen · ↻ = drehen · ⤡ = Größe', W / 2, Hh / 2 + 30); }
    // Messwerte-Leiste
    const therm = teile.filter(t => t.typ === 'thermometer'), mg = teile.filter(t => t.typ === 'messgeraet');
    const zeilen = [`⏱ Versuchszeit ${Math.floor(simZeit / 60)}:${String(Math.floor(simZeit % 60)).padStart(2, '0')} min${zeitraffer > 1 ? ` (Zeitraffer ×${zeitraffer})` : ''}`, ...therm.map((t, i) => `🌡 Thermometer ${therm.length > 1 ? i + 1 : ''}: ${sim(t).anzeigeT > 110 ? 'über 110' : zk(sim(t).anzeigeT, 1)} °C`), ...mg.map((t, i) => { const e = EL[t.id]; return `🔌 ${t.p.modus === 'A' ? 'I' : 'U'}${mg.length > 1 ? i + 1 : ''} = ${!e ? '0' : t.p.modus === 'A' ? z(e.Iab, 3) + ' A' : z(e.Uab, 2) + ' V'}`; })];
    if (modus === 'durch' && teile.length) { c.font = '600 14px Segoe UI'; const bw = Math.max(...zeilen.map(s => c.measureText(s).width)) + 24; c.fillStyle = 'rgba(15,23,42,.85)'; L.rr(c, 12, 12, bw, zeilen.length * 22 + 14, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; zeilen.forEach((s, i) => c.fillText(s, 24, 34 + i * 22)); }
    if (mikroAuf) { const t = finde(mikroAuf); if (!t) mikroAuf = null; else { c.fillStyle = 'rgba(2,6,23,.82)'; c.fillRect(0, 0, W, Hh); const R = Math.min(W, Hh) * .38; praeparatMalen(c, t.p.praep, W / 2, Hh / 2, R); c.fillStyle = '#fff'; c.font = '600 18px Segoe UI'; c.textAlign = 'center'; c.fillText('Blick durchs Mikroskop: ' + PRAEP[t.p.praep] + ' (etwa 100-fach)', W / 2, Hh / 2 + R + 34); c.font = '14px Segoe UI'; c.fillText('Antippen = schließen', W / 2, Hh / 2 + R + 56); } } });

  // --- Bedienung auf der Bühne
  v.zeiger(C.cv, { down: p => { const w = zuWelt(p), A = ansicht(); if (mikroAuf) { mikroAuf = null; return; }
      zug = { start: p, w0: w, bewegt: false };
      const sel = wahl && finde(wahl);
      if (sel && !T_(sel).linie) { const gr = griffe(sel); if ((modus === 'bauen' || T_(sel).g || sel.typ === 'thermometer') && Math.hypot(w.x - gr.dreh.x, w.y - gr.dreh.y) < 22 / A.k) { merken(); zug.art = 'dreh'; zug.t = sel; return; } if (modus === 'bauen' && Math.hypot(w.x - gr.gross.x, w.y - gr.gross.y) < 22 / A.k) { merken(); zug.art = 'gross'; zug.t = sel; zug.s0 = sel.s; zug.d0 = Math.hypot(w.x - sel.x, w.y - sel.y); return; } }
      // Linien-Enden und Beschriftungen zuerst
      for (let i = teile.length - 1; i >= 0; i--) { const t = teile[i]; if (!T_(t).linie) continue; for (const s of ['b', 'a']) { const e = ende(t[s]); if (Math.hypot(w.x - e.x, w.y - e.y) < 18 / A.k) { merken(); zug.art = 'ende'; zug.t = t; zug.s = s; wahl = t.id; return; } }
        if (t.typ === 'text') { const a = t.a; if (Math.abs(w.x - a.x) < 90 && Math.abs(w.y - a.y) < 22) { merken(); zug.art = 'textbox'; zug.t = t; zug.dx = w.x - a.x; zug.dy = w.y - a.y; wahl = t.id; return; } } }
      const reihe = modus === 'durch' ? [...teile.filter(t => !T_(t).tipp), ...teile.filter(t => T_(t).tipp)] : teile; /* beim Durchführen haben bedienbare Geräte Vorrang */
      for (let i = reihe.length - 1; i >= 0; i--) { const t = reihe[i]; if (trifft(t, w)) { merken(); zug.art = 'teil'; zug.t = t; zug.dx = w.x - t.x; zug.dy = w.y - t.y; zug.mit = mitnehmen(t); return; } }
      zug.art = 'leer'; },
    move: p => { if (!zug) return; const w = zuWelt(p); if (Math.hypot(p.x - zug.start.x, p.y - zug.start.y) > 6) zug.bewegt = true; if (!zug.bewegt) return; const t = zug.t;
      if (zug.art === 'teil') { const ox = t.x, oy = t.y; t.x = w.x - zug.dx; t.y = w.y - zug.dy; andocken(t); const dx = t.x - ox, dy = t.y - oy; for (const m of zug.mit) { m.x += dx; m.y += dy; } }
      else if (zug.art === 'dreh') { const mp = welt(t, 0, -T_(t).h / 2); let a = Math.atan2(w.x - mp.x, -(w.y - mp.y)); const st = Math.PI / 36; if (Math.abs(a) < st * 1.5) a = 0; t.rot = Math.round(a / st) * st; }
      else if (zug.art === 'gross') { t.s = L.clamp(zug.s0 * Math.hypot(w.x - t.x, w.y - t.y) / Math.max(10, zug.d0), .3, 4); }
      else if (zug.art === 'ende') { const e = t[zug.s]; e.x = w.x; e.y = w.y; delete e.ref; if (t.typ === 'kabel' || t.typ === 'schlauch') { const n = polNah(w); if (n && ((t.typ === 'kabel') === (n.art === 'pol'))) { e.ref = { id: n.id, i: n.i }; ende(e); } } }
      else if (zug.art === 'textbox') { t.a.x = w.x - zug.dx; t.a.y = w.y - zug.dy; } },
    up: p => { const z2 = zug; zug = null; snapZeig = null; if (!z2) return; if (z2.bewegt) { if (z2.art !== 'leer') { rueck.length && JSON.stringify({ teile, nid }) === rueck[rueck.length - 1] && rueck.pop(); speichernAuto(); } return; }
      rueck.length && JSON.stringify({ teile, nid }) === rueck[rueck.length - 1] && rueck.pop();
      if (z2.art === 'leer') { wahl = null; v.amObjektZu(); return; }
      const t = z2.t; if (modus === 'durch' && T_(t).tipp && z2.art === 'teil') { tippen(t); v.aktualisiere(); }
      wahl = t.id; einstellfeld(t, p); } });
  // Teile, die auf einem verschobenen Teil stehen oder an ihm hängen, wandern mit (z. B. Becherglas auf dem Dreifuß, Klemme am Stativ)
  function mitnehmen(t) { const mit = new Set(), pruef = (basis) => { for (const o of teile) { if (o === t || mit.has(o) || T_(o).linie) continue; const sz = T_(o).sitz || { art: 'auflage', x: 0, y: 0 }, sp = welt(o, sz.x, sz.y);
      for (const a of T_(basis).anker || []) { if (a.art === 'stange' && sz.art === 'stange') { const p0 = welt(basis, a.x, a.y0), p1 = welt(basis, a.x, a.y1); if (Math.abs(sp.x - p0.x) < 2 && sp.y <= p0.y && sp.y >= p1.y) { mit.add(o); pruef(o); } }
        else if (a.art === sz.art && a.art !== 'stange') { const ap = welt(basis, a.x, a.y); if (Math.hypot(ap.x - sp.x, ap.y - sp.y) < 2) { mit.add(o); pruef(o); } }
        else if (a.art === 'achse' && (T_(o).g || o.typ === 'thermometer')) { const ap = welt(basis, a.x, a.y), bot = welt(o, 0, 0), top = welt(o, 0, -T_(o).h); if (Math.abs(ap.x - bot.x) < 2 && ap.y > top.y && ap.y < bot.y) { mit.add(o); pruef(o); } } } } };
    if (t.typ === 'dreifuss' || t.typ === 'stativ' || t.typ === 'klemme' || t.typ === 'ring' || t.typ === 'heizplatte' || t.typ === 'waage' || t.typ === 'staender') pruef(t); return [...mit]; }
  function tippen(t) { const T = T_(t);
    if (T.tipp === 'an') { t.p.an = !t.p.an; L.toast(t.p.an ? (t.typ === 'bunsenbrenner' ? '🔥 Brenner an. Luftzufuhr im Einstellfeld ändern.' : '🔥 an') : 'aus'); }
    else if (T.tipp === 'schalter') t.p.zu = !t.p.zu;
    else if (T.tipp === 'uhr') { if (t.p.laeuft) t.p.laeuft = false; else if (t.p.t > 0) t.p.t = 0; else t.p.laeuft = true; L.toast(t.p.laeuft ? '⏱ Stoppuhr läuft' : t.p.t > 0 ? '⏸ angehalten – nochmal antippen = auf 0' : 'Stoppuhr auf 0'); }
    else if (T.tipp === 'tara') { t.p.tara = (t.p.tara || 0) + (sim(t).masse || 0); L.toast('Waage auf 0 gestellt (Tara).'); }
    else if (T.tipp === 'mikro') mikroAuf = t.id; }

  // --- Einstellfeld am Gerät
  function einstellfeld(t, p) { const T = T_(t), feld = [];
    if (T.g && !T.g.trichter) { const ml = fluessigMl(t), fa = farbeVon(t.p.inhalt), ph = phVon(t.p.inhalt);
      feld.push(h('div', { class: 'hint' }, `Inhalt: ${inhaltText(t.p.inhalt)}${ph != null && ml > 0 ? ` · pH ≈ ${zk(ph, 1)}` : ''} · ${zk(sim(t).T, 0)} °C`));
      if (Object.keys(t.p.rest || {}).some(k => t.p.rest[k] > .02)) feld.push(h('div', { class: 'hint' }, 'Rückstand: ' + Object.entries(t.p.rest).filter(([, g]) => g > .02).map(([r, g]) => `${RUECK[r][0]} ${zk(g, 1)} g`).join(' · ')));
      const sel = h('select', { class: 'knopf', onchange: e => { stoffWahl = e.target.value; } }, ...Object.entries(STOFF).map(([k, S]) => h('option', { value: k, selected: k === stoffWahl }, S.n)));
      const max = VOLL[t.typ] * 1.15, schritte = t.typ === 'reagenzglas' ? [1, 5] : t.typ === 'petrischale' ? [5, 20] : [10, 50];
      feld.push(sel, h('div', { class: 'reihe' }, ...schritte.map(d => v.knopf(`+ ${d} mL`, () => { merken(); const frei = Math.max(0, T.g.P.max * .97 - fluessigMl(t)), dd = Math.min(d, frei); if (dd <= 0) { L.toast('Das Gefäß ist voll.'); return; } t.p.inhalt[stoffWahl] = (t.p.inhalt[stoffWahl] || 0) + dd; einstellfeld(t, p); }, 'prim')),
        v.knopf('🗑 leeren', () => { merken(); t.p.inhalt = {}; t.p.rest = {}; sim(t).T = RAUM; einstellfeld(t, p); })));
      if (max) feld.push(v.text(`Nennvolumen etwa ${VOLL[t.typ]} mL. Kippen (↻ ziehen) = ausgießen in das Gefäß darunter.`)); }
    if (t.typ === 'trichter') feld.push(v.wahl([[true, '📄 mit Filterpapier'], [false, 'ohne Filter']], !!t.p.filter, w => { t.p.filter = w; }), v.text('Gieße eine Flüssigkeit hinein (Gefäß darüber kippen). Das Filtrat läuft in das Gefäß darunter.'));
    if (t.typ === 'bunsenbrenner') feld.push(v.wahl([[true, '🔥 an'], [false, 'aus']], t.p.an, w => { t.p.an = w; }), v.slider({ label: 'Luftzufuhr', min: 0, max: 1, step: .05, wert: t.p.luft, format: q => q < .3 ? 'zu (leuchtende Flamme)' : q > .7 ? 'offen (rauschende Flamme)' : 'halb', onInput: q => { t.p.luft = q; } }));
    if (t.typ === 'heizplatte') feld.push(v.wahl([[true, 'Heizen an'], [false, 'aus']], t.p.an, w => { t.p.an = w; }), v.stufen({ label: 'Heizstufe', min: 1, max: 5, wert: t.p.stufe, onInput: q => { t.p.stufe = q; } }), v.wahl([[true, '🌀 Rühren an'], [false, 'Rühren aus']], !!t.p.ruehren, w => { t.p.ruehren = w; }));
    if (t.typ === 'kerze') feld.push(v.wahl([[true, '🕯 an'], [false, 'aus']], t.p.an, w => { t.p.an = w; }));
    if (t.typ === 'schalter') feld.push(v.wahl([[true, 'geschlossen (Strom fließt)'], [false, 'offen']], t.p.zu, w => { t.p.zu = w; }));
    if (t.typ === 'widerstand') feld.push(v.wahl([[10, '10 Ω'], [47, '47 Ω'], [100, '100 Ω'], [220, '220 Ω']], t.p.R, w => { t.p.R = w; }));
    if (t.typ === 'messgeraet') feld.push(v.wahl([['V', 'Voltmeter (parallel)'], ['A', 'Amperemeter (in Reihe)']], t.p.modus, w => { t.p.modus = w; }));
    if (t.typ === 'lampe' && t.p.durch) feld.push(v.knopf('💡 neue Lampe einsetzen', () => { t.p.durch = false; }));
    if (t.typ === 'stoppuhr') feld.push(h('div', { class: 'reihe' }, v.knopf(t.p.laeuft ? '⏸ Stopp' : '▶ Start', () => { t.p.laeuft = !t.p.laeuft; einstellfeld(t, p); }, 'prim'), v.knopf('↺ auf 0', () => { t.p.laeuft = false; t.p.t = 0; })), v.text('Die Stoppuhr zählt die Versuchszeit (mit Zeitraffer).'));
    if (t.typ === 'waage') feld.push(v.knopf('⚖️ Tara (auf 0 stellen)', () => tippen(t)), v.knopf('Tara löschen', () => { t.p.tara = 0; }));
    if (t.typ === 'mikroskop') feld.push(v.wahl(Object.entries(PRAEP), t.p.praep, w => { t.p.praep = w; }), v.knopf('🔬 Hindurchschauen', () => { mikroAuf = t.id; }, 'prim'));
    if (t.typ === 'stopfen') feld.push(v.wahl([['keins', 'ohne Rohr'], ['gerade', 'gerades Rohr'], ['gewinkelt', 'gewinkeltes Rohr']], t.p.rohr, w => { t.p.rohr = w; }));
    if (t.typ === 'kuehler') feld.push(v.wahl([[true, 'Kühlwasser an'], [false, 'aus']], t.p.wasser, w => { t.p.wasser = w; }));
    if (t.typ === 'dreifuss') feld.push(v.wahl([[true, 'mit Drahtnetz'], [false, 'ohne']], t.p.netz !== false, w => { t.p.netz = w; }));
    if (t.typ === 'kabel' || t.typ === 'pfeil') feld.push(v.wahl(Object.keys(KABELF).map(k => [k, k]), t.p.farbe, w => { t.p.farbe = w; }), v.text(t.typ === 'kabel' ? 'Die Kabelenden auf die Anschlüsse (Pole, Klemmen) ziehen – sie rasten ein.' : 'Die Pfeilenden ziehen.'));
    if (t.typ === 'pfeil' || t.typ === 'text') { const inp = h('input', { type: 'text', value: t.p.text || '', class: 'knopf', style: { width: '100%' }, oninput: e => { t.p.text = e.target.value; } }); feld.push(h('div', { class: 'hint' }, t.typ === 'text' ? 'Text der Beschriftung:' : 'Text am Pfeil (z. B. Wärme):'), inp); setTimeout(() => inp.focus(), 30); }
    // allgemeine Knöpfe (nur beim Aufbauen)
    if (modus === 'bauen') { if (!T.linie) feld.push(v.stufen({ label: 'Größe', min: 30, max: 300, step: 10, wert: Math.round((t.s || 1) * 100), format: q => q + ' %', onInput: q => { t.s = q / 100; } }),
        h('div', { class: 'reihe' }, v.knopf('↺ 15°', () => { t.rot = (t.rot || 0) - Math.PI / 12; }), v.knopf('↻ 15°', () => { t.rot = (t.rot || 0) + Math.PI / 12; }), v.knopf('gerade', () => { t.rot = 0; }), v.knopf('↔ spiegeln', () => { t.f = -(t.f || 1); })));
      feld.push(h('div', { class: 'reihe' }, v.knopf('⧉ Kopie', () => { merken(); const k = JSON.parse(JSON.stringify(t)); k.id = 'p' + nid++; if (T.linie) { for (const s of ['a', 'b']) { ende(k[s]); delete k[s].ref; k[s].x += 40; k[s].y += 40; } } else { k.x += 40; } teile.push(k); wahl = k.id; }),
        v.knopf('⤒ nach vorn', () => { merken(); teile = teile.filter(x => x !== t); teile.push(t); }), v.knopf('⤓ nach hinten', () => { merken(); teile = teile.filter(x => x !== t); teile.unshift(t); }),
        v.knopf('🗑 löschen', () => { merken(); teile = teile.filter(x => x !== t); wahl = null; v.amObjektZu(); speichernAuto(); }))); }
    const T0 = T.linie ? ende(t.a) : welt(t, (boxVon(t)[0] + boxVon(t)[2]) / 2, boxVon(t)[1]), sp = zuSchirm(T0);
    v.amObjekt(sp.x, Math.max(40, sp.y), T.n, ...feld); }

  // --- Foto
  const fotoLaden = datei => { if (!datei) return; const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { // verkleinern, damit es gespeichert werden kann
        const q = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * q); cv.height = Math.round(img.height * q); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        foto = cv.toDataURL('image/jpeg', .8); const b = new Image(); b.onload = () => { fotoBild = b; fotoAn = true; deckkraft = .65; deckSlider.setze(deckkraft); v.aktualisiere(); speichernAuto(); }; b.src = foto; L.toast('📷 Foto geladen. Jetzt die Geräte darauflegen.'); }; img.src = r.result; }; r.readAsDataURL(datei); };
  const inKamera = h('input', { type: 'file', accept: 'image/*', capture: 'environment', style: { display: 'none' }, onchange: e => fotoLaden(e.target.files[0]) });
  const inDatei = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' }, onchange: e => fotoLaden(e.target.files[0]) });
  const deckSlider = v.slider({ label: 'Foto durchscheinend', min: 0, max: 1, step: .05, wert: deckkraft, format: q => Math.round(q * 100) + ' %', onInput: q => { deckkraft = q; } });

  // --- Teile-Kiste mit kleinen Vorschaubildern
  const kiste = h('div', { class: 'reihe', style: { flexWrap: 'wrap', gap: '6px' } });
  const vorschau = typ => { const cv = h('canvas', { width: 104, height: 104, style: { width: '52px', height: '52px', display: 'block', margin: '0 auto' } }), k2 = cv.getContext('2d'), T = TYP[typ];
    if (T.linie) { k2.font = '44px Segoe UI'; k2.textAlign = 'center'; k2.fillText({ kabel: '〰', schlauch: '➰', text: '🏷', pfeil: '➡' }[typ], 52, 70); return cv; }
    const t = neuesTeil(typ, 0, 0); if (T.g && VOLL[typ]) t.p.inhalt = { wasser: VOLL[typ] * .55 }; if (typ === 'bunsenbrenner') t.p.an = true; const b = T.box || [-T.w / 2, -T.h, T.w / 2, 0], q = 88 / Math.max(b[2] - b[0], b[3] - b[1]);
    k2.translate(52 - (b[0] + b[2]) / 2 * q, 96 - b[3] * q); k2.scale(q, q); const Z = { zeit: 1, sim: { T: RAUM, anzeigeT: 40, blasen: [], dampf: [], winkel: .5 }, el: typ === 'lampe' ? { P: 1.1 } : null };
    try { if (T.g) { const altS = SIM[t.id]; SIM[t.id] = Z.sim; gefaessMalen(k2, t, Z); if (altS) SIM[t.id] = altS; else delete SIM[t.id]; } else T.zeichne(k2, t, Z); if (T.zeichneVorne) T.zeichneVorne(k2, t); } catch (e) { } nid--; return cv; };
  const kisteZeichnen = () => { kiste.innerHTML = ''; for (const [typ, T] of Object.entries(TYP)) { if (T.kat !== kat) continue;
    kiste.append(h('button', { class: 'knopf', style: { width: '92px', padding: '4px', flexDirection: 'column', fontSize: '11px', lineHeight: '1.15' }, title: T.n, onclick: () => hinzufuegen(typ) }, vorschau(typ), h('div', {}, T.n))); } };
  function hinzufuegen(typ) { merken(); const T = TYP[typ], frei = 300 + (teile.length % 6) * 170; let t;
    if (T.linie) t = neuesTeil(typ, 800, 500); else { t = neuesTeil(typ, frei, TISCH); if (T.sitz && T.sitz.art === 'stange') { const st = teile.find(o => o.typ === 'stativ'); if (st) { const sp = welt(t, T.sitz.x, T.sitz.y); t.x += st.x - sp.x; t.y = 520; } else t.y = 520; } if (typ === 'stopfen') t.y = 500; }
    if (T.g && VOLL[typ] && typ !== 'trichter') t.p.inhalt = {}; teile.push(t); wahl = t.id; L.toast(T.n + ' hinzugefügt – jetzt an die richtige Stelle ziehen.'); speichernAuto(); }

  // --- Beschriften
  const autoBeschriften = () => { merken(); teile = teile.filter(t => t.typ !== 'text' || !t.p.auto); let n = 0;
    for (const t of teile.filter(t => !T_(t).linie)) { const T = T_(t), b = boxVon(t), mitte = welt(t, (b[0] + b[2]) / 2, (b[1] * .5 + b[3] * .5)), rechts = mitte.x > WW / 2;
      let txt = T.n.replace(/ \(.*\)$/, ''); if (T.g && fluessigMl(t) > .1) txt += ' mit ' + Object.keys(t.p.inhalt).map(s => STOFF[s].n).join(' + ');
      const lab = neuesTeil('text', 0, 0, { p: { text: txt, auto: true } }); lab.a = { x: L.clamp(mitte.x + (rechts ? 230 : -230), 120, WW - 120), y: L.clamp(mitte.y - 30 + (n % 3) * 26, 40, WH - 40) }; lab.b = { x: mitte.x, y: mitte.y }; teile.push(lab); n++; }
    nummerieren(); L.toast(n + ' Beschriftungen gesetzt – zum Ordnen die Schilder ziehen.'); };
  const nummerieren = () => { let i = 1; teile.filter(t => t.typ === 'text').forEach(t => { t.p.nr = i++; }); };

  // --- Speichern / Laden
  const zustand = () => ({ v: 1, name, fach, G, bg, notiz, teile, foto, datum: new Date().toISOString() });
  const laden = o => { teile = o.teile || []; nid = 1 + Math.max(0, ...teile.map(t => +String(t.id).slice(1) || 0)); G = o.G || 1.4; bg = o.bg || 'labor'; name = o.name || ''; notiz = o.notiz || ''; foto = o.foto || null; fotoBild = null; Object.keys(SIM).forEach(k => delete SIM[k]); simZeit = 0; mess = [];
    if (foto) { const b = new Image(); b.onload = () => { fotoBild = b; }; b.src = foto; } nameIn.value = name; notizIn.value = notiz; gSlider.setze(G); bgWahl.setze(bg); wahl = null; v.amObjektZu(); };
  const speichernAuto = () => { try { localStorage.setItem(SPEICHER + '.aktuell', JSON.stringify(zustand())); } catch (e) { try { localStorage.setItem(SPEICHER + '.aktuell', JSON.stringify(Object.assign(zustand(), { foto: null }))); } catch (x) {} } };
  const liste = () => { try { return JSON.parse(localStorage.getItem('labor.foto.liste') || '[]'); } catch (e) { return []; } };
  const speichern = () => { name = nameIn.value.trim() || 'Mein Versuch'; notiz = notizIn.value; const l = liste().filter(x => !(x.name === name && x.fach === fach)); l.unshift(zustand());
    try { localStorage.setItem('labor.foto.liste', JSON.stringify(l)); gespeichert = true; L.toast('💾 Gespeichert: ' + name); } catch (e) { try { l[0].foto = null; localStorage.setItem('labor.foto.liste', JSON.stringify(l)); gespeichert = true; L.toast('💾 Gespeichert (ohne Foto – Speicher fast voll). Sichern Sie mit „⬇ Als Datei“ auch das Foto.'); } catch (x) { L.toast('Speicher voll – bitte „⬇ Als Datei“ benutzen.'); } } meineZeichnen(); };
  const meine = h('div', {});
  const meineZeichnen = () => { meine.innerHTML = ''; const l = liste(); if (!l.length) { meine.append(v.text('Noch nichts gespeichert.')); return; }
    l.forEach((o, i) => meine.append(h('div', { class: 'reihe' }, h('button', { class: 'knopf', style: { flex: '1', justifyContent: 'flex-start' }, onclick: () => { merken(); laden(o); L.toast('Geladen: ' + o.name); } }, `📂 ${o.name}`, h('small', { style: { opacity: .6, marginLeft: '6px' } }, L.FAECHER[o.fach] ? L.FAECHER[o.fach].name : '')),
      h('button', { class: 'knopf', title: 'Löschen', onclick: () => { if (!confirm(`„${o.name}“ löschen?`)) return; const l2 = liste(); l2.splice(i, 1); try { localStorage.setItem('labor.foto.liste', JSON.stringify(l2)); } catch (e) {} meineZeichnen(); } }, '🗑')))); };
  const herunterladen = (blobOderUrl, dateiname) => { const a = h('a', { href: typeof blobOderUrl === 'string' ? blobOderUrl : URL.createObjectURL(blobOderUrl), download: dateiname }); document.body.append(a); a.click(); a.remove(); };
  const dateiName = () => (nameIn.value.trim() || 'versuch').replace(/[^\wäöüÄÖÜß -]/g, '').replace(/\s+/g, '-');
  const bild = (mitFoto, verdecken) => { const alt = verdeckt; verdeckt = verdecken; const cv = document.createElement('canvas'); cv.width = WW * 1.5; cv.height = WH * 1.5; const k2 = cv.getContext('2d'); k2.scale(1.5, 1.5); szene(k2, { foto: mitFoto, griffe: false, messwerte: true }); verdeckt = alt; return cv; };
  const inJson = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, onchange: e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const o = JSON.parse(r.result); if (!Array.isArray(o.teile)) throw 0; merken(); laden(o); L.toast('Geöffnet: ' + (o.name || f.name)); } catch (x) { L.toast('Diese Datei ist kein gespeicherter Foto-Versuch.'); } }; r.readAsText(f); } });
  const arbeitsblatt = () => { const labels = teile.filter(t => t.typ === 'text'); nummerieren(); const w = window.open('', '_blank'); if (!w) { L.toast('Das Drucken wurde vom Browser blockiert.'); return; }
    const url = bild(false, true).toDataURL('image/png'), esc = s => String(s || '').replace(/[&<>]/g, c2 => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c2]);
    w.document.write(`<!doctype html><html lang="de"><meta charset="utf-8"><title>${esc(nameIn.value || 'Versuch')}</title><style>body{font:15px/1.5 Segoe UI,sans-serif;margin:1.5cm;color:#111}h1{font-size:21px;margin:0 0 4px}img{width:100%;border:1px solid #ccc;border-radius:6px}.z{display:flex;gap:10px;margin:7px 0}.z b{width:28px}.z span{flex:1;border-bottom:1px solid #999}.l{page-break-before:always}</style>
      <h1>${esc(nameIn.value || 'Versuchsaufbau')}</h1><div>Name: ____________________ &nbsp; Klasse: ______ &nbsp; Datum: ${new Date().toLocaleDateString('de-DE')}</div><p><b>Aufgabe:</b> Beschrifte die Geräte des Versuchsaufbaus.</p><img src="${url}">
      ${labels.map(t => `<div class="z"><b>${t.p.nr}</b><span></span></div>`).join('')}${notizIn.value ? `<p><b>Hinweise:</b> ${esc(notizIn.value).replace(/\n/g, '<br>')}</p>` : ''}
      <div class="l"><h1>Lösung</h1>${labels.map(t => `<div class="z"><b>${t.p.nr}</b>${esc(t.p.text)}</div>`).join('')}</div><script>setTimeout(()=>print(),400)<\/script></html>`); w.document.close(); };

  // --- Messreihe
  function notieren(still) { const therm = teile.filter(t => t.typ === 'thermometer'), mg = teile.filter(t => t.typ === 'messgeraet');
    if (!therm.length && !mg.length) { if (!still) L.toast('Lege zuerst ein Thermometer oder ein Messgerät dazu.'); return; }
    mess.push({ t: simZeit, T: therm.map(t => sim(t).anzeigeT), M: mg.map(t => { const e = EL[t.id]; return { modus: t.p.modus, w: !e ? 0 : t.p.modus === 'A' ? e.Iab : e.Uab }; }) }); if (!still) L.toast('📏 Messwert notiert.'); v.aktualisiere(); }

  // --- Regler (rechts)
  const nameIn = h('input', { type: 'text', class: 'knopf', placeholder: 'Name des Versuchs', style: { width: '100%' }, oninput: e => { name = e.target.value; } });
  const notizIn = h('textarea', { class: 'knopf', rows: 3, placeholder: 'Kurze Anleitung oder Hinweise (erscheinen auf dem Arbeitsblatt)', style: { width: '100%', minHeight: '64px' }, oninput: e => { notiz = e.target.value; } });
  const gSlider = v.slider({ label: 'Maßstab aller Geräte', min: .5, max: 3.5, step: .05, wert: G, format: q => Math.round(q / 1.4 * 100) + ' %', onInput: q => { G = q; } });
  const bgWahl = v.wahl([['labor', 'Labor'], ['weiss', 'Weiß'], ['raster', 'Karopapier']], bg, w => { bg = w; });
  const katWahl = v.wahl(KATS, kat, w => { kat = w; kisteZeichnen(); });
  const bauTeil = h('div', {}, v.titel('🧰 Teile-Kiste'), katWahl, kiste, v.text('Antippen = Gerät auf den Tisch legen. Dann an die richtige Stelle ziehen – Geräte rasten am Stativ, auf dem Dreifuß, der Heizplatte und der Waage ein.'));
  const durchTeil = h('div', {}, v.titel('▶ Durchführen'), v.text('Brenner, Heizplatte, Teelicht, Schalter, Stoppuhr und Waage antippen = bedienen. Gefäße antippen = Flüssigkeit einfüllen. Am ↻ kippen = ausgießen. Mikroskop antippen = hindurchschauen.'),
    v.titel('Zeitraffer'), v.wahl([[1, 'echt (1×)'], [10, '10×'], [30, '30×']], zeitraffer, w => { zeitraffer = w; }),
    h('div', { class: 'reihe' }, v.knopf('📏 Messwert notieren', () => notieren(false), 'prim'), v.knopf('🗑 Messreihe', () => { mess = []; })),
    v.wahl([[false, 'manuell'], [true, 'automatisch alle 30 s']], autoMess, w => { autoMess = w; letzteAuto = simZeit; }),
    v.knopf('⟲ Zeit und Temperaturen zurücksetzen', () => { simZeit = 0; mess = []; Object.values(SIM).forEach(S => { S.T = RAUM; S.anzeigeT = RAUM; S.blasen = []; S.dampf = []; }); teile.forEach(t => { if (t.typ === 'stoppuhr') { t.p.t = 0; t.p.laeuft = false; } }); }));
  const modusWahl = v.wahl([['bauen', '🧰 Aufbauen'], ['durch', '▶ Durchführen']], modus, w => { modus = w; bauTeil.style.display = w === 'bauen' ? '' : 'none'; durchTeil.style.display = w === 'durch' ? '' : 'none'; v.amObjektZu(); });
  durchTeil.style.display = 'none';
  v.regler.append(modusWahl,
    v.titel('📷 Foto vom echten Aufbau'), h('div', { class: 'reihe' }, v.knopf('📷 Foto aufnehmen', () => inKamera.click(), 'prim'), v.knopf('🖼 Bild laden', () => inDatei.click())), inKamera, inDatei, deckSlider,
    h('div', { class: 'reihe' }, v.knopf('👁 Foto ein/aus', () => { fotoAn = !fotoAn; L.toast(fotoAn ? 'Foto eingeblendet' : 'Foto ausgeblendet – jetzt sieht man die Skizze.'); }), v.knopf('Foto entfernen', () => { foto = null; fotoBild = null; speichernAuto(); })),
    v.titel('Hintergrund der Skizze'), bgWahl, gSlider,
    bauTeil, durchTeil,
    v.titel('🏷 Beschriften'), h('div', { class: 'reihe' }, v.knopf('🏷 Alle Geräte beschriften', autoBeschriften, 'prim'), v.knopf('🙈 Übung: Namen verdecken', () => { verdeckt = !verdeckt; nummerieren(); L.toast(verdeckt ? 'Namen verdeckt – die Klasse beschriftet die Nummern.' : 'Namen wieder sichtbar.'); })),
    v.titel('Vorlagen'), v.wahl(Object.entries(VORLAGEN).map(([k, V]) => [k, V.n]), null, w => { if (teile.length && !confirm('Den jetzigen Aufbau durch die Vorlage ersetzen? (Mit „↶ Rückgängig“ kommt er zurück.)')) return; vorlage(w); }),
    v.titel('💾 Speichern und weitergeben'), nameIn, notizIn,
    h('div', { class: 'reihe' }, v.knopf('💾 Speichern', speichern, 'prim'), v.knopf('↶ Rückgängig', rueckgaengig), v.knopf('🗑 Alles leeren', () => { if (!teile.length || confirm('Alle Geräte entfernen?')) { merken(); teile = []; wahl = null; v.amObjektZu(); } })),
    h('div', { class: 'reihe' }, v.knopf('🖼 Als Bild', () => bild(false, false).toBlob(b => herunterladen(b, dateiName() + '.png'))), v.knopf('🖨 Arbeitsblatt', arbeitsblatt), v.knopf('⬇ Als Datei', () => herunterladen(new Blob([JSON.stringify(zustand())], { type: 'application/json' }), dateiName() + '.json')), v.knopf('⬆ Datei öffnen', () => inJson.click())), inJson,
    v.titel('📂 Meine Foto-Versuche'), meine,
    v.text('Fotos und Versuche bleiben auf diesem Gerät (im Browser gespeichert). Zum Weitergeben „⬇ Als Datei“ benutzen. Bitte keine Schülergesichter fotografieren.'));
  kisteZeichnen(); meineZeichnen();

  // zuletzt bearbeiteten Aufbau wiederherstellen, sonst passende Vorlage
  let alt = null; try { alt = JSON.parse(localStorage.getItem(SPEICHER + '.aktuell') || 'null'); } catch (e) {}
  if (alt && alt.teile && alt.teile.length) laden(alt); else if (START[fach]) { vorlage(START[fach]); rueck.length = 0; }
  const sichern = setInterval(speichernAuto, 15000); v.ende.push(() => { clearInterval(sichern); speichernAuto(); });

  v.schritte([
    { text: 'Fotografiere den echten Versuchsaufbau von vorn (📷 Foto aufnehmen) oder lade ein Bild. Ohne Foto geht es auch – dann direkt bauen.', pruef: () => !!foto },
    { text: 'Lege die Geräte aus der Teile-Kiste auf das Foto. Ziehe sie an die richtige Stelle; mit ⤡ passt du die Größe an, mit „Maßstab aller Geräte“ alle zusammen.', pruef: () => teile.filter(t => !T_(t).linie).length >= 3 },
    { text: 'Blende das Foto aus (👁) – jetzt siehst du die saubere Versuchsskizze.', pruef: () => !!foto && (!fotoAn || deckkraft < .15) },
    { text: 'Beschrifte die Geräte (🏷 Alle Geräte beschriften) und ordne die Schilder.', pruef: () => teile.filter(t => t.typ === 'text').length >= 2 },
    { text: 'Wechsle zu ▶ Durchführen und starte den Versuch: Brenner anzünden, Schalter schließen, Flüssigkeit umgießen …', pruef: () => modus === 'durch' && (teile.some(t => t.p.an || t.p.zu || t.p.laeuft) || mess.length > 0) },
    { text: 'Speichere den Versuch (💾) oder drucke ein Arbeitsblatt zum Beschriften (🖨).', pruef: () => gespeichert }]);
  v.live = true;
  v.auswertung(() => { const raus = [], gef = gefaesse().filter(t => fluessigMl(t) > .05 || Object.keys(t.p.rest || {}).length);
    if (gef.length) raus.push(v.titel('Gefäße'), v.tabelle(['Gefäß', 'Inhalt', 'pH', 'Temperatur', 'Rückstand'], gef.map(t => { const ph = phVon(t.p.inhalt); return [T_(t).n, inhaltText(t.p.inhalt), ph == null ? '–' : zk(ph, 1), zk(sim(t).T, 0) + ' °C', Object.entries(t.p.rest || {}).filter(([, g]) => g > .02).map(([r, g]) => `${RUECK[r][0]} ${zk(g, 1)} g`).join(', ') || '–']; })));
    if (mess.length) { const nT = Math.max(0, ...mess.map(m => m.T.length)), nM = Math.max(0, ...mess.map(m => m.M.length));
      raus.push(v.titel('Messreihe'), v.tabelle(['Zeit', ...Array.from({ length: nT }, (_, i) => 'Temperatur' + (nT > 1 ? ' ' + (i + 1) : '')), ...Array.from({ length: nM }, (_, i) => 'Messgerät' + (nM > 1 ? ' ' + (i + 1) : ''))],
        mess.map(m => [`${Math.floor(m.t / 60)}:${String(Math.round(m.t % 60)).padStart(2, '0')} min`, ...m.T.map(T => zk(T, 1) + ' °C'), ...m.M.map(x => x.modus === 'A' ? z(x.w, 3) + ' A' : z(x.w, 2) + ' V')])));
      if (nT && mess.length >= 2) raus.push(v.diagramm({ xLabel: 'Zeit in min', yLabel: 'Temperatur in °C', xmin: 0, ymin: 0, reihen: Array.from({ length: nT }, (_, i) => ({ name: 'Thermometer ' + (i + 1), farbe: ['#dc2626', '#2563eb', '#16a34a'][i % 3], punkte: mess.filter(m => m.T[i] != null).map(m => [m.t / 60, Math.min(110, m.T[i])]) })) })); }
    const labels = teile.filter(t => t.typ === 'text'); if (labels.length) raus.push(v.titel('Beschriftung (Lösung)'), v.tabelle(['Nr.', 'Gerät'], labels.map(t => [String(t.p.nr || ''), t.p.text])));
    if (notizIn.value) raus.push(v.merke('Hinweise:', notizIn.value));
    raus.push(v.merke('Versuchsskizze:', 'Geräte werden im Querschnitt von vorn gezeichnet, so wie sie wirklich zusammengebaut sind. Jedes Gerät wird beschriftet; Pfeile zeigen zum Beispiel, wohin Wärme oder Flüssigkeit fließt.'));
    return raus; });
  v.intern = { teile: () => teile, typen: () => Object.keys(TYP), vorlage, sim: id => SIM[id], el: id => EL[id], schritt: (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) simuliere(dt); }, finde, welt, setze: o => { if (o.modus) modus = o.modus; if (o.zeitraffer) zeitraffer = o.zeitraffer; if (o.G) G = o.G; if (o.verdeckt != null) verdeckt = o.verdeckt; if (o.fotoAn != null) fotoAn = o.fotoAn; },
    tippen: id => tippen(finde(id)), hinzufuegen, autoBeschriften, phVon, farbeVon, einstellfeld: id => einstellfeld(finde(id), { x: 400, y: 300 }), zustand, laden, simZeit: () => simZeit, notieren: () => notieren(true), mess: () => mess };
}
})();
