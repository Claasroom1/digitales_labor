// Digitales Labor – Physik 3: Töne & Oszilloskop, Schallgeschwindigkeit (Echo), Solarmodul
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;

// =====================================================================
// Töne & Oszilloskop: echter Ton über die Lautsprecher (Web Audio), Anzeige wie am Oszilloskop.
// Tonhöhe ↔ Frequenz f (T = 1/f), Lautstärke ↔ Amplitude, Klangfarbe ↔ Schwingungsform.
// =====================================================================
const FORMEN = { sine: 'Sinus (reiner Ton)', triangle: 'Dreieck', square: 'Rechteck', sawtooth: 'Sägezahn' };
const welle = (form, x) => { const p = ((x % 1) + 1) % 1; return form === 'sine' ? Math.sin(2 * Math.PI * p) : form === 'square' ? (p < .5 ? 1 : -1) : form === 'triangle' ? (p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4) : 2 * p - 1 - (p > .999 ? 0 : 0); };
L.versuch({ id: 'toene', fach: 'physik', bereich: 'Akustik & Schwingungen', icon: '🔊', titel: 'Töne & Oszilloskop', jg: '5–8',
  kurz: 'Echte Töne erzeugen und am Oszilloskop sehen: Frequenz und Tonhöhe, Amplitude und Lautstärke, Klangfarbe. Mit Mikrofon die eigene Stimme messen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let f = 440, amp = 0.5, form = 'sine', an = false, mikro = false, zb = 1, zeit = 0, messungen = [], gehoert = new Set(), mikDaten = null, mikF = 0;
    let ac = null, osz = null, gain = null, mikStream = null, analyser = null, puffer = null, knopf = null;
    const tonAn = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); osz = ac.createOscillator(); gain = ac.createGain(); osz.type = form; osz.frequency.value = f; gain.gain.value = 0; osz.connect(gain).connect(ac.destination); osz.start(); gain.gain.setTargetAtTime(amp * .18, ac.currentTime, .03); an = true; } catch (e) { L.toast('Ton nicht möglich: ' + e.message); } };
    const tonAus = () => { if (osz) { try { gain.gain.setTargetAtTime(0, ac.currentTime, .03); const o = osz; setTimeout(() => { try { o.stop(); } catch (e) {} }, 150); } catch (e) {} } osz = null; an = false; };
    const aktualisiereTon = () => { if (!osz) return; osz.type = form; osz.frequency.setTargetAtTime(f, ac.currentTime, .01); gain.gain.setTargetAtTime(amp * .18, ac.currentTime, .03); };
    const mikroAn = async () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); mikStream = await navigator.mediaDevices.getUserMedia({ audio: true }); const q = ac.createMediaStreamSource(mikStream); analyser = ac.createAnalyser(); analyser.fftSize = 2048; puffer = new Float32Array(analyser.fftSize); q.connect(analyser); mikro = true; }
      catch (e) { L.toast('Mikrofon nicht verfügbar: ' + e.message, 4000); mikro = false; } };
    const mikroAus = () => { if (mikStream) mikStream.getTracks().forEach(t => t.stop()); mikStream = null; analyser = null; mikro = false; };
    v.ende.push(() => { tonAus(); mikroAus(); try { ac && ac.close(); } catch (e) {} });
    const grundfrequenz = (d, rate) => { // Autokorrelation: Periode der Schwingung finden
      let rms = 0; for (const x of d) rms += x * x; rms = Math.sqrt(rms / d.length); if (rms < 0.01) return 0;
      let best = 0, bestK = 0; for (let k = Math.floor(rate / 2000); k < Math.floor(rate / 60); k++) { let s = 0; for (let i = 0; i < d.length - k; i++) s += d[i] * d[i + k]; if (s > best) { best = s; bestK = k; } }
      return bestK ? rate / bestK : 0; };
    // Knöpfe am Funktionsgenerator mit dem Finger drehen (nach oben = mehr)
    v.zeiger(C.cv, { down: p => { if (!knoepfe) return; for (const [id, [x, y]] of Object.entries(knoepfe)) if (Math.hypot(p.x - x, p.y - y) < 34) { knopf = { id, y: p.y, f, amp }; return; }
        if (knoepfe.schalter && Math.hypot(p.x - knoepfe.schalter[0], p.y - knoepfe.schalter[1]) < 30) {} },
      move: p => { if (!knopf) return; const d = knopf.y - p.y;
        if (knopf.id === 'freq') { f = Math.round(L.clamp(knopf.f * Math.pow(2, d / 120), 20, 4000)); fSl.setze(f); aktualisiereTon(); }
        if (knopf.id === 'amp') { amp = Math.round(L.clamp(knopf.amp + d / 250, 0, 1) * 20) / 20; aSl.setze(amp * 100); aktualisiereTon(); } },
      up: p => { if (knopf && knopf.id === 'ein' && Math.abs(p.y - knopf.y) < 8) { an ? tonAus() : tonAn(); einWahl.setze(an); } knopf = null; v.aktualisiere(); } });
    let knoepfe = null;
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      if (an) gehoert.add(Math.round(f));
      const tisch = M.labor(c, W, H, .9, { raum: true }), PG = L.pg;
      // Oszilloskop: Gehäuse, Bildröhre mit Raster, Bedienfeld mit Drehknöpfen und Eingangsbuchse
      const ow = Math.min(W * .5, 560), oh = ow * .62, ox = W - ow - 40, oy = Math.max(20, tisch - oh - 6);
      PG.gehaeuse(c, ox, oy, ow, oh, { farbe: '#c3cad2', front: '#e7ebef', r: 12 });
      const sx = ox + ow * .045, sy = oy + oh * .075, sw = ow * .68, sh = oh * .85; c.fillStyle = '#161b22'; L.rr(c, sx - 6, sy - 6, sw + 12, sh + 12, 10); c.fill();
      const rg = c.createRadialGradient(sx + sw / 2, sy + sh / 2, sh * .1, sx + sw / 2, sy + sh / 2, sw * .75); rg.addColorStop(0, '#0b2a1b'); rg.addColorStop(1, '#03100a'); c.fillStyle = rg; L.rr(c, sx, sy, sw, sh, 7); c.fill();
      c.strokeStyle = 'rgba(110,231,160,.2)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 10; i++) { const x = Math.round(sx + sw * i / 10) + .5; c.moveTo(x, sy); c.lineTo(x, sy + sh); } for (let i = 0; i <= 8; i++) { const y = Math.round(sy + sh * i / 8) + .5; c.moveTo(sx, y); c.lineTo(sx + sw, y); } c.stroke();
      c.strokeStyle = 'rgba(110,231,160,.5)'; c.beginPath(); c.moveTo(sx, sy + sh / 2); c.lineTo(sx + sw, sy + sh / 2); c.moveTo(sx + sw / 2, sy); c.lineTo(sx + sw / 2, sy + sh); for (let i = 0; i <= 50; i++) { const x = sx + sw * i / 50; c.moveTo(x, sy + sh / 2 - 3); c.lineTo(x, sy + sh / 2 + 3); } for (let i = 0; i <= 40; i++) { const y = sy + sh * i / 40; c.moveTo(sx + sw / 2 - 3, y); c.lineTo(sx + sw / 2 + 3, y); } c.stroke();
      // Leuchtspur: angezeigt werden 10 Kästchen × Zeitbasis (Glimmen durch zwei übereinanderliegende Striche, kein Weichzeichner)
      const dauer = zb * 10 / 1000; c.save(); c.beginPath(); c.rect(sx, sy, sw, sh); c.clip(); c.lineJoin = 'round'; c.beginPath();
      if (mikro && analyser) { analyser.getFloatTimeDomainData(puffer); const rate = ac.sampleRate, n = Math.min(puffer.length, Math.floor(dauer * rate)); let start = 0; for (let i = 1; i < puffer.length - n; i++) if (puffer[i - 1] < 0 && puffer[i] >= 0) { start = i; break; }
        for (let i = 0; i < n; i++) { const x = sx + sw * i / n, y = sy + sh / 2 - puffer[start + i] * sh * 1.6; i ? c.lineTo(x, y) : c.moveTo(x, y); } mikF = mikF * .8 + grundfrequenz(puffer, rate) * .2; }
      else if (an) { for (let i = 0; i <= 600; i++) { const tt = dauer * i / 600, x = sx + sw * i / 600, y = sy + sh / 2 - welle(form, f * tt) * amp * sh * .42; i ? c.lineTo(x, y) : c.moveTo(x, y); } }
      else { c.moveTo(sx, sy + sh / 2); c.lineTo(sx + sw, sy + sh / 2); }
      c.strokeStyle = 'rgba(74,222,128,.16)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(74,222,128,.3)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#86efac'; c.lineWidth = 2; c.stroke(); c.restore();
      c.fillStyle = '#4ade80'; c.font = '600 12px Consolas, monospace'; c.textAlign = 'left'; c.fillText(mikro ? `Mikrofon ≈ ${mikF > 0 ? zk(mikF, 0) + ' Hz' : '–'}` : an ? `f = ${f} Hz` : 'aus', sx + 8, sy + 16);
      c.save(); L.rr(c, sx, sy, sw, sh, 7); c.clip(); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + sw * .5, sy); c.lineTo(sx + sw * .3, sy + sh); c.lineTo(sx, sy + sh); c.fill(); c.restore();
      const bx = sx + sw + ow * .04, bw = ox + ow - bx - ow * .035, bm = bx + bw / 2, kl = Math.max(9, Math.min(12, ow * .026)), zbI = [0.2, 0.5, 1, 2, 5].indexOf(zb);
      c.fillStyle = '#1e293b'; c.font = `700 ${kl}px Segoe UI`; c.textAlign = 'center'; c.fillText('Oszilloskop', bm, sy + kl); c.font = `600 ${kl - 1}px Segoe UI`; c.fillStyle = '#475569'; c.fillText('ZEIT / Kästchen', bm, sy + oh * .16);
      PG.drehknopf(c, bm, sy + oh * .3, Math.min(bw * .24, oh * .09), (zbI - 2) * .55, { skala: 4, gross: 1 }); PG.anzeige(c, bx + bw * .12, sy + oh * .43, bw * .76, oh * .09, `${zk(zb, 1)} ms`, { lcd: true, px: kl + 1 });
      c.fillStyle = '#475569'; c.font = `600 ${kl - 1}px Segoe UI`; c.textAlign = 'center'; c.fillText('Y-Verstärkung', bm, sy + oh * .6); PG.drehknopf(c, bm, sy + oh * .7, Math.min(bw * .18, oh * .065), -.4, { skala: 4, gross: 1, farbe: '#465160' });
      const bnc = [bm, sy + sh - oh * .02]; c.fillStyle = PG.verlauf(c, bnc[0] - 9, 0, bnc[0] + 9, 0, PG.STAHL); c.beginPath(); c.arc(bnc[0], bnc[1], Math.min(9, ow * .02), 0, 7); c.fill(); c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(bnc[0], bnc[1], Math.min(5, ow * .011), 0, 7); c.fill();
      c.fillStyle = an || mikro ? '#4ade80' : '#14532d'; c.beginPath(); c.arc(bx + bw * .12, sy + sh - oh * .02, 3, 0, 7); c.fill();
      // Funktionsgenerator mit Drehknöpfen, Kippschalter und Ausgangsbuchsen
      const gx = 40, gh = 172, gy = tisch - gh - 6, gw = Math.min(W * .28, 300); PG.gehaeuse(c, gx, gy, gw, gh, { farbe: '#c9d0d8', front: '#edf0f3', r: 10 });
      PG.anzeige(c, gx + 16, gy + 16, gw - 32, 38, `${f} Hz`, { px: 22, aus: false, farbe: an ? '#4ade80' : '#2f8f55' });
      c.strokeStyle = an ? '#4ade80' : '#2f8f55'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 30; i++) { const x = gx + 24 + i * .9, y = gy + 35 - welle(form, i / 20) * 8; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      const k1 = [gx + gw * .3, gy + 92], k2 = [gx + gw * .7, gy + 92], kr = Math.min(21, gw * .11); PG.drehknopf(c, k1[0], k1[1], kr, -Math.PI * .75 + Math.log2(f / 20) / Math.log2(200) * Math.PI * 1.5, { skala: 10 }); PG.drehknopf(c, k2[0], k2[1], kr, -Math.PI * .75 + amp * Math.PI * 1.5, { skala: 10 });
      c.fillStyle = '#1e293b'; c.font = '600 11px Segoe UI'; c.textAlign = 'center'; c.fillText('Frequenz ↕', k1[0], k1[1] + kr + 22); c.fillText('Amplitude ↕', k2[0], k2[1] + kr + 22);
      const ein = [gx + gw * .18, gy + gh - 22]; c.fillStyle = '#1f252d'; L.rr(c, ein[0] - 15, ein[1] - 9, 30, 18, 4); c.fill(); c.fillStyle = PG.verlauf(c, 0, ein[1] - 8, 0, ein[1] + 8, an ? ['#bbf7d0', '#22c55e', '#15803d'] : ['#94a3b8', '#64748b', '#334155']); L.rr(c, ein[0] - (an ? 1 : 13), ein[1] - 7, 14, 14, 3); c.fill();
      c.fillStyle = '#1e293b'; c.font = '700 10px Segoe UI'; c.textAlign = 'left'; c.fillText(an ? 'EIN' : 'AUS', ein[0] + 20, ein[1] + 4); if (an) L.mal.leuchten(c, ein[0] + 6, ein[1], 14, [74, 222, 128], .5);
      const b1 = [gx + gw * .72, gy + gh - 22], b2 = [gx + gw * .88, gy + gh - 22]; PG.buchse(c, b1[0], b1[1], 6.5, '#dc2626'); PG.buchse(c, b2[0], b2[1], 6.5, '#1f2937');
      knoepfe = { freq: k1, amp: k2, ein: [ein[0] + 8, ein[1]] };
      const lx = gx + gw + 70, ly = tisch - 116;
      if (mikro && !an) { // Mikrofon auf einem Tischstativ, am Eingang des Oszilloskops angeschlossen
        M.schatten(c, lx, tisch + 2, 90, 6); c.fillStyle = PG.verlauf(c, 0, tisch - 9, 0, tisch, ['#4b5563', '#161b22']); c.beginPath(); c.ellipse(lx, tisch - 5, 34, 6, 0, 0, 7); c.fill(); PG.stab(c, lx - 3, tisch - 78, 6, 72, PG.STAHL);
        PG.kabel(c, lx + 8, tisch - 60, bnc[0], bnc[1], '#1f2937', { stecker: false, w1: .9, w2: Math.PI / 2, boden: tisch - 4, dick: 3 });
        c.save(); c.translate(lx, tisch - 84); c.rotate(-.5); c.fillStyle = '#1f252d'; L.rr(c, -9, -6, 18, 16, 3); c.fill();
        c.fillStyle = PG.verlauf(c, -9, 0, 9, 0, ['#12161b', '#59626e', '#2b333d', '#0b0f14']); c.beginPath(); c.moveTo(-6, 30); c.lineTo(6, 30); c.lineTo(9, -34); c.lineTo(-9, -34); c.closePath(); c.fill();
        PG.stab(c, -10, -40, 20, 7, PG.STAHL); const kg = c.createRadialGradient(-5, -58, 2, 0, -54, 17); kg.addColorStop(0, '#e5e7eb'); kg.addColorStop(.5, '#8b949e'); kg.addColorStop(1, '#3a424d'); c.fillStyle = kg; c.beginPath(); c.arc(0, -54, 16, 0, 7); c.fill();
        c.save(); c.beginPath(); c.arc(0, -54, 16, 0, 7); c.clip(); c.strokeStyle = 'rgba(20,24,30,.45)'; c.lineWidth = .8; c.beginPath(); for (let i = -20; i <= 20; i += 3.4) { c.moveTo(i - 20, -74); c.lineTo(i + 20, -34); c.moveTo(i + 20, -74); c.lineTo(i - 20, -34); } c.stroke(); c.restore(); c.restore();
        for (let i = 0; i < 3; i++) { const r = 60 - ((zeit * 50 + i * 20) % 60) + 26; c.strokeStyle = `rgba(148,163,184,${(r - 26) / 60 * .5})`; c.lineWidth = 2; c.beginPath(); c.arc(lx - 28, tisch - 134, r, Math.PI * .9, Math.PI * 1.45); c.stroke(); } }
      else { // Lautsprecherbox: Holzgehäuse, schwarze Schallwand, Tieftöner mit Sicke, Membran und Staubschutzkalotte
        const aus = an ? Math.sin(zeit * Math.min(f, 30) * 2 * Math.PI) * amp : 0, bb = 104, bh = 176, by0 = tisch - bh, my = ly + 24, mr = 38;
        /* Koaxialkabel vom zweiten Ausgang (BNC) des Generators zum Eingang des Oszilloskops: so zeigt der Schirm die Generatorspannung */
        const bg0 = [gx + gw * .5, gy + gh - 22]; c.fillStyle = PG.verlauf(c, bg0[0] - 7, 0, bg0[0] + 7, 0, PG.STAHL); c.beginPath(); c.arc(bg0[0], bg0[1], 7, 0, 7); c.fill(); c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(bg0[0], bg0[1], 3.5, 0, 7); c.fill();
        PG.kabel(c, bg0[0], bg0[1], bnc[0], bnc[1], '#1f2937', { stecker: false, w1: Math.PI / 2, w2: Math.PI / 2, boden: tisch - 2, dick: 3.2, zug: 60 });
        PG.kabel(c, b1[0], b1[1], lx - 30, tisch - 14, '#dc2626', { w1: Math.PI / 2, w2: Math.PI * .75, boden: tisch - 5, s: .8 }); PG.kabel(c, b2[0], b2[1], lx - 16, tisch - 14, '#1f2937', { w1: Math.PI / 2, w2: Math.PI * .7, boden: tisch - 3, s: .8 });
        M.schatten(c, lx, tisch + 2, bb * 1.25, 7); M.holz(c, k => L.rr(k, lx - bb / 2, by0, bb, bh, 7), lx - bb / 2, by0, bb, bh);
        c.fillStyle = PG.verlauf(c, 0, by0, 0, tisch, ['#262c35', '#12161b']); L.rr(c, lx - bb / 2 + 7, by0 + 7, bb - 14, bh - 14, 4); c.fill();
        PG.kugel(c, lx, by0 + 34, 13, '#3a424d', '#0b0f14'); PG.kugel(c, lx, by0 + 34, 6 + aus * .4, '#aab3bd', '#39424d'); /* Hochtöner */
        c.fillStyle = PG.verlauf(c, lx - mr, my - mr, lx + mr, my + mr, ['#6b7581', '#2b333d', '#12161b']); c.beginPath(); c.arc(lx, my, mr + 4, 0, 7); c.fill();
        c.fillStyle = '#0b0f14'; c.beginPath(); c.arc(lx, my, mr, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; c.beginPath(); c.arc(lx, my, mr - 3, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
        const mg = c.createRadialGradient(lx - 4, my - 6, 3, lx, my, mr - 7 + aus); mg.addColorStop(0, '#1b2129'); mg.addColorStop(.55, '#39424d'); mg.addColorStop(1, '#59626e'); c.fillStyle = mg; c.beginPath(); c.arc(lx, my, mr - 7 + aus * 1.2, 0, 7); c.fill();
        PG.kugel(c, lx, my, 12 + aus * 2.4, '#6b7581', '#12161b');
        c.fillStyle = '#aab3bd'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { c.beginPath(); c.arc(lx + a * (mr + 1) * .74, my + b * (mr + 1) * .74, 1.8, 0, 7); c.fill(); });
        if (an) for (let i = 0; i < 4; i++) { const r = ((zeit * 80 + i * 34) % 136) + 54; c.strokeStyle = `rgba(148,163,184,${(1 - (r - 54) / 136) * .65 * amp})`; c.lineWidth = 2.2; c.beginPath(); c.arc(lx, my, r, -.62, .62); c.stroke(); } }
      c.fillStyle = ink; c.font = '700 18px Segoe UI'; c.textAlign = 'left'; c.fillText(an ? `🔊 Ton: ${f} Hz – Periodendauer T = ${z(1000 / f, 2)} ms` : mikro ? '🎤 Mikrofon: sprich, singe oder pfeife!' : 'Ton aus – Schalter EIN antippen', 16, 28);
    });
    const fSl = v.slider({ label: 'Frequenz f', min: 20, max: 4000, step: 1, wert: f, einheit: 'Hz', onInput: x => { f = x; aktualisiereTon(); } });
    const aSl = v.slider({ label: 'Amplitude (Lautstärke)', min: 0, max: 100, step: 5, wert: amp * 100, einheit: '%', onInput: x => { amp = x / 100; aktualisiereTon(); } });
    const einWahl = v.wahl([[false, '🔇 aus'], [true, '🔊 Ton an']], an, w => { w ? tonAn() : tonAus(); });
    v.regler.append(einWahl, fSl, h('div', { class: 'reihe' }, ...[[262, 'c′ 262'], [440, 'a′ 440'], [880, 'a″ 880'], [1000, '1 kHz']].map(([w, t]) => v.knopf(t, () => { f = w; fSl.setze(w); aktualisiereTon(); }))), aSl,
      v.titel('Klangfarbe (Schwingungsform)'), v.wahl(Object.entries(FORMEN), form, w => { form = w; aktualisiereTon(); }),
      v.titel('Oszilloskop: Zeit pro Kästchen'), v.wahl([[0.2, '0,2 ms'], [0.5, '0,5 ms'], [1, '1 ms'], [2, '2 ms'], [5, '5 ms']], zb, w => { zb = w; }),
      v.titel('Mikrofon'), v.wahl([[false, 'aus'], [true, '🎤 eigene Stimme messen']], mikro, w => { if (w) { tonAus(); einWahl.setze(false); mikroAn(); } else mikroAus(); }),
      v.knopf('📏 Messwert speichern (f und T)', () => { const ff = mikro ? Math.round(mikF) : f; if (!ff) return L.toast('Kein Ton.'); messungen.push({ f: ff, T: 1000 / ff, amp, quelle: mikro ? 'Mikrofon' : 'Generator' }); L.toast(`Gespeichert: f = ${ff} Hz, T = ${z(1000 / ff, 2)} ms`); }, 'prim'),
      v.text('Die Knöpfe am Funktionsgenerator lassen sich mit dem Finger drehen (nach oben ziehen = mehr). Achtung, nicht zu laut stellen!'));
    v.schritte([
      { text: 'Schalte den <b>Ton an</b> und stelle <b>440 Hz</b> ein (Kammerton a′). Beschreibe die Linie am Oszilloskop.', pruef: () => gehoert.has(440) },
      { text: 'Stelle <b>880 Hz</b> ein. Klingt der Ton höher oder tiefer? Wie verändert sich die Linie?', pruef: () => gehoert.has(880), tipp: 'Doppelte Frequenz = eine Oktave höher. Die Wellen liegen doppelt so dicht.' },
      { text: 'Lies die <b>Periodendauer T</b> am Oszilloskop ab (Kästchen zählen × Zeit pro Kästchen) und speichere den Messwert.', ziel: 'Einen Messwert speichern.', pruef: () => messungen.length >= 1 },
      { text: 'Verändere die <b>Amplitude</b>. Was hörst du, was siehst du?', pruef: () => amp !== 0.5 },
      { text: 'Probiere andere <b>Schwingungsformen</b>: Gleiche Tonhöhe, aber anderer Klang.', pruef: () => form !== 'sine' },
      { text: 'Bonus: Schalte das <b>Mikrofon</b> an und singe einen Ton. Welche Frequenz hat deine Stimme?' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [messungen.length ? v.tabelle(['Quelle', 'Frequenz f', 'Periodendauer T', 'f · T'], messungen.map(m => [m.quelle, m.f + ' Hz', z(m.T, 2) + ' ms', z(m.f * m.T / 1000, 2)])) : v.text('Noch keine Messwerte.'),
      v.merke('Tonhöhe:', 'Je größer die Frequenz f, desto höher der Ton. f = 1 : T (1 Hz = 1 Schwingung pro Sekunde).'),
      v.merke('Lautstärke:', 'Je größer die Amplitude (Ausschlag), desto lauter der Ton.'),
      v.merke('Hörbereich:', 'Menschen hören etwa 16 Hz bis 20 000 Hz. Darunter: Infraschall, darüber: Ultraschall (Fledermäuse, Ultraschallgerät).'),
      v.merke('Klangfarbe:', 'Ein reiner Ton ist eine Sinusschwingung. Instrumente und Stimmen klingen verschieden, weil ihre Schwingungsform anders ist – bei gleicher Tonhöhe.')]);
    v.intern = { welle };
  }
});

