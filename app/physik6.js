// Digitales Labor – Physik 6: Hebel und Wippe, Wurfbewegung, Gravitation und Umlaufbahnen (eigene Umsetzungen nach PhET-Themen)
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal, G_ERDE = 9.81;

// =====================================================================
// Hebel und Wippe: Drehmoment M = F · a; Gleichgewicht, wenn Summe links = Summe rechts (Hebelgesetz)
// =====================================================================
const LASTEN = [['ziegel5', 'Ziegel 5 kg', 5, '#b45309'], ['ziegel10', 'Ziegelstapel 10 kg', 10, '#9a3412'], ['kiste20', 'Kiste 20 kg', 20, '#a16207'], ['kind30', 'Kind 30 kg', 30, '#2563eb'], ['kind40', 'Jugendliche 40 kg', 40, '#db2777'], ['geheim', 'Geheimnisvolles Paket ? kg', 15, '#7c3aed']];
L.versuch({ id: 'hebel', fach: 'physik', bereich: 'Mechanik', icon: '⚖️', titel: 'Hebel und Wippe: Hebelgesetz', jg: '7–9',
  kurz: 'Lasten und Kinder auf eine Wippe setzen, Stützen wegnehmen und sehen, wohin sie kippt. Hebelgesetz F₁ · a₁ = F₂ · a₂, Drehmomente als Balken, unbekannte Masse bestimmen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let auf = [], stuetzen = true, winkel = 0, w = 0, zieh = null, zeit = 0, gleichGeschafft = false, geheimGeloest = false, zeigeM = true;
    const geo = () => { const W = C.w, Hh = C.h, lang = Math.min(W * .78, 1000), mx = W * .5, my = Hh * .62; return { W, Hh, lang, mx, my, schritt: lang / 2 / 8 }; }; // 8 Markierungen je Seite, je 0,25 m
    const moment = () => auf.reduce((s, q) => s + q.m * G_ERDE * q.pos * .25, 0);
    const pt = (G, pos, hoeh = 0) => [G.mx + Math.cos(winkel) * pos * G.schritt - Math.sin(winkel) * -hoeh, G.my + Math.sin(winkel) * pos * G.schritt + Math.cos(winkel) * -hoeh];
    v.zeiger(C.cv, { down: p => { const G = geo(); for (const q of auf) { const [x, y] = pt(G, q.pos, 30); if (Math.hypot(p.x - x, p.y - y) < 40) { zieh = { q, x: p.x, y: p.y }; return; } }
        LASTEN.forEach((l, i) => { const bx = 20 + i * Math.min(150, (G.W - 40) / LASTEN.length), by = G.Hh - 80; if (p.x > bx && p.x < bx + 130 && p.y > by && p.y < by + 64) { const q = { l, m: l[2], pos: null }; auf.push(q); zieh = { q, x: p.x, y: p.y }; } }); },
      move: p => { if (zieh) { zieh.x = p.x; zieh.y = p.y; zieh.q.pos = null; } },
      up: p => { if (!zieh) return; const G = geo(), pos = Math.round((p.x - G.mx) / G.schritt); if (Math.abs(p.y - G.my) < 160 && pos !== 0 && Math.abs(pos) <= 8 && !auf.some(q => q !== zieh.q && q.pos === pos)) zieh.q.pos = pos; else auf = auf.filter(q => q !== zieh.q); zieh = null; v.aktualisiere(); } });
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh } = G; c.clearRect(0, 0, W, Hh);
      // Spielplatz: Himmel mit Dunst zum Horizont, ferne Hügel und Baumreihe, Wiese mit Verlauf nach vorn
      /* Labor-Look T4: gemeinsame Landschaft (hell = Tag, dunkel = Abenddämmerung) mit Hügeln und Wiese; davor die Baumreihe */
      const dk = L.dunkel(), hz = M.landschaft(c, W, Hh, { horizont: .7, boden: 'wiese' });
      for (let i = 0; i < 26; i++) { const x = (i * 131.7) % W, r = 10 + (i * 7) % 9, y = hz - r * .55; const g = c.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); g.addColorStop(0, dk ? '#2f5530' : '#6f9e55'); g.addColorStop(1, dk ? '#173019' : '#3f6b33'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } /* ferne Baumkronen */
      // Bewegung: Wippe als starrer Balken, Trägheitsmoment aus Balken und Lasten, Anschlag bei ±0,32 rad
      const Mges = moment(), J = 40 + auf.filter(q => q.pos != null).reduce((s, q) => s + q.m * (q.pos * .25) ** 2, 0);
      if (stuetzen) { w = 0; winkel *= .8; } else { w += (Mges * Math.cos(winkel) / J) * dt - w * 1.5 * dt; winkel += w * dt; const lim = .32; if (Math.abs(winkel) > lim) { winkel = Math.sign(winkel) * lim; w = 0; } }
      // Boden: Wiese mit Grasbüscheln und Schatten unter der Wippe
      const gy0 = Hh * .7; c.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = (i * 97.3) % W, t = ((i * 53.7) % 100) / 100, y = gy0 + 3 + t * t * (Hh - gy0 - 5), l = 2 + t * 6 + i % 3; c.strokeStyle = i % 2 ? 'rgba(20,60,10,.22)' : 'rgba(220,240,160,.18)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 5 - 2) * .25 * l, y - l); c.stroke(); } /* Grashalme, vorn länger */
      M.schatten(c, G.mx, G.my + 112, G.lang * .9, 9, .22);
      // Drehachse: Metallbock mit Achsbolzen; Stützen aus Holz
      const bock = c.createLinearGradient(G.mx - 44, 0, G.mx + 44, 0); bock.addColorStop(0, '#4b5563'); bock.addColorStop(.5, '#9ca3af'); bock.addColorStop(1, '#374151'); c.fillStyle = bock;
      c.beginPath(); c.moveTo(G.mx - 46, G.my + 112); c.lineTo(G.mx - 10, G.my + 4); c.lineTo(G.mx + 10, G.my + 4); c.lineTo(G.mx + 46, G.my + 112); c.lineTo(G.mx + 30, G.my + 112); c.lineTo(G.mx, G.my + 30); c.lineTo(G.mx - 30, G.my + 112); c.closePath(); c.fill();
      c.fillStyle = '#1f2937'; L.rr(c, G.mx - 54, G.my + 106, 108, 10, 3); c.fill();
      if (stuetzen) [-1, 1].forEach(s => { const sx = G.mx + s * G.lang * .42; M.holz(c, k2 => { k2.beginPath(); k2.rect(sx - 14, G.my + 10, 28, 102); }, sx - 14, G.my + 10, 28, 102); });
      c.save(); c.translate(G.mx, G.my); c.rotate(winkel); const lb = G.lang + 36;
      c.fillStyle = 'rgba(0,0,0,.18)'; L.rr(c, -lb / 2 + 3, -6, lb, 18, 5); c.fill();
      M.holz(c, k2 => { k2.beginPath(); L.rr(k2, -lb / 2, -9, lb, 18, 5); }, -lb / 2, -9, lb, 18);
      for (let k = -8; k <= 8; k++) { c.fillStyle = k ? '#3f2a1d' : '#dc2626'; c.fillRect(k * G.schritt - 1, -9, 2, 7); if (k) { c.font = M.font(12, 600); c.textAlign = 'center'; c.fillStyle = '#fff8e7'; c.fillText(z(Math.abs(k) * .25, 2), k * G.schritt, 7.5); } }
      c.restore(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.arc(G.mx, G.my, 8, 0, 7); c.fill(); c.fillStyle = '#374151'; c.beginPath(); c.arc(G.mx, G.my, 4, 0, 7); c.fill();
      // Lasten: Ziegel, Ziegelstapel, Holzkiste, Paket; Kinder sitzen auf der Wippe und halten sich fest
      // Kind sitzt rittlings auf dem Brett (Blick zur Drehachse), hält sich am Bügel fest und kippt mit dem Brett (wB = Neigung des Bretts); y = Brettoberseite
      const malKind = (x, y, gs, hemd, blick, maedchen, wB = 0) => { const u = 12.5 * gs;
        c.save(); c.translate(x, y); c.rotate(wB); c.scale(blick, 1); c.lineCap = 'round';
        c.strokeStyle = '#4b5563'; c.lineWidth = .42 * u; c.beginPath(); c.moveTo(4.45 * u, 0); c.lineTo(4.45 * u, -2.5 * u); c.stroke(); c.strokeStyle = '#9ca3af'; c.lineWidth = .14 * u; c.beginPath(); c.moveTo(4.38 * u, -.2 * u); c.lineTo(4.38 * u, -2.3 * u); c.stroke(); /* Haltebügel */
        c.fillStyle = '#1f2937'; L.rr(c, 4.1 * u, -2.95 * u, .7 * u, .62 * u, .26 * u); c.fill();
        L.mal.figur(c, .14 * u, 7.3 * u, u, { schatten: false, neigung: .24, fussV: [3.55, -4.05], fussH: [3.95, -3.95], armV: [4.42 * u, -2.62 * u], armH: [4.52 * u, -2.68 * u], handV: 'faust', handH: 'faust',
          farbe: hemd, hose: maedchen ? '#334155' : '#1e3a8a', haut: maedchen ? 'braun' : 'hell', haare: maedchen ? 'zopf' : 'kurz', haarFarbe: maedchen ? 'schwarz' : 'hellbraun', kleidung: maedchen ? 'hoodie' : 'tshirt', bau: maedchen ? 1 : .94 });
        c.restore(); c.lineCap = 'butt'; };
      const malLast = (q, x, y, ohneSchild) => { const [id, , m] = q.l, blick = q.pos != null && q.pos > 0 ? -1 : 1; let oben = 0;
        if (id === 'kind30' || id === 'kind40') { const s = (id === 'kind30' ? .84 : 1) * (ohneSchild ? .62 : 1); malKind(x, y, s, id === 'kind30' ? '#2563eb' : '#db2777', blick, id === 'kind40', q.pos == null ? 0 : winkel); oben = 120 * s; }
        else if (id === 'ziegel5' || id === 'ziegel10') { const n = id === 'ziegel5' ? 1 : 2; for (let i = 0; i < n; i++) { const yy = y - (i + 1) * 17, g = c.createLinearGradient(0, yy, 0, yy + 17); g.addColorStop(0, '#c2603a'); g.addColorStop(1, '#8a3b1f'); c.fillStyle = g; L.rr(c, x - 24, yy, 48, 17, 2); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 24, yy + 15, 48, 2); c.fillStyle = 'rgba(255,220,200,.25)'; for (let k = 0; k < 6; k++) c.fillRect(x - 20 + k * 7.5, yy + 4 + (k % 2) * 6, 2, 2); } oben = n * 17; }
        else if (id === 'kiste20') { M.holz(c, k2 => { k2.beginPath(); k2.rect(x - 28, y - 46, 56, 46); }, x - 28, y - 46, 56, 46); c.strokeStyle = 'rgba(90,55,20,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 26, y - 44); c.lineTo(x + 26, y - 2); c.moveTo(x - 28, y - 23); c.lineTo(x + 28, y - 23); c.stroke(); oben = 46; }
        else { const g = c.createLinearGradient(x - 24, 0, x + 24, 0); g.addColorStop(0, '#b7894f'); g.addColorStop(.5, '#d6ad74'); g.addColorStop(1, '#a37843'); c.fillStyle = g; L.rr(c, x - 24, y - 36, 48, 36, 2); c.fill(); c.fillStyle = '#7c3aed'; c.fillRect(x - 24, y - 21, 48, 6); c.fillRect(x - 3, y - 36, 6, 36); c.fillStyle = '#fff'; c.font = '800 16px Segoe UI'; c.textAlign = 'center'; c.fillText('?', x + 13, y - 24); oben = 36; }
        if (ohneSchild) return; const txt = id === 'geheim' ? '? kg' : m + ' kg'; M.schild(c, txt, x, y - oben - 18, { al: 'center' }); };
      auf.forEach(q => { if (q.pos == null && zieh && zieh.q === q) return; if (q.pos == null) return; const [x, y] = pt(G, q.pos, 9); malLast(q, x, y); });
      if (zieh) malLast(zieh.q, zieh.x, zieh.y + 20);
      // Drehmomente als Balken
      if (zeigeM) { const li = auf.filter(q => q.pos < 0).reduce((s, q) => s + q.m * G_ERDE * -q.pos * .25, 0), re = auf.filter(q => q.pos > 0).reduce((s, q) => s + q.m * G_ERDE * q.pos * .25, 0), mx = Math.max(li, re, 1);
        /* Drehmoment-Karte (Labor-Look) */
        const K = M.karte(c, W - 286, 14, 272, 112, { titel: 'Drehmoment M = F · a', farbe: 'phy' }); c.font = M.schrift('text'); c.textAlign = 'left';
        [['links', li, M.hd('#2563eb', '#60a5fa'), K.y + 64], ['rechts', re, M.hd('#dc2626', '#f87171'), K.y + 88]].forEach(([n, wert, f, y]) => { c.fillStyle = f; c.fillRect(K.ix + 52, y - 13, 96 * wert / mx, 16); c.fillStyle = M.farbe('text'); c.fillText(n, K.ix, y); c.fillText(zk(wert, 0) + ' Nm', K.ix + 154, y); });
        if (Math.abs(li - re) < .5 && auf.some(q => q.pos)) { c.fillStyle = M.farbe('gut'); c.font = M.font(15, 700); c.fillText('⚖ Gleichgewicht!', K.ix + 86, K.y + 37); } }
      // Kiste mit Lasten: Karte mit Kacheln (surface2, Radius 10)
      { const st = Math.min(150, (W - 40) / LASTEN.length); M.karte(c, 12, Hh - 88, (LASTEN.length - 1) * st + 146, 80, { streifen: false }); }
      LASTEN.forEach((l, i) => { const bx = 20 + i * Math.min(150, (W - 40) / LASTEN.length), by = Hh - 80; c.fillStyle = M.farbe('surface2'); L.rr(c, bx, by, 130, 64, 10); c.fill(); c.strokeStyle = M.farbe('line'); c.lineWidth = 1; c.stroke();
        c.save(); c.translate(bx + 26, by + 50); c.scale(.55, .55); malLast({ l, pos: null }, 0, 0, true); c.restore(); // kleines Bild der Last
        const t = l[1].split(' '), nm = l[0] === 'geheim' ? 'Paket' : t.slice(0, -2).join(' '); M.text(c, nm, bx + 54, by + 28, { stufe: 'schild', k: .93 }); M.text(c, t.slice(-2).join(' '), bx + 54, by + 47, { stufe: 'achse', farbe: 'text', k: 1.08 }); });
      if (!stuetzen && Math.abs(Mges) < .5 && auf.some(q => q.pos)) gleichGeschafft = true;
    });
    v.regler.append(v.titel('Wippe'), h('div', { class: 'reihe' }, v.knopf('🪵 Stützen weg / hin', () => { stuetzen = !stuetzen; }, 'prim'), v.knopf('🗑 Alles herunter', () => { auf = []; stuetzen = true; })),
      v.knopf('📊 Drehmomente ein/aus', () => { zeigeM = !zeigeM; }),
      v.knopf('🔎 Masse des Pakets verraten', () => { geheimGeloest = true; L.toast('Das geheimnisvolle Paket wiegt 15 kg.'); }),
      v.text('Ziehe Lasten aus der Kiste auf die Markierungen (Abstand in m). Dann die Stützen wegnehmen. Gerechnet wird mit g = 9,81 N/kg.'));
    v.schritte([{ text: 'Setze ein 30-kg-Kind auf 1 m links. Wohin musst du ein 40-kg-Kind setzen, damit die Wippe im Gleichgewicht ist?', pruef: () => gleichGeschafft },
      { text: 'Bestimme die Masse des <b>geheimnisvollen Pakets</b> mit bekannten Massen – erst rechnen, dann prüfen.', pruef: () => auf.some(q => q.l[0] === 'geheim' && q.pos) && gleichGeschafft },
      { text: 'Formuliere das Hebelgesetz in eigenen Worten.' }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Last', 'Masse', 'Abstand a', 'Drehmoment'], auf.filter(q => q.pos).map(q => [q.l[1].replace(' ? kg', ''), q.l[0] === 'geheim' && !geheimGeloest ? '?' : q.m + ' kg', z(Math.abs(q.pos) * .25, 2) + ' m ' + (q.pos < 0 ? 'links' : 'rechts'), q.l[0] === 'geheim' && !geheimGeloest ? '?' : zk(q.m * G_ERDE * Math.abs(q.pos) * .25, 1) + ' Nm'])),
      v.merke('Hebelgesetz:', 'Ein Hebel ist im Gleichgewicht, wenn die Drehmomente links und rechts gleich sind: F₁ · a₁ = F₂ · a₂. Doppelter Abstand – halbe Kraft.')]);
    v.intern = { setze: l => { auf = l.map(([id, pos]) => ({ l: LASTEN.find(q => q[0] === id), m: LASTEN.find(q => q[0] === id)[2], pos })); }, moment, stuetzen: b => { stuetzen = b; }, winkel: () => winkel };
  }
});

