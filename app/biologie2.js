// Digitales Labor – Biologie 2: Enzym-Versuch (Amylase), Räuber & Beute, Herz & Puls, Stammbaumanalyse, Nahrungsnetz
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal; // M = gemeinsame Bausteine (Labor-Look)

// =====================================================================
// Enzym-Versuch: Mundspeichel (Amylase) baut Stärke ab. Nachweis mit Iod-Kaliumiodid-Lösung:
// Stärke → blau-schwarz, keine Stärke → gelb-braun. Modell: Stärkeanteil S = e^(−k·t),
// k abhängig von Temperatur (Optimum 37 °C, ab etwa 60 °C zerstört) und pH (Optimum ≈ 7).
// =====================================================================
const fT = T => T >= 60 ? 0 : T <= 37 ? Math.max(0.03, Math.pow(2, (T - 37) / 10)) : 1 - ((T - 37) / 23) ** 2;
const fPH = pH => Math.exp(-(((pH - 6.8) / 1.3) ** 2));
const kEnzym = (T, pH, speichel) => speichel ? 0.022 * fT(T) * fPH(pH) : 0; // pro Sekunde
const iodFarbe = S => { const blau = [25, 25, 70], braun = [196, 140, 40], k = Math.min(1, S * 1.6); return blau.map((b, i) => Math.round(braun[i] + (b - braun[i]) * k)); };
L.versuch({ id: 'enzym', fach: 'biologie', bereich: 'Mensch', icon: '🧫', titel: 'Verdauung: Enzym-Versuch mit Speichel', jg: '7–10',
  kurz: 'Stärke + Mundspeichel im Wasserbad. Mit Iodprobe auf der Tüpfelplatte verfolgen, wie die Stärke abgebaut wird – bei verschiedenen Temperaturen und pH-Werten.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Digestive_system_diagram_de.svg', 'Verdauungssystem des Menschen'], ['Digestive_system_without_labels.svg.png', 'Verdauungssystem (ohne Beschriftung)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let T = 37, pH = 7, speichel = true, t = 0, laeuft = false, proben = [], tempo = 10, versuche = [], zeit = 0;
    const S = () => Math.exp(-kEnzym(T, pH, speichel) * t);
    const start = () => { t = 0; proben = []; laeuft = true; };
    v.loop(dt => {
      zeit += dt; if (laeuft) { const vor = t; t += dt * tempo; if (Math.floor(t / 30) > Math.floor(vor / 30) && proben.length < 12) proben.push({ t: Math.floor(t / 30) * 30, S: S() }); // alle 30 s eine Iodprobe
        const neg = proben.find(p => p.S < 0.08); if ((neg || t > 600) && !versuche.some(x => x.lauf === laeuft)) { laeuft = false; versuche.push({ T, pH, speichel, dauer: neg ? neg.t : null }); v.aktualisiere(); } }
      const W = C.w, H = C.h, ink = L.farbe('text'), s = S(); c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .86, { raum: true }), k = M.skala(W, H);
      // Wasserbad (Becherglas) mit Reagenzglas und Thermometer
      const bx = W * .26, bb = Math.min(230, W * .22), bh = Math.min(tisch - 60, 300), wasser = tisch - bh * .78, warm = Math.min(1, Math.max(0, (T - 20) / 60));
      M.becherglas(c, bx, tisch, bb, bh, wasser, `rgba(${Math.round(150 + 90 * warm)},${Math.round(200 - 60 * warm)},${Math.round(240 - 120 * warm)},.45)`, { welle: .4, zeit, innen: () => {
        if (T >= 50) for (let i = 0; i < 6; i++) { const y = tisch - ((zeit * 40 + i * 37) % (tisch - wasser)); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(bx - bb * .3 + i * bb * .12, y, 2.5, 0, 7); c.fill(); }
        if (T <= 2) { c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) c.fillRect(bx - bb * .4 + i * bb * .17, wasser + 4, 22, 14); } } });
      const rx = bx - bb * .12, rTop = wasser - 90, rH = bh * .78 + 60; const misch = iodFarbe(1); void misch;
      M.reagenzglas(c, rx, rTop, 30, rH, rTop + rH * .5, `rgba(240,240,235,${.55 + .3 * s})`, { zeit });
      M.schild(c, speichel ? 'Stärke + Speichel' : 'Stärke + Wasser', rx, rTop - 18, { al: 'center' });
      const tx = bx + bb * .28, tO = wasser - 110, tU = tO + bh * .7 + 60; M.thermometer(c, tx, tO, tU, T, { min: 0, max: 100, b: 11, seite: 1, zahlen: 20, skalaUnten: tU - 30, skalaOben: tO + 16, zahlBis: wasser - 4 }); // Laborthermometer im Wasserbad
      M.schild(c, `${T} °C`, tx, wasser - 126, { al: 'center' }); M.text(c, `Wasserbad · pH ${zk(pH, 1)}`, bx, tisch + 24, { stufe: 'leicht', al: 'center', halo: true });
      // Tüpfelplatte aus Porzellan mit Iodproben (alle 30 s): glasierte Platte mit Seitenkante, Mulden von oben links beleuchtet
      const px = W * .5, pw = Math.min(W * .44, 470), cols = 6, d = pw / cols, ph = d * 2 + 30, dick = 9, py = tisch - ph - dick;
      M.schatten(c, px + pw / 2, tisch + 2, pw * 1.08, 8, .35);
      let g = c.createLinearGradient(0, py + ph - 8, 0, tisch); g.addColorStop(0, '#d9dee4'); g.addColorStop(1, '#a9b1bb'); c.fillStyle = g; L.rr(c, px, py + ph - 14, pw, 14 + dick, 12); c.fill(); // Seitenkante
      g = c.createLinearGradient(px, py, px + pw * .6, py + ph); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f4f6f8'); g.addColorStop(1, '#e3e8ee'); c.fillStyle = g; L.rr(c, px, py, pw, ph, 14); c.fill();
      c.strokeStyle = 'rgba(120,135,155,.55)'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 14, py + 2); c.lineTo(px + pw - 14, py + 2); c.stroke(); // Glanzkante der Glasur
      for (let i = 0; i < 12; i++) { const qx = px + d / 2 + (i % cols) * d, qy = py + d / 2 + 6 + Math.floor(i / cols) * (d + 6), p = proben[i], r = d * .36;
        g = c.createRadialGradient(qx + r * .3, qy + r * .35, r * .1, qx, qy, r); g.addColorStop(0, '#fbfcfd'); g.addColorStop(.6, '#e6eaef'); g.addColorStop(.9, '#c3cad3'); g.addColorStop(1, '#aab3bf'); // Mulde: oben links im Schatten, unten rechts angestrahlt
        c.fillStyle = g; c.beginPath(); c.arc(qx, qy, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.6; c.beginPath(); c.arc(qx, qy, r + .8, .2, 1.9); c.stroke(); c.strokeStyle = 'rgba(90,105,125,.45)'; c.lineWidth = 1; c.beginPath(); c.arc(qx, qy, r, 3.3, 5.3); c.stroke();
        if (p) { const f = iodFarbe(p.S), rf = r * .84; g = c.createRadialGradient(qx - rf * .2, qy - rf * .25, rf * .1, qx, qy, rf); g.addColorStop(0, `rgb(${f.map(k => Math.min(255, k + 40)).join(',')})`); g.addColorStop(.7, `rgb(${f.join(',')})`); g.addColorStop(1, `rgb(${f.map(k => Math.round(k * .7)).join(',')})`);
          c.fillStyle = g; c.beginPath(); c.arc(qx, qy + r * .04, rf, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(qx - rf * .38, qy - rf * .4, rf * .2, rf * .1, -.6, 0, 7); c.fill(); } // Tropfen mit Glanzlicht
        c.fillStyle = '#334155'; c.font = M.font(12, 600); c.textAlign = 'center'; c.fillText(`${(i + 1) * 30} s`, qx, qy + r + 12); } // Aufschrift auf dem weißen Porzellan bleibt dunkel
      M.schild(c, 'Tüpfelplatte mit Iod-Kaliumiodid-Lösung', px + pw / 2, py - 18, { al: 'center' });
      // Uhr
      M.status(c, `⏱ ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} min`, laeuft ? `Alle 30 s wird ein Tropfen entnommen (Zeitraffer ×${tempo}).` : 'Bedingungen einstellen, dann ▶ Versuch starten.', { k });
    });
    v.regler.append(v.slider({ label: 'Temperatur Wasserbad', min: 0, max: 80, step: 1, wert: T, einheit: '°C', onInput: x => { T = x; } }),
      h('div', { class: 'reihe' }, ...[[0, 'Eiswasser 0 °C'], [20, 'Raum 20 °C'], [37, 'Körper 37 °C'], [70, 'heiß 70 °C']].map(([w, t2]) => v.knopf(t2, () => { T = w; v.regler.querySelector('input').value = w; v.regler.querySelector('input').dispatchEvent(new Event('input')); }))),
      v.titel('pH-Wert der Lösung'), v.wahl([[2, 'pH 2 (wie Magensaft)'], [7, 'pH 7 (wie Mund)'], [9, 'pH 9']], pH, w => { pH = w; }),
      v.titel('Probe'), v.wahl([[true, 'mit Speichel'], [false, 'ohne Speichel (Kontrolle)']], speichel, w => { speichel = w; }),
      h('div', { class: 'reihe' }, v.knopf('▶ Versuch starten', start, 'prim'), v.knopf('Ergebnisse löschen', () => { versuche = []; })),
      v.titel('Zeitraffer'), v.wahl([[5, '×5'], [10, '×10'], [30, '×30']], tempo, w => { tempo = w; }),
      v.text('Sicherheit: Im echten Versuch den eigenen Speichel nur selbst verwenden. Iodlösung färbt Haut und Kleidung.'));
    v.schritte([
      { text: 'Starte den Versuch bei <b>37 °C</b> und pH 7 mit Speichel. Beobachte die Iodproben.', pruef: () => versuche.some(x => x.T === 37 && x.pH === 7 && x.speichel) },
      { text: 'Wiederhole <b>ohne Speichel</b> (Kontrollversuch). Warum braucht man eine Kontrolle?', pruef: () => versuche.some(x => !x.speichel), tipp: 'Nur so siehst du, dass wirklich der Speichel die Stärke abbaut – und nicht etwa die Wärme.' },
      { text: 'Teste <b>0 °C</b> und <b>70 °C</b>.', pruef: () => versuche.some(x => x.T <= 2) && versuche.some(x => x.T >= 60) },
      { text: 'Teste <b>pH 2</b> (wie im Magen).', pruef: () => versuche.some(x => x.pH === 2) },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => { const kurve = []; for (let tt = 0; tt <= 80; tt += 2) kurve.push([tt, 100 * fT(tt)]);
      return [versuche.length ? v.tabelle(['Temperatur', 'pH', 'Speichel', 'Stärke abgebaut nach'], versuche.map(x => [x.T + ' °C', x.pH, x.speichel ? 'ja' : 'nein (Kontrolle)', x.dauer ? x.dauer + ' s' : 'nicht in 10 min'])) : v.text('Noch kein Versuch.'),
        v.diagramm({ xLabel: 'Temperatur in °C', yLabel: 'Enzymaktivität in %', xmin: 0, xmax: 80, ymin: 0, ymax: 100, reihen: [{ name: 'Amylase (Modell)', farbe: '#16a34a', punkte: kurve }], linien: [{ x: 37, strich: true, farbe: '#ef4444', text: 'Körpertemperatur' }] }),
        v.merke('Ergebnis:', 'Speichel enthält das Enzym Amylase. Es spaltet Stärke in Zucker (Maltose). Die Iodprobe wird dann nicht mehr blau-schwarz.'),
        v.merke('Temperatur und pH:', 'Enzyme arbeiten am besten bei ihrer Optimumtemperatur (beim Menschen etwa 37 °C) und ihrem optimalen pH-Wert. Kälte verlangsamt sie, Hitze zerstört sie dauerhaft (Denaturierung). Im sauren Magensaft arbeitet die Amylase nicht mehr.'),
        v.merke('Schlüssel-Schloss-Prinzip:', 'Jedes Enzym passt nur zu seinem Stoff (Substrat) – wie ein Schlüssel zu seinem Schloss.')]; });
    v.intern = { k: kEnzym };
  }
});

// =====================================================================
// Gezeichnete Lebewesen (für Räuber und Beute und das Nahrungsnetz). Seitenansicht nach rechts,
// (x, y) = Mitte am Boden bzw. auf dem Ast, s = Körperlänge in px, ph = Bewegungsphase.
// =====================================================================
// Die Säugetiere sind als geschlossene Körperformen mit Verlauf gezeichnet (Rumpf, Hals, Kopf mit Schnauze), die Läufe als sich verjüngende Glieder.
const zGlied = (c, x1, y1, r1, x2, y2, r2) => { const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2); c.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill(); const r = Math.max(r1, r2), g = c.createLinearGradient(x1 + Math.sin(a) * r, y1 - Math.cos(a) * r, x1 - Math.sin(a) * r, y1 + Math.cos(a) * r), o = Math.cos(a) >= 0; g.addColorStop(o ? 0 : 1, 'rgba(255,240,215,.16)'); g.addColorStop(.45, 'rgba(0,0,0,0)'); g.addColorStop(o ? 1 : 0, 'rgba(20,10,4,.32)'); c.save(); c.fillStyle = g; c.fill(); c.restore(); }; /* quer zum Glied von hell nach dunkel: wirkt rund */
const zVerlauf = (c, y1, y2, ...f) => { const g = c.createLinearGradient(0, y1, 0, y2); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
function zHase(c, x, y, s, ph) { // Feldhase: lange Löffel mit schwarzer Spitze, lange Hinterläufe, Blume oben schwarz
  const hop = Math.max(0, Math.sin(ph)), luft = hop > .15, fell = '#a57a4e', dkl = '#6f4f30', hell = '#ecdfc8';
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, .42 * (1 - hop * .3), .05, 0, 0, 7); c.fill();
  c.translate(0, -hop * .22);
  const hFuss = (x0, f) => { c.beginPath(); c.moveTo(x0, -.075); c.bezierCurveTo(x0 + .1, -.06, x0 + .3, -.046, x0 + .4, -.036); c.bezierCurveTo(x0 + .44, -.032, x0 + .452, -.008, x0 + .425, 0); c.lineTo(x0 + .02, 0); c.bezierCurveTo(x0 - .035, 0, x0 - .042, -.05, x0, -.075); c.closePath(); c.fillStyle = zVerlauf(c, -.075, 0, f, f, '#c9ad88'); c.fill(); c.strokeStyle = 'rgba(50,32,16,.4)'; c.lineWidth = .005; c.beginPath(); c.moveTo(x0 + .39, 0); c.lineTo(x0 + .38, -.03); c.moveTo(x0 + .415, 0); c.lineTo(x0 + .405, -.028); c.stroke(); }; /* langer Hinterfuß, Ferse hinten */
  c.fillStyle = dkl; if (luft) { zGlied(c, -.2, -.3, .06, -.46, -.17, .035); zGlied(c, -.46, -.17, .032, -.7, -.13, .022); zGlied(c, .2, -.3, .04, .47, -.2, .022); } else { hFuss(-.36, '#5f4329'); zGlied(c, .22, -.33, .045, .18, -.2, .032); zGlied(c, .18, -.2, .028, .235, -.035, .019); c.beginPath(); c.ellipse(.255, -.016, .038, .016, 0, 0, 7); c.fill(); } /* Läufe der abgewandten Seite */
  c.fillStyle = '#f8f5ee'; c.beginPath(); c.ellipse(-.47, -.43, .06, .055, 0, 0, 7); c.fill(); c.fillStyle = '#2b2118'; c.beginPath(); c.ellipse(-.475, -.455, .05, .03, -.3, 0, 7); c.fill(); /* Blume */
  c.beginPath(); c.moveTo(.25, -.45); c.bezierCurveTo(.12, -.67, -.3, -.71, -.44, -.47); if (luft) { c.bezierCurveTo(-.52, -.3, -.36, -.17, -.15, -.18); c.bezierCurveTo(.05, -.19, .22, -.25, .25, -.45); } else { c.bezierCurveTo(-.5, -.33, -.47, -.14, -.42, -.068); c.bezierCurveTo(-.3, -.07, -.13, -.09, -.08, -.15); c.bezierCurveTo(.0, -.19, .21, -.22, .25, -.45); } c.closePath(); /* im Sitzen reicht die Keule bis zur Ferse */ c.fillStyle = luft ? zVerlauf(c, -.68, -.17, '#7a5735', fell, fell, hell) : zVerlauf(c, -.68, -.07, '#7a5735', fell, fell, '#b99470'); c.fill(); if (!luft) { c.save(); c.clip(); zFleck(c, .08, -.2, .14, .07, '240,228,205', .9); c.restore(); } zRund(c, .05, .4); zFleck(c, -.1, -.52, .22, .07, '255,236,200', .3);
  c.fillStyle = 'rgba(60,40,20,.3)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(-.32 + i * .065, -.55 - (i % 3) * .03, .014, .008, .3, 0, 7); c.fill(); } /* gesprenkeltes Fell */
  if (luft) { c.fillStyle = fell; zGlied(c, -.26, -.32, .1, -.5, -.14, .04); c.fillStyle = '#8c6540'; zGlied(c, -.5, -.14, .036, -.76, -.09, .024); c.fillStyle = fell; zGlied(c, .17, -.3, .045, .44, -.17, .024); }
  else { hFuss(-.42, '#8c6540');
    // Oberschenkel als Muskelform: vorn zum Knie gewölbt, unten über den Unterschenkel in die Ferse übergehend, hinten Teil der Kruppe
    const keule = () => { c.beginPath(); c.moveTo(-.2, -.43); c.bezierCurveTo(-.06, -.36, -.03, -.22, -.07, -.15); c.bezierCurveTo(-.12, -.1, -.28, -.075, -.4, -.065); c.bezierCurveTo(-.45, -.1, -.47, -.2, -.46, -.28); c.bezierCurveTo(-.44, -.38, -.33, -.46, -.2, -.43); c.closePath(); };
    zFleck(c, -.28, -.3, .15, .11, "255,236,200", .3); /* Wölbung des Oberschenkels im Licht */
    c.save(); keule(); c.clip(); c.strokeStyle = 'rgba(60,38,16,.2)'; c.lineWidth = .05; c.beginPath(); c.moveTo(-.12, -.36); c.bezierCurveTo(-.04, -.27, -.04, -.19, -.08, -.14); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(70,45,20,.55)'; c.lineWidth = .01; c.beginPath(); c.moveTo(-.1, -.34); c.bezierCurveTo(-.03, -.26, -.03, -.2, -.075, -.15); c.stroke(); c.strokeStyle = 'rgba(70,45,20,.3)'; c.beginPath(); c.moveTo(-.1, -.13); c.bezierCurveTo(-.18, -.1, -.28, -.1, -.36, -.095); c.stroke(); /* Vorderrand des Oberschenkels bis zum Knie, Unterschenkel angedeutet */
    // Vorderlauf: Oberarm nach hinten zum Ellenbogen, Unterarm schräg nach vorn, Pfote flach
    c.fillStyle = fell; zGlied(c, .18, -.36, .055, .12, -.2, .036); c.fillStyle = '#9a7048'; zGlied(c, .12, -.2, .03, .18, -.035, .02); c.beginPath(); c.ellipse(.2, -.016, .04, .017, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(70,45,20,.4)'; c.lineWidth = .006; c.beginPath(); c.moveTo(.215, -.004); c.lineTo(.21, -.03); c.moveTo(.228, -.004); c.lineTo(.222, -.028); c.stroke(); } /* Zehen */
  const ohr = (bx, by, w, f) => { c.save(); c.translate(bx, by); c.rotate(w + Math.sin(ph * .5) * .06); c.fillStyle = f; c.beginPath(); c.moveTo(-.035, .02); c.bezierCurveTo(-.075, -.14, -.06, -.33, .005, -.42); c.bezierCurveTo(.06, -.33, .065, -.14, .04, .02); c.closePath(); c.fill();
    c.fillStyle = '#1f1a14'; c.beginPath(); c.moveTo(-.047, -.31); c.quadraticCurveTo(-.03, -.39, .005, -.42); c.quadraticCurveTo(.04, -.39, .052, -.31); c.closePath(); c.fill(); c.restore(); };
  ohr(.25, -.62, -.62, '#7d5a38');
  c.beginPath(); c.moveTo(.19, -.57); c.bezierCurveTo(.23, -.69, .4, -.69, .45, -.59); c.bezierCurveTo(.5, -.55, .53, -.51, .51, -.47); c.bezierCurveTo(.47, -.42, .36, -.4, .28, -.42); c.bezierCurveTo(.21, -.44, .17, -.5, .19, -.57); c.closePath(); c.fillStyle = zVerlauf(c, -.68, -.41, '#8a6540', fell, hell); c.fill(); zRund(c, .03, .35);
  ohr(.29, -.63, -.42, fell);
  c.fillStyle = 'rgba(236,223,200,.8)'; c.beginPath(); c.ellipse(.36, -.565, .045, .036, -.15, 0, 7); c.fill(); /* heller Augenring */
  c.fillStyle = '#b07a28'; c.beginPath(); c.ellipse(.36, -.565, .032, .026, -.15, 0, 7); c.fill(); c.fillStyle = '#1a120a'; c.beginPath(); c.ellipse(.363, -.565, .016, .018, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(40,25,10,.8)'; c.lineWidth = .008; c.beginPath(); c.ellipse(.36, -.565, .032, .026, -.15, 3.3, 6.2); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(.368, -.575, .008, .004, -.3, 0, 7); c.fill(); /* Oberlid, schwacher Glanz */
  c.fillStyle = '#4a3020'; c.beginPath(); c.ellipse(.505, -.485, .018, .014, 0, 0, 7); c.fill();
  c.restore(); }
function zHund(c, x, y, s, ph, wolf) { // Fuchs (rotbraun, schwarze Läufe, weiße Rutenspitze) oder Wolf (grau, hochbeiniger, kräftigere Schnauze), trabend
  const F = wolf ? { fell: '#99968e', rue: '#5f5c56', hell: '#e6e2d8', bein: '#8d8a82', beinF: '#6c6963', ohr: '#55524c', innen: '#cfcac0' } : { fell: '#d06b2c', rue: '#a44b1a', hell: '#f8f1e7', bein: '#2e221b', beinF: '#1d1511', ohr: '#2b1d14', innen: '#f1d9c3' };
  const lb = wolf ? .4 : .31, by = -lb - .1;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 0, .5, .05, 0, 0, 7); c.fill();
  // Läufe mit Gelenken (Seitenansicht, Winkel gegen die Senkrechte, positiv = nach vorn):
  // Vorderlauf: Oberarm schräg nach hinten zum Ellenbogen, Unterarm senkrecht, Vorderfußwurzel, Mittelfuß leicht nach vorn geneigt, Pfote.
  // Hinterlauf: Oberschenkel nach vorn zum Knie, Unterschenkel nach hinten zum Fersengelenk (Sprunggelenk mit Fersenhöcker), Mittelfuß fast senkrecht, Pfote.
  const k = lb / .31;
  const kapsel = (x1, y1, r1, x2, y2, r2) => { const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2); c.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); };
  const lauf = (hx, versatz, fern, hinten, oben) => { const a = Math.sin(ph + versatz) * .32, knick = Math.max(0, -Math.cos(ph + versatz)), P = [[hinten ? hx + .02 : hx, hinten ? by - .015 : by]];
    const seg = hinten ? [[.15, .55 + a + knick * .2], [.17, -.55 + a - knick * .45], [.14, .08 + a + knick * .5]] : [[.13, -.5 + a * .4], [.2, .05 + a + knick * .15], [.07, .3 + a - knick * 2.2]];
    seg.forEach(([l, w]) => { const [x0, y0] = P[P.length - 1]; P.push([x0 + Math.sin(w) * l * k, y0 + Math.cos(w) * l * k]); });
    if (P[3][1] > -.02) { const d = P[3][1] + .02; P[3][1] -= d; P[2][1] -= d * .4; }
    const fl = fern ? F.rue : F.fell, bn = fern ? F.beinF : F.bein, r0 = (hinten ? .078 : .07) * k, r1 = (hinten ? .048 : .042) * k;
    // Oberschenkel bzw. Oberarm: auf der zugewandten Seite mit dem Verlauf des Rumpfs gefüllt (keine Kante), nur der Vorderrand als Muskelkontur
    if (oben) { kapsel(P[0][0], P[0][1], r0, P[1][0], P[1][1], r1); c.fillStyle = oben; c.fill(); const dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1], d = Math.hypot(dx, dy), nx = Math.abs(dy) / d, ny = -dx / d * Math.sign(dy || 1);
      c.strokeStyle = wolf ? 'rgba(40,38,34,.4)' : 'rgba(110,45,10,.45)'; c.lineWidth = .009; c.beginPath(); c.moveTo(P[0][0] + dx * .35 + nx * r0 * .95, P[0][1] + dy * .35 + ny * r0 * .95); c.quadraticCurveTo(P[1][0] + nx * r1 * 1.3, P[1][1] - dy * .15 + ny * r1, P[1][0] + nx * r1 * .6, P[1][1] + r1 * .8); c.stroke(); }
    else { c.fillStyle = fl; zGlied(c, P[0][0], P[0][1], r0, P[1][0], P[1][1], r1); }
    if (hinten) { c.fillStyle = fl; zGlied(c, P[1][0], P[1][1], .042 * k, P[2][0], P[2][1], .022 * k);
      c.fillStyle = bn; c.beginPath(); c.ellipse(P[2][0] - .012 * k, P[2][1] + .002, .022 * k, .018 * k, 0, 0, 7); c.fill(); zGlied(c, P[2][0], P[2][1], .019 * k, P[3][0], P[3][1], .015 * k); } /* Fersenhöcker am Sprunggelenk */
    else { c.fillStyle = zVerlauf(c, P[1][1], P[2][1], fl, bn, bn); zGlied(c, P[1][0], P[1][1], .03 * k, P[2][0], P[2][1], .018 * k); c.fillStyle = bn; c.beginPath(); c.arc(P[2][0], P[2][1], .019 * k, 0, 7); c.fill(); zGlied(c, P[2][0], P[2][1], .017 * k, P[3][0], P[3][1], .015 * k); } /* Vorderfußwurzel leicht verdickt */
    const [fx, fy] = P[3], pw = Math.max(0, 1 - knick * 1.5); c.fillStyle = bn; c.beginPath(); c.ellipse(fx + .018 * k * pw, fy + .004, .03 * k, .016 * k, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .005; c.beginPath(); c.moveTo(fx + .03 * k * pw, fy + .02 * k); c.lineTo(fx + .025 * k * pw, fy - .002); c.stroke(); };
  lauf(.24, Math.PI, true, false); lauf(-.26, 0, true, true); /* abgewandte Seite */
  // Rute: beim Fuchs lang und buschig mit weißer Spitze, beim Wolf hängend mit dunkler Spitze
  const sw = Math.sin(ph) * .02;
  if (wolf) { c.fillStyle = F.fell; c.beginPath(); c.moveTo(-.33, by - .07); c.bezierCurveTo(-.5, by, -.6, by + .18, -.63 + sw, by + .36); c.bezierCurveTo(-.52, by + .34, -.42, by + .2, -.3, by + .09); c.closePath(); c.fill(); c.fillStyle = '#2e2d2a'; c.beginPath(); c.ellipse(-.61 + sw, by + .33, .035, .05, .3, 0, 7); c.fill(); }
  else { c.fillStyle = zVerlauf(c, by - .1, by + .3, F.rue, F.fell, F.fell); c.beginPath(); c.moveTo(-.3, by - .09); c.bezierCurveTo(-.5, by - .11 + sw, -.78, by - .02, -.93, by + .16); c.bezierCurveTo(-.8, by + .31, -.55, by + .2, -.3, by + .08); c.closePath(); c.fill();
    c.fillStyle = F.hell; c.beginPath(); c.moveTo(-.76, by + .04); c.bezierCurveTo(-.85, by + .08, -.9, by + .12, -.93, by + .16); c.bezierCurveTo(-.87, by + .25, -.78, by + .25, -.72, by + .22); c.quadraticCurveTo(-.79, by + .13, -.76, by + .04); c.closePath(); c.fill(); }
  // Rumpf
  c.beginPath(); c.moveTo(.22, by - .17); c.bezierCurveTo(.05, by - .2, -.2, by - .19, -.34, by - .1); c.bezierCurveTo(-.43, by - .02, -.43, by + .1, -.36, by + .13); c.bezierCurveTo(-.3, by + .16, -.2, by + .11, -.12, by + .1); c.bezierCurveTo(-.04, by + .1, .0, by + .14, .1, by + .16); c.bezierCurveTo(.22, by + .19, .32, by + .14, .34, by + .04); c.bezierCurveTo(.36, by - .06, .3, by - .14, .22, by - .17); c.closePath();
  c.fillStyle = zVerlauf(c, by - .2, by + .19, F.rue, F.fell, F.fell, F.hell); c.fill(); zRund(c, .05, .4); zFleck(c, -.05, by - .08, .26, .07, '255,240,215', .28);
  { const gL = zVerlauf(c, by - .2, by + .19, F.rue, F.fell, F.fell, F.fell); lauf(.24, 0, false, false, gL); lauf(-.26, Math.PI, false, true, gL); } zFleck(c, -.27, by + .01, .11, .09, '255,240,215', .2); /* zugewandte Seite, Oberschenkel und Oberarm gehen ohne Kante in den Rumpf über */
  // Hals und Kopf mit spitzer Schnauze
  const kx = .47, ky = by - .22 + Math.sin(ph * 2) * .01, ml = wolf ? .2 : .22, jd = wolf ? .1 : .085, eh = wolf ? .19 : .23;
  c.fillStyle = zVerlauf(c, ky - .1, by + .1, F.rue, F.fell, F.fell); c.beginPath(); c.moveTo(.12, by - .16); c.bezierCurveTo(.24, by - .21, kx - .15, ky - .02, kx - .1, ky - .05); c.lineTo(kx + .02, ky + .09); c.bezierCurveTo(kx - .02, ky + .2, .37, by - .02, .33, by + .09); c.closePath(); c.fill();
  c.fillStyle = F.hell; c.globalAlpha = wolf ? .55 : 1; c.beginPath(); c.moveTo(kx + .02, ky + .085); c.bezierCurveTo(kx - .03, ky + .2, .36, by - .02, .33, by + .1); c.bezierCurveTo(.27, by + .04, kx - .1, ky + .17, kx - .07, ky + .07); c.closePath(); c.fill(); c.globalAlpha = 1; /* helle Kehle und Brust */
  c.fillStyle = F.ohr; c.beginPath(); c.moveTo(kx - .1, ky - .06); c.quadraticCurveTo(kx - .11, ky - .17, kx - .07, ky - eh); c.quadraticCurveTo(kx - .03, ky - .14, kx - .02, ky - .09); c.closePath(); c.fill();
  c.fillStyle = F.fell; c.beginPath(); c.moveTo(kx - .11, ky - .03); c.bezierCurveTo(kx - .08, ky - .1, kx + .02, ky - .11, kx + .07, ky - .06); c.lineTo(kx + ml, ky + .005); c.quadraticCurveTo(kx + ml + .025, ky + .03, kx + ml - .01, ky + .045); c.lineTo(kx + .06, ky + jd); c.bezierCurveTo(kx - .02, ky + jd + .025, kx - .1, ky + .08, kx - .11, ky - .03); c.closePath(); c.fill();
  c.fillStyle = F.hell; c.beginPath(); c.moveTo(kx + ml - .01, ky + .04); c.lineTo(kx + .06, ky + jd); c.bezierCurveTo(kx - .02, ky + jd + .025, kx - .09, ky + .08, kx - .1, ky + .02); c.quadraticCurveTo(kx, ky + .035, kx + .1, ky + .03); c.closePath(); c.fill(); /* helle Wange und Unterkiefer */
  c.fillStyle = F.fell; c.beginPath(); c.moveTo(kx - .06, ky - .075); c.quadraticCurveTo(kx - .055, ky - .18, kx - .005, ky - eh - .01); c.quadraticCurveTo(kx + .03, ky - .15, kx + .04, ky - .08); c.closePath(); c.fill();
  c.fillStyle = F.innen; c.beginPath(); c.moveTo(kx - .035, ky - .09); c.quadraticCurveTo(kx - .03, ky - .15, kx - .005, ky - eh + .04); c.quadraticCurveTo(kx + .015, ky - .14, kx + .02, ky - .09); c.closePath(); c.fill();
  if (!wolf) { c.fillStyle = F.ohr; c.beginPath(); c.moveTo(kx - .03, ky - eh + .05); c.lineTo(kx - .005, ky - eh - .01); c.lineTo(kx + .015, ky - eh + .05); c.closePath(); c.fill(); }
  c.fillStyle = '#111'; c.beginPath(); c.ellipse(kx + ml + .003, ky + .022, .022, .019, 0, 0, 7); c.fill();
  c.fillStyle = wolf ? '#d8a33a' : '#b8741c'; c.beginPath(); c.ellipse(kx + .045, ky - .03, .019, .015, .3, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(kx + .048, ky - .03, .009, 0, 7); c.fill();
  c.restore(); }
function zMaus(c, x, y, s) { // Waldmaus: gewölbter Rücken, gelbbraune Oberseite scharf gegen den hellen Bauch abgesetzt, große Ohren und Augen, sichtbare Beine (langer Hinterfuß, kleine Vorderpfoten), langer Schwanz
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0, 0, .4, .035, 0, 0, 7); c.fill();
  c.strokeStyle = '#a88676'; c.lineWidth = .03; c.beginPath(); c.moveTo(-.32, -.12); c.bezierCurveTo(-.55, -.04, -.7, -.03, -.86, -.18); c.stroke(); c.strokeStyle = '#d6b6a8'; c.lineWidth = .01; c.beginPath(); c.moveTo(-.32, -.125); c.bezierCurveTo(-.55, -.05, -.7, -.04, -.86, -.19); c.stroke(); /* Schwanz, etwa körperlang */
  const fuss = (hx, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(hx, -.035); c.bezierCurveTo(hx + .06, -.03, hx + .15, -.02, hx + .2, -.012); c.quadraticCurveTo(hx + .215, 0, hx + .2, .002); c.lineTo(hx + .01, .002); c.quadraticCurveTo(hx - .018, 0, hx, -.035); c.closePath(); c.fill(); }; /* Hinterfuß: Ferse hinten, Zehen vorn */
  const hand = (hx, f) => { c.fillStyle = f; zGlied(c, hx, -.1, .022, hx + .03, -.018, .012); c.beginPath(); c.ellipse(hx + .05, -.006, .03, .01, 0, 0, 7); c.fill(); };
  fuss(-.17, '#b89286'); hand(.27, '#b89286'); /* abgewandte Seite */
  c.fillStyle = '#7d6250'; c.beginPath(); c.ellipse(.15, -.33, .065, .08, -.45, 0, 7); c.fill(); /* hinteres Ohr */
  const koerper = () => { c.beginPath(); c.moveTo(.5, -.11); c.bezierCurveTo(.42, -.18, .36, -.25, .24, -.29); c.bezierCurveTo(.1, -.39, -.22, -.42, -.34, -.26); c.bezierCurveTo(-.4, -.17, -.36, -.07, -.26, -.06); c.bezierCurveTo(-.1, -.055, .15, -.065, .28, -.072); c.bezierCurveTo(.38, -.078, .46, -.085, .5, -.11); c.closePath(); };
  koerper(); c.fillStyle = zVerlauf(c, -.4, -.06, '#6e5038', '#8f6c4a', '#a8865e', '#e9e3d6'); c.fill();
  c.save(); koerper(); c.clip(); c.fillStyle = '#ece7dc'; c.beginPath(); c.moveTo(.5, -.1); c.bezierCurveTo(.3, -.15, .05, -.12, -.3, -.1); c.lineTo(-.3, 0); c.lineTo(.5, 0); c.closePath(); c.fill(); /* scharf abgesetzter heller Bauch */
  c.strokeStyle = 'rgba(50,34,20,.13)'; c.lineWidth = .005; c.beginPath(); for (let i = 0; i < 40; i++) { const px = -.3 + (i * .37) % .7, py = -.36 + ((i * .19) % .22); c.moveTo(px, py); c.lineTo(px - .03, py + .006); } c.stroke(); zFleck(c, -.05, -.32, .2, .05, '255,240,220', .3); c.restore();
  koerper(); zRund(c, .04, .38);
  // Hinterbein: Oberschenkel als Wölbung mit Vorderkante zum Knie, Unterschenkel zur Ferse, langer Fuß
  zFleck(c, -.2, -.2, .1, .08, '255,240,220', .2); c.strokeStyle = 'rgba(60,40,24,.4)'; c.lineWidth = .009; c.beginPath(); c.moveTo(-.12, -.27); c.quadraticCurveTo(-.04, -.17, -.09, -.09); c.stroke();
  c.fillStyle = '#8f6c4a'; zGlied(c, -.1, -.1, .03, -.2, -.035, .018); fuss(-.22, '#d4b2a6'); c.strokeStyle = 'rgba(90,60,50,.45)'; c.lineWidth = .004; c.beginPath(); c.moveTo(-.035, .002); c.lineTo(-.04, -.012); c.moveTo(-.025, .002); c.lineTo(-.028, -.012); c.stroke();
  hand(.22, '#d4b2a6'); /* Vorderbein mit kleiner Pfote */
  // großes rundes Ohr mit heller Innenseite
  c.save(); c.translate(.19, -.33); c.rotate(-.35); c.fillStyle = '#866a56'; c.beginPath(); c.ellipse(0, 0, .072, .088, 0, 0, 7); c.fill(); c.fillStyle = '#dcb3aa'; c.beginPath(); c.ellipse(.006, .006, .05, .066, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,50,40,.35)'; c.lineWidth = .006; c.beginPath(); c.ellipse(.006, .006, .05, .066, 0, 0, 7); c.stroke(); c.restore();
  // großes dunkles Auge mit Lidrand
  c.fillStyle = '#3a2c22'; c.beginPath(); c.ellipse(.335, -.2, .036, .031, -.2, 0, 7); c.fill(); const ga = c.createRadialGradient(.33, -.205, .003, .335, -.2, .03); ga.addColorStop(0, '#3a2618'); ga.addColorStop(1, '#060403'); c.fillStyle = ga; c.beginPath(); c.ellipse(.335, -.2, .028, .024, -.2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(.328, -.208, .008, .005, -.4, 0, 7); c.fill();
  c.fillStyle = '#d98a8e'; c.beginPath(); c.ellipse(.495, -.108, .017, .014, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,50,40,.5)'; c.lineWidth = .005; c.beginPath(); c.moveTo(.49, -.096); c.quadraticCurveTo(.47, -.08, .44, -.08); c.stroke(); /* Nase, Maul */
  c.strokeStyle = 'rgba(40,30,20,.5)'; c.lineWidth = .005; for (const d of [-.05, 0, .045]) { c.beginPath(); c.moveTo(.44, -.11); c.quadraticCurveTo(.53, -.12 + d * .6, .63, -.14 + d * 2); c.stroke(); }
  c.restore(); }
// Tiere auf einem Skelett aufgebaut (Methode wie im Versuch „Körperbau“): Gelenkpunkte in cm aus echten Knochenlängen und Gelenkwinkeln,
// die Haut als geglätteter Umriss um die Gelenkkette (Breite vorn/hinten je Gelenk), Rumpf, Hals und Kopf als geglättete Umrisslinien.
const zPfad = (c, P) => { const n = P.length; c.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); /* geschlossener, geglätteter Linienzug durch die Seitenmitten */
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (p[2]) { c.lineTo(p[0], p[1]); c.lineTo(mx, my); } else c.quadraticCurveTo(p[0], p[1], mx, my); } c.closePath(); };
const zLinie = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const e = P[P.length - 1]; c.lineTo(e[0], e[1]); };
const zUmlauf = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? P.slice().reverse() : P; }; /* alle Teilflächen gleich herum: ihre Vereinigung hat keine Löcher */
const zHautUm = (K, R) => { const V = [], Hn = [], n = K.length; /* Haut um eine Gelenkkette, R[i] = [Breite vorn, Breite hinten] */
  for (let i = 0; i < n; i++) { const a = K[Math.max(0, i - 1)], b = K[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; V.push([K[i][0] + nx * R[i][0], K[i][1] + ny * R[i][0], R[i][2] || 0]); Hn.push([K[i][0] - nx * R[i][1], K[i][1] - ny * R[i][1], R[i][3] || 0]); } /* R[i][2], R[i][3] = 1: Ecke statt Rundung */
  return zUmlauf([...V, ...Hn.reverse()]); };
const zInnenschatten = (c, teile, blur, farbe, dx = 0, dy = 0) => { // weicher Schatten bzw. Licht innen am Gesamtumriss mehrerer Teilflächen (keine Kanten an Überlappungen); blur, dx, dy in Zeicheneinheiten
  const T = c.getTransform(), sc = Math.hypot(T.a, T.b); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  teile.forEach(P => P.forEach(([px, py]) => { const X = T.a * px + T.c * py + T.e, Y = T.b * px + T.d * py + T.f; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }));
  const b = blur * sc, rand = Math.ceil(b * 2 + Math.hypot(dx, dy) * sc + 4); x0 = Math.floor(x0 - rand); y0 = Math.floor(y0 - rand); const w = Math.ceil(x1 + rand) - x0, h = Math.ceil(y1 + rand) - y0; if (w < 2 || h < 2 || w > 5000 || h > 5000) return;
  let o = zInnenschatten.k; if (!o) o = zInnenschatten.k = document.createElement('canvas'); if (o.width < w || o.height < h) { o.width = Math.max(o.width, w); o.height = Math.max(o.height, h); }
  const k = o.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, o.width, o.height); k.fillStyle = '#000'; k.fillRect(0, 0, w, h);
  k.globalCompositeOperation = 'destination-out'; k.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); k.beginPath(); teile.forEach(P => zPfad(k, P)); k.fill(); k.globalCompositeOperation = 'source-over';
  c.save(); c.beginPath(); teile.forEach(P => zPfad(c, P)); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = farbe; c.shadowBlur = b; c.shadowOffsetX = dx * sc; c.shadowOffsetY = dy * sc; c.drawImage(o, 0, 0, w, h, x0, y0, w, h); c.restore(); };
