// Digitales Labor – Technik: Viertakt- und Zweitaktmotor, Elektromotor, Bohrmaschinen-Führerschein, Technisches Zeichnen
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
L.FAECHER.technik = { name: 'Technik', farbe: 'var(--tec)', em: '🛠️' };
L.BEREICHE.technik = ['Motoren', 'Getriebe & Mechanik', 'Steuerungstechnik', 'Maschinen & Werkzeuge', 'Bautechnik', 'Technisches Zeichnen'];
const met = (c, x, y, w, hh, r = 3, a = '#6b7685', b = '#d5dce4', d = '#5c6673') => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(.45, b); g.addColorStop(1, d); c.fillStyle = g; L.rr(c, x, y, w, hh, r); c.fill(); };
const glatt = (a, b, x) => { const t = L.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Offscreen-Leinwand in Gerätepixeln: statische Teile nur einmal zeichnen, in der Bildschleife nur noch drawImage
const leinwand = (w, hh, mal) => { const d = devicePixelRatio || 1, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * d)); cv.height = Math.max(1, Math.ceil(hh * d)); const k = cv.getContext('2d'); k.scale(d, d); mal(k); return cv; };
// Schraffur für Schnittflächen (schmale Volllinien unter 45°)
const schraffur = (k, farbe = 'rgba(30,41,59,.3)', a = 7) => { const m = document.createElement('canvas'); m.width = m.height = a; const q = m.getContext('2d'); q.strokeStyle = farbe; q.lineWidth = 1; q.beginPath(); q.moveTo(-1, a + 1); q.lineTo(a + 1, -1); q.moveTo(-1, 1); q.lineTo(1, -1); q.moveTo(a - 1, a + 1); q.lineTo(a + 1, a - 1); q.stroke(); return k.createPattern(m, 'repeat'); };
// Kreisringsektor als Pfad (r1 innen, r2 außen, Winkel a0 … a1)
const ringPfad = (k, x, y, r1, r2, a0, a1) => { k.beginPath(); k.arc(x, y, r2, a0, a1); k.arc(x, y, r1, a1, a0, true); k.closePath(); };
// Pseudozufall mit festem Startwert (Körnung, Maserung – sieht bei jedem Neuzeichnen gleich aus)
const zufall = start => { let q = start >>> 0 || 1; return () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }; };
// Glatte Bahn durch Stützpunkte (Catmull-Rom), dicht abgetastet, mit Weglänge S – Grundlage der Strombänder; bei(i) = Weglänge am i-ten Stützpunkt
const bahn = (pts, n = 8) => { const P = [], S = [0], q = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) { const a = q(i - 1), b = q(i), e = q(i + 1), d = q(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; P.push([0, 1].map(j => .5 * (2 * b[j] + (e[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * e[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * e[j] + d[j]) * t3))); } }
  P.push(pts[pts.length - 1]); for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, S, L: S[S.length - 1], bei: i => S[Math.min(S.length - 1, i * n)] }; };
// Ort und Richtung auf der Bahn bei Weglänge t
const bahnOrt = (B, t) => { const { P, S } = B; let i = 1; while (i < S.length - 1 && S[i] < t) i++; const f = L.clamp((t - S[i - 1]) / ((S[i] - S[i - 1]) || 1), 0, 1);
  return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f, Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; };
// Teilstück der Bahn (Weglänge a … b) als Pfad
const bahnPfad = (c, B, a, b) => { const [x0, y0] = bahnOrt(B, a), [x1, y1] = bahnOrt(B, b); c.beginPath(); c.moveTo(x0, y0); for (let i = 0; i < B.S.length; i++) if (B.S[i] > a && B.S[i] < b) c.lineTo(B.P[i][0], B.P[i][1]); c.lineTo(x1, y1); };
// Strömungsband: weicher Saum, Kern mit wanderndem Strichmuster und wandernde Pfeilspitzen. I = Stärke 0 … 1, ph = zurückgelegter Weg der Strömung (für die Bewegung)
const stromBand = (c, B, a, b, frisch, I, s, ph) => { a = Math.max(0, a); b = Math.min(B.L, b); if (b - a < s * .15 || I < .02) return;
  const F = frisch ? [[59, 130, 246], [147, 197, 253], [239, 246, 255], [30, 64, 175]] : [[120, 113, 108], [196, 190, 186], [250, 250, 249], [41, 37, 36]];
  c.lineCap = 'round'; c.lineJoin = 'round'; bahnPfad(c, B, a, b);
  c.strokeStyle = M.rgba(F[0], .3 * I); c.lineWidth = s * (.2 + .3 * I); c.stroke();
  c.strokeStyle = M.rgba(F[1], .45 * I); c.lineWidth = s * (.08 + .12 * I); c.stroke();
  c.setLineDash([s * .3, s * .26]); c.lineDashOffset = a - ph; c.strokeStyle = M.rgba(F[2], .85 * I); c.lineWidth = Math.max(1.2, s * .045); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
  const ab = s * 1.05, g = s * (.1 + .06 * I);
  for (let t = a + ((ph - a) % ab + ab) % ab; t < b - s * .1; t += ab) { const al = I * Math.min(1, (t - a) / (s * .5), (b - t) / (s * .5)); if (al < .04) continue; const [x, y, w] = bahnOrt(B, t), co = Math.cos(w), si = Math.sin(w);
    const pt = (u, v) => [x + u * co - v * si, y + u * si + v * co]; c.beginPath(); for (const [u, v] of [[g * 1.1, 0], [-g * .8, -g * .85], [-g * .35, 0], [-g * .8, g * .85]]) c.lineTo(...pt(u, v)); c.closePath();
    c.fillStyle = M.rgba(F[2], .95 * al); c.fill(); c.strokeStyle = M.rgba(F[3], .7 * al); c.lineWidth = 1; c.stroke(); } };

// =====================================================================
// Verbrennungsmotor im Schnitt: Viertakt (Ventile, Nockenwelle mit halber Drehzahl) und Zweitakt (Schlitzsteuerung).
// Kolbenweg aus der Kurbeltrieb-Geometrie: y = r·cos φ + √(l² − r²·sin² φ).
// =====================================================================
L.versuch({ id: 'motor', fach: 'technik', bereich: 'Motoren', icon: '🏍️', titel: 'Viertakt- und Zweitaktmotor', jg: '7–10',
  kurz: 'Motor im Schnitt: Kolben, Pleuel, Kurbelwelle, Ventile bzw. Schlitze, Zündkerze. Die vier bzw. zwei Takte langsam oder schnell, Kurbel von Hand drehen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let schraff = null, letzterZ = null, art = 'vier', phi = 0, dreh = 12, laeuft = true, zeit = 0, ziehen = null, gesehen = new Set(), gas = [], strom = [], taktStopp = false, letzterTakt = null, kgFuell = .3, kgDruck = 0, phU = 0, phA = 0, phE = 0;
    const TAKT4 = [['1. Takt: Ansaugen', 'Einlassventil offen (es öffnet schon kurz vor dem oberen Totpunkt). Der Kolben geht nach unten und saugt Kraftstoff-Luft-Gemisch an.'], ['2. Takt: Verdichten', 'Das Einlassventil schließt kurz nach dem unteren Totpunkt. Beide Ventile zu, der Kolben geht nach oben und presst das Gemisch zusammen.'], ['3. Takt: Arbeiten', 'Kurz vor dem oberen Totpunkt zündet die Zündkerze: das Gemisch verbrennt, das heiße Gas drückt den Kolben nach unten. Kurz vor dem unteren Totpunkt öffnet der Auslass.'], ['4. Takt: Ausstoßen', 'Auslassventil offen, der Kolben geht nach oben und schiebt die Abgase hinaus. Am oberen Totpunkt sind kurz beide Ventile offen (Ventilüberschneidung).']];
    // Steuerzeiten (Kurbelwinkel, 0° = OT vor dem Ansaugen): Einlass öffnet 10° vor OT, schließt 40° nach UT; Auslass öffnet 40° vor UT, schließt 10° nach OT. Öffnungsdauer je 230°.
    const EIN_AUF = 710, AUS_AUF = 500, DAUER = 230, ventilHub = (p, auf) => { const d = ((p - auf) % 720 + 720) % 720; return d < DAUER ? Math.sin(d / DAUER * Math.PI) : 0; };
    const nockLage = auf => Math.PI / 2 - ((auf + DAUER / 2) % 720) / 2 * Math.PI / 180; /* Nockenspitze zeigt beim größten Ventilhub nach unten zum Stößel */
    const geo = () => { const s = Math.min(C.h / 15, C.w / 16), cx = C.w * .36, kw = s * 2.6, r = s * 1.15, l = s * 3.6, cyK = C.h * .76; return { s, cx, kw, r, l, cyK, oben: cyK - r - l - s * .12 }; }; // kleiner Brennraum: Verdichtung etwa 9 : 1
    v.zeiger(C.cv, { down: p => { const G = geo(); if (Math.hypot(p.x - G.cx, p.y - G.cyK) < G.s * 3) { ziehen = { w: Math.atan2(p.x - G.cx, -(p.y - G.cyK)) }; laeuft = false; } },
      move: p => { if (!ziehen) return; const G = geo(), w = Math.atan2(p.x - G.cx, -(p.y - G.cyK)); let d = w - ziehen.w; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d > 0) phi = (phi + d * 180 / Math.PI) % 720; ziehen.w = w; }, up: () => { ziehen = null; } });
    v.loop(dt => { zeit += dt; const G = geo(), W = C.w, Hh = C.h, s = G.s; c.clearRect(0, 0, W, Hh);
      if (laeuft) phi = (phi + Math.max(0, dt) * dreh * 6) % 720; // dreh in U/min → Grad pro Sekunde
      const per = art === 'vier' ? 720 : 360, p = phi % per, kw = (phi % 360) * Math.PI / 180;
      const kolben = G.cyK - (G.r * Math.cos(kw) + Math.sqrt(G.l ** 2 - (G.r * Math.sin(kw)) ** 2)), pinX = G.cx + G.r * Math.sin(kw), pinY = G.cyK - G.r * Math.cos(kw);
      const zylOben = G.oben, hub = 2 * G.r, kh = art === 'zwei' ? hub + s * .8 : s * 1.1, otY = G.cyK - G.r - G.l; // Zweitakt: langes Kolbenhemd deckt im OT Auslass und Überströmschlitz ab // Kolbenoberkante im OT
      // Hintergrund
      M.schemaFlaeche(c, W, Hh, { ton: 'tec' });
      // Phase bestimmen
      let takt, ein = 0, aus = 0, zuend = false, gasF = null;
      if (art === 'vier') { takt = Math.floor(p / 180); ein = ventilHub(p, EIN_AUF); aus = ventilHub(p, AUS_AUF); zuend = p > 352 && p < 372; /* Zündung kurz vor OT */
        gasF = takt === 0 ? [96, 165, 250, .25 + .3 * p / 180] : takt === 1 ? [96, 165, 250, .55 + .35 * (p - 180) / 180] : takt === 2 ? [251, 146 - 60 * (p - 360) / 180, 60, .85 - .4 * (p - 360) / 180] : [148, 163, 184, .45 - .25 * (p - 540) / 180]; }
      // Zweitakt: Schlitze werden vom Kolben gesteuert (Lage der Schlitze in der Zylinderwand)
      const ausY = otY + hub * .55, uebY = otY + hub * .72, inY = otY + kh + s * .25; // Steuerzeiten: Auslass öffnet ≈ 90° n. OT, Überströmen ≈ 110° n. OT, Einlass ≈ ±55° um OT
      const ausOffen = art === 'zwei' && kolben > ausY + s * .05, uebOffen = art === 'zwei' && kolben > uebY + s * .05, einOffen = art === 'zwei' && kolben + kh < inY + s * .3;
      // Zweitakt-Gaswechsel aus dem Kurbelwinkel: Öffnungsgrad der Schlitze (0 … 1), Spülfortschritt sp (Frischgasfront im Zylinder), Füllung und Vorverdichtung im Kurbelgehäuse
      let sp = 0, fu = 0, fa = 0, fe = 0;
      if (art === 'zwei') { const winkelBei = y => { let lo = 0, hi = 180; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, w = m * Math.PI / 180; if (G.cyK - (G.r * Math.cos(w) + Math.sqrt(G.l ** 2 - (G.r * Math.sin(w)) ** 2)) < y) lo = m; else hi = m; } return lo; }; /* Kurbelwinkel (0 … 180°), bei dem die Kolbenoberkante die Höhe y erreicht */
        const pU = winkelBei(uebY + s * .05), pA = winkelBei(ausY + s * .05), pI = winkelBei(inY + s * .3 - kh);
        fu = uebOffen ? L.clamp((kolben - uebY) / (s * .6), 0, 1) : 0; fa = ausOffen ? L.clamp((kolben - ausY) / (s * .65), 0, 1) : 0; fe = einOffen ? L.clamp((inY + s * .55 - kolben - kh) / (s * .55), .15, 1) : 0;
        sp = p >= pU && p <= 360 - pA ? glatt(pU, 368 - pU, p) : 0; /* Front wandert, solange der Auslass offen ist; kurz vor Auslass-Schluss ist der Zylinder gespült */
        const q = (p + pI) % 360; /* q = 0: Einlass öffnet */
        kgFuell = q < 2 * pI ? .3 + .7 * glatt(0, 2 * pI, q) : q < pU + pI ? 1 : 1 - .7 * glatt(pU + pI, 205 + pI, q);
        kgDruck = q >= 2 * pI && q < pU + pI ? glatt(2 * pI, pU + pI, q) : q >= pU + pI ? 1 - glatt(pU + pI, 200 + pI, q) : 0; }
      if (art !== 'vier') { takt = p < 180 ? 0 : 1; aus = ausOffen ? 1 : 0; ein = uebOffen ? 1 : 0; zuend = p > 352 || p < 6;
        const m = sp * sp; /* Spülung: Zylinderfüllung geht von Abgas (grau) zu Frischgas (blau) über */
        gasF = !ausOffen && p < 180 ? [251, 140 - p * .4, 60, .85 - p / 400] : !ausOffen ? [96, 165, 250, .5 + .4 * (p - 180) / 180] : sp > 0 ? [148 - 52 * m, 163 + 2 * m, 184 + 66 * m, .5 + .18 * m] : [148, 163, 184, .5]; } // φ = 0: oberer Totpunkt (Zündung); 0–180° abwärts, 180–360° aufwärts
      if (laeuft && taktStopp && letzterTakt != null && takt !== letzterTakt) { laeuft = false; L.toast('⏸ ' + (art === 'vier' ? TAKT4[takt][0] : ['Takt: Kolben abwärts (Arbeiten, Überströmen)', 'Takt: Kolben aufwärts (Verdichten, Ansaugen)'][takt]) + ' – weiter mit ▶', 3000); }
      letzterTakt = takt; letzterZ = { p, takt, ein: +ein.toFixed(2), aus: +aus.toFixed(2), zuend, ausOffen, uebOffen, einOffen, kolbenRel: +((kolben - otY) / hub).toFixed(3), nocke: +((phi / 2) % 360).toFixed(1) }; // für Tests
      gesehen.add(art + ':' + takt);
      // ---------- Zeichnung: Motor im Längsschnitt (Schnittflächen der Gussteile schraffiert, Hohlräume dunkel) ----------
      const vier = art === 'vier', zx0 = G.cx - G.kw / 2 - s * .45, zx1 = G.cx + G.kw / 2 + s * .45, bx0 = G.cx - G.kw / 2, bx1 = G.cx + G.kw / 2;
      const gy0 = zylOben - s * .2, gy1 = kolben, blockU = G.cyK - s * (vier ? 1.25 : .75), RG = G.r + s * .9, INNEN = '#1c2431', KONTUR = 'rgba(15,23,42,.62)';
      if (!schraff) { const m = document.createElement('canvas'); m.width = m.height = 7; const k = m.getContext('2d'); k.strokeStyle = 'rgba(30,41,59,.26)'; k.lineWidth = 1; k.beginPath(); k.moveTo(-1, 8); k.lineTo(8, -1); k.moveTo(-1, 1); k.lineTo(1, -1); k.moveTo(6, 8); k.lineTo(8, 6); k.stroke(); schraff = c.createPattern(m, 'repeat'); }
      const guss = (pfade, f) => { c.lineJoin = 'round'; c.strokeStyle = KONTUR; c.lineWidth = 2.4; pfade.forEach(pf => { pf(); c.stroke(); }); pfade.forEach(pf => { pf(); c.fillStyle = f; c.fill(); c.fillStyle = schraff; c.fill(); }); }; /* Schnittfläche: erst alle Konturen, dann alle Flächen – so entstehen keine Nähte zwischen Teilformen */
      const hohl = (pfade, f = INNEN) => pfade.forEach(pf => { pf(); c.fillStyle = f; c.fill(); });
      const stahl = (x0, y0, x1, y1, a = '#566171', b = '#d3dae2', d = '#465060') => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(.42, b); g.addColorStop(1, d); return g; };
      const kreisP = (x, y, r) => () => { c.beginPath(); c.arc(x, y, r, 0, 7); };
      // Kurbelgehäuse: beim Viertakter mit Ölwanne, beim Zweitakter dicht – dort wird das Frischgas vorverdichtet
      guss([kreisP(G.cx, G.cyK, RG + s * .36), ...(vier ? [() => L.rr(c, G.cx - s * 1.95, G.cyK + s * 1.15, s * 3.9, s * 1.45, s * .32)] : [])], '#98a3b1');
      hohl([kreisP(G.cx, G.cyK, RG), ...(vier ? [() => L.rr(c, G.cx - s * 1.62, G.cyK + s * 1.15, s * 3.24, s * 1.12, s * .2)] : [])]);
      if (vier) { c.save(); c.beginPath(); c.arc(G.cx, G.cyK, RG, 0, 7); c.rect(G.cx - s * 1.62, G.cyK + s * 1.15, s * 3.24, s * 1.12); c.clip();
        const tg = c.createRadialGradient(G.cx - s * .5, G.cyK - s * .6, s * .3, G.cx, G.cyK, RG * 1.15); tg.addColorStop(0, 'rgba(120,135,155,.16)'); tg.addColorStop(.75, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = tg; c.fillRect(G.cx - RG - s, G.cyK - RG - s, 2 * RG + 2 * s, 2 * RG + 3 * s); /* Tiefe im Hohlraum: Mitte etwas heller, Ränder dunkler */
        const oy = G.cyK + s * 1.74, og = c.createLinearGradient(0, oy, 0, G.cyK + s * 2.3); og.addColorStop(0, '#e0aa28'); og.addColorStop(.35, '#b97f12'); og.addColorStop(1, '#6e4606'); c.fillStyle = og; c.fillRect(G.cx - s * 2.2, oy, s * 4.4, s);
        const sg2 = c.createLinearGradient(G.cx - s * 1.6, 0, G.cx + s * 1.6, 0); sg2.addColorStop(0, 'rgba(255,240,190,.15)'); sg2.addColorStop(.35, 'rgba(255,246,214,.75)'); sg2.addColorStop(1, 'rgba(255,240,190,.1)'); c.fillStyle = sg2; c.fillRect(G.cx - s * 2.2, oy, s * 4.4, 2); /* Ölspiegel mit Lichtreflex */
        c.fillStyle = 'rgba(255,236,170,.18)'; c.beginPath(); c.ellipse(G.cx - s * .5, oy + s * .14, s * .7, s * .05, 0, 0, 7); c.fill(); c.restore(); }
      else { c.fillStyle = M.rgba([96 - 37 * kgDruck, 165 - 35 * kgDruck, 250 - 4 * kgDruck], .08 + .42 * kgFuell + .1 * kgDruck); c.beginPath(); c.arc(G.cx, G.cyK, RG, 0, 7); c.fill(); } /* Kurbelgehäuse füllt sich bei offenem Einlass, wird beim Abwärtsgang vorverdichtet (kräftigeres Blau) und gibt das Frischgas beim Überströmen ab */
      // Kurbelwelle: Kurbelwange mit Gegengewicht (dreht sich), Wellenzapfen in der Mitte
      { const RW = s * 1.6; c.save(); c.translate(G.cx, G.cyK); c.rotate(kw); c.beginPath(); c.arc(0, -G.r, s * .46, Math.PI, 0); c.lineTo(s * .62, s * .1); c.arc(0, 0, RW, .38, Math.PI - .38); c.lineTo(-s * .62, s * .1); c.closePath();
        const wg = c.createRadialGradient(-s * .4, -s * .5, s * .2, 0, 0, RW * 1.1); wg.addColorStop(0, '#8b96a6'); wg.addColorStop(1, '#3b4555'); c.fillStyle = wg; c.fill(); c.strokeStyle = 'rgba(10,15,25,.75)'; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, RW - s * .13, .52, Math.PI - .52); c.stroke(); c.restore();
        c.fillStyle = stahl(G.cx - s * .34, G.cyK - s * .34, G.cx + s * .34, G.cyK + s * .34); c.beginPath(); c.arc(G.cx, G.cyK, s * .34, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,15,25,.7)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#2b3442'; c.beginPath(); c.arc(G.cx, G.cyK, s * .07, 0, 7); c.fill(); }
      // Zweitakt: Stutzen für Auslass und Einlass (rechts); der Überströmkanal (links) wird mit der Zylinderwand gegossen, siehe unten
      if (!vier) { guss([() => L.rr(c, zx1 - s * .2, ausY - s * .22, s * .78, inY + s * .77 - (ausY - s * .22), s * .16)], '#a3adba');
        for (const py of [ausY - s * .16, ausY + s * .65, inY - s * .16, inY + s * .55]) { c.fillStyle = stahl(0, py, 0, py + s * .16, '#7d8897', '#c6ced7', '#5d6878'); c.fillRect(zx1 + s * .5, py, s * 1.68, s * .16); c.strokeStyle = KONTUR; c.lineWidth = 1; c.strokeRect(zx1 + s * .5, py, s * 1.68, s * .16); } }
      // Zylinder: Laufbuchse im Schnitt mit angegossenen Kühlrippen
      c.fillStyle = INNEN; c.fillRect(bx0, gy0, G.kw, blockU - gy0 + 1);
      const wand = sg => () => { const xi = G.cx + sg * G.kw / 2, xa = xi + sg * s * .45, xf = xa + sg * s * 1.02, n = vier ? 5 : 2; c.beginPath(); c.moveTo(xi, gy0); c.lineTo(xa, gy0);
        for (let i = 0; i < n; i++) { const yf = zylOben + s * .28 + i * s * .62; c.lineTo(xa, yf); c.lineTo(xf - sg * s * .12, yf + s * .03); c.quadraticCurveTo(xf, yf + s * .13, xf - sg * s * .12, yf + s * .23); c.lineTo(xa, yf + s * .26); }
        c.lineTo(xa, blockU); c.lineTo(xi, blockU); c.closePath(); };
      // Zweitakt: Überströmkanal als gerundeter Gusskanal links neben der Laufbuchse. Unten offen zum Kurbelgehäuse, oben Überströmschlitz,
      // dessen Oberkante (Steuerkante) der Kolben freigibt; die Mündung ist steil nach oben gerichtet – zur Wand gegenüber dem Auslass (Umkehrspülung)
      const xo = G.cx - s * 2.85, xi = G.cx - s * 2.2, xe = xo - s * .28, RO = RG + s * .36, aE1 = Math.PI * 5 / 6, aE2 = Math.PI + Math.asin(s * .35 / RG), aQ = 2.18;
      const huelle = () => { c.beginPath(); c.moveTo(zx0 + s * .2, uebY - s * .42); c.lineTo(zx0, uebY - s * .42); c.bezierCurveTo(zx0 - s * .7, uebY - s * .42, xe, uebY - s * .25, xe, uebY + s * .55); c.lineTo(xe, G.cyK + s * .1);
        c.bezierCurveTo(xe, G.cyK + s * 1.05, G.cx - s * 1.87, G.cyK + s * 1.63, G.cx + RO * Math.cos(aQ), G.cyK + RO * Math.sin(aQ));
        c.arc(G.cx, G.cyK, RG + 1.5, aQ, aE2); c.lineTo(zx0, blockU); c.lineTo(zx0 + s * .2, blockU - s * .1); c.closePath(); }; /* innen am Kurbelgehäuse entlang, dann schräg zur Unterkante der Laufbuchse */
      guss([wand(-1), wand(1), ...(vier ? [] : [huelle])], '#aab4c0');
      let zb = null;
      if (!vier) { const K = new Path2D(), KW = new Path2D(), E1 = [G.cx + RG * Math.cos(aE1), G.cyK + RG * Math.sin(aE1)], E2 = [G.cx + RG * Math.cos(aE2), G.cyK + RG * Math.sin(aE2)];
        const aussen = P => { P.bezierCurveTo(G.cx - s * 2.25, G.cyK + s * 1.05, xo, G.cyK + s * .7, xo, G.cyK); P.lineTo(xo, uebY + s * 1.3); P.bezierCurveTo(xo, uebY + s * .3, bx0 - s * .45, uebY + s * .54, bx0, uebY); };
        const innen = P => { P.bezierCurveTo(bx0 - s * .32, uebY + s * .98, xi, uebY + s * 1.3, xi, uebY + s * 1.7); P.lineTo(xi, G.cyK - s * .75); P.quadraticCurveTo(xi, G.cyK - s * .42, E2[0], E2[1]); };
        K.moveTo(...E1); aussen(K); K.lineTo(bx0, uebY + s * .6); innen(K); K.arc(G.cx, G.cyK, RG, aE2, aE1, true); K.closePath();
        KW.moveTo(...E1); aussen(KW); KW.moveTo(bx0, uebY + s * .6); innen(KW); /* nur die Kanalwände (ohne Mündungen) */
        c.fillStyle = INNEN; c.fill(K); c.fillStyle = M.rgba([96 - 37 * kgDruck, 165 - 35 * kgDruck, 250 - 4 * kgDruck], .08 + .42 * kgFuell + .1 * kgDruck); c.fill(K);
        c.save(); c.clip(K); const kg = c.createLinearGradient(xo, 0, xi + s * .5, 0); kg.addColorStop(0, 'rgba(2,6,23,.38)'); kg.addColorStop(.5, 'rgba(255,255,255,.06)'); kg.addColorStop(1, 'rgba(2,6,23,.22)'); c.fillStyle = kg; c.fill(K);
        c.strokeStyle = 'rgba(2,6,23,.45)'; c.lineWidth = s * .22; c.stroke(KW); c.strokeStyle = 'rgba(2,6,23,.3)'; c.lineWidth = s * .09; c.stroke(KW); c.restore(); /* Innenschatten an den Kanalwänden */
        c.strokeStyle = KONTUR; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke(KW);
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx0 - s * .2, uebY + s * .1); c.lineTo(bx0 + .5, uebY + .5); c.stroke(); /* Steuerkante */
        // Bahnen der Strömung: Überströmen (Kurbelgehäuse → Kanal → Mündung → an der Wand gegenüber dem Auslass hoch → am Zylinderkopf umlenken → zum Auslass), Vorauslass, Einlass
        const ym = (uebY + L.clamp(kolben, uebY, uebY + s * .6)) / 2, xL = bx0 + s * .48, xR = bx1 - s * .48, cm = (xo + xi) / 2, dw = .87;
        const BU = bahn([[G.cx - s * 1.6, G.cyK + s * .95], [G.cx - s * 2.35, G.cyK + s * .4], [cm, G.cyK - s * .45], [cm, uebY + s * 1.75], [G.cx - s * 2.3, uebY + s * 1.05], [zx0, ym + s * .37], [bx0, ym],
          [bx0 + Math.cos(dw) * s * .45, ym - Math.sin(dw) * s * .45], [xL, uebY - s * .75], [bx0 + s * .85, gy0 + s * .42], [G.cx + s * .2, gy0 + s * .36], [xR - s * .1, gy0 + s * .5], [xR, gy0 + s * 1.15], [xR - s * .05, ausY - s * .1],
          [bx1 - s * .1, ausY + s * .25], [bx1 + s * .7, ausY + s * .33], [zx1 + s * 2.25, ausY + s * .33]]);
        const aM = (ausY + L.clamp(kolben, ausY, ausY + s * .65)) / 2, yM = Math.min((gy0 + kolben) / 2, aM - s * .3);
        const BV = bahn([[G.cx - s * .55, yM], [G.cx + s * .35, yM - s * .05], [bx1 - s * .4, aM - s * .1], [bx1 + s * .3, aM + s * .05], [bx1 + s * 1.2, ausY + s * .33], [zx1 + s * 2.25, ausY + s * .33]]);
        const BE = bahn([[zx1 + s * 2.25, inY + s * .27], [bx1 + s * .6, inY + s * .27], [bx1 - s * .25, inY + s * .45], [G.cx + s * .55, inY + s * .95], [G.cx + s * .45, inY + s * 1.25]]);
        const KL = new Path2D(); KL.addPath(K); KL.moveTo(G.cx + RG, G.cyK); KL.arc(G.cx, G.cyK, RG, 0, 2 * Math.PI); KL.rect(bx0, gy0, G.kw, blockU - gy0 + s); KL.rect(bx1 - 1, ausY, s * 2.63 + 1, s * .65); KL.rect(bx1 - 1, inY, s * 2.63 + 1, s * .55);
        zb = { BU, BV, BE, KL, Lk: BU.bei(6), Lg: BU.bei(9), Lp: BU.bei(14) }; zb.Lf = zb.Lk + s * .6 + sp * (zb.Lp - zb.Lk - s * .6); }
      // Gas im Brennraum
      c.fillStyle = M.rgba(gasF.slice(0, 3), gasF[3]); c.fillRect(bx0, gy0, G.kw, gy1 - gy0);
      if (zuend || (vier ? (p > 360 && p < 400) : p < 30)) { c.save(); c.beginPath(); c.rect(bx0, gy0, G.kw, gy1 - gy0); c.clip(); M.leuchten(c, G.cx, gy0 + s * .3, G.kw * .9, [255, 200, 80], .9); c.restore(); }
      // Zweitakt-Spülung: Frischgaszunge wächst von der Überströmmündung an der Wand gegenüber dem Auslass hoch, um den Zylinderkopf herum zum Auslass (weiche Front)
      if (zb && sp > 0 && gy1 > gy0) { c.save(); c.beginPath(); c.rect(bx0, gy0, G.kw, gy1 - gy0); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round'; bahnPfad(c, zb.BU, zb.Lk - s * .3, zb.Lf);
        const al = 1 - .55 * sp ** 3; for (const [br, a] of [[1.9, .13], [1.4, .16], [.95, .2], [.5, .24]]) { c.strokeStyle = M.rgba([96, 165, 250], a * al); c.lineWidth = s * br; c.stroke(); } c.restore(); }
      // Gasteilchen
      if (Math.random() < .6) gas.push({ x: G.cx + (Math.random() - .5) * G.kw * .9, y: gy0 + Math.random() * Math.max(4, gy1 - gy0), vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, leb: 1.2 });
      gas.forEach(g => { g.x += g.vx * dt; g.y += g.vy * dt; g.leb -= dt; }); gas = gas.filter(g => g.leb > 0 && g.y > gy0 - s && g.y < gy1); c.fillStyle = 'rgba(255,255,255,.55)'; gas.forEach(g => { c.beginPath(); c.arc(g.x, g.y, 1.6, 0, 7); c.fill(); });
      const marke = (txt, x, y, an) => { c.fillStyle = an ? '#2563eb' : L.farbe('muted'); c.font = (an ? '700 ' : '') + '12px Segoe UI'; c.textAlign = 'center'; c.fillText(txt, x, y); };
      if (vier) {
        const vx1 = G.cx - G.kw * .26, vx2 = G.cx + G.kw * .26, vy = gy0, kopfO = vy - s * 2.3;
        // Ventildeckel (Haube über dem Ventiltrieb), Zylinderkopf mit Ansaugrohr (links) und Auspuffkrümmer (rechts)
        guss([() => L.rr(c, zx0 + s * .05, kopfO - s * 1.98, zx1 - zx0 - s * .1, s * 2.2, s * .55)], '#8d98a6'); hohl([() => L.rr(c, zx0 + s * .21, kopfO - s * 1.82, zx1 - zx0 - s * .42, s * 1.95, s * .42)]);
        for (const sg of [-1, 1]) { const xr = sg < 0 ? zx0 - s * 1.6 : zx1 + s * .12; for (const py of [vy - s * 1.91, vy - s * 1.02]) { c.fillStyle = stahl(0, py, 0, py + s * .16, '#7d8897', '#c6ced7', '#5d6878'); c.fillRect(xr, py, s * 1.48, s * .16); c.strokeStyle = KONTUR; c.lineWidth = 1; c.strokeRect(xr, py, s * 1.48, s * .16); } }
        guss([() => L.rr(c, zx0 - s * .12, kopfO, zx1 - zx0 + s * .24, vy - kopfO, s * .16)], '#b3bcc7');
        const kanal = (sg, xv, offen, fr) => { const xo = sg < 0 ? zx0 - s * 1.6 : zx1 + s * 1.6, xk = sg < 0 ? zx0 - s * .12 : zx1 + s * .12; c.beginPath(); c.moveTo(xo, vy - s * 1.75); c.lineTo(xk, vy - s * 1.75); c.quadraticCurveTo(xv - sg * .3 * s, vy - s * 1.7, xv - sg * .36 * s, vy); c.lineTo(xv + sg * .36 * s, vy); c.quadraticCurveTo(xv + sg * .4 * s, vy - s * 1, xk, vy - s * 1.02); c.lineTo(xo, vy - s * 1.02); c.closePath(); /* Krümmer: Außenbogen zur fernen, Innenbogen zur nahen Kante des Ventilsitzes */
          c.fillStyle = INNEN; c.fill(); c.fillStyle = M.rgba(fr, offen ? .6 : .3); c.fill();
          const kg = c.createLinearGradient(0, vy - s * 1.75, 0, vy); kg.addColorStop(0, 'rgba(2,6,23,.32)'); kg.addColorStop(.3, 'rgba(255,255,255,.07)'); kg.addColorStop(.6, 'rgba(2,6,23,0)'); kg.addColorStop(1, 'rgba(2,6,23,.3)'); c.fillStyle = kg; c.fill(); /* Rundung des Kanals: Wände dunkler, Mitte heller */
          c.strokeStyle = KONTUR; c.lineWidth = 1.2; c.stroke(); };
        kanal(-1, vx1, ein > .1, [96, 165, 250]); kanal(1, vx2, aus > .1, [148, 163, 184]);
        // Nockenwelle (halbe Kurbelwellendrehzahl): Nocke drückt über den Tassenstößel das Ventil auf. Nockenform passt zum Ventilhub (Öffnungsdauer 230° Kurbelwinkel = 115° Nockenwinkel).
        const nw = phi / 2 * Math.PI / 180, nh = s * .42, rb = s * .24, ny = kopfO - s * 1.05;
        [[vx1, ein, nockLage(EIN_AUF), '#2563eb'], [vx2, aus, nockLage(AUS_AUF), '#64748b']].forEach(([x, hub2, o, f]) => { const off = hub2 * nh, lob = nw + o, yT = ny + rb + off;
          c.fillStyle = INNEN; c.fillRect(x - s * .4, kopfO - 1, s * .8, s * .36); /* Federsitz: Tasche im Zylinderkopf */
          c.fillStyle = '#6f7a88'; c.fillRect(x - s * .15, kopfO + s * .35, s * .3, s * .6); /* Ventilführung */
          c.fillStyle = stahl(x - s * .08, 0, x + s * .08, 0, '#8a94a2', '#f1f4f7', '#7a8492'); c.fillRect(x - s * .075, yT + s * .3, s * .15, vy + off - yT - s * .5); /* Ventilschaft */
          c.beginPath(); c.moveTo(x - s * .42, vy + off); c.lineTo(x + s * .42, vy + off); c.lineTo(x + s * .42, vy - s * .05 + off); c.quadraticCurveTo(x + s * .12, vy - s * .1 + off, x + s * .075, vy - s * .36 + off); c.lineTo(x - s * .075, vy - s * .36 + off); c.quadraticCurveTo(x - s * .12, vy - s * .1 + off, x - s * .42, vy - s * .05 + off); c.closePath(); c.fillStyle = f; c.fill(); { const vg = c.createLinearGradient(x - s * .42, 0, x + s * .42, 0); vg.addColorStop(0, 'rgba(15,23,42,.35)'); vg.addColorStop(.38, 'rgba(255,255,255,.32)'); vg.addColorStop(1, 'rgba(15,23,42,.4)'); c.fillStyle = vg; c.fill(); } c.strokeStyle = 'rgba(10,15,25,.7)'; c.lineWidth = 1; c.stroke(); /* Ventilteller (Farbe = Einlass/Auslass), gewölbt schattiert */
          c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - s * .36, vy + off - s * .045, s * .72, 1.5);
          const yR = yT + s * .56, yF = kopfO + s * .32; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [fb, br] of [['#3d4756', 3.4], ['#c9d0d9', 1.5]]) { c.strokeStyle = fb; c.lineWidth = br; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + (i % 2 ? .3 : -.3) * s, yF - i * (yF - yR) / 8); c.stroke(); } c.lineCap = 'butt'; /* Ventilfeder zwischen Kopf und Federteller */
          c.fillStyle = stahl(x - s * .4, 0, x + s * .4, 0); c.fillRect(x - s * .4, yT + s * .46, s * .8, s * .1); /* Federteller */
          c.fillStyle = stahl(x - s * .34, 0, x + s * .34, 0, '#8a94a2', '#f4f6f8', '#7a8492'); L.rr(c, x - s * .34, yT, s * .68, s * .34, 3); c.fill(); c.strokeStyle = 'rgba(10,15,25,.6)'; c.lineWidth = 1; c.stroke(); /* Tassenstößel */
          c.save(); c.translate(x, ny); c.beginPath(); for (let k = 0; k <= 72; k++) { const th = k / 72 * 2 * Math.PI; let d = Math.atan2(Math.sin(th - lob), Math.cos(th - lob)) * 180 / Math.PI; const r = rb + (Math.abs(d) < DAUER / 4 ? nh * Math.cos(d * Math.PI / (DAUER / 2)) : 0); k ? c.lineTo(Math.cos(th) * r, Math.sin(th) * r) : c.moveTo(Math.cos(th) * r, Math.sin(th) * r); } c.closePath();
          const ng = c.createRadialGradient(-rb * .3, -rb * .3, 1, 0, 0, rb + nh); ng.addColorStop(0, '#cdd4dc'); ng.addColorStop(1, '#4b5563'); c.fillStyle = ng; c.fill(); c.strokeStyle = 'rgba(10,15,25,.75)'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#1f2733'; c.beginPath(); c.arc(0, 0, s * .1, 0, 7); c.fill(); c.restore(); });
        marke(ein > .1 ? 'Einlass offen' : 'Einlass', zx0 - s * .95, vy - s * .86 + 15, ein > .1); marke(aus > .1 ? 'Auslass offen' : 'Auslass', zx1 + s * .95, vy - s * .86 + 15, aus > .1); marke('Nockenwellen (halbe Drehzahl)', G.cx, kopfO - s * 1.98 - 9, false);
      } else {
        // Zweitakt: Zylinderkopf mit Kühlrippen; Auslass- und Überströmschlitz in der Zylinderwand, Einlass ins Kurbelgehäuse (alle vom Kolben gesteuert)
        guss([...[-1.3, -.72, .72, 1.3].map(fx => () => L.rr(c, G.cx + fx * s - s * .11, zylOben - s * 1.72, s * .22, s * .7, s * .1)), () => L.rr(c, zx0 - s * .12, zylOben - s * 1.2, zx1 - zx0 + s * .24, s * 1, s * .2)], '#b3bcc7');
        const schlitz = (x, y, w, hh, fr, offen) => { c.fillStyle = INNEN; c.fillRect(x, y, w, hh); c.fillStyle = M.rgba(fr, offen ? .8 : .38); c.fillRect(x, y, w, hh); };
        schlitz(zx1 - s * .45, ausY, s * 2.63, s * .65, [148, 163, 184], ausOffen); schlitz(zx1 - s * .45, inY, s * 2.63, s * .55, [96, 165, 250], einOffen);
        marke(ausOffen ? 'Auslass offen' : 'Auslass', zx1 + s * 1.5, ausY - s * .16 - 7, ausOffen); marke(einOffen ? 'Einlass offen' : 'Einlass', zx1 + s * 1.5, inY + s * .71 + 16, einOffen);
        c.textAlign = 'right'; c.font = (uebOffen ? '700 ' : '') + '12px Segoe UI'; c.fillStyle = uebOffen ? '#2563eb' : L.farbe('muted'); c.fillText(uebOffen ? 'Überströmen!' : 'Überström-', xe - s * .2, uebY + s * .25); if (!uebOffen) c.fillText('kanal', xe - s * .2, uebY + s * .25 + 14); c.textAlign = 'center';
      }
      // Strömung: Teilchen laufen entlang der Kanäle, solange Ventile bzw. Schlitze offen sind
      const neuStrom = (pts, frisch, tag) => strom.push({ pts, t: 0, frisch, tag, sp: .7 + Math.random() * .4 });
      const offen = { ein: vier ? ein > .1 : einOffen, aus: vier ? aus > .1 : ausOffen, ueb: uebOffen }; // geschlossene Öffnung stoppt die Strömung
      const r1 = () => Math.random() - .5;
      if (vier) { const vx1 = G.cx - G.kw * .26, vx2 = G.cx + G.kw * .26, vy = zylOben - s * .2;
        if (ein > .25 && Math.random() < .5) neuStrom([[vx1 - s * 2.2, vy - s * 1.45 + r1() * s * .4], [vx1 - s * .2, vy - s * .6], [vx1 + r1() * s * .5, vy + s * .5], [G.cx + r1() * G.kw * .7, Math.max(vy + s * .6, kolben - s * .4)]], true, 'ein');
        if (aus > .25 && Math.random() < .5) neuStrom([[G.cx + r1() * G.kw * .7, kolben - s * .3], [vx2 + r1() * s * .4, vy + s * .3], [vx2 + s * .2, vy - s * .6], [vx2 + s * 2.2, vy - s * 1.45 + r1() * s * .4], [vx2 + s * 3.4, vy - s * 2.1]], false, 'aus'); }
      else if (zb) { /* Zweitakt: Strömungsbänder, Stärke je nach Öffnung der Schlitze */
        const w = Math.max(0, dt) * s * (1.3 + dreh / 40); phU += w; phA += w * 1.25; phE += w * .9;
        c.save(); c.clip(zb.KL);
        stromBand(c, zb.BE, 0, zb.BE.L, true, fe, s, phE); /* Einlass: Frischgas ins Kurbelgehäuse */
        if (fa > 0) stromBand(c, zb.BV, 0, zb.BV.L, false, fa * (1 - sp) ** 3, s, phA); /* Vorauslass: das Abgas strömt unter Druck aus */
        if (fa > 0 && sp > 0) stromBand(c, zb.BU, zb.Lf + s * .4, zb.BU.L, false, fa * Math.min(1, sp * 5) * (.4 + .6 * (1 - sp)), s, phU); /* Abgas wird von der Frischgasfront zum Auslass geschoben */
        if (fu > 0) stromBand(c, zb.BU, 0, zb.Lf, true, Math.min(1, fu * (.6 + .5 * kgDruck)), s, phU); /* Umkehrspülung: Frischgas aus dem Kurbelgehäuse durch den Überströmkanal */
        if (fa > 0 && sp > .88) stromBand(c, zb.BU, zb.Lp, zb.BU.L, true, .4 * glatt(.88, 1, sp) * fa, s, phU); /* Spülverlust: am Ende geht etwas Frischgas mit hinaus */
        c.restore(); }
      strom.forEach(q => { q.t = Math.max(0, q.t + Math.max(0, dt) * q.sp * 1.4); }); strom = strom.filter(q => q.t < q.pts.length - 1 && (!q.tag || offen[q.tag] || q.t > q.pts.length - 2.2));
      strom.forEach(q => { const i = Math.floor(q.t), f = q.t - i, a = q.pts[i], b = q.pts[i + 1]; if (!a || !b) return; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; c.fillStyle = q.frisch ? 'rgba(37,99,235,.95)' : 'rgba(87,83,78,.95)'; c.beginPath(); c.arc(x, y, s * .095, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.stroke(); // gut sichtbar auf hellem und dunklem Grund
        c.strokeStyle = q.frisch ? 'rgba(37,99,235,.35)' : 'rgba(71,85,105,.3)'; c.lineWidth = s * .08; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (b[0] - a[0]) * .08, y - (b[1] - a[1]) * .08); c.stroke(); });
      // Zündkerze: Anschlussmutter, gerippter Keramik-Isolator, Sechskant, Gewinde, Mittel- und Masseelektrode
      const kt = vier ? zylOben - s * 2.3 : zylOben - s * 2.05, kSech = zylOben - s * 1.1;
      { c.fillStyle = stahl(G.cx - s * .09, 0, G.cx + s * .09, 0); L.rr(c, G.cx - s * .09, kt - s * .24, s * .18, s * .28, s * .05); c.fill();
        c.fillStyle = stahl(G.cx - s * .15, 0, G.cx + s * .15, 0, '#c4c9cf', '#ffffff', '#a9b0b8'); L.rr(c, G.cx - s * .15, kt, s * .3, kSech - kt + 2, s * .08); c.fill(); c.strokeStyle = 'rgba(15,23,42,.45)'; c.lineWidth = 1; c.stroke();
        c.strokeStyle = 'rgba(15,23,42,.28)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i <= 3; i++) { const ry = kt + (kSech - kt) * i / 4.6; c.moveTo(G.cx - s * .15, ry); c.lineTo(G.cx + s * .15, ry); } c.stroke();
        c.fillStyle = stahl(G.cx - s * .24, 0, G.cx + s * .24, 0, '#59616d', '#c2c9d1', '#474f5b'); c.fillRect(G.cx - s * .24, kSech, s * .48, s * .4); c.strokeStyle = 'rgba(10,15,25,.7)'; c.strokeRect(G.cx - s * .24, kSech, s * .48, s * .4); c.beginPath(); c.moveTo(G.cx - s * .08, kSech); c.lineTo(G.cx - s * .08, kSech + s * .4); c.moveTo(G.cx + s * .08, kSech); c.lineTo(G.cx + s * .08, kSech + s * .4); c.strokeStyle = 'rgba(10,15,25,.3)'; c.stroke();
        c.fillStyle = stahl(G.cx - s * .14, 0, G.cx + s * .14, 0, '#6b7280', '#cbd2d9', '#565e6a'); c.fillRect(G.cx - s * .14, kSech + s * .4, s * .28, s * .5); c.strokeStyle = 'rgba(10,15,25,.4)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 5; i++) { const gy = kSech + s * .4 + i * s * .1; c.moveTo(G.cx - s * .14, gy); c.lineTo(G.cx + s * .14, gy); } c.stroke();
        c.strokeStyle = '#3a4250'; c.lineWidth = Math.max(1.5, s * .045); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(G.cx, gy0); c.lineTo(G.cx, gy0 + s * .07); c.moveTo(G.cx + s * .12, gy0); c.lineTo(G.cx + s * .12, gy0 + s * .16); c.lineTo(G.cx - s * .02, gy0 + s * .16); c.stroke(); c.lineCap = 'butt'; }
      if (zuend) { M.leuchten(c, G.cx + s * .03, gy0 + s * .12, s * .5, [253, 224, 71], .95); c.strokeStyle = '#fef9c3'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI + zeit * 20, q = (i % 2 ? .12 : .26) * s; c.lineTo(G.cx + s * .03 + Math.cos(a) * q, gy0 + s * .12 + Math.sin(a) * q); } c.closePath(); c.stroke(); }
      // Kolben im Schnitt (Boden, Ringzone mit Kolbenringen, Hemd), Pleuelstange, Kolbenbolzen und Kurbelzapfen
      { const b = G.kw / 2 - 1, ky = kolben, ax = G.cx, ay = kolben + s * .6;
        c.beginPath(); c.moveTo(G.cx - b, ky); c.lineTo(G.cx + b, ky); c.lineTo(G.cx + b, ky + kh); c.lineTo(G.cx + b - s * .14, ky + kh); c.lineTo(G.cx + b - s * .14, ky + s * .78); c.lineTo(G.cx + b - s * .32, ky + s * .66); c.lineTo(G.cx + b - s * .32, ky + s * .3); c.lineTo(G.cx - b + s * .32, ky + s * .3); c.lineTo(G.cx - b + s * .32, ky + s * .66); c.lineTo(G.cx - b + s * .14, ky + s * .78); c.lineTo(G.cx - b + s * .14, ky + kh); c.lineTo(G.cx - b, ky + kh); c.closePath();
        c.fillStyle = stahl(G.cx - b, 0, G.cx + b, 0, '#7c8794', '#eef1f5', '#6c7683'); c.fill(); c.strokeStyle = 'rgba(10,15,25,.75)'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(G.cx - b + 2, ky + 1, 2 * b - 4, 1.5);
        c.fillStyle = '#27303d'; for (const ry of [.1, .26, .44]) { c.fillRect(G.cx - b, ky + s * ry, s * .2, s * .075); c.fillRect(G.cx + b - s * .2, ky + s * ry, s * .2, s * .075); } /* Kolbenringe: zwei Verdichtungsringe, ein Ölabstreifring */
        c.fillStyle = stahl(ax - s * .36, 0, ax + s * .36, 0, '#7c8794', '#dfe4ea', '#6c7683'); c.fillRect(G.cx - b + s * .3, ay - s * .12, 2 * b - s * .6, s * .24); /* Bolzenaugen */
        const w = Math.atan2(pinY - ay, pinX - ax), nx = -Math.sin(w), ny2 = Math.cos(w), mx = (ax + pinX) / 2, my = (ay + pinY) / 2, pg = stahl(mx - nx * s * .3, my - ny2 * s * .3, mx + nx * s * .3, my + ny2 * s * .3, '#4f5a69', '#cdd4dc', '#434d5b');
        c.beginPath(); c.moveTo(ax + nx * s * .17, ay + ny2 * s * .17); c.lineTo(pinX + nx * s * .27, pinY + ny2 * s * .27); c.lineTo(pinX - nx * s * .27, pinY - ny2 * s * .27); c.lineTo(ax - nx * s * .17, ay - ny2 * s * .17); c.closePath(); c.fillStyle = pg; c.fill(); c.strokeStyle = 'rgba(10,15,25,.75)'; c.lineWidth = 1.3; c.stroke(); /* Schaft */
        c.strokeStyle = 'rgba(15,23,42,.22)'; c.lineWidth = s * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax + (pinX - ax) * .2, ay + (pinY - ay) * .2); c.lineTo(ax + (pinX - ax) * .8, ay + (pinY - ay) * .8); c.stroke(); c.lineCap = 'butt'; /* Vertiefung des Doppel-T-Profils */
        for (const [qx, qy, qr, qi] of [[pinX, pinY, s * .46, s * .25], [ax, ay, s * .3, s * .15]]) { c.fillStyle = pg; c.beginPath(); c.arc(qx, qy, qr, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,15,25,.75)'; c.lineWidth = 1.3; c.stroke();
          const zg = c.createRadialGradient(qx - qi * .35, qy - qi * .35, 1, qx, qy, qi); zg.addColorStop(0, '#f8fafc'); zg.addColorStop(1, '#8792a0'); c.fillStyle = zg; c.beginPath(); c.arc(qx, qy, qi, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,15,25,.6)'; c.lineWidth = 1; c.stroke(); } }
      // Beschriftung der Bauteile (Hinweislinien)
      { const xL = G.cx - s * 3.5, xR = G.cx + s * 3.5, ink = L.farbe('muted');
        const hinweis = (txt, links, ty, px, py) => M.beschriftung(c, txt, px, py, links ? xL : xR, ty - 4, { leicht: true, al: links ? 'right' : 'left' }); /* Labor-Look: leichte Beschriftung mit Ankerpunkt (13 px, Halo) */
        if (vier) hinweis('Zündkerze', false, zylOben - s * 2.95, G.cx + s * .12, zylOben - s * 1.9); else hinweis('Zündkerze', false, zylOben - s * 2.2, G.cx + s * .13, zylOben - s * 1.95);
        hinweis(vier ? 'Zylinder mit Kühlrippen' : 'Zylinder', true, zylOben + s * (vier ? 1.1 : .2), zx0 - s * .2, zylOben + s * (vier ? 1.2 : .25));
        hinweis('Kolben, Kolbenringe', false, zylOben + s * (vier ? 1.4 : .35), bx1 - s * .1, kolben + s * .2);
        hinweis('Pleuelstange', true, G.cyK - s * (vier ? 1.55 : .95), (G.cx + pinX) / 2, (kolben + s * .6 + pinY) / 2);
        hinweis('Kurbelwelle', false, G.cyK + s * .75, G.cx + s * .25, G.cyK + s * .1);
        hinweis(vier ? 'Ölwanne' : 'Kurbelgehäuse', true, G.cyK + s * (vier ? 2.2 : 1.9), G.cx - s * (vier ? 1.2 : 1.45), G.cyK + s * (vier ? 2.05 : 1.6)); }
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Kurbelwelle – hier drehen', G.cx, G.cyK + RG + s * (vier ? .55 : .36) + 18);
      // Taktanzeige
      const tx = W * .66; c.textAlign = 'left';
      if (art === 'vier') { TAKT4.forEach((t, i) => { const an = i === takt; M.karte(c, tx, 40 + i * 106, W * .31, 98, { aktiv: an }); c.textAlign = 'left'; c.fillStyle = an ? M.fach() : L.farbe('text'); c.font = M.font(17, 700); c.fillText(t[0], tx + 24, 66 + i * 106); c.font = M.font(13); c.fillStyle = an ? L.farbe('text') : L.farbe('muted'); umbruch(t[1], W * .31 - 38, c).slice(0, 4).forEach((zz, k) => c.fillText(zz, tx + 24, 86 + i * 106 + k * 15)); }); }
      else { const T2 = [['Kolben abwärts: Arbeiten', 'Oben: das gezündete Gas drückt den Kolben nach unten, dann öffnet der Auslass. Unten: Frischgas im Kurbelgehäuse wird vorverdichtet und strömt durch den Überströmkanal in den Zylinder.'], ['Kolben aufwärts: Verdichten', 'Oben: Überström- und Auslassschlitz schließen, das Gemisch wird verdichtet und im oberen Totpunkt gezündet. Unten: der Einlass öffnet, Frischgas strömt ins Kurbelgehäuse.']];
        T2.forEach((t, i) => { const an = i === (p < 180 ? 0 : 1); M.karte(c, tx, 40 + i * 110, W * .31, 100, { aktiv: an }); c.textAlign = 'left'; c.fillStyle = an ? M.fach() : L.farbe('text'); c.font = M.font(17, 700); c.fillText(t[0], tx + 24, 66 + i * 110); c.font = M.font(13); c.fillStyle = an ? L.farbe('text') : L.farbe('muted'); umbruch(t[1], W * .31 - 38, c).forEach((zz, k) => c.fillText(zz, tx + 24, 88 + i * 110 + k * 16)); }); }
      M.status(c, `${art === 'vier' ? 'Viertaktmotor' : 'Zweitaktmotor'} · Kurbelwinkel ${Math.round(p)}°`, art === 'vier' ? 'Ein Arbeitstakt pro zwei Kurbelwellen-Umdrehungen' : 'Ein Arbeitstakt pro Kurbelwellen-Umdrehung');
    });
    v.regler.append(v.titel('Motor'), v.wahl([['vier', 'Viertakt (Ottomotor)'], ['zwei', 'Zweitakt']], art, w => { art = w; phi = 0; strom = []; letzterTakt = null; }),
      v.slider({ label: 'Drehzahl (Zeitlupe)', min: 2, max: 120, step: 1, wert: dreh, format: x => zk(x, 0), einheit: 'U/min', onInput: x => { dreh = x; laeuft = true; } }),
      h('div', { class: 'reihe' }, v.knopf('▶ / ⏸', () => { laeuft = !laeuft; }, 'prim'), v.knopf('⟳ +45°', () => { laeuft = false; phi = (phi + 45) % 720; })),
      v.wahl([[false, 'durchlaufen'], [true, '⏸ bei jedem Takt anhalten']], taktStopp, w => { taktStopp = w; }),
      v.text('Die Kurbelwelle kann auch mit dem Finger gedreht werden. Echte Motoren drehen 800 bis 6000 Umdrehungen pro Minute – hier in Zeitlupe.'));
    v.intern = { setze: (a, ph) => { art = a; phi = ph; laeuft = false; letzterTakt = null; }, z: () => letzterZ };
    v.schritte([{ text: 'Drehe den <b>Viertaktmotor</b> langsam mit dem Finger. Benenne die vier Takte.', pruef: () => [0, 1, 2, 3].every(i => gesehen.has('vier:' + i)) },
      { text: 'Beobachte die <b>Ventile</b> und die <b>Nockenwelle</b>: Wie oft dreht sich die Kurbelwelle, bis sich die Nockenwelle einmal gedreht hat?', tipp: 'Zweimal – die Nockenwelle dreht mit halber Drehzahl.' },
      { text: 'Wechsle zum <b>Zweitaktmotor</b>. Wo sind die Ventile geblieben?', pruef: () => gesehen.has('zwei:1') }, { text: 'Vergleiche in der <b>📊 Auswertung</b>.' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['', 'Viertakt', 'Zweitakt'], [['Arbeitstakte', '1 pro 2 Umdrehungen', '1 pro Umdrehung'], ['Steuerung', 'Ventile + Nockenwelle', 'Schlitze im Zylinder (Kolben steuert)'], ['Gaswechsel', 'eigene Takte zum Ansaugen und Ausstoßen; Ventilüberschneidung am oberen Totpunkt', 'Spülung: vorverdichtetes Frischgas schiebt das Abgas hinaus (Umkehrspülung) – etwas Frischgas geht mit verloren'], ['Schmierung', 'Ölkreislauf', 'Öl im Kraftstoff (Gemischschmierung)'], ['Vorteile', 'sparsam, sauberer, leiser', 'einfach, leicht, kräftig für seine Größe'], ['Einsatz', 'Auto, Motorrad, Rasenmäher', 'Mofa, Kettensäge, Laubbläser']]),
      v.merke('Energieumwandlung:', 'Chemische Energie des Kraftstoffs → thermische Energie (Verbrennung) → Bewegungsenergie (Kolben, Kurbelwelle). Ein großer Teil wird als Wärme abgegeben (Kühlrippen, Abgas).')]);
  }
});
function umbruch(t, breite, c) { const w = t.split(' '), z0 = []; let akt = ''; for (const x of w) { const pr = akt ? akt + ' ' + x : x; if (c.measureText(pr).width > breite && akt) { z0.push(akt); akt = x; } else akt = pr; } if (akt) z0.push(akt); return z0; }

