// Digitales Labor – Messen mit Handy & Tablet: echte Sensordaten im Browser (Mikrofon, Bewegungssensor, Kreisel, Kamera, GPS).
// Am PC oder SMART Board laufen dieselben Versuche mit Ersatzdaten (Simulation).
// Messideen nach phyphox (RWTH Aachen, https://phyphox.org) – eigenständig umgesetzt, kein phyphox-Code und keine phyphox-Dateien übernommen.
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, g0 = 9.81, BER = 'Messen mit Handy & Tablet';
const neuesAudio = () => new (window.AudioContext || window.webkitAudioContext)();
const rausch = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const glatt = (a, b, t) => { const x = L.clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const istIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IOS_VZ = istIOS ? -1 : 1; /* iOS meldet die Beschleunigung mit umgekehrtem Vorzeichen */

// ---------- gemeinsame Bausteine ----------
const hinweisPhyphox = () => h('p', { class: 'hint', html: 'Messidee nach <b>phyphox</b> (RWTH Aachen), hier eigenständig umgesetzt. Die kostenlose App phyphox (phyphox.org) misst noch mehr, z.&nbsp;B. Magnetfeld und Luftdruck.' });
const hinweisHttps = () => window.isSecureContext ? '' : h('p', { class: 'hint', html: '⚠ Echte Sensoren gehen nur über eine sichere Adresse (<b>https://…</b>, z.&nbsp;B. die GitHub-Seite des Labors).' });

// Umschalter Ersatzdaten ↔ echter Sensor. an() wirft einen Fehler, wenn der Sensor fehlt.
function quelle(v, name, an, aus, wechsel) {
  const Q = { echt: false };
  const status = h('p', { class: 'hint' }), knopf = h('button', { class: 'knopf prim' });
  const zeige = () => { knopf.textContent = Q.echt ? `⏹ ${name} aus` : `📱 ${name} einschalten`;
    status.innerHTML = Q.echt ? `✅ Echte Messwerte vom <b>${name}</b>.` : `💻 Gerade <b>Ersatzdaten</b> (Simulation). Für echte Messwerte am Tablet oder Handy „${name} einschalten“ tippen.`; };
  knopf.addEventListener('click', async () => {
    if (Q.echt) { try { aus(); } catch (e) {} Q.echt = false; }
    else { try { await an(); Q.echt = true; } catch (e) { L.toast(`${name} nicht verfügbar: ${(e && e.message) || e}`, 5000); } }
    zeige(); wechsel && wechsel(Q.echt); v.aktualisiere(); });
  zeige(); Q.el = h('div', {}, knopf, status, hinweisHttps()); return Q;
}
// Mikrofon ohne Filter des Browsers (Echo-/Rauschunterdrückung würden die Messung verfälschen)
async function mikrofon(ac) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('kein Zugriff auf das Mikrofon (sichere Adresse nötig)');
  const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  await ac.resume(); return { st, src: ac.createMediaStreamSource(st), stop: () => st.getTracks().forEach(t => t.stop()) };
}
// Bewegungssensor: fn(e) für jedes Ereignis; wirft, wenn nach 1,2 s keine Daten kommen (PC, Board)
async function bewegung(fn) {
  if (typeof DeviceMotionEvent === 'undefined') throw new Error('dieses Gerät hat keinen Bewegungssensor');
  if (typeof DeviceMotionEvent.requestPermission === 'function') { const r = await DeviceMotionEvent.requestPermission(); if (r !== 'granted') throw new Error('Zugriff wurde nicht erlaubt'); }
  return new Promise((ok, fehl) => { let da = false;
    const hd = e => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; da = true; fn(e); };
    window.addEventListener('devicemotion', hd); const weg = () => window.removeEventListener('devicemotion', hd);
    setTimeout(() => { if (da) ok(weg); else { weg(); fehl(new Error('keine Bewegungsdaten – am PC oder Board gibt es diesen Sensor nicht')); } }, 1200); });
}
// Messreihe mit Obergrenze
const reihe = () => { const r = []; r.add = (t, y) => { r.push([t, y]); if (r.length > 30000) r.splice(0, 5000); }; return r; };
const tick = sp => { const s = 10 ** Math.floor(Math.log10(sp / 5)); return [1, 2, 2.5, 5, 10].map(k => k * s).find(k => sp / k <= 6); };
// Laufendes Diagramm (Zeitfenster) auf der Bühne
function kurve(c, x, y, w, hh, { reihen, t1, fenster, ymin, ymax, minSpanne = 1, yLabel = '', linien = [], marken = [] }) {
  const ink = L.farbe('text'), gr = L.farbe('line');
  c.save(); c.fillStyle = L.dunkel() ? 'rgba(15,23,42,.94)' : 'rgba(255,255,255,.96)'; L.rr(c, x, y, w, hh, 12); c.fill(); c.strokeStyle = gr; c.lineWidth = 1; c.stroke();
  const ml = 56, mr = 12, mt = 28, mb = 26, X0 = x + ml, PW = w - ml - mr, Y0 = y + mt, PH = hh - mt - mb, t0 = Math.max(0, t1 - fenster), t2 = t0 + fenster;
  let lo = ymin, hi = ymax;
  if (lo == null || hi == null) { let a = Infinity, b = -Infinity;
    for (const r of reihen) for (let i = r.daten.length - 1; i >= 0 && r.daten[i][0] >= t0; i--) { const q = r.daten[i][1]; if (q < a) a = q; if (q > b) b = q; }
    if (!isFinite(a)) { a = 0; b = 0; } if (b - a < minSpanne) { const m = (a + b) / 2; a = m - minSpanne / 2; b = m + minSpanne / 2; }
    const p = (b - a) * .08; if (lo == null) lo = a - p; if (hi == null) hi = b + p; }
  const st = tick(hi - lo); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
  const px = t => X0 + (t - t0) / fenster * PW, py = q => Y0 + PH - (q - lo) / (hi - lo) * PH;
  c.font = '12px Segoe UI'; c.fillStyle = ink; c.strokeStyle = gr; c.lineWidth = 1; c.textAlign = 'right';
  for (let q = lo; q <= hi + 1e-9; q += st) { c.beginPath(); c.moveTo(X0, py(q)); c.lineTo(X0 + PW, py(q)); c.stroke(); c.fillText(zk(q, 3), X0 - 6, py(q) + 4); }
  const ts = tick(fenster); c.textAlign = 'center';
  for (let t = Math.ceil(t0 / ts) * ts; t <= t2 + 1e-9; t += ts) { c.beginPath(); c.moveTo(px(t), Y0); c.lineTo(px(t), Y0 + PH); c.stroke(); c.fillText(zk(t, 2), px(t), Y0 + PH + 16); }
  c.textAlign = 'left'; c.font = '600 13px Segoe UI'; c.fillText(yLabel, x + 10, y + 18); c.textAlign = 'right'; c.font = '12px Segoe UI'; c.fillText('t in s', x + w - 12, y + 18);
  c.save(); c.beginPath(); c.rect(X0, Y0, PW, PH); c.clip();
  for (const l of linien) { c.strokeStyle = l.farbe || ink; c.setLineDash([6, 5]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X0, py(l.y)); c.lineTo(X0 + PW, py(l.y)); c.stroke(); c.setLineDash([]);
    if (l.text) { c.fillStyle = l.farbe || ink; c.textAlign = 'left'; c.fillText(l.text, X0 + 6, py(l.y) - 5); } }
  for (const m of marken) { c.strokeStyle = m.farbe || '#dc2626'; c.lineWidth = 2; c.beginPath(); c.moveTo(px(m.t), Y0); c.lineTo(px(m.t), Y0 + PH); c.stroke(); }
  for (const r of reihen) { const d = r.daten; if (!d.length) continue; let i = d.length - 1; while (i > 0 && d[i - 1][0] >= t0) i--;
    c.strokeStyle = r.farbe; c.lineWidth = r.dicke || 2.2; c.beginPath(); let erst = true;
    for (; i < d.length; i++) { const X = px(d[i][0]), Y = py(d[i][1]); if (erst) { c.moveTo(X, Y); erst = false; } else c.lineTo(X, Y); } c.stroke(); }
  c.restore();
  const leg = reihen.filter(r => r.name); if (leg.length > 1) { let lx = X0 + PW - 4; c.textAlign = 'right'; c.font = '600 12px Segoe UI';
    for (const r of leg.slice().reverse()) { c.fillStyle = r.farbe; c.fillText(r.name, lx, Y0 + 14); lx -= c.measureText(r.name).width + 16; } }
  c.restore(); return { px, py };
}
// Steuerleiste: Anhalten, Neu, CSV speichern
function steuerung(v, S, csvFn, name) {
  const pk = h('button', { class: 'knopf' }, '⏸ Anhalten');
  pk.addEventListener('click', () => { S.pause = !S.pause; pk.textContent = S.pause ? '▶ Weiter messen' : '⏸ Anhalten'; });
  return h('div', { class: 'reihe' }, pk, v.knopf('🗑 Messung löschen', () => S.neu()), v.knopf('💾 CSV', () => { const [kopf, zeilen] = csvFn(); speichereCSV(name, kopf, zeilen); }));
}
function speichereCSV(name, kopf, zeilen) {
  if (!zeilen.length) { L.toast('Noch keine Messwerte.'); return; }
  const f = x => typeof x === 'number' ? String(Math.round(x * 1e5) / 1e5).replace('.', ',') : String(x);
  const t = '﻿' + [kopf, ...zeilen].map(r => r.map(f).join(';')).join('\r\n');
  const a = h('a', { href: URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })), download: name + '.csv' }); document.body.append(a); a.click(); a.remove();
}
const kasten = (c, x, y, w, hh) => { L.mal.karte(c, x, y, w, hh, { streifen: false }); }; /* Labor-Look: gemeinsame Karte (surface, Rand, Schatten) */
const grossZahl = (c, x, y, wert, einheit, titel, farbe) => { c.fillStyle = L.farbe('muted'); c.font = '600 14px Segoe UI'; c.textAlign = 'left'; c.fillText(titel, x, y);
  c.fillStyle = farbe || L.farbe('text'); c.font = '700 38px Segoe UI'; c.fillText(wert, x, y + 42); const bw = c.measureText(wert).width; c.font = '600 18px Segoe UI'; c.fillText(einheit, x + bw + 8, y + 42); };
// ---------- plastische Gegenstände (Licht von oben links) ----------
// Smartphone von vorn: (x, y) = Mitte, w × hh in Pixeln; o.dreh = Drehung, o.bild = [oben, unten] Farben des Bildschirms
function handy(c, x, y, w, hh, o = {}) { const PG = L.pg, r = Math.min(w, hh) * .17, b = Math.max(1.2, w * .045);
  c.save(); c.translate(x, y); if (o.dreh) c.rotate(o.dreh);
  if (o.schatten !== false) { c.fillStyle = 'rgba(0,0,0,.22)'; L.rr(c, -w / 2 + w * .07, -hh / 2 + hh * .05, w, hh, r); c.fill(); }
  c.fillStyle = PG.verlauf(c, -w / 2, -hh / 2, w / 2, hh / 2, ['#eef0f3', '#a3aab4', '#6b7280', '#374151']); L.rr(c, -w / 2, -hh / 2, w, hh, r); c.fill(); /* Alurahmen */
  c.fillStyle = '#0b0f17'; L.rr(c, -w / 2 + b, -hh / 2 + b, w - 2 * b, hh - 2 * b, r * .85); c.fill(); /* schwarze Glasfront */
  const sx = -w / 2 + b * 2.3, sy = -hh / 2 + b * 2.3 + hh * .045, sw = w - b * 4.6, sh = hh - b * 4.6 - hh * .09, bild = o.bild || ['#cfe3fb', '#3b82f6'];
  c.fillStyle = PG.verlauf(c, 0, sy, 0, sy + sh, bild); L.rr(c, sx, sy, sw, sh, r * .45); c.fill();
  c.save(); L.rr(c, -w / 2 + b, -hh / 2 + b, w - 2 * b, hh - 2 * b, r * .85); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-w / 2, -hh / 2); c.lineTo(w * .25, -hh / 2); c.lineTo(-w / 2, hh * .12); c.closePath(); c.fill(); c.restore(); /* Spiegelung auf dem Glas */
  c.fillStyle = '#1c2430'; c.beginPath(); c.arc(0, -hh / 2 + b + hh * .028, Math.max(1, w * .04), 0, 7); c.fill(); c.fillStyle = 'rgba(147,197,253,.55)'; c.beginPath(); c.arc(-w * .012, -hh / 2 + b + hh * .024, Math.max(.5, w * .014), 0, 7); c.fill(); /* Frontkamera */
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2 + r, -hh / 2 + .6); c.lineTo(w / 2 - r, -hh / 2 + .6); c.stroke();
  c.restore(); }
const M_holz = (c, x, y, w, hh) => L.mal.holz(c, k2 => { k2.beginPath(); k2.rect(x, y, w, hh); }, x, y, w, hh);
// Smartphone von der Seite (liegend): (x, y) = Mitte, l = Länge, d = Dicke; o.hoch = steht senkrecht (Rückseite mit Kamera nach links)
function handySeite(c, x, y, l, d, o = {}) { const PG = L.pg; c.save(); c.translate(x, y); if (o.hoch) c.rotate(Math.PI / 2);
  if (!o.hoch && o.schatten !== false) L.mal.schatten(c, 0, d / 2 + 1, l * 1.15, 5, .3);
  c.fillStyle = PG.verlauf(c, 0, -d / 2, 0, d / 2, ['#f3f4f6', '#a3aab4', '#5b6470', '#2b313a']); L.rr(c, -l / 2, -d / 2, l, d, d * .45); c.fill(); /* Rahmen */
  c.fillStyle = '#0b0f17'; L.rr(c, -l / 2 + d * .35, -d / 2, l - d * .7, d * .3, d * .12); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-l / 2 + d * .6, -d / 2 + .4, l - d * 1.2, .9); /* Glasfront mit Glanzkante */
  c.fillStyle = '#20262e'; L.rr(c, -l * .4, d / 2 - .5, l * .14, Math.max(1.5, d * .25), 1); c.fill(); /* Kamerabuckel hinten */
  c.restore(); }

// Handy von oben mit Achsen x, y, z (nach Norm der Bewegungssensoren)
function handyAchsen(c, x, y, s) {
  handy(c, x, y, 52 * s, 96 * s);
  L.pfeil(c, x, y, x + 56 * s, y, '#dc2626', 3, 10); L.pfeil(c, x, y, x, y - 70 * s, '#16a34a', 3, 10);
  c.fillStyle = '#2563eb'; c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.5 * s, 0, 7); c.fill();
  c.font = `700 ${14 * s}px Segoe UI`; c.textAlign = 'left'; c.fillStyle = '#dc2626'; c.fillText('x', x + 58 * s, y + 5); c.fillStyle = '#16a34a'; c.fillText('y', x + 6, y - 66 * s); c.fillStyle = '#2563eb'; c.fillText('z', x + 10 * s, y + 20 * s);
  c.font = `${12 * s}px Segoe UI`; c.textAlign = 'center'; c.fillText('z zeigt aus dem Bildschirm', x, y + 66 * s);
}

