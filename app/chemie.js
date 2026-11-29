// Digitales Labor – Chemie: Teilchenmodell & Diffusion, Titration, Reaktionsgeschwindigkeit
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;
// Stativklemme: zwei Backen mit Korkeinlage greifen das Gerät, dahinter der Klemmenbügel, rechts die Flügelschraube.
// senkrechtes Gerät (Bürette, Thermometer): Mitte xo, Breite w, Höhe y. quer = true: waagerechtes Gerät (Kolbenprober), Backen oben und unten.
const klemmeBacken = (c, xo, y, w, quer) => { const met = (x, yy, bw, bh) => { const g = quer ? c.createLinearGradient(0, yy, 0, yy + bh) : c.createLinearGradient(x, 0, x + bw, 0); g.addColorStop(0, '#6b7685'); g.addColorStop(.45, '#d5dce4'); g.addColorStop(1, '#5c6673'); c.fillStyle = g; L.rr(c, x, yy, bw, bh, 2); c.fill(); };
  c.save(); if (!quer) { c.globalAlpha = .55; met(xo - w / 2 - 9, y - 4, w + 18, 8); c.globalAlpha = 1; met(xo - w / 2 - 10, y - 12, 6, 24); met(xo + w / 2 + 4, y - 12, 6, 24); c.fillStyle = '#b07a48'; c.fillRect(xo - w / 2 - 4, y - 10, 4, 20); c.fillRect(xo + w / 2, y - 10, 4, 20);
    c.fillStyle = '#9ca3af'; c.fillRect(xo + w / 2 + 10, y - 2, 8, 4); c.fillStyle = '#6b7280'; c.beginPath(); c.ellipse(xo + w / 2 + 20, y, 3, 8, 0, 0, 7); c.fill(); }
  else { c.globalAlpha = .55; met(xo - 4, y - w / 2 - 9, 8, w + 18); c.globalAlpha = 1; met(xo - 12, y - w / 2 - 10, 24, 6); met(xo - 12, y + w / 2 + 4, 24, 6); c.fillStyle = '#b07a48'; c.fillRect(xo - 10, y - w / 2 - 4, 20, 4); c.fillRect(xo - 10, y + w / 2, 20, 4);
    c.fillStyle = '#9ca3af'; c.fillRect(xo - 2, y + w / 2 + 10, 4, 8); c.fillStyle = '#6b7280'; c.beginPath(); c.ellipse(xo, y + w / 2 + 20, 8, 3, 0, 0, 7); c.fill(); }
  c.restore(); };

// =====================================================================
// Teilchenmodell: Aggregatzustände (Becherglas auf Heiz-/Kühlplatte + Lupe) und Diffusion (Kaliumpermanganat in Wasser).
// Energie-Modell in „Kelvin-Äquivalenten“: Schmelz- bzw. Verdampfungswärme geteilt durch die spezifische Wärmekapazität
// (Wasser: 334 J/g : 4,19 J/(g·K) ≈ 80 K; 2257 J/g : 4,19 J/(g·K) ≈ 539 K). So entstehen Haltepunkte im richtigen Verhältnis.
// Mittlere Teilchengeschwindigkeit ∝ √T (T in Kelvin). Diffusion: D ∝ T/η (Stokes-Einstein), η(Wasser) nach Vogel.
// =====================================================================
const STOFF = {
  wasser: { name: 'Wasser', smp: 0, sdp: 100, min: -40, max: 140, lm: 80, lv: 539, fest: [228, 243, 255, .82], fl: [150, 200, 240, .32], farbe: '#3b82f6', dichteFest: .917 },
  ethanol: { name: 'Ethanol (Alkohol)', smp: -114, sdp: 78, min: -140, max: 110, lm: 44, lv: 345, fest: [246, 246, 252, .88], fl: [232, 232, 250, .3], farbe: '#a855f7', dichteFest: 1.1 },
  sauerstoff: { name: 'Sauerstoff', smp: -218, sdp: -183, min: -235, max: -150, lm: 8, lv: 125, fest: [168, 200, 255, .86], fl: [125, 172, 255, .55], farbe: '#ef4444', dichteFest: 1.1 },
  eisen: { name: 'Eisen', smp: 1538, sdp: 2862, min: 1000, max: 3100, lm: 300, lv: 7400, farbe: '#64748b', dichteFest: 1.1 }
};
const grenzen = S => { const E0 = S.smp - S.min, E1 = E0 + S.lm, E2 = E1 + S.sdp - S.smp, E3 = E2 + S.lv; return { E0, E1, E2, E3, Emax: E3 + S.max - S.sdp }; };
const ausE = (S, E) => { const g = grenzen(S); if (E < g.E0) return { T: S.min + E, fl: 0, gs: 0 }; if (E < g.E1) return { T: S.smp, fl: (E - g.E0) / S.lm, gs: 0 };
  if (E < g.E2) return { T: S.smp + E - g.E1, fl: 1, gs: 0 }; if (E < g.E3) return { T: S.sdp, fl: 1, gs: (E - g.E2) / S.lv }; return { T: S.sdp + E - g.E3, fl: 1, gs: 1 }; };
