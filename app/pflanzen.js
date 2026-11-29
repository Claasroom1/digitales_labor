// Digitales Labor – Pflanzen (Biologie): Bau der Blütenpflanze (Raps), Blüte und Bestäubung (Kirsche), Samen und Keimung (Gartenbohne)
// Eigene Zeichnungen (Canvas 2D mit Verläufen), nicht maßstäblich; Vergrößerungen sind angegeben.
'use strict';
(function () {
const h = L.h, M = L.mal;
const FONT = 'Segoe UI, system-ui, sans-serif';
const lerp = (a, b, t) => a + (b - a) * t;
const kl = t => L.clamp(t, 0, 1);
const ease = t => { t = kl(t); return t * t * (3 - 2 * t); };
const hex = f => [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((x, i) => Math.round(lerp(x, B[i], kl(t)))).join(',') + ')'; };
const vl = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };

// ---------- Geometrie-Hilfen ----------
const kurve = (P, n = 6) => { if (P.length < 3) return P.map(p => p.slice()); const R = [];
  for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; R.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  R.push(P[P.length - 1].slice()); return R; };
const band = (D, w0, w1) => { const n = D.length, A = [], B = [];
  for (let i = 0; i < n; i++) { const a = D[Math.max(0, i - 1)], b = D[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / Math.max(1, n - 1)) / 2;
    A.push([D[i][0] - dy / l * w, D[i][1] + dx / l * w]); B.push([D[i][0] + dy / l * w, D[i][1] - dx / l * w]); }
  return A.concat(B.reverse()); };
const poly = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
const linie = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); };
const abstand = (P, x, y) => { let m = Infinity; for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], ay = P[i][1], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1, t = L.clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; };
const drin = (P, x, y) => { let ja = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ja = !ja; } return ja; };
const strecke = D => { const s = [0]; for (let i = 1; i < D.length; i++) s.push(s[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1])); return s; };
const punktBei = (D, S, s) => { let i = 1; while (i < D.length - 1 && S[i] < s) i++; const q = L.clamp((s - S[i - 1]) / ((S[i] - S[i - 1]) || 1), 0, 1); return [lerp(D[i - 1][0], D[i][0], q), lerp(D[i - 1][1], D[i][1], q)]; };
const bbox = (P, r = 1) => { let a = [1e9, 1e9, -1e9, -1e9]; P.forEach(p => { a = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; }); return [a[0] - r, a[1] - r, a[2] + r, a[3] + r]; };
const ellAbst = (x, y, cx, cy, rx, ry) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); return d <= 1 ? 0 : (d - 1) * Math.min(rx, ry); };

// Blatt (auch Kron- und Kelchblatt): Mittelrippe als quadratische Kurve B–Q–T, Breite wd
const blatt = (B, Q, T, wd, form = 'blatt', welle = 0) => {
  const m = u => [(1 - u) * (1 - u) * B[0] + 2 * u * (1 - u) * Q[0] + u * u * T[0], (1 - u) * (1 - u) * B[1] + 2 * u * (1 - u) * Q[1] + u * u * T[1]];
  const tg = u => { const dx = 2 * (1 - u) * (Q[0] - B[0]) + 2 * u * (T[0] - Q[0]), dy = 2 * (1 - u) * (Q[1] - B[1]) + 2 * u * (T[1] - Q[1]), l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const ex = (u, m, s) => Math.exp(-((u - m) / s) * ((u - m) / s));
  const hw = u => wd / 2 * (form === 'kron' ? Math.pow(Math.sin(Math.PI * Math.min(.999, Math.pow(u, 1.5))), .55) * (1 - .1 * u)
    : form === 'leier' ? Math.max(.07 + .32 * ex(u, .13, .045) + .45 * ex(u, .27, .05), u > .33 ? Math.pow(Math.sin(Math.PI * Math.min(1, (u - .33) / .67)), .72) * (1 - .08 * u) : 0) /* leierförmig-fiederteilig: kleine Seitenlappen, großer Endlappen */
    : form === 'sitz' ? Math.pow(Math.sin(Math.PI * Math.min(.999, .13 + .87 * Math.pow(u, .9))), .8) * (1 - .25 * u) + .1 * ex(u, 0, .05) /* sitzend, breiter Grund umfasst den Stängel */
    : Math.pow(Math.sin(Math.PI * u), .85) * (1 - .25 * u)) * (1 + welle * Math.sin(u * 40) * .05);
  const N = 30, li = [], re = [], mitte = [];
  for (let k = 0; k <= N; k++) { const u = k / N, p = m(u), t = tg(u), w = hw(u); mitte.push(p); li.push([p[0] - t[1] * w, p[1] + t[0] * w]); re.push([p[0] + t[1] * w, p[1] - t[0] * w]); }
  const adern = [];
  for (const u of [.16, .3, .44, .58, .72, .84]) for (const sg of [1, -1]) { const p = m(u), u2 = Math.min(.97, u + .14), p2 = m(u2), t2 = tg(u2), w2 = hw(u2) * .86 * sg, e = [p2[0] - t2[1] * w2, p2[1] + t2[0] * w2], t = tg(u), w1 = hw(Math.min(1, u + .05)) * .45 * sg, mm = m(Math.min(1, u + .06)); adern.push(kurve([p, [mm[0] - t[1] * w1, mm[1] + t[0] * w1], e], 4)); }
  return { umriss: li.concat(re.reverse()), mitte, adern, m, tg, hw };
};
// Füllen mit optionaler Markierfarbe (halbdurchsichtig darübergelegt)
const fuell = (c, f, hl) => { c.fillStyle = f; c.fill(); if (hl) { c.save(); c.globalAlpha = .62; c.fillStyle = hl; c.fill(); c.restore(); } };
const malBlatt = (c, Bl, hl, hell, dunkel, rand = 'rgba(20,60,20,.55)') => {
  poly(c, Bl.umriss); const a = Bl.mitte[0], e = Bl.mitte[Bl.mitte.length - 1];
  fuell(c, vl(c, a[0], a[1], e[0], e[1], dunkel, hell, dunkel), hl); c.strokeStyle = rand; c.lineWidth = .16; c.stroke();
  c.save(); poly(c, Bl.umriss); c.clip(); const m = Bl.m(.45), r = Math.max(.5, Bl.hw(.45) * 2.4), g = c.createRadialGradient(m[0], m[1] - r * .3, r * .05, m[0], m[1], r);
  g.addColorStop(0, 'rgba(255,255,230,.3)'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.fillRect(m[0] - r, m[1] - r, 2 * r, 2 * r); c.restore();
};
// Text umbrechen (eigene Hilfe)
const umbrechen = (c, text, maxW) => { const Z = []; for (const abs of String(text).split('\n')) { let z = ''; for (const w of abs.split(' ')) { const t = z ? z + ' ' + w : w; if (c.measureText(t).width > maxW && z) { Z.push(z); z = w; } else z = t; } Z.push(z); } return Z; };
// Höhe einer M.karte (Titel + Text) vorab, k = Schriftskala
const kartenH = (c, titel, text, w, k = 1, streifen = true) => { const ib = w - 28 * k - (streifen ? 12 * k : 0); c.font = M.schrift('titel', k); const tz = titel ? M.zeilen(c, titel, ib).length : 0; c.font = M.schrift('text', k); const xz = text ? M.zeilen(c, text, ib).length : 0;
  return (xz ? 27 * k + (tz ? (tz - 1) * 22 * k + 24 * k : 2 * k) + (xz - 1) * 20 * k : 27 * k + (tz - 1) * 22 * k) + 18 * k; };
// Infokasten → gemeinsame Karte (Labor-Look); liefert die Höhe
const infoBox = (c, x, y, w, titel, text, farbe, fs, vonUnten) => { const k = L.clamp(fs / 17, .85, 1.2), hh = kartenH(c, titel, text, w, k), y0 = vonUnten ? y - hh : y;
  M.karte(c, x, y0, w, hh, { titel, text, farbe, k, ueberBild: true, textFarbe: 'text' }); return hh; };
// Beschriftung mit Linie: Punkt (x,y) am Objekt, Schild bei (tx,ty) → gemeinsame Beschriftung
const marke = (c, x, y, tx, ty, text, fs, farbe) => M.beschriftung(c, text, x, y, tx, ty, { al: tx < x ? 'right' : 'left', farbe: farbe || M.fach('bio'), k: L.clamp(fs * .85 / 14, .9, 1.2) });
const wieg = (c, Z, i, x, y, st = .018) => { const a = Math.sin(Z.zeit * 1.3 + i * 1.7) * st; c.translate(x, y); c.rotate(a); c.translate(-x, -y); };

// =====================================================================
// Baustein: Bauplan-Ansicht mit Teileliste, Markieren (Farbe + Schild), Antippen = Zoom + Info, Quiz „Tippe auf …“
// =====================================================================
const Bau = (v, C, cfg) => {
  const c = C.ctx, T = cfg.teile, W0 = cfg.welt, nachZ = T.slice().sort((a, b) => a.z - b.z);
  const S = { an: new Set(), gesehen: new Set(), gewaehlt: null, quiz: null, richtig: 0, falsch: 0, schilder: true, aus: false };
  const heim = () => ({ x: (W0.x0 + W0.x1) / 2, y: (W0.y0 + W0.y1) / 2, z: 1 });
  S.cam = heim();
  const ziel = () => { const k = cfg.kamera && cfg.kamera(); if (k) return k; const g = S.gewaehlt; if (!g || S.quiz || S.aus) return heim();
    const b = g.box; return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: L.clamp(Math.min((W0.x1 - W0.x0) * .5 / (b[2] - b[0]), (W0.y1 - W0.y0) * .5 / (b[3] - b[1])), 1, g.zoom || 3) }; };
  const geo = () => { const W = C.w, H = C.h, s0 = Math.min(W * (cfg.breit || .62) / (W0.x1 - W0.x0), H * .92 / (W0.y1 - W0.y0)), s = s0 * S.cam.z; return { W, H, s, s0, ox: W / 2 - S.cam.x * s, oy: H / 2 - S.cam.y * s }; };
  const liste = h('div', {});
  const zeigeListe = () => { liste.innerHTML = ''; let gr = '';
    for (const t of T) { if (t.gruppe !== gr) { gr = t.gruppe; liste.append(h('div', { class: 'hint', style: 'font-weight:700;margin:8px 0 2px' }, gr)); }
      const cb = h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) S.an.add(t.id); else S.an.delete(t.id); S.gesehen.add(t.id); v.aktualisiere(); } }); cb.checked = S.an.has(t.id);
      liste.append(h('div', { style: 'display:flex;align-items:center;gap:6px;margin:3px 0' }, cb, h('span', { style: `display:inline-block;width:14px;height:14px;border-radius:3px;flex:none;background:${t.farbe};border:1px solid rgba(0,0,0,.3)` }),
        h('span', { style: 'flex:1;cursor:pointer;' + (S.gewaehlt === t ? 'font-weight:700;text-decoration:underline' : ''), onclick: () => { waehle(S.gewaehlt === t ? null : t); v.aktualisiere(); } }, t.name))); } };
  const waehle = t => { S.gewaehlt = t || null; if (t) { S.an.add(t.id); S.gesehen.add(t.id); } zeigeListe(); };
  const neueFrage = () => { const pool = T.filter(t => t !== S.quiz); S.quiz = pool[Math.floor(Math.random() * pool.length)]; };
  const treffer = (G, px, py) => { const x = (px - G.ox) / G.s, y = (py - G.oy) / G.s, tol = 16 / G.s; let best = null, bs = Infinity;
    for (const t of T) { const d = Math.max(0, t.tr(x, y)); if (d > tol * (t.tolF || 1)) continue; const sc = d + (t.grund ? tol : 0) - (t.fein ? .01 : 0); if (sc < bs) { bs = sc; best = t; } } return best; };
  const down = p => { if (S.aus) return; const t = treffer(geo(), p.x, p.y);
    if (S.quiz) { if (t === S.quiz) { S.richtig++; L.toast('✔ Richtig: ' + t.name); S.an.add(t.id); neueFrage(); } else { S.falsch++; L.toast(t ? '✖ Das ist: ' + t.name : '✖ Daneben – versuche es noch einmal'); } v.aktualisiere(); return; }
    waehle(t); v.aktualisiere(); };
  const schilder = (G, fs) => { const A = { l: [], r: [] }; c.font = `600 ${fs * .9}px ${FONT}`;
    for (const t of T) { if (!S.an.has(t.id) || !t.anker) continue; const x = G.ox + t.anker[0] * G.s, y = G.oy + t.anker[1] * G.s; if (x < 0 || x > G.W || y < 0 || y > G.H) continue; A[t.seite || (t.anker[0] < S.cam.x ? 'l' : 'r')].push({ t, x, y, ty: y }); }
    const rand = (G.W - (W0.x1 - W0.x0) * G.s0) / 2;
    for (const k of ['l', 'r']) { const B = A[k].sort((a, b) => a.y - b.y); for (let i = 1; i < B.length; i++) B[i].ty = Math.max(B[i].ty, B[i - 1].ty + fs * 1.85);
      const ub = B.length ? B[B.length - 1].ty - (G.H - fs * 1.3) : 0; if (ub > 0) B.forEach(b => { b.ty -= ub; });
      for (const b of B) { const tw = c.measureText(b.t.name).width, bw = tw + 22, bx = k === 'l' ? Math.max(6, rand - bw - 6) : Math.min(G.W - bw - 6, G.W - rand + 6), by = b.ty - fs * .85, ex = k === 'l' ? bx + bw : bx;
        void by; M.beschriftung(c, b.t.name, b.x, b.y, ex, b.ty, { al: k === 'l' ? 'right' : 'left', farbe: b.t.farbe, k: L.clamp(fs * .9 / 14, .9, 1.25) }); c.font = `600 ${fs * .9}px ${FONT}`; } } }; /* Labor-Look: Schild mit Leitlinie, Kategorie-Rand in Teilfarbe */
  const zeichne = dt => {
    const k = Math.min(1, dt * 3), zc = ziel(); S.cam.x += (zc.x - S.cam.x) * k; S.cam.y += (zc.y - S.cam.y) * k; S.cam.z += (zc.z - S.cam.z) * k;
    const G = geo(), { W, H, s } = G, fs = L.clamp(Math.min(W, H) / 46, 12, 19), Z = cfg.Z;
    c.clearRect(0, 0, W, H); cfg.grund && cfg.grund(c, G, Z);
    c.save(); c.translate(G.ox, G.oy); c.scale(s, s); c.lineJoin = 'round';
    cfg.hinter && cfg.hinter(c, Z, G);
    for (const t of nachZ) { c.save(); t.mal(c, !S.aus && S.an.has(t.id) ? t.farbe : null, Z); c.restore(); }
    cfg.vor && cfg.vor(c, Z, G);
    if (S.gewaehlt && !S.quiz && !S.aus) { const b = S.gewaehlt.box; L.rr(c, b[0] - .5, b[1] - .5, b[2] - b[0] + 1, b[3] - b[1] + 1, 1.2); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4 / s; c.stroke(); c.strokeStyle = '#0f172a'; c.lineWidth = 1.6 / s; c.setLineDash([6 / s, 4 / s]); c.stroke(); c.setLineDash([]); }
    c.restore();
    if (S.schilder && !S.quiz && !S.aus && !(cfg.ohneSchilder && cfg.ohneSchilder())) schilder(G, fs);
    cfg.oben && cfg.oben(c, G, Z, fs);
    if (S.gewaehlt && !S.quiz && !S.aus) infoBox(c, 14, H - 14, Math.min(480, W * .44), S.gewaehlt.name, S.gewaehlt.info, S.gewaehlt.farbe, fs, true);
    if (S.quiz && !S.aus) { c.font = `700 ${fs * 1.05}px ${FONT}`; const txt = 'Tippe auf: ' + S.quiz.name, tw = c.measureText(txt).width, sc = `✔ ${S.richtig}   ✖ ${S.falsch}`; c.font = `600 ${fs * .9}px ${FONT}`; const sw = c.measureText(sc).width, bw = tw + sw + 64, bx = (W - bw) / 2;
      M.karte(c, bx, 12, bw, fs * 2.3, { aktiv: true, farbe: 'gelb' }); c.fillStyle = M.farbe('text'); c.textAlign = 'left'; c.font = `700 ${fs * 1.05}px ${FONT}`; c.fillText(txt, bx + 24, 12 + fs * 1.5); c.font = `600 ${fs * .9}px ${FONT}`; c.fillText(sc, bx + 48 + tw, 12 + fs * 1.5); } /* Quiz-Frage als Schrittkarte statt gelber Vollfläche */
  };
  const bedien = () => [h('div', { class: 'reihe' }, v.knopf('🏷 Beschriftung an/aus', () => { S.schilder = !S.schilder; }), v.knopf('🔍 Zoom zurück', () => waehle(null))),
    h('div', { class: 'reihe' }, v.knopf('Alles markieren', () => { T.forEach(t => S.an.add(t.id)); zeigeListe(); }), v.knopf('Nichts markieren', () => { S.an.clear(); zeigeListe(); })),
    h('div', { class: 'reihe' }, v.knopf('❓ Quiz „Tippe auf …“ an/aus', () => { if (S.quiz) S.quiz = null; else { S.richtig = 0; S.falsch = 0; waehle(null); neueFrage(); } })),
    v.titel('Teile'), v.text('Kästchen = farbig markieren und beschriften · Name = hinzoomen und Info'), liste];
  zeigeListe();
  return { S, T, down, zeichne, bedien, waehle, zeigeListe, geo, neueFrage };
};

