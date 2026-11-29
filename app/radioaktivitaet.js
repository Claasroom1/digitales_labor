// Digitales Labor – Radioaktivität: Strahlung messen und abschirmen (Physik, Kernphysik, Jg. 9–10). Eigene Umsetzung, eigene Zeichnungen (nichts abgepaust).
// Kern, Isotope und Nuklidkarte stehen im Versuch „isotope“ (chemie3.js) – hier nur Strahlung, Messung, Halbwertszeit und Strahlenschutz.
// Gerundete Richtwerte und Quellen:
//   Nullrate eines Endfenster-Zählrohrs im Klassenraum ≈ 0,2–0,5 Impulse/s (hier 0,3/s; Lehrerhandbücher zur Schulradioaktivität, z. B. Kuhn, Physik Bd. 2;
//   Herstellerangaben üblicher Schulzählrohre). Totzeit ≈ 100 µs. Fensterdurchmesser ≈ 9 mm (Glimmerfenster, ≈ 2 mg/cm²).
//   Raumwinkel einer Punktquelle vor einem Kreisfenster: Anteil = ½ · (1 − d / √(d² + r²)) → für d ≫ r etwa ∝ 1/d² (Abstandsgesetz).
//   α (Am-241, 5,5 MeV): Reichweite in Luft ≈ 4 cm; mit Präparatabdeckung und Zählrohrfenster zählt man bis ≈ 3 cm. Ein Blatt Papier hält α ganz ab.
//     Am-241 sendet zusätzlich schwache γ-Strahlung (59,5 keV) aus → hinter Papier bleibt eine kleine Restrate über der Nullrate.
//   β (Sr-90/Y-90, Emax 0,55 bzw. 2,3 MeV): Schwächung ≈ exp(−μ·x) mit μ/ρ ≈ 17 · Emax^−1,14 cm²/g (Näherung nach Katz/Penfold 1952 bzw. Lehrbuch Kernphysik),
//     maximale Reichweite Y-90 ≈ 1,1 g/cm² ≈ 4 mm Aluminium; in Luft mehrere Meter.
//   γ (Co-60, 1,17 und 1,33 MeV): μ(Blei) ≈ 0,66 /cm (Halbwertsdicke ≈ 1 cm), μ(Aluminium) ≈ 0,15 /cm (NIST XCOM, gerundet). Zählrohre erfassen nur ≈ 1 % der γ-Quanten.
//   Ablenkung im Magnetfeld: Bahnradius r = p/(q·B). α (5 MeV) hat einen etwa 70-mal größeren Radius als β (1 MeV) → α-Ablenkung im Bild stark übertrieben.
//   Halbwertszeiten (Karlsruher Nuklidkarte, gerundet): Pa-234m 1,17 min, Tc-99m 6,0 h, I-131 8,0 d, Co-60 5,3 a, Sr-90 29 a, Cs-137 30 a, C-14 5 730 a, Am-241 432 a.
//   Würfelmodell: Wahrscheinlichkeit 1/6 je Wurf → Halbwertszeit ln 2 / −ln(5/6) ≈ 3,8 Würfe; Münzmodell 1/2 → 1 Wurf.
//   Strahlenexposition in Deutschland (Bundesamt für Strahlenschutz, BfS, Richtwerte): natürlich ≈ 2,1 mSv/Jahr; Röntgen Zahn ≈ 0,01 mSv, Brustkorb ≈ 0,02 mSv;
//     Flug Frankfurt–New York und zurück ≈ 0,1 mSv; CT Bauchraum ≈ 10 mSv. Grenzwerte (Strahlenschutzgesetz): Bevölkerung zusätzlich 1 mSv/Jahr, beruflich 20 mSv/Jahr.
'use strict';
(function () {
const h = L.h, M = L.mal;
const kl = (t, a = 0, b = 1) => (t < a ? a : t > b ? b : t);
const zahl = (x, n = 1) => (Math.round(x * 10 ** n) / 10 ** n).toFixed(n).replace('.', ',').replace('-', '−');
const TAU = Math.PI * 2;
const gauss = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * w); };
const poisson = l => { if (l <= 0) return 0; if (l < 30) { const g = Math.exp(-l); let n = 0, p = Math.random(); while (p > g) { n++; p *= Math.random(); } return n; } return Math.max(0, Math.round(l + Math.sqrt(l) * gauss())); };
const zufall = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const PG = () => L.pg;

// ---------- Physik der Messung ----------
const NULLRATE = 0.3, TOTZEIT = 1e-4, FENSTER_R = 0.45;
const PRAEP = {
  '0': { name: 'ohne Präparat', kurz: 'ohne', art: '' },
  a: { name: 'Am-241 (α-Strahler)', kurz: 'Am-241 (α)', art: 'α' },
  b: { name: 'Sr-90 (β-Strahler)', kurz: 'Sr-90 (β)', art: 'β' },
  g: { name: 'Co-60 (γ-Strahler)', kurz: 'Co-60 (γ)', art: 'γ' } };
const ABS = {
  keiner: { name: 'kein Absorber', kurz: 'keiner', d: 0, rho: 0, mat: '' },
  papier: { name: 'Papier, 1 Blatt (0,1 mm)', kurz: 'Papier', d: .01, rho: .8, mat: 'papier' },
  alu1: { name: 'Aluminium 1 mm', kurz: 'Al 1 mm', d: .1, rho: 2.7, mat: 'alu' },
  alu5: { name: 'Aluminium 5 mm', kurz: 'Al 5 mm', d: .5, rho: 2.7, mat: 'alu' },
  blei5: { name: 'Blei 5 mm', kurz: 'Pb 5 mm', d: .5, rho: 11.35, mat: 'blei' },
  blei20: { name: 'Blei 2 cm', kurz: 'Pb 2 cm', d: 2, rho: 11.35, mat: 'blei' } };
const geom = d => .5 * (1 - d / Math.hypot(d, FENSTER_R));
const G2 = geom(2);
const betaT = x => (.35 * Math.exp(-33.8 * x) + .65 * Math.exp(-6.6 * x)) * Math.max(0, 1 - (x / 1.1) ** 4);
const rateWahr = (p, d, a) => { const A = ABS[a], x = A.d * A.rho; let r = 0;
  if (p === 'a') { const luft = 1 / (1 + Math.exp((d - 3.3) / .2)); r = A.d ? 0 : 60 / G2 * geom(d) * luft;
    const mu = A.mat === 'blei' ? 57 : A.mat === 'alu' ? .75 : .15; r += .2 / G2 * geom(d) * Math.exp(-mu * A.d); }
  else if (p === 'b') r = 150 / G2 * geom(d) * betaT(x + .0012 * d) / betaT(.0024);
  else if (p === 'g') { const mu = A.mat === 'blei' ? .66 : A.mat === 'alu' ? .15 : .005; r = 12 / G2 * geom(d) * Math.exp(-mu * A.d); }
  return r + NULLRATE; };
const rateGemessen = (p, d, a) => { const n = rateWahr(p, d, a); return n / (1 + n * TOTZEIT); };

// ---------- Zeichenhelfer Geräte ----------
const rrF = (c, x, y, w, hh, r, f) => { L.rr(c, x, y, w, hh, r); c.fillStyle = f; c.fill(); };
const zylQuer = (c, x, y, w, hh, st) => PG().stab(c, x, y, w, hh, st, true);
const ANOD = ['#5b636e', '#3a4049', '#262a31', '#1b1e23'];
// Reiter auf der optischen Bank mit Klemmschraube und Stativstange bis yTop
const reiter = (c, xc, top, s, yTop, w = 3.2) => { const P = PG();
  P.stab(c, xc - .45 * s, yTop, .9 * s, top - yTop, P.STAHL, false);
  c.fillStyle = P.verlauf(c, 0, top - .5 * s, 0, top + 1.4 * s, ANOD); L.rr(c, xc - w / 2 * s, top - .5 * s, w * s, 1.9 * s, .25 * s); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(xc - w / 2 * s + 2, top - .5 * s + 1, w * s - 4, 1.2);
  P.kugel(c, xc + (w / 2 - .55) * s, top + .75 * s, .34 * s, '#6b7280', '#0b0d10'); c.fillStyle = '#111418'; c.fillRect(xc + (w / 2 - .55) * s - .08 * s, top + .75 * s, .16 * s, .75 * s); };
// optische Bank (Aluminiumprofil) mit Zentimeterteilung
const bank = (c, x0, x1, top, s, k, ty) => { const P = PG(), hT = .5 * s, hF = 1.6 * s, yF = top + hT;
  for (const fx of [x0 + 2.4 * s, x1 - 2.4 * s]) { M.schatten(c, fx, ty, 6 * s, 3, .35); c.fillStyle = P.verlauf(c, 0, yF + hF, 0, ty, ['#41474f', '#1c1f24']); L.rr(c, fx - 2.2 * s, yF + hF - 2, 4.4 * s, ty - yF - hF + 2, 3); c.fill(); }
  c.fillStyle = P.verlauf(c, 0, top, 0, yF, ['#f2f5f7', '#cdd3da']); c.fillRect(x0, top, x1 - x0, hT);
  c.fillStyle = P.verlauf(c, 0, yF, 0, yF + hF, P.ALU); c.fillRect(x0, yF, x1 - x0, hF);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0, yF, x1 - x0, 1); c.fillRect(x0, yF + hF - 1, x1 - x0, 1);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x0, yF + hF * .72, x1 - x0, hF * .12);
  c.strokeStyle = '#1f2937'; c.lineWidth = 1; c.fillStyle = '#1f2937'; c.font = M.font(Math.max(12, 12 * k), 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const n = Math.floor((x1 - x0) / s - 1);
  for (let i = 0; i <= n; i++) { const x = x0 + (i + .5) * s, l = i % 10 === 0 ? .62 : i % 5 === 0 ? .45 : .28; c.beginPath(); c.moveTo(x + .5, yF + 1); c.lineTo(x + .5, yF + hF * l); c.stroke();
    if (i % 10 === 0 && i > 0) c.fillText(String(i), x, yF + hF * .66 + 6 * k); }
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x0 + .5, top + .5, x1 - x0 - 1, hT + hF - 1); };
// Präparatstift im Halter (Aktivfläche bei xS, zeigt nach rechts)
const praeparat = (c, xS, yA, s, art) => { const P = PG();
  zylQuer(c, xS - 6 * s, yA - .55 * s, 1.5 * s, 1.1 * s, P.EISEN);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let i = 1; i < 10; i++) { const x = xS - 6 * s + i * .15 * s; c.beginPath(); c.moveTo(x, yA - .55 * s); c.lineTo(x, yA + .55 * s); c.stroke(); }
  zylQuer(c, xS - 4.5 * s, yA - .4 * s, 4.5 * s, .8 * s, P.STAHL);
  c.fillStyle = { 'α': '#b91c1c', 'β': '#1d4ed8', 'γ': '#15803d' }[art] || '#555'; c.fillRect(xS - 4.5 * s, yA - .4 * s, .35 * s, .8 * s);
  c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(xS - 4.15 * s, yA - .4 * s, .1 * s, .8 * s);
  zylQuer(c, xS - .25 * s, yA - .45 * s, .25 * s, .9 * s, P.STAHL); c.fillStyle = '#c9a227'; c.fillRect(xS - .06 * s, yA - .22 * s, .06 * s + 1, .44 * s); };
const halterKlemme = (c, x, yA, s) => { const P = PG(); c.fillStyle = P.verlauf(c, 0, yA - .9 * s, 0, yA + .9 * s, ANOD); L.rr(c, x - .7 * s, yA - .85 * s, 1.4 * s, 1.7 * s, .2 * s); c.fill();
  P.kugel(c, x, yA - 1.15 * s, .3 * s, '#6b7280', '#0b0d10'); c.fillStyle = '#111'; c.fillRect(x - .08 * s, yA - .95 * s, .16 * s, .2 * s); };
// Absorberplatte von der Seite (Kante) im Gabelhalter
const MATF = { papier: ['#ffffff', '#f2efe6', '#d6d0c2'], alu: ['#f4f6f8', '#c7ced6', '#8e98a3'], blei: ['#8a929c', '#5d6570', '#3b4149'] };
const absorberSeite = (c, xR, yA, s, a) => { const A = ABS[a]; if (!A.d) return; const tp = Math.max(2, A.d * s), hh = 5.4 * s, f = MATF[A.mat], P = PG();
  c.fillStyle = P.verlauf(c, xR - tp, 0, xR, 0, [f[0], f[1], f[2]]); c.fillRect(xR - tp, yA - hh / 2, tp, hh);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.strokeRect(xR - tp + .5, yA - hh / 2 + .5, tp - 1, hh - 1);
  if (A.mat === 'blei' && A.d > 1) { c.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(xR - tp * i / 4, yA - hh / 2); c.lineTo(xR - tp * i / 4, yA + hh / 2); c.stroke(); } } };