// =====================================================================
// 1) Schallpegel: Pegel = 20·lg(Effektivwert) + Kalibrierwert. Handymikrofone sind nicht geeicht → Werte „ungefähr“.
// =====================================================================
const PEGEL_BSP = [[0, 'Hörschwelle'], [30, 'Flüstern'], [60, 'Gespräch'], [70, 'Staubsauger'], [80, 'Straßenverkehr'], [100, 'Disco'], [120, 'Schmerzgrenze']];
L.versuch({ id: 'hs-schallpegel', fach: 'physik', bereich: BER, icon: '🔊', titel: 'Lautstärke messen (Schallpegel)', jg: '5–8',
  kurz: 'Das Mikrofon misst den Schallpegel in Dezibel: Lärm in der Klasse, Lärmampel, Abstand zur Schallquelle. Am PC mit Ersatzdaten.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    const S = { pause: false, neu: () => { pegel.length = 0; maxW = 0; notiz = []; zeit = 0; t00 = performance.now(); } };
    let ac = null, an = null, mik = null, puf = null, zeit = 0, t00 = performance.now(), kal = 100, akt = 30, glattP = 30, maxW = 0, notiz = [], szene = 'gruppe', abst = 1, klatsch = -9, demoP = 45, grenzeGelb = 55, grenzeRot = 70;
    const pegel = reihe();
    const dB = rms => 20 * Math.log10(Math.max(rms, 1e-7)) + kal;
    const Q = quelle(v, 'Mikrofon', async () => { ac = ac || neuesAudio(); mik = await mikrofon(ac); an = ac.createAnalyser(); an.fftSize = 2048; puf = new Float32Array(an.fftSize); mik.src.connect(an); S.neu(); },
      () => { mik && mik.stop(); mik = null; an = null; }, () => S.neu());
    v.ende.push(() => { mik && mik.stop(); try { ac && ac.close(); } catch (e) {} });
    const demoZiel = () => szene === 'still' ? 38 : szene === 'gruppe' ? 64 : szene === 'pause' ? 79 : 82 - 20 * Math.log10(abst);
    v.zeiger(C.cv, { down: () => { if (!Q.echt) klatsch = zeit; } });
    v.loop(dt => {
      if (!S.pause) {
        if (Q.echt && an) { an.getFloatTimeDomainData(puf); let s = 0; for (const q of puf) s += q * q; akt = dB(Math.sqrt(s / puf.length)); zeit = (performance.now() - t00) / 1000; }
        else { zeit += dt; demoP += (demoZiel() - demoP) * Math.min(1, dt * 1.5) + rausch() * (szene === 'box' ? .25 : 1.6); demoP = L.clamp(demoP, demoZiel() - 8, demoZiel() + 8);
          const k = zeit - klatsch; akt = k >= 0 && k < 0.5 ? Math.max(demoP, 88 - 20 * Math.log10(Math.max(1, abst)) - k * 60) : demoP; }
        glattP += (akt - glattP) * Math.min(1, dt / 0.125); pegel.add(zeit, glattP); maxW = Math.max(maxW, glattP);
      }
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Lärmampel
      const ax = 24, ay = 20, aw = 120, ah = 300, stufe = glattP >= grenzeRot ? 2 : glattP >= grenzeGelb ? 1 : 0;
      { const PG = L.pg, cx = ax + aw / 2; PG.stab(c, cx - 8, ay + ah - 6, 16, 46, PG.ALU); /* Mast */
        c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, ax + 6, ay + 8, aw, ah, 22); c.fill();
        c.fillStyle = PG.verlauf(c, ax, 0, ax + aw, 0, ['#4f5966', '#2f3742', '#232a33', '#13181f']); L.rr(c, ax, ay, aw, ah, 22); c.fill(); /* Gehäuse */
        c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.5; L.rr(c, ax + 1.5, ay + 1.5, aw - 3, ah - 3, 21); c.stroke();
        [['#ef4444', 2, [239, 68, 68]], ['#f59e0b', 1, [245, 158, 11]], ['#22c55e', 0, [34, 197, 94]]].forEach(([f, i, rgb], k) => { const ly = ay + 52 + k * 98, R = 40, an = stufe === i;
          c.fillStyle = PG.verlauf(c, 0, ly - R - 6, 0, ly + R + 6, ['#06090d', '#3a434f']); c.beginPath(); c.arc(cx, ly, R + 6, 0, 7); c.fill(); /* Fassung */
          if (an) L.mal.leuchten(c, cx, ly, R * 2.1, rgb, .5);
          const g = c.createRadialGradient(cx - R * .3, ly - R * .35, R * .05, cx, ly, R); /* Streuscheibe: leuchtend oder dunkel getönt */
          if (an) { g.addColorStop(0, PG.ton(f, .75)); g.addColorStop(.45, f); g.addColorStop(1, PG.ton(f, -.35)); } else { g.addColorStop(0, PG.ton(f, -.45)); g.addColorStop(1, PG.ton(f, -.82)); }
          c.fillStyle = g; c.beginPath(); c.arc(cx, ly, R, 0, 7); c.fill();
          c.strokeStyle = an ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; c.lineWidth = 1; for (let q = .35; q < 1; q += .2) { c.beginPath(); c.arc(cx, ly, R * q, 0, 7); c.stroke(); } /* Ringe der Linse */
          c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(cx, ly, R, Math.PI * 1.05, Math.PI * 1.95); c.arc(cx, ly - R * .55, R * .9, Math.PI * 1.92, Math.PI * 1.08, true); c.fill(); /* Schatten der Blende */
          c.fillStyle = an ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(cx - R * .4, ly - R * .1, R * .1, R * .26, .35, 0, 7); c.fill(); /* Glanz */
          c.fillStyle = PG.verlauf(c, 0, ly - R - 14, 0, ly - R * .4, ['#3c4552', '#1a2029']); c.beginPath(); c.arc(cx, ly, R + 10, Math.PI * 1.02, Math.PI * 1.98); c.arc(cx, ly, R + 3, Math.PI * 1.98, Math.PI * 1.02, true); c.closePath(); c.fill(); }); } /* Blendschirm */
      // Anzeige
      const bx = ax + aw + 24; kasten(c, bx, ay, 250, 150); grossZahl(c, bx + 16, ay + 26, zk(glattP, 0), 'dB', 'Schallpegel (ungefähr)', ['#16a34a', '#d97706', '#dc2626'][stufe]);
      c.fillStyle = ink; c.font = '15px Segoe UI'; c.fillText('Höchstwert: ' + zk(maxW, 0) + ' dB', bx + 16, ay + 112); c.fillText(Q.echt ? '🎤 Mikrofon' : '💻 Ersatzdaten · 👏 Bild antippen', bx + 16, ay + 136);
      // Vergleichsskala
      const sx = bx, sy = ay + 170, sw = 250, shh = H - sy - 24; kasten(c, sx, sy, sw, shh);
      const pyS = d => sy + shh - 16 - d / 130 * (shh - 32);
      const grad = c.createLinearGradient(0, pyS(0), 0, pyS(130)); grad.addColorStop(0, '#22c55e'); grad.addColorStop(.5, '#f59e0b'); grad.addColorStop(.75, '#ef4444'); grad.addColorStop(1, '#7f1d1d');
      c.fillStyle = grad; c.fillRect(sx + 18, pyS(130), 16, pyS(0) - pyS(130)); c.font = '13px Segoe UI'; c.textAlign = 'left';
      for (const [d, t] of PEGEL_BSP) { c.fillStyle = ink; c.fillRect(sx + 34, pyS(d), 8, 1.5); c.fillText(`${d} dB ${t}`, sx + 48, pyS(d) + 4); }
      c.fillStyle = '#7c3aed'; c.fillRect(sx + 34, pyS(85), 8, 2); c.fillText('85 dB: dauerhaft schädlich', sx + 48, pyS(85) + 4);
      L.pfeil(c, sx + 6, pyS(L.clamp(glattP, 0, 130)), sx + 18, pyS(L.clamp(glattP, 0, 130)), ink, 3, 9);
      // Verlauf
      const kx = sx + sw + 20; kurve(c, kx, ay, W - kx - 16, H - ay - 24, { reihen: [{ daten: pegel, farbe: '#2563eb' }], t1: zeit, fenster: 30, ymin: 20, ymax: 110, yLabel: 'Schallpegel in dB',
        linien: [{ y: grenzeGelb, farbe: '#d97706', text: 'Lärmampel gelb' }, { y: grenzeRot, farbe: '#dc2626', text: 'Lärmampel rot' }] });    });
    v.regler.append(Q.el,
      v.titel('Ersatzdaten'), v.wahl([['still', '🤫 Stillarbeit'], ['gruppe', '🗣 Gruppenarbeit'], ['pause', '🔔 Pausenhalle'], ['box', '🔈 Lautsprecher']], szene, w => { szene = w; }),
      v.slider({ label: 'Abstand zum Lautsprecher', min: 0.5, max: 8, step: 0.5, wert: abst, einheit: 'm', onInput: x => { abst = x; } }),
      v.titel('Messen'), h('div', { class: 'reihe' }, v.knopf('📌 Wert notieren', () => { notiz.push({ nr: notiz.length + 1, p: glattP, quelle: Q.echt ? 'Mikrofon' : (szene === 'box' ? 'Lautsprecher, ' + zk(abst, 1) + ' m' : szene) }); L.toast('Notiert: ' + zk(glattP, 0) + ' dB'); }, 'prim')),
      steuerung(v, S, () => [['t in s', 'Pegel in dB'], pegel.map(p => [p[0], p[1]])], 'schallpegel'),
      v.slider({ label: 'Lärmampel gelb ab', min: 40, max: 80, step: 5, wert: grenzeGelb, einheit: 'dB', onInput: x => { grenzeGelb = x; } }),
      v.slider({ label: 'Lärmampel rot ab', min: 50, max: 95, step: 5, wert: grenzeRot, einheit: 'dB', onInput: x => { grenzeRot = x; } }),
      v.slider({ label: 'Kalibrieren (mit echtem Messgerät angleichen)', min: 80, max: 130, step: 1, wert: kal, format: x => (x >= 100 ? '+' : '') + (x - 100), einheit: 'dB', onInput: x => { kal = x; } }),
      v.text('Handymikrofone sind nicht geeicht. Die Werte stimmen nur ungefähr – Vergleiche (lauter/leiser) klappen aber gut.'), hinweisPhyphox());
    v.schritte([
      { text: 'Seid eine Minute <b>ganz still</b> und lest den Schallpegel ab. (Am PC: „Stillarbeit“ wählen.)', pruef: () => notiz.length >= 1 || zeit > 20 },
      { text: 'Messt bei <b>Gruppenarbeit</b> und notiert den Wert (📌). Wie viel lauter ist es?', pruef: () => notiz.length >= 2 },
      { text: 'Stellt die <b>Lärmampel</b> so ein, dass sie für eure Klasse passt.' },
      { text: 'Messt einen Ton im Abstand <b>1 m</b> und <b>2 m</b> (am PC: „Lautsprecher“). Um wie viel dB sinkt der Pegel?', tipp: 'Im Freien: doppelter Abstand → etwa 6 dB weniger. Im Raum etwas weniger, weil der Schall von den Wänden zurückkommt.', pruef: () => notiz.length >= 4 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => [
      notiz.length ? v.tabelle(['Nr.', 'Situation', 'Schallpegel'], notiz.map(n => [n.nr, n.quelle, zk(n.p, 0) + ' dB'])) : v.text('Noch keine Werte notiert (📌).'),
      v.merke('Dezibel (dB):', 'Der Schallpegel wird in Dezibel gemessen. +10 dB empfinden wir etwa als doppelt so laut.'),
      v.merke('Abstand:', 'Je weiter weg von der Schallquelle, desto leiser. Doppelter Abstand: im Freien etwa 6 dB weniger.'),
      v.merke('Gehörschutz:', 'Ab etwa 85 dB über längere Zeit wird das Gehör geschädigt. Sehr laute Knalle können sofort schaden.')]);
    v.intern = { dB: rms => { kal = 100; return dB(rms); } };
  }
});

// =====================================================================
// 2) Frequenzspektrum: FFT des Mikrofonsignals bzw. eines erzeugten Klangs. Klang = Grundton f + Obertöne 2f, 3f, …
// =====================================================================
const KLAENGE = { stimmgabel: ['🎵 Stimmgabel (Ton)', [1]], floete: ['🪈 Flöte', [1, .35, .12, .05, .02]], geige: ['🎻 Geige (Sägezahn)', Array.from({ length: 24 }, (_, i) => 1 / (i + 1))],
  klarinette: ['🎷 Klarinette (ungerade Obertöne)', [1, 0, .45, 0, .25, 0, .12, 0, .06]], schwebung: ['〰 Zwei Stimmgabeln (Schwebung)', null], rauschen: ['📻 Rauschen (Geräusch)', null] };
