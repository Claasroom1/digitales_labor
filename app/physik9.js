// Digitales Labor – Physik 9: Treibhauseffekt, Farben sehen, Gase und Gasgesetze (eigene Umsetzungen nach PhET-Themen)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const SIGMA = 5.670374e-8, S0 = 1361; /* Stefan-Boltzmann-Konstante in W/(m²·K⁴), Solarkonstante in W/m² */

// ---------- gemeinsame Zeichenhilfen ----------
/* Labor-Look (Treibhaus, Farben): gemeinsame Karte; Textfarben passend zum Design – helle Akzentfarben werden im hellen Design abgedunkelt */
const karteL = (c, x, y, w, hh) => M.karte(c, x, y, w, hh, { streifen: false, ueberBild: true });
const tf = f => !f || /^#(fff|ffffff|f8fafc|f1f5f9|e2e8f0)$/i.test(f) ? M.farbe('text') : /^#(cbd5e1|94a3b8)$/i.test(f) ? M.farbe('muted') : M.hd(M.mischen(f, '#000', .45), f);
// Wellenpaket: Sinuswelle mit Hüllkurve, Mitte (x|y), Laufrichtung (dx|dy)
const paket = (c, x, y, dx, dy, len, lam, amp, farbe, ph, breite = 2.4) => {
  const nx = -dy, ny = dx, n = 30; c.strokeStyle = farbe; c.lineWidth = breite; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= n; i++) { const s = (i / n - .5) * len, env = Math.sin(Math.PI * i / n), w = Math.sin(s / lam * 2 * Math.PI - ph) * amp * env, px = x + dx * s + nx * w, py = y + dy * s + ny * w; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.stroke(); };
// Flüssigkeitsthermometer: Röhre von y0 bis y1, Kugel darunter; tSoll = gestrichelte Marke
const thermometer = (c, x, y0, y1, T, tMin, tMax, schritt, tSoll, k = 1, lookKarte = false) => { /* lookKarte: steht auf M.karte → Skala in Designfarben */
  const b = 14 * k, yv = t => y1 - (t - tMin) / (tMax - tMin) * (y1 - y0);
  c.fillStyle = 'rgba(248,250,252,.95)'; L.rr(c, x - b / 2, y0 - 10 * k, b, y1 - y0 + 22 * k, b / 2); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#dc2626'; c.beginPath(); c.arc(x, y1 + 20 * k, 15 * k, 0, 7); c.fill(); c.stroke();
  const yt = yv(L.clamp(T, tMin, tMax)); c.fillRect(x - 3.5 * k, yt, 7 * k, y1 + 10 * k - yt);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - 5 * k, y1 + 15 * k, 4 * k, 0, 7); c.fill();
  c.font = lookKarte ? M.font(Math.max(12, 11 * k)) : `${Math.round(11 * k)}px Segoe UI`; c.textAlign = 'left'; c.strokeStyle = lookKarte ? M.farbe('muted') : '#334155'; c.lineWidth = 1;
  for (let t = tMin; t <= tMax + 1e-9; t += schritt) { const y = yv(t); c.beginPath(); c.moveTo(x + b / 2, y); c.lineTo(x + b / 2 + 7 * k, y); c.stroke(); c.fillStyle = lookKarte ? M.farbe('muted') : '#e2e8f0'; c.fillText(zk(t, 0) + ' °C', x + b / 2 + 10 * k, y + 4 * k); }
  if (tSoll != null) { const y = yv(L.clamp(tSoll, tMin, tMax)); c.strokeStyle = lookKarte ? tf('#4ade80') : '#4ade80'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(x - b / 2 - 16 * k, y); c.lineTo(x + b / 2, y); c.stroke(); c.setLineDash([]);
    c.fillStyle = lookKarte ? tf('#4ade80') : '#4ade80'; c.beginPath(); c.moveTo(x - b / 2 - 4 * k, y); c.lineTo(x - b / 2 - 13 * k, y - 6 * k); c.lineTo(x - b / 2 - 13 * k, y + 6 * k); c.fill(); }
};

// =====================================================================
// Treibhauseffekt
// Modell: Erdoberfläche + eine „graue“ Atmosphärenschicht, die Sonnenlicht durchlässt und den Anteil ε der Infrarotstrahlung
// aufnimmt (Gleichgewicht: σT⁴ = 2F/(2−ε) bei einer Schicht). F = S0/4·(1−α), α = Rückstrahlung (Albedo).
// ε setzt sich aus den Gasen zusammen (logarithmische Sättigung, abgestimmt auf heute: ε ≈ 0,78 → +15 °C;
// ohne Treibhausgase ε = 0 → −18,6 °C; CO₂-Verdopplung allein ≈ +1,2 K, mit Wasserdampf-Rückkopplung der Zeitalter ≈ +2 K).
// =====================================================================
const A_CO2 = .17 / Math.log(1 + 420 / 1.2), B_CH4 = .02 / Math.log(1 + 1900), C_H2O = .441 / Math.log(1 + 25);
const ZEIT = {
  ohne: { t: 'ohne Treibhausgase', co2: 0, ch4: 0, wd: 0, andere: false, eis: false },
  eis: { t: 'Eiszeit (vor 20 000 J.)', co2: 180, ch4: 350, wd: 75, andere: true, eis: true },
  j1750: { t: '1750 (vor der Industrie)', co2: 280, ch4: 700, wd: 95, andere: true, eis: false },
  heute: { t: 'heute', co2: 420, ch4: 1900, wd: 100, andere: true, eis: false },
  zukunft: { t: '2100 (wenig Klimaschutz)', co2: 800, ch4: 3000, wd: 115, andere: true, eis: false }
};
const anteile = S => ({ co2: A_CO2 * Math.log(1 + S.co2 / 1.2), ch4: B_CH4 * Math.log(1 + S.ch4), h2o: C_H2O * Math.log(1 + 25 * S.wd / 100), wolke: S.wolken ? .12 * Math.min(1, S.wd / 100) : 0, andere: S.andere ? .03 : 0 });
const epsVon = S => { const a = anteile(S); return Math.min(.98, a.co2 + a.ch4 + a.h2o + a.wolke + a.andere); };
const albedoVon = S => (S.wolken ? .30 : .16) + (S.eis ? .02 : 0); /* Eiszeit: große Eisflächen werfen mehr Licht zurück */
// Strahlungsgleichgewicht: Boden + n Schichten mit IR-Absorptionsgrad e (durchsichtig für Sonnenlicht); F = vom Boden aufgenommenes Sonnenlicht
const gleichgew = (F, e, n) => { let Ts4 = F / SIGMA; const Tl4 = new Array(n).fill(Ts4 / 2);
  if (e <= 0 || n === 0) return { Ts: Math.pow(Ts4, .25), Tl: Tl4.map(() => 0) };
  if (n === 1) { Ts4 = 2 * F / (SIGMA * (2 - e)); return { Ts: Math.pow(Ts4, .25), Tl: [Math.pow(Ts4 / 2, .25)] }; } /* geschlossene Lösung für eine Schicht */
  const U = new Array(n + 1), D = new Array(n + 1);
  for (let it = 0; it < 5000; it++) { const alt = Ts4; U[0] = Ts4; for (let i = 0; i < n; i++) U[i + 1] = (1 - e) * U[i] + e * Tl4[i];
    D[n] = 0; for (let i = n - 1; i >= 0; i--) D[i] = (1 - e) * D[i + 1] + e * Tl4[i];
    for (let i = 0; i < n; i++) Tl4[i] = (U[i] + D[i + 1]) / 2; Ts4 = F / SIGMA + D[0]; if (Math.abs(Ts4 - alt) < 1e-7 * Ts4) break; }
  return { Ts: Math.pow(Ts4, .25), Tl: Tl4.map(t => Math.pow(t, .25)) }; };