const absorberHalter = (c, xc, yA, s, top, tp) => { const P = PG(), w = Math.max(tp + .7 * s, 1.3 * s), yG = yA + 2.7 * s;
  reiter(c, xc, top, s, yG + .6 * s, 2.4);
  c.fillStyle = P.verlauf(c, xc - w / 2, 0, xc + w / 2, 0, ANOD); L.rr(c, xc - w / 2, yG - .5 * s, w, 1.1 * s, .15 * s); c.fill();
  c.fillStyle = '#0b0d10'; c.fillRect(xc - tp / 2 - 1, yG - .5 * s, tp + 2, .55 * s); };
// Endfenster-Zählrohr im Halter; Fenster bei xW (links). Liefert die Lage des Anschlusses.
const zaehlrohr = (c, xW, yA, s) => { const P = PG();
  zylQuer(c, xW + .05 * s, yA - 1.15 * s, 1.25 * s, 2.3 * s, ['#4b525c', '#2a2f36', '#181b20', '#0e1013']);
  c.fillStyle = '#0c0e11'; c.fillRect(xW, yA - .9 * s, .14 * s, 1.8 * s);
  c.fillStyle = 'rgba(180,140,80,.55)'; c.fillRect(xW + .02 * s, yA - .55 * s, .08 * s, 1.1 * s);
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(xW + .3 * s * i, yA - 1.15 * s); c.lineTo(xW + .3 * s * i, yA + 1.15 * s); c.stroke(); }
  zylQuer(c, xW + 1.3 * s, yA - .95 * s, 7 * s, 1.9 * s, P.STAHL);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(xW + 1.3 * s, yA - .95 * s, 1, 1.9 * s);
  zylQuer(c, xW + 8.3 * s, yA - 1.05 * s, .9 * s, 2.1 * s, ['#4b525c', '#2a2f36', '#181b20', '#0e1013']);
  zylQuer(c, xW + 9.2 * s, yA - .42 * s, 1.1 * s, .84 * s, P.ALU || P.STAHL); c.fillStyle = '#0b0d10'; c.fillRect(xW + 9.55 * s, yA - .42 * s, .12 * s, .84 * s);
  return [xW + 10.3 * s, yA]; };
const rohrHalter = (c, x, yA, s, top) => { reiter(c, x, top, s, yA + 1.2 * s); const P = PG();
  c.fillStyle = P.verlauf(c, 0, yA - 1.3 * s, 0, yA + 1.3 * s, ANOD); L.rr(c, x - .7 * s, yA - 1.3 * s, 1.4 * s, 2.6 * s, .3 * s); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
  P.kugel(c, x, yA - 1.6 * s, .3 * s, '#6b7280', '#0b0d10'); };
// Zählgerät (Frontansicht) – liefert Tippflächen
const DEV_TXT = '#273142';
const zaehlgeraet = (c, x, y, w, hh, s, k, z) => { const P = PG(), fx = Math.max(12, 12 * k);
  P.gehaeuse(c, x, y, w, hh, { farbe: '#c9d0d8', front: '#e3e7ec' });
  const t = (s0, xx, yy, al = 'left', g = 600) => { c.font = M.font(fx, g); c.fillStyle = DEV_TXT; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s0, xx, yy); };
  const u = w / 15;
  t('Zählgerät', x + .9 * u, y + 1.2 * u, 'left', 700);
  c.fillStyle = z.an ? '#22c55e' : '#14532d'; c.beginPath(); c.arc(x + w - 1.2 * u, y + .95 * u, .22 * u, 0, TAU); c.fill(); if (z.an) M.leuchten(c, x + w - 1.2 * u, y + .95 * u, .8 * u, [34, 197, 94], .5);
  t('Zählrohrspannung 500 V', x + w - 1.6 * u, y + 1.2 * u, 'right', 400);
  t('Impulse', x + .9 * u, y + 2.1 * u); P.anzeige(c, x + .9 * u, y + 2.4 * u, 7.6 * u, 2.4 * u, String(z.N).padStart(5, ' '), { farbe: '#ff5a4d' });
  t('Zeit in s', x + 9.3 * u, y + 2.1 * u); P.anzeige(c, x + 9.3 * u, y + 2.4 * u, 4.8 * u, 2.4 * u, zahl(z.t, 1), { farbe: '#ff5a4d' });
  const knoepfe = [], bY = y + 5.8 * u, bw = 2.1 * u, bh = 1.25 * u;
  [['Start', '#16a34a', 'start'], ['Stopp', '#dc2626', 'stopp'], ['Null', '#64748b', 'null']].forEach(([n, f, id], i) => { const bx = x + .9 * u + i * 2.6 * u;
    c.fillStyle = 'rgba(0,0,0,.35)'; L.rr(c, bx + 1, bY + 2, bw, bh, .2 * u); c.fill(); c.fillStyle = P.verlauf(c, 0, bY, 0, bY + bh, [P.ton(f, .25), f, P.ton(f, -.3)]); L.rr(c, bx, bY, bw, bh, .2 * u); c.fill();
    c.strokeStyle = P.ton(f, -.5); c.lineWidth = 1; c.stroke(); c.font = M.font(fx, 700); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, bx + bw / 2, bY + bh / 2 + .5); c.textBaseline = 'alphabetic';
    knoepfe.push({ id, x: bx, y: bY, w: bw, h: bh }); });
  // Torzeit-Drehschalter
  const kx = x + 12.4 * u, ky = y + 7.1 * u, kr = .62 * u, W3 = { 10: -.8, 30: 0, 60: .8 };
  P.drehknopf(c, kx, ky, kr, W3[z.tor] || 0, { farbe: '#2a313b' });
  for (const [tz, a] of Object.entries(W3)) { const aa = a - Math.PI / 2; t(tz, kx + Math.cos(aa) * kr * 2.7, ky + Math.sin(aa) * kr * 2.5 + 4 * k, 'center', 600); }
  t('Torzeit in s', kx, y + hh - .55 * u, 'center', 400);
  knoepfe.push({ id: 'tor', x: kx - kr * 1.6, y: ky - kr * 1.9, w: kr * 3.2, h: kr * 3.4 });
  // Lautsprecher
  c.fillStyle = 'rgba(30,38,50,.55)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(x + 8.7 * u + j * .32 * u, y + 5.9 * u + i * .32 * u, .09 * u, 0, TAU); c.fill(); }
  // Eingang
  const ex = x + 1.6 * u, ey = y + hh - 1.35 * u; P.kugel(c, ex, ey, .42 * u, '#f3f4f6', '#6b7280'); c.fillStyle = '#111'; c.beginPath(); c.arc(ex, ey, .16 * u, 0, TAU); c.fill();
  t('Zählrohr', ex + .7 * u, ey + 4 * k);
  return { knoepfe, eingang: [ex, ey] }; };
// Absorberplatte von vorn (für den Absorbersatz)
const platteVorn = (c, x, y, a, art, hell) => { const A = ABS[art];
  if (!A.d) { c.strokeStyle = M.farbe('muted'); c.setLineDash([5, 4]); c.lineWidth = 1.5; L.rr(c, x, y, a, a, 4); c.stroke(); c.setLineDash([]); M.text(c, 'leer', x + a / 2, y + a / 2 + 5, { stufe: 'achse', al: 'center' }); return; }
  const f = MATF[A.mat], tiefe = Math.min(a * .28, 2 + A.d * 18);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + a + tiefe * .6, y + tiefe * .6); c.lineTo(x + a + tiefe * .6, y + a + tiefe * .6); c.lineTo(x + tiefe * .6, y + a + tiefe * .6); c.lineTo(x, y + a); c.lineTo(x + a, y + a); c.closePath(); c.fill();
  c.fillStyle = f[2]; c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + a + tiefe * .5, y + tiefe * .5); c.lineTo(x + a + tiefe * .5, y + a + tiefe * .5); c.lineTo(x + tiefe * .5, y + a + tiefe * .5); c.lineTo(x, y + a); c.lineTo(x + a, y + a); c.closePath(); c.fill();
  const g = c.createLinearGradient(x, y, x + a, y + a); g.addColorStop(0, f[0]); g.addColorStop(.55, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.fillRect(x, y, a, a);
  if (A.mat === 'alu') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6; for (let i = 2; i < a; i += 3) { c.beginPath(); c.moveTo(x + 1, y + i); c.lineTo(x + a - 1, y + i); c.stroke(); } }
  if (A.mat === 'blei') { const r = zufall(7 + Math.round(A.d * 10)); for (let i = 0; i < 40; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(x + r() * a, y + r() * a, 1 + r() * 3, 0, TAU); c.fill(); } }
  if (A.mat === 'papier') { c.strokeStyle = 'rgba(120,110,90,.12)'; c.lineWidth = .7; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + 2, y + 5 + i * a / 7); c.lineTo(x + a - 2, y + 6 + i * a / 7); c.stroke(); } }
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, a - 1, a - 1); };

// Strahlenwarnzeichen (gelbes Dreieck, Flügelrad nach ISO 361: Mitte r, Flügel 1,5 r … 5 r, je 60°)
const warnzeichen = (c, x, y, a) => { const hh = a * .87; c.save(); c.translate(x, y);
  c.beginPath(); c.moveTo(0, -hh * .62); c.lineTo(a / 2, hh * .38); c.lineTo(-a / 2, hh * .38); c.closePath(); c.lineJoin = 'round'; c.lineWidth = a * .08; c.strokeStyle = '#111'; c.stroke(); c.fillStyle = '#f5c400'; c.fill();
  const r = a * .045, cy = hh * .08; c.fillStyle = '#111'; c.beginPath(); c.arc(0, cy, r, 0, TAU); c.fill();
  for (const m of [90, 210, 330]) { const a0 = (m - 30) * Math.PI / 180, a1 = (m + 30) * Math.PI / 180; c.beginPath(); c.arc(0, cy, r * 5, a0, a1); c.arc(0, cy, r * 1.5, a1, a0, true); c.closePath(); c.fill(); }
  c.restore(); };

// ---------- Quiz ----------
const FRAGEN = [
  ['Hinter einem einzigen Blatt Papier misst das Zählrohr nur noch die Nullrate.', 'α', 'α-Strahlung wird schon von Papier (und einigen Zentimetern Luft) vollständig abgeschirmt.'],
  ['Papier ändert die Zählrate kaum. Hinter 5 mm Aluminium misst man nur noch die Nullrate.', 'β', 'β-Strahlung durchdringt Papier, wird aber von wenigen Millimetern Aluminium abgehalten.'],
  ['Selbst hinter 1 cm Blei misst man noch etwa die Hälfte der Zählrate.', 'γ', 'γ-Strahlung wird nur geschwächt, nie ganz abgeschirmt. Dicke Bleischichten halten am meisten ab.'],
  ['Schon 5 cm Luft genügen: Das Zählrohr misst nur noch die Nullrate.', 'α', 'α-Teilchen kommen in Luft nur wenige Zentimeter weit.'],
  ['Im Magnetfeld wird diese Strahlung nicht abgelenkt.', 'γ', 'γ-Strahlung ist elektromagnetische Strahlung ohne elektrische Ladung.'],
  ['Im Magnetfeld wird diese Strahlung stark abgelenkt – zur anderen Seite als α-Strahlung.', 'β', 'β⁻-Teilchen sind leichte, negativ geladene Elektronen.'],
  ['Sie besteht aus Heliumkernen: je 2 Protonen und 2 Neutronen.', 'α', 'α-Teilchen sind doppelt positiv geladene Heliumkerne.'],
  ['Sie besteht aus sehr schnellen Elektronen, die im Atomkern entstehen.', 'β', 'Beim β⁻-Zerfall wandelt sich im Kern ein Neutron in ein Proton und ein Elektron um.'],
  ['Sie ist energiereiche elektromagnetische Strahlung – wie Licht, nur viel energiereicher.', 'γ', 'γ-Strahlung entsteht, wenn ein angeregter Atomkern Energie abgibt.'],
  ['Außerhalb des Körpers ist sie harmlos, eingeatmet (z. B. mit Radon) aber besonders gefährlich.', 'α', 'α-Strahlung dringt nicht durch die Haut, gibt aber im Gewebe ihre ganze Energie auf kurzer Strecke ab.']];

