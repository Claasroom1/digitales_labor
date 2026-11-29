// Digitales Labor – Physik 5: Kräfte darstellen und zusammensetzen, Arbeit/Energie/Leistung, U = R·I mit Messgeräten, Messverfahren und Messfehler
(function () {
'use strict';
const h = L.h, z = L.z, zk = L.zk, M = L.mal, RAD = Math.PI / 180, g = 9.81;
const skal = C => L.clamp(Math.min(C.w / 1050, C.h / 640), .62, 1.7);
const schrift = (c, px, gew) => { c.font = M.font(Math.max(12, Math.round(px)), gew || 600); }; /* Labor-Look: eine Schriftfamilie, nichts unter 12 px */
// eigener Zeilenumbruch für Canvas-Text; liefert die y-Position nach der letzten Zeile
const umbruch = (c, text, x, y, maxB, zh) => { let zeile = '';
  for (const wort of String(text).split(' ')) { const t = zeile ? zeile + ' ' + wort : wort; if (zeile && c.measureText(t).width > maxB) { c.fillText(zeile, x, y); y += zh; zeile = wort; } else zeile = t; }
  if (zeile) { c.fillText(zeile, x, y); y += zh; } return y; };
const mitte = (c, t, x, y) => { c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
const kugel = (c, x, y, r, hell, dunkel) => { const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); gr.addColorStop(0, hell); gr.addColorStop(1, dunkel); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const karte = (c, x, y, w, hh, r) => { M.karte(c, x, y, w, hh, { streifen: false, r: r || undefined }); }; /* Labor-Look: gemeinsame Karte (surface, Rand, Schatten) */
const etikett = (c, t, x, y, farbe, k, ausr) => { M.schild(c, t, x, y, { farbe, al: ausr === 'left' ? 'left' : ausr === 'right' ? 'right' : 'center', px: Math.max(13, 14 * k) }); }; /* Labor-Look: Schild mit Rand in Kraftfarbe */
const metall = (c, x0, y0, w, hh, senkrecht) => { const gr = senkrecht ? c.createLinearGradient(x0, 0, x0 + w, 0) : c.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, '#6b7685'); gr.addColorStop(.45, '#e2e8f0'); gr.addColorStop(1, '#4b5563'); c.fillStyle = gr; c.fillRect(x0, y0, w, hh); };
const N = (v, d) => zk(v, d == null ? 1 : d);
// Federkraftmesser entlang einer Strecke (Gehäuse am Anfang, Haken am Ende), Anzeige 0 … max
const kraftmesser = (c, x1, y1, x2, y2, wert, max, einheit, k) => {
  const L0 = Math.hypot(x2 - x1, y2 - y1), w = Math.atan2(y2 - y1, x2 - x1), f = L.clamp(wert / max, 0, 1.05), lb = L0 * .7, br = 8 * k;
  c.save(); c.translate(x1, y1); c.rotate(w);
  /* Klarsichthülse mit roten Kappen, Feder und Zeigerscheibe innen, Skala auf der Hülse, Zugstange mit Haken */
  const PG = L.pg, xm = lb * .12 + lb * .8 * f; PG.stab(c, xm, -1.4 * k, L0 - xm - 5 * k, 2.8 * k, PG.STAHL, true);
  c.fillStyle = 'rgba(236,244,250,.9)'; c.fillRect(0, -br, lb, 2 * br); PG.feder(c, lb * .03, 0, xm, 0, 10, br * .56, { dick: 1.3 * k });
  c.fillStyle = PG.verlauf(c, 0, -br, 0, br, ['#f87171', '#dc2626', '#7f1d1d']); c.fillRect(xm - 1.8 * k, -br + 1, 3.6 * k, 2 * br - 2);
  c.fillStyle = PG.verlauf(c, 0, -br, 0, br, ['rgba(255,255,255,.1)', 'rgba(255,255,255,.65)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.05)', 'rgba(110,130,150,.3)']); c.fillRect(0, -br, lb, 2 * br); c.strokeStyle = 'rgba(70,90,112,.85)'; c.lineWidth = 1; c.strokeRect(0, -br, lb, 2 * br);
  c.strokeStyle = '#16202b'; c.lineWidth = 1; for (let i = 0; i <= 10; i++) { const x = lb * .12 + lb * .8 * i / 10; c.beginPath(); c.moveTo(x, -br); c.lineTo(x, -br + (i % 5 ? 4 : 7) * k); c.stroke(); }
  [-4.5 * k, lb - 1.5 * k].forEach(x0 => { c.fillStyle = PG.verlauf(c, 0, -br - 1.5 * k, 0, br + 1.5 * k, ['#fca5a5', '#dc2626', '#7f1d1d']); L.rr(c, x0, -br - 1.5 * k, 6 * k, 2 * br + 3 * k, 1.5 * k); c.fill(); });
  c.lineCap = 'round'; c.strokeStyle = '#7d8894'; c.lineWidth = 2.2 * k; c.beginPath(); c.arc(L0 - 4 * k, 0, 4 * k, Math.PI, Math.PI * 2.6); c.stroke(); c.beginPath(); c.arc(-8.5 * k, 0, 4 * k, 0, 7); c.stroke(); c.lineCap = 'butt'; c.restore();
  const mx = x1 + Math.cos(w) * lb * .5, my = y1 + Math.sin(w) * lb * .5, nx = -Math.sin(w), ny = Math.cos(w), s = ny < 0 ? -1 : 1;
  etikett(c, '⚖ ' + N(wert) + ' ' + einheit, mx + nx * 22 * k * s, my + ny * 22 * k * s, null, k * .85);
};
// ---------- Hände mit Unterarm und Ärmel (Maße in cm einer echten Hand; der Aufrufer skaliert) ----------
// Haut mit Licht von oben links: Verlauf quer zur Form (t = 1: etwas dunkler, z. B. weiter hinten liegende Finger)
const hautVl = (c, x0, y0, x1, y1, t) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, t ? '#e4b28d' : '#f5d2b4'); g.addColorStop(.42, t ? '#d29a72' : '#e7b48d'); g.addColorStop(1, t ? '#9f6743' : '#ba805a'); return g; };
const HRAND = 'rgba(106,58,34,.6)';
// Röhre (Fingerglied, Unterarm): Mittellinie pts mit Breiten ws, glatter Umriss, runde Kuppe am Ende
const roehre = (c, pts, ws, fill, rand = HRAND) => { const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2; Lp.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); Rp.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); }
  const glatt = P => { for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); c.lineTo(P[P.length - 1][0], P[P.length - 1][1]); };
  const e = pts[n - 1], d = pts[n - 2], an = Math.atan2(e[1] - d[1], e[0] - d[0]), R = Rp.slice().reverse();
  c.beginPath(); c.moveTo(Lp[0][0], Lp[0][1]); glatt(Lp); c.arc(e[0], e[1], ws[n - 1] / 2, an - Math.PI / 2, an + Math.PI / 2); glatt(R); c.closePath();
  c.fillStyle = fill; c.fill(); if (rand) { c.strokeStyle = rand; c.lineWidth = .08; const m = (P, i) => [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; c.beginPath(); c.moveTo(...m(Lp, 1)); for (let i = 2; i < n - 1; i++) c.quadraticCurveTo(Lp[i][0], Lp[i][1], ...m(Lp, i)); c.lineTo(Lp[n - 1][0], Lp[n - 1][1]); c.arc(e[0], e[1], ws[n - 1] / 2, an - Math.PI / 2, an + Math.PI / 2); for (let i = 1; i < n - 2; i++) c.quadraticCurveTo(R[i][0], R[i][1], ...m(R, i)); c.stroke(); } }; /* Umriss ohne die Anfangskante: dort wächst das Glied aus der Hand */
// Hautfalte über einem Fingergelenk (kurze gebogene Linien quer zum Glied)
const falte = (c, x, y, h, w = 0, n = 2) => { c.save(); c.translate(x, y); c.rotate(w); c.strokeStyle = 'rgba(112,62,38,.42)'; c.lineWidth = .07; c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(i * .22, -h / 2); c.quadraticCurveTo(i * .22 - .22, 0, i * .22, h / 2); c.stroke(); } c.restore(); };
// Fingernagel: flache, leicht glänzende Platte mit hellem Nagelrand
const nagel = (c, x, y, l, b, w) => { c.save(); c.translate(x, y); c.rotate(w); c.fillStyle = 'rgba(244,206,196,.95)'; c.beginPath(); c.ellipse(0, 0, l / 2, b / 2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,92,74,.55)'; c.lineWidth = .06; c.stroke();
  c.fillStyle = 'rgba(255,248,242,.9)'; c.beginPath(); c.ellipse(-l * .36, 0, l * .12, b * .4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(l * .05, -b * .18, l * .22, b * .1, 0, 0, 7); c.fill(); c.restore(); };
// Pullover-Ärmel als Stoffröhre im Armsystem (x längs, y quer) von x0 bis x1, Radius r0 → r1; Licht von oben, weiche Stauchfalten
const STOFF = ['#8ea3bd', '#667f9c', '#4a6280', '#2f4157'];
const stoffRohr = (c, x0, x1, r0, r1, falten = 3, rund = false) => { const g = c.createLinearGradient(0, -Math.max(r0, r1), 0, Math.max(r0, r1)); STOFF.forEach((f, i) => g.addColorStop(i / 3, f));
  c.beginPath(); c.moveTo(x0, -r0); c.quadraticCurveTo((x0 + x1) / 2, -(r0 + r1) / 2 * 1.06, x1, -r1); if (rund) c.arc(x1, 0, r1, -Math.PI / 2, Math.PI / 2); else c.lineTo(x1, r1); c.quadraticCurveTo((x0 + x1) / 2, (r0 + r1) / 2 * 1.04, x0, r0); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(18,26,38,.5)'; c.lineWidth = .1; c.stroke();
  c.lineCap = 'round'; for (let i = 0; i < falten; i++) { const fx = x0 + (x1 - x0) * (i + .6) / (falten + .4), r = r0 + (r1 - r0) * (fx - x0) / (x1 - x0), s = i % 2 ? 1 : -1;
    c.strokeStyle = 'rgba(14,22,34,.24)'; c.lineWidth = .32; c.beginPath(); c.moveTo(fx - .6, s * r * .92); c.quadraticCurveTo(fx, s * r * .5, fx + 1.8, s * r * .3); c.stroke();
    c.strokeStyle = 'rgba(225,236,248,.13)'; c.lineWidth = .22; c.beginPath(); c.moveTo(fx - 1.0, s * r * .86); c.quadraticCurveTo(fx - .4, s * r * .46, fx + 1.3, s * r * .24); c.stroke(); } };
// Bündchen aus Rippenstrick (Rippen laufen längs zum Arm) von xa bis xb, Radius ra
const buendchen = (c, xa, xb, ra) => { const bg = c.createLinearGradient(0, -ra, 0, ra); STOFF.forEach((f, i) => bg.addColorStop(i / 3, L.pg.ton(f, -.14))); c.fillStyle = bg; L.rr(c, xa, -ra, xb - xa, 2 * ra, .45); c.fill();
  c.lineWidth = .07; for (let j = 1; j < 12; j++) { const yy = -ra + j * 2 * ra / 12; c.strokeStyle = j % 2 ? 'rgba(10,16,26,.4)' : 'rgba(210,224,240,.16)'; c.beginPath(); c.moveTo(xa + .15, yy); c.lineTo(xb - .1, yy); c.stroke(); }
  c.strokeStyle = 'rgba(18,26,38,.55)'; c.lineWidth = .09; L.rr(c, xa, -ra, xb - xa, 2 * ra, .45); c.stroke(); };
// Unterarm (Haut) vom Handgelenk (x = 0) bis unter das Bündchen
const unterarm = (c, x1, r0, r1) => { c.beginPath(); c.moveTo(-.8, -r0); c.quadraticCurveTo(x1 * .5, -r1 * 1.04, x1, -r1); c.lineTo(x1, r1); c.quadraticCurveTo(x1 * .5, r1 * 1.02, -.8, r0); c.closePath(); c.fillStyle = hautVl(c, 0, -r1, 0, r1); c.fill(); c.strokeStyle = HRAND; c.lineWidth = .08; c.stroke();
  c.strokeStyle = 'rgba(255,236,220,.3)'; c.lineWidth = .3; c.beginPath(); c.moveTo(.6, -r0 * .7); c.quadraticCurveTo(x1 * .5, -r1 * .82, x1, -r1 * .8); c.stroke(); };
// Hand am Fall-Lineal (Reaktionstest), von der Daumenseite und leicht von oben gesehen. Maße einer Erwachsenenhand in cm:
// Zeigefinger 8,5 cm, Mittelhand 9,5 cm, Handgelenk 4,4 cm dick. Zeigefinger hinter dem Lineal, Daumen davor (Zangengriff), Mittel-, Ring- und kleiner Finger
// locker eingerollt; der Unterarm liegt waagerecht, am Ellenbogen (26 cm hinter dem Handgelenk) knickt der Oberarm nach unten aus dem Bild.
// (x, y) = Nullmarke des Lineals, u = Pixel je cm, o = halbe Öffnung zwischen Daumen und Zeigefinger in cm; teil 'hinten' (vor dem Lineal zeichnen) bzw. 'vorn' (Daumen)
const handZange = (c, x, y, u, o, teil) => { c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
  if (teil === 'hinten') {
    c.save(); c.translate(16.2, .75); c.rotate(.05);
    c.save(); c.translate(27, .8); c.rotate(1.25); stoffRohr(c, -2, 80, 4.6, 5.2, 2); c.restore(); /* Oberarm nach unten aus dem Bild */
    unterarm(c, 4.4, 2.2, 2.6); stoffRohr(c, 6.6, 27.5, 3.25, 4.2, 3, true); buendchen(c, 3.8, 7.2, 2.95); /* Unterarm, Ärmel bis zum Ellenbogen, Bündchen */
    c.strokeStyle = 'rgba(14,22,34,.3)'; c.lineWidth = .3; c.beginPath(); c.moveTo(25.6, 3.4); c.quadraticCurveTo(27.2, 1.4, 29.6, 2.6); c.stroke(); /* Stoff staut sich in der Ellenbeuge */
    c.restore();
    /* eingerollte Finger (Ringfinger weiter hinten und dunkler, davor der Mittelfinger) und Zeigefinger; ihre Grundglieder verschwinden unter dem Handrücken */
    roehre(c, [[8.0, .25], [5.2, .85], [3.9, 1.4], [3.8, 2.15], [4.5, 2.55]], [1.65, 1.6, 1.52, 1.42, 1.3], hautVl(c, 0, 0, 0, 3.0, 1));
    roehre(c, [[8.0, -.3], [5.2, .3], [3.25, .85], [3.05, 1.7], [3.75, 2.25]], [1.85, 1.78, 1.7, 1.6, 1.45], hautVl(c, 0, -.6, 0, 2.8, 1));
    falte(c, 3.3, .95, 1.3, .9, 3);
    roehre(c, [[8.2, -.95], [5.2, -o * .85 - .38], [2.9, -o - .15], [1.0, -o - .04], [-.7, -o + .06]], [2.0, 1.85, 1.72, 1.58, 1.46], hautVl(c, 0, -o - 1.1, 0, -o + .9));
    falte(c, 2.95, -o - .15, 1.25, 0, 3);
    c.strokeStyle = 'rgba(255,240,228,.36)'; c.lineWidth = .2; c.beginPath(); c.moveTo(5.4, -o * .8 - .95); c.quadraticCurveTo(3.8, -o - .75, 2.0, -o - .6); c.stroke();
    /* Mittelhand: Handrücken oben, Grundgelenke (Knöchel) als vordere Kante, unten Handfläche mit Kleinfingerballen; zum Handgelenk hin offen */
    const mh = () => { c.moveTo(16.4, -1.5); c.quadraticCurveTo(12.4, -2.4, 8.2, -2.3); c.quadraticCurveTo(6.5, -2.3, 5.75, -1.55); c.quadraticCurveTo(5.3, -.9, 5.9, -.25); c.quadraticCurveTo(6.5, .5, 6.3, 1.3); c.quadraticCurveTo(6.6, 2.7, 8.6, 3.2); c.quadraticCurveTo(12.6, 3.95, 16.4, 3.0); };
    c.beginPath(); mh(); c.closePath(); c.fillStyle = hautVl(c, 0, -2.4, 0, 3.6); c.fill(); c.beginPath(); mh(); c.strokeStyle = HRAND; c.lineWidth = .08; c.stroke();
    c.strokeStyle = 'rgba(255,236,220,.26)'; c.lineWidth = .3; c.beginPath(); c.moveTo(7.0, -1.85); c.quadraticCurveTo(11, -2.05, 15.6, -1.1); c.stroke(); /* Strecksehne zum Zeigefinger */
    c.strokeStyle = 'rgba(112,62,38,.3)'; c.lineWidth = .09; c.beginPath(); c.moveTo(6.0, -.6); c.quadraticCurveTo(6.8, -.2, 6.6, .6); c.stroke(); /* Knöchelgrübchen zwischen Zeige- und Mittelfinger */
    const ps = c.createLinearGradient(0, 1.2, 0, 3.6); ps.addColorStop(0, 'rgba(90,45,25,0)'); ps.addColorStop(1, 'rgba(90,45,25,.28)'); c.fillStyle = ps; c.beginPath(); c.moveTo(7.2, 3.0); c.quadraticCurveTo(12.6, 3.95, 16.4, 3.0); c.lineTo(16.4, 1.4); c.quadraticCurveTo(12, 2.0, 7.2, 1.6); c.closePath(); c.fill(); /* Handfläche im Eigenschatten */
    falte(c, 16.0, .75, 3.4, 0, 2); /* Handgelenk */
  } else {
    /* Daumen vor dem Lineal: Daumenballen (wächst am Handgelenk aus der Hand), Grund- und Endglied mit Nagel; gleicher Hautverlauf wie die Mittelhand, damit kein Absatz entsteht */
    roehre(c, [[15.4, 2.35], [13.6, 2.4], [11.2, 2.3], [8.6, 1.6 + o * .3], [4.6, o + .62], [2.0, o + .42], [.15, o + .28]], [1.6, 2.9, 3.0, 2.45, 2.1, 1.95, 1.75], hautVl(c, 0, -2.4, 0, 3.6));
    falte(c, 2.1, o + .42, 1.3, 0, 2); falte(c, 8.4, 1.55 + o * .3, 1.6, .2, 2); nagel(c, .78, o + .03, 1.3, .8, -.06);
    c.strokeStyle = 'rgba(255,240,228,.34)'; c.lineWidth = .24; c.beginPath(); c.moveTo(11.5, 1.45); c.quadraticCurveTo(7, o + .3, 2.0, o - .3); c.stroke();
  }
  c.restore(); };
// Menschliches Auge im Profil, blickt in Richtung a (Bogenmaß): Lidspalte nach vorn offen, Hornhaut wölbt sich leicht vor, Iris von der Seite als schmale Ellipse, Oberlid mit Wimpern und Lidfalte, Braue; Haut als weicher Fleck
const augeProfil = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); if (Math.cos(a) < -.01) c.scale(1, -1);
  const hg = c.createRadialGradient(-r * .2, -r * .2, r * .2, -r * .2, -r * .2, r * 1.9); hg.addColorStop(0, 'rgba(234,188,150,.95)'); hg.addColorStop(.65, 'rgba(234,188,150,.55)'); hg.addColorStop(1, 'rgba(234,188,150,0)'); c.fillStyle = hg; c.beginPath(); c.arc(-r * .2, -r * .2, r * 1.9, 0, 7); c.fill();
  const spalt = () => { c.beginPath(); c.moveTo(-r * .85, 0); c.quadraticCurveTo(-r * .1, -r * .62, r * .58, -r * .42); c.quadraticCurveTo(r * .78, 0, r * .52, r * .34); c.quadraticCurveTo(-r * .1, r * .42, -r * .85, 0); c.closePath(); };
  spalt(); c.fillStyle = '#f3eee9'; c.fill(); c.save(); spalt(); c.clip();
  const ig = c.createLinearGradient(r * .4, 0, r * .72, 0); ig.addColorStop(0, '#24456e'); ig.addColorStop(1, '#5b8fc9'); c.fillStyle = ig; c.beginPath(); c.ellipse(r * .56, -r * .03, r * .17, r * .4, 0, 0, 7); c.fill();
  c.fillStyle = '#0f1115'; c.beginPath(); c.ellipse(r * .6, -r * .03, r * .07, r * .19, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(120,70,50,.25)'; c.fillRect(-r, -r, 2 * r, r * .32); c.restore(); /* Schatten des Oberlids */
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(r * .66, -r * .16, r * .05, r * .08, 0, 0, 7); c.fill(); /* Glanz auf der Hornhaut */
  c.lineCap = 'round'; c.strokeStyle = '#5a3424'; c.lineWidth = Math.max(1.2, r * .09); c.beginPath(); c.moveTo(-r * .85, 0); c.quadraticCurveTo(-r * .1, -r * .62, r * .58, -r * .42); c.stroke();
  c.lineWidth = Math.max(.8, r * .05); c.beginPath(); c.moveTo(-r * .85, 0); c.quadraticCurveTo(-r * .1, r * .42, r * .52, r * .34); c.stroke();
  c.strokeStyle = '#2d1c14'; c.lineWidth = Math.max(.7, r * .04); c.beginPath(); for (const t of [.55, .7, .85]) { const px = -r * .85 + t * r * 1.43, py = -r * .62 * 2 * t * (1 - t) - r * .42 * t * t; c.moveTo(px, py); c.lineTo(px + r * .16, py - r * .14); } c.stroke(); /* Wimpern */
  c.strokeStyle = 'rgba(140,85,60,.55)'; c.lineWidth = Math.max(.8, r * .05); c.beginPath(); c.moveTo(-r * .7, -r * .3); c.quadraticCurveTo(-r * .05, -r * .9, r * .45, -r * .66); c.stroke(); /* Lidfalte */
  c.strokeStyle = '#6b4a32'; c.lineWidth = Math.max(1.5, r * .16); c.beginPath(); c.moveTo(-r * .8, -r * 1.05); c.quadraticCurveTo(-r * .1, -r * 1.42, r * .55, -r * 1.15); c.stroke(); /* Augenbraue */
  c.restore(); };
// Menschfigur in Seitenansicht (blickt nach +x), Maße in m, y nach oben negativ; P: hip, sh, fuss[hinten, vorn], hand[hinten, vorn] (ohne hand: Arme hängen).
// Gezeichnet wird mit dem Figuren-Zeichner L.mal.figur (figur.js): Hüfte, Rumpfneigung, Fuß- und Handziele werden übergeben. F.o = weitere Optionen.
const FE = .104; /* Meter je Figureneinheit (Person rund 1,72 m) */
const figurF = (c, P, F) => { const x = P.hip[0] + .14 * FE, y = P.hip[1] + 8.5 * FE, lok = p => [(p[0] - x) / FE, (p[1] - y) / FE], o = { neigung: Math.atan2(P.sh[0] - P.hip[0], P.hip[1] - P.sh[1]), fussV: lok(P.fuss[1]), fussH: lok(P.fuss[0]), farbe: F.hemd, hose: F.hose, haut: F.haut, haarFarbe: F.haar, schatten: false };
  if (P.hand) { o.armV = P.hand[1]; o.armH = P.hand[0]; } return L.mal.figur(c, x, y, FE, Object.assign(o, F.o || {})); };