L.versuch({ id: 'hs-spektrum', fach: 'physik', bereich: BER, icon: '🎼', titel: 'Frequenzspektrum: Welche Töne stecken im Klang?', jg: '7–10',
  kurz: 'Das Mikrofon zerlegt Töne, Klänge und Geräusche in ihre Frequenzen: Grundton und Obertöne, Stimme, Instrumente, Hörtest. Am PC mit erzeugten Klängen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ac = null, an = null, gen = null, genGain = null, hoer = null, mik = null, klang = 'stimmgabel', f = 440, mithoeren = false, bereichF = 2000, zeitbasis = 0.02, notiz = [], spek = null, wellen = null, spitzen = [], fMax = 0, anhalten = false;
    const audio = () => { if (ac) return; ac = neuesAudio(); an = ac.createAnalyser(); an.fftSize = 16384; an.smoothingTimeConstant = .6; spek = new Float32Array(an.frequencyBinCount); wellen = new Float32Array(an.fftSize);
      genGain = ac.createGain(); genGain.gain.value = .25; hoer = ac.createGain(); hoer.gain.value = 0; genGain.connect(an); genGain.connect(hoer); hoer.connect(ac.destination); baueKlang(); };
    const fSl = v.slider({ label: 'Frequenz (Grundton)', min: 0, max: 1000, step: 1, wert: 0, format: x => zk(fAus(x), 0), einheit: 'Hz', onInput: x => { f = fAus(x); stimme(); } });
    function fAus(x) { return Math.round(50 * Math.pow(320, x / 1000)); }
    const fEin = ff => Math.round(1000 * Math.log(ff / 50) / Math.log(320));
    fSl.setze(fEin(f));
    function baueKlang() { if (!ac) return; if (gen) { gen.forEach(n => { try { n.stop(); } catch (e) {} n.disconnect(); }); } gen = [];
      if (klang === 'rauschen') { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .5;
        const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(genGain); s.start(); gen.push(s); return; }
      const n1 = ac.createOscillator(); gen.push(n1);
      if (klang === 'schwebung') { const n2 = ac.createOscillator(); const g2 = ac.createGain(); g2.gain.value = .5; n1.connect(g2); n2.connect(g2); g2.connect(genGain); gen.push(n2); }
      else { const amp = KLAENGE[klang][1], re = new Float32Array(amp.length + 1), im = new Float32Array(amp.length + 1); amp.forEach((a, i) => { im[i + 1] = a; });
        n1.setPeriodicWave(ac.createPeriodicWave(re, im, { disableNormalization: false })); n1.connect(genGain); }
      stimme(); gen.forEach(n => n.start()); }
    function stimme() { if (!gen || !ac) return; if (klang === 'rauschen') return; gen[0].frequency.setValueAtTime(f, ac.currentTime); if (gen[1]) gen[1].frequency.setValueAtTime(f + 3, ac.currentTime); }
    const setzeHoeren = () => { if (hoer) hoer.gain.setTargetAtTime(mithoeren && !Q.echt ? .5 : 0, ac.currentTime, .03); };
    const Q = quelle(v, 'Mikrofon', async () => { audio(); mik = await mikrofon(ac); genGain.disconnect(an); mik.src.connect(an); },
      () => { if (mik) { mik.src.disconnect(); mik.stop(); } mik = null; genGain.connect(an); }, () => setzeHoeren());
    v.ende.push(() => { mik && mik.stop(); try { ac && ac.close(); } catch (e) {} });
    const wach = () => { audio(); if (ac.state !== 'running') ac.resume(); };
    v.zeiger(C.cv, { down: () => { if (ac && ac.state === 'running') anhalten = !anhalten; wach(); } });
    // Spitzen im Spektrum mit Parabel-Interpolation (genauer als die Rasterbreite)
    const findeSpitzen = (db, rate, N) => { const df = rate / N, iMax = Math.min(db.length - 2, Math.floor(20000 / df)); let mx = -Infinity, im = 0;
      for (let i = 2; i < iMax; i++) if (db[i] > mx) { mx = db[i]; im = i; }
      const fein = i => { const a = db[i - 1], b = db[i], g = db[i + 1], p = .5 * (a - g) / (a - 2 * b + g || 1); return (i + p) * df; };
      const liste = []; for (let i = 3; i < iMax; i++) if (db[i] > mx - 30 && db[i] > -90 && db[i] >= db[i - 1] && db[i] > db[i + 1] && db[i] >= db[i - 2] && db[i] >= db[i + 2]) liste.push({ f: fein(i), db: db[i] });
      liste.sort((a, b) => b.db - a.db); return { fMax: mx > -95 ? fein(im) : 0, spitzen: liste.slice(0, 8).sort((a, b) => a.f - b.f) }; };
    v.loop(() => {
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      const laeuft = ac && ac.state === 'running';
      if (laeuft && !anhalten) { an.getFloatFrequencyData(spek); an.getFloatTimeDomainData(wellen); const r = findeSpitzen(spek, ac.sampleRate, an.fftSize); fMax = r.fMax; spitzen = r.spitzen; }
      const rate = ac ? ac.sampleRate : 48000;
      // Oszillogramm (getriggert auf steigenden Nulldurchgang)
      const oy = 14, oh = H * .36; kasten(c, 14, oy, W - 28, oh); c.fillStyle = ink; c.font = '600 13px Segoe UI'; c.textAlign = 'left'; c.fillText('Schwingung (Oszillogramm), Zeitfenster ' + zk(zeitbasis * 1000, 0) + ' ms', 24, oy + 18);
      if (wellen && laeuft) { const n = Math.min(wellen.length - 1, Math.round(zeitbasis * rate)); let s0 = 0; for (let i = 1; i < wellen.length - n; i++) if (wellen[i - 1] < 0 && wellen[i] >= 0) { s0 = i; break; }
        let pk = 0.02; for (let i = s0; i < s0 + n; i++) pk = Math.max(pk, Math.abs(wellen[i]));
        c.strokeStyle = '#2563eb'; c.lineWidth = 2; c.beginPath(); const xs = (W - 60) / n, mid = oy + oh / 2 + 8, amp = (oh / 2 - 22) / pk;
        for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 2000))) { const X = 30 + i * xs, Y = mid - wellen[s0 + i] * amp; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
        c.strokeStyle = L.farbe('line'); c.beginPath(); c.moveTo(30, mid); c.lineTo(W - 30, mid); c.stroke(); }
      // Spektrum
      const sy = oy + oh + 14, sh = H - sy - 14, X0 = 70, PW = W - X0 - 30, Y0 = sy + 30, PH = sh - 60; kasten(c, 14, sy, W - 28, sh);
      c.fillStyle = ink; c.font = '600 13px Segoe UI'; c.fillText('Frequenzspektrum: Welche Frequenzen sind wie stark?', 24, sy + 18);
      const pxF = ff => X0 + ff / bereichF * PW, pyD = d => Y0 + PH - L.clamp((d + 100) / 80, 0, 1) * PH;
      c.font = '12px Segoe UI'; c.strokeStyle = L.farbe('line'); c.lineWidth = 1; const ts = tick(bereichF); c.textAlign = 'center';
      for (let ff = 0; ff <= bereichF + 1e-9; ff += ts) { c.beginPath(); c.moveTo(pxF(ff), Y0); c.lineTo(pxF(ff), Y0 + PH); c.stroke(); c.fillStyle = ink; c.fillText(zk(ff, 0), pxF(ff), Y0 + PH + 16); }
      c.textAlign = 'right'; c.fillText('f in Hz', W - 24, Y0 + PH + 32); c.textAlign = 'left'; c.fillText('stark', 22, Y0 + 10); c.fillText('schwach', 22, Y0 + PH);
      if (spek && laeuft) { const df = rate / an.fftSize, iMax = Math.min(spek.length - 1, Math.ceil(bereichF / df)); c.fillStyle = 'rgba(37,99,235,.25)'; c.strokeStyle = '#2563eb'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X0, Y0 + PH);
        const schr = Math.max(1, Math.floor(iMax / PW / 2)); for (let i = 0; i <= iMax; i += schr) { let m = -200; for (let k = i; k < i + schr && k <= iMax; k++) m = Math.max(m, spek[k]); c.lineTo(pxF(i * df), pyD(m)); }
        c.lineTo(pxF(iMax * df), Y0 + PH); c.closePath(); c.fill(); c.stroke();
        c.font = '600 12px Segoe UI'; c.textAlign = 'center'; for (const s of spitzen) if (s.f <= bereichF) { c.fillStyle = '#dc2626'; c.beginPath(); c.arc(pxF(s.f), pyD(s.db), 4, 0, 7); c.fill(); c.fillText(zk(s.f, 0), pxF(s.f), pyD(s.db) - 8); } }
      else { c.fillStyle = ink; c.font = '600 20px Segoe UI'; c.textAlign = 'center'; c.fillText('👆 Zum Starten das Bild antippen', W / 2, Y0 + PH / 2); }
      // Ergebnis
      c.textAlign = 'right'; c.font = '700 22px Segoe UI'; c.fillStyle = '#dc2626'; c.fillText(fMax ? 'stärkste Frequenz: ' + zk(fMax, 0) + ' Hz' : '', W - 30, sy + 22);
      c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.fillText((Q.echt ? '🎤 Mikrofon' : '💻 ' + KLAENGE[klang][0]) + (anhalten ? ' · angehalten (antippen = weiter)' : ' · antippen = anhalten'), W - 30, oy + 18);
    });
    v.regler.append(Q.el, v.titel('Klang am PC (Ersatzdaten)'),
      v.wahl(Object.entries(KLAENGE).map(([k, w]) => [k, w[0]]), klang, w => { klang = w; wach(); baueKlang(); }), fSl,
      v.wahl([[false, '🔇 stumm'], [true, '🔈 mithören']], mithoeren, w => { wach(); mithoeren = w; setzeHoeren(); }),
      v.text('Hörtest: „Stimmgabel“, mithören, Frequenz langsam erhöhen – bis wohin hörst du den Ton? Lautsprecher leise stellen!'),
      v.titel('Anzeige'), v.wahl([[1000, 'bis 1 kHz'], [2000, 'bis 2 kHz'], [5000, 'bis 5 kHz'], [20000, 'bis 20 kHz']], bereichF, w => { bereichF = w; }),
      v.wahl([[0.005, '5 ms'], [0.02, '20 ms'], [0.1, '100 ms'], [0.3, '300 ms']], zeitbasis, w => { zeitbasis = w; }),
      v.knopf('📌 Messung notieren', () => { if (!fMax) { L.toast('Erst antippen und messen.'); return; } notiz.push({ q: Q.echt ? 'Mikrofon' : KLAENGE[klang][0], f: fMax, sp: spitzen.filter(s => s.f <= 20000).map(s => zk(s.f, 0)).join(', ') }); L.toast('Notiert: ' + zk(fMax, 0) + ' Hz'); }, 'prim'),
      hinweisPhyphox());
    v.schritte([
      { text: 'Tippe das Bild an. Wähle die <b>Stimmgabel</b> (440 Hz). Wie viele Spitzen siehst du im Spektrum?', tipp: 'Ein reiner Ton hat nur eine Frequenz.', pruef: () => notiz.some(n => n.q.includes('Stimmgabel')) },
      { text: 'Wähle <b>Flöte</b> und <b>Geige</b>. Vergleiche die Spitzen: Wie hängen sie mit 440 Hz zusammen?', tipp: '880 = 2 · 440, 1320 = 3 · 440 … Das sind die Obertöne.', pruef: () => notiz.length >= 3 },
      { text: 'Die <b>Klarinette</b> ist besonders: Welche Obertöne fehlen?' },
      { text: '<b>Rauschen</b> ist ein Geräusch: Wie sieht das Spektrum aus?' },
      { text: 'Mit Mikrofon (Tablet): Singe oder summe einen Ton, sprich ein langes „aaa“ und „iii“. Pfeife. Notiere die Frequenzen.' },
      { text: 'Hörtest: Bis zu welcher Frequenz hörst du den Ton? Vergleicht in der Klasse – und mit Erwachsenen.' }]);
    v.auswertung(() => [notiz.length ? v.tabelle(['Quelle', 'stärkste Frequenz', 'alle Spitzen in Hz'], notiz.map(n => [n.q, zk(n.f, 0) + ' Hz', n.sp])) : v.text('Noch nichts notiert.'),
      v.merke('Ton, Klang, Geräusch:', 'Ein Ton hat nur eine Frequenz. Ein Klang besteht aus einem Grundton f und Obertönen 2f, 3f, 4f … Ein Geräusch enthält viele unregelmäßige Frequenzen.'),
      v.merke('Klangfarbe:', 'Wie stark die einzelnen Obertöne sind, bestimmt die Klangfarbe. Darum klingen Flöte und Geige beim gleichen Ton verschieden.'),
      v.merke('Hörbereich:', 'Menschen hören etwa 20 Hz bis 20 000 Hz. Mit dem Alter sinkt die obere Grenze.')]);
    v.intern = { spitzen: (db, rate, N) => findeSpitzen(db, rate, N), zustand: () => ({ audio: ac && ac.state, knoten: gen && gen.length, fMax, spitzen }) };
  }
});

