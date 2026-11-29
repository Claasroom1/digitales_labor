// Digitales Labor – Papierchromatografie (Chemie, Stofftrennung): Filzstiftfarben, Permanentmarker, Blattfarbstoffe.
// Eigene Umsetzung. Modell: Die Laufmittelfront steigt nach Lucas-Washburn (Steighöhe ∝ √t); jeder Farbstoff wandert mit seinem
// Rf-Wert (Laufstrecke Farbstoff : Laufstrecke Laufmittel), die Flecken werden mit der Laufstrecke breiter (Diffusion).
// Rf-Werte der Filzstiftfarben sind Modellwerte (je nach Stift und Papier verschieden); Blattfarbstoffe auf Papier mit
// Benzin/Aceton (9 : 1) als Richtwerte: Carotin ≈ 0,95, Xanthophylle ≈ 0,7, Chlorophyll a ≈ 0,6, Chlorophyll b ≈ 0,4.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const FARB = {
  gelb: ['Gelb', [234, 179, 8]], rot: ['Rot (Magenta)', [219, 39, 119]], blau: ['Blau (Cyan)', [37, 99, 235]],
  violett: ['Violett', [91, 33, 182]], ocker: ['Gelbbraun', [161, 98, 7]],
  carotin: ['Carotin', [249, 115, 22]], xantho: ['Xanthophylle', [234, 179, 8]], chlA: ['Chlorophyll a', [13, 120, 96]], chlB: ['Chlorophyll b', [122, 160, 30]] };
const LM = {
  wasser: { name: 'Wasser', farbe: 'rgba(186,230,253,.55)', zeit: 40, rf: { gelb: .86, rot: .62, blau: .38, violett: 0, ocker: 0 } },
  ethanol: { name: 'Brennspiritus (Ethanol)', farbe: 'rgba(224,236,244,.5)', zeit: 55, rf: { gelb: .52, rot: .71, blau: .8, violett: .78, ocker: .64 } },
  benzin: { name: 'Benzin + Aceton (9 : 1)', farbe: 'rgba(254,249,195,.5)', zeit: 30, rf: { carotin: .95, xantho: .72, chlA: .58, chlB: .42 } } };
const SCHWARZ = { gelb: .3, rot: .3, blau: .42 };
const PROBEN = {
  stifte: { name: 'Filzstifte: schwarz, braun, grün', bahnen: [['schwarz', SCHWARZ], ['braun', { gelb: .45, rot: .38, blau: .12 }], ['grün', { gelb: .45, blau: .5 }]] },
  marker: { name: 'Filzstift und Permanentmarker', bahnen: [['Filzstift', SCHWARZ], ['Permanent', { violett: .55, ocker: .4 }]] },
  blatt: { name: 'Blattfarbstoffe', strich: 1, bahnen: [['Blattextrakt', { carotin: .32, xantho: .3, chlA: .55, chlB: .32 }]] } };
// Papier in eigenen Maßen: 220 breit, 292 hoch (≈ 11 × 14,6 cm; 20 Einheiten = 1 cm)
const PW = 220, PH = 292, CM = 20, LS_OK = 244, LS_TIEF = 270, LY = 258, LMAX = 16;
const rgba = (f, a) => `rgba(${f[0]},${f[1]},${f[2]},${a.toFixed(3)})`;