// =====================================================================
// 1  Bau der Blütenpflanze (Raps)
// =====================================================================
const RA = (() => {
  const stamm = kurve([[50, 56], [50.4, 47], [49.7, 38], [50.2, 28], [49.9, 18], [50, 9], [50.05, 3.4]]);
  const xBei = y => { for (let i = 1; i < stamm.length; i++) if (stamm[i][1] <= y) { const a = stamm[i - 1], b = stamm[i]; return lerp(a[0], b[0], (a[1] - y) / ((a[1] - b[1]) || 1)); } return 50; };
  const knoten = [47, 38, 28].map(y => [xBei(y), y]);
  /* Raps: untere Blätter gestielt und leierförmig-fiederteilig, obere Blätter sitzend und stängelumfassend; blaugrün bereift */
  const blaetter = [
    { k: knoten[0], stiel: kurve([knoten[0], [46.4, 45.4], [43.4, 44.3]], 5), bl: blatt([43.4, 44.3], [33, 37.6], [20.5, 40.2], 10.5, 'leier', 1.2) },
    { k: knoten[1], stiel: kurve([knoten[1], [54.4, 35.8], [57.2, 35.1]], 5), bl: blatt([57.2, 35.1], [67.5, 27.6], [79.5, 30.6], 9.6, 'leier', 1.2) },
    { k: knoten[2], sitz: true, stiel: [knoten[2].slice(), [knoten[2][0] - .01, knoten[2][1]]], bl: blatt([knoten[2][0] + .35, knoten[2][1] + .1], [44.5, 24.4], [36.2, 21.6], 6.2, 'sitz', .6) }];
  const blueten = [[45.3, 9.6], [54.8, 8.8], [46.1, 13.2], [54, 12.7], [47.7, 6.2], [52.5, 5.8]].map((p, i) => { const s = [xBei(p[1] + 1.8), p[1] + 1.8]; return { p, s, st: kurve([s, [(s[0] + p[0]) / 2, p[1] + 1.4], p], 4), w: i * .7 }; });
  const knospen = [[48.9, 4.2], [51.2, 3.8], [50.1, 2.6], [48.5, 5.6], [51.7, 5.0]];
  const schoten = [[19.5, [44.2, 15.4]], [21.2, [56, 16.8]], [24.2, [56.4, 20.2]]].map(([y, e]) => { const s = [xBei(y), y]; return { s, bl: blatt(s, [lerp(s[0], e[0], .5), lerp(s[1], e[1], .5) - .4], e, 1.05) }; });
  const haupt = kurve([[50, 56], [50.3, 63], [49.6, 70], [50.4, 78], [49.9, 86], [50.3, 93]]);
  const seit = [[[50.2, 59.5], [45, 61.3], [39.5, 64.6], [35, 69.5], [33.2, 73.2]], [[50.2, 62], [55.5, 64], [61, 67.6], [65, 72.5], [66.4, 76.2]], [[49.8, 67], [45, 69.6], [41.2, 73.6], [38.8, 79], [38.1, 83.2]],
    [[49.9, 72], [54.6, 74.6], [58.4, 79], [60.4, 84.6]], [[50.2, 79], [46.5, 82], [44, 86.5], [43.3, 90.2]], [[50.1, 84], [53.4, 86.8], [55.2, 90.6]]].map(P => kurve(P));
  const fein = [];
  seit.forEach(D => [.36, .62].forEach((u, j) => { const k = Math.floor(u * (D.length - 1)), p = D[k], q = D[k + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (j ? .75 : -.75), e = [p[0] + Math.cos(a) * 3.3, p[1] + Math.sin(a) * 3.3 + 1.4]; fein.push(kurve([p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + .3], e], 4)); }));
  const rnd = L.zufall(11), haare = [], zonen = [];
  const behaare = (D, a, b, d) => { const S = strecke(D), Lg = S[S.length - 1], zone = [];
    for (let s = Lg * a; s < Lg * b; s += d) { const p = punktBei(D, S, s), q = punktBei(D, S, s + .25), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; zone.push(p);
      for (const sg of [1, -1]) { const len = .65 + rnd() * .6; haare.push([p[0], p[1], p[0] - dy / l * sg * len + dx / l * .3, p[1] + dx / l * sg * len + dy / l * .3, (rnd() - .5) * .35]); } }
    if (zone.length > 1) zonen.push(zone); };
  seit.forEach(D => behaare(D, .56, .9, .3)); fein.forEach(D => behaare(D, .4, .88, .38)); behaare(haupt, .8, .96, .3);
  const routen = [], stammBis = y => stamm.filter(p => p[1] >= y);
  seit.slice(0, 4).forEach(D => { const k = Math.floor((D.length - 1) * .74), auf = D.slice(0, k + 1).reverse(), jy = D[0][1], hw = haupt.filter(p => p[1] <= jy).reverse();
    blaetter.forEach(b => { const W = auf.concat(hw, stammBis(b.k[1]), b.stiel, b.bl.mitte.slice(0, 27)); routen.push({ D: W, S: strecke(W), b }); });
    const W2 = auf.concat(hw, stammBis(9)); routen.push({ D: W2, S: strecke(W2), b: null }); });
  return { stamm, stammP: band(stamm, 1.8, .7), xBei, knoten, blaetter, stielP: blaetter.map(b => band(b.stiel, .8, .55)), blueten, knospen, schoten,
    haupt, hauptP: band(haupt, 2.3, .35), seit, seitP: seit.map(D => band(D, 1, .22)), fein, feinP: fein.map(D => band(D, .38, .12)), haare, zonen, routen };
})();
const RA_DEKO = (() => { const r = L.zufall(3), steine = [], halme = [], feld = [];
  for (let i = 0; i < 90; i++) steine.push([-50 + r() * 200, 57.5 + r() * 45, .25 + r() * 1.1, r()]);
  for (let i = 0; i < 170; i++) halme.push([-50 + r() * 200, .8 + r() * 1.8, (r() - .5) * .8, r()]);
  for (let i = 0; i < 160; i++) feld.push([-60 + r() * 220, 53.6 + r() * 2, .2 + r() * .4]);
  return { steine, halme, feld }; })();
const rapsBluete = (c, x, y, r, rot, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, .82);
  for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2); c.beginPath(); c.ellipse(r * .45, 0, r * .42, r * .13, 0, 0, 7); c.fillStyle = '#7fae3c'; c.fill(); c.restore(); } /* 4 Kelchblätter, im Kreuz zu den Kronblättern */
  for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.ellipse(r * .55, 0, r * .55, r * .36, 0, 0, 7);
    const g = c.createRadialGradient(r * .15, 0, 0, r * .5, 0, r * .7); g.addColorStop(0, '#f59e0b'); g.addColorStop(.45, '#fde047'); g.addColorStop(1, '#facc15'); fuell(c, g, f);
    c.strokeStyle = 'rgba(161,98,7,.45)'; c.lineWidth = .06; c.stroke(); c.strokeStyle = 'rgba(202,138,4,.4)'; c.lineWidth = .05; c.beginPath(); c.moveTo(r * .1, 0); c.lineTo(r * .95, 0); c.stroke(); c.restore(); }
  for (const [a, rr, gr] of [[Math.PI / 2 - .38, .27, .085], [Math.PI / 2 + .38, .27, .085], [-Math.PI / 2 - .38, .27, .085], [-Math.PI / 2 + .38, .27, .085], [0, .16, .065], [Math.PI, .16, .065]]) { c.fillStyle = '#d97706'; c.beginPath(); c.arc(Math.cos(a) * r * rr, Math.sin(a) * r * rr, r * gr, 0, 7); c.fill(); } /* 4 lange und 2 kurze Staubblätter */
  c.fillStyle = '#65a30d'; c.beginPath(); c.arc(0, 0, r * .1, 0, 7); c.fill(); c.restore(); };
const minAbst = (Ls, x, y) => Math.min(...Ls.map(P => abstand(P, x, y)));

const T1 = [
  { id: 'hauptwurzel', gruppe: 'Wurzel', name: 'Hauptwurzel', farbe: '#ef4444', z: 2, box: [44, 55, 56, 95], anker: RA.haupt[14], seite: 'r',
    info: 'wächst senkrecht nach unten und verankert die Pflanze fest im Boden. Beim Raps ist sie eine kräftige Pfahlwurzel.', tr: (x, y) => abstand(RA.haupt, x, y) - .9,
    mal: (c, f) => { poly(c, RA.hauptP); fuell(c, vl(c, 48.6, 0, 51.6, 0, '#cdb88d', '#f7f0de', '#bba273'), f); c.strokeStyle = 'rgba(110,85,45,.6)'; c.lineWidth = .12; c.stroke();
      c.strokeStyle = 'rgba(120,95,55,.28)'; c.lineWidth = .07; for (let k = 0; k < 9; k++) { const p = RA.haupt[3 + k * 3]; if (!p) break; c.beginPath(); c.moveTo(p[0] - .5, p[1]); c.quadraticCurveTo(p[0], p[1] + .25, p[0] + .5, p[1]); c.stroke(); } } }, /* feine Querrunzeln der Wurzelrinde */
  { id: 'seitenwurzeln', gruppe: 'Wurzel', name: 'Seitenwurzeln', farbe: '#f97316', z: 1, box: [32, 58, 68, 92], anker: RA.seit[1][5],
    info: 'zweigen von der Hauptwurzel ab und verzweigen sich weiter. So durchziehen sie einen großen Bodenraum und halten die Pflanze.', tr: (x, y) => Math.min(minAbst(RA.seit, x, y) - .35, minAbst(RA.fein, x, y) - .15),
    mal: (c, f) => { const g = vl(c, 0, 58, 0, 92, '#f1e6c9', '#d6c296'); RA.seitP.forEach(P => { poly(c, P); fuell(c, g, f); c.strokeStyle = 'rgba(110,85,45,.55)'; c.lineWidth = .1; c.stroke(); }); RA.feinP.forEach(P => { poly(c, P); fuell(c, g, f); c.strokeStyle = 'rgba(110,85,45,.4)'; c.lineWidth = .06; c.stroke(); });
      c.lineCap = 'round'; c.strokeStyle = 'rgba(255,252,240,.55)'; RA.seit.forEach(D => { c.save(); c.translate(-.1, -.12); linie(c, D.slice(0, Math.floor(D.length * .8))); c.lineWidth = .18; c.stroke(); c.restore(); }); } }, /* Glanzkante zum Licht (links oben): runde Wurzeln statt flacher Bänder */
  { id: 'wurzelhaare', gruppe: 'Wurzel', name: 'Wurzelhaare', farbe: '#eab308', z: 0, fein: true, zoom: 6, box: bbox(RA.zonen[0], 1.6), anker: RA.haare[Math.floor(RA.zonen[0].length / 2) * 2].slice(2, 4),
    info: 'feine, einzellige Ausstülpungen kurz hinter der Wurzelspitze. Sie vergrößern die Oberfläche der Wurzel stark und nehmen Wasser mit gelösten Mineralstoffen aus dem Boden auf.',
    tr: (x, y) => minAbst(RA.zonen, x, y) - 1.2,
    mal: (c, f) => { c.beginPath(); for (const q of RA.haare) { c.moveTo(q[0], q[1]); c.quadraticCurveTo((q[0] + q[2]) / 2 + q[4], (q[1] + q[3]) / 2 + q[4] * .5, q[2], q[3]); } c.strokeStyle = f || 'rgba(252,248,236,.9)'; c.lineWidth = f ? .14 : .075; c.lineCap = 'round'; c.stroke(); } },
  { id: 'sprossachse', gruppe: 'Spross', name: 'Sprossachse (Stängel)', farbe: '#8b5cf6', z: 3, box: [46, 3, 54, 56], anker: [RA.xBei(43), 43], seite: 'r',
    info: 'trägt Blätter und Blüten. In ihren Leitungsbahnen steigen Wasser und Mineralstoffe nach oben; Zucker aus den Blättern wird in alle Pflanzenteile transportiert.', tr: (x, y) => abstand(RA.stamm, x, y) - .7,
    mal: (c, f) => { poly(c, RA.stammP); fuell(c, vl(c, 48.7, 0, 51.3, 0, '#3d7a28', '#93d062', '#2c6420'), f); c.strokeStyle = 'rgba(30,70,20,.7)'; c.lineWidth = .1; c.stroke(); c.save(); poly(c, RA.stammP); c.clip(); c.strokeStyle = 'rgba(220,250,190,.35)'; c.lineWidth = .08; for (const dx of [-.35, .2]) { c.beginPath(); RA.stamm.forEach((p, i) => i ? c.lineTo(p[0] + dx, p[1]) : c.moveTo(p[0] + dx, p[1])); c.stroke(); } c.restore(); } },
  { id: 'knoten', gruppe: 'Spross', name: 'Knoten', farbe: '#ec4899', z: 6, fein: true, zoom: 5, box: [46, 34, 54, 42], anker: RA.knoten[1], seite: 'l',
    info: 'Ansatzstellen der Blätter an der Sprossachse. Der Abschnitt zwischen zwei Knoten heißt Internodium (Sprossglied).', tr: (x, y) => Math.min(...RA.knoten.map(k => Math.hypot(x - k[0], y - k[1]))) - 1,
    mal: (c, f) => RA.knoten.forEach(k => { c.beginPath(); c.ellipse(k[0], k[1], 1.25, .6, 0, 0, 7); fuell(c, vl(c, k[0] - 1.2, 0, k[0] + 1.2, 0, '#2f6b22', '#86c858', '#2f6b22'), f); c.strokeStyle = 'rgba(30,70,20,.7)'; c.lineWidth = .08; c.stroke(); }) },
  { id: 'blattstiel', gruppe: 'Blatt', name: 'Blattstiel', farbe: '#14b8a6', z: 4, box: bbox(RA.blaetter[1].stiel, 2.5), zoom: 4, anker: RA.blaetter[1].stiel[6],
    info: 'verbindet die Blattspreite mit der Sprossachse und richtet das Blatt zum Licht aus. In ihm verlaufen die Leitungsbahnen. Beim Raps haben nur die unteren Blätter einen Stiel. Die oberen Blätter sitzen direkt am Stängel und umfassen ihn.', tr: (x, y) => minAbst(RA.blaetter.filter(b => !b.sitz).map(b => b.stiel), x, y) - .45,
    mal: (c, f, Z) => RA.blaetter.forEach((b, i) => { if (b.sitz) return; c.save(); wieg(c, Z, i, b.k[0], b.k[1]); poly(c, RA.stielP[i]); fuell(c, vl(c, b.k[0], b.k[1] - .5, b.k[0], b.k[1] + .5, '#4d8f2c', '#86c45a'), f); c.strokeStyle = 'rgba(30,70,20,.6)'; c.lineWidth = .08; c.stroke(); c.restore(); }) },
  { id: 'blattspreite', gruppe: 'Blatt', name: 'Blattspreite', farbe: '#22c55e', z: 5, grund: true, box: bbox(RA.blaetter[1].bl.umriss, 1), anker: (() => { const b = RA.blaetter[1].bl, p = b.m(.57), t = b.tg(.57), w = b.hw(.57) * .5; return [p[0] - t[1] * w, p[1] + t[0] * w]; })(),
    info: 'flacher, grüner Teil des Blattes mit großer Oberfläche. Hier stellt die Pflanze mit Licht, Wasser und Kohlenstoffdioxid Traubenzucker her (Fotosynthese). Raps hat blaugrüne Blätter: unten gelappt mit großem Endlappen, oben schmal und stängelumfassend.',
    tr: (x, y) => RA.blaetter.some(b => drin(b.bl.umriss, x, y)) ? 0 : minAbst(RA.blaetter.map(b => b.bl.umriss), x, y),
    mal: (c, f, Z) => RA.blaetter.forEach((b, i) => { c.save(); wieg(c, Z, i, b.k[0], b.k[1]); malBlatt(c, b.bl, f, '#93c08a', '#3c7350', 'rgba(25,60,35,.6)'); c.restore(); }) },
  { id: 'blattadern', gruppe: 'Blatt', name: 'Blattadern', farbe: '#06b6d4', z: 5.5, fein: true, tolF: .25, box: bbox(RA.blaetter[0].bl.umriss, 1), anker: RA.blaetter[0].bl.adern[7][2], seite: 'l',
    info: 'Leitbündel im Blatt: Sie bringen Wasser und Mineralstoffe bis in jeden Teil des Blattes, leiten Zucker ab und stützen die Blattspreite.',
    tr: (x, y) => Math.min(...RA.blaetter.map(b => Math.min(abstand(b.bl.mitte, x, y), minAbst(b.bl.adern, x, y)))) - .15,
    mal: (c, f, Z) => RA.blaetter.forEach((b, i) => { c.save(); wieg(c, Z, i, b.k[0], b.k[1]); c.lineCap = 'round'; c.strokeStyle = f || 'rgba(222,247,196,.9)'; linie(c, b.bl.mitte.slice(0, 29)); c.lineWidth = f ? .5 : .32; c.stroke(); b.bl.adern.forEach(A => { linie(c, A); c.lineWidth = f ? .26 : .14; c.stroke(); }); c.restore(); }) },
  { id: 'bluete', gruppe: 'Blüte und Frucht', name: 'Blüte', farbe: '#facc15', z: 8, box: [41, 0, 59, 16.5], anker: RA.blueten[1].p, seite: 'r',
    info: 'dient der Fortpflanzung. Die Rapsblüte hat 4 Kelchblätter, 4 gelbe Kronblätter, 6 Staubblätter und einen Stempel. Insekten bestäuben die Blüten. Oben am Stängel sitzen noch Knospen.',
    tr: (x, y) => Math.min(...RA.blueten.map(b => Math.hypot(x - b.p[0], y - b.p[1]) - 2.4), ...RA.knospen.map(k => Math.hypot(x - k[0], y - k[1]) - 1)),
    mal: (c, f, Z) => { c.lineCap = 'round'; RA.blueten.forEach((b, i) => { c.save(); wieg(c, Z, i + 6, b.s[0], b.s[1], .04); linie(c, b.st); c.strokeStyle = '#4f8f2a'; c.lineWidth = .3; c.stroke(); rapsBluete(c, b.p[0], b.p[1], 2.25, b.w, f); c.restore(); });
      RA.knospen.forEach((k, i) => { c.save(); wieg(c, Z, i + 12, 50, 7, .03); c.beginPath(); c.ellipse(k[0], k[1], .55, .8, (k[0] - 50) * .3, 0, 7); const g = c.createRadialGradient(k[0] - .2, k[1] - .3, .05, k[0], k[1], .9); g.addColorStop(0, '#fef08a'); g.addColorStop(1, '#8fae2a'); fuell(c, g, f); c.strokeStyle = 'rgba(60,90,20,.6)'; c.lineWidth = .06; c.stroke(); c.restore(); }); } },
  { id: 'frucht', gruppe: 'Blüte und Frucht', name: 'Frucht (Schote)', farbe: '#a3e635', z: 7, box: [42, 13, 58, 26], anker: RA.schoten[0].bl.m(.55), seite: 'l',
    info: 'entsteht nach der Befruchtung aus dem Fruchtknoten einer Blüte. Die Rapsschote enthält viele kleine, ölhaltige Samen.',
    tr: (x, y) => RA.schoten.some(s => drin(s.bl.umriss, x, y)) ? 0 : minAbst(RA.schoten.map(s => s.bl.umriss), x, y) - .3,
    mal: (c, f, Z) => RA.schoten.forEach((s, i) => { c.save(); wieg(c, Z, i + 3, s.s[0], s.s[1], .03); malBlatt(c, s.bl, f, '#a6d465', '#4d8a26'); for (let k = 1; k < 6; k++) { const p = s.bl.m(.15 + k * .13); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(p[0], p[1], .28, 0, 7); c.fill(); } c.restore(); }) }
];