// =====================================================================
// 3) Akustische Stoppuhr: startet beim ersten lauten Geräusch, stoppt beim nächsten (nach einer Sperrzeit).
//    Fall: g = 2h / t²   ·   Schall mit zwei Geräten: tA − tB = 2d / c
// =====================================================================
L.versuch({ id: 'hs-stoppuhr', fach: 'physik', bereich: BER, icon: '⏱', titel: 'Akustische Stoppuhr (Fallzeit, Schallgeschwindigkeit)', jg: '7–10',
  kurz: 'Die Stoppuhr startet und stoppt durch Geräusche – auf die Millisekunde. Fallbeschleunigung g aus der Fallzeit, Schallgeschwindigkeit mit zwei Geräten.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let ac = null, mik = null, proz = null, nSamples = 0, zeit = 0, t00 = performance.now(), schwelle = 0.2, sperr = 0.1, zustand = 'bereit', tStart = 0, tStopp = 0, neuErg = false;
    let modus = 'fall', hoehe = 1, abst = 20, demoEreig = [], kugel = null, zweiGer = null, messungen = [], eintrag = { d: 20, tA: '', tB: '' };
    const pegel = reihe(); let blockMax = 0, blockT = 0;
    const pruefe = (t, a) => { if (a > blockMax) blockMax = a; if (t - blockT >= 0.01) { pegel.add(t, blockMax); blockMax = 0; blockT = t; }
      if (a < schwelle) return;
      if (zustand === 'bereit') { tStart = t; zustand = 'laeuft'; }
      else if (zustand === 'laeuft' && t - tStart >= sperr) { tStopp = t; zustand = 'fertig'; neuErg = true; } };
    const Q = quelle(v, 'Mikrofon', async () => { ac = ac || neuesAudio(); mik = await mikrofon(ac); proz = ac.createScriptProcessor(1024, 1, 1); nSamples = 0; t00 = performance.now();
        proz.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0), r = ac.sampleRate; for (let i = 0; i < d.length; i++) pruefe((nSamples + i) / r, Math.abs(d[i])); nSamples += d.length; };
        mik.src.connect(proz); const stumm = ac.createGain(); stumm.gain.value = 0; proz.connect(stumm); stumm.connect(ac.destination); },
      () => { if (proz) { proz.onaudioprocess = null; proz.disconnect(); } mik && mik.stop(); mik = null; proz = null; }, () => { pegel.length = 0; zeit = 0; blockT = 0; zuruecksetzen(); });
    v.ende.push(() => { if (proz) proz.onaudioprocess = null; mik && mik.stop(); try { ac && ac.close(); } catch (e) {} });
    const jetzt = () => Q.echt && ac ? nSamples / ac.sampleRate : zeit;
    const zuruecksetzen = () => { zustand = 'bereit'; tStart = tStopp = 0; };
    // Ersatzdaten: kurze Knalle mit abklingender Amplitude
    const knall = (t, a = .7) => demoEreig.push({ t, a });
    const demoAmp = t => { let a = 0.01 + Math.random() * 0.015; for (const e of demoEreig) { const k = t - e.t; if (k >= 0 && k < 0.25) a = Math.max(a, e.a * Math.exp(-k / 0.025) * (0.7 + 0.3 * Math.random())); } return a; };
    const fallen = () => { zuruecksetzen(); const tf = Math.sqrt(2 * hoehe / g0), los = zeit + 0.4, ung = rausch() * 0.003; kugel = { los, tf }; knall(los, .5); knall(los + tf + ung, .9); };
    const zweiGeraete = () => { const c0 = 343, tLauf = abst / c0, reak = 0.35 + Math.random() * 0.4, T0 = zeit + 0.4; zuruecksetzen(); knall(T0, .8); knall(T0 + 2 * tLauf + reak, .8 * Math.max(.4, Math.min(1, 10 / abst)));
      zweiGer = { T0, tLauf, reak, tA: 2 * tLauf + reak, tB: reak }; };
    v.zeiger(C.cv, { down: () => { if (Q.echt) return; if (modus === 'fall') fallen(); else if (modus === 'schall') zweiGeraete(); else { zuruecksetzen(); knall(zeit + .2); knall(zeit + .2 + 0.3 + Math.random() * .9); } } });
    v.loop(dt => {
      if (!Q.echt) { const t1 = zeit + dt; for (let t = zeit; t < t1; t += 0.0005) pruefe(t, demoAmp(t)); zeit = t1; demoEreig = demoEreig.filter(e => e.t > zeit - 1); }
      if (neuErg) { neuErg = false; const dtM = tStopp - tStart, m = { modus, t: dtM };
        if (modus === 'fall') { m.h = hoehe; m.g = 2 * hoehe / (dtM * dtM); } if (modus === 'schall' && zweiGer) { m.d = abst; m.tA = zweiGer.tA; m.tB = zweiGer.tB; m.c = 2 * abst / (m.tA - m.tB); }
        messungen.push(m); v.aktualisiere(); }
      const W = C.w, H = C.h, ink = L.farbe('text'), tj = jetzt(); c.clearRect(0, 0, W, H);
      // Stoppuhr
      const anz = zustand === 'bereit' ? 0 : zustand === 'laeuft' ? tj - tStart : tStopp - tStart;
      { const PG = L.pg; c.fillStyle = 'rgba(0,0,0,.2)'; L.rr(c, 25, 26, 330, 120, 18); c.fill(); c.fillStyle = PG.verlauf(c, 0, 20, 0, 140, ['#3b4758', '#1e293b', '#131b27']); L.rr(c, 20, 20, 330, 120, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1.5; L.rr(c, 21, 21, 328, 118, 17); c.stroke();
        c.fillStyle = '#0b1019'; L.rr(c, 33, 33, 304, 76, 12); c.fill(); c.fillStyle = PG.verlauf(c, 0, 36, 0, 106, zustand === 'laeuft' ? ['#fff3c4', '#fde68a', '#f5d36a'] : ['#d3fbe6', '#a7f3d0', '#86e3b9']); L.rr(c, 36, 36, 298, 70, 10); c.fill();
        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(40, 36, 290, 4); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(40, 36); c.lineTo(180, 36); c.lineTo(120, 106); c.lineTo(40, 106); c.closePath(); c.fill(); } /* Gehäuse und Anzeige mit Glasspiegelung */
      c.fillStyle = '#064e3b'; c.font = '700 44px Consolas, monospace'; c.textAlign = 'center'; c.fillText(z(anz, 3) + ' s', 185, 86);
      c.fillStyle = '#e2e8f0'; c.font = '600 14px Segoe UI'; c.fillText(zustand === 'bereit' ? 'bereit – wartet auf 1. Geräusch' : zustand === 'laeuft' ? 'läuft – wartet auf 2. Geräusch' : 'gestoppt ✔', 185, 128);
      // Szene (Ersatzdaten)
      const sx = 370, sw = W - sx - 16, sh = H * .5 - 20;
      kasten(c, sx, 20, sw, sh);
      if (modus === 'fall') { const PG = L.pg, bodenY = 20 + sh - 30, obenY = 62, mx = sx + sw * .45, rK = 12;
        /* Fußboden aus Holz, Stativ mit Lineal: die Kugel liegt auf dem Lineal; wird es weggezogen, fällt sie (Klacken = Start, Aufprall = Stopp) */
        M_holz(c, sx + 12, bodenY, sw - 24, 12); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(sx + 12, bodenY + 12, sw - 24, 2);
        const stx = mx - 120; PG.stativ(c, stx, bodenY, bodenY - obenY + 34, { s: .8, arm: { y: obenY + 9, bis: mx - 46 } });
        let yK = obenY - rK, weg = 0; if (kugel && !Q.echt) { const k = zeit - kugel.los; if (k > 0) { yK = obenY - rK + Math.min(1, (k * k * g0 / 2) / hoehe) * (bodenY - obenY); weg = Math.min(1, (k + .05) * 9); } else weg = 0; }
        const lx0 = mx - 86 - weg * 120; c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(lx0 + 3, obenY + 4, 130, 3); c.fillStyle = PG.verlauf(c, 0, obenY, 0, obenY + 5, ['#fbeec0', '#e8c66a', '#b8913a']); c.fillRect(lx0, obenY, 130, 5); c.fillStyle = '#4a3a12'; for (let i = 0; i <= 26; i++) c.fillRect(lx0 + 2 + i * 4.9, obenY, .8, i % 5 ? 2 : 3.5); /* Lineal */
        L.mal.schatten(c, mx, bodenY + 1, 40 * (.5 + .5 * (yK - obenY) / (bodenY - obenY)), 4, .3 * (.4 + .6 * (yK - obenY) / (bodenY - obenY))); PG.kugel(c, mx, yK, rK, '#f1f5f9', '#1f2937'); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(mx - 4, yK - 4.5, 2.6, 0, 7); c.fill(); /* Stahlkugel */
        c.strokeStyle = ink; c.lineWidth = 1.5; L.pfeil(c, mx + 60, obenY, mx + 60, bodenY - 2, ink, 1.5, 8); L.pfeil(c, mx + 60, bodenY - 2, mx + 60, obenY, ink, 1.5, 8); c.setLineDash([3, 4]); c.beginPath(); c.moveTo(mx + 14, obenY); c.lineTo(mx + 66, obenY); c.stroke(); c.setLineDash([]);
        c.fillStyle = ink; c.font = '600 15px Segoe UI'; c.textAlign = 'left'; c.fillText('h = ' + zk(hoehe, 2) + ' m', mx + 70, (obenY + bodenY) / 2);
        handySeite(c, sx + sw - 90, bodenY - 4, 74, 8); c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'center'; c.fillText('Handy', sx + sw - 90, bodenY - 16); c.textAlign = 'left';
        c.fillText(Q.echt ? 'Start: Klick beim Loslassen · Stopp: Aufprall' : '👆 Bild antippen = Kugel fallen lassen', sx + 14, 40); }
      else if (modus === 'schall') { const y0 = 20 + sh / 2 + 20, xa = sx + 70, xb = sx + sw - 70, PG = L.pg, gs = Math.min(8, (y0 + 30 - 60) / 17);
        c.save(); L.rr(c, sx + 1, 21, sw - 2, sh - 2, 11); c.clip(); c.fillStyle = PG.verlauf(c, 0, y0 + 30, 0, 20 + sh, L.dunkel() ? ['#2f4a24', '#1d3016'] : ['#86b35a', '#5d8f3c']); c.fillRect(sx, y0 + 30, sw, sh); /* Wiese */
        c.strokeStyle = 'rgba(30,70,15,.25)'; c.lineWidth = 1; for (let i = 0; i < 70; i++) { const gx = sx + 8 + (i * 53.7) % (sw - 16), gy = y0 + 34 + (i * 29.3) % Math.max(4, sh - (y0 + 30 - 20) - 6); c.beginPath(); c.moveTo(gx, gy + 4); c.lineTo(gx + (i % 3 - 1), gy); c.stroke(); } c.restore();
        [[xa, 'A', zweiGer ? zweiGer.tA : null], [xb, 'B', zweiGer ? zweiGer.tB : null]].forEach(([x, n, t]) => { const blick = n === 'A' ? 1 : -1, fy = y0 + 32, hx = x + blick * 2.6 * gs, hy = fy - 11.6 * gs;
          L.mal.figur(c, x, fy, gs, { blick, armV: [hx, hy], armH: [hx - blick * .3 * gs, hy + .2 * gs], handV: 'offen', handH: 'offen', farbe: n === 'A' ? '#2563eb' : '#dc2626', hose: '#334155', haut: n === 'A' ? 'hell' : 'braun', haare: n === 'A' ? 'kurz' : 'zopf', haarFarbe: n === 'A' ? 'hellbraun' : 'schwarz', kleidung: n === 'A' ? 'tshirt' : 'hoodie', licht: L.dunkel() ? .85 : 1 }); /* klatscht in die Hände */
          handySeite(c, x + blick * 34, fy + 2, 34, 5); c.fillStyle = ink; c.font = '700 16px Segoe UI'; c.textAlign = 'center'; c.fillText('Person ' + n, x, fy - 17.5 * gs - 6);
          let anzT = '–'; if (zweiGer && !Q.echt) { const k = zeit - zweiGer.T0, st = n === 'A' ? 0 : zweiGer.tLauf, sp = n === 'A' ? zweiGer.tA : zweiGer.tLauf + zweiGer.tB; anzT = k < st ? '0,000' : z(Math.min(k, sp) - st, 3); }
          c.font = '700 15px Consolas, monospace'; c.fillText('Handy ' + n + ': ' + anzT + ' s', x, y0 + 82); });
        c.strokeStyle = ink; L.pfeil(c, xa + 60, y0 + 54, xb - 60, y0 + 54, ink, 1.5, 8); L.pfeil(c, xb - 60, y0 + 54, xa + 60, y0 + 54, ink, 1.5, 8); c.font = '600 14px Segoe UI'; c.fillStyle = ink; c.fillText('d = ' + abst + ' m', (xa + xb) / 2, y0 + 48);
        if (zweiGer && !Q.echt) { const k = zeit - zweiGer.T0; c.lineWidth = 3;
          if (k > 0 && k < zweiGer.tLauf) { c.strokeStyle = 'rgba(37,99,235,.7)'; c.beginPath(); c.arc(xa + 3 * gs, y0 + 32 - 11.6 * gs, (xb - xa) * k / zweiGer.tLauf, -0.6, 0.6); c.stroke(); }
          const k2 = k - zweiGer.tLauf - zweiGer.reak; if (k2 > 0 && k2 < zweiGer.tLauf) { c.strokeStyle = 'rgba(220,38,38,.7)'; c.beginPath(); c.arc(xb - 3 * gs, y0 + 32 - 11.6 * gs, (xb - xa) * k2 / zweiGer.tLauf, Math.PI - .6, Math.PI + .6); c.stroke(); } }
        c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.textAlign = 'left'; c.fillText(Q.echt ? 'A klatscht, B klatscht zurück, sobald B es hört. Beide Handys messen.' : '👆 Bild antippen = A klatscht, B klatscht zurück', sx + 14, 40); }
      else { c.fillStyle = ink; c.font = '600 16px Segoe UI'; c.textAlign = 'left'; c.fillText(Q.echt ? 'Zweimal klatschen: Die Zeit dazwischen wird gemessen.' : '👆 Bild antippen = zweimal klatschen', sx + 16, 50); }
      // Lautstärke-Verlauf
      const ky = 20 + sh + 14; kurve(c, 20, ky, W - 36, H - ky - 16, { reihen: [{ daten: pegel, farbe: '#2563eb', dicke: 1.5 }], t1: tj, fenster: 3, ymin: 0, ymax: 1, yLabel: 'Ausschlag am Mikrofon (0 bis 1)',
        linien: [{ y: schwelle, farbe: '#dc2626', text: 'Schwelle' }], marken: zustand !== 'bereit' ? [{ t: tStart, farbe: '#16a34a' }].concat(zustand === 'fertig' ? [{ t: tStopp }] : []) : [] });
    });
    const form = h('div', { class: 'reihe' });
    const feld = (k, ph, label) => { const i = h('input', { type: 'number', step: 'any', placeholder: ph, value: eintrag[k], style: { width: '6.5em', fontSize: '17px', padding: '6px' } });
      i.addEventListener('input', () => { eintrag[k] = i.value; v.aktualisiere(); }); return h('label', {}, label + ' ', i); };
    form.append(feld('d', 'm', 'd ='), feld('tA', 's', 'tA ='), feld('tB', 's', 'tB ='));
    v.regler.append(Q.el, v.titel('Versuch'),
      v.wahl([['fall', '⚫ Fallzeit → g'], ['schall', '👏👏 Schall mit 2 Geräten'], ['frei', '⏱ freie Messung']], modus, w => { modus = w; zuruecksetzen(); kugel = zweiGer = null; }),
      v.slider({ label: 'Fallhöhe h', min: 0.2, max: 2, step: 0.05, wert: hoehe, einheit: 'm', onInput: x => { hoehe = x; } }),
      v.slider({ label: 'Abstand d (2 Geräte)', min: 5, max: 100, step: 5, wert: abst, einheit: 'm', onInput: x => { abst = x; } }),
      h('div', { class: 'reihe' }, v.knopf('↺ Stoppuhr bereit', zuruecksetzen, 'prim'), v.knopf('🗑 Messungen löschen', () => { messungen = []; })),
      v.slider({ label: 'Schwelle (wie laut zum Auslösen)', min: 0.02, max: 0.8, step: 0.02, wert: schwelle, format: x => zk(x * 100, 0) + ' %', onInput: x => { schwelle = x; } }),
      v.slider({ label: 'Sperrzeit nach dem Start', min: 0.02, max: 0.5, step: 0.01, wert: sperr, einheit: 's', onInput: x => { sperr = x; } }),
      v.titel('Echte Werte (2 Geräte) eintragen'), form,
      v.text('Tipp Fallzeit: Kugel auf ein Lineal legen, Lineal ruckartig wegziehen – das Klacken startet, der Aufprall stoppt.'), hinweisPhyphox());
    v.schritte([
      { text: '<b>Fallzeit:</b> Lass die Kugel aus <b>1 m</b> fallen (am PC: Bild antippen). Lies die Fallzeit ab.', pruef: () => messungen.some(m => m.modus === 'fall') },
      { text: 'Berechne die Fallbeschleunigung: <b>g = 2 · h : t²</b>. Miss auch bei anderen Höhen.', tipp: 'Der Sollwert ist g ≈ 9,81 m/s².', pruef: () => new Set(messungen.filter(m => m.modus === 'fall').map(m => m.h)).size >= 3 },
      { text: '<b>Schallgeschwindigkeit:</b> Zwei Personen mit je einem Gerät stehen d Meter auseinander. A klatscht, B klatscht zurück, sobald B es hört.', pruef: () => messungen.some(m => m.modus === 'schall') },
      { text: 'Beide Geräte messen verschieden lange. Berechne <b>c = 2 · d : (tA − tB)</b>. Warum fällt die Reaktionszeit von B dabei heraus?', tipp: 'Die Reaktionszeit steckt in tA und in tB – beim Abziehen fällt sie weg. Übrig bleibt der Weg 2 · d des Schalls.' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => { const out = [], fall = messungen.filter(m => m.modus === 'fall'), sch = messungen.filter(m => m.modus === 'schall');
      if (fall.length) { out.push(v.titel('Fallzeit'), v.tabelle(['h', 't', 'g = 2h : t²'], fall.map(m => [zk(m.h, 2) + ' m', z(m.t, 3) + ' s', z(m.g, 2) + ' m/s²'])));
        const mw = fall.reduce((s, m) => s + m.g, 0) / fall.length; out.push(v.text(`Mittelwert: g ≈ ${z(mw, 2)} m/s² (Sollwert 9,81 m/s²).`, '')); }
      if (sch.length) out.push(v.titel('Schall mit zwei Geräten (Ersatzdaten)'), v.tabelle(['d', 'tA', 'tB', 'c = 2d : (tA − tB)'], sch.map(m => [m.d + ' m', z(m.tA, 3) + ' s', z(m.tB, 3) + ' s', zk(m.c, 0) + ' m/s'])));
      const d = parseFloat(String(eintrag.d).replace(',', '.')), tA = parseFloat(String(eintrag.tA).replace(',', '.')), tB = parseFloat(String(eintrag.tB).replace(',', '.'));
      if (d > 0 && tA > tB) out.push(v.merke('Deine echten Werte:', `c = 2 · ${zk(d, 2)} m : (${zk(tA, 3)} s − ${zk(tB, 3)} s) ≈ ${zk(2 * d / (tA - tB), 0)} m/s`));
      const frei = messungen.filter(m => m.modus === 'frei'); if (frei.length) out.push(v.tabelle(['Nr.', 'Zeit'], frei.map((m, i) => [i + 1, z(m.t, 3) + ' s'])));
      if (!out.length) out.push(v.text('Noch keine Messung.'));
      out.push(v.merke('Freier Fall:', 'h = ½ · g · t², also g = 2h : t². Ohne Luftwiderstand fallen alle Körper gleich schnell; g ≈ 9,81 m/s².'),
        v.merke('Schallgeschwindigkeit:', 'In Luft bei 20 °C etwa 343 m/s.'));
      return out; });
    v.intern = { g: (hh, t) => 2 * hh / (t * t), messungen: () => messungen, fallen: () => fallen() };
  }
});