const TglVon = S => gleichgew(S0 / 4 * (1 - albedoVon(S)), epsVon(S), 1).Ts;
// Moleküle (Kugel-Stab-Modell); Koordinaten in Atomradien
const ATOM = { C: ['#4b5563', '#1f2937', 1], O: ['#f87171', '#b91c1c', 1.05], H: ['#ffffff', '#94a3b8', .66], N: ['#60a5fa', '#1d4ed8', 1] };
const MOLBAU = {
  co2: { a: [['O', -2.25, 0], ['C', 0, 0], ['O', 2.25, 0]], b: [[0, 1, 2], [1, 2, 2]], name: 'CO₂', lang: 'Kohlenstoffdioxid', ir: true },
  h2o: { a: [['O', 0, -.35], ['H', -1.5, .85], ['H', 1.5, .85]], b: [[0, 1, 1], [0, 2, 1]], name: 'H₂O', lang: 'Wasserdampf', ir: true },
  ch4: { a: [['H', .55, .2, 1], ['C', 0, 0], ['H', 0, -2], ['H', -1.85, .8], ['H', 1.6, 1.15]], b: [[1, 0, 1], [1, 2, 1], [1, 3, 1], [1, 4, 1]], name: 'CH₄', lang: 'Methan', ir: true },
  n2: { a: [['N', -.95, 0], ['N', .95, 0]], b: [[0, 1, 3]], name: 'N₂', lang: 'Stickstoff', ir: false },
  o2: { a: [['O', -1, 0], ['O', 1, 0]], b: [[0, 1, 2]], name: 'O₂', lang: 'Sauerstoff', ir: false }
};
// Auslenkung der Atome bei einer Schwingung (q = −1 … 1); Massenschwerpunkt bleibt in Ruhe
const schwingung = (art, modus, i, q) => {
  if (art === 'co2') { const f = 12 / 32; /* m(C) : 2·m(O) */
    if (modus === 'biege') return i === 1 ? [0, q * .9] : [0, -q * .9 * f];
    if (modus === 'streck') return i === 1 ? [q * .7, 0] : [-q * .7 * f, 0];
    return i === 1 ? [0, 0] : [(i === 0 ? -1 : 1) * q * .5, 0]; } /* symmetrische Streckschwingung */
  if (art === 'h2o') { if (i === 0) return [0, -q * .08]; return [(i === 1 ? 1 : -1) * q * .35, -q * .18]; }
  if (art === 'ch4') { if (i === 1) return [0, 0]; const a = MOLBAU.ch4.a[i], r = Math.hypot(a[1], a[2]) || 1; return [-a[2] / r * q * .45, a[1] / r * q * .45]; }
  return [0, 0];
};
const malMolekuel = (c, art, x, y, s, rot = 0, modus = null, q = 0) => {
  const B = MOLBAU[art], co = Math.cos(rot), si = Math.sin(rot);
  const P = B.a.map((a, i) => { const d = modus ? schwingung(art, modus, i, q) : [0, 0], lx = a[1] + d[0], ly = a[2] + d[1]; return [x + (lx * co - ly * si) * s, y + (lx * si + ly * co) * s]; });
  const atom = (i, hinten) => { const [el] = B.a[i], [f1, f2, r0] = ATOM[el], r = r0 * s * (hinten ? .82 : 1), [ax, ay] = P[i];
    const g = c.createRadialGradient(ax - r * .35, ay - r * .4, r * .1, ax, ay, r); g.addColorStop(0, f1); g.addColorStop(1, f2); c.fillStyle = g; c.beginPath(); c.arc(ax, ay, r, 0, 7); c.fill();
    if (hinten) { c.fillStyle = 'rgba(15,23,42,.25)'; c.fill(); }
    if (s >= 12) { c.fillStyle = el === 'H' ? '#334155' : '#fff'; c.font = `700 ${Math.round(r * .9)}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(el, ax, ay + 1); c.textBaseline = 'alphabetic'; } };
  B.a.forEach((a, i) => { if (a[3]) atom(i, true); });
  c.strokeStyle = '#cbd5e1'; c.lineCap = 'round';
  for (const [i, j, n] of B.b) { const [x1, y1] = P[i], [x2, y2] = P[j], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d; c.lineWidth = Math.max(1.2, s * (n > 1 ? .2 : .3));
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * s * .32; c.beginPath(); c.moveTo(x1 + nx * o, y1 + ny * o); c.lineTo(x2 + nx * o, y2 + ny * o); c.stroke(); } }
  B.a.forEach((a, i) => { if (!a[3]) atom(i, false); });
};

L.versuch({ id: 'treibhaus', fach: 'physik', bereich: 'Wetter & Klima', icon: '🌍', titel: 'Treibhauseffekt: Sonnenlicht, Wärmestrahlung, Treibhausgase', jg: '7–10',
  kurz: 'Sonnenlicht erwärmt den Boden, der Boden strahlt Infrarot ab. CO₂, Wasserdampf und Methan fangen die Wärmestrahlung ein und senden sie in alle Richtungen aus. Zeitalter vergleichen, Glasscheiben-Modell, Moleküle schwingen lassen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    const S = { co2: 420, ch4: 1900, wd: 100, wolken: true, andere: true, eis: false };
    let ansicht = 'erde', epoche = 'heute', zeit = 0, T = TglVon(S), scheiben = 1, folie = false, Tg = 0, notizen = [], gesehen = new Set();
    let photonen = [], molek = [], warte = [], flecken = [], sonnenUhr = 0, irUhr = 0, absorbiert = 0, insAll = 0, scheibenGlut = [0, 0];
    const wolkenL = [{ rx: .16, ry: .52, s: 1 }, { rx: .52, ry: .6, s: 1.3 }, { rx: .84, ry: .47, s: .95 }];
    const sterne = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
    // Molekül-Ansicht
    let mArt = 'co2', mLicht = 'ir', mPh = [], mAn = 0, mModus = 'biege', mT = 0, mUhr = 1.2, mAuto = true, mDurch = 0, mAbs = 0, mTests = {}, mText = '', mWechsel = 0;
    const Tgl = () => TglVon(S), epsJetzt = () => epsVon(S), Fabs = () => S0 / 4 * (1 - albedoVon(S));
    const TglGlas = () => gleichgew(S0 / 4 * .7, folie ? .5 : 1, scheiben).Ts;
    Tg = gleichgew(S0 / 4 * .7, 1, 0).Ts;
    const geo = () => { const W = C.w, H = C.h, k = L.clamp(Math.min(W / 1100, H / 760), .55, 1.6), gy = H * .8, ay = H * .13; return { W, H, k, gy, ay }; };
    // --- Moleküle in der Atmosphäre (Anzahl zeigt die Menge im Vergleich) ---
    const ziel = () => ({ co2: Math.round(S.co2 / 35), ch4: Math.round(S.ch4 / 380), h2o: Math.round(S.wd / 100 * 12), n2: 15, o2: 4 });
    const neuesMol = art => { const u = Math.random(); return { art, rx: Math.random(), ry: .05 + .9 * (-Math.log(1 - u * (1 - Math.exp(-2))) / 2), rot: Math.random() * 6.28, vr: (Math.random() - .5) * .8, vx: (Math.random() - .5) * .01, an: 0, modus: 'biege', ph: Math.random() * 6 }; };
    const abgleich = () => { const Z = ziel(); for (const art of Object.keys(Z)) { const liste = molek.filter(m => m.art === art); while (liste.length < Z[art]) { const m = neuesMol(art); molek.push(m); liste.push(m); } while (liste.length > Z[art]) { const m = liste.pop(); molek.splice(molek.indexOf(m), 1); } } };
    abgleich();
    const molPos = (m, G) => [m.rx * G.W, G.gy - 16 * G.k - m.ry * (G.gy - G.ay - 50 * G.k)];
    const wolkePos = (w, G) => [w.rx * G.W, G.gy - w.ry * (G.gy - G.ay), 95 * w.s * G.k, 34 * w.s * G.k];
    const scheibeY = (i, G) => G.gy - (G.gy - G.ay) * (.32 + .3 * i);
    const neuP = (art, x, y, dx, dy, quelle) => { const d = Math.hypot(dx, dy) || 1; photonen.push({ art, x, y, dx: dx / d, dy: dy / d, ph: Math.random() * 6, quelle, wolke: -1, ebene: -1 }); };
    const zufallsRichtung = () => { const a = Math.random() * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
    const setzeEpoche = k => { const E = ZEIT[k]; epoche = k; Object.assign(S, { co2: E.co2, ch4: E.ch4, wd: E.wd, andere: E.andere, eis: E.eis }); abgleich(); gesehen.add('ep_' + k); };

    // --- Physik und Photonen ---
    const schritt = (dt, G) => {
      const { W, gy, k } = G, sp = 235 * k, glas = ansicht === 'glas';
      const Tziel = glas ? TglGlas() : Tgl(), Tjetzt = glas ? Tg : T, Tneu = Tziel + (Tjetzt - Tziel) * Math.exp(-dt / 2);
      if (glas) Tg = Tneu; else T = Tneu;
      sonnenUhr += dt * 6.5 * W / 1100; while (sonnenUhr > 1) { sonnenUhr--; neuP('sonne', -W * .22 + Math.random() * W * 1.2, -8, Math.sin(.21), Math.cos(.21)); }
      irUhr += dt * 7 * Math.pow(Tneu / 288, 4) * W / 1100; while (irUhr > 1) { irUhr--; const a = (Math.random() - .5) * 2.1; neuP('ir', Math.random() * W, gy - 3, Math.sin(a), -Math.cos(a)); }
      for (const w of warte) w.t -= dt;
      warte = warte.filter(w => { if (w.t > 0) return true; let [dx, dy] = w.richtung || zufallsRichtung(); neuP('ir', w.x, w.y, dx, dy, w.quelle); return false; });
      if (!glas) { for (const w of wolkenL) { w.rx += dt * .006; if (w.rx > 1.15) w.rx -= 1.3; }
        for (const m of molek) { m.rot += m.vr * dt; m.rx += m.vx * dt; if (m.rx < 0) m.rx += 1; if (m.rx > 1) m.rx -= 1; m.ph += dt * 30;
          if (m.an > 0) { m.an -= dt; if (m.an <= 0) { const [x, y] = molPos(m, G), [dx, dy] = zufallsRichtung(); neuP('ir', x + dx * 14 * k, y + dy * 14 * k, dx, dy, m); } } } }
      scheibenGlut = scheibenGlut.map(g => Math.max(0, g - dt * 1.5));
      for (const f of flecken) f.t -= dt; flecken = flecken.filter(f => f.t > 0);
      const weg = new Set();
      for (const p of photonen) { p.x += p.dx * sp * dt; p.y += p.dy * sp * dt; p.ph += dt * (p.art === 'sonne' ? 30 : 16);
        if (p.y < -30 || p.x < -W * .3 || p.x > W + 60) { if (p.y < -30 && p.art === 'ir') insAll++; weg.add(p); continue; }
        if (p.y >= gy && p.dy > 0) { const rueck = glas ? .3 : S.wolken ? (S.eis ? .12 : .08) : (S.eis ? .2 : .16); /* Rückstrahlung am Boden, passend zur Albedo */
          if (p.art === 'sonne' && Math.random() < rueck) { p.dy = -p.dy; p.y = gy - 1; }
          else { flecken.push({ x: p.x, t: .5, art: p.art }); weg.add(p); } continue; }
        if (glas) { for (let i = 0; i < scheiben; i++) { const y = scheibeY(i, G); if (p.art === 'ir' && p.ebene !== i && Math.abs(p.y - y) < 6) { p.ebene = i; if (Math.random() < (folie ? .5 : 1)) { scheibenGlut[i] = Math.min(1, scheibenGlut[i] + .35); weg.add(p); const hoch = Math.random() < .5, a = (Math.random() - .5) * 2; warte.push({ x: p.x, y: y + (hoch ? -8 : 8), t: .15, richtung: [Math.sin(a), hoch ? -Math.cos(a) : Math.cos(a)], quelle: null, ebene: i }); break; } } } continue; }
        if (S.wolken) wolkenL.forEach((w, i) => { if (p.wolke === i || weg.has(p)) return; const [cx, cy, a, b] = wolkePos(w, G); if (((p.x - cx) / a) ** 2 + ((p.y - cy) / b) ** 2 < 1) { p.wolke = i;
          if (p.art === 'sonne' && Math.random() < .45) { p.dy = -Math.abs(p.dy); p.dx += (Math.random() - .5) * .6; const d = Math.hypot(p.dx, p.dy); p.dx /= d; p.dy /= d; }
          else if (p.art === 'ir' && Math.random() < .5) { weg.add(p); warte.push({ x: p.x, y: p.y, t: .35, quelle: null }); absorbiert++; } } });
        if (p.art === 'ir' && !weg.has(p)) for (const m of molek) { if (m.an > 0 || m === p.quelle || !MOLBAU[m.art].ir) continue; const [x, y] = molPos(m, G); if (Math.hypot(p.x - x, p.y - y) < 12 * k) { m.an = .5 + Math.random() * .4; m.modus = Math.random() < .7 ? 'biege' : 'streck'; weg.add(p); absorbiert++; break; } }
      }
      if (weg.size) photonen = photonen.filter(p => !weg.has(p));
      if (Math.abs(T - Tgl()) < .3) gesehen.add('ruhig_' + epoche + (S.wolken ? '' : '_ow'));
    };

    // --- Zeichnen ---
    const himmel = G => { const { W, H, gy, ay, k } = G;
      const g0 = c.createLinearGradient(0, 0, 0, ay); g0.addColorStop(0, '#020617'); g0.addColorStop(1, '#0f1d45'); c.fillStyle = g0; c.fillRect(0, 0, W, ay);
      for (const [x, y, b] of sterne) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * b * (.7 + .3 * Math.sin(zeit * 2 + b * 9))})`; c.fillRect(x * W, y * ay * .95, 1.6, 1.6); }
      M.himmel(c, 0, ay, W, gy - ay); /* Labor-Look T4: Atmosphäre mit dem gemeinsamen Himmel (hell = Tag, dunkel = Abenddämmerung); oben bleibt das Weltall */
      const g2 = c.createLinearGradient(0, ay - 10 * k, 0, ay + 16 * k); g2.addColorStop(0, 'rgba(56,189,248,0)'); g2.addColorStop(.5, 'rgba(125,211,252,.35)'); g2.addColorStop(1, 'rgba(56,189,248,0)'); c.fillStyle = g2; c.fillRect(0, ay - 10 * k, W, 26 * k);
      M.text(c, 'Weltall', W - 12, ay - 8 * k, { stufe: 'leicht', al: 'right', farbe: '#e2e8f0' }); M.text(c, 'Atmosphäre (Lufthülle)', W - 12, ay + 20 * k, { stufe: 'leicht', al: 'right', halo: true });
      const sx = W * .045, sy = ay * .2, r = 48 * k; M.leuchten(c, sx, sy, r * 3.2, [255, 220, 120], .55);
      const gs = c.createRadialGradient(sx - r * .2, sy - r * .2, r * .1, sx, sy, r); gs.addColorStop(0, '#fffbeb'); gs.addColorStop(.6, '#fde047'); gs.addColorStop(1, '#f59e0b'); c.fillStyle = gs; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
      c.fillStyle = '#0f172a'; c.font = `700 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Sonne', sx + 4, sy + 5); };
    const boden = G => { const { W, H, gy, k } = G, eisJ = ansicht === 'erde' && S.eis;
      const gb = c.createLinearGradient(0, gy, 0, H); const dkB = L.dunkel(); gb.addColorStop(0, dkB ? '#3f6e2c' : '#65a30d'); gb.addColorStop(.08, dkB ? '#2f5a2c' : '#4d7c0f'); gb.addColorStop(.3, dkB ? '#4a3a2a' : '#78350f'); gb.addColorStop(1, dkB ? '#2d241b' : '#451a03'); c.fillStyle = gb;
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, gy - Math.sin(x / W * 9) * 6 * k - Math.sin(x / W * 23 + 1) * 2 * k); c.lineTo(W, H); c.fill();
      const mx = W * .64, mb = W * .26; const gm = c.createLinearGradient(0, gy, 0, gy + 40 * k); gm.addColorStop(0, '#0ea5e9'); gm.addColorStop(1, '#075985'); c.fillStyle = gm; c.beginPath(); c.ellipse(mx + mb / 2, gy + 6 * k, mb / 2, 18 * k, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = mx + 30 * k; x < mx + mb - 30 * k; x += 6) c.lineTo(x, gy + (i * 7 - 4) * k + Math.sin(x * .08 + zeit * 2 + i) * 1.4); c.stroke(); }
      // Laubbaum und Fichte in drei Tönen (Schattenseite links, Licht von rechts oben), Stamm mit Lichtkante
      const baum = (x, s, nadel) => { const f = eisJ ? ['#b6c2d0', '#dbe3ec', '#f8fafc'] : nadel ? ['#14532d', '#1b6b3a', '#3c9a5a'] : ['#17663a', '#23924a', '#62cf7c'], P = (dx, dy) => [x + dx * s, gy + dy * s];
        const form = (pkt, farbe) => { c.fillStyle = farbe; c.beginPath(); c.moveTo(...P(pkt[0], pkt[1])); for (let i = 2; i < pkt.length; i += 6) c.bezierCurveTo(...P(pkt[i], pkt[i + 1]), ...P(pkt[i + 2], pkt[i + 3]), ...P(pkt[i + 4], pkt[i + 5])); c.closePath(); c.fill(); };
        M.schatten(c, x + 3 * s, gy + 1.5 * s, 38 * s, 4 * s, .24);
        form([-3.4, 1.5, -2, -8, -1.7, -16, -1.5, -24, 0, -24, 1.5, -24, 1.5, -24, 1.7, -16, 2, -8, 3.4, 1.5, 1, 2.3, -1, 2.3, -3.4, 1.5], '#5a3a1b'); form([.3, 1.9, .7, -8, .5, -16, .4, -24, 1, -24, 1.5, -24, 1.5, -24, 1.7, -16, 2, -8, 3.4, 1.5, 2.4, 2, 1.2, 2.1, .3, 1.9], '#80562b');
        if (nadel) { for (let i = 0; i < 4; i++) { const yb = -9 - i * 9.5, b = 15.5 - i * 3.2, hh = 16 - i;
            form([-b, yb, -b * .5, yb - hh * .45, -1.2, yb - hh * .9, 0, yb - hh, 1.2, yb - hh * .9, b * .5, yb - hh * .45, b, yb, b * .5, yb + 2.4, -b * .5, yb + 2.4, -b, yb], f[0]);
            form([0, yb - hh, 1.2, yb - hh * .9, b * .5, yb - hh * .45, b, yb, b * .6, yb + 1.6, b * .3, yb + 2, .6, yb + 1.8, 1.4, yb - hh * .3, .4, yb - hh * .7, 0, yb - hh], f[1]);
            form([1.6, yb - hh * .62, b * .34, yb - hh * .3, b * .6, yb - 2.2, b * .76, yb - .6, b * .5, yb - 1, b * .28, yb - hh * .26, 1.6, yb - hh * .62], f[2]); } }
        else { form([-17, -27, -23, -38, -13, -50, -4, -47, 0, -58, 15, -56, 15, -45, 25, -43, 23, -29, 14, -25, 10, -17, -4, -17, -6, -22, -12, -17, -20, -21, -17, -27], f[0]);
          form([-6, -30, -10, -39, -3, -46, 2, -44, 5, -52, 14, -51, 14, -43, 22, -41, 20, -31, 14, -28, 10, -22, 1, -22, -1, -27, -3, -27, -5, -28, -6, -30], f[1]);
          form([5, -44, 7, -49, 12, -49, 13, -45, 18, -44, 19, -39, 16, -36, 13, -38, 9, -37, 7, -40, 4, -40, 4, -43, 5, -44], f[2]); } };
      baum(W * .12, k); baum(W * .17, k * .82, true); baum(W * .9, k * 1.1); baum(W * .55, k * .9, true);
      // Wohnhaus in Schrägansicht: Giebelwand im Licht, Traufseite im Schatten, Ziegeldach mit Solarmodulen, Schornstein
      if (!eisJ) { const hx = W * .3, P = (ux, uy) => [hx + ux * k, gy + uy * k], vieleck = (pkt, farbe) => { c.fillStyle = farbe; c.beginPath(); pkt.forEach(([ux, uy], i) => i ? c.lineTo(...P(ux, uy)) : c.moveTo(...P(ux, uy))); c.closePath(); c.fill(); };
        M.schatten(c, hx + 40 * k, gy + 1.5 * k, 96 * k, 5 * k, .26);
        vieleck([[60, -54], [66, -54], [66, -38], [60, -38]], '#8b929b'); vieleck([[59, -56], [67, -56], [67, -53], [59, -53]], '#5b6470'); /* Schornstein */
        vieleck([[34, 1], [74, 1], [74, -27], [34, -27]], '#d9c6a5'); vieleck([[0, 1], [34, 1], [34, -27], [17, -46], [0, -27]], '#f6ead2'); /* Traufwand, Giebelwand */
        vieleck([[34, 1], [74, 1], [74, -2], [34, -2]], '#a39274'); vieleck([[0, 1], [34, 1], [34, -2], [0, -2]], '#c5b596'); /* Sockel */
        vieleck([[17, -47.5], [57, -47.5], [77, -25], [35.5, -25]], '#b34a31'); c.strokeStyle = 'rgba(80,25,12,.28)'; c.lineWidth = 1; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(...P(17 + i * 3.7, -47.5 + i * 4.5)); c.lineTo(...P(57 + i * 4, -47.5 + i * 4.5)); c.stroke(); } /* Dachfläche mit Ziegelreihen */
        vieleck([[44, -43], [58, -43], [66.5, -33.5], [52.5, -33.5]], '#1e3a8a'); c.strokeStyle = 'rgba(191,219,254,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(...P(51, -43)); c.lineTo(...P(59.5, -33.5)); c.moveTo(...P(48.2, -38.2)); c.lineTo(...P(62.2, -38.2)); c.stroke(); /* Solarmodule */
        vieleck([[-3.5, -24.5], [17, -48.5], [19.2, -47.5], [-1.2, -23.2]], '#8f3521'); vieleck([[17, -48.5], [19.2, -47.5], [37.5, -24.5], [35.5, -25]], '#8f3521'); /* Ortgang */
        const fenster = (ux, uy, b, hh, seite) => { vieleck([[ux - 1, uy - 1], [ux + b + 1, uy - 1], [ux + b + 1, uy + hh + 1], [ux - 1, uy + hh + 1]], '#ffffff'); const g = c.createLinearGradient(0, gy + uy * k, 0, gy + (uy + hh) * k); g.addColorStop(0, seite ? '#7fb2d6' : '#a9d3ee'); g.addColorStop(1, seite ? '#4d86b0' : '#6da9d2'); vieleck([[ux, uy], [ux + b, uy], [ux + b, uy + hh], [ux, uy + hh]], g);
          vieleck([[ux + b / 2 - .4, uy], [ux + b / 2 + .4, uy], [ux + b / 2 + .4, uy + hh], [ux + b / 2 - .4, uy + hh]], '#ffffff'); vieleck([[ux - 1.6, uy + hh + 1], [ux + b + 1.6, uy + hh + 1], [ux + b + 1.6, uy + hh + 2.2], [ux - 1.6, uy + hh + 2.2]], seite ? '#b9a787' : '#ded0b4'); };
        fenster(5, -21, 9, 10); fenster(41, -21, 9, 10, true); fenster(58, -21, 9, 10, true); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(...P(17, -34), 3.6 * k, 0, 7); c.fill(); c.fillStyle = '#8fc0e2'; c.beginPath(); c.arc(...P(17, -34), 2.6 * k, 0, 7); c.fill();
        vieleck([[20, -2], [30, -2], [30, -19], [20, -19]], '#ffffff'); vieleck([[21, -2], [29, -2], [29, -18], [21, -18]], '#7a4a26'); vieleck([[22.2, -9], [27.8, -9], [27.8, -16.6], [22.2, -16.6]], '#93613a'); c.fillStyle = '#e8c15a'; c.beginPath(); c.arc(...P(22.6, -9.5), .9 * k, 0, 7); c.fill(); vieleck([[18.5, 1], [31.5, 1], [31.5, -2], [18.5, -2]], '#9aa2ab'); }
      if (eisJ) { const xe = W * .55, oben = x => gy - 3 * k - Math.sin(x / W * 9) * 6 * k - Math.sin(x * .05) * 2 * k; c.fillStyle = 'rgba(241,245,249,.94)'; c.beginPath(); c.moveTo(0, oben(0));
        for (let x = 0; x <= xe; x += 6) c.lineTo(x, oben(x)); for (let x = xe; x >= 0; x -= 6) c.lineTo(x, oben(x) + 3 * k + 14 * k * Math.min(1, (xe - x) / (90 * k)) * (.8 + .2 * Math.sin(x * .07))); c.closePath(); c.fill(); c.fillStyle = 'rgba(224,242,254,.9)'; c.beginPath(); c.ellipse(mx + mb * .3, gy + 4 * k, mb * .22, 9 * k, 0, 0, 7); c.fill(); }
      for (const f of flecken) M.leuchten(c, f.x, gy, (f.art === 'sonne' ? 16 : 10) * k, f.art === 'sonne' ? [253, 224, 71] : [248, 113, 113], f.t * 1.4); };
    const wolke = (x, y, a, b) => { c.fillStyle = 'rgba(255,255,255,.93)'; c.beginPath(); c.ellipse(x, y + b * .25, a, b * .6, 0, 0, 7); c.fill();
      [[-.55, 0, .45], [-.1, -.35, .6], [.4, -.15, .5], [.75, .15, .35], [-.85, .25, .3]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * a, y + dy * b, r * b * 1.4, 0, 7); c.fill(); });
      c.fillStyle = 'rgba(148,163,184,.35)'; c.beginPath(); c.ellipse(x, y + b * .55, a * .85, b * .25, 0, 0, 7); c.fill(); };
    const zeichnePhotonen = G => { for (const p of photonen) p.art === 'sonne' ? paket(c, p.x, p.y, p.dx, p.dy, 34 * G.k, 6 * G.k, 4.5 * G.k, '#fde047', p.ph, 2.4) : paket(c, p.x, p.y, p.dx, p.dy, 44 * G.k, 14 * G.k, 6 * G.k, '#ef4444', p.ph, 2.6); };
    const legende = (G, mitMol) => { const { H, k } = G, x0 = 12, w = mitMol ? 330 * k : 250 * k, hh = (mitMol ? 108 : 62) * k, y0 = H - hh - 10; karteL(c, x0, y0, w, hh);
      paket(c, x0 + 30 * k, y0 + 20 * k, 1, 0, 34 * k, 6 * k, 4.5 * k, '#fde047', zeit * 30); paket(c, x0 + 30 * k, y0 + 44 * k, 1, 0, 40 * k, 14 * k, 6 * k, '#ef4444', zeit * 16);
      c.fillStyle = M.farbe('text'); c.font = `${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText('Sonnenlicht (sichtbares Licht)', x0 + 58 * k, y0 + 24 * k); c.fillText('Infrarot (Wärmestrahlung)', x0 + 58 * k, y0 + 48 * k);
      if (mitMol) { let x = x0 + 18 * k; [['co2', 'CO₂'], ['h2o', 'H₂O'], ['ch4', 'CH₄']].forEach(([a, t]) => { malMolekuel(c, a, x + 12 * k, y0 + 76 * k, 4.6 * k); c.fillStyle = M.farbe('text'); c.fillText(t, x + 30 * k, y0 + 80 * k); x += 66 * k; });
        malMolekuel(c, 'n2', x + 8 * k, y0 + 76 * k, 4.6 * k); malMolekuel(c, 'o2', x + 32 * k, y0 + 76 * k, 4.6 * k); c.fillStyle = M.farbe('muted'); c.fillText('N₂, O₂', x + 48 * k, y0 + 80 * k);
        c.font = `${Math.max(12, Math.round(11 * k))}px Segoe UI`; c.fillStyle = M.farbe('muted'); c.fillText('Moleküle stark vergrößert; Anzahl = Menge im Vergleich', x0 + 14 * k, y0 + 100 * k); } };
    const thermoKarte = (G, Tk, Tsoll, tMin, tMax, titel) => { const { W, gy, ay, k } = G, w = 150 * k, x0 = W - w - 12, y0 = ay + 34 * k, hh = gy - y0 - 40 * k; karteL(c, x0, y0, w, hh);
      c.fillStyle = M.farbe('text'); c.font = `700 ${Math.round(14 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(titel, x0 + w / 2, y0 + 22 * k);
      c.font = `800 ${Math.round(22 * k)}px Segoe UI`; c.fillText(z(Tk - 273.15, 1) + ' °C', x0 + w / 2, y0 + 50 * k);
      thermometer(c, x0 + 46 * k, y0 + 76 * k, y0 + hh - 82 * k, Tk - 273.15, tMin, tMax, 10, Tsoll - 273.15, k, true);
      c.fillStyle = tf('#4ade80'); c.font = `${Math.max(12, Math.round(11.5 * k))}px Segoe UI`; c.textAlign = 'center'; c.fillText('▸ Gleichgewicht:', x0 + w / 2, y0 + hh - 24 * k); c.font = `700 ${Math.round(12.5 * k)}px Segoe UI`; c.fillText(z(Tsoll - 273.15, 1) + ' °C', x0 + w / 2, y0 + hh - 8 * k); };

    const zeichneErde = G => { const { W, H, gy, ay, k } = G; himmel(G);
      if (S.wolken) wolkenL.forEach(w => { const [x, y, a, b] = wolkePos(w, G); for (const dx of [0, -W * 1.3, W * 1.3]) wolke(x + dx, y, a, b); });
      for (const m of molek) { const [x, y] = molPos(m, G), q = m.an > 0 ? Math.sin(m.ph) * Math.min(1, m.an * 3) : 0; if (m.an > 0) M.leuchten(c, x, y, 20 * k, [248, 113, 113], .5); malMolekuel(c, m.art, x, y, 4.6 * k, m.rot, m.an > 0 ? m.modus : null, q); }
      zeichnePhotonen(G); boden(G);
      const Tz = Tgl(); thermoKarte(G, T, Tz, -30, 40, 'Mittlere Temperatur');
      const e = epsJetzt(), F = Fabs(), aus = SIGMA * T ** 4 * (1 - e / 2), bo = SIGMA * T ** 4, w = 380 * k, x0 = Math.max(W * .14, W * .5 - w / 2), y0 = 8; karteL(c, x0, y0, w, 112 * k);
      c.fillStyle = M.farbe('text'); c.font = `700 ${Math.round(13.5 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText((ZEIT[epoche] ? ZEIT[epoche].t : 'eigene Einstellung') + ` · CO₂ ${S.co2} ppm`, x0 + 14 * k, y0 + 21 * k);
      c.font = `${Math.round(12.5 * k)}px Segoe UI`; c.fillStyle = tf('#fde047'); c.fillText(`Sonnenlicht, vom Boden aufgenommen: ${zk(F, 0)} W/m²`, x0 + 14 * k, y0 + 41 * k);
      c.fillStyle = tf('#fca5a5'); c.fillText(`Boden strahlt Infrarot ab: ${zk(bo, 0)} W/m²`, x0 + 14 * k, y0 + 59 * k); c.fillText(`Abstrahlung ins Weltall: ${zk(aus, 0)} W/m²`, x0 + 14 * k, y0 + 77 * k);
      const d = F - aus; c.fillStyle = Math.abs(d) < 1.5 ? tf('#4ade80') : d > 0 ? tf('#fdba74') : tf('#93c5fd'); c.font = `700 ${Math.round(12.5 * k)}px Segoe UI`;
      c.fillText(Math.abs(d) < 1.5 ? '✓ Gleichgewicht: Es geht so viel weg, wie ankommt.' : d > 0 ? '▲ Es kommt mehr an, als weggeht: Die Erde erwärmt sich.' : '▼ Es geht mehr weg, als ankommt: Die Erde kühlt ab.', x0 + 14 * k, y0 + 98 * k);
      legende(G, true); };
    const zeichneGlas = G => { const { W, gy, ay, k } = G; himmel(G);
      for (let i = 0; i < scheiben; i++) { const y = scheibeY(i, G), g = scheibenGlut[i]; c.fillStyle = folie ? 'rgba(241,245,249,.35)' : 'rgba(186,230,253,.45)'; c.fillRect(0, y - 6 * k, W, 12 * k);
        if (g > 0) { c.fillStyle = `rgba(248,113,113,${g * .5})`; c.fillRect(0, y - 6 * k, W, 12 * k); }
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, y - 6 * k, W, 2); c.strokeStyle = folie ? 'rgba(148,163,184,.9)' : 'rgba(14,116,144,.9)'; c.lineWidth = 1.5; c.strokeRect(-2, y - 6 * k, W + 4, 12 * k);
        c.fillStyle = M.hd('#0f172a', '#f1f5f9'); c.font = `600 ${Math.round(12 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText((folie ? 'Folie' : 'Glasscheibe') + ' ' + (i + 1), 14, y - 10 * k); }
      zeichnePhotonen(G); boden(G);
      const Tz = TglGlas(); thermoKarte(G, Tg, Tz, -30, 70, 'Temperatur am Boden');
      const w = 360 * k, x0 = W * .5 - w / 2 + 40 * k, y0 = 8; karteL(c, x0, y0, w, 78 * k); c.fillStyle = M.farbe('text'); c.font = `700 ${Math.round(13.5 * k)}px Segoe UI`; c.textAlign = 'left';
      c.fillText('Modell: Erde unter ' + (scheiben ? (scheiben === 1 ? 'einer ' + (folie ? 'Folie' : 'Glasscheibe') : 'zwei ' + (folie ? 'Folien' : 'Glasscheiben')) : 'keiner Scheibe'), x0 + 14 * k, y0 + 21 * k); c.font = `${Math.round(12.5 * k)}px Segoe UI`; c.fillStyle = M.farbe('text');
      c.fillText(`Glas: 0 → ${z(gleichgew(S0 / 4 * .7, 1, 0).Ts - 273.15, 1)} °C · 1 → ${z(gleichgew(S0 / 4 * .7, 1, 1).Ts - 273.15, 1)} °C · 2 → ${z(gleichgew(S0 / 4 * .7, 1, 2).Ts - 273.15, 1)} °C`, x0 + 14 * k, y0 + 42 * k);
      c.fillText((folie ? 'Die Folie lässt die Hälfte der Wärmestrahlung durch.' : 'Glas lässt Licht durch, hält Infrarot aber zurück.'), x0 + 14 * k, y0 + 62 * k);
      legende(G, false); };
    // --- Molekül-Ansicht ---
    const mGeo = () => { const W = C.w, H = C.h, k = L.clamp(Math.min(W / 1100, H / 760), .55, 1.6); return { W, H, k, lx: W * .09, my: H * .44, mx: W * .5, s: 27 * k }; };
    const mSchiess = () => { const G = mGeo(); mPh.push({ x: G.lx + 50 * G.k, y: G.my, dx: 1, dy: 0, art: mLicht, ph: 0, frei: false, durch: false }); };
    const mSchritt = dt => { const G = mGeo(), B = MOLBAU[mArt]; mT += dt;
      if (mAuto) { mUhr -= dt; if (mUhr <= 0 && mAn <= 0 && !mPh.length) { mSchiess(); mUhr = 1.6; } }
      if (mAn > 0) { mAn -= dt; if (mAn <= 0) { const a = Math.random() * Math.PI * 2; mPh.push({ x: G.mx + Math.cos(a) * 70 * G.k, y: G.my + Math.sin(a) * 70 * G.k, dx: Math.cos(a), dy: Math.sin(a), art: 'ir', ph: 0, frei: true });
        mText = `${B.name} gibt die Energie wieder ab: Ein neues IR-Photon fliegt in eine zufällige Richtung.`; } }
      const sp = 260 * G.k;
      mPh = mPh.filter(p => { p.x += p.dx * sp * dt; p.y += p.dy * sp * dt; p.ph += dt * (p.art === 'ir' ? 9 : 22);
        if (!p.frei && !p.durch && p.x >= G.mx - 40 * G.k) { if (p.art === 'ir' && B.ir && mAn <= 0) { mAn = 2.4; mAbs++; mTests[mArt + '_ir'] = 'abs';
            mModus = mArt === 'co2' ? (mWechsel++ % 2 ? 'streck' : 'biege') : 'biege';
            mText = mArt === 'co2' ? `CO₂ nimmt das IR-Photon auf und schwingt: ${mModus === 'biege' ? 'Biegeschwingung (bei ca. 15 µm Wellenlänge)' : 'asymmetrische Streckschwingung (bei ca. 4,3 µm)'}.` : `${B.name} nimmt das IR-Photon auf und schwingt (${mArt === 'h2o' ? 'Biegeschwingung, ca. 6,3 µm' : 'Biegeschwingung, ca. 7,7 µm'}).`; return false; }
          p.durch = true; mDurch++; mTests[mArt + '_' + p.art] = mTests[mArt + '_' + p.art] || 'durch';
          mText = p.art === 'ir' ? `${B.name} (${B.lang}) lässt Infrarot einfach durch – das Molekül schwingt nicht.` : `Sichtbares Licht geht durch ${B.name} hindurch.`; }
        return p.x > -60 && p.x < G.W + 60 && p.y > -60 && p.y < G.H + 60; }); };
    const zeichneMolekuelAnsicht = () => { const G = mGeo(), { W, H, k, lx, my, mx, s } = G, B = MOLBAU[mArt];
      M.schemaFlaeche(c, W, H, { raster: true, weite: 40, ton: 'phy' }); /* Labor-Look T3 */
      // Strahler
      const ir = mLicht === 'ir'; c.fillStyle = '#334155'; L.rr(c, lx - 50 * k, my - 34 * k, 70 * k, 68 * k, 10 * k); c.fill(); c.fillStyle = '#475569'; c.fillRect(lx - 30 * k, my + 34 * k, 18 * k, H * .2); c.fillRect(lx - 60 * k, my + 34 * k + H * .2, 78 * k, 10 * k);
      M.leuchten(c, lx + 22 * k, my, 46 * k, ir ? [220, 38, 38] : [253, 224, 71], .7); c.fillStyle = ir ? '#7f1d1d' : '#fef9c3'; c.beginPath(); c.ellipse(lx + 20 * k, my, 8 * k, 26 * k, 0, 0, 7); c.fill();
      c.fillStyle = M.farbe('text'); c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(ir ? 'Infrarot-Strahler' : 'Lampe (sichtbares Licht)', lx, my - 46 * k);
      // Detektor rechts
      const dx0 = W * .9; c.fillStyle = '#334155'; L.rr(c, dx0, my - 44 * k, 44 * k, 88 * k, 8 * k); c.fill(); c.fillStyle = '#0f172a'; c.fillRect(dx0 + 6 * k, my - 36 * k, 10 * k, 72 * k); c.fillStyle = M.farbe('text'); c.fillText('Messgerät', dx0 + 22 * k, my - 54 * k); c.fillText(`${mDurch} durch`, dx0 + 22 * k, my + 64 * k);
      // Molekül
      const q = mAn > 0 ? Math.sin(mT * 14) * Math.min(1, mAn * 1.5) : 0;
      if (mAn > 0) M.leuchten(c, mx, my, 120 * k, [248, 113, 113], .35 * Math.min(1, mAn));
      malMolekuel(c, mArt, mx, my, s, 0, mAn > 0 ? mModus : null, q);
      if (mAn > 0) { c.strokeStyle = 'rgba(252,165,165,.7)'; c.lineWidth = 2; for (let i = 1; i <= 2; i++) { c.beginPath(); c.arc(mx, my, (60 + i * 18) * k + Math.sin(mT * 14) * 3, -0.5, 0.5); c.stroke(); c.beginPath(); c.arc(mx, my, (60 + i * 18) * k + Math.sin(mT * 14) * 3, Math.PI - .5, Math.PI + .5); c.stroke(); } }
      c.fillStyle = M.farbe('text'); c.font = `800 ${Math.round(22 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(`${B.name} – ${B.lang}`, mx, my + 104 * k);
      for (const p of mPh) p.art === 'ir' ? paket(c, p.x, p.y, p.dx, p.dy, 110 * k, 34 * k, 16 * k, '#ef4444', p.ph, 4) : paket(c, p.x, p.y, p.dx, p.dy, 90 * k, 13 * k, 12 * k, '#fde047', p.ph, 3.5);
      const w = Math.min(W - 24, 760 * k), x0 = W / 2 - w / 2, y0 = H - 128 * k; karteL(c, x0, y0, w, 116 * k); c.textAlign = 'left'; c.fillStyle = M.farbe('text'); c.font = `600 ${Math.round(14.5 * k)}px Segoe UI`;
      c.fillText(mText || 'Ein Photon ist unterwegs …', x0 + 16 * k, y0 + 26 * k); c.font = `${Math.round(13 * k)}px Segoe UI`; c.fillStyle = M.farbe('muted');
      c.fillText('Moleküle aus drei oder mehr Atomen (CO₂, H₂O, CH₄) können Infrarot aufnehmen und dabei schwingen.', x0 + 16 * k, y0 + 52 * k);
      c.fillText('N₂ und O₂ (zusammen 99 % der Luft) bestehen aus zwei gleichen Atomen: Infrarot regt sie nicht an.', x0 + 16 * k, y0 + 72 * k);
      c.fillText(`aufgenommen: ${mAbs} · durchgelassen: ${mDurch}` + (mArt === 'co2' ? ' · Die symmetrische Streckschwingung kann IR bei CO₂ nicht anregen.' : ''), x0 + 16 * k, y0 + 96 * k); };

    v.loop(dt => { zeit += dt; c.clearRect(0, 0, C.w, C.h);
      if (ansicht === 'molekuel') { mSchritt(dt); zeichneMolekuelAnsicht(); return; }
      const G = geo(); schritt(dt, G); ansicht === 'glas' ? zeichneGlas(G) : zeichneErde(G); });

    // --- Bedienfeld ---
    const box = h('div');
    const notieren = () => { const glas = ansicht === 'glas', Tj = glas ? Tg : T, Tz = glas ? TglGlas() : Tgl();
      if (Math.abs(Tj - Tz) > .3) { L.toast('Warte, bis das Thermometer stillsteht (Gleichgewicht).'); return; }
      notizen.push(glas ? ['Glasscheiben-Modell: ' + (scheiben ? scheiben + ' × ' + (folie ? 'Folie' : 'Glas') : 'ohne Scheibe'), '–', '–', '–', z(Tz - 273.15, 1) + ' °C']
        : [ZEIT[epoche] ? ZEIT[epoche].t : 'eigene Einstellung', S.co2 + ' ppm', S.ch4 + ' ppb', S.wd + ' %' + (S.wolken ? '' : ', keine Wolken'), z(Tz - 273.15, 1) + ' °C']); L.toast('Notiert: ' + z(Tz - 273.15, 1) + ' °C'); };
    const baue = () => { box.innerHTML = '';
      if (ansicht === 'erde') box.append(v.titel('Zeitalter'), v.wahl(Object.entries(ZEIT).map(([k2, E]) => [k2, E.t]), epoche, w => { setzeEpoche(w); baue(); }),
        v.titel('Treibhausgase in der Luft'),
        v.slider({ label: 'CO₂ (Kohlenstoffdioxid)', min: 0, max: 1200, step: 10, wert: S.co2, einheit: 'ppm', onInput: x => { S.co2 = x; epoche = 'eigen'; S.andere = true; abgleich(); } }),
        v.slider({ label: 'CH₄ (Methan)', min: 0, max: 4000, step: 50, wert: S.ch4, einheit: 'ppb', onInput: x => { S.ch4 = x; epoche = 'eigen'; S.andere = true; abgleich(); } }),
        v.slider({ label: 'H₂O (Wasserdampf), heute = 100 %', min: 0, max: 150, step: 5, wert: S.wd, einheit: '%', onInput: x => { S.wd = x; epoche = 'eigen'; abgleich(); } }),
        v.wahl([[true, '☁️ Wolken an'], [false, 'keine Wolken']], S.wolken, w => { S.wolken = w; if (!w) gesehen.add('wolkenAus'); }),
        h('div', { class: 'reihe' }, v.knopf('📏 Temperatur notieren', notieren, 'prim')),
        v.text('ppm = Teilchen pro Million Luftteilchen, ppb = pro Milliarde. Heute sind etwa 420 von einer Million Luftteilchen CO₂-Moleküle. Wolken werfen Sonnenlicht zurück, halten aber auch Wärmestrahlung fest. Die Erwärmung läuft hier stark zeitgerafft ab.'));
      else if (ansicht === 'glas') box.append(v.titel('Scheiben über dem Boden'), v.wahl([[0, 'keine'], [1, '1 Scheibe'], [2, '2 Scheiben']], scheiben, w => { scheiben = w; gesehen.add('scheiben' + w); }),
        v.titel('Material'), v.wahl([[false, 'Glas (hält IR zurück)'], [true, 'dünne Folie (lässt IR halb durch)']], folie, w => { folie = w; if (w) gesehen.add('folie'); }),
        h('div', { class: 'reihe' }, v.knopf('📏 Temperatur notieren', notieren, 'prim')),
        v.text('Modell: Die Scheibe lässt Sonnenlicht durch. Die Wärmestrahlung des Bodens nimmt sie auf und strahlt sie nach oben und nach unten wieder ab. Ein echtes Gewächshaus wird zusätzlich warm, weil die warme Luft nicht entweichen kann.'));
      else box.append(v.titel('Molekül'), v.wahl(Object.entries(MOLBAU).map(([k2, B]) => [k2, B.name + ' ' + B.lang]), mArt, w => { mArt = w; mAn = 0; mPh = []; mText = ''; }),
        v.titel('Strahlung'), v.wahl([['ir', '🟥 Infrarot (Wärmestrahlung)'], ['licht', '🟨 sichtbares Licht']], mLicht, w => { mLicht = w; mPh = []; }),
        h('div', { class: 'reihe' }, v.knopf('➤ Photon abschicken', () => mSchiess(), 'prim'), v.knopf(mAuto ? '⏸ automatisch aus' : '▶ automatisch an', () => { mAuto = !mAuto; baue(); })),
        v.text('Ein Photon ist ein kleines Energiepaket der Strahlung. Infrarot hat eine viel größere Wellenlänge (Tausendstel Millimeter) als sichtbares Licht (400 bis 700 Nanometer).'));
    };
    const ansichtW = v.wahl([['erde', '🌍 Erde und Atmosphäre'], ['glas', '🪟 Glasscheiben-Modell'], ['molekuel', '⚛️ Moleküle und Infrarot']], ansicht, w => { ansicht = w; photonen = []; warte = []; gesehen.add('ansicht_' + w); baue(); });
    v.regler.append(v.titel('Ansicht'), ansichtW, box);
    baue();
    v.schritte([
      { text: 'Wähle das Zeitalter <b>ohne Treibhausgase</b>. Warte, bis das Thermometer stillsteht. Wie warm wäre es auf der Erde im Mittel?', pruef: () => gesehen.has('ruhig_ohne'), ziel: 'Zeitalter „ohne Treibhausgase“, Thermometer im Gleichgewicht.' },
      { text: 'Wähle <b>heute</b>. Beobachte ein rotes Infrarot-Paket: Was passiert, wenn es ein CO₂- oder H₂O-Molekül trifft? Was passiert bei N₂?', pruef: () => epoche === 'heute' && absorbiert >= 15, tipp: 'Getroffene Moleküle leuchten kurz rot und schwingen. Danach fliegt ein neues Paket in irgendeine Richtung – auch zurück nach unten.' },
      { text: 'Vergleiche <b>Eiszeit</b>, <b>1750</b> und <b>heute</b>. Notiere jeweils die Temperatur im Gleichgewicht.', pruef: () => ['eis', 'j1750', 'heute'].every(k => gesehen.has('ruhig_' + k)) && notizen.length >= 3 },
      { text: 'Schalte die <b>Wolken</b> aus. Wird es wärmer oder kälter? Begründe mit dem Sonnenlicht.', pruef: () => gesehen.has('wolkenAus') },
      { text: 'Wähle <b>2100 (wenig Klimaschutz)</b>. Um wie viel Grad wird es wärmer als 1750?', pruef: () => gesehen.has('ruhig_zukunft') },
      { text: '<b>Glasscheiben-Modell:</b> Lege eine, dann zwei Glasscheiben über den Boden. Vergleiche dann Glas und Folie.', pruef: () => gesehen.has('scheiben2') && gesehen.has('folie') },
      { text: '<b>Moleküle:</b> Schicke Infrarot auf CO₂ und auf N₂. Schicke danach sichtbares Licht auf CO₂. Wer schwingt?', pruef: () => mTests.co2_ir === 'abs' && mTests.n2_ir === 'durch' && mTests.co2_licht === 'durch' },
      { text: 'Öffne die <b>📊 Auswertung</b> und erkläre den Treibhauseffekt mit eigenen Worten.' }
    ]);
    v.live = true;
    v.auswertung(() => [notizen.length ? v.tabelle(['Einstellung', 'CO₂', 'CH₄', 'Wasserdampf', 'Temperatur'], notizen) : v.text('Noch keine Messwerte notiert.'),
      v.tabelle(['Zeitalter', 'CO₂', 'CH₄', 'Temperatur (Modell)'], Object.entries(ZEIT).map(([k2, E]) => [E.t, E.co2 + ' ppm', E.ch4 + ' ppb', z(TglVon({ ...E, wolken: true }) - 273.15, 1) + ' °C'])),
      v.merke('Natürlicher Treibhauseffekt:', 'Sonnenlicht geht fast ungehindert durch die Luft und erwärmt den Boden. Der Boden strahlt Wärmestrahlung (Infrarot) ab. Treibhausgase wie Wasserdampf, CO₂ und Methan nehmen diese Strahlung auf und senden sie in alle Richtungen wieder aus – auch zurück zum Boden. Ohne sie wäre es auf der Erde etwa −18 °C kalt, mit ihnen sind es etwa +15 °C.'),
      v.merke('Zusätzlicher Treibhauseffekt:', 'Seit 1750 ist der CO₂-Anteil der Luft von 280 ppm auf etwa 420 ppm gestiegen, vor allem durch das Verbrennen von Kohle, Erdöl und Erdgas. Dadurch wird weniger Wärmestrahlung ins Weltall abgegeben und die Erde erwärmt sich, bis wieder ein Gleichgewicht herrscht.'),
      v.merke('Moleküle:', 'Nur Moleküle aus drei oder mehr Atomen (CO₂, H₂O, CH₄) werden durch Infrarot zum Schwingen angeregt. Stickstoff (N₂) und Sauerstoff (O₂) lassen Infrarot und sichtbares Licht durch.'),
      v.text('Hinweis zum Modell: Die Atmosphäre ist hier eine einzige Schicht. Die Temperaturen sind Gleichgewichtswerte; in Wirklichkeit dauert die Erwärmung wegen der Ozeane Jahrzehnte.')]);
    v.intern = { setze: o => { if (o.epoche) setzeEpoche(o.epoche); ['co2', 'ch4', 'wd', 'wolken', 'andere', 'eis'].forEach(k2 => { if (o[k2] !== undefined) S[k2] = o[k2]; }); if (o.ansicht) { ansicht = o.ansicht; ansichtW.setze(o.ansicht); } if (o.scheiben !== undefined) scheiben = o.scheiben; if (o.folie !== undefined) folie = o.folie; if (o.mArt) mArt = o.mArt; if (o.mLicht) mLicht = o.mLicht; abgleich(); baue(); },
      Tgl: () => Tgl() - 273.15, T: () => T - 273.15, eps: epsJetzt, albedo: () => albedoVon(S), glas: (n, f) => gleichgew(S0 / 4 * .7, f ? .5 : 1, n).Ts - 273.15,
      epochen: () => Object.fromEntries(Object.entries(ZEIT).map(([k2, E]) => [k2, +(TglVon({ ...E, wolken: true }) - 273.15).toFixed(2)])), ohneWolken: () => TglVon({ ...S, wolken: false }) - 273.15,
      zaehler: () => ({ photonen: photonen.length, absorbiert, insAll, mAbs, mDurch, mTests: { ...mTests }, molekuele: ziel() }), gesehen: () => [...gesehen] };
  }
});

// =====================================================================
// Farben sehen: additive Mischung (R/G/B-Taschenlampen), Farbfilter, subtraktive Mischung (Filter, Malfarben), Körperfarben.
// Farbberechnung über Spektren (380–730 nm, 5-nm-Schritte): Spektrum → Normspektralwerte (CIE 1931, Näherung mit
// Gauß-Bögen nach Wyman/Sloan/Shirley 2013) → lineares sRGB, auf weißes Licht (energiegleich) normiert → Bildschirmfarbe.
// Additive Mischung auf dem Schirm: Die Lampen entsprechen den Grundfarben des Bildschirms (exakt Rot + Grün = Gelb usw.).
// =====================================================================
const LA = 380, LB = 730, DL = 5, NL = (LB - LA) / DL + 1, LAM = Array.from({ length: NL }, (_, i) => LA + i * DL);
const gl = (x, m, s1, s2) => { const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-.5 * t * t); };
const cmfFit = l => [1.056 * gl(l, 599.8, 37.9, 31) + .362 * gl(l, 442, 16, 26.7) - .065 * gl(l, 501.1, 20.4, 26.2), .821 * gl(l, 568.8, 46.9, 40.5) + .286 * gl(l, 530.9, 16.3, 31.1), 1.217 * gl(l, 437, 11.8, 36) + .681 * gl(l, 459, 26, 13.8)];
const R650 = cmfFit(650)[0] / cmfFit(650)[1];
const cmfAt = l => { const f = cmfFit(l); return l > 650 ? [f[1] * R650, f[1], 0] : f; }; /* oberhalb 650 nm ist der Farbton konstant rot (Näherung sonst zu ungenau) */
const CMF = LAM.map(cmfAt);
const xyzLin = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .2040 * Y + 1.0570 * Z];
const linRoh = sp => { let X = 0, Y = 0, Z = 0; for (let i = 0; i < NL; i++) { X += sp[i] * CMF[i][0]; Y += sp[i] * CMF[i][1]; Z += sp[i] * CMF[i][2]; } return xyzLin([X, Y, Z]); };
const spek = f => Float64Array.from(LAM, f);
const WEISS = spek(() => 1), WN = linRoh(WEISS);
const lin = sp => linRoh(sp).map((x, i) => x / WN[i]); /* weißes Licht → (1, 1, 1) */
const enc = x => { x = L.clamp(x, 0, 1); return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055)); };
const css = (rgb, a = 1) => `rgba(${rgb.map(enc).join(',')},${a})`;
const mal3 = (rgb, f) => rgb.map(x => x * f);
const mul = (a, b) => Float64Array.from(a, (x, i) => x * b[i]);
const bei = (sp, l) => { const f = (l - LA) / DL, i = Math.floor(f); if (i < 0 || i >= NL - 1) return i === NL - 1 ? sp[NL - 1] : 0; return sp[i] + (sp[i + 1] - sp[i]) * (f - i); };
// Farbe einer einzelnen Wellenlänge (für die Spektrum-Leiste und die Lichtteilchen)
const SPEKCSS = []; for (let l = LA; l <= LB; l++) { const r = xyzLin(cmfAt(l)).map((x, i) => Math.max(0, x / WN[i])), m = Math.max(...r) || 1, rand = l < 420 ? .35 + .65 * (l - LA) / 40 : l > 690 ? .35 + .65 * (LB - l) / 40 : 1; SPEKCSS.push(css(r.map(x => x / m * rand))); }
const spekCss = l => SPEKCSS[L.clamp(Math.round(l) - LA, 0, LB - LA)];
const sg = x => 1 / (1 + Math.exp(-x));
const glocke = (m, s) => spek(l => Math.exp(-.5 * ((l - m) / s) ** 2));
const LED = { r: glocke(630, 11), g: glocke(528, 15), b: glocke(458, 11) };
{ const A = ['r', 'g', 'b'].map(k2 => lin(LED[k2])), det = (a, b, d) => a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]), D = det(A[0], A[1], A[2]), e = [1, 1, 1];
  const w = [det(e, A[1], A[2]) / D, det(A[0], e, A[2]) / D, det(A[0], A[1], e) / D]; ['r', 'g', 'b'].forEach((k2, i) => { LED[k2] = LED[k2].map(x => x * w[i]); }); } /* Helligkeiten so, dass R + G + B = Weiß */