const zuE = (S, T) => { const g = grenzen(S); T = L.clamp(T, S.min, S.max); return T <= S.smp ? T - S.min : T < S.sdp ? g.E1 + T - S.smp : T === S.sdp ? g.E2 : g.E3 + T - S.sdp; };
const zustandVon = z => z.fl <= 0 ? 'fest' : z.fl < 1 ? 'schmelzen' : z.gs <= 0 ? 'flüssig' : z.gs < 1 ? 'sieden' : 'gasförmig';
// Glühfarbe heißer Metalle (vereinfacht nach der Farbtemperatur)
const GLUEH = [[450, [70, 70, 75]], [600, [110, 30, 20]], [800, [175, 35, 15]], [1000, [225, 75, 15]], [1200, [250, 130, 30]], [1500, [255, 190, 70]], [1900, [255, 228, 150]], [2800, [255, 248, 225]]];
const gluehen = T => { const i = GLUEH.findIndex(([t]) => t >= T); if (i < 0) return GLUEH.at(-1)[1]; if (i === 0) return GLUEH[0][1]; const [t0, a] = GLUEH[i - 1], [t1, b] = GLUEH[i], f = (T - t0) / (t1 - t0); return a.map((x, k) => Math.round(x + (b[k] - x) * f)); };
const viskositaet = T => 0.02939 * Math.exp(507.88 / (T + 273.15 - 149.3)); // mPa·s, Wasser
const STUFE = { '-3': 'stark kühlen', '-2': 'kühlen', '-1': 'leicht kühlen', '0': 'aus', '1': 'leicht heizen', '2': 'heizen', '3': 'stark heizen' };
L.versuch({ id: 'teilchen', fach: 'chemie', bereich: 'Teilchenmodell', icon: '🫧', titel: 'Teilchenmodell & Diffusion', jg: '5–8',
  kurz: 'Eis schmelzen, Wasser sieden lassen – mit der Lupe ins Teilchenmodell schauen. Temperaturkurve mit Haltepunkten. Diffusion von Kaliumpermanganat.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let modus = 'zustand', stoffK = 'wasser', E = 0, P = 0, letzteQ = 0, gesehen = new Set(), kurve = [], kurveUhr = 0, uhr = 0;
    let diffT = 20, laeufe = [], aktLauf = null;
    const S = () => STOFF[stoffK], zNow = () => ausE(S(), E);
    E = zuE(S(), -20);
    const N = 64; let tl = [], RAD = 9, risse = [], frost = [], blasen = [], dampf = [], knopfPos = null;
    // Diffusion: Konzentrationsgitter (unten = Boden des Becherglases)
    const GX = 48, GY = 34, konz = new Float32Array(GX * GY), tmp = new Float32Array(GX * GY);
    const off = document.createElement('canvas'); off.width = GX; off.height = GY; const oc = off.getContext('2d'), bild = oc.createImageData(GX, GY);
    const kris = { zust: 'schale', x: 0, y: 0, m: 1 };
    const geo = () => { const ty = Math.round(C.h * .84), R = Math.min(C.h * .28, C.w * .17), s = R * 1.38, xL = C.w * .74, yL = C.h * .42;
      if (modus === 'zustand') { const b = L.clamp(C.w * .19, 120, 240), hh = b * 1.1, platteH = 44, boden = ty - platteH - 2; return { ty, b, hh, x: C.w * .3, boden, platteH, oben: boden - hh, R, xL, yL, s, bx: xL - s / 2, by: yL - s / 2 }; }
      const b = L.clamp(C.w * .22, 150, 250), hh = b * 1.05, boden = ty - 2; return { ty, b, hh, x: C.w * .3, boden, oben: boden - hh, fl: boden - hh * .74, R, xL, yL, s, bx: xL - s / 2, by: yL - s / 2 }; };
    const neu = () => { const G = geo(), n = modus === 'diffusion' ? 110 : N; RAD = G.s / (modus === 'diffusion' ? 30 : 26); tl = [];
      for (let i = 0; i < n; i++) tl.push({ x: G.bx + RAD + Math.random() * (G.s - 2 * RAD), y: G.by + RAD + Math.random() * (G.s - 2 * RAD), vx: Math.random() - .5, vy: Math.random() - .5, f: 0, gx: 0, gy: 0, ph: Math.random() * 6.3, art: 'f' });
      const sp = Math.ceil(Math.sqrt(N * 1.6)), dx = RAD * 2.15;
      if (modus === 'zustand') { const z0 = zNow(), nF = z0.fl <= 0 ? N : Math.round(N * (1 - z0.fl)), nG = z0.gs >= 1 ? N : Math.round((N - nF) * z0.gs), v0 = 110 * G.s / 460;
        tl.forEach((p, i) => { const r = Math.floor(i / sp), k = i % sp; p.gx = G.bx + G.s / 2 - (sp - 1) * dx / 2 + k * dx + (r % 2) * dx / 2; p.gy = G.by + G.s - RAD - 2 - r * dx * .87; p.x = p.gx; p.y = p.gy;
          if (i >= nF) { const w = Math.random() * 6.3; p.vx = Math.cos(w) * v0; p.vy = Math.sin(w) * v0; if (i >= N - nG) p.y = G.by + RAD + Math.random() * (G.s - 2 * RAD); p.x = G.bx + RAD + Math.random() * (G.s - 2 * RAD); p.art = i >= N - nG ? 'd' : 'f'; } }); } // nach Größenänderung: Flüssigkeit und Gas nicht im Gitter starten
      if (modus === 'diffusion' && kris.zust === 'liegt') tl.slice(0, 14).forEach(p => { p.f = 1; }); // nach Größenänderung
      risse = Array.from({ length: 7 }, () => [Math.random(), Math.random() * .8 + .1, Math.random() * 3, .15 + Math.random() * .3]);
      frost = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .6 + Math.random() * 1.6]);
      blasen = []; dampf = []; };
    const frischesWasser = () => { konz.fill(0); kris.zust = 'schale'; kris.m = 1; aktLauf = null; tl.forEach(p => { p.f = 0; }); };
    C.onResize = neu; neu();
    const setT = T => { E = zuE(S(), T); kurve = []; uhr = 0; };

    // ---------- Physik ----------
    const heizen = dt => { const St = S(), g = grenzen(St), k = (St.max - St.min) / 20; const q = (P * k + .012 * (20 - zNow().T)) * dt; letzteQ = q; E = L.clamp(E + q, 0, g.Emax); };
    const stossAlle = () => { for (let i = 0; i < tl.length; i++) for (let j = i + 1; j < tl.length; j++) { const a = tl[i], b = tl[j]; if ((a.art === 'g' && b.art === 'g') || a.weg || b.weg) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 <= 0 || d2 >= 4 * RAD * RAD) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ue = 2 * RAD - d;
      if (a.art === 'g') { b.x += nx * ue; b.y += ny * ue; const rv = b.vx * nx + b.vy * ny; if (rv < 0) { b.vx -= 2 * rv * nx; b.vy -= 2 * rv * ny; } continue; }
      if (b.art === 'g') { a.x -= nx * ue; a.y -= ny * ue; const rv = a.vx * nx + a.vy * ny; if (rv > 0) { a.vx -= 2 * rv * nx; a.vy -= 2 * rv * ny; } continue; }
      a.x -= nx * ue / 2; a.y -= ny * ue / 2; b.x += nx * ue / 2; b.y += ny * ue / 2;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { a.vx += rv * nx; a.vy += rv * ny; b.vx -= rv * nx; b.vy -= rv * ny; } } };
    const thermostat = (liste, ziel) => { if (!liste.length) return; const rms = Math.sqrt(liste.reduce((s, p) => s + p.vx * p.vx + p.vy * p.vy, 0) / liste.length) || 1; const f = L.clamp(ziel / rms, .7, 1.4); liste.forEach(p => { p.vx *= f; p.vy *= f; }); };
    const teilchenZustand = (dt, z) => { const G = geo(), St = S(), sk = G.s / 460;
      const nFest = z.fl <= 0 ? N : Math.round(N * (1 - z.fl)), nGas = z.gs >= 1 ? N : Math.round((N - nFest) * z.gs);
      const tempo = 110 * Math.sqrt((z.T + 273.15) / 300) * sk, amp = RAD * (.1 + .32 * L.clamp((z.T + 273.15) / (St.smp + 273.15), 0, 1));
      const unten = G.by + G.s, oben = unten - ((N - nGas) * Math.PI * RAD * RAD * 1.9) / G.s;
      tl.forEach((p, i) => { const neuArt = i < nFest ? 'g' : i >= N - nGas ? 'd' : 'f'; if (p.art === 'g' && neuArt !== 'g') { const w = Math.random() * 6.3; p.vx = Math.cos(w) * tempo; p.vy = Math.sin(w) * tempo; } p.art = neuArt; p.weg = neuArt === 'd' && i % 3 !== 0; }); // Gas: Die Teilchen verteilen sich im ganzen Raum – in der Lupe ist nur noch etwa jedes dritte zu sehen
      tl.forEach(p => { if (p.art !== 'g') return; p.ph += dt * 14; const tx = p.gx + Math.sin(p.ph * 1.3) * amp, ty = p.gy + Math.cos(p.ph * 1.7) * amp, f = Math.min(1, dt * 7); p.x += (tx - p.x) * f; p.y += (ty - p.y) * f; });
      for (let k = 0; k < 3; k++) { const d = dt / 3; tl.forEach(p => { if (p.art === 'g') return; if (p.art === 'f') p.vy += 160 * sk * d; p.x += p.vx * d; p.y += p.vy * d;
        const ob = p.art === 'f' ? oben : G.by;
        if (p.x < G.bx + RAD) { p.x = G.bx + RAD; p.vx = Math.abs(p.vx); } if (p.x > G.bx + G.s - RAD) { p.x = G.bx + G.s - RAD; p.vx = -Math.abs(p.vx); }
        if (p.y < ob + RAD) { p.y = ob + RAD; p.vy = Math.abs(p.vy); } if (p.y > unten - RAD) { p.y = unten - RAD; p.vy = -Math.abs(p.vy); } }); stossAlle(); }
      thermostat(tl.filter(p => p.art === 'f'), tempo * .55); thermostat(tl.filter(p => p.art === 'd'), tempo * 1.2); };
    const teilchenDiff = dt => { const G = geo(), tempo = 55 * Math.sqrt((diffT + 273.15) / 300) * G.s / 460;
      for (let k = 0; k < 3; k++) { const d = dt / 3; tl.forEach(p => { p.x += p.vx * d; p.y += p.vy * d;
        if (p.x < G.bx + RAD) { p.x = G.bx + RAD; p.vx = Math.abs(p.vx); } if (p.x > G.bx + G.s - RAD) { p.x = G.bx + G.s - RAD; p.vx = -Math.abs(p.vx); }
        if (p.y < G.by + RAD) { p.y = G.by + RAD; p.vy = Math.abs(p.vy); } if (p.y > G.by + G.s - RAD) { p.y = G.by + G.s - RAD; p.vy = -Math.abs(p.vy); } }); stossAlle(); }
      thermostat(tl, tempo); };
    // Diffusion im Gitter: Teilchen wandern von hoher zu niedriger Konzentration (Zeitraffer)
    const dGitter = () => 4 * ((diffT + 273.15) / 293.15) / (viskositaet(diffT) / viskositaet(20)); // Zellen²/s
    const diffundiere = dt => { const D = dGitter(), n = 4, a = D * dt / n;
      for (let s = 0; s < n; s++) { for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const i = y * GX + x, m = konz[i];
          tmp[i] = m + a * ((x > 0 ? konz[i - 1] : m) + (x < GX - 1 ? konz[i + 1] : m) + (y > 0 ? konz[i - GX] : m) + (y < GY - 1 ? konz[i + GX] : m) - 4 * m); }
        konz.set(tmp); } };
    const gefaerbt = () => { let n = 0; const grenze = .4 / (GX * GY); for (let i = 0; i < konz.length; i++) if (konz[i] > grenze) n++; return n / konz.length * 100; };
    const zelleBei = (G, x, y) => { const gx = L.clamp(Math.floor((x - (G.x - G.b / 2)) / G.b * GX), 0, GX - 1), gy = L.clamp(Math.floor((y - G.fl) / (G.boden - G.fl) * GY), 0, GY - 1); return gy * GX + gx; };

    // ---------- Zeichnen: Geräte ----------
    const kugel = (x, y, r, farbe) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, farbe); g.addColorStop(1, farbe); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; c.stroke(); };
    /* Bedienteil eines Laborgeräts: lackiertes Gehäuse mit Kantenlicht, dunkle Bedienfolie, LED-Anzeige, Status-Leuchte, gerändelter Drehknopf */
    const steuerung = (x0, y0, w, hh, titel) => { const g = c.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, '#f6f7f9'); g.addColorStop(.1, '#e2e5ea'); g.addColorStop(.75, '#bcc2cb'); g.addColorStop(1, '#8c939e'); c.fillStyle = g; L.rr(c, x0, y0, w, hh, 7); c.fill(); c.strokeStyle = 'rgba(20,26,36,.45)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x0 + 7, y0 + 1, w - 14, 1.2); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0 + 5, y0 + hh - 2, w - 10, 1.5);
      const fx = x0 + 7, fy = y0 + 4, fw = w - 14, fh = hh - 9, fg = c.createLinearGradient(0, fy, 0, fy + fh); fg.addColorStop(0, '#323a46'); fg.addColorStop(1, '#1a1f27'); c.fillStyle = fg; L.rr(c, fx, fy, fw, fh, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(fx + 3, fy + 1, fw - 6, 1);
      const dw = Math.min(70, fw * .36), dy = fy + fh / 2; c.fillStyle = '#05070a'; L.rr(c, fx + 6, dy - 9, dw, 18, 3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = .8; c.stroke();
      const farbeA = P > 0 ? '#ff9a4a' : P < 0 ? '#7dd3fc' : '#566070'; c.fillStyle = farbeA; c.font = '700 11px Consolas, monospace'; c.textAlign = 'center'; c.fillText(P > 0 ? 'HEIZEN ' + P : P < 0 ? 'KÜHLEN ' + -P : 'AUS', fx + 6 + dw / 2, dy + 4);
      if (P) M.leuchten(c, fx + 6 + dw / 2, dy, dw * .6, P > 0 ? [255, 140, 60] : [120, 200, 255], .12);
      const lx = fx + dw + 16; c.fillStyle = P ? (P > 0 ? '#fb923c' : '#38bdf8') : '#3a414c'; c.beginPath(); c.arc(lx, dy, 3.2, 0, 7); c.fill(); if (P) M.leuchten(c, lx, dy, 10, P > 0 ? [251, 146, 60] : [56, 189, 248], .7);
      c.fillStyle = 'rgba(226,232,240,.78)'; c.font = '600 10px Segoe UI'; c.textAlign = 'left'; if (fw - dw - 70 > c.measureText(titel).width) c.fillText(titel, lx + 9, dy + 3.5); else { c.fillStyle = L.farbe('muted'); c.textAlign = 'center'; c.fillText(titel, x0 + w / 2, y0 + hh + 13); }
      const kx = x0 + w - 26, ky = dy, kr = Math.min(13, fh / 2 + 1); knopfPos = { x: kx, y: ky };
      M.schatten(c, kx + 1, ky + kr * .8, kr * 2.4, 3, .35); const kg = c.createLinearGradient(kx - kr, ky - kr, kx + kr, ky + kr); kg.addColorStop(0, '#6b7380'); kg.addColorStop(.45, '#2a3039'); kg.addColorStop(1, '#0d1015'); c.fillStyle = kg; c.beginPath(); c.arc(kx, ky, kr, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .8; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.beginPath(); c.moveTo(kx + Math.cos(a) * (kr - 2.4), ky + Math.sin(a) * (kr - 2.4)); c.lineTo(kx + Math.cos(a) * kr, ky + Math.sin(a) * kr); c.stroke(); } /* Rändel */
      const dg = c.createRadialGradient(kx - kr * .3, ky - kr * .35, 1, kx, ky, kr * .75); dg.addColorStop(0, '#5b6472'); dg.addColorStop(1, '#1b2028'); c.fillStyle = dg; c.beginPath(); c.arc(kx, ky, kr * .72, 0, 7); c.fill();
      const a = -Math.PI / 2 + P * .8; c.strokeStyle = '#f8fafc'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx + Math.cos(a) * kr * .2, ky + Math.sin(a) * kr * .2); c.lineTo(kx + Math.cos(a) * kr * .66, ky + Math.sin(a) * kr * .66); c.stroke(); c.lineCap = 'butt';
      c.fillStyle = 'rgba(226,232,240,.6)'; for (let s = -3; s <= 3; s++) { const b = -Math.PI / 2 + s * .8; c.beginPath(); c.arc(kx + Math.cos(b) * (kr + 3.5), ky + Math.sin(b) * (kr + 3.5), s ? .9 : 1.3, 0, 7); c.fill(); } };
    /* Heiz- und Kühlplatte (Peltier-Element): Gehäuse, darauf die Aluminium-Stellfläche von schräg oben; heiß = rötlicher Schimmer, kalt = Reif */
    const platte = (G, ty) => { const w = G.b * 1.5, x0 = G.x - w / 2, y0 = ty - G.platteH; M.schatten(c, G.x, ty + 2, w * 1.05, 6, .3);
      for (const fx of [x0 + 14, x0 + w - 30]) { c.fillStyle = '#15191f'; L.rr(c, fx, ty - 3, 16, 4, 1.5); c.fill(); } /* Gummifüße */
      steuerung(x0, y0 + 9, w, G.platteH - 11, 'Heiz- und Kühlplatte');
      const px0 = x0 + 10, pw = w - 20, oben = y0 - 3; const tg = c.createLinearGradient(px0, 0, px0 + pw, 0); tg.addColorStop(0, '#8d96a2'); tg.addColorStop(.3, '#dfe4ea'); tg.addColorStop(.55, '#b5bdc7'); tg.addColorStop(1, '#7c8591'); c.fillStyle = tg; c.beginPath(); c.moveTo(px0 + 6, oben); c.lineTo(px0 + pw - 6, oben); c.lineTo(px0 + pw, oben + 5); c.lineTo(px0, oben + 5); c.closePath(); c.fill();
      const vg = c.createLinearGradient(0, oben + 5, 0, y0 + 11); vg.addColorStop(0, '#9aa3ae'); vg.addColorStop(1, '#5d6672'); c.fillStyle = vg; c.fillRect(px0, oben + 5, pw, y0 + 11 - oben - 5); c.strokeStyle = 'rgba(20,26,36,.5)'; c.lineWidth = .8; c.strokeRect(px0, oben + 5, pw, y0 + 11 - oben - 5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(px0 + 2, oben + 5, pw - 4, 1);
      if (P > 0) { c.fillStyle = `rgba(255,${120 - P * 22},40,${.12 + P * .1})`; c.fillRect(px0, oben, pw, y0 + 11 - oben); M.leuchten(c, G.x, oben + 4, w * .5, [255, 100, 30], .08 * P); }
      if (P < 0) { c.fillStyle = `rgba(200,230,255,${.15 - P * .15})`; c.fillRect(px0, oben, pw, y0 + 11 - oben); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < -P * 14; i++) c.fillRect(px0 + ((i * 47) % pw), oben + 6 + (i * 3) % 7, 2, 1.2); } };
    /* Einstich-Digitalthermometer: Edelstahlfühler mit Spitze, Griffgehäuse mit LCD in der Stativklemme */
    const thermometer = (G, ty, T, unten, text) => { const sx = G.x - G.b * .98, ky = G.oben - 64, px = G.x - G.b * .27;
      M.stativ(c, sx, ty, G.oben - ty < 0 ? ty - G.oben + 100 : 200, ky + 24, px - 12);
      if (text === 'Thermoelement') { const kg = c.createLinearGradient(px - 2.5, 0, px + 2.5, 0); kg.addColorStop(0, '#a8a29e'); kg.addColorStop(.4, '#f5f2ec'); kg.addColorStop(1, '#8f8983'); c.fillStyle = kg; } else c.fillStyle = M.metall(c, px - 2.5, 0, 5, 0, false, 'chrom'); /* Thermoelement für Metallschmelzen: Keramik-Schutzrohr */
      c.fillRect(px - 2.5, ky + 6, 5, unten - ky - 10); c.strokeStyle = 'rgba(30,38,48,.45)'; c.lineWidth = .7; c.strokeRect(px - 2.5, ky + 6, 5, unten - ky - 10);
      c.beginPath(); c.moveTo(px - 2.5, unten - 4); c.lineTo(px, unten + 4); c.lineTo(px + 2.5, unten - 4); c.closePath(); c.fill(); c.stroke(); klemmeBacken(c, px, ky + 24, 5);
      const gx = px - 42, gy = ky - 34, gw = 84, gh = 42, hg = c.createLinearGradient(gx, 0, gx + gw, 0); hg.addColorStop(0, '#1a1f27'); hg.addColorStop(.25, '#4a5361'); hg.addColorStop(.6, '#2b323d'); hg.addColorStop(1, '#12161c'); c.fillStyle = hg; L.rr(c, gx, gy, gw, gh, 9); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(gx + 8, gy + 1.2, gw - 16, 1.2); c.fillStyle = '#20262f'; c.beginPath(); c.moveTo(px - 9, gy + gh); c.lineTo(px + 9, gy + gh); c.lineTo(px + 5, gy + gh + 6); c.lineTo(px - 5, gy + gh + 6); c.closePath(); c.fill(); /* Übergang zum Fühler */
      const lg = c.createLinearGradient(0, gy + 6, 0, gy + 28); lg.addColorStop(0, '#9cc9a6'); lg.addColorStop(.2, '#cdeed2'); lg.addColorStop(1, '#b6dfbd'); c.fillStyle = '#07090c'; L.rr(c, gx + 5, gy + 4, gw - 10, 26, 4); c.fill(); c.fillStyle = lg; L.rr(c, gx + 7, gy + 6, gw - 14, 22, 3); c.fill();
      const tw = L.z(T, 1).replace('.', '') + ' °C'; c.font = `700 ${tw.length > 8 ? 11 : 13}px Consolas, monospace`; c.textAlign = 'center'; c.fillStyle = 'rgba(15,42,22,.1)'; c.fillText(tw.length > 8 ? '8888,8 °C' : '888,8 °C', px, gy + 22); c.fillStyle = '#0f2a16'; c.fillText(tw, px, gy + 22);
      for (const [bx2, f] of [[px - 12, '#e5e7eb'], [px + 12, '#f59e0b']]) { c.fillStyle = f; L.rr(c, bx2 - 6, gy + 32.5, 12, 5, 2.5); c.fill(); }
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.fillText(text, px, gy - 6); };
    const eisBlock = (x, unten, w, hI, St, rund, T) => { c.save(); L.rr(c, x - w / 2, unten - hI, w, hI, rund);
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, M.rgba(St.fest, St.fest[3] * .8)); g.addColorStop(.25, M.rgba(St.fest, St.fest[3])); g.addColorStop(.7, M.rgba(St.fest, St.fest[3] * .7)); g.addColorStop(1, M.rgba(St.fest, St.fest[3] * .95));
      c.fillStyle = g; c.fill(); c.strokeStyle = L.dunkel() ? 'rgba(255,255,255,.9)' : 'rgba(110,160,205,.6)'; c.lineWidth = 1.5; c.stroke(); c.clip();
      { const rg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); rg.addColorStop(0, 'rgba(80,135,190,.22)'); rg.addColorStop(.12, 'rgba(80,135,190,0)'); rg.addColorStop(.88, 'rgba(80,135,190,0)'); rg.addColorStop(1, 'rgba(80,135,190,.26)'); c.fillStyle = rg; c.fillRect(x - w / 2, unten - hI, w, hI); } /* Kanten des Eisblocks: bläulicher Schimmer durch Lichtbrechung */
      /* feine Sprünge (hell mit dunkler Gegenkante), eingeschlossene Luftbläschen, milchiger Kern – so sieht gefrorenes Leitungswasser aus */
      const kern = c.createRadialGradient(x, unten - hI * .45, 2, x, unten - hI * .45, Math.max(w, hI) * .45); kern.addColorStop(0, 'rgba(255,255,255,.35)'); kern.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = kern; c.fillRect(x - w / 2, unten - hI, w, hI);
      c.lineWidth = .9; for (const [a, b, wi, l] of risse) { const x0 = x - w / 2 + a * w, y0 = unten - hI + b * hI, l2 = l * .45, x1 = x0 + Math.cos(wi) * l2 * w, y1 = y0 + Math.sin(wi) * l2 * hI, x2 = x1 + Math.cos(wi + .7) * l2 * w * .6, y2 = y1 + Math.sin(wi + .7) * l2 * hI * .6;
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(70,110,150,.18)'; c.beginPath(); c.moveTo(x0 + 1, y0 + 1); c.lineTo(x1 + 1, y1 + 1); c.lineTo(x2 + 1, y2 + 1); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.6)'; for (const [a, b, r] of frost) if (b > .3 && b < .62) { c.beginPath(); c.arc(x - w / 2 + 6 + a * (w - 12), unten - hI * (.15 + (b - .3) * 2.2), r * .55, 0, 7); c.fill(); }
      const gs = c.createLinearGradient(x - w / 2, 0, x - w / 2 + w * .22, 0); gs.addColorStop(0, 'rgba(255,255,255,0)'); gs.addColorStop(.5, 'rgba(255,255,255,.4)'); gs.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gs; c.fillRect(x - w / 2 + w * .06, unten - hI + 4, w * .22, hI - 8);
      if (T < St.smp - 4) { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, r] of frost) if (b < .3) { c.beginPath(); c.arc(x - w / 2 + a * w, unten - hI + b * 14, r, 0, 7); c.fill(); } }
      c.restore(); };

    // ---------- Aggregatzustände ----------
    const zeichneZustand = (dt, z) => {
      const G = geo(), St = S(), ty = M.labor(c, C.w, C.h, .84, { raum: true }), zs = zustandVon(z), eisen = stoffK === 'eisen', heiss = letzteQ > 0;
      gesehen.add(stoffK + ':' + zs);
      let spot, fuellOben;
      if (!eisen) {
        thermometer(G, ty, z.T, G.boden - 12, 'Digitalthermometer');
        platte(G, ty);
        const H0 = G.hh * .45, wH = H0 * z.fl * (1 - z.gs);
        const vI = 1 - z.fl, sk = Math.cbrt(Math.max(vI, 0)), wI = (G.b - 8) * sk, hI = H0 * 1.09 * sk;
        let level = wH, eisUnten = G.boden;
        if (vI > 0) { const frac = (wI / G.b) ** 2, lvlG = wH / Math.max(.05, 1 - frac);
          if (St.dichteFest > 1 || lvlG < St.dichteFest * hI) level = lvlG; else { level = wH + St.dichteFest * hI * frac; eisUnten = G.boden - (level - St.dichteFest * hI); } }
        fuellOben = G.boden - level;
        // Blasen: kurz vor dem Sieden kleine, zerfallende Blasen; beim Sieden große Dampfblasen
        if (vI <= 0 && wH > 3) {
          const nahe = z.gs === 0 && z.T > St.sdp - 15 && heiss ? (z.T - St.sdp + 15) / 15 : 0, kocht = z.gs > 0 && z.gs < 1 && heiss ? .4 + P / 5 : 0;
          if (Math.random() < nahe * 14 * dt) blasen.push({ x: G.x + (Math.random() - .5) * (G.b - 20), y: G.boden - 3, r: 1.2 + Math.random() * 1.5, v: 25, leb: .25 + Math.random() * .5, wachs: -1.2 });
          for (let n = 0; n < kocht * 40 * dt * 3; n++) if (Math.random() < .33) blasen.push({ x: G.x + (Math.random() - .5) * (G.b - 20), y: G.boden - 3, r: 2 + Math.random() * 3, v: 70 + Math.random() * 70, leb: 9, wachs: 3 });
        } else blasen.length = 0;
        blasen.forEach(b => { b.y -= b.v * dt; b.leb -= dt; b.r = Math.max(.3, b.r + b.wachs * dt); b.x += Math.sin(b.y / 9) * .4; }); blasen = blasen.filter(b => b.leb > 0 && b.y > fuellOben + 2);
        const kocht = zs === 'sieden' && heiss, welle = kocht ? 2.2 + P * .5 : P > 0 && wH > 3 ? .5 : .25;
        // Nebel (kondensierte Tröpfchen) über dem Glas; sehr kalte Stoffe: Kältenebel sinkt nach unten
        if ((kocht || (zs === 'flüssig' && z.T > St.sdp - 10 && heiss)) && Math.random() < (kocht ? 1 : .25)) dampf.push({ x: G.x + (Math.random() - .5) * G.b * .6, y: G.oben - 14, vx: (Math.random() - .5) * 14, vy: -30 - Math.random() * 30, r: 6, a: .32, leb: 2.2, kalt: false });
        if (z.T < -60 && z.gs < 1 && Math.random() < .5) { const li = Math.random() < .5; dampf.push({ x: G.x + (li ? -1 : 1) * G.b * .5, y: G.oben + 4, vx: (li ? -1 : 1) * (6 + Math.random() * 10), vy: 18 + Math.random() * 14, r: 5, a: .28, leb: 2.6, kalt: true }); }
        dampf.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.r += 9 * dt; d.leb -= dt; if (d.kalt && d.y > ty - 10) { d.vy = 0; d.vx *= 1.02; } }); dampf = dampf.filter(d => d.leb > 0);
        M.becherglas(c, G.x, G.boden, G.b, G.hh, level > 1 ? fuellOben : G.boden + 6, M.rgba(St.fl, St.fl[3]), { welle, zeit: uhr, skala: { n: 10, t: i => i * 25 + ' mL' }, innen: () => {
          if (vI > 0) { eisBlock(G.x, eisUnten, wI, hI, St, 3 + z.fl * 16, z.T); if (level > 1) { c.fillStyle = M.rgba(St.fl, .22); c.fillRect(G.x - G.b / 2, fuellOben, G.b, level); } }
          if (vI > 0 && vI < 1 && heiss) { c.fillStyle = M.rgba(St.fl, .8); for (let i = 0; i < 4; i++) { const yy = eisUnten - hI + ((uhr * 40 + i * 37) % hI); c.beginPath(); c.arc(G.x - wI / 2 + 2 + (i % 2) * (wI - 4), yy, 2, 0, 7); c.fill(); } }
          blasen.forEach(b => M.blase(c, b.x, b.y, b.r));
          if (z.gs > 0 && z.gs < 1 && level > 1) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { const xx = G.x - G.b / 2 + ((i * 53) % G.b), yy = G.oben + 12 + ((i * 29) % Math.max(4, fuellOben - G.oben - 20)); c.beginPath(); c.arc(xx, yy, 1.6, 0, 7); c.fill(); } } // Tröpfchen am Glas
        } });
        // Reif am Glas: Luftfeuchtigkeit gefriert an der kalten Außenseite
        if (z.T < -8) { const a = L.clamp((-8 - z.T) / 40, 0, 1) * .85; c.fillStyle = `rgba(255,255,255,${a})`; for (const [fx, fy, r] of frost) { const yy = G.boden - fy * G.hh * .95; if (yy < fuellOben - 6 && z.gs > 0) continue; const xx = fx < .5 ? G.x - G.b / 2 + fx * 16 - 4 : G.x + G.b / 2 - (fx - .5) * 16 + 4; c.beginPath(); c.arc(xx, yy, r, 0, 7); c.fill(); } }
        dampf.forEach(d => { const g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); g.addColorStop(0, `rgba(255,255,255,${d.a * Math.min(1, d.leb / 1.2)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); });
        if (kocht && stoffK === 'wasser') { c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'left'; c.fillText('Der Nebel über dem Glas besteht aus winzigen Wassertröpfchen – Wasserdampf selbst ist unsichtbar.', 20, 106); }
        spot = z.gs >= 1 || level < 4 && vI <= 0 ? { x: G.x + G.b * .15, y: G.oben + G.hh * .4 } : { x: G.x + G.b * .15, y: Math.min(G.boden - 14, (vI > 0 ? Math.min(fuellOben, eisUnten - hI) : fuellOben) + 16) };
      } else {
        // Eisen: Tiegel (aufgeschnitten gezeichnet) in einer Induktionsspule
        const w = G.b * .85, hT = G.b * .8, unten = ty - 22, oben = unten - hT, x = G.x, iu = unten - 8, io = oben + 4;
        const gl = gluehen(z.T), stark = L.clamp((z.T - 500) / 1600, 0, 1);
        thermometer(G, ty, z.T, iu - 6, 'Thermoelement');
        /* Unterlage: feuerfeste Platte (Schamotte), von schräg oben gesehen */
        M.schatten(c, x, ty + 1, w * 1.6, 6, .3); { const pg = c.createLinearGradient(0, unten, 0, unten + 22); pg.addColorStop(0, '#d6cfc4'); pg.addColorStop(.25, '#bdb4a7'); pg.addColorStop(1, '#8f8679'); c.fillStyle = pg; L.rr(c, x - w * .7, unten + 4, w * 1.4, 18, 3); c.fill(); c.fillStyle = '#e4ded5'; c.beginPath(); c.moveTo(x - w * .66, unten); c.lineTo(x + w * .66, unten); c.lineTo(x + w * .7, unten + 5); c.lineTo(x - w * .7, unten + 5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,60,50,.45)'; c.lineWidth = 1; c.stroke();
          c.fillStyle = 'rgba(90,80,70,.25)'; for (let i = 0; i < 40; i++) c.fillRect(x - w * .68 + ((i * 53) % 100) / 100 * w * 1.36, unten + 7 + ((i * 31) % 13), 1.4, 1.2); }
        const aussen = k => { k.beginPath(); k.moveTo(x - w / 2, oben); k.lineTo(x - w * .42, unten); k.lineTo(x + w * .42, unten); k.lineTo(x + w / 2, oben); k.closePath(); };
        const innen = k => { k.beginPath(); k.moveTo(x - w / 2 + 10, io); k.lineTo(x - w * .42 + 8, iu); k.lineTo(x + w * .42 - 8, iu); k.lineTo(x + w / 2 - 10, io); k.closePath(); };
        /* Induktionsspule: wassergekühltes Kupferrohr; hinterer Teil dunkler */
        const spule = (vorn, i) => { const yy = oben + 12 + i * (hT - 22) / 4, a0 = vorn ? 0 : Math.PI, a1 = vorn ? Math.PI : 2 * Math.PI; c.lineCap = 'round';
          c.strokeStyle = vorn ? '#6b3410' : '#3d1d08'; c.lineWidth = 8; c.beginPath(); c.ellipse(x, yy, w * .62, 8, 0, a0, a1); c.stroke();
          c.strokeStyle = vorn ? '#c47432' : '#7a4219'; c.lineWidth = 5.6; c.beginPath(); c.ellipse(x, yy, w * .62, 8, 0, a0, a1); c.stroke();
          c.strokeStyle = vorn ? 'rgba(255,214,170,.85)' : 'rgba(255,190,140,.25)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, yy - 1.8, w * .62, 8, 0, a0 + .15, a1 - .15); c.stroke(); c.lineCap = 'butt';
          if (vorn && stark > .05) { c.strokeStyle = M.rgba(gl, .35 * stark); c.lineWidth = 2; c.beginPath(); c.ellipse(x, yy - 3, w * .6, 7, 0, Math.PI * .2, Math.PI * .8); c.stroke(); } }; /* Widerschein des glühenden Tiegels */
        for (let i = 0; i < 5; i++) spule(false, i);
        /* Tiegel (Keramik), aufgeschnitten: Außenwand mit Rundungsschatten, Schnittfläche schraffiert; glüht mit, wenn er heiß wird */
        { const tg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); tg.addColorStop(0, '#9b958e'); tg.addColorStop(.22, '#f1eee9'); tg.addColorStop(.5, '#dcd7d0'); tg.addColorStop(1, '#8a847c'); aussen(c); c.fillStyle = tg; c.fill();
          const hk = L.clamp((z.T - 600) / 1400, 0, 1); if (hk > 0) { aussen(c); c.fillStyle = M.rgba(gluehen(z.T - 250), .75 * hk); c.fill(); }
          c.strokeStyle = 'rgba(80,72,64,.85)'; c.lineWidth = 1.6; aussen(c); c.stroke(); }
        c.save(); aussen(c); c.clip(); c.strokeStyle = 'rgba(90,82,74,.5)'; c.lineWidth = 1; for (let k = -hT; k < w + hT; k += 6) { c.beginPath(); c.moveTo(x - w / 2 + k, oben); c.lineTo(x - w / 2 + k - hT, unten); c.stroke(); } c.restore();
        { const ig = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); ig.addColorStop(0, '#2c2824'); ig.addColorStop(.35, '#5b554e'); ig.addColorStop(.7, '#46413b'); ig.addColorStop(1, '#25211d'); innen(c); c.fillStyle = ig; c.fill(); /* Innenwand hinten (Blick in den aufgeschnittenen Tiegel) */
          if (stark > 0) { const rg = c.createRadialGradient(x, iu, 2, x, iu, hT); rg.addColorStop(0, M.rgba(gl, .7 * stark)); rg.addColorStop(1, M.rgba(gl, 0)); c.fillStyle = rg; c.fill(); }
          c.strokeStyle = 'rgba(20,16,12,.6)'; c.lineWidth = 1; innen(c); c.stroke(); }
        const H0 = (iu - io) * .5, wH = H0 * z.fl * (1 - z.gs), vI = 1 - z.fl, sk = Math.cbrt(Math.max(vI, 0)), wI = w * .62 * sk, hI = H0 * sk;
        fuellOben = iu - wH;
        c.save(); innen(c); c.clip();
        if (wH > .5) { c.fillStyle = M.rgba(gl, 1); c.fillRect(x - w, fuellOben, 2 * w, wH + 4); const gg = c.createLinearGradient(0, fuellOben, 0, iu); gg.addColorStop(0, 'rgba(255,255,230,.55)'); gg.addColorStop(.3, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(x - w, fuellOben, 2 * w, wH + 4);
          for (let i = 0; i < 6; i++) { const xx = x - w * .35 + ((i * 41 + uhr * 18 * (i % 2 ? 1 : -1)) % (w * .7) + w * .7) % (w * .7); c.fillStyle = 'rgba(255,255,240,.5)'; c.beginPath(); c.ellipse(xx, fuellOben + 2, 6, 1.6, 0, 0, 7); c.fill(); } }
        if (vI > 0) { L.rr(c, x - wI / 2, iu - hI, wI, hI, 2 + z.fl * 10); c.fillStyle = M.rgba(gluehen(z.T - 120), 1); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); }
        c.restore();
        if (stark > 0) M.leuchten(c, x, fuellOben - 10, w * 1.3, gl, .45 * stark);
        // Spule vorne + Anschluss
        for (let i = 0; i < 5; i++) spule(true, i);
        /* Anschlussrohre zum Gerät (Strom und Kühlwasser) */
        for (const [dy, ex] of [[12, 1.05], [12 + (hT - 22), 1.12]]) { c.lineCap = 'round'; c.lineJoin = 'round'; const weg = () => { c.beginPath(); c.moveTo(x + w * .62, oben + dy); c.lineTo(x + w * ex - 8, oben + dy); c.quadraticCurveTo(x + w * ex, oben + dy, x + w * ex, oben + dy + 8); c.lineTo(x + w * ex, ty - 50); };
          weg(); c.strokeStyle = '#6b3410'; c.lineWidth = 7.5; c.stroke(); weg(); c.strokeStyle = '#c47432'; c.lineWidth = 5; c.stroke(); c.save(); c.translate(-1.2, -1.2); weg(); c.strokeStyle = 'rgba(255,214,170,.7)'; c.lineWidth = 1.3; c.stroke(); c.restore(); c.lineCap = 'butt'; }
        steuerung(x + w * .95, ty - 54, 150, 52, 'Induktionsofen');
        if (zs === 'sieden' || zs === 'gasförmig') { if (Math.random() < .7) dampf.push({ x: x + (Math.random() - .5) * w * .5, y: fuellOben - 6, vx: (Math.random() - .5) * 10, vy: -40 - Math.random() * 30, r: 6, a: .35, leb: 1.8, rgb: gl }); }
        dampf.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.r += 10 * dt; d.leb -= dt; }); dampf = dampf.filter(d => d.leb > 0);
        dampf.forEach(d => { const g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); g.addColorStop(0, M.rgba(d.rgb || [255, 200, 120], d.a * Math.min(1, d.leb))); g.addColorStop(1, M.rgba(d.rgb || [255, 200, 120], 0)); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); });
        c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Tiegel aufgeschnitten gezeichnet', x, ty + 18);
        spot = z.gs >= 1 ? { x: x + w * .1, y: oben - 30 } : { x: x + w * .1, y: Math.min(iu - 10, (vI > 0 ? Math.min(fuellOben, iu - hI) : fuellOben) + 10) };
      }
      return { spot, zs };
    };
    // Lupe mit Sichtkegel zur betrachteten Stelle
    const lupe = (G, spot, inhalt, text) => {
      const dx = G.xL - spot.x, dy = G.yL - spot.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, rs = 13;
      c.fillStyle = L.dunkel() ? 'rgba(148,163,184,.08)' : 'rgba(100,116,139,.08)'; c.beginPath(); c.moveTo(spot.x + nx * rs, spot.y + ny * rs); c.lineTo(G.xL + nx * G.R, G.yL + ny * G.R); c.lineTo(G.xL - nx * G.R, G.yL - ny * G.R); c.lineTo(spot.x - nx * rs, spot.y - ny * rs); c.closePath(); c.fill();
      c.strokeStyle = L.dunkel() ? 'rgba(226,232,240,.8)' : 'rgba(30,41,59,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(spot.x, spot.y, rs, 0, 7); c.stroke();
      const ga = .78, gx = G.xL + Math.cos(ga) * G.R, gy = G.yL + Math.sin(ga) * G.R; c.strokeStyle = '#3f2a1d'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(ga) * G.R * .5, gy + Math.sin(ga) * G.R * .5); c.stroke(); c.lineCap = 'butt';
      c.save(); c.beginPath(); c.arc(G.xL, G.yL, G.R, 0, 7); c.fillStyle = L.dunkel() ? '#0f172a' : '#f8fafc'; c.fill(); c.clip(); inhalt();
      const gl = c.createRadialGradient(G.xL - G.R * .45, G.yL - G.R * .5, 2, G.xL - G.R * .3, G.yL - G.R * .3, G.R * .9); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(G.xL - G.R, G.yL - G.R, 2 * G.R, 2 * G.R); c.restore();
      const rg = c.createLinearGradient(G.xL - G.R, G.yL - G.R, G.xL + G.R, G.yL + G.R); rg.addColorStop(0, '#e5e7eb'); rg.addColorStop(.5, '#6b7280'); rg.addColorStop(1, '#d1d5db'); c.strokeStyle = rg; c.lineWidth = 11; c.beginPath(); c.arc(G.xL, G.yL, G.R + 5, 0, 7); c.stroke();
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.textAlign = 'center'; c.fillText(text, G.xL, G.yL - G.R - 18); };

    // ---------- Diffusion ----------
    const zeichneDiff = dt => {
      const G = geo(), ty = M.labor(c, C.w, C.h, .84, { raum: true }), D = dGitter();
      // Kristall: fällt durch das Wasser und löst sich dabei (je wärmer, desto schneller) auf
      if (kris.zust === 'faellt') { kris.y += (kris.y < G.fl ? 260 : 80) * dt; if (kris.y >= G.boden - 6) { kris.y = G.boden - 6; kris.zust = 'liegt'; aktLauf = { T: diffT, t: 0, zeit: 0, punkte: [[0, 0]] }; laeufe.push(aktLauf);
        tl.slice().sort((a, b) => b.y - a.y).slice(0, 14).forEach(p => { p.f = 1; }); } }
      if ((kris.zust === 'faellt' && kris.y > G.fl) || kris.zust === 'liegt') { const dm = Math.min(kris.m, .045 * dt * D / 4); kris.m -= dm; konz[zelleBei(G, kris.x, kris.y)] += dm; }
      diffundiere(dt);
      if (aktLauf) { aktLauf.t += dt; aktLauf.zeit += dt; if (aktLauf.zeit >= .5) { aktLauf.zeit = 0; aktLauf.punkte.push([+aktLauf.t.toFixed(1), Math.round(gefaerbt())]); } if (aktLauf.t > 60) aktLauf = null; }
      for (let i = 0; i < konz.length; i++) { const a = 1 - Math.exp(-konz[i] * GX * GY * 1.7); bild.data[i * 4] = 112; bild.data[i * 4 + 1] = 18; bild.data[i * 4 + 2] = 125; bild.data[i * 4 + 3] = Math.round(255 * Math.min(.94, a)); }
      oc.putImageData(bild, 0, 0);
      thermometer({ ...G, b: G.b * .9 }, ty, diffT, G.boden - 16, 'Digitalthermometer');
      M.becherglas(c, G.x, G.boden, G.b, G.hh, G.fl, 'rgba(150,200,240,.28)', { welle: .25, zeit: uhr, skala: { n: 10, t: i => i * 25 + ' mL' }, innen: () => {
        c.imageSmoothingEnabled = true; c.drawImage(off, G.x - G.b / 2, G.fl, G.b, G.boden - G.fl);
        if (kris.zust === 'faellt' || kris.zust === 'liegt') zeichneKristall(kris.x, kris.y, 7 * Math.cbrt(Math.max(kris.m, .02)));
      } });
      if (diffT <= 10) { c.fillStyle = 'rgba(255,255,255,.55)'; for (const [fx, fy, r] of frost) { if (fy > .7) continue; const xx = G.x - G.b / 2 + fx * G.b, yy = G.boden - 6 - fy * (G.boden - G.fl - 10); c.beginPath(); c.arc(xx, yy, r * .9, 0, 7); c.fill(); } }
      if (diffT >= 60 && Math.random() < (diffT - 50) / 40) dampf.push({ x: G.x + (Math.random() - .5) * G.b * .7, y: G.fl - 8, vx: (Math.random() - .5) * 8, vy: -18 - Math.random() * 14, r: 5, a: .18, leb: 1.8 });
      dampf.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.r += 8 * dt; d.leb -= dt; }); dampf = dampf.filter(d => d.leb > 0);
      dampf.forEach(d => { const g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); g.addColorStop(0, `rgba(255,255,255,${d.a * Math.min(1, d.leb)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.fill(); });
      // Uhrglas mit Kristall
      const ux = G.x + G.b * .95, uy = ty - 4; M.schatten(c, ux, uy + 3, 70, 4); c.fillStyle = 'rgba(225,240,250,.6)'; c.beginPath(); c.ellipse(ux, uy, 34, 7, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,95,120,.7)'; c.lineWidth = 1.5; c.stroke();
      if (kris.zust === 'schale') { kris.x = ux; kris.y = uy - 5; }
      if (kris.zust === 'schale' || kris.zust === 'zieht') zeichneKristall(kris.x, kris.y, 7);
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText(kris.zust === 'schale' ? 'Kaliumpermanganat – in das Wasser ziehen' : '', ux, uy + 22);
      return { x: kris.zust === 'liegt' ? kris.x + 8 : G.x + G.b * .1, y: kris.zust === 'liegt' ? G.boden - 20 : G.fl + 30 };
    };
    const zeichneKristall = (x, y, r) => { c.fillStyle = '#2e1036'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .8, y - r * .1); c.lineTo(x + r * .3, y + r * .7); c.lineTo(x - r * .7, y + r * .5); c.lineTo(x - r * .8, y - r * .3); c.closePath(); c.fill(); c.fillStyle = 'rgba(200,120,220,.7)'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .8, y - r * .1); c.lineTo(x + r * .1, y - r * .1); c.closePath(); c.fill(); };

    // ---------- Hauptschleife ----------
    v.loop(dt => { uhr += dt; c.clearRect(0, 0, C.w, C.h); const G = geo(), ink = L.farbe('text');
      if (modus === 'zustand') {
        heizen(dt); const z = zNow(), St = S(); teilchenZustand(dt, z);
        kurveUhr += dt; if (kurveUhr >= .25) { kurveUhr = 0; kurve.push([+uhr.toFixed(2), +z.T.toFixed(1)]); if (kurve.length > 720) kurve.shift(); }
        const { spot, zs } = zeichneZustand(dt, z);
        lupe(G, spot, () => { const unten = G.by + G.s; if (z.gs < 1) { c.fillStyle = 'rgba(100,116,139,.35)'; c.fillRect(G.bx - 20, unten, G.s + 40, 4); }
          tl.forEach(p => { if (!p.weg) kugel(p.x, p.y, RAD, St.farbe); }); }, 'Lupe: Teilchenmodell (stark vergrößert)');
        const wort = { fest: 'fest', schmelzen: heiss() ? 'schmilzt' : 'erstarrt', flüssig: 'flüssig', sieden: heiss() ? 'siedet' : 'kondensiert', gasförmig: 'gasförmig' }[zs];
        c.fillStyle = ink; c.font = '700 24px Segoe UI'; c.textAlign = 'left'; c.fillText(`${St.name}: ${wort}`, 20, 38);
        c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Schmelztemperatur ${St.smp} °C · Siedetemperatur ${St.sdp} °C`, 20, 60);
        if ((zs === 'schmelzen' || zs === 'sieden') && Math.abs(letzteQ) > 1e-6) { c.fillStyle = L.farbe('warn'); c.font = '700 15px Segoe UI'; c.fillText(`Haltepunkt: Die Temperatur bleibt bei ${St[zs === 'schmelzen' ? 'smp' : 'sdp']} °C, obwohl weiter ${heiss() ? 'geheizt' : 'gekühlt'} wird.`, 20, 84); }
      } else {
        teilchenDiff(dt); const spot = zeichneDiff(dt);
        lupe(G, spot, () => tl.forEach(p => kugel(p.x, p.y, RAD, p.f ? '#7e22ce' : '#60a5fa')), 'Lupe: Wasser- und Farbstoff-Teilchen (stark vergrößert)');
        c.fillStyle = ink; c.font = '700 22px Segoe UI'; c.textAlign = 'left';
        c.fillText(kris.zust === 'liegt' || kris.zust === 'faellt' ? `Gefärbter Bereich: ${Math.round(gefaerbt())} %` : 'Kaliumpermanganat in Wasser', 20, 38);
        c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Wasser ${diffT} °C · Zeitraffer (ohne Umrühren)`, 20, 60);
      }
    });
    const heiss = () => letzteQ > 0;

    // ---------- Bedienung im Bild ----------
    let zug = null;
    v.zeiger(C.cv, {
      down: p => { if (modus === 'zustand' && knopfPos && Math.hypot(p.x - knopfPos.x, p.y - knopfPos.y) < 24) zug = { art: 'knopf', x: p.x, y: p.y, P };
        else if (modus === 'diffusion' && kris.zust === 'schale' && Math.hypot(p.x - kris.x, p.y - kris.y) < 28) { zug = { art: 'kristall' }; kris.zust = 'zieht'; } },
      move: p => { if (!zug) return; if (zug.art === 'knopf') { P = L.clamp(Math.round(zug.P + (p.x - zug.x - (p.y - zug.y)) / 28), -3, 3); pSl.setze(P); } else { kris.x = p.x; kris.y = p.y; } },
      up: p => { if (zug && zug.art === 'kristall') { const G = geo(); if (Math.abs(p.x - G.x) < G.b / 2 - 10 && p.y < G.boden - 10) { kris.zust = 'faellt'; kris.x = p.x; kris.y = Math.min(p.y, G.fl - 2); } else kris.zust = 'schale'; } zug = null; v.aktualisiere(); }
    });

    // ---------- Regler ----------
    const bereichZust = h('div'), bereichDiff = h('div');
    const pSl = v.slider({ label: 'Heiz- und Kühlplatte', min: -3, max: 3, step: 1, wert: 0, format: x => STUFE[x], onInput: x => { P = x; } });
    const baueZust = () => { bereichZust.innerHTML = '';
      bereichZust.append(v.titel('Stoff'), v.wahl(Object.entries(STOFF).map(([k, s]) => [k, s.name]), stoffK, w => { stoffK = w; P = 0; pSl.setze(0); setT(Math.max(STOFF[w].min, STOFF[w].smp - 20)); neu(); baueZust(); }),
        pSl, v.text('Auch direkt am Drehknopf des Geräts einstellbar.'),
        v.titel('Sofort einstellen'), h('div', { class: 'reihe' }, v.knopf('❄ fest', () => setT(Math.max(S().min, S().smp - 20))), v.knopf('💧 flüssig', () => setT(Math.round((S().smp + S().sdp) / 2))), v.knopf('♨ gasförmig', () => setT(Math.min(S().max, S().sdp + 20)))),
        v.text('Die Lupe zeigt das Teilchenmodell. Die Teilchen sind stark vergrößert – in Wirklichkeit viel zu klein, um sie zu sehen.')); };
    const tSl = v.slider({ label: 'Wassertemperatur', min: 5, max: 80, step: 5, wert: diffT, einheit: '°C', onInput: x => { diffT = x; } });
    bereichDiff.append(tSl, h('div', { class: 'reihe' }, v.knopf('💜 Kristall hineingeben', () => { if (kris.zust !== 'schale') return; const G = geo(); kris.zust = 'faellt'; kris.x = G.x + G.b * .12; kris.y = G.oben; }, 'prim'), v.knopf('↺ Frisches Wasser', () => frischesWasser())),
      v.text('Den Kristall vom Uhrglas in das Becherglas ziehen. Nicht umrühren! Die App misst 60 Sekunden lang, wie viel des Wassers sich gefärbt hat.'));
    const zeige = () => { bereichZust.style.display = modus === 'zustand' ? '' : 'none'; bereichDiff.style.display = modus === 'diffusion' ? '' : 'none'; };
    v.regler.append(v.titel('Versuch'), v.wahl([['zustand', 'Aggregatzustände'], ['diffusion', 'Diffusion']], modus, w => { modus = w; neu(); if (w === 'diffusion') frischesWasser(); zeige(); }), bereichZust, bereichDiff);
    baueZust(); zeige();
    v.schritte([
      { text: 'Wähle <b>Wasser</b> und stelle die Platte auf <b>Kühlen</b>, bis das Wasser gefroren ist. Beschreibe in der <b>Lupe</b> Anordnung und Bewegung der Teilchen.', ziel: 'Wasser gefroren (unter 0 °C).', tipp: 'Regler „Heiz- und Kühlplatte“ nach links oder den Drehknopf am Gerät drehen.', pruef: () => modus === 'zustand' && stoffK === 'wasser' && zNow().T < 0 },
      { text: 'Stelle auf <b>Heizen</b>. Beobachte das Thermometer, während das Eis schmilzt. Was fällt dir auf? Wo schwimmt das Eis?', ziel: 'Eis vollständig geschmolzen.', pruef: () => gesehen.has('wasser:schmelzen') && gesehen.has('wasser:flüssig') },
      { text: 'Heize weiter, bis das Wasser <b>siedet</b>. Woraus bestehen die großen Blasen?', ziel: 'Wasser siedet.', tipp: 'Die Blasen bestehen nicht aus Luft, sondern aus Wasserdampf.', pruef: () => gesehen.has('wasser:sieden') },
      { text: 'Lass das Wasser vollständig <b>verdampfen</b> (oder drücke ♨). Vergleiche in der Lupe Abstand und Geschwindigkeit der Teilchen.', ziel: 'Wasser gasförmig.', pruef: () => gesehen.has('wasser:gasförmig') },
      { text: 'Öffne die <b>📊 Auswertung</b>. Wo verläuft die Temperaturkurve waagerecht? Erkläre mit dem Teilchenmodell.' },
      { text: 'Probiere einen anderen Stoff: <b>Ethanol</b>, <b>Sauerstoff</b> oder <b>Eisen</b>.', pruef: () => [...gesehen].some(g => !g.startsWith('wasser')) },
      { text: 'Wechsle zu <b>Diffusion</b>. Gib bei höchstens <b>20 °C</b> den Kristall ins Wasser und beobachte, ohne umzurühren.', ziel: 'Kristall in Wasser bis 20 °C.', pruef: () => laeufe.some(l => l.T <= 20) },
      { text: 'Nimm <b>frisches Wasser</b> mit mindestens <b>60 °C</b> und wiederhole. Was ändert sich?', ziel: 'Kristall in Wasser ab 60 °C.', pruef: () => laeufe.some(l => l.T >= 60) },
      { text: 'Vergleiche die Kurven in der <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.intern = { setT, setP: x => { P = x; pSl.setze(x); }, z: zNow, tl: () => tl, stoff: k => { stoffK = k; setT(STOFF[k].smp - 20); }, grenzen: () => grenzen(S()), D: t => { const a = diffT; diffT = t; const d = dGitter(); diffT = a; return d; } };
    v.auswertung(() => {
      const St = S(), out = [];
      if (kurve.length > 4) out.push(v.titel(`Temperaturkurve: ${St.name}`), v.diagramm({ xLabel: 'Zeit in s', yLabel: 'Temperatur in °C', xmin: kurve[0][0], ymin: St.min, ymax: St.max, reihen: [{ name: St.name, farbe: '#ef4444', punkte: kurve }] }));
      out.push(v.merke('Haltepunkte:', `Beim Schmelzen (${St.smp} °C) und Sieden (${St.sdp} °C) bleibt die Temperatur gleich, obwohl weiter Energie zugeführt wird. Die Energie wird gebraucht, um die Teilchen aus ihrer Ordnung zu lösen bzw. voneinander zu trennen. Das Sieden dauert viel länger als das Schmelzen.`),
        v.tabelle(['', 'fest', 'flüssig', 'gasförmig'], [['Anordnung', 'regelmäßig, feste Plätze', 'ungeordnet, frei verschiebbar', 'ungeordnet, im ganzen Raum'], ['Abstand', 'sehr klein', 'klein', 'groß'], ['Bewegung', 'schwingen am Platz', 'bewegen sich aneinander vorbei', 'fliegen schnell frei umher'], ['Form / Volumen', 'feste Form, festes Volumen', 'keine feste Form, festes Volumen', 'füllt jeden Raum']]),
        v.merke('Merke:', 'Je höher die Temperatur, desto schneller bewegen sich die Teilchen. Die Teilchen selbst ändern sich beim Schmelzen und Sieden nicht – nur ihre Anordnung und Bewegung.'),
        v.text('Besonderheit Wasser: Eis hat eine kleinere Dichte als flüssiges Wasser – deshalb schwimmt Eis. Bei fast allen anderen Stoffen sinkt der feste Stoff in seiner Schmelze.'),
        v.tabelle(['Stoff', 'Schmelztemperatur', 'Siedetemperatur'], Object.values(STOFF).map(s => [s.name, s.smp + ' °C', s.sdp + ' °C'])));
      if (laeufe.length) out.push(v.titel('Diffusion'), v.diagramm({ xLabel: 'Zeit in s (Zeitraffer)', yLabel: 'gefärbter Bereich in %', ymin: 0, ymax: 100, xmin: 0, reihen: laeufe.slice(-4).map((l, i) => ({ name: `${l.T} °C`, farbe: ['#2563eb', '#ef4444', '#16a34a', '#f59e0b'][i], punkte: l.punkte })) }));
      out.push(v.merke('Diffusion:', 'Stoffe vermischen sich von selbst, weil sich ihre Teilchen ständig bewegen. In warmem Wasser bewegen sich die Teilchen schneller – die Diffusion läuft schneller ab.'),
        v.text('Modell: Zeitraffer. In Wirklichkeit dauert die Durchmischung ohne Umrühren Stunden. Die Heiz- und Kühlplatte ist vereinfacht (Sauerstoff und Eisen brauchen in Wirklichkeit flüssigen Stickstoff bzw. einen Ofen).'));
      return out;
    });
  }
});