// =====================================================================
// 4) Beschleunigung: Bewegungssensor (mit oder ohne Erdanziehung). Aufzug: Gefühl schwerer, wenn a nach oben zeigt.
// =====================================================================
const FAHRTEN = {
  hoch: ['🛗 Aufzug nach oben', t => [0, 0, 0.9 * (glatt(1, 1.4, t) - glatt(2.4, 2.8, t)) - 0.9 * (glatt(8, 8.4, t) - glatt(9.4, 9.8, t))], 12],
  runter: ['🛗 Aufzug nach unten', t => [0, 0, -0.9 * (glatt(1, 1.4, t) - glatt(2.4, 2.8, t)) + 0.9 * (glatt(8, 8.4, t) - glatt(9.4, 9.8, t))], 12],
  rad: ['🚲 Fahrrad: anfahren und bremsen', t => [0, 1.2 * (glatt(1, 1.3, t) - glatt(4.7, 5, t)) - 2.4 * (glatt(10, 10.2, t) - glatt(11.8, 12, t)), 0], 14],
  schuetteln: ['👋 Handy schütteln', t => [t > 1 && t < 5 ? 12 * Math.sin(2 * Math.PI * 3 * t) : 0, 0, 0], 6] };
L.versuch({ id: 'hs-beschleunigung', fach: 'physik', bereich: BER, icon: '📈', titel: 'Beschleunigung messen (Aufzug, Fahrrad)', jg: '8–10',
  kurz: 'Der Bewegungssensor misst die Beschleunigung in drei Richtungen: Aufzug fahren, Fahrrad anfahren und bremsen. Warum fühlt man sich im Aufzug schwerer?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let zeit = 0, t00 = performance.now(), mitG = false, fahrt = 'hoch', fStart = -99, achse = 'z', weg = null, grav = [0, 0, g0], akt = [0, 0, 0];
    const R = { x: reihe(), y: reihe(), z: reihe(), b: reihe() };
    const S = { pause: false, neu: () => { for (const k in R) R[k].length = 0; zeit = 0; t00 = performance.now(); fStart = -99; } };
    const speichere = (t, a) => { akt = a; if (S.pause) return; R.x.add(t, a[0]); R.y.add(t, a[1]); R.z.add(t, a[2]); R.b.add(t, Math.hypot(a[0], a[1], a[2])); };
    const Q = quelle(v, 'Bewegungssensor', async () => { weg = await bewegung(e => { const ig = e.accelerationIncludingGravity, s = IOS_VZ, gi = [ig.x * s, ig.y * s, ig.z * s];
        for (let i = 0; i < 3; i++) grav[i] += (gi[i] - grav[i]) * 0.02;
        const la = e.acceleration && e.acceleration.x != null ? [e.acceleration.x * s, e.acceleration.y * s, e.acceleration.z * s] : gi.map((q, i) => q - grav[i]);
        speichere((performance.now() - t00) / 1000, mitG ? gi : la); }); S.neu(); },
      () => { weg && weg(); weg = null; }, () => S.neu());
    v.ende.push(() => weg && weg());
    v.loop(dt => {
      if (Q.echt) zeit = (performance.now() - t00) / 1000;
      else if (!S.pause) { zeit += dt; const F = FAHRTEN[fahrt], k = zeit - fStart, a = k >= 0 && k <= F[2] ? F[1](k) : [0, 0, 0];
        const r = a.map(q => q + rausch() * 0.05); if (mitG) r[2] += g0; speichere(zeit, r); }
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      kasten(c, 16, 16, 230, H - 32); handyAchsen(c, 120, 140, 1.1);
      const zeile = (n, w, f, y) => { c.fillStyle = f; c.font = '700 22px Segoe UI'; c.textAlign = 'left'; c.fillText(n, 32, y); c.fillStyle = ink; c.textAlign = 'right'; c.fillText(z(w, 2), 200, y); c.font = '13px Segoe UI'; c.fillText('m/s²', 236, y); };
      zeile('a x', akt[0], '#dc2626', 270); zeile('a y', akt[1], '#16a34a', 304); zeile('a z', akt[2], '#2563eb', 338); zeile('|a|', Math.hypot(...akt), ink, 372);
      c.font = '13px Segoe UI'; c.fillStyle = L.farbe('muted'); c.textAlign = 'left'; c.fillText(mitG ? 'mit Erdanziehung' : 'ohne Erdanziehung', 32, 400); c.fillText(Q.echt ? '📱 Sensor' : '💻 Ersatzdaten', 32, 420);
      if (mitG && Math.abs(akt[2]) > 3) { const p = (akt[2] / g0 - 1) * 100; c.fillStyle = ink; c.font = '600 15px Segoe UI'; c.fillText(Math.abs(p) < 2 ? 'Du fühlst dich normal schwer.' : `Du fühlst dich ${zk(Math.abs(p), 0)} % ${p > 0 ? 'schwerer' : 'leichter'}.`, 32, 450); }
      kurve(c, 262, 16, W - 278, H - 32, { reihen: [{ daten: R.x, farbe: '#dc2626', name: 'a x' }, { daten: R.y, farbe: '#16a34a', name: 'a y' }, { daten: R.z, farbe: '#2563eb', name: 'a z' }], t1: zeit, fenster: 15, minSpanne: 2, yLabel: 'Beschleunigung a in m/s²' });
    });
    v.regler.append(Q.el, v.wahl([[false, 'ohne Erdanziehung'], [true, 'mit Erdanziehung']], mitG, w => { mitG = w; S.neu(); }),
      v.titel('Ersatzdaten'), v.wahl(Object.entries(FAHRTEN).map(([k, f]) => [k, f[0]]), fahrt, w => { fahrt = w; achse = w === 'rad' ? 'y' : w === 'schuetteln' ? 'x' : 'z'; achsWahl.setze(achse); }),
      v.knopf('▶ Fahrt starten', () => { fStart = zeit; }, 'prim'), v.text('Das Handy liegt flach (Bildschirm nach oben), beim Fahrrad zeigt die Oberkante nach vorn.'),
      v.titel('Messen'), steuerung(v, S, () => [['t in s', 'ax', 'ay', 'az', '|a|'], R.x.map((p, i) => [p[0], p[1], R.y[i] ? R.y[i][1] : '', R.z[i] ? R.z[i][1] : '', R.b[i] ? R.b[i][1] : ''])], 'beschleunigung'),
      v.titel('Auswertung: Achse'), achsWahl = v.wahl([['x', 'x'], ['y', 'y'], ['z', 'z']], achse, w => { achse = w; }), hinweisPhyphox());
    var achsWahl;
    v.schritte([
      { text: 'Lege das Handy flach hin, Bildschirm nach oben. Schalte <b>mit Erdanziehung</b> ein: Welcher Wert steht bei a z?', tipp: 'Etwa 9,81 m/s² – der Sensor „spürt“ die Erdanziehung.', pruef: () => mitG },
      { text: 'Schalte auf <b>ohne Erdanziehung</b>. Fahre (am PC: „Aufzug nach oben“) und beobachte a z.', pruef: () => !mitG && fStart > 0 },
      { text: 'Wann zeigt die Beschleunigung nach oben, wann nach unten? Was spürst du dabei im Aufzug?' },
      { text: 'Fahrrad: Vergleiche Anfahren und Bremsen. Was bedeutet ein negativer Wert?' },
      { text: 'Öffne die <b>📊 Auswertung</b>: Aus a(t) wird die Geschwindigkeit v(t) berechnet.' }]);
    v.live = true;
    v.auswertung(() => { const d = R[achse]; if (d.length < 10) return [v.text('Noch zu wenige Messwerte.')];
      const sch = Math.max(1, Math.floor(d.length / 400)), aP = [], vP = []; let vv = 0;
      for (let i = 1; i < d.length; i++) { vv += (d[i][1] + d[i - 1][1]) / 2 * (d[i][0] - d[i - 1][0]); if (i % sch === 0) { aP.push([d[i][0], d[i][1]]); vP.push([d[i][0], vv]); } }
      return [v.diagramm({ breite: 520, hoehe: 220, xLabel: 't in s', yLabel: 'a in m/s²', reihen: [{ name: 'a ' + achse, farbe: '#2563eb', punkte: aP }] }),
        mitG ? v.text('Für v(t) „ohne Erdanziehung“ messen.') : v.diagramm({ breite: 520, hoehe: 220, xLabel: 't in s', yLabel: 'v in m/s', reihen: [{ name: 'v ' + achse + ' (berechnet)', farbe: '#dc2626', punkte: vP }] }),
        v.merke('Beschleunigung:', 'a gibt an, wie schnell sich die Geschwindigkeit ändert: a = Δv : Δt, Einheit m/s². Fläche unter a(t) = Änderung der Geschwindigkeit.'),
        v.merke('Im Aufzug:', 'Beschleunigt der Aufzug nach oben, drückt der Boden stärker: Man fühlt sich schwerer. Beim Abbremsen nach oben fühlt man sich leichter.'),
        v.text('Hinweis: Kleine Messfehler addieren sich beim Berechnen von v – nach längerer Zeit „driftet“ v weg.')]; });
    v.intern = { R, starte: () => { fStart = zeit; } };
  }
});