function zReh(c, x, y, s) { // Rehbock (Capreolus capreolus) im Sommerkleid, stehend, Seitenansicht nach rechts; s = Länge von der Keule bis zur Nase (≈ 1,05 m).
  // Aufgebaut auf dem Skelett (Maße in cm, Boden y = 0): Widerristhöhe 72, Kruppe 77 (Hinterhand höher), Rumpf Bug–Sitzbeinhöcker ≈ 77, Brusttiefe ≈ 33,
  // Hals ≈ 45° (Oberlinie flacher, Kehle steiler), Kopf 22 cm keilförmig, ≈ 33° unter der Waagerechten.
  // Vorderbein: Schulterblatt schräg, Oberarm kurz nach hinten-unten zum Ellenbogen, Unterarm senkrecht, Vorderfußwurzel, langer Mittelhandknochen, Fessel ≈ 55° schräg, Schalen, Afterklauen.
  // Hinterbein: Oberschenkel nach vorn-unten zum Knie, Unterschenkel nach hinten-unten zum Sprunggelenk mit deutlichem Fersenhöcker (Achillessehne), langer Mittelfuß fast senkrecht, Fessel, Schalen.
  c.save(); c.translate(x, y); c.scale(s / 110 * .93, s / 110); c.lineCap = 'round'; c.lineJoin = 'round'; /* Längen in x um 7 % gestaucht: kompakter Rumpf („Schlüpfer“) */
  zFleck(c, -2, 0, 50, 4, '0,0,0', .4);
  // Kopf: eigenes Achsenkreuz am Genick (u = zur Nase, v = quer nach unten)
  const KO = [53, -94], KW = .6, ka = Math.cos(KW), kb = Math.sin(KW), H = (u, v) => [KO[0] + u * ka - v * kb, KO[1] + u * kb + v * ka];
  // Gelenkketten vorn: Buggelenk, Ellenbogen, Unterarm, Vorderfußwurzel, Mittelhand, Fesselgelenk, Kronsaum
  // Knochenlängen (cm): Oberarm 15,5, Speiche 17, Mittelhand 17, Zehenglieder 7; Oberschenkel 19, Schienbein 23, Mittelfuß 21
  const VN = [[38, -55], [29, -42], [29.2, -36], [29.4, -28], [29.6, -24.2], [29.9, -14], [30.2, -5.6], [32.4, -2.3]], VF = [[32.6, -55], [23.6, -42], [23.7, -36], [23.8, -28], [23.9, -24.2], [23.6, -14], [23.3, -5.6], [25.5, -2.3]];
  const RV = [[6, 8], [3.2, 4.3], [2.7, 2.4], [1.45, 1.4], [1.75, 1.6], [1.05, 1.1], [1.3, 1.7], [1.05, 1.15]];
  // hinten: Knie, Unterschenkel, Sprunggelenk, Mittelfuß, Fesselgelenk, Kronsaum (der Oberschenkel liegt im Rumpfumriss)
  const HN = [[-19, -47], [-25.8, -38.5], [-33.6, -29.5], [-33.4, -18], [-32.6, -5.6], [-30.4, -2.3]], HF = [[-16, -48.6], [-21, -39.2], [-28, -29.8], [-27.4, -18], [-26.4, -5.6], [-24.2, -2.3]];
  const RH = [[3, 5.6], [2.2, 3.2], [1.7, 1.9, 1], [1.15, 1.25], [1.3, 1.7], [1.05, 1.15]];
  const sehne = d => zUmlauf([[-27 + d, -45.5], [-31.2 + d, -45], [-34.6 + d, -37], [-36 + d, -33.4, 1], [-35.6 + d, -31.2], [-34.4 + d, -29.6], [-32.8 + d, -31.6], [-26.6 + d, -40]]); /* Achillessehne zum Fersenhöcker */
  // Rumpf mit Hals: Widerrist → Rücken → Kruppe → Keule (Sitzbeinhöcker) → Unterschenkel → Knie → aufgezogene Flanke → Bauch → tiefe Brust → Bug → Kehle → Genick
  const RUMPF = zUmlauf([[22, -74], [12, -73.2], [2, -72.9], [-8, -73.8], [-17, -75.6], [-25, -77.4], [-31.5, -76.8], [-36.4, -74.4], [-39.6, -70], [-41.2, -64], [-41, -58], [-39.4, -52.5], [-36.6, -48.2],
    [-32, -45.6], [-28, -43], [-22, -44], [-17.4, -49], [-15.4, -51.2], [-11, -49.4], [-4, -46.6], [4, -43.8], [12, -41.6], [19, -40.6], [25, -40.6], [31, -42], [35.6, -45.4], [39, -49.6], [41.6, -54.6],
    [44.2, -60.5], [46, -67.5], [47.2, -74], [47.6, -79.6], H(-.6, 11.2), H(-2.8, 5.5), H(-2, .4), [45.6, -91.4], [41.6, -87], [37.2, -81.8], [32.8, -77.8], [27.6, -75.4]]);
  const KOPF = zUmlauf([[-2.2, 1.2], [1.5, -1.4], [5.5, -1.7], [10, -1.1], [14.5, -.2], [18.4, .9], [20.6, 1.6], [22, 2.8], [22.4, 4.6], [21.7, 6.2], [20, 7.1], [17.6, 7.9], [13.5, 8.4], [9.5, 9.4], [6.2, 11], [3, 11.8], [0, 11.2], [-2.4, 8], [-3, 4]].map(([u, v]) => H(u, v)));
  const schale = (K, F, fern) => { const [kx, ky] = K; c.fillStyle = fern ? '#120c08' : '#1d140e'; c.beginPath(); c.ellipse(F[0] - 1.55, F[1] + .9, .75, .5, -.9, 0, 7); c.fill(); /* Afterklaue */
    c.beginPath(); c.moveTo(kx - 1.6, ky + .2); c.lineTo(kx + .8, ky - .55); c.quadraticCurveTo(kx + 2.5, ky + 1.2, kx + 3.6, -.1); c.lineTo(kx - 1.3, 0); c.quadraticCurveTo(kx - 2, -1, kx - 1.6, ky + .2); c.closePath();
    const g = c.createLinearGradient(kx - 2, 0, kx + 3.6, 0); g.addColorStop(0, '#0b0806'); g.addColorStop(.55, fern ? '#1c130d' : '#33241a'); g.addColorStop(1, '#0b0806'); c.fillStyle = g; c.fill();
    if (!fern) { c.strokeStyle = 'rgba(255,240,220,.25)'; c.lineWidth = .3; c.beginPath(); c.moveTo(kx + .5, ky - .2); c.quadraticCurveTo(kx + 1.9, ky + 1, kx + 2.7, -.45); c.stroke(); } }; /* schwarze, spitze Schalen mit Glanz */
  // Lauscher (≈ 13 cm, groß, oval-spitz) und Gehörn (≈ 21 cm: Rose, Perlen, Vorder- und Hintersprosse, helle, blanke Enden)
  const ohr = (B, w, nah) => { const d = [Math.sin(w), -Math.cos(w)], q = [-d[1], d[0]], G = ([a, b]) => [B[0] + d[0] * a + q[0] * b, B[1] + d[1] * a + q[1] * b];
    const A = [[0, -2.3], [2.5, -3.3], [6, -3.7], [9.5, -3.1], [12, -1.5], [13.3, .2], [12, 1.7], [9, 3.2], [5.5, 3.6], [2.3, 3], [0, 2.2]].map(G);
    c.beginPath(); zPfad(c, A); const g = c.createLinearGradient(...G([0, 0]), ...G([13, 0])); g.addColorStop(0, nah ? '#8a4119' : '#5e3218'); g.addColorStop(.3, nah ? '#94512a' : '#5e3218'); g.addColorStop(1, nah ? '#6b3d22' : '#3d2414'); c.fillStyle = g; c.fill();
    if (!nah) return; const I = [[1.5, -1.5], [5, -2.5], [9, -2], [11.4, -.4], [9, 1.9], [5, 2.4], [1.8, 1.5]].map(G);
    c.beginPath(); zPfad(c, I); const gi = c.createLinearGradient(...G([0, 0]), ...G([12, 0])); gi.addColorStop(0, 'rgba(150,110,80,.2)'); gi.addColorStop(.35, '#c4ab8e'); gi.addColorStop(.7, '#ddcdb4'); gi.addColorStop(1, '#bba68a'); c.fillStyle = gi; c.fill();
    c.strokeStyle = 'rgba(120,90,60,.4)'; c.lineWidth = .16; for (let i = 0; i < 7; i++) { const p = G([2 + i * 1.3, -1.3 + (i % 3) * .8]), r = G([3.6 + i * 1.3, -.5 + (i % 3) * .8]); c.beginPath(); c.moveTo(...p); c.lineTo(...r); c.stroke(); } /* Haare in der Muschel */
    c.strokeStyle = '#2c1a0e'; c.lineWidth = .5; zLinie(c, [G([4, -3.6]), G([9.5, -3.1]), G([12, -1.5]), G([13.3, .2]), G([12, 1.7]), G([9, 3.2])]); c.stroke(); /* dunkler Rand */
    c.save(); c.beginPath(); zPfad(c, A); c.clip(); zFleck(c, ...G([1, 0]), 3.5, 3.5, '40,20,8', .55); c.restore(); };
  const gehoern = (R, fern) => { const st = (K, W) => zHautUm(K.map(([a, b]) => [R[0] + a, R[1] + b]), W.map(w => [w / 2, w / 2]));
    const STANGE = [[0, 0], [-.6, -5], [-.9, -10], [-.5, -15], [.3, -19], [1.3, -21.5]], VS = [[-.6, -9.4], [1.5, -11.6], [3.9, -14.8]], HS = [[-.6, -14.4], [-2.3, -16.1], [-3.7, -18.6]];
    const T = [st(STANGE, [2.8, 2.5, 2.05, 1.65, 1.15, .45]), st(VS, [1.6, 1.05, .35]), st(HS, [1.3, .85, .3])];
    c.beginPath(); T.forEach(P => zPfad(c, P)); c.fillStyle = fern ? '#2a1b10' : zVerlauf(c, R[1], R[1] - 20, '#3a2614', '#4e3520', '#5e4229'); c.fill();
    c.save(); c.beginPath(); T.forEach(P => zPfad(c, P)); c.clip(); [[1.3, -21.5, 2.6], [3.9, -14.8, 1.9], [-3.7, -18.6, 1.7]].forEach(([a, b, r]) => zFleck(c, R[0] + a, R[1] + b, r, r, fern ? '150,135,110' : '240,230,205', fern ? .6 : 1)); c.restore(); /* blanke, helle Enden */
    if (fern) return; zInnenschatten(c, T, .7, 'rgba(255,230,190,.35)', .5, .2);
    c.fillStyle = '#3e2916'; for (let i = 0; i < 10; i++) { const t = i / 9, py = R[1] - 1.6 - t * 8, hw = 1.25 - t * .4, sx = i % 2 ? 1 : -1; c.beginPath(); c.arc(R[0] - .35 - t * .5 + sx * hw, py, .36 - t * .12, 0, 7); c.fill(); } /* Perlen: kleine Knoten am Rand der Stange */
    c.fillStyle = 'rgba(255,225,180,.22)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(R[0] - .9 + (i % 2) * .6, R[1] - 2.2 - i * 1.2, .22, 0, 7); c.fill(); }
    c.fillStyle = '#35220f'; c.beginPath(); c.ellipse(R[0], R[1] + .1, 1.9, .5, 0, 0, 7); c.fill(); c.beginPath(); for (let i = 0; i < 11; i++) { const w = i / 11 * 6.283, px = R[0] + Math.cos(w) * 1.9, py = R[1] + .1 + Math.sin(w) * .55; c.moveTo(px + .45, py); c.arc(px, py, .45, 0, 7); } c.fill(); /* Rose: Kranz aus Perlen am Rosenstock */ };
  // ---- abgewandte Seite: Lauscher, Gehörn, Läufe (dunkler) ----
  ohr(H(.6, .4), -.18, false); gehoern(plus2(H(4.6, -1.5), 1.3, .1), true);
  [[VF, RV], [HF, RH]].forEach(([K, R], j) => { const T = [zHautUm(K, R)]; if (j) T.push(sehne(6.3)); c.beginPath(); T.forEach(P => zPfad(c, P)); c.fillStyle = zVerlauf(c, -52, 0, '#6a3214', '#6b3a1e', '#5b3b26', '#4a3222'); c.fill(); zInnenschatten(c, T, 1.6, 'rgba(20,8,2,.75)', .8, 0); schale(K[K.length - 1], K[K.length - 2], true); });
  // ---- zugewandte Seite: Rumpf, Hals, Kopf und Läufe als eine Hautfläche ----
  const LAEUFE = [zHautUm(VN, RV), zHautUm(HN, RH), sehne(0)], TEILE = [RUMPF, KOPF, ...LAEUFE], alle = () => { c.beginPath(); TEILE.forEach(P => zPfad(c, P)); };
  alle(); c.fillStyle = zVerlauf(c, -98, -36, '#6e3312', '#83401a', '#a2501f', '#b05c28', '#b5642f'); c.fill();
  c.save(); c.beginPath(); zPfad(c, RUMPF); c.clip(); zFleck(c, 5, -40.5, 25, 8, '236,220,190', .9); zFleck(c, -13, -48.5, 6, 4, '236,220,190', .6); zFleck(c, 44.5, -66, 3.2, 11, '225,190,150', .32, .2); c.restore(); /* heller Bauch, Kehle etwas heller */
  c.save(); c.beginPath(); LAEUFE.forEach(P => zPfad(c, P)); c.clip(); c.fillStyle = zVerlauf(c, -44, 0, 'rgba(170,90,44,0)', '#a2603a', '#8f6446', '#7a5a42', '#6a4a33'); c.fillRect(-50, -46, 100, 46);
  c.strokeStyle = 'rgba(255,225,190,.2)'; c.lineWidth = .7; zLinie(c, [[28.4, -38], [28.4, -28], [28.8, -14], [29.2, -7]]); c.stroke(); zLinie(c, [[-31.8, -27], [-32.4, -16], [-31.8, -7]]); c.stroke(); c.restore(); /* Läufe: unten graubraun, Licht auf der Vorderkante */
  // Plastik: dunkler Rand am Umriss, Licht von oben links, Schatten unten rechts
  zInnenschatten(c, TEILE, 2.2, 'rgba(30,10,0,.55)'); zInnenschatten(c, TEILE, 3.5, 'rgba(25,8,0,.5)', -1.4, -1.6); zInnenschatten(c, TEILE, 3, 'rgba(255,215,170,.35)', 1.2, 1.6);
  c.save(); alle(); c.clip();
  zFleck(c, 29, -61, 8, 12, '255,205,160', .28, -.6); zFleck(c, -31, -61, 9, 12, '255,205,160', .28, .2); zFleck(c, 2, -70, 26, 3, '255,215,175', .22); zFleck(c, 34.5, -78, 4, 8, '255,205,160', .2, .9); zFleck(c, 39.5, -54, 4, 4.5, '255,210,165', .3); zFleck(c, 37, -50, 5, 2, '50,18,2', .18, -.5); zFleck(c, 6, -58, 10, 7, '255,210,170', .12); /* Wölbung von Schulter, Keule, Rücken, Hals */
  zFleck(c, -13.5, -64, 5, 6, '40,14,2', .12); zFleck(c, 21.5, -47, 4, 6, '40,14,2', .2); zFleck(c, -17.5, -52, 4, 4, '40,14,2', .28); zFleck(c, 33.5, -46, 4, 3, '40,14,2', .22); /* Hungergrube, Gurt hinter dem Ellenbogen, Kniefalte, unter dem Bug */
  const kontur = (P, a, w = 1.6) => { c.strokeStyle = `rgba(55,20,4,${a})`; c.lineWidth = w; zLinie(c, P); c.stroke(); c.lineWidth = w * .35; c.stroke(); }; /* Muskelränder nur als weiche Schattenkanten */
  zFleck(c, 21, -58, 3.5, 11, '50,18,2', .16, .15); zFleck(c, -18, -60, 3, 10, '50,18,2', .14, -.2); kontur([[-17.6, -60], [-16.6, -55], [-16.4, -50.5]], .08); /* Schattenkante hinter dem Armstrecker und vor der Keule (zum Knie) */
  if (s > 140) { const zf = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }; c.lineWidth = .22; /* kurzes Sommerhaar: feine Striche in Wuchsrichtung */
    for (let i = 0; i < 1400; i++) { const px = -42 + zf(i) * 96, py = -98 + zf(i + 7e3) * 96; let w = 2.75; if (py > -44) w = 1.62; else if (px > 32 && py < -58) w = 2.2 - (px - 32) * .01; else if (px < -28) w = 2.2;
      const l = .8 + zf(i + 3e3) * .7; c.strokeStyle = i % 3 ? 'rgba(60,22,4,.1)' : 'rgba(255,214,168,.1)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(w) * l, py + Math.sin(w) * l); c.stroke(); } }
  c.restore();
  // Spiegel: im Sommer klein, gelblichweiß, um den kurzen (nicht sichtbaren) Wedel
  c.save(); c.beginPath(); zPfad(c, RUMPF); c.clip(); c.beginPath(); zPfad(c, [[-35.8, -75], [-39.8, -71], [-41.8, -64], [-41.6, -57.5], [-40.2, -56.8], [-38.6, -61], [-37.4, -66.5], [-35, -71.6]]); c.fillStyle = zVerlauf(c, -75, -57, '#f3ead8', '#e8dcc2', '#d9c4a0'); c.fill(); c.restore();
  // Kopf: Stirn dunkler, Äser graubraun, schwarzer Nasenspiegel, weißer Fleck an der Oberlippe, weißer Kinnfleck, mandelförmiges Auge mit Lid
  c.save(); c.beginPath(); zPfad(c, KOPF); c.clip(); const gk = c.createLinearGradient(...H(2, 4), ...H(22, 4)); gk.addColorStop(0, 'rgba(110,50,18,0)'); gk.addColorStop(.45, 'rgba(118,70,44,.5)'); gk.addColorStop(1, 'rgba(105,80,64,.85)'); c.fillStyle = gk; c.fill();
  zFleck(c, ...H(6.5, .6), 4.5, 2.6, '45,20,6', .45, KW); zFleck(c, ...H(14, .9), 6, 1.3, '235,200,165', .3, KW); zFleck(c, ...H(9, 8.4), 5.5, 2.2, '40,16,4', .3, KW); zFleck(c, ...H(4, 6), 4, 4, '255,205,160', .15);
  c.beginPath(); zPfad(c, [H(16.4, 5.2), H(18.6, 4.4), H(20, 4.6), H(20.3, 5.7), H(19.2, 6.4), H(17, 6.4)]); c.fillStyle = 'rgba(232,224,210,.8)'; c.fill(); /* heller Fleck an der Oberlippe */
  c.strokeStyle = '#17100b'; c.lineWidth = .9; zLinie(c, [H(20.9, 4.9), H(20.6, 6), H(19.6, 6.9)]); c.stroke(); /* schwarzer Bartstreif vom Nasenspiegel zum Maulwinkel */
  c.beginPath(); zPfad(c, [H(15.4, 7.5), H(19, 7.3), H(20.2, 8.1), H(17.4, 9.4), H(14.4, 9)]); c.fillStyle = '#f4efe6'; c.fill(); c.restore(); /* weißer Kinnfleck */
  c.beginPath(); zPfad(c, [H(19.8, 1.8), H(21.2, 2), H(22.2, 3.2), H(22.1, 4.9), H(21, 5), H(20.4, 3.8), H(19.4, 2.8)]); c.fillStyle = '#100c0a'; c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(...H(21, 2.6), .6, .3, KW, 0, 7); c.fill(); /* Nasenspiegel */
  c.strokeStyle = '#1a100a'; c.lineWidth = .4; zLinie(c, [H(21.4, 6.4), H(19.4, 7), H(16.8, 7.25)]); c.stroke(); /* Maulspalte */
  c.save(); c.translate(...H(8.6, 2.3)); c.rotate(KW - .12); c.beginPath(); c.moveTo(-2, .15); c.quadraticCurveTo(-.3, -1.45, 1.9, -.15); c.quadraticCurveTo(.2, 1.1, -2, .15); c.closePath(); /* Auge ≈ 3,5 cm, mandelförmig */
  const ga = c.createRadialGradient(-.2, -.2, .1, 0, 0, 1.7); ga.addColorStop(0, '#4a2a16'); ga.addColorStop(.6, '#1c0e06'); ga.addColorStop(1, '#070302'); c.fillStyle = ga; c.fill(); c.strokeStyle = '#1a0c04'; c.lineWidth = .4; c.stroke();
  c.strokeStyle = 'rgba(225,190,150,.45)'; c.lineWidth = .3; c.beginPath(); c.moveTo(-2.2, .1); c.quadraticCurveTo(-.3, -1.85, 2.2, -.25); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-.5, -.45, .42, .2, -.3, 0, 7); c.fill(); c.restore(); /* Oberlid, Glanzlicht */
  c.strokeStyle = 'rgba(30,12,4,.5)'; c.lineWidth = .35; zLinie(c, [H(10.6, 3), H(11.6, 3.4), H(12.4, 4)]); c.stroke(); /* Voraugendrüse */
  ohr(H(1.2, -.2), -.62, true); gehoern(H(4.6, -1.5), false);
  [VN, HN].forEach(K => schale(K[K.length - 1], K[K.length - 2], false));
  c.strokeStyle = 'rgba(215,190,150,.3)'; c.lineWidth = .25; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-34 + i * .12, -23.2 + i * .25); c.quadraticCurveTo(-34.7, -21.5 + i * .2, -34.4 + i * .1, -19.6 + i * .15); } c.stroke(); /* Laufbürste (Haarbüschel über der Mittelfußdrüse) */
  c.restore(); }
