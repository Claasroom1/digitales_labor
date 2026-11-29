// Digitales Labor – Nährstoffnachweise (Biologie, Ernährung): Stärke, Traubenzucker, Zucker (Fehling), Fett und Eiweiß in Lebensmitteln.
// Eigene Umsetzung. Nachweise: Stärke + Iod-Kaliumiodid-Lösung → blauschwarz; Glucose-Teststreifen (Enzym-Teststreifen, nur Glucose) →
// Testfeld wird grün (Farbskala laut Packung); Fehling-Probe (Fehling I + II, im Wasserbad erhitzen) → ziegelroter Niederschlag (Cu2O)
// mit reduzierenden Zuckern (Glucose, Fructose, Milchzucker; nicht Saccharose, nicht Stärke); Fettfleckprobe → durchscheinender Fleck
// bleibt nach dem Trocknen; Biuret-Probe (Natronlauge + Kupfersulfat) → violett mit Eiweiß.
// Fachliche Feinheiten: Milchzucker zeigt der Glucose-Streifen nicht an, Fehling schon. Eiklar enthält etwa 0,4 % freie Glucose
// (empfindliche Streifen schwach grün); in der Fehling-Probe färbt das Eiweiß die Lösung blauviolett und gerinnt, ein ziegelroter
// Niederschlag ist nicht zu erkennen. Brot und Nuss: Eiweiß über Biuret. Kartoffel: Eiweißgehalt (≈ 2 %) zu gering für einen deutlichen Farbumschlag.
'use strict';
(function () {
const h = L.h, z = L.z, M = L.mal;
const mix = (a, b, t) => a.map((q, i) => Math.round(q + (b[i] - q) * t));
const kl = t => t < 0 ? 0 : t > 1 ? 1 : t;
const ease = t => { t = kl(t); return t * t * (3 - 2 * t); };
const rgba = (f, a) => `rgba(${f[0]},${f[1]},${f[2]},${(+a).toFixed(3)})`;
const LM = {
  kartoffel: { name: 'Kartoffel', kurz: 'Kartoffel', ab: 'K', icon: '🥔', vor: 'Kartoffel roh fein reiben und mit etwas Wasser aufschlämmen.', f: [236, 228, 204], a: .86, trueb: .3, fest: 1, r: { iod: 1, streifen: 0, fehling: 0, fett: 0, biuret: 0 } },
  brot: { name: 'Brot (Weißbrot)', kurz: 'Brot', ab: 'B', icon: '🍞', vor: 'Brot zerkrümeln und mit Wasser verrühren.', f: [228, 208, 166], a: .86, trueb: .28, fest: 1, r: { iod: 1, streifen: 0, fehling: 0, fett: 0, biuret: .5 } },
  apfelsaft: { name: 'Apfelsaft (klar)', kurz: 'Apfelsaft', ab: 'A', icon: '🧃', vor: 'Klaren Apfelsaft unverdünnt verwenden.', f: [228, 160, 40], a: .55, trueb: .12, r: { iod: 0, streifen: 1, fehling: 1, fett: 0, biuret: 0 } },
  traubenzucker: { name: 'Traubenzucker-Lösung', kurz: 'Traubenz.', ab: 'T', icon: '🍬', vor: '1 Teelöffel Traubenzucker in 100 ml Wasser lösen.', f: [222, 238, 248], a: .32, trueb: 0, r: { iod: 0, streifen: 1, fehling: 1, fett: 0, biuret: 0 } },
  milch: { name: 'Milch (3,5 % Fett)', kurz: 'Milch', ab: 'M', icon: '🥛', vor: 'Milch unverdünnt verwenden.', f: [250, 249, 243], a: .96, trueb: .5, r: { iod: 0, streifen: 0, fehling: 1, fett: .5, biuret: 1 } },
  eiklar: { name: 'Eiklar (Hühnerei)', kurz: 'Eiklar', ab: 'E', icon: '🥚', vor: 'Eiklar eines rohen Eis mit etwas Wasser verdünnen.', f: [242, 238, 204], a: .5, trueb: .1, r: { iod: 0, streifen: .5, fehling: 0, fett: 0, biuret: 1 } },
  oel: { name: 'Speiseöl (Sonnenblumenöl)', kurz: 'Öl', ab: 'Ö', icon: '🌻', vor: 'Öl unverdünnt verwenden. Öl mischt sich nicht mit Wasser.', f: [236, 194, 50], a: .78, trueb: 0, oel: 1, r: { iod: 0, streifen: 0, fehling: 0, fett: 1, biuret: 0 } },
  nuss: { name: 'Haselnuss (gemahlen)', kurz: 'Nuss', ab: 'N', icon: '🌰', vor: 'Gemahlene Haselnüsse mit Wasser aufschlämmen.', f: [206, 176, 134], a: .86, trueb: .32, fest: 1, r: { iod: 0, streifen: 0, fehling: 0, fett: 1, biuret: 1 } },
  wasser: { name: 'Wasser (Blindprobe)', kurz: 'Wasser', ab: 'W', icon: '💧', vor: 'Leitungswasser als Blindprobe: So sieht „negativ“ aus.', f: [196, 226, 246], a: .3, trueb: 0, r: { iod: 0, streifen: 0, fehling: 0, fett: 0, biuret: 0 } } };
const NW = {
  iod: { name: 'Stärke-Nachweis mit Iod-Kaliumiodid-Lösung', kurz: 'Iod-Probe', spalte: 'Stärke (Iod)', slot: 0, etikett: 'Iod', knopf: '🟤 Stärke (Iod)' },
  streifen: { name: 'Traubenzucker-Nachweis mit Glucose-Teststreifen', kurz: 'Glucose-Teststreifen', spalte: 'Glucose (Teststreifen)', slot: 1, etikett: 'Glucose', knopf: '🟩 Glucose (Teststreifen)' },
  fehling: { name: 'Zucker-Nachweis mit der Fehling-Probe', kurz: 'Fehling-Probe', spalte: 'Zucker (Fehling)', slot: 2, etikett: 'Fehling', knopf: '🔵 Zucker (Fehling)' },
  fett: { name: 'Fett-Nachweis: Fettfleckprobe', kurz: 'Fettfleckprobe', spalte: 'Fett (Fettfleck)', etikett: 'Fett', knopf: '📄 Fett (Fettfleck)' },
  biuret: { name: 'Eiweiß-Nachweis mit der Biuret-Probe', kurz: 'Biuret-Probe', spalte: 'Eiweiß (Biuret)', slot: 3, etikett: 'Biuret', knopf: '🟣 Eiweiß (Biuret)' } };
const LMK = Object.keys(LM), NWK = Object.keys(NW);
const IOD_DROP = [150, 78, 22], IOD_NEG = [204, 140, 44], IOD_POS = [26, 22, 60];
const BIU = [110, 164, 230], BIU_POS = [116, 50, 166];
const FEH1 = [70, 140, 230], FEH = [30, 84, 204], FEH_EI = [96, 72, 188], FEH_WEG = [[30, 84, 204], [48, 138, 112], [204, 150, 42], [184, 66, 30]];
const STR_NEG = [236, 206, 68], STR_HALB = [170, 190, 78], STR_POS = [38, 122, 86];
const DAUER = { iod: 6.3, streifen: 6.3, biuret: 6.3, fett: 6.5 };
const fehFarbe = x => { x = kl(x) * 3; const i = Math.min(2, Math.floor(x)); return mix(FEH_WEG[i], FEH_WEG[i + 1], ease(x - i)); };
const zeichen = w => w > 0 ? '+' : '−';
const beobText = (lk, nk) => { const w = LM[lk].r[nk];
  if (nk === 'iod') return w > 0 ? 'blauschwarz' : lk === 'oel' ? 'die Iod-Lösung sinkt unter das Öl und bleibt braun' : lk === 'milch' ? 'hellgelb' : 'gelbbraun (Farbe der Iod-Lösung)';
  if (nk === 'streifen') return w >= 1 ? 'Testfeld wird deutlich grün' : w > 0 ? 'Testfeld wird schwach grünlich' : 'Testfeld bleibt gelb';
  if (nk === 'fehling') return w > 0 ? 'beim Erhitzen über Grün und Orange zu einem ziegelroten Niederschlag' : lk === 'eiklar' ? 'blauviolett, weiße Flocken – kein ziegelroter Niederschlag' : lk === 'oel' ? 'blaue Lösung unter dem Öl, kein Niederschlag' : 'bleibt tiefblau';
  if (nk === 'fett') return w >= 1 ? 'ein großer durchscheinender Fleck bleibt' : w > 0 ? 'ein schwacher durchscheinender Fleck bleibt' : (lk === 'apfelsaft' || lk === 'traubenzucker') ? 'Fleck trocknet weg, Papier etwas klebrig, nicht durchscheinend' : 'Fleck trocknet weg';
  return w >= 1 ? 'violett' : w > 0 ? 'schwach violett' : lk === 'oel' ? 'hellblau unter dem Öl' : 'hellblau'; };

L.versuch({ id: 'naehrstoffe', fach: 'biologie', bereich: 'Ernährung', icon: '🥔', titel: 'Nährstoffnachweise in Lebensmitteln', jg: '5–8',
  stichworte: 'Stärke Iod Glucose Traubenzucker Fehling Fett Fettfleck Eiweiß Biuret Nährstoffe Lebensmittel',
  kurz: 'Kartoffel, Brot, Apfelsaft, Milch, Eiklar, Öl, Nuss und Wasser untersuchen: Stärke mit Iod-Lösung, Traubenzucker mit Teststreifen und Fehling-Probe, Fett mit der Fettfleckprobe, Eiweiß mit der Biuret-Probe. Ergebnisse in eine Tabelle eintragen.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let lmW = 'kartoffel', nwW = 'iod', heizArt = 'platte', T = 20, uhr = 0, lauf = null, warte = [], vergleich = false, halt = false;
    const Z = {}; LMK.forEach(k => { Z[k] = {}; });
    const eintrag = {}; LMK.forEach(k => { eintrag[k] = {}; });
    const fertig = (lk, nk) => !!(Z[lk][nk] && Z[lk][nk].done);
    const fertigZahl = () => LMK.reduce((s, lk) => s + NWK.filter(nk => fertig(lk, nk)).length, 0);
    const blasen = M.blasen();
    let wahlLm, wahlNw, infoEl;

    // ---------- Zustand eines Reagenzglases ----------
    const glasZustand = (lk, nk, e) => { const P = LM[lk], t = e.t, ls = 40 * ease(t / .8);
      let rv = 0, q = 0, p = 0, cStart = P.f, cEnd = P.f, reag = P.f, aEnd = P.a;
      const mS = (col, k = 1) => mix(col, P.f, P.trueb * k);
      if (nk === 'iod') { q = kl((t - .8) / 1.5); p = kl((t - 2.3) / 4); rv = 7 * q; reag = IOD_DROP; cStart = mS(IOD_NEG, lk === 'milch' ? 1.6 : 1); cEnd = P.r.iod > 0 ? mS(IOD_POS, .2) : cStart; aEnd = P.r.iod > 0 ? .96 : Math.max(P.a, .62); }
      else if (nk === 'biuret') { q = kl((t - .8) / 1.5); p = kl((t - 2.3) / 4); rv = 20 * q; reag = BIU; cStart = mS(BIU, .7); cEnd = mS(mix(BIU, BIU_POS, Math.min(1, P.r.biuret)), .6); aEnd = Math.max(P.a, .66); }
      else if (nk === 'fehling') { const q1 = kl((t - .8) / 1.2), q2 = kl((t - 2) / 1.2); q = kl((t - .8) / 2.4); rv = 14 * q1 + 14 * q2; reag = q2 > 0 ? FEH : FEH1; p = e.pr || 0;
        cStart = mS(mix(FEH1, FEH, q2), .5); cEnd = P.r.fehling > 0 ? fehFarbe(p) : lk === 'eiklar' ? mix(cStart, FEH_EI, ease(p)) : cStart; aEnd = P.r.fehling > 0 ? .7 + .26 * p : Math.max(P.a, .7); }
      else if (nk === 'streifen') { reag = null; }
      const level = ls + rv, oelFrac = P.oel && level > 0 ? ls / level : 0;
      const colAt = d => { if (P.oel && d < oelFrac) return [P.f, P.a];
        if (P.oel) { const base = nk === 'iod' ? IOD_DROP : nk === 'biuret' ? BIU : nk === 'fehling' ? mix(FEH1, FEH, kl((t - 2) / 1.2)) : P.f; return [base, .75]; }
        if (nk === 'fehling') { const pd = kl(p * 1.3 - (1 - d) * .3); const cc = P.r.fehling > 0 ? fehFarbe(pd) : lk === 'eiklar' ? mix(cStart, FEH_EI, ease(pd)) : cStart; const c0 = mix(P.f, cStart, kl(q * 1.6 - d * .6)); return [p > 0 ? cc : c0, P.a + (aEnd - P.a) * kl(q + p)]; }
        if (!reag) return [P.f, P.a];
        const c1 = mix(P.f, cStart, kl(q * 1.6 - d * .6)), c2 = mix(c1, cEnd, ease(p * 1.7 - d * .7));
        return [c2, P.a + (aEnd - P.a) * kl(q * 1.6 - d * .6)]; };
      return { level, colAt, oelFrac, q, p, reag }; };

    // Reagenzglas samt Inhalt; s = Maßstab (1 = Glas 34 × 200)
    const glas = (x, oben, s, lk, nk, e, opt = {}) => { const b = 34 * s, hh = 200 * s, unten = oben + hh, P = LM[lk];
      if (!e) { M.reagenzglas(c, x, oben, b, hh, null, null); return; }
      const G = glasZustand(lk, nk, e), lev = G.level * s;
      if (nk === 'streifen' && e.t > .8) streifenImGlas(x, oben, unten, s, lk, e);
      let farbe = null;
      if (lev > .5) { const y0 = unten - lev, g = c.createLinearGradient(0, y0, 0, unten), ds = [0, .12, .25, .37, .5, .62, .75, .87, 1];
        if (P.oel && G.oelFrac > 0 && G.oelFrac < 1) ds.push(G.oelFrac - .02, G.oelFrac + .02);
        ds.sort((a, b2) => a - b2).forEach(d => { const [col, a] = G.colAt(d); g.addColorStop(kl(d), rgba(col, a)); }); farbe = g; }
      M.reagenzglas(c, x, oben, b, hh, lev > .5 ? unten - lev : null, farbe, { innen: () => {
        if (P.fest && lev > 4) { c.fillStyle = rgba(mix(P.f, [120, 90, 50], .35), .55); for (let i = 0; i < 14; i++) { const yy = unten - 3 * s - ((i * 37) % 100) / 100 * lev * .7, xx = x + (((i * 53) % 100) / 100 - .5) * b * .75; c.beginPath(); c.arc(xx, yy, (1 + (i % 3) * .6) * s, 0, 7); c.fill(); } }
        if (nk === 'fehling' && P.r.fehling > 0 && (e.pr || 0) > .55) { const sh = 11 * s * ease(((e.pr || 0) - .55) / .45); const sg = c.createLinearGradient(0, unten - sh - 4 * s, 0, unten); sg.addColorStop(0, 'rgba(176,60,26,0)'); sg.addColorStop(.35, 'rgba(170,56,24,.85)'); sg.addColorStop(1, 'rgba(120,36,14,.95)'); c.fillStyle = sg; c.fillRect(x - b / 2, unten - sh - 4 * s, b, sh + 6 * s);
          c.fillStyle = 'rgba(210,90,40,.6)'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(x + (((i * 41) % 100) / 100 - .5) * b * .7, unten - 2 * s - ((i * 29) % 100) / 100 * sh, .9 * s, 0, 7); c.fill(); } }
        if (nk === 'fehling' && lk === 'eiklar' && (e.pr || 0) > .2) { c.fillStyle = `rgba(250,248,240,${(.75 * ease(((e.pr || 0) - .2) / .6)).toFixed(3)})`; for (let i = 0; i < 9; i++) { const yy = unten - lev * (.15 + ((i * 47) % 100) / 100 * .7), xx = x + (((i * 59) % 100) / 100 - .5) * b * .6; c.beginPath(); c.ellipse(xx, yy, 3.2 * s, 1.8 * s, i, 0, 7); c.fill(); } }
      } });
      if (nk === 'streifen' && e.t > .8) streifenOben(x, oben, s, e);
      if (opt.marke) { c.strokeStyle = 'rgba(245,158,11,.85)'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.ellipse(x, oben, b * .9, 6, 0, 0, 7); c.stroke(); c.setLineDash([]); } };

    // Glucose-Teststreifen: weißer Kunststoffstreifen, Testfeld unten
    const streifenPos = (oben, unten, s, e) => { const lg = unten - oben + 38 * s, d = ease((e.t - .8) / 1); return { y0: oben - 38 * s - 80 * s * (1 - d), lg }; };
    const feldFarbe = (lk, e) => { const w = LM[lk].r.streifen, ziel = w >= 1 ? STR_POS : w > 0 ? STR_HALB : STR_NEG; return mix(STR_NEG, ziel, ease((e.t - 1.8) / 4.5)); };
    const streifenImGlas = (x, oben, unten, s, lk, e) => { const { y0, lg } = streifenPos(oben, unten, s, e), w = 8 * s;
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#d9dcdf'); g.addColorStop(.4, '#ffffff'); g.addColorStop(1, '#c9ccd0');
      c.fillStyle = g; c.fillRect(x + 3 * s - w / 2, y0, w, lg - 4 * s); c.fillStyle = rgba(feldFarbe(lk, e), 1); c.fillRect(x + 3 * s - w / 2 + .8, y0 + lg - 18 * s, w - 1.6, 11 * s); };
    const streifenOben = (x, oben, s, e) => { const { y0 } = streifenPos(oben, oben + 200 * s, s, e), w = 8 * s; if (y0 >= oben) return;
      const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#d9dcdf'); g.addColorStop(.4, '#ffffff'); g.addColorStop(1, '#c9ccd0');
      c.fillStyle = g; c.fillRect(x + 3 * s - w / 2, y0, w, oben - y0); c.strokeStyle = 'rgba(80,90,100,.45)'; c.lineWidth = .8; c.strokeRect(x + 3 * s - w / 2, y0, w, oben - y0); };

    // Tropfpipette mit Gummihütchen; tropf = 0…1 Phase eines Tropfens, bisY = Flüssigkeitsoberfläche
    const pipette = (x, tip, farbe, tropf, bisY) => {
      c.fillStyle = 'rgba(225,238,248,.55)'; c.strokeStyle = M.kante(); c.lineWidth = 1;
      c.beginPath(); c.moveTo(x - 1.4, tip); c.lineTo(x - 1.6, tip - 34); c.lineTo(x - 5, tip - 46); c.lineTo(x - 5, tip - 112); c.lineTo(x + 5, tip - 112); c.lineTo(x + 5, tip - 46); c.lineTo(x + 1.6, tip - 34); c.lineTo(x + 1.4, tip); c.closePath(); c.fill(); c.stroke();
      if (farbe) { c.fillStyle = rgba(farbe, .8); c.beginPath(); c.moveTo(x - 1, tip - 1); c.lineTo(x - 1.2, tip - 34); c.lineTo(x - 4, tip - 45); c.lineTo(x - 4, tip - 70); c.lineTo(x + 4, tip - 70); c.lineTo(x + 4, tip - 45); c.lineTo(x + 1.2, tip - 34); c.lineTo(x + 1, tip - 1); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 3.4, tip - 108, 1.3, 58);
      const bg = c.createRadialGradient(x - 4, tip - 136, 2, x, tip - 128, 16); bg.addColorStop(0, '#f08a5d'); bg.addColorStop(.6, '#c2410c'); bg.addColorStop(1, '#7c2d12');
      c.fillStyle = bg; c.beginPath(); c.moveTo(x - 6.5, tip - 110); c.lineTo(x - 7.5, tip - 122); c.bezierCurveTo(x - 10, tip - 150, x + 10, tip - 150, x + 7.5, tip - 122); c.lineTo(x + 6.5, tip - 110); c.closePath(); c.fill();
      c.fillStyle = '#9a3412'; L.rr(c, x - 7.5, tip - 116, 15, 7, 2); c.fill();
      if (farbe && tropf != null) { const r = 2.6; if (tropf < .45) { const gr = ease(tropf / .45); c.fillStyle = rgba(farbe, .9); c.beginPath(); c.ellipse(x, tip + r * gr, r * gr, r * 1.15 * gr, 0, 0, 7); c.fill(); }
        else { const y = tip + r + (bisY - tip - r) * ease((tropf - .45) / .55); c.fillStyle = rgba(farbe, .9); c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - .8, y - 1, .8, 0, 7); c.fill(); } } };

    // Tropfflasche mit Etikett (braunes Glas für Iod-Lösung)
    const flasche = (x, boden, etikett, inhalt, braun, aetzend, an) => { const w = 34, hh = 74, sch = boden - hh;
      if (an) M.leuchten(c, x, boden - 50, 62, [250, 204, 21], .35);
      M.schatten(c, x, boden + 1, w * 1.3, 4, .3);
      const form = k => { k.beginPath(); k.moveTo(x - 5, sch - 12); k.lineTo(x - 5, sch - 6); k.quadraticCurveTo(x - w / 2, sch - 2, x - w / 2, sch + 12); k.lineTo(x - w / 2, boden - 4); k.quadraticCurveTo(x - w / 2, boden, x - w / 2 + 4, boden); k.lineTo(x + w / 2 - 4, boden); k.quadraticCurveTo(x + w / 2, boden, x + w / 2, boden - 4); k.lineTo(x + w / 2, sch + 12); k.quadraticCurveTo(x + w / 2, sch - 2, x + 5, sch - 6); k.lineTo(x + 5, sch - 12); };
      if (braun) { form(c); const bg = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); bg.addColorStop(0, 'rgba(92,44,10,.92)'); bg.addColorStop(.3, 'rgba(160,82,24,.9)'); bg.addColorStop(1, 'rgba(70,32,8,.94)'); c.fillStyle = bg; c.fill(); c.strokeStyle = 'rgba(40,18,4,.8)'; c.lineWidth = 1.2; c.stroke();
        c.fillStyle = 'rgba(255,230,200,.35)'; c.fillRect(x - w / 2 + 4, sch + 8, 2.2, hh - 18); }
      else M.glas(c, form, { x: x - w / 2, y: sch - 12, w, h: hh + 12 }, () => M.fluessigkeit(c, x - w / 2, x + w / 2, sch + 18, boden, inhalt, 0, 0, { xl: x - w / 2 + 1, xr: x + w / 2 - 1 }), { wand: 1.8 });
      /* Tropfaufsatz und Schraubkappe */
      c.fillStyle = M.metall(c, x - 6, 0, 12, 0, false, 'dunkel'); L.rr(c, x - 6.5, sch - 22, 13, 11, 2); c.fill();
      const kg = c.createLinearGradient(x - 3, 0, x + 3, 0); kg.addColorStop(0, '#d8dadc'); kg.addColorStop(.5, '#ffffff'); kg.addColorStop(1, '#b8bcc0'); c.fillStyle = kg; c.beginPath(); c.moveTo(x - 4, sch - 22); c.lineTo(x - 1.3, sch - 34); c.lineTo(x + 1.3, sch - 34); c.lineTo(x + 4, sch - 22); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,70,80,.5)'; c.lineWidth = .7; c.stroke();
      /* Etikett */
      c.fillStyle = '#fbfaf5'; L.rr(c, x - w / 2 + 2, boden - 50, w - 4, 26, 2); c.fill(); c.strokeStyle = 'rgba(60,60,60,.35)'; c.lineWidth = .7; c.stroke();
      c.fillStyle = '#1f2937'; c.font = '700 8.5px Segoe UI'; c.textAlign = 'center'; const zl = etikett.split('|'); zl.forEach((s2, i) => c.fillText(s2, x, boden - 40 + i * 9, w - 6)); c.textAlign = 'left';
      if (aetzend) { const gh = aetzend === true ? ['GHS05'] : aetzend, r = gh.length > 1 ? 7.8 : 8.6; gh.forEach((id, i) => pikto(id, x + (i - (gh.length - 1) / 2) * r * 2.02, boden - 13.5, r)); } };
    /* GHS-Gefahrenpiktogramm (auf der Spitze stehendes Quadrat, roter Rand, schwarzes Symbol), Maße in Zehnteln von r */
    const pikto = (id, x, y, r) => { c.save(); c.translate(x, y); const raute = k => { c.beginPath(); c.moveTo(0, -k); c.lineTo(k, 0); c.lineTo(0, k); c.lineTo(-k, 0); c.closePath(); };
      raute(r); c.fillStyle = '#e2001a'; c.fill(); raute(r * .84); c.fillStyle = '#fff'; c.fill(); c.scale(r / 10, r / 10); c.fillStyle = '#111'; c.strokeStyle = '#111'; c.lineCap = 'round'; c.lineJoin = 'round';
      const linie = (b, ...p) => { c.lineWidth = b; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
      if (id === 'GHS07') { c.beginPath(); c.moveTo(-1.3, -5.6); c.lineTo(1.3, -5.6); c.lineTo(.75, 1.4); c.lineTo(-.75, 1.4); c.closePath(); c.fill(); c.beginPath(); c.arc(0, 3.5, 1.15, 0, 7); c.fill(); }
      else if (id === 'GHS05') { /* zwei Reagenzgläser tropfen auf Hand (links) und Metallstück (rechts) */
        linie(1.5, -4.6, -4.4, -1.7, -2.4); linie(1.5, 4.6, -4.4, 1.7, -2.4); [[-1.5, -.9], [-1.5, .6], [1.5, -.9], [1.5, .6]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, .5, 0, 7); c.fill(); });
        c.beginPath(); c.moveTo(-4.9, 2); c.lineTo(-.6, 2); c.lineTo(-.6, 3.5); c.lineTo(-4.2, 3.5); c.closePath(); c.fill(); c.fillRect(.6, 2, 4.3, 1.5);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-2.1, 2); c.lineTo(-1.4, 2.9); c.lineTo(-.9, 2); c.fill(); c.beginPath(); c.moveTo(1.1, 2); c.lineTo(1.8, 2.9); c.lineTo(2.4, 2); c.fill(); linie(.5, -6.4, 4.4, 6.4, 4.4); }
      else if (id === 'GHS09') { /* abgestorbener Baum und toter Fisch über einer Bodenlinie */
        linie(.9, -6, 4.1, 5.6, 4.1); linie(1.1, -3, 4.1, -3, -4.8); linie(.8, -3, -1.4, -5.2, -3.2); linie(.8, -3, -2.6, -1.4, -4); linie(.7, -3, .6, -4.8, -.6); linie(.7, -3, 0, -1.6, -.9);
        c.beginPath(); c.ellipse(1.4, 2.3, 2.5, 1.05, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(3.6, 2.3); c.lineTo(5.3, 1.2); c.lineTo(5.3, 3.4); c.closePath(); c.fill();
        c.strokeStyle = '#fff'; linie(.35, -.4, 1.8, .2, 2.4); linie(.35, .2, 1.8, -.4, 2.4); }
      c.restore(); };

    // Lebensmittel als Probe auf dem Tisch
    const probeZeichnen = (lk, x, ty) => { const P = LM[lk];
      if (!P.fest) { M.becherglas(c, x, ty, 96, 116, ty - (lk === 'oel' ? 64 : 72), rgba(P.f, Math.max(.35, P.a * .92)), { welle: lk === 'oel' ? .2 : .4 }); return; }
      M.schatten(c, x, ty + 1, 160, 6, .3); /* Porzellanschale */
      const sg = c.createLinearGradient(0, ty - 22, 0, ty); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#c9ccd2'); c.fillStyle = sg; c.beginPath(); c.moveTo(x - 72, ty - 20); c.quadraticCurveTo(x - 66, ty, x - 34, ty); c.lineTo(x + 34, ty); c.quadraticCurveTo(x + 66, ty, x + 72, ty - 20); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,100,115,.5)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = L.dunkel() ? '#d6d9de' : '#eef0f3'; c.beginPath(); c.ellipse(x, ty - 20, 72, 8, 0, 0, 7); c.fill(); c.stroke();
      if (lk === 'kartoffel') { const sk = c.createRadialGradient(x - 30, ty - 44, 4, x - 16, ty - 34, 40); sk.addColorStop(0, '#d8b27a'); sk.addColorStop(.7, '#a87a42'); sk.addColorStop(1, '#6f4b22'); c.fillStyle = sk; c.beginPath(); c.ellipse(x - 16, ty - 36, 38, 24, -.15, 0, 7); c.fill();
        const fl = c.createRadialGradient(x - 8, ty - 40, 2, x - 4, ty - 36, 26); fl.addColorStop(0, '#fff6d6'); fl.addColorStop(1, '#ead9a2'); c.fillStyle = fl; c.beginPath(); c.ellipse(x - 2, ty - 38, 22, 18, -.15, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,110,50,.5)'; c.stroke();
        c.fillStyle = 'rgba(90,60,25,.5)'; [[-44, -40], [-38, -22], [-30, -52]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, ty + dy, 1.4, 0, 7); c.fill(); });
        for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#f3e6bd' : '#e6d29a'; c.fillRect(x + 22 + (i * 7) % 34, ty - 28 - (i * 5) % 12 + Math.abs((i * 7) % 34 - 17) * .3, 7, 2.2); } }
      else if (lk === 'brot') { const kr = c.createLinearGradient(0, ty - 80, 0, ty - 22); kr.addColorStop(0, '#b4682a'); kr.addColorStop(1, '#8a4a1a'); c.fillStyle = kr;
        c.beginPath(); c.moveTo(x - 46, ty - 24); c.lineTo(x - 48, ty - 60); c.bezierCurveTo(x - 52, ty - 86, x - 14, ty - 92, x - 4, ty - 74); c.bezierCurveTo(x + 8, ty - 92, x + 50, ty - 86, x + 46, ty - 58); c.lineTo(x + 44, ty - 24); c.closePath(); c.fill();
        c.fillStyle = '#f2e2bf'; c.beginPath(); c.moveTo(x - 40, ty - 27); c.lineTo(x - 42, ty - 60); c.bezierCurveTo(x - 44, ty - 80, x - 14, ty - 84, x - 4, ty - 67); c.bezierCurveTo(x + 8, ty - 84, x + 44, ty - 80, x + 39, ty - 58); c.lineTo(x + 38, ty - 27); c.closePath(); c.fill();
        c.fillStyle = 'rgba(190,150,90,.45)'; for (let i = 0; i < 34; i++) { c.beginPath(); c.ellipse(x - 34 + (i * 23) % 70, ty - 32 - (i * 13) % 42, 1.6 + (i % 3) * .6, 1 + (i % 2) * .6, i, 0, 7); c.fill(); }
        c.fillStyle = '#e8d4a6'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(x + 52 + (i * 5) % 14, ty - 24 - (i * 3) % 6, 2.2, 0, 7); c.fill(); } }
      else { c.fillStyle = '#c9a77a'; c.beginPath(); c.ellipse(x + 18, ty - 26, 34, 9, 0, Math.PI, 0); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = i % 3 ? '#b88e5a' : '#e2c9a0'; c.fillRect(x - 12 + (i * 11) % 60, ty - 27 - (i * 7) % 8, 2, 2); }
        for (const [dx, dy] of [[-40, -30], [-22, -34], [-32, -46]]) { const nx = x + dx, ny = ty + dy, ng = c.createRadialGradient(nx - 4, ny - 4, 1, nx, ny, 12); ng.addColorStop(0, '#c98a4b'); ng.addColorStop(.7, '#8a5326'); ng.addColorStop(1, '#5a3314'); c.fillStyle = ng; c.beginPath(); c.arc(nx, ny, 11, 0, 7); c.fill();
          c.fillStyle = '#d9b98a'; c.beginPath(); c.ellipse(nx, ny + 7, 7, 4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(nx - 4, ny - 5, 3, 1.8, -.6, 0, 7); c.fill(); } } };

    // Fettfleck: Wassernässe trocknet, Fett bleibt durchscheinend
    const fleckWerte = (lk, e) => { const P = LM[lk], auf = ease(e.t / 1), tr = ease((e.t - 1) / 5.5), fett = P.r.fett * auf, nass = auf * (1 - tr) * (lk === 'oel' ? 0 : 1);
      return { fett, nass, rest: (lk === 'apfelsaft' || lk === 'traubenzucker' || lk === 'milch') ? auf * tr : 0 }; };
    const fleck = (k, x, y, r, sy, lk, e, licht) => { if (!e) return; const F = fleckWerte(lk, e), d = Math.max(F.fett * .95, F.nass * .7);
      const rr = r * (lk === 'oel' ? 1.15 : LM[lk].r.fett > 0 && F.nass < .05 ? .9 : 1);
      k.save(); k.translate(x, y); k.scale(1, sy); k.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, q = rr * (1 + .08 * Math.sin(a * 3 + x) + .05 * Math.sin(a * 5 + y)); k.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      if (d > .01) { const g = k.createRadialGradient(0, 0, 0, 0, 0, rr * 1.1); const col = licht ? [255, 246, 214] : L.dunkel() ? [70, 60, 50] : [150, 135, 110], a = licht ? .95 * d : .42 * d; g.addColorStop(0, rgba(col, a)); g.addColorStop(.8, rgba(col, a * .9)); g.addColorStop(1, rgba(col, a * .3)); k.fillStyle = g; k.fill(); }
      if (F.rest > .02) { k.strokeStyle = lk === 'milch' ? `rgba(240,240,230,${(.6 * F.rest).toFixed(3)})` : `rgba(200,150,60,${(.35 * F.rest).toFixed(3)})`; k.lineWidth = 2; k.stroke(); }
      k.restore(); };
    const papierOrte = (x0, y0, w, hh) => LMK.map((lk, i) => [lk, x0 + w * (.18 + (i % 3) * .32), y0 + hh * (.2 + Math.floor(i / 3) * .3)]);

    // ---------- Ablauf ----------
    const starte = (lk, nk) => { if (fertig(lk, nk)) { L.toast(`${LM[lk].kurz}: ${NW[nk].kurz} ist schon gemacht – „↺ Ständer leeren“ setzt zurück.`, 3200); return false; }
      if (lauf && lauf.lk === lk && lauf.nk === nk) return false;
      if (warte.some(w => w[0] === lk && w[1] === nk)) return false;
      warte.push([lk, nk]); return true; };
    const naechster = () => { if (lauf || !warte.length) return; const [lk, nk] = warte.shift(); lauf = { lk, nk }; Z[lk][nk] = { t: 0, pr: 0, done: false }; nwW = nk; wahlNw && wahlNw.setze(nk); zeigeInfo(); };
    const abbrechen = () => { if (lauf && !fertig(lauf.lk, lauf.nk)) delete Z[lauf.lk][lauf.nk]; lauf = null; warte = []; };
    const beende = () => { const e = Z[lauf.lk][lauf.nk]; e.done = true; L.toast(`${LM[lauf.lk].kurz} – ${NW[lauf.nk].kurz}: ${beobText(lauf.lk, lauf.nk)}`, 3800); lauf = null; v.aktualisiere(); naechster(); };

    v.loop(dt => {
      const W = C.w, Hh = C.h, dk = L.dunkel(); uhr += dt; c.clearRect(0, 0, W, Hh);
      const ty = M.labor(c, W, Hh, .85, { raum: true });
      naechster();
      let heiz = false;
      if (lauf && !halt) { const e = Z[lauf.lk][lauf.nk]; e.t += dt;
        if (lauf.nk === 'fehling') { heiz = true; if (e.t >= 4.7) e.pr = Math.min(1, e.pr + dt * kl((T - 55) / 30) / 3.2); if (e.t >= 4.7 && e.pr >= 1) beende(); }
        else if (e.t >= DAUER[lauf.nk]) { e.t = DAUER[lauf.nk]; beende(); } }
      const Tz = heizArt === 'brenner' ? 100 : 90; T += heiz ? (Tz - T) * dt * .45 : (20 - T) * dt * .02; if (T > 99.5 && heizArt === 'brenner') T = 100;
      const u = Math.min(W / 1250, Hh / 770), TY = ty / u, ox = Math.max(0, (W / u - 1250) / 2);
      c.save(); c.scale(u, u); c.translate(ox, 0);
      c.font = '13px Segoe UI'; c.textAlign = 'center';
      // ---------- Probe links ----------
      probeZeichnen(lmW, 112, TY);
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Probe: ' + LM[lmW].kurz, 112, TY + 18);
      // ---------- Filterpapier für die Fettfleckprobe, im Holzhalter aufgestellt ----------
      { const px = 214, pw = 150, ph = 124, py = TY - 14 - ph + 4;
        M.schatten(c, px + pw / 2, TY + 1, pw + 40, 5, .3);
        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(px + 4, py + 4, pw, ph - 4);
        const pg = c.createLinearGradient(px, py, px + pw, py + ph); pg.addColorStop(0, '#fdfcf8'); pg.addColorStop(.6, '#f4f2ec'); pg.addColorStop(1, '#e4e1d8'); c.fillStyle = pg; c.fillRect(px, py, pw, ph); c.strokeStyle = 'rgba(100,95,80,.45)'; c.lineWidth = 1; c.strokeRect(px + .5, py + .5, pw - 1, ph - 1);
        c.fillStyle = 'rgba(120,110,90,.06)'; for (let i = 0; i < 50; i++) c.fillRect(px + (i * 37) % pw, py + (i * 53) % ph, 1.3, 1.3);
        for (const [lk, fx, fy] of papierOrte(px, py, pw, ph)) { c.strokeStyle = 'rgba(80,80,85,.55)'; c.lineWidth = .8; c.beginPath(); c.arc(fx, fy, 14, 0, 7); c.stroke(); fleck(c, fx, fy, 11, 1, lk, Z[lk].fett, false);
          c.fillStyle = 'rgba(60,60,65,.85)'; c.font = '10px Segoe UI'; c.fillText(LM[lk].ab, fx + 20, fy + 4); }
        M.holz(c, k => { k.beginPath(); L.rr(k, px - 16, TY - 16, pw + 32, 16, 3); }, px - 16, TY - 16, pw + 32, 16);
        c.fillStyle = 'rgba(60,35,12,.7)'; c.fillRect(px - 2, TY - 16, pw + 4, 3);
        c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Filterpapier', px + pw / 2, TY + 18);
        if (lauf && lauf.nk === 'fett') { const e = Z[lauf.lk].fett, o = papierOrte(px, py, pw, ph).find(q => q[0] === lauf.lk);
          if (e.t < 1.2) { if (LM[lauf.lk].fest) { const sw = Math.sin(e.t * 18) * 6; c.fillStyle = rgba(LM[lauf.lk].f, 1); c.beginPath(); c.ellipse(o[1] + sw, o[2], 8, 6, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,70,40,.5)'; c.lineWidth = 1; c.stroke(); }
            else pipette(o[1], o[2] - 3, LM[lauf.lk].f, null, o[2]); } } }
      // ---------- Reagenzglasständer aus Holz ----------
      const GS = 1.15, rx0 = 395, rx1 = 805, slotX = i => 455 + i * 98, bOben = TY - 168, glasOben = TY - 14 - 200 * GS;
      const holzRect = (x, y, w, hh) => M.holz(c, k => { k.beginPath(); L.rr(k, x, y, w, hh, 2.5); }, x, y, w, hh);
      M.schatten(c, (rx0 + rx1) / 2, TY + 1, rx1 - rx0 + 30, 7, .3);
      holzRect(rx0, TY - 16, rx1 - rx0, 16); holzRect(rx0 + 4, bOben, 16, 152); holzRect(rx1 - 20, bOben, 16, 152);
      const fehlingImBad = Z[lmW].fehling && Z[lmW].fehling.t >= 3.2;
      const aktiv = lauf && lauf.lk === lmW ? lauf.nk : null;
      for (const nk of ['iod', 'streifen', 'fehling', 'biuret']) { const i = NW[nk].slot, x = slotX(i);
        if (nk === 'fehling' && fehlingImBad) continue;
        glas(x, glasOben, GS, lmW, nk, Z[lmW][nk], { marke: aktiv === nk }); }
      /* oberes Brett mit Bohrungen: Oberseite und Vorderkante */
      { const og = c.createLinearGradient(0, bOben - 8, 0, bOben); og.addColorStop(0, '#e6bd84'); og.addColorStop(1, '#c99459'); c.fillStyle = og; c.beginPath(); c.moveTo(rx0 + 8, bOben - 8); c.lineTo(rx1 - 8, bOben - 8); c.lineTo(rx1, bOben); c.lineTo(rx0, bOben); c.closePath(); c.fill();
        for (let i = 0; i < 4; i++) { const x = slotX(i); c.fillStyle = 'rgba(60,35,12,.75)'; c.beginPath(); c.ellipse(x, bOben - 4, 20, 3.6, 0, Math.PI, 0); c.fill(); }
        holzRect(rx0, bOben, rx1 - rx0, 18);
        for (const nk of ['iod', 'streifen', 'fehling', 'biuret']) { const x = slotX(NW[nk].slot); c.fillStyle = '#fbfaf3'; L.rr(c, x - 30, bOben + 3, 60, 13, 2); c.fill(); c.fillStyle = '#1f2937'; c.font = '700 10.5px Segoe UI'; c.fillText(NW[nk].etikett, x, bOben + 13); } }
      /* Pipette über dem aktiven Glas */
      if (aktiv && aktiv !== 'streifen' && aktiv !== 'fett') { const e = Z[lmW][aktiv], G = glasZustand(lmW, aktiv, e), x = aktiv === 'fehling' && e.t >= 3.2 ? null : slotX(NW[aktiv].slot);
        const tAn = .8, tAus = aktiv === 'fehling' ? 3.2 : 2.3;
        if (x != null && e.t > tAn - .3 && e.t < tAus + .25) { const unten = glasOben + 200 * GS, surf = unten - G.level * GS, rf = aktiv === 'iod' ? IOD_DROP : aktiv === 'biuret' ? BIU : e.t < 2 ? FEH1 : [225, 232, 240];
          pipette(x, glasOben - 18, rf, e.t > tAn && e.t < tAus ? ((e.t - tAn) / .5) % 1 : null, surf); } }
      // ---------- Tropfflaschen ----------
      const an = aktiv && Z[lmW][aktiv] ? Z[lmW][aktiv].t : 0;
      flasche(842, TY, 'Iod-KI-|Lösung', null, true, false, aktiv === 'iod' && an > .5 && an < 2.4);
      flasche(884, TY, 'Fehling-|Lösung I', rgba(FEH1, .75), false, ['GHS07', 'GHS09'], aktiv === 'fehling' && an > .5 && an < 2.1);
      flasche(926, TY, 'Fehling-|Lösung II', 'rgba(235,240,245,.4)', false, true, aktiv === 'fehling' && an > 1.9 && an < 3.3);
      flasche(968, TY, 'Biuret-|Reagenz', rgba(BIU, .6), false, true, aktiv === 'biuret' && an > .5 && an < 2.4);
      /* Teststreifen-Dose */
      { const x = 1007, b = 24, hh = 52; if (aktiv === 'streifen' && an < 1.9) M.leuchten(c, x, TY - 30, 46, [250, 204, 21], .35); M.schatten(c, x, TY + 1, 34, 3, .3); const dg = c.createLinearGradient(x - b / 2, 0, x + b / 2, 0); dg.addColorStop(0, '#9ca3af'); dg.addColorStop(.35, '#f3f4f6'); dg.addColorStop(1, '#6b7280'); c.fillStyle = dg; L.rr(c, x - b / 2, TY - hh, b, hh, 3); c.fill();
        c.fillStyle = '#16a34a'; c.fillRect(x - b / 2, TY - hh + 12, b, 14); c.fillStyle = '#fff'; c.font = '700 6.5px Segoe UI'; c.fillText('Glucose', x, TY - hh + 21.5); c.fillStyle = '#374151'; L.rr(c, x - b / 2 - 1, TY - hh - 7, b + 2, 9, 2); c.fill(); }
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Nachweismittel', 925, TY + 18);
      // ---------- Wasserbad ----------
      const bx = 1128, brenner = heizArt === 'brenner', boden = brenner ? TY - 136 : TY - 50;
      if (brenner) { M.brenner(c, bx, TY, 92, heiz ? 34 : 0, uhr, { schlauch: 1, schlauchL: 110 }); M.dreifuss(c, bx, boden, 168, TY); }
      else { M.schatten(c, bx, TY + 1, 200, 6, .32); c.fillStyle = M.metall(c, 0, TY - 44, 0, 44, true, 'stahl'); L.rr(c, bx - 88, TY - 44, 176, 44, 6); c.fill(); c.strokeStyle = 'rgba(40,50,60,.55)'; c.lineWidth = 1; c.stroke();
        const pg = c.createLinearGradient(0, TY - 52, 0, TY - 44); pg.addColorStop(0, heiz ? '#7f1d1d' : '#3a3f47'); pg.addColorStop(1, '#16181c'); c.fillStyle = pg; L.rr(c, bx - 80, TY - 52, 160, 9, 3); c.fill();
        if (heiz) { c.fillStyle = 'rgba(248,80,40,.35)'; c.beginPath(); c.ellipse(bx, TY - 50, 70, 4, 0, 0, 7); c.fill(); }
        const kn = c.createRadialGradient(bx - 52, TY - 25, 1, bx - 50, TY - 22, 11); kn.addColorStop(0, '#6b7280'); kn.addColorStop(1, '#111827'); c.fillStyle = kn; c.beginPath(); c.arc(bx - 50, TY - 22, 10, 0, 7); c.fill(); c.strokeStyle = '#e5e7eb'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 50, TY - 22); c.lineTo(bx - 50 + 7 * Math.cos(heiz ? -.6 : -2.4), TY - 22 + 7 * Math.sin(heiz ? -.6 : -2.4)); c.stroke();
        c.fillStyle = heiz ? '#ef4444' : '#4b5563'; c.beginPath(); c.arc(bx + 50, TY - 22, 4, 0, 7); c.fill(); if (heiz) M.leuchten(c, bx + 50, TY - 22, 12, [239, 68, 68], .6);
        c.fillStyle = '#e5e7eb'; c.font = '9px Segoe UI'; c.fillText('Heizplatte', bx + 8, TY - 9); }
      const wasserY = boden - 98;
      if (brenner && T > 97) { if (Math.random() < dt * 30) blasen.neu(bx - 60 + Math.random() * 120, boden - 6, 1.5 + Math.random() * 2.5, 60 + Math.random() * 40); }
      blasen.schritt(dt, wasserY + 2);
      M.becherglas(c, bx, boden, 150, 150, wasserY, dk ? 'rgba(120,170,210,.3)' : 'rgba(170,212,240,.38)', { welle: T > 97 ? 1.4 : .4, innen: () => blasen.zeichne(c) });
      /* Fehling-Glas auf dem Weg ins Wasserbad bzw. im Wasserbad */
      const tbX = bx - 26, tbOben = boden - 12 - 200 * GS;
      if (fehlingImBad) { const e = Z[lmW].fehling, m = ease((e.t - 3.2) / 1.5), sx = slotX(2), x = sx + (tbX - sx) * m, y = glasOben + (tbOben - glasOben) * m - Math.sin(m * Math.PI) * 70;
        glas(x, y, GS, lmW, 'fehling', e, { marke: aktiv === 'fehling' });
        if (m > .98) { const bw = 34 * GS, ug = y + 200 * GS; c.save(); c.beginPath(); c.moveTo(x - bw / 2, wasserY + 2); c.lineTo(x - bw / 2, ug - bw / 2); c.arc(x, ug - bw / 2, bw / 2, Math.PI, 0, true); c.lineTo(x + bw / 2, wasserY + 2); c.closePath(); c.clip(); c.fillStyle = dk ? 'rgba(120,170,210,.14)' : 'rgba(170,212,240,.2)'; c.fillRect(x - bw / 2 - 2, wasserY + 2, bw + 4, ug - wasserY); c.restore(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - bw / 2 - 1, wasserY + 1); c.lineTo(x + bw / 2 + 1, wasserY + 1); c.stroke(); }
        /* Reagenzglasklammer aus Holz */
        c.save(); c.translate(x, y + 26); c.rotate(-.18); M.holz(c, k => { k.beginPath(); L.rr(k, -74, -5, 70, 10, 3); }, -74, -5, 70, 10); c.fillStyle = M.metall(c, 0, -6, 0, 12, true); c.fillRect(-22, -6, 6, 12); c.strokeStyle = '#6b7280'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -5); c.lineTo(17, -5); c.moveTo(-4, 5); c.lineTo(17, 5); c.stroke(); c.restore(); }
      M.thermometer(c, bx + 42, boden - 196, boden - 16, T, { min: 0, max: 100, b: 9, seite: 1 });
      c.fillStyle = L.farbe('text'); c.font = '700 14px Segoe UI'; c.fillText('Wasserbad ' + Math.round(T) + ' °C', bx, TY + 18);
      // ---------- Infotafeln oben ----------
      const karte = (x, y, w, hh) => M.karte(c, x, y, w, hh, { streifen: false });
      karte(24, 18, 500, 214); c.textAlign = 'left';
      const nwZ = aktiv || nwW, e0 = Z[lmW][nwZ];
      c.fillStyle = L.farbe('text'); c.font = '700 19px Segoe UI'; c.fillText(LM[lmW].name, 42, 48);
      c.font = '15px Segoe UI'; c.fillText(NW[nwZ].name, 42, 74);
      c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Probe: ' + LM[lmW].vor, 42, 98);
      const status = (() => { if (!e0) return lauf && lauf.lk !== lmW ? 'Ein anderer Nachweis läuft gerade.' : '▶ „Nachweis durchführen“ antippen.'; const t = e0.t;
        if (e0.done) return null;
        if (nwZ === 'fett') return t < 1 ? (LM[lmW].fest ? 'Probe auf dem Filterpapier verreiben …' : 'Einen Tropfen auf das Filterpapier geben …') : 'Trocknen lassen … dann gegen das Licht halten.';
        if (t < .8) return 'Probe etwa 2 cm hoch ins Reagenzglas füllen …';
        if (nwZ === 'iod') return t < 2.3 ? 'Einige Tropfen Iod-Kaliumiodid-Lösung zugeben …' : 'Beobachten …';
        if (nwZ === 'biuret') return t < 2.3 ? 'Biuret-Reagenz zugeben (Natronlauge + Kupfersulfat) …' : 'Beobachten …';
        if (nwZ === 'streifen') return t < 1.8 ? 'Teststreifen kurz eintauchen …' : 'Wartezeit laut Packung abwarten (Zeitraffer) …';
        if (t < 2) return 'Fehling-Lösung I zugeben (blau) …'; if (t < 3.2) return 'Gleich viel Fehling-Lösung II zugeben und schütteln …'; if (t < 4.7) return 'Reagenzglas ins heiße Wasserbad stellen …';
        return T < 60 ? 'Wasserbad heizt auf … (' + Math.round(T) + ' °C)' : 'Im Wasserbad erhitzen … (Zeitraffer)'; })();
      if (status) { c.fillStyle = L.farbe('text'); c.font = 'italic 15px Segoe UI'; c.fillText(status, 42, 128); }
      else { c.fillStyle = dk ? '#fde68a' : '#92400e'; c.font = '700 16px Segoe UI'; c.fillText('Beobachtung:', 42, 128); c.fillStyle = L.farbe('text'); c.font = '16px Segoe UI';
        const txt = beobText(lmW, nwZ), wds = txt.split(' '); let zl = '', yy = 150; for (const w of wds) { if (c.measureText(zl + w).width > 450) { c.fillText(zl, 42, yy); zl = ''; yy += 20; } zl += w + ' '; } c.fillText(zl, 42, yy); }
      if (nwZ === 'fehling' || nwZ === 'biuret') { c.fillStyle = dk ? '#fca5a5' : '#b91c1c'; c.font = '700 13px Segoe UI'; c.fillText(nwZ === 'fehling' ? '⚠ Schutzbrille! Fehling-Lösung II ist ätzend, I gesundheitsschädlich.' : '⚠ Schutzbrille! Biuret-Reagenz enthält Natronlauge (ätzend).', 42, 218); }
      else if (nwZ === 'iod') { c.fillStyle = L.farbe('muted'); c.font = '13px Segoe UI'; c.fillText('Schutzbrille. Iod-Lösung färbt Haut und Kleidung.', 42, 218); }
      // Vergleich aller Lebensmittel für den gewählten Nachweis
      karte(548, 18, 682, 214); c.fillStyle = L.farbe('text'); c.font = '700 15px Segoe UI'; c.fillText('Vergleich: ' + NW[nwZ].kurz + (nwZ === 'fett' ? ' (Papier gegen das Licht gehalten)' : ''), 566, 42);
      c.textAlign = 'center';
      if (nwZ === 'fett') { const px = 566, py = 54, pw = 646, ph = 166, lg = c.createRadialGradient(px + pw * .4, py + ph * .4, 10, px + pw / 2, py + ph / 2, pw * .6); lg.addColorStop(0, '#ddd6c3'); lg.addColorStop(1, '#a39b86'); c.fillStyle = lg; L.rr(c, px, py, pw, ph, 4); c.fill();
        LMK.forEach((lk, i) => { const x = px + 38 + i * 71.5, y = py + 70; c.strokeStyle = 'rgba(80,80,85,.5)'; c.lineWidth = .8; c.beginPath(); c.arc(x, y, 26, 0, 7); c.stroke(); fleck(c, x, y, 22, 1, lk, Z[lk].fett, true);
          c.fillStyle = '#374151'; c.font = '12px Segoe UI'; c.fillText(LM[lk].kurz, x, py + 128); if (!Z[lk].fett) { c.fillStyle = 'rgba(55,65,81,.6)'; c.fillText('–', x, y + 4); } });
        c.fillStyle = '#57534e'; c.font = '12px Segoe UI'; c.fillText('Licht scheint durch: durchscheinender Fleck', px + pw / 2, py + ph - 10); }
      else if (nwZ === 'streifen') { LMK.forEach((lk, i) => { const x = 590 + i * 62, e = Z[lk].streifen, y0 = 56, y1 = 186; c.fillStyle = e ? '#fafafa' : 'rgba(250,250,250,.35)'; c.fillRect(x - 7, y0, 14, y1 - y0); c.strokeStyle = 'rgba(80,90,100,.5)'; c.lineWidth = .8; c.strokeRect(x - 7, y0, 14, y1 - y0);
          c.fillStyle = e && e.t > .8 ? rgba(feldFarbe(lk, e), 1) : 'rgba(236,206,68,.35)'; c.fillRect(x - 6, y1 - 20, 12, 14); c.fillStyle = L.farbe('text'); c.font = '12px Segoe UI'; c.fillText(LM[lk].kurz, x, y1 + 18); });
        c.textAlign = 'left'; c.fillStyle = L.farbe('muted'); c.font = '12px Segoe UI'; c.fillText('Farbskala', 1136, 70); c.fillText('laut Packung:', 1136, 85); }
      else { LMK.forEach((lk, i) => { const x = 588 + i * 72, e = Z[lk][nwZ]; if (e) glas(x, 58, .6, lk, nwZ, e); else { c.globalAlpha = .4; glas(x, 58, .6, lk, nwZ, null); c.globalAlpha = 1; }
          c.fillStyle = L.farbe('text'); c.font = '12px Segoe UI'; c.fillText(LM[lk].kurz, x, 204); if (!e) { c.fillStyle = L.farbe('muted'); c.fillText('–', x, 150); } }); }
      if (nwZ === 'streifen') { c.textAlign = 'left'; [['keine Glucose', STR_NEG], ['wenig', STR_HALB], ['viel', STR_POS]].forEach(([n, f], i) => { const y = 100 + i * 34; c.fillStyle = rgba(f, 1); c.fillRect(1136, y, 22, 18); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.strokeRect(1136, y, 22, 18); c.fillStyle = L.farbe('text'); c.font = '12px Segoe UI'; c.fillText(n, 1164, y + 13); }); }
      c.textAlign = 'left'; c.restore();
    });

    // ---------- Regler ----------
    infoEl = v.text('');
    const zeigeInfo = () => { const n = fertigZahl(); infoEl.textContent = `${LM[lmW].vor} – Geschafft: ${n} von ${LMK.length * NWK.length} Nachweisen.`; };
    wahlLm = v.wahl(LMK.map(k => [k, LM[k].icon + ' ' + LM[k].kurz]), lmW, w => { if (lauf || warte.length) { abbrechen(); L.toast('Laufender Nachweis abgebrochen.'); } lmW = w; zeigeInfo(); });
    wahlNw = v.wahl(NWK.map(k => [k, NW[k].knopf]), nwW, w => { nwW = w; });
    v.regler.append(v.titel('Lebensmittel'), wahlLm, infoEl, v.titel('Nachweis'), wahlNw,
      h('div', { class: 'reihe' }, v.knopf('▶ Nachweis durchführen', () => starte(lmW, nwW)), v.knopf('🧪 Alle 5 Nachweise', () => { let n = 0; NWK.forEach(nk => { if (!fertig(lmW, nk) && starte(lmW, nk)) n++; }); if (!n) L.toast('Mit diesem Lebensmittel ist schon alles untersucht.'); })),
      h('div', { class: 'reihe' }, v.knopf('↺ Ständer leeren', () => { if (lauf && lauf.lk === lmW) abbrechen(); warte = warte.filter(w => w[0] !== lmW); Z[lmW] = {}; zeigeInfo(); }), v.knopf('🗑 Alles neu', () => { abbrechen(); LMK.forEach(k => { Z[k] = {}; }); zeigeInfo(); })),
      v.titel('Wasserbad für die Fehling-Probe'), v.wahl([['platte', '♨️ Heizplatte'], ['brenner', '🔥 Gasbrenner']], heizArt, w => { heizArt = w; blasen.leeren(); }),
      v.text('Jedes Lebensmittel bekommt eigene Reagenzgläser. Wasser ist die Blindprobe: Daran siehst du, wie „kein Nährstoff“ aussieht. Wartezeiten laufen im Zeitraffer.'));
    zeigeInfo();
    v.schritte([
      { text: 'Beginne mit der <b>Blindprobe</b>: Untersuche <b>Wasser</b> mit der Iod-Probe und der Biuret-Probe. So sieht „negativ“ aus.', pruef: () => fertig('wasser', 'iod') && fertig('wasser', 'biuret') },
      { text: 'Untersuche <b>Kartoffel</b> und <b>Brot</b> mit der Iod-Probe. Was beobachtest du?', pruef: () => fertig('kartoffel', 'iod') && fertig('brot', 'iod') },
      { text: 'Prüfe <b>Traubenzucker-Lösung</b> und <b>Apfelsaft</b> mit dem Teststreifen und der Fehling-Probe.', pruef: () => ['traubenzucker', 'apfelsaft'].every(k => fertig(k, 'streifen') && fertig(k, 'fehling')), tipp: 'Die Fehling-Probe braucht ein heißes Wasserbad. Schutzbrille!' },
      { text: 'Prüfe <b>Milch</b> mit Teststreifen und Fehling-Probe. Warum unterscheiden sich die Ergebnisse?', pruef: () => fertig('milch', 'streifen') && fertig('milch', 'fehling'), tipp: 'Milch enthält Milchzucker. Der Teststreifen reagiert nur auf Traubenzucker.' },
      { text: 'Mach die <b>Fettfleckprobe</b> mit Öl, Nuss, Milch und Wasser. Welche Flecken bleiben nach dem Trocknen?', pruef: () => ['oel', 'nuss', 'milch', 'wasser'].every(k => fertig(k, 'fett')) },
      { text: 'Weise <b>Eiweiß</b> mit der Biuret-Probe nach: Eiklar, Milch, Nuss.', pruef: () => ['eiklar', 'milch', 'nuss'].every(k => fertig(k, 'biuret')) },
      { text: 'Fülle in der 📊 <b>Auswertung</b> die Ergebnis-Tabelle mit + und − aus und vergleiche mit deinen Beobachtungen.', pruef: () => vergleich && LMK.some(lk => NWK.some(nk => eintrag[lk][nk])) }]);
    v.auswertung(() => {
      const kopf = ['Lebensmittel'].concat(NWK.map(k => NW[k].spalte));
      const zeilen = LMK.map(lk => [LM[lk].icon + ' ' + LM[lk].kurz].concat(NWK.map(nk => { const w = eintrag[lk][nk] || '', soll = zeichen(LM[lk].r[nk]), gesehen = fertig(lk, nk);
        const b = h('button', { class: 'knopf', title: gesehen ? 'Antippen: + / − / leer' : 'Noch nicht untersucht – antippen: + / − / leer', style: { minWidth: '2.8em', padding: '2px 8px', fontWeight: '700' } }, w || '·');
        const faerbe = () => { const x = eintrag[lk][nk]; b.style.background = !vergleich || !x ? '' : !gesehen ? 'rgba(148,163,184,.25)' : x === soll ? 'rgba(34,197,94,.3)' : 'rgba(239,68,68,.3)'; };
        b.onclick = () => { const x = eintrag[lk][nk]; eintrag[lk][nk] = x === '+' ? '−' : x === '−' ? '' : '+'; b.textContent = eintrag[lk][nk] || '·'; faerbe(); };
        faerbe(); return b; })));
      const rich = LMK.reduce((s, lk) => s + NWK.filter(nk => fertig(lk, nk) && eintrag[lk][nk] === zeichen(LM[lk].r[nk])).length, 0), ges = fertigZahl();
      return [v.text('Trage ein: + = Nährstoff nachgewiesen, − = nicht nachgewiesen. Antippen wechselt + / − / leer.'), v.tabelle(kopf, zeilen),
        h('div', { class: 'reihe' }, h('button', { class: 'knopf prim', onclick: () => { vergleich = !vergleich; v.aktualisiere(); } }, vergleich ? '✓ Vergleich ausblenden' : '✓ Mit meinen Beobachtungen vergleichen'),
          h('button', { class: 'knopf', onclick: () => { LMK.forEach(k => { eintrag[k] = {}; }); v.aktualisiere(); } }, '🧹 Tabelle leeren')),
        vergleich ? v.text(`Grün = passt zur Beobachtung, Rot = noch einmal ansehen, Grau = noch nicht untersucht. Richtig eingetragen: ${rich} von ${ges} untersuchten Nachweisen.`) : '',
        v.merke('Nachweise:', 'Stärke färbt Iod-Kaliumiodid-Lösung blauschwarz. Traubenzucker (Glucose) färbt das Testfeld des Teststreifens grün. Die Fehling-Probe bildet beim Erhitzen mit Traubenzucker, Fruchtzucker oder Milchzucker einen ziegelroten Niederschlag. Fett hinterlässt auf Papier einen durchscheinenden Fleck, der nach dem Trocknen bleibt. Eiweiß färbt die Biuret-Lösung violett.'),
        v.merke('Blindprobe:', 'Wasser enthält keine Nährstoffe. Die Blindprobe zeigt, wie ein negatives Ergebnis aussieht – so erkennst du einen Farbumschlag sicher.'),
        v.merke('Gut zu wissen:', 'Der Teststreifen zeigt nur Traubenzucker an. Den Milchzucker der Milch erkennt er nicht – die Fehling-Probe schon. Haushaltszucker (Saccharose) und Stärke zeigen beide Zuckerproben nicht an. Eiklar enthält Spuren von Traubenzucker; empfindliche Teststreifen färben sich schwach. Die meisten Lebensmittel enthalten mehrere Nährstoffe, z. B. Milch: Fett, Eiweiß und Milchzucker.'),
        v.merke('Sicherheit:', 'Schutzbrille tragen. Fehling-Lösung II und Biuret-Reagenz enthalten Natronlauge und sind ätzend, Fehling-Lösung I (Kupfersulfat) ist gesundheitsschädlich und umweltgefährlich (Reste nicht in den Ausguss): nicht auf die Haut bringen, Spritzer sofort mit viel Wasser abspülen. Nur im Wasserbad erhitzen, Öffnung des Reagenzglases von Personen weg halten. Iod-Lösung färbt Haut und Kleidung. Im Labor nichts essen; Reste in den Sammelbehälter.')]; });
    v.intern = { zustand: () => ({ lm: lmW, nw: nwW, T, lauf: lauf && { ...lauf }, warte: warte.slice(), fertig: fertigZahl(), eintrag: JSON.parse(JSON.stringify(eintrag)), Z: JSON.parse(JSON.stringify(Z)) }),
      setze: o => { if (o.lm) { abbrechen(); lmW = o.lm; wahlLm.setze(o.lm); zeigeInfo(); } if (o.nw) { nwW = o.nw; wahlNw.setze(o.nw); } if (o.heiz) heizArt = o.heiz; if (o.T != null) T = o.T;
        if (o.fertig) { const lks = o.fertig === true ? LMK : [].concat(o.fertig), nks = o.nur ? [].concat(o.nur) : NWK; lks.forEach(lk => nks.forEach(nk => { Z[lk][nk] = { t: 99, pr: 1, done: true }; })); zeigeInfo(); v.aktualisiere(); }
        if (o.t != null) { const lk = o.lm || lmW, nk = o.nw || nwW; abbrechen(); Z[lk][nk] = { t: o.t, pr: o.pr || 0, done: false }; lauf = { lk, nk }; }
        if (o.halt != null) halt = !!o.halt; if (o.eintrag) Object.assign(eintrag, o.eintrag); if (o.vergleich != null) vergleich = !!o.vergleich; } };
  }
});
})();