const LAMPE = { weiss: ['weißes Licht', WEISS, '⬜', 'weißem Licht'], rot: ['rotes Licht', LED.r, '🟥', 'rotem Licht'], gruen: ['grünes Licht', LED.g, '🟩', 'grünem Licht'], blau: ['blaues Licht', LED.b, '🟦', 'blauem Licht'] };
const spMax = sp => Math.max(1e-9, ...sp);
const FILTER = {
  rot: ['Rotfilter', spek(l => .92 * sg((l - 595) / 7))], gruen: ['Grünfilter', spek(l => .85 * sg((l - 492) / 7) * sg((572 - l) / 7))], blau: ['Blaufilter', spek(l => .85 * sg((497 - l) / 7))],
  gelb: ['Gelbfilter', spek(l => .95 * sg((l - 500) / 6))], cyan: ['Cyanfilter', spek(l => .92 * sg((575 - l) / 6))], magenta: ['Magentafilter', spek(l => .92 * (sg((482 - l) / 6) + sg((l - 598) / 6)))]
};
// Remissionsgrad (Anteil des zurückgeworfenen Lichts) von Gegenständen und Malfarben
const KOERPER = { apfel: ['Apfel', spek(l => .035 + .8 * sg((l - 600) / 10))], blatt: ['Blatt', spek(l => .05 + .42 * Math.exp(-.5 * ((l - 548) / 28) ** 2))], banane: ['Banane', spek(l => .07 + .8 * sg((l - 505) / 11))], teller: ['Teller', spek(() => .86)] };
const HOLZ = spek(l => .12 + .35 * sg((l - 560) / 40)), STIEL = spek(l => .08 + .25 * sg((l - 570) / 25));
const MALF = { cyan: ['Cyan', spek(l => .03 + .87 * sg((575 - l) / 9))], magenta: ['Magenta', spek(l => .03 + .87 * (sg((485 - l) / 9) + sg((l - 595) / 9)))], gelb: ['Gelb', spek(l => .03 + .9 * sg((l - 500) / 9))] };
const malMisch = n => { const N = n.cyan + n.magenta + n.gelb; if (!N) return null; return spek((l, i) => Object.keys(MALF).reduce((p, k2) => p * Math.pow(MALF[k2][1][i], 2.5 * n[k2] / N), 1)); }; /* Pigmente schlucken gemeinsam: Absorption der Anteile addiert sich (gewichtetes Produkt, Deckkraft-Faktor 2,5) */
const farbName = rgbLin => { const [r, g, b] = rgbLin.map(x => enc(x) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (mx < .13) return 'Schwarz'; const s = mx ? d / mx : 0;
  if (s < .2) return mx > .85 ? 'Weiß' : mx < .32 ? 'fast Schwarz' : 'Grau';
  let hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu = (hu * 60 + 360) % 360;
  const n = hu < 15 || hu >= 340 ? 'Rot' : hu < 45 ? 'Orange' : hu < 68 ? 'Gelb' : hu < 85 ? 'Gelbgrün' : hu < 155 ? 'Grün' : hu < 195 ? 'Cyan' : hu < 255 ? 'Blau' : hu < 285 ? 'Violett' : 'Magenta';
  return (mx < .5 ? 'dunkles ' : '') + n; };
const kontrast = rgbLin => (.2126 * rgbLin[0] + .7152 * rgbLin[1] + .0722 * rgbLin[2]) > .3 ? '#0f172a' : '#fff';

L.versuch({ id: 'farben', fach: 'physik', bereich: 'Optik', icon: '🎨', titel: 'Farben sehen: Farbmischung, Farbfilter, Körperfarben', jg: '7–9',
  kurz: 'Rotes, grünes und blaues Licht mischen (additiv), weißes Licht durch Farbfilter schicken, Cyan, Magenta und Gelb hintereinander und als Malfarbe mischen (subtraktiv). Warum ist ein Apfel rot – und unter grünem Licht schwarz?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'additiv', zeit = 0, s = { r: 1, g: 0, b: 0 }, lampe = 'weiss', filter = 'rot', sub = 'stapel', cmy = { cyan: true, magenta: false, gelb: true }, topf = { cyan: 0, magenta: 0, gelb: 0 }, licht = 'weiss', teilchenZeigen = true;
    let teilchen = [], blitze = [], tropfen = [], uhr = 0, gesehen = new Set();
    const geo = () => { const W = C.w, H = C.h, k = L.clamp(Math.min(W / 1100, H / 760), .55, 1.6), hs = H - 150 * k; return { W, H, k, hs }; };
    const neu = () => { teilchen = []; blitze = []; };
    // Spektrum-Leiste mit Kurven
    const leiste = (G, kurven, titel, hinweis) => { const { W, H, k } = G, x0 = 64 * k, x1 = W - 40 * k, hb = 16 * k, yb = H - 36 * k, hg = 60 * k, px = l => x0 + (l - LA) / (LB - LA) * (x1 - x0);
      karteL(c, 10, yb - hg - 40 * k, W - 20, hg + hb + 70 * k); /* Labor-Look: Spektrum in einer Karte */
      for (let x = Math.floor(x0); x < x1; x++) { c.fillStyle = spekCss(LA + (x - x0) / (x1 - x0) * (LB - LA)); c.fillRect(x, yb, 1.6, hb); }
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.strokeRect(x0, yb, x1 - x0, hb);
      c.fillStyle = M.farbe('muted'); c.font = M.font(Math.max(12, 11 * k)); c.textAlign = 'center';
      for (let l = 400; l <= 700; l += 50) { c.fillRect(px(l), yb + hb, 1, 5 * k); c.fillText(l + ' nm', px(l), yb + hb + 16 * k); }
      c.textAlign = 'left'; c.fillStyle = tf('#a78bfa'); c.fillText('← UV', 16, yb + hb - 2 * k); c.textAlign = 'right'; c.fillStyle = tf('#fca5a5'); c.fillText('IR →', W - 14, yb + hb - 2 * k);
      c.strokeStyle = M.farbe('line'); c.beginPath(); c.moveTo(x0, yb - hg - 2); c.lineTo(x1, yb - hg - 2); c.stroke();
      for (const K of kurven) { const yk = x => yb - 1 - Math.min(1, bei(K.sp, LA + (x - x0) / (x1 - x0) * (LB - LA)) / (K.max || 1)) * hg;
        if (K.fuellen) { c.beginPath(); c.moveTo(x0, yb - 1); for (let x = x0; x <= x1; x += 2) c.lineTo(x, yk(x)); c.lineTo(x1, yb - 1); c.closePath(); c.fillStyle = K.fuellen; c.fill(); }
        c.beginPath(); let an = false; for (let x = x0; x <= x1; x += 2) { const y = yk(x); if (yb - 1 - y < .6) { an = false; continue; } an ? c.lineTo(x, y) : c.moveTo(x, y); an = true; } /* Nulllinie nicht nachzeichnen */ c.strokeStyle = tf(K.farbe || '#fff'); c.lineWidth = 2; c.setLineDash(K.strich ? [5, 4] : []); c.stroke(); c.setLineDash([]); }
      c.fillStyle = M.farbe('text'); c.font = `700 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText(titel, 22, yb - hg - 20 * k);
      if (hinweis) { c.font = `${Math.round(12 * k)}px Segoe UI`; c.fillStyle = M.farbe('muted'); c.textAlign = 'right'; c.fillText(hinweis, W - 22, yb - hg - 20 * k); } };
    /* Labor-Look: im dunklen Design gemeinsame Schemafläche; im hellen Design bleibt der Raum verdunkelt (farbiges Licht ist nur im Dunkeln richtig zu sehen) */
    const raum = G => { const { W, hs } = G; if (L.dunkel()) { M.schemaFlaeche(c, W, G.H); return; } const g = c.createLinearGradient(0, 0, 0, hs); g.addColorStop(0, '#0b0f17'); g.addColorStop(1, '#161c27'); c.fillStyle = g; c.fillRect(0, 0, W, G.H); };
    const infoKarte = (G, x, y, w, zeilen) => { const { k } = G, hh = (14 + zeilen.length * 21) * k; karteL(c, x, y, w, hh); zeilen.forEach((z0, i) => { const [t, f, fett, swatch] = z0; let xx = x + 14 * k;
      if (swatch) { c.fillStyle = css(swatch); L.rr(c, xx, y + (12 + i * 21) * k, 26 * k, 15 * k, 4); c.fill(); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke(); xx += 34 * k; }
      c.fillStyle = tf(f); c.font = `${fett ? 700 : 400} ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText(t, xx, y + (24 + i * 21) * k); }); };
    const punkt = (x, y, r, farbe) => { c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const wlZiehen = sp => { let summe = 0; for (const x of sp) summe += x; let r = Math.random() * summe; for (let i = 0; i < NL; i++) { r -= sp[i]; if (r <= 0) return LAM[i] + (Math.random() - .5) * DL; } return LB; }; /* Wellenlänge zufällig nach dem Spektrum */

    // ---------- (a) additive Farbmischung ----------
    const addFarbe = menge => [menge.includes('r') ? s.r : 0, menge.includes('g') ? s.g : 0, menge.includes('b') ? s.b : 0];
    const zeichneAdditiv = (G, dt) => { const { W, k, hs } = G; raum(G);
      const sx0 = W * .52, sx1 = W * .95, sy0 = 24 * k, sy1 = hs - 30 * k, cx = (sx0 + sx1) / 2, cy = (sy0 + sy1) / 2, Rs = Math.min(sx1 - sx0, sy1 - sy0) * .27, d = Rs * .66;
      const ZP = { r: [cx - d * .866, cy - d * .5], g: [cx + d * .866, cy - d * .5], b: [cx, cy + d] }, LP = { r: [W * .1, hs * .2], g: [W * .1, hs * .5], b: [W * .1, hs * .8] }, PR = { r: [1, 0, 0], g: [0, 1, 0], b: [0, 0, 1] };
      // Schirm (im dunklen Raum nur dort hell, wo Licht hinfällt)
      { const PG = L.pg; PG.stab(c, cx - 6 * k, sy1, 12 * k, hs - sy1 + 4, ['#2b323c', '#6b7685', '#3a434f', '#1c2229']); c.fillStyle = PG.verlauf(c, 0, hs, 0, hs + 8 * k, ['#5b6573', '#1f2630']); L.rr(c, cx - 60 * k, hs, 120 * k, 8 * k, 3 * k); c.fill(); /* Ständer */
        c.fillStyle = PG.verlauf(c, sx0 - 5, sy0 - 5, sx1 + 5, sy1 + 5, ['#7b8592', '#3a434f', '#262c34', '#4b5563']); L.rr(c, sx0 - 5, sy0 - 5, sx1 - sx0 + 10, sy1 - sy0 + 10, 9); c.fill(); /* Rahmen */
        c.fillStyle = PG.verlauf(c, sx0, sy0, sx1, sy1, ['#2a2f38', '#1e222a', '#181b21']); L.rr(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 6); c.fill(); } /* matte weiße Leinwand – im dunklen Raum unbeleuchtet fast schwarz */
      // Lichtkegel
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const q of ['r', 'g', 'b']) { if (s[q] <= 0) continue; const [lx, ly] = LP[q], [zx, zy] = ZP[q], a = Math.atan2(zy - ly, zx - lx), hx = lx + Math.cos(a) * 70 * k, hy = ly + Math.sin(a) * 70 * k, nx = -Math.sin(a), ny = Math.cos(a);
        c.fillStyle = css(mal3(PR[q], s[q]), .16); c.beginPath(); c.moveTo(hx + nx * 14 * k, hy + ny * 14 * k); c.lineTo(zx + nx * Rs, zy + ny * Rs); c.lineTo(zx - nx * Rs, zy - ny * Rs); c.lineTo(hx - nx * 14 * k, hy - ny * 14 * k); c.fill(); }
      c.restore();
      // Lichtflecke auf dem Schirm: jede Fläche in ihrer Mischfarbe
      c.save(); L.rr(c, sx0, sy0, sx1 - sx0, sy1 - sy0, 6); c.clip();
      const kreis = q => { c.beginPath(); c.arc(ZP[q][0], ZP[q][1], Rs, 0, 7); };
      const ks = ['r', 'g', 'b'].filter(q => s[q] > 0);
      ks.forEach(q => { M.leuchten(c, ZP[q][0], ZP[q][1], Rs * 1.25, PR[q].map(x => enc(x * s[q])), .25); });
      ks.forEach(q => { kreis(q); c.fillStyle = css(addFarbe(q)); c.fill(); });
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { c.save(); kreis(ks[i]); c.clip(); kreis(ks[j]); c.fillStyle = css(addFarbe(ks[i] + ks[j])); c.fill(); c.restore(); }
      if (ks.length === 3) { c.save(); kreis('r'); c.clip(); kreis('g'); c.clip(); kreis('b'); c.fillStyle = css(addFarbe('rgb')); c.fill(); c.restore(); }
      // Beschriftung der Flächen
      c.font = `700 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center';
      const schreib = (menge, x, y) => { const f = addFarbe(menge); if (Math.max(...f) <= 0) return; c.fillStyle = kontrast(f); c.fillText(farbName(f), x, y); };
      ks.forEach(q => { const [x, y] = ZP[q]; schreib(q, cx + (x - cx) * 1.75, cy + (y - cy) * 1.75 + 5); });
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const x = (ZP[ks[i]][0] + ZP[ks[j]][0]) / 2, y = (ZP[ks[i]][1] + ZP[ks[j]][1]) / 2; schreib(ks[i] + ks[j], cx + (x - cx) * 1.65, cy + (y - cy) * 1.65 + 5); }
      if (ks.length === 3) schreib('rgb', cx, cy + 5);
      c.restore();
      // Lichtteilchen
      if (teilchenZeigen) { for (const q of ['r', 'g', 'b']) { if (Math.random() < s[q] * dt * 14) teilchen.push({ q, t: 0, u: (Math.random() - .5) * 1.6 }); }
        teilchen = teilchen.filter(p => (p.t += dt * .9) < 1 && s[p.q] > 0);
        for (const p of teilchen) { const [lx, ly] = LP[p.q], [zx, zy] = ZP[p.q], a = Math.atan2(zy - ly, zx - lx), hx = lx + Math.cos(a) * 70 * k, hy = ly + Math.sin(a) * 70 * k, nx = -Math.sin(a), ny = Math.cos(a), w = (14 * k + (Rs - 14 * k) * p.t) * p.u;
          punkt(hx + (zx - hx) * p.t + nx * w, hy + (zy - hy) * p.t + ny * w, 3 * k, css(PR[p.q])); } }
      // Taschenlampen
      for (const q of ['r', 'g', 'b']) { const [lx, ly] = LP[q], [zx, zy] = ZP[q], a = Math.atan2(zy - ly, zx - lx); c.save(); c.translate(lx, ly); c.rotate(a);
        /* Taschenlampe aus eloxiertem Aluminium: Griff mit Riffelung, Schalter, Kopf mit Reflektor und Glas (Licht von oben) */
        const gm = c.createLinearGradient(0, -14 * k, 0, 14 * k); gm.addColorStop(0, '#5b6573'); gm.addColorStop(.3, '#d5dbe2'); gm.addColorStop(.55, '#8b95a2'); gm.addColorStop(1, '#2f3640'); c.fillStyle = gm; L.rr(c, -50 * k, -11 * k, 92 * k, 22 * k, 6 * k); c.fill();
        c.fillStyle = 'rgba(20,26,34,.35)'; for (let i = 0; i < 9; i++) c.fillRect((-44 + i * 4.2) * k, -11 * k, 1.6 * k, 22 * k); /* Riffelung */
        c.fillStyle = gm; c.beginPath(); c.moveTo(40 * k, -12 * k); c.lineTo(66 * k, -19 * k); c.lineTo(66 * k, 19 * k); c.lineTo(40 * k, 12 * k); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,23,42,.6)'; c.lineWidth = 1.2; c.stroke();
        const rg = c.createLinearGradient(0, -21 * k, 0, 21 * k); rg.addColorStop(0, '#6b7280'); rg.addColorStop(.3, '#f1f5f9'); rg.addColorStop(1, '#374151'); c.fillStyle = rg; L.rr(c, 64 * k, -21 * k, 7 * k, 42 * k, 2 * k); c.fill(); /* Ring am Kopf */
        const an = s[q] > 0, gl = c.createRadialGradient(71 * k, -5 * k, 1, 71 * k, 0, 18 * k); gl.addColorStop(0, an ? '#ffffff' : '#64748b'); gl.addColorStop(.45, an ? css(mal3(PR[q], .55 + .45 * s[q])) : '#334155'); gl.addColorStop(1, an ? css(mal3(PR[q], .3 + .4 * s[q])) : '#111827'); c.fillStyle = gl; c.beginPath(); c.ellipse(71 * k, 0, 5 * k, 18 * k, 0, 0, 7); c.fill(); /* Glas vor der LED */
        c.fillStyle = '#111827'; L.rr(c, -12 * k, -13.5 * k, 16 * k, 5 * k, 2 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-10 * k, -13 * k, 12 * k, 1.2 * k); /* Gummischalter */
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-46 * k, -7.5 * k, 84 * k, 1.6 * k); c.restore(); /* Glanzlinie */
        if (s[q] > 0) M.leuchten(c, lx + Math.cos(a) * 72 * k, ly + Math.sin(a) * 72 * k, 40 * k, PR[q].map(x => x * 255), .6 * s[q]);
        c.fillStyle = '#e2e8f0'; c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText({ r: 'Rot', g: 'Grün', b: 'Blau' }[q] + ' ' + Math.round(s[q] * 100) + ' %', lx, ly + 36 * k); }
      const mitte = addFarbe('rgb'); infoKarte(G, 14, 14, 330 * k, [['Mischfarbe aller Lampen:', '#fff', true], [farbName(mitte) + `  (R ${Math.round(s.r * 100)} % · G ${Math.round(s.g * 100)} % · B ${Math.round(s.b * 100)} %)`, '#fff', false, mitte]]);
      gesehen.add('add_' + farbName(addFarbe('rgb')));
      const kurven = ['r', 'g', 'b'].filter(q => s[q] > 0).map(q => ({ sp: LED[q].map(x => x * s[q]), max: Math.max(...LED.r, ...LED.g, ...LED.b), farbe: css(PR[q]), fuellen: css(PR[q], .35) }));
      leiste(G, kurven, 'Spektrum des Lichts der Lampen', s.r > 0 && s.g > 0 && s.b === 0 ? 'In dieser Mischfarbe steckt kein gelbes oder oranges Licht – erst dein Auge mischt.' : 'Jede Lampe sendet nur einen schmalen Bereich von Wellenlängen aus.'); };

    // ---------- (b, c) Lichtstrahl durch Filter ----------
    const zeichneStrahl = (G, dt, lKey, fListe) => { const { W, k, hs } = G; raum(G);
      const ly = hs * .5, lx = W * .1, sx = W * .8, bh = 26 * k, fx = fListe.map((f, i) => W * (fListe.length === 1 ? .45 : .3 + i * .1)), Lsp = LAMPE[lKey][1];
      const nach = [Lsp]; fListe.forEach(f => nach.push(mul(nach[nach.length - 1], FILTER[f][1])));
      c.fillStyle = '#1e293b'; c.fillRect(0, hs * .82, W, hs * .18 + 4); c.fillStyle = '#334155'; c.fillRect(0, hs * .82, W, 3);
      // Strahlabschnitte
      c.save(); c.globalCompositeOperation = 'lighter'; const xs = [lx + 40 * k, ...fx, sx + 30 * k];
      for (let i = 0; i < xs.length - 1; i++) { const f = lin(nach[i]), g = c.createLinearGradient(0, ly - bh, 0, ly + bh); g.addColorStop(0, css(f, 0)); g.addColorStop(.5, css(f, .33)); g.addColorStop(1, css(f, 0)); c.fillStyle = g; c.fillRect(xs[i], ly - bh, xs[i + 1] - xs[i], bh * 2); }
      c.restore();
      // Lampe
      c.fillStyle = '#334155'; L.rr(c, lx - 50 * k, ly - 40 * k, 86 * k, 80 * k, 10 * k); c.fill(); c.fillStyle = '#475569'; c.fillRect(lx - 14 * k, ly + 40 * k, 16 * k, hs * .82 - ly - 40 * k);
      const lf = lin(Lsp); M.leuchten(c, lx + 38 * k, ly, 60 * k, lf.map(enc), .7); c.fillStyle = css(lf.map(x => Math.min(1, x * 1.6))); c.beginPath(); c.ellipse(lx + 36 * k, ly, 8 * k, 30 * k, 0, 0, 7); c.fill();
      c.fillStyle = '#e2e8f0'; c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Lampe: ' + LAMPE[lKey][0], lx, ly - 52 * k);
      // Filter
      fListe.forEach((f, i) => { const x = fx[i], ff = lin(mul(WEISS, FILTER[f][1])); c.fillStyle = '#475569'; c.fillRect(x - 3 * k, ly + 70 * k, 6 * k, hs * .82 - ly - 70 * k); c.fillRect(x - 24 * k, hs * .82 - 6 * k, 48 * k, 6 * k);
        c.fillStyle = css(ff, .8); L.rr(c, x - 7 * k, ly - 72 * k, 14 * k, 144 * k, 3 * k); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 5 * k, ly - 68 * k, 3 * k, 136 * k);
        c.fillStyle = '#e2e8f0'; c.font = `600 ${Math.round(12.5 * k)}px Segoe UI`; c.fillText(FILTER[f][0], x, ly - 80 * k); });
      // Schirm (schräg gesehen)
      const ende = lin(nach[nach.length - 1]); c.fillStyle = '#475569'; c.fillRect(sx + 26 * k, ly + 130 * k, 8 * k, hs * .82 - ly - 130 * k);
      c.fillStyle = '#20252e'; c.beginPath(); c.moveTo(sx, ly - 120 * k); c.lineTo(sx + 60 * k, ly - 150 * k); c.lineTo(sx + 60 * k, ly + 150 * k); c.lineTo(sx, ly + 130 * k); c.closePath(); c.fill(); c.strokeStyle = '#64748b'; c.lineWidth = 3; c.stroke();
      if (Math.max(...ende) > .004) { M.leuchten(c, sx + 30 * k, ly, 70 * k, ende.map(x => enc(Math.min(1, x * 1.2))), .35); c.fillStyle = css(ende); c.beginPath(); c.ellipse(sx + 30 * k, ly, 17 * k, 36 * k, -.12, 0, 7); c.fill(); }
      c.fillStyle = '#e2e8f0'; c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.fillText('Schirm', sx + 30 * k, ly - 160 * k);
      // Lichtteilchen
      if (teilchenZeigen) { uhr += dt * 22; while (uhr > 1) { uhr--; teilchen.push({ x: lx + 40 * k, y: ly + (Math.random() - .5) * bh * 1.5, l: wlZiehen(Lsp), st: 0 }); }
        const sp = 260 * k; teilchen = teilchen.filter(p => { p.x += sp * dt; while (p.st < fListe.length && p.x >= fx[p.st]) { if (Math.random() > bei(FILTER[fListe[p.st]][1], p.l)) { blitze.push({ x: fx[p.st], y: p.y, t: .3, l: p.l }); return false; } p.st++; } return p.x < sx + 26 * k; });
        for (const p of teilchen) punkt(p.x, p.y, 3.2 * k, spekCss(p.l)); }
      blitze = blitze.filter(b => (b.t -= dt) > 0); for (const b of blitze) { c.globalAlpha = b.t / .3; punkt(b.x - 8 * k, b.y, 5 * k * (1.4 - b.t), spekCss(b.l)); c.globalAlpha = 1; }
      const zeilen = [[LAMPE[lKey][0][0].toUpperCase() + LAMPE[lKey][0].slice(1) + (fListe.length ? ' → ' + fListe.map(f => FILTER[f][0]).join(' → ') : ' (ohne Filter)'), '#fff', true], ['Auf dem Schirm: ' + farbName(ende), '#fff', false, ende]];
      infoKarte(G, 14, 14, Math.min(W * .62, 470 * k), zeilen);
      return { Lsp, ende: nach[nach.length - 1], endeLin: ende }; };
    // Lichttisch: Cyan-, Magenta- und Gelbfilter übereinander (alle Kombinationen auf einen Blick)
    const lichttisch = (G, x, y, R) => { const { k } = G, d = R * .62, P = { cyan: [x - d * .866, y - d * .5], magenta: [x + d * .866, y - d * .5], gelb: [x, y + d] };
      karteL(c, x - R * 2.15, y - R * 2.05, R * 4.3, R * 4.25); c.fillStyle = '#f8fafc'; L.rr(c, x - R * 1.95, y - R * 1.75, R * 3.9, R * 3.65, 8); c.fill();
      const kreis = q => { c.beginPath(); c.arc(P[q][0], P[q][1], R, 0, 7); }, farbe = qs => css(lin(qs.reduce((sp, q) => mul(sp, FILTER[q][1]), WEISS))), Q = ['cyan', 'magenta', 'gelb'];
      Q.forEach(q => { kreis(q); c.fillStyle = farbe([q]); c.fill(); });
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { c.save(); kreis(Q[i]); c.clip(); kreis(Q[j]); c.fillStyle = farbe([Q[i], Q[j]]); c.fill(); c.restore(); }
      c.save(); kreis('cyan'); c.clip(); kreis('magenta'); c.clip(); kreis('gelb'); c.fillStyle = farbe(Q); c.fill(); c.restore();
      c.fillStyle = '#fff'; c.font = `700 ${Math.round(12.5 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Lichttisch: Filter übereinander', x, y - R * 1.82); };

    // ---------- (c) Malfarben ----------
    const zeichneMalen = (G, dt) => { const { W, k, hs } = G, g = c.createLinearGradient(0, 0, 0, hs); g.addColorStop(0, '#e7e5e4'); g.addColorStop(1, '#d6d3d1'); c.fillStyle = g; c.fillRect(0, 0, W, G.H);
      const ty = hs * .7; c.fillStyle = '#a16207'; c.fillRect(0, ty, W, hs - ty + 10); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, ty, W, 3);
      const potX = { cyan: W * .18, magenta: W * .34, gelb: W * .5 }, mx = W * .76, my = ty - 10 * k;
      for (const q of Object.keys(MALF)) { const x = potX[q], f = lin(MALF[q][1]); M.schatten(c, x, ty + 4, 110 * k, 8);
        c.fillStyle = '#e5e7eb'; L.rr(c, x - 44 * k, ty - 92 * k, 88 * k, 92 * k, 8 * k); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
        c.fillStyle = css(f); c.beginPath(); c.ellipse(x, ty - 90 * k, 42 * k, 10 * k, 0, 0, 7); c.fill(); c.fillStyle = css(f); L.rr(c, x - 44 * k, ty - 60 * k, 88 * k, 34 * k, 4); c.fill();
        c.fillStyle = kontrast(f); c.font = `700 ${Math.round(14 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(MALF[q][0], x, ty - 38 * k);
        c.fillStyle = '#1f2937'; c.font = `${Math.round(12 * k)}px Segoe UI`; c.fillText(topf[q] + ' × im Topf', x, ty + 22 * k); }
      // Malblatt an der Wand: Farbproben auf weißem Papier
      const misch = malMisch(topf), mf = misch ? lin(misch) : null, px0 = W * .14, py0 = hs * .17, pw = W * .44, ph = hs * .3;
      c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(px0 + 5, py0 + 6, pw, ph); c.fillStyle = '#fdfdfb'; c.fillRect(px0, py0, pw, ph); c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(px0 + pw / 2, py0 + 8 * k, 4 * k, 0, 7); c.fill();
      const strich = (x, y, w, f, dick) => { c.strokeStyle = css(f); c.lineWidth = dick; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 20; i++) { const xx = x + w * i / 20, yy = y + Math.sin(i * .7 + x) * 3 * k; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); };
      Object.keys(MALF).forEach((q, i) => { const y = py0 + ph * (.25 + i * .2); strich(px0 + 24 * k, y, pw * .3, lin(MALF[q][1]), 14 * k); c.fillStyle = '#334155'; c.font = `${Math.round(12 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText(MALF[q][0], px0 + pw * .3 + 40 * k, y + 4 * k); });
      if (mf) { strich(px0 + pw * .58, py0 + ph * .45, pw * .34, mf, 34 * k); c.fillStyle = '#334155'; c.textAlign = 'center'; c.fillText('Mischung', px0 + pw * .75, py0 + ph * .82); }
      // Mischtopf mit Pinsel
      M.schatten(c, mx, ty + 4, 240 * k, 10);
      c.fillStyle = '#f1f5f9'; c.beginPath(); c.moveTo(mx - 110 * k, my - 70 * k); c.quadraticCurveTo(mx - 105 * k, my + 10 * k, mx, my + 12 * k); c.quadraticCurveTo(mx + 105 * k, my + 10 * k, mx + 110 * k, my - 70 * k); c.closePath(); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
      c.fillStyle = mf ? css(mf) : '#e2e8f0'; c.beginPath(); c.ellipse(mx, my - 66 * k, 104 * k, 22 * k, 0, 0, 7); c.fill(); c.strokeStyle = '#94a3b8'; c.stroke();
      if (mf) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 3; c.beginPath(); c.ellipse(mx, my - 66 * k, 60 * k, 11 * k, zeit * .8, .3, 2.6); c.stroke(); }
      const pa = zeit * 1.6, bx = mx + Math.cos(pa) * 50 * k, by = my - 66 * k + Math.sin(pa) * 10 * k; c.strokeStyle = '#92400e'; c.lineWidth = 7 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 60 * k, by - 150 * k); c.stroke(); c.strokeStyle = '#94a3b8'; c.lineWidth = 9 * k; c.beginPath(); c.moveTo(bx + 4 * k, by - 10 * k); c.lineTo(bx + 10 * k, by - 26 * k); c.stroke();
      for (const t of tropfen) { t.t += dt; const q = Math.min(1, t.t / .7), x = potX[t.q] + (mx - potX[t.q]) * q, y = ty - 100 * k - Math.sin(q * Math.PI) * 120 * k + q * 40 * k; punkt(x, y, 9 * k, css(lin(MALF[t.q][1]))); }
      tropfen = tropfen.filter(t => t.t < .7);
      const n = topf.cyan + topf.magenta + topf.gelb; infoKarte(G, 14, 14, Math.min(W * .7, 520 * k), [['Malfarben mischen (subtraktiv)', '#fff', true], n ? ['Mischung: ' + farbName(mf) + '  (' + Object.keys(MALF).filter(q => topf[q]).map(q => topf[q] + ' × ' + MALF[q][0]).join(' + ') + ')', '#fff', false, mf] : ['Tippe rechts auf „+ Cyan“, „+ Magenta“ oder „+ Gelb“.', '#cbd5e1'], ['Jede Farbe schluckt einen Teil des Lichts. Übrig bleibt, was keine schluckt.', '#cbd5e1']]);
      if (n) gesehen.add('mal_' + Object.keys(MALF).filter(q => topf[q]).join('+'));
      const kurven = Object.keys(MALF).filter(q => topf[q]).map(q => ({ sp: MALF[q][1], max: 1, farbe: css(lin(MALF[q][1])), strich: true })); if (misch) kurven.push({ sp: misch, max: 1, farbe: '#fff', fuellen: css(mf, .45) });
      leiste(G, kurven, 'Zurückgeworfenes Licht (Anteil)', 'gestrichelt: einzelne Farben · weiß: Mischung'); };

    // ---------- (d) Körperfarben: Apfel, Blatt, Banane, Teller ----------
    const zeichneGegenstand = (G, dt) => { const { W, k, hs } = G, Lsp = LAMPE[licht][1], lf = lin(Lsp), ty = hs * .66;
      const wand = lin(mul(Lsp, spek(() => .24))); c.fillStyle = css(wand.map(x => x + .006)); c.fillRect(0, 0, W, G.H);
      const tisch = lin(mul(Lsp, HOLZ)); c.fillStyle = css(tisch.map(x => x + .004)); c.beginPath(); c.moveTo(W * .08, ty); c.lineTo(W * .92, ty); c.lineTo(W, hs); c.lineTo(0, hs); c.closePath(); c.fill();
      // Lampe
      const lx = W * .38, ly = hs * .14; c.strokeStyle = '#334155'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 30 * k); c.stroke();
      c.fillStyle = '#334155'; c.beginPath(); c.moveTo(lx - 20 * k, ly - 32 * k); c.lineTo(lx + 20 * k, ly - 32 * k); c.lineTo(lx + 52 * k, ly + 8 * k); c.lineTo(lx - 52 * k, ly + 8 * k); c.closePath(); c.fill();
      M.leuchten(c, lx, ly + 12 * k, 120 * k, lf.map(enc), .45); c.fillStyle = css(lf.map(x => Math.min(1, x * 1.5))); c.beginPath(); c.ellipse(lx, ly + 10 * k, 22 * k, 10 * k, 0, 0, 7); c.fill();
      c.fillStyle = kontrast(wand); c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Lampe: ' + LAMPE[licht][0], lx, ly + 44 * k);
      // Gegenstände
      const O = { teller: [W * .5, ty + 40 * k], apfel: [W * .44, ty + 2 * k], banane: [W * .6, ty + 18 * k], blatt: [W * .44 + 24 * k, ty - 52 * k] }, F = q => lin(mul(Lsp, KOERPER[q][1]));
      const ft = F('teller'); M.schatten(c, O.teller[0], O.teller[1] + 16 * k, 360 * k, 14, .35); c.fillStyle = css(mal3(ft, .75)); c.beginPath(); c.ellipse(O.teller[0], O.teller[1] + 4 * k, 175 * k, 42 * k, 0, 0, 7); c.fill(); c.fillStyle = css(ft); c.beginPath(); c.ellipse(O.teller[0], O.teller[1], 168 * k, 38 * k, 0, 0, 7); c.fill(); c.fillStyle = css(mal3(ft, .85)); c.beginPath(); c.ellipse(O.teller[0], O.teller[1] + 2 * k, 120 * k, 24 * k, 0, 0, 7); c.fill();
      // Banane (gebogen)
      const fb = F('banane'), [bx, by] = O.banane; c.save(); c.translate(bx, by); c.rotate(-.12); const gb = c.createLinearGradient(0, -30 * k, 0, 20 * k); gb.addColorStop(0, css(fb.map(x => Math.min(1, x * 1.25)))); gb.addColorStop(1, css(mal3(fb, .45))); c.fillStyle = gb;
      c.beginPath(); c.moveTo(-88 * k, -24 * k); c.quadraticCurveTo(0, 16 * k, 90 * k, -34 * k); c.quadraticCurveTo(98 * k, -26 * k, 90 * k, -18 * k); c.quadraticCurveTo(0, 54 * k, -84 * k, -10 * k); c.closePath(); c.fill(); c.strokeStyle = css(mal3(fb, .35)); c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = css(mal3(fb, .6)); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-80 * k, -16 * k); c.quadraticCurveTo(0, 30 * k, 88 * k, -26 * k); c.stroke();
      const fst = lin(mul(Lsp, STIEL)); c.fillStyle = css(fst); c.save(); c.translate(-90 * k, -18 * k); c.rotate(-.5); c.fillRect(-12 * k, -4 * k, 14 * k, 8 * k); c.restore(); c.beginPath(); c.arc(92 * k, -26 * k, 4 * k, 0, 7); c.fill(); c.restore();
      // Apfel mit Stiel und Blatt
      const fa = F('apfel'), [ax, ay] = O.apfel, R = 52 * k, ga = c.createRadialGradient(ax - R * .4, ay - R * .45, R * .08, ax, ay, R * 1.1); ga.addColorStop(0, css(fa.map(x => Math.min(1, x * 1.15 + .02 * Math.max(...lf))))); ga.addColorStop(.6, css(fa)); ga.addColorStop(1, css(mal3(fa, .4)));
      M.schatten(c, ax, ay + R * .95, R * 2, 8, .35); c.fillStyle = ga; c.beginPath(); c.moveTo(ax, ay - R * .78); c.bezierCurveTo(ax + R * .5, ay - R * 1.12, ax + R * 1.15, ay - R * .7, ax + R * 1.02, ay + R * .05); c.bezierCurveTo(ax + R * .95, ay + R * .8, ax + R * .4, ay + R * 1.05, ax, ay + R * .9); c.bezierCurveTo(ax - R * .4, ay + R * 1.05, ax - R * .95, ay + R * .8, ax - R * 1.02, ay + R * .05); c.bezierCurveTo(ax - R * 1.15, ay - R * .7, ax - R * .5, ay - R * 1.12, ax, ay - R * .78); c.fill();
      c.strokeStyle = css(fst); c.lineWidth = 5 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay - R * .7); c.quadraticCurveTo(ax + 4 * k, ay - R * 1.05, ax + 10 * k, ay - R * 1.25); c.stroke();
      const fl = F('blatt'), [blx, bly] = O.blatt; c.fillStyle = css(fl); c.beginPath(); c.moveTo(blx - 14 * k, bly + 8 * k); c.quadraticCurveTo(blx + 10 * k, bly - 26 * k, blx + 48 * k, bly - 10 * k); c.quadraticCurveTo(blx + 18 * k, bly + 18 * k, blx - 14 * k, bly + 8 * k); c.fill(); c.strokeStyle = css(mal3(fl, .5)); c.lineWidth = 1.5; c.beginPath(); c.moveTo(blx - 12 * k, bly + 7 * k); c.lineTo(blx + 44 * k, bly - 9 * k); c.stroke();
      // Auge im Längsschnitt wie im Schulbuch (Augapfel Ø 24 mm, vergrößert): Lederhaut, Aderhaut, Netzhaut, Sehnerv, Hornhaut, Regenbogenhaut mit Pupille, Linse am Ziliarkörper, Glaskörper.
      // Die Sehachse zeigt auf die Gegenstände; die zurückgeworfenen Lichtteilchen laufen in die Pupille.
      const ex = W * .88, ey = hs * .3, eR = 40 * k, ea = Math.atan2(O.apfel[1] - ey, O.apfel[0] - ex), pupX = ex + Math.cos(ea) * eR * .78, pupY = ey + Math.sin(ea) * eR * .78;
      c.save(); c.translate(ex, ey); c.rotate(ea); c.lineCap = 'butt'; c.lineJoin = 'round';
      /* Sehnerv: kurzer, kräftiger Strang mit Hülle, verlässt den Augapfel hinten etwas neben der Sehachse */
      c.fillStyle = '#efe2b8'; c.strokeStyle = '#a08a55'; c.lineWidth = 1; c.beginPath(); c.moveTo(-eR * .82, -eR * .08); c.quadraticCurveTo(-eR * 1.15, -eR * .05, -eR * 1.42, eR * .02); c.lineTo(-eR * 1.42, eR * .34); c.quadraticCurveTo(-eR * 1.15, eR * .3, -eR * .82, eR * .34); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(160,138,85,.6)'; c.beginPath(); c.moveTo(-eR * .95, eR * .13); c.lineTo(-eR * 1.4, eR * .18); c.stroke(); c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(-eR * 1.42, eR * .18, eR * .035, 0, 7); c.fill(); /* Zentralgefäß */
      c.fillStyle = 'rgba(214,232,240,.95)'; c.beginPath(); c.arc(0, 0, eR * .93, 0, 7); c.fill(); /* Glaskörper */
      c.strokeStyle = '#f3efe4'; c.lineWidth = eR * .1; c.beginPath(); c.arc(0, 0, eR * .96, .64, 2 * Math.PI - .64); c.stroke(); c.strokeStyle = '#9a8f78'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, eR * 1.01, .62, 2 * Math.PI - .62); c.stroke(); /* Lederhaut */
      c.strokeStyle = '#5a2620'; c.lineWidth = eR * .05; c.beginPath(); c.arc(0, 0, eR * .885, .74, 2 * Math.PI - .74); c.stroke(); /* Aderhaut */
      c.strokeStyle = '#e48a6a'; c.lineWidth = eR * .035; c.beginPath(); c.arc(0, 0, eR * .845, .8, 2 * Math.PI - .8); c.stroke(); /* Netzhaut */
      c.fillStyle = '#c9a13a'; c.beginPath(); c.arc(-eR * .83, 0, eR * .045, 0, 7); c.fill(); /* gelber Fleck */
      c.fillStyle = 'rgba(206,232,246,.8)'; c.beginPath(); c.arc(eR * .42, 0, eR * .62, -.98, .98); c.closePath(); c.fill(); c.strokeStyle = '#6f9ec0'; c.lineWidth = 1.4; c.beginPath(); c.arc(eR * .42, 0, eR * .62, -.98, .98); c.stroke(); /* Hornhaut mit vorderer Augenkammer */
      c.fillStyle = '#4b2a18'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(eR * .78, s * eR * .58); c.lineTo(eR * .6, s * eR * .66); c.lineTo(eR * .62, s * eR * .42); c.closePath(); c.fill(); }); /* Ziliarkörper */
      c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#5f8fbf'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(eR * .6, 0, eR * .14, eR * .37, 0, 0, 7); c.fill(); c.stroke(); /* Linse */
      c.strokeStyle = 'rgba(80,90,100,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(eR * .6, -eR * .37); c.lineTo(eR * .64, -eR * .46); c.moveTo(eR * .6, eR * .37); c.lineTo(eR * .64, eR * .46); c.stroke(); /* Linsenbänder */
      c.strokeStyle = '#4d6f96'; c.lineWidth = eR * .07; c.beginPath(); c.moveTo(eR * .755, -eR * .56); c.lineTo(eR * .755, -eR * .15); c.moveTo(eR * .755, eR * .56); c.lineTo(eR * .755, eR * .15); c.stroke(); /* Regenbogenhaut, dazwischen die Pupille */
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(eR * .42, 0, eR * .56, -.75, -.35); c.stroke(); c.restore(); /* Glanz auf der Hornhaut */
      c.fillStyle = kontrast(wand); c.font = `600 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Auge (Längsschnitt)', ex, ey + eR + 24 * k);
      // Lichtteilchen: Lampe → Gegenstand → (zurückgeworfen) → Auge
      if (teilchenZeigen) { uhr += dt * 16; while (uhr > 1) { uhr--; const ziel = ['apfel', 'apfel', 'banane', 'blatt', 'teller'][Math.floor(Math.random() * 5)], [zx, zy] = O[ziel]; teilchen.push({ x: lx, y: ly + 10 * k, x0: lx, y0: ly + 10 * k, zx: zx + (Math.random() - .5) * 30 * k, zy: zy + (Math.random() - .5) * 16 * k, t: 0, l: wlZiehen(Lsp), ziel, phase: 0 }); }
        teilchen = teilchen.filter(p => { p.t += dt * 1.3; if (p.t < 1) { p.x = p.x0 + (p.zx - p.x0) * p.t; p.y = p.y0 + (p.zy - p.y0) * p.t; return true; }
          if (p.phase === 0) { if (Math.random() > bei(KOERPER[p.ziel][1], p.l)) { blitze.push({ x: p.zx, y: p.zy, t: .3, l: p.l }); return false; } p.phase = 1; p.t = 0; p.x0 = p.zx; p.y0 = p.zy; p.zx = pupX; p.zy = pupY; return true; } return false; });
        for (const p of teilchen) punkt(p.x, p.y, 3 * k, spekCss(p.l)); }
      blitze = blitze.filter(b => (b.t -= dt) > 0); for (const b of blitze) { c.globalAlpha = b.t / .3; c.strokeStyle = spekCss(b.l); c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, 8 * k * (1.4 - b.t), 0, 7); c.stroke(); c.globalAlpha = 1; }
      infoKarte(G, 14, 14, 300 * k, [['Unter ' + LAMPE[licht][3] + ' siehst du:', '#fff', true], ...['apfel', 'blatt', 'banane', 'teller'].map(q => [KOERPER[q][0] + ': ' + farbName(F(q)), '#fff', false, F(q)])]);
      gesehen.add('obj_' + licht);
      leiste(G, [{ sp: Lsp, max: spMax(Lsp), farbe: '#e2e8f0', strich: true }, { sp: mul(Lsp, KOERPER.apfel[1]), max: spMax(Lsp), farbe: '#f87171', fuellen: 'rgba(248,113,113,.35)' }], 'Licht der Lampe (gestrichelt) und vom Apfel zurückgeworfenes Licht (rot)', ''); };

    v.loop((dt, t) => { zeit += dt; const G = geo(); c.clearRect(0, 0, G.W, G.H);
      if (modus === 'additiv') zeichneAdditiv(G, dt);
      else if (modus === 'filter') { const r = zeichneStrahl(G, dt, lampe, filter ? [filter] : []); leiste(G, [{ sp: r.Lsp, max: spMax(r.Lsp), farbe: '#e2e8f0', strich: true }, { sp: r.ende, max: spMax(r.Lsp), farbe: '#fff', fuellen: css(r.endeLin, .5) }], 'Spektrum: Licht der Lampe (gestrichelt) und Licht hinter dem Filter', ''); gesehen.add('f_' + lampe + '_' + filter); }
      else if (modus === 'subtraktiv' && sub === 'stapel') { const fl = Object.keys(cmy).filter(q => cmy[q]), r = zeichneStrahl(G, dt, 'weiss', fl); lichttisch(G, G.W * .66, G.hs * .72, 40 * G.k);
        leiste(G, [{ sp: WEISS, max: 1, farbe: '#e2e8f0', strich: true }, { sp: r.ende, max: 1, farbe: '#fff', fuellen: css(r.endeLin, .5) }], 'Spektrum: weißes Licht (gestrichelt) und Licht hinter den Filtern', ''); gesehen.add('st_' + fl.join('+')); }
      else if (modus === 'subtraktiv') zeichneMalen(G, dt);
      else zeichneGegenstand(G, dt); });

    // ---------- Bedienfeld ----------
    const box = h('div');
    const baue = () => { box.innerHTML = '';
      if (modus === 'additiv') box.append(v.titel('Taschenlampen (Helligkeit)'),
        ...['r', 'g', 'b'].map(q => v.slider({ label: { r: '🔴 Rot', g: '🟢 Grün', b: '🔵 Blau' }[q], min: 0, max: 100, step: 5, wert: Math.round(s[q] * 100), einheit: '%', onInput: x => { s[q] = x / 100; } })),
        h('div', { class: 'reihe' }, v.knopf('Rot + Grün', () => { s = { r: 1, g: 1, b: 0 }; baue(); }), v.knopf('Rot + Blau', () => { s = { r: 1, g: 0, b: 1 }; baue(); }), v.knopf('Grün + Blau', () => { s = { r: 0, g: 1, b: 1 }; baue(); }), v.knopf('alle drei', () => { s = { r: 1, g: 1, b: 1 }; baue(); })),
        v.text('Die Lampen leuchten im dunklen Raum auf einen weißen Schirm. Wo sich die Lichtflecke überlappen, mischt sich das Licht. Das Auge hat drei Arten von Farbsinneszellen (Zapfen): für Rot, Grün und Blau.'));
      else if (modus === 'filter') box.append(v.titel('Lampe'), v.wahl(Object.entries(LAMPE).map(([q, Lp]) => [q, Lp[2] + ' ' + Lp[0]]), lampe, w => { lampe = w; neu(); }),
        v.titel('Farbfilter'), v.wahl([['', 'kein Filter'], ...Object.entries(FILTER).map(([q, F]) => [q, F[0]])], filter, w => { filter = w; neu(); }),
        v.text('Ein Farbfilter ist eine gefärbte Glas- oder Kunststoffscheibe. Er lässt nur Licht seiner eigenen Farbe durch. Das übrige Licht nimmt er auf (absorbiert) – die Lichtteilchen verschwinden am Filter.'));
      else if (modus === 'subtraktiv') { box.append(v.titel('Art der Mischung'), v.wahl([['stapel', '🔆 Filter hintereinander'], ['malen', '🖌️ Malfarben']], sub, w => { sub = w; neu(); baue(); }));
        if (sub === 'stapel') box.append(v.titel('Filter im Lichtweg'), ...Object.keys(cmy).map(q => v.wahl([[true, FILTER[q][0] + ' an'], [false, 'aus']], cmy[q], w => { cmy[q] = w; neu(); })),
          v.text('Weißes Licht geht nacheinander durch die eingeschalteten Filter. Jeder Filter nimmt einen Teil des Lichts weg (subtraktive Mischung). Unten: drei Filter auf einem Leuchttisch.'));
        else box.append(v.titel('Farbe in den Mischtopf'), h('div', { class: 'reihe' }, ...Object.keys(MALF).map(q => v.knopf('+ ' + MALF[q][0], () => { topf[q]++; tropfen.push({ q, t: 0 }); }))),
          h('div', { class: 'reihe' }, v.knopf('🗑 Topf leeren', () => { topf = { cyan: 0, magenta: 0, gelb: 0 }; })),
          v.text('Malfarben (Pigmente) werfen nur einen Teil des Lichts zurück. Beim Mischen schluckt jede Farbe ihren Teil – darum wird die Mischung dunkler.')); }
      else box.append(v.titel('Licht der Lampe'), v.wahl(Object.entries(LAMPE).map(([q, Lp]) => [q, Lp[2] + ' ' + Lp[0]]), licht, w => { licht = w; neu(); }),
        v.text('Ein Gegenstand leuchtet nicht selbst. Er wirft einen Teil des Lichts zurück, das auf ihn fällt – den Rest nimmt er auf. Die zurückgeworfenen Lichtteilchen gelangen in dein Auge.'));
      box.append(v.wahl([[true, '● Lichtteilchen zeigen'], [false, 'ohne Lichtteilchen']], teilchenZeigen, w => { teilchenZeigen = w; neu(); })); };
    const modusW = v.wahl([['additiv', '🔦 Licht mischen (additiv)'], ['filter', '🟥 Farbfilter'], ['subtraktiv', '🎨 Subtraktive Mischung'], ['gegenstand', '🍎 Farbe von Gegenständen']], modus, w => { modus = w; neu(); baue(); });
    v.regler.append(v.titel('Was möchtest du untersuchen?'), modusW, box); baue();
    v.schritte([
      { text: '<b>Licht mischen:</b> Schalte nur die rote und die grüne Lampe ein. Welche Farbe entsteht dort, wo sich die Lichtflecke überlappen?', pruef: () => modus === 'additiv' && s.r >= .9 && s.g >= .9 && s.b === 0, ziel: 'Rot und Grün auf 100 %, Blau aus.' },
      { text: 'Schalte alle drei Lampen voll ein. Welche Farbe hat die Mitte?', pruef: () => gesehen.has('add_Weiß') },
      { text: 'Mische Rot + Blau und Grün + Blau. Wie heißen die Mischfarben? Mische auch Orange (Rot hell, Grün halb).', pruef: () => gesehen.has('add_Magenta') && gesehen.has('add_Cyan') && gesehen.has('add_Orange'), tipp: 'Rot 100 %, Grün etwa 40 bis 50 %, Blau aus.' },
      { text: '<b>Farbfilter:</b> Schicke weißes Licht durch einen Rotfilter. Was passiert mit den anderen Farben?', pruef: () => gesehen.has('f_weiss_rot') },
      { text: 'Schicke <b>rotes Licht</b> durch einen <b>Grünfilter</b>. Erkläre, was du auf dem Schirm siehst.', pruef: () => gesehen.has('f_rot_gruen') },
      { text: '<b>Subtraktive Mischung:</b> Stelle Cyan- und Gelbfilter hintereinander. Dann alle drei Filter.', pruef: () => gesehen.has('st_cyan+gelb') && gesehen.has('st_cyan+magenta+gelb') },
      { text: 'Mische als <b>Malfarben</b> Cyan und Gelb. Gib dann Magenta dazu.', pruef: () => gesehen.has('mal_cyan+gelb') && gesehen.has('mal_cyan+magenta+gelb') },
      { text: '<b>Farbe von Gegenständen:</b> Beleuchte den Apfel mit weißem, rotem und grünem Licht. Warum sieht er unter grünem Licht fast schwarz aus?', pruef: () => ['weiss', 'rot', 'gruen'].every(q => gesehen.has('obj_' + q)) },
      { text: 'Öffne die <b>📊 Auswertung</b> und vergleiche additive und subtraktive Farbmischung.' }
    ]);
    const fName = fl => farbName(lin(fl.reduce((sp, q) => mul(sp, FILTER[q][1]), WEISS)));
    v.auswertung(() => [
      v.tabelle(['Additive Mischung (Licht)', 'Ergebnis'], [['Rot + Grün', farbName([1, 1, 0])], ['Rot + Blau', farbName([1, 0, 1])], ['Grün + Blau', farbName([0, 1, 1])], ['Rot + Grün + Blau', farbName([1, 1, 1])]]),
      v.tabelle(['Subtraktive Mischung (Filter)', 'Ergebnis'], [['Cyan + Gelb', fName(['cyan', 'gelb'])], ['Magenta + Gelb', fName(['magenta', 'gelb'])], ['Cyan + Magenta', fName(['cyan', 'magenta'])], ['Cyan + Magenta + Gelb', fName(['cyan', 'magenta', 'gelb'])]]),
      v.tabelle(['Apfel unter …', 'sieht aus'], Object.keys(LAMPE).map(q => [LAMPE[q][0], farbName(lin(mul(LAMPE[q][1], KOERPER.apfel[1])))])),
      v.merke('Additive Farbmischung:', 'Farbiges Licht wird zusammengezählt. Rot + Grün + Blau ergibt Weiß. So entstehen die Farben auf Bildschirmen. Das Auge hat drei Arten von Zapfen – für Rot, Grün und Blau.'),
      v.merke('Subtraktive Farbmischung:', 'Filter und Malfarben nehmen dem weißen Licht Farben weg. Cyan + Magenta + Gelb ergibt (fast) Schwarz. So funktioniert der Farbdrucker.'),
      v.merke('Farbe von Gegenständen:', 'Ein roter Apfel wirft vor allem rotes Licht zurück und nimmt die anderen Farben auf. Fällt nur grünes Licht auf ihn, wirft er fast nichts zurück – er sieht fast schwarz aus. Weiß wirft alle Farben zurück, Schwarz fast keine.'),
      v.text('Sichtbares Licht hat Wellenlängen von etwa 380 nm (Violett) bis 750 nm (Rot). 1 nm = 1 Milliardstel Meter.')]);
    v.intern = { setze: o => { if (o.modus) { modus = o.modus; modusW.setze(o.modus); } if (o.s) s = { ...s, ...o.s }; if (o.lampe) lampe = o.lampe; if (o.filter !== undefined) filter = o.filter; if (o.sub) sub = o.sub; if (o.cmy) cmy = { ...cmy, ...o.cmy }; if (o.topf) topf = { ...topf, ...o.topf }; if (o.licht) licht = o.licht; neu(); baue(); },
      additiv: (r, g, b) => farbName([r, g, b]), filter: (lp, fl) => { const e = lin(fl.reduce((sp, q) => mul(sp, FILTER[q][1]), LAMPE[lp][1])); return { rgb: e.map(enc), name: farbName(e) }; },
      objekt: (q, lp) => { const e = lin(mul(LAMPE[lp][1], KOERPER[q][1])); return { rgb: e.map(enc), name: farbName(e) }; }, malen: n => { const m = malMisch({ cyan: 0, magenta: 0, gelb: 0, ...n }); const e = lin(m); return { rgb: e.map(enc), name: farbName(e) }; },
      lampen: () => Object.fromEntries(Object.keys(LAMPE).map(q => [q, lin(LAMPE[q][1]).map(x => +x.toFixed(3))])), wellenfarbe: l => spekCss(l), gesehen: () => [...gesehen] };
  }
});

// =====================================================================
// Gase: Teilchen im Behälter (2D, elastische Stöße), Druck aus den Wandstößen gemessen.
// Umrechnung: T aus der mittleren Bewegungsenergie (2 Freiheitsgrade: ⟨½mv²⟩ = k·T).
// Druck = Impulsübertrag an die Wände / (Zeit · Wandlänge); Faktor so, dass ideal 120 Teilchen bei 20 °C in 1 L ≙ 100 kPa.
// Die Modellteilchen sind viel größer als echte Moleküle (die nur ≈ 0,1 % des Raums einnehmen). Diesen Eigenvolumen-Effekt
// rechnet die Anzeige mit der Zustandsgleichung harter Scheiben heraus (Henderson: Z = (1 + η²/8)/(1 − η)²), sonst gilt p ∝ N·T/V.
// =====================================================================
const BW = 300, HMAX = 520, RW = 4, H0 = 260, N0 = 120, KS = 7 * 220 * 220 / (2 * 293.15); /* Welt-Einheiten; KS: Boltzmann-Konstante im Modell */
const GTYP = { schwer: { m: 7, r: 3.5, f: '#3b82f6', f2: '#1d4ed8', name: 'schwere Teilchen (wie Stickstoff N₂)', kurz: 'schwer', M: 28 }, leicht: { m: 1, r: 2.5, f: '#f59e0b', f2: '#b45309', name: 'leichte Teilchen (wie Helium He)', kurz: 'leicht', M: 4 } };
const AACC = hh => (BW - 2 * RW) * (hh - 2 * RW), A0 = AACC(H0), Vvon = hh => AACC(hh) / A0, hVon = V => V * A0 / (BW - 2 * RW) + 2 * RW;
const KAPPA = 100 * A0 / (N0 * KS * 293.15), HMIN = hVon(.3), VREAL = Math.sqrt(3 * 8.314 * 293.15 / .028) / 220; /* m/s je Modell-Einheit (schwere Teilchen ≙ N₂) */
const henderson = eta => 1 + .83 * ((1 + eta * eta / 8) / Math.pow(1 - eta, 2) - 1); /* Faktor 0,83: an diese Simulation angepasst (Zeitschritte → Teilchen überlappen leicht); geprüft für η bis 0,25 */
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const N_MOL = 100e3 * 1e-3 / (8.314 * 293.15); /* Stoffmenge von N0 Teilchen: 0,041 mol */
const grad = K => zk(Math.round(K - 273.15) + 0, 0); /* Kelvin → ganze °C, ohne „−0“ */

L.versuch({ id: 'gase', fach: 'physik', bereich: 'Wärmelehre', icon: '🎈', titel: 'Gase: Teilchenmodell, Druck und Gasgesetze', jg: '8–10',
  kurz: 'Teilchen fliegen im Behälter und stoßen an die Wände – so entsteht Druck. Volumen mit dem Deckel ändern, heizen oder kühlen, Teilchen hineinpumpen. Boyle-Mariotte, Amontons und Gay-Lussac mit Messwerttabelle und Diagramm prüfen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let teil = [], hh = H0, hZiel = H0, u = 0, Tpl = 293.15, konst = 'frei', pSoll = 100, Tsoll = 293.15, pGlatt = 100, simZeit = 0, letzteAenderung = 0, buf = [], notizen = [], spur = [], spurAn = true, zieh = false, pumpe = 0, typNeu = 'schwer', ord = [], gesehen = new Set();
    const zufallsTeilchen = (typ, T, x, y) => { const G = GTYP[typ], sd = Math.sqrt(KS * T / G.m); return { x, y, vx: sd * gauss(), vy: sd * gauss(), m: G.m, r: G.r, typ }; };
    const freierPlatz = r => { for (let n = 0; n < 60; n++) { const x = RW + r + Math.random() * (BW - 2 * RW - 2 * r), y = HMAX - hh + RW + r + Math.random() * (hh - 2 * RW - 2 * r); if (teil.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 > (p.r + r + 1) ** 2)) return [x, y]; } return [BW / 2, HMAX - hh / 2]; };
    const neu = () => { teil = []; hh = hZiel = H0; for (let i = 0; i < N0; i++) { const [x, y] = freierPlatz(3.5); teil.push(zufallsTeilchen('schwer', 293.15, x, y)); } Tpl = Tsoll = 293.15; const f = Math.sqrt(293.15 / Tgas()); teil.forEach(p => { p.vx *= f; p.vy *= f; }); /* genau 20 °C zu Beginn */ buf = []; spur = []; letzteAenderung = simZeit; };
    const aenderung = () => { letzteAenderung = simZeit; };
    const Tgas = () => { if (!teil.length) return Tpl; let e = 0; for (const p of teil) e += .5 * p.m * (p.vx * p.vx + p.vy * p.vy); return e / (teil.length * KS); };
    neu();
    const eta = () => teil.reduce((s, p) => s + Math.PI * p.r * p.r, 0) / AACC(hh);
    const pIdeal = () => 100 * (teil.length / N0) * (Tgas() / 293.15) / Vvon(hh);
    // Mittelwerte über ein Zeitfenster (Druck aus Wandstößen)
    const mittel = sek => { let J = 0, D = 0, V = 0, T = 0, n = 0; for (let i = buf.length - 1; i >= 0 && buf[i].t >= simZeit - sek; i--) { J += buf[i].J; D += buf[i].D; V += buf[i].V; T += buf[i].T; n++; } return n && D ? { p: KAPPA * J / D, V: V / n, T: T / n, dauer: Math.min(sek, simZeit - (buf.length ? buf[Math.max(0, buf.length - n)].t : simZeit)) } : null; };
    const physik = dt => { simZeit += dt; const hAlt = hh;
      if (konst === 'p') { hh = L.clamp(hh + .5 * (pGlatt / pSoll - 1) * hh * dt, HMIN, HMAX); } /* Kolben mit Gewichten: gibt nach, bis innen der gleiche Druck herrscht */
      else if (konst !== 'V') hh = L.clamp(hh + L.clamp((hZiel - hh) * 8, -320, 320) * dt, HMIN, HMAX);
      u = -(hh - hAlt) / dt; const yT = HMAX - hh + RW, yB = HMAX - RW;
      let vmax = 1; for (const p of teil) vmax = Math.max(vmax, Math.abs(p.vx), Math.abs(p.vy)); const n = Math.min(30, Math.ceil(vmax * dt / 1.2)), ds = dt / n;
      let J = 0;
      for (let s = 0; s < n; s++) {
        for (const p of teil) { p.x += p.vx * ds; p.y += p.vy * ds;
          if (p.x < RW) { p.x = RW + (RW - p.x); if (p.vx < 0) { J -= 2 * p.m * p.vx; p.vx = -p.vx; } }
          else if (p.x > BW - RW) { p.x = BW - RW - (p.x - BW + RW); if (p.vx > 0) { J += 2 * p.m * p.vx; p.vx = -p.vx; } }
          if (p.y > yB) { p.y = yB - Math.min(p.y - yB, 2); if (p.vy > 0) { J += 2 * p.m * p.vy; p.vy = -p.vy; } }
          else if (p.y < yT) { p.y = yT + Math.min(yT - p.y, 2); if (p.vy < u) { const vn = 2 * u - p.vy; J += p.m * (vn - p.vy); p.vy = vn; } } }
        // Stöße der Teilchen untereinander (sortiert nach x)
        const N = teil.length; if (ord.length !== N) ord = teil.map((_, i) => i);
        for (let i = 1; i < N; i++) { const a = ord[i], xa = teil[a].x; let j = i - 1; while (j >= 0 && teil[ord[j]].x > xa) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = a; }
        for (let i = 0; i < N; i++) { const p = teil[ord[i]]; for (let j = i + 1; j < N; j++) { const q = teil[ord[j]], dx = q.x - p.x; if (dx > 7.2) break; const dy = q.y - p.y, rr = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= rr * rr || d2 === 0) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vr = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
          if (vr > 0) { const Jp = 2 * vr / (1 / p.m + 1 / q.m); p.vx -= Jp / p.m * nx; p.vy -= Jp / p.m * ny; q.vx += Jp / q.m * nx; q.vy += Jp / q.m * ny; }
          const ov = rr - d, ap = q.m / (p.m + q.m), aq = p.m / (p.m + q.m); p.x -= nx * ov * ap; p.y -= ny * ov * ap; q.x += nx * ov * aq; q.y += ny * ov * aq; } }
      }
      /* Wärmeaustausch mit der Heiz-/Kühlplatte (bzw. Thermostat): Die Bewegungsenergie aller Teilchen nähert sich der Plattentemperatur an.
         Bei echten Gasen (10²² Teilchen) schwankt T nicht; mit nur 120 Modellteilchen würde sie sonst stark schwanken. */
      if (teil.length) { const Tj = Tgas(), la = Math.sqrt(Math.max(.5, 1 + dt / (konst === 'T' ? .25 : 1.5) * ((konst === 'T' ? Tsoll : Tpl) / Tj - 1))); for (const p of teil) { p.vx *= la; p.vy *= la; } }
      const T = Tgas(), D = 2 * ((BW - 2 * RW) + (hh - 2 * RW)) * dt, Jk = J / henderson(eta());
      buf.push({ t: simZeit, J: Jk, D, V: Vvon(hh), T }); while (buf.length && buf[0].t < simZeit - 20) buf.shift();
      if (D > 0) pGlatt += (KAPPA * Jk / D - pGlatt) * Math.min(1, dt / 1.2);
      if (pumpe > 0) pumpe -= dt;
      if (spurAn && teil.length) { spur.push([teil[0].x, teil[0].y]); if (spur.length > 240) spur.shift(); }
    };
    // ---------- Zeichnen ----------
    const geo = () => { const W = C.w, H = C.h, k = L.clamp(Math.min(W / 1100, H / 760), .55, 1.6), sc = Math.min((H - 70) / (HMAX + 110), W * .4 / (BW + 40)), ox = Math.max(130 * k, W * .05 + 110 * k), oy = H - 50 * k - HMAX * sc; return { W, H, k, sc, ox, oy }; };
    const wx = (G, x) => G.ox + x * G.sc, wy = (G, y) => G.oy + y * G.sc;
    const manometer = (G, x, y, R, p) => { const { k } = G; c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(x, y, R + 8 * k, 0, 7); c.fill(); const gm = c.createRadialGradient(x - R * .3, y - R * .3, R * .1, x, y, R); gm.addColorStop(0, '#fff'); gm.addColorStop(1, '#e5e7eb'); c.fillStyle = gm; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 3; c.stroke();
      const a0 = Math.PI * .75, a1 = Math.PI * 2.25, wi = q => a0 + q / 400 * (a1 - a0); c.lineWidth = 1.5; c.strokeStyle = '#334155'; c.fillStyle = '#334155'; c.font = `${Math.round(11 * k)}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let q = 0; q <= 400; q += 20) { const a = wi(q), l = q % 100 ? 6 : 12; c.beginPath(); c.moveTo(x + Math.cos(a) * (R - 2), y + Math.sin(a) * (R - 2)); c.lineTo(x + Math.cos(a) * (R - 2 - l * k), y + Math.sin(a) * (R - 2 - l * k)); c.stroke(); if (!(q % 100)) c.fillText(q, x + Math.cos(a) * (R - 26 * k), y + Math.sin(a) * (R - 26 * k)); }
      c.textBaseline = 'alphabetic'; c.fillText('kPa', x, y + R * .45); const a = wi(L.clamp(p, 0, 410)); c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - Math.cos(a) * 10 * k, y - Math.sin(a) * 10 * k); c.lineTo(x + Math.cos(a) * (R - 14 * k), y + Math.sin(a) * (R - 14 * k)); c.stroke(); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(x, y, 6 * k, 0, 7); c.fill(); };
    const histogramm = (G, x0, y0, w, hg) => { const { k } = G; karteL(c, x0, y0, w, hg); const T = Tgas(), typen = ['schwer', 'leicht'].filter(t => teil.some(p => p.typ === t));
      const vmax = Math.max(1200, Math.ceil(3.2 * Math.max(...typen.map(t => Math.sqrt(KS * T / GTYP[t].m) * Math.SQRT2 * VREAL)) / 500) * 500), nb = 24, bx = x0 + 34 * k, bw = w - 48 * k, by = y0 + hg - 30 * k, bh = hg - 74 * k, eins = typen.length === 1;
      const zahl = {}; typen.forEach(t => { zahl[t] = new Array(nb).fill(0); }); teil.forEach(p => { const vv = Math.hypot(p.vx, p.vy) * VREAL, i = Math.floor(vv / vmax * nb); if (i < nb) zahl[p.typ][i]++; });
      const mx = Math.max(4, ...typen.flatMap(t => zahl[t])); typen.forEach((t, ti) => { c.fillStyle = GTYP[t].f; c.globalAlpha = .75; zahl[t].forEach((z0, i) => { const bH = z0 / mx * bh; c.fillRect(bx + i * bw / nb + (eins ? 0 : ti * bw / nb / 2), by - bH, bw / nb / (eins ? 1 : 2) - 1, bH); }); c.globalAlpha = 1;
        const n = teil.filter(p => p.typ === t).length, m = GTYP[t].m, sv = vmax / nb; c.strokeStyle = GTYP[t].f; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 60; i++) { const vr = vmax * i / 60, vs = vr / VREAL, f = m * vs / (KS * T) * Math.exp(-m * vs * vs / (2 * KS * T)) / VREAL, yy = by - n * f * sv / mx * bh; i ? c.lineTo(bx + vr / vmax * bw, yy) : c.moveTo(bx, yy); } c.stroke(); });
      c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw, by); c.stroke(); c.fillStyle = M.farbe("muted"); c.font = `${Math.round(12 * k)}px Segoe UI`; c.textAlign = 'center';
      for (let vr = 0; vr <= vmax; vr += vmax > 2500 ? 1000 : 500) c.fillText(zk(vr, 0), bx + vr / vmax * bw, by + 13 * k); c.fillText('Geschwindigkeit in m/s', bx + bw / 2, by + 26 * k);
      c.fillStyle = M.farbe("text"); c.font = `700 ${Math.round(12.5 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText('Geschwindigkeitsverteilung', x0 + 12 * k, y0 + 20 * k);
      c.font = `600 ${Math.round(11.5 * k)}px Segoe UI`; typen.forEach((t, i) => { const vm = Math.sqrt(2 * KS * T / GTYP[t].m) * VREAL; /* quadratisches Mittel, wie bei echten Gasen (N₂ bei 20 °C: 511 m/s) */ c.fillStyle = GTYP[t].f; c.fillText(`${GTYP[t].kurz}: im Mittel ≈ ${zk(Math.round(vm / 10) * 10, 0)} m/s`, x0 + 12 * k + i * w * .5, y0 + 38 * k); }); };
    v.loop(dt => { const G = geo(), { W, H, k, sc } = G; for (let i = 0; i < 2; i++) physik(dt / 2); c.clearRect(0, 0, W, H); M.labor(c, W, H, (G.oy + HMAX * sc + 14 * k) / H, { raum: true });
      const T = Tgas(), m2 = mittel(2) || { p: pGlatt }, x0 = wx(G, 0), x1 = wx(G, BW), yB = wy(G, HMAX), yL = wy(G, HMAX - hh), wd = 10 * k;
      // Heiz-/Kühlplatte
      const Tp = konst === 'T' ? Tsoll : Tpl, heiss = L.clamp((Tp - 293.15) / 280, -1, 1); c.fillStyle = L.pg.verlauf(c, 0, yB + wd, 0, yB + wd + 26 * k, ['#566070', '#374151', '#1f2630']); L.rr(c, x0 - 30 * k, yB + wd, x1 - x0 + 60 * k, 26 * k, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x0 - 26 * k, yB + wd + 1, x1 - x0 + 52 * k, 1.2);
      const gp = c.createLinearGradient(0, yB, 0, yB + wd); gp.addColorStop(0, heiss > 0 ? `rgb(${Math.round(120 + 135 * heiss)},${Math.round(90 - 40 * heiss)},60)` : `rgb(${Math.round(120 + 60 * heiss)},${Math.round(150 - 20 * heiss)},${Math.round(170 - 60 * heiss)})`); gp.addColorStop(1, '#4b5563'); c.fillStyle = gp; c.fillRect(x0 - wd, yB, x1 - x0 + 2 * wd, wd);
      if (heiss > .05) M.leuchten(c, (x0 + x1) / 2, yB + 4, (x1 - x0) * .55, [255, 120, 40], .35 * heiss); if (heiss < -.05) M.leuchten(c, (x0 + x1) / 2, yB + 4, (x1 - x0) * .55, [125, 211, 252], -.4 * heiss);
      c.fillStyle = '#f8fafc'; c.font = `600 ${Math.round(12 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(konst === 'T' ? `Thermostat: ${grad(Tsoll)} °C` : `Heiz-/Kühlplatte: ${grad(Tpl)} °C`, (x0 + x1) / 2, yB + wd + 18 * k);
      // Behälter (Glaswände)
      c.fillStyle = L.dunkel() ? 'rgba(148,163,184,.08)' : 'rgba(255,255,255,.55)'; c.fillRect(x0, wy(G, 0), x1 - x0, yB - wy(G, 0));
      c.fillStyle = 'rgba(56,189,248,.07)'; c.fillRect(x0, yL, x1 - x0, yB - yL);
      const glasW = (x, y0, y1) => { const g = c.createLinearGradient(x - wd, 0, x + wd, 0); g.addColorStop(0, 'rgba(100,116,139,.9)'); g.addColorStop(.5, 'rgba(226,232,240,.95)'); g.addColorStop(1, 'rgba(100,116,139,.9)'); c.fillStyle = g; c.fillRect(x - wd, y0, wd, y1 - y0); };
      glasW(x0, wy(G, 0) - 6 * k, yB); glasW(x1 + wd, wy(G, 0) - 6 * k, yB);
      c.fillStyle = L.farbe('text'); c.font = `${Math.round(11 * k)}px Segoe UI`; c.textAlign = 'right'; for (let V = .5; V <= 2.01; V += .5) { const y = wy(G, HMAX - hVon(V)); c.fillRect(x0 - wd - 8 * k, y, 8 * k, 1.5); c.fillText(zk(V, 1) + ' L', x0 - wd - 11 * k, y + 4 * k); }
      // Spur eines Teilchens
      if (spurAn && spur.length > 1) { c.strokeStyle = 'rgba(220,38,38,.55)'; c.lineWidth = 1.5; c.beginPath(); spur.forEach(([x, y], i) => i ? c.lineTo(wx(G, x), wy(G, y)) : c.moveTo(wx(G, x), wy(G, y))); c.stroke(); }
      // Teilchen
      for (const p of teil) { const x = wx(G, p.x), y = wy(G, p.y), r = Math.max(1.6, p.r * sc), T0 = GTYP[p.typ]; const g = c.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, T0.f); g.addColorStop(1, T0.f2); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      if (spurAn && teil.length) { const p = teil[0]; c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.beginPath(); c.arc(wx(G, p.x), wy(G, p.y), p.r * sc + 3, 0, 7); c.stroke(); }
      // Deckel (Kolben) mit Griff
      const ky = yL, PG = L.pg, km = (x0 + x1) / 2; PG.stab(c, km - 5 * k, Math.max(4, ky - 70 * k), 10 * k, ky - Math.max(4, ky - 70 * k), PG.STAHL); /* Kolbenstange */
      c.fillStyle = PG.verlauf(c, 0, ky - 14 * k, 0, ky, ['#eef1f4', '#aab3bd', '#6b7581', '#3f4852']); c.fillRect(x0 - 1, ky - 14 * k, x1 - x0 + 2, 14 * k); c.fillStyle = '#1f2630'; c.fillRect(x0 - 1, ky - 5 * k, x1 - x0 + 2, 3 * k); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0, ky - 13.5 * k, x1 - x0, 1.2); /* Kolben mit Dichtring */
      c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, km - 33 * k, Math.max(0, ky - 84 * k) + 3, 72 * k, 16 * k, 8 * k); c.fill(); c.fillStyle = zieh ? PG.verlauf(c, 0, ky - 84 * k, 0, ky - 68 * k, ['#fcd34d', '#d97706']) : PG.verlauf(c, 0, Math.max(0, ky - 84 * k), 0, Math.max(0, ky - 84 * k) + 16 * k, ['#5b6573', '#262c34', '#11151a']); L.rr(c, km - 36 * k, Math.max(0, ky - 84 * k), 72 * k, 16 * k, 8 * k); c.fill(); /* Griff */
      if (konst === 'p') { for (let i = 0; i < 3; i++) { const gx = (x0 + x1) / 2 - (46 - i * 6) * k, gy = ky - (30 + i * 13) * k, gw = (92 - i * 12) * k; c.fillStyle = L.pg.verlauf(c, gx, 0, gx + gw, 0, L.pg.EISEN); L.rr(c, gx, gy, gw, 12 * k, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(gx + 2, gy + 1, gw - 4, 1.2); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect((x0 + x1) / 2 - 6 * k, gy, 12 * k, 12 * k); } /* Gusseisengewichte mit Schlitz für die Stange */ c.fillStyle = L.farbe('text'); c.font = `700 ${Math.round(11.5 * k)}px Segoe UI`; c.textAlign = 'left'; c.fillText('Gewichte:', (x0 + x1) / 2 + 52 * k, ky - 34 * k); c.fillText('p bleibt gleich', (x0 + x1) / 2 + 52 * k, ky - 20 * k); }
      if (konst === 'V') { c.fillStyle = '#b91c1c'; [x0 - wd - 6 * k, x1 + wd - 4 * k].forEach(x => { c.fillRect(x, ky - 12 * k, 10 * k, 10 * k); }); c.fillStyle = L.farbe('text'); c.font = `700 ${Math.round(11 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('🔒 Deckel festgestellt', (x0 + x1) / 2, Math.max(12, ky - 92 * k)); }
      // Pumpe mit Schlauch und Ventil links unten
      const pxp = x0 - 92 * k, pyp = yB - 10 * k, hub = pumpe > 0 ? Math.sin(pumpe / .5 * Math.PI) * 30 * k : 0, schlauch = L.dunkel() ? '#94a3b8' : '#1f2937'; c.strokeStyle = schlauch; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(pxp, pyp - 10 * k); c.quadraticCurveTo(pxp + 30 * k, yB - 40 * k, x0 - wd, yB - 34 * k); c.stroke();
      { const PG = L.pg; L.mal.schatten(c, pxp, pyp + 1, 64 * k, 5, .3); c.fillStyle = PG.verlauf(c, 0, pyp - 6 * k, 0, pyp, ['#4b5563', '#1f2630']); L.rr(c, pxp - 26 * k, pyp - 6 * k, 52 * k, 7 * k, 3); c.fill(); /* Fußplatte */
        PG.stab(c, pxp - 2 * k, pyp - 150 * k + hub, 4 * k, 44 * k, PG.STAHL); c.fillStyle = PG.verlauf(c, pxp - 14 * k, 0, pxp + 14 * k, 0, ['#8a1c1c', '#e25555', '#b91c1c', '#6b1111']); L.rr(c, pxp - 14 * k, pyp - 112 * k, 28 * k, 106 * k, 5); c.fill(); /* Pumpenrohr */
        c.fillStyle = PG.verlauf(c, pxp - 15 * k, 0, pxp + 15 * k, 0, ['#3a424d', '#8b95a2', '#262c34']); L.rr(c, pxp - 15 * k, pyp - 114 * k, 30 * k, 8 * k, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(pxp - 9 * k, pyp - 104 * k, 2.5 * k, 92 * k); /* Kappe, Glanz */
        c.fillStyle = PG.verlauf(c, 0, pyp - 156 * k + hub, 0, pyp - 146 * k + hub, ['#5b6573', '#20262e', '#0f1318']); L.rr(c, pxp - 26 * k, pyp - 156 * k + hub, 52 * k, 10 * k, 4); c.fill(); } /* Griff */
      c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(x0 - wd - 4 * k, yB - 34 * k, 6 * k, 0, 7); c.fill(); c.fillStyle = L.farbe('text'); c.font = `${Math.round(11 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText('Pumpe', pxp, pyp + 16 * k);
      // Messgeräte rechts
      const rx = Math.max(x1 + 70 * k, W * .5), R = 64 * k; manometer(G, rx + R + 10 * k, 30 * k + R, R, m2.p);
      c.fillStyle = L.farbe('text'); c.font = `700 ${Math.round(14 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(`p = ${zk(m2.p, 0)} kPa`, rx + R + 10 * k, 30 * k + 2 * R + 30 * k);
      const thx = rx + 2 * R + 70 * k; karteL(c, thx - 34 * k, 18 * k, 120 * k, 2 * R + 46 * k, .85); thermometer(c, thx, 40 * k, 2 * R - 6 * k, T - 273.15, -100, 300, 100, null, k * .9, true);
      c.fillStyle = M.farbe("text"); c.font = `700 ${Math.round(13 * k)}px Segoe UI`; c.textAlign = 'center'; c.fillText(`${grad(T)} °C`, thx + 26 * k, 2 * R + 56 * k);
      const dy0 = 2 * R + 82 * k, dw = Math.min(W - rx - 14, 420 * k); karteL(c, rx, dy0, dw, 130 * k); c.fillStyle = '#fff'; c.font = `${Math.round(13.5 * k)}px Segoe UI`; c.textAlign = 'left';
      const nS = teil.filter(p => p.typ === 'schwer').length, nL = teil.length - nS;
      [[`Volumen V = ${z(Vvon(hh), 2)} L`, M.farbe("text")], [`Temperatur T = ${zk(T - 273.15, 1)} °C = ${zk(T, 0)} K`, M.farbe("text")], [`Druck p = ${zk(m2.p, 1)} kPa  (Mittel über 2 s)`, M.farbe("text")], [`Teilchen: ${teil.length} (${nS} schwer, ${nL} leicht) ≙ ${z(teil.length / N0 * N_MOL * 1000, 1)} mmol`, M.farbe("muted")],
        [konst === 'frei' ? 'Nichts wird konstant gehalten.' : `Konstant: ${{ V: 'Volumen V', T: 'Temperatur T', p: 'Druck p' }[konst]}`, M.hd("#92400e", "#fde68a")]].forEach(([t, f], i) => { c.fillStyle = f; c.fillText(t, rx + 14 * k, dy0 + (24 + i * 22) * k); });
      histogramm(G, rx, dy0 + 142 * k, dw, Math.min(270 * k, H - dy0 - 160 * k)); });
    v.zeiger(C.cv, { down: p => { const G = geo(), yL = wy(G, HMAX - hh); if (p.x > wx(G, 0) - 50 && p.x < wx(G, BW) + 50 && p.y > yL - 95 * G.k && p.y < yL + 25) { if (konst === 'V' || konst === 'p') { L.toast(konst === 'V' ? 'Das Volumen ist festgestellt (V konstant).' : 'Der Deckel bewegt sich von selbst (p konstant).'); return; } zieh = true; } },
      move: p => { if (!zieh) return; const G = geo(); hZiel = L.clamp(HMAX - (p.y - G.oy) / G.sc, HMIN, HMAX); aenderung(); }, up: () => { zieh = false; } });
    // ---------- Bedienfeld ----------
    const pumpen = n => { for (let i = 0; i < n && teil.length < 300; i++) { const G = GTYP[typNeu], sd = Math.sqrt(KS * 293.15 / G.m); teil.push({ x: RW + G.r + 1, y: HMAX - RW - 30 - Math.random() * 12, vx: Math.abs(sd * gauss()) + sd * .3, vy: sd * gauss() * .5, m: G.m, r: G.r, typ: typNeu }); } pumpe = .5; aenderung(); gesehen.add('pumpe_' + konst); };
    const ablassen = n => { for (let i = 0; i < n && teil.length > 10; i++) teil.splice(1 + Math.floor(Math.random() * (teil.length - 1)), 1); aenderung(); };
    const notieren = () => { const w = Math.min(10, simZeit - letzteAenderung - .8); if (w < 3) { L.toast('Warte noch ein paar Sekunden, damit sich Druck und Temperatur einpendeln.'); return; }
      const m = mittel(w), T = Tgas(); if (Math.abs(m.T - T) / T > .03) { L.toast('Die Temperatur ändert sich noch – warte, bis sie konstant ist.'); return; }
      notizen.push({ konst, V: m.V, T: m.T, p: m.p, N: teil.length, dauer: w }); L.toast(`Notiert: V = ${z(m.V, 2)} L, T = ${grad(m.T)} °C, p = ${zk(m.p, 0)} kPa`); };
    const box = h('div');
    const baue = () => { box.innerHTML = '';
      box.append(v.titel('Konstant halten'), v.wahl([['frei', 'nichts'], ['V', 'Volumen V'], ['T', 'Temperatur T'], ['p', 'Druck p']], konst, w => { konst = w; if (w === 'p') pSoll = Math.max(20, pGlatt); if (w === 'T') Tsoll = Tpl; /* Thermostat übernimmt die eingestellte Plattentemperatur */ hZiel = hh; aenderung(); baue(); }),
        konst === 'T' ? v.text(`Ein Thermostat hält die Temperatur bei ${grad(Tsoll)} °C. Ändere das Volumen mit dem Deckel.`) : v.slider({ label: 'Heiz-/Kühlplatte', min: -100, max: 300, step: 10, wert: Math.round(Tpl - 273.15), einheit: '°C', onInput: x => { Tpl = x + 273.15; aenderung(); } }),
        konst === 'V' || konst === 'p' ? v.text(konst === 'V' ? 'Der Deckel ist festgestellt.' : `Gewichte auf dem Deckel halten den Druck bei ${zk(pSoll, 0)} kPa.`) : v.slider({ label: 'Volumen (Deckel)', min: .3, max: 2, step: .05, wert: +Vvon(hZiel).toFixed(2), einheit: 'L', format: x => z(x, 2), onInput: x => { hZiel = hVon(x); aenderung(); } }),
        v.titel('Teilchen'), v.wahl([['schwer', '🔵 schwer'], ['leicht', '🟠 leicht']], typNeu, w => { typNeu = w; }),
        h('div', { class: 'reihe' }, v.knopf('⛽ +10 hineinpumpen', () => pumpen(10), 'prim'), v.knopf('💨 −10 ablassen', () => ablassen(10))),
        h('div', { class: 'reihe' }, v.knopf('📏 Messwert notieren', notieren, 'prim'), v.knopf('🗑 Tabelle leeren', () => { notizen = []; })),
        v.wahl([[true, '〰️ Spur eines Teilchens'], [false, 'ohne Spur']], spurAn, w => { spurAn = w; spur = []; }),
        v.text('Den Deckel kannst du auch direkt am Griff ziehen. Die gepumpte Luft hat 20 °C. Notiere erst, wenn sich die Werte nicht mehr ändern.')); };
    v.regler.append(box); baue();
    const anzahlMit = (k2, f) => notizen.filter(n => n.konst === k2 && (!f || f(n))).length;
    const verschieden = (k2, feld, d) => { const w = notizen.filter(n => n.konst === k2).map(n => n[feld]); return w.filter((x, i) => w.findIndex(y => Math.abs(y - x) < d) === i).length; };
    v.schritte([
      { text: 'Beobachte die Teilchen: Sie fliegen geradeaus, stoßen zusammen und prallen von den Wänden ab. Wie entsteht der Druck auf die Wände?', tipp: 'Jeder Aufprall drückt ein klein wenig gegen die Wand. Viele Aufpralle pro Sekunde ergeben den Druck.' },
      { text: '<b>Boyle-Mariotte:</b> Wähle „Temperatur T konstant“. Stelle mindestens vier verschiedene Volumen ein und notiere jeweils den Druck.', pruef: () => verschieden('T', 'V', .08) >= 4, ziel: '4 Messwerte mit T konstant und verschiedenen Volumen.' },
      { text: '<b>Amontons:</b> Wähle „Volumen V konstant“. Heize oder kühle auf mindestens vier verschiedene Temperaturen und notiere.', pruef: () => verschieden('V', 'T', 15) >= 4 },
      { text: '<b>Gay-Lussac:</b> Wähle „Druck p konstant“. Ändere die Temperatur und notiere das Volumen (mindestens vier Werte).', pruef: () => verschieden('p', 'T', 15) >= 4 },
      { text: 'Halte das Volumen konstant und pumpe 20 Teilchen hinein. Was passiert mit dem Druck – und warum?', pruef: () => gesehen.has('pumpe_V') },
      { text: 'Pumpe leichte Teilchen dazu. Vergleiche die Geschwindigkeiten von leichten und schweren Teilchen bei gleicher Temperatur.', pruef: () => teil.some(p => p.typ === 'leicht') && teil.some(p => p.typ === 'schwer') },
      { text: 'Öffne die <b>📊 Auswertung</b>: Welcher Zusammenhang gilt jeweils?' }
    ]);
    v.live = true;
    v.auswertung(() => { const kenn = n => n.konst === 'T' ? 'p·V = ' + zk(n.p * n.V, 0) + ' kPa·L' : n.konst === 'V' ? 'p/T = ' + zk(n.p / n.T, 3) + ' kPa/K' : n.konst === 'p' ? 'V/T = ' + zk(n.V / n.T * 1000, 2) + ' mL/K' : 'p·V/T = ' + zk(n.p * n.V / n.T, 3);
      const aus = [notizen.length ? v.tabelle(['Nr.', 'konstant', 'V in L', 'T in °C', 'p in kPa', 'Teilchen', 'Kennzahl'], notizen.map((n, i) => [i + 1, { frei: '–', V: 'V', T: 'T', p: 'p' }[n.konst], z(n.V, 2), grad(n.T), zk(n.p, 1), n.N, kenn(n)])) : v.text('Noch keine Messwerte. Tipp: Erst konstant halten wählen, dann ändern, warten und notieren.')];
      const auswahl = konst === 'frei' ? 'T' : konst, mw = notizen.filter(n => n.konst === auswahl);
      if (mw.length >= 2) { if (auswahl === 'T') { const k2 = mw.reduce((s, n) => s + n.p * n.V, 0) / mw.length, kurve = []; for (let V = .25; V <= 2.1; V += .025) kurve.push([V, k2 / V]);
          aus.push(v.diagramm({ xLabel: 'Volumen V in L', yLabel: 'Druck p in kPa', xmin: 0, xmax: 2.2, ymin: 0, reihen: [{ name: 'p = ' + zk(k2, 0) + ' kPa·L / V', farbe: '#94a3b8', punkte: kurve }, { name: 'Messwerte', farbe: '#2563eb', linie: false, punkte: mw.map(n => [n.V, n.p]) }] })); }
        else { const yv = n => auswahl === 'V' ? n.p : n.V, k2 = mw.reduce((s, n) => s + yv(n) / n.T, 0) / mw.length, tm = Math.max(...mw.map(n => n.T), 600);
          aus.push(v.diagramm({ xLabel: 'Temperatur T in K (0 K = −273 °C)', yLabel: auswahl === 'V' ? 'Druck p in kPa' : 'Volumen V in L', xmin: 0, ymin: 0, reihen: [{ name: 'Ursprungsgerade', farbe: '#94a3b8', punkte: [[0, 0], [tm, k2 * tm]] }, { name: 'Messwerte', farbe: '#dc2626', linie: false, punkte: mw.map(n => [n.T, yv(n)]) }] })); } }
      aus.push(v.merke('Boyle-Mariotte (T konstant):', 'p · V = konstant. Halbes Volumen – doppelter Druck, weil die Teilchen doppelt so oft an die Wände stoßen.'),
        v.merke('Amontons (V konstant):', 'p / T = konstant (T in Kelvin). Wärmere Teilchen sind schneller und stoßen öfter und stärker an die Wände.'),
        v.merke('Gay-Lussac (p konstant):', 'V / T = konstant (T in Kelvin). Erwärmt sich ein Gas bei gleichem Druck, dehnt es sich aus.'),
        v.merke('Allgemein:', 'p · V / T bleibt gleich, solange keine Teilchen dazukommen. Mehr Teilchen im gleichen Volumen bedeuten mehr Druck. Leichte Teilchen sind bei gleicher Temperatur schneller als schwere.'));
      return aus; });
    v.intern = { setze: o => { if (o.konst) { konst = o.konst; if (o.konst === 'p') pSoll = o.pSoll || pGlatt; if (o.konst === 'T') Tsoll = o.Tsoll || Tpl; } if (o.Tpl !== undefined) Tpl = o.Tpl + 273.15; if (o.V !== undefined) { hZiel = hVon(o.V); if (o.sofort) hh = hZiel; } if (o.pumpen) { if (o.typ) typNeu = o.typ; pumpen(o.pumpen); } aenderung(); baue(); },
      lauf: sek => { for (let i = 0; i < sek * 60; i++) physik(1 / 60); },
      messen: sek => { aenderung(); for (let i = 0; i < sek * 60; i++) physik(1 / 60); const m = mittel(sek - .5); return { p: +m.p.toFixed(1), pIdeal: +pIdeal().toFixed(1), V: +m.V.toFixed(3), T: +(m.T - 273.15).toFixed(1), N: teil.length, eta: +eta().toFixed(3), Z: +henderson(eta()).toFixed(3) }; },
      T: () => Tgas() - 273.15, V: () => Vvon(hh), N: () => teil.length, pGlatt: () => pGlatt, notizen: () => notizen, notiere: notieren,
      geschw: () => ['schwer', 'leicht'].map(t => { const l = teil.filter(p => p.typ === t); return l.length ? Math.round(Math.sqrt(l.reduce((s, p) => s + p.vx * p.vx + p.vy * p.vy, 0) / l.length) * VREAL) : 0; }) };
  }
});
})();
