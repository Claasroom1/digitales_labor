// Digitales Labor – Klimawandel: CO₂, Erwärmung und Folgen (Physik/Erdkunde, Wetter & Klima, Jg. 7–10). Eigene Umsetzung.
// Wie der Treibhauseffekt selbst wirkt, zeigt der eigene Versuch 'treibhaus' (physik9.js) – hier nur Verweis, keine Doppelung.
// Teil 1 Messdaten: CO₂ am Mauna Loa (Jahresmittel + mittlere Jahresschwankung), Eiskerne der letzten 800 000 Jahre,
//   globale Temperaturabweichung seit 1850 (geglättet). Ablesen durch Antippen.
// Teil 2 Kohlenstoffkreislauf: Quellen und Senken in Gt C pro Jahr (gerundete Richtwerte, Mittel etwa 2014–2023).
// Teil 3 Folgen: Meeresspiegel an der Nordseeküste (Schnitt, Höhen überhöht), Gletscher vorher/nachher und Meereis,
//   Extremwetter (Modell der Temperaturverteilung), Pflanzen und Tiere (Höhenstufen im Gebirge).
// Teil 4 Was hilft? Vergleich von Emissionen je kWh, Personenkilometer, kg Lebensmittel; grober CO₂-Rechner pro Person.
// Alle Zahlen sind gerundete Richtwerte aus öffentlich zugänglichen Faktenquellen (nichts abgeschrieben, keine Bilder übernommen):
//   CO₂ Mauna Loa: NOAA Global Monitoring Laboratory (Jahresmittel, gerundet; 2025 vorläufig geschätzt).
//   Vor 1958: Eiskern Law Dome (Antarktis); 800 000 Jahre: Eiskerne EPICA Dome C / Vostok (vereinfacht, wenige Stützpunkte).
//   Temperatur: IPCC AR6 (2021) und WMO-Klimaberichte, Abweichung vom Mittel 1850–1900, 5-Jahres-Mittel, gerundet.
//   Kohlenstoffkreislauf: Global Carbon Budget / IPCC AR6, Mittel 2014–2023, gerundet. Natürliche Flüsse grob (≈ 120 und ≈ 80 Gt C).
//   Meeresspiegel: IPCC AR6 (seit 1901 ≈ 0,2 m; bis 2100 je nach Szenario etwa 0,3–1,0 m, 2 m nicht ausgeschlossen).
//   Küstenhöhen: typische Werte Nordfriesland (MThw ≈ +1,5 m NHN, Tidenhub ≈ 3 m, Deichkrone ≈ 8–9 m NHN) – kein bestimmter Ort.
//   Meereis: NSIDC Sea Ice Index (Septembermittel). Hitzetage Deutschland: DWD (Modellverteilung nur zur Veranschaulichung).
//   Emissionsfaktoren und CO₂-Rechner: Umweltbundesamt (UBA), ifeu (Lebensmittel) – alles grob gerundet.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const BW = 1250, BH = 770;
let c = null, T = 0;
const dk = () => L.dunkel();
const zuf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const vl = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rgr = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const rr = (x, y, w, hh, r) => L.rr(c, x, y, w, hh, r);
const pfad = p => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); };
// geglätteter Linienzug durch Punkte (Mittelpunkte als Stützstellen)
const weich = (p, zu) => { c.beginPath(); const n = p.length; if (zu) { const m0 = [(p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2]; c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); return; }
  c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(p[n - 1][0], p[n - 1][1]); };
const linie = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const fnt = (px, fett) => `${fett ? '700 ' : ''}${px}px "Segoe UI", system-ui, sans-serif`;
const txt = (s, x, y, o = {}) => { c.font = fnt(o.px || 13, o.fett); c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic';
  if (o.halo) { c.lineJoin = 'round'; c.strokeStyle = o.halo === 2 ? 'rgba(10,15,25,.75)' : dk() ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.strokeText(s, x, y); }
  c.fillStyle = o.farbe || L.farbe('text'); c.fillText(s, x, y); c.textBaseline = 'alphabetic'; };
const umbruch = (s, x, y, bw, lh, o = {}) => { c.font = fnt(o.px || 14, o.fett); let zz = '', n = 0;
  for (const w of s.split(' ')) { const t2 = zz ? zz + ' ' + w : w; if (c.measureText(t2).width > bw && zz) { txt(zz, x, y + n * lh, o); n++; zz = w; } else zz = t2; }
  if (zz) { txt(zz, x, y + n * lh, o); n++; } return y + n * lh; };
const karte = (x, y, w, hh, titel) => { c.save(); c.shadowColor = 'rgba(0,0,0,.16)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = L.farbe('surface'); rr(x, y, w, hh, 12); c.fill(); c.restore();
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; rr(x, y, w, hh, 12); c.stroke(); if (titel) txt(titel, x + 16, y + 26, { px: 17, fett: 1 }); };
const bildfeld = (x, y, w, hh, fn) => { karte(x, y, w, hh); c.save(); rr(x, y, w, hh, 12); c.clip(); fn(); c.restore(); c.strokeStyle = L.farbe('line'); c.lineWidth = 1; rr(x, y, w, hh, 12); c.stroke(); };
const pfeilSpitze = (x, y, w, gr, farbe) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = farbe; c.beginPath(); c.moveTo(gr, 0); c.lineTo(-gr * .75, -gr * .7); c.lineTo(-gr * .45, 0); c.lineTo(-gr * .75, gr * .7); c.closePath(); c.fill(); c.restore(); };
// Beschriftungs-Chip, antippbar (registriert eine Tippfläche)
let ZIELE = [], AKTIV = null;
const chip = (key, s, x, y, o = {}) => { c.font = fnt(o.px || 13.5, 1); const w = c.measureText(s).width + 18, hh = o.hh || 26, x0 = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x;
  if (o.zx != null) { c.strokeStyle = dk() ? 'rgba(226,232,240,.85)' : 'rgba(20,28,40,.8)'; c.lineWidth = 1.3; const ax = L.clamp(o.zx, x0, x0 + w); linie(ax, y, o.zx, o.zy);
    c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(o.zx, o.zy, 3, 0, 7); c.fill(); }
  const akt = AKTIV === key; c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
  c.fillStyle = akt ? '#0f766e' : (dk() ? 'rgba(26,32,43,.94)' : 'rgba(255,255,255,.96)'); rr(x0, y - hh / 2, w, hh, 8); c.fill(); c.restore();
  c.strokeStyle = o.farbe || (dk() ? '#56667e' : '#8d99aa'); c.lineWidth = o.farbe ? 2.2 : 1.2; rr(x0, y - hh / 2, w, hh, 8); c.stroke();
  txt(s, x0 + 9, y + .5, { px: o.px || 13.5, fett: 1, bl: 'middle', farbe: akt ? '#fff' : (dk() ? '#e8ecf3' : '#182030') });
  ZIELE.push({ key, x: x0, y: y - hh / 2, w, h: hh }); return { x: x0, w }; };
const ziel = (key, x, y, w, hh) => ZIELE.push({ key, x, y, w, h: hh });
const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return P[P.length - 1][1]; };
const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

// ======================================================================================
// Daten (gerundete Richtwerte, Quellen siehe Kopf)
// ======================================================================================
// CO₂-Jahresmittel Mauna Loa in ppm, 1958 bis 2025 (NOAA GML, auf 0,1 gerundet; 1958 ab März, 2025 vorläufig)
const ML0 = 1958, MLJ = [315.3, 316.0, 316.9, 317.6, 318.5, 319.0, 319.6, 320.0, 321.4, 322.2, 323.1, 324.6, 325.7, 326.3, 327.5, 329.7, 330.2, 331.1, 332.0, 333.8, 335.4, 336.8,
  338.8, 340.1, 341.5, 343.2, 344.9, 346.4, 347.6, 349.3, 351.7, 353.2, 354.5, 355.7, 356.5, 357.2, 359.0, 361.0, 362.7, 363.9, 366.8, 368.5, 369.7, 371.3, 373.5, 376.0,
  377.7, 380.0, 382.1, 384.0, 385.8, 387.6, 390.1, 391.9, 394.1, 396.7, 398.8, 401.0, 404.4, 406.8, 408.7, 411.7, 414.2, 416.5, 418.6, 421.1, 424.6, 427.0];
// mittlere Jahresschwankung (Abweichung vom Jahresmittel, ohne Trend), Januar … Dezember, ppm: Maximum Mai, Minimum September/Oktober
const SAISON = [.5, 1.3, 1.4, 2.6, 3.5, 2.7, .4, -1.7, -3.3, -3.6, -2.4, -1.2].map(x => x - .017);
// CO₂ vor 1958 aus Eiskernen (Law Dome), ppm
const LAW = [[1850, 285], [1870, 288], [1890, 294], [1900, 296], [1910, 300], [1920, 303], [1930, 307], [1940, 310], [1950, 311], [1957.5, 315]];
// Eiskerne: [Jahre vor heute in Tausend, ppm] – vereinfacht, Kalt- und Warmzeiten (EPICA Dome C, Vostok)
const EIS = [[800, 235], [795, 245], [780, 230], [760, 200], [740, 185], [720, 200], [705, 240], [695, 250], [680, 200], [667, 172], [650, 185], [640, 200], [625, 240], [610, 255],
  [590, 245], [575, 240], [555, 230], [535, 200], [520, 210], [500, 245], [490, 240], [480, 220], [460, 215], [440, 200], [430, 190], [420, 235], [410, 280], [405, 285], [395, 245],
  [380, 215], [365, 205], [350, 195], [340, 220], [335, 280], [330, 298], [325, 290], [310, 240], [290, 230], [275, 210], [262, 185], [255, 210], [250, 230], [243, 265], [240, 275],
  [230, 210], [215, 240], [200, 245], [185, 225], [170, 200], [155, 195], [140, 190], [135, 220], [130, 280], [125, 285], [115, 270], [100, 230], [80, 225], [65, 195], [50, 210],
  [40, 205], [30, 200], [22, 185], [18, 190], [15, 230], [12, 245], [10, 265], [5, 265], [.2, 280]].map(([t, p]) => [-t * 1000, p]);
// Temperaturabweichung weltweit gegenüber 1850–1900 in °C, 5-Jahres-Mittel (IPCC AR6 / WMO, gerundet)
const TEMP = [[1850, -.05], [1860, -.02], [1870, -.02], [1880, -.05], [1890, -.1], [1900, 0], [1910, -.15], [1920, -.02], [1930, .05], [1940, .2], [1945, .2], [1950, .1], [1960, .15],
  [1970, .15], [1975, .2], [1980, .35], [1985, .4], [1990, .55], [1995, .6], [2000, .75], [2005, .9], [2010, .95], [2015, 1.1], [2020, 1.2], [2022, 1.3]];
const TJAHR = [[2016, 1.3], [2023, 1.45], [2024, 1.55]]; /* einzelne Rekordjahre (WMO, gerundet) */

const mlJahr = t => { const y = t - .5 - ML0, i = Math.floor(y); if (i < 0) return MLJ[0]; if (i >= MLJ.length - 1) return MLJ[MLJ.length - 1]; return MLJ[i] + (MLJ[i + 1] - MLJ[i]) * (y - i); };
const saison = t => { const m = (t - Math.floor(t)) * 12 - .5, i = Math.floor(m), f = m - i; const a = SAISON[(i + 12) % 12], b = SAISON[(i + 13) % 12]; return a + (b - a) * f; };
const co2ML = t => mlJahr(t) + saison(t);
const co2Lang = j => j < 1958 ? interp(LAW, j) : mlJahr(j + .5);
const ML_START = 1958.2, ML_ENDE = 2025.96;

// ======================================================================================
// Teil 1: Messdaten als Diagramme
// ======================================================================================
const BOX = { x: 104, y: 78, w: 1040, h: 404 };
const FENSTER = { alle: [1956, 2027, 'ganzer Zeitraum'], a: [1957, 1991, '1958–1990'], b: [1989, 2027, '1990–heute'], z: [2019, 2026, '2019–heute'] };
const REIHEN = {
  ml: { knopf: '📈 CO₂ Mauna Loa (seit 1958)', titel: 'CO₂-Gehalt der Luft am Mauna Loa (Hawaii), seit 1958',
    text: 'Seit 1958 wird auf dem Vulkan Mauna Loa (Hawaii, 3400 m hoch) der CO₂-Gehalt der Luft gemessen – weit weg von Städten und Fabriken. Die Kurve steigt jedes Jahr. Dazu schwankt sie im Jahreslauf: Im Frühling und Sommer der Nordhalbkugel nehmen die Pflanzen beim Wachsen CO₂ auf (Minimum im Herbst), im Winter überwiegt die Zersetzung von Laub (Maximum im Mai).' },
  eis: { knopf: '🧊 Eiskerne (800 000 Jahre)', titel: 'CO₂-Gehalt der Luft in den letzten 800 000 Jahren (Eiskerne aus der Antarktis)',
    text: 'Im Eis der Antarktis sind winzige Luftbläschen eingeschlossen – die ältesten sind etwa 800 000 Jahre alt. In den Kaltzeiten (Eiszeiten) lag der CO₂-Gehalt bei etwa 180 ppm, in den Warmzeiten bei etwa 280–300 ppm. Heute sind es über 420 ppm: so viel wie in der ganzen Zeit nicht. Der Anstieg seit 1850 ist im Diagramm nur ein senkrechter Strich, so schnell ging er.' },
  temp: { knopf: '🌡️ Temperatur (seit 1850)', titel: 'Weltweite Mitteltemperatur: Abweichung vom Mittel 1850–1900',
    text: 'Die Kurve zeigt, um wie viel Grad die weltweite Mitteltemperatur über dem Mittel der Jahre 1850–1900 liegt (vor der starken Industrialisierung). Sie ist geglättet (Mittel über 5 Jahre), einzelne Jahre schwanken um etwa ±0,1–0,2 °C. 2024 war das bisher wärmste gemessene Jahr. Das Ziel von Paris (möglichst 1,5 °C) gilt für das Mittel über 20 Jahre.' },
  beide: { knopf: '🔗 CO₂ und Temperatur', titel: 'CO₂-Gehalt und Temperatur seit 1850 im Vergleich',
    text: 'Beide Kurven steigen seit etwa 1950 deutlich an. Dass zwei Kurven zusammen steigen, beweist allein noch keine Ursache. Die Ursache zeigt die Physik: CO₂ hält Wärmestrahlung zurück (Treibhauseffekt, eigener Versuch). Messungen und Rechnungen zeigen: Die Erwärmung seit 1850 ist fast vollständig vom Menschen verursacht.' } };

const achse = (S, xt, yt, fx, fy, o = {}) => { const tx = L.farbe('muted'), gr = dk() ? 'rgba(255,255,255,.08)' : 'rgba(20,30,50,.08)';
  c.strokeStyle = gr; c.lineWidth = 1; for (const v of yt) linie(BOX.x, S.Y(v), BOX.x + BOX.w, S.Y(v)); for (const t of xt) linie(S.X(t), BOX.y, S.X(t), BOX.y + BOX.h);
  c.strokeStyle = L.farbe('field'); c.lineWidth = 1.5; linie(BOX.x, BOX.y + BOX.h, BOX.x + BOX.w, BOX.y + BOX.h); linie(BOX.x, BOX.y, BOX.x, BOX.y + BOX.h);
  for (const v of yt) txt(fy(v), BOX.x - 10, S.Y(v) + 4.5, { px: 13.5, al: 'right', farbe: o.farbeY || tx });
  for (const t of xt) txt(fx(t), S.X(t), BOX.y + BOX.h + 22, { px: 13.5, al: 'center', farbe: tx });
  if (o.ylab) { c.save(); c.translate(BOX.x - 62, BOX.y + BOX.h / 2); c.rotate(-Math.PI / 2); txt(o.ylab, 0, 0, { px: 14, al: 'center', fett: 1, farbe: o.farbeY || L.farbe('text') }); c.restore(); }
  if (o.xlab) txt(o.xlab, BOX.x + BOX.w / 2, BOX.y + BOX.h + 46, { px: 14, al: 'center', fett: 1 }); };
