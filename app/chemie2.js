// Digitales Labor – Chemie 2: Atombau, Batterie (galvanische Zelle), Kunststoffe trennen, pH-Wert im Alltag
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk;

// =====================================================================
// Atombau im Schalenmodell (Z = 1 … 20): Schalen mit 2, 8, 8, 2 Elektronen.
// Element aus der Protonenzahl, Massenzahl A = p + n, Ladung = p − e, stabile Isotope.
// =====================================================================
const ELEM = [null, ['H', 'Wasserstoff', [1, 2]], ['He', 'Helium', [3, 4]], ['Li', 'Lithium', [6, 7]], ['Be', 'Beryllium', [9]], ['B', 'Bor', [10, 11]], ['C', 'Kohlenstoff', [12, 13]], ['N', 'Stickstoff', [14, 15]], ['O', 'Sauerstoff', [16, 17, 18]],
  ['F', 'Fluor', [19]], ['Ne', 'Neon', [20, 21, 22]], ['Na', 'Natrium', [23]], ['Mg', 'Magnesium', [24, 25, 26]], ['Al', 'Aluminium', [27]], ['Si', 'Silicium', [28, 29, 30]], ['P', 'Phosphor', [31]], ['S', 'Schwefel', [32, 33, 34, 36]],
  ['Cl', 'Chlor', [35, 37]], ['Ar', 'Argon', [36, 38, 40]], ['K', 'Kalium', [39, 41]], ['Ca', 'Calcium', [40, 42, 43, 44, 46]]];
const RADIOAKTIV = { '1-3': 'Tritium – radioaktiv (Halbwertszeit 12 Jahre)', '6-14': 'Kohlenstoff-14 – radioaktiv (Halbwertszeit 5730 Jahre, Altersbestimmung)', '19-40': 'Kalium-40 – radioaktiv (sehr lange Halbwertszeit, kommt natürlich vor)' };
const SCHALEN = [2, 8, 8, 2];
const hoch = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), tief = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const verteilung = e => { const s = []; let r = e; for (const k of SCHALEN) { if (r <= 0) break; s.push(Math.min(k, r)); r -= k; } return s; };
L.versuch({ id: 'atombau', fach: 'chemie', bereich: 'Atombau & Bindung', icon: '⚛️', titel: 'Atombau: Schalenmodell', jg: '8–10',
  kurz: 'Protonen, Neutronen und Elektronen zu Atomen zusammensetzen. Element, Isotop, Ion und Elektronenschalen werden erkannt; Elektronen kreisen auf ihren Schalen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let p = 1, n = 0, e = 1, zeit = 0, gebaut = new Set(), schalen = null, flug = [];
    const info = () => { const el = ELEM[p], A = p + n, q = p - e, vt = verteilung(e), voll = vt.length && vt.at(-1) === (e <= 2 ? 2 : SCHALEN[vt.length - 1]) && !(e > 18) || e === 2 || e === 10 || e === 18;
      const stabil = el && el[2].includes(A), radio = RADIOAKTIV[p + '-' + A];
      return { el, A, q, vt, edelgas: [2, 10, 18].includes(e), stabil, radio, voll }; };
    const aendern = (art, d) => { if (art === 'p') p = L.clamp(p + d, 1, 20); if (art === 'n') n = L.clamp(n + d, 0, 30); if (art === 'e') e = L.clamp(e + d, 0, 20); // mehr als 20 Elektronen passen nicht in das Modell 2·8·8·2
      const i = info(); if (i.el) gebaut.add(`${i.el[0]}-${i.A}${i.q ? (i.q > 0 ? '+' + i.q : i.q) : ''}`); anz(); v.aktualisiere(); };
    // Vorratsschalen auf der Bühne: oben antippen = hinzufügen, unten antippen = wegnehmen
    v.zeiger(C.cv, { down: q => { if (!schalen) return; for (const [art, x, y] of schalen) if (Math.abs(q.x - x) < 60 && Math.abs(q.y - y) < 60) { const d = q.y < y ? 1 : -1; if (d > 0) flug.push({ art, x, y, t: 0 }); aendern(art, d); return; } } });
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'), i = info(); c.clearRect(0, 0, W, H);
      M.schemaFlaeche(c, W, H, { ton: 'che' });
      const cx = W * .42, cy = H * .48, r0 = Math.min(W * .1, H * .12);
      /* Teilchen als Kugel mit Glanzlicht, Eigenschatten und Randabdunklung */
      const KF = { p: ['#ffd0cc', '#ef4444', '#8f1616'], n: ['#f8fafc', '#9aa3ae', '#4b5563'], e: ['#dbeafe', '#3b82f6', '#1e3a8a'] };
      const kugel = (x, y, r, art, zeichen) => { const f = KF[art], g = c.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r); g.addColorStop(0, f[0]); g.addColorStop(.42, f[1]); g.addColorStop(1, f[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .8; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - r * .36, y - r * .42, r * .26, r * .16, -.6, 0, 7); c.fill(); if (zeichen) { c.fillStyle = '#fff'; c.font = `700 ${Math.round(r * 1.25)}px Segoe UI`; c.textAlign = 'center'; c.fillText(zeichen, x, y + r * .42); } };
      // Schalen und Elektronen (kreisen; jede Schale etwas langsamer)
      const vt = i.vt; for (let s = 0; s < 4; s++) { const r = r0 + 40 + s * Math.min(55, H * .09); c.strokeStyle = s < vt.length ? M.hd('rgba(37,99,235,.6)', 'rgba(96,165,250,.6)') : M.hd('rgba(71,85,105,.3)', 'rgba(148,163,184,.3)'); c.lineWidth = 2; c.setLineDash(s < vt.length ? [] : [5, 6]); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.setLineDash([]);
        M.text(c, ['K', 'L', 'M', 'N'][s] + ` (max. ${SCHALEN[s]})`, cx + Math.cos(-.8) * r + 6, cy + Math.sin(-.8) * r - 4, { stufe: 'achse', halo: true });
        const ne = vt[s] || 0; for (let k = 0; k < ne; k++) { const w = zeit * (1.2 / (s + 1)) + k / ne * Math.PI * 2 + s; const ex = cx + Math.cos(w) * r, ey = cy + Math.sin(w) * r;
          M.leuchten(c, ex, ey, 16, [96, 165, 250], .55); kugel(ex, ey, 7.5, 'e', '−'); } }
      // Kern: Protonen (rot, +) und Neutronen (grau) dicht gepackt
      const teile = []; for (let k = 0; k < p; k++) teile.push('p'); for (let k = 0; k < n; k++) teile.push('n'); teile.sort((a, b) => ((a + b).length, 0)); const rk = 9.5;
      const anzK = teile.length, misch = teile.map((t, k) => teile[(k * 7) % anzK]);
      misch.forEach((t, k) => { const ri = Math.sqrt(k) * rk * .95, wi = k * 2.4, kx = cx + Math.cos(wi) * ri + Math.sin(zeit * 9 + k) * .6, ky = cy + Math.sin(wi) * ri;
        kugel(kx, ky, rk, t, t === 'p' ? '+' : '');
      });
      // Vorratsschalen
      const sx = W * .86, sy0 = H * .2; schalen = [['p', sx, sy0], ['n', sx, sy0 + H * .28], ['e', sx, sy0 + H * .56]];
      for (const [art, x, y] of schalen) { const name = { p: 'Protonen', n: 'Neutronen', e: 'Elektronen' }[art], farbe = { p: M.hd('#dc2626', '#f87171'), n: M.hd('#6b7280', '#9ca3af'), e: M.hd('#2563eb', '#60a5fa') }[art], zahl = { p, n, e }[art];
        M.karte(c, x - 70, y - 56, 140, 112, { farbe });
        for (let k = 0; k < 7; k++) { kugel(x - 30 + (k % 4) * 20, y - 4 + Math.floor(k / 4) * 16, 7.5, art); }
        M.text(c, `${name}: ${zahl}`, x + 5, y - 32, { stufe: 'status', al: 'center' }); M.text(c, '▲ oben + · unten − ▼', x + 5, y + 44, { stufe: 'achse', al: 'center' }); }
      flug.forEach(f => { f.t += dt * 2.5; }); flug = flug.filter(f => f.t < 1);
      for (const f of flug) { const x = f.x + (cx - f.x) * f.t, y = f.y + (cy - f.y) * f.t; kugel(x, y, 8, f.art); }
      // Elementkarte wie im Periodensystem
      const kx0 = 20, ky0 = 20; M.karte(c, kx0, ky0, 170, 190, { streifen: false });
      c.fillStyle = ink; c.textAlign = 'left'; c.font = '600 16px Segoe UI'; c.fillText(String(p), kx0 + 14, ky0 + 28); c.textAlign = 'right'; c.fillText(String(i.A), kx0 + 156, ky0 + 28);
      c.textAlign = 'center'; c.font = '800 64px Segoe UI'; c.fillText(i.el[0], kx0 + 85, ky0 + 108); c.font = '600 15px Segoe UI'; c.fillText(i.el[1], kx0 + 85, ky0 + 136);
      c.font = '700 18px Segoe UI'; c.fillStyle = i.q ? M.hd('#dc2626', '#f87171') : L.farbe('gut'); c.fillText(i.q === 0 ? 'neutrales Atom' : `Ion: ${i.el[0]}${i.q === 1 ? '⁺' : i.q === -1 ? '⁻' : hoch(Math.abs(i.q)) + (i.q > 0 ? '⁺' : '⁻')}`, kx0 + 85, ky0 + 170);
      // Hinweise
      c.textAlign = 'left'; c.font = '600 15px Segoe UI'; c.fillStyle = ink; let y = H - 70;
      c.fillText(`Isotop: ${hoch(i.A)}${i.el[0]}  (A = ${i.A} = ${p} p + ${n} n)  ·  Schalen: ${vt.join(' · ') || '–'}  ·  Außenelektronen: ${vt.at(-1) || 0}`, 20, y);
      y += 24; c.fillStyle = i.radio ? M.hd('#b45309', '#fbbf24') : i.stabil ? L.farbe('gut') : L.farbe('warn');
      c.fillText(i.radio ? '☢ ' + i.radio : i.stabil ? '✓ Diesen Atomkern gibt es stabil in der Natur.' : '✗ Dieser Kern ist instabil bzw. kommt nicht vor – Neutronenzahl ändern.', 20, y);
      if (i.edelgas) { y += 24; c.fillStyle = M.hd('#6d28d9', '#a78bfa'); c.fillText('★ Edelgaskonfiguration: Die äußere Schale ist voll besetzt – besonders stabil.', 20, y); }
    });
    const anzeige = v.anzeige(), anz = () => { const i = info(); anzeige.innerHTML = `<b>${i.el[1]}</b> (${i.el[0]}), Ordnungszahl ${p}<br>Massenzahl A = ${i.A}, Ladung ${i.q > 0 ? '+' : ''}${i.q}<br>Elektronen auf den Schalen: ${i.vt.join(', ') || '–'}`; };
    const reihe = (art, name) => h('div', { class: 'reihe' }, h('b', { style: { minWidth: '110px' } }, name), v.knopf('−', () => aendern(art, -1)), v.knopf('+', () => aendern(art, 1), 'prim'));
    const preset = (pp, nn, ee) => { p = pp; n = nn; e = ee; aendern('p', 0); };
    v.regler.append(v.titel('Teilchen'), reihe('p', 'Protonen'), reihe('n', 'Neutronen'), reihe('e', 'Elektronen'), anzeige,
      v.titel('Beispiele'), h('div', { class: 'reihe' }, v.knopf('H', () => preset(1, 0, 1)), v.knopf('He', () => preset(2, 2, 2)), v.knopf('C', () => preset(6, 6, 6)), v.knopf('O', () => preset(8, 8, 8)), v.knopf('Na', () => preset(11, 12, 11)), v.knopf('Cl', () => preset(17, 18, 17)), v.knopf('Ca', () => preset(20, 20, 20))),
      v.text('Auf der Bühne: Vorratsschale oben antippen = Teilchen hinzufügen, unten antippen = wegnehmen.'));
    anz();
    v.schritte([
      { text: 'Baue ein <b>Wasserstoffatom</b>: 1 Proton, 1 Elektron.', pruef: () => gebaut.has('H-1') },
      { text: 'Baue ein <b>Kohlenstoffatom</b> ¹²C: Wie viele Protonen, Neutronen und Elektronen braucht es?', pruef: () => gebaut.has('C-12'), tipp: 'Kohlenstoff hat die Ordnungszahl 6. Massenzahl 12 = Protonen + Neutronen.' },
      { text: 'Füge zwei Neutronen hinzu: <b>¹⁴C</b>. Was ist ein Isotop?', pruef: () => gebaut.has('C-14') },
      { text: 'Baue ein <b>Natriumatom</b> (²³Na) und nimm ein Elektron weg. Was entsteht?', pruef: () => gebaut.has('Na-23+1'), tipp: 'Natrium gibt sein einzelnes Außenelektron leicht ab und erreicht so die Edelgaskonfiguration von Neon.' },
      { text: 'Baue ein <b>Chlorid-Ion</b> Cl⁻ (³⁵Cl mit einem Elektron mehr).', pruef: () => gebaut.has('Cl-35-1') },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [v.tabelle(['Teilchen', 'Ort', 'Ladung', 'Masse'], [['Proton p⁺', 'Kern', '+1', '≈ 1 u'], ['Neutron n', 'Kern', '0', '≈ 1 u'], ['Elektron e⁻', 'Hülle (Schalen)', '−1', '≈ 1/1836 u']]),
      v.merke('Kern-Hülle-Modell:', 'Die Protonenzahl (Ordnungszahl) bestimmt das Element. Massenzahl = Protonen + Neutronen. Ein neutrales Atom hat gleich viele Elektronen wie Protonen.'),
      v.merke('Schalenmodell:', 'Die Elektronen verteilen sich auf Schalen: K-Schale höchstens 2, L-Schale höchstens 8, M-Schale (bei den ersten 20 Elementen) 8. Die Außenelektronen bestimmen das chemische Verhalten.'),
      v.merke('Isotope und Ionen:', 'Isotope: gleiche Protonenzahl, verschiedene Neutronenzahl. Ionen: Atome mit Elektronenüberschuss (−) oder -mangel (+). Metalle geben Elektronen ab (Kationen), Nichtmetalle nehmen auf (Anionen) – oft bis zur Edelgaskonfiguration.')]);
    v.intern = { info: (pp, nn, ee) => { p = pp; n = nn; e = ee; return info(); } };
  }
});

