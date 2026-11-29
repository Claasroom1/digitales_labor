// Digitales Labor – weitere Versuche (Themen aus Schulbuch-Medienlisten, eigene Umsetzung):
// Wärmetransport (Physik), Destillation (Chemie), Auge & Akkommodation (Biologie)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal, lerp = (a, b, t) => a + (b - a) * t;
const umbr = (c, text, maxW) => { const Z = []; let zl = ''; for (const w of text.split(' ')) { const t = zl ? zl + ' ' + w : w; if (c.measureText(t).width > maxW && zl) { Z.push(zl); zl = w; } else zl = t; } Z.push(zl); return Z; };
const tFarbe = (T, a = 1) => { const q = L.clamp((T - 20) / 380, 0, 1); return `rgba(${Math.round(80 + 175 * Math.min(1, q * 1.6))},${Math.round(90 + 60 * Math.sin(q * Math.PI) - 60 * q)},${Math.round(200 - 190 * q)},${a})`; };

// =====================================================================
// Wärmetransport: Leitung (1D-Wärmeleitung, Temperaturleitfähigkeit a in m²/s), Strömung (Konvektionswalze), Strahlung (Absorption)
// =====================================================================
const STAB = { kupfer: ['Kupfer', 1.11e-4, '#c2703d'], alu: ['Aluminium', 9.7e-5, '#cbd5e1'], eisen: ['Eisen', 2.3e-5, '#6b7280'], glas: ['Glas', 3.4e-7, 'rgba(186,230,253,.7)'] };
L.versuch({ id: 'waerme', fach: 'physik', bereich: 'Wärmelehre', icon: '🔥', titel: 'Wärmetransport: Leitung, Strömung, Strahlung', jg: '7–9',
  kurz: 'Vier Stäbe über der Flamme – an welchem fallen die Wachskugeln zuerst? Wasser mit Farbstoff zeigt die Wärmeströmung, schwarze und blanke Dosen vor dem Heizstrahler die Wärmestrahlung.',
  start(v) {
    const C = v.canvas(), c = C.ctx, N = 40, LST = .3;
    let art = 'leitung', zeit = 0, tempo = 20, an = true, lupe = false, stab = {}, wachs = {}, teil = [], dosen = { schwarz: 20, weiss: 20, blank: 20 }, strahlerAn = true;
    const neu = () => { Object.keys(STAB).forEach(k => { stab[k] = new Float64Array(N).fill(20); wachs[k] = [.2, .4, .6, .8].map(p => ({ p, faellt: 0, y: 0 })); }); teil = Array.from({ length: 180 }, (q, i) => i < 60 ? { x: .06 + Math.random() * .1, y: .03 + Math.random() * .04, farb: true, ab: i * 9 } : { x: Math.random(), y: Math.random(), farb: false, ab: 0, hell: i % 2 }); /* Farbstoff löst sich nach und nach aus den Kristallen (ab = Startzeit in s) */ dosen = { schwarz: 20, weiss: 20, blank: 20 }; zeit = 0; };
    neu();
    /* weicher Farbfleck (einmal vorgezeichnet): viele davon ergeben die Farbschlieren im Wasser */
    const fleck = document.createElement('canvas'); fleck.width = fleck.height = 44; { const q = fleck.getContext('2d'), g = q.createRadialGradient(22, 22, 1, 22, 22, 22); g.addColorStop(0, 'rgba(126,24,150,.5)'); g.addColorStop(.45, 'rgba(147,51,190,.2)'); g.addColorStop(1, 'rgba(147,51,190,0)'); q.fillStyle = g; q.fillRect(0, 0, 44, 44); }
    v.loop(dt => { const W = C.w, Hh = C.h, sdt = dt * tempo, dk = L.dunkel(); c.clearRect(0, 0, W, Hh); const ty = M.labor(c, W, Hh, .9, { raum: true }); if (an) zeit += sdt; const tz = zeit / tempo;
      if (art === 'leitung') { // explizites Verfahren, Flamme hält das linke Ende auf 400 °C, Wärmeabgabe an die Luft
        const dx = LST / N; Object.entries(STAB).forEach(([k, [, a]]) => { const T = stab[k]; let schritte = Math.ceil(sdt * a / (dx * dx) / .4); const h2 = sdt / schritte;
          for (let s2 = 0; s2 < schritte && an; s2++) { const n2 = T.slice(); for (let i = 1; i < N - 1; i++) n2[i] = T[i] + a * h2 / (dx * dx) * (T[i - 1] - 2 * T[i] + T[i + 1]) - h2 * .002 * (T[i] - 20); n2[0] = 400; n2[N - 1] = n2[N - 2]; T.set(n2); }
          wachs[k].forEach(w => { const Ti = T[Math.round(w.p * (N - 1))]; if (Ti > 60 && !w.faellt) w.faellt = .001; if (w.faellt) { w.faellt += Math.max(0, dt); w.y = L.clamp(w.y + Math.max(0, dt) * w.faellt * 6, 0, 1); } }); });
        const x0 = W * .3, lg = W * .5, ys = Hh * .16, sp = Hh * .155, blU = ys + 3 * sp + 40; /* vier Stäbe gleicher Länge stecken in einem Kupferblock, der von unten erhitzt wird; ein Stativ hält den Block */
        M.stativ(c, x0 - 150, ty, ty - ys + 50, ys + sp * 1.5 + 7, x0 - 44);
        M.brenner(c, x0 - 23, ty, Math.max(70, ty - blU - 58), 78, tz, { schlauch: 1, schlauchL: 150 });
        c.fillStyle = M.metall(c, x0 - 46, 0, 46, 0, false, 'kupfer'); L.rr(c, x0 - 46, ys - 18, 46, blU - ys + 18, 5); c.fill(); c.strokeStyle = 'rgba(60,20,5,.7)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = tFarbe(400, .34); L.rr(c, x0 - 46, ys - 18, 46, blU - ys + 18, 5); c.fill(); /* der Block ist überall etwa 400 °C heiß (Falschfarbe wie an den Stäben) */
        c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x0 - 43, ys - 17, 40, 1.5);
        const hb = c.createLinearGradient(0, blU - 90, 0, blU); hb.addColorStop(0, 'rgba(70,20,50,0)'); hb.addColorStop(.6, 'rgba(70,20,60,.3)'); hb.addColorStop(1, 'rgba(30,12,20,.6)'); c.fillStyle = hb; L.rr(c, x0 - 46, blU - 90, 46, 90, 5); c.fill(); /* Anlauffarben und Ruß an der erhitzten Stelle */
        const stabArt = { kupfer: 'kupfer', alu: 'chrom', eisen: 'stahl' };
        Object.entries(STAB).forEach(([k, [name]], j) => { const y = ys + j * sp, T = stab[k];
          /* Auffangrinne aus Blech */
          c.fillStyle = M.metall(c, 0, y + 60, 0, 12, true, 'dunkel'); c.beginPath(); c.moveTo(x0 + 6, y + 60); c.lineTo(x0 + lg + 4, y + 60); c.lineTo(x0 + lg - 2, y + 72); c.lineTo(x0 + 12, y + 72); c.closePath(); c.fill(); c.fillStyle = dk ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.5)'; c.fillRect(x0 + 6, y + 60, lg - 2, 1.4);
          M.schatten(c, x0 + lg / 2, y + 60, lg * .9, 3, .18);
          /* Stab als Rundstab: Glanzlicht oben, Schatten unten */
          if (k === 'glas') { const gg = c.createLinearGradient(0, y, 0, y + 14); /* Vollglasstab: Ränder durch Brechung dunkler, Mitte klar, unten Lichtbündelung (Kaustik) */ gg.addColorStop(0, dk ? 'rgba(120,160,190,.55)' : 'rgba(120,165,195,.75)'); gg.addColorStop(.3, dk ? 'rgba(186,225,250,.22)' : 'rgba(214,236,250,.6)'); gg.addColorStop(.75, dk ? 'rgba(186,225,250,.3)' : 'rgba(200,230,248,.7)'); gg.addColorStop(.88, dk ? 'rgba(230,248,255,.45)' : 'rgba(245,252,255,.9)'); gg.addColorStop(1, dk ? 'rgba(110,150,180,.6)' : 'rgba(110,155,185,.8)'); c.fillStyle = gg; c.fillRect(x0, y, lg, 14); } else { c.fillStyle = M.metall(c, 0, y, 0, 14, true, stabArt[k]); c.fillRect(x0, y, lg, 14); if (k === 'eisen') { c.fillStyle = 'rgba(50,56,66,.42)'; c.fillRect(x0, y, lg, 14); } }
          for (let i = 0; i < N; i++) { const x = x0 + i * lg / N; c.fillStyle = tFarbe(T[i], L.clamp((T[i] - 25) / 220, 0, .62)); c.fillRect(x, y, lg / N + .5, 14); }
          if (k === 'glas') { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x0 + 4, y + 2.5, lg - 8, 1.6); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x0 + 4, y + 10, lg - 8, 1); }
          else { const gl = c.createLinearGradient(0, y, 0, y + 14); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.25, 'rgba(255,255,255,.45)'); gl.addColorStop(.42, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = gl; c.fillRect(x0, y, lg, 14); }
          c.strokeStyle = 'rgba(15,20,30,.55)'; c.lineWidth = 1; c.strokeRect(x0, y, lg, 14);
          c.beginPath(); c.ellipse(x0 + lg, y + 7, 2.6, 7, 0, 0, 7); c.fillStyle = k === 'glas' ? 'rgba(225,242,252,.8)' : k === 'kupfer' ? '#e2a47c' : k === 'alu' ? '#eef2f6' : '#9aa3ae'; c.fill(); c.stroke(); /* Stirnfläche */
          c.fillStyle = 'rgba(25,8,4,.55)'; c.beginPath(); c.ellipse(x0, y + 7, 2.4, 8.4, 0, 0, 7); c.fill(); /* Bohrung im Block */
          if (lupe) for (let i = 2; i < N; i += 3) { const amp = (T[i] - 15) / 380 * 5, px = x0 + i * lg / N + Math.sin(zeit * 40 / tempo * 7 + i) * amp, py = y + 7 + Math.cos(zeit * 40 / tempo * 9 + i * 2) * amp; const tg = c.createRadialGradient(px - 1, py - 1, .3, px, py, 3); tg.addColorStop(0, '#94a3b8'); tg.addColorStop(1, '#0f172a'); c.fillStyle = tg; c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill(); }
          wachs[k].forEach(w => { const wx = x0 + w.p * lg, wy = y + 20 + w.y * 33, Ti = T[Math.round(w.p * (N - 1))], weich = Ti > 50 && !w.faellt;
            const liegt = w.y >= 1, ry = liegt ? 4.2 : 7, rx = liegt ? 9.5 : 7, my = liegt ? y + 60 - ry : wy;
            const wg = c.createRadialGradient(wx - rx * .35, my - ry * .4, .6, wx, my, rx * 1.15); wg.addColorStop(0, '#fffdf2'); wg.addColorStop(.45, weich ? '#f6dc93' : '#f1dfae'); wg.addColorStop(1, '#b89448'); c.fillStyle = wg; c.strokeStyle = 'rgba(120,90,30,.75)'; c.lineWidth = .9;
            c.beginPath(); if (w.y < .02) { c.moveTo(wx - 5.5, y + 13.5); c.bezierCurveTo(wx - 10, y + 20, wx - 6, y + 29, wx, y + 29); c.bezierCurveTo(wx + 6, y + 29, wx + 10, y + 20, wx + 5.5, y + 13.5); c.closePath(); } else c.ellipse(wx, my, rx, ry, 0, 0, 2 * Math.PI); c.fill(); c.stroke();
            if (weich) { c.fillStyle = 'rgba(255,250,225,.9)'; c.beginPath(); c.ellipse(wx, y + 30.5, 1.8, 2.6, 0, 0, 7); c.fill(); } }); /* Wachs wird weich: ein Tropfen hängt schon */
          c.fillStyle = L.farbe('text'); c.font = '600 15px Segoe UI'; c.textAlign = 'right'; c.fillText(name, x0 - 56, y + 12); c.textAlign = 'left'; c.font = '13px Segoe UI'; c.fillText(`${Math.round(T[Math.round(N * .5)])} °C in der Mitte`, x0 + lg + 12, y + 12); });
        /* Legende: Die Färbung der Stäbe ist eine Falschfarben-Darstellung der Temperatur (bei 400 °C glüht Metall noch nicht sichtbar) */
        const lx = x0 + lg - 250, ly = Math.min(ty - 20, blU + 62); for (let i = 0; i < 60; i++) { c.fillStyle = tFarbe(20 + i / 59 * 380, .85); c.fillRect(lx + i * 2.5, ly, 2.6, 8); } c.strokeStyle = 'rgba(100,116,139,.7)'; c.lineWidth = 1; c.strokeRect(lx, ly, 150, 8); c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'right'; c.fillText('Temperatur (Falschfarben): 20 °C', lx - 6, ly + 8); c.textAlign = 'left'; c.fillText('400 °C', lx + 156, ly + 8); }
      if (art === 'stroemung') { const bw = W * .34, cx = W * .36, boden = ty - 150, bh = Hh * .5, oben = boden - bh, fy = oben + bh * .14, bx = cx - bw / 2, hx = cx - bw * .25; // Becherglas auf Drahtnetz, links unten geheizt
        const ax2 = x => bx + 8 + x * (bw - 16), ay2 = y => fy + 6 + (1 - y) * (boden - fy - 12);
        M.brenner(c, hx, ty, 84, 0, tz, { schlauchL: 150 }); M.dreifuss(c, cx, boden, bw * .86, ty, { glut: .75, glutX: -bw * .25 });
        c.save(); c.beginPath(); c.rect(hx - 70, boden + 7, 140, ty - boden); c.clip(); M.brennerflamme(c, hx, ty - 85, 74, tz, 'rauschend', 8); c.restore(); M.leuchten(c, hx, boden + 8, 38, [255, 130, 50], .3);
        M.becherglas(c, cx, boden, bw, bh, fy, dk ? 'rgba(125,180,240,.3)' : 'rgba(150,200,250,.36)', { zeit: tz, innen: () => {
          /* Temperaturverteilung (Falschfarben, schwach): warm über der Flamme, kühler auf der anderen Seite */
          const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, 'rgba(248,113,113,.26)'); g.addColorStop(.45, 'rgba(250,204,210,.05)'); g.addColorStop(1, 'rgba(96,165,250,.22)'); c.fillStyle = g; c.fillRect(bx, fy, bw, boden - fy);
          /* Schlieren: Über der heißen Stelle steigt das Wasser auf – unterschiedlich warmes Wasser bricht das Licht verschieden stark */
          c.lineCap = 'round'; for (let k = 0; k < 7; k++) { const q = (tz * .22 + k / 7) % 1, x = hx + (k % 4 - 1.5) * bw * .028 + Math.sin(k * 2.3) * 6, y = boden - 8 - q * (boden - fy - 20), a = Math.sin(q * Math.PI) * (dk ? .16 : .3); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 7, y - 14, x - 7, y - 28, x + Math.sin(tz * 2 + k) * 4, y - 44); c.stroke(); } c.lineCap = 'butt';
          /* Farbstoffkristalle am Boden über der Flamme, davon ausgehend Farbschlieren; Sägespäne schweben mit */
          teil.forEach(p => { const u = Math.PI * p.x, w2 = Math.PI * p.y, vx = -Math.sin(u) * Math.cos(w2), vy = Math.cos(u) * Math.sin(w2), frei = zeit >= p.ab; if (an && frei) { p.x += vx * sdt * .004 * (1 + Math.random() * .3); p.y += vy * sdt * .004; p.x = L.clamp(p.x + (Math.random() - .5) * .002, .02, .98); p.y = L.clamp(p.y + (Math.random() - .5) * .002, .02, .98); }
            const px = ax2(p.x), py = ay2(p.y); if (p.farb) { if (!frei) return; c.save(); c.translate(px, py); c.rotate(Math.atan2(-vy * (boden - fy), vx * bw)); c.scale(1.9, .8); c.drawImage(fleck, -22, -22, 44, 44); c.restore(); }
            else { c.save(); c.translate(px, py); c.rotate(p.x * 9 + p.y * 7); c.fillStyle = p.hell ? 'rgba(196,140,74,.9)' : 'rgba(140,86,36,.9)'; c.fillRect(-3.2, -1.1, 6.4, 2.2); c.fillStyle = 'rgba(255,230,190,.5)'; c.fillRect(-3.2, -1.1, 6.4, .7); c.restore(); } });
          for (const [dx, r] of [[-9, 4], [-2, 5], [5, 3.5], [10, 3]]) { const kx2 = ax2(.1) + dx, ky2 = boden - 5; c.fillStyle = '#3b0764'; c.beginPath(); c.moveTo(kx2 - r, ky2 + 2); c.lineTo(kx2 - r * .5, ky2 - r * .8); c.lineTo(kx2 + r * .4, ky2 - r); c.lineTo(kx2 + r, ky2 + 2); c.closePath(); c.fill(); c.fillStyle = 'rgba(216,180,254,.55)'; c.fillRect(kx2 - r * .4, ky2 - r * .7, r * .6, 1.2); } } });
        const pa = dk ? .8 : .85; L.pfeil(c, ax2(.12), ay2(.25), ax2(.12), ay2(.75), `rgba(220,38,38,${pa})`, 4, 14); L.pfeil(c, ax2(.4), ay2(.9), ax2(.65), ay2(.9), `rgba(249,115,22,${pa})`, 4, 14); L.pfeil(c, ax2(.88), ay2(.75), ax2(.88), ay2(.25), `rgba(37,99,235,${pa})`, 4, 14); L.pfeil(c, ax2(.65), ay2(.08), ax2(.4), ay2(.08), `rgba(96,165,250,${pa})`, 4, 14);
        const tx = bx + bw + 40, tw = Math.max(200, W - tx - 24); c.fillStyle = dk ? 'rgba(15,23,42,.85)' : 'rgba(255,255,255,.9)'; c.font = '15px Segoe UI'; const zl = umbr(c, 'Warmes Wasser hat eine geringere Dichte und steigt über der Flamme auf. An der Oberfläche strömt es zur Seite, kühlt ab und sinkt wieder nach unten. So strömt das Wasser im Kreis und nimmt die Wärme mit. Der Farbstoff (violett) löst sich aus den Kristallen am Boden und zeigt zusammen mit den Sägespänen (braun) die Strömung.', tw - 28);
        L.rr(c, tx, oben, tw, zl.length * 21 + 24, 12); c.fill(); c.fillStyle = L.farbe('text'); c.textAlign = 'left'; zl.forEach((s2, i) => c.fillText(s2, tx + 14, oben + 26 + i * 21)); }
      if (art === 'strahlung') { const hx = W * .45, hw = W * .48, hy = Hh * .1, dT = ty - 150, dW = W * .075; // Heizstrahler (Infrarot-Quarzstrahler mit Reflektor) über drei gleich weit entfernten Dosen
        const ab = { schwarz: .95, weiss: .35, blank: .1 }, P = strahlerAn ? 1 : 0, ks = Object.keys(dosen), dX = j => hx + (j - 1) * W * .18;
        Object.entries(dosen).forEach(([k, T]) => { if (an) dosen[k] = T + sdt * (ab[k] * P * .9 - .01 * (T - 20)) * .1; });
        /* Gestell: zwei Stativstangen mit Fußplatten, Querträger */
        for (const sx of [hx - hw / 2 - 26, hx + hw / 2 + 26]) { M.schatten(c, sx, ty + 2, 110, 5, .28); const fg = c.createLinearGradient(0, ty - 12, 0, ty); fg.addColorStop(0, '#596270'); fg.addColorStop(.2, '#3a414d'); fg.addColorStop(1, '#171b21'); c.fillStyle = fg; L.rr(c, sx - 42, ty - 12, 84, 13, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(sx - 39, ty - 11.5, 78, 1.2);
          c.fillStyle = M.metall(c, sx - 5, 0, 10, 0); c.fillRect(sx - 5, hy - 38, 10, ty - hy + 27); c.strokeStyle = 'rgba(30,38,48,.4)'; c.lineWidth = .8; c.strokeRect(sx - 5, hy - 38, 10, ty - hy + 27); }
        c.fillStyle = M.metall(c, 0, hy - 32, 0, 9, true); c.fillRect(hx - hw / 2 - 40, hy - 32, hw + 80, 9); c.strokeStyle = 'rgba(30,38,48,.45)'; c.strokeRect(hx - hw / 2 - 40, hy - 32, hw + 80, 9);
        for (const sx of [hx - hw / 2 - 26, hx + hw / 2 + 26]) { const mg = c.createLinearGradient(sx - 11, hy - 38, sx + 11, hy); mg.addColorStop(0, '#77818f'); mg.addColorStop(.4, '#4a5361'); mg.addColorStop(1, '#262c35'); c.fillStyle = mg; L.rr(c, sx - 11, hy - 38, 22, 20, 4); c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = 1; c.stroke(); }
        /* Infrarot-Quarzstrahler: dunkles Aluminiumgehäuse mit Kühlrippen, darunter ein tiefer, hochglänzender Parabolreflektor (Blick schräg von unten),
           Quarzglasrohr mit gewendeltem Heizdraht, weiße Keramik-Endkappen mit Anschlussklemmen, Schutzgitter aus Draht */
        const glut = strahlerAn ? .82 + .18 * Math.sin(tz * 4) : 0, gh = 66, ry = hy + 32, rx0 = hx - hw / 2 + 22, rb = hw - 44;
        const ghau = k2 => { k2.beginPath(); k2.moveTo(hx - hw / 2 + 4, hy - 6); k2.lineTo(hx + hw / 2 - 4, hy - 6); k2.quadraticCurveTo(hx + hw / 2 + 6, hy - 5, hx + hw / 2 + 12, hy + gh); k2.lineTo(hx - hw / 2 - 12, hy + gh); k2.quadraticCurveTo(hx - hw / 2 - 6, hy - 5, hx - hw / 2 + 4, hy - 6); k2.closePath(); };
        for (const sg of [-1, 1]) { const bx2 = hx + sg * (hw / 2 - 30); c.fillStyle = M.metall(c, bx2 - 4, 0, 8, 0, false, 'dunkel'); c.fillRect(bx2 - 4, hy - 26, 8, 22); c.fillStyle = '#15181d'; c.beginPath(); c.arc(bx2, hy - 15, 5.5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(bx2 - 1.6, hy - 16.6, 2, 0, 7); c.fill(); } /* Halter mit Klemmschraube zum Neigen */
        const hg = c.createLinearGradient(0, hy - 6, 0, hy + gh); hg.addColorStop(0, '#59616d'); hg.addColorStop(.18, '#3a414b'); hg.addColorStop(1, '#1f242b'); ghau(c); c.fillStyle = hg; c.fill(); c.strokeStyle = 'rgba(10,12,16,.85)'; c.lineWidth = 1.3; c.stroke();
        const refl = k2 => { k2.beginPath(); k2.moveTo(hx - hw / 2 + 2, hy + 2); k2.lineTo(hx + hw / 2 - 2, hy + 2); k2.quadraticCurveTo(hx + hw / 2 + 4, hy + 6, hx + hw / 2 + 7, hy + gh - 3); k2.lineTo(hx - hw / 2 - 7, hy + gh - 3); k2.quadraticCurveTo(hx - hw / 2 - 4, hy + 6, hx - hw / 2 + 2, hy + 2); k2.closePath(); };
        const fg = c.createLinearGradient(0, hy + 2, 0, hy + gh - 3); /* polierter Reflektor: helle und dunkle Bänder der Spiegelung, beim Glühen rotgolden */
        if (strahlerAn) { fg.addColorStop(0, '#5a2a14'); fg.addColorStop(.18, '#d9773c'); fg.addColorStop(.36, '#ffcf8a'); fg.addColorStop(.47, '#ff9a4a'); fg.addColorStop(.6, '#ffd9a0'); fg.addColorStop(.78, '#c8622e'); fg.addColorStop(1, '#5c2a12'); }
        else { fg.addColorStop(0, '#4c5560'); fg.addColorStop(.18, '#c9d2db'); fg.addColorStop(.36, '#f7f9fb'); fg.addColorStop(.47, '#9aa5b1'); fg.addColorStop(.6, '#e8edf2'); fg.addColorStop(.78, '#8a96a3'); fg.addColorStop(1, '#3e4651'); }
        refl(c); c.fillStyle = fg; c.fill(); c.strokeStyle = 'rgba(15,18,24,.6)'; c.lineWidth = 1; c.stroke();
        c.save(); refl(c); c.clip(); c.strokeStyle = strahlerAn ? `rgba(255,236,200,${.5 * glut})` : 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; for (const q of [.27, .63]) { c.beginPath(); c.moveTo(hx - hw / 2, hy + 2 + q * (gh - 5)); c.lineTo(hx + hw / 2, hy + 2 + q * (gh - 5)); c.stroke(); } c.restore(); /* Spiegelkanten */
        for (const sg of [-1, 1]) { const ex = hx + sg * (hw / 2 - 12); const eg = c.createLinearGradient(ex - 10, 0, ex + 10, 0); eg.addColorStop(0, '#cfcac0'); eg.addColorStop(.4, '#fbfaf6'); eg.addColorStop(1, '#a8a297'); c.fillStyle = eg; L.rr(c, ex - 10, ry - 11, 20, 22, 3); c.fill(); c.strokeStyle = 'rgba(60,56,50,.7)'; c.lineWidth = 1; c.stroke();
          c.fillStyle = M.metall(c, ex - 3, 0, 6, 0); c.fillRect(ex - 3, hy - 2, 6, ry - 11 - hy + 2); c.fillStyle = '#b8892f'; c.beginPath(); c.arc(ex, ry - 4, 2.4, 0, 7); c.fill(); } /* Keramik-Endkappen mit Klemmen */
        if (strahlerAn) M.leuchten(c, hx, ry, hw * .34, [255, 96, 30], .34 * glut);
        const rohr = k2 => L.rr(k2, rx0, ry - 7, rb, 14, 7); /* Quarzglasrohr */
        if (strahlerAn) { const tg = c.createLinearGradient(0, ry - 7, 0, ry + 7); tg.addColorStop(0, `rgba(255,120,40,${.55 * glut})`); tg.addColorStop(.45, `rgba(255,214,150,${.95 * glut})`); tg.addColorStop(1, `rgba(230,70,20,${.6 * glut})`); rohr(c); c.fillStyle = tg; c.fill(); }
        else { rohr(c); c.fillStyle = dk ? 'rgba(210,225,236,.22)' : 'rgba(235,242,248,.55)'; c.fill(); }
        rohr(c); c.strokeStyle = strahlerAn ? 'rgba(255,200,150,.7)' : 'rgba(70,82,96,.6)'; c.lineWidth = 1; c.stroke();
        /* gewendelter Heizdraht im Rohr: dichte Windungen, glüht hellorange bis gelb */
        c.strokeStyle = strahlerAn ? `rgb(255,${Math.round(170 + 70 * glut)},${Math.round(90 + 90 * glut)})` : '#5b6470'; c.lineWidth = 1.3; c.beginPath(); for (let x = rx0 + 6; x <= rx0 + rb - 6; x += 3.2) { c.moveTo(x, ry - 3.6); c.quadraticCurveTo(x + 2.6, ry, x + 1.2, ry + 3.6); } c.stroke();
        if (strahlerAn) { c.strokeStyle = `rgba(255,250,225,${.8 * glut})`; c.lineWidth = .9; c.beginPath(); c.moveTo(rx0 + 6, ry - .5); c.lineTo(rx0 + rb - 6, ry - .5); c.stroke(); }
        c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(rx0 + 8, ry - 5, rb - 16, 1.1); /* Glanzlicht auf dem Quarzglas */
        if (strahlerAn) { const lk = c.createLinearGradient(0, hy + gh, 0, dT); lk.addColorStop(0, 'rgba(255,110,40,.14)'); lk.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = lk; c.beginPath(); c.moveTo(hx - hw / 2 - 12, hy + gh); c.lineTo(hx + hw / 2 + 12, hy + gh); c.lineTo(hx + hw / 2 + 60, dT); c.lineTo(hx - hw / 2 - 60, dT); c.closePath(); c.fill(); }
        c.strokeStyle = 'rgba(28,32,38,.75)'; c.lineWidth = 1; c.beginPath(); for (let x = hx - hw / 2 - 4; x <= hx + hw / 2 + 4; x += 11) { c.moveTo(x, hy + gh - 16); c.lineTo(x - (x < hx ? 1 : -1) * 2, hy + gh); } c.moveTo(hx - hw / 2 - 9, hy + gh - 8); c.lineTo(hx + hw / 2 + 9, hy + gh - 8); c.stroke(); /* Schutzgitter */
        c.strokeStyle = 'rgba(25,28,34,.7)'; c.lineWidth = .9; c.beginPath(); for (const yy of [ry - 13, ry + 13]) { c.moveTo(hx - hw / 2 + 2, yy); c.lineTo(hx + hw / 2 - 2, yy); } c.stroke(); /* Längsdrähte des Schutzgitters vor dem Rohr */
        c.fillStyle = '#16191e'; c.fillRect(hx - hw / 2 - 12, hy + gh - 2, hw + 24, 3); /* Gitterrahmen */
        c.fillStyle = L.farbe('text'); c.font = '700 14px Segoe UI'; c.textAlign = 'center'; c.fillText(strahlerAn ? 'Infrarot-Heizstrahler (an)' : 'Infrarot-Heizstrahler (aus)', hx, hy - 44);
        if (strahlerAn) ks.forEach((k, j) => { const x = dX(j), yA = hy + gh + 4, yE = dT - 16, wl = 16;
          for (const ox of [-22, 0, 22]) { const sg = c.createLinearGradient(0, yA, 0, yE); sg.addColorStop(0, 'rgba(239,68,68,.25)'); sg.addColorStop(.3, 'rgba(220,38,38,.75)'); sg.addColorStop(1, 'rgba(220,38,38,.8)'); c.strokeStyle = sg; c.lineWidth = 2.2; c.beginPath(); for (let y = yA; y <= yE; y += 3) c.lineTo(x + ox + Math.sin((y - tz * 160) / wl * 2 * Math.PI / 4) * 4, y); c.stroke(); L.pfeil(c, x + ox, yE - 10, x + ox, yE, '#dc2626', 2, 8); }
          const zr = { schwarz: 0, weiss: 1, blank: 3 }[k]; for (let r = 0; r < zr; r++) { const sg = r % 2 ? 1 : -1, a = (r < 2 ? .6 : .35) * sg, len = 120, x1 = x + sg * 12, y1 = dT - 16; c.strokeStyle = `rgba(249,115,22,${k === 'blank' ? .8 : .45})`; c.lineWidth = 2; c.beginPath(); for (let q = 0; q <= len; q += 3) { const px = x1 + Math.sin(a) * q, py = y1 - Math.cos(a) * q, w = Math.sin((q + tz * 160) / wl * 2 * Math.PI / 4) * 3.5; c.lineTo(px + Math.cos(a) * w, py + Math.sin(a) * w); } c.stroke(); L.pfeil(c, x1 + Math.sin(a) * (len - 10), y1 - Math.cos(a) * (len - 10), x1 + Math.sin(a) * len, y1 - Math.cos(a) * len, k === 'blank' ? '#f97316' : 'rgba(249,115,22,.6)', 2, 8); } });
        ks.forEach((k, j) => { const x = dX(j), x1 = x - dW / 2, T = dosen[k], ry2 = Math.max(5, dW * .085), ub = ty - ry2 * .6; M.schatten(c, x + 4, ty + 2, dW * 1.5, 6, .3);
          /* Dose: Mantel mit Zylinderverlauf, Falz oben und unten, Deckel mit Loch für den Temperaturfühler */
          const g = c.createLinearGradient(x1, 0, x1 + dW, 0); if (k === 'schwarz') { g.addColorStop(0, '#050505'); g.addColorStop(.28, '#2b2b2b'); g.addColorStop(.5, '#1a1a1a'); g.addColorStop(1, '#030303'); } else if (k === 'weiss') { g.addColorStop(0, '#b4b4b0'); g.addColorStop(.3, '#ffffff'); g.addColorStop(.6, '#ecece8'); g.addColorStop(1, '#8f8f8a'); } else { g.addColorStop(0, '#4b5563'); g.addColorStop(.12, '#cfd6dd'); g.addColorStop(.24, '#ffffff'); g.addColorStop(.36, '#8a94a0'); g.addColorStop(.55, '#dfe4e9'); g.addColorStop(.74, '#5a6470'); g.addColorStop(.9, '#c3cad2'); g.addColorStop(1, '#3f4853'); }
          const mantel = () => { c.beginPath(); c.moveTo(x1, dT); c.lineTo(x1, ub); c.ellipse(x, ub, dW / 2, ry2, 0, Math.PI, 0, true); c.lineTo(x1 + dW, dT); c.ellipse(x, dT, dW / 2, ry2, 0, 0, Math.PI, true); c.closePath(); };
          mantel(); c.fillStyle = g; c.fill(); c.save(); mantel(); c.clip();
          if (k === 'blank') { c.fillStyle = 'rgba(40,50,62,.28)'; c.fillRect(x1, ub - ry2 - 16, dW, 12); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x1, dT + (ub - dT) * .42, dW, 2); if (strahlerAn) { const og = c.createLinearGradient(0, dT, 0, dT + 60); og.addColorStop(0, 'rgba(255,140,60,.5)'); og.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = og; c.fillRect(x1 + dW * .15, dT, dW * .22, 60); } } /* blankes Metall spiegelt Tisch, Raum und den glühenden Strahler */
          if (k === 'schwarz') { c.fillStyle = 'rgba(255,255,255,.035)'; for (let q = 0; q < 40; q++) c.fillRect(x1 + ((q * 37) % 97) / 97 * dW, dT + ((q * 53) % 89) / 89 * (ub - dT), 2, 1.2); } /* matter Ruß-/Lackauftrag */
          const sv = c.createLinearGradient(0, dT, 0, ub + ry2); sv.addColorStop(0, 'rgba(255,255,255,.1)'); sv.addColorStop(.15, 'rgba(255,255,255,0)'); sv.addColorStop(.8, 'rgba(0,0,0,0)'); sv.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = sv; c.fillRect(x1, dT, dW, ub + ry2 - dT);
          c.strokeStyle = k === 'schwarz' ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (const yy of [dT + 7, ub - 5]) { c.beginPath(); c.ellipse(x, yy, dW / 2, ry2, 0, 0, Math.PI); c.stroke(); } c.restore();
          mantel(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
          const dg = c.createLinearGradient(x1, 0, x1 + dW, 0); if (k === 'schwarz') { dg.addColorStop(0, '#151515'); dg.addColorStop(.4, '#2e2e2e'); dg.addColorStop(1, '#0c0c0c'); } else if (k === 'weiss') { dg.addColorStop(0, '#dcdcd8'); dg.addColorStop(.4, '#ffffff'); dg.addColorStop(1, '#c6c6c1'); } else { dg.addColorStop(0, '#9aa5b1'); dg.addColorStop(.35, '#f8fafc'); dg.addColorStop(.6, '#b6c0ca'); dg.addColorStop(1, '#7b8693'); }
          c.beginPath(); c.ellipse(x, dT, dW / 2, ry2, 0, 0, 7); c.fillStyle = dg; c.fill(); c.strokeStyle = k === 'schwarz' ? 'rgba(120,120,120,.6)' : 'rgba(0,0,0,.4)'; c.stroke(); c.beginPath(); c.ellipse(x, dT + .6, dW / 2 - 4, ry2 - 1.6, 0, 0, 7); c.strokeStyle = k === 'schwarz' ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.14)'; c.stroke();
          if (strahlerAn && k !== 'schwarz') { c.beginPath(); c.ellipse(x - dW * .1, dT - .5, dW * .22, ry2 * .4, 0, 0, 7); c.fillStyle = k === 'blank' ? 'rgba(255,170,100,.55)' : 'rgba(255,200,160,.3)'; c.fill(); }
          /* Temperaturfühler steckt im Deckel, Kabel führt zum Digitalthermometer neben der Dose */
          const fx = x + dW * .22, gx = x + dW / 2 + 12, gb = Math.max(58, W * .062), gy = ty - 34; c.fillStyle = '#111418'; c.beginPath(); c.ellipse(fx, dT, 3.4, 1.6, 0, 0, 7); c.fill(); c.fillStyle = M.metall(c, fx - 1.6, 0, 3.2, 0); c.fillRect(fx - 1.6, dT - 22, 3.2, 22); c.fillStyle = '#1f2937'; L.rr(c, fx - 3.2, dT - 34, 6.4, 13, 2); c.fill();
          c.strokeStyle = '#111827'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx, dT - 33); c.bezierCurveTo(fx + 4, dT - 60, gx + gb * .6, dT - 40, gx + gb * .5, gy + 2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .8; c.stroke(); c.lineCap = 'butt';
          M.schatten(c, gx + gb / 2, ty + 1, gb * 1.2, 4, .28); const hg2 = c.createLinearGradient(0, gy, 0, ty); hg2.addColorStop(0, '#4b5563'); hg2.addColorStop(.12, '#374151'); hg2.addColorStop(1, '#1b212b'); c.fillStyle = hg2; L.rr(c, gx, gy, gb, 34, 5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(gx + 4, gy + 1, gb - 8, 1.2);
          const ag = c.createLinearGradient(0, gy + 5, 0, gy + 27); ag.addColorStop(0, '#9fc7a4'); ag.addColorStop(.2, '#c9ecc9'); ag.addColorStop(1, '#b4dcb6'); c.fillStyle = ag; L.rr(c, gx + 5, gy + 5, gb - 10, 22, 2.5); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
          c.fillStyle = '#12301c'; c.font = `700 ${gb < 70 ? 12 : 14}px Consolas, monospace`; c.textAlign = 'center'; c.fillText(`${z(T, 1)} °C`, gx + gb / 2, gy + 21);
          c.fillStyle = L.farbe('text'); c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText({ schwarz: 'schwarz, matt', weiss: 'weiß', blank: 'blank (Metall)' }[k], x, ty + 34);
          c.font = '12px Segoe UI'; c.fillText({ schwarz: 'nimmt fast alles auf', weiss: 'wirft einen Teil zurück', blank: 'wirft fast alles zurück' }[k], x, ty + 52); }); }
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.textAlign = 'left'; c.fillText(`Zeit: ${Math.round(zeit)} s (Zeitraffer ${tempo}×)`, 20, 24);
    });
    v.regler.append(v.titel('Art des Wärmetransports'), v.wahl([['leitung', '🔩 Wärmeleitung'], ['stroemung', '🌊 Wärmeströmung'], ['strahlung', '☀️ Wärmestrahlung']], art, w => { art = w; neu(); }),
      v.slider({ label: 'Zeitraffer', min: 1, max: 60, step: 1, wert: tempo, format: q => q + '×', onInput: q => { tempo = q; } }),
      h('div', { class: 'reihe' }, v.knopf('⏯ Start/Pause', () => { an = !an; }), v.knopf('↺ Neu', () => neu()), v.knopf('🔍 Teilchen ein/aus', () => { lupe = !lupe; }), v.knopf('🔥 Strahler an/aus', () => { strahlerAn = !strahlerAn; })),
      v.text('Modell Wärmeleitung: Temperaturleitfähigkeit Kupfer 1,1·10⁻⁴, Aluminium 9,7·10⁻⁵, Eisen 2,3·10⁻⁵, Glas 3,4·10⁻⁷ m²/s; Stab 30 cm, Flammenende 400 °C. Wachs schmilzt bei ca. 60 °C.'));
    v.schritte([{ text: 'Wärmeleitung: Vermute, an welchem Stab die Wachskugeln zuerst fallen. Starte und beobachte.', pruef: () => Object.values(wachs).some(l => l.some(w => w.faellt)) },
      { text: 'Schalte die <b>Teilchen</b> ein: Wie wird die Wärme im Metall weitergegeben?', pruef: () => lupe }, { text: 'Wärmeströmung: Verfolge die violetten Farbteilchen. Wo steigt das Wasser auf, wo sinkt es ab?', pruef: () => art === 'stroemung' },
      { text: 'Wärmestrahlung: Welche Dose wird am schnellsten warm? Wo nutzt man das (Solarkollektor, Rettungsdecke)?', pruef: () => art === 'strahlung' && dosen.schwarz > 30 }]);
    v.auswertung(() => [v.tabelle(['Art', 'Wie wird Wärme transportiert?', 'Beispiel'], [['Wärmeleitung', 'Teilchen geben ihre Bewegung an Nachbarteilchen weiter – ohne Stofftransport', 'Löffel im Tee, Kochtopf'], ['Wärmeströmung', 'Warmer Stoff (Flüssigkeit, Gas) strömt und nimmt die Wärme mit', 'Heizkörper, Golfstrom'], ['Wärmestrahlung', 'Ohne Stoff, auch durch den leeren Raum', 'Sonne, Heizstrahler']]),
      v.merke('Gute und schlechte Wärmeleiter:', 'Metalle (besonders Kupfer und Aluminium) leiten Wärme gut, Glas, Holz, Kunststoffe und Luft schlecht – darauf beruht die Wärmedämmung.'), v.merke('Strahlung:', 'Dunkle, matte Flächen nehmen Wärmestrahlung gut auf, helle und blanke Flächen werfen sie zurück.')]);
    v.intern = { stab: () => stab, wachs: () => wachs, dosen: () => dosen, setze: o => { ({ art = art, tempo = tempo } = o); } };
  }
});

