// Digitales Labor – Physik 7: Federn (Hooke, Federpendel), Druck in Flüssigkeiten, elektrische Ladung (eigene Umsetzungen nach PhET-Themen)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal, g0 = 9.81;

// =====================================================================
// Federn: F = D · s (Hookesches Gesetz); Federpendel T = 2π·√(m/D), gedämpft
// =====================================================================
const GEWICHTE = [50, 100, 200, 250, 500];
L.versuch({ id: 'feder', fach: 'physik', bereich: 'Mechanik', icon: '🌀', titel: 'Federn: Hookesches Gesetz und Federpendel', jg: '7–10',
  kurz: 'Schlitzgewichte an Schraubenfedern hängen, Verlängerung am Lineal ablesen, F-s-Diagramm zeichnen lassen; Federkonstante bestimmen, Federpendel schwingen lassen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let D = 20, last = 0, x = 0, vx = 0, daempf = .4, zeit = 0, mess = [], schwingt = false, zieh = null, periodeStart = null, perioden = [], letztVZ = 1, mitSchwing = 0, ausschlag = 0, tP = 0;
    const TELLER = .02; // leerer Gewichtsteller 20 g; das Lineal zeigt mit leerem Teller 0 cm
    const FED = [[10, 'weich (10 N/m)'], [20, 'mittel (20 N/m)'], [40, 'hart (40 N/m)'], [null, 'unbekannte Feder']];
    let fedWahl = 20, geheimD = 15 + Math.round(Math.random() * 20);
    const Dakt = () => fedWahl == null ? geheimD : fedWahl;
    const geo = () => { const W = C.w, Hh = C.h, pxm = Math.min(Hh * .55 / .5, 900); return { W, Hh, pxm, ax: W * .32, ay: Hh * .1 }; }; // Pixel je Meter
    v.zeiger(C.cv, { down: p => { const G = geo(), my = G.ay + (.12 + x) * G.pxm; if (Math.abs(p.x - G.ax) < 50 && Math.abs(p.y - my) < 50) zieh = { y0: p.y, x0: x }; else GEWICHTE.forEach((gr, i) => { const bx = G.W * .62 + (i % 3) * 80, by = G.Hh * .25 + Math.floor(i / 3) * 110; if (Math.abs(p.x - bx) < 34 && Math.abs(p.y - by) < 40) { last += gr; schwingt = true; mitSchwing = 0; } }); },
      move: p => { if (zieh) { const G = geo(); x = L.clamp(zieh.x0 + (p.y - zieh.y0) / G.pxm, -.2, .6); vx = 0; } }, up: () => { if (zieh) { zieh = null; schwingt = true; periodeStart = null; perioden = []; } } });
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh, pxm, ax, ay } = G, m = last / 1000 + .02, Dk = Dakt(), s0 = m * g0 / Dk, sT = TELLER * g0 / Dk; c.clearRect(0, 0, W, Hh); M.labor(c, W, Hh, .95, { raum: true });
      if (!zieh) for (let k = 0; k < 20; k++) { const h2 = L.clamp(dt, 0, .05) / 20, a = (-Dk * (x - s0) - daempf * vx) / m; vx += a * h2; x += vx * h2; tP += h2;
        // Schwingungsdauer: Durchgang durch die Ruhelage nach unten – nur, wenn wirklich geschwungen wird (Ausschlag > 3 mm)
        const ab = x - s0; ausschlag = Math.max(ausschlag, Math.abs(ab)); const vz = ab > 0 ? 1 : -1; if (vz > 0 && letztVZ < 0 && ausschlag > .003) { if (periodeStart != null) perioden.push(tP - periodeStart); periodeStart = tP; ausschlag = 0; } letztVZ = vz; }
      // Stativ mit Querstange, Lineal an eigener Klemme (Nullpunkt: Zeiger bei leerem Teller)
      const PG = L.pg, ty = Hh * .95;
      PG.stativ(c, ax - 139, ty, ty - ay + 34, { arm: { y: ay - 9, bis: ax + 112 } });
      c.strokeStyle = '#8b97a3'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay - 5); c.lineTo(ax, ay - 1); c.arc(ax, ay + 3, 4, -Math.PI / 2, Math.PI * .9); c.stroke(); c.lineCap = 'butt';
      const lx = ax + 70, yR = ay + (.12 + sT) * pxm, rOben = yR - .04 * pxm, rUnten = Math.min(Hh * .93, yR + .56 * pxm);
      PG.stab(c, lx + 17, ay - 6, 6, rOben - ay + 16, PG.STAHL); c.fillStyle = '#20262e'; L.rr(c, lx + 8, rOben + 2, 24, 12, 2); c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(lx + 3, rOben + 3, 40, rUnten - rOben); c.fillStyle = PG.verlauf(c, lx, 0, lx + 40, 0, ['#e9d087', '#fbf0c4', '#f6e6ab', '#dcc276']); c.fillRect(lx, rOben, 40, rUnten - rOben); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(lx + 1, rOben, 1.5, rUnten - rOben); c.strokeStyle = 'rgba(120,80,20,.7)'; c.lineWidth = 1; c.strokeRect(lx + .5, rOben + .5, 39, rUnten - rOben - 1);
      c.fillStyle = '#20262e'; L.rr(c, lx + 8, rOben + 2, 24, 10, 2); c.fill(); PG.kugel(c, lx + 20, rOben + 7, 2.6, '#e2e8f0', '#59626e');
      c.fillStyle = '#1c1917'; c.font = '600 11px Segoe UI'; c.textAlign = 'left';
      for (let mm = -40; mm <= 560; mm += (pxm > 520 ? 1 : 5)) { const y = yR + mm / 1000 * pxm; if (y > rUnten - 2) break; if (y < rOben + 14) continue; const cm = mm / 10; c.fillRect(lx, Math.round(y) - .5, mm % 100 === 0 ? 15 : mm % 50 === 0 ? 11 : mm % 10 === 0 ? 7 : 4, mm % 10 === 0 ? 1.1 : .7); if (mm % 50 === 0 && mm >= 0) { c.fillStyle = mm % 100 ? '#1c1917' : '#b91c1c'; c.fillText(cm + (mm % 100 ? '' : ' cm'), lx + 17, y + 4); c.fillStyle = '#1c1917'; } }
      // Schraubenfeder: hintere Halbwindungen dunkel, vordere hell – die Windungen ziehen sich beim Dehnen auseinander
      const l0 = .12, ende = ay + (l0 + x) * pxm, rF = 14;
      PG.feder(c, ax, ay + 6, ax, ende, 18, rF, { dick: 2.6 });
      // Gewichtsteller (Stab mit Bodenplatte) und aufgelegte Schlitzgewichte aus Messing
      const schlitz = (mx, yo, b, hh, schrift) => { c.fillStyle = PG.verlauf(c, mx - b / 2, 0, mx + b / 2, 0, PG.MESSING); L.rr(c, mx - b / 2, yo, b, hh, Math.min(2.5, hh * .3)); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(mx - b / 2 + 1, yo + .5, b - 2, Math.max(1, hh * .12)); c.fillStyle = 'rgba(60,35,0,.3)'; c.fillRect(mx - b / 2 + 1, yo + hh - Math.max(1, hh * .14), b - 2, Math.max(1, hh * .14));
        c.fillStyle = 'rgba(40,25,0,.75)'; c.fillRect(mx - 2.2, yo, 4.4, hh); /* Schlitz */ if (schrift && hh >= 11) { c.fillStyle = 'rgba(60,40,5,.85)'; c.font = '700 9px Segoe UI'; c.textAlign = 'center'; c.fillText(schrift, mx + b * .27, yo + hh / 2 + 3); } };
      PG.stab(c, ax - 2, ende, 4, 34, PG.STAHL); let y = ende + 34; c.fillStyle = PG.verlauf(c, ax - 27, 0, ax + 27, 0, PG.EISEN); L.rr(c, ax - 27, y, 54, 6, 2); c.fill();
      let rest = last; [500, 200, 100, 50].forEach(gw => { while (rest >= gw) { rest -= gw; const hh = gw / 50 * 3 + 4; schlitz(ax, y - hh, 60, hh, gw + ' g'); y -= hh; } });
      PG.stab(c, ax - 2, ende, 4, Math.max(0, y - ende), PG.STAHL); /* der Stab läuft durch die Schlitze */
      c.fillStyle = PG.verlauf(c, 0, ende - 2, 0, ende + 2, PG.STAHL); c.fillRect(ax + 2, ende - 1.2, lx - ax - 10, 2.4); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(lx + 1, ende); c.lineTo(lx - 11, ende - 5); c.lineTo(lx - 11, ende + 5); c.fill(); // Zeiger am Lineal
      // Gewichte zum Anhängen
      c.fillStyle = L.farbe('text'); c.font = '600 14px Segoe UI'; c.textAlign = 'left'; c.fillText('Schlitzgewichte antippen = anhängen:', W * .58, Hh * .17);
      GEWICHTE.forEach((gr, i) => { const bx = W * .62 + (i % 3) * 80, by = Hh * .25 + Math.floor(i / 3) * 110, hh = gr / 50 * 3 + 6; M.schatten(c, bx, by + hh / 2 + 2, 74, 4, .3); schlitz(bx, by - hh / 2, 60, hh, '');
        c.fillStyle = PG.verlauf(c, bx - 30, 0, bx + 30, 0, ['#c9a23c', '#fbeeb9', '#d9b24a']); c.beginPath(); c.ellipse(bx, by - hh / 2, 30, 5, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,60,10,.5)'; c.lineWidth = .8; c.stroke(); c.fillStyle = 'rgba(40,25,0,.8)'; c.beginPath(); c.moveTo(bx - 2.2, by - hh / 2); c.lineTo(bx + 2.2, by - hh / 2); c.lineTo(bx + 2.2, by - hh / 2 + 5); c.lineTo(bx - 2.2, by - hh / 2 + 5); c.fill();
        c.fillStyle = L.farbe('text'); c.font = '600 12px Segoe UI'; c.textAlign = 'center'; c.fillText(gr + ' g', bx, by + hh / 2 + 18); });
      c.textAlign = 'left'; c.fillStyle = 'rgba(15,23,42,.85)'; L.rr(c, W - 380, Hh - 140, 366, 126, 12); c.fill(); c.fillStyle = '#fff'; c.font = '15px Segoe UI';
      c.fillText(`Angehängt: ${last} g → Gewichtskraft F = ${z(last / 1000 * g0, 2)} N`, W - 364, Hh - 112); c.fillText(`Verlängerung s = ${z(Math.max(0, x - sT) * 100, 1)} cm`, W - 364, Hh - 88); c.fillText(`Ruhelage bei s = ${z((s0 - sT) * 100, 1)} cm`, W - 364, Hh - 64);
      if (perioden.length) c.fillText(`Schwingungsdauer T ≈ ${z(perioden.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, perioden.length), 2)} s (Theorie ${z(2 * Math.PI * Math.sqrt(m / Dk), 2)} s)`, W - 364, Hh - 40);
    });
    v.regler.append(v.titel('Feder'), v.wahl(FED.map(([d, t]) => [d, t]), fedWahl, w => { fedWahl = w; }),
      h('div', { class: 'reihe' }, v.knopf('📏 Messwert notieren', () => { mess.push([last, z(last / 1000 * g0, 2), z(Math.max(0, x - TELLER * g0 / Dakt()) * 100, 1)]); L.toast('Notiert: ' + last + ' g'); v.aktualisiere(); }, 'prim'), v.knopf('🗑 Gewichte ab', () => { last = 0; })),
      v.slider({ label: 'Dämpfung (Luftreibung)', min: 0, max: 2, step: .1, wert: daempf, format: q => z(q, 1), onInput: q => { daempf = q; } }),
      v.text('Warte, bis der Teller ruhig hängt, dann ablesen und notieren. Zum Federpendel den Teller nach unten ziehen und loslassen. Der leere Teller wiegt 20 g – das Lineal ist so eingestellt, dass der Zeiger dann auf 0 cm steht.'));
    v.schritte([{ text: 'Hänge nacheinander 50 g, 100 g, 150 g … an die mittlere Feder und notiere jeweils die Verlängerung.', pruef: () => mess.length >= 4 }, { text: 'Was fällt dir auf? Doppelte Kraft – … Verlängerung. Schau dir das Diagramm in der Auswertung an.' },
      { text: 'Bestimme die Federkonstante D der <b>unbekannten Feder</b>.', pruef: () => fedWahl == null && mess.length >= 6 }, { text: 'Ziehe den Teller nach unten und lass los: Wovon hängt die Schwingungsdauer ab?', pruef: () => perioden.length >= 3 }]);
    v.live = true;
    v.auswertung(() => { const pts = mess.map(m => [m[0] / 1000 * g0, parseFloat(String(m[2]).replace(',', '.'))]);
      return [v.tabelle(['Masse', 'Kraft F', 'Verlängerung s'], mess.map(m => [m[0] + ' g', m[1] + ' N', m[2] + ' cm'])),
        pts.length >= 2 ? v.diagramm({ xLabel: 'Kraft F in N', yLabel: 'Verlängerung s in cm', xmin: 0, ymin: 0, reihen: [{ name: 'Messwerte', farbe: '#2563eb', punkte: pts }] }) : '',
        v.merke('Hookesches Gesetz:', 'Die Verlängerung einer Feder ist proportional zur Kraft: F = D · s. Die Federkonstante D gibt an, wie hart die Feder ist (in N/m).'), fedWahl == null ? v.text(`Auflösung: Die unbekannte Feder hat D = ${geheimD} N/m.`) : ''].filter(Boolean); });
    v.intern = { setze: o => { if (o.D !== undefined) fedWahl = o.D; if (o.last !== undefined) last = o.last; }, x: () => x, ruhe: () => (last / 1000 + .02) * g0 / Dakt(), verl: () => x - TELLER * g0 / Dakt(), T: () => perioden.slice() };
  }
});