L.versuch({ id: 'pflanze', fach: 'biologie', bereich: 'Pflanzen', icon: '🌼', titel: 'Bau der Blütenpflanze', jg: '5–6',
  kurz: 'Raps von der Wurzel bis zur Blüte: Teile farbig markieren, antippen zum Hinzoomen, Wasserweg von den Wurzelhaaren bis zur Verdunstung an den Blättern verfolgen – mit Quiz.',
  start(v) {
    const C = v.canvas(), Z = { zeit: 0, wasser: false };
    let teil = [], dampf = [], spawnT = 0, verdunstet = 0;
    // Labor-Look T4: Himmel aus M.himmel (hell = Tag, dunkel = Dämmerblau), Erdreich im Schnitt (dunkel: Bodenfarben aus M.landschaft 'schnitt'); Horizont folgt dem Zoom, daher ohne Bild-Zwischenspeicher
    const grund = (c, G) => { const gy = G.oy + 56 * G.s, dk = L.dunkel(); if (gy > 0) M.himmel(c, 0, 0, G.W, gy, { zeit: 'tag' });
      if (gy < G.H) { c.fillStyle = dk ? vl(c, 0, gy, 0, Math.max(gy + 2, G.H), '#4a3a2a', '#3b2e22', '#2d241b') : vl(c, 0, gy, 0, Math.max(gy + 2, G.H), '#7a5030', '#5e3b20', '#3a2412'); c.fillRect(0, Math.max(0, gy), G.W, G.H - Math.max(0, gy)); } };
    const hinter = (c, Z) => { const D = RA_DEKO;
      M.leuchten(c, 80, 7, 15, [255, 236, 150], .7); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + Z.zeit * .08; c.strokeStyle = 'rgba(253,224,71,.55)'; c.lineWidth = .35; c.beginPath(); c.moveTo(80 + Math.cos(a) * 4.2, 7 + Math.sin(a) * 4.2); c.lineTo(80 + Math.cos(a) * 6, 7 + Math.sin(a) * 6); c.stroke(); }
      const sg = c.createRadialGradient(79.2, 6.2, .3, 80, 7, 3.3); sg.addColorStop(0, '#fffbe6'); sg.addColorStop(1, '#fbbf24'); c.fillStyle = sg; c.beginPath(); c.arc(80, 7, 3.2, 0, 7); c.fill();
      c.fillStyle = vl(c, 0, 51, 0, 56, 'rgba(120,170,90,0)', 'rgba(110,160,80,.65)'); c.fillRect(-80, 51, 260, 5.2);
      for (const q of D.feld) { c.fillStyle = 'rgba(250,204,21,.6)'; c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); }
      c.beginPath(); c.moveTo(-80, 56.2); for (let x = -80; x <= 180; x += 2) c.lineTo(x, 55.9 + Math.sin(x * .9) * .25); c.lineTo(180, 60); c.lineTo(-80, 60); c.closePath(); c.fillStyle = L.dunkel() ? vl(c, 0, 55.6, 0, 60, '#5a4532', '#4a3a2a') : vl(c, 0, 55.6, 0, 60, '#8a5a34', '#6e4626'); c.fill();
      for (const q of D.steine) { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * .7, q[3] * 3, 0, 7); const g = c.createRadialGradient(q[0] - q[2] * .3, q[1] - q[2] * .3, .05, q[0], q[1], q[2]); g.addColorStop(0, q[3] > .5 ? '#a8a29e' : '#b08968'); g.addColorStop(1, q[3] > .5 ? '#57534e' : '#6b4a2e'); c.fillStyle = g; c.fill(); }
      c.lineCap = 'round'; for (const q of D.halme) { const l = q[2] + Math.sin(Z.zeit * 1.5 + q[0]) * .15; c.strokeStyle = mix('#3f7d20', '#8cc152', q[3]); c.lineWidth = .22; c.beginPath(); c.moveTo(q[0], 56.4); c.quadraticCurveTo(q[0] + l * .3, 56 - q[1] * .6, q[0] + l, 56 - q[1]); c.stroke(); } };
    const vor = c => { for (const p of teil) { const q = punktBei(p.r.D, p.r.S, p.s); c.fillStyle = '#1d4ed8'; c.beginPath(); c.arc(q[0], q[1], .42, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(q[0] - .13, q[1] - .13, .14, 0, 7); c.fill(); }
      for (const d of dampf) { const q = d.a / 2.6, r = .45 + q * 1.2, g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, r); g.addColorStop(0, `rgba(255,255,255,${.9 * (1 - q)})`); g.addColorStop(.5, `rgba(96,165,250,${.6 * (1 - q)})`); g.addColorStop(1, 'rgba(96,165,250,0)'); c.fillStyle = g; c.beginPath(); c.arc(d.x, d.y, r, 0, 7); c.fill(); } };
    const oben = (c, G, Z, fs) => { if (!Z.wasser && !teil.length) return; const P = (x, y) => [G.ox + x * G.s, G.oy + y * G.s];
      const notiz = (wx, wy, dx, text) => { const [x, y] = P(wx, wy), k = L.clamp(fs / 17, .85, 1.15), w = Math.min(250, G.W * .3), hh = kartenH(c, '', text, w, k), bx = L.clamp(x + dx - (dx < 0 ? w : 0), 6, G.W - w - 6), by = L.clamp(y - hh / 2, 6, G.H - hh - 6), wf = M.hd('#1d4ed8', '#60a5fa');
        c.strokeStyle = wf; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(dx < 0 ? bx + w : bx, by + hh / 2); c.stroke(); c.fillStyle = wf; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
        M.karte(c, bx, by, w, hh, { text, farbe: wf, k, ueberBild: true, textFarbe: 'text' }); }; /* Wasserweg-Notizen als Karten mit blauem Streifen */
      notiz(34.5, 71.5, -60, '① Die Wurzelhaare nehmen Wasser mit gelösten Mineralstoffen aus dem Boden auf.');
      notiz(50.6, 50, 70, '② In den Leitungsbahnen von Wurzel und Sprossachse steigt das Wasser nach oben.');
      notiz(73, 28, 50, '③ Über winzige Spaltöffnungen der Blätter verdunstet Wasser als Wasserdampf. Das zieht neues Wasser nach.');
      M.schild(c, `💧 verdunstet: ${verdunstet} Wasserteilchen`, 14, 30, { k: L.clamp(fs / 15, .95, 1.25) }); }; /* Zähler als neutrales Schild (Messwert) */
    const B = Bau(v, C, { teile: T1, welt: { x0: 14, y0: 0, x1: 86, y1: 96 }, Z, breit: .6, grund, hinter, vor, oben, ohneSchilder: () => Z.wasser || teil.length > 0 });
    v.zeiger(C.cv, { down: B.down });
    const wasserSchritt = dt => {
      if (Z.wasser) { spawnT += dt; while (spawnT > .06) { spawnT -= .06; if (teil.length < 220) teil.push({ r: RA.routen[Math.floor(Math.random() * RA.routen.length)], s: Math.random() * 2, v: 6 + Math.random() * 2 }); } }
      for (let i = teil.length - 1; i >= 0; i--) { const p = teil[i]; p.s += p.v * dt; if (p.s >= p.r.S[p.r.S.length - 1]) { teil.splice(i, 1);
        if (p.r.b) { const bl = p.r.b.bl, u = .25 + Math.random() * .65, m = bl.m(u), t = bl.tg(u), w = bl.hw(u) * (Math.random() * 1.6 - .8); dampf.push({ x: m[0] - t[1] * w, y: m[1] + t[0] * w, a: 0, dx: (Math.random() - .5) * 1.2 }); verdunstet++; } } }
      for (let i = dampf.length - 1; i >= 0; i--) { const d = dampf[i]; d.a += dt; d.y -= dt * 2.6; d.x += d.dx * dt + Math.sin(d.a * 3 + i) * dt * .6; if (d.a > 2.6) dampf.splice(i, 1); } };
    v.loop(dt => { Z.zeit += dt; wasserSchritt(dt); B.zeichne(dt); });
    v.regler.append(v.titel('Blütenpflanze (Raps)'), v.text('Tippe auf ein Pflanzenteil: Es wird vergrößert und erklärt. Die Zeichnung ist nicht maßstäblich.'),
      h('div', { class: 'reihe' }, v.knopf('💧 Wassertransport an/aus', () => { Z.wasser = !Z.wasser; L.toast(Z.wasser ? 'Wassertransport läuft – verfolge die blauen Wasserteilchen' : 'Wassertransport aus'); })), ...B.bedien());
    v.schritte([
      { text: '<b>Wurzel:</b> Tippe nacheinander auf <b>Hauptwurzel</b>, <b>Seitenwurzeln</b> und <b>Wurzelhaare</b> und lies die Infos.', ziel: 'Alle drei Wurzelteile antippen', pruef: () => ['hauptwurzel', 'seitenwurzeln', 'wurzelhaare'].every(k => B.S.gesehen.has(k)) },
      { text: '<b>Spross und Blatt:</b> Markiere Sprossachse, Knoten, Blattstiel, Blattspreite und Blattadern (antippen oder Kästchen in der Liste).', pruef: () => ['sprossachse', 'knoten', 'blattstiel', 'blattspreite', 'blattadern'].every(k => B.S.gesehen.has(k)) },
      { text: 'Zoome an die <b>Wurzelhaare</b> heran. Erkläre, warum eine Pflanze so viele feine Wurzelhaare hat.', pruef: () => B.S.gewaehlt && B.S.gewaehlt.id === 'wurzelhaare', tipp: 'Denke an die Fläche, über die Wasser aufgenommen werden kann.' },
      { text: 'Schalte den <b>💧 Wassertransport</b> ein. Beschreibe den Weg des Wassers mit den Fachbegriffen – von der Wurzel bis in die Luft.', ziel: 'Mindestens 25 Wasserteilchen verdunsten lassen', pruef: () => verdunstet >= 25 },
      { text: '<b>Quiz:</b> Finde 8 Pflanzenteile richtig.', pruef: () => B.S.richtig >= 8 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Grundorgan', 'Teile', 'Aufgaben'], [
      ['Wurzel', 'Hauptwurzel, Seitenwurzeln, Wurzelhaare', 'Verankerung im Boden; Aufnahme von Wasser und Mineralstoffen'],
      ['Sprossachse', 'Stängel mit Knoten und Internodien', 'trägt Blätter und Blüten; Transport von Wasser, Mineralstoffen und Zucker'],
      ['Blatt', 'Blattstiel, Blattspreite, Blattadern', 'Fotosynthese (Traubenzucker herstellen); Verdunstung von Wasser'],
      ['Blüte', 'Kelch-, Kron-, Staubblätter, Stempel', 'Fortpflanzung: Aus ihr entstehen Frucht und Samen']]),
      v.merke('Wasserweg:', `Wurzelhaare → Wurzel → Sprossachse → Blattstiel → Blattadern → Spaltöffnungen → Luft (Verdunstung). Bisher verdunstet: ${verdunstet} Wasserteilchen.`),
      v.merke('Merke:', 'Wurzel, Sprossachse und Blatt sind die Grundorgane der Blütenpflanze. Die Blüte ist ein gestauchter Spross mit umgewandelten Blättern.')]);
    v.intern = { B, Z, T: T1, verdunstet: () => verdunstet, setze: o => { if (o.wasser != null) Z.wasser = o.wasser; if (o.alle) T1.forEach(t => B.S.an.add(t.id)); if (o.wahl) B.waehle(T1.find(t => t.id === o.wahl)); if (o.quiz) B.neueFrage(); B.zeigeListe(); } };
  }
});

// =====================================================================
// 2  Blüte und Bestäubung (Kirschblüte im Längsschnitt), Blütendiagramme
// =====================================================================
const KB = (() => {
  const stiel = kurve([[50, 94], [50.5, 80], [50, 62]]);
  const aussen = kurve([[36, 47], [38.6, 53.4], [43.6, 59.6], [50, 62.6], [56.4, 59.6], [61.4, 53.4], [64, 47]]);
  const innenK = kurve([[37.9, 47.3], [40.3, 52.8], [44.8, 58.3], [50, 60.7], [55.2, 58.3], [59.7, 52.8], [62.1, 47.3]]);
  const staub = [];
  for (const sg of [-1, 1]) for (let k = 0; k < 8; k++) { const b = [50 + sg * (11.6 - k * .3), 47.4 + k * .05], e = [50 + sg * (22.5 - k * 2.05 - (k % 2) * .5), 31.6 - Math.sin(k / 7 * Math.PI) * 4.2 - (k % 3) * 1.1], q = [50 + sg * (14.6 - k * .95), (b[1] + e[1]) / 2 + 1.2], D = kurve([b, q, e], 6), n = D.length;
    const a = Math.atan2(D[n - 1][1] - D[n - 2][1], D[n - 1][0] - D[n - 2][0]); staub.push({ sg, b, e, D, Dk: D.slice(0, n - 2), a, m: [e[0] + Math.cos(a) * .5, e[1] + Math.sin(a) * .5] }); }
  const griffel = kurve([[50, 52.2], [50.1, 40], [50, 26.4]]), rohr = kurve([[50.4, 24.4], [50.2, 26.2], [50.05, 33], [50.05, 44], [50, 51.6], [49.6, 53.2], [50.05, 54.1], [50.3, 54.6]], 6);
  return { stiel, stielP: band(stiel, 2.3, 2.9), aussen, innenK, wand: aussen.concat(innenK.slice().reverse()),
    kelch: [blatt([36.8, 47.9], [29.8, 48.6], [24.6, 57.6], 5.4), blatt([63.2, 47.9], [70.2, 48.6], [75.4, 57.6], 5.4)],
    kroneH: [blatt([45.5, 46.2], [38, 32], [31.5, 16.5], 18, 'kron'), blatt([54.5, 46.2], [62, 32], [68.5, 16.5], 18, 'kron'), blatt([50, 46.4], [50.6, 31], [50, 13.5], 15, 'kron')],
    kroneV: [blatt([37.4, 46.6], [23.5, 43], [13.5, 27.5], 17.5, 'kron'), blatt([62.6, 46.6], [76.5, 43], [86.5, 27.5], 17.5, 'kron')],
    staub, griffel, griffelP: band(griffel, 1, .78), rohr, rohrS: strecke(rohr) };
})();
const NP = [[49.15, 24.75], [49.85, 24.45], [50.4, 24.4], [51.1, 24.55], [51.55, 24.95]];
const EI = [50.3, 55.3];
const fallen = (c, Z, sg, px, py) => { const w = Z.welk; if (!w) return; c.globalAlpha *= 1 - w; c.translate(sg * w * 6, w * w * 26); c.translate(px, py); c.rotate(sg * w * .7); c.translate(-px, -py); };
const kirschGeo = f => ({ R: lerp(4.4, 13.5, f), cy: lerp(56.2, 49.4, f) });
const kronblatt = (c, b, f, hinten) => { poly(c, b.umriss); const a = b.mitte[0], e = b.mitte[b.mitte.length - 1]; fuell(c, vl(c, a[0], a[1], e[0], e[1], '#f3b6c9', '#fff1f5', '#ffffff'), f);
  if (hinten) { c.fillStyle = 'rgba(120,100,140,.16)'; c.fill(); } c.strokeStyle = 'rgba(190,120,150,.55)'; c.lineWidth = .16; c.stroke();
  c.save(); poly(c, b.umriss); c.clip(); c.strokeStyle = 'rgba(236,160,190,.35)'; c.lineWidth = .1;
  for (let k = -3; k <= 3; k++) { c.beginPath(); for (let j = 0; j <= 12; j++) { const u = j / 12, p = b.m(u), t = b.tg(u), w = b.hw(u) * k / 3.6; if (j) c.lineTo(p[0] - t[1] * w, p[1] + t[0] * w); else c.moveTo(p[0] - t[1] * w, p[1] + t[0] * w); } c.stroke(); }
  c.restore(); };
const welkFarbe = (f, Z) => Z.welk ? mix(f, '#8a6a3a', Z.welk) : f;

