// Digitales Labor – Kern: Startseite, Versuchsansicht, Bausteine (Regler, Tabelle, Diagramm),
// Schritt-für-Schritt-Anleitung, einblendbare Auswertung, Zeichenebene.
'use strict';
(function () {
const L = window.L = { versuche: [] };

// ---------- Hilfen ----------
const h = L.h = (tag, attrs, ...kinder) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style' && typeof v === 'object') { for (const [s, w] of Object.entries(v)) s.startsWith('--') ? e.style.setProperty(s, w) : (e.style[s] = w); }
    else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kinder.flat(9)) if (k != null && k !== false) e.append(k.nodeType ? k : String(k));
  return e;
};
// Zahl deutsch formatieren (Komma, feste Nachkommastellen)
L.z = (v, d = 2) => (Number.isFinite(v) ? v : 0).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
L.zk = (v, d = 3) => (Number.isFinite(v) ? v : 0).toLocaleString('de-DE', { maximumFractionDigits: d }); // ohne Nullen am Ende
L.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let toastT; L.toast = (t, ms = 2600) => { const e = document.getElementById('toast'); e.textContent = t; e.classList.add('an'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('an'), ms); };
L.FAECHER = { physik: { name: 'Physik', farbe: 'var(--phy)', em: '⚡' }, chemie: { name: 'Chemie', farbe: 'var(--che)', em: '⚗️' }, biologie: { name: 'Biologie', farbe: 'var(--bio)', em: '🌱' } };
L.versuch = def => L.versuche.push(def);

// Thema (hell/dunkel/automatisch)
const thema = () => { let t = 'dark'; try { if (localStorage.getItem('labor.themaV') !== '2') { localStorage.setItem('labor.thema', 'dark'); localStorage.setItem('labor.themaV', '2'); } t = localStorage.getItem('labor.thema') || 'dark'; } catch (e) {} /* Standard seit 25. 11.: dunkel (kontrastreicher am Smartboard) */
  const dunkel = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dunkel ? 'dark' : 'light'; return t; };
L.dunkel = () => document.documentElement.dataset.theme === 'dark';
const themaWechseln = () => { const f = ['dark', 'light', 'auto'], t = f[(f.indexOf(thema()) + 1) % 3]; try { localStorage.setItem('labor.thema', t); } catch (e) {} thema(); L.toast({ auto: 'Hell/Dunkel: automatisch', light: 'Hell', dark: 'Dunkel' }[t]); L.neuZeichnen && L.neuZeichnen(); };
// Farben aus den CSS-Variablen (für Canvas)
L.farbe = n => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim();
// Fachfarbe als fertige Farbe (für Canvas): L.fachFarbe('biologie'), ohne Angabe = Fach des laufenden Versuchs
L.fachFarbe = fach => { const F = L.FAECHER[fach || L.aktivFach], f = F ? F.farbe : 'var(--acc)', m = /^var\(--([\w-]+)\)$/.exec(f); return m ? L.farbe(m[1]) : f; };
const vollbild = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); };