// =====================================================================
// Gleichstrommotor mit Kommutator: Drehmoment M = k·I·|cos α| (Kommutator polt alle 180° um), I = (U − k·ω)/R.
// Totpunkt bei α = 90°: aus dem Stand dort läuft der Motor nicht an.
// =====================================================================
L.versuch({ id: 'emotor', fach: 'technik', bereich: 'Motoren', icon: '🌀', titel: 'Elektromotor (Gleichstrom)', jg: '7–10',
  kurz: 'Gleichstrommotor aufgeschnitten: Dauermagnete mit Polschuhen, Doppel-T-Anker mit Blechpaket und Wicklung, Kommutator und Kohlebürsten am Netzgerät. Kräfte auf die Leiter, Drehrichtung, Totpunkt, Drehzahl je nach Spannung.',
  start(v) {
    const C = v.canvas(), c = C.ctx, PG = L.pg;
    let U = 6, alpha = .3, om = 0, an = false, pol = 1, zeit = 0, gesehen = new Set(), max = 0, I = 0, bild = null;
    const k = 1, R = 2, J = .05, reib = .13; // Modellwerte: verlangsamt, damit man die Drehung verfolgen kann. Reibung/Last so groß, dass die Gegenspannung k·ω nie über U steigt – sonst würde der Strom kurz rückwärts fließen und die Kraftpfeile zeigten gegen die Drehrichtung
    const KOPF = 1.08, LUECKE = .07; /* halber Winkel eines Ankerpolkopfs (62°); halbe Breite der Glimmerlücke zwischen den Kommutatorlamellen */
    // Aufteilung: links Querschnitt (Blick entlang der Welle), rechts oben Längsschnitt, rechts Mitte Kommutator vergrößert, rechts unten Netzgerät
    const geo = () => { const W = C.w, Hh = C.h, s = Math.min(W * .54 / 8.6, Hh * .8 / 9), u = Math.min(W * .37 / 9.8, Hh * .28 / 6.2), rk = Math.min(W * .042, Hh * .07);
      return { W, Hh, s, cx: W * .29, cy: Hh * .53, u, sx: W * .6 + 1.75 * u, sy: Hh * .115 + 3.05 * u, rk, kx: W * .735, ky: Hh * .565 }; };
    // ---------- statische Teile einmal zeichnen (Offscreen) ----------
    const baue = G => { const { s, u } = G, RA = 3.75 * s, RI = 3.38 * s, RM = 2.92 * s, RP = 2.5 * s, D = 4.2 * s;
      // Ständer im Querschnitt: Stahlrohr (Rückschluss), Fußleiste, Dauermagnete mit Polschuhen aus Eisen
      const staender = leinwand(2 * D, 2 * D, k => { k.translate(D, D); const sch = schraffur(k, 'rgba(15,23,42,.28)');
        M.schatten(k, 0, 4.1 * s, 7.6 * s, .2 * s, .4);
        k.beginPath(); k.moveTo(-2.3 * s, 3.05 * s); k.lineTo(2.3 * s, 3.05 * s); k.lineTo(3.35 * s, 3.8 * s); k.lineTo(3.35 * s, 4.08 * s); k.lineTo(-3.35 * s, 4.08 * s); k.lineTo(-3.35 * s, 3.8 * s); k.closePath();
        k.fillStyle = PG.verlauf(k, 0, 3.05 * s, 0, 4.08 * s, ['#8b95a1', '#5b6470', '#323943']); k.fill(); k.strokeStyle = 'rgba(10,15,25,.7)'; k.lineWidth = 1.2; k.stroke();
        k.fillStyle = 'rgba(255,255,255,.28)'; k.fillRect(-3.3 * s, 3.8 * s, 6.6 * s, 1.2);
        for (const fx of [-2.85, 2.85]) { k.fillStyle = '#161b22'; L.rr(k, fx * s - .22 * s, 3.87 * s, .44 * s, .11 * s, .05 * s); k.fill(); } /* Langlöcher zum Festschrauben */
        const ig = k.createRadialGradient(0, 0, .5 * s, 0, 0, RI); ig.addColorStop(0, '#343d49'); ig.addColorStop(1, '#11151b'); k.fillStyle = ig; k.beginPath(); k.arc(0, 0, RI, 0, 7); k.fill(); /* Innenraum, dahinter der Lagerschild */
        k.strokeStyle = 'rgba(255,255,255,.06)'; k.lineWidth = 1; for (const r of [.9, 1.45]) { k.beginPath(); k.arc(0, 0, r * s, 0, 7); k.stroke(); }
        k.beginPath(); k.arc(0, 0, RA, 0, 2 * Math.PI); k.arc(0, 0, RI, 2 * Math.PI, 0, true); const hg = k.createLinearGradient(-RA, -RA, RA, RA); hg.addColorStop(0, '#c9d0d8'); hg.addColorStop(.45, '#8a949f'); hg.addColorStop(1, '#4b545f'); k.fillStyle = hg; k.fill(); k.fillStyle = sch; k.fill();
        k.strokeStyle = 'rgba(10,15,25,.8)'; k.lineWidth = 1.5; for (const r of [RA, RI]) { k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke(); }
        k.strokeStyle = 'rgba(255,255,255,.4)'; k.lineWidth = 1.2; k.beginPath(); k.arc(0, 0, RA - 1.5, Math.PI * 1.05, Math.PI * 1.6); k.stroke();
        [[Math.PI, ['#fca5a5', '#dc2626', '#7f1d1d'], 'N'], [0, ['#86efac', '#16a34a', '#14532d'], 'S']].forEach(([m, f, t]) => {
          ringPfad(k, 0, 0, RM, RI, m - .74, m + .74); const g = k.createRadialGradient(0, 0, RM, 0, 0, RI); g.addColorStop(0, f[0]); g.addColorStop(.3, f[1]); g.addColorStop(1, f[2]); k.fillStyle = g; k.fill(); k.strokeStyle = 'rgba(10,15,25,.7)'; k.lineWidth = 1.2; k.stroke();
          const zr = zufall(m ? 7 : 3); k.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 220; i++) { const a = m + (zr() - .5) * 1.44, r = RM + zr() * (RI - RM); k.fillRect(Math.cos(a) * r, Math.sin(a) * r, 1.2, 1.2); } /* matte, gesinterte Oberfläche */
          k.fillStyle = 'rgba(255,255,255,.92)'; k.font = `800 ${.36 * s}px Segoe UI`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, Math.cos(m) * (RM + RI) / 2, Math.sin(m) * (RM + RI) / 2); k.textBaseline = 'alphabetic';
          ringPfad(k, 0, 0, RP, RM, m - 1.1, m + 1.1); const pg = k.createRadialGradient(0, 0, RP, 0, 0, RM); pg.addColorStop(0, '#a3acb7'); pg.addColorStop(1, '#4a525d'); k.fillStyle = pg; k.fill(); k.fillStyle = sch; k.fill(); k.strokeStyle = 'rgba(10,15,25,.8)'; k.lineWidth = 1.2; k.stroke();
          k.strokeStyle = 'rgba(255,255,255,.4)'; k.lineWidth = 1.2; k.beginPath(); k.arc(0, 0, RP + 1.5, m - 1.02, m + 1.02); k.stroke(); }); });
      // Doppel-T-Anker (unverdreht: x = Richtung der Nut A, y = Richtung des Ankerschafts): Blechpaket, Wicklung in den Nuten, Welle mit Passfeder
      const RAa = 2.3 * s, RIa = 1.72 * s, bs = .44 * s, th1 = Math.atan2(Math.sqrt(RIa * RIa - bs * bs), bs), w0 = Math.PI / 2 - KOPF, w1 = Math.PI / 2 + KOPF, DA = RAa + 2;
      const x0 = bs + .05 * s, x1 = 1.26 * s, rn = RIa - .07 * s;
      const nutPfad = k => { const y0 = Math.sqrt(rn * rn - x0 * x0), y1 = Math.sqrt(rn * rn - x1 * x1); k.beginPath(); k.moveTo(x0, -y0); k.lineTo(x0, y0); k.arc(0, 0, rn, Math.atan2(y0, x0), Math.atan2(y1, x1), true); k.lineTo(x1, -y1); k.arc(0, 0, rn, Math.atan2(-y1, x1), Math.atan2(-y0, x0), true); k.closePath(); };
      const anker = leinwand(2 * DA, 2 * DA, k => { k.translate(DA, DA); const sch = schraffur(k, 'rgba(30,41,59,.15)', 6);
        ankerPfadIn(k, s); const g = k.createRadialGradient(0, 0, .3 * s, 0, 0, RAa); g.addColorStop(0, '#d3dae2'); g.addColorStop(.7, '#a9b3be'); g.addColorStop(1, '#7c8794'); k.fillStyle = g; k.fill(); k.fillStyle = sch; k.fill(); k.strokeStyle = 'rgba(10,15,25,.8)'; k.lineWidth = 1.3; k.stroke();
        k.strokeStyle = 'rgba(255,255,255,.35)'; k.lineWidth = 1; for (const m of [w0, Math.PI + w0]) { k.beginPath(); k.arc(0, 0, RAa - 2.2, m + .04, m + 2 * KOPF - .04); k.stroke(); } /* Fase an der Polkopfkante */
        for (const sg of [1, -1]) { k.fillStyle = '#4b5563'; k.beginPath(); k.arc(0, sg * (RAa - .3 * s), .09 * s, 0, 7); k.fill(); k.fillStyle = 'rgba(255,255,255,.45)'; k.beginPath(); k.arc(-.025 * s, sg * (RAa - .3 * s) - .025 * s, .035 * s, 0, 7); k.fill(); } /* Niete halten das Blechpaket zusammen */
        for (const sg of [1, -1]) { k.save(); k.scale(sg, 1); nutPfad(k); k.fillStyle = '#3a1a08'; k.fill(); k.save(); k.clip(); const rw = .082 * s;
          for (let row = 0, y = -rn; y < rn; y += rw * 1.74, row++) for (let x = x0 + rw * (1 + row % 2); x < x1 - rw * .5; x += rw * 2) { if (x * x + y * y > (rn - rw * .6) ** 2) continue; const wg = k.createRadialGradient(x - rw * .35, y - rw * .4, rw * .1, x, y, rw); wg.addColorStop(0, '#ffdcb6'); wg.addColorStop(.45, '#d27a35'); wg.addColorStop(1, '#6f3212'); k.fillStyle = wg; k.beginPath(); k.arc(x, y, rw * .94, 0, 7); k.fill(); }
          k.restore(); nutPfad(k); k.strokeStyle = '#e8dcc0'; k.lineWidth = .05 * s; k.stroke(); k.restore(); } /* Kupferlackdraht, Nut mit Isolierpapier ausgekleidet */
        const rw2 = .34 * s, sg2 = k.createRadialGradient(-rw2 * .35, -rw2 * .35, 1, 0, 0, rw2); sg2.addColorStop(0, '#f8fafc'); sg2.addColorStop(1, '#6b7684'); k.fillStyle = sg2; k.beginPath(); k.arc(0, 0, rw2, 0, 7); k.fill(); k.strokeStyle = 'rgba(10,15,25,.8)'; k.lineWidth = 1.2; k.stroke();
        k.fillStyle = '#d6dde5'; k.fillRect(-.08 * s, -rw2 - .05 * s, .16 * s, .19 * s); k.strokeStyle = 'rgba(10,15,25,.7)'; k.lineWidth = 1; k.strokeRect(-.08 * s, -rw2 - .05 * s, .16 * s, .19 * s); }); /* Welle mit Passfeder */
      // Längsschnitt: hintere Ebene (Innenraum, Welle, Magnete) und vordere Ebene (geschnittenes Gehäuse, Lagerschilde, Kugellager, Bürstenhalter)
      const OW = 9.6 * u, OH = 6.15 * u, OX = 1.55 * u, OY = 2.85 * u;
      const hinten = leinwand(OW, OH, k => { k.translate(OX, OY); const sch = schraffur(k, 'rgba(15,23,42,.3)', 6);
        M.schatten(k, 3.6 * u, 3.0 * u, 7.6 * u, .14 * u, .35);
        k.fillStyle = PG.verlauf(k, 0, -2.3 * u, 0, 2.3 * u, ['#0f1319', '#2a323d', '#0f1319']); k.fillRect(.5 * u, -2.3 * u, 6.45 * u, 4.6 * u);
        k.fillStyle = PG.verlauf(k, 0, -.24 * u, 0, .24 * u, PG.STAHL); k.fillRect(-1.5 * u, -.24 * u, 9.4 * u, .48 * u); k.strokeStyle = 'rgba(10,15,25,.6)'; k.lineWidth = 1; k.strokeRect(-1.5 * u, -.24 * u, 9.4 * u, .48 * u);
        k.fillStyle = PG.verlauf(k, 0, -.34 * u, 0, -.18 * u, ['#eef2f6', '#94a3b8']); L.rr(k, -1.35 * u, -.34 * u, .85 * u, .16 * u, .07 * u); k.fill(); k.stroke(); /* Passfeder am Wellenende */
        [[-1, ['#fca5a5', '#dc2626', '#7f1d1d']], [1, ['#86efac', '#16a34a', '#14532d']]].forEach(([sg, f]) => { const ya = sg * 2.3 * u, ym = sg * 1.98 * u, yp = sg * 1.72 * u, r0 = (a, b) => [Math.min(a, b), Math.abs(a - b)];
          const [m0, mh] = r0(ya, ym), [p0, ph] = r0(ym, yp); k.fillStyle = PG.verlauf(k, 0, ym, 0, ya, f); k.fillRect(1.4 * u, m0, 3.5 * u, mh); k.strokeStyle = 'rgba(10,15,25,.7)'; k.strokeRect(1.4 * u, m0, 3.5 * u, mh);
          k.fillStyle = PG.verlauf(k, 0, yp, 0, ym, ['#a3acb7', '#4a525d']); k.fillRect(1.25 * u, p0, 3.8 * u, ph); k.fillStyle = sch; k.fillRect(1.25 * u, p0, 3.8 * u, ph); k.strokeRect(1.25 * u, p0, 3.8 * u, ph); }); });
      const vorn = leinwand(OW, OH, k => { k.translate(OX, OY); const sch = schraffur(k, 'rgba(15,23,42,.32)', 6);
        const guss = (pf, f) => { pf(); k.fillStyle = f; k.fill(); k.fillStyle = sch; k.fill(); k.strokeStyle = 'rgba(10,15,25,.75)'; k.lineWidth = 1.2; k.stroke(); };
        k.beginPath(); k.moveTo(1.1 * u, 2.6 * u); k.lineTo(5.9 * u, 2.6 * u); k.lineTo(6.45 * u, 2.98 * u); k.lineTo(.55 * u, 2.98 * u); k.closePath(); k.fillStyle = PG.verlauf(k, 0, 2.6 * u, 0, 2.98 * u, ['#8b95a1', '#3b434d']); k.fill(); k.strokeStyle = 'rgba(10,15,25,.7)'; k.lineWidth = 1; k.stroke(); /* Fußleiste */
        const rohr = PG.verlauf(k, 0, -2.6 * u, 0, 2.6 * u, ['#c9d0d8', '#8a949f', '#4b545f']); for (const sg of [-1, 1]) guss(() => { k.beginPath(); k.rect(.45 * u, sg > 0 ? 2.3 * u : -2.6 * u, 6.55 * u, .3 * u); }, rohr);
        const alu = PG.verlauf(k, 0, -2.6 * u, 0, 2.6 * u, ['#e6ebf0', '#bcc5ce', '#8b96a2']);
        const schild = (xa, xb, ha, hb) => { for (const sg of [-1, 1]) guss(() => { const y = r => sg * r * u; k.beginPath(); k.moveTo(xa, y(2.64)); k.lineTo(xb, y(2.64)); k.lineTo(xb, y(1)); k.lineTo(hb, y(1)); k.lineTo(hb, y(.62)); k.lineTo(ha, y(.62)); k.lineTo(ha, y(1)); k.lineTo(xa, y(1)); k.closePath(); }, alu); };
        schild(0, .5 * u, -.2 * u, .7 * u); schild(6.95 * u, 7.45 * u, 6.75 * u, 7.65 * u); /* Lagerschilde aus Alu-Druckguss */
        const lager = xm => { for (const sg of [-1, 1]) { const y = r => sg * r * u, b = .48 * u; k.fillStyle = '#20262e'; k.fillRect(xm - b / 2, Math.min(y(.33), y(.53)), b, .2 * u);
          for (const [r1, r2] of [[.24, .33], [.53, .62]]) { k.fillStyle = PG.verlauf(k, 0, y(r1), 0, y(r2), ['#eef2f6', '#7c8794']); k.fillRect(xm - b / 2, Math.min(y(r1), y(r2)), b, .09 * u); k.strokeStyle = 'rgba(10,15,25,.7)'; k.lineWidth = 1; k.strokeRect(xm - b / 2, Math.min(y(r1), y(r2)), b, .09 * u); }
          const kg = k.createRadialGradient(xm - .03 * u, y(.43) - .03 * u, 1, xm, y(.43), .1 * u); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#5d6876'); k.fillStyle = kg; k.beginPath(); k.arc(xm, y(.43), .095 * u, 0, 7); k.fill(); k.strokeStyle = 'rgba(10,15,25,.6)'; k.stroke(); } }; /* Rillenkugellager im Schnitt */
        lager(.25 * u); lager(7.2 * u);
        for (const sg of [-1, 1]) { const y = r => sg * r * u, xb = 5.85 * u, oben = (a, b) => Math.min(y(a), y(b)), hoch = (a, b) => Math.abs(y(a) - y(b));
          k.fillStyle = PG.verlauf(k, 0, oben(1.24, 1.44), 0, oben(1.24, 1.44) + hoch(1.24, 1.44), ['#8a5a2b', '#5a3615']); k.fillRect(xb + .3 * u, oben(1.24, 1.44), .7 * u, hoch(1.24, 1.44)); k.strokeStyle = 'rgba(10,15,25,.6)'; k.lineWidth = 1; k.strokeRect(xb + .3 * u, oben(1.24, 1.44), .7 * u, hoch(1.24, 1.44)); /* isolierter Bürstenträger am Lagerschild */
          k.fillStyle = '#5c4512'; k.fillRect(xb - .3 * u, oben(.7, 1.66), .6 * u, hoch(.7, 1.66)); /* Rückwand des aufgeschnittenen Halters */
          k.fillStyle = PG.verlauf(k, xb - .21 * u, 0, xb + .21 * u, 0, ['#26282c', '#5b5e64', '#3a3c41', '#17181b']); k.fillRect(xb - .21 * u, oben(.585, 1.2), .42 * u, hoch(.585, 1.2)); k.strokeStyle = 'rgba(0,0,0,.8)'; k.strokeRect(xb - .21 * u, oben(.585, 1.2), .42 * u, hoch(.585, 1.2));
          const zr = zufall(sg > 0 ? 11 : 5); k.fillStyle = 'rgba(200,205,215,.35)'; for (let i = 0; i < 40; i++) k.fillRect(xb - .2 * u + zr() * .4 * u, oben(.6, 1.18) + zr() * hoch(.6, 1.18), 1, 1); /* Graphitkörnung */
          PG.feder(k, xb, y(1.2), xb, y(1.58), 4, .13 * u, { dick: Math.max(1.3, .045 * u) });
          for (const wx of [xb - .3 * u, xb + .22 * u]) { k.fillStyle = PG.verlauf(k, wx, 0, wx + .08 * u, 0, PG.MESSING); k.fillRect(wx, oben(.7, 1.66), .08 * u, hoch(.7, 1.66)); }
          k.fillStyle = PG.verlauf(k, 0, oben(1.58, 1.68), 0, oben(1.58, 1.68) + hoch(1.58, 1.68), PG.MESSING); k.fillRect(xb - .3 * u, oben(1.58, 1.68), .6 * u, hoch(1.58, 1.68));
          k.strokeStyle = '#a8602c'; k.lineWidth = Math.max(2, .07 * u); k.lineCap = 'round'; k.beginPath(); k.moveTo(xb + .12 * u, y(1.05)); k.bezierCurveTo(xb + .5 * u, y(1.0), xb + .5 * u, y(1.3), xb + .62 * u, y(1.34)); k.stroke(); k.strokeStyle = 'rgba(255,214,170,.7)'; k.lineWidth = Math.max(1, .03 * u); k.setLineDash([2, 2]); k.stroke(); k.setLineDash([]); k.lineCap = 'butt'; } }); /* Litze */
      bild = { key: `${G.W}x${G.Hh}x${L.dunkel()}x${devicePixelRatio}`, staender, D, anker, DA, hinten, vorn, OW, OH, OX, OY };
    };
    // Umriss des Doppel-T-Ankers (unverdreht), auch für das Glanzlicht in der Bildschleife
    function ankerPfadIn(k, s) { const RAa = 2.3 * s, RIa = 1.72 * s, bs = .44 * s, th1 = Math.atan2(Math.sqrt(RIa * RIa - bs * bs), bs), w0 = Math.PI / 2 - KOPF, w1 = Math.PI / 2 + KOPF;
      k.beginPath(); k.moveTo(bs, Math.sqrt(RIa * RIa - bs * bs)); k.arc(0, 0, RIa, th1, w0, true); k.arc(0, 0, RAa, w0, w1); k.arc(0, 0, RIa, w1, Math.PI - th1, true); k.arc(0, 0, RIa, Math.PI + th1, Math.PI + w0, true); k.arc(0, 0, RAa, Math.PI + w0, Math.PI + w1); k.arc(0, 0, RIa, Math.PI + w1, 2 * Math.PI - th1, true); k.closePath(); }
    v.loop(dt => { zeit += dt; dt = Math.max(0, dt); const G = geo(), W = G.W, Hh = G.Hh, cx = G.cx, cy = G.cy, s = G.s;
      const sub = 10; I = 0; for (let i = 0; i < sub; i++) { const d = dt / sub, ca = Math.abs(Math.cos(alpha)); I = an ? (pol * U - k * om * ca) / R : 0; const Mm = k * I * ca - reib * om; om += Mm / J * d; alpha += om * d; }
      max = Math.max(max, Math.abs(om)); const upm = om * 60 / (2 * Math.PI); if (Math.abs(upm) > 30) gesehen.add(pol > 0 ? 'rechts' : 'links');
      if (!bild || bild.key !== `${W}x${Hh}x${L.dunkel()}x${devicePixelRatio}`) baue(G);
      c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'tec' }); /* Labor-Look T3: Schemafläche mit Hauch Technikfarbe */
      const ink = L.farbe('text'), mut = L.farbe('muted'), RP = 2.5 * s;
      const hinweis = (txt, tx, ty, px, py) => M.beschriftung(c, txt, px, py, tx, ty - 4.5 + (txt.includes('\n') ? 8 : 0), { leicht: true, al: 'center' }); /* Labor-Look: leichte Beschriftung (13 px, Halo, Leitlinie mit Ankerpunkt) */
      // ---------- Querschnitt: Blick entlang der Drehachse ----------
      // Kraft auf einen Leiter: F senkrecht zu Strom und Feld. ⊙ (Strom zum Betrachter) mit B nach rechts → F nach oben.
      c.drawImage(bild.staender, cx - bild.D, cy - bild.D, 2 * bild.D, 2 * bild.D);
      c.save(); c.translate(cx, cy); c.rotate(-alpha); c.drawImage(bild.anker, -bild.DA, -bild.DA, 2 * bild.DA, 2 * bild.DA); ankerPfadIn(c, s); c.restore(); /* Pfad bleibt nach restore erhalten */
      { const gl = c.createLinearGradient(cx - 2.3 * s, cy - 2.3 * s, cx + 2.3 * s, cy + 2.3 * s); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.45, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = gl; c.fill(); } /* feststehendes Licht von links oben */
      c.strokeStyle = 'rgba(226,232,240,.42)'; c.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { const yy = cy + i * .62 * s, xf = Math.sqrt(RP * RP - (i * .62 * s) ** 2); c.beginPath(); c.moveTo(cx - xf, yy); c.lineTo(cx + xf, yy); c.stroke(); L.pfeil(c, cx + xf - .5 * s, yy, cx + xf - .22 * s, yy, 'rgba(226,232,240,.75)', 1.3, 8); } /* Magnetfeld von N nach S */
      const rL = .87 * s, A = [cx + Math.cos(alpha) * rL, cy - Math.sin(alpha) * rL], B = [cx - Math.cos(alpha) * rL, cy + Math.sin(alpha) * rL];
      const iR = an && Math.abs(I) > .01 ? Math.sign(I) : 0, aRechts = Math.cos(alpha) >= 0;
      [[A, aRechts, 'A'], [B, !aRechts, 'B']].forEach(([P, rechts, nm]) => { const raus = rechts ? iR > 0 : iR < 0, rr = .26 * s;
        c.fillStyle = 'rgba(248,250,252,.93)'; c.beginPath(); c.arc(P[0], P[1], rr, 0, 7); c.fill(); c.strokeStyle = '#1e293b'; c.lineWidth = Math.max(1.5, .04 * s); c.stroke();
        c.fillStyle = '#111827'; c.strokeStyle = '#111827'; c.lineWidth = Math.max(2, .06 * s); c.lineCap = 'round';
        if (iR) { if (raus) { c.beginPath(); c.arc(P[0], P[1], .08 * s, 0, 7); c.fill(); } else { const d = .14 * s; c.beginPath(); c.moveTo(P[0] - d, P[1] - d); c.lineTo(P[0] + d, P[1] + d); c.moveTo(P[0] + d, P[1] - d); c.lineTo(P[0] - d, P[1] + d); c.stroke(); } } c.lineCap = 'butt';
        c.fillStyle = '#0f172a'; L.rr(c, P[0] + rr * .55, P[1] - rr * 1.55, rr * 1.05, rr * 1.05, 4); c.fill(); c.fillStyle = '#fde68a'; c.font = `800 ${Math.max(11, rr * .8)}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, P[0] + rr * 1.07, P[1] - rr * 1.02); c.textBaseline = 'alphabetic';
        if (iR) { const lf = s * (.75 + .5 * Math.min(1, Math.abs(I) / 2)), sgF = raus ? -1 : 1, y0 = P[1] + sgF * (rr + 2), y1 = P[1] + sgF * (rr + 2 + lf);
          L.pfeil(c, P[0], y0, P[0], y1, '#1e1b4b', Math.max(5, .14 * s), 15); L.pfeil(c, P[0], y0, P[0], y1, '#a78bfa', Math.max(3, .09 * s), 13);
          c.font = `700 ${Math.max(13, .3 * s)}px Segoe UI`; c.textAlign = 'left'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,23,42,.85)'; c.strokeText('F', P[0] + .2 * s, P[1] + sgF * (rr + lf * .75)); c.fillStyle = '#ddd6fe'; c.fillText('F', P[0] + .2 * s, P[1] + sgF * (rr + lf * .75)); } });
      if (Math.abs(om) > .25) { const r0 = 3.05 * s, dir = om > 0 ? -1 : 1, a0 = -alpha + 2.4, a1 = a0 + dir * 1.1; c.strokeStyle = '#2dd4bf'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r0, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); const ex = cx + Math.cos(a1) * r0, ey = cy + Math.sin(a1) * r0, tx = -Math.sin(a1) * dir, ty = Math.cos(a1) * dir; c.fillStyle = '#2dd4bf'; c.beginPath(); c.moveTo(ex + tx * 10, ey + ty * 10); c.lineTo(ex - ty * 7, ey + tx * 7); c.lineTo(ex + ty * 7, ey - tx * 7); c.closePath(); c.fill(); }
      if (s > 62) { const RA = 3.75 * s, to = cy - RA - 16, tu = cy + 4.08 * s + 24, n = alpha + Math.PI / 2, kp = [[Math.cos(n), -Math.sin(n)], [-Math.cos(n), Math.sin(n)]].sort((p, q) => q[1] - p[1])[0], wl = A[1] > B[1] ? A : B;
        hinweis('Dauermagnet (Nordpol)', cx - 3.1 * s, to, cx + Math.cos(Math.PI + .5) * 3.15 * s, cy + Math.sin(Math.PI + .5) * 3.15 * s);
        hinweis('Polschuh (Eisen)', cx - 1.0 * s, to, cx + Math.cos(Math.PI + .98) * 2.7 * s, cy + Math.sin(Math.PI + .98) * 2.7 * s);
        hinweis('Gehäuse (Stahlrohr)', cx + .95 * s, to, cx + Math.cos(-1.15) * 3.56 * s, cy + Math.sin(-1.15) * 3.56 * s);
        hinweis('Dauermagnet (Südpol)', cx + 3.1 * s, to, cx + Math.cos(-.5) * 3.15 * s, cy + Math.sin(-.5) * 3.15 * s);
        hinweis('Anker: Blechpaket', cx - 2.5 * s, tu, cx + kp[0] * 2.05 * s, cy + kp[1] * 2.05 * s);
        hinweis('Wicklung (Kupferdraht)', cx, tu, wl[0] + (wl[0] > cx ? .3 : -.3) * s, wl[1] + .3 * s);
        hinweis('Welle', cx + 2.5 * s, tu, cx + .22 * s, cy + .2 * s); }
      // ---------- Längsschnitt (Gehäuse aufgeschnitten) ----------
      { const u = G.u, sx = G.sx, sy = G.sy, Rs = 1.62 * u, xa0 = sx + 1.45 * u, xa1 = sx + 4.75 * u, kx0 = sx + 5.45 * u, kx1 = sx + 6.25 * u, rks = .58 * u;
        M.text(c, 'Längsschnitt – Gehäuse aufgeschnitten', sx + 3.2 * u, sy - 2.64 * u - 24, { stufe: 'titel', al: 'center', halo: true });
        c.drawImage(bild.hinten, sx - bild.OX, sy - bild.OY, bild.OW, bild.OH);
        c.fillStyle = PG.verlauf(c, 0, sy - Rs, 0, sy + Rs, ['#9aa5b1', '#cfd6de', '#b4bec9']); c.fillRect(xa0, sy - Rs, xa1 - xa0, 2 * Rs);
        c.strokeStyle = 'rgba(30,41,59,.28)'; c.lineWidth = 1; c.beginPath(); for (let x = xa0 + 2; x < xa1; x += 3) { c.moveTo(x, sy - Rs); c.lineTo(x, sy + Rs); } c.stroke(); /* einzelne Elektrobleche */
        for (const m0 of [alpha, alpha + Math.PI]) { let y0 = 9, y1 = -9; for (let i = 0; i <= 14; i++) { const th = m0 - .48 + .96 * i / 14; if (Math.sin(th) <= 0) continue; y0 = Math.min(y0, Math.cos(th)); y1 = Math.max(y1, Math.cos(th)); } /* Nutöffnung, die zum Betrachter zeigt */
          if (y1 < y0) continue; const ya = sy + y0 * Rs, yb = sy + y1 * Rs; c.fillStyle = '#b8622a'; c.fillRect(xa0, ya, xa1 - xa0, yb - ya); c.strokeStyle = 'rgba(90,35,8,.6)'; c.beginPath(); for (let y = ya + 1.5; y < yb; y += 3) { c.moveTo(xa0, y); c.lineTo(xa1, y); } c.stroke(); }
        const hw = (1.26 * Math.abs(Math.cos(alpha)) + 1.5 * Math.abs(Math.sin(alpha))) / 2.3 * Rs; /* Wickelköpfe: Projektion der Wicklung über dem Ankerschaft */
        for (const xw of [xa0 - .42 * u, xa1]) { c.fillStyle = PG.verlauf(c, xw, 0, xw + .42 * u, 0, xw < xa0 ? ['#7a3512', '#d98a4a', '#b8622a'] : ['#b8622a', '#d98a4a', '#7a3512']); L.rr(c, xw, sy - hw, .42 * u, 2 * hw, .18 * u); c.fill(); c.strokeStyle = 'rgba(70,25,5,.7)'; c.lineWidth = 1; c.stroke();
          c.strokeStyle = 'rgba(255,220,180,.35)'; c.beginPath(); for (let i = 1; i < 4; i++) { const xx = xw + i * .105 * u; c.moveTo(xx, sy - hw + 3); c.lineTo(xx, sy + hw - 3); } c.stroke(); }
        c.fillStyle = PG.verlauf(c, 0, sy - Rs, 0, sy + Rs, ['rgba(0,0,0,.45)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.3)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)']); c.fillRect(xa0 - .42 * u, sy - Rs, xa1 - xa0 + .84 * u, 2 * Rs); /* Zylinderschattierung */
        c.strokeStyle = '#b8622a'; c.lineWidth = Math.max(1.5, .05 * u); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(xa1 + .42 * u, sy + sg * Math.min(hw * .5, .5 * u)); c.quadraticCurveTo(kx0 - .25 * u, sy + sg * .75 * u, kx0 - .05 * u, sy + sg * .5 * u); c.stroke(); } /* Wicklungsenden zu den Lamellen */
        c.fillStyle = PG.verlauf(c, 0, sy - rks, 0, sy + rks, PG.KUPFER); c.fillRect(kx0, sy - rks, kx1 - kx0, 2 * rks); c.strokeStyle = 'rgba(70,25,5,.7)'; c.lineWidth = 1; c.strokeRect(kx0, sy - rks, kx1 - kx0, 2 * rks);
        for (const g of [alpha + Math.PI / 2, alpha - Math.PI / 2]) if (Math.sin(g) > 0) { const yy = sy + Math.cos(g) * rks, b = Math.max(1.5, LUECKE * 2 * rks * Math.sin(g)); c.fillStyle = '#3b2412'; c.fillRect(kx0, yy - b / 2, kx1 - kx0, b); } /* Glimmerlücken wandern mit */
        c.fillStyle = 'rgba(40,20,8,.25)'; c.fillRect(sx + 5.63 * u, sy - rks, .44 * u, 2 * rks); /* Laufspur der Bürsten */
        c.drawImage(bild.vorn, sx - bild.OX, sy - bild.OY, bild.OW, bild.OH);
        const tu = sy + 3.0 * u + 18, to = sy - 2.64 * u - 6;
        if (u > 30) { hinweis('Lager', sx + .25 * u, tu, sx + .25 * u, sy + .43 * u);
        hinweis('Anker', sx + 2.2 * u, tu, sx + 2.2 * u, sy + Rs * .7);
        hinweis('Kommutator', sx + 4.6 * u, tu, sx + 5.55 * u, sy + rks * .6);
        hinweis('Kohlebürste\nmit Feder', sx + 7.1 * u, tu, sx + 5.95 * u, sy + .95 * u); /* zweizeilig, damit sie nicht mit „Kommutator“ zusammenstößt */
        hinweis('Dauermagnet', sx + 1.2 * u, to, sx + 2.0 * u, sy - 2.15 * u);
        hinweis('Gehäuse', sx + 5.4 * u, to, sx + 5.2 * u, sy - 2.45 * u); } }
      // ---------- Kommutator mit Kohlebürsten (Blick von vorn, vergrößert): Lamelle A gehört zu Leiter A, Lamelle B zu Leiter B ----------
      const { kx, ky, rk } = G, bh = rk * .56, bL = rk * .95, sp = rk * .62;
      M.text(c, 'Kommutator mit Kohlebürsten (vergrößert)', kx, ky - rk * 1.2 - 20, { stufe: 'titel', al: 'center', halo: true }); M.text(c, 'Lamelle A ist mit Leiter A verbunden, Lamelle B mit Leiter B', kx, ky - rk * 1.2 - 2, { stufe: 'hinweis', al: 'center', halo: true });
      c.fillStyle = '#3b2412'; c.beginPath(); c.arc(kx, ky, rk, 0, 7); c.fill(); /* Glimmer zwischen den Lamellen */
      [[alpha, 'A'], [alpha + Math.PI, 'B']].forEach(([w, t]) => { const a0 = -(w + Math.PI / 2 - LUECKE), a1 = -(w - Math.PI / 2 + LUECKE); ringPfad(c, kx, ky, rk * .58, rk, a0, a1); const g = c.createLinearGradient(kx - rk, ky - rk, kx + rk, ky + rk); g.addColorStop(0, '#ffd8b0'); g.addColorStop(.42, '#d98a4a'); g.addColorStop(1, '#7a3814'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(60,25,5,.6)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(70,30,8,.8)'; c.font = `800 ${rk * .3}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, kx + Math.cos(w) * rk * .79, ky - Math.sin(w) * rk * .79); c.textBaseline = 'alphabetic'; });
      c.strokeStyle = 'rgba(40,20,8,.25)'; c.lineWidth = rk * .1; c.beginPath(); c.arc(kx, ky, rk * .9, 0, 7); c.stroke(); /* Laufspur der Bürsten */
      c.fillStyle = PG.verlauf(c, 0, ky - rk * .58, 0, ky + rk * .58, ['#6b4a35', '#2a1d14']); c.beginPath(); c.arc(kx, ky, rk * .56, 0, 7); c.fill(); /* Isolierbuchse */
      { const g = c.createRadialGradient(kx - rk * .1, ky - rk * .1, 1, kx, ky, rk * .3); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#6b7684'); c.fillStyle = g; c.beginPath(); c.arc(kx, ky, rk * .3, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,15,25,.7)'; c.lineWidth = 1; c.stroke();
        c.save(); c.translate(kx, ky); c.rotate(-alpha); c.fillStyle = '#d6dde5'; c.fillRect(-rk * .07, -rk * .34, rk * .14, rk * .12); c.strokeRect(-rk * .07, -rk * .34, rk * .14, rk * .12); c.restore(); }
      const buerste = sg => { const am = Math.asin(bh / 2 / rk), xi = kx + sg * Math.sqrt(rk * rk - bh * bh / 4), xo = kx + sg * (rk + bL), xh0 = kx + sg * rk * 1.12, xh1 = kx + sg * (rk + bL + sp + rk * .12), yo = ky - bh / 2 - rk * .13, yu = ky + bh / 2 + rk * .13, l = Math.min(xh0, xh1), wb = Math.abs(xh1 - xh0);
        c.fillStyle = PG.verlauf(c, 0, yo, 0, yu, ['#7a5d18', '#4a380c']); c.fillRect(l, yo, wb, yu - yo); /* Rückwand des aufgeschnittenen Bürstenhalters */
        c.beginPath(); c.moveTo(xi, ky - bh / 2); c.lineTo(xo, ky - bh / 2); c.lineTo(xo, ky + bh / 2); c.lineTo(xi, ky + bh / 2); if (sg > 0) c.arc(kx, ky, rk, am, -am, true); else c.arc(kx, ky, rk, Math.PI - am, Math.PI + am); c.closePath();
        c.fillStyle = PG.verlauf(c, 0, ky - bh / 2, 0, ky + bh / 2, ['#5d6066', '#2e3035', '#17181b']); c.fill(); c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 1; c.stroke();
        const zr = zufall(sg > 0 ? 21 : 9); c.fillStyle = 'rgba(210,215,225,.3)'; for (let i = 0; i < 50; i++) c.fillRect(Math.min(xi, xo) + zr() * Math.abs(xo - xi), ky - bh / 2 + zr() * bh, 1, 1); /* Graphitkörnung */
        PG.feder(c, xo, ky, xh1 - sg * rk * .12, ky, 4, bh * .3, { dick: Math.max(1.4, rk * .045) });
        const ms = PG.verlauf(c, 0, yo, 0, yu, PG.MESSING); c.fillStyle = ms; c.fillRect(l, yo, wb, rk * .13); c.fillRect(l, yu - rk * .13, wb, rk * .13); c.fillRect(sg > 0 ? xh1 - rk * .12 : xh1, yo, rk * .12, yu - yo); c.strokeStyle = 'rgba(60,40,5,.6)'; c.strokeRect(l, yo, wb, yu - yo);
        const xT = xh1 + sg * rk * .42, yT = ky + rk * 1.0, px = kx + sg * (rk + bL * .45);
        c.fillStyle = PG.verlauf(c, 0, yT - rk * .32, 0, yT + rk * .32, ['#8a5a2b', '#5a3615']); L.rr(c, xT - rk * .3, yT - rk * .3, rk * .6, rk * .6, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke(); /* isolierte Anschlussplatte */
        c.lineCap = 'round'; c.strokeStyle = '#a8602c'; c.lineWidth = Math.max(2.5, rk * .07); c.beginPath(); c.moveTo(px, ky - bh / 2); c.bezierCurveTo(px, yo - rk * .55, xT, yo - rk * .55, xT, ky); c.lineTo(xT, yT - rk * .2); c.stroke(); c.strokeStyle = 'rgba(255,214,170,.75)'; c.lineWidth = Math.max(1, rk * .03); c.setLineDash([2, 2]); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; /* Kupferlitze */
        PG.buchse(c, xT, yT, rk * .16, '#3f4652');
        if (an && Math.abs(om) > 1.2 && Math.abs(Math.cos(alpha)) < .2) { M.leuchten(c, kx + sg * rk, ky + bh * .3, rk * .3, [255, 190, 90], .8); c.fillStyle = '#fff7d6'; for (let i = 0; i < 3; i++) c.fillRect(kx + sg * (rk + 1) + (Math.random() - .5) * 6, ky + bh * (.2 + Math.random() * .25), 2, 2); } /* Bürstenfeuer beim Umschalten */
        return [xT, yT]; };
      const tL = buerste(-1), tR = buerste(1);
      [-1, 1].forEach(sg => M.text(c, 'Kohlebürste', kx + sg * rk * 1.55, ky + bh / 2 + rk * .38, { stufe: 'leicht', al: 'center', halo: true }));
      // Netzgerät; Umpolen vertauscht die Anschlüsse. Die rechte Bürste berührt immer die Lamelle des rechten Leiters.
      const nw = Math.min(W * .2, rk * 4.6), nh = nw * .52, NG = PG.netzgeraet(c, kx - nw / 2, Hh * .7, nw, nh, { U: (an ? z(U, 1) : '0,0') + ' V', I: z(Math.abs(I), 2) + ' A', an, knopf: -Math.PI * .75 + (U - 1) / 11 * Math.PI * 1.5, titel: 'Netzgerät' });
      const ks = rk / 42, zuR = pol > 0 ? tR : tL, zuL = pol > 0 ? tL : tR, ko = { s: ks, w1: Math.PI / 2, w2: Math.PI / 2, hang: Hh * .16, boden: Hh - 34 }; /* Kabel hängen unter dem Netzgerät durch und laufen außen hoch zu den Bürstenanschlüssen */
      PG.kabel(c, NG.minus[0], NG.minus[1], zuL[0], zuL[1], '#2563eb', ko); PG.kabel(c, NG.plus[0], NG.plus[1], zuR[0], zuR[1], '#dc2626', ko);
      // Anzeige
      M.status(c, `${an ? z(U, 1) + ' V' : 'aus'} · ${zk(Math.abs(upm), 0)} U/min (Modell, verlangsamt) · Strom ${z(Math.abs(I), 2)} A`); /* Labor-Look: Statuszeile */
      if (an && Math.abs(om) < .3 && Math.abs(Math.cos(alpha)) < .12) { M.text(c, 'Totpunkt! Die Kräfte zeigen entlang der Spule – kein Drehmoment. Spule anstoßen.', 14, 45, { stufe: 'status', farbe: 'warn', halo: true }); gesehen.add('tot'); }
      M.text(c,'⊙ Strom aus dem Bild heraus · ⊗ Strom in das Bild hinein (technische Stromrichtung + → −) · F = Kraft auf den Leiter, senkrecht zu Strom und Magnetfeld (Feldlinien von N nach S)', 14, Hh - 14, { stufe: 'hinweis', halo: true });
    });
    const uSl = v.slider({ label: 'Spannung', min: 1, max: 12, step: .5, wert: U, format: x => z(x, 1), einheit: 'V', onInput: x => { U = x; gesehen.add('u' + x); } });
    v.regler.append(h('div', { class: 'reihe' }, v.knopf('⏻ Ein/Aus', () => { an = !an; }, 'prim'), v.knopf('⇅ Umpolen', () => { pol = -pol; }), v.knopf('👆 Anstoßen', () => { om += 3; })), uSl,
      v.knopf('↻ Spule in Totpunkt stellen', () => { om = 0; alpha = Math.PI / 2; }), v.text('Modell: Gleichstrommotor mit Doppel-T-Anker (eine Spule, zwei Kommutatorlamellen). Echte Motoren haben mehrere Spulen und Lamellen (Trommelanker) – dann gibt es keinen Totpunkt.'));
    v.schritte([{ text: 'Schalte ein. In welche Richtung wirken die Kräfte auf die beiden Leiter?', pruef: () => gesehen.has('rechts') || gesehen.has('links') }, { text: 'Erhöhe die <b>Spannung</b>. Wie ändert sich die Drehzahl?', pruef: () => [...gesehen].filter(g => g.startsWith('u')).length >= 2 },
      { text: '<b>Pole um</b>. Was passiert?', pruef: () => gesehen.has('rechts') && gesehen.has('links') }, { text: 'Stelle die Spule in den <b>Totpunkt</b> und schalte ein. Warum läuft der Motor nicht an?', pruef: () => gesehen.has('tot'), tipp: 'Im Totpunkt wirken die Kräfte genau entgegengesetzt entlang der Spule – kein Drehmoment.' }]);
    v.live = true;
    v.intern = { z: () => ({ alpha, om, I, pol, an }), setze: o => { ({ alpha = alpha, om = om, pol = pol, an = an, U = U } = o); } };
    v.auswertung(() => [v.merke('Funktionsweise:', 'Auf einen stromdurchflossenen Leiter im Magnetfeld wirkt eine Kraft (Lorentzkraft). Auf beiden Seiten der Spule zeigen die Kräfte in entgegengesetzte Richtungen – der Anker dreht sich. Der Kommutator polt den Strom nach jeder halben Umdrehung um, damit er sich immer weiter in dieselbe Richtung dreht.'),
      v.tabelle(['Bauteil', 'Aufgabe'], [['Dauermagnete mit Polschuhen', 'erzeugen das Magnetfeld; die Polschuhe aus Eisen führen es gleichmäßig an den Anker'], ['Anker (Blechpaket mit Wicklung)', 'trägt die Spule; dünne, gegeneinander isolierte Bleche verhindern Wirbelströme'], ['Kommutator (Stromwender)', 'zwei Kupferlamellen, durch Glimmer isoliert – polen den Strom in der Spule um'], ['Kohlebürsten mit Feder', 'Graphit gleitet auf dem Kommutator und leitet den Strom zu; die Feder drückt nach, wenn sie sich abnutzen'], ['Lager', 'halten die Welle und lassen sie leicht drehen']]),
      v.tabelle(['Änderung', 'Wirkung'], [['Spannung größer', 'Motor dreht schneller'], ['Umpolen', 'Drehrichtung kehrt sich um'], ['Totpunkt', 'kein Drehmoment – läuft aus dem Stand nicht an']])]);
  }
});