const T2 = [
  { id: 'kelch', gruppe: 'Blütenhülle', name: 'Kelchblätter', farbe: '#16a34a', z: 2, grund: true, box: [23, 45, 39, 60], anker: KB.kelch[0].m(.6),
    info: 'grün; umhüllen und schützen die Blütenknospe. Die Kirschblüte hat 5 Kelchblätter, nach dem Aufblühen sind sie zurückgeschlagen.',
    tr: (x, y) => KB.kelch.some(b => drin(b.umriss, x, y)) ? 0 : minAbst(KB.kelch.map(b => b.umriss), x, y),
    mal: (c, f, Z) => KB.kelch.forEach((b, i) => { c.save(); fallen(c, Z, i ? 1 : -1, b.mitte[0][0], b.mitte[0][1]); malBlatt(c, b, f, welkFarbe('#95c94e', Z), '#3d6e1b'); c.restore(); }) },
  { id: 'krone', gruppe: 'Blütenhülle', name: 'Kronblätter', farbe: '#ec4899', z: 0, grund: true, box: [12, 25, 40, 48], anker: KB.kroneV[1].m(.6),
    info: 'weiß bis zartrosa und auffällig: Sie locken Insekten an. Die Kirschblüte hat 5 freie Kronblätter.',
    tr: (x, y) => KB.kroneV.concat(KB.kroneH).some(b => drin(b.umriss, x, y)) ? 0 : minAbst(KB.kroneV.map(b => b.umriss), x, y),
    mal: (c, f, Z) => { KB.kroneH.forEach((b, i) => { c.save(); fallen(c, Z, i === 2 ? .3 : i ? 1 : -1, 50, 46); kronblatt(c, b, f, true); c.restore(); }); KB.kroneV.forEach((b, i) => { c.save(); fallen(c, Z, i ? 1 : -1, b.mitte[0][0], b.mitte[0][1]); kronblatt(c, b, f, false); c.restore(); }); } },
  { id: 'staubfaden', gruppe: 'Staubblätter (männlich)', name: 'Staubfaden', farbe: '#a855f7', z: 3, fein: true, box: [55, 24, 72, 49], anker: KB.staub[11].D[5],
    info: 'Stiel des Staubblatts, trägt den Staubbeutel. Die Kirschblüte hat viele Staubblätter (etwa 20 bis 30).', tr: (x, y) => minAbst(KB.staub.map(s => s.Dk), x, y) - .4,
    mal: (c, f, Z) => KB.staub.forEach(s => { c.save(); fallen(c, Z, s.sg, s.b[0], s.b[1]); c.lineCap = 'round'; linie(c, s.D); c.strokeStyle = 'rgba(150,130,90,.6)'; c.lineWidth = .46; c.stroke(); c.strokeStyle = f || welkFarbe('#fdf6e3', Z); c.lineWidth = f ? .4 : .3; c.stroke(); c.restore(); }) },
  { id: 'staubbeutel', gruppe: 'Staubblätter (männlich)', name: 'Staubbeutel', farbe: '#f59e0b', z: 4, fein: true, zoom: 5, box: [26, 22, 45, 34], anker: KB.staub[2].m,
    info: 'enthält den Blütenstaub (Pollen). In den Pollenkörnern entstehen die männlichen Geschlechtszellen (Spermazellen).', tr: (x, y) => Math.min(...KB.staub.map(s => Math.hypot(x - s.m[0], y - s.m[1]))) - 1.2,
    mal: (c, f, Z) => KB.staub.forEach(s => { c.save(); fallen(c, Z, s.sg, s.b[0], s.b[1]); c.translate(s.e[0], s.e[1]); c.rotate(s.a); c.beginPath(); c.ellipse(.5, 0, 1.25, .78, 0, 0, 7); const g = c.createRadialGradient(.2, -.3, .1, .5, 0, 1.3); g.addColorStop(0, '#fef08a'); g.addColorStop(1, '#d97706'); fuell(c, g, f); c.strokeStyle = 'rgba(146,64,14,.7)'; c.lineWidth = .1; c.stroke(); c.beginPath(); c.moveTo(-.6, 0); c.lineTo(1.6, 0); c.stroke(); c.restore(); }) },
  { id: 'narbe', gruppe: 'Stempel (weiblich)', name: 'Narbe', farbe: '#ef4444', z: 7, fein: true, zoom: 6, box: [46, 22, 54, 29], anker: [51.4, 25.6],
    info: 'klebrige Oberfläche oben am Stempel: Hier bleiben die Pollenkörner haften.', tr: (x, y) => ellAbst(x, y, 50, 25.6, 1.9, 1.2),
    mal: (c, f, Z) => { const w = Z.welk; if (w > .25) { c.globalAlpha *= 1 - kl((w - .25) / .5); c.translate(0, (w - .25) * 20); } c.beginPath(); c.ellipse(50, 25.6, 1.75, 1.05, 0, 0, 7); const g = c.createRadialGradient(49.5, 25.1, .1, 50, 25.6, 1.9); g.addColorStop(0, '#f4f9a8'); g.addColorStop(1, welkFarbe('#9fb32c', Z)); fuell(c, g, f); c.strokeStyle = 'rgba(80,100,20,.7)'; c.lineWidth = .1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(48.6 + k * .35, 24.75 - Math.sin(k / 8 * Math.PI) * .25, .1, 0, 7); c.fill(); } } },
  { id: 'griffel', gruppe: 'Stempel (weiblich)', name: 'Griffel', farbe: '#3b82f6', z: 5.5, box: [47, 26, 53, 52], anker: [50.4, 34],
    info: 'verbindet Narbe und Fruchtknoten. Durch den Griffel wächst der Pollenschlauch nach unten.', tr: (x, y) => abstand(KB.griffel, x, y) - .6,
    mal: (c, f, Z) => { const w = Z.welk; if (w > .25) { c.globalAlpha *= 1 - kl((w - .25) / .5); c.translate(0, (w - .25) * 20); } poly(c, KB.griffelP); fuell(c, vl(c, 49.4, 0, 50.6, 0, welkFarbe('#b9d775', Z), '#f1f8d0', welkFarbe('#9fbe5c', Z)), f); c.strokeStyle = 'rgba(80,110,30,.6)'; c.lineWidth = .08; c.stroke(); } },
  { id: 'fruchtknoten', gruppe: 'Stempel (weiblich)', name: 'Fruchtknoten', farbe: '#14b8a6', z: 5, zoom: 4, box: [45, 51, 55, 61.5], anker: [47, 57],
    info: 'unterer, verdickter Teil des Stempels mit der Samenanlage. Aus ihm wird nach der Befruchtung die Frucht (Kirsche).', tr: (x, y) => ellAbst(x, y, 50, 56.2, 3.4, 4.4),
    mal: (c, f, Z) => { if (Z.frucht > .001) { const { R, cy } = kirschGeo(Z.frucht), rot = kl((Z.frucht - .25) / .6);
        c.beginPath(); c.ellipse(50, cy, R * .96, R, 0, 0, 7); const g = c.createRadialGradient(50 - R * .35, cy - R * .4, R * .1, 50, cy, R); g.addColorStop(0, mix('#c9e88f', '#f87171', rot)); g.addColorStop(1, mix('#4d8a22', '#7f1d1d', rot)); fuell(c, g, f);
        c.beginPath(); c.ellipse(50, cy, R * .88, R * .92, 0, 0, 7); const g2 = c.createRadialGradient(50, cy, R * .2, 50, cy, R); g2.addColorStop(0, mix('#eef7d8', '#fecaca', rot)); g2.addColorStop(1, mix('#b9dc8a', '#ef4444', rot)); c.fillStyle = g2; c.fill();
        c.beginPath(); c.ellipse(50, cy, R * .4, R * .5, 0, 0, 7); c.fillStyle = vl(c, 50, cy - R * .5, 50, cy + R * .5, '#f1e4c2', '#cdb383'); c.fill(); c.strokeStyle = 'rgba(120,90,50,.7)'; c.lineWidth = .12; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(50 - R * .5, cy - R * .55, R * .18, R * .1, -.6, 0, 7); c.fill(); return; }
      c.beginPath(); c.ellipse(50, 56.2, 3.4, 4.4, 0, 0, 7); const g = c.createRadialGradient(49, 55, .3, 50, 56.2, 4.6); g.addColorStop(0, '#b5e07a'); g.addColorStop(1, '#4d8a22'); fuell(c, g, f); c.strokeStyle = 'rgba(40,80,20,.7)'; c.lineWidth = .12; c.stroke();
      c.beginPath(); c.ellipse(50, 56.2, 2.2, 3.3, 0, 0, 7); c.fillStyle = vl(c, 50, 53, 50, 59.5, '#f3fadf', '#d8ecb0'); c.fill(); c.strokeStyle = 'rgba(60,100,30,.4)'; c.lineWidth = .08; c.stroke(); } },
  { id: 'samenanlage', gruppe: 'Stempel (weiblich)', name: 'Samenanlage', farbe: '#8b5cf6', z: 6, fein: true, zoom: 7, box: [48, 53.5, 53, 59.5], anker: [51.2, 57.8],
    info: 'liegt im Fruchtknoten und enthält die Eizelle (weibliche Geschlechtszelle). Nach der Befruchtung wird aus ihr der Samen. Bei der Kirsche entwickelt sich meist eine von zwei Samenanlagen.',
    tr: (x, y) => ellAbst(x, y, 50.35, 56.6, 1.25, 1.85),
    mal: (c, f, Z) => { if (Z.frucht > .001) { const { R, cy } = kirschGeo(Z.frucht); c.beginPath(); c.ellipse(50, cy, R * .23, R * .33, 0, 0, 7); const g = c.createRadialGradient(49.7, cy - R * .1, .1, 50, cy, R * .35); g.addColorStop(0, '#c08a55'); g.addColorStop(1, '#6b3f1d'); fuell(c, g, f); return; }
      c.strokeStyle = '#a3c26a'; c.lineWidth = .35; c.beginPath(); c.moveTo(52.2, 57.6); c.quadraticCurveTo(51.8, 57.4, 51.4, 57.1); c.stroke();
      c.beginPath(); c.ellipse(50.35, 56.6, 1.25, 1.85, 0, 0, 7); const g = c.createRadialGradient(50.1, 56.2, .1, 50.35, 56.6, 1.9); g.addColorStop(0, '#fffbeb'); g.addColorStop(1, '#ead9a8'); fuell(c, g, f); c.strokeStyle = 'rgba(140,110,60,.6)'; c.lineWidth = .07; c.stroke();
      c.beginPath(); c.ellipse(50.35, 56.75, .9, 1.45, 0, 0, 7); c.strokeStyle = 'rgba(160,130,80,.45)'; c.stroke();
      c.beginPath(); c.ellipse(50.35, 54.95, .14, .3, 0, 0, 7); c.fillStyle = '#e6f2c8'; c.fill(); /* Keimmund (Mikropyle): Lücke in den Hüllen, durch die der Pollenschlauch eindringt */
      c.beginPath(); c.arc(EI[0], EI[1], .33, 0, 7); c.fillStyle = Z.befr ? '#fb923c' : '#f9a8d4'; c.fill(); c.strokeStyle = Z.befr ? '#c2410c' : '#be185d'; c.lineWidth = .06; c.stroke(); c.fillStyle = Z.befr ? '#9a3412' : '#9d174d'; c.beginPath(); c.arc(EI[0], EI[1], .12, 0, 7); c.fill(); } },
  { id: 'becher', gruppe: 'Blütenachse', name: 'Blütenboden (Blütenbecher)', farbe: '#eab308', z: 1, grund: true, box: [35, 45, 65, 63], anker: [61.3, 52.5],
    info: 'Bei der Kirsche ist der Blütenboden becherförmig. Auf seinem Rand sitzen Kelch-, Kron- und Staubblätter. Innen bildet er süßen Nektar, der Insekten anlockt.',
    tr: (x, y) => drin(KB.wand, x, y) || drin(KB.innenK, x, y) ? 0 : abstand(KB.aussen, x, y),
    mal: (c, f, Z) => { fallen(c, Z, 0, 50, 55); poly(c, KB.innenK); const g = c.createRadialGradient(50, 52, .5, 50, 54, 13); g.addColorStop(0, '#eef4b0'); g.addColorStop(1, '#9fb84a'); c.fillStyle = g; c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; [[44.5, 56.5, .7], [55.6, 56.2, .6], [47, 58.8, .5], [53.4, 58.9, .45]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * .6, 0, 0, 7); c.fill(); });
      poly(c, KB.wand); fuell(c, vl(c, 0, 46, 0, 63, '#dbe99a', '#8fae3a'), f); c.strokeStyle = 'rgba(60,90,20,.65)'; c.lineWidth = .15; c.stroke(); } },
  { id: 'stiel', gruppe: 'Blütenachse', name: 'Blütenstiel', farbe: '#65a30d', z: -1, box: [46, 62, 54, 94], anker: [49.3, 82], seite: 'l',
    info: 'verbindet die Blüte mit dem Zweig. Später hängt an ihm die Kirsche.', tr: (x, y) => abstand(KB.stiel, x, y) - 1.2,
    mal: (c, f) => { poly(c, KB.stielP); fuell(c, vl(c, 48.4, 0, 51.6, 0, '#3f7d22', '#9bd06a', '#356b1c'), f); c.strokeStyle = 'rgba(30,70,20,.6)'; c.lineWidth = .1; c.stroke(); } }
];
const PH = [
  ['Die Biene bringt Pollen', 'Auf der Suche nach Nektar besucht die Biene viele Kirschblüten. In ihrem Pelz trägt sie Pollen einer anderen Kirschblüte. Streift sie die Narbe, bleiben Pollenkörner daran hängen.'],
  ['Pollenkorn auf der Narbe', 'Die Pollenkörner haften auf der klebrigen Narbe. Die Übertragung von Pollen auf die Narbe heißt Bestäubung – hier Fremdbestäubung durch ein Insekt.'],
  ['Der Pollenschlauch wächst', 'Ein Pollenkorn keimt: Es bildet einen Pollenschlauch, der durch den Griffel bis zur Samenanlage im Fruchtknoten wächst. An seiner Spitze liegen zwei Spermazellen.'],
  ['Befruchtung der Eizelle', 'Der Pollenschlauch öffnet sich an der Samenanlage. Der Kern einer Spermazelle verschmilzt mit dem Kern der Eizelle – das ist die Befruchtung. Aus der befruchteten Eizelle entwickelt sich der Embryo.'],
  ['Frucht und Samen entstehen', 'Kronblätter, Staubblätter, Griffel und Kelch welken und fallen ab. Der Fruchtknoten wächst zur Frucht heran (Kirsche mit Fruchtfleisch und hartem Steinkern). Aus der Samenanlage wird der Samen.']];
const biene = (c, x, y, gr, dir, rot, zeit, pollen) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir * gr / 10, gr / 10);
  const fl = Math.abs(Math.sin(zeit * 55));
  for (const [wx, wl] of [[-.4, 4.4], [.7, 3.4]]) { c.save(); c.translate(wx, -1.6); c.scale(1, .45 + fl * .55); c.rotate(-.55); c.beginPath(); c.ellipse(-wl * .45, -wl * .3, wl * .62, wl * .34, 0, 0, 7); const g = c.createLinearGradient(0, -wl, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(186,230,253,.45)'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(71,85,105,.7)'; c.lineWidth = .12; c.stroke(); c.restore(); }
  c.strokeStyle = '#1c1917'; c.lineWidth = .28; c.lineCap = 'round';
  [[-1, 1.2, -2.4, 3.2], [.3, 1.5, -.2, 3.6], [1.4, 1.2, 2.4, 3.2]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3] - .6); c.lineTo(q[2] - .5, q[3]); c.stroke(); });
  c.beginPath(); c.arc(-2.3, 2.6, .75, 0, 7); const pg = c.createRadialGradient(-2.5, 2.4, .1, -2.3, 2.6, .8); pg.addColorStop(0, '#fde047'); pg.addColorStop(1, '#ea8a0c'); c.fillStyle = pg; c.fill();
  c.save(); c.beginPath(); c.ellipse(-3.3, .4, 3.4, 2.25, -.12, 0, 7); const ab = c.createRadialGradient(-3, -.4, .3, -3.3, .4, 3.6); ab.addColorStop(0, '#fcd34d'); ab.addColorStop(1, '#b45309'); c.fillStyle = ab; c.fill(); c.clip();
  c.fillStyle = 'rgba(41,24,10,.88)'; for (const sx of [-2.2, -3.8, -5.4]) { c.beginPath(); c.ellipse(sx, .4, .45, 2.6, -.12, 0, 7); c.fill(); } c.restore();
  c.strokeStyle = 'rgba(80,50,20,.6)'; c.lineWidth = .1; c.beginPath(); c.ellipse(-3.3, .4, 3.4, 2.25, -.12, 0, 7); c.stroke();
  c.beginPath(); c.arc(.6, -.2, 2, 0, 7); const th = c.createRadialGradient(.2, -.8, .2, .6, -.2, 2.2); th.addColorStop(0, '#d6a54a'); th.addColorStop(1, '#5b3a12'); c.fillStyle = th; c.fill();
  c.strokeStyle = 'rgba(214,165,74,.8)'; c.lineWidth = .1; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; c.beginPath(); c.moveTo(.6 + Math.cos(a) * 1.8, -.2 + Math.sin(a) * 1.8); c.lineTo(.6 + Math.cos(a) * 2.35, -.2 + Math.sin(a) * 2.35); c.stroke(); }
  c.beginPath(); c.ellipse(3.1, .3, 1.4, 1.6, 0, 0, 7); c.fillStyle = '#292524'; c.fill(); c.beginPath(); c.ellipse(3.3, -.2, .7, 1, 0, 0, 7); c.fillStyle = '#0c0a09'; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(3.1, -.6, .22, 0, 7); c.fill();
  c.strokeStyle = '#1c1917'; c.lineWidth = .18; c.beginPath(); c.moveTo(3.6, -1.1); c.quadraticCurveTo(4.6, -2.6, 5.8, -2.8); c.moveTo(3.2, -1.2); c.quadraticCurveTo(3.9, -2.8, 5, -3.3); c.stroke();
  if (pollen) { c.fillStyle = '#facc15'; [[-.2, .8], [1.2, .6], [-1.4, -.6], [-3.6, -1.2], [-4.6, 1.4], [.4, -1.5], [-2.6, 1.6]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], .22, 0, 7); c.fill(); }); }
  c.restore(); };
const pollenKorn = (c, x, y, r) => { c.save(); c.translate(x, y); c.strokeStyle = '#b45309'; c.lineWidth = r * .12; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); c.lineTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28); c.stroke(); }
  c.beginPath(); c.arc(0, 0, r, 0, 7); const g = c.createRadialGradient(-r * .35, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, '#fef9c3'); g.addColorStop(1, '#f59e0b'); c.fillStyle = g; c.fill(); c.lineWidth = r * .1; c.stroke(); c.restore(); };

// Blütendiagramme
const FAM = {
  kreuz: { name: 'Kreuzblütler', bsp: 'Raps, Senf, Kohl, Hirtentäschel', soll: { kelch: 4, krone: 4, staub: 6, frucht: 2 }, formel: '✱ K4 C4 A2+4 G(2)', farbe: '#facc15', sym: 'radiär (strahlig)', verw: { frucht: true },
    steck: 'Vier Kelchblätter. Vier Kronblätter, die über Kreuz stehen. Zwei kurze und vier lange Staubblätter. Ein Fruchtknoten aus zwei verwachsenen Fruchtblättern mit einer dünnen Scheidewand (daraus wird die Schote).' },
  schmetterling: { name: 'Schmetterlingsblütler', bsp: 'Erbse, Bohne, Lupine, Klee', soll: { kelch: 5, krone: 5, staub: 10, frucht: 1 }, formel: '↓ K(5) C1+2+(2) A(9)+1 G1', farbe: '#a78bfa', sym: 'zygomorph (spiegelsymmetrisch)', verw: { kelch: true, staubFrei: 0, kiel: 2 }, off: { kelch: .5, krone: 0, staub: 0 },
    steck: 'Kelch aus fünf verwachsenen Kelchblättern (das einzelne Kelchblatt liegt unten). Krone: oben eine große Fahne, seitlich zwei Flügel, unten das Schiffchen aus zwei verwachsenen Kronblättern. Im Schiffchen liegen zehn Staubblätter (neun zu einer Röhre verwachsen, eines oben frei) und ein Fruchtblatt (daraus wird die Hülse).' },
  rosen: { name: 'Rosengewächse', bsp: 'Kirsche, Pflaume, Apfel, Erdbeere', soll: { kelch: 5, krone: 5, staub: 20, frucht: 1 }, viele: true, formel: '✱ K5 C5 A∞ G1 (Kirsche)', farbe: '#fbcfe8', sym: 'radiär (strahlig)', verw: {},
    steck: 'Kirschblüte: fünf Kelchblätter, fünf freie Kronblätter, sehr viele Staubblätter (etwa 20 bis 30) und ein Fruchtblatt (daraus wird die Steinfrucht). Für „viele“ genügen im Diagramm mindestens 10 Staubblätter.' },
  lippen: { name: 'Lippenblütler', bsp: 'Taubnessel, Salbei, Minze, Thymian', soll: { kelch: 5, krone: 5, staub: 4, frucht: 2 }, formel: '↓ K(5) C(5) A4 G(2)', farbe: '#e879f9', sym: 'zygomorph (spiegelsymmetrisch)', verw: { kelch: true, krone: true, frucht: true },
    steck: 'Taubnessel: Kelch aus fünf verwachsenen Kelchblättern. Krone aus fünf verwachsenen Kronblättern: Oberlippe (2) und Unterlippe (3). Vier Staubblätter unter der Oberlippe (zwei lange, zwei kurze). Fruchtknoten aus zwei verwachsenen Fruchtblättern, in vier Teile geteilt (daraus werden vier Nüsschen).' }
};
const RINGE = [['kelch', 'Kelch'], ['krone', 'Krone'], ['staub', 'Staubblätter'], ['frucht', 'Fruchtknoten']];
const RRAD = { kelch: .92, krone: .72, staub: .5, frucht: 0 }, OFF = { kelch: 0, krone: .5, staub: .5, frucht: 0 };
const PAL = [['kelch', 'Kelchblatt'], ['krone', 'Kronblatt'], ['staub', 'Staubblatt'], ['frucht', 'Fruchtblatt']];
const symbol = (c, typ, x, y, a, u, farbeK) => { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2);
  if (typ === 'kelch' || typ === 'krone') { const w = u * (typ === 'kelch' ? 1.05 : 1.25), hh = u * (typ === 'kelch' ? .62 : .52);
    c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -hh * 2.1, w, 0); c.quadraticCurveTo(0, -hh * .7, -w, 0); c.closePath();
    const g = c.createLinearGradient(0, -hh * 1.2, 0, 0); if (typ === 'kelch') { g.addColorStop(0, '#3f7d1f'); g.addColorStop(1, '#8cc552'); } else { g.addColorStop(0, farbeK); g.addColorStop(1, '#ffffff'); }
    c.fillStyle = g; c.fill(); c.strokeStyle = typ === 'kelch' ? '#2d5a14' : 'rgba(90,60,90,.75)'; c.lineWidth = 1.4; c.stroke();
    if (typ === 'kelch') { c.beginPath(); c.moveTo(0, -hh * 1.04); c.lineTo(0, -hh * 1.5); c.stroke(); } }
  else if (typ === 'staub') { for (const sx of [-1, 1]) for (const sy of [0, 1]) { const ex = sx * u * .3, ey = -u * .2 + sy * u * .38; c.beginPath(); c.ellipse(ex, ey, u * .26, u * .2, 0, 0, 7); const g = c.createRadialGradient(ex - u * .06, ey - u * .06, 1, ex, ey, u * .3); g.addColorStop(0, '#fef08a'); g.addColorStop(1, '#d97706'); c.fillStyle = g; c.fill(); c.strokeStyle = '#92400e'; c.lineWidth = 1; c.stroke(); }
    c.strokeStyle = '#92400e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -u * .45); c.lineTo(0, u * .45); c.stroke(); }
  else { c.beginPath(); c.moveTo(0, u * .55); c.arc(0, u * .55, u * 1.05, -Math.PI / 2 - .55, -Math.PI / 2 + .55); c.closePath(); const g = c.createLinearGradient(0, -u * .5, 0, u * .55); g.addColorStop(0, '#a3d977'); g.addColorStop(1, '#4d8a22'); c.fillStyle = g; c.fill(); c.strokeStyle = '#2d5a14'; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.arc(0, -u * .1, u * .16, 0, 7); c.fillStyle = '#fffbeb'; c.fill(); c.stroke(); }
  c.restore(); };