// ---------- Startseite ----------
let aktiv = null; // laufender Versuch
/* Zusammengelegte Versuche: alte Adressen (Lesezeichen, Verknüpfungen) führen zum neuen Versuch */
L.ALIAS = { elabor: 'stromkreis' };
const versuchZu = id => L.versuche.find(x => x.id === (L.ALIAS[id] || id)), hashSetzen = id => { try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) {} };
L.start = () => { thema(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', thema); const id = location.hash.slice(1); const v = versuchZu(id); if (v && v.id !== id) hashSetzen(v.id); v ? oeffne(v) : startseite(); };
window.addEventListener('hashchange', () => { const id = location.hash.slice(1), v = versuchZu(id); if (v && v.id !== id) { hashSetzen(v.id); } if (v && (!aktiv || aktiv.def !== v)) oeffne(v); else if (!v && aktiv) startseite(); });
function startseite() {
  beenden(); if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  const app = document.getElementById('app'); app.innerHTML = '';
  app.append(h('div', { class: 'kopf' }, h('h1', {}, '🔬 Digitales Labor'), h('span', { class: 'spacer' }),
    h('button', { class: 'kb klein', title: 'Hell / Dunkel', onclick: themaWechseln }, '🌓'), h('button', { class: 'kb klein', title: 'Vollbild', onclick: vollbild }, '⛶')));
  // Übersichtliche Startseite: Suche, Fächer als Reiter, Bereiche als Filter, Jahrgang, Favoriten und „Zuletzt geöffnet“
  const lies = (k, d) => { try { const x = localStorage.getItem(k); return x == null ? d : JSON.parse(x); } catch (e) { return d; } }, schreib = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch (e) {} };
  let jg = +lies('labor.jg', 0) || 0, fach = lies('labor.start.fach', 'alle'), bereich = lies('labor.start.bereich', 'alle'), suche = '', fav = new Set(lies('labor.favoriten', []));
  if (fach !== 'alle' && fach !== 'fav' && !L.FAECHER[fach]) fach = 'alle';
  const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[–-]/g, ' ');
  const passtJg = v => { if (!jg) return true; const [a, b] = String(v.jg).split(/[–-]/).map(Number); return a <= jg && jg <= (b || a); };
  /* Suche: Treffer am Wortanfang zählen mehr als Treffer mitten im Wort („Reh“ findet das Reh, nicht „drehen“); gibt es Wortanfang-Treffer, werden reine Wortinnen-Treffer ausgeblendet */
  const suchPunkte = v => { if (!suche) return 3; const w = norm(suche).split(/\s+/).filter(Boolean), ti = ' ' + norm(v.titel).replace(/[^a-z0-9]+/g, ' '), alle = ' ' + norm([v.titel, inhVon(v), v.kurz, v.bereich, L.FAECHER[v.fach] && L.FAECHER[v.fach].name, v.stichworte].join(' ')).replace(/[^a-z0-9]+/g, ' ');
    if (w.every(x => ti.includes(' ' + x))) return 3; if (w.every(x => alle.includes(" " + x) || ti.includes(x))) return 2; return w.every(x => alle.includes(x)) ? 1 : 0; };
  const passtSuche = v => suchPunkte(v) > 0;
  const bereicheVon = k => { const alle = L.versuche.filter(v => v.fach === k); return [...(L.BEREICHE[k] || []), ...new Set(alle.map(v => v.bereich).filter(b => b && !(L.BEREICHE[k] || []).includes(b)))].filter(b => alle.some(v => (v.bereich || (L.BEREICHE[k] || []).at(-1)) === b)); };
  const inhVon = v => v.inhalt || (L.INHALT || {})[v.id] || String(v.kurz || '').split(/[.:–]/)[0];
  /* ⓘ-Vorschau: Karte mit Icon, Titel, Jahrgang, ganzer Beschreibung und „Starten“ – schließt mit ✕, Esc oder Tipp daneben */
  const vorschau = v => { const F = L.FAECHER[v.fach] || {};
    const zu = () => { hg.remove(); document.removeEventListener('keydown', taste); }, taste = e => { if (e.key === 'Escape') zu(); };
    const hg = h('div', { class: 'vorschau-hg', onclick: e => { if (e.target === hg) zu(); } },
      h('div', { class: 'vorschau', role: 'dialog', 'aria-label': v.titel, style: { borderTopColor: F.farbe } },
        h('button', { class: 'vs-zu', title: 'Schließen', onclick: zu }, '✕'),
        h('div', { class: 'vs-kopf' }, h('div', { class: 'em' }, v.icon), h('div', {}, h('b', {}, v.titel), h('div', { class: 'km' }, h('i', {}, 'Jg. ' + v.jg), h('i', { style: { color: F.farbe } }, (F.em || '') + ' ' + (v.bereich || F.name || ''))))),
        h('p', { class: 'vs-inh' }, inhVon(v)), h('p', {}, v.kurz || ''),
        h('button', { class: 'vs-start', onclick: () => { zu(); location.hash = v.id; } }, '▶ Starten')));
    document.addEventListener('keydown', taste); document.body.append(hg); hg.querySelector('.vs-start').focus(); };
  const karte = v => { const F = L.FAECHER[v.fach] || {}, an = fav.has(v.id);
    return h('div', { class: 'karte', role: 'button', tabindex: 0, style: { borderLeftColor: F.farbe }, onclick: () => { location.hash = v.id; }, onkeydown: e => { if (e.key === 'Enter') location.hash = v.id; } },
      h('div', { class: 'em' }, v.icon), h('div', { class: 'kt' }, h('b', {}, v.titel), h('div', { class: 'km' }, h('i', {}, 'Jg. ' + v.jg), h('i', { style: { color: F.farbe } }, (F.em || '') + ' ' + (v.bereich || F.name || ''))), h('small', { class: 'inh' }, inhVon(v))),
      h('button', { class: 'info', title: 'Was steckt drin? (Vorschau)', 'aria-label': 'Vorschau', onclick: e => { e.stopPropagation(); vorschau(v); } }, 'ⓘ'),
      h('button', { class: 'stern' + (an ? ' an' : ''), title: an ? 'Aus den Favoriten nehmen' : 'Zu den Favoriten', onclick: e => { e.stopPropagation(); an ? fav.delete(v.id) : fav.add(v.id); schreib('labor.favoriten', [...fav]); zeichne(); } }, an ? '★' : '☆')); };
  const gitter = liste => h('div', { class: 'kartengitter' }, ...liste.map(karte));
  const inhalt = h('div', { class: 'startinhalt' }), reiter = h('div', { class: 'reiter' }), chips = h('div', { class: 'wahl bereiche' }), jgLeiste = h('div', { class: 'wahl jgfilter' });
  const suchfeld = h('input', { type: 'search', class: 'suchfeld', placeholder: '🔎 Versuch suchen – z. B. Feder, Auge, Stromkreis, pH, Skelett …', value: '', oninput: e => { suche = e.target.value.trim(); zeichne(); } });
  const setzeFach = k => { fach = k; bereich = 'alle'; schreib('labor.start.fach', k); schreib('labor.start.bereich', 'alle'); zeichne(); };
  function zeichne() {
    let sichtbar = L.versuche.filter(v => passtJg(v) && passtSuche(v));
    if (suche) { const p = new Map(sichtbar.map(v => [v, suchPunkte(v)])), beste = Math.max(0, ...p.values()); if (beste >= 2) sichtbar = sichtbar.filter(v => p.get(v) >= 2); sichtbar.sort((a, b) => p.get(b) - p.get(a)); }
    // Fächer-Reiter mit Anzahl
    reiter.innerHTML = '';
    const reit = (k, em, name, n, farbe) => reiter.append(h('button', { class: 'reit' + (fach === k ? ' on' : ''), style: farbe ? { '--fb': farbe } : {}, onclick: () => setzeFach(k) }, h('span', { class: 'em' }, em), h('span', {}, name), h('b', {}, String(n))));
    reit('alle', '🔬', 'Alle', sichtbar.length);
    for (const [k, F] of Object.entries(L.FAECHER)) reit(k, F.em, F.name.replace(' im Fachraum', ''), sichtbar.filter(v => v.fach === k).length, F.farbe);
    reit('fav', '★', 'Favoriten', sichtbar.filter(v => fav.has(v.id)).length, '#eab308');
    // Bereiche des gewählten Fachs
    chips.innerHTML = ''; chips.style.display = L.FAECHER[fach] && !suche ? '' : 'none';
    if (L.FAECHER[fach]) { const bs = bereicheVon(fach); const chip = (b, t, n) => chips.append(h('button', { class: bereich === b ? 'on' : '', onclick: () => { bereich = b; schreib('labor.start.bereich', b); zeichne(); } }, t, h('small', {}, ' ' + n)));
      chip('alle', 'Alle Bereiche', sichtbar.filter(v => v.fach === fach).length); bs.forEach(b => chip(b, b, sichtbar.filter(v => v.fach === fach && (v.bereich || L.BEREICHE[fach].at(-1)) === b).length)); }
    // Jahrgang
    jgLeiste.innerHTML = ''; jgLeiste.append(h('span', { class: 'hint' }, 'Jahrgang:'));
    for (const j of [0, 5, 6, 7, 8, 9, 10]) jgLeiste.append(h('button', { class: j === jg ? 'on' : '', onclick: () => { jg = j; schreib('labor.jg', j); zeichne(); } }, j ? String(j) : 'Alle'));
    // Inhalt
    inhalt.innerHTML = '';
    if (suche) { const treffer = sichtbar; inhalt.append(h('h2', { class: 'abschnitt' }, `${treffer.length} Treffer für „${suche}“`)); if (treffer.length) inhalt.append(gitter(treffer)); else inhalt.append(h('p', { class: 'hint' }, 'Nichts gefunden. Anderes Wort versuchen oder den Jahrgang auf „Alle“ stellen.')); return; }
    if (fach === 'fav') { const l = sichtbar.filter(v => fav.has(v.id)); inhalt.append(l.length ? gitter(l) : h('p', { class: 'hint' }, 'Noch keine Favoriten. Tippe auf ☆ an einem Versuch, dann erscheint er hier.')); return; }
    if (fach === 'alle') {
      const zuletzt = lies('labor.zuletzt', []).map(id => L.versuche.find(v => v.id === id)).filter(v => v && passtJg(v)).slice(0, 6);
      const favs = sichtbar.filter(v => fav.has(v.id));
      if (favs.length) inhalt.append(h('h2', { class: 'abschnitt' }, '★ Favoriten'), gitter(favs));
      if (zuletzt.length) inhalt.append(h('h2', { class: 'abschnitt' }, '🕘 Zuletzt geöffnet'), gitter(zuletzt));
      // Fächer nebeneinander in Spalten, darunter je Bereich eine kleine Tabelle der Versuche
      const spalten = h('div', { class: 'fachspalten' });
      for (const [k, F] of Object.entries(L.FAECHER)) { const imFach = sichtbar.filter(v => v.fach === k); if (!imFach.length) continue;
        const sp = h('div', { class: 'fachspalte', style: { '--fb': F.farbe } }, h('button', { class: 'fs-kopf', title: 'Nur dieses Fach zeigen', onclick: () => setzeFach(k) }, h('span', { class: 'em' }, F.em), h('b', {}, F.name.replace(' im Fachraum', '')), h('small', {}, String(imFach.length))));
        for (const b of bereicheVon(k)) { const teil = imFach.filter(v => (v.bereich || L.BEREICHE[k].at(-1)) === b); if (!teil.length) continue;
          sp.append(h('table', { class: 'fs-tab' }, h('tr', {}, h('th', { colspan: 4 }, h('button', { onclick: () => { fach = k; bereich = b; schreib('labor.start.fach', k); schreib('labor.start.bereich', b); zeichne(); } }, b))),
            ...teil.map(v => h('tr', { class: 'fs-zeile', title: v.kurz, onclick: () => { location.hash = v.id; } }, h('td', { class: 'fs-em' }, v.icon), h('td', { class: 'fs-titel' }, v.titel, fav.has(v.id) ? h('span', { class: 'fs-stern' }, ' ★') : '', h('small', { class: 'fs-inh' }, inhVon(v))), h('td', { class: 'fs-jg' }, v.jg), h('td', { class: 'fs-info' }, h('button', { class: 'info', title: 'Was steckt drin? (Vorschau)', 'aria-label': 'Vorschau', onclick: e => { e.stopPropagation(); vorschau(v); } }, 'ⓘ')))))); }
        spalten.append(sp); }
      inhalt.append(spalten); return; }
    const imFach = sichtbar.filter(v => v.fach === fach);
    if (!imFach.length) { inhalt.append(h('p', { class: 'hint' }, 'Für diesen Jahrgang noch kein Versuch.')); return; }
    for (const b of bereicheVon(fach)) { if (bereich !== 'alle' && bereich !== b) continue; const teil = imFach.filter(v => (v.bereich || L.BEREICHE[fach].at(-1)) === b); if (!teil.length) continue;
      inhalt.append(h('h2', { class: 'abschnitt' }, b, h('small', {}, ' ' + teil.length)), gitter(teil)); }
  }
  app.querySelector('.kopf').insertBefore(suchfeld, app.querySelector('.kopf .spacer'));
  zeichne();
  app.append(h('div', { class: 'start' }, h('div', { class: 'startleiste' }, reiter, chips, jgLeiste), inhalt));
  setTimeout(() => { if (matchMedia('(pointer: fine)').matches) suchfeld.focus(); }, 50);
}
L.zuletztMerken = id => { try { const l = JSON.parse(localStorage.getItem('labor.zuletzt') || '[]').filter(x => x !== id); l.unshift(id); localStorage.setItem('labor.zuletzt', JSON.stringify(l.slice(0, 10))); } catch (e) {} };
L.BEREICHE = {
  physik: ['Mechanik', 'Elektrizität', 'Magnetismus', 'Optik', 'Akustik & Schwingungen', 'Wärmelehre', 'Wetter & Klima', 'Erde & Weltall', 'Kernphysik', 'Energie & Messen', 'Simulationen'],
  chemie: ['Teilchenmodell', 'Chemische Reaktionen', 'Stofftrennung', 'Säuren & Laugen', 'Atombau & Bindung', 'Elektrochemie & Nachhaltigkeit'],
  biologie: ['Zelle', 'Tiere', 'Pflanzen', 'Mensch', 'Nerven & Sinne', 'Ökologie', 'Ernährung', 'Genetik', 'Evolution']
};