// =====================================================================
// Schallgeschwindigkeit mit dem Echo: c = 2·d / t;  in Luft c ≈ 331,5 m/s + 0,6 m/s pro °C
// =====================================================================
L.versuch({ id: 'schall', fach: 'physik', bereich: 'Akustik & Schwingungen', icon: '👏', titel: 'Schallgeschwindigkeit (Echo)', jg: '7–9',
  kurz: 'Vor einer Hauswand klatschen und die Zeit bis zum Echo messen – per Hand oder mit Mikrofon. Daraus die Schallgeschwindigkeit berechnen; Einfluss der Temperatur.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let d = 170, temp = 20, methode = 'mikro', lauf = null, messungen = [], zeit = 0;
    const cSchall = () => 331.5 + 0.6 * temp;
    const klatsch = () => { if (lauf && !lauf.fertig) return; const echo = 2 * d / cSchall(); lauf = { t: 0, echo, gestoppt: null, fertig: false, reakt: methode === 'hand' ? 0.12 + Math.random() * 0.16 : 0 }; };
    const stopp = () => { if (!lauf || lauf.fertig || methode !== 'hand') return; lauf.gestoppt = lauf.t; };
    v.zeiger(C.cv, { down: () => { if (lauf && !lauf.fertig && methode === 'hand' && lauf.t > 0.05) stopp(); else klatsch(); } });
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Landschaft: Himmel, Wiese, Hauswand
      /* Labor-Look T4: gemeinsame Landschaft (hell = Tag, dunkel = Abenddämmerung) mit Wiese; Wolken aus M.wolke ziehen langsam */
      const boden = M.landschaft(c, W, H, { horizont: .78, boden: 'wiese' }), dk = L.dunkel();
      [[.18, .14, 1], [.47, .09, .8], [.72, .2, 1.2]].forEach(([fx, fy, gr], i) => { const x = ((fx * W + zeit * (6 + i * 3)) % (W + 200)) - 100, y = fy * H; M.wolke(c, x + 14 * gr, y + 14 * gr, gr * 1.15); });
      const k = L.clamp(Math.min(W / 1100, H / 700), .7, 1.6), fs = 9.4 * k /* Pixel je 10 cm der Figur */, px0 = 56 * k + 3.3 * fs, hb = Math.min(4.4 * fs * 10, W * .4), wx = W - hb, /* sichtbarer Teil des Hauses; es läuft rechts aus dem Bild */ sk = (wx - px0) / d, handY = boden - 11.3 * fs; // m → px (Abstand Hände – Hauswand)
      // Haus (Giebelseite) im selben Maßstab wie die Person (mp Pixel je Meter): 8 m breit, Sockel 0,3 m, Erdgeschoss 2,8 m, Satteldach 30°.
      // Haustür 1,0 m × 2,0 m (höher als die Person mit 1,7 m), Fenster 1,0 m × 1,3 m mit Brüstung 0,9 m. Die linke Hauswand wirft den Schall zurück; rechts läuft das Haus aus dem Bild.
      const mp = fs * 10, sock = .3 * mp, ht = boden - 3.1 * mp, hb8 = 8 * mp, dachH = hb8 / 2 * Math.tan(Math.PI / 6), xf = wx + hb8 / 2;
      M.schatten(c, wx + hb * .55, boden + 3, hb * 1.5, 9 * k, .3);
      const wand = c.createLinearGradient(wx, 0, wx + hb8, 0); wand.addColorStop(0, '#8c4127'); wand.addColorStop(.04, '#b25a37'); wand.addColorStop(1, '#a04e2f');
      const wandPfad = () => { c.beginPath(); c.moveTo(wx, boden); c.lineTo(wx, ht); c.lineTo(xf, ht - dachH); c.lineTo(wx + hb8, ht); c.lineTo(wx + hb8, boden); c.closePath(); };
      wandPfad(); c.fillStyle = wand; c.fill(); c.save(); wandPfad(); c.clip();
      c.strokeStyle = 'rgba(255,232,214,.2)'; c.lineWidth = 1; c.beginPath(); const zh = .075 * mp, zb = .25 * mp; for (let y = boden, r = 0; y > ht - dachH; y -= zh, r++) { c.moveTo(wx, y); c.lineTo(Math.min(W, wx + hb8), y); for (let x = wx + (r % 2 ? 0 : zb / 2); x < Math.min(W, wx + hb8); x += zb) { c.moveTo(x, y); c.lineTo(x, y - zh); } } c.stroke(); /* Klinker 24 cm × 7,5 cm */
      c.fillStyle = dk ? '#4b5563' : '#8b929b'; c.fillRect(wx, boden - sock, hb8, sock); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(wx, boden - sock, hb8, 1.5); /* Sockel */
      c.restore();
      /* Dach mit Überstand und Ortgang, Schornstein */
      c.fillStyle = '#6b7280'; c.fillRect(wx + 2.4 * mp, ht - 2.4 * mp * Math.tan(Math.PI / 6) - .9 * mp, .45 * mp, 1.2 * mp); c.fillStyle = '#4b5563'; c.fillRect(wx + 2.35 * mp, ht - 2.4 * mp * Math.tan(Math.PI / 6) - .95 * mp, .55 * mp, .1 * mp);
      c.lineJoin = 'miter'; c.strokeStyle = '#4a2416'; c.lineWidth = .2 * mp; c.beginPath(); c.moveTo(wx - .45 * mp, ht + .3 * mp); c.lineTo(xf, ht - dachH - .08 * mp); c.lineTo(wx + hb8 + .45 * mp, ht + .3 * mp); c.stroke();
      c.strokeStyle = '#7a3b22'; c.lineWidth = .06 * mp; c.beginPath(); c.moveTo(wx - .47 * mp, ht + .2 * mp); c.lineTo(xf, ht - dachH - .18 * mp); c.lineTo(wx + hb8 + .47 * mp, ht + .2 * mp); c.stroke();
      const fenster = (x, y, w2, h2) => { const r0 = .06 * mp; c.fillStyle = '#f1f5f9'; L.rr(c, x - r0, y - r0, w2 + 2 * r0, h2 + 2 * r0, 2); c.fill(); const fg = c.createLinearGradient(x, y, x + w2, y + h2); fg.addColorStop(0, dk ? '#fde9a8' : '#cfe8fb'); fg.addColorStop(1, dk ? '#f2a93b' : '#6fb1dc'); c.fillStyle = fg; c.fillRect(x, y, w2, h2);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x, y + h2 * .7); c.lineTo(x + w2 * .7, y); c.lineTo(x + w2, y); c.lineTo(x, y + h2); c.fill();
        c.fillStyle = '#f1f5f9'; c.fillRect(x + w2 / 2 - .03 * mp, y, .06 * mp, h2); c.fillRect(x, y + h2 * .3, w2, .05 * mp); c.fillStyle = '#d5dbe1'; c.fillRect(x - .12 * mp, y + h2 + r0, w2 + .24 * mp, .07 * mp); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - .12 * mp, y + h2 + r0 + .07 * mp, w2 + .24 * mp, .03 * mp); }; /* Fensterbank */
      const fb = boden - sock - .9 * mp; fenster(wx + 2.6 * mp, fb - 1.3 * mp, 1.0 * mp, 1.3 * mp); fenster(wx + 5.4 * mp, fb - 1.3 * mp, 1.0 * mp, 1.3 * mp); fenster(xf - .5 * mp, ht - 1.6 * mp, 1.0 * mp, 1.1 * mp); /* Erdgeschoss, Giebelfenster */
      /* Haustür 1,0 m × 2,0 m mit Zarge, zwei Stufen à 15 cm */
      const tx = wx + .9 * mp, tw = 1.0 * mp, th = 2.0 * mp, ty0 = boden - sock - th; c.fillStyle = '#f1f5f9'; L.rr(c, tx - .07 * mp, ty0 - .07 * mp, tw + .14 * mp, th + .07 * mp, 2); c.fill();
      const tg0 = c.createLinearGradient(tx, 0, tx + tw, 0); tg0.addColorStop(0, '#1f5a4a'); tg0.addColorStop(1, '#174437'); c.fillStyle = tg0; c.fillRect(tx, ty0, tw, th); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.2; c.strokeRect(tx + .14 * mp, ty0 + .16 * mp, tw - .28 * mp, th * .38); c.strokeRect(tx + .14 * mp, ty0 + th * .5, tw - .28 * mp, th * .42);
      c.fillStyle = 'rgba(207,232,251,.55)'; c.fillRect(tx + .3 * mp, ty0 + .22 * mp, tw - .6 * mp, th * .3); /* Glaseinsatz */
      c.fillStyle = '#e0b84a'; c.fillRect(tx + .12 * mp, ty0 + th * .5 - .02 * mp, .14 * mp, .04 * mp); c.fillStyle = dk ? '#6b7280' : '#aab1ba'; c.fillRect(tx - .25 * mp, boden - sock, tw + .5 * mp, .15 * mp); c.fillRect(tx - .45 * mp, boden - .15 * mp, tw + .9 * mp, .15 * mp); /* Drücker, Türstufen */
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(wx, ht + .1 * mp, .05 * mp, boden - ht - .1 * mp); /* Schattenkante: reflektierende Wand */
      // Person (Blick zur Hauswand), klatscht vor der Brust in die Hände
      const kl = lauf && lauf.t < 0.12, yF = boden, spalt = kl ? .1 * fs : (.95 + .18 * Math.sin(zeit * 3)) * fs; // Hände auseinander bzw. beim Klatschen zusammen
      M.figur(c, px0 - 3.3 * fs, yF, fs, { farbe: '#0f8a7e', hose: '#27406b', haare: 'bob', haarFarbe: 'braun', haut: 'hell', kleidung: 'pulli', armV: [px0 - spalt, handY + .25 * fs], armH: [px0 + spalt, handY - .1 * fs], handWV: -.75, handWH: -1.05, mund: kl ? 'offen' : 'laecheln' });
      if (kl) { c.strokeStyle = '#f59e0b'; c.lineWidth = 2.2 * k; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const w = -Math.PI / 2 + (i - 2) * .5; c.beginPath(); c.moveTo(px0 + Math.cos(w) * 1.5 * fs, handY - .3 * fs + Math.sin(w) * 1.5 * fs); c.lineTo(px0 + Math.cos(w) * 2.4 * fs, handY - .3 * fs + Math.sin(w) * 2.4 * fs); c.stroke(); } c.lineCap = 'butt'; }
      // Messmikrofon auf Dreibeinstativ, Kabel zum Zeitmessgerät (Mikrofon-Messung)
      if (methode === 'mikro') { const mx = px0 + 5.2 * fs, mh = 9.6 * fs; c.lineCap = 'round'; c.strokeStyle = '#1f2937'; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(mx, yF - 2.2 * fs); c.lineTo(mx - 2 * fs, yF); c.moveTo(mx, yF - 2.2 * fs); c.lineTo(mx + 2 * fs, yF); c.moveTo(mx, yF - 2.2 * fs); c.lineTo(mx + .3 * fs, yF + 3 * k); c.stroke();
        const sg = c.createLinearGradient(mx - 2 * k, 0, mx + 2 * k, 0); sg.addColorStop(0, '#4b5563'); sg.addColorStop(.5, '#cbd5e1'); sg.addColorStop(1, '#374151'); c.fillStyle = sg; c.fillRect(mx - 1.8 * k, yF - mh, 3.6 * k, mh - 2 * fs); c.fillStyle = '#111827'; L.rr(c, mx - 3.4 * k, yF - mh * .55, 6.8 * k, 9 * k, 2 * k); c.fill();
        c.save(); c.translate(mx, yF - mh); c.rotate(-.9); const mg = c.createLinearGradient(0, -5 * k, 0, 5 * k); mg.addColorStop(0, '#6b7280'); mg.addColorStop(.45, '#1f2937'); mg.addColorStop(1, '#0b0f17'); c.fillStyle = mg; L.rr(c, -9 * k, -4.6 * k, 26 * k, 9.2 * k, 3 * k); c.fill();
        const kg = c.createRadialGradient(-12 * k, -2 * k, 1, -11 * k, 0, 8 * k); kg.addColorStop(0, '#e5e7eb'); kg.addColorStop(1, '#6b7280'); c.fillStyle = kg; c.beginPath(); c.arc(-11 * k, 0, 7 * k, 0, 7); c.fill(); c.strokeStyle = 'rgba(31,41,55,.55)'; c.lineWidth = .8; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-11 * k + i * 2.6 * k, -6 * k); c.lineTo(-11 * k + i * 2.6 * k, 6 * k); c.stroke(); } c.restore();
        c.strokeStyle = '#111827'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(mx + 2 * k, yF - mh * .55 + 9 * k); c.bezierCurveTo(mx + 1.5 * fs, yF - 3 * fs, mx + 2.2 * fs, yF + 6 * k, mx + 4.4 * fs, yF - 5 * k); c.stroke(); c.lineCap = 'butt';
        const gx = mx + 4.2 * fs, gw = 56 * k, gh = 26 * k; M.schatten(c, gx + gw / 2, yF + 2, gw * 1.3, 4 * k, .3); const gg = c.createLinearGradient(0, yF - gh, 0, yF); gg.addColorStop(0, '#475569'); gg.addColorStop(1, '#1e293b'); c.fillStyle = gg; L.rr(c, gx, yF - gh, gw, gh, 4 * k); c.fill();
        c.fillStyle = '#a7f3d0'; L.rr(c, gx + 6 * k, yF - gh + 6 * k, gw - 22 * k, gh - 13 * k, 2 * k); c.fill(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(gx + gw - 8 * k, yF - gh / 2 - 1 * k, 3 * k, 0, 7); c.fill(); } /* Anzeige des Messgeräts oben groß */
      // Schallwellen: hin (Kreisbogen um die Hände) und zurück (Echo = Kreisbogen um das Spiegelbild der Schallquelle hinter der Wand)
      if (lauf) { lauf.t += dt; const weg = cSchall() * lauf.t, xq = px0, yq = handY, xs = 2 * wx - xq;
        c.save(); c.beginPath(); c.rect(0, yq - 170, wx, boden - yq + 170); c.clip(); c.lineWidth = 3; // nur ein Ausschnitt der Wellenfronten um die Höhe der Hände
        for (let i = 0; i < 3; i++) { const r = weg - i * 12; if (r <= 0) continue;
          if (r < d) { c.strokeStyle = `rgba(37,99,235,${.75 - i * .22})`; c.beginPath(); c.arc(xq, yq, r * sk, -0.55, 0.55); c.stroke(); }
          else if (r < 2 * d) { c.strokeStyle = `rgba(220,38,38,${.75 - i * .22})`; c.beginPath(); c.arc(xs, yq, r * sk, Math.PI - .55, Math.PI + .55); c.stroke(); } }
        c.restore();
        if (!lauf.fertig && lauf.t >= lauf.echo + lauf.reakt && (methode === 'mikro' || lauf.gestoppt != null || lauf.t > lauf.echo + 2)) {
          const tm = methode === 'mikro' ? lauf.echo : (lauf.gestoppt ?? null); lauf.fertig = true;
          if (tm != null) { messungen.push({ d, temp, t: tm, methode }); v.aktualisiere(); } else L.toast('Zu spät gestoppt – noch einmal!'); }
        if (methode === 'hand' && lauf.gestoppt == null && lauf.t >= lauf.echo && !lauf.fertig) { /* Echo kommt an – jetzt tippen */ } }
      // Maßband und Stoppuhr
      L.pfeil(c, (px0 + wx) / 2, boden + 26, px0, boden + 26, ink, 1.8, 9); L.pfeil(c, (px0 + wx) / 2, boden + 26, wx, boden + 26, ink, 1.8, 9);
      c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(px0, boden + 16); c.lineTo(px0, boden + 36); c.moveTo(wx, boden + 16); c.lineTo(wx, boden + 36); c.stroke();
      M.text(c, `d = ${d} m (Strecke verkürzt gezeichnet)`, (px0 + wx) / 2, boden + 48, { stufe: 'status', al: 'center', halo: true });
      { /* Unterbrechung der gestauchten Strecke: zwei Wellenlinien quer über Wiese und Maßpfeil */ const bx = px0 + (wx - px0) * .86; c.fillStyle = dk ? '#2b5428' : '#66a34c'; c.beginPath(); c.moveTo(bx - 5, boden); c.lineTo(bx + 7, boden); c.lineTo(bx + 11, boden + 40); c.lineTo(bx - 1, boden + 40); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.6;
        [-5, 7].forEach(dx => { c.beginPath(); for (let i = 0; i <= 8; i++) { const yy = boden - 6 + i * 6; c.lineTo(bx + dx + yy * .0 + (yy - boden) * .1 + Math.sin(i * 1.6) * 3, yy); } c.stroke(); }); }
      const ux = W / 2, uy = 26, tAnz = !lauf ? 0 : methode === 'mikro' ? Math.min(lauf.t, lauf.echo) : (lauf.gestoppt ?? lauf.t);
      /* großes Zeitmessgerät: Kunststoffgehäuse mit Fase und Schlagschatten, LCD-Feld mit Glanz */
      c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, ux - 106, uy + 5, 220, 70, 14); c.fill();
      c.fillStyle = L.pg.verlauf(c, 0, uy, 0, uy + 70, ['#4a5668', '#2a3342', '#161c26']); L.rr(c, ux - 110, uy, 220, 70, 14); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ux - 98, uy + 1.5); c.lineTo(ux + 98, uy + 1.5); c.stroke();
      c.fillStyle = '#0b0f14'; L.rr(c, ux - 98, uy + 10, 196, 50, 9); c.fill(); c.fillStyle = L.pg.verlauf(c, 0, uy + 12, 0, uy + 58, ['#b9f5d8', '#a7f3d0', '#8ee0bb']); L.rr(c, ux - 96, uy + 12, 192, 46, 8); c.fill();
      c.fillStyle = 'rgba(6,78,59,.08)'; c.font = '700 30px Consolas, monospace'; c.fillText('8,888 s', ux, uy + 46);
      c.fillStyle = '#064e3b'; c.fillText(z(tAnz, 3) + ' s', ux, uy + 46); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(ux - 96, uy + 12); c.lineTo(ux + 10, uy + 12); c.lineTo(ux - 30, uy + 58); c.lineTo(ux - 96, uy + 58); c.closePath(); c.fill();
      M.text(c, methode === 'hand' ? (lauf && !lauf.fertig ? '👆 Tippe, sobald das Echo zurück ist!' : '👏 Antippen = klatschen, Stoppuhr startet') : '👏 Antippen = klatschen; das Mikrofon stoppt beim Echo automatisch', 14, H - 16, { stufe: 'text', halo: true });
      M.status(c, `Lufttemperatur ${temp} °C`);
    });
    v.regler.append(v.slider({ label: 'Abstand zur Wand d', min: 50, max: 340, step: 10, wert: d, einheit: 'm', onInput: x => { d = x; } }),
      v.slider({ label: 'Lufttemperatur', min: -20, max: 40, step: 5, wert: temp, einheit: '°C', onInput: x => { temp = x; } }),
      v.titel('Zeitmessung'), v.wahl([['mikro', '🎤 Mikrofon (genau)'], ['hand', '⏱ Stoppuhr per Hand']], methode, w => { methode = w; }),
      h('div', { class: 'reihe' }, v.knopf('👏 Klatschen', klatsch, 'prim'), v.knopf('⏱ Stopp', stopp), v.knopf('Messungen löschen', () => { messungen = []; })),
      v.text('Per Hand misst man ungenauer: Unsere Reaktionszeit beträgt etwa 0,1–0,3 s.'));
    v.schritte([
      { text: 'Stelle <b>d = 170 m</b> und Mikrofon-Messung ein. <b>Klatsche</b> (Bild antippen). Wie lange braucht das Echo?', pruef: () => messungen.some(m => m.methode === 'mikro') },
      { text: 'Berechne die Schallgeschwindigkeit: <b>c = 2 · d : t</b>. Warum 2 · d?', tipp: 'Der Schall muss zur Wand und wieder zurück.' },
      { text: 'Miss nun <b>per Hand</b> mit der Stoppuhr (dreimal). Wie genau ist das?', ziel: 'Drei Handmessungen.', pruef: () => messungen.filter(m => m.methode === 'hand').length >= 3 },
      { text: 'Ändere die <b>Temperatur</b> und miss erneut mit dem Mikrofon. Ändert sich c?', pruef: () => new Set(messungen.filter(m => m.methode === 'mikro').map(m => m.temp)).size >= 2 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => { const out = [];
      if (messungen.length) { out.push(v.tabelle(['Messung', 'd', 'Temp.', 't', 'c = 2d : t'], messungen.map(m => [m.methode === 'hand' ? 'per Hand' : 'Mikrofon', m.d + ' m', m.temp + ' °C', z(m.t, 3) + ' s', zk(2 * m.d / m.t, 0) + ' m/s'])));
        const hand = messungen.filter(m => m.methode === 'hand'); if (hand.length >= 2) { const cs = hand.map(m => 2 * m.d / m.t), mw = cs.reduce((a, b) => a + b) / cs.length; out.push(v.text(`Handmessungen: Mittelwert ${zk(mw, 0)} m/s, Spannweite ${zk(Math.max(...cs) - Math.min(...cs), 0)} m/s – wegen der Reaktionszeit zu klein und streuend.`, '')); } }
      else out.push(v.text('Noch keine Messung.'));
      out.push(v.merke('Schallgeschwindigkeit in Luft:', `c ≈ 331,5 m/s + 0,6 m/s · ϑ/°C. Bei ${temp} °C: c ≈ ${zk(cSchall(), 1)} m/s (rund 343 m/s bei 20 °C).`),
        v.merke('Echo:', 'Der Schall wird an der Wand zurückgeworfen (reflektiert). Er legt dabei den Weg 2 · d zurück.'),
        v.merke('Zum Vergleich:', 'In Wasser etwa 1480 m/s, in Stahl etwa 5000 m/s. Licht ist fast eine Million Mal schneller – darum sieht man den Blitz vor dem Donner.'));
      return out; });
    v.intern = { c: tt => { temp = tt; return cSchall(); } };
  }
});