const fruchtknotenSym = (c, x, y, r, n, fam) => { c.save(); c.translate(x, y);
  if (n === 2 && (fam === 'kreuz' || fam === 'lippen')) { /* Kreuzblütler: Fruchtblätter seitlich, dünne (falsche) Scheidewand senkrecht, Samenanlagen oben und unten. Lippenblütler: Fruchtblätter oben/unten, zusätzlich geteilt → 4 Klausen */
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = vl(c, 0, -r, 0, r, '#a3d977', '#4d8a22'); c.fill(); c.strokeStyle = '#2d5a14'; c.lineWidth = 1.6; c.stroke();
    if (fam === 'kreuz') { c.lineWidth = 1.4; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.setLineDash([]); for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(sx * r * .2, sy * r * .6, r * .13, 0, 7); c.fillStyle = '#fffbeb'; c.fill(); c.lineWidth = 1; c.stroke(); } }
    else { c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(sx * r * .45, sy * r * .45, r * .14, 0, 7); c.fillStyle = '#fffbeb'; c.fill(); c.stroke(); } }
    c.restore(); return; }
  if (n === 1) { c.beginPath(); c.ellipse(0, 0, r * .62, r * .82, 0, 0, 7); c.fillStyle = vl(c, 0, -r, 0, r, '#a3d977', '#4d8a22'); c.fill(); c.strokeStyle = '#2d5a14'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.ellipse(0, 0, r * .36, r * .55, 0, 0, 7); c.fillStyle = '#e8f5c8'; c.fill(); c.stroke(); c.beginPath(); c.arc(0, -r * .1, r * .16, 0, 7); c.fillStyle = '#fffbeb'; c.fill(); c.stroke(); }
  else { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = vl(c, 0, -r, 0, r, '#a3d977', '#4d8a22'); c.fill(); c.strokeStyle = '#2d5a14'; c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / n; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; c.beginPath(); c.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .14, 0, 7); c.fillStyle = '#fffbeb'; c.fill(); c.lineWidth = 1; c.stroke(); } }
  c.restore(); };