L.versuch({ id: 'radioaktivitaet', fach: 'physik', bereich: 'Kernphysik', icon: '☢️', titel: 'Radioaktivität: Strahlung messen und abschirmen', jg: '9–10',
  stichworte: 'Radioaktivität radioaktiv Strahlung ionisierende Strahlung Geiger-Müller-Zählrohr Zählrohr Geigerzähler Zählgerät Impulse Zählrate Nullrate Torzeit Präparat Alpha Beta Gamma α β γ Alphastrahlung Betastrahlung Gammastrahlung Reichweite Abschirmung Absorber Papier Aluminium Blei Magnetfeld Ablenkung Abstandsgesetz Halbwertszeit Zerfall Zerfallskurve Würfelmodell Münzmodell Protactinium C-14 Radiokarbonmethode Altersbestimmung Strahlenschutz Abstand Abschirmung Aufenthaltsdauer Sievert Dosis Medizin Szintigrafie Strahlentherapie Radon Kernphysik',
  kurz: 'Mit Geiger-Müller-Zählrohr und Zählgerät messen: Nullrate, α-, β- und γ-Präparate in verschiedenen Abständen und hinter Papier, Aluminium und Blei. Dazu die Ablenkung im Magnetfeld, die Zerfallskurve mit Würfel-, Münz- und Protactinium-Modell sowie Nutzen, Gefahren und Strahlenschutz.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ansicht = 'messen', zeit = 0, tipp = [];
    // --- Zustand Messplatz ---
    const mz = { p: '0', d: 5, a: 'keiner', tor: 10, laeuft: false, t: 0, N: 0, tempo: 1, ton: false, fertig: false };
    const prot = []; let nullRate = null;
    // --- Zustand Magnetfeld ---
    const mg = { praep: 'mix', feld: 1, bahnen: true, teile: [], treffer: [], spawn: 0, zaehl: { a: 0, b: 0, g: 0 }, feldBeta: 0 };
    // --- Zustand Zerfall ---
    const zf = { art: 'wuerfel', items: [], wurf: 0, serie: [], alte: [], anim: 0, auto: false, autoT: 0, modell: false, hilfe: false, kreuz: null, pa: { t: 0, laeuft: false, punkte: [], acc: 0 } };
    // --- Nutzen / Quiz ---
    let c14 = 5300; const quiz = { reihe: [], i: 0, richtig: 0, falsch: 0, antwort: null };

    // ---------- Klicken (WebAudio, leise) ----------
    let ac = null, klickBuf = null;
    const klick = (n, dauer) => { if (!mz.ton || !n) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      if (!klickBuf) { klickBuf = ac.createBuffer(1, Math.round(ac.sampleRate * .004), ac.sampleRate); const d = klickBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length / 5)); }
      const g = ac.createGain(); g.gain.value = .1; g.connect(ac.destination);
      for (let i = 0; i < Math.min(n, 25); i++) { const q = ac.createBufferSource(); q.buffer = klickBuf; q.connect(g); q.start(ac.currentTime + .02 + Math.random() * dauer); } } catch (e) {} };
    v.ende.push(() => { try { ac && ac.close(); } catch (e) {} });

    // ---------- Messung ----------
    const neuMessung = () => { mz.laeuft = false; mz.t = 0; mz.N = 0; mz.fertig = false; };
    const eintragen = () => { const r = mz.N / mz.tor; prot.push({ p: mz.p, d: mz.d, a: mz.a, t: mz.tor, N: mz.N, R: r }); if (mz.p === '0') nullRate = r; if (prot.length > 60) prot.shift(); v.aktualisiere(); };
    const start = () => { if (mz.fertig || mz.t >= mz.tor) neuMessung(); mz.laeuft = true; v.aktualisiere(); };
    const stopp = () => { mz.laeuft = false; };
    const einstellen = f => { const lief = mz.laeuft || mz.t > 0; f(); const A = ABS[mz.a]; mz.d = Math.max(mz.d, A.d + .6, 1); if (lief) { neuMessung(); L.toast('Einstellung geändert – die Messung beginnt von vorn.', 2200); } syncReg(); };
    const messeSofort = () => { neuMessung(); mz.N = poisson(rateGemessen(mz.p, mz.d, mz.a) * mz.tor); mz.t = mz.tor; mz.fertig = true; eintragen(); };
    const tick = dt => { if (!mz.laeuft) return; const st = Math.min(dt * mz.tempo, mz.tor - mz.t), n = poisson(rateGemessen(mz.p, mz.d, mz.a) * st); mz.N += n; mz.t += st;
      if (mz.tempo === 1) klick(n, dt); if (mz.t >= mz.tor - 1e-9) { mz.t = mz.tor; mz.laeuft = false; mz.fertig = true; eintragen(); } };

    // ---------- Ansicht 1: Messplatz ----------
    const lageMess = (W, Hh) => { const ty = Math.round(Hh * .84), s = Math.min(W * .95 / 61, ty / 20), x0 = W * .02, top = ty - 1.1 * s - 2.1 * s, yA = top - 6.6 * s, xW = x0 + 36 * s;
      return { ty, s, x0, x1: x0 + 45.6 * s, top, yA, xW, xS: xW - mz.d * s, xC: x0 + 47.2 * s, yC: ty - 9.2 * s, wC: 13.6 * s, hC: 9.2 * s }; };
    const zeichneMess = (W, Hh, k) => { const G = lageMess(W, Hh), { s, yA, xW, xS, top } = G, A = ABS[mz.a], P = PG();
      M.labor(c, W, Hh, G.ty / Hh, { raum: true });
      // Zählgerät steht hinter der Bank auf dem Tisch
      const Z = zaehlgeraet(c, G.xC, G.yC, G.wC, G.hC, s, k, { N: mz.N, t: mz.t, tor: mz.tor, an: true });
      bank(c, G.x0, G.x1, top, s, k, G.ty);
      // Halter (Stangen) zuerst, dann Geräte
      const tp = Math.max(2, A.d * s), xAbsR = xW - .35 * s, xAc = xAbsR - tp / 2;
      reiter(c, xS - 2.6 * s, top, s, yA); halterKlemme(c, xS - 2.6 * s, yA, s);
      absorberHalter(c, xAc, yA, s, top, tp);
      rohrHalter(c, xW + 4.6 * s, yA, s, top);
      if (mz.p !== '0') { praeparat(c, xS, yA, s, PRAEP[mz.p].art); halterKlemme(c, xS - 2.6 * s, yA, s); }
      absorberSeite(c, xAbsR, yA, s, mz.a);
      const ende = zaehlrohr(c, xW, yA, s); rohrHalter(c, xW + 4.6 * s, yA, s, top);
      P.kabel(c, ende[0], ende[1], Z.eingang[0], Z.eingang[1], '#20252c', { stecker: false, w1: Math.PI * .5, w2: Math.PI * .5, zug: 3.2 * s, dick: .45 * s, s: k });
      P.kugel(c, ende[0] + .1 * s, ende[1], .3 * s, '#e5e7eb', '#6b7280');
      // Abstandsmaß
      const ym = yA + 3.55 * s, xa = mz.p === '0' ? xS : xS, fM = M.hd('#334155', '#e2e8f0');
      c.strokeStyle = fM; c.fillStyle = fM; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xa, yA + .7 * s); c.lineTo(xa, ym + .5 * s); c.moveTo(xW, yA + 1.3 * s); c.lineTo(xW, ym + .5 * s); c.moveTo(xa + 2, ym); c.lineTo(xW - 2, ym); c.stroke();
      for (const [px, dr] of [[xa, 1], [xW, -1]]) { c.beginPath(); c.moveTo(px, ym); c.lineTo(px + dr * 7, ym - 4); c.lineTo(px + dr * 7, ym + 4); c.closePath(); c.fill(); }
      tipp.push({ id: 'abstand', ...M.schild(c, 'd = ' + zahl(mz.d, 1) + ' cm', Math.min(xW - 50 * k, (xa + xW) / 2), ym + 1.05 * s + 8 * k, { al: 'center', k, aktiv: true }) });
      // Beschriftungen
      const lb = (t, ax, ay, lx, ly, al = 'center') => M.beschriftung(c, t, ax, ay, lx, ly, { leicht: true, al, k });
      if (mz.p !== '0') lb('Präparat ' + PRAEP[mz.p].kurz, xS - 3 * s, yA - .45 * s, xS - 3.4 * s, yA - 3.6 * s);
      else lb('Präparathalter (leer)', xS - 2.6 * s, yA - 1.4 * s, xS - 2.6 * s, yA - 3.6 * s);
      lb(A.d ? 'Absorber: ' + A.kurz : 'Absorberhalter (leer)', xAc, A.d ? yA - 2.7 * s : yA + 2.4 * s, xAc - 2.4 * s, yA - 5.6 * s, 'right');
      lb('Geiger-Müller-Zählrohr', xW + 5.6 * s, yA - .95 * s, xW + 6.6 * s, yA - 3.6 * s);
      lb('Fenster', xW + .05 * s, yA - .6 * s, xW + 1.0 * s, yA - 5.6 * s, 'left');
      for (const kn of Z.knoepfe) tipp.push(kn);
      // Absorbersatz (Bildfeld oben links) – antippen wählt die Platte
      const ab = Object.keys(ABS), a = 50 * k, gap = 24 * k, bx = 14, by = 64 * k, bw = ab.length * (a + gap) + 14 * k, bh = a + 64 * k;
      M.bildfeld(c, bx, by, bw, bh, () => { c.fillStyle = M.hd('#e7ebef', '#202836'); c.fillRect(bx, by, bw, bh); }, {});
      M.text(c, 'Absorbersatz – Platte antippen', bx + 14 * k, by + 20 * k, { stufe: 'schild', k });
      ab.forEach((id, i) => { const px = bx + 14 * k + i * (a + gap), py = by + 30 * k; platteVorn(c, px, py, a, id); if (id === mz.a) M.markiere(c, px - 2, py - 2, a + 10 * k, a + 10 * k, { r: 6 });
        M.text(c, ABS[id].kurz, px + a / 2 + 4 * k, py + a + 24 * k, { stufe: 'achse', al: 'center', k, farbe: id === mz.a ? M.fach() : null }); tipp.push({ id: 'abs:' + id, x: px - 6, y: py - 6, w: a + gap, h: a + 34 * k }); });
      // Messprotokoll
      zeichneProtokoll(W, k, bx + bw + 16, G);
      const zr = mz.t > 0 ? zahl(mz.N / mz.t, 2) + ' Impulse/s' : '–';
      M.status(c, 'Präparat: ' + PRAEP[mz.p].name + ' · Absorber: ' + A.kurz + ' · Abstand ' + zahl(mz.d, 1) + ' cm', mz.laeuft ? 'Messung läuft … ' + zahl(mz.t, 1) + ' von ' + mz.tor + ' s' + (mz.tempo > 1 ? ' (Zeitraffer)' : '') : mz.fertig ? 'Messung fertig: ' + mz.N + ' Impulse in ' + mz.tor + ' s → ' + zr : 'Start drücken (am Zählgerät oder rechts). Die Strahlung selbst sieht man nicht.', { k }); };
    const zeichneProtokoll = (W, k, xMin, G) => { const w = Math.min(600 * k, W - xMin - 16), x = W - w - 16, y = 14, zeilen = prot.slice(-8);
      if (w < 300) return;
      const K = M.karte(c, x, y, w, 70 * k + Math.max(1, zeilen.length) * 21 * k + (nullRate != null ? 22 * k : 0), { titel: 'Messprotokoll', farbe: 'phy', k });
      const sp = [0, .25, .38, .55, .67, .82].map(f => K.ix + f * K.ib), kopf = ['Präparat', 'd in cm', 'Absorber', 't in s', 'Impulse', nullRate != null ? 'Rate − Null' : 'Zählrate in 1/s'];
      let yy = K.iy + 4 * k; kopf.forEach((t, i) => M.text(c, t, sp[i], yy, { stufe: 'achse', k })); yy += 6 * k; c.fillStyle = M.farbe('line'); c.fillRect(K.ix, yy, K.ib, 1); yy += 17 * k;
      if (!zeilen.length) M.text(c, 'Noch keine Messung.', K.ix, yy, { stufe: 'erklaerung', k });
      zeilen.forEach(r => { const z = [PRAEP[r.p].kurz, zahl(r.d, 1), ABS[r.a].kurz, String(r.t), String(r.N), nullRate != null ? zahl(r.R - nullRate, 2) + ' (' + zahl(r.R, 2) + ')' : zahl(r.R, 2)];
        z.forEach((t, i) => M.text(c, t, sp[i], yy, { stufe: 'text', k })); yy += 21 * k; });
      if (nullRate != null) M.text(c, 'Nullrate ' + zahl(nullRate, 2) + ' Impulse/s (letzte Messung ohne Präparat) · in Klammern: gemessen', K.ix, yy + 2 * k, { stufe: 'achse', k }); };

    // ---------- Ansicht 2: Magnetfeld ----------
    const lageMag = (W, Hh, k) => { const y0 = Hh * .5, fx0 = W * .3, fx1 = W * .54, fy0 = Hh * .17, fy1 = Hh * .86, sx = W * .8;
      return { y0, bx0: W * .05, bx1: W * .2, fx0, fx1, fy0, fy1, sx, sy0: Hh * .1, sy1: Hh * .94, fw: fx1 - fx0 }; };
    const MISCH = { mix: ['a', 'b', 'g'], a: ['a'], b: ['b'], g: ['g'] };
    const TFARBE = () => ({ a: M.hd('#dc2626', '#f87171'), b: M.hd('#2563eb', '#60a5fa'), g: M.hd('#a16207', '#facc15') });
    const magSchritt = (dt, W, Hh, k) => { const Q = lageMag(W, Hh, k); mg.spawn += dt * 14;
      while (mg.spawn >= 1) { mg.spawn--; const arten = MISCH[mg.praep], typ = arten[Math.floor(Math.random() * arten.length)];
        const vv = { a: 230, b: 430, g: 560 }[typ] * k, r = typ === 'a' ? Q.fw * 7 : Q.fw * (1.0 + Math.random() * 2.2);
        mg.teile.push({ x: Q.bx1, y: Q.y0 + gauss() * 1.5 * k, vx: vv, vy: gauss() * vv * .006, typ, r, spur: [[Q.bx1, Q.y0]] }); }
      const n = 4, d = dt / n;
      for (let st = 0; st < n; st++) for (const t of mg.teile) { const im = t.x >= Q.fx0 && t.x <= Q.fx1 && t.y >= Q.fy0 && t.y <= Q.fy1;
        if (im && mg.feld && t.typ !== 'g') { const sp = Math.hypot(t.vx, t.vy), th = (t.typ === 'a' ? -1 : 1) * mg.feld * sp / t.r * d, cs = Math.cos(th), sn = Math.sin(th); [t.vx, t.vy] = [t.vx * cs - t.vy * sn, t.vx * sn + t.vy * cs]; }
        t.x += t.vx * d; t.y += t.vy * d;
        const last = t.spur[t.spur.length - 1]; if (Math.hypot(t.x - last[0], t.y - last[1]) > 6) t.spur.push([t.x, t.y]);
        if (t.x >= Q.sx) { if (t.y > Q.sy0 && t.y < Q.sy1) { mg.treffer.push({ y: (t.y - Q.sy0) / (Q.sy1 - Q.sy0), typ: t.typ, t: 0 }); mg.zaehl[t.typ]++; if (t.typ === 'b' && mg.feld) mg.feldBeta++; } t.weg = true; }
        if (t.y < 0 || t.y > Hh || t.x < 0 || t.vx < 0 && t.x < Q.fx0) t.weg = true; }
      mg.teile = mg.teile.filter(t => !t.weg);
      for (const q of mg.treffer) q.t += dt; if (mg.treffer.length > 900) mg.treffer.splice(0, mg.treffer.length - 900); };
    const zeichneMag = (W, Hh, k) => { const Q = lageMag(W, Hh, k), F = TFARBE(), dk = L.dunkel();
      M.schemaFlaeche(c, W, Hh, { ton: 'phy' });
      // Magnetfeld (Polschuh unter der Bildebene)
      c.save(); L.rr(c, Q.fx0, Q.fy0, Q.fw, Q.fy1 - Q.fy0, 14); const g = c.createLinearGradient(Q.fx0, Q.fy0, Q.fx1, Q.fy1); g.addColorStop(0, dk ? 'rgba(148,163,184,.16)' : 'rgba(100,116,139,.16)'); g.addColorStop(1, dk ? 'rgba(148,163,184,.07)' : 'rgba(100,116,139,.08)'); c.fillStyle = mg.feld ? g : 'rgba(0,0,0,0)'; c.fill();
      c.strokeStyle = M.farbe('muted'); c.setLineDash([7, 5]); c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); c.restore();
      if (mg.feld) { c.strokeStyle = M.alpha(M.farbe('muted'), .75); c.fillStyle = c.strokeStyle; c.lineWidth = 1.6; const st = 38 * k;
        for (let x = Q.fx0 + st / 2; x < Q.fx1; x += st) for (let y = Q.fy0 + st / 2; y < Q.fy1; y += st) { if (Math.abs(y - Q.y0) < 10 * k) continue;
          if (mg.feld > 0) { const e = 5 * k; c.beginPath(); c.moveTo(x - e, y - e); c.lineTo(x + e, y + e); c.moveTo(x + e, y - e); c.lineTo(x - e, y + e); c.stroke(); }
          else { c.beginPath(); c.arc(x, y, 6 * k, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, 1.8 * k, 0, TAU); c.fill(); } } }
      M.schild(c, mg.feld ? (mg.feld > 0 ? 'Magnetfeld zeigt in die Bildebene hinein (×)' : 'Magnetfeld zeigt aus der Bildebene heraus (⊙)') : 'Magnet ausgeschaltet', (Q.fx0 + Q.fx1) / 2, Q.fy0 - 16 * k, { al: 'center', k });
      // Bleiblock im Schnitt mit Bohrung
      const by0 = Q.y0 - Hh * .14, by1 = Q.y0 + Hh * .14, P = PG();
      c.save(); c.fillStyle = P.verlauf(c, 0, by0, 0, by1, ['#6b7380', '#4b525d', '#353b44']); L.rr(c, Q.bx0, by0, Q.bx1 - Q.bx0, by1 - by0, 6); c.fill(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; for (let i = -40; i < 60; i++) { const x = Q.bx0 + i * 9 * k; c.beginPath(); c.moveTo(x, by1); c.lineTo(x + (by1 - by0), by0); c.stroke(); } c.restore();
      c.fillStyle = dk ? '#0f141b' : '#1e2530'; c.fillRect(Q.bx0 + (Q.bx1 - Q.bx0) * .45, Q.y0 - 6 * k, (Q.bx1 - Q.bx0) * .55 + 1, 12 * k);
      zylQuer(c, Q.bx0 + (Q.bx1 - Q.bx0) * .32, Q.y0 - 8 * k, (Q.bx1 - Q.bx0) * .14, 16 * k, P.STAHL); c.fillStyle = '#c9a227'; c.fillRect(Q.bx0 + (Q.bx1 - Q.bx0) * .46 - 2, Q.y0 - 4 * k, 2, 8 * k);
      c.strokeStyle = 'rgba(0,0,0,.5)'; L.rr(c, Q.bx0, by0, Q.bx1 - Q.bx0, by1 - by0, 6); c.stroke();
      M.beschriftung(c, 'Bleiblock (Schnitt)', Q.bx0 + 20 * k, by0 + 14 * k, (Q.bx0 + Q.bx1) / 2, by0 - 22 * k, { al: 'center', k });
      M.beschriftung(c, { mix: 'Mischpräparat (Ra-226)', a: 'α-Präparat (Am-241)', b: 'β-Präparat (Sr-90)', g: 'γ-Präparat (Co-60)' }[mg.praep], Q.bx0 + (Q.bx1 - Q.bx0) * .39, Q.y0 + 8 * k, (Q.bx0 + Q.bx1) / 2, by1 + 24 * k, { al: 'center', k });
      // Bahnen und Teilchen (Modell)
      if (mg.bahnen) for (const t of mg.teile) { c.strokeStyle = M.alpha(F[t.typ], .38); c.lineWidth = 1.4; c.beginPath(); t.spur.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.lineTo(t.x, t.y); c.stroke(); }
      for (const t of mg.teile) { const f = F[t.typ]; M.leuchten(c, t.x, t.y, (t.typ === 'a' ? 10 : 7) * k, M.rgb(f), .7); c.fillStyle = f; c.beginPath(); c.arc(t.x, t.y, (t.typ === 'a' ? 3.6 : 2.4) * k, 0, TAU); c.fill(); }
      // Leuchtschirm mit Treffern und Häufigkeit
      const sh = Q.sy1 - Q.sy0; c.fillStyle = P.verlauf(c, Q.sx - 5 * k, 0, Q.sx + 9 * k, 0, ['#2b3a33', '#1b2621', '#111814']); L.rr(c, Q.sx - 4 * k, Q.sy0, 12 * k, sh, 3); c.fill();
      for (const q of mg.treffer) { const a = Math.max(0, 1 - q.t / 5); if (a <= 0) continue; M.leuchten(c, Q.sx + 2 * k, Q.sy0 + q.y * sh, 7 * k, [134, 239, 172], .8 * a); }
      const bins = new Array(40).fill(0); for (const q of mg.treffer) bins[Math.min(39, Math.floor(q.y * 40))]++; const mx = Math.max(8, ...bins), bl = W - Q.sx - 30 * k;
      bins.forEach((n, i) => { if (!n) return; c.fillStyle = M.alpha(M.fach(), .75); c.fillRect(Q.sx + 12 * k, Q.sy0 + i * sh / 40 + 1, n / mx * bl, sh / 40 - 2); });
      M.beschriftung(c, 'Leuchtschirm', Q.sx + 2 * k, Q.sy0 + 12 * k, Q.sx - 14 * k, Q.sy0 + 4 * k, { al: 'right', k });
      M.text(c, 'Häufigkeit der Treffer →', Q.sx + 14 * k, Q.sy0 - 8 * k, { stufe: 'achse', k });
      // Legende / Seitenansicht des Magneten
      const K = M.karte(c, 14, Hh - 158 * k, Math.min(330 * k, Q.fx0 - 30), 144 * k, { titel: 'Seitenansicht des Magneten', k }); const mx0 = K.ix + 6 * k, my = K.iy + 4 * k, mw = Math.min(150 * k, K.ib * .55);
      rrF(c, mx0, my, mw, 22 * k, 3, mg.feld < 0 ? '#15803d' : '#b91c1c'); rrF(c, mx0, my + 62 * k, mw, 22 * k, 3, mg.feld < 0 ? '#b91c1c' : '#15803d'); c.fillStyle = '#fff'; c.font = M.font(13 * k, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(mg.feld < 0 ? 'S' : 'N', mx0 + mw / 2, my + 11 * k); c.fillText(mg.feld < 0 ? 'N' : 'S', mx0 + mw / 2, my + 73 * k); c.textBaseline = 'alphabetic';
      if (mg.feld) { c.strokeStyle = M.farbe('muted'); c.lineWidth = 1.2; for (let i = 1; i < 5; i++) { const x = mx0 + i * mw / 5; c.beginPath(); c.moveTo(x, my + 24 * k); c.lineTo(x, my + 58 * k); c.stroke(); c.beginPath(); c.moveTo(x, my + (mg.feld > 0 ? 58 : 26) * k); c.lineTo(x - 3 * k, my + (mg.feld > 0 ? 52 : 32) * k); c.lineTo(x + 3 * k, my + (mg.feld > 0 ? 52 : 32) * k); c.closePath(); c.fillStyle = c.strokeStyle; c.fill(); } }
      c.fillStyle = M.fach(); c.beginPath(); c.arc(mx0 + mw / 2, my + 42 * k, 4 * k, 0, TAU); c.fill();
      c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'left'; M.umbruch(c, 'Der Strahl läuft zwischen den Polen auf dich zu.', mx0 + mw + 12 * k, my + 14 * k, K.ib - mw - 18 * k, 17 * k);
      M.status(c, 'Treffer auf dem Schirm: ' + (mg.zaehl.a + mg.zaehl.b + mg.zaehl.g) + (mg.bahnen ? ' · Farben: α rot, β blau, γ gelb' : ''), 'Modell im Vakuum: Bahnen sichtbar gemacht. Die Ablenkung von α ist stark übertrieben (in Wirklichkeit etwa 70-mal schwächer als bei β).', { k }); };

    // ---------- Ansicht 3: Zerfall und Halbwertszeit ----------
    const N0 = { wuerfel: 120, muenzen: 100 };
    const zfNeu = (alteBehalten = true) => { if (alteBehalten && zf.serie.length > 1 && zf.art !== 'pa') { zf.alte.push(zf.serie.slice()); if (zf.alte.length > 4) zf.alte.shift(); }
      const r = zufall(99 + zf.alte.length * 7), n = N0[zf.art] || 0; zf.items = []; for (let i = 0; i < n; i++) zf.items.push({ w: 1 + Math.floor(Math.random() * 6), z: Math.random() < .5, rot: (r() - .5) * .5, weg: false, f: 1, mark: 0 });
      zf.wurf = 0; zf.serie = [n]; zf.anim = 0; zf.auto = false; zf.kreuz = null; };
    const rest = () => zf.items.filter(i => !i.weg).length;
    const werfen = () => { if (zf.anim > 0 || !rest()) return; zf.anim = .5; for (const i of zf.items) if (!i.weg) { i.w = 1 + Math.floor(Math.random() * 6); i.z = Math.random() < .5; } };
    const wurfEnde = () => { for (const i of zf.items) if (!i.weg && (zf.art === 'wuerfel' ? i.w === 6 : i.z)) { i.weg = true; i.mark = 1; } zf.wurf++; zf.serie.push(rest()); v.aktualisiere(); };
    const paRate = t => 25 * Math.pow(2, -t / 70) + NULLRATE;
    const paSchritt = dt => { const p = zf.pa; if (!p.laeuft) return; let st = dt * 10;
      while (st > 0 && p.t < 360) { const bis = (Math.floor(p.t / 10 + 1e-9) + 1) * 10, s2 = Math.min(st, bis - p.t); p.acc += poisson(paRate(p.t + s2 / 2) * s2); p.t += s2; st -= s2;
        if (p.t >= bis - 1e-9) { p.punkte.push([bis - 5, p.acc]); p.acc = 0; } }
      if (p.t >= 360) { p.laeuft = false; v.aktualisiere(); } };
    const wuerfelBild = (x, y, a, w, rot, alpha, mark) => { c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot);
      c.fillStyle = 'rgba(0,0,0,.4)'; L.rr(c, -a / 2 + a * .07, -a / 2 + a * .1, a, a, a * .2); c.fill();
      const g = c.createLinearGradient(-a / 2, -a / 2, a / 2, a / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#eceef1'); g.addColorStop(1, '#bfc5cc'); c.fillStyle = g; L.rr(c, -a / 2, -a / 2, a, a, a * .2); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; L.rr(c, -a / 2 + a * .1, -a / 2 + a * .06, a * .5, a * .08, a * .04); c.fill();
      const E = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }, r = a * .09, o = a * .26;
      for (const [px, py] of E[w]) { const gg = c.createRadialGradient(px * o - r * .3, py * o - r * .3, 0, px * o, py * o, r); gg.addColorStop(0, '#545c68'); gg.addColorStop(1, '#07090c'); c.fillStyle = gg; c.beginPath(); c.arc(px * o, py * o, r, 0, TAU); c.fill(); }
      if (mark > 0) { c.globalAlpha = alpha * mark + (1 - alpha) * 0; c.strokeStyle = '#dc2626'; c.lineWidth = 3; L.rr(c, -a / 2 - 3, -a / 2 - 3, a + 6, a + 6, a * .24); c.stroke(); }
      c.restore(); };
    const muenzBild = (x, y, r, zahlSeite, rot, alpha, mark) => { c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot);
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(r * .1, r * .14, r, 0, TAU); c.fill();
      const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#fbe7a6'); g.addColorStop(.6, '#d2a94a'); g.addColorStop(1, '#8a6a1e'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(90,64,14,.75)'; c.lineWidth = Math.max(1, r * .08); c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.stroke();
      if (zahlSeite) { c.font = M.font(r * .95, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,240,200,.7)'; c.fillText('10', -r * .03, -r * .02); c.fillStyle = 'rgba(92,64,12,.85)'; c.fillText('10', r * .02, r * .03); c.textBaseline = 'alphabetic'; }
      else { c.strokeStyle = 'rgba(92,64,12,.85)'; c.lineWidth = Math.max(1, r * .07); c.beginPath(); c.moveTo(-r * .1, r * .55); c.quadraticCurveTo(0, 0, r * .12, -r * .55); c.stroke();
        for (const [dx, dy, a] of [[-.2, .15, -.9], [.25, -.1, .8], [-.15, -.3, -.7]]) { c.beginPath(); c.ellipse(dx * r, dy * r, r * .2, r * .09, a, 0, TAU); c.stroke(); } }
      if (mark > 0) { c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r + 4, 0, TAU); c.stroke(); }
      c.restore(); };
    const lageZf = (W, Hh, k) => { const top = 64 * k, bw = Math.max(360, W * .47); return { bx: 14, by: top, bw, bh: Hh - top - 14, dx: 14 + bw + 16, dy: top, dw: W - bw - 46, dh: Hh - top - 14 }; };
    const zeichneZf = (W, Hh, k, dt) => { const Q = lageZf(W, Hh, k); M.schemaFlaeche(c, W, Hh, { ton: 'phy' });
      if (zf.art !== 'pa') { M.bildfeld(c, Q.bx, Q.by, Q.bw, Q.bh, () => { const g = c.createRadialGradient(Q.bx + Q.bw * .4, Q.by + Q.bh * .35, 10, Q.bx + Q.bw / 2, Q.by + Q.bh / 2, Q.bw * .8); g.addColorStop(0, '#2f6a4f'); g.addColorStop(1, '#173a2a'); c.fillStyle = g; c.fillRect(Q.bx, Q.by, Q.bw, Q.bh);
          const r = zufall(5); c.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 500; i++) c.fillRect(Q.bx + r() * Q.bw, Q.by + r() * Q.bh, 1.5, 1.5);
          const n = zf.items.length, sp = zf.art === 'wuerfel' ? 12 : 10, zl = Math.ceil(n / sp), cell = Math.min((Q.bw - 30) / sp, (Q.bh - 70 * k) / zl), ox = Q.bx + (Q.bw - cell * sp) / 2 + cell / 2, oy = Q.by + 46 * k + cell / 2;
          const wackel = zf.anim > 0 ? zf.anim : 0;
          zf.items.forEach((it, i) => { if (it.weg && it.f <= 0) return; const x = ox + (i % sp) * cell + (wackel ? gauss() * 2.5 : 0), y = oy + Math.floor(i / sp) * cell + (wackel ? gauss() * 2.5 : 0), rot = it.rot + (wackel ? gauss() * .3 : 0);
            const w = wackel ? 1 + Math.floor(Math.random() * 6) : it.w, zs = wackel ? Math.random() < .5 : it.z;
            if (zf.art === 'wuerfel') wuerfelBild(x, y, cell * .72, w, rot, it.weg ? it.f : 1, it.weg ? it.mark : 0); else muenzBild(x, y, cell * .4, zs, rot * .3, it.weg ? it.f : 1, it.weg ? it.mark : 0); }); }, {});
        M.schild(c, zf.art === 'wuerfel' ? 'Würfel mit einer Sechs zerfallen und werden entfernt' : 'Münzen mit „Zahl“ oben zerfallen und werden entfernt', Q.bx + 12, Q.by + 22 * k, { k, klemmen: false });
        M.text(c, 'Wurf ' + zf.wurf + ' · noch ' + rest() + ' von ' + (N0[zf.art]), Q.bx + Q.bw - 14, Q.by + Q.bh - 14, { stufe: 'status', al: 'right', farbe: '#f1f5f9', k }); }
      else zeichnePaBild(Q, k);
      zeichneDiagramm(Q.dx, Q.dy, Q.dw, Q.dh, k);
      M.status(c, zf.art === 'pa' ? 'Protactinium-234m: Impulse je 10 s (Zeitraffer 10-fach) · t = ' + Math.round(zf.pa.t) + ' s' : (zf.art === 'wuerfel' ? 'Würfelmodell' : 'Münzmodell') + ': ' + zf.wurf + ' Würfe, noch ' + rest() + ' „Kerne“',
        zf.art === 'pa' ? 'Im Diagramm antippen, um Werte abzulesen. Ohne Präparat misst man die Nullrate (≈ 3 Impulse je 10 s).' : 'Jeder „Kern“ zerfällt zufällig. Im Diagramm antippen, um Werte abzulesen.', { k }); };
    const zeichnePaBild = (Q, k) => { M.bildfeld(c, Q.bx, Q.by, Q.bw, Q.bh, () => { c.translate(Q.bx, Q.by); M.labor(c, Q.bw, Q.bh, .82, { raum: true });
      const ty = Q.bh * .82, s = Math.min(Q.bw / 34, Q.bh / 26), st = s * .8, fx = Q.bw * .52, P = PG();
      // Zählgerät links hinten auf dem Tisch
      const zw = Math.min(Q.bw * .4, 250 * k), zh = zw * .66, Z = zaehlgeraet(c, 14, ty - zh, zw, zh, s, k * .9, (zf.pa.laeuft || !zf.pa.punkte.length ? { N: zf.pa.acc, t: zf.pa.t % 10, tor: 10, an: true } : { N: zf.pa.punkte[zf.pa.punkte.length - 1][1], t: 10, tor: 10, an: true }));
      // Schüttelflasche (Polyethylen) mit zwei Phasen: unten wässrige Uranylsalz-Lösung, oben organische Phase mit dem ausgeschüttelten Pa-234m
      const fw = 6.4 * s, fh = 11 * s, fy = ty - fh, yA = fy + fh * .4, xW = fx + fw / 2 + .5 * s, xs = xW + 5 * st;
      P.kabel(c, xW + 10.3 * st, yA, Z.eingang[0], Z.eingang[1], '#20252c', { stecker: false, w1: Math.PI * .5, w2: Math.PI * .5, zug: 3 * s, hang: 1.5 * s, dick: .4 * s, s: k });
      M.stativ(c, xs, ty, ty - yA + 3 * st, yA, xs);
      const flasche = () => { c.beginPath(); c.moveTo(fx - fw / 2, ty); c.lineTo(fx - fw / 2, fy + 1.6 * s); c.quadraticCurveTo(fx - fw / 2, fy, fx - 1.3 * s, fy - .1 * s); c.lineTo(fx + 1.3 * s, fy - .1 * s); c.quadraticCurveTo(fx + fw / 2, fy, fx + fw / 2, fy + 1.6 * s); c.lineTo(fx + fw / 2, ty); c.closePath(); };
      M.schatten(c, fx, ty, fw * 1.3, 5, .3); flasche(); c.fillStyle = 'rgba(236,240,244,.55)'; c.fill();
      c.save(); flasche(); c.clip(); c.fillStyle = 'rgba(176,198,214,.6)'; c.fillRect(fx - fw / 2, fy + fh * .55, fw, fh); c.fillStyle = 'rgba(226,190,70,.7)'; c.fillRect(fx - fw / 2, fy + fh * .24, fw, fh * .31);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(fx - fw / 2, fy + fh * .55 - 1, fw, 2); c.restore();
      c.fillStyle = 'rgba(205,215,225,.95)'; c.fillRect(fx - 1.3 * s, fy - 1.3 * s, 2.6 * s, 1.3 * s); c.fillStyle = P.verlauf(c, fx - 1.6 * s, 0, fx + 1.6 * s, 0, ['#3b82c4', '#1f6fb2', '#164f80']); L.rr(c, fx - 1.6 * s, fy - 2.9 * s, 3.2 * s, 1.7 * s, .3 * s); c.fill();
      flasche(); c.strokeStyle = 'rgba(80,90,100,.6)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(fx - fw / 2 + 4, fy + 1.4 * s, 3, fh - 2 * s);
      zaehlrohr(c, xW, yA, st);
      M.beschriftung(c, 'obere Phase mit Pa-234m', fx, fy + fh * .35, fx, fy - 4.8 * s, { leicht: true, al: 'center', k });
      M.beschriftung(c, 'Zählrohr', xW + 6 * st, yA - st, xW + 7 * st, yA - 5.5 * s, { leicht: true, al: 'center', k }); }, {}); };
    const zeichneDiagramm = (x, y, w, hh, k) => { const pa = zf.art === 'pa', K = M.karte(c, x, y, w, hh, { titel: pa ? 'Impulse je 10 s' : 'Anzahl der unzerfallenen „Kerne“', farbe: 'phy', k });
      const n0 = pa ? 260 : N0[zf.art], xmax = pa ? 360 : Math.max(20, Math.ceil((zf.wurf + 2) / 5) * 5), px0 = K.ix + 42 * k, py1 = y + hh - 52 * k, py0 = K.iy + 8 * k, px1 = x + w - 22 * k;
      const X = t => px0 + t / xmax * (px1 - px0), Y = n => py1 - n / n0 * (py1 - py0); zf.dia = { X, Y, px0, px1, py0, py1, xmax, n0 };
      c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.fillStyle = M.farbe('muted');
      const xs = pa ? 60 : 5, ys = pa ? 50 : (n0 > 100 ? 20 : 10);
      for (let t = 0; t <= xmax + 1e-9; t += xs) { c.beginPath(); c.moveTo(X(t) + .5, py0); c.lineTo(X(t) + .5, py1); c.stroke(); M.text(c, String(t), X(t), py1 + 18 * k, { stufe: 'achse', al: 'center', k }); }
      for (let n = 0; n <= n0; n += ys) { c.beginPath(); c.moveTo(px0, Y(n) + .5); c.lineTo(px1, Y(n) + .5); c.stroke(); M.text(c, String(n), px0 - 6 * k, Y(n) + 4 * k, { stufe: 'achse', al: 'right', k }); }
      c.strokeStyle = M.farbe('muted'); c.lineWidth = 1.5; c.beginPath(); c.moveTo(px0, py0); c.lineTo(px0, py1); c.lineTo(px1, py1); c.stroke();
      M.text(c, pa ? 'Zeit t in s' : 'Zahl der Würfe', (px0 + px1) / 2, py1 + 38 * k, { stufe: 'achse', al: 'center', k });
      c.save(); c.beginPath(); c.rect(px0, py0 - 4, px1 - px0 + 4, py1 - py0 + 8); c.clip();
      if (zf.modell) { c.strokeStyle = M.alpha(M.farbe('muted'), .9); c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath();
        for (let i = 0; i <= 200; i++) { const t = i / 200 * xmax, n = pa ? paRate(t) * 10 : n0 * Math.pow(zf.art === 'wuerfel' ? 5 / 6 : .5, t); i ? c.lineTo(X(t), Y(n)) : c.moveTo(X(t), Y(n)); } c.stroke(); c.setLineDash([]); }
      if (zf.hilfe) { const y0 = pa ? (zf.pa.punkte[0] ? zf.pa.punkte[0][1] : 250) : n0; c.strokeStyle = M.hd('#b45309', '#fbbf24'); c.setLineDash([4, 4]); c.lineWidth = 1.5;
        [[.5, '½'], [.25, '¼'], [.125, '⅛']].forEach(([f, t]) => { c.beginPath(); c.moveTo(px0, Y(y0 * f)); c.lineTo(px1, Y(y0 * f)); c.stroke(); M.text(c, t + ' des Anfangswerts', px1 - 4, Y(y0 * f) - 5 * k, { stufe: 'achse', al: 'right', k, farbe: M.hd('#b45309', '#fbbf24') }); }); c.setLineDash([]); }
      const punkte = (S, f, r, linie) => { if (linie) { c.strokeStyle = f; c.lineWidth = 1.5; c.beginPath(); S.forEach((n, i) => (i ? c.lineTo(X(i), Y(n)) : c.moveTo(X(i), Y(n)))); c.stroke(); } c.fillStyle = f; S.forEach((n, i) => { c.beginPath(); c.arc(X(i), Y(n), r, 0, TAU); c.fill(); }); };
      if (!pa) { zf.alte.forEach(S => punkte(S, M.alpha(M.farbe('muted'), .55), 3 * k, true)); punkte(zf.serie, M.fach(), 5 * k, true); }
      else { c.fillStyle = M.fach(); for (const [t, n] of zf.pa.punkte) { c.beginPath(); c.arc(X(t), Y(n), 4.5 * k, 0, TAU); c.fill(); } }
      if (zf.kreuz) { const [kx, ky] = zf.kreuz, f = M.hd('#7c3aed', '#c4b5fd'); c.strokeStyle = f; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(X(kx), py1); c.lineTo(X(kx), Y(ky)); c.lineTo(px0, Y(ky)); c.stroke(); c.setLineDash([]); }
      c.restore();
      if (zf.kreuz) { const [kx, ky] = zf.kreuz; M.schild(c, (pa ? 't = ' + Math.round(kx) + ' s' : zahl(kx, 1) + ' Würfe') + ' · ' + Math.round(ky), X(kx) + 10, Y(ky) - 16 * k, { k, farbe: M.hd('#7c3aed', '#c4b5fd') }); }
      if (!pa && zf.alte.length) M.text(c, 'grau: frühere Durchgänge', px1, py0 - 2 * k, { stufe: 'achse', al: 'right', k }); };

    // ---------- Ansicht 4: Nutzen, Gefahren, Strahlenschutz ----------
    const DOSIS = [['Röntgenbild Zahn', .01, 'med'], ['Röntgenbild Brustkorb', .02, 'med'], ['Flug Frankfurt–New York und zurück', .1, 'nat'], ['Grenzwert Bevölkerung (zusätzlich/Jahr)', 1, 'gw'],
      ['natürliche Strahlung pro Jahr', 2.1, 'nat'], ['CT des Bauchraums', 10, 'med'], ['Grenzwert beruflich (pro Jahr)', 20, 'gw']];

    const zeichneNutzen = (W, Hh, k) => { M.schemaFlaeche(c, W, Hh, { ton: 'phy' }); const top = 58 * k, g = 14, cw = (W - 3 * g) / 2, ch = (Hh - top - 2 * g) / 2;
      // A: Dosis-Vergleich (logarithmische Skala)
      { const K = M.karte(c, g, top, cw, ch, { titel: 'Strahlenbelastung im Vergleich (Richtwerte in Millisievert)', farbe: 'phy', k }); const lx = K.ix, lw = Math.min(K.ib * .5, 290 * k), bx0 = lx + lw + 8 * k, bx1 = K.ix + K.ib - 64 * k, rowH = Math.min(34 * k, (K.y + K.h - K.iy - 34 * k) / DOSIS.length);
        const X = d => bx0 + (Math.log10(d) + 2.3) / (Math.log10(30) + 2.3) * (bx1 - bx0);
        DOSIS.forEach(([t, d, art], i) => { const y = K.iy + 4 * k + i * rowH; c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('text'); c.textAlign = 'left'; const zl = M.zeilen(c, t, lw); c.fillText(zl.join(' '), lx, y + rowH / 2 + 2 * k);
          const f = art === 'gw' ? M.farbe('warn') : art === 'med' ? M.fach('phy') : M.hd('#15803d', '#4ade80'); if (art === 'gw') { c.strokeStyle = f; c.lineWidth = 2; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(X(d), y); c.lineTo(X(d), y + rowH - 6 * k); c.stroke(); c.setLineDash([]); }
          else { c.fillStyle = M.alpha(f, .85); L.rr(c, bx0, y + 3 * k, Math.max(4, X(d) - bx0), rowH - 10 * k, 4); c.fill(); }
          M.text(c, zahl(d, d < .1 ? 2 : d < 1 ? 1 : d < 5 ? 1 : 0) + ' mSv', X(d) + 6 * k, y + rowH / 2 + 2 * k, { stufe: 'achse', k, farbe: 'text' }); });
        const ay = K.iy + 6 * k + DOSIS.length * rowH; c.strokeStyle = M.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(bx0, ay); c.lineTo(bx1, ay); c.stroke();
        [.01, .1, 1, 10].forEach(d => { c.beginPath(); c.moveTo(X(d), ay); c.lineTo(X(d), ay + 5); c.stroke(); M.text(c, zahl(d, d < .1 ? 2 : d < 1 ? 1 : 0), X(d), ay + 18 * k, { stufe: 'achse', al: 'center', k }); });
        M.text(c, 'Skala: jeder Teilstrich zehnmal mehr · grün natürlich, blau Medizin, rot gestrichelt Grenzwert', lx, ay + 34 * k, { stufe: 'achse', k }); }
      // B: Strahlenschutz – drei A
      { const x = 2 * g + cw, K = M.karte(c, x, top, cw, ch, { titel: 'Strahlenschutz: die drei A', farbe: 'warn', k }); warnzeichen(c, x + cw - 40 * k, top + 34 * k, 46 * k);
        const sw = K.ib / 3, by = K.iy + 10 * k, bh = Math.max(60, K.y + K.h - by - 96 * k), P = PG();
        [['Abstand', 'Präparate nur mit Zange oder Halter anfassen, nicht nahe an den Körper bringen.'], ['Abschirmung', 'Zwischen Präparat und Körper Material bringen – für γ dicke Bleiziegel.'], ['Aufenthaltsdauer', 'So kurz wie nötig in der Nähe bleiben. Präparat danach sofort zurück in den Behälter.']].forEach(([t, txt], i) => {
          const cx = K.ix + sw * i + sw / 2, cy = by + bh * .5, a = Math.min(sw * .8, bh) * .5; c.save();
          if (i === 0) { /* Greifzange (Federzange): hinten verbunden, vorn greift sie den Präparatstift */ const tip = [cx + a * .45, cy], hin = [cx - a * 1.0, cy + a * .32];
            for (const sg of [-1, 1]) { const mxp = (tip[0] + hin[0]) / 2, myp = (tip[1] + hin[1]) / 2 + sg * a * .1; c.strokeStyle = '#4b5563'; c.lineWidth = Math.max(3, a * .085); c.lineCap = 'round'; c.beginPath(); c.moveTo(hin[0], hin[1]); c.quadraticCurveTo(mxp, myp, tip[0], tip[1] + sg * a * .03); c.stroke();
              c.strokeStyle = '#c3c9d0'; c.lineWidth = Math.max(1.5, a * .04); c.beginPath(); c.moveTo(hin[0], hin[1] - 1); c.quadraticCurveTo(mxp, myp - 1, tip[0], tip[1] + sg * a * .03 - 1); c.stroke();
              c.strokeStyle = '#1f2937'; c.lineWidth = Math.max(4, a * .13); c.beginPath(); c.moveTo(hin[0] + a * .12, hin[1] - a * .03 + sg * a * .03); c.lineTo(hin[0] + a * .55, hin[1] - a * .1 + sg * a * .06); c.stroke(); }
            praeparat(c, cx + a * 1.05, cy, a * .13, 'γ');
            const ay2 = cy + a * .75; c.strokeStyle = M.farbe('muted'); c.fillStyle = c.strokeStyle; c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx - a, ay2); c.lineTo(cx + a * 1.05, ay2); c.stroke(); for (const [px, dr] of [[cx - a, 1], [cx + a * 1.05, -1]]) { c.beginPath(); c.moveTo(px, ay2); c.lineTo(px + dr * 7, ay2 - 4); c.lineTo(px + dr * 7, ay2 + 4); c.closePath(); c.fill(); } }
          if (i === 1) { /* Wand aus Bleiziegeln im Verband, Strahlung davor stark, dahinter schwach */ const wx = cx - a * .05, ww = a * .42, rh = a * .34, ry = cy + a * .7;
            for (let r = 0; r < 5; r++) { const yy = ry - (r + 1) * rh; c.fillStyle = P.verlauf(c, 0, yy, 0, yy + rh, ['#858d98', '#5c646f', '#40464f']); c.fillRect(wx, yy, ww, rh); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.strokeRect(wx + .5, yy + .5, ww - 1, rh - 1);
              const fx2 = wx + ww * (r % 2 ? .35 : .65); c.beginPath(); c.moveTo(fx2, yy); c.lineTo(fx2, yy + rh); c.stroke(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(wx + 1, yy + 1, ww - 2, 1.5); }
            praeparat(c, cx - a * .55, cy, a * .12, 'γ'); const gf = M.hd('#a16207', '#facc15'); c.strokeStyle = gf; c.lineWidth = 2;
            for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(cx - a * .5, cy); c.lineTo(wx - 2, cy + j * a * .3); c.stroke(); }
            c.strokeStyle = M.alpha(gf, .45); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(wx + ww + 3, cy); c.lineTo(wx + ww + a * .45, cy); c.stroke(); c.setLineDash([]); }
          if (i === 2) { const r = a * .55; c.fillStyle = P.verlauf(c, 0, cy - r, 0, cy + r, ['#e5e7eb', '#9ca3af', '#4b5563']); c.beginPath(); c.arc(cx, cy + a * .1, r, 0, TAU); c.fill(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(cx, cy + a * .1, r * .82, 0, TAU); c.fill();
            c.fillStyle = '#6b7280'; c.fillRect(cx - r * .12, cy + a * .1 - r * 1.25, r * .24, r * .25); c.fillRect(cx - r * .25, cy + a * .1 - r * 1.38, r * .5, r * .14);
            c.strokeStyle = '#111827'; c.lineWidth = 1; for (let j = 0; j < 12; j++) { const w = j * TAU / 12; c.beginPath(); c.moveTo(cx + Math.cos(w) * r * .7, cy + a * .1 + Math.sin(w) * r * .7); c.lineTo(cx + Math.cos(w) * r * .8, cy + a * .1 + Math.sin(w) * r * .8); c.stroke(); }
            c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy + a * .1); c.lineTo(cx + Math.sin(zeit * .8) * r * .68, cy + a * .1 - Math.cos(zeit * .8) * r * .68); c.stroke(); }
          c.restore();
          M.text(c, t, cx, by + bh + 18 * k, { stufe: 'titel', al: 'center', k }); c.font = M.schrift('hinweis', k); c.fillStyle = M.farbe('muted'); c.textAlign = 'center'; M.umbruch(c, txt, cx, by + bh + 38 * k, sw - 12 * k, 16 * k); }); }
      // C: C-14-Methode
      { const y = top + ch + g, K = M.karte(c, g, y, cw, ch, { titel: 'Altersbestimmung mit Kohlenstoff-14 (Halbwertszeit 5 730 Jahre)', farbe: 'phy', k });
        const px0 = K.ix + 40 * k, px1 = K.ix + K.ib - 10 * k, py0 = K.iy + 10 * k, py1 = y + ch - 50 * k, X = t => px0 + t / 30000 * (px1 - px0), Y = p => py1 - p / 100 * (py1 - py0); zf.c14 = { X, Y, px0, px1, py0, py1 };
        c.strokeStyle = M.farbe('line'); c.lineWidth = 1; for (let t = 0; t <= 30000; t += 5000) { c.beginPath(); c.moveTo(X(t), py0); c.lineTo(X(t), py1); c.stroke(); M.text(c, (t / 1000) + (t ? ' 000' : ''), X(t), py1 + 16 * k, { stufe: 'achse', al: 'center', k }); }
        for (let p = 0; p <= 100; p += 25) { c.beginPath(); c.moveTo(px0, Y(p)); c.lineTo(px1, Y(p)); c.stroke(); M.text(c, p + ' %', px0 - 5 * k, Y(p) + 4 * k, { stufe: 'achse', al: 'right', k }); }
        c.strokeStyle = M.fach(); c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 150; i++) { const t = i / 150 * 30000, p = 100 * Math.pow(.5, t / 5730); i ? c.lineTo(X(t), Y(p)) : c.moveTo(X(t), Y(p)); } c.stroke();
        const p = 100 * Math.pow(.5, c14 / 5730), f = M.hd('#7c3aed', '#c4b5fd'); c.strokeStyle = f; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(c14), py1); c.lineTo(X(c14), Y(p)); c.lineTo(px0, Y(p)); c.stroke(); c.setLineDash([]);
        c.fillStyle = f; c.beginPath(); c.arc(X(c14), Y(p), 6 * k, 0, TAU); c.fill();
        M.schild(c, 'Alter ' + String(Math.round(c14 / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Jahre → noch ' + zahl(p, 0) + ' % C-14', Math.min(X(c14) + 12, px1 - 10), Y(p) - 18 * k, { k, al: X(c14) > (px0 + px1) / 2 ? 'right' : 'left', farbe: f });
        M.text(c, 'Alter der Probe in Jahren (antippen oder Regler)', (px0 + px1) / 2, py1 + 34 * k, { stufe: 'achse', al: 'center', k }); }
      // D: Nutzen und Gefahren
      { const x = 2 * g + cw, y = top + ch + g, K = M.karte(c, x, y, cw, ch, { titel: 'Nutzen und Gefahren', farbe: 'phy', k }), sb = K.ib / 2 - 8 * k;
        const liste = (tt, zeilen, xx, f) => { M.text(c, tt, xx, K.iy + 6 * k, { stufe: 'status', k, farbe: f }); let yy = K.iy + 30 * k; c.font = M.schrift('hinweis', k); c.textAlign = 'left';
          for (const z of zeilen) { c.fillStyle = f; c.beginPath(); c.arc(xx + 4, yy - 4 * k, 3 * k, 0, TAU); c.fill(); c.fillStyle = M.farbe('text'); c.font = M.schrift('hinweis', k); yy = M.umbruch(c, z, xx + 14 * k, yy, sb - 16 * k, 17 * k) + 6 * k; } };
        liste('Nutzen', ['Medizin: Szintigrafie mit Tc-99m (Halbwertszeit 6 h) zeigt, wie Organe arbeiten.', 'Strahlentherapie: Krebszellen werden gezielt aus mehreren Richtungen bestrahlt.', 'Sterilisieren von Spritzen und Verbandsmaterial.', 'Technik: Füllstände und Dicken messen, Schweißnähte prüfen.', 'Forschung: Alter von Funden mit C-14 bestimmen.'], K.ix, M.hd('#15803d', '#4ade80'));
        liste('Gefahren', ['Ionisierende Strahlung kann Zellen und Erbgut (DNA) schädigen.', 'Folgen können Jahre später Krebs oder Erbschäden sein; sehr hohe Dosen machen sofort krank (Strahlenkrankheit).', 'Radon aus dem Boden ist die größte natürliche Belastung: eingeatmet wirkt α-Strahlung direkt in der Lunge.', 'Im Fachraum: nicht essen und trinken, Präparate nur mit Zange, danach Hände waschen.'], K.ix + K.ib / 2 + 8 * k, M.farbe('warn')); }
      M.status(c, 'Nutzen, Gefahren und Strahlenschutz', 'Richtwerte nach Bundesamt für Strahlenschutz und Strahlenschutzgesetz. Effektive Dosis in Millisievert (mSv).', { k }); };

    // ---------- Ansicht 5: Quiz ----------
    const quizNeu = () => { quiz.reihe = FRAGEN.map((_, i) => i).sort(() => Math.random() - .5); quiz.i = 0; quiz.richtig = 0; quiz.falsch = 0; quiz.antwort = null; };
    const antworte = a => { if (quiz.antwort || quiz.i >= quiz.reihe.length) return; const F = FRAGEN[quiz.reihe[quiz.i]]; quiz.antwort = a; if (a === F[1]) quiz.richtig++; else quiz.falsch++; v.aktualisiere(); };
    const weiter = () => { if (!quiz.antwort) return; quiz.i++; quiz.antwort = null; if (quiz.i >= quiz.reihe.length) L.toast('Quiz fertig: ' + quiz.richtig + ' von ' + quiz.reihe.length + ' richtig.', 3500); };
    const zeichneQuiz = (W, Hh, k) => { M.schemaFlaeche(c, W, Hh, { ton: 'phy' }); const w = Math.min(860 * k, W - 40), x = (W - w) / 2, y = 70 * k;
      if (quiz.i >= quiz.reihe.length) { M.karte(c, x, y, w, null, { titel: 'Quiz geschafft', text: quiz.richtig + ' von ' + quiz.reihe.length + ' Antworten richtig. Mit „Neues Quiz“ kannst du es noch einmal versuchen.', farbe: 'phy', aktiv: true, k }); tipp.push({ id: 'qneu', ...M.knopf(c, W / 2 - 90 * k, y + 150 * k, 180 * k, 54 * k, 'Neues Quiz', { k }) });
        M.status(c, 'Quiz: Welche Strahlung ist es?', '✔ ' + quiz.richtig + '   ✖ ' + quiz.falsch, { k }); return; }
      const F = FRAGEN[quiz.reihe[quiz.i]], K = M.karte(c, x, y, w, null, { titel: 'Frage ' + (quiz.i + 1) + ' von ' + quiz.reihe.length + ': Welche Strahlung ist gemeint?', text: F[0], farbe: 'phy', aktiv: true, k });
      const bw = Math.min(200 * k, (w - 60) / 3), by = K.y + K.h + 30 * k;
      ['α', 'β', 'γ'].forEach((a, i) => { const bx = W / 2 + (i - 1) * (bw + 24 * k) - bw / 2, rich = quiz.antwort && a === F[1], fal = quiz.antwort === a && a !== F[1];
        const b = M.knopf(c, bx, by, bw, 90 * k, '', { k, aktiv: rich, farbe: rich ? 'gut' : fal ? 'warn' : null }); if (fal) { c.strokeStyle = M.farbe('warn'); c.lineWidth = 2.5; L.rr(c, bx, by, bw, 90 * k, 12 * k); c.stroke(); } c.font = M.font(40 * k, 700); c.fillStyle = rich ? '#fff' : fal ? M.farbe('warn') : M.farbe('text'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a, bx + bw / 2, by + 38 * k);
        c.font = M.schrift('hinweis', k); c.fillText({ 'α': 'Alpha', 'β': 'Beta', 'γ': 'Gamma' }[a] + '-Strahlung', bx + bw / 2, by + 72 * k); c.textBaseline = 'alphabetic'; tipp.push({ id: 'q:' + a, ...b }); });
      if (quiz.antwort) { const ok = quiz.antwort === F[1], K2 = M.karte(c, x, by + 120 * k, w, null, { titel: ok ? '✔ Richtig!' : '✖ Leider falsch – richtig ist ' + F[1] + '-Strahlung.', text: F[2], farbe: ok ? 'gut' : 'warn', k });
        tipp.push({ id: 'qweiter', ...M.knopf(c, W / 2 - 100 * k, K2.y + K2.h + 18 * k, 200 * k, 54 * k, quiz.i + 1 < quiz.reihe.length ? 'Nächste Frage →' : 'Ergebnis', { k, aktiv: true }) }); }
      M.status(c, 'Quiz: Welche Strahlung ist es?  ✔ ' + quiz.richtig + '   ✖ ' + quiz.falsch, 'Tippe auf α, β oder γ. Die Messwerte aus dem Messplatz helfen dir.', { k }); };

    // ---------- Hauptschleife ----------
    v.loop(dt => { const W = C.w, Hh = C.h, k = M.skala(W, Hh); zeit += dt; tipp = [];
      tick(dt);
      if (ansicht === 'magnet') magSchritt(dt, W, Hh, k);
      if (zf.anim > 0) { zf.anim -= dt; if (zf.anim <= 0) { zf.anim = 0; wurfEnde(); } }
      for (const i of zf.items) if (i.weg && i.f > 0) { i.f = Math.max(0, i.f - dt * .9); }
      if (zf.auto && zf.anim === 0) { zf.autoT += dt; if (zf.autoT > .5) { zf.autoT = 0; if (rest() > 0 && zf.wurf < 40) werfen(); else zf.auto = false; } }
      paSchritt(dt);
      c.clearRect(0, 0, W, Hh);
      if (ansicht === 'messen') zeichneMess(W, Hh, k);
      else if (ansicht === 'magnet') zeichneMag(W, Hh, k);
      else if (ansicht === 'zerfall') zeichneZf(W, Hh, k, dt);
      else if (ansicht === 'nutzen') zeichneNutzen(W, Hh, k);
      else zeichneQuiz(W, Hh, k);
    });

    // ---------- Antippen ----------
    let zieheD = false;
    v.zeiger(C.cv, { down: p => { const hit = tipp.slice().reverse().find(b => p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6);
        if (ansicht === 'messen') { if (hit) { if (hit.id === 'start') start(); else if (hit.id === 'stopp') stopp(); else if (hit.id === 'null') neuMessung(); else if (hit.id === 'tor') einstellen(() => { mz.tor = { 10: 30, 30: 60, 60: 10 }[mz.tor]; });
            else if (hit.id.startsWith('abs:')) einstellen(() => { mz.a = hit.id.slice(4); }); else if (hit.id === 'abstand') zieheD = true; v.aktualisiere(); return; }
          const G = lageMess(C.w, C.h); if (Math.abs(p.y - G.yA) < 3 * G.s && p.x < G.xW - .5 * G.s && p.x > G.x0) zieheD = true; if (zieheD) setzeD(p.x); return; }
        if (ansicht === 'zerfall') { const D = zf.dia; if (D && p.x >= D.px0 && p.x <= D.px1 && p.y >= D.py0 - 10 && p.y <= D.py1 + 10) { zf.kreuz = [kl((p.x - D.px0) / (D.px1 - D.px0)) * D.xmax, kl((D.py1 - p.y) / (D.py1 - D.py0)) * D.n0]; v.aktualisiere(); } else if (zf.art !== 'pa') werfen(); return; }
        if (ansicht === 'nutzen') { const Q = zf.c14; if (Q && p.x >= Q.px0 - 10 && p.x <= Q.px1 + 10 && p.y >= Q.py0 - 10 && p.y <= Q.py1 + 20) { c14 = kl((p.x - Q.px0) / (Q.px1 - Q.px0)) * 30000; syncReg(); } return; }
        if (ansicht === 'quiz' && hit) { if (hit.id.startsWith('q:')) antworte(hit.id.slice(2)); else if (hit.id === 'qweiter') weiter(); else if (hit.id === 'qneu') quizNeu(); syncReg(); } },
      move: p => { if (ansicht === 'messen' && zieheD) setzeD(p.x); }, up: () => { if (zieheD) { zieheD = false; syncReg(); } } });
    const setzeD = x => { const G = lageMess(C.w, C.h), d = Math.round((G.xW - x) / G.s * 2) / 2; const nd = L.clamp(d, Math.max(1, ABS[mz.a].d + .6), 30); if (nd !== mz.d) einstellen(() => { mz.d = nd; }); };

    // ---------- Regler ----------
    const reg = h('div', {}); let dSlider = null, praepWahl = null, absWahl = null, torWahl = null, c14Slider = null;
    const syncReg = () => { dSlider && dSlider.setze(mz.d); praepWahl && praepWahl.setze(mz.p); absWahl && absWahl.setze(mz.a); torWahl && torWahl.setze(String(mz.tor)); c14Slider && c14Slider.setze(Math.round(c14 / 100) * 100); };
    const zeigeReg = () => { reg.innerHTML = ''; dSlider = praepWahl = absWahl = torWahl = c14Slider = null;
      if (ansicht === 'messen') {
        praepWahl = v.wahl(Object.keys(PRAEP).map(p => [p, p === '0' ? '⭘ ohne Präparat (Nullrate)' : PRAEP[p].name]), mz.p, w => einstellen(() => { mz.p = w; }));
        absWahl = v.wahl(Object.keys(ABS).map(a => [a, ABS[a].kurz]), mz.a, w => einstellen(() => { mz.a = w; }));
        dSlider = v.slider({ label: 'Abstand Präparat – Zählrohrfenster', min: 1, max: 30, step: .5, wert: mz.d, format: w => zahl(w, 1) + ' cm', onInput: w => einstellen(() => { mz.d = w; }) });
        torWahl = v.wahl([['10', '10 s'], ['30', '30 s'], ['60', '60 s']], String(mz.tor), w => einstellen(() => { mz.tor = +w; }));
        reg.append(v.titel('Präparat'), praepWahl, v.titel('Absorber'), absWahl, dSlider, v.titel('Torzeit (Messdauer)'), torWahl,
          h('div', { class: 'reihe' }, v.knopf('▶ Start', start, 'prim'), v.knopf('■ Stopp', stopp), v.knopf('0 Null', neuMessung)),
          v.wahl([['1', 'Echtzeit'], ['5', '⏩ Zeitraffer 5-fach']], String(mz.tempo), w => { mz.tempo = +w; }),
          v.wahl([['aus', '🔇 Knacken aus'], ['an', '🔈 Knacken an (leise)']], mz.ton ? 'an' : 'aus', w => { mz.ton = w === 'an'; if (mz.ton) klick(1, .01); }),
          v.knopf('🗑 Protokoll leeren', () => { prot.length = 0; nullRate = null; }),
          v.text('Jede abgeschlossene Messung kommt ins Protokoll. Den Abstand kannst du auch auf der Bühne ändern: Präparat ziehen. Die Zahl der Impulse schwankt von Messung zu Messung – Radioaktivität ist ein Zufallsvorgang. Längere Torzeiten geben genauere Zählraten.')); }
      if (ansicht === 'magnet') reg.append(v.titel('Präparat'), v.wahl([['mix', 'Mischpräparat α + β + γ'], ['a', 'nur α'], ['b', 'nur β'], ['g', 'nur γ']], mg.praep, w => { mg.praep = w; }),
        v.titel('Magnet'), v.wahl([['0', 'aus'], ['1', 'an (× in die Ebene)'], ['-1', 'umgepolt (⊙ heraus)']], String(mg.feld), w => { mg.feld = +w; mg.treffer = []; }),
        v.wahl([['an', '👁 Bahnen zeigen (Modell)'], ['aus', 'nur Leuchtschirm']], mg.bahnen ? 'an' : 'aus', w => { mg.bahnen = w === 'an'; }),
        v.knopf('🧽 Schirm löschen', () => { mg.treffer = []; mg.zaehl = { a: 0, b: 0, g: 0 }; }),
        v.text('Beobachte, wo die Strahlung auf den Schirm trifft. Schalte den Magneten ein und um und vergleiche α, β und γ einzeln. Was schließt du über die elektrische Ladung?'));
      if (ansicht === 'zerfall') { reg.append(v.titel('Modell'), v.wahl([['wuerfel', '🎲 120 Würfel'], ['muenzen', '🪙 100 Münzen'], ['pa', '🧪 Protactinium-Messung']], zf.art, w => { zf.art = w; zf.alte = []; zfNeu(false); zeigeReg(); }));
        if (zf.art !== 'pa') reg.append(h('div', { class: 'reihe' }, v.knopf('🎲 Einmal werfen', werfen, 'prim'), v.knopf('⏩ Automatisch', () => { zf.auto = !zf.auto; zf.autoT = 1; })), v.knopf('↺ Neuer Durchgang', () => zfNeu(true)),
          v.text(zf.art === 'wuerfel' ? 'Jeder Würfel ist ein „Kern“. Wer eine Sechs würfelt, ist zerfallen und wird entfernt. Notiere nach jedem Wurf die Anzahl.' : 'Jede Münze ist ein „Kern“. Liegt „Zahl“ oben, ist sie zerfallen und wird entfernt.'));
        else reg.append(h('div', { class: 'reihe' }, v.knopf('▶ Flasche schütteln und messen', () => { zf.pa = { t: 0, laeuft: true, punkte: [], acc: 0 }; zf.kreuz = null; }, 'prim')),
          v.text('Im Protactinium-Generator wird beim Schütteln kurzlebiges Pa-234m in die obere Flüssigkeit geholt. Das Zählrohr misst, wie die Zählrate danach abnimmt. Die Messung läuft im Zeitraffer (6 Minuten in 36 s).'));
        reg.append(v.titel('Hilfen'), v.wahl([['aus', 'ohne Modellkurve'], ['an', 'mit Modellkurve']], zf.modell ? 'an' : 'aus', w => { zf.modell = w === 'an'; }),
          v.wahl([['aus', 'ohne Hilfslinien'], ['an', 'Hilfslinien ½ · ¼ · ⅛']], zf.hilfe ? 'an' : 'aus', w => { zf.hilfe = w === 'an'; }),
          v.text('Lies im Diagramm ab: Nach wie vielen Würfen (bzw. Sekunden) ist die Hälfte übrig? Und nach wie vielen weiteren wieder die Hälfte davon?')); }
      if (ansicht === 'nutzen') { c14Slider = v.slider({ label: 'Alter der Probe (C-14)', min: 0, max: 30000, step: 100, wert: Math.round(c14 / 100) * 100, format: w => Math.round(w).toLocaleString('de-DE') + ' Jahre', onInput: w => { c14 = w; } });
        reg.append(v.titel('C-14-Methode'), c14Slider, h('div', { class: 'reihe' }, ...[['Gletschermann (≈ 5 300 J.)', 5300], ['Holzkohle Steinzeit (≈ 11 500 J.)', 11500]].map(([t, a]) => v.knopf(t, () => { c14 = a; syncReg(); }))),
          v.text('Lebewesen nehmen ständig Kohlenstoff auf, darunter einen winzigen Anteil radioaktives C-14. Nach dem Tod zerfällt C-14 und wird nicht ersetzt. Aus dem Rest-Anteil kann man das Alter bestimmen (bis etwa 50 000 Jahre).')); }
      if (ansicht === 'quiz') reg.append(v.titel('Antwort'), h('div', { class: 'reihe' }, ...['α', 'β', 'γ'].map(a => v.knopf(a + '-Strahlung', () => antworte(a)))), h('div', { class: 'reihe' }, v.knopf('Nächste Frage →', weiter, 'prim'), v.knopf('↺ Neues Quiz', quizNeu)));
      reg.append(v.text('Kern, Isotope und Nuklidkarte: siehe Versuch „Atomkern und Isotope“ (Chemie).')); };
    const ansichtWahl = v.wahl([['messen', '📟 Messplatz: Zählrohr und Absorber'], ['magnet', '🧲 Ablenkung im Magnetfeld'], ['zerfall', '🎲 Zerfall und Halbwertszeit'], ['nutzen', '🏥 Nutzen und Strahlenschutz'], ['quiz', '❓ Quiz: Welche Strahlung?']], ansicht,
      w => { ansicht = w; if (w === 'magnet') { mg.teile = []; } zeigeReg(); });
    v.regler.append(v.titel('Ansicht'), ansichtWahl, reg);
    zfNeu(false); quizNeu(); zeigeReg();

    // ---------- Schritte und Auswertung ----------
    const hat = f => prot.some(f);
    v.schritte([
      { text: 'Miss die <b>Nullrate</b>: ohne Präparat, Torzeit 30 s oder 60 s. Woher kommen die Impulse?', pruef: () => hat(r => r.p === '0' && r.t >= 30), tipp: 'Auch ohne Präparat gibt es Strahlung aus der Umgebung: aus Boden, Luft (Radon), Baustoffen und aus dem Weltall.' },
      { text: 'Setze das <b>β-Präparat</b> (Sr-90) in 5 cm Abstand ein und miss ohne Absorber.', pruef: () => hat(r => r.p === 'b' && r.a === 'keiner') },
      { text: 'Miss mit dem β-Präparat hinter <b>Papier</b>, <b>1 mm Aluminium</b> und <b>5 mm Blei</b>. Was hält β-Strahlung ab?', pruef: () => ['papier', 'alu1', 'blei5'].every(a => hat(r => r.p === 'b' && r.a === a)) },
      { text: '<b>α-Präparat</b> (Am-241): Miss ohne Absorber bei 2 cm und bei 5 cm und dann bei 2 cm hinter Papier. Wie weit kommt α-Strahlung in Luft?', pruef: () => hat(r => r.p === 'a' && r.a === 'keiner' && r.d <= 2) && hat(r => r.p === 'a' && r.a === 'keiner' && r.d >= 5) && hat(r => r.p === 'a' && r.a === 'papier'), tipp: 'Vergleiche immer mit der Nullrate!' },
      { text: '<b>γ-Präparat</b> (Co-60): Miss ohne Absorber und hinter 5 mm und 2 cm Blei. Kann man γ-Strahlung ganz abschirmen?', pruef: () => ['keiner', 'blei5', 'blei20'].every(a => hat(r => r.p === 'g' && r.a === a)) },
      { text: '<b>Abstand:</b> Miss ein Präparat (β oder γ) ohne Absorber bei 5 cm und bei 10 cm. Wie ändert sich die Zählrate, wenn du den Abstand verdoppelst?', pruef: () => ['b', 'g'].some(p => hat(r => r.p === p && r.a === 'keiner' && r.d === 5) && hat(r => r.p === p && r.a === 'keiner' && r.d === 10)), tipp: 'Ziehe von beiden Zählraten zuerst die Nullrate ab und teile dann die eine durch die andere.' },
      { text: '<b>Magnetfeld:</b> Schalte den Magneten ein und beobachte α, β und γ einzeln. Welche Strahlung ist positiv, welche negativ, welche ungeladen?', pruef: () => mg.feldBeta >= 30 },
      { text: '<b>Würfelmodell:</b> Würfle, bis weniger als ein Viertel übrig ist. Lies die Halbwertszeit in Würfen ab.', pruef: () => zf.art === 'wuerfel' && zf.serie.length > 1 && zf.serie[zf.serie.length - 1] <= 30 },
      { text: 'Löse das <b>Quiz</b>: mindestens 6 richtige Antworten.', pruef: () => quiz.richtig >= 6 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => [
      prot.length ? v.tabelle(['Präparat', 'd in cm', 'Absorber', 't in s', 'Impulse', 'Zählrate in 1/s', 'ohne Nullrate'], prot.map(r => [PRAEP[r.p].kurz, zahl(r.d, 1), ABS[r.a].kurz, String(r.t), String(r.N), zahl(r.R, 2), nullRate != null ? zahl(r.R - nullRate, 2) : '–'])) : v.text('Noch keine Messung im Protokoll.'),
      zf.serie.length > 1 ? v.tabelle(['Wurf', ...zf.serie.map((_, i) => String(i))], [['übrig', ...zf.serie.map(String)]]) : v.text(''),
      v.tabelle(['', 'α-Strahlung', 'β-Strahlung', 'γ-Strahlung'], [['besteht aus', 'Heliumkernen (2 p + 2 n)', 'schnellen Elektronen', 'energiereicher elektromagnetischer Strahlung'], ['Ladung', 'positiv (+2)', 'negativ (−1)', 'keine'],
        ['Reichweite in Luft', 'wenige cm', 'einige Meter', 'sehr weit (wird nur schwächer)'], ['abgeschirmt durch', 'Papier, Haut', 'wenige mm Aluminium', 'dickes Blei, Beton (nur geschwächt)'], ['im Magnetfeld', 'schwach abgelenkt', 'stark abgelenkt (andere Seite)', 'nicht abgelenkt']]),
      v.merke('Nullrate:', 'Auch ohne Präparat zählt das Zählrohr einige Impulse pro Minute (natürliche Umgebungsstrahlung). Von jeder Messung zieht man die Nullrate ab.'),
      v.merke('Abstandsgesetz:', 'Bei doppeltem Abstand trifft nur noch etwa ein Viertel der Strahlung das Zählrohr, bei dreifachem Abstand etwa ein Neuntel. Abstand ist der einfachste Strahlenschutz.'),
      v.merke('Halbwertszeit:', 'Radioaktiver Zerfall ist zufällig: Man kann nicht sagen, wann ein einzelner Kern zerfällt. Nach jeder Halbwertszeit ist aber etwa die Hälfte der noch vorhandenen Kerne zerfallen (Würfelmodell: ≈ 3,8 Würfe; Pa-234m: ≈ 70 s; C-14: 5 730 Jahre).'),
      v.merke('Strahlenschutz:', 'Abstand halten, abschirmen, Aufenthaltsdauer kurz halten – und radioaktive Stoffe nicht in den Körper bringen (nicht essen, trinken, Hände waschen).'),
      v.tabelle(['Nuklid', 'Strahlung', 'Halbwertszeit', 'Verwendung'], [['Pa-234m', 'β', '1,2 min', 'Schulversuch Halbwertszeit'], ['Tc-99m', 'γ', '6 h', 'Szintigrafie'], ['I-131', 'β, γ', '8 Tage', 'Schilddrüsen-Therapie'], ['Co-60', 'β, γ', '5,3 Jahre', 'Strahlentherapie, Materialprüfung'], ['Cs-137', 'β, γ', '30 Jahre', 'Füllstandsmessung'], ['C-14', 'β', '5 730 Jahre', 'Altersbestimmung'], ['Am-241', 'α, γ', '432 Jahre', 'Rauchmelder (früher), Schulpräparat']]),
      v.text('Wie ein Atomkern aus Protonen und Neutronen aufgebaut ist und welche Kerne radioaktiv sind, zeigt der Versuch „Atomkern und Isotope“ (Chemie).')]);
    v.intern = { zustand: () => ({ ansicht, mz: { ...mz }, prot: prot.slice(), nullRate, mg: { feld: mg.feld, praep: mg.praep, zaehl: { ...mg.zaehl }, treffer: mg.treffer.length }, zf: { art: zf.art, wurf: zf.wurf, serie: zf.serie.slice(), pa: zf.pa.punkte.length }, c14, quiz: { ...quiz } }),
      rate: rateGemessen, messeSofort,
      setze: o => { if (o.ansicht) { ansicht = o.ansicht; ansichtWahl.setze(o.ansicht); zeigeReg(); } if (o.p != null) mz.p = o.p; if (o.a != null) mz.a = o.a; if (o.d != null) mz.d = o.d; if (o.tor != null) mz.tor = o.tor; mz.d = Math.max(mz.d, ABS[mz.a].d + .6, 1); if (o.messen) messeSofort();
        if (o.feld != null) mg.feld = o.feld; if (o.praep != null) mg.praep = o.praep; if (o.bahnen != null) mg.bahnen = o.bahnen; if (o.vorlauf) { for (let i = 0; i < o.vorlauf * 30; i++) magSchritt(1 / 30, C.w, C.h, M.skala(C.w, C.h)); }
        if (o.art) { zf.art = o.art; zfNeu(false); zeigeReg(); } if (o.wuerfe) { for (let i = 0; i < o.wuerfe; i++) { for (const it of zf.items) if (!it.weg) { it.w = 1 + Math.floor(Math.random() * 6); it.z = Math.random() < .5; } wurfEnde(); } for (const it of zf.items) if (it.weg) it.f = 0; }
        if (o.neuerDurchgang) zfNeu(true); if (o.modell != null) zf.modell = o.modell; if (o.hilfe != null) zf.hilfe = o.hilfe; if (o.kreuz) zf.kreuz = o.kreuz;
        if (o.pa) { zf.pa = { t: 0, laeuft: true, punkte: [], acc: 0 }; for (let i = 0; i < o.pa * 30; i++) paSchritt(1 / 30); }
        if (o.c14 != null) c14 = o.c14; if (o.antwort) antworte(o.antwort); if (o.laufen) { start(); for (let i = 0; i < o.laufen * 30; i++) tick(1 / 30); } syncReg(); } };
  }
});
})();