// =====================================================================
// Galvanische Zelle: zwei Halbzellen, Salzbrücke. Spannung (Standardbedingungen):
// U = E°(Kathode, edleres Metall) − E°(Anode, unedleres Metall).  Elektronen fließen von der Anode (Minuspol) zur Kathode.
// =====================================================================
const METALL = { mg: ['Magnesium', 'Mg', 2, -2.37, '#d6d3d1', null], zn: ['Zink', 'Zn', 2, -0.76, '#94a3b8', null], fe: ['Eisen', 'Fe', 2, -0.44, '#57534e', [180, 220, 170]], pb: ['Blei', 'Pb', 2, -0.13, '#475569', null], cu: ['Kupfer', 'Cu', 2, 0.34, '#c2410c', [59, 130, 246]], ag: ['Silber', 'Ag', 1, 0.80, '#e5e7eb', null] };
/* Blechfarben der Elektroden: dunkel, Grundton, Glanz */
const BLECH = { mg: ['#83888f', '#cfd3d7', '#f6f7f8'], zn: ['#66727f', '#a3afbc', '#dfe6ed'], fe: ['#35363a', '#6f7175', '#b3b5b9'], pb: ['#343c47', '#63707e', '#939fad'], cu: ['#74300f', '#c4632c', '#f3b78f'], ag: ['#8a9199', '#dde1e6', '#ffffff'] };
L.versuch({ id: 'batterie', fach: 'chemie', bereich: 'Elektrochemie & Nachhaltigkeit', icon: '🔋', titel: 'Batterie: galvanische Zelle', jg: '9–10',
  kurz: 'Zwei Metalle in ihren Salzlösungen, verbunden durch eine Salzbrücke: Spannung messen, Elektronenfluss sehen, Elektroden lösen sich auf bzw. wachsen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    let links = 'zn', rechts = 'cu', last = 'volt', zeit = 0, umsatz = 0, paare = new Set(), motorW = 0;
    const zelle = () => { const A = METALL[links], B = METALL[rechts], U = B[3] - A[3]; const anodeLinks = U >= 0; return { U: Math.abs(U), anode: anodeLinks ? links : rechts, kathode: anodeLinks ? rechts : links, anodeLinks, gleich: links === rechts }; };
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'), z0 = zelle(); c.clearRect(0, 0, W, H);
      if (!z0.gleich) paare.add([links, rechts].sort().join('-'));
      const strom = last === 'lampe' && z0.U > 0.05 && !z0.gleich; if (strom) umsatz = Math.min(1, umsatz + dt * 0.012 * z0.U);
      const tisch = M.labor(c, W, H, .88, { raum: true }), bb = Math.min(190, W * .2), bh = bb * 1.15, lx = W * .3, rx = W * .7, fuell = tisch - bh * .62;
      const dk = L.dunkel(), eb = Math.round(Math.max(26, bb * .19)), eTop = tisch - bh - 40, eh = bh * .8 + 40, eUnten = eTop + eh, my = 70, mx = W / 2, brY = tisch - bh - 12;
      /* Elektrodenblech: gewalztes Metall mit Glanzstreifen, feinen Walzriefen und Bohrung für die Klemme */
      const blech = (x, top, w, hh, key) => { const f = BLECH[key], g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, f[0]); g.addColorStop(.14, f[1]); g.addColorStop(.36, f[2]); g.addColorStop(.58, f[1]); g.addColorStop(1, f[0]); c.fillStyle = g; L.rr(c, x - w / 2, top, w, hh, 1.5); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .6; c.beginPath(); for (let i = 3; i < w - 2; i += 3.4) { c.moveTo(x - w / 2 + i, top + 2); c.lineTo(x - w / 2 + i, top + hh - 2); } c.stroke(); c.strokeStyle = 'rgba(20,24,30,.6)'; c.lineWidth = 1; L.rr(c, x - w / 2, top, w, hh, 1.5); c.stroke(); };
      const elektrode = (x, key, istAnode) => { const ew = eb * (istAnode ? 1 - umsatz * .45 : 1);
        blech(x, eTop, eb, fuell - eTop + 4, key); blech(x, fuell + 2, ew, eUnten - fuell - 2, key);
        if (istAnode && umsatz > .02) { c.fillStyle = 'rgba(15,20,28,.4)'; for (let k = 0; k < 26 * umsatz + 3; k++) { c.beginPath(); c.ellipse(x - ew / 2 + ((k * 37) % 23) / 23 * ew, fuell + 8 + ((k * 53) % 31) / 31 * (eUnten - fuell - 12), 1.2 + (k % 3) * .7, .9 + (k % 2) * .6, k, 0, 7); c.fill(); } } /* Lochfraß: die Anode löst sich auf */
        if (!istAnode && umsatz > .02 && !z0.gleich) { const f = BLECH[z0.kathode], d = 1.5 + 5 * umsatz, yo = fuell + 5; c.beginPath(); c.moveTo(x - eb / 2, yo); for (let y = yo; y <= eUnten; y += 5) c.lineTo(x - eb / 2 - d * (.55 + .45 * Math.sin(y * 1.7)), y + 2.5); c.lineTo(x - eb / 2 - d * .5, eUnten + d * .6); c.lineTo(x + eb / 2 + d * .5, eUnten + d * .6); for (let y = eUnten; y >= yo; y -= 5) c.lineTo(x + eb / 2 + d * (.55 + .45 * Math.sin(y * 2.3 + 1)), y - 2.5); c.lineTo(x + eb / 2, yo); c.closePath();
          const g = c.createLinearGradient(x - eb / 2 - d, 0, x + eb / 2 + d, 0); g.addColorStop(0, f[0]); g.addColorStop(.3, f[1]); g.addColorStop(.5, f[2]); g.addColorStop(.75, f[1]); g.addColorStop(1, f[0]); c.fillStyle = g; c.globalAlpha = Math.min(1, .35 + umsatz * 2.5); c.fill(); c.strokeStyle = 'rgba(20,24,30,.45)'; c.lineWidth = .8; c.stroke();
          c.fillStyle = 'rgba(20,24,30,.22)'; for (let k = 0; k < 40; k++) c.fillRect(x - eb / 2 - d * .4 + ((k * 29) % 37) / 37 * (eb + d * .8), yo + 3 + ((k * 43) % 41) / 41 * (eUnten - yo - 4), 1.6, 1.2); c.globalAlpha = 1; } /* abgeschiedenes Metall: rauer, matter Belag nur am eingetauchten Teil */
        c.fillStyle = 'rgba(15,20,28,.65)'; c.beginPath(); c.arc(x, eTop + 9, 3, 0, 7); c.fill(); };
      /* Salzbrücke: umgekehrtes U-Rohr aus Glas, mit Kaliumnitrat-Lösung (als Gel) gefüllt, Enden mit Watte verschlossen */
      const bruecke = () => { const xa = lx + bb * .3, xb = rx - bb * .3, yu = fuell + 42, r = 22, weg = () => { c.beginPath(); c.moveTo(xa, yu); c.lineTo(xa, brY + r); c.arcTo(xa, brY, xa + r, brY, r); c.lineTo(xb - r, brY); c.arcTo(xb, brY, xb, brY + r, r); c.lineTo(xb, yu); };
        c.lineCap = 'butt'; c.lineJoin = 'round'; weg(); c.strokeStyle = M.kante(); c.lineWidth = 22; c.stroke(); c.strokeStyle = dk ? '#3d4b5c' : '#f4f8fb'; c.lineWidth = 19.4; c.stroke(); c.strokeStyle = dk ? 'rgba(190,215,235,.42)' : 'rgba(205,224,240,.95)'; c.lineWidth = 15; c.stroke(); /* Glaswand, Gel */
        c.save(); c.translate(-5, -5); weg(); c.strokeStyle = dk ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.stroke(); c.restore(); c.save(); c.translate(6, 6); weg(); c.strokeStyle = 'rgba(40,70,100,.14)'; c.lineWidth = 2.4; c.stroke(); c.restore();
        for (const x of [xa, xb]) { c.fillStyle = dk ? '#cbd5e1' : '#ffffff'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(x - 7 + (k * 5) % 14, yu - 2 + (k % 3) * 2.6, 3.6, 0, 7); c.fill(); } c.strokeStyle = 'rgba(100,116,139,.5)'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, yu + 3, 9, 4, 0, 0, Math.PI); c.stroke(); } }; /* Wattebausch */
      elektrode(lx, links, z0.anodeLinks && !z0.gleich); elektrode(rx, rechts, !z0.anodeLinks && !z0.gleich); bruecke();
      const halbzelle = (x, key, istAnode) => { const m = METALL[key], farbe = m[5] ? M.rgba(m[5], key === 'cu' ? .5 * (istAnode ? 1 : 1 - umsatz * .6) : .32) : (dk ? 'rgba(186,230,253,.16)' : 'rgba(214,236,252,.42)');
        M.becherglas(c, x, tisch, bb, bh, fuell, farbe, { welle: .3, zeit, innen: () => { // Ionen in der Lösung
          for (let k = 0; k < 14; k++) { const ix = x - bb * .4 + ((k * 53) % 100) / 100 * bb * .8, iy = fuell + 18 + ((k * 37) % 100) / 100 * (bh * .55) + Math.sin(zeit * 1.5 + k) * 3; if (Math.abs(ix - x) < eb * .7) continue; c.fillStyle = dk ? 'rgba(255,255,255,.55)' : 'rgba(30,58,95,.5)'; c.font = M.font(12, 600); c.textAlign = 'center'; c.fillText(m[1] + (m[2] === 2 ? '²⁺' : '⁺'), ix, iy); } } });
        c.fillStyle = ink; c.font = '700 14px Segoe UI'; c.textAlign = 'center'; c.fillText(`${m[0]} in ${m[1]}${m[2] === 2 ? '²⁺' : '⁺'}-Lösung`, x, tisch + 22);
        if (!z0.gleich) { c.font = '800 22px Segoe UI'; c.fillStyle = istAnode ? '#2563eb' : '#dc2626'; c.fillText(istAnode ? '−' : '+', x - eb / 2 - 18, eTop + 18); c.font = '600 12px Segoe UI'; const li = x < W / 2; c.textAlign = li ? 'right' : 'left'; c.fillText(istAnode ? 'Minuspol (Anode)' : 'Pluspol (Kathode)', x + (li ? -24 : 24), eTop - 8); c.textAlign = 'center'; } // neben die Elektrode, nicht über das Kabel
        return eTop - 26; };
      const tL = halbzelle(lx, links, z0.anodeLinks && !z0.gleich), tR = halbzelle(rx, rechts, !z0.anodeLinks && !z0.gleich);
      c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.textAlign = 'center'; c.fillText('Salzbrücke (KNO₃)', W / 2, brY - 18);
      // Wandbord für das Messgerät, Laborkabel mit Krokodilklemmen: vom Minuspol blau, vom Pluspol rot (bei gleichen Metallen grau)
      const by = my + 62; c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(mx - 108, by + 9, 220, 5); c.fillStyle = M.metall(c, 0, by, 0, 9, true, dk ? 'dunkel' : 'stahl'); L.rr(c, mx - 112, by, 224, 9, 2); c.fill(); c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = .8; c.stroke(); for (const s of [-1, 1]) { c.fillStyle = dk ? '#39424e' : '#8f99a5'; c.beginPath(); c.moveTo(mx + s * 84, by + 9); c.lineTo(mx + s * 96, by + 9); c.lineTo(mx + s * 96, by + 20); c.closePath(); c.fill(); }
      const kabelF = istMinus => z0.gleich ? '#64748b' : istMinus ? '#1d4ed8' : '#dc2626';
      const kabel = (x, tY, sg, farbe) => { const weg = () => { c.beginPath(); c.moveTo(x, tY); c.lineTo(x, my + 40); c.arcTo(x, my + 30, x + sg * 10, my + 30, 10); c.lineTo(mx - sg * 78, my + 30); }; c.lineCap = 'round'; c.lineJoin = 'round'; weg(); c.strokeStyle = 'rgba(10,14,20,.55)'; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = farbe; c.lineWidth = 4.6; c.stroke(); c.save(); c.translate(-1, -1.2); weg(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.1; c.stroke(); c.restore(); c.lineCap = 'butt';
        /* Krokodilklemme: isolierter Griff, Metallbacken beißen in das Blech */
        const kg = c.createLinearGradient(x - 6, 0, x + 6, 0); kg.addColorStop(0, 'rgba(0,0,0,.35)'); kg.addColorStop(.35, 'rgba(255,255,255,.3)'); kg.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = farbe; L.rr(c, x - 6, tY - 4, 12, 22, 4); c.fill(); c.fillStyle = kg; c.fill();
        c.fillStyle = M.metall(c, x - 5, 0, 10, 0, false, 'chrom'); c.beginPath(); c.moveTo(x - 5, tY + 17); c.lineTo(x + 5, tY + 17); c.lineTo(x + 3.5, tY + 33); c.lineTo(x - 3.5, tY + 33); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,38,48,.6)'; c.lineWidth = .8; c.stroke(); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(x - 3.5, tY + 23 + i * 2.6); c.lineTo(x + 3.5, tY + 23 + i * 2.6); } c.stroke();
        /* 4-mm-Stecker am Messgerät */
        const sx = mx - sg * 78; c.fillStyle = farbe; L.rr(c, Math.min(sx, sx + sg * 16), my + 24, 16, 12, 3); c.fill(); c.fillStyle = kg; c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(Math.min(sx, sx + sg * 16) + 2, my + 25.5, 12, 2); };
      kabel(lx, tL, 1, kabelF(z0.anodeLinks)); kabel(rx, tR, -1, kabelF(!z0.anodeLinks));
      if (strom) { const gesamt = (tL - my - 30) * 2 + (rx - lx); const ri = z0.anodeLinks ? 1 : -1;
        for (let k = 0; k < 14; k++) { let s = ((zeit * 60 * ri + k * gesamt / 14) % gesamt + gesamt) % gesamt, P; const a = tL - my - 30;
          if (s < a) P = [lx, tL - s]; else if ((s -= a) < rx - lx) P = [lx + s, my + 30]; else P = [rx, my + 30 + (s - (rx - lx))];
          if (Math.abs(P[0] - mx) < 82 && Math.abs(P[1] - my - 30) < 2) continue; const eg = c.createRadialGradient(P[0] - 1.5, P[1] - 1.5, .5, P[0], P[1], 5); eg.addColorStop(0, '#dbeafe'); eg.addColorStop(.5, '#60a5fa'); eg.addColorStop(1, '#1d4ed8'); c.fillStyle = eg; c.beginPath(); c.arc(P[0], P[1], 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 8px Segoe UI'; c.textAlign = 'center'; c.fillText('−', P[0], P[1] + 3); }
        const ex = z0.anodeLinks ? lx + (rx - lx) * .22 : rx - (rx - lx) * .22, d = z0.anodeLinks ? 1 : -1; L.pfeil(c, ex - d * 30, my + 50, ex + d * 30, my + 50, '#2563eb', 3, 10); c.fillStyle = '#2563eb'; c.font = '700 13px Segoe UI'; c.textAlign = 'center'; c.fillText('Elektronen (e⁻) fließen vom Minus- zum Pluspol', ex + d * 110, my + 110); }
      if (last === 'volt') { /* Digitalvoltmeter: Gehäuse mit Fase, LCD-Anzeige, Buchsen an den Seiten */
        M.schatten(c, mx, by + 1, 170, 4, .25); const hg = c.createLinearGradient(0, my - 12, 0, by); hg.addColorStop(0, '#4b5768'); hg.addColorStop(.1, '#2b3442'); hg.addColorStop(.9, '#1a212c'); hg.addColorStop(1, '#0e131a'); c.fillStyle = hg; L.rr(c, mx - 72, my - 12, 144, 74, 10); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(mx - 62, my - 11, 124, 1.4);
        const lg = c.createLinearGradient(0, my - 2, 0, my + 38); lg.addColorStop(0, '#86b89a'); lg.addColorStop(.18, '#b5e3c6'); lg.addColorStop(1, '#a3d6b8'); c.fillStyle = '#0b1016'; L.rr(c, mx - 60, my - 3, 120, 42, 6); c.fill(); c.fillStyle = lg; L.rr(c, mx - 57, my, 114, 36, 4); c.fill();
        c.fillStyle = 'rgba(6,78,59,.13)'; c.font = '700 26px Consolas, monospace'; c.textAlign = 'center'; c.fillText('8,88 V', mx + 1, my + 28); c.fillStyle = '#053b2d'; c.fillText(z(z0.gleich ? 0 : z0.U, 2) + ' V', mx, my + 27); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(mx - 55, my + 1.5, 110, 2);
        c.fillStyle = '#e2e8f0'; c.font = '600 11px Segoe UI'; c.fillText('Voltmeter', mx, my + 54); for (const s of [-1, 1]) { c.fillStyle = '#05070a'; c.beginPath(); c.arc(mx + s * 62, my + 30, 5, 0, 7); c.fill(); c.strokeStyle = s * (z0.anodeLinks ? 1 : -1) < 0 ? '#3b82f6' : '#ef4444'; if (z0.gleich) c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke(); } }
      else { // Solarmotor: läuft schon mit wenigen Zehntel Volt (eine LED bräuchte mindestens etwa 1,8 V)
        const n = strom ? Math.min(1, z0.U / 1.2) : 0; motorW += n * 14 * dt; M.schatten(c, mx, by + 1, 130, 4, .25);
        c.fillStyle = '#1f2937'; L.rr(c, mx - 60, my + 22, 120, 16, 4); c.fill(); /* Anschlussleiste */
        const mg = c.createLinearGradient(0, my + 4, 0, my + 58); mg.addColorStop(0, '#f3f4f6'); mg.addColorStop(.22, '#c2c8d0'); mg.addColorStop(.6, '#8a93a0'); mg.addColorStop(1, '#3f4853'); c.fillStyle = mg; L.rr(c, mx - 44, my + 6, 88, 54, 10); c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(mx - 36, my + 9, 72, 1.6); c.strokeStyle = 'rgba(30,38,48,.3)'; c.lineWidth = 1; for (const xx of [-30, 30]) { c.beginPath(); c.moveTo(mx + xx, my + 8); c.lineTo(mx + xx, my + 58); c.stroke(); }
        c.fillStyle = M.metall(c, mx - 3, 0, 6, 0, false, 'chrom'); c.fillRect(mx - 3, my - 8, 6, 15); // Welle
        c.save(); c.translate(mx, my - 8); c.scale(1, .35); for (let k = 0; k < 3; k++) { const a = motorW + k * 2.094, pg = c.createLinearGradient(-30, -30, 30, 30); pg.addColorStop(0, '#fca5a5'); pg.addColorStop(.5, '#ef4444'); pg.addColorStop(1, '#991b1b'); c.fillStyle = pg; c.globalAlpha = n > .3 ? .6 : .95; c.beginPath(); c.ellipse(Math.cos(a) * 26, Math.sin(a) * 26, 25, 8, a, 0, 7); c.fill(); } if (n > .3) { c.globalAlpha = .16; c.fillStyle = '#ef4444'; c.beginPath(); c.arc(0, 0, 51, 0, 7); c.fill(); } c.restore(); c.globalAlpha = 1; c.fillStyle = '#7f1d1d'; c.beginPath(); c.arc(mx, my - 8, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(mx - 1.5, my - 9.5, 1.6, 0, 7); c.fill(); // Propeller
        c.fillStyle = '#1f2937'; c.font = '700 12px Segoe UI'; c.textAlign = 'center'; c.fillText('M', mx, my + 38); c.fillStyle = ink; c.font = '600 12px Segoe UI'; c.textAlign = 'left'; c.fillText(strom ? `Solarmotor dreht sich (${z(z0.U, 2)} V)` : 'Solarmotor', mx + 62, my - 4); c.textAlign = 'center'; }
      // Reaktionsgleichungen
      if (!z0.gleich) { const A = METALL[z0.anode], K = METALL[z0.kathode], e = A[2] * K[2] / (A[2] === K[2] ? A[2] : 1);
        const fa = K[2] === A[2] ? 1 : K[2], fk = K[2] === A[2] ? 1 : A[2], ne = A[2] * fa;
        c.textAlign = 'left'; c.font = '600 15px Segoe UI'; c.fillStyle = ink;
        c.fillText(`Oxidation (Minuspol): ${fa > 1 ? fa + ' ' : ''}${A[1]} → ${fa > 1 ? fa + ' ' : ''}${A[1]}${A[2] === 2 ? '²⁺' : '⁺'} + ${ne} e⁻`, 16, 26);
        c.fillText(`Reduktion (Pluspol): ${fk > 1 ? fk + ' ' : ''}${K[1]}${K[2] === 2 ? '²⁺' : '⁺'} + ${ne} e⁻ → ${fk > 1 ? fk + ' ' : ''}${K[1]}`, 16, 50); void e; }
      else { c.textAlign = 'left'; c.font = '600 15px Segoe UI'; c.fillStyle = L.farbe('warn'); c.fillText('Gleiche Metalle: keine Spannung – es braucht zwei verschiedene Metalle.', 16, 26); }
    });
    const wahlM = (w, set) => v.wahl(Object.entries(METALL).map(([k, m]) => [k, `${m[0]} (${m[3] > 0 ? '+' : ''}${zk(m[3], 2)} V)`]), w, x => { set(x); umsatz = 0; });
    v.regler.append(v.titel('Linke Halbzelle'), wahlM(links, x => { links = x; }), v.titel('Rechte Halbzelle'), wahlM(rechts, x => { rechts = x; }),
      v.titel('Angeschlossen'), v.wahl([['volt', 'Voltmeter (kein Strom)'], ['lampe', 'Solarmotor (Strom fließt)']], last, w => { last = w; }),
      v.knopf('↺ Elektroden erneuern', () => { umsatz = 0; }), v.text('Werte in Klammern: Standardpotenziale (Spannungsreihe). Gemessen wird bei 1 mol/L und 25 °C.'));
    v.schritte([
      { text: 'Links <b>Zink</b>, rechts <b>Kupfer</b> (Daniell-Element). Lies die Spannung ab.', pruef: () => links === 'zn' && rechts === 'cu' },
      { text: 'Schließe den <b>Solarmotor</b> an und beobachte die Elektroden eine Weile. Welche wird dünner, an welcher scheidet sich Metall ab?', pruef: () => last === 'lampe' && umsatz > 0.1, ziel: 'Solarmotor anschließen und etwas warten.', tipp: 'Ein Solarmotor läuft schon mit wenig Spannung. Eine LED bräuchte mindestens etwa 1,8 V – mehr, als die Zink-Kupfer-Zelle liefert.' },
      { text: 'Probiere mindestens <b>drei verschiedene Metallpaare</b>. Welches liefert die größte Spannung?', pruef: () => paare.size >= 3 },
      { text: 'Stelle zweimal <b>dasselbe Metall</b> ein. Was misst du?', pruef: () => links === rechts },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => { const sorted = Object.values(METALL).sort((a, b) => a[3] - b[3]);
      return [v.tabelle(['Metall', 'Standardpotenzial E°', ''], sorted.map(m => [m[0] + ' / ' + m[1] + (m[2] === 2 ? '²⁺' : '⁺'), (m[3] > 0 ? '+' : '') + z(m[3], 2) + ' V', m[3] < 0 ? 'unedel' : 'edel'])),
        v.merke('Spannung:', 'U = E°(Pluspol) − E°(Minuspol). Je weiter zwei Metalle in der Spannungsreihe auseinanderstehen, desto größer die Spannung (Zink/Kupfer: 0,34 V − (−0,76 V) = 1,10 V).'),
        v.merke('Was passiert:', 'Am unedleren Metall (Minuspol) werden Metallatome zu Ionen oxidiert – die Elektrode löst sich langsam auf. Die Elektronen fließen durch den Draht zum edleren Metall (Pluspol); dort werden Metall-Ionen zu Metall reduziert. Die Salzbrücke schließt den Stromkreis durch wandernde Ionen.'),
        v.merke('Alltag:', 'Batterien und Akkus nutzen genau diese Redoxreaktionen. Alte Batterien gehören in die Sammelbox – sie enthalten wertvolle und teils giftige Stoffe.')]; });
    v.intern = { zelle: (a, b) => { links = a; rechts = b; return zelle(); } };
  }
});