const kbl = (c, a, d, len, br, fill, rand) => { c.save(); c.rotate(a); c.translate(d, 0); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .25, -br, len * .85, -br * 1.15, len, 0); c.bezierCurveTo(len * .85, br * 1.15, len * .25, br, 0, 0); c.fillStyle = fill; c.fill(); c.strokeStyle = rand; c.lineWidth = 1; c.stroke(); c.restore(); };
const staubPunkt = (c, a, r, f = '#f59e0b') => { const x = Math.cos(a) * r, y = Math.sin(a) * r; c.strokeStyle = 'rgba(160,140,90,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(x, y); c.stroke(); c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(2, r * .14), 0, 7); c.fill(); c.strokeStyle = 'rgba(120,60,10,.7)'; c.stroke(); };
const aufsicht = (c, x, y, r, fam) => { const F = FAM[fam], gr = vl(c, 0, -r, 0, r, '#7fbf4a', '#3f7d1f'), gR = 'rgba(40,80,20,.75)', kf = vl(c, 0, -r, 0, r, '#ffffff', F.farbe), kR = 'rgba(110,70,90,.55)', PI = Math.PI;
  c.save(); c.translate(x, y);
  if (fam === 'kreuz') { for (let i = 0; i < 4; i++) kbl(c, -PI / 2 + i * PI / 2, r * .1, r * .62, r * .16, gr, gR); for (let i = 0; i < 4; i++) kbl(c, -PI / 4 + i * PI / 2, r * .08, r * .95, r * .34, kf, kR);
    [-PI / 2 - .35, -PI / 2 + .35, PI / 2 - .35, PI / 2 + .35].forEach(a => staubPunkt(c, a, r * .27)); [0, PI].forEach(a => staubPunkt(c, a, r * .17)); }
  else if (fam === 'rosen') { for (let i = 0; i < 5; i++) kbl(c, -PI / 2 + i * 2 * PI / 5, r * .1, r * .7, r * .2, gr, gR); for (let i = 0; i < 5; i++) kbl(c, -PI / 2 + PI / 5 + i * 2 * PI / 5, r * .05, r * .95, r * .5, kf, kR); for (let i = 0; i < 22; i++) staubPunkt(c, i / 22 * 2 * PI, r * (.27 + (i % 2) * .06)); }
  else if (fam === 'schmetterling') { kbl(c, PI / 2 - 1.05, r * .05, r * .78, r * .3, kf, kR); kbl(c, PI / 2 + 1.05, r * .05, r * .78, r * .3, kf, kR); kbl(c, PI / 2, r * .05, r * .72, r * .22, vl(c, 0, 0, 0, r, '#ddd6fe', '#7c3aed'), kR); kbl(c, -PI / 2, r * .05, r * .95, r * .62, kf, kR);
    for (let i = 0; i < 5; i++) kbl(c, PI / 2 + i * 2 * PI / 5, r * .08, r * .2, r * .07, gr, gR); }
  else { kbl(c, PI / 2, r * .1, r * .9, r * .38, kf, kR); kbl(c, PI / 2 - .95, r * .1, r * .52, r * .2, kf, kR); kbl(c, PI / 2 + .95, r * .1, r * .52, r * .2, kf, kR); kbl(c, -PI / 2, r * .1, r * .78, r * .42, kf, kR);
    [[-.18, .5], [.18, .5], [-.42, .4], [.42, .4]].forEach(([d, rr]) => staubPunkt(c, -PI / 2 + d, r * rr, '#4c1d95')); for (let i = 0; i < 5; i++) kbl(c, -PI / 2 + i * 2 * PI / 5, r * .1, r * .18, r * .06, gr, gR); }
  c.beginPath(); c.arc(0, 0, r * .08, 0, 7); c.fillStyle = '#65a30d'; c.fill(); c.restore(); };

L.versuch({ id: 'bluete', fach: 'biologie', bereich: 'Pflanzen', icon: '🌸', titel: 'Blüte und Bestäubung', jg: '5–7',
  kurz: 'Kirschblüte im Längsschnitt: Kelch-, Kron-, Staubblätter und Stempel erkunden; Bestäubung und Befruchtung in 5 Phasen abspielen; Blütendiagramme von vier Pflanzenfamilien legen.',
  start(v) {
    setTimeout(() => v.regler.prepend(L.zeichnungKnopf(v, [['Prunus_longitudinal_half_cut_flower_ovary_style_stamens_hypanthium.svg.png', 'Kirschblüte im Längsschnitt'], ['Mature_flower_diagram.svg.png', 'Blüte (englisch beschriftet)']])), 0); // freie Fachzeichnungen (grafiken/quellen.js)
    const C = v.canvas(), c = C.ctx, Z = { zeit: 0, welk: 0, frucht: 0, befr: false };
    let modus = 'bau';
    const A = { ph: 1, p: 0, spielt: false, auto: false, gesehen: new Set() };
    const leer = () => ({ kelch: [], krone: [], staub: [], frucht: [] });
    const D = { fam: 'kreuz', ringe: leer(), zieh: null, formel: false, geloest: new Set(), geholfen: new Set(), status: null };
    const kameraPhase = () => { const { ph, p } = A; if (ph === 2) return { x: 50.3, y: 24.9, z: 6 }; if (ph === 3) return { x: 50.2, y: lerp(27, 52, ease(p)), z: 2.8 }; if (ph === 4) return { x: 50.35, y: 55.1, z: 8 }; if (ph === 1) return { x: 50, y: 46.5, z: .92 }; return { x: 50, y: 52.5, z: 1 }; }; /* Phase 1 etwas tiefer, damit die Biene unter der Infotafel bleibt */
    const bienePos = p => { if (p < .5) { const q = ease(p / .5); return { x: lerp(140, 53.6, q) + Math.sin(q * 9) * 2 * (1 - q), y: lerp(30, 21.2, q) + Math.sin(q * 14) * 1.5 * (1 - q), rot: .1, dir: -1 }; }
      if (p < .85) return { x: 53.6 + Math.sin(p * 30) * .25, y: 21.2 + Math.sin(p * 40) * .15, rot: .18 + Math.sin(p * 18) * .04, dir: -1 }; const q = ease((p - .85) / .15); return { x: lerp(53.6, -40, q), y: lerp(21.2, 26, q) - Math.sin(q * Math.PI) * 5, rot: -.15, dir: -1 }; };
    const pollenZahl = () => A.ph === 1 ? Math.ceil(kl((A.p - .62) / .2) * 5) : A.ph <= 4 ? 5 : 0;
    const grund = (c2, G) => { const { W, H } = G; M.schemaFlaeche(c2, W, H, { ton: 'bio' }); /* Labor-Look T3 (früher Petrol-Verlauf mit Bokeh-Lichtern) */
    };
    const vor = c2 => { if (modus !== 'ablauf') return; const n = pollenZahl();
      for (let i = 0; i < n; i++) pollenKorn(c2, NP[i][0], NP[i][1], .3);
      if (A.ph === 2) { const r = .55 + Math.sin(Z.zeit * 5) * .08; c2.strokeStyle = '#dc2626'; c2.lineWidth = .08; c2.beginPath(); c2.arc(NP[2][0], NP[2][1], r, 0, 7); c2.stroke(); }
      const lf = A.ph === 3 ? ease(A.p) : A.ph === 4 ? 1 : 0;
      if (lf > 0) { const Lg = KB.rohrS[KB.rohrS.length - 1] * lf, P = []; for (let i = 0; i < KB.rohr.length && KB.rohrS[i] <= Lg; i++) P.push(KB.rohr[i]); const tip = punktBei(KB.rohr, KB.rohrS, Lg); P.push(tip);
        if (P.length > 1) { c2.lineCap = 'round'; linie(c2, P); c2.strokeStyle = 'rgba(217,119,6,.8)'; c2.lineWidth = .3; c2.stroke(); c2.strokeStyle = '#fef3c7'; c2.lineWidth = .2; c2.stroke(); }
        const sp = (x, y) => { c2.beginPath(); c2.ellipse(x, y, .1, .07, 0, 0, 7); c2.fillStyle = '#6d28d9'; c2.fill(); };
        if (A.ph === 3) { sp(tip[0], tip[1] - .18); sp(tip[0] - .05, tip[1] - .38); }
        else { const q = ease(A.p / .55); if (A.p < .55) sp(lerp(tip[0], EI[0], q), lerp(tip[1] - .1, EI[1], q)); sp(tip[0] - .05, tip[1] - .3);
          if (A.p > .5 && A.p < .9) { const r = .3 + (A.p - .5) * 3; c2.strokeStyle = `rgba(250,204,21,${1 - (A.p - .5) / .4})`; c2.lineWidth = .1; c2.beginPath(); c2.arc(EI[0], EI[1], r, 0, 7); c2.stroke(); } } }
      if (A.ph === 1) { const b = bienePos(A.p); biene(c2, b.x, b.y, 12, b.dir, b.rot, Z.zeit, true); } };
    const oben = (c2, G, Z2, fs) => { if (modus !== 'ablauf') return; const P = PH[A.ph - 1], w = Math.min(660, G.W * .64), pt = (x, y) => [G.ox + x * G.s, G.oy + y * G.s];
      const hh = infoBox(c2, (G.W - w) / 2, 12, w, `Phase ${A.ph} von 5: ${P[0]}`, P[1], '#f59e0b', fs, false), mk = (x, y, dx, dy, t) => { const q = pt(x, y); if (q[0] > 0 && q[0] < G.W && q[1] > 0 && q[1] < G.H) marke(c2, q[0], q[1], q[0] + dx, L.clamp(q[1] + dy, hh + 30, G.H - 20), t, fs); };
      if (A.ph === 1) { const b = bienePos(A.p); mk(b.x - 1, b.y + 1, -140, -30, 'Biene mit Pollen'); if (A.p > .6) mk(51.2, 25.5, 160, 40, 'Narbe'); }
      if (A.ph === 2) { mk(NP[2][0], NP[2][1], 150, -40, 'Pollenkorn'); mk(51.5, 26.2, 120, 60, 'Narbe (klebrig)'); }
      if (A.ph === 3) { const tip = punktBei(KB.rohr, KB.rohrS, KB.rohrS[KB.rohrS.length - 1] * ease(A.p)); mk(tip[0], tip[1], -150, -20, 'Pollenschlauch'); mk(50.45, lerp(30, 46, ease(A.p)), 140, 0, 'Griffel'); if (A.p > .7) mk(52.8, 57, 130, 30, 'Fruchtknoten'); }
      if (A.ph === 4) { mk(EI[0] + .3, EI[1], 150, 20, A.p > .6 ? 'befruchtete Eizelle' : 'Eizelle'); mk(50.1, 53.6, -140, -40, 'Pollenschlauch'); mk(51.5, 57.6, 130, 70, 'Samenanlage'); if (A.p < .55) mk(50.25, 54.6, -150, 40, 'Spermazelle'); }
      if (A.ph === 5 && Z.frucht > .85) { const { R, cy } = kirschGeo(Z.frucht); mk(50 + R * .7, cy - R * .2, 120, -30, 'Fruchtfleisch'); mk(50 + R * .32, cy + R * .3, 140, 50, 'Steinkern'); mk(50 - R * .1, cy, -160, 0, 'Samen'); mk(50 - R * .85, cy + R * .35, -120, 40, 'Fruchthaut'); }
      const bw = Math.min(360, G.W * .4), bx = (G.W - bw) / 2, by = G.H - 26; for (let i = 0; i < 5; i++) { const x0 = bx + i * bw / 5; c2.fillStyle = 'rgba(15,23,42,.25)'; L.rr(c2, x0 + 2, by, bw / 5 - 4, 10, 5); c2.fill(); const f = i + 1 < A.ph ? 1 : i + 1 === A.ph ? A.p : 0; if (f > 0) { c2.fillStyle = '#f59e0b'; L.rr(c2, x0 + 2, by, (bw / 5 - 4) * f, 10, 5); c2.fill(); } } };
    const B = Bau(v, C, { teile: T2, welt: { x0: 8, y0: 10, x1: 92, y1: 95 }, Z, breit: .6, grund, vor, oben, kamera: () => modus === 'ablauf' ? kameraPhase() : null });
    // --- Blütendiagramm ---
    const dGeo = () => { const W = C.w, H = C.h, R = Math.min(W * .24, H * .37); return { W, H, R, u: R * .13, cx: W * .42, cy: H * .56, pu: Math.min(R * .15, W * .04), px: W * .08, py: i => H * (.28 + i * .17) }; };
    const zone = (G, x, y) => { const d = Math.hypot(x - G.cx, y - G.cy) / G.R; return d < .34 ? 'frucht' : d < .61 ? 'staub' : d < .82 ? 'krone' : d < 1.1 ? 'kelch' : null; };
    const offset = rk => { const F = FAM[D.fam]; return F.off && F.off[rk] != null ? F.off[rk] : OFF[rk]; }; /* Lage im Kreis: z. B. Schmetterlingsblütler mit Fahne oben, einzelnem Kelchblatt unten */
    const lagen = G => { const out = [];
      for (const [rk] of RINGE) { const A2 = D.ringe[rk], n = A2.length;
        if (rk === 'frucht') { const alleF = A2.every(t => t === 'frucht'); A2.forEach((typ, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, n), r = alleF ? 0 : G.R * .17; out.push({ rk, i, typ, a, x: G.cx + Math.cos(a) * r, y: G.cy + Math.sin(a) * r, komp: alleF }); }); continue; }
        A2.forEach((typ, i) => { const a = -Math.PI / 2 + (i + offset(rk)) * 2 * Math.PI / n, r = RRAD[rk] * G.R; out.push({ rk, i, typ, a, x: G.cx + Math.cos(a) * r, y: G.cy + Math.sin(a) * r }); }); }
      return out; };
    const dDown = p => { const G = dGeo(); for (let i = 0; i < 4; i++) if (Math.hypot(p.x - G.px, p.y - G.py(i)) < G.pu * 1.8) { D.zieh = { typ: PAL[i][0], x: p.x, y: p.y }; return; }
      let best = null, bd = G.u * 1.3; for (const q of lagen(G)) { const d = q.komp ? (Math.hypot(p.x - G.cx, p.y - G.cy) < G.R * .3 ? 0 : 1e9) : Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = q; } }
      if (best) { D.ringe[best.rk].splice(best.i, 1); D.zieh = { typ: best.typ, x: p.x, y: p.y }; D.formel = false; D.status = null; } };
    const dUp = p => { if (!D.zieh) return; const z = zone(dGeo(), p.x, p.y); if (z && D.ringe[z].length < 30) { D.ringe[z].push(D.zieh.typ); D.formel = false; D.status = null; } D.zieh = null; v.aktualisiere(); };
    const pruefen = () => { const F = FAM[D.fam], er = []; let alles = true;
      for (const [rk, name] of RINGE) { const L2 = D.ringe[rk], ft = L2.filter(t => t !== rk).length, n = L2.length - ft, soll = F.soll[rk], ok = !ft && (rk === 'staub' && F.viele ? n >= 10 : n === soll);
        if (!ok) alles = false; er.push(name + (ok ? ' ✔' : ft ? ' ✖ (falsches Organ)' : n < (F.viele && rk === 'staub' ? 10 : soll) ? ' ✖ (zu wenige)' : ' ✖ (zu viele)')); }
      D.status = { ok: alles, text: er.join(' · ') }; if (alles) { D.formel = true; if (!D.geholfen.has(D.fam)) D.geloest.add(D.fam); L.toast('✔ Richtig! Blütendiagramm der ' + F.name + ' gelöst.', 3500); } else L.toast(er.join(' · '), 4500); };
    const loesung = () => { const S2 = FAM[D.fam].soll; D.ringe = { kelch: Array(S2.kelch).fill('kelch'), krone: Array(S2.krone).fill('krone'), staub: Array(S2.staub).fill('staub'), frucht: Array(S2.frucht).fill('frucht') }; D.geholfen.add(D.fam); D.formel = true; D.status = null; };
    const dZeichnen = () => { const G = dGeo(), { W, H, R, cx, cy, u } = G, dk = L.dunkel(), F = FAM[D.fam], fs = L.clamp(Math.min(W, H) / 46, 12, 19), tf = M.farbe('text'), PI = Math.PI;
      c.clearRect(0, 0, W, H); M.schemaFlaeche(c, W, H, { ton: 'bio' });
      const zf = { kelch: 'rgba(74,140,40,.08)', krone: 'rgba(236,72,153,.07)', staub: 'rgba(245,158,11,.09)', frucht: 'rgba(74,140,40,.1)' }, gr = { kelch: [.82, 1.1], krone: [.61, .82], staub: [.34, .61], frucht: [0, .34] };
      for (const [rk] of RINGE) { c.beginPath(); c.arc(cx, cy, gr[rk][1] * R, 0, 2 * PI); c.closePath(); if (gr[rk][0]) { c.moveTo(cx + gr[rk][0] * R, cy); c.arc(cx, cy, gr[rk][0] * R, 0, 2 * PI, true); c.closePath(); } c.fillStyle = zf[rk]; c.fill('evenodd'); }
      c.setLineDash([6, 6]); c.strokeStyle = dk ? 'rgba(226,232,240,.3)' : 'rgba(30,41,59,.25)'; c.lineWidth = 1.2; for (const r of [1.1, .82, .61, .34]) { c.beginPath(); c.arc(cx, cy, r * R, 0, 7); c.stroke(); } c.setLineDash([]);
      c.font = `600 ${Math.max(12, fs * .75)}px ${FONT}`; c.textAlign = 'center'; c.fillStyle = dk ? 'rgba(226,232,240,.65)' : 'rgba(30,41,59,.55)'; [['Kelch', 1.1], ['Krone', .82], ['Staubblätter', .61], ['Fruchtknoten', .34]].forEach(([t, r]) => c.fillText(t, cx, cy + r * R + fs * .9));
      c.fillStyle = tf; c.beginPath(); c.arc(cx, cy - 1.2 * R, 5, 0, 7); c.fill(); c.font = `${Math.max(12, fs * .7)}px ${FONT}`; c.fillText('Sprossachse', cx, cy - 1.2 * R - 9);
      const Ls = lagen(G);
      if (D.formel) { c.strokeStyle = dk ? 'rgba(226,232,240,.6)' : 'rgba(30,41,59,.55)'; c.lineWidth = 3; const bogen = (rk, n, ohne, nur) => { const r = RRAD[rk] * R, st = 2 * PI / n; for (let i = 0; i < n; i++) { if (ohne != null && (i === ohne || i === (ohne + n - 1) % n)) continue; if (nur != null && i !== nur) continue; const a = -PI / 2 + (i + offset(rk)) * st; c.beginPath(); c.arc(cx, cy, r + u * (rk === 'staub' ? .5 : .9), a + st * .15, a + st * .85); c.stroke(); } };
        if (F.verw.kelch) bogen('kelch', F.soll.kelch); if (F.verw.krone) bogen('krone', F.soll.krone); if (F.verw.kiel != null) bogen('krone', F.soll.krone, null, F.verw.kiel); if (F.verw.staubFrei != null) bogen('staub', F.soll.staub, F.verw.staubFrei); }
      const komp = Ls.filter(q => q.komp); if (komp.length) fruchtknotenSym(c, cx, cy, R * .2, komp.length, D.fam);
      Ls.filter(q => !q.komp).forEach(q => { const klein = D.fam === 'kreuz' && q.rk === 'staub' && q.typ === 'staub' && Math.abs(Math.sin(q.a)) < .2, fahne = D.fam === 'schmetterling' && q.rk === 'krone' && q.typ === 'krone' && Math.abs(q.a + PI / 2) < .2; symbol(c, q.typ, q.x, q.y, q.a, u * (klein ? .75 : fahne ? 1.4 : 1), F.farbe); });
      M.karte(c, G.px - G.pu * 2, G.py(0) - G.pu * 1.9, G.pu * 4, G.py(3) - G.py(0) + G.pu * 3.8, { streifen: false }); /* Vorrat als Karte */
      PAL.forEach(([typ, name], i) => { const y = G.py(i) - G.pu * .25; if (typ === 'frucht') symbol(c, 'frucht', G.px, y + G.pu * .2, -PI / 2, G.pu * .9, F.farbe); else symbol(c, typ, G.px, y + G.pu * .35, -PI / 2, G.pu, F.farbe); c.fillStyle = tf; c.font = `600 ${Math.max(12, fs * .72)}px ${FONT}`; c.textAlign = 'center'; c.fillText(name, G.px, G.py(i) + G.pu * 1.35); });
      c.font = `${fs * .85}px ${FONT}`; c.textAlign = 'left'; c.fillStyle = tf; umbrechen(c, 'Ziehe die Symbole in die passenden Kreise. Zum Entfernen ein Symbol aus dem Diagramm herausziehen.', W * .55).forEach((z, i) => c.fillText(z, 16, 16 + fs * (1 + i * 1.2)));
      const px = W * .71, pw = W * .27; let y = H * .07; M.karte(c, px, y, pw, H * .88, { streifen: false }); /* Steckbrief als Karte */
      y += fs * 1.6; c.fillStyle = tf; c.font = `700 ${fs * 1.15}px ${FONT}`; c.fillText(F.name, px + 14, y); y += fs * 1.3; c.font = `${fs * .8}px ${FONT}`; c.fillStyle = M.farbe('muted'); c.fillText('z. B. ' + F.bsp, px + 14, y);
      const ar = Math.min(pw * .36, H * .15); aufsicht(c, px + pw / 2, y + ar + fs * .8, ar, D.fam); y += ar * 2 + fs * 1.8; c.font = `italic ${Math.max(12, fs * .72)}px ${FONT}`; c.textAlign = 'center'; c.fillText('Blüte von oben (vereinfacht)', px + pw / 2, y); c.textAlign = 'left';
      c.font = `${fs * .82}px ${FONT}`; c.fillStyle = tf; umbrechen(c, F.steck, pw - 28).forEach(z => { y += fs * 1.12; c.fillText(z, px + 14, y); });
      if (D.formel) { y += fs * 1.2; c.fillStyle = 'rgba(22,163,74,.15)'; L.rr(c, px + 10, y, pw - 20, fs * 4.6, 10); c.fill(); c.fillStyle = dk ? '#86efac' : '#166534'; c.font = `700 ${fs * .9}px ${FONT}`; c.fillText('Blütenformel:', px + 18, y + fs * 1.3); c.fillText(F.formel, px + 18, y + fs * 2.5); c.font = `${Math.max(12, fs * .72)}px ${FONT}`; c.fillText(F.sym + ' · ( ) = verwachsen', px + 18, y + fs * 3.7); }
      if (D.status && !D.status.ok) { y += fs * (D.formel ? 5.6 : 1.6); c.fillStyle = dk ? '#fca5a5' : '#b91c1c'; c.font = `600 ${Math.max(12, fs * .78)}px ${FONT}`; umbrechen(c, D.status.text, pw - 28).forEach(z => { c.fillText(z, px + 14, y); y += fs * 1.1; }); }
      if (D.zieh) { const zz = zone(G, D.zieh.x, D.zieh.y); c.globalAlpha = .85; if (D.zieh.typ === 'frucht') symbol(c, 'frucht', D.zieh.x, D.zieh.y, -PI / 2, u, F.farbe); else symbol(c, D.zieh.typ, D.zieh.x, D.zieh.y, zz && zz !== 'frucht' ? Math.atan2(D.zieh.y - cy, D.zieh.x - cx) : -PI / 2, u, F.farbe); c.globalAlpha = 1; } };
    v.zeiger(C.cv, { down: p => { if (modus === 'bau') B.down(p); else if (modus === 'diagramm') dDown(p); }, move: p => { if (modus === 'diagramm' && D.zieh) { D.zieh.x = p.x; D.zieh.y = p.y; } }, up: p => { if (modus === 'diagramm') dUp(p); } });
    // --- Ablauf ---
    const zustand = () => { if (modus !== 'ablauf') { Z.welk = 0; Z.frucht = 0; Z.befr = false; return; } Z.welk = A.ph === 5 ? ease(A.p / .5) : 0; Z.frucht = A.ph === 5 ? ease((A.p - .2) / .8) : 0; Z.befr = A.ph === 5 || (A.ph === 4 && A.p > .55); };
    const phasenEl = h('div', {});
    const phasenListe = () => { phasenEl.innerHTML = ''; PH.forEach((P, i) => phasenEl.append(h('div', { style: 'margin:5px 0;cursor:pointer;' + (A.ph === i + 1 ? 'font-weight:700' : 'opacity:.8'), onclick: () => { A.ph = i + 1; A.p = 0; A.spielt = true; A.auto = false; phasenListe(); } }, (A.gesehen.has(i + 1) ? '✔ ' : A.ph === i + 1 ? '▶ ' : '○ ') + (i + 1) + '  ' + P[0]))); };
    let altPh = 0;
    v.loop(dt => { Z.zeit += dt;
      if (modus === 'ablauf' && A.spielt) { A.p += dt / 6.5; if (A.p >= 1) { A.gesehen.add(A.ph); if (A.auto && A.ph < 5) { A.ph++; A.p = 0; } else { A.p = 1; A.spielt = false; } phasenListe(); v.aktualisiere(); } }
      if (altPh !== A.ph) { altPh = A.ph; phasenListe(); }
      zustand(); if (modus === 'diagramm') dZeichnen(); else B.zeichne(dt); });
    const bereich = h('div', {});
    const baue = () => { bereich.innerHTML = '';
      if (modus === 'bau') bereich.append(v.text('Kirschblüte im Längsschnitt (etwa 5-fach vergrößert). Tippe auf einen Blütenteil.'), ...B.bedien());
      else if (modus === 'ablauf') { phasenListe(); bereich.append(h('div', { class: 'reihe' }, v.knopf('▶ / ⏸ Abspielen', () => { if (A.ph === 5 && A.p >= 1) { A.ph = 1; A.p = 0; } A.auto = true; A.spielt = !A.spielt; }), v.knopf('⏮ Von vorn', () => { A.ph = 1; A.p = 0; A.spielt = false; phasenListe(); })),
        h('div', { class: 'reihe' }, v.knopf('◀ Phase zurück', () => { A.ph = Math.max(1, A.ph - 1); A.p = 0; A.spielt = true; A.auto = false; phasenListe(); }), v.knopf('Phase vor ▶', () => { if (!A.spielt && A.p === 0) A.spielt = true; else { A.ph = Math.min(5, A.ph + 1); A.p = 0; A.spielt = true; } A.auto = false; phasenListe(); })),
        v.titel('Phasen (antippen zum Abspielen)'), phasenEl, v.text('Achte auf den Unterschied: Bestäubung (Pollen auf der Narbe) und Befruchtung (Verschmelzung der Zellkerne).')); }
      else bereich.append(v.text('Pflanzenfamilie:'), v.wahl(Object.entries(FAM).map(([k, F]) => [k, F.name]), D.fam, w => { D.fam = w; D.ringe = leer(); D.formel = false; D.status = null; }),
        h('div', { class: 'reihe' }, v.knopf('✔ Prüfen', pruefen), v.knopf('💡 Lösung', loesung), v.knopf('🗑 Leeren', () => { D.ringe = leer(); D.formel = false; D.status = null; })),
        v.text('Ein Blütendiagramm zeigt die Blüte wie von oben im Querschnitt: außen der Kelch, dann Krone und Staubblätter, in der Mitte der Fruchtknoten.')); };
    const setzeModus = w => { modus = w; B.S.aus = w !== 'bau'; if (w !== 'bau') { B.S.quiz = null; B.waehle(null); } if (w === 'ablauf') { A.ph = 1; A.p = 0; A.spielt = false; A.auto = false; } baue(); };
    v.regler.append(v.titel('Ansicht'), v.wahl([['bau', '🌸 Bau der Blüte'], ['ablauf', '🐝 Bestäubung und Befruchtung'], ['diagramm', '⭕ Blütendiagramm']], modus, setzeModus), bereich);
    baue();
    v.schritte([
      { text: '<b>Bau der Blüte:</b> Tippe alle Blütenteile an. Ordne sie zu: Blütenhülle, männliche und weibliche Blütenteile.', ziel: 'Mindestens 8 Teile antippen', pruef: () => B.S.gesehen.size >= 8 },
      { text: '<b>Quiz:</b> Schalte das Quiz ein und finde 6 Blütenteile richtig.', pruef: () => B.S.richtig >= 6 },
      { text: 'Wechsle zu <b>🐝 Bestäubung und Befruchtung</b> und spiele alle 5 Phasen ab. Erkläre den Unterschied zwischen Bestäubung und Befruchtung.', ziel: 'Alle 5 Phasen ansehen', pruef: () => [1, 2, 3, 4, 5].every(k => A.gesehen.has(k)) },
      { text: 'Wechsle zum <b>⭕ Blütendiagramm</b>. Lege das Diagramm der <b>Kreuzblütler</b> (Raps) und prüfe es.', ziel: 'Ohne Lösungshilfe richtig legen', pruef: () => D.geloest.has('kreuz'), tipp: 'Lies den Steckbrief rechts und zähle in der Abbildung. Für Kreuzblütler gilt 4 – 4 – 6 – 2.' },
      { text: 'Lege noch ein weiteres Blütendiagramm (z. B. Rosengewächse mit der Kirsche). Vergleiche: Was ist gleich, was ist verschieden?', ziel: 'Eine zweite Familie richtig legen', pruef: () => D.geloest.size >= 2 }]);
    v.live = true;
    v.auswertung(() => [v.tabelle(['Blütenteil', 'Kirschblüte', 'Aufgabe'], [['Kelchblätter', '5', 'schützen die Knospe'], ['Kronblätter', '5', 'locken Insekten an'], ['Staubblätter (Staubfaden + Staubbeutel)', 'viele (20–30)', 'bilden Pollen – männlich'], ['Stempel (Narbe, Griffel, Fruchtknoten)', '1', 'nimmt Pollen auf; Samenanlage mit Eizelle – weiblich']]),
      v.tabelle(['Familie', 'Beispiel', 'Blütenformel', 'gelegt'], Object.entries(FAM).map(([k, F]) => [F.name, F.bsp.split(',')[0], F.formel, D.geloest.has(k) ? '✔' : D.geholfen.has(k) ? 'mit Lösung' : '–'])),
      v.merke('Bestäubung ≠ Befruchtung:', 'Bestäubung = Pollen gelangt auf die Narbe. Befruchtung = eine Spermazelle verschmilzt in der Samenanlage mit der Eizelle. Danach wird der Fruchtknoten zur Frucht und die Samenanlage zum Samen.')]);
    v.intern = { B, A, D, Z, T: T2, setze: o => { if (o.modus) setzeModus(o.modus); if (o.ph) { A.ph = o.ph; A.p = o.p != null ? o.p : 0; } if (o.fam) { D.fam = o.fam; D.ringe = leer(); } if (o.loesung) loesung(); if (o.pruefen) pruefen(); if (o.alle) T2.forEach(t => B.S.an.add(t.id)); if (o.wahl) B.waehle(T2.find(t => t.id === o.wahl)); B.zeigeListe(); },
      ziehe: (typ, x, y) => { D.zieh = { typ, x, y }; dUp({ x, y }); }, dGeo };
  }
});

// =====================================================================
// 3  Samen und Keimung (Gartenbohne, epigäische Keimung)
// =====================================================================
/* Bohnensamen: nierenförmig, die eingebuchtete Seite (mit dem Nabel) liegt unten */
const bohne = (cx, cy, rx, ry, tiefe = .3) => { const P = []; for (let k = 0; k < 96; k++) { const a = k / 96 * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
    let x = Math.sign(co) * Math.pow(Math.abs(co), .82), y = Math.sign(si) * Math.pow(Math.abs(si), .92); if (si > 0) y -= tiefe * si * Math.exp(-co * co / .16); else y *= 1 + .06 * Math.exp(-co * co / .3);
    P.push([cx + x * rx, cy + y * ry]); } return P; };