L.versuch({ id: 'chromatografie', fach: 'chemie', bereich: 'Stofftrennung', icon: '🖊️', titel: 'Papierchromatografie: Filzstift und Blattgrün', jg: '5–10',
  kurz: 'Filzstiftfarben und Blattfarbstoffe auf Filterpapier trennen: Das Laufmittel steigt auf und nimmt die Farbstoffe unterschiedlich weit mit. Laufstrecken messen, Rf-Werte berechnen, Wasser und Brennspiritus vergleichen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let probe = 'stifte', lmArt = 'wasser', tief = false, t = 0, laeuft = false, raus = false, rest = [], getestet = new Set(), tiefGesehen = false, warnung = 0;
    const lm = () => LM[probe === 'blatt' ? 'benzin' : lmArt];
    const neu = () => { t = 0; laeuft = false; raus = false; rest = PROBEN[probe].bahnen.map(() => 1); warnung = 0; };
    neu();
    const ls = () => tief ? LS_TIEF : LS_OK;
    const frac = () => Math.min(1, Math.sqrt(t / lm().zeit));
    const front = () => LY - (LY - LMAX) * frac();                       /* Laufmittelfront (Papier-y) */
    const lmStrecke = () => Math.max(0, ls() - front());                  /* Laufstrecke des Laufmittels ab Startlinie */
    const farbstoffe = () => { const s = new Set(); PROBEN[probe].bahnen.forEach(([, m]) => Object.keys(m).forEach(k => s.add(k))); return [...s]; };
    const bahnX = i => { const n = PROBEN[probe].bahnen.length; return n === 1 ? PW / 2 : 40 + i * (PW - 80) / (n - 1); };

    // Papier in Papierkoordinaten zeichnen (Ursprung oben links)
    const papier = (k, opt = {}) => {
      const dk = L.dunkel(), lf = front(), wet = Math.min(lf, PH);
      k.save();
      const pg = k.createLinearGradient(0, 0, PW, 0); pg.addColorStop(0, '#f1f0ea'); pg.addColorStop(.5, '#fbfaf6'); pg.addColorStop(1, '#ecebe4'); k.fillStyle = pg; k.fillRect(0, 0, PW, PH);
      k.fillStyle = 'rgba(120,110,90,.05)'; for (let i = 0; i < 60; i++) { k.fillRect((i * 37) % PW, (i * 53) % PH, 1.2, 1.2); } /* Fasern */
      if (t > 0) { /* nasser Teil des Papiers, wellige Front */
        k.beginPath(); k.moveTo(0, PH); k.lineTo(0, wet); for (let x = 0; x <= PW; x += 10) k.lineTo(x, wet + Math.sin(x * .09 + 1.3) * 1.6 + Math.sin(x * .031) * 1.2); k.lineTo(PW, PH); k.closePath();
        k.fillStyle = probe === 'blatt' ? 'rgba(200,190,120,.16)' : 'rgba(140,160,185,.17)'; k.fill();
        k.beginPath(); for (let x = 0; x <= PW; x += 10) k.lineTo(x, wet + Math.sin(x * .09 + 1.3) * 1.6 + Math.sin(x * .031) * 1.2); k.strokeStyle = 'rgba(110,130,155,.45)'; k.lineWidth = 1.2; k.stroke(); }
      // Startlinie mit Bleistift
      k.strokeStyle = 'rgba(70,70,75,.75)'; k.lineWidth = 1; k.beginPath(); k.moveTo(8, ls()); k.lineTo(PW - 8, ls()); k.stroke();
      if (raus) { k.setLineDash([5, 3]); k.strokeStyle = 'rgba(70,70,75,.8)'; k.beginPath(); k.moveTo(8, lf); k.lineTo(PW - 8, lf); k.stroke(); k.setLineDash([]); } /* Front mit Bleistift markiert */
      // Farbstoffe: subtraktiv übereinander (wie Tinte auf Papier)
      k.globalCompositeOperation = 'multiply';
      const strecke = lmStrecke(), strich = PROBEN[probe].strich;
      PROBEN[probe].bahnen.forEach(([, mix], i) => {
        const x = bahnX(i), r = rest[i];
        for (const [f, menge] of Object.entries(mix)) {
          const rf = lm().rf[f] || 0, d = tief ? 0 : rf * strecke, y = ls() - d, col = FARB[f][1];
          const sy = 3.6 + .075 * d, sx = (strich ? 48 : 8.5) + .025 * d, a = Math.min(.92, menge * r * 2.3 / Math.sqrt((sy / 3.6) * (sx / (strich ? 48 : 8.5))));
          if (d > 6) { const sg = k.createLinearGradient(0, ls(), 0, y); sg.addColorStop(0, rgba(col, 0)); sg.addColorStop(1, rgba(col, a * .16)); k.fillStyle = sg; k.fillRect(x - sx * .8, y, sx * 1.6, d); } /* Schweif */
          k.save(); k.translate(x, y); k.scale(sx, sy); const g = k.createRadialGradient(0, 0, 0, 0, 0, 1.25); g.addColorStop(0, rgba(col, a)); g.addColorStop(.55, rgba(col, a * .75)); g.addColorStop(1, rgba(col, 0)); k.fillStyle = g; k.fillRect(-1.3, -1.3, 2.6, 2.6); k.restore();
        }
      });
      k.globalCompositeOperation = 'source-over';
      k.strokeStyle = dk ? 'rgba(255,255,255,.25)' : 'rgba(90,90,80,.35)'; k.lineWidth = 1; k.strokeRect(.5, .5, PW - 1, PH - 1);
      k.restore();
    };

    v.loop(dt => {
      const W = C.w, Hh = C.h, dk = L.dunkel(); c.clearRect(0, 0, W, Hh);
      const ty = M.labor(c, W, Hh, .9, { raum: true });
      if (laeuft && !raus) { t += dt; if (frac() >= 1) { laeuft = false; L.toast('Die Front ist fast oben – Papier herausnehmen und Front markieren.', 3500); } }
      if (laeuft && tief) { rest = rest.map((r, i) => Object.keys(PROBEN[probe].bahnen[i][1]).some(f => (lm().rf[f] || 0) > 0) ? Math.max(0, r - dt * .12) : r); tiefGesehen = true; } /* nur lösliche Farbstoffe gehen ins Laufmittel; Permanentmarker bleibt in Wasser */
      if (tief && t > 0 && rest.some(r => r < .7)) warnung = 1;
      const u = Math.min(W / 1250, Hh / 770), TY = ty / u;
      c.save(); c.scale(u, u);
      // ---------- Aufbau: Becherglas mit Laufmittel, Filterpapier hängt an einem Glasstab ----------
      const bx = 300, bb = 280, bh = 330, oben = TY - bh, py0 = oben + 24, fy = py0 + LY;
      const lmFarbe = () => { if (!tief || t === 0) return lm().farbe; const ver = 1 - rest.reduce((s, r) => s + r, 0) / rest.length; return probe === 'blatt' ? `rgba(${Math.round(254 - 140 * ver)},${Math.round(249 - 60 * ver)},${Math.round(195 - 120 * ver)},.6)` : `rgba(${Math.round(186 - 120 * ver)},${Math.round(230 - 150 * ver)},${Math.round(253 - 110 * ver)},.6)`; };
      M.becherglas(c, bx, TY, bb, bh, fy, lmFarbe(), { welle: .3, innen: () => {
        c.save(); c.translate(bx - PW / 2, py0); papier(c); c.restore();
        c.fillStyle = lmFarbe(); c.globalAlpha = .55; c.fillRect(bx - PW / 2 - 2, fy, PW + 4, TY - fy); c.globalAlpha = 1; /* Papier taucht ins Laufmittel */
      } });
      // Glasstab quer über dem Becherglas, Papier mit zwei Klammern befestigt
      const sg = c.createLinearGradient(0, oben - 12, 0, oben - 2); sg.addColorStop(0, 'rgba(255,255,255,.9)'); sg.addColorStop(.5, dk ? 'rgba(170,200,225,.5)' : 'rgba(190,215,235,.85)'); sg.addColorStop(1, 'rgba(90,120,150,.6)');
      c.fillStyle = sg; L.rr(c, bx - 175, oben - 12, 350, 10, 5); c.fill(); c.strokeStyle = 'rgba(80,110,140,.5)'; c.lineWidth = 1; c.stroke();
      for (const dx of [-70, 70]) { const kx = bx + dx; c.fillStyle = M.metall(c, kx - 9, 0, 18, 0); L.rr(c, kx - 9, oben - 16, 18, 46, 3); c.fill(); c.strokeStyle = 'rgba(40,50,60,.6)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(kx - 6, oben - 13, 3, 40); }
      c.strokeStyle = 'rgba(150,150,140,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - PW / 2, py0); c.lineTo(bx - PW / 2, oben + 6); c.moveTo(bx + PW / 2, py0); c.lineTo(bx + PW / 2, oben + 6); c.stroke();
      /* Abdeckung: Glasplatte liegt auf Glasstab und Klammern, damit sich die Kammer mit Laufmitteldampf sättigt (gleichmäßige Front) */
      { const gy = oben - 24, gw = 370, gd = 7; c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(bx - gw / 2 + 6, gy + gd, gw - 12, 3);
        const pg = c.createLinearGradient(0, gy - 5, 0, gy + gd); pg.addColorStop(0, dk ? 'rgba(200,225,240,.28)' : 'rgba(215,235,245,.55)'); pg.addColorStop(.45, dk ? 'rgba(150,190,215,.22)' : 'rgba(180,215,232,.45)'); pg.addColorStop(1, dk ? 'rgba(120,170,200,.5)' : 'rgba(120,170,195,.7)'); c.fillStyle = pg;
        c.beginPath(); c.moveTo(bx - gw / 2 + 10, gy - 5); c.lineTo(bx + gw / 2 - 4, gy - 5); c.lineTo(bx + gw / 2, gy); c.lineTo(bx + gw / 2, gy + gd); c.lineTo(bx - gw / 2, gy + gd); c.lineTo(bx - gw / 2, gy); c.closePath(); c.fill();
        c.strokeStyle = dk ? 'rgba(190,220,240,.7)' : 'rgba(70,110,140,.6)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(bx - gw / 2 + 2, gy + 1); c.lineTo(bx + gw / 2 - 2, gy + 1); c.stroke();
        c.fillStyle = dk ? 'rgba(120,190,170,.55)' : 'rgba(60,140,120,.5)'; c.fillRect(bx - gw / 2 + 1, gy + 1.5, gw - 2, gd - 2.5); /* grünliche Glaskante der Scheibe */ }
      // Beschriftung am Aufbau
      const zeig = (txt, x, y, zx, zy) => M.beschriftung(c, txt, zx, zy, x, y - 5, { leicht: true, al: 'left' });
      zeig('Glasstab mit Klammern', bx + 182, oben - 2, bx + 150, oben - 8);
      zeig('Glasplatte (Deckel)', bx + 196, oben - 34, bx + 172, oben - 24);
      zeig('Filterpapier', bx + 182, py0 + 60, bx + PW / 2 - 4, py0 + 60);
      zeig('Startlinie (Bleistift)', bx + 182, py0 + ls() - 18, bx + PW / 2 - 4, py0 + ls());
      zeig('Laufmittel: ' + lm().name, bx + 182, TY - 6, bx + bb / 2 - 10, TY - 20);
      if (probe === 'blatt') M.text(c, '⚠ leicht entzündlich – nur im Abzug!', bx - bb / 2, oben - 40, { stufe: 'status', farbe: M.hd('#b45309', '#fbbf24'), halo: true });
      if (warnung) { M.karte(c, bx - 230, oben - 96, 460, 58, { rand: 'warn', streifen: false }); c.fillStyle = M.farbe('warn'); c.font = M.font(15, 700); c.textAlign = 'center';
        c.fillText('Die Startlinie liegt im Laufmittel:', bx, oben - 72); c.font = M.font(14); c.fillStyle = M.farbe('text'); c.fillText('die Farbstoffe lösen sich im Laufmittel auf und wandern nicht.', bx, oben - 53); c.textAlign = 'left'; }
      // ---------- Rechts: Chromatogramm vergrößert, mit Lineal und Rf-Werten ----------
      const px = 690, pyy = 70, k = Math.min(1.4, (TY - 130) / PH);
      M.karte(c, px - 62, pyy - 54, 612, PH * k + 54 + 64, { titel: raus ? 'Chromatogramm – ausmessen' : 'Chromatogramm (vergrößert)', streifen: false });
      c.save(); c.translate(px, pyy); c.scale(k, k); papier(c); c.restore();
      const Y = y => pyy + y * k, X = x => px + x * k;
      // Bahnnamen
      c.font = '13px Segoe UI'; c.textAlign = 'center'; c.fillStyle = L.farbe('muted'); PROBEN[probe].bahnen.forEach(([n], i) => c.fillText(n, X(bahnX(i)), Y(PH) + 18)); c.textAlign = 'left';
      // Lineal links (cm ab Startlinie)
      const lx = px - 34; c.fillStyle = dk ? '#e2e8f0' : '#fef9c3'; c.fillRect(lx, Y(LMAX - 6), 24, Y(ls()) - Y(LMAX - 6) + 6); c.strokeStyle = 'rgba(100,90,40,.6)'; c.strokeRect(lx, Y(LMAX - 6), 24, Y(ls()) - Y(LMAX - 6) + 6);
      c.fillStyle = '#334155'; c.font = '10px Segoe UI'; c.textAlign = 'right';
      for (let mm = 0; ls() - mm * CM / 10 >= LMAX - 6; mm++) { const yy = Y(ls() - mm * CM / 10), l = mm % 10 ? (mm % 5 ? 5 : 8) : 12; c.strokeStyle = '#334155'; c.lineWidth = .7; c.beginPath(); c.moveTo(lx + 24, yy); c.lineTo(lx + 24 - l, yy); c.stroke(); if (!(mm % 10)) c.fillText(String(mm / 10), lx + 10, yy + 3.5); }
      c.textAlign = 'left';
      // Messwerte rechts neben dem Papier
      const sx = X(PW) + 14, strecke = lmStrecke();
      const marke = (y, txt, farbe, fett) => { c.strokeStyle = farbe; c.setLineDash([4, 3]); c.lineWidth = 1; c.beginPath(); c.moveTo(X(PW) + 2, Y(y)); c.lineTo(sx + 4, Y(y)); c.stroke(); c.setLineDash([]); c.fillStyle = farbe; c.font = (fett ? '700 ' : '') + '13px Segoe UI'; c.fillText(txt, sx + 8, Y(y) + 4); };
      marke(ls(), 'Startlinie', L.farbe('muted'));
      if (t > 0) marke(front(), (raus ? 'Front: ' : 'Laufmittel: ') + z(strecke / CM, 1) + ' cm', M.hd('#2563eb', '#60a5fa'), raus);
      if (raus && !tief && strecke > 10) {
        const liste = farbstoffe().map(f => [f, lm().rf[f] || 0]).sort((a, b) => b[1] - a[1]); let letzteY = Y(front());
        for (const [f, rf] of liste) { let y = ls() - rf * strecke; if (Math.abs(Y(y) - letzteY) < 16) y = (letzteY + 16 - pyy) / k; letzteY = Y(y);
          const col = FARB[f][1]; marke(y, `${FARB[f][0].replace(/ \(.*/, '')} ${z(rf * strecke / CM, 1)} cm · Rf ${z(rf, 2)}`, rgba(col.map(q => Math.round(q * .8)), 1), true); }
        c.fillStyle = L.farbe('text'); c.font = '14px Segoe UI'; c.fillText('Rf = Laufstrecke Farbstoff : Laufstrecke Laufmittel', px - 48, Y(PH) + 44);
      } else if (!raus) { c.fillStyle = L.farbe('muted'); c.font = '14px Segoe UI'; c.fillText(t === 0 ? 'Start: Papier ins Laufmittel hängen' : 'Das Laufmittel steigt im Papier nach oben …', px - 48, Y(PH) + 44); }
      c.restore();
    });

    // ---------- Regler ----------
    const reg = h('div', {});
    const zeigeReg = () => { reg.innerHTML = '';
      reg.append(probe === 'blatt' ? v.text('Laufmittel: Benzin + Aceton (9 : 1). Das grüne Blattextrakt (Blätter mit Sand und Aceton zerrieben) wird als Strich auf die Startlinie gesetzt.')
        : v.wahl([['wasser', '💧 Wasser'], ['ethanol', '🧴 Brennspiritus (Ethanol)']], lmArt, w => { lmArt = w; neu(); }),
        v.wahl([['ok', '✏️ Startlinie über dem Laufmittel'], ['tief', '⚠ Startlinie zu tief']], tief ? 'tief' : 'ok', w => { tief = w === 'tief'; neu(); }),
        h('div', { class: 'reihe' }, v.knopf('▶ / ⏸ Laufen lassen', () => { if (raus) neu(); laeuft = !laeuft && frac() < 1; }), v.knopf('📄 Herausnehmen', () => { if (t > 0) { raus = true; laeuft = false; getestet.add(probe + ':' + (probe === 'blatt' ? 'benzin' : lmArt)); } }), v.knopf('↺ Neu', neu))); };
    v.regler.append(v.titel('Probe'), v.wahl(Object.entries(PROBEN).map(([k, p]) => [k, (k === 'blatt' ? '🌿 ' : '🖊 ') + p.name]), probe, w => { probe = w; neu(); zeigeReg(); }), v.titel('Versuch'), reg,
      v.text('Die Farbstoffe werden unterschiedlich stark vom Papier festgehalten und lösen sich unterschiedlich gut im Laufmittel – deshalb wandern sie verschieden weit. Das Becherglas wird abgedeckt: Der Laufmitteldampf sättigt die Kammer, sonst verdunstet Laufmittel aus dem Papier und die Front läuft ungleichmäßig. Rf-Werte der Filzstifte sind Modellwerte.'));
    zeigeReg();
    v.schritte([
      { text: 'Lass das Wasser mit den <b>Filzstiften</b> aufsteigen. Aus welchen Farben besteht <b>Schwarz</b>?', pruef: () => probe === 'stifte' && !tief && frac() > .6 },
      { text: 'Nimm das Papier heraus und lies die Laufstrecken ab. Berechne den <b>Rf-Wert</b> von Gelb.', pruef: () => getestet.has('stifte:wasser') },
      { text: 'Vergleiche <b>Filzstift und Permanentmarker</b> – einmal mit Wasser, einmal mit Brennspiritus.', pruef: () => getestet.has('marker:wasser') && getestet.has('marker:ethanol') },
      { text: 'Trenne die <b>Blattfarbstoffe</b>. Welche Farbstoffe stecken im grünen Blatt?', pruef: () => getestet.has('blatt:benzin') },
      { text: 'Was passiert, wenn die <b>Startlinie zu tief</b> liegt?', pruef: () => tiefGesehen }]);
    v.live = true;
    v.auswertung(() => { const s = lmStrecke();
      return [v.tabelle(['Farbstoff', 'Laufstrecke', 'Rf-Wert'], farbstoffe().map(f => { const rf = lm().rf[f] || 0; return [FARB[f][0], t > 0 && !tief ? z(rf * s / CM, 1) + ' cm' : '–', z(rf, 2)]; }).concat([['Laufmittel (' + lm().name + ')', t > 0 ? z(s / CM, 1) + ' cm' : '–', '1']])),
        v.merke('Chromatografie:', 'Ein Laufmittel steigt im Papier auf und nimmt gelöste Farbstoffe mit. Jeder Farbstoff wandert unterschiedlich weit – so wird ein Farbgemisch getrennt. Der Rf-Wert (Laufstrecke Farbstoff : Laufstrecke Laufmittel) ist für einen Stoff bei gleichem Papier und Laufmittel immer gleich.'),
        v.merke('Gut zu wissen:', 'Permanentmarker lösen sich nicht in Wasser, wohl aber in Brennspiritus. Im grünen Blatt stecken neben den grünen Chlorophyllen auch gelbe und orange Farbstoffe (Xanthophylle, Carotin) – im Herbst werden sie sichtbar.'),
        v.merke('Sicherheit:', 'Startlinie mit Bleistift ziehen (Kugelschreiber-Tinte würde mitlaufen). Benzin und Aceton sind leicht entzündlich: keine offene Flamme, im Abzug arbeiten, Gefäß abdecken.')]; });
    v.intern = { zustand: () => ({ probe, lm: probe === 'blatt' ? 'benzin' : lmArt, tief, frac: frac(), strecke: lmStrecke() / CM, raus, rest: rest.slice() }),
      setze: o => { if (o.probe) { probe = o.probe; neu(); zeigeReg(); } if (o.lm) { lmArt = o.lm; neu(); } if (o.tief != null) { tief = !!o.tief; neu(); } if (o.t != null) t = o.t; if (o.raus != null) raus = !!o.raus; } };
  }
});
})();