// ---------- Protokoll (digitales Experimentierheft) ----------
const PROT = [['frage', 'Fragestellung'], ['vermutung', 'Vermutung (Hypothese)'], ['durchfuehrung', 'Durchführung'], ['beobachtung', 'Beobachtung / Messwerte'], ['auswertung', 'Auswertung'], ['erkenntnis', 'Erkenntnis']];
const protLaden = id => { try { return JSON.parse(localStorage.getItem('labor.protokoll.' + id) || '{}'); } catch (e) { return {}; } };
const protSpeichern = (id, d) => { try { localStorage.setItem('labor.protokoll.' + id, JSON.stringify(d)); } catch (e) {} };
function protDrucken(def, d) {
  const w = window.open('', '_blank'); if (!w) { L.toast('Drucken wurde vom Browser blockiert.'); return; }
  const esc = s => String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/\n/g, '<br>');
  w.document.write(`<!doctype html><html lang="de"><meta charset="utf-8"><title>Protokoll: ${esc(def.titel)}</title><style>body{font:15px/1.5 Segoe UI,sans-serif;margin:2cm;color:#111}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 4px;border-bottom:1px solid #999}.leer{height:3.2em;border-bottom:1px dotted #bbb}</style>
    <h1>Versuchsprotokoll: ${esc(def.titel)}</h1><div>Name: ____________________ &nbsp; Klasse: ______ &nbsp; Datum: ${new Date().toLocaleDateString('de-DE')}</div>
    ${PROT.map(([k, t]) => `<h2>${t}</h2>${d[k] ? `<div>${esc(d[k])}</div>` : '<div class="leer"></div>'}`).join('')}<script>print()<\/script></html>`);
  w.document.close();
}