// =====================================================================
// 5) Handy-Pendel: Kreiselsensor (Drehrate in °/s) → Schwingungsdauer T;  g = 4π² · l / T²
// =====================================================================
L.versuch({ id: 'hs-pendel', fach: 'physik', bereich: BER, icon: '🕰', titel: 'Pendel mit dem Handy (Schwingungsdauer, g)', jg: '8–10',
  kurz: 'Das Handy schwingt an einer Schnur. Der Kreiselsensor misst die Drehung, daraus folgt die Schwingungsdauer T – und die Fallbeschleunigung g.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let zeit = 0, t00 = performance.now(), l = 0.8, th = 15 * Math.PI / 180, om = 0, weg = null, achse = 'gamma', winkel = 0, notiz = [];
    let wAlt = null, scharf = false, durchg = [], perioden = [];
    const R = reihe(), roh = { alpha: reihe(), beta: reihe(), gamma: reihe() };
    const S = { pause: false, neu: () => { R.length = 0; for (const k in roh) roh[k].length = 0; durchg = []; perioden = []; wAlt = null; zeit = 0; t00 = performance.now(); } };
    // Steigender Nulldurchgang (mit Hysterese) → eine volle Schwingung zwischen zwei Durchgängen
    const neuerWert = (t, w) => { if (S.pause) return; R.add(t, w);
      if (w < -8) scharf = true;
      if (wAlt && scharf && wAlt[1] < 0 && w >= 0) { const tn = wAlt[0] + (t - wAlt[0]) * (-wAlt[1]) / (w - wAlt[1]); if (durchg.length && tn - durchg[durchg.length - 1] > .6 * 2 * Math.PI * Math.sqrt(l / g0)) perioden.push(tn - durchg[durchg.length - 1]); /* nur volle Perioden: zu kurze (Störung, halbe Periode) verwerfen */ durchg.push(tn); scharf = false; if (perioden.length > 20) perioden.shift(); }
      wAlt = [t, w]; };
    const waehleAchse = () => { let best = 'gamma', bv = -1; for (const k in roh) { const d = roh[k], n = Math.min(d.length, 200); if (n < 20) continue; let s = 0, q = 0; for (let i = d.length - n; i < d.length; i++) { s += d[i][1]; q += d[i][1] ** 2; } const va = q / n - (s / n) ** 2; if (va > bv) { bv = va; best = k; } }
      if (best !== achse) { achse = best; R.length = 0; durchg = []; perioden = []; wAlt = null; } };
    const Q = quelle(v, 'Kreiselsensor', async () => { weg = await bewegung(e => { const r = e.rotationRate; if (!r || r.alpha == null) return; const t = (performance.now() - t00) / 1000;
        roh.alpha.add(t, r.alpha); roh.beta.add(t, r.beta); roh.gamma.add(t, r.gamma); neuerWert(t, r[achse]); }); S.neu(); },
      () => { weg && weg(); weg = null; }, () => S.neu());
    v.ende.push(() => weg && weg());
    const Tmittel = () => { const p = perioden.slice(-6); return p.length ? p.reduce((a, b) => a + b) / p.length : 0; };
    v.loop(dt => {
      if (Q.echt) { zeit = (performance.now() - t00) / 1000; if (Math.floor(zeit * 2) !== Math.floor((zeit - dt) * 2)) waehleAchse(); const w = R.length ? R[R.length - 1][1] : 0; winkel = (winkel + w * dt) * (1 - 0.6 * dt); }
      else if (!S.pause) { const n = 20, hdt = dt / n; for (let i = 0; i < n; i++) { const a = -(g0 / l) * Math.sin(th) - 0.03 * om; om += a * hdt; th += om * hdt; } zeit += dt;
        neuerWert(zeit, om * 180 / Math.PI + rausch() * 1.5); winkel = th * 180 / Math.PI; }
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Pendel
      const px = 160, py = 30, len = Math.min(H * .38, 260), wr = winkel * Math.PI / 180, bx = px + Math.sin(wr) * len, by = py + Math.cos(wr) * len;
      kasten(c, 16, 16, 288, H - 32);
      c.setLineDash([4, 4]); c.strokeStyle = L.farbe('muted'); c.lineWidth = 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + len + 66); c.stroke(); c.setLineDash([]);
      { const PG = L.pg; PG.stab(c, px - 90, py - 12, 180, 9, PG.STAHL, true); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(px - 90, py - 3, 180, 2); /* Stativstange */
        c.strokeStyle = '#59636f'; c.lineWidth = 2.4; c.beginPath(); c.arc(px, py - 1, 4, Math.PI * 1.15, Math.PI * 2.85); c.stroke(); /* Haken */
        const ex = bx - Math.sin(wr) * 2, ey = by - Math.cos(wr) * 2; c.strokeStyle = '#8a6a3b'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py + 2); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = 'rgba(255,240,200,.5)'; c.lineWidth = .7; c.stroke(); /* Schnur */
        c.save(); c.translate(bx, by); c.rotate(-wr); handy(c, 0, 34, 34, 62); [[8, 10], [48, 10]].forEach(([yy, hb]) => { c.fillStyle = PG.verlauf(c, -19, 0, 19, 0, ['#2b313a', '#59636f', '#1f242b']); L.rr(c, -19, yy, 38, hb, 3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = .8; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(-17, yy + 2); c.lineTo(17, yy + 2); c.moveTo(-17, yy + hb - 2); c.lineTo(17, yy + hb - 2); c.stroke(); c.setLineDash([]); }); /* Klettbänder halten das Handy */
        c.strokeStyle = '#8a6a3b'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -2); c.lineTo(-10, 8); c.moveTo(0, -2); c.lineTo(10, 8); c.stroke(); c.fillStyle = '#8a6a3b'; c.beginPath(); c.arc(0, -2, 3.2, 0, 7); c.fill(); c.restore(); } /* Schnur mit Knoten, an den Bändern befestigt */
      c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'left'; c.fillText('l = ' + zk(l, 2) + ' m (bis Handymitte)', 30, py + len + 90);
      const T = Tmittel(); grossZahl(c, 30, py + len + 120, T ? z(T, 3) : '–', 's', 'Schwingungsdauer T'); grossZahl(c, 30, py + len + 200, T ? z(4 * Math.PI ** 2 * l / (T * T), 2) : '–', 'm/s²', 'g = 4π² · l : T²', '#2563eb');
      kurve(c, 320, 16, W - 336, H - 32, { reihen: [{ daten: R, farbe: '#7c3aed' }], t1: zeit, fenster: 12, minSpanne: 20, yLabel: 'Drehrate ω in °/s' + (Q.echt ? ' (Achse ' + achse + ')' : ' · 💻 Ersatzdaten'), marken: durchg.map(t => ({ t, farbe: '#16a34a' })) });
    });
    v.regler.append(Q.el, v.slider({ label: 'Pendellänge l (Aufhängung bis Handymitte)', min: 0.2, max: 2, step: 0.05, wert: l, einheit: 'm', onInput: x => { l = x; if (!Q.echt) { S.neu(); th = 15 * Math.PI / 180; om = 0; } } }),
      h('div', { class: 'reihe' }, v.knopf('↗ Anstoßen (15°)', () => { th = 15 * Math.PI / 180; om = 0; durchg = []; perioden = []; wAlt = null; }, 'prim'),
        v.knopf('📌 T notieren', () => { const T = Tmittel(); if (!T) { L.toast('Noch keine volle Schwingung gemessen.'); return; } notiz.push({ l, T }); L.toast('Notiert: T = ' + z(T, 3) + ' s'); })),
      steuerung(v, S, () => [['t in s', 'Drehrate in °/s'], R.map(p => [p[0], p[1]])], 'pendel'),
      v.text('⚠ Handy fest in eine Socke oder einen Beutel binden, Schnur gut verknoten, nur wenig auslenken (unter 20°). Über einem weichen Untergrund schwingen lassen.'), hinweisPhyphox());
    v.schritte([
      { text: 'Hänge das Handy an eine Schnur, miss die Länge <b>l</b> bis zur Handymitte und stelle sie ein. Lenke wenig aus und lass los (am PC: „Anstoßen“).', pruef: () => perioden.length >= 2 },
      { text: 'Lies die Schwingungsdauer <b>T</b> ab und notiere sie (📌).', pruef: () => notiz.length >= 1 },
      { text: 'Miss bei <b>mindestens drei Längen</b>. Wie hängt T von l ab?', pruef: () => new Set(notiz.map(n => n.l)).size >= 3 },
      { text: 'Berechne g. Öffne die <b>📊 Auswertung</b>: Liegen die Punkte im T²-l-Diagramm auf einer Geraden?' }]);
    v.auswertung(() => { const out = [];
      if (notiz.length) { out.push(v.tabelle(['l', 'T', 'T²', 'g = 4π²l : T²'], notiz.map(n => [zk(n.l, 2) + ' m', z(n.T, 3) + ' s', z(n.T * n.T, 3) + ' s²', z(4 * Math.PI ** 2 * n.l / (n.T * n.T), 2) + ' m/s²'])),
        v.diagramm({ breite: 520, hoehe: 260, xLabel: 'l in m', yLabel: 'T² in s²', reihen: [{ name: 'Messung', farbe: '#7c3aed', linie: false, punkte: notiz.map(n => [n.l, n.T * n.T]) }], xmin: 0, ymin: 0,
          linien: [{ x1: 0, y1: 0, x2: 2, y2: 8 * Math.PI ** 2 / g0, farbe: '#16a34a', strich: true }] })); }
      else out.push(v.text('Noch nichts notiert.'));
      out.push(v.merke('Fadenpendel:', 'T = 2π · √(l : g). Die Schwingungsdauer hängt nur von der Länge ab, nicht von der Masse (bei kleinen Ausschlägen).'),
        v.merke('Gerade:', 'T² ist proportional zu l (grüne Linie: g = 9,81 m/s²). Das Handy ist kein Massepunkt – darum weicht g etwas ab.'));
      return out; });
    v.intern = { T: ll => 2 * Math.PI * Math.sqrt(ll / g0), Tmittel, perioden: () => perioden, setzeL: x => { l = x; S.neu(); th = 15 * Math.PI / 180; om = 0; } };
  }
});

// =====================================================================
// 6) Neigung und Wasserwaage: Erdanziehung im Gerät → Neigungswinkel α = arctan(√(gx² + gy²) : |gz|), Steigung = tan α · 100 %
// =====================================================================
L.versuch({ id: 'hs-neigung', fach: 'physik', bereich: BER, icon: '📐', titel: 'Neigung messen (Wasserwaage, Rampe)', jg: '5–8',
  kurz: 'Das Tablet als Wasserwaage: Ist der Tisch gerade? Wie steil ist eine Rampe? Neigungswinkel und Steigung in Prozent.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let gv = [0, 0, g0], weg = null, demoW = 0, demoRicht = 0, notiz = [];
    const Q = quelle(v, 'Bewegungssensor', async () => { weg = await bewegung(e => { const ig = e.accelerationIncludingGravity, s = IOS_VZ; const n = [ig.x * s, ig.y * s, ig.z * s]; for (let i = 0; i < 3; i++) gv[i] += (n[i] - gv[i]) * 0.15; }); },
      () => { weg && weg(); weg = null; }, () => {});
    v.ende.push(() => weg && weg());
    const winkel = g => Math.atan2(Math.hypot(g[0], g[1]), Math.abs(g[2])) * 180 / Math.PI;
    v.loop(() => {
      if (!Q.echt) { const a = demoW * Math.PI / 180, r = demoRicht * Math.PI / 180; gv = [g0 * Math.sin(a) * Math.cos(r) + rausch() * .01, g0 * Math.sin(a) * Math.sin(r) + rausch() * .01, g0 * Math.cos(a)]; }
      const W = C.w, H = C.h, ink = L.farbe('text'), a = winkel(gv), st = Math.tan(a * Math.PI / 180) * 100; c.clearRect(0, 0, W, H);
      // Wasserwaage von oben (Libelle): die Blase wandert zur höheren Seite
      const cx = Math.min(W * .3, 260), cy = H / 2, R0 = Math.min(cx - 30, H / 2 - 40, 190);
      kasten(c, cx - R0 - 20, cy - R0 - 20, 2 * R0 + 40, 2 * R0 + 40);
      { const PG = L.pg; L.mal.schatten(c, cx + 8, cy + R0 + 10, R0 * 2.3, 14, .25);
        c.fillStyle = PG.verlauf(c, cx - R0 * 1.1, cy - R0 * 1.1, cx + R0 * 1.1, cy + R0 * 1.1, ['#f3f6f8', '#b3bcc6', '#7b8592', '#4b5563']); c.beginPath(); c.arc(cx, cy, R0 * 1.09, 0, 7); c.fill(); /* Metallfassung */
        c.fillStyle = PG.verlauf(c, cx - R0, cy - R0, cx + R0, cy + R0, ['#3f4650', '#9aa3ad', '#e5e9ee']); c.beginPath(); c.arc(cx, cy, R0 * 1.02, 0, 7); c.fill(); }
      const gr = c.createRadialGradient(cx - R0 * .2, cy - R0 * .25, R0 * .05, cx, cy, R0); gr.addColorStop(0, '#effcc5'); gr.addColorStop(.55, '#bde65a'); gr.addColorStop(.9, '#7fb31a'); gr.addColorStop(1, '#4d7a0c'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R0, 0, 7); c.fill(); /* grüne Flüssigkeit unter dem Glas */
      c.strokeStyle = '#2f4a0a'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R0 * .12, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, R0 * .5, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(cx - R0, cy); c.lineTo(cx + R0, cy); c.moveTo(cx, cy - R0); c.lineTo(cx, cy + R0); c.globalAlpha = .4; c.stroke(); c.globalAlpha = 1;
      const k = R0 * .85 / g0 * 3, bxB = cx + L.clamp(gv[0] * k, -R0 * .85, R0 * .85), byB = cy - L.clamp(gv[1] * k, -R0 * .85, R0 * .85), rB = R0 * .1;
      { c.fillStyle = 'rgba(40,70,0,.25)'; c.beginPath(); c.arc(bxB + rB * .18, byB + rB * .22, rB * 1.04, 0, 7); c.fill(); const gb = c.createRadialGradient(bxB - rB * .35, byB - rB * .4, rB * .05, bxB, byB, rB); gb.addColorStop(0, '#ffffff'); gb.addColorStop(.6, 'rgba(250,255,235,.9)'); gb.addColorStop(1, 'rgba(200,230,140,.85)'); c.fillStyle = gb; c.beginPath(); c.arc(bxB, byB, rB, 0, 7); c.fill(); c.strokeStyle = 'rgba(54,83,20,.7)'; c.lineWidth = 1.2; c.stroke(); } /* Luftblase */
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(cx - R0 * .35, cy - R0 * .45, R0 * .45, R0 * .2, -.6, 0, 7); c.fill(); /* Glanz auf dem Glas */
      c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'center'; c.fillText('Blase in der Mitte = waagerecht', cx, cy + R0 + 40);
      // Werte
      const wx = cx + R0 + 40; kasten(c, wx, 20, W - wx - 16, 190);
      grossZahl(c, wx + 18, 46, z(a, 1), '°', 'Neigungswinkel α', a < 0.5 ? '#16a34a' : ink); grossZahl(c, wx + 18, 124, zk(st, 1), '%', 'Steigung', st > 6 ? '#dc2626' : ink);
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.textAlign = 'left'; c.fillText(Q.echt ? '📱 Sensor – Gerät flach auf die Fläche legen' : '💻 Ersatzdaten: Brett mit dem Regler neigen', wx + 18, 200);
      // Seitenansicht: Brett mit Gerät, Steigungsdreieck
      const sy = 230, sh = H - sy - 20; kasten(c, wx, sy, W - wx - 16, sh);
      const bx0 = wx + 40, by0 = sy + sh - 40, bl = Math.min(W - wx - 120, 420), ar = a * Math.PI / 180, bx1 = bx0 + bl * Math.cos(ar), by1 = by0 - bl * Math.sin(ar);
      { const PG = L.pg, tx0 = wx + 12, tx1 = W - 28; /* Tischplatte, Bücherstapel unter dem hohen Ende, Brett aus Holz, Tablet darauf */
        c.save(); L.rr(c, wx + 1, sy + 1, W - wx - 18, sh - 2, 11); c.clip(); M_holz(c, tx0, by0, tx1 - tx0, 12); c.fillStyle = PG.verlauf(c, 0, by0 + 12, 0, by0 + 30, ['rgba(0,0,0,.25)', 'rgba(0,0,0,0)']); c.fillRect(tx0, by0 + 12, tx1 - tx0, 18); c.restore();
        L.mal.schatten(c, (bx0 + bx1) / 2, by0 + 1, bl * 1.05, 5, .25);
        const xb = bx1 - 64 * Math.cos(ar), hb = (xb - bx0) * Math.tan(ar); if (hb > 3) { const n = Math.max(1, Math.round(hb / 22)), d = hb / n, FARBEN = ['#1e40af', '#b91c1c', '#047857', '#a16207', '#6d28d9'];
          for (let i = 0; i < n; i++) { const yy = by0 - (i + 1) * d, bw = 86 - (i % 3) * 8, x0 = xb + (i === n - 1 ? 0 : i % 2 ? 4 : -3), f = FARBEN[i % 5]; c.fillStyle = PG.verlauf(c, 0, yy, 0, yy + d, [PG.ton(f, .25), f, PG.ton(f, -.35)]); L.rr(c, x0, yy, bw, d, Math.min(3, d * .3)); c.fill();
            c.fillStyle = '#f5f0e1'; c.fillRect(x0 + bw - 3, yy + Math.min(2, d * .15), 3, d - Math.min(4, d * .3)); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x0 + 2, yy + .5, bw - 6, 1); } } /* Bücher (helle Seitenkanten) */
        c.save(); c.translate(bx0, by0); c.rotate(-ar); M_holz(c, 0, -10, bl, 10); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, -1.5, bl, 1.5); handySeite(c, bl * .45 + 40, -14, 82, 8, { schatten: false }); c.restore(); }
      c.strokeStyle = ink; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(bx0, by0); c.lineTo(bx1, by0); c.lineTo(bx1, by1); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(bx0, by0, 50, -ar, 0); c.stroke(); c.fillStyle = ink; c.font = '600 14px Segoe UI'; c.textAlign = 'left'; c.fillText('α', bx0 + 56, by0 - 6);
      c.textAlign = 'center'; c.fillText('waagerechte Länge', (bx0 + bx1) / 2, by0 + 22); c.textAlign = 'left'; c.fillText('Höhe', bx1 + (a > 1 ? 34 : 8), (by0 + by1) / 2);
      c.fillText('Steigung = Höhe : waagerechte Länge · 100 %', wx + 16, sy + 22);
    });
    v.regler.append(Q.el, v.titel('Ersatzdaten'),
      v.slider({ label: 'Brett neigen', min: 0, max: 45, step: 0.5, wert: demoW, einheit: '°', onInput: x => { demoW = x; } }),
      v.slider({ label: 'Richtung der Neigung', min: 0, max: 350, step: 10, wert: demoRicht, einheit: '°', onInput: x => { demoRicht = x; } }),
      v.knopf('📌 Wert notieren', () => { const a = winkel(gv); notiz.push({ a, st: Math.tan(a * Math.PI / 180) * 100 }); L.toast('Notiert: ' + z(a, 1) + '°'); }, 'prim'), hinweisPhyphox());
    v.schritte([
      { text: 'Lege das Tablet flach auf den <b>Tisch</b>. Ist er waagerecht? (Am PC: Regler auf 0°.)' },
      { text: 'Baue mit Büchern und einem Brett eine <b>Rampe</b>. Miss den Neigungswinkel und notiere ihn (📌).', pruef: () => notiz.length >= 1 },
      { text: 'Rollstuhl-Rampen dürfen höchstens <b>6 %</b> Steigung haben. Stelle die Rampe so ein. Wie groß ist der Winkel?', tipp: '6 % entsprechen etwa 3,4°.', pruef: () => notiz.some(n => Math.abs(n.st - 6) < 0.6) },
      { text: 'Kontrolle: Miss Höhe und waagerechte Länge mit dem Lineal. Stimmt <b>Höhe : Länge · 100 %</b>?' }]);
    v.auswertung(() => [notiz.length ? v.tabelle(['Nr.', 'Winkel α', 'Steigung'], notiz.map((n, i) => [i + 1, z(n.a, 1) + '°', zk(n.st, 1) + ' %'])) : v.text('Noch nichts notiert.'),
      v.merke('Steigung:', 'Steigung in % = Höhe : waagerechte Länge · 100. 100 % bedeutet 45° – nicht senkrecht!'),
      v.merke('Barrierefrei:', 'Rampen für Rollstühle: höchstens 6 % Steigung (etwa 3,4°), sonst wird es zu steil.'),
      v.merke('So misst das Tablet:', 'Der Bewegungssensor spürt die Erdanziehung. Liegt das Gerät schief, verteilt sie sich auf mehrere Richtungen – daraus wird der Winkel berechnet.')]);
    v.intern = { winkel, setze: x => { demoW = x; } };
  }
});