// =====================================================================
// Bohrmaschinen-Führerschein: Teile der Ständerbohrmaschine, Sicherheits-Check, Drehzahl, Bohren, Prüfung mit Urkunde.
// Drehzahl n = v·1000 / (π·d) mit Schnittgeschwindigkeit v in m/min, d in mm.
// =====================================================================
const MATERIAL = { holz: ['Holz', 22, '#d9a86c'], baustahl: ['Baustahl', 15, '#9ca3af'], alu: ['Aluminium', 60, '#e5e7eb'], kupfer: ['Kupfer', 80, '#e08a5a'], messing: ['Messing', 50, '#e3c35a'] };
const STUFEN = [350, 600, 950, 1400, 2000, 2800];
const TEILE = [['schalter', 'Ein-/Aus-Schalter', 'Grün (I) = Ein, Rot (0) = Aus. Erst einschalten, wenn alles vorbereitet ist.'], ['notaus', 'Not-Aus', 'Großer roter Pilztaster: stoppt die Maschine sofort.'], ['futter', 'Bohrfutter', 'Spannt den Bohrer mit drei Backen. Mit dem Bohrfutterschlüssel festziehen.'],
  ['schluessel', 'Bohrfutterschlüssel', 'Nach dem Spannen SOFORT abziehen! Ein steckender Schlüssel wird beim Einschalten weggeschleudert.'], ['bohrer', 'Spiralbohrer', 'Für Metall und Holz. Holz-Spiralbohrer haben eine Zentrierspitze, Forstnerbohrer sind für große Löcher in Holz.'],
  ['hebel', 'Vorschubhebel (3 Arme)', 'Damit wird der Bohrer gleichmäßig nach unten geführt – mit Gefühl, nicht mit Gewalt.'], ['tiefe', 'Tiefenanschlag', 'Begrenzt, wie tief gebohrt wird – z. B. für Sacklöcher.'], ['tisch', 'Bohrtisch', 'Höhenverstellbar an der Säule, mit Klemmhebel festgestellt.'],
  ['schraubstock', 'Maschinenschraubstock', 'Das Werkstück wird immer eingespannt – nie mit der Hand festhalten!'], ['schutz', 'Bohrfutterschutz', 'Durchsichtige Schutzhaube vor Bohrfutter und Bohrer; hält Späne ab. Vor dem Einschalten schließen.'],
  ['riemen', 'Riemenabdeckung / Drehzahlwahl', 'Darunter laufen Keilriemen über Stufenscheiben. Drehzahl nur bei Stillstand umstellen.'], ['motor', 'Motor', 'Treibt über den Riemen die Bohrspindel an.'], ['saeule', 'Säule und Fuß', 'Tragen die Maschine; der Fuß ist auf der Werkbank festgeschraubt.']];
const PRUEF = [['Was tust du, bevor du die Maschine einschaltest?', ['Schutzbrille auf, lange Haare zusammenbinden, Werkstück einspannen, Schlüssel abziehen', 'Bohrer kurz mit der Hand prüfen', 'Handschuhe anziehen'], 0], ['Warum keine Handschuhe an der Bohrmaschine?', ['Sie können vom Bohrer erfasst werden', 'Sie machen schmutzig', 'Weil es zu warm wird'], 0],
  ['Ein großer Bohrer braucht …', ['eine kleinere Drehzahl', 'eine größere Drehzahl', 'immer dieselbe Drehzahl'], 0], ['Wie hältst du ein kleines Blech beim Bohren?', ['im Maschinenschraubstock eingespannt', 'mit der Hand fest', 'mit einer Zange'], 0], ['Was machst du vor dem Bohren in Metall?', ['ankörnen', 'anmalen', 'erhitzen'], 0],
  ['Wann darfst du die Drehzahl verstellen?', ['nur bei Stillstand der Maschine', 'während des Bohrens', 'wann ich will'], 0], ['Späne entfernst du …', ['nach dem Ausschalten und Stillstand mit einem Pinsel', 'mit der Hand', 'durch Pusten'], 0], ['Der Bohrfutterschlüssel …', ['wird sofort nach dem Spannen abgezogen', 'bleibt stecken', 'liegt auf dem Bohrtisch'], 0],
  ['Nach dem Ausschalten …', ['lässt du die Maschine auslaufen, bevor du hineingreifst', 'bremst du das Bohrfutter mit der Hand', 'nimmst du sofort das Werkstück heraus'], 0]];