// =====================================================================
// Druck in Flüssigkeiten: Schweredruck p = ρ · g · h (+ Luftdruck), Taucher mit Manometer, Wasser / Salzwasser / Öl
// =====================================================================
const FLUESS = [['wasser', 'Süßwasser', 1000, 'rgba(56,189,248,'], ['salz', 'Meerwasser', 1025, 'rgba(14,116,144,'], ['oel', 'Speiseöl', 920, 'rgba(234,179,8,'], ['honig', 'Honig', 1400, 'rgba(217,119,6,']];
L.versuch({ id: 'druck', fach: 'physik', bereich: 'Mechanik', icon: '🤿', titel: 'Druck in Flüssigkeiten', jg: '7–9',
  kurz: 'Ein Messgerät (Drucksonde) in die Tiefe ziehen: Der Druck wächst mit der Tiefe und der Dichte der Flüssigkeit, nicht mit der Form des Gefäßes. Luftdruck an/aus.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let fl = 'wasser', luft = true, sx = .5, sy = .3, zieh = false, zeit = 0, form = 'becken', blasen = [], tiefen = new Set();
    const F = () => FLUESS.find(f => f[0] === fl);
    const geo = () => { const W = C.w, Hh = C.h, top = Hh * .18, tief = Hh * .72; return { W, Hh, top, tief, mpp: 10 / tief }; }; // 10 m Wassertiefe
    const druck = (tm) => (luft ? 1013 : 0) + F()[2] * g0 * tm / 100;  // in hPa
    v.zeiger(C.cv, { down: () => { zieh = true; }, move: p => { if (!zieh) return; const G = geo(); sx = L.clamp(p.x / G.W, .1, .9); sy = L.clamp((p.y - G.top) / G.tief, -.1, 1); }, up: () => { zieh = false; } });
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh, top, tief } = G, dk = L.dunkel(), ink = L.farbe('text'); c.clearRect(0, 0, W, Hh);
      L.mal.schemaFlaeche(c, W, Hh, { ton: 'phy' }); // Labor-Look T3: Schemafläche als Umgebung des Beckens (Schnittbild)
      // Gefäß: Becken, schmaler Turm oder Trichter (oben weit, unten eng) – gleicher Druck in gleicher Tiefe (hydrostatisches Paradoxon)
      const rand = q => form === 'becken' ? [W * .08, W * .94] : form === 'turm' ? [W * .44, W * .6] : [W * (.08 + .34 * q), W * (.94 - .34 * q)];
      for (let y = 0; y < tief; y += 3) { const q = y / tief, [a, b] = rand(q); c.fillStyle = F()[3] + (.3 + .55 * q) + ')'; c.fillRect(a, top + y, b - a, 3.5); }
      c.save(); c.beginPath(); for (let y = 0; y <= tief; y += 6) { const [a] = rand(y / tief); y ? c.lineTo(a, top + y) : c.moveTo(a, top + y); } for (let y = tief; y >= 0; y -= 6) { const [, b] = rand(y / tief); c.lineTo(b, top + y); } c.closePath(); c.clip();
      for (let k = 0; k < 7; k++) { const x = W * (.15 + k * .12) + Math.sin(zeit * .4 + k) * 20; const g = c.createLinearGradient(0, top, 0, top + tief * .7); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 12, top); c.lineTo(x + 12, top); c.lineTo(x + 50, top + tief * .7); c.lineTo(x + 20, top + tief * .7); c.closePath(); c.fill(); } // Lichtbahnen von der Oberfläche
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 40; k++) { const x = ((k * 97.3 + zeit * (4 + k % 5)) % (W * .9)) + W * .05, y = top + ((k * 53.7 + Math.sin(zeit * .5 + k) * 8) % tief); c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill(); } // Schwebeteilchen
      c.restore();
      const wandWeg = d => { c.beginPath(); { const [a0] = rand(0); c.moveTo(a0 - d, top - 24); } for (let y = 0; y <= tief; y += 6) { const [a] = rand(y / tief); c.lineTo(a - d, top + y + (y >= tief ? d : 0)); } for (let y = tief; y >= 0; y -= 6) { const [, b] = rand(y / tief); c.lineTo(b + d, top + y + (y >= tief ? d : 0)); } { const [, b0] = rand(0); c.lineTo(b0 + d, top - 24); } };
      c.lineJoin = 'round'; c.strokeStyle = dk ? '#3d4753' : '#6b7581'; c.lineWidth = 14; wandWeg(5); c.stroke(); c.strokeStyle = dk ? '#7b8794' : '#aab3bd'; c.lineWidth = 9; wandWeg(4); c.stroke(); c.strokeStyle = dk ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; wandWeg(-.5); c.stroke(); // Wände und Boden aus Beton (Schnitt)
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); { const [a, b] = rand(0); for (let x = a; x <= b; x += 6) c.lineTo(x, top + Math.sin(x * .05 + zeit * 2) * 2); } c.stroke();
      // Tiefenskala: gut lesbares Maßband links
      L.mal.karte(c, 6, top - 14, 58, tief + 28, { streifen: false, r: 10 });
      for (let m = 0; m <= 10; m += .5) { const y = top + m / 10 * tief, ganz = m % 1 === 0; c.fillStyle = L.mal.farbe('text'); c.fillRect(52 - (ganz ? 14 : 7), y - .75, ganz ? 14 : 7, 1.5); if (ganz) { c.font = L.mal.font(15, 700); c.textAlign = 'right'; c.fillText(m + ' m', 36, y + 5); } }
      // Drucksonde (Kapsel mit Membran) am Stab, Schlauch zum Manometer
      const tm0 = Math.max(0, sy * 10), [ra, rb] = rand(Math.min(1, Math.max(0, sy))), px = L.clamp(sx * W, ra + 26, rb - 26), py = top + sy * tief, tm = tm0, p = druck(tm); tiefen.add(Math.round(tm));
      if (sy > 0) { const pa = 10 + 26 * Math.min(1, F()[2] * g0 * tm / 1e5); c.globalAlpha = .75; for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4, r1 = 22 + pa, r0 = 20; L.pfeil(c, px + Math.cos(w) * r1, py + Math.sin(w) * r1, px + Math.cos(w) * r0, py + Math.sin(w) * r0, '#1d4ed8', 2.5, 8); } c.globalAlpha = 1; } // Druck wirkt von allen Seiten
      c.setLineDash([5, 5]); c.strokeStyle = dk ? 'rgba(226,232,240,.6)' : 'rgba(15,23,42,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(64, py); c.lineTo(px - 18, py); c.stroke(); c.setLineDash([]);
      const PG = L.pg; PG.stab(c, px - 3, top - 40, 6, py - top + 34, PG.STAHL);
      c.fillStyle = PG.verlauf(c, 0, py - 11, 0, py + 11, ['#59626e', '#aab3bd', '#f1f4f7', '#8b949e', '#39424d']); L.rr(c, px - 17, py - 10, 34, 20, 6); c.fill(); c.strokeStyle = 'rgba(20,26,34,.6)'; c.lineWidth = 1; c.stroke();
      [-1, 1].forEach(sn => { c.fillStyle = PG.verlauf(c, 0, py - 6, 0, py + 6, ['#fde68a', '#f59e0b', '#b45309']); c.beginPath(); c.ellipse(px + sn * 16.5, py, 2.6, 6.5, 0, 0, 7); c.fill(); }); c.fillStyle = '#20262e'; c.fillRect(px - 5, py - 13, 10, 4); // Druckdose mit Gummimembranen
      const mx = W * .34, my = Math.max(58, top * .48), mr = Math.min(52, top * .42);
      c.strokeStyle = '#1f2937'; c.lineWidth = 4; c.beginPath(); c.moveTo(px, top - 40); c.bezierCurveTo(px, top - 70, mx + mr * .6, my + mr + 50, mx + mr * .55, my + mr * .8); c.stroke();
      PG.stab(c, mx + mr * .42, my + mr * .7, mr * .26, mr * .5, PG.MESSING); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(mx + 2, my + 4, mr + 6, 0, 7); c.fill();
      c.fillStyle = PG.verlauf(c, mx - mr, my - mr, mx + mr, my + mr, ['#f7e6a6', '#c39a33', '#6f4f0e']); c.beginPath(); c.arc(mx, my, mr + 6, 0, 7); c.fill(); c.fillStyle = PG.verlauf(c, mx - mr, my - mr, mx + mr, my + mr, ['#73520f', '#c9a03a']); c.beginPath(); c.arc(mx, my, mr + 1.5, 0, 7); c.fill();
      c.fillStyle = PG.verlauf(c, 0, my - mr, 0, my + mr, ['#ffffff', '#eceff2']); c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
      c.strokeStyle = '#111827'; c.fillStyle = '#111827'; c.textAlign = 'center'; for (let k = 0; k <= 30; k++) { const a = Math.PI * .75 + k / 30 * Math.PI * 1.5, gr = k % 10 === 0, mi = k % 5 === 0; c.lineWidth = gr ? 2 : 1; c.beginPath(); c.moveTo(mx + Math.cos(a) * mr * (gr ? .74 : mi ? .8 : .85), my + Math.sin(a) * mr * (gr ? .74 : mi ? .8 : .85)); c.lineTo(mx + Math.cos(a) * mr * .94, my + Math.sin(a) * mr * .94); c.stroke(); if (gr) { c.font = L.mal.font(12, 700); c.fillText(String(k / 10), mx + Math.cos(a) * mr * .56, my + Math.sin(a) * mr * .56 + 4); } }
      c.font = L.mal.font(12, 600); c.fillText('bar', mx, my - mr * .3);
      const a = Math.PI * .75 + Math.min(1.02, p / 3000) * Math.PI * 1.5; c.strokeStyle = '#dc2626'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(mx - Math.cos(a) * 8, my - Math.sin(a) * 8); c.lineTo(mx + Math.cos(a) * mr * .86, my + Math.sin(a) * mr * .86); c.stroke(); PG.kugel(c, mx, my, 4.5, '#c9a03a', '#3a2a06');
      c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.arc(mx, my, mr, Math.PI * 1.05, Math.PI * 1.75); c.arc(mx, my + mr * .55, mr * 1.05, Math.PI * 1.64, Math.PI * 1.18, true); c.fill(); /* Glas */
      void ink; L.mal.text(c, 'Manometer', mx + mr + 14, my - 14, { stufe: 'leicht', halo: true });
      c.fillStyle = '#0f172a'; L.rr(c, mx + mr + 12, my - 6, 104, 26, 5); c.fill(); c.fillStyle = '#4ade80'; c.font = '700 16px Consolas, monospace'; c.textAlign = 'center'; c.fillText(zk(p, 0) + ' hPa', mx + mr + 64, my + 13);
      { const K = L.mal.karte(c, W - 396, 14, 382, 96, { farbe: 'phy', ueberBild: true }); c.fillStyle = L.mal.farbe('text'); c.font = L.mal.schrift('text'); c.textAlign = 'left';
        c.fillText(`Tiefe h = ${z(tm, 1)} m · ${F()[1]} (ρ = ${F()[2]} kg/m³)`, K.ix, K.y + 28); c.fillText(`Schweredruck ρ · g · h = ${zk(F()[2] * g0 * tm / 100, 0)} hPa`, K.ix, K.y + 52); c.font = L.mal.font(15, 700); c.fillText(`Gesamtdruck = ${zk(p, 0)} hPa ${luft ? '(mit Luftdruck)' : '(ohne Luftdruck)'}`, K.ix, K.y + 76); }
    });
    v.regler.append(v.titel('Flüssigkeit'), v.wahl(FLUESS.map(f => [f[0], f[1]]), fl, w => { fl = w; }), v.titel('Gefäßform'), v.wahl([['becken', 'Becken'], ['turm', 'schmaler Turm'], ['trichter', 'Trichter']], form, w => { form = w; }),
      v.knopf('🌍 Luftdruck ein/aus', () => { luft = !luft; }), v.text('Die Drucksonde mit dem Finger in die Tiefe ziehen. 1 bar = 1000 hPa; alle 10 m Wassertiefe kommt etwa 1 bar hinzu.'));
    v.schritte([{ text: 'Ziehe die Sonde langsam von der Oberfläche bis 10 m Tiefe. Wie ändert sich der Druck?', pruef: () => tiefen.has(10) && tiefen.has(5) }, { text: 'Vergleiche Süßwasser, Meerwasser und Öl in 5 m Tiefe.' }, { text: 'Wähle den schmalen Turm: Ist der Druck in 5 m Tiefe kleiner als im Becken?', pruef: () => form === 'turm' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Tiefe', 'Süßwasser', 'Meerwasser', 'Öl'], [0, 2, 5, 10].map(t => [t + ' m', ...[1000, 1025, 920].map(r => zk(1013 + r * g0 * t / 100, 0) + ' hPa')])),
      v.merke('Schweredruck:', 'Der Druck in einer Flüssigkeit hängt nur von der Tiefe und der Dichte ab: p = ρ · g · h. Die Form und Größe des Gefäßes spielt keine Rolle (hydrostatisches Paradoxon).')]);
    v.intern = { druck: (t, f) => { if (f) fl = f; return druck(t); }, setze: o => { ({ fl = fl, form = form, luft = luft, sy = sy } = o); } };
  }
});

