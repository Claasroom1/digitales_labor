// Digitales Labor – Physik: Elektromagnet, Induktion & Generator, Dichte & Auftrieb
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
const PG = L.pg;
const met = (c, x, y, w, hh, r = 3, a = '#6b7685', b = '#d5dce4', d = '#5c6673') => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(.45, b); g.addColorStop(1, d); c.fillStyle = g; L.rr(c, x, y, w, hh, r); c.fill(); };
// Laborkabel mit 4-mm-Steckern (Gerätebaukasten); durch = Durchhang, o = weitere Optionen von L.pg.kabel
const kabel = (c, x1, y1, x2, y2, farbe, durch = 40, o = {}) => PG.kabel(c, x1, y1, x2, y2, farbe, Object.assign({ hang: durch * .4 }, o));
// Netzgerät mit Anzeige, Drehknopf und Netzschalter; liefert Lage der Bedienteile
const netzgeraet = (c, x, y, w, hh, an, anzeige, knopfWert, titel) => { const r = PG.netzgeraet(c, x, y, w, hh, { U: anzeige, an, knopf: -Math.PI * .75 + knopfWert * Math.PI * 1.5, label: 'Gleichstrom ⎓' });
  c.fillStyle = L.farbe('muted'); c.font = '11px Segoe UI'; c.textAlign = 'center'; c.fillText(titel, x + w / 2, y + hh + 20);
  return { knopf: r.knopf, schalter: [r.schalter[0] + r.schalter[2] / 2, r.schalter[1] + r.schalter[3] / 2], plus: r.plus, minus: r.minus }; };
// Büroklammer aus Stahldraht (drei ineinanderliegende Bögen), mit Glanzlicht
const klammer = (c, x, y, w, winkel = 0) => { c.save(); c.translate(x, y); c.rotate(winkel); c.lineCap = 'round'; c.lineJoin = 'round';
  const draht = () => { c.beginPath(); c.moveTo(-w * .3, -w * .15); c.lineTo(w * .35, -w * .15); c.arc(w * .35, 0, w * .15, -Math.PI / 2, Math.PI / 2); c.lineTo(-w * .35, w * .15); c.arc(-w * .35, w * .03, w * .12, Math.PI / 2, Math.PI * 1.5); c.lineTo(w * .28, -w * .09); c.arc(w * .28, 0, w * .09, -Math.PI / 2, Math.PI / 2); c.lineTo(-w * .2, w * .09); };
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2.2; c.translate(.8, 1.2); draht(); c.stroke(); c.translate(-.8, -1.2);
  c.strokeStyle = '#7b8794'; c.lineWidth = 1.9; draht(); c.stroke(); c.strokeStyle = '#eef2f6'; c.lineWidth = .8; c.translate(-.2, -.4); draht(); c.stroke(); c.restore(); };
// Eisenkern (Weicheisen): stehend oder liegend, mit Stirnfläche
const eisenkern = (c, x, y, lang, liegend, d = 20) => { if (liegend) { M.schatten(c, x, y + d / 2 + 2, lang * 1.05, 4, .3); c.fillStyle = PG.verlauf(c, 0, y - d / 2, 0, y + d / 2, PG.EISEN); L.rr(c, x - lang / 2, y - d / 2, lang, d, 3); c.fill(); c.fillStyle = '#8b939e'; c.beginPath(); c.ellipse(x + lang / 2 - 2, y, 3, d / 2 - 1, 0, 0, 7); c.fill(); }
  else { c.fillStyle = PG.verlauf(c, x - d / 2, 0, x + d / 2, 0, PG.EISEN); L.rr(c, x - d / 2, y, d, lang, 3); c.fill(); c.fillStyle = '#8b939e'; c.beginPath(); c.ellipse(x, y + 2, d / 2 - 1, 3, 0, 0, 7); c.fill(); } };
// Kompass: Messinggehäuse, Skalenblatt, rot-weiße Nadel auf einer Spitze, Glas
const kompass = (c, x, y, r, winkel) => { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 1.5, y + 2.5, r + 1, 0, 7); c.fill();
  c.fillStyle = PG.verlauf(c, x - r, y - r, x + r, y + r, ['#f7e6a6', '#b08d2e', '#6f4f0e']); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = PG.verlauf(c, 0, y - r, 0, y + r, ['#ffffff', '#e9edf1']); c.beginPath(); c.arc(x, y, r * .84, 0, 7); c.fill();
  c.strokeStyle = '#334155'; c.lineWidth = 1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, l = i % 4 ? .1 : .2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); c.lineTo(x + Math.cos(a) * r * (.8 - l), y + Math.sin(a) * r * (.8 - l)); c.stroke(); }
  c.save(); c.translate(x, y); c.rotate(winkel); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(r * .74, 2); c.lineTo(0, -r * .16 + 2); c.lineTo(-r * .74, 2); c.lineTo(0, r * .16 + 2); c.fill();
  c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(r * .76, 0); c.lineTo(0, -r * .17); c.lineTo(0, r * .17); c.fill(); c.fillStyle = '#f87171'; c.beginPath(); c.moveTo(r * .76, 0); c.lineTo(0, -r * .17); c.lineTo(0, 0); c.fill();
  c.fillStyle = '#64748b'; c.beginPath(); c.moveTo(-r * .76, 0); c.lineTo(0, -r * .17); c.lineTo(0, r * .17); c.fill(); c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(-r * .76, 0); c.lineTo(0, -r * .17); c.lineTo(0, 0); c.fill(); c.restore();
  PG.kugel(c, x, y, r * .12, '#f7e6a6', '#6f4f0e'); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(x, y, r * .84, Math.PI * 1.05, Math.PI * 1.75); c.arc(x, y + r * .5, r * .9, Math.PI * 1.62, Math.PI * 1.2, true); c.fill(); };