// =====================================================================
// Titration: Salzsäure (starke Säure) mit Natronlauge (starke Base).
// pH exakt: D = (n(H₃O⁺) − n(OH⁻)) / V;  c(H₃O⁺) = (D + √(D² + 4·Kw)) / 2;  Kw = 10⁻¹⁴
// =====================================================================
const KW = 1e-14;
const misch = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * L.clamp(t, 0, 1)));
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const UNIVERSAL = [[1, '#c81e1e'], [3, '#ef6f2e'], [4, '#f59e0b'], [5, '#facc15'], [6, '#c3d82e'], [7, '#3fa34d'], [8, '#159c8a'], [9, '#2f6fd0'], [10, '#4b3fb5'], [12, '#6d28a8'], [14, '#4c1d6e']];
const INDIKATOR = {
  universal: { name: 'Universalindikator', farbe: pH => { const i = UNIVERSAL.findIndex(([p]) => p >= pH); if (i < 0) return hex(UNIVERSAL.at(-1)[1]); if (i === 0) return hex(UNIVERSAL[0][1]); const [p0, c0] = UNIVERSAL[i - 1], [p1, c1] = UNIVERSAL[i]; return misch(hex(c0), hex(c1), (pH - p0) / (p1 - p0)); }, alpha: () => .75, info: 'rot (sauer) – grün (neutral) – blau/violett (alkalisch)' },
  btb: { name: 'Bromthymolblau', farbe: pH => pH <= 6.8 ? misch(hex('#e7c31b'), hex('#5aa63a'), (pH - 6.0) / 0.8) : misch(hex('#5aa63a'), hex('#1f4fbf'), (pH - 6.8) / 0.8), alpha: () => .75, info: 'gelb unter pH 6,0 – grün – blau über pH 7,6' },
  php: { name: 'Phenolphthalein', farbe: () => hex('#db2777'), alpha: pH => .7 * L.clamp((pH - 8.2) / 1.8, 0, 1), info: 'farblos unter pH 8,2 – pink über pH 10' }
};
L.INDIKATOR = INDIKATOR; // auch für den Versuch „pH-Wert im Alltag“
L.versuch({ id: 'titration', fach: 'chemie', bereich: 'Säuren & Laugen', icon: '🧪', titel: 'Titration: Säure trifft Lauge', jg: '8–10',
  kurz: 'Salzsäure mit Natronlauge neutralisieren, pH-Wert und Indikatorfarbe beobachten, Titrationskurve und unbekannte Konzentration bestimmen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let cs = 0.1, unbekannt = false, Vs = 20, cb = 0.1, ind = 'btb', Vb = 0, hahn = false, kurve = [[0, 0]], tropfen = [], schlieren = [], pAnz = null, welle = 0;
    const KOLBEN_ML = 100; // 100-mL-Erlenmeyerkolben: Füllhöhe aus dem Volumen eines Kegelstumpfs
    const fuellHoehe = ml => { const rN = 0.32, ziel = Math.min(1, ml / KOLBEN_ML) * (1 - rN ** 3) / (3 * (1 - rN)); let a = 0, b = 1;
      for (let i = 0; i < 40; i++) { const m = (a + b) / 2, vol = (1 - (1 - (1 - rN) * m) ** 3) / (3 * (1 - rN)); if (vol < ziel) a = m; else b = m; } return (a + b) / 2; }; // Anteil der Höhe des Kolbenbauchs
    const pH = vb => { const nH = cs * Vs / 1000, nOH = cb * vb / 1000, V = (Vs + vb) / 1000, D = (nH - nOH) / V; return -Math.log10((D + Math.sqrt(D * D + 4 * KW)) / 2); };
    const Veq = () => cs * Vs / cb;
    const neu = () => { Vb = 0; hahn = false; kurve = [[0, pH(0)]]; tropfen = []; schlieren = []; pAnz = null; };
    const zugeben = ml => { const neuV = Math.min(50, +(Vb + ml).toFixed(2)); if (neuV === Vb) { L.toast('Die Bürette ist leer (50 mL).'); hahn = false; return; } Vb = neuV; kurve.push([Vb, pH(Vb)]); tropfen.push({ y: 0, ml }); v.aktualisiere(); };
    neu();
    // Hahn: 0 = zu, 1 = tropfenweise (etwa 3 Tropfen/s à 0,05 mL), 2 = offen (1 mL/s). Rührer an/aus.
    let acc = 0, ruehrer = true, winkel = 0, zeit = 0, orte = {};
    const HAHN = ['zu', 'tropfenweise', 'offen'];
    const hahnStufe = () => (hahn === true ? 2 : hahn || 0);
    v.zeiger(C.cv, { down: p => { // direkt am Gerät bedienen
      const o = orte; if (o.hahn && Math.hypot(p.x - o.hahn[0], p.y - o.hahn[1]) < 34) { hahn = (hahnStufe() + 1) % 3; L.toast('Hahn: ' + HAHN[hahn]); return; }
      if (o.ruehr && p.x > o.ruehr[0] && p.x < o.ruehr[2] && p.y > o.ruehr[1] && p.y < o.ruehr[3]) { ruehrer = !ruehrer; L.toast(ruehrer ? 'Magnetrührer an' : 'Magnetrührer aus – die Lauge verteilt sich nur langsam'); } } });
    const M = L.mal;
    v.loop(dt => {
      zeit += dt; const stufe = hahnStufe();
      if (stufe) { acc += dt; const takt = stufe === 1 ? 0.33 : 0.05, menge = stufe === 1 ? 0.05 : 0.05; while (acc > takt) { acc -= takt; zugeben(menge); } }
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Durchmischen: mit Rührer schnell, ohne Rührer langsam (Diffusion) – Farbe und pH-Meter folgen dem wahren pH-Wert
      const pWahr = pH(Vb); if (pAnz == null) pAnz = pWahr; pAnz += (pWahr - pAnz) * Math.min(1, dt * (ruehrer ? 2.5 : 0.35)); welle = Math.max(0, welle - dt);
      const lebensdauer = ruehrer ? 1.6 : 7; schlieren.forEach(s => { s.t += dt; }); schlieren = schlieren.filter(s => s.t < lebensdauer);
      if (ruehrer) winkel += dt * 14;
      const tisch = M.labor(c, W, H, 0.86, { raum: true }), bx = W * .4;
      // Magnetrührer
      const rw = 200, rh = 54, ry = tisch - rh; M.schatten(c, bx, tisch + 3, rw * 1.1, 8, .35);
      const rg = c.createLinearGradient(0, ry, 0, tisch); rg.addColorStop(0, '#e7ecf1'); rg.addColorStop(1, '#9aa5b2'); c.fillStyle = rg; L.rr(c, bx - rw / 2, ry, rw, rh, 10); c.fill();
      c.fillStyle = '#cfd6de'; c.fillRect(bx - rw / 2 + 6, ry + 2, rw - 12, 6);
      c.fillStyle = '#374151'; c.beginPath(); c.arc(bx + rw / 2 - 26, ry + rh / 2 + 2, 11, 0, 7); c.fill(); c.strokeStyle = '#e5e7eb'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + rw / 2 - 26, ry + rh / 2 + 2); c.lineTo(bx + rw / 2 - 26 + Math.cos(ruehrer ? -.5 : 2.4) * 9, ry + rh / 2 + 2 + Math.sin(ruehrer ? -.5 : 2.4) * 9); c.stroke();
      c.fillStyle = ruehrer ? '#22c55e' : '#64748b'; c.beginPath(); c.arc(bx - rw / 2 + 22, ry + rh / 2 + 2, 5, 0, 7); c.fill(); if (ruehrer) M.leuchten(c, bx - rw / 2 + 22, ry + rh / 2 + 2, 16, [34, 197, 94], .6);
      c.fillStyle = '#334155'; c.font = '600 11px Segoe UI'; c.textAlign = 'center'; c.fillText('Magnetrührer', bx, ry + rh - 10);
      orte.ruehr = [bx - rw / 2, ry, bx + rw / 2, tisch];
      // Erlenmeyerkolben (100 mL) auf dem Rührer
      const I = INDIKATOR[ind], p = pAnz, col = I.farbe(p), al = I.alpha(p), kb = Math.min(190, H * .3), kh = kb * 1.15, boden = ry;
      const bauchOben = boden - kh * .68, oberfl = boden - fuellHoehe(Vs + Vb) * (boden - bauchOben);
      const basis = L.dunkel() ? [200, 215, 230] : [236, 242, 247], misch = [0, 1, 2].map(i => Math.round(basis[i] * (1 - al) + col[i] * al));
      const cL = I.farbe(13), aL = I.alpha(13);
      const geo = M.erlenmeyer(c, bx, boden, kb, kh, oberfl, `rgba(${misch[0]},${misch[1]},${misch[2]},.92)`, { welle: welle * 2.5 + (ruehrer ? .8 : 0), zeit, innen: () => {
        for (const s of schlieren) { const k = s.t / lebensdauer, r = 8 + k * kb * .38, sx = bx + s.x + (ruehrer ? Math.sin(s.t * 5) * k * kb * .2 : 0), sy = oberfl + 8 + k * (boden - oberfl) * .5;
          const g = c.createRadialGradient(sx, sy, 2, sx, sy, r); g.addColorStop(0, `rgba(${cL[0]},${cL[1]},${cL[2]},${aL * (1 - k)})`); g.addColorStop(1, `rgba(${cL[0]},${cL[1]},${cL[2]},0)`); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill(); }
        if (ruehrer) { c.fillStyle = 'rgba(0,0,0,.07)'; c.beginPath(); c.ellipse(bx, oberfl + 5, kb * .16, 5, 0, 0, 7); c.fill(); } // Wirbel
        const lr = 20 * Math.abs(Math.cos(winkel)) + 4; c.fillStyle = '#f8fafc'; c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.beginPath(); c.ellipse(bx, boden - 6, lr, 4.5, 0, 0, 7); c.fill(); c.stroke(); // Rührfisch
      } });
      c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'left'; c.fillText(`≈ ${zk(Vs + Vb, 1)} mL`, bx + kb / 2 + 6, oberfl + 4);
      // Stativ und Bürette (50 mL, Skala 0 oben)
      const burX = bx, spitze = geo.oben - 6, bTop = 28, bLang = Math.max(120, spitze - 70 - bTop), bw = 26;
      M.stativ(c, bx - 120, tisch, tisch - 14, bTop + bLang * .14, burX - bw / 2);
      const burForm = k => { k.beginPath(); k.moveTo(burX - bw / 2, bTop); k.lineTo(burX - bw / 2, bTop + bLang); k.lineTo(burX - 4, bTop + bLang + 14); k.lineTo(burX - 4, bTop + bLang + 40); k.lineTo(burX - 2, spitze); k.lineTo(burX + 2, spitze); k.lineTo(burX + 4, bTop + bLang + 40); k.lineTo(burX + 4, bTop + bLang + 14); k.lineTo(burX + bw / 2, bTop + bLang); k.lineTo(burX + bw / 2, bTop); };
      const pegel = bTop + 8 + (Vb / 50) * (bLang - 8);
      M.glas(c, burForm, { x: burX - bw / 2, y: bTop, w: bw, h: spitze - bTop }, () => M.fluessigkeit(c, burX - bw / 2, burX + bw / 2, pegel, spitze + 4, L.dunkel() ? 'rgba(191,219,254,.35)' : 'rgba(219,234,254,.95)'));
      c.strokeStyle = L.dunkel() ? 'rgba(230,240,250,.8)' : 'rgba(30,41,59,.8)'; c.fillStyle = c.strokeStyle; c.lineWidth = 1; c.font = '10px Segoe UI'; c.textAlign = 'left';
      for (let m = 0; m <= 50; m++) { const y = bTop + 8 + m / 50 * (bLang - 8); c.beginPath(); c.moveTo(burX + bw / 2 - (m % 5 ? 5 : 10), y); c.lineTo(burX + bw / 2, y); c.stroke(); if (m % 10 === 0) c.fillText(String(m), burX + bw / 2 + 4, y + 3); }
      klemmeBacken(c, burX, bTop + bLang * .14, bw); // Bürettenklemme
      // Hahn (Küken) – zum Antippen; quer = zu, schräg = tropfenweise, längs = offen
      const hy = bTop + bLang + 27; orte.hahn = [burX, hy];
      { /* Hahnhülse aus Glas (quer), darin das Küken mit Griff; Griff quer zur Bürette = geschlossen */
        const hg = c.createLinearGradient(0, hy - 8, 0, hy + 8); hg.addColorStop(0, 'rgba(160,185,208,.9)'); hg.addColorStop(.3, 'rgba(248,252,255,.95)'); hg.addColorStop(1, 'rgba(130,158,185,.9)'); c.fillStyle = hg; c.strokeStyle = M.kante(); c.lineWidth = 1.2; L.rr(c, burX - 13, hy - 7.5, 26, 15, 4); c.fill(); c.stroke();
        c.save(); c.translate(burX, hy); c.rotate([0, Math.PI / 4, Math.PI / 2][stufe]); const f = stufe ? ['#0f6b33', '#34d27a', '#16a34a', '#0b5226'] : ['#8f1616', '#f87171', '#dc2626', '#6f1010'], gg = c.createLinearGradient(0, -5.5, 0, 5.5); gg.addColorStop(0, f[0]); gg.addColorStop(.28, f[1]); gg.addColorStop(.6, f[2]); gg.addColorStop(1, f[3]);
        c.fillStyle = gg; L.rr(c, -27, -5.5, 54, 11, 5.5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; L.rr(c, -22, -3.6, 44, 2, 1); c.fill();
        c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-.8, -.8, 1.4, 0, 7); c.fill(); c.restore(); }
      M.leuchten(c, burX, hy, 30, stufe ? [34, 197, 94] : [220, 38, 38], .18);
      const pille = (t, x, y, rechts) => { c.font = '600 13px Segoe UI'; const tw = c.measureText(t).width + 14; c.fillStyle = L.dunkel() ? 'rgba(15,23,42,.85)' : 'rgba(255,255,255,.9)'; L.rr(c, rechts ? x : x - tw, y - 13, tw, 20, 8); c.fill(); c.fillStyle = ink; c.textAlign = rechts ? 'left' : 'right'; c.fillText(t, rechts ? x + 7 : x - 7, y + 2); }; // Beschriftung mit Hintergrund (nicht über der Stativstange verloren)
      pille('Hahn: ' + HAHN[stufe] + ' (antippen)', burX - 30, hy, false);
      pille(`Natronlauge ${zk(cb, 2)} mol/L`, burX + bw / 2 + 26, bTop + 12, true);
      // Tropfen bzw. Strahl bis zur Oberfläche, dort Schliere
      if (stufe === 2 && Vb < 50) { c.strokeStyle = 'rgba(147,197,253,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(burX, spitze); c.lineTo(burX, oberfl); c.stroke(); }
      tropfen.forEach(t => { t.y += dt * 380; }); for (const t of tropfen) if (spitze + t.y >= oberfl) { t.weg = true; schlieren.push({ t: 0, x: (Math.random() - .5) * 8 }); welle = .7; }
      tropfen = tropfen.filter(t => !t.weg);
      if (stufe !== 2) tropfen.forEach(t => { const y = spitze + t.y; c.fillStyle = 'rgba(160,205,253,.95)'; c.beginPath(); c.moveTo(burX, y - 7); c.bezierCurveTo(burX + 1, y - 3, burX + 3.6, y - 1, burX + 3.6, y + 1.5); c.arc(burX, y + 1.5, 3.6, 0, Math.PI); c.bezierCurveTo(burX - 3.6, y - 1, burX - 1, y - 3, burX, y - 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(burX - 1.2, y + .5, .9, 1.6, .3, 0, 7); c.fill(); });
      // pH-Meter mit Elektrode im Kolben
      const mx = Math.min(W - 130, bx + kb / 2 + 190), my = tisch - 150, ex = bx + geo.hals * .36;
      c.strokeStyle = L.dunkel() ? '#94a3b8' : '#1f2937'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx - 80, my + 30); c.bezierCurveTo(mx - 150, my - 60, ex + 30, geo.oben - 90, ex, geo.oben - 40); c.stroke();
      { /* Einstabmesskette: Glasschaft mit Innenableitung, dunkle Kappe, kugelige Glasmembran */
        const eo = geo.oben - 42, sg = c.createLinearGradient(ex - 5, 0, ex + 5, 0); sg.addColorStop(0, 'rgba(150,175,198,.85)'); sg.addColorStop(.3, 'rgba(246,250,253,.9)'); sg.addColorStop(.7, 'rgba(214,226,238,.8)'); sg.addColorStop(1, 'rgba(120,146,172,.88)');
        c.fillStyle = sg; c.strokeStyle = '#64748b'; c.lineWidth = 1.2; L.rr(c, ex - 5, eo, 10, boden - 18 - eo, 3); c.fill(); c.stroke(); c.fillStyle = 'rgba(71,85,105,.75)'; c.fillRect(ex - .8, eo + 20, 1.6, boden - 40 - eo);
        const kg = c.createLinearGradient(ex - 6.5, 0, ex + 6.5, 0); kg.addColorStop(0, '#111827'); kg.addColorStop(.35, '#4b5563'); kg.addColorStop(1, '#0b0f16'); c.fillStyle = kg; L.rr(c, ex - 6.5, eo - 4, 13, 22, 3); c.fill();
        const mg = c.createRadialGradient(ex - 2.2, boden - 21, .6, ex, boden - 18, 7.5); mg.addColorStop(0, 'rgba(255,255,255,.95)'); mg.addColorStop(.4, 'rgba(196,222,250,.85)'); mg.addColorStop(1, 'rgba(120,160,210,.85)'); c.fillStyle = mg; c.beginPath(); c.arc(ex, boden - 18, 7, 0, 7); c.fill(); c.stroke(); }
      M.schatten(c, mx, tisch + 2, 230, 7); const mg = c.createLinearGradient(0, my, 0, my + 146); mg.addColorStop(0, '#334155'); mg.addColorStop(1, '#1e293b'); c.fillStyle = mg; L.rr(c, mx - 105, my, 210, 146, 14); c.fill();
      c.fillStyle = '#a7f3d0'; L.rr(c, mx - 88, my + 16, 176, 62, 8); c.fill(); c.fillStyle = '#064e3b'; c.font = '700 40px Consolas, monospace'; c.textAlign = 'center'; c.fillText(z(p, 2), mx, my + 61);
      c.fillStyle = '#cbd5e1'; c.font = '600 13px Segoe UI'; c.fillText('pH-Meter · ' + (p < 6.5 ? 'sauer' : p > 7.5 ? 'alkalisch' : 'neutral'), mx, my + 100);
      c.fillStyle = '#f8fafc'; c.font = '700 16px Segoe UI'; c.fillText(`Lauge zugegeben: ${z(Vb, 2)} mL`, mx, my + 128);
      // Beschriftung
      c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText(`${Vs} mL Salzsäure` + (unbekannt ? ' (c = ?)' : ` (${zk(cs, 2)} mol/L)`) + ' + ' + I.name, bx, H - 12);
    });
    const anzeige = v.anzeige();
    const csWahl = v.wahl([[0.05, '0,05'], [0.1, '0,1'], [0.2, '0,2'], ['?', 'unbekannt']], cs, w => { if (w === '?') { unbekannt = true; cs = (6 + Math.floor(Math.random() * 13)) / 100; } else { unbekannt = false; cs = w; } neu(); });
    v.regler.append(v.titel('Zugeben'), h('div', { class: 'reihe' }, v.knopf('💧 1 Tropfen', () => zugeben(0.05)), v.knopf('+ 0,5 mL', () => zugeben(0.5)), v.knopf('+ 1 mL', () => zugeben(1))),
      h('div', { class: 'reihe' }, v.knopf('🚰 Hahn: zu → tropfenweise → offen', () => { hahn = (hahnStufe() + 1) % 3; L.toast('Hahn: ' + HAHN[hahn]); }, 'prim'), v.knopf('🌀 Rührer an/aus', () => { ruehrer = !ruehrer; }), v.knopf('↺ Neu befüllen', () => neu())),
      v.text('Hahn und Magnetrührer lassen sich auch direkt im Bild antippen. Offen: 1 mL pro Sekunde – in der Nähe des Farbumschlags lieber tropfenweise!'),
      v.titel('Indikator'), v.wahl(Object.entries(INDIKATOR).map(([k, I]) => [k, I.name]), ind, w => { ind = w; }), h('p', { class: 'hint' }),
      v.titel('Salzsäure: Konzentration in mol/L'), csWahl,
      v.titel('Vorlage'), v.wahl([[10, '10 mL'], [20, '20 mL'], [25, '25 mL']], Vs, w => { Vs = w; neu(); }),
      v.titel('Natronlauge in der Bürette'), v.wahl([[0.1, '0,1 mol/L'], [0.2, '0,2 mol/L']], cb, w => { cb = w; neu(); }), anzeige);
    const tick = setInterval(() => { anzeige.innerHTML = `<b>${INDIKATOR[ind].name}:</b> ${INDIKATOR[ind].info}`; }, 300); v.ende.push(() => clearInterval(tick));
    v.schritte([
      { text: 'Im Kolben sind 20 mL <b>Salzsäure</b>. Wähle als Indikator <b>Bromthymolblau</b>. Welche Farbe hat die Säure?', pruef: () => ind === 'btb' },
      { text: 'Gib <b>5 mL Natronlauge</b> dazu (Knopf „+ 1 mL“ oder den Hahn). Wie ändert sich der pH-Wert?', ziel: 'Mindestens 5 mL zugeben.', pruef: () => Vb >= 5 },
      { text: 'Gib weiter Lauge zu. Wenn sich der pH-Wert stärker ändert, nur noch <b>tropfenweise</b>! Stoppe, sobald die Farbe umschlägt (Bromthymolblau: gelb → <b>grün</b>/blau, Phenolphthalein: farblos → <b>pink</b>).', ziel: 'Bis zum Farbumschlag titrieren.', pruef: () => Vb >= Veq() - 1e-9, tipp: 'Kurz vor dem Neutralpunkt reicht ein einziger Tropfen für einen großen pH-Sprung.' },
      { text: `Lies an der Bürette ab, wie viel Lauge du gebraucht hast (V(Lauge)). Das ist der <b>Äquivalenzpunkt</b>: Säure und Lauge haben sich gerade neutralisiert.` },
      { text: 'Berechne die Konzentration der Säure: <b>c(Säure) = c(Lauge) · V(Lauge) : V(Säure)</b>. Profi-Aufgabe: Stelle die Säure auf „unbekannt“ und bestimme ihre Konzentration.' },
      { text: 'Öffne die <b>📊 Auswertung</b>: Titrationskurve und Rechnung.' }
    ]);
    v.auswertung(() => {
      const ve = Veq(), out = [v.diagramm({ xLabel: 'zugegebene Natronlauge in mL', yLabel: 'pH-Wert', ymin: 0, ymax: 14, xmin: 0, xmax: Math.max(10, Math.ceil(Math.max(Vb, ve * 1.6) / 5) * 5), reihen: [{ name: 'gemessen', farbe: '#7c3aed', punkte: kurve }], linien: [{ y: 7, strich: true, farbe: '#16a34a', text: 'neutral (pH 7)' }].concat(Vb >= ve ? [{ x: ve, strich: true, farbe: '#ef4444', text: 'Äquivalenzpunkt' }] : []) })];
      if (Vb >= ve) out.push(v.merke('Rechnung:', `Äquivalenzpunkt bei V(Lauge) = ${z(ve, 2)} mL. c(Säure) = c(Lauge) · V(Lauge) : V(Säure) = ${zk(cb, 2)} mol/L · ${z(ve, 2)} mL : ${Vs} mL = ${z(cs, 3)} mol/L.`));
      else out.push(v.text('Titriere bis über den Farbumschlag hinaus – dann erscheint hier die Rechnung.'));
      out.push(v.merke('Neutralisation:', 'Salzsäure + Natronlauge → Natriumchlorid-Lösung (Kochsalzlösung) + Wasser. Teilchen: H₃O⁺ + OH⁻ → 2 H₂O.'),
        v.merke('Merke:', 'Am Äquivalenzpunkt ist die ganze Säure neutralisiert; bei starker Säure und starker Lauge ist der pH-Wert dort genau 7. Kurz davor und danach ändert sich der pH-Wert sprunghaft.'),
        v.text('Indikatoren: Bromthymolblau schlägt zwischen pH 6,0 und 7,6 um, Phenolphthalein erst zwischen pH 8,2 und 10. Weil der pH-Wert am Äquivalenzpunkt um mehrere Einheiten springt, reicht dafür schon ein Tropfen Lauge mehr – beide Indikatoren zeigen den Äquivalenzpunkt deshalb fast gleich genau an.'));
      return out;
    });
    v.intern = { pH, setze: (s, vs, b) => { cs = s; Vs = vs; cb = b; neu(); } }; // für Tests
  }
});