const plus2 = (p, dx, dy) => [p[0] + dx, p[1] + dy];
// Neu 22. 11. 2026: Vögel, Raupe, Pflanzen und Pilze naturgetreu und plastisch (eigene Zeichnungen, ohne Vorlage abgepaust). Gezeichnet in Einheiten der Körperlänge:
// Ursprung = Mitte am Boden bzw. auf dem Ast, y nach oben negativ. Rundung über zRund (Innenschatten), Glanz und Schatten über zFleck – kein Weichzeichner.
const zRund = (c, b, a = .4, rgb = '30,18,8', n = 4) => { c.save(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = `rgba(${rgb},${a / n})`; for (let i = n; i >= 1; i--) { c.lineWidth = b * 2 * i / n; c.stroke(); } c.restore(); };
const zFleck = (c, x, y, rx, ry, rgb, a, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a * .45})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
const zAst = (c, x0, x1, y, d) => { // Ast mit Borke: oben Licht, unten Schatten, kurze Borkenrisse
  const g = c.createLinearGradient(0, y - d, 0, y + d); g.addColorStop(0, '#93714c'); g.addColorStop(.45, '#5e432a'); g.addColorStop(1, '#2c1d11'); c.fillStyle = g;
  c.beginPath(); c.moveTo(x0, y - d * .9); c.bezierCurveTo(x0 + .3, y - d * 1.25, x1 - .3, y - d * .7, x1, y - d * .75); c.lineTo(x1, y + d * .8); c.bezierCurveTo(x1 - .3, y + d, x0 + .3, y + d * .8, x0, y + d); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(20,12,6,.45)'; c.lineWidth = d * .13; c.beginPath(); for (let i = 0; i < 10; i++) { const xx = x0 + (x1 - x0) * (i + .3) / 10, yy = y - d * .45 + (i % 3) * d * .42; c.moveTo(xx, yy); c.lineTo(xx + .07, yy + d * .08); } c.stroke();
  c.strokeStyle = 'rgba(255,236,204,.28)'; c.lineWidth = d * .16; c.beginPath(); c.moveTo(x0 + .05, y - d * .66); c.bezierCurveTo(x0 + .3, y - d * .98, x1 - .3, y - d * .46, x1 - .05, y - d * .5); c.stroke(); };
function zMeise(c, x, y, s) { // Kohlmeise auf einem Zweig, Seitenansicht nach rechts, leicht schräg sitzend (Länge ≈ 14 cm, Schwanz ≈ 6 cm):
  // schwarzer Kopf mit weißer Wange und hellem Nackenfleck, schwarzes Brustband bis zum Bauch, gelbe Unterseite, grünlicher Rücken,
  // angelegter blaugrauer Flügel (Deckfedern, weiße Flügelbinde, Armschwingen mit hellen Säumen, Handschwingen bis zur Schwanzwurzel),
  // schmaler, leicht gekerbter graublauer Schwanz mit weißen Außenkanten, kleiner spitzer Schnabel, dünne graue Läufe (3 Zehen vorn, 1 hinten).
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  zAst(c, -.62, .62, .035, .035);
  // Schwanz: schmal, schräg nach hinten unten, Ende leicht gekerbt
  const schw = () => { c.beginPath(); c.moveTo(-.17, -.25); c.lineTo(-.47, -.06); c.lineTo(-.455, -.035); c.lineTo(-.47, -.012); c.lineTo(-.15, -.17); c.closePath(); };
  schw(); c.fillStyle = zVerlauf(c, -.25, -.01, '#6f8296', '#4b5d70'); c.fill();
  c.strokeStyle = 'rgba(30,40,52,.55)'; c.lineWidth = .005; c.beginPath(); c.moveTo(-.17, -.21); c.lineTo(-.46, -.036); c.stroke(); c.strokeStyle = '#eef1f4'; c.lineWidth = .01; c.beginPath(); c.moveTo(-.16, -.172); c.lineTo(-.465, -.016); c.stroke(); /* Mittellinie, weiße Außenfahne */
  // Läufe und Zehen
  c.strokeStyle = '#6b7684'; c.lineWidth = .014; c.beginPath(); c.moveTo(.02, -.11); c.lineTo(.0, -.004); c.moveTo(.07, -.12); c.lineTo(.065, -.004); c.stroke();
  c.lineWidth = .009; c.beginPath(); [.0, .065].forEach(fx => { [[.045, .012], [.05, .026], [.035, .034]].forEach(([dx, dy]) => { c.moveTo(fx, -.004); c.quadraticCurveTo(fx + dx * .7, -.01, fx + dx, dy); }); c.moveTo(fx, -.004); c.quadraticCurveTo(fx - .035, -.008, fx - .045, .016); }); c.stroke(); /* 3 Zehen vorn, 1 hinten */
  // Rumpf mit Kopf: kompakt, Brust nach vorn oben
  const koerper = () => { c.beginPath(); c.moveTo(.3, -.55); c.bezierCurveTo(.28, -.63, .18, -.66, .11, -.61); c.bezierCurveTo(.03, -.55, -.1, -.43, -.19, -.29); c.lineTo(-.2, -.24); c.bezierCurveTo(-.16, -.16, -.1, -.11, -.03, -.1); c.bezierCurveTo(.07, -.09, .16, -.15, .21, -.24); c.bezierCurveTo(.26, -.32, .27, -.42, .26, -.47); c.bezierCurveTo(.27, -.5, .29, -.52, .3, -.55); c.closePath(); };
  koerper(); c.fillStyle = zVerlauf(c, -.5, -.08, '#e9cf3a', '#f2d941', '#ecd76a', '#f2eac0'); c.fill();
  c.save(); koerper(); c.clip();
  c.beginPath(); c.moveTo(.16, -.7); c.lineTo(-.3, -.7); c.lineTo(-.3, -.22); c.bezierCurveTo(-.15, -.33, -.02, -.44, .14, -.5); c.closePath(); c.fillStyle = zVerlauf(c, -.66, -.25, '#8ea24e', '#6f8838', '#7a8a6a'); c.fill(); /* grünlicher Rücken, Bürzel graugrün */
  c.strokeStyle = '#141416'; c.lineWidth = .055; c.beginPath(); c.moveTo(.265, -.44); c.bezierCurveTo(.255, -.3, .18, -.16, .02, -.1); c.stroke(); /* schwarzes Brustband („Krawatte“) */
  zFleck(c, .12, -.3, .12, .1, '255,255,230', .35); c.restore();
  koerper(); zRund(c, .04, .4, '60,48,6');
  // angelegter Flügel
  const fl = () => { c.beginPath(); c.moveTo(.13, -.5); c.bezierCurveTo(.05, -.53, -.08, -.44, -.17, -.32); c.lineTo(-.24, -.215); c.lineTo(-.2, -.205); c.bezierCurveTo(-.1, -.24, .02, -.3, .1, -.38); c.bezierCurveTo(.14, -.42, .15, -.47, .13, -.5); c.closePath(); };
  fl(); c.fillStyle = zVerlauf(c, -.52, -.2, '#7d93ab', '#5a6f86', '#3c4d60'); c.fill(); c.save(); fl(); c.clip();
  c.fillStyle = '#4a5c70'; c.beginPath(); c.moveTo(-.02, -.34); c.lineTo(-.25, -.2); c.lineTo(-.06, -.26); c.closePath(); c.fill(); /* Handschwingen, dunkler */
  c.strokeStyle = 'rgba(214,226,236,.5)'; c.lineWidth = .005; c.beginPath(); for (let k = 0; k < 4; k++) { const t = k * .03; c.moveTo(.04 - t, -.4 + t * .5); c.quadraticCurveTo(-.04 - t, -.33 + t * .3, -.09 - t * 1.2, -.27 + t * .2); } c.stroke(); /* helle Säume der Armschwingen */
  c.strokeStyle = 'rgba(16,24,36,.5)'; c.lineWidth = .005; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-.04 - k * .025, -.3 + k * .012); c.lineTo(-.22 - k * .006, -.212 + k * .002); } c.stroke(); /* Federränder der Handschwingen */
  c.strokeStyle = '#f2f4f6'; c.lineWidth = .02; c.lineCap = 'butt'; c.beginPath(); c.moveTo(.01, -.46); c.quadraticCurveTo(.04, -.42, .05, -.36); c.stroke(); c.lineCap = 'round'; c.restore(); /* weiße Flügelbinde (Spitzen der großen Armdecken) */
  fl(); zRund(c, .02, .4, '10,16,26'); fl(); c.strokeStyle = 'rgba(16,24,36,.5)'; c.lineWidth = .006; c.stroke();
  // Kopf: schwarze Kappe, weiße Wange, schwarzer Kinnstreif als Rahmen der Wange, gelblichweißer Nackenfleck
  c.save(); koerper(); c.clip();
  c.beginPath(); c.moveTo(.31, -.56); c.bezierCurveTo(.29, -.66, .14, -.68, .08, -.58); c.bezierCurveTo(.07, -.52, .12, -.47, .2, -.45); c.bezierCurveTo(.24, -.44, .27, -.45, .3, -.5); c.closePath(); c.fillStyle = zVerlauf(c, -.67, -.45, '#2b2f38', '#121316', '#0b0b0d'); c.fill();
  c.fillStyle = 'rgba(240,236,200,.85)'; c.beginPath(); c.ellipse(.1, -.585, .025, .016, -.6, 0, 7); c.fill(); /* Nackenfleck */
  c.beginPath(); c.moveTo(.27, -.535); c.bezierCurveTo(.24, -.53, .17, -.54, .13, -.52); c.bezierCurveTo(.13, -.49, .18, -.47, .23, -.475); c.bezierCurveTo(.26, -.48, .27, -.5, .27, -.535); c.closePath(); c.fillStyle = zVerlauf(c, -.54, -.47, '#ffffff', '#dfe3e8'); c.fill(); /* weiße Wange */
  c.strokeStyle = '#111215'; c.lineWidth = .028; c.beginPath(); c.moveTo(.27, -.5); c.bezierCurveTo(.22, -.465, .15, -.47, .1, -.52); c.stroke(); /* schwarzer Streif unter der Wange: verbindet Kehle und Nacken */
  zFleck(c, .17, -.62, .07, .03, '120,130,150', .45); c.restore();
  // Schnabel: kurz, spitz, schwarz
  c.beginPath(); c.moveTo(.292, -.572); c.quadraticCurveTo(.325, -.562, .345, -.549); c.quadraticCurveTo(.322, -.538, .294, -.532); c.closePath(); c.fillStyle = '#1b1b1e'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .004; c.beginPath(); c.moveTo(.3, -.559); c.lineTo(.335, -.549); c.stroke();
  // Auge in der schwarzen Kappe: klein, mit grauem Lidrand
  c.fillStyle = '#000'; c.beginPath(); c.ellipse(.248, -.568, .012, .011, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,86,98,.9)'; c.lineWidth = .004; c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(.245, -.572, .004, .0025, -.4, 0, 7); c.fill();
  c.restore(); }