const BO = (() => {
  const aussen = bohne(25, 34, 15.5, 9.2), offen = bohne(68, 34, 21.5, 13), kb = bohne(68, 34.15, 20.3, 12.05);
  /* Keimling am Nabel (Einbuchtung): Keimwurzel zeigt zum Keimmund nach außen, Keimstängel kurz, Keimknospe (zwei gefaltete Laubblätter) liegt nach innen auf dem Keimblatt */
  const kw = kurve([[66.45, 43.05], [65.55, 41.85], [65.3, 40.4]], 6), ks = kurve([[65.3, 40.4], [65.6, 39.35], [66.9, 38.6]], 5);
  return { aussen, offen, kb, kw, ks, kwP: band(kw, .75, 2.5), ksP: band(ks, 2.5, 2.1), kn: [blatt([66.8, 38.7], [70.2, 34.4], [74.6, 31.7], 4.3), blatt([67.1, 39], [71.3, 37], [75.9, 35.5], 3.7)] };
})();
const T3 = [
  { id: 'samenschale', gruppe: 'Samen', name: 'Samenschale', farbe: '#a16207', z: 0, grund: true, box: [8, 23, 42, 45], anker: [13, 30.5],
    info: 'dünne, feste Hülle des Samens. Sie schützt den Keimling vor Austrocknung, Verletzung und Fäulnis. Beim Quellen wird sie weich und reißt auf.',
    tr: (x, y) => drin(BO.aussen, x, y) || (drin(BO.offen, x, y) && !drin(BO.kb, x, y)) ? 0 : Math.min(abstand(BO.aussen, x, y), abstand(BO.offen, x, y)),
    mal: (c, f) => { M.schatten(c, 25.5, 42.6, 31, 2.2, .3); M.schatten(c, 68.5, 46.8, 43, 3, .3);
      poly(c, BO.aussen); const g = c.createRadialGradient(20, 29, 1, 25.5, 34.5, 17); g.addColorStop(0, '#fffdf7'); g.addColorStop(.55, '#f4ead3'); g.addColorStop(.85, '#e2d0aa'); g.addColorStop(1, '#c9b083'); fuell(c, g, f); c.strokeStyle = 'rgba(120,90,50,.65)'; c.lineWidth = .2; c.stroke();
      c.save(); poly(c, BO.aussen); c.clip(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(19, 28.6, 6.5, 1.6, -.22, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,120,70,.16)'; c.lineWidth = .12;
        for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(25 - 2 - k * 2.2, 40.2 - k * .2); c.quadraticCurveTo(25, 39.6 - (k + 1) * 2.7, 25 + 2 + k * 2.2, 40.2 - k * .2); c.stroke(); }
        const sg = c.createLinearGradient(0, 37, 0, 41); sg.addColorStop(0, 'rgba(120,90,50,0)'); sg.addColorStop(1, 'rgba(120,90,50,.18)'); c.fillStyle = sg; c.fillRect(8, 37, 34, 5); c.restore();
      poly(c, BO.offen); fuell(c, vl(c, 47, 21, 89, 47, '#f6edd8', '#d2bc93'), f); c.strokeStyle = 'rgba(120,90,50,.65)'; c.lineWidth = .2; c.stroke(); } },
  { id: 'nabel', gruppe: 'Samen', name: 'Nabel', farbe: '#78350f', z: 1, fein: true, zoom: 5, box: [19, 37.8, 31, 42.8], anker: [25, 39.95], seite: 'l',
    info: 'Hier war der Samen über den Nabelstrang mit der Hülse verbunden. Direkt daneben liegt der Keimmund. Durch ihn dringt beim Quellen zuerst Wasser ein, und dort wächst die Keimwurzel heraus. Der Keimling liegt innen genau an dieser Stelle.', tr: (x, y) => Math.min(ellAbst(x, y, 25, 39.95, 2.8, 1.1), ellAbst(x, y, 68, 42.75, 2, .9)),
    mal: (c, f) => { for (const [x, y, r] of [[25, 39.95, 2.5], [68, 42.75, 1.7]]) { c.beginPath(); c.ellipse(x, y, r, r * .3, 0, 0, 7); fuell(c, vl(c, 0, y - .7, 0, y + .7, '#ffffff', '#efe6d0'), f); c.strokeStyle = '#8a6a3d'; c.lineWidth = .16; c.stroke(); c.beginPath(); c.moveTo(x - r * .7, y); c.lineTo(x + r * .7, y); c.strokeStyle = 'rgba(138,106,61,.6)'; c.lineWidth = .09; c.stroke(); }
      c.fillStyle = '#6b4f2a'; c.beginPath(); c.arc(21.8, 40.2, .22, 0, 7); c.fill(); c.strokeStyle = 'rgba(138,106,61,.45)'; c.lineWidth = .12; c.beginPath(); c.moveTo(27.6, 40.1); c.quadraticCurveTo(29.5, 39.6, 31, 39.3); c.stroke(); } },
  { id: 'keimblatt', gruppe: 'Keimling (Embryo)', name: 'Keimblätter', farbe: '#22c55e', z: 2, grund: true, box: [47, 21, 89, 47], anker: [81, 29],
    info: 'Die zwei dicken Keimblätter speichern Nährstoffe (vor allem Stärke und Eiweiß). Von ihnen lebt der Keimling, bis seine grünen Laubblätter selbst Fotosynthese betreiben. Die Bohne ist zweikeimblättrig: Hier siehst du die Innenseite eines Keimblatts.',
    tr: (x, y) => drin(BO.kb, x, y) ? 0 : abstand(BO.kb, x, y),
    mal: (c, f) => { poly(c, BO.kb); const g = c.createRadialGradient(73, 28.5, 1, 68, 34, 22); g.addColorStop(0, '#fffdf2'); g.addColorStop(.55, '#f5ebcb'); g.addColorStop(1, '#dcc895'); fuell(c, g, f); c.strokeStyle = 'rgba(140,110,60,.55)'; c.lineWidth = .18; c.stroke();
      c.save(); poly(c, BO.kb); c.clip(); c.strokeStyle = 'rgba(200,175,120,.28)'; c.lineWidth = .14; for (const [a, l] of [[-.45, 13], [-.95, 11], [-1.6, 9], [-2.25, 11], [-2.7, 13]]) { c.beginPath(); c.moveTo(68.7, 39); c.quadraticCurveTo(68.7 + Math.cos(a) * l * .5, 39 + Math.sin(a) * l * .45, 68.7 + Math.cos(a) * l * 1.15, 39 + Math.sin(a) * l * .8); c.stroke(); }
        const r = L.zufall(5); c.fillStyle = 'rgba(190,160,100,.12)'; for (let k = 0; k < 120; k++) { c.beginPath(); c.arc(48 + r() * 40, 21 + r() * 26, .15 + r() * .18, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(75, 27.2, 7.5, 2, -.18, 0, 7); c.fill(); c.restore(); } },
  { id: 'keimwurzel', gruppe: 'Keimling (Embryo)', name: 'Keimwurzel', farbe: '#ef4444', z: 3, fein: true, zoom: 4, box: [62.5, 39, 69, 45], anker: [65.75, 42],
    info: 'wächst bei der Keimung als Erstes aus dem Samen und wird zur Hauptwurzel. Ihre Spitze zeigt zum Keimmund neben dem Nabel. Sie wächst immer nach unten, zur Erdanziehung hin.', tr: (x, y) => drin(BO.kwP, x, y) ? 0 : abstand(BO.kw, x, y) - 1,
    mal: (c, f) => { poly(c, BO.kwP); fuell(c, vl(c, 64.5, 41, 66.8, 41.5, '#e9d9a6', '#fbf3d2', '#e3cd8e'), f); c.strokeStyle = 'rgba(130,100,50,.75)'; c.lineWidth = .12; c.stroke();
      c.save(); poly(c, BO.kwP); c.clip(); c.fillStyle = 'rgba(170,130,60,.35)'; c.beginPath(); c.arc(66.3, 42.85, .75, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .14; linie(c, BO.kw.map(p => [p[0] - .3, p[1]])); c.stroke(); c.restore(); } },
  { id: 'keimstaengel', gruppe: 'Keimling (Embryo)', name: 'Keimstängel', farbe: '#3b82f6', z: 3, fein: true, zoom: 4.5, box: [63.5, 37, 69, 41.5], anker: [65.5, 39.4],
    info: 'verbindet Keimwurzel und Keimknospe. Bei der Gartenbohne streckt er sich bei der Keimung als Haken und zieht die Keimblätter aus der Erde.', tr: (x, y) => abstand(BO.ks, x, y) - 1,
    mal: (c, f) => { const P = BO.ksP, n = P.length / 2, gk = vl(c, 64.4, 39.5, 66.6, 40, '#e9dcab', '#f8efcc', '#e6d59e'); /* Band mit abgerundetem Übergang zur Keimwurzel */
      poly(c, P); fuell(c, gk, f); c.beginPath(); c.arc(65.3, 40.4, 1.25, 0, 7); fuell(c, gk, f);
      c.strokeStyle = 'rgba(130,100,50,.75)'; c.lineWidth = .12; linie(c, P.slice(0, n)); c.stroke(); linie(c, P.slice(n)); c.stroke(); c.beginPath(); c.arc(65.3, 40.4, 1.25, Math.PI * .45, Math.PI * 1.3); c.stroke(); } },
  { id: 'keimknospe', gruppe: 'Keimling (Embryo)', name: 'Keimknospe', farbe: '#a855f7', z: 4, fein: true, zoom: 4, box: [65.5, 30.5, 77.5, 40.5], anker: [73.2, 33.4],
    info: 'die ersten, noch gefalteten Laubblätter mit der Sprossspitze. Sie liegen nach innen auf dem Keimblatt. Aus der Keimknospe wächst der Spross mit den Laubblättern.', tr: (x, y) => BO.kn.some(b => drin(b.umriss, x, y)) ? 0 : minAbst(BO.kn.map(b => b.umriss), x, y),
    mal: (c, f) => BO.kn.slice().reverse().forEach(b => { malBlatt(c, b, f, '#fdf9e4', '#e2d48e', 'rgba(140,120,55,.7)'); c.strokeStyle = 'rgba(165,140,65,.55)'; /* im ungekeimten Samen blass gelblich-weiß – grün werden die Blätter erst im Licht */ c.lineWidth = .1; linie(c, b.mitte); c.stroke(); c.lineWidth = .06; b.adern.forEach(A => { linie(c, A); c.stroke(); }); }) }
];
const stadium = (K, tag) => {
  if (!K.w) return 'Trockene Erde: Der Samen nimmt kein Wasser auf. Er bleibt hart und klein – keine Quellung, keine Keimung.';
  if (tag < 2) return 'Quellung: Der Samen nimmt Wasser auf, wird größer und die Samenschale wird weich.';
  if (!K.l) return tag < 6 ? 'Der Samen ist gequollen. Unter Wasser fehlt ihm aber Sauerstoff zum Atmen.' : 'Ohne Sauerstoff keimt der Samen nicht – er beginnt zu faulen.';
  if (!K.a) return 'Der Samen ist gequollen. Bei 4 °C ist es aber zu kalt: Er keimt nicht.';
  const g = tag - 2;
  if (g < 1) return 'Die Samenschale platzt am Nabel auf.';
  if (g < 3) return 'Die Keimwurzel wächst aus dem Samen – immer nach unten.';
  if (g < 5.8) return 'Seitenwurzeln und Wurzelhaare bilden sich. Der Keimstängel wächst als Haken nach oben.';
  if (g < 7.4) return 'Der hakenförmige Keimstängel durchbricht die Erde und zieht die Keimblätter heraus.';
  if (g < 10) return K.li ? 'Die Keimblätter werden grün und öffnen sich, die ersten Laubblätter entfalten sich.' : 'Im Dunkeln wächst der Keimstängel sehr lang und dünn; Keimblätter und Laubblätter bleiben gelblich und klein.';
  return K.li ? 'Die Keimblätter schrumpfen, ihre Nährstoffe sind verbraucht. Die grünen Laubblätter stellen nun selbst Nährstoffe her (Fotosynthese).' : 'Die Bohne ist im Dunkeln gekeimt, der Keimling ist aber vergeilt (lang, dünn, gelb). Ohne Licht ist keine Fotosynthese möglich.';
};
const beobachtung = K => K.w && K.a && K.l ? (K.li ? 'normaler, grüner Keimling' : 'gekeimt, aber vergeilt (lang, dünn, gelb)') : !K.w ? 'keine Quellung, keine Keimung' : !K.l ? 'gequollen, dann fault der Samen' : 'gequollen, keine Keimung';
const keimling = (c, K, tag, zeit) => {
  const ok = K.w && K.a && K.l, g = ok ? Math.max(0, tag - 2) : 0, dk = !K.li;
  const q = K.w ? 1 + .4 * ease(tag / 1.8) : .93, faul = K.w && !K.l ? kl((tag - 5) / 5) : 0;
  const B = [35, 56.6], R = [B[0] - 1.2 * q, B[1] + 1.5 * q];
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (g > .35) { const rl = Math.min(17, (g - .35) * 2.7), P = kurve([R, [R[0] - .9, R[1] + rl * .32], [R[0] - .35, R[1] + rl * .68], [R[0] + .15, R[1] + rl]], 6), S = strecke(P), Lg = S[S.length - 1];
    const n = Math.floor(kl((g - 3) / 6) * 9);
    for (let i = 0; i < n; i++) { const p = punktBei(P, S, Lg * (.16 + i * .075 + Math.sin(i * 7.3) * .02)), sg = [1, -1, -1, 1, -1, 1, 1, -1, 1][i], l = Math.min(5.5 * (.65 + .35 * Math.abs(Math.sin(i * 2.9))), (g - 3 - i * .55) * 1.4), w = .5 + .35 * Math.abs(Math.sin(i * 4.1)); if (l <= .1) continue;
      c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[0] + sg * l * .4, p[1] + l * .05, p[0] + sg * l * w, p[1] + l * .3, p[0] + sg * l * (w + .15), p[1] + l * (.55 + .2 * Math.sin(i))); c.strokeStyle = '#e9dcb8'; c.lineWidth = .3; c.stroke(); }
    if (g > 1.4) { c.beginPath(); for (let s2 = Lg * .5; s2 < Lg * .9; s2 += .3) { const p = punktBei(P, S, s2), p2 = punktBei(P, S, s2 + .2), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy) || 1; for (const sg of [1, -1]) { c.moveTo(p[0], p[1]); c.lineTo(p[0] - dy / l * sg * .75, p[1] + dx / l * sg * .75); } } c.strokeStyle = 'rgba(250,246,232,.8)'; c.lineWidth = .07; c.stroke(); }
    poly(c, band(P, 1, .32)); c.fillStyle = vl(c, R[0] - 1, 0, R[0] + 1, 0, '#e2d3a8', '#fbf6e6', '#d6c493'); c.fill(); c.strokeStyle = 'rgba(120,95,50,.6)'; c.lineWidth = .1; c.stroke(); }
  const hk = ok ? ease((g - 2.4) / 4) : 0, st = ok ? ease((g - 6.4) / 1.6) : 0, gr = ok ? kl((g - 6.4) / 5.6) : 0, Hm = dk ? 22 : 11;
  const E0 = [B[0] + .9, B[1] - .3], T = [R[0] + .3, 46 - Hm * gr], ys = (R[1] + E0[1]) / 2, ap = lerp(B[1] - .6, 46.8, hk), yc = (ap - .25 * ys) / .75;
  const c1 = [lerp(R[0] - 2.2, R[0] + .1, st), lerp(yc, lerp(R[1], T[1], .33), st)], c2 = [lerp(E0[0] + 2.4, T[0], st), lerp(yc, lerp(R[1], T[1], .7), st)], E = [lerp(E0[0], T[0], st), lerp(E0[1], T[1], st)];
  const gruen = kl((g - 6) / 2.5), stF = dk ? mix('#efe6c4', '#ece3a6', gruen) : mix('#efe6c4', '#7fb446', gruen);
  if (hk > .02) { c.beginPath(); c.moveTo(R[0], R[1]); c.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], E[0], E[1]); c.strokeStyle = 'rgba(110,90,45,.7)'; c.lineWidth = 1.15; c.stroke(); c.strokeStyle = stF; c.lineWidth = .9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .25; c.stroke(); }
  const sx = 3.3 * q, sy = 2.15 * q, schale = mix(K.w ? '#efe2c2' : '#e3d5b2', '#6f5c40', faul);
  if (st < .03) { c.save(); c.translate(B[0], B[1]); c.rotate(.12); poly(c, bohne(0, 0, sx, sy)); const gg = c.createRadialGradient(-sx * .35, -sy * .4, .2, 0, 0, sx * 1.1); gg.addColorStop(0, faul ? mix('#fffaf0', '#8a775a', faul) : '#fffaf0'); gg.addColorStop(1, schale); c.fillStyle = gg; c.fill(); c.strokeStyle = 'rgba(110,85,50,.7)'; c.lineWidth = .14; c.stroke();
    if (!K.w) { c.strokeStyle = 'rgba(120,95,60,.45)'; c.lineWidth = .08; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(0, 0, sx * (.3 + k * .15), sy * (.25 + k * .12), 0, 3.6, 5.6); c.stroke(); } }
    if (g > .3) { c.strokeStyle = 'rgba(90,60,30,.8)'; c.lineWidth = .12; c.beginPath(); c.moveTo(-sx * .5, sy * .7); c.lineTo(-sx * .1, sy * .25); c.lineTo(sx * .3, sy * .5); c.stroke(); }
    c.restore(); }
  else { c.save(); c.translate(B[0] + 1, B[1] + .6); c.rotate(.35); c.beginPath(); c.ellipse(0, 0, sx * .75, sy * .45, 0, Math.PI * .1, Math.PI * 1.05); c.quadraticCurveTo(-sx * .3, sy * .05, sx * .55, sy * .25); c.closePath(); c.fillStyle = 'rgba(232,218,184,.85)'; c.fill(); c.strokeStyle = 'rgba(140,110,60,.6)'; c.lineWidth = .1; c.stroke(); c.restore();
    const dx = E[0] - c2[0], dy = E[1] - c2[1], ta = (dx || dy) ? Math.atan2(dy, dx) : -Math.PI / 2, fk = q * .85 * (1 - .4 * kl((g - 10) / 4)), sp = st * .95, kbF = dk ? mix('#f2e6bf', '#e8d877', gruen) : mix('#f2e6bf', '#79ad44', gruen);
    c.save(); c.translate(E[0], E[1]); c.rotate(ta + Math.PI / 2);
    for (const sg of [-1, 1]) { c.save(); c.rotate(sg * (.12 + sp)); c.beginPath(); c.ellipse(sg * .25, -1.9 * fk, 1.25 * fk, 2.2 * fk, 0, 0, 7); const g2 = c.createRadialGradient(sg * .1, -2.4 * fk, .1, sg * .25, -1.9 * fk, 2.4 * fk); g2.addColorStop(0, '#fffbe8'); g2.addColorStop(1, kbF); c.fillStyle = g2; c.fill(); c.strokeStyle = 'rgba(90,80,40,.6)'; c.lineWidth = .1; c.stroke(); c.restore(); }
    const op = ok ? kl((g - 7.4) / 3) : 0;
    if (op > 0) { const el = (.8 + op * 2) * (dk ? 1.7 : 1), ls = 6.2 * op * (dk ? .42 : 1); c.strokeStyle = stF; c.lineWidth = .45; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -el); c.stroke();
      for (const sg of [-1, 1]) { const ang = lerp(.12, 1.05, op) * sg + Math.sin(zeit * 1.2) * .03, tip = [Math.sin(ang) * ls, -el - Math.cos(ang) * ls], ctrl = [Math.sin(ang * .7) * ls * .55 + sg * .4, -el - Math.cos(ang * .7) * ls * .6], bl = blatt([0, -el], ctrl, tip, ls * .78);
        malBlatt(c, bl, null, dk ? '#f1e79a' : '#79c04f', dk ? '#d6c860' : '#2f7a2a'); c.strokeStyle = dk ? 'rgba(200,180,80,.6)' : 'rgba(210,240,180,.7)'; c.lineWidth = .1; linie(c, bl.mitte); c.stroke(); } }
    c.restore(); }
  if (faul > .2) for (let i = 0; i < 6; i++) { const y = B[1] - ((zeit * 2 + i * 1.7) % 14); if (y < 42) continue; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .1; c.beginPath(); c.arc(B[0] + Math.sin(i * 2.3) * 2, y, .35, 0, 7); c.stroke(); }
};
const KEIM_DEKO = (() => { const r = L.zufall(9), st = []; for (let i = 0; i < 70; i++) st.push([20 + r() * 30, 48.5 + r() * 27, .2 + r() * .6, r()]); return st; })();
const keimSzene = (c, W, H, K, tag, zeit, fs) => {
  const s = Math.min(W / 100, H / 80), ox = (W - 100 * s) / 2, oy = (H - 80 * s) / 2, dk = L.dunkel(), X = x => ox + x * s, Y = y => oy + y * s;
  if (!K.a) { c.fillStyle = dk ? vl(c, 0, 0, 0, H, '#1c3550', '#122339') : vl(c, 0, 0, 0, H, '#e0f2fe', '#bfdbfe'); c.fillRect(0, 0, W, H); c.fillStyle = dk ? 'rgba(186,215,240,.35)' : 'rgba(255,255,255,.75)'; [8, 40].forEach(y => c.fillRect(0, Y(y), W, Math.max(4, s * .8))); c.fillStyle = dk ? 'rgba(220,235,250,.5)' : 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 137) % W, (i * 71) % H, 1.5, 0, 7); c.fill(); } }
  else { c.fillStyle = dk ? vl(c, 0, 0, 0, H, '#2b2621', '#1c1915') : vl(c, 0, 0, 0, H, '#f6ecd9', '#e6d4b6'); c.fillRect(0, 0, W, H); /* dunkles Design: Raumwand dunkel, das Fenster zeigt weiter Tageslicht */
    c.fillStyle = vl(c, 0, Y(4), 0, Y(34), '#93c5fd', '#e0f2fe'); c.fillRect(X(2), Y(4), 30 * s, 30 * s); c.strokeStyle = dk ? '#a8b3c2' : '#f8fafc'; c.lineWidth = Math.max(4, s * .9); c.strokeRect(X(2), Y(4), 30 * s, 30 * s); c.beginPath(); c.moveTo(X(17), Y(4)); c.lineTo(X(17), Y(34)); c.moveTo(X(2), Y(19)); c.lineTo(X(32), Y(19)); c.stroke();
    if (K.li) { c.fillStyle = dk ? 'rgba(255,240,180,.1)' : 'rgba(255,240,180,.22)'; c.beginPath(); c.moveTo(X(2), Y(34)); c.lineTo(X(32), Y(34)); c.lineTo(X(58), Y(76)); c.lineTo(X(14), Y(76)); c.closePath(); c.fill(); } }
  c.fillStyle = dk ? vl(c, 0, Y(76), 0, H, '#6e4b2c', '#3e2a18') : vl(c, 0, Y(76), 0, H, '#c08a52', '#8a5a2e'); c.fillRect(0, Y(76), W, H - Y(76));
  if (!K.li) { c.fillStyle = vl(c, 0, Y(3), 0, Y(76.5), '#2a1d12', '#3a2817'); c.fillRect(X(13), Y(3), 46.5 * s, 73.5 * s); } /* Karton (im Schnitt): innen dunkel, kein Fensterlicht */
  c.save(); c.translate(ox, oy); c.scale(s, s);
  const topf = k => { k.beginPath(); k.moveTo(20, 40); k.lineTo(20, 74); k.quadraticCurveTo(20, 76, 22, 76); k.lineTo(48, 76); k.quadraticCurveTo(50, 76, 50, 74); k.lineTo(50, 40); };
  M.schatten(c, 35, 76.3, 38, 1.4, .35);
  c.save(); topf(c); c.closePath(); c.clip();
  c.beginPath(); c.moveTo(18, 48); for (let x = 18; x <= 52; x += 1) c.lineTo(x, 48 + Math.sin(x * 1.3) * .25); c.lineTo(52, 78); c.lineTo(18, 78); c.closePath(); c.fillStyle = K.w ? vl(c, 0, 48, 0, 76, '#5b3b22', '#3b2414') : vl(c, 0, 48, 0, 76, '#c4a174', '#9a7650'); c.fill();
  for (const q of KEIM_DEKO) { c.beginPath(); c.ellipse(q[0], q[1], q[2], q[2] * .7, q[3] * 3, 0, 7); c.fillStyle = K.w ? (q[3] > .5 ? 'rgba(120,113,108,.8)' : 'rgba(90,60,35,.9)') : (q[3] > .5 ? 'rgba(168,162,158,.9)' : 'rgba(150,120,80,.9)'); c.fill(); }
  if (!K.w) { c.strokeStyle = 'rgba(110,80,45,.7)'; c.lineWidth = .15; [[24, 48, 26, 55, 25, 60], [40, 48, 42, 53, 45, 56], [31, 64, 34, 68, 33, 73]].forEach(q => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.stroke(); }); }
  if (K.w && !K.l) { c.fillStyle = 'rgba(96,165,250,.35)'; c.fillRect(19, 41.8, 32, 6.4); c.fillStyle = 'rgba(234,179,8,.6)'; c.fillRect(19, 41.2, 32, .7); c.fillStyle = 'rgba(30,64,175,.18)'; c.fillRect(19, 48, 32, 30); }
  c.restore();
  keimling(c, K, tag, zeit);
  topf(c); c.fillStyle = vl(c, 20, 0, 50, 0, 'rgba(255,255,255,.25)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,.18)'); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(21.4, 41, 1.2, 33); c.strokeStyle = 'rgba(70,95,120,.85)'; c.lineWidth = .35; c.stroke(); c.lineWidth = .6; c.beginPath(); c.moveTo(19.6, 40); c.lineTo(20.6, 40); c.moveTo(49.4, 40); c.lineTo(50.4, 40); c.stroke();
  const T = K.a ? 22 : 4, ty = y => lerp(72, 46, (y + 10) / 50); c.fillStyle = 'rgba(255,255,255,.9)'; L.rr(c, 53.3, 44, 2.4, 30, 1.2); c.fill(); c.strokeStyle = 'rgba(70,95,120,.7)'; c.lineWidth = .2; c.stroke();
  c.fillStyle = '#dc2626'; c.beginPath(); c.arc(54.5, 72.6, 1.1, 0, 7); c.fill(); c.fillRect(54.15, ty(T), .7, 72.6 - ty(T)); c.strokeStyle = 'rgba(30,41,59,.6)'; c.lineWidth = .1; for (let t2 = -10; t2 <= 40; t2 += 2) { c.beginPath(); c.moveTo(53.3, ty(t2)); c.lineTo(t2 % 10 ? 53.75 : 54.2, ty(t2)); c.stroke(); }
  c.fillStyle = dk || !K.li ? '#e2e8f0' : '#1e293b'; c.font = `600 1.3px ${FONT}`; c.textAlign = 'left'; for (let t2 = -10; t2 <= 40; t2 += 10) c.fillText(String(t2).replace('-', '−'), 56.1, ty(t2) + .45); /* Skala in °C */
  c.restore();
  c.font = `700 ${fs * .8}px ${FONT}`; c.textAlign = 'center'; c.fillStyle = dk || !K.li ? '#e2e8f0' : '#1e293b'; c.fillText(T + ' °C', X(54.5), Y(43));
  if (!K.li) { c.strokeStyle = '#8b5e34'; c.lineWidth = Math.max(5, s * 1.2); c.strokeRect(X(13), Y(3), 46.5 * s, 73.5 * s); /* Karton im Schnitt: Innenraum wurde schon vor Topf und Keimling dunkel gezeichnet */ c.fillStyle = '#f5deb3'; c.font = `700 ${fs * .85}px ${FONT}`; c.fillText('Karton: innen dunkel', X(36.25), Y(7)); }
  if (!K.a) { c.fillStyle = dk ? '#bfdbfe' : '#1e3a8a'; c.font = `700 ${fs * .9}px ${FONT}`; c.fillText('kalt: 4 °C (z. B. Kühlschrank)', X(35), Y(2.6) + fs * .3); }
  if (K.w && !K.l) { c.fillStyle = dk ? '#bfdbfe' : '#1e3a8a'; c.font = `600 ${Math.max(12, fs * .72)}px ${FONT}`; c.fillText('abgekochtes Wasser mit Ölschicht', X(35), Y(39)); }
  // Infotafel
  const px = X(60), pw = 38 * s, dkF = M.farbe('text'); let y = Y(4);
  c.font = `${fs * .9}px ${FONT}`; const stz = umbrechen(c, stadium(K, tag), pw - 28), hh = fs * 13.6 + stz.length * fs * 1.2 + (tag >= 14 ? fs * 2.4 : 0);
  M.karte(c, px, y, pw, hh, { streifen: false }); /* Infotafel als gemeinsame Karte */
  c.textAlign = 'left'; y += fs * 2.1; c.fillStyle = dkF; c.font = `700 ${fs * 1.7}px ${FONT}`; c.fillText('Tag ' + L.zk(Math.floor(tag * 10) / 10, 1), px + 14, y); y += fs * .6;
  [['💧 Wasser', K.w, K.w ? 'feuchte Erde' : 'trocken'], ['🌡 Wärme', K.a, K.a ? '22 °C' : '4 °C'], ['🌬 Luft (Sauerstoff)', K.l, K.l ? 'vorhanden' : 'fehlt'], ['☀ Licht', K.li, K.li ? 'hell' : 'dunkel']].forEach(([n, ok, t]) => { y += fs * 1.55; c.font = `${fs * .92}px ${FONT}`; c.fillStyle = dkF; c.textAlign = 'left'; c.fillText(n + ': ' + t, px + 14, y); c.fillStyle = ok ? '#16a34a' : '#dc2626'; c.font = `700 ${fs}px ${FONT}`; c.textAlign = 'right'; c.fillText(ok ? '✔' : '✖', px + pw - 14, y); });
  c.textAlign = 'left'; y += fs * .6; c.font = `${fs * .9}px ${FONT}`; c.fillStyle = dkF; stz.forEach(z => { y += fs * 1.2; c.fillText(z, px + 14, y); });
  y += fs * 1.4; const bx = px + 14, bw = pw - 28, okK = K.w && K.a && K.l, seg = okK ? [[0, 2, '#60a5fa'], [2, 5, '#d6b47a'], [5, 8.4, '#a3d977'], [8.4, 14, '#22c55e']] : K.w ? [[0, 2, '#60a5fa'], [2, 14, '#cbd5e1']] : [[0, 14, '#e5e7eb']];
  seg.forEach(([a, b, f]) => { c.fillStyle = f; c.fillRect(bx + bw * a / 14, y, bw * (b - a) / 14, fs * .8); }); c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(bx, y, bw, fs * .8);
  const mx = bx + bw * kl(tag / 14); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(mx, y - 2); c.lineTo(mx - 6, y - 10); c.lineTo(mx + 6, y - 10); c.closePath(); c.fill(); c.fillRect(mx - 1, y - 2, 2, fs * .8 + 4);
  c.fillStyle = dkF; c.font = `${Math.max(12, fs * .7)}px ${FONT}`; [0, 7, 14].forEach(d => { c.textAlign = d ? (d === 14 ? 'right' : 'center') : 'left'; c.fillText('Tag ' + d, bx + bw * d / 14, y + fs * 1.8); });
  c.textAlign = 'left';
  if (tag >= 14) { y += fs * 4.2; c.font = `700 ${fs}px ${FONT}`; c.fillStyle = okK ? '#16a34a' : '#dc2626'; c.fillText('Ergebnis: ' + (okK ? 'Der Samen keimt ✔' : 'keine Keimung ✖'), bx, y); }
};