// =====================================================================
// Solarmodul: Sonnenstand für Niedersachsen (52,4° N), Einstrahlung auf das geneigte Modul.
// sin h = sin φ·sin δ + cos φ·cos δ·cos ω;  Direktstrahlung 1361 W/m²·0,7^(AM^0,678), AM = 1/sin h (Meinel)
// cos θ = sin h·cos β + cos h·sin β·cos(Azimut);  P = (E_direkt·cos θ + E_diffus) · A · η
// =====================================================================
const PHI = 52.4 * Math.PI / 180, MODUL_A = 1.7, ETA = 0.2;
const JAHRESZEIT = { sommer: ['Sommer (21. Juni)', 23.44], fruehling: ['Frühling/Herbst (21. März)', 0], winter: ['Winter (21. Dez.)', -23.44] };
function sonne(stunde, dekl) { const d = dekl * Math.PI / 180, w = (stunde - 12) * 15 * Math.PI / 180;
  const sh = Math.sin(PHI) * Math.sin(d) + Math.cos(PHI) * Math.cos(d) * Math.cos(w), hh = Math.asin(sh);
  const az = Math.atan2(Math.sin(w), Math.cos(w) * Math.sin(PHI) - Math.tan(d) * Math.cos(PHI)); // von Süden aus, positiv nach Westen
  return { h: hh, az }; }
