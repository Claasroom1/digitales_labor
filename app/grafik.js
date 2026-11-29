// Digitales Labor – Fachzeichnungen mit freier Lizenz einbinden
// L.bild(datei)          → lädt app/grafiken/<datei> einmal (Image, Cache), zeichnet erst, wenn geladen
// L.malBild(c, datei, x, y, w, h) → zeichnet das Bild, solange es lädt einen ruhigen Platzhalter
// L.quelle(c, datei, x, y, w)     → Quellenzeile (Urheber · Lizenz) direkt unter/an der Grafik
// L.svgEbenen(daten, skala)       → zerlegt eine SVG-Zeichnung in einzeln gerasterte Ebenen (Puzzle, Gelenke bewegen)
'use strict';
(function () {
  const ORDNER = 'app/grafiken/';
  const cache = {};
  L.bild = datei => {
    if (cache[datei]) return cache[datei];
    const img = new Image(); img.decoding = 'async'; img.src = ORDNER + datei.split('/').map(encodeURIComponent).join('/');
    cache[datei] = img; return img;
  };
  L.bildBereit = img => img && img.complete && img.naturalWidth > 0;
  // Bild einpassen (contain) – gibt das tatsächlich belegte Rechteck zurück, damit Hotspots in Bildkoordinaten rechnen können
  L.einpassen = (img, x, y, w, h) => {
    const iw = img.naturalWidth || 1, ih = img.naturalHeight || 1, s = Math.min(w / iw, h / ih);
    return { x: x + (w - iw * s) / 2, y: y + (h - ih * s) / 2, w: iw * s, h: ih * s, s, iw, ih };
  };
  L.malBild = (c, datei, x, y, w, h, opt = {}) => {
    const img = L.bild(datei);
    if (!L.bildBereit(img)) { c.save(); c.fillStyle = 'rgba(148,163,184,.12)'; L.rr(c, x, y, w, h, 12); c.fill(); c.fillStyle = '#94a3b8'; c.font = '14px Segoe UI'; c.textAlign = 'center'; c.fillText('Bild wird geladen …', x + w / 2, y + h / 2); c.restore(); return null; }
    const r = opt.fuellen ? { x, y, w, h, s: w / img.naturalWidth, iw: img.naturalWidth, ih: img.naturalHeight } : L.einpassen(img, x, y, w, h);
    if (opt.hintergrund) { c.fillStyle = opt.hintergrund; L.rr(c, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 12); c.fill(); }
    c.save(); if (opt.alpha != null) c.globalAlpha = opt.alpha; c.imageSmoothingQuality = 'high'; c.drawImage(img, r.x, r.y, r.w, r.h); c.restore();
    return r;
  };
  // Quellenzeile: klein, aber lesbar; bei hellem und dunklem Hintergrund (Kasten)
  L.quelle = (c, datei, x, y, maxB = 600, ausrichtung = 'left') => {
    const q = L.QUELLEN && L.QUELLEN[datei]; if (!q) return;
    c.save(); c.font = '11px Segoe UI'; let t = q.zeile; while (c.measureText(t).width > maxB && t.length > 20) t = t.slice(0, -2);
    if (t !== q.zeile) t = t.slice(0, -1) + '…';
    const b = c.measureText(t).width, x0 = ausrichtung === 'right' ? x - b - 8 : ausrichtung === 'center' ? x - b / 2 - 4 : x;
    c.fillStyle = 'rgba(255,255,255,.78)'; L.rr(c, x0, y - 12, b + 8, 16, 4); c.fill();
    c.fillStyle = '#475569'; c.textAlign = 'left'; c.fillText(t, x0 + 4, y); c.restore();
  };
  // Hotspot-Hilfe: Bildkoordinate (Pixel im Original) → Bühne
  L.bildPunkt = (r, px, py) => [r.x + px * r.w / r.iw, r.y + py * r.h / r.ih];

  // ---- „📖 Fachzeichnung“: freie Fachzeichnungen groß anzeigen (unverändert, mit Quellenzeile und Link) ----
  // liste: [[datei, Überschrift], …] – mehrere Zeichnungen werden als Reiter angeboten
  L.zeigeZeichnung = (liste, start = 0) => {
    const alt = document.querySelector('.fz-dialog'); if (alt) alt.remove();
    const h = L.h; let i = start;
    const bild = h('img', { class: 'fz-bild', alt: '' }), titel = h('div', { class: 'fz-titel' }), quelle = h('div', { class: 'fz-quelle' }), reiter = h('div', { class: 'fz-reiter' });
    const zeige = k => { i = k; const [datei, ueb] = liste[i], q = L.QUELLEN && L.QUELLEN[datei]; bild.src = ORDNER + datei.split('/').map(encodeURIComponent).join('/'); titel.textContent = ueb;
      quelle.innerHTML = ''; if (q) quelle.append('Bild: ' + q.autor + ' · ', q.lizenzUrl ? h('a', { href: q.lizenzUrl, target: '_blank', rel: 'noopener' }, q.lizenz) : q.lizenz, ' · ', h('a', { href: q.seite, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'), ' · unverändert');
      [...reiter.children].forEach((b, j) => b.classList.toggle('an', j === i)); };
    liste.forEach(([, ueb], k) => reiter.append(h('button', { onclick: () => zeige(k) }, ueb)));
    const zu = () => { d.remove(); document.removeEventListener('keydown', taste); }, taste = e => { if (e.key === 'Escape') zu(); };
    const d = h('div', { class: 'fz-dialog', onclick: e => { if (e.target === d) zu(); } }, h('div', { class: 'fz-karte' }, h('div', { class: 'fz-kopf' }, titel, h('button', { class: 'fz-zu', title: 'Schließen', onclick: zu }, '✕')), liste.length > 1 ? reiter : '', h('div', { class: 'fz-flaeche' }, bild), quelle));
    document.addEventListener('keydown', taste); document.body.append(d); zeige(i); };
  L.zeichnungKnopf = (v, liste) => v.knopf('📖 Fachzeichnung', () => L.zeigeZeichnung(liste));

  // Große Zeichnungsdaten erst laden, wenn ein Versuch sie braucht (Script-Tag geht auch unter file://)
  const skripte = {};
  L.ladeSkript = pfad => skripte[pfad] || (skripte[pfad] = new Promise((ok, fehl) => {
    const s = document.createElement('script'); s.src = 'app/' + pfad; s.onload = ok; s.onerror = fehl; document.head.appendChild(s); }));

  // ---- SVG in Ebenen zerlegen ----
  // daten = { vb: [x, y, w, h], defs: '<linearGradient…>', ebenen: [[teil, '<g…>'], …] }
  // Ergebnis (Promise): [{ teil, x, y, w, h, bild }] in Zeichenreihenfolge, Koordinaten in SVG-Einheiten
  const NS = 'http://www.w3.org/2000/svg';
  L.svgEbenen = (daten, skala = 3) => {
    if (daten._ebenen) return daten._ebenen;
    daten._ebenen = new Promise(fertig => {
      // 1. Maße jeder Ebene im (unsichtbaren) DOM bestimmen – geht auch unter file://
      const mess = document.createElementNS(NS, 'svg');
      mess.setAttribute('viewBox', daten.vb.join(' ')); mess.setAttribute('width', daten.vb[2]); mess.setAttribute('height', daten.vb[3]);
      mess.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden';
      mess.innerHTML = '<defs>' + daten.defs + '</defs>' + daten.ebenen.map(([, m]) => '<g>' + m + '</g>').join('');
      document.body.appendChild(mess);
      const gruppen = [...mess.children].slice(1);
      const masse = gruppen.map(g => { try { const b = g.getBBox(); return [b.x - 1.5, b.y - 1.5, b.width + 3, b.height + 3]; } catch (e) { return [0, 0, 1, 1]; } });
      mess.remove();
      // 2. Jede Ebene einzeln als Bild rastern (nur ihr Ausschnitt, damit es klein bleibt)
      const jobs = daten.ebenen.map(([teil, m], i) => new Promise(ok => {
        const [x, y, w, h] = masse[i];
        const txt = `<svg xmlns="${NS}" viewBox="${x} ${y} ${w} ${h}" width="${Math.ceil(w * skala)}" height="${Math.ceil(h * skala)}"><defs>${daten.defs}</defs>${m}</svg>`;
        const url = URL.createObjectURL(new Blob([txt], { type: 'image/svg+xml' }));
        const img = new Image();
        img.onload = () => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * skala); cv.height = Math.ceil(h * skala); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok({ teil, x, y, w, h, bild: cv }); };
        img.onerror = () => { URL.revokeObjectURL(url); ok({ teil, x, y, w, h, bild: null }); };
        img.src = url;
      }));
      Promise.all(jobs).then(fertig);
    });
    return daten._ebenen;
  };
})();