L.versuch({ id: 'keimung', fach: 'biologie', bereich: 'Pflanzen', icon: '🫘', titel: 'Samen und Keimung', jg: '5–6',
  kurz: 'Bohnensamen von außen und aufgeklappt: Samenschale, Keimblätter, Keimwurzel, Keimstängel, Keimknospe. Dann keimen lassen – mit und ohne Wasser, Wärme, Luft und Licht.',
  start(v) {
    const C = v.canvas(), c = C.ctx, Z = { zeit: 0 };
    let modus = 'samen', tag = 0, spielt = false;
    const K = { w: 1, a: 1, l: 1, li: 1 }, erg = new Map(), schl = () => `${K.w}${K.a}${K.l}${K.li}`;
    const grund = (c2, G) => M.schemaFlaeche(c2, G.W, G.H, { ton: 'bio' }); /* Labor-Look T3 (früher braune Vollfläche) */
    const hinter = c2 => { const dk = L.dunkel(); c2.fillStyle = dk ? '#e7e0d2' : '#3f3a33'; c2.textAlign = 'center'; c2.font = `600 1.9px ${FONT}`; c2.fillText('Bohnensamen von außen', 25, 49.5); c2.fillText('aufgeklappt: ein Keimblatt entfernt (stärker vergrößert)', 68, 53.5);
      c2.strokeStyle = c2.fillStyle; c2.lineWidth = .25; c2.beginPath(); c2.moveTo(12.5, 52); c2.lineTo(37.5, 52); c2.moveTo(12.5, 51.3); c2.lineTo(12.5, 52.7); c2.moveTo(37.5, 51.3); c2.lineTo(37.5, 52.7); c2.stroke(); c2.font = `1.6px ${FONT}`; c2.fillText('1 cm', 25, 54.6); };
    const B = Bau(v, C, { teile: T3, welt: { x0: 6, y0: 18, x1: 92, y1: 56 }, Z, breit: .72, grund, hinter });
    v.zeiger(C.cv, { down: p => { if (modus === 'samen') B.down(p); } });
    const slider = v.slider({ label: 'Zeit', min: 0, max: 14, step: .1, wert: 0, format: x => 'Tag ' + L.zk(x, 1), onInput: x => { tag = x; spielt = false; } });
    const notieren = () => { if (tag >= 14 && !erg.has(schl())) { erg.set(schl(), { ...K, keimt: !!(K.w && K.a && K.l) }); L.toast('Ergebnis notiert – siehe 📊 Auswertung'); v.aktualisiere(); } };
    v.loop(dt => { Z.zeit += dt;
      if (modus === 'samen') { B.zeichne(dt); return; }
      if (spielt) { tag = Math.min(14, tag + dt / .9); slider.setze(tag); if (tag >= 14) spielt = false; }
      notieren(); const fs = L.clamp(Math.min(C.w, C.h) / 46, 12, 19); c.clearRect(0, 0, C.w, C.h); keimSzene(c, C.w, C.h, K, tag, Z.zeit, fs); });
    const bereich = h('div', {});
    const bed = (titel, key, opts) => h('div', {}, v.text(titel), v.wahl(opts, K[key], w => { K[key] = w; tag = 0; spielt = false; slider.setze(0); L.toast('Neuer Ansatz – Tag 0'); }));
    const baue = () => { bereich.innerHTML = '';
      if (modus === 'samen') bereich.append(v.text('Gartenbohne. Tippe auf einen Teil des Samens: Er wird vergrößert und erklärt.'), ...B.bedien());
      else bereich.append(v.titel('Bedingungen (ändere immer nur eine)'), bed('Wasser', 'w', [[1, '💧 feuchte Erde'], [0, 'trocken']]), bed('Wärme', 'a', [[1, '🌡 22 °C'], [0, '❄ 4 °C']]),
        bed('Luft (Sauerstoff)', 'l', [[1, '🌬 Luft im Boden'], [0, 'unter Wasser']]), bed('Licht', 'li', [[1, '☀ hell'], [0, '🌑 dunkel (Karton)']]),
        v.titel('Zeit'), slider, h('div', { class: 'reihe' }, v.knopf('▶ / ⏸ Start', () => { if (tag >= 14) { tag = 0; slider.setze(0); } spielt = !spielt; }), v.knopf('⏮ Tag 0', () => { tag = 0; spielt = false; slider.setze(0); })),
        v.text('Nach Tag 14 wird das Ergebnis automatisch in der 📊 Auswertung notiert.')); };
    v.regler.append(v.titel('Ansicht'), v.wahl([['samen', '🫘 Bau des Bohnensamens'], ['keimung', '🌱 Keimung beobachten']], modus, w => { modus = w; B.S.aus = w !== 'samen'; if (B.S.aus) B.S.quiz = null; baue(); }), bereich);
    baue();
    v.schritte([
      { text: '<b>Bau des Samens:</b> Tippe nacheinander auf Samenschale, Keimblätter, Keimwurzel, Keimstängel und Keimknospe.', ziel: 'Alle fünf Teile antippen', pruef: () => ['samenschale', 'keimblatt', 'keimwurzel', 'keimstaengel', 'keimknospe'].every(k => B.S.gesehen.has(k)) },
      { text: 'Stelle eine <b>Vermutung</b> auf: Was braucht ein Bohnensamen zum Keimen? Wechsle dann zu <b>🌱 Keimung beobachten</b>.', pruef: () => modus === 'keimung' },
      { text: '<b>Kontrollansatz:</b> Alle Bedingungen sind erfüllt. Lass den Versuch bis Tag 14 laufen und beschreibe die Reihenfolge der Keimung.', pruef: () => erg.has('1111') },
      { text: 'Ändere immer <b>nur eine</b> Bedingung: Teste ohne Wasser, bei 4 °C und ohne Luft (jeweils bis Tag 14).', ziel: 'Drei Ansätze durchführen', pruef: () => ['0111', '1011', '1101'].every(k => erg.has(k)) },
      { text: 'Teste <b>im Dunkeln</b>. Keimt die Bohne? Vergleiche den Keimling mit dem Kontrollansatz.', pruef: () => erg.has('1110'), tipp: 'Woher bekommt der Keimling seine Nährstoffe, bevor er grüne Laubblätter hat?' }]);
    v.live = true;
    v.auswertung(() => { const rows = [...erg.values()].map(e => [e.w ? 'feucht' : 'trocken', e.a ? '22 °C' : '4 °C', e.l ? 'ja' : 'nein', e.li ? 'hell' : 'dunkel', e.keimt ? '✔ ja' : '✖ nein', beobachtung(e)]);
      return [rows.length ? v.tabelle(['Wasser', 'Wärme', 'Luft', 'Licht', 'Keimung?', 'Beobachtung'], rows) : v.text('Noch keine Ergebnisse: Lass einen Ansatz bis Tag 14 laufen.'),
        v.merke('Keimungsbedingungen:', 'Ein Bohnensamen braucht zum Keimen Wasser, Wärme und Sauerstoff (Luft). Licht ist für die Keimung nicht nötig – die Nährstoffe stammen aus den Keimblättern. Erst die grünen Laubblätter brauchen Licht für die Fotosynthese.'),
        v.merke('Methode:', 'Pro Ansatz wird nur eine Bedingung verändert. Der Ansatz mit allen Bedingungen ist der Kontrollansatz.')]; });
    v.intern = { B, K, erg, T: T3, setze: o => { if (o.modus) { modus = o.modus; B.S.aus = modus !== 'samen'; baue(); } ['w', 'a', 'l', 'li'].forEach(k => { if (o[k] != null) K[k] = o[k]; }); if (o.tag != null) { tag = o.tag; slider.setze(tag); } if (o.wahl) B.waehle(T3.find(t => t.id === o.wahl)); if (o.alle) T3.forEach(t => B.S.an.add(t.id)); B.zeigeListe(); } };
  }
});
})();