// =====================================================================
// Kunststoffe trennen (Schwimm-Sink-Verfahren): Ein Teilchen schwimmt, wenn seine Dichte kleiner ist als die der Flüssigkeit.
// =====================================================================
const KST = { pp: ['PP', 'Polypropylen', 0.90, '5'], ld: ['PE-LD', 'Polyethylen (weich)', 0.92, '4'], hd: ['PE-HD', 'Polyethylen (hart)', 0.95, '2'], ps: ['PS', 'Polystyrol', 1.05, '6'], pet: ['PET', 'Polyethylenterephthalat', 1.38, '1'], pvc: ['PVC', 'Polyvinylchlorid', 1.39, '3'] };
const FL = { alk: ['Spiritus-Wasser-Gemisch', 0.93, 'rgba(240,245,255,.5)'], wasser: ['Wasser', 1.00, 'rgba(186,230,253,.55)'], salz: ['gesättigte Kochsalzlösung', 1.20, 'rgba(203,213,225,.6)'], cacl: ['Calciumchlorid-Lösung', 1.40, 'rgba(226,232,240,.65)'] };
L.versuch({ id: 'kunststoffe', fach: 'chemie', bereich: 'Elektrochemie & Nachhaltigkeit', icon: '♻️', titel: 'Kunststoffe trennen (Recycling)', jg: '7–10',
  kurz: 'Gemischte Kunststoff-Schnipsel nach ihrer Dichte trennen: in Wasser, Salzlösung oder Alkohol-Gemisch schwimmen oder sinken – wie in der Recyclinganlage.',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal;
    /* Mahlgut aus Verpackungen: gedeckte Kunststofffarben, teils glasklar (Flaschen), teils milchig (Kanister, Becher) – Farbe sagt nichts über die Sorte */
    const rnd = L.zufall(5), farben = [
      { f: 'rgba(222,236,242,.5)', k: 'rgba(90,120,140,.95)', klar: 1 }, { f: 'rgba(140,190,155,.46)', k: 'rgba(55,105,75,.85)', klar: 1 }, { f: 'rgba(150,186,214,.42)', k: 'rgba(60,100,140,.85)', klar: 1 },
      { f: '#ecebe3', k: '#a6a499' }, { f: 'rgba(238,238,229,.8)', k: '#97978c' }, { f: '#f4f3ee', k: '#b3b1a6' }, { f: '#2f5d8f', k: '#1c3a5c' }, { f: '#a8352f', k: '#6e1f1b' },
      { f: '#2a2b2e', k: '#0d0d0f' }, { f: '#d2ad3c', k: '#86691e' }, { f: '#8b9399', k: '#5a6166' }, { f: '#41744b', k: '#264a2d' }];
    /* jede Flocke bekommt einen eigenen, unregelmäßigen Umriss (gerissene, flache Scherbe von 4–9 mm) */
    const flocke = () => { const n = 6 + Math.floor(rnd() * 4), r0 = 6.5 + rnd() * 4.5, P = []; let a = rnd() * 6.3;
      for (let q = 0; q < n; q++) { a += (Math.PI * 2 / n) * (.55 + rnd() * .9); const r = r0 * (.55 + rnd() * .6) * (q % 2 ? 1 : 1.15); P.push(Math.cos(a) * r * 1.25, Math.sin(a) * r); } return P; };
    const mischung = Object.keys(KST).flatMap(k => Array.from({ length: 6 }, () => ({ k, f: farben[Math.floor(rnd() * farben.length)], w: rnd() * 6.3, P: flocke(), x: 0, y: 0, ziel: 0 })));
    let fraktionen = [{ name: 'Mischung', teile: mischung }], aktiv = 0, fl = 'wasser', becken = null, zeit = 0, schritte = 0, getrennt = [];
    const einfuellen = () => { const f = fraktionen[aktiv]; if (!f || !f.teile.length) return; becken = { fl, teile: f.teile.map(t => ({ ...t, x: (Math.random() - .5) * .84, y: .03 + Math.random() * .3, vy: 0 })), quelle: aktiv, t: 0 }; fraktionen.splice(aktiv, 1); aktiv = -1; schritte++; };
    const abtrennen = () => { if (!becken) return; const rho = FL[becken.fl][1], oben = becken.teile.filter(t => KST[t.k][2] < rho), unten = becken.teile.filter(t => KST[t.k][2] >= rho);
      if (oben.length) fraktionen.push({ name: `schwimmt in ${FL[becken.fl][0]}`, teile: oben }); if (unten.length) fraktionen.push({ name: `sinkt in ${FL[becken.fl][0]}`, teile: unten });
      getrennt.push({ fl: becken.fl, oben: [...new Set(oben.map(t => t.k))], unten: [...new Set(unten.map(t => t.k))] }); becken = null; aktiv = fraktionen.length - 1; zeichneListe(); v.aktualisiere(); };
    /* Kunststoff-Flocke (Mahlgut): dünne, unregelmäßige Scherbe; sy = Neigung (1 = von oben, klein = fast von der Kante).
       Opake Flocken mit schmaler Materialkante, klare Flocken (PET-Flasche) durchscheinend mit Lichtkante. */
    const schnipsel = (t, s = 1, sy = .6) => { const P = t.P, m = t.f, pf = dy => { c.beginPath(); for (let q = 0; q < P.length; q += 2) c.lineTo(P[q] * s, P[q + 1] * s * sy + dy); c.closePath(); };
      if (!m.klar) { pf(Math.max(.8, 1.6 * s * (1 - sy * .6))); c.fillStyle = m.k; c.fill(); }
      pf(0); c.fillStyle = m.f; c.fill();
      const g = c.createLinearGradient(-8 * s, -6 * s * sy, 8 * s, 6 * s * sy); g.addColorStop(0, `rgba(255,255,255,${m.klar ? .34 : .2})`); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${m.klar ? .05 : .16})`); c.fillStyle = g; c.fill();
      c.strokeStyle = m.k; c.lineWidth = m.klar ? .9 : .6; c.stroke();
      if (m.klar) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .8; c.beginPath(); c.moveTo(P[0] * s * .8, P[1] * s * sy * .8); c.lineTo(P[2] * s * .8, P[3] * s * sy * .8); c.stroke(); } };
    const KURZ = { alk: 'Spiritus + Wasser', wasser: 'Wasser', salz: 'NaCl-Lösung (ges.)', cacl: 'CaCl₂-Lösung' };
    /* Vorratsflasche mit Schliffstopfen und Etikett */
    const flasche = (x, boden, b, hh, farbe, zeile1, zeile2) => { const sch = boden - hh * .74, hals = b * .36, oben = boden - hh, r = 7;
      const form = k => { k.beginPath(); k.moveTo(x - hals / 2, oben); k.lineTo(x - hals / 2, sch - 12); k.quadraticCurveTo(x - hals / 2, sch, x - b / 2 + 4, sch + 8); k.quadraticCurveTo(x - b / 2, sch + 12, x - b / 2, sch + 22); k.lineTo(x - b / 2, boden - r); k.quadraticCurveTo(x - b / 2, boden, x - b / 2 + r, boden); k.lineTo(x + b / 2 - r, boden); k.quadraticCurveTo(x + b / 2, boden, x + b / 2, boden - r); k.lineTo(x + b / 2, sch + 22); k.quadraticCurveTo(x + b / 2, sch + 12, x + b / 2 - 4, sch + 8); k.quadraticCurveTo(x + hals / 2, sch, x + hals / 2, sch - 12); k.lineTo(x + hals / 2, oben); };
      M.schatten(c, x, boden + 2, b * 1.25, 6, .3);
      M.glas(c, form, { x: x - b / 2, y: oben, w: b, h: hh }, () => M.fluessigkeit(c, x - b / 2, x + b / 2, sch + 26, boden, farbe, 0, zeit, { xl: x - b / 2 + 1, xr: x + b / 2 - 1 }));
      const sg = c.createLinearGradient(x - hals / 2 - 4, 0, x + hals / 2 + 4, 0); sg.addColorStop(0, 'rgba(150,180,205,.75)'); sg.addColorStop(.3, 'rgba(250,253,255,.95)'); sg.addColorStop(1, 'rgba(130,160,188,.8)'); c.fillStyle = sg; L.rr(c, x - hals / 2 - 5, oben - 13, hals + 10, 9, 3); c.fill(); c.strokeStyle = M.kante(); c.lineWidth = 1; c.stroke(); c.fillRect(x - hals / 2 + 1.5, oben - 4, hals - 3, 12); c.strokeRect(x - hals / 2 + 1.5, oben - 4, hals - 3, 12);
      const ey = sch + 34, eh = Math.min(46, boden - ey - 12); c.fillStyle = '#fbfaf5'; L.rr(c, x - b / 2 + 5, ey, b - 10, eh, 3); c.fill(); c.strokeStyle = 'rgba(60,70,85,.55)'; c.lineWidth = 1; c.stroke(); const lg = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); lg.addColorStop(0, 'rgba(0,0,0,.16)'); lg.addColorStop(.25, 'rgba(0,0,0,0)'); lg.addColorStop(.8, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = lg; c.fill();
      c.fillStyle = '#111827'; c.textAlign = 'center'; c.font = M.font(12, 700); c.fillText(zeile1, x, ey + eh * .42, b - 16); c.font = M.font(12); c.fillText(zeile2, x, ey + eh * .8, b - 16); };
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .88, { raum: true }), bw = Math.min(360, W * .36), bh = Math.min(tisch - 80, 340), bx = W * .4, ob = tisch - bh * .85;
      const flu = becken ? FL[becken.fl] : FL[fl], flK = becken ? becken.fl : fl;
      if (bx - bw / 2 > 170) flasche(bx - bw / 2 - 86, tisch, 96, Math.min(190, bh * .62), flu[2], KURZ[flK], `ρ = ${z(flu[1], 2)} g/cm³`);
      M.becherglas(c, bx, tisch, bw, bh, ob, flu[2], { welle: becken && becken.t < 2 ? 1.5 : .3, zeit, skala: { n: 8, t: i => i * 100 + ' mL' }, innen: () => {
        if (!becken) return; becken.t += dt; const rho = FL[becken.fl][1];
        becken.teile.forEach((t, i) => { const d = KST[t.k][2] - rho, tief = tisch - ob; /* sinkt, wenn dichter als die Flüssigkeit; schwimmende Flocken liegen flach auf der Oberfläche (knapp eingetaucht), gesunkene in Lagen auf dem Boden */
          const zielY = d < 0 ? (1.2 + (i % 3) * .6) / tief : 1 - (6 + ((i * 53) % 4) * 3.2) / tief, vor = t.y;
          t.y += (zielY - t.y) * Math.min(1, dt * (.7 + Math.min(.4, Math.abs(d)) * 7)); t.vy = (t.y - vor) / Math.max(dt, 1e-3); t.w += dt * (.3 + Math.min(4, Math.abs(t.vy) * 9));
          const ruhe = L.clamp(1 - Math.abs(t.vy) * 6, 0, 1), px = bx + t.x * bw * 1.02 + Math.sin(t.w * .7 + i) * 1.5 * (d < 0 ? ruhe : 0), py = ob + t.y * tief + (d < 0 ? Math.sin(zeit * 1.7 + i) * .6 * ruhe : 0);
          const sy = ruhe * (d < 0 ? .3 : .36) + (1 - ruhe) * (.25 + .6 * Math.abs(Math.sin(t.w + i)));
          c.save(); c.translate(px, py); c.rotate((1 - ruhe) * Math.sin(t.w * .8 + i) * .9 + ruhe * Math.sin(i * 2.1) * .05); schnipsel(t, 1.45, sy);
          if (d < 0 && ruhe > .3) { /* der eingetauchte Teil der Flocke liegt unter der Wasserlinie und wird von der Flüssigkeit überdeckt */
            c.beginPath(); c.rect(-30, ob + .6 - py, 60, 20); c.clip(); c.beginPath(); for (let q = 0; q < t.P.length; q += 2) c.lineTo(t.P[q] * 1.45, t.P[q + 1] * 1.45 * sy); c.closePath(); c.fillStyle = flu[2]; c.fill(); c.fill(); }
          c.restore(); }); } });
      M.text(c, `Trennbecken: ${flu[0]} (Dichte ${z(flu[1], 2)} g/cm³)`, bx, tisch + 24, { stufe: 'titel', al: 'center', halo: true });
      // Vorratsschalen der Fraktionen
      const sx0 = Math.min(W - 220, bx + bw / 2 + 40); fraktionen.forEach((f, i) => { const y = 30 + i * 74; if (y > tisch - 60) return; /* Sortierschale aus Kunststoff mit vertiefter Mulde */
        const dk = L.dunkel(); M.karte(c, sx0, y, 200, 64, { aktiv: i === aktiv, streifen: false });
        const mg = c.createLinearGradient(0, y + 23, 0, y + 59); mg.addColorStop(0, dk ? '#141b26' : '#c3ccd6'); mg.addColorStop(.3, dk ? '#1c2533' : '#e9eef3'); mg.addColorStop(1, dk ? '#263143' : '#f6f8fa'); c.fillStyle = mg; L.rr(c, sx0 + 6, y + 23, 188, 36, 8); c.fill(); c.strokeStyle = dk ? 'rgba(0,0,0,.5)' : 'rgba(100,116,139,.45)'; c.lineWidth = 1; c.stroke();
        f.teile.slice(0, 16).forEach((t, k) => { c.save(); c.translate(sx0 + 21 + (k % 8) * 22.6, y + 34 + Math.floor(k / 8) * 14 + (k % 3)); c.rotate(Math.sin(k * 7.3 + i) * .5); schnipsel(t, .74, .7); c.restore(); }); M.text(c, `${f.name} (${f.teile.length})`.slice(0, 32), sx0 + 10, y + 18, { stufe: 'leicht' }); });
      M.status(c, becken ? (becken.t < 3 ? 'Abwarten … die Schnipsel schwimmen auf oder sinken ab.' : '✓ Getrennt – jetzt „Abschöpfen und absieben“.') : 'Fraktion wählen, Flüssigkeit wählen, einfüllen.');
    });
    const liste = h('div'), zeichneListe = () => { liste.innerHTML = ''; liste.append(v.wahl(fraktionen.map((f, i) => [i, `${f.name} (${f.teile.length})`]), aktiv, w => { aktiv = w; })); };
    zeichneListe();
    v.regler.append(v.titel('Welche Schnipsel?'), liste, v.titel('Trennflüssigkeit'), v.wahl(Object.entries(FL).map(([k, f]) => [k, `${f[0]} (${z(f[1], 2)})`]), fl, w => { fl = w; }),
      h('div', { class: 'reihe' }, v.knopf('⬇ Einfüllen', () => { if (becken) return L.toast('Erst das Becken leeren (abschöpfen).'); einfuellen(); zeichneListe(); }, 'prim'), v.knopf('🥄 Abschöpfen und absieben', abtrennen)),
      v.knopf('↺ Neue Mischung', () => { fraktionen = [{ name: 'Mischung', teile: mischung.map(t => ({ ...t })) }]; aktiv = 0; becken = null; getrennt = []; zeichneListe(); }),
      v.text('Die Farben verraten nichts über die Kunststoffart – wie bei echtem Plastikmüll. Dichte in g/cm³.'));
    v.schritte([
      { text: 'Fülle die <b>Mischung</b> in <b>Wasser</b>. Was beobachtest du?', pruef: () => getrennt.some(g => g.fl === 'wasser') || (becken && becken.fl === 'wasser') },
      { text: '<b>Abschöpfen und absieben</b>: Jetzt hast du zwei Fraktionen. Welche Kunststoffe sind leichter als Wasser?', pruef: () => getrennt.length >= 1 },
      { text: 'Trenne die <b>schwimmenden</b> Schnipsel weiter mit dem <b>Spiritus-Wasser-Gemisch</b> (0,93 g/cm³).', pruef: () => getrennt.some(g => g.fl === 'alk') },
      { text: 'Trenne die <b>sinkenden</b> Schnipsel mit <b>Kochsalzlösung</b> (1,20 g/cm³).', pruef: () => getrennt.some(g => g.fl === 'salz') },
      { text: 'Versuche, die schwersten Schnipsel mit <b>Calciumchlorid-Lösung</b> zu trennen. Gelingt es?', pruef: () => getrennt.some(g => g.fl === 'cacl'), tipp: 'PET (1,38) und PVC (1,39) haben fast dieselbe Dichte.' },
      { text: 'Öffne die <b>📊 Auswertung</b>: Welche Kunststoffe sind in deinen Fraktionen?' }
    ]);
    v.auswertung(() => [v.tabelle(['Fraktion', 'enthält'], fraktionen.map(f => [f.name, [...new Set(f.teile.map(t => KST[t.k][0]))].join(', ')])),
      v.tabelle(['Kunststoff', 'Recycling-Code', 'Dichte'], Object.values(KST).map(k => [`${k[0]} (${k[1]})`, k[3], z(k[2], 2) + ' g/cm³'])),
      v.merke('Schwimm-Sink-Verfahren:', 'Ein Stoff schwimmt in einer Flüssigkeit, wenn seine Dichte kleiner ist als die der Flüssigkeit. Mit Flüssigkeiten verschiedener Dichte lassen sich Kunststoffe nacheinander trennen.'),
      v.merke('Grenzen:', 'PET und PVC haben fast die gleiche Dichte und lassen sich so nicht trennen. In Recyclinganlagen nutzt man deshalb zusätzlich z. B. Infrarot-Sensoren. Sortenreine Kunststoffe lassen sich viel besser wiederverwerten.')]);
    v.intern = { trennt: (sorten, f) => sorten.map(k => KST[k][2] < FL[f][1] ? 'schwimmt' : 'sinkt') };
  }
});

// =====================================================================
// pH-Wert im Alltag: Haushaltsstoffe mit Universalindikator; Verdünnungsreihe einer starken Säure/Lauge.
// Starke Säure: c(H₃O⁺) = c/2 + √(c²/4 + Kw) → pH geht bei Verdünnung gegen 7, aber nie darüber.
// =====================================================================
const STOFFE = [['Zitronensaft', 2.4], ['Cola', 2.5], ['Essig', 2.9], ['Apfelsaft', 3.5], ['Kaffee', 5.0], ['Milch', 6.7], ['Leitungswasser', 7.5], ['Natron-Lösung', 8.3], ['Seifenlauge', 10.0], ['Kalkwasser', 12.4], ['Rohrreiniger', 13.5]];
/* Eigenfarbe der Proben vor der Indikatorzugabe (aufgehellt, damit die Indikatorfarbe erkennbar bleibt) */
const EIGENFARBE = { Zitronensaft: [248, 244, 196], Cola: [214, 178, 138], Apfelsaft: [244, 226, 160], Kaffee: [205, 170, 132], Milch: [250, 250, 246], Seifenlauge: [228, 236, 240] };
L.versuch({ id: 'phalltag', fach: 'chemie', bereich: 'Säuren & Laugen', icon: '🌈', titel: 'pH-Wert im Alltag', jg: '7–9',
  kurz: 'Haushaltsstoffe mit Universalindikator prüfen und auf der pH-Skala einordnen; Verdünnungsreihe: Wie ändert sich der pH-Wert beim Verdünnen?',
  start(v) {
    const C = v.canvas(), c = C.ctx, M = L.mal, UI = L.INDIKATOR.universal;
    let modus = 'alltag', zeit = 0, roehrchen = [], geprueft = new Set(), tropfer = null, start = 'saeure';
    const KW = 1e-14, phStark = (cc, saeure) => { const hp = cc / 2 + Math.sqrt(cc * cc / 4 + KW); return saeure ? -Math.log10(hp) : 14 + Math.log10(hp); };
    const neu = () => { if (modus === 'alltag') roehrchen = STOFFE.map(([n, p]) => ({ name: n, pH: p, ind: 0, farbe: 0 }));
      else { const c0 = 0.1, s = start === 'saeure'; roehrchen = Array.from({ length: 8 }, (_, i) => ({ name: (s ? 'Salzsäure' : 'Natronlauge') + ` 1:${(10 ** i).toLocaleString('de-DE')}`, pH: phStark(c0 / 10 ** i, s), ind: 0, farbe: 0, kurz: i ? `1:10${i > 1 ? hoch(i) : ''}`.replace('1:101', '1:10') : 'unverdünnt', konz: c0 / 10 ** i })); } };
    const hoch = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    neu(); let geo = [];
    v.zeiger(C.cv, { down: p => { const r = geo.find(g => Math.abs(p.x - g.x) < g.b && p.y > g.oben - 40 && p.y < g.unten); if (r) { const ro = roehrchen[r.i]; tropfer = { x: r.x, y: r.oben - 50, t: 0, i: r.i }; ro.ind = Math.min(3, ro.ind + 1); geprueft.add(modus + ':' + r.i); v.aktualisiere(); } } });
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, ink = L.farbe('text'); c.clearRect(0, 0, W, H);
      const tisch = M.labor(c, W, H, .8, { raum: true }), n =roehrchen.length, ab = Math.min(110, (W - 80) / n), b = Math.min(40, ab * .5), hh = Math.min(b * 7.5, tisch * .6), x0 = (W - ab * (n - 1)) / 2, tf = 9; /* Reagenzglas etwa 16 × 2 cm; tf = sichtbare Tiefe der Brettoberseiten */
      // Reagenzglasständer
      // Holzständer: Seitenwände und Bodenbrett hinten, das obere Lochbrett wird nach den Gläsern gezeichnet
      const holz = (x, y, w, hh2) => { if (w <= 0) return; const g = c.createLinearGradient(0, y, 0, y + hh2); g.addColorStop(0, '#e2b47c'); g.addColorStop(.12, '#d19c62'); g.addColorStop(1, '#96602f'); c.fillStyle = g; c.fillRect(x, y, w, hh2); c.save(); c.beginPath(); c.rect(x, y, w, hh2); c.clip(); c.strokeStyle = 'rgba(110,65,25,.22)'; c.lineWidth = 1; const quer = w > hh2; for (let i = 0; i < (quer ? hh2 : w); i += 3.2) { c.beginPath(); if (quer) { c.moveTo(x, y + i); c.bezierCurveTo(x + w * .3, y + i + 1.6, x + w * .6, y + i - 1.6, x + w, y + i + .8); } else { c.moveTo(x + i, y); c.bezierCurveTo(x + i + 1.6, y + hh2 * .3, x + i - 1.6, y + hh2 * .6, x + i + .8, y + hh2); } c.stroke(); } c.fillStyle = 'rgba(255,240,215,.5)'; c.fillRect(x, y, w, 1.5); c.fillStyle = 'rgba(60,30,8,.25)'; c.fillRect(x, y + hh2 - 2, w, 2); c.restore(); c.strokeStyle = 'rgba(80,45,15,.6)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, hh2 - 1); }; /* Buchenholz mit Maserung, Lichtkante oben */
      const rx0 = x0 - ab / 2 - 8, rw = ab * n + 16, bY = tisch - hh * .35;
      /* Oberseite eines Bretts (von schräg oben gesehen), heller als die Stirnseite */
      const deckel = (x, y, w) => { const g = c.createLinearGradient(0, y - tf, 0, y); g.addColorStop(0, '#c48d55'); g.addColorStop(1, '#ebc28e'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 6, y - tf); c.lineTo(x + w - 6, y - tf); c.lineTo(x + w, y); c.lineTo(x, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(110,65,25,.35)'; c.lineWidth = .8; c.stroke(); };
      M.schatten(c, rx0 + rw / 2, tisch + 2, rw * 1.06, 7, .28); holz(rx0, bY - 2, 14, tisch - bY + 2); holz(rx0 + rw - 14, bY - 2, 14, tisch - bY + 2); deckel(rx0, tisch - 12, rw); holz(rx0, tisch - 12, rw, 12);
      const lochR = b / 2 + 3; deckel(rx0, bY, rw); roehrchen.forEach((r, i) => { const x = x0 + i * ab, g = c.createLinearGradient(0, bY - tf, 0, bY); g.addColorStop(0, 'rgba(40,20,4,.95)'); g.addColorStop(1, 'rgba(90,50,15,.85)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, bY - tf / 2, lochR, tf / 2 - .5, 0, 0, 7); c.fill(); }); /* Bohrungen im oberen Brett */
      geo = [];
      roehrchen.forEach((r, i) => { const x = x0 + i * ab, oben = tisch - hh - 12 - tf * .5, fuell = oben + hh * .45; if (r.ind) r.farbe = Math.min(1, r.farbe + dt * 0.8); // Indikator verteilt sich allmählich
        const col = UI.farbe(r.pH), a = .88 * r.farbe * Math.min(1, r.ind / 2 + .5), basis = EIGENFARBE[r.name] || (L.dunkel() ? [200, 215, 230] : [236, 242, 247]), misch = [0, 1, 2].map(k => Math.round(basis[k] * (1 - a) + col[k] * a));
        M.reagenzglas(c, x, oben, b, hh, fuell, `rgba(${misch.join(',')},.92)`, { welle: tropfer && tropfer.i === i ? .8 : .2, zeit });
        geo.push({ x, b, oben, unten: tisch, i });
        c.save(); c.translate(x, tisch + 14); c.rotate(-.5); c.fillStyle = ink; c.font = '600 12px Segoe UI'; c.textAlign = 'right'; c.fillText(modus === 'alltag' ? r.name : r.kurz, 0, 0); c.restore();
        if (r.farbe > .6) { c.fillStyle = ink; c.font = '700 13px Segoe UI'; c.textAlign = 'center'; c.fillText(`pH ≈ ${zk(Math.round(r.pH * 10) / 10, 1)}`, x, oben - 12); } });
      // oberes Lochbrett: Die Gläser stecken in Bohrungen
      { /* vorderer Lochrand liegt vor dem Glas, die Stirnseite des Bretts verdeckt die Gläser auf ihrer Höhe */
        roehrchen.forEach((r, i) => { const x = x0 + i * ab, g = c.createLinearGradient(0, bY - tf, 0, bY); g.addColorStop(0, '#c48d55'); g.addColorStop(1, '#ebc28e'); c.fillStyle = g; c.beginPath(); c.ellipse(x, bY - tf / 2, lochR, tf / 2 - .5, 0, 0, Math.PI); c.lineTo(x - lochR - 1, bY); c.lineTo(x + lochR + 1, bY); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(70,38,10,.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, bY - tf / 2, lochR, tf / 2 - .5, 0, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(255,240,215,.6)'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, bY - tf / 2 + 1.2, lochR, tf / 2 - .5, 0, .2, Math.PI - .2); c.stroke(); });
        holz(rx0, bY, rw, 16); }
      // Tropfpipette mit Universalindikator
      if (tropfer) { tropfer.t += dt; const y = tropfer.y + Math.min(1, tropfer.t * 2) * 10, px = tropfer.x; /* Tropfpipette: Glasrohr mit ausgezogener Spitze, Gummihütchen; Universalindikator ist in der Flasche grün */
        const gg = c.createLinearGradient(px - 5, 0, px + 5, 0); gg.addColorStop(0, 'rgba(170,196,216,.9)'); gg.addColorStop(.3, 'rgba(255,255,255,.95)'); gg.addColorStop(.7, 'rgba(226,238,247,.9)'); gg.addColorStop(1, 'rgba(140,168,192,.9)');
        c.beginPath(); c.moveTo(px - 5, y - 70); c.lineTo(px - 5, y - 26); c.quadraticCurveTo(px - 4.5, y - 16, px - 1.6, y - 8); c.lineTo(px - 1.6, y); c.lineTo(px + 1.6, y); c.lineTo(px + 1.6, y - 8); c.quadraticCurveTo(px + 4.5, y - 16, px + 5, y - 26); c.lineTo(px + 5, y - 70); c.closePath(); c.fillStyle = gg; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(22,163,74,.75)'; c.fillRect(px - 5, y - 44 + Math.min(1, tropfer.t) * 14, 10, 50); c.restore(); c.strokeStyle = M.kante(); c.lineWidth = 1.1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(px - 3, y - 66, 1.3, 38);
        const hg = c.createRadialGradient(px - 3, y - 88, 1, px, y - 82, 15); hg.addColorStop(0, '#fca5a5'); hg.addColorStop(.5, '#dc2626'); hg.addColorStop(1, '#7f1d1d'); c.fillStyle = hg; c.beginPath(); c.moveTo(px - 6.5, y - 66); c.lineTo(px - 6.5, y - 74); c.bezierCurveTo(px - 11, y - 80, px - 9, y - 98, px, y - 98); c.bezierCurveTo(px + 9, y - 98, px + 11, y - 80, px + 6.5, y - 74); c.lineTo(px + 6.5, y - 66); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,10,10,.6)'; c.lineWidth = 1; c.stroke();
        if (tropfer.t > .3 && tropfer.t < 1) { const ty = y + 4 + (tropfer.t - .3) * 160; c.fillStyle = '#16a34a'; c.beginPath(); c.moveTo(px, ty - 7); c.bezierCurveTo(px + 1, ty - 3, px + 4, ty - 1, px + 4, ty + 1.5); c.arc(px, ty + 1.5, 4, 0, Math.PI); c.bezierCurveTo(px - 4, ty - 1, px - 1, ty - 3, px, ty - 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(px - 1.3, ty + .5, 1.1, 0, 7); c.fill(); } if (tropfer.t > 1.4) tropfer = null; }
      // pH-Skala
      const sx = 40, sw = W - 80, sy = 26; M.karte(c, sx - 20, sy - 12, sw + 40, 80, { streifen: false }); for (let i = 0; i < 140; i++) { const ph = i / 10; c.fillStyle = `rgb(${UI.farbe(ph).join(',')})`; c.fillRect(sx + sw * i / 140, sy, sw / 140 + 1, 22); }
      c.fillStyle = ink; c.font = '12px Segoe UI'; c.textAlign = 'center'; for (let p = 0; p <= 14; p++) c.fillText(String(p), sx + sw * p / 14, sy + 38);
      c.font = '600 13px Segoe UI'; c.fillText('sauer', sx + sw * .2, sy + 56); c.fillText('neutral', sx + sw * .5, sy + 56); c.fillText('alkalisch', sx + sw * .8, sy + 56);
      roehrchen.forEach((r, i) => { if (r.farbe < .6) return; const x = sx + sw * r.pH / 14; c.fillStyle = ink; c.beginPath(); c.moveTo(x, sy + 22); c.lineTo(x - 5, sy + 30); c.lineTo(x + 5, sy + 30); c.fill(); void i; });
      M.text(c, 'Reagenzglas antippen = einen Tropfen Universalindikator hineingeben', 16, H - 14, { stufe: 'hinweis', halo: true });
    });
    v.regler.append(v.titel('Versuch'), v.wahl([['alltag', 'Haushaltsstoffe'], ['verduennung', 'Verdünnungsreihe']], modus, w => { modus = w; neu(); }),
      v.titel('Verdünnungsreihe mit'), v.wahl([['saeure', 'Salzsäure 0,1 mol/L'], ['lauge', 'Natronlauge 0,1 mol/L']], start, w => { start = w; if (modus === 'verduennung') neu(); }),
      v.knopf('💧 In alle Gläser Indikator', () => { roehrchen.forEach((r, i) => { r.ind = Math.max(1, r.ind); geprueft.add(modus + ':' + i); }); v.aktualisiere(); }, 'prim'), v.knopf('↺ Neue Gläser', neu),
      v.text('Die pH-Werte der Haushaltsstoffe sind typische Werte – je nach Produkt etwas anders. Stark gefärbte Proben (Cola, Kaffee) sind hier heller dargestellt, damit man die Indikatorfarbe erkennt – in Wirklichkeit prüft man sie besser mit pH-Papier oder einem pH-Messgerät. Vorsicht: Rohrreiniger und Kalkwasser sind ätzend!'));
    v.schritte([
      { text: 'Gib in <b>jedes Reagenzglas</b> einen Tropfen Universalindikator (antippen). Ordne die Stoffe nach der Farbe.', pruef: () => [...geprueft].filter(g => g.startsWith('alltag')).length >= STOFFE.length },
      { text: 'Welche Stoffe sind <b>sauer</b>, welche <b>neutral</b>, welche <b>alkalisch</b>? Vergleiche mit der pH-Skala oben.' },
      { text: 'Wechsle zur <b>Verdünnungsreihe</b> (Salzsäure). Jedes Glas ist 10-mal stärker verdünnt als das vorige. Gib Indikator hinzu.', pruef: () => [...geprueft].filter(g => g.startsWith('verduennung')).length >= 6 },
      { text: 'Um wie viel ändert sich der pH-Wert pro Verdünnungsschritt? Wird die Salzsäure durch Verdünnen jemals alkalisch?', tipp: 'Verdünnen mit Wasser nähert den pH-Wert immer mehr an 7 an – aber eine Säure wird dadurch nie alkalisch.' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.auswertung(() => [modus === 'alltag' ? v.tabelle(['Stoff', 'typischer pH-Wert', ''], STOFFE.map(([n, p]) => [n, zk(p, 1), p < 6.5 ? 'sauer' : p > 7.5 ? 'alkalisch' : 'neutral'])) : v.tabelle(['Lösung', 'Konzentration', 'pH-Wert'], roehrchen.map(r => [r.kurz, r.konz.toExponential(0).replace('e-', ' · 10⁻').replace(/(\d+)$/, x => x.replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) + ' mol/L', z(r.pH, 2)])),
      v.merke('pH-Skala:', 'pH < 7 sauer, pH = 7 neutral, pH > 7 alkalisch. Je kleiner der pH-Wert, desto saurer; je größer, desto stärker alkalisch.'),
      v.merke('Verdünnen:', 'Wird eine starke Säure 10-fach verdünnt, steigt der pH-Wert um 1. Der pH-Wert nähert sich beim Verdünnen der 7 – Säuren werden nicht alkalisch, Laugen nicht sauer.'),
      v.merke('Sicherheit:', 'Säuren und Laugen können ätzend sein (Schutzbrille!). Zum Verdünnen gilt: „Erst das Wasser, dann die Säure, sonst geschieht das Ungeheure.“')]);
    v.intern = { phStark };
  }
});
})();