// =====================================================================
// Elektrische Ladung: Luftballon am Pullover reiben – Elektronen gehen auf den Ballon über; Anziehung/Abstoßung, Influenz an der Wand
// =====================================================================
L.versuch({ id: 'ladung', fach: 'physik', bereich: 'Elektrizität', icon: '🎈', titel: 'Elektrische Ladung: Luftballon und Pullover', jg: '7–8',
  kurz: 'Reibe den Luftballon am Wollpullover: Elektronen wandern zum Ballon. Ungleiche Ladungen ziehen sich an, gleiche stoßen sich ab; an der Wand wird die Ladung verschoben (Influenz).',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ball = { x: .55, y: .45, vx: 0, vy: 0 }, zieh = null, zeit = 0, ladungen = [], zeigeAlle = true, zweiterBallon = false, ball2 = { x: .78, y: .4, vx: 0, vy: 0, q: 0 }, uebergang = 0;
    const neu = () => { ladungen = []; for (let i = 0; i < 40; i++) ladungen.push({ ort: 'pulli', rx: Math.random(), ry: Math.random(), plus: true }, { ort: 'pulli', rx: Math.random(), ry: Math.random(), plus: false }); for (let i = 0; i < 12; i++) ladungen.push({ ort: 'ball', a: Math.random() * 6.28, r: Math.random() * .8, plus: true }, { ort: 'ball', a: Math.random() * 6.28, r: Math.random() * .8, plus: false }); uebergang = 0; ball2.q = 0; };
    neu();
    // Ladungsträger als kleine Kugeln mit Vorzeichen: einmal gezeichnet, dann als Bild wiederverwendet (schnell bei vielen Ladungen)
    const ladBilder = {}, ladBild = plus => { if (ladBilder[plus]) return ladBilder[plus]; const b = document.createElement('canvas'); b.width = b.height = 48; const k = b.getContext('2d'); k.scale(3, 3); k.fillStyle = 'rgba(0,0,0,.25)'; k.beginPath(); k.arc(8.5, 9, 6.3, 0, 7); k.fill();
      const g = k.createRadialGradient(6, 5.6, .8, 8, 8, 6.4); g.addColorStop(0, plus ? '#fecaca' : '#bfdbfe'); g.addColorStop(.45, plus ? '#ef4444' : '#3b82f6'); g.addColorStop(1, plus ? '#991b1b' : '#1e3a8a'); k.fillStyle = g; k.beginPath(); k.arc(8, 8, 6.2, 0, 7); k.fill();
      k.strokeStyle = '#fff'; k.lineWidth = 1.9; k.lineCap = 'round'; k.beginPath(); k.moveTo(4.8, 8); k.lineTo(11.2, 8); if (plus) { k.moveTo(8, 4.8); k.lineTo(8, 11.2); } k.stroke(); return (ladBilder[plus] = b); };
    const geo = () => { const W = C.w, Hh = C.h, R = Math.min(W, Hh) * .09; return { W, Hh, R, pull: [W * .08, Hh * .2, W * .26, Hh * .6], wand: W * .92 }; };
    const qBall = () => ladungen.filter(l => l.ort === 'ball').reduce((s, l) => s + (l.plus ? 1 : -1), 0);
    v.zeiger(C.cv, { down: p => { const G = geo(); if (Math.hypot(p.x - ball.x * G.W, p.y - ball.y * G.Hh) < G.R * 1.3) zieh = { lx: p.x, ly: p.y }; },
      move: p => { if (!zieh) return; const G = geo(), dx = p.x - zieh.lx, dy = p.y - zieh.ly; ball.x = L.clamp(p.x / G.W, .1, .9); ball.y = L.clamp(p.y / G.Hh, .15, .85); ball.vx = 0; ball.vy = 0;
        const [px, py, pw, ph] = G.pull; if (p.x > px && p.x < px + pw + G.R && p.y > py && p.y < py + ph && Math.hypot(dx, dy) > 3) { const kand = ladungen.find(l => l.ort === 'pulli' && !l.plus); if (kand && Math.random() < .5) { kand.ort = 'ball'; kand.a = Math.random() * 6.28; kand.r = .9; uebergang++; } } zieh.lx = p.x; zieh.ly = p.y; },
      up: () => { zieh = null; } });
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh, R } = G, [px, py, pw, ph] = G.pull, q = qBall(); c.clearRect(0, 0, W, Hh);
      // Zimmer: Rückwand mit Lichtverlauf, Holzboden, rechts eine verputzte Wand im Schnitt
      /* Labor-Look T1: Laborraum mit Einrichtung (Pullover am Bügel vor der Wand); rechts bleibt die verputzte Wand im Schnitt für die Influenz */
      const PG = L.pg, dkl = L.dunkel(); L.mal.labor(c, W, Hh, .9, { raum: true });
      c.fillStyle = PG.verlauf(c, G.wand, 0, W, 0, dkl ? ['#8c8679', '#6f6a5f'] : ['#ece7da', '#cfc8b8']); c.fillRect(G.wand, 0, W - G.wand, Hh); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(G.wand - 5, 0, 5, Hh); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(G.wand, 0, 1.5, Hh);
      c.fillStyle = 'rgba(120,110,95,.2)'; for (let i = 0; i < 90; i++) c.fillRect(G.wand + 3 + (i * 37.7) % Math.max(1, W - G.wand - 6), (i * 71.3) % Hh, 1.6, 1.6);
      // Kleiderbügel an einem Wandhaken: daran hängt der Pullover
      { const hx = px + pw / 2, hy = py - Hh * .075; PG.kugel(c, hx, hy - 4, 5, '#e2e8f0', '#59626e'); c.strokeStyle = '#8b97a3'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(hx, hy + 6, 9, Math.PI * 1.1, Math.PI * .5); c.lineTo(hx, py + ph * .02); c.stroke(); c.lineCap = 'butt';
        c.fillStyle = PG.verlauf(c, 0, py - 6, 0, py + ph * .08, ['#d9a86c', '#8a5a2b']); c.beginPath(); c.moveTo(hx, py - 4); c.quadraticCurveTo(px + pw * .8, py + ph * .0, px + pw * 1.0, py + ph * .07); c.lineTo(px + pw * .99, py + ph * .1); c.quadraticCurveTo(px + pw * .75, py + ph * .04, hx, py + ph * .03); c.quadraticCurveTo(px + pw * .25, py + ph * .04, px + pw * .01, py + ph * .1); c.lineTo(px, py + ph * .07); c.quadraticCurveTo(px + pw * .2, py, hx, py - 4); c.fill(); }
      // Pullover aus Wolle
      const sw = pw * .3, pull = () => { c.beginPath(); c.moveTo(px + pw * .3, py); c.quadraticCurveTo(px + pw * .5, py + ph * .1, px + pw * .7, py); c.lineTo(px + pw * .98, py + ph * .05); c.lineTo(px + pw + sw, py + ph * .62); c.lineTo(px + pw + sw * .5, py + ph * .7); c.lineTo(px + pw, py + ph * .3); c.lineTo(px + pw, py + ph); c.lineTo(px, py + ph); c.lineTo(px, py + ph * .3); c.lineTo(px - sw * .5, py + ph * .7); c.lineTo(px - sw, py + ph * .62); c.lineTo(px + pw * .02, py + ph * .05); c.closePath(); };
      c.save(); c.translate(6, 8); pull(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fill(); c.restore();
      const pg = c.createLinearGradient(px - sw, 0, px + pw + sw, 0); pg.addColorStop(0, '#7f1d1d'); pg.addColorStop(.16, '#a82424'); pg.addColorStop(.3, '#8f1c1c'); pg.addColorStop(.36, '#c62828'); pg.addColorStop(.5, '#d13a3a'); pg.addColorStop(.66, '#b82626'); pg.addColorStop(.72, '#8a1b1b'); pg.addColorStop(.85, '#a82424'); pg.addColorStop(1, '#6f1717'); c.fillStyle = pg; pull(); c.fill();
      c.save(); pull(); c.clip(); c.strokeStyle = 'rgba(255,205,205,.28)'; c.lineWidth = 1.6; for (let x = px - sw; x < px + pw + sw; x += 9) { c.beginPath(); for (let y = py; y < py + ph; y += 8) { c.moveTo(x, y); c.lineTo(x + 4.5, y + 6); c.lineTo(x + 9, y); } c.stroke(); } // Strickmaschen
        c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(px, py + ph * .92, pw, ph * .08); c.strokeStyle = 'rgba(255,255,255,.15)'; for (let x = px; x < px + pw; x += 5) { c.beginPath(); c.moveTo(x, py + ph * .92); c.lineTo(x, py + ph); c.stroke(); } // Bund
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(px + pw * .3, py); c.quadraticCurveTo(px + pw * .5, py + ph * .1, px + pw * .7, py); c.quadraticCurveTo(px + pw * .5, py + ph * .14, px + pw * .3, py); c.fill(); // Kragen
        /* Faltenwurf: weiche Schatten unter den Achseln und am Rumpf, Ärmelbündchen */
        [[.1, .34, .16, .9], [.9, .34, .84, .9], [.42, .5, .4, .92], [.63, .45, .66, .92]].forEach(([a, b, d, e], i) => { const fg = c.createLinearGradient(px + pw * a - 10, 0, px + pw * a + 10, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.5, `rgba(40,0,0,${i < 2 ? .3 : .16})`); fg.addColorStop(1, 'rgba(0,0,0,0)'); c.strokeStyle = fg; c.lineWidth = 9; c.beginPath(); c.moveTo(px + pw * a, py + ph * b); c.quadraticCurveTo(px + pw * (a + d) / 2 + 4, py + ph * (b + e) / 2, px + pw * d, py + ph * e); c.stroke(); });
        [[px - sw, py + ph * .62, px - sw * .5, py + ph * .7], [px + pw + sw, py + ph * .62, px + pw + sw * .5, py + ph * .7]].forEach(([x1, y1, x2, y2]) => { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = ph * .05; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); });
        c.restore();
      c.strokeStyle = 'rgba(80,10,10,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, py + ph * .3); c.lineTo(px, py + ph * .9); c.moveTo(px + pw, py + ph * .3); c.lineTo(px + pw, py + ph * .9); c.stroke();
      L.mal.text(c, 'Wollpullover', px + pw / 2, py + ph + 22, { stufe: 'leicht', al: 'center', halo: true });
      // Kraft auf freien Ballon: Anziehung zum Pullover (dessen Ladung +|q|), Influenz an der Wand
      if (!zieh && q !== 0) { const bx = ball.x * W, by = ball.y * Hh, zx = px + pw / 2, zy = py + ph / 2, d = Math.hypot(zx - bx, zy - by) || 1, k = Math.abs(q) * .0009 / Math.max(.15, d / W) ** 2; ball.vx += k * (zx - bx) / d * dt; ball.vy += k * (zy - by) / d * dt; /* Anziehung zum positiv geladenen Pullover */ const dw = G.wand - bx; if (dw < R * 3) ball.vx += Math.abs(q) * 40 / (dw * dw) * dt; }
      if (!zieh) { ball.vx *= .96; ball.vy *= .96; ball.vy -= .0004; ball.x = L.clamp(ball.x + ball.vx * dt, .1, (G.wand - R) / W); ball.y = L.clamp(ball.y + ball.vy * dt, .15, .85); }
      const malBallon = (b, farbe, ladungsListe, qq) => { const bx = b.x * W, by = b.y * Hh, gelb = farbe === '#facc15', dunkel = gelb ? '#b45309' : '#5b21b6', mittel = gelb ? '#eab308' : '#8b5cf6';
        c.strokeStyle = dkl ? '#cbd5e1' : '#78716c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx, by + R * 1.3); c.bezierCurveTo(bx + 12 + Math.sin(zeit * 1.5) * 4, by + R * 1.9, bx - 12 + Math.sin(zeit * 1.1) * 3, by + R * 2.5, bx + 2, by + R * 3.2); c.stroke();
        const form = () => { c.beginPath(); c.moveTo(bx, by + R * 1.18); c.bezierCurveTo(bx - R * 1.35, by + R * .7, bx - R * 1.1, by - R * 1.25, bx, by - R * 1.18); c.bezierCurveTo(bx + R * 1.1, by - R * 1.25, bx + R * 1.35, by + R * .7, bx, by + R * 1.18); }; // Ballonform: unten etwas spitzer
        const g = c.createRadialGradient(bx - R * .35, by - R * .45, R * .06, bx - R * .1, by - R * .1, R * 1.3); g.addColorStop(0, gelb ? '#fff7c2' : '#e9d5ff'); g.addColorStop(.25, farbe); g.addColorStop(.7, mittel); g.addColorStop(1, dunkel); c.fillStyle = g; form(); c.fill();
        c.save(); form(); c.clip(); const rl = c.createRadialGradient(bx + R * .2, by + R * .1, R * .7, bx + R * .2, by + R * .1, R * 1.25); rl.addColorStop(0, 'rgba(255,255,255,0)'); rl.addColorStop(.85, 'rgba(255,255,255,0)'); rl.addColorStop(1, 'rgba(255,255,255,.32)'); c.fillStyle = rl; c.fillRect(bx - R * 1.4, by - R * 1.3, R * 2.8, R * 2.6); /* Randlicht: die Gummihaut ist am Rand etwas durchscheinend */
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(bx - R * .42, by - R * .56, R * .11, R * .26, .6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(bx - R * .62, by - R * .12, R * .05, R * .16, .25, 0, 7); c.fill(); c.restore();
        c.fillStyle = dunkel; c.beginPath(); c.moveTo(bx - R * .1, by + R * 1.32); c.quadraticCurveTo(bx, by + R * 1.24, bx + R * .1, by + R * 1.32); c.lineTo(bx + R * .04, by + R * 1.2); c.lineTo(bx, by + R * 1.14); c.lineTo(bx - R * .04, by + R * 1.2); c.closePath(); c.fill(); /* Knoten */
        if (zeigeAlle) ladungsListe.forEach(l => { const lx = bx + Math.cos(l.a) * l.r * R * .85, ly = by + Math.sin(l.a) * l.r * R; zeichen(lx, ly, l.plus); }); else if (qq) for (let i = 0; i < Math.abs(qq); i++) zeichen(bx + Math.cos(i * 2.4) * R * .6 * Math.sqrt(i / Math.abs(qq)), by + Math.sin(i * 2.4) * R * .6 * Math.sqrt(i / Math.abs(qq)), qq > 0); };
      const zeichen = (x, y, plus) => { const b = ladBild(plus); c.drawImage(b, x - 8, y - 8, 16, 16); };
      { const imPulli = ladungen.filter(l => l.ort === 'pulli'), ueber = imPulli.filter(l => l.plus).length - imPulli.filter(l => !l.plus).length; let n = 0; // „nur Überschuss“: so viele + wie Elektronen fehlen
        imPulli.forEach(l => { const x = px + 14 + l.rx * (pw - 28), y = py + 24 + l.ry * (ph - 48); if (zeigeAlle) zeichen(x + (l.plus ? 0 : 7), y, l.plus); else if (l.plus && n < ueber) { n++; zeichen(x, y, true); } }); }
      // Influenz: an der Wand rücken positive Ladungen zur Ballonseite
      const nah = (G.wand - ball.x * W) < R * 4 && q < 0; for (let i = 0; i < 10; i++) { const y = Hh * (.15 + i * .07); zeichen(G.wand + (nah && Math.abs(y - ball.y * Hh) < R * 1.5 ? 10 : 22), y, true); zeichen(G.wand + (nah && Math.abs(y - ball.y * Hh) < R * 1.5 ? 40 : 30), y + 10, false); }
      malBallon(ball, '#facc15', ladungen.filter(l => l.ort === 'ball'), q);
      if (zweiterBallon) { ball2.q = q; const d = (ball2.x - ball.x) * W; ball2.x = L.clamp(ball2.x + (q < -2 ? 1 : -.3) * Math.sign(d || 1) * dt * .03, .3, .88); malBallon(ball2, '#a855f7', [], q); L.mal.text(c, q < -2 ? 'gleich geladen: stoßen sich ab' : 'ungeladen', ball2.x * W, ball2.y * Hh - R * 1.5, { stufe: 'leicht', al: 'center', halo: true }); }
      { const K = L.mal.karte(c, W * .35, 14, 380, 74, { farbe: 'phy', ueberBild: true }); c.fillStyle = L.mal.farbe('text'); c.font = L.mal.font(15, 700); c.textAlign = 'left'; c.fillText(`Ladung des Ballons: ${q < 0 ? q + ' (negativ)' : q > 0 ? '+' + q : '0 (neutral)'}`, K.ix, K.y + 30); c.font = L.mal.schrift('text'); c.fillText(`Pullover: ${q < 0 ? '+' + (-q) + ' (positiv)' : 'neutral'} · übertragen: ${uebergang} Elektronen`, K.ix, K.y + 54); }
    });
    v.regler.append(v.titel('Versuch'), v.knopf('↺ Neu (alles neutral)', () => { neu(); ball = { x: .55, y: .45, vx: 0, vy: 0 }; }, 'prim'), v.knopf('± Alle Ladungen / nur Überschuss zeigen', () => { zeigeAlle = !zeigeAlle; }), v.knopf('🎈 Zweiter Ballon (auch gerieben) ein/aus', () => { zweiterBallon = !zweiterBallon; }),
      v.text('Ballon greifen und am Pullover reiben, dann loslassen. Beim Reiben wandern Elektronen (−) vom Pullover zum Ballon; die positiven Ladungen der Atomkerne bleiben, wo sie sind.'));
    v.schritte([{ text: 'Zähle: Wie viele positive und negative Ladungen hat der Ballon am Anfang?' }, { text: 'Reibe den Ballon am Pullover und lass ihn los. Was passiert?', pruef: () => uebergang >= 5 }, { text: 'Bringe den geladenen Ballon an die Wand. Warum bleibt er kleben (Influenz)?' }, { text: 'Schalte den zweiten geriebenen Ballon ein: gleiche Ladungen …?', pruef: () => zweiterBallon }]);
    v.live = true;
    v.auswertung(() => [v.merke('Ladungen:', 'Gleichnamige Ladungen stoßen sich ab, ungleichnamige ziehen sich an. Beim Reiben werden nur Elektronen (negative Ladungen) übertragen.'), v.merke('Influenz:', 'Ein geladener Körper verschiebt die Ladungen in einem ungeladenen Körper – darum klebt der Ballon an der Wand.')]);
    v.intern = { reibe: n => { for (let i = 0; i < n; i++) { const k = ladungen.find(l => l.ort === 'pulli' && !l.plus); if (k) { k.ort = 'ball'; k.a = 0; k.r = .5; uebergang++; } } }, q: qBall };
  }
});
})();