L.versuch({ id: 'bohrmaschine', fach: 'technik', bereich: 'Maschinen & Werkzeuge', icon: '🪛', titel: 'Bohrmaschinen-Führerschein', jg: '5–10',
  kurz: 'Ständerbohrmaschine kennenlernen, Sicherheits-Check (Brille, Haare, keine Handschuhe, Schlüssel ab, einspannen, ankörnen), Drehzahl berechnen, sicher bohren – Prüfung mit Urkunde.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'teile', gefunden = new Set(), brille = false, haare = false, handschuhe = true, eng = false, gespannt = false, schluessel = true, schutzZu = false, koerner = false, mat = 'holz', d = 6, stufe = 3, an = false, dreh = 0, tiefe = 0, hebel = 0, zeit = 0, rot = 0, spaene = [], liegen = 0, hits = [], warn = '', warnZ = 0, fertig = [], fehler = [], frage = 0, richtig = 0, beantw = [], name = '', zieh = null, schlag = 0;
    const nSoll = () => MATERIAL[mat][1] * 1000 / (Math.PI * d);
    const empfStufe = () => { let b = 0; STUFEN.forEach((n, i) => { if (n <= nSoll() * 1.15) b = i; }); return b; };
    const melde = (t, istFehler) => { warn = t; warnZ = 4; if (istFehler && !fehler.includes(t)) fehler.push(t); };
    const schalten = () => { if (an) { an = false; melde('Ausgeschaltet – die Spindel läuft noch aus. Erst bei Stillstand hineingreifen!'); return; }
      const f = schluessel ? '🔑 Der Bohrfutterschlüssel steckt noch! Er würde weggeschleudert – erst abziehen.' : !brille ? '🥽 Erst die Schutzbrille aufsetzen!' : handschuhe ? '🧤 Handschuhe aus! An der Bohrmaschine können sie erfasst werden.' : !haare ? '💇 Erst die langen Haare zusammenbinden (Zopf oder Dutt) oder ein Haarnetz aufsetzen!' : !eng ? '👕 Eng anliegende Kleidung – Kordeln weg, Schmuck und Uhr ab!' : !gespannt ? '🗜️ Erst das Werkstück im Schraubstock einspannen!' : !schutzZu ? '🛡️ Erst den Bohrfutterschutz schließen!' : '';
      if (f) melde(f, true); else { an = true; melde(''); warnZ = 0; } };
    v.zeiger(C.cv, { down: p => { const t = hits.find(([, x, y, w, hh]) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + hh); if (!t) { v.amObjektZu(); return; }
        if (modus === 'teile') { gefunden.add(t[0]); const T = TEILE.find(q => q[0] === t[0]); if (T) v.amObjekt(p.x + C.cv.offsetLeft, p.y + C.cv.offsetTop, T[1], v.text(T[2], '')); v.aktualisiere(); return; }
        if (modus !== 'bohren') return;
        if (t[0] === 'hebel') { zieh = { y: p.y, h: hebel }; return; }
        if (t[0] === 'schalter') schalten(); else if (t[0] === 'notaus') { an = false; melde('Not-Aus gedrückt – die Maschine stoppt.'); }
        else if (t[0] === 'schluessel') { if (dreh > 1) melde('Erst Stillstand abwarten!', true); else { schluessel = !schluessel; melde(schluessel ? 'Schlüssel eingesteckt – zum Spannen. Danach sofort abziehen!' : '✓ Bohrfutterschlüssel abgezogen.'); } baueB(); }
        else if (t[0] === 'schutz') { schutzZu = !schutzZu; melde(schutzZu ? '✓ Bohrfutterschutz geschlossen.' : 'Bohrfutterschutz geöffnet.'); }
        else if (t[0] === 'schraubstock') { if (dreh > 1) melde('Nicht bei laufender Maschine umspannen!', true); else { gespannt = !gespannt; melde(gespannt ? '✓ Werkstück fest eingespannt.' : 'Werkstück gelöst.'); baueB(); } }
        v.aktualisiere(); },
      move: p => { if (zieh) hebel = L.clamp(zieh.h + (p.y - zieh.y) / 160, 0, 1); }, up: () => { zieh = null; } });
    // ---------- Zeichnen ----------
    // Eigene Zeichnung (keine Vorlage): technische Illustration in Schrägansicht. Blick auf die rechte Maschinenseite, leicht von oben;
    // die Bedienseite liegt links, Säule und Motor rechts, die Person steht vor der Maschine.
    // Einheiten u (1 u ≈ 8 cm): Ursprung auf der Spindelachse in Höhe der Werkbankplatte, x nach rechts, y nach oben, z zum Betrachter.
    // Die Tiefe z wird schräg nach links unten abgebildet (ZX, ZY). Maße wie bei einer Schul-Tischbohrmaschine:
    // Säule ⌀ 64 mm, Ausladung 18 cm, Bohrtisch 33 × 28 cm, Bohrfutter bis 13 mm, Pinolenhub 10 cm, Gesamthöhe 1 m.
    // Feststehendes (Wand, Körper der Person, Maschine) liegt in Zwischenbildern – dort sind weiche Schatten erlaubt; in der Bildschleife nur Verläufe.
    const NEIG = -.42; // Kopfneigung: Blick nach unten auf die Bohrstelle
    const HUB = 1.3, NABE = [2, 8.9], ARML = 1.56, TISCH = 3.95, WOBEN = 5.32, FUTTER0 = 8.1, BOHRL = 1.45, PX = -6, ZX = -.3, ZY = -.27, TH = Math.atan(ZX), KOPFU = 8.8 + 1.2 * ZY, BEDY = 11.57;
    // Farbreihen: [Licht, Grundton, Schatten, Kernschatten, Deckfläche, Kontur]
    const PET = ['#63b9c7', '#2f8a9c', '#1e6676', '#134753', '#57adbc', 'rgba(6,32,40,.55)'], GRAU = ['#f6f8fa', '#dde2e7', '#aeb7c0', '#8a949e', '#f1f3f6', 'rgba(60,72,84,.45)'], ANT = ['#7b8895', '#4d5967', '#2e3742', '#1c232b', '#6a7784', 'rgba(8,12,18,.6)'];
    const BLAU = ['#7ba3d3', '#41699f', '#2b4a78', '#1c3354', '#6890c2', 'rgba(8,20,45,.6)'], STT = ['#f3f5f7', '#c3cbd3', '#8b96a2', '#66717d', '#e3e8ed', 'rgba(40,50,60,.5)'], HOLZT = ['#e6c595', '#d2aa76', '#ab8250', '#7f5c32', '#dcb886', 'rgba(90,50,20,.45)'];
    const HAUT = ['#f6d3b3', '#e8b892', '#cf966f', '#a9704e'], HAAR = ['#7a5230', '#55351d', '#38210f', '#1f1108'];
    let k = c, px = .02, sk = 50, dpS = 50, bildW = null, bildP = null, bildM = null, keyW = '', keyP = '', keyM = '', armB2 = null, tmp = null, hammer = null, rotV = 0, schutzW = 0, armB = 1, heiss = 0;
    const bahn = (...a) => { k.beginPath(); for (let i = 0; i < a.length;) { const t = a[i++]; if (t === 'M') k.moveTo(a[i++], a[i++]); else if (t === 'L') k.lineTo(a[i++], a[i++]); else if (t === 'Q') k.quadraticCurveTo(a[i++], a[i++], a[i++], a[i++]); else if (t === 'C') k.bezierCurveTo(a[i++], a[i++], a[i++], a[i++], a[i++], a[i++]); else k.closePath(); } };
    const vl = (x0, y0, x1, y1, ...st) => { const g = k.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < st.length; i += 2) g.addColorStop(st[i], st[i + 1]); return g; };
    const rgv = (x0, y0, r0, x1, y1, r1, ...st) => { const g = k.createRadialGradient(x0, y0, r0, x1, y1, r1); for (let i = 0; i < st.length; i += 2) g.addColorStop(st[i], st[i + 1]); return g; };
    const kreis = (u, q, r, f) => { k.beginPath(); k.arc(u, q, r, 0, 7); if (f) { k.fillStyle = f; k.fill(); } };
    const oval = (u, q, rx, ry, w, f) => { k.beginPath(); k.ellipse(u, q, rx, ry, w, 0, 7); if (f) { k.fillStyle = f; k.fill(); } };
    const rand = (f = 'rgba(20,28,38,.5)') => { k.strokeStyle = f; k.lineWidth = px; k.stroke(); };
    const poly = pts => { k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); };
    const linie = (x0, y0, x1, y1, f, b) => { k.strokeStyle = f; k.lineWidth = b; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); };
    const strich = (f, b) => { k.strokeStyle = f; k.lineWidth = b; k.stroke(); };
    const txt = (t, u, q, gr, f, fett = 700) => { k.save(); k.translate(u, q); k.scale(1 / sk, -1 / sk); k.font = `${fett} ${gr * sk}px Segoe UI`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = f; k.fillText(t, 0, 0); k.restore(); };
    const zufall = n => () => (n = (n * 16807 + 12345) % 2147483647) / 2147483647;
    // Schrägbild: Punkt, waagerechte Ebene (Koordinaten x, z), Seitenebene (x, y) und Querebene (z, y)
    const P = (x, y, z) => [x + z * ZX, y + z * ZY];
    const oben = (y, fn) => { k.save(); k.transform(1, 0, ZX, ZY, 0, y); fn(); k.restore(); };
    const seite = (z, fn) => { k.save(); k.translate(z * ZX, z * ZY); fn(); k.restore(); };
    const quer = (x, fn) => { k.save(); k.transform(ZX, ZY, 0, 1, x, 0); fn(); k.restore(); };
    const rr4 = (x, y, w, hh, r0, r1, r2, r3) => { k.beginPath(); k.moveTo(x + r0, y); k.arcTo(x + w, y, x + w, y + hh, r1); k.arcTo(x + w, y + hh, x, y + hh, r2); k.arcTo(x, y + hh, x, y, r3); k.arcTo(x, y, x + w, y, r0); k.closePath(); };
    // Weiches Sprühen (nur in Zwischenbildern): die Form liegt außerhalb des Bildes, sichtbar wird nur ihr weicher Schatten
    const sprueh = (farbe, weite, fn) => { const T = k.getTransform(), ab = k.canvas.width + 3000; k.save(); k.setTransform(T.a, T.b, T.c, T.d, T.e - ab, T.f); k.shadowColor = farbe; k.shadowBlur = weite * dpS; k.shadowOffsetX = ab; k.shadowOffsetY = 0; k.fillStyle = '#000'; k.strokeStyle = '#000'; fn(); k.restore(); };
    const atop = fn => { k.save(); k.globalCompositeOperation = 'source-atop'; fn(); k.restore(); };
    // Hammerschlaglack: kleine helle Dellen mit dunklem Rand als Kachelmuster
    const hammerMuster = () => { if (!hammer) { hammer = document.createElement('canvas'); hammer.width = hammer.height = 128; const q = hammer.getContext('2d'), zf = zufall(5);
      for (let i = 0; i < 420; i++) { const x = zf() * 128, y = zf() * 128, r = 2.2 + zf() * 3.6; for (const [dx, dy] of [[0, 0], [-128, 0], [0, -128], [-128, -128], [128, 0], [0, 128]]) { const g = q.createRadialGradient(x + dx - r * .25, y + dy - r * .25, 0, x + dx, y + dy, r); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.beginPath(); q.arc(x + dx, y + dy, r, 0, 7); q.fill(); } } } return hammer; };
    const tex = a => { const sc = dpS / 84; k.save(); k.setTransform(sc, 0, 0, sc, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = a; k.fillStyle = k.createPattern(hammerMuster(), 'repeat'); k.fillRect(0, 0, k.canvas.width / sc, k.canvas.height / sc); k.restore(); };
    // Eigene Ebene: fn zeichnet in ein Hilfsbild, das mit weichem Schlagschatten auf das Ziel gesetzt wird
    const schicht = (fn, sa = 0, sb = .2, sx = 0, sy = 0) => { const ziel = k, T = ziel.getTransform(); tmp = tmp || document.createElement('canvas'); tmp.width = ziel.canvas.width; tmp.height = ziel.canvas.height; const tk = tmp.getContext('2d'); tk.setTransform(T); tk.lineCap = 'round'; tk.lineJoin = 'round'; k = tk; fn(); k = ziel;
      ziel.save(); ziel.setTransform(1, 0, 0, 1, 0, 0); if (sa) { ziel.shadowColor = `rgba(0,8,14,${sa})`; ziel.shadowBlur = sb * dpS; ziel.shadowOffsetX = sx * dpS; ziel.shadowOffsetY = sy * dpS; } ziel.drawImage(tmp, 0, 0); ziel.restore(); };
    // Körper mit beliebigem Grundriss: form(e) zeichnet den Grundriss (um e eingezogen), der Körper entsteht aus dünnen Lagen von y0 bis y1
    const extr = (form, y0, y1, f, ton, einzug) => { const n = Math.max(2, Math.ceil((y1 - y0) * dpS / .8)); for (let i = 0; i <= n; i++) { const t = i / n; k.save(); k.transform(1, 0, ZX, ZY, 0, y0 + (y1 - y0) * t); form(einzug ? einzug(t) : 0); k.fillStyle = f; k.fill(); const o = ton && ton(t); if (o) { k.fillStyle = o; k.fill(); } k.restore(); } };
    const lackK = (x1, z1, T) => vl(x1 - .45, z1 + .45, x1 + .45, z1 - .45, 0, T[1], .44, T[1], .5, T[0], .58, T[2], 1, T[3]); /* Grundriss-Verlauf: nahe Fläche hell, Kante mit Glanz, hintere Fläche dunkel */
    const lackR = (cx, r, T) => vl(cx - r, 0, cx + r, 0, 0, T[3], .1, T[2], .3, T[0], .5, T[1], .82, T[2], 1, T[3]);
    const tonL = t => t > .92 ? `rgba(255,255,255,${(.38 * (t - .92) / .08).toFixed(3)})` : `rgba(0,14,20,${(.3 * (1 - t / .92) ** 1.6).toFixed(3)})`;
    const stahl = (x0, x1) => vl(x0, 0, x1, 0, 0, '#59636e', .1, '#98a3ae', .28, '#f8fafb', .4, '#d2d8de', .62, '#8f9aa6', .82, '#69737f', .93, '#a9b2bc', 1, '#58616c');
    const bruen = (x0, x1) => vl(x0, 0, x1, 0, 0, '#14181d', .25, '#5d6873', .45, '#2e353d', .85, '#15191e', 1, '#2c333b');
    // stehender Zylinder (Achse bei x, Tiefe cz) mit optionaler Deckfläche
    const zyl = (cx, y0, y1, r, f, deck, cz = 0) => { k.beginPath(); k.save(); k.transform(1, 0, ZX, ZY, 0, y0); k.arc(cx, cz, r, TH, TH + Math.PI); k.restore(); k.save(); k.transform(1, 0, ZX, ZY, 0, y1); k.arc(cx, cz, r, TH + Math.PI, TH + 2 * Math.PI); k.restore(); k.closePath(); k.fillStyle = f; k.fill(); rand('rgba(20,28,38,.35)');
      if (deck) { oben(y1, () => { k.beginPath(); k.arc(cx, cz, r, 0, 7); }); k.fillStyle = deck; k.fill(); rand('rgba(20,28,38,.3)'); } };
    // Quader: nahe Fläche, hintere Stirnfläche (rechts), Deckfläche, Lichtkante
    const kasten = (x0, y0, z0, x1, y1, z1, T, deck) => { const a = P(x0, y0, z1), b = P(x1, y0, z1), d2 = P(x1, y1, z1), e = P(x0, y1, z1), f = P(x1, y0, z0), g = P(x1, y1, z0), hh = P(x0, y1, z0);
      poly([b, f, g, d2]); k.fillStyle = vl(0, d2[1], 0, b[1], 0, T[2], 1, T[3]); k.fill(); poly([a, b, d2, e]); k.fillStyle = vl(0, e[1], 0, a[1], 0, T[0], .2, T[1], 1, T[2]); k.fill(); poly([e, d2, g, hh]); k.fillStyle = deck || T[4]; k.fill();
      k.strokeStyle = 'rgba(255,255,255,.45)'; k.lineWidth = px * 1.3; k.beginPath(); k.moveTo(e[0], e[1]); k.lineTo(d2[0], d2[1]); k.lineTo(g[0], g[1]); k.stroke(); poly([a, b, f, g, hh, e]); rand(T[5]); };
    const kugel = (u, q, r) => { kreis(u, q, r, rgv(u - r * .35, q + r * .4, r * .04, u, q, r, 0, '#d3dae1', .13, '#5c6670', .5, '#22282f', 1, '#07090b')); k.strokeStyle = 'rgba(255,255,255,.16)'; k.lineWidth = r * .09; k.beginPath(); k.arc(u, q, r * .86, -1.9, -.5); k.stroke(); };
    const schraube = (u, q, r = .1) => { kreis(u, q, r, '#252c33'); kreis(u, q, r * .82, rgv(u - r * .3, q + r * .3, 0, u, q, r, 0, '#eef1f4', 1, '#7f8a95')); k.beginPath(); for (let i = 0; i < 6; i++) k.lineTo(u + Math.cos(i * 1.0472) * r * .45, q + Math.sin(i * 1.0472) * r * .45); k.closePath(); k.fillStyle = '#1b2127'; k.fill(); };
    const bolzen = (x, y, z, r = .12) => { const sx = x + z * ZX; oben(y, () => { kreis(x, z, r * 1.55, '#aab3bd'); rand('rgba(30,38,48,.5)'); }); zyl(x, y, y + r * .8, r, stahl(sx - r, sx + r), null, z); oben(y + r * .8, () => { k.beginPath(); for (let i = 0; i < 6; i++) k.lineTo(x + Math.cos(i * 1.0472) * r, z + Math.sin(i * 1.0472) * r); k.closePath(); k.fillStyle = '#e1e6eb'; k.fill(); rand('rgba(30,38,48,.55)'); }); };
    const ik = (S, T, a, b) => { const dx = T[0] - S[0], dy = T[1] - S[1], d0 = Math.hypot(dx, dy) || 1, dd = Math.min(d0, a + b - .03), w = Math.atan2(dy, dx), A = Math.acos(L.clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1));
      return [[S[0] + Math.cos(w - A) * a, S[1] + Math.sin(w - A) * a], [S[0] + dx / d0 * dd, S[1] + dy / d0 * dd]]; }; /* Ellbogen zeigt nach hinten unten */
    // Zwischenbild für den Bereich x0…x1, y0…y1 (in u) anlegen und zeichnen lassen
    const zwischenbild = (B, x0, y0, x1, y1, fn) => { const cv = (B && B.cv) || document.createElement('canvas'); cv.width = Math.max(1, Math.ceil((x1 - x0) * dpS)); cv.height = Math.max(1, Math.ceil((y1 - y0) * dpS)); const q = cv.getContext('2d'); q.setTransform(dpS, 0, 0, -dpS, -x0 * dpS, y1 * dpS); q.lineCap = 'round'; q.lineJoin = 'round'; k = q; fn(); k = c; return { cv, x0, y0, x1, y1 }; };
    const stempel = (B, x, y, w) => { k.save(); k.translate(x, y); k.rotate(w); k.scale(1, -1); k.drawImage(B.cv, B.x0, -B.y1, B.x1 - B.x0, B.y1 - B.y0); k.restore(); };

    // ----- Wand des Technikraums: Putz, Lichteinfall, Lochwand mit Werkzeug, Brüstungskanal mit Steckdosen, Schatten -----
    const maleWand = (xl, xr, yu, yo, dunkel) => { const zf = zufall(7), bw = xr - xl, bh = yo - yu;
      k.fillStyle = dunkel ? vl(0, yo, 0, yu, 0, '#26303c', .6, '#1c242e', 1, '#12181f') : vl(0, yo, 0, yu, 0, '#eef0f1', .55, '#e0e3e5', 1, '#c6cacd'); k.fillRect(xl, yu, bw, bh);
      for (let i = 0; i < 320; i++) oval(xl + zf() * bw, yu + zf() * bh, .15 + zf() * .7, .06 + zf() * .25, 0, zf() < .5 ? (dunkel ? 'rgba(255,255,255,.01)' : 'rgba(255,255,255,.03)') : 'rgba(0,0,0,.012)');
      sprueh(dunkel ? 'rgba(150,185,220,.1)' : 'rgba(255,253,244,.6)', 1.1, () => { poly([[-10.5, 14], [-5.2, 14], [-1.6, 2.6], [-6.9, 2.6]]); k.fill(); poly([[-4.4, 14], [-1.6, 14], [2, 2.6], [-.8, 2.6]]); k.fill(); }); /* Licht vom Fenster links */
      { const x0 = 7.3, y0 = 4.9, w = 7.4, hh = 7.4; sprueh('rgba(0,0,0,.3)', .25, () => k.fillRect(x0 + .12, y0 - .15, w, hh)); k.fillStyle = dunkel ? '#3b4043' : '#d9cdb6'; k.fillRect(x0, y0, w, hh);
        k.fillStyle = dunkel ? 'rgba(0,0,0,.5)' : 'rgba(70,50,25,.42)'; for (let x = x0 + .3; x < x0 + w - .1; x += .4) for (let y = y0 + .3; y < y0 + hh - .1; y += .4) k.fillRect(x - .035, y - .035, .07, .07);
        k.strokeStyle = dunkel ? '#565c61' : '#a8adb2'; k.lineWidth = .14; k.strokeRect(x0, y0, w, hh);
        sprueh('rgba(0,0,0,.35)', .12, () => { k.fillRect(8.42, 6.7, .26, 3.3); k.fillRect(8, 9.75, 1.2, .5); k.fillRect(9.95, 9.85, 3.2, .16); k.fillRect(11.75, 5.9, .2, 2.9); k.fillRect(12.45, 5.9, .2, 2.9); k.fillRect(13.15, 5.9, .2, 2.9); });
        k.fillStyle = vl(8.3, 0, 8.56, 0, 0, '#9c6f3d', .4, '#c9995e', 1, '#8a5f31'); L.rr(k, 8.3, 6.8, .26, 3.1, .08); k.fill(); k.fillStyle = vl(0, 10.4, 0, 9.9, 0, '#8f9aa6', .5, '#5a646f', 1, '#39424c'); L.rr(k, 7.86, 9.88, 1.2, .5, .06); k.fill(); /* Schlosserhammer */
        k.strokeStyle = '#b83a2e'; k.lineWidth = .15; bahn('M', 10, 10.05, 'L', 10, 11.1, 'L', 13.1, 11.1, 'L', 13.1, 10.05); k.stroke(); linie(10, 10.05, 13.1, 10.05, '#aeb7c0', .07); k.fillStyle = '#2b333c'; L.rr(k, 9.5, 9.7, .55, 1.15, .14); k.fill(); /* Metallbügelsäge */
        [11.6, 12.3, 13].forEach((x, i) => { k.fillStyle = vl(x, 0, x + .2, 0, 0, '#69737f', .5, '#b9c2cb', 1, '#59636e'); k.fillRect(x, 6 + i * .12, .2, 2 - i * .12); k.fillStyle = vl(x - .05, 0, x + .25, 0, 0, '#9c6f3d', .4, '#d0a064', 1, '#8a5f31'); L.rr(k, x - .05, 8, .3, .85, .1); k.fill(); }); /* Feilen */
        k.fillStyle = dunkel ? 'rgba(28,36,46,.45)' : 'rgba(228,231,233,.4)'; k.fillRect(x0 - .2, y0 - .4, w + .5, hh + .6); } /* Dunst rückt die Lochwand nach hinten */
      k.fillStyle = dunkel ? vl(0, 2.3, 0, 1.55, 0, '#566270', .2, '#44505d', 1, '#323c47') : vl(0, 2.3, 0, 1.55, 0, '#fcfcfd', .2, '#eff1f3', 1, '#d6dade'); k.fillRect(xl, 1.55, bw, .75); k.fillStyle = 'rgba(0,0,0,.2)'; k.fillRect(xl, 1.46, bw, .09); k.fillStyle = 'rgba(0,0,0,.1)'; k.fillRect(xl, 1.9, bw, .02); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(xl, 2.27, bw, .03);
      [-9.2, 6.1, 11.5].forEach(x => { for (const dx of [0, .62]) { L.rr(k, x + dx, 1.63, .56, .56, .06); k.fillStyle = dunkel ? '#8793a0' : '#f5f6f7'; k.fill(); rand('rgba(60,72,84,.5)'); kreis(x + dx + .28, 1.91, .2, 'rgba(0,0,0,.13)'); kreis(x + dx + .19, 1.91, .03, '#222a32'); kreis(x + dx + .37, 1.91, .03, '#222a32'); } });
      sprueh(dunkel ? 'rgba(0,0,0,.42)' : 'rgba(40,48,58,.22)', .55, () => { k.fillRect(3.1, 1.2, .9, 10); k.fillRect(-1, 9.3, 7.2, 3.5); k.fillRect(4.5, 8.6, 1.6, 3); k.fillRect(-1.8, 3.6, 4.6, .9); }); /* Schatten der Maschine */
      sprueh(dunkel ? 'rgba(0,0,0,.3)' : 'rgba(40,48,58,.14)', .8, () => { oval(PX + 2, 10.1, 1.5, 1.7, 0); k.fill(); k.fillRect(PX + .2, yu, 2.8, 9 - yu); });
      k.fillStyle = rgv((xl + xr) / 2, (yu + yo) / 2 + 1, bh * .35, (xl + xr) / 2, (yu + yo) / 2, Math.hypot(bw, bh) * .62, 0, 'rgba(0,0,0,0)', 1, dunkel ? 'rgba(0,0,0,.4)' : 'rgba(20,28,38,.2)'); k.fillRect(xl, yu, bw, bh); };

    // ----- Werkbank und feststehende Maschinenteile -----
    const maleMaschine = (xl, xr) => { const zf = zufall(11), BX0 = -3.75, BX1 = Math.max(16, xr + 1), BZ = 2.3, BD = .62;
      // Untergestell der Werkbank (Stahlrahmen), darauf die Buche-Multiplexplatte
      seite(BZ - .35, () => { k.fillStyle = vl(0, -BD, 0, -3, 0, '#151b22', .3, '#2f3b47', 1, '#252f3a'); k.fillRect(BX0 + .3, -4, BX1 - BX0, 4 - BD); k.fillStyle = vl(BX0 + .3, 0, BX0 + 1, 0, 0, '#3d4a58', .4, '#566575', 1, '#2f3b47'); k.fillRect(BX0 + .3, -4, .7, 4 - BD - .25); });
      oben(0, () => { k.save(); k.beginPath(); k.rect(BX0, -BZ, BX1 - BX0, 2 * BZ); k.clip(); k.fillStyle = vl(BX0, -BZ, BX0 + 9, BZ, 0, '#d2ac7b', .5, '#dcb98a', 1, '#d6b080'); k.fillRect(BX0, -BZ, BX1 - BX0, 2 * BZ);
        for (let i = 0; i < 9; i++) { k.fillStyle = `rgba(${i % 2 ? '120,70,25' : '255,236,205'},${(.04 + zf() * .08).toFixed(3)})`; k.fillRect(BX0, -BZ + zf() * 4.2, BX1 - BX0, .2 + zf() * .5); }
        for (let i = 0; i < 90; i++) { const zz = -BZ + zf() * 2 * BZ; k.strokeStyle = `rgba(112,64,24,${(.07 + zf() * .16).toFixed(3)})`; k.lineWidth = .02 + zf() * .05; k.beginPath(); let x = BX0 - zf() * 2; k.moveTo(x, zz); while (x < BX1) { k.quadraticCurveTo(x + .8, zz + (zf() - .5) * .16, x + 1.6, zz + (zf() - .5) * .05); x += 1.6; } k.stroke(); }
        for (let i = 0; i < 260; i++) { k.fillStyle = 'rgba(95,55,22,.22)'; k.fillRect(BX0 + zf() * (BX1 - BX0), -BZ + zf() * 2 * BZ, .06 + zf() * .16, .025); } /* Poren */
        sprueh('rgba(255,248,230,.4)', .5, () => k.fillRect(-3.4, .9, BX1, .6)); /* Glanz der Lackierung */
        sprueh('rgba(45,24,8,.34)', .6, () => L.rr(k, -1.3, -2.9, 5, 3.6, .3) || k.fill()); /* Schatten von Tisch und Kopf */
        sprueh('rgba(40,20,6,.55)', .28, () => { L.rr(k, -2.1, -2.1, 6.55, 3.6, .3); k.fill(); }); sprueh('rgba(30,14,4,.6)', .06, () => { L.rr(k, -2.4, -1.82, 6.56, 3.62, .32); k.fill(); }); /* Schlag- und Kontaktschatten des Fußes */
        sprueh('rgba(40,20,6,.4)', .08, () => k.fillRect(7.05, .5, 2.4, .5)); k.restore(); });
      seite(BZ, () => { k.fillStyle = vl(0, 0, 0, -BD, 0, '#d9b683', .12, '#c79e6a', 1, '#a67c4a'); k.fillRect(BX0, -BD, BX1 - BX0, BD); k.fillStyle = 'rgba(92,52,20,.34)'; for (let i = 0; i < 11; i++) k.fillRect(BX0, -BD + (i + .5) * BD / 11, BX1 - BX0, BD / 26); k.fillStyle = 'rgba(255,244,220,.55)'; k.fillRect(BX0, -.035, BX1 - BX0, .035); k.fillStyle = 'rgba(40,20,5,.35)'; k.fillRect(BX0, -BD, BX1 - BX0, .05); });
      // Handfeger-Pinsel für die Späne liegt bereit
      seite(.75, () => { k.fillStyle = vl(0, .24, 0, .02, 0, '#e2bd87', .4, '#c2935a', 1, '#8a5f31'); L.rr(k, 7.95, .04, 1.45, .2, .1); k.fill(); k.fillStyle = vl(0, .29, 0, 0, 0, '#eef1f4', .4, '#aab3bd', 1, '#69737f'); k.fillRect(7.6, .01, .4, .27); k.fillStyle = vl(0, .3, 0, 0, 0, '#4a3524', .5, '#22170e', 1, '#120b06'); bahn('M', 7.6, .01, 'L', 7.6, .28, 'L', 7.05, .33, 'L', 7.02, -.03, 'Z'); k.fill(); k.strokeStyle = 'rgba(190,150,105,.35)'; k.lineWidth = .012; for (let i = 0; i < 9; i++) { k.beginPath(); k.moveTo(7.6, .03 + i * .03); k.lineTo(7.04, -.01 + i * .04); k.stroke(); } });
      // Fuß: Gussplatte mit Fase, Langlöchern und Säulenflansch, auf der Werkbank verschraubt
      schicht(() => { const form = e => L.rr(k, -2.35 + e, -1.75 + e, 6.45 - 2 * e, 3.5 - 2 * e, .3);
        extr(form, 0, .5, lackK(4.1, 1.75, PET), tonL, t => t > .8 ? (t - .8) / .2 * .1 : 0);
        oben(.5, () => { form(.1); k.fillStyle = vl(-2.35, -1.75, 3, 1.75, 0, '#4fa6b6', .5, '#5ab1c0', 1, '#4296a7'); k.fill(); k.save(); k.clip(); sprueh('rgba(255,255,255,.22)', .4, () => k.fillRect(-2.2, .3, 3.6, .7)); sprueh('rgba(0,25,32,.4)', .3, () => { kreis(2.75, -.25, 1.05); k.fill(); }); k.restore();
          for (const z0 of [-1.06, .84]) { k.fillStyle = '#0a252c'; L.rr(k, -1.9, z0, 3, .22, .11); k.fill(); k.fillStyle = 'rgba(110,190,205,.5)'; L.rr(k, -1.86, z0, 2.92, .07, .03); k.fill(); }
          form(.1); strich('rgba(255,255,255,.3)', .04); });
        extr(e => { k.beginPath(); k.arc(2.6, 0, .84 - e, 0, 7); }, .5, 1.3, lackR(2.6, .84, PET), tonL, t => .27 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2));
        oben(1.3, () => kreis(2.6, 0, .57, PET[4])); tex(.5);
        [[-1.95, -1.38], [3.72, -1.38], [-1.95, 1.38], [3.72, 1.38]].forEach(([x, z]) => bolzen(x, .5, z, .13));
        [[2.6 - .68, 0], [2.6 + .2, .62], [2.6 + .2, -.62]].forEach(([x, z]) => bolzen(x, .62, z, .07)); }, .55, .1, .05, .07);
      // Säule (geschliffenes Stahlrohr) mit Zahnstange für die Tischhöhe
      const saeule = y0 => { zyl(2.6, y0, 11, .4, stahl(2.2, 3)); k.fillStyle = 'rgba(255,255,255,.5)'; k.fillRect(2.42, y0, .025, 11 - y0); k.fillStyle = vl(2.2, 0, 2.34, 0, 0, '#2c343d', .5, '#6e7985', 1, '#353e48'); k.fillRect(2.2, Math.max(y0, 1.5), .13, 8.4 - Math.max(y0, 1.5)); k.strokeStyle = 'rgba(10,14,18,.6)'; k.lineWidth = .018; k.beginPath(); for (let y = Math.max(y0, 1.5) + .02; y < 8.4; y += .075) { k.moveTo(2.2, y); k.lineTo(2.33, y + .02); } k.stroke(); };
      saeule(1.25);
      // Schlüsselhalter an der Säule
      const halter = () => { zyl(2.6, 6.5, 6.72, .46, bruen(2.14, 3.06), '#3a434c'); linie(3, 6.58, 3.52, 6.58, '#1f262d', .1); linie(3.52, 6.58, 3.52, 6.72, '#1f262d', .1); linie(3.02, 6.61, 3.5, 6.61, 'rgba(255,255,255,.25)', .02); };
      // Tischhalter: Klemmschelle mit Schlitz, Tragarm mit Rippe, Klemmhebel und Kurbel
      schicht(() => { seite(0, () => { poly([[2.2, 2.74], [2.2, 3.4], [.1, 3.4], [.1, 3.28]]); k.fillStyle = PET[3]; k.fill(); });
        extr(() => poly([[2.3, -.55], [2.3, .55], [0, .85], [0, -.85]]), 3.2, 3.52, lackK(2.3, .55, PET), tonL);
        extr(() => { k.beginPath(); k.arc(2.6, 0, .64, 0, 7); }, 2.7, 3.97, lackR(2.6, .64, PET), tonL); oben(3.97, () => kreis(2.6, 0, .64, PET[4])); tex(.5);
        seite(.64, () => { linie(2.62, 2.72, 2.62, 3.95, 'rgba(4,22,28,.75)', .035); schraube(2.82, 3.02, .09); schraube(2.82, 3.66, .09); });
        linie(3.2, 3.42, 4.02, 3.02, '#59636e', .15); linie(3.2, 3.42, 4.02, 3.02, '#cdd4db', .09); linie(3.2, 3.45, 4, 3.06, 'rgba(255,255,255,.7)', .025); kugel(4.06, 3, .19);
        { const [hx, hy] = P(2.3, 3.32, .7), [gx, gy] = P(2.05, 2.86, .86), [ex, ey] = P(2.05, 2.86, 1.5); kreis(hx, hy, .2, '#2a323b'); kreis(hx, hy, .14, rgv(hx - .04, hy + .05, 0, hx, hy, .14, 0, '#eef1f4', 1, '#7f8a95')); linie(hx, hy, gx, gy, '#59636e', .13); linie(hx, hy, gx, gy, '#cdd4db', .07); linie(gx, gy, ex, ey, '#0e1114', .2); linie(gx + .03, gy + .05, ex + .03, ey + .05, 'rgba(255,255,255,.28)', .04); } }, .4, .16, .05, .12);
      saeule(3.97); halter();
      // Bohrtisch: lackierter Gusskörper, plangeschliffene Fläche mit zwei T-Nuten und Rinne
      schicht(() => { const form = e => L.rr(k, -2.3 + e, -1.75 + e, 4.15 - 2 * e, 3.5 - 2 * e, .24);
        extr(form, 3.5, 3.95, lackK(1.85, 1.75, PET), tonL, t => t > .85 ? (t - .85) / .15 * .05 : (t < .2 ? (.2 - t) * .3 : 0)); tex(.5);
        oben(3.95, () => { form(.05); k.fillStyle = vl(-2.3, -1.75, 1.85, 1.75, 0, '#c9d0d7', .5, '#aeb7c0', 1, '#919ba5'); k.fill(); k.save(); k.clip();
          for (let i = 0; i < 80; i++) { k.strokeStyle = zf() < .5 ? `rgba(255,255,255,${(.05 + zf() * .14).toFixed(3)})` : `rgba(30,40,50,${(.04 + zf() * .1).toFixed(3)})`; k.lineWidth = .02 + zf() * .07; k.beginPath(); k.arc(-.2, -7.5, 5.6 + zf() * 4, .8, 2.35); k.stroke(); } /* Schleifbild */
          sprueh('rgba(255,255,255,.4)', .35, () => { poly([[-2.4, .2], [-1.2, .2], [-.2, 1.8], [-1.4, 1.8]]); k.fill(); });
          form(.24); strich('rgba(40,50,60,.5)', .06); form(.28); strich('rgba(255,255,255,.35)', .025);
          for (const z0 of [-.95, .95]) { k.fillStyle = '#10161b'; k.fillRect(-2.3, z0 - .09, 4.2, .18); k.fillStyle = '#56616b'; k.fillRect(-2.3, z0 - .09, 4.2, .06); k.fillStyle = 'rgba(255,255,255,.4)'; k.fillRect(-2.3, z0 + .09, 4.2, .02); }
          kreis(0, 0, .17, '#10161b'); k.restore(); form(.05); strich('rgba(255,255,255,.4)', .03); });
        quer(1.85, () => { for (const z0 of [-.95, .95]) { k.fillStyle = '#081318'; k.fillRect(z0 - .09, 3.76, .18, .2); k.fillRect(z0 - .2, 3.66, .4, .12); } }); }, .5, .32, .1, .3);
      // Motor: Motorplatte, Lüfterhaube, Rippengehäuse, Klemmkasten mit Kabelverschraubung, Netzkabel zur Steckdose
      schicht(() => { kasten(3.28, 9.1, -.95, 3.62, 11.3, .95, PET); tex(.5);
        zyl(4.32, 8.36, 8.9, .75, vl(3.57, 0, 5.07, 0, 0, '#12161a', .28, '#4d5762', .55, '#23292f', 1, '#0a0d10'));
        k.strokeStyle = 'rgba(0,0,0,.5)'; k.lineWidth = .03; for (let i = 0; i < 4; i++) { k.beginPath(); k.save(); k.transform(1, 0, ZX, ZY, 0, 8.44 + i * .09); k.arc(4.32, 0, .75, TH + .5, TH + 2.4); k.restore(); k.stroke(); }
        zyl(4.32, 8.86, 11.38, .7, vl(3.62, 0, 5.02, 0, 0, '#2c353e', .12, '#6f7c89', .3, '#bcc7d1', .48, '#84909c', .8, '#3b4550', 1, '#1c2329'));
        for (let a = -1.4; a <= 1.41; a += .155) { const x = 4.32 + .7 * Math.sin(a) + ZX * .7 * Math.cos(a), dy = ZY * .7 * Math.cos(a); linie(x, 9.05 + dy, x, 11.2 + dy, 'rgba(12,16,20,.5)', .035); linie(x + .035, 9.05 + dy, x + .035, 11.2 + dy, 'rgba(255,255,255,.2)', .02); } /* Kühlrippen */
        kasten(3.98, 9.72, .62, 4.68, 10.42, .98, ANT); seite(.98, () => { [[4.05, 9.79], [4.61, 9.79], [4.05, 10.35], [4.61, 10.35]].forEach(([u, q]) => kreis(u, q, .04, '#b6bfc8')); k.fillStyle = '#f2c230'; bahn('M', 4.33, 10.2, 'L', 4.48, 9.95, 'L', 4.18, 9.95, 'Z'); k.fill(); k.fillStyle = '#1b2127'; bahn('M', 4.35, 10.13, 'L', 4.3, 10.04, 'L', 4.345, 10.04, 'L', 4.31, 9.98, 'L', 4.37, 10.06, 'L', 4.33, 10.06, 'Z'); k.fill(); }); /* Warnzeichen elektrische Spannung */
        seite(.7, () => { L.rr(k, 4, 10.62, .66, .42, .03); k.fillStyle = vl(4, 0, 4.66, 0, 0, '#dfe4e9', 1, '#aab3bd'); k.fill(); k.fillStyle = 'rgba(40,50,60,.6)'; [0, 1, 2].forEach(i => k.fillRect(4.06, 10.7 + i * .1, i ? .52 : .3, .03)); });
        zyl(4.5, 9.5, 9.72, .1, bruen(4.5 + .8 * ZX - .1, 4.5 + .8 * ZX + .1), null, .8);
        const [kx, ky] = P(4.5, 9.52, .8); bahn('M', kx, ky, 'C', kx + .05, ky - 3.2, 5.3, 2.3, 6.2, 1.94); strich('#0c0f12', .13); bahn('M', kx - .03, ky, 'C', kx + .02, ky - 3.2, 5.27, 2.33, 6.17, 1.97); strich('rgba(255,255,255,.2)', .025);
        kreis(6.38, 1.91, .22, '#1a2026'); kreis(6.36, 1.93, .15, '#2e363f'); L.rr(k, 6.05, 1.8, .3, .22, .06); k.fillStyle = '#1a2026'; k.fill(); }, .4, .25, .08, .2);
      // Maschinenkopf (Spindelstock) aus Guss, Hammerschlaglack
      schicht(() => { const form = e => rr4(-1.25 + e, -1.2 + e, 4.55 - 2 * e, 2.4 - 2 * e, .15, .15, .15, .6);
        extr(form, 8.8, 11.4, lackK(3.3, 1.2, PET), tonL, t => t < .05 ? (.05 - t) * 2 : 0); tex(.55);
        atop(() => seite(1.2, () => { sprueh('rgba(255,255,255,.2)', .3, () => k.fillRect(-.7, 10.85, 3.8, .22)); sprueh('rgba(0,22,30,.45)', .3, () => k.fillRect(-1.75, 8.6, .55, 3)); sprueh('rgba(0,22,30,.3)', .22, () => k.fillRect(-1.4, 8.62, 4.9, .28)); sprueh('rgba(255,255,255,.16)', .2, () => k.fillRect(-.75, 9, .25, 2.3)); }));
        seite(1.2, () => { kreis(2.465, 9.32, .56, PET[2]); rand(PET[5]); kreis(2.465, 9.32, .47, rgv(2.4, 9.42, .05, 2.465, 9.32, .47, 0, PET[0], 1, PET[1]));
          L.rr(k, .24, 9.35, .24, 1.36, .03); k.fillStyle = vl(.24, 0, .48, 0, 0, '#fafbfc', 1, '#d5dae0'); k.fill(); rand('rgba(60,72,84,.55)'); k.fillStyle = '#1a2026'; for (let i = 0; i <= 12; i++) k.fillRect(.24, 10.553 - i * .095, i % 5 ? .09 : .15, .016); /* Skala des Tiefenanschlags */
          kreis(-.3, 10.72, .34, '#fff'); kreis(-.3, 10.72, .31, '#1c5fc0'); k.fillStyle = '#fff'; L.rr(k, -.5, 10.67, .17, .12, .04); k.fill(); L.rr(k, -.27, 10.67, .17, .12, .04); k.fill(); k.fillRect(-.56, 10.72, .52, .03); /* Gebotszeichen „Augenschutz benutzen“ */
          bahn('M', 1.2, 11.06, 'L', 1.54, 10.46, 'L', .86, 10.46, 'Z'); k.fillStyle = '#f2c230'; k.fill(); strich('#1b2127', .045); k.fillStyle = '#1b2127'; k.fillRect(1.175, 10.66, .05, .24); kreis(1.2, 10.57, .035, '#1b2127'); /* allgemeines Warnzeichen */
          L.rr(k, 1.75, 10.52, .98, .52, .04); k.fillStyle = vl(1.75, 11.04, 2.73, 10.52, 0, '#f4f6f8', .5, '#cfd5db', 1, '#e6eaee'); k.fill(); rand('rgba(60,72,84,.5)'); k.fillStyle = 'rgba(40,50,60,.6)'; [0, 1, 2, 3].forEach(i => k.fillRect(1.82, 10.6 + i * .1, i === 3 ? .5 : .84, .03)); kreis(1.8, 10.99, .02, '#59636e'); kreis(2.68, 10.99, .02, '#59636e'); /* Typenschild ohne Marke */
          schraube(3.05, 9.05, .1); schraube(3.05, 11.1, .1); schraube(-.45, 9.08, .08); });
        kasten(.5, 9.1, 1.2, 1.02, 9.3, 1.56, PET); oben(9.3, () => kreis(.76, 1.38, .08, '#06181d')); }, .5, .3, .1, .3);
      // Riemenkasten: Wanne in Maschinenfarbe, lichtgrauer Deckel mit gerundeter Kante, Schaltkasten und Drehzahlanzeige
      schicht(() => { const form = e => rr4(-1.6 + e, -1.3 + e, 6.7 - 2 * e, 2.6 - 2 * e, .5, .5, .5, .7);
        extr(form, 11.4, 11.74, lackK(5.1, 1.3, PET), tonL); tex(.5);
        extr(e => form(e - .03), 11.76, 12.45, lackK(5.13, 1.33, GRAU), t => t > .7 ? `rgba(255,255,255,${(.6 * (t - .7) / .3).toFixed(3)})` : `rgba(30,40,52,${(.16 * (1 - t / .7)).toFixed(3)})`, t => t > .7 ? .22 * (1 - Math.sqrt(1 - ((t - .7) / .3) ** 2)) : 0);
        oben(12.45, () => { form(.19); k.fillStyle = vl(-1.6, -1.3, 5.1, 1.3, 0, '#fbfcfd', .6, '#eceff2', 1, '#d9dee4'); k.fill(); k.save(); k.clip(); sprueh('rgba(255,255,255,.7)', .3, () => k.fillRect(-1.2, .1, 5.6, .5)); sprueh('rgba(70,85,100,.2)', .4, () => k.fillRect(-1.6, -1.5, 7, .7)); k.restore(); });
        tex(.2); zyl(-.85, 12.45, 12.58, .15, bruen(-1, -.7), '#3a434c');
        seite(1.33, () => { k.fillStyle = vl(4.4, 0, 4.66, 0, 0, '#eef1f4', .5, '#aab3bd', 1, '#7f8a95'); L.rr(k, 4.42, 11.56, .22, .44, .04); k.fill(); rand('rgba(40,50,60,.6)'); kreis(4.53, 11.9, .035, '#59636e');
          L.rr(k, 1.7, 11.74, 2.72, .54, .07); k.fillStyle = '#12171c'; k.fill(); strich('#aab3bd', .035); L.rr(k, 1.78, 11.8, 2.56, .42, .04); k.fillStyle = vl(0, 12.22, 0, 11.8, 0, '#06090c', 1, '#0f171d'); k.fill(); });
        kasten(-1.165, 11.5, 1.3, 1.385, 12.42, 1.45, ANT); seite(1.45, () => { L.rr(k, -1.11, 11.56, 2.44, .8, .06); k.fillStyle = vl(0, 12.36, 0, 11.56, 0, '#39434e', 1, '#262e37'); k.fill(); strich('rgba(255,255,255,.18)', .02); [[-1.05, 11.62], [1.27, 11.62], [-1.05, 12.3], [1.27, 12.3]].forEach(([u, q]) => kreis(u, q, .03, '#aab3bd')); }); }, .38, .14, .03, .13);
    };

    // ----- Person: Arm- und Handteile (liegen entlang +x, Gelenk im Ursprung); d = 1 zeichnet den hinteren, verschatteten Arm -----
    const kleid = Z => Z.eng ? ['#f6c865', '#e8ab3e', '#c6882a', '#96621a'] : ['#a99bf2', '#8573df', '#6351bc', '#44358c'];
    const rundV = (hb, F, d) => vl(0, hb, 0, -hb, 0, F[Math.min(3, 1 + d)], .28, F[d], .62, F[Math.min(3, 1 + d)], 1, F[Math.min(3, 2 + d)]);
    const falten = (dunkel, hell, weite, fn) => { sprueh(dunkel, weite, () => { k.lineWidth = weite * .8; fn(0); }); sprueh(hell, weite, () => { k.lineWidth = weite * .7; fn(.09); }); }; /* Stofffalte: weiche dunkle Rinne, daneben heller Rücken */
    const armOber = (l, Z, d, nurAermel) => { const K = kleid(Z); k.save(); k.scale(1, Z.eng ? 1.16 : 1);
      if (Z.eng) { const haut = () => bahn('M', 0, .46, 'C', l * .3, .52, l * .7, .44, l, .37, 'C', l + .4, .2, l + .4, -.2, l, -.37, 'C', l * .7, -.42, l * .35, -.5, 0, -.46, 'Z'); if (!nurAermel) { haut(); k.fillStyle = rundV(.5, HAUT, d); k.fill();
        k.save(); haut(); k.clip(); sprueh('rgba(150,85,55,.4)', .2, () => { k.lineWidth = .22; bahn('M', l * .3, -.52, 'Q', l * .6, -.46, l + .2, -.4); k.stroke(); }); sprueh('rgba(255,242,228,.4)', .16, () => { k.lineWidth = .14; bahn('M', l * .5, .2, 'L', l * .92, .13); k.stroke(); }); k.restore(); } /* nurAermel: die Haut zeichnet armHaut (vorderer Arm) */
        const ae = () => bahn('M', -.2, .62, 'C', l * .2, .68, l * .4, .62, l * .5, .56, 'L', l * .52, -.54, 'C', l * .35, -.62, l * .15, -.66, -.2, -.62, 'C', -.78, -.4, -.78, .4, -.2, .62, 'Z'); ae(); k.fillStyle = rundV(.66, K, d); k.fill();
        k.save(); ae(); k.clip(); falten('rgba(90,50,0,.32)', 'rgba(255,240,200,.3)', .1, o => { bahn('M', l * .12, .4 + o, 'Q', l * .3, .1 + o, l * .5, -.2 + o); k.stroke(); bahn('M', l * .2, -.1 + o, 'Q', l * .36, -.36 + o, l * .5, -.42 + o); k.stroke(); }); k.fillStyle = 'rgba(70,35,0,.2)'; k.fillRect(l * .455, -.7, l * .07, 1.4); k.restore(); linie(l * .455, .57, l * .47, -.55, 'rgba(255,250,225,.35)', .025); }
      else { const ae = () => bahn('M', -.2, .64, 'C', l * .3, .72, l * .75, .64, l + .1, .56, 'C', l + .55, .3, l + .55, -.3, l + .1, -.56, 'C', l * .7, -.68, l * .3, -.7, -.2, -.64, 'C', -.82, -.42, -.82, .42, -.2, .64, 'Z'); ae(); k.fillStyle = rundV(.7, K, d); k.fill();
        k.save(); ae(); k.clip(); falten('rgba(28,16,80,.4)', 'rgba(222,214,255,.34)', .12, o => { bahn('M', l * .55, .56 + o, 'Q', l * .78, .12 + o, l + .1, -.3 + o); k.stroke(); bahn('M', l * .32, -.2 + o, 'Q', l * .6, -.5 + o, l * .95, -.52 + o); k.stroke(); bahn('M', l * .08, .34 + o, 'Q', l * .28, .02 + o, l * .52, -.12 + o); k.stroke(); bahn('M', l * .7, .6 + o, 'Q', l * .9, .4 + o, l + .3, .2 + o); k.stroke(); }); k.restore(); } k.restore(); };
    const armUnter = (l, Z, d, hs) => { const K = kleid(Z); k.save(); k.scale(1, Z.eng ? 1.16 : 1);
      if (Z.eng) { const haut = () => bahn('M', 0, .38, 'C', l * .3, .43, l * .7, .32, l, .27, 'L', l, -.27, 'C', l * .7, -.3, l * .3, -.45, 0, -.38, 'C', -.5, -.25, -.5, .25, 0, .38, 'Z'); haut(); k.fillStyle = rundV(.43, HAUT, d); k.fill();
        k.save(); haut(); k.clip(); sprueh('rgba(150,85,55,.4)', .18, () => { k.lineWidth = .18; bahn('M', 0, -.44, 'Q', l * .5, -.42, l, -.3); k.stroke(); }); sprueh('rgba(255,242,228,.4)', .14, () => { k.lineWidth = .1; bahn('M', l * .1, .16, 'L', l * .8, .1); k.stroke(); }); k.restore(); }
      else { bahn('M', l * .8, .3, 'L', l, .27, 'L', l, -.27, 'L', l * .8, -.3, 'Z'); { const q = L.mal.figur.farben('#ecbf98', d ? .84 : 1); k.fillStyle = rundV(.3, [q.H, q.B, q.S, q.D], d); } k.fill(); /* Hautfarben wie die Hand */
        const ae = () => bahn('M', 0, .56, 'C', l * .3, .6, l * .6, .62, l * .85, .56, 'L', l * .86, -.6, 'C', l * .6, -.68, l * .3, -.62, 0, -.56, 'C', -.55, -.4, -.55, .4, 0, .56, 'Z'); ae(); k.fillStyle = rundV(.64, K, d); k.fill();
        k.save(); ae(); k.clip(); falten('rgba(28,16,80,.4)', 'rgba(222,214,255,.34)', .11, o => { bahn('M', l * .1, .5 + o, 'Q', l * .3, .1 + o, l * .5, -.3 + o); k.stroke(); bahn('M', l * .45, .56 + o, 'Q', l * .62, .2 + o, l * .84, -.1 + o); k.stroke(); bahn('M', l * .55, -.3 + o, 'Q', l * .7, -.56 + o, l * .86, -.56 + o); k.stroke(); }); k.restore();
        L.rr(k, l * .84, -.42, l * .1, .84, .1); k.fillStyle = rundV(.42, [K[1], K[2], K[3], K[3]], d); k.fill(); k.strokeStyle = 'rgba(20,10,60,.35)'; k.lineWidth = .02; k.beginPath(); for (let q = -.36; q < .4; q += .09) { k.moveTo(l * .845, q); k.lineTo(l * .935, q); } k.stroke(); /* Strickbündchen */
        if (!hs) { k.fillStyle = vl(0, .3, 0, -.3, 0, '#3a3f47', .4, '#23272d', 1, '#111418'); k.fillRect(l - .46, -.29, .2, .58); kreis(l - .36, .02, .22, rgv(l - .4, .08, 0, l - .36, .02, .22, 0, '#f4f6f8', .7, '#aab3bd', 1, '#69737f')); kreis(l - .36, .02, .16, '#fbfcfd'); linie(l - .36, .02, l - .36, .13, '#1b2127', .025); linie(l - .36, .02, l - .28, .0, '#1b2127', .025); } } k.restore(); }; /* Armbanduhr */
    // Hand der Person: gemeinsame Hand aus figur.js (L.mal.figur.hand). Hier zeigt y nach oben, die Hand zeichnet mit y nach unten → gespiegelt aufrufen (Handrücken oben).
    // greift = Faust um den Kugelknauf des Vorschubhebels (von der Daumenseite, Kugel bei KG), sonst lockere Hand. dreh = Winkel (Bild, y nach oben), um den das Bild danach noch gedreht wird – für das Licht von links oben.
    const KG = L.mal.figur.hand.KUGEL, KGX = KG[0], KGY = -KG[1];
    const handBild = (greift, hs, d, dreh = 0) => { const o = { handschuh: hs ? '#e4e8ec' : null, dreh: -dreh };
      if (greift) o.obj = () => { k.save(); k.scale(1, -1); k.translate(KGX, KGY); k.rotate(-dreh); kugel(0, 0, KG[2]); k.restore(); }; /* Knauf in der Hand (Glanzlicht bleibt oben links) */
      k.save(); k.scale(1, -1); L.mal.figur.hand(k, greift ? 'kugel' : 'locker', '#ecbf98', d ? .84 : 1, 0, 1, o); k.restore();
      if (hs) { L.rr(k, -.4, -.33, .5, .66, .1); k.fillStyle = vl(0, .33, 0, -.33, 0, d ? '#2c5f97' : '#4d8fd0', .3, d ? '#2f69a6' : '#3f83c6', 1, '#1f4f86'); k.fill(); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(-.33, -.28, .05, .56); k.fillStyle = 'rgba(10,30,60,.3)'; k.fillRect(.04, -.3, .035, .6); } }; /* Stulpe des Arbeitshandschuhs */
    // Nackter Arm (enge Kleidung, kurzer Ärmel) des vorderen Arms in Weltkoordinaten (y nach oben): Oberarm aus dem Ärmel, Ellenbogen, Unterarm bis ins Handgelenk – ein Umriss,
    // dieselben Hautfarben, dieselbe Schattierung und Konturstärke wie die Hand aus figur.js. Links der Laufrichtung S → E → W liegt die Beugeseite (Bizeps, Ellenbeuge),
    // rechts die Streckseite (Trizeps, Ellenbogenhöcker). Der Unterarm ist am Ellenbogen durch die Muskelbäuche breit und verjüngt sich zum flachen Handgelenk.
    const armHaut = (S, E, W) => { const p = L.mal.figur.farben('#ecbf98'), LX = -.6, LY = .8, bu = (t, m, w) => Math.exp(-(((t - m) / w) ** 2));
      const u1 = [E[0] - S[0], E[1] - S[1]], l1 = Math.hypot(u1[0], u1[1]) || 1, a1 = [u1[0] / l1, u1[1] / l1], n1 = [-a1[1], a1[0]];
      const u2 = [W[0] - E[0], W[1] - E[1]], l2 = Math.hypot(u2[0], u2[1]) || 1, a2 = [u2[0] / l2, u2[1] / l2], n2 = [-a2[1], a2[0]];
      const bi = [n1[0] + n2[0], n1[1] + n2[1]], bl = Math.hypot(bi[0], bi[1]) || 1, nb = [bi[0] / bl, bi[1] / bl];
      const at = (A, u, t) => [A[0] + u[0] * t, A[1] + u[1] * t], off = (P, n, r) => [P[0] + n[0] * r, P[1] + n[1] * r];
      const li = [], re = [], li2 = [], re2 = [];
      for (let i = 0; i < 8; i++) { const t = i / 8, P = at(S, u1, t); li.push(off(P, n1, .39 + .08 * bu(t, .48, .24) - .07 * t)); re.push(off(P, n1, -(.42 + .04 * bu(t, .38, .3) - .08 * t))); } /* Bizeps (vorn) und Trizeps (hinten) */
      const beuge = off(E, nb, .3), hoecker = [off(E, n1, -.37), off(E, nb, -.43), off(E, n2, -.37)]; /* Ellenbeuge innen, Ellenbogenhöcker (Olecranon) außen */
      for (let i = 1; i <= 8; i++) { const t = i / 8, P = at(E, u2, t); li2.push(off(P, n2, .36 + .06 * bu(t, .2, .2) - .14 * t)); re2.push(off(P, n2, -(.36 + .05 * bu(t, .26, .24) - .13 * t))); } /* Muskelbäuche am Ellenbogen, schmales Handgelenk */
      const Wx = at(W, a2, .1); li2.push(off(Wx, n2, .22)); re2.push(off(Wx, n2, -.23));
      const P = [...li, beuge, ...li2, ...re2.reverse(), ...hoecker.reverse(), ...re.reverse()], n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const form = () => { k.beginPath(); const s0 = m(P[n - 1], P[0]); k.moveTo(s0[0], s0[1]); for (let i = 0; i < n; i++) { const q = m(P[i], P[(i + 1) % n]); k.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } k.closePath(); };
      const mitte = (o, wd, f, a) => { k.globalAlpha = a; k.strokeStyle = f; k.lineWidth = wd; k.beginPath(); k.moveTo(S[0] + LX * o, S[1] + LY * o); k.lineTo(E[0] + LX * o, E[1] + LY * o); k.lineTo(W[0] + LX * o * .7, W[1] + LY * o * .7); k.stroke(); };
      k.save(); k.lineJoin = 'round'; k.lineCap = 'round'; form(); k.fillStyle = p.S; k.fill(); k.save(); form(); k.clip();
      mitte(-.2, .5, p.D, .35); /* Eigenschatten unten rechts */
      for (let t = 0; t < 4; t++) mitte(.05 + t * .07, .7 - t * .12, p.B, t ? .5 : .75); /* Grundton zum Licht hin (wie die Finger der Hand) */
      for (let t = 0; t < 3; t++) mitte(.24 + t * .06, .32 - t * .08, p.H, .22);
      k.globalAlpha = 1; const weich = (P0, rx, ry, w, f, a) => { k.save(); k.translate(P0[0], P0[1]); k.rotate(w); k.scale(rx, ry); const g = k.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, f.replace('rgb', 'rgba').replace(')', `,${a})`)); g.addColorStop(1, f.replace('rgb', 'rgba').replace(')', ',0)')); k.fillStyle = g; k.beginPath(); k.arc(0, 0, 1, 0, 7); k.fill(); k.restore(); };
      const w1 = Math.atan2(a1[1], a1[0]), w2 = Math.atan2(a2[1], a2[0]);
      weich(off(at(S, u1, .5), n1, .2), .7, .16, w1, p.G, .45); /* Licht auf dem Bizeps */
      weich(off(at(S, u1, .55), n1, -.3), .8, .14, w1, p.D, .3); /* Trizeps-Rinne */
      weich(off(E, nb, .2), .22, .14, w1 + .8, p.D, .55); /* Schatten in der Ellenbeuge */
      weich(off(E, nb, -.3), .2, .16, w2, p.H, .5); /* Ellenbogenhöcker */
      weich(off(at(E, u2, .22), n2, .18), .6, .15, w2, p.G, .45); /* Oberarmspeichenmuskel (Muskelbauch am Ellenbogen) */
      weich(off(at(E, u2, .3), n2, -.2), .6, .13, w2, p.D, .25);
      weich(off(at(E, u2, .85), n2, .06), .35, .12, w2, p.S, .3); /* Handgelenk flacher */
      k.globalAlpha = .16; k.strokeStyle = p.D; k.lineWidth = .02; k.beginPath(); for (const o of [-.08, -.15]) { const A = off(at(E, u2, .62), n2, o), B = off(at(E, u2, .97), n2, o * .8); k.moveTo(A[0], A[1]); k.lineTo(B[0], B[1]); } k.stroke(); /* Beugesehnen am Handgelenk */
      k.globalAlpha = .35; k.lineWidth = .016; k.beginPath(); { const A = off(E, nb, .34), B = off(E, nb, .16); k.moveTo(A[0], A[1]); k.quadraticCurveTo(E[0] + nb[0] * .26 + a2[0] * .06, E[1] + nb[1] * .26 + a2[1] * .06, B[0], B[1]); } k.stroke(); /* Falte in der Ellenbeuge */
      k.globalAlpha = 1; k.restore();
      form(); k.globalAlpha = .8; k.strokeStyle = p.D; k.lineWidth = .028; k.stroke(); k.restore(); };

    // ----- Person: Körper im Profil, Blick nach rechts (ohne den vorderen Arm) -----
    const haarMasse = (Lk, Rk, n, zf) => { k.beginPath(); k.moveTo(Lk[0], Lk[1]); k.bezierCurveTo(Lk[2], Lk[3], Lk[4], Lk[5], Lk[6], Lk[7]); k.lineTo(Rk[6], Rk[7]); k.bezierCurveTo(Rk[4], Rk[5], Rk[2], Rk[3], Rk[0], Rk[1]); k.closePath(); k.fillStyle = HAAR[1]; k.fill();
      for (let i = 0; i < n; i++) { const u = zf(), q = Lk.map((a, j) => a + (Rk[j] - a) * u), t = zf(); k.strokeStyle = t < .35 ? 'rgba(170,118,66,.5)' : t < .7 ? 'rgba(22,11,4,.42)' : 'rgba(112,74,40,.5)'; k.lineWidth = .025 + zf() * .04; k.beginPath(); k.moveTo(q[0], q[1]); k.bezierCurveTo(q[2], q[3], q[4], q[5], q[6] + (zf() - .5) * .1, q[7] + (zf() - .35) * .35); k.stroke(); } };
    const malePerson = Z => { const hs = Z.handschuhe, hc = [.95, 10.3], K = kleid(Z), zf = zufall(23), an = (A, B, fn) => { k.save(); k.translate(A[0], A[1]); k.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); fn(Math.hypot(B[0] - A[0], B[1] - A[1])); k.restore(); };
      k.save(); k.translate(PX, 0);
      // hinterer (linker) Arm: hängt locker, im Profil fast verdeckt
      { const S2 = [.35, 7.9], E2 = [.4, 4.5], W2 = [.62, 1.62]; an(E2, W2, l => armUnter(l, Z, 1, hs)); an(S2, E2, l => armOber(l, Z, 1)); an(W2, [W2[0] + .15, W2[1] - 1], () => handBild(false, hs, 1)); }
      // Jeans: hinteres Bein etwas vorgestellt, vorderes Bein mit Gesäß, Nähten und Falten
      bahn('M', .15, 3.6, 'C', .9, 3.4, 1.28, 2.6, 1.24, 1.4, 'C', 1.2, .3, 1.1, -1, 1.06, -4, 'L', -.5, -4, 'C', -.5, -1, -.6, .5, -.7, 2, 'Z'); k.fillStyle = vl(-.5, 0, 1.25, 0, 0, '#1f2b44', .6, '#2e3f60', 1, '#1c2740'); k.fill();
      { const bein = () => bahn('M', -1.02, 4.2, 'C', -1.42, 3.6, -1.52, 2.8, -1.4, 2, 'C', -1.3, 1.2, -1.14, .2, -1.07, -1.2, 'L', -1.04, -4, 'L', .62, -4, 'C', .66, -1, .8, .4, .95, 1.6, 'C', 1.05, 2.5, 1.05, 3.4, .98, 4.2, 'Z'); bein(); k.fillStyle = vl(-1.45, 0, 1.05, 0, 0, '#2b3b5c', .14, '#405884', .45, '#5a77aa', .75, '#4a6494', 1, '#31436a'); k.fill();
        k.save(); bein(); k.clip(); k.strokeStyle = 'rgba(255,255,255,.045)'; k.lineWidth = .02; k.beginPath(); for (let i = -30; i < 40; i++) { k.moveTo(-1.6, i * .16); k.lineTo(1.2, i * .16 + 1.4); } k.stroke(); /* Köperbindung */
        falten('rgba(12,20,45,.5)', 'rgba(170,198,240,.3)', .13, o => { bahn('M', -1.36, 2.02 + o, 'Q', -.8, 1.62 + o, -.1, 1.86 + o); k.stroke(); bahn('M', .98, 3.2 + o, 'Q', .5, 2.9 + o, .1, 3.02 + o); k.stroke(); bahn('M', .98, 2.7 + o, 'Q', .6, 2.3 + o, .3, 2.34 + o); k.stroke(); bahn('M', -1.05, .2 + o, 'Q', -.5, -.1 + o, .1, .12 + o); k.stroke(); });
        sprueh('rgba(175,202,244,.35)', .3, () => { k.lineWidth = .3; bahn('M', .3, 3.4, 'Q', .42, 1.4, .2, -2); k.stroke(); }); sprueh('rgba(10,18,40,.4)', .25, () => { k.lineWidth = .3; bahn('M', -1.5, 3, 'Q', -1.3, .8, -1.1, -3); k.stroke(); }); k.restore();
        bahn('M', -.12, 4.2, 'C', -.2, 2.6, -.16, .8, -.2, -4); strich('rgba(18,28,52,.55)', .035); k.setLineDash([.07, .06]); bahn('M', -.05, 4.2, 'C', -.13, 2.6, -.09, .8, -.13, -4); strich('rgba(226,160,80,.6)', .022); bahn('M', .97, 3.75, 'Q', .45, 3.6, .34, 2.9); k.stroke(); bahn('M', -1.2, 3.25, 'L', -.55, 3.3, 'L', -.5, 2.5, 'L', -.86, 2.28, 'L', -1.26, 2.48, 'Z'); k.stroke(); k.setLineDash([]); bahn('M', .97, 3.8, 'Q', .42, 3.66, .3, 2.9); strich('rgba(18,28,52,.5)', .03); }
      // Hals
      { const hals = () => bahn('M', -.12, 8.9, 'C', -.18, 9.2, -.22, 9.5, -.16, 9.9, 'L', 1.22, 9.6, 'C', 1.12, 9.2, 1.06, 8.9, 1.03, 8.55, 'Q', .5, 8.42, -.12, 8.9, 'Z'); hals(); k.fillStyle = vl(-.2, 0, 1.2, 0, 0, HAUT[3], .3, HAUT[2], .75, HAUT[1], 1, HAUT[2]); k.fill(); k.save(); hals(); k.clip(); sprueh('rgba(120,62,40,.6)', .25, () => k.fillRect(-.3, 9.25, 1.7, .8)); k.restore(); }
      // Oberkörper, leicht nach vorn geneigt
      { const rumpf = Z.eng ? () => bahn('M', .05, 8.95, 'C', -.5, 8.8, -.98, 8.3, -1.08, 7.4, 'C', -1.16, 6.6, -.98, 5.9, -.92, 5.2, 'C', -.88, 4.6, -1, 4.1, -1.1, 3.45, 'L', 1.02, 3.45, 'C', 1.1, 4.3, 1.2, 5, 1.26, 5.8, 'C', 1.34, 6.6, 1.42, 7.2, 1.3, 7.8, 'C', 1.22, 8.2, 1.1, 8.45, .98, 8.6, 'Q', .5, 8.5, .05, 8.95, 'Z')
          : () => bahn('M', 0, 9.02, 'C', -.7, 8.8, -1.2, 8.1, -1.26, 7.1, 'C', -1.32, 5.8, -1.24, 4.6, -1.3, 3.5, 'Q', -1.34, 2.92, -1.12, 2.9, 'L', 1.05, 2.9, 'Q', 1.26, 2.92, 1.26, 3.4, 'C', 1.34, 4.6, 1.44, 5.6, 1.52, 6.6, 'C', 1.6, 7.4, 1.45, 8.2, 1.08, 8.66, 'Q', .5, 8.5, 0, 9.02, 'Z');
        rumpf(); k.fillStyle = vl(-1.3, 0, 1.55, 0, 0, K[3], .12, K[2], .4, K[1], .7, K[0], .9, K[1], 1, K[2]); k.fill(); k.save(); rumpf(); k.clip();
        if (Z.eng) { falten('rgba(95,52,0,.34)', 'rgba(255,242,205,.34)', .14, o => { bahn('M', -.9, 5.3 + o, 'Q', -.2, 4.9 + o, .5, 5.25 + o); k.stroke(); bahn('M', -.95, 4.5 + o, 'Q', -.1, 4.2 + o, 1, 4.6 + o); k.stroke(); bahn('M', .2, 7.3 + o, 'Q', .7, 6.6 + o, 1.25, 6.5 + o); k.stroke(); bahn('M', -.9, 7.6 + o, 'Q', -.5, 6.8 + o, -.6, 6 + o); k.stroke(); });
          sprueh('rgba(80,42,0,.3)', .35, () => k.fillRect(-.6, 3.6, .9, 4.4)); sprueh('rgba(255,246,214,.5)', .4, () => { oval(.85, 7.2, .3, .7, -.1); k.fill(); oval(-.5, 8.1, .35, .3, 0); k.fill(); }); sprueh('rgba(90,48,0,.4)', .3, () => { k.lineWidth = .3; bahn('M', -1.15, 7.6, 'C', -1.25, 6.4, -1, 5.4, -1.1, 3.4); k.stroke(); bahn('M', 1.35, 6.2, 'Q', 1.2, 4.8, 1.1, 3.4); k.stroke(); }); k.fillStyle = 'rgba(70,35,0,.16)'; k.fillRect(-1.3, 3.45, 2.6, .16); linie(-1.2, 3.62, 1.1, 3.62, 'rgba(255,250,225,.3)', .02); }
        else { falten('rgba(26,14,78,.42)', 'rgba(224,216,255,.34)', .16, o => { bahn('M', -1.1, 5.4 + o, 'Q', -.1, 4.6 + o, 1.1, 5.3 + o); k.stroke(); bahn('M', -1.2, 4.2 + o, 'Q', 0, 3.6 + o, 1.2, 4.1 + o); k.stroke(); bahn('M', .1, 7.6 + o, 'Q', .8, 6.7 + o, 1.45, 6.5 + o); k.stroke(); bahn('M', -1.1, 7.7 + o, 'Q', -.6, 6.9 + o, -.8, 5.9 + o); k.stroke(); bahn('M', .5, 6 + o, 'Q', .9, 5.4 + o, .8, 4.6 + o); k.stroke(); });
          sprueh('rgba(26,14,78,.3)', .35, () => k.fillRect(-.7, 3.4, 1, 4.6)); sprueh('rgba(232,226,255,.45)', .4, () => { oval(.95, 7.2, .3, .7, -.1); k.fill(); oval(-.6, 8.1, .35, .3, 0); k.fill(); }); sprueh('rgba(26,14,78,.45)', .3, () => { k.lineWidth = .3; bahn('M', -1.3, 7.4, 'C', -1.4, 6, -1.3, 4.6, -1.36, 3); k.stroke(); bahn('M', 1.55, 6.2, 'Q', 1.4, 4.6, 1.3, 3); k.stroke(); }); k.fillStyle = K[2]; k.fillRect(-1.5, 2.85, 3, .48); k.strokeStyle = 'rgba(20,10,60,.35)'; k.lineWidth = .025; k.beginPath(); for (let x = -1.3; x < 1.3; x += .1) { k.moveTo(x, 2.9); k.lineTo(x, 3.32); } k.stroke(); /* Strickbund */
          bahn('M', .28, 4.95, 'Q', .5, 4, 1.3, 3.72); strich(K[3], .05); bahn('M', .34, 4.9, 'Q', .55, 4.06, 1.3, 3.8); k.setLineDash([.06, .05]); strich('rgba(225,218,255,.4)', .02); k.setLineDash([]); } /* Bauchtasche */
        k.restore();
        if (Z.eng) { bahn('M', .98, 8.6, 'Q', .5, 8.5, .05, 8.95); strich(K[2], .11); bahn('M', .98, 8.63, 'Q', .5, 8.54, .08, 8.97); strich('rgba(255,245,215,.35)', .025); }
        else { const kap = () => bahn('M', -.98, 7.95, 'C', -1.55, 8.5, -1.15, 9.5, -.2, 9.32, 'C', .22, 9.22, .38, 8.86, .16, 8.6, 'C', -.2, 8.3, -.6, 8.08, -.98, 7.95, 'Z'); kap(); k.fillStyle = vl(-1.4, 9.4, .2, 8, 0, K[1], .5, K[2], 1, K[3]); k.fill(); k.save(); kap(); k.clip(); falten('rgba(26,14,78,.45)', 'rgba(224,216,255,.4)', .1, o => { bahn('M', -1.2, 8.5 + o, 'Q', -.5, 8.5 + o, .1, 8.9 + o); k.stroke(); bahn('M', -1, 9.1 + o, 'Q', -.4, 8.9 + o, .2, 9.1 + o); k.stroke(); }); k.restore(); bahn('M', 1.08, 8.66, 'Q', .5, 8.5, 0, 9.02); strich(K[3], .1); } } /* Kapuze */
      // offene lange Haare (gefährlich!): Masse über dem Rücken
      if (!Z.haare) { haarMasse([hc[0] - 1.3, hc[1] + .9, hc[0] - 1.95, hc[1] - .3, hc[0] - 1.78, hc[1] - 2.2, hc[0] - 1.85, hc[1] - 3.8], [hc[0] - .25, hc[1] + .3, hc[0] - .5, hc[1] - 1, hc[0] - .78, hc[1] - 2.4, hc[0] - .8, hc[1] - 3.65], 70, zf); sprueh('rgba(255,222,170,.3)', .25, () => { k.lineWidth = .3; bahn('M', hc[0] - 1.5, hc[1] - 1.2, 'Q', hc[0] - 1.1, hc[1] - 1.5, hc[0] - .7, hc[1] - 1.4); k.stroke(); }); }
      // Kopf im Profil, Blick leicht nach unten zum Werkstück
      k.save(); k.translate(hc[0], hc[1]); k.rotate(NEIG);
      const kopf = () => bahn('M', .5, 1.3, 'C', .85, 1.2, 1.02, .9, 1.02, .62, 'C', 1.02, .5, 1.06, .44, 1.03, .36, 'C', 1, .3, .95, .27, .96, .2, 'C', 1.02, .05, 1.2, -.12, 1.27, -.24, 'C', 1.31, -.31, 1.27, -.4, 1.16, -.41, 'C', 1.08, -.42, 1.04, -.44, 1.02, -.5, 'C', 1, -.58, 1.05, -.62, 1.07, -.68, 'C', 1.08, -.74, 1.03, -.76, 1, -.78, 'C', 1.04, -.8, 1.06, -.86, 1.03, -.91, 'C', 1, -.96, .95, -.98, .95, -1.04, 'C', .96, -1.14, 1, -1.22, .96, -1.32, 'C', .93, -1.42, .8, -1.47, .66, -1.45, 'C', .4, -1.4, .1, -1.25, -.1, -1.12, 'C', -.25, -1.02, -.33, -.85, -.36, -.62, 'C', -.6, -.75, -1, -.7, -1.2, -.4, 'C', -1.45, -.05, -1.5, .5, -1.3, .9, 'C', -1.05, 1.4, -.4, 1.6, .1, 1.5, 'C', .25, 1.47, .4, 1.4, .5, 1.3, 'Z');
      const kappe = () => bahn('M', .74, 1.1, 'C', .5, 1.6, -.4, 1.72, -.95, 1.38, 'C', -1.45, 1.05, -1.62, .4, -1.5, -.15, 'C', -1.45, -.5, -1.2, -.78, -.9, -.85, 'C', -.75, -.6, -.62, -.42, -.55, -.28, 'C', -.6, 0, -.5, .22, -.28, .26, 'C', -.08, .26, .05, .1, .1, -.08, 'L', .2, -.05, 'C', .22, .3, .3, .6, .5, .82, 'C', .6, .92, .7, 1, .74, 1.1, 'Z');
      if (Z.haare) { kreis(-1.55, .5, .5, rgv(-1.7, .68, .05, -1.55, .5, .5, 0, HAAR[0], .6, HAAR[1], 1, HAAR[2])); k.strokeStyle = 'rgba(170,118,66,.5)'; k.lineWidth = .035; for (let i = 0; i < 5; i++) { k.beginPath(); k.arc(-1.55, .5, .12 + i * .08, .6 + i, 3.4 + i); k.stroke(); } } /* Dutt */
      kopf(); k.fillStyle = vl(-1.3, 0, 1.3, 0, 0, HAUT[2], .4, HAUT[1], .8, HAUT[0], 1, HAUT[1]); k.fill();
      k.save(); kopf(); k.clip();
      sprueh('rgba(150,82,56,.55)', .22, () => { k.lineWidth = .3; bahn('M', .75, -1.55, 'C', .35, -1.5, .05, -1.34, -.2, -1.14, 'C', -.36, -1.02, -.42, -.8, -.42, -.5); k.stroke(); }); /* Schatten am Unterkiefer */
      sprueh('rgba(214,96,86,.32)', .22, () => { oval(.5, -.44, .3, .22, 0); k.fill(); }); sprueh('rgba(120,66,44,.45)', .1, () => { oval(.8, .22, .2, .1, .1); k.fill(); }); /* Wange, Augenhöhle */
      sprueh('rgba(255,246,234,.55)', .2, () => { oval(.72, .8, .18, .26, 0); k.fill(); oval(.68, -.1, .16, .09, 0); k.fill(); oval(1.14, -.2, .05, .1, -.5); k.fill(); }); /* Licht auf Stirn, Wangenknochen, Nasenrücken */
      sprueh('rgba(140,78,52,.4)', .06, () => { k.lineWidth = .06; bahn('M', 1, -.44, 'Q', .9, -.36, .97, -.25); k.stroke(); bahn('M', .9, -1, 'Q', .98, -1.05, 1, -.98); k.stroke(); }); k.restore();
      oval(1.09, -.4, .05, .024, .2, 'rgba(90,45,30,.75)'); bahn('M', 1, -.43, 'C', .9, -.45, .88, -.3, .97, -.26); strich('rgba(150,88,60,.6)', .028); /* Nasenloch, Nasenflügel */
      bahn('M', 1.07, -.67, 'C', 1.09, -.73, 1.04, -.77, 1, -.78, 'L', .82, -.77, 'C', .9, -.72, .98, -.68, 1.07, -.67, 'Z'); k.fillStyle = '#bf6d5e'; k.fill(); bahn('M', 1, -.78, 'C', 1.05, -.8, 1.07, -.86, 1.03, -.91, 'C', .96, -.92, .88, -.84, .82, -.77, 'Z'); k.fillStyle = '#d58a76'; k.fill(); linie(1, -.78, .81, -.77, '#7c3a30', .028); /* Lippen */
      { const auge = () => bahn('M', .6, .2, 'Q', .74, .33, .89, .25, 'Q', .91, .2, .88, .14, 'Q', .74, .1, .6, .2, 'Z'); auge(); k.fillStyle = '#f6f1ea'; k.fill(); k.save(); auge(); k.clip(); oval(.84, .185, .05, .075, 0, '#6a4526'); oval(.85, .185, .024, .042, 0, '#120a06'); kreis(.858, .215, .014, '#fff'); k.fillStyle = 'rgba(60,30,15,.25)'; k.fillRect(.55, .25, .4, .1); k.restore();
        bahn('M', .58, .2, 'Q', .74, .35, .91, .26); strich('#2d1a10', .045); linie(.91, .26, .97, .3, '#2d1a10', .025); linie(.88, .285, .93, .33, '#2d1a10', .02); bahn('M', .6, .31, 'Q', .76, .43, .9, .35); strich('rgba(120,66,44,.6)', .025); bahn('M', .64, .16, 'Q', .76, .1, .88, .13); strich('rgba(120,66,44,.45)', .02); }
      bahn('M', .54, .44, 'C', .7, .57, .9, .58, 1.01, .49, 'C', .9, .5, .72, .49, .56, .4, 'Z'); k.fillStyle = HAAR[1]; k.fill(); /* Augenbraue */
      { kappe(); k.fillStyle = vl(-1.5, 1.6, .5, -.6, 0, HAAR[0], .35, HAAR[1], 1, HAAR[2]); k.fill(); k.save(); kappe(); k.clip();
        for (let i = 0; i < 90; i++) { const u = zf(), t = zf(), sx = .74 - 1.75 * u, sy = 1.08 + .55 * Math.sin(Math.PI * u * .9), ex = Z.haare ? -1.5 + .12 * u : sx - .35 - .5 * u, ey = Z.haare ? .95 - 1.6 * u : -1; k.strokeStyle = t < .35 ? 'rgba(176,124,70,.5)' : t < .7 ? 'rgba(20,10,4,.42)' : 'rgba(118,78,42,.5)'; k.lineWidth = .02 + zf() * .035; k.beginPath(); k.moveTo(sx, sy); k.quadraticCurveTo(Z.haare ? (sx + ex) / 2 - .35 + u * .3 : sx - .5 - .25 * u, Z.haare ? (sy + ey) / 2 + .45 - u * .2 : sy - .25, ex, ey); k.stroke(); }
        sprueh('rgba(255,224,176,.34)', .2, () => { k.lineWidth = .22; bahn('M', .3, 1.25, 'Q', -.5, 1.45, -1.2, .95); k.stroke(); }); sprueh('rgba(12,6,2,.45)', .18, () => { k.lineWidth = .22; bahn('M', -1.5, .2, 'Q', -1.3, -.6, -.8, -.85); k.stroke(); bahn('M', -.5, 0, 'Q', -.4, .3, 0, .2); k.stroke(); }); k.restore(); }
      { oval(-.3, -.16, .2, .33, .15, vl(-.5, 0, -.1, 0, 0, HAUT[2], .6, HAUT[1], 1, HAUT[0])); bahn('M', -.2, .08, 'C', -.42, .12, -.48, -.14, -.42, -.3, 'C', -.38, -.4, -.3, -.44, -.24, -.4); strich('rgba(140,78,52,.75)', .035); oval(-.26, -.2, .08, .14, .2, 'rgba(140,72,48,.5)'); bahn('M', -.3, -.02, 'Q', -.2, -.1, -.24, -.24); strich('rgba(140,78,52,.6)', .025); } /* Ohr */
      if (Z.haare) { k.save(); k.translate(-1.2, .55); k.rotate(-.35); L.rr(k, -.07, -.2, .14, .4, .06); k.fillStyle = vl(-.07, 0, .07, 0, 0, '#1f2937', .5, '#475569', 1, '#111827'); k.fill(); k.restore(); } /* Haare straff zum Dutt gebunden, Haargummi */
      k.restore();
      // offene Haare: Strähne fällt nach vorn in Richtung Maschine
      if (!Z.haare) { haarMasse([hc[0] - 1.25, hc[1] + .6, hc[0] - 1.2, hc[1] - .6, hc[0] - .6, hc[1] - 1.7, hc[0] + .05, hc[1] - 3.5], [hc[0] + .02, hc[1] + .45, hc[0] + .3, hc[1] - .8, hc[0] + .4, hc[1] - 2, hc[0] + .5, hc[1] - 3.45], 60, zf); sprueh('rgba(255,222,170,.32)', .2, () => { k.lineWidth = .24; bahn('M', hc[0] - .9, hc[1] - .7, 'Q', hc[0] - .4, hc[1] - 1, hc[0] + .25, hc[1] - .9); k.stroke(); });
        for (let i = 0; i < 70; i++) { const u = zf(), t = zf(), sx = hc[0] + .5 - 1.55 * u, sy = hc[1] + .95 + .42 * Math.sin(Math.PI * u * .9), ex = hc[0] + .2 - 1.2 * u + (zf() - .5) * .1, ey = hc[1] - .9 - zf() * .9; k.strokeStyle = t < .35 ? 'rgba(170,118,66,.5)' : t < .7 ? 'rgba(22,11,4,.4)' : 'rgba(112,74,40,.5)'; k.lineWidth = .025 + zf() * .04; k.beginPath(); k.moveTo(sx, sy); k.bezierCurveTo(sx - .35, sy - .5, ex - .1, ey + 1.1, ex, ey); k.stroke(); } } /* Strähnen vom Scheitel bis in die Länge verbinden Kopfhaar und Strähne */
      // Schutzbrille mit Seitenschutz, Bügel bis zum Ohr
      if (Z.brille) { k.save(); k.translate(hc[0], hc[1]); k.rotate(NEIG);
        linie(.5, .4, -.2, .3, '#1c232b', .09); /* Brillenbügel */
        const glas = () => bahn('M', .44, .52, 'L', 1, .58, 'Q', 1.15, .52, 1.14, .3, 'L', 1.1, .02, 'Q', .76, -.1, .46, .04, 'Z'); glas(); k.fillStyle = vl(.44, .55, 1.1, 0, 0, 'rgba(210,238,252,.5)', .5, 'rgba(170,220,246,.2)', 1, 'rgba(200,235,252,.42)'); k.fill(); strich('#2a3540', .05);
        k.save(); glas(); k.clip(); k.fillStyle = 'rgba(255,255,255,.75)'; bahn('M', .54, .6, 'L', .66, .6, 'L', .58, -.1, 'L', .5, -.1, 'Z'); k.fill(); k.fillStyle = 'rgba(255,255,255,.35)'; bahn('M', .74, .6, 'L', .8, .6, 'L', .73, -.1, 'L', .68, -.1, 'Z'); k.fill(); k.restore(); bahn('M', .44, .52, 'L', 1, .58, 'Q', 1.15, .52, 1.14, .3); strich('#1c232b', .09);
        k.restore(); } /* kein Gehörschutz: an der Säulenbohrmaschine ist es nicht laut */
      k.restore(); };

    // ----- bewegliche Teile -----
    const maleFutter = (F, bW) => { const schnell = L.clamp((dreh - 60) / 400, 0, 1), la = 1 - schnell * .85;
      const nase = () => zyl(0, F - .16, F + .02, .22, stahl(-.22, .22), '#aeb7c0');
      k.fillStyle = vl(-.42, 0, .42, 0, 0, '#1c2228', .14, '#5f6a75', .3, '#c3cbd3', .46, '#7c8793', .78, '#39424c', 1, '#1a1f25'); bahn('M', -.42, F - .6, 'L', -.42, F - .86, 'L', -.25, F - 1.05, 'Q', 0, F - 1.13, .25, F - 1.05, 'L', .42, F - .86, 'L', .42, F - .6, 'Q', 0, F - .72, -.42, F - .6, 'Z'); k.fill(); rand('rgba(12,16,22,.55)');
      zyl(0, F - .6, F - .44, .42, vl(-.42, 0, .42, 0, 0, '#2e363f', .15, '#7a8591', .32, '#d5dbe1', .5, '#8f9aa6', .8, '#4a545f', 1, '#262d35'), '#9aa4af');
      zyl(0, F - .46, F - .14, .37, vl(-.37, 0, .37, 0, 0, '#454f59', .12, '#8a95a1', .3, '#eef1f4', .45, '#b3bcc6', .7, '#6f7a86', 1, '#3b444d'), '#c5ccd4');
      for (let i = 0; i < 3; i++) { const a = rotV + 1 + i * 2.0944, cz = Math.cos(a); if (cz > .1) oval(Math.sin(a) * .37 + ZX * .37 * cz, F - .3 + ZY * .37 * cz, .07 * cz, .07, 0, `rgba(10,13,17,${(.85 * la).toFixed(2)})`); } /* Aufnahmen für den Schlüssel */ nase();
      k.lineCap = 'butt'; k.strokeStyle = `rgba(12,16,22,${(.55 * la).toFixed(2)})`; k.lineWidth = .022; k.beginPath();
      for (let i = 0; i < 20; i++) { const a = rotV + i * .31416, cz = Math.cos(a); if (cz > .05) { const u = Math.sin(a) * .42 + ZX * .42 * cz, q = ZY * .42 * cz; k.moveTo(u, F - .46 + q); k.lineTo(u, F - .58 + q); } }
      for (let i = 0; i < 34; i++) { const a = rotV + i * .1848, cz = Math.cos(a); if (cz > .05) { const u = Math.sin(a) * .42 + ZX * .42 * cz, q = ZY * .42 * cz; k.moveTo(u, F - .64 + q); k.lineTo(u, F - .85 + q); } } k.stroke(); k.lineCap = 'round'; /* Zahnkranz und Rändel */
      for (let i = 0; i < 3; i++) { const a = rotV + i * 2.0944; if (Math.cos(a) > -.3) { const u = Math.sin(a) * (bW / 2 + .035); k.fillStyle = `rgba(190,198,207,${(.35 + .65 * la).toFixed(2)})`; bahn('M', u - .07, F - 1.05, 'L', u + .07, F - 1.05, 'L', u + .04, F - 1.17, 'L', u - .04, F - 1.17, 'Z'); k.fill(); rand('rgba(20,26,33,.5)'); } } /* Spannbacken */
      if (schnell > 0) { k.fillStyle = `rgba(255,255,255,${(.16 * schnell).toFixed(3)})`; k.fillRect(-.3, F - 1.02, .16, .9); k.strokeStyle = `rgba(255,255,255,${(.22 * schnell).toFixed(3)})`; k.lineWidth = .018; for (const q of [.2, .31, .52, .7, .78, .93]) { k.beginPath(); k.save(); k.transform(1, 0, ZX, ZY, 0, F - q); k.arc(0, 0, q > .88 ? .34 : q < .44 ? .37 : .42, TH + .5, TH + 2.6); k.restore(); k.stroke(); }
        k.strokeStyle = `rgba(10,14,18,${(.2 * schnell).toFixed(3)})`; for (const q of [.25, .56, .74]) { k.beginPath(); k.save(); k.transform(1, 0, ZX, ZY, 0, F - q); k.arc(0, 0, q < .44 ? .37 : .42, TH + .3, TH + 2.8); k.restore(); k.stroke(); } } }; /* Bewegungsunschärfe: Schlieren statt Einzelheiten */
    const maleBohrer = (F, bW, tipH) => { const h2 = bW / 2, b0 = F - 1.08, b1 = F - 1.02 - BOHRL + .02, st = Math.max(bW * 1.7, .12), ph = (rotV / 6.2832 * st) % st, schnell = L.clamp((dreh - 60) / 400, 0, 1);
      k.save(); if (b1 - tipH < WOBEN) { k.beginPath(); k.rect(-1, WOBEN, 2, 4); k.clip(); }
      k.fillStyle = vl(-h2, 0, h2, 0, 0, '#3f4852', .4, '#aab3bd', 1, '#3a434c'); bahn('M', -h2, b1, 'L', h2, b1, 'L', 0, b1 - tipH, 'Z'); k.fill();
      const koerper = vl(-h2, 0, h2, 0, 0, '#4b545f', .28, '#f4f6f8', .5, '#b3bcc6', .85, '#5d6772', 1, '#434c56'); k.fillStyle = koerper; k.fillRect(-h2, b1, bW, b0 - b1);
      k.save(); k.beginPath(); k.rect(-h2, b1, bW, b0 - b1 - .3); k.clip(); k.fillStyle = `rgba(28,34,42,${(.85 - .5 * schnell).toFixed(2)})`; k.strokeStyle = `rgba(255,255,255,${(.6 - .35 * schnell).toFixed(2)})`; k.lineWidth = Math.max(px * .8, bW * .06);
      for (let q = b1 - st + ph; q < b0; q += st) { bahn('M', -h2, q, 'C', -h2 * .2, q, h2 * .2, q + st * .55, h2, q + st * .55, 'L', h2, q + st * .9, 'C', h2 * .2, q + st * .9, -h2 * .2, q + st * .35, -h2, q + st * .35, 'Z'); k.fill(); bahn('M', -h2, q + st * .35, 'C', -h2 * .2, q + st * .35, h2 * .2, q + st * .9, h2, q + st * .9); k.stroke(); } k.restore();
      if (schnell > 0) { k.globalAlpha = .45 * schnell; k.fillStyle = koerper; k.fillRect(-h2, b1, bW, b0 - b1); k.globalAlpha = 1; }
      if (heiss > .02) { k.fillStyle = vl(0, b1 + BOHRL * .75, 0, b1 - tipH, 0, 'rgba(214,170,60,0)', .3, `rgba(214,168,60,${(.7 * heiss).toFixed(2)})`, .6, `rgba(132,62,140,${(.75 * heiss).toFixed(2)})`, 1, `rgba(44,84,190,${(.85 * heiss).toFixed(2)})`); bahn('M', -h2, b1 + BOHRL * .75, 'L', h2, b1 + BOHRL * .75, 'L', h2, b1, 'L', 0, b1 - tipH, 'L', -h2, b1, 'Z'); k.fill(); } /* Anlauffarben nach Überhitzung */
      k.restore(); return [b0, b1]; };
    const span = q => { k.save(); k.translate(q.u, q.q); k.rotate(q.r);
      if (q.holz) { if (q.art < .62) { k.fillStyle = q.art < .2 ? '#f6e6c4' : q.art < .42 ? '#e4c48f' : '#cfa56c'; bahn('M', -.04 * q.l, -.012, 'L', .03 * q.l, -.022, 'L', .045 * q.l, .012, 'L', -.025 * q.l, .022, 'Z'); k.fill(); } else { k.lineCap = 'butt'; bahn('M', -.07 * q.l, 0, 'C', -.04 * q.l, .08 * q.l, .05 * q.l, .07 * q.l, .06 * q.l, 0, 'C', .06 * q.l, -.04 * q.l, .01 * q.l, -.04 * q.l, .01 * q.l, 0); strich('#b58a52', .04); strich('#f4e2bd', .024); k.lineCap = 'round'; } }
      else { const n = 3 + Math.round(q.l * 3), f2 = q.blau ? '#3f63c4' : q.f; k.beginPath(); k.moveTo(0, 0); for (let i = 0; i < n; i++) k.bezierCurveTo(i * .05 + .06, .07, i * .05 + .06, -.07, i * .05 + .05, 0); strich('rgba(20,26,33,.75)', .04); strich(f2, .026); k.beginPath(); k.moveTo(.01, .01); for (let i = 0; i < n; i++) k.bezierCurveTo(i * .05 + .06, .075, i * .05 + .05, .03, i * .05 + .05, .02); strich('rgba(255,255,255,.7)', .009); }
      k.restore(); };
    const maleWerkstueck = (phi, bW) => { const m = MATERIAL[mat][2], holz = mat === 'holz', cs = Math.cos(phi), sn = Math.sin(phi), pts = [[-.85, -.55], [.85, -.55], [.85, .55], [-.85, .55]].map(([x, z]) => [x * cs - z * sn, x * sn + z * cs]), y0 = 4.72, y1 = WOBEN;
      for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4], nl = Math.hypot(b[1] - a[1], b[0] - a[0]), nx = (b[1] - a[1]) / nl, nz = -(b[0] - a[0]) / nl; if (nx * -ZX + nz <= 0) continue;
        const A0 = P(a[0], y0, a[1]), B0 = P(b[0], y0, b[1]), B1 = P(b[0], y1, b[1]), A1 = P(a[0], y1, a[1]), hell = L.clamp(.5 + nz * .45 - nx * .25, 0, 1); poly([A0, B0, B1, A1]); k.fillStyle = m; k.fill(); k.fillStyle = vl(0, A1[1], 0, A0[1], 0, 'rgba(255,255,255,.3)', .25, 'rgba(255,255,255,.04)', 1, 'rgba(0,0,0,.26)'); k.fill(); k.fillStyle = `rgba(10,14,20,${((1 - hell) * .55).toFixed(2)})`; k.fill();
        const mix = (t, u) => [A0[0] + (B0[0] - A0[0]) * u + (A1[0] - A0[0]) * t, A0[1] + (B0[1] - A0[1]) * u + (A1[1] - A0[1]) * t];
        if (holz) { k.strokeStyle = 'rgba(110,65,25,.34)'; k.lineWidth = .018; for (let j = 1; j < 7; j++) { const p0 = mix(j / 7, 0), p1 = mix(j / 7 + (j % 2 ? .04 : -.03), .5), p2 = mix(j / 7, 1); k.beginPath(); k.moveTo(p0[0], p0[1]); k.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); k.stroke(); } }
        else { poly([mix(0, .22), mix(0, .4), mix(1, .52), mix(1, .34)]); k.fillStyle = 'rgba(255,255,255,.22)'; k.fill(); poly([mix(0, .6), mix(0, .65), mix(1, .77), mix(1, .72)]); k.fillStyle = 'rgba(255,255,255,.12)'; k.fill(); }
        poly([A0, B0, B1, A1]); rand('rgba(0,0,0,.4)'); linie(A1[0], A1[1], B1[0], B1[1], 'rgba(255,255,255,.55)', px * 1.3); }
      poly(pts.map(p => P(p[0], y1, p[1]))); k.fillStyle = m; k.fill(); k.fillStyle = 'rgba(255,255,255,.3)'; k.fill(); rand('rgba(0,0,0,.35)');
      oben(y1, () => { k.rotate(phi); k.save(); k.beginPath(); k.rect(-.85, -.55, 1.7, 1.1); k.clip();
        if (holz) { k.strokeStyle = 'rgba(110,65,25,.3)'; k.lineWidth = .03; for (let j = 0; j < 7; j++) { k.beginPath(); k.moveTo(-.85, -.48 + j * .16); k.quadraticCurveTo(0, -.42 + j * .16 + (j % 2) * .08, .85, -.5 + j * .16); k.stroke(); } }
        else { k.strokeStyle = 'rgba(255,255,255,.22)'; k.lineWidth = .025; for (let j = 0; j < 9; j++) { k.beginPath(); k.moveTo(-.85, -.5 + j * .125); k.lineTo(.85, -.5 + j * .125); k.stroke(); } }
        if (tiefe <= 0) { k.strokeStyle = holz ? 'rgba(60,40,20,.6)' : 'rgba(30,40,70,.65)'; k.lineWidth = .025; k.beginPath(); k.moveTo(-.4, 0); k.lineTo(.4, 0); k.moveTo(0, -.4); k.lineTo(0, .4); k.stroke(); if (koerner) kreis(0, 0, .05, '#0b0d10'); } /* Anriss und Körnerpunkt */
        else { if (holz && liegen > 0) kreis(0, 0, bW / 2 + .22, rgv(0, 0, bW / 2, 0, 0, bW / 2 + .22, 0, 'rgba(244,226,190,.95)', .6, 'rgba(238,214,170,.7)', 1, 'rgba(238,214,170,0)')); kreis(0, 0, bW / 2, '#07090b'); k.beginPath(); k.arc(0, 0, bW / 2, .3, 2.8); strich('rgba(255,255,255,.4)', .03); }
        k.restore(); }); };
    const maleSchraubstock = (offen, bW, wackelt) => { const xb = -1.57 - offen, xs = -2.9 - offen, B = TISCH;
      oben(B, () => { k.fillStyle = 'rgba(8,14,20,.3)'; L.rr(k, -1.95, -1.3, 3.75, 2.15, .15); k.fill(); }); /* Schatten auf dem Bohrtisch */
      kasten(-2.05, B, -.95, 1.55, B + .2, .95, BLAU); oben(B + .2, () => { for (const x of [-1.5, .9]) { k.fillStyle = '#0d1a2c'; L.rr(k, x, .72, .5, .16, .08); k.fill(); L.rr(k, x, -.88, .5, .16, .08); k.fill(); } }); bolzen(-1.25, B + .2, .8, .09); bolzen(1.15, B + .2, .8, .09);
      kasten(-1.8, B + .2, -.72, 1.55, B + .67, .72, BLAU, vl(-1.8, 0, 1.55, 0, 0, '#dfe4e9', .5, '#b9c2cb', 1, '#99a3ae')); /* Körper mit blanken Führungsbahnen */
      linie(-1.8 + .3 * ZX, 4.62 + .3 * ZY, .8 + .3 * ZX, 4.62 + .3 * ZY, 'rgba(40,50,60,.45)', .02); linie(-1.8 - .3 * ZX, 4.62 - .3 * ZY, .8 - .3 * ZX, 4.62 - .3 * ZY, 'rgba(40,50,60,.45)', .02);
      const spindel = (x0, x1) => { k.fillStyle = vl(0, 4.98, 0, 4.84, 0, '#69737f', .3, '#f1f3f6', .55, '#aab3bd', 1, '#4a545f'); k.fillRect(x0, 4.84, x1 - x0, .14); k.strokeStyle = 'rgba(30,38,48,.5)'; k.lineWidth = .018; k.beginPath(); for (let u = x0 + .03; u < x1; u += .065) { k.moveTo(u, 4.845); k.lineTo(u + .03, 4.975); } k.stroke(); };
      k.save(); k.translate(xs, 4.91); k.rotate(gespannt ? .3 : -.55); k.fillStyle = vl(-.065, 0, .065, 0, 0, '#69737f', .35, '#f4f6f8', .6, '#aab3bd', 1, '#4a545f'); L.rr(k, -.065, -.68, .13, 1.36, .05); k.fill(); rand('rgba(40,50,60,.5)'); kugel(0, .68, .12); kugel(0, -.68, .12); k.restore(); /* Knebel */
      k.fillStyle = vl(0, 5.06, 0, 4.76, 0, '#8f9aa6', .4, '#59636e', 1, '#2e363f'); L.rr(k, xs - .1, 4.77, .3, .28, .05); k.fill(); spindel(xs + .15, -2);
      kasten(-2.05, B + .2, -.4, -1.8, 5.12, .4, BLAU); spindel(-1.8, xb + .05);
      kasten(xb, 4.62, -.8, xb + .6, 5.24, .8, BLAU); kasten(xb + .6, 4.66, -.8, xb + .72, 5.24, .8, STT); /* bewegliche Backe mit Stahlauflage */
      kasten(-.8, 4.62, -.5, .8, 4.72, .5, HOLZT); /* Unterlage aus Holz schützt den Bohrtisch */
      maleWerkstueck(wackelt ? Math.sin(zeit * 20) * .22 : 0, bW);
      kasten(.73, 4.66, -.8, .85, 5.24, .8, STT); kasten(.85, 4.62, -.8, 1.55, 5.24, .8, BLAU); /* feste Backe */
      return xs; };
    const maleSchutz = (teil, wi) => { const cw = Math.cos(wi), sw = Math.sin(wi), lx = ZX * cw - ZY * sw, ly = ZX * sw + ZY * cw, GL = 2.25, GB = 1.6, Q = (x, y, z) => [x + z * lx, y + z * ly];
      k.save(); k.translate(-1.1, 8.72); k.rotate(-wi);
      if (teil === 0) { poly([Q(-.05, 0, -.8), Q(GB - .05, 0, -.8), Q(GB - .05, -GL, -.8), Q(-.05, -GL, -.8)]); k.fillStyle = 'rgba(170,215,240,.1)'; k.fill(); strich('rgba(190,228,248,.4)', .025);
        poly([Q(-.05, 0, -.8), Q(-.05, 0, .8), Q(-.05, -GL, .8), Q(-.05, -GL, -.8)]); k.fillStyle = 'rgba(190,228,248,.16)'; k.fill(); }
      else { const a = Q(-.05, 0, .8), b = Q(GB - .05, 0, .8), d2 = Q(GB - .05, -GL, .8), e = Q(-.05, -GL, .8), wand = () => { k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.lineTo(d2[0], d2[1] + .12); k.quadraticCurveTo(d2[0], d2[1], d2[0] - .12, d2[1]); k.lineTo(e[0] + .12, e[1]); k.quadraticCurveTo(e[0], e[1], e[0], e[1] + .12); k.closePath(); };
        wand(); k.fillStyle = vl(a[0], a[1], d2[0], d2[1], 0, 'rgba(200,232,250,.3)', .45, 'rgba(165,215,244,.1)', 1, 'rgba(200,232,250,.26)'); k.fill();
        k.save(); wand(); k.clip(); k.fillStyle = 'rgba(255,255,255,.3)'; poly([[a[0] + .22, a[1]], [a[0] + .5, a[1]], [a[0] + 1, a[1] - GL - .2], [a[0] + .72, a[1] - GL - .2]]); k.fill(); k.fillStyle = 'rgba(255,255,255,.14)'; poly([[a[0] + .64, a[1]], [a[0] + .76, a[1]], [a[0] + 1.26, a[1] - GL - .2], [a[0] + 1.14, a[1] - GL - .2]]); k.fill(); k.restore();
        wand(); strich('rgba(150,205,238,.95)', .04); k.beginPath(); k.moveTo(e[0], e[1] + .14); k.lineTo(e[0], a[1]); strich('rgba(240,250,255,.9)', .03); k.beginPath(); k.moveTo(e[0] + .12, e[1]); k.lineTo(d2[0] - .12, d2[1]); strich('rgba(240,250,255,.85)', .045); /* Kantenlicht am Polycarbonat */
        const f = Q(-.05, 0, -.8); k.fillStyle = '#1b2228'; poly([[a[0] - .1, a[1] + .08], [b[0] + .04, b[1] + .08], [b[0] + .04, b[1] - .2], [a[0] - .1, a[1] - .2]]); k.fill(); linie(f[0] + .02, f[1] - .04, a[0] + .02, a[1] - .04, '#1b2228', .2); linie(f[0] + .02, f[1], a[0] + .02, a[1], 'rgba(255,255,255,.22)', .03); kreis(a[0] + .04, a[1] - .05, .1, '#aab3bd'); kreis(a[0] + .04, a[1] - .05, .045, '#2a323b'); linie(a[0], a[1] + .05, b[0], b[1] + .05, 'rgba(255,255,255,.25)', .02); }
      k.restore(); };

    v.loop(dt => { zeit += dt; warnZ = Math.max(0, warnZ - dt); const W = C.w, Hh = C.h, pr = modus === 'pruefung', s = pr ? Math.min((Hh - 20) / 15.2, W * .45 / 15.6) : Math.min((Hh - (modus === 'bohren' ? 66 : 46)) / 14.75, W / 16.6), ax
 = pr ? 8.2 * s : Math.max(8.2 * s, W / 2 + .45 * s), by = Hh - 1.8 * s; hits = []; sk = s; px = 1.2 / s;
      const marken = [], hit = (key, u0, q0, u1, q1, zeigen = true) => { const r = [key, ax + u0 * s, by - q1 * s, (u1 - u0) * s, (q1 - q0) * s]; hits.push(r); if (zeigen && modus === 'teile' && gefunden.has(key)) marken.push(r); };
      // Drehzahl: hochlaufen und nach dem Ausschalten auslaufen lassen
      const ziel = an ? STUFEN[stufe] : 0; dreh += (ziel - dreh) * Math.min(1, dt * (an ? 2.5 : .7)); if (!an && dreh < 8) dreh = 0; rot += dreh / 60 * dt * 2 * Math.PI; rotV += dt * 37.7 * Math.sqrt(dreh / 2800); /* sichtbare Drehung ohne Flimmern */
      if (!an) hebel = L.clamp(hebel - Math.max(0, dt) * 1.5, 0, 1);
      schutzW += ((schutzZu ? 0 : 1) - schutzW) * Math.min(1, dt * 7); armB += (1 - armB) * Math.min(1, dt * 5); /* die Person arbeitet an allen Stationen an der Maschine: Hand am Vorschubhebel */
      // Vorschub: Der Bohrer kann nur so tief fahren, wie schon gebohrt ist.
      const bW = Math.max(3 / s, d * .035), tipH = bW * .3, kontakt = FUTTER0 - 1 - BOHRL - tipH - WOBEN, wegSoll = HUB * hebel, frei = kontakt + (tiefe >= 1 ? .76 : tiefe * .6), weg = Math.min(wegSoll, frei), hz = weg / HUB, F = FUTTER0 - weg, offen = gespannt ? 0 : .35;
      let glut = false, schnitt = false;
      if (dreh > 30 && wegSoll > kontakt) { const verh = dreh / nSoll(), schneidet = tiefe < 1 && wegSoll >= frei - .01; if (schneidet && (gespannt || an)) tiefe = Math.min(1, tiefe + dt * .22 * L.clamp(verh, .3, 1.2) * (mat === 'holz' || koerner ? 1 : .25));
        if (schneidet) { schnitt = true; liegen += dt * 12; if (Math.random() < .7) spaene.push({ u: (Math.random() - .5) * bW, q: WOBEN, vu: (Math.random() - .5) * 3.4, vq: .6 + Math.random() * 1.9, f: MATERIAL[mat][2], r: Math.random() * 6, holz: mat === 'holz', art: Math.random(), l: .6 + Math.random() * .8, blau: heiss > .25 }); }
        if (!gespannt && an) { an = false; melde('⚠ Das Werkstück wurde vom Bohrer mitgerissen! Immer einspannen – Not-Aus!', true); }
        if (mat !== 'holz' && !koerner && warnZ <= 0) melde('Der Bohrer verläuft auf dem glatten Metall – vorher ankörnen!', true);
        if (verh > 1.6) { melde('🔥 Drehzahl viel zu hoch – der Bohrer wird heiß und stumpf!', true); glut = true; }
        if (tiefe >= 1 && !fertig.some(f => f[0] === MATERIAL[mat][0] && f[1] === d)) { fertig.push([MATERIAL[mat][0], d, Math.round(nSoll()), STUFEN[stufe]]); L.toast('✅ Loch gebohrt! Hebel zurück, ausschalten, auslaufen lassen, Späne mit dem Pinsel entfernen.', 4500); v.aktualisiere(); } }
      heiss = L.clamp(heiss + (glut && schnitt ? dt * .45 : -dt * .03), 0, 1);
      const Z = modus === 'bohren' ? { brille, haare, handschuhe, eng } : { brille: true, haare: true, handschuhe: false, eng: true }; /* außerhalb von Station 2 steht die Person vorbildlich da */
      // Zwischenbilder: Wand, Körper der Person, Werkbank mit feststehenden Maschinenteilen
      const dp = (c.getTransform ? Math.abs(c.getTransform().a) : 1) || 1, dunkel = L.dunkel(), key = [W, Hh, s, ax, by, dp].join('|'), xl = -ax / s, xr = (W - ax) / s, yu = (by - Hh) / s, yo = by / s; dpS = dp * s;
      const zeige = B => c.drawImage(B.cv, ax + B.x0 * s, by - B.y1 * s, B.cv.width / dp, B.cv.height / dp);
      if (key + dunkel !== keyW) { keyW = key + dunkel; bildW = zwischenbild(bildW, xl, yu, xr, yo, () => maleWand(xl, xr, yu, yo, dunkel)); }
      if (key !== keyM) { keyM = key; bildM = zwischenbild(bildM, xl, yu, xr, yo, () => maleMaschine(xl, xr)); }
      { const kp = key + [Z.brille, Z.haare, Z.handschuhe, Z.eng].join(); if (kp !== keyP) { keyP = kp; const x0 = (Math.round((ax + (PX - 2.7) * s) * dp) / dp - ax) / s; bildP = zwischenbild(bildP, x0, yu, x0 + 6.4, Math.min(yo, 12.7), () => malePerson(Z)); const A = armB2 || {};
        armB2 = { ober: zwischenbild(A.ober, -1, -.9, 4.3, .9, () => armOber(3.5, Z, 0, true)), unter: zwischenbild(A.unter, -.8, -.9, 3.3, .9, () => armUnter(3, Z, 0, Z.handschuhe)), schatten: zwischenbild(A.schatten, -1.2, -1.2, 4.7, 1.2, () => sprueh('rgba(20,10,30,.42)', .3, () => { L.rr(k, -.2, -.5, 3.9, 1, .5); k.fill(); })), greif: zwischenbild(A.greif, -.7, -.8, 1.8, .8, () => handBild(true, Z.handschuhe, 0, .35)), locker: zwischenbild(A.locker, -.7, -.8, 2.5, .9, () => handBild(false, Z.handschuhe, 0, -1.4)) }; } }
      const einh = () => { c.save(); c.beginPath(); c.rect(0, 0, W, Hh); c.clip(); c.translate(ax, by); c.scale(s, -s); k = c; k.lineCap = 'round'; k.lineJoin = 'round'; };
      zeige(bildW); zeige(bildP);
      // was an der Person baumelt, bewegt sich: Kordeln, Halskette, Haarspitzen
      einh(); { const w = Math.sin(zeit * 2.2) * .1; k.translate(PX, 0);
        if (!Z.eng) { bahn('M', .72, 8.52, 'Q', 1.12, 8.1, 1.52 + w * .8, 7.56); strich('#b7892a', .05); strich('#f5d264', .028); kreis(1.52 + w * .8, 7.5, .1, rgv(1.49 + w * .8, 7.53, 0, 1.52 + w * .8, 7.5, .1, 0, '#fff3c4', .5, '#f2c94c', 1, '#b7892a')); /* Halskette */
          for (const [x0, x1, y1, f] of [[1, 1.62 + w, 6.4, 1], [.9, 1.42 + w * 1.3, 6.15, 1.3]]) { bahn('M', x0, 8.52, 'Q', x0 + .22, 7.5, x1, y1); strich('rgba(40,30,90,.5)', .11); strich('#f4f6f9', .075); linie(x1, y1 + .02, x1 + .01 * f, y1 - .2, '#8a949e', .09); } } /* Kordeln */
        if (!Z.haare) { k.strokeStyle = 'rgba(70,44,22,.9)'; k.lineWidth = .03; for (let i = 0; i < 6; i++) { bahn('M', 1 + i * .08, 7.9, 'Q', 1.1 + i * .08 + w * .6, 7.2, 1.05 + i * .09 + w * 1.6, 6.62 - (i % 3) * .08); k.stroke(); } } }
      c.restore(); zeige(bildM);
      einh();
      // Bedienfeld: Ein (I, grün), Aus (0, rot), Not-Aus (roter Pilztaster auf gelbem Grund), Drehzahlanzeige
      { const taste = (u, f0, f1, f2, t) => { kreis(u + .02, BEDY - .03, .27, 'rgba(0,0,0,.4)'); kreis(u, BEDY, .26, vl(u - .26, BEDY + .26, u + .26, BEDY - .26, 0, '#f1f4f7', 1, '#6f7a86')); kreis(u, BEDY, .2, rgv(u - .06, BEDY + .07, .01, u, BEDY, .2, 0, f0, .6, f1, 1, f2)); txt(t, u, BEDY - .01, .25, '#fff'); };
        if (an) kreis(-1.2, BEDY, .4, rgv(-1.2, BEDY, .1, -1.2, BEDY, .4, 0, 'rgba(74,222,128,.55)', 1, 'rgba(74,222,128,0)'));
        taste(-1.2, an ? '#c9ffe0' : '#5fd08e', an ? '#4ade80' : '#17924b', an ? '#1fa45a' : '#0c5c2e', 'I'); taste(-.6, '#f58a80', '#cf2e2e', '#7e1414', '0');
        kreis(.35, BEDY, .4, '#f6c915'); rand('rgba(120,90,0,.6)'); k.strokeStyle = 'rgba(40,30,0,.55)'; k.lineWidth = .02; k.beginPath(); k.arc(.35, BEDY, .35, 0, 7); k.stroke(); kreis(.39, BEDY - .05, .3, 'rgba(60,40,0,.45)'); kreis(.35, BEDY, .29, '#6d1111'); kreis(.33, BEDY + .02, .28, rgv(.24, BEDY + .12, .02, .33, BEDY + .02, .28, 0, '#ffb3a8', .35, '#e23a32', .85, '#a31a1a', 1, '#7e1414')); k.strokeStyle = 'rgba(255,255,255,.3)'; k.lineWidth = .025; k.beginPath(); k.arc(.33, BEDY + .02, .2, 1.3, 2.9); k.stroke();
        txt(STUFEN[stufe] + ' U/min', 2.65, 11.635, .3, an ? '#86efac' : '#9fd8b4'); if (an) txt(STUFEN[stufe] + ' U/min', 2.65, 11.635, .3, 'rgba(134,239,172,.35)', 900);
        hit('schalter', -1.55, 11.2, -.25, 11.95); hit('notaus', -.15, 11.1, .9, 12.05); }
      // Pinole (hinter der Kopfunterkante) und Bohrfutterschutz, hintere Wand
      { const e = schutzW * schutzW * (3 - 2 * schutzW), wi = e * 1.4; maleSchutz(0, wi);
        const pinole = () => { zyl(0, F + .04, F + .24, .47, bruen(-.47, .47), '#3a434c'); k.save(); k.beginPath(); k.rect(-1, F - .2, 2, KOPFU - F + .2); k.clip(); zyl(0, F + .22, 9, .38, stahl(-.38, .38)); k.fillStyle = vl(0, KOPFU, 0, KOPFU - .35, 0, 'rgba(0,10,16,.55)', 1, 'rgba(0,10,16,0)'); k.fillRect(-.5, KOPFU - .35, 1, .35); k.restore(); };

        // Maschinenschraubstock mit Werkstück, liegende Späne
        const xs = maleSchraubstock(offen, bW, !gespannt && dreh > 50 && wegSoll > kontakt); hit('schraubstock', xs - .75, TISCH - .35, 1.6, 5.45);
        if (liegen > 0) { const holz = mat === 'holz', n = Math.min(60, liegen); for (let i = 0; i < n; i++) { const z1 = ((i * 37) % 31) / 31, z2 = ((i * 13) % 7) / 7, art = i % 3, wk = i * 2.4; let p;
            if (art === 0) p = P(Math.cos(wk) * (bW / 2 + .1 + z1 * .5), WOBEN, Math.sin(wk) * (.12 + z1 * .36)); else if (art === 1) p = P(z1 < .5 ? -1.45 - offen + z1 * .9 : .5 + z1, 5.24, (z2 - .5) * 1.3); else p = P(-2.1 + z1 * 3.6, TISCH, 1.05 + z2 * .6);
            span({ u: p[0], q: p[1] + .03, r: z2 * 6, holz, art: z1, l: .6 + z2 * .7, f: MATERIAL[mat][2], blau: heiss > .25 && i % 2 === 0 }); } }
        // Bohrfutterschlüssel: steckt im Futter oder hängt im Halter an der Säule
        if (schluessel) { k.fillStyle = '#39424c'; bahn('M', .3, F - .2, 'L', .3, F - .46, 'L', .48, F - .5, 'L', .48, F - .3, 'Z'); k.fill(); linie(.45, F - .4, 1.25, F - .64, '#59636e', .13); linie(.45, F - .4, 1.25, F - .64, '#d2d8de', .08); linie(.45, F - .37, 1.25, F - .61, 'rgba(255,255,255,.75)', .022); linie(1.2, F - .22, 1.3, F - 1.06, '#59636e', .12); linie(1.2, F - .22, 1.3, F - 1.06, '#cdd4db', .075); linie(1.17, F - .22, 1.27, F - 1.06, 'rgba(255,255,255,.7)', .02); hit('schluessel', .3, F - 1.15, 1.6, F - .1); }
        else { linie(3.5, 6.56, 3.5, 5.55, '#59636e', .13); linie(3.5, 6.56, 3.5, 5.55, '#d2d8de', .08); linie(3.47, 6.56, 3.47, 5.55, 'rgba(255,255,255,.75)', .022); k.fillStyle = '#39424c'; bahn('M', 3.4, 5.58, 'L', 3.6, 5.58, 'L', 3.56, 5.36, 'L', 3.44, 5.36, 'Z'); k.fill(); linie(3.1, 6.74, 3.92, 6.74, '#59636e', .12); linie(3.1, 6.74, 3.92, 6.74, '#cdd4db', .075); hit('schluessel', 2.95, 5.25, 4.05, 6.95); }
        // Dreibackenbohrfutter und Spiralbohrer (Spannuten wandern beim Drehen nach oben, Spitze 118°)
        maleFutter(F, bW); pinole(); hit('futter', -.5, F - 1.2, .5, F + .04);
        const [b0, b1] = maleBohrer(F, bW, tipH); hit('bohrer', -.35, b1 - tipH - .1, .35, b0 - .05);
        if (schnitt && mat !== 'holz') { for (const r of [1, -1]) { k.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14, x = r * (bW / 2 + .03 + t * .12) + Math.sin(t * 9 + zeit * 14 * r) * .05, y = WOBEN + t * .5; i ? k.lineTo(x, y) : k.moveTo(x, y); } strich('rgba(20,26,33,.7)', .05); strich(heiss > .25 ? '#3f63c4' : MATERIAL[mat][2], .032); } } /* Wendelspäne laufen aus den Spannuten */
        // Späne fliegen
        spaene.forEach(q => { q.vq -= 10 * dt; q.u += q.vu * dt; q.q += q.vq * dt; q.r += dt * 8; }); spaene = spaene.filter(q => q.q > TISCH); spaene.forEach(span);
        // Bohrfutterschutz aus Polycarbonat, am Kopf angeschlagen und nach vorn hochklappbar
        maleSchutz(1, wi);
        const cw = Math.cos(wi), sw = Math.sin(wi), E = []; for (const z1 of [-.8, .8]) for (const [x, y] of [[-.15, .1], [1.6, .1], [-.15, -2.25], [1.6, -2.25]]) E.push([-1.1 + z1 * ZX + x * cw + y * sw, 8.72 + z1 * ZY - x * sw + y * cw]); const us = E.map(p => p[0]), qs = E.map(p => p[1]);
        if (modus === 'bohren') { const i = hits.findIndex(q => q[0] === 'futter'); const r = ['schutz', ax + Math.min(...us) * s, by - Math.max(...qs) * s, (Math.max(...us) - Math.min(...us)) * s, (Math.max(...qs) - Math.min(...qs)) * s]; hits.splice(i, 0, r); } /* an Station 2 hat die Haube Vorrang vor Futter und Bohrer */
        else hit('schutz', Math.min(...us), Math.min(...qs), Math.max(...us), Math.max(...qs)); }
      // Tiefenanschlag: Gewindestange am Klemmring der Pinole, läuft durch die Nase am Kopf; Stellmuttern und Zeiger
      { const rx = .76 + 1.38 * ZX, ry = 1.38 * ZY; linie(.4, F + .14, rx, F + .16 + ry, '#1f262d', .16); linie(.4, F + .17, rx, F + .19 + ry, 'rgba(255,255,255,.2)', .03);
        k.fillStyle = stahl(rx - .05, rx + .05); k.fillRect(rx - .05, F + .1 + ry, .1, 2.82); k.strokeStyle = 'rgba(40,50,60,.45)'; k.lineWidth = .014; k.beginPath(); for (let q = F + .3 + ry; q < F + 2.9 + ry; q += .05) { k.moveTo(rx - .05, q); k.lineTo(rx + .05, q + .02); } k.stroke();
        zyl(.76, F + 2.5, F + 2.62, .14, stahl(rx - .14, rx + .14), '#dfe4e9', 1.38); zyl(.76, F + 2.65, F + 2.77, .14, stahl(rx - .14, rx + .14), '#dfe4e9', 1.38); k.fillStyle = '#dc2626'; bahn('M', rx - .12, F + 2.56 + ry, 'L', rx - .34, F + 2.5 + ry, 'L', rx - .12, F + 2.44 + ry, 'Z'); k.fill();
        hit('tiefe', -.25, F - .25, .6, 10.6); }
      // Vorschubhebel: Drehkreuz mit drei Armen und Kugelgriffen
      const wg = (150 + 60 * hz) * Math.PI / 180, griffe = [0, 1, 2].map(i => [NABE[0] + Math.cos(wg + i * 2.0944) * ARML, NABE[1] + Math.sin(wg + i * 2.0944) * ARML]);
      k.save(); k.beginPath(); k.rect(-1.6, KOPFU, 4.5, 2.6); k.clip(); k.strokeStyle = 'rgba(0,22,30,.2)'; k.lineWidth = .2; griffe.forEach(([u, q]) => { k.beginPath(); k.moveTo(NABE[0] + .16, NABE[1] - .2); k.lineTo(u + .16, q - .2); k.stroke(); kreis(u + .16, q - .2, .29, 'rgba(0,22,30,.2)'); }); kreis(NABE[0] + .16, NABE[1] - .2, .5, 'rgba(0,22,30,.2)'); k.restore(); /* Schatten des Drehkreuzes auf dem Kopf */
      k.lineCap = 'butt'; linie(NABE[0] - .35 * ZX, NABE[1] - .35 * ZY, NABE[0], NABE[1], '#3a434c', .9); linie(NABE[0] - .35 * ZX + .1, NABE[1] - .35 * ZY + .12, NABE[0] + .1, NABE[1] + .12, 'rgba(255,255,255,.18)', .12); k.lineCap = 'round';
      griffe.forEach(([u, q]) => { const dx = (u - NABE[0]) / ARML, dy = (q - NABE[1]) / ARML; linie(NABE[0], NABE[1], u, q, '#4a545f', .16); linie(NABE[0], NABE[1], u, q, '#c3cbd3', .11); linie(NABE[0] - dy * .03 - .01, NABE[1] + dx * .03 + .02, u - dy * .03 - .01, q + dx * .03 + .02, 'rgba(255,255,255,.85)', .028); linie(u - dx * .36, q - dy * .36, u - dx * .22, q - dy * .22, '#2a323b', .18); });
      kreis(NABE[0], NABE[1], .45, '#232a31'); kreis(NABE[0], NABE[1], .4, rgv(NABE[0] - .13, NABE[1] + .15, .03, NABE[0], NABE[1], .4, 0, '#f6f8fa', .55, '#a5afba', 1, '#5f6a75')); kreis(NABE[0], NABE[1], .2, '#232a31'); kreis(NABE[0], NABE[1], .15, rgv(NABE[0] - .05, NABE[1] + .06, 0, NABE[0], NABE[1], .15, 0, '#8f9aa6', 1, '#39424c'));
      griffe.forEach(([u, q]) => kugel(u, q, .27));
      // Ankörnen bzw. Vorstechen: Körner schräg angesetzt, Hammerschlag
      if (schlag > 0) { schlag -= dt; const hb = Math.abs(Math.sin(schlag * 10)) * .6; k.save(); k.translate(0, WOBEN); k.rotate(.5); k.fillStyle = '#4b5563'; bahn('M', 0, 0, 'L', .08, .24, 'L', -.08, .24, 'Z'); k.fill(); k.fillStyle = stahl(-.09, .09); L.rr(k, -.09, .24, .18, 1.05, .03); k.fill(); rand('rgba(40,50,60,.5)'); k.strokeStyle = 'rgba(30,38,48,.4)'; k.lineWidth = .014; k.beginPath(); for (let q = .5; q < 1.05; q += .05) { k.moveTo(-.09, q); k.lineTo(.09, q + .04); } k.stroke();
        k.translate(0, 1.3 + hb); k.fillStyle = vl(0, .5, 0, .26, 0, '#d9ae74', .5, '#b98952', 1, '#8a5f31'); L.rr(k, -2.3, .28, 2.3, .22, .08); k.fill(); k.fillStyle = vl(0, .8, 0, 0, 0, '#8f9aa6', .3, '#59636e', 1, '#1f262e'); L.rr(k, -.2, 0, .4, .8, .05); k.fill(); k.fillStyle = 'rgba(255,255,255,.3)'; k.fillRect(-.14, .08, .06, .64); k.restore(); }
      // vorderer (rechter) Arm der Person: greift an Station 2 und 3 den Vorschubhebel
      { const S = [PX + .3, 8.05], e = armB * armB * (3 - 2 * armB), Bp = griffe[0], dl = Math.hypot(Bp[0] - S[0], Bp[1] - S[1]) || 1, dr = [(Bp[0] - S[0]) / dl, (Bp[1] - S[1]) / dl], Wg = [Bp[0] - dr[0] * KGX + dr[1] * KGY, Bp[1] - dr[1] * KGX - dr[0] * KGY], Wh = [S[0] + .32, S[1] - 6.38];
        const [E, Wp] = ik(S, [Wh[0] + (Wg[0] - Wh[0]) * e, Wh[1] + (Wg[1] - Wh[1]) * e], 3.5, 3), greift = armB > .93, wu = Math.atan2(Wp[1] - E[1], Wp[0] - E[0]);
        k.save(); k.beginPath(); k.rect(PX - 1.25, 3, 2.6, 5.7); k.clip(); stempel(armB2.schatten, S[0] + .1, S[1] - .32, Math.atan2(E[1] - S[1], E[0] - S[0])); k.restore(); /* Schatten des Arms auf dem Oberkörper */
        if (Z.eng) armHaut(S, E, Wp); else stempel(armB2.unter, E[0], E[1], wu); /* enge Kleidung: nackter Arm als ein Umriss passend zur Hand */ stempel(armB2.ober, S[0], S[1], Math.atan2(E[1] - S[1], E[0] - S[0])); stempel(greift ? armB2.greif : armB2.locker, Wp[0], Wp[1], greift ? Math.atan2(dr[1], dr[0]) : wu); }
      c.restore(); k = c;
      if (glut) M.leuchten(c, ax, by - WOBEN * s, 30, [255, 120, 40], .5);
      // Trefferflächen (Reihenfolge = Vorrang)
      { const eigene = hits; hits = []; griffe.forEach(([u, q]) => hit('hebel', u - .5, q - .5, u + .5, q + .5, false)); hit('hebel', NABE[0] - .6, NABE[1] - .6, NABE[0] + .6, NABE[1] + .6); hits.push(...eigene);
        hit('tisch', -2.85, 3, 2.4, 4.42); hit('tisch', 1.95, 2.6, 4.35, 4.05, false); hit('riemen', -2, 11, 5.5, 12.85); hit('motor', 3.5, 8, 5.1, 11.05); hit('saeule', 2.15, 1.3, 3.05, 8.45); hit('saeule', -2.9, -.5, 4.7, 1.3, false); hit('hebel', NABE[0] - 2, NABE[1] - 2, NABE[0] + 2, NABE[1] + 2, false); }
      marken.forEach(([, x, y, w, hh]) => { c.strokeStyle = 'rgba(22,163,74,.95)'; c.lineWidth = 3; c.setLineDash([7, 5]); L.rr(c, x - 3, y - 3, w + 6, hh + 6, 8); c.stroke(); c.setLineDash([]); });
      // Texte
      c.fillStyle = L.farbe('text'); c.font = '700 20px Segoe UI'; c.textAlign = 'left';
      if (modus === 'teile') c.fillText(`Teile der Ständerbohrmaschine: ${gefunden.size} von ${TEILE.length} entdeckt – antippen!`, 20, 32);
      else if (modus === 'bohren') { c.fillText(`${MATERIAL[mat][0]}, Bohrer ⌀ ${d} mm → n = v·1000 : (π·d) ≈ ${zk(nSoll(), 0)} U/min`, 20, 32); c.font = '15px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Spindel: ${zk(dreh, 0)} U/min · empfohlen Stufe ${empfStufe() + 1} (${STUFEN[empfStufe()]} U/min) · Vorschubhebel nach unten ziehen`, 20, 56); }
      if (warn && (warnZ > 0 || !an)) { const fehlerTon = !warn.startsWith('✓') && /⚠|🔥|🔑|🥽|🧤|💇|👕|🗜️|🛡️|verläuft|Erst|Nicht/.test(warn); c.fillStyle = fehlerTon ? 'rgba(220,38,38,.92)' : 'rgba(22,163,74,.92)'; L.rr(c, 20, Hh - 50, Math.min(W - 40, 720), 40, 10); c.fill(); c.fillStyle = '#fff'; c.font = '700 16px Segoe UI'; c.fillText(warn, 34, Hh - 24); }
      if (modus === 'pruefung') { const pw = W * .5, px2 = W * .46; c.fillStyle = L.dunkel() ? 'rgba(15,23,42,.95)' : 'rgba(255,255,255,.96)'; L.rr(c, px2, 20, pw, Hh - 40, 20); c.fill(); c.fillStyle = L.farbe('text'); c.textAlign = 'left';
        if (frage < PRUEF.length) { const q = PRUEF[frage]; c.font = '600 15px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Frage ${frage + 1} von ${PRUEF.length}`, px2 + 24, 54); c.font = '700 21px Segoe UI'; c.fillStyle = L.farbe('text'); umbruch(q[0], pw - 48, c).forEach((t, i) => c.fillText(t, px2 + 24, 90 + i * 26));
          const reihen = q[1].map((t, i) => [t, i]).sort((a, b) => ((a[1] * 7 + frage * 3) % 5) - ((b[1] * 7 + frage * 3) % 5)); reihen.forEach(([t, i], j) => { const by2 = 150 + j * 74; c.fillStyle = '#4f46e5'; L.rr(c, px2 + 24, by2, pw - 48, 60, 14); c.fill(); c.fillStyle = '#fff'; c.font = '600 17px Segoe UI'; umbruch(t, pw - 80, c).forEach((zz, k) => c.fillText(zz, px2 + 40, by2 + 26 + k * 20)); hits.push(['antwort' + i, px2 + 24, by2, pw - 48, 60]); }); }
        else { c.font = '700 26px Segoe UI'; c.fillText(`${richtig} von ${PRUEF.length} richtig`, px2 + 24, 80); c.font = '18px Segoe UI'; c.fillText(richtig >= PRUEF.length - 1 ? '🎉 Bestanden! Jetzt die Urkunde drucken.' : `Noch nicht bestanden (mindestens ${PRUEF.length - 1}). Neu starten.`, px2 + 24, 116); } }
    });
    C.cv.addEventListener('pointerup', e => { if (modus !== 'pruefung' || frage >= PRUEF.length) return; const r = C.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = hits.find(([k, hx, hy, w, hh]) => k.startsWith('antwort') && x >= hx && x <= hx + w && y >= hy && y <= hy + hh); if (!t) return;
      const ok = +t[0].slice(7) === PRUEF[frage][2]; if (ok) richtig++; beantw.push([PRUEF[frage][0], ok ? '✓' : '✗ – richtig: ' + PRUEF[frage][1][PRUEF[frage][2]]]); L.toast(ok ? '✓ Richtig!' : '✗ Richtig wäre: ' + PRUEF[frage][1][PRUEF[frage][2]], 2600); frage++; v.aktualisiere(); });
    const urkunde = () => { if (richtig < PRUEF.length - 1) { L.toast(`Erst die Prüfung bestehen (mindestens ${PRUEF.length - 1} richtige Antworten).`); return; } const w = window.open('', '_blank'); if (!w) return; const esc = s2 => String(s2 || '').replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]);
      w.document.write(`<!doctype html><html lang="de"><meta charset="utf-8"><title>Bohrmaschinen-Führerschein</title><style>body{font:16px Segoe UI,sans-serif;margin:2cm;text-align:center}.u{border:6px double #1d4ed8;border-radius:20px;padding:40px}h1{font-size:34px;margin:0 0 10px}</style><div class="u"><div style="font-size:60px">🪛</div><h1>Bohrmaschinen-Führerschein</h1><p>Hiermit wird bestätigt, dass</p><h2>${esc(name) || '______________________'}</h2><p>die Ständerbohrmaschine kennt, die Sicherheitsregeln beherrscht und die Prüfung mit ${richtig} von ${PRUEF.length} Punkten bestanden hat.</p><p>Die Maschine darf nach Einweisung und mit Erlaubnis der Lehrkraft benutzt werden.</p><p style="margin-top:50px">Datum: ${new Date().toLocaleDateString('de-DE')} &nbsp;&nbsp;&nbsp;&nbsp; Unterschrift Lehrkraft: ____________________</p></div><script>print()<\/script></html>`); w.document.close(); };
    const bereichB = h('div'), bereichP = h('div');
    const kn = (an2, t, fn) => v.knopf((an2 ? '✅ ' : '⬜ ') + t, () => { fn(); baueB(); });
    const baueB = () => { bereichB.innerHTML = ''; bereichB.append(v.titel('Person'), h('div', { class: 'reihe' }, kn(brille, '🥽 Schutzbrille', () => { brille = !brille; }), kn(haare, '💇 Haare zusammengebunden', () => { haare = !haare; }), kn(!handschuhe, '🧤 Handschuhe aus', () => { handschuhe = !handschuhe; }), kn(eng, '👕 enge Kleidung, Schmuck ab', () => { eng = !eng; })),
      v.titel('Maschine und Werkstück'), h('div', { class: 'reihe' }, kn(!schluessel, '🔑 Schlüssel abgezogen', () => { if (dreh > 1) { melde('Erst Stillstand abwarten!', true); return; } schluessel = !schluessel; }), kn(gespannt, '🗜️ eingespannt', () => { if (dreh > 1) { melde('Nicht bei laufender Maschine umspannen!', true); return; } gespannt = !gespannt; }), kn(schutzZu, '🛡️ Schutz zu', () => { schutzZu = !schutzZu; }),
        v.knopf((koerner ? '✅ ' : '🔨 ') + (mat === 'holz' ? 'Vorstechen' : 'Ankörnen'), () => { if (dreh > 1) { melde('Nicht bei laufender Maschine!', true); return; } koerner = true; schlag = .6; melde(mat === 'holz' ? '✓ Mit dem Vorstecher angezeichnet.' : '✓ Angekörnt – der Bohrer verläuft nicht.'); })),
      v.wahl(Object.entries(MATERIAL).map(([k, m]) => [k, m[0]]), mat, w => { mat = w; tiefe = 0; koerner = false; liegen = 0; }), v.slider({ label: 'Bohrer-Durchmesser', min: 2, max: 16, step: 1, wert: d, einheit: 'mm', onInput: x => { d = x; tiefe = 0; } }),
      v.titel('Drehzahlstufe (nur bei Stillstand)'), v.wahl(STUFEN.map((n, i) => [i, n + '']), stufe, w => { if (dreh > 1) { L.toast('⚠ Drehzahl nur bei Stillstand verstellen!'); melde('Drehzahl nur bei Stillstand umstellen!', true); return; } stufe = w; }),
      h('div', { class: 'reihe' }, v.knopf('⏻ Ein / Aus', () => schalten(), 'prim'), v.knopf('🖌️ Späne mit Pinsel', () => { if (dreh > 1) melde('Erst ausschalten und auslaufen lassen!', true); else { liegen = 0; melde('✓ Späne mit dem Pinsel entfernt.'); } }), v.knopf('✋ Späne mit der Hand', () => melde('✗ Niemals mit der Hand! Späne sind scharf – Pinsel oder Handfeger benutzen.', true)),
        v.knopf('🆕 Neues Werkstück', () => { if (dreh > 1) { melde('Erst Stillstand abwarten!', true); return; } tiefe = 0; koerner = false; liegen = 0; }))); };
    baueB(); bereichP.append(h('label', { class: 'bf' }, 'Name für die Urkunde', h('input', { type: 'text', oninput: e => { name = e.target.value; } })), h('div', { class: 'reihe' }, v.knopf('↺ Prüfung neu', () => { frage = 0; richtig = 0; beantw = []; }), v.knopf('🖨 Urkunde drucken', () => urkunde(), 'prim')));
    const zeige = () => { bereichB.style.display = modus === 'bohren' ? '' : 'none'; bereichP.style.display = modus === 'pruefung' ? '' : 'none'; v.amObjektZu(); };
    v.regler.append(v.titel('Station'), v.wahl([['teile', '1 · Teile kennen'], ['bohren', '2 · Sicher bohren'], ['pruefung', '3 · Prüfung']], modus, w => { modus = w; zeige(); }), bereichB, bereichP, v.text('Auch direkt an der Maschine: Schlüssel, Schraubstock, Schutzhaube, Schalter und Not-Aus antippen, Vorschubhebel ziehen. Werte nach der Drehzahltabelle (HSS-Spiralbohrer).'));
    zeige();
    v.schritte([{ text: 'Station 1: Tippe alle <b>Teile</b> der Ständerbohrmaschine an.', pruef: () => gefunden.size >= TEILE.length }, { text: 'Station 2: Mache den kompletten <b>Sicherheits-Check</b> und schalte die Maschine ein.', pruef: () => an, tipp: 'Schutzbrille, lange Haare zusammengebunden, keine Handschuhe, enge Kleidung ohne Schmuck, Schlüssel ab, einspannen, Schutz zu.' }, { text: 'Bohre ein Loch in <b>Holz</b> mit passender Drehzahl. Danach ausschalten, <b>auslaufen lassen</b>, Späne mit dem Pinsel entfernen.', pruef: () => fertig.some(f => f[0] === 'Holz') },
      { text: 'Bohre ein 10-mm-Loch in <b>Baustahl</b> – vorher ankörnen! Welche Drehzahlstufe wählst du?', pruef: () => fertig.some(f => f[0] === 'Baustahl' && f[1] === 10) }, { text: `Station 3: <b>Prüfung</b> – mindestens ${PRUEF.length - 1} von ${PRUEF.length} richtig, dann Urkunde drucken.`, pruef: () => richtig >= PRUEF.length - 1 }]);
    v.live = true;
    v.intern = { zustand: () => ({ an, dreh, tiefe, warn }), setze: o => { ({ brille, haare, handschuhe, eng, gespannt, schluessel, schutzZu, koerner, mat, d, stufe } = Object.assign({ brille, haare, handschuhe, eng, gespannt, schluessel, schutzZu, koerner, mat, d, stufe }, o)); }, schalten, hebel: x => { hebel = x; }, hits: () => hits.map(q => q.slice()), teile: () => TEILE.map(q => [q[0], q[1]]), modus: w => { modus = w; zeige(); } };
    v.auswertung(() => [fertig.length ? v.tabelle(['Material', 'Bohrer ⌀', 'berechnet', 'eingestellt'], fertig.map(f => [f[0], f[1] + ' mm', f[2] + ' U/min', f[3] + ' U/min'])) : v.text('Noch kein Loch gebohrt.'),
      fehler.length ? v.tabelle(['Rückmeldungen zu Fehlern'], fehler.map(f => [f])) : '',
      v.merke('Wer darf bohren?', 'Nur nach Einweisung und mit Erlaubnis der Lehrkraft: Klasse 5 und 6 nur unter Aufsicht, Klasse 7 und 8 teilweise selbstständig, ab Klasse 9 selbstständig.'),
      v.merke('Reihenfolge:', 'Schutzbrille – lange Haare zusammenbinden oder Haarnetz – keine Handschuhe – eng anliegende Kleidung, Schmuck und Uhr ab – Bohrer spannen, Schlüssel abziehen – Werkstück anreißen und ankörnen – im Schraubstock einspannen – Drehzahl einstellen – Schutz schließen – einschalten – gefühlvoll bohren – ausschalten und auslaufen lassen – Späne mit dem Pinsel entfernen. Gehörschutz nur bei lauten Arbeiten (z. B. Schleifen, Sägen) – an der Säulenbohrmaschine meist nicht nötig.'),
      v.merke('Drehzahl:', 'n = v · 1000 : (π · d). Je größer der Bohrer und je härter das Material, desto kleiner die Drehzahl.'),
      v.tabelle(['Bohrer ⌀', ...Object.values(MATERIAL).map(m => m[0])], [4, 6, 8, 10, 12].map(dd => [dd + ' mm', ...Object.values(MATERIAL).map(m => zk(m[1] * 1000 / (Math.PI * dd), 0))])),
      beantw.length ? v.tabelle(['Prüfungsfrage', 'Ergebnis'], beantw) : '']);
  }
});