// =====================================================================
// Reaktionsgeschwindigkeit: Marmor (CaCO₃) + Salzsäure → CO₂ wird im Kolbenprober aufgefangen.
// CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂.  V(CO₂) = n(CO₂) · Vm,  Vm = 22,414 L/mol · T/273,15 K (1013 hPa)
// Modell: Geschwindigkeit ∝ Oberfläche · c(HCl) · 2^((ϑ − 20 °C)/10 K)  (RGT-Regel als Faustregel)
// =====================================================================
const M_CACO3 = 100.09;
L.versuch({ id: 'reaktion', fach: 'chemie', bereich: 'Chemische Reaktionen', icon: '⏱️', titel: 'Reaktionsgeschwindigkeit', jg: '9–10',
  kurz: 'Marmor reagiert mit Salzsäure: Zerteilungsgrad, Konzentration und Temperatur verändern und das entstehende Gas messen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let zert = 'granulat', konz = 1, temp = 20, masse = 1, laeuft = false, t = 0, n = 0, n0 = 0, nHCl = 0, laeufe = [], akt = null, blasen = [], tempo = 5;
    const ZERT = { stueck: { name: 'ein Stück', A: 1 }, granulat: { name: 'Granulat', A: 3 }, pulver: { name: 'Pulver', A: 10 } };
    const V_HCL = 0.05, K0 = 4.2e-5; // 50 mL Salzsäure; Geschwindigkeitskonstante (Modell)
    const Vm = () => 22.414 * (temp + 273.15) / 273.15;          // L/mol
    const vCO2 = () => (n0 - n) * Vm() * 1000;                    // mL
    const vEnde = () => Math.min(n0, nHCl / 2) * Vm() * 1000;
    const start = () => { n0 = masse / M_CACO3; n = n0; nHCl = konz * V_HCL; t = 0; laeuft = true; akt = { name: `${ZERT[zert].name}, ${zk(konz, 1)} mol/L, ${temp} °C`, zert, konz, temp, masse, punkte: [[0, 0]] }; laeufe.push(akt); if (laeufe.length > 5) laeufe.shift(); };
    const rate = () => { const cH = (nHCl - 2 * (n0 - n)) / V_HCL; if (n <= 1e-9 || cH <= 1e-9) return 0; return K0 * ZERT[zert].A * Math.pow(n / n0, 2 / 3) * cH * Math.pow(2, (temp - 20) / 10); };
    const schritt = d => { const r = rate(); if (!r) { laeuft = false; return 0; } n = Math.max(0, n - r * d); if ((nHCl - 2 * (n0 - n)) <= 0) n = n0 - nHCl / 2; t += d; return r; };
    let aufz = 0, zeit = 0, schaum = 0, ziehM = null, geoR = null;
    const M = L.mal, perlen = M.blasen();
    // Marmor aus dem Wägeschälchen in den Kolben ziehen → Reaktion startet
    v.zeiger(C.cv, { down: p => { if (!laeuft && geoR && Math.hypot(p.x - geoR.schale[0], p.y - geoR.schale[1]) < 60) ziehM = { x: p.x, y: p.y }; },
      move: p => { if (ziehM) { ziehM.x = p.x; ziehM.y = p.y; } },
      up: p => { if (ziehM && Math.abs(p.x - geoR.fx) < 80 && p.y < geoR.oben + 120) { start(); v.aktualisiere(); } ziehM = null; } });
    v.loop(dt => {
      let r = 0;
      if (laeuft) { const ziel = dt * tempo; let k = Math.ceil(ziel / 0.05); while (k-- > 0) { r = schritt(ziel / Math.ceil(ziel / 0.05)); aufz += ziel / Math.ceil(ziel / 0.05); if (aufz >= 2) { aufz = 0; akt.punkte.push([+t.toFixed(1), +vCO2().toFixed(1)]); } }
        if (!laeuft || t > 1200) { laeuft = false; akt.punkte.push([+t.toFixed(1), +vCO2().toFixed(1)]); v.aktualisiere(); } }
      else r = 0;
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .86, { raum: true }), fx = W * .24, kb = Math.min(210, H * .34), kh = kb * 1.15, boden = tisch, oberfl = boden - kh * .68 * .36;
      geoR = { fx, oben: boden - kh, schale: [W * .24 + kb * .75, tisch - 12] };
      // Marmorstücke (schrumpfen mit dem Umsatz) und Gasblasen an ihrer Oberfläche
      const rest = n0 ? n / n0 : 1, z0 = ZERT[zert], anz = z0.A === 1 ? 1 : z0.A === 3 ? 9 : 60, gr = (z0.A === 1 ? 24 : z0.A === 3 ? 9 : 3.2) * Math.cbrt(Math.max(rest, 0.001));
      const rr = rate(), rnd = L.zufall(7), stuecke = []; if (n0 && rest > 0.002) for (let i = 0; i < anz; i++) stuecke.push([fx + (rnd() - .5) * kb * .62, boden - gr - 3 - rnd() * (anz > 10 ? 9 : 2)]);
      if (laeuft && stuecke.length) { const proS = rr * 6e4 * tempo; let nb = proS * dt; while (nb > 0) { if (Math.random() < nb) { const s0 = stuecke[Math.floor(Math.random() * stuecke.length)]; perlen.neu(s0[0] + (Math.random() - .5) * gr * 1.4, s0[1] - gr * .6, 1.5 + Math.random() * 2.5, 50 + Math.random() * 70); } nb -= 1; } }
      perlen.schritt(dt, oberfl); schaum = Math.max(0, Math.min(1, schaum + (rr * 3e4 * Math.min(tempo, 5) - schaum) * dt * 2));
      M.erlenmeyer(c, fx, boden, kb, kh, oberfl, L.dunkel() ? 'rgba(186,230,253,.22)' : 'rgba(224,242,254,.95)', { welle: .4 + schaum * 1.5, zeit, innen: () => {
        for (const [x, y] of stuecke) { c.fillStyle = 'rgba(60,70,80,.16)'; c.beginPath(); c.ellipse(x + gr * .15, y + gr * .82, gr * 1.05, Math.max(1, gr * .28), 0, 0, 7); c.fill(); /* Kontaktschatten am Kolbenboden */
          const g = c.createRadialGradient(x - gr * .35, y - gr * .4, gr * .08, x, y, gr * 1.05); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#eeebe7'); g.addColorStop(1, '#b8b1aa'); c.fillStyle = g; /* Marmor (Calciumcarbonat) ist weiß, auch als Pulver */ c.beginPath(); if (z0.A === 10) c.arc(x, y, gr, 0, 7); else { for (let a = 0; a < 6.3; a += .9) { const r2 = gr * (.8 + .2 * Math.sin(a * 3 + x)); c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } c.closePath(); } c.fill(); }
        perlen.zeichne(c);
        if (schaum > .05) for (let i = 0; i < 40 * schaum; i++) { const x = fx + ((i * 37) % 100 - 50) / 100 * kb * .6, y = oberfl - 2 + Math.sin(i + zeit * 4) * 2; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x, y, 3 + (i % 3), 0, 7); c.fill(); } } });
      // Gummistopfen, Glasrohr, Kolbenprober (0–300 mL) am Stativ
      const st = boden - kh, px = W * .46, ph = 40, pl = Math.min(W * .27, 300), py = Math.max(70, st - 150);
      { /* durchbohrter Gummistopfen (konisch, matt), darin das gewinkelte Glasrohr: außen Glaskante, innen heller Kanal, Glanzlinie */
        const rohr = () => { c.beginPath(); c.moveTo(fx, st + 16); c.lineTo(fx, py + ph / 2 + 9); c.quadraticCurveTo(fx, py + ph / 2, fx + 9, py + ph / 2); c.lineTo(px, py + ph / 2); };
        c.lineJoin = 'round'; rohr(); c.strokeStyle = M.kante(); c.lineWidth = 8; c.stroke(); rohr(); c.strokeStyle = L.dunkel() ? '#33404f' : '#e9f2f9'; c.lineWidth = 5.4; c.stroke(); rohr(); c.strokeStyle = L.dunkel() ? 'rgba(170,205,230,.3)' : 'rgba(150,185,212,.5)'; c.lineWidth = 2.6; c.stroke();
        c.save(); c.translate(-1.6, -1.6); rohr(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.stroke(); c.restore();
        const sg = c.createLinearGradient(fx - kb * .17, 0, fx + kb * .17, 0); sg.addColorStop(0, '#4a1a0a'); sg.addColorStop(.28, '#b0522c'); sg.addColorStop(.5, '#8f3d1e'); sg.addColorStop(1, '#3a1307');
        c.fillStyle = sg; c.beginPath(); c.moveTo(fx - kb * .17, st - 16); c.lineTo(fx + kb * .17, st - 16); c.lineTo(fx + kb * .14, st + 10); c.lineTo(fx - kb * .14, st + 10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,8,2,.7)'; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.ellipse(fx, st - 16, kb * .17, 3.2, 0, 0, 7); c.fillStyle = '#a04a28'; c.fill(); c.stroke(); c.fillStyle = 'rgba(20,6,2,.7)'; c.beginPath(); c.ellipse(fx, st - 16, 5, 1.6, 0, 0, 7); c.fill();
        rohr(); c.save(); c.beginPath(); c.rect(fx - 8, py, 16, st - 17 - py); c.clip(); rohr(); c.strokeStyle = M.kante(); c.lineWidth = 8; c.stroke(); rohr(); c.strokeStyle = L.dunkel() ? '#33404f' : '#e9f2f9'; c.lineWidth = 5.4; c.stroke(); c.translate(-1.6, 0); rohr(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.stroke(); c.restore(); }
      const sxK = px + pl * .55; M.stativ(c, sxK, tisch, tisch - py + 10, py + ph / 2, sxK); // Stange hinter dem Kolbenprober, Muffe auf Höhe der Klemme
      const vol = vCO2(), kx = px + L.clamp(vol / 300, 0, 1) * pl * .92;
      M.glas(c, k2 => { k2.beginPath(); k2.rect(px, py, pl, ph); }, { x: px, y: py, w: pl, h: ph }, () => { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(px, py, kx - px, ph); });
      // Glaskolben (eingeschliffen) mit Stange und Griff: Das Gas schiebt ihn nach rechts aus dem Zylinder heraus
      const kg = c.createLinearGradient(0, py, 0, py + ph); kg.addColorStop(0, '#e2e8f0'); kg.addColorStop(.5, '#f8fafc'); kg.addColorStop(1, '#94a3b8'); c.fillStyle = kg; c.fillRect(kx, py + 3, pl + 4, ph - 6); c.strokeStyle = 'rgba(71,85,105,.6)'; c.lineWidth = 1; c.strokeRect(kx, py + 3, pl + 4, ph - 6);
      c.fillStyle = 'rgba(100,116,139,.5)'; c.fillRect(kx, py + 3, 4, ph - 6); const kEnde = kx + pl + 4; c.fillStyle = '#475569'; L.rr(c, kEnde, py - 4, 12, ph + 8, 4); c.fill();
      c.fillStyle = 'rgba(148,163,184,.9)'; c.fillRect(px + pl - 3, py - 3, 5, ph + 6); // Zylinderende (Rand)
      klemmeBacken(c, sxK, py + ph / 2, ph, true);
      c.font = '11px Segoe UI'; c.fillStyle = ink; c.textAlign = 'center'; c.strokeStyle = ink; c.lineWidth = 1;
      for (let m = 0; m <= 300; m += 10) { const x = px + m / 300 * pl * .92; c.beginPath(); c.moveTo(x, py); c.lineTo(x, py + (m % 50 ? 5 : 10)); c.stroke(); if (m % 50 === 0) c.fillText(m, x, py - 6); }
      c.fillText('Kolbenprober (mL)', px + pl * .46, py - 22);
      // Stoppuhr und Messwert
      { /* Labor-Stoppuhr: Kunststoffgehäuse mit Fase, Drücker oben, Öse für das Band, LCD mit Segmenthintergrund; darunter das Gasvolumen */
        const ux = Math.min(W - 110, px + pl * .2), uy = tisch - 120; M.schatten(c, ux, tisch + 2, 150, 6);
        for (const [dx, f] of [[-44, '#9ca3af'], [44, '#dc2626']]) { const dg = c.createLinearGradient(ux + dx - 9, 0, ux + dx + 9, 0); dg.addColorStop(0, '#1f2937'); dg.addColorStop(.4, f); dg.addColorStop(1, '#111827'); c.fillStyle = dg; L.rr(c, ux + dx - 9, uy - 9, 18, 12, 3); c.fill(); }
        c.strokeStyle = '#4b5563'; c.lineWidth = 4; c.beginPath(); c.arc(ux, uy - 6, 8, Math.PI, 2 * Math.PI); c.stroke(); /* Öse */
        const hg = c.createLinearGradient(0, uy, 0, uy + 108); hg.addColorStop(0, '#3b4656'); hg.addColorStop(.08, '#273142'); hg.addColorStop(.85, '#172030'); hg.addColorStop(1, '#0c121c'); c.fillStyle = hg; L.rr(c, ux - 80, uy, 160, 108, 20); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
        const sg = c.createLinearGradient(ux - 80, 0, ux + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,.1)'); sg.addColorStop(.25, 'rgba(255,255,255,0)'); sg.addColorStop(.8, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = sg; L.rr(c, ux - 80, uy, 160, 108, 20); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(ux - 62, uy + 1.2, 124, 1.3);
        c.fillStyle = '#05080c'; L.rr(c, ux - 70, uy + 10, 140, 52, 10); c.fill(); const lg = c.createLinearGradient(0, uy + 14, 0, uy + 58); lg.addColorStop(0, '#86c9a4'); lg.addColorStop(.18, '#b9ecd0'); lg.addColorStop(1, '#a2dcbc'); c.fillStyle = lg; L.rr(c, ux - 66, uy + 14, 132, 44, 7); c.fill();
        const uz = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; c.fillStyle = 'rgba(6,78,59,.12)'; c.font = '700 30px Consolas, monospace'; c.fillText(uz.replace(/[0-9]/g, '8'), ux, uy + 47); c.fillStyle = '#064e3b'; c.fillText(uz, ux, uy + 47); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(ux - 62, uy + 16, 124, 2);
        c.fillStyle = '#f8fafc'; c.font = '700 17px Segoe UI'; c.fillText(`CO₂: ${zk(vol, 0)} mL`, ux, uy + 88); }
      // Wägeschälchen mit Marmor (zum Hineinziehen)
      const marmor = (x, y, r, s) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#e7e5e4'); g.addColorStop(1, '#a8a29e'); c.fillStyle = g; c.beginPath(); for (let a = 0; a < 6.3; a += .7) { const r2 = r * (.82 + .18 * Math.sin(a * 3 + s)); c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2 * .85); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,113,108,.55)'; c.lineWidth = .7; c.stroke();
        if (r > 5) { c.strokeStyle = 'rgba(150,140,130,.35)'; c.beginPath(); c.moveTo(x - r * .5, y - r * .1); c.quadraticCurveTo(x, y + r * .2, x + r * .45, y - r * .3); c.stroke(); } }; /* Marmor: weiß mit feiner Äderung */
      const [sx, sy] = geoR.schale; if (!laeuft) { M.schatten(c, sx, sy + 4, 96, 4, .25); const wg = c.createLinearGradient(sx - 42, 0, sx + 42, 0); wg.addColorStop(0, '#cbd5e1'); wg.addColorStop(.3, '#ffffff'); wg.addColorStop(1, '#b6c2cf'); c.fillStyle = wg; c.beginPath(); c.moveTo(sx - 42, sy - 5); c.lineTo(sx - 34, sy + 4); c.lineTo(sx + 34, sy + 4); c.lineTo(sx + 42, sy - 5); c.closePath(); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.ellipse(sx, sy - 5, 42, 6, 0, 0, 7); c.fillStyle = '#eef2f6'; c.fill(); c.stroke(); /* Wägeschälchen aus Kunststoff */
        if (!ziehM && z0.A === 10) { /* Marmorpulver: flacher, weißer Kegel mit Licht von oben links und feiner Körnung */
          const hg = c.createLinearGradient(sx - 26, sy - 20, sx + 22, sy - 4); hg.addColorStop(0, '#ffffff'); hg.addColorStop(.45, '#f1eeea'); hg.addColorStop(1, '#bdb6af'); c.fillStyle = hg; c.beginPath(); c.moveTo(sx - 28, sy - 6); c.quadraticCurveTo(sx - 12, sy - 21, sx - 2, sy - 22); c.quadraticCurveTo(sx + 10, sy - 21, sx + 28, sy - 6); c.quadraticCurveTo(sx, sy - 2, sx - 28, sy - 6); c.fill(); c.strokeStyle = 'rgba(120,113,108,.35)'; c.lineWidth = .7; c.stroke();
          const rk = L.zufall(3); for (let i = 0; i < 40; i++) { const a = rk() * 2 - 1, gx = sx + a * 24, gy = sy - 7 - (1 - Math.abs(a)) * 13 * rk(); c.fillStyle = rk() < .5 ? 'rgba(150,140,130,.35)' : 'rgba(255,255,255,.9)'; c.fillRect(gx, gy, 1.2, 1.2); } }
        else if (!ziehM) for (let i = 0; i < Math.min(anz, 9); i++) marmor(sx - 18 + (i % 5) * 9, sy - 9 - Math.floor(i / 5) * 6, z0.A === 1 ? 14 : 6, i);
        c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText(`${zk(masse, 1)} g Marmor`, sx + 10, sy - 44); c.fillText('in den Kolben ziehen', sx + 10, sy - 30); }
      if (ziehM) marmor(ziehM.x, ziehM.y, 14, 1);
      c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText(`50 mL Salzsäure, ${zk(konz, 1)} mol/L, ${temp} °C`, fx, tisch + 22);
    });
    v.regler.append(v.titel('Marmor'), v.wahl(Object.entries(ZERT).map(([k, Z]) => [k, Z.name]), zert, w => { zert = w; }),
      v.slider({ label: 'Masse Marmor', min: 0.5, max: 1.1, step: 0.1, wert: masse, einheit: 'g', format: x => zk(x, 1), onInput: x => { masse = x; } }),
      v.titel('Salzsäure (50 mL)'), v.wahl([[0.5, '0,5 mol/L'], [1, '1 mol/L'], [2, '2 mol/L']], konz, w => { konz = w; }),
      v.slider({ label: 'Temperatur', min: 10, max: 50, step: 5, wert: temp, einheit: '°C', onInput: x => { temp = x; } }),
      v.titel('Zeit'), v.wahl([[1, 'Echtzeit'], [5, '5× schneller'], [20, '20× schneller']], tempo, w => { tempo = w; }),
      h('div', { class: 'reihe' }, v.knopf('▶ Marmor in die Säure', () => start(), 'prim'), v.knopf('Messungen löschen', () => { laeufe = []; laeuft = false; n0 = n = 0; t = 0; })),
      v.text('Den Marmor kann man auch direkt aus dem Wägeschälchen in den Kolben ziehen. Das Gas wird im Kolbenprober aufgefangen. Die App merkt sich die letzten 5 Versuche.'));
    v.schritte([
      { text: 'Starte mit <b>Granulat</b>, <b>1 mol/L</b> und <b>20 °C</b>: ▶ Marmor in die Säure.', ziel: 'Versuch mit Granulat, 1 mol/L, 20 °C.', pruef: () => laeufe.some(l => l.zert === 'granulat' && l.konz === 1 && l.temp === 20) },
      { text: 'Ändere <b>nur den Zerteilungsgrad</b> (Pulver) und starte erneut. Alles andere bleibt gleich!', ziel: 'Versuch mit Pulver, 1 mol/L, 20 °C.', pruef: () => laeufe.some(l => l.zert === 'pulver' && l.konz === 1 && l.temp === 20), tipp: 'Bei einem fairen Vergleich ändert man immer nur eine Größe.' },
      { text: 'Ändere <b>nur die Temperatur</b> auf 40 °C (wieder Granulat, 1 mol/L).', ziel: 'Versuch mit Granulat, 1 mol/L, 40 °C.', pruef: () => laeufe.some(l => l.zert === 'granulat' && l.konz === 1 && l.temp === 40) },
      { text: 'Ändere <b>nur die Konzentration</b> auf 2 mol/L (Granulat, 20 °C).', ziel: 'Versuch mit Granulat, 2 mol/L, 20 °C.', pruef: () => laeufe.some(l => l.zert === 'granulat' && l.konz === 2 && l.temp === 20) },
      { text: 'Öffne die <b>📊 Auswertung</b>: Welche Kurve steigt am steilsten? Warum endet (fast) jede Kurve beim gleichen Volumen?' }
    ]);
    v.live = true;
    v.auswertung(() => {
      const fb = ['#2563eb', '#ef4444', '#16a34a', '#f59e0b', '#7c3aed'], out = [];
      if (laeufe.length) {
        out.push(v.diagramm({ xLabel: 'Zeit in s', yLabel: 'Volumen CO₂ in mL', xmin: 0, ymin: 0, reihen: laeufe.map((l, i) => ({ name: l.name, farbe: fb[i], punkte: l.punkte })) }));
        const bei = (l, s) => { const p = l.punkte; for (let i = 1; i < p.length; i++) if (p[i][0] >= s) { const [t0, v0] = p[i - 1], [t1, v1] = p[i]; return v0 + (v1 - v0) * (s - t0) / (t1 - t0 || 1); } return p.at(-1)[1]; };
        out.push(v.tabelle(['Versuch', 'V nach 30 s', 'V nach 60 s', 'Ende'], laeufe.map(l => [l.name, zk(bei(l, 30), 0) + ' mL', zk(bei(l, 60), 0) + ' mL', zk(l.punkte.at(-1)[1], 0) + ' mL'])));
      } else out.push(v.text('Noch keine Messung.'));
      const nn = masse / M_CACO3;
      out.push(v.merke('Rechnung Endvolumen:', `n(CaCO₃) = ${zk(masse, 1)} g : 100,09 g/mol = ${z(nn * 1000, 2)} mmol → genauso viel CO₂. V = n · Vm = ${z(nn * 1000, 2)} mmol · ${z(Vm(), 1)} L/mol ≈ ${zk(nn * Vm() * 1000, 0)} mL (bei ${temp} °C). Ist zu wenig Säure da, entsteht weniger Gas: n(CO₂) = n(HCl) : 2.`),
        v.merke('Merke:', 'Die Reaktion läuft schneller bei größerer Oberfläche (feiner zerteilt), höherer Konzentration und höherer Temperatur. Die Menge des Gases hängt nur von der Stoffmenge der Ausgangsstoffe ab, nicht von der Geschwindigkeit.'),
        v.merke('Erklärung (Teilchenmodell):', 'Reaktionen passieren, wenn Teilchen wirksam zusammenstoßen. Mehr Oberfläche und mehr Säureteilchen pro Volumen → mehr Zusammenstöße. Höhere Temperatur → schnellere Teilchen, häufigere und heftigere Stöße. Faustregel (RGT-Regel): 10 °C wärmer → etwa doppelt so schnell.'),
        v.merke('Reaktionsgleichung:', 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂'));
      return out;
    });
    v.intern = { lauf: (zz, kk, tt, mm) => { zert = zz; konz = kk; temp = tt; masse = mm; start(); while (laeuft && t < 3000) { schritt(0.05); } laeuft = false; return { t, V: vCO2(), ende: vEnde() }; },
      verlauf: (zz, kk, tt, mm, s) => { zert = zz; konz = kk; temp = tt; masse = mm; start(); while (laeuft && t < s) schritt(0.05); laeuft = false; return vCO2(); } }; // für Tests
  }
});
})();