// ---------- Versuchsansicht ----------
function beenden() { if (!aktiv) return; aktiv.ende.forEach(f => { try { f(); } catch (e) {} }); aktiv = null; L.neuZeichnen = null; }
function oeffne(def) {
  beenden(); L.zuletztMerken && L.zuletztMerken(def.id);
  const app = document.getElementById('app'); app.innerHTML = '';
  const F = L.FAECHER[def.fach];
  const buehne = h('div', { class: 'buehne' }), regler = h('div', { class: 'regler' });
  const knoepfe = {};
  const kb = (id, txt, fn, title) => (knoepfe[id] = h('button', { class: 'kb', title, onclick: fn }, txt));
  app.append(h('div', { class: 'kopf' }, h('button', { class: 'kb', onclick: () => { location.hash = ''; startseite(); } }, '← Übersicht'),
    h('span', { class: 'fachpunkt', style: { background: F.farbe } }), h('h1', {}, def.icon + ' ' + def.titel), h('span', { class: 'spacer' }),
    kb('anl', '📋 Anleitung', () => anleitungUmschalten(), 'Schritt-für-Schritt-Anleitung'), kb('ausw', '📊 Auswertung', () => auswertungUmschalten(), 'Messwerte, Diagramm und Ergebnis einblenden'),
    kb('prot', '📓 Protokoll', () => protokollUmschalten(), 'Versuchsprotokoll: Vermutung, Durchführung, Beobachtung, Auswertung, Erkenntnis'),
    kb('neu', '↺ Neu', () => neustart(), 'Versuch zurücksetzen'),
    h('button', { class: 'kb klein', title: 'Hell / Dunkel', onclick: themaWechseln }, '🌓'), h('button', { class: 'kb klein', title: 'Vollbild', onclick: vollbild }, '⛶')));
  const leiste = h('div', { class: 'leiste' });
  app.append(h('div', { class: 'versuch' }, h('div', { class: 'links' }, buehne, leiste), regler));
  // Schwebendes Fenster: an der Titelleiste verschiebbar, einklappbar
  const fenster = (cls, titel, schliessen, ...inhalt) => {
    const fi = h('div', { class: 'fi' }, ...inhalt), klapp = h('button', { class: 'zu', title: 'Einklappen / ausklappen', onclick: () => { const zu = fi.style.display !== 'none'; fi.style.display = zu ? 'none' : ''; klapp.textContent = zu ? '▾' : '▴'; } }, '▴');
    const fk = h('div', { class: 'fk', title: 'Zum Verschieben hier ziehen' }, h('span', { class: 'griff' }, '⠿'), titel, h('span', { class: 'spacer' }), klapp, h('button', { class: 'zu', title: 'Schließen', onclick: schliessen }, '×'));
    const el = h('div', { class: 'fenster ' + cls }, fk, fi);
    let start = null;
    fk.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const b = buehne.getBoundingClientRect(), r = el.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, l: r.left - b.left, t: r.top - b.top }; try { fk.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add('zieht'); });
    fk.addEventListener('pointermove', e => { if (!start) return; const b = buehne.getBoundingClientRect(), w = el.offsetWidth;
      el.style.left = L.clamp(start.l + e.clientX - start.x, -w + 120, b.width - 120) + 'px'; el.style.top = L.clamp(start.t + e.clientY - start.y, 0, b.height - 50) + 'px'; el.style.right = 'auto'; });
    const ende = () => { start = null; el.classList.remove('zieht'); }; fk.addEventListener('pointerup', ende); fk.addEventListener('pointercancel', ende);
    el.fi = fi; return el;
  };

  const v = aktiv = { def, buehne, regler, ende: [], schrittListe: [], schrittNr: 0, erledigt: new Set(), auswFn: null, anlEl: null, auswEl: null };
  // --- Bausteine für die Versuche ---
  v.canvas = (wo = buehne) => {
    const cv = h('canvas'), ctx = cv.getContext('2d'), o = { cv, ctx, w: 1, h: 1, onResize: null };
    wo.append(cv);
    const groesse = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; o.w = Math.max(1, r.width); o.h = Math.max(1, r.height);
      cv.width = Math.round(o.w * d); cv.height = Math.round(o.h * d); ctx.setTransform(d, 0, 0, d, 0, 0); o.onResize && o.onResize(); };
    const ro = new ResizeObserver(groesse); ro.observe(cv); v.ende.push(() => ro.disconnect()); groesse();
    return o;
  };
  v.zeiger = (el, fn) => { // Zeiger (Stift/Finger/Maus) in Element-Koordinaten
    const pos = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, typ: e.pointerType, e }; };
    let unten = false;
    el.addEventListener('pointerdown', e => { unten = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} fn.down && fn.down(pos(e)); });
    el.addEventListener('pointermove', e => { if (unten) fn.move && fn.move(pos(e)); else fn.hover && fn.hover(pos(e)); });
    const auf = e => { if (!unten) return; unten = false; fn.up && fn.up(pos(e)); };
    el.addEventListener('pointerup', auf); el.addEventListener('pointercancel', auf);
  };
  v.loopFns = [];
  v.loop = fn => { v.loopFns.push(fn); let alt = performance.now(), id; const tick = t => { const dt = Math.max(0, Math.min(0.05, (t - alt) / 1000)); alt = t; fn(dt, t); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); v.ende.push(() => cancelAnimationFrame(id)); };
  v.titel = t => h('h3', {}, t);
  v.text = (t, cls = 'hint') => h('p', { class: cls }, t);
  v.slider = ({ label, min, max, step = 1, wert, einheit = '', format, onInput }) => {
    const anz = h('b'), inp = h('input', { type: 'range', min, max, step, value: wert });
    const zeige = () => { anz.textContent = (format ? format(+inp.value) : L.zk(+inp.value, 3)) + (einheit ? ' ' + einheit : ''); };
    inp.addEventListener('input', () => { zeige(); onInput && onInput(+inp.value); v.aktualisiere(); });
    zeige(); const el = h('div', { class: 'slider' }, h('div', { class: 'kz' }, h('span', {}, label), anz), inp);
    el.setze = w => { inp.value = w; zeige(); }; el.wert = () => +inp.value; return el;
  };
  v.wahl = (optionen, wert, onChange) => { // optionen: [[wert, text], …]
    const el = h('div', { class: 'wahl' });
    const zeichne = () => { el.innerHTML = ''; for (const [w, t] of optionen) el.append(h('button', { class: w === wert ? 'on' : '', onclick: () => { wert = w; zeichne(); onChange(w); v.aktualisiere(); } }, t)); };
    zeichne(); el.setze = w => { wert = w; zeichne(); }; return el;
  };
  // Einstellfeld direkt am Objekt (Koordinaten der Bühne): große −/+-Knöpfe, Regler, Auswahl
  let amObj = null;
  v.amObjektZu = () => { if (amObj) { amObj.remove(); amObj = null; } };
  v.amObjekt = (x, y, titel, ...inhalt) => { v.amObjektZu();
    const el = amObj = h('div', { class: 'amobjekt' }, h('div', { class: 'ak' }, h('b', {}, titel), h('span', { class: 'spacer' }), h('button', { class: 'zu', title: 'Schließen', onclick: () => v.amObjektZu() }, '×')), ...inhalt);
    el.addEventListener('pointerdown', e => e.stopPropagation()); buehne.append(el);
    const bw = buehne.clientWidth, bh = buehne.clientHeight, w = el.offsetWidth, hh = el.offsetHeight, oben = y - hh - 26 >= 6;
    el.style.left = L.clamp(x - w / 2, 6, bw - w - 6) + 'px'; el.style.top = (oben ? y - hh - 26 : Math.min(bh - hh - 6, y + 26)) + 'px'; el.classList.toggle('unten', !oben);
    el.style.setProperty('--pfeil', L.clamp(x - parseFloat(el.style.left), 18, w - 18) + 'px'); return el; };
  v.stufen = ({ label, min, max, step = 1, wert, einheit = '', format, onInput }) => { // −  Wert  +  und Regler darunter
    const anz = h('b', { class: 'sw' }), inp = h('input', { type: 'range', min, max, step, value: wert });
    const zeige = () => { anz.textContent = (format ? format(+inp.value) : L.zk(+inp.value, 3)) + (einheit ? ' ' + einheit : ''); };
    const setze = w => { inp.value = L.clamp(Math.round(w / step) * step, min, max); zeige(); onInput && onInput(+inp.value); v.aktualisiere(); };
    inp.addEventListener('input', () => setze(+inp.value)); zeige();
    return h('div', { class: 'stufen' }, label ? h('div', { class: 'hint' }, label) : '', h('div', { class: 'sr' }, h('button', { class: 'knopf gross', onclick: () => setze(+inp.value - step) }, '−'), anz, h('button', { class: 'knopf gross', onclick: () => setze(+inp.value + step) }, '+')), inp); };
  v.knopf = (t, fn, cls = '') => h('button', { class: 'knopf ' + cls, onclick: () => { fn(); v.aktualisiere(); } }, t);
  v.anzeige = () => h('div', { class: 'anzeige' });
  v.tabelle = (kopf, zeilen) => h('table', { class: 'mw' }, h('tr', {}, ...kopf.map(k => h('th', {}, k))), ...zeilen.map(z => h('tr', {}, ...z.map(x => h('td', {}, x)))));
  v.merke = (titel, text) => h('div', { class: 'merke' }, h('b', {}, titel), ' ', text);
  v.diagramm = opt => L.diagramm(opt);
  v.schritte = liste => { v.schrittListe = liste; v.schrittNr = 0; v.erledigt = new Set(); };
  v.auswertung = fn => { v.auswFn = fn; };
  v.aktualisiere = () => { if (v.auswEl && v.auswFn) zeigeAuswertung(); pruefe(); };

  // --- Anleitung (Schritt für Schritt, mit automatischer Prüfung) ---
  const pruefe = () => {
    const s = v.schrittListe[v.schrittNr]; if (!s || !s.pruef) return;
    let ok = false; try { ok = !!s.pruef(); } catch (e) {}
    if (ok && !v.erledigt.has(v.schrittNr)) { v.erledigt.add(v.schrittNr); if (v.anlEl) zeigeAnleitung(); }
  };
  const iv = setInterval(pruefe, 400); v.ende.push(() => clearInterval(iv));
  const zeigeAnleitung = () => {
    const S = v.schrittListe, i = v.schrittNr, s = S[i]; if (!s) return;
    const fi = v.anlEl.querySelector('.fi'); fi.innerHTML = '';
    let tippAn = false; const tipp = h('div', { class: 'tipp', style: { display: 'none' } }, '💡 ' + (s.tipp || ''));
    fi.append(h('div', { class: 'punkte' }, ...S.map((_, k) => h('span', { class: (v.erledigt.has(k) ? 'erledigt' : '') + (k === i ? ' jetzt' : ''), title: 'Schritt ' + (k + 1) }))),
      h('div', { class: 'schritt' }, h('div', { class: 'nr' }, `Schritt ${i + 1} von ${S.length}`), h('div', { class: 'txt', html: s.text }),
        s.pruef ? h('div', { class: 'status' + (v.erledigt.has(i) ? ' ok' : '') }, v.erledigt.has(i) ? '✓ Geschafft!' : '⏳ ' + (s.ziel || 'Führe den Schritt am Versuch aus.')) : '',
        s.tipp ? tipp : ''),
      h('div', { class: 'reihe' }, h('button', { class: 'knopf', disabled: i === 0, onclick: () => { v.schrittNr--; zeigeAnleitung(); } }, '← Zurück'),
        s.tipp ? h('button', { class: 'knopf', onclick: () => { tippAn = !tippAn; tipp.style.display = tippAn ? '' : 'none'; } }, '💡 Hilfe') : '',
        i < S.length - 1 ? h('button', { class: 'knopf prim', onclick: () => { if (!s.pruef) v.erledigt.add(i); v.schrittNr++; zeigeAnleitung(); pruefe(); } }, 'Weiter →')
          : h('button', { class: 'knopf prim', onclick: () => { v.erledigt.add(i); anleitungUmschalten(false); L.toast('Anleitung geschafft – jetzt die 📊 Auswertung ansehen!', 3500); } }, '✓ Fertig')));
  };
  const protokollUmschalten = () => {
    if (v.protEl) { v.protEl.remove(); v.protEl = null; knoepfe.prot.classList.remove('on'); return; }
    if (v.anlEl) anleitungUmschalten(false);
    const d = protLaden(def.id), felder = PROT.map(([k, t]) => { const ta = h('textarea', { rows: k === 'frage' || k === 'vermutung' ? 2 : 3, placeholder: t + ' …' }); ta.value = d[k] || '';
      ta.addEventListener('input', () => { d[k] = ta.value; protSpeichern(def.id, d); }); return h('label', { class: 'protfeld' }, h('b', {}, t), ta); });
    v.protEl = fenster('anleitung protokoll', '📓 Protokoll', protokollUmschalten,
      ...felder, h('div', { class: 'reihe' }, h('button', { class: 'knopf prim', onclick: () => protDrucken(def, d) }, '🖨 Drucken / PDF'),
        h('button', { class: 'knopf', onclick: () => { if (!confirm('Protokoll leeren?')) return; PROT.forEach(([k]) => delete d[k]); protSpeichern(def.id, d); felder.forEach(f => { f.querySelector('textarea').value = ''; }); } }, '🗑 Leeren')),
        h('p', { class: 'hint' }, 'Wird auf diesem Gerät gespeichert. Tipp: Messwerte aus der 📊 Auswertung übernehmen.'));
    buehne.append(v.protEl); knoepfe.prot.classList.add('on');
  };
  const anleitungUmschalten = an => {
    if (an === undefined) an = !v.anlEl;
    if (an && v.protEl) protokollUmschalten();
    if (!an) { v.anlEl && v.anlEl.remove(); v.anlEl = null; knoepfe.anl.classList.remove('on'); return; }
    if (!v.schrittListe.length) { L.toast('Für diesen Versuch gibt es keine Anleitung.'); return; }
    v.anlEl = fenster('anleitung', '📋 Anleitung', () => anleitungUmschalten(false));
    buehne.append(v.anlEl); knoepfe.anl.classList.add('on'); zeigeAnleitung(); pruefe();
  };
  // --- Auswertung (einblendbar) ---
  const zeigeAuswertung = () => { const fi = v.auswEl.querySelector('.fi'), st = fi.scrollTop; fi.innerHTML = ''; try { fi.append(...[].concat(v.auswFn())); } catch (e) { fi.append(h('p', {}, 'Auswertung nicht möglich: ' + e.message)); } fi.scrollTop = st; };
  const auswertungUmschalten = an => {
    if (an === undefined) an = !v.auswEl;
    if (!an) { v.auswEl && v.auswEl.remove(); v.auswEl = null; knoepfe.ausw.classList.remove('on'); return; }
    if (!v.auswFn) { L.toast('Für diesen Versuch gibt es keine Auswertung.'); return; }
    v.auswEl = fenster('auswertung', '📊 Auswertung', () => auswertungUmschalten(false));
    buehne.append(v.auswEl); knoepfe.ausw.classList.add('on'); zeigeAuswertung();
  };
  // Auswertung im laufenden Versuch etwa 2× pro Sekunde auffrischen (Messwerte ändern sich)
  const iv2 = setInterval(() => { if (v.auswEl && v.auswFn && v.live) zeigeAuswertung(); }, 500); v.ende.push(() => clearInterval(iv2));

  // --- Zeichenebene mit Werkzeugleiste unten (wie bei der Tafel-App: Stift mit Formerkennung, Marker, Linie/Pfeil, Text, Laser, Radierer, Tafelblatt) ---
  const zcv = h('canvas', { class: 'zeichenebene' }), blattEl = h('div', { class: 'tafelblatt' }); buehne.append(blattEl, zcv);
  const zctx = zcv.getContext('2d'); let striche = [], blattStriche = [], verlauf = [], laser = [], blatt = null, textFeld = null;
  const Z = L.zeichnen = L.zeichnen || { werkzeug: 'bedienen', farbe: { stift: '#e11d48', marker: '#facc15' }, gr: { stift: 1, marker: 1, radierer: 1 } };
  Z.farbe.linie = Z.farbe.linie || '#2563eb'; Z.farbe.text = Z.farbe.text || '#111827'; if (Z.gr.linie == null) Z.gr.linie = 1; if (Z.gr.text == null) Z.gr.text = 1; if (Z.pfeil == null) Z.pfeil = true;
  Z.werkzeug = 'bedienen'; // beim Öffnen eines Versuchs immer zuerst bedienen
  const STAERKE = { stift: [2.5, 5, 9], marker: [14, 24, 38], radierer: [16, 32, 60], linie: [3, 5, 9], text: [22, 32, 48], laser: [1, 1, 1] }, STIFTF = ['#e11d48', '#2563eb', '#16a34a', '#111827', '#ffffff', '#f97316'], FARBEN = { stift: STIFTF, linie: STIFTF, text: STIFTF, marker: ['#facc15', '#4ade80', '#f472b6', '#60a5fa'] };
  const zGroesse = () => { const r = zcv.getBoundingClientRect(), d = devicePixelRatio || 1; zcv.width = Math.round(r.width * d); zcv.height = Math.round(r.height * d); zctx.setTransform(d, 0, 0, d, 0, 0); zMalen(); };
  const bw = () => zcv.width / (devicePixelRatio || 1), bh = () => zcv.height / (devicePixelRatio || 1);
  const blattX = () => blatt ? (blatt.modus === 'ganz' ? 0 : bw() / 2) : Infinity, aufBlatt = x => x >= blattX();
  const ebene = x => aufBlatt(x) ? blattStriche : striche; // Schrift auf dem Tafelblatt gehört zum Blatt
  const pfeilSpitze = (a, b, w) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = 10 + w * 2.6; zctx.beginPath(); zctx.moveTo(b[0], b[1]); zctx.lineTo(b[0] - l * Math.cos(an - .42), b[1] - l * Math.sin(an - .42)); zctx.lineTo(b[0] - l * Math.cos(an + .42), b[1] - l * Math.sin(an + .42)); zctx.closePath(); zctx.fill(); };
  const strich = s => { // geglättet (Mittelpunkte als Kurvenstützen); Breite je Punkt aus dem Stiftdruck
    if (s.art === 'text') { zctx.fillStyle = s.f; zctx.font = `600 ${s.gr}px "Segoe UI", system-ui, sans-serif`; zctx.textBaseline = 'top'; s.text.split('\n').forEach((z, i) => zctx.fillText(z, s.x, s.y + i * s.gr * 1.2)); zctx.textBaseline = 'alphabetic'; return; }
    if (s.art === 'linie' || s.form) { zctx.strokeStyle = s.f; zctx.fillStyle = s.f; zctx.globalAlpha = s.marker ? 0.38 : 1; zctx.lineWidth = s.b; zctx.beginPath(); s.p.forEach((q, i) => i ? zctx.lineTo(q[0], q[1]) : zctx.moveTo(q[0], q[1])); if (s.closed) zctx.closePath(); zctx.stroke();
      if (s.pfeil && s.p.length > 1 && Math.hypot(s.p[1][0] - s.p[0][0], s.p[1][1] - s.p[0][1]) > 12) pfeilSpitze(s.p[0], s.p.at(-1), s.b); zctx.globalAlpha = 1; return; }
    zctx.strokeStyle = s.f; zctx.globalAlpha = s.marker ? 0.38 : 1; const p = s.p;
    if (p.length < 3) { zctx.lineWidth = s.b * (p[0][2] || 1); zctx.beginPath(); zctx.moveTo(p[0][0], p[0][1]); zctx.lineTo((p[1] || p[0])[0] + .1, (p[1] || p[0])[1]); zctx.stroke(); zctx.globalAlpha = 1; return; }
    if (s.marker) { zctx.lineWidth = s.b; zctx.beginPath(); zctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) zctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); zctx.lineTo(p.at(-1)[0], p.at(-1)[1]); zctx.stroke(); }
    else for (let i = 1; i < p.length - 1; i++) { const a = i === 1 ? p[0] : [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2], b = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
      zctx.lineWidth = s.b * p[i][2]; zctx.beginPath(); zctx.moveTo(a[0], a[1]); zctx.quadraticCurveTo(p[i][0], p[i][1], b[0], b[1]); zctx.stroke(); }
    zctx.globalAlpha = 1; };
  const zMalen = () => { zctx.clearRect(0, 0, zcv.width, zcv.height); zctx.lineCap = zctx.lineJoin = 'round';
    if (!blatt) striche.forEach(strich); else { if (blatt.modus !== 'ganz') { zctx.save(); zctx.beginPath(); zctx.rect(0, 0, blattX(), bh()); zctx.clip(); striche.forEach(strich); zctx.restore(); } blattStriche.forEach(strich); }
    // Laserpointer: leuchtende Spur, verblasst 1,5 s nach dem Absetzen
    const jetzt = performance.now(); laser = laser.filter(s => !s.ende || jetzt - s.ende < 2200);
    for (const s of laser) { if (s.p.length < 2) continue; const a = s.ende ? 1 - L.clamp((jetzt - s.ende - 1500) / 700, 0, 1) : 1; zctx.save(); zctx.globalAlpha = a; zctx.shadowColor = '#ff1744'; zctx.shadowBlur = 16; zctx.strokeStyle = '#ff1744'; zctx.lineWidth = 8; zctx.beginPath(); s.p.forEach((q, i) => i ? zctx.lineTo(q[0], q[1]) : zctx.moveTo(q[0], q[1])); zctx.stroke(); zctx.shadowBlur = 0; zctx.strokeStyle = 'rgba(255,255,255,.85)'; zctx.lineWidth = 2.6; zctx.stroke(); zctx.restore(); }
    if (laser.length) requestAnimationFrame(zMalen); };
  const zro = new ResizeObserver(zGroesse); zro.observe(zcv); v.ende.push(() => zro.disconnect());
  const merken = () => { verlauf.push([striche.slice(), blattStriche.slice()]); if (verlauf.length > 60) verlauf.shift(); };
  let akt = null;
  const druck = e => e.pointerType === 'pen' && e.pressure > 0 && e.pressure !== 0.5 ? 0.45 + e.pressure * 1.1 : 1;
  // Formerkennung wie an der Tafel: Stift am Ende kurz still halten → saubere Linie, Kreis/Ellipse, Dreieck oder Rechteck
  const distSeg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? L.clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  const rdp = (pts, eps) => { if (pts.length < 3) return pts.slice(); let dm = 0, ix = 0; const a = pts[0], b = pts.at(-1); for (let i = 1; i < pts.length - 1; i++) { const d = distSeg(pts[i][0], pts[i][1], a[0], a[1], b[0], b[1]); if (d > dm) { dm = d; ix = i; } } return dm <= eps ? [a, b] : rdp(pts.slice(0, ix + 1), eps).slice(0, -1).concat(rdp(pts.slice(ix), eps)); };
  const knick = (a, b, c) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), w = Math.atan2(c[1] - b[1], c[0] - b[0]); let d = Math.abs(w - u); if (d > Math.PI) d = 2 * Math.PI - d; return d; };
  const formErkennen = pts => { if (pts.length < 6) return null; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, lg = 0;
    pts.forEach((q, i) => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); if (i) lg += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); });
    const diag = Math.hypot(x1 - x0, y1 - y0); if (diag < 50) return null; const A = pts[0], E = pts.at(-1), ab = Math.hypot(E[0] - A[0], E[1] - A[1]);
    if (ab >= 50 && lg < ab * 1.15) { let abw = 0; for (const q of pts) abw = Math.max(abw, distSeg(q[0], q[1], A[0], A[1], E[0], E[1])); if (abw > Math.max(ab * .06, 3)) return null;
      let w = Math.atan2(E[1] - A[1], E[0] - A[0]); const r = Math.round(w / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(w - r) < 5 * Math.PI / 180) w = r; return { p: [[A[0], A[1]], [A[0] + ab * Math.cos(w), A[1] + ab * Math.sin(w)]], closed: false }; }
    if (ab > diag * .3 || lg < diag * 1.8) return null;
    let V = rdp(pts.concat([A]), diag * .07).slice(0, -1);
    for (let wieder = true; wieder && V.length > 2;) { wieder = false; for (let i = 0; i < V.length; i++) { const a = V[(i + V.length - 1) % V.length], b = V[i], c = V[(i + 1) % V.length]; if (knick(a, b, c) < 28 * Math.PI / 180 || Math.hypot(b[0] - a[0], b[1] - a[1]) < diag * .1) { V.splice(i, 1); wieder = true; break; } } }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1, rr = pts.map(q => Math.hypot((q[0] - cx) / rx, (q[1] - cy) / ry)), mw = rr.reduce((s, x) => s + x, 0) / rr.length, streu = Math.sqrt(rr.reduce((s, x) => s + (x - mw) ** 2, 0) / rr.length) / mw;
    if ((V.length >= 5 && streu < .16) || streu < .07) { let a = rx, b = ry; if (Math.abs(a - b) / Math.max(a, b) < .18) a = b = (a + b) / 2; const p = []; for (let k = 0; k < 96; k++) { const t = k / 96 * 2 * Math.PI; p.push([cx + a * Math.cos(t), cy + b * Math.sin(t)]); } return { p, closed: true }; }
    if (V.length === 3) return { p: V.map(q => [q[0], q[1]]), closed: true };
    if (V.length === 4) { let best = 0, w = 0; for (let i = 0; i < 4; i++) { const a = V[i], b = V[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; w = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
      const r = Math.round(w / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(w - r) < 10 * Math.PI / 180) w = r; const c = Math.cos(w), s = Math.sin(w), lok = pts.map(q => [q[0] * c + q[1] * s, -q[0] * s + q[1] * c]);
      const u0 = Math.min(...lok.map(q => q[0])), u1 = Math.max(...lok.map(q => q[0])), v0 = Math.min(...lok.map(q => q[1])), v1 = Math.max(...lok.map(q => q[1])); return { p: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, w2]) => [u * c - w2 * s, u * s + w2 * c]), closed: true }; }
    return null; };
  const formTimer = s => { clearTimeout(s.tm); if (s.marker === undefined || s.geformt) return; s.tm = setTimeout(() => { if (akt !== s) return; const f = formErkennen(s.p); if (f) { s.p = f.p; s.closed = f.closed; s.form = true; s.geformt = true; zMalen(); } }, 550); };
  // Textfeld direkt auf der Tafel: tippen, Enter = fertig (Umschalt+Enter = neue Zeile)
  const textSetzen = (x, y) => { if (textFeld) textFeld.blur(); const gr = STAERKE.text[Z.gr.text], ta = h('textarea', { class: 'tafeltext', rows: 1, style: { left: x + 'px', top: y + 'px', fontSize: gr + 'px', color: Z.farbe.text } });
    const fertig = () => { if (textFeld !== ta) return; textFeld = null; const t = ta.value.replace(/\s+$/, ''); ta.remove(); if (!t) return; merken(); zctx.font = `600 ${gr}px "Segoe UI", system-ui, sans-serif`; const w = Math.max(...t.split('\n').map(z => zctx.measureText(z).width));
      ebene(x).push({ art: 'text', text: t, x: x + 2, y: y + 3, gr, f: Z.farbe.text, w, hh: t.split('\n').length * gr * 1.2 }); zMalen(); leisteZeichnen(); };
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fertig(); } if (e.key === 'Escape') { ta.value = ''; fertig(); } });
    ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }); ta.addEventListener('blur', fertig); ta.addEventListener('pointerdown', e => e.stopPropagation());
    buehne.append(ta); textFeld = ta; setTimeout(() => ta.focus(), 0); };
  const zStart = (e, wz) => { const r = zcv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (wz === 'radierer') { merken(); akt = { radier: true, pid: e.pointerId }; radiere(x, y); return; }
    if (wz === 'text') { akt = null; textSetzen(x, y); return; }
    if (wz === 'laser') { akt = { laser: true, p: [[x, y]], pid: e.pointerId, ende: null }; laser.push(akt); zMalen(); return; }
    merken(); const liste = ebene(x);
    if (wz === 'linie') { akt = { art: 'linie', f: Z.farbe.linie, b: STAERKE.linie[Z.gr.linie], pfeil: Z.pfeil, p: [[x, y], [x, y]], pid: e.pointerId }; liste.push(akt); zMalen(); return; }
    const mk = wz === 'marker'; akt = { f: Z.farbe[wz], b: STAERKE[wz][Z.gr[wz]], marker: mk, p: [[x, y, druck(e)]], pid: e.pointerId }; liste.push(akt); formTimer(akt); zMalen(); };
  const zZug = e => { if (!akt) return; const r = zcv.getBoundingClientRect();
    if (akt.art === 'linie') { let x = e.clientX - r.left, y = e.clientY - r.top; const [ax, ay] = akt.p[0], l = Math.hypot(x - ax, y - ay); let w = Math.atan2(y - ay, x - ax); const rw = Math.round(w / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(w - rw) < 4 * Math.PI / 180) w = rw; /* waagerecht, senkrecht, 45° rasten ein */ akt.p[1] = [ax + l * Math.cos(w), ay + l * Math.sin(w)]; zMalen(); return; }
    if (akt.geformt) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const q of (evs.length ? evs : [e])) { const x = q.clientX - r.left, y = q.clientY - r.top; if (akt.radier) radiere(x, y); else if (akt.laser) akt.p.push([x, y]); else { const l = akt.p.at(-1); if (Math.hypot(x - l[0], y - l[1]) > 1.5) { akt.p.push([x, y, druck(q)]); formTimer(akt); } } } if (!akt.radier) zMalen(); };
  const zAuf = () => { if (!akt) return; clearTimeout(akt.tm);
    if (akt.radier && verlauf.length && verlauf.at(-1)[0].length === striche.length && verlauf.at(-1)[1].length === blattStriche.length) verlauf.pop();
    if (akt.laser) { akt.ende = performance.now(); zMalen(); }
    if (akt.art === 'linie' && Math.hypot(akt.p[1][0] - akt.p[0][0], akt.p[1][1] - akt.p[0][1]) < 5) { striche = striche.filter(s => s !== akt); blattStriche = blattStriche.filter(s => s !== akt); verlauf.pop(); zMalen(); }
    akt = null; };
  zcv.addEventListener('pointerdown', e => { if (!STAERKE[Z.werkzeug]) return; if (Z.werkzeug !== 'text') try { zcv.setPointerCapture(e.pointerId); } catch (x) {} zStart(e, Z.werkzeug); if (Z.werkzeug === 'text') e.preventDefault(); });
  zcv.addEventListener('pointermove', zZug);
  zcv.addEventListener('pointerup', zAuf); zcv.addEventListener('pointercancel', zAuf);
  // Auf dem Tafelblatt schreibt auch der Finger (dort gibt es nichts zu bedienen)
  blattEl.addEventListener('pointerdown', e => { if (Z.werkzeug !== 'bedienen') return; e.stopPropagation(); try { blattEl.setPointerCapture(e.pointerId); } catch (x) {} zStart(e, e.pointerType === 'pen' && ((e.buttons & 32) || e.button === 5) ? 'radierer' : 'stift'); });
  blattEl.addEventListener('pointermove', e => { if (akt && akt.pid === e.pointerId) zZug(e); });
  const blAuf = () => { zAuf(); setTimeout(leisteZeichnen, 0); }; blattEl.addEventListener('pointerup', blAuf); blattEl.addEventListener('pointercancel', blAuf);
  const blattSetzen = b => { blatt = b; blattEl.className = 'tafelblatt' + (b ? ' an ' + b.modus + ' ' + b.papier : ''); zMalen(); leisteZeichnen(); };
  // Wie an der Tafel: Der Stift schreibt immer, der Finger bedient den Versuch (abschaltbar). Stift-Rückseite/Taste radiert.
  if (Z.stiftSchreibt == null) { try { Z.stiftSchreibt = localStorage.getItem('labor.stiftSchreibt') !== '0'; } catch (x) { Z.stiftSchreibt = true; } }
  const stiftHier = e => e.pointerType === 'pen' && Z.werkzeug === 'bedienen' && Z.stiftSchreibt && !v.stiftBedient && !e.target.closest('.fenster, button, input, select, textarea');
  buehne.addEventListener('pointerdown', e => { if (!stiftHier(e)) return; e.stopPropagation(); e.preventDefault(); try { buehne.setPointerCapture(e.pointerId); } catch (x) {}
    zStart(e, (e.buttons & 32) || e.button === 5 ? 'radierer' : 'stift'); }, true);
  buehne.addEventListener('pointermove', e => { if (akt && akt.pid === e.pointerId && Z.werkzeug === 'bedienen') { e.stopPropagation(); zZug(e); } }, true);
  const bAuf = e => { if (akt && akt.pid === e.pointerId && Z.werkzeug === 'bedienen') { e.stopPropagation(); zAuf(); setTimeout(leisteZeichnen, 0); } };
  buehne.addEventListener('pointerup', bAuf, true); buehne.addEventListener('pointercancel', bAuf, true);
  const radiere = (x, y) => { const r = STAERKE.radierer[Z.gr.radierer] / 2, alt = striche.length + blattStriche.length; if (!aufBlatt(x)) v.radiereAuch && v.radiereAuch(x, y, r); /* Versuche können eigene Linien mitradieren lassen */
    const weg = s => s.art === 'text' ? x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.hh + r : s.p.some(([a, b], i) => Math.hypot(a - x, b - y) < r + s.b / 2 || ((s.art === 'linie' || s.form) && i && distSeg(x, y, s.p[i - 1][0], s.p[i - 1][1], a, b) < r + s.b / 2));
    if (aufBlatt(x)) blattStriche = blattStriche.filter(s => !weg(s)); else striche = striche.filter(s => !weg(s)); if (striche.length + blattStriche.length !== alt) zMalen(); };
  const WZ = [['bedienen', '👆', 'Bedienen', 'Den Versuch bedienen (Regler, Bauteile, Ziehen)'], ['stift', '✏️', 'Stift', 'Schreiben – am Ende kurz still halten = saubere Form (Linie, Kreis, Dreieck, Rechteck)'], ['marker', '🖍️', 'Marker', 'Hervorheben (durchscheinend)'],
    ['linie', '📏', 'Linie', 'Gerade Linie oder Pfeil ziehen (waagerecht, senkrecht und 45° rasten ein)'], ['text', '🔤', 'Text', 'Antippen und tippen – Enter = fertig'], ['laser', '🔴', 'Laser', 'Zeigen: Die Spur verblasst von selbst'], ['radierer', '🧽', 'Radierer', 'Geschriebenes wegwischen']];
  const leisteZeichnen = () => { leiste.innerHTML = ''; const w = Z.werkzeug;
    for (const [id, em, name, title] of WZ) leiste.append(h('button', { class: 'tl' + (w === id ? ' on' : ''), title, onclick: () => { Z.werkzeug = id; zcv.classList.toggle('aktiv', id !== 'bedienen'); zcv.classList.toggle('text', id === 'text'); leisteZeichnen(); } }, h('span', { class: 'em' }, em), name));
    if (w !== 'bedienen' && w !== 'laser') {
      leiste.append(h('span', { class: 'trenner' }));
      if (FARBEN[w]) for (const f of FARBEN[w]) leiste.append(h('button', { class: 'fb' + (Z.farbe[w] === f ? ' on' : ''), style: { background: f }, title: 'Farbe', onclick: () => { Z.farbe[w] = f; leisteZeichnen(); } }));
      leiste.append(h('span', { class: 'trenner' }));
      ['S', 'M', 'L'].forEach((n, i) => { const d = Math.max(6, Math.min(28, STAERKE[w][i] * (w === 'stift' || w === 'linie' ? 2.2 : w === 'text' ? .6 : .55)));
        leiste.append(h('button', { class: 'gr' + (Z.gr[w] === i ? ' on' : ''), title: (w === 'text' ? 'Schriftgröße ' : 'Stärke ') + n, onclick: () => { Z.gr[w] = i; leisteZeichnen(); } }, w === 'text' ? h('b', { style: { fontSize: d + 'px', lineHeight: 1, color: Z.farbe.text } }, 'A') : h('i', { style: { width: d + 'px', height: d + 'px', background: w === 'radierer' ? 'transparent' : Z.farbe[w], border: w === 'radierer' ? '2px solid currentColor' : '', opacity: w === 'marker' ? .6 : 1 } }), h('span', {}, n))); });
      if (w === 'linie') leiste.append(h('button', { class: 'tl' + (Z.pfeil ? ' on' : ''), title: 'Mit Pfeilspitze zeichnen', onclick: () => { Z.pfeil = !Z.pfeil; leisteZeichnen(); } }, h('span', { class: 'em' }, '➝'), 'Pfeil'));
    }
    const papier = (p, em, t) => h('button', { class: 'gr' + (blatt && blatt.papier === p ? ' on' : ''), title: t, onclick: () => blattSetzen({ modus: blatt ? blatt.modus : 'halb', papier: p }) }, h('b', { style: { fontSize: '20px' } }, em), h('span', {}, t));
    leiste.append(h('span', { class: 'spacer' }), h('button', { class: 'tl' + (blatt ? ' on' : ''), title: 'Leeres Tafelblatt neben (oder über) dem Versuch – zum Rechnen und Notieren. Darauf schreibt auch der Finger.', onclick: () => blattSetzen(blatt ? null : { modus: 'halb', papier: 'kariert' }) }, h('span', { class: 'em' }, '📝'), 'Tafelblatt'));
    if (blatt) leiste.append(h('button', { class: 'gr', title: blatt.modus === 'ganz' ? 'Blatt nur rechts (Versuch bleibt sichtbar)' : 'Blatt über die ganze Fläche', onclick: () => blattSetzen({ ...blatt, modus: blatt.modus === 'ganz' ? 'halb' : 'ganz' }) }, h('b', { style: { fontSize: '20px' } }, blatt.modus === 'ganz' ? '◧' : '⬛'), h('span', {}, blatt.modus === 'ganz' ? 'halb' : 'ganz')),
      papier('weiss', '⬜', 'weiß'), papier('kariert', '▦', 'kariert'), papier('liniert', '☰', 'liniert'), h('span', { class: 'trenner' }));
    leiste.append(h('button', { class: 'tl' + (Z.stiftSchreibt ? ' on' : ''), title: 'An: Der Stift schreibt immer, der Finger bedient den Versuch. Aus: Auch der Stift bedient.', onclick: () => { Z.stiftSchreibt = !Z.stiftSchreibt; try { localStorage.setItem('labor.stiftSchreibt', Z.stiftSchreibt ? '1' : '0'); } catch (x) {} leisteZeichnen(); L.toast(Z.stiftSchreibt ? 'Stift schreibt – Finger bedient' : 'Stift bedient den Versuch'); } }, h('span', { class: 'em' }, '🖊'), Z.stiftSchreibt ? 'Stift schreibt' : 'Stift bedient'),
      h('button', { class: 'tl', title: 'Letzten Schritt beim Zeichnen zurücknehmen', disabled: !verlauf.length, onclick: () => { if (verlauf.length) { [striche, blattStriche] = verlauf.pop(); zMalen(); leisteZeichnen(); } } }, h('span', { class: 'em' }, '↶'), 'Zurück'),
      h('button', { class: 'tl', title: blatt ? 'Alles auf dem Tafelblatt löschen' : 'Alles Geschriebene löschen (der Versuch bleibt)', disabled: !(blatt ? blattStriche.length : striche.length), onclick: () => { merken(); if (blatt) blattStriche = []; else striche = []; zMalen(); leisteZeichnen(); } }, h('span', { class: 'em' }, '🗑'), blatt ? 'Blatt leeren' : 'Schrift weg'));
    // Die große Tafel-App liegt im Nachbarordner: mit einem Klick als eigenes Fenster öffnen (nur auf dem PC, nicht online)
    if (location.protocol === 'file:') leiste.append(h('button', { class: 'tl', title: 'Die Tafel-App (Ordner „Tafel-App“ neben dem Labor) in einem eigenen Fenster öffnen', onclick: () => { const w2 = window.open(new URL('../Tafel-App/Tafel.html', location.href).href, 'tafelapp'); if (!w2) L.toast('Das Fenster wurde blockiert.'); } }, h('span', { class: 'em' }, '🖥'), 'Tafel-App'));
  };
  zcv.addEventListener('pointerup', () => setTimeout(leisteZeichnen, 0));
  leisteZeichnen();

  const neustart = () => { const anl = !!v.anlEl, ausw = !!v.auswEl; beenden(); oeffne(def); if (anl) aktiv && aktiv.anleitungAuf(); if (ausw) aktiv && aktiv.auswertungAuf(); };
  v.anleitungAuf = () => anleitungUmschalten(true); v.auswertungAuf = () => auswertungUmschalten(true);
  L.aktivFach = def.fach; def.start(v); L.aktiv = v;
  L.neuZeichnen = () => v.neuZeichnen && v.neuZeichnen();
}