// =====================================================================
// Technisches Zeichnen: Zeichenblatt mit 5-mm-Raster, Linienarten nach Norm, Bemaßung; Dreitafelprojektion (Methode 1).
// Modelle aus 10-mm-Würfeln; die Lösung (sichtbare und verdeckte Kanten) wird aus dem Modell berechnet.
// =====================================================================
const MODELLE = {
  winkel: { name: 'Winkel', v: (x, y, z0) => z0 === 0 || x === 0 }, treppe: { name: 'Treppe', v: (x, y, z0) => z0 < 3 - x },
  nut: { name: 'Klotz mit Nut', v: (x, y, z0) => !(x === 2 && z0 === 1) && z0 < 2 }, stufe: { name: 'Stufenklotz mit Aussparung', v: (x, y, z0) => !(z0 === 2 && y > 0) && !(x === 3 && y === 2 && z0 < 2) } };
const MG = [4, 3, 3]; // Ausdehnung x (Breite), y (Tiefe), z (Höhe) in 10-mm-Würfeln
const voll = (m, x, y, z0) => x >= 0 && y >= 0 && z0 >= 0 && x < MG[0] && y < MG[1] && z0 < MG[2] && MODELLE[m].v(x, y, z0);
// Ansicht: u/w = Bildachsen, t = Blickrichtung (Tiefe, kleine Werte vorne). Liefert Kanten in Zellkoordinaten mit „sichtbar“/„verdeckt“.
function ansicht(m, art) {
  const P = { vorn: { U: 0, V: 2, T: 1, uR: false }, oben: { U: 0, V: 1, T: 2, uR: false, tR: true }, links: { U: 1, V: 2, T: 0, uR: true } }[art];
  const n = [MG[P.U], MG[P.V], MG[P.T]], zelle = (u, w, t) => { const k = [0, 0, 0]; k[P.U] = P.uR ? n[0] - 1 - u : u; k[P.V] = w; k[P.T] = P.tR ? n[2] - 1 - t : t; return voll(m, ...k); };
  const kanten = [];
  const pruefe = (a, b, linie) => { let sicht = false, verdeckt = false; for (let t = 0; t < n[2]; t++) { const A = a ? zelle(...a, t) : false, B = b ? zelle(...b, t) : false; if (A !== B) { const frei = [...Array(t).keys()].every(t2 => !(a && zelle(...a, t2)) && !(b && zelle(...b, t2))); if (frei) sicht = true; else verdeckt = true; } }
    if (sicht) kanten.push([...linie, 'sichtbar']); else if (verdeckt) kanten.push([...linie, 'verdeckt']); };
  for (let u = 0; u <= n[0]; u++) for (let w = 0; w < n[1]; w++) pruefe(u > 0 ? [u - 1, w] : null, u < n[0] ? [u, w] : null, [u, w, u, w + 1]);
  for (let w = 0; w <= n[1]; w++) for (let u = 0; u < n[0]; u++) pruefe(w > 0 ? [u, w - 1] : null, w < n[1] ? [u, w] : null, [u, w, u + 1, w]);
  return { kanten, n };
}
L.versuch({ id: 'techzeichnen', fach: 'technik', bereich: 'Technisches Zeichnen', icon: '📐', titel: 'Technisches Zeichnen: Dreitafelprojektion', jg: '7–10',
  kurz: 'Zeichenblatt mit Raster, Linienarten nach Norm und Bemaßung. Ein Werkstück in drei Ansichten zeichnen – gemeinsam an der Tafel – und die Lösung einblenden oder prüfen lassen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modell = 'winkel', werkzeug = 'breit', linien = [], verlauf = [], akt = null, loesung = false, dreh = 0, zeit = 0, pruefErg = null, rasterMM = 5, linie45 = false, sel = null, fangAn = true;
    const geo3 = { an: false, x: 215, y: 150, a: 0 }; // Geodreieck: Mitte der langen Kante (mm), Drehwinkel; lange Kante 160 mm, Höhe 80 mm
    v.stiftBedient = true; // hier zeichnet der Stift mit den Zeichenwerkzeugen (Lineal, Raster)
    // Blatt: A4 quer 297 × 210 mm; links das Modell (Raumbild), rechts die drei Ansichten
    const blatt = () => { const mm = Math.min((C.w - 30) / 297, (C.h - 30) / 210), bx = (C.w - 297 * mm) / 2, by = (C.h - 210 * mm) / 2; return { mm, bx, by }; };
    const FELD = { vorn: [105, 20], links: [175, 20], oben: [105, 85] }; // Felder mit gleichem Abstand (10 mm) zueinander // linke obere Ecken der Ansichtsfelder in mm (Methode 1: Draufsicht unter, Seitenansicht von links rechts neben der Vorderansicht)
    const zuMM = p => { const B = blatt(); return [(p.x - B.bx) / B.mm, (p.y - B.by) / B.mm]; }, rast = q => Math.round(q / rasterMM) * rasterMM;
    const endpunkte = () => linien.flatMap(l => l.art === 'kreis' ? [l.a] : [l.a, l.b]);
    const fang = (x, y) => { if (fangAn) { let best = null, d0 = 2.5; endpunkte().forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < d0) { d0 = d; best = q; } }); if (best) return [best[0], best[1]]; } return [rast(x), rast(y)]; }; // Objektfang wie in Zeichenprogrammen
    // Geodreieck in lokalen Koordinaten: u entlang der langen Kante, h senkrecht dazu zur Spitze
    const gE = () => [[Math.cos(geo3.a), Math.sin(geo3.a)], [Math.sin(geo3.a), -Math.cos(geo3.a)]];
    const zuGeo = (x, y) => { const [e1, e2] = gE(), dx = x - geo3.x, dy = y - geo3.y; return [dx * e1[0] + dy * e1[1], dx * e2[0] + dy * e2[1]]; };
    const vonGeo = (u, hh) => { const [e1, e2] = gE(); return [geo3.x + u * e1[0] + hh * e2[0], geo3.y + u * e1[1] + hh * e2[1]]; };
    const radierBei = (x, y, r) => { const n = linien.length, rest = linien.filter(l => abstand(l, x, y) >= r); if (rest.length !== n) { if (!akt || !akt.wischt) verlauf.push(linien.slice()); linien = rest; pruefErg = null; } };
    v.radiereAuch = (bx, by, r) => { const B = blatt(); radierBei((bx - C.cv.offsetLeft - B.bx) / B.mm, (by - C.cv.offsetTop - B.by) / B.mm, Math.max(2, r / B.mm)); }; // Radierer der unteren Leiste
    v.zeiger(C.cv, {
      down: p => { const [x, y] = zuMM(p), radier = werkzeug === 'loeschen' || (p.e && ((p.e.buttons & 32) || p.e.button === 5));
        if (radier) { verlauf.push(linien.slice()); akt = { wischt: true }; radierBei(x, y, 3); return; }
        if (geo3.an) { const [u, hh] = zuGeo(x, y), spitze = vonGeo(0, 72), zu = vonGeo(-66, 7);
          if (Math.hypot(x - zu[0], y - zu[1]) < 5) { geo3.an = false; return; } // Schließen direkt am Geodreieck
          if (Math.hypot(x - spitze[0], y - spitze[1]) < 7) { akt = { drehGeo: true }; return; } // Drehgriff an der Spitze
          if (Math.abs(hh) < 4 && Math.abs(u) <= 80) { const a = vonGeo(L.clamp(u, -80, 80), 0); akt = { a, b: a, art: werkzeug, lineal: true }; return; } // an der Kante entlang zeichnen
          if (hh > 0 && hh < 80 - Math.abs(u)) { akt = { schiebeGeo: true, dx: geo3.x - x, dy: geo3.y - y }; return; } }
        if (x < 95) { akt = { dreh: true, x: p.x, d: dreh }; return; }
        if (werkzeug === 'waehlen') { let best = -1, d0 = 2.5; linien.forEach((l, i) => { const d = abstand(l, x, y); if (d < d0) { d0 = d; best = i; } }); sel = best < 0 ? null : best; if (sel == null) return; const l = linien[sel];
          verlauf.push(linien.map(q => ({ ...q }))); const ende = l.art !== 'kreis' ? [l.a, l.b].findIndex(q => Math.hypot(q[0] - x, q[1] - y) < 3) : (Math.hypot(l.b[0] - x, l.b[1] - y) < 3 ? 1 : -1);
          akt = { schiebe: sel, ende, x0: x, y0: y, a0: [...l.a], b0: [...l.b] }; return; }
        const p0 = fang(x, y); sel = null; akt = { a: p0, b: [...p0], art: werkzeug }; },
      move: p => { if (!akt) return; const [x, y] = zuMM(p);
        if (akt.wischt) { radierBei(x, y, 3); return; }
        if (akt.schiebe != null) { const l = linien[akt.schiebe]; if (akt.ende >= 0) { const q = fang(x, y); if (akt.ende === 0) l.a = q; else l.b = q; } else { const dx = rast(x - akt.x0), dy = rast(y - akt.y0); l.a = [akt.a0[0] + dx, akt.a0[1] + dy]; l.b = [akt.b0[0] + dx, akt.b0[1] + dy]; } pruefErg = null; return; }
        if (akt.dreh) { dreh = akt.d + (p.x - akt.x) / 120; return; }
        if (akt.schiebeGeo) { geo3.x = x + akt.dx; geo3.y = y + akt.dy; return; }
        if (akt.drehGeo) { const w = Math.atan2(y - geo3.y, x - geo3.x) + Math.PI / 2; geo3.a = Math.round(w * 180 / Math.PI) * Math.PI / 180; return; } // in 1°-Schritten
        if (akt.lineal) { const [u] = zuGeo(x, y); akt.b = vonGeo(L.clamp(u, -80, 80), 0); return; }
        akt.b = fang(x, y);
        if (akt.art !== 'mass' && akt.art !== 'kreis' && akt.art !== 'rechteck' && !endpunkte().some(q => q[0] === akt.b[0] && q[1] === akt.b[1])) { const dx = akt.b[0] - akt.a[0], dy = akt.b[1] - akt.a[1];
          if (Math.abs(dx) < Math.abs(dy) * .25) akt.b[0] = akt.a[0]; else if (Math.abs(dy) < Math.abs(dx) * .25) akt.b[1] = akt.a[1];
          else if (Math.abs(Math.abs(dx) - Math.abs(dy)) < Math.max(Math.abs(dx), Math.abs(dy)) * .2) { const d = (Math.abs(dx) + Math.abs(dy)) / 2; akt.b = [akt.a[0] + Math.sign(dx) * rast(d), akt.a[1] + Math.sign(dy) * rast(d)]; } } }, // 45°-Linien einrasten
      up: () => { if (akt && akt.art && (akt.a[0] !== akt.b[0] || akt.a[1] !== akt.b[1])) { verlauf.push(linien.slice());
          if (akt.art === 'rechteck') { const [x1, y1] = akt.a, [x2, y2] = akt.b; if (x1 !== x2 && y1 !== y2) linien.push({ a: [x1, y1], b: [x2, y1], art: 'breit' }, { a: [x2, y1], b: [x2, y2], art: 'breit' }, { a: [x2, y2], b: [x1, y2], art: 'breit' }, { a: [x1, y2], b: [x1, y1], art: 'breit' }); }
          else linien.push({ a: akt.a, b: akt.b, art: akt.art }); pruefErg = null; } akt = null; v.aktualisiere(); } });
    const abstand = (l, x, y) => { if (l.art === 'kreis') return Math.abs(Math.hypot(x - l.a[0], y - l.a[1]) - Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]));
      const [ax, ay] = l.a, [bx, by] = l.b, dx = bx - ax, dy = by - ay, t = L.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + t * dx - x, ay + t * dy - y); };
    // 45°-Linie (Methode 1): überträgt Tiefenmaße zwischen Draufsicht und Seitenansicht. Abstand von der Trennlinie bleibt gleich.
    const L45 = [[170, 80], [240, 150]]; // durch den Schnittpunkt der Trennlinien (Mitte der Abstände): Abstand zur Seitenansicht = Abstand zur Draufsicht
    const zeichneGeodreieck = (B, X, Y) => { const P = (u, hh) => { const [x, y] = vonGeo(u, hh); return [X(x), Y(y)]; };
      c.save(); c.beginPath(); c.moveTo(...P(-80, 0)); c.lineTo(...P(80, 0)); c.lineTo(...P(0, 80)); c.closePath(); c.fillStyle = 'rgba(186,230,253,.33)'; c.fill(); c.strokeStyle = 'rgba(14,116,144,.85)'; c.lineWidth = 1.5; c.stroke();
      c.beginPath(); c.moveTo(...P(-30, 50)); c.lineTo(...P(30, 50)); c.lineTo(...P(0, 20)); c.closePath(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); // Aussparung
      c.strokeStyle = M.hd('#0f172a', '#e2e8f0'); c.fillStyle = M.hd('#0f172a', '#e2e8f0'); c.lineWidth = 1; c.font = `${2.4 * B.mm}px Segoe UI`; c.textAlign = 'center';
      for (let u = -70; u <= 70; u++) { const l = u % 10 === 0 ? 4 : u % 5 === 0 ? 2.8 : 1.6; c.beginPath(); c.moveTo(...P(u, 0)); c.lineTo(...P(u, l)); c.stroke(); if (u % 10 === 0) { const q = P(u, 6.5); c.save(); c.translate(...q); c.rotate(geo3.a); c.fillText(String(Math.abs(u / 10)), 0, 1.2 * B.mm); c.restore(); } } // cm-Skala, 0 in der Mitte
      for (let w = 0; w <= 180; w += 5) { const r1 = w % 10 ? 46 : 43, wa = (180 - w) * Math.PI / 180; const a1 = [Math.cos(wa) * r1, Math.sin(wa) * r1], a2 = [Math.cos(wa) * 48, Math.sin(wa) * 48]; if (Math.abs(a2[0]) + a2[1] > 80) continue; c.beginPath(); c.moveTo(...P(a1[0], a1[1])); c.lineTo(...P(a2[0], a2[1])); c.stroke(); } // Winkelskala
      c.strokeStyle = M.hd('rgba(15,23,42,.35)', 'rgba(226,232,240,.4)'); c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...P(0, 78)); c.stroke();
      const sp = P(0, 72); c.fillStyle = '#0e7490'; c.beginPath(); c.arc(sp[0], sp[1], 3.2 * B.mm, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 ${3 * B.mm}px Segoe UI`; c.fillText('⟳', sp[0], sp[1] + 1.1 * B.mm);
      const zu = P(-66, 7); c.fillStyle = '#dc2626'; c.beginPath(); c.arc(zu[0], zu[1], 2.8 * B.mm, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, .5 * B.mm); const d = 1.1 * B.mm; c.beginPath(); c.moveTo(zu[0] - d, zu[1] - d); c.lineTo(zu[0] + d, zu[1] + d); c.moveTo(zu[0] + d, zu[1] - d); c.lineTo(zu[0] - d, zu[1] + d); c.stroke(); // Schließen
      let gw = Math.round(geo3.a * 180 / Math.PI) % 360; if (gw < 0) gw += 360; c.fillStyle = '#0e7490'; c.font = `700 ${3.2 * B.mm}px Segoe UI`; c.fillText(gw + '°', sp[0], sp[1] - 4.5 * B.mm); c.restore(); };
    const STIL = { breit: [.5, []], schmal: [.25, []], strich: [.25, [3, 1.2]], /* DIN ISO 128-24: verdeckte Kanten als Strichlinie, schmal */ mitte: [.25, [8, 1.5, 1, 1.5]], mass: [.25, []], kreis: [.5, []] };
    const zeichneLinie = (B, l, farbe) => { const [w, d] = STIL[l.art], X = q => B.bx + q * B.mm, Y = q => B.by + q * B.mm; c.strokeStyle = farbe; c.lineWidth = Math.max(1.2, w * B.mm * 1.3); c.setLineDash(d.map(q => q * B.mm)); c.lineCap = 'round';
      if (l.art === 'kreis') { c.beginPath(); c.arc(X(l.a[0]), Y(l.a[1]), Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) * B.mm, 0, 7); c.stroke(); c.setLineDash([]); return; }
      c.beginPath(); c.moveTo(X(l.a[0]), Y(l.a[1])); c.lineTo(X(l.b[0]), Y(l.b[1])); c.stroke(); c.setLineDash([]);
      if (l.art === 'mass') { const ang = Math.atan2(l.b[1] - l.a[1], l.b[0] - l.a[0]), lg = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]); [[l.a, ang], [l.b, ang + Math.PI]].forEach(([q, a]) => { c.fillStyle = farbe; c.beginPath(); c.moveTo(X(q[0]), Y(q[1])); c.lineTo(X(q[0]) + Math.cos(a + .25) * 3 * B.mm, Y(q[1]) + Math.sin(a + .25) * 3 * B.mm); c.lineTo(X(q[0]) + Math.cos(a - .25) * 3 * B.mm, Y(q[1]) + Math.sin(a - .25) * 3 * B.mm); c.fill(); });
        c.save(); c.translate(X((l.a[0] + l.b[0]) / 2), Y((l.a[1] + l.b[1]) / 2)); let r = ang; if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI; c.rotate(r); c.fillStyle = farbe; c.font = `${3.5 * B.mm}px Segoe UI`; c.textAlign = 'center'; c.fillText(zk(lg, 0), 0, -1.2 * B.mm); c.restore(); } };
    const loesungLinien = () => { const out = []; for (const [art, [fx, fy]] of Object.entries(FELD)) { const { kanten, n } = ansicht(modell, art); for (const [u1, w1, u2, w2, typ] of kanten) { const X = u => fx + 5 + u * 10, Y = w => fy + 5 + (n[1] - w) * 10; out.push({ a: [X(u1), Y(w1)], b: [X(u2), Y(w2)], art: typ === 'sichtbar' ? 'breit' : 'strich' }); } } return out; };
    // Prüfen: jede Lösungskante in 5-mm-Stücke zerlegen; ein Stück gilt als gezeichnet, wenn eine Linie gleicher Art darüber liegt
    const pruefen = () => { const stuecke = l => { const r = [], n2 = Math.round(Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) / 5); for (let i = 0; i < n2; i++) { const t = (i + .5) / n2; r.push([l.a[0] + (l.b[0] - l.a[0]) * t, l.a[1] + (l.b[1] - l.a[1]) * t]); } return r; };
      const soll = loesungLinien(); let ges = 0, ok = 0, falschArt = 0; soll.forEach(l => stuecke(l).forEach(([x, y]) => { ges++; const t = linien.find(q => q.art !== 'mass' && abstand(q, x, y) < 1.2); if (t) { if ((t.art === 'strich') === (l.art === 'strich')) ok++; else falschArt++; } }));
      const extra = linien.filter(q => q.art !== 'mass' && q.art !== 'mitte' && q.art !== 'schmal' && q.art !== 'kreis' && stuecke(q).some(([x, y]) => !soll.some(l => abstand(l, x, y) < 1.2))).length;
      pruefErg = { ges, ok, falschArt, extra }; belehrtTZ = true; v.aktualisiere(); };
    let belehrtTZ = false;
    v.loop(dt => { zeit += dt; const B = blatt(), W = C.w, Hh = C.h, X = q => B.bx + q * B.mm, Y = q => B.by + q * B.mm; c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { raster: true, ton: 'tec' }); /* Blatt als Karte: hell = Papier, dunkel = surface mit hellen Linien */
      M.karte(c, B.bx, B.by, 297 * B.mm, 210 * B.mm, { streifen: false, r: 6, fuellung: L.dunkel() ? 'surface' : '#fffef8' });
      c.strokeStyle = M.hd('rgba(56,189,248,.22)', 'rgba(56,189,248,.12)'); c.lineWidth = 1; for (let x = 0; x <= 297; x += 5) { c.beginPath(); c.moveTo(X(x), Y(0)); c.lineTo(X(x), Y(210)); c.stroke(); } for (let y = 0; y <= 210; y += 5) { c.beginPath(); c.moveTo(X(0), Y(y)); c.lineTo(X(297), Y(y)); c.stroke(); }
      c.strokeStyle = M.hd('#111', '#e2e8f0'); c.lineWidth = Math.max(1.5, .7 * B.mm); c.strokeRect(X(10), Y(10), 277 * B.mm, 190 * B.mm); // Rahmen
      // Schriftfeld
      c.strokeRect(X(187), Y(180), 100 * B.mm, 20 * B.mm); c.fillStyle = M.hd('#111', '#e2e8f0'); c.font = `${3.5 * B.mm}px Segoe UI`; c.textAlign = 'left'; c.fillText('Benennung: ' + MODELLE[modell].name, X(190), Y(187)); c.fillText('Maßstab 1:1 · Maße in mm', X(190), Y(193)); c.fillText('Name:', X(190), Y(198.5));
      // Ansichtsfelder
      for (const [art, [fx, fy]] of Object.entries(FELD)) { c.strokeStyle = M.hd('rgba(100,116,139,.35)', 'rgba(148,163,184,.45)'); c.setLineDash([2 * B.mm, 2 * B.mm]); c.lineWidth = 1; c.strokeRect(X(fx), Y(fy), 60 * B.mm, 55 * B.mm); c.setLineDash([]); c.fillStyle = M.hd('#64748b', '#94a3b8'); c.font = `${3.2 * B.mm}px Segoe UI`; c.fillText({ vorn: 'Vorderansicht', links: 'Seitenansicht von links', oben: 'Draufsicht' }[art], X(fx + 1), Y(fy - 1.5)); }
      // Raumbild (isometrisch) des Modells, drehbar
      const ox = X(48), oy = Y(110), e = 9 * B.mm, a1 = Math.PI / 6 + dreh, a2 = -Math.PI / 6 + dreh; /* Tiefe nach hinten rechts: Die Vorderseite (Blickrichtung V) zeigt zum Betrachter */ const pr = (x, y, z0) => [ox + (x * Math.cos(a1) + y * Math.cos(a2)) * e, oy + (x * Math.sin(a1) * .5 + y * Math.sin(a2) * .5) * e * 1.15 - z0 * e];
      const wuerfel = []; for (let x = 0; x < MG[0]; x++) for (let y = 0; y < MG[1]; y++) for (let z0 = 0; z0 < MG[2]; z0++) if (voll(modell, x, y, z0)) wuerfel.push([x, y, z0]);
      const tiefe = ([x, y, z0]) => -(x * Math.sin(a1) + y * Math.sin(a2)) + z0 * .01; wuerfel.sort((p, q) => tiefe(q) - tiefe(p) || p[2] - q[2]);
      // Werkstück als Holzklotz (Buche): Licht von links oben, Schlagschatten auf dem Blatt; gezogen werden nur echte Körperkanten (keine Würfelfugen)
      const vm = (x, y, z0) => voll(modell, x, y, z0), dt3 = Math.sin(a2 - a1), lx = (.7 * Math.sin(a2) + .05 * Math.cos(a2)) / dt3, ly = (-.05 * Math.cos(a1) - .7 * Math.sin(a1)) / dt3; /* Schatten fällt immer nach rechts: Lichtrichtung bleibt beim Drehen fest */
      { c.beginPath(); const quad = pts => { let fl = 0; for (let i = 0; i < 4; i++) { const p = pts[i], q = pts[(i + 1) % 4]; fl += p[0] * q[1] - q[0] * p[1]; } if (fl < 0) pts.reverse(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
        const sp = (x, y, z0) => pr(x + z0 * lx, y + z0 * ly, 0); /* Schattenpunkt auf dem Blatt */
        wuerfel.forEach(([x, y, z0]) => { const k8 = (i, j, k) => sp(x + i, y + j, z0 + k); quad([k8(0, 0, 0), k8(1, 0, 0), k8(1, 1, 0), k8(0, 1, 0)]); quad([k8(0, 0, 1), k8(1, 0, 1), k8(1, 1, 1), k8(0, 1, 1)]); quad([k8(0, 0, 0), k8(1, 0, 0), k8(1, 0, 1), k8(0, 0, 1)]); quad([k8(0, 1, 0), k8(1, 1, 0), k8(1, 1, 1), k8(0, 1, 1)]); quad([k8(0, 0, 0), k8(0, 1, 0), k8(0, 1, 1), k8(0, 0, 1)]); quad([k8(1, 0, 0), k8(1, 1, 0), k8(1, 1, 1), k8(1, 0, 1)]); });
        c.fillStyle = M.hd('rgba(70,55,35,.2)', 'rgba(0,0,0,.4)'); c.fill('nonzero'); }
      const HOLZ = [228, 188, 134], ton = f => `rgb(${HOLZ.map(q => Math.round(L.clamp(q * f, 0, 255))).join(',')})`;
      const sx = Math.sin(a1) > 0 ? 1 : 0, sy = Math.sin(a2) > 0 ? 1 : 0, Ix = .66 - .27 * (sx ? 1 : -1) * Math.cos(a1), Iy = .66 - .27 * (sy ? 1 : -1) * Math.cos(a2); /* Helligkeit der Seitenflächen je nach Lage zum Licht */
      const flaeche = (pts, I, maser) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); const ys = pts.map(q => q[1]), g = c.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, ton(I * 1.06)); g.addColorStop(1, ton(I * .9)); c.fillStyle = g; c.fill(); c.strokeStyle = g; c.lineWidth = .8; c.stroke();
        c.strokeStyle = 'rgba(140,85,35,.2)'; c.lineWidth = .8; c.beginPath(); maser.forEach(([p, q]) => { c.moveTo(...p); c.lineTo(...q); }); c.stroke(); }; /* Maserung */
      const T = [.2, .47, .76];
      wuerfel.forEach(([x, y, z0]) => { const P0 = (dx, dy, dz) => pr(x + dx, y + dy, z0 + dz), kn = []; const ny = sy ? 1 : -1, nx = sx ? 1 : -1;
        if (!vm(x, y, z0 + 1)) { flaeche([P0(0, 0, 1), P0(1, 0, 1), P0(1, 1, 1), P0(0, 1, 1)], 1.08, T.map(t => [P0(0, t, 1), P0(1, t, 1)]));
          for (const [dx, dy, A, B2] of [[1, 0, [1, 0], [1, 1]], [-1, 0, [0, 0], [0, 1]], [0, 1, [0, 1], [1, 1]], [0, -1, [0, 0], [1, 0]]]) if (!(vm(x + dx, y + dy, z0) && !vm(x + dx, y + dy, z0 + 1))) kn.push([P0(A[0], A[1], 1), P0(B2[0], B2[1], 1)]); }
        if (!vm(x, y + ny, z0)) { flaeche([P0(0, sy, 0), P0(1, sy, 0), P0(1, sy, 1), P0(0, sy, 1)], Iy, T.map(t => [P0(0, sy, t), P0(1, sy, t)]));
          for (const d of [1, -1]) if (!(vm(x + d, y, z0) && !vm(x + d, y + ny, z0))) kn.push([P0(d > 0 ? 1 : 0, sy, 0), P0(d > 0 ? 1 : 0, sy, 1)]);
          for (const d of [1, -1]) if (!(vm(x, y, z0 + d) && !vm(x, y + ny, z0 + d))) kn.push([P0(0, sy, d > 0 ? 1 : 0), P0(1, sy, d > 0 ? 1 : 0)]); }
        if (!vm(x + nx, y, z0)) { flaeche([P0(sx, 0, 0), P0(sx, 1, 0), P0(sx, 1, 1), P0(sx, 0, 1)], Ix, T.map(t => [P0(sx, 0, t), P0(sx, 1, t)]));
          for (const d of [1, -1]) if (!(vm(x, y + d, z0) && !vm(x + nx, y + d, z0))) kn.push([P0(sx, d > 0 ? 1 : 0, 0), P0(sx, d > 0 ? 1 : 0, 1)]);
          for (const d of [1, -1]) if (!(vm(x, y, z0 + d) && !vm(x + nx, y, z0 + d))) kn.push([P0(sx, 0, d > 0 ? 1 : 0), P0(sx, 1, d > 0 ? 1 : 0)]); }
        c.strokeStyle = 'rgba(66,38,12,.92)'; c.lineWidth = Math.max(1.3, .32 * B.mm); c.lineCap = 'round'; c.beginPath(); kn.forEach(([p, q]) => { c.moveTo(...p); c.lineTo(...q); }); c.stroke(); c.lineCap = 'butt'; });
      const vp = pr(MG[0] / 2, -1.6, .5); L.pfeil(c, vp[0], vp[1] + e * .9, vp[0] + (pr(MG[0] / 2, 0, .5)[0] - vp[0]) * .7, vp[1] + e * .9 + (pr(MG[0] / 2, 0, .5)[1] - vp[1]) * .7, '#dc2626', 3, 10); c.fillStyle = '#dc2626'; c.font = `700 ${4 * B.mm}px Segoe UI`; c.fillText('V', vp[0] - 4 * B.mm, vp[1] + e * .9);
      c.fillStyle = M.hd('#64748b', '#94a3b8'); c.font = `${3 * B.mm}px Segoe UI`; c.textAlign = 'center'; c.fillText('Raumbild – ziehen zum Drehen · V = Blickrichtung Vorderansicht', X(52), Y(170)); c.fillText('Würfel = 10 mm', X(52), Y(175)); c.textAlign = 'left';
      // Lösung, gezeichnete Linien, aktuelle Linie
      if (loesung) loesungLinien().forEach(l => zeichneLinie(B, l, M.hd('rgba(22,163,74,.55)', 'rgba(74,222,128,.6)')));
      if (linie45) { c.strokeStyle = M.fach('tec'); c.lineWidth = Math.max(1, .25 * B.mm * 1.3); c.beginPath(); c.moveTo(X(L45[0][0]), Y(L45[0][1])); c.lineTo(X(L45[1][0]), Y(L45[1][1])); c.stroke(); c.fillStyle = M.fach('tec'); c.font = `${3 * B.mm}px Segoe UI`; c.fillText('45°', X(L45[1][0] - 12), Y(L45[1][1] - 2)); }
      linien.forEach((l, i) => zeichneLinie(B, l, i === sel ? M.hd('#2563eb', '#60a5fa') : M.hd('#111', '#e2e8f0')));
      if (sel != null && linien[sel]) { const l = linien[sel]; c.fillStyle = M.hd('#2563eb', '#60a5fa'); (l.art === 'kreis' ? [l.b] : [l.a, l.b]).forEach(q => { c.fillRect(X(q[0]) - 1.2 * B.mm, Y(q[1]) - 1.2 * B.mm, 2.4 * B.mm, 2.4 * B.mm); }); }
      const zeig = akt && akt.art ? akt.b : akt && akt.schiebe != null && linien[akt.schiebe] ? linien[akt.schiebe].b : null;
      if (zeig) { c.save(); c.strokeStyle = 'rgba(219,39,119,.75)'; c.lineWidth = 1; c.setLineDash([1.5 * B.mm, 1.5 * B.mm]); const ep = endpunkte(); // Hilfslinien: gleiche Höhe / gleiche Breite wie vorhandene Punkte (Ansichten zueinander ausrichten)
        if (ep.some(q => Math.abs(q[0] - zeig[0]) < .01 && Math.abs(q[1] - zeig[1]) > .01)) { c.beginPath(); c.moveTo(X(zeig[0]), Y(10)); c.lineTo(X(zeig[0]), Y(200)); c.stroke(); }
        if (ep.some(q => Math.abs(q[1] - zeig[1]) < .01 && Math.abs(q[0] - zeig[0]) > .01)) { c.beginPath(); c.moveTo(X(10), Y(zeig[1])); c.lineTo(X(287), Y(zeig[1])); c.stroke(); } c.restore(); }
      if (akt && akt.art) { if (akt.art === 'rechteck') { const [x1, y1] = akt.a, [x2, y2] = akt.b; [[x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]].forEach(([a, b2, cc, d]) => zeichneLinie(B, { a: [a, b2], b: [cc, d], art: 'breit' }, M.hd('#2563eb', '#60a5fa'))); }
        else zeichneLinie(B, akt, M.hd('#2563eb', '#60a5fa'));
        const lg = akt.art === 'rechteck' ? `${zk(Math.abs(akt.b[0] - akt.a[0]), 0)} × ${zk(Math.abs(akt.b[1] - akt.a[1]), 0)} mm` : akt.art === 'kreis' ? `r = ${zk(Math.hypot(akt.b[0] - akt.a[0], akt.b[1] - akt.a[1]), 1)} mm` : `${zk(Math.hypot(akt.b[0] - akt.a[0], akt.b[1] - akt.a[1]), 1)} mm`;
        c.font = `700 ${3.4 * B.mm}px Segoe UI`; const tw = c.measureText(lg).width + 3 * B.mm; c.fillStyle = 'rgba(37,99,235,.92)'; L.rr(c, X(akt.b[0]) + 3 * B.mm, Y(akt.b[1]) - 9 * B.mm, tw, 5.5 * B.mm, 4); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(lg, X(akt.b[0]) + 4.5 * B.mm, Y(akt.b[1]) - 4.9 * B.mm); }
      if (geo3.an) zeichneGeodreieck(B, X, Y);
      if (pruefErg) { M.karte(c, X(105), Y(160), 78 * B.mm, 22 * B.mm, { aktiv: true }); c.textAlign = 'left'; c.fillStyle = M.farbe('text'); c.font = `700 ${4 * B.mm}px Segoe UI`; c.fillText(`${Math.round(pruefErg.ok / pruefErg.ges * 100)} % der Kanten richtig`, X(109.5), Y(168)); c.font = `${3.2 * B.mm}px Segoe UI`; c.fillText(`${pruefErg.falschArt} Stücke falsche Linienart · ${pruefErg.extra} Linien zu viel`, X(109.5), Y(176)); }
    });
    const wz = v.wahl([['waehlen', '↖ Auswählen / verschieben'], ['rechteck', '▭ Rechteck (Umriss)'], ['breit', '▬ Volllinie breit (sichtbare Kante)'], ['strich', '╍ Strichlinie (verdeckte Kante)'], ['mitte', '─ · ─ Strich-Punkt (Mittellinie)'], ['schmal', '─ schmal (Hilfslinie)'], ['mass', '↔ Maßlinie mit Maßzahl'], ['kreis', '◯ Kreis'], ['loeschen', '🧽 Linie löschen']], werkzeug, w => { if (werkzeug === 'waehlen' && sel != null && linien[sel] && STIL[w] && w !== 'kreis' && linien[sel].art !== 'kreis') { verlauf.push(linien.map(q => ({ ...q }))); linien[sel].art = w; L.toast('Linienart der ausgewählten Linie geändert'); } werkzeug = w; if (w !== 'waehlen') sel = null; });
    v.regler.append(v.titel('Werkstück'), v.wahl(Object.entries(MODELLE).map(([k, m]) => [k, m.name]), modell, w => { modell = w; pruefErg = null; }), v.titel('Linienart'), wz,
      v.wahl([[5, 'Raster 5 mm'], [1, '1 mm']], rasterMM, w => { rasterMM = w; }),
      v.titel('Hilfsmittel'), h('div', { class: 'reihe' }, v.knopf('📐 Geodreieck ein/aus', () => { geo3.an = !geo3.an; }), v.knopf('⟋ 45°-Linie ein/aus', () => { linie45 = !linie45; }), v.knopf('🧲 Fang ein/aus', () => { fangAn = !fangAn; L.toast(fangAn ? 'Objektfang an: Linien rasten an Endpunkten ein' : 'Objektfang aus'); })),
      v.text('Geodreieck: innen anfassen = verschieben, Griff an der Spitze = drehen (Winkel wird angezeigt), an der langen Kante entlang ziehen = Linie zeichnen, rotes × = ausblenden. 45°-Linie: Tiefenmaße von der Draufsicht zur Seitenansicht übertragen – waagerecht bis zur 45°-Linie, dort senkrecht nach oben.'),
      h('div', { class: 'reihe' }, v.knopf('↶ Zurück', () => { if (verlauf.length) linien = verlauf.pop(); }), v.knopf('✖ Auswahl löschen', () => { if (sel != null) { verlauf.push(linien.slice()); linien.splice(sel, 1); sel = null; } }), v.knopf('🗑 Blatt leeren', () => { verlauf.push(linien.slice()); linien = []; pruefErg = null; sel = null; })),
      h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', () => pruefen(), 'prim'), v.knopf('👁 Lösung ein/aus', () => { loesung = !loesung; })),
      v.text('Wie in Zeichenprogrammen: Linien rasten am Raster und an vorhandenen Endpunkten ein (Objektfang). Pinke Hilfslinien zeigen, wenn ein Punkt auf gleicher Höhe oder Breite wie ein vorhandener liegt – so passen die Ansichten zueinander. Beim Zeichnen wird die Länge angezeigt. ↖ Auswählen: Linie antippen und verschieben, Endpunkt ziehen = Länge ändern, danach Linienart wählen = Linienart ändern.'));
    v.schritte([{ text: 'Betrachte das <b>Raumbild</b> und drehe es. Der rote Pfeil V zeigt die Blickrichtung der Vorderansicht.' }, { text: 'Zeichne die <b>Vorderansicht</b> mit breiten Volllinien (sichtbare Kanten).', pruef: () => linien.filter(l => l.art === 'breit').length >= 4 },
      { text: 'Zeichne <b>Draufsicht</b> und <b>Seitenansicht von links</b>. Verdeckte Kanten als Strichlinie!', pruef: () => linien.length >= 12 }, { text: 'Bemaße das Werkstück (Länge, Breite, Höhe) mit Maßlinien.', pruef: () => linien.filter(l => l.art === 'mass').length >= 3 },
      { text: 'Lass die Zeichnung <b>prüfen</b>. Vergleiche mit der Lösung.', pruef: () => !!pruefErg }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Linienart', 'Breite', 'Verwendung'], [['Volllinie breit', '0,5 mm', 'sichtbare Kanten und Umrisse'], ['Strichlinie schmal', '0,25 mm', 'verdeckte Kanten'], ['Strich-Punkt-Linie schmal', '0,25 mm', 'Mittellinien, Symmetrieachsen'], ['Volllinie schmal', '0,25 mm', 'Maß- und Maßhilfslinien']]),
      v.merke('Dreitafelprojektion (Methode 1):', 'Die Draufsicht liegt unter der Vorderansicht, die Seitenansicht von links liegt rechts neben der Vorderansicht. Gleiche Maße liegen in den Ansichten auf einer Linie (Höhe von Vorder- und Seitenansicht, Breite von Vorder- und Draufsicht).'),
      pruefErg ? v.text(`Prüfung: ${pruefErg.ok} von ${pruefErg.ges} Kantenstücken richtig, ${pruefErg.falschArt} mit falscher Linienart, ${pruefErg.extra} Linien zu viel.`) : '']);
    v.intern = { ansicht, loesung: loesungLinien, setze: l => { linien = l; }, pruefen: () => { pruefen(); return pruefErg; } };
  }
});
})();