// =====================================================================
// 7) Licht und Farbe mit der Kamera: mittlere Farbe im Messfeld, relative Helligkeit Y = 0,2126 R + 0,7152 G + 0,0722 B (linear)
// =====================================================================
const linear = c8 => { const s = c8 / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const farbName = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
  if (mx < 40) return 'Schwarz'; if (sat < 0.18) return mx > 200 ? 'Weiß' : 'Grau';
  let hue = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; hue = (hue * 60 + 360) % 360;
  return hue < 15 ? 'Rot' : hue < 40 ? 'Orange' : hue < 70 ? 'Gelb' : hue < 160 ? 'Grün' : hue < 200 ? 'Türkis' : hue < 255 ? 'Blau' : hue < 290 ? 'Violett' : hue < 340 ? 'Pink' : 'Rot'; };
const FILTER = { weiss: ['ohne Filter', [255, 250, 235]], rot: ['rote Folie', [230, 30, 25]], gruen: ['grüne Folie', [30, 200, 60]], blau: ['blaue Folie', [35, 70, 235]], gelb: ['gelbe Folie', [245, 220, 30]] };
L.versuch({ id: 'hs-licht', fach: 'physik', bereich: BER, icon: '💡', titel: 'Licht und Farbe mit der Kamera messen', jg: '5–8',
  kurz: 'Die Kamera misst Helligkeit und Farbe im Messfeld: Farben bestimmen, Farbfilter untersuchen, Helligkeit im Abstand zur Lampe.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let strom = null, vid = null, fest = false, zeit = 0, rgb = [0, 0, 0], hell = 0, abst = 20, filter = 'weiss', notiz = [];
    const klein = document.createElement('canvas'); klein.width = klein.height = 32; const kc = klein.getContext('2d', { willReadFrequently: true });
    const R = reihe(); const S = { pause: false, neu: () => { R.length = 0; zeit = 0; } };
    const Q = quelle(v, 'Kamera', async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('kein Zugriff auf die Kamera (sichere Adresse nötig)');
        strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
        vid = h('video', { playsinline: true, muted: true }); vid.srcObject = strom; await vid.play();
        const tr = strom.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}; fest = false;
        try { const adv = {}; if ((cap.exposureMode || []).includes('manual')) adv.exposureMode = 'manual'; if ((cap.whiteBalanceMode || []).includes('manual')) adv.whiteBalanceMode = 'manual';
          if (adv.exposureMode) { await tr.applyConstraints({ advanced: [adv] }); fest = true; } } catch (e) { fest = false; }
        S.neu(); },
      () => { strom && strom.getTracks().forEach(t => t.stop()); strom = vid = null; }, () => S.neu());
    v.ende.push(() => strom && strom.getTracks().forEach(t => t.stop()));
    v.loop(dt => {
      zeit += S.pause ? 0 : dt;
      if (Q.echt && vid && vid.readyState >= 2) { const vw = vid.videoWidth, vh = vid.videoHeight, q = Math.min(vw, vh) * .15; kc.drawImage(vid, vw / 2 - q / 2, vh / 2 - q / 2, q, q, 0, 0, 32, 32);
        const d = kc.getImageData(0, 0, 32, 32).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; rgb = [r / n, g / n, b / n]; }
      else if (!Q.echt) { const f = FILTER[filter][1], e = Math.min(1, (20 / abst) ** 2), k = Math.pow(e, 1 / 2.2); rgb = f.map(x => L.clamp(x * k, 0, 255)); }
      hell = (0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2])) * 100;
      if (!Q.echt) { const f = FILTER[filter][1]; hell = (0.2126 * linear(f[0]) + 0.7152 * linear(f[1]) + 0.0722 * linear(f[2])) * 100 * Math.min(1, (20 / abst) ** 2) * (1 + rausch() * .005); }
      if (!S.pause) R.add(zeit, hell);
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      const bw = Math.min(W * .42, 420), bh = Math.min(H * .5, bw * .75); L.mal.bildfeld(c, 16, 16, bw + 20, bh + 20, () => { c.translate(16, 16); c.scale((bw + 20) / bw, (bh + 20) / bh); c.translate(-26, -26); /* Labor-Look: Kamerabild füllt das gemeinsame Bildfeld (Radius 12), bündig mit der Karte darunter */
      if (Q.echt && vid && vid.readyState >= 2) { c.drawImage(vid, 26, 26, bw, bh); const q = Math.min(bw, bh) * .15; c.strokeStyle = '#facc15'; c.lineWidth = 3; c.strokeRect(26 + bw / 2 - q / 2, 26 + bh / 2 - q / 2, q, q); }
      else { // Ersatzdaten: Lampe, Farbfolie und Handy auf einem Lineal
        const PG = L.pg, y = 26 + bh / 2, lx = 66, sk = (bw - 110) / 100, hx = lx + abst * sk, ty = 26 + bh - 30; c.save(); c.beginPath(); c.rect(26, 26, bw, bh); c.clip();
        c.fillStyle = PG.verlauf(c, 0, 26, 0, 26 + bh, L.dunkel() ? ['#070b14', '#0f172a'] : ['#111a2b', '#1e293b']); c.fillRect(26, 26, bw, bh); /* abgedunkelter Raum */
        const f = FILTER[filter][1], fx = lx + 34, licht = (rgb, a, x0, x1) => { const gl = c.createRadialGradient(lx, y, 5, lx, y, bw * .9); gl.addColorStop(0, `rgba(${rgb.join(',')},${a})`); gl.addColorStop(1, `rgba(${rgb.join(',')},0)`); c.fillStyle = gl; c.fillRect(x0, 26, x1 - x0, bh); };
        if (filter === 'weiss') licht([255, 248, 225], .7, 26, 26 + bw); else { licht([255, 248, 225], .7, 26, fx); licht(f, .6, fx, 26 + bw); } /* weißes Licht bis zur Folie, dahinter nur noch ihre Farbe */
        c.fillStyle = PG.verlauf(c, 0, ty, 0, 26 + bh, ['#3a3f49', '#22262d']); c.fillRect(26, ty, bw, 26 + bh - ty); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(26, ty, bw, 1.5); /* Tisch */
        PG.stab(c, lx - 3, y + 22, 6, ty - y - 24, PG.STAHL); c.fillStyle = PG.verlauf(c, 0, ty - 7, 0, ty, ['#4b5563', '#1f2937']); L.rr(c, lx - 22, ty - 7, 44, 7, 2); c.fill(); /* Lampenfuß */
        c.fillStyle = PG.verlauf(c, 0, y + 8, 0, y + 26, PG.MESSING); c.fillRect(lx - 8, y + 10, 16, 14); c.fillStyle = 'rgba(60,40,0,.45)'; for (let i = 0; i < 4; i++) c.fillRect(lx - 8, y + 12 + i * 3.2, 16, 1); /* Gewinde der Fassung */
        L.mal.leuchten(c, lx, y - 4, 70, [255, 244, 200], .7); const gb = c.createRadialGradient(lx - 5, y - 10, 2, lx, y - 4, 18); gb.addColorStop(0, '#ffffff'); gb.addColorStop(.5, '#fff7d1'); gb.addColorStop(1, 'rgba(253,230,138,.85)'); c.fillStyle = gb; c.beginPath(); c.arc(lx, y - 4, 17, Math.PI * .72, Math.PI * 2.28); c.lineTo(lx + 7, y + 10); c.lineTo(lx - 7, y + 10); c.closePath(); c.fill(); /* Glühlampe */
        if (filter !== 'weiss') { PG.stab(c, fx - 2, y + 40, 4, ty - y - 40, PG.STAHL); c.fillStyle = PG.verlauf(c, fx - 8, 0, fx + 8, 0, ['#e5e7eb', '#9ca3af']); L.rr(c, fx - 8, y - 46, 16, 92, 3); c.fill(); c.fillStyle = `rgba(${f.join(',')},.85)`; c.fillRect(fx - 5, y - 42, 10, 84); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(fx - 4, y - 40, 2.5, 80); } /* Farbfolie im Rahmen */
        PG.stab(c, hx + 2, y + 50, 4, ty - y - 54, PG.STAHL); c.fillStyle = PG.verlauf(c, 0, ty - 7, 0, ty, ['#4b5563', '#1f2937']); L.rr(c, hx - 14, ty - 7, 36, 7, 2); c.fill(); /* Ständer */
        handySeite(c, hx + 4, y + 19, 70, 9, { hoch: true }); c.fillStyle = PG.verlauf(c, hx - 4, 0, hx + 12, 0, ['#4b5563', '#1f2937']); L.rr(c, hx - 3, y + 44, 14, 10, 2); c.fill(); /* Handy in der Halteklemme, Kamera auf Höhe der Lampe */
        c.fillStyle = PG.verlauf(c, 0, ty + 4, 0, ty + 20, ['#fdf0b8', '#f2d777', '#c9a646']); c.fillRect(lx, ty + 4, 100 * sk, 15); c.fillStyle = '#111'; c.font = L.mal.font(12, 600); c.textAlign = 'center'; for (let cm = 0; cm <= 100; cm += 5) { c.fillRect(lx + cm * sk, ty + 4, 1, cm % 10 ? 4 : 7); if (!(cm % 10)) c.fillText(cm, lx + cm * sk, ty + 18); } c.restore(); /* Lineal in cm */
        L.mal.schild(c, 'Abstand ' + abst + ' cm', 34, 46, {}); } });
      // Messwerte
      const my = bh + 56; kasten(c, 16, my, bw + 20, H - my - 16);
      c.fillStyle = `rgb(${rgb.map(Math.round).join(',')})`; L.rr(c, 30, my + 16, 90, 90, 12); c.fill(); c.strokeStyle = ink; c.stroke();
      c.fillStyle = ink; c.textAlign = 'left'; c.font = '700 24px Segoe UI'; c.fillText(farbName(...rgb), 136, my + 44); c.font = '14px Segoe UI'; c.fillText(`Rot ${Math.round(rgb[0])} · Grün ${Math.round(rgb[1])} · Blau ${Math.round(rgb[2])}`, 136, my + 70);
      grossZahl(c, 30, my + 136, zk(hell, 1), '%', 'relative Helligkeit', '#d97706');
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText(Q.echt ? (fest ? '✅ Belichtung fest – Helligkeiten vergleichbar' : '⚠ Kamera regelt die Belichtung selbst – Helligkeit nur grob') : '💻 Ersatzdaten', 30, my + 206);
      if (rgb.some(x => x > 250)) { c.fillStyle = L.farbe('warn'); c.fillText('⚠ übersteuert (zu hell) – weiter weg gehen', 30, my + 226); }
      const kx = bw + 52; kurve(c, kx, 16, W - kx - 16, H - 32, { reihen: [{ daten: R, farbe: '#d97706' }], t1: zeit, fenster: 30, ymin: 0, ymax: 100, yLabel: 'relative Helligkeit in %' });
    });
    v.regler.append(Q.el, v.titel('Ersatzdaten'),
      v.slider({ label: 'Abstand Lampe – Kamera', min: 10, max: 100, step: 5, wert: abst, einheit: 'cm', onInput: x => { abst = x; } }),
      v.wahl(Object.entries(FILTER).map(([k, f]) => [k, f[0]]), filter, w => { filter = w; }),
      v.titel('Messen'), v.knopf('📌 Wert notieren', () => { notiz.push({ was: Q.echt ? 'Kamera' : FILTER[filter][0] + ', ' + abst + ' cm', farbe: farbName(...rgb), hell }); L.toast('Notiert: ' + zk(hell, 1) + ' %'); }, 'prim'),
      steuerung(v, S, () => [['t in s', 'Helligkeit in %'], R.map(p => [p[0], p[1]])], 'helligkeit'),
      v.text('Die Kamera misst nur relativ (in % vom hellsten Wert), nicht in Lux.'), hinweisPhyphox());
    v.schritte([
      { text: 'Richte die Kamera auf verschiedene <b>farbige Gegenstände</b>. Stimmt die erkannte Farbe? (Am PC: Farbfolien wählen.)', pruef: () => notiz.length >= 1 },
      { text: 'Halte eine <b>Farbfolie</b> vor die Lampe. Welche Farbe lässt die rote Folie durch?' },
      { text: 'Miss die Helligkeit im Abstand <b>20 cm</b> und <b>40 cm</b> (ohne Filter). Was fällt dir auf?', tipp: 'Doppelter Abstand → nur noch etwa ein Viertel der Helligkeit.', pruef: () => notiz.length >= 3 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }]);
    v.auswertung(() => [notiz.length ? v.tabelle(['Nr.', 'Messung', 'Farbe', 'Helligkeit'], notiz.map((n, i) => [i + 1, n.was, n.farbe, zk(n.hell, 1) + ' %'])) : v.text('Noch nichts notiert.'),
      v.merke('Farbfilter:', 'Ein Farbfilter lässt nur Licht seiner eigenen Farbe durch, die anderen Farben hält er zurück.'),
      v.merke('Abstand:', 'Das Licht einer kleinen Lampe verteilt sich auf eine immer größere Fläche: doppelter Abstand → ein Viertel der Helligkeit.'),
      v.merke('Kamera:', 'Jeder Bildpunkt misst Rot, Grün und Blau. Aus diesen drei Farben setzt der Bildschirm alle Farben zusammen.')]);
    v.intern = { farbName, hell: (r, g, b) => (0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)) * 100, setze: (a, f) => { abst = a; filter = f; } };
  }
});