// Stabmagnet (lackiert: Nordpol rot, Südpol grün) mit Kantenlicht; liegt waagerecht, winkel dreht ihn
const stabmagnetPG = (c, x, y, l, hh, winkel, nRechts, schatten = true) => { c.save(); c.translate(x, y); c.rotate(winkel); if (schatten) M.schatten(c, 0, hh / 2 + 6, l, 4, .25);
  const teil = (x0, f) => { c.fillStyle = PG.verlauf(c, 0, -hh / 2, 0, hh / 2, [PG.ton(f, .38), f, PG.ton(f, -.12), PG.ton(f, -.42)]); c.fillRect(x0, -hh / 2, l / 2, hh); };
  c.save(); L.rr(c, -l / 2, -hh / 2, l, hh, 3); c.clip(); teil(-l / 2, nRechts ? '#16a34a' : '#dc2626'); teil(0, nRechts ? '#dc2626' : '#16a34a'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-l / 2, -hh / 2 + 1.5, l, hh * .1); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-.6, -hh / 2, 1.2, hh); c.restore();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.font = `800 ${Math.round(hh * .56)}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nRechts ? 'S' : 'N', -l / 4 + 1, 2); c.fillText(nRechts ? 'N' : 'S', l / 4 + 1, 2); c.fillStyle = '#fff'; c.fillText(nRechts ? 'S' : 'N', -l / 4, 1); c.fillText(nRechts ? 'N' : 'S', l / 4, 1); c.textBaseline = 'alphabetic'; c.restore(); };
const MU0 = 4e-7 * Math.PI;

// =====================================================================
// Elektromagnet: Spule (200/400/800 Windungen, 8 cm lang) mit/ohne Eisenkern.
// Ohne Kern: B = µ0·N·I/l. Mit Weicheisenkern: B = 1,6 T · tanh(N·I / 1200 A) (Sättigung).
// Haltekraft ∝ B² → Anzahl gehaltener Büroklammern (Modell, höchstens 24).
// =====================================================================
L.versuch({ id: 'elektromagnet', fach: 'physik', bereich: 'Magnetismus', icon: '🧲', titel: 'Elektromagnet', jg: '7–9',
  kurz: 'Spule mit Strom: Büroklammern anheben, Eisenkern einschieben, Stromstärke und Windungszahl ändern, umpolen. Kompassnadeln und Eisenfeilspäne zeigen das Magnetfeld.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let N = 400, I = 1, an = false, pol = 1, kern = false, feld = false, zeit = 0, ziehK = null, knopfZug = null, ger = null, stromAnz = 'aus';
    const messungen = new Map(), gesehenI = new Set(), gesehenN = new Set(); let umgepolt = false;
    const B = () => { if (!an || I <= 0) return 0; const NI = N * I; return kern ? 1.6 * Math.tanh(NI / 1200) : MU0 * NI / 0.08; };
    const anzahl = () => Math.min(24, Math.floor(30 * (B() / 1.6) ** 2));
    let haengend = [], fallend = [], nadeln = [{ w: 0, om: 0 }, { w: 0, om: 0 }, { w: Math.PI, om: 0 }, { w: Math.PI, om: 0 }];
    const geo = () => { const ty = Math.round(C.h * .86), cx = C.w * .36, wc = 86, hc = Math.min(200, C.h * .3), unten = ty - Math.max(150, C.h * .22), oben = unten - hc, kx = kern ? cx : C.w * .62, ko = kern ? oben - 30 : ty - 40;
      return { ty, cx, wc, hc, oben, unten, kern: { x: kx, y: ko, lang: kern ? hc + 36 : 0 }, ng: { x: C.w * .72, y: ty - 130, w: 190, h: 126 } }; };
    // Feld der Spule als Dipol: zwei „Pole“ an den Enden des Kerns bzw. der Spule
    const feldBei = (G, x, y) => { const s = B() * pol, pN = { x: G.cx, y: G.oben - (kern ? 30 : 0) }, pS = { x: G.cx, y: G.unten + (kern ? 6 : 0) }; let bx = 0, by = 0;
      for (const [p, q] of [[pN, s], [pS, -s]]) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + 400, r = Math.sqrt(r2); bx += q * dx / (r2 * r); by += q * dy / (r2 * r); } return [bx * 1e4, by * 1e4]; };
    v.zeiger(C.cv, {
      down: p => { const G = geo(); if (ger) { if (Math.hypot(p.x - ger.schalter[0], p.y - ger.schalter[1]) < 22) { an = !an; v.aktualisiere(); return; } if (Math.hypot(p.x - ger.knopf[0], p.y - ger.knopf[1]) < 24) { knopfZug = { y: p.y, x: p.x, I }; return; } }
        const k = G.kern; if (kern ? (Math.abs(p.x - k.x) < 16 && p.y > G.oben - 34 && p.y < G.unten + 10) : (Math.abs(p.y - (G.ty - 12)) < 18 && Math.abs(p.x - k.x) < G.hc / 2 + 30)) ziehK = { x: p.x, y: p.y }; },
      move: p => { if (knopfZug) { I = L.clamp(Math.round((knopfZug.I + (p.x - knopfZug.x - (p.y - knopfZug.y)) / 120) * 10) / 10, 0, 2); iSl.setze(I); v.aktualisiere(); } else if (ziehK) { ziehK.x = p.x; ziehK.y = p.y; } },
      up: p => { if (ziehK) { const G = geo(); const naheSpule = Math.abs(p.x - G.cx) < G.wc && p.y > G.oben - 80 && p.y < G.unten + 20; if (naheSpule !== kern && (kern ? !naheSpule && Math.hypot(p.x - G.cx, p.y - (G.oben + G.unten) / 2) > 60 : naheSpule)) { kern = !kern; L.toast(kern ? 'Eisenkern in der Spule' : 'Eisenkern herausgenommen'); } ziehK = null; v.aktualisiere(); } knopfZug = null; } });
    v.loop(dt => { zeit += dt; const G = geo(), W = C.w, ty = M.labor(c, W, C.h, .86, { raum: true }), n = anzahl(), bnow = B();
      if (an && I > 0) { gesehenI.add(kern + ':' + I); gesehenN.add(kern + ':' + N); }
      // Büroklammern: zur Spule fliegen bzw. herabfallen
      while (haengend.length < n) haengend.push({ t: 0, sx: G.cx + (Math.random() - .5) * 70, sy: ty - 6 - Math.random() * 6 });
      while (haengend.length > n) { const k = haengend.pop(); fallend.push({ x: k.x || G.cx, y: k.y || G.unten, vy: 0, vx: (Math.random() - .5) * 60, w: Math.random() * 3, om: (Math.random() - .5) * 8 }); }
      // Laborstativ mit Spule
      PG.stativ(c, G.cx - 150, ty, ty - G.oben + 76, { arm: { y: G.oben - 50, bis: G.cx + 16 } });
      PG.stab(c, G.cx - 5, G.oben - 47, 10, 40, PG.EISEN); c.fillStyle = '#20262e'; L.rr(c, G.cx - 13, G.oben - 13, 26, 8, 2); c.fill(); /* Halter der Spule */
      // Eisenfeilspäne (auf einer Glasplatte vor der Spule gedacht)
      if (feld && bnow > 0) { const max = Math.hypot(...feldBei(G, G.cx + 60, (G.oben + G.unten) / 2)) * 4; c.strokeStyle = L.dunkel() ? 'rgba(210,215,225,.75)' : 'rgba(40,45,55,.75)'; c.lineWidth = 1.3;
        for (let y = G.oben - 150; y < ty - 10; y += 11) for (let x = G.cx - 260; x < G.cx + 260; x += 11) { if (Math.abs(x - G.cx) < G.wc / 2 + 6 && y > G.oben - 34 && y < G.unten + 8) continue;
          const jx = x + ((x * 7 + y * 13) % 5), jy = y + ((x * 11 + y * 3) % 5), [bx, by] = feldBei(G, jx, jy), b = Math.hypot(bx, by); if (b / max < .05 + ((x * 31 + y * 17) % 10) / 60) continue; const l = 4.5, ux = bx / b, uy = by / b;
          c.beginPath(); c.moveTo(jx - ux * l, jy - uy * l); c.lineTo(jx + ux * l, jy + uy * l); c.stroke(); } }
      // Spulenkörper mit Kupferwicklung
      const wn = Math.round(8 + N / 40), buO = [G.cx + G.wc / 2 + 2, G.oben + 1], buU = [G.cx + G.wc / 2 + 2, G.unten - 1];
      PG.spule(c, G.cx, (G.oben + G.unten) / 2, G.wc + 16, G.hc + 12, { lagen: Math.round(18 + N / 16) }); PG.buchse(c, buO[0], buO[1], 5.5, '#475569'); PG.buchse(c, buU[0], buU[1], 5.5, '#475569');
      const wdgSchild = () => { c.fillStyle = '#f8fafc'; L.rr(c, G.cx - 34, (G.oben + G.unten) / 2 - 12, 68, 24, 4); c.fill(); c.fillStyle = '#111827'; c.font = '700 12px Segoe UI'; c.textAlign = 'center'; c.fillText(N + ' Wdg.', G.cx, (G.oben + G.unten) / 2 + 4); }; // wird nach dem Eisenkern gezeichnet
      // Stromrichtung in den vorderen Windungen: Wicklung so, dass bei „pol > 0“ oben der Nordpol entsteht (Rechte-Faust-Regel: Finger in technischer Stromrichtung, Daumen zeigt zum Nordpol)
      if (stromAnz !== 'aus' && an && I > 0) { const tech = pol > 0 ? 1 : -1, ri = stromAnz === 'technisch' ? tech : -tech, farbe = stromAnz === 'technisch' ? '#dc2626' : '#2563eb', ph = (zeit * 40 * ri) % 24;
        for (let i = 0; i < wn; i += Math.max(2, Math.round(wn / 7))) { const y = G.oben + 3 + (i + .5) * (G.hc - 6) / wn; if (Math.abs(y - (G.oben + G.unten) / 2) < 16) continue; c.save(); c.beginPath(); c.rect(G.cx - G.wc / 2, y - 6, G.wc, 12); c.clip();
          for (let x = G.cx - G.wc / 2 - 24 + ph; x < G.cx + G.wc / 2 + 24; x += 24) L.pfeil(c, x - ri * 7, y, x + ri * 7, y, farbe, 2.5, 7); c.restore(); }
        c.fillStyle = farbe; c.font = '700 14px Segoe UI'; c.textAlign = 'left'; c.fillText(stromAnz === 'technisch' ? 'Pfeile in der Spule: technische Stromrichtung (+ → −)' : 'Pfeile in der Spule: Elektronen (− → +)', 20, 82);
        if (stromAnz === 'technisch') { c.globalAlpha = .85; L.pfeil(c, G.cx - G.wc / 2 - 22, pol > 0 ? G.unten - 10 : G.oben + 10, G.cx - G.wc / 2 - 22, pol > 0 ? G.oben + 10 : G.unten - 10, '#7c3aed', 4, 12); c.globalAlpha = 1; c.fillStyle = '#7c3aed'; c.textAlign = 'right'; c.fillText('Daumen → N', G.cx - G.wc / 2 - 30, (G.oben + G.unten) / 2 + 4); } }
      // Eisenkern (in der Spule oder auf dem Tisch / in der Hand)
      const kernZeichnen = (x, y, lang, liegend) => eisenkern(c, x, y, lang, liegend, liegend ? 18 : 22);
      if (kern && !ziehK) kernZeichnen(G.cx, G.oben - 30, G.hc + 36, false);
      if (!kern && !ziehK) { kernZeichnen(G.kern.x, ty - 12, G.hc + 36, true); c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Eisenkern (in die Spule ziehen)', G.kern.x, ty + 18); }
      if (ziehK) kernZeichnen(ziehK.x, ziehK.y - (G.hc + 36) / 2, G.hc + 36, false);
      wdgSchild();
      // Pole
      if (bnow > 0) { const nOben = pol > 0, yo = G.oben - (kern ? 36 : 14), yu = G.unten + (kern ? 14 : 18); c.font = '700 15px Segoe UI'; c.textAlign = 'left';
        c.fillStyle = nOben ? '#dc2626' : '#16a34a'; c.fillText(nOben ? 'N' : 'S', G.cx + G.wc / 2 + 12, yo + 5); c.fillStyle = nOben ? '#16a34a' : '#dc2626'; c.fillText(nOben ? 'S' : 'N', G.cx + G.wc / 2 + 12, yu + 5); }
      // Haufen Büroklammern
      const hr = L.zufall(7); for (let i = 0; i < 30 - haengend.length; i++) klammer(c, G.cx + (hr() - .5) * 110, ty - 4 - hr() * 10, 26, hr() * 3);
      // hängende Kette (schwingt leicht)
      const kUnten = kern ? G.unten + 6 : G.unten + 4; haengend.forEach((k, i) => { const strang = i % 4, glied = Math.floor(i / 4), zx = G.cx + (strang - 1.5) * 13 + Math.sin(zeit * 2.2 + strang) * glied * 1.6, zy = kUnten + 12 + glied * 21;
        k.t = Math.min(1, k.t + dt * 3); const e = 1 - (1 - k.t) ** 3; k.x = k.sx + (zx - k.sx) * e; k.y = k.sy + (zy - k.sy) * e; klammer(c, k.x, k.y, 24, Math.PI / 2 + Math.sin(zeit * 2.2 + strang) * .08); });
      fallend.forEach(k => { k.vy += 1400 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.w += k.om * dt; if (k.y > ty - 6) { k.y = ty - 6; k.vy *= -.25; k.vx *= .6; k.om *= .5; } klammer(c, k.x, k.y, 24, k.w); }); fallend = fallend.filter(k => Math.abs(k.vy) > 30 || k.y < ty - 7);
      // Kompassnadeln links und rechts
      /* Feld am Kompass in Tesla: Dipolrichtung aus feldBei, Betrag ≈ 0,03 · B in der Spule (Kompass rund 6 cm neben dem Spulenende; ohne Kern 400 Wdg./1 A: ≈ 2·10⁻⁴ T, mit Kern ≈ 1,5·10⁻² T);
         dazu das Erdmagnetfeld (Horizontalanteil 2·10⁻⁵ T, im Bild nach rechts). Früher war der Spulenanteil um Größenordnungen zu klein – die Nadeln zeigten immer nach rechts. */
      const fRef = Math.hypot(...feldBei(G, G.cx + 150, G.oben + 20)) || 1, BE = 2e-5;
      [[G.cx - 150, G.oben + 20], [G.cx + 150, G.oben + 20], [G.cx - 150, G.unten - 10], [G.cx + 150, G.unten - 10]].forEach(([x, y], i) => { const nd = nadeln[i], [fx, fy] = feldBei(G, x, y), f = .03 * bnow / fRef, bx = fx * f + BE, by = fy * f, ziel = Math.atan2(by, bx), st = 6 + 34 * Math.min(1, Math.hypot(bx, by) / 1e-4);
        nd.om += (-st * Math.sin(nd.w - ziel) - 2.2 * nd.om) * dt; nd.w += nd.om * dt;
        kompass(c, x, y, 25, nd.w); });
      // Netzgerät + Kabel
      ger = netzgeraet(c, G.ng.x, G.ng.y, G.ng.w, G.ng.h, an, z(I, 2) + ' A', I / 2, 'Netzgerät (Gleichstrom)');
      /* Umpolen = Stecker an der Spule tauschen: das rote Kabel kommt immer vom Pluspol */
      const zuPlus = pol > 0 ? buO : buU, zuMinus = pol > 0 ? buU : buO; kabel(c, ger.plus[0], ger.plus[1], zuPlus[0], zuPlus[1], '#dc2626', 0, { w1: Math.PI * .56, w2: .5, s: .72, zug: Math.abs(ger.plus[0] - zuPlus[0]) * .45, hang: 50, boden: ty - 7 }); kabel(c, ger.minus[0], ger.minus[1], zuMinus[0], zuMinus[1], '#2563eb', 0, { w1: Math.PI * .5, w2: .7, s: .72, zug: Math.abs(ger.minus[0] - zuMinus[0]) * .45, hang: 60, boden: ty - 3 });
      if (an && I > 0) { const k = `${kern ? 'mit' : 'ohne'}|${N}|${z(I, 1)}`; messungen.delete(k); messungen.set(k, [kern ? 'mit Eisenkern' : 'ohne Kern', N, z(I, 1) + ' A', String(n)]); }
      c.fillStyle = L.farbe('text'); c.font = '700 22px Segoe UI'; c.textAlign = 'left'; c.fillText(bnow > 0 ? `Gehaltene Büroklammern: ${n}` : an ? 'Strom: 0 A' : 'Strom aus', 20, 36);
      c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`${N} Windungen · ${kern ? 'mit Eisenkern' : 'ohne Eisenkern'} · ${an ? z(I, 1) + ' A' : 'aus'}`, 20, 58);
    });
    const iSl = v.slider({ label: 'Stromstärke', min: 0, max: 2, step: .1, wert: I, format: x => z(x, 1), einheit: 'A', onInput: x => { I = x; } });
    v.regler.append(v.titel('Spule'), v.wahl([[200, '200 Wdg.'], [400, '400 Wdg.'], [800, '800 Wdg.']], N, w => { N = w; }), iSl,
      h('div', { class: 'reihe' }, v.knopf('⏻ Strom ein/aus', () => { an = !an; }, 'prim'), v.knopf('⇅ Umpolen', () => { pol = -pol; umgepolt = true; })),
      h('div', { class: 'reihe' }, v.knopf('⬍ Eisenkern rein/raus', () => { kern = !kern; }), v.knopf('🧲 Eisenfeilspäne', () => { feld = !feld; })),
      v.titel('Strom in der Spule zeigen'), v.wahl([['aus', 'aus'], ['technisch', 'technisch (+ → −)'], ['elektronen', 'Elektronen (− → +)']], stromAnz, w => { stromAnz = w; }),
      v.text('Direkt am Gerät: Schalter und Drehknopf am Netzgerät, Eisenkern mit dem Finger in die Spule ziehen.'));
    v.schritte([
      { text: 'Schalte das Netzgerät <b>ein</b> und stelle <b>1 A</b> ein – zunächst <b>ohne Eisenkern</b>. Wie viele Büroklammern hält die Spule?', ziel: 'Strom ein, ohne Kern.', pruef: () => an && !kern && I >= 1, tipp: 'Den roten Netzschalter (0 / I) am Netzgerät antippen.' },
      { text: 'Ziehe den <b>Eisenkern</b> in die Spule. Was ändert sich?', pruef: () => kern && an && I > 0 },
      { text: 'Verändere die <b>Stromstärke</b> (mindestens drei Werte). Notiere die Anzahl der Büroklammern.', ziel: 'Drei Stromstärken mit Eisenkern.', pruef: () => [...gesehenI].filter(k => k.startsWith('true')).length >= 3 },
      { text: 'Nimm eine Spule mit <b>anderer Windungszahl</b>. Wie wirkt sich das aus?', pruef: () => [...gesehenN].filter(k => k.startsWith('true')).length >= 2 },
      { text: '<b>Pole um</b>. Beobachte die Kompassnadeln. Was ändert sich – und was nicht?', pruef: () => umgepolt && an },
      { text: 'Streue <b>Eisenfeilspäne</b>. Mit welchem Magneten hat das Feld Ähnlichkeit?', pruef: () => feld && an },
      { text: 'Öffne die <b>📊 Auswertung</b> und formuliere Je-desto-Sätze.' }
    ]);
    v.live = true;
    v.intern = { anzahl: (k, n, i) => { kern = k; N = n; I = i; an = true; return anzahl(); } };
    v.auswertung(() => [v.tabelle(['Kern', 'Windungen', 'Stromstärke', 'Büroklammern'], [...messungen.values()].slice(-10)),
      v.merke('Merke:', 'Eine stromdurchflossene Spule ist ein Elektromagnet. Er wird stärker, je größer die Stromstärke und je größer die Windungszahl ist. Ein Eisenkern verstärkt die Wirkung sehr stark. Beim Umpolen tauschen Nord- und Südpol die Seiten – die Anziehung der Büroklammern bleibt.'),
      v.merke('Feld:', 'Das Magnetfeld einer Spule sieht aus wie das eines Stabmagneten. Außen laufen die Feldlinien vom Nordpol zum Südpol. Schaltet man den Strom aus, verschwindet das Magnetfeld (Weicheisen).'),
      v.merke('Rechte-Faust-Regel:', 'Umfasse die Spule mit der rechten Hand so, dass die Finger in technischer Stromrichtung (+ → −) um die Spule zeigen. Dann zeigt der Daumen zum Nordpol. Die Elektronen fließen genau andersherum.'),
      v.text('Modell: Ohne Kern B = µ₀·N·I/l (l = 8 cm) – viel zu schwach für eine Büroklammer. Mit Kern B = 1,6 T·tanh(N·I/1200 A) (das Eisen wird „gesättigt“). Haltekraft ∝ B².')]);
  }
});

// =====================================================================
// Induktion: Stabmagnet in Spule, U = −N·dΦ/dt mit Φ(x) = Φ0 / (1 + (x/a)²)^1,5 (Φ0 = 10⁻⁵ Wb, a = 3 cm).
// Generator: Magnet dreht vor Spule mit Eisenkern, Φ = Φ0·cos φ (Φ0 = 10⁻³ Wb) → U = N·Φ0·ω·sin φ.
// =====================================================================
L.versuch({ id: 'induktion', fach: 'physik', bereich: 'Elektrizität', icon: '🌀', titel: 'Induktion & Generator', jg: '9–10',
  kurz: 'Magnet in die Spule schieben: der Zeiger schlägt aus. Schneller, mehr Windungen, umdrehen. Generator mit Handkurbel, Lampe und Oszilloskop.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'magnet', N = 600, magX = null, magY = 0, nOben = true, U = 0, zeiger = 0, zom = 0, zeit = 0, ziehM = null, vGl = 0, spitze = 0, ruhe = 0, laeufe = [];
    let phi = 0, om = 0, kurbel = null, spur = [], gesehenSpitze = new Set();
    const PX_M = 2000; // Pixel pro Meter im Bild
    const geo = () => { const ty = Math.round(C.h * .84); return { ty, sx: C.w * .42, sy: ty - 90, sl: 260, sh: 140 }; };
    const fluss = x => 1e-5 / (1 + (x / .03) ** 2) ** 1.5;
    v.zeiger(C.cv, {
      down: p => { const G = geo(); if (modus === 'magnet') { const mx = magX ?? G.sx + 340; if (Math.abs(p.x - mx) < 90 && Math.abs(p.y - (G.sy + magY)) < 30) ziehM = { dx: p.x - mx, alt: p.x, t: performance.now() }; }
        else { const kx = C.w * .3, ky = C.h * .6; if (Math.hypot(p.x - kx, p.y - ky) < 130) kurbel = { w: Math.atan2(p.y - ky, p.x - kx), t: performance.now() }; } },
      move: p => { const G = geo(); if (ziehM) { const neu = L.clamp(p.x - ziehM.dx, G.sx - 400, C.w - 120), jetzt = performance.now(), dtt = Math.max(1, jetzt - ziehM.t) / 1000; vGl = vGl * .5 + .5 * (neu - (magX ?? neu)) / dtt; magX = neu; ziehM.t = jetzt; magY = L.clamp(p.y - G.sy, -6, 6); }
        if (kurbel) { const kx = C.w * .3, ky = C.h * .6, w = Math.atan2(p.y - ky, p.x - kx), jetzt = performance.now(); let d = w - kurbel.w; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const dtt = Math.max(1, jetzt - kurbel.t) / 1000; om = om * .6 + .4 * d / dtt; phi += d; kurbel.w = w; kurbel.t = jetzt; } },
      up: () => { ziehM = null; kurbel = null; vGl = 0; } });
    // liegende Spule: Spulenkörper mit Kupferwicklung, Buchsen am linken Flansch; sockel = y der Tischfläche (dann auf Holzklötzen), kern = Eisenkern
    const spuleLiegend = (x, y, l, hh, wdg, kern, sockel) => { M.schatten(c, x, (sockel || y + hh / 2 + 4) + 2, l * 1.15, 6, .3);
      if (sockel) [-1, 1].forEach(s => { const bx = x + s * (l / 2 - 14) - 14, by = y + hh / 2 + 5; M.holz(c, k => { k.beginPath(); k.rect(bx, by, 28, sockel - by); }, bx, by, 28, sockel - by); });
      if (kern) { c.fillStyle = PG.verlauf(c, 0, y - 10, 0, y + 10, PG.EISEN); L.rr(c, x - l / 2 - 30, y - 10, l + 44, 20, 3); c.fill(); }
      PG.spule(c, x, y, l + 16, hh + 12, { achse: 'h', lagen: Math.round(24 + wdg / 20), text: wdg + ' Wdg.' });
      PG.buchse(c, x - l / 2 - 1, y + hh / 2 - 8, 5, '#dc2626'); PG.buchse(c, x - l / 2 - 1, y + hh / 2 - 24, 5, '#1f2937'); };
    const stabmagnet = (x, y, l, hh, winkel, nRechts, schatten) => stabmagnetPG(c, x, y, l, hh, winkel, nRechts, schatten);
    v.loop(dt => { zeit += dt; const G = geo(), W = C.w, ty = M.labor(c, W, C.h, .84, { raum: true });
      if (modus === 'magnet') {
        const mx = magX ?? G.sx + 340; if (magX == null) magX = mx;
        if (!ziehM) vGl *= Math.max(0, 1 - dt * 12);
        // Magnetposition relativ zur Spulenmitte in m; der Pol, der zur Spule zeigt, bestimmt das Vorzeichen
        const x = (mx - 70 - G.sx) / PX_M, dPhi = (fluss(x + .001) - fluss(x - .001)) / .002, vM = vGl / PX_M;
        U = -N * dPhi * vM * (nOben ? 1 : -1) * 1000; // mV
        if (Math.abs(U) > Math.abs(spitze)) spitze = U; if (Math.abs(U) < 2) { ruhe += dt; if (ruhe > .35 && Math.abs(spitze) > 5) { laeufe.push([N, nOben ? 'Nordpol voran' : 'Südpol voran', vM < 0 || spitze * (nOben ? 1 : -1) > 0 ? 'hinein' : 'heraus', z(spitze, 0) + ' mV']); gesehenSpitze.add(N + ':' + (spitze > 0 ? '+' : '-')); spitze = 0; } } else ruhe = 0;
        stabmagnet(mx, G.sy + magY, 180, 38, 0, !nOben, false); spuleLiegend(G.sx, G.sy, G.sl, G.sh, N, false, ty);
        c.save(); c.beginPath(); c.rect(G.sx - G.sl / 2 - 8, G.sy - G.sh / 2 - 6, G.sl + 16, G.sh + 12); c.clip(); c.globalAlpha = .36; stabmagnet(mx, G.sy + magY, 180, 38, 0, !nOben, false); c.restore(); /* der Magnet steckt in der Spule und scheint durch */
        zom += ((U - zeiger) * 60 - zom * 9) * dt; zeiger += zom * dt;
        const mw = L.clamp(G.sx - G.sl / 2 - 46, 120, 210), mh = mw * .98, mg = PG.messgeraet(c, Math.max(8, G.sx - G.sl / 2 - 36 - mw), ty - mh - 5, mw, mh, zeiger / 200, { zahlen: ['−200', '−100', '0', '100', '200'], mitteNull: true, einheit: 'mV', titel: 'Spannungsmesser' });
        kabel(c, G.sx - G.sl / 2 - 1, G.sy + G.sh / 2 - 8, mg.a[0], mg.a[1], '#dc2626', 0, { w1: 2.4, w2: Math.PI / 2, s: .75, zug: 16, boden: ty - 5 }); kabel(c, G.sx - G.sl / 2 - 1, G.sy + G.sh / 2 - 24, mg.b[0], mg.b[1], '#1f2937', 0, { w1: 2.7, w2: Math.PI / 2, s: .75, zug: 22, boden: ty - 3 });
        c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Magnet anfassen und in die Spule schieben', mx, G.sy - 32);
        c.fillStyle = L.farbe('text'); c.font = '700 22px Segoe UI'; c.textAlign = 'left'; c.fillText(`Induktionsspannung: ${Math.round(U)} mV`, 20, 36);
      } else {
        if (!kurbel) om *= Math.max(0, 1 - dt * .12); phi += kurbel ? 0 : om * dt;
        U = N * 1e-3 * om * Math.sin(phi); spur.push(U); if (spur.length > 300) spur.shift();
        const kx = W * .3, ky = C.h * .6, R = 100;
        // Grundbrett (Draufsicht) mit Lagerbock: Magnet dreht vor der Spule mit Eisenkern
        M.schatten(c, kx + R + 80, ky + R + 72, R * 2 + 460, 10, .25); M.holz(c, k2 => { k2.beginPath(); L.rr(k2, kx - R - 50, ky - R - 140, 2 * R + 400, 2 * R + 200, 14); }, kx - R - 50, ky - R - 140, 2 * R + 400, 2 * R + 200);
        c.fillStyle = '#475569'; c.beginPath(); c.arc(kx, ky, 26, 0, 7); c.fill(); c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(kx, ky, 18, 0, 7); c.fill(); // Lager
        spuleLiegend(kx + R + 160, ky, 150, 90, N, true);
        c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(kx, ky, 10, 0, 7); c.fill(); stabmagnet(kx, ky, 2 * R - 20, 34, phi, true);
        c.strokeStyle = '#475569'; c.lineWidth = 8; c.lineCap = 'round'; const hx = kx + Math.cos(phi + Math.PI / 2) * (R + 6), hy = ky + Math.sin(phi + Math.PI / 2) * (R + 6); c.beginPath(); c.moveTo(kx, ky); c.lineTo(hx, hy); c.stroke(); c.lineCap = 'butt';
        const kg = c.createRadialGradient(hx - 4, hy - 4, 2, hx, hy, 14); kg.addColorStop(0, '#d97706'); kg.addColorStop(1, '#7c2d12'); c.fillStyle = kg; c.beginPath(); c.arc(hx, hy, 14, 0, 7); c.fill(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.arc(kx, ky, 7, 0, 7); c.fill();
        c.fillStyle = '#3b2410'; c.font = '600 13px Segoe UI'; c.textAlign = 'center'; c.fillText('Kurbel im Kreis drehen', kx, ky + R + 40);
        // Lampe 3,8 V in der Fassung: Helligkeit ∝ P ∝ U² (flackert bei langsamer Drehung – wie echt)
        const lx = kx + R + 160, ly = ky - 150, hell = L.clamp((U / 3.8) ** 2, 0, 1); c.fillStyle = '#1f2937'; L.rr(c, lx - 22, ly + 22, 44, 16, 4); c.fill(); met(c, lx - 9, ly + 8, 18, 16, 2);
        if (hell > .02) M.leuchten(c, lx, ly - 10, 70, [255, 210, 110], hell * .9);
        c.fillStyle = hell > .02 ? `rgba(255,248,215,${.55 + .4 * hell})` : 'rgba(226,240,250,.6)'; c.strokeStyle = 'rgba(100,116,139,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lx - 8, ly + 8); c.bezierCurveTo(lx - 8, ly + 2, lx - 17, ly - 2, lx - 17, ly - 12); c.arc(lx, ly - 12, 17, Math.PI, 0); c.bezierCurveTo(lx + 17, ly - 2, lx + 8, ly + 2, lx + 8, ly + 8); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = hell > .02 ? `rgb(255,${170 + 80 * hell},${60 + 100 * hell})` : '#78716c'; c.lineWidth = hell > .02 ? 2 : 1.2; c.beginPath(); c.moveTo(lx - 4, ly + 6); c.lineTo(lx - 6, ly - 12); for (let k = 0; k <= 8; k++) c.lineTo(lx - 6 + k * 1.5, ly - 12 + (k % 2 ? -2.5 : 2.5)); c.lineTo(lx + 4, ly + 6); c.stroke();
        c.fillStyle = '#3b2410'; c.font = '600 12px Segoe UI'; c.textAlign = 'left'; c.fillText('Lampe 3,8 V', lx + 26, ly + 34);
        kabel(c, lx - 14, ly + 36, kx + R + 160 - 40, ky - 50, '#dc2626', 0, { w1: Math.PI * .6, w2: -Math.PI * .6, s: .7, zug: 10 }); kabel(c, lx + 14, ly + 36, kx + R + 160 + 40, ky - 50, '#1f2937', 0, { w1: Math.PI * .4, w2: -Math.PI * .4, s: .7, zug: 10 });
        // Oszilloskop
        const ox = W * .64, oy = C.h * .1, ow = Math.min(W * .32, 380), oh = 190; PG.gehaeuse(c, ox - 12, oy - 12, ow + 24, oh + 48, { farbe: '#c3cad2', front: '#e7ebef', fuss: false, schatten: false }); c.fillStyle = '#161b22'; L.rr(c, ox - 4, oy - 4, ow + 8, oh + 8, 6); c.fill(); const rg = c.createRadialGradient(ox + ow / 2, oy + oh / 2, oh * .1, ox + ow / 2, oy + oh / 2, ow * .75); rg.addColorStop(0, '#0b2a1b'); rg.addColorStop(1, '#03100a'); c.fillStyle = rg; c.fillRect(ox, oy, ow, oh);
        c.strokeStyle = 'rgba(74,222,128,.18)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(ox + ow * i / 8, oy); c.lineTo(ox + ow * i / 8, oy + oh); c.stroke(); } for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(ox, oy + oh * i / 6); c.lineTo(ox + ow, oy + oh * i / 6); c.stroke(); }
        const spMax = spur.reduce((a, u) => Math.max(a, Math.abs(u)), 0), proK = [1, 2, 5, 10, 20, 50].find(k => spMax <= 2.85 * k) || 50; // Messbereich so wählen, dass die Kurve nicht abgeschnitten wird
        c.lineJoin = 'round'; c.beginPath(); spur.forEach((u, i) => { const xx = ox + i / 300 * ow, yy = oy + oh / 2 - L.clamp(u / (3 * proK), -1, 1) * oh / 2; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }); c.strokeStyle = 'rgba(74,222,128,.25)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#86efac'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#1e293b'; c.font = '600 12px Segoe UI'; c.textAlign = 'left'; c.fillText(`Oszilloskop: ${proK} V pro Kästchen (senkrecht)`, ox, oy + oh + 22);
        const f = Math.abs(om) / (2 * Math.PI); c.fillStyle = L.farbe('text'); c.font = '700 22px Segoe UI'; c.fillText(`Drehzahl: ${z(f, 1)} Umdrehungen/s · U = ${z(U, 2)} V`, 20, 36);
        if (f > .5) gesehenSpitze.add('gen:' + Math.round(f));
      }
    });
    const bereichM = h('div'), bereichG = h('div');
    bereichM.append(h('div', { class: 'reihe' }, v.knopf('⇄ Magnet umdrehen', () => { nOben = !nOben; }), v.knopf('↺ Magnet zurück', () => { magX = null; })), v.text('Den Magneten mit dem Finger in die Spule hinein- und wieder herausschieben – langsam und schnell.'));
    bereichG.append(h('div', { class: 'reihe' }, v.knopf('🔄 Anwerfen (3 U/s)', () => { om = 2 * Math.PI * 3; }, 'prim'), v.knopf('⏹ Bremsen', () => { om = 0; })), v.text('An der Kurbel drehen. Das Oszilloskop zeigt die Spannung über der Zeit.'));
    const zeige = () => { bereichM.style.display = modus === 'magnet' ? '' : 'none'; bereichG.style.display = modus === 'generator' ? '' : 'none'; };
    v.regler.append(v.titel('Versuch'), v.wahl([['magnet', 'Magnet & Spule'], ['generator', 'Generator']], modus, w => { modus = w; spur = []; zeige(); }), v.titel('Spule'), v.wahl([[300, '300 Wdg.'], [600, '600 Wdg.'], [1200, '1200 Wdg.']], N, w => { N = w; }), bereichM, bereichG);
    zeige();
    v.schritte([
      { text: 'Schiebe den Magneten mit dem <b>Nordpol voran</b> in die Spule. Beobachte den Zeiger.', ziel: 'Zeigerausschlag beim Hineinschieben.', pruef: () => laeufe.length >= 1 },
      { text: 'Lass den Magneten <b>in der Spule ruhen</b>. Dann ziehe ihn wieder <b>heraus</b>. Was fällt dir auf?', ziel: 'Ausschläge in beide Richtungen.', pruef: () => [...gesehenSpitze].some(k => k.endsWith('+')) && [...gesehenSpitze].some(k => k.endsWith('-')) },
      { text: 'Bewege den Magneten einmal <b>langsam</b> und einmal <b>schnell</b>. Vergleiche die Ausschläge.', pruef: () => laeufe.length >= 4 },
      { text: 'Nimm eine Spule mit <b>mehr Windungen</b>.', pruef: () => new Set(laeufe.map(l => l[0])).size >= 2 },
      { text: 'Wechsle zum <b>Generator</b> und drehe die Kurbel. Wann leuchtet die Lampe am hellsten?', ziel: 'Generator gedreht.', pruef: () => [...gesehenSpitze].some(k => k.startsWith('gen')) },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.intern = { U: (n, xm, vms, nVoran = true) => -n * ((fluss(xm + .001) - fluss(xm - .001)) / .002) * vms * (nVoran ? 1 : -1) * 1000 };
    v.auswertung(() => [laeufe.length ? v.tabelle(['Windungen', 'Magnet', 'Bewegung', 'größter Ausschlag'], laeufe.slice(-10)) : v.text('Noch keine Messung: Magnet in die Spule schieben.'),
      v.merke('Induktion:', 'Ändert sich das Magnetfeld in einer Spule, entsteht an ihren Enden eine Spannung (Induktionsspannung). Sie ist umso größer, je schneller sich das Magnetfeld ändert und je mehr Windungen die Spule hat. Ruht der Magnet, ist die Spannung null. Hinein und heraus, Nord- und Südpol ergeben entgegengesetzte Ausschläge.'),
      v.merke('Generator:', 'Ein drehender Magnet ändert das Magnetfeld in der Spule ständig – es entsteht eine Wechselspannung. Schnelleres Drehen ergibt eine größere Spannung und eine höhere Frequenz. So funktionieren Fahrraddynamo und Kraftwerksgenerator.'),
      v.text('Modell: U = −N·ΔΦ/Δt. Magnet: Φ(x) = Φ₀/(1 + (x/a)²)^1,5 mit Φ₀ = 10⁻⁵ Wb, a = 3 cm. Generator mit Eisenkern: Φ = 10⁻³ Wb·cos φ.')]);
  }
});

// =====================================================================
// Dichte & Auftrieb: Körper (V = 50 cm³) am Federkraftmesser in ein Überlaufgefäß tauchen.
// F_A = ρ_Fl · V_eingetaucht · g (Archimedes), g = 9,81 N/kg. Schwimmende Körper: V_ein = m / ρ_Fl.
// Überlaufgefäß: Querschnitt 80 cm², verdrängtes Wasser fließt in den Messzylinder.
// =====================================================================
const KOERPER = { holz: { name: 'Holz (Fichte)', rho: .5, farbe: ['#e0b77a', '#a8743f'] }, wachs: { name: 'Kerzenwachs', rho: .9, farbe: ['#fdf6e3', '#e6d8b5'] }, pvc: { name: 'Kunststoff (PVC)', rho: 1.4, farbe: ['#93c5fd', '#3b82f6'] },
  alu: { name: 'Aluminium', rho: 2.7, farbe: ['#e5e7eb', '#9ca3af'] }, eisen: { name: 'Eisen', rho: 7.87, farbe: ['#9ca3af', '#4b5563'] }, kupfer: { name: 'Kupfer', rho: 8.96, farbe: ['#f0a070', '#b45309'] } };
const FLUESSIG = { wasser: { name: 'Wasser', rho: 1, farbe: 'rgba(120,180,235,.35)' }, salz: { name: 'gesättigte Salzlösung', rho: 1.2, farbe: 'rgba(150,200,230,.42)' }, spiritus: { name: 'Spiritus', rho: .79, farbe: 'rgba(200,190,250,.32)' } };
L.versuch({ id: 'auftrieb', fach: 'physik', bereich: 'Mechanik', icon: '⚓', titel: 'Dichte & Auftrieb', jg: '7–9',
  kurz: 'Körper am Kraftmesser in Wasser tauchen: die Gewichtskraft scheint kleiner. Verdrängtes Wasser im Messzylinder auffangen. Schwimmen, Schweben, Sinken.',
  start(v) {
    const C = v.canvas(), c = C.ctx, g = 9.81, V = 50, A = 80; // cm³, cm²
    let kk = 'alu', fk = 'wasser', hand = 0, zeit = 0, vw = 0, zylinder = 0, ueber = 0, tropfen = [], ziehH = null, gesehen = new Set(), messungen = new Map();
    const K = () => KOERPER[kk], F = () => FLUESSIG[fk];
    const PXCM = () => L.clamp(C.h / 46, 7, 15); // Pixel pro cm
    const hK = V / (Math.PI * 2 * 2); // Zylinder r = 2 cm → Höhe ≈ 3,98 cm
    const geo = () => { const ty = Math.round(C.h * .86), s = PXCM(), gx = C.w * .4, gb = 10 * s, boden = ty - 2, hS = 12 * s, spout = boden - hS; return { ty, s, gx, gb, boden, hS, spout, mzx: gx + gb / 2 + 7.5 * s, aufh: Math.max(C.h * .08, 84) }; }; // Muffe unter dem Untertitel
    const voll = () => A * 12; // bis zum Ausguss (12 cm)
    vw = voll();
    // Gleichgewicht: wie tief taucht der Körper ein? hand = Abstand Hand-Unterkante → Körperunterkante (cm) unterhalb des Ausgusses
    const lage = () => { const m = K().rho * V / 1000, G0 = m * g, pegel = Math.min(12, (vw) / A); // Pegel ohne Körper
      // Körperunterkante relativ zum Pegel (cm, positiv = eingetaucht), wenn das Seil gespannt ist
      let tauch = L.clamp(hand - (12 - pegel), 0, pegel - .5); // Körper bleibt über dem Boden hängen
      let vEin = Math.min(tauch, hK) * Math.PI * 4, schwimmt = false;
      const vSchwimm = m * 1000 / F().rho; if (vSchwimm < V && vEin > vSchwimm) { vEin = vSchwimm; tauch = vSchwimm / (Math.PI * 4); schwimmt = true; }
      const FA = F().rho * vEin / 1000 * g, Fmess = schwimmt ? 0 : Math.max(0, G0 - FA);
      return { G0, FA, Fmess, vEin, tauch, schwimmt, aufBoden: false, pegel }; };
    v.zeiger(C.cv, { down: p => { const G = geo(), q = lage(), ky = G.spout + hand * G.s; if (Math.abs(p.x - G.gx) < 80 && p.y < ky + 40 && p.y > G.aufh - 20) ziehH = { y: p.y, h: hand }; },
      move: p => { if (ziehH) hand = L.clamp(ziehH.h + (p.y - ziehH.y) / geo().s, 0, 18); }, up: () => { ziehH = null; v.aktualisiere(); } });
    v.loop(dt => { zeit += dt; const G = geo(), W = C.w, ty = M.labor(c, W, C.h, .86, { raum: true }), s = G.s, q = lage();
      // verdrängtes Wasser läuft über den Ausguss in den Messzylinder
      const ueberschuss = Math.max(0, vw + q.vEin - A * 12); if (ueberschuss > .01) { const d = Math.min(ueberschuss, (8 + ueberschuss * 4) * dt); vw -= d; zylinder += d; if (Math.random() < .9) tropfen.push({ x: G.gx + G.gb / 2 + 4.5 * s, y: G.spout + 4, vy: 40, vx: 30 }); }
      const pegelY = G.boden - (vw + q.vEin) / A * s;
      gesehen.add(kk + ':' + fk + ':' + (q.schwimmt ? 'schwimmt' : q.vEin >= V - .1 ? 'ganz' : q.vEin > 1 ? 'teil' : 'luft'));
      const key = `${kk}|${fk}`; if (q.vEin >= V - .1 && !q.aufBoden || q.schwimmt) messungen.set(key, [K().name, F().name, z(q.G0, 2) + ' N', q.schwimmt ? '0 N (schwimmt)' : z(q.Fmess, 2) + ' N', z(q.FA, 2) + ' N', q.schwimmt ? 'schwimmt' : K().rho > F().rho ? 'sinkt' : 'schwebt']);
      // Stativ mit Kraftmesser; die Hand (Muffe) wird gezogen
      const kx = G.gx, kyU = (q.tauch > 0 ? pegelY + q.tauch * s : G.spout + hand * s) - hK * s; // Oberkante Körper
      PG.stativ(c, G.gx - 170, ty, ty - G.aufh + 16, { arm: { y: G.aufh, bis: G.gx + 10 } });
      // Federkraftmesser 5 N mit Klarsichthülse (Größe passt sich dem Platz über dem Gefäß an)
      const fx = kx, platz = G.spout - hK * s - G.aufh - 8, sK = L.clamp(platz / 300, .5, 1), km = PG.kraftmesser(c, fx, G.aufh + 3, { s: sK, F: q.Fmess, max: 5, hub: Math.max(40, (platz - 92 * sK) / 1.9), schritt: 1, fein: 5, stange: 10 * sK });
      // Faden (gespannt oder locker)
      const hakenY = km.haken[1]; c.strokeStyle = '#a8a29e'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(fx, hakenY); if (q.schwimmt || q.aufBoden) c.quadraticCurveTo(fx + 18, (hakenY + kyU) / 2, fx, Math.max(hakenY, kyU - 6)); else c.lineTo(fx, Math.max(hakenY, kyU - 6)); c.stroke();
      // Überlaufgefäß
      const x0 = G.gx - G.gb / 2, x1 = G.gx + G.gb / 2, ob = G.boden - 15 * s;
      const form = k => { k.beginPath(); k.moveTo(x0, ob); k.lineTo(x0, G.boden - 6); k.quadraticCurveTo(x0, G.boden, x0 + 6, G.boden); k.lineTo(x1 - 6, G.boden); k.quadraticCurveTo(x1, G.boden, x1, G.boden - 6); k.lineTo(x1, ob); };
      M.schatten(c, G.gx, G.boden + 2, G.gb * 1.1, 6);
      M.glas(c, form, { x: x0, y: ob, w: G.gb, h: 15 * s }, () => { M.fluessigkeit(c, x0, x1, pegelY, G.boden, F().farbe, .5, zeit); });
      { const rk = L.dunkel() ? 'rgba(210,232,246,.75)' : 'rgba(58,84,108,.8)'; c.strokeStyle = rk; c.lineWidth = 1.2; c.beginPath(); c.ellipse(G.gx, ob, G.gb / 2 + 1.5, 4, 0, Math.PI, 2 * Math.PI); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(G.gx, ob, G.gb / 2, 4, 0, .05, Math.PI - .05); c.stroke(); c.strokeStyle = rk; c.lineWidth = 1.1; c.beginPath(); c.ellipse(G.gx, ob + 1.5, G.gb / 2 + 1, 4, 0, 0, Math.PI); c.stroke(); } /* Bördelrand der Öffnung */
      // Ausguss: schräg angesetztes Glasrohr, durch das das verdrängte Wasser abläuft
      const ausguss = () => { c.beginPath(); c.moveTo(x1 - 1, G.spout - 4); c.lineTo(x1 + 4.6 * s, G.spout + 4); c.lineTo(x1 + 4.6 * s, G.spout + 12); c.lineTo(x1 - 1, G.spout + 5); c.closePath(); };
      ausguss(); c.fillStyle = L.dunkel() ? 'rgba(180,210,230,.14)' : 'rgba(225,240,250,.6)'; c.fill(); if (ueberschuss > .01) { c.fillStyle = F().farbe; c.fill(); c.fill(); }
      c.strokeStyle = L.dunkel() ? 'rgba(200,225,240,.75)' : 'rgba(70,95,120,.85)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x1, G.spout - 4); c.lineTo(x1 + 4.6 * s, G.spout + 4); c.moveTo(x1, G.spout + 5); c.lineTo(x1 + 4.6 * s, G.spout + 12); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1 + 3, G.spout - 1.5); c.lineTo(x1 + 4.2 * s, G.spout + 5.6); c.stroke();
      // Körper (Zylinder r = 2 cm)
      const kw = 4 * s, kh = hK * s, gr = c.createLinearGradient(kx - kw / 2, 0, kx + kw / 2, 0), metall = K().rho > 2; gr.addColorStop(0, K().farbe[1]); gr.addColorStop(.28, K().farbe[0]); gr.addColorStop(.5, K().farbe[0]); gr.addColorStop(1, K().farbe[1]);
      c.strokeStyle = '#8b97a3'; c.lineWidth = 1.6; c.beginPath(); c.arc(kx, kyU - 3.5, 3.4, 0, 7); c.stroke(); /* Öse */
      c.fillStyle = gr; L.rr(c, kx - kw / 2, kyU, kw, kh, 2); c.fill();
      if (metall) { c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(kx - kw * .3, kyU, kw * .09, kh); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(kx + kw * .26, kyU, kw * .14, kh); }
      else if (kk === 'holz') { c.strokeStyle = 'rgba(110,65,25,.3)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(kx - kw / 2 + kw * i / 6, kyU + 2); c.bezierCurveTo(kx - kw / 2 + kw * i / 6 + 2, kyU + kh * .3, kx - kw / 2 + kw * i / 6 - 2, kyU + kh * .7, kx - kw / 2 + kw * i / 6 + 1, kyU + kh - 1); c.stroke(); } }
      L.rr(c, kx - kw / 2, kyU, kw, kh, 2); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = K().farbe[0]; c.beginPath(); c.ellipse(kx, kyU + .5, kw / 2 - .5, Math.max(2, kw * .08), 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = .8; c.stroke();
      if (kyU + kh > pegelY) { c.save(); c.beginPath(); c.rect(kx - kw / 2 - 1, Math.max(pegelY, kyU), kw + 2, kyU + kh - Math.max(pegelY, kyU)); c.clip(); c.fillStyle = F().farbe; c.fillRect(kx - kw / 2 - 1, kyU, kw + 2, kh); c.restore(); }
      // Messzylinder (100 mL)
      const mx = G.mzx + 3 * s, mb = 3.2 * s, mh = 14 * s, mo = G.boden - mh, fy = G.boden - 4 - Math.min(zylinder, 100) / 100 * (mh - 14);
      const mform = k => { k.beginPath(); k.moveTo(mx - mb / 2, mo); k.lineTo(mx - mb / 2, G.boden - 4); k.lineTo(mx + mb / 2, G.boden - 4); k.lineTo(mx + mb / 2, mo); };
      /* Sechskantfuß aus Kunststoff: drei sichtbare Flächen (Mitte hell, Seiten dunkler), Oberkante im Licht */
      M.schatten(c, mx, G.boden + 2, mb * 2.6, 4, .3);
      const fuss = (xa, xb, xc, xd, f0) => { c.fillStyle = f0; c.beginPath(); c.moveTo(xa, G.boden - 8); c.lineTo(xb, G.boden - 8); c.lineTo(xd, G.boden + 1); c.lineTo(xc, G.boden + 1); c.closePath(); c.fill(); };
      fuss(mx - mb * .62, mx - mb * .3, mx - mb * 1.15, mx - mb * .55, PG.verlauf(c, 0, G.boden - 8, 0, G.boden + 1, ['#3f73ad', '#244b78'])); fuss(mx + mb * .3, mx + mb * .62, mx + mb * .55, mx + mb * 1.15, PG.verlauf(c, 0, G.boden - 8, 0, G.boden + 1, ['#2f5f97', '#1b3a5e']));
      fuss(mx - mb * .3, mx + mb * .3, mx - mb * .55, mx + mb * .55, PG.verlauf(c, 0, G.boden - 8, 0, G.boden + 1, ['#9cc6ef', '#5b92cc'])); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(mx - mb * .6, G.boden - 8, mb * 1.2, 1);
      M.glas(c, mform, { x: mx - mb / 2, y: mo, w: mb, h: mh }, zylinder > .05 ? () => M.fluessigkeit(c, mx - mb / 2, mx + mb / 2, fy, G.boden - 4, F().farbe, .3, zeit, fy < G.boden - 6 ? { xl: mx - mb / 2 + 1, xr: mx + mb / 2 - 1 } : {}) : null);
      { const rk = L.dunkel() ? 'rgba(210,232,246,.8)' : 'rgba(58,84,108,.85)'; c.strokeStyle = rk; c.lineWidth = 1.2; c.beginPath(); c.ellipse(mx, mo, mb / 2 + 1, 1.8, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(mx, mo + .5, mb / 2, 1.6, 0, .1, Math.PI - .1); c.stroke(); } /* Bördelrand */
      c.fillStyle = L.dunkel() ? '#e2e8f0' : '#334155'; c.font = '9px Segoe UI'; c.textAlign = 'left'; for (let i = 10; i <= 100; i += 10) { const yy = G.boden - 4 - i / 100 * (mh - 14); c.fillRect(mx - mb / 2 + 2, yy, i % 50 ? 5 : 9, 1); if (!(i % 20)) c.fillText(String(i), mx + mb / 2 + 3, yy + 3); }
      tropfen.forEach(t => { t.vy += 900 * dt; t.x += t.vx * dt; t.y += t.vy * dt; if (t.x > mx - mb / 2 + 3) t.vx = 0; }); tropfen = tropfen.filter(t => t.y < fy); c.fillStyle = 'rgba(120,180,235,.8)'; tropfen.forEach(t => { c.beginPath(); c.ellipse(t.x, t.y, 2, 3, 0, 0, 7); c.fill(); });
      c.fillStyle = L.farbe('text'); c.font = '700 22px Segoe UI'; c.textAlign = 'left'; c.fillText(`Kraftmesser: ${z(q.Fmess, 2)} N`, 20, 36);
      c.font = '14px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`${K().name} · 50 cm³ · in ${F().name} · Messzylinder: ${zk(zylinder, 0)} mL`, 20, 58);
      if (q.schwimmt) { c.fillStyle = L.farbe('gut') || '#16a34a'; c.font = '700 15px Segoe UI'; c.fillText(`Der Körper schwimmt: ${zk(q.vEin / V * 100, 0)} % sind eingetaucht.`, 20, 82); }
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Körper anfassen und nach unten ziehen', G.gx, G.aufh - 8);
    });
    const nachfuellen = () => { vw = voll(); zylinder = 0; tropfen = []; };
    v.regler.append(v.titel('Körper (je 50 cm³)'), v.wahl(Object.entries(KOERPER).map(([k, x]) => [k, x.name]), kk, w => { kk = w; hand = 0; nachfuellen(); }),
      v.titel('Flüssigkeit'), v.wahl(Object.entries(FLUESSIG).map(([k, x]) => [k, x.name]), fk, w => { fk = w; hand = 0; nachfuellen(); }),
      h('div', { class: 'reihe' }, v.knopf('⬇ ganz eintauchen', () => { hand = 12 - lage().pegel + hK + 2; }), v.knopf('⬆ herausziehen', () => { hand = 0; })),
      v.knopf('💧 Gefäß auffüllen, Zylinder leeren', () => nachfuellen()),
      v.text('Das Überlaufgefäß ist bis zum Ausguss gefüllt. Was der Körper verdrängt, fließt in den Messzylinder.'));
    v.schritte([
      { text: 'Wähle <b>Aluminium</b>. Lies die <b>Gewichtskraft</b> in Luft am Kraftmesser ab.', pruef: () => kk === 'alu' && gesehen.has('alu:' + fk + ':luft') },
      { text: 'Ziehe den Körper langsam nach unten, bis er <b>halb eingetaucht</b> ist. Was zeigt der Kraftmesser?', pruef: () => gesehen.has('alu:' + fk + ':teil') },
      { text: 'Tauche ihn <b>ganz</b> ein. Wie viel Wasser ist im Messzylinder? Berechne die Auftriebskraft.', ziel: 'Aluminium ganz eingetaucht.', pruef: () => gesehen.has('alu:wasser:ganz'), tipp: 'Auftriebskraft = Gewichtskraft in Luft − Anzeige in Wasser. 50 mL Wasser wiegen 0,49 N.' },
      { text: 'Tauche einen <b>anderen Metallkörper</b> (Eisen oder Kupfer) ganz ein. Ist die Auftriebskraft anders?', pruef: () => gesehen.has('eisen:wasser:ganz') || gesehen.has('kupfer:wasser:ganz') },
      { text: 'Wiederhole mit <b>Salzlösung</b> oder <b>Spiritus</b>.', pruef: () => [...gesehen].some(g => g.includes(':salz:ganz') || g.includes(':spiritus:ganz')) },
      { text: 'Probiere <b>Holz</b> und <b>Kerzenwachs</b>. Was passiert – und warum?', pruef: () => [...gesehen].some(g => g.endsWith(':schwimmt')) },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.intern = { lage, setze: (k, f, hh) => { kk = k; fk = f; hand = hh; nachfuellen(); return lage(); } };
    v.auswertung(() => [messungen.size ? v.tabelle(['Körper', 'Flüssigkeit', 'in Luft', 'eingetaucht', 'Auftrieb', 'Ergebnis'], [...messungen.values()]) : v.text('Noch keine Messung: Körper ganz eintauchen.'),
      v.merke('Archimedes:', 'Die Auftriebskraft ist so groß wie die Gewichtskraft der verdrängten Flüssigkeit: F_A = ρ_Fl · V · g. Sie hängt vom eingetauchten Volumen und von der Dichte der Flüssigkeit ab – nicht vom Stoff des Körpers und nicht von der Tiefe.'),
      v.merke('Schwimmen, Schweben, Sinken:', 'Ist die Dichte des Körpers kleiner als die der Flüssigkeit, schwimmt er. Ist sie gleich, schwebt er. Ist sie größer, sinkt er.'),
      v.tabelle(['Stoff', 'Dichte in g/cm³'], [...Object.values(KOERPER), ...Object.values(FLUESSIG)].map(x => [x.name, z(x.rho, 2)]))]);
  }
});
})();
