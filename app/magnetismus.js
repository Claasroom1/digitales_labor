// Digitales Labor – Magnetismus (Physik, Jg. 5–7): magnetische Stoffe, Pole und Kräfte, Magnetfeld mit Eisenfeilspänen und Kompassnadeln,
// Magnetisieren und Elementarmagnete, Abschirmung, Erdmagnetfeld und Kompass. Eigene Zeichnungen (Canvas 2D), keine fremden Bilder.
// Feldberechnung im Polmodell: Jeder Pol ist eine auf die Stirnfläche verteilte magnetische „Ladung“, Feld ~ q·r/r³ (wie beim Coulomb-Gesetz);
// das ergibt das Dipolfeld eines Stabmagneten. Schulfarben: Nordpol rot, Südpol grün.
// Magnetfelder durch Strom stehen in physik4.js („Elektromagnet“, „Induktion & Generator“, Bereich Elektrizität) – hier nur Verweise.
'use strict';
(function () {
const h = L.h, M = L.mal, PI = Math.PI, TAU = 2 * PI;
const BW = 1250, HO = 770, TY = 600;
const NR = '#c62828', SG = '#1e8a3e';

// ---------- kleine Zeichenhelfer ----------
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((f, i) => g.addColorStop(i / (st.length - 1), f)); return g; };
const zufall = s => { s = Math.abs(Math.round(s)) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const rgbVon = f => { const n = parseInt(f.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const ton = (f, k) => { const [r, g, b] = rgbVon(f), z = k > 0 ? 255 : 0, a = Math.min(1, Math.abs(k)); return `rgb(${Math.round(r + (z - r) * a)},${Math.round(g + (z - g) * a)},${Math.round(b + (z - b) * a)})`; };
const text = (c, t, x, y, f = '14px Segoe UI', farbe = '#222', al = 'left') => { c.font = f; c.fillStyle = farbe; c.textAlign = al; c.fillText(t, x, y); c.textAlign = 'left'; };
const zahl = (x, n = 2) => x.toFixed(n).replace('.', ',');
const wd = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const umbruch = (c, t, x, y, bmax, zh, f, farbe) => { c.font = f; c.fillStyle = farbe; let z = ''; for (const w of t.split(' ')) { const p = z ? z + ' ' + w : w; if (c.measureText(p).width > bmax && z) { c.fillText(z, x, y); y += zh; z = w; } else z = p; } if (z) c.fillText(z, x, y); return y + zh; };
let SF = 1; // Bildschirmpixel je Bildeinheit (für Schatten, die nicht mitskaliert werden)
const schatten = (c, blur, dx, dy, a = .35) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur * SF; c.shadowOffsetX = dx * SF; c.shadowOffsetY = dy * SF; };
const ohne = c => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; };
const pfeil = (c, x0, y0, x1, y1, farbe, w = 4, kopf = 15) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); if (l < 3) return; const k = Math.min(kopf, l * .6);
  c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = 'round';
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = w + 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(l - k * .8, 0); c.stroke();
  c.strokeStyle = farbe; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(l - k * .8, 0); c.stroke();
  c.fillStyle = farbe; c.beginPath(); c.moveTo(l, 0); c.lineTo(l - k, -k * .52); c.lineTo(l - k, k * .52); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke(); c.restore(); };
const schild = (c, t, x, y, dk, f = '600 13px Segoe UI', al = 'center') => { c.font = f; const w = c.measureText(t).width + 14, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  c.fillStyle = dk ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.92)'; L.rr(c, x0, y - 15, w, 22, 6); c.fill(); c.strokeStyle = dk ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = dk ? '#e5e9f0' : '#1f2933'; c.textAlign = 'center'; c.fillText(t, x0 + w / 2, y); c.textAlign = 'left'; };
const polMarke = (c, x, y, n, r = 11) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 1, y + 1.5, r, 0, TAU); c.fill(); const f = n ? NR : SG; c.fillStyle = lg(c, x - r, y - r, x + r, y + r, [ton(f, .3), f, ton(f, -.3)]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.stroke(); c.font = `800 ${Math.round(r * 1.15)}px Segoe UI`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n ? 'N' : 'S', x, y + .5); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
const holzVerlauf = (c, x0, x1, dk) => lg(c, x0, 0, x1, 0, dk ? ['#7a5634', '#93683f', '#6e4c2c'] : ['#b5824e', '#cf9b63', '#a8743f']);

// ---------- Magnete ----------
const LICHT = Math.atan2(-1, -1); // Licht von oben links
// Stabmagnet: Mitte (x,y), Länge l, Breite b; der Nordpol zeigt in Richtung w. Lackiert, Nordhälfte rot, Südhälfte grün.
const stab = (c, x, y, l, b, w, o = {}) => {
  const s = Math.cos(w - PI / 2 - LICHT); // > 0: lokale Oberkante liegt im Licht
  c.save(); c.translate(x, y); c.rotate(w); if (o.alpha != null) c.globalAlpha = o.alpha;
  const rr = Math.min(3, b * .12);
  if (o.schatten !== false) { schatten(c, 8, 4, 6, .45); c.fillStyle = '#2a2a2a'; L.rr(c, -l / 2, -b / 2, l, b, rr); c.fill(); ohne(c); }
  c.save(); L.rr(c, -l / 2, -b / 2, l, b, rr); c.clip();
  const haelfte = (x0, f) => { c.fillStyle = lg(c, 0, -b / 2, 0, b / 2, [ton(f, .38 * s + .04), ton(f, .14 * s), f, ton(f, -.32 * s - .14)]); c.fillRect(x0, -b / 2, l / 2 + .5, b); };
  haelfte(0, NR); haelfte(-l / 2, SG);
  const gy = s >= 0 ? -b / 2 + b * .17 : b / 2 - b * .17;
  c.fillStyle = `rgba(255,255,255,${.1 + .32 * Math.abs(s)})`; c.fillRect(-l / 2 + 3, gy - b * .045, l - 6, b * .09);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-l / 2 + 3, gy - b * .14, l - 6, b * .28);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-l / 2, -b / 2, Math.max(1.5, b * .07), b); c.fillRect(l / 2 - Math.max(1.5, b * .07), -b / 2, Math.max(1.5, b * .07), b);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-.6, -b / 2, 1.2, b);
  c.restore();
  L.rr(c, -l / 2, -b / 2, l, b, rr); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
  if (o.buchst !== false) { const fs = Math.round(b * .58); c.font = `800 ${fs}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [u, tt] of [[l / 4, 'N'], [-l / 4, 'S']]) { c.save(); c.translate(u, 0); c.rotate(-w); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillText(tt, .8, 1.4); c.fillStyle = 'rgba(255,255,255,.96)'; c.fillText(tt, 0, 0); c.restore(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; }
  c.restore(); };
// Hufeisenmagnet: Bezugspunkt = Mittelpunkt des Bogens, die Öffnung zeigt in Richtung w; Nordschenkel lokal bei y = −R.
const HUF = { R: 46, lb: 150, b: 38 };
const hufUmriss = (c, R, lb, b) => { const a = R + b / 2, i = R - b / 2; c.beginPath(); c.moveTo(lb, -a); c.lineTo(0, -a); c.arc(0, 0, a, -PI / 2, PI / 2, true); c.lineTo(lb, a); c.lineTo(lb, i); c.lineTo(0, i); c.arc(0, 0, i, PI / 2, -PI / 2, false); c.lineTo(lb, -i); c.closePath(); };
const hufLinie = (c, R, lb, teil) => { c.beginPath(); if (teil === 'N') { c.moveTo(lb + 20, -R); c.lineTo(0, -R); c.arc(0, 0, R, -PI / 2, -PI, true); } else { c.moveTo(-R, 0); c.arc(0, 0, R, PI, PI / 2, true); c.lineTo(lb + 20, R); } };
const hufeisen = (c, x, y, w, o = {}) => { const R = o.R || HUF.R, lb = o.lb || HUF.lb, b = o.b || HUF.b;
  c.save(); c.translate(x, y); c.rotate(w); if (o.alpha != null) c.globalAlpha = o.alpha;
  const la = LICHT - w, lx = Math.cos(la), ly = Math.sin(la);
  if (o.schatten !== false) { schatten(c, 8, 4, 6, .45); hufUmriss(c, R, lb, b); c.fillStyle = '#2a2a2a'; c.fill(); ohne(c); }
  c.save(); hufUmriss(c, R, lb, b); c.clip(); c.lineCap = 'butt'; c.lineJoin = 'round';
  c.fillStyle = SG; c.fillRect(-R - b, 0, lb + R + 2 * b, R + b); c.fillStyle = NR; c.fillRect(-R - b, -R - b, lb + R + 2 * b, R + b);
  for (const [teil, f] of [['N', NR], ['S', SG]]) {
    hufLinie(c, R, lb, teil); c.strokeStyle = ton(f, -.38); c.lineWidth = b; c.stroke();
    hufLinie(c, R, lb, teil); c.strokeStyle = f; c.lineWidth = b * .74; c.stroke();
    c.save(); c.translate(lx * b * .16, ly * b * .16); hufLinie(c, R, lb, teil); c.strokeStyle = ton(f, .26); c.lineWidth = b * .36; c.stroke();
    c.translate(lx * b * .09, ly * b * .09); hufLinie(c, R, lb, teil); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = b * .09; c.stroke(); c.restore(); }
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-R - b / 2 - 1, -.6, b + 2, 1.2);
  // blanke Polschuhe an den Schenkelenden
  for (const sy of [-1, 1]) { c.fillStyle = M.metall(c, 0, sy * R - b / 2, 0, b, true, 'stahl'); c.fillRect(lb - 9, sy * R - b / 2, 9, b); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(lb - 9, sy * R - b / 2, 1, b); }
  c.restore();
  hufUmriss(c, R, lb, b); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
  if (o.buchst !== false) { c.font = `800 ${Math.round(b * .56)}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [yy, tt] of [[-R, 'N'], [R, 'S']]) { c.save(); c.translate(lb * .55, yy); c.rotate(-w); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillText(tt, .8, 1.4); c.fillStyle = '#fff'; c.fillText(tt, 0, 0); c.restore(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; }
  c.restore(); };
const malMagnet = (c, m, o = {}) => m.art === 'stab' ? stab(c, m.x, m.y, m.l, m.b, m.w, o) : hufeisen(c, m.x, m.y, m.w, Object.assign({ R: m.R, lb: m.lb, b: m.b }, o));

// ---------- Polmodell ----------
const lok = (m, u, vv) => [m.x + u * Math.cos(m.w) - vv * Math.sin(m.w), m.y + u * Math.sin(m.w) + vv * Math.cos(m.w)];
const pole = (m, n = 3) => { const out = [];
  for (let k = 0; k < n; k++) { const d = n > 1 ? (k / (n - 1) - .5) * m.b * .7 : 0; let pn, ps;
    if (m.art === 'stab') { const e = m.l / 2 - m.l * .07; pn = lok(m, e, d); ps = lok(m, -e, d); } else { const R = m.R || HUF.R, lb = m.lb || HUF.lb; pn = lok(m, lb - 6, -R + d); ps = lok(m, lb - 6, R + d); }
    out.push({ x: pn[0], y: pn[1], q: 1 / n }, { x: ps[0], y: ps[1], q: -1 / n }); }
  return out; };
const feld2 = (Q, x, y, e2 = 16) => { let bx = 0, by = 0; for (const s of Q) { const dx = x - s.x, dy = y - s.y, r2 = dx * dx + dy * dy + e2; bx += s.q * dx / r2; by += s.q * dy / r2; } return [bx, by]; }; // ebenes Modell (Hufeisen auf dem Papier)
const feld = (Q, x, y, e2 = 16) => { let bx = 0, by = 0; for (const s of Q) { const dx = x - s.x, dy = y - s.y, r2 = dx * dx + dy * dy + e2, r3 = r2 * Math.sqrt(r2); bx += s.q * dx / r3; by += s.q * dy / r3; } return [bx, by]; };
const lokal = (m, x, y) => { const dx = x - m.x, dy = y - m.y, cw = Math.cos(m.w), sw = Math.sin(m.w); return [dx * cw + dy * sw, -dx * sw + dy * cw]; };
const innen = (m, x, y, rand = 0) => { const [u, vv] = lokal(m, x, y);
  if (m.art === 'stab') return Math.abs(u) < m.l / 2 + rand && Math.abs(vv) < m.b / 2 + rand;
  const R = m.R || HUF.R, lb = m.lb || HUF.lb, b = m.b; if (u >= 0) return u < lb + rand && Math.abs(Math.abs(vv) - R) < b / 2 + rand; return Math.abs(Math.hypot(u, vv) - R) < b / 2 + rand; };
const proben = m => { const r = m.b / 2, out = [];
  if (m.art === 'stab') { const n = Math.max(2, Math.ceil((m.l - m.b) / r)); for (let i = 0; i <= n; i++) out.push([...lok(m, -m.l / 2 + r + (m.l - m.b) * i / n, 0), r]); }
  else { const R = m.R || HUF.R, lb = m.lb || HUF.lb; for (let u = lb - r; u >= 0; u -= r * .9) out.push([...lok(m, u, -R), r], [...lok(m, u, R), r]); for (let a = 0; a <= 12; a++) { const p = -PI / 2 - a * PI / 12; out.push([...lok(m, R * Math.cos(p), R * Math.sin(p)), r]); } }
  return out; };
const abstand = (a, b) => { const PA = proben(a), PB = proben(b); let best = { d: 1e9, nx: 1, ny: 0 };
  for (const p of PA) for (const q of PB) { const dx = p[0] - q[0], dy = p[1] - q[1], r = Math.hypot(dx, dy) || 1e-6, d = r - p[2] - q[2]; if (d < best.d) best = { d, nx: dx / r, ny: dy / r }; } return best; };
const kraftRoh = (a, b) => { const QA = pole(a, 3), QB = pole(b, 3); let fx = 0, fy = 0;
  for (const p of QA) for (const q of QB) { const dx = p.x - q.x, dy = p.y - q.y, r2 = dx * dx + dy * dy + 30, k = p.q * q.q / (r2 * Math.sqrt(r2)); fx += k * dx; fy += k * dy; } return [fx, fy]; };
// Eichung: zwei Stabmagnete (8 cm, 25 px = 1 cm), Nordpol gegenüber Südpol, 1 cm Luft → 0,6 N (typisch für Schul-Stabmagnete)
const KRAFT = .6 / Math.abs(kraftRoh({ art: 'stab', x: 0, y: 0, w: 0, l: 200, b: 34 }, { art: 'stab', x: 225, y: 0, w: 0, l: 200, b: 34 })[0]);

// ---------- Gegenstände (Teil 1) ----------
const nagelPfad = (c, Ln, d) => { const x0 = -Ln / 2, kd = d * .5, kh = d * 2.5, sp = d * 2.4; c.beginPath(); c.moveTo(x0, -kh / 2); c.lineTo(x0 + kd, -kh / 2); c.lineTo(x0 + kd, -d / 2); c.lineTo(Ln / 2 - sp, -d / 2); c.lineTo(Ln / 2, 0); c.lineTo(Ln / 2 - sp, d / 2); c.lineTo(x0 + kd, d / 2); c.lineTo(x0 + kd, kh / 2); c.lineTo(x0, kh / 2); c.closePath(); };
const nagel = (c, x, y, Ln, d, rot = 0, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot); const x0 = -Ln / 2, kd = d * .5, kh = d * 2.5, sp = d * 2.4;
  if (o.schatten !== false) { schatten(c, 4, 2, 3, .45); nagelPfad(c, Ln, d); c.fillStyle = '#555'; c.fill(); ohne(c); }
  c.fillStyle = M.metall(c, 0, -d / 2, 0, d, true, 'stahl'); c.beginPath(); c.moveTo(x0 + kd, -d / 2); c.lineTo(Ln / 2 - sp, -d / 2); c.lineTo(Ln / 2, 0); c.lineTo(Ln / 2 - sp, d / 2); c.lineTo(x0 + kd, d / 2); c.closePath(); c.fill();
  c.fillStyle = 'rgba(40,46,54,.18)'; c.beginPath(); c.moveTo(Ln / 2 - sp, -d / 2); c.lineTo(Ln / 2, 0); c.lineTo(Ln / 2 - sp, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,46,54,.35)'; c.lineWidth = Math.max(.6, d * .07); for (let i = 0; i < 6; i++) { const xx = x0 + kd + d * .3 + i * d * .3; c.beginPath(); c.moveTo(xx, -d / 2); c.lineTo(xx + d * .18, d / 2); c.stroke(); }
  c.fillStyle = M.metall(c, 0, -kh / 2, 0, kh, true, 'stahl'); L.rr(c, x0, -kh / 2, kd, kh, Math.min(2, kd * .4)); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0 + kd * .2, -kh / 2 + 1, kd * .25, kh - 2);
  nagelPfad(c, Ln, d); c.strokeStyle = 'rgba(25,30,38,.6)'; c.lineWidth = .8; c.stroke(); c.restore(); };
const klammerPfad = c => { c.beginPath(); c.moveTo(-18, -11); c.lineTo(29, -11); c.arc(29, 0, 11, -PI / 2, PI / 2); c.lineTo(-29, 11); c.arc(-29, 3.5, 7.5, PI / 2, -PI / 2); c.lineTo(21, -4); c.arc(21, 1.5, 5.5, -PI / 2, PI / 2); c.lineTo(-14, 7); };
const klammer = (c, x, y, rot = 0, sy = 1, s = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s * sy); c.lineCap = 'round'; c.lineJoin = 'round';
  schatten(c, 3, 1.5, 2.5, .45); klammerPfad(c); c.strokeStyle = '#59626c'; c.lineWidth = 3.3; c.stroke(); ohne(c);
  klammerPfad(c); c.strokeStyle = '#a9b2bc'; c.lineWidth = 2.3; c.stroke();
  c.translate(-.45, -.55); klammerPfad(c); c.strokeStyle = 'rgba(250,252,255,.85)'; c.lineWidth = .8; c.stroke(); c.restore(); };
const MUENZ = { c1: { r: 20.5, a: ['#f2b893', '#c47a4b', '#8a4524'], z: '1' }, c10: { r: 24.7, a: ['#fbe7a1', '#d2ae55', '#8e6f26'], z: '10' },
  e1: { r: 29, a: ['#fbe7a1', '#d2ae55', '#8e6f26'], i: ['#f6f8fa', '#bcc3ca', '#7d868f'], ri: .7, z: '1' }, e2: { r: 32, a: ['#f6f8fa', '#bcc3ca', '#7d868f'], i: ['#fbe7a1', '#d2ae55', '#8e6f26'], ri: .73, z: '2' },
  ni: { r: 25, a: ['#f7f4ea', '#c9c3b2', '#8a8576'], z: 'Ni' } };