function leistung(stunde, dekl, beta, wolken) { const s = sonne(stunde, dekl); if (s.h <= 0) return { P: 0, E: 0, cos: 0, s };
  const am = 1 / Math.sin(s.h), edir = 1361 * Math.pow(0.7, Math.pow(am, 0.678)) * (1 - wolken), b = beta * Math.PI / 180;
  const cosT = Math.max(0, Math.sin(s.h) * Math.cos(b) + Math.cos(s.h) * Math.sin(b) * Math.cos(s.az)), ediff = (0.1 * 1361 * Math.sin(s.h) * (1 - wolken * .3) + wolken * 120 * Math.sin(s.h)) * (1 + Math.cos(b)) / 2;
  const E = edir * cosT + ediff; return { P: E * MODUL_A * ETA, E, cos: cosT, s }; }
L.versuch({ id: 'solar', fach: 'physik', bereich: 'Energie & Messen', icon: '☀️', titel: 'Solarmodul ausrichten', jg: '7–10',
  kurz: 'Die Sonne wandert über den Himmel (Niedersachsen, Sommer/Winter). Neigung des Solarmoduls einstellen, Leistung messen, Tagesertrag vergleichen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let stunde = 12, jz = 'fruehling', beta = 30, wolken = 0, laeuft = false, zieh = false, geo = null, versuche = [];
    v.zeiger(C.cv, { down: p => { if (geo && Math.hypot(p.x - geo.mx, p.y - geo.my) < 90) zieh = true; }, // in der Seitenansicht: Nordkante des Moduls ziehen
      move: p => { if (!zieh) return; const dx = Math.abs(p.x - geo.mx), dy = geo.my - p.y; beta = Math.round(L.clamp(Math.atan2(Math.max(0, dy), Math.max(1, dx)) * 180 / Math.PI, 0, 90)); bSl.setze(beta); v.aktualisiere(); }, up: () => { zieh = false; } });
    const tagesertrag = b => { let e = 0; for (let t = 3; t <= 21; t += 0.1) e += leistung(t, JAHRESZEIT[jz][1], b, wolken).P * 0.1; return e / 1000; }; // kWh
    v.loop(dt => {
      if (laeuft) { stunde += dt * 1.2; if (stunde > 21) { stunde = 21; laeuft = false; } uSl.setze(Math.round(stunde * 4) / 4); }
      const W = C.w, H = C.h, ink = L.farbe('text'), l = leistung(stunde, JAHRESZEIT[jz][1], beta, wolken), s = l.s; c.clearRect(0, 0, W, H);
      const tag = Math.max(0, Math.sin(s.h)), PG = L.pg, daemm = s.h > 0 ? Math.max(0, 1 - tag * 3.2) : 0;
      /* Labor-Look T4: gemeinsame Landschaft. Himmel folgt dem Sonnenstand: Nacht unter dem Horizont, Dämmerung bei tiefer Sonne, sonst Tag (im dunklen Design immer Dämmerblau) */
      const boden = M.landschaft(c, W, H, { horizont: .8, boden: 'wiese', zeit: s.h <= 0 ? 'nacht' : daemm > .55 ? 'daemmerung' : 'tag' });
      if (daemm > 0 && !L.dunkel()) { const ag = c.createLinearGradient(0, boden * .45, 0, boden); ag.addColorStop(0, 'rgba(255,170,90,0)'); ag.addColorStop(.8, `rgba(255,170,90,${(.3 * daemm).toFixed(3)})`); ag.addColorStop(1, `rgba(255,170,90,${(.12 * daemm).toFixed(3)})`); c.fillStyle = ag; c.fillRect(0, boden * .45, W, boden * .55); } /* Abendrot am Horizont */
      const wolke = (x, y, sk, a) => { [[0, 0, 30], [30, 6, 23], [-30, 8, 22], [10, -14, 22], [-12, -8, 20], [52, 12, 15], [-50, 13, 14]].forEach(([dx, dy, r]) => { const g = c.createRadialGradient(x + dx * sk, y + dy * sk - r * sk * .25, r * sk * .1, x + dx * sk, y + dy * sk, r * sk), h1 = Math.round(250 - wolken * 60), h2 = Math.round(232 - wolken * 80);
        g.addColorStop(0, `rgba(${h1},${h1},${h1},${a})`); g.addColorStop(.65, `rgba(${h2},${h2 + 4},${h2 + 10},${a * .8})`); g.addColorStop(1, `rgba(${h2},${h2 + 4},${h2 + 10},0)`); c.fillStyle = g; c.beginPath(); c.arc(x + dx * sk, y + dy * sk, r * sk, 0, 7); c.fill(); }); };
      // Sonnenbahn (Blick nach Süden: Osten links, Westen rechts)
      const mx0 = W / 2, R = Math.min(W * .45, H * .7), bahn = []; for (let t = 3; t <= 21; t += 0.25) { const q = sonne(t, JAHRESZEIT[jz][1]); if (q.h > 0) bahn.push([mx0 + Math.sin(q.az) * R * Math.cos(q.h), boden - Math.sin(q.h) * R]); }
      c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); bahn.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      const b = beta * Math.PI / 180, pw = 190, ph = Math.max(7, 110 * Math.sin(b)), gx = mx0, gy = boden - 44 - ph;
      if (s.h > 0) { const sx = mx0 + Math.sin(s.az) * R * Math.cos(s.h), sy = boden - Math.sin(s.h) * R, kraft = (1 - wolken) * (.4 + .6 * tag);
        c.save(); c.beginPath(); c.rect(0, 0, W, boden - H * .045); c.clip(); /* tiefe Sonne verschwindet hinter den Hügeln */
        M.leuchten(c, sx, sy, 120, [255, 236, 170], .55 * (.4 + .6 * tag)); M.leuchten(c, sx, sy, 56, [255, 246, 205], .9);
        const sg = c.createRadialGradient(sx - 5, sy - 5, 2, sx, sy, 22); sg.addColorStop(0, '#fffef2'); sg.addColorStop(.6, daemm > .4 ? '#ffc65a' : '#ffe682'); sg.addColorStop(1, daemm > .4 ? '#f98b2b' : '#fdb92e'); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 22, 0, 7); c.fill(); c.restore();
        // Lichtbündel zum Modul (weicher Kegel statt einzelner Striche)
        if (kraft > .02) { const lg = c.createLinearGradient(sx, sy, gx, gy + ph / 2); lg.addColorStop(0, `rgba(255,236,150,${.34 * kraft})`); lg.addColorStop(1, `rgba(255,236,150,${.1 * kraft})`); c.fillStyle = lg; c.beginPath(); c.moveTo(sx - 16, sy); c.lineTo(sx + 16, sy); c.lineTo(gx + pw / 2, gy + ph / 2); c.lineTo(gx - pw / 2, gy + ph / 2); c.closePath(); c.fill(); } }
      if (wolken > 0) for (let i = 0; i < 7; i++) { const a = L.clamp(wolken * 7 - i * .8, 0, 1); if (a > 0) wolke(((i * 233 + 80) % (W + 160)) - 80, 58 + (i % 3) * 34, 1.25 + (i % 2) * .5, .93 * a); }
      // Himmelsrichtungen als Schilder (Labor-Look M.schild)
      M.schild(c, 'Osten', 16, Math.min(boden - 18, H - 206)); /* über dem Seitenansicht-Kasten */ M.schild(c, 'Süden', mx0, boden + 24, { al: 'center' }); M.schild(c, 'Westen', W - 16, boden - 18, { al: 'right' });
      // Solarmodul auf dem Gestell. Der Blick geht nach Süden, das Modul zeigt zur Sonne – wir sehen also seine Rückseite:
      // Aluminiumrahmen, Glas-Glas-Modul (die Zellen sind auch von hinten zu sehen), Montageschienen, Anschlussdose mit Kabeln. Je flacher es liegt, desto schmaler erscheint es.
      M.schatten(c, gx, boden + 3, pw * 1.3, 9, .3);
      [-.34, .34].forEach(a => { const px = gx + a * pw; PG.stab(c, px + 22 - 2.5, gy + ph - 2, 5, boden - gy - ph + 2, ['#59626e', '#8b949e', '#59626e']); /* kurze Stütze vorn (weiter weg) */ });
      c.fillStyle = PG.verlauf(c, 0, gy, 0, gy + ph, ['#e8ecf0', '#bfc7cf']); c.fillRect(gx - pw / 2, gy, pw, ph); c.fillStyle = PG.verlauf(c, gx - pw / 2, gy, gx + pw / 2, gy + ph, ['#16285a', '#22408c', '#14244f']); c.fillRect(gx - pw / 2 + 4, gy + Math.min(4, ph * .2), pw - 8, ph - Math.min(8, ph * .4));
      if (ph > 16) { c.strokeStyle = 'rgba(214,224,236,.5)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 8; i++) { const x = gx - pw / 2 + 4 + (pw - 8) * i / 8; c.moveTo(x, gy + 4); c.lineTo(x, gy + ph - 4); } for (let j = 1; j < 4; j++) { const y = gy + 4 + (ph - 8) * j / 4; c.moveTo(gx - pw / 2 + 4, y); c.lineTo(gx + pw / 2 - 4, y); } c.stroke();
        PG.stab(c, gx - pw / 2 - 5, gy + ph * .26, pw + 10, Math.min(6, ph * .1), PG.ALU, true); PG.stab(c, gx - pw / 2 - 5, gy + ph * .7, pw + 10, Math.min(6, ph * .1), PG.ALU, true); /* Montageschienen */
        c.fillStyle = '#161b22'; L.rr(c, gx - 15, gy + ph * .08, 30, Math.min(16, ph * .16), 2); c.fill(); c.strokeStyle = '#161b22'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx - 10, gy + ph * .2); c.quadraticCurveTo(gx - 34, gy + ph * .5, gx - 30, gy + ph * .96); c.moveTo(gx + 10, gy + ph * .2); c.quadraticCurveTo(gx + 30, gy + ph * .52, gx + 26, gy + ph * .96); c.stroke(); c.lineCap = 'butt'; }
      c.strokeStyle = 'rgba(70,80,92,.8)'; c.lineWidth = 1; c.strokeRect(gx - pw / 2 + .5, gy + .5, pw - 1, ph - 1); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(gx - pw / 2, gy, pw, 1.5);
      if (l.P > 5) { c.fillStyle = `rgba(255,244,190,${Math.min(.75, l.P / 500)})`; c.fillRect(gx - pw / 2, gy - 2.5, pw, 2.5); } /* Sonnenlicht auf der Oberkante */
      [-.34, .34].forEach(a => { const px = gx + a * pw; PG.stab(c, px - 3.5, gy + Math.min(6, ph * .3), 7, boden - gy - Math.min(6, ph * .3), PG.ALU); c.fillStyle = PG.verlauf(c, 0, boden - 5, 0, boden + 3, ['#c3c7cb', '#8d9297']); c.fillRect(px - 11, boden - 4, 22, 7);
        c.strokeStyle = '#8b949e'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, boden - 12); c.lineTo(px + 22, gy + ph + 2); c.stroke(); });
      M.beschriftung(c, 'Rückseite: Das Modul schaut\nnach Süden zur Sonne.', gx + pw / 2 - 4, gy + Math.max(6, ph * .3), gx + pw / 2 + 26, gy + Math.max(6, ph * .3) - 18, { leicht: true }); /* Labor-Look: leichte Beschriftung mit Halo */
      // Seitenansicht (von Westen gesehen, Süden links): Neigung β, Sonnenhöhe und Strahl – als Labor-Look-Karte
      const ix = 16, iw = 260, ihh = 180, iy = H - ihh - 16; M.karte(c, ix, iy, iw, ihh, { titel: 'Seitenansicht', ueberBild: true });
      const ig = iy + ihh - 32, mxI = ix + iw * .6, lang = 110; geo = { mx: mxI, my: ig - 10 };
      c.strokeStyle = M.hd('#15803d', '#86efac'); c.lineWidth = 2; c.beginPath(); c.moveTo(ix + 12, ig); c.lineTo(ix + iw - 12, ig); c.stroke();
      M.text(c, '← Süden', ix + 14, ig + 20, { stufe: 'achse' }); M.text(c, 'Norden →', ix + iw - 14, ig + 20, { stufe: 'achse', al: 'right' });
      const ex = mxI - Math.cos(b) * lang / 2, ey = ig - 10 + Math.sin(b) * lang / 2, ex2 = mxI + Math.cos(b) * lang / 2, ey2 = ig - 10 - Math.sin(b) * lang / 2; // unten Süden, oben Norden
      PG.stab(c, mxI - 2.5, ig - 12, 5, 12, PG.ALU); c.fillStyle = '#8d9297'; c.fillRect(mxI - 9, ig - 2, 18, 4);
      c.save(); c.translate(mxI, ig - 10); c.rotate(-b); c.fillStyle = '#c3cad2'; L.rr(c, -lang / 2, -1, lang, 6, 1.5); c.fill(); c.fillStyle = PG.verlauf(c, -lang / 2, 0, lang / 2, 0, ['#16388a', '#2f5fc0', '#16388a']); c.fillRect(-lang / 2 + 2, -4, lang - 4, 3.6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-lang / 2 + 2, -4, lang - 4, 1); c.restore(); /* Modul im Schnitt: Glasseite mit Zellen oben, Rahmen unten */
      if (s.h > 0) { const hp = Math.atan2(Math.tan(s.h), Math.max(.05, Math.cos(s.az))); // Sonnenhöhe in der Nord-Süd-Ebene
        const strahl = M.hd('#ca8a04', '#fde047'); c.strokeStyle = strahl; c.lineWidth = 2; for (let i = -1; i <= 1; i++) { const zx = mxI + i * 22 * Math.cos(b), zy = ig - 10 - i * 22 * Math.sin(b); L.pfeil(c, zx - Math.cos(hp) * 90, zy - Math.sin(hp) * 90, zx, zy, strahl, 2, 8); } }
      const winkelF = M.hd('#c2410c', '#f59e0b'); c.strokeStyle = winkelF; c.lineWidth = 2; c.beginPath(); c.arc(ex, ey, 26, -b, 0); c.stroke(); M.text(c, `β = ${beta}°`, ex + 30, ey - 4, { stufe: 'schild', farbe: winkelF, halo: true });
      M.text(c, 'am Modul ziehen', ix + iw - 14, iy + 27, { stufe: 'achse', al: 'right' });
      // Leistungsmesser
      const wx = W - 230, wy = 20; PG.gehaeuse(c, wx, wy, 210, 112, { farbe: '#2b333d', front: '#1e2630', fuss: false, schatten: false, r: 12 });
      PG.anzeige(c, wx + 16, wy + 14, 178, 46, `${zk(l.P, 0)} W`, { lcd: true, px: 30 }); c.fillStyle = '#e2e8f0'; c.font = '600 13px Segoe UI'; c.textAlign = 'center';
      c.fillText(`Sonnenhöhe ${zk(Math.max(0, s.h * 180 / Math.PI), 0)}°`, wx + 105, wy + 82); c.fillText(`Uhrzeit ${Math.floor(stunde)}:${String(Math.round((stunde % 1) * 60) % 60).padStart(2, '0')} (Sonnenzeit)`, wx + 105, wy + 100);
      { const z1 = JAHRESZEIT[jz][0], z2 = 'Modul (1,7 m², Wirkungsgrad 20 %) – Neigung mit dem Finger einstellen'; /* Labor-Look: Statuszeile */
        if (!L.dunkel() && (s.h <= 0 || daemm > .55)) { /* helles Design, aber dunkler Nacht-/Dämmerhimmel: helle Schrift mit dunklem Halo, damit die Zeile lesbar bleibt */
          c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(15,20,28,.86)';
          [[z1, 24, 'status', '#f8fafc'], [z2, 43, 'hinweis', '#cbd5e1']].forEach(([t2, y2, st2, f2]) => { c.font = M.schrift(st2); c.strokeText(t2, 14, y2); c.fillStyle = f2; c.fillText(t2, 14, y2); }); c.restore(); }
        else M.status(c, z1, z2); }
    });
    const uSl = v.slider({ label: 'Uhrzeit (Sonnenzeit)', min: 4, max: 20, step: 0.25, wert: stunde, einheit: 'Uhr', format: x => `${Math.floor(x)}:${String(Math.round((x % 1) * 60)).padStart(2, '0')}`, onInput: x => { stunde = x; laeuft = false; } });
    const bSl = v.slider({ label: 'Neigung des Moduls β', min: 0, max: 90, step: 1, wert: beta, einheit: '°', onInput: x => { beta = x; } });
    v.regler.append(v.titel('Jahreszeit'), v.wahl(Object.entries(JAHRESZEIT).map(([k, j]) => [k, j[0]]), jz, w => { jz = w; }), uSl,
      h('div', { class: 'reihe' }, v.knopf('▶ Tag ablaufen lassen', () => { stunde = 4; laeuft = true; }, 'prim')), bSl,
      v.titel('Himmel'), v.wahl([[0, '☀ klar'], [0.5, '⛅ leicht bewölkt'], [0.9, '☁ bedeckt']], wolken, w => { wolken = w; }),
      v.knopf('📏 Tagesertrag speichern', () => { versuche.push({ jz, beta, wolken, e: tagesertrag(beta) }); L.toast(`Tagesertrag: ${z(tagesertrag(beta), 2)} kWh`); }, 'prim'),
      v.text('Modell: klarer Himmel nach Meinel, Blick nach Süden, Modul nach Süden ausgerichtet.'));
    v.schritte([
      { text: 'Lass einen <b>Tag ablaufen</b> (Frühling). Wann liefert das Modul die meiste Leistung?' },
      { text: 'Stelle <b>12 Uhr</b> ein und verändere die <b>Neigung</b> (am Modul ziehen). Bei welchem Winkel ist die Leistung am größten?', tipp: 'Am meisten Leistung gibt es, wenn die Sonnenstrahlen senkrecht auf das Modul fallen: β = 90° − Sonnenhöhe.' },
      { text: 'Vergleiche <b>Sommer und Winter</b>: Wie hoch steht die Sonne mittags, welche Neigung ist jeweils am besten?', pruef: () => versuche.some(x => x.jz === 'sommer') && versuche.some(x => x.jz === 'winter'), ziel: 'Tagesertrag im Sommer und im Winter speichern.' },
      { text: 'Was passiert bei <b>Bewölkung</b>?', pruef: () => wolken > 0 },
      { text: 'Öffne die <b>📊 Auswertung</b>: Tagesverlauf und beste Neigung.' }
    ]);
    v.auswertung(() => { const dk = JAHRESZEIT[jz][1], pkt = [], best = []; for (let t = 4; t <= 20; t += 0.25) pkt.push([t, leistung(t, dk, beta, wolken).P]); for (let b = 0; b <= 90; b += 5) best.push([b, tagesertrag(b)]);
      const opt = best.reduce((a, x) => x[1] > a[1] ? x : a), hMittag = 90 - 52.4 + dk;
      return [v.diagramm({ xLabel: 'Uhrzeit', yLabel: 'Leistung in W', xmin: 4, xmax: 20, ymin: 0, reihen: [{ name: `Neigung ${beta}°`, farbe: '#f59e0b', punkte: pkt }] }),
        v.diagramm({ xLabel: 'Neigung β in °', yLabel: 'Tagesertrag in kWh', xmin: 0, xmax: 90, ymin: 0, reihen: [{ name: JAHRESZEIT[jz][0], farbe: '#2563eb', punkte: best }] }),
        versuche.length ? v.tabelle(['Jahreszeit', 'Neigung', 'Himmel', 'Tagesertrag'], versuche.map(x => [JAHRESZEIT[x.jz][0], x.beta + '°', x.wolken ? (x.wolken > .6 ? 'bedeckt' : 'bewölkt') : 'klar', z(x.e, 2) + ' kWh'])) : '',
        v.merke('Ergebnis:', `Mittags steht die Sonne ${JAHRESZEIT[jz][0].split(' ')[0].toLowerCase()} etwa ${zk(hMittag, 0)}° hoch. Über den ganzen Tag ist hier eine Neigung von etwa ${opt[0]}° am besten (${z(opt[1], 2)} kWh).`),
        v.merke('Merke:', 'Ein Solarmodul liefert am meisten, wenn das Licht senkrecht auftrifft. In Deutschland sind etwa 30–40° Neigung nach Süden über das Jahr günstig. Der Wirkungsgrad (hier 20 %) gibt an, welcher Anteil der Lichtenergie zu elektrischer Energie wird – der Rest wird zu Wärme.')]; });
    v.intern = { leistung, sonne, tagesertrag: (j, b) => { jz = j; wolken = 0; return tagesertrag(b); } };
  }
});
})();