// =====================================================================
// Destillation: Rotwein im Labor (Siedetemperatur des Gemischs, Dampf reicher an Ethanol) und fraktionierte Destillation von Erdöl
// Modell Wein: Molenbruch x (Ethanol) der Flüssigkeit, Siedetemperatur Ts ≈ 78,2 + 21,8·e^(−13,3·x) °C, Dampf y = α·x/(1+(α−1)·x) mit α = 8
// =====================================================================
const FRAKT = [['Raffineriegas', '< 30 °C', 30, '#e0f2fe'], ['Benzin', '30–180 °C', 180, '#fef9c3'], ['Kerosin, Petroleum', '180–250 °C', 250, '#fde68a'], ['Diesel, leichtes Heizöl', '250–350 °C', 350, '#f59e0b'], ['Rückstand: Schweröl, Bitumen', '> 350 °C', 999, '#292524']];
L.versuch({ id: 'destillation', fach: 'chemie', bereich: 'Stofftrennung', icon: '⚗️', titel: 'Destillation: Rotwein und Erdöl', jg: '7–10',
  kurz: 'Rotwein wird erhitzt: Thermometer, Liebigkühler und Siedekurve zeigen, wie Alkohol abgetrennt wird – mit Brennprobe. Im Raffinerie-Modell trennt der Destillationsturm Erdöl in Fraktionen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let art = 'wein', heiz = .7, zeit = 0, T = 20, nE = .04 * 10, nW = .96 * 10, dE = 0, dW = 0, kurve = [], brennt = 0, siedeT = 0, mengen = FRAKT.map(() => 0), ofen = 400, blasen = [];
    const neu = () => { T = 20; nE = .4; nW = 9.6; dE = 0; dW = 0; kurve = []; brennt = 0; zeit = 0; mengen = FRAKT.map(() => 0); };
    const xE = () => nE / (nE + nW), Ts = () => 78.2 + 21.8 * Math.exp(-13.3 * xE()), yE = () => 8 * xE() / (1 + 7 * xE());
    const volProz = () => { const vE = dE * 46 / .79, vW = dW * 18; return vE + vW > 0 ? vE / (vE + vW) * 100 : 0; }; // Ethanol 46 g/mol, 0,79 g/ml
    v.loop(dt => { const W = C.w, Hh = C.h, dk = L.dunkel(); c.clearRect(0, 0, W, Hh); const ty = M.labor(c, W, Hh, .9, { raum: art === 'wein' }); zeit += dt;
      if (art === 'wein') { const sdt = dt * 8; // Zeitraffer
        if (nE + nW > .5) { if (T < Ts()) T = Math.min(Ts(), T + sdt * heiz * 1.6); else { const rate = heiz * .012 * sdt, y = yE(); nE = Math.max(0, nE - rate * y); nW = Math.max(0, nW - rate * (1 - y)); dE += rate * y; dW += rate * (1 - y); T = Ts(); } }
        if (zeit > (kurve.length ? kurve[kurve.length - 1][0] / 8 + .25 : 0)) kurve.push([zeit * 8, T]);
        const siedet = T >= Ts() - .2 && nE + nW > .5, vol = dE * 46 / .79 + dW * 18;
        /* Aufbau im Entwurfsmaß (px bei 1250 × 770), skaliert mit u: Brenner, Dreifuß mit Drahtnetz, Rundkolben mit Siedesteinen, Destillieraufsatz mit Thermometer, Liebigkühler (Wasser im Gegenstrom), Vorstoß, Vorlage, zwei Stative */
        const u = Math.min(W * .6 / 760, Hh / 770), TY = ty / u, kx = 190, gz = TY - 150, R = 64, ky = gz - R + 2, yN = ky - R - 42, yH = yN - 80, yA = yH + 26, th = .35, ct = Math.cos(th), st = Math.sin(th);
        const K = t => [kx + 12 + t * ct, yA + t * st], Lk = 400, E = K(Lk), vx = E[0] + 22, vBoden = TY;
        c.save(); c.scale(u, u);
        // Stative (hinter den Geräten)
        M.stativ(c, 60, TY, TY - yN + 60, yN + 22, kx - 14); M.stativ(c, 360, TY, TY - K(170)[1] + 40, K(170)[1], K(170)[0] - 4);
        const ka = M.kante(), gf = dk ? 'rgba(176,208,230,.15)' : 'rgba(226,240,250,.6)', glanz = a => `rgba(255,255,255,${dk ? a * .6 : a})`;
        // Gasbrenner (Teclubrenner) mit Gasschlauch und rauschender Flamme (Innenkegel), Dreifuß mit Drahtnetz
        const fh = 18 + 40 * heiz, trifft = TY - 100 - fh < gz + 10;
        M.brenner(c, kx, TY, 100, 0, zeit, { schlauchL: 180 });
        M.dreifuss(c, kx, gz, 164, TY, { glut: trifft ? heiz * .9 : 0 });
        c.save(); c.beginPath(); c.rect(kx - 80, gz + 7, 160, TY - gz); c.clip(); M.brennerflamme(c, kx, TY - 101, fh * 1.1, zeit, 'rauschend', 8); c.restore();
        if (trifft) M.leuchten(c, kx, gz + 8, 40 * heiz + 10, [255, 130, 50], .4 * heiz);
        // Rundkolben mit Rotwein, Siedesteinchen und Dampfblasen
        const fy = ky + R - Math.min(1.75, (nE + nW) / 10 * 1.25) * R;
        M.rundkolben(c, kx, ky, R, yN, 26, fy, 'rgba(112,14,34,.93)', { ohneRand: true, zeit, welle: siedet ? 1.5 : 0, innen: () => {
          const wg = c.createRadialGradient(kx - R * .3, ky, R * .1, kx, ky, R * 1.05); wg.addColorStop(0, 'rgba(214,48,80,.42)'); wg.addColorStop(.6, 'rgba(120,10,30,.08)'); wg.addColorStop(1, 'rgba(24,0,6,.6)'); c.fillStyle = wg; c.fillRect(kx - R, fy + 2, 2 * R, 2 * R);
          [[-20, 5], [-6, 3.5], [9, 6], [22, 4.5]].forEach(([dx, r], i) => { const by = ky + Math.sqrt(R * R - dx * dx) - 3; c.fillStyle = i % 2 ? '#efece6' : '#d9d5cd'; c.beginPath(); c.moveTo(kx + dx - r, by); c.lineTo(kx + dx - r * .7, by - r * 1.1); c.lineTo(kx + dx + r * .5, by - r * 1.3); c.lineTo(kx + dx + r, by - r * .2); c.lineTo(kx + dx + r * .6, by + r * .3); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,20,25,.55)'; c.lineWidth = .8; c.stroke();
            c.fillStyle = 'rgba(90,70,60,.4)'; for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(kx + dx - r * .3 + q * r * .35, by - r * (.3 + (q % 2) * .45), .7, 0, 7); c.fill(); } });
          if (siedet && Math.random() < .6) blasen.push({ x: kx + [-20, -6, 9, 22][Math.floor(Math.random() * 4)] + (Math.random() - .5) * 6, y: ky + R - 10, r: 2 + Math.random() * 4 });
          blasen = blasen.filter(b => (b.y -= dt * (60 + b.r * 12)) > fy); blasen.forEach(b => M.blase(c, b.x + Math.sin(b.y * .2) * 1.5, b.y, b.r)); } });
        const schliff = (x, y, w, hh) => { c.fillStyle = dk ? 'rgba(205,222,236,.34)' : 'rgba(214,226,236,.85)'; c.fillRect(x, y, w, hh); c.strokeStyle = dk ? 'rgba(255,255,255,.16)' : 'rgba(80,100,122,.28)'; c.lineWidth = .6; for (let i = 2; i < hh; i += 2.4) { c.beginPath(); c.moveTo(x + 1, y + i); c.lineTo(x + w - 1, y + i); c.stroke(); } c.strokeStyle = ka; c.lineWidth = 1.1; c.strokeRect(x, y, w, hh); };
        // Liebigkühler: Dampfrohr (innen) im wasserdurchströmten Kühlmantel; Kühlwasser fließt unten hinein und oben hinaus (Gegenstrom)
        c.save(); c.translate(...K(0)); c.rotate(th);
        const mantel = () => { c.beginPath(); c.moveTo(82, -18); c.lineTo(328, -18); c.bezierCurveTo(338, -18, 340, -9, 347, -7.5); c.lineTo(347, 7.5); c.bezierCurveTo(340, 9, 338, 18, 328, 18); c.lineTo(82, 18); c.bezierCurveTo(72, 18, 70, 9, 63, 7.5); c.lineTo(63, -7.5); c.bezierCurveTo(70, -9, 72, -18, 82, -18); c.closePath(); };
        for (const [x0, sg] of [[96, -1], [314, 1]]) { const y0 = sg < 0 ? -34 : 17; c.fillStyle = gf; c.fillRect(x0 - 5, y0, 10, 17); c.strokeStyle = ka; c.lineWidth = 1.2; c.strokeRect(x0 - 5, y0, 10, 17); c.fillRect(x0 - 6.5, sg < 0 ? y0 + 1 : y0 + 12, 13, 4); c.strokeRect(x0 - 6.5, sg < 0 ? y0 + 1 : y0 + 12, 13, 4); } /* Oliven für die Schläuche */
        mantel(); c.fillStyle = dk ? 'rgba(96,165,250,.24)' : 'rgba(120,184,246,.36)'; c.fill();
        const zy = c.createLinearGradient(0, -18, 0, 18); zy.addColorStop(0, glanz(.3)); zy.addColorStop(.22, glanz(.04)); zy.addColorStop(.6, 'rgba(0,20,50,0)'); zy.addColorStop(1, 'rgba(0,20,50,.22)'); mantel(); c.fillStyle = zy; c.fill();
        c.lineCap = 'round'; for (let k = 0; k < 16; k++) { const q = (zeit * .3 + k / 16) % 1, x = 322 - q * 236, yy = [-13, 11.5, -10.5, 14][k % 4]; c.strokeStyle = `rgba(37,99,235,${.6 * Math.sin(q * Math.PI)})`; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 10, yy); c.stroke(); } c.lineCap = 'butt';
        c.fillStyle = gf; c.fillRect(-4, -6.5, Lk + 4, 13);
        if (siedet) { for (let k = 0; k < 7; k++) { const q = (zeit * .45 + k / 7) % 1, x = 6 + q * 150; c.fillStyle = `rgba(255,255,255,${.4 * (1 - q)})`; c.beginPath(); c.ellipse(x, Math.sin(k * 2.1 + q * 5) * 1.5, 7 - q * 2, 4.4, 0, 0, 7); c.fill(); } /* Dampf beschlägt und kondensiert an der kalten Rohrwand */
          for (let k = 0; k < 9; k++) { const q = (zeit * .42 + k / 9) % 1, x = 96 + q * (Lk - 100), r = 1.6 + (k % 3) * .5; c.fillStyle = 'rgba(232,244,255,.92)'; c.strokeStyle = 'rgba(90,120,150,.75)'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, 5.6 - r * .75, r * 1.7, r * .8, 0, 0, 7); c.fill(); c.stroke(); } }
        c.strokeStyle = ka; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, -6.5); c.lineTo(Lk, -6.5); c.moveTo(-4, 6.5); c.lineTo(Lk, 6.5); c.stroke();
        c.strokeStyle = glanz(.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, -4.2); c.lineTo(Lk - 4, -4.2); c.stroke();
        mantel(); c.strokeStyle = ka; c.lineWidth = 1.7; c.stroke();
        c.lineCap = 'round'; c.strokeStyle = glanz(.85); c.lineWidth = 2.4; c.beginPath(); c.moveTo(90, -14); c.lineTo(322, -14); c.stroke(); c.strokeStyle = glanz(.3); c.lineWidth = 1.2; c.beginPath(); c.moveTo(92, 14.5); c.lineTo(320, 14.5); c.stroke(); c.lineCap = 'butt';
        c.restore();
        /* Vorstoß: gebogenes Glasrohr leitet das Destillat in die Vorlage */
        c.strokeStyle = ka; c.lineWidth = 1.5; c.fillStyle = gf; c.beginPath(); c.moveTo(E[0], E[1] - 6.5); c.quadraticCurveTo(vx + 8, E[1] + 2, vx + 6, E[1] + 40); c.lineTo(vx + 4, vBoden - 108); c.lineTo(vx - 4, vBoden - 108); c.lineTo(vx - 6, E[1] + 40); c.quadraticCurveTo(vx - 6, E[1] + 12, E[0], E[1] + 6.5); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = glanz(.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(vx - 3, E[1] + 26); c.lineTo(vx - 2.5, vBoden - 114); c.stroke();
        /* Destillieraufsatz mit seitlichem Abgang zum Kühler */
        M.glas(c, k => { k.beginPath(); k.moveTo(kx - 12, yN); k.lineTo(kx - 12, yH); k.lineTo(kx + 12, yH); k.lineTo(kx + 12, yA - 7); k.lineTo(kx + 15, yA - 6); k.lineTo(kx + 15, yA + 7); k.lineTo(kx + 12, yA + 9); k.lineTo(kx + 12, yN); }, { x: kx - 12, y: yH, w: 24, h: yN - yH }, null, { wand: 2 });
        if (siedet) for (let k = 0; k < 5; k++) { const q = (zeit * .7 + k / 5) % 1; c.fillStyle = `rgba(255,255,255,${.42 * (1 - q)})`; c.beginPath(); c.arc(kx + Math.sin(q * 9 + k) * 4, yN - q * (yN - yA), 5 + q * 3, 0, 7); c.fill(); }
        schliff(kx - 14, yN - 1, 28, 14);
        // Thermometer: Kugel genau auf Höhe des Abgangs zum Kühler – dort wird die Siedetemperatur des Dampfes gemessen
        M.thermometer(c, kx, yH - 165, yA + 1, T, { min: 0, max: 100, skalaUnten: yA - 10, skalaOben: yA - 155, b: 10, zahlBis: yH - 18 });
        const kg = c.createLinearGradient(kx - 14, 0, kx + 14, 0); kg.addColorStop(0, '#7f1d1d'); kg.addColorStop(.3, '#ef4444'); kg.addColorStop(.55, '#dc2626'); kg.addColorStop(1, '#6b1414'); c.fillStyle = kg; L.rr(c, kx - 14, yH - 15, 28, 17, 3); c.fill(); c.strokeStyle = 'rgba(60,10,10,.7)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(60,10,10,.35)'; for (let i = -10; i <= 10; i += 4) { c.beginPath(); c.moveTo(kx + i, yH - 13); c.lineTo(kx + i, yH); c.stroke(); } /* Schraubkappe mit Dichtung hält das Thermometer */
        c.fillStyle = dk ? 'rgba(15,23,42,.85)' : 'rgba(255,255,255,.92)'; L.rr(c, kx - 120, yH - 150, 92, 34, 8); c.fill(); c.fillStyle = siedet ? '#dc2626' : L.farbe('text'); c.font = '700 20px Segoe UI'; c.textAlign = 'center'; c.fillText(`${z(T, 1)} °C`, kx - 74, yH - 126);
        // Klemmen (Backen mit Korkeinlage) um Kolbenhals und Kühler
        for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, kx + sg * 19 - 3, 0, 6, 0); L.rr(c, kx + sg * 19 - 3, yN + 12, 6, 20, 2); c.fill(); c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = '#b98652'; c.fillRect(kx + sg * 14.5 - 1.5, yN + 14, 3, 16); }
        c.save(); c.translate(...K(170)); c.rotate(th); for (const sg of [-1, 1]) { c.fillStyle = M.metall(c, 0, sg * 24 - 3, 0, 6, true); L.rr(c, -11, sg * 24 - 3, 22, 6, 2); c.fill(); c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = '#b98652'; c.fillRect(-9, sg * 19.6 - 1.5, 18, 3); } c.restore();
        // Schläuche: Kühlwasser unten (vom Wasserhahn) hinein, oben hinaus (zum Abfluss) – Gegenstrom
        const ein = (() => { const p = K(314); return [p[0] - st * 32, p[1] + ct * 32]; })(), aus = (() => { const p = K(96); return [p[0] + st * 32, p[1] - ct * 32]; })();
        M.schlauch(c, [...ein, ein[0] - 12, ein[1] + 70, ein[0] - 4, ein[1] + 130, 430, TY - 5], [176, 74, 60], 8); M.schlauch(c, [...aus, aus[0] + 12, aus[1] - 30, aus[0] + 10, yH - 66, 470, yH - 60], [176, 74, 60], 8);
        L.pfeil(c, ein[0] - 24, ein[1] + 42, ein[0] - 10, ein[1] + 10, '#2563eb', 3, 9); L.pfeil(c, aus[0] + 12, aus[1] - 6, aus[0] + 36, aus[1] - 38, '#2563eb', 3, 9);
        // Vorlage mit Destillat, Tropfen; Porzellanschale für die Brennprobe
        const hoeh = Math.min(1, vol / 90); M.erlenmeyer(c, vx, vBoden, 92, 128, vBoden - 4 - hoeh * 70, 'rgba(226,240,252,.6)', { zeit });
        if (siedet && vol > .5) { const q = (zeit * 1.6) % 1, ty2 = vBoden - 106 + q * (100 - hoeh * 70); c.fillStyle = 'rgba(225,240,255,.95)'; c.strokeStyle = 'rgba(90,120,150,.85)'; c.lineWidth = .8; c.beginPath(); c.moveTo(vx, ty2 - 5); c.bezierCurveTo(vx + 1, ty2 - 2, vx + 3, ty2, vx + 3, ty2 + 2); c.arc(vx, ty2 + 2, 3, 0, Math.PI); c.bezierCurveTo(vx - 3, ty2, vx - 1, ty2 - 2, vx, ty2 - 5); c.fill(); c.stroke(); }
        const sx = 490, sy = TY - 3; M.schatten(c, sx, TY + 1, 86, 4, .25);
        const pz = c.createLinearGradient(sx - 32, 0, sx + 32, 0); pz.addColorStop(0, '#b3aea5'); pz.addColorStop(.3, '#ffffff'); pz.addColorStop(.7, '#ebe8e2'); pz.addColorStop(1, '#9d978d'); c.fillStyle = pz; c.beginPath(); c.moveTo(sx - 32, sy - 17); c.bezierCurveTo(sx - 26, sy + 4, sx + 26, sy + 4, sx + 32, sy - 17); c.closePath(); c.fill(); c.strokeStyle = '#8f8a82'; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.ellipse(sx, sy - 17, 32, 5, 0, 0, 7); c.fillStyle = '#f4f2ee'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(sx, sy - 16, 27, 3.6, 0, 0, 7); c.fillStyle = '#dedad3'; c.fill();
        if (vol > .5) { c.beginPath(); c.ellipse(sx, sy - 15.4, 23, 3, 0, 0, 7); c.fillStyle = 'rgba(206,228,248,.9)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8; c.stroke(); }
        if (brennt > 0) { brennt -= dt; M.brennerflamme(c, sx, sy - 15, 60, zeit, 'nichtleuchtend', 17); } /* Ethanol brennt mit schwach leuchtender, bläulicher Flamme */
        // Beschriftung
        const lab = (t, p, x2, y2, al = 'left') => { c.font = '600 12px Segoe UI'; const tw = c.measureText(t).width, bx = al === 'left' ? x2 : x2 - tw - 10; c.strokeStyle = dk ? 'rgba(226,232,240,.7)' : 'rgba(30,41,59,.65)'; c.lineWidth = 1; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(al === 'left' ? x2 : x2, y2); c.stroke();
          c.fillStyle = dk ? 'rgba(15,23,42,.85)' : 'rgba(255,255,255,.88)'; L.rr(c, bx, y2 - 10, tw + 10, 19, 5); c.fill(); c.fillStyle = dk ? '#e2e8f0' : '#0f172a'; c.textAlign = 'left'; c.fillText(t, bx + 5, y2 + 4); };
        lab('Thermometer', [kx + 5, yH - 70], kx + 40, yH - 105); lab('Liebigkühler', (() => { const p = K(240); return [p[0] + st * 18, p[1] - ct * 18]; })(), 420, yA - 40);
        lab('Kühlwasser aus', [470, yH - 60], 480, yH - 60); lab('Kühlwasser ein', [430, TY - 6], 420, TY - 40, 'right'); lab('Rundkolben mit Rotwein', [kx + 46, ky - 10], kx + 92, ky + 30);
        lab('Siedesteine', [kx - 20, ky + R - 6], kx - 50, ky + R + 32, 'right'); lab('Drahtnetz auf Dreifuß', [kx + 70, gz], kx + 92, gz + 26); lab('Gasbrenner', [kx + 8, TY - 70], kx + 92, TY - 56); lab('Stativ', [60, TY - 200], 30, TY - 230);
        lab('Vorlage', [vx + 30, vBoden - 40], vx + 60, vBoden - 70); lab('Brennprobe', [sx, TY - 12], sx - 10, TY - 100, 'right');
        c.restore();
        c.fillStyle = L.farbe('text'); c.font = '600 15px Segoe UI'; c.textAlign = 'center'; c.fillText(`Destillat: ${zk(vol, 0)} mL, ${zk(volProz(), 0)} % Alkohol`, vx * u, ty + (Hh - ty) * .55);
        // Siedekurve
        const dx = W * .66, dy = Hh * .1, dw = W * .3, dh = Hh * .42, tmax = Math.max(1200, kurve.length ? kurve[kurve.length - 1][0] : 0); /* Diagrammfeld passend zum Design: im Dunkeln dunkles Panel mit heller Schrift */
        const dAch = dk ? '#cbd5e1' : '#334155', dGit = dk ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'; c.fillStyle = dk ? 'rgba(15,23,42,.9)' : 'rgba(255,255,255,.93)'; L.rr(c, dx - 46, dy - 24, dw + 66, dh + 70, 10); c.fill(); c.strokeStyle = dk ? 'rgba(148,163,184,.35)' : 'rgba(51,65,85,.25)'; c.lineWidth = 1; c.stroke();
        const minS = 60, schritt = tmax / minS > 30 ? 10 : 5; c.fillStyle = dAch; c.font = '11px Segoe UI'; c.textAlign = 'center'; for (let m = 0; m * minS <= tmax + 1; m += schritt) { const x = dx + m * minS / tmax * dw; c.strokeStyle = dGit; c.beginPath(); c.moveTo(x, dy); c.lineTo(x, dy + dh); c.stroke(); c.strokeStyle = dAch; c.beginPath(); c.moveTo(x, dy + dh); c.lineTo(x, dy + dh + 4); c.stroke(); c.fillText(String(m), x, dy + dh + 15); } /* Zeitachse in Minuten (Modellzeit, Zeitraffer 8×) */
        c.strokeStyle = dAch; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx, dy + dh); c.lineTo(dx + dw, dy + dh); c.stroke();
        c.fillStyle = dAch; c.textAlign = 'right'; [20, 40, 60, 78, 100].forEach(t => { const y = dy + dh - (t - 20) / 90 * dh; c.fillText(t + ' °C', dx - 4, y + 4); c.strokeStyle = t === 78 || t === 100 ? 'rgba(239,68,68,.45)' : dGit; c.beginPath(); c.moveTo(dx, y); c.lineTo(dx + dw, y); c.stroke(); });
        c.strokeStyle = '#dc2626'; c.lineWidth = 2.5; c.beginPath(); kurve.forEach(([t, TT], i) => { const x = dx + t / tmax * dw, y = dy + dh - (TT - 20) / 90 * dh; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); c.textAlign = 'left'; c.font = '600 12px Segoe UI'; c.fillText('Temperatur am Thermometer', dx + 6, dy - 6); c.font = '600 11px Segoe UI'; c.textAlign = 'center'; c.fillText('Zeit in min', dx + dw / 2, dy + dh + 31); c.textAlign = 'left'; c.font = '11px Segoe UI';
        c.fillStyle = dk ? 'rgba(248,113,113,.9)' : 'rgba(220,38,38,.75)'; c.fillText('Ethanol 78 °C', dx + 6, dy + dh - 58 / 90 * dh - 4); c.fillText('Wasser 100 °C', dx + 6, dy + dh - 80 / 90 * dh - 4); }
      if (art === 'erdoel') { const n = FRAKT.length, u = Math.min(W / 1250, Hh / 770), TY = ty / u; // Röhrenofen und Destillationskolonne mit Glockenböden
        const tx = 520, tw = 160, tTop = 96, tBot = TY - 40, NB = 24, Tb = y => lerp(ofen - 15, 30, L.clamp((tBot - y) / (tBot - tTop), 0, 1)); /* Temperatur unten (Zulauf) bis oben (Kopf), linear über die Höhe */
        const frakAnteil = k => k === n - 1 ? 1 : L.clamp((ofen - [-40, 30, 180, 250][k]) / ([30, 180, 250, 350][k] - [-40, 30, 180, 250][k]), 0, 1); /* Anteil, der im Ofen verdampft */
        FRAKT.forEach((f, k) => { mengen[k] += dt * (k === n - 1 ? .25 * (1.6 - [0, 1, 2, 3].reduce((a, j) => a + frakAnteil(j), 0) * .3) : .3 * frakAnteil(k)); });
        c.save(); c.scale(u, u);
        const yFeed = tBot - 62, sumpfH = 40, yT0 = yFeed - 28, yT1 = tTop + 44, trayY = j => lerp(yT0, yT1, j / (NB - 1)), ox = 150, oy = TY - 214, hz = ofen / 420; /* Boden j = 0 (unten) … NB−1 (oben) */
        const ZUG = [[1, .74], [2, .52], [3, .3]].map(([k, hr]) => ({ k, j: Math.round(hr * (NB - 1)) })), band = j => { const hr = j / (NB - 1); return hr < .41 ? 3 : hr < .63 ? 2 : 1; }; /* Seitenabzug der Fraktion k am Boden j; Böden darunter/darüber tragen die passende Fraktion */
        const kontur = 'rgba(25,32,42,.6)';
        const rohrW = (x1, x2, y, d = 9) => { c.fillStyle = M.metall(c, 0, y - d / 2, 0, d, true); c.fillRect(x1, y - d / 2, x2 - x1, d); c.strokeStyle = kontur; c.lineWidth = .8; c.strokeRect(x1, y - d / 2, x2 - x1, d); };
        const rohrS = (x, y1, y2, d = 9) => { c.fillStyle = M.metall(c, x - d / 2, 0, d, 0); c.fillRect(x - d / 2, y1, d, y2 - y1); c.strokeStyle = kontur; c.lineWidth = .8; c.strokeRect(x - d / 2, y1, d, y2 - y1); };
        const knie = (x, y, d = 9) => { const g = c.createRadialGradient(x - d * .2, y - d * .25, .5, x, y, d * .75); g.addColorStop(0, '#eef2f6'); g.addColorStop(.6, '#8f99a5'); g.addColorStop(1, '#4a535e'); c.fillStyle = g; c.beginPath(); c.arc(x, y, d * .72, 0, 7); c.fill(); c.strokeStyle = kontur; c.lineWidth = .8; c.stroke(); };
        const flansch = (x, y, senk) => { c.fillStyle = senk ? M.metall(c, x - 9, 0, 18, 0, false, 'dunkel') : M.metall(c, 0, y - 9, 0, 18, true, 'dunkel'); senk ? c.fillRect(x - 9, y - 2.5, 18, 5) : c.fillRect(x - 2.5, y - 9, 5, 18); c.fillStyle = 'rgba(255,255,255,.25)'; senk ? c.fillRect(x - 9, y - 2.5, 18, 1) : c.fillRect(x - 2.5, y - 9, 1, 18); };
        // Röhrenofen: gemauerter Ofen mit Stahlrahmen und Kamin; Blick in die Brennkammer mit Rohrschlange über den Brennerflammen
        M.schatten(c, ox, TY + 2, 260, 7, .3);
        c.fillStyle = M.metall(c, ox - 62, 0, 34, 0, false, 'dunkel'); c.fillRect(ox - 62, oy - 86, 34, 90); c.strokeStyle = kontur; c.lineWidth = .8; c.strokeRect(ox - 62, oy - 86, 34, 90); c.fillStyle = M.metall(c, ox - 66, 0, 42, 0); c.fillRect(ox - 66, oy - 91, 42, 7); c.fillRect(ox - 65, oy - 44, 40, 4); c.fillStyle = '#0b0d10'; c.beginPath(); c.ellipse(ox - 45, oy - 91, 15, 2.6, 0, 0, 7); c.fill(); /* Kamin */
        for (let k = 0; k < 5; k++) { const q = (zeit * .22 + k / 5) % 1; c.fillStyle = `rgba(148,163,184,${.2 * hz * (1 - q)})`; c.beginPath(); c.arc(ox - 45 + Math.sin(q * 5 + k) * 7, oy - 96 - q * 62, 8 + q * 15, 0, 7); c.fill(); } /* Abgase */
        c.fillStyle = dk ? '#4b5563' : '#7b8591'; c.fillRect(ox - 100, TY - 12, 200, 12); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(ox - 100, TY - 12, 200, 1.5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(ox - 100, TY - 3, 200, 3); /* Betonsockel */
        const ofenForm = () => L.rr(c, ox - 90, oy, 180, TY - 12 - oy, 5), zg = c.createLinearGradient(ox - 90, 0, ox + 90, 0); zg.addColorStop(0, '#a04e2d'); zg.addColorStop(.3, '#bb653e'); zg.addColorStop(.7, '#93421f'); zg.addColorStop(1, '#662a14'); ofenForm(); c.fillStyle = zg; c.fill();
        c.save(); ofenForm(); c.clip(); for (let r = 0; r < 14; r++) for (let q = -1; q < 7; q++) { const zx = ox - 90 + q * 30 + (r % 2) * 15, zy = oy + r * 15.6, ton = ((r * 7 + q * 13 + r * q) % 5) / 5; c.fillStyle = ton > .5 ? `rgba(255,214,170,${ton * .12})` : `rgba(40,10,0,${.06 + ton * .2})`; c.fillRect(zx + 1, zy + 1, 28.4, 14); c.fillStyle = 'rgba(255,235,215,.2)'; c.fillRect(zx + 1, zy + 1, 28.4, 1.2); c.fillStyle = 'rgba(40,10,0,.22)'; c.fillRect(zx + 1, zy + 13.6, 28.4, 1.4);
          c.strokeStyle = 'rgba(226,210,196,.55)'; c.lineWidth = 1.3; c.strokeRect(zx + .2, zy + .2, 30, 15.6); } c.restore(); ofenForm(); c.strokeStyle = 'rgba(40,14,6,.8)'; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = M.metall(c, ox - 76, 0, 152, 0, false, 'dunkel'); L.rr(c, ox - 76, oy + 14, 152, 172, 7); c.fill(); c.strokeStyle = 'rgba(8,10,14,.75)'; c.lineWidth = 1; c.stroke();
        for (const [nx, ny] of [[-71, 20], [71, 20], [-71, 180], [71, 180], [-71, 100], [71, 100]]) { c.fillStyle = '#9aa3ae'; c.beginPath(); c.arc(ox + nx, oy + ny, 2.2, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(ox + nx + .5, oy + ny + .6, 1.2, 0, 7); c.fill(); } /* Nieten */
        const kammer = () => L.rr(c, ox - 66, oy + 24, 132, 152, 4); kammer(); c.fillStyle = '#120a07'; c.fill(); c.save(); kammer(); c.clip();
        const gl = c.createRadialGradient(ox, oy + 180, 8, ox, oy + 150, 150); gl.addColorStop(0, `rgba(255,176,70,${.95 * hz})`); gl.addColorStop(.45, `rgba(190,62,16,${.75 * hz})`); gl.addColorStop(1, 'rgba(40,10,4,0)'); c.fillStyle = gl; c.fillRect(ox - 66, oy + 24, 132, 152);
        for (let k = 0; k < 4; k++) { const fx = ox - 45 + k * 30; M.flamme(c, fx, oy + 166, 11 + ofen / 42, zeit + k * .7); c.fillStyle = M.metall(c, fx - 5, 0, 10, 0, false, 'dunkel'); c.fillRect(fx - 5, oy + 165, 10, 11); c.fillStyle = '#05070a'; c.fillRect(fx - 3, oy + 165, 6, 2); } /* Brennerdüsen */
        const schlange = () => { c.beginPath(); c.moveTo(ox - 70, oy + 46); for (let k = 0; k < 5; k++) { const y = oy + 46 + k * 22, re = k % 2 === 0; c.lineTo(re ? ox + 44 : ox - 44, y); if (k < 4) c.arc(re ? ox + 44 : ox - 44, y + 11, 11, -Math.PI / 2, Math.PI / 2, !re); } c.lineTo(ox + 70, oy + 134); }; /* oben hinein, unten im heißesten Teil hinaus */
        c.lineJoin = 'round'; schlange(); c.strokeStyle = 'rgba(5,5,8,.9)'; c.lineWidth = 11; c.stroke(); c.strokeStyle = `rgb(${Math.round(122 + 118 * hz)},${Math.round(126 - 20 * hz)},${Math.round(134 - 84 * hz)})`; c.lineWidth = 8; c.stroke();
        c.save(); c.translate(-1.2, -2.2); schlange(); c.strokeStyle = `rgba(255,${Math.round(240 - 40 * hz)},${Math.round(230 - 90 * hz)},.5)`; c.lineWidth = 1.6; c.stroke(); c.restore();
        const is = c.createLinearGradient(0, oy + 24, 0, oy + 60); is.addColorStop(0, 'rgba(0,0,0,.6)'); is.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = is; c.fillRect(ox - 66, oy + 24, 132, 36); c.restore(); kammer(); c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.stroke();
        /* Rohre außerhalb des Ofens: Zulauf Erdöl, heißes Gemisch zur Kolonne (Zulauf unter dem untersten Boden) */
        rohrW(14, ox - 74, oy + 46); flansch(ox - 78, oy + 46); flansch(40, oy + 46); rohrW(ox + 74, ox + 125, oy + 134); flansch(ox + 78, oy + 134); rohrS(ox + 125, yFeed, oy + 134); rohrW(ox + 125, tx - 9, yFeed); knie(ox + 125, oy + 134); knie(ox + 125, yFeed); flansch(tx - 12, yFeed); flansch((ox + 125 + tx) / 2, yFeed);
        if (ofen > 120) { c.fillStyle = `rgba(255,120,40,${.1 + .16 * hz})`; c.fillRect(ox + 125, yFeed - 4.5, tx - 9 - ox - 125, 9); } /* heißes Rohr */
        const tc = L.farbe('text'); c.fillStyle = tc; c.textAlign = 'left'; c.font = '600 13px Segoe UI'; c.fillText('Erdöl', 16, oy + 32); L.pfeil(c, 58, oy + 28, 84, oy + 28, tc, 2, 8); L.pfeil(c, ox + 160, yFeed - 14, ox + 200, yFeed - 14, '#dc2626', 2, 8);
        c.font = '700 15px Segoe UI'; c.fillText('Röhrenofen', ox - 14, oy - 12); c.font = '700 14px Segoe UI'; c.fillStyle = '#dc2626'; c.fillText(`${Math.round(ofen)} °C`, ox - 14, oy - 31);
        // Kolonne: Stahlmantel mit Ringnähten auf einer Standzarge, vorn aufgeschnitten – Blick auf viele Glockenböden (echte Kolonnen haben 30–50), Ablaufschächte und Sumpf
        M.schatten(c, tx + tw / 2, TY + 2, tw * 1.8, 7, .3);
        c.fillStyle = M.metall(c, tx + 14, 0, tw - 28, 0, false, 'dunkel'); c.fillRect(tx + 14, tBot, tw - 28, TY - tBot); c.fillStyle = M.metall(c, tx + 2, 0, tw - 4, 0, false, 'dunkel'); c.fillRect(tx + 2, TY - 8, tw - 4, 8); c.fillStyle = '#05070a'; L.rr(c, tx + tw / 2 - 12, tBot + 14, 24, TY - tBot - 22, 10); c.fill(); /* Standzarge mit Mannloch */
        const mantel = () => L.rr(c, tx - 9, tTop - 12, tw + 18, tBot - tTop + 22, 40), mg = c.createLinearGradient(tx - 9, 0, tx + tw + 9, 0); mg.addColorStop(0, '#5d6875'); mg.addColorStop(.1, '#a9b3be'); mg.addColorStop(.26, '#f0f3f6'); mg.addColorStop(.5, '#c5cdd6'); mg.addColorStop(.82, '#7d8894'); mg.addColorStop(1, '#465059');
        mantel(); c.fillStyle = mg; c.fill(); c.save(); mantel(); c.clip(); for (let y = tTop + 30; y < tBot; y += 64) { c.fillStyle = 'rgba(20,30,40,.25)'; c.fillRect(tx - 9, y, tw + 18, 1.4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(tx - 9, y + 1.4, tw + 18, 1); }
        const ms = c.createLinearGradient(0, tTop - 12, 0, tBot + 10); ms.addColorStop(0, 'rgba(255,255,255,.25)'); ms.addColorStop(.08, 'rgba(255,255,255,0)'); ms.addColorStop(.9, 'rgba(0,0,0,0)'); ms.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = ms; c.fillRect(tx - 9, tTop - 12, tw + 18, tBot - tTop + 22); c.restore(); mantel(); c.strokeStyle = 'rgba(25,32,42,.75)'; c.lineWidth = 1.4; c.stroke();
        const ix = tx + 13, iw = tw - 26, iy0 = tTop + 12, iy1 = tBot - 6, innen = () => L.rr(c, ix, iy0, iw, iy1 - iy0, 28);
        innen(); const ig = c.createLinearGradient(0, iy0, 0, iy1); ig.addColorStop(0, '#1d2c44'); ig.addColorStop(.55, '#2b2a38'); ig.addColorStop(1, `rgb(${Math.round(50 + 50 * hz)},34,30)`); c.fillStyle = ig; c.fill(); c.save(); innen(); c.clip(); /* innen: unten heiß, nach oben kühler */
        const hoch = FRAKT.findIndex((f, j) => j < n - 1 && frakAnteil(j) > .02), dampfBis = hoch < 0 ? iy1 : hoch === 0 ? iy0 + 8 : trayY(ZUG.find(q => q.k === hoch).j) - 10;
        for (let k = 0; k < 26; k++) { const q = (zeit * .22 + k / 26) % 1, y = lerp(iy1 - sumpfH - 6, iy0 + 8, q), x = ix + 20 + ((k * 37) % 11) / 11 * (iw - 40); if (hoch < 0 || y < dampfBis) continue; M.leuchten(c, x + Math.sin(q * 9 + k) * 4, y, 7 + q * 5, [226, 232, 240], .3 * (1 - q * .55)); } /* aufsteigender Dampf */
        c.fillStyle = '#17120f'; c.fillRect(ix, iy1 - sumpfH, iw, sumpfH); const sg2 = c.createLinearGradient(ix, 0, ix + iw, 0); sg2.addColorStop(0, 'rgba(255,255,255,0)'); sg2.addColorStop(.3, 'rgba(255,255,255,.28)'); sg2.addColorStop(.6, 'rgba(255,255,255,.05)'); sg2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg2; c.fillRect(ix, iy1 - sumpfH, iw, 2.5); /* Sumpf: zähflüssiger Rückstand */
        c.fillStyle = M.metall(c, 0, yFeed - 5, 0, 10, true); c.fillRect(ix, yFeed - 5, 16, 10); if (hoch >= 0) for (let k = 0; k < 4; k++) { const q = (zeit * .8 + k / 4) % 1; M.leuchten(c, ix + 18 + q * 46, yFeed - q * 22, 7 + q * 9, [235, 238, 242], .4 * (1 - q)); } /* Zulaufstutzen: Dampf-Flüssigkeits-Gemisch */
        const abst = (yT0 - yT1) / (NB - 1);
        for (let j = 0; j < NB; j++) { const y = trayY(j), fr = FRAKT[band(j)], aktiv = frakAnteil(band(j)) > .02, links = j % 2 === 0, sx = links ? ix : ix + iw - 11, px = links ? ix + 11 : ix, pw = iw - 11; /* Boden j mit Ablaufschacht (abwechselnd links/rechts), Überlaufwehr und Glocken */
          c.fillStyle = 'rgba(120,134,150,.22)'; c.fillRect(sx, y, 11, abst * .82); c.fillStyle = '#7b8693'; c.fillRect(links ? ix + 10 : ix + iw - 12, y + 3, 2, abst * .82 - 3);
          if (aktiv) { c.fillStyle = fr[3]; c.globalAlpha = .45; c.fillRect(sx + 2, y + 1, 5, abst * .82); c.globalAlpha = .8; c.fillRect(px, y - 4, pw, 4); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(px, y - 4, pw, .9); }
          c.fillStyle = M.metall(c, 0, y, 0, 3, true); c.fillRect(px, y, pw, 3); c.fillStyle = '#9aa3ae'; c.fillRect(links ? ix + 11 : ix + iw - 13, y - 6, 2, 6);
          for (let q = 0; q < 4; q++) { const gx = px + pw * (q + .5) / 4; c.fillStyle = M.metall(c, gx - 5, 0, 10, 0); c.beginPath(); c.moveTo(gx - 5, y); c.lineTo(gx - 5, y - 3); c.quadraticCurveTo(gx, y - 9, gx + 5, y - 3); c.lineTo(gx + 5, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(15,20,28,.6)'; c.lineWidth = .6; c.stroke(); /* Glocke */
            if (aktiv) { const ph = (zeit * 1.8 + q * .37 + j * .21) % 1; M.blase(c, gx + (q % 2 ? 6 : -6) + Math.sin(ph * 7) * .8, y - 2 - ph * 4, 1.1); } } }
        const rs = c.createLinearGradient(ix, 0, ix + iw, 0); rs.addColorStop(0, 'rgba(0,0,0,.5)'); rs.addColorStop(.1, 'rgba(0,0,0,0)'); rs.addColorStop(.88, 'rgba(0,0,0,0)'); rs.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = rs; c.fillRect(ix, iy0, iw, iy1 - iy0); c.restore();
        innen(); c.strokeStyle = 'rgba(240,244,248,.9)'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(25,32,42,.8)'; c.lineWidth = 1; c.stroke(); /* Schnittkante des Mantels */
        const tl = dk ? '#cbd5e1' : '#334155'; c.fillStyle = tl; c.textAlign = 'right'; c.font = '600 13px Segoe UI'; c.fillText(`≈ ${Math.round(Tb(tTop))} °C`, tx - 18, tTop + 24); c.fillText(`≈ ${Math.round(ofen - 15)} °C`, tx - 18, tBot - 30);
        c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`${NB} Glockenböden gezeichnet`, tx - 18, tTop + 64); c.fillText('(echte Kolonnen: 30–50)', tx - 18, tTop + 80);
        // Abzüge: Gas am Kopf, flüssige Fraktionen seitlich an festen Böden, Rückstand aus dem Sumpf – jede Leitung über Kühler und Schauglas ins Tanklager am Boden
        const schau = (x, y, farbe, aktiv) => { L.rr(c, x - 14, y - 7, 28, 14, 3); c.fillStyle = aktiv ? farbe : (dk ? 'rgba(160,180,200,.3)' : 'rgba(226,234,242,.9)'); c.fill(); c.strokeStyle = kontur; c.lineWidth = 1; c.stroke(); if (aktiv) for (let k = 0; k < 3; k++) { const q = (zeit * 1.2 + k / 3) % 1; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - 12 + q * 20, y - 2 + (k - 1) * 3, 5, 1.2); } c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x - 11, y - 5.2, 22, 1.4); flansch(x - 15, y); flansch(x + 15, y); }; /* Schauglas in der Leitung */
        const kuehler = (x, y) => { /* Rohrbündel-Kühler: Mantel mit Kühlwasserstutzen (unten ein, oben aus) */
          const kg = c.createLinearGradient(0, y - 10, 0, y + 10); kg.addColorStop(0, '#9fb4c8'); kg.addColorStop(.3, '#e6eef5'); kg.addColorStop(.7, '#8aa0b5'); kg.addColorStop(1, '#4f6274'); c.fillStyle = kg; L.rr(c, x - 26, y - 10, 52, 20, 9); c.fill(); c.strokeStyle = kontur; c.lineWidth = 1; c.stroke();
          c.fillStyle = 'rgba(37,99,235,.22)'; L.rr(c, x - 26, y - 10, 52, 20, 9); c.fill(); flansch(x - 27, y); flansch(x + 27, y);
          rohrS(x + 14, y - 17, y - 9, 5); rohrS(x - 14, y + 9, y + 17, 5); c.fillStyle = '#2563eb'; c.fillRect(x + 11, y - 19, 6, 2.5); c.fillRect(x - 17, y + 16.5, 6, 2.5); };
        const TXL = [790, 886, 982, 1078, 1176], tankX = k => TXL[n - 1 - k], KURZ = ['Gas', 'Benzin', 'Kerosin', 'Diesel', 'Bitumen'], tankO = TY - 96;
        const lagertank = (k, x) => { const f = FRAKT[k], lv = Math.min(1, mengen[k] / 25), w = 70, o = tankO, u2 = TY - 6; /* Festdachtank auf Betonring mit Leiter, Standanzeige und Schild */
          c.fillStyle = dk ? '#4b5563' : '#8a939e'; c.fillRect(x - w / 2 - 5, u2, w + 10, 6);
          const tg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); tg.addColorStop(0, '#8d97a3'); tg.addColorStop(.25, '#f4f6f8'); tg.addColorStop(.55, '#d6dce2'); tg.addColorStop(1, '#78828e'); c.fillStyle = tg; c.fillRect(x - w / 2, o, w, u2 - o); c.strokeStyle = kontur; c.lineWidth = 1; c.strokeRect(x - w / 2, o, w, u2 - o);
          c.fillStyle = 'rgba(40,50,62,.22)'; for (let s = o + 22; s < u2; s += 22) c.fillRect(x - w / 2, s, w, 1);
          c.beginPath(); c.moveTo(x - w / 2 - 2, o); c.lineTo(x, o - 9); c.lineTo(x + w / 2 + 2, o); c.closePath(); c.fillStyle = tg; c.fill(); c.stroke();
          c.strokeStyle = 'rgba(70,80,92,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + w / 2 - 12, o - 4); c.lineTo(x + w / 2 - 12, u2); c.moveTo(x + w / 2 - 5, o - 1); c.lineTo(x + w / 2 - 5, u2); for (let s = o + 2; s < u2; s += 6) { c.moveTo(x + w / 2 - 12, s); c.lineTo(x + w / 2 - 5, s); } c.stroke();
          const gx = x - w / 2 + 7, go = o + 8, gh2 = u2 - o - 16; c.fillStyle = dk ? '#2b3644' : '#eef2f6'; c.fillRect(gx, go, 7, gh2); c.fillStyle = f[3]; c.fillRect(gx, go + gh2 * (1 - lv), 7, gh2 * lv); c.strokeStyle = 'rgba(15,20,28,.8)'; c.lineWidth = 1; c.strokeRect(gx, go, 7, gh2); /* Standanzeige */
          c.fillStyle = '#fbfaf5'; L.rr(c, x - 22, o + 14, 40, 15, 2); c.fill(); c.strokeStyle = 'rgba(30,40,52,.5)'; c.stroke(); c.fillStyle = '#111827'; c.font = '700 10.5px Segoe UI'; c.textAlign = 'center'; c.fillText(KURZ[k], x - 2, o + 25, 38); };
        const kugelTank = x => { const r = 30, cy = TY - 6 - 26 - r, lv = Math.min(1, mengen[0] / 25); c.strokeStyle = '#4b5563'; c.lineWidth = 3.5; c.beginPath(); for (const s of [-1, -.4, .4, 1]) { c.moveTo(x + s * r * .95, cy + 4); c.lineTo(x + s * r * 1.02, TY - 6); } c.stroke();
          const kg = c.createRadialGradient(x - r * .35, cy - r * .4, 2, x, cy, r * 1.05); kg.addColorStop(0, '#ffffff'); kg.addColorStop(.35, '#d3dae1'); kg.addColorStop(.8, '#8792a0'); kg.addColorStop(1, '#55606d'); c.fillStyle = kg; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill(); c.strokeStyle = kontur; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(40,50,62,.35)'; c.beginPath(); c.ellipse(x, cy, r, r * .2, 0, 0, Math.PI); c.stroke();
          const ax = x + 12, ay = cy - r + 1, w2 = -2.4 + lv * 3.2; c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(ax, ay, 7, 0, 7); c.fill(); c.strokeStyle = '#334155'; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = '#dc2626'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + Math.sin(w2) * 5, ay - Math.cos(w2) * 5); c.stroke();
          c.fillStyle = '#fbfaf5'; L.rr(c, x - 17, cy - 6, 34, 14, 2); c.fill(); c.fillStyle = '#111827'; c.font = '700 10.5px Segoe UI'; c.textAlign = 'center'; c.fillText(KURZ[0], x, cy + 5); return cy - r; };
        const beschr = (k, x, y) => { c.textAlign = 'left'; c.fillStyle = L.farbe('text'); c.font = '700 13px Segoe UI'; c.fillText(FRAKT[k][0], x, y - 14); c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Siedebereich ${FRAKT[k][1]}`, x, y); };
        // Gas am Kolonnenkopf → Kühler → Kugelbehälter
        { const xg = tankX(0), yg = tTop - 40, oben = TY - 6 - 26 - 60; rohrS(tx + tw / 2, yg, tTop - 11); rohrW(tx + tw / 2, xg, yg); rohrS(xg, yg, oben + 2); knie(tx + tw / 2, yg); knie(xg, yg); flansch(tx + tw / 2, tTop - 14, true); kuehler(tx + tw + 70, yg); schau(tx + tw + 140, yg, FRAKT[0][3], frakAnteil(0) > .02); kugelTank(xg); beschr(0, tx + tw + 180, yg - 10); }
        // Seitenabzüge: Benzin, Kerosin, Diesel → Kühler → Schauglas → Lagertank
        for (const { k, j } of ZUG) { const y = trayY(j) - 7, xt = tankX(k); rohrW(tx + tw + 9, xt, y); flansch(tx + tw + 12, y); kuehler(tx + tw + 70, y); schau(tx + tw + 140, y, FRAKT[k][3], frakAnteil(k) > .02); rohrS(xt, y, tankO - 6); knie(xt, y); beschr(k, tx + tw + 22, y - 26);
          c.fillStyle = tl; c.textAlign = 'right'; c.font = '600 13px Segoe UI'; c.fillText(`≈ ${Math.round(Tb(y))} °C`, tx - 18, y + 4); c.strokeStyle = 'rgba(148,163,184,.5)'; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(tx - 14, y); c.lineTo(tx - 9, y); c.stroke(); c.setLineDash([]); }
        // Rückstand aus dem Sumpf → Tank
        { const y = tBot + 18, xt = tankX(n - 1); rohrW(tx + tw - 14, xt - 35, y); flansch(tx + tw - 10, y); flansch(xt - 37, y); schau(tx + tw + 30, y, '#3a302a', true);
          c.textAlign = 'center'; c.fillStyle = L.farbe('text'); c.font = '700 13px Segoe UI'; c.fillText('Rückstand:', xt, tankO - 46); c.fillText('Schweröl, Bitumen', xt, tankO - 31); c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText(`Siedebereich ${FRAKT[n - 1][1]}`, xt, tankO - 16); }
        FRAKT.forEach((f, k) => { if (k) lagertank(k, tankX(k)); });
        c.fillStyle = L.farbe('muted'); c.font = '600 13px Segoe UI'; c.textAlign = 'center'; c.fillText('Tanklager', (TXL[0] + TXL[4]) / 2, TY + 18);
        c.restore();
        c.fillStyle = L.farbe('text'); c.font = '14px Segoe UI'; c.textAlign = 'left'; c.fillText('Das Erdöl wird im Röhrenofen verdampft. In der Kolonne wird es nach oben immer kühler.', 20, 24); c.fillText('Jeder Stoff steigt als Dampf so weit, bis es kühler ist als seine Siedetemperatur. Dort wird er flüssig.', 20, 44); }
    });
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = ''; if (art === 'wein') reg.append(v.slider({ label: 'Heizleistung', min: .2, max: 1, step: .05, wert: heiz, format: q => Math.round(q * 100) + ' %', onInput: q => { heiz = q; } }), h('div', { class: 'reihe' }, v.knopf('🔥 Brennprobe mit dem Destillat', () => { if (volProz() > 40) { brennt = 6; L.toast('Das Destillat brennt mit blauer Flamme – es enthält viel Alkohol.'); } else L.toast(volProz() > 0 ? 'Das Destillat brennt nicht – zu viel Wasser darin.' : 'Noch kein Destillat aufgefangen.'); }), v.knopf('↺ Neu', () => neu())));
      else reg.append(v.slider({ label: 'Temperatur im Röhrenofen', min: 100, max: 420, step: 10, wert: ofen, einheit: '°C', onInput: q => { ofen = q; } }), v.knopf('↺ Neu', () => neu())); };
    v.regler.append(v.titel('Versuch'), v.wahl([['wein', '🍷 Rotwein destillieren'], ['erdoel', '🛢 Erdöl-Raffinerie']], art, w => { art = w; neu(); zeigeReg(); }), reg,
      v.text('Modell Rotwein (12 Vol.-% Alkohol): Das Gemisch siedet bei etwa 91 °C. Der Dampf enthält viel mehr Alkohol als die Flüssigkeit; mit der Zeit steigt die Siedetemperatur Richtung 100 °C. Zeitraffer 8×.'));
    zeigeReg();
    v.schritte([{ text: 'Erhitze den Rotwein. Bei welcher Temperatur beginnt er zu sieden?', pruef: () => kurve.some(([, TT]) => TT > 85) }, { text: 'Fange Destillat auf und mache früh die <b>Brennprobe</b>.', pruef: () => brennt > 0 },
      { text: 'Destilliere weiter: Wie verändern sich Temperatur und Alkoholgehalt?', pruef: () => T > 97 }, { text: 'Raffinerie: Senke die Ofentemperatur. Welche Fraktionen fehlen dann?', pruef: () => art === 'erdoel' && ofen < 250 }]);
    v.live = true;
    v.auswertung(() => [art === 'wein' ? v.tabelle(['Größe', 'Wert'], [['Temperatur', z(T, 1) + ' °C'], ['Destillat', zk(dE * 46 / .79 + dW * 18, 0) + ' mL'], ['Alkoholgehalt Destillat', zk(volProz(), 0) + ' Vol.-%'], ['Alkoholgehalt im Kolben', zk(xE() * 100, 1) + ' mol-%']]) : v.tabelle(['Fraktion', 'Siedebereich'], FRAKT.map(f => [f[0], f[1]])),
      v.merke('Destillation:', 'Stoffgemische aus Flüssigkeiten lassen sich aufgrund unterschiedlicher Siedetemperaturen trennen (Ethanol 78 °C, Wasser 100 °C). Der Dampf wird im Kühler wieder flüssig.'),
      v.merke('Sicherheit:', 'Siedesteine verwenden, nie bis zur Trockne destillieren, Destillat nur in kleinen Mengen und mit Schutzbrille entzünden.')]);
    v.intern = { zustand: () => ({ T, Ts: Ts(), vol: volProz(), xE: xE() }), setze: o => { ({ art = art, heiz = heiz, ofen = ofen } = o); } };
  }
});

// =====================================================================
// Auge & Akkommodation: reduziertes Auge (Linse–Netzhaut 17 mm), Brechkraft 58,8–68,8 dpt (Akkommodationsbreite 10 dpt, Nahpunkt 10 cm),
// Abbildung 1/f = 1/g + 1/b; Unschärfe ∝ Pupille · |b − Augenlänge| / b. Achsenmyopie: Auge 1,2 mm zu lang (18,2 mm, ca. −3,9 dpt, Fernpunkt 26 cm – nah scharf, fern unscharf),
// Achsenhyperopie: 2,2 mm zu kurz (14,8 mm, ca. +8,8 dpt) – die Akkommodation reicht dann für die Ferne, aber nicht mehr für die Nähe.
// Gezeichnet: rechtes menschliches Auge im Horizontalschnitt, maßstäblich in mm (Hornhautscheitel bis Lederhaut hinten: normal 24 mm,
// kurzsichtig 25,2 mm, weitsichtig 21,8 mm). Ziliarkörper als schmaler Ring hinter der Iriswurzel (ca. 6 mm bis zur Ora serrata).
// =====================================================================
L.versuch({ id: 'auge', fach: 'biologie', bereich: 'Mensch', icon: '👁️', titel: 'Auge: Bau, Akkommodation und Fehlsichtigkeit', jg: '7–9',
  kurz: 'Querschnitt durch das Auge: Ein Gegenstand kommt näher – die Linse wird dicker, damit das Bild auf der Netzhaut scharf bleibt. Kurz- und Weitsichtigkeit mit passender Brille korrigieren, Pupille bei Helligkeit.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Auge_(schematisch)_vereinfachte_Beschriftung.svg.png', 'Auge – einfach beschriftet'], ['Diagram_of_human_eye_without_labels.svg.png', 'Auge im Schnitt (ohne Beschriftung)'], ['Retina_de.svg.png', 'Netzhaut']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let g = 5, fehl = 'normal', brille = 0, hell = .5, akk = true, D = 58.8, beschr = true, zeit = 0, zieh = false, infoH = 80, labSeg = [], gSl = null, fehlW = null, brW = null, nfW = null;
    const gSync = () => { gSl && gSl.setze(g); nfW && nfW.setze(g === .25 ? 'nah' : g === 5 ? 'fern' : null); };
    const LAENGE = { normal: .017, kurz: .0182, weit: .0148 }, laenge = () => LAENGE[fehl];
    const zielD = () => 1 / laenge() + 1 / g - brille;
    const A0 = Math.acos(.875), sm = t => { t = L.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    /* Geometrie in mm (1 mm = s px): rechtes Auge, waagerechter Schnitt, von oben gesehen. Hornhautscheitel xc, Linsenmitte (Knotenpunkt) lx, Netzhaut ret = lx + Augenlänge (reduziertes Auge).
       Lederhaut als Ellipse durch den Hornhautrand (Limbus, 2,6 mm hinter dem Scheitel, 5,85 mm über der Achse) und den hinteren Pol. Oben im Bild = Schläfe (temporal), unten = Nase (nasal). */
    const geo = (lg = laenge()) => { const W = C.w, Hh = C.h, yT = infoH + 24;
      const s = Math.max(5, Math.min((W * .55 - 190) / 28, (W * .55 - 10) / 34.5, (Hh - 52 - yT) / 28));
      const xc = W * .45, lx = xc + 5.6 * s, ey = Math.round((yT + 14 * s + 6 + Hh - 46 - 14 * s) / 2), ret = lx + lg * 1000 * s;
      const rxS = (ret + 1.4 * s - (xc + 2.6 * s)) / 1.875, ryS = 12 * s, ax = ret + 1.4 * s - rxS;
      return { W, Hh, s, xc, lx, ey, ret, rxS, ryS, ax, x0: W * .05, x1: xc - 13 * s }; };
    const xZuG = (G, x) => L.clamp(.1 * Math.exp((G.x1 - x) / (G.x1 - G.x0) * Math.log(60)), .1, 6);
    v.zeiger(C.cv, { down: p => { const G = geo(); if (p.x < G.x1 + 40) { zieh = true; g = xZuG(G, p.x); gSync(); } }, move: p => { if (zieh) { g = xZuG(geo(), p.x); gSync(); } }, up: () => { zieh = false; } });
    /* Augenwand: Winkel a von A0 (Limbus) bis π (hinterer Pol), Tiefe d in mm unter der Lederhaut-Außenfläche, q = −1 oben (temporal), +1 unten (nasal) */
    const wP = (G, a, d, q) => [G.ax - (G.rxS - d * G.s) * Math.cos(a), G.ey + q * (G.ryS - d * G.s) * Math.sin(a)];
    const wN = (G, a, q) => { const nx = Math.cos(a) * G.ryS, ny = -q * Math.sin(a) * G.rxS, l = Math.hypot(nx, ny); return [nx / l, ny / l]; }; /* Normale nach innen */
    const bogen = (G, d) => { const rx = G.rxS / G.s - d, ry = G.ryS / G.s - d, A = [A0], U = [0]; /* Winkel zu einer Weglänge u (mm) entlang der Wand ab dem Limbus */
      for (let a = A0; a < Math.PI; a += .01) { U.push(U[U.length - 1] + Math.hypot(rx * Math.sin(a + .005), ry * Math.cos(a + .005)) * .01); A.push(a + .01); }
      return u => { let i = 1; while (i < U.length - 1 && U[i] < u) i++; return A[i - 1] + (A[i] - A[i - 1]) * L.clamp((u - U[i - 1]) / (U[i] - U[i - 1]), 0, 1); }; };
    const ellP = (G, d, t) => [G.ax + (G.rxS - d * G.s) * Math.cos(t), G.ey + (G.ryS - d * G.s) * Math.sin(t)]; /* t = 0 hinterer Pol, t < 0 oben */
    const T0 = Math.PI + A0, T1 = 3 * Math.PI - A0, ORA = 6.2; /* Ora serrata ca. 6 mm hinter dem Limbus */
    v.loop(dt => { zeit += dt; const dk = L.dunkel();
      if (akk) D += (L.clamp(zielD(), 58.8, 68.8) - D) * Math.min(1, dt * 3); const Dges = D + brille, b = 1 / (Dges - 1 / g), Lg = laenge();
      const pupille = 2 + (1 - hell) * 6, unsch = Math.abs(b - Lg) / Math.abs(b) * pupille, scharf = unsch < .05; // Zerstreuungskreis in mm
      const zm = L.clamp((D - 58.8) / 10, 0, 1);
      // Infozeilen oben (bestimmen, wo die Zeichnung beginnt)
      c.font = '14px Segoe UI';
      const zeilen = [[`Brechkraft des Auges (Hornhaut + Linse): ${z(D, 1)} dpt ${akk ? (zielD() > 68.8 ? '– Nahpunkt erreicht!' : zielD() < 58.8 ? '– Linse kann nicht flacher werden!' : '') : '– Akkommodation aus'}`, 'text', '14px'],
        [`Pupille: ${z(pupille, 1)} mm · ${zm > .06 ? 'Ziliarmuskel angespannt → Ziliarring enger → Linsenbänder locker → Linse dick' : 'Ziliarmuskel entspannt → Ziliarring weit → Linsenbänder gespannt → Linse flach'}`, 'text', '14px'],
        [scharf ? 'Der Bildpunkt liegt genau auf der Netzhaut.' : (b < Lg ? 'Der Bildpunkt liegt vor der Netzhaut (×).' : 'Der Bildpunkt läge hinter der Netzhaut (×).'), scharf ? 'ok' : 'fehler', '600 14px']];
      let tipp = '';
      if (fehl === 'weit' && akk && zielD() > 68.8) tipp = 'Weitsichtig: Die Linse ist schon so dick wie möglich – für die Nähe reicht die Akkommodation nicht mehr. Eine Sammellinse hilft.';
      else if (fehl === 'weit' && akk && zm > .15) tipp = `Weitsichtig: Das Auge ist zu kurz. Schon um ${g < 1 ? 'hier' : 'in der Ferne'} scharf zu sehen, muss es akkommodieren (Linse dicker, ${z(D, 1)} statt 58,8 dpt). Diese Reserve fehlt dann für die Nähe.`;
      else if (fehl === 'kurz' && akk && zielD() < 58.8) tipp = 'Kurzsichtig: Das Auge ist zu lang. Die Linse ist schon ganz flach und kann nicht schwächer brechen – das Bild entsteht vor der Netzhaut. Eine Zerstreuungslinse hilft.';
      if (tipp) zeilen.push([tipp, 'tipp', '14px']);
      const b0 = 1 / (58.8 + brille - 1 / g), geist = akk && D > 58.85 && Math.abs(b0 - Lg) / b0 * pupille >= .05; /* Bildpunkt bei entspannter Linse */
      if (geist) zeilen.push([`Ohne Akkommodation läge der Bildpunkt ${zk(Math.abs(b0 - Lg) * 1000, 1)} mm ${b0 > Lg ? 'hinter' : 'vor'} der Netzhaut – das Auge gleicht durch eine dickere Linse aus.`, 'geist', '14px']);
      for (let i = zeilen.length - 1; i >= 0; i--) { c.font = zeilen[i][2] + ' Segoe UI'; const Z = umbr(c, zeilen[i][0], Math.max(260, C.w - 40)); zeilen.splice(i, 1, ...Z.map(t => [t, zeilen[i][1], zeilen[i][2]])); }
      infoH = 26 + 20 * (zeilen.length - 1) + 4;
      const G = geo(), { W, Hh, s, xc, lx, ey, ret, rxS, ryS, ax } = G, pr = pupille / 2 * s;
      c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); /* Labor-Look T3: Schemafläche mit Hauch Biologiefarbe */
      const hinterG = dk ? 'rgba(15,20,28,.86)' : 'rgba(255,255,255,.9)'; /* Halo wie M.beschriftung({ leicht }) */
      // Linse (Ruhe: 3,6 mm dick, Ø 9,2 mm; akkommodiert: Vorderfläche stärker gewölbt und nach vorn, Ø kleiner)
      const xE = xc + 5.0 * s, Rl = (4.6 - .3 * zm) * s, tf = (1.35 + .45 * zm) * s, tb = (2.25 + .2 * zm) * s;
      const lprof = hh => { const w = Math.max(0, 1 - (hh / Rl) * (hh / Rl)); return Math.pow(w, .35) * (1 + w) / 2; }; /* abgerundeter Äquator, Pole stärker gewölbt (Radien ca. 9 / 5,5 mm) */
      const lensF = hh => xE - tf * lprof(hh), lensB = hh => xE + tb * lprof(hh);
      const linsePfad = () => { c.beginPath(); for (let k = 0; k <= 48; k++) { const hh = Rl * (-1 + 2 * k / 48); c.lineTo(lensF(hh), ey + hh); } for (let k = 48; k >= 0; k--) { const hh = Rl * (-1 + 2 * k / 48); c.lineTo(lensB(hh), ey + hh); } c.closePath(); };
      const retX = y => { const rx = rxS - 1.4 * s, ry = ryS - 1.4 * s, u = L.clamp((y - ey) / ry, -1, 1); return ax + rx * Math.sqrt(1 - u * u); };
      const xcAt = y => xc + 7.8 * s - Math.sqrt(Math.max(0, 60.84 * s * s - (y - ey) * (y - ey))); /* Hornhautvorderfläche */
      const xcHi = y => xc + 6.84 * s - Math.sqrt(Math.max(0, 39.56 * s * s - (y - ey) * (y - ey))); /* Hornhautrückfläche */
      // Ziliarkörper: Dicke T(u) in mm über die Weglänge u ab dem Limbus; Fortsätze reichen bis tipY an den Linsenäquator heran
      const aIn = bogen(G, 1), aOut = bogen(G, 0), tipY = 5.1 - .4 * zm;
      const cbB = (u, q) => { const a = aIn(u); return [wP(G, a, 1, q), wN(G, a, q)]; };
      const Tst = (() => { const [p, n] = cbB(1.05, 1); return L.clamp(((p[1] - ey) / s - tipY) / -n[1], .7, 3); })();
      const Tcb = u => { let T; if (u < .22) T = 0; else if (u < .45) T = sm((u - .22) / .23); else if (u < .85) T = lerp(1, Tst, sm((u - .45) / .4)); else if (u < 1.3) T = Tst; else if (u < 2.2) T = lerp(Tst, .5, sm((u - 1.3) / .9)); else T = lerp(.5, .15, L.clamp((u - 2.2) / (ORA - 2.2), 0, 1));
        if (u > .6 && u < 2.2) T *= 1 - .2 * (1 - Math.abs(Math.cos((u - .6) / 1.6 * 3 * Math.PI))); return T; };
      const Mcb = u => Math.min(Tcb(u) * .72, (u < .25 ? 0 : u < .7 ? (u - .25) / .45 : Math.max(0, 1 - (u - .7) / 2.8)) * (.8 + .15 * zm));
      const cbPt = (u, T, q) => { const [p, n] = cbB(u, q); return [p[0] + n[0] * T * s, p[1] + n[1] * T * s]; };
      const linie = (P, f, w) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
      // äußere Augenmuskeln im Schnitt: oben seitlicher gerader Augenmuskel (Ansatz 6,9 mm hinter dem Limbus), unten innerer (5,5 mm); Sehne am Ansatz, Muskelbauch zieht nach hinten zur Augenhöhlenspitze
      const muskelMitte = {};
      [[-1, 6.9], [1, 5.5]].forEach(([q, uI]) => { const ai = aOut(uI), at = 1.95, innen = [], aussen = [];
        const dicke = a => (.25 + 1.25 * sm((a - ai) / (at - ai) * 1.4 - .1)) * s;
        for (let k = 0; k <= 20; k++) { const a = ai + (at - ai) * k / 20, p = wP(G, a, -.03, q), n = wN(G, a, q), th = dicke(a); innen.push(p); aussen.push([p[0] - n[0] * th, p[1] - n[1] * th]); }
        const pE = innen[20], nE = wN(G, at, q), tl = Math.hypot(rxS * Math.sin(at), ryS * Math.cos(at)), tg = [rxS * Math.sin(at) / tl, q * ryS * Math.cos(at) / tl], thE = dicke(at);
        for (let k = 1; k <= 4; k++) { const p = [pE[0] + tg[0] * k / 4 * 3.2 * s, pE[1] + tg[1] * k / 4 * 3.2 * s]; innen.push(p); aussen.push([p[0] - nE[0] * thE, p[1] - nE[1] * thE]); }
        c.beginPath(); innen.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = aussen.length - 1; i >= 0; i--) c.lineTo(aussen[i][0], aussen[i][1]); c.closePath();
        const mg = c.createLinearGradient(innen[0][0], innen[0][1], innen[24][0], innen[24][1]); mg.addColorStop(0, '#efe9df'); mg.addColorStop(.2, '#e2cfc4'); mg.addColorStop(.32, '#b4323f'); mg.addColorStop(1, '#8a1c2a');
        c.fillStyle = mg; c.fill(); c.strokeStyle = 'rgba(90,15,25,.55)'; c.lineWidth = 1; c.stroke();
        for (const f of [.3, .55, .8]) linie(innen.slice(6).map((p, i) => [lerp(p[0], aussen[i + 6][0], f), lerp(p[1], aussen[i + 6][1], f)]), 'rgba(255,215,215,.35)', .8);
        const e1 = innen[24], e2 = aussen[24]; c.fillStyle = '#d9707a'; c.beginPath(); c.ellipse((e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2, .3 * s, Math.hypot(e2[0] - e1[0], e2[1] - e1[1]) / 2, Math.atan2(e2[1] - e1[1], e2[0] - e1[0]) - Math.PI / 2, 0, 7); c.fill(); /* Schnittfläche */
        muskelMitte[q] = [lerp(innen[23][0], aussen[23][0], .5), lerp(innen[23][1], aussen[23][1], .5)]; });
      // Innenraum: Glaskörper …
      c.beginPath(); c.ellipse(ax, ey, rxS - s, ryS - s, 0, T0, T1); c.arc(xc + 6.84 * s, ey, 6.29 * s, Math.PI - 1.0067, Math.PI + 1.0067); c.closePath();
      const gk = c.createRadialGradient(ax, ey, s, ax, ey, rxS); gk.addColorStop(0, dk ? 'rgba(186,215,240,.2)' : 'rgba(240,247,255,.97)'); gk.addColorStop(1, dk ? 'rgba(150,190,225,.28)' : 'rgba(214,230,246,.97)'); c.fillStyle = gk; c.fill();
      // … und Kammerwasser in vorderer und hinterer Augenkammer (vor Linse und Linsenbändern)
      c.beginPath(); c.arc(xc + 6.84 * s, ey, 6.29 * s, Math.PI - 1.0067, Math.PI + 1.0067);
      for (const p of [cbPt(.3, Tcb(.3), -1), cbPt(1.05, Tst, -1), [xE, ey - Rl]]) c.lineTo(p[0], p[1]);
      for (let k = 0; k <= 30; k++) { const hh = Rl * (-1 + 2 * k / 30); c.lineTo(lensF(hh), ey + hh); }
      for (const p of [cbPt(1.05, Tst, 1), cbPt(.3, Tcb(.3), 1)]) c.lineTo(p[0], p[1]); c.closePath();
      c.fillStyle = dk ? 'rgba(103,232,249,.13)' : 'rgba(207,240,250,.98)'; c.fill();
      // Lederhaut (weiß, fest) als Hülle bis zum Hornhautrand
      c.beginPath(); c.ellipse(ax, ey, rxS, ryS, 0, T0, T1); c.ellipse(ax, ey, rxS - s, ryS - s, 0, T1, T0, true); c.closePath();
      const lg = c.createRadialGradient(ax - rxS * .3, ey - ryS * .4, s, ax, ey, rxS * 1.05); lg.addColorStop(0, '#ffffff'); lg.addColorStop(.75, '#f1efe9'); lg.addColorStop(1, '#d6d3cb'); c.fillStyle = lg; c.fill(); c.strokeStyle = 'rgba(120,113,100,.75)'; c.lineWidth = 1.4; c.stroke();
      // zum Vergleich: Umriss des normalsichtigen Auges (24 mm)
      const G0 = geo(LAENGE.normal);
      if (fehl !== 'normal') { c.save(); c.setLineDash([6, 4]); c.beginPath(); for (let k = 0; k <= 60; k++) { const p = wP(G0, 1 + (Math.PI - 1) * k / 60, 0, -1); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let k = 60; k >= 0; k--) { const p = wP(G0, 1 + (Math.PI - 1) * k / 60, 0, 1); c.lineTo(p[0], p[1]); }
        c.strokeStyle = dk ? 'rgba(226,232,240,.8)' : 'rgba(30,41,59,.7)'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
      // Aderhaut (braunrot, mit Blutgefäßen) und Netzhaut (rosa) – von der Ora serrata bis zum hinteren Pol, unterbrochen am blinden Fleck
      const TB = .42, oraT = Math.PI - aIn(ORA);
      const bogenP = (d, a, e) => { c.beginPath(); for (let k = 0; k <= 40; k++) { const p = ellP(G, d, a + (e - a) * k / 40); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } };
      for (const [a, e] of [[-oraT, TB - .09], [TB + .09, oraT]]) { bogenP(1.1, a, e); c.strokeStyle = '#7c2d12'; c.lineWidth = .24 * s; c.stroke(); c.strokeStyle = 'rgba(220,38,38,.55)'; c.lineWidth = .06 * s; c.setLineDash([.5 * s, .7 * s]); c.stroke(); c.setLineDash([]); }
      for (const [a, e] of [[-oraT + .015, TB - .07], [TB + .07, oraT - .015]]) { bogenP(1.3, a, e); c.strokeStyle = '#f9a8b8'; c.lineWidth = .2 * s; c.stroke(); bogenP(1.39, a, e); c.strokeStyle = 'rgba(190,24,93,.55)'; c.lineWidth = .05 * s; c.stroke(); }
      // gelber Fleck mit Sehgrube am hinteren Pol (Stelle des schärfsten Sehens, temporal vom blinden Fleck)
      c.save(); c.translate(ret, ey); c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(-.1 * s, 0, .32 * s, 1.15 * s, 0, 0, 7); c.fill(); c.fillStyle = dk ? 'rgba(186,215,240,.5)' : 'rgba(240,247,255,.97)'; c.beginPath(); c.ellipse(-.2 * s, 0, .16 * s, .32 * s, 0, 0, 7); c.fill(); c.restore();
      // Sehnerv: verlässt das Auge am blinden Fleck (nasal, ca. 4 mm vom gelben Fleck), Nervenfasern mit Hülle, Zentralarterie und -vene
      const pB = ellP(G, 1.4, TB), nAng = Math.atan2(Math.sin(TB) / ryS, Math.cos(TB) / rxS) - .1, nL = 9 * s, nW = 1.15 * s, ca = Math.cos(nAng), sa = Math.sin(nAng);
      const nP = (u, w) => [pB[0] + ca * u * nL - sa * w, pB[1] + sa * u * nL + ca * w];
      c.beginPath(); for (let k = 0; k <= 10; k++) { const u = k / 10, w = (nW + .5 * s * L.clamp(u * 6, 0, 1)) * (k ? 1 : .55), p = nP(u, -w + Math.sin(u * 3) * .3 * s); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
      for (let k = 10; k >= 0; k--) { const u = k / 10, w = (nW + .5 * s * L.clamp(u * 6, 0, 1)) * (k ? 1 : .55), p = nP(u, w + Math.sin(u * 3) * .3 * s); c.lineTo(p[0], p[1]); } c.closePath();
      const ng = c.createLinearGradient(...nP(.5, -2.8 * s), ...nP(.5, 2.8 * s)); ng.addColorStop(0, '#e8dcc0'); ng.addColorStop(.5, '#fdf6e3'); ng.addColorStop(1, '#d9caa6'); c.fillStyle = ng; c.fill(); c.strokeStyle = 'rgba(120,100,60,.75)'; c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = 'rgba(160,140,100,.45)'; c.lineWidth = .8; for (const w of [-.8, -.45, .45, .8]) { c.beginPath(); for (let k = 1; k <= 10; k++) { const p = nP(k / 10, w * s + Math.sin(k / 10 * 3) * .3 * s); k > 1 ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
      [['#dc2626', -.18], ['#2563eb', .18]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = .16 * s; c.beginPath(); for (let k = 0; k <= 10; k++) { const p = nP(k / 10, w * s + Math.sin(k / 10 * 3) * .3 * s); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); });
      c.fillStyle = '#fef3c7'; c.beginPath(); c.ellipse(pB[0], pB[1], .5 * s, .85 * s, nAng, 0, 7); c.fill(); /* Sehnervenpapille */
      // Hornhaut (durchsichtig, stärker gewölbt als die Lederhaut)
      c.beginPath(); c.arc(xc + 7.8 * s, ey, 7.8 * s, Math.PI + .8395, Math.PI - .8395, true); c.arc(xc + 6.84 * s, ey, 6.29 * s, Math.PI - 1.0067, Math.PI + 1.0067); c.closePath();
      const hg = c.createLinearGradient(xc, 0, xc + 3 * s, 0); hg.addColorStop(0, 'rgba(186,230,253,.8)'); hg.addColorStop(1, 'rgba(224,242,254,.5)'); c.fillStyle = hg; c.fill(); c.strokeStyle = 'rgba(56,130,180,.8)'; c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(xc + 7.8 * s, ey, 7.6 * s, Math.PI + .55, Math.PI + .2, true); c.stroke();
      // Kammerwinkel: Trabekelwerk und Schlemm-Kanal (Abfluss des Kammerwassers)
      [-1, 1].forEach(q => { const k1 = wP(G, A0, 1, q), k2 = wP(G, aIn(.24), 1, q), [, n] = cbB(.1, q), km = [(k1[0] + k2[0]) / 2 + n[0] * .22 * s, (k1[1] + k2[1]) / 2 + n[1] * .22 * s];
        c.fillStyle = '#c9b8a4'; c.beginPath(); c.moveTo(k1[0], k1[1]); c.lineTo(km[0], km[1]); c.lineTo(k2[0], k2[1]); c.closePath(); c.fill();
        const aS = aIn(.15), pS = wP(G, aS, .62, q); c.fillStyle = dk ? '#93c5fd' : '#bfdbfe'; c.strokeStyle = 'rgba(30,64,175,.55)'; c.lineWidth = .8; c.beginPath(); c.ellipse(pS[0], pS[1], .3 * s, .11 * s, Math.atan2(q * ryS * Math.cos(aS), rxS * Math.sin(aS)), 0, 7); c.fill(); c.stroke(); });
      // Ziliarkörper: Muskel (rot) an der Lederhaut, Ziliarfortsätze (pigmentiert) zur Linse hin, flacher Teil bis zur Ora serrata
      [-1, 1].forEach(q => { const N = 90, aussenP = [], innenP = [];
        for (let k = 0; k <= N; k++) { const u = .2 + (ORA - .2) * k / N; aussenP.push(wP(G, aIn(u), 1, q)); innenP.push(cbPt(u, Tcb(u), q)); }
        c.beginPath(); aussenP.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let k = N; k >= 0; k--) c.lineTo(innenP[k][0], innenP[k][1]); c.closePath();
        const zg = c.createLinearGradient(aussenP[10][0], aussenP[10][1], innenP[10][0], innenP[10][1]); zg.addColorStop(0, '#7c2d12'); zg.addColorStop(1, '#5a1e10'); c.fillStyle = zg; c.fill(); c.strokeStyle = 'rgba(60,15,10,.55)'; c.lineWidth = .8; c.stroke();
        const mA = [], mI = []; for (let k = 0; k <= 40; k++) { const u = .25 + 3.3 * k / 40; mA.push(wP(G, aIn(u), 1, q)); mI.push(cbPt(u, Mcb(u), q)); }
        c.beginPath(); mA.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let k = 40; k >= 0; k--) c.lineTo(mI[k][0], mI[k][1]); c.closePath();
        const mg = c.createLinearGradient(mA[8][0], mA[8][1], mI[8][0], mI[8][1]); mg.addColorStop(0, `rgb(${170 + 45 * zm},${45 + 10 * zm},${55 + 10 * zm})`); mg.addColorStop(1, '#9f1d2c'); c.fillStyle = mg; c.fill();
        for (const f of [.3, .6]) linie(mA.slice(2, 34).map((p, i) => [lerp(p[0], mI[i + 2][0], f), lerp(p[1], mI[i + 2][1], f)]), 'rgba(255,210,210,.4)', .7);
        linie(innenP.filter((p, i) => i >= 4 && i <= 34), '#24110a', Math.max(1.2, .14 * s)); /* Pigmentepithel der Fortsätze */
        linie(innenP.filter((p, i) => i >= 33), 'rgba(249,168,184,.9)', Math.max(1, .07 * s)); });
      // Linsenbänder (Zonulafasern) vom Ziliarkörper zum Linsenäquator – gespannt (gerade) oder locker (durchhängend)
      const faser = [];
      [-1, 1].forEach(q => [[.85, 'v', .9], [1.0, 'v', .55], [1.15, 'v', .25], [1.35, 'e', 0], [1.7, 'h', .25], [2.05, 'h', .55], [2.4, 'h', .9]].forEach(([u, art, dh], i) => {
        const a = cbPt(u, Tcb(u) - .04, q), hh = Rl - dh * s, e = art === 'e' ? [xE, ey + q * Rl] : [art === 'v' ? lensF(hh) : lensB(hh), ey + q * hh];
        const len = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, px = -(e[1] - a[1]) / len, py = (e[0] - a[0]) / len, bo = zm * .32 * s * (i % 2 ? 1 : -1) * (.75 + .25 * Math.sin(zeit * 1.3 + i));
        c.strokeStyle = dk ? 'rgba(226,232,240,.8)' : 'rgba(87,83,78,.8)'; c.lineWidth = .9; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + e[0]) / 2 + px * bo, (a[1] + e[1]) / 2 + py * bo, e[0], e[1]); c.stroke();
        if (q < 0 && i === 2) faser.push([(a[0] + e[0]) / 2 + px * bo / 2, (a[1] + e[1]) / 2 + py * bo / 2]); }));
      // Linse mit Kapsel und Linsenkern
      linsePfad(); const lgr = c.createRadialGradient(xE - tf * .3, ey - Rl * .3, s * .2, xE, ey, Rl * 1.1); lgr.addColorStop(0, 'rgba(255,253,240,.95)'); lgr.addColorStop(.6, 'rgba(254,243,199,.88)'); lgr.addColorStop(1, 'rgba(250,204,21,.45)'); c.fillStyle = lgr; c.fill(); c.strokeStyle = '#b45309'; c.lineWidth = 1.4; c.stroke();
      c.save(); linsePfad(); c.clip(); c.strokeStyle = 'rgba(180,120,20,.18)'; c.lineWidth = .7; for (let k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(xE + (tb - tf) / 2 * .5, ey, (tf + tb) / 2 * k / 4.2, Rl * k / 4, 0, 0, 7); c.stroke(); } c.restore();
      // Iris: Wurzel am Ziliarkörper, liegt mit dem Pupillenrand der Linse auf; hinten dunkles Pigmentblatt
      const irisInfo = {};
      [-1, 1].forEach(q => { const RA = cbPt(.3, Tcb(.3), q), RP = cbPt(.42, Tcb(.42), q), hR = q * (RP[1] - ey), xPM = lensF(pr) - .04 * s;
        const post = hh => Math.min(lensF(hh) - .04 * s, xPM + (RP[0] - xPM) * (hh - pr) / Math.max(s * .3, hR - pr));
        const dick = hh => { const u = L.clamp((hh - pr) / Math.max(s * .3, hR - pr), 0, 1); return (u < .3 ? .28 + .27 * u / .3 : .55 - .2 * (u - .3) / .7) * s; };
        const vorne = [], hinten = []; for (let k = 0; k <= 20; k++) { const hh = pr + (hR - pr) * k / 20; hinten.push([post(hh), ey + q * hh]); vorne.push([post(hh) - dick(hh), ey + q * hh]); }
        c.beginPath(); vorne.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineTo(RA[0], RA[1]); c.lineTo(RP[0], RP[1]); for (let k = 20; k >= 0; k--) c.lineTo(hinten[k][0], hinten[k][1]); c.closePath();
        const ig = c.createLinearGradient(xPM - .6 * s, 0, xPM + .2 * s, 0); ig.addColorStop(0, '#6f8fb8'); ig.addColorStop(1, '#2f4b72'); c.fillStyle = ig; c.fill(); c.strokeStyle = 'rgba(30,41,59,.6)'; c.lineWidth = .8; c.stroke();
        c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = .6; for (let k = 3; k < 19; k += 3) { c.beginPath(); c.moveTo(vorne[k][0] + .05 * s, vorne[k][1]); c.lineTo(lerp(vorne[k][0], hinten[k][0], .6), vorne[k][1] + q * .25 * s); c.stroke(); }
        linie([...hinten, RP], '#2a1a10', Math.max(1.4, .15 * s)); c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(xPM - .1 * s, ey + q * pr, Math.max(1.2, .12 * s), 0, 7); c.fill();
        irisInfo[q] = { mitte: [lerp(vorne[9][0], hinten[9][0], .5), vorne[9][1]], rand: [xPM - .25 * s, ey + q * pr * .55], hinten: hh => post(hh), vorne: hh => post(hh) - dick(hh), hR }; });
      // Brille (dünne Linse vor dem Auge, Abstand nicht maßstäblich)
      const xg = xc - 8 * s;
      if (brille) { c.fillStyle = 'rgba(186,230,253,.55)'; c.strokeStyle = '#0369a1'; c.lineWidth = 2; c.beginPath(); if (brille < 0) { c.moveTo(xg - 1.2 * s, ey - 7 * s); c.quadraticCurveTo(xg - .15 * s, ey, xg - 1.2 * s, ey + 7 * s); c.lineTo(xg + 1.2 * s, ey + 7 * s); c.quadraticCurveTo(xg + .15 * s, ey, xg + 1.2 * s, ey - 7 * s); } else c.ellipse(xg, ey, 1.1 * s, 7 * s, 0, 0, 7); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = L.farbe('text'); c.font = '600 13px Segoe UI'; c.textAlign = 'center'; c.fillText(brille < 0 ? 'Zerstreuungslinse' : 'Sammellinse', xg, ey - 8.4 * s); c.fillText(`${brille > 0 ? '+' : '−'}${z(Math.abs(brille), 1)} dpt`, xg, ey - 8.4 * s + 16); }
      // Gegenstand: Kerze im Abstand g (logarithmische Skala, nicht maßstäblich)
      const gx = G.x1 - Math.log(g / .1) / Math.log(60) * (G.x1 - G.x0), yF = ey - 24, yFu = ey + 36;
      M.schatten(c, gx, yFu + 2, 40, 4); const kg = c.createLinearGradient(gx - 8, 0, gx + 8, 0); kg.addColorStop(0, '#e7e5e4'); kg.addColorStop(.4, '#ffffff'); kg.addColorStop(1, '#d6d3d1'); c.fillStyle = kg; L.rr(c, gx - 8, ey - 12, 16, yFu - ey + 12, 3); c.fill(); c.strokeStyle = 'rgba(120,113,108,.6)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = '#292524'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx, ey - 12); c.lineTo(gx, ey - 16); c.stroke(); M.flamme(c, gx, ey - 14, 11, zeit);
      c.fillStyle = L.farbe('text'); c.font = '700 15px Segoe UI'; c.textAlign = 'center'; c.fillText(g < 1 ? `${zk(g * 100, 0)} cm` : `${z(g, 1)} m`, gx, yFu + 24); c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText('← ziehen →', gx, yFu + 40);
      // Lichtstrahlen: Bündel von der Flamme durch die Pupille, gebrochen an Hornhaut (stark) und Linse (Vorder- und Rückfläche); Bildpunkt auf dem Strahl durch die Linsenmitte (Bild steht auf dem Kopf)
      const yCh = x => yF + (ey - yF) * (x - gx) / (lx - gx), bpAus = bb => lx + (Lg + .0028 * Math.tanh((bb - Lg) / .00093)) * 1000 * s, bpx = bpAus(b), bpy = yCh(bpx), bpx0 = bpAus(b0), bpy0 = yCh(bpx0); /* Abweichung des Bildpunkts von der Netzhaut: klein bis 3-fach vergrößert, höchstens 2,8 mm */
      const treff = (P, Q) => { const dx = Q[0] - P[0], dy = Q[1] - P[1]; let t = (retX(P[1]) - P[0]) / dx; for (let k = 0; k < 5; k++) t = (retX(P[1] + t * dy) - P[0]) / dx; return [P[0] + t * dx, P[1] + t * dy, t]; };
      const strahl = P => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.strokeStyle = 'rgba(120,53,15,.35)'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#facc15'; c.lineWidth = 1.8; c.stroke(); };
      const treffer = [], linsePkt = [];
      [-1, 1].forEach(k => { const xIr = xc + 3.9 * s, xCo = xc + .4 * s, a = k * Math.min(4.6 * s, .9 * pr / Math.max(.4, 1 - .6 * (xIr - xCo) / (bpx - xCo)));
        const Pc = [xcAt(yCh(xc) + a), 0]; Pc[1] = yCh(Pc[0]) + a; const S = a / (bpx - Pc[0]), off1 = x => a - .6 * S * (x - Pc[0]);
        let x1 = xE - tf; for (let i = 0; i < 4; i++) x1 = lensF(yCh(x1) + off1(x1) - ey); const a1 = off1(x1), S1 = a1 / (bpx - x1), off2 = x => a1 - .8 * S1 * (x - x1);
        let x2 = xE + tb; for (let i = 0; i < 4; i++) x2 = lensB(yCh(x2) + off2(x2) - ey); const P2 = [x2, yCh(x2) + off2(x2)];
        const pts = [[gx, yF]]; if (brille) pts.push([xg, yCh(xg) + a * (xg - gx) / (xc - gx) * (1 + brille * .06)]);
        pts.push(Pc, [x1, yCh(x1) + a1], P2); linsePkt.push([x1, yCh(x1) + a1]); const H = treff(P2, [bpx, bpy]); pts.push([H[0], H[1]]); strahl(pts); treffer.push(H);
        if (H[2] < .985) { c.save(); c.setLineDash([4, 4]); c.strokeStyle = 'rgba(234,179,8,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(H[0], H[1]); c.lineTo(bpx, bpy); c.stroke(); c.restore(); } });
      if (geist) { c.save(); c.setLineDash([3, 4]); c.strokeStyle = dk ? 'rgba(147,197,253,.85)' : 'rgba(29,78,216,.7)'; c.lineWidth = 1.2; c.beginPath(); for (const p of linsePkt) { c.moveTo(p[0], p[1]); c.lineTo(bpx0, bpy0); } c.stroke(); c.restore(); /* Strahlen bei entspannter Linse */
        c.strokeStyle = c.fillStyle = dk ? '#93c5fd' : '#1d4ed8'; c.lineWidth = 2; c.beginPath(); c.moveTo(bpx0 - 4, bpy0 - 4); c.lineTo(bpx0 + 4, bpy0 + 4); c.moveTo(bpx0 + 4, bpy0 - 4); c.lineTo(bpx0 - 4, bpy0 + 4); c.stroke(); }
      const Hm = treff([lx, ey], [lx + (lx - gx), ey + (ey - yF)]); strahl([[gx, yF], [lx, ey], [Hm[0], Hm[1]]]);
      const Hf = treff([lx, ey], [lx + (lx - gx), ey - (yFu - ey)]); c.save(); c.setLineDash([6, 5]); c.strokeStyle = dk ? 'rgba(203,213,225,.7)' : 'rgba(71,85,105,.6)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(gx, yFu); c.lineTo(lx, ey); c.lineTo(Hf[0], Hf[1]); c.stroke(); c.restore();
      if (!scharf) { c.strokeStyle = dk ? '#fff' : '#0f172a'; c.lineWidth = 2; c.beginPath(); c.moveTo(bpx - 4, bpy - 4); c.lineTo(bpx + 4, bpy + 4); c.moveTo(bpx + 4, bpy - 4); c.lineTo(bpx - 4, bpy + 4); c.stroke(); }
      c.save(); c.filter = scharf ? 'none' : `blur(${Math.min(5, unsch * 4).toFixed(1)}px)`; c.strokeStyle = '#f8fafc'; c.lineWidth = 3; c.beginPath(); c.moveTo(Hf[0] - 1, Hf[1]); c.lineTo(Hm[0] - 1, Hm[1] - 3); c.stroke(); c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(Hm[0] - 1, Hm[1], 2.6, 0, 7); c.fill(); c.restore();
      if (scharf) { c.fillStyle = 'rgba(22,163,74,.45)'; c.beginPath(); c.arc(Hm[0], (treffer[0][1] + treffer[1][1]) / 2, 4, 0, 7); c.fill(); } /* Zerstreuungskreis (Unschärfekreis) auf der Netzhaut */
      else { const [p, q] = treffer, dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 5, ny = dx / l * 5; c.strokeStyle = dk ? '#f87171' : '#dc2626'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] - nx, p[1] - ny); c.lineTo(p[0] + nx, p[1] + ny); c.moveTo(q[0] - nx, q[1] - ny); c.lineTo(q[0] + nx, q[1] + ny); c.stroke(); c.lineCap = 'butt'; }
      // Augenlänge: Maßpfeil zum normalen Auge und Hinweis (rechts neben dem Auge)
      const poleX = (GG, y) => GG.ax + GG.rxS * Math.sqrt(Math.max(0, 1 - (y / 12) * (y / 12))), xR = Math.max(ret, G0.ret) + 3 * s, laengeMM = Lg * 1000 + 7, yH = ey - 14 * s + 4;
      if (fehl !== 'normal') { const ya = ey + 3.3 * s, xa = poleX(G, 3.3), xn = poleX(G0, 3.3), d = xn > xa ? 1 : -1; c.strokeStyle = dk ? '#fbbf24' : '#b45309'; c.fillStyle = c.strokeStyle; c.lineWidth = 1.6; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xn, ya); c.stroke();
        for (const [x, r] of [[xa, -d], [xn, d]]) { c.beginPath(); c.moveTo(x, ya); c.lineTo(x - r * 6, ya - 3.5); c.lineTo(x - r * 6, ya + 3.5); c.closePath(); c.fill(); } }
      c.textAlign = 'left'; c.fillStyle = fehl === 'normal' ? L.farbe('muted') : (dk ? '#fbbf24' : '#b45309'); c.font = '700 13px Segoe UI';
      c.fillText(fehl === 'normal' ? 'Augenlänge 24 mm' : fehl === 'kurz' ? 'Auge zu lang' : 'Auge zu kurz', xR, yH); c.font = '12px Segoe UI';
      if (fehl !== 'normal') { c.fillText(`${zk(laengeMM, 1)} mm statt 24 mm`, xR, yH + 15); c.fillStyle = L.farbe('muted'); c.fillText('- - - normales Auge', xR, yH + 30); }
      // Beschriftung: Reihen oben und unten (Reihenfolge wie die Zielpunkte → keine Kreuzungen), Spalte rechts
      labSeg = [];
      if (beschr) { const ob = [], un = [], re = [], li = [], lin = dk ? 'rgba(203,213,225,.8)' : 'rgba(51,65,85,.8)', schrift = dk ? '#e2e8f0' : '#0f172a';
        const yK = ey - 4.6 * s, iO = irisInfo[-1], iU = irisInfo[1], hK = Rl - .3 * s;
        ob.push(['Hornhaut', [xcAt(ey - 5 * s) + .25 * s, ey - 5 * s]], ['vordere Augenkammer', [(xcHi(yK) + iO.vorne(ey - yK)) / 2, yK]], ['Ziliarmuskel', cbPt(.9, Mcb(.9) * .5, -1)], ['Linsenbänder', faser[0]]);
        li.push(['Pupille', iU.rand], ['Iris', iU.mitte], ['hintere Augenkammer', [(iU.hinten(hK) + lensF(hK)) / 2, ey + hK]]); un.push(['Linse', [xE + 1.1 * s, ey + Math.min(Rl - 1.1 * s, Math.max(pr + .4 * s, 3 * s))]], ['Glaskörper', [ax, ey + 6.5 * s]], ['blinder Fleck', ellP(G, 1.35, TB)], ['Sehnerv', nP(.72, 0)]);
        re.push(['Augenmuskel', muskelMitte[-1], ey - 11.2 * s], ['Lederhaut', wP(G, 2.45, .5, -1), ey - 9.6 * s], ['Aderhaut', wP(G, 2.65, 1.09, -1), ey - 8 * s], ['Netzhaut', wP(G, 2.85, 1.3, -1), ey - 6.4 * s], ['gelber Fleck', [ret + .05 * s, ey - .5 * s], ey - (geist ? 4.4 : 3.2) * s]);
        const zw = []; if (!scharf) zw.push([b > Lg ? 'Bildpunkt hinter der Netzhaut' : 'Bildpunkt vor der Netzhaut', [bpx, bpy]], ['Zerstreuungskreis', treffer[1][1] > treffer[0][1] ? [treffer[1][0], treffer[1][1]] : [treffer[0][0], treffer[0][1]]]);
        if (geist) zw.push(['Bildpunkt ohne Akkommodation\n(Linse entspannt)', [bpx0, bpy0]]);
        zw.sort((p, q) => (p[1][1] + (xR - p[1][0]) * .5) - (q[1][1] + (xR - q[1][0]) * .5)); zw.forEach((e, i) => re.push([e[0], e[1], ey + ((geist ? -1.6 : 1.2) + 1.6 * i) * s]));
        { let yy = yH + (fehl === 'normal' ? 0 : 30) + 2, zl = 1; for (const r of re) { yy = Math.max(r[2], yy + 16 + 14 * (zl - 1)); r[2] = yy; zl = r[0].split('\n').length; } } /* rechte Spalte: Mindestabstand */
        const boxR = 14 + 210 * L.clamp((Hh - 14 - (ey + 84)) / 166, .55, 1) + 14;
        const punkt = p => { c.fillStyle = schrift; c.beginPath(); c.arc(p[0], p[1], 2.4, 0, 7); c.fill(); };
        const reihe = (liste, y, oben, xmin, xmax) => { let fs = 13, P; liste.sort((p, q) => p[1][0] - q[1][0]);
          for (; fs >= 12; fs--) { c.font = M.font(fs, 600); P = liste.map(([t, a]) => ({ t, a, w: c.measureText(t).width + 12, x: a[0] })); if (P.reduce((S, p) => S + p.w, 0) <= xmax - xmin) break; }
          const st = P.reduce((S, p) => S + p.w, 0) > xmax - xmin; /* zu eng: abwechselnd zwei Zeilen */
          for (let it = 0; it < 80; it++) { for (let i = 0; i < P.length - 1; i++) for (const j of st ? [i + 1, i + 2] : [i + 1]) { if (j >= P.length) continue; const d = P[j].x - P[i].x - (P[i].w + P[j].w) / (st && j === i + 1 ? 4 : 2); if (d < 0) { P[i].x += d / 2; P[j].x -= d / 2; } } for (const p of P) p.x = L.clamp(p.x, xmin + p.w / 2, xmax - p.w / 2); }
          c.textAlign = 'center'; P.forEach((p, i) => { const yy = y + (st && i % 2 ? (oben ? -14 : 14) : 0); c.strokeStyle = lin; c.lineWidth = 1; c.beginPath(); c.moveTo(p.a[0], p.a[1]); c.lineTo(p.x, yy); c.stroke(); punkt(p.a); labSeg.push([p.a, [p.x, yy], p.t]);
            c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = hinterG; c.strokeText(p.t, p.x, oben ? yy - 5 : yy + fs + 1); c.fillStyle = schrift; c.fillText(p.t, p.x, oben ? yy - 5 : yy + fs + 1); }); };
        reihe(ob, ey - 14 * s - 6, true, Math.max(10, xc - 10 * s), Math.min(W - 10, xR - 8)); reihe(un, ey + 14 * s + 6, false, Math.max(boxR, xc - 9 * s), W - 10);
        c.font = M.font(13, 600); c.textAlign = 'right'; const xL = xc - 1.2 * s; li.sort((p, q) => (p[1][1] + (p[1][0] - xL) * .8) - (q[1][1] + (q[1][0] - xL) * .8)); let yL = ey + 6.6 * s - 17; /* Spalte links unter der Hornhaut: Reihenfolge nach Richtung → keine Kreuzungen */
        for (const [t, a] of li) { yL = Math.max(yL + 17, a[1] + (a[0] - xL) * .8); c.strokeStyle = lin; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(xL, yL); c.stroke(); punkt(a); labSeg.push([a, [xL, yL], t]);
          c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = hinterG; c.strokeText(t, xL - 3, yL + 4); c.fillStyle = schrift; c.fillText(t, xL - 3, yL + 4); }
        c.textAlign = 'left'; for (const [t, a, y] of re) { c.strokeStyle = lin; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(xR - 3, y); c.stroke(); punkt(a); labSeg.push([a, [xR - 3, y], t]);
          t.split('\n').forEach((z, i) => { c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = hinterG; c.strokeText(z, xR, y + 4 + 14 * i); c.fillStyle = schrift; c.fillText(z, xR, y + 4 + 14 * i); }); } }
      c.fillStyle = L.farbe('muted'); c.font = 'italic 12px Segoe UI'; c.textAlign = 'right'; c.fillText('rechtes Auge im Schnitt, von oben gesehen – oben Schläfe, unten Nase', W - 14, Hh - 10);
      // Netzhautbild (umgekehrt, unscharf je nach Zerstreuungskreis) – Kasten passt sich der Fensterhöhe an
      const bs = L.clamp((Hh - 14 - (ey + 84)) / 166, .55, 1); c.save(); c.translate(14, Hh - 14 - 166 * bs); c.scale(bs, bs);
      M.karte(c, 0, 0, 210, 166, { streifen: false }); M.text(c, 'So sieht die Person', 12, 21, { stufe: 'schild' }); /* Labor-Look: Karte mit Bildfeld */
      c.save(); L.rr(c, 12, 30, 160, 110, 10); c.clip(); const ng2 = c.createRadialGradient(92, 85, 5, 92, 85, 110); ng2.addColorStop(0, '#c2410c'); ng2.addColorStop(1, '#7f1d1d'); c.fillStyle = ng2; c.fillRect(12, 30, 160, 110); c.filter = `blur(${Math.min(16, unsch * 45).toFixed(1)}px)`; c.translate(92, 85); const gr = L.clamp(1.2 / g, .25, 2.2);
      c.fillStyle = '#f8fafc'; c.fillRect(-7 * gr, -6 * gr, 14 * gr, 34 * gr); c.fillStyle = '#fbbf24'; c.beginPath(); c.ellipse(0, -16 * gr, 5 * gr, 10 * gr, 0, 0, 7); c.fill(); c.restore();
      c.fillStyle = scharf ? M.hd('#15803d', '#4ade80') : M.hd('#b91c1c', '#f87171'); c.font = M.font(13, 700); c.textAlign = 'left'; c.fillText(scharf ? '✔ scharf' : '✖ unscharf', 12, 157); c.fillStyle = M.farbe('muted'); c.font = M.font(12); c.fillText('Netzhaut: kopfstehend', 86, 157); c.restore();
      // Infozeilen
      c.textAlign = 'left'; zeilen.forEach(([t, art, f], i) => { c.font = f + ' Segoe UI'; c.fillStyle = art === 'ok' ? (dk ? '#4ade80' : '#15803d') : art === 'fehler' ? (dk ? '#f87171' : '#b91c1c') : art === 'tipp' ? (dk ? '#fbbf24' : '#92400e') : art === 'geist' ? (dk ? '#93c5fd' : '#1d4ed8') : L.farbe('text'); c.fillText(t, 20, 26 + 20 * i); });
    });
    gSl = v.slider({ label: 'Abstand der Kerze', min: .1, max: 6, step: .05, wert: g, format: q => q < 1 ? zk(q * 100, 0) + ' cm' : z(q, 1) + ' m', onInput: q => { g = q; nfW.setze(q === .25 ? 'nah' : q === 5 ? 'fern' : null); } });
    nfW = v.wahl([['nah', '📖 Nah (25 cm)'], ['fern', '🏔 Fern (5 m)']], 'fern', w => { g = w === 'nah' ? .25 : 5; gSl.setze(g); });
    fehlW = v.wahl([['normal', 'normalsichtig (24 mm)'], ['kurz', 'kurzsichtig (Auge zu lang)'], ['weit', 'weitsichtig (Auge zu kurz)']], fehl, w => { fehl = w; });
    brW = v.wahl([[0, 'ohne Brille'], [-4, 'Zerstreuungslinse −4 dpt'], [3.5, 'Sammellinse +3,5 dpt']], brille, w => { brille = w; });
    v.regler.append(v.titel('Gegenstandsweite'), nfW, gSl, v.titel('Auge'), fehlW, brW,
      v.slider({ label: 'Helligkeit (Pupille)', min: 0, max: 1, step: .05, wert: hell, format: q => q < .3 ? 'dunkel' : q > .7 ? 'hell' : 'mittel', onInput: q => { hell = q; } }),
      h('div', { class: 'reihe' }, v.knopf('🔄 Akkommodation an/aus', () => { akk = !akk; }), v.knopf('🏷 Beschriftung ein/aus', () => { beschr = !beschr; })),
      v.text('Modell: Augenlänge normal 24 mm, kurzsichtig 25,2 mm, weitsichtig 21,8 mm (gestrichelt: normales Auge). Brechkraft des Auges 58,8 bis 68,8 dpt (Nahpunkt 10 cm). Das Auge ist maßstäblich gezeichnet, Abstand der Kerze und Brille nicht; liegt der Bildpunkt neben der Netzhaut, ist sein Abstand vergrößert gezeichnet (kleine Abstände 3-fach). Blau gestrichelt: Strahlen bei entspannter Linse. Gestrichelt: Strahl vom Kerzenfuß – sein Bildpunkt liegt oben.'));
    v.schritte([{ text: 'Ziehe die Kerze nah an das Auge heran. Was passiert mit Linse, Ziliarmuskel und Linsenbändern?', pruef: () => g < .3 },
      { text: 'Schalte die <b>Akkommodation aus</b> und verändere den Abstand. Wann wird das Bild unscharf?', pruef: () => !akk },
      { text: 'Stelle <b>kurzsichtig</b> ein und schaue in die Ferne (6 m). Welche Brille hilft?', pruef: () => fehl === 'kurz' && brille < 0 && g > 3 },
      { text: 'Weitsichtig: Vergleiche die Brechkraft in der Ferne mit dem normalen Auge. Welche Brille hilft beim Lesen (25 cm)?', pruef: () => fehl === 'weit' && brille > 0 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Teil', 'Aufgabe'], [['Lederhaut', 'feste, weiße Hülle – schützt das Auge und hält die Form; hier setzen die Augenmuskeln an'], ['Hornhaut', 'durchsichtiger vorderer Teil der Lederhaut, bricht das Licht am stärksten'], ['vordere und hintere Augenkammer', 'mit Kammerwasser gefüllt – ernährt Hornhaut und Linse, hält den Augeninnendruck'], ['Iris mit Pupille', 'regelt den Lichteinfall (Adaptation): hell → Pupille eng, dunkel → weit'], ['Linse mit Ziliarmuskel und Linsenbändern (Zonulafasern)', 'stellt scharf (Akkommodation)'], ['Aderhaut', 'versorgt die Netzhaut mit Blut'], ['Netzhaut', 'Lichtsinneszellen (Stäbchen, Zapfen); reicht nach vorn bis zur Ora serrata'], ['gelber Fleck', 'Stelle des schärfsten Sehens (viele Zapfen), schläfenseitig vom blinden Fleck'], ['blinder Fleck', 'hier verlässt der Sehnerv das Auge (nasenseitig) – keine Sinneszellen'], ['Sehnerv', 'leitet die Erregung zum Gehirn; in ihm laufen Arterie und Vene zur Netzhaut'], ['Glaskörper', 'durchsichtige Gallerte, hält die Netzhaut an der Wand']]),
      v.merke('Akkommodation:', 'Nah: Der ringförmige Ziliarmuskel spannt sich an, der Ring wird enger, die Linsenbänder werden locker – die Linse rundet sich und bricht stärker. Fern: Der Muskel ist entspannt, der Ring weit, die gespannten Linsenbänder ziehen die Linse flach.'),
      v.merke('Fehlsichtigkeit:', 'Kurzsichtig: Das Auge ist zu lang, das Bild ferner Gegenstände entsteht vor der Netzhaut → Zerstreuungslinse. Weitsichtig: Das Auge ist zu kurz, das Bild läge hinter der Netzhaut. Schon für die Ferne muss das Auge akkommodieren; für die Nähe reicht die Akkommodation nicht mehr → Sammellinse.')]);
    v.intern = { zustand: () => ({ D, g, b: 1 / (D + brille - 1 / g) }), labels: () => labSeg,
      setze: o => { ({ g = g, fehl = fehl, brille = brille, akk = akk, hell = hell } = o); gSync(); fehlW.setze(fehl); brW.setze(brille); } };
  }
});
})();