// =====================================================================
// 8) GPS: Weg und Geschwindigkeit. Lage → Meter: x = R·Δλ·cos φ0, y = R·Δφ;  v = s : t;  1 m/s = 3,6 km/h
// =====================================================================
const TEMPO = { gehen: ['🚶 gehen', 1.4], laufen: ['🏃 laufen', 3.5], rad: ['🚲 Rad fahren', 5.5] };
L.versuch({ id: 'hs-gps', fach: 'physik', bereich: BER, icon: '🛰', titel: 'GPS: Weg und Geschwindigkeit', jg: '7–9',
  kurz: 'Mit GPS auf dem Sportplatz oder Schulhof den Weg aufzeichnen und die Geschwindigkeit messen. Der Standort bleibt auf dem Gerät.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let wid = null, ursprung = null, zeit = 0, t00 = performance.now(), punkte = [], s = 0, vAkt = 0, gen = 0, tempo = 'laufen', demoS = 0, naechster = 0, zwischen = [], laeuft = true;
    const SP = reihe(), VP = reihe();
    const neu = () => { punkte = []; s = 0; vAkt = 0; SP.length = VP.length = 0; zeit = 0; t00 = performance.now(); demoS = 0; naechster = 0; zwischen = []; ursprung = null; };
    const S = { pause: false, neu };
    // 400-m-Bahn: Geraden 84,39 m, Kurvenradius 36,5 m
    const bahn = d => { const G = 84.39, Rk = 36.5, U = 2 * G + 2 * Math.PI * Rk; d = ((d % U) + U) % U;
      if (d < G) return [d - G / 2, -Rk]; d -= G; if (d < Math.PI * Rk) { const w = -Math.PI / 2 + d / Rk; return [G / 2 + Rk * Math.cos(w), Rk * Math.sin(w)]; } d -= Math.PI * Rk;
      if (d < G) return [G / 2 - d, Rk]; d -= G; const w = Math.PI / 2 + d / Rk; return [-G / 2 + Rk * Math.cos(w), Rk * Math.sin(w)]; };
    const punkt = (t, x, y, gen0, vv) => { if (S.pause) return; const p = { t, x, y, gen: gen0 };
      const l = punkte[punkte.length - 1]; if (l) { const d = Math.hypot(x - l.x, y - l.y); if (d > Math.max(1, gen0 * 0.4)) { s += d; punkte.push(p); } else return; } else punkte.push(p);
      if (vv == null) { let i = punkte.length - 1; while (i > 0 && t - punkte[i - 1].t < 5) i--; const a = punkte[i]; vv = t > a.t ? pfad(i) / (t - a.t) : 0; }
      vAkt = vv; SP.add(t, s); VP.add(t, vv); };
    const pfad = i0 => { let d = 0; for (let i = i0 + 1; i < punkte.length; i++) d += Math.hypot(punkte[i].x - punkte[i - 1].x, punkte[i].y - punkte[i - 1].y); return d; };
    const Q = quelle(v, 'GPS', () => new Promise((ok, fehl) => { if (!navigator.geolocation) { fehl(new Error('kein GPS')); return; } let erst = true; neu();
        wid = navigator.geolocation.watchPosition(pos => { const k = pos.coords; if (erst) { erst = false; ok(); } gen = k.accuracy; if (k.accuracy > 30) return;
          if (!ursprung) ursprung = [k.latitude, k.longitude]; const Rr = 6371000, x = Rr * (k.longitude - ursprung[1]) * Math.PI / 180 * Math.cos(ursprung[0] * Math.PI / 180), y = Rr * (k.latitude - ursprung[0]) * Math.PI / 180;
          punkt((performance.now() - t00) / 1000, x, y, k.accuracy, k.speed != null && !isNaN(k.speed) ? k.speed : null); },
        e => { if (erst) fehl(new Error(e.code === 1 ? 'Standort wurde nicht erlaubt' : 'kein GPS-Empfang')); else L.toast('GPS: ' + e.message); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }); }),
      () => { if (wid != null) navigator.geolocation.clearWatch(wid); wid = null; }, () => neu());
    v.ende.push(() => { if (wid != null) navigator.geolocation.clearWatch(wid); });
    v.loop(dt => {
      if (Q.echt) zeit = (performance.now() - t00) / 1000;
      else if (!S.pause && laeuft) { zeit += dt; demoS += TEMPO[tempo][1] * dt * (1 + 0.04 * Math.sin(zeit / 3));
        if (zeit >= naechster) { naechster = zeit + 1; gen = 4 + Math.random() * 2; const [x, y] = bahn(demoS); punkt(zeit, x + rausch() * 1.2, y + rausch() * 1.2, gen, null); } }
      const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      // Karte (nur relative Lage, keine Kartendaten)
      const kw = Math.min(W * .55, H * 1.3), kh = H - 32; kasten(c, 16, 16, kw, kh);
      let xs = punkte.map(p => p.x), ys = punkte.map(p => p.y); if (!Q.echt) { xs = xs.concat([-80, 80]); ys = ys.concat([-40, 40]); }
      const x0 = Math.min(-10, ...xs), x1 = Math.max(10, ...xs), y0 = Math.min(-10, ...ys), y1 = Math.max(10, ...ys), sk = Math.min((kw - 60) / (x1 - x0), (kh - 80) / (y1 - y0));
      const mx = 16 + kw / 2 - (x0 + x1) / 2 * sk, my = 16 + kh / 2 + (y0 + y1) / 2 * sk, KX = x => mx + x * sk, KY = y => my - y * sk;
      if (!Q.echt) { /* Ersatzdaten: Stadion von oben – Rasen, Kunststoffbahn mit 6 Bahnen (je 1,22 m), Linien; Maße wie die 400-m-Bahn */
        const PG = L.pg, dk = L.dunkel(), GG = 84.39, RK = 36.5, oval = r => { c.beginPath(); for (let i = 0; i <= 60; i++) { const w = -Math.PI / 2 + i / 60 * Math.PI; c.lineTo(KX(GG / 2 + r * Math.cos(w)), KY(r * Math.sin(w))); } for (let i = 0; i <= 60; i++) { const w = Math.PI / 2 + i / 60 * Math.PI; c.lineTo(KX(-GG / 2 + r * Math.cos(w)), KY(r * Math.sin(w))); } c.closePath(); };
        c.save(); L.rr(c, 17, 17, kw - 2, kh - 2, 11); c.clip();
        c.fillStyle = PG.verlauf(c, 16, 16, 16 + kw, 16 + kh, dk ? ['#1f3a1a', '#142a12'] : ['#9cc77a', '#6fa253']); c.fillRect(16, 16, kw, kh); /* Rasen außen */
        oval(RK - .3 + 6 * 1.22 + .6); c.fillStyle = PG.verlauf(c, 0, KY(46), 0, KY(-46), dk ? ['#7a3424', '#5a2418'] : ['#d0674a', '#a9452e']); c.fill(); /* Kunststoffbahn */
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, .06 * sk); for (let b = 0; b <= 6; b++) { oval(RK - .3 + b * 1.22); c.stroke(); }
        oval(RK - .35); const rg = c.createLinearGradient(KX(-GG / 2), 0, KX(GG / 2), 0); for (let i = 0; i <= 10; i++) { rg.addColorStop(i / 10, i % 2 ? (dk ? '#2b5a22' : '#5ea343') : (dk ? '#336b29' : '#6db552')); rg.addColorStop(Math.min(1, i / 10 + .0999), i % 2 ? (dk ? '#2b5a22' : '#5ea343') : (dk ? '#336b29' : '#6db552')); } c.fillStyle = rg; c.fill(); /* Rasen innen mit Mähstreifen */
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1, .1 * sk); c.strokeRect(KX(-52.5), KY(34), 105 * sk, 68 * sk); c.beginPath(); c.moveTo(KX(0), KY(34)); c.lineTo(KX(0), KY(-34)); c.stroke(); c.beginPath(); c.arc(KX(0), KY(0), 9.15 * sk, 0, 7); c.stroke(); /* Fußballfeld */
        c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(KX(-GG / 2) - .5, KY(-RK + .3), Math.max(1.5, .1 * sk), 7.32 * sk); /* Start- und Ziellinie (Startpunkt der Ersatzdaten) */ c.restore(); }
      c.lineJoin = 'round'; c.strokeStyle = 'rgba(15,23,42,.35)'; c.lineWidth = 5.5; c.beginPath(); punkte.forEach((p, i) => i ? c.lineTo(KX(p.x), KY(p.y)) : c.moveTo(KX(p.x), KY(p.y))); c.stroke(); c.strokeStyle = '#2563eb'; c.lineWidth = 3.2; c.stroke();
      const lp = punkte[punkte.length - 1]; if (lp) { const X = KX(lp.x), Y = KY(lp.y); c.fillStyle = 'rgba(37,99,235,.18)'; c.beginPath(); c.arc(X, Y, Math.max(6, lp.gen * sk), 0, 7); c.fill(); c.strokeStyle = 'rgba(37,99,235,.5)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(X + 1.5, Y + 2, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, 9, 0, 7); c.fill(); L.pg.kugel(c, X, Y, 6.5, '#fca5a5', '#b91c1c'); } /* Standort-Punkt mit Genauigkeitskreis */
      const ml = tick(80 / sk * 1.5); c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(34, 16 + kh - 24); c.lineTo(34 + ml * sk, 16 + kh - 24); c.stroke(); c.fillStyle = ink; c.font = '13px Segoe UI'; c.textAlign = 'left'; c.fillText(zk(ml, 0) + ' m', 34, 16 + kh - 32);
      c.fillText(Q.echt ? '📱 GPS – Genauigkeit ±' + zk(gen, 0) + ' m' : '💻 Ersatzdaten: 400-m-Bahn', 30, 38); c.fillText('↑ Norden', 16 + kw - 80, 38);
      // Werte
      const wx = 16 + kw + 16, ww = W - wx - 16; kasten(c, wx, 16, ww, 180);
      grossZahl(c, wx + 16, 42, zk(s, 0), 'm', 'Weg s'); grossZahl(c, wx + 16 + ww / 2, 42, z(zeit, 0), 's', 'Zeit t');
      grossZahl(c, wx + 16, 120, z(vAkt, 1), 'm/s', 'Geschwindigkeit v', '#2563eb'); grossZahl(c, wx + 16 + ww / 2, 120, z(vAkt * 3.6, 1), 'km/h', '= v · 3,6', '#2563eb');
      kurve(c, wx, 212, ww, H - 228, { reihen: [{ daten: SP, farbe: '#16a34a' }], t1: zeit, fenster: Math.max(60, zeit), ymin: 0, yLabel: 'Weg s in m', minSpanne: 20 });
    });
    v.regler.append(Q.el, v.text('Am besten draußen auf freier Fläche. Der Standort wird nur auf diesem Gerät angezeigt und nirgendwohin gesendet.'),
      v.titel('Ersatzdaten'), v.wahl(Object.entries(TEMPO).map(([k, t]) => [k, t[0]]), tempo, w => { tempo = w; }),
      v.titel('Messen'), v.knopf('📌 Zwischenzeit', () => { zwischen.push({ t: zeit, s }); L.toast('Zwischenzeit: ' + zk(s, 0) + ' m nach ' + z(zeit, 1) + ' s'); }, 'prim'),
      steuerung(v, S, () => [['t in s', 'x in m', 'y in m', 'Genauigkeit in m'], punkte.map(p => [p.t, p.x, p.y, p.gen])], 'gps-weg'), hinweisPhyphox());
    v.schritte([
      { text: 'Geht nach draußen. Schalte GPS ein und warte, bis die Genauigkeit unter 10 m liegt. (Am PC: Ersatzdaten.)' },
      { text: 'Gehe oder laufe eine Runde. Nimm alle 100 m eine <b>Zwischenzeit</b> (📌).', pruef: () => zwischen.length >= 2 },
      { text: 'Berechne deine Geschwindigkeit: <b>v = s : t</b>. Rechne in km/h um (· 3,6).' },
      { text: 'Vergleiche gehen, laufen und Rad fahren im <b>s-t-Diagramm</b> (📊 Auswertung). Woran erkennt man die schnellere Bewegung?', tipp: 'Je steiler die Linie, desto größer die Geschwindigkeit.' }]);
    v.live = true;
    v.auswertung(() => { const out = [];
      if (zwischen.length) out.push(v.tabelle(['Nr.', 'Weg s', 'Zeit t', 'v = s : t'], zwischen.map((q, i) => [i + 1, zk(q.s, 0) + ' m', z(q.t, 1) + ' s', z(q.t ? q.s / q.t : 0, 2) + ' m/s = ' + z(q.t ? q.s / q.t * 3.6 : 0, 1) + ' km/h'])));
      const sch = Math.max(1, Math.floor(SP.length / 300)); if (SP.length > 2) out.push(v.diagramm({ breite: 520, hoehe: 240, xLabel: 't in s', yLabel: 's in m', reihen: [{ name: 's(t)', farbe: '#16a34a', punkte: SP.filter((_, i) => i % sch === 0) }] }));
      if (!out.length) out.push(v.text('Noch keine Messwerte.'));
      out.push(v.merke('Geschwindigkeit:', 'v = s : t. Umrechnen: 1 m/s = 3,6 km/h.'), v.merke('GPS:', 'Das Gerät empfängt Signale mehrerer Satelliten und berechnet daraus seine Lage – auf etwa 3 bis 10 m genau. Darum zittert die Spur etwas.'));
      return out; });
    v.intern = { bahn, s: () => s, punkte: () => punkte };
  }
});
})();