// =====================================================================
// 4) Kräfte darstellen und zusammensetzen
// Kraftpfeil: Angriffspunkt, Richtung, Betrag (Länge im Maßstab). Resultierende F_R = F₁ + F₂ (Kräfteparallelogramm).
// Lampe an zwei Seilen: F₁·u₁ + F₂·u₂ = −G (Gleichgewicht). Wechselwirkung: F(A auf B) = −F(B auf A); a = F/m.
// =====================================================================
const MSO = { pfeil: [5, 10, 20, 50], schlitten: [25, 50, 100, 200], schiff: [25, 50, 100, 200], lampe: [10, 20, 50] };
const summe = fs => { let x = 0, y = 0; for (const f of fs) { x += f.b * Math.cos(f.w * RAD); y += f.b * Math.sin(f.w * RAD); } return { b: Math.hypot(x, y), w: Math.atan2(y, x) / RAD }; };
const zwischen = (w1, w2) => { let d = Math.abs(w1 - w2) % 360; return d > 180 ? 360 - d : d; };
const seilKraefte = (G, u1, u2) => { const det = u1.x * u2.y - u1.y * u2.x; return { F1: -G * u2.x / det, F2: G * u1.x / det }; };
L.versuch({ id: 'kraefte', fach: 'physik', bereich: 'Mechanik', icon: '🏹', titel: 'Kräfte darstellen und zusammensetzen', jg: '7–9',
  kurz: 'Kraftpfeile mit Angriffspunkt, Richtung und Betrag zeichnen. Zwei Kräfte zur Resultierenden zusammensetzen: Hundeschlitten, Schiff mit zwei Schleppern, Lampe an zwei Seilen. Wechselwirkung auf Skateboards.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'pfeil', szen = 'schlitten', raster = true, gegen = false, zeit = 0, zug = null, geo = {}, verschub = { x: 0, y: 0 }, gegenGesehen = false, lampeFlach = false, wwFertig = null;
    const ms = { pfeil: 10, schlitten: 50, schiff: 50, lampe: 20 };
    const pf = { b: 30, w: 0 }, pp = { x: .5, y: 0 };
    const kr = { schlitten: [{ b: 300, w: 35 }, { b: 250, w: -25 }], schiff: [{ b: 400, w: 25 }, { b: 300, w: -20 }] };
    const la = { m: 8, a: .2, b: .16, t: .3 };
    const ww = { m1: 45, m2: 75, F: 60, x1: -2, x2: 2, v1: 0, v2: 0, laeuft: false };
    const pxcm = () => L.clamp(40 * skal(C), 26, 62);
    const key = () => modus === 'pfeil' ? 'pfeil' : szen;
    const einh = () => modus === 'para' && szen === 'schiff' ? 'kN' : 'N';
    const lang = (b, s) => b / s * pxcm();
    const spitze = (P, f, s) => ({ x: P.x + Math.cos(f.w * RAD) * lang(f.b, s), y: P.y - Math.sin(f.w * RAD) * lang(f.b, s) });
    const lampe = () => { const W = C.w, H = C.h, dy = H * .12, P = { x: W * .4, y: dy + la.t * H }, A = { x: P.x - la.a * W, y: dy }, B = { x: P.x + la.b * W, y: dy }, G = la.m * g;
      const ein = (Q) => { const x = Q.x - P.x, y = -(Q.y - P.y), l = Math.hypot(x, y); return { x: x / l, y: y / l }; }, u1 = ein(A), u2 = ein(B), s = seilKraefte(G, u1, u2);
      return { P, A, B, G, F1: s.F1, F2: s.F2, w1: Math.atan2(u1.y, u1.x) / RAD, w2: Math.atan2(u2.y, u2.x) / RAD, decke: dy }; };
    const setzeTip = (f, P, q, max) => { const s = ms[key()], dx = q.x - P.x, dy = P.y - q.y; let b = Math.hypot(dx, dy) / pxcm() * s, w = Math.atan2(dy, dx) / RAD;
      if (raster) { const st = s / 10; b = Math.round(b / st) * st; w = Math.round(w / 5) * 5; } f.b = L.clamp(b, 0, max); f.w = w; };
    v.zeiger(C.cv, {
      down: q => { zug = null; const k = skal(C), nah = (P, r) => P && Math.hypot(q.x - P.x, q.y - P.y) < r * k;
        if (modus === 'pfeil') { if (nah(geo.tip, 32)) zug = 'tip'; else if (nah(geo.P, 24) || (geo.kiste && Math.abs(q.x - geo.kiste.x) < geo.kiste.w / 2 && Math.abs(q.y - geo.kiste.y) < geo.kiste.h / 2)) zug = 'punkt'; }
        else if (modus === 'para' && szen !== 'lampe') { if (nah(geo.t1, 32)) zug = 'f1'; else if (nah(geo.t2, 32)) zug = 'f2'; }
        else if (modus === 'para') { const l = lampe(); if (nah(l.A, 30)) zug = 'A'; else if (nah(l.B, 30)) zug = 'B'; else if (Math.abs(q.x - l.P.x) < 40 * k && q.y > l.P.y - 30 * k && q.y < l.P.y + 90 * k) zug = 'P'; }
        if (zug) zug = { was: zug }; },
      move: q => { if (!zug) return; const W = C.w, H = C.h;
        if (zug.was === 'tip') setzeTip(pf, geo.P, q, 200);
        else if (zug.was === 'punkt' && geo.kiste) { pp.x = L.clamp((q.x - geo.kiste.x) / geo.kiste.w, -.5, .5); pp.y = L.clamp((q.y - geo.kiste.y) / geo.kiste.h, -.5, .5); }
        else if (zug.was === 'f1' || zug.was === 'f2') setzeTip(kr[szen][zug.was === 'f1' ? 0 : 1], geo.P, q, 1500);
        else if (zug.was === 'A') la.a = L.clamp((W * .4 - q.x) / W, .03, .38);
        else if (zug.was === 'B') la.b = L.clamp((q.x - W * .4) / W, .03, .5);
        else if (zug.was === 'P') la.t = L.clamp((q.y - H * .12) / H, .04, .5);
        const l = lampe(); if (modus === 'para' && szen === 'lampe' && Math.max(l.F1, l.F2) > l.G) lampeFlach = true; },
      up: () => { zug = null; v.aktualisiere(); } });

    // --- Zeichnungen der Szenen (Draufsicht, Licht von links oben) ---
    const PG = L.pg;
    // Schlittenhunde (Siberian Husky) in Draufsicht, Kopf bei +x. Maße in Körpereinheiten E (1 E ≈ 2,3 cm): Nase bis Schwanzansatz 43 E, Brustkorb 11 E breit, Kopf 11,5 E (Schnauze ≈ Schädel).
    // Die Beine stehen unter dem Rumpf: Von oben sieht man nur die Pfoten neben Hals und Kruppe, wenn sie im Trab vor- oder zurückgreifen (Trab: linkes Vorder- und rechtes Hinterbein gleichzeitig).
    // Fell: dunkler Sattel, helle Flanken, weiße Läufe, Gesichtsmaske; X-Back-Geschirr (Halsteil, Seitengurte, Kreuzung über dem Rücken, Schlaufe am Schwanzansatz), Zugleine und Halsleine an der Mittelleine.
    const hRnd = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
    const pfad = (P, zu) => { const n = P.length; c.beginPath(); c.moveTo(P[0][0], P[0][1]); /* glatte Kurve (Catmull-Rom) durch alle Punkte */
      for (let i = 0; i < (zu ? n : n - 1); i++) { const p1 = P[i], p2 = P[(i + 1) % n], a = zu || i > 0 ? P[(i - 1 + n) % n] : p1, d = zu || i < n - 2 ? P[(i + 2) % n] : p2;
        c.bezierCurveTo(p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6, p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6, p2[0], p2[1]); } if (zu) c.closePath(); };
    const spiegel = (H, x0, x1) => [[x0, 0], ...H, [x1, 0], ...H.slice().reverse().map(p => [p[0], -p[1]])];
    /* Rumpf: Kruppe mit Oberschenkeln, Taille (Lende), Brustkorb, Schulterblätter, Hals mit Halskrause */
    const RUMPF = spiegel([[-13.2, 2.3], [-12.2, 4.0], [-10.3, 4.95], [-8.2, 4.6], [-5.0, 3.75], [-1.2, 4.45], [2.6, 5.45], [6.4, 5.7], [9.2, 5.1], [11.2, 4.05], [13.4, 3.35], [15.9, 3.1]], -13.9, 16.6);
    /* Kopf: Hinterhaupt, Jochbögen (breiteste Stelle), Stopp vor den Augen, Fang verjüngt sich zum Nasenspiegel */
    const KOPF = spiegel([[14.9, 2.3], [16.5, 3.2], [18.5, 3.45], [20.1, 3.05], [21.4, 2.35], [23.3, 1.95], [25.3, 1.65], [26.5, 1.15]], 14.5, 27.0);
    const KAPPE = spiegel([[14.5, 2.2], [16.4, 3.15], [18.3, 3.0], [19.6, 2.05], [20.9, .95], [21.9, .35]], 14.3, 22.3); /* dunkle Kopfkappe, Augenbrauen und Fang bleiben hell */
    const rute = (sg, lauf) => { const P = [], Q = [], n = 22, A = [-11.6, 0], B = [-18.6, sg * (1.4 + lauf * .5)], E = [-24.6, sg * (3.8 + lauf * .9)];
      for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * A[0] + 2 * u * t * B[0] + t * t * E[0], y = u * u * A[1] + 2 * u * t * B[1] + t * t * E[1], dx = 2 * u * (B[0] - A[0]) + 2 * t * (E[0] - B[0]), dy = 2 * u * (B[1] - A[1]) + 2 * t * (E[1] - B[1]), l = Math.hypot(dx, dy);
        const br = (1.35 + .85 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * (t > .78 ? Math.sqrt(Math.max(0, 1 - t) / .22) : 1) * (1 + (hRnd(i + 40 * (sg + 2)) - .5) * .07);
        P.push([x - dy / l * br, y + dx / l * br]); Q.unshift([x + dy / l * br, y - dx / l * br]); }
      return { pkt: P.concat(Q), spitze: E }; };
    const webband = (zeichne, b) => { for (const [f, d] of [['#7a1414', b + .22], ['#c81f1f', b], ['rgba(255,255,255,.3)', b * .2]]) { c.strokeStyle = f; c.lineWidth = d; zeichne(); c.stroke(); } };
    const hunde = (x, y, w, k) => { for (const sg of [-1, 1]) { c.save(); c.translate(x - Math.sin(w) * sg * 11 * k, y + Math.cos(w) * sg * 11 * k); c.rotate(w); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
      const ph = zeit * 11 + sg * 1.3, lauf = Math.sin(ph), cw = Math.cos(w), sw = Math.sin(w);
      const shx = (3 * cw + 4 * sw) / k, shy = (-3 * sw + 4 * cw) / k, lx = -cw - sw, ly = sw - cw; /* Schatten- und Lichtrichtung (Licht von links oben) im Hundekoordinatensystem */
      const R = rute(sg, lauf);
      /* Leinen: Mittelleine zwischen den Hunden, daran Zugleine und Halsleine */
      const seil = (zeichne, b) => { c.strokeStyle = '#5a3414'; c.lineWidth = b + .35; zeichne(); c.stroke(); c.strokeStyle = '#9a6331'; c.lineWidth = b; zeichne(); c.stroke(); };
      seil(() => { c.beginPath(); c.moveTo(-26, -sg * 11); c.lineTo(15.5, -sg * 11); }, .9);
      /* Schlagschatten im Schnee (weich) */
      c.save(); c.translate(shx, shy); c.shadowColor = 'rgba(40,60,95,.3)'; c.shadowBlur = 3 * k; c.fillStyle = 'rgba(40,60,95,.2)'; pfad(RUMPF, true); c.fill(); pfad(KOPF, true); c.fill(); pfad(R.pkt, true); c.fill(); c.restore(); /* weicher Schlagschatten */
      /* Läufe und Pfoten unter dem Rumpf; sichtbar wird nur, was seitlich oder vor/hinter dem Rumpf liegt */
      for (const [vorn, s, p0] of [[1, -1, 0], [1, 1, Math.PI], [0, -1, Math.PI], [0, 1, 0]]) { const a = ph + p0, hub = Math.max(0, Math.cos(a)), ax = vorn ? 9.2 : -9.0, px = (vorn ? 10.2 : -10.6) + Math.sin(a) * 4.3, py = s * (vorn ? 4.35 : 4.25);
        c.fillStyle = 'rgba(40,60,95,' + (.28 - hub * .14) + ')'; c.beginPath(); c.ellipse(px + shx * (.25 + hub * .6), py + shy * (.25 + hub * .6), 1.5, 1.05, 0, 0, 7); c.fill();
        const lg = c.createLinearGradient(0, py - s * 1.4, 0, py + s * 1.4); lg.addColorStop(0, '#f4f6f8'); lg.addColorStop(1, '#aeb7c1'); c.strokeStyle = lg; c.lineWidth = vorn ? 2.3 : 2.6; c.beginPath(); c.moveTo(ax, s * 3.3); c.lineTo(px - 1, py); c.stroke();
        const pl = 1.7 - hub * .45, pg = c.createLinearGradient(0, py - s * 1, 0, py + s * 1); pg.addColorStop(0, '#f7f8fa'); pg.addColorStop(1, '#b3bcc6'); c.fillStyle = pg; c.beginPath(); c.ellipse(px, py, pl, .95, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,100,115,.6)'; c.lineWidth = .15; c.stroke();
        c.strokeStyle = 'rgba(80,88,100,.55)'; c.lineWidth = .14; c.beginPath(); for (const z0 of [-.5, 0, .5]) { c.moveTo(px + pl * .45, py + z0 * .9); c.lineTo(px + pl * .95, py + z0 * .75); } c.stroke(); } /* Zehenzwischenräume */
      /* Rute: buschig, dunkle Oberseite, helle Ränder und weiße Spitze */
      pfad(R.pkt, true); c.fillStyle = '#353b42'; c.fill(); c.save(); pfad(R.pkt, true); c.clip();
      const sp = c.createRadialGradient(R.spitze[0], R.spitze[1], .2, R.spitze[0], R.spitze[1], 3.4); sp.addColorStop(0, '#f6f7f9'); sp.addColorStop(.55, 'rgba(240,242,245,.85)'); sp.addColorStop(1, 'rgba(240,242,245,0)'); c.fillStyle = sp; c.fillRect(-29, -9, 16, 18);
      pfad(R.pkt, true); c.strokeStyle = 'rgba(200,207,214,.55)'; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = 'rgba(236,239,242,.5)'; c.lineWidth = .5; c.stroke(); /* helle Unterseite schimmert an den Rändern durch */
      for (let i = 0; i < 40; i++) { const t = .05 + hRnd(i + 90) * .8, j = Math.floor(t * 22), a = R.pkt[j], b = R.pkt[R.pkt.length - 1 - j], m = hRnd(i + 130), qx = a[0] + (b[0] - a[0]) * m, qy = a[1] + (b[1] - a[1]) * m; c.strokeStyle = i % 3 ? 'rgba(20,24,28,.22)' : 'rgba(190,198,206,.2)'; c.lineWidth = .14; c.beginPath(); c.moveTo(qx + .5, qy); c.lineTo(qx - .9, qy + (qy - (a[1] + b[1]) / 2) * .15); c.stroke(); } /* Haare der Rute */
      const lr = c.createLinearGradient(lx * 3 - 19, ly * 3, -lx * 3 - 19, -ly * 3); lr.addColorStop(0, 'rgba(255,255,255,.2)'); lr.addColorStop(1, 'rgba(10,20,40,.25)'); c.fillStyle = lr; c.fillRect(-29, -9, 16, 18); c.restore();
      /* Rumpf: Grundfarbe quer zur Körperachse (weiße Flanken, grauer Übergang, dunkler Sattel) */
      pfad(RUMPF, true); const gr = c.createLinearGradient(0, -5.8, 0, 5.8); [[0, '#f2f4f6'], [.13, '#c3cad1'], [.27, '#68717b'], [.42, '#353b42'], [.5, '#2c3137'], [.58, '#353b42'], [.73, '#68717b'], [.87, '#c3cad1'], [1, '#f2f4f6']].forEach(([o, f]) => gr.addColorStop(o, f)); c.fillStyle = gr; c.fill();
      c.save(); pfad(RUMPF, true); c.clip();
      const hals = c.createLinearGradient(10, 0, 16.5, 0); hals.addColorStop(0, 'rgba(150,160,170,0)'); hals.addColorStop(1, 'rgba(150,160,170,.55)'); c.fillStyle = hals; c.fillRect(10, -6, 7, 12); /* hellere Halskrause */
      const relief = (cx, cy, rx, ry, rot, f) => { c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(rx, ry); const g0 = c.createRadialGradient(0, 0, 0, 0, 0, 1); g0.addColorStop(0, f); g0.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g0; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
      for (const s of [-1, 1]) { relief(9.1 + lauf * s * .3, s * 3.0, 2.9, 1.2, s * .75, 'rgba(255,255,255,.2)'); relief(-7.3, s * 2.8, 1.3, 1.0, 0, 'rgba(255,255,255,.16)'); relief(-10.3, s * 3.7, 2.4, 1.5, s * -.3, 'rgba(255,255,255,.17)'); } /* Schulterblätter, Hüfthöcker, Oberschenkel */
      c.strokeStyle = 'rgba(10,12,16,.35)'; c.lineWidth = .45; c.beginPath(); c.moveTo(12.5, 0); c.bezierCurveTo(5, lauf * .15, -6, -lauf * .15, -12.4, 0); c.stroke(); /* Rückenlinie (Dornfortsätze unter dem Fell) */
      for (let i = 0; i < 260; i++) { const fx = -13.6 + hRnd(i) * 30, fy = (hRnd(i + 700) * 2 - 1) * 5.8, l = .6 + hRnd(i + 1400) * .8, hell = Math.abs(fy) < 3.2;
        c.strokeStyle = hell ? 'rgba(205,212,220,.1)' : 'rgba(70,80,92,.16)'; c.lineWidth = .13; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - l, fy + fy * .07 * l); c.stroke(); } /* Fellstriche nach hinten */
      const lv = c.createLinearGradient(lx * 6, ly * 6, -lx * 6, -ly * 6); lv.addColorStop(0, 'rgba(255,255,255,.22)'); lv.addColorStop(.5, 'rgba(255,255,255,0)'); lv.addColorStop(1, 'rgba(10,20,40,.22)'); c.fillStyle = lv; c.fillRect(-17, -7, 34, 14); c.restore();
      /* X-Back-Geschirr: gepolsterter Halsteil, Seitengurte am Brustkorb, Kreuzung über dem Rücken, Schlaufe am Schwanzansatz */
      webband(() => { c.beginPath(); c.moveTo(12.0, -4.0); c.quadraticCurveTo(13.4, 0, 12.0, 4.0); }, .8);
      for (const s of [-1, 1]) webband(() => pfad([[12.0, s * 4.0], [8.0, s * 5.5], [3.6, s * 5.3], [-.6, s * 3.0], [-4.6, -s * 1.3], [-8.6, -s * 2.0], [-12.1, -s * .45]], false), .48);
      c.strokeStyle = '#9aa3ad'; c.lineWidth = .35; c.beginPath(); c.arc(-12.5, 0, .6, 0, 7); c.stroke(); c.strokeStyle = '#e5e9ee'; c.lineWidth = .15; c.stroke(); /* Ring für die Zugleine */
      seil(() => { c.beginPath(); c.moveTo(-12.5, 0); c.lineTo(-26, -sg * 11); }, .7); /* Zugleine */
      seil(() => { c.beginPath(); c.moveTo(12.9, -sg * 2.6); c.quadraticCurveTo(14.6, -sg * 7, 15.2, -sg * 11); }, .45); /* Halsleine */
      /* Kopf: Schatten auf den Hals, helle Gesichtsmaske, dunkle Kappe, Augen, Nasenspiegel, Stehohren (beim Laufen etwas zurückgelegt) */
      c.fillStyle = 'rgba(10,14,20,.3)'; c.beginPath(); c.ellipse(14.6, 0, 1.6, 3.1, 0, 0, 7); c.fill();
      pfad(KOPF, true); const kg = c.createLinearGradient(0, -3.5, 0, 3.5); kg.addColorStop(0, '#d9dee3'); kg.addColorStop(.3, '#f5f7f8'); kg.addColorStop(.7, '#eef1f3'); kg.addColorStop(1, '#c4cbd2'); c.fillStyle = kg; c.fill();
      c.save(); pfad(KOPF, true); c.clip(); pfad(KAPPE, true); const kk = c.createLinearGradient(14, 0, 22.5, 0); kk.addColorStop(0, '#2a2f35'); kk.addColorStop(.7, '#3c434b'); kk.addColorStop(1, '#6b737c'); c.fillStyle = kk; c.fill();
      c.strokeStyle = 'rgba(200,206,212,.12)'; c.lineWidth = .12; for (let i = 0; i < 26; i++) { const fx = 14.6 + hRnd(i + 300) * 6.5, fy = (hRnd(i + 340) * 2 - 1) * 2.4; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx - .9, fy * 1.05); c.stroke(); }
      const nr = c.createLinearGradient(21, 0, 27, 0); nr.addColorStop(0, 'rgba(255,255,255,0)'); nr.addColorStop(1, 'rgba(150,158,168,.35)'); c.fillStyle = nr; c.fillRect(21, -2, 6, 4); /* Fang zur Nase hin leicht grau */
      const lk = c.createLinearGradient(14 + lx * 4, ly * 4, 14 - lx * 4, -ly * 4); lk.addColorStop(0, 'rgba(255,255,255,.18)'); lk.addColorStop(1, 'rgba(10,20,40,.2)'); c.fillStyle = lk; c.fillRect(14, -4, 13.5, 8); c.restore();
      for (const s of [-1, 1]) { c.save(); c.translate(20.2, s * 2.75); c.rotate(-s * .6); c.fillStyle = '#3a2716'; c.beginPath(); c.moveTo(-.6, 0); c.quadraticCurveTo(0, -s * .3, .6, 0); c.quadraticCurveTo(0, s * .18, -.6, 0); c.fill(); c.strokeStyle = 'rgba(18,20,22,.85)'; c.lineWidth = .12; c.stroke(); c.restore(); } /* Augen: von oben nur als schmaler, mandelförmiger Spalt am Kopfrand */
      c.fillStyle = '#1b1e22'; c.beginPath(); c.ellipse(26.1, 0, .85, 1.0, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(26.0 + lx * .35, ly * .4, .3, .22, 0, 0, 7); c.fill(); /* Nasenspiegel */
      for (const s of [-1, 1]) { const O = () => { c.beginPath(); c.moveTo(17.7, s * .95); c.quadraticCurveTo(16.4, s * 1.6, 15.3, s * 2.55); c.quadraticCurveTo(16.2, s * 3.1, 17.1, s * 3.45); c.lineTo(17.45, s * 3.05); c.quadraticCurveTo(16.8, s * 2.8, 16.35, s * 2.5); c.quadraticCurveTo(16.9, s * 1.85, 17.8, s * 1.4); c.closePath(); };
        c.save(); c.translate(shx * .2, shy * .2); O(); c.fillStyle = 'rgba(10,14,20,.35)'; c.fill(); c.restore(); O(); const og = c.createLinearGradient(17.4, s * 1.2, 14.4, s * 3.7); og.addColorStop(0, '#3a4148'); og.addColorStop(1, '#5d666f'); c.fillStyle = og; c.fill(); c.strokeStyle = 'rgba(12,14,18,.7)'; c.lineWidth = .14; c.stroke();
        c.fillStyle = '#bcc3ca'; c.beginPath(); c.moveTo(17.8, s * 1.4); c.quadraticCurveTo(16.9, s * 1.85, 16.35, s * 2.5); c.quadraticCurveTo(16.8, s * 2.8, 17.45, s * 3.05); c.quadraticCurveTo(17.9, s * 2.2, 17.8, s * 1.4); c.fill(); /* helle Innenbehaarung der Ohrmuschel (öffnet nach vorn) */
      } /* Stehohren von oben: Ohrmuschel als V, außen dunkel behaart, die Öffnung zeigt nach vorn-außen */
      c.restore(); } };
    // Lastschlitten von oben: Kufen mit hochgebogenen Spitzen, Lattenboden, verschnürte Last unter einer Plane, hinten der Musher
    const schlitten = (x, y, w, k) => { c.save(); c.translate(x, y); c.rotate(w); c.lineCap = 'round'; c.fillStyle = 'rgba(30,50,80,.2)'; c.beginPath(); c.ellipse(-6 * k, 5 * k, 52 * k, 24 * k, 0, 0, 7); c.fill();
      for (const sg of [-1, 1]) { c.strokeStyle = '#59626e'; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(-50 * k, sg * 17 * k); c.lineTo(28 * k, sg * 17 * k); c.quadraticCurveTo(41 * k, sg * 17 * k, 40 * k, sg * 8 * k); c.stroke(); c.strokeStyle = '#c2cad2'; c.lineWidth = 1.2 * k; c.beginPath(); c.moveTo(-50 * k, sg * 16.4 * k); c.lineTo(28 * k, sg * 16.4 * k); c.stroke(); }
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(38 * k, -9 * k); c.quadraticCurveTo(44 * k, 0, 38 * k, 9 * k); c.stroke(); /* Stoßbügel */
      M.holz(c, k2 => { k2.beginPath(); k2.rect(-38 * k, -15 * k, 64 * k, 30 * k); }, -38 * k, -15 * k, 64 * k, 30 * k); c.strokeStyle = 'rgba(70,40,10,.5)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(-38 * k + i * 8 * k, -15 * k); c.lineTo(-38 * k + i * 8 * k, 15 * k); c.stroke(); }
      c.fillStyle = PG.verlauf(c, 0, -12 * k, 0, 12 * k, ['#5d8df0', '#2f5fc0', '#1d3f8f', '#17306b']); L.rr(c, -30 * k, -12 * k, 44 * k, 24 * k, 5 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-12 * k, -6 * k, 16 * k, 3 * k, 0, 0, 7); c.fill();
      c.strokeStyle = '#e7d7a8'; c.lineWidth = 1.3 * k; c.beginPath(); c.moveTo(-30 * k, -12 * k); c.lineTo(14 * k, 12 * k); c.moveTo(-30 * k, 12 * k); c.lineTo(14 * k, -12 * k); c.moveTo(-8 * k, -12 * k); c.lineTo(-8 * k, 12 * k); c.stroke(); /* Verschnürung */
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(-38 * k, -13 * k); c.lineTo(-45 * k, -11 * k); c.lineTo(-45 * k, 11 * k); c.lineTo(-38 * k, 13 * k); c.stroke(); /* Haltebügel */
      /* Musher von oben (steht hinten auf den Kufen): Schultern im Anorak, Oberarme nach vorn gebeugt, Fäustlinge am Haltebügel, Kapuze mit Fellrand, Strickmütze */
      c.fillStyle = 'rgba(30,50,80,.2)'; c.beginPath(); c.ellipse(-49.5 * k, 3.5 * k, 8.5 * k, 13.5 * k, 0, 0, 7); c.fill();
      for (const s of [-1, 1]) { const arm = () => { c.beginPath(); c.moveTo(-52.5 * k, s * 9 * k); c.quadraticCurveTo(-50 * k, s * 13 * k, -46.6 * k, s * 10.6 * k); };
        c.strokeStyle = '#7f1d1d'; c.lineWidth = 4.8 * k; arm(); c.stroke(); c.strokeStyle = '#d42a2a'; c.lineWidth = 3.6 * k; arm(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1 * k; arm(); c.stroke();
        c.save(); c.translate(-45.2 * k, s * 10.6 * k); c.rotate(s * .25); const hg = c.createLinearGradient(0, -2 * k, 0, 2 * k); hg.addColorStop(0, '#4a525c'); hg.addColorStop(1, '#16191d'); c.fillStyle = hg; c.beginPath(); c.ellipse(0, 0, 2.6 * k, 1.9 * k, 0, 0, 7); c.fill(); c.fillStyle = '#2a2f35'; c.beginPath(); c.ellipse(-.6 * k, s * -1.7 * k, 1.2 * k, .8 * k, s * .5, 0, 7); c.fill(); c.restore(); } /* Fäustling umfasst den Bügel, Daumen innen */
      const rumpfM = () => { c.beginPath(); c.moveTo(-58 * k, 0); c.bezierCurveTo(-58 * k, -6 * k, -56.5 * k, -11 * k, -52.5 * k, -11.6 * k); c.bezierCurveTo(-49 * k, -12 * k, -47.4 * k, -8 * k, -47.4 * k, 0); c.bezierCurveTo(-47.4 * k, 8 * k, -49 * k, 12 * k, -52.5 * k, 11.6 * k); c.bezierCurveTo(-56.5 * k, 11 * k, -58 * k, 6 * k, -58 * k, 0); c.closePath(); };
      rumpfM(); c.fillStyle = PG.verlauf(c, -58 * k, -11 * k, -47 * k, 11 * k, ['#f87171', '#dc2626', '#b91c1c', '#7f1d1d']); c.fill(); c.strokeStyle = 'rgba(80,10,10,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-50.5 * k, -10 * k); c.quadraticCurveTo(-49 * k, -6 * k, -50 * k, -4 * k); c.moveTo(-50.5 * k, 10 * k); c.quadraticCurveTo(-49 * k, 6 * k, -50 * k, 4 * k); c.stroke(); /* Anorakfalten an den Schultern */
      const fr = c.createRadialGradient(-53 * k, 0, 4.4 * k, -53 * k, 0, 7.2 * k); fr.addColorStop(0, '#7d6648'); fr.addColorStop(.45, '#c9b391'); fr.addColorStop(.85, '#ddd0b8'); fr.addColorStop(1, 'rgba(221,208,184,0)'); c.fillStyle = fr; c.beginPath(); c.arc(-53 * k, 0, 7.2 * k, 0, 7); c.fill();
      c.lineCap = 'round'; c.lineWidth = .7; for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2 + Math.sin(i * 7.3) * .05, r1 = (4.8 + Math.abs(Math.sin(i * 3.1)) * 1.2) * k, r2 = r1 + (.8 + Math.abs(Math.sin(i * 5.7)) * 1.1) * k; c.strokeStyle = i % 3 ? 'rgba(110,88,60,.35)' : 'rgba(250,244,232,.5)'; c.beginPath(); c.moveTo(-53 * k + Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(-53 * k + Math.cos(a + .1) * r2, Math.sin(a + .1) * r2); c.stroke(); } /* Fellrand der Kapuze */
      const mg = c.createRadialGradient(-54.4 * k, -1.6 * k, .5 * k, -53 * k, 0, 5 * k); mg.addColorStop(0, '#6f9cf5'); mg.addColorStop(1, '#1e3a8a'); c.fillStyle = mg; c.beginPath(); c.ellipse(-53 * k, 0, 5 * k, 4.4 * k, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(15,30,70,.45)'; c.lineWidth = .8; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.beginPath(); c.moveTo(-53.4 * k + Math.cos(a) * .8 * k, Math.sin(a) * .8 * k); c.lineTo(-53 * k + Math.cos(a) * 4.7 * k, Math.sin(a) * 4.1 * k); c.stroke(); } /* Strickmütze: Rippen laufen am Scheitel zusammen */
      c.restore(); };
    // Schiff von oben: Kielwasser, Rumpf mit Schanzkleid und Deck; deck() zeichnet Aufbauten im Schiffskoordinatensystem (Bug bei +x)
    const rumpf = (x, y, w, lg, br, farbe, deck, k) => { c.save(); c.translate(x, y); c.rotate(w);
      const kw = c.createLinearGradient(-lg / 2 - 70 * k, 0, -lg / 2, 0); kw.addColorStop(0, 'rgba(255,255,255,0)'); kw.addColorStop(1, 'rgba(255,255,255,.4)'); c.fillStyle = kw; c.beginPath(); c.moveTo(-lg / 2 + 4 * k, -br * .42); c.lineTo(-lg / 2 - 70 * k, -br * .95); c.lineTo(-lg / 2 - 70 * k, br * .95); c.lineTo(-lg / 2 + 4 * k, br * .42); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4 * k; c.lineCap = 'round'; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(lg / 2 - 2 * k, sg * 2 * k); c.quadraticCurveTo(lg * .2, sg * br * .8, -lg / 2 - 30 * k, sg * br * 1.5); c.stroke(); } /* Bugwelle */
      const form = e => { c.beginPath(); c.moveTo(-lg / 2 + e, -br / 2 + e); c.lineTo(lg / 2 - br * 1.1, -br / 2 + e); c.quadraticCurveTo(lg / 2 - br * .3, -br / 2 + e, lg / 2 - e * 1.6, 0); c.quadraticCurveTo(lg / 2 - br * .3, br / 2 - e, lg / 2 - br * 1.1, br / 2 - e); c.lineTo(-lg / 2 + e, br / 2 - e); c.quadraticCurveTo(-lg / 2 + e - br * .12, 0, -lg / 2 + e, -br / 2 + e); c.closePath(); };
      c.save(); c.translate(3 * k, 4 * k); form(0); c.fillStyle = 'rgba(0,20,40,.25)'; c.fill(); c.restore();
      form(0); c.fillStyle = PG.verlauf(c, 0, -br / 2, 0, br / 2, [PG.ton(farbe[1], .25), farbe[1], farbe[0], PG.ton(farbe[0], -.3)]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.2; c.stroke();
      form(br * .09); c.fillStyle = PG.verlauf(c, 0, -br / 2, 0, br / 2, ['#8d97a3', '#6b7581', '#59626e']); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .8; c.stroke(); deck(); c.restore(); };
    // Schlepper: Steuerhaus mit Fenstern, Schornstein, Schleppwinde am Heck, Reifenfender
    const schlepperDeck = k => { c.fillStyle = '#15191f'; for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) { c.beginPath(); c.arc(-34 * k + i * 15 * k, sg * 15.4 * k, 2.4 * k, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,.3)'; L.rr(c, -9 * k, -8 * k, 30 * k, 20 * k, 3 * k); c.fill(); c.fillStyle = PG.verlauf(c, 0, -10 * k, 0, 10 * k, ['#ffffff', '#e2e8f0', '#b9c1ca']); L.rr(c, -12 * k, -10 * k, 30 * k, 20 * k, 3 * k); c.fill();
      c.fillStyle = '#1d2a3a'; L.rr(c, 10 * k, -8 * k, 5 * k, 16 * k, 1.5 * k); c.fill(); c.fillRect(-4 * k, -9.4 * k, 12 * k, 1.8 * k); c.fillRect(-4 * k, 7.6 * k, 12 * k, 1.8 * k); /* Fenster */
      kugel(c, -5 * k, 0, 4.4 * k, '#fde047', '#a16207'); c.fillStyle = '#15191f'; c.beginPath(); c.arc(-5 * k, 0, 2.2 * k, 0, 7); c.fill(); /* Schornstein */
      c.fillStyle = PG.verlauf(c, 0, -5 * k, 0, 5 * k, PG.STAHL); L.rr(c, -32 * k, -5 * k, 10 * k, 10 * k, 2 * k); c.fill(); c.fillStyle = '#39424d'; c.fillRect(-29 * k, -6 * k, 4 * k, 12 * k); /* Schleppwinde */ };
    // Frachter: bunte Containerstapel, Brücke mit Nocken am Heck, Schornstein, Ankerwinden am Bug
    const frachterDeck = k => { const farben = ['#d97706', '#15803d', '#b91c1c', '#1d4ed8', '#7c3aed', '#0e7490'];
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x0 = -52 * k + i * 19.5 * k, y0 = -14.4 * k + j * 9.8 * k, f = farben[(i * 2 + j * 5) % 6]; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 + 1.4 * k, y0 + 1.8 * k, 17.5 * k, 8.8 * k); c.fillStyle = PG.verlauf(c, 0, y0, 0, y0 + 8.8 * k, [PG.ton(f, .25), f, PG.ton(f, -.25)]); c.fillRect(x0, y0, 17.5 * k, 8.8 * k);
        c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = .6; c.beginPath(); for (let r = 1; r < 7; r++) { c.moveTo(x0 + r * 2.5 * k, y0); c.lineTo(x0 + r * 2.5 * k, y0 + 8.8 * k); } c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.strokeRect(x0 + .4, y0 + .4, 17.5 * k - .8, 8.8 * k - .8); }
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-74 * k, -17 * k, 16 * k, 38 * k); c.fillStyle = PG.verlauf(c, 0, -19 * k, 0, 19 * k, ['#ffffff', '#e2e8f0', '#aab3bd']); L.rr(c, -77 * k, -19 * k, 16 * k, 38 * k, 2 * k); c.fill(); c.fillStyle = '#1d2a3a'; c.fillRect(-64 * k, -16 * k, 2.4 * k, 32 * k);
      kugel(c, -72 * k, 0, 4.6 * k, '#f87171', '#7f1d1d'); c.fillStyle = '#15191f'; c.beginPath(); c.arc(-72 * k, 0, 2.2 * k, 0, 7); c.fill();
      c.fillStyle = PG.verlauf(c, 0, -4 * k, 0, 4 * k, PG.STAHL); L.rr(c, 66 * k, -8 * k, 5 * k, 5 * k, 1 * k); c.fill(); L.rr(c, 66 * k, 3 * k, 5 * k, 5 * k, 1 * k); c.fill(); c.strokeStyle = '#eab308'; c.lineWidth = 1 * k; c.beginPath(); c.moveTo(50 * k, -16 * k); c.lineTo(50 * k, 16 * k); c.stroke(); kugel(c, 58 * k, 0, 2.6 * k, '#e2e8f0', '#59626e'); /* Bugmast */ };
    // Wasser: tiefes Blau mit Lichtflecken und kurzen Wellenkämmen, die mit der Fahrt wandern
    const wasser = (W, H, k) => { const dk = L.dunkel(), gr = c.createLinearGradient(0, 0, W * .3, H); gr.addColorStop(0, dk ? '#0f3352' : '#3a8cc4'); gr.addColorStop(.55, dk ? '#0a2640' : '#256fa6'); gr.addColorStop(1, dk ? '#071a2c' : '#1a5688'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const um = (wert, m) => ((wert % m) + m) % m; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = um(i * 331.7 + verschub.x * .6, W + 300) - 150, y = um(i * 197.3 + verschub.y * .6, H + 200) - 100, r = (90 + i % 3 * 40) * k, g = c.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, 'rgba(160,215,245,.14)'); g.addColorStop(1, 'rgba(160,215,245,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      for (let i = 0; i < 110; i++) { const x = um(i * 137.5 + verschub.x, W + 60) - 30, y = um(i * 71.3 + verschub.y, H + 40) - 20, l = (7 + i % 4 * 3) * k, hub = Math.sin(zeit * 1.4 + i) * 1.2 * k; c.strokeStyle = i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(8,40,80,.25)'; c.lineWidth = (1 + i % 2 * .6) * k; c.beginPath(); c.moveTo(x - l, y + hub); c.quadraticCurveTo(x, y - 3.4 * k + hub, x + l, y + hub); c.stroke(); } };
    // Schnee: weiche Verwehungen mit bläulichen Schatten und glitzernden Kristallen
    const schnee = (W, H, k) => { const dk = L.dunkel(), gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, dk ? '#44556b' : '#fbfdff'); gr.addColorStop(1, dk ? '#2a3646' : '#dfeaf5'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      const um = (wert, m) => ((wert % m) + m) % m;
      for (let i = 0; i < 26; i++) { const x = um(i * 197.1 + verschub.x, W + 240) - 120, y = um(i * 113.7 + verschub.y, H + 120) - 60, b = (60 + i % 4 * 26) * k, g = c.createLinearGradient(x, y - 9 * k, x + 6 * k, y + 12 * k); g.addColorStop(0, dk ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.9)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, dk ? 'rgba(10,20,35,.12)' : 'rgba(120,150,190,.24)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, b, 11 * k, .35, 0, 7); c.fill(); }
      for (let i = 0; i < 70; i++) { const x = um(i * 97.1 + verschub.x, W + 20) - 10, y = um(i * 53.7 + verschub.y, H + 20) - 10; c.fillStyle = `rgba(255,255,255,${.4 + .5 * Math.abs(Math.sin(zeit * 2 + i))})`; c.fillRect(x, y, 1.6, 1.6); } };
    // Person auf dem Skateboard (Seitenansicht, blickt in Richtung dir), lehnt sich beim Ziehen leicht zurück; liefert den Griffpunkt am Seil
    const person = (x, gy, farbe, dir, k, haut, haar, opt) => { const s = 80 * k, bt = gy - 13 * k;
      L.mal.schatten(c, x, gy + 1, 80 * k, 4, .22);
      const bg = c.createLinearGradient(0, bt, 0, bt + 6 * k); bg.addColorStop(0, '#78350f'); bg.addColorStop(1, '#451a03'); c.fillStyle = bg; c.beginPath(); c.moveTo(x - 38 * k, bt - 3 * k); c.quadraticCurveTo(x - 34 * k, bt + 5 * k, x - 26 * k, bt + 5 * k); c.lineTo(x + 26 * k, bt + 5 * k); c.quadraticCurveTo(x + 34 * k, bt + 5 * k, x + 38 * k, bt - 3 * k); c.lineTo(x + 30 * k, bt); c.lineTo(x - 30 * k, bt); c.closePath(); c.fill();
      for (const wx of [-22, 22]) { c.fillStyle = '#9ca3af'; c.fillRect(x + (wx - 4) * k, bt + 5 * k, 8 * k, 3 * k); kugel(c, x + wx * k, gy - 4.5 * k, 4.5 * k, '#fef9c3', '#a8a29e'); }
      const lean = 12 * RAD, hip = [-.06, -.86], sh = [hip[0] - .55 * Math.sin(lean), hip[1] - .55 * Math.cos(lean)], hand = [.24, -1.07];
      c.save(); c.translate(x, bt); c.scale(dir * s, s); const r = figurF(c, { hip, sh, fuss: [[-.24, 0], [.18, 0]], hand: [hand, [hand[0] - .13, hand[1] + .012]] }, { hemd: farbe[0], hose: '#1e3a8a', haut: haut || 'mittel', haar: haar || 'dunkelbraun', o: Object.assign({ handV: 'faust', handH: 'faust' }, opt || {}) }); c.restore();
      return { x: x + dir * r.handH[0] * s, y: bt + r.handH[1] * s }; };

    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted'), pc = pxcm(), s = ms[key()], E = einh();
      const ROT = M.hd('#dc2626', '#f87171'), BLAU = M.hd('#2563eb', '#60a5fa'), GRUEN = M.hd('#16a34a', '#4ade80'), LILA = M.hd('#9333ea', '#c084fc'); /* Kraftfarben, im dunklen Design eine Stufe heller */
      if (modus === 'pfeil') {
        M.schemaFlaeche(c, W, H, { raster: true, weite: pc / 2, ton: 'phy' }); /* Labor-Look T3: Karoraster im Maßstab (½ cm) */
        const kx = W * .34, ky = H * .58, kw = pc * 4, kh = pc * 3, P = { x: kx + pp.x * kw, y: ky + pp.y * kh };
        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(kx - kw / 2 + 5, ky - kh / 2 + 5, kw, kh);
        M.holz(c, k2 => { k2.beginPath(); k2.rect(kx - kw / 2, ky - kh / 2, kw, kh); }, kx - kw / 2, ky - kh / 2, kw, kh);
        c.strokeStyle = 'rgba(90,55,20,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(kx - kw / 2, ky - kh / 2); c.lineTo(kx + kw / 2, ky + kh / 2); c.moveTo(kx + kw / 2, ky - kh / 2); c.lineTo(kx - kw / 2, ky + kh / 2); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.85)'; schrift(c, 13 * k, 700); c.textAlign = 'center'; c.fillText('Kiste', kx, ky + kh / 2 - 8 * k);
        const T = spitze(P, pf, s); geo = { P, tip: T, kiste: { x: kx, y: ky, w: kw, h: kh } };
        c.strokeStyle = mut; c.setLineDash([5, 5]); c.lineWidth = 1.3; c.beginPath(); c.moveTo(P.x, P.y); c.lineTo(P.x + pc * 2, P.y); c.stroke(); c.setLineDash([]);
        if (pf.b > 0) { const wr = -pf.w * RAD; c.strokeStyle = M.hd('#7c3aed', '#c4b5fd'); c.lineWidth = 2; c.beginPath(); c.arc(P.x, P.y, pc * 1.3, Math.min(0, wr), Math.max(0, wr)); c.stroke();
          c.fillStyle = M.hd('#7c3aed', '#c4b5fd'); schrift(c, 13 * k, 800); c.textAlign = 'left'; if (Math.abs(pf.w) < 12) c.fillText('α = ' + zk(pf.w, 0) + '°', P.x + pc * 1.5, P.y + 20 * k); else c.fillText('α = ' + zk(pf.w, 0) + '°', P.x + pc * 1.45 * Math.cos(wr / 2), P.y + pc * 1.45 * Math.sin(wr / 2) + (pf.w >= 0 ? -2 : 12)); }
        if (pf.b > 0) L.pfeil(c, P.x, P.y, T.x, T.y, ROT, 5 * k, 16 * k);
        c.fillStyle = 'rgba(220,38,38,.18)'; c.beginPath(); c.arc(T.x, T.y, 18 * k, 0, 7); c.fill(); c.strokeStyle = ROT; c.lineWidth = 2; c.stroke();
        kugel(c, P.x, P.y, 7 * k, '#fde68a', '#b45309'); c.strokeStyle = '#111'; c.lineWidth = 1.5; c.beginPath(); c.arc(P.x, P.y, 7 * k, 0, 7); c.stroke();
        etikett(c, 'F = ' + N(pf.b, 1) + ' N', (P.x + T.x) / 2 - Math.sin(pf.w * RAD) * 26 * k, (P.y + T.y) / 2 - Math.cos(pf.w * RAD) * 26 * k, ROT, k);
        // Maßstabsbalken
        const by = H - 26 * k; c.fillStyle = ink; c.fillRect(16, by, pc, 4); c.fillRect(16, by - 6, 2, 16); c.fillRect(16 + pc - 2, by - 6, 2, 16); schrift(c, 12 * k, 700); c.textAlign = 'left'; c.fillText('1 cm ≙ ' + s + ' N', 24 + pc, by + 5);
        const cw = Math.min(W * .4, 420 * k), cx0 = W - cw - 14; karte(c, cx0, 14, cw, 210 * k); let y = 14 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText('Die drei Merkmale einer Kraft', cx0 + 16, y); y += 28 * k; schrift(c, 14 * k, 600);
        c.fillStyle = M.hd('#b45309', '#fbbf24'); c.fillText('● Angriffspunkt: Wo wirkt die Kraft am Körper?', cx0 + 16, y); y += 24 * k;
        c.fillStyle = M.hd('#7c3aed', '#c4b5fd'); c.fillText('∠ Richtung: α = ' + zk(pf.w, 0) + '° gegen die Waagerechte', cx0 + 16, y); y += 24 * k;
        c.fillStyle = ROT; c.fillText('→ Betrag: F = ' + N(pf.b) + ' N', cx0 + 16, y); y += 30 * k;
        c.fillStyle = mut; schrift(c, 13.5 * k, 600); y = umbruch(c, `Pfeillänge ${z(pf.b / s, 1)} cm · Maßstab 1 cm ≙ ${s} N → ${z(pf.b / s, 1)} · ${s} N = ${N(pf.b)} N`, cx0 + 16, y, cw - 30, 18 * k);
        c.fillText('Ziehe an der Pfeilspitze oder verschiebe den Angriffspunkt.', cx0 + 16, y + 4 * k);
      } else if (modus === 'para' && szen !== 'lampe') {
        const [f1, f2] = kr[szen], R = summe([f1, f2]), P = { x: W * .4, y: H * .55 };
        if (!gegen && R.b > 1) { verschub.x -= Math.cos(R.w * RAD) * Math.min(R.b, 900) * .12 * dt; verschub.y += Math.sin(R.w * RAD) * Math.min(R.b, 900) * .12 * dt; }
        szen === 'schiff' ? wasser(W, H, k) : schnee(W, H, k);
        const T1 = spitze(P, f1, s), T2 = spitze(P, f2, s), TR = spitze(P, R, s); geo = { P, t1: T1, t2: T2 };
        // Seile mit Zugtieren / Schleppern und Kraftmessern
        [[f1, T1], [f2, T2]].forEach(([f, T]) => { const w = -f.w * RAD, Lz = lang(f.b, s) + 160 * k, Ex = P.x + Math.cos(w) * Lz, Ey = P.y + Math.sin(w) * Lz;
          c.strokeStyle = szen === 'schiff' ? '#f8fafc' : '#7c4a1e'; c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(P.x, P.y); c.lineTo(Ex, Ey); c.stroke();
          kraftmesser(c, P.x + Math.cos(w) * (Lz - 125 * k), P.y + Math.sin(w) * (Lz - 125 * k), P.x + Math.cos(w) * (Lz - 40 * k), P.y + Math.sin(w) * (Lz - 40 * k), f.b, 1000, E, k);
          if (szen === 'schiff') rumpf(Ex + Math.cos(w) * 45 * k, Ey + Math.sin(w) * 45 * k, w, 96 * k, 32 * k, ['#991b1b', '#ef4444'], () => schlepperDeck(k), k);
          else hunde(Ex + Math.cos(w) * 52 * k, Ey + Math.sin(w) * 52 * k, w, k * 1.9); });
        const wk = R.b > 1 ? -R.w * RAD : 0;
        if (szen === 'schiff') rumpf(P.x - Math.cos(wk) * 70 * k, P.y - Math.sin(wk) * 70 * k, wk, 170 * k, 40 * k, ['#1e3a5f', '#3b6ea5'], () => frachterDeck(k), k);
        else schlitten(P.x - Math.cos(wk) * 44 * k, P.y - Math.sin(wk) * 44 * k, wk, k);
        // Kräfteparallelogramm
        c.strokeStyle = szen === 'schiff' ? 'rgba(255,255,255,.75)' : 'rgba(71,85,105,.75)'; c.setLineDash([7, 6]); c.lineWidth = 1.8; c.beginPath(); c.moveTo(T1.x, T1.y); c.lineTo(TR.x, TR.y); c.lineTo(T2.x, T2.y); c.stroke(); c.setLineDash([]);
        L.pfeil(c, P.x, P.y, T1.x, T1.y, BLAU, 5 * k, 16 * k); L.pfeil(c, P.x, P.y, T2.x, T2.y, GRUEN, 5 * k, 16 * k); if (R.b > .5) L.pfeil(c, P.x, P.y, TR.x, TR.y, ROT, 6.5 * k, 19 * k);
        if (gegen && R.b > .5) { const TG = spitze(P, { b: R.b, w: R.w + 180 }, s); L.pfeil(c, P.x, P.y, TG.x, TG.y, LILA, 5 * k, 16 * k); etikett(c, 'F_G = ' + N(R.b, 0) + ' ' + E + ' (Gegenkraft)', TG.x, TG.y + 22 * k, LILA, k); }
        for (const [T, col] of [[T1, BLAU], [T2, GRUEN]]) { c.fillStyle = col.replace(')', ',.18)').replace('rgb', 'rgba'); c.globalAlpha = .25; c.fillStyle = col; c.beginPath(); c.arc(T.x, T.y, 18 * k, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 2; c.stroke(); }
        kugel(c, P.x, P.y, 6 * k, '#fde68a', '#b45309');
        const seite = f1.w >= f2.w ? 1 : -1, lab = (f, T, sg) => { const a = -f.w * RAD, nx = Math.sin(a) * sg, ny = -Math.cos(a) * sg; return [(P.x + T.x) / 2 + nx * 30 * k, (P.y + T.y) / 2 + ny * 30 * k]; };
        const [l1x, l1y] = lab(f1, T1, seite), [l2x, l2y] = lab(f2, T2, -seite); etikett(c, 'F₁ = ' + N(f1.b, 0) + ' ' + E, l1x, l1y, BLAU, k); etikett(c, 'F₂ = ' + N(f2.b, 0) + ' ' + E, l2x, l2y, GRUEN, k); if (R.b > .5) etikett(c, 'F_R = ' + N(R.b, 0) + ' ' + E, TR.x + 14 * k, TR.y, ROT, k, 'left');
        const cw = Math.min(W * .36, 380 * k), cx0 = 14, cy0 = 14; karte(c, cx0, cy0, cw, 176 * k); let y = cy0 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText(szen === 'schiff' ? 'Schiff mit zwei Schleppern' : 'Hundeschlitten', cx0 + 16, y); y += 26 * k; schrift(c, 14 * k, 600);
        c.fillStyle = BLAU; c.fillText('F₁ = ' + N(f1.b, 0) + ' ' + E, cx0 + 16, y); c.fillStyle = GRUEN; c.fillText('F₂ = ' + N(f2.b, 0) + ' ' + E, cx0 + cw / 2, y); y += 23 * k;
        c.fillStyle = mut; c.fillText('Winkel zwischen F₁ und F₂: γ = ' + zk(zwischen(f1.w, f2.w), 0) + '°', cx0 + 16, y); y += 23 * k;
        c.fillStyle = ROT; schrift(c, 15 * k, 800); c.fillText('Resultierende F_R = ' + N(R.b, 0) + ' ' + E, cx0 + 16, y); y += 23 * k;
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); umbruch(c, gegen ? 'Gleichgewicht: Die Gegenkraft hebt F_R auf – der Körper bleibt in Ruhe (oder fährt gleichförmig weiter).' : 'Der ' + (szen === 'schiff' ? 'Frachter' : 'Schlitten') + ' bewegt sich in Richtung der Resultierenden.', cx0 + 16, y, cw - 30, 16 * k);
        const by = H - 22 * k; c.fillStyle = szen === 'schiff' ? '#fff' : ink; c.fillRect(16, by, pc, 4); c.textAlign = 'left'; schrift(c, 12 * k, 700); c.textAlign = 'left'; c.fillText('1 cm ≙ ' + s + ' ' + E, 24 + pc, by + 5);
      } else if (modus === 'para') {
        const l = lampe(), P = l.P; geo = {};
        M.schemaFlaeche(c, W, H, { ton: 'phy' }); /* Labor-Look T3 */
        const dg = c.createLinearGradient(0, l.decke - 26 * k, 0, l.decke); dg.addColorStop(0, '#9ca3af'); dg.addColorStop(1, '#e5e7eb'); c.fillStyle = dg; c.fillRect(0, 0, W, l.decke);
        c.strokeStyle = 'rgba(0,0,0,.15)'; for (let x = 0; x < W; x += 18) { c.beginPath(); c.moveTo(x, l.decke - 10); c.lineTo(x + 10, l.decke); c.stroke(); }
        for (const Q of [l.A, l.B]) { c.strokeStyle = '#374151'; c.lineWidth = 3 * k; c.beginPath(); c.arc(Q.x, Q.y + 6 * k, 6 * k, Math.PI, 0, true); c.stroke(); c.fillStyle = 'rgba(37,99,235,.15)'; c.beginPath(); c.arc(Q.x, Q.y + 6 * k, 22 * k, 0, 7); c.fill(); c.fillStyle = mut; schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText('↔', Q.x, Q.y + 36 * k); }
        for (const [Q, F] of [[l.A, l.F1], [l.B, l.F2]]) { c.strokeStyle = '#78716c'; c.lineWidth = 2.2 * k; c.beginPath(); c.moveTo(Q.x, Q.y + 10 * k); c.lineTo(P.x, P.y); c.stroke();
          const t0 = .25, t1 = .62; kraftmesser(c, Q.x + (P.x - Q.x) * t0, Q.y + 10 * k + (P.y - Q.y - 10 * k) * t0, Q.x + (P.x - Q.x) * t1, Q.y + 10 * k + (P.y - Q.y - 10 * k) * t1, F, Math.max(100, Math.ceil(F / 50) * 50), 'N', k); }
        // Lampe
        const ly = P.y + 46 * k; c.strokeStyle = '#111827'; c.lineWidth = 2; c.beginPath(); c.moveTo(P.x, P.y); c.lineTo(P.x, ly - 22 * k); c.stroke();
        M.leuchten(c, P.x, ly + 8 * k, 120 * k, [255, 214, 120], .45); const sg = c.createLinearGradient(P.x - 34 * k, 0, P.x + 34 * k, 0); sg.addColorStop(0, '#065f46'); sg.addColorStop(.45, '#10b981'); sg.addColorStop(1, '#064e3b');
        c.fillStyle = sg; c.beginPath(); c.moveTo(P.x - 9 * k, ly - 24 * k); c.lineTo(P.x + 9 * k, ly - 24 * k); c.lineTo(P.x + 36 * k, ly + 4 * k); c.lineTo(P.x - 36 * k, ly + 4 * k); c.closePath(); c.fill(); kugel(c, P.x, ly + 8 * k, 9 * k, '#fffbea', '#facc15');
        const s2 = ms.lampe, T1 = spitze(P, { b: l.F1, w: l.w1 }, s2), T2 = spitze(P, { b: l.F2, w: l.w2 }, s2), TG = spitze(P, { b: l.G, w: -90 }, s2), TR = spitze(P, { b: l.G, w: 90 }, s2);
        c.strokeStyle = 'rgba(71,85,105,.7)'; c.setLineDash([7, 6]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(T1.x, T1.y); c.lineTo(TR.x, TR.y); c.lineTo(T2.x, T2.y); c.stroke(); c.setLineDash([]);
        L.pfeil(c, P.x, P.y, T1.x, T1.y, BLAU, 4.5 * k, 15 * k); L.pfeil(c, P.x, P.y, T2.x, T2.y, GRUEN, 4.5 * k, 15 * k); c.globalAlpha = .55; L.pfeil(c, P.x, P.y, TR.x, TR.y, ROT, 5 * k, 16 * k); c.globalAlpha = 1; L.pfeil(c, P.x, P.y, TG.x, TG.y, LILA, 5 * k, 16 * k);
        kugel(c, P.x, P.y, 6 * k, '#fde68a', '#b45309');
        etikett(c, 'F₁ = ' + N(l.F1, 0) + ' N', T1.x - 8 * k, T1.y + 20 * k, BLAU, k, 'right'); etikett(c, 'F₂ = ' + N(l.F2, 0) + ' N', T2.x + 8 * k, T2.y + 20 * k, GRUEN, k, 'left'); etikett(c, 'G = ' + N(l.G, 0) + ' N', TG.x + 12 * k, TG.y - 4 * k, LILA, k, 'left');
        const cw = Math.min(W * .34, 360 * k), cx0 = W - cw - 14; karte(c, cx0, l.decke + 14, cw, 196 * k); let y = l.decke + 14 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText('Lampe an zwei Seilen', cx0 + 16, y); y += 25 * k; schrift(c, 14 * k, 600);
        c.fillStyle = LILA; c.fillText('Gewichtskraft G = m · g = ' + zk(la.m, 1) + ' kg · 9,81 N/kg = ' + N(l.G) + ' N', cx0 + 16, y); y += 22 * k;
        c.fillStyle = BLAU; c.fillText('Seil 1: F₁ = ' + N(l.F1) + ' N', cx0 + 16, y); c.fillStyle = GRUEN; c.fillText('Seil 2: F₂ = ' + N(l.F2) + ' N', cx0 + cw / 2, y); y += 22 * k;
        c.fillStyle = mut; c.fillText('Winkel zwischen den Seilen: ' + zk(zwischen(l.w1, l.w2), 0) + '°', cx0 + 16, y); y += 24 * k;
        schrift(c, 12.5 * k, 600); umbruch(c, 'Gleichgewicht: F₁ und F₂ ergeben zusammen eine Kraft, die genau so groß ist wie G und nach oben zeigt (rot). Je flacher die Seile, desto größer die Seilkräfte!', cx0 + 16, y, cw - 30, 16 * k);
        c.fillStyle = mut; schrift(c, 12 * k, 600); c.textAlign = 'center'; c.fillText('Haken verschieben (↔) · Lampe nach oben oder unten ziehen', W * .4, H - 14 * k);
      } else {
        // Wechselwirkung: zwei Personen auf Skateboards ziehen an einem Seil
        if (ww.laeuft) { ww.v1 += ww.F / ww.m1 * dt; ww.v2 -= ww.F / ww.m2 * dt; ww.x1 += ww.v1 * dt; ww.x2 += ww.v2 * dt;
          if (ww.x2 - ww.x1 <= .8) { ww.laeuft = false; ww.v1 = ww.v2 = 0; wwFertig = { m1: ww.m1, m2: ww.m2, F: ww.F, s1: ww.x1 + 2, s2: 2 - ww.x2 }; v.aktualisiere(); } }
        const ty = M.labor(c, W, H, .8, { raum: true }), pxm = W * .1, mx = W * .42, xa = mx + ww.x1 * pxm, xb = mx + ww.x2 * pxm;
        c.strokeStyle = mut; c.setLineDash([4, 6]); c.lineWidth = 1.5; for (const x0 of [mx - 2 * pxm, mx + 2 * pxm]) { c.beginPath(); c.moveTo(x0, ty - 150 * k); c.lineTo(x0, ty + 10); c.stroke(); } c.setLineDash([]);
        c.fillStyle = mut; schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText('Start A', mx - 2 * pxm, ty + 24 * k); c.fillText('Start B', mx + 2 * pxm, ty + 24 * k);
        const ha = person(xa, ty, ['#f97316'], 1, k, 'hell', 'hellbraun', { haare: 'zopf' }), hb = person(xb, ty, ['#16a34a'], -1, k, 'braun', 'schwarz', { haare: 'kurz', kleidung: 'hoodie' });
        c.strokeStyle = '#a16207'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(ha.x - 10 * k, ha.y + 2 * k); c.lineTo(hb.x + 10 * k, hb.y + 2 * k); c.stroke();
        if (hb.x - ha.x > 110 * k) kraftmesser(c, (ha.x + hb.x) / 2 - 40 * k, ha.y + 2 * k, (ha.x + hb.x) / 2 + 40 * k, ha.y + 2 * k, ww.F, 200, 'N', k);
        // Kraftpfeile mit Angriffspunkt an der jeweiligen Hand (Maßstab 1 cm ≙ 50 N); die beiden Kräfte wirken auf verschiedene Körper
        const lf = ww.F / 50 * pxcm(), ya = ha.y - 13 * k, yb = hb.y + 15 * k;
        for (const [P0, y0, d, col] of [[ha, ya, 1, ROT], [hb, yb, -1, BLAU]]) { c.strokeStyle = col; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(P0.x, P0.y); c.lineTo(P0.x, y0); c.stroke(); c.setLineDash([]); L.pfeil(c, P0.x, y0, P0.x + d * lf, y0, col, 5 * k, 15 * k); kugel(c, P0.x, P0.y + 2 * k, 4.5 * k, '#fde68a', '#b45309'); }
        etikett(c, 'Kraft von B auf A: ' + N(ww.F, 0) + ' N', xa, ha.y - 120 * k, ROT, k * .9); etikett(c, 'Kraft von A auf B: ' + N(ww.F, 0) + ' N', xb, hb.y - 150 * k, BLAU, k * .9);
        c.fillStyle = mut; schrift(c, 11 * k, 600); c.textAlign = 'left'; c.fillText('Pfeile: 1 cm ≙ 50 N · gelber Punkt = Angriffspunkt', 16, H - 12 * k);
        c.fillStyle = ink; schrift(c, 14 * k, 700); c.textAlign = 'center'; c.fillText('A: ' + ww.m1 + ' kg', xa, ty + 42 * k); c.fillText('B: ' + ww.m2 + ' kg', xb, ty + 42 * k);
        const cw = Math.min(W * .4, 420 * k), cx0 = W - cw - 14; karte(c, cx0, 14, cw, 150 * k); let y = 14 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText('Wechselwirkungsprinzip', cx0 + 16, y); y += 24 * k; schrift(c, 13.5 * k, 600); c.fillStyle = mut;
        c.fillText(`A: a = F/m = ${N(ww.F / ww.m1, 2)} m/s² · v = ${N(Math.abs(ww.v1), 2)} m/s`, cx0 + 16, y); y += 21 * k;
        c.fillText(`B: a = F/m = ${N(ww.F / ww.m2, 2)} m/s² · v = ${N(Math.abs(ww.v2), 2)} m/s`, cx0 + 16, y); y += 23 * k;
        c.fillStyle = ink; y = umbruch(c, wwFertig ? `Getroffen! A rollte ${z(wwFertig.s1, 2)} m, B rollte ${z(wwFertig.s2, 2)} m.` : 'Nur A zieht am Seil – trotzdem rollen beide los.', cx0 + 16, y, cw - 30, 18 * k);
      }
    });

    const box = h('div');
    const msWahl = () => v.wahl(MSO[key()].map(x => [x, '1 cm ≙ ' + x + ' ' + einh()]), ms[key()], w => { ms[key()] = w; });
    const baue = () => { box.innerHTML = '';
      if (modus === 'pfeil') box.append(v.titel('Maßstab'), msWahl(), v.titel('Kraft ändern'),
        h('div', { class: 'reihe' }, v.knopf('− 5 N', () => { pf.b = Math.max(0, pf.b - 5); }), v.knopf('+ 5 N', () => { pf.b = Math.min(200, pf.b + 5); }), v.knopf('↺ 15°', () => { pf.w += 15; }), v.knopf('↻ 15°', () => { pf.w -= 15; })),
        v.wahl([[true, 'Einrasten an'], [false, 'frei']], raster, w => { raster = w; }), v.text('Ziehe an der roten Pfeilspitze. Den Angriffspunkt (gelber Punkt) kannst du auf der Kiste verschieben.'));
      else if (modus === 'para') { box.append(v.titel('Beispiel'), v.wahl([['schlitten', '🐕 Hundeschlitten'], ['schiff', '🚢 Schiff mit zwei Schleppern'], ['lampe', '💡 Lampe an zwei Seilen']], szen, w => { szen = w; gegen = false; baue(); }), v.titel('Maßstab'), msWahl());
        if (szen === 'lampe') box.append(v.slider({ label: 'Masse der Lampe', min: 1, max: 15, step: .5, wert: la.m, einheit: 'kg', format: x => zk(x, 1), onInput: x => { la.m = x; } }),
          h('div', { class: 'reihe' }, v.knopf('Seile steil', () => { la.a = .06; la.b = .06; la.t = .42; }), v.knopf('Seile flach', () => { la.a = .3; la.b = .3; la.t = .07; lampeFlach = true; })));
        else box.append(v.knopf(gegen ? '⚖ Gegenkraft ausblenden' : '⚖ Gegenkraft einzeichnen (Gleichgewicht)', () => { gegen = !gegen; if (gegen) gegenGesehen = szen; baue(); }),
          h('div', { class: 'reihe' }, v.knopf('gleiche Richtung', () => { kr[szen][1].w = kr[szen][0].w; }), v.knopf('rechter Winkel', () => { kr[szen][1].w = kr[szen][0].w - 90; }), v.knopf('entgegengesetzt', () => { kr[szen][1].w = kr[szen][0].w + 180; })),
          v.wahl([[true, 'Einrasten an'], [false, 'frei']], raster, w => { raster = w; }), v.text('Ziehe an den Pfeilspitzen von F₁ (blau) und F₂ (grün).')); }
      else box.append(v.slider({ label: 'Masse von A', min: 25, max: 100, step: 5, wert: ww.m1, einheit: 'kg', onInput: x => { ww.m1 = x; } }), v.slider({ label: 'Masse von B', min: 25, max: 100, step: 5, wert: ww.m2, einheit: 'kg', onInput: x => { ww.m2 = x; } }),
        v.slider({ label: 'Zugkraft von A', min: 20, max: 200, step: 10, wert: ww.F, einheit: 'N', onInput: x => { ww.F = x; } }),
        h('div', { class: 'reihe' }, v.knopf('▶ Ziehen!', () => { Object.assign(ww, { x1: -2, x2: 2, v1: 0, v2: 0, laeuft: true }); wwFertig = null; }, 'prim'), v.knopf('↺ Zurück zum Start', () => { Object.assign(ww, { x1: -2, x2: 2, v1: 0, v2: 0, laeuft: false }); wwFertig = null; })),
        v.text('Die Skateboards rollen fast reibungsfrei. A zieht, B hält das Seil nur fest.'));
    };
    const modusW = v.wahl([['pfeil', '→ Kraftpfeile zeichnen'], ['para', '⇉ Kräfte zusammensetzen'], ['ww', '⇄ Wechselwirkung']], modus, w => { modus = w; baue(); });
    v.regler.append(v.titel('Was möchtest du untersuchen?'), modusW, box);
    baue();
    const R0 = () => summe(kr.schlitten);
    v.schritte([
      { text: 'Zeichne mit dem Maßstab <b>1 cm ≙ 10 N</b> eine Kraft von <b>50 N waagerecht nach rechts</b>. Wie lang ist der Pfeil?', pruef: () => modus === 'pfeil' && ms.pfeil === 10 && Math.abs(pf.b - 50) < 1 && Math.abs(zwischen(pf.w, 0)) < 3, ziel: 'F = 50 N, α = 0°, Maßstab 1 cm ≙ 10 N.' },
      { text: 'Stelle den Maßstab auf <b>1 cm ≙ 20 N</b>. Was ändert sich am Pfeil – und was nicht?', pruef: () => modus === 'pfeil' && ms.pfeil === 20 && Math.abs(pf.b - 50) < 1 },
      { text: 'Zeichne eine Kraft von <b>40 N</b>, die unter <b>45°</b> nach rechts oben zieht.', pruef: () => modus === 'pfeil' && Math.abs(pf.b - 40) < 1.5 && Math.abs(zwischen(pf.w, 45)) < 3 },
      { text: '<b>Hundeschlitten:</b> Beide Hundegespanne ziehen mit je <b>300 N</b>, der Winkel zwischen den Seilen ist <b>60°</b>. Wie groß ist die Resultierende?', pruef: () => modus === 'para' && szen === 'schlitten' && Math.abs(kr.schlitten[0].b - 300) < 6 && Math.abs(kr.schlitten[1].b - 300) < 6 && Math.abs(zwischen(kr.schlitten[0].w, kr.schlitten[1].w) - 60) < 3, tipp: 'Die Resultierende ist die Diagonale im Kräfteparallelogramm. Sie ist kleiner als 300 N + 300 N = 600 N.' },
      { text: '<b>Schiff:</b> Zeichne die <b>Gegenkraft</b> ein, die dem Schiff Gleichgewicht gibt (z. B. eine Ankerkette).', pruef: () => gegenGesehen === 'schiff' },
      { text: '<b>Lampe:</b> Mache die Seile immer flacher. Was passiert mit den Seilkräften? Werden sie größer als die Gewichtskraft?', pruef: () => lampeFlach, tipp: 'Ziehe die Haken weit auseinander und die Lampe nach oben.' },
      { text: '<b>Wechselwirkung:</b> Wähle verschiedene Massen für A und B und lass A ziehen. Wer rollt weiter?', pruef: () => wwFertig && wwFertig.m1 !== wwFertig.m2 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => { const R = R0(), S = summe(kr.schiff), l = lampe();
      return [v.tabelle(['Beispiel', 'F₁', 'F₂', 'Winkel γ', 'Resultierende F_R'], [
        ['Hundeschlitten', N(kr.schlitten[0].b, 0) + ' N', N(kr.schlitten[1].b, 0) + ' N', zk(zwischen(kr.schlitten[0].w, kr.schlitten[1].w), 0) + '°', N(R.b, 0) + ' N'],
        ['Schiff', N(kr.schiff[0].b, 0) + ' kN', N(kr.schiff[1].b, 0) + ' kN', zk(zwischen(kr.schiff[0].w, kr.schiff[1].w), 0) + '°', N(S.b, 0) + ' kN'],
        ['Lampe (G = ' + N(l.G, 0) + ' N)', N(l.F1, 0) + ' N', N(l.F2, 0) + ' N', zk(zwischen(l.w1, l.w2), 0) + '°', N(l.G, 0) + ' N nach oben']]),
        wwFertig ? v.tabelle(['Person', 'Masse', 'Kraft', 'Beschleunigung', 'Weg bis zum Treffen'], [['A (zieht)', wwFertig.m1 + ' kg', wwFertig.F + ' N', N(wwFertig.F / wwFertig.m1, 2) + ' m/s²', z(wwFertig.s1, 2) + ' m'], ['B (hält fest)', wwFertig.m2 + ' kg', wwFertig.F + ' N', N(wwFertig.F / wwFertig.m2, 2) + ' m/s²', z(wwFertig.s2, 2) + ' m']]) : '',
        v.merke('Kraftpfeil:', 'Eine Kraft wird durch einen Pfeil dargestellt: Er beginnt am Angriffspunkt, zeigt in die Richtung der Kraft, und seine Länge gibt im gewählten Maßstab den Betrag an. Einheit: 1 Newton (1 N).'),
        v.merke('Kräfte zusammensetzen:', 'Zwei Kräfte mit gemeinsamem Angriffspunkt ergeben die Resultierende F_R als Diagonale des Kräfteparallelogramms. Gleiche Richtung: F_R = F₁ + F₂. Entgegengesetzt: F_R = F₁ − F₂. Rechter Winkel: F_R = √(F₁² + F₂²).'),
        v.merke('Gleichgewicht:', 'Ein Körper ist im Kräftegleichgewicht, wenn sich alle Kräfte an ihm aufheben (F_R = 0). Dann bleibt er in Ruhe oder bewegt sich gleichförmig geradeaus.'),
        v.merke('Wechselwirkungsprinzip:', 'Übt A eine Kraft auf B aus, so übt B eine gleich große, entgegengesetzte Kraft auf A aus. Die beiden Kräfte wirken auf verschiedene Körper – deshalb heben sie sich nicht auf. Der leichtere Körper wird stärker beschleunigt.')]; });
    v.intern = { summe, seil: (G, a1, a2) => seilKraefte(G, { x: -Math.cos(a1 * RAD), y: Math.sin(a1 * RAD) }, { x: Math.cos(a2 * RAD), y: Math.sin(a2 * RAD) }),
      ww: (m1, m2, F) => { let x1 = -2, x2 = 2, v1 = 0, v2 = 0; const dt = .001; while (x2 - x1 > .8) { v1 += F / m1 * dt; v2 -= F / m2 * dt; x1 += v1 * dt; x2 += v2 * dt; } return { s1: x1 + 2, s2: 2 - x2 }; },
      setze: (mo, sz) => { modus = mo; if (sz) szen = sz; modusW.setze(mo); baue(); }, pf, kr, la };
  }
});