// Münze/Plättchen: liegend (sy < 1, mit Randdicke) oder senkrecht am Magneten (sy = 1)
const muenze = (c, x, y, typ, sy = .32, kipp = 0) => { const T = MUENZ[typ], r = T.r, d = sy < 1 ? 4 : 0;
  c.save(); c.translate(x, y - d / 2); c.rotate(kipp);
  schatten(c, 3, 1.5, 2.5, .45); c.fillStyle = T.a[2]; c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r, d); c.ellipse(0, d, r, r * sy, 0, PI, 0, true); c.lineTo(r, 0); c.ellipse(0, 0, r, r * sy, 0, 0, PI, true); c.closePath(); c.fill(); ohne(c);
  if (d) { c.fillStyle = lg(c, -r, 0, r, 0, [ton(T.a[2], -.2), T.a[1], ton(T.a[1], .25), T.a[2]]); c.beginPath(); c.moveTo(-r, 0); c.lineTo(-r, d); c.ellipse(0, d, r, r * sy, 0, PI, 0, true); c.lineTo(r, 0); c.ellipse(0, 0, r, r * sy, 0, 0, PI, false); c.closePath(); c.fill();
    if (typ === 'e1' || typ === 'e2' || typ === 'c10') { c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = .7; for (let a = .1; a < PI; a += .09) { const xx = -Math.cos(a) * r; c.beginPath(); c.moveTo(xx, Math.sin(a) * r * sy); c.lineTo(xx, Math.sin(a) * r * sy + d); c.stroke(); } } }
  const flaeche = (rr, st) => { c.fillStyle = lg(c, -rr, -rr * sy, rr, rr * sy, st); c.beginPath(); c.ellipse(0, 0, rr, rr * sy, 0, 0, TAU); c.fill(); };
  flaeche(r, [T.a[0], T.a[1], T.a[2]]);
  if (T.i) { flaeche(r * T.ri, T.i); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .8; c.beginPath(); c.ellipse(0, 0, r * T.ri, r * T.ri * sy, 0, 0, TAU); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, r * .9, r * .9 * sy, 0, PI * 1.05, PI * 1.75); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 0, r * .9, r * .9 * sy, 0, PI * .05, PI * .8); c.stroke();
  c.save(); c.scale(1, sy); c.font = `700 ${Math.round(r * (T.z.length > 1 ? .62 : .8))}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.4)'; c.fillText(T.z, -.7, -.7); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillText(T.z, .7, .9); c.restore();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8; c.beginPath(); c.ellipse(0, 0, r, r * sy, 0, 0, TAU); c.stroke(); c.restore(); };
const alufolie = (c, x, y, r) => { const z = zufall(77), P = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, rr = r * (.8 + z() * .26); P.push([Math.cos(a) * rr, Math.sin(a) * rr * .9]); }
  c.save(); c.translate(x, y); const pf = () => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  schatten(c, 4, 2, 3, .45); pf(); c.fillStyle = '#9aa1a8'; c.fill(); ohne(c); c.save(); pf(); c.clip();
  const m0 = [-r * .12, -r * .15], Z = [m0]; for (let i = 0; i < 6; i++) Z.push([(z() - .5) * r * 1.2, (z() - .5) * r * 1.1]);
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], q = Z[i % Z.length], mx = (a[0] + b[0] + q[0]) / 3, my = (a[1] + b[1] + q[1]) / 3, hell = .55 + .4 * Math.cos(Math.atan2(my, mx) - LICHT) * .6 + (z() - .5) * .45, v = Math.round(110 + 140 * L.clamp(hell, 0, 1));
    c.fillStyle = `rgb(${v},${v + 3},${v + 7})`; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(q[0], q[1]); c.closePath(); c.fill();
    c.fillStyle = `rgba(255,255,255,${z() * .35})`; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(b[0], b[1]); c.lineTo(Z[(i + 3) % Z.length][0], Z[(i + 3) % Z.length][1]); c.closePath(); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8; for (let i = 0; i < 7; i++) { const a = Z[i % Z.length], b = P[(i * 3) % P.length]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo((a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2); c.stroke(); }
  c.strokeStyle = 'rgba(40,45,52,.35)'; for (let i = 0; i < 6; i++) { const a = Z[(i + 2) % Z.length], b = P[(i * 5 + 1) % P.length]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] * .8, b[1] * .8); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-r * .35, -r * .4, r * .22, r * .1, -.6, 0, TAU); c.fill();
  c.restore(); pf(); c.strokeStyle = 'rgba(60,66,74,.6)'; c.lineWidth = .8; c.stroke(); c.restore(); };
const kupferspule = (c, x, y) => { c.save(); c.translate(x, y); c.lineCap = 'round'; const n = 6, ab = 7.5, rx = 5, ry = 11.5, x0 = -(n - 1) * ab / 2;
  schatten(c, 3, 1.5, 2.5, .4); c.strokeStyle = '#6b3015'; c.lineWidth = 2.8; c.beginPath(); c.moveTo(x0 - 18, 11); c.lineTo(x0 - 2, 11); c.stroke(); ohne(c);
  for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x0 + i * ab, 0, rx, ry, .28, PI * .5, PI * 1.5); c.strokeStyle = '#6e3418'; c.lineWidth = 2.6; c.stroke(); }
  for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x0 + i * ab, 0, rx, ry, .28, -PI * .5, PI * .5); c.strokeStyle = '#b8652f'; c.lineWidth = 2.8; c.stroke(); c.beginPath(); c.ellipse(x0 + i * ab - .5, -.6, rx, ry, .28, -PI * .42, PI * .05); c.strokeStyle = 'rgba(255,205,165,.85)'; c.lineWidth = .9; c.stroke(); }
  c.strokeStyle = '#b8652f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-x0 + 2, -11); c.quadraticCurveTo(-x0 + 14, -12, -x0 + 22, 10); c.stroke(); c.strokeStyle = 'rgba(255,205,165,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-x0 + 3, -11.8); c.quadraticCurveTo(-x0 + 13, -12.6, -x0 + 20, 8); c.stroke();
  c.strokeStyle = '#b8652f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0 - 18, 11); c.lineTo(x0 - 2, 11); c.stroke(); c.restore(); };
const holzklotz = (c, x, y, dk) => { c.save(); c.translate(x, y); const v = [[-36, -10], [30, -10], [36, -18], [-30, -18]], s = [[30, -10], [36, -18], [36, 10], [30, 18]];
  schatten(c, 5, 2.5, 3.5, .45); c.fillStyle = '#7a5634'; c.beginPath(); c.moveTo(-36, -10); c.lineTo(-30, -18); c.lineTo(36, -18); c.lineTo(36, 10); c.lineTo(30, 18); c.lineTo(-36, 18); c.closePath(); c.fill(); ohne(c);
  c.fillStyle = holzVerlauf(c, -36, 30, dk); c.fillRect(-36, -10, 66, 28);
  const z = zufall(31); c.strokeStyle = 'rgba(95,55,22,.35)'; c.lineWidth = .8; for (let i = 0; i < 7; i++) { const yy = -8 + i * 3.8 + z() * 1.5; c.beginPath(); c.moveTo(-36, yy); c.bezierCurveTo(-14, yy + z() * 3 - 1.5, 6, yy - z() * 3 + 1.5, 30, yy + z() * 2 - 1); c.stroke(); }
  c.fillStyle = dk ? '#a77b4c' : '#e0b27a'; c.beginPath(); v.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
  c.fillStyle = dk ? '#5e4126' : '#94642f'; c.beginPath(); s.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,35,12,.35)'; for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(26, 18, k * 3.2, k * 4.2, -.9, -PI * .9, -PI * .45); c.stroke(); }
  c.strokeStyle = 'rgba(50,30,10,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-36, -10); c.lineTo(-30, -18); c.lineTo(36, -18); c.lineTo(36, 10); c.lineTo(30, 18); c.lineTo(-36, 18); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-36, -10); c.lineTo(30, -10); c.lineTo(36, -18); c.moveTo(30, -10); c.lineTo(30, 18); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-36, -10, 66, 1.2); c.restore(); };
const deckel = (c, x, y) => { c.save(); c.translate(x, y); const r = 30, ry = 7, o = -8, u = 10;
  schatten(c, 5, 2.5, 3.5, .45); c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(-r, o); c.lineTo(-r, u); c.ellipse(0, u, r, ry, 0, PI, 0, true); c.lineTo(r, o); c.ellipse(0, o, r, ry, 0, 0, PI, true); c.fill(); ohne(c);
  c.fillStyle = lg(c, -r, 0, r, 0, ['#173a8f', '#2f63d6', '#7aa2f0', '#2a58c4', '#132f74']); c.beginPath(); c.moveTo(-r, o); c.lineTo(-r, u); c.ellipse(0, u, r, ry, 0, PI, 0, true); c.lineTo(r, o); c.ellipse(0, o, r, ry, 0, 0, PI, false); c.fill();
  c.strokeStyle = 'rgba(10,25,70,.4)'; c.lineWidth = .8; for (let a = .12; a < PI; a += .16) { const xx = -Math.cos(a) * r; c.beginPath(); c.moveTo(xx, o + Math.sin(a) * ry); c.lineTo(xx, u + Math.sin(a) * ry); c.stroke(); }
  c.fillStyle = lg(c, -r, o - ry, r, o + ry, ['#86a9f2', '#3d6fdc', '#2552bd']); c.beginPath(); c.ellipse(0, o, r, ry, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(10,25,70,.5)'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, o, r * .78, ry * .7, 0, PI * 1.1, PI * 1.7); c.stroke(); c.restore(); };
const murmel = (c, x, y, r) => { c.save(); c.translate(x, y); M.schatten(c, 3, r + 1, r * 2.1, 3.5, .35);
  c.fillStyle = 'rgba(190,225,236,.55)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  c.lineCap = 'round'; c.strokeStyle = 'rgba(220,110,40,.9)'; c.lineWidth = r * .22; c.beginPath(); c.moveTo(-r * .7, r * .3); c.bezierCurveTo(-r * .2, -r * .5, r * .2, r * .5, r * .75, -r * .25); c.stroke();
  c.strokeStyle = 'rgba(30,90,190,.85)'; c.lineWidth = r * .16; c.beginPath(); c.moveTo(-r * .6, -r * .45); c.bezierCurveTo(-r * .1, r * .2, r * .3, -r * .5, r * .6, r * .45); c.stroke();
  const g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.15)'); g.addColorStop(.7, 'rgba(120,170,190,.12)'); g.addColorStop(1, 'rgba(40,80,100,.55)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-r * .38, -r * .45, r * .22, r * .13, -.6, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(r * .38, r * .5, r * .18, r * .08, -.5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(40,80,100,.6)'; c.lineWidth = .9; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.restore(); };
const GEG = [
  { id: 'nagel', name: 'Eisennagel', kurz: 'Nagel', stoff: 'Stahl (Eisen)', soll: 'ja', w: 125, hh: 13, hw: 14, hl: 125, reich: 40, erkl: 'Nägel bestehen aus Stahl, also aus Eisen mit wenig Kohlenstoff. Eisen ist ferromagnetisch.' },
  { id: 'klammer', name: 'Büroklammer', kurz: 'Büroklammer', stoff: 'Stahldraht', soll: 'ja', w: 80, hh: 10, hw: 24, hl: 80, reich: 42, erkl: 'Büroklammern sind aus Stahldraht – Stahl ist eine Eisenlegierung.' },
  { id: 'nickel', name: 'Nickelplättchen', kurz: 'Nickel', stoff: 'Nickel', soll: 'ja', w: 50, hh: 19, hw: 50, hl: 50, reich: 24, erkl: 'Nickel ist wie Eisen und Cobalt ferromagnetisch.' },
  { id: 'alu', name: 'Alufolie', kurz: 'Alufolie', stoff: 'Aluminium', soll: 'nein', w: 46, hh: 40, erkl: 'Aluminium ist ein Metall, wird aber von Magneten nicht angezogen.' },
  { id: 'kupfer', name: 'Kupferdraht', kurz: 'Kupferdraht', stoff: 'Kupfer', soll: 'nein', w: 62, hh: 26, erkl: 'Kupfer ist ein Metall, aber nicht ferromagnetisch.' },
  { id: 'holz', name: 'Holzklotz', kurz: 'Holz', stoff: 'Holz', soll: 'nein', w: 72, hh: 36, erkl: 'Holz ist ein Nichtmetall und wird nicht angezogen.' },
  { id: 'kunst', name: 'Kunststoffdeckel', kurz: 'Kunststoff', stoff: 'Kunststoff', soll: 'nein', w: 64, hh: 30, erkl: 'Kunststoff wird nicht angezogen.' },
  { id: 'glas', name: 'Glasmurmel', kurz: 'Glas', stoff: 'Glas', soll: 'nein', w: 40, hh: 40, erkl: 'Glas wird nicht angezogen.' },
  { id: 'c1', name: '1-Cent-Münze', kurz: '1 Cent', stoff: 'Stahl, verkupfert', soll: 'ja', w: 41, hh: 17, hw: 41, hl: 41, reich: 26, erkl: '1-, 2- und 5-Cent-Münzen bestehen aus Stahl mit einem dünnen Kupferüberzug. Der Stahl wird angezogen.' },
  { id: 'c10', name: '10-Cent-Münze', kurz: '10 Cent', stoff: 'Nordisches Gold', soll: 'nein', w: 49, hh: 19, erkl: '10-, 20- und 50-Cent-Münzen bestehen aus „Nordischem Gold“ (Kupfer mit Aluminium, Zink und Zinn) – nicht ferromagnetisch.' },
  { id: 'e1', name: '1-Euro-Münze', kurz: '1 Euro', stoff: 'Kupfer-Nickel / Nickel / Nickel-Messing', soll: 'schwach', w: 58, hh: 22, erkl: 'Der Kern der 1-€-Münze hat drei Schichten: Kupfer-Nickel, in der Mitte eine dünne Schicht reines Nickel, wieder Kupfer-Nickel. Nur das reine Nickel ist ferromagnetisch – darum zieht der Magnet sie nur schwach an.' },
  { id: 'e2', name: '2-Euro-Münze', kurz: '2 Euro', stoff: 'Nickel-Messing / Nickel / Kupfer-Nickel', soll: 'schwach', w: 64, hh: 23, erkl: 'Der Kern der 2-€-Münze besteht aus Nickel-Messing mit einer dünnen Schicht reinem Nickel in der Mitte. Nur diese Schicht ist ferromagnetisch – die Anziehung ist schwach.' }];
const GID = Object.fromEntries(GEG.map(g => [g.id, g])), K1 = 1.25;
for (const g of GEG) for (const k of ['w', 'hh', 'hw', 'hl', 'reich']) if (g[k]) g[k] *= K1;
{ let x = 40; const sum = GEG.reduce((s, g) => s + g.w, 0), gap = (BW - 80 - sum) / (GEG.length - 1); for (const g of GEG) { g.rx = x + g.w / 2; g.ry = TY - g.hh / 2; x += g.w + gap; } }
const malGeg = (c, g, x0, y0, rot, haengt, kipp, dk) => { c.save(); c.translate(x0, y0); c.scale(K1, K1); const x = 0, y = 0;
  switch (g.id) {
    case 'nagel': nagel(c, x, y, 125, 5, rot); break;
    case 'klammer': klammer(c, x, y, rot, haengt ? 1 : .42); break;
    case 'nickel': muenze(c, x, y, 'ni', haengt ? 1 : .32); break;
    case 'c1': case 'c10': case 'e1': case 'e2': if (haengt) muenze(c, x, y, g.id, 1); else { const r = MUENZ[g.id].r; c.save(); if (kipp) { const px = kipp > 0 ? x - r : x + r; c.translate(px, y + 6); c.rotate(-kipp); c.translate(-px, -y - 6); } muenze(c, x, y, g.id, .32); c.restore(); } break;
    case 'alu': alufolie(c, x, y, 21); break;
    case 'kupfer': kupferspule(c, x, y); break;
    case 'holz': holzklotz(c, x, y, dk); break;
    case 'kunst': deckel(c, x, y); break;
    case 'glas': murmel(c, x, y, 20); break; } c.restore(); };

// ---------- Kompass ----------
const nadel = (c, x, y, l, phi, b = l * .17) => { c.save(); c.translate(x, y); c.rotate(phi);
  schatten(c, 3, 1.5, 2.5, .45); c.fillStyle = '#444'; c.beginPath(); c.moveTo(l, 0); c.lineTo(0, -b); c.lineTo(-l, 0); c.lineTo(0, b); c.closePath(); c.fill(); ohne(c);
  c.fillStyle = '#d32f2f'; c.beginPath(); c.moveTo(l, 0); c.lineTo(0, -b); c.lineTo(0, b); c.closePath(); c.fill();
  c.fillStyle = '#ef6b6b'; c.beginPath(); c.moveTo(l, 0); c.lineTo(0, -b); c.lineTo(0, 0); c.closePath(); c.fill();
  c.fillStyle = '#d9dee3'; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, -b); c.lineTo(0, b); c.closePath(); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, -b); c.lineTo(0, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8; c.beginPath(); c.moveTo(l, 0); c.lineTo(0, -b); c.lineTo(-l, 0); c.lineTo(0, b); c.closePath(); c.stroke();
  c.fillStyle = M.metall(c, -b * .55, 0, b * 1.1, 0, false, 'messing'); c.beginPath(); c.arc(0, 0, b * .55, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,40,10,.6)'; c.stroke(); c.restore(); };
const kleinKompass = (c, x, y, r, phi) => {
  schatten(c, 5, 2.5, 4, .45); c.fillStyle = '#333'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); ohne(c);
  c.fillStyle = lg(c, x - r, y - r, x + r, y + r, ['#f4e4a8', '#c39a3c', '#6f5318']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.fillStyle = lg(c, x, y - r, x, y + r, ['#e8e5dd', '#fbfaf6']); c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke();
  c.strokeStyle = 'rgba(60,60,60,.5)'; c.lineWidth = .6; for (let k = 0; k < 16; k++) { const a = k * PI / 8; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); c.lineTo(x + Math.cos(a) * r * (k % 4 ? .72 : .64), y + Math.sin(a) * r * (k % 4 ? .72 : .64)); c.stroke(); }
  nadel(c, x, y, r * .68, phi, r * .15);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, y, r * .78, PI * 1.05, PI * 1.6); c.arc(x - r * .1, y - r * .1, r * .55, PI * 1.55, PI * 1.1, true); c.closePath(); c.fill(); };

// ---------- Feldkonfigurationen (Teil 3) ----------
const FELD_KONF = {
  stab: () => [{ art: 'stab', x: 625, y: 390, w: 0, l: 240, b: 44 }],
  huf: () => [{ art: 'huf', x: 500, y: 390, w: 0, R: 58, lb: 200, b: 44 }],
  ungleich: () => [{ art: 'stab', x: 420, y: 390, w: 0, l: 220, b: 40 }, { art: 'stab', x: 830, y: 390, w: 0, l: 220, b: 40 }],
  gleich: () => [{ art: 'stab', x: 420, y: 390, w: 0, l: 220, b: 40 }, { art: 'stab', x: 830, y: 390, w: PI, l: 220, b: 40 }] };
const B0 = 1 / (220 * 220), BPOL = 1 / (105 * 105), DPSI = .075;
const linienBerechnen = (mags, Q, P, ff = feld) => { const out = [];
  for (const m of mags) { const c0 = m.art === 'stab' ? lok(m, m.l / 2, 0) : lok(m, m.lb, -m.R), n = 14;
    for (let k = 0; k < n; k++) { const a = m.w + (-168 + 336 * (k + .5) / n) * PI / 180; let x = c0[0] + Math.cos(a) * (m.b * .5 + 5), y = c0[1] + Math.sin(a) * (m.b * .5 + 5);
      if (mags.some(mm => innen(mm, x, y, 0))) continue; const pts = [[x, y]];
      for (let i = 0; i < 1500; i++) { let [bx, by] = ff(Q, x, y, 9); let nn = Math.hypot(bx, by) || 1; const hx = x + bx / nn * 2, hy = y + by / nn * 2; [bx, by] = ff(Q, hx, hy, 9); nn = Math.hypot(bx, by) || 1; x += bx / nn * 4; y += by / nn * 4; pts.push([x, y]);
        if (x < P.x0 || x > P.x1 || y < P.y0 || y > P.y1) break; if (mags.some(mm => innen(mm, x, y, 0))) break; }
      if (pts.length > 5) out.push(pts); } }
  return out; };

// ---------- Erde (Teil 6) ----------
const LAND = {
  afrika: [[-6, 36], [-7.6, 33.6], [-9.6, 30.4], [-12.9, 27.9], [-16, 23.7], [-17, 21], [-17.4, 14.7], [-15, 11], [-13, 8.5], [-9, 5], [-5, 5], [0, 5.5], [3.4, 6.4], [6, 4.3], [9.5, 3.9], [9, 0], [12.3, -6], [13, -9], [12, -17], [14.5, -22.9], [16.5, -28.6], [18.4, -34], [20, -34.8], [25.6, -34], [31, -29.9], [32.6, -26], [35.5, -24], [34.8, -19.8], [40, -15], [39.3, -6.8], [39.7, -4], [45.3, 2], [49, 6], [51.3, 11.8], [43.1, 11.6], [39, 15.6], [37.2, 19.6], [35, 24], [33.6, 27.4], [32.5, 30], [32.3, 31.3], [29.9, 31.2], [25, 31.6], [20, 32.1], [19, 30.3], [15.5, 32.3], [13, 32.9], [10.2, 36.8], [3, 36.8], [-0.6, 35.7]],
  madagaskar: [[49.3, -12], [50.5, -15.5], [47, -25], [44, -25.3], [43.3, -22], [44.4, -16.2]],
  eurasien: [[-5.6, 36], [-9, 37], [-9.5, 38.8], [-8.8, 42], [-9.3, 43], [-8, 43.7], [-1.8, 43.4], [-1.2, 46], [-4.5, 47.9], [-1.6, 48.6], [0.2, 49.7], [1.6, 50.9], [4, 51.4], [4.7, 52.9], [7, 53.4], [8.6, 53.9], [8.6, 55.4], [8.1, 56.6], [10.6, 57.7], [10.5, 56], [10.9, 54.4], [14, 54], [18.5, 54.8], [21, 55.7], [21, 57], [24, 57], [23.4, 59], [28, 59.5], [29.9, 59.9], [26, 60.4], [22.5, 60.2], [21.3, 61.5], [21.5, 63.5], [25.4, 65], [22, 65.8], [17.5, 62.5], [18.8, 60], [18, 59.3], [16.5, 57], [14.3, 55.5], [12.8, 56], [11.7, 57.7], [11, 59], [10.5, 59.6], [8, 58], [5.6, 58.9], [5, 61], [7, 63], [13, 66], [15.5, 68.3], [19, 69.8], [25.8, 71.1], [31, 70.3], [33, 69.3], [41, 66.5], [44, 68.3], [53, 68.5], [60, 69.8], [68, 68.8], [73, 72.5], [80, 73], [90, 75.5], [100, 77], [100, 50], [100, 13], [98.5, 10], [97.6, 16.5], [94.3, 16.3], [92.3, 20.8], [91.5, 22.5], [88.5, 21.8], [86.6, 20.3], [82.2, 16.6], [80.3, 13.1], [77.5, 8.1], [76.3, 9.5], [74, 15], [72.8, 19], [70, 21], [68.5, 23.5], [66.7, 25.4], [61.6, 25.2], [57.3, 25.6], [54.5, 26.6], [50.8, 28.8], [48.6, 30], [48.3, 28.5], [50, 26.5], [51.5, 25.3], [54, 24.2], [56, 24.8], [56.3, 26.3], [58.6, 23.6], [59.8, 22.4], [57.8, 19], [55.5, 17.8], [52, 15.6], [45, 12.8], [43.4, 12.7], [42.7, 15], [39, 21.5], [34.9, 29.5], [34.3, 31.3], [35, 33], [35.9, 35], [36, 36.8], [34, 36.3], [30.6, 36.8], [28.3, 36.7], [27.3, 37], [26.2, 39.5], [26, 40.8], [22.9, 40.6], [24, 38], [23, 37.9], [22.1, 36.5], [21.1, 38.3], [19.4, 40.4], [19.4, 41.8], [18.1, 42.6], [15.2, 44.2], [13.7, 45.6], [12.3, 45.4], [12.4, 44.2], [16, 41.5], [18.5, 40.1], [17, 39], [15.7, 38], [15.6, 40], [12.3, 41.7], [10.3, 43.5], [8.9, 44.4], [7.3, 43.7], [4.8, 43.4], [3, 43.3], [3.2, 41.9], [-0.3, 39.5], [-2, 36.8]],
  schwarzesMeer: [[28, 41.2], [28.6, 43.4], [30.7, 46.5], [33.5, 46], [32.5, 45.4], [33.5, 44.5], [36.5, 45.2], [37.8, 44.7], [39.7, 43.6], [41.6, 41.6], [37, 41.1], [35, 42], [33, 41.9], [31, 41.2], [29.1, 41.2]],
  kaspisee: [[47.5, 45.5], [49, 46.5], [51.5, 46.9], [53, 45.3], [52.6, 42], [53, 40], [54, 37.4], [51, 36.8], [49, 37.6], [49.5, 40.5], [47.5, 43], [47.3, 44.6]],
  ostsee: [[10.9, 54.4], [14, 54], [18.5, 54.8], [21, 55.7], [21, 57], [24, 57], [23.4, 59], [22.5, 60.2], [21.3, 61.5], [21.5, 63.5], [25.4, 65], [22, 65.8], [17.5, 62.5], [18.8, 60], [18, 59.3], [16.5, 57], [14.3, 55.5], [12.8, 56], [12.6, 55.6], [10.9, 55.5]],
  england: [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-1.5, 55], [-2, 56], [-1.8, 57.6], [-3.3, 58.6], [-5, 58.6], [-6.2, 56.7], [-4.9, 54.8], [-3.1, 54], [-3, 53.3], [-4.6, 53.3], [-4.1, 52.3], [-5.3, 51.8], [-3.5, 51.4], [-4.5, 51.1]],
  irland: [[-6, 52.1], [-6.1, 53.9], [-6.2, 55.2], [-8.2, 55.2], [-10, 54.2], [-9.9, 53.4], [-9.5, 51.6], [-8, 51.8]],
  island: [[-22.7, 64], [-24, 65.4], [-22, 66.4], [-18, 66.2], [-14.5, 66.2], [-13.6, 65], [-15, 64.3], [-19, 63.4]],
  groenland: [[-43.5, 59.8], [-40, 65], [-37, 65.6], [-25, 70], [-22, 72], [-20, 75], [-18, 77], [-20, 80], [-30, 83.5], [-45, 83], [-60, 82], [-70, 79.5], [-68, 77], [-58, 75.8], [-55, 71], [-53, 68.5], [-51, 64.2], [-48, 61]],
  suedamerika: [[-77, 8.5], [-75, 11], [-71.3, 12.3], [-68, 10.6], [-62, 10.7], [-60, 8.5], [-57, 6], [-52, 5], [-50, 1.8], [-48.5, -1], [-44, -2.5], [-39, -3.7], [-35, -5.5], [-35, -9], [-38.5, -13], [-39, -17.9], [-40.8, -22], [-44.5, -23.3], [-48.5, -26], [-48.8, -28.6], [-52.5, -33], [-56.5, -35], [-57.5, -38.5], [-62.3, -38.8], [-65, -42], [-67.5, -46], [-69, -50.5], [-68.5, -52.3], [-71, -53.8], [-74.5, -52], [-75.5, -48], [-73.7, -41], [-71.6, -33], [-70.3, -18], [-76, -14], [-81, -5], [-80, -2], [-80, 1], [-78.8, 1.5], [-77.3, 4], [-77.5, 7.5]],
  nordamerika: [[-80, 25.2], [-80.1, 27], [-81.4, 30.7], [-79, 33.5], [-75.5, 35.3], [-76, 37], [-74, 40.5], [-70, 41.6], [-70.6, 43], [-67, 44.8], [-63.5, 44.5], [-61, 45.5], [-60, 46.2], [-64.6, 48.8], [-59.3, 47.6], [-53, 47], [-55.5, 51.5], [-56, 53.5], [-60.5, 55.8], [-62, 57.5], [-64.5, 60.3], [-70, 59], [-77.5, 62.5], [-78, 60], [-95, 60], [-100, 50], [-100, 30], [-97, 27.5], [-94, 29.6], [-89.5, 30.2], [-84, 30], [-82.6, 27.8], [-81.2, 25.2]],
  antarktis: [[-80, -72], [-60, -64], [-50, -70], [-30, -76], [-10, -70], [10, -69.5], [30, -69.5], [50, -67], [70, -68], [100, -66], [100, -90], [-80, -90]],
  eis: [[-80, 80], [-40, 82.5], [0, 81.5], [40, 81], [80, 79.5], [100, 78.5], [100, 90], [-80, 90]] };
const LON0 = 10;
const proj = (lon, lat, cx, cy, R) => { const l = (lon - LON0) * PI / 180, p = lat * PI / 180, x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
  if (z < 0) { const n = Math.hypot(x, y) || 1; return [cx + R * x / n, cy - R * y / n]; } return [cx + R * x, cy - R * y]; };
const landPfad = (c, pts, cx, cy, R) => { c.beginPath(); pts.forEach((p, i) => { const [x, y] = proj(p[0], p[1], cx, cy, R); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); };
const NEIG = -9.5 * PI / 180; // Neigung der Dipolachse in der Bildebene (Achse oben nach links)
const erdeMalen = (k, cx, cy, R, X, modell) => {
  // Weltraum
  k.fillStyle = lg(k, 0, X.y0, 0, X.y1, ['#050a16', '#0b1428', '#060b17']); k.fillRect(X.x0, X.y0, X.x1 - X.x0, X.y1 - X.y0);
  const z = zufall(5); for (let i = 0; i < 260; i++) { const x = X.x0 + z() * (X.x1 - X.x0), y = X.y0 + z() * (X.y1 - X.y0), a = .25 + z() * .6; k.fillStyle = `rgba(255,255,255,${a})`; k.fillRect(x, y, z() < .1 ? 1.6 : 1, z() < .1 ? 1.6 : 1); }
  // Atmosphärensaum
  const at = k.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.09); at.addColorStop(0, 'rgba(120,180,255,.55)'); at.addColorStop(1, 'rgba(120,180,255,0)'); k.fillStyle = at; k.beginPath(); k.arc(cx, cy, R * 1.09, 0, TAU); k.fill();
  k.save(); k.beginPath(); k.arc(cx, cy, R, 0, TAU); k.clip();
  const oz = k.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R); oz.addColorStop(0, '#2d6cb0'); oz.addColorStop(.6, '#164a86'); oz.addColorStop(1, '#0a2850'); k.fillStyle = oz; k.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  for (const n of ['afrika', 'madagaskar', 'eurasien', 'england', 'irland', 'suedamerika', 'nordamerika']) { landPfad(k, LAND[n], cx, cy, R); k.fillStyle = '#56763a'; k.fill(); }
  // Trockengebiete und Wälder (weiche Flecken innerhalb der Landflächen)
  k.save(); k.beginPath(); for (const n of ['afrika', 'eurasien', 'suedamerika', 'nordamerika']) { const P = LAND[n]; P.forEach((p, i) => { const [x, y] = proj(p[0], p[1], cx, cy, R); i ? k.lineTo(x, y) : k.moveTo(x, y); }); k.closePath(); } k.clip();
  const fleck = (lon, lat, rx, ry, f, a) => { const [x, y] = proj(lon, lat, cx, cy, R), g = k.createRadialGradient(x, y, 1, x, y, rx); g.addColorStop(0, f.replace('A', a)); g.addColorStop(.6, f.replace('A', a * .8)); g.addColorStop(1, f.replace('A', 0)); k.save(); k.translate(x, y); k.scale(1, ry / rx); k.translate(-x, -y); k.fillStyle = g; k.beginPath(); k.arc(x, y, rx, 0, TAU); k.fill(); k.restore(); };
  fleck(8, 22, R * .42, R * .2, 'rgba(214,180,118,A)', 1); fleck(28, 24, R * .2, R * .14, 'rgba(214,180,118,A)', 1); fleck(46, 23, R * .17, R * .16, 'rgba(206,170,110,A)', 1); fleck(58, 40, R * .16, R * .1, 'rgba(190,162,110,A)', .8);
  fleck(20, -23, R * .14, R * .12, 'rgba(190,160,105,A)', .7); fleck(18, 0, R * .2, R * .14, 'rgba(36,86,40,A)', .8); fleck(-58, -6, R * .1, R * .16, 'rgba(36,86,40,A)', .7); fleck(30, 62, R * .3, R * .08, 'rgba(48,82,52,A)', .6); fleck(36, 8, R * .1, R * .08, 'rgba(140,120,80,A)', .5);
  k.restore();
  for (const n of ['schwarzesMeer', 'kaspisee', 'ostsee']) { landPfad(k, LAND[n], cx, cy, R); k.fillStyle = '#1b5590'; k.fill(); }
  for (const n of ['groenland', 'island', 'antarktis', 'eis']) { landPfad(k, LAND[n], cx, cy, R); k.fillStyle = n === 'island' ? '#8fa088' : '#eef3f7'; k.fill(); }
  // Wolkenschleier
  const zw = zufall(12); k.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 16; i++) { const x = cx + (zw() - .5) * R * 1.7, y = cy + (zw() - .5) * R * 1.7; k.beginPath(); k.ellipse(x, y, R * (.08 + zw() * .16), R * (.02 + zw() * .03), (zw() - .5) * .6, 0, TAU); k.fill(); }
  // Beleuchtung von links oben
  const lt = k.createRadialGradient(cx - R * .45, cy - R * .5, R * .05, cx, cy, R * 1.05); lt.addColorStop(0, 'rgba(255,255,255,.22)'); lt.addColorStop(.45, 'rgba(255,255,255,0)'); lt.addColorStop(.8, 'rgba(0,0,20,.25)'); lt.addColorStop(1, 'rgba(0,0,20,.6)'); k.fillStyle = lt; k.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  k.restore();
  k.strokeStyle = 'rgba(160,200,255,.5)'; k.lineWidth = 1.2; k.beginPath(); k.arc(cx, cy, R, 0, TAU); k.stroke();
  // Erdachse und Äquator
  k.save(); k.setLineDash([6, 5]); k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = 1.2; k.beginPath(); k.moveTo(cx, cy - R - 46); k.lineTo(cx, cy + R + 46); k.stroke();
  k.strokeStyle = 'rgba(255,255,255,.22)'; k.beginPath(); k.moveTo(cx - R, cy); k.lineTo(cx + R, cy); k.stroke(); k.restore();
  // Modell: Stabmagnet im Inneren (Südpol oben!)
  if (modell) stab(k, cx, cy, R * 1.25, 34, PI / 2 + NEIG, { alpha: .62, schatten: false });
  // Feldlinien eines Dipols: r = L·R·sin²θ (θ von der Dipolachse)
  const cs = Math.cos(NEIG), sn = Math.sin(NEIG), P = (xx, yy) => [cx + xx * cs - yy * sn, cy + xx * sn + yy * cs];
  k.strokeStyle = 'rgba(126,200,255,.9)'; k.lineWidth = 1.8;
  for (const Lw of [1.3, 1.75, 2.4, 3.3]) for (const s of [-1, 1]) { const t0 = Math.asin(Math.sqrt(1 / Lw)); k.beginPath();
    for (let i = 0; i <= 120; i++) { const th = t0 + (PI - 2 * t0) * i / 120, r = Lw * R * Math.sin(th) ** 2, [x, y] = P(s * r * Math.sin(th), -r * Math.cos(th)); i ? k.lineTo(x, y) : k.moveTo(x, y); } k.stroke();
    const re = Lw * R, [ax, ay] = P(s * re, 8), [bx, by] = P(s * re, -8); pfeil(k, ax, ay, bx, by, 'rgba(126,200,255,1)', 2, 12); }
  // Pole
  const [mx1, my1] = P(0, -R), [mx2, my2] = P(0, R);
  k.fillStyle = '#fff'; k.beginPath(); k.arc(cx, cy - R, 4, 0, TAU); k.fill(); k.beginPath(); k.arc(cx, cy + R, 4, 0, TAU); k.fill();
  polMarke(k, mx1, my1 + 14, false, 10); polMarke(k, mx2, my2 - 14, true, 10);
  // Kompass in Deutschland
  const [gx, gy] = proj(10, 52, cx, cy, R); kleinKompass(k, gx, gy, 13, -PI / 2);
};

// ---------- Versuch ----------
L.versuch({ id: 'magnetismus', fach: 'physik', bereich: 'Magnetismus', icon: '🧲', titel: 'Magnetismus: Stoffe, Pole, Feld, Kompass', jg: '5–7',
  kurz: 'Welche Stoffe zieht ein Magnet an? Pole und Kräfte zwischen Magneten, Magnetfeld mit Eisenfeilspänen und Kompassnadeln, Nagel magnetisieren (Elementarmagnete), Abschirmung, Erdmagnetfeld und Kompass.',
  stichworte: 'Magnet Magnetismus Dauermagnet Stabmagnet Hufeisenmagnet Nordpol Südpol Pole anziehen abstoßen gleichnamig ungleichnamig ferromagnetisch Eisen Nickel Cobalt Kobalt Stahl Münzen Cent Euro Magnetfeld Feldlinien Eisenfeilspäne Kompass Kompassnadel Magnetnadel Elementarmagnete magnetisieren entmagnetisieren Curie-Temperatur Abschirmung Erdmagnetfeld Missweisung Deklination Erde',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let G = { u: 1, ox: 0, oy: 0 }, t = 0;
    const S = { teil: 'stoffe' };
    const cache = {};
    const statisch = (key, fn) => { const W = C.w, Hh = C.h, d = devicePixelRatio || 1, k = [W, Hh, d, L.dunkel()].join('|'); let e = cache[key];
      if (!e || e.k !== k) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * d)); cv.height = Math.max(1, Math.round(Hh * d)); const x = cv.getContext('2d'); x.setTransform(d * G.u, 0, 0, d * G.u, d * G.ox, d * G.oy); fn(x, L.dunkel(), sicht()); e = cache[key] = { k, cv }; }
      c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.drawImage(e.cv, 0, 0, W, Hh); c.restore(); };
    const sicht = () => ({ x0: -G.ox / G.u, y0: -G.oy / G.u, x1: (C.w - G.ox) / G.u, y1: (C.h - G.oy) / G.u });
    // Tischplatte von oben (Steinplatte der Laborbank)
    const platteOben = (k, dk, X) => { k.fillStyle = lg(k, X.x0, X.y0, X.x1, X.y1, dk ? ['#4a525f', '#3b424d', '#2f353f'] : ['#d6dbe0', '#c7cdd3', '#b7bec6']); k.fillRect(X.x0, X.y0, X.x1 - X.x0, X.y1 - X.y0);
      const z = zufall(4711); for (let i = 0; i < (X.x1 - X.x0) * (X.y1 - X.y0) / 70; i++) { k.fillStyle = z() < .5 ? (dk ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.5)') : (dk ? 'rgba(0,0,0,.22)' : 'rgba(60,70,80,.16)'); k.fillRect(X.x0 + z() * (X.x1 - X.x0), X.y0 + z() * (X.y1 - X.y0), 1.4, 1.4); } };
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = ''; reg.append(...(T[S.teil].regler() || [])); };
    const F = () => ({ text: L.farbe('text'), muted: L.farbe('muted') });

    // ================= Teil 1: Magnetische Stoffe =================
    const S1 = { mx: 640, my: 300, ml: 250, mb: 42, zieh: null, haft: { 1: [], '-1': [] }, getestet: new Set(), antw: {}, O: {} };
    for (const g of GEG) S1.O[g.id] = { zust: 'liegt', x: g.rx, y: g.ry, rot: 0, f: 0, pol: 1, von: null, kipp: 0 };
    const polRect = p => p > 0 ? { x0: S1.mx + S1.ml / 2 - 42, x1: S1.mx + S1.ml / 2, y0: S1.my - S1.mb / 2, y1: S1.my + S1.mb / 2 } : { x0: S1.mx - S1.ml / 2, x1: S1.mx - S1.ml / 2 + 42, y0: S1.my - S1.mb / 2, y1: S1.my + S1.mb / 2 };
    const rAbst = (a, b) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1));
    const haftPos = (id) => { const o = S1.O[id], list = S1.haft[o.pol]; let off = 5; for (const k of list) { const g = GID[k]; if (k === id) return { x: S1.mx + o.pol * (S1.ml / 2 - off - g.hw / 2), y: S1.my + S1.mb / 2 + g.hl / 2 - 1, rot: (k === 'nagel' || k === 'klammer') ? PI / 2 : 0 }; off += g.hw + 3; } return { x: o.x, y: o.y, rot: 0 }; };
    const ablegen = id => { const o = S1.O[id], g = GID[id]; for (const p of [1, -1]) S1.haft[p] = S1.haft[p].filter(k => k !== id); Object.assign(o, { zust: 'liegt', x: g.rx, y: g.ry, rot: 0, f: 0, kipp: 0 }); };
    const T = {};
    T.stoffe = {
      loop(dt) { const ug = []; let tief = TY - S1.mb / 2 - 1;
        for (const g of GEG) { const o = S1.O[g.id];
          if (o.zust === 'liegt') { const R = { x0: o.x - g.w / 2, x1: o.x + g.w / 2, y0: o.y - g.hh / 2, y1: o.y + g.hh / 2 };
            let best = 1e9, bp = 1; for (const p of [1, -1]) { const d = rAbst(R, polRect(p)); if (d < best) { best = d; bp = p; } }
            const dm = rAbst(R, { x0: S1.mx - S1.ml / 2, x1: S1.mx + S1.ml / 2, y0: S1.my - S1.mb / 2, y1: S1.my + S1.mb / 2 });
            if (best < 30 || dm < 6) { if (!S1.getestet.has(g.id)) { S1.getestet.add(g.id); zeigeReg(); } }
            if (g.soll === 'ja' && best < g.reich) { o.zust = 'fliegt'; o.pol = bp; o.f = 0; o.von = { x: o.x, y: o.y, rot: 0 }; S1.haft[bp].push(g.id); }
            else if (g.soll === 'schwach') { const ziel = best < 22 ? (22 - best) / 22 * .15 : 0, rp = (polRect(bp).x0 + polRect(bp).x1) / 2 > o.x ? 1 : -1; o.kipp += (ziel * rp - o.kipp) * Math.min(1, dt * 10); if (ziel) o.kipp += Math.sin(t * 47) * .008 * rp; }
            if (S1.mx + S1.ml / 2 > R.x0 - 2 && S1.mx - S1.ml / 2 < R.x1 + 2) ug.push(R.y0); }
          if (o.zust === 'fliegt') { o.f += dt / .2; const z = haftPos(g.id), e = Math.min(1, o.f) ** 2; o.x = o.von.x + (z.x - o.von.x) * e; o.y = o.von.y + (z.y - o.von.y) * e; o.rot = z.rot * e; if (o.f >= 1) o.zust = 'haengt'; }
          if (o.zust === 'haengt') { const z = haftPos(g.id); o.x = z.x; o.y = z.y; o.rot = z.rot; } }
        let haeng = 0; for (const p of [1, -1]) for (const k of S1.haft[p]) haeng = Math.max(haeng, GID[k].hl);
        for (const y0 of ug) tief = Math.min(tief, y0 - S1.mb / 2 - 1); tief = Math.min(tief, TY - S1.mb / 2 - haeng - 1);
        S1.tief = tief; if (!S1.zieh && S1.my > tief) S1.my = tief; },
      zeichne(c, dk, f) {
        text(c, 'Halte den Magneten mit einem Pol – und auch mit der Mitte – an die Gegenstände.', 24, 34, '600 16px Segoe UI', f.text);
        text(c, 'Magnet mit dem Finger ziehen. Angezogene Gegenstände antippen, um sie zurückzulegen.', 24, 58, '14px Segoe UI', f.muted);
        const hoehe = TY - (S1.my + S1.mb / 2); M.schatten(c, S1.mx + 6, TY + 3, S1.ml * (1 + hoehe / 700), 5, Math.max(.05, .3 - hoehe / 1400));
        for (const g of GEG) { const o = S1.O[g.id]; if (o.zust === 'liegt') malGeg(c, g, o.x, o.y, 0, false, o.kipp, dk); schild(c, g.kurz, g.rx, TY + 52, dk, '600 12px Segoe UI'); }
        stab(c, S1.mx, S1.my, S1.ml, S1.mb, 0);
        for (const g of GEG) { const o = S1.O[g.id]; if (o.zust !== 'liegt') malGeg(c, g, o.x, o.y, o.rot, o.zust === 'haengt' || o.f > .5, 0, dk); }
        if (S1.zieh) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.setLineDash([5, 4]); L.rr(c, S1.mx - S1.ml / 2 - 6, S1.my - S1.mb / 2 - 6, S1.ml + 12, S1.mb + 12, 8); c.stroke(); c.setLineDash([]); }
        const n = S1.getestet.size; schild(c, `getestet: ${n} von ${GEG.length}`, BW - 24, 34, dk, '600 14px Segoe UI', 'right'); },
      down(q) { if (q.x > S1.mx - S1.ml / 2 - 14 && q.x < S1.mx + S1.ml / 2 + 14 && Math.abs(q.y - S1.my) < S1.mb / 2 + 16) { S1.zieh = { dx: q.x - S1.mx, dy: q.y - S1.my }; return; }
        for (const g of GEG) { const o = S1.O[g.id]; if (o.zust === 'haengt' && Math.abs(q.x - o.x) < Math.max(18, g.hw / 2 + 6) && Math.abs(q.y - o.y) < g.hl / 2 + 6) { ablegen(g.id); return; } }
        S1.zieh = { dx: 0, dy: 0 }; S1.mx = L.clamp(q.x, S1.ml / 2 + 10, BW - S1.ml / 2 - 10); S1.my = L.clamp(q.y, 110, S1.tief || 400); },
      move(q) { if (!S1.zieh) return; S1.mx = L.clamp(q.x - S1.zieh.dx, S1.ml / 2 + 10, BW - S1.ml / 2 - 10); T.stoffe.loop(0); S1.my = L.clamp(q.y - S1.zieh.dy, 100, S1.tief); },
      up() { S1.zieh = null; v.aktualisiere(); },
      regler() { const tb = h('table', { class: 'mw', style: { fontSize: '13px', width: '100%' } });
        tb.append(h('tr', {}, h('th', {}, 'Gegenstand'), h('th', {}, 'Wird er angezogen?'), h('th', {}, '')));
        for (const g of GEG) { const a = S1.antw[g.id], ok = a ? a === g.soll : null;
          const btn = (w, tt) => h('button', { class: 'knopf' + (a === w ? ' prim' : ''), style: { padding: '2px 6px', fontSize: '12px', minHeight: '30px', margin: '1px' }, onclick: () => { S1.antw[g.id] = w; zeigeReg(); v.aktualisiere(); } }, tt);
          tb.append(h('tr', {}, h('td', { style: { color: S1.getestet.has(g.id) ? '' : 'var(--muted)' } }, g.name), h('td', { style: { whiteSpace: 'nowrap' } }, btn('ja', 'ja'), btn('schwach', 'schwach'), btn('nein', 'nein')),
            h('td', { style: { fontWeight: '800', fontSize: '16px', color: ok ? 'var(--gut)' : 'var(--warn)' }, title: ok ? g.erkl : 'Teste noch einmal genau – auch ganz nah heran.' }, a ? (ok ? '✓' : '✗') : ''))); }
        const richtig = GEG.filter(g => S1.antw[g.id] === g.soll).length;
        return [v.titel('Magnetische Stoffe'), v.text('Ziehe den Stabmagneten zu den Gegenständen. Grau geschriebene Gegenstände hast du noch nicht getestet.'),
          v.knopf('↺ Alle Gegenstände zurücklegen', () => { for (const g of GEG) ablegen(g.id); }),
          v.titel('Ergebnistabelle'), tb, v.text(`Richtig: ${richtig} von ${GEG.length}` + (richtig === GEG.length ? ' – super!' : '')),
          v.text('Auch Cobalt ist ferromagnetisch. Reines Cobalt ist selten und teuer; es steckt zum Beispiel in AlNiCo-Magneten (Aluminium, Nickel, Cobalt, Eisen).')]; } };

    // ================= Teil 2: Pole und Kräfte =================
    const neuB = art => art === 'stab' ? { art: 'stab', x: 790, y: 380, w: 0, l: 200, b: 34 } : { art: 'huf', x: 860, y: 420, w: PI, R: 40, lb: 130, b: 34 }; // Südschenkel auf der Achse von Magnet A
    const S2 = { A: { art: 'stab', x: 380, y: 380, w: 0, l: 200, b: 34 }, Bm: neuB('stab'), modus: 'frei', vA: 0, zieh: null, mess: [], log: new Set(), F: [0, 0], ab: { d: 0 } };
    const griffPos = () => { const B = S2.Bm; return B.art === 'stab' ? lok(B, 0, -(B.b / 2 + 36)) : lok(B, -(B.R + B.b / 2 + 32), 0); };
    const wirkung = () => { const F = S2.F, [bx, by] = bMitte(); if (Math.hypot(F[0], F[1]) < .005) return '–'; return F[0] * (bx - S2.A.x) + F[1] * (by - S2.A.y) > 0 ? 'Anziehung' : 'Abstoßung'; };
    const bMitte = () => S2.Bm.art === 'stab' ? [S2.Bm.x, S2.Bm.y] : lok(S2.Bm, S2.Bm.lb * .45, 0);
    const trenne = (schiebeA) => { for (let i = 0; i < 6; i++) { const ab = abstand(S2.A, S2.Bm); if (ab.d >= 0) return; if (schiebeA && Math.abs(ab.nx) > .3) { S2.A.x += L.clamp(-ab.d / ab.nx, -40, 40); S2.vA = 0; } else { S2.Bm.x += ab.nx * ab.d * 1.02; S2.Bm.y += ab.ny * ab.d * 1.02; } } };
    T.pole = {
      loop(dt) { const A = S2.A, n = 8;
        if (S2.modus === 'messen') { A.x = 380; S2.vA = 0; trenne(false); }
        for (let i = 0; i < n; i++) { const hs = dt / n; const F = kraftRoh(A, S2.Bm).map(f => f * KRAFT); S2.F = F;
          if (S2.modus === 'frei') { const Fx = F[0];
            if (!(S2.vA === 0 && Math.abs(Fx) < .03)) { const v0 = S2.vA, rf = .012 * Math.sign(v0 !== 0 ? v0 : Fx); S2.vA += (Fx - rf) / .25 * hs; if (v0 !== 0 && Math.sign(S2.vA) !== Math.sign(v0) && Math.abs(Fx) < .03) S2.vA = 0; A.x += S2.vA * hs * 2500; }
            if (A.x < 185) { A.x = 185; S2.vA = 0; } if (A.x > 1065) { A.x = 1065; S2.vA = 0; }
            const ab = abstand(A, S2.Bm); if (ab.d < 0) { if (Math.abs(ab.nx) > .3) A.x += L.clamp(-ab.d / ab.nx, -40, 40); else trenne(false); S2.vA = 0; } } }
        S2.ab = abstand(A, S2.Bm); const Fb = Math.hypot(S2.F[0], S2.F[1]);
        if (Fb > .05) { const [bx, by] = bMitte(); S2.log.add(S2.F[0] * (bx - A.x) + S2.F[1] * (by - A.y) > 0 ? 'anz' : 'abst'); } },
      zeichne(c, dk, f) { const A = S2.A, B = S2.Bm, X = sicht();
        statisch('tisch2', (k, dk2, X2) => { platteOben(k, dk2, X2); const y = 380;
          k.fillStyle = 'rgba(0,0,0,.3)'; k.fillRect(62, y - 42, 1136, 92);
          k.fillStyle = lg(k, 0, y - 46, 0, y + 46, ['#eef1f4', '#c4cad1', '#e3e7eb', '#aeb5bd', '#d7dce1', '#9aa2ab']); k.fillRect(58, y - 46, 1136, 92);
          k.fillStyle = 'rgba(0,0,0,.25)'; k.fillRect(58, y - 31, 1136, 3); k.fillRect(58, y + 28, 1136, 3); k.fillStyle = 'rgba(255,255,255,.6)'; k.fillRect(58, y - 28, 1136, 1); k.fillRect(58, y + 31, 1136, 1);
          for (const x of [58, 1166]) { k.fillStyle = lg(k, x, 0, x + 28, 0, ['#3b3f45', '#24272b']); L.rr(k, x, y - 40, 28, 80, 4); k.fill(); }
        });
        // Wagen mit Magnet A
        c.save(); const wy = A.y; schatten(c, 8, 4, 6, .45); c.fillStyle = '#20252c'; L.rr(c, A.x - 120, wy - 34, 240, 68, 10); c.fill(); ohne(c);
        for (const sx of [-80, 80]) for (const sy of [-1, 1]) { c.fillStyle = lg(c, 0, wy + sy * 34 - 6, 0, wy + sy * 34 + 6, ['#2b2b2b', '#5a5a5a', '#141414']); L.rr(c, A.x + sx - 15, wy + sy * 36 - 6, 30, 12, 4); c.fill(); }
        c.fillStyle = lg(c, 0, wy - 34, 0, wy + 34, ['#6b7685', '#4a5361', '#353c47', '#262c35']); L.rr(c, A.x - 120, wy - 34, 240, 68, 10); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.18)'; L.rr(c, A.x - 116, wy - 32, 232, 6, 3); c.fill();
        for (const sx of [-108, 108]) for (const sy of [-24, 24]) { c.fillStyle = M.metall(c, A.x + sx - 3, 0, 6, 0, false, 'chrom'); c.beginPath(); c.arc(A.x + sx, wy + sy, 3, 0, TAU); c.fill(); }
        c.restore(); malMagnet(c, A);
        // Kraftsensor
        if (S2.modus === 'messen') { const x0 = 70, y0 = A.y - 62;
          c.fillStyle = M.metall(c, 0, A.y - 4, 0, 8, true, 'stahl'); c.fillRect(x0 + 120, A.y - 4, A.x - 120 - x0 - 120, 8);
          schatten(c, 8, 4, 6, .45); c.fillStyle = '#1f2937'; L.rr(c, x0, y0, 124, 124, 10); c.fill(); ohne(c);
          c.fillStyle = lg(c, x0, y0, x0 + 124, y0 + 124, ['#4b5563', '#2a313c', '#161b22']); L.rr(c, x0, y0, 124, 124, 10); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
          c.fillStyle = '#b9c6a4'; L.rr(c, x0 + 12, y0 + 22, 100, 40, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x0 + 12, y0 + 22, 100, 4);
          const Fx = S2.F[0]; text(c, (Math.abs(Fx) < .005 ? '0,00' : zahl(Math.abs(Fx))) + ' N', x0 + 104, y0 + 52, '700 22px Consolas, monospace', '#1d2416', 'right');
          text(c, Math.abs(Fx) < .005 ? 'längs der Bahn' : Fx * (bMitte()[0] - A.x) > 0 ? 'Zug (Anziehung)' : 'Druck (Abstoßung)', x0 + 62, y0 + 80, '600 11px Segoe UI', '#e5e7eb', 'center');
          text(c, 'Kraftsensor', x0 + 62, y0 + 106, '11px Segoe UI', '#9ca3af', 'center'); }
        malMagnet(c, B);
        // Griff zum Drehen
        const [gx, gy] = griffPos(), [bx0, by0] = bMitte(); c.strokeStyle = dk ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)'; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx0, by0); c.lineTo(gx, gy); c.stroke(); c.setLineDash([]);
        schatten(c, 5, 2, 3, .4); c.fillStyle = lg(c, gx - 18, gy - 18, gx + 18, gy + 18, ['#ffffff', '#c9d1da']); c.beginPath(); c.arc(gx, gy, 18, 0, TAU); c.fill(); ohne(c); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.stroke();
        text(c, '⟳', gx, gy + 8, '700 22px Segoe UI', '#334155', 'center');
        // Kraftpfeile (gleich groß, entgegengesetzt)
        const Fv = S2.F, Fb = Math.hypot(Fv[0], Fv[1]);
        if (Fb > .004) { const l = Math.min(250, 420 * Fb) / Fb, [bx, by] = bMitte(); pfeil(c, A.x, A.y, A.x + Fv[0] * l, A.y + Fv[1] * l, '#f59e0b', 5); pfeil(c, bx, by, bx - Fv[0] * l, by - Fv[1] * l, '#f59e0b', 5);
          schild(c, 'F = ' + zahl(Fb) + ' N', A.x + Fv[0] * l * .5, A.y - 46, dk, '700 13px Segoe UI'); }
        schild(c, 'Magnet A (auf dem Wagen)', A.x, A.y + 72, dk, '600 12px Segoe UI');
        { const unten = B.art === 'stab' ? 50 : B.R + 46; schild(c, 'Magnet B: ziehen, mit ⟳ drehen', bx0, gy > by0 + 5 ? by0 - unten + 8 : by0 + unten, dk, '600 12px Segoe UI'); }
        // Anzeige
        const d = Math.max(0, S2.ab.d / 25), art = wirkung();
        c.fillStyle = dk ? 'rgba(15,20,28,.85)' : 'rgba(255,255,255,.9)'; L.rr(c, 20, 18, 520, 74, 10); c.fill(); c.strokeStyle = dk ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.12)'; c.stroke();
        text(c, 'Abstand der Magnete: ' + (S2.ab.d < .6 ? 'sie berühren sich' : zahl(d, 1) + ' cm'), 36, 46, '700 17px Segoe UI', f.text);
        text(c, 'Kraft auf A: ' + zahl(Math.hypot(Fv[0], Fv[1])) + ' N   (' + art + ')', 36, 74, '600 16px Segoe UI', f.text);
        text(c, 'Rot = Nordpol · Grün = Südpol · Pfeile: Kraft auf A und auf B', 24, 752, '13px Segoe UI', f.muted); },
      down(q) { const [gx, gy] = griffPos(); if (Math.hypot(q.x - gx, q.y - gy) < 26) { S2.zieh = { art: 'dreh' }; return; }
        if (proben(S2.Bm).some(p => Math.hypot(q.x - p[0], q.y - p[1]) < p[2] + 12)) { S2.zieh = { art: 'B', dx: q.x - S2.Bm.x, dy: q.y - S2.Bm.y }; return; }
        if (S2.modus === 'frei' && Math.abs(q.y - S2.A.y) < 40 && Math.abs(q.x - S2.A.x) < 122) { S2.zieh = { art: 'A', dx: q.x - S2.A.x }; } },
      move(q) { const z = S2.zieh; if (!z) return; const B = S2.Bm;
        if (z.art === 'dreh') { const [bx, by] = bMitte(); let w = Math.atan2(q.y - by, q.x - bx) + (B.art === 'stab' ? PI / 2 : -PI); for (let k = 0; k < 8; k++) if (Math.abs(wd(w, k * PI / 4)) < .07) w = k * PI / 4;
          if (B.art === 'huf') { const [mx, my] = bMitte(); B.w = w; const [nx, ny] = bMitte(); B.x += mx - nx; B.y += my - ny; } else B.w = w; trenne(S2.modus === 'frei'); }
        else if (z.art === 'B') { B.x = L.clamp(q.x - z.dx, 60, 1190); B.y = L.clamp(q.y - z.dy, 120, 700); trenne(S2.modus === 'frei'); }
        else if (z.art === 'A') { S2.A.x = L.clamp(q.x - z.dx, 185, 1065); S2.vA = 0; trenne(false); } },
      up() { S2.zieh = null; v.aktualisiere(); },
      regler() { const out = [v.titel('Magnet B (in der Hand)'), v.wahl([['stab', '▬ Stabmagnet'], ['huf', '⋂ Hufeisenmagnet']], S2.Bm.art, w => { S2.Bm = neuB(w); trenne(false); }),
        h('div', { class: 'reihe' }, v.knopf('⟲ B umdrehen', () => { const [mx, my] = bMitte(); S2.Bm.w += PI; const [nx, ny] = bMitte(); S2.Bm.x += mx - nx; S2.Bm.y += my - ny; trenne(S2.modus === 'frei'); }), v.knopf('⟲ A umdrehen', () => { S2.A.w += PI; })),
        v.titel('Wagen mit Magnet A'), v.wahl([['frei', '🛞 rollt frei'], ['messen', '📟 am Kraftsensor']], S2.modus, w => { S2.modus = w; zeigeReg(); })];
        if (S2.modus === 'messen') out.push(h('div', { class: 'reihe' }, v.knopf('💾 Messwert speichern', () => { const d = Math.max(0, S2.ab.d / 25), Fx = S2.F[0];
          S2.mess.push({ d, F: Math.abs(Fx), art: wirkung(), B: S2.Bm.art === 'stab' ? 'Stabmagnet' : 'Hufeisenmagnet' }); L.toast('Gespeichert: ' + zahl(d, 1) + ' cm → ' + zahl(Math.abs(Fx)) + ' N'); zeigeReg(); }, 'prim'),
          v.knopf('🗑', () => { S2.mess = []; zeigeReg(); })), v.text(`${S2.mess.length} Messwerte gespeichert – siehe 📊 Auswertung.`));
        out.push(v.text('Schiebe Magnet B an Magnet A heran – einmal Nordpol an Nordpol, einmal Nordpol an Südpol. Die orangen Pfeile zeigen die Kräfte: Sie sind auf beide Magnete gleich groß und entgegengesetzt.'));
        return out; } };

    // ================= Teil 3: Magnetfeld =================
    const P3 = { x0: 130, y0: 70, x1: 1120, y1: 712 };
    const S3 = { konf: 'stab', mags: null, Q: null, spaene: [], zeit: 9, klopf: 0, wackel: 0, linien: false, lc: {}, kompasse: [], wz: 'spaene', gesehen: new Set(), zieh: null, saat: 7 };
    const setzeKonf = k => { S3.konf = k; S3.mags = FELD_KONF[k](); S3.Q = S3.mags.flatMap(m => pole(m, 5)); S3.achse = k === 'huf' ? null : S3.mags.flatMap(m => { const e = (m.l / 2 - m.l * .07) * Math.cos(m.w); return [{ x: m.x + e, q: 1 }, { x: m.x - e, q: -1 }]; });
      S3.zd = k === 'huf'; S3.b0 = S3.zd ? 1 / 220 : B0; S3.bpol = S3.zd ? 1 / 105 : BPOL; S3.ff = S3.zd ? feld2 : feld; S3.spitzen = S3.zd ? [{ p: lok(S3.mags[0], S3.mags[0].lb - 6, -S3.mags[0].R), q: 1 }, { p: lok(S3.mags[0], S3.mags[0].lb - 6, S3.mags[0].R), q: -1 }] : null; S3.spaene = []; S3.klopf = 0; S3.gesehen.add(k); S3.kompasse = S3.kompasse.filter(kp => !S3.mags.some(m => innen(m, kp.x, kp.y, 22))); };
    setzeKonf('stab');
    // Flussfunktion (für Ladungen auf einer Achse): Feldlinien sind Linien mit konstantem psi – daran bilden die Späne Ketten
    const psi = (x, y) => { if (S3.zd) { let s = 0; for (const a of S3.spitzen) s += a.q * Math.atan2(y - a.p[1], x - a.p[0]); return s; } let s = 0; for (const a of S3.achse) { const dx = x - a.x; s += a.q * dx / (Math.hypot(dx, y - 390) || 1e-6); } return s; };
    const feldAn = g => { const [bx, by] = S3.ff(S3.Q, g.x, g.y, 9); g.bm = Math.hypot(bx, by); g.th = Math.atan2(by, bx); };
    const streuen = () => { const r = zufall(S3.saat += 13), n = 6500, neu = [];
      while (neu.length < n) { const x = P3.x0 + 10 + r() * (P3.x1 - P3.x0 - 20), y = P3.y0 + 10 + r() * (P3.y1 - P3.y0 - 20); if (S3.mags.some(m => innen(m, x, y, 2))) continue;
        const a0 = r() * PI; neu.push({ x, y, a0, a: a0, ziel: a0, l: 2 + r() * 3.8 + (r() < .15 ? 2.5 : 0), s: r() * 3 | 0, t0: r() * 1.3, hl: r() < .35, j: r() * TAU, k: 0 }); }
      neu.forEach(feldAn); S3.spaene = S3.spaene.concat(neu).slice(-13000); S3.zeit = 0; };
    const klopfen = () => { if (!S3.spaene.length) { L.toast('Streue zuerst Eisenfeilspäne auf das Papier.'); return; } S3.klopf++; S3.wackel = .4;
      for (const g of S3.spaene) { g.k++;
        const p = Math.min(1, Math.pow(g.bm / S3.b0, .4)) * .88, al = 1 - Math.pow(1 - p, g.k);
        const DP = S3.zd ? TAU / 56 : DPSI; if ((S3.achse || S3.zd) && al > .3 && (S3.zd || Math.abs(g.y - 390) > 3)) { const p0 = psi(g.x, g.y), gx = (psi(g.x + 1, g.y) - psi(g.x - 1, g.y)) / 2, gy = (psi(g.x, g.y + 1) - psi(g.x, g.y - 1)) / 2, gg = gx * gx + gy * gy;
          if (gg > 1e-12) { const d = (Math.round(p0 / DP) * DP - p0) / gg; let dx = d * gx, dy = d * gy; const l = Math.hypot(dx, dy); if (l > 1e-6 && l < 22) { const lim = Math.min(2.6, l * .4 * al); dx *= lim / l; dy *= lim / l; const nx = g.x + dx, ny = g.y + dy; if (!S3.mags.some(m => innen(m, nx, ny, 1.5))) { g.x = nx; g.y = ny; feldAn(g); } } } }
        if (g.bm > S3.bpol * .08) { let best = null, bd = 1e9; for (const s of S3.Q) { const d = Math.hypot(s.x - g.x, s.y - g.y); if (d < bd) { bd = d; best = s; } }
          const st = Math.min(4, 1.6 * (S3.zd ? (g.bm / S3.bpol) ** 2 : g.bm / S3.bpol), bd * .06), nx = g.x + (best.x - g.x) / bd * st, ny = g.y + (best.y - g.y) / bd * st; if (!S3.mags.some(m => innen(m, nx, ny, 1.5))) { g.x = nx; g.y = ny; feldAn(g); } }
        let d = (g.th - g.a0) % PI; while (d > PI / 2) d -= PI; while (d < -PI / 2) d += PI; g.ziel = g.a0 + d * al; }
      v.aktualisiere(); };
    T.feld = {
      loop(dt) { S3.zeit += dt; S3.wackel = Math.max(0, S3.wackel - dt); const k = Math.min(1, dt * 9); for (const g of S3.spaene) g.a += (g.ziel - g.a) * k;
        for (const kp of S3.kompasse) { const [bx, by] = S3.ff(S3.Q, kp.x, kp.y, 9), bm = Math.hypot(bx, by), s = bm / (bm + .03 * S3.b0), th = Math.atan2(by, bx);
          for (let i = 0; i < 4; i++) { const hs = dt / 4; kp.om += (70 * s * Math.sin(th - kp.phi) - 5 * kp.om) * hs; kp.phi += kp.om * hs; } } },
      zeichne(c, dk, f) {
        statisch('tisch3', (k, dk2, X) => { platteOben(k, dk2, X); const P = P3;
          k.save(); schatten(k, 14, 5, 8, .4); k.fillStyle = dk2 ? '#dcd8cf' : '#fbfaf6'; k.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0); ohne(k); k.restore();
          k.fillStyle = lg(k, P.x0, P.y0, P.x1, P.y1, dk2 ? ['rgba(255,255,255,.04)', 'rgba(0,0,0,.08)'] : ['rgba(255,255,255,.5)', 'rgba(0,0,0,.04)']); k.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
          const z = zufall(9); k.strokeStyle = 'rgba(120,110,90,.07)'; k.lineWidth = .6; for (let i = 0; i < 700; i++) { const x = P.x0 + z() * (P.x1 - P.x0), y = P.y0 + z() * (P.y1 - P.y0), a = z() * TAU; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); k.stroke(); } });
        for (const m of S3.mags) malMagnet(c, m);
        const sp = S3.spaene, jx = S3.wackel > 0 ? Math.sin(t * 95) * S3.wackel * 5 : 0, wa = S3.wackel;
        if (sp.length) { c.lineCap = 'round';
          const zug = (filter, dx, dy) => { c.beginPath(); for (const g of sp) { if (S3.zeit < g.t0 || !filter(g)) continue; const a = g.a + (wa ? Math.sin(t * 60 + g.j) * wa * .5 : 0), ca = Math.cos(a) * g.l / 2, sa = Math.sin(a) * g.l / 2, x = g.x + jx + dx, y = g.y + dy; c.moveTo(x - ca, y - sa); c.lineTo(x + ca, y + sa); } c.stroke(); };
          c.strokeStyle = dk ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.16)'; c.lineWidth = 1.8; zug(() => true, .8, 1.1);
          const fa = ['#262628', '#38393d', '#505257'], br = [1.2, 1.1, 1]; for (let s = 0; s < 3; s++) { c.strokeStyle = fa[s]; c.lineWidth = br[s]; zug(g => g.s === s, 0, 0); }
          c.strokeStyle = 'rgba(225,228,234,.6)'; c.lineWidth = .45; zug(g => g.hl, -.3, -.35); c.lineCap = 'butt'; }
        if (S3.linien) { const Ls = S3.lc[S3.konf] || (S3.lc[S3.konf] = linienBerechnen(S3.mags, S3.Q, P3, S3.ff)); c.strokeStyle = 'rgba(29,78,216,.85)'; c.lineWidth = 2; c.lineJoin = 'round';
          for (const pts of Ls) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
          for (const pts of Ls) { const i = Math.floor(pts.length * .5); if (i < 2 || i > pts.length - 3) continue; const [x0, y0] = pts[i - 2], [x1, y1] = pts[i + 2]; pfeil(c, x0, y0, x1, y1, 'rgba(29,78,216,1)', 2, 11); } }
        for (const kp of S3.kompasse) kleinKompass(c, kp.x, kp.y, 19, kp.phi);
        text(c, S3.wz === 'spaene' ? 'Späne streuen, dann auf das Papier tippen (klopfen)' : 'Auf das Papier tippen: Kompassnadel setzen · Nadeln lassen sich verschieben', 140, 56, '600 15px Segoe UI', f.text);
        if (S3.klopf) text(c, `${S3.klopf}× geklopft`, 1110, 56, '13px Segoe UI', f.muted, 'right'); },
      down(q) { for (const kp of S3.kompasse) if (Math.hypot(q.x - kp.x, q.y - kp.y) < 24) { S3.zieh = kp; return; }
        const aufPapier = q.x > P3.x0 && q.x < P3.x1 && q.y > P3.y0 && q.y < P3.y1; if (!aufPapier) return;
        if (S3.wz === 'kompass') { if (S3.mags.some(m => innen(m, q.x, q.y, 18))) return; if (S3.kompasse.length >= 24) S3.kompasse.shift(); const kp = { x: q.x, y: q.y, phi: -PI / 2, om: 0 }; S3.kompasse.push(kp); S3.zieh = kp; v.aktualisiere(); }
        else klopfen(); },
      move(q) { const kp = S3.zieh; if (!kp) return; kp.x = q.x; kp.y = q.y; },
      up() { const kp = S3.zieh; S3.zieh = null; if (!kp) return; if (kp.x < P3.x0 || kp.x > P3.x1 || kp.y < P3.y0 || kp.y > P3.y1) S3.kompasse = S3.kompasse.filter(k => k !== kp);
        else for (let i = 0; i < 20 && S3.mags.some(m => innen(m, kp.x, kp.y, 20)); i++) { const m = S3.mags.find(mm => innen(mm, kp.x, kp.y, 20)), [u, vv] = lokal(m, kp.x, kp.y), s = vv < 0 ? -1 : 1, [nx, ny] = lok(m, u, vv + s * 4); kp.x = nx; kp.y = ny; } v.aktualisiere(); },
      regler() { return [v.titel('Anordnung'), v.wahl([['stab', '▬ Stabmagnet'], ['huf', '⋂ Hufeisen'], ['ungleich', 'N … S ungleichnamig'], ['gleich', 'N … N gleichnamig']], S3.konf, w => { setzeKonf(w); zeigeReg(); }),
        v.titel('Werkzeug'), v.wahl([['spaene', '✨ Eisenfeilspäne'], ['kompass', '🧭 Kompassnadeln']], S3.wz, w => { S3.wz = w; zeigeReg(); }),
        S3.wz === 'spaene' ? h('div', { class: 'reihe' }, v.knopf('✨ Späne streuen', () => streuen(), 'prim'), v.knopf('👆 Klopfen', () => klopfen()))
          : h('div', { class: 'reihe' }, v.knopf('🧭 8 Nadeln rundherum', () => { const m = S3.mags[0], r = 60 + (m.l || m.lb) * .55, [cx, cy] = m.art === 'stab' ? [m.x, m.y] : lok(m, m.lb * .5, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; S3.kompasse.push({ x: cx + Math.cos(a) * r * 1.15, y: cy + Math.sin(a) * r * .75, phi: -PI / 2, om: 0 }); } v.aktualisiere(); })),
        v.wahl([['aus', 'Feldlinien aus'], ['an', '〰 Feldlinien zeigen']], S3.linien ? 'an' : 'aus', w => { S3.linien = w === 'an'; }),
        v.knopf('🧹 Papier abräumen', () => { S3.spaene = []; S3.kompasse = []; S3.klopf = 0; }),
        v.text('Die Feldlinien verlaufen außerhalb des Magneten vom Nordpol zum Südpol. Der rote Teil der Kompassnadel ist ihr Nordpol – er zeigt in Feldlinienrichtung.')]; } };

    // ================= Teil 4: Magnetisieren =================
    // Der Nagel besteht aus Stücken (nach dem Durchtrennen mehrere). Jedes Stück hat seine eigene Magnetisierung m (−1 … 1, Vorzeichen: + = Nordpol rechts)
    // und Temperatur T. Ein Stück ist in der Stativklemme eingespannt oder frei (mit dem Finger ziehbar). Büroklammern hängen in Gruppen an einer Stelle u des Stücks.
    const NG = { x0: 250, y: 400, d: 14 }, L0 = 420, NOBEN = NG.y - NG.d / 2, HAUFEN = { x: 650, b: 36 }, GPX = 24525; // g in Bildeinheiten (25 px = 1 cm)
    const S4 = { mx: 1200, my: TY - 100, unten: 'N', striche: 0, gleich: 0, letzte: 0, kontakt: null, k0: 0, hammer: -1, hx: 460, test: -1, boy: 0, fallend: [], curie: false, gehaemmert: false, em: [], zieh: null, testMax: 0, brenner: false, stuecke: [], geteilt: 0, nr: 0 };
    { const r = zufall(99); for (let i = 0; i < 4; i++) for (let j = 0; j < 16; j++) { const e = { i, j, psi: r() * TAU, rang: r(), jit: r() - .5 }; e.a = e.psi; S4.em.push(e); } }
    const neuesStueck = (a, b, x, y, frei, m = 0, T = 20) => ({ id: ++S4.nr, a, b, x, y, frei, m, T, kl: [], px: x, pvx: 0, ax: 0, fall: 0, vy: 0, kontakt: false });
    const neuerNagel = () => { S4.stuecke = [neuesStueck(0, L0, NG.x0 + L0 / 2, NG.y, false)]; S4.geteilt = 0; S4.fallend = []; };
    neuerNagel();
    const lang = p => p.b - p.a, links = p => p.x - lang(p) / 2, rechts = p => p.x + lang(p) / 2, pOben = p => p.y - NG.d / 2, pUnten = p => p.y + NG.d / 2;
    const eingespannt = () => S4.stuecke.find(p => !p.frei);
    const boyY = () => 540 - 130 * S4.boy, haufenOben = () => boyY() - 14;
    // Haltekraft an der Stelle u (von links): an den Polen (Enden) stark, in der Mitte fast null; kurze Stücke etwas schwächer
    const staerke = (p, u) => { const l = lang(p), xi = Math.min(u, l - u) / l; return Math.pow(Math.abs(p.m), 1.4) * Math.exp(-xi / .09) * Math.min(1, Math.sqrt(l / 200)); };
    const kapazitaet = (p, u) => Math.round(8 * staerke(p, u));
    const haengend = () => S4.stuecke.reduce((s, p) => s + p.kl.reduce((t, g) => t + g.n, 0), 0);
    const klammerFaellt = (x, y) => S4.fallend.push({ x, y, vy: 0, rot: Math.PI / 2 + (Math.random() - .5), w: (Math.random() - .5) * 8 });
    const gruppePunkte = (p, g) => { // Lage aller Klammern einer Gruppe: direkt am Nagel bis zu 3 nebeneinander, weitere als Kette darunter
      const ax = links(p) + g.u, ay = pUnten(p) - 1, out = [], off = [-.32, 0, .32];
      for (let k = 0; k < g.n; k++) { const s = k < 3 ? k : (k - 3) % 3, tiefe = k < 3 ? 0 : Math.floor((k - 3) / 3) + 1; let px = ax + (s - 1) * 4, py = ay, w = 0;
        for (let d = 0; d <= tiefe; d++) { w = off[s] * (d ? .5 : 1) + g.th * (1 + .35 * d); if (d < tiefe) { px += Math.sin(w) * 50; py += Math.cos(w) * 50; } }
        out.push({ x: px + Math.sin(w) * 25, y: py + Math.cos(w) * 25, rot: PI / 2 - w, endeX: px + Math.sin(w) * 50, endeY: py + Math.cos(w) * 50 }); }
      return out; };
    const anHaufen = p => { const ol = Math.max(links(p), HAUFEN.x - HAUFEN.b), orr = Math.min(rechts(p), HAUFEN.x + HAUFEN.b); return orr > ol && pUnten(p) >= haufenOben() - 1.5 ? [ol, orr] : null; };
    const aufnehmen = (p, ol, orr) => { const l = lang(p); let bu = (ol + orr) / 2 - links(p), bs = -1;
      for (let x = ol; x <= orr; x += 3) { const u = L.clamp(x - links(p), 4, l - 4), s = staerke(p, u); if (s > bs) { bs = s; bu = u; } }
      const cap = kapazitaet(p, bu); let g = p.kl.find(gg => Math.abs(gg.u - bu) < 26);
      if (!p.kontakt) { p.kontakt = true; if (!cap && !p.kl.length) L.toast(Math.abs(p.m) < .12 ? 'Keine Büroklammer bleibt hängen – der Nagel ist nicht magnetisch.' : 'Hier, in der Mitte des Magneten, bleibt kaum etwas hängen. Versuche es an einem Ende (Pol)!'); }
      if (!cap) return; if (!g) { g = { u: bu, n: 0, th: 0, om: 0 }; p.kl.push(g); }
      if (g.n < cap) { g.n = cap; S4.testMax = Math.max(S4.testMax, haengend()); v.aktualisiere(); } };
    const ablegenStueck = p => { p.fall = 1; p.vy = 0; };
    const freieStelle = (l, ohne) => { let fx = 790; for (const p of S4.stuecke) if (p !== ohne && p.frei && p.y > TY - 30) fx = Math.max(fx, rechts(p) + 26); return fx + l / 2; };
    const teilen = () => { if (S4.geteilt >= 2) { L.toast('Noch kleiner geht hier nicht – aber jedes Stück bleibt ein ganzer Magnet.'); return; }
      const neu = []; let fx = 790;
      for (const p of S4.stuecke) { for (const g of p.kl) for (const q of gruppePunkte(p, g)) klammerFaellt(q.x, q.y); p.kl = [];
        const mitte = (p.a + p.b) / 2, l2 = lang(p) / 2, li = neuesStueck(p.a, mitte, links(p) + l2 / 2, p.y, p.frei, p.m, p.T), re = neuesStueck(mitte, p.b, 0, TY - NG.d / 2, true, p.m, p.T);
        if (!li.frei) neu.push(li); else { li.x = fx + l2 / 2; li.y = TY - NG.d / 2; li.px = li.x; fx += l2 + 26; neu.push(li); }
        re.x = fx + l2 / 2; re.px = re.x; fx += l2 + 26; neu.push(re); }
      S4.stuecke = neu; S4.geteilt++; v.aktualisiere(); };
    T.mag = {
      loop(dt) { const r = Math.random, E = eingespannt();
        // Temperatur: nur das eingespannte Stück hängt über der Flamme
        for (const p of S4.stuecke) { const heiz = S4.brenner && p === E; p.T += ((heiz ? 900 : 20) - p.T) * (1 - Math.exp(-dt * (heiz ? .32 : .16))); if (p.T > 768) { p.m *= Math.exp(-dt * 5); S4.curie = true; } }
        if (S4.brenner && !E) S4.brenner = false;
        // Elementarmagnete im Modell: Spalte j gehört zum Stück, das diese Stelle des ursprünglichen Nagels enthält
        for (const e of S4.em) { const uj = (e.j + .5) / 16 * L0, p = S4.stuecke.find(q => uj >= q.a && uj < q.b) || S4.stuecke[0], f = Math.abs(p.m), basis = p.m >= 0 ? 0 : PI, therm = p.T > 250 ? Math.min(1.2, (p.T - 250) / 520) : 0;
          if (p.T > 768) e.psi += (r() - .5) * dt * 10; const aim = (e.rang < f ? basis + e.jit * .4 * (1 - f * .6) : e.psi) + Math.sin(t * (7 + e.rang * 9) + e.jit * 20) * therm * .5; e.a += wd(aim, e.a) * Math.min(1, dt * 6); }
        // Hammer trifft das eingespannte Stück
        if (S4.hammer >= 0) { const alt = S4.hammer; S4.hammer += dt / .45; if (alt < .5 && S4.hammer >= .5 && E) { E.m *= .55; S4.gehaemmert = true; for (const e of S4.em) { e.psi += (r() - .5) * 2; if (r() < .45) e.rang = Math.min(.999, e.rang + .3); } } if (S4.hammer >= 1) S4.hammer = -1; }
        // Laborboy: automatischer Test oder von Hand; nie höher als bis zum Nagel
        let maxBoy = 1; for (const p of S4.stuecke) { const ol = Math.max(links(p), HAUFEN.x - HAUFEN.b), orr = Math.min(rechts(p), HAUFEN.x + HAUFEN.b); if (orr > ol && !p.fall) maxBoy = Math.min(maxBoy, (540 - 14 - pUnten(p)) / 130); }
        if (S4.test >= 0) { S4.test += dt; const tt = S4.test; S4.boy = tt < 1 ? (1 - Math.cos(tt * PI)) / 2 : tt < 1.5 ? 1 : tt < 2.5 ? (1 + Math.cos((tt - 1.5) * PI)) / 2 : 0; if (tt >= 2.5) { S4.test = -1; S4.boy = 0; } }
        S4.boy = L.clamp(Math.min(S4.boy, maxBoy), 0, 1);
        for (const p of S4.stuecke) {
          // fallen lassen (losgelassenes Stück)
          if (p.fall) { p.vy += GPX * .6 * dt; p.y += p.vy * dt; const ol = Math.max(links(p), HAUFEN.x - HAUFEN.b), orr = Math.min(rechts(p), HAUFEN.x + HAUFEN.b), boden = (orr > ol ? haufenOben() : TY) - NG.d / 2;
            if (p.y >= boden) { p.y = boden; p.fall = 0; p.vy = 0; if (boden > TY - NG.d) { for (const g of p.kl) for (const q of gruppePunkte(p, g)) klammerFaellt(q.x, Math.min(q.y, TY - 8)); p.kl = []; } } }
          // Beschleunigung des Stücks → Schwingen der Klammern
          const vx = dt > 0 ? (p.x - p.px) / dt : 0, ax = dt > 0 ? (vx - p.pvx) / dt : 0; p.ax += (L.clamp(ax, -60000, 60000) - p.ax) * .5; p.px = p.x; p.pvx = vx;
          for (const g of p.kl) for (let i = 0; i < 4; i++) { const hs = dt / 4; g.om += (-(GPX / 55) * Math.sin(g.th) - (p.ax / 55) * Math.cos(g.th) - 3.2 * g.om) * hs; g.th = L.clamp(g.th + g.om * hs, -1.3, 1.3); }
          // Kontakt mit dem Klammerhaufen
          const ber = anHaufen(p); if (ber) aufnehmen(p, ber[0], ber[1]); else p.kontakt = false;
          // zu schwach geworden (Erhitzen, Hammer) → Klammern fallen ab
          for (const g of p.kl) { const cap = kapazitaet(p, g.u); if (g.n > cap) { const pts = gruppePunkte(p, g); for (let k = cap; k < g.n; k++) klammerFaellt(pts[k].x, pts[k].y); g.n = cap; } }
          p.kl = p.kl.filter(g => g.n > 0); }
        for (const k of S4.fallend) { k.vy += 1500 * dt; k.y += k.vy * dt; k.rot += dt * k.w; } S4.fallend = S4.fallend.filter(k => k.y < TY - 6); },
      zeichne(c, dk, f) { const E = eingespannt(), X = sicht();
        M.stativ(c, 150, TY, 330, NG.y, 230);
        // Laborboy mit Petrischale voller Büroklammern und Kurbel
        const bx = HAUFEN.x, py = boyY(), my = (TY - 2 + py) / 2;
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(bx + 4, TY + 2, 72, 5, 0, 0, TAU); c.fill();
        c.fillStyle = lg(c, 0, TY - 10, 0, TY, ['#9aa3ad', '#59626c']); L.rr(c, bx - 64, TY - 10, 128, 10, 2); c.fill();
        c.strokeStyle = '#7d8691'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 50, TY - 10); c.lineTo(bx + 50, py + 8); c.moveTo(bx + 50, TY - 10); c.lineTo(bx - 50, py + 8); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = M.metall(c, 0, my - 3, 0, 6, true, 'messing'); c.fillRect(bx - 54, my - 3, 126, 6);
        c.fillStyle = M.metall(c, bx + 70, 0, 12, 0, false, 'stahl'); L.rr(c, bx + 70, my - 11, 12, 22, 3); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
        const ka = S4.boy * 14; c.strokeStyle = M.metall(c, 0, my - 4, 0, 8, true, 'stahl'); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 82, my); c.lineTo(bx + 82 + 18 * Math.cos(ka), my + 18 * Math.sin(ka)); c.stroke(); c.lineCap = 'butt';
        c.fillStyle = lg(c, 0, my - 8, 0, my + 8, ['#3b3f45', '#15171a']); c.beginPath(); c.arc(bx + 82 + 18 * Math.cos(ka), my + 18 * Math.sin(ka), 7, 0, TAU); c.fill(); // Kurbelgriff
        c.fillStyle = lg(c, 0, py, 0, py + 8, ['#b9c1ca', '#6b737d']); L.rr(c, bx - 64, py, 128, 8, 2); c.fill();
        c.fillStyle = 'rgba(210,230,240,.35)'; c.beginPath(); c.ellipse(bx, py - 6, 52, 9, 0, 0, TAU); c.fill(); c.strokeStyle = M.kante(); c.lineWidth = 1.2; c.stroke();
        const zk = zufall(3); for (let i = 0; i < 11; i++) klammer(c, bx - 36 + zk() * 72, py - 9 + zk() * 6, (zk() - .5) * 1.2, .4, .6);
        c.strokeStyle = M.kante(); c.beginPath(); c.ellipse(bx, py - 10, 52, 9, 0, 0, PI); c.stroke();
        // Brenner unter dem eingespannten Stück
        const brx = E ? E.x : 470; M.brenner(c, brx, TY, 110, S4.brenner && E ? 96 : 0, t);
        // Universalklemme
        c.fillStyle = lg(c, 0, NG.y - 26, 0, NG.y + 26, ['#5b6573', '#2b313a']); L.rr(c, 222, NG.y - 27, 46, 16, 3); c.fill(); L.rr(c, 222, NG.y + 11, 46, 16, 3); c.fill();
        c.fillStyle = '#b98a5a'; c.fillRect(226, NG.y - 12, 38, 4); c.fillRect(226, NG.y + 8, 38, 4);
        // Modellansicht der Elementarmagnete (im sichtbaren Bereich, unter Magnet und Hammer)
        const mw = 520, mh = 226, mx0 = Math.max(X.x0 + 12, Math.min(452, X.x1 - mw - 12)), my0 = 14;
        M.karte(c, mx0, my0, mw, mh, { titel: 'Modell: Elementarmagnete im Nagel (stark vergrößert)' });
        const ix0 = mx0 + 18, iw = mw - 36, iy0 = my0 + 52, ih = 136, sw = iw / 16, stS = [...S4.stuecke].sort((a, b) => a.a - b.a);
        for (const p of stS) { const xa = ix0 + p.a / L0 * iw + (p.a > 0 ? 5 : 0), xb = ix0 + p.b / L0 * iw - (p.b < L0 ? 5 : 0);
          c.fillStyle = dk ? 'rgba(120,132,148,.28)' : 'rgba(150,160,172,.3)'; L.rr(c, xa, iy0, xb - xa, ih, 10); c.fill(); c.strokeStyle = dk ? 'rgba(200,210,225,.35)' : 'rgba(80,90,105,.4)'; c.lineWidth = 1; c.stroke();
          if (p.T > 430) { c.fillStyle = `rgba(255,90,20,${Math.min(.35, (p.T - 430) / 1200)})`; L.rr(c, xa, iy0, xb - xa, ih, 10); c.fill(); }
          if (Math.abs(p.m) > .12) { polMarke(c, xa + 13, iy0 - 4, p.m < 0, 10); polMarke(c, xb - 13, iy0 - 4, p.m > 0, 10); } }
        for (const e of S4.em) stab(c, ix0 + (e.j + .5) * sw, iy0 + 17 + e.i * (ih - 8) / 4 + 2, sw * .78, 9, e.a, { buchst: false, schatten: false });
        const ord = stS.map(p => Math.round(Math.abs(p.m) * 100) + ' %').join(' · ');
        M.text(c, 'Ordnung der Elementarmagnete: ' + ord + (stS.some(p => p.T > 768) ? '  (über 768 °C: ungeordnet)' : ''), mx0 + 18, my0 + mh - 12, { stufe: 'hinweis' });
        // Nagelstücke mit Glühen, Polen und Klammern
        for (const p of S4.stuecke) { const l = lang(p), kopf = p.a === 0;
          c.save(); c.translate(p.x, p.y); c.beginPath(); c.rect(-l / 2 - (kopf ? 4 : 0), -30, l + (p.b === L0 ? 10 : 0) + (kopf ? 4 : 0), 60); c.clip(); nagel(c, L0 / 2 - (p.a + p.b) / 2, 0, L0, NG.d, 0);
          if (p.T > 430) { const k = Math.min(1, (p.T - 430) / 470), gx = (p === E ? brx : p.x) - p.x; c.save(); c.translate(L0 / 2 - (p.a + p.b) / 2, 0); nagelPfad(c, L0, NG.d); c.restore(); c.clip(); const g = c.createRadialGradient(gx, 0, 2, gx, 0, 50 + 150 * k);
            g.addColorStop(0, `rgba(255,${Math.round(90 + 140 * Math.max(0, k - .4))},${Math.round(30 + 60 * Math.max(0, k - .7))},${.35 + .6 * k})`); g.addColorStop(1, 'rgba(160,20,0,0)'); c.fillStyle = g; c.fillRect(-l / 2 - 10, -20, l + 30, 40); }
          c.restore();
          for (const [xx, an] of [[links(p), p.a > 0], [rechts(p), p.b < L0]]) if (an) { c.fillStyle = M.metall(c, 0, pOben(p), 0, NG.d, true, 'chrom'); c.fillRect(xx - 1.5, pOben(p), 3, NG.d); }
          if (p.T > 600) { c.save(); c.globalCompositeOperation = 'lighter'; M.leuchten(c, p === E ? brx : p.x, p.y, 70 + 50 * Math.min(1, (p.T - 600) / 300), [255, 110, 30], .3 * Math.min(1, (p.T - 600) / 300)); c.restore(); }
          if (Math.abs(p.m) > .12) { polMarke(c, links(p) + 14, p.y - 30, p.m < 0); polMarke(c, rechts(p) - 14, p.y - 30, p.m > 0); }
          for (const g of p.kl) for (const q of gruppePunkte(p, g)) klammer(c, q.x, q.y, q.rot, 1, .68);
          if (S4.zieh && S4.zieh.stueck === p) { c.strokeStyle = M.alpha(M.fach(), .8); c.lineWidth = 2; c.setLineDash([5, 4]); L.rr(c, links(p) - 6, p.y - 16, l + 12, 32, 8); c.stroke(); c.setLineDash([]); } }
        // obere Backe der Klemme vor dem Nagel, Schraube
        if (E) { c.fillStyle = M.metall(c, 240, 0, 8, 0, false, 'chrom'); c.fillRect(241, NG.y - 40, 6, 13); L.rr(c, 234, NG.y - 46, 20, 7, 3); c.fill(); }
        for (const k of S4.fallend) klammer(c, k.x, k.y, k.rot, 1, .68);
        // Magnet zum Bestreichen (senkrecht)
        stab(c, S4.mx, S4.my, 200, 34, S4.unten === 'N' ? PI / 2 : -PI / 2);
        // Hammer
        if (S4.hammer >= 0) { const p = S4.hammer, ang = p < .5 ? .95 * (1 - (p / .5) ** 2) : .95 * Math.sin((p - .5) / .5 * PI / 2), hx = S4.hx; c.save(); c.translate(hx + 200, 352); c.rotate(ang);
          schatten(c, 6, 3, 5, .4); c.fillStyle = holzVerlauf(c, -200, 0, dk); L.rr(c, -192, -8, 220, 16, 7); c.fill(); ohne(c);
          c.fillStyle = lg(c, 0, -8, 0, 8, ['rgba(255,255,255,.3)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.25)']); L.rr(c, -192, -8, 220, 16, 7); c.fill();
          schatten(c, 6, 3, 5, .4); c.fillStyle = M.metall(c, -216, 0, 34, 0, false, 'stahl'); L.rr(c, -216, -36, 34, 76, 4); c.fill(); ohne(c); c.strokeStyle = 'rgba(20,25,30,.6)'; c.lineWidth = 1; c.stroke();
          c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-216, 34, 34, 6); c.restore();
          if (Math.abs(p - .5) < .06) { c.strokeStyle = 'rgba(255,220,120,.8)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = PI + i * PI / 5; c.beginPath(); c.moveTo(hx + Math.cos(a) * 30, NOBEN + Math.sin(a) * 18); c.lineTo(hx + Math.cos(a) * 46, NOBEN + Math.sin(a) * 28); c.stroke(); } } }
        // Anzeigen
        M.status(c, 'Nagel mit einem Pol bestreichen', 'immer in dieselbe Richtung, zurück mit Abstand', { x: 24, y: 30 });
        M.schild(c, `Striche: ${S4.striche}` + (S4.gleich > 1 ? ` (${S4.gleich}× gleiche Richtung)` : ''), 24, 82, { al: 'left' });
        const nh = haengend(); if (nh) M.schild(c, `${nh} Büroklammer${nh > 1 ? 'n hängen' : ' hängt'} am Nagel`, 24, 114, { al: 'left' });
        if (E && E.T > 40) M.schild(c, `Nageltemperatur ≈ ${Math.round(E.T / 10) * 10} °C`, brx, NG.y + 64, { al: 'center' });
        M.schild(c, 'Laborboy: Kurbel oder Schale ziehen', bx, TY + 52, { al: 'center' }); },
      down(q) { S4.zieh = null;
        if (Math.abs(q.x - S4.mx) < 30 && Math.abs(q.y - S4.my) < 112) { S4.zieh = { art: 'magnet', dx: q.x - S4.mx, dy: q.y - S4.my }; S4.kontakt = null; return; }
        const treffer = S4.stuecke.find(p => q.x > links(p) - 10 && q.x < rechts(p) + 10 && Math.abs(q.y - p.y) < 22);
        if (treffer && treffer.frei) { treffer.fall = 0; S4.zieh = { art: 'stueck', stueck: treffer, dx: q.x - treffer.x, dy: q.y - treffer.y }; return; }
        const py = boyY(), my = (TY - 2 + py) / 2;
        if ((Math.abs(q.x - HAUFEN.x) < 70 && q.y > py - 30 && q.y < TY + 4) || Math.hypot(q.x - (HAUFEN.x + 90), q.y - my) < 34) { S4.test = -1; S4.zieh = { art: 'boy', y0: q.y, b0: S4.boy }; return; }
        if (treffer) L.toast('Der Nagel ist eingespannt. Löse ihn zuerst aus der Klemme (Knopf rechts).'); },
      move(q) { const z = S4.zieh; if (!z) return;
        if (z.art === 'boy') { S4.boy = L.clamp(z.b0 + (z.y0 - q.y) / 130, 0, 1); return; }
        if (z.art === 'stueck') { const p = z.stueck, l = lang(p); p.x = L.clamp(q.x - z.dx, 40 + l / 2, 1210 - l / 2); let ny = q.y - z.dy;
          const ol = Math.max(links(p), HAUFEN.x - HAUFEN.b), orr = Math.min(rechts(p), HAUFEN.x + HAUFEN.b); ny = Math.min(ny, (orr > ol ? haufenOben() : TY) - NG.d / 2); p.y = L.clamp(ny, 120, TY - NG.d / 2); return; }
        const ax = S4.mx; let nx = L.clamp(q.x - z.dx, 40, 1210), ny = L.clamp(q.y - z.dy, 116, TY - 100);
        if (nx < 290 && eingespannt()) ny = Math.min(ny, NOBEN - 145);
        let kp = null; for (const p of S4.stuecke) if (nx > links(p) - 17 && nx < rechts(p) + 17) { if (S4.my + 100 <= pOben(p) + 3) { ny = Math.min(ny, pOben(p) - 100); if (nx > links(p) + 4 && nx < rechts(p) - 4 && Math.abs(ny + 100 - pOben(p)) < 2) kp = p; } else if (S4.my - 100 >= pUnten(p) - 3) ny = Math.max(ny, pUnten(p) + 100); }
        ny = Math.min(ny, TY - 100);
        if (kp && S4.kontakt === kp && kp.T < 768) { const dx = nx - ax, ziel = -Math.sign(dx) * (S4.unten === 'N' ? 1 : -1); if (dx) kp.m += (ziel - kp.m) * Math.min(1, Math.abs(dx) / L0 * .5 * Math.min(1.6, L0 / lang(kp) * .5 + .5)); }
        if (kp && S4.kontakt !== kp) S4.k0 = nx;
        if (S4.kontakt && S4.kontakt !== kp) T.mag.strichEnde(ax, S4.kontakt);
        S4.kontakt = kp; S4.mx = nx; S4.my = ny; },
      strichEnde(x, p) { const dx = x - S4.k0; if (Math.abs(dx) > Math.min(240, lang(p) * .6)) { S4.striche++; const r = Math.sign(dx) * (S4.unten === 'N' ? 1 : -1); S4.gleich = r === S4.letzte ? S4.gleich + 1 : 1; S4.letzte = r; v.aktualisiere(); } },
      up() { const z = S4.zieh; S4.zieh = null; if (!z) return;
        if (z.art === 'magnet') { if (S4.kontakt) T.mag.strichEnde(S4.mx, S4.kontakt); S4.kontakt = null; }
        if (z.art === 'stueck') { const p = z.stueck; if (!eingespannt() && Math.abs(links(p) - NG.x0) < 45 && Math.abs(p.y - NG.y) < 45) { p.frei = false; p.x = NG.x0 + lang(p) / 2; p.y = NG.y; L.toast('Nagel eingespannt'); zeigeReg(); } else if (p.frei) ablegenStueck(p); } },
      regler() { const E = eingespannt();
        return [v.titel('Magnetisieren'), v.text('Ziehe den Magneten mit dem unteren Pol auf dem Nagel entlang – mehrmals in dieselbe Richtung. Auf dem Rückweg den Magneten anheben.'),
        v.knopf(`⇅ Magnet umdrehen (unten jetzt: ${S4.unten === 'N' ? 'Nordpol' : 'Südpol'})`, () => { S4.unten = S4.unten === 'N' ? 'S' : 'N'; zeigeReg(); }),
        v.titel('Büroklammern anziehen'), v.text('Hebe die Schale mit dem Laborboy an (Kurbel oder Schale nach oben ziehen) – oder löse den Nagel aus der Klemme und halte ihn mit dem Finger an die Büroklammern. Probiere die Enden und die Mitte!'),
        h('div', { class: 'reihe' }, v.knopf('🧷 Laborboy hoch und runter', () => { if (S4.test < 0) S4.test = 0; }, 'prim'),
          E ? v.knopf('✋ Nagel aus der Klemme lösen', () => { for (const g of E.kl) for (const q of gruppePunkte(E, g)) klammerFaellt(q.x, q.y); E.kl = []; E.frei = true; E.x = freieStelle(lang(E), E); E.px = E.x; E.y = TY - NG.d / 2; S4.brenner = false; L.toast('Ziehe den Nagel mit dem Finger. Zum Einspannen an die Klemme zurückschieben.'); zeigeReg(); })
            : v.knopf('🔩 Nagel wieder einspannen', () => { const p = S4.stuecke.find(q => q.a === 0) || S4.stuecke[0]; for (const g of p.kl) for (const q of gruppePunkte(p, g)) klammerFaellt(q.x, q.y); p.kl = []; p.frei = false; p.fall = 0; p.x = NG.x0 + lang(p) / 2; p.y = NG.y; zeigeReg(); })),
        v.titel('Entmagnetisieren'), h('div', { class: 'reihe' }, v.knopf(S4.brenner ? '🔥 Brenner aus' : '🔥 Nagel erhitzen', () => { if (!eingespannt()) { L.toast('Spanne den Nagel zum Erhitzen in die Klemme ein.'); return; } S4.brenner = !S4.brenner; zeigeReg(); }),
          v.knopf('🔨 Hammerschlag', () => { const P = eingespannt(); if (!P) { L.toast('Spanne den Nagel zuerst ein.'); return; } if (S4.hammer < 0) { S4.hx = P.x; S4.hammer = 0; } })),
        v.titel('Magnet teilen'), h('div', { class: 'reihe' }, v.knopf('✂ Nagel durchtrennen', () => { if (S4.stuecke.every(p => Math.abs(p.m) < .12)) L.toast('Tipp: Magnetisiere den Nagel vorher – dann siehst du die Pole der Stücke.'); teilen(); zeigeReg(); }),
          v.knopf('↺ Neuer Nagel', () => { neuerNagel(); Object.assign(S4, { brenner: false, striche: 0, gleich: 0, letzte: 0 }); for (const e of S4.em) e.psi = Math.random() * TAU; zeigeReg(); })),
        v.text('Abgetrennte Stücke liegen rechts auf dem Tisch – du kannst sie mit dem Finger an die Büroklammern halten.'),
        v.text('Curie-Temperatur: Oberhalb von etwa 768 °C verliert Eisen seine ferromagnetischen Eigenschaften. Beim Abkühlen wird es wieder ferromagnetisch – aber ungeordnet, also unmagnetisiert.'),
        h('p', { class: 'hint', style: { fontWeight: '700', color: 'var(--warn)' } }, '⚠ Erhitzen nur mit Schutzbrille, Tiegelzange und zusammengebundenen Haaren. Der Nagel bleibt lange heiß!')]; } };

    // ================= Teil 5: Abschirmung =================
    const PLATTEN = [{ id: 'papier', name: 'Papier', dick: 3 }, { id: 'holz', name: 'Holz', dick: 12 }, { id: 'glas', name: 'Glas', dick: 8 }, { id: 'alu', name: 'Aluminium', dick: 5 }, { id: 'eisen', name: 'Eisenblech', dick: 5, eisen: true }];
    const PID = Object.fromEntries(PLATTEN.map(p => [p.id, p]));
    const MG5 = { x: 600, y0: 110, y1: 310 }, KL5 = { top: 352, l: 80 }, PY = 331;
    const S5 = { platte: null, pos: 0, ziel: 0, kl: 'schwebt', ky: 0, vy: 0, erg: {}, linien: false };
    const platteFlaeche = (c, p, x, y, w, hh, quer) => { // Materialfläche (quer = liegend im Schnitt)
      const g = quer ? (a, b) => lg(c, 0, y, 0, y + hh, [a, b]) : (a, b) => lg(c, x, y, x + w, y + hh, [a, b]);
      if (p.id === 'papier') { c.fillStyle = g('#ffffff', '#e2e2dc'); c.fillRect(x, y, w, hh); }
      else if (p.id === 'holz') { c.fillStyle = quer ? lg(c, 0, y, 0, y + hh, ['#e0b27a', '#b5824e', '#94642f']) : holzVerlauf(c, x, x + w, false); c.fillRect(x, y, w, hh); const z = zufall(x + y); c.strokeStyle = 'rgba(95,55,22,.35)'; c.lineWidth = .8; for (let i = 0; i < (quer ? 3 : 9); i++) { c.beginPath(); if (quer) { const yy = y + 2 + i * 3; c.moveTo(x, yy); c.bezierCurveTo(x + w * .3, yy + 1, x + w * .6, yy - 1, x + w, yy); } else { const xx = x + 3 + i * (w - 6) / 8; c.moveTo(xx, y); c.bezierCurveTo(xx + z() * 4 - 2, y + hh * .3, xx - z() * 4 + 2, y + hh * .6, xx, y + hh); } c.stroke(); } }
      else if (p.id === 'glas') { c.fillStyle = 'rgba(190,225,215,.45)'; c.fillRect(x, y, w, hh); c.fillStyle = 'rgba(255,255,255,.45)'; if (quer) c.fillRect(x, y, w, 1.2); else { c.beginPath(); c.moveTo(x + w * .15, y); c.lineTo(x + w * .45, y); c.lineTo(x + w * .1, y + hh * .5); c.lineTo(x, y + hh * .5); c.closePath(); c.fill(); } c.strokeStyle = 'rgba(70,130,115,.8)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); return; }
      else if (p.id === 'alu') { c.fillStyle = quer ? M.metall(c, 0, y, 0, hh, true, 'chrom') : M.metall(c, x, y, w, 0, false, 'chrom'); c.fillRect(x, y, w, hh); if (!quer) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .6; for (let yy = y + 2; yy < y + hh; yy += 3) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); } } }
      else { c.fillStyle = quer ? M.metall(c, 0, y, 0, hh, true, 'dunkel') : lg(c, x, y, x + w, y + hh, ['#7c8693', '#4b5360', '#353c46']); c.fillRect(x, y, w, hh); if (!quer) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 2, y + 2, 3, hh - 4); } }
      c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8; c.strokeRect(x + .5, y + .5, w - 1, hh - 1); };
    const klammerY = () => S5.kl === 'schwebt' ? KL5.top + KL5.l / 2 + Math.sin(t * 2.2) * 1.2 : KL5.top + KL5.l / 2 + S5.ky;
    const regalX = i => 50 + i * 66;
    T.absch = {
      loop(dt) { S5.pos += L.clamp(S5.ziel - S5.pos, -dt * 1.6, dt * 1.6); if (S5.ziel === 0 && S5.pos <= 0 && S5.platte) { S5.platte = null; zeigeReg(); }
        const p = S5.platte && PID[S5.platte];
        if (p && p.eisen && S5.pos > .85 && S5.kl === 'schwebt') { S5.kl = 'faellt'; S5.ky = 0; S5.vy = 0; S5.erg.eisen = 'schirmt ab – die Büroklammer fällt'; zeigeReg(); v.aktualisiere(); }
        if (p && !p.eisen && S5.pos >= 1 && S5.kl === 'schwebt' && !S5.erg[p.id]) { S5.erg[p.id] = 'wirkt hindurch – die Klammer schwebt weiter'; zeigeReg(); v.aktualisiere(); }
        if (S5.kl === 'faellt') { S5.vy += 1600 * dt; S5.ky += S5.vy * dt; if (KL5.top + KL5.l + S5.ky >= TY - 2) S5.kl = 'liegt'; } },
      zeichne(c, dk, f) {
        M.stativ(c, 470, TY, 480, 210, 582);
        M.stativ(c, 1000, TY, 360, PY, 872);
        // Wägestück als Halterung für den Faden
        const wx = MG5.x, wy = TY; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(wx + 3, wy + 2, 22, 4, 0, 0, TAU); c.fill();
        c.fillStyle = M.metall(c, wx - 17, 0, 34, 0, false, 'messing'); L.rr(c, wx - 17, wy - 30, 34, 30, 3); c.fill(); c.fillStyle = M.metall(c, wx - 8, 0, 16, 0, false, 'messing'); L.rr(c, wx - 8, wy - 38, 16, 9, 3); c.fill(); c.strokeStyle = 'rgba(70,50,10,.55)'; c.lineWidth = .8; c.stroke();
        c.strokeStyle = '#8a6a22'; c.lineWidth = 2; c.beginPath(); c.arc(wx, wy - 42, 4, 0, TAU); c.stroke();
        // Faden
        const ky = klammerY(), unten = ky + KL5.l / 2 - 6; c.strokeStyle = dk ? '#e8e0cc' : '#d8ceb5'; c.lineWidth = 1.3; c.beginPath();
        if (S5.kl === 'liegt') { c.moveTo(wx, wy - 42); c.bezierCurveTo(wx + 10, wy - 10, wx + 30, wy - 2, wx + 54, wy - 4); } else if (unten < wy - 46) { c.moveTo(wx, unten); c.lineTo(wx, wy - 46); } else { c.moveTo(wx, wy - 46); c.quadraticCurveTo(wx + 18, wy - 20, wx + 2, unten); } c.stroke();
        // Büroklammer
        if (S5.kl === 'liegt') klammer(c, wx + 90, TY - 4, 0, .42); else klammer(c, wx, ky, PI / 2);
        // Magnet senkrecht, Nordpol unten, in Universalklemme
        stab(c, MG5.x, (MG5.y0 + MG5.y1) / 2, 200, 36, PI / 2);
        c.fillStyle = lg(c, 0, 196, 0, 224, ['#5b6573', '#2b313a']); L.rr(c, 568, 196, 14, 28, 3); c.fill(); L.rr(c, 618, 196, 14, 28, 3); c.fill(); c.fillStyle = '#b98a5a'; c.fillRect(579, 198, 3, 24); c.fillRect(618, 198, 3, 24);
        c.fillStyle = M.metall(c, 0, 207, 0, 6, true, 'chrom'); c.fillRect(632, 207, 18, 6); L.rr(c, 648, 200, 7, 20, 3); c.fill();
        // Platte im Spalt
        const p = S5.platte && PID[S5.platte];
        if (p && S5.pos > 0) { const off = (1 - S5.pos) * 520; c.save(); schatten(c, 5, 2, 4, .35); c.fillStyle = '#555'; c.fillRect(500 + off, PY - p.dick / 2, 380, p.dick); ohne(c); c.restore(); platteFlaeche(c, p, 500 + off, PY - p.dick / 2, 380, p.dick, true);
          if (S5.pos > .98) { c.fillStyle = lg(c, 0, PY - 18, 0, PY + 18, ['#5b6573', '#2b313a']); L.rr(c, 856, PY - p.dick / 2 - 14, 20, 12, 3); c.fill(); L.rr(c, 856, PY + p.dick / 2 + 2, 20, 12, 3); c.fill(); } }
        // Feldlinien (schematisch)
        if (S5.linien) { c.save(); c.strokeStyle = 'rgba(37,99,235,.85)'; c.lineWidth = 1.8; const eis = p && p.eisen && S5.pos > .85, N = MG5.y1, Sy = MG5.y0;
          for (let k = -3; k <= 3; k++) { const s = Math.sign(k), a = Math.abs(k);
            if (!eis) { if (!k) { c.beginPath(); c.moveTo(600, N); c.lineTo(600, KL5.top + 30); c.stroke(); pfeil(c, 600, N + 8, 600, N + 30, 'rgba(37,99,235,1)', 1.8, 9); continue; }
              const wx2 = 600 + s * (70 + 55 * a), yu = N + 30 + 26 * a; c.beginPath(); c.moveTo(600 + k * 5, N); c.bezierCurveTo(600 + k * 14, yu, wx2, yu + 10, wx2, 210); c.bezierCurveTo(wx2, 40 - 8 * a, 600 + k * 12, 60, 600 + k * 5, Sy); c.stroke(); pfeil(c, wx2, 228, wx2, 200, 'rgba(37,99,235,1)', 1.8, 9); }
            else { if (!k) continue; const xi = 600 + k * 16, xe = s > 0 ? 880 : 500, wx2 = xe + s * (12 + 14 * a); c.beginPath(); c.moveTo(600 + k * 5, N); c.quadraticCurveTo(600 + k * 10, PY - 12, xi, PY - 2); c.stroke();
              c.save(); c.globalAlpha = .9; c.strokeStyle = 'rgba(29,78,216,1)'; c.beginPath(); c.moveTo(xi, PY - 1 + a * .4); c.lineTo(xe, PY - 1 + a * .4); c.stroke(); c.restore();
              c.beginPath(); c.moveTo(xe, PY - 1 + a * .4); c.bezierCurveTo(wx2 + s * 20, PY - 10, wx2, 120, 600 + k * 5, Sy - 6 - a * 6); c.lineTo(600 + k * 5, Sy); c.stroke(); } }
          c.restore(); }
        // Plattenregal
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(207, TY + 2, 178, 5, 0, 0, TAU); c.fill();
        c.fillStyle = holzVerlauf(c, 30, 384, dk); L.rr(c, 30, TY - 16, 354, 16, 3); c.fill(); c.strokeStyle = 'rgba(60,35,12,.5)'; c.stroke();
        PLATTEN.forEach((pp, i) => { const x = regalX(i); c.fillStyle = 'rgba(30,20,10,.55)'; c.fillRect(x - 3, TY - 16, 46, 4);
          if (S5.platte !== pp.id) { c.save(); schatten(c, 5, 2, 4, .35); c.fillStyle = '#555'; c.fillRect(x, TY - 176, 40, 162); ohne(c); c.restore(); platteFlaeche(c, pp, x, TY - 176, 40, 162, false); }
          const ly = TY + (i % 2 ? 56 : 30); schild(c, pp.name, x + 20, ly, dk, '600 12px Segoe UI');
          const e = S5.erg[pp.id]; if (e) text(c, pp.eisen ? '✗' : '✓', x + 20, ly - 20, '800 16px Segoe UI', pp.eisen ? '#dc2626' : '#16a34a', 'center'); });
        text(c, 'Platte im Regal antippen → sie wird in den Spalt geschoben', 24, 34, '600 16px Segoe UI', f.text);
        text(c, S5.kl === 'schwebt' ? 'Die Büroklammer schwebt: Der Magnet zieht sie an, der Faden hält sie fest.' : 'Die Büroklammer ist heruntergefallen. Antippen = wieder anheben.', 24, 58, '14px Segoe UI', f.muted);
        if (S5.pos > .98 && p) schild(c, p.name + ' im Spalt', 690, PY - 22, dk, '700 13px Segoe UI'); },
      einlegen(id) { if (S5.platte === id) { S5.ziel = 0; S5.raus = true; return; } S5.platte = id; S5.pos = 0; S5.ziel = 1; S5.raus = false; zeigeReg(); },
      anheben() { const p = S5.platte && PID[S5.platte]; if (S5.kl === 'schwebt') return; S5.kl = 'schwebt'; S5.ky = 0; S5.vy = 0;
        if (p && !p.eisen && S5.pos > .98) { S5.erg[p.id] = 'wirkt hindurch – die Klammer schwebt weiter'; zeigeReg(); } v.aktualisiere(); },
      down(q) { const kyy = klammerY(); if (S5.kl === 'liegt' ? Math.hypot(q.x - 690, q.y - TY) < 50 : Math.abs(q.x - 600) < 30 && Math.abs(q.y - kyy) < 50) { T.absch.anheben(); return; }
        for (let i = 0; i < PLATTEN.length; i++) if (q.x > regalX(i) - 6 && q.x < regalX(i) + 46 && q.y > TY - 180 && q.y < TY + 40) { T.absch.einlegen(PLATTEN[i].id); return; }
        if (S5.platte && S5.pos > .9 && q.x > 500 && q.x < 880 && Math.abs(q.y - PY) < 20) T.absch.einlegen(S5.platte); },
      move() {}, up() {},
      regler() { const zeilen = PLATTEN.map(p => [p.name, S5.erg[p.id] || '–']);
        return [v.titel('Abschirmung'), v.text('Eine Büroklammer hängt an einem Faden und schwebt unter dem Magneten. Schiebe nacheinander Platten aus verschiedenen Stoffen in den Spalt.'),
          v.wahl([['keine', '– keine'], ...PLATTEN.map(p => [p.id, p.name])], S5.platte && S5.ziel > 0 ? S5.platte : 'keine', w => { if (w === 'keine') { S5.ziel = 0; } else T.absch.einlegen(w); }),
          v.knopf('⬆ Büroklammer anheben', () => T.absch.anheben()),
          v.wahl([['aus', 'Feldlinien aus'], ['an', '〰 Feldlinien zeigen']], S5.linien ? 'an' : 'aus', w => { S5.linien = w === 'an'; }),
          v.titel('Beobachtung'), v.tabelle(['Platte', 'Magnetische Wirkung'], zeilen)]; } };

    // ================= Teil 6: Erde und Kompass =================
    const E = { cx: 470, cy: 392, R: 190 }, KP = { x: 520, y: 390, r: 205 };
    const S6 = { ansicht: 'erde', modell: true, rot: 0, phi: -PI / 2 + .9, om: 0, dreh: 0, zieh: null, mag: null, ziel: null, erdeGesehen: false, abgelenkt: false };
    const MW = 4 * PI / 180, BE = 18e-6;
    const magSI = (x, y) => { if (!S6.mag) return [0, 0]; const Q = pole({ art: 'stab', x: S6.mag.x, y: S6.mag.y, w: S6.mag.w, l: 160, b: 28 }, 3); let bx = 0, by = 0; for (const s of Q) { const dx = (x - s.x) / 2500, dy = (y - s.y) / 2500, r2 = dx * dx + dy * dy + 4e-5, r3 = r2 * Math.sqrt(r2); bx += 1e-7 * 12 * s.q * dx / r3; by += 1e-7 * 12 * s.q * dy / r3; } return [bx, by]; };
    const grossKompass = (c, x, y, r, rot, phi, dk) => {
      schatten(c, 18, 7, 12, .5); c.fillStyle = '#15181c'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); ohne(c);
      c.fillStyle = lg(c, x - r, y - r, x + r, y + r, ['#59626e', '#262b32', '#0d1013']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 2, PI * 1.05, PI * 1.7); c.stroke();
      c.save(); c.translate(x, y); c.rotate(rot);
      c.strokeStyle = '#e9edf1'; for (let gd = 0; gd < 360; gd += 2) { const a = gd * PI / 180 - PI / 2, l1 = gd % 10 === 0 ? r * .09 : gd % 5 === 0 ? r * .06 : r * .035; c.lineWidth = gd % 10 === 0 ? 1.6 : .9; c.beginPath(); c.moveTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.lineTo(Math.cos(a) * (r * .95 - l1), Math.sin(a) * (r * .95 - l1)); c.stroke(); }
      c.font = `600 ${Math.round(r * .065)}px Segoe UI`; c.fillStyle = '#e9edf1'; c.textAlign = 'center'; for (let gd = 30; gd < 360; gd += 30) { if (gd % 90 === 0) continue; c.save(); c.rotate(gd * PI / 180); c.fillText(String(gd), 0, -r * .76); c.restore(); }
      // Kapsel mit Windrose
      c.fillStyle = lg(c, 0, -r * .7, 0, r * .7, ['#f4f1e8', '#e6e1d4']); c.beginPath(); c.arc(0, 0, r * .7, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke();
      for (let k = 0; k < 8; k++) { const a = k * PI / 4 - PI / 2, l1 = k % 2 ? r * .32 : r * .58; c.fillStyle = k % 2 ? 'rgba(90,100,110,.25)' : 'rgba(70,80,90,.35)'; c.beginPath(); c.moveTo(Math.cos(a) * l1, Math.sin(a) * l1); c.lineTo(Math.cos(a + PI / 2) * r * .07, Math.sin(a + PI / 2) * r * .07); c.lineTo(Math.cos(a - PI / 2) * r * .07, Math.sin(a - PI / 2) * r * .07); c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(200,40,40,.85)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-r * .09, -r * .38); c.lineTo(0, -r * .56); c.lineTo(r * .09, -r * .38); c.stroke(); // Nordmarke der Dose
      c.font = `800 ${Math.round(r * .11)}px Segoe UI`; for (const [k, tt] of [[0, 'N'], [1, 'O'], [2, 'S'], [3, 'W']]) { c.save(); c.rotate(k * PI / 2); c.fillStyle = k === 0 ? '#c62828' : '#2b313a'; c.fillText(tt, 0, -r * .6); c.restore(); }
      c.restore(); c.textAlign = 'left';
      nadel(c, x, y, r * .56, phi, r * .06);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(x, y, r * .7, PI * 1.02, PI * 1.62); c.arc(x - r * .12, y - r * .12, r * .5, PI * 1.6, PI * 1.05, true); c.closePath(); c.fill(); };
    T.erde = {
      loop(dt) { if (S6.ansicht === 'erde') { S6.erdeGesehen = true; return; }
        if (S6.ziel != null) { const d = S6.ziel - S6.rot, st = L.clamp(d, -dt * 3, dt * 3); S6.rot += st; S6.om -= st * .12; if (Math.abs(d) < .002) S6.ziel = null; }
        const [mx, my] = magSI(KP.x, KP.y), bx = Math.sin(MW) * BE + mx, by = -Math.cos(MW) * BE + my, th = Math.atan2(by, bx), s = Math.min(5, Math.hypot(bx, by) / BE); S6.th = th;
        for (let i = 0; i < 6; i++) { const hs = dt / 6; S6.om += (14 * s * Math.sin(th - S6.phi) - 1.6 * S6.om) * hs; S6.phi += S6.om * hs; } S6.phi = wd(S6.phi, 0); if (S6.mag && Math.abs(wd(th, -PI / 2 + MW)) > .35) S6.abgelenkt = true; },
      zeichne(c, dk, f) {
        if (S6.ansicht === 'erde') { statisch('erde' + S6.modell, (k, dk2, X) => erdeMalen(k, E.cx, E.cy, E.R, X, S6.modell));
          const w = '#e6edf7', m = '#a9b8cc';
          text(c, 'geografischer Nordpol', E.cx, E.cy - E.R - 56, '700 15px Segoe UI', w, 'center');
          text(c, 'magnetischer Südpol der Erde (S)', E.cx - 120, E.cy - E.R + 4, '600 13px Segoe UI', '#7ee2a0', 'right');
          text(c, 'liegt in der Arktis', E.cx - 120, E.cy - E.R + 22, '13px Segoe UI', m, 'right');
          text(c, 'geografischer Südpol', E.cx, E.cy + E.R + 70, '700 15px Segoe UI', w, 'center');
          text(c, 'magnetischer Nordpol der Erde (N)', E.cx - 120, E.cy + E.R + 2, '600 13px Segoe UI', '#ff8a80', 'right');
          const [gx, gy] = proj(10, 52, E.cx, E.cy, E.R); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(gx + 15, gy); c.lineTo(E.cx + E.R + 20, gy - 40); c.stroke(); text(c, 'Kompass in Deutschland', E.cx + E.R + 24, gy - 44, '600 13px Segoe UI', w);
          const px = 860; let y = 70; c.fillStyle = 'rgba(10,18,34,.78)'; L.rr(c, px - 16, y - 30, 390, 400, 12); c.fill(); c.strokeStyle = 'rgba(160,200,255,.25)'; c.stroke();
          y = umbruch(c, 'Die Erde ist von einem Magnetfeld umgeben – fast so, als steckte ein riesiger Stabmagnet in ihr.', px, y, 356, 21, '600 15px Segoe UI', w) + 6;
          y = umbruch(c, 'Der Nordpol einer Kompassnadel zeigt nach Norden. Ungleichnamige Pole ziehen sich an – also liegt im Norden (in der Arktis) der magnetische Südpol der Erde.', px, y, 356, 20, '14px Segoe UI', w) + 6;
          y = umbruch(c, 'Die magnetischen Pole liegen nicht genau an den geografischen Polen und wandern langsam. Die Abweichung der Kompassrichtung von der geografischen Nordrichtung heißt Missweisung (Deklination). In Niedersachsen beträgt sie zurzeit etwa 4° nach Osten.', px, y, 356, 20, '14px Segoe UI', m) + 6;
          umbruch(c, 'Modell! Im Erdinneren steckt kein Stabmagnet – dort ist es viel heißer als die Curie-Temperatur. Das Feld entsteht durch Strömungen im flüssigen, eisenreichen äußeren Erdkern.', px, y, 356, 20, 'italic 13px Segoe UI', m);
          return; }
        statisch('pult', (k, dk2, X) => { k.fillStyle = holzVerlauf(k, X.x0, X.x1, dk2); k.fillRect(X.x0, X.y0, X.x1 - X.x0, X.y1 - X.y0); const z = zufall(21); k.lineWidth = 1;
          for (let y = X.y0; y < X.y1; y += 2.2) { k.strokeStyle = `rgba(${z() < .5 ? '90,55,22' : '255,235,200'},${.04 + z() * .07})`; k.beginPath(); k.moveTo(X.x0, y); for (let x = X.x0; x <= X.x1; x += 60) k.lineTo(x, y + Math.sin(x * .004 + y * .03) * 2.2); k.stroke(); }
          for (let y = 160; y < X.y1; y += 190) { k.fillStyle = 'rgba(40,22,8,.25)'; k.fillRect(X.x0, y, X.x1 - X.x0, 1.5); }
          k.fillStyle = dk2 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.08)'; k.fillRect(X.x0, X.y0, X.x1 - X.x0, X.y1 - X.y0); });
        // Nordrichtung (geografisch)
        c.save(); c.setLineDash([7, 6]); c.strokeStyle = dk ? 'rgba(255,255,255,.55)' : 'rgba(30,20,10,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(KP.x, KP.y - KP.r - 8); c.lineTo(KP.x, KP.y - KP.r - 70); c.stroke(); c.restore();
        pfeil(c, KP.x, KP.y - KP.r - 20, KP.x, KP.y - KP.r - 78, '#f8fafc', 3, 13); schild(c, 'geografisch Nord', KP.x, KP.y - KP.r - 86, dk, '700 13px Segoe UI');
        grossKompass(c, KP.x, KP.y, KP.r, S6.rot, S6.phi, dk);
        const ruhig = Math.abs(S6.om) < .05, imFeld = Math.hypot(...magSI(KP.x, KP.y)) < BE * .15;
        if (ruhig && imFeld) { c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.beginPath(); c.arc(KP.x, KP.y, KP.r * .98, -PI / 2, S6.phi, S6.phi < -PI / 2); c.stroke(); schild(c, 'Missweisung ≈ 4° Ost', KP.x + 120, KP.y - KP.r - 40, dk, '700 13px Segoe UI'); }
        if (S6.mag) stab(c, S6.mag.x, S6.mag.y, 160, 28, S6.mag.w);
        text(c, S6.mag ? 'Kompass drehen: am Gehäuse ziehen · Magnet verschieben' : 'Kompass drehen: am Gehäuse ziehen', 24, 34, '600 16px Segoe UI', f.text);
        schild(c, 'Gedreht: ' + Math.round(S6.dreh * 180 / PI) + '°', 24, 64, dk, '600 13px Segoe UI', 'left'); },
      down(q) { if (S6.ansicht !== 'kompass') return;
        if (S6.mag && innen({ art: 'stab', x: S6.mag.x, y: S6.mag.y, w: S6.mag.w, l: 160, b: 28 }, q.x, q.y, 14)) { S6.zieh = { art: 'mag', dx: q.x - S6.mag.x, dy: q.y - S6.mag.y }; return; }
        if (Math.hypot(q.x - KP.x, q.y - KP.y) < KP.r) { S6.zieh = { art: 'dreh', a: Math.atan2(q.y - KP.y, q.x - KP.x) }; S6.ziel = null; } },
      move(q) { const z = S6.zieh; if (!z) return;
        if (z.art === 'mag') { S6.mag.x = L.clamp(q.x - z.dx, 90, 1170); S6.mag.y = L.clamp(q.y - z.dy, 60, 730); const d = Math.hypot(S6.mag.x - KP.x, S6.mag.y - KP.y); if (d < KP.r + 30) { const k = (KP.r + 30) / d; S6.mag.x = KP.x + (S6.mag.x - KP.x) * k; S6.mag.y = KP.y + (S6.mag.y - KP.y) * k; } }
        else { const a = Math.atan2(q.y - KP.y, q.x - KP.x), d = wd(a, z.a); z.a = a; S6.rot += d; S6.dreh += Math.abs(d); S6.om -= d * .12; } },
      up() { S6.zieh = null; v.aktualisiere(); },
      regler() { const out = [v.titel('Ansicht'), v.wahl([['erde', '🌍 Erdmagnetfeld'], ['kompass', '🧭 Kompass auf dem Tisch']], S6.ansicht, w => { S6.ansicht = w; zeigeReg(); })];
        if (S6.ansicht === 'erde') out.push(v.wahl([['an', '▮ Modell-Stabmagnet zeigen'], ['aus', 'ohne Modell']], S6.modell ? 'an' : 'aus', w => { S6.modell = w === 'an'; }),
          v.text('Achte auf die Farben: Im Norden der Erde sitzt der magnetische Südpol (grün), im Süden der magnetische Nordpol (rot). Die Feldlinien laufen außen vom magnetischen Nordpol zum magnetischen Südpol.'));
        else out.push(h('div', { class: 'reihe' }, v.knopf('🧭 Kompass einnorden', () => { let z = (S6.th != null ? S6.th : S6.phi) + PI / 2; z = S6.rot + wd(z, S6.rot); S6.ziel = z; }, 'prim'), v.knopf(S6.mag ? '🧲 Magnet weglegen' : '🧲 Magnet auf den Tisch legen', () => { S6.mag = S6.mag ? null : { x: 1060, y: 620, w: 0 }; zeigeReg(); })),
          v.text('Drehe die Kompassdose: Die Nadel dreht sich nicht mit – sie stellt sich immer wieder in Nord-Süd-Richtung ein. „Einnorden“ heißt: Dose drehen, bis das N der Dose unter der roten Nadelspitze liegt.'),
          v.text('Schiebe den Magneten an den Kompass heran: Die Nadel wird abgelenkt. Eisen und Magnete in der Nähe stören den Kompass.'));
        return out; } };

    // ---------- gemeinsame Steuerung ----------
    const seitlich = { stoffe: true, mag: true, absch: true };
    v.zeiger(C.cv, { down: p => { const q = { x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u }; T[S.teil].down(q); },
      move: p => { const q = { x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u }; T[S.teil].move(q); },
      up: p => { T[S.teil].up({ x: (p.x - G.ox) / G.u, y: (p.y - G.oy) / G.u }); } });
    v.loop(dt => { t += dt; const W = C.w, Hh = C.h, dk = L.dunkel(), u = Math.min(W / BW, Hh / HO); G = { u, ox: (W - BW * u) / 2, oy: (Hh - HO * u) / 2 }; SF = u * (devicePixelRatio || 1);
      T[S.teil].loop(dt);
      c.clearRect(0, 0, W, Hh);
      if (seitlich[S.teil]) M.labor(c, W, Hh, (G.oy + TY * u) / Hh, { raum: true });
      c.save(); c.translate(G.ox, G.oy); c.scale(u, u);
      T[S.teil].zeichne(c, dk, F());
      c.restore(); });
    v.regler.append(v.titel('Teil'), v.wahl([['stoffe', '🧲 Stoffe'], ['pole', '⇄ Pole'], ['feld', '〰 Magnetfeld'], ['mag', '🔨 Magnetisieren'], ['absch', '🛡 Abschirmung'], ['erde', '🌍 Erde & Kompass']], S.teil, w => { S.teil = w; zeigeReg(); }), reg,
      h('p', { class: 'hint' }, 'Magnetfelder durch elektrischen Strom: Versuche „Elektromagnet“ und „Induktion & Generator“ im Bereich Elektrizität.'));
    zeigeReg();

    v.schritte([
      { text: '<b>Magnetische Stoffe:</b> Halte den Magneten an mindestens <b>8 Gegenstände</b>. Probiere einen Pol und auch die Mitte des Magneten.', pruef: () => S1.getestet.size >= 8, tipp: 'Ziehe den Magneten ganz nah an die Gegenstände heran – bei den Euromünzen bis fast zur Berührung.' },
      { text: '<b>Ergebnistabelle:</b> Trage für alle Gegenstände ein, ob sie angezogen werden. Welche Stoffe sind es?', pruef: () => GEG.every(g => S1.antw[g.id] === g.soll), tipp: 'Ein ✗ zeigt eine falsche Antwort. Teste den Gegenstand noch einmal genau.' },
      { text: '<b>Pole:</b> Teil „Pole“. Schiebe Magnet B an Magnet A – einmal so, dass sie sich <b>anziehen</b>, und einmal so, dass sie sich <b>abstoßen</b>.', pruef: () => S2.log.has('anz') && S2.log.has('abst'), tipp: 'Mit dem runden Griff ⟳ oder „B umdrehen“ drehst du Magnet B.' },
      { text: '<b>Kraft und Abstand:</b> Stelle „am Kraftsensor“ ein und speichere mindestens <b>4 Messwerte</b> bei verschiedenen Abständen.', pruef: () => new Set(S2.mess.map(m => Math.round(m.d * 2))).size >= 4, tipp: 'Zum Beispiel bei 0,5 cm, 1 cm, 2 cm und 4 cm Abstand.' },
      { text: '<b>Magnetfeld:</b> Teil „Magnetfeld“. Streue Eisenfeilspäne und klopfe mindestens zweimal auf das Papier. Wo liegen die Späne am dichtesten?', pruef: () => S3.klopf >= 2, tipp: 'Auf das Papier tippen = klopfen.' },
      { text: '<b>Kompassnadeln:</b> Setze mindestens 5 Kompassnadeln und sieh dir auch die Anordnungen <b>N … S</b> und <b>N … N</b> an.', pruef: () => S3.kompasse.length >= 5 && S3.gesehen.has('gleich') && S3.gesehen.has('ungleich') },
      { text: '<b>Magnetisieren:</b> Teil „Magnetisieren“. Bestreiche den Nagel mindestens <b>5-mal in dieselbe Richtung</b>. Hebe dann die Büroklammern mit dem Laborboy an den Nagel – oder halte den gelösten Nagel an die Klammern.', pruef: () => S4.gleich >= 5 && S4.testMax >= 1, tipp: 'Magnet auf dem Nagel entlangziehen, dann anheben und oben zurückführen.' },
      { text: '<b>Entmagnetisieren und Teilen:</b> Erhitze den Nagel über die Curie-Temperatur <b>oder</b> schlage mit dem Hammer darauf. Teile außerdem einen magnetisierten Nagel. Was hat jedes Stück?', pruef: () => (S4.curie || S4.gehaemmert) && S4.geteilt >= 1 },
      { text: '<b>Abschirmung:</b> Teil „Abschirmung“. Teste alle fünf Platten. Welche hält die magnetische Wirkung ab?', pruef: () => PLATTEN.every(p => S5.erg[p.id]), tipp: 'Nach dem Eisenblech die Klammer antippen, um sie wieder anzuheben.' },
      { text: '<b>Erde und Kompass:</b> Sieh dir das Erdmagnetfeld an. Drehe dann den Kompass mindestens einmal ganz herum und norde ihn ein.', pruef: () => S6.erdeGesehen && S6.dreh > 2 * PI - .2 }]);
    v.live = true;
    v.auswertung(() => {
      const verweis = v.merke('Weiter:', 'Auch elektrischer Strom erzeugt ein Magnetfeld – siehe die Versuche „Elektromagnet“ und „Induktion & Generator“ (Bereich Elektrizität).');
      if (S.teil === 'stoffe') return [v.tabelle(['Gegenstand', 'Stoff', 'Deine Antwort', 'Richtig', 'Erklärung'], GEG.map(g => [g.name, g.stoff, S1.antw[g.id] || '–', g.soll, S1.antw[g.id] ? g.erkl : '(erst selbst eintragen)'])),
        v.merke('Merke:', 'Magnete ziehen Gegenstände aus Eisen, Nickel und Cobalt an – und aus Legierungen, die diese Stoffe enthalten, z. B. Stahl. Solche Stoffe heißen ferromagnetisch. Andere Metalle wie Aluminium, Kupfer oder Messing und Nichtmetalle wie Holz, Kunststoff und Glas werden nicht angezogen.'),
        v.merke('Gut zu wissen:', 'Nicht jedes Metall ist magnetisch! 1-, 2- und 5-Cent-Münzen haben einen Stahlkern, 10-, 20- und 50-Cent-Münzen nicht. In 1- und 2-Euro-Münzen steckt nur eine dünne Nickelschicht – sie werden schwach angezogen. An den Polen ist die Anziehung am stärksten, in der Mitte des Stabmagneten fast null.')];
      if (S.teil === 'pole') return [S2.mess.length ? v.tabelle(['Nr.', 'Magnet B', 'Abstand in cm', 'Kraft in N', 'Wirkung'], S2.mess.slice().sort((a, b) => a.d - b.d).map((m, i) => [i + 1, m.B, zahl(m.d, 1), zahl(m.F), m.art])) : v.text('Noch keine Messwerte: Stelle den Wagen „am Kraftsensor“ ein und speichere Messwerte.'),
        v.merke('Merke:', 'Jeder Magnet hat einen Nordpol und einen Südpol. Gleichnamige Pole stoßen sich ab, ungleichnamige Pole ziehen sich an. Die Kräfte wirken auf beide Magnete gleich stark, aber in entgegengesetzte Richtungen.'),
        v.merke('Abstand:', 'Die Kraft zwischen Magneten nimmt mit wachsendem Abstand stark ab: Bei doppeltem Abstand ist sie viel kleiner als die Hälfte. Beim Hufeisenmagneten liegen Nord- und Südpol dicht nebeneinander.'), verweis];
      if (S.teil === 'feld') return [v.merke('Merke:', 'Der Raum um einen Magneten, in dem magnetische Kräfte wirken, heißt Magnetfeld. Feldlinien beschreiben es: Sie verlaufen außerhalb des Magneten vom Nordpol zum Südpol, schneiden sich nie und liegen dort dicht, wo das Feld stark ist – an den Polen.'),
        v.merke('Kompass:', 'Eine Kompassnadel ist selbst ein kleiner Magnet. Sie stellt sich längs der Feldlinien ein; ihr Nordpol zeigt in Richtung der Feldlinien.'),
        v.merke('Anordnungen:', 'Hufeisenmagnet: Zwischen den Schenkeln verlaufen die Feldlinien fast parallel. Ungleichnamige Pole gegenüber: Die Feldlinien verbinden die Magnete. Gleichnamige Pole gegenüber: Die Feldlinien weichen sich aus; dazwischen liegt eine Stelle ohne Magnetfeld.'),
        v.merke('Gut zu wissen:', 'Im Inneren des Magneten laufen die Feldlinien vom Südpol zum Nordpol weiter – Feldlinien sind geschlossen.'), verweis];
      if (S.teil === 'mag') return [v.tabelle(['Beobachtung', 'Wert'], [['Striche insgesamt', S4.striche], ['zuletzt in gleicher Richtung', S4.gleich], ['Ordnung der Elementarmagnete', [...S4.stuecke].sort((a, b) => a.a - b.a).map(p => Math.round(Math.abs(p.m) * 100) + ' %').join(' · ')], ['Büroklammern am Nagel', haengend()], ['meiste Büroklammern auf einmal', S4.testMax], ['Nagel geteilt in', S4.stuecke.length + ' Stück']]),
        v.merke('Merke (Modell):', 'Man stellt sich vor, dass Eisen aus vielen winzigen Elementarmagneten besteht. Im unmagnetisierten Eisen liegen sie ungeordnet, ihre Wirkungen heben sich auf. Beim Bestreichen mit einem Magneten in eine Richtung richten sie sich aus – das Eisen wird selbst zum Magneten.'),
        v.merke('Entmagnetisieren:', 'Starke Erschütterungen (Hammerschläge) oder starkes Erhitzen bringen die Elementarmagnete wieder in Unordnung. Bei Eisen geht die Ordnung oberhalb von etwa 768 °C (Curie-Temperatur) vollständig verloren.'),
        v.merke('Teilen:', 'Teilt man einen Magneten, entsteht kein einzelner Nord- oder Südpol: Jedes Stück ist wieder ein vollständiger Magnet mit Nord- und Südpol.'),
        v.merke('Gut zu wissen:', 'Weicheisen verliert seinen Magnetismus schnell wieder, harter Stahl (z. B. Stricknadel, Schraubendreher) bleibt lange magnetisch – daraus macht man Dauermagnete.')];
      if (S.teil === 'absch') return [v.tabelle(['Platte', 'Stoff ferromagnetisch?', 'Beobachtung'], PLATTEN.map(p => [p.name, p.eisen ? 'ja' : 'nein', S5.erg[p.id] || '–'])),
        v.merke('Merke:', 'Magnetische Kräfte wirken durch Papier, Holz, Glas und Kunststoff hindurch – auch durch Metalle wie Aluminium, die nicht ferromagnetisch sind. Nur ein Blech aus einem ferromagnetischen Stoff (Eisen, Stahl) schirmt ab: Die Feldlinien verlaufen bevorzugt im Eisenblech und erreichen die Büroklammer kaum noch.')];
      return [v.merke('Merke:', 'Die Erde hat ein Magnetfeld. Eine Kompassnadel ist ein drehbar gelagerter Magnet und stellt sich in Nord-Süd-Richtung ein. Ihr Nordpol zeigt nach Norden, weil dort – in der Arktis, nahe beim geografischen Nordpol – der magnetische Südpol der Erde liegt.'),
        v.merke('Missweisung:', 'Magnetische und geografische Nordrichtung weichen etwas voneinander ab (Missweisung oder Deklination). In Niedersachsen zeigt die Nadel zurzeit etwa 4° östlich von geografisch Nord. Die magnetischen Pole wandern langsam.'),
        v.merke('Gut zu wissen:', 'Der Stabmagnet im Erdinneren ist nur ein Modell. Das Erdmagnetfeld entsteht durch Strömungen im flüssigen, eisenreichen äußeren Erdkern. Es schützt die Erde vor einem Teil der Teilchenstrahlung der Sonne (Polarlichter).'), verweis]; });
    v.intern = { S, S1, S2, S3, S4, S5, S6, T, zeigeReg, streuen, klopfen, setzeKonf, setze: o => { Object.assign(S, o); zeigeReg(); } };
  }
});
})();
