// Digitales Labor – Technik 2: Getriebe (Zahnrad, Riemen, Kette) und Pneumatik (Wegeventile, Zylinder, Drosseln)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const frac = q => q - Math.floor(q);

// ---------- Zeichenhilfen ----------
const metall = (c, x, y, r, hell = '#e5e7eb', dunkel = '#6b7280') => { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, hell); g.addColorStop(.5, dunkel); g.addColorStop(1, hell); return g; };
const leinwand = (w, hh, mal) => { const d = devicePixelRatio || 1, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * d)); cv.height = Math.max(1, Math.ceil(hh * d)); const k = cv.getContext('2d'); k.scale(d, d); mal(k); return cv; };
const verschoben = (P, x, y, rot) => { const Q = new Path2D(); Q.addPath(P, new DOMMatrix().translateSelf(x, y).rotateSelf(rot * 180 / Math.PI)); return Q; }; /* Pfad in Bildschirmlage: Verläufe bleiben so fest im Raum (Licht von links oben) */
// Werkstoffe: Licht, Grundton, Schatten, Seitenfläche
const STOFF = { messing: ['#fff3c4', '#d6a935', '#7a5a12', '#5a410b'], stahl: ['#ffffff', '#b9c2cc', '#5b6672', '#3b444f'], bruen: ['#a3acb6', '#4d5562', '#1f252d', '#12161b'], guss: ['#c3cbd4', '#7f8a97', '#454e59', '#2d343d'] };
// Gedrehte Stirnfläche: Grundverlauf plus feststehende Glanzkeile (Drehriefen spiegeln das Licht in zwei Sektoren)
function stirn(c, Q, x, y, R, f) { const g = c.createRadialGradient(x - R * .45, y - R * .5, R * .05, x, y, R * 1.05); g.addColorStop(0, f[0]); g.addColorStop(.5, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.fill(Q);
  const k = c.createConicGradient(-Math.PI / 4, x, y); k.addColorStop(0, 'rgba(255,255,255,.32)'); k.addColorStop(.09, 'rgba(255,255,255,0)'); k.addColorStop(.41, 'rgba(255,255,255,0)'); k.addColorStop(.5, 'rgba(255,255,255,.22)'); k.addColorStop(.59, 'rgba(0,0,0,0)'); k.addColorStop(.75, 'rgba(0,0,0,.12)'); k.addColorStop(.91, 'rgba(255,255,255,0)'); k.addColorStop(1, 'rgba(255,255,255,.32)'); c.fillStyle = k; c.fill(Q); }
// Evolventen-Stirnrad (Eingriffswinkel 20°): Teilkreisradius r, Zähnezahl zz; Zahnmitte bei Winkel 0 + k·2π/zz. Pfad wird je Größe einmal berechnet.
const evol = a => Math.tan(a) - a, PFADE = new Map();
function zahnPfad(r, zz) { const key = 'z' + r.toFixed(2) + '/' + zz; if (PFADE.has(key)) return PFADE.get(key);
  const m = 2 * r / zz, ra = r + m, rf = r - 1.25 * m, a20 = 20 * Math.PI / 180, rb = r * Math.cos(a20), pt = 2 * Math.PI / zz, psi0 = Math.PI / (2 * zz) + evol(a20), rs = Math.max(rf, rb);
  const halb = q => Math.max(pt * .055, q <= rb ? psi0 : psi0 - evol(Math.acos(rb / q))), P = new Path2D(), pk = (q, a) => [Math.cos(a) * q, Math.sin(a) * q], N = 6;
  for (let k = 0; k < zz; k++) { const c0 = k * pt; let p = pk(rf, c0 - halb(rs)); k ? P.lineTo(...p) : P.moveTo(...p);
    for (let i = 0; i <= N; i++) { const q = rs + (ra - rs) * i / N; P.lineTo(...pk(q, c0 - halb(q))); }
    P.arc(0, 0, ra, c0 - halb(ra), c0 + halb(ra));
    for (let i = N; i >= 0; i--) { const q = rs + (ra - rs) * i / N; P.lineTo(...pk(q, c0 + halb(q))); }
    p = pk(rf, c0 + halb(rs)); P.lineTo(...p); P.arc(0, 0, rf, c0 + halb(rs), c0 + pt - halb(rs)); }
  P.closePath(); PFADE.set(key, P); return P; }
// Kettenrad: Zahnlücken sind Rollensitze (Kreisbögen), Zahnköpfe schmal und angefast
function kettenPfad(r, zz) { const key = 'k' + r.toFixed(2) + '/' + zz; if (PFADE.has(key)) return PFADE.get(key);
  const pt = 2 * Math.PI / zz, teil = 2 * r * Math.sin(pt / 2), rr = teil * .31, ra = r + teil * .34, P = new Path2D();
  for (let k = 0; k < zz; k++) { const c0 = k * pt, g = c0 + pt / 2, gx = Math.cos(g) * r, gy = Math.sin(g) * r, th = pt * .1;
    const a = [Math.cos(c0 - th) * ra, Math.sin(c0 - th) * ra]; k ? P.lineTo(...a) : P.moveTo(...a); P.arc(0, 0, ra, c0 - th, c0 + th);
    P.lineTo(gx + Math.cos(g - Math.PI / 2) * rr, gy + Math.sin(g - Math.PI / 2) * rr); P.arc(gx, gy, rr, g - Math.PI / 2, g + Math.PI / 2, true); }
  P.closePath(); PFADE.set(key, P); return P; }
// Stirnrad bzw. Kettenrad zeichnen. stufe 'schatten' (Schlagschatten auf die Grundplatte) oder 'rad'. art: Werkstoff aus STOFF.
// Radkörper: Zahnkranz, zurückgesetzter Steg mit Erleichterungsbohrungen (große Räder), erhabene Nabe, Welle mit Passfeder, rote Zählmarke.
function zahnrad(c, x, y, r, zz, rot, art = 'stahl', stufe = 'rad', kette = false) {
  const f = STOFF[art] || STOFF.stahl, m = kette ? 2 * r * Math.sin(Math.PI / zz) * .5 : 2 * r / zz, P = kette ? kettenPfad(r, zz) : zahnPfad(r, zz), ra = r + m, d = Math.max(2, Math.min(5, m * .5));
  if (stufe === 'schatten') { c.fillStyle = 'rgba(0,0,0,.26)'; c.fill(verschoben(P, x + d * 1.8, y + d * 3.2, rot)); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(verschoben(P, x + d * 2.6, y + d * 4.6, rot)); return; }
  c.fillStyle = f[3]; c.fill(verschoben(P, x + d * .5, y + d, rot)); /* sichtbare Zahnbreite (Seitenflächen der Zähne) */
  const Q = verschoben(P, x, y, rot); stirn(c, Q, x, y, ra, f); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.stroke(Q);
  const rf = r - (kette ? m * .9 : 1.25 * m), ri = rf - Math.max(3, m * 1.1), rh = Math.max(9, r * .27), rs = Math.max(4, rh * .42);
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, rf - m * .25, Math.PI * 1.05, Math.PI * 1.75); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x, y, rf - m * .25, Math.PI * .05, Math.PI * .75); c.stroke(); /* Fase am Zahnfuß */
  if (ri - rh > Math.max(10, m * 2)) { /* zurückgesetzter Steg zwischen Zahnkranz und Nabe */
    const sg = c.createRadialGradient(x - ri * .3, y - ri * .35, rh, x, y, ri); sg.addColorStop(0, f[1]); sg.addColorStop(1, f[2]); c.fillStyle = sg; c.beginPath(); c.arc(x, y, ri, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill();
    c.lineWidth = Math.max(1.5, m * .35); c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, ri - c.lineWidth / 2, Math.PI * 1.0, Math.PI * 1.8); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x, y, ri - c.lineWidth / 2, Math.PI * .05, Math.PI * .8); c.stroke(); /* Kante des Zahnkranzes: oben im Schatten, unten im Licht */
    if (r > 45 && zz >= 20) { const n = r > 110 ? 6 : 5, rl = (ri + rh) / 2, hr = Math.min((ri - rh) * .32, rl * Math.sin(Math.PI / n) * .62);
      for (let k = 0; k < n; k++) { const a = rot + (k + .5) * 2 * Math.PI / n, hx = x + Math.cos(a) * rl, hy = y + Math.sin(a) * rl, lg = c.createLinearGradient(hx - hr, hy - hr, hx + hr, hy + hr); lg.addColorStop(0, 'rgba(8,12,18,.95)'); lg.addColorStop(1, 'rgba(40,50,62,.85)'); c.fillStyle = lg; c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(hx, hy, hr - .6, Math.PI * .1, Math.PI * .85); c.stroke(); } } } /* Erleichterungsbohrungen */
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x + 1.5, y + 2.5, rh, 0, 7); c.fill(); /* Nabe steht vor */
  const nb = new Path2D(); nb.arc(x, y, rh, 0, 7); stirn(c, nb, x, y, rh, f); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke(nb); c.strokeStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(x, y, rh - 1.5, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  const wg = c.createRadialGradient(x - rs * .4, y - rs * .4, 1, x, y, rs); wg.addColorStop(0, '#f8fafc'); wg.addColorStop(1, '#6b7684'); c.fillStyle = wg; c.beginPath(); c.arc(x, y, rs, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke(); /* Welle */
  c.save(); c.translate(x, y); c.rotate(rot - Math.PI / 2); c.fillStyle = '#1f252d'; c.fillRect(-rs * .3, rs * .55, rs * .6, rs * .85); c.fillStyle = '#d6dde5'; c.fillRect(-rs * .26, rs * .6, rs * .52, rs * .68); c.restore(); /* Nut mit Passfeder */
  c.fillStyle = '#2b333d'; c.beginPath(); c.arc(x, y, Math.max(1.5, rs * .18), 0, 7); c.fill(); /* Zentrierbohrung */
  const mr = Math.max(3.5, Math.min(7, m * .5)), mx = x + Math.cos(rot) * (ri > rh + 10 ? (ri + rf) / 2 : r * .7), my = y + Math.sin(rot) * (ri > rh + 10 ? (ri + rf) / 2 : r * .7); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(mx - mr * .3, my - mr * .3, mr * .35, 0, 7); c.fill(); } /* Zählmarke (Lack) */
// Keilriemenscheibe: Bord (gedreht, blank), Rille, gegossener Steg mit fünf Speichen, Nabe mit Passfeder. stufe wie bei zahnrad.
function scheibe(c, x, y, r, rot, stufe = 'rad') { const rb = r + 3;
  if (stufe === 'schatten') { c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.arc(x + 4, y + 7, rb, 0, 7); c.fill(); return; }
  c.fillStyle = '#2d343d'; c.beginPath(); c.arc(x + 1.5, y + 3, rb, 0, 7); c.fill();
  const bord = new Path2D(); bord.arc(x, y, rb, 0, 7); stirn(c, bord, x, y, rb, STOFF.stahl); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.stroke(bord);
  c.strokeStyle = 'rgba(15,20,28,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 3, 0, 7); c.stroke(); /* Rillengrund */
  const ri = r - 6, steg = new Path2D(); steg.arc(x, y, ri, 0, 7); const gg = c.createRadialGradient(x - ri * .4, y - ri * .4, 2, x, y, ri); gg.addColorStop(0, '#8d98a5'); gg.addColorStop(1, '#3f4853'); c.fillStyle = gg; c.fill(steg);
  const zr = (() => { let q = 17; return () => (q = (q * 1103515245 + 12345) % 2147483648) / 2147483648; })(); c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 70; i++) { const a = zr() * 7, q = zr() * ri; c.fillRect(x + Math.cos(a) * q, y + Math.sin(a) * q, 1.2, 1.2); } /* matte Gusshaut */
  if (ri > 22) for (let k = 0; k < 5; k++) { const a = rot + k * 2 * Math.PI / 5 + Math.PI / 5, r0 = Math.max(r * .36, 10), r1 = ri - Math.max(3, r * .1); /* Aussparung zwischen zwei Speichen */
    c.beginPath(); c.arc(x, y, r1, a - .5, a + .5); c.arc(x, y, r0, a + .38, a - .38, true); c.closePath(); c.fillStyle = 'rgba(8,12,18,.92)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.stroke(); }
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, ri, 0, 7); c.stroke();
  const rh = Math.max(8, r * .3), nb = new Path2D(); nb.arc(x, y, rh, 0, 7); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 1.5, y + 2.5, rh, 0, 7); c.fill(); stirn(c, nb, x, y, rh, STOFF.stahl); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(nb);
  const rs = Math.max(4, rh * .45), wg = c.createRadialGradient(x - rs * .4, y - rs * .4, 1, x, y, rs); wg.addColorStop(0, '#f8fafc'); wg.addColorStop(1, '#6b7684'); c.fillStyle = wg; c.beginPath(); c.arc(x, y, rs, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
  c.save(); c.translate(x, y); c.rotate(rot - Math.PI / 2); c.fillStyle = '#1f252d'; c.fillRect(-rs * .3, rs * .55, rs * .6, rs * .85); c.fillStyle = '#d6dde5'; c.fillRect(-rs * .26, rs * .6, rs * .52, rs * .68); c.restore();
  const mx = x + Math.cos(rot) * (r - 0), my = y + Math.sin(rot) * r; c.fillStyle = '#dc2626'; c.beginPath(); c.arc(mx, my, 3.6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(mx - 1, my - 1, 1.2, 0, 7); c.fill(); }
// Umschlingungsweg (offen oder gekreuzt) als Polylinie: Punkte mit Bogenlänge
function umschlingung(c1, r1, c2, r2, gekreuzt) { const D = c2.x - c1.x, pts = [], bogen = (cx, cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  if (!gekreuzt) { const a = (r1 - r2) / D, b = Math.sqrt(Math.max(0, 1 - a * a)), oben = Math.atan2(-b, a), unten = Math.atan2(b, a); bogen(c2.x, c2.y, r2, oben, unten, 40); bogen(c1.x, c1.y, r1, unten, oben + 2 * Math.PI, 60); }
  else { const a = (r1 + r2) / D, b = Math.sqrt(Math.max(0, 1 - a * a)); bogen(c2.x, c2.y, r2, Math.atan2(b, -a), Math.atan2(-b, -a) - (Math.atan2(-b, -a) > Math.atan2(b, -a) ? 2 * Math.PI : 0), 60); bogen(c1.x, c1.y, r1, Math.atan2(b, a), Math.atan2(-b, a) + 2 * Math.PI, 60); }
  pts.push(pts[0]); const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const bei = q => { const L0 = s[s.length - 1]; q = ((q % L0) + L0) % L0; let i = 1; while (s[i] < q) i++; const t = (q - s[i - 1]) / (s[i] - s[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; };
  const w = (p, cc) => Math.atan2(p[1] - cc.y, p[0] - cc.x); /* Startwinkel und Weglänge am Anfang beider Umschlingungsbögen (für das Einrasten der Kettenrollen in die Zahnlücken) */
  return { pts, laenge: s[s.length - 1], bei, bogen2: { a0: w(pts[0], c2), s0: 0 }, bogen1: { a0: w(pts[gekreuzt ? 61 : 41], c1), s0: s[gekreuzt ? 61 : 41] } }; }

// =====================================================================
// Getriebe: Übersetzung i = z2/z1 (bzw. d2/d1), n2 = n1/i, M2 = M1·i (ohne Verluste)
// =====================================================================
L.versuch({ id: 'getriebe', fach: 'technik', bereich: 'Getriebe & Mechanik', icon: '⚙️', titel: 'Getriebe: Zahnrad, Riemen, Kette', jg: '6–10',
  kurz: 'Zahnradgetriebe (mit Zwischenrad), Riementrieb (offen/gekreuzt) und Kettentrieb am Fahrrad: Zähne zählen, Umdrehungen zählen, Übersetzung, Drehzahl und Drehrichtung bestimmen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let M1 = 2, art = "zahn", z1 = 12, z2 = 36, zwischen = false, gekreuzt = false, n1 = 20, th = 0, zeit = 0, motor = true, kurbel = null, zaehl = 0, zaehlAn = false, gezaehlt = false, ZZ = 18, platte = null;
    const iVon = () => z2 / z1, sinn = () => art === 'zahn' ? (zwischen ? 1 : -1) : art === 'riemen' && gekreuzt ? -1 : 1;
    const lage = () => { const W = C.w, Hh = C.h, cy = Hh * (art === 'kette' ? .5 : .52);
      if (art === 'zahn') { const zs = z1 + z2 + (zwischen ? 2 * ZZ : 0), m = Math.min((W * .78) / (zs + 4), (Hh * .62) / (Math.max(z1, z2) + 3)), r1 = m * z1 / 2, r2 = m * z2 / 2, rz = m * ZZ / 2, breite = r1 + r2 + (zwischen ? 2 * rz : 0), x1 = W / 2 - breite / 2;
        return { m, r1, r2, rz, c1: { x: x1, y: cy }, cz: { x: x1 + r1 + rz, y: cy }, c2: { x: x1 + breite, y: cy } }; }
      const k = art === 'kette' ? Math.min(W * .42 / (z1 + z2 + 40), Hh * .4 / Math.max(z1, z2)) : Math.min(W * .9 / (z1 + z2 + 40), Hh * .62 / Math.max(z1, z2)), r1 = k * z1 / 2, r2 = k * z2 / 2, D = r1 + r2 + W * (art === 'kette' ? .28 : .2), x1 = W / 2 - D / 2 + (r1 - r2) * .3;
      if (art === 'kette') { const x2 = Math.max(W / 2 - D / 2 + W * .03, Math.min(Hh * .34, r2 * 4.2) + 30); return { r1, r2, c1: { x: x2 + D, y: cy }, c2: { x: x2, y: cy } }; } /* Antriebsseite: Hinterrad links, Kettenblatt rechts */
      return { r1, r2, c1: { x: x1, y: cy }, c2: { x: x1 + D, y: cy } }; };
    v.zeiger(C.cv, { down: p => { const G = lage(); if (Math.hypot(p.x - G.c1.x, p.y - G.c1.y) < G.r1 + 20) kurbel = Math.atan2(p.y - G.c1.y, p.x - G.c1.x); },
      move: p => { if (kurbel == null) return; const G = lage(), a = Math.atan2(p.y - G.c1.y, p.x - G.c1.x); let d = a - kurbel; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; th += d; if (zaehlAn) zaehl += d; kurbel = a; },
      up: () => { kurbel = null; } });
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, G = lage(); c.clearRect(0, 0, W, Hh);
      if (motor && kurbel == null) { const d = n1 * 2 * Math.PI / 60 * dt; th += d; if (zaehlAn) zaehl += d; }
      // Aufbauplatte (Lochblech) als gemeinsamer Bühnentyp T2; beim Fahrrad (Ausschnitt) Schemafläche
      if (art !== 'kette') M.platte(c, W, Hh, 'loch', { weite: 26 }); else M.schemaFlaeche(c, W, Hh, { ton: 'tec' });
      const i = iVon(), th2 = art === 'zahn' ? null : th * (G.r1 / G.r2) * sinn();
      if (art === 'zahn') { const pz = 2 * Math.PI / ZZ, p2 = 2 * Math.PI / z2;
        let thz = 0, t2; if (zwischen) { const z0 = Math.PI - pz / 2; thz = -th * z1 / ZZ + z0; const phi = frac(-z0 / pz); t2 = -(thz - z0) * ZZ / z2 + Math.PI - p2 * (phi + .5); }
        else t2 = -th * z1 / z2 + Math.PI - p2 / 2;
        const raeder = [[G.c1.x, G.c1.y, G.r1, z1, th, 'messing']]; if (zwischen) raeder.push([G.cz.x, G.cz.y, G.rz, ZZ, thz, 'bruen']); raeder.push([G.c2.x, G.c2.y, G.r2, z2, t2, 'stahl']); /* Antrieb Messing, Zwischenrad brüniert, Abtrieb Stahl */
        raeder.forEach(q => zahnrad(c, ...q, 'schatten')); raeder.forEach(q => zahnrad(c, ...q, 'rad')); }
      else if (art === 'riemen') { const U = umschlingung(G.c1, G.r1 + 4, G.c2, G.r2 + 4, gekreuzt), lauf = th * (G.r1 + 4), pf = new Path2D(); U.pts.forEach((q, k) => k ? pf.lineTo(...q) : pf.moveTo(...q));
        scheibe(c, G.c1.x, G.c1.y, G.r1, th, 'schatten'); scheibe(c, G.c2.x, G.c2.y, G.r2, th2, 'schatten');
        // Keilriemen (sitzt in der Rille hinter dem vorderen Bord): Gummi, Gewebedecke, Zugstränge, mitlaufender Aufdruck
        c.lineJoin = 'round'; c.save(); c.translate(3, 7); c.strokeStyle = 'rgba(0,0,0,.24)'; c.lineWidth = 11; c.stroke(pf); c.restore();
        c.strokeStyle = '#0b0d10'; c.lineWidth = 11; c.stroke(pf); c.strokeStyle = '#2a2f37'; c.lineWidth = 8; c.stroke(pf); c.strokeStyle = '#1a1e24'; c.lineWidth = 3; c.stroke(pf);
        c.strokeStyle = 'rgba(170,180,192,.5)'; c.lineWidth = 1.2; c.setLineDash([1.4, 2.2]); c.lineDashOffset = -lauf; c.stroke(pf);
        c.strokeStyle = 'rgba(235,238,242,.55)'; c.lineWidth = 1.6; c.setLineDash([3, 2, 6, 2, 2, 2, 4, 90]); c.stroke(pf); c.setLineDash([]); c.lineDashOffset = 0;
        scheibe(c, G.c1.x, G.c1.y, G.r1, th); scheibe(c, G.c2.x, G.c2.y, G.r2, th2); }
      else { // Fahrrad von der Antriebsseite: Hinterrad mit Ritzel links, Tretlager mit Kettenblatt rechts (beim Treten im Uhrzeigersinn fährt das Rad nach rechts)
        const rr = Math.min(Hh * .34, G.r2 * 4.2), wx = G.c2.x, wy = G.c2.y, bx = G.c1.x, by = G.c1.y, ax0 = W * .02, ay0 = Hh * .17, aw = W * .96, ah = Hh * .7;
        /* Klar begrenzter Ausschnitt (Antrieb vergrößert): Rahmenrohre laufen über den Rand hinaus und werden dort abgeschnitten; Sattel, Lenker und Vorderrad liegen außerhalb */
        c.save(); c.fillStyle = L.dunkel() ? 'rgba(148,163,184,.06)' : 'rgba(255,255,255,.35)'; L.rr(c, ax0, ay0, aw, ah, 16); c.fill(); c.beginPath(); L.rr(c, ax0, ay0, aw, ah, 16); c.clip();
        c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 8; c.beginPath(); c.ellipse(wx, wy + rr + 6, rr * .9, 5, 0, 0, 7); c.stroke(); c.lineCap = 'butt';
        c.strokeStyle = '#121418'; c.lineWidth = rr * .11; c.beginPath(); c.arc(wx, wy, rr, 0, 7); c.stroke(); /* Reifen */
        c.strokeStyle = '#2c3038'; c.lineWidth = rr * .03; c.beginPath(); c.arc(wx, wy, rr - rr * .035, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1.5; c.beginPath(); c.arc(wx, wy, rr + rr * .03, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
        c.strokeStyle = '#05060a'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 90; k++) { const a = th2 + k * 2 * Math.PI / 90; c.moveTo(wx + Math.cos(a) * (rr + rr * .035), wy + Math.sin(a) * (rr + rr * .035)); c.lineTo(wx + Math.cos(a) * (rr + rr * .055), wy + Math.sin(a) * (rr + rr * .055)); } c.stroke(); /* Profil */
        c.strokeStyle = '#c9d0d8'; c.lineWidth = rr * .045; c.beginPath(); c.arc(wx, wy, rr * .9, 0, 7); c.stroke(); c.strokeStyle = '#7d8793'; c.lineWidth = 1.4; c.beginPath(); c.arc(wx, wy, rr * .875, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(wx, wy, rr * .91, Math.PI * 1.1, Math.PI * 1.5); c.stroke(); /* Felge */
        c.strokeStyle = 'rgba(214,220,227,.9)'; c.lineWidth = 1.1; c.beginPath(); for (let k = 0; k < 32; k++) { const a = th2 + k * Math.PI / 16, o = k % 2 ? .35 : -.35; c.moveTo(wx + Math.cos(a + o) * rr * .075, wy + Math.sin(a + o) * rr * .075); c.lineTo(wx + Math.cos(a) * rr * .87, wy + Math.sin(a) * rr * .87); } c.stroke(); /* tangential eingespeicht */
        { const ng = c.createRadialGradient(wx - 3, wy - 3, 1, wx, wy, rr * .09); ng.addColorStop(0, '#f1f5f9'); ng.addColorStop(1, '#6b7684'); c.fillStyle = ng; c.beginPath(); c.arc(wx, wy, rr * .085, 0, 7); c.fill(); }
        // Rahmen (lackiertes Stahlrohr): Kettenstrebe, Sitzstrebe, Sitzrohr, Unterrohr
        const sr = [bx - Math.cos(73 * Math.PI / 180) * (by + Hh * .05) / Math.sin(73 * Math.PI / 180), -Hh * .05], ss = [bx + (sr[0] - bx) * .72, by + (sr[1] - by) * .72], ur = [bx + (W - bx) * 1.4, by - (W - bx) * 1.4 * 1.05];
        const rohr = (a, b, d) => { c.lineCap = 'round'; c.strokeStyle = '#5b0f22'; c.lineWidth = d + 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.strokeStyle = '#9f1239'; c.lineWidth = d; c.stroke(); c.save(); c.translate(-d * .15, -d * .2); c.strokeStyle = 'rgba(255,190,200,.45)'; c.lineWidth = d * .25; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.restore(); c.lineCap = 'butt'; };
        rohr([bx, by], ur, 20); rohr([bx, by], sr, 17); rohr([wx, wy], ss, 10); rohr([wx, wy], [bx, by], 12);
        c.fillStyle = '#7f1d1d'; c.beginPath(); c.arc(wx, wy, 12, 0, 7); c.fill(); c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(wx, wy, 5, 0, 7); c.fill(); /* Ausfallende mit Achsmutter */
        c.fillStyle = '#7f1d1d'; c.beginPath(); c.arc(bx, by, 16, 0, 7); c.fill(); /* Tretlagergehäuse */
        // Kette: Rollen sitzen in den Zahnlücken – Phase aus der Lage der Umschlingungsbögen
        const U = umschlingung(G.c2, G.r2, G.c1, G.r1, false), p1 = 2 * Math.PI / z1, p2 = 2 * Math.PI / z2, n = Math.max(8, Math.round(U.laenge / (Math.PI * G.r1 * 2 / z1))), teil = U.laenge / n;
        const phi0 = frac((.5 * p1 - U.bogen2.a0 + U.bogen2.s0 / G.r1) / p1) * p1, lauf = (th + phi0) * G.r1, rot2 = th2 + U.bogen1.a0 + (phi0 * G.r1 - U.bogen1.s0) / G.r2 - .5 * p2;
        const kl = G.r1 * 1.55, kurbel = (w, nah) => { const kx = bx + Math.cos(w) * kl, ky = by + Math.sin(w) * kl, nx = -Math.sin(w), ny = Math.cos(w);
          c.beginPath(); c.moveTo(bx + nx * 15, by + ny * 15); c.lineTo(kx + nx * 8, ky + ny * 8); c.arc(kx, ky, 8, w + Math.PI / 2, w - Math.PI / 2, true); c.lineTo(bx - nx * 15, by - ny * 15); c.arc(bx, by, 15, w - Math.PI / 2, w + Math.PI / 2, true); c.closePath();
          const kg = c.createLinearGradient(bx - kl, by - kl, bx + kl, by + kl); kg.addColorStop(0, nah ? '#f4f6f8' : '#7c8793'); kg.addColorStop(.5, nah ? '#a9b3bd' : '#4b5563'); kg.addColorStop(1, nah ? '#d9dfe5' : '#5b6672'); c.fillStyle = kg; c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
          c.fillStyle = '#1a1d22'; L.rr(c, kx - 20, ky - 7, 40, 14, 3); c.fill(); c.fillStyle = '#3a3f47'; for (let k = 0; k < 5; k++) c.fillRect(kx - 17 + k * 8, ky - 7, 3, 14); if (nah) { c.fillStyle = '#f59e0b'; c.fillRect(kx - 17, ky - 3, 6, 6); c.fillRect(kx + 11, ky - 3, 6, 6); } return [kx, ky]; }; /* Pedal bleibt waagerecht */
        kurbel(th - Math.PI / 2, false); /* hintere Kurbel */
        for (const st of ['schatten', 'rad']) { zahnrad(c, wx, wy, G.r2, z2, rot2, 'bruen', st, true); zahnrad(c, bx, by, G.r1, z1, th, 'stahl', st, true); }
        const P = []; for (let k = 0; k < n; k++) P.push(U.bei(k * teil + lauf));
        const lasche = (a, b, rb, hb) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), w = Math.atan2(dy, dx), cw = Math.cos(w), sw = Math.sin(w); c.moveTo(a[0] + rb, a[1]); c.arc(a[0], a[1], rb, 0, 7); c.moveTo(b[0] + rb, b[1]); c.arc(b[0], b[1], rb, 0, 7);
          c.moveTo(a[0] - sw * hb, a[1] + cw * hb); c.lineTo(b[0] - sw * hb, b[1] + cw * hb); c.lineTo(b[0] + sw * hb, b[1] - cw * hb); c.lineTo(a[0] + sw * hb, a[1] - cw * hb); c.closePath(); };
        for (const aussen of [0, 1]) { const rb = teil * (aussen ? .4 : .37), hb = teil * (aussen ? .29 : .27); /* erst Innenlaschen, darüber Außenlaschen */
          c.beginPath(); for (let k = aussen; k < n; k += 2) lasche(P[k], P[(k + 1) % n], rb + 1.1, hb + 1.1); c.fillStyle = '#121418'; c.fill('nonzero');
          c.beginPath(); for (let k = aussen; k < n; k += 2) lasche(P[k], P[(k + 1) % n], rb, hb); c.fillStyle = aussen ? '#aeb6bf' : '#6d747d'; c.fill('nonzero');
          c.strokeStyle = aussen ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); for (let k = aussen; k < n; k += 2) { const a = P[k], b = P[(k + 1) % n], w = Math.atan2(b[1] - a[1], b[0] - a[0]), ox = Math.sin(w) * hb * .7, oy = -Math.cos(w) * hb * .7; c.moveTo(a[0] + ox, a[1] + oy); c.lineTo(b[0] + ox, b[1] + oy); } c.stroke(); }
        c.fillStyle = '#e2e7ec'; c.beginPath(); for (let k = 1; k < n; k += 2) for (const q of [P[k], P[(k + 1) % n]]) { c.moveTo(q[0] + teil * .15, q[1]); c.arc(q[0], q[1], teil * .15, 0, 7); } c.fill(); /* Nietköpfe der Bolzen */
        c.fillStyle = 'rgba(40,46,54,.6)'; c.beginPath(); for (let k = 1; k < n; k += 2) for (const q of [P[k], P[(k + 1) % n]]) { c.moveTo(q[0] + teil * .06 + 1, q[1] + 1); c.arc(q[0] + 1, q[1] + 1, teil * .06, 0, 7); } c.fill();
        kurbel(th + Math.PI / 2, true);
        { const kg = c.createRadialGradient(bx - 4, by - 4, 1, bx, by, 12); kg.addColorStop(0, '#f8fafc'); kg.addColorStop(1, '#6b7684'); c.fillStyle = kg; c.beginPath(); c.arc(bx, by, 11, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke(); c.fillStyle = '#1f252d'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = th + k * Math.PI / 3; c.lineTo(bx + Math.cos(a) * 4.5, by + Math.sin(a) * 4.5); } c.closePath(); c.fill(); } /* Kurbelschraube mit Innensechskant */
        c.restore(); c.strokeStyle = L.dunkel() ? 'rgba(203,213,225,.55)' : 'rgba(51,65,85,.55)'; c.lineWidth = 2; c.setLineDash([10, 6]); L.rr(c, ax0, ay0, aw, ah, 16); c.stroke(); c.setLineDash([]);
        c.fillStyle = L.farbe('muted'); c.font = '600 13px Segoe UI'; c.textAlign = 'right'; c.fillText('Ausschnitt: Antrieb eines Fahrrads (vergrößert) – Sattel, Lenker und Vorderrad liegen außerhalb', ax0 + aw - 12, ay0 + ah + 18); }
      // Drehrichtungspfeile und Werte
      const pfeil = (x, y, r, rechts, f) => { c.strokeStyle = f; c.lineWidth = 4; c.beginPath(); const a0 = -Math.PI * .85, a1 = -Math.PI * .15; c.arc(x, y, r, a0, a1); c.stroke(); const ae = rechts ? a1 : a0, d = rechts ? 1 : -1; c.fillStyle = f; c.beginPath(); c.moveTo(x + Math.cos(ae) * r, y + Math.sin(ae) * r); c.lineTo(x + Math.cos(ae - d * .25) * (r - 9), y + Math.sin(ae - d * .25) * (r - 9)); c.lineTo(x + Math.cos(ae - d * .25) * (r + 9), y + Math.sin(ae - d * .25) * (r + 9)); c.fill(); };
      const fAn = M.hd('#b45309', '#fbbf24'), fAb = M.hd('#1d4ed8', '#60a5fa'); /* Antrieb orange/gold, Abtrieb blau – auf heller und dunkler Platte lesbar */
      pfeil(G.c1.x, G.c1.y, G.r1 + 26, true, fAn); pfeil(G.c2.x, G.c2.y, (art === 'kette' ? Math.min(Hh * .34, G.r2 * 4.2) * .3 : G.r2) + 26, sinn() > 0, fAb);
      const lab = (x, y, t1, t2, f) => { c.font = M.font(16, 700); const w = Math.max(c.measureText(t1).width, c.measureText(t2).width) + 28; M.karte(c, x - w / 2, y, w, 50, { streifen: false }); c.fillStyle = f; c.textAlign = 'center'; c.fillText(t1, x, y + 21); c.fillStyle = M.farbe('text'); c.font = M.font(14); c.fillText(t2, x, y + 40); };
      const name = art === 'zahn' ? ['Antriebsrad', 'Abtriebsrad', 'Zähne'] : art === 'riemen' ? ['Antriebsscheibe', 'Abtriebsscheibe', 'mm Ø'] : ['Kettenblatt (vorn)', 'Ritzel (hinten)', 'Zähne'];
      const yl = Math.min(Hh - 60, G.c1.y + Math.max(G.r1, G.r2) + (art === 'kette' ? Math.min(Hh * .34, G.r2 * 4.2) * .2 : 40));
      lab(G.c1.x, yl, `${name[0]}: ${z1} ${name[2]}`, `n₁ = ${zk(n1, 1)} U/min · M₁ = ${zk(M1, 1)} Nm`, fAn); lab(G.c2.x, yl, `${name[1]}: ${z2} ${name[2]}`, `n₂ = ${zk(n1 / i, 1)} U/min · M₂ = ${zk(M1 * i, 1)} Nm`, fAb);
      c.font = '14px Segoe UI'; const kastenB = Math.max(360, c.measureText('ins Langsame: Abtrieb dreht langsamer, aber mit größerem Drehmoment (M₂ = M₁ · i)').width + 32, zaehlAn || gezaehlt ? c.measureText('Gezählt: Rad 1 = 00,0 Umdrehungen · Rad 2 = 00,0 Umdrehungen').width + 32 : 0);
      M.karte(c, 20, 16, kastenB, zaehlAn || gezaehlt ? 86 : 60, { streifen: false }); c.fillStyle = M.farbe('text'); c.textAlign = 'left'; c.font = M.font(18, 700);
      c.fillText(`Übersetzung i = ${z2} : ${z1} = ${zk(i, 2)}`, 34, 42); c.font = M.font(14); c.fillStyle = M.farbe('muted'); c.fillText(i > 1.001 ? 'ins Langsame: Abtrieb dreht langsamer, aber mit größerem Drehmoment (M₂ = M₁ · i)' : i < .999 ? 'ins Schnelle: Abtrieb dreht schneller, aber mit kleinerem Drehmoment (M₂ = M₁ · i)' : 'gleich schnell', 34, 64);
      if (zaehlAn || gezaehlt) { const u1 = zaehl / (2 * Math.PI), u2 = u1 / i; c.fillStyle = M.hd('#92400e', '#fde68a'); c.fillText(`Gezählt: Rad 1 = ${zk(u1, 1)} Umdrehungen · Rad 2 = ${zk(u2, 1)} Umdrehungen`, 34, 88); }
    });
    const bez = () => art === 'riemen' ? 'Durchmesser' : 'Zähne';
    const s1 = v.stufen({ label: 'Antrieb: Zähne bzw. Durchmesser', min: 8, max: 60, step: 1, wert: z1, format: q => String(q), onInput: q => { z1 = q; } });
    const s2 = v.stufen({ label: 'Abtrieb: Zähne bzw. Durchmesser', min: 8, max: 60, step: 1, wert: z2, format: q => String(q), onInput: q => { z2 = q; } });
    const extra = h('div', {});
    const zeigeExtra = () => { extra.innerHTML = ''; if (art === 'zahn') extra.append(v.knopf('⚙ Zwischenrad ein/aus', () => { zwischen = !zwischen; })); if (art === 'riemen') extra.append(v.knopf('✖ Riemen gekreuzt / offen', () => { gekreuzt = !gekreuzt; })); };
    v.regler.append(v.titel('Getriebeart'), v.wahl([['zahn', '⚙ Zahnradgetriebe'], ['riemen', '➰ Riementrieb'], ['kette', '🚲 Kettentrieb (Fahrrad)']], art, w => { art = w; if (w === 'kette') { z1 = 44; z2 = 16; } else if (w === 'riemen') { z1 = 20; z2 = 40; } else { z1 = 12; z2 = 36; } for (const [sl, w2] of [[s1, z1], [s2, z2]]) { const e = sl.querySelector('input'); e.value = w2; e.dispatchEvent(new Event('input')); } zeigeExtra(); }), extra, /* Anzeige der Stufenregler mit aktualisieren */
      v.titel('Räder'), s1, s2,
      v.slider({ label: 'Antriebsdrehzahl n₁', min: 0, max: 60, step: 1, wert: n1, einheit: 'U/min', onInput: q => { n1 = q; } }),
      v.slider({ label: "Antriebsdrehmoment M₁", min: .5, max: 10, step: .5, wert: M1, einheit: "Nm", onInput: q => { M1 = q; } }),
      h('div', { class: 'reihe' }, v.knopf('⏯ Motor an/aus', () => { motor = !motor; }), v.knopf('🔢 Umdrehungen zählen', () => { if (zaehlAn) { zaehlAn = false; gezaehlt = true; } else { zaehl = 0; zaehlAn = true; gezaehlt = false; } })),
      v.text('Motor aus: Antriebsrad mit dem Finger drehen und die Umdrehungen an den roten Markierungen mitzählen.'));
    zeigeExtra();
    v.schritte([{ text: 'Zahnradgetriebe 12 : 36. Schalte den Motor aus, starte <b>Umdrehungen zählen</b> und drehe das kleine Rad 3-mal. Wie oft dreht sich das große?', pruef: () => gezaehlt && Math.abs(zaehl) > 5 },
      { text: 'Schalte das <b>Zwischenrad</b> ein. Was ändert sich an Drehrichtung und Übersetzung?', pruef: () => zwischen },
      { text: 'Riementrieb: Vergleiche <b>offenen</b> und <b>gekreuzten</b> Riemen.', pruef: () => art === 'riemen' && gekreuzt },
      { text: 'Fahrrad: Stelle eine Übersetzung für den Berg (leicht treten) und für schnelles Fahren ein. Begründe mit i.', pruef: () => art === 'kette' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Größe', 'Wert'], [['Übersetzung i = z₂ / z₁', zk(iVon(), 2)], ['Drehzahl Abtrieb n₂ = n₁ / i', zk(n1 / iVon(), 1) + ' U/min'], ["Drehmoment Abtrieb M₂ = M₁ · i (ohne Verluste)", zk(M1, 1) + " Nm · " + zk(iVon(), 2) + " = " + zk(M1 * iVon(), 1) + " Nm"], ['Drehrichtung', sinn() > 0 ? 'gleich' : 'entgegengesetzt']]),
      v.merke('Zahnräder:', 'Zwei Zahnräder drehen gegensinnig. Ein Zwischenrad kehrt die Drehrichtung um, ändert die Übersetzung aber nicht.'), v.merke('Riemen und Kette:', 'Beide Räder drehen gleichsinnig – beim gekreuzten Riemen gegensinnig.'), v.merke('Fahrrad:', 'Großes Kettenblatt und kleines Ritzel = schnell, aber schwer zu treten. Kleines Kettenblatt und großes Ritzel = leicht zu treten (Berg).')]);
    v.intern = { setze: o => { ({ art = art, z1 = z1, z2 = z2, zwischen = zwischen, gekreuzt = gekreuzt } = o); }, n2: () => n1 / iVon(), sinn };
  }
});

// =====================================================================
// Pneumatik: einfachwirkender Zylinder mit 3/2-Wegeventil, doppeltwirkender Zylinder mit 5/2-Wegeventil,
// Geschwindigkeit über Drosselrückschlagventile (Abluftdrosselung). Kolbengeschwindigkeit vereinfacht ∝ Drosselöffnung.
// =====================================================================
L.versuch({ id: 'pneumatik', fach: 'technik', bereich: 'Steuerungstechnik', icon: '💨', titel: 'Pneumatik: Ventil, Zylinder, Drossel', jg: '8–10',
  kurz: 'Druckluft steuert einen Zylinder, der Pakete vom Band schiebt: 3/2- und 5/2-Wegeventil, einfach- und doppeltwirkender Zylinder, Geschwindigkeit mit Drosseln einstellen – mit Schaltplan nach Norm.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let art = 'doppelt', gedrueckt = false, rast = false, x = 0, dAus = .6, dEin = .9, zeit = 0, pakete = 0, paket = 0, puff = [], hub = 0, ausgefahren = false, tafel = null;
    const schaltet = () => gedrueckt || rast;
    // Aufbauplatte wie an Pneumatik-Übungsständen: eloxiertes Aluminium mit T-Nuten (statisch, einmal gezeichnet)
    const baueTafel = (W, Hh, s) => leinwand(W, Hh, k => { const x0 = W * .012, y0 = Hh * .035, w = W * .976, hh = Hh * .94;
      k.fillStyle = 'rgba(0,0,0,.3)'; L.rr(k, x0 + 4, y0 + 8, w, hh, 8); k.fill();
      const g = k.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#e3e7eb'); g.addColorStop(.5, '#cdd3d9'); g.addColorStop(1, '#b4bcc5'); k.fillStyle = g; L.rr(k, x0, y0, w, hh, 8); k.fill(); k.strokeStyle = '#6b7581'; k.lineWidth = 1.5; k.stroke();
      const n = 50 * s; for (let y = y0 + n * .6; y < y0 + hh - n * .3; y += n) { k.fillStyle = 'rgba(255,255,255,.55)'; k.fillRect(x0 + 3, y - 4.5 * s, w - 6, 1.2); k.fillStyle = '#5b6470'; k.fillRect(x0 + 3, y - 3.3 * s, w - 6, 6.6 * s); k.fillStyle = '#353c45'; k.fillRect(x0 + 3, y - 3.3 * s, w - 6, 2.6 * s); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(x0 + 3, y + 3.3 * s, w - 6, 1); } /* T-Nuten */
      k.fillStyle = 'rgba(255,255,255,.7)'; k.fillRect(x0 + 8, y0 + 1, w - 16, 1.5); });
    v.zeiger(C.cv, { down: p => { const G = geo(); if (Math.hypot(p.x - G.knopf[0], p.y - G.knopf[1]) < 34) { if (art === 'doppelt' && p.e && p.e.detail === 2) rast = !rast; gedrueckt = true; } },
      up: () => { gedrueckt = false; } });
    const geo = () => { const W = C.w, Hh = C.h, s = Math.min(W / 950, Hh / 560); return { W, Hh, s, ventil: [W * .36, Hh * .66], knopf: [W * .36 - 82 * s, Hh * .66], zyl: [W * .1, Hh * .2], zl: 280 * s, zd: 66 * s, wart: [W * .1, Hh * .66] }; }; // Handtaster links am Ventil, Rückstellfeder rechts (wie im Schaltzeichen)
    v.loop(dt => { zeit += dt; const G = geo(), s = G.s, W = G.W, Hh = G.Hh; c.clearRect(0, 0, W, Hh); M.platte(c, W, Hh, 'nut', { weite: Math.round(50 * s) }); /* Profilplatte mit T-Nuten (Bühnentyp T2) */
      // Bewegung
      const ziel = schaltet() ? 1 : 0, alt = x; if (ziel > x) x = Math.min(1, x + dt * dAus * 1.1); else if (ziel < x) x = Math.max(0, x - dt * (art === 'einfach' ? 1.4 : dEin * 1.1));
      if (x >= 1 && !ausgefahren) { ausgefahren = true; pakete++; } if (x <= 0) ausgefahren = false; const bewegt = x !== alt;
      if (x <= .02) paket = Math.min(1, paket + Math.max(0, dt) * .6); // neues Paket kommt auf dem Band an
      // Räume unter Druck: A (Kolbenseite) bzw. B (Stangenseite)
      const pA = schaltet(), pB = art === 'doppelt' && !schaltet();
      const abluft5 = art === 'doppelt' && ziel < x; // Einfahren: Kolbenseite entlüftet über 4 → 5; Ausfahren (doppelt) bzw. Einfahren (einfach): über 2 → 3
      if (bewegt && (art === 'doppelt' || ziel < x) && Math.random() < dt * 25) puff.push({ x: G.ventil[0] + (abluft5 ? -30 : 30) * s, y: G.ventil[1] + 52 * s, t: 0 }); puff = puff.filter(q => (q.t += Math.max(0, dt)) < .8);
      // ---------- Zeichnung der Bauteile (Seitenansicht; Verläufe statt Schatten-Filter) ----------
      const [wx, wy] = G.wart, [vx, vy] = G.ventil, [zx, zy] = G.zyl, zl = G.zl, zd = G.zd, KANTE = 'rgba(15,23,42,.6)', schrift = M.hd('#334155', '#cbd5e1'); /* Beschriftung auf der Aufbauplatte (hell/dunkel) */
      const vl = (y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((q, k) => g.addColorStop(k / (f.length - 1), q)); return g; }; /* senkrechter Verlauf */
      const teil = (x0, y0, w, hh, r, ...f) => { c.fillStyle = vl(y0, y0 + hh, ...f); L.rr(c, x0, y0, w, hh, r); c.fill(); c.strokeStyle = KANTE; c.lineWidth = 1; c.stroke(); };
      const ALU = ['#f4f6f8', '#cfd6dd', '#9aa5b1'], STAHL = ['#eef1f4', '#aab4be', '#5d6878'], DUNKEL = ['#56606e', '#2f3743', '#1b212b'];
      // Schläuche (Kunststoff): blau = unter Druck, grau = drucklos; an den Enden Steckverschraubungen
      const schlauch = (pts, druck) => { c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = druck ? '#1d4ed8' : '#7b8794'; c.lineWidth = 8 * s; c.beginPath(); pts.forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); c.strokeStyle = druck ? '#3b82f6' : '#a3adb8'; c.lineWidth = 5 * s; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5 * s; c.stroke();
        if (druck) { c.setLineDash([3 * s, 12 * s]); c.lineDashOffset = -zeit * 60; c.strokeStyle = '#dbeafe'; c.lineWidth = 3 * s; c.stroke(); c.setLineDash([]); } };
      const stecker = (x0, y0, w) => { c.save(); c.translate(x0, y0); if (w) c.rotate(w); teil(-7 * s, -9 * s, 14 * s, 12 * s, 2 * s, ...STAHL); c.fillStyle = '#1e40af'; L.rr(c, -6 * s, 3 * s, 12 * s, 4 * s, 1.5 * s); c.fill(); c.restore(); }; /* Verschraubung: Körper zeigt nach −y, blauer Lösering auf der Schlauchseite (+y); w dreht das Ganze */
      const anA = [zx + 6 * s, zy + zd + 10 * s], anB = [zx + zl - 6 * s, zy + zd + 10 * s];
      schlauch([[0, wy], [wx - 30 * s, wy]], true); // Zuleitung vom Kompressor
      schlauch([[wx + 30 * s, wy], [vx - 110 * s, wy], [vx - 110 * s, vy + 62 * s], [vx, vy + 62 * s], [vx, vy + 30 * s]], true); // Druckluft zu Anschluss 1 (unten)
      schlauch([[vx - 15 * s, vy - 30 * s], [vx - 15 * s, zy + zd + 60 * s], [anA[0], zy + zd + 60 * s], anA], pA);
      if (art === 'doppelt') schlauch([[vx + 15 * s, vy - 30 * s], [vx + 15 * s, zy + zd + 40 * s], [anB[0], zy + zd + 40 * s], anB], pB);
      // Wartungseinheit: Druckregler mit Stellknopf und Manometer, darunter Filter mit Schauglas
      teil(wx - 15 * s, wy - 56 * s, 30 * s, 30 * s, 5 * s, '#3b82f6', '#1d4ed8', '#1e3a8a'); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(wx + k * 5 * s, wy - 53 * s); c.lineTo(wx + k * 5 * s, wy - 30 * s); } c.stroke();
      teil(wx - 9 * s, wy - 28 * s, 18 * s, 10 * s, 1, ...STAHL); teil(wx - 30 * s, wy - 20 * s, 60 * s, 40 * s, 5 * s, ...ALU); stecker(wx - 39 * s, wy, Math.PI / 2); stecker(wx + 39 * s, wy, -Math.PI / 2);
      c.fillStyle = vl(wy + 20 * s, wy + 66 * s, 'rgba(191,219,254,.55)', 'rgba(147,197,253,.4)', 'rgba(96,165,250,.5)'); L.rr(c, wx - 17 * s, wy + 20 * s, 34 * s, 46 * s, 12 * s); c.fill(); c.strokeStyle = 'rgba(148,163,184,.9)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; L.rr(c, wx - 12 * s, wy + 25 * s, 4 * s, 30 * s, 2 * s); c.fill(); c.fillStyle = 'rgba(226,232,240,.75)'; L.rr(c, wx - 6 * s, wy + 24 * s, 12 * s, 24 * s, 3 * s); c.fill(); c.fillStyle = 'rgba(56,130,220,.45)'; c.fillRect(wx - 14 * s, wy + 56 * s, 28 * s, 5 * s); teil(wx - 5 * s, wy + 64 * s, 10 * s, 8 * s, 2 * s, ...DUNKEL);
      { const mr = 17 * s, mw = (.75 + 6 / 10 * 1.5) * Math.PI; c.fillStyle = '#2b3442'; c.beginPath(); c.arc(wx, wy, mr + 2.5 * s, 0, 7); c.fill(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(wx, wy, mr, 0, 7); c.fill();
        c.strokeStyle = '#334155'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k <= 10; k++) { const a = (.75 + k / 10 * 1.5) * Math.PI; c.moveTo(wx + Math.cos(a) * mr * .92, wy + Math.sin(a) * mr * .92); c.lineTo(wx + Math.cos(a) * mr * (k % 5 ? .8 : .7), wy + Math.sin(a) * mr * (k % 5 ? .8 : .7)); } c.stroke();
        c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(mw) * mr * .78, wy + Math.sin(mw) * mr * .78); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#334155'; c.beginPath(); c.arc(wx, wy, 2.5 * s, 0, 7); c.fill(); c.font = `700 ${7 * s}px Segoe UI`; c.textAlign = 'center'; c.fillText('bar', wx, wy + 11 * s); }
      c.fillStyle = schrift; c.font = M.font(Math.max(12, 12 * s)); c.textAlign = 'center'; c.fillText('Wartungseinheit · 6 bar', wx, wy + 88 * s);
      // Drosselrückschlagventile an den Zylinderanschlüssen (Abluftdrosselung): Stellschraube mit Rändelknopf
      const schild = (txt, x0, y0, al, gr) => M.schild(c, txt, x0, y0 - gr * s * .35, { al, k: Math.max(12, gr * s) / 14 }); /* Beschriftung auf der Aufbauplatte: gemeinsames Schild (Pille) */
      const drossel = (x0, y0, wert, t) => { teil(x0 - 13 * s, y0 - 11 * s, 26 * s, 22 * s, 4 * s, ...ALU); teil(x0 + 13 * s, y0 - 3 * s, (4 + wert * 8) * s, 6 * s, 1, ...STAHL); teil(x0 + (17 + wert * 8) * s, y0 - 8 * s, 10 * s, 16 * s, 2 * s, ...DUNKEL);
        c.strokeStyle = '#111827'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0 - 7 * s, y0 + 5 * s); c.lineTo(x0 + 7 * s, y0 - 5 * s); c.stroke(); c.fillStyle = '#111827'; c.beginPath(); c.moveTo(x0 + 8 * s, y0 - 6 * s); c.lineTo(x0 + 2 * s, y0 - 5 * s); c.lineTo(x0 + 6 * s, y0 - .5 * s); c.closePath(); c.fill(); /* Pfeil = einstellbar */
        schild(t + ' ' + Math.round(wert * 100) + ' %', x0 - 18 * s, y0 + 4 * s, 'right', 10); }; /* Beschriftung links neben der Drossel – dort kreuzt kein Schlauch */
      if (art === 'doppelt') { drossel(anA[0], zy + zd + 60 * s, dEin, 'Drossel ein'); drossel(anB[0], zy + zd + 40 * s, dAus, 'Drossel aus'); }
      // Zylinder: durchsichtiges Rohr zwischen zwei Deckeln, Kolben mit Dichtungen, verchromte Kolbenstange
      const kx = zx + 24 * s + x * (zl - 64 * s), stEnde = kx + zl + 10 * s; /* Kolbenstange: fest mit dem Kolben verbunden */
      c.fillStyle = '#1b2431'; c.fillRect(zx + 12 * s, zy + 3 * s, zl - 24 * s, zd - 6 * s);
      c.fillStyle = pA ? 'rgba(59,130,246,.6)' : 'rgba(148,163,184,.22)'; c.fillRect(zx + 12 * s, zy + 3 * s, kx - zx - 12 * s, zd - 6 * s);
      c.fillStyle = pB ? 'rgba(59,130,246,.6)' : 'rgba(148,163,184,.22)'; c.fillRect(kx + 16 * s, zy + 3 * s, zx + zl - 12 * s - kx - 16 * s, zd - 6 * s);
      if (art === 'einfach') { const fx0 = kx + 17 * s, fx1 = zx + zl - 13 * s, nW = 11; c.lineJoin = 'round'; for (const [f, b] of [['#2b3442', 4.5 * s], ['#c3cbd4', 2 * s]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); for (let k = 0; k <= nW * 2; k++) c.lineTo(fx0 + (fx1 - fx0) * k / (nW * 2), zy + zd / 2 + (k % 2 ? -1 : 1) * (zd / 2 - 10 * s)); c.stroke(); } } // Rückstellfeder
      c.fillStyle = vl(zy + zd / 2 - 7 * s, zy + zd / 2 + 7 * s, '#ffffff', '#cfd6dd', '#7b8794'); c.fillRect(kx + 8 * s, zy + zd / 2 - 7 * s, stEnde - kx - 8 * s, 14 * s); c.strokeStyle = KANTE; c.lineWidth = 1; c.strokeRect(kx + 8 * s, zy + zd / 2 - 7 * s, stEnde - kx - 8 * s, 14 * s);
      teil(kx, zy + 4 * s, 16 * s, zd - 8 * s, 2 * s, '#6b7480', '#39424e', '#1f2733'); c.fillStyle = '#0f172a'; c.fillRect(kx + 3 * s, zy + 3 * s, 3 * s, zd - 6 * s); c.fillRect(kx + 10 * s, zy + 3 * s, 3 * s, zd - 6 * s); /* Kolben mit zwei Dichtringen */
      c.fillStyle = vl(zy, zy + zd, 'rgba(255,255,255,.3)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.02)', 'rgba(15,23,42,.25)'); c.fillRect(zx + 10 * s, zy, zl - 20 * s, zd); c.strokeStyle = 'rgba(148,163,184,.9)'; c.lineWidth = 1.5; c.strokeRect(zx + 10 * s, zy, zl - 20 * s, zd); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(zx + 14 * s, zy + 6 * s, zl - 28 * s, 3 * s);
      for (const ry of [zy - 6.5 * s, zy + zd + 3.5 * s]) { c.fillStyle = vl(ry, ry + 3 * s, '#f8fafc', '#a3adb8', '#56606e'); c.fillRect(zx + 6 * s, ry, zl - 12 * s, 3 * s); } /* Zuganker halten die Deckel zusammen */
      [zx - 2 * s, zx + zl - 14 * s].forEach((q, k) => { teil(q, zy - 8 * s, 16 * s, zd + 16 * s, 3 * s, ...ALU); for (const ny of [zy - 3 * s, zy + zd + 3 * s]) { c.fillStyle = '#4b5563'; c.beginPath(); c.arc(q + 8 * s, ny, 2.6 * s, 0, 7); c.fill(); } if (!k || art === 'doppelt') stecker(q + 8 * s, zy + zd + 17 * s, 0); else { c.fillStyle = '#1f2733'; c.beginPath(); c.arc(q + 8 * s, zy + zd + 8 * s, 2.2 * s, 0, 7); c.fill(); } /* einfachwirkend: rechts nur eine Entlüftungsbohrung */ if (k) teil(q + 16 * s, zy + zd / 2 - 12 * s, 7 * s, 24 * s, 2 * s, ...STAHL); });
      teil(stEnde, zy + zd / 2 - 24 * s, 9 * s, 48 * s, 2 * s, ...DUNKEL); c.fillStyle = '#ef4444'; L.rr(c, stEnde + 9 * s, zy + zd / 2 - 22 * s, 4 * s, 44 * s, 1.5 * s); c.fill(); // Druckstück mit Gummiauflage
      // Transportband mit Paket
      const by = zy + zd / 2 + 26 * s, bx0 = zx + zl + 50 * s, bw = W - bx0 - 30 * s;
      teil(bx0 - 20 * s, by, bw + 20 * s, 18 * s, 9 * s, '#4b5563', '#1f2937', '#111827'); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.beginPath(); for (let q = 0; q < bw; q += 18 * s) { c.moveTo(bx0 - 10 * s + q, by + 2); c.lineTo(bx0 - 10 * s + q, by + 16 * s); } c.stroke();
      for (const rx of [bx0 - 11 * s, bx0 + bw - 9 * s]) { c.fillStyle = vl(by + 2 * s, by + 16 * s, '#cbd5e1', '#64748b'); c.beginPath(); c.arc(rx, by + 9 * s, 7 * s, 0, 7); c.fill(); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(rx, by + 9 * s, 2.2 * s, 0, 7); c.fill(); }
      for (const lx of [bx0 + bw * .15, bx0 + bw * .8]) { c.fillStyle = '#56606e'; c.fillRect(lx, by + 18 * s, 6 * s, 40 * s); c.fillRect(lx - 8 * s, by + 56 * s, 22 * s, 4 * s); }
      const pw = 70 * s, px0 = Math.max(stEnde + 14 * s, bx0 + 10 * s), py = by - pw * .8 + (stEnde + 14 * s > bx0 + bw * .7 ? (stEnde + 14 * s - bx0 - bw * .7) * .8 : 0);
      if (paket > .99) { c.fillStyle = 'rgba(15,23,42,.28)'; c.beginPath(); c.ellipse(px0 + pw * .55, py + pw * .8 + 1, pw * .55, 3 * s, 0, 0, 7); c.fill(); /* Schatten auf dem Band */
        c.fillStyle = vl(py, py + pw * .8, '#dcb27a', '#c99a5f', '#a9773e'); c.fillRect(px0, py, pw, pw * .8); { const lg = c.createLinearGradient(px0, 0, px0 + pw, 0); lg.addColorStop(0, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(60,35,10,.18)'); c.fillStyle = lg; c.fillRect(px0, py, pw, pw * .8); } /* Licht von links */ c.fillStyle = '#b78649'; c.fillRect(px0, py, pw * .16, pw * .8); c.fillStyle = '#a97a40'; c.fillRect(px0, py, pw, 7 * s); c.fillStyle = '#ead9b4'; c.fillRect(px0 + pw * .43, py, pw * .14, pw * .8);
        c.fillStyle = '#f8fafc'; c.fillRect(px0 + pw * .64, py + pw * .46, pw * .26, pw * .2); c.fillStyle = '#64748b'; c.fillRect(px0 + pw * .67, py + pw * .51, pw * .2, 1.5 * s); c.fillRect(px0 + pw * .67, py + pw * .57, pw * .13, 1.5 * s); c.strokeStyle = 'rgba(90,60,25,.5)'; c.lineWidth = 1; c.strokeRect(px0, py, pw, pw * .8); }
      if (x >= 1 && paket > .99) paket = 0; // Paket wird vom Band geschoben
      schild(`Ausgeschobene Pakete: ${pakete}`, bx0, by + 84 * s, 'left', 13, true);
      // Wegeventil: Aluminiumblock mit Typenschild, Steckanschlüsse, Schalldämpfer aus Sinterbronze
      c.fillStyle = 'rgba(0,0,0,.22)'; L.rr(c, vx - 48 * s, vy - 24 * s, 100 * s, 60 * s, 6); c.fill(); teil(vx - 50 * s, vy - 30 * s, 100 * s, 60 * s, 5, ...ALU); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(vx - 46 * s, vy - 28 * s, 92 * s, 2);
      for (const bx of [-40, 40]) { c.fillStyle = '#56606e'; c.beginPath(); c.arc(vx + bx * s, vy + 18 * s, 3.2 * s, 0, 7); c.fill(); c.fillStyle = '#1f2733'; c.beginPath(); c.arc(vx + bx * s, vy + 18 * s, 1.5 * s, 0, 7); c.fill(); }
      c.fillStyle = '#f8fafc'; L.rr(c, vx - 40 * s, vy - 11 * s, 80 * s, 20 * s, 2); c.fill(); c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1e293b'; c.font = `700 ${10.5 * s}px Segoe UI`; c.textAlign = 'center'; c.fillText(art === 'doppelt' ? '5/2-Wegeventil' : '3/2-Wegeventil', vx, vy + 3 * s);
      // Anschlüsse nach ISO 5599: 1 Druckluft, 2/4 Arbeitsleitungen, 3/5 Abluft
      const ports = art === 'doppelt' ? [['4', -15, -30], ['2', 15, -30], ['5', -30, 30], ['1', 0, 30], ['3', 30, 30]] : [['2', -15, -30], ['1', 0, 30], ['3', 30, 30]];
      ports.forEach(([n, ox, oy]) => { const px = vx + ox * s, py2 = vy + oy * s;
        if (n === '3' || n === '5') { teil(px - 6 * s, py2, 12 * s, 5 * s, 1, ...STAHL); teil(px - 5.5 * s, py2 + 5 * s, 11 * s, 17 * s, 4 * s, '#d29a4a', '#a8702a', '#7a4d16'); c.strokeStyle = 'rgba(60,35,10,.35)'; c.lineWidth = 1; c.beginPath(); for (let k = 1; k < 5; k++) { c.moveTo(px - 5 * s, py2 + (5 + k * 3.4) * s); c.lineTo(px + 5 * s, py2 + (5 + k * 3.4) * s); } c.stroke(); } /* Schalldämpfer an 3 bzw. 5 */
        else if (oy < 0) stecker(px, py2 - 9 * s, Math.PI); else stecker(px, py2 + 9 * s, 0);
        c.fillStyle = '#334155'; c.font = M.font(Math.max(12, 10 * s), 700); c.textAlign = 'center'; c.fillText(n, px, vy + (oy < 0 ? -18 : 26) * s); });
      puff.forEach(q => { c.fillStyle = `rgba(203,213,225,${.6 * (1 - q.t / .8)})`; c.beginPath(); c.arc(q.x + (q.x > vx ? 1 : -1) * q.t * 20 * s, q.y + q.t * 40 * s, (4 + q.t * 18) * s, 0, 7); c.fill(); });
      // Handtaster links (Pilzkopf, drückt den Ventilschieber nach rechts), Rückstellfeder rechts im aufgeschnittenen Gehäuse
      const [tx, ty] = G.knopf, tief = schaltet() ? 7 * s : 0; teil(vx - 66 * s + tief, vy - 5 * s, 18 * s, 10 * s, 1, ...STAHL); teil(vx - 56 * s, vy - 14 * s, 6 * s, 28 * s, 2, ...DUNKEL);
      { const kf = rast ? ['#fde047', '#ca8a04', '#854d0e'] : ['#4ade80', '#16a34a', '#14532d'], x0 = tx - 2 * s + tief; c.fillStyle = vl(ty - 24 * s, ty + 24 * s, ...kf); c.beginPath(); c.moveTo(x0 + 22 * s, ty - 24 * s); c.lineTo(x0 + 13 * s, ty - 24 * s); c.quadraticCurveTo(x0, ty - 20 * s, x0, ty); c.quadraticCurveTo(x0, ty + 20 * s, x0 + 13 * s, ty + 24 * s); c.lineTo(x0 + 22 * s, ty + 24 * s); c.closePath(); c.fill(); c.strokeStyle = KANTE; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x0 + 8 * s, ty - 11 * s, 3 * s, 8 * s, .25, 0, 7); c.fill(); }
      teil(vx + 50 * s, vy - 13 * s, 26 * s, 26 * s, 3, ...ALU); c.fillStyle = '#1b2431'; L.rr(c, vx + 53 * s, vy - 9 * s, 20 * s, 18 * s, 2); c.fill(); c.lineJoin = 'round'; for (const [f, b] of [['#0f172a', 3.4], ['#cbd5e1', 1.4]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(vx + 55 * s + k * 2.8 * s + (schaltet() ? (6 - k) * .9 * s : 0), vy + (k % 2 ? -6 : 6) * s); c.stroke(); } // Feder wird beim Schalten zusammengedrückt
      schild(rast ? (art === 'doppelt' ? 'eingerastet (Doppeltipp löst)' : 'eingerastet') : 'Taster drücken', tx + 36 * s, ty - 40 * s, 'right', 12, true); /* rechtsbündig vor dem Ventil – der Schlauch an Anschluss 2 bleibt frei */
      // Schaltplan nach DIN ISO 1219 (vereinfacht, Ventil in Ruhestellung angeschlossen)
      const sx = W - 300 * s, sy = Hh - 232 * s; const ink = M.farbe('text'); M.karte(c, sx - 14 * s, sy - 30 * s, 290 * s, 252 * s, { streifen: false }); /* Schaltplan als Karte: Symbole in Textfarbe, hell und dunkel lesbar */
      c.strokeStyle = ink; c.lineWidth = Math.max(1.4, 1.6 * s); c.fillStyle = ink; c.font = M.font(Math.max(14, 13 * s), 700); c.textAlign = 'left'; c.fillText('Schaltplan (DIN ISO 1219)', sx, sy - 6 * s);
      const kz = 46 * s, kh = kz * .8, vx0 = sx + 70 * s, vy0 = sy + 128 * s, k0 = vx0, k1 = vx0 + kz, yb = vy0 + kh, aktiv = schaltet() ? 0 : 1; // Kästchen 0 links = betätigt, 1 rechts = Ruhestellung
      c.fillStyle = M.alpha(M.fach(), .22); c.fillRect(vx0 + aktiv * kz, vy0, kz, kh); c.fillStyle = ink; for (let k = 0; k < 2; k++) c.strokeRect(vx0 + k * kz, vy0, kz, kh);
      const pfeil = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); const a = Math.atan2(y2 - y1, x2 - x1), sp = 7 * s; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .38) * sp, y2 - Math.sin(a - .38) * sp); c.lineTo(x2 - Math.cos(a + .38) * sp, y2 - Math.sin(a + .38) * sp); c.closePath(); c.fill(); };
      const sperre = (xx, y) => { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y - 9 * s); c.moveTo(xx - 5 * s, y - 9 * s); c.lineTo(xx + 5 * s, y - 9 * s); c.stroke(); };
      const X = (k, f) => (k ? k1 : k0) + f * kz;
      if (art === 'doppelt') { pfeil(X(1, .5), yb, X(1, .75), vy0); pfeil(X(1, .25), vy0, X(1, .2), yb); sperre(X(1, .8), yb); // Ruhe: 1→2, 4→5, 3 gesperrt
        pfeil(X(0, .5), yb, X(0, .25), vy0); pfeil(X(0, .75), vy0, X(0, .8), yb); sperre(X(0, .2), yb); } // betätigt: 1→4, 2→3, 5 gesperrt
      else { pfeil(X(1, .5), vy0, X(1, .7), yb); sperre(X(1, .3), yb); // Ruhe: 2→3 (Zylinder entlüftet), 1 gesperrt
        pfeil(X(0, .3), yb, X(0, .5), vy0); sperre(X(0, .7), yb); } // betätigt: 1→2, 3 gesperrt
      c.beginPath(); c.moveTo(k0, vy0 + kh * .5); c.lineTo(k0 - 12 * s, vy0 + kh * .5); c.stroke(); c.beginPath(); c.arc(k0 - 12 * s, vy0 + kh * .5, 6 * s, Math.PI / 2, Math.PI * 1.5); c.stroke(); // Handtaster (Druckknopf)
      c.beginPath(); c.moveTo(k1 + kz, vy0 + kh * .5); for (let k = 0; k <= 6; k++) c.lineTo(k1 + kz + 3 * s + k * 3 * s, vy0 + kh * .5 + (k % 2 ? -6 : 6) * s); c.stroke(); // Rückstellfeder
      const anschl = art === 'doppelt' ? { oben: [['4', .25], ['2', .75]], unten: [['5', .2], ['1', .5], ['3', .8]] } : { oben: [['2', .5]], unten: [['1', .3], ['3', .7]] };
      c.font = M.font(Math.max(12, 10 * s)); anschl.oben.forEach(([n, f]) => { c.fillText(n, X(1, f) + 3 * s, vy0 - 3 * s); });
      anschl.unten.forEach(([n, f]) => { const xx = X(1, f); c.beginPath(); c.moveTo(xx, yb); c.lineTo(xx, yb + 10 * s); c.stroke(); c.fillText(n, xx + 4 * s, yb + 10 * s);
        c.beginPath(); if (n === '1') { c.moveTo(xx, yb + 10 * s); c.lineTo(xx - 6 * s, yb + 20 * s); c.lineTo(xx + 6 * s, yb + 20 * s); } else { c.moveTo(xx - 6 * s, yb + 10 * s); c.lineTo(xx + 6 * s, yb + 10 * s); c.lineTo(xx, yb + 20 * s); } c.closePath(); c.stroke(); }); // Druckquelle ▲ bzw. Abluft ▼
      const zx0 = sx + 40 * s, zy0 = sy + 6 * s, zw = 110 * s, zh = 30 * s, kp = zx0 + 8 * s + x * (zw - 30 * s); c.strokeRect(zx0, zy0, zw, zh); c.fillRect(kp, zy0, 5 * s, zh); c.fillRect(kp + 5 * s, zy0 + zh / 2 - 2 * s, zw - 6 * s, 4 * s); // Kolbenstange etwa so lang wie der Zylinder
      if (art === 'einfach') { c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(kp + 8 * s + k * (zx0 + zw - kp - 10 * s) / 8, zy0 + zh / 2 + (k % 2 ? -8 : 8) * s); c.stroke(); }
      const ltg = (xz, xv, yk) => { c.beginPath(); c.moveTo(xz, zy0 + zh); c.lineTo(xz, yk); c.lineTo(xv, yk); c.lineTo(xv, vy0); c.stroke(); };
      if (art === 'doppelt') { ltg(zx0 + 10 * s, X(1, .25), vy0 - 30 * s); ltg(zx0 + zw - 10 * s, X(1, .75), vy0 - 18 * s);
        // Drosselrückschlagventil (Abluftdrosselung): einstellbare Drossel, parallel dazu ein Rückschlagventil, das zum Zylinder hin frei durchlässt
        const drv = (x0, y) => { const hh = 15 * s, xr = x0 + 15 * s; c.fillStyle = M.farbe('surface'); c.fillRect(x0 - 3 * s, y - hh + 1, 6 * s, 2 * hh - 2); c.fillStyle = ink; c.lineWidth = Math.max(1.2, 1.3 * s);
          c.beginPath(); c.moveTo(x0, y - hh); c.lineTo(x0, y + hh); c.stroke();
          c.beginPath(); c.arc(x0 - 9 * s, y, 7.4 * s, -.75, .75); c.stroke(); c.beginPath(); c.arc(x0 + 9 * s, y, 7.4 * s, Math.PI - .75, Math.PI + .75); c.stroke(); /* Drossel: Verengung der Leitung */
          c.beginPath(); c.moveTo(x0 - 8 * s, y + 8 * s); c.lineTo(x0 + 6 * s, y - 6 * s); c.stroke(); c.beginPath(); c.moveTo(x0 + 8.5 * s, y - 8.5 * s); c.lineTo(x0 + 3 * s, y - 6.5 * s); c.lineTo(x0 + 6.5 * s, y - 3 * s); c.closePath(); c.fill(); /* Pfeil: einstellbar */
          c.beginPath(); c.moveTo(x0, y - hh + 3 * s); c.lineTo(xr, y - hh + 3 * s); c.lineTo(xr, y - 4 * s); c.moveTo(xr, y + 5 * s); c.lineTo(xr, y + hh - 3 * s); c.lineTo(x0, y + hh - 3 * s); c.stroke();
          c.beginPath(); c.moveTo(xr - 5 * s, y - 2 * s); c.lineTo(xr, y + 5 * s); c.lineTo(xr + 5 * s, y - 2 * s); c.stroke(); c.beginPath(); c.arc(xr, y - 2.6 * s, 3.4 * s, 0, 7); c.stroke(); /* Rückschlagventil: Kugel im Sitz */
          c.save(); c.setLineDash([5 * s, 2 * s, 1 * s, 2 * s]); c.lineWidth = 1; c.strokeRect(x0 - 11 * s, y - hh - 1 * s, 32 * s, 2 * hh + 2 * s); c.restore(); };
        drv(zx0 + 10 * s, zy0 + zh + 34 * s); drv(zx0 + zw - 10 * s, zy0 + zh + 34 * s);
        c.font = M.font(Math.max(12, 9.5 * s)); c.textAlign = 'left'; c.fillText('Drosselrück-', zx0 + zw + 15 * s, zy0 + zh + 30 * s); c.fillText('schlagventile', zx0 + zw + 15 * s, zy0 + zh + 41 * s); } else ltg(zx0 + 10 * s, X(1, .5), vy0 - 24 * s);
    });
    v.regler.append(v.titel('Schaltung'), v.wahl([['einfach', 'Einfachwirkender Zylinder + 3/2-Wegeventil'], ['doppelt', 'Doppeltwirkender Zylinder + 5/2-Wegeventil']], art, w => { art = w; rast = false; }),
      v.knopf('🟢 Taster betätigen (halten = Finger auf den Taster)', () => { gedrueckt = true; setTimeout(() => { gedrueckt = false; }, 900); }),
      v.knopf('🔒 Raststellung ein/aus', () => { rast = !rast; }),
      v.titel('Drosselrückschlagventile (Abluftdrosselung)'),
      v.slider({ label: 'Ausfahren', min: .1, max: 1, step: .05, wert: dAus, format: q => Math.round(q * 100) + ' %', onInput: q => { dAus = q; } }),
      v.slider({ label: 'Einfahren', min: .1, max: 1, step: .05, wert: dEin, format: q => Math.round(q * 100) + ' %', onInput: q => { dEin = q; } }),
      v.text('Modell: Die Kolbengeschwindigkeit ist hier vereinfacht proportional zur Drosselöffnung. Blau = Leitung bzw. Zylinderraum unter Druck; am Schalldämpfer (3) entweicht die Abluft.'));
    v.schritte([{ text: 'Einfachwirkender Zylinder: Drücke den <b>Taster</b> und lass los. Wodurch fährt der Zylinder zurück?', pruef: () => art === 'einfach' && pakete >= 1 },
      { text: 'Doppeltwirkender Zylinder mit 5/2-Wegeventil: Schiebe 3 Pakete vom Band.', pruef: () => art === 'doppelt' && pakete >= 3 },
      { text: 'Stelle mit der Drossel ein <b>langsames Ausfahren</b> und schnelles Einfahren ein. Warum ist das beim Ausschieben sinnvoll?', pruef: () => dAus <= .3 && dEin >= .8 },
      { text: 'Vergleiche Schaltplan und Bauteile: Welches Kästchen zeigt die Ruhestellung?' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Bauteil', 'Aufgabe'], [['Wartungseinheit', 'filtert die Druckluft, regelt den Druck (hier 6 bar)'], ['3/2-Wegeventil', '3 Anschlüsse, 2 Schaltstellungen – steuert einen einfachwirkenden Zylinder'], ['5/2-Wegeventil', '5 Anschlüsse, 2 Schaltstellungen – steuert einen doppeltwirkenden Zylinder'], ['Drosselrückschlagventil', 'drosselt die Luft in einer Richtung, in der anderen strömt sie frei'], ['Schalldämpfer', 'macht die ausströmende Abluft leiser']]),
      v.merke('Kraft am Kolben:', 'F = p · A. Bei 6 bar und 20 mm Kolbendurchmesser: F = 600 000 Pa · 0,000314 m² ≈ 190 N.'), v.merke('Abluftdrosselung:', 'Gedrosselt wird die ausströmende Luft – der Kolben wird dann zwischen zwei Luftpolstern eingespannt und läuft gleichmäßig.')]);
    v.intern = { zustand: () => ({ x, pakete, art }), setze: o => { ({ art = art, dAus = dAus, dEin = dEin } = o); }, druecke: b => { gedrueckt = b; } };
  }
});
})();