// ---------- Diagramm (Canvas), mehrere Reihen, Punkte und/oder Linien ----------
L.diagramm = ({ breite = 520, hoehe = 300, xLabel = '', yLabel = '', reihen = [], xmin, xmax, ymin, ymax, linien = [] }) => {
  const d = devicePixelRatio || 1, cv = h('canvas', { class: 'diagramm', width: breite * d, height: hoehe * d }), c = cv.getContext('2d'); c.scale(d, d);
  const alle = reihen.flatMap(r => r.punkte);
  const xs = alle.map(p => p[0]).concat(linien.flatMap(l => [l.x1, l.x2]).filter(v => v != null)), ys = alle.map(p => p[1]);
  const nice = (a, b) => { if (a === b) { a -= 1; b += 1; } const r = b - a, s = 10 ** Math.floor(Math.log10(r / 5)), st = [1, 2, 2.5, 5, 10].map(k => k * s).find(k => r / k <= 6); return { a: Math.floor(a / st) * st, b: Math.ceil(b / st) * st, st }; };
  const X = nice(xmin ?? Math.min(0, ...xs, 0), xmax ?? Math.max(...xs, 1)), Y = nice(ymin ?? Math.min(0, ...ys), ymax ?? Math.max(...ys, 1));
  const ml = 58, mr = 14, mt = 14, mb = 44, pw = breite - ml - mr, ph = hoehe - mt - mb;
  const px = x => ml + (x - X.a) / (X.b - X.a) * pw, py = y => mt + ph - (y - Y.a) / (Y.b - Y.a) * ph;
  const tx = L.farbe('text'), gr = L.farbe('line');
  c.font = '13px Segoe UI, sans-serif'; c.fillStyle = tx; c.strokeStyle = gr; c.lineWidth = 1;
  for (let x = X.a; x <= X.b + 1e-9; x += X.st) { c.beginPath(); c.moveTo(px(x), mt); c.lineTo(px(x), mt + ph); c.stroke(); c.textAlign = 'center'; c.fillText(L.zk(x, 3), px(x), mt + ph + 17); }
  for (let y = Y.a; y <= Y.b + 1e-9; y += Y.st) { c.beginPath(); c.moveTo(ml, py(y)); c.lineTo(ml + pw, py(y)); c.stroke(); c.textAlign = 'right'; c.fillText(L.zk(y, 3), ml - 6, py(y) + 4); }
  c.strokeStyle = tx; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ml, mt); c.lineTo(ml, mt + ph); c.lineTo(ml + pw, mt + ph); c.stroke();
  c.textAlign = 'center'; c.fillText(xLabel, ml + pw / 2, hoehe - 6); c.save(); c.translate(13, mt + ph / 2); c.rotate(-Math.PI / 2); c.fillText(yLabel, 0, 0); c.restore();
  c.save(); c.beginPath(); c.rect(ml, mt, pw, ph); c.clip();
  for (const l of linien) { c.strokeStyle = l.farbe || tx; c.setLineDash(l.strich ? [6, 5] : []); c.lineWidth = 1.5; c.beginPath();
    if (l.x != null) { c.moveTo(px(l.x), mt); c.lineTo(px(l.x), mt + ph); } else if (l.y != null) { c.moveTo(ml, py(l.y)); c.lineTo(ml + pw, py(l.y)); } else { c.moveTo(px(l.x1), py(l.y1)); c.lineTo(px(l.x2), py(l.y2)); }
    c.stroke(); if (l.text) { c.fillStyle = l.farbe || tx; c.textAlign = 'left'; c.fillText(l.text, (l.x != null ? px(l.x) : ml) + 5, l.y != null ? py(l.y) - 5 : mt + 14); } }
  c.setLineDash([]);
  for (const r of reihen) { c.strokeStyle = c.fillStyle = r.farbe; c.lineWidth = 2.5;
    if (r.linie !== false && r.punkte.length > 1) { c.beginPath(); r.punkte.forEach(([x, y], i) => i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))); c.stroke(); }
    if (r.punkte.length < 60 || r.linie === false) for (const [x, y] of r.punkte) { c.beginPath(); c.arc(px(x), py(y), 4, 0, 7); c.fill(); } }
  c.restore();
  const box = h('div', {}, cv);
  if (reihen.length > 1 || reihen.some(r => r.name)) box.append(h('div', { class: 'legende' }, ...reihen.filter(r => r.name).map(r => h('span', { style: { '--f': r.farbe } }, r.name))));
  return box;
};

// Kleine Zeichenhilfen für Canvas
L.pfeil = (c, x1, y1, x2, y2, farbe, breite = 3, spitze = 12) => {
  const w = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = farbe; c.lineWidth = breite; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(w) * spitze * .8, y2 - Math.sin(w) * spitze * .8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - spitze * Math.cos(w - .4), y2 - spitze * Math.sin(w - .4)); c.lineTo(x2 - spitze * Math.cos(w + .4), y2 - spitze * Math.sin(w + .4)); c.closePath(); c.fill();
};
L.rr = (c, x, y, w, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
// reproduzierbarer Zufall (für Präparate usw.)
L.zufall = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
})();