function zKauz(c, x, y, s) { // Waldkauz von vorn auf einem Ast: runder Kopf ohne Federohren geht ohne Hals in den kompakten Rumpf über, Gesichtsschleier mit dunklem Rand
  // und hellen „Augenbrauen“, dunkle Augen mit Lid, kleiner gelblicher Hakenschnabel, rindenfarbenes Gefieder (Schaftstriche mit Querbänderung), angelegte Flügel
  // mit hellen Flecken auf den Schulterfedern, befiederte Zehen mit dunklen Krallen am Ast.
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  const r = L.zufall(23);
  c.beginPath(); c.moveTo(-.1, -.04); c.lineTo(-.085, .17); c.quadraticCurveTo(0, .2, .085, .17); c.lineTo(.1, -.04); c.closePath(); c.fillStyle = zVerlauf(c, -.04, .19, '#6b4729', '#57391f'); c.fill();
  c.strokeStyle = 'rgba(214,180,130,.55)'; c.lineWidth = .014; c.beginPath(); [.07, .12, .16].forEach(d => { c.moveTo(-.09, d); c.quadraticCurveTo(0, d + .015, .09, d); }); c.stroke(); /* Schwanz hinter dem Ast, gebändert */
  zAst(c, -.62, .62, .03, .055);
  const umriss = () => { c.beginPath(); c.moveTo(0, -.96); c.bezierCurveTo(.17, -.96, .27, -.87, .27, -.73); c.bezierCurveTo(.27, -.65, .3, -.57, .3, -.47); c.bezierCurveTo(.31, -.3, .28, -.12, .2, -.035); c.bezierCurveTo(.12, .02, -.12, .02, -.2, -.035); c.bezierCurveTo(-.28, -.12, -.31, -.3, -.3, -.47); c.bezierCurveTo(-.3, -.57, -.27, -.65, -.27, -.73); c.bezierCurveTo(-.27, -.87, -.17, -.96, 0, -.96); c.closePath(); };
  umriss(); c.fillStyle = zVerlauf(c, -.96, .02, '#7a5230', '#946840', '#b08656', '#8f6640'); c.fill();
  // Unterseite: hell rahmfarben, mit dunklen Schaftstrichen und feinen Querbändern (rindenartig, unregelmäßig)
  c.save(); umriss(); c.clip(); zFleck(c, 0, -.27, .2, .3, '230,204,158', .85); zFleck(c, -.06, -.4, .1, .14, '250,236,205', .35);
  for (let i = 0; i < 95; i++) { const xx = (r() - .5) * .4, yy = -.53 + r() * .5, l = .035 + r() * .055; if (Math.abs(xx) > .19) continue;
    c.strokeStyle = `rgba(58,34,14,${.55 + r() * .3})`; c.lineWidth = .008 + r() * .006; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + (r() - .5) * .015, yy + l * .5, xx + (r() - .5) * .01, yy + l); c.stroke();
    c.strokeStyle = 'rgba(70,44,20,.4)'; c.lineWidth = .004; c.beginPath(); for (let q = .25; q < 1; q += .35) { c.moveTo(xx - .016, yy + l * q); c.lineTo(xx + .016, yy + l * q + .004); } c.stroke(); }
  c.restore();
  // angelegte Flügel an den Seiten
  [-1, 1].forEach(sx => { const fl = () => { c.beginPath(); c.moveTo(sx * .21, -.62); c.bezierCurveTo(sx * .31, -.56, sx * .325, -.3, sx * .27, -.12); c.bezierCurveTo(sx * .245, -.05, sx * .2, -.01, sx * .155, .0); c.bezierCurveTo(sx * .14, -.16, sx * .15, -.42, sx * .21, -.62); c.closePath(); };
    fl(); const gw = c.createLinearGradient(sx * .14, 0, sx * .32, 0); gw.addColorStop(0, '#8a5d34'); gw.addColorStop(1, '#5a391e'); c.fillStyle = gw; c.fill();
    c.save(); fl(); c.clip();
    for (let i = 0; i < 40; i++) { const xx = sx * (.15 + r() * .17), yy = -.6 + r() * .4; c.fillStyle = r() < .55 ? 'rgba(40,22,8,.5)' : 'rgba(214,180,130,.4)'; c.beginPath(); c.ellipse(xx, yy, .012, .02, sx * .3, 0, 7); c.fill(); } /* gesprenkelte Deckfedern */
    c.strokeStyle = 'rgba(222,192,140,.6)'; c.lineWidth = .012; c.beginPath(); for (let k = 0; k < 5; k++) { const yy = -.24 + k * .05; c.moveTo(sx * .15, yy + .03); c.quadraticCurveTo(sx * .22, yy, sx * .31, yy - .02); } c.stroke(); /* gebänderte Schwungfedern */
    c.strokeStyle = 'rgba(30,16,6,.45)'; c.lineWidth = .006; c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(sx * (.2 + k * .025), -.3); c.quadraticCurveTo(sx * (.19 + k * .028), -.12, sx * (.165 + k * .02), -.01); } c.stroke(); c.restore(); /* Federränder */
    c.fillStyle = 'rgba(246,236,214,.9)'; [[.215, -.52], [.205, -.46], [.2, -.4], [.205, -.34]].forEach(([px, py], k) => { c.beginPath(); c.ellipse(sx * px, py, .015 - k * .001, .011, sx * .5, 0, 7); c.fill(); }); /* helle Flecken auf den Schulterfedern */
    fl(); zRund(c, .025, .35); });
  umriss(); zRund(c, .06, .45);
  // Scheitel: gestrichelt, Mittelstreif dunkler
  c.save(); umriss(); c.clip(); for (let i = 0; i < 55; i++) { const xx = (r() - .5) * .5, yy = -.95 + r() * .18; c.fillStyle = r() < .6 ? 'rgba(48,28,12,.5)' : 'rgba(220,190,140,.45)'; c.beginPath(); c.ellipse(xx, yy, .008, .018, xx * 1.5, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(50,30,14,.5)'; c.lineWidth = .03; c.beginPath(); c.moveTo(0, -.96); c.lineTo(0, -.84); c.stroke(); c.restore();
  // Gesichtsschleier: zwei runde Federkränze um die Augen, dunkler Rand, feine strahlige Federn
  const schleier = () => { c.beginPath(); c.moveTo(0, -.84); c.bezierCurveTo(.05, -.9, .21, -.9, .24, -.75); c.bezierCurveTo(.26, -.63, .19, -.535, .085, -.53); c.quadraticCurveTo(.03, -.53, 0, -.565); c.quadraticCurveTo(-.03, -.53, -.085, -.53); c.bezierCurveTo(-.19, -.535, -.26, -.63, -.24, -.75); c.bezierCurveTo(-.21, -.9, -.05, -.9, 0, -.84); c.closePath(); };
  schleier(); const gs = c.createLinearGradient(0, -.9, 0, -.53); gs.addColorStop(0, '#b8946a'); gs.addColorStop(.5, '#c9a87e'); gs.addColorStop(1, '#a98760'); c.fillStyle = gs; c.fill();
  c.save(); schleier(); c.clip(); [-1, 1].forEach(sx => { const ax = sx * .1, ay = -.715;
    c.strokeStyle = 'rgba(96,64,34,.32)'; c.lineWidth = .005; c.beginPath(); for (let k = 0; k < 36; k++) { const a = k / 36 * 6.283; c.moveTo(ax + Math.cos(a) * .07, ay + Math.sin(a) * .066); c.lineTo(ax + Math.cos(a) * .16, ay + Math.sin(a) * .15); } c.stroke();
    c.strokeStyle = 'rgba(90,58,28,.3)'; c.lineWidth = .007; [.095, .125].forEach(q => { c.beginPath(); c.ellipse(ax, ay, q, q * .95, 0, 0, 7); c.stroke(); }); }); c.restore(); /* konzentrische Ringe und strahlige Federn */
  schleier(); c.strokeStyle = '#4a2c14'; c.lineWidth = .02; c.stroke(); c.strokeStyle = 'rgba(232,210,170,.45)'; c.lineWidth = .008; c.beginPath(); c.moveTo(-.235, -.79); c.bezierCurveTo(-.2, -.905, -.05, -.905, 0, -.855); c.bezierCurveTo(.05, -.905, .2, -.905, .235, -.79); c.stroke(); /* Schleierrand */
  // helle „Augenbrauen“ und Bartfedern: bilden mit dem Schnabel ein liegendes X
  c.strokeStyle = 'rgba(238,222,190,.75)'; c.lineWidth = .016; c.beginPath(); [-1, 1].forEach(sx => { c.moveTo(sx * .012, -.65); c.bezierCurveTo(sx * .02, -.73, sx * .05, -.775, sx * .13, -.785); }); c.stroke();
  // Augen: dunkelbraun, fast schwarz, mit Lidrand; das Oberlid deckt einen Teil der Iris
  [-1, 1].forEach(sx => { const ax = sx * .1, ay = -.715;
    c.fillStyle = '#3b2716'; c.beginPath(); c.ellipse(ax, ay, .06, .056, 0, 0, 7); c.fill();
    const ga = c.createRadialGradient(ax - .012, ay - .01, .004, ax, ay, .05); ga.addColorStop(0, '#3d2716'); ga.addColorStop(.7, '#120a05'); ga.addColorStop(1, '#050302'); c.fillStyle = ga; c.beginPath(); c.ellipse(ax, ay, .048, .046, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(ax, ay, .049, .047, 0, 0, 7); c.clip(); c.fillStyle = '#5e4630'; c.beginPath(); c.ellipse(ax, ay - .06, .07, .042, 0, 0, 7); c.fill(); c.restore();
    c.strokeStyle = 'rgba(20,12,6,.9)'; c.lineWidth = .008; c.beginPath(); c.moveTo(ax - .046, ay - .012); c.quadraticCurveTo(ax, ay - .03, ax + .046, ay - .012); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(ax - sx * .01 - .006, ay - .006, .01, .006, -.4, 0, 7); c.fill(); });
  // Hakenschnabel: klein, gelblich-hornfarben, an der Basis von Borstenfedern bedeckt
  c.beginPath(); c.moveTo(-.022, -.655); c.quadraticCurveTo(0, -.672, .022, -.655); c.quadraticCurveTo(.02, -.605, 0, -.575); c.quadraticCurveTo(-.02, -.605, -.022, -.655); c.closePath(); const gb = c.createLinearGradient(-.022, 0, .022, 0); gb.addColorStop(0, '#efdc9a'); gb.addColorStop(1, '#a8904a'); c.fillStyle = gb; c.fill(); c.strokeStyle = 'rgba(70,50,20,.55)'; c.lineWidth = .005; c.stroke();
  c.strokeStyle = 'rgba(240,226,196,.8)'; c.lineWidth = .006; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(k * .007, -.68); c.lineTo(k * .011, -.645); } c.stroke();
  // befiederte Zehen (zwei nach vorn sichtbar) mit dunklen, gebogenen Krallen über dem Ast
  [-.085, .085].forEach(fx => { [-.024, .024].forEach(d => { c.fillStyle = zVerlauf(c, -.05, .03, '#e0cba6', '#c6ac84'); c.beginPath(); c.ellipse(fx + d, -.006, .02, .036, d * 4, 0, 7); c.fill(); });
    c.strokeStyle = '#2a2420'; c.lineWidth = .011; c.beginPath(); [-.024, .024].forEach(d => { c.moveTo(fx + d * 1.1, .024); c.quadraticCurveTo(fx + d * 1.25, .052, fx + d * 1.05, .072); }); c.stroke(); });
  c.save(); umriss(); c.clip(); c.strokeStyle = 'rgba(230,206,160,.7)'; c.lineWidth = .012; c.beginPath(); for (let k = 0; k < 9; k++) { const xx = -.16 + k * .04; c.moveTo(xx, -.07); c.quadraticCurveTo(xx + .005, -.035, xx - .004, -.012); } c.stroke(); c.restore(); /* Bauchfedern über den Läufen */
  c.restore(); }
function zRaupe(c, x, y, s, ph) { // Raupe des Eichenwicklers auf einem Eichenblatt (Stieleiche: gebuchteter Rand)
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  const hw = (t, k) => Math.pow(Math.sin(t * Math.PI), .6) * k * (.66 + .34 * Math.pow(Math.abs(Math.sin(t * Math.PI * 3.5)), .55));
  const blatt = () => { c.beginPath(); c.moveTo(-.6, .03); for (let i = 0; i <= 54; i++) { const t = i / 54; c.lineTo(-.6 + t * 1.2, .03 - hw(t, .25)); } for (let i = 54; i >= 0; i--) { const t = i / 54; c.lineTo(-.6 + t * 1.2, .03 + hw(t, .15)); } c.closePath(); };
  zFleck(c, 0, .12, .6, .09, '0,0,0', .3);
  blatt(); const gb = c.createLinearGradient(0, -.22, 0, .18); gb.addColorStop(0, '#79b040'); gb.addColorStop(.55, '#55902c'); gb.addColorStop(1, '#346a1c'); c.fillStyle = gb; c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(214,236,160,.6)'; c.lineWidth = .012; c.beginPath(); c.moveTo(-.6, .03); c.lineTo(.58, .03); c.stroke(); c.lineWidth = .007; c.beginPath(); for (let k = 0; k < 4; k++) { const xx = -.6 + Math.min(.97, (k + .5) / 3.5) * 1.2; c.moveTo(xx - .06, .03); c.quadraticCurveTo(xx - .02, -.06, xx, .03 - hw(Math.min(.97, (k + .5) / 3.5), .22)); c.moveTo(xx - .06, .03); c.quadraticCurveTo(xx - .02, .08, xx, .03 + hw(Math.min(.97, (k + .5) / 3.5), .13)); } c.stroke();
  c.fillStyle = 'rgba(20,40,10,.9)'; c.beginPath(); c.ellipse(.36, .1, .05, .035, .3, 0, 7); c.fill(); /* Fraßloch */ zFleck(c, -.2, -.1, .3, .05, '255,255,220', .3); c.restore();
  blatt(); zRund(c, .03, .35, '10,30,6'); blatt(); c.strokeStyle = 'rgba(20,50,10,.6)'; c.lineWidth = .008; c.stroke();
  // Raupe: Segmente als kleine Kugeln, schwarze Punktwarzen mit Härchen, drei Paar Brustbeine, Bauchfüße (Nachschieber)
  // Körper als durchgehender, runder Schlauch (Licht von oben), Segmentgrenzen als feine Ringfurchen; Punktwarzen in Längsreihen – keine Gesichter
  const P = []; for (let i = 0; i < 11; i++) { const xx = -.42 + i * .082, hb = Math.max(0, Math.sin(ph * 2 - i * .7)) * .045; P.push([xx, -.062 - hb]); }
  P.forEach(([xx, yy], i) => { if (i === 0 || (i >= 3 && i <= 6)) { c.fillStyle = '#5d8a30'; c.beginPath(); c.ellipse(xx, yy + .058, .02, .022, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(20,30,10,.5)'; c.fillRect(xx - .016, yy + .074, .032, .006); } /* Bauchfüße mit Hakenkranz */
    if (i >= 8) { c.strokeStyle = '#2a2014'; c.lineWidth = .012; c.beginPath(); c.moveTo(xx, yy + .045); c.lineTo(xx + .014, yy + .078); c.stroke(); } }); /* Brustbeine */
  const zug = () => { c.beginPath(); c.moveTo(P[0][0] - .02, P[0][1]); P.forEach(([xx, yy], i) => { if (i) { const [ax, ay] = P[i - 1]; c.quadraticCurveTo(ax, ay, (ax + xx) / 2, (ay + yy) / 2); } }); c.lineTo(P[10][0] + .03, P[10][1]); };
  c.lineCap = 'round'; zug(); c.strokeStyle = '#3f6a1e'; c.lineWidth = .14; c.stroke(); zug(); c.strokeStyle = '#7fae44'; c.lineWidth = .118; c.stroke();
  c.save(); c.translate(0, -.022); zug(); c.strokeStyle = '#a9cf6a'; c.lineWidth = .06; c.stroke(); c.translate(0, -.008); zug(); c.strokeStyle = 'rgba(226,242,180,.55)'; c.lineWidth = .022; c.stroke(); c.restore(); /* Rundung: oben Licht */
  c.save(); c.translate(0, .036); zug(); c.strokeStyle = 'rgba(40,70,18,.45)'; c.lineWidth = .03; c.stroke(); c.translate(0, -.01); zug(); c.strokeStyle = 'rgba(236,240,190,.5)'; c.lineWidth = .009; c.stroke(); c.restore(); /* Schattenseite unten, helle Seitenlinie */
  c.strokeStyle = 'rgba(40,66,16,.4)'; c.lineWidth = .006; P.forEach(([xx, yy], i) => { if (i && i < 10) { const mx = (xx + P[i - 1][0]) / 2, my = (yy + P[i - 1][1]) / 2; c.beginPath(); c.moveTo(mx + .006, my - .056); c.quadraticCurveTo(mx - .012, my, mx + .006, my + .056); c.stroke(); } }); /* Segmentfurchen */
  c.fillStyle = '#1c1a12'; P.forEach(([xx, yy], i) => { if (i < 10) [[-.04], [.012]].forEach(([dy]) => { c.beginPath(); c.arc(xx + .004, yy + dy, .0065, 0, 7); c.fill(); }); }); /* Punktwarzen: Rücken- und Seitenreihe */
  c.strokeStyle = 'rgba(30,30,20,.4)'; c.lineWidth = .003; c.beginPath(); P.forEach(([xx, yy], i) => { if (i < 10) { c.moveTo(xx + .004, yy - .046); c.lineTo(xx - .004, yy - .09); } }); c.stroke(); /* einzelne Borsten */  const kx = .5, ky = -.07 - Math.max(0, Math.sin(ph * 2 - 7.7)) * .045, gk = c.createRadialGradient(kx - .02, ky - .025, .004, kx, ky, .06); gk.addColorStop(0, '#6a4a30'); gk.addColorStop(.5, '#2a1a10'); gk.addColorStop(1, '#0e0906'); c.fillStyle = gk; c.beginPath(); c.arc(kx, ky, .056, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(kx - .018, ky - .024, .012, .008, -.6, 0, 7); c.fill(); c.strokeStyle = '#0e0906'; c.lineWidth = .008; c.beginPath(); c.moveTo(kx + .04, ky + .03); c.lineTo(kx + .062, ky + .05); c.stroke(); /* Kopfkapsel mit Mundwerkzeugen */
  c.restore(); }
function zGraeser(c, x, y, s, ph) { // Grasbüschel: Halme als spitz zulaufende Blätter, Rispen mit Ährchen
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  zFleck(c, 0, .01, .5, .07, '0,0,0', .32); c.fillStyle = '#4a3a22'; c.beginPath(); c.ellipse(0, .015, .36, .04, 0, 0, 7); c.fill();
  const halm = (bx, h, neig, w, f0, f1) => { const tx = bx + neig, g = c.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.beginPath(); c.moveTo(bx - w, 0); c.quadraticCurveTo(bx - w + neig * .25, -h * .6, tx, -h); c.quadraticCurveTo(bx + w + neig * .35, -h * .55, bx + w, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(230,250,190,.35)'; c.lineWidth = w * .3; c.beginPath(); c.moveTo(bx, 0); c.quadraticCurveTo(bx + neig * .3, -h * .58, tx, -h * .97); c.stroke(); };
  for (let i = 0; i < 9; i++) { const bx = -.28 + i * .07, h = .5 + ((i * 37) % 10) / 20, neig = ((i * 53) % 9 - 4) * .085 + Math.sin(ph + i) * .02; halm(bx, h, neig, .028, '#234a12', '#4f8a2a'); } /* hintere Halme dunkel */
  [[-.12, .98, -.16], [.1, 1.05, .12], [.25, .84, .22]].forEach(([bx, h, n0], j) => { const n = n0 + Math.sin(ph * 1.2 + j) * .025; c.strokeStyle = '#a8a658'; c.lineWidth = .014; c.beginPath(); c.moveTo(bx, 0); c.quadraticCurveTo(bx + n * .3, -h * .6, bx + n, -h); c.stroke();
    for (let k = 0; k < 7; k++) { const q = 1 - k * .055, px = bx + n * q * q, py = -h * q, se = k % 2 ? 1 : -1; c.strokeStyle = '#a8a658'; c.lineWidth = .006; c.beginPath(); c.moveTo(px, py); c.lineTo(px + se * .05, py - .02); c.stroke();
      const g = c.createLinearGradient(0, py - .05, 0, py + .01); g.addColorStop(0, '#e6d79a'); g.addColorStop(1, '#a8904a'); c.fillStyle = g; c.beginPath(); c.ellipse(px + se * .055, py - .028, .014, .028, se * .5, 0, 7); c.fill(); } }); /* Rispen mit Ährchen */
  for (let i = 0; i < 10; i++) { const bx = -.31 + i * .068, h = .42 + ((i * 29) % 10) / 24, neig = ((i * 31) % 9 - 4) * .1 + Math.sin(ph * 1.1 + i * 1.7) * .025; halm(bx, h, neig, .03, '#3d7a1e', i % 3 ? '#86c046' : '#a4d45e'); } /* vordere Halme hell */
  c.restore(); }
// Stieleiche (Quercus robur) als Einzelbaum: kurzer, knorriger Stamm mit tief längsrissiger Borke, der sich früh in wenige dicke, gewinkelte Hauptäste teilt;
// breite, unregelmäßige, lichte Krone aus mehreren Teilkronen, jede aus vielen kleinen gelappten Blättern in Büscheln an den Zweigenden (Licht von oben links).
// Maßstab: Einheit = Baumhöhe ≈ 15–20 m; die Blätter sind dafür schon vergrößert, Eicheln werden nur in der großen Ansicht angedeutet.
// Das Bild wird einmal je Größe in eine eigene Fläche gezeichnet und danach nur noch kopiert (das Nahrungsnetz zeichnet jedes Bild neu).
const EICHE_BLATT = (() => { const p = new Path2D(), n = 26, o = [], u = []; /* Eichenblatt der Länge 1: kurzer Stiel, verkehrt-eiförmig, je Seite 4–5 runde Lappen mit tiefen Buchten */
  for (let i = 0; i <= n; i++) { const t = i / n, br = .36 * Math.pow(Math.sin(Math.PI * Math.min(1, .04 + t * .97)), .8) * (.35 + .65 * t ** .4) * (.5 + .5 * Math.abs(Math.sin(t * Math.PI * 4.6 + .3))); o.push([.1 + t * .9, -br]); u.push([.1 + t * .9, br * .95]); }
  p.moveTo(0, 0); p.lineTo(.1, -.03); o.forEach(q => p.lineTo(q[0], q[1])); u.reverse().forEach(q => p.lineTo(q[0], q[1])); p.lineTo(.1, .03); p.closePath(); return p; })();
const zEicheBilder = new Map();
function zEiche(c, x, y, s) {
  const T = c.getTransform(), k = Math.max(10, Math.round(Math.hypot(T.a, T.b) * s)); let bild = zEicheBilder.get(k);
  if (!bild) { bild = document.createElement('canvas'); bild.width = Math.ceil(k * 1.5); bild.height = Math.ceil(k * 1.3); const g = bild.getContext('2d'); g.translate(bild.width / 2, k * 1.2); g.scale(k, k); zEicheMalen(g, k);
    if (zEicheBilder.size > 8) zEicheBilder.delete(zEicheBilder.keys().next().value); zEicheBilder.set(k, bild); }
  c.save(); c.translate(x, y); c.scale(s / k, s / k); c.drawImage(bild, -bild.width / 2, -k * 1.2); c.restore(); }
function zEicheMalen(c, k) { // k = Pixel je Einheit (steuert den Detailgrad)
  let sd = 20261125; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  c.lineCap = 'round'; c.lineJoin = 'round';
  zFleck(c, .02, .005, .62, .055, '0,0,0', .45);
  // ---- Astgerüst: vier Hauptäste (geknickt, weit ausladend), daran Seitenäste und Zweige ----
  const HAUPT = [[[-.02, -.27], [-.12, -.32], [-.22, -.35], [-.31, -.42], [-.4, -.46], [-.48, -.55]], [[-.02, -.31], [-.07, -.42], [-.14, -.51], [-.16, -.62], [-.23, -.73], [-.25, -.84]],
    [[.01, -.32], [.05, -.44], [.035, -.56], [.09, -.68], [.075, -.8], [.11, -.92]], [[.03, -.28], [.13, -.34], [.2, -.44], [.3, -.49], [.38, -.58], [.47, -.63]]];
  const AESTE = HAUPT.map((P, i) => ({ P, d0: [.064, .07, .068, .062][i], d1: .014 }));
  const TEIL = [[-.02, -.74, .21, .16, 1], [.22, -.66, .15, .12, 1], [-.28, -.57, .13, .1, 1], [-.48, -.6, .15, .13, 0], [-.35, -.76, .2, .17, 0], [-.15, -.91, .21, .16, 0], [.08, -.98, .22, .15, 0], [.31, -.86, .21, .17, 0], [.47, -.67, .16, .14, 0]];
  const inKrone = (px, py, f = 1) => TEIL.some(([tx, ty, rx, ry]) => ((px - tx) / (rx * f)) ** 2 + ((py - ty) / (ry * f)) ** 2 < 1), SPITZEN = [];
  const zweig = (x0, y0, w0, l, d, tiefe) => { let P; for (let v = 0; v < 5; v++, l *= .72) { let px = x0, py = y0, ww = w0; P = [[px, py]]; /* Zweige enden in der Krone: zu lange werden gekürzt */
      for (let i = 0; i < 2; i++) { ww += (rnd() - .5) * .9; ww = Math.max(-1.6, Math.min(1.6, ww)); px += Math.sin(ww) * l / 2; py -= Math.cos(ww) * l / 2; P.push([px, py, ww]); } if (inKrone(px, py, .95)) break; P = null; }
    if (!P) return; const [px, py, ww] = P[2]; AESTE.push({ P, d0: d, d1: d * .7 }); if (tiefe < 2) for (let j = 0; j < 2; j++) zweig(px, py, ww + (j ? .5 : -.5) + (rnd() - .5) * .4, l * .7, d * .62, tiefe + 1); else SPITZEN.push([px, py]); };
  HAUPT.forEach(P => { for (let i = 1; i < P.length - 1; i++) { const [a, b] = P[i], [c2, d2] = P[i + 1], w = Math.atan2(c2 - a, -(d2 - b)); zweig(a, b, w + (i % 2 ? .9 : -.9) * (.8 + rnd() * .4), .12 + rnd() * .05, .022 - i * .002, i > 2 ? 1 : 0); }
    const [a, b] = P[P.length - 1], [c2, d2] = P[P.length - 2], w = Math.atan2(a - c2, -(b - d2)); zweig(a, b, w - .3, .13, .018, 0); zweig(a, b, w + .4, .12, .016, 0); });
  // ---- Teilkronen (wolkig, unregelmäßig) und Blattbüschel darin; Lücken lassen Äste und Himmel durchscheinen ----
  const BUESCHEL = []; TEIL.forEach(([tx, ty, rx, ry, hinten], ti) => { const g = .058; for (let yy = ty - ry; yy <= ty + ry; yy += g * .8) for (let xx = tx - rx; xx <= tx + rx; xx += g) { const bx = xx + (rnd() - .5) * g * .8, by = yy + (rnd() - .5) * g * .6, q = ((bx - tx) / rx) ** 2 + ((by - ty) / ry) ** 2;
    if (q > 1.05 || rnd() < .17) continue; const licht = -(bx - tx) / rx * .3 - (by - ty) / ry * .42; BUESCHEL.push({ x: bx, y: by, r: .04 + rnd() * .022, t: .5 + licht + (hinten ? -.28 : 0) + (q > .6 ? .04 : -.06), hinten, ti }); } });
  SPITZEN.forEach(([px, py]) => { if (!BUESCHEL.some(b => Math.hypot(b.x - px, b.y - py) < .035)) { const ti = TEIL.findIndex(([tx, ty, rx, ry]) => ((px - tx) / rx) ** 2 + ((py - ty) / ry) ** 2 < 1.1), [tx, ty, rx, ry, hn] = TEIL[Math.max(0, ti)]; BUESCHEL.push({ x: px, y: py, r: .035 + rnd() * .015, t: .5 - (px - tx) / rx * .3 - (py - ty) / ry * .42 + (hn ? -.28 : 0), hinten: !!hn, ti }); } }); /* jedes Zweigende trägt ein Büschel */
  const FARBEN = [[16, 36, 12], [32, 62, 20], [56, 96, 32], [94, 138, 54], [150, 186, 96]];
  const farbe = t => { t = Math.max(0, Math.min(.999, t)) * (FARBEN.length - 1); const i = Math.floor(t), f = t - i, a = FARBEN[i], b = FARBEN[i + 1]; return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`; };
  const nBlatt = k < 160 ? 70 : 180;
  const bueschel = ({ x: cx, y: cy, r, t: t0 }) => { const L = [], n = Math.round(10 + r * nBlatt);
    for (let i = 0; i < n; i++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * r, lx = cx + Math.cos(a) * rr * 1.15, ly = cy + Math.sin(a) * rr * .85, t = t0 - (lx - cx) / r * .16 - (ly - cy) / r * .26 + (rnd() - .5) * .26; L.push([lx, ly, a + (rnd() - .5) * 1.3, .018 + rnd() * .009, t]); }
    for (let i = 0; i < n * .35; i++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * r * .8; L.push([cx + r * .08 + Math.cos(a) * rr * 1.1, cy + r * .1 + Math.sin(a) * rr * .8, a, .024 + rnd() * .008, t0 - .45 - rnd() * .1]); } /* dunkle Blätter im Inneren des Büschels */
    L.sort((p, q) => p[4] - q[4]).forEach(([lx, ly, w, l, t]) => { c.save(); c.translate(lx, ly); c.rotate(w); c.scale(l, l); c.fillStyle = farbe(t); c.fill(EICHE_BLATT); if (k > 260 && t > .5) { c.strokeStyle = 'rgba(20,45,12,.45)'; c.lineWidth = .05; c.stroke(EICHE_BLATT); } c.restore(); }); };
  const sortiert = B => B.sort((p, q) => p.t - q.t);
  sortiert(BUESCHEL.filter(b => b.hinten)).forEach(bueschel);
  // ---- Äste und Stamm als eine Holzfläche mit Borke ----
  const HOLZ = AESTE.map(({ P, d0, d1 }) => zHautUm(P, P.map((p, i) => { const d = (d0 + (d1 - d0) * i / (P.length - 1)) / 2; return [d, d]; })));
  const STAMM = zUmlauf([[-.2, 0], [-.125, -.016], [-.088, -.06], [-.082, -.12], [-.068, -.17], [-.078, -.22], [-.08, -.26], [-.1, -.29], [-.05, -.33], [.04, -.34], [.09, -.3], [.07, -.25], [.062, -.2], [.074, -.14], [.066, -.09], [.085, -.05], [.13, -.014], [.2, 0]]); /* knorrig: leichte Beulen */
  const HZ = [STAMM, ...HOLZ.slice(0, 4)]; /* Stamm und Hauptäste als eine Fläche */
  HOLZ.slice(4).forEach(U => { c.beginPath(); zPfad(c, U); c.fillStyle = '#3d2f23'; c.fill(); });
  c.beginPath(); HZ.forEach(P => zPfad(c, P)); const bg = c.createLinearGradient(-.12, 0, .12, 0); bg.addColorStop(0, '#8b765e'); bg.addColorStop(.35, '#655140'); bg.addColorStop(.7, '#45362a'); bg.addColorStop(1, '#2a1f16'); c.fillStyle = bg; c.fill();
  zInnenschatten(c, HZ, .02, 'rgba(15,8,3,.6)', -.008, -.006); zInnenschatten(c, HZ, .015, 'rgba(230,205,165,.3)', .006, .008);
  c.save(); c.beginPath(); HZ.forEach(P => zPfad(c, P)); c.clip(); c.fillStyle = zVerlauf(c, -.33, -.62, 'rgba(12,8,4,0)', 'rgba(12,8,4,.45)', 'rgba(12,8,4,.65)'); c.fillRect(-.7, -1.2, 1.4, .9); c.restore(); /* im Schatten der Krone dunkler */
  c.save(); c.beginPath(); HZ.forEach(P => zPfad(c, P)); c.clip(); /* Borke: tiefe Längsrisse, dazwischen helle Leisten, kurze Querrisse */
  c.save(); c.beginPath(); zPfad(c, STAMM); c.clip(); /* Borke: tiefe, unterbrochene Längsfurchen verschiedener Breite; wo sie enden, laufen die Leisten zu langen Platten zusammen */
  const spreiz = (x, yy) => x * (yy > -.07 ? 1 + .55 * (1 + yy / .07) : 1);
  for (let i = 0; i < 18; i++) { const bx = -.122 + i * .0144 + (rnd() - .5) * .005; let yy = .004 - rnd() * .02; while (yy > -.3) { const l = .05 + rnd() * .08, P = []; let dx = (rnd() - .5) * .004; for (let t = 0; t <= 4; t++) { const y2 = yy - l * t / 4; dx = dx * .7 + (rnd() - .5) * .004; P.push([spreiz(bx, y2) + dx, y2]); }
      const al = Math.max(0, Math.min(1, (yy - l + .32) / .07)), w = .003 + rnd() * .0045; if (al > 0) { c.strokeStyle = `rgba(14,8,4,${.25 * al})`; c.lineWidth = w * 2.4; zLinie(c, P); c.stroke(); c.strokeStyle = `rgba(14,8,4,${.75 * al})`; c.lineWidth = w; c.stroke();
        c.strokeStyle = `rgba(235,212,175,${(bx < 0 ? .2 : .07) * al})`; c.lineWidth = .003; zLinie(c, P.map(([a, b]) => [a + w * .9 + .002, b])); c.stroke(); } /* Furche, rechts daneben die angestrahlte Kante der Leiste */
      yy -= l + .012 + rnd() * .025; } }
  c.restore();
  HAUPT.forEach((P, j) => { const d = AESTE[j].d0; c.strokeStyle = 'rgba(18,10,5,.25)'; c.lineWidth = .004; zLinie(c, P.map(([a, b], i) => { const n = P.length - 1, q = einhP(P[Math.max(0, i - 1)], P[Math.min(n, i + 1)]), dd = d * (1 - i / n * .7); return [a - q[1] * dd * .1, b + q[0] * dd * .1]; })); c.stroke();
    c.strokeStyle = 'rgba(215,190,150,.2)'; c.lineWidth = d * .2; zLinie(c, P.slice(0, 4).map(([a, b], i) => [a - d * .1 * (1 - i / 6), b - d * .25 * (1 - i / 6)])); c.stroke(); }); /* Riss und Licht auf den Hauptästen */
  if (k > 200) { zFleck(c, -.02, -.19, .045, .03, '30,20,12', .45); c.fillStyle = 'rgba(20,12,6,.7)'; c.beginPath(); c.ellipse(-.02, -.19, .011, .017, 0, 0, 7); c.fill(); } c.restore(); /* Astnarbe (nur in der großen Ansicht) */
  sortiert(BUESCHEL.filter(b => !b.hinten)).forEach(bueschel);
  // Eicheln: nur angedeutet (maßstäblich winzig, im Sommer grün), paarweise an Stielen unter einigen Büscheln
  if (k > 300) BUESCHEL.filter((b, i) => !b.hinten && i % 11 === 5).forEach(({ x: cx, y: cy, r }) => { const ax = cx + r * .15, ay = cy + r * .45; c.strokeStyle = 'rgba(80,95,40,.8)'; c.lineWidth = .002; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + .001, ay + .009); c.stroke();
    [-1, 1].forEach(sx => { const ex = ax + sx * .0035, ey = ay + .011; c.fillStyle = '#8f8a3c'; c.beginPath(); c.ellipse(ex, ey + .003, .0026, .0045, 0, 0, 7); c.fill(); c.fillStyle = '#5e5530'; c.beginPath(); c.ellipse(ex, ey, .003, .0022, 0, 0, 7); c.fill(); }); });
}
const einhP = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
function zPilz(c, x, y, s) { // Destruenten: Steinpilze im toten Laub mit Pilzgeflecht (Myzel), dazu Bakterien (stark vergrößert angedeutet)
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  zFleck(c, 0, .04, .6, .09, '0,0,0', .4);
  [[-.3, .03, .2, .06, -.1, '#7a4e24', '#5a3818'], [.02, .05, .26, .065, .08, '#8f6230', '#5f4020'], [.3, .02, .19, .055, .25, '#b07c3c', '#74501f'], [-.1, .0, .15, .045, -.3, '#9a6c34', '#6a4a22']].forEach(([a, b, rx, ry, w, f0, f1]) => { c.save(); c.translate(a, b); c.rotate(w); const g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, f0); g.addColorStop(1, f1); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 30; i++) { const q = i / 30 * 6.283, rr = 1 + .16 * Math.sin(q * 5); i ? c.lineTo(Math.cos(q) * rx * rr, Math.sin(q) * ry * rr) : c.moveTo(Math.cos(q) * rx * rr, Math.sin(q) * ry * rr); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,24,10,.5)'; c.lineWidth = .006; c.beginPath(); c.moveTo(-rx * .9, 0); c.lineTo(rx * .9, 0); c.stroke(); c.restore(); }); /* totes Eichenlaub */
  c.strokeStyle = 'rgba(248,244,236,.85)'; c.lineWidth = .008; c.beginPath(); [[-.46, .07, -.3, .1, -.12, .05], [-.3, .09, -.24, .13, -.16, .12], [-.06, .08, .14, .12, .34, .07], [.14, .11, .2, .14, .28, .13], [.1, .05, .3, .03, .46, .05], [-.2, .06, -.1, .1, .02, .09]].forEach(([a, b, d, e, f, g2]) => { c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g2); }); c.stroke(); /* Pilzgeflecht */
  [[.2, .62, .1], [-.12, 1, 0]].forEach(([a, k, n]) => { const hx = a + n * .2, stiel = () => { c.beginPath(); c.moveTo(a - .085 * k, .01); c.bezierCurveTo(a - .12 * k, -.16 * k, a - .05 * k, -.3 * k, hx - .055 * k, -.47 * k); c.lineTo(hx + .055 * k, -.47 * k); c.bezierCurveTo(a + .06 * k, -.3 * k, a + .13 * k, -.16 * k, a + .095 * k, .01); c.closePath(); };
    stiel(); const st = c.createLinearGradient(a - .1 * k, 0, a + .12 * k, 0); st.addColorStop(0, '#fbf5e6'); st.addColorStop(.45, '#e9dcc0'); st.addColorStop(1, '#a8946c'); c.fillStyle = st; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(120,96,60,.4)'; c.lineWidth = .005; c.beginPath(); for (let j = 0; j < 6; j++) { c.moveTo(a - .12 * k + j * .045 * k, -.02); c.lineTo(hx - .06 * k + j * .03 * k, -.44 * k); c.moveTo(a - .12 * k, -.05 * k - j * .07 * k); c.lineTo(a + .13 * k, -.08 * k - j * .07 * k); } c.stroke(); zFleck(c, hx, -.46 * k, .1 * k, .07 * k, '60,40,20', .55); c.restore(); /* Netzzeichnung, Schatten unter dem Hut */
    c.beginPath(); c.ellipse(hx, -.455 * k, .245 * k, .05 * k, 0, 0, 7); c.fillStyle = '#d9cf9a'; c.fill(); c.strokeStyle = 'rgba(110,100,50,.5)'; c.lineWidth = .004; c.stroke(); /* Röhrenschicht an der Hutunterseite */
    const hut = () => { c.beginPath(); c.moveTo(hx - .26 * k, -.455 * k); c.bezierCurveTo(hx - .27 * k, -.8 * k, hx + .27 * k, -.8 * k, hx + .26 * k, -.455 * k); c.quadraticCurveTo(hx, -.4 * k, hx - .26 * k, -.455 * k); c.closePath(); };
    hut(); const hu = c.createRadialGradient(hx - .1 * k, -.66 * k, .02 * k, hx, -.52 * k, .3 * k); hu.addColorStop(0, '#c98a48'); hu.addColorStop(.55, '#8c5426'); hu.addColorStop(1, '#532c10'); c.fillStyle = hu; c.fill(); zRund(c, .035 * k, .4, '30,14,4');
    zFleck(c, hx - .09 * k, -.66 * k, .1 * k, .035 * k, '255,244,220', .6, -.3); });
  [[-.47, -.14, .4], [-.4, -.24, -.3], [.44, -.2, 1.2], [.5, -.1, .2], [-.5, -.34, 1]].forEach(([a, b, w]) => { c.save(); c.translate(a, b); c.rotate(w); L.rr(c, -.04, -.014, .08, .028, .014); const g = c.createLinearGradient(0, -.014, 0, .014); g.addColorStop(0, '#b79cf6'); g.addColorStop(1, '#5b2bc0'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(40,16,100,.7)'; c.lineWidth = .004; c.stroke(); c.restore(); }); /* Bakterien (stark vergrößert angedeutet) */
  c.restore(); }

// =====================================================================
// Räuber und Beute (Lotka-Volterra-Modell): dH/dt = a·H − b·H·F,  dF/dt = c·b·H·F − d·F
// =====================================================================
L.versuch({ id: 'raeuberbeute', fach: 'biologie', bereich: 'Ökologie', icon: '🦊', titel: 'Räuber und Beute: Feldhase und Fuchs', jg: '9–10', stichworte: 'Tiere Hase Feldhase Fuchs Räuber Beute Lotka Volterra Population',
  kurz: 'Hasen und Füchse auf einer Wiese: Die Populationen schwanken zeitversetzt. Eingriffe wie Jagd oder ein harter Winter verändern das Gleichgewicht.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let a = 0.6, b = 0.025, cc = 0.4, d = 0.5, H = 40, F = 8, t = 0, laeuft = true, tempo = 1, verlauf = [[0, 40, 8]], ereignisse = [], tiere = [], zeit = 0;
    const schritt = dt => { const n = 20; for (let i = 0; i < n; i++) { const h0 = H, f0 = F, ds = dt / n; H = Math.max(0.01, h0 + (a * h0 - b * h0 * f0) * ds); F = Math.max(0.01, f0 + (cc * b * h0 * f0 - d * f0) * ds); } t += dt; };
    const ereignis = (name, fh, ff) => { H *= fh; F *= ff; ereignisse.push({ t, name }); v.aktualisiere(); };
    v.loop(dt => {
      zeit += dt; if (laeuft) { schritt(dt * tempo * .6); if (verlauf.length === 0 || t - verlauf.at(-1)[0] > 0.1) verlauf.push([+t.toFixed(2), H, F]); if (verlauf.length > 1500) verlauf.shift(); }
      const W = C.w, Hh = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T5: Landschaft oben, Diagramm-Karte unten
      // Landschaft: Himmel, Hügel, Waldrand, Wiese mit Feldhasen und Füchsen (ein gezeichnetes Tier = 2 Tiere)
      const wh = Hh * .5, hz = wh * .3, dk = L.dunkel(); M.landschaft(c, W, wh, { horizont: .3, boden: 'wiese', huegel: false }); // T4: Himmel (dunkel = Dämmerung) und Wiese
      c.fillStyle = dk ? '#3a5a44' : '#9cc58a'; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 20) c.lineTo(x, hz - 18 - 14 * Math.sin(x / 170) - 8 * Math.sin(x / 61)); c.lineTo(W, hz + 2); c.lineTo(0, hz + 2); c.fill(); // ferne Hügel
      for (let i = 0; i < 34; i++) { const bx = (i + .5 + .35 * Math.sin(i * 7.3)) / 34 * W, bh = 14 + (i * 13) % 16; c.fillStyle = dk ? (i % 3 ? '#24432a' : '#2d5033') : (i % 3 ? '#3f6e35' : '#4c7f3e'); c.beginPath(); c.ellipse(bx, hz - bh * .55, bh * .55, bh * .7, 0, 0, 7); c.fill(); } // Waldrand
      c.strokeStyle = 'rgba(50,105,35,.35)'; c.lineWidth = 1.2; c.lineCap = 'round'; for (let i = 0; i < 110; i++) { const gx0 = ((i * 211) % 997) / 997 * W, gy0 = hz + 8 + ((i * 89) % 101) / 101 * (wh - hz - 10), gl = 4 + (gy0 - hz) / (wh - hz) * 9; c.beginPath();
        for (const d of [-1, 0, 1]) { c.moveTo(gx0 + d, gy0); c.quadraticCurveTo(gx0 + d * 1.5, gy0 - gl * .6, gx0 + d * 3 + Math.sin(zeit + i) * .8, gy0 - gl * (d ? .8 : 1)); } c.stroke(); } // Grasbüschel, wiegen sich leicht
      for (let i = 0; i < 18; i++) { const bx = ((i * 331) % 991) / 991 * W, by = hz + 14 + ((i * 47) % 97) / 97 * (wh - hz - 18); c.fillStyle = i % 2 ? '#fff7d6' : '#f9e04b'; c.beginPath(); c.arc(bx, by, 2, 0, 7); c.fill(); } // Blüten
      const ziel = { h: Math.round(H / 2), f: Math.round(F / 2) };
      for (const art of ['h', 'f']) { const ist = tiere.filter(x => x.art === art); for (let i = ist.length; i < Math.min(ziel[art], 120); i++) tiere.push({ art, x: Math.random() * W, y: hz + 22 + Math.random() * (wh - hz - 30), vx: (Math.random() < .5 ? -1 : 1) * (art === 'h' ? 22 + Math.random() * 18 : 30 + Math.random() * 20), ph: Math.random() * 6 });
        let zuviel = ist.length - ziel[art]; tiere = tiere.filter(x => { if (x.art === art && zuviel > 0) { zuviel--; return false; } return true; }); }
      tiere.sort((p, q) => p.y - q.y); // hintere Tiere zuerst
      for (const x of tiere) { const tiefe = .55 + .55 * (x.y - hz) / (wh - hz), s = (x.art === 'h' ? 44 : 56) * tiefe * Math.min(1, Hh / 760);
        x.ph += dt * (x.art === 'h' ? 5.5 : 8); const laeuft = x.art === 'f' || Math.sin(x.ph) > 0; if (laeuft) x.x += x.vx * dt * tiefe * (x.art === 'h' ? 1.8 : 1); // Hasen kommen nur im Sprung voran
        if (x.x < 20 || x.x > W - 20) { x.vx *= -1; x.x = L.clamp(x.x, 20, W - 20); }
        c.save(); c.translate(x.x, x.y); if (x.vx < 0) c.scale(-1, 1); if (x.art === 'h') zHase(c, 0, 0, s, x.ph); else zHund(c, 0, 0, s, x.ph, false); c.restore(); }
      const dkD = L.dunkel(), fH = dkD ? '#d6cbb7' : '#76674f', fF = dkD ? '#ff8a4c' : '#d9480f', strich = [9, 5]; // Hasen graubraun durchgezogen, Füchse rotorange gestrichelt – auch bei Farbsehschwäche unterscheidbar
      M.karte(c, 12, 10, 360, 58, { ueberBild: true, streifen: false }); c.font = M.font(16, 700); c.textAlign = 'left';
      c.fillStyle = fH; c.fillText(`Feldhasen: ${zk(H, 0)}`, 24, 34); c.fillStyle = fF; c.fillText(`Füchse: ${zk(F, 0)}`, 168, 34); c.fillStyle = M.farbe('text'); c.fillText(`Jahr ${zk(t, 1)}`, 276, 34);
      M.text(c, 'Ein gezeichnetes Tier steht für 2 Tiere.', 24, 55, { stufe: 'hinweis' });
      // Diagramm: Populationen über die Zeit (in einer Karte)
      const gx = 50, gy = wh + 16, gw = W - 70, gh = Hh - wh - 52, t0 = verlauf[0][0], t1 = Math.max(t0 + 10, verlauf.at(-1)[0]), ymax = Math.max(60, ...verlauf.map(p => Math.max(p[1], p[2]))) * 1.1;
      M.karte(c, 8, wh + 6, W - 16, Hh - wh - 12, { streifen: false }); c.strokeStyle = L.farbe('line'); c.lineWidth = 1; c.strokeRect(gx, gy, gw, gh);
      const X = tt => gx + (tt - t0) / (t1 - t0) * gw, Y = y => gy + gh - y / ymax * gh;
      for (const [i, farbe, dash] of [[1, fH, []], [2, fF, strich]]) { c.strokeStyle = farbe; c.lineWidth = i === 2 ? 3 : 2.5; c.setLineDash(dash); c.beginPath(); verlauf.forEach((p, k) => k ? c.lineTo(X(p[0]), Y(p[i])) : c.moveTo(X(p[0]), Y(p[i]))); c.stroke(); } c.setLineDash([]);
      for (const e of ereignisse) if (e.t >= t0) { c.strokeStyle = M.farbe('warn'); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(e.t), gy); c.lineTo(X(e.t), gy + gh); c.stroke(); c.setLineDash([]); c.fillStyle = M.farbe('warn'); c.font = M.font(12, 600); c.fillText(e.name, X(e.t) + 4, gy + 14); }
      const schrittY = [5, 10, 20, 25, 50, 100, 200].find(q => ymax / q <= 6) || 500; c.font = '12px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'right'; c.strokeStyle = L.dunkel() ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; c.lineWidth = 1;
      for (let yv = schrittY; yv < ymax; yv += schrittY) { c.beginPath(); c.moveTo(gx, Y(yv)); c.lineTo(gx + gw, Y(yv)); c.stroke(); c.fillText(String(yv), gx - 5, Y(yv) + 4); } c.fillText('0', gx - 5, gy + gh + 4);
      const schrittT = (t1 - t0) > 60 ? 20 : (t1 - t0) > 25 ? 10 : 5; c.textAlign = 'center'; for (let tv = Math.ceil(t0 / schrittT) * schrittT; tv <= t1; tv += schrittT) c.fillText(String(tv), X(tv), gy + gh + 14);
      c.fillStyle = ink; c.font = '12px Segoe UI'; c.textAlign = 'left'; c.fillText('Anzahl', gx + 4, gy + 14);
      [[fH, [], 2.5, 'Feldhasen', gx + gw - 200], [fF, strich, 3, 'Füchse', gx + gw - 86]].forEach(([f, dash, lw, txt, lx]) => { c.strokeStyle = f; c.lineWidth = lw; c.setLineDash(dash); c.beginPath(); c.moveTo(lx, gy + 10); c.lineTo(lx + 26, gy + 10); c.stroke(); c.setLineDash([]); c.fillStyle = f; c.font = '600 12px Segoe UI'; c.fillText(txt, lx + 31, gy + 14); }); c.font = '12px Segoe UI'; // Legende mit Linienart
      c.fillStyle = ink; c.textAlign = 'center'; c.fillText('Zeit in Jahren', gx + gw / 2, gy + gh + 28);
    });
    v.regler.append(h('div', { class: 'reihe' }, v.knopf('⏯ Start / Pause', () => { laeuft = !laeuft; }, 'prim'), v.knopf('↺ Neu', () => { H = 40; F = 8; t = 0; verlauf = [[0, 40, 8]]; ereignisse = []; tiere = []; })),
      v.titel('Eingriffe'), h('div', { class: 'reihe' }, v.knopf('🎯 Jagd auf Füchse (−60 %)', () => ereignis('Jagd', 1, .4)), v.knopf('❄ Harter Winter (Hasen −60 %)', () => ereignis('Winter', .4, 1)), v.knopf('☠ Gift (beide −50 %)', () => ereignis('Gift', .5, .5))),
      v.titel('Geschwindigkeit'), v.wahl([[0.5, 'langsam'], [1, 'normal'], [3, 'schnell']], tempo, w => { tempo = w; }),
      v.titel('Modell-Werte'), v.slider({ label: 'Vermehrung der Hasen', min: 0.2, max: 1.2, step: 0.05, wert: a, format: x => zk(x, 2), onInput: x => { a = x; } }), v.slider({ label: 'Sterberate der Füchse', min: 0.2, max: 1.0, step: 0.05, wert: d, format: x => zk(x, 2), onInput: x => { d = x; } }),
      v.text('Modell nach Lotka und Volterra. In der Natur spielen zusätzlich Futter, Krankheiten und andere Räuber eine Rolle.'));
    v.schritte([
      { text: 'Beobachte einige Jahre. Wann haben die <b>Hasen</b> ihr Maximum, wann die <b>Füchse</b>?', pruef: () => t > 15 },
      { text: 'Beschreibe den Zusammenhang: Was passiert mit den Füchsen, wenn es viele Hasen gibt – und umgekehrt?' },
      { text: 'Simuliere eine <b>Vergiftung</b> (beide −50 %). Welche Population erholt sich schneller?', pruef: () => ereignisse.some(e => e.name === 'Gift'), tipp: 'Volterra: Werden Räuber und Beute gleich stark dezimiert, erholt sich die Beute schneller.' },
      { text: 'Öffne die <b>📊 Auswertung</b>: die drei Volterra-Regeln.' }
    ]);
    v.auswertung(() => { const mH = d / (cc * b), mF = a / b;
      return [v.diagramm({ xLabel: 'Hasen', yLabel: 'Füchse', xmin: 0, ymin: 0, reihen: [{ name: 'Verlauf (Phasendiagramm)', farbe: '#7c3aed', punkte: verlauf.filter((_, i) => i % 3 === 0).map(p => [p[1], p[2]]) }] }),
        v.merke('1. Volterra-Regel:', 'Die Zahlen von Räuber und Beute schwanken periodisch; die Maxima der Räuber folgen denen der Beute zeitversetzt.'),
        v.merke('2. Volterra-Regel:', `Über lange Zeit bleiben die Mittelwerte gleich (hier etwa ${zk(mH, 0)} Hasen und ${zk(mF, 0)} Füchse).`),
        v.merke('3. Volterra-Regel:', 'Werden Räuber und Beute gleich stark verringert, vermehrt sich die Beute zuerst wieder schneller.')]; });
    v.intern = { lauf: (jahre) => { H = 40; F = 8; t = 0; const pkt = []; while (t < jahre) { schritt(0.05); pkt.push([t, H, F]); } return pkt; } };
  }
});

// =====================================================================
// Herz und Puls: Herzminutenvolumen = Herzfrequenz · Schlagvolumen
// =====================================================================
const BELASTUNG = { schlaf: ['Schlafen', 55, 70], ruhe: ['Sitzen', 70, 70], gehen: ['Gehen', 95, 85], joggen: ['Joggen', 145, 100], sprint: ['Sprint', 185, 110] };
L.versuch({ id: 'herz', fach: 'biologie', bereich: 'Mensch', icon: '❤️', titel: 'Herz, Kreislauf und Puls', jg: '6–9',
  kurz: 'Ein schlagendes Herz mit Lungen- und Körperkreislauf: sauerstoffreiches und -armes Blut, Puls bei Belastung, Herzminutenvolumen, Training.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Heart_diagram-de.svg.png', 'Herz im Längsschnitt'], ['Diagram_of_the_human_heart_(cropped)_de.svg.png', 'Herz – einfaches Schema']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx;
    let bel = 'ruhe', trainiert = false, zeit = 0, phase = 0, zaehlen = null, messungen = [], zellen = [];
    const werte = () => { const [n, hf, sv] = BELASTUNG[bel]; const f = trainiert ? { hf: bel === 'schlaf' ? 45 : bel === 'ruhe' ? 55 : hf - 15, sv: sv * 1.35 } : { hf, sv }; return { name: n, hf: f.hf, sv: f.sv, hmv: f.hf * f.sv / 1000 }; };
    let tonAc = null; const schlagTon = () => { try { tonAc = tonAc || new (window.AudioContext || window.webkitAudioContext)(); const o = tonAc.createOscillator(), g = tonAc.createGain(); o.frequency.value = 55; g.gain.value = 0.0001; o.connect(g).connect(tonAc.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.25, tonAc.currentTime + .02); g.gain.exponentialRampToValueAtTime(0.0001, tonAc.currentTime + .15); o.stop(tonAc.currentTime + .2); } catch (e) {} };
    let ton = false; v.ende.push(() => { try { tonAc && tonAc.close(); } catch (e) {} });
    // Herzzyklus (Anteile einer Periode): 0–0,12 Vorhöfe ziehen sich zusammen · 0,12–0,45 Kammersystole (Segelklappen zu, Taschenklappen offen)
    // · 0,45–1 Diastole (Segelklappen offen, Taschenklappen zu). 1. Herzton bei 0,12 (Segelklappen schließen), 2. Herzton bei 0,45.
    let ansicht = 'herz', beschr = true, ekg = [], tonPhase = 0, zeitlupe = .3; // Animation verlangsamt, damit man mitlesen kann
    const umbruchH = (t, b, k) => { const w = t.split(' '), z0 = []; let a = ''; for (const x of w) { const p = a ? a + ' ' + x : x; if (k.measureText(p).width > b && a) { z0.push(a); a = x; } else a = p; } if (a) z0.push(a); return z0; };
    const glatt = (a, b, x) => { const t = L.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const zyklus = p => { const vorhof = p < .12 ? Math.sin(p / .12 * Math.PI) : 0, kammer = p >= .12 && p < .45 ? Math.sin((p - .12) / .33 * Math.PI) : 0;
      return { vorhof, kammer, segelZu: p >= .12 && p < .45, taschenOffen: p >= .14 && p < .44,
        text: p < .12 ? 'Vorhöfe ziehen sich zusammen und füllen die Kammern' : p < .45 ? 'Kammern ziehen sich zusammen (Systole): Blut wird in Lungenarterie und Aorta gepumpt' : 'Herz entspannt sich (Diastole): Blut strömt in Vorhöfe und Kammern' }; };
    const ekgWert = p => { const g = (m, s, a) => a * Math.exp(-(((p - m) / s) ** 2)); return g(.065, .025, .15) - g(.125, .006, .12) + g(.14, .008, 1) - g(.155, .007, .25) + g(.37, .04, .3); };
    // Röhre (Blutgefäß) entlang Punkten, mit Glanz
    const roehre = (pkt, breite, farbe, hell) => { c.lineCap = 'round'; c.lineJoin = 'round';
      const pfad = () => { c.beginPath(); pkt.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
      pfad(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = breite + 4; c.stroke(); pfad(); c.strokeStyle = farbe; c.lineWidth = breite; c.stroke(); pfad(); c.strokeStyle = hell; c.lineWidth = breite * .28; c.stroke(); };
    const ROT = ['#c81e1e', 'rgba(255,170,170,.55)'], BLAU = ['#3557b7', 'rgba(170,190,255,.5)'];
    // Weg entlang eines Polygons (für fließende Blutkörperchen)
    const weg = P => { const l = []; let ges = 0; for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); l.push(d); ges += d; }
      return s => { let r = ((s % 1) + 1) % 1 * ges; for (let i = 0; i < l.length; i++) { if (r <= l[i]) { const k = r / l[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } r -= l[i]; } return P.at(-1); }; };
    const blutkoerperchen = (x, y, rot, gr = 5) => { c.fillStyle = rot ? '#e11d48' : '#6d28d9'; c.beginPath(); c.ellipse(x, y, gr, gr * .7, 0, 0, 7); c.fill(); c.fillStyle = rot ? 'rgba(255,200,200,.5)' : 'rgba(210,200,255,.45)'; c.beginPath(); c.ellipse(x, y, gr * .45, gr * .3, 0, 0, 7); c.fill(); };
    let fluss = 0;
    const KRANZ = [[-1.19, .1, 'rot'], [-1.17, .22, 'blau'], [1.2, -.02, 'rot'], [1.19, .1, 'blau']]; // angeschnittene Herzkranzgefäße in der Herzkranzfurche
    const INFO = { // Antippen im Schnittbild: Teil leuchtet auf, kurze Erklärung
      'rechter Vorhof': 'Sammelt sauerstoffarmes Blut aus dem Körper. Es kommt durch die Hohlvenen.',
      'rechte Kammer': 'Pumpt sauerstoffarmes Blut in die Lungenarterie – zur Lunge.',
      'linker Vorhof': 'Sammelt sauerstoffreiches Blut aus der Lunge. Es kommt durch die Lungenvenen.',
      'linke Kammer': 'Pumpt sauerstoffreiches Blut in die Aorta – in den ganzen Körper. Darum ist ihre Wand am dicksten.',
      'Herzscheidewand': 'Trennt die rechte und die linke Herzhälfte. So mischt sich sauerstoffarmes und sauerstoffreiches Blut nicht.',
      'Segelklappe': 'Ventil zwischen Vorhof und Kammer. Sie schließt, wenn die Kammer pumpt. Dann kann kein Blut zurück in den Vorhof.',
      'Taschenklappe': 'Ventil am Ausgang der Kammer. Sie schließt, wenn die Kammer sich entspannt. Dann kann kein Blut zurück ins Herz.',
      'Sehnenfäden': 'Halten die Segelklappen an den Papillarmuskeln fest. So schlagen die Klappen nicht in den Vorhof um.',
      'Sinusknoten': 'Taktgeber des Herzens. Er gibt bei jedem Herzschlag das Startsignal.',
      'Herzkranzgefäß': 'Versorgt den Herzmuskel selbst mit Blut. Ist es verstopft, droht ein Herzinfarkt.',
      'Aorta': 'Größte Arterie. Sie bringt sauerstoffreiches Blut vom Herzen zum Körper.',
      'Lungenarterie': 'Bringt sauerstoffarmes Blut vom Herzen zur Lunge.',
      'Lungenvenen': 'Bringen sauerstoffreiches Blut von der Lunge zum Herzen.',
      'obere Hohlvene': 'Bringt sauerstoffarmes Blut aus Kopf und Armen zum Herzen.',
      'untere Hohlvene': 'Bringt sauerstoffarmes Blut aus Bauch und Beinen zum Herzen.' };
    let markiert = null, herzTeile = [];
    let fVen = 0, fAV = 0, fArt = 0; // Blutstrom im Schnittbild: Venen gleichmäßig, durch die Segelklappen nur wenn offen, in die Arterien nur in der Systole
    function herzZeichnen(W, Hh, w, z0) { // Frontalschnitt, Ansicht von vorn: rechte Herzhälfte im Bild links, Spitze nach unten links (im Bild rechts)
      const u = Math.min(W * .13, Hh * .14), cx = W * .5, cy = Hh * .46, X = x => cx + x * u, Y = y => cy + y * u, Pt = (x, y) => [X(x), Y(y)];
      const p = phase, offenSegel = p < .12 ? 1 - glatt(.09, .12, p) : glatt(.45, .5, p), offenTaschen = glatt(.13, .17, p) * (1 - glatt(.41, .45, p)), kamm = z0.kammer, vorh = z0.vorhof;
      const kurve = P => { const out = [Pt(...P[0])]; if (P.length === 2) { out.push(Pt(...P[1])); return out; } // glatte Kurve durch Stützpunkte (u-Koordinaten)
        for (let i = 1; i < P.length - 1; i++) { const a = i === 1 ? P[0] : [(P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2], b = P[i], e = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
          for (let k = 1; k <= 10; k++) { const t = k / 10; out.push(Pt((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * e[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * e[1])); } }
        return out; };
      const FB = { rot: ['#8f1414', '#d7302c', 'rgba(255,200,190,.4)'], blau: ['#22397f', '#4767c9', 'rgba(205,220,255,.4)'] };
      const gefaess = (pk, b, art) => { const f = FB[art], pfad = () => { c.beginPath(); pk.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); }; c.lineCap = 'butt'; c.lineJoin = 'round';
        pfad(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = b * u + 5; c.stroke(); pfad(); c.strokeStyle = f[0]; c.lineWidth = b * u; c.stroke(); pfad(); c.strokeStyle = f[1]; c.lineWidth = b * u * .72; c.stroke();
        c.save(); c.translate(-b * u * .15, -b * u * .12); pfad(); c.strokeStyle = f[2]; c.lineWidth = b * u * .12; c.stroke(); c.restore(); };
      const V = {
        aoAb: kurve([[1.0, -1.85], [1.08, -1.3], [1.1, -.55]]), lpaR: kurve([[.45, -1.38], [0, -1.52], [-.6, -1.46], [-1.85, -1.32]]), // absteigende Aorta und rechte Lungenarterie liegen hinten
        ao: kurve([[.15, -.5], [.13, -1.0], [-.08, -1.45], [.02, -1.98], [.5, -2.15], [.95, -1.95], [1.04, -1.6]]), // aufsteigende Aorta und Aortenbogen
        tr: kurve([[.08, -2.0], [-.02, -2.35], [-.12, -2.68]]), ca: kurve([[.45, -2.12], [.45, -2.4], [.45, -2.72]]), sc: kurve([[.82, -2.02], [.9, -2.3], [1.02, -2.64]]), // drei Abgänge zu Kopf und Armen
        lt: kurve([[-.22, -.55], [-.17, -1.0], [.15, -1.28], [.45, -1.38]]), lpaL: kurve([[.45, -1.38], [1.0, -1.36], [1.85, -1.22]]), // Lungenarterie kreuzt vor der Aorta
        ohv: kurve([[-.8, -2.3], [-.8, -1.4], [-.78, -.72]]), uhv: kurve([[-1.25, 1.95], [-1.72, 1.0], [-1.62, .0], [-1.0, -.32]]),
        lv1: kurve([[1.9, -.85], [1.35, -.8], [.98, -.66]]), lv2: kurve([[1.9, -.36], [1.35, -.4], [1.0, -.46]]) };
      gefaess(V.aoAb, .3, 'rot'); gefaess(V.lpaR, .22, 'blau');
      // Herzmuskel; zieht sich in der Systole etwas zusammen
      c.save(); c.translate(X(.1), Y(.3)); c.scale(1 - .02 * kamm, 1 - .03 * kamm); c.translate(-X(.1), -Y(.3));
      const umriss = () => { c.beginPath(); c.moveTo(...Pt(-.5, -.88)); c.bezierCurveTo(...Pt(-1.0, -1.05), ...Pt(-1.32, -.75), ...Pt(-1.26, -.25));
        c.bezierCurveTo(...Pt(-1.3, .35), ...Pt(-1.12, .85), ...Pt(-.6, 1.18)); c.bezierCurveTo(...Pt(-.15, 1.45), ...Pt(.25, 1.62), ...Pt(.55, 1.62));
        c.bezierCurveTo(...Pt(.95, 1.3), ...Pt(1.34, .62), ...Pt(1.34, -.05)); c.bezierCurveTo(...Pt(1.35, -.55), ...Pt(1.2, -.95), ...Pt(.85, -.92));
        c.bezierCurveTo(...Pt(.6, -.92), ...Pt(.45, -.76), ...Pt(.32, -.74)); c.lineTo(...Pt(-.36, -.76)); c.bezierCurveTo(...Pt(-.42, -.8), ...Pt(-.45, -.86), ...Pt(-.5, -.88)); c.closePath(); };
      const mg = c.createRadialGradient(X(-.3), Y(-.2), u * .2, X(.1), Y(.3), u * 1.9); mg.addColorStop(0, '#d65a5c'); mg.addColorStop(.6, '#b33a3f'); mg.addColorStop(1, '#7d1a21');
      umriss(); c.fillStyle = mg; c.fill();
      c.save(); umriss(); c.clip(); c.strokeStyle = 'rgba(90,10,20,.16)'; c.lineWidth = 1; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(...Pt(-1.5 + i * .1, -1)); c.quadraticCurveTo(...Pt(-1.1 + i * .1, .4), ...Pt(-.6 + i * .08, 1.7)); c.stroke(); } c.restore(); // Muskelfasern
      umriss(); c.strokeStyle = '#5a0d13'; c.lineWidth = 2.5; c.stroke();
      // Innenräume (Schnitt). Vorhof und Kammer berühren sich an der Klappenebene
      const blut = (rot, x, y) => { const g = c.createRadialGradient(...Pt(x - .1, y - .12), u * .05, ...Pt(x, y), u * .85); if (rot) { g.addColorStop(0, '#f0645a'); g.addColorStop(1, '#b51e22'); } else { g.addColorStop(0, '#6f8ce2'); g.addColorStop(1, '#2d47a3'); } return g; };
      const RA = () => { c.beginPath(); c.moveTo(...Pt(-1.06, -.04)); c.bezierCurveTo(...Pt(-1.24, -.3), ...Pt(-1.16, -.84), ...Pt(-.8, -.84)); c.bezierCurveTo(...Pt(-.5, -.84), ...Pt(-.4, -.5), ...Pt(-.44, -.04)); c.closePath(); };
      const LA = () => { c.beginPath(); c.moveTo(...Pt(.36, -.06)); c.bezierCurveTo(...Pt(.32, -.5), ...Pt(.45, -.82), ...Pt(.74, -.82)); c.bezierCurveTo(...Pt(1.1, -.82), ...Pt(1.18, -.35), ...Pt(1.04, -.06)); c.closePath(); };
      const RV = () => { c.beginPath(); c.moveTo(...Pt(-1.06, -.04)); c.lineTo(...Pt(-.36, -.04)); c.lineTo(...Pt(-.34, -.7)); c.lineTo(...Pt(-.1, -.7)); c.lineTo(...Pt(-.1, .1)); c.bezierCurveTo(...Pt(-.04, .6), ...Pt(.06, 1.0), ...Pt(.2, 1.2)); c.bezierCurveTo(...Pt(-.35, 1.05), ...Pt(-1.0, .62), ...Pt(-1.06, -.04)); c.closePath(); };
      const LV = () => { c.beginPath(); c.moveTo(...Pt(.02, -.66)); c.lineTo(...Pt(.26, -.66)); c.lineTo(...Pt(.32, -.06)); c.lineTo(...Pt(1.04, -.06)); c.bezierCurveTo(...Pt(1.06, .45), ...Pt(.85, 1.05), ...Pt(.5, 1.32)); c.bezierCurveTo(...Pt(.3, 1.05), ...Pt(.08, .55), ...Pt(.02, .1)); c.closePath(); };
      const wandRV = () => { c.beginPath(); c.moveTo(...Pt(-.1, -.3)); c.lineTo(...Pt(-.1, .1)); c.bezierCurveTo(...Pt(-.04, .6), ...Pt(.06, 1.0), ...Pt(.2, 1.2)); c.bezierCurveTo(...Pt(-.35, 1.05), ...Pt(-1.0, .62), ...Pt(-1.06, -.04)); };
      const wandLV = () => { c.beginPath(); c.moveTo(...Pt(1.04, -.06)); c.bezierCurveTo(...Pt(1.06, .45), ...Pt(.85, 1.05), ...Pt(.5, 1.32)); c.bezierCurveTo(...Pt(.3, 1.05), ...Pt(.08, .55), ...Pt(.02, .1)); c.lineTo(...Pt(.02, -.3)); };
      const wandRA = () => { c.beginPath(); c.moveTo(...Pt(-1.06, -.04)); c.bezierCurveTo(...Pt(-1.24, -.3), ...Pt(-1.16, -.84), ...Pt(-.8, -.84)); c.bezierCurveTo(...Pt(-.5, -.84), ...Pt(-.4, -.5), ...Pt(-.44, -.04)); };
      const wandLA = () => { c.beginPath(); c.moveTo(...Pt(.36, -.06)); c.bezierCurveTo(...Pt(.32, -.5), ...Pt(.45, -.82), ...Pt(.74, -.82)); c.bezierCurveTo(...Pt(1.1, -.82), ...Pt(1.18, -.35), ...Pt(1.04, -.06)); };
      [[RA, wandRA, false, -.8, -.45, vorh * .16], [LA, wandLA, true, .74, -.45, vorh * .16], [RV, wandRV, false, -.55, .45, .02 + .2 * kamm], [LV, wandLV, true, .6, .5, .02 + .24 * kamm]].forEach(([raum, wand, rot, x, y, d]) => {
        raum(); c.fillStyle = blut(rot, x, y); c.fill();
        if (d > .005) { c.save(); raum(); c.clip(); wand(); c.strokeStyle = '#b8424a'; c.lineWidth = d * u; c.lineJoin = 'round'; c.stroke(); c.restore(); } // Wand wird beim Zusammenziehen dicker
        raum(); c.strokeStyle = 'rgba(70,0,10,.45)'; c.lineWidth = 1.2; c.stroke(); });
      // Papillarmuskeln (Muskelzapfen der Kammerwand, an ihnen hängen die Sehnenfäden)
      const papille = (x, y, x2, y2, br) => { c.fillStyle = '#b8434a'; c.beginPath(); c.moveTo(...Pt(x - br, y)); c.quadraticCurveTo(...Pt(x2 - br * .5, (y + y2) / 2), ...Pt(x2, y2)); c.quadraticCurveTo(...Pt(x2 + br * .5, (y + y2) / 2), ...Pt(x + br, y)); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,0,10,.4)'; c.lineWidth = 1; c.stroke(); };
      const PAP = { r1: [-.72, .45], r2: [-.25, .5], l1: [.38, .55], l2: [.82, .5] };
      papille(-.8, .7, ...PAP.r1, .07); papille(.0, .72, ...PAP.r2, .06); papille(.2, .82, ...PAP.l1, .08); papille(.94, .76, ...PAP.l2, .08);
      c.restore();
      // Herzkranzgefäße (in der Herzkranzfurche angeschnitten) und Sinusknoten
      KRANZ.forEach(([x, y, a]) => { c.fillStyle = FB[a][0]; c.beginPath(); c.arc(...Pt(x, y), u * .05, 0, 7); c.fill(); c.fillStyle = FB[a][1]; c.beginPath(); c.arc(...Pt(x, y), u * .03, 0, 7); c.fill(); });
      const sinusAn = p < .07; if (sinusAn) L.mal.leuchten(c, ...Pt(-.6, -.78), u * .22, [250, 204, 21], .9);
      c.fillStyle = sinusAn ? '#fde047' : '#d4a72c'; c.beginPath(); c.ellipse(...Pt(-.6, -.78), u * .07, u * .04, -.4, 0, 7); c.fill();
      // Gefäße vor dem Herzen: Aorta mit Bogen, davor die Lungenarterie, dann Hohlvenen und Lungenvenen
      gefaess(V.ao, .34, 'rot'); gefaess(V.tr, .14, 'rot'); gefaess(V.ca, .12, 'rot'); gefaess(V.sc, .12, 'rot');
      gefaess(V.lt, .34, 'blau'); gefaess(V.lpaL, .22, 'blau');
      gefaess(V.ohv, .32, 'blau'); gefaess(V.uhv, .34, 'blau'); gefaess(V.lv1, .16, 'rot'); gefaess(V.lv2, .16, 'rot');
      // Herzklappen. Segelklappen (zwischen Vorhof und Kammer) mit Sehnenfäden zu den Papillarmuskeln; Taschenklappen am Ausgang der Kammern
      const segel = (hx, hy, mx, my, ox, oy, o) => { const tx = mx + (ox - mx) * o, ty = my + (oy - my) * o; c.strokeStyle = '#f3e3bf'; c.lineWidth = Math.max(3, u * .045); c.lineCap = 'round';
        c.beginPath(); c.moveTo(...Pt(hx, hy)); c.quadraticCurveTo(...Pt((hx + tx) / 2, (hy + ty) / 2 - .06 * (1 - o)), ...Pt(tx, ty)); c.stroke(); return [tx, ty]; };
      const faeden = (sp, pap) => { c.strokeStyle = 'rgba(248,238,218,.9)'; c.lineWidth = 1; for (const d of [-.035, .035]) { c.beginPath(); c.moveTo(...Pt(sp[0] + d * .4, sp[1])); c.lineTo(...Pt(pap[0] + d, pap[1])); c.stroke(); } };
      faeden(segel(-1.02, -.04, -.74, -.03, -.9, .26, offenSegel), PAP.r1); faeden(segel(-.46, -.04, -.72, -.03, -.56, .26, offenSegel), PAP.r2);
      faeden(segel(.38, -.06, .7, -.05, .5, .28, offenSegel), PAP.l1); faeden(segel(1.0, -.06, .68, -.05, .86, .26, offenSegel), PAP.l2);
      const tasche = (xa, xb, y0, o) => { const xm = (xa + xb) / 2; c.strokeStyle = '#f3e3bf'; c.lineWidth = Math.max(2.5, u * .035); c.lineCap = 'round';
        for (const [x, s] of [[xa, 1], [xb, -1]]) { const tx = xm - s * .012 + (x + s * .035 - xm + s * .012) * o, ty = y0 - .02 - .14 * o; c.beginPath(); c.moveTo(...Pt(x, y0 + .04)); c.quadraticCurveTo(...Pt(x + s * .05 * (1 - o), y0 + .1 * (1 - o)), ...Pt(tx, ty)); c.stroke(); } };
      tasche(-.34, -.1, -.7, offenTaschen); tasche(.02, .26, -.64, offenTaschen);
      // Richtungspfeile auf den Gefäßen
      const auf = (P, s) => { const f = weg(P), [x, y] = f(s), [x2, y2] = f(s + .02); return [x, y, Math.atan2(y2 - y, x2 - x)]; };
      c.fillStyle = 'rgba(255,255,255,.85)'; [[V.ohv, .45], [V.uhv, .5], [V.lt, .55], [V.lpaL, .55], [V.lpaR, .78], [V.ao, .3], [V.ao, .8], [V.lv1, .35], [V.lv2, .35], [V.tr, .55], [V.ca, .55], [V.sc, .55]].forEach(([P, s]) => {
        const [x, y, a] = auf(P, s), g = u * .07; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(g, 0); c.lineTo(-g * .7, -g * .8); c.lineTo(-g * .3, 0); c.lineTo(-g * .7, g * .8); c.closePath(); c.fill(); c.restore(); });
      // Blutkörperchen: in den Venen gleichmäßig, durch die Segelklappen nur bei offener Klappe, aus den Kammern stoßweise
      const verdecktR = ([x, y]) => { const ux = (x - cx) / u, uy = (y - cy) / u; return (uy < -1.25 && ux > -.3 && ux < .3) || Math.abs(ux + .8) < .2 || (uy > -.8 && ux > -1.25 && ux < 1.3 && uy < 1.5 && ux > -.35); }; // rechte Lungenarterie: hinter Aorta, Hohlvene und Herz
      const routen = [
        { P: V.ohv, rot: false, f: fVen, n: 5 }, { P: V.uhv, rot: false, f: fVen + .3, n: 6 }, { P: V.lv1, rot: true, f: fVen, n: 4 }, { P: V.lv2, rot: true, f: fVen + .5, n: 4 },
        { P: kurve([[-.78, -.45], [-.74, -.05], [-.7, .45]]), rot: false, f: fAV, n: 4, av: true }, { P: kurve([[.72, -.45], [.7, -.05], [.66, .55]]), rot: true, f: fAV + .5, n: 4, av: true },
        { P: kurve([[-.55, .6], [-.25, .1], [-.22, -.55], [-.17, -1.0], [.15, -1.28], [.45, -1.38], [1.0, -1.36], [1.85, -1.22]]), rot: false, f: fArt, n: 10 },
        { P: kurve([[-.45, .45], [-.24, 0], [-.22, -.55], [-.17, -1.0], [.15, -1.28], [.45, -1.38], [0, -1.52], [-.6, -1.46], [-1.85, -1.32]]), rot: false, f: fArt + .05, n: 10, hinten: true },
        { P: kurve([[.6, .7], [.16, .1], [.15, -.5], [.13, -1.0], [-.08, -1.45], [.02, -1.98], [.5, -2.15], [.95, -1.95], [1.04, -1.6]]), rot: true, f: fArt, n: 11 },
        { P: kurve([[.55, .55], [.16, .1], [.15, -.5], [.13, -1.0], [-.08, -1.45], [.02, -1.98], [.08, -2.0], [-.02, -2.35], [-.12, -2.68]]), rot: true, f: fArt + .05, n: 9 }];
      routen.forEach((r, i) => { if (r.av && offenSegel < .3) return; const f = weg(r.P);
        for (let k = 0; k < r.n; k++) { const s = (r.f + k / r.n + i * .07) % 1, q = f(s); if (r.hinten && s > .45 && verdecktR(q)) continue; blutkoerperchen(...q, r.rot, u * .05); } });
      // Beschriftung
      // Antippen: Trefferflächen (zuerst kleine Teile, dann Gefäße, dann Herzräume) und Hervorhebung
      const nahePunkt = (pkte, r) => (x, y) => pkte.some(([a, b]) => Math.hypot(x - X(a), y - Y(b)) < r * u);
      const naheLinie = (linien, b) => (x, y) => linien.some(P => P.some((q, i) => { if (!i) return false; const [x1, y1] = P[i - 1], [x2, y2] = q, dx = x2 - x1, dy = y2 - y1, t = L.clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) < b * u / 2 + 6; }));
      const ellipse = (ex, ey, rx, ry) => (x, y) => ((x - X(ex)) / (rx * u)) ** 2 + ((y - Y(ey)) / (ry * u)) ** 2 < 1;
      const ROHR = { 'Aorta': [[V.ao, V.tr, V.ca, V.sc], .34], 'Lungenarterie': [[V.lt, V.lpaL, V.lpaR], .3], 'Lungenvenen': [[V.lv1, V.lv2], .16], 'obere Hohlvene': [[V.ohv], .32], 'untere Hohlvene': [[V.uhv], .34] };
      const RAUM = { 'rechter Vorhof': [RA, ellipse(-.8, -.45, .34, .36)], 'linker Vorhof': [LA, ellipse(.74, -.45, .33, .34)], 'rechte Kammer': [RV, ellipse(-.55, .45, .4, .45)], 'linke Kammer': [LV, ellipse(.6, .55, .38, .6)] };
      const PUNKTE = { 'Sinusknoten': [[[-.6, -.78]], .1], 'Herzkranzgefäß': [KRANZ, .09], 'Taschenklappe': [[[-.22, -.7], [.14, -.64]], .13], 'Segelklappe': [[[-.73, .02], [.7, .02], [-.95, .1], [-.5, .1], [.45, .1], [.92, .1]], .14],
        'Sehnenfäden': [[[-.75, .3], [-.42, .3], [.45, .35], [.82, .3]], .1], 'Herzscheidewand': [[[-.03, .2], [.03, .45], [.08, .7], [.13, .95]], .07] };
      herzTeile = [...Object.entries(PUNKTE).map(([n, [pk, r]]) => ({ name: n, test: nahePunkt(pk, r) })), { name: 'Lungenvenen', test: naheLinie(ROHR['Lungenvenen'][0], .16) }, { name: 'obere Hohlvene', test: naheLinie([V.ohv], .32) }, { name: 'untere Hohlvene', test: naheLinie([V.uhv], .34) },
        { name: 'Lungenarterie', test: naheLinie([V.lt, V.lpaL], .34) }, { name: 'Aorta', test: naheLinie(ROHR.Aorta[0], .34) }, { name: 'Lungenarterie', test: naheLinie([V.lpaR], .22) }, ...Object.entries(RAUM).map(([n, [, t]]) => ({ name: n, test: t }))];
      if (markiert) { const puls = .55 + .35 * Math.sin(zeit * 5); c.save(); c.shadowColor = '#facc15'; c.shadowBlur = 14; c.strokeStyle = `rgba(250,204,21,${puls * .6})`; c.lineCap = 'round'; c.lineJoin = 'round';
        if (ROHR[markiert]) { const [linien, b] = ROHR[markiert]; c.lineWidth = b * u + 8; linien.forEach(P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }); }
        else if (RAUM[markiert]) { RAUM[markiert][0](); c.lineWidth = 5; c.stroke(); c.fillStyle = `rgba(250,204,21,${puls * .3})`; c.fill(); }
        else if (PUNKTE[markiert]) { const [pk, r] = PUNKTE[markiert]; c.lineWidth = 3.5; pk.forEach(([x, y]) => { c.beginPath(); c.arc(X(x), Y(y), r * u * .9, 0, 7); c.stroke(); }); }
        c.restore();
        const bw = Math.min(440, W - 720), bx = cx - bw / 2, by = Y(2.32);
        M.karte(c, bx, by, bw, null, { titel: markiert, text: INFO[markiert], aktiv: true, farbe: M.hd('#ca8a04', '#facc15'), textFarbe: 'text' }); } // angetipptes Teil: Karte mit gelbem Rand wie die Markierung
      if (beschr) { const kb = Math.max(1, u * .115 / 13); // leichte Beschriftung (Halo), angetipptes Teil als gelbes Schild
        const marke = (t, x, y, lx, ly, links) => { const an = t === markiert, gelb = M.hd('#ca8a04', '#facc15');
          if (an) M.beschriftung(c, t, X(x), Y(y), X(lx) + (links ? -2 : 2), Y(ly), { al: links ? 'right' : 'left', aktiv: true, farbe: gelb, k: kb, klemmen: false });
          else M.beschriftung(c, t, X(x), Y(y), X(lx) + (links ? -5 : 5), Y(ly), { leicht: true, al: links ? 'right' : 'left', k: kb }); };
        marke('obere Hohlvene', -.8, -1.95, -1.9, -2.15, true); marke('Sinusknoten', -.6, -.78, -1.9, -1.6, true); marke('Taschenklappe', -.3, -.72, -1.9, -1.05, true); marke('rechter Vorhof', -.85, -.45, -1.9, -.5, true);
        marke('Herzkranzgefäß', -1.19, .1, -1.9, .02, true); marke('Sehnenfäden', -.36, .3, -1.9, .4, true); marke('rechte Kammer', -.6, .62, -1.9, .85, true); marke('untere Hohlvene', -1.52, 1.55, -1.95, 1.75, true);
        marke('Aorta', .5, -2.15, 1.95, -2.35, false); marke('Lungenarterie', 1.45, -1.29, 1.95, -1.6, false); marke('Lungenvenen', 1.6, -.8, 1.95, -.62, false); marke('linker Vorhof', .8, -.5, 1.95, -.25, false);
        marke('Segelklappe', .9, -.05, 1.95, .12, false); marke('linke Kammer', .7, .75, 1.95, .55, false); marke('Herzscheidewand', .08, .75, 1.95, 1.05, false);
        c.fillStyle = L.farbe('muted'); c.textAlign = 'center'; c.font = `${Math.round(Math.max(12, u * .09))}px Segoe UI`; c.fillText('Ansicht von vorn: Die rechte Herzhälfte liegt im Bild links. Rot: sauerstoffreich, blau: sauerstoffarm.', cx, Y(2.12)); }
    }
    // ---- Kreislauf im Körper: anatomische Figur von vorn (eigene Zeichnung). Einheit: Körperhöhe = 15 (Kopf = 2), x = 0 ist die Körpermitte ----
    // glatte Kurve (Catmull-Rom) durch Stützpunkte; zu = geschlossen. Stützpunkt i liegt im Ergebnis bei Index i · n
    const glattKurve = (P, zu, n = 8) => { const o = [], N = P.length, g = i => zu ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))];
      for (let i = 0; i < (zu ? N : N - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
        for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, q = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3); o.push([q(0), q(1)]); } }
      if (!zu) o.push(P[N - 1]); return o; };
    let KG = null, kBild = null, kKey = '';
    const koerperGeo = () => { if (KG) return KG;
      const sp = P => P.map(([x, y]) => [-x, y]), beide = (R, n) => glattKurve([...R, ...sp(R.slice(1, -1)).reverse()], true, n), S = 8;
      // Körperumriss: rechte Bildhälfte vom Scheitel über Schulter, Arm, Hand, Achsel, Hüfte, Bein und Fuß bis zum Schritt; die linke wird gespiegelt
      const umriss = beide([[0, 0], [.42, .07], [.68, .42], [.75, .9], [.71, 1.3], [.6, 1.64], [.42, 1.92], [.36, 2.08], [.38, 2.3], [.52, 2.5], [1.0, 2.63], [1.55, 2.76], [1.88, 2.98], [2.03, 3.4],
        [2.1, 4.2], [2.21, 5.0], [2.37, 5.6], [2.5, 6.4], [2.58, 7.12], [2.72, 7.58], [2.75, 8.02], [2.63, 8.42], [2.47, 8.4], [2.38, 8.02], [2.22, 7.84], [2.2, 7.62], [2.27, 7.2],
        [2.12, 6.4], [1.98, 5.62], [1.8, 5.0], [1.62, 4.3], [1.5, 3.86], [1.42, 4.2], [1.32, 5.0], [1.2, 5.7], [1.28, 6.4], [1.45, 7.0], [1.52, 7.8], [1.42, 9.0], [1.2, 10.1], [1.1, 10.6], [1.14, 11.4], [1.02, 12.6], [.8, 13.7], [.74, 14.2],
        [.95, 14.7], [.97, 14.94], [.6, 15], [.3, 14.95], [.28, 14.6], [.36, 14.1], [.4, 13.0], [.5, 11.8], [.42, 10.7], [.4, 10.1], [.3, 9.0], [.12, 8.0], [0, 7.72]], 6);
      const hirn = beide([[0, .2], [.34, .24], [.56, .52], [.58, .88], [.4, 1.14], [.14, 1.22], [0, 1.18]], 6);
      const lungen = [glattKurve([[-.2, 2.98], [-.55, 2.92], [-.95, 3.3], [-1.18, 4.0], [-1.22, 4.7], [-1.0, 4.94], [-.5, 4.76], [-.22, 4.62], [-.15, 4.0], [-.13, 3.3]], true, 6), /* rechter Lungenflügel (im Bild links) */
        glattKurve([[.2, 2.98], [.55, 2.92], [.95, 3.3], [1.18, 4.0], [1.2, 4.7], [1.0, 4.94], [.78, 4.8], [.72, 4.45], [.6, 4.0], [.3, 3.5], [.14, 3.25]], true, 6)]; /* linker Lungenflügel mit Herzbucht */
      const leber = glattKurve([[-1.12, 5.02], [-.6, 4.9], [0, 4.96], [.45, 5.06], [.3, 5.3], [-.3, 5.6], [-.9, 5.86], [-1.16, 5.6]], true, 6);
      const nieren = [-1, 1].map(s => glattKurve([[0, -.3], [.18, -.2], [.22, .05], [.14, .28], [-.02, .3], [-.1, .12], [-.04, 0], [-.1, -.14]].map(([x, y]) => [s * (.72 + x), 5.72 + y]), true, 6)); /* Nierenpforte zeigt zur Mitte */
      const dickdarm = glattKurve([[-.8, 7.3], [-.84, 6.9], [-.84, 6.45], [-.7, 6.2], [-.3, 6.16], [.3, 6.16], [.7, 6.2], [.84, 6.45], [.84, 6.95], [.7, 7.3], [.35, 7.42], [.08, 7.52]], false, 6);
      const dd = []; for (let r = 0; r < 4; r++) { const y = 6.5 + r * .22, s = r % 2 ? -1 : 1; for (let i = 0; i <= 8; i++) dd.push([s * (-.5 + i / 8), y + Math.sin(i * Math.PI / 2) * .04]); if (r < 3) dd.push([s * .6, y + .11]); }
      const duenndarm = glattKurve(dd, false, 4);
      const muskeln = [-1, 1].flatMap(s => [[[1.0, 7.85], [1.3, 8.6], [1.22, 9.6], [.92, 10.2], [.62, 9.8], [.5, 8.8], [.66, 8.0]], [[.8, 10.95], [1.04, 11.5], [.92, 12.6], [.72, 13.3], [.52, 12.4], [.54, 11.4]]].map(P => glattKurve(P.map(([x, y]) => [s * x, y]), true, 6)));
      // Gefäße: Aorta (aus der linken Kammer, Bogen, absteigend bis zur Gabelung), untere und obere Hohlvene (münden in den rechten Vorhof)
      const pLK = [.34, 4.2], pRK = [-.02, 4.25], pRV = [-.2, 3.98], pLV = [.42, 3.78];
      const AO = glattKurve([pLK, [.02, 3.72], [-.06, 3.32], [.08, 3.02], [.34, 3.02], [.44, 3.35], [.38, 3.95], [.26, 4.6], [.19, 5.1], [.16, 5.62], [.15, 6.2], [.13, 6.85]], false, S);
      const UHV = glattKurve([[-.1, 6.9], [-.12, 6.3], [-.13, 5.85], [-.15, 5.3], [-.17, 4.95], [-.2, 4.55], pRV], false, S), OHV = glattKurve([[-.28, 2.72], [-.32, 3.05], [-.32, 3.45], [-.22, 3.9]], false, S);
      // Schleife: Arterienstamm bis Stützpunkt aN → Ast zA → Haargefäße → Ast zV → Venenstamm ab Stützpunkt vN. k = Index des letzten Arterienpunkts
      const kreis = (aT, aN, zA, zV, vT, vN, lunge) => { const a0 = aT ? aT.slice(0, aN * S) : [], a1 = glattKurve(aT ? [aT[aN * S], ...zA] : zA, false, S), v1 = glattKurve(vT ? [...zV, vT[vN * S]] : zV, false, S), v0 = vT ? vT.slice(vN * S + 1) : [];
        const P = [...a0, ...a1, ...v1, ...v0], k = a0.length + a1.length - 1, len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        return { P, k, len, ges: len.at(-1), bisK: len[k], a: a1, v: v1, lunge: !!lunge }; };
      const armA = [[.9, 2.88], [1.5, 3.02], [1.76, 3.5], [1.9, 4.3], [2.02, 5.0], [2.16, 5.6], [2.3, 6.4], [2.4, 7.2], [2.46, 7.75]], armV = [[2.58, 7.78], [2.52, 7.2], [2.42, 6.4], [2.28, 5.6], [2.14, 5.0], [2.0, 4.2], [1.84, 3.4], [1.5, 2.9], [.8, 2.72]];
      const beinA = [[.5, 7.35], [.84, 8.3], [.86, 9.4], [.78, 10.4], [.8, 11.5], [.74, 12.6], [.62, 13.6], [.6, 14.3]], beinV = [[.44, 14.3], [.5, 13.6], [.6, 12.6], [.64, 11.5], [.62, 10.4], [.7, 9.4], [.68, 8.3], [.36, 7.4]];
      const schleifen = [
        kreis(null, 0, [pRK, [.2, 3.75], [.24, 3.38], [.55, 3.36], [.82, 3.55], [.93, 3.9]], [[.86, 4.2], [.62, 4.05], pLV], null, 0, true), /* Lungenkreislauf, linke Lunge */
        kreis(null, 0, [pRK, [.2, 3.75], [.22, 3.38], [-.3, 3.36], [-.7, 3.5], [-.92, 3.9]], [[-.85, 4.2], [-.5, 4.1], [-.1, 3.92], pLV], null, 0, true), /* rechte Lunge */
        kreis(AO, 3, [[.2, 2.6], [.22, 2.1], [.3, 1.6], [.36, 1.15], [.3, .8]], [[-.3, .8], [-.36, 1.15], [-.3, 1.6], [-.26, 2.1]], OHV, 0), /* Kopf: Halsschlagader, Drosselvene */
        kreis(AO, 4, armA, [...armV, [.2, 2.62]], OHV, 0), kreis(AO, 3, [[-.3, 2.86], ...sp(armA)], sp(armV), OHV, 0), /* Arme */
        kreis(AO, 8, [[-.1, 5.2], [-.45, 5.3]], [[-.6, 5.12], [-.35, 4.98]], UHV, 4), /* Leber */
        kreis(AO, 9, [[.4, 5.62], [.6, 5.66]], [[.6, 5.82], [.3, 5.86]], UHV, 2), kreis(AO, 9, [[-.3, 5.6], [-.6, 5.66]], [[-.6, 5.82], [-.35, 5.86]], UHV, 2), /* Nieren */
        kreis(AO, 10, [[.1, 6.5], [.12, 6.8]], [[-.2, 6.8], [-.3, 6.5], [-.42, 6.0], [-.45, 5.6], [-.32, 5.2]], UHV, 4), /* Darm: das Blut fließt über die Pfortader erst durch die Leber */
        kreis(AO, 11, beinA, beinV, UHV, 0), kreis(AO, 11, sp(beinA), sp(beinV), UHV, 0)]; /* Beine */
      const herz = glattKurve([[-.42, -.18], [-.3, -.46], [0, -.52], [.3, -.5], [.52, -.3], [.57, .02], [.46, .36], [.3, .6], [.06, .46], [-.24, .26], [-.42, .06]], true, 6);
      return KG = { umriss, hirn, lungen, leber, nieren, dickdarm, duenndarm, muskeln, AO, UHV, OHV, schleifen, herz }; };
    // ruhender Teil des Bildes (Körper, Organe, Gefäße, Beschriftung) – wird einmal gemalt und zwischengespeichert
    const koerperMalen = (k, u, dunkel) => { const G = koerperGeo(), ink = L.farbe('text'), zf = L.zufall(11);
      const pf = (P, zu) => { k.beginPath(); P.forEach(([x, y], i) => i ? k.lineTo(x * u, y * u) : k.moveTo(x * u, y * u)); if (zu) k.closePath(); };
      const vl = (x1, y1, x2, y2, ...f) => { const g = k.createLinearGradient(x1 * u, y1 * u, x2 * u, y2 * u); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
      const organ = (P, fuell, rand) => { pf(P, true); k.fillStyle = fuell; k.fill(); k.strokeStyle = rand; k.lineWidth = 1.2; k.stroke(); };
      const rohr = (P, b, f, hell) => { k.lineCap = 'round'; k.lineJoin = 'round'; pf(P); k.strokeStyle = 'rgba(0,0,0,.2)'; k.lineWidth = b + 2.4; k.stroke(); pf(P); k.strokeStyle = f; k.lineWidth = b; k.stroke(); pf(P); k.strokeStyle = hell; k.lineWidth = b * .3; k.stroke(); };
      k.lineJoin = 'round'; k.lineCap = 'round';
      // Körper: weiche Fläche, zum Rand hin etwas dichter (wirkt plastisch), feine Kontur
      pf(G.umriss, true); k.fillStyle = dunkel ? vl(0, 0, 0, 15, 'rgba(176,192,220,.26)', 'rgba(120,138,170,.15)') : vl(0, 0, 0, 15, '#f7dfcf', '#ecc8b2'); k.fill();
      k.save(); pf(G.umriss, true); k.clip(); for (const [b, a] of [[u * .95, .05], [u * .5, .06], [u * .2, .09]]) { pf(G.umriss, true); k.strokeStyle = dunkel ? `rgba(205,218,240,${a})` : `rgba(170,100,70,${a})`; k.lineWidth = b; k.stroke(); } k.restore();
      pf(G.umriss, true); k.strokeStyle = dunkel ? 'rgba(214,224,240,.62)' : 'rgba(140,90,66,.72)'; k.lineWidth = 1.5; k.stroke();
      k.strokeStyle = dunkel ? 'rgba(214,224,240,.2)' : 'rgba(140,90,66,.28)'; k.lineWidth = 1.2; /* Andeutung von Schlüsselbein und Kniescheibe */
      for (const s of [-1, 1]) { k.beginPath(); k.moveTo(s * .16 * u, 2.74 * u); k.quadraticCurveTo(s * .8 * u, 2.64 * u, s * 1.5 * u, 2.88 * u); k.stroke(); k.beginPath(); k.ellipse(s * .76 * u, 10.42 * u, .24 * u, .3 * u, 0, 0, 7); k.stroke(); }
      // Gehirn (zwei Hälften mit Windungen)
      organ(G.hirn, vl(-.4, .2, .4, 1.2, '#f8c9d2', '#e7a3b3', '#d1849a'), '#a9627a');
      k.save(); pf(G.hirn, true); k.clip(); k.strokeStyle = 'rgba(140,60,90,.42)'; k.lineWidth = 1.1;
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = .3 + i * .135, w = (i % 2 ? .1 : -.08); k.beginPath(); k.moveTo(s * .06 * u, y * u); k.bezierCurveTo(s * .2 * u, (y + w) * u, s * .36 * u, (y - w) * u, s * .6 * u, (y + w * .5) * u); k.stroke(); }
      k.strokeStyle = 'rgba(120,50,80,.6)'; k.lineWidth = 1.4; k.beginPath(); k.moveTo(0, .2 * u); k.lineTo(0, 1.2 * u); k.stroke(); k.restore();
      // Luftröhre mit Knorpelspangen und den beiden Hauptbronchien
      const lr = dunkel ? '#aebbd0' : '#c3cedc'; k.strokeStyle = 'rgba(0,0,0,.18)'; k.lineWidth = .24 * u + 2; k.beginPath(); k.moveTo(0, 2.14 * u); k.lineTo(0, 3.18 * u); k.stroke();
      k.strokeStyle = lr; k.lineWidth = .24 * u; k.beginPath(); k.moveTo(0, 2.14 * u); k.lineTo(0, 3.18 * u); k.stroke(); k.lineWidth = .15 * u; for (const s of [-1, 1]) { k.beginPath(); k.moveTo(0, 3.14 * u); k.quadraticCurveTo(s * .2 * u, 3.3 * u, s * .42 * u, 3.6 * u); k.stroke(); }
      k.strokeStyle = 'rgba(70,90,120,.45)'; k.lineWidth = 1; for (let y = 2.24; y < 3.12; y += .12) { k.beginPath(); k.moveTo(-.11 * u, y * u); k.lineTo(.11 * u, y * u); k.stroke(); }
      // Lungenflügel mit Bronchienbaum und Lungenbläschen
      G.lungen.forEach((P, i) => { const s = i ? 1 : -1; organ(P, vl(s * .15, 3, s * 1.2, 4.9, '#f9c3cc', '#ee9fb0', '#d97f96'), '#b0627a'); k.save(); pf(P, true); k.clip();
        k.strokeStyle = 'rgba(255,255,255,.5)'; for (const [x, y, b] of [[.78, 3.25, 2], [1.02, 3.95, 2.2], [.95, 4.6, 2], [.5, 4.5, 1.6]]) { k.lineWidth = b; k.beginPath(); k.moveTo(s * .3 * u, 3.62 * u); k.quadraticCurveTo(s * (.3 + x) / 2 * u, (3.62 + y) / 2 * u - .06 * u, s * x * u, y * u); k.stroke();
          k.lineWidth = 1; for (const w of [-.5, .5]) { const mx = s * (.3 + (x - .3) * .6), my = 3.62 + (y - 3.62) * .6; k.beginPath(); k.moveTo(mx * u, my * u); k.lineTo((mx + s * .22 * Math.cos(w + (y - 3.9))) * u, (my + .22 * Math.sin(w + (y - 3.9))) * u); k.stroke(); } }
        k.fillStyle = 'rgba(255,255,255,.3)'; for (let j = 0; j < 46; j++) { k.beginPath(); k.arc(s * (.2 + zf() * 1.02) * u, (3 + zf() * 1.95) * u, u * (.025 + zf() * .02), 0, 7); k.fill(); } k.restore(); });
      // Leber, Nieren, Darm
      organ(G.leber, vl(-1.1, 4.9, .3, 5.8, '#b8553c', '#9a4030', '#7a2c22'), '#5e2019'); k.strokeStyle = 'rgba(70,20,15,.5)'; k.lineWidth = 1.1; k.beginPath(); k.moveTo(-.22 * u, 4.95 * u); k.quadraticCurveTo(-.3 * u, 5.3 * u, -.2 * u, 5.55 * u); k.stroke();
      k.fillStyle = 'rgba(255,225,205,.2)'; k.beginPath(); k.ellipse(-.7 * u, 5.15 * u, .32 * u, .1 * u, -.1, 0, 7); k.fill();
      G.nieren.forEach((P, i) => { const s = i ? 1 : -1; organ(P, vl(s * .55, 5.4, s * .95, 6.05, '#c0604f', '#93382f'), '#5e2019'); k.fillStyle = 'rgba(255,225,205,.22)'; k.beginPath(); k.ellipse(s * .82 * u, 5.58 * u, .06 * u, .12 * u, s * .3, 0, 7); k.fill(); });
      pf(G.dickdarm); k.strokeStyle = '#a9644f'; k.lineWidth = .3 * u; k.stroke(); pf(G.dickdarm); k.strokeStyle = '#dfa188'; k.lineWidth = .3 * u - 2.4; k.stroke(); pf(G.dickdarm); k.save(); k.translate(-.03 * u, -.03 * u); k.strokeStyle = 'rgba(255,235,220,.3)'; k.lineWidth = .07 * u; k.stroke(); k.restore();
      k.strokeStyle = 'rgba(130,65,45,.55)'; k.lineWidth = 1; for (let i = 3; i < G.dickdarm.length - 2; i += 3) { const [x, y] = G.dickdarm[i], [x2, y2] = G.dickdarm[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; k.beginPath(); k.moveTo((x + Math.cos(a) * .13) * u, (y + Math.sin(a) * .13) * u); k.lineTo((x - Math.cos(a) * .13) * u, (y - Math.sin(a) * .13) * u); k.stroke(); } /* Einschnürungen des Dickdarms */
      pf(G.duenndarm); k.strokeStyle = '#b97a64'; k.lineWidth = .19 * u; k.stroke(); pf(G.duenndarm); k.strokeStyle = '#f0c0aa'; k.lineWidth = .19 * u - 2.2; k.stroke();
      // Beinmuskeln (Oberschenkel und Wade) mit Faserverlauf
      G.muskeln.forEach((P, i) => { const s = i < 2 ? -1 : 1, wade = i % 2; organ(P, vl(s * .5, 0, s * 1.3, 0, 'rgba(214,84,80,.6)', 'rgba(160,44,52,.6)'), 'rgba(110,25,35,.55)'); k.save(); pf(P, true); k.clip(); k.strokeStyle = 'rgba(255,215,205,.2)'; k.lineWidth = 1;
        for (let j = -4; j <= 4; j++) { k.beginPath(); if (wade) { k.moveTo(s * (.78 + j * .07) * u, 10.9 * u); k.quadraticCurveTo(s * (.8 + j * .09) * u, 12 * u, s * (.66 + j * .03) * u, 13.4 * u); } else { k.moveTo(s * (.95 + j * .09) * u, 7.8 * u); k.quadraticCurveTo(s * (.95 + j * .11) * u, 9 * u, s * (.8 + j * .04) * u, 10.3 * u); } k.stroke(); } k.restore(); });
      // Gefäße: erst Venen (blau), dann Arterien (rot); im Lungenkreislauf ist es umgekehrt. Dazwischen die Haargefäße
      const b = Math.max(3, u * .085), bS = Math.max(5, u * .17), R = ['#cf2a2a', 'rgba(255,190,185,.6)'], B = ['#3d5fc4', 'rgba(185,205,255,.6)'];
      G.schleifen.forEach(sl => { if (sl.lunge) rohr(sl.a, b * 1.25, ...B); else rohr(sl.v, b, ...B); }); rohr(G.UHV, bS, ...B); rohr(G.OHV, bS, ...B);
      G.schleifen.forEach(sl => { if (sl.lunge) rohr(sl.v, b * 1.25, ...R); else rohr(sl.a, b, ...R); }); rohr(G.AO, bS, ...R);
      G.schleifen.forEach(sl => { const [ax, ay] = sl.a.at(-1), [bx, by] = sl.v[0], d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d, g = k.createLinearGradient(ax * u, ay * u, bx * u, by * u);
        g.addColorStop(0, sl.lunge ? '#4f6fd0' : '#e03a3a'); g.addColorStop(1, sl.lunge ? '#e03a3a' : '#4f6fd0'); k.strokeStyle = g; k.lineWidth = 1.1;
        for (let j = -3; j <= 3; j++) { const w = j * Math.max(.07, d * .16); k.beginPath(); k.moveTo(ax * u, ay * u); k.quadraticCurveTo(((ax + bx) / 2 + nx * w) * u, ((ay + by) / 2 + ny * w) * u, bx * u, by * u); k.stroke(); } });
      if (!beschr) return;
      const fs = Math.max(13, Math.round(u * .28)), marke = (t, x, y, s, ly = y) => M.beschriftung(k, t, x * u, y * u, s * 3.1 * u, ly * u, { leicht: true, al: s < 0 ? 'right' : 'left', k: fs / 13 }); // leichte Beschriftung mit Halo
      marke('Gehirn', .44, .62, 1); marke('Herz', .62, 4.0, 1, 3.75); marke('Arme', 2.12, 4.85, 1, 4.7); marke('Nieren', .88, 5.74, 1, 5.7); marke('Darm', .86, 6.7, 1);
      marke('Lunge: O₂ aufnehmen, CO₂ abgeben', -.95, 3.55, -1); marke('Leber', -.9, 5.4, -1); marke('Beinmuskeln', -1.18, 8.9, -1);
      k.fillStyle = L.farbe('muted'); k.textAlign = 'center'; k.font = `${Math.max(12, Math.round(u * .26))}px Segoe UI`; k.fillText('rot: sauerstoffreich · blau: sauerstoffarm · in den Haargefäßen (Kapillaren) wird getauscht', 0, 15.62 * u); };
    function koerperZeichnen(W, Hh, w) { // Mensch mit Lungen- und Körperkreislauf
      const G = koerperGeo(), u = Math.min(W * .06, (Hh - 64) / 15.9), cx = Math.round(W * .42), top = 14, dunkel = L.dunkel();
      const d = (c.getTransform ? Math.abs(c.getTransform().a) : 1) || 1, key = [Math.round(W), Math.round(Hh), dunkel, beschr, d].join('|');
      if (key !== kKey || !kBild) { kBild = kBild || document.createElement('canvas'); kBild.width = Math.max(1, Math.round(W * d)); kBild.height = Math.max(1, Math.round(Hh * d)); const k = kBild.getContext('2d'); k.setTransform(d, 0, 0, d, 0, 0); k.clearRect(0, 0, W, Hh); k.translate(cx, top); koerperMalen(k, u, dunkel); kKey = key; }
      c.drawImage(kBild, 0, 0, W, Hh);
      // fließende Blutkörperchen: bis zu den Haargefäßen in der Farbe der Arterie, danach in der Farbe der Vene
      G.schleifen.forEach((sl, i) => { const n = Math.max(6, Math.round(sl.ges / .55));
        for (let j = 0; j < n; j++) { const s = (fluss * .6 * (6 / sl.ges) + j / n + i * .11) % 1, r = s * sl.ges; let q = 1; while (q < sl.len.length - 1 && sl.len[q] < r) q++;
          const t = (r - sl.len[q - 1]) / (sl.len[q] - sl.len[q - 1] || 1), [x1, y1] = sl.P[q - 1], [x2, y2] = sl.P[q], vorKap = r < sl.bisK;
          blutkoerperchen(cx + (x1 + (x2 - x1) * t) * u, top + (y1 + (y2 - y1) * t) * u, sl.lunge ? !vorKap : vorKap, Math.max(2.6, u * .075)); } });
      // schlagendes Herz: rechte Hälfte (im Bild links) sauerstoffarm, linke Hälfte sauerstoffreich
      const kk = 1 - .08 * zyklus(phase).kammer, pf = () => { c.beginPath(); G.herz.forEach(([x, y], i) => i ? c.lineTo(x * u, y * u) : c.moveTo(x * u, y * u)); c.closePath(); };
      c.save(); c.translate(cx + .12 * u, top + 3.98 * u); c.scale(kk, kk); c.lineJoin = 'round';
      pf(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 5; c.stroke(); c.save(); pf(); c.clip();
      c.fillStyle = '#3f5fc0'; c.fillRect(-u, -u, 2 * u, 2 * u); c.fillStyle = '#cc2b2b'; c.beginPath(); c.moveTo(-.04 * u, -.7 * u); c.quadraticCurveTo(.02 * u, .1 * u, .34 * u, .7 * u); c.lineTo(u, .7 * u); c.lineTo(u, -.7 * u); c.closePath(); c.fill();
      const hg = c.createRadialGradient(-.15 * u, -.25 * u, u * .05, .1 * u, .05 * u, u * .75); hg.addColorStop(0, 'rgba(255,255,255,.34)'); hg.addColorStop(.5, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = hg; c.fillRect(-u, -u, 2 * u, 2 * u);
      c.strokeStyle = 'rgba(40,5,15,.55)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-.04 * u, -.7 * u); c.quadraticCurveTo(.02 * u, .1 * u, .34 * u, .7 * u); c.stroke();
      c.strokeStyle = 'rgba(255,225,200,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-.4 * u, -.12 * u); c.quadraticCurveTo(.05 * u, -.26 * u, .55 * u, -.12 * u); c.stroke(); /* Herzkranzfurche zwischen Vorhöfen und Kammern */
      c.restore(); pf(); c.strokeStyle = '#4a0b12'; c.lineWidth = 1.6; c.stroke(); c.restore();
    }
    v.loop(dt => {
      zeit += dt; const w = werte(), W = C.w, Hh = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, Hh);
      const tempo = zaehlen ? 1 : zeitlupe; // zum Pulszählen immer Echtzeit
      const vor = phase; phase = (phase + dt * tempo * w.hf / 60) % 1; const schlag = phase < vor; if (schlag) { if (zaehlen) zaehlen.n++; }
      if (ton && ((vor < .12 && phase >= .12) || (vor < .45 && phase >= .45))) schlagTon(); // „Lub – Dub“: 1. und 2. Herzton
      const z0 = zyklus(phase); fluss += dt * (zaehlen ? 1 : zeitlupe) * w.hmv / 5 * .35 * (.6 + 1.4 * z0.kammer);
      const zyk = dt * tempo * w.hf / 60; fVen += zyk * (.25 + .3 * (1 - z0.kammer)); if (phase < .12 || phase >= .45) fAV += zyk * 1.1; fArt += z0.taschenOffen ? zyk * 2.2 : zyk * .04;
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T3 Schemafläche
      if (ansicht === 'herz') herzZeichnen(W, Hh, w, z0); else koerperZeichnen(W, Hh, w);
      // EKG-Streifen unten (läuft mit)
      ekg.push(ekgWert(phase)); if (ekg.length > 360) ekg.shift();
      const ew = Math.min(W * .32, 360), ex = W - ew - 26, ey = Hh - 46; M.karte(c, ex - 10, ey - 40, ew + 20, 70, { streifen: false });
      const ekgF = M.hd('#15803d', '#4ade80'); c.strokeStyle = ekgF; c.lineWidth = 2; c.beginPath(); ekg.forEach((e, i) => { const x = ex + i / 360 * ew, y = ey - e * 30; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
      M.text(c, 'EKG', ex - 2, ey - 22, { stufe: 'achse', farbe: ekgF });
      if (ansicht === 'herz') { // feste Liste der drei Phasen – die aktuelle wird hervorgehoben (statt wechselndem Text)
        const PH = [['1', 'Vorhöfe ziehen sich zusammen', 'Blut strömt in die Kammern'], ['2', 'Kammern ziehen sich zusammen (Systole)', 'Segelklappen zu, Taschenklappen auf: Blut in Lungenarterie und Aorta'], ['3', 'Herz entspannt sich (Diastole)', 'Taschenklappen zu, Blut strömt in Vorhöfe und Kammern']];
        const akt = phase < .12 ? 0 : phase < .45 ? 1 : 2, bw = Math.min(330, W * .27), y0 = Hh - 3 * 64 - 8; PH.forEach(([n, t1, t2], i) => { const y = y0 + i * 64, an = i === akt; M.karte(c, 14, y, bw, 58, { aktiv: an, streifen: an, farbe: M.BEDEUTUNG.o2reich }); // Schrittkarte: aktive Phase mit Rand und Streifen
          c.fillStyle = an ? M.hd('#be123c', '#fda4af') : ink; c.font = M.font(14, 700); c.textAlign = 'left'; c.fillText(n + '. ' + t1, 34, y + 21); c.font = M.font(13); c.fillStyle = an ? ink : L.farbe('muted'); umbruchH(t2, bw - 34, c).slice(0, 2).forEach((q, k) => c.fillText(q, 34, y + 37 + k * 15)); });
        if (tempo < 1) M.text(c, `Zeitlupe ${Math.round(tempo * 100)} % – die Zahlen zeigen die echten Werte`, 16, y0 - 8, { stufe: 'hinweis', halo: true }); }
      // Anzeige
      M.karte(c, W - 250, 16, 234, 150, { streifen: false }); const pulsF = M.hd('#be123c', '#fca5a5'); c.fillStyle = pulsF; c.font = `700 40px ${M.MONO}`; c.textAlign = 'center'; c.fillText(`${w.hf}`, W - 133, 66);
      if (schlag || phase < .1) { c.fillStyle = M.hd('rgba(220,38,38,.9)', 'rgba(248,113,113,.9)'); c.beginPath(); c.arc(W - 225, 46, 7, 0, 7); c.fill(); }
      c.fillStyle = ink; c.font = M.font(13, 600); c.fillText('Schläge pro Minute', W - 133, 86); c.fillText(`Schlagvolumen ${zk(w.sv, 0)} mL`, W - 133, 112); c.fillText(`Herzminutenvolumen ${z(w.hmv, 1)} L/min`, W - 133, 132);
      if (zaehlen) { zaehlen.t += dt; c.fillStyle = M.hd('#a16207', '#fde047'); c.fillText(`Zählen: ${zaehlen.n} Schläge – noch ${Math.ceil(15 - zaehlen.t)} s`, W - 133, 156); if (zaehlen.t >= 15) { messungen.push({ bel: w.name, trainiert, n: zaehlen.n, hf: zaehlen.n * 4 }); L.toast(`${zaehlen.n} Schläge in 15 s → ${zaehlen.n * 4} pro Minute`); zaehlen = null; v.aktualisiere(); } }
      M.status(c, `${w.name}${trainiert ? ' (trainiert)' : ''}`, null, { k: M.skala(W, Hh) });
    });
    v.zeiger(C.cv, { down: p => { if (ansicht !== 'herz') return; const t = herzTeile.find(q => q.test(p.x, p.y)); markiert = t && markiert !== t.name ? t.name : null; } });
    v.regler.append(v.titel('Ansicht'), v.wahl([['herz', '🫀 Herz im Schnitt'], ['koerper', '🧍 Kreislauf im Körper']], ansicht, a => { ansicht = a; }),
      v.text('Tippe im Schnittbild auf ein Teil: Es leuchtet auf und du liest, was es tut.'),
      v.slider({ label: 'Zeitlupe (Animation)', min: .1, max: 1, step: .05, wert: zeitlupe, format: q => Math.round(q * 100) + ' %', onInput: q => { zeitlupe = q; } }),
      v.wahl([[true, '🏷 Beschriftung an'], [false, 'aus']], beschr, b => { beschr = b; }),
      v.titel('Belastung'), v.wahl(Object.entries(BELASTUNG).map(([k2, b]) => [k2, b[0]]), bel, w => { bel = w; }),
      v.titel('Person'), v.wahl([[false, 'untrainiert'], [true, 'Ausdauer-trainiert']], trainiert, w => { trainiert = w; }),
      h('div', { class: 'reihe' }, v.knopf('⏱ Puls 15 s zählen', () => { zaehlen = { n: 0, t: 0 }; }, 'prim'), v.knopf('🔈 Herztöne an/aus', () => { ton = !ton; })),
      v.text('Rot: sauerstoffreiches Blut, blau/violett: sauerstoffarmes Blut. Werte sind typische Mittelwerte für Jugendliche/Erwachsene.'));
    v.schritte([
      { text: 'Schau dir das <b>Herz im Schnitt</b> an. Wann sind die <b>Segelklappen</b> geschlossen, wann die <b>Taschenklappen</b>? Schalte die Herztöne ein.', tipp: 'Beim Zusammenziehen der Kammern schließen die Segelklappen (1. Herzton), danach die Taschenklappen (2. Herzton). So fließt das Blut nur in eine Richtung.' },
      { text: 'Verfolge das Blut: Aus welcher Herzhälfte fließt es <b>zur Lunge</b>, aus welcher <b>in den Körper</b>? Wechsle auch zur Ansicht <b>Kreislauf im Körper</b>.', tipp: 'Die rechte Herzhälfte pumpt sauerstoffarmes Blut zur Lunge, die linke sauerstoffreiches Blut in den Körper (doppelter Kreislauf).' },
      { text: 'Zähle den Puls in <b>Ruhe</b> (15 s, mal 4).', pruef: () => messungen.some(m => m.bel === 'Sitzen') },
      { text: 'Zähle den Puls beim <b>Joggen</b> oder <b>Sprint</b>. Warum schlägt das Herz schneller?', pruef: () => messungen.some(m => m.bel === 'Joggen' || m.bel === 'Sprint'), tipp: 'Die Muskeln brauchen mehr Sauerstoff und Nährstoffe.' },
      { text: 'Vergleiche eine <b>trainierte</b> Person in Ruhe. Was ist anders?', pruef: () => messungen.some(m => m.trainiert) },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [messungen.length ? v.tabelle(['Belastung', 'Person', 'gezählt (15 s)', 'Puls pro Minute'], messungen.map(m => [m.bel, m.trainiert ? 'trainiert' : 'untrainiert', m.n, m.hf])) : v.text('Noch keine Pulsmessung.'),
      v.tabelle(['Belastung', 'Puls', 'Schlagvolumen', 'Herzminutenvolumen'], Object.keys(BELASTUNG).map(k2 => { const bb = bel; bel = k2; const w = werte(); bel = bb; return [w.name, w.hf + '/min', zk(w.sv, 0) + ' mL', z(w.hmv, 1) + ' L/min']; })),
      v.merke('Doppelter Kreislauf:', 'Lungenkreislauf: rechte Herzkammer → Lunge (O₂ aufnehmen) → linker Vorhof. Körperkreislauf: linke Herzkammer → Körper (O₂ abgeben) → rechter Vorhof.'),
      v.merke('Herzminutenvolumen:', 'Herzfrequenz · Schlagvolumen, in Ruhe etwa 5 L pro Minute. Bei Anstrengung steigt es auf das Drei- bis Vierfache.'),
      v.merke('Training:', 'Ausdauertraining vergrößert das Schlagvolumen. Das Herz schafft dieselbe Arbeit mit weniger Schlägen – der Ruhepuls sinkt.')]);
    v.intern = { werte: (b2, tr) => { bel = b2; trainiert = tr; return werte(); }, markiere: n => { markiert = n; }, setze: (k, wert) => { if (k === 'ansicht') ansicht = wert; if (k === 'phase') phase = wert; }, teile: () => herzTeile.map(t => t.name) };
  }
});

// =====================================================================
// Stammbaumanalyse: Für jeden Erbgang werden alle Genotyp-Zuordnungen geprüft (vollständige Suche).
// Ein Erbgang ist möglich, wenn sich jeder Person ein passender Genotyp zuordnen lässt.
// =====================================================================
// Person: [id, m/w, betroffen, vater, mutter, generation, position]
const STAMMBAEUME = {
  albino: { name: 'Albinismus', p: [[1, 'm', 0, 0, 0, 1, 1], [2, 'w', 0, 0, 0, 1, 2], [3, 'w', 0, 1, 2, 2, 1], [4, 'm', 0, 1, 2, 2, 2], [5, 'w', 1, 1, 2, 2, 3], [6, 'm', 0, 0, 0, 2, 4], [7, 'm', 0, 6, 5, 3, 2], [8, 'w', 0, 6, 5, 3, 3]] },
  finger: { name: 'Kurzfingrigkeit', p: [[1, 'm', 1, 0, 0, 1, 1], [2, 'w', 0, 0, 0, 1, 2], [3, 'm', 1, 1, 2, 2, 2], [4, 'w', 0, 1, 2, 2, 1], [5, 'w', 1, 0, 0, 2, 3], [6, 'm', 0, 3, 5, 3, 1], [7, 'w', 1, 3, 5, 3, 2], [8, 'm', 1, 3, 5, 3, 3]] },
  rotgruen: { name: 'Rot-Grün-Sehschwäche', p: [[1, 'm', 0, 0, 0, 1, 1], [2, 'w', 0, 0, 0, 1, 2], [3, 'w', 0, 1, 2, 2, 2], [4, 'm', 1, 1, 2, 2, 1], [5, 'm', 0, 0, 0, 2, 3], [6, 'm', 1, 5, 3, 3, 1], [7, 'w', 0, 5, 3, 3, 2], [8, 'm', 0, 5, 3, 3, 3]] }
};
const ERBGANG = { ad: 'autosomal-dominant', ar: 'autosomal-rezessiv', xr: 'X-chromosomal-rezessiv' };
function pruefe(baum, eg) { // liefert {moeglich, genotypen: Map id → Set}
  const P = baum.p, ids = P.map(x => x[0]), per = Object.fromEntries(P.map(x => [x[0], x]));
  const opt = x => { const [, g, betr] = x; if (eg === 'xr' && g === 'm') return betr ? ['Xa Y'] : ['XA Y']; const geno = eg === 'xr' ? ['XA XA', 'XA Xa', 'Xa Xa'] : ['AA', 'Aa', 'aa'];
    return geno.filter(gt => { const krank = eg === 'ad' ? gt.includes('A') : eg === 'ar' ? gt === 'aa' : gt === 'Xa Xa'; return krank === !!betr; }); };
  const allele = gt => gt.split(eg === 'xr' ? ' ' : '').filter(Boolean);
  const passt = (kind, vg, mg, geschlecht) => { const kA = allele(kind); if (eg !== 'xr') { const [a, b] = kA; return (allele(vg).includes(a) && allele(mg).includes(b)) || (allele(vg).includes(b) && allele(mg).includes(a)); }
    if (geschlecht === 'm') return allele(mg).includes(kA[0]); // Sohn: X von der Mutter, Y vom Vater
    const vx = allele(vg)[0]; return (kA[0] === vx && allele(mg).includes(kA[1])) || (kA[1] === vx && allele(mg).includes(kA[0])); };
  const moeglich = new Map(ids.map(i => [i, new Set()])), zuord = {};
  let gefunden = false;
  const suche = k => { if (k === ids.length) { gefunden = true; ids.forEach(i => moeglich.get(i).add(zuord[i])); return; }
    const x = per[ids[k]]; for (const gt of opt(x)) { zuord[x[0]] = gt; const vOk = !x[3] || passt(gt, zuord[x[3]], zuord[x[4]], x[1]); if (vOk) suche(k + 1); } delete zuord[x[0]]; };
  suche(0); return { moeglich: gefunden, genotypen: moeglich };
}
L.versuch({ id: 'stammbaum', fach: 'biologie', bereich: 'Genetik', icon: '🌳', titel: 'Stammbaumanalyse', jg: '9–10',
  kurz: 'Stammbäume mit Merkmalsträgern: Ist der Erbgang dominant, rezessiv oder X-chromosomal? Die App prüft jede Vermutung und zeigt mögliche Genotypen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let bk = 'albino', vermutung = null, zeigeGeno = false, gepruefte = new Set();
    v.loop(() => {
      const W = C.w, Hh = C.h, ink = L.farbe('text'), B = STAMMBAEUME[bk], P = B.p; c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); const leer = M.farbe('surface'); // T3 Schemafläche; Symbole ohne Merkmal in Kartenfarbe
      // auf die Bühne skaliert: Generationen untereinander (I, II, III), Kinder mittig unter ihren Eltern
      const kf = L.clamp(Math.min(W / 900, Hh / 600), 1, 1.5), pos = {}, x0 = 150, top = 130, dy = Math.min(190, (Hh - top - 120) / 2), dx = Math.min(240, (W - 2 * x0) / 4), mitte = W / 2 + 20;
      [1, 2].forEach(g => { const liste = P.filter(x => x[5] === g); liste.forEach(x => { pos[x[0]] = [mitte + (x[6] - (liste.length + 1) / 2) * dx, top + (g - 1) * dy]; }); });
      const kinderVon = new Map(); P.filter(x => x[5] === 3).forEach(x => { const s = x[3] + '-' + x[4]; if (!kinderVon.has(s)) kinderVon.set(s, []); kinderVon.get(s).push(x); });
      for (const [s, liste] of kinderVon) { const [a, b] = s.split('-').map(Number), m = (pos[a][0] + pos[b][0]) / 2; liste.sort((p, q) => p[6] - q[6]).forEach((x, i) => { pos[x[0]] = [m + (i - (liste.length - 1) / 2) * dx, top + 2 * dy]; }); }
      const res = vermutung ? pruefe(B, vermutung) : null, gr = Math.round(26 * kf);
      c.fillStyle = L.farbe('muted'); c.font = M.font(Math.round(24 * kf), 700); c.textAlign = 'center'; ['I', 'II', 'III'].forEach((t, i) => c.fillText(t, 60, top + i * dy + 9 * kf)); // Generationen
      c.strokeStyle = ink; c.lineWidth = 2.5;
      // Partnerlinien und Kinder
      const paare = new Map(); P.forEach(x => { if (x[3]) { const k = x[3] + '-' + x[4]; if (!paare.has(k)) paare.set(k, []); paare.get(k).push(x[0]); } });
      for (const [k, kinder] of paare) { const [vId, mId] = k.split('-').map(Number), a = pos[vId], b = pos[mId], my = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        const ky = pos[kinder[0]][1] - gr - 22 * kf; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx, ky); c.stroke(); const xs = kinder.map(kk => pos[kk][0]); c.beginPath(); c.moveTo(Math.min(mx, ...xs), ky); c.lineTo(Math.max(mx, ...xs), ky); c.stroke(); xs.forEach(xx => { c.beginPath(); c.moveTo(xx, ky); c.lineTo(xx, ky + 22 * kf); c.stroke(); }); }
      const symbol = (px, py, r, m, betr) => { c.fillStyle = betr ? ink : leer; c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); if (m) c.rect(px - r, py - r, 2 * r, 2 * r); else c.arc(px, py, r, 0, 7); c.fill(); c.stroke(); };
      for (const x of P) { const [px, py] = pos[x[0]]; symbol(px, py, gr, x[1] === 'm', x[2]);
        c.fillStyle = x[2] ? leer : ink; c.font = M.font(Math.round(14 * kf), 700); c.textAlign = 'center'; c.fillText(String(x[0]), px, py + 5 * kf);
        if (res && zeigeGeno && res.moeglich) { const g = [...res.genotypen.get(x[0])]; c.fillStyle = M.hd('#2563eb', '#93c5fd'); c.font = M.font(Math.round(14 * kf), 600); c.fillText(g.join(' oder ').replace(/X([Aa])/g, (m, a) => 'X' + (a === 'A' ? 'ᴬ' : 'ᵃ')), px, py + gr + 20 * kf); } }
      M.text(c, `Stammbaum: ${B.name}`, 16, 32, { stufe: 'titel', k: 1.25, halo: true });
      // Legende mit echten Symbolen
      c.font = M.font(17); let lx = 20; [['Mann', true, false], ['Frau', false, false], ['Mann mit Merkmal', true, true], ['Frau mit Merkmal', false, true]].forEach(([t, m, b]) => { symbol(lx + 11, 66, 11, m, b); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(t, lx + 30, 72); lx += 48 + c.measureText(t).width; });
      if (res) { const kt = M.karte(c, 8, Hh - 66, W - 16, 60, { farbe: res.moeglich ? 'gut' : 'warn' }); c.textAlign = 'left'; c.font = M.font(19, 700); c.fillStyle = res.moeglich ? L.farbe('gut') : L.farbe('warn'); c.fillText(res.moeglich ? `✓ ${ERBGANG[vermutung]} ist möglich.` : `✗ ${ERBGANG[vermutung]} ist ausgeschlossen.`, kt.ix, Hh - 41);
        c.font = M.font(16); c.fillStyle = ink; c.fillText(grund(B, vermutung, res), kt.ix, Hh - 18); } // Ergebnis als Karte mit Farbstreifen
    });
    const grund = (B, eg, res) => { const P = B.p, per = Object.fromEntries(P.map(x => [x[0], x]));
      if (res.moeglich) return eg === 'xr' ? 'Passend: Betroffene sind (fast) nur Männer; sie erben das Merkmal über ihre gesunde Mutter (Überträgerin).' : 'Allen Personen lassen sich passende Genotypen zuordnen.';
      for (const x of P) { if (!x[3]) continue; const v0 = per[x[3]], m0 = per[x[4]];
        if (eg === 'ad' && x[2] && !v0[2] && !m0[2]) return `Person ${x[0]} ist betroffen, beide Eltern nicht – bei dominantem Erbgang unmöglich.`;
        if (eg !== 'ad' && !x[2] && v0[2] && m0[2]) return `Person ${x[0]} ist gesund, obwohl beide Eltern betroffen sind – bei rezessivem Erbgang unmöglich.`;
        if (eg === 'xr' && x[1] === 'w' && x[2] && !v0[2]) return `Tochter ${x[0]} ist betroffen, ihr Vater aber nicht – bei X-chromosomal-rezessivem Erbgang unmöglich.`;
        if (eg === 'xr' && x[1] === 'm' && !x[2] && m0[2]) return `Sohn ${x[0]} ist gesund, obwohl die Mutter betroffen ist – bei X-chromosomal-rezessivem Erbgang unmöglich.`; }
      return 'Es lässt sich keine widerspruchsfreie Verteilung der Genotypen finden.'; };
    const egWahl = v.wahl(Object.entries(ERBGANG).map(([k, n]) => [k, n]), null, w => { vermutung = w; gepruefte.add(bk + ':' + w); });
    v.regler.append(v.titel('Stammbaum'), v.wahl(Object.entries(STAMMBAEUME).map(([k, b]) => [k, b.name]), bk, w => { bk = w; vermutung = null; egWahl.setze(null); }),
      v.titel('Meine Vermutung: Der Erbgang ist …'), egWahl, v.wahl([[false, 'Genotypen ausblenden'], [true, 'mögliche Genotypen zeigen']], zeigeGeno, w => { zeigeGeno = w; }),
      v.text('Die App prüft alle denkbaren Genotypen jeder Person. A = dominantes, a = rezessives Allel; Xᴬ/Xᵃ beim X-chromosomalen Erbgang.'));
    v.schritte([
      { text: 'Stammbaum <b>Albinismus</b>: Teste alle drei Vermutungen. Welche ist möglich?', pruef: () => ['ad', 'ar', 'xr'].every(e => gepruefte.has('albino:' + e)), tipp: 'Achte auf Person 5: Sie ist betroffen, ihre Eltern nicht.' },
      { text: 'Stammbaum <b>Kurzfingrigkeit</b>: Welche Familie entscheidet hier? Teste die drei Erbgänge.', pruef: () => ['ad', 'ar', 'xr'].every(e => gepruefte.has('finger:' + e)), tipp: 'Personen 3 und 5 sind beide betroffen – haben aber ein gesundes Kind (6).' },
      { text: 'Stammbaum <b>Rot-Grün-Sehschwäche</b>: Wer ist betroffen? Was fällt auf?', pruef: () => gepruefte.has('rotgruen:xr') },
      { text: 'Lass dir die <b>möglichen Genotypen</b> anzeigen. Bei welchen Personen ist der Genotyp sicher?', pruef: () => zeigeGeno },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [v.tabelle(['Stammbaum', ...Object.values(ERBGANG)], Object.entries(STAMMBAEUME).map(([k, b]) => [b.name, ...Object.keys(ERBGANG).map(e => pruefe(b, e).moeglich ? '✓ möglich' : '✗ ausgeschlossen')])),
      v.merke('Dominant:', 'Merkmal tritt in jeder Generation auf. Haben zwei gesunde Eltern ein betroffenes Kind, ist dominanter Erbgang ausgeschlossen.'),
      v.merke('Rezessiv:', 'Merkmal kann Generationen überspringen; gesunde Eltern können Merkmalsträger (heterozygot, Aa) sein. Zwei betroffene Eltern haben nur betroffene Kinder.'),
      v.merke('X-chromosomal-rezessiv:', 'Betroffen sind vor allem Männer (nur ein X-Chromosom). Eine betroffene Tochter hat immer einen betroffenen Vater.')]);
    v.intern = { pruefe: (b2, e) => pruefe(STAMMBAEUME[b2], e).moeglich };
  }
});

// =====================================================================
// Nahrungsnetz Wald: Pfeile „wird gefressen von“ ziehen; Prüfung, Trophiestufen, Ausfall einer Art
// =====================================================================
const ARTEN = { // [Zeichnung im Kreis um (x, y), Name]
  eiche: [(c, x, y) => zEiche(c, x, y + 36, 62), 'Eiche'], gras: [(c, x, y, t) => zGraeser(c, x, y + 30, 62, t), 'Gräser'], raupe: [(c, x, y, t) => zRaupe(c, x, y + 10, 70, t), 'Raupe'],
  maus: [(c, x, y) => zMaus(c, x - 4, y + 14, 64), 'Maus'], reh: [(c, x, y) => zReh(c, x - 8, y + 36, 56), 'Reh'], meise: [(c, x, y) => zMeise(c, x - 2, y + 22, 70), 'Kohlmeise'],
  fuchs: [(c, x, y, t) => zHund(c, x + 6, y + 22, 58, 1.2 + Math.sin(t) * .3, false), 'Fuchs'], kauz: [(c, x, y) => zKauz(c, x, y + 32, 64), 'Waldkauz'],
  wolf: [(c, x, y, t) => zHund(c, x + 6, y + 26, 58, 1.2 + Math.sin(t) * .3, true), 'Wolf'], pilz: [(c, x, y) => zPilz(c, x, y + 26, 68), 'Pilze & Bakterien'] };
const FRISST = { raupe: ['eiche'], maus: ['eiche', 'gras'], reh: ['eiche', 'gras'], meise: ['raupe'], fuchs: ['maus'], kauz: ['maus', 'meise'], wolf: ['reh'] }; // Fresser: Nahrung
const PRODUZENT = ['eiche', 'gras'], DESTRUENT = 'pilz';
L.versuch({ id: 'nahrungsnetz', fach: 'biologie', bereich: 'Ökologie', icon: '🕸️', titel: 'Nahrungsnetz im Wald: Eiche, Reh, Maus, Meise, Waldkauz, Fuchs', jg: '5–8', stichworte: 'Tiere Wald Eiche Gräser Raupe Maus Reh Kohlmeise Meise Fuchs Waldkauz Eule Wolf Pilze Bakterien Destruenten Produzenten Konsumenten Nahrungskette',
  kurz: 'Pfeile von der Nahrung zum Fresser ziehen. Die App prüft jeden Pfeil, zeigt Produzenten, Konsumenten und Destruenten – und was passiert, wenn eine Art verschwindet.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let pfeile = [], zieh = null, entfernt = new Set(), modus = 'bauen', pos = {}, zeit = 0;
    const richtig = (von, nach) => nach === DESTRUENT ? von !== DESTRUENT : (FRISST[nach] || []).includes(von);
    const stufe = a => { if (PRODUZENT.includes(a)) return 1; if (a === DESTRUENT) return 0; return 1 + Math.max(...FRISST[a].map(stufe)); };
    const vorhanden = a => !entfernt.has(a) && (PRODUZENT.includes(a) || a === DESTRUENT || (FRISST[a] || []).some(vorhanden));
    const RK = () => L.clamp(Math.min(C.w * .05, C.h * .072), 42, 68); /* Kreisgröße wächst mit der Bildfläche (Smartboard) */
    const treffer = p => Object.keys(ARTEN).find(a => pos[a] && Math.hypot(p.x - pos[a][0], p.y - pos[a][1]) < RK() + 2);
    v.zeiger(C.cv, { down: p => { const a = treffer(p); if (!a) return; if (modus === 'ausfall') { entfernt.has(a) ? entfernt.delete(a) : entfernt.add(a); v.aktualisiere(); return; } zieh = { von: a, x: p.x, y: p.y }; },
      move: p => { if (zieh) { zieh.x = p.x; zieh.y = p.y; } },
      up: p => { if (!zieh) return; const b = treffer(p); if (b && b !== zieh.von && !pfeile.some(x => x.von === zieh.von && x.nach === b)) { const ok = richtig(zieh.von, b); pfeile.push({ von: zieh.von, nach: b, ok }); L.toast(ok ? `✓ ${ARTEN[zieh.von][1]} → ${ARTEN[b][1]}` : `✗ ${ARTEN[b][1]} frisst kein(e) ${ARTEN[zieh.von][1]}`); v.aktualisiere(); } zieh = null; } });
    v.loop(dt => {
      zeit += dt; const W = C.w, Hh = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, Hh);
      M.schemaFlaeche(c, W, Hh, { ton: 'bio' }); // T3 Schemafläche (Netz-Schema)
      const fGruen = M.hd('#15803d', '#4ade80'), fBlau = M.hd('#2563eb', '#60a5fa'), fBraun = M.hd('#a16207', '#d6a35c'), fRot = M.farbe('warn');
      // Anordnung nach Trophiestufe (unten Produzenten, oben Endkonsumenten, rechts Destruenten)
      const stufen = {}; Object.keys(ARTEN).forEach(a => { const s = stufe(a); (stufen[s] = stufen[s] || []).push(a); });
      const maxS = Math.max(...Object.keys(stufen).map(Number)), R = RK(), kf = R / 42, yU = Hh - R - 30 * kf, dy = (yU - R - 84) / Math.max(1, maxS - 1), breite = W - (2 * R + 180);
      // Produzenten gleichmäßig; jede höhere Art über der Mitte ihrer Beute, dann Abstände erzwingen (keine Pfeile durch fremde Arten)
      for (let s = 1; s <= maxS; s++) { const liste = stufen[s] || [], y = yU - (s - 1) * dy;
        let xs = liste.map((a, i) => [a, s === 1 ? 80 + (i + .5) * breite / liste.length : FRISST[a].reduce((sum, b) => sum + pos[b][0], 0) / FRISST[a].length]);
        xs.sort((p, q) => p[1] - q[1]); for (let i = 1; i < xs.length; i++) xs[i][1] = Math.max(xs[i][1], xs[i - 1][1] + R * 3.1);
        const ueber = xs.length ? xs.at(-1)[1] - (80 + breite) : 0; if (ueber > 0) xs.forEach(p => { p[1] -= ueber; });
        xs.forEach(([a, x]) => { pos[a] = [Math.max(70, x), y]; }); }
      pos[DESTRUENT] = [W - R - 50, Hh / 2];
      // Stufen-Beschriftung
      c.fillStyle = L.farbe('muted'); c.font = M.font(Math.max(13, Math.round(12 * Math.sqrt(kf))), 600); c.textAlign = 'left';
      for (let s = 1; s <= maxS; s++) c.fillText(s === 1 ? 'Produzenten' : `Konsumenten ${s - 1}. Ordnung`, 8, yU - (s - 1) * dy - R + 2);
      // Pfeile
      for (const pf of pfeile) { const a = pos[pf.von], b = pos[pf.nach], w = Math.atan2(b[1] - a[1], b[0] - a[0]), zuPilz = pf.nach === DESTRUENT; // Pfeile zu den Destruenten gestrichelt (tote Reste)
        if (zuPilz) { c.save(); c.setLineDash([6, 6]); c.globalAlpha = .55; }
        L.pfeil(c, a[0] + Math.cos(w) * (R + 4), a[1] + Math.sin(w) * (R + 4), b[0] - Math.cos(w) * (R + 6), b[1] - Math.sin(w) * (R + 6), !pf.ok ? fRot : zuPilz ? fBraun : fGruen, zuPilz ? 1.8 : 3, zuPilz ? 10 : 13); if (zuPilz) c.restore(); }
      if (zieh) L.pfeil(c, pos[zieh.von][0], pos[zieh.von][1], zieh.x, zieh.y, M.farbe('muted'), 3, 13);
      // Arten: gezeichnete Lebewesen im Kreis
      for (const [a, [mal, name]] of Object.entries(ARTEN)) { const [x, y] = pos[a], weg = entfernt.has(a), hungert = !weg && !vorhanden(a);
        const hg = c.createLinearGradient(0, y - R, 0, y + R); hg.addColorStop(0, hungert ? '#fee2e2' : L.dunkel() ? '#334155' : '#f0f9ff'); hg.addColorStop(1, hungert ? '#fecaca' : L.dunkel() ? '#1e3a2a' : '#dcfce7');
        c.fillStyle = hg; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
        c.save(); c.beginPath(); c.arc(x, y, R - 1.5, 0, 7); c.clip(); c.globalAlpha = weg ? .3 : 1; c.translate(x, y); c.scale(kf, kf); mal(c, 0, 0, zeit); c.restore();
        c.strokeStyle = a === DESTRUENT ? fBraun : PRODUZENT.includes(a) ? fGruen : fBlau; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
        M.text(c, name, x, y + R + 16 * kf, { stufe: 'leicht', al: 'center', halo: true, k: kf }); if (weg) { c.strokeStyle = fRot; c.lineWidth = 4; c.beginPath(); c.moveTo(x - R * .67, y - R * .67); c.lineTo(x + R * .67, y + R * .67); c.stroke(); }
        if (hungert) M.text(c, 'keine Nahrung!', x, y - R - 7, { stufe: 'leicht', al: 'center', halo: true, k: kf, farbe: 'warn' }); }
      const ok = pfeile.filter(p => p.ok && p.nach !== DESTRUENT).length, soll = Object.values(FRISST).flat().length;
      M.status(c, modus === 'bauen' ? 'Ziehe Pfeile von der Nahrung zum Fresser (Pfeil = „wird gefressen von“).' : 'Tippe eine Art an, um sie verschwinden zu lassen.', `Richtige Fressbeziehungen: ${ok} von ${soll} (+ Pfeile zu den Zersetzern)`, { k: M.skala(W, Hh) });
    });
    v.regler.append(v.titel('Modus'), v.wahl([['bauen', '✏️ Pfeile ziehen'], ['ausfall', '❌ Art entfernen']], modus, w => { modus = w; }),
      h('div', { class: 'reihe' }, v.knopf('↶ Letzten Pfeil weg', () => { pfeile.pop(); }), v.knopf('💡 Lösung zeigen', () => { pfeile = Object.entries(FRISST).flatMap(([f, liste]) => liste.map(n => ({ von: n, nach: f, ok: true }))).concat(Object.keys(ARTEN).filter(a => a !== DESTRUENT).map(a => ({ von: a, nach: DESTRUENT, ok: true }))); }), v.knopf('🗑 Alle Pfeile weg', () => { pfeile = []; entfernt.clear(); })),
      v.text('Grün umrandet: Produzenten · Blau: Konsumenten · Braun: Destruenten (zersetzen tote Reste aller Lebewesen).'));
    v.schritte([
      { text: 'Ziehe Pfeile für alle <b>Fressbeziehungen</b>: von der Nahrung zum Fresser.', pruef: () => pfeile.filter(p => p.ok && p.nach !== DESTRUENT).length >= 8, ziel: 'Mindestens 8 richtige Pfeile.' },
      { text: 'Verbinde auch die <b>Pilze & Bakterien</b>: Von welchen Lebewesen bekommen sie Nahrung?', pruef: () => pfeile.some(p => p.ok && p.nach === DESTRUENT) },
      { text: 'Finde eine <b>Nahrungskette</b> mit vier Gliedern (z. B. Eiche → … → …).', tipp: 'Eiche → Raupe → Meise → Waldkauz' },
      { text: 'Wechsle zu <b>Art entfernen</b>: Was passiert, wenn die Mäuse verschwinden? Welche Tiere haben dann ein Problem?', pruef: () => entfernt.has('maus') },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [v.tabelle(['Art', 'ernährt sich von', 'Rolle'], Object.entries(ARTEN).map(([a, [, n]]) => [n, a === DESTRUENT ? 'toten Resten aller Lebewesen' : PRODUZENT.includes(a) ? 'Licht, Wasser, CO₂ (Fotosynthese)' : FRISST[a].map(x => ARTEN[x][1]).join(', '), a === DESTRUENT ? 'Destruent' : stufe(a) === 1 ? 'Produzent' : `Konsument ${stufe(a) - 1}. Ordnung`])),
      v.merke('Pfeilrichtung:', 'Der Pfeil zeigt immer vom Gefressenen zum Fresser. So fließen Stoffe und Energie durch das Nahrungsnetz: von der Pflanze zur Raupe, von der Raupe zur Meise. Tote Reste aller Lebewesen gehen zu den Destruenten (gestrichelte Pfeile).'),
      v.merke('Nahrungsnetz:', 'Viele Nahrungsketten sind miteinander verknüpft. Je mehr Verknüpfungen, desto stabiler ist das Ökosystem: Fällt eine Art aus, finden viele Fresser andere Nahrung.'),
      v.merke('Rollen:', 'Produzenten (Pflanzen) bauen mit Licht energiereiche Stoffe auf. Konsumenten fressen Pflanzen oder andere Tiere. Destruenten zersetzen tote Reste zu Mineralstoffen, die die Pflanzen wieder aufnehmen – der Kreislauf schließt sich.')]);
    v.intern = { richtig, stufe };
  }
});
})();