// =====================================================================
// 5) Arbeit, Energie und Leistung
// Hubarbeit W = F·s = m·g·h (g = 9,81 N/kg). Feste Rolle: F = G, s = h. Flaschenzug mit n tragenden Seilstücken: F = G/n, s = n·h.
// Schiefe Ebene (reibungsfrei): F = G·sin α, s = h/sin α. Goldene Regel: Was man an Kraft spart, muss man an Weg zusetzen.
// Leistung P = W/t. Energieerhaltung beim Pendel / bei der Achterbahn; Reibung wandelt in innere Energie um.
// =====================================================================
const METH = { rolle: { name: 'feste Rolle', n: 1 }, fz2: { name: 'Flaschenzug, 2 Seilstücke', n: 2 }, fz4: { name: 'Flaschenzug, 4 Seilstücke', n: 4 }, ebene: { name: 'schiefe Ebene', n: 0 } };
const hubWerte = (m, hh, meth, alpha) => { const G = m * g; if (meth === 'ebene') { const sa = Math.sin(alpha * RAD), F = G * sa, s = hh / sa; return { G, F, s, W: F * s }; } const n = METH[meth].n; return { G, F: G / n, s: hh * n, W: G / n * hh * n }; };
const BAHN = [[0, 25], [12, 2], [22, 15], [31, 3], [40, 28]];
const bahnY = x => { x = L.clamp(x, 0, 40); let i = 0; while (i < BAHN.length - 2 && x > BAHN[i + 1][0]) i++; const [x0, y0] = BAHN[i], [x1, y1] = BAHN[i + 1], u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * u)) / 2; };
const bahnS = x => (bahnY(x + .01) - bahnY(x - .01)) / .02;
L.versuch({ id: 'arbeitenergie', fach: 'physik', bereich: 'Energie & Messen', icon: '🏗️', titel: 'Arbeit, Energie und Leistung', jg: '8–10',
  kurz: 'Eine Kiste mit fester Rolle, Flaschenzug oder über die schiefe Ebene hochziehen: Kraft, Weg, Arbeit und Leistung messen. Treppenlauf-Leistung bestimmen. Energieumwandlung bei Pendel und Achterbahn mit Reibung.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'heben', meth = 'rolle', m = 10, hz = 2, alpha = 30, tz = 4, seil = 0, t = 0, laeuft = false, fertig = false, zug = null, zeit = 0, griff = 0, geo = {};
    const mess = [], treppe = [];
    const tr = { m: 50, h: 6, t: 8, stopp: null, lauf: -1 };
    let es = 'pendel', reib = 0, pend = { th: 40 * RAD, om: 0, E0: 0 }, bahn = { x: 1, v: 0, E0: 0 }, eiMax = 0, zugE = false, reibGesehen = false;
    const PM = .5, PL = 1.2, BM = 400;
    const hw = () => hubWerte(m, hz, meth, alpha);
    const zurueck = () => { seil = 0; t = 0; laeuft = false; fertig = false; griff = 0; };
    const pendE = () => { const Ep = PM * g * PL * (1 - Math.cos(pend.th)), Ek = .5 * PM * (PL * pend.om) ** 2; return { Ep, Ek, Ei: Math.max(0, pend.E0 - Ep - Ek), E0: pend.E0 }; };
    const bahnE = () => { const Ep = BM * g * bahnY(bahn.x), Ek = .5 * BM * bahn.v ** 2; return { Ep, Ek, Ei: Math.max(0, bahn.E0 - Ep - Ek), E0: bahn.E0 }; };
    const pendStart = th => { pend.th = th; pend.om = 0; pend.ei = 0; pend.E0 = PM * g * PL * (1 - Math.cos(th)); eiMax = 0; };
    const bahnStart = x => { bahn.x = x; bahn.v = 0; bahn.ei = 0; bahn.E0 = BM * g * bahnY(x); eiMax = 0; };
    pendStart(40 * RAD); bahnStart(1);
    const ziehen = ds => { if (fertig || ds <= 0) return; const W0 = hw(); seil = Math.min(W0.s, seil + ds); if (seil >= W0.s - 1e-9) { fertig = true; laeuft = false; mess.push({ meth, m, h: hz, alpha, F: W0.F, s: W0.s, W: W0.W, t: Math.max(t, .05), P: W0.W / Math.max(t, .05) }); v.aktualisiere(); } };
    v.zeiger(C.cv, {
      down: q => { const k = skal(C);
        if (modus === 'heben' && geo.hand && Math.hypot(q.x - geo.hand.x, q.y - geo.hand.y) < 50 * k && !fertig) zug = { y: q.y };
        if (modus === 'energie') { if (es === 'pendel' && geo.bob && Math.hypot(q.x - geo.bob.x, q.y - geo.bob.y) < 40 * k) zugE = true; if (es === 'bahn' && geo.wagen && Math.hypot(q.x - geo.wagen.x, q.y - geo.wagen.y) < 50 * k) zugE = true; } },
      move: q => { if (zug) { const dy = q.y - zug.y; if (dy > 0) { ziehen(dy / geo.pxm); griff = Math.min(1, griff + dy / (geo.hub || 100)); } zug.y = q.y; if (griff >= 1) { griff = 0; } }
        if (zugE && es === 'pendel') pendStart(L.clamp(Math.atan2(q.x - geo.pv.x, q.y - geo.pv.y), -80 * RAD, 80 * RAD));
        if (zugE && es === 'bahn') bahnStart(L.clamp((q.x - geo.bx0) / geo.bpx, 0, 40)); },
      up: () => { zug = null; griff = 0; zugE = false; v.aktualisiere(); } });

    const kiste = (x, y, s, w, k) => { c.save(); c.translate(x, y); c.rotate(w || 0); M.holz(c, k2 => { k2.beginPath(); k2.rect(-s / 2, -s, s, s); }, -s / 2, -s, s, s);
      c.strokeStyle = 'rgba(90,55,20,.65)'; c.lineWidth = 3 * k; c.strokeRect(-s / 2 + 3, -s + 3, s - 6, s - 6); c.beginPath(); c.moveTo(-s / 2 + 4, -4); c.lineTo(s / 2 - 4, -s + 4); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; schrift(c, s * .22, 800); c.textAlign = 'center'; c.fillText(zk(m, 1) + ' kg', 0, -s * .4); c.restore(); };
    /* Rolle: Aluminiumscheibe mit Rille (dunkler Ring), Nabe und Achse; Glanz oben links */
    const rolle = (x, y, r, k) => { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x + 1.5, y + 2, r, 0, 7); c.fill(); kugel(c, x, y, r, '#f8fafc', '#5b6573'); c.strokeStyle = '#334155'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(30,41,59,.55)'; c.lineWidth = Math.max(1.5, r * .12); c.beginPath(); c.arc(x, y, r * .82, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * .66, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
      kugel(c, x, y, r * .26, '#e2e8f0', '#1f2937'); kugel(c, x, y, r * .1, '#94a3b8', '#0b0f14'); };
    const balken = (W, H, k, wert, max, farbe, x, y, bw, bh, name, txt) => { const hb = L.clamp(wert / max, 0, 1.2) * bh, gr = c.createLinearGradient(0, y + bh - hb, 0, y + bh); gr.addColorStop(0, farbe[0]); gr.addColorStop(1, farbe[1]);
      c.fillStyle = gr; c.fillRect(x, y + bh - hb, bw, hb); c.strokeStyle = 'rgba(0,0,0,.2)'; c.strokeRect(x, y + bh - hb, bw, hb);
      c.fillStyle = L.farbe('text'); schrift(c, 12.5 * k, 800); c.textAlign = 'center'; c.fillText(txt, x + bw / 2, y + bh - hb - 6); c.fillStyle = L.farbe('muted'); schrift(c, 11.5 * k, 700); const nm = name.replace(/- /g, '-');
      if (c.measureText(nm).width <= bw + 14) c.fillText(nm, x + bw / 2, y + bh + 16 * k); else umbruch(c, name, x + bw / 2, y + bh + 16 * k, bw + 14, 14 * k); };

    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted');
      if (modus === 'heben') {
        const V = hw(); if (laeuft) ziehen(V.s / tz * dt); if (seil > 0 && !fertig) t += dt;
        const pos = Math.min(hz, seil / V.s * hz), ty = M.labor(c, W, H, .9, { raum: true }), cs = 64 * k;
        let handX, handY;
        if (meth !== 'ebene') {
          const pxm = Math.max(20, (ty - 50 * k - cs - 120 * k) / hz), by = ty - hz * pxm - cs - 110 * k, n = METH[meth].n, d = 30 * k, cxk = W * .27, x0 = n === 1 ? cxk : cxk - (n - 1) * d / 2, xs = i => x0 + i * d;
          geo.pxm = pxm; const top = ty - pos * pxm - cs, yT = by + 22 * k, yB = top - 26 * k;
          /* Hubgerüst: zwei Vierkant-Stahlpfosten mit Fußplatten, oben ein Querträger; Licht von links, Schlagschatten auf dem Tisch */
          for (const px of [W * .07, W * .5]) { M.schatten(c, px + 5 * k, ty + 1, 70 * k, 5 * k, .32); c.fillStyle = L.pg.verlauf(c, px, 0, px + 10 * k, 0, ['#9aa3ad', '#6b7480', '#3e4650', '#2a3038']); c.fillRect(px, by - 14 * k, 10 * k, ty - by + 14 * k);
            c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(px + 1, by - 12 * k, 1.4, ty - by + 8 * k); c.fillStyle = L.pg.verlauf(c, 0, ty - 7 * k, 0, ty, ['#5b6470', '#2a313b', '#14181e']); L.rr(c, px - 18 * k, ty - 7 * k, 46 * k, 7 * k, 2); c.fill(); }
          c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(W * .07, by - 2 * k, W * .43 + 10 * k, 4 * k); metall(c, W * .07, by - 16 * k, W * .43 + 10 * k, 14 * k); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(W * .07, by - 16 * k, W * .43 + 10 * k, 1.2);
          c.strokeStyle = '#a16207'; c.lineWidth = 2.6 * k;
          if (n === 1) { c.beginPath(); c.moveTo(xs(0), top); c.lineTo(xs(0), yT); c.arc(xs(.5), yT, d / 2, Math.PI, 0); c.stroke(); }
          else { c.beginPath(); c.moveTo(xs(0), by - 2 * k); c.lineTo(xs(0), yB); for (let i = 0; i < n; i++) { if (i % 2 === 0) c.arc(xs(i + .5), yB, d / 2, Math.PI, 0, true); else c.arc(xs(i + .5), yT, d / 2, Math.PI, 0); c.lineTo(xs(i + 1), i % 2 === 0 ? yT : yB); } c.stroke();
            c.strokeStyle = '#475569'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(xs(0), yB); c.lineTo(xs(n - 1), yB); c.moveTo(cxk, yB); c.lineTo(cxk, top); c.stroke();
            for (let i = 0; i < n; i += 2) rolle(xs(i + .5), yB, d / 2 - 1, k); }
          for (let i = n === 1 ? 0 : 1; i < n; i += 2) { c.strokeStyle = '#475569'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(xs(i + .5), by - 2 * k); c.lineTo(xs(i + .5), yT); c.stroke(); rolle(xs(i + .5), yT, d / 2 - 1, k); }
          const xe = xs(n); handX = xe; const hubL = Math.min(150 * k, ty - yT - 230 * k); geo.hub = hubL;
          handY = yT + 150 * k + (zug ? griff * hubL : laeuft ? (Math.sin(zeit * 7) * .5 + .5) * hubL : 0);
          c.strokeStyle = '#a16207'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(xe, yT); c.lineTo(xe, handY + 30 * k); c.quadraticCurveTo(xe, ty - 10 * k, xe + 30 * k, ty - 6 * k); c.stroke();
          if (V.F > 0) kraftmesser(c, xe, yT + 30 * k, xe, yT + 120 * k, seil > 0 || laeuft || zug ? V.F : 0, Math.max(50, Math.ceil(V.F / 50) * 50) * 1.0, 'N', k);
          kiste(cxk, ty - pos * pxm, cs, 0, k);
          // Bemaßung h
          const mxh = W * .12; c.strokeStyle = mut; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(mxh, ty); c.lineTo(mxh, ty - hz * pxm); c.stroke(); c.setLineDash([]); L.pfeil(c, mxh, ty - 2, mxh, ty - hz * pxm, mut, 1.5, 9); L.pfeil(c, mxh, ty - hz * pxm, mxh, ty - 2, mut, 1.5, 9);
          c.fillStyle = mut; schrift(c, 12 * k, 700); c.textAlign = 'left'; c.fillText('h = ' + z(hz, 2) + ' m', mxh + 6, ty - hz * pxm / 2);
        } else {
          const sa = Math.sin(alpha * RAD), ca = Math.cos(alpha * RAD), pxm = Math.max(10, Math.min((ty - 80 * k - cs * 1.2) / hz, (W * .44 - cs) / (hz / Math.tan(alpha * RAD)))); geo.pxm = pxm;
          const sp = V.s * pxm, rx0 = W * .06 + cs * .6, d = { x: ca, y: -sa }, nv = { x: -sa, y: -ca }, uT = sp + cs * .75, T = { x: rx0 + d.x * uT, y: ty + d.y * uT };
          M.holz(c, k2 => { k2.beginPath(); k2.moveTo(rx0, ty); k2.lineTo(T.x, T.y); k2.lineTo(T.x, ty); k2.closePath(); }, rx0, T.y, T.x - rx0, ty - T.y);
          const u = pos / sa * pxm, B = { x: rx0 + d.x * u, y: ty + d.y * u }, r = 12 * k, Pc = { x: T.x + nv.x * (cs / 2 - r) - d.x * 4 * k, y: T.y + nv.y * (cs / 2 - r) - d.y * 4 * k };
          c.strokeStyle = '#475569'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(T.x, T.y); c.lineTo(Pc.x, Pc.y); c.stroke();
          const front = { x: B.x + d.x * cs / 2 + nv.x * cs / 2, y: B.y + d.y * cs / 2 + nv.y * cs / 2 }, tang = { x: Pc.x + nv.x * r, y: Pc.y + nv.y * r };
          handX = Pc.x + r; const hubL = Math.min(140 * k, ty - Pc.y - 200 * k); geo.hub = hubL;
          handY = Pc.y + 140 * k + (zug ? griff * hubL : laeuft ? (Math.sin(zeit * 7) * .5 + .5) * hubL : 0);
          c.strokeStyle = '#a16207'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(front.x, front.y); c.lineTo(tang.x, tang.y); c.arc(Pc.x, Pc.y, r, Math.atan2(nv.y, nv.x), 0); c.lineTo(handX, handY + 30 * k); c.quadraticCurveTo(handX, ty - 10 * k, handX + 30 * k, ty - 6 * k); c.stroke();
          rolle(Pc.x, Pc.y, r, k);
          kraftmesser(c, handX, Pc.y + 22 * k, handX, Pc.y + 110 * k, seil > 0 || laeuft || zug ? V.F : 0, Math.max(50, Math.ceil(V.F / 50) * 50), 'N', k);
          kiste(B.x, B.y, cs, -alpha * RAD, k);
          c.strokeStyle = '#7c3aed'; c.lineWidth = 2; c.beginPath(); c.arc(rx0, ty, 40 * k, -alpha * RAD, 0); c.stroke(); c.fillStyle = '#7c3aed'; schrift(c, 12 * k, 800); c.textAlign = 'left'; c.fillText('α = ' + alpha + '°', rx0 + 44 * k, ty - 8 * k);
          c.fillStyle = mut; schrift(c, 12 * k, 700); c.fillText('h = ' + z(hz, 2) + ' m (Hubhöhe der Kiste)', W * .06, T.y - 14 * k);
        }
        geo.hand = { x: handX, y: handY };
        /* Person rechts vom Seil (Blick nach links) im Maßstab von Kiste und Gerüst; beide Fäuste umgreifen das Seil (Hand über Hand), das Seil tritt oben und unten aus */
        { const s = geo.pxm, oben = (handY - ty) / s; c.save(); c.translate(handX + .24 * s, ty); c.scale(-s, s); /* Zielpunkt der Hände liegt genau auf dem Seil; Haltung griff: die Faust umschließt das Seil */
          figurF(c, { hip: [-.04, -.93], sh: [.08, -1.46], fuss: [[-.17, 0], [.1, 0]], hand: [[.24, oben + .2], [.24, oben]] }, { hemd: '#4f6d8f', hose: '#1e3a8a', haut: 'mittel', haar: 'dunkelbraun', o: { handV: 'griff', handH: 'griff', haare: 'kurz' } }); c.restore();
          const yu = handY + .25 * s; c.strokeStyle = '#a16207'; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(handX, yu); c.lineTo(handX, Math.max(yu, handY + 30 * k)); c.quadraticCurveTo(handX, ty - 10 * k, handX + 30 * k, ty - 6 * k); c.stroke(); } /* loses Seilende hängt vor der Person */
        if (!fertig && !zug && !laeuft && seil === 0) etikett(c, '⬇ Hand anfassen und nach unten ziehen', handX - 14 * k, handY, '#2563eb', k * .85, 'right');
        const ix = W * .62, iw = W * .36; karte(c, ix, 14, iw, 330 * k); let y = 14 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText(METH[meth].name + (meth === 'ebene' ? ' (α = ' + alpha + '°)' : ''), ix + 16, y); y += 26 * k; schrift(c, 14 * k, 600);
        const zeilen = [['Gewichtskraft der Kiste', 'G = m · g = ' + zk(m, 1) + ' kg · 9,81 N/kg = ' + N(V.G, 1) + ' N', mut], ['Zugkraft (Kraftmesser)', 'F = ' + N(V.F, 1) + ' N', '#dc2626'], ['Seilweg', 's = ' + z(V.s, 2) + ' m   (gezogen: ' + z(seil, 2) + ' m)', '#2563eb'],
          ['Arbeit', 'W = F · s = ' + N(V.F, 1) + ' N · ' + z(V.s, 2) + ' m = ' + N(V.W, 1) + ' J', '#16a34a'], ['Hubarbeit', 'W = m · g · h = ' + N(V.G, 1) + ' N · ' + z(hz, 2) + ' m = ' + N(m * g * hz, 1) + ' J', '#16a34a']];
        for (const [a, b, f] of zeilen) { c.fillStyle = mut; schrift(c, 11.5 * k, 700); c.fillText(a, ix + 16, y); y += 16 * k; c.fillStyle = f; schrift(c, 14 * k, 700); c.fillText(b, ix + 16, y); y += 23 * k; }
        c.fillStyle = ink; schrift(c, 26 * k, 800); c.fillText('⏱ ' + z(t, 2) + ' s', ix + 16, y + 10 * k); schrift(c, 15 * k, 800); c.fillStyle = '#b45309';
        c.fillText(fertig ? 'Leistung P = W / t = ' + N(V.W, 1) + ' J / ' + z(t, 2) + ' s = ' + N(V.W / Math.max(t, .05), 1) + ' W' : 'Leistung: erst oben messbar', ix + 16, y + 38 * k);
      } else if (modus === 'treppe') {
        // Treppe in Seitenansicht: Stufenzahl aus der Höhe (Steigung 17–19 cm, Auftritt 27 cm); Person im Maßstab der Stufen, steigt Fuß für Fuß.
        // Mehr als 40 Stufen werden nicht alle gezeichnet: die Treppe ist dann gekürzt (Bruchlinie), Stufenmaß und Person bleiben maßstäblich.
        const nGes = Math.max(2, Math.round(tr.h / .18)), shm0 = tr.h / nGes, nst = Math.min(nGes, 40), gekuerzt = nGes > nst;
        const ty = M.labor(c, W, H, .9), x0 = W * .09, s = Math.min(W * .39 / (nst * .27), (ty - H * .3) / (nst * shm0)), sw = .27 * s, sh = shm0 * s, x1 = x0 + nst * sw, top = ty - nst * sh, xl = x1 + 2.4 * sw, dk = L.dunkel();
        const wg = c.createLinearGradient(0, top, 0, ty); wg.addColorStop(0, dk ? '#64748b' : '#d6d3d1'); wg.addColorStop(1, dk ? '#334155' : '#a8a29e');
        c.fillStyle = wg; c.beginPath(); c.moveTo(x0, ty); for (let i = 0; i < nst; i++) { c.lineTo(x0 + i * sw, ty - (i + 1) * sh); c.lineTo(x0 + (i + 1) * sw, ty - (i + 1) * sh); } c.lineTo(xl, top); c.lineTo(xl, ty); c.closePath(); c.fill();
        c.strokeStyle = dk ? '#94a3b8' : '#78716c'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = dk ? '#cbd5e1' : '#57534e'; for (let i = 0; i < nst; i++) c.fillRect(x0 + i * sw - 1, ty - (i + 1) * sh - 1.5, sw + 1, 3); c.fillRect(x1, top - 1.5, xl - x1, 3);
        // Geländer (hinter der Person): Pfosten und Handlauf 0,9 m über den Stufen
        const gx = i => x0 + (i + .5) * sw, gy = i => ty - (i + 1) * sh - .9 * s;
        c.strokeStyle = dk ? '#94a3b8' : '#6b7280'; c.lineWidth = Math.max(2, .03 * s); for (let i = 0; i < nst; i += 4) { c.beginPath(); c.moveTo(gx(i), ty - (i + 1) * sh); c.lineTo(gx(i), gy(i)); c.stroke(); } c.beginPath(); c.moveTo(xl - 4, top); c.lineTo(xl - 4, top - .9 * s); c.stroke();
        c.strokeStyle = '#92400e'; c.lineWidth = Math.max(3, .045 * s); c.lineCap = 'round'; c.beginPath(); c.moveTo(gx(0) - sw, gy(0) + sh); c.lineTo(gx(nst - 1), gy(nst - 1)); c.lineTo(xl - 4, top - .9 * s); c.stroke(); c.lineCap = 'butt';
        let fr = tr.lauf < 0 ? 0 : tr.lauf; if (tr.stopp) fr = Math.min(1, (performance.now() - tr.stopp) / 1000 / tr.t); else if (tr.lauf >= 0 && tr.lauf < 1) { tr.lauf = Math.min(1, tr.lauf + dt / tr.t); fr = tr.lauf; }
        // Gang: Standfuß auf Stufe j, Schwungfuß von Stufe j−1 über die Kante nach j+1; Hüfte steigt mit dem Standbein
        const u = L.clamp(fr, 0, 1) * (nst + 1), j = Math.min(Math.floor(u), nst + 1), f = u - j, e = f * f * (3 - 2 * f), swm = sw / s, shm = sh / s;
        const tX = i => (i - .5) * swm - .05, tY = i => -L.clamp(i, 0, nst) * shm, hub = .07 + (tY(j - 1) - tY(j + 1)) * .58;
        const ruht = fr <= 0 || fr >= 1, stand = [tX(j), tY(j)], schw = ruht ? [tX(j) - .14, tY(j)] : [tX(j - 1) + (tX(j + 1) - tX(j - 1)) * e, tY(j - 1) + (tY(j + 1) - tY(j - 1)) * e - Math.sin(Math.PI * e) * hub];
        const hip = ruht ? [tX(j) - .05, tY(j) - .92] : [(Math.min(u, nst + 1) - .85) * swm, -(L.clamp(j + e, 0, nst) * shm + .7 + .04 * Math.sin(Math.PI * e))], lean = (ruht ? 4 : 12) * RAD, sh0 = [hip[0] + .55 * Math.sin(lean), hip[1] - .55 * Math.cos(lean)], sA = Math.cos(Math.PI * (j + e)) * (fr > 0 && fr < 1 ? 1 : 0);
        const PF = { hip, sh: sh0, fuss: j % 2 ? [schw, stand] : [stand, schw], hand: ruht ? null : [[sh0[0] + .16 - .22 * sA, sh0[1] + .42 + .05 * sA], [sh0[0] - .02 + .22 * sA, sh0[1] + .42 - .05 * sA]] };
        L.mal.schatten(c, x0 + (stand[0] + .05) * s, ty + stand[1] * s + 1, .5 * s, 4, .22);
        c.save(); c.translate(x0, ty); c.scale(s, s); figurF(c, PF, { hemd: '#f97316', hose: '#1e3a8a', haut: 'mittel', haar: 'dunkelbraun', o: { haare: 'seite', kleidung: 'tshirt', handV: ruht ? 'offen' : 'faust', handH: ruht ? 'offen' : 'faust' } }); c.restore();
        const hx = xl + 18 * k; c.strokeStyle = mut; c.lineWidth = 1.5; L.pfeil(c, hx, ty - 2, hx, top, mut, 1.5, 9); L.pfeil(c, hx, top, hx, ty - 2, mut, 1.5, 9); c.fillStyle = mut; schrift(c, 13 * k, 700); c.textAlign = 'left'; c.fillText('h = ' + z(tr.h, 1) + ' m', hx + 6 * k, (ty + top) / 2);
        schrift(c, 11.5 * k, 600); c.fillText('(Höhe der ganzen Treppe)', hx + 6 * k, (ty + top) / 2 + 17 * k); c.fillText(nGes + ' Stufen à ' + zk(shm0 * 100, 1) + ' cm' + (gekuerzt ? ' – gekürzt gezeichnet' : ''), hx + 6 * k, (ty + top) / 2 + 33 * k);
        if (gekuerzt) { /* Bruchlinie quer über die Treppe: hier fehlen Stufen */ const bx = x0 + nst * .5 * sw, by = ty - nst * .5 * sh; c.save(); c.translate(bx, by); c.rotate(-Math.atan2(sh, sw)); c.fillStyle = dk ? '#1e293b' : '#f1f5f9'; c.fillRect(-7 * k, -60 * k, 14 * k, 120 * k);
          c.strokeStyle = mut; c.lineWidth = 1.6; [-7, 7].forEach(dx => { c.beginPath(); for (let i = 0; i <= 12; i++) { const yy = -60 * k + i * 10 * k; c.lineTo(dx * k + (i % 2 ? 4 : -4) * k, yy); } c.stroke(); }); c.restore(); }
        const W0 = tr.m * g * tr.h, tt = tr.stopp ? (performance.now() - tr.stopp) / 1000 : tr.t, P = W0 / tr.t;
        const ix = W * .62, iw = W * .36; karte(c, ix, 14, iw, H * .56); let y = 14 + 28 * k; c.textAlign = 'left';
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText('Treppenlauf: Wie groß ist deine Leistung?', ix + 16, y); y += 28 * k; schrift(c, 14 * k, 600); c.fillStyle = mut;
        c.fillText('Masse m = ' + tr.m + ' kg · Höhe h = ' + z(tr.h, 1) + ' m', ix + 16, y); y += 24 * k;
        c.fillStyle = '#16a34a'; c.fillText('Hubarbeit W = m · g · h = ' + N(W0, 0) + ' J', ix + 16, y); y += 30 * k;
        c.fillStyle = ink; schrift(c, 28 * k, 800); c.fillText('⏱ ' + z(tt, 2) + ' s', ix + 16, y); y += 32 * k;
        c.fillStyle = '#b45309'; schrift(c, 16 * k, 800); c.fillText('P = W / t = ' + N(W0, 0) + ' J / ' + z(tr.t, 2) + ' s = ' + N(P, 0) + ' W', ix + 16, y); y += 22 * k;
        const vb = [[P, 'du', ['#fbbf24', '#d97706']], [60, 'Glühlampe 60 W', ['#fde68a', '#ca8a04']], [100, 'Dauerleistung eines Menschen ≈ 100 W', ['#86efac', '#16a34a']], [735.5, '1 PS = 735,5 W', ['#93c5fd', '#2563eb']]];
        const bh = H * .56 - (y - 14) - 50 * k, bw = (iw - 40) / 4 - 10, mx = Math.max(800, P * 1.1); vb.forEach(([wert, name, f], i) => balken(W, H, k, wert, mx, f, ix + 20 + i * (bw + 10), y + 18 * k, bw, Math.max(30, bh - 20 * k), name, N(wert, 0) + ' W'));
        if (treppe.length) { c.fillStyle = mut; schrift(c, 12 * k, 600); c.textAlign = 'left'; c.fillText('Gespeichert: ' + treppe.map(m0 => m0.name + ' ' + N(m0.P, 0) + ' W').join(' · '), 16, H - 12 * k); }
      } else {
        // Energieumwandlung: Pendel oder Achterbahn
        const sub = 20, cd = reib / 100;
        // Energiebuchhaltung exakt: Reibungsverlust wird als innere Energie gezählt, die Geschwindigkeit danach aus E0 − E_Lage − E_innen nachgeführt
        if (!zugE) for (let i = 0; i < sub; i++) { const st = dt / sub;
          if (es === 'pendel') { pend.ei += PM * PL * PL * cd * .6 * pend.om * pend.om * st; pend.om += (-(g / PL) * Math.sin(pend.th) - cd * .6 * pend.om) * st; pend.th += pend.om * st;
            const ek = pend.E0 - PM * g * PL * (1 - Math.cos(pend.th)) - pend.ei; if (ek > 0 && pend.om) pend.om = Math.sign(pend.om) * Math.sqrt(2 * ek / PM) / PL; }
          else { const sl = bahnS(bahn.x), sn = sl / Math.sqrt(1 + sl * sl), cs0 = 1 / Math.sqrt(1 + sl * sl); bahn.ei += BM * cd * .3 * bahn.v * bahn.v * st; bahn.v += (-g * sn - cd * .3 * bahn.v) * st; bahn.x += bahn.v * cs0 * st;
            if (bahn.x < 0) { bahn.x = 0; bahn.v = Math.abs(bahn.v); } if (bahn.x > 40) { bahn.x = 40; bahn.v = -Math.abs(bahn.v); }
            const ek = bahn.E0 - BM * g * bahnY(bahn.x) - bahn.ei; if (ek > 0 && bahn.v) bahn.v = Math.sign(bahn.v) * Math.sqrt(2 * ek / BM); } }
        const e = es === 'pendel' ? pendE() : bahnE(); if (e.E0 > 0) eiMax = Math.max(eiMax, e.Ei / e.E0); if (reib > 0 && eiMax > .3) reibGesehen = true;
        const ty = M.labor(c, W, H, .9, { raum: es === 'pendel' });
        if (es === 'pendel') { const pv = { x: W * .3, y: H * .1 }, Lp = Math.min(H * .62, W * .4), bx = pv.x + Math.sin(pend.th) * Lp, by = pv.y + Math.cos(pend.th) * Lp; geo.pv = pv; geo.bob = { x: bx, y: by };
          M.stativ(c, pv.x - 120 * k, ty, ty - pv.y + 20 * k, pv.y, pv.x + 10 * k);
          c.strokeStyle = mut; c.setLineDash([5, 5]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(pv.x - Lp * .5, pv.y + Lp); c.lineTo(pv.x + Lp * .5, pv.y + Lp); c.stroke(); c.setLineDash([]);
          c.fillStyle = mut; schrift(c, 11.5 * k, 700); c.textAlign = 'left'; c.fillText('h = 0 (tiefster Punkt)', pv.x + Lp * .52, pv.y + Lp + 4);
          if (by < pv.y + Lp - 2) { c.strokeStyle = '#7c3aed'; c.lineWidth = 1.5; L.pfeil(c, bx + 26 * k, pv.y + Lp, bx + 26 * k, by, '#7c3aed', 1.5, 8); c.fillStyle = '#7c3aed'; c.fillText('h = ' + z(PL * (1 - Math.cos(pend.th)), 2) + ' m', bx + 32 * k, (by + pv.y + Lp) / 2); }
          c.strokeStyle = L.dunkel() ? '#cbd5e1' : '#334155'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(pv.x, pv.y); c.lineTo(bx, by); c.stroke(); kugel(c, pv.x, pv.y, 4, '#e2e8f0', '#334155'); kugel(c, bx, by, 18 * k, '#f8fafc', '#475569');
          if (eiMax > .02) M.leuchten(c, pv.x, pv.y, 20 * k, [239, 68, 68], Math.min(.6, eiMax));
          c.fillStyle = mut; schrift(c, 12 * k, 600); c.textAlign = 'center'; c.fillText('Pendelkörper (0,5 kg, Fadenlänge 1,2 m) anfassen, auslenken und loslassen', W * .3, H - 12 * k);
        } else { const bx0 = W * .04, bpx = W * .58 / 40, byp = Math.min((ty - H * .12) / 30, bpx * 1.2), yy = x => ty - bahnY(x) * byp; geo.bx0 = bx0; geo.bpx = bpx;
          c.strokeStyle = L.dunkel() ? '#64748b' : '#94a3b8'; c.lineWidth = 3 * k; for (let x = 1; x < 40; x += 2) { c.beginPath(); c.moveTo(bx0 + x * bpx, yy(x)); c.lineTo(bx0 + x * bpx, ty); c.stroke(); }
          for (const [off, col] of [[0, '#dc2626'], [5 * k, '#991b1b']]) { c.strokeStyle = col; c.lineWidth = 4 * k; c.beginPath(); for (let x = 0; x <= 40; x += .25) { const X = bx0 + x * bpx, Y = yy(x) + off; x ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
          const wx = bx0 + bahn.x * bpx, wy = yy(bahn.x), wa = Math.atan(-bahnS(bahn.x) * byp / bpx); geo.wagen = { x: wx, y: wy - 16 * k };
          c.save(); c.translate(wx, wy); c.rotate(wa);
          /* Fahrgäste hinter der Wagenwand: Oberkörper, Arme hoch, Kopf mit Haaren */
          [[-10, '#2563eb', '#f2c9a5', '#3f2a1d'], [11, '#16a34a', '#c68642', '#111827']].forEach(([px, hemd, haut, haar]) => { c.fillStyle = hemd; L.rr(c, (px - 6.5) * k, -47 * k, 13 * k, 22 * k, 5 * k); c.fill();
            c.strokeStyle = haut; c.lineWidth = 3.5 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo((px - 5) * k, -43 * k); c.lineTo((px - 10) * k, -51 * k + Math.sin(zeit * 6 + px) * 2 * k); c.lineTo((px - 11) * k, -62 * k); c.moveTo((px + 5) * k, -43 * k); c.lineTo((px + 9) * k, -52 * k); c.lineTo((px + 10) * k, -62 * k); c.stroke(); c.lineCap = 'butt';
            kugel(c, px * k, -54 * k, 6.5 * k, haut, '#a16b45'); c.fillStyle = haar; c.beginPath(); c.arc(px * k, -55.5 * k, 6.8 * k, Math.PI * 1.05, Math.PI * 1.95); c.fill(); });
          const wg = c.createLinearGradient(0, -36 * k, 0, -6 * k); wg.addColorStop(0, '#fcd34d'); wg.addColorStop(.6, '#f59e0b'); wg.addColorStop(1, '#b45309'); c.fillStyle = wg;
          c.beginPath(); c.moveTo(-28 * k, -9 * k); c.lineTo(-29 * k, -30 * k); c.quadraticCurveTo(-29 * k, -36 * k, -23 * k, -36 * k); c.lineTo(18 * k, -36 * k); c.quadraticCurveTo(31 * k, -35 * k, 32 * k, -20 * k); c.lineTo(29 * k, -9 * k); c.closePath(); c.fill(); c.strokeStyle = '#92400e'; c.lineWidth = 1.2; c.stroke();
          c.fillStyle = '#b91c1c'; c.fillRect(-28.5 * k, -22 * k, 59 * k, 4 * k); c.strokeStyle = '#475569'; c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(-26 * k, -37 * k); c.lineTo(26 * k, -37 * k); c.stroke();
          c.fillStyle = '#334155'; c.fillRect(-24 * k, -10 * k, 48 * k, 4 * k); for (const ax of [-17, 17]) kugel(c, ax * k, -5 * k, 6 * k, '#e5e7eb', '#334155'); c.restore();
          c.fillStyle = mut; schrift(c, 12 * k, 600); c.textAlign = 'center'; c.fillText('Wagen (400 kg mit Fahrgästen) auf der Bahn verschieben und loslassen · Höhe: ' + z(bahnY(bahn.x), 1) + ' m', W * .33, H - 12 * k); }
        const ix = W * .64, iw = W * .34, iy = 14, ih = H - 28; karte(c, ix, iy, iw, ih); const kJ = es === 'bahn', f = kJ ? 1000 : 1, u = kJ ? ' kJ' : ' J', dd = kJ ? 1 : 2;
        c.fillStyle = ink; schrift(c, 16 * k, 800); c.textAlign = 'left'; c.fillText('Energie', ix + 16, iy + 26 * k); c.fillStyle = mut; schrift(c, 12 * k, 600); c.fillText('Reibung: ' + reib + ' %', ix + 16, iy + 44 * k);
        const bw = (iw - 50) / 4 - 8, bh = ih - 150 * k, by0 = iy + 70 * k;
        [[e.Ep, 'Lage- energie', ['#93c5fd', '#2563eb']], [e.Ek, 'Bewegungs- energie', ['#fde68a', '#d97706']], [e.Ei, 'innere Energie (Wärme)', ['#fca5a5', '#dc2626']], [e.Ep + e.Ek + e.Ei, 'Gesamt- energie', ['#cbd5e1', '#475569']]].forEach(([w0, name, col], i) => balken(W, H, k, w0, Math.max(e.E0, 1e-6), col, ix + 20 + i * (bw + 10), by0, bw, bh, name, N(w0 / f, dd) + u));
      }
    });

    const box = h('div');
    const baue = () => { box.innerHTML = '';
      if (modus === 'heben') box.append(v.titel('Hilfsmittel'), v.wahl(Object.entries(METH).map(([kk, x]) => [kk, x.name]), meth, w => { meth = w; zurueck(); baue(); }),
        v.slider({ label: 'Masse der Kiste', min: 1, max: 50, step: 1, wert: m, einheit: 'kg', onInput: x => { m = x; zurueck(); } }),
        v.slider({ label: 'Hubhöhe h', min: .5, max: 3, step: .25, wert: hz, einheit: 'm', format: x => z(x, 2), onInput: x => { hz = x; zurueck(); } }),
        meth === 'ebene' ? v.slider({ label: 'Neigungswinkel α', min: 10, max: 60, step: 5, wert: alpha, einheit: '°', onInput: x => { alpha = x; zurueck(); } }) : '',
        v.slider({ label: 'Zeit beim automatischen Ziehen', min: 1, max: 20, step: .5, wert: tz, einheit: 's', format: x => z(x, 1), onInput: x => { tz = x; } }),
        h('div', { class: 'reihe' }, v.knopf('▶ automatisch hochziehen', () => { if (fertig) zurueck(); laeuft = true; }, 'prim'), v.knopf('↺ Kiste absetzen', () => zurueck())),
        v.text('Oder selbst ziehen: Hand anfassen und nach unten ziehen – immer wieder („Hand über Hand“). Die Stoppuhr läuft ab dem ersten Zug. Rollen und Seil sind gewichtslos und reibungsfrei angenommen.'));
      else if (modus === 'treppe') { const sl = (lab, min, max, step, key, einh, fmt) => v.stufen({ label: lab, min, max, step, wert: tr[key], einheit: einh, format: fmt, onInput: x => { tr[key] = x; } });
        const sk = v.knopf('⏱ Stoppuhr starten', () => { if (!tr.stopp) { tr.stopp = performance.now(); tr.lauf = 0; sk.textContent = '⏹ Stoppuhr anhalten'; } else { tr.t = Math.max(.5, Math.round((performance.now() - tr.stopp) / 10) / 100); tr.stopp = null; tr.lauf = 1; sk.textContent = '⏱ Stoppuhr starten'; baue(); } }, 'prim');
        box.append(v.titel('Deine Messwerte'), sl('Masse (Körpergewicht)', 25, 120, 1, 'm', 'kg'), sl('Höhe der Treppe', 1, 20, .1, 'h', 'm', x => z(x, 1)), sl('gemessene Zeit', .5, 60, .1, 't', 's', x => z(x, 1)),
          sk, h('div', { class: 'reihe' }, v.knopf('▶ Lauf zeigen', () => { tr.lauf = 0; }), v.knopf('💾 Messung speichern', () => { const W0 = tr.m * g * tr.h; treppe.push({ name: 'Lauf ' + (treppe.length + 1), m: tr.m, h: tr.h, t: tr.t, W: W0, P: W0 / tr.t }); L.toast('Messung gespeichert: ' + N(W0 / tr.t, 0) + ' W'); })),
          v.text('Tipp für die Schule: Höhe einer Stufe messen und mit der Stufenzahl malnehmen. Eine Person läuft, eine stoppt die Zeit.')); }
      else box.append(v.titel('Beispiel'), v.wahl([['pendel', 'Fadenpendel'], ['bahn', 'Achterbahn']], es, w => { es = w; eiMax = 0; if (w === 'pendel') pendStart(40 * RAD); else bahnStart(1); }),
        v.slider({ label: 'Reibung', min: 0, max: 100, step: 5, wert: reib, einheit: '%', onInput: x => { reib = x; } }),
        v.knopf('↺ Neu starten', () => { if (es === 'pendel') pendStart(40 * RAD); else bahnStart(1); }), v.text('Ohne Reibung bleibt die Gesamtenergie gleich. Mit Reibung wird Energie nach und nach in innere Energie (Wärme) umgewandelt.'));
    };
    v.regler.append(v.titel('Was möchtest du untersuchen?'), v.wahl([['heben', '🏗 Kiste hochziehen'], ['treppe', '🏃 Treppenlauf'], ['energie', '🎢 Energieumwandlung']], modus, w => { modus = w; baue(); }), box);
    baue();
    const hat = f => mess.some(f);
    v.schritte([
      { text: 'Ziehe die <b>10-kg-Kiste</b> mit der <b>festen Rolle</b> 2 m hoch. Berechne die Arbeit W = F · s.', pruef: () => hat(x => x.meth === 'rolle' && x.m === 10 && x.h === 2), ziel: 'Feste Rolle, 10 kg, 2 m – ganz hochziehen.', tipp: 'W = 98,1 N · 2 m. Die Einheit ist Joule: 1 J = 1 N · m.' },
      { text: 'Nimm einen <b>Flaschenzug</b> und ziehe dieselbe Kiste 2 m hoch. Vergleiche Kraft, Seilweg und Arbeit.', pruef: () => hat(x => (x.meth === 'fz2' || x.meth === 'fz4') && x.m === 10 && x.h === 2) },
      { text: 'Ziehe die Kiste über die <b>schiefe Ebene</b> 2 m hoch.', pruef: () => hat(x => x.meth === 'ebene' && x.m === 10 && x.h === 2), tipp: 'Goldene Regel der Mechanik: Was du an Kraft sparst, musst du an Weg zusetzen.' },
      { text: 'Ziehe dieselbe Kiste einmal <b>langsam</b> und einmal <b>schnell</b> hoch. Was ändert sich – die Arbeit oder die Leistung?', pruef: () => { const t0 = mess.map(x => x.t); return mess.length >= 2 && Math.max(...t0) > 1.5 * Math.min(...t0); } },
      { text: '<b>Treppenlauf:</b> Gib deine Masse, die Treppenhöhe und die gestoppte Zeit ein und speichere die Messung.', pruef: () => treppe.length >= 1 },
      { text: '<b>Energieumwandlung:</b> Beobachte das Pendel ohne Reibung. Stelle dann Reibung ein. Wohin geht die Energie?', pruef: () => reibGesehen, ziel: 'Mit Reibung warten, bis viel innere Energie entstanden ist.' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => [mess.length ? v.tabelle(['Hilfsmittel', 'm', 'h', 'F', 's', 'W = F·s', 't', 'P = W/t'], mess.map(x => [METH[x.meth].name + (x.meth === 'ebene' ? ' ' + x.alpha + '°' : ''), zk(x.m, 1) + ' kg', z(x.h, 2) + ' m', N(x.F, 1) + ' N', z(x.s, 2) + ' m', N(x.W, 1) + ' J', z(x.t, 2) + ' s', N(x.P, 1) + ' W'])) : v.text('Noch keine Kiste hochgezogen.'),
      treppe.length ? v.tabelle(['Lauf', 'm', 'h', 't', 'W', 'P'], treppe.map(x => [x.name, x.m + ' kg', z(x.h, 1) + ' m', z(x.t, 2) + ' s', N(x.W, 0) + ' J', N(x.P, 0) + ' W'])) : '',
      v.merke('Mechanische Arbeit:', 'W = F · s (Kraft in Wegrichtung mal Weg). Einheit: 1 Joule = 1 N · m. Hubarbeit: W = m · g · h mit g = 9,81 N/kg.'),
      v.merke('Goldene Regel der Mechanik:', 'Feste Rolle, Flaschenzug und schiefe Ebene sparen Kraft, aber nicht Arbeit: Bei halber Kraft ist der Weg doppelt so lang. (Reibung und Rollengewicht vernachlässigt.)'),
      v.merke('Leistung:', 'P = W / t – die Arbeit, die in einer bestimmten Zeit verrichtet wird. Einheit: 1 Watt = 1 J/s. Wer schneller hochzieht oder läuft, hat eine größere Leistung, nicht mehr Arbeit.'),
      v.merke('Energieerhaltung:', 'Energie geht nicht verloren, sie wird umgewandelt: Lageenergie ↔ Bewegungsenergie. Durch Reibung entsteht innere Energie (Wärme), die man nicht mehr zurückgewinnt – die Gesamtenergie bleibt gleich.')]);
    v.intern = { hubWerte, treppe: (mm, hh, tt) => mm * g * hh / tt, setze: (mo, me, mm, hh) => { modus = mo; if (me) meth = me; if (mm) m = mm; if (hh) hz = hh; zurueck(); baue(); }, sofort: () => { ziehen(1e9); return mess.at(-1); }, mess, pendE, bahnE, energie: (e0, r) => { modus = 'energie'; es = e0; reib = r; baue(); } };
  }
});

// =====================================================================
// 6) Spannung, Stromstärke, Widerstand: U = R · I
// Widerstand (ohmsch): I = U/R. Glühlampe 12 V / 0,1 A: R wächst mit der Temperatur, Modell R(U) = 12 Ω + k·U^0,6 (kalt 12 Ω, bei 12 V 120 Ω).
// Amperemeter in Reihe (Innenwiderstand ≈ 0), Voltmeter parallel (Innenwiderstand ≈ 10 MΩ).
// =====================================================================
const KL = 108 / Math.pow(12, .6);
const BAUT = { r100: { name: 'Widerstand 100 Ω', R: 100, ringe: ['#7c4a1e', '#111111', '#7c4a1e', '#c9a227'], farbe: '#2563eb' }, r220: { name: 'Widerstand 220 Ω', R: 220, ringe: ['#d32f2f', '#d32f2f', '#7c4a1e', '#c9a227'], farbe: '#16a34a' },
  r470: { name: 'Widerstand 470 Ω', R: 470, ringe: ['#f5c400', '#7b3fbf', '#7c4a1e', '#c9a227'], farbe: '#9333ea' }, lampe: { name: 'Glühlampe 12 V / 0,1 A', farbe: '#f59e0b' } };
const strom = (bt, U) => bt === 'lampe' ? U / (12 + KL * Math.pow(Math.max(0, U), .6)) : U / BAUT[bt].R;
L.versuch({ id: 'urigesetz', fach: 'physik', bereich: 'Elektrizität', icon: '🔋', titel: 'Spannung, Stromstärke, Widerstand (U = R·I)', jg: '8–10',
  kurz: 'Auf dem Steckbrett mit Netzgerät, Amperemeter (in Reihe) und Voltmeter (parallel) messen. Messreihe und Kennlinie für Widerstand und Glühlampe. Rechendreieck U = R · I. Was passiert bei falsch angeschlossenen Messgeräten?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let bt = 'r100', U = 6, sch = 'richtig', sicherung = true, zeit = 0, phase = 0, drehen = null, geo = {}, fehlerGesehen = new Set();
    const reihen = { r100: [], r220: [], r470: [], lampe: [] };
    const rd = { ges: 'I', U: 12, R: 120, I: 100 };
    const zustand = () => { if (sch === 'tausch') return { I: U / 1e7, Ia: 0, Uv: U, an: false };
      if (sch === 'kurz') return { I: strom(bt, U), Ia: 0, Uv: U, an: true, kurz: true };
      if (!sicherung) return { I: 0, Ia: 0, Uv: 0, an: false, offen: true };
      const I = strom(bt, U); return { I, Ia: I, Uv: U, an: true }; };
    const rechne = (ges, a) => ges === 'U' ? a.R * a.I / 1000 : ges === 'R' ? (a.I ? a.U / (a.I / 1000) : Infinity) : a.U / a.R * 1000;
    const uSlider = v.slider({ label: 'Spannung am Netzgerät', min: 0, max: 12, step: .5, wert: U, einheit: 'V', format: x => z(x, 1), onInput: x => { U = x; pruefKurz(); } });
    const pruefKurz = () => { if (sch === 'kurz' && U > 0 && sicherung) { sicherung = false; L.toast('Kurzschluss! Das Amperemeter hat fast keinen Widerstand – seine Sicherung ist durchgebrannt.', 4500); } };
    // Schaltung umstecken – über die Auswahl rechts oder durch Antippen eines Messgeräts auf dem Tisch
    let schWahl = null;
    const setzeSch = w => { sch = w; if (w !== 'richtig') fehlerGesehen.add(w); if (w === 'richtig' && !sicherung) { sicherung = true; L.toast('Neue Sicherung eingesetzt.'); } pruefKurz(); if (schWahl) schWahl.setze(w); };
    v.zeiger(C.cv, {
      down: q => { if (geo.knopf && Math.hypot(q.x - geo.knopf.x, q.y - geo.knopf.y) < Math.max(34, geo.knopf.r * 1.6)) { drehen = true; return; }
        for (const [name, falsch] of [['amp', 'kurz'], ['volt', 'tausch']]) { const m = geo[name]; if (m && q.x > m.x && q.x < m.x + m.w && q.y > m.y - 24 && q.y < m.y + m.h) { setzeSch(sch === falsch ? 'richtig' : falsch); v.aktualisiere(); return; } } /* Messgerät antippen: anders anschließen (falsch ↔ richtig) */
        if (geo.dr) { const d = geo.dr; if (q.x > d.x && q.x < d.x + d.w && q.y > d.y && q.y < d.y + d.h) { rd.ges = q.y < d.my ? 'U' : q.x < d.cx ? 'R' : 'I'; baueRd(); v.aktualisiere(); } } },
      move: q => { if (!drehen) return; const kn = geo.knopf, a = L.clamp(Math.atan2(q.x - kn.x, kn.y - q.y) / RAD, -135, 135); U = Math.round((a + 135) / 270 * 12 * 2) / 2; uSlider.setze(U); pruefKurz(); },
      up: () => { drehen = null; v.aktualisiere(); } });
    const lcd = (x, y, w, hh, txt, k, rot) => { c.fillStyle = '#9fb59a'; L.rr(c, x, y, w, hh, 4); c.fill(); const gr = c.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = gr; c.fill();
      c.fillStyle = rot ? '#991b1b' : '#1a2618'; c.font = '700 ' + Math.round(hh * .58) + 'px Consolas, monospace'; c.textAlign = 'right'; mitte(c, txt, x + w - 8, y + hh / 2 + 1); };
    const buchse = (x, y, r, farbe, name, k, lc) => { kugel(c, x, y, r, '#94a3b8', '#1f2937'); c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r * .62, 0, 7); c.fill(); c.fillStyle = '#0b0f17'; c.beginPath(); c.arc(x, y, r * .3, 0, 7); c.fill();
      c.fillStyle = lc || '#e5e7eb'; schrift(c, (lc ? 15 : 10) * k, 800); c.textAlign = 'center'; c.fillText(name, x, y + r + 11 * k); return { x, y }; };
    const multimeter = (x, y, w, hh, art, txt, k, warn) => {
      const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#d97706'); gr.addColorStop(.5, '#fbbf24'); gr.addColorStop(1, '#b45309'); c.fillStyle = gr; L.rr(c, x, y, w, hh, 14 * k); c.fill();
      c.fillStyle = '#1f2937'; L.rr(c, x + 7 * k, y + 7 * k, w - 14 * k, hh - 14 * k, 9 * k); c.fill();
      lcd(x + 14 * k, y + 14 * k, w - 28 * k, hh * .24, txt, k, warn); c.fillStyle = '#9ca3af'; schrift(c, 10 * k, 700); c.textAlign = 'left'; c.fillText(art === 'A' ? 'DC mA' : 'DC V', x + 18 * k, y + 14 * k + hh * .24 + 13 * k);
      const dx = x + w / 2, dy = y + hh * .56, dr = Math.min(w, hh) * .17; kugel(c, dx, dy, dr, '#4b5563', '#111827');
      const lab = [['OFF', -150], ['V⎓', -70], ['mA', 10], ['Ω', 80]]; lab.forEach(([t, a]) => { c.fillStyle = '#e5e7eb'; schrift(c, 10 * k, 800); c.textAlign = 'center'; mitte(c, t, dx + Math.sin(a * RAD) * dr * 1.55, dy - Math.cos(a * RAD) * dr * 1.55); });
      const ap = (art === 'A' ? 10 : -70) * RAD; c.strokeStyle = '#f8fafc'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + Math.sin(ap) * dr * .9, dy - Math.cos(ap) * dr * .9); c.stroke();
      const yb = y + hh - 30 * k, br = 8 * k; return { ma: buchse(x + w * .22, yb, br, '#dc2626', 'mA', k), com: buchse(x + w * .5, yb, br, '#111827', 'COM', k), v: buchse(x + w * .78, yb, br, '#dc2626', 'V', k) };
    };
    const kabel = (a, b, farbe, k, I, sag) => { const s = sag == null ? 50 * k : sag, p = () => { c.beginPath(); c.moveTo(a.x, a.y); c.bezierCurveTo(a.x, a.y + s, b.x, b.y - s * .3, b.x, b.y); };
      p(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 7 * k; c.stroke(); p(); c.strokeStyle = farbe; c.lineWidth = 5 * k; c.stroke(); p(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5 * k; c.stroke();
      if (I > 1e-4) { p(); c.strokeStyle = 'rgba(253,224,71,.95)'; c.lineWidth = 3 * k; c.setLineDash([2 * k, 14 * k]); c.lineDashOffset = -phase * 30 * k; c.stroke(); c.setLineDash([]); }
      kugel(c, b.x, b.y, 4 * k, '#e5e7eb', '#475569'); };
    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted'), Z = zustand(); phase += dt * Math.min(4, Z.I * 30 + (Z.I > 1e-4 ? .5 : 0));
      M.platte(c, W, H, 'glatt'); /* Labor-Look T2: gemeinsame Aufbauplatte (hell/dunkel) */
      // Steckbrett
      const sbx = W * .27, sby = H * .5, sbw = W * .44, sbh = H * .45; c.fillStyle = 'rgba(0,0,0,.18)'; L.rr(c, sbx + 5, sby + 6, sbw, sbh, 8); c.fill(); c.fillStyle = L.pg.verlauf(c, 0, sby, 0, sby + sbh, L.dunkel() ? ['#cfd1ca', '#c3c5bd', '#b4b6ae'] : ['#fbfbf7', '#f2f2ec', '#e4e4dc']); L.rr(c, sbx, sby, sbw, sbh, 8); c.fill(); c.strokeStyle = 'rgba(120,120,100,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(sbx + 8, sby + 1.2, sbw - 16, 1.2); /* Kunststoff-Steckbrett mit Kante */
      c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.beginPath(); c.moveTo(sbx + 10, sby + 12); c.lineTo(sbx + sbw - 10, sby + 12); c.stroke(); c.strokeStyle = '#2563eb'; c.beginPath(); c.moveTo(sbx + 10, sby + sbh - 12); c.lineTo(sbx + sbw - 10, sby + sbh - 12); c.stroke();
      const lo = 13 * k; c.fillStyle = '#3f3f46'; for (let x = sbx + 16; x < sbx + sbw - 10; x += lo) for (let y = sby + 24; y < sby + sbh - 20; y += lo) c.fillRect(x, y, 3.2 * k, 3.2 * k);
      c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(sbx, sby + sbh / 2 - 4, sbw, 8);
      const bx = sbx + sbw / 2, by = sby + sbh * .8, xl = bx - 80 * k, xr = bx + 80 * k, hole = (x, i) => ({ x, y: by - 28 * k * i });
      for (const x of [xl, xr]) { c.fillStyle = 'rgba(37,99,235,.13)'; c.fillRect(x - 6 * k, by - 96 * k, 12 * k, 104 * k); }
      // Bauteil
      c.strokeStyle = '#9ca3af'; c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(xl, by); c.lineTo(xr, by); c.stroke();
      if (bt === 'lampe') { const hell = Z.an ? Math.min(1, Z.I * Z.Uv / 1.2) : 0; c.fillStyle = '#9ca3af'; L.rr(c, bx - 26 * k, by - 18 * k, 52 * k, 36 * k, 6 * k); c.fill(); if (hell > .02) M.leuchten(c, bx, by, 110 * k * Math.sqrt(hell), [255, 214, 120], .9 * hell);
        const gl = c.createRadialGradient(bx - 5 * k, by - 5 * k, 2, bx, by, 18 * k); gl.addColorStop(0, hell > .02 ? '#fffbe6' : '#f8fafc'); gl.addColorStop(1, hell > .02 ? `rgba(250,204,21,${.4 + .6 * hell})` : 'rgba(203,213,225,.7)'); c.fillStyle = gl; c.beginPath(); c.arc(bx, by, 17 * k, 0, 7); c.fill();
        c.strokeStyle = hell > .1 ? '#fff7cc' : '#57534e'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 8; i++) { const x = bx - 8 * k + i * 2 * k, y = by + (i % 2 ? -3 : 3) * k; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
      else { const B = BAUT[bt], gr = c.createLinearGradient(0, by - 10 * k, 0, by + 10 * k); gr.addColorStop(0, '#f3e1c0'); gr.addColorStop(.5, '#d8b98a'); gr.addColorStop(1, '#a8875a'); c.fillStyle = gr; L.rr(c, bx - 34 * k, by - 10 * k, 68 * k, 20 * k, 9 * k); c.fill();
        B.ringe.forEach((f, i) => { c.fillStyle = f; c.fillRect(bx - 24 * k + i * 12 * k + (i === 3 ? 8 * k : 0), by - 10 * k, 5 * k, 20 * k); }); }
      M.schild(c, BAUT[bt].name, bx, by + 27 * k, { al: 'center' }); /* Labor-Look: Schild */
      c.textAlign = 'center';
      // Netzgerät
      /* Schulnetzgerät: lackiertes Blechgehäuse mit Frontplatte, LED-Anzeige, Drehknopf mit Skala und Sicherheitsbuchsen */
      const nx = W * .02, ny = H * .48, nw = W * .22, nh = H * .4;
      L.pg.gehaeuse(c, nx, ny, nw, nh, { farbe: '#cfd6dd', front: '#eef1f4', r: 10 * k });
      L.pg.anzeige(c, nx + 12 * k, ny + 12 * k, nw - 24 * k, nh * .22, z(U, 1) + ' V', { farbe: Z.kurz && !sicherung ? '#f87171' : '#ff5a4d', px: Math.round(nh * .14) });
      c.fillStyle = '#334155'; schrift(c, 11 * k, 800); c.textAlign = 'left'; c.fillText('NETZGERÄT 0 … 12 V ⎓', nx + 12 * k, ny + nh * .22 + 30 * k);
      const kx = nx + nw * .32, ky = ny + nh * .62, kr = Math.min(nw, nh) * .14; geo.knopf = { x: kx, y: ky, r: kr }; L.pg.drehknopf(c, kx, ky, kr, (-135 + U / 12 * 270) * RAD, { skala: 12, gross: 6 });
      c.fillStyle = '#475569'; schrift(c, 10 * k, 700); c.textAlign = 'center'; c.fillText('drehen', kx, ky + kr * 1.6 + 10 * k);
      const plus = buchse(nx + nw * .7, ny + nh * .55, 10 * k, '#dc2626', '+', k, '#b91c1c'), minus = buchse(nx + nw * .7, ny + nh * .8, 10 * k, '#111827', '−', k, '#111827');
      if (Z.kurz) { c.fillStyle = '#ef4444'; c.beginPath(); c.arc(nx + nw * .9, ny + nh * .32 + 10 * k, 5 * k, 0, 7); c.fill(); }
      // Messgeräte
      const mw = W * .17, mh = H * .36, my0 = H * .08, A = multimeter(W * .29, my0, mw, mh, 'A', sch !== 'richtig' || !sicherung ? (sicherung ? z(Z.Ia * 1000, 1) : 'FUSE') : z(Z.Ia * 1000, 1), k, !sicherung), Vm = multimeter(W * .52, my0, mw, mh, 'V', z(Z.Uv, 2), k);
      c.fillStyle = ink; schrift(c, 12.5 * k, 800); c.textAlign = 'center'; c.fillText(sch !== 'richtig' ? 'Amperemeter (falsch: parallel)' : 'Amperemeter (in Reihe)', W * .29 + mw / 2, my0 - 8 * k);
      c.fillText(sch === 'tausch' ? 'Voltmeter (falsch: in Reihe)' : 'Voltmeter (parallel)', W * .52 + mw / 2, my0 - 8 * k);
      geo.amp = { x: W * .29, y: my0, w: mw, h: mh }; geo.volt = { x: W * .52, y: my0, w: mw, h: mh };
      c.fillStyle = mut; schrift(c, 10.5 * k, 600); c.fillText(sch === 'kurz' ? '👆 antippen: wieder in Reihe schalten' : '👆 antippen: parallel anschließen (Fehler!)', W * .29 + mw / 2, my0 + mh + 13 * k); c.fillText(sch === 'tausch' ? '👆 antippen: wieder parallel schalten' : '👆 antippen: in Reihe schalten (Fehler!)', W * .52 + mw / 2, my0 + mh + 13 * k);
      const I = Z.an ? Z.I : 0;
      if (sch === 'richtig') { kabel(plus, A.ma, '#dc2626', k, I); kabel(A.com, hole(xl, 1), '#f97316', k, I); kabel(hole(xr, 1), minus, '#111827', k, I, 30 * k); kabel(Vm.v, hole(xl, 2), '#ef4444', k, 0, 40 * k); kabel(Vm.com, hole(xr, 2), '#334155', k, 0, 40 * k); }
      else if (sch === 'tausch') { kabel(plus, Vm.v, '#dc2626', k, 0); kabel(Vm.com, hole(xl, 1), '#f97316', k, 0); kabel(hole(xr, 1), minus, '#111827', k, 0, 30 * k); kabel(A.ma, hole(xl, 2), '#ef4444', k, 0, 40 * k); kabel(A.com, hole(xr, 2), '#334155', k, 0, 40 * k); }
      else { kabel(plus, hole(xl, 1), '#dc2626', k, I); kabel(hole(xr, 1), minus, '#111827', k, I, 30 * k); kabel(A.ma, hole(xl, 2), '#ef4444', k, 0, 40 * k); kabel(A.com, hole(xr, 2), '#334155', k, 0, 40 * k); kabel(Vm.v, hole(xl, 3), '#ef4444', k, 0, 60 * k); kabel(Vm.com, hole(xr, 3), '#334155', k, 0, 60 * k); }
      if (sch !== 'richtig') { const t = sch === 'tausch' ? '⚠ Messgeräte vertauscht: Das Voltmeter in Reihe lässt fast keinen Strom durch.' : '⚠ Amperemeter parallel: Kurzschluss über das Messgerät!'; etikett(c, t, sbx + sbw / 2, sby - 16 * k, '#dc2626', k * .9); }
      else if (!sicherung) etikett(c, 'Sicherung im Amperemeter defekt – Schaltung wählen, um sie zu ersetzen.', sbx + sbw / 2, sby - 16 * k, '#dc2626', k * .9);
      // Rechendreieck
      const dx = W * .74, dy = H * .03, dw = W * .245, dh = H * .45; karte(c, dx, dy, dw, dh);
      const tcx = dx + dw / 2, tt = dy + 34 * k, tb = dy + dh * .62, th = tb - tt, tw = th * 1.15, my = tt + th * .5; geo.dr = { x: tcx - tw / 2, y: tt, w: tw, h: th, my, cx: tcx };
      const feld = (p, f) => { c.beginPath(); p(); c.fillStyle = f; c.fill(); };
      feld(() => { c.moveTo(tcx, tt); c.lineTo(tcx + tw / 4, my); c.lineTo(tcx - tw / 4, my); c.closePath(); }, rd.ges === 'U' ? M.hd('#fde68a', 'rgba(251,191,36,.42)') : 'rgba(148,163,184,.15)');
      feld(() => { c.moveTo(tcx - tw / 4, my); c.lineTo(tcx, my); c.lineTo(tcx, tb); c.lineTo(tcx - tw / 2, tb); c.closePath(); }, rd.ges === 'R' ? M.hd('#fde68a', 'rgba(251,191,36,.42)') : 'rgba(148,163,184,.15)');
      feld(() => { c.moveTo(tcx, my); c.lineTo(tcx + tw / 4, my); c.lineTo(tcx + tw / 2, tb); c.lineTo(tcx, tb); c.closePath(); }, rd.ges === 'I' ? M.hd('#fde68a', 'rgba(251,191,36,.42)') : 'rgba(148,163,184,.15)');
      c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.moveTo(tcx, tt); c.lineTo(tcx + tw / 2, tb); c.lineTo(tcx - tw / 2, tb); c.closePath(); c.moveTo(tcx - tw / 4, my); c.lineTo(tcx + tw / 4, my); c.moveTo(tcx, my); c.lineTo(tcx, tb); c.stroke();
      c.fillStyle = ink; schrift(c, th * .2, 800); c.textAlign = 'center'; mitte(c, 'U', tcx, tt + th * .32); mitte(c, 'R', tcx - tw * .19, my + th * .27); mitte(c, 'I', tcx + tw * .19, my + th * .27); schrift(c, th * .13, 800); mitte(c, '·', tcx, my + th * .27);
      c.fillStyle = ink; schrift(c, 13 * k, 800); c.fillText('Rechendreieck (antippen)', tcx, dy + 18 * k);
      const erg = rechne(rd.ges, rd), fmt = { U: x => z(x, 2) + ' V', R: x => Number.isFinite(x) ? N(x, 1) + ' Ω' : '∞', I: x => N(x, 1) + ' mA' };
      const formel = { U: `U = R · I = ${N(rd.R, 0)} Ω · ${zk(rd.I / 1000, 3)} A = ${fmt.U(erg)}`, R: `R = U / I = ${z(rd.U, 1)} V / ${zk(rd.I / 1000, 3)} A = ${fmt.R(erg)}`, I: `I = U / R = ${z(rd.U, 1)} V / ${N(rd.R, 0)} Ω = ${zk(erg / 1000, 4)} A = ${fmt.I(erg)}` }[rd.ges];
      c.fillStyle = M.hd('#b45309', '#fbbf24'); schrift(c, 13.5 * k, 800); umbruch(c, formel, tcx, tb + 26 * k, dw - 20, 18 * k);
      // Kennlinie
      const kx0 = W * .74, ky0 = H * .51, kw = W * .245, kh = H * .46; karte(c, kx0, ky0, kw, kh);
      const ax = kx0 + 40 * k, ay = ky0 + kh - 30 * k, aw = kw - 54 * k, ah = kh - 64 * k, Imax = 130, pX = u => ax + u / 12 * aw, pY = i => ay - i / Imax * ah;
      c.fillStyle = ink; schrift(c, 13 * k, 800); c.textAlign = 'left'; c.fillText('Kennlinie (I-U-Diagramm)', kx0 + 12, ky0 + 18 * k);
      c.strokeStyle = 'rgba(148,163,184,.3)'; c.lineWidth = 1; for (let u = 0; u <= 12; u += 2) { c.beginPath(); c.moveTo(pX(u), ay); c.lineTo(pX(u), ay - ah); c.stroke(); } for (let i = 0; i <= 120; i += 20) { c.beginPath(); c.moveTo(ax, pY(i)); c.lineTo(ax + aw, pY(i)); c.stroke(); }
      c.strokeStyle = ink; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ax, ay - ah); c.lineTo(ax, ay); c.lineTo(ax + aw, ay); c.stroke();
      c.fillStyle = mut; schrift(c, 10 * k, 600); c.textAlign = 'center'; for (let u = 0; u <= 12; u += 4) c.fillText(String(u), pX(u), ay + 12 * k); c.fillText('U in V', ax + aw / 2, ay + 24 * k); c.textAlign = 'right'; for (let i = 0; i <= 120; i += 40) c.fillText(String(i), ax - 4, pY(i) + 3);
      c.save(); c.translate(kx0 + 11, ay - ah / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('I in mA', 0, 0); c.restore();
      for (const [kk, pts] of Object.entries(reihen)) { if (!pts.length) continue; const s = pts.slice().sort((a, b) => a[0] - b[0]); c.strokeStyle = c.fillStyle = BAUT[kk].farbe; c.lineWidth = 2; c.beginPath(); c.moveTo(pX(0), pY(0)); s.forEach(([u, i]) => c.lineTo(pX(u), pY(i * 1000))); c.stroke(); s.forEach(([u, i]) => { c.beginPath(); c.arc(pX(u), pY(i * 1000), 3.5 * k, 0, 7); c.fill(); }); }
      if (sch === 'richtig' && sicherung) { c.strokeStyle = BAUT[bt].farbe; c.lineWidth = 2; c.beginPath(); c.arc(pX(U), pY(Z.Ia * 1000), 7 * k, 0, 7); c.stroke(); }
    });
    const rdBox = h('div');
    const baueRd = () => { rdBox.innerHTML = ''; const gr = { U: ['U', 0, 24, .5, 'V'], R: ['R', 10, 1000, 10, 'Ω'], I: ['I', 5, 500, 5, 'mA'] };
      rdBox.append(v.wahl([['U', 'U gesucht'], ['R', 'R gesucht'], ['I', 'I gesucht']], rd.ges, w => { rd.ges = w; baueRd(); }));
      for (const g0 of ['U', 'R', 'I']) if (g0 !== rd.ges) { const [n0, min, max, step, e0] = gr[g0]; rdBox.append(v.stufen({ label: n0 + ' (gegeben)', min, max, step, wert: rd[g0], einheit: e0, format: x => zk(x, 1), onInput: x => { rd[g0] = x; } })); }
      rdBox.append(v.knopf('⤵ Messwerte vom Steckbrett übernehmen', () => { const Z = zustand(); rd.U = U; rd.I = Math.round(Z.Ia * 1000 / 5) * 5 || 5; rd.R = bt === 'lampe' ? Math.round(U / Math.max(Z.Ia, 1e-6) / 10) * 10 || 10 : BAUT[bt].R; rd.ges = 'R'; baueRd(); })); };
    const anz = v.anzeige();
    const uebernehmen = () => { const Z = zustand(); if (sch !== 'richtig' || !sicherung) { L.toast('Erst die Messgeräte richtig anschließen!'); return; }
      const r = reihen[bt], i = r.findIndex(p => p[0] === U); if (i >= 0) r.splice(i, 1); r.push([U, Z.Ia]); r.sort((a, b) => a[0] - b[0]); zeigeAnz(); };
    const zeigeAnz = () => { const r = reihen[bt]; anz.innerHTML = r.length ? `<b>${BAUT[bt].name}</b>: ${r.length} Messwerte<br>` + r.map(([u, i]) => `${z(u, 1)} V → ${z(i * 1000, 1)} mA`).join('<br>') : 'Noch keine Messwerte für dieses Bauteil.'; };
    v.regler.append(v.titel('Bauteil'), v.wahl(Object.entries(BAUT).map(([kk, b]) => [kk, b.name]), bt, w => { bt = w; zeigeAnz(); }), uSlider,
      v.titel('Schaltung'), schWahl = v.wahl([['richtig', '✓ richtig angeschlossen'], ['tausch', '✗ Messgeräte vertauscht'], ['kurz', '✗ Amperemeter parallel']], sch, w => setzeSch(w)), v.text('Die Messgeräte auf dem Tisch lassen sich auch direkt antippen, um sie anders anzuschließen.'),
      v.knopf('📝 Messwert in die Tabelle', uebernehmen, 'prim'), anz, v.knopf('🗑 Messreihe dieses Bauteils löschen', () => { reihen[bt] = []; zeigeAnz(); }),
      v.titel('Rechendreieck'), rdBox);
    baueRd(); zeigeAnz();
    v.schritte([
      { text: 'Wähle den <b>Widerstand 100 Ω</b> und stelle am Netzgerät <b>6 V</b> ein (Drehknopf oder Regler). Lies die Stromstärke ab.', pruef: () => bt === 'r100' && U === 6 && sch === 'richtig' },
      { text: 'Nimm eine <b>Messreihe</b> für einen Widerstand auf: mindestens 5 verschiedene Spannungen, jeweils „Messwert in die Tabelle“.', pruef: () => ['r100', 'r220', 'r470'].some(kk => reihen[kk].length >= 5), tipp: 'Zum Beispiel 0 V, 2 V, 4 V, 6 V, 8 V, 10 V, 12 V.' },
      { text: 'Nimm dieselbe Messreihe für die <b>Glühlampe</b> auf. Vergleiche die Kennlinien.', pruef: () => reihen.lampe.length >= 5, tipp: 'Bei der Glühlampe wird der Draht heiß – sein Widerstand steigt. Die Kennlinie wird flacher.' },
      { text: '<b>Rechendreieck:</b> Eine Lampe hat bei 12 V eine Stromstärke von 100 mA. Wie groß ist ihr Widerstand? Tippe im Dreieck auf R.', pruef: () => rd.ges === 'R' && rd.U === 12 && rd.I === 100 },
      { text: 'Was passiert, wenn man die <b>Messgeräte falsch</b> anschließt? Probiere beide Fehler aus.', pruef: () => fehlerGesehen.size >= 2 },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    v.live = true;
    v.auswertung(() => { const teile = [];
      for (const [kk, r] of Object.entries(reihen)) if (r.length) teile.push(v.titel(BAUT[kk].name), v.tabelle(['U in V', 'I in mA', 'R = U / I'], r.map(([u, i]) => [z(u, 1), z(i * 1000, 1), i > 0 ? N(u / i, 1) + ' Ω' : '–'])));
      const rh = Object.entries(reihen).filter(([, r]) => r.length);
      if (rh.length) teile.push(v.diagramm({ xLabel: 'Spannung U in V', yLabel: 'Stromstärke I in mA', xmin: 0, xmax: 12, ymin: 0, reihen: rh.map(([kk, r]) => ({ name: BAUT[kk].name, farbe: BAUT[kk].farbe, punkte: [[0, 0], ...r.filter(p => p[0] > 0).map(([u, i]) => [u, i * 1000])] })) }));
      else teile.push(v.text('Noch keine Messwerte – stelle Spannungen ein und übernimm sie in die Tabelle.'));
      teile.push(v.merke('Ohmsches Gesetz:', 'Bei einem Widerstand mit gleichbleibender Temperatur ist die Stromstärke proportional zur Spannung: I ~ U. Die Kennlinie ist eine Gerade durch den Ursprung.'),
        v.merke('Widerstand:', 'R = U / I, Einheit 1 Ohm (1 Ω = 1 V/A). Umgestellt: U = R · I und I = U / R (Rechendreieck: die gesuchte Größe zuhalten).'),
        v.merke('Glühlampe:', 'Der Glühdraht wird mit steigender Stromstärke heiß, sein Widerstand nimmt zu (kalt etwa 12 Ω, bei 12 V etwa 120 Ω). Die Kennlinie ist keine Gerade – sie wird flacher.'),
        v.merke('Messgeräte:', 'Das Amperemeter wird in Reihe geschaltet (sehr kleiner Innenwiderstand), das Voltmeter parallel zum Bauteil (sehr großer Innenwiderstand). Ein Amperemeter parallel verursacht einen Kurzschluss.'));
      return teile; });
    v.intern = { strom, rechne: (ges, a) => rechne(ges, a), setze: (b, u, s) => { bt = b; U = u; if (s) sch = s; uSlider.setze(u); pruefKurz(); return zustand(); }, uebernehmen, reihen, rd };
  }
});

// =====================================================================
// 7) Messverfahren und Messfehler
// Länge: Lineal (Ablesegenauigkeit 1 mm, Parallaxe), Messschieber mit 10-teiligem Nonius (0,1 mm: 10 Teilstriche auf 9 mm).
// Volumen: Messzylinder (Meniskus unten ablesen, Auge auf Höhe), Überlaufmethode. Masse: Balkenwaage mit Wägesatz, Digitalwaage mit Tara.
// Zeit: Stoppuhr am Fadenpendel (T = 2π·√(l/g)), Reaktionszeit mit fallendem Lineal (t = √(2s/g)). Mittelwert aus mehreren Messungen.
// =====================================================================
const SATZ = [100, 50, 20, 20, 10, 5, 2, 2, 1];
const SUBS = { laenge: [['lineal', '📏 Lineal'], ['schieber', '🔧 Messschieber']], volumen: [['zylinder', '🧪 Messzylinder'], ['ueberlauf', '🪨 Überlaufmethode']], masse: [['balken', '⚖ Balkenwaage'], ['digital', '🔢 Digitalwaage']], zeit: [['reaktion', '⚡ Reaktionszeit'], ['pendel', '⏱ Pendel stoppen']] };
const EINH = { lineal: 'cm', schieber: 'mm', zylinder: 'mL', ueberlauf: 'mL', balken: 'g', digital: 'g', reaktion: 's', pendel: 's' };
const MUENZE = { werk: ['Werkstück', null], euro1: ['1-Euro-Münze', 23.25], cent10: ['10-Cent-Münze', 19.75] };
L.versuch({ id: 'messen', fach: 'physik', bereich: 'Energie & Messen', icon: '📏', titel: 'Messverfahren und Messfehler', jg: '7–9',
  kurz: 'Länge mit Lineal und Messschieber (Nonius), Volumen mit Messzylinder (Meniskus) und Überlaufmethode, Masse mit Balken- und Digitalwaage, Zeit mit Stoppuhr und Reaktionstest. Mittelwerte bilden und Messfehler erkennen.',
  start(v) {
    const C = v.canvas(), c = C.ctx, rz = L.zufall(Date.now() % 100000);
    let modus = 'laenge', zeit = 0, geo = {}, zug = null, hilfe = false;
    const sub = { laenge: 'lineal', volumen: 'zylinder', masse: 'balken', zeit: 'reaktion' }, werte = { lineal: [], schieber: [], zylinder: [], ueberlauf: [], balken: [], digital: [], reaktion: [], pendel: [] };
    const zuf = (a, b, st) => Math.round((a + rz() * (b - a)) / st) * st;
    const ob = {
      lineal: { L: zuf(5, 12, .1), start: [0, 1, 2][Math.floor(rz() * 3)], blick: 0 },
      schieber: { art: 'werk', b: zuf(12, 75, .1), auf: 90, drin: true },
      zylinder: { V: zuf(22, 88, 1), auge: 0 },
      ueberlauf: { V: zuf(12, 40, 1), tauch: 0, fluss: 0, los: false },
      balken: { m: zuf(8, 200, 1), rechts: [], phi: 0, om: 0 },
      digital: { glas: zuf(45, 60, .1), wasser: 0, tara: 0, drauf: false },
      reaktion: { zustand: 'warten', t0: 0, start: 0, s: 0 },
      pendel: { L: 1, t0: performance.now(), uhr: 0, laeuft: false, ab: 0, n: 10 }
    };
    const s_ = () => sub[modus];
    const wahr = () => { const s = s_(); return s === 'lineal' ? ob.lineal.L : s === 'schieber' ? (ob.schieber.drin ? breite() : ob.schieber.auf) : s === 'zylinder' ? ob.zylinder.V : s === 'ueberlauf' ? ob.ueberlauf.V : s === 'balken' ? ob.balken.m : s === 'digital' ? ob.digital.wasser : null; };
    const TOL = { lineal: .1, schieber: .1, zylinder: .5, ueberlauf: 1, balken: .5, digital: .15 };
    const breite = () => MUENZE[ob.schieber.art][1] || ob.schieber.b;
    const summeR = () => ob.balken.rechts.reduce((a, i) => a + SATZ[i], 0);
    const mittel = arr => arr.length ? arr.reduce((a, b) => a + b.x, 0) / arr.length : 0;
    const T0 = () => 2 * Math.PI * Math.sqrt(ob.pendel.L / g);
    const eintragen = x => { const s = s_(); if (!Number.isFinite(x)) { L.toast('Bitte eine Zahl eingeben, z. B. 7,4'); return; }
      if (s === 'ueberlauf' && ob.ueberlauf.fluss < ob.ueberlauf.V - .01) { L.toast('Erst den Stein ganz eintauchen und warten, bis kein Wasser mehr fließt.'); return; }
      const ok = Math.abs(x - wahr()) <= TOL[s] + 1e-9; werte[s].push({ x, ok, wahr: wahr() }); L.toast(ok ? '✓ Gut abgelesen!' : '✗ Das stimmt noch nicht genau – lies noch einmal ab.'); zeigeListe(); v.aktualisiere(); };
    const fangen = () => { const r = ob.reaktion, jetzt = performance.now(); if (modus !== 'zeit' || sub.zeit !== 'reaktion') return;
      if (r.zustand === 'bereit') { r.zustand = 'zufrueh'; L.toast('Zu früh! Warte, bis das Lineal fällt.'); }
      else if (r.zustand === 'faellt') { const t = (jetzt - r.start) / 1000; r.s = .5 * g * t * t; if (r.s > .5) { r.zustand = 'verpasst'; return; } r.zustand = 'gefangen'; werte.reaktion.push({ x: t, s: r.s, ok: true }); zeigeListe(); v.aktualisiere(); } };
    const taste = e => { if (e.code === 'Space' && modus === 'zeit' && sub.zeit === 'reaktion' && !e.target.closest('input, textarea')) { e.preventDefault(); fangen(); } };
    document.addEventListener('keydown', taste); v.ende.push(() => document.removeEventListener('keydown', taste));
    v.zeiger(C.cv, {
      down: q => { const s = s_(); zug = null;
        if (s === 'schieber' && geo.sch) { const G = geo.sch; if (q.y > G.lupe.y && q.y < G.lupe.y + G.lupe.h && q.x > G.lupe.x && q.x < G.lupe.x + G.lupe.w) zug = { fein: true, x: q.x, auf: ob.schieber.auf }; else if (Math.abs(q.x - G.jx) < 60 * skal(C) && q.y > G.y0 - 60 && q.y < G.y1 + 20) zug = { x: q.x, auf: ob.schieber.auf }; }
        if (s === 'balken' && geo.wb) { for (const st of geo.wb.satz) if (Math.hypot(q.x - st.x, q.y - st.y) < st.r + 8) { if (!ob.balken.rechts.includes(st.i)) ob.balken.rechts.push(st.i); v.aktualisiere(); return; }
          const sch = geo.wb.rechts; if (Math.abs(q.x - sch.x) < sch.r && Math.abs(q.y - sch.y) < 70 * skal(C) && ob.balken.rechts.length) { ob.balken.rechts.pop(); v.aktualisiere(); } }
        if (s === 'reaktion') fangen(); },
      move: q => { if (!zug) return; const G = geo.sch, d = (q.x - zug.x) / (zug.fein ? G.pxl : G.pxmm); ob.schieber.auf = L.clamp(zug.auf + d, ob.schieber.drin ? breite() : 0, 120); },
      up: () => { zug = null; v.aktualisiere(); } });

    // --- Zeichenhilfen ---
    /* Lupenausschnitt: Inhalt vergrößert, Rand als schwarz eloxierte Fassung mit Glanzkante, Glas mit Randabdunklung und Fensterreflex */
    /* Labor-Look: Lupenausschnitt als gemeinsames Bildfeld (Karte, Radius 12), darin vergrößerter Inhalt mit Randabdunklung und Glasreflex */
    const lupe = (x, y, w, hh, k, inhalt) => { M.bildfeld(c, x, y, w, hh, () => { inhalt();
        const vg = c.createRadialGradient(x + w / 2, y + hh / 2, Math.min(w, hh) * .35, x + w / 2, y + hh / 2, Math.max(w, hh) * .62); vg.addColorStop(0, 'rgba(20,40,70,0)'); vg.addColorStop(1, 'rgba(20,40,70,.09)'); c.fillStyle = vg; c.fillRect(x, y, w, hh);
        c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x + w * .04, y); c.lineTo(x + w * .2, y); c.lineTo(x + w * .1, y + hh); c.lineTo(x - w * .06, y + hh); c.closePath(); c.fill(); });
      M.text(c, '🔍 Lupe', x + 6, y - 8, { stufe: 'leicht', halo: true }); };
    const zylinderMal = (x, boden, b, hh, vmax, V, k, opt) => { const oben = boden - hh, pro = (hh - 14 * k) / vmax, fy = boden - 6 * k - V * pro;
      const form = k2 => { k2.beginPath(); k2.moveTo(x - b / 2, oben); k2.lineTo(x - b / 2, boden - 6 * k); k2.lineTo(x + b / 2, boden - 6 * k); k2.lineTo(x + b / 2, oben); };
      c.fillStyle = '#475569'; L.rr(c, x - b * .9, boden - 7 * k, b * 1.8, 7 * k, 3); c.fill();
      M.glas(c, form, { x: x - b / 2, y: oben, w: b, h: hh }, V > .05 ? () => { M.fluessigkeit(c, x - b / 2, x + b / 2, fy, boden - 6 * k, 'rgba(96,165,250,.55)', .2, zeit);
        c.fillStyle = 'rgba(96,165,250,.55)'; c.beginPath(); c.moveTo(x - b / 2, fy - 4 * k); c.quadraticCurveTo(x - b / 2 + 3, fy, x - b / 4, fy); c.lineTo(x - b / 2, fy); c.fill(); c.beginPath(); c.moveTo(x + b / 2, fy - 4 * k); c.quadraticCurveTo(x + b / 2 - 3, fy, x + b / 4, fy); c.lineTo(x + b / 2, fy); c.fill(); } : null);
      c.fillStyle = L.dunkel() ? '#e2e8f0' : '#1e293b'; c.strokeStyle = c.fillStyle; c.lineWidth = 1; schrift(c, 9.5 * k, 600); c.textAlign = 'left';
      const st = opt.schritt || 1; for (let i = st; i <= vmax; i += st) { const y = boden - 6 * k - i * pro, lang = i % 10 === 0 ? b * .45 : i % 5 === 0 ? b * .3 : b * .17; c.beginPath(); c.moveTo(x - b / 2 + 2, y); c.lineTo(x - b / 2 + 2 + lang, y); c.stroke(); if (i % opt.beschr === 0) c.fillText(String(i), x - b / 2 + 4 + b * .45, y + 3); }
      c.fillStyle = L.farbe('muted'); schrift(c, 10 * k, 700); c.textAlign = 'center'; c.fillText(vmax + ' mL', x, oben - 6); return { fy, pro }; };

    v.loop(dt => {
      zeit += dt; const W = C.w, H = C.h, k = skal(C), ink = L.farbe('text'), mut = L.farbe('muted'), s = s_();
      if (s === 'lineal' || s === 'schieber') M.platte(c, W, H, 'glatt'); /* Labor-Look: Messgerät liegt auf der Tischplatte (Draufsicht) */
      else M.labor(c, W, H, s === 'reaktion' ? .985 : .86, { raum: true }); /* beim Fall-Lineal: Tisch ganz unten, damit das Lineal frei fällt */
      if (s === 'lineal') {
        const o = ob.lineal, x0 = W * .05, pxmm = (W * .6) / 160, ry = H * .44, rh = 52 * k;
        /* Lineal aus klarem Kunststoff: Schlagschatten auf dem Papier, abgeschrägte Ablesekante oben, Glanzstreifen, leicht bläuliche Kanten */
        const lb0 = 160 * pxmm + 20 * k; c.fillStyle = 'rgba(30,50,80,.16)'; L.rr(c, x0 - 7 * k, ry + 5 * k, lb0, rh, 4); c.fill();
        const rg = c.createLinearGradient(0, ry, 0, ry + rh); rg.addColorStop(0, 'rgba(236,246,252,.95)'); rg.addColorStop(.12, 'rgba(214,234,248,.92)'); rg.addColorStop(.85, 'rgba(190,218,238,.92)'); rg.addColorStop(1, 'rgba(150,188,216,.95)'); c.fillStyle = rg; L.rr(c, x0 - 10 * k, ry, lb0, rh, 4); c.fill(); c.strokeStyle = 'rgba(70,100,130,.75)'; c.lineWidth = 1; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x0 - 8 * k, ry + 1, lb0 - 4 * k, 1.5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0 - 8 * k, ry + rh * .62, lb0 - 4 * k, rh * .1); c.fillStyle = 'rgba(60,100,140,.12)'; c.fillRect(x0 - 10 * k, ry + rh - 4 * k, lb0, 4 * k);
        c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 10 * k, 700); c.textAlign = 'center';
        for (let i = 0; i <= 160; i++) { const x = x0 + i * pxmm, l = i % 10 === 0 ? 18 : i % 5 === 0 ? 12 : 7; c.lineWidth = i % 10 ? .8 : 1.3; c.beginPath(); c.moveTo(x, ry); c.lineTo(x, ry + l * k); c.stroke(); if (i % 10 === 0) c.fillText(String(i / 10), x, ry + 30 * k); }
        c.fillText('cm', x0 + 163 * pxmm, ry + 30 * k);
        const px0 = x0 + o.start * 10 * pxmm, px1 = px0 + o.L * 10 * pxmm, py = ry - 12 * k, ph = 16 * k, sh = Math.tan(o.blick * RAD) * 3;
        /* Bleistift (Sechskant, von der Seite): helle obere Kante, mittlere Fläche, dunkle untere Kante; Holzkegel mit Schnittkanten, Mine mit Glanz.
           Am hinteren Ende lackierte Kappe – sie gehört zur Länge des Stifts (Messung von Ende bis Spitze). */
        const stift = (dx) => { const lg = px1 - px0, kx0 = px0 + dx + lg * .86;
          c.fillStyle = 'rgba(30,50,80,.18)'; c.beginPath(); c.moveTo(px0 + dx + 2, py + ph / 2 + 1); c.lineTo(kx0 + 2, py + ph / 2 + 1); c.lineTo(px1 + dx + 2, py + 3 * k); c.lineTo(px0 + dx + 2, py + ph / 2 + 4 * k); c.fill(); /* Schatten auf dem Lineal */
          const pg = c.createLinearGradient(0, py - ph / 2, 0, py + ph / 2); pg.addColorStop(0, '#fff3a6'); pg.addColorStop(.3, '#fde047'); pg.addColorStop(.33, '#f5c518'); pg.addColorStop(.67, '#e8b20c'); pg.addColorStop(.7, '#c98d06'); pg.addColorStop(1, '#9a6a04'); c.fillStyle = pg;
          c.fillRect(px0 + dx, py - ph / 2, lg * .86, ph);
          const hg = c.createLinearGradient(0, py - ph / 2, 0, py + ph / 2); hg.addColorStop(0, '#f6dcb8'); hg.addColorStop(.5, '#e7bf8f'); hg.addColorStop(1, '#b98a58'); c.fillStyle = hg; c.beginPath(); c.moveTo(kx0 - .5, py - ph / 2); c.lineTo(px1 + dx, py); c.lineTo(kx0 - .5, py + ph / 2); c.closePath(); c.fill();
          c.fillStyle = pg; c.beginPath(); c.moveTo(kx0 - .5, py - ph / 2); c.quadraticCurveTo(kx0 + lg * .035, py - ph * .2, kx0 + lg * .012, py); c.quadraticCurveTo(kx0 + lg * .035, py + ph * .2, kx0 - .5, py + ph / 2); c.closePath(); c.fill(); /* geschwungene Lackkante am Anspitzkegel */
          c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(px1 + dx - lg * .035, py - ph * .14); c.lineTo(px1 + dx, py); c.lineTo(px1 + dx - lg * .035, py + ph * .14); c.fill(); c.strokeStyle = 'rgba(200,210,220,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(px1 + dx - lg * .03, py - ph * .08); c.lineTo(px1 + dx - 1, py - .5); c.stroke();
          const kg = c.createLinearGradient(0, py - ph / 2, 0, py + ph / 2); kg.addColorStop(0, '#fb7185'); kg.addColorStop(.35, '#e11d48'); kg.addColorStop(1, '#881337'); c.fillStyle = kg; L.rr(c, px0 + dx, py - ph / 2, 6 * k, ph, 1.5); c.fill(); };
        stift(0);
        const lx = W * .05, lw = W * .6, ly = H * .6, lh = H * .3, z0 = (px1 + (o.blick ? sh * pxmm : 0)), f = 5;
        lupe(lx, ly, lw, lh, k, () => { const cx = lx + lw / 2, pm = pxmm * f, mm0 = o.start * 10 + o.L * 10;
          c.fillStyle = 'rgba(219,234,254,.9)'; c.fillRect(lx, ly + lh * .45, lw, lh * .55); c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 14 * k, 700); c.textAlign = 'center';
          for (let i = Math.floor(mm0 - lw / 2 / pm) - 1; i <= mm0 + lw / 2 / pm + 1; i++) { if (i < 0) continue; const x = cx + (i - mm0) * pm + sh * pm, l = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; c.lineWidth = i % 10 ? 1.4 : 2.4; c.beginPath(); c.moveTo(x, ly + lh * .45); c.lineTo(x, ly + lh * .45 + l * k); c.stroke(); if (i % 10 === 0) c.fillText(String(i / 10), x, ly + lh * .45 + 64 * k); }
          const y1 = ly + lh * .12, y2 = ly + lh * .42, ym2 = ly + lh * .27, kx2 = cx - 18 * pm;
          const pg = c.createLinearGradient(0, y1, 0, y2); pg.addColorStop(0, '#fff3a6'); pg.addColorStop(.3, '#fde047'); pg.addColorStop(.33, '#f5c518'); pg.addColorStop(.67, '#e8b20c'); pg.addColorStop(.7, '#c98d06'); pg.addColorStop(1, '#9a6a04'); c.fillStyle = pg; c.fillRect(lx, y1, kx2 - lx, y2 - y1);
          const hg = c.createLinearGradient(0, y1, 0, y2); hg.addColorStop(0, '#f6dcb8'); hg.addColorStop(.5, '#e7bf8f'); hg.addColorStop(1, '#b98a58'); c.fillStyle = hg; c.beginPath(); c.moveTo(kx2 - .5, y1); c.lineTo(cx, ym2); c.lineTo(kx2 - .5, y2); c.fill();
          c.fillStyle = pg; c.beginPath(); c.moveTo(kx2 - .5, y1); c.quadraticCurveTo(kx2 + 4.5 * pm, ym2 - (y2 - y1) * .2, kx2 + 1.5 * pm, ym2); c.quadraticCurveTo(kx2 + 4.5 * pm, ym2 + (y2 - y1) * .2, kx2 - .5, y2); c.fill();
          c.fillStyle = '#2b2f36'; c.beginPath(); c.moveTo(cx - 5 * pm, ly + lh * .23); c.lineTo(cx, ym2); c.lineTo(cx - 5 * pm, ly + lh * .31); c.fill(); c.strokeStyle = 'rgba(200,210,220,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 4.4 * pm, ly + lh * .245); c.lineTo(cx - 1, ym2 - .5); c.stroke(); });
        void z0;
        c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText('Wie lang ist der Bleistift? Achte darauf, wo er anfängt!', 16, 28 * k);
        c.fillStyle = mut; schrift(c, 13 * k, 600); c.fillText(o.blick ? `Du schaust schräg (${o.blick}°) – dadurch verschiebt sich die Ablesung (Parallaxe).` : 'Du schaust senkrecht von oben auf die Skala.', 16, 50 * k);
        // Blickrichtung (Seitenansicht)
        const ex = W * .78, ey = H * .3; c.fillStyle = L.dunkel() ? '#334155' : '#cbd5e1'; c.fillRect(ex - 60 * k, ey + 40 * k, 120 * k, 10 * k); c.fillStyle = '#facc15'; c.fillRect(ex - 60 * k, ey + 26 * k, 60 * k, 12 * k);
        const ew = o.blick * RAD, eyx = ex + Math.sin(ew) * 110 * k, eyy = ey + 32 * k - Math.cos(ew) * 110 * k; c.strokeStyle = '#2563eb'; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(eyx, eyy); c.lineTo(ex, ey + 32 * k); c.lineTo(ex - Math.tan(ew) * 8 * k, ey + 40 * k); c.stroke(); c.setLineDash([]);
        augeProfil(c, eyx, eyy, 13 * k, Math.atan2(ey + 32 * k - eyy, ex - eyx));
        c.fillStyle = mut; schrift(c, 11 * k, 600); c.textAlign = 'center'; c.fillText('Seitenansicht: Auge, Stiftspitze, Skala', ex, ey + 68 * k);
      } else if (s === 'schieber') {
        const o = ob.schieber, x0 = W * .08, pxmm = (W * .62) / 140, y0 = H * .2, bh = 34 * k, y1 = y0 + bh, jx = x0 + o.auf * pxmm;
        metall(c, x0 - 40 * k, y0, 150 * pxmm + 50 * k, bh);
        c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 10 * k, 700); c.textAlign = 'center';
        for (let i = 0; i <= 140; i++) { const x = x0 + i * pxmm, l = i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y1 - l * k); c.stroke(); if (i % 10 === 0) c.fillText(String(i / 10), x, y0 + 11 * k); }
        // feste Backe
        const backe = (x, sg) => { c.fillStyle = '#9ca3af'; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y1 + 120 * k); c.lineTo(x - sg * 16 * k, y1 + 112 * k); c.lineTo(x - sg * 26 * k, y1); c.closePath(); const gr = c.createLinearGradient(x - 26 * k, 0, x + 26 * k, 0); gr.addColorStop(0, '#6b7280'); gr.addColorStop(.5, '#e5e7eb'); gr.addColorStop(1, '#6b7280'); c.fillStyle = gr; c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke(); };
        backe(x0, 1);
        if (o.drin) { const bw = breite() * pxmm; if (o.art === 'werk') { const gr = c.createLinearGradient(0, y1 + 50 * k, 0, y1 + 110 * k); gr.addColorStop(0, '#cbd5e1'); gr.addColorStop(.5, '#f8fafc'); gr.addColorStop(1, '#64748b'); c.fillStyle = gr; c.fillRect(x0, y1 + 50 * k, bw, 60 * k); c.strokeStyle = '#475569'; c.strokeRect(x0, y1 + 50 * k, bw, 60 * k); }
          else { const gr = c.createLinearGradient(x0, 0, x0 + bw, 0); gr.addColorStop(0, '#a16207'); gr.addColorStop(.5, o.art === 'euro1' ? '#e5e7eb' : '#fcd34d'); gr.addColorStop(1, '#a16207'); c.fillStyle = gr; L.rr(c, x0, y1 + 70 * k, bw, 20 * k, 5 * k); c.fill(); } }
        // Schieber mit Nonius
        const sw = 30 * pxmm; c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(jx - 26 * k + 4, y0 - 12 * k + 4, sw + 26 * k, bh + 24 * k);
        const sg2 = c.createLinearGradient(0, y0 - 12 * k, 0, y1 + 12 * k); sg2.addColorStop(0, '#e5e7eb'); sg2.addColorStop(.5, '#9ca3af'); sg2.addColorStop(1, '#e5e7eb'); c.fillStyle = sg2; c.fillRect(jx - 26 * k, y1 - 2, sw + 26 * k, 26 * k); c.fillRect(jx - 26 * k, y0 - 12 * k, sw + 26 * k, 12 * k);
        backe(jx, -1);
        c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 9 * k, 700);
        for (let i = 0; i <= 10; i++) { const x = jx + i * .9 * pxmm; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y1 - 1); c.lineTo(x, y1 + (i % 5 ? 7 : 11) * k); c.stroke(); if (i % 5 === 0) c.fillText(String(i), x, y1 + 20 * k); }
        c.fillStyle = 'rgba(37,99,235,.15)'; c.fillRect(jx - 26 * k, y0 - 12 * k, 22 * k, bh + 36 * k); c.fillStyle = '#2563eb'; schrift(c, 11 * k, 800); c.fillText('⇔', jx - 15 * k, y1 + 54 * k);
        // Lupe auf den Nonius
        const lx = W * .05, lw = W * .66, ly = H * .6, lh = H * .32, pxl = lw / 18; geo.sch = { jx, y0, y1, pxmm, pxl, lupe: { x: lx, y: ly, w: lw, h: lh } };
        lupe(lx, ly, lw, lh, k, () => { const m0 = o.auf - 3, X = mm => lx + (mm - m0) * pxl, ym = ly + lh * .46;
          c.fillStyle = '#d1d5db'; c.fillRect(lx, ly, lw, ym - ly); c.fillStyle = '#e5e7eb'; c.fillRect(X(o.auf) - 20, ym, lw, lh); c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 15 * k, 800); c.textAlign = 'center';
          for (let i = Math.floor(m0); i <= m0 + 19; i++) { if (i < 0) continue; const x = X(i), l = i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 18; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, ym); c.lineTo(x, ym - l * k); c.stroke(); if (i % 10 === 0) c.fillText(String(i / 10), x, ym - 46 * k); }
          const tr0 = Math.round((o.auf - Math.floor(o.auf)) * 10) % 10;
          for (let i = 0; i <= 10; i++) { const x = X(o.auf + i * .9), l = i % 5 === 0 ? 30 : 20; c.strokeStyle = hilfe && i === tr0 ? '#dc2626' : '#111827'; c.lineWidth = hilfe && i === tr0 ? 3 : 1.6; c.beginPath(); c.moveTo(x, ym); c.lineTo(x, ym + l * k); c.stroke(); c.fillStyle = c.strokeStyle; schrift(c, 13 * k, 800); c.fillText(String(i), x, ym + 46 * k); }
          c.fillStyle = '#475569'; schrift(c, 11 * k, 700); c.textAlign = 'left'; c.fillText('Hauptskala (mm)', lx + 10, ly + 16 * k); c.fillText('Nonius (Zehntel-mm)', X(o.auf) + 4, ly + lh - 10 * k); });
        c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText(o.drin ? `Miss: ${MUENZE[o.art][0]}` : 'Messschieber ohne Gegenstand (Nullpunkt prüfen)', 16, 26 * k);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText('Schieber am blauen Griff ziehen. In der Lupe kannst du fein verstellen.', 16, H * .2 - 34 * k);
        const ix = W * .74, iw = W * .24; karte(c, ix, H * .26, iw, H * .3); c.fillStyle = ink; schrift(c, 13.5 * k, 800); c.fillText('So liest du ab:', ix + 12, H * .26 + 22 * k); c.fillStyle = mut; schrift(c, 12 * k, 600);
        umbruch(c, '1. Ganze Millimeter: Strich der Hauptskala links neben der Null des Nonius. 2. Zehntel: Welcher Noniusstrich liegt genau auf einem Strich der Hauptskala? 3. Beides zusammen, z. B. 23 mm + 0,4 mm = 23,4 mm.', ix + 12, H * .26 + 42 * k, iw - 24, 16 * k);
      } else if (s === 'zylinder') {
        const o = ob.zylinder, ty = H * .86, x = W * .22, b = 46 * k, hh = H * .7, Z = zylinderMal(x, ty, b, hh, 100, o.V, k, { beschr: 10 }), shift = o.auge * .55;
        const eyy = Z.fy - o.auge * Z.pro * 2.2; c.strokeStyle = '#2563eb'; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 150 * k, eyy); c.lineTo(x, Z.fy); c.stroke(); c.setLineDash([]);
        augeProfil(c, x + 160 * k, eyy, 13 * k, Math.atan2(Z.fy - eyy, -160 * k));
        const lx = W * .42, lw = W * .3, ly = H * .12, lh = H * .62;
        lupe(lx, ly, lw, lh, k, () => { const cy = ly + lh / 2, pm = lh / 12, Y = vv => cy - (vv - o.V - shift) * pm;
          const gg = c.createLinearGradient(lx, 0, lx + lw, 0); gg.addColorStop(0, 'rgba(203,213,225,.5)'); gg.addColorStop(.5, 'rgba(241,245,249,.2)'); gg.addColorStop(1, 'rgba(203,213,225,.5)'); c.fillStyle = gg; c.fillRect(lx, ly, lw, lh);
          c.fillStyle = 'rgba(96,165,250,.5)'; c.beginPath(); c.moveTo(lx, cy - 2.2 * pm); c.quadraticCurveTo(lx + lw * .12, cy, lx + lw / 2, cy); c.quadraticCurveTo(lx + lw * .88, cy, lx + lw, cy - 2.2 * pm); c.lineTo(lx + lw, ly + lh); c.lineTo(lx, ly + lh); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(30,64,175,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, cy - 2.2 * pm); c.quadraticCurveTo(lx + lw * .12, cy, lx + lw / 2, cy); c.quadraticCurveTo(lx + lw * .88, cy, lx + lw, cy - 2.2 * pm); c.stroke();
          c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 15 * k, 800); c.textAlign = 'left';
          for (let i = Math.floor(o.V + shift - 7); i <= o.V + shift + 7; i++) { if (i < 0 || i > 100) continue; const y = Y(i), l = i % 10 === 0 ? lw * .4 : i % 5 === 0 ? lw * .28 : lw * .16; c.lineWidth = i % 5 ? 1.4 : 2.2; c.beginPath(); c.moveTo(lx + 10, y); c.lineTo(lx + 10 + l, y); c.stroke(); if (i % 5 === 0) c.fillText(String(i), lx + 16 + lw * .4, y + 5); } });
        c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText('Wie viel Wasser ist im Messzylinder?', W * .42, H * .06);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText(o.auge === 0 ? '👁 Auge genau auf Höhe des Meniskus' : o.auge > 0 ? '👁 Auge zu hoch: Du liest zu viel ab!' : '👁 Auge zu tief: Du liest zu wenig ab!', W * .42, H * .06 + 20 * k);
        const ix = W * .75, iw = W * .23; karte(c, ix, H * .12, iw, H * .36); c.fillStyle = ink; schrift(c, 13.5 * k, 800); c.fillText('Meniskus', ix + 12, H * .12 + 22 * k); c.fillStyle = mut; schrift(c, 12 * k, 600);
        umbruch(c, 'Wasser steigt an der Glaswand etwas hoch. Die Oberfläche ist nach unten gewölbt (Meniskus). Lies immer am tiefsten Punkt ab – und halte das Auge auf derselben Höhe.', ix + 12, H * .12 + 42 * k, iw - 24, 16 * k);
      } else if (s === 'ueberlauf') {
        const o = ob.ueberlauf, ty = H * .86, gx = W * .24, gb = 150 * k, gh = 170 * k, ob0 = ty - gh, spout = ty - gh * .78;
        if (o.los && o.tauch < 1) o.tauch = Math.min(1, o.tauch + dt * .6); const ziel = o.tauch >= 1 ? o.V : Math.max(0, (o.tauch - .55) / .45) * o.V; if (o.fluss < ziel) o.fluss = Math.min(ziel, o.fluss + dt * 14);
        const form = k2 => { k2.beginPath(); k2.moveTo(gx - gb / 2, ob0); k2.lineTo(gx - gb / 2, ty - 6); k2.quadraticCurveTo(gx - gb / 2, ty, gx - gb / 2 + 6, ty); k2.lineTo(gx + gb / 2 - 6, ty); k2.quadraticCurveTo(gx + gb / 2, ty, gx + gb / 2, ty - 6); k2.lineTo(gx + gb / 2, ob0); };
        M.schatten(c, gx, ty + 2, gb * 1.1, 6);
        const sy = ob0 - 70 * k + o.tauch * (gh * .75), sr = 30 * k;
        M.glas(c, form, { x: gx - gb / 2, y: ob0, w: gb, h: gh }, () => M.fluessigkeit(c, gx - gb / 2, gx + gb / 2, spout, ty, 'rgba(96,165,250,.45)', o.fluss < ziel ? 1.5 : .3, zeit));
        c.strokeStyle = '#78716c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx, 20 * k); c.lineTo(gx, sy - sr * .8); c.stroke();
        c.fillStyle = '#6b7280'; c.beginPath(); c.moveTo(gx - sr, sy); c.quadraticCurveTo(gx - sr * .9, sy - sr * .9, gx - sr * .1, sy - sr * .8); c.quadraticCurveTo(gx + sr, sy - sr * .9, gx + sr * 1.1, sy + sr * .1); c.quadraticCurveTo(gx + sr * .6, sy + sr * .9, gx - sr * .2, sy + sr * .75); c.quadraticCurveTo(gx - sr * 1.1, sy + sr * .6, gx - sr, sy); c.fill();
        c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(gx - sr * .3, sy - sr * .3, sr * .35, sr * .2, -.4, 0, 7); c.fill();
        c.strokeStyle = L.dunkel() ? 'rgba(200,225,240,.75)' : 'rgba(70,95,120,.85)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(gx + gb / 2, spout - 4); c.lineTo(gx + gb / 2 + 50 * k, spout + 14 * k); c.moveTo(gx + gb / 2, spout + 6); c.lineTo(gx + gb / 2 + 50 * k, spout + 24 * k); c.stroke();
        const mx = gx + gb / 2 + 70 * k; if (o.fluss < ziel) { c.strokeStyle = 'rgba(96,165,250,.8)'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(gx + gb / 2 + 48 * k, spout + 20 * k); c.quadraticCurveTo(mx, spout + 24 * k, mx, ty - 40 * k); c.stroke(); }
        zylinderMal(mx, ty, 40 * k, H * .62, 50, o.fluss, k, { beschr: 5 });
        const lx = W * .5, lw = W * .22, ly = H * .14, lh = H * .5, Z0 = o.fluss;
        lupe(lx, ly, lw, lh, k, () => { const cy = ly + lh / 2, pm = lh / 10, Y = vv => cy - (vv - Z0) * pm; c.fillStyle = 'rgba(96,165,250,.45)'; c.beginPath(); c.moveTo(lx, cy - 1.5 * pm); c.quadraticCurveTo(lx + lw * .15, cy, lx + lw / 2, cy); c.quadraticCurveTo(lx + lw * .85, cy, lx + lw, cy - 1.5 * pm); c.lineTo(lx + lw, ly + lh); c.lineTo(lx, ly + lh); c.closePath(); c.fill();
          c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 14 * k, 800); c.textAlign = 'left'; for (let i = Math.floor(Z0 - 6); i <= Z0 + 6; i++) { if (i < 0 || i > 50) continue; const y = Y(i), l = i % 5 === 0 ? lw * .4 : lw * .2; c.lineWidth = i % 5 ? 1.4 : 2.2; c.beginPath(); c.moveTo(lx + 8, y); c.lineTo(lx + 8 + l, y); c.stroke(); if (i % 5 === 0) c.fillText(String(i), lx + 14 + lw * .4, y + 5); } });
        c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText('Überlaufmethode: Volumen eines Steins', W * .5, H * .07);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); umbruch(c, 'Das Gefäß ist bis zum Ausguss gefüllt. Taucht der Stein ein, verdrängt er genau sein eigenes Volumen – dieses Wasser läuft in den Messzylinder.', W * .74, H * .2, W * .24, 16 * k);
      } else if (s === 'balken') {
        const o = ob.balken, sr = summeR(), ziel = L.clamp((sr - o.m) * .003, -.22, .22); o.om += (-(o.phi - ziel) * 30 - o.om * 3) * dt; o.phi += o.om * dt;
        const cx = W * .34, cy = H * .22, bl = W * .2, ty = H * .86;
        c.fillStyle = '#334155'; L.rr(c, cx - 70 * k, ty - 16 * k, 140 * k, 16 * k, 4); c.fill(); metall(c, cx - 6 * k, cy, 12 * k, ty - cy - 16 * k, true);
        const ex = Math.cos(o.phi) * bl, ey = Math.sin(o.phi) * bl, Lx = cx - ex, Ly = cy - ey, Rx = cx + ex, Ry = cy + ey;
        c.save(); c.translate(cx, cy); c.rotate(o.phi); metall(c, -bl - 8, -6 * k, 2 * bl + 16, 12 * k); c.fillStyle = '#b91c1c'; c.beginPath(); c.moveTo(-5 * k, 0); c.lineTo(5 * k, 0); c.lineTo(0, 90 * k); c.closePath(); c.fill(); c.restore();
        kugel(c, cx, cy, 8 * k, '#fde68a', '#a16207');
        c.fillStyle = L.dunkel() ? '#e2e8f0' : '#1e293b'; schrift(c, 9 * k, 700); c.textAlign = 'center'; for (let i = -4; i <= 4; i++) { const a = i * .05; c.fillRect(cx + Math.sin(a) * 92 * k - .7, cy + Math.cos(a) * 92 * k, 1.4, (i ? 6 : 10) * k); }
        const schale = (x, y) => { c.strokeStyle = '#78716c'; c.lineWidth = 1.2; const sy0 = y + 140 * k; for (const d of [-40, 0, 40]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * k, sy0); c.stroke(); }
          const gr = c.createLinearGradient(0, sy0, 0, sy0 + 14 * k); gr.addColorStop(0, '#e5e7eb'); gr.addColorStop(1, '#6b7280'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, sy0 + 4 * k, 52 * k, 10 * k, 0, 0, Math.PI); c.fill(); c.fillRect(x - 52 * k, sy0, 104 * k, 4 * k); return sy0; };
        const sl = schale(Lx, Ly), srY = schale(Rx, Ry);
        c.fillStyle = '#57534e'; c.beginPath(); c.moveTo(Lx - 30 * k, sl); c.quadraticCurveTo(Lx - 34 * k, sl - 30 * k, Lx - 8 * k, sl - 36 * k); c.quadraticCurveTo(Lx + 30 * k, sl - 40 * k, Lx + 32 * k, sl); c.closePath(); c.fill(); c.fillStyle = '#f8fafc'; schrift(c, 12 * k, 800); c.fillText('?', Lx, sl - 12 * k);
        let yy = srY; o.rechts.slice().sort((a, b) => SATZ[a] - SATZ[b]).reverse().forEach((i, n) => { const r = (6 + Math.sqrt(SATZ[i]) * 1.6) * k, hh2 = (8 + Math.sqrt(SATZ[i]) * 2.2) * k; const gx = Rx - 40 * k + (n % 4) * 26 * k; if (n % 4 === 0 && n) yy -= 0;
          const gr = c.createLinearGradient(gx - r, 0, gx + r, 0); gr.addColorStop(0, '#a16207'); gr.addColorStop(.45, '#fde68a'); gr.addColorStop(1, '#92400e'); c.fillStyle = gr; c.fillRect(gx - r * .7, yy - hh2 - (n >= 4 ? 30 * k : 0), r * 1.4, hh2); c.fillRect(gx - r * .3, yy - hh2 - 5 * k - (n >= 4 ? 30 * k : 0), r * .6, 5 * k); });
        geo.wb = { rechts: { x: Rx, y: srY - 20 * k, r: 60 * k }, satz: [] };
        const kx = W * .06, ky = H * .7, kw = W * .56; c.fillStyle = '#7c2d12'; L.rr(c, kx, ky, kw, H * .12, 8); c.fill(); schrift(c, 11 * k, 800); c.textAlign = 'left'; c.fillStyle = '#7c2d12'; L.rr(c, kx, ky - 20 * k, c.measureText('Wägesatz – antippen zum Auflegen').width + 16, 24 * k, 6); c.fill(); c.fillStyle = '#fde68a'; c.fillText('Wägesatz – antippen zum Auflegen', kx + 8, ky - 5 * k);
        SATZ.forEach((m0, i) => { const x = kx + 30 * k + i * (kw - 60 * k) / 8, y = ky + H * .06, r = (6 + Math.sqrt(m0) * 1.6) * k; geo.wb.satz.push({ x, y, r, i }); c.fillStyle = '#451a03'; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill();
          if (!o.rechts.includes(i)) { kugel(c, x, y, r, '#fde68a', '#92400e'); } c.fillStyle = '#fde68a'; schrift(c, 10 * k, 800); c.textAlign = 'center'; c.fillText(m0 + ' g', x, y + r + 13 * k); });
        const gl = Math.abs(sr - o.m) < .5; c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText('Balkenwaage: Lege Wägestücke auf, bis die Waage im Gleichgewicht ist.', 16, 26 * k);
        c.fillStyle = gl ? L.farbe('gut') : mut; schrift(c, 14 * k, 700); c.fillText(gl ? '✓ Gleichgewicht! Der Zeiger steht in der Mitte.' : sr > o.m ? 'Rechts ist es zu schwer (rechte Schale unten).' : 'Rechts ist es zu leicht – lege mehr auf.', 16, 48 * k);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.fillText('Aufgelegt: ' + (o.rechts.length ? o.rechts.map(i => SATZ[i] + ' g').join(' + ') + ' = ' + sr + ' g' : 'nichts') + ' · Auf die rechte Schale tippen = letztes Stück wegnehmen', 16, 68 * k);
      } else if (s === 'digital') {
        const o = ob.digital, ty = H * .86, wx = W * .3, ww0 = 240 * k, anz = (o.drauf ? o.glas + o.wasser : 0) - o.tara;
        const wg = c.createLinearGradient(0, ty - 50 * k, 0, ty); wg.addColorStop(0, '#e5e7eb'); wg.addColorStop(1, '#9ca3af'); c.fillStyle = wg; L.rr(c, wx - ww0 / 2, ty - 50 * k, ww0, 50 * k, 10 * k); c.fill(); metall(c, wx - ww0 * .4, ty - 58 * k, ww0 * .8, 8 * k);
        c.fillStyle = '#111827'; L.rr(c, wx - 70 * k, ty - 42 * k, 140 * k, 30 * k, 4); c.fill(); c.fillStyle = '#86efac'; c.font = '700 ' + Math.round(22 * k) + 'px Consolas, monospace'; c.textAlign = 'right'; mitte(c, z(anz, 1) + ' g', wx + 62 * k, ty - 27 * k);
        c.fillStyle = '#374151'; schrift(c, 10 * k, 800); c.textAlign = 'center'; c.fillText('TARA', wx + 95 * k, ty - 22 * k);
        if (o.drauf) M.becherglas(c, wx, ty - 58 * k, 90 * k, 120 * k, o.wasser > 0 ? ty - 58 * k - 6 - o.wasser * 1.02 * k : null, 'rgba(96,165,250,.5)', { zeit, skala: { n: 10, t: i => String(i * 10) } });
        else M.becherglas(c, W * .62, ty, 90 * k, 120 * k, o.wasser > 0 ? ty - 6 - o.wasser * 1.02 * k : null, 'rgba(96,165,250,.5)', { zeit });
        c.fillStyle = ink; schrift(c, 15 * k, 800); c.textAlign = 'left'; c.fillText('Digitalwaage: Wie schwer ist das Wasser im Becherglas?', 16, 26 * k);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); umbruch(c, 'Tipp: Leeres Glas auf die Waage, TARA drücken (Anzeige auf 0), dann Wasser einfüllen. Oder: Glas mit Wasser wiegen und die Masse des leeren Glases abziehen.', 16, 48 * k, W * .6, 17 * k);
      } else if (s === 'reaktion') {
        const r = ob.reaktion, jetzt = performance.now(), pxcm = Math.min(H * .74 / 52, 14 * k), top = H * .06, fy = top + 49 * pxcm + 6 * k;
        if (r.zustand === 'bereit' && jetzt >= r.t0) { r.zustand = 'faellt'; r.start = jetzt; }
        let sm = 0; if (r.zustand === 'faellt') { const t = (jetzt - r.start) / 1000; sm = .5 * g * t * t; if (sm > .5) { r.zustand = 'verpasst'; sm = .5; } } else if (r.zustand === 'gefangen') sm = r.s; else if (r.zustand === 'verpasst') sm = .5;
        // Lineal hängt mit der 0-cm-Marke zwischen den Fingern; die Zahlen wachsen nach oben. Fällt es um s, steht die Marke s zwischen den Fingern.
        const rx = W * .3, rw = 46 * k, y0m = fy + sm * 100 * pxcm, ryo = y0m - 49 * pxcm, rl = 50 * pxcm, zu = r.zustand === 'gefangen';
        // Hand von rechts im Zangengriff (gleicher Maßstab wie die cm-Teilung des Lineals): Zeigefinger hinter dem Lineal, Daumen davor, die übrigen Finger eingerollt
        handZange(c, rx, fy, pxcm, zu ? .3 : 1.25, 'hinten');
        if (r.zustand === 'verpasst') { c.globalAlpha = .4; }
        const rg = c.createLinearGradient(rx - rw / 2, 0, rx + rw / 2, 0); rg.addColorStop(0, '#fef3c7'); rg.addColorStop(.5, '#fffbeb'); rg.addColorStop(1, '#fde68a'); c.fillStyle = rg; c.fillRect(rx - rw / 2, ryo, rw, rl); c.strokeStyle = '#a16207'; c.strokeRect(rx - rw / 2, ryo, rw, rl);
        c.strokeStyle = '#111827'; c.fillStyle = '#111827'; schrift(c, 9 * k, 700); c.textAlign = 'left'; for (let i = 0; i <= 49; i++) { const y = y0m - i * pxcm; c.lineWidth = i % 5 ? .7 : 1.2; c.beginPath(); c.moveTo(rx - rw / 2, y); c.lineTo(rx - rw / 2 + (i % 5 ? 7 : 13) * k, y); c.stroke(); if (i % 5 === 0) c.fillText(String(i), rx - rw / 2 + 15 * k, y + 3); }
        c.fillStyle = '#a16207'; schrift(c, 8 * k, 700); c.fillText('cm', rx + rw / 2 - 16 * k, ryo + 12 * k);
        c.globalAlpha = 1;
        handZange(c, rx, fy, pxcm, zu ? .3 : 1.25, 'vorn'); /* Daumen vor dem Lineal */
        c.strokeStyle = '#dc2626'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(rx - 80 * k, fy); c.lineTo(rx + 80 * k, fy); c.stroke(); c.setLineDash([]);
        const ix = W * .55, iw = W * .42; karte(c, ix, 16, iw, H * .44); let y = 16 + 30 * k; c.textAlign = 'left'; c.fillStyle = ink; schrift(c, 16 * k, 800); c.fillText('Reaktionszeit mit dem Fall-Lineal', ix + 16, y); y += 28 * k; schrift(c, 14 * k, 600);
        const txt = { warten: 'Tippe „Bereit“. Dann fällt das Lineal irgendwann los.', bereit: 'Achtung … gleich fällt es!', faellt: 'JETZT fangen! (auf die Bühne tippen oder Leertaste)', gefangen: `Gefangen bei s = ${z(r.s * 100, 1)} cm → t = √(2 · s / g) = ${z(Math.sqrt(2 * r.s / g), 3)} s`, zufrueh: 'Zu früh gefangen – noch einmal!', verpasst: 'Verpasst – das Lineal ist durchgefallen (über 0,32 s).' }[r.zustand];
        c.fillStyle = r.zustand === 'faellt' ? '#dc2626' : ink; y = umbruch(c, txt, ix + 16, y, iw - 32, 19 * k) + 6 * k;
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); umbruch(c, 'Das Lineal fällt frei: s = ½ · g · t². Aus der Fallstrecke s am Fangpunkt berechnet man die Reaktionszeit t. Auf der Tafel kommt noch die Verzögerung des Bildschirms dazu.', ix + 16, y, iw - 32, 16 * k);
      } else if (s === 'pendel') {
        const o = ob.pendel, T = T0(), tt = (performance.now() - o.t0) / 1000, th = 12 * RAD * Math.cos(2 * Math.PI * tt / T), ty = H * .86, pv = { x: W * .3, y: H * .1 }, Lp = Math.min(H * .66, W * .45) * Math.sqrt(o.L), bx = pv.x + Math.sin(th) * Lp, by = pv.y + Math.cos(th) * Lp;
        M.stativ(c, pv.x - 120 * k, ty, ty - pv.y + 20 * k, pv.y, pv.x + 10 * k);
        c.strokeStyle = mut; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(pv.x, pv.y); c.lineTo(pv.x, pv.y + Lp + 30 * k); c.stroke(); c.setLineDash([]);
        c.strokeStyle = L.dunkel() ? '#cbd5e1' : '#334155'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(pv.x, pv.y); c.lineTo(bx, by); c.stroke(); kugel(c, bx, by, 14 * k, '#f8fafc', '#475569');
        if (o.laeuft) o.uhr = (performance.now() - o.ab) / 1000;
        const ix = W * .58, iw = W * .38; karte(c, ix, 16, iw, H * .34); c.fillStyle = '#111827'; L.rr(c, ix + 16, 30 * k, iw - 32, 70 * k, 10); c.fill(); c.fillStyle = '#86efac'; c.font = '700 ' + Math.round(44 * k) + 'px Consolas, monospace'; c.textAlign = 'center'; mitte(c, z(o.uhr, 2) + ' s', ix + iw / 2, 30 * k + 35 * k);
        c.fillStyle = mut; schrift(c, 12.5 * k, 600); c.textAlign = 'left'; umbruch(c, `Fadenlänge ${zk(o.L, 2)} m. Starte die Stoppuhr, wenn das Pendel durch die Mitte schwingt, und zähle ${o.n} volle Schwingungen (hin und zurück).`, ix + 16, 30 * k + 96 * k, iw - 32, 17 * k);
      }
      // Messwerte und Mittelwert unten rechts
      const arr = werte[s]; if (arr.length) { const mx = W * .74, my = H * .62, mw = W * .24, mh = H * .35; karte(c, mx, my, mw, mh); c.textAlign = 'left'; c.fillStyle = ink; schrift(c, 13 * k, 800); c.fillText('Deine Messwerte', mx + 12, my + 20 * k);
        schrift(c, 12 * k, 600); const last = arr.slice(-7); last.forEach((w0, i) => { c.fillStyle = w0.ok ? L.farbe('gut') : L.farbe('warn'); c.fillText(`${arr.length - last.length + i + 1}. ${zk(w0.x, 3)} ${EINH[s]} ${w0.ok ? '✓' : '✗'}`, mx + 12, my + 40 * k + i * 17 * k); });
        c.fillStyle = '#b45309'; schrift(c, 13 * k, 800); c.fillText('Mittelwert: ' + zk(mittel(arr), 3) + ' ' + EINH[s], mx + 12, my + mh - 12 * k); }
    });

    // --- Bedienfeld ---
    const box = h('div'), liste = h('div', { class: 'anzeige' });
    const zeigeListe = () => { const arr = werte[s_()]; if (!arr.length) { liste.innerHTML = 'Noch keine Messwerte.'; return; } const mw = mittel(arr), sp = Math.max(...arr.map(a => a.x)) - Math.min(...arr.map(a => a.x));
      liste.innerHTML = `<b>${arr.length} Messwert${arr.length > 1 ? 'e' : ''}</b>: ${arr.map(a => zk(a.x, 3)).join('; ')} ${EINH[s_()]}<br>Mittelwert: <b>${zk(mw, 3)} ${EINH[s_()]}</b>` + (arr.length > 1 ? `<br>Spannweite: ${zk(sp, 3)} ${EINH[s_()]}` : ''); };
    const eingabe = () => { const inp = h('input', { type: 'text', inputmode: 'decimal', placeholder: 'z. B. 7,4', style: { width: '7em', fontSize: '1.2em' } });
      const los = () => { eintragen(parseFloat(inp.value.replace(',', '.'))); inp.value = ''; }; inp.addEventListener('keydown', e => { if (e.key === 'Enter') los(); });
      return h('div', { class: 'reihe' }, h('b', {}, 'Dein Messwert:'), inp, h('span', {}, EINH[s_()]), v.knopf('Eintragen', los, 'prim')); };
    const baue = () => { box.innerHTML = ''; const s = s_();
      box.append(v.wahl(SUBS[modus], s, w => { sub[modus] = w; baue(); }));
      if (s === 'lineal') box.append(v.slider({ label: 'Blickwinkel (0° = senkrecht)', min: -40, max: 40, step: 5, wert: ob.lineal.blick, einheit: '°', onInput: x => { ob.lineal.blick = x; } }), eingabe(), v.knopf('✏ neuer Bleistift', () => { ob.lineal.L = zuf(5, 12, .1); ob.lineal.start = [0, 1, 2][Math.floor(rz() * 3)]; }));
      if (s === 'schieber') box.append(v.wahl(Object.entries(MUENZE).map(([kk, m0]) => [kk, m0[0]]), ob.schieber.art, w => { ob.schieber.art = w; ob.schieber.drin = true; ob.schieber.auf = Math.max(ob.schieber.auf, breite()); }), eingabe(),
        h('div', { class: 'reihe' }, v.knopf('🔩 neues Werkstück', () => { ob.schieber.art = 'werk'; ob.schieber.b = zuf(12, 75, .1); ob.schieber.drin = true; ob.schieber.auf = 90; baue(); }), v.knopf(ob.schieber.drin ? 'Gegenstand herausnehmen' : 'Gegenstand einlegen', () => { ob.schieber.drin = !ob.schieber.drin; ob.schieber.auf = 90; baue(); })),
        v.wahl([[false, 'ohne Hilfe'], [true, '💡 passenden Noniusstrich zeigen']], hilfe, w => { hilfe = w; }));
      if (s === 'zylinder') box.append(v.slider({ label: 'Augenhöhe (0 = auf Höhe des Meniskus)', min: -4, max: 4, step: 1, wert: ob.zylinder.auge, onInput: x => { ob.zylinder.auge = x; } }), eingabe(), v.knopf('💧 neue Füllung', () => { ob.zylinder.V = zuf(22, 88, 1); }));
      if (s === 'ueberlauf') box.append(v.knopf('🪨 Stein eintauchen', () => { ob.ueberlauf.los = true; }, 'prim'), eingabe(), v.knopf('↺ neuer Stein', () => { Object.assign(ob.ueberlauf, { V: zuf(12, 40, 1), tauch: 0, fluss: 0, los: false }); }));
      if (s === 'balken') box.append(eingabe(), h('div', { class: 'reihe' }, v.knopf('Alle Wägestücke zurück', () => { ob.balken.rechts = []; }), v.knopf('🍎 neuer Gegenstand', () => { ob.balken.m = zuf(8, 200, 1); ob.balken.rechts = []; })), v.text('Wägesatz: 100 g, 50 g, 2 × 20 g, 10 g, 5 g, 2 × 2 g, 1 g. Fang mit dem größten Stück an!'));
      if (s === 'digital') box.append(h('div', { class: 'reihe' }, v.knopf(ob.digital.drauf ? '⬇ Glas herunternehmen' : '⬆ Glas auf die Waage', () => { ob.digital.drauf = !ob.digital.drauf; baue(); }), v.knopf('TARA (auf 0 stellen)', () => { ob.digital.tara = ob.digital.drauf ? ob.digital.glas + ob.digital.wasser : 0; })),
        h('div', { class: 'reihe' }, v.knopf('💧 Wasser einfüllen', () => { if (!ob.digital.wasser) ob.digital.wasser = zuf(45, 55, .1); }), v.knopf('↺ neues Glas', () => { Object.assign(ob.digital, { glas: zuf(45, 60, .1), wasser: 0, tara: 0, drauf: false }); baue(); })), eingabe());
      if (s === 'reaktion') box.append(h('div', { class: 'reihe' }, v.knopf('▶ Bereit', () => { const r = ob.reaktion; r.zustand = 'bereit'; r.t0 = performance.now() + 1000 + rz() * 2500; }, 'prim'), v.knopf('✋ Fangen!', () => fangen())), v.text('Am besten mit dem Finger auf die Bühne tippen oder die Leertaste drücken.'));
      if (s === 'pendel') { const o = ob.pendel;
        box.append(v.wahl([[.25, '0,25 m'], [.5, '0,5 m'], [1, '1 m']], o.L, w => { o.L = w; o.t0 = performance.now(); }), v.wahl([[1, '1 Schwingung'], [10, '10 Schwingungen']], o.n, w => { o.n = w; }),
          h('div', { class: 'reihe' }, v.knopf('▶ Start', () => { o.ab = performance.now() - o.uhr * 1000; o.laeuft = true; }, 'prim'), v.knopf('⏹ Stopp', () => { o.laeuft = false; }), v.knopf('0 Null', () => { o.laeuft = false; o.uhr = 0; })),
          v.knopf('📝 Zeit übernehmen (T = t / Anzahl)', () => { if (o.laeuft || o.uhr < .2) { L.toast('Erst die Stoppuhr anhalten.'); return; } const T = o.uhr / o.n; werte.pendel.push({ x: T, ok: Math.abs(T - T0()) < (o.n === 10 ? .04 : .2), n: o.n }); zeigeListe(); v.aktualisiere(); })); }
      box.append(liste, v.knopf('🗑 Messwerte löschen', () => { werte[s_()] = []; zeigeListe(); })); zeigeListe(); };
    v.regler.append(v.titel('Was misst du?'), v.wahl([['laenge', '📏 Länge'], ['volumen', '🧪 Volumen'], ['masse', '⚖ Masse'], ['zeit', '⏱ Zeit']], modus, w => { modus = w; baue(); }), box);
    baue();
    const richtig = s => werte[s].some(w0 => w0.ok);
    v.schritte([
      { text: '<b>Lineal:</b> Miss die Länge des Bleistifts und trage sie in cm ein. Beginnt er bei 0?', pruef: () => richtig('lineal'), tipp: 'Länge = Endwert − Anfangswert. Lies auf den Millimeter genau ab (z. B. 8,4 cm).' },
      { text: 'Stelle den <b>Blickwinkel</b> schräg ein. Wie verändert sich die Ablesung? Das ist ein <b>Parallaxenfehler</b>.', pruef: () => ob.lineal.blick !== 0 },
      { text: '<b>Messschieber:</b> Miss das Werkstück mit dem Nonius auf 0,1 mm genau.', pruef: () => werte.schieber.some(w0 => w0.ok && !MUENZE[ob.schieber.art][1]) || richtig('schieber'), tipp: 'Ganze Millimeter links von der Nonius-Null ablesen, dann den Noniusstrich suchen, der genau auf einem Hauptskalenstrich liegt.' },
      { text: '<b>Messzylinder:</b> Lies das Volumen am Meniskus ab – mit dem Auge auf der richtigen Höhe.', pruef: () => richtig('zylinder') },
      { text: '<b>Überlaufmethode:</b> Bestimme das Volumen des Steins.', pruef: () => richtig('ueberlauf') },
      { text: '<b>Balkenwaage:</b> Bring die Waage ins Gleichgewicht und trage die Masse ein.', pruef: () => richtig('balken') },
      { text: '<b>Reaktionszeit:</b> Fange das Lineal mindestens 5-mal. Berechne den Mittelwert. Warum schwanken die Werte?', pruef: () => werte.reaktion.length >= 5 },
      { text: '<b>Pendel:</b> Stoppe 10 Schwingungen und übernimm die Zeit. Warum misst man nicht nur eine Schwingung?', pruef: () => werte.pendel.some(w0 => w0.n === 10), tipp: 'Deine Reaktionszeit (etwa 0,2 s) fällt bei 10 Schwingungen nur einmal ins Gewicht.' },
      { text: 'Öffne die <b>📊 Auswertung</b>.' }
    ]);
    const NAME = { lineal: 'Länge (Lineal)', schieber: 'Länge (Messschieber)', zylinder: 'Volumen (Messzylinder)', ueberlauf: 'Volumen (Überlauf)', balken: 'Masse (Balkenwaage)', digital: 'Masse (Digitalwaage)', reaktion: 'Reaktionszeit', pendel: 'Schwingungsdauer T' };
    const GENAU = { lineal: '1 mm', schieber: '0,1 mm', zylinder: '1 mL', ueberlauf: '1 mL', balken: '1 g', digital: '0,1 g', reaktion: '≈ 0,01 s', pendel: '≈ 0,2 s je Stoppvorgang' };
    v.auswertung(() => { const z0 = Object.entries(werte).filter(([, a]) => a.length).map(([kk, a]) => [NAME[kk], a.map(w0 => zk(w0.x, 3)).join('; ') + ' ' + EINH[kk], zk(mittel(a), 3) + ' ' + EINH[kk], GENAU[kk]]);
      return [z0.length ? v.tabelle(['Messgröße', 'Messwerte', 'Mittelwert', 'Ablesegenauigkeit'], z0) : v.text('Noch keine Messwerte.'),
        werte.pendel.length ? v.text(`Zum Vergleich: Ein Fadenpendel mit ${zk(ob.pendel.L, 2)} m Länge hat die Schwingungsdauer T = 2π · √(l / g) ≈ ${z(T0(), 2)} s.`) : '',
        v.merke('Mittelwert:', 'Mehrere Messungen durchführen, alle Werte addieren und durch die Anzahl teilen. Zufällige Fehler (z. B. schwankende Reaktion) gleichen sich dabei teilweise aus.'),
        v.merke('Systematische Fehler:', 'Schräger Blick (Parallaxe), falscher Nullpunkt oder Ablesen am oberen Rand des Meniskus verfälschen jede Messung in dieselbe Richtung. Sie lassen sich durch einen Mittelwert nicht beheben – nur durch richtiges Messen.'),
        v.merke('Genau messen:', 'Das Messgerät passend wählen: Lineal (1 mm), Messschieber mit Nonius (0,1 mm). Beim Messzylinder am tiefsten Punkt des Meniskus mit dem Auge auf Höhe ablesen. Kurze Zeiten mehrfach messen oder viele Schwingungen auf einmal stoppen.')]; });
    v.intern = { werte, ob, eintragen: (s, x) => { modus = Object.keys(SUBS).find(kk => SUBS[kk].some(e => e[0] === s)); sub[modus] = s; baue(); eintragen(x); return werte[s].at(-1); }, wahr: s => { modus = Object.keys(SUBS).find(kk => SUBS[kk].some(e => e[0] === s)); sub[modus] = s; return wahr(); }, T0, zeige: (mo, s) => { modus = mo; sub[mo] = s; baue(); } };
  }
});
})();