const skala = (x0, x1, y0, y1) => ({ x0, x1, y0, y1, X: t => BOX.x + (t - x0) / (x1 - x0) * BOX.w, Y: v => BOX.y + BOX.h - (v - y0) / (y1 - y0) * BOX.h, T: px => x0 + (px - BOX.x) / BOX.w * (x1 - x0) });
const kurve = (S, f, t0, t1, n, farbe, breite, strich) => { c.beginPath(); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, x = S.X(t), y = S.Y(f(t)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = farbe; c.lineWidth = breite; c.lineJoin = 'round'; c.setLineDash(strich || []); c.stroke(); c.setLineDash([]); };
const flaeche = (S, f, t0, t1, n, y0, f0, f1) => { c.beginPath(); c.moveTo(S.X(t0), S.Y(y0)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; c.lineTo(S.X(t), S.Y(f(t))); } c.lineTo(S.X(t1), S.Y(y0)); c.closePath();
  c.fillStyle = vl(0, BOX.y, 0, BOX.y + BOX.h, [f0, f1]); c.fill(); };
// Ablese-Fähnchen
const fahne = (x, y, zeilen, farbe) => { c.font = fnt(14, 1); const w = Math.max(...zeilen.map((s, i) => { c.font = fnt(i ? 13 : 15, 1); return c.measureText(s).width; })) + 22, hh = 14 + zeilen.length * 19;
  let x0 = x + 14, y0 = y - hh - 12; if (x0 + w > BOX.x + BOX.w) x0 = x - 14 - w; if (y0 < BOX.y - 30) y0 = y + 14;
  c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = dk() ? 'rgba(15,20,30,.95)' : 'rgba(255,255,255,.97)'; rr(x0, y0, w, hh, 9); c.fill(); c.restore();
  c.strokeStyle = farbe; c.lineWidth = 2; rr(x0, y0, w, hh, 9); c.stroke();
  zeilen.forEach((s, i) => txt(s, x0 + 11, y0 + 24 + i * 19, { px: i ? 13 : 15, fett: !i, farbe: i ? L.farbe('muted') : L.farbe('text') })); };
const cursorLinie = (x, y, farbe) => { c.strokeStyle = farbe; c.lineWidth = 1.2; c.setLineDash([5, 4]); linie(x, BOX.y, x, BOX.y + BOX.h); c.setLineDash([]);
  c.fillStyle = farbe; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.strokeStyle = dk() ? '#0f172a' : '#fff'; c.lineWidth = 2; c.stroke(); };
const zeitText = t => { const j = Math.floor(t), m = Math.min(11, Math.floor((t - j) * 12)); return MONAT[m] + ' ' + j; };
const tausend = n => Math.round(n).toLocaleString('de-DE');

const malDaten = S => {
  const R = REIHEN[S.reihe], CO2F = dk() ? '#60a5fa' : '#1d4ed8', TF = dk() ? '#f87171' : '#dc2626';
  karte(10, 10, 1230, 560); txt(R.titel, 30, 44, { px: 19, fett: 1 }); txt('gerundete Richtwerte · ins Diagramm tippen zum Ablesen', 1222, 44, { px: 13, al: 'right', farbe: L.farbe('muted') });
  let ablesen = null; const px = S.cur;
  c.save();
  if (S.reihe === 'ml') {
    const [f0, f1] = FENSTER[S.fenster], t0 = Math.max(f0, ML_START), t1 = Math.min(f1, ML_ENDE);
    let lo = 1e9, hi = -1e9; for (let t = t0; t <= t1; t += 1 / 24) { const v = co2ML(t); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const st = hi - lo > 60 ? 20 : hi - lo > 25 ? 10 : 5, y0 = Math.floor((lo - 2) / st) * st, y1 = Math.ceil((hi + 2) / st) * st, Sk = skala(f0, f1, y0, y1);
    const xt = []; const sx = f1 - f0 > 40 ? 10 : f1 - f0 > 15 ? 5 : 1; for (let t = Math.ceil(f0 / sx) * sx; t <= f1; t += sx) xt.push(t);
    const yt = []; for (let v = y0; v <= y1; v += st) yt.push(v);
    achse(Sk, xt, yt, t => String(t), v => String(v), { ylab: 'CO₂ in ppm (Teilchen pro Million)', xlab: 'Jahr', farbeY: CO2F });
    c.beginPath(); c.rect(BOX.x, BOX.y, BOX.w, BOX.h); c.clip();
    flaeche(Sk, co2ML, t0, t1, Math.round((t1 - t0) * 24), y0, dk() ? 'rgba(96,165,250,.28)' : 'rgba(37,99,235,.18)', 'rgba(37,99,235,0)');
    kurve(Sk, co2ML, t0, t1, Math.round((t1 - t0) * 24), CO2F, 2.2);
    kurve(Sk, mlJahr, Math.max(t0, 1958.5), Math.min(t1, 2025.5), Math.round((t1 - t0) * 4), dk() ? '#e2e8f0' : '#0f172a', 1.6, [7, 5]);
    c.restore(); c.save();
    if (S.fenster === 'z') { for (let j = 2019; j <= 2025; j++) { const tm = j + 4.5 / 12, tn = j + 9.5 / 12; if (tm < t1) txt('Mai ▲', Sk.X(tm), Sk.Y(co2ML(tm)) - 12, { px: 12, al: 'center', farbe: L.farbe('muted'), halo: 1 }); if (tn < t1) txt('▼ Okt.', Sk.X(tn), Sk.Y(co2ML(tn)) + 22, { px: 12, al: 'center', farbe: L.farbe('muted'), halo: 1 }); } }
    // Legende
    const lx = BOX.x + 20, ly = BOX.y + 18; c.strokeStyle = CO2F; c.lineWidth = 2.4; linie(lx, ly, lx + 30, ly); txt('Monatswerte (Jahresmittel + mittlere Jahresschwankung)', lx + 40, ly + 5, { px: 13.5, halo: 1 });
    c.strokeStyle = dk() ? '#e2e8f0' : '#0f172a'; c.lineWidth = 1.6; c.setLineDash([7, 5]); linie(lx, ly + 22, lx + 30, ly + 22); c.setLineDash([]); txt('Jahresmittel', lx + 40, ly + 27, { px: 13.5, halo: 1 });
    if (px != null) { const t = L.clamp(Sk.T(px), t0, t1), v = co2ML(t), x = Sk.X(t), y = Sk.Y(v); cursorLinie(x, y, CO2F);
      ablesen = { t, wert: v, z1: zeitText(t) + ': ' + z(v, 1) + ' ppm', z2: 'Jahresmittel ' + Math.floor(t) + ': ' + z(MLJ[Math.floor(t) - ML0] || mlJahr(t), 1) + ' ppm' + (Math.floor(t) === 2025 ? ' (vorläufig)' : '') };
      fahne(x, y, [ablesen.z1, ablesen.z2], CO2F); }
  } else if (S.reihe === 'eis') {
    const Sk = skala(-800000, 30000, 150, 440), xt = [-800000, -700000, -600000, -500000, -400000, -300000, -200000, -100000, 0], yt = [150, 200, 250, 300, 350, 400];
    achse(Sk, xt, yt, t => t ? tausend(-t) : 'heute', v => String(v), { ylab: 'CO₂ in ppm', xlab: 'Jahre vor heute', farbeY: CO2F });
    c.beginPath(); c.rect(BOX.x, BOX.y, BOX.w, BOX.h); c.clip();
    c.fillStyle = dk() ? 'rgba(148,163,184,.12)' : 'rgba(100,116,139,.1)'; c.fillRect(BOX.x, Sk.Y(300), Sk.X(0) - BOX.x, Sk.Y(180) - Sk.Y(300));
    flaeche(Sk, t => interp(EIS, t), -800000, -200, 800, 150, dk() ? 'rgba(96,165,250,.3)' : 'rgba(37,99,235,.2)', 'rgba(37,99,235,0)');
    kurve(Sk, t => interp(EIS, t), -800000, -200, 800, CO2F, 2.2);
    // Industriezeitalter: Anstieg von 280 auf über 420 ppm in rund 170 Jahren
    const xh = Sk.X(0); c.strokeStyle = TF; c.lineWidth = 4; c.lineCap = 'round'; linie(xh, Sk.Y(280), xh, Sk.Y(427)); c.lineCap = 'butt';
    c.fillStyle = TF; c.beginPath(); c.arc(xh, Sk.Y(427), 6, 0, 7); c.fill();
    c.strokeStyle = dk() ? 'rgba(248,113,113,.6)' : 'rgba(220,38,38,.5)'; c.setLineDash([6, 5]); c.lineWidth = 1.4; linie(BOX.x, Sk.Y(427), xh, Sk.Y(427)); c.setLineDash([]);
    c.restore(); c.save();
    txt('heute: über 420 ppm (gemessen)', Sk.X(0) - 12, Sk.Y(427) - 10, { px: 15, fett: 1, al: 'right', farbe: TF, halo: 1 });
    txt('höchster Wert davor: etwa 300 ppm', Sk.X(-330000), Sk.Y(298) - 14, { px: 13.5, al: 'center', farbe: L.farbe('muted'), halo: 1 });
    txt('Bereich 180–300 ppm', BOX.x + 10, Sk.Y(300) + 18, { px: 13, farbe: L.farbe('muted'), halo: 1 });
    for (const [t, n] of [[-125000, 'Warmzeit'], [-405000, 'Warmzeit'], [-240000, 'Warmzeit']]) txt(n, Sk.X(t), Sk.Y(interp(EIS, t)) - 12, { px: 12.5, al: 'center', farbe: dk() ? '#fca5a5' : '#b91c1c', halo: 1 });
    for (const [t, n] of [[-20000, 'Eiszeit'], [-140000, 'Eiszeit'], [-667000, 'Eiszeit']]) txt(n, Sk.X(t), Sk.Y(interp(EIS, t)) + 22, { px: 12.5, al: 'center', farbe: CO2F, halo: 1 });
    if (px != null) { const t = L.clamp(Sk.T(px), -800000, 0), istHeute = t > -2000, v = istHeute ? 427 : interp(EIS, t), x = Sk.X(t), y = Sk.Y(v); cursorLinie(x, y, istHeute ? TF : CO2F);
      ablesen = { t, wert: v, z1: istHeute ? 'heute: über 420 ppm' : 'vor ' + tausend(Math.round(-t / 1000) * 1000) + ' Jahren: ≈ ' + Math.round(v / 5) * 5 + ' ppm', z2: istHeute ? 'Messung Mauna Loa, Jahresmittel 2024: 424,6 ppm' : v < 215 ? 'Kaltzeit (Eiszeit)' : v > 260 ? 'Warmzeit' : 'Übergang' };
      fahne(x, y, [ablesen.z1, ablesen.z2], istHeute ? TF : CO2F); }
  } else if (S.reihe === 'temp') {
    const Sk = skala(1845, 2028, -.4, 1.8), xt = [1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025], yt = [-.4, 0, .4, .8, 1.2, 1.6];
    achse(Sk, xt, yt, t => String(t), v => (v > 0 ? '+' : v < 0 ? '−' : '±') + z(Math.abs(v), 1) + ' °C', { ylab: 'Abweichung in °C', xlab: 'Jahr', farbeY: TF });
    c.beginPath(); c.rect(BOX.x, BOX.y, BOX.w, BOX.h); c.clip();
    c.strokeStyle = L.farbe('muted'); c.lineWidth = 1.4; linie(BOX.x, Sk.Y(0), BOX.x + BOX.w, Sk.Y(0));
    c.strokeStyle = dk() ? '#fbbf24' : '#d97706'; c.setLineDash([9, 6]); c.lineWidth = 1.6; linie(BOX.x, Sk.Y(1.5), BOX.x + BOX.w, Sk.Y(1.5)); c.setLineDash([]);
    const f = t => interp(TEMP, t);
    c.save(); c.beginPath(); c.rect(BOX.x, BOX.y, BOX.w, Sk.Y(0) - BOX.y); c.clip(); flaeche(Sk, f, 1850, 2022, 344, 0, dk() ? 'rgba(248,113,113,.45)' : 'rgba(220,38,38,.32)', 'rgba(220,38,38,.04)'); c.restore();
    c.save(); c.beginPath(); c.rect(BOX.x, Sk.Y(0), BOX.w, BOX.h); c.clip(); flaeche(Sk, f, 1850, 2022, 344, 0, 'rgba(59,130,246,.3)', 'rgba(59,130,246,.3)'); c.restore();
    kurve(Sk, f, 1850, 2022, 344, TF, 2.6);
    c.restore(); c.save();
    for (const [j, w] of TJAHR) { c.fillStyle = dk() ? '#fecaca' : '#7f1d1d'; c.beginPath(); c.arc(Sk.X(j), Sk.Y(w), 5, 0, 7); c.fill(); c.strokeStyle = TF; c.lineWidth = 2; c.stroke(); }
    txt('2024: ≈ +1,55 °C', Sk.X(2024) - 10, Sk.Y(1.55) - 12, { px: 13, fett: 1, al: 'right', farbe: TF, halo: 1 });
    txt('Paris-Ziel: möglichst unter 1,5 °C (Mittel über 20 Jahre)', BOX.x + 380, Sk.Y(1.5) - 8, { px: 13.5, farbe: dk() ? '#fbbf24' : '#b45309', halo: 1 });
    txt('Mittel 1850–1900 (= 0)', BOX.x + 14, Sk.Y(0) - 8, { px: 13, farbe: L.farbe('muted'), halo: 1 });
    const lx = BOX.x + 20, ly = BOX.y + 18; c.strokeStyle = TF; c.lineWidth = 2.6; linie(lx, ly, lx + 30, ly); txt('geglättet (Mittel über 5 Jahre)', lx + 40, ly + 5, { px: 13.5, halo: 1 });
    c.fillStyle = dk() ? '#fecaca' : '#7f1d1d'; c.beginPath(); c.arc(lx + 15, ly + 24, 5, 0, 7); c.fill(); txt('einzelne Rekordjahre', lx + 40, ly + 29, { px: 13.5, halo: 1 });
    if (px != null) { const t = L.clamp(Sk.T(px), 1850, 2024); let v = f(Math.min(t, 2022)), info = 'geglättet (5-Jahres-Mittel)';
      const rek = TJAHR.find(([j]) => Math.abs(j - t) < .6); if (rek) { v = rek[1]; info = 'einzelnes Jahr (Rekord)'; } else if (t > 2022) info = 'geglättete Kurve endet 2022';
      const x = Sk.X(rek ? rek[0] : t), y = Sk.Y(v); cursorLinie(x, y, TF);
      ablesen = { t, wert: v, z1: Math.round(rek ? rek[0] : t) + ': ≈ ' + (v >= 0 ? '+' : '−') + z(Math.abs(v), 2) + ' °C', z2: info }; fahne(x, y, [ablesen.z1, ablesen.z2], TF); }
  } else {
    const Sk = skala(1845, 2028, 270, 440), St = skala(1845, 2028, -.4, 1.8), xt = [1850, 1875, 1900, 1925, 1950, 1975, 2000, 2025], yt = [280, 310, 340, 370, 400, 430];
    achse(Sk, xt, yt, t => String(t), v => String(v), { ylab: 'CO₂ in ppm', xlab: 'Jahr', farbeY: CO2F });
    for (const v of [0, .4, .8, 1.2, 1.6]) txt((v > 0 ? '+' : '±') + z(v, 1) + ' °C', BOX.x + BOX.w + 10, St.Y(v) + 4.5, { px: 13.5, farbe: TF });
    c.save(); c.translate(BOX.x + BOX.w + 82, BOX.y + BOX.h / 2); c.rotate(Math.PI / 2); txt('Temperaturabweichung in °C', 0, 0, { px: 14, al: 'center', fett: 1, farbe: TF }); c.restore();
    c.beginPath(); c.rect(BOX.x, BOX.y, BOX.w, BOX.h); c.clip();
    kurve(St, t => interp(TEMP, t), 1850, 2022, 344, TF, 2.6);
    kurve(Sk, co2Lang, 1850, 2025, 350, CO2F, 2.8);
    c.restore(); c.save();
    const lx = BOX.x + 20, ly = BOX.y + 18; c.strokeStyle = CO2F; c.lineWidth = 2.8; linie(lx, ly, lx + 30, ly); txt('CO₂ (bis 1958 Eiskern, danach Mauna Loa, Jahresmittel)', lx + 40, ly + 5, { px: 13.5, halo: 1 });
    c.strokeStyle = TF; c.lineWidth = 2.6; linie(lx, ly + 22, lx + 30, ly + 22); txt('Temperaturabweichung (geglättet)', lx + 40, ly + 27, { px: 13.5, halo: 1 });
    if (px != null) { const t = L.clamp(Sk.T(px), 1850, 2024), v = co2Lang(t), w = interp(TEMP, Math.min(t, 2022)), x = Sk.X(t); cursorLinie(x, Sk.Y(v), CO2F);
      c.fillStyle = TF; c.beginPath(); c.arc(x, St.Y(w), 6.5, 0, 7); c.fill(); c.strokeStyle = dk() ? '#0f172a' : '#fff'; c.lineWidth = 2; c.stroke();
      ablesen = { t, wert: v, z1: Math.round(t) + ': CO₂ ≈ ' + Math.round(v) + ' ppm', z2: 'Temperatur ≈ ' + (w >= 0 ? '+' : '−') + z(Math.abs(w), 1) + ' °C' + (t > 2022 ? ' (Kurve bis 2022)' : '') }; fahne(x, Math.min(Sk.Y(v), St.Y(w)), [ablesen.z1, ablesen.z2], CO2F); }
  }
  c.restore();
  ziel('diagramm', BOX.x - 10, BOX.y - 30, BOX.w + 20, BOX.h + 40);
  // Infoband unten
  karte(10, 582, 1230, 178);
  txt('Abgelesen', 30, 612, { px: 15, fett: 1, farbe: L.farbe('muted') });
  if (ablesen) { txt(ablesen.z1, 30, 646, { px: 22, fett: 1 }); txt(ablesen.z2, 30, 674, { px: 15, farbe: L.farbe('muted') }); }
  else txt('Tippe ins Diagramm!', 30, 646, { px: 20, fett: 1, farbe: L.farbe('muted') });
  if (S.reihe === 'ml') { const d = MLJ[MLJ.length - 2] - MLJ[2]; txt(`1960: ${z(MLJ[2], 1)} ppm → 2024: ${z(MLJ[MLJ.length - 2], 1)} ppm`, 30, 712, { px: 14.5, fett: 1 }); txt(`Zunahme ≈ ${z(d, 0)} ppm (≈ +${z(d / MLJ[2] * 100, 0)} %)`, 30, 734, { px: 14.5 }); }
  if (S.reihe === 'eis') { txt('Kaltzeiten ≈ 180 ppm · Warmzeiten ≈ 280–300 ppm', 30, 712, { px: 14.5, fett: 1 }); txt('heute über 420 ppm', 30, 734, { px: 14.5, farbe: TF, fett: 1 }); }
  if (S.reihe === 'temp' || S.reihe === 'beide') { txt('Erwärmung 1850–1900 → 2015–2024: ≈ +1,2 °C', 30, 712, { px: 14.5, fett: 1 }); txt('Rekordjahr 2024: ≈ +1,55 °C', 30, 734, { px: 14.5 }); }
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; linie(470, 598, 470, 744);
  umbruch(R.text, 492, 612, 730, 21, { px: 14.5 });
  return ablesen;
};

// ======================================================================================
// Landschafts-Bausteine (Licht von oben links, weiche Schatten)
// ======================================================================================
const dunkler = (hex, f) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`; };
const nacht = hex => dk() ? dunkler(hex, .62) : hex; /* im dunklen Design Landschaft etwas abgedunkelt */
const himmel = (x, y, w, hh, sturm) => { c.fillStyle = vl(0, y, 0, y + hh, sturm ? (dk() ? ['#1b2330', '#2b3442', '#3d4552'] : ['#59646f', '#7d8790', '#a3abb1'])
  : dk() ? ['#0f1a2b', '#1c2f49', '#33506f'] : ['#5f9fd6', '#a5cbec', '#e4eef6']); c.fillRect(x, y, w, hh); };
const wolke = (x, y, s, a = .9, grau) => { const hell = grau ? (dk() ? '#6b7280' : '#9ca3af') : (dk() ? '#8796ab' : '#ffffff'), sch = grau ? (dk() ? '#374151' : '#6b7280') : (dk() ? '#566478' : '#c9d6e3');
  c.save(); c.globalAlpha = a; const teile = [[-1.1, .15, .55], [-.55, -.2, .75], [.1, -.38, .9], [.75, -.12, .7], [1.2, .18, .5], [0, .2, .8]];
  for (const [dx, dy, r] of teile) { c.fillStyle = rgr(x + (dx - .25 * r) * 40 * s, y + (dy - .35 * r) * 40 * s, 2, r * 46 * s, [hell, hell, sch]); c.beginPath(); c.arc(x + dx * 40 * s, y + dy * 40 * s, r * 40 * s, 0, 7); c.fill(); }
  c.fillStyle = sch; c.globalAlpha = a * .5; c.beginPath(); c.ellipse(x, y + 26 * s, 62 * s, 9 * s, 0, 0, 7); c.fill(); c.restore(); };
// Laubbaum: Krone aus Ballen in drei Tönen, Stamm mit Lichtkante
const laubbaum = (x, gy, s, o = {}) => { const r = zuf(Math.round(x * 13 + gy)), f = o.farben || (dk() ? ['#173d22', '#24592f', '#3f7d45'] : ['#2a5e2f', '#3f8541', '#6fb35c']);
  M.schatten(c, x + 6 * s, gy + 1, 46 * s, 7 * s, .28);
  c.fillStyle = vl(x - 3 * s, 0, x + 3 * s, 0, [dk() ? '#3b2a1c' : '#5d4027', dk() ? '#5a4330' : '#8a6542']); c.beginPath(); c.moveTo(x - 3.2 * s, gy); c.lineTo(x - 2 * s, gy - 30 * s); c.lineTo(x + 2 * s, gy - 30 * s); c.lineTo(x + 3.2 * s, gy); c.closePath(); c.fill();
  const ballen = []; for (let i = 0; i < 11; i++) { const a = r() * Math.PI * 2, d = r() * 13 * s; ballen.push([x + Math.cos(a) * d * 1.2, gy - 44 * s + Math.sin(a) * d * .9, (9 + r() * 6) * s]); }
  for (const [bx, by, br] of ballen) { c.fillStyle = f[0]; c.beginPath(); c.arc(bx + 2 * s, by + 2 * s, br, 0, 7); c.fill(); }
  for (const [bx, by, br] of ballen) { c.fillStyle = rgr(bx - br * .4, by - br * .45, br * .1, br * 1.1, [f[2], f[1], f[0]]); c.beginPath(); c.arc(bx, by, br * .92, 0, 7); c.fill(); } };
// Nadelbaum (Fichte): gestufte Äste, Schattenseite rechts
const nadelbaum = (x, gy, s, o = {}) => { const f = o.farben || (dk() ? ['#0f2e1c', '#174028', '#2b5e3b'] : ['#173f27', '#215634', '#3c7a4c']); M.schatten(c, x + 5 * s, gy + 1, 30 * s, 6 * s, .26);
  c.fillStyle = dk() ? '#3b2a1c' : '#5d4027'; c.fillRect(x - 1.6 * s, gy - 8 * s, 3.2 * s, 8 * s);
  for (let i = 0; i < 6; i++) { const yb = gy - 6 * s - i * 9 * s, b = (15 - i * 2.2) * s, hh = 14 * s; c.fillStyle = f[0]; c.beginPath(); c.moveTo(x - b, yb); c.quadraticCurveTo(x - b * .3, yb - hh * .3, x, yb - hh); c.quadraticCurveTo(x + b * .3, yb - hh * .3, x + b, yb); c.quadraticCurveTo(x, yb + 3 * s, x - b, yb); c.fill();
    c.fillStyle = vl(x - b, 0, x + b * .4, 0, [f[2], f[1]]); c.beginPath(); c.moveTo(x - b, yb); c.quadraticCurveTo(x - b * .3, yb - hh * .3, x, yb - hh); c.lineTo(x + b * .15, yb + 1 * s); c.quadraticCurveTo(x - b * .4, yb + 2.4 * s, x - b, yb); c.fill(); } };
// Wohnhaus mit Satteldach (Giebelseite zum Betrachter)
const haus = (x, gy, w, hh, o = {}) => { const wand = nacht(o.wand || '#e9dcc6'), dach = nacht(o.dach || '#9a3b26'), dh = w * .5; M.schatten(c, x + w * .55, gy + 1, w * 1.5, 7, .25);
  c.fillStyle = vl(x, 0, x + w, 0, [wand, dunkler(o.wand || '#e9dcc6', dk() ? .5 : .82)]); c.fillRect(x, gy - hh, w, hh);
  c.fillStyle = vl(0, gy - hh - dh, 0, gy - hh, [dunkler(o.dach || '#9a3b26', dk() ? .75 : 1.15), dach]); c.beginPath(); c.moveTo(x - 3, gy - hh + 1); c.lineTo(x + w / 2, gy - hh - dh); c.lineTo(x + w + 3, gy - hh + 1); c.closePath(); c.fill();
  c.fillStyle = dk() ? '#f5d78a' : '#bcd8ec'; const fw = w * .2; c.fillRect(x + w * .18, gy - hh * .72, fw, hh * .3); c.fillRect(x + w * .62, gy - hh * .72, fw, hh * .3);
  c.fillStyle = dk() ? '#3b2a1c' : '#6b4a2e'; c.fillRect(x + w * .42, gy - hh * .5, w * .16, hh * .5); };
// Pkw in Seitenansicht (Fahrtrichtung dir = 1 nach rechts)
const auto = (x, gy, s, farbe, dir = 1) => { c.save(); c.translate(x, gy); c.scale(dir * s, s); M.schatten(c, 0, 0, 50, 5, .3);
  c.fillStyle = vl(0, -16, 0, -3, [dunkler(farbe, 1.25), farbe, dunkler(farbe, .7)]); c.beginPath(); c.moveTo(-22, -4); c.lineTo(-22, -10); c.quadraticCurveTo(-21, -12, -17, -12.5); c.lineTo(-11, -13); c.lineTo(-6, -19); c.lineTo(7, -19);
  c.lineTo(13, -13); c.lineTo(20, -12); c.quadraticCurveTo(23, -11, 23, -7); c.lineTo(23, -4); c.closePath(); c.fill();
  c.fillStyle = dk() ? '#25384d' : '#9cc3dc'; c.beginPath(); c.moveTo(-9.5, -13); c.lineTo(-5.4, -17.6); c.lineTo(.4, -17.6); c.lineTo(.4, -13); c.closePath(); c.fill(); c.beginPath(); c.moveTo(2, -13); c.lineTo(2, -17.6); c.lineTo(6.4, -17.6); c.lineTo(11, -13); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-20, -11.5, 40, 1); c.fillStyle = '#fde68a'; c.fillRect(21, -10, 2, 2);
  for (const rx of [-13, 13]) { c.fillStyle = '#16181c'; c.beginPath(); c.arc(rx, -4, 4.6, 0, 7); c.fill(); c.fillStyle = vl(rx - 3, -7, rx + 3, -1, ['#d1d5db', '#6b7280']); c.beginPath(); c.arc(rx, -4, 2.3, 0, 7); c.fill(); }
  c.restore(); };
// Rind (Hausrind, Milchrasse) in Seitenansicht, grasend oder stehend; Länge Brust–Sitzbein ≈ 46·s
const kuh = (x, gy, s, dir = 1, grasen = false) => { c.save(); c.translate(x, gy); c.scale(dir * s, s); M.schatten(c, 0, 0, 64, 6, .28);
  const fell = dk() ? '#9a9286' : '#f2efe8', fleck = dk() ? '#141414' : '#1f1d1b', bein = (x0, x1, x2, w0, w1) => { c.fillStyle = vl(x0 - 3, 0, x0 + 3, 0, [fell, dunkler(dk() ? '#9a9286' : '#f2efe8', .78)]); c.beginPath(); c.moveTo(x0 - w0, -24); c.lineTo(x0 + w0, -24); c.lineTo(x1 + w1, -10); c.lineTo(x2 + w1 * .8, -1.5); c.lineTo(x2 - w1 * .8, -1.5); c.lineTo(x1 - w1, -10); c.closePath(); c.fill(); c.fillStyle = '#2b2622'; c.fillRect(x2 - 2.2, -2.5, 4.4, 2.5); };
  bein(-17, -19, -17.5, 3.4, 2); bein(14, 14.5, 15, 3, 1.9); /* hintere Beine auf der abgewandten Seite (dunkler gezeichnet) */
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-21, -24, 40, 1);
  const rumpf = () => { c.beginPath(); c.moveTo(-23, -36); c.quadraticCurveTo(-21, -41, -14, -40.5); c.quadraticCurveTo(-2, -39, 6, -40); c.quadraticCurveTo(15, -42, 19, -40); c.quadraticCurveTo(24, -36, 24, -29);
    c.quadraticCurveTo(23, -23, 18, -22); c.quadraticCurveTo(2, -20, -12, -22); c.quadraticCurveTo(-21, -22.5, -23.5, -27); c.quadraticCurveTo(-24.5, -32, -23, -36); c.closePath(); };
  rumpf(); c.fillStyle = vl(0, -42, 0, -21, [dk() ? '#b5ac9f' : '#ffffff', fell, dunkler(dk() ? '#9a9286' : '#f2efe8', .8)]); c.fill();
  c.save(); rumpf(); c.clip(); c.fillStyle = fleck; c.beginPath(); c.ellipse(-8, -34, 9, 6, .3, 0, 7); c.fill(); c.beginPath(); c.ellipse(10, -38, 7, 4, -.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(-20, -29, 4, 6, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-25, -26, 50, 6); c.restore();
  c.fillStyle = dk() ? '#b88b86' : '#e9b8b0'; c.beginPath(); c.ellipse(-10, -21.5, 5, 3, 0, 0, 7); c.fill(); /* Euter */
  bein(-15, -18, -15, 3.6, 2.1); bein(16, 16.5, 17.5, 3.2, 2); /* vordere Beine */
  c.strokeStyle = fell; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-23, -36); c.quadraticCurveTo(-26, -28, -25, -14); c.stroke(); c.fillStyle = fleck; c.beginPath(); c.ellipse(-25, -13, 1.6, 3, 0, 0, 7); c.fill(); /* Schwanz */
  // Hals (beim Grasen gesenkt) und langer, keilförmiger Kopf: breite Stirn, schmale Nasenpartie, Flotzmaul
  const kx = grasen ? 31 : 30, ky = grasen ? -19 : -40, wk = grasen ? 1.3 : .55;
  c.fillStyle = vl(0, -42, 0, -18, [fell, dunkler(dk() ? '#9a9286' : '#f2efe8', .84)]); c.beginPath(); c.moveTo(15, -41); c.quadraticCurveTo(24, -42.5, kx + 1, ky - 3); c.lineTo(kx + 3, ky + 3); c.quadraticCurveTo(24, -25, 19, -23); c.closePath(); c.fill();
  c.save(); c.translate(kx, ky); c.rotate(wk); c.fillStyle = fleck; c.beginPath(); c.moveTo(-1, -4.6); c.quadraticCurveTo(6, -4.2, 13, -2.6); c.quadraticCurveTo(16, -1.4, 16.2, .8); c.quadraticCurveTo(15.6, 3.2, 13, 3.4); c.quadraticCurveTo(8, 4.4, 3, 4.8); c.quadraticCurveTo(-1.5, 4, -2, .5); c.closePath(); c.fill();
  c.fillStyle = fell; c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(7, -3.2, 12.5, -1.8); c.lineTo(12.5, -.6); c.quadraticCurveTo(7, -1.4, .5, -1); c.closePath(); c.fill(); /* weiße Blesse */
  c.fillStyle = dk() ? '#6b5652' : '#d9aaa2'; c.beginPath(); c.ellipse(15, .9, 1.6, 2.4, 0, 0, 7); c.fill(); /* Flotzmaul */
  c.fillStyle = fleck; c.beginPath(); c.moveTo(.5, -3); c.quadraticCurveTo(-4, -6.5, -6.5, -4.2); c.quadraticCurveTo(-4, -2.4, .5, -1.4); c.closePath(); c.fill(); /* Ohr */
  c.restore(); c.restore(); };
// Schaf (Deichschaf) in Seitenansicht; Länge ≈ 30·s
const schaf = (x, gy, s, dir = 1) => { c.save(); c.translate(x, gy); c.scale(dir * s, s); M.schatten(c, 0, 0, 34, 4, .26); const wolle = dk() ? '#a39d92' : '#f1ece0', sch = dk() ? '#6e685f' : '#cfc7b6';
  c.fillStyle = '#2b2724'; for (const bx of [-9, -6, 7, 10]) c.fillRect(bx, -10, 1.8, 10);
  const r = zuf(Math.round(x * 7)); c.fillStyle = sch; c.beginPath(); c.ellipse(0, -15, 15, 7.5, 0, 0, 7); c.fill();
  for (let i = 0; i < 10; i++) { const bx = -12 + i * 2.6, by = -18 + r() * 5; c.fillStyle = rgr(bx - 1.5, by - 2, .5, 5.5, [wolle, wolle, sch]); c.beginPath(); c.arc(bx, by, 4.2, 0, 7); c.fill(); }
  c.fillStyle = '#2b2724'; c.beginPath(); c.moveTo(12, -19); c.quadraticCurveTo(19, -21, 21, -15); c.quadraticCurveTo(20, -12.5, 17, -12.5); c.quadraticCurveTo(13, -14, 12, -16); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(13.5, -20, 2.6, 1.1, -.5, 0, 7); c.fill(); c.restore(); };
// Naturzug-Kühlturm (Profil einer Hyperbel), Licht von links
const kuehlturm = (x, gy, w, hh) => { const pt = [[x, gy], [x + w * .17, gy - hh * .62], [x + w * .2, gy - hh], [x + w * .8, gy - hh], [x + w * .83, gy - hh * .62], [x + w, gy]];
  c.fillStyle = vl(x, 0, x + w, 0, dk() ? ['#8f969f', '#6b727b', '#3f454d'] : ['#e7e5e0', '#c6c3bc', '#8f8b84']); c.beginPath(); c.moveTo(pt[0][0], pt[0][1]); c.quadraticCurveTo(pt[1][0], pt[1][1], pt[2][0], pt[2][1]); c.lineTo(pt[3][0], pt[3][1]);
  c.quadraticCurveTo(pt[4][0], pt[4][1], pt[5][0], pt[5][1]); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 2, gy - 8, w - 4, 8); };
const dampf = (x, y, s, t, grau) => { for (let i = 0; i < 7; i++) { const p = ((t * .12 + i / 7) % 1), r = (10 + p * 34) * s, a = (1 - p) * .55;
  c.fillStyle = grau ? `rgba(${dk() ? '120,125,135' : '150,150,150'},${a * .7})` : `rgba(${dk() ? '190,200,215' : '255,255,255'},${a})`; c.beginPath(); c.arc(x + p * 60 * s + Math.sin(i * 2.1 + t) * 4, y - p * 70 * s, r, 0, 7); c.fill(); } };
// breiter Mengenpfeil mit fließenden Teilchen
const mengenpfeil = (p, b, farbe, hell, o = {}) => { c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; const n = p.length, [xa, ya] = p[n - 2], [xe, ye] = p[n - 1], w = Math.atan2(ye - ya, xe - xa), kopf = Math.max(12, b * 1.15);
  const ende = [xe - Math.cos(w) * kopf * .6, ye - Math.sin(w) * kopf * .6], q = p.slice(0, -1).concat([ende]);
  c.globalAlpha = o.alpha || .92; weich(q); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = b + 3; c.stroke(); weich(q); c.strokeStyle = farbe; c.lineWidth = b; c.stroke();
  weich(q); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = Math.max(1, b * .3); c.stroke();
  if (o.fluss !== false) { weich(q); c.setLineDash([Math.max(3, b * .3), Math.max(10, b * .9)]); c.lineDashOffset = -T * 40; c.strokeStyle = hell; c.lineWidth = Math.max(1.5, b * .3); c.stroke(); c.setLineDash([]); }
  pfeilSpitze(ende[0], ende[1], w, kopf * 1.05, 'rgba(0,0,0,.35)'); pfeilSpitze(ende[0] - Math.cos(w), ende[1] - Math.sin(w), w, kopf * .95, farbe); c.restore(); };

// ======================================================================================
// Teil 2: Kohlenstoffkreislauf – Quellen und Senken
// ======================================================================================
const KREIS = {
  fossil: { titel: 'Fossile Brennstoffe und Zement: ≈ 10 Gt C pro Jahr', farbe: '#dc2626',
    text: 'Kohle, Erdöl und Erdgas sind vor Jahrmillionen aus Pflanzen und Plankton entstanden. Beim Verbrennen in Kraftwerken, Heizungen, Autos, Flugzeugen und Fabriken wird ihr Kohlenstoff als CO₂ frei – in wenigen Jahrzehnten, was in Jahrmillionen gespeichert wurde. Dazu kommt CO₂ aus der Zementherstellung. Das ist die größte Quelle.' },
  rodung: { titel: 'Waldrodung (Landnutzung): ≈ 1 Gt C pro Jahr', farbe: '#ea580c',
    text: 'Wird Wald gerodet und verbrannt – vor allem in den Tropen für Weiden und Felder –, gelangt der Kohlenstoff aus Holz und Boden als CO₂ in die Luft. Außerdem fehlt danach der Wald, der CO₂ aufnehmen würde. Auch trockengelegte Moore geben CO₂ ab (in Deutschland rund 7 % aller Treibhausgase).' },
  methan: { titel: 'Landwirtschaft: Methan (CH₄) ≈ 0,15 Gt C pro Jahr', farbe: '#d97706',
    text: 'Rinder und andere Wiederkäuer bilden bei der Verdauung Methan, dazu kommen Reisfelder, Gülle und Mülldeponien. In Kohlenstoff gerechnet ist das wenig. Aber Methan hält Wärmestrahlung viel stärker zurück als CO₂ – über 100 Jahre gerechnet etwa 28-mal so stark. Methan ist nach CO₂ das wichtigste vom Menschen freigesetzte Treibhausgas.' },
  atmos: { titel: 'Atmosphäre: ≈ 900 Gt C, jedes Jahr ≈ 5 Gt C mehr', farbe: '#64748b',
    text: 'Die Luft enthält heute rund 900 Gt Kohlenstoff als CO₂ (vor der Industrialisierung etwa 590 Gt). Von den ≈ 11 Gt C, die der Mensch jedes Jahr freisetzt, bleibt knapp die Hälfte in der Luft: Der CO₂-Gehalt steigt um gut 2 ppm pro Jahr (1 ppm ≈ 2,1 Gt C).' },
  pflanzen: { titel: 'Pflanzen und Wälder nehmen ≈ 3 Gt C pro Jahr zusätzlich auf', farbe: '#16a34a',
    text: 'Pflanzen bauen bei der Fotosynthese aus CO₂ und Wasser Zucker und Holz auf. Weil mehr CO₂ in der Luft ist, wachsen viele Wälder etwas stärker und speichern zusätzlich etwa 3 Gt C pro Jahr. Diese Senke ist nicht sicher: Dürren, Waldbrände und Schädlinge können sie schwächen. Pflanzen auf der Erde speichern zusammen rund 450 Gt C.' },
  boden: { titel: 'Boden: großer Speicher, ≈ 1700 Gt C', farbe: '#92400e',
    text: 'Abgestorbene Blätter und Wurzeln werden zu Humus. Böden speichern etwa doppelt so viel Kohlenstoff wie die Luft – Moore besonders viel. Bodenlebewesen zersetzen den Humus und geben dabei CO₂ ab (Bodenatmung). Wärmere Böden und trockengelegte Moore geben mehr CO₂ ab. Der Boden gehört zur Senke „Land“ (zusammen mit den Pflanzen).' },
  ozean: { titel: 'Ozean nimmt ≈ 3 Gt C pro Jahr zusätzlich auf', farbe: '#2563eb',
    text: 'CO₂ löst sich im Meerwasser, ein Teil bildet Kohlensäure. Plankton baut Kohlenstoff ein und sinkt nach dem Absterben in die Tiefe. Das Meer speichert insgesamt rund 38 000 Gt C. Folge der Aufnahme: Das Meerwasser wird saurer – das schadet Korallen, Muscheln und Kalkalgen. Warmes Wasser kann weniger CO₂ lösen.' },
  natur: { titel: 'Natürlicher Austausch: groß, aber etwa ausgeglichen', farbe: '#94a3b8',
    text: 'Pflanzen nehmen jedes Jahr rund 120 Gt C durch Fotosynthese auf; ungefähr genauso viel geben Atmung und Zersetzung wieder ab. Zwischen Meer und Luft werden jährlich rund 80 Gt C in beide Richtungen ausgetauscht. Ohne den Menschen war dieser Kreislauf über Jahrtausende fast im Gleichgewicht – die zusätzlichen ≈ 11 Gt C bringen ihn aus dem Gleichgewicht.' },
  fossillager: { titel: 'Fossile Lagerstätten: Kohle, Erdöl, Erdgas', farbe: '#44403c',
    text: 'Kohle entstand aus Sumpfwäldern, Erdöl und Erdgas aus Plankton am Meeresgrund – über viele Millionen Jahre unter Luftabschluss, Druck und Wärme. Ohne den Menschen bliebe dieser Kohlenstoff im Gestein. Durch Abbau und Verbrennung kommt er in kurzer Zeit in die Luft.' } };
const BOD = x => 334 + Math.sin(x * .013) * 3 + Math.sin(x * .041 + 1) * 1.6;   /* Geländeoberfläche an Land */
const KUESTE = 905, MEER_Y = 350;
const meeresgrund = x => x < KUESTE ? BOD(x) : x < 1010 ? MEER_Y + (x - KUESTE) * 1.75 + Math.sin(x * .05) * 2 : 534 + Math.sin(x * .03) * 3;

const malKreis = S => {
  bildfeld(10, 10, 1230, 560, () => {
    himmel(10, 10, 1230, 340);
    wolke(150, 70, .8, .75); wolke(1080, 95, .9, .7); wolke(620, 175, .55, .5);
    // Untergrund an Land: Humus, Unterboden, Gestein mit Kohleflöz und Erdöl-/Erdgas-Lagerstätte
    c.beginPath(); c.moveTo(10, BOD(10)); for (let x = 10; x <= 1240; x += 6) c.lineTo(x, meeresgrund(x)); c.lineTo(1240, 570); c.lineTo(10, 570); c.closePath();
    c.save(); c.clip();
    c.fillStyle = vl(0, 330, 0, 570, dk() ? ['#3b3128', '#3a3a38', '#2f2f30'] : ['#8a6a4a', '#9b958c', '#7e7a74']); c.fillRect(10, 320, 1230, 260);
    c.fillStyle = vl(0, 330, 0, 352, dk() ? ['#2a2017', '#3a2c20'] : ['#3f2a19', '#6a4b30']); c.beginPath(); c.moveTo(10, BOD(10)); for (let x = 10; x <= KUESTE; x += 6) c.lineTo(x, BOD(x)); for (let x = KUESTE; x >= 10; x -= 6) c.lineTo(x, BOD(x) + 16); c.fill();
    c.fillStyle = dk() ? '#5a4632' : '#a7825a'; c.beginPath(); for (let x = 10; x <= KUESTE; x += 6) c.lineTo(x, BOD(x) + 16); for (let x = KUESTE; x >= 10; x -= 6) c.lineTo(x, BOD(x) + 62); c.fill();
    const r = zuf(7); c.strokeStyle = dk() ? 'rgba(0,0,0,.35)' : 'rgba(60,50,40,.25)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = 410 + i * 18; c.beginPath(); for (let x = 10; x < KUESTE + 80; x += 20) c.lineTo(x, y + Math.sin(x * .01 + i) * 4); c.stroke(); }
    for (let i = 0; i < 260; i++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.12)'; c.fillRect(10 + r() * 900, 350 + r() * 210, 2, 1.5); }
    // Wurzeln unter Wald und Wiese
    c.strokeStyle = dk() ? 'rgba(120,90,60,.7)' : 'rgba(90,60,35,.7)'; c.lineWidth = 1.2; for (let i = 0; i < 22; i++) { const x = 720 + i * 8 + r() * 4; c.beginPath(); c.moveTo(x, BOD(x)); c.quadraticCurveTo(x + (r() - .5) * 14, BOD(x) + 14, x + (r() - .5) * 18, BOD(x) + 24 + r() * 16); c.stroke(); }
    // Kohleflöz
    c.fillStyle = vl(0, 468, 0, 494, ['#1c1917', '#0c0a09', '#292524']); c.beginPath(); c.moveTo(10, 470); for (let x = 10; x <= 660; x += 10) c.lineTo(x, 470 + Math.sin(x * .012) * 5 - (x > 560 ? (x - 560) * .12 : 0));
    for (let x = 660; x >= 10; x -= 10) c.lineTo(x, 492 + Math.sin(x * .012) * 5 - (x > 560 ? (x - 560) * .2 : 0)); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 70; i++) c.fillRect(20 + r() * 620, 474 + r() * 14, 3, 1);
    // Erdöl und Erdgas unter einer Gesteinskuppel
    c.fillStyle = vl(0, 430, 0, 572, dk() ? ['#5d5853', '#45413d'] : ['#9a948c', '#7c766e']); c.beginPath(); c.moveTo(650, 572); c.quadraticCurveTo(790, 350, 930, 572); c.closePath(); c.fill(); /* dichtes Deckgestein */
    c.save(); c.beginPath(); c.moveTo(676, 572); c.quadraticCurveTo(790, 382, 904, 572); c.closePath(); c.clip();
    c.fillStyle = vl(0, 500, 0, 560, ['#4a3420', '#21170d']); c.fillRect(670, 430, 240, 145); /* Erdöl im porösen Speichergestein */
    c.fillStyle = dk() ? '#8a8676' : '#d8d3bd'; c.fillRect(670, 430, 240, 70); /* Erdgas oben */
    c.fillStyle = dk() ? '#2f4554' : '#5d7f93'; c.fillRect(670, 546, 240, 30); /* Salzwasser unten */
    const rs = zuf(19); c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 120; i++) c.fillRect(680 + rs() * 220, 440 + rs() * 130, 1.5, 1.5); c.restore();
    c.restore();
    txt('Kohle', 560, 488, { px: 13, fett: 1, farbe: '#e7e5e4', halo: 2 }); txt('Erdgas', 790, 494, { px: 12.5, fett: 1, al: 'center', farbe: '#1c1917' }); txt('Erdöl', 790, 528, { px: 12.5, fett: 1, al: 'center', farbe: '#f5e6d3' });
    txt('Humus', 640, BOD(640) + 12, { px: 11.5, farbe: '#f5e6d3', halo: 2 }); txt('Unterboden', 640, BOD(640) + 40, { px: 11.5, farbe: '#f5e6d3', halo: 2 }); txt('Gestein', 640, 440, { px: 11.5, farbe: '#f5e6d3', halo: 2 });
    // Meer im Schnitt
    c.beginPath(); c.moveTo(KUESTE - 6, MEER_Y); for (let x = KUESTE - 6; x <= 1240; x += 6) c.lineTo(x, MEER_Y + Math.sin(x * .06 + T * 1.5) * 1.5); for (let x = 1240; x >= KUESTE - 6; x -= 6) c.lineTo(x, Math.max(MEER_Y, meeresgrund(x))); c.closePath();
    c.fillStyle = vl(0, MEER_Y, 0, 560, dk() ? ['#1d5a80', '#0f3552', '#081f33'] : ['#3b8fc4', '#1f5f91', '#0f3a60']); c.fill();
    c.fillStyle = dk() ? '#5c5340' : '#c9b78f'; c.beginPath(); for (let x = KUESTE; x <= 1240; x += 6) c.lineTo(x, meeresgrund(x)); c.lineTo(1240, 572); c.lineTo(KUESTE, 572); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = KUESTE + 10; x < 1240; x += 6) c.lineTo(x, MEER_Y + 3 + i * 6 + Math.sin(x * .05 + T * 2 + i) * 1.2); c.stroke(); }
    const rp = zuf(31); for (let i = 0; i < 60; i++) { const px = 940 + rp() * 290, py = MEER_Y + 8 + rp() * 50, ph = T * .3 + rp() * 6; c.fillStyle = `rgba(160,230,180,${.35 + .25 * Math.sin(ph)})`; c.beginPath(); c.arc(px, py + Math.sin(ph) * 2, 1.4, 0, 7); c.fill(); } /* Plankton */
    for (let i = 0; i < 14; i++) { const p = (T * .03 + i / 14) % 1, px = 960 + (i * 37) % 260, py = MEER_Y + 60 + p * 150; c.fillStyle = `rgba(230,240,250,${.5 * (1 - p)})`; c.beginPath(); c.arc(px, py, 1.6, 0, 7); c.fill(); } /* absinkende Reste */
    txt('Plankton', 1150, MEER_Y + 30, { px: 12, farbe: '#d1fae5', halo: 2 }); txt('Reste sinken ab', 1150, MEER_Y + 150, { px: 12, farbe: '#dbeafe', halo: 2 });
    // Gelände-Oberfläche mit Gras; Strand
    c.fillStyle = vl(0, 326, 0, 342, dk() ? ['#3d5a2a', '#2a4020'] : ['#79a64b', '#527f31']); c.beginPath(); for (let x = 10; x <= KUESTE - 20; x += 6) c.lineTo(x, BOD(x) - 2.5); for (let x = KUESTE - 20; x >= 10; x -= 6) c.lineTo(x, BOD(x) + 3); c.fill();
    c.fillStyle = dk() ? '#7c6a48' : '#e2cf9c'; c.beginPath(); c.moveTo(KUESTE - 40, BOD(KUESTE - 40)); c.lineTo(KUESTE + 6, MEER_Y + 1); c.lineTo(KUESTE - 40, BOD(KUESTE - 40) + 6); c.fill();
    // Rodungsfläche: brauner Boden, Baumstümpfe, Brand
    c.fillStyle = dk() ? '#4a3626' : '#8b6a45'; c.beginPath(); for (let x = 395; x <= 545; x += 6) c.lineTo(x, BOD(x) - 2); for (let x = 545; x >= 395; x -= 6) c.lineTo(x, BOD(x) + 3); c.fill();
    // ---- Kraftwerk, Stadt, Straße (links) ----
    kuehlturm(40, BOD(70), 92, 148); dampf(86, BOD(86) - 152, 1.1, T);
    c.fillStyle = vl(140, 0, 240, 0, dk() ? ['#6b7280', '#4b5563'] : ['#c7c9cc', '#9ca3af']); c.fillRect(140, BOD(190) - 64, 100, 64); c.fillStyle = dk() ? '#374151' : '#6b7280'; c.fillRect(140, BOD(190) - 70, 100, 7);
    c.fillStyle = dk() ? '#1f2937' : '#475569'; for (let i = 0; i < 6; i++) c.fillRect(150 + i * 15, BOD(190) - 52, 8, 16);
    c.fillStyle = vl(250, 0, 262, 0, dk() ? ['#9ca3af', '#4b5563'] : ['#e5e7eb', '#9ca3af']); c.beginPath(); c.moveTo(248, BOD(255)); c.lineTo(251, BOD(255) - 190); c.lineTo(261, BOD(255) - 190); c.lineTo(264, BOD(255)); c.fill();
    c.fillStyle = '#b91c1c'; c.fillRect(251, BOD(255) - 180, 10, 6); c.fillRect(251, BOD(255) - 160, 10, 6);
    dampf(256, BOD(255) - 196, .7, T + 3, true);
    // Förderung aus der Lagerstätte (Förderturm) zum Kraftwerk
    c.strokeStyle = dk() ? '#78716c' : '#57534e'; c.lineWidth = 3; linie(300, BOD(300), 300, 474); c.lineWidth = 2; linie(290, BOD(290) - 40, 300, BOD(300)); linie(310, BOD(310) - 40, 300, BOD(300)); linie(290, BOD(290) - 40, 310, BOD(310) - 40); linie(288, BOD(288), 300, BOD(300) - 40); linie(312, BOD(312), 300, BOD(300) - 40);
    c.fillStyle = '#57534e'; c.beginPath(); c.arc(300, BOD(300) - 42, 5, 0, 7); c.fill();
    for (const [hx, w, hh, d] of [[322, 26, 34, '#7c2d12'], [352, 22, 26, '#57534e'], [378, 18, 44, '#334155']]) haus(hx, BOD(hx + w / 2), w, hh, { dach: d, wand: hx === 378 ? '#cbd5e1' : '#e9dcc6' });
    c.fillStyle = dk() ? '#2b2f36' : '#5b6068'; c.fillRect(10, BOD(10) + 1, 380, 5);
    for (let i = 0; i < 3; i++) { const ax = 10 + ((T * 38 + i * 140) % 390); auto(ax, BOD(ax) + 4, .62, ['#b91c1c', '#1d4ed8', '#e5e7eb'][i]); dampf(ax - 16, BOD(ax) - 1, .14, T + i, true); }
    // ---- Rodung: Baumstümpfe, liegende Stämme, Feuer und Rauch ----
    for (const sx of [405, 430, 470, 505, 530]) { const gy = BOD(sx); c.fillStyle = vl(sx - 4, 0, sx + 4, 0, ['#8a6542', '#5d4027']); c.fillRect(sx - 4, gy - 9, 8, 9); c.fillStyle = '#d6b98a'; c.beginPath(); c.ellipse(sx, gy - 9, 4, 1.6, 0, 0, 7); c.fill(); }
    c.save(); c.translate(452, BOD(452) - 3); c.rotate(-.06); c.fillStyle = vl(0, -4, 0, 4, ['#8a6542', '#4a3320']); rr(-26, -4, 52, 8, 4); c.fill(); c.fillStyle = '#d6b98a'; c.beginPath(); c.ellipse(26, 0, 2, 4, 0, 0, 7); c.fill(); c.restore();
    M.leuchten(c, 486, BOD(486) - 4, 26, [255, 150, 60], .5); c.fillStyle = vl(0, BOD(486) - 8, 0, BOD(486), ['#7c2d12', '#1c1917']); c.beginPath(); c.ellipse(486, BOD(486) - 2, 20, 5, 0, 0, 7); c.fill(); /* glimmender Reisighaufen */
    for (let i = 0; i < 4; i++) M.flamme(c, 474 + i * 8, BOD(474 + i * 8) - 4, 3.2 + (i % 2) * 1.4, T + i);
    dampf(484, BOD(484) - 24, .8, T * 1.3, true);
    laubbaum(560, BOD(560), 1.05, { farben: dk() ? ['#123a1f', '#1d5530', '#367a48'] : ['#1f5a2d', '#2f7d3f', '#5aa857'] }); laubbaum(548, BOD(548), .8);
    // ---- Weide mit Rindern ----
    kuh(608, BOD(608), .78, 1, true); kuh(668, BOD(668), .72, -1, false); kuh(700, BOD(700) + 1, .62, 1, true);
    // ---- Wald (Senke) ----
    const wr = zuf(5); for (let i = 0; i < 14; i++) { const x = 728 + i * 11 + wr() * 6, s = .8 + wr() * .45; (i % 3 ? laubbaum : nadelbaum)(x, BOD(x), s); }
    // natürliche Flüsse (dünn, grau, in beide Richtungen)
    if (S.natur) { const g = dk() ? '#94a3b8' : '#64748b';
      mengenpfeil([[700, 112], [712, 180], [704, 250]], 6, g, '#e2e8f0', { alpha: .8 }); mengenpfeil([[728, 250], [738, 180], [726, 112]], 6, g, '#e2e8f0', { alpha: .8 });
      mengenpfeil([[1170, 112], [1182, 220], [1176, 335]], 6, g, '#e2e8f0', { alpha: .8 }); mengenpfeil([[1200, 335], [1206, 220], [1196, 112]], 6, g, '#e2e8f0', { alpha: .8 }); }
    // ---- Mengenpfeile (Breite ∝ Gt C pro Jahr) ----
    const B = gt => 4 + gt * 3.2;
    mengenpfeil([[300, 474], [300, 380], [300, 345], [282, 318], [246, 306]], 9, dk() ? '#78716c' : '#78716c', '#d6d3d1');
    mengenpfeil([[262, 140], [300, 92], [380, 78], [470, 74]], B(10), '#dc2626', '#fecaca');
    mengenpfeil([[488, BOD(488) - 40], [505, 210], [545, 140], [575, 110]], B(1), '#ea580c', '#fed7aa');
    mengenpfeil([[656, BOD(656) - 34], [652, 230], [650, 160], [650, 112]], B(.15) + 1, '#d97706', '#fde68a');
    mengenpfeil([[760, 112], [778, 160], [790, 200], [792, 262]], B(3), '#16a34a', '#bbf7d0');
    mengenpfeil([[800, BOD(800) - 4], [802, BOD(802) + 20], [800, BOD(800) + 40]], 9, '#92400e', '#fde68a');
    mengenpfeil([[782, 70], [930, 74], [1040, 140], [1060, 330]], B(3), '#2563eb', '#bfdbfe');
    // Atmosphäre als Speicher
    const ax = 470, ay = 34, aw = 310, ah = 78; c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 12; c.shadowOffsetY = 3; c.fillStyle = dk() ? 'rgba(20,27,38,.92)' : 'rgba(255,255,255,.93)'; rr(ax, ay, aw, ah, 14); c.fill(); c.restore();
    c.strokeStyle = AKTIV === 'atmos' ? '#0f766e' : (dk() ? '#64748b' : '#94a3b8'); c.lineWidth = AKTIV === 'atmos' ? 3 : 1.5; rr(ax, ay, aw, ah, 14); c.stroke();
    txt('Atmosphäre (Luft)', ax + aw / 2, ay + 26, { px: 17, fett: 1, al: 'center' }); txt('≈ 900 Gt C · heute rund 425 ppm CO₂', ax + aw / 2, ay + 48, { px: 14, al: 'center' });
    txt('+ ≈ 5 Gt C pro Jahr bleiben in der Luft', ax + aw / 2, ay + 68, { px: 14, fett: 1, al: 'center', farbe: dk() ? '#fca5a5' : '#b91c1c' }); ziel('atmos', ax, ay, aw, ah);
    // Beschriftungen zum Antippen
    chip('fossil', 'Fossile Brennstoffe ≈ 10 Gt C/Jahr', 30, 125, { farbe: '#dc2626' });
    chip('fossillager', 'Lagerstätten: Kohle, Erdöl, Erdgas', 30, 516, {});
    chip('rodung', 'Waldrodung ≈ 1 Gt C/Jahr', 380, 218, { farbe: '#ea580c' });
    chip('methan', 'Methan (Landwirtschaft)', 560, 262, { farbe: '#d97706' });
    chip('pflanzen', 'Pflanzen ≈ −3 Gt C/Jahr', 810, 212, { farbe: '#16a34a' });
    chip('boden', 'Boden (Humus) ≈ 1700 Gt C', 640, 408, { farbe: '#92400e' });
    chip('ozean', 'Ozean ≈ −3 Gt C/Jahr', 900, 292, { farbe: '#2563eb' });
    if (S.natur) chip('natur', 'natürlicher Austausch ≈ 120 / ≈ 80 Gt C', 1232, 140, { al: 'right' });
    txt('Pfeilbreite ∝ Menge (Gt C = Milliarden Tonnen Kohlenstoff pro Jahr) · gerundete Richtwerte', 24, 30, { px: 12.5, farbe: '#f8fafc', halo: 2 });
  });
  // Infokarte unten mit Bilanz
  karte(10, 582, 1230, 178); const K = KREIS[AKTIV] || null;
  if (K) { c.fillStyle = K.farbe; rr(22, 596, 6, 150, 3); c.fill(); txt(K.titel, 40, 616, { px: 17, fett: 1 }); umbruch(K.text, 40, 642, 730, 21, { px: 14.5 }); }
  else { txt('Tippe eine Beschriftung oder die Atmosphäre an.', 40, 616, { px: 17, fett: 1 }); umbruch('Kohlenstoff wandert ständig zwischen Luft, Pflanzen, Boden und Meer. Rote und orange Pfeile: zusätzliche Quellen durch den Menschen. Grüne und blaue Pfeile: Senken, die einen Teil davon wieder aufnehmen. Schalte die natürlichen Flüsse dazu, um die Größenordnung zu sehen.', 40, 642, 730, 21, { px: 14.5 }); }
  const bx = 800, by = 606, bw = 420; c.strokeStyle = L.farbe('line'); c.lineWidth = 1; linie(bx - 14, 598, bx - 14, 744);
  txt('Bilanz pro Jahr (Gt C, gerundet)', bx, by + 8, { px: 14.5, fett: 1 });
  const teile = [['fossil', 10, '#dc2626', 'fossil 10'], ['rodung', 1, '#ea580c', '1']], senken = [['atmos', 5, '#64748b', 'Luft 5'], ['ozean', 3, '#2563eb', 'Meer 3'], ['pflanzen', 3, '#16a34a', 'Land 3']];
  const sk = bw / 11; let xx = bx; txt('Ausstoß', bx, by + 36, { px: 13, farbe: L.farbe('muted') });
  for (const [k, w, f, n] of teile) { c.fillStyle = vl(0, by + 42, 0, by + 70, [dunkler(f, 1.2), f]); c.fillRect(xx, by + 42, w * sk - 2, 28); txt(n, xx + w * sk / 2, by + 61, { px: 13, fett: 1, al: 'center', farbe: '#fff' }); xx += w * sk; }
  xx = bx; txt('Verbleib', bx, by + 92, { px: 13, farbe: L.farbe('muted') });
  for (const [k, w, f, n] of senken) { c.fillStyle = vl(0, by + 98, 0, by + 126, [dunkler(f, 1.2), f]); c.fillRect(xx, by + 98, w * sk - 2, 28); txt(n, xx + w * sk / 2, by + 117, { px: 13, fett: 1, al: 'center', farbe: '#fff' }); xx += w * sk; }
  txt('≈ 11 Gt C = ≈ 40 Mrd. t CO₂ pro Jahr', bx, by + 146, { px: 13.5, farbe: L.farbe('muted') });
};

// ======================================================================================
// Teil 3a: Meeresspiegel an der Nordseeküste (Schnitt, 10-fach überhöht)
// ======================================================================================
// Höhen in m NHN, typische Werte Nordfriesland: MThw ≈ +1,5 m, MTnw ≈ −1,5 m, schwere Sturmflut ≈ 3 m über MThw,
// Hallig ≈ +2,6 m (≈ 1 m über MThw), Warft ≈ +6 m, Deichkrone ≈ +8,5 m, Marsch (Koog) ≈ −0,3 bis +0,3 m.
// Maßstab: waagerecht 1,4 px je m, senkrecht 14 px je m → 10-fach überhöht. Das Watt ist gekürzt (Bruchlinie).
// Böschungen: Warft etwa 1 : 10, Seedeich außen 1 : 7, innen 1 : 3, Krone 14 m mit Deichverteidigungsweg.
const UEB = 10, MX = m => 84 + m * 1.4, NN = m => 414 - m * 14;
const PROF_M = [[-60, -7], [0, -6.5], [30, -4.5], [44, -1.6], [48, 1.0], [50, 2.4], [53, 2.6], [80, 2.55], [110, 2.65], [145, 6.0], [190, 6.1], [235, 6.0], [270, 2.6], [300, 2.55], [330, 2.5],
  [334, 1.2], [342, .3], [370, .1], [380, -.2], [392, -3.0], [410, -3.2], [422, -.2], [450, 0], [470, .1], [500, .5], [520, .8], [540, 1.8], [560, 1.95], [610, 2.1],
  [612, 2.3], [652, 8.5], [672, 8.5], [695, .8], [702, .8], [704, -1.2], [710, -1.2], [712, 0], [730, .2], [760, -.3], [800, 0], [840, .3]];
const PROFIL = PROF_M.map(([m, h]) => [MX(m), h]);
const OHNE_DEICH = PROF_M.filter(([m]) => m <= 610 || m >= 702).map(([m, h]) => [MX(m), h]); OHNE_DEICH.splice(OHNE_DEICH.findIndex(p => p[0] >= MX(702)), 0, [MX(630), 1.4], [MX(680), .8]); /* ohne Deich: Marsch über Priele mit dem Meer verbunden */
const HOEHE = { hallig: 2.6, warft: 6, krone: 8.5, marsch: 0, mthw: 1.5, mtnw: -1.5, sturm: 3 };
const MEER = {
  hallig: ['Hallig', 'Halligen sind kleine, flache Marschinseln ohne Deich, nur etwa 1 m über dem mittleren Hochwasser. Bei Sturmflut wird das Land überflutet („Landunter“), nur die Häuser auf den Warften bleiben trocken. Steigt der Meeresspiegel, gibt es öfter Landunter. Halligen wachsen durch abgelagerten Schlick etwas mit – ob schnell genug, ist unsicher.'],
  warft: ['Warft', 'Ein künstlich aufgeschütteter, oben abgeflachter Erdhügel (≈ 6 m NHN), auf dem die Häuser stehen. Viele Warften werden zurzeit erhöht und verstärkt, weil Sturmfluten mit steigendem Meeresspiegel höher auflaufen.'],
  priel: ['Priel', 'Ein Wasserlauf im Watt, der auch bei Niedrigwasser Wasser führt. Durch die Priele strömt das Wasser bei Flut ins Watt und bei Ebbe wieder hinaus. Der Priel ist mit dem offenen Meer verbunden.'],
  watt: ['Watt (UNESCO-Weltnaturerbe)', 'Der Meeresboden fällt bei Niedrigwasser trocken – zwischen Hallig und Festland oft viele Kilometer breit (im Bild gekürzt). Würmer, Muscheln und Schnecken leben im Schlick; Millionen Zugvögel finden hier Nahrung. Steigt der Meeresspiegel schneller, als sich Sand und Schlick ablagern können, fällt weniger Watt trocken.'],
  vorland: ['Salzwiese (Vorland)', 'Flaches Grünland vor dem Deich, etwa einen halben Meter über dem mittleren Hochwasser. Lahnungen (Pfahlreihen mit Reisig) beruhigen das Wasser, damit sich Schlick absetzt. Das Vorland bremst die Wellen, bevor sie den Deich erreichen.'],
  deich: ['Seedeich', 'Ein Deich aus Sand mit einer Decke aus Klei (zäher Marschboden) und Grasnarbe, am Fuß ein Deckwerk aus Steinen. Die Außenböschung ist flach (etwa 1 : 7), damit Wellen auslaufen; die Binnenböschung steiler (etwa 1 : 3). Auf der breiten Krone verläuft der Deichverteidigungsweg. Neue Deiche bekommen einen „Klimazuschlag“ und werden so gebaut, dass man sie später erhöhen kann.'],
  siel: ['Siel und Schöpfwerk', 'Das Regenwasser aus den Gräben der Marsch fließt durch das Siel im Deichkörper ins Meer – aber nur, wenn draußen Niedrigwasser ist; bei Flut schließt das Sieltor. Liegt der Meeresspiegel höher, gelingt das seltener – dann müssen Pumpen (Schöpfwerk) das Wasser über den Deich heben. Das kostet Energie.'],
  marsch: ['Marsch (Koog)', 'Fruchtbares, flaches Land hinter dem Deich, teils sogar unter NHN – also tiefer als das mittlere Hochwasser. Ohne Deich würde es bei jeder Flut überspült. Hier liegen Höfe, Dörfer und Felder.'] };
const meerText = a => a === 0 ? 'heute' : a === .5 ? 'um 2100 bei mittlerem Klimaschutz (IPCC: etwa +0,4 bis +0,8 m)' : a === 1 ? 'um 2100 bei sehr hohem Ausstoß (obere Spanne, IPCC: etwa +0,6 bis +1,0 m)'
  : a === 1.5 ? 'möglich, wenn die Eisschilde schneller schmelzen' : 'bis 2100 nicht ausgeschlossen; bei hohem Ausstoß in den nächsten Jahrhunderten zu erwarten';

const malMeer = S => {
  const prof = S.deichWeg ? OHNE_DEICH : PROFIL, gm = x => interp(prof, x), I = m => Math.round((MX(m) - 10) / 3);
  const phase = Math.sin(T * .45), stand = S.anstieg + (S.wasser === 'flut' ? 1.5 * phase : S.wasser === 'nw' ? HOEHE.mtnw : S.wasser === 'hw' ? HOEHE.mthw : HOEHE.mthw + HOEHE.sturm);
  const sturm = S.wasser === 'sturm', N = 410, xs = [], gs = [];
  for (let i = 0; i <= N; i++) { const x = 10 + i * 3; xs.push(x); gs.push(gm(x)); }
  // überflutet: tiefer als der Wasserstand und ohne höhere Schwelle mit dem Meer verbunden (links offen; der Priel ist ums Hallig herum mit dem Meer verbunden)
  const nass = new Array(N + 1).fill(false), flute = i0 => { let mx = -99; for (let i = i0; i <= N; i++) { mx = Math.max(mx, gs[i]); if (mx < stand) nass[i] = true; } mx = -99; for (let i = i0; i >= 0; i--) { mx = Math.max(mx, gs[i]); if (mx < stand) nass[i] = true; } };
  flute(0); flute(I(400)); if (S.deichWeg) flute(I(680)); /* ohne Deich: Wasser kommt auch durch Priele in die Marsch */
  const marschNass = nass[I(780)], halligNass = nass[I(80)], warftNass = stand > HOEHE.warft, freibord = HOEHE.krone - stand;
  let wattTrocken = 0, wattN = 0; for (let i = 0; i <= N; i++) { const m = (xs[i] - 84) / 1.4; if (m >= 342 && m <= 530 && (m < 380 || m > 422)) { wattN++; if (gs[i] > S.anstieg + HOEHE.mtnw) wattTrocken++; } }
  bildfeld(10, 10, 1230, 560, () => {
    himmel(10, 10, 1230, 560, sturm);
    if (sturm) { wolke(200, 70, 1.2, .9, true); wolke(560, 50, 1.4, .9, true); wolke(950, 80, 1.3, .9, true); } else { wolke(260, 80, .8, .8); wolke(880, 70, .7, .7); }
    // Boden im Schnitt: Sand mit Klei-Decke
    c.beginPath(); c.moveTo(10, 570); for (let i = 0; i <= N; i++) c.lineTo(xs[i], NN(gs[i])); c.lineTo(1240, 570); c.closePath(); c.save(); c.clip();
    c.fillStyle = vl(0, 300, 0, 570, dk() ? ['#6d6047', '#5a4f3a'] : ['#d7c48f', '#bca76f']); c.fillRect(10, 200, 1230, 370);
    const r = zuf(17); for (let i = 0; i < 600; i++) { c.fillStyle = r() < .5 ? 'rgba(90,70,30,.22)' : 'rgba(255,250,230,.25)'; c.fillRect(10 + r() * 1230, 280 + r() * 290, 1.6, 1.2); }
    c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(xs[i], NN(gs[i]) + 2); c.strokeStyle = dk() ? '#4a4538' : '#7c7462'; c.lineWidth = 12; c.lineJoin = 'miter'; c.stroke(); /* Klei (Marschboden), ≈ 0,5 m */
    c.strokeStyle = dk() ? 'rgba(0,0,0,.25)' : 'rgba(60,50,40,.25)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(xs[i], NN(gs[i]) + 4 + k * 3 + Math.sin(i * .3 + k) * .6); c.stroke(); }
    if (!S.deichWeg) { c.fillStyle = dk() ? '#7d6c4c' : '#e0cd96'; c.beginPath(); c.moveTo(MX(622), NN(2.1)); c.lineTo(MX(654), NN(7.8)); c.lineTo(MX(670), NN(7.8)); c.lineTo(MX(692), NN(.9)); c.lineTo(MX(640), NN(.6)); c.closePath(); c.fill(); /* Sandkern */
      txt('Sandkern', MX(662), NN(4.6), { px: 12, al: 'center', farbe: dk() ? '#f5e6c8' : '#5b4a24' });
      // Siel: Rohr durch den Deichkörper vom Sielzug zum Außentief, außen mit Sieltor
      c.fillStyle = dk() ? '#4b5563' : '#6b7280'; c.beginPath(); c.moveTo(MX(612), NN(1.1)); c.lineTo(MX(707), NN(-.5)); c.lineTo(MX(707), NN(-1.0)); c.lineTo(MX(612), NN(.6)); c.closePath(); c.fill();
      c.fillStyle = dk() ? '#cbd5e1' : '#334155'; c.fillRect(MX(610) - 3, NN(1.25), 3, NN(.45) - NN(1.25)); }
    c.restore();
    // Grasnarbe, Watt-Oberfläche, Deichverteidigungsweg
    for (let i = 0; i < N; i++) { const x = xs[i], y = NN(gs[i]), m = (x - 84) / 1.4;
      if (m > 49 && m < 334 || m > 530 && m < 703 || m > 711) { c.fillStyle = dk() ? '#3f5f2b' : (m > 530 && m < 612 ? '#7ca055' : '#6c9a43'); c.fillRect(x, y - 2, 3.2, 4); }
      else if (m > 334 && m <= 530 && (m < 380 || m > 422)) { c.fillStyle = dk() ? '#4d4a40' : '#8b8577'; c.fillRect(x, y - 1, 3.2, 3); } }
    const gr = zuf(3); c.strokeStyle = dk() ? '#557a3a' : '#4f7d2f'; c.lineWidth = 1; for (let i = 0; i < 340; i++) { const x = 150 + gr() * 1090, m = (x - 84) / 1.4; if (m > 334 && m < 530 || m > 702 && m < 712) continue; const y = NN(gm(x)) - 1; linie(x, y, x + (gr() - .5) * 3, y - 2 - gr() * 3.5); }
    c.strokeStyle = 'rgba(255,255,255,.25)'; for (let m = 344; m < 528; m += 6) { if (m > 378 && m < 424) continue; const x = MX(m), y = NN(gm(x)); linie(x, y + .5, x + 5, y + .5); } /* nasser Glanz im Watt */
    if (!S.deichWeg) { c.fillStyle = dk() ? '#3a3d42' : '#5b6068'; c.fillRect(MX(656), NN(8.5) - 2.5, MX(668) - MX(656), 3.5); /* Deichverteidigungsweg auf der Krone */
      const sr = zuf(9); for (let i = 0; i < 9; i++) { const x = MX(611) + i * 2.4 + sr() * 1.5, y = NN(interp(PROFIL, x)) - 1; c.fillStyle = rgr(x - 1, y - 2, .5, 4, [dk() ? '#9ca3af' : '#d1d5db', dk() ? '#4b5563' : '#6b7280']); c.beginPath(); c.ellipse(x, y, 2.8, 2, sr(), 0, 7); c.fill(); } /* Deckwerk */ }
    if (S.deichWeg) { c.strokeStyle = dk() ? 'rgba(255,255,255,.5)' : 'rgba(30,40,60,.5)'; c.setLineDash([6, 5]); c.lineWidth = 1.5; pfad(PROFIL.filter(([x]) => x >= MX(610) && x <= MX(702)).map(([x, m]) => [x, NN(m)])); c.stroke(); c.setLineDash([]);
      txt('ehemaliger Deich', MX(661), NN(9.4), { px: 13, al: 'center', fett: 1, halo: 1 }); }
    // Lahnungen im Anlandungsfeld vor der Salzwiese
    for (let i = 0; i < 7; i++) { const x = MX(518) + i * 6, y = NN(gm(x)); c.fillStyle = dk() ? '#6b5136' : '#7c5a3a'; c.fillRect(x, y - 8, 2, 8); } c.fillStyle = dk() ? '#5a4632' : '#8a6a45'; c.fillRect(MX(518), NN(gm(MX(530))) - 5, 38, 2.5);
    // Häuser (Sinnbilder, nicht maßstäblich): Reetdachhäuser auf der Warft, Hof in der Marsch, Schöpfwerk
    const reethaus = (x, gy, w, hh) => { M.schatten(c, x + w / 2 + 4, gy + 1, w * 1.3, 5, .3);
      c.fillStyle = vl(x, 0, x + w, 0, dk() ? ['#7a3b2a', '#4e2519'] : ['#b5533a', '#7e3422']); c.fillRect(x, gy - hh, w, hh); /* Klinkerwand */
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .6; for (let y = gy - hh + 3; y < gy; y += 3) linie(x, y, x + w, y);
      c.fillStyle = dk() ? '#f5d78a' : '#e6eef5'; for (let k = 0; k < 3; k++) c.fillRect(x + 4 + k * (w - 12) / 2, gy - hh + 4, 4.5, 5); c.fillStyle = dk() ? '#14532d' : '#166534'; c.fillRect(x + w / 2 - 2.5, gy - 8, 5, 8);
      c.fillStyle = vl(0, gy - hh - w * .45, 0, gy - hh, dk() ? ['#8a7a52', '#5d5034'] : ['#c9b37a', '#8f7a4a']); c.beginPath(); c.moveTo(x - 4, gy - hh + 2); c.quadraticCurveTo(x + w * .2, gy - hh - w * .36, x + w / 2, gy - hh - w * .45); c.quadraticCurveTo(x + w * .8, gy - hh - w * .36, x + w + 4, gy - hh + 2); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(70,55,25,.4)'; c.lineWidth = .7; for (let k = 0; k < 10; k++) { const xx = x - 2 + k * (w + 4) / 9; linie(xx, gy - hh + 1, x + w / 2 + (xx - x - w / 2) * .2, gy - hh - w * .4); } };
    reethaus(MX(160), NN(6.05), 30, 12); reethaus(MX(198), NN(6.05), 26, 11); laubbaum(MX(230), NN(6), .42);
    reethaus(MX(770), NN(-.1), 38, 14); laubbaum(MX(755), NN(-.1), .65); laubbaum(MX(815), NN(.15), .6); nadelbaum(MX(748), NN(-.1), .45);
    if (!S.deichWeg) { const sx = MX(695); c.fillStyle = vl(sx, 0, sx + 12, 0, dk() ? ['#7a3b2a', '#4e2519'] : ['#b5533a', '#7e3422']); c.fillRect(sx, NN(.8) - 11, 12, 11); c.fillStyle = dk() ? '#374151' : '#4b5563'; c.beginPath(); c.moveTo(sx - 2, NN(.8) - 11); c.lineTo(sx + 6, NN(.8) - 17); c.lineTo(sx + 14, NN(.8) - 11); c.fill(); }
    // Schafe auf dem Deich, Rinder in der Marsch
    if (!S.deichWeg) { schaf(MX(632), NN(interp(PROFIL, MX(632))) + 1, .45, -1); schaf(MX(644), NN(interp(PROFIL, MX(644))) + 1, .42, 1); schaf(MX(662), NN(8.5) + 1, .42, -1); }
    if (!marschNass) kuh(MX(800), NN(0), .42, -1, true);
    // Wasser: über dem Boden, wo mit dem Meer verbunden; Sielzug in der Marsch mit eigenem Wasserstand
    const welle = sturm ? 2.4 : .8, wf = dk() ? ['rgba(48,92,104,.84)', 'rgba(20,52,64,.92)'] : ['rgba(84,138,150,.82)', 'rgba(38,84,100,.92)'];
    const lauf = (a, b, top, fill) => { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(xs[i], Math.min(NN(gs[i]), NN(top) + Math.sin(xs[i] * .07 + T * 2.2) * welle * (sturm ? 1.6 : 1))); for (let i = b; i >= a; i--) c.lineTo(xs[i], NN(gs[i]) + 1); c.closePath();
      c.fillStyle = vl(0, NN(top), 0, 560, fill); c.fill(); c.strokeStyle = 'rgba(230,245,250,.55)'; c.lineWidth = 1.2; c.beginPath(); for (let i = a; i <= b; i++) { const y = NN(top) + Math.sin(xs[i] * .07 + T * 2.2) * welle * (sturm ? 1.6 : 1); if (y < NN(gs[i])) c.lineTo(xs[i], y); else c.moveTo(xs[i], NN(gs[i])); } c.stroke(); };
    let a = -1; for (let i = 0; i <= N + 1; i++) { if (i <= N && nass[i]) { if (a < 0) a = i; } else if (a >= 0) { lauf(Math.max(0, a - 1), Math.min(N, i), stand, wf); a = -1; } }
    if (!marschNass) lauf(I(703), I(711), -.7, wf);
    if (sturm) { for (let i = 0; i < 18; i++) { const x = 30 + ((i * 67 + T * 90) % 1180); if (!nass[Math.round((x - 10) / 3)]) continue; const y = NN(stand) - 3 + Math.sin(x * .07 + T * 2.2) * 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 8, y + 1); c.quadraticCurveTo(x - 2, y - 3, x + 5, y - 1); c.quadraticCurveTo(x + 2, y + 1, x + 7, y + 2); c.stroke(); }
      if (!S.deichWeg && freibord < 3.5) { /* Wellenauflauf an der Außenböschung */ const hA = Math.min(HOEHE.krone + .2, stand + 2.2 + .4 * Math.sin(T * 3)), xA = MX(612 + (hA - 2.3) * 7); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(MX(612 + (stand - 2.3) * 7) - 14, NN(stand)); c.quadraticCurveTo((MX(612 + (stand - 2.3) * 7) + xA) / 2 - 4, (NN(stand) + NN(hA)) / 2, xA, NN(hA)); c.stroke(); } }
    // Bruchlinie: Watt gekürzt
    { const bx = MX(470); c.fillStyle = L.farbe('surface'); c.beginPath(); for (let y = NN(4); y <= 570; y += 8) c.lineTo(bx - 4 + (Math.round((y - NN(4)) / 8) % 2 ? 4 : -4), y); for (let y = 570; y >= NN(4); y -= 8) c.lineTo(bx + 5 + (Math.round((y - NN(4)) / 8) % 2 ? 4 : -4), y); c.closePath(); c.fill();
      c.strokeStyle = dk() ? '#94a3b8' : '#475569'; c.lineWidth = 1.3; for (const d of [-4, 5]) { c.beginPath(); for (let y = NN(4); y <= 570; y += 8) c.lineTo(bx + d + (Math.round((y - NN(4)) / 8) % 2 ? 4 : -4), y); c.stroke(); }
      txt('Watt gekürzt (mehrere km)', bx, NN(4) - 8, { px: 12.5, al: 'center', fett: 1, halo: 1 }); }
    // Höhenskala und Bezugslinien
    c.fillStyle = dk() ? 'rgba(15,20,30,.78)' : 'rgba(255,255,255,.82)'; rr(16, NN(10) - 12, 58, NN(-8) - NN(10) + 20, 8); c.fill();
    for (let m = -8; m <= 10; m += 2) { c.strokeStyle = L.farbe('muted'); c.lineWidth = 1; linie(64, NN(m), 74, NN(m)); txt((m > 0 ? '+' : '') + m + ' m', 60, NN(m) + 4, { px: 12, al: 'right', farbe: L.farbe('text') }); }
    txt('NHN', 45, NN(10) - 18, { px: 12, al: 'center', fett: 1, halo: 1 });
    const bezug = (m, s, farbe) => { c.strokeStyle = farbe; c.lineWidth = 1.3; c.setLineDash([8, 6]); linie(78, NN(m), 1236, NN(m)); c.setLineDash([]); txt(s, 1232, NN(m) - 5, { px: 12.5, al: 'right', fett: 1, farbe, halo: 1 }); };
    bezug(HOEHE.mthw, 'mittleres Hochwasser heute +1,5 m', dk() ? '#93c5fd' : '#1e40af');
    if (!S.deichWeg) bezug(HOEHE.krone, 'Deichkrone +8,5 m', dk() ? '#d6d3d1' : '#44403c');
    c.strokeStyle = dk() ? '#38bdf8' : '#0369a1'; c.lineWidth = 2.4; linie(78, NN(stand), 160, NN(stand)); pfeilSpitze(160, NN(stand), 0, 8, c.strokeStyle);
    txt('Wasserstand ' + (stand >= 0 ? '+' : '−') + z(Math.abs(stand), 1) + ' m', 84, NN(stand) - 8, { px: 13.5, fett: 1, farbe: dk() ? '#7dd3fc' : '#075985', halo: 1 });
    if (!S.deichWeg && sturm) { const fx = MX(680); c.strokeStyle = freibord < 2.5 ? '#dc2626' : '#16a34a'; c.lineWidth = 2; linie(fx, NN(HOEHE.krone), fx, NN(stand)); linie(fx - 6, NN(HOEHE.krone), fx + 6, NN(HOEHE.krone)); linie(fx - 6, NN(stand), fx + 6, NN(stand));
      txt('Freibord ' + z(freibord, 1) + ' m', fx + 10, (NN(HOEHE.krone) + NN(stand)) / 2 + 4, { px: 13, fett: 1, farbe: c.strokeStyle, halo: 1 }); }
    // Maßstab
    { const x0 = 1040, y0 = 548; c.strokeStyle = dk() ? '#e2e8f0' : '#1e293b'; c.lineWidth = 2; linie(x0, y0, x0 + 140, y0); linie(x0, y0 - 4, x0, y0 + 4); linie(x0 + 70, y0 - 3, x0 + 70, y0 + 3); linie(x0 + 140, y0 - 4, x0 + 140, y0 + 4);
      txt('0', x0, y0 - 7, { px: 11.5, al: 'center', halo: 1 }); txt('100 m', x0 + 140, y0 - 7, { px: 11.5, al: 'center', halo: 1 }); txt('waagerecht', x0 - 8, y0 + 4, { px: 11.5, al: 'right', halo: 1 }); }
    // Beschriftungen
    chip('hallig', 'Hallig', MX(60), NN(5.2), { zx: MX(80), zy: NN(2.7) });
    chip('warft', 'Warft', MX(175), NN(9.8), { zx: MX(215), zy: NN(6.3) });
    chip('priel', 'Priel', MX(372), NN(-5.6), { zx: MX(401), zy: NN(-3.1) });
    chip('watt', 'Watt', MX(338), NN(4.4), { zx: MX(360), zy: NN(.15) });
    chip('vorland', 'Salzwiese', MX(546), NN(5.6), { zx: MX(580), zy: NN(2.1) });
    if (!S.deichWeg) { chip('deich', 'Seedeich', MX(594), NN(10.8), { zx: MX(640), zy: NN(6.6) }); chip('siel', 'Siel / Schöpfwerk', MX(640), NN(-3.4), { zx: MX(698), zy: NN(.2) }); }
    chip('marsch', 'Marsch (Koog)', MX(730), NN(5.4), { zx: MX(790), zy: NN(.1) });
    txt('Schnitt durch die Nordseeküste · Höhen ' + UEB + '-fach überhöht · Häuser und Tiere nicht maßstäblich · keine bestimmte Stelle', 90, 30, { px: 12.5, farbe: '#f8fafc', halo: 2 });
    if (warftNass) txt('Wasser über der Warft!', MX(190), NN(stand) - 26, { px: 15, fett: 1, al: 'center', farbe: '#fecaca', halo: 2 });
    else if (halligNass) txt('Landunter', MX(300), NN(stand) - 12, { px: 15, fett: 1, al: 'center', farbe: '#e0f2fe', halo: 2 });
    if (S.deichWeg && marschNass) txt('Marsch überflutet', MX(770), NN(-2.4), { px: 15, fett: 1, al: 'center', farbe: '#e0f2fe', halo: 2 });
  });
  karte(10, 582, 1230, 178); const K = MEER[AKTIV];
  txt('Meeresspiegel ' + (S.anstieg ? '+' + z(S.anstieg, 1) + ' m' : 'heute') + ': ' + meerText(S.anstieg), 30, 612, { px: 15.5, fett: 1 });
  const zl = [['Wasserstand jetzt', (stand >= 0 ? '+' : '−') + z(Math.abs(stand), 1) + ' m NHN'], ['Hallig (+2,6 m)', halligNass ? 'überflutet (Landunter)' : 'trocken'],
    ['Watt bei Niedrigwasser', Math.round(wattTrocken / Math.max(1, wattN) * 100) + ' % fallen trocken'], [S.deichWeg ? 'Marsch ohne Deich' : 'Abstand zur Deichkrone', S.deichWeg ? (marschNass ? 'überflutet' : 'trocken') : z(freibord, 1) + ' m']];
  zl.forEach(([a, b], i) => { txt(a, 30, 642 + i * 27, { px: 14, farbe: L.farbe('muted') }); txt(b, 230, 642 + i * 27, { px: 14.5, fett: 1 }); });
  c.strokeStyle = L.farbe('line'); c.lineWidth = 1; linie(470, 626, 470, 744);
  if (K) { txt(K[0], 492, 642, { px: 15, fett: 1 }); umbruch(K[1], 492, 664, 730, 20, { px: 14 }); }
  else umbruch('Der Meeresspiegel steigt, weil Gletscher und Eisschilde schmelzen und weil sich wärmeres Meerwasser ausdehnt. Seit 1900 ist er weltweit um etwa 20 cm gestiegen, zurzeit um etwa 4 mm pro Jahr. Deiche schützen das Land – sie müssen aber erhöht werden. Ohne Deich läge die Marsch schon heute bei jedem Hochwasser unter Wasser.', 492, 642, 730, 21, { px: 14.5 });
};

// ======================================================================================
// Teil 3b: Gletscher vorher/nachher und Meereis
// ======================================================================================
// Talgletscher in den Alpen, frei gezeichnet (kein bestimmter Ort). Blick schräg in das Tal: Das Firnbecken liegt hinten links,
// die Zunge fließt nach vorn rechts. Licht von oben links. Um 1850 füllte das Eis das Tal bis zu den Seitenmoränen, heute ist es dünner und kürzer.
const TP = [[110, 150], [330, 150], [300, 330], [640, 420]];
const tp = s => { const u = 1 - s, a = u * u * u, b = 3 * u * u * s, d = 3 * u * s * s, e = s * s * s; return [a * TP[0][0] + b * TP[1][0] + d * TP[2][0] + e * TP[3][0], a * TP[0][1] + b * TP[1][1] + d * TP[2][1] + e * TP[3][1]]; };
const tn = s => { const [x0, y0] = tp(Math.max(0, s - .01)), [x1, y1] = tp(Math.min(1.2, s + .01)), d = Math.hypot(x1 - x0, y1 - y0); return [(y1 - y0) / d, -(x1 - x0) / d]; }; /* Normale zur rechten (oberen) Talseite */
const MEEREIS = [[1980, 7.7], [1985, 6.9], [1990, 6.1], [1995, 6.1], [2000, 6.3], [2005, 5.5], [2010, 4.9], [2012, 3.6], [2015, 4.6], [2020, 4.0], [2024, 4.3]]; /* Mio. km², Septembermittel (NSIDC, gerundet) */
const thw = s => 26 + 52 * s;                     /* halbe Talbreite, vorn breiter (Perspektive) */
const tpt = (s, f) => { const [x, y] = tp(s), [nx, ny] = tn(s), w = thw(s) * f; return [x + nx * w, y + ny * w]; };
const spitz = (s, e) => s > e - .2 ? 1 - .5 * ((s - e + .2) / .2) ** 2 : 1; /* Zunge wird zum Ende schmaler */
const GL = { '1850': { ende: .9, f: s => spitz(s, .9) }, heute: { ende: .5, f: s => (.74 - .1 * s) * spitz(s, .5) } };
const gletscherForm = (s1, ff, fs = 0) => { const p = []; for (let s = fs; s <= s1 + 1e-6; s += .02) p.push(tpt(s, ff(s)));
  const [cx, cy] = tp(s1), [nx, ny] = tn(s1), tx = -ny, ty = nx, w = thw(s1) * ff(s1); for (let a = 0; a <= Math.PI; a += Math.PI / 12) { const k = Math.cos(a), q = Math.sin(a); p.push([cx + nx * w * k + tx * w * .35 * q, cy + ny * w * k + ty * w * .35 * q]); }
  for (let s = s1; s >= fs - 1e-6; s -= .02) p.push(tpt(s, -ff(s))); return p; };
const tal = zustand => { const heute = zustand === 'heute', G = GL[zustand], ff = G.f;
  himmel(10, 10, 820, 550);
  // hintere Bergkette mit Schnee
  const grat = [[10, 150], [60, 104], [110, 120], [170, 66], [230, 98], [290, 80], [340, 112], [400, 74], [470, 112], [540, 90], [610, 126], [690, 82], [760, 118], [830, 100], [830, 260], [10, 260]];
  c.fillStyle = vl(0, 66, 0, 260, dk() ? ['#5c6675', '#3f4855'] : ['#a2acb8', '#7c8591']); pfad(grat); c.closePath(); c.fill();
  c.fillStyle = dk() ? 'rgba(0,0,0,.25)' : 'rgba(40,50,65,.22)'; for (let i = 1; i < grat.length - 3; i++) { const [x0, y0] = grat[i], [x1, y1] = grat[i + 1]; if (y1 < y0) continue; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1 - 10, y1 + 70); c.lineTo(x0 + 6, y0 + 110); c.closePath(); c.fill(); }
  c.fillStyle = dk() ? '#cdd6e1' : '#f8fafc'; for (let i = 1; i < grat.length - 3; i++) { const [x, y] = grat[i]; if (y > 115) continue; const s = (122 - y) * (heute ? .45 : .7); c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * 1.2, y + s * 1.1); c.lineTo(x - s * .5, y + s * .8); c.lineTo(x - s * .1, y + s * 1.3); c.lineTo(x + s * .4, y + s * .9); c.lineTo(x + s * 1.1, y + s * 1.15); c.closePath(); c.fill(); }
  // Talflanken: rechts (Licht) und links (Schatten), dazwischen der Talboden
  const rechts = [], links = []; for (let s = 0; s <= 1.2; s += .04) { rechts.push(tpt(s, 1.12)); links.push(tpt(s, -1.12)); }
  const flanke = (p, aussen, lit) => { pfad(p.concat(aussen)); c.closePath(); c.fillStyle = vl(10, 120, 830, 560, dk() ? (lit ? ['#64676d', '#4f5258'] : ['#45474c', '#3a3c40']) : (lit ? ['#a4a8ad', '#878c92'] : ['#7a7e84', '#666a70'])); c.fill();
    c.save(); pfad(p.concat(aussen)); c.closePath(); c.clip(); const r = zuf(lit ? 41 : 43); c.strokeStyle = dk() ? 'rgba(0,0,0,.32)' : 'rgba(45,40,35,.3)'; c.lineWidth = 1.3;
      for (let i = 0; i < 70; i++) { const x = 10 + r() * 820, y = 120 + r() * 440, l = 14 + r() * 26; linie(x, y, x + (lit ? -6 : 6), y + l); } /* Rinnen und Klüfte */
      // Bewuchs: Matten und Wald nur außerhalb des alten Eisrands und unten
      c.fillStyle = vl(0, 300, 0, 560, dk() ? ['rgba(58,82,44,0)', 'rgba(58,82,44,.85)', '#2c4423'] : ['rgba(112,140,78,0)', 'rgba(112,140,78,.88)', '#5b7f3d']); c.fillRect(10, 300, 820, 260);
      for (let i = 0; i < 70; i++) { const x = 10 + r() * 820, y = 380 + r() * 190; const s = .45 + (y - 380) / 300; nadelbaum(x, y, s); }
    c.restore(); };
  flanke(rechts, [[830, 330], [830, 150], [690, 120], [560, 128], [420, 118], [300, 140], [200, 150]], true);
  flanke(links, [[830, 560], [10, 560], [10, 170], [60, 158]], false);
  // Talboden: Wiesen und Wald, im alten Gletscherbett (bis zur Endmoräne von 1850) Schotter
  const boden = []; for (let s = 0; s <= 1.2; s += .04) boden.push(tpt(s, 1.12)); for (let s = 1.2; s >= 0; s -= .04) boden.push(tpt(s, -1.12));
  pfad(boden); c.closePath(); c.fillStyle = vl(0, 300, 0, 560, dk() ? ['#3b5530', '#2c4423'] : ['#7fa45a', '#5b7f3d']); c.fill();
  const bett = gletscherForm(.9, () => 1.08); pfad(bett); c.closePath(); c.fillStyle = vl(0, 150, 0, 560, dk() ? ['#6e695f', '#5b564d'] : ['#bdb6a6', '#a69e8c']); c.fill();
  c.save(); pfad(bett); c.closePath(); c.clip(); const sr = zuf(23); for (let i = 0; i < 380; i++) { const s = sr() * .98, f = sr() * 2.2 - 1.1, [x, y] = tpt(s, f), g = .5 + s; c.fillStyle = sr() < .5 ? (dk() ? '#8d887c' : '#dcd6c8') : (dk() ? '#46423b' : '#857d6e'); c.beginPath(); c.ellipse(x, y, 2 * g, 1.3 * g, 0, 0, 7); c.fill(); }
  c.restore();
  { const sr2 = zuf(29); for (let i = 0; i < 26; i++) { const [x, y] = tpt(1 + sr2() * .2, (sr2() < .5 ? -1 : 1) * (.45 + sr2() * .6)); nadelbaum(x, y, .55 + (y - 380) / 300); } } /* Wald auf dem Talboden vor der Moräne */
  // Endmoräne und Seitenmoränen von 1850 (Wälle aus Schutt am alten Eisrand)
  const wall = (p, b) => { c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = dk() ? '#5e594f' : '#8f8674'; c.lineWidth = b + 3; weich(p); c.stroke(); c.strokeStyle = dk() ? '#8a8477' : '#c9c0ac'; c.lineWidth = b; weich(p); c.stroke(); c.strokeStyle = dk() ? '#aaa395' : '#e6dfcf'; c.lineWidth = b * .3; weich(p.map(([x, y]) => [x - b * .2, y - b * .25])); c.stroke(); };
  const end = []; { const [cx, cy] = tp(.9), [nx, ny] = tn(.9), w = thw(.9) * 1.08; for (let a = 0; a <= Math.PI + 1e-6; a += Math.PI / 12) end.push([cx + nx * w * Math.cos(a) - ny * w * .6 * Math.sin(a), cy + ny * w * Math.cos(a) + nx * w * .6 * Math.sin(a)]); } wall(end, 7);
  if (heute) { const pa = [], pb = []; for (let s = .12; s <= .9; s += .04) { pa.push(tpt(s, 1.02)); pb.push(tpt(s, -1.02)); } wall(pa, 5 + 2); wall(pb, 7);
    // frisch freigelegter, heller Fels und Schutt zwischen heutigem und altem Eisrand
    c.save(); pfad(gletscherForm(.9, () => .99)); c.closePath(); c.clip(); c.fillStyle = dk() ? 'rgba(200,195,182,.28)' : 'rgba(232,227,215,.6)'; c.fillRect(10, 10, 820, 560); c.restore();
    // Gletschersee vor der heutigen Zunge
    const [lx, ly] = tpt(.6, 0); c.save(); c.translate(lx, ly); c.rotate(.5); c.fillStyle = vl(0, -18, 0, 18, dk() ? ['#2a7d86', '#16525a'] : ['#5fc4c9', '#2a9aa3']); c.beginPath(); c.ellipse(0, 0, 56, 20, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(-6, -4, 40, 9, 0, 3.4, 5.9); c.stroke(); c.restore(); }
  // Gletscherbach
  const bach = []; for (let s = heute ? .64 : .97; s <= 1.22; s += .04) bach.push(tpt(s, Math.sin(s * 22) * .12)); c.strokeStyle = dk() ? '#4f8aa0' : '#8ec5d6'; c.lineWidth = 5; c.lineCap = 'round'; weich(bach); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; weich(bach); c.stroke();
  // Gletscher: Fläche, Schatten an der linken Seite, Spalten, Mittelmoräne
  const P = gletscherForm(G.ende, ff); c.save(); pfad(P); c.closePath(); c.fillStyle = vl(120, 140, 620, 500, dk() ? ['#eaf0f6', '#bccbdb', '#93a8bd'] : ['#ffffff', '#d9e6f2', '#adc3d8']); c.fill(); c.clip();
  const sch = []; for (let s = 0; s <= G.ende; s += .02) sch.push(tpt(s, -ff(s))); for (let s = G.ende; s >= 0; s -= .02) sch.push(tpt(s, -ff(s) * .78)); pfad(sch); c.closePath(); c.fillStyle = dk() ? 'rgba(40,60,90,.22)' : 'rgba(70,100,140,.16)'; c.fill();
  if (heute) { c.fillStyle = vl(0, 220, 0, 320, ['rgba(110,100,85,0)', 'rgba(110,100,85,.5)']); c.fillRect(10, 200, 820, 140); } /* Schutt auf der dünnen Zunge */
  const gr = zuf(heute ? 5 : 6);
  for (let s = .16; s < G.ende - .03; s += (s > .24 && s < .4 ? .03 : .06)) { for (const [f0, f1] of [[-.8, -.5], [-.35, .05], [.2, .55], [.62, .85]]) { if (gr() < (s > .24 && s < .4 ? .2 : .55)) continue; const pts = []; for (let k = 0; k <= 6; k++) { const f = f0 + (f1 - f0) * k / 6, ds = .012 * (1 - f * f); pts.push(tpt(s + ds + (gr() - .5) * .004, f * ff(s))); }
      c.strokeStyle = dk() ? 'rgba(40,70,110,.75)' : 'rgba(50,85,125,.7)'; c.lineWidth = 1.7; weich(pts); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .9; weich(pts.map(([x, y]) => [x + .8, y + 1.4])); c.stroke(); } }
  for (let s = .2; s < G.ende - .05; s += .06) for (const sg of [-1, 1]) { const [x0, y0] = tpt(s, sg * ff(s) * .97), [x1, y1] = tpt(s - .03, sg * ff(s) * .78); c.strokeStyle = dk() ? 'rgba(40,70,110,.6)' : 'rgba(50,85,125,.55)'; c.lineWidth = 1.3; linie(x0, y0, x1, y1); } /* Randspalten */
  const mm = []; for (let s = .1; s <= G.ende; s += .04) mm.push(tpt(s, .12 * ff(s))); c.strokeStyle = dk() ? 'rgba(70,65,58,.75)' : 'rgba(95,85,72,.65)'; c.lineWidth = heute ? 3 : 4.5; weich(mm); c.stroke(); /* Mittelmoräne */
  c.restore(); pfad(P); c.closePath(); c.strokeStyle = dk() ? 'rgba(160,180,200,.7)' : 'rgba(110,140,170,.7)'; c.lineWidth = 1.2; c.stroke();
  // Firnbecken (Nährgebiet) unter den Gipfeln hinten links: zackiger oberer Rand, Felsinseln
  const k = heute ? .88 : 1, fo = [[22, 176], [36, 146], [58, 140], [74, 118], [98, 124], [122, 108], [146, 112], [170, 98], [196, 114], [222, 108], [252, 122], [280, 120], [304, 138], [330, 146]].map(([x, y]) => [176 + (x - 176) * k, 196 - (196 - y) * k]);
  const fp = fo.concat([[300, 158], tpt(.26, 1.02 * ff(.26)), tpt(.3, .3 * ff(.3)), tpt(.26, -1.02 * ff(.26)), [140, 204], [70, 194]]); /* unten läuft der Firn in den Gletscher über */
  pfad(fp); c.closePath(); c.fillStyle = vl(120, 140, 620, 500, dk() ? ['#eaf0f6', '#bccbdb', '#93a8bd'] : ['#ffffff', '#d9e6f2', '#adc3d8']); c.fill();
  c.fillStyle = dk() ? '#4c4f55' : '#7d8288'; for (const [x, y, b] of heute ? [[96, 140, 16], [250, 130, 12], [300, 158, 10], [170, 120, 9]] : [[110, 128, 8], [262, 132, 6]]) { c.beginPath(); c.moveTo(x - b, y + b * .5); c.lineTo(x - b * .2, y - b * .6); c.lineTo(x + b * .4, y - b * .3); c.lineTo(x + b, y + b * .5); c.closePath(); c.fill(); }
  c.strokeStyle = dk() ? 'rgba(80,100,130,.6)' : 'rgba(90,120,150,.55)'; c.lineWidth = 1.3; weich([[60, 150], [130, 128], [200, 132], [270, 140], [312, 156]].map(([x, y]) => [176 + (x - 176) * k, 196 - (196 - y) * k])); c.stroke(); /* Bergschrund */
};
const TCACHE = {};
const talBild = z0 => { const key = z0 + '|' + dk(); if (!TCACHE[key]) { const cv = document.createElement('canvas'); cv.width = 1640; cv.height = 1100; const alt = c; c = cv.getContext('2d'); c.scale(2, 2); c.translate(-10, -10); try { tal(z0); } finally { c = alt; } TCACHE[key] = cv; } return TCACHE[key]; }; /* Talbilder nur einmal zeichnen */
const malEis = S => {
  const sx = 10 + S.split * 820;
  bildfeld(10, 10, 820, 550, () => {
    c.save(); c.beginPath(); c.rect(10, 10, sx - 10, 550); c.clip(); c.drawImage(talBild('1850'), 10, 10, 820, 550); c.restore();
    c.save(); c.beginPath(); c.rect(sx, 10, 840 - sx, 550); c.clip(); c.drawImage(talBild('heute'), 10, 10, 820, 550); c.restore();
    // Trennlinie mit Griff
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(sx - 2, 10, 5, 550); c.fillStyle = '#ffffff'; c.fillRect(sx - 1.5, 10, 3, 550);
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, 520, 22, 0, 7); c.fill(); c.restore();
    pfeilSpitze(sx - 9, 520, Math.PI, 8, '#334155'); pfeilSpitze(sx + 9, 520, 0, 8, '#334155');
    if (sx > 110) txt('um 1850', 26, 44, { px: 20, fett: 1, farbe: '#f8fafc', halo: 2 }); if (sx < 720) txt('heute', 814, 44, { px: 20, fett: 1, al: 'right', farbe: '#f8fafc', halo: 2 });
    const lab = (s, x, y, [zx, zy], seite) => { c.font = fnt(13.5, 1); const bw = c.measureText(s).width; if (x >= zx) x = Math.min(x, 822 - bw); else x = Math.max(x, 18 + bw); if (seite === 'l' && zx > sx - 4 || seite === 'r' && zx < sx + 4) return; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.3; linie(x, y - 4, zx, zy); c.fillStyle = '#fff'; c.beginPath(); c.arc(zx, zy, 2.8, 0, 7); c.fill(); txt(s, x, y, { px: 13.5, fett: 1, farbe: '#f8fafc', halo: 2, al: x < zx ? 'right' : 'left' }); };
    lab('Nährgebiet (Firn)', 60, 236, [150, 170], 'l'); lab('Nährgebiet (Firn)', 60, 236, [150, 170], 'r'); 
    lab('Gletscherzunge um 1850', 700, 520, tpt(.93, 0), 'l'); lab('Eis füllt das Tal', 200, 300, tpt(.42, -.6), 'l');
    lab('Gletscherzunge heute', 140, 330, tpt(.5, -.3), 'r'); lab('Gletschersee', 640, 380, tpt(.6, .3), 'r');
    lab('Seitenmoräne (Eisrand um 1850)', 560, 220, tpt(.66, 1.02), 'r'); lab('heller Fels und Schutt: um 1850 noch unter Eis', 470, 190, tpt(.34, .88), 'r');
    lab('Endmoräne von 1850', 780, 450, tpt(.98, .7), 'r'); lab('Gletscherbach', 250, 540, tpt(1.08, -.3), 'r'); lab('Gletscherbach', 250, 540, tpt(1.08, -.3), 'l');
  });
  // Meereis der Arktis
  karte(840, 10, 400, 550, 'Arktisches Meereis im September'); txt('Fläche in Mio. km² (Richtwerte)', 856, 56, { px: 13, farbe: L.farbe('muted') });
  const x0 = 880, yb = 320, hk = 26; c.strokeStyle = L.farbe('field'); c.lineWidth = 1; for (let v = 0; v <= 8; v += 2) { c.strokeStyle = dk() ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'; linie(x0, yb - v * hk, 1226, yb - v * hk); txt(String(v), x0 - 8, yb - v * hk + 4, { px: 12, al: 'right', farbe: L.farbe('muted') }); }
  MEEREIS.forEach(([j, a], i) => { const bx = x0 + 6 + i * 31, hh = a * hk; c.fillStyle = vl(bx, 0, bx + 24, 0, dk() ? ['#e2e8f0', '#94a3b8'] : ['#f8fafc', '#a5b4c8']); c.fillRect(bx, yb - hh, 24, hh); c.strokeStyle = dk() ? '#64748b' : '#64748b'; c.strokeRect(bx + .5, yb - hh + .5, 23, hh - 1);
    txt(z(a, 1), bx + 12, yb - hh - 6, { px: 11, al: 'center' }); c.save(); c.translate(bx + 15, yb + 8); c.rotate(-Math.PI / 3); txt(String(j), 0, 0, { px: 11.5, al: 'right', farbe: L.farbe('muted') }); c.restore(); });
  // Flächenvergleich als Kreise (Fläche maßstäblich)
  const r1 = Math.sqrt(7.7) * 24, r2 = Math.sqrt(4.3) * 24, cy = 430, rD = Math.sqrt(.357) * 24;
  const scholle = (x, y, r) => { c.fillStyle = rgr(x - r * .3, y - r * .3, r * .1, r, dk() ? ['#f1f5f9', '#b8c6d6'] : ['#ffffff', '#c9d6e4']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = dk() ? '#475569' : '#94a3b8'; c.lineWidth = 1; c.stroke(); };
  scholle(936, cy, r1); scholle(1070, cy + r1 - r2, r2); c.fillStyle = dk() ? '#d97706' : '#f59e0b'; c.beginPath(); c.arc(1168, cy + r1 - rD, rD, 0, 7); c.fill();
  txt('1980', 936, cy + 5, { px: 15, fett: 1, al: 'center', farbe: '#1e293b' }); txt('2024', 1070, cy + r1 - r2 + 5, { px: 15, fett: 1, al: 'center', farbe: '#1e293b' });
  txt('Deutschland', 1168, cy + r1 - 2 * rD - 8, { px: 12, al: 'center', farbe: L.farbe('muted') });
  umbruch('Verlust seit 1980 ≈ 3,4 Mio. km² – etwa neunmal die Fläche Deutschlands. Kreisflächen maßstäblich.', 856, 516, 370, 18, { px: 13 });
  karte(10, 582, 1230, 178); txt('Gletscher und Eis', 30, 612, { px: 16, fett: 1 });
  umbruch('Die Alpengletscher haben seit etwa 1850 mehr als die Hälfte ihres Eises verloren, seit 2000 geht es schneller. Woran man die frühere Größe erkennt: an den scharfen Seitenmoränen, an der Endmoräne und am hellen, frisch geschliffenen Fels, auf dem noch keine Flechten wachsen. In Deutschland gibt es nur noch wenige sehr kleine Gletscher (Zugspitze, Watzmann). Das Meereis der Arktis ist im Spätsommer heute nur noch gut halb so groß wie um 1980. Schmilzt Meereis, steigt der Meeresspiegel dadurch kaum (es schwimmt schon) – schmelzende Gletscher und das Eis auf Grönland und der Antarktis lassen ihn aber steigen. Dunkles Wasser nimmt mehr Sonnenlicht auf als helles Eis: Das verstärkt die Erwärmung.', 30, 638, 1190, 21, { px: 14.5 });
};

// ======================================================================================
// Teil 3c: Extremwetter (Modell) und 3d: Pflanzen und Tiere
// ======================================================================================
// Modell: Tageshöchsttemperatur im Sommer (Juni–August, 92 Tage) normalverteilt, Mittel 23 °C, Streuung 4 °C (Richtwert für Mitteldeutschland).
const MU = 23, SIG = 4, TAGE = 92;
const phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const heisseTage = (w, grenze) => TAGE * (1 - phi((grenze - MU - w) / SIG));
const WETTER = {
  hitze: ['Hitze', 'Hitzewellen werden häufiger, länger und heißer – das ist am sichersten nachgewiesen. In Deutschland gibt es heute etwa dreimal so viele heiße Tage (über 30 °C) wie in den 1950er-Jahren. Hitze belastet besonders alte und kranke Menschen, Pflanzen und Tiere.'],
  regen: ['Starkregen', 'Warme Luft kann mehr Wasserdampf aufnehmen: pro 1 °C etwa 7 % mehr. Deshalb können Starkregen heftiger ausfallen. Die Flut im Ahrtal 2021 wurde durch einen solchen Starkregen ausgelöst; Fachleute schätzen, dass er durch den Klimawandel wahrscheinlicher geworden ist.'],
  duerre: ['Dürre', 'Bei höheren Temperaturen verdunstet mehr Wasser aus Boden und Pflanzen. Die trockenen Sommer 2018 bis 2020 haben in Deutschland Wälder, Felder und das Grundwasser stark belastet. Gleichzeitig steigt die Gefahr von Wald- und Flächenbränden.'],
  sturm: ['Stürme', 'Für Stürme in Deutschland gibt es bisher keinen klaren Trend. Weltweit werden tropische Wirbelstürme (Hurrikane, Taifune) im Mittel stärker und bringen mehr Regen; häufiger werden sie nach heutigem Wissen nicht. Ein höherer Meeresspiegel macht Sturmfluten gefährlicher.'] };
const kachelBild = (art, x, y, w, hh) => { c.save(); rr(x, y, w, hh, 8); c.clip();
  if (art === 'hitze') { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#5b3a1c', '#7a5426'] : ['#f6c46a', '#fde9b6']); c.fillRect(x, y, w, hh); M.leuchten(c, x + w * .7, y + hh * .3, 34, [255, 220, 120], .9); c.fillStyle = '#fff7d6'; c.beginPath(); c.arc(x + w * .7, y + hh * .3, 13, 0, 7); c.fill();
    c.fillStyle = dk() ? '#6b5530' : '#c9a94e'; c.fillRect(x, y + hh * .72, w, hh); c.strokeStyle = dk() ? '#8a6e3a' : '#a88a35'; c.lineWidth = 1; for (let i = 0; i < 12; i++) linie(x + i * 10, y + hh, x + i * 10 + 4, y + hh * .74); }
  else if (art === 'regen') { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#1f2937', '#374151'] : ['#64748b', '#94a3b8']); c.fillRect(x, y, w, hh); wolke(x + w * .5, y + 22, .55, .95, true);
    c.strokeStyle = dk() ? 'rgba(180,200,230,.6)' : 'rgba(230,240,255,.8)'; c.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const rx = x + (i * 13 + T * 140) % w, ry = y + 34 + ((i * 29 + T * 260) % (hh - 40)); linie(rx, ry, rx - 3, ry + 9); }
    c.fillStyle = dk() ? 'rgba(80,110,140,.8)' : 'rgba(110,140,170,.85)'; c.fillRect(x, y + hh - 14, w, 14); }
  else if (art === 'duerre') { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#4a3a28', '#6a5236'] : ['#e8d3a6', '#d9b77b']); c.fillRect(x, y, w, hh); const r = zuf(5); c.strokeStyle = dk() ? '#2a2016' : '#7c5a32'; c.lineWidth = 1.6;
    /* Trockenrisse: unregelmäßige Schollen, nach hinten (oben) kleiner */
    const nx = 7, ny = 5, P = []; for (let j = 0; j <= ny; j++) { P.push([]); for (let i = 0; i <= nx; i++) { const t = j / ny; P[j].push([x - 6 + i * (w + 12) / nx + (r() - .5) * 12, y + 22 + Math.pow(t, 1.4) * (hh - 18) + (r() - .5) * 6 * (.4 + t)]); } }
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { c.lineWidth = .8 + j * .35; if (i < nx) linie(...P[j][i], ...P[j][i + 1]); if (j < ny) linie(...P[j][i], ...P[j + 1][i]); }
    c.fillStyle = 'rgba(255,240,210,.18)'; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [ax, ay] = P[j][i]; c.fillRect(ax + 2, ay + 1.5, 6 + j, 1.5); } /* helle Schollenkanten */ }
  else { c.fillStyle = vl(0, y, 0, y + hh, dk() ? ['#1f2937', '#334155'] : ['#7b8794', '#b7c1cb']); c.fillRect(x, y, w, hh); wolke(x + w * .35, y + 18, .45, .9, true);
    c.fillStyle = dk() ? '#2c4423' : '#5b7f3d'; c.fillRect(x, y + hh - 12, w, 12); for (const bx of [x + w * .3, x + w * .72]) { c.save(); c.translate(bx, y + hh - 12); c.rotate(.3 + Math.sin(T * 3) * .05); laubbaum(0, 0, .95); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const yy = y + 40 + i * 12, xx = x + ((T * 120 + i * 40) % (w + 40)) - 40; linie(xx, yy, xx + 26, yy + 3); } }
  c.restore(); };
const malWetter = S => {
  bildfeld(10, 10, 820, 550, () => { c.fillStyle = L.farbe('surface'); c.fillRect(10, 10, 820, 550);
    txt('Modell: Tageshöchsttemperaturen im Sommer', 30, 44, { px: 18, fett: 1 }); txt('Häufigkeit der Tage', 30, 66, { px: 13, farbe: L.farbe('muted') });
    const X = t => 70 + (t - 8) / 30 * 730, Y = p => 500 - p * 3600, dichte = (t, w) => Math.exp(-((t - MU - w) ** 2) / (2 * SIG * SIG)) / (SIG * Math.sqrt(2 * Math.PI));
    c.strokeStyle = L.farbe('field'); c.lineWidth = 1.5; linie(70, 500, 800, 500); for (let t = 10; t <= 38; t += 4) { linie(X(t), 500, X(t), 506); txt(t + ' °C', X(t), 524, { px: 13, al: 'center', farbe: L.farbe('muted') }); }
    const zeichne = (w, fuell, rand, strich) => { c.beginPath(); c.moveTo(X(8), 500); for (let t = 8; t <= 38; t += .2) c.lineTo(X(t), Y(dichte(t, w))); c.lineTo(X(38), 500); c.closePath(); if (fuell) { c.fillStyle = fuell; c.fill(); }
      c.beginPath(); for (let t = 8; t <= 38; t += .2) c.lineTo(X(t), Y(dichte(t, w))); c.strokeStyle = rand; c.lineWidth = 2.4; c.setLineDash(strich || []); c.stroke(); c.setLineDash([]); };
    zeichne(0, dk() ? 'rgba(96,165,250,.16)' : 'rgba(37,99,235,.1)', dk() ? '#60a5fa' : '#2563eb', S.warm ? [7, 5] : null);
    if (S.warm) zeichne(S.warm, dk() ? 'rgba(248,113,113,.14)' : 'rgba(220,38,38,.08)', dk() ? '#f87171' : '#dc2626');
    // heiße Tage: Fläche rechts von 30 °C
    for (const [w, f] of S.warm ? [[0, 'rgba(37,99,235,.45)'], [S.warm, 'rgba(220,38,38,.6)']] : [[0, 'rgba(37,99,235,.55)']]) { c.beginPath(); c.moveTo(X(30), 500); for (let t = 30; t <= 38; t += .2) c.lineTo(X(t), Y(dichte(t, w))); c.lineTo(X(38), 500); c.closePath(); c.fillStyle = f; c.fill(); }
    c.strokeStyle = dk() ? '#fbbf24' : '#d97706'; c.lineWidth = 1.6; c.setLineDash([6, 4]); linie(X(30), 120, X(30), 500); linie(X(35), 120, X(35), 500); c.setLineDash([]);
    txt('heißer Tag: über 30 °C', X(30) + 6, 136, { px: 13, fett: 1, farbe: dk() ? '#fbbf24' : '#b45309' }); txt('extreme Hitze', X(35) + 6, 160, { px: 13, farbe: dk() ? '#fbbf24' : '#b45309' }); txt('über 35 °C', X(35) + 6, 176, { px: 13, farbe: dk() ? '#fbbf24' : '#b45309' });
    const h0 = heisseTage(0, 30), h1 = heisseTage(S.warm, 30), e0 = heisseTage(0, 35), e1 = heisseTage(S.warm, 35);
    c.fillStyle = dk() ? 'rgba(15,20,30,.85)' : 'rgba(255,255,255,.92)'; rr(56, 92, 330, S.warm ? 124 : 70, 10); c.fill(); c.strokeStyle = L.farbe('line'); c.stroke();
    txt('früher: ≈ ' + z(h0, 0) + ' heiße Tage pro Sommer', 72, 120, { px: 15, fett: 1, farbe: dk() ? '#93c5fd' : '#1d4ed8' }); txt('davon über 35 °C: ≈ ' + z(e0, 1), 72, 144, { px: 13.5, farbe: L.farbe('muted') });
    if (S.warm) { txt('+' + z(S.warm, 1) + ' °C: ≈ ' + z(h1, 0) + ' heiße Tage (× ' + z(h1 / h0, 1) + ')', 72, 176, { px: 15, fett: 1, farbe: dk() ? '#fca5a5' : '#b91c1c' }); txt('davon über 35 °C: ≈ ' + z(e1, 1) + ' (× ' + z(e1 / e0, 0) + ')', 72, 200, { px: 13.5, farbe: L.farbe('muted') }); }
    txt('Modellwerte zur Veranschaulichung (92 Sommertage, Mittel 23 °C) – keine Wettervorhersage', 30, 548, { px: 12.5, farbe: L.farbe('muted') }); });
  karte(840, 10, 400, 550, 'Extremwetter – antippen');
  Object.entries(WETTER).forEach(([k, [t]], i) => { const y = 48 + i * 126, akt = AKTIV === k; c.fillStyle = akt ? (dk() ? 'rgba(45,212,191,.16)' : 'rgba(15,118,110,.1)') : 'transparent'; rr(852, y, 376, 116, 10); c.fill(); c.strokeStyle = akt ? '#0f766e' : L.farbe('line'); c.lineWidth = akt ? 2.4 : 1; c.stroke();
    kachelBild(k, 860, y + 8, 132, 100); txt(t, 1006, y + 36, { px: 18, fett: 1 }); umbruch(WETTER[k][1].split('. ')[0] + '.', 1006, y + 60, 214, 17, { px: 12.5, farbe: L.farbe('muted') }); ziel(k, 852, y, 376, 116); });
  karte(10, 582, 1230, 178); const K = WETTER[AKTIV];
  if (K) { txt(K[0], 30, 612, { px: 16, fett: 1 }); umbruch(K[1], 30, 638, 1190, 21, { px: 14.5 }); }
  else { txt('Kleine Verschiebung – große Wirkung', 30, 612, { px: 16, fett: 1 }); umbruch('Wird es im Mittel nur etwas wärmer, verschiebt sich die ganze Verteilung. Dann werden sehr heiße Tage viel häufiger, sehr kalte Tage seltener. Einzelne Wetterereignisse gab es schon immer – der Klimawandel verändert, wie oft und wie stark sie auftreten. Tippe rechts eine Kachel an.', 30, 638, 1190, 21, { px: 14.5 }); }
};

// Höhenstufen der Alpen-Nordseite (Richtwerte): Laub-/Mischwald bis ≈ 1200 m, Nadelwald bis zur Baumgrenze ≈ 1900 m, alpine Matten bis ≈ 2500 m, Fels bis zur Schneegrenze ≈ 2900 m
const STUFEN = [['laub', 'Laub- und Mischwald', 1200, '#3f8541'], ['nadel', 'Nadelwald', 1900, '#215634'], ['matte', 'Alpine Matten, Zwergsträucher', 2500, '#9cae5a'], ['fels', 'Fels, Polsterpflanzen', 2900, '#8f8a82'], ['schnee', 'Schnee und Eis', 9999, '#f1f5f9']];
const NATUR = {
  berg: ['Bergpflanzen', 'Pflanzen der Hochgebirge wandern mit der Wärme nach oben. Auf den Gipfeln wird es eng: Wer schon ganz oben wächst, kann nicht weiter ausweichen. Die Baumgrenze steigt, alpine Matten werden kleiner.'],
  wald: ['Wald in Deutschland', 'Fichten leiden unter Trockenheit und Hitze; geschwächte Bäume werden vom Borkenkäfer befallen. Seit 2018 sind große Fichtenwälder abgestorben. Förster pflanzen Mischwälder mit Arten, die Wärme und Trockenheit besser vertragen.'],
  frueh: ['Frühling kommt früher', 'Viele Pflanzen blühen heute deutlich früher im Jahr als vor 60 Jahren, die Vegetationszeit ist länger. Passen Blütezeit und die Zeit der bestäubenden Insekten oder Zugvögel nicht mehr zusammen, fehlt Nahrung.'],
  meer: ['Meer: Fische und Korallen', 'Fischarten wie der Kabeljau weichen in der Nordsee in kühlere Gebiete nach Norden aus, wärmeliebende Arten wandern ein. In tropischen Meeren bleichen Korallen bei zu warmem Wasser aus und können absterben. Saureres Wasser erschwert den Bau von Kalkschalen.'],
  eis: ['Tiere des Eises', 'Eisbären jagen Robben vom Meereis aus. Bildet sich das Eis später und schmilzt es früher, wird die Jagdzeit kürzer. Auch Pinguine und Robben in der Antarktis sind auf Eis angewiesen.'],
  neu: ['Neue Arten', 'Wärmeliebende Arten breiten sich nach Norden aus. In Deutschland sind das zum Beispiel die Asiatische Tigermücke oder die Gottesanbeterin. Manche neue Arten können Krankheiten übertragen oder heimische Arten verdrängen.'] };
let NCACHE = null;
const malNatur = S => {
  const w = S.hoehe, dh = w * 155, Yh = m => 548 - (m - 400) * .164;
  // Bergmassiv mit Haupt- und Nebengipfel, Graten und Rinnen (frei gezeichnet); Grenzen der Stufen leicht wellig wie in der Natur
  const berg = [[10, 520], [60, 486], [110, 452], [150, 440], [196, 392], [236, 350], [262, 318], [290, 300], [318, 250], [340, 214], [362, 178], [384, 150], [398, 128], [412, 118], [424, 124], [438, 104], [452, 92],
    [466, 84], [478, 96], [494, 104], [512, 132], [536, 160], [552, 196], [580, 214], [604, 236], [640, 282], [676, 316], [712, 356], [748, 380], [790, 420], [830, 446], [830, 560], [10, 560]];
  const grate = [[[466, 84], [446, 150], [424, 220], [396, 290]], [[466, 84], [494, 150], [522, 214], [552, 280]], [[452, 92], [462, 170], [458, 250]], [[412, 118], [392, 190], [364, 250]]];
  const grenze = (m, x) => Yh(m) + Math.sin(x * .031 + m * .01) * 7 + Math.sin(x * .089) * 3;
  const nkey = w + '|' + dk(); if (!NCACHE || NCACHE.key !== nkey) { const cv = document.createElement('canvas'); cv.width = 1640; cv.height = 1100; const alt = c; c = cv.getContext('2d'); c.scale(2, 2); c.translate(-10, -10); try { (() => { himmel(10, 10, 820, 550); wolke(150, 90, .7, .7); wolke(700, 140, .6, .6);
    // Vorberge im Dunst
    c.fillStyle = dk() ? '#28374a' : '#9fb3c6'; pfad([[10, 330], [90, 300], [160, 330], [10, 380]]); c.closePath(); c.fill(); pfad([[640, 330], [740, 280], [830, 300], [830, 420]]); c.closePath(); c.fill();
    c.save(); pfad(berg); c.closePath(); c.clip();
    let unten = 0; for (const [k, , oben, f] of STUFEN) { const o = oben + (oben < 9999 ? dh : 0); c.fillStyle = nacht(f); c.beginPath(); c.moveTo(10, 570);
      for (let x = 10; x <= 830; x += 10) c.lineTo(x, unten ? grenze(unten, x) : 570); for (let x = 830; x >= 10; x -= 10) c.lineTo(x, o < 9999 ? grenze(o, x) : 0); c.closePath(); c.fill();
      if (k === 'fels' || k === 'schnee') { c.strokeStyle = k === 'fels' ? 'rgba(40,35,30,.35)' : 'rgba(120,140,170,.35)'; c.lineWidth = 1.2; const r = zuf(3); for (let i = 0; i < 70; i++) { const x = 300 + r() * 340, y = Yh(Math.min(o, 3300)) + r() * (Yh(unten) - Yh(Math.min(o, 3300))); linie(x, y, x + (x < 466 ? -8 : 8), y + 12); } }
      if (k === 'matte') { const r = zuf(11); for (let i = 0; i < 220; i++) { const x = 30 + r() * 790, y = Yh(o) + r() * (Yh(unten) - Yh(o)); c.fillStyle = r() < .5 ? 'rgba(80,100,40,.45)' : 'rgba(210,220,140,.35)'; c.fillRect(x, y, 3, 2); } }
      unten = o; }
    // Grate (Licht links) und Rinnen
    for (const g of grate) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 6; weich(g); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; weich(g.map(([x, y]) => [x - 4, y])); c.stroke(); }
    const r = zuf(13); for (let i = 0; i < 300; i++) { const x = 20 + r() * 800, y = 200 + r() * 350, m = 400 + (548 - y) / .164, bg = 1900 + dh + Math.sin(x * .031) * 40; if (m < bg - 30 && m > 450) { const s = .3 + (y - 200) / 900; (m > 1200 + dh || r() < .3 ? nadelbaum : laubbaum)(x, y, s); } }
    c.fillStyle = vl(10, 0, 830, 0, ['rgba(255,255,255,.16)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.34)']); c.fillRect(10, 10, 820, 550); /* Licht links, Schatten rechts */
    c.restore();
    pfad(berg.slice(0, -2)); c.strokeStyle = dk() ? 'rgba(255,255,255,.3)' : 'rgba(40,40,40,.35)'; c.lineWidth = 1.4; c.stroke();
    // Höhenskala und Stufengrenzen
    for (let m = 500; m <= 3000; m += 500) { txt(tausend(m) + ' m', 22, Yh(m) + 4, { px: 12, farbe: '#f8fafc', halo: 2 }); }
    let u = 400; STUFEN.forEach(([k, n, oben]) => { const o = Math.min(oben + (oben < 9999 ? dh : 0), 3200), mitte = (Math.max(u, 400) + Math.min(o, 3150)) / 2; if (o > u + 60 && u < 3150) txt(n, 832 - 18, Yh(mitte) + 4, { px: 13.5, fett: 1, al: 'right', farbe: '#f8fafc', halo: 2 }); u = o; });
    const bg = 1900 + dh; c.strokeStyle = '#fbbf24'; c.lineWidth = 2; c.setLineDash([8, 5]); linie(90, Yh(bg), 760, Yh(bg)); c.setLineDash([]); txt('Baumgrenze ≈ ' + tausend(bg) + ' m', 94, Yh(bg) - 7, { px: 13.5, fett: 1, farbe: '#fde68a', halo: 2 });
    if (w) { c.strokeStyle = 'rgba(253,230,138,.6)'; c.lineWidth = 1.4; c.setLineDash([3, 4]); linie(90, Yh(1900), 760, Yh(1900)); c.setLineDash([]); txt('früher ≈ 1 900 m', 94, Yh(1900) + 16, { px: 12.5, farbe: '#fde68a', halo: 2 }); }
    txt(w ? '+' + z(w, 1) + ' °C: alle Stufen ≈ ' + tausend(dh) + ' m höher' + (2900 + dh > 3200 ? ' – kein Schnee mehr am Gipfel' : '') : 'heute (vereinfachte Höhenstufen, Alpen-Nordseite)', 26, 40, { px: 15, fett: 1, farbe: '#f8fafc', halo: 2 }); })(); } finally { c = alt; } NCACHE = { key: nkey, cv }; }
  bildfeld(10, 10, 820, 550, () => c.drawImage(NCACHE.cv, 10, 10, 820, 550)); /* Bild wird nur bei Änderung neu gezeichnet (viele Bäume) */
  karte(840, 10, 400, 550, 'Pflanzen und Tiere – antippen');
  Object.entries(NATUR).forEach(([k, [t, s]], i) => { const y = 46 + i * 84, akt = AKTIV === k; c.fillStyle = akt ? (dk() ? 'rgba(45,212,191,.16)' : 'rgba(15,118,110,.1)') : 'transparent'; rr(852, y, 376, 76, 10); c.fill(); c.strokeStyle = akt ? '#0f766e' : L.farbe('line'); c.lineWidth = akt ? 2.4 : 1; c.stroke();
    txt(t, 868, y + 28, { px: 16.5, fett: 1 }); umbruch(s.split('. ')[0] + '.', 868, y + 50, 350, 16, { px: 12.5, farbe: L.farbe('muted') }); ziel(k, 852, y, 376, 76); });
  karte(10, 582, 1230, 178); const K = NATUR[AKTIV];
  if (K) { txt(K[0], 30, 612, { px: 16, fett: 1 }); umbruch(K[1], 30, 638, 1190, 21, { px: 14.5 }); }
  else { txt('Lebensräume verschieben sich', 30, 612, { px: 16, fett: 1 }); umbruch('Viele Pflanzen und Tiere sind an ein bestimmtes Klima angepasst. Wird es wärmer, wandern sie nach Norden oder in größere Höhen – wenn sie können. Wer nicht schnell genug ausweichen kann oder keinen Platz mehr findet, wird seltener. Gleichzeitig wandern wärmeliebende Arten ein. Tippe rechts eine Kachel an.', 30, 638, 1190, 21, { px: 14.5 }); }
};
const malFolgen = S => { if (S.folge === 'meer') malMeer(S); else if (S.folge === 'eis') malEis(S); else if (S.folge === 'wetter') malWetter(S); else malNatur(S); };

// ======================================================================================
// Teil 4: Was hilft? Vergleich und grober CO₂-Rechner
// ======================================================================================
// Emissionsfaktoren mit Vorketten, gerundet (UBA; Lebensmittel: ifeu 2020). CO₂e = CO₂-Äquivalente (Methan usw. eingerechnet).
const VGL = {
  strom: { knopf: '⚡ Strom (je kWh)', titel: 'Treibhausgase je Kilowattstunde Strom', einheit: 'g CO₂e/kWh', werte: [['Braunkohle', 1100, '#57534e'], ['Steinkohle', 900, '#44403c'], ['Erdgas', 400, '#ca8a04'],
      ['Strommix Deutschland 2024', 360, '#64748b'], ['Photovoltaik', 50, '#f59e0b'], ['Wasserkraft', 10, '#0ea5e9'], ['Wind an Land', 10, '#22c55e']],
    text: 'Erneuerbare Energien: Wind, Sonne und Wasser erzeugen Strom fast ohne Treibhausgase (es zählt nur der Bau der Anlagen). Der Strom aus Braunkohle verursacht rund hundertmal so viel. Je mehr Strom aus erneuerbaren Quellen kommt, desto klimafreundlicher werden auch Wärmepumpen und Elektroautos.' },
  waerme: { knopf: '🔥 Heizen (je kWh Wärme)', titel: 'Treibhausgase je Kilowattstunde Wärme', einheit: 'g CO₂e/kWh', werte: [['Heizöl', 320, '#57534e'], ['Erdgas', 250, '#ca8a04'], ['Fernwärme (Mittel)', 200, '#b45309'],
      ['Wärmepumpe mit Strommix', 120, '#64748b'], ['Holzpellets', 30, '#92400e'], ['Wärmepumpe mit Ökostrom', 20, '#22c55e']],
    text: 'Energie sparen: Die beste Kilowattstunde ist die, die man nicht braucht. Eine gute Dämmung kann den Heizbedarf mehr als halbieren. 1 °C weniger Raumtemperatur spart etwa 6 % Heizenergie. Stoßlüften statt Kippfenster, Geräte ganz ausschalten, LED-Lampen (etwa 80 % weniger Strom als Glühlampen).' },
  verkehr: { knopf: '🚆 Verkehr (je Personenkilometer)', titel: 'Treibhausgase je Person und Kilometer', einheit: 'g CO₂e/Pkm', werte: [['Flugzeug (Inland)', 250, '#7c3aed'], ['Auto (Benzin/Diesel)', 165, '#dc2626'],
      ['Linienbus', 90, '#f59e0b'], ['Elektroauto (Strommix)', 90, '#64748b'], ['Bahn Nahverkehr', 55, '#0ea5e9'], ['Bahn Fernverkehr', 30, '#2563eb'], ['Fahrrad, zu Fuß', 0, '#22c55e']],
    text: 'Verkehr: Kurze Wege mit Fahrrad oder zu Fuß, längere mit Bus und Bahn. Im Auto zu mehreren fahren teilt den Ausstoß. Ein Flug nach Mallorca und zurück verursacht pro Person etwa so viel wie ein halbes Jahr Autofahren. Werte für Auto und Bus mit durchschnittlicher Besetzung.' },
  essen: { knopf: '🥕 Ernährung (je kg)', titel: 'Treibhausgase je Kilogramm Lebensmittel', einheit: 'kg CO₂e/kg', werte: [['Rindfleisch', 13.6, '#991b1b'], ['Butter', 9, '#eab308'], ['Käse', 5.7, '#f59e0b'],
      ['Geflügel', 5.5, '#ea580c'], ['Schweinefleisch', 4.6, '#f472b6'], ['Milch', 1.4, '#e2e8f0'], ['Tofu', 1, '#d6d3d1'], ['Brot', .8, '#b45309'], ['Äpfel (regional)', .3, '#16a34a'], ['Kartoffeln', .2, '#a16207']],
    text: 'Ernährung: Rinder bilden bei der Verdauung Methan, dazu kommen Futteranbau und Gülle. Darum verursachen Rindfleisch, Butter und Käse viel. Pflanzliche Lebensmittel aus der Region und der Saison verursachen meist am wenigsten. Und: Weggeworfene Lebensmittel wurden umsonst erzeugt.' } };
// CO₂-Rechner (grob), Werte in t CO₂e pro Person und Jahr, angelehnt an den UBA-CO₂-Rechner (gerundet). Durchschnitt Deutschland ≈ 10 t.
const R_START = { flaeche: 40, haus: 120, heizung: 'gas', strom: 1100, oeko: false, km: 8000, antrieb: 'benzin', oepnv: 2000, flug: 'kurz', essen: 'misch', regional: false, konsum: 'mittel' };
const HEIZ = { oel: ['Heizöl', .32], gas: ['Erdgas', .25], fern: ['Fernwärme', .2], wp: ['Wärmepumpe', .12], wpoeko: ['Wärmepumpe + Ökostrom', .02], pellet: ['Holzpellets', .03] };
const ANTRIEB = { benzin: ['Benzin/Diesel', .2], eauto: ['Elektroauto (Strommix)', .09], eoeko: ['Elektroauto + Ökostrom', .04] };
const FLUG = { kein: ['keine Flüge', 0], kurz: ['1 Mittelstreckenflug hin und zurück (z. B. Mallorca)', .6], fern: ['1 Fernflug hin und zurück (z. B. USA)', 3], beide: ['beides', 3.6] };
const ESSEN = { viel: ['viel Fleisch', 2.1], misch: ['Mischkost', 1.7], wenig: ['wenig Fleisch', 1.4], vegetarisch: ['vegetarisch', 1.2], vegan: ['vegan', .9] };
const KONSUM = { sparsam: ['sparsam (wenig Neues, gebraucht kaufen)', 2], mittel: ['durchschnittlich', 3.4], viel: ['viel (oft neue Kleidung, Technik)', 5] };
const OEFF = 1;  /* öffentliche Emissionen pro Person (Straßen, Schulen, Krankenhäuser, Verwaltung), grob */
const rechne = R => [['Heizen', R.flaeche * R.haus * HEIZ[R.heizung][1] / 1000], ['Strom', R.strom * (R.oeko ? .03 : .36) / 1000],
  ['Auto', R.km * ANTRIEB[R.antrieb][1] / 1000], ['Bus und Bahn', R.oepnv * .06 / 1000], ['Flüge', FLUG[R.flug][1]], ['Ernährung', ESSEN[R.essen][1] - (R.regional ? .15 : 0)],
  ['Konsum', KONSUM[R.konsum][1]], ['Öffentliches (fest)', OEFF]];
const RFARBE = { Heizen: '#ea580c', Strom: '#eab308', Auto: '#dc2626', 'Bus und Bahn': '#0ea5e9', Flüge: '#7c3aed', Ernährung: '#16a34a', Konsum: '#db2777', 'Öffentliches (fest)': '#64748b' };
const tipps = R => { const basis = rechne(R).reduce((s, e) => s + e[1], 0), probe = (ae, txt) => { const neu = Object.assign({}, R, ae), d = basis - rechne(neu).reduce((s, e) => s + e[1], 0); return [d, txt]; };
  return [probe({ heizung: 'wpoeko' }, 'Heizung: Wärmepumpe mit Ökostrom'), probe({ haus: 60 }, 'Haus gut dämmen'), probe({ oeko: true }, 'Ökostrom beziehen'), probe({ km: Math.max(0, R.km - 5000) }, '5000 km weniger Auto (Rad, Bus, Bahn)'),
    probe({ antrieb: 'eoeko' }, 'Elektroauto mit Ökostrom'), probe({ flug: 'kein' }, 'auf Flüge verzichten'), probe({ essen: 'vegetarisch', regional: true }, 'vegetarisch, regional und saisonal essen'),
    probe({ konsum: 'sparsam' }, 'weniger Neues kaufen, länger nutzen'), probe({ flaeche: Math.max(25, R.flaeche - 10) }, '10 m² weniger Wohnfläche pro Person')].filter(e => e[0] > .05).sort((a, b) => b[0] - a[0]).slice(0, 3); };
const rechnerRegler = (v_, reg, S, merk, neu) => { const R = S.R, w = (titel, opts, key) => reg.append(v_.titel(titel), v_.wahl(opts, R[key], x => { R[key] = x; merk(); }));
  w('Wohnfläche pro Person', [[25, '25 m²'], [40, '40 m²'], [60, '60 m²']], 'flaeche'); w('Gebäude', [[180, 'ungedämmt'], [120, 'teilweise saniert'], [60, 'gut gedämmt']], 'haus');
  w('Heizung', Object.entries(HEIZ).map(([k, d]) => [k, d[0]]), 'heizung'); w('Strom pro Person und Jahr', [[600, '600 kWh'], [1100, '1100 kWh'], [1800, '1800 kWh']], 'strom');
  w('Stromtarif', [[false, 'Strommix'], [true, 'Ökostrom']], 'oeko'); w('Auto: km pro Jahr', [[0, 'kein Auto'], [3000, '3000'], [8000, '8000'], [15000, '15 000']], 'km');
  w('Antrieb', Object.entries(ANTRIEB).map(([k, d]) => [k, d[0]]), 'antrieb'); w('Bus und Bahn: km pro Jahr', [[0, '0'], [2000, '2000'], [5000, '5000'], [10000, '10 000']], 'oepnv');
  w('Flüge pro Jahr', Object.entries(FLUG).map(([k, d]) => [k, d[0]]), 'flug'); w('Ernährung', Object.entries(ESSEN).map(([k, d]) => [k, d[0]]), 'essen');
  w('Lebensmittel', [[false, 'egal woher'], [true, 'regional, saisonal, wenig weggeworfen']], 'regional'); w('Konsum (Kleidung, Technik, Freizeit)', Object.entries(KONSUM).map(([k, d]) => [k, d[0]]), 'konsum');
  reg.append(v_.knopf('↺ Durchschnittswerte', () => { Object.assign(R, R_START); merk(); neu(); }),
    v_.text('Grobe Richtwerte, angelehnt an den CO₂-Rechner des Umweltbundesamts. Für Schülerinnen und Schüler: die Werte der Familie, geteilt durch die Zahl der Personen.')); };

const malVergleich = S => { const D = VGL[S.kat];
  karte(10, 10, 1230, 560, D.titel); txt('gerundete Richtwerte (' + D.einheit + ', mit Herstellung und Vorketten)', 1222, 36, { px: 13, al: 'right', farbe: L.farbe('muted') });
  const max = Math.max(...D.werte.map(e => e[1])), n = D.werte.length, zh = Math.min(62, 470 / n), x0 = 300, bwMax = 820;
  D.werte.forEach(([name, wert, f], i) => { const y = 64 + i * zh, bw = Math.max(3, wert / max * bwMax), akt = AKTIV === 'v' + i;
    txt(name, x0 - 16, y + zh / 2 + 5, { px: 15.5, fett: akt, al: 'right' });
    c.save(); c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = vl(0, y + 8, 0, y + zh - 8, [dunkler(f, 1.18), f, dunkler(f, .78)]); rr(x0, y + 8, bw, zh - 16, 6); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.28)'; rr(x0 + 3, y + 10, Math.max(0, bw - 6), (zh - 16) * .3, 4); c.fill();
    if (akt) { c.strokeStyle = '#0f766e'; c.lineWidth = 3; rr(x0 - 2, y + 6, bw + 4, zh - 12, 7); c.stroke(); }
    txt((wert < 1 && wert > 0 ? z(wert, 1) : wert >= 1 && wert < 20 && !Number.isInteger(wert) ? z(wert, 1) : tausend(wert)) + ' ' + D.einheit.split('/')[0].replace('CO₂e', '').trim(), x0 + bw + 10, y + zh / 2 + 5, { px: 15, fett: 1 });
    ziel('v' + i, 20, y, 1210, zh); });
  karte(10, 582, 1230, 178); txt('Was hilft?', 30, 612, { px: 16, fett: 1 }); umbruch(D.text, 30, 638, 1190, 21, { px: 14.5 });
  if (AKTIV && AKTIV[0] === 'v') { const e = D.werte[+AKTIV.slice(1)]; if (e) { const ref = D.werte[0]; txt(e[0] + ': ' + (e[1] ? 'etwa ' + z(e[1] / ref[1] * 100, 0) + ' % von ' + ref[0] : 'fast kein Ausstoß beim Fahren'), 30, 740, { px: 14.5, fett: 1, farbe: L.farbe('acc') }); } } };
const malRechner = S => { const r = rechne(S.R), sum = r.reduce((s, e) => s + e[1], 0);
  karte(10, 10, 1230, 750, 'Mein CO₂-Fußabdruck (grob)'); txt('t CO₂e pro Person und Jahr · gerundete Richtwerte (angelehnt an den UBA-CO₂-Rechner)', 1222, 36, { px: 13, al: 'right', farbe: L.farbe('muted') });
  txt('≈ ' + z(sum, 1) + ' t', 30, 96, { px: 46, fett: 1, farbe: sum > 9 ? (dk() ? '#f87171' : '#b91c1c') : sum > 5 ? (dk() ? '#fbbf24' : '#b45309') : (dk() ? '#4ade80' : '#15803d') });
  txt('CO₂-Äquivalente pro Jahr', 30, 122, { px: 15, farbe: L.farbe('muted') });
  const x0 = 260, sk = 60, yb = 160;
  const balken = (y, teile, name, hh = 44) => { txt(name, x0 - 14, y + hh / 2 + 5, { px: 15, fett: 1, al: 'right' }); let x = x0;
    for (const [n, w] of teile) { const bw = w * sk; if (bw < .5) continue; const f = RFARBE[n] || '#64748b'; c.fillStyle = vl(0, y, 0, y + hh, [dunkler(f, 1.2), f, dunkler(f, .78)]); c.fillRect(x, y, bw - 1.5, hh);
      if (bw > 34) txt(z(w, 1), x + bw / 2, y + hh / 2 + 5, { px: 13, fett: 1, al: 'center', farbe: '#fff' }); x += bw; } return x; };
  for (let t = 0; t <= 16; t += 2) { const x = x0 + t * sk; c.strokeStyle = dk() ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'; c.lineWidth = 1; linie(x, yb - 8, x, yb + 196); txt(t + ' t', x, yb + 214, { px: 12.5, al: 'center', farbe: L.farbe('muted') }); }
  balken(yb, r, 'Deine Angaben');
  balken(yb + 62, [['Heizen', 1.7], ['Strom', .4], ['Auto', 1.6], ['Bus und Bahn', .1], ['Flüge', .4], ['Ernährung', 1.7], ['Konsum', 3.4], ['Öffentliches (fest)', 1]], 'Ø Deutschland ≈ 10 t', 30);
  c.fillStyle = dk() ? '#475569' : '#94a3b8'; c.fillRect(x0, yb + 108, 6.5 * sk, 30); txt('≈ 6–7 t', x0 + 6.5 * sk + 10, yb + 128, { px: 13.5, fett: 1 }); txt('Ø Welt', x0 - 14, yb + 128, { px: 15, fett: 1, al: 'right' });
  c.fillStyle = '#16a34a'; c.fillRect(x0, yb + 154, 1 * sk, 30); txt('unter 1 t: klimaverträglich (langfristiges Ziel)', x0 + 1 * sk + 10, yb + 174, { px: 13.5, fett: 1, farbe: dk() ? '#4ade80' : '#15803d' }); txt('Ziel', x0 - 14, yb + 174, { px: 15, fett: 1, al: 'right' });
  // Legende
  let lx = 30, ly = yb + 252; for (const [n, w] of r) { c.fillStyle = RFARBE[n]; rr(lx, ly - 12, 16, 16, 3); c.fill(); const s = n + ': ' + z(w, 1) + ' t'; txt(s, lx + 22, ly + 1, { px: 14 }); c.font = fnt(14); lx += c.measureText(s).width + 48; if (lx > 1050) { lx = 30; ly += 26; } }
  // Tipps
  const tp = tipps(S.R), ty = ly + 50; txt('Größte Einsparungen bei deinen Angaben:', 30, ty, { px: 17, fett: 1 });
  if (!tp.length) txt('Deine Angaben sind schon sehr sparsam – jetzt helfen vor allem gemeinsame Lösungen (Politik, Gemeinde, Schule).', 30, ty + 30, { px: 15 });
  tp.forEach(([d, s], i) => { const y = ty + 22 + i * 42; c.fillStyle = dk() ? 'rgba(74,222,128,.12)' : 'rgba(22,163,74,.08)'; rr(30, y, 760, 34, 8); c.fill(); c.strokeStyle = dk() ? '#166534' : '#86efac'; c.lineWidth = 1; c.stroke();
    txt((i + 1) + '. ' + s, 44, y + 23, { px: 15, fett: 1 }); txt('− ' + z(d, 1) + ' t', 776, y + 23, { px: 15, fett: 1, al: 'right', farbe: dk() ? '#4ade80' : '#15803d' }); });
  umbruch('Nicht alles kann man allein ändern: Ein Teil der Emissionen hängt davon ab, wie Strom erzeugt wird, wie gut Bus und Bahn ausgebaut sind und wie Häuser gebaut werden. Darum braucht es beides – eigenes Handeln und gemeinsame Regeln (z. B. Kohleausstieg, CO₂-Preis, Ausbau von Bus und Bahn).', 820, ty + 4, 400, 20, { px: 13.5, farbe: L.farbe('muted') }); };
const malHilfe = S => { if (S.hilfe === 'vergleich') malVergleich(S); else malRechner(S); };

// ======================================================================================
// Versuch
// ======================================================================================
L.versuch({ id: 'klimawandel', fach: 'physik', bereich: 'Wetter & Klima', icon: '🌡️', titel: 'Klimawandel: CO₂, Erwärmung und Folgen', jg: '7–10',
  stichworte: 'Klimawandel Klima Erderwärmung globale Erwärmung CO2 Kohlendioxid Kohlenstoffdioxid Mauna Loa Keeling-Kurve Messdaten Eiskern Eiszeit Temperatur Treibhausgase Methan Kohlenstoffkreislauf fossile Brennstoffe Kohle Erdöl Erdgas Waldrodung Ozean Senke Quelle Meeresspiegel Nordsee Deich Watt Hallig Sturmflut Gletscher Meereis Arktis Extremwetter Hitze Starkregen Dürre Höhenstufen Artenwandel CO2-Fußabdruck CO2-Rechner erneuerbare Energien Energiesparen Klimaschutz Paris 1,5 Grad Erdkunde',
  kurz: 'Messdaten zum Ablesen: CO₂ am Mauna Loa, Eiskerne der letzten 800 000 Jahre, Temperatur seit 1850. Der Kohlenstoffkreislauf mit Quellen und Senken, Folgen an der Nordseeküste, bei Gletschern, Wetter und Natur – und was hilft, mit einem groben CO₂-Rechner.',
  start(v) {
    const C = v.canvas(); c = C.ctx; T = 0; ZIELE = []; AKTIV = null;
    const S = { teil: 'daten', reihe: 'ml', fenster: 'alle', cur: null, natur: false, folge: 'meer', anstieg: 0, wasser: 'flut', deichWeg: false, split: .5, warm: 0, hoehe: 0,
      hilfe: 'vergleich', kat: 'strom', R: Object.assign({}, R_START) };
    const gesehen = { reihe: new Set(['ml']), abl: new Set(), kreis: new Set(), folge: new Set(['meer']), meer: new Set(), split: false, kat: new Set(['strom']), rechner: 0 };
    let geo = { u: 1, ox: 0, oy: 0 }, letzteAbl = null, unten = false;
    v.loop(dt => { T += dt; c = C.ctx; const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh);
      const u = Math.min(W / BW, Hh / BH), ox = (W - BW * u) / 2, oy = (Hh - BH * u) / 2; geo = { u, ox, oy };
      c.save(); c.translate(ox, oy); c.scale(u, u); ZIELE = [];
      if (S.teil === 'daten') { letzteAbl = malDaten(S); if (letzteAbl) gesehen.abl.add(S.reihe + ':' + (S.reihe === 'eis' ? (letzteAbl.t > -2000 ? 'heute' : letzteAbl.wert > 270 ? 'warm' : 'alt') : S.reihe === 'ml' ? (letzteAbl.t < 1965 ? 'früh' : letzteAbl.t > 2020 ? 'spät' : 'mitte') : (letzteAbl.t > 2000 ? 'spät' : 'früh'))); }
      else if (S.teil === 'kreis') malKreis(S);
      else if (S.teil === 'folgen') malFolgen(S, dt);
      else malHilfe(S);
      c.restore(); });
    const punkt = p => [(p.x - geo.ox) / geo.u, (p.y - geo.oy) / geo.u];
    const tipp = (x, y, ziehen) => {
      if (S.teil === 'daten') { if (x > BOX.x - 10 && x < BOX.x + BOX.w + 10 && y > BOX.y - 30 && y < BOX.y + BOX.h + 30) { S.cur = L.clamp(x, BOX.x, BOX.x + BOX.w); v.aktualisiere(); } return; }
      if (S.teil === 'folgen' && S.folge === 'eis' && x > 10 && x < 830 && y > 10 && y < 560) { S.split = L.clamp((x - 10) / 820, .02, .98); gesehen.split = true; v.aktualisiere(); if (ziehen) return; }
      if (ziehen) return;
      for (let i = ZIELE.length - 1; i >= 0; i--) { const q = ZIELE[i]; if (x >= q.x - 6 && x <= q.x + q.w + 6 && y >= q.y - 6 && y <= q.y + q.h + 6) { if (q.key === 'diagramm') continue;
        AKTIV = AKTIV === q.key ? null : q.key; if (S.teil === 'kreis') gesehen.kreis.add(q.key); if (S.teil === 'folgen' && S.folge === 'meer') gesehen.meer.add(q.key); v.aktualisiere(); return; } }
      if (!(S.teil === 'folgen' && S.folge === 'eis')) AKTIV = null; };
    v.zeiger(C.cv, { down: p => { unten = true; const [x, y] = punkt(p); tipp(x, y, false); }, move: p => { const [x, y] = punkt(p); tipp(x, y, true); }, up: () => { unten = false; } });
    const reg = h('div', {});
    const verweis = h('div', { class: 'reihe' }, v.knopf('🌍 Wie der Treibhauseffekt wirkt: Versuch Treibhauseffekt', () => { location.hash = 'treibhaus'; }));
    const zeigeReg = () => { reg.innerHTML = ''; AKTIV = null;
      if (S.teil === 'daten') { reg.append(v.titel('Messreihe'), v.wahl(Object.entries(REIHEN).map(([k, r]) => [k, r.knopf]), S.reihe, w => { S.reihe = w; S.cur = null; gesehen.reihe.add(w); zeigeReg(); }));
        if (S.reihe === 'ml') reg.append(v.titel('Zeitraum'), v.wahl(Object.entries(FENSTER).map(([k, f]) => [k, f[2]]), S.fenster, w => { S.fenster = w; S.cur = null; }));
        reg.append(v.text('Ins Diagramm tippen oder mit dem Finger darüberfahren: Der Wert wird abgelesen. ppm = Teilchen pro Million (420 ppm: 420 von einer Million Luftteilchen sind CO₂-Moleküle). Alle Werte sind gerundete Richtwerte (Datengrundlage NOAA, IPCC).')); }
      else if (S.teil === 'kreis') reg.append(v.titel('Kohlenstoffkreislauf'), v.wahl([['aus', 'nur Mensch und Senken'], ['an', '+ natürlicher Austausch']], S.natur ? 'an' : 'aus', w => { S.natur = w === 'an'; }),
        v.text('Gt C = Gigatonnen Kohlenstoff = Milliarden Tonnen. 1 Gt C entspricht 3,7 Gt CO₂. Beschriftungen antippen. Gerundete Richtwerte (Mittel der Jahre 2014–2023).'));
      else if (S.teil === 'folgen') { reg.append(v.titel('Folge'), v.wahl([['meer', '🌊 Meeresspiegel'], ['eis', '🏔️ Gletscher und Meereis'], ['wetter', '⛈️ Extremwetter'], ['natur', '🌲 Pflanzen und Tiere']], S.folge, w => { S.folge = w; gesehen.folge.add(w); zeigeReg(); }));
        if (S.folge === 'meer') reg.append(v.slider({ label: 'Meeresspiegelanstieg', min: 0, max: 2, step: .5, wert: S.anstieg, einheit: 'm', format: w => (w ? '+' : '') + z(w, 1), onInput: w => { S.anstieg = w; gesehen.meer.add('a' + w); } }),
          v.wahl([['flut', '🌊 Ebbe und Flut'], ['nw', 'Niedrigwasser'], ['hw', 'Hochwasser'], ['sturm', '🌪️ Sturmflut']], S.wasser, w => { S.wasser = w; gesehen.meer.add(w); }),
          v.wahl([['ja', '🧱 mit Deich'], ['nein', 'ohne Deich (Gedankenexperiment)']], S.deichWeg ? 'nein' : 'ja', w => { S.deichWeg = w === 'nein'; gesehen.meer.add('deich' + w); }),
          v.text('Schnitt durch die Nordseeküste, Höhen stark überhöht. NHN = Normalhöhennull (etwa mittlerer Meeresspiegel heute). Beschriftungen antippen.'));
        else if (S.folge === 'eis') reg.append(v.text('Im Bild ziehen oder tippen: Die Trennlinie zeigt links den Gletscher um 1850, rechts heute. Ein Alpengletscher, frei gezeichnet (kein bestimmter Ort).'),
          h('div', { class: 'reihe' }, v.knopf('◀ ganz 1850', () => { S.split = .98; gesehen.split = true; }), v.knopf('Mitte', () => { S.split = .5; }), v.knopf('ganz heute ▶', () => { S.split = .02; gesehen.split = true; })));
        else if (S.folge === 'wetter') reg.append(v.slider({ label: 'Erwärmung (Sommer, gegenüber früher)', min: 0, max: 3, step: .5, wert: S.warm, einheit: '°C', format: w => '+' + z(w, 1), onInput: w => { S.warm = w; } }),
          v.text('Modell: Die Tageshöchstwerte im Sommer verteilen sich um einen Mittelwert. Verschiebt sich die Verteilung nur wenig, werden heiße Tage deutlich häufiger. Kacheln rechts antippen.'));
        else reg.append(v.slider({ label: 'Erwärmung', min: 0, max: 3, step: .5, wert: S.hoehe, einheit: '°C', format: w => '+' + z(w, 1), onInput: w => { S.hoehe = w; } }),
          v.text('Pro 1 °C Erwärmung verschieben sich die Höhenstufen um etwa 150 m nach oben (die Luft wird pro 100 m Höhe etwa 0,65 °C kälter). Kacheln rechts antippen.')); }
      else { reg.append(v.titel('Was hilft?'), v.wahl([['vergleich', '⚖️ Vergleich: Was verursacht wie viel?'], ['rechner', '🧮 CO₂-Rechner pro Person']], S.hilfe, w => { S.hilfe = w; zeigeReg(); }));
        if (S.hilfe === 'vergleich') reg.append(v.wahl(Object.entries(VGL).map(([k, d]) => [k, d.knopf]), S.kat, w => { S.kat = w; gesehen.kat.add(w); }));
        else rechnerRegler(v, reg, S, () => { gesehen.rechner++; }, () => zeigeReg()); }
      reg.append(verweis); };
    v.regler.append(v.titel('Teil'), v.wahl([['daten', '📈 Messdaten'], ['kreis', '🔄 Ursachen und Kohlenstoffkreislauf'], ['folgen', '🌊 Folgen'], ['hilfe', '🌱 Was hilft?']], S.teil, w => { S.teil = w; S.cur = null; zeigeReg(); }), reg);
    zeigeReg();
    v.schritte([
      { text: 'Messdaten, CO₂ am Mauna Loa: Lies den CO₂-Gehalt für <b>1960</b> und für <b>heute</b> ab. Um wie viel ppm ist er gestiegen?', pruef: () => gesehen.abl.has('ml:früh') && gesehen.abl.has('ml:spät'), tipp: 'Tippe ganz links und ganz rechts ins Diagramm.' },
      { text: 'Wähle den Zeitraum <b>2019–heute</b>. Warum geht die Kurve jedes Jahr auf und ab?', pruef: () => S.reihe === 'ml' && S.fenster === 'z', tipp: 'Denke an die Pflanzen auf der Nordhalbkugel im Sommer und im Winter.' },
      { text: '<b>Eiskerne</b>: Wie hoch war der CO₂-Gehalt in Warmzeiten höchstens? Vergleiche mit heute.', pruef: () => gesehen.abl.has('eis:warm') && gesehen.abl.has('eis:heute') },
      { text: '<b>Temperatur</b>: Um wie viel Grad ist es seit 1850–1900 weltweit wärmer geworden?', pruef: () => gesehen.abl.has('temp:spät') || gesehen.abl.has('beide:spät') },
      { text: '<b>Kohlenstoffkreislauf</b>: Tippe alle Quellen und Senken an. Wie viel des ausgestoßenen Kohlenstoffs bleibt in der Luft?', pruef: () => ['fossil', 'rodung', 'methan', 'pflanzen', 'ozean'].every(k => gesehen.kreis.has(k)) },
      { text: '<b>Meeresspiegel</b>: Stelle +1 m und eine <b>Sturmflut</b> ein. Was passiert mit der Hallig? Was müsste man am Deich tun?', pruef: () => S.teil === 'folgen' && S.folge === 'meer' && S.anstieg >= 1 && S.wasser === 'sturm' },
      { text: '<b>Gletscher</b>: Verschiebe die Trennlinie. Woran erkennst du, wie groß der Gletscher 1850 war?', pruef: () => gesehen.split, tipp: 'Achte auf die Seitenmoränen und den hellen Streifen an den Felswänden.' },
      { text: '<b>Extremwetter</b>: Wie viele heiße Tage (über 30 °C) gibt es im Modell bei +2 °C im Vergleich zu früher?', pruef: () => S.folge === 'wetter' && S.warm >= 2 },
      { text: '<b>Was hilft?</b> Vergleiche Strom, Verkehr und Ernährung. Berechne dann im <b>CO₂-Rechner</b> deinen Fußabdruck und finde die zwei größten Einsparungen.', pruef: () => gesehen.kat.size >= 3 && gesehen.rechner >= 3 }]);
    v.live = true;
    v.auswertung(() => { const r = rechne(S.R), sum = r.reduce((s, e) => s + e[1], 0);
      return [v.tabelle(['Messgröße', 'früher', 'heute (Richtwert)'], [['CO₂ (Mauna Loa, Jahresmittel)', '1960: ' + z(MLJ[2], 1) + ' ppm', '2024: ' + z(MLJ[MLJ.length - 2], 1) + ' ppm'],
          ['CO₂ (Eiskerne, 800 000 Jahre)', 'Kaltzeiten ≈ 180 ppm, Warmzeiten ≈ 280–300 ppm', 'über 420 ppm'], ['Temperatur weltweit', 'Mittel 1850–1900 = 0 °C', '2015–2024 ≈ +1,2 °C; 2024 ≈ +1,55 °C'],
          ['Meeresspiegel weltweit', '1901', '≈ +0,2 m; bis 2100 je nach Klimaschutz ≈ +0,3 bis +1,0 m'], ['Arktisches Meereis (September)', '1980: ≈ 7,7 Mio. km²', '2024: ≈ 4,3 Mio. km²']]),
        v.tabelle(['CO₂-Rechner (grob)', 't CO₂e pro Jahr'], r.map(e => [e[0], z(e[1], 1)]).concat([['Summe', z(sum, 1)], ['Durchschnitt Deutschland (Richtwert)', '≈ 10'], ['klimaverträglich (Ziel)', 'unter 1']])),
        v.merke('Messdaten:', 'Der CO₂-Gehalt der Luft ist von etwa 280 ppm (vor 1850) auf über 420 ppm gestiegen – höher als in den letzten 800 000 Jahren. Die Erde ist seit 1850–1900 im Mittel um etwa 1,2 °C wärmer geworden.'),
        v.merke('Ursachen:', 'Hauptursache ist das Verbrennen von Kohle, Erdöl und Erdgas, dazu Waldrodung und Methan aus der Landwirtschaft. Ozean, Pflanzen und Boden nehmen etwa die Hälfte des zusätzlichen CO₂ auf, der Rest bleibt in der Luft und verstärkt den Treibhauseffekt.'),
        v.merke('Folgen:', 'Der Meeresspiegel steigt (Eis schmilzt, warmes Wasser dehnt sich aus), Gletscher und Meereis gehen zurück, Hitze und Starkregen werden häufiger und stärker, Pflanzen und Tiere verschieben ihre Lebensräume. Je weniger Treibhausgase, desto geringer die Folgen.'),
        v.merke('Was hilft:', 'Strom aus Wind und Sonne, Energie sparen (Dämmen, Wärmepumpe), Wege mit Fahrrad, Bus und Bahn, weniger Fleisch und Milchprodukte, weniger Flüge. Jede eingesparte Tonne zählt – vieles muss aber auch die Politik regeln (z. B. Kohleausstieg, CO₂-Preis, Ausbau von Bus und Bahn).'),
        v.merke('Hinweis:', 'Wie der Treibhauseffekt physikalisch wirkt, zeigt der Versuch „Treibhauseffekt“. Alle Zahlen hier sind gerundete Richtwerte.')]; });
    v.intern = { zustand: () => ({ ...S, R: { ...S.R }, aktiv: AKTIV, ablesen: letzteAbl, gesehen: { reihe: [...gesehen.reihe], abl: [...gesehen.abl], kreis: [...gesehen.kreis], meer: [...gesehen.meer], kat: [...gesehen.kat], split: gesehen.split, rechner: gesehen.rechner } }),
      setze: o => { for (const k of Object.keys(o)) if (k !== 'R' && k !== 'aktiv' && k !== 't') S[k] = o[k]; if (o.R) Object.assign(S.R, o.R); if (o.t != null) T = o.t; zeigeReg(); if (o.aktiv !== undefined) AKTIV = o.aktiv; } };
  }
});
})();