// =====================================================================
// Wurfbewegung: x = v₀·cos α·t, y = h + v₀·sin α·t − g/2·t²; optional Luftwiderstand F = ½·cw·ρ·A·v²
// =====================================================================
const KOERPER = [['kugel', 'Kanonenkugel', 4, .47, .011, '#374151'], ['fussball', 'Fußball', .43, .25, .038, '#f8fafc'], ['tennis', 'Tennisball', .058, .55, .0034, '#d9f99d'], ['federball', 'Federball', .005, .6, .0028, '#fff7ed']];
L.versuch({ id: 'wurf', fach: 'physik', bereich: 'Mechanik', icon: '🎯', titel: 'Wurfbewegung: Schräger Wurf', jg: '9–10',
  kurz: 'Kanone mit einstellbarem Winkel, Abwurfgeschwindigkeit und Höhe: Flugbahnen vergleichen, Ziel treffen, mit und ohne Luftwiderstand.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let alpha = 45, v0 = 15, hoehe = 0, luft = false, koerper = 'kugel', fluege = [], aktiv = null, ziel = 18, treffer = 0, zeit = 0, rauch = [];
    const K = () => KOERPER.find(k => k[0] === koerper);
    const geo = () => { const W = C.w, Hh = C.h, mpp = Math.max(30, ziel * 1.4, v0 * v0 / G_ERDE * 1.15) / (W - 140); return { W, Hh, s: 1 / mpp, x0: 90, y0: Hh - 70 }; };
    const schuss = () => { const [, , m, cw, A] = K(), a = alpha * Math.PI / 180; aktiv = { x: 0, y: hoehe, vx: v0 * Math.cos(a), vy: v0 * Math.sin(a), t: 0, bahn: [[0, hoehe]], m, cw, A, farbe: ['#dc2626', '#2563eb', '#16a34a', '#a855f7', '#ea580c'][fluege.length % 5], hmax: hoehe }; fluege.push(aktiv); if (fluege.length > 6) fluege.shift(); for (let i = 0; i < 20; i++) rauch.push({ x: 0, y: hoehe, vx: Math.cos(a) * (1 + Math.random() * 2), vy: Math.sin(a) * (1 + Math.random() * 2), t: 0 }); };
    v.loop(dt => { zeit += dt; const G = geo(), { W, Hh, s, x0, y0 } = G; c.clearRect(0, 0, W, Hh);
      // Landschaft: Himmel, Wolken, ferne Hügel im Dunst, Wiese; am Boden ein Maßband
      /* Labor-Look T4: gemeinsame Landschaft (hell = Tag, dunkel = Abenddämmerung statt Nacht – Kanone und Bahnen bleiben gut sichtbar); Wolken aus M.wolke */
      const PG = L.pg, dk = L.dunkel(); M.landschaft(c, W, Hh, { horizont: y0 / Hh, boden: 'wiese' });
      M.wolke(c, W * .22 + Math.sin(zeit * .04) * 20, Hh * .2, 1.1); M.wolke(c, W * .6 + Math.sin(zeit * .03 + 2) * 26, Hh * .12, .8); M.wolke(c, W * .86 + Math.sin(zeit * .05 + 4) * 16, Hh * .3, .95);
      c.lineWidth = 1; for (let i = 0; i < 200; i++) { const x = (i * 97.3) % W, t = ((i * 53.7) % 100) / 100, y = y0 + 3 + t * t * (Hh - y0 - 5), l = 2 + t * 5 + i % 3; c.strokeStyle = i % 2 ? 'rgba(20,60,10,.2)' : 'rgba(210,235,150,.16)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 5 - 2) * .25 * l, y - l); c.stroke(); }
      c.fillStyle = '#f8f5e6'; c.fillRect(x0, y0 + 5, W - x0, 9); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x0, y0 + 14, W - x0, 1.5); c.font = M.font(12, 600); c.textAlign = 'center';
      for (let m = 0; m * s < W - x0; m++) { const gross = m % (s > 12 ? 5 : 10) === 0; if (s < 5 && m % 5) continue; c.fillStyle = '#1c1917'; c.fillRect(x0 + m * s - (gross ? 1 : .5), y0 + 5, gross ? 2 : 1, gross ? 9 : m % 5 ? 3.5 : 6); if (gross) { c.fillStyle = dk ? '#e7e5e4' : '#1c1917'; c.fillText(m + ' m', x0 + m * s, y0 + 28); } }
      // Ziel: Zielscheibe flach auf der Wiese, dahinter ein Fähnchen
      const zx = x0 + ziel * s; c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(zx + 2, y0 + 5, 27, 7, 0, 0, 7); c.fill(); [[26, 7, '#f8fafc'], [20, 5.4, '#dc2626'], [14, 3.8, '#f8fafc'], [8, 2.2, '#dc2626'], [3, .9, '#fde047']].forEach(([a, b, f]) => { c.fillStyle = f; c.beginPath(); c.ellipse(zx, y0 + 2, a, b, 0, 0, 7); c.fill(); });
      PG.stab(c, zx + 27, y0 - 46, 2.6, 48, PG.ALU); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(zx + 29.6, y0 - 46); c.quadraticCurveTo(zx + 40, y0 - 44 + Math.sin(zeit * 4) * 1.5, zx + 50, y0 - 39 + Math.sin(zeit * 4 + 1) * 2); c.quadraticCurveTo(zx + 40, y0 - 35, zx + 29.6, y0 - 33); c.fill();
      // Bewegung (kleine Zeitschritte)
      if (aktiv && aktiv.y >= 0 && dt > 0) { for (let k = 0; k < 10; k++) { const h2 = dt / 10, vv = Math.hypot(aktiv.vx, aktiv.vy), F = luft ? .5 * aktiv.cw * 1.2 * aktiv.A * vv * vv : 0; aktiv.vx -= F / aktiv.m * aktiv.vx / (vv || 1) * h2; aktiv.vy -= (G_ERDE + F / aktiv.m * aktiv.vy / (vv || 1)) * h2; aktiv.x += aktiv.vx * h2; aktiv.y += aktiv.vy * h2; aktiv.t += h2; aktiv.hmax = Math.max(aktiv.hmax, aktiv.y); if (aktiv.y < 0) { const f = aktiv.y / (aktiv.vy * h2 || 1); aktiv.x -= aktiv.vx * h2 * f; aktiv.y = 0; aktiv.fertig = true; if (Math.abs(aktiv.x - ziel) < 1) { treffer++; L.toast('🎯 Treffer!'); } break; } }
        aktiv.bahn.push([aktiv.x, aktiv.y]); if (aktiv.fertig) aktiv = null; }
      fluege.forEach(f => { c.strokeStyle = f.farbe; c.lineWidth = 2.5; c.setLineDash(f === aktiv ? [] : [6, 4]); c.beginPath(); f.bahn.forEach(([x, y], i) => i ? c.lineTo(x0 + x * s, y0 - y * s) : c.moveTo(x0 + x * s, y0 - y * s)); c.stroke(); c.setLineDash([]);
        const [lx, ly] = f.bahn[f.bahn.length - 1], bx = x0 + lx * s, by = y0 - ly * s;
        if (f !== aktiv) { PG.kugel(c, bx, by, 4.5, '#ffffff', f.farbe); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, 4.5, 0, 7); c.stroke(); return; }
        // fliegender Körper: Eisenkugel, Fußball, Tennisball oder Federball (Korkkopf voran, Federkranz hinten)
        const art = koerper, r = 7.5, fw = Math.atan2(-f.vy, f.vx);
        if (art === 'federball') { c.save(); c.translate(bx, by); c.rotate(fw); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(1, -3); c.lineTo(-17, -9); c.lineTo(-17, 9); c.lineTo(1, 3); c.fill(); c.strokeStyle = 'rgba(120,113,108,.7)'; c.lineWidth = .8; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(1, i * 1.3); c.lineTo(-17, i * 4.2); } c.moveTo(-9, -6.2); c.lineTo(-9, 6.2); c.stroke(); PG.kugel(c, 4, 0, 4.6, '#fff7ed', '#c9a36a'); c.fillStyle = '#b91c1c'; c.fillRect(0, -3.6, 1.6, 7.2); c.restore(); }
        else { PG.kugel(c, bx, by, r, art === 'kugel' ? '#9aa3ad' : art === 'tennis' ? '#f4ff9c' : '#ffffff', art === 'kugel' ? '#15191f' : art === 'tennis' ? '#9bbf22' : '#aab3bd');
          if (art === 'fussball') { c.fillStyle = '#1f2937'; const w0 = f.t * 6; [[0, 0, 2.6], [.72, 0, 1.7], [.72, 2.1, 1.7], [.72, 4.2, 1.7]].forEach(([d, a, rr]) => { c.beginPath(); c.arc(bx + Math.cos(a + w0) * d * r, by + Math.sin(a + w0) * d * r, rr, 0, 7); c.fill(); }); }
          if (art === 'tennis') { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; c.beginPath(); c.arc(bx - r * 1.1, by, r * 1.1, -.75, .75); c.stroke(); c.beginPath(); c.arc(bx + r * 1.1, by, r * 1.1, Math.PI - .75, Math.PI + .75); c.stroke(); }
          c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, r, 0, 7); c.stroke(); } });
      // Kanone auf Turm
      // Turm aus Bruchsteinquadern mit Plattform und Zinnen (bei Abwurfhöhe > 0)
      const hy = y0 - hoehe * s, tb = 56, to = hy + 27; if (hoehe > 0 && y0 - to > 2) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x0 + 6, y0 + 3, tb + 14, 6, 0, 0, 7); c.fill();
        c.fillStyle = PG.verlauf(c, x0 - tb, 0, x0 + tb, 0, ['#7b7f84', '#c6c8c4', '#b3b5b0', '#74777b']); c.fillRect(x0 - tb, to, 2 * tb, y0 - to); c.strokeStyle = 'rgba(40,44,50,.35)'; c.lineWidth = 1; c.beginPath(); for (let y = to + 12, i = 0; y < y0; y += 12, i++) { c.moveTo(x0 - tb, y); c.lineTo(x0 + tb, y); for (let x = x0 - tb + (i % 2 ? 10 : 22); x < x0 + tb; x += 24) { c.moveTo(x, y); c.lineTo(x, Math.min(y0, y + 12)); } } c.stroke();
        c.fillStyle = PG.verlauf(c, x0 - tb - 6, 0, x0 + tb + 6, 0, ['#6b6f74', '#d2d4d0', '#a9aba6', '#64676b']); c.fillRect(x0 - tb - 6, to - 5, 2 * tb + 12, 8); for (let i = 0; i < 2; i++) c.fillRect(x0 - tb - 6 + i * (2 * tb + 2), to - 15, 10, 11); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x0 - tb, to + 3, 2 * tb, 3); }
      else { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x0 - 8, y0 + 3, 52, 6, 0, 0, 7); c.fill(); }
      // Kanone: Holzlafette, Rohr aus Gusseisen mit Verstärkungsringen und Traube, dreht um die Schildzapfen (Abwurfpunkt); Speichenrad mit Eisenreifen
      M.holz(c, k2 => { k2.beginPath(); k2.moveTo(x0 - 62, hy + 27); k2.lineTo(x0 - 50, hy + 15); k2.lineTo(x0 - 16, hy - 4); k2.lineTo(x0 + 9, hy - 4); k2.lineTo(x0 + 13, hy + 10); k2.lineTo(x0 - 20, hy + 14); k2.lineTo(x0 - 54, hy + 27); k2.closePath(); }, x0 - 62, hy - 4, 76, 31);
      c.save(); c.translate(x0, hy); c.rotate(-alpha * Math.PI / 180);
      const rohr = () => { c.beginPath(); c.moveTo(-24, -11.5); c.lineTo(8, -10.5); c.lineTo(50, -7.2); c.lineTo(50, 7.2); c.lineTo(8, 10.5); c.lineTo(-24, 11.5); c.closePath(); };
      rohr(); c.fillStyle = PG.verlauf(c, 0, -12, 0, 12, ['#4a525c', '#a7b0ba', '#5d6671', '#262b32', '#0f1216']); c.fill(); c.beginPath(); c.arc(-24, 0, 11.5, Math.PI / 2, Math.PI * 1.5); c.fill(); PG.kugel(c, -39, 0, 4.4, '#8b949e', '#15191f'); c.fillStyle = '#1b2026'; c.fillRect(-37, -2.4, 4, 4.8);
      [[-22, 12.4, 4], [4, 11.4, 4], [28, 9.8, 3.4], [47, 9.6, 6]].forEach(([xx, hh, b]) => { c.fillStyle = PG.verlauf(c, 0, -hh, 0, hh, ['#59626e', '#c2cad2', '#4b535d', '#15191f']); L.rr(c, xx, -hh, b, 2 * hh, 1.5); c.fill(); });
      c.fillStyle = '#05070a'; c.beginPath(); c.ellipse(53, 0, 1.8, 5.6, 0, 0, 7); c.fill(); c.restore();
      PG.kugel(c, x0, hy, 4.6, '#c2cad2', '#2b333d');
      const rx = x0 - 14, ry = hy + 9, rr = 18; c.lineCap = 'butt'; c.strokeStyle = '#15191f'; c.lineWidth = 2.2; c.beginPath(); c.arc(rx, ry, rr, 0, 7); c.stroke(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 4.2; c.beginPath(); c.arc(rx, ry, rr - 3, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(rx, ry, rr - 2.4, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
      c.strokeStyle = '#7a4d22'; c.lineWidth = 2.6; for (let k = 0; k < 10; k++) { const w = k * Math.PI / 5; c.beginPath(); c.moveTo(rx + Math.cos(w) * 4, ry + Math.sin(w) * 4); c.lineTo(rx + Math.cos(w) * (rr - 5), ry + Math.sin(w) * (rr - 5)); c.stroke(); } PG.kugel(c, rx, ry, 5, '#b98a55', '#4a2c12'); PG.kugel(c, rx, ry, 2, '#c2cad2', '#2b333d');
      // Pulverdampf an der Mündung: weiche Schwaden, die sich ausdehnen und verblassen
      rauch = rauch.filter(r => (r.t += Math.max(0, dt)) < 1.2 && r.t >= 0); /* Schutz gegen negative Zeitschritte */ rauch.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; const qx = x0 + r.x * s + 52 * Math.cos(alpha * Math.PI / 180), qy = hy - r.y * s - 52 * Math.sin(alpha * Math.PI / 180), qr = 7 + r.t * 20, g = c.createRadialGradient(qx, qy, qr * .1, qx, qy, qr); g.addColorStop(0, `rgba(226,232,240,${.5 * (1 - r.t / 1.2)})`); g.addColorStop(1, 'rgba(203,213,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(qx, qy, qr, 0, 7); c.fill(); });
      /* Messwerte in einer Karte (Labor-Look) */
      const f = fluege[fluege.length - 1], K = M.karte(c, W - 316, 14, 302, 118, { titel: 'Letzter Wurf', farbe: 'phy' }); c.fillStyle = M.farbe('text'); c.font = M.schrift('text'); c.textAlign = 'left';
      if (f) { c.fillText(`Flugzeit: ${z(f.t, 2)} s   ·   Weite: ${z(f.bahn[f.bahn.length - 1][0], 1)} m`, K.ix, K.y + 58); c.fillText(`größte Höhe: ${z(f.hmax, 1)} m`, K.ix, K.y + 80); }
      else { c.fillStyle = M.farbe('muted'); c.fillText('Noch kein Wurf – „Feuer!“ antippen.', K.ix, K.y + 58); c.fillStyle = M.farbe('text'); }
      const a = alpha * Math.PI / 180; if (hoehe === 0 && !luft) { c.font = M.font(14, 400); c.fillText(`Theorie: w = v₀²·sin 2α / g = ${z(v0 * v0 * Math.sin(2 * a) / G_ERDE, 1)} m`, K.ix, K.y + 104); }
      M.text(c, `Treffer: ${treffer}`, x0 + ziel * s - 30, y0 + 50, { stufe: 'leicht', halo: true });
    });
    v.regler.append(v.titel('Abschuss'), v.slider({ label: 'Winkel α', min: 0, max: 90, step: 1, wert: alpha, einheit: '°', onInput: q => { alpha = q; } }),
      v.slider({ label: 'Abwurfgeschwindigkeit v₀', min: 2, max: 40, step: .5, wert: v0, einheit: 'm/s', format: q => z(q, 1), onInput: q => { v0 = q; } }),
      v.slider({ label: 'Abwurfhöhe h', min: 0, max: 20, step: 1, wert: hoehe, einheit: 'm', onInput: q => { hoehe = q; } }),
      v.wahl(KOERPER.map(k => [k[0], k[1]]), koerper, w => { koerper = w; }), v.knopf('🌬 Luftwiderstand ein/aus', () => { luft = !luft; L.toast(luft ? 'Luftwiderstand an' : 'ohne Luftwiderstand (Vakuum)'); }),
      h('div', { class: 'reihe' }, v.knopf('🔥 Feuer!', () => schuss(), 'prim'), v.knopf('🗑 Bahnen löschen', () => { fluege = []; aktiv = null; })),
      v.slider({ label: 'Ziel in', min: 5, max: 80, step: 1, wert: ziel, einheit: 'm', onInput: q => { ziel = q; } }));
    v.schritte([{ text: 'Schieße mit 15 m/s unter 30°, 45° und 60°. Welcher Winkel ergibt die größte Weite?', pruef: () => fluege.length >= 3 }, { text: 'Vergleiche 30° und 60°: Was fällt dir an den Weiten auf?' }, { text: 'Triff das Ziel bei 25 m.', pruef: () => treffer > 0 && ziel >= 25 }, { text: 'Schalte den <b>Luftwiderstand</b> ein und vergleiche Kanonenkugel und Federball.', pruef: () => luft }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Bahn', 'Flugzeit', 'Weite', 'Höhe'], fluege.map((f, i) => [String(i + 1), z(f.t, 2) + ' s', z(f.bahn[f.bahn.length - 1][0], 1) + ' m', z(f.hmax, 1) + ' m'])),
      v.merke('Schräger Wurf:', 'Waagerecht bewegt sich der Körper gleichförmig, senkrecht wird er gleichmäßig beschleunigt. Ohne Luftwiderstand fliegt er unter 45° am weitesten; Winkel, die sich zu 90° ergänzen, ergeben die gleiche Weite.')]);
    v.intern = { setze: o => { ({ alpha = alpha, v0 = v0, hoehe = hoehe, luft = luft, koerper = koerper, ziel = ziel } = o); }, schuss, fluege: () => fluege };
  }
});

// =====================================================================
// Gravitation und Umlaufbahnen: F = G·m₁·m₂/r² (Modelleinheiten: Sonne 1 000, Erde 20, Mond 0,25 – nicht maßstäblich)
// =====================================================================
L.versuch({ id: 'umlaufbahn', fach: 'physik', bereich: 'Mechanik', icon: '🪐', titel: 'Gravitation und Umlaufbahnen', jg: '7–10',
  kurz: 'Sonne, Erde und Mond: Gravitationskraft ein- und ausschalten, Masse und Geschwindigkeit ändern – Kreisbahn, Ellipse oder Flucht. Kraftpfeile und Bahnspuren.',
  start(v) {
    const C = v.canvas(), c = C.ctx, GK = 1;
    let koerper = [], spur = true, kraft = true, gravi = true, tempo = 1, zeit = 0, sMasse = 1, eSchnell = 1, mondAn = true, umlauf = 0, wuerfeAus = false, sterne = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random()]);
    const neu = () => { const r = 200, vk = Math.sqrt(GK * 1000 * sMasse / r) * eSchnell; koerper = [{ n: 'Sonne', m: 1000 * sMasse, x: 0, y: 0, vx: 0, vy: 0, r: 30, f: '#fbbf24', fest: true, bahn: [] }, { n: 'Erde', m: 20, x: r, y: 0, vx: 0, vy: vk, r: 9, f: '#3b82f6', bahn: [] }];
      if (mondAn) koerper.push({ n: 'Mond', m: .25, x: r + 16, y: 0, vx: 0, vy: vk + Math.sqrt(GK * 20 / 16), r: 3.5, f: '#d4d4d8', bahn: [] }); /* Erde und Mond im Modell schwerer, damit der Mond stabil bei der Erde bleibt */ umlauf = 0; wuerfeAus = false; };
    neu();
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, sk = Math.min(W, Hh) / 560, cx = W / 2, cy = Hh / 2; c.fillStyle = '#020617'; c.fillRect(0, 0, W, Hh);
      sterne.forEach(([x, y, b]) => { c.fillStyle = `rgba(255,255,255,${.3 + .5 * b * (.7 + .3 * Math.sin(zeit * 2 + b * 9))})`; c.fillRect(x * W, y * Hh, 1.5, 1.5); });
      const schritte = Math.round(40 * tempo); for (let s2 = 0; s2 < schritte; s2++) { const h2 = dt * 50 / 40;
        koerper.forEach(a => { a.ax = 0; a.ay = 0; if (!gravi) return; koerper.forEach(b => { if (a === b) return; const dx = b.x - a.x, dy = b.y - a.y, r2 = dx * dx + dy * dy + 4, r = Math.sqrt(r2); a.ax += GK * b.m * dx / (r2 * r); a.ay += GK * b.m * dy / (r2 * r); }); });
        koerper.forEach(a => { if (a.fest) return; const w0 = Math.atan2(a.y, a.x); a.vx += a.ax * h2; a.vy += a.ay * h2; a.x += a.vx * h2; a.y += a.vy * h2; if (a.n === 'Erde') { let d = Math.atan2(a.y, a.x) - w0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; umlauf += d / (2 * Math.PI); } }); }
      koerper.forEach(a => { if (spur && !a.fest) { a.bahn.push([a.x, a.y]); if (a.bahn.length > 1400) a.bahn.shift(); } });
      if (koerper[1] && Math.hypot(koerper[1].x, koerper[1].y) > 900 && !wuerfeAus) { wuerfeAus = true; L.toast('Die Erde fliegt davon – ohne ausreichende Anziehung keine Umlaufbahn.'); }
      koerper.forEach(a => { if (spur && a.bahn.length > 1) { c.strokeStyle = a.f; c.globalAlpha = .55; c.lineWidth = 1.5; c.beginPath(); a.bahn.forEach(([x, y], i) => i ? c.lineTo(cx + x * sk, cy + y * sk) : c.moveTo(cx + x * sk, cy + y * sk)); c.stroke(); c.globalAlpha = 1; } });
      koerper.forEach(a => { const x = cx + a.x * sk, y = cy + a.y * sk, r = a.r * sk;
        if (a.n === 'Sonne') { const g = c.createRadialGradient(x, y, r * .2, x, y, r * 3); g.addColorStop(0, 'rgba(253,224,71,.9)'); g.addColorStop(.35, 'rgba(251,146,60,.35)'); g.addColorStop(1, 'rgba(251,146,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, 7); c.fill(); }
        /* Planeten werden von der Sonne beleuchtet: die helle Seite zeigt immer zur Sonne, die abgewandte liegt im Schatten (Tag und Nacht) */
        const zs = Math.hypot(a.x - koerper[0].x, a.y - koerper[0].y) || 1, lx = a.fest ? -.3 : (koerper[0].x - a.x) / zs, ly = a.fest ? -.3 : (koerper[0].y - a.y) / zs;
        if (a.n === 'Sonne') { const g = c.createRadialGradient(x - r * .25, y - r * .25, r * .1, x, y, r); g.addColorStop(0, '#fffbe6'); g.addColorStop(.45, '#fde047'); g.addColorStop(.85, '#fb923c'); g.addColorStop(1, '#ea580c'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
        else { c.fillStyle = a.f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
          if (a.n === 'Erde') { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#2f9e44'; [[-.3, -.2, .42, .3, .5], [.35, .3, .3, .22, -.4], [.1, -.62, .3, .14, .1]].forEach(([dx, dy, a1, b1, w]) => { c.beginPath(); c.ellipse(x + dx * r, y + dy * r, a1 * r, b1 * r, w + zeit * .0, 0, 7); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x, y - r * .92, r * .5, r * .16, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + r * .94, r * .4, r * .14, 0, 0, 7); c.fill(); c.restore(); }
          const g = c.createRadialGradient(x + lx * r * .55, y + ly * r * .55, r * .1, x + lx * r * .2, y + ly * r * .2, r * 1.25); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(2,6,23,.55)'); g.addColorStop(1, 'rgba(2,6,23,.92)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
        if (kraft && !a.fest && gravi) { const am = Math.hypot(a.ax, a.ay) || 1, l = 50; L.pfeil(c, x, y, x + a.ax / am * l, y + a.ay / am * l, '#f87171', 2.5, 9); L.pfeil(c, x, y, x + a.vx * 14 * sk, y + a.vy * 14 * sk, '#4ade80', 2.5, 9); /* Geschwindigkeitspfeil: 14 Pixel je Modelleinheit, damit die Tangente gut zu sehen ist */ }
        c.fillStyle = '#e2e8f0'; c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText(a.n, x, y - r - 6); });
      c.fillStyle = 'rgba(15,23,42,.8)'; L.rr(c, 14, 14, 300, kraft ? 70 : 44, 10); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '14px Segoe UI'; c.fillText(`Umläufe der Erde: ${z(Math.abs(umlauf), 1)}`, 28, 38); if (kraft) { c.fillStyle = '#f87171'; c.fillText('rot: Gravitationskraft', 28, 60); c.fillStyle = '#4ade80'; c.fillText('grün: Geschwindigkeit', 160, 60); }
    });
    v.regler.append(v.titel('Einstellungen'), v.slider({ label: 'Masse der Sonne', min: .5, max: 2, step: .1, wert: sMasse, format: q => z(q, 1) + '-fach', onInput: q => { sMasse = q; const s = koerper[0]; if (s) s.m = 1000 * q; } }),
      v.slider({ label: 'Startgeschwindigkeit der Erde', min: .3, max: 1.6, step: .05, wert: eSchnell, format: q => z(q, 2) + '-fach', onInput: q => { eSchnell = q; } }),
      v.slider({ label: 'Zeitraffer', min: .25, max: 4, step: .25, wert: tempo, format: q => z(q, 2) + '×', onInput: q => { tempo = q; } }),
      h('div', { class: 'reihe' }, v.knopf('↺ Neu starten', () => neu(), 'prim'), v.knopf('🌕 Mond ein/aus', () => { mondAn = !mondAn; neu(); })),
      h('div', { class: 'reihe' }, v.knopf('🧲 Gravitation an/aus', () => { gravi = !gravi; }), v.knopf('➡ Kraftpfeile', () => { kraft = !kraft; }), v.knopf('〰 Spuren', () => { spur = !spur; koerper.forEach(a => { a.bahn = []; }); })),
      v.text('Modell: Kräfte nach dem Gravitationsgesetz, Größen und Abstände nicht maßstäblich. Die Startgeschwindigkeit 1-fach ergibt eine Kreisbahn.'));
    v.schritte([{ text: 'Beobachte die Erde und die Kraftpfeile. In welche Richtung zeigt die Gravitationskraft immer?', pruef: () => Math.abs(umlauf) > 1 }, { text: 'Schalte die <b>Gravitation aus</b>. Wie bewegt sich die Erde jetzt?', pruef: () => !gravi },
      { text: 'Verändere die Startgeschwindigkeit: Wann entsteht eine Ellipse, wann fliegt die Erde davon?', pruef: () => eSchnell > 1.4 || eSchnell < .7 }, { text: 'Verdopple die Masse der Sonne. Was passiert mit der Bahn?', pruef: () => sMasse >= 2 }]);
    v.live = true;
    v.auswertung(() => [v.merke('Gravitation:', 'Alle Körper ziehen sich gegenseitig an. Die Kraft wird größer mit den Massen und kleiner mit dem Abstand (F = G · m₁ · m₂ / r²).'), v.merke('Umlaufbahn:', 'Ohne Gravitation würde ein Planet geradeaus weiterfliegen. Die Anziehung der Sonne zwingt ihn auf eine Kreis- oder Ellipsenbahn.')]);
    v.intern = { koerper: () => koerper, setze: o => { ({ sMasse = sMasse, eSchnell = eSchnell, gravi = gravi, mondAn = mondAn } = o); neu(); }, umlauf: () => umlauf };
  }
});
})();
