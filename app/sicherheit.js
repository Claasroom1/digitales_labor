// Digitales Labor – Sicherheit & Belehrungen (Schuljahres- bzw. Halbjahresbeginn)
// Grundlage: RiSU (KMK-Richtlinie zur Sicherheit im Unterricht, in Niedersachsen per Erlass verbindlich):
// Unterweisung zu Beginn jedes Schulhalbjahres über Verhalten im Fachraum, Not-Aus, Löscheinrichtungen, Augendusche, Fluchtwege –
// Dokumentation z. B. im Klassenbuch. Schülerversuche nur mit Schutzkleinspannung (≤ 25 V ~ / 60 V =).
'use strict';
(function () {
const h = L.h, z = L.z, zk = L.zk, M = L.mal;
L.FAECHER = { sicherheit: { name: 'Sicherheit im Fachraum', farbe: 'var(--warn)', em: '🛡️' }, ...L.FAECHER };
L.BEREICHE.sicherheit = ['Fachräume', 'Regeln & Zeichen', 'Dokumentation'];
const belehrt = L.belehrt = L.belehrt || new Set(); // in dieser Sitzung behandelte Themen (für das Protokoll)

// ---------- Sicherheitszeichen nach ISO 7010 / ASR A1.3 (selbst nachgezeichnet) ----------
// art: rettung (grünes Quadrat), brand (rotes Quadrat), gebot (blauer Kreis), verbot (roter Ring mit Balken), warn (gelbes Dreieck)
const FARBE_Z = { rettung: '#00843D', brand: '#D2001F', gebot: '#0065A6', verbot: '#D2001F', warn: '#F9C800' };
function bildzeichen(c, icon, f, k) { // Piktogramm in Einheiten (Zeichen reicht von −1 bis 1), Farbe f
  c.fillStyle = f; c.strokeStyle = f; c.lineCap = 'round'; c.lineJoin = 'round';
  const kopf = (x, y, r) => { c.beginPath(); c.arc(x * k, y * k, r * k, 0, 7); c.fill(); };
  const glied = (pts, b) => { c.lineWidth = b * k; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); c.stroke(); };
  switch (icon) {
    case 'flucht': // E001: laufende Person, Tür, Pfeil
      c.lineWidth = .09 * k; c.strokeRect(.18 * k, -.62 * k, .5 * k, 1.12 * k);
      kopf(-.18, -.5, .11); glied([[-.25, -.32], [-.12, .02]], .16); glied([[-.25, -.28], [-.5, -.12], [-.62, -.25]], .1); glied([[-.25, -.28], [-.02, -.18], [.08, -.32]], .1); glied([[-.12, .02], [-.42, .25], [-.56, .5]], .12); glied([[-.12, .02], [.08, .28], [.02, .52]], .12);
      glied([[-.72, .7], [.5, .7]], .1); c.beginPath(); c.moveTo(.68 * k, .7 * k); c.lineTo(.45 * k, .55 * k); c.lineTo(.45 * k, .85 * k); c.closePath(); c.fill(); break;
    case 'kreuz': c.fillRect(-.18 * k, -.6 * k, .36 * k, 1.2 * k); c.fillRect(-.6 * k, -.18 * k, 1.2 * k, .36 * k); break;
    case 'loescher': L.rr(c, -.24 * k, -.42 * k, .48 * k, 1.05 * k, .2 * k); c.fill(); c.fillRect(-.1 * k, -.62 * k, .2 * k, .22 * k); glied([[.08, -.55], [.45, -.4], [.5, .05]], .08); c.beginPath(); c.moveTo(.5 * k, .05 * k); c.lineTo(.62 * k, .28 * k); c.lineTo(.38 * k, .28 * k); c.fill(); break;
    case 'melder': // F005: Hand drückt Knopf
      c.lineWidth = .08 * k; c.strokeRect(-.55 * k, -.55 * k, .8 * k, .8 * k); c.beginPath(); c.arc(-.15 * k, -.15 * k, .18 * k, 0, 7); c.fill(); glied([[.55, .6], [.1, .05], [-.1, -.1]], .2); break;
    case 'augenspuelung': // E011: Auge mit Wasserstrahlen
      c.beginPath(); c.ellipse(-.1 * k, -.25 * k, .45 * k, .25 * k, 0, 0, 7); c.fill(); c.fillStyle = FARBE_Z.rettung; c.beginPath(); c.arc(-.1 * k, -.25 * k, .12 * k, 0, 7); c.fill(); c.fillStyle = f; // Auge oben, Wasser spritzt von unten aus der Düse hinein
      c.fillRect(.1 * k, .52 * k, .3 * k, .14 * k); for (let i = 0; i < 3; i++) { c.lineWidth = .06 * k; c.beginPath(); c.moveTo((.18 + i * .06) * k, .5 * k); c.quadraticCurveTo((.05 + i * .12) * k, .1 * k, (-.22 + i * .14) * k, -.02 * k); c.stroke(); } break;
    case 'brille': case 'gehoer': // M004 / M003: Kopf mit Schutzbrille bzw. Gehörschutz
      kopf(0, -.08, .42); glied([[-.38, .45], [-.48, .75]], .25); glied([[.38, .45], [.48, .75]], .25); c.fillRect(-.3 * k, .3 * k, .6 * k, .3 * k);
      c.fillStyle = FARBE_Z.gebot; if (icon === 'brille') { L.rr(c, -.4 * k, -.18 * k, .8 * k, .22 * k, .08 * k); c.fill(); c.fillStyle = f; L.rr(c, -.34 * k, -.14 * k, .3 * k, .14 * k, .05 * k); c.fill(); L.rr(c, .04 * k, -.14 * k, .3 * k, .14 * k, .05 * k); c.fill(); }
      else { c.strokeStyle = f; c.lineWidth = .1 * k; c.beginPath(); c.arc(0, -.1 * k, .58 * k, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.fillStyle = f; L.rr(c, -.66 * k, -.22 * k, .2 * k, .38 * k, .07 * k); c.fill(); L.rr(c, .46 * k, -.22 * k, .2 * k, .38 * k, .07 * k); c.fill(); } break;
    case 'haende': // M011: Hände waschen
      for (const sx of [-1, 1]) { c.save(); c.translate(sx * .2 * k, .28 * k); c.rotate(sx * .5); L.rr(c, -.16 * k, -.12 * k, .32 * k, .46 * k, .13 * k); c.fill(); /* zwei Hände, Handflächen zueinander: Handteller, vier Finger, Daumen */
        [-.105, -.035, .035, .105].forEach((fx, i) => glied([[fx, -.08], [fx, -.36 - (i === 1 || i === 2 ? .06 : 0)]], .062)); glied([[sx * -.14, .08], [sx * -.28, -.1]], .08); c.restore(); }
      c.fillStyle = FARBE_Z.gebot; c.fillRect(-.02 * k, -.2 * k, .04 * k, .7 * k); c.fillStyle = f; /* Spalt zwischen den Händen */
      for (const [x, y] of [[-.28, -.6], [0, -.75], [.28, -.6]]) { c.beginPath(); c.moveTo(x * k, (y - .14) * k); c.quadraticCurveTo((x + .1) * k, (y + .02) * k, x * k, (y + .08) * k); c.quadraticCurveTo((x - .1) * k, (y + .02) * k, x * k, (y - .14) * k); c.fill(); } break; /* Wassertropfen */
    case 'essen': // P022: Burger links unten, Becher mit Deckel und Trinkhalm rechts
      c.beginPath(); c.moveTo(-.66 * k, .1 * k); c.bezierCurveTo(-.66 * k, -.2 * k, .02 * k, -.2 * k, .02 * k, .1 * k); c.closePath(); c.fill(); /* obere Brötchenhälfte */
      L.rr(c, -.68 * k, .15 * k, .72 * k, .1 * k, .04 * k); c.fill(); L.rr(c, -.64 * k, .3 * k, .64 * k, .13 * k, .05 * k); c.fill(); /* Fleisch, untere Hälfte */
      c.beginPath(); c.moveTo(.14 * k, -.3 * k); c.lineTo(.62 * k, -.3 * k); c.lineTo(.55 * k, .43 * k); c.lineTo(.21 * k, .43 * k); c.closePath(); c.fill(); L.rr(c, .1 * k, -.4 * k, .56 * k, .08 * k, .03 * k); c.fill(); /* Becher mit Deckel */
      glied([[.4, -.42], [.47, -.72], [.62, -.8]], .07); break;
    case 'handy': L.rr(c, -.28 * k, -.55 * k, .56 * k, 1.1 * k, .1 * k); c.fill(); c.fillStyle = '#fff'; c.fillRect(-.2 * k, -.42 * k, .4 * k, .7 * k); break;
    case 'handschuh': // P028 bzw. M009: Handschuh (Handrücken), vier Finger, abgespreizter Daumen, abgesetzte Stulpe
      c.save(); c.rotate(-.12); [[-.2, -.5], [-.04, -.62], [.12, -.58], [.27, -.44]].forEach(([x, y]) => glied([[x, .02], [x, y]], .15)); /* Finger */
      glied([[-.24, .2], [-.46, -.02], [-.56, -.2]], .16); L.rr(c, -.3 * k, -.08 * k, .65 * k, .5 * k, .12 * k); c.fill(); /* Daumen, Handrücken */
      L.rr(c, -.3 * k, .47 * k, .66 * k, .26 * k, .05 * k); c.fill(); c.restore(); break;
    case 'blitz': c.beginPath(); c.moveTo(.12 * k, -.62 * k); c.lineTo(-.22 * k, .08 * k); c.lineTo(.04 * k, .08 * k); c.lineTo(-.14 * k, .62 * k); c.lineTo(.26 * k, -.12 * k); c.lineTo(0, -.12 * k); c.closePath(); c.fill(); break;
    case 'ausruf': L.rr(c, -.09 * k, -.55 * k, .18 * k, .75 * k, .08 * k); c.fill(); c.beginPath(); c.arc(0, .42 * k, .11 * k, 0, 7); c.fill(); break;
    case 'flamme': c.beginPath(); c.moveTo(0, .55 * k); c.bezierCurveTo(-.55 * k, .45 * k, -.4 * k, -.1 * k, -.05 * k, -.6 * k); c.bezierCurveTo(0, -.25 * k, .2 * k, -.2 * k, .18 * k, -.42 * k); c.bezierCurveTo(.6 * k, -.05 * k, .45 * k, .45 * k, 0, .55 * k); c.fill(); break;
    case 'stolpern': // W007: Person bleibt mit dem Fuß an einer Kante hängen und stürzt nach vorn
      kopf(.42, -.4, .13); glied([[-.22, .06], [.22, -.27]], .19); /* Kopf, Rumpf */
      glied([[.22, -.27], [.46, -.04], [.62, .14]], .1); glied([[.2, -.28], [-.04, -.48], [-.26, -.56]], .1); /* Arme: vorn zum Abstützen, hinten hochgerissen */
      glied([[-.22, .06], [-.16, .3], [-.04, .44]], .13); glied([[-.22, .06], [-.5, .08], [-.74, -.12]], .13); /* vorderes Bein am Hindernis, hinteres Bein hochgeschleudert */
      c.fillRect(.0, .34 * k, .3 * k, .2 * k); c.fillRect(-.85 * k, .56 * k, 1.7 * k, .08 * k); break; /* Hindernis, Boden */
    case 'laser': c.lineWidth = .06 * k; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; c.beginPath(); c.moveTo(-.25 * k + Math.cos(a) * .12 * k, Math.sin(a) * .12 * k); c.lineTo(-.25 * k + Math.cos(a) * .28 * k, Math.sin(a) * .28 * k); c.stroke(); } glied([[-.1, 0], [.62, 0]], .08); break;
    case 'telefon': glied([[-.4, -.35], [-.15, -.5], [.15, -.5], [.4, -.35]], .2); L.rr(c, -.4 * k, -.1 * k, .8 * k, .55 * k, .1 * k); c.fill(); break;
    case 'notaus': c.beginPath(); c.arc(0, 0, .5 * k, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, .25 * k, 0, 7); c.fill(); break;
    case 'sammel': // E007 Sammelstelle: Pfeile aus vier Ecken zu einer Personengruppe
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { glied([[sx * .78, sy * .78], [sx * .46, sy * .46]], .08); c.beginPath(); c.moveTo(sx * .3 * k, sy * .3 * k); c.lineTo(sx * .52 * k, sy * .32 * k); c.lineTo(sx * .32 * k, sy * .52 * k); c.closePath(); c.fill(); }
      kopf(-.21, -.17, .085); kopf(0, -.23, .1); kopf(.21, -.17, .085); glied([[-.21, -.04], [-.21, .26]], .15); glied([[0, -.09], [0, .3]], .18); glied([[.21, -.04], [.21, .26]], .15); break;
  }
}
const zeichen = L.zeichen = (c, art, icon, x, y, gr) => { // gr = Kantenlänge bzw. Durchmesser in px
  const k = gr / 2; c.save(); c.translate(x, y);
  if (art === 'rettung' || art === 'brand') { c.fillStyle = '#fff'; L.rr(c, -k, -k, gr, gr, gr * .06); c.fill(); c.fillStyle = FARBE_Z[art]; L.rr(c, -k * .94, -k * .94, gr * .94, gr * .94, gr * .05); c.fill(); bildzeichen(c, icon, '#fff', k * .82); }
  else if (art === 'gebot') { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, k, 0, 7); c.fill(); c.fillStyle = FARBE_Z.gebot; c.beginPath(); c.arc(0, 0, k * .94, 0, 7); c.fill(); bildzeichen(c, icon, '#fff', k * .7); }
  else if (art === 'verbot') { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, k, 0, 7); c.fill(); bildzeichen(c, icon, '#111', k * .62); c.strokeStyle = FARBE_Z.verbot; c.lineWidth = k * .2; c.beginPath(); c.arc(0, 0, k * .88, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-k * .62, -k * .62); c.lineTo(k * .62, k * .62); c.stroke(); }
  else if (art === 'warn') { const tri = s2 => { c.beginPath(); c.moveTo(0, -k * s2); c.lineTo(k * s2 * 1.1, k * s2 * .9); c.lineTo(-k * s2 * 1.1, k * s2 * .9); c.closePath(); }; c.lineJoin = 'round'; tri(1); c.fillStyle = '#111'; c.fill(); tri(.82); c.fillStyle = FARBE_Z.warn; c.fill(); c.translate(0, k * .22); bildzeichen(c, icon, '#111', k * .6); }
  c.restore(); };

// =====================================================================
// Begehbarer Fachraum: Raummodell in Schrägansicht von oben (isometrisch, wie ein Puppenhaus: die beiden vorderen Wände sind weggeschnitten).
// Der Raum lässt sich stufenlos drehen (Wischen, Pfeilknöpfe, zwei Finger), heranholen (Knöpfe, zwei Finger, Mausrad) und verschieben.
// Einrichtung angelehnt an übliche Raummodelle für Schulfachräume (Chemie, Physik, Biologie, Technik); Zeichnung und Texte selbst erstellt.
// Welt in Metern: x entlang der Tafelwand, y entlang der Türwand, z nach oben.
// =====================================================================
const INFO = {
  notaus: ['Not-Aus-Schalter', 'Schaltet sofort den Strom (in vielen Räumen auch das Gas) an den Schülertischen ab. Du findest ihn an der Tür und meist auch am Lehrertisch. Bei Gefahr kräftig draufdrücken. Wieder einschalten darf nur die Lehrkraft – erst wenn die Gefahr beseitigt ist. Stromunfall: die Person NIE anfassen, solange sie noch unter Strom stehen kann – zuerst Not-Aus! Danach muss sie ärztlich untersucht werden.'],
  feuerloescher: ['Feuerlöscher', 'Hängt gut sichtbar an der Wand (rotes Schild), der Boden darunter ist oft gelb-schwarz markiert. Im Chemieraum ist es meist ein CO₂-Löscher. Einen Brand meldet ihr sofort der Lehrkraft. Ist keine Lehrkraft in der Nähe: Sicherungsstift ziehen, Löschpistole drücken, von unten und von der Seite auf die Flammen. Brennt die Kleidung einer Person, wird auch sie mit dem Feuerlöscher (oder der Notdusche) gelöscht – schnelles Löschen rettet Leben. Nach jedem Gebrauch muss der Löscher neu befüllt werden – also immer melden.'],
  loeschdecke: ['Löschdecke', 'Nur für kleine Brände von Gegenständen, z. B. ein brennendes Gefäß. Für brennende Personen ist die Löschdecke nicht zulässig – Kleiderbrände werden mit dem Feuerlöscher oder der Notdusche gelöscht. Brennt deine Kleidung: nicht wegrennen, laut um Hilfe rufen, auf den Boden legen und wälzen.'],
  augendusche: ['Augendusche', 'Spritzt etwas ins Auge: sofort zur Augendusche, Auge mit den Fingern weit offen halten und mindestens 10 Minuten mit viel Wasser spülen. Danach zum Augenarzt. Die Lehrkraft hilft und alarmiert.'],
  erstehilfe: ['Erste-Hilfe-Kasten', 'Pflaster, Verbände, Kühlpack. Jede Verletzung – auch eine kleine – sofort der Lehrkraft melden. Sie wird ins Verbandbuch eingetragen.'],
  fluchtschild: ['Fluchtweg-Schild', 'Grüne Schilder mit laufender Person zeigen den kürzesten Weg nach draußen. Fluchtwege, Türen und Gänge immer freihalten – keine Taschen in den Gängen!'],
  tuer: ['Notausgang / Tür', 'Bei Alarm verlassen alle zügig den Raum. Die Tür wird geschlossen, aber nicht abgeschlossen – so breiten sich Feuer und Rauch langsamer aus.'],
  notruf: ['Telefon für den Notruf', 'Von hier kann jederzeit Hilfe gerufen werden. Daneben hängen die Notrufnummern und die Namen der Ersthelfer. Notruf Feuerwehr und Rettungsdienst: 112. Ist die Lehrkraft verletzt, holst du sofort eine andere Lehrkraft. Bei einem Brand löst man im Flur mit dem roten Druckknopfmelder Alarm aus.'],
  fluchtplan: ['Flucht- und Rettungsplan', 'Zeigt, wo ihr gerade seid („Sie sind hier“), die Fluchtwege, Feuerlöscher, Erste Hilfe und den Sammelplatz draußen.'],
  abzug: ['Abzug', 'Versuche mit giftigen, ätzenden oder stark riechenden Gasen und Dämpfen finden nur im Abzug statt. Die Frontscheibe bleibt so weit wie möglich geschlossen.'],
  gashahn: ['Gas-Haupthahn', 'Sperrt das Gas für den ganzen Raum ab. Steht der gelbe Hebel quer zur Leitung, ist der Hahn zu. Riecht es nach Gas: Lehrkraft sofort informieren, kein Licht- oder Elektroschalter betätigen, Fenster öffnen. Die Lehrkraft schließt den Haupthahn.'],
  gastisch: ['Gasanschluss am Tisch', 'Hier schließt du den Gasbrenner an – aber nur, wenn die Lehrkraft es sagt. Erst den Brenner bereithalten, dann den Hahn öffnen und sofort anzünden. Nach dem Versuch den Hahn wieder schließen. Den Schlauch prüfst du vorher auf Risse.'],
  decke: ['Deckenversorgung', 'Strom und Gas kommen von oben aus der Decke zu den Tischen. So liegen keine Kabel und Schläuche auf dem Boden – keine Stolperfallen. Die Lehrkraft schaltet alles zentral frei.'],
  vorbereitung: ['Tür zum Vorbereitungsraum', 'Hier bereitet die Lehrkraft die Versuche vor. Dort lagern Chemikalien, Geräte und Präparate. Das gelbe Warnzeichen heißt: Achtung, Gefahr! Du gehst nur mit der Lehrkraft hinein.'],
  gefahrstoffschrank: ['Sicherheitsschrank für Gefahrstoffe', 'Brennbare und gefährliche Stoffe stehen in einem abschließbaren Sicherheitsschrank. Er schützt sie lange vor Feuer. Die Zeichen sagen: Warnung vor feuergefährlichen Stoffen und kein offenes Feuer. Den Schlüssel hat nur die Lehrkraft.'],
  tiere: ['Aquarium und Tiere', 'Tiere im Fachraum werden gut versorgt. Fass Tiere nur mit Erlaubnis an. Danach wäschst du sofort die Hände, denn Tiere können Krankheitserreger übertragen. Sag Bescheid, wenn du eine Allergie hast.'],
  werkbank: ['Werkbank mit Schraubstock', 'Jede Person hat ihren eigenen Platz. Spanne das Werkstück immer fest ein – auch kleine Teile. Zwischen den Werkbänken ist genug Platz: Hintereinander mindestens 85 cm, Gänge mindestens 1 m breit. So stößt niemand den anderen an.'],
  maschinenraum: ['Maschinenraum', 'Die großen Maschinen stehen in einem eigenen Raum mit Glaswand. So sieht die Lehrkraft alle. Du gehst nur mit Erlaubnis hinein. Die blauen Gebotszeichen sagen: Schutzbrille tragen und Gehörschutz tragen. Die gelb-schwarzen Flächen am Boden sind Gefahrenbereiche: Dort steht nur, wer gerade an der Maschine arbeitet.'],
  kreissaege: ['Tischkreissäge', 'An der Kreissäge arbeitet nur die Lehrkraft. Für Schülerinnen und Schüler unter 18 Jahren ist sie in der Schule verboten. Läuft die Säge, bleibt der gelb-schwarze Bereich frei.'],
  brillen: ['Schutzbrillen', 'Bei allen Versuchen mit Chemikalien, beim Erhitzen und bei Splittergefahr Schutzbrille tragen – auch wer nur zuschaut. Lange Haare zusammenbinden.'],
  entsorgung: ['Sammelbehälter (Entsorgung)', 'Chemikalienreste kommen nie in den Ausguss oder Müll, sondern nach Anweisung der Lehrkraft in den richtigen Sammelbehälter.'],
  sand: ['Löschsand', 'Für brennende Leichtmetalle wie Magnesium – dort wären Wasser und CO₂ gefährlich. Nur nach Anweisung der Lehrkraft.'],
  waschbecken: ['Handwaschbecken', 'Nach dem Umgang mit Tieren, Pflanzen, Erde, Präparaten und Chemikalien wäschst du die Hände gründlich mit Seife. Am Becken hängen ein Seifenspender und ein Spender für Papierhandtücher. Seifenstücke und Stoffhandtücher sind nicht erlaubt – darin sammeln sich Keime.'],
  netz: ['Hauptschalter & Schülerstromversorgung', 'Die Lehrkraft schaltet den Strom für die Tische mit einem Schlüssel frei. Alle Steckdosen sind mit einem FI-Schutzschalter gesichert. Schülerinnen und Schüler experimentieren nur mit Schutzkleinspannung: höchstens 25 V Wechselspannung oder 60 V Gleichspannung. Die Steckdosen (230 V) sind für Versuche tabu – Lebensgefahr!'],
  schutz: ['Schutzausrüstung', 'An Maschinen: Schutzbrille, Gehörschutz bei Lärm, eng anliegende Kleidung, lange Haare unter Haarnetz oder Mütze, Schmuck und Uhr ab, feste Schuhe. Beim Schleifen mit viel Staub eine Atemschutzmaske. An der Bohrmaschine KEINE Handschuhe – sie können erfasst werden.'],
  maschinenaus: ['Not-Aus an der Maschine', 'Jede Maschine hat einen eigenen roten Not-Aus-Taster. Hängt etwas fest oder droht Gefahr: draufschlagen. Maschinen nur nach Einweisung und mit Erlaubnis benutzen (Maschinenführerschein).'],
  ghsplakat: ['Plakat: Gefahrenpiktogramme', 'Zeigt die neun Gefahrenpiktogramme. Sie stehen auf jedem Gefäß mit einem Gefahrstoff. Vor dem Arbeiten immer das Etikett lesen – mehr dazu in „Gefahrenpiktogramme (Chemie)“.'],
  absaugung: ['Absaugung', 'Saugt Staub und Späne an Schleif- und Sägemaschinen ab. Vor der Arbeit einschalten – Holz- und Metallstaub schadet der Lunge. Staub wird nie weggefegt oder weggepustet, sondern abgesaugt.']
};
// Raumdaten. Wd = Gegenstand an einer Wand: 'h' = Tafelwand (y = 0), 'l' = Türwand (x = 0), 'r' = Fensterwand (x = B), 'v' = Rückwand des Raums (y = T); pos in m entlang der Wand (x bzw. y).
// Ob = Gegenstand im Raum (x, y = Ecke mit den kleinsten Koordinaten in m). key = Name der Sicherheitseinrichtung (INFO) für das Antippen.
// wand = der Gegenstand hängt an dieser Wand und wird mit ihr ausgeblendet, wenn sie beim Drehen nach vorn kommt.
const Wd = (seite, pos, typ, o = {}) => ({ art: 'w', seite, pos, typ, key: INFO[typ] ? typ : null, ...o });
const Ob = (typ, x, y, o = {}) => ({ art: 'o', typ, x, y, key: INFO[typ] ? typ : null, ...o });
const ausgang = ({ co2 = false, sand = false, decke = true } = {}) => [ // Fluchtweg-Ecke an der Türwand: Löscher, Erste Hilfe, Plan, Tür, Not-Aus
  Ob('markierung', 0, 3.5, { dx: .62, dy: sand ? 1.5 : .8 }), Wd('l', 3.9, 'loeschschild', { key: 'feuerloescher' }), Ob('loescher', .14, 3.9, { key: 'feuerloescher', co2, wand: 'l' }),
  ...(sand ? [Ob('sand', .3, 4.62)] : []), ...(decke ? [Wd('l', 5.0, 'loeschdecke')] : []),
  Wd('l', 5.55, 'erstehilfe'), Wd('l', 6.1, 'fluchtplan'), Wd('l', 7, 'tuer'), Wd('l', 7, 'fluchtschild'), Wd('l', 7.75, 'notaus')];
const waschplatz = y => [Wd('l', y, 'fliesen', { w: 1.3 }), Ob('waschtisch', 0, y - .3, { key: 'waschbecken', wand: 'l' }), Wd('l', y - .5, 'papier', { key: 'waschbecken' }), Wd('l', y + .45, 'seife', { key: 'waschbecken' })];
const tische = (gas) => [3, 4.75, 6.5].flatMap(y => [2.7, 6.3].flatMap(x => [Ob('tisch', x, y, { key: gas ? 'gastisch' : null }), ...(gas ? [Ob('decke', x, y, { key: 'decke' })] : [])]));
// Fensterwand und Rückwand: Fenster, Aushang, Uhr und ein zweiter Ausgang (weit entfernt von der ersten Tür) – zu sehen, wenn der Raum gedreht wird
const rundum = xTuer => [...[1.5, 4.1, 6.7].map(y => Wd('r', y, 'fenster')), Wd('v', 3.3, 'aushang'), Wd('v', 5.25, 'uhr'), Wd('v', xTuer, 'tuer'), Wd('v', xTuer, 'fluchtschild')];
const RAEUME = {
  chemie: { name: 'Chemie', B: 10.5, T: 8, wand: '#e3eae5', wand2: '#edf2ee', boden: '#a9b5ae', tisch: 'C', tafel: ['Neutralisation', 'Säure + Lauge → Salz + Wasser'], items: [
    Ob('abzug', .3, 0), Wd('h', 2.45, 'ghsplakat'), Wd('h', 2.45, 'notruf'), Wd('h', 4.6, 'tafel'), Ob('pult', 3.3, 1, { key: 'notaus' }), Wd('h', 6.75, 'gashahn'),
    Wd('h', 7.7, 'vorbereitung'), Ob('gefahrstoffschrank', 8.55, .05), Ob('entsorgung', 9.7, .08),
    Ob('zeile', 0, .95, { l: 2.35, spuele: 1.75, auge: true, key: ['waschbecken', 'augendusche'] }), Wd('l', 2, 'fliesen', { w: 1.5 }), Wd('l', 1.2, 'papier', { key: 'waschbecken' }), Wd('l', 1.58, 'seife', { key: 'waschbecken' }),
    Wd('l', 2.62, 'augenschild', { key: 'augendusche' }), Wd('l', 3.05, 'brillen'), ...ausgang({ co2: true, sand: true }), ...tische(true), ...rundum(9.6)] },
  physik: { name: 'Physik', B: 10.5, T: 8, wand: '#e4e7ee', wand2: '#eef0f5', boden: '#a5acb8', tisch: 'P', tafel: ['Ohmsches Gesetz', 'U = R · I'], items: [
    Ob('schrank', .25, .05, { b: 1.9, glas: true }), Wd('h', 2.55, 'notruf'), Wd('h', 4.6, 'tafel'), Ob('pult', 3.3, 1, { key: 'notaus' }), Wd('h', 6.75, 'netz'), Wd('h', 7.7, 'vorbereitung'), Ob('schrank', 8.5, .05, { b: 1.8, glas: true }),
    ...waschplatz(1.6), Wd('l', 2.8, 'brillen'), ...ausgang({ co2: true }), ...tische(false), ...rundum(9.6)] },
  biologie: { name: 'Biologie', B: 10.5, T: 8, wand: '#e5ece0', wand2: '#eef3ea', boden: '#b0b59d', tisch: 'B', tafel: ['Die Zelle', 'Zellkern · Zellmembran · Zellplasma'], items: [
    Ob('schrank', .25, .05, { b: 1.9, glas: true }), Wd('h', 2.55, 'notruf'), Wd('h', 4.6, 'tafel'), Ob('pult', 3.3, 1, { key: 'notaus' }), Wd('h', 7, 'vorbereitung'), Ob('aquarium', 8.1, .05, { key: 'tiere' }), Ob('pflanze', 10, .3),
    Ob('zeile', 0, .95, { l: 2.35, spuele: 1.5, auge: true, key: ['waschbecken', 'augendusche'] }), Wd('l', 1.8, 'fliesen', { w: 1.5 }), Wd('l', 1.1, 'papier', { key: 'waschbecken' }), Wd('l', 1.38, 'seife', { key: 'waschbecken' }),
    Wd('l', 2.37, 'augenschild', { key: 'augendusche' }), Wd('l', 3.02, 'brillen'), ...ausgang(), ...tische(false), ...rundum(9.6)] },
  technik: { name: 'Technik / Werkraum', raum: 'Werkraum', B: 11, T: 8, wand: '#ece6dc', wand2: '#f3eee6', boden: '#b8b0a5', belag: 'fliesen', tafel: ['Schlüsselbrett', '120 × 80 × 18 mm'], items: [
    Wd('h', .7, 'notruf'), Wd('h', 2.7, 'tafel', { b: 2.6 }), Wd('h', 4.6, 'werkzeugwand'), Wd('h', 8.2, 'rohr', { von: 5.6, bis: 10.4, ab: [[7.97, 1.3]], key: 'absaugung' }),
    Ob('pult', 1.4, 1, { notaus: false }), Ob('glasX', 5.4, 0, { bis: 3.2 }),
    Ob('markierung', 5.6, .1, { dx: 1.25, dy: 1.5 }), Ob('bohrmaschine', 5.95, .12, { key: 'maschinenaus' }), Ob('markierung', 7.45, .1, { dx: 1.2, dy: 1.4 }), Ob('schleifer', 7.7, .15),
    Ob('markierung', 8.6, 1.1, { dx: 2.1, dy: 1.8 }), Ob('kreissaege', 9.05, 1.6), Ob('entstauber', 10.15, .12, { key: 'absaugung' }),
    Ob('glasY', 5.4, 3.2, { tuer: 6.15, na: 7.05, key: ['maschinenraum', 'notaus'] }),
    ...waschplatz(1.35), Wd('l', 2.75, 'schutz'), ...ausgang({ decke: false }),
    ...[1.2, 3.8, 6.4, 9].flatMap(x => [Ob('werkbank', x, 4.1), Ob('werkbank', x, 5.95)]), ...rundum(10.1)] }
};
const ton = (hex, t) => { const n = parseInt(hex.slice(1), 16), f = x => Math.round(t > 0 ? x + (255 - x) * t : x * (1 + t)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }; // #rrggbb heller (t > 0) oder dunkler (t < 0)
L.versuch({ id: 'fachraum', fach: 'sicherheit', bereich: 'Fachräume', icon: '🧭', titel: 'Begehbarer Fachraum: Sicherheitseinrichtungen', jg: '5–10',
  kurz: 'Chemie-, Physik-, Bio- oder Technikraum als Raummodell: drehen, heranholen, durch den Raum wandern und alle Sicherheitseinrichtungen finden – Not-Aus, Feuerlöscher, Augendusche, Fluchtweg …',
  start(v) {
    const C = v.canvas(), cv = C.cv, CO = Math.cos(Math.PI / 6), SI = .5, HW = 2.75, Q = Math.PI / 2, ZMAX = 5; // Schrägbild (isometrisch), Wandhöhe 2,75 m, Vierteldrehung, größte Vergrößerung
    let c = C.ctx; // Zeichenfläche; wird beim Malen von Wandbildern (Ich-Ansicht) kurz gegen eine Hilfsfläche getauscht
    // Ich-Ansicht („Im Raum stehen“): Kamera in Augenhöhe, Blickrichtung a (Winkel in der Bodenebene), Neigung p, waagerechter Blickwinkel fov
    let ICH = false, cam = { x: .9, y: 7, z: 1.6, a: 0, p: 0 }, ziel = null, aZiel = null, pZiel = null, fov = 80 * Math.PI / 180, F = 800, W0 = 1, H0 = 1, aktPrim = null, rec = null, malKey = '', malN = 0;
    let FW = [1, 0, 0], RT = [0, 1, 0], UP = [0, 0, 1];
    const NAH = .08, AUGE = 1.6, KT = 240, PMAX = .45, TEX = new Map(); // Abstand der Schnittebene vor der Kamera (m), Augenhöhe (m), Auflösung der Wandbilder (px je m), größte Neigung
    let raumK = 'chemie', zeit = 0, gefunden = new Set(), tipps = false, treffer = [], zoom = 1, zoomZiel = 1, pan = [0, 0], k = 60, ox = 0, oy = 0, B = 10.5, T = 8, hell = true;
    // Blickrichtung: phi = Drehwinkel des Raums um die Hochachse (0 = Tafelwand hinten links, Türwand hinten rechts … wie im Schrägbild üblich); phiZiel = wohin die Drehung gerade läuft
    let phi = 0, phiZiel = 0, ex = [CO, SI], ey = [-CO, SI], nahX = 1, nahY = 1, prims = [], schat = [], letzterQ = null, folge = [], folgeSig = '', knoepfe = [], gedrueckt = null, geste = null;
    const Rm = () => RAEUME[raumK], alle = () => new Set(Rm().items.flatMap(i => [].concat(i.key || [])));
    // ---------- Zeichenhelfer: Welt (m) → Bild (px). ex, ey = Bildrichtung der Raumachsen x, y; (nahX, nahY) zeigt waagerecht zum Betrachter ----------
    const richte = () => { const co = Math.cos(phi), si = Math.sin(phi); ex = [CO * (co - si), SI * (co + si)]; ey = [-CO * (co + si), SI * (co - si)]; nahX = co + si; nahY = co - si; };
    const P = (x, y, zz = 0) => { if (ICH) return Pp(x, y, zz); const a = x - B / 2, b = y - T / 2; return [ox + (a * ex[0] + b * ey[0]) * k, oy + (a * ex[1] + b * ey[1]) * k - zz * k]; };
    const welt = (sx, sy) => { const u = ((sx - pan[0]) / zoom - ox) / k, w = ((sy - pan[1]) / zoom - oy) / k, det = ex[0] * ey[1] - ey[0] * ex[1]; return [B / 2 + (u * ey[1] - ey[0] * w) / det, T / 2 + (ex[0] * w - u * ex[1]) / det]; }; // Bildpunkt → Punkt auf dem Boden
    const pfad = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    const fl = (pts, f, rand) => { pfad(pts); c.fillStyle = f; c.fill(); if (rand) { c.strokeStyle = rand; c.lineWidth = 1; c.stroke(); } };
    const linie = (a, b2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b2[0], b2[1]); c.stroke(); c.lineCap = 'butt'; };
    const huelle = pts => { const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); // Umriss (konvexe Hülle) von Bildpunkten
      const halb = l => { const r = []; for (const p of l) { while (r.length > 1 && kr(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return halb(s).concat(halb(s.reverse())); };
    const ecken = (x, y, zz, dx, dy, dz) => [P(x, y, zz), P(x + dx, y, zz), P(x, y + dy, zz), P(x + dx, y + dy, zz), P(x, y, zz + dz), P(x + dx, y, zz + dz), P(x, y + dy, zz + dz), P(x + dx, y + dy, zz + dz)];
    const umriss = (x, y, zz, dx, dy, dz) => ICH ? umrissIch(x, y, zz, dx, dy, dz) : huelle(ecken(x, y, zz, dx, dy, dz)); // Umriss eines Quaders in der aktuellen Blickrichtung (für Trefferflächen)
    // ---------- Körper: werden erst gesammelt (mit ihrem Platz im Raum), dann von hinten nach vorn sortiert und gezeichnet – so stimmt die Verdeckung in jeder Blickrichtung ----------
    // Eintrag: a = [x0, y0, z0, x1, y1, z1] (Platz im Raum), mal = Zeichenfunktion, nach = Zusätze, die direkt danach auf den Körper gemalt werden
    const neu = (a, mal) => { const p = { a, mal, nach: null }; prims.push(p); return p; };
    const dann = (p, fn) => { (p.nach = p.nach || []).push(fn); return p; };
    const RAND = 'rgba(15,23,42,.22)';
    // Seitenfläche eines Körpers: Verlauf von oben (Licht) nach unten (Bodennähe dunkler), dazu Maserung (holz) oder Schliff (stahl)
    const seite = (pts, f, t, dz, mat, r) => { pfad(pts); const hoch = pts[0][1] - pts[3][1];
      if (hoch > 3 && dz > .05) { const g = c.createLinearGradient(0, pts[3][1], 0, pts[0][1]); if (mat === 'stahl') { g.addColorStop(0, ton(f, t + .2)); g.addColorStop(.3, ton(f, t + .02)); g.addColorStop(.55, ton(f, t + .12)); g.addColorStop(1, ton(f, t - .12)); }
        else { g.addColorStop(0, ton(f, t + .07)); g.addColorStop(.75, ton(f, t - .02)); g.addColorStop(1, ton(f, t - (dz > .3 ? .12 : .06))); } c.fillStyle = g; } else c.fillStyle = ton(f, t);
      c.fill(); if (mat === 'holz' && hoch > 6) { c.save(); c.clip(); c.strokeStyle = 'rgba(92,56,22,.2)'; c.lineWidth = Math.max(.6, .008 * k); c.beginPath(); /* Maserung: Jahresringe laufen längs */
          for (let i = 1; i < 5; i++) { const u = i / 5 + ((i * 37) % 7 - 3) * .012, a = [pts[0][0] + (pts[3][0] - pts[0][0]) * u, pts[0][1] + (pts[3][1] - pts[0][1]) * u], b = [pts[1][0] + (pts[2][0] - pts[1][0]) * u, pts[1][1] + (pts[2][1] - pts[1][1]) * u];
            c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0] + (b[0] - a[0]) * .3, a[1] + (b[1] - a[1]) * .3 - hoch * .05, a[0] + (b[0] - a[0]) * .7, a[1] + (b[1] - a[1]) * .7 + hoch * .05, b[0], b[1]); } c.stroke(); c.restore(); }
      if (r) { c.strokeStyle = r; c.lineWidth = 1; c.stroke(); } };
    const quader = (x, y, zz, dx, dy, dz, f, o = {}) => { const r = o.rand === undefined ? RAND : o.rand, x1 = x + dx, y1 = y + dy, z1 = zz + dz, mat = o.mat; // Licht von der Fensterwand (x = B) und von oben: Seite zum Fenster hell, abgewandte Seite dunkel
      if (zz < .02 && dz > .1 && !o.ohneSchatten) schat.push([x, y, x1, y1, dz]);
      return letzterQ = Object.assign(neu([x, y, zz, x1, y1, z1], () => { if (ICH) return quaderIch(x, y, zz, x1, y1, z1, dx, dy, dz, f, mat, r); const ya = nahY > 0 ? y1 : y, xa = nahX > 0 ? x1 : x;
        seite([P(x, ya, zz), P(x1, ya, zz), P(x1, ya, z1), P(x, ya, z1)], f, nahY > 0 ? -.15 : -.11, dz, mat, r);
        seite([P(xa, y, zz), P(xa, y1, zz), P(xa, y1, z1), P(xa, y, z1)], f, nahX > 0 ? -.04 : -.24, dz, mat, r);
        const D = [P(x, y, z1), P(x1, y, z1), P(x1, y1, z1), P(x, y1, z1)]; pfad(D); /* Deckfläche: zur Fensterseite heller, Stahl und Lack mit Glanzstreifen */
        if (dx > .15 || dy > .15) { const a = P(x, (y + y1) / 2, z1), b = P(x1, (y + y1) / 2, z1), g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, ton(f, .06)); if (mat === 'stahl' || mat === 'glanz') { g.addColorStop(.45, ton(f, .14)); g.addColorStop(.55, ton(f, .3)); g.addColorStop(.65, ton(f, .14)); } g.addColorStop(1, ton(f, .2)); c.fillStyle = g; }
        else c.fillStyle = ton(f, .13); c.fill();
        if (mat === 'holz' && (dx > .3 || dy > .3)) { c.save(); c.clip(); c.strokeStyle = 'rgba(110,66,26,.16)'; c.lineWidth = Math.max(.6, .007 * k); c.beginPath(); const lx = dx >= dy, n = Math.min(14, Math.round((lx ? dy : dx) / .06));
          for (let i = 1; i < n; i++) { const u = i / n + Math.sin(i * 2.3) * .01; const a = lx ? P(x, y + dy * u, z1) : P(x + dx * u, y, z1), b = lx ? P(x1, y + dy * u, z1) : P(x + dx * u, y1, z1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.sin(i * 1.7) * .02 * k]; c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); } c.stroke(); c.restore(); }
        if (r) { c.strokeStyle = r; c.lineWidth = 1; c.stroke(); }
        if (dz > .02 && k > 20) { c.strokeStyle = mat === 'stahl' || mat === 'glanz' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.3)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(...P(xa === x1 ? x : x1, ya, z1)); c.lineTo(...P(xa, ya, z1)); c.lineTo(...P(xa, nahY > 0 ? y : y1, z1)); c.stroke(); } }), { clip: true, fest: dx > .1 && dy > .1 && dz > .1 }); }; /* Lichtkante an den vorderen Oberkanten */
    const zyl = (x, y, zz, r, hh, f, oben) => { if (zz < .02 && hh > .1) schat.push([x - r, y - r, x + r, y + r, hh]);
      return neu([x - r, y - r, zz, x + r, y + r, zz + hh], () => { if (ICH) return zylIch(x, y, zz, r, hh, f, oben); const [cx, cy] = P(x, y, zz), rx = r * 1.2247 * k, ry = r * .7071 * k, top = cy - hh * k; // senkrechter Zylinder (sieht aus jeder Richtung gleich aus)
      const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, ton(f, -.34)); g.addColorStop(.18, ton(f, -.16)); g.addColorStop(.58, ton(f, .1)); g.addColorStop(.7, ton(f, .32)); g.addColorStop(.8, ton(f, .1)); g.addColorStop(1, ton(f, -.14)); /* runder Körper mit Glanzlicht */
      c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, top); c.ellipse(cx, top, rx, ry, 0, Math.PI, 2 * Math.PI); c.closePath(); c.fill();
      if (hh * k > 6) { const gs = c.createLinearGradient(0, top, 0, cy + ry); gs.addColorStop(0, 'rgba(255,255,255,0)'); gs.addColorStop(.8, 'rgba(15,23,42,0)'); gs.addColorStop(1, 'rgba(15,23,42,.18)'); c.fillStyle = gs; c.fill(); }
      c.fillStyle = oben || ton(f, .2); c.beginPath(); c.ellipse(cx, top, rx, ry, 0, 0, 7); c.fill(); if (rx > 4) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(.8, .01 * k); c.beginPath(); c.ellipse(cx, top, rx, ry, 0, .15, Math.PI - .15); c.stroke(); } }); };
    const kiste = pts => { const a = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); a[i + 3] = Math.max(a[i + 3], p[i]); } return a; };
    const flaeche = (pts, f, rand) => Object.assign(neu(kiste(pts), () => ICH ? flIch(pts, f, rand) : fl(pts.map(p => P(p[0], p[1], p[2])), f, rand)), { clip: true }); // ebenes Vieleck im Raum
    const linie3 = (a, b2, wM, wMin, f) => Object.assign(neu(kiste([a, b2]), () => ICH ? linieIch(a, b2, wM, wMin, f) : linie(P(a[0], a[1], a[2]), P(b2[0], b2[1], b2[2]), Math.max(wMin, wM * k), f)), { clip: true }); // Stab im Raum, Breite in m (mindestens wMin px)
    const frei = neu; // frei gezeichnetes Teil mit seinem Platz im Raum
    const ordne = () => { if (ICH) return ordneIch(); // Reihenfolge von hinten nach vorn: Liegt zwischen zwei Körpern eine Ebene (x, y oder z), wird der vom Betrachter abgewandte zuerst gezeichnet
      const n = prims.length, S = prims.map(p => { const a = p.a; let l = 1e9, t = 1e9, r = -1e9, u = -1e9; for (let i = 0; i < 8; i++) { const q = P(a[i & 1 ? 3 : 0], a[i & 2 ? 4 : 1], a[i & 4 ? 5 : 2]); l = Math.min(l, q[0]); r = Math.max(r, q[0]); t = Math.min(t, q[1]); u = Math.max(u, q[1]); } return [l, t, r, u]; });
      const vor = prims.map(() => []), grad = new Int16Array(n), e = 1e-4;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = prims[i].a, b = prims[j].a, s = S[i], q = S[j]; if (s[0] >= q[2] || q[0] >= s[2] || s[1] >= q[3] || q[1] >= s[3]) continue; /* im Bild weit auseinander */
        const tr = m => (a[m + 3] <= b[m] + e ? 1 : 0) - (b[m + 3] <= a[m] + e ? 1 : 0), tx = tr(0), ty = tr(1), tz = tr(2); /* +1: i liegt auf dieser Achse ganz vor j, −1: dahinter, 0: keine Trennung */
        const d = tx ? (nahX > 0 ? tx : -tx) : ty ? (nahY > 0 ? ty : -ty) : tz || 1; /* 1: i zuerst (auch wenn sich beide durchdringen: Reihenfolge wie gebaut), −1: j zuerst */
        if (d > 0) { vor[i].push(j); grad[j]++; } else { vor[j].push(i); grad[i]++; } }
      const fertig = new Uint8Array(n), erg = [];
      for (let m = 0; m < n; m++) { let w = -1; for (let i = 0; i < n; i++) if (!fertig[i] && grad[i] === 0) { w = i; break; } if (w < 0) w = fertig.indexOf(0); fertig[w] = 1; erg.push(w); for (const j of vor[w]) grad[j]--; }
      return erg; };
    // ---------- Senkrechte Ebenen (Wände, Schrankfronten): lokale Koordinaten in px, lx entlang der Ebene nach rechts, ly = −Höhe · k. s = +1: Ebene zeigt in +y bzw. +x, s = −1: in die Gegenrichtung ----------
    const eben = (x0, y0, dx, dy, u) => { if (ICH) return { x0, y0, dx, dy, u, sicht: (cam.x - x0) * -dy + (cam.y - y0) * dx > .01 }; const [X, Y] = P(x0, y0, 0), ax = dx * ex[0] + dy * ey[0]; return { X, Y, ax, ay: dx * ex[1] + dy * ey[1], u, sicht: ax > .02 }; }; // sicht: Die Ebene zeigt zum Betrachter
    const ebY = (y0, s = 1) => s > 0 ? eben(0, y0, 1, 0, x => x * k) : eben(B, y0, -1, 0, x => (B - x) * k);
    const ebX = (x0, s = 1) => s > 0 ? eben(x0, T, 0, -1, y => (T - y) * k) : eben(x0, 0, 0, 1, y => y * k);
    const ebene = s => s === 'h' ? ebY(0) : s === 'l' ? ebX(0) : s === 'v' ? ebY(T, -1) : s === 'r' ? ebX(B, -1) : null;
    const fern = s => s === 'h' ? nahY > 0 : s === 'v' ? nahY <= 0 : s === 'l' ? nahX > 0 : nahX <= 0; // Steht diese Wand gerade hinten (sichtbar)? Die beiden vorderen Wände sind weggeschnitten.
    const male = (E, fn) => { if (ICH) return maleIch(E, fn); c.save(); c.transform(E.ax, E.ay, 0, 1, E.X, E.Y); fn(); c.restore(); };
    const auf = (E, fn, an = letzterQ) => dann(an, () => { if (E.sicht) male(E, fn); }); // Aufdruck auf der Seite eines Körpers – nur wenn diese Seite zu sehen ist
    const links = (E, w0, b) => Math.min(E.u(w0), E.u(w0 + b)); // linker Rand einer Strecke [w0, w0 + b] in Ebenenkoordinaten
    const lokal = (E, lx, ly) => [E.X + lx * E.ax, E.Y + lx * E.ay + ly];
    const rechteck = (E, r) => r && (ICH ? { w3: [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0] + r[2], r[1] + r[3]], [r[0], r[1] + r[3]]].map(([lx, ly]) => [E.x0 + E.dx * lx / k, E.y0 + E.dy * lx / k, -ly / k]) } // Ich-Ansicht: Rechteck als Fläche im Raum
      : [lokal(E, r[0], r[1]), lokal(E, r[0] + r[2], r[1]), lokal(E, r[0] + r[2], r[1] + r[3]), lokal(E, r[0], r[1] + r[3])]);
    const hot = (key, pts) => { if (!pts || !key) return; if (pts.w3) { if (rec) { rec.push([key, pts.w3]); return; } const q = proj(pts.w3); if (q) treffer.push([key, q]); return; } treffer.push([key, pts]); };
    const hotP = (key, pts, an = prims[prims.length - 1]) => { if (pts && key && an) dann(an, () => hot(key, pts)); }; // Trefferfläche in Zeichenreihenfolge merken (das Vorderste gewinnt beim Antippen)
    const Z = hz => -hz * k, rr = (x, y, w, hh, f, r = 2) => { c.fillStyle = f; L.rr(c, x, y, w, hh, Math.min(r, w / 2, hh / 2)); c.fill(); };
    const txt = (t, x, y, gr, f = '#fff', gew = 700) => { c.fillStyle = f; c.font = `${gew} ${gr}px Segoe UI`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
    // ---------- Gegenstände an der Wand (x = Stelle an der Wand in px, Boden bei y = 0); Rückgabe: Trefferfläche [x, y, b, h] ----------
    const WAND = {
      fenster: x => { const b = 1.4 * k, y0 = Z(2.3), hh = 1.3 * k; rr(x - b / 2 - .1 * k, y0 - .1 * k, b + .2 * k, hh + .2 * k, 'rgba(15,23,42,.1)', 3); /* Laibung */ rr(x - b / 2 - .06 * k, y0 - .06 * k, b + .12 * k, hh + .12 * k, '#f8fafc', 2); c.strokeStyle = 'rgba(71,85,105,.5)'; c.lineWidth = 1; c.stroke();
        const g = c.createLinearGradient(0, y0, 0, y0 + hh); g.addColorStop(0, hell ? '#a9d3f5' : '#1e3a5f'); g.addColorStop(1, hell ? '#e0f2fe' : '#0f2540'); c.fillStyle = g; c.fillRect(x - b / 2, y0, b, hh); rr(x - .03 * k, y0, .06 * k, hh, '#f8fafc', 0);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, .025 * k); [-.45, .25].forEach(a => { c.beginPath(); c.moveTo(x + a * k, y0 + .75 * k); c.lineTo(x + (a + .22) * k, y0 + .2 * k); c.stroke(); });
        rr(x - .06 * k, y0 + .6 * k, .03 * k, .14 * k, '#94a3b8', 1); rr(x - b / 2 - .12 * k, y0 + hh + .06 * k, b + .24 * k, .06 * k, '#cbd5e1', 1); return null; }, // Fenster mit Griff und Fensterbank
      aushang: x => { const b = .64 * k, hh = .86 * k, y0 = Z(2.05); platte(x - b / 2, y0, b, hh, '#ffffff', 2); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke(); rr(x - b / 2, y0, b, .14 * k, '#1d4ed8', 2); txt('Fachraumordnung', x, y0 + .07 * k, .058 * k);
        for (let i = 0; i < 7; i++) { const ly = y0 + (.23 + i * .085) * k; c.fillStyle = '#1d4ed8'; c.beginPath(); c.arc(x - b / 2 + .06 * k, ly, .016 * k, 0, 7); c.fill(); rr(x - b / 2 + .1 * k, ly - .012 * k, (.34 + ((i * 7) % 4) * .045) * k, .024 * k, '#94a3b8', 0); } return null; },
      uhr: x => { const y = Z(2.3), r = .17 * k, d = new Date(), mi = d.getMinutes() / 30 * Math.PI, st = (d.getHours() % 12 + d.getMinutes() / 60) / 6 * Math.PI; c.fillStyle = 'rgba(15,23,42,.2)'; c.beginPath(); c.arc(x + .015 * k, y + .025 * k, r * 1.05, 0, 7); c.fill();
        const zg = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); zg.addColorStop(0, '#ffffff'); zg.addColorStop(1, '#e2e8f0'); c.fillStyle = zg; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#334155'; c.lineWidth = Math.max(1.5, .025 * k); c.stroke();
        c.lineWidth = Math.max(1, .012 * k); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; c.beginPath(); c.moveTo(x + Math.sin(a) * r * .78, y - Math.cos(a) * r * .78); c.lineTo(x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92); c.stroke(); }
        c.lineCap = 'round'; c.lineWidth = Math.max(1.5, .024 * k); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(st) * r * .5, y - Math.cos(st) * r * .5); c.moveTo(x, y); c.lineTo(x + Math.sin(mi) * r * .74, y - Math.cos(mi) * r * .74); c.stroke(); c.lineCap = 'butt'; return null; }, // geht richtig
      tafel: (x, o) => { const b = (o.b || 3) * k, y0 = Z(2.15), hh = 1.2 * k, t = Rm().tafel || ['', ''];
        platte(x - b / 2 - .06 * k, y0 - .06 * k, b + .12 * k, hh + .12 * k, '#a3adb9', 3); const g = c.createLinearGradient(x - b / 2, y0, x + b / 2, y0 + hh); g.addColorStop(0, '#2f6a4e'); g.addColorStop(.5, '#24563f'); g.addColorStop(1, '#1a4231'); c.fillStyle = g; c.fillRect(x - b / 2, y0, b, hh);
        c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.ellipse(x - b * .2, y0 + hh * .6, b * .22, hh * .18, -.1, 0, 7); c.ellipse(x + b * .25, y0 + hh * .3, b * .18, hh * .14, .1, 0, 7); c.fill(); /* Wischspuren */
        c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - b / 2, y0, b, .025 * k);
        txt(t[0], x, y0 + .3 * k, .14 * k, 'rgba(255,255,255,.8)', 600); txt(t[1], x, y0 + .6 * k, .12 * k, 'rgba(255,255,255,.7)', 500); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(x - b * .3, y0 + .42 * k); c.lineTo(x + b * .3, y0 + .42 * k); c.stroke();
        rr(x - b / 2, y0 + hh + .06 * k, b, .05 * k, '#cbd5e1', 1); rr(x + b * .3, y0 + hh + .02 * k, .14 * k, .05 * k, '#facc15', 1); return null; },
      notaus: (x, o) => { const y = Z(o.z || 1.4), s = .22 * k; platte(x - s / 2, y - s / 2, s, s, '#facc15', 3); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.stroke(); /* gelbes Gehäuse, roter Pilzdrucktaster */
        c.fillStyle = 'rgba(15,23,42,.35)'; c.beginPath(); c.arc(x + s * .05, y + s * .08, s * .36, 0, 7); c.fill(); c.fillStyle = '#6b1414'; c.beginPath(); c.arc(x, y + s * .04, s * .35, 0, 7); c.fill();
        const g = c.createRadialGradient(x - s * .12, y - s * .14, s * .02, x, y, s * .36); g.addColorStop(0, '#fecaca'); g.addColorStop(.25, '#ef4444'); g.addColorStop(.8, '#b91c1c'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * .32, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - s * .1, y - s * .14, s * .1, s * .05, -.5, 0, 7); c.fill();
        platte(x - .21 * k, y - s / 2 - .13 * k, .42 * k, .11 * k, '#facc15', 2); txt('NOT-AUS', x, y - s / 2 - .075 * k, .075 * k, '#111'); return [x - .26 * k, y - s / 2 - .17 * k, .52 * k, s + .27 * k]; },
      fluchtschild: x => { const y = Z(2.33), b = .44 * k, gl = (.035 + .012 * Math.sin(zeit * 2.5)) * k; rr(x - b / 2 - gl, y - .2 * k - gl, b + 2 * gl, .4 * k + 2 * gl, 'rgba(74,222,128,.4)', 3 + gl); rr(x - b / 2, y - .2 * k, b, .4 * k, '#f8fafc', 3);
        zeichen(c, 'rettung', 'flucht', x, y, .34 * k); return [x - .3 * k, y - .27 * k, .6 * k, .54 * k]; }, // hinterleuchtetes Rettungszeichen über der Tür
      fluchtplan: x => { const b = .56 * k, hh = .42 * k, y0 = Z(1.74); platte(x - b / 2, y0, b, hh, '#15803d', 2); rr(x - b / 2 + .025 * k, y0 + .07 * k, b - .05 * k, hh - .095 * k, '#fff', 1); txt('Flucht- und Rettungsplan', x, y0 + .037 * k, .04 * k);
        const px = x - b / 2 + .05 * k, py = y0 + .1 * k, pw = b - .1 * k, ph = hh - .16 * k; c.strokeStyle = '#64748b'; c.lineWidth = Math.max(.6, .008 * k); c.strokeRect(px, py, pw, ph); c.fillStyle = '#e2e8f0'; c.fillRect(px, py + ph * .4, pw, ph * .22);
        for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(px + pw * i / 4, py); c.lineTo(px + pw * i / 4, py + ph * .4); c.moveTo(px + pw * i / 4, py + ph * .62); c.lineTo(px + pw * i / 4, py + ph); c.stroke(); }
        c.strokeStyle = '#16a34a'; c.lineWidth = Math.max(1, .015 * k); c.beginPath(); c.moveTo(px + pw * .62, py + ph * .22); c.lineTo(px + pw * .62, py + ph * .51); c.lineTo(px + pw * .93, py + ph * .51); c.stroke();
        c.fillStyle = '#16a34a'; c.beginPath(); c.moveTo(px + pw, py + ph * .51); c.lineTo(px + pw * .92, py + ph * .43); c.lineTo(px + pw * .92, py + ph * .59); c.fill();
        c.fillStyle = '#dc2626'; c.beginPath(); c.arc(px + pw * .62, py + ph * .2, .018 * k, 0, 7); c.fill(); [[.1, .3], [.85, .75]].forEach(([a, b2]) => rr(px + pw * a, py + ph * b2, .02 * k, .02 * k, '#dc2626', 0)); rr(px + pw * .35, py + ph * .45, .022 * k, .022 * k, '#16a34a', 0);
        return [x - b / 2, y0, b, hh]; },
      erstehilfe: x => { const b = .42 * k, hh = .32 * k, y0 = Z(1.62); platte(x - b / 2, y0, b, hh, '#f8fafc', 3); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke(); /* Verbandkasten mit Klappdeckel, Verschlüssen und Griff */
        rr(x + b / 2 - .035 * k, y0 + 2, .03 * k, hh - 4, 'rgba(15,23,42,.1)', 0); rr(x - b / 2, y0 + hh * .2, b, Math.max(1, .008 * k), 'rgba(15,23,42,.2)', 0); [-.17, .14].forEach(d => rr(x + d * k, y0 + hh * .14, .03 * k, .06 * k, '#cbd5e1', 1)); rr(x - .06 * k, y0 - .025 * k, .12 * k, .03 * k, '#94a3b8', 2);
        rr(x - .12 * k, y0 + .09 * k, .24 * k, .19 * k, '#16a34a', 2); c.fillStyle = '#fff'; c.fillRect(x - .025 * k, y0 + .11 * k, .05 * k, .15 * k); c.fillRect(x - .075 * k, y0 + .16 * k, .15 * k, .05 * k);
        zeichen(c, 'rettung', 'kreuz', x, Z(1.84), .22 * k); return [x - .25 * k, Z(1.97), .5 * k, .68 * k]; },
      notruf: x => { rr(x - .1 * k, Z(1.2), .2 * k, .2 * k, '#334155', 3); rr(x - .11 * k, Z(1.23), .22 * k, .055 * k, '#0f172a', 4); for (let i = 0; i < 9; i++) rr(x - .065 * k + (i % 3) * .047 * k, Z(1.15) + Math.floor(i / 3) * .038 * k, .03 * k, .022 * k, '#cbd5e1', 1);
        rr(x + .15 * k, Z(1.36), .22 * k, .3 * k, '#fff', 1); c.strokeStyle = '#cbd5e1'; c.lineWidth = 1; c.stroke(); rr(x + .15 * k, Z(1.36), .22 * k, .06 * k, '#dc2626', 1); txt('NOTRUF', x + .26 * k, Z(1.33), .035 * k); txt('112', x + .26 * k, Z(1.25), .07 * k, '#dc2626', 800);
        c.fillStyle = '#94a3b8'; for (let i = 0; i < 3; i++) c.fillRect(x + .18 * k, Z(1.17) + i * .035 * k, .16 * k, Math.max(1, .012 * k)); return [x - .14 * k, Z(1.4), .55 * k, .4 * k]; },
      loeschdecke: x => { const b = .3 * k, hh = .42 * k, y0 = Z(1.68); platte(x - b / 2, y0, b, hh, '#dc2626', 3); rr(x + b * .32, y0 + 2, b * .18, hh - 4, 'rgba(0,0,0,.14)', 0); rr(x - b / 2, y0 + hh * .12, b, Math.max(1, .008 * k), 'rgba(0,0,0,.25)', 0); txt('LÖSCH-', x, y0 + .15 * k, .055 * k); txt('DECKE', x, y0 + .23 * k, .055 * k);
        rr(x - .1 * k, y0 + hh, .05 * k, .1 * k, '#f1f5f9', 1); rr(x + .05 * k, y0 + hh, .05 * k, .1 * k, '#f1f5f9', 1); return [x - .2 * k, y0 - .03 * k, .4 * k, hh + .16 * k]; },
      loeschschild: x => { zeichen(c, 'brand', 'loescher', x, Z(1.42), .26 * k); return [x - .15 * k, Z(1.57), .3 * k, .3 * k]; }, // F001 über dem Löscher
      brillen: x => { const b = .56 * k, hh = .4 * k, y0 = Z(1.7); platte(x - b / 2, y0, b, hh, '#f1f5f9', 3); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke();
        for (let i = 0; i < 3; i++) { const bx = x - .17 * k + i * .17 * k, by = y0 + .24 * k; c.strokeStyle = '#334155'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(bx - .07 * k, by); c.quadraticCurveTo(bx, by - .16 * k, bx + .07 * k, by); c.stroke();
          c.fillStyle = 'rgba(125,211,252,.8)'; L.rr(c, bx - .075 * k, by - .03 * k, .15 * k, .07 * k, .03 * k); c.fill(); c.stroke(); }
        c.fillStyle = 'rgba(186,230,253,.22)'; c.fillRect(x - b / 2 + .02 * k, y0 + .02 * k, b - .04 * k, hh - .04 * k); zeichen(c, 'gebot', 'brille', x, Z(1.9), .22 * k); return [x - .3 * k, Z(2.02), .6 * k, .74 * k]; },
      augenschild: x => { zeichen(c, 'rettung', 'augenspuelung', x, Z(1.7), .24 * k); return [x - .14 * k, Z(1.83), .28 * k, .27 * k]; }, // E011
      fliesen: (x, o) => { const b = (o.w || 1.2) * k; c.fillStyle = '#f8fafc'; c.fillRect(x - b / 2, Z(1.5), b, .6 * k); c.strokeStyle = 'rgba(148,163,184,.45)'; c.lineWidth = 1;
        for (let i = 0; i <= Math.round(b / (.15 * k)); i++) { c.beginPath(); c.moveTo(x - b / 2 + i * .15 * k, Z(1.5)); c.lineTo(x - b / 2 + i * .15 * k, Z(.9)); c.stroke(); } for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(x - b / 2, Z(.9 + j * .15)); c.lineTo(x + b / 2, Z(.9 + j * .15)); c.stroke(); } return null; },
      seife: x => { platte(x - .05 * k, Z(1.25), .1 * k, .18 * k, '#f8fafc', 3); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke(); rr(x - .03 * k, Z(1.21), .06 * k, .07 * k, '#7dd3fc', 1); rr(x - .035 * k, Z(1.1), .07 * k, .03 * k, '#cbd5e1', 1); return [x - .1 * k, Z(1.32), .2 * k, .3 * k]; },
      papier: x => { platte(x - .15 * k, Z(1.45), .3 * k, .36 * k, '#f8fafc', 4); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke(); rr(x - .1 * k, Z(1.38), .2 * k, .08 * k, '#e2e8f0', 2); rr(x - .11 * k, Z(1.1), .22 * k, .025 * k, '#475569', 1); rr(x - .09 * k, Z(1.085), .18 * k, .08 * k, '#fff', 1); return [x - .17 * k, Z(1.47), .34 * k, .46 * k]; },
      ghsplakat: x => { const b = .56 * k, hh = .76 * k, y0 = Z(2.15); platte(x - b / 2, y0, b, hh, '#ffffff', 2); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke(); txt('GEFAHRSTOFFE', x, y0 + .06 * k, .05 * k, '#b91c1c');
        ['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'].forEach((id, i) => piktogramm(c, id, x + ((i % 3) - 1) * .17 * k, y0 + .2 * k + Math.floor(i / 3) * .2 * k, .075 * k)); return [x - b / 2, y0, b, hh]; },
      gashahn: x => { const rohr = (x0, w) => { const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#8a6a10'); g.addColorStop(.4, '#fde68a'); g.addColorStop(.6, '#eab308'); g.addColorStop(1, '#7c5e0c'); return g; }; // gelbe Gasleitung, Messing-Kugelhahn, Hebel quer = zu
        rr(x - .02 * k, Z(1.05) + .05 * k, .06 * k, .9 * k, 'rgba(15,23,42,.18)', 2); c.fillStyle = rohr(x - .03 * k, .06 * k); c.fillRect(x - .03 * k, Z(1.05), .06 * k, .9 * k);
        [1.2, .55, .2].forEach(z0 => { c.fillStyle = rohr(x - .045 * k, .09 * k); c.fillRect(x - .045 * k, Z(z0), .09 * k, .035 * k); rr(x - .04 * k, Z(z0) + .045 * k, .08 * k, .02 * k, '#64748b', 1); }); /* Rohrschellen */
        const gm = c.createLinearGradient(x - .075 * k, 0, x + .075 * k, 0); gm.addColorStop(0, '#7c5a14'); gm.addColorStop(.45, '#f5d27a'); gm.addColorStop(1, '#8a6414'); c.fillStyle = gm; L.rr(c, x - .075 * k, Z(1.03), .15 * k, .13 * k, .03 * k); c.fill();
        c.fillStyle = '#78350f'; c.beginPath(); c.arc(x, Z(.965), .025 * k, 0, 7); c.fill(); rr(x - .01 * k, Z(.995) + .02 * k, .3 * k, .045 * k, 'rgba(15,23,42,.25)', 3); rr(x - .02 * k, Z(.995), .3 * k, .045 * k, '#facc15', 3); rr(x - .01 * k, Z(.993), .27 * k, .012 * k, '#fef9c3', 2);
        platte(x - .2 * k, Z(1.42), .4 * k, .16 * k, '#facc15', 2); c.strokeStyle = '#111'; c.lineWidth = 1; c.stroke(); txt('GAS-', x, Z(1.37), .055 * k, '#111'); txt('HAUPTHAHN', x, Z(1.31), .05 * k, '#111'); return [x - .22 * k, Z(1.45), .52 * k, 1.32 * k]; },
      netz: x => { const y0 = Z(1.72); platte(x - .26 * k, y0, .52 * k, .6 * k, '#e5e7eb', 3); c.strokeStyle = '#64748b'; c.lineWidth = 1; c.stroke(); rr(x - .2 * k, y0 + .06 * k, .24 * k, .1 * k, '#0f172a', 2); txt('24 V', x - .08 * k, y0 + .11 * k, .06 * k, '#4ade80');
        c.fillStyle = '#334155'; c.beginPath(); c.arc(x + .13 * k, y0 + .11 * k, .05 * k, 0, 7); c.fill(); rr(x + .12 * k, y0 + .06 * k, .02 * k, .1 * k, '#facc15', 1); c.fillStyle = '#22c55e'; c.beginPath(); c.arc(x - .15 * k, y0 + .25 * k, .025 * k, 0, 7); c.fill(); txt('frei', x - .07 * k, y0 + .25 * k, .04 * k, '#334155', 600);
        for (let i = 0; i < 5; i++) rr(x - .2 * k + i * .085 * k, y0 + .34 * k, .07 * k, .16 * k, i === 0 ? '#2563eb' : '#f8fafc', 1); txt('FI 30 mA', x - .1 * k, y0 + .545 * k, .035 * k, '#334155', 600);
        zeichen(c, 'warn', 'blitz', x, Z(1.93), .22 * k); return [x - .28 * k, Z(2.06), .56 * k, .96 * k]; }, // Schlüsselschalter, FI-Schutzschalter, W012
      tuer: (x, o = {}) => { const za = c.createLinearGradient(x - .56 * k, 0, x + .56 * k, 0); za.addColorStop(0, '#c3cad2'); za.addColorStop(.5, '#9ca3af'); za.addColorStop(1, '#7b838d'); c.fillStyle = za; L.rr(c, x - .56 * k, Z(2.16), 1.12 * k, 2.16 * k, 2); c.fill(); /* Stahlzarge, Türblatt (Holz mit Maserung), Sichtfenster, Drücker, Bänder, Trittschutz */
        const f = o.farbe || '#b98b5e', holz = !o.farbe, g = c.createLinearGradient(x - .5 * k, 0, x + .5 * k, 0); g.addColorStop(0, ton(f, .12)); g.addColorStop(.6, ton(f, 0)); g.addColorStop(1, ton(f, -.14)); c.fillStyle = g; c.fillRect(x - .5 * k, Z(2.1), k, 2.1 * k);
        if (holz && k > 25) { c.strokeStyle = 'rgba(90,52,20,.16)'; c.lineWidth = Math.max(.6, .008 * k); c.beginPath(); for (let i = 0; i < 9; i++) { const lx = x + (-.44 + i * .11) * k; c.moveTo(lx, Z(2.08)); c.bezierCurveTo(lx + .03 * k, Z(1.5), lx - .03 * k, Z(.9), lx + (i % 3 - 1) * .02 * k, Z(.02)); } c.stroke(); }
        c.fillStyle = 'rgba(15,23,42,.18)'; c.fillRect(x - .5 * k, Z(2.1), k, .03 * k); c.fillRect(x - .5 * k, Z(2.1), .02 * k, 2.1 * k);
        rr(x - .1 * k, Z(1.87), .2 * k, .79 * k, '#cbd5e1', 1); const gl = c.createLinearGradient(0, Z(1.85), 0, Z(1.1)); gl.addColorStop(0, 'rgba(207,232,247,.95)'); gl.addColorStop(1, 'rgba(160,190,212,.95)'); c.fillStyle = gl; c.fillRect(x - .08 * k, Z(1.85), .16 * k, .75 * k);
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(x - .05 * k, Z(1.3)); c.lineTo(x + .04 * k, Z(1.6)); c.stroke();
        [1.75, .35].forEach(z0 => rr(x - .54 * k, Z(z0), .05 * k, .14 * k, '#6b7280', 1)); rr(x + .33 * k, Z(1.16), .05 * k, .2 * k, '#94a3b8', 2);
        rr(x + .3 * k, Z(1.08) + .02 * k, .17 * k, .04 * k, 'rgba(15,23,42,.3)', 2); rr(x + .3 * k, Z(1.08), .17 * k, .04 * k, '#cbd5e1', 2); rr(x + .31 * k, Z(1.077), .15 * k, .012 * k, '#f8fafc', 1);
        const tg = c.createLinearGradient(0, Z(.22), 0, Z(.02)); tg.addColorStop(0, '#e2e8f0'); tg.addColorStop(1, '#94a3b8'); c.fillStyle = tg; c.fillRect(x - .5 * k, Z(.22), k, .2 * k);
        return [x - .5 * k, Z(2.1), k, 2.1 * k]; },
      vorbereitung: x => { WAND.tuer(x, { farbe: '#94a3b8' }); zeichen(c, 'warn', 'ausruf', x, Z(2.4), .26 * k); rr(x - .27 * k, Z(2.0), .54 * k, .16 * k, '#fff', 2); c.strokeStyle = '#475569'; c.lineWidth = 1; c.stroke();
        txt('Vorbereitung', x, Z(1.95), .055 * k, '#111'); txt('nur Lehrkräfte', x, Z(1.89), .04 * k, '#b91c1c', 600); return [x - .5 * k, Z(2.55), k, 2.55 * k]; }, // W001 allgemeines Warnzeichen
      werkzeugwand: x => { const y0 = Z(2.05), b = 1.4 * k, hh = .95 * k, a = x - .6 * k; rr(x - b / 2, y0, b, hh, '#d9c29a', 2); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) c.fillRect(x - b / 2 + (i + .5) * b / 14, y0 + (j + .5) * hh / 9, 1, 1);
        rr(a, y0 + .1 * k, .04 * k, .36 * k, '#a16207', 1); rr(a - .06 * k, y0 + .07 * k, .16 * k, .06 * k, '#475569', 1); // Hammer
        c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(a + .2 * k, y0 + .16 * k); c.lineTo(a + .38 * k, y0 + .16 * k); c.lineTo(a + .38 * k, y0 + .56 * k); c.lineTo(a + .26 * k, y0 + .56 * k); c.closePath(); c.fill(); rr(a + .19 * k, y0 + .06 * k, .2 * k, .11 * k, '#b45309', 3); // Säge
        ['#dc2626', '#2563eb', '#facc15'].forEach((f, i) => { rr(a + .5 * k + i * .08 * k, y0 + .08 * k, .035 * k, .12 * k, f, 2); rr(a + .511 * k + i * .08 * k, y0 + .2 * k, .013 * k, .18 * k, '#9ca3af', 0); }); // Schraubendreher
        rr(a + .8 * k, y0 + .08 * k, .035 * k, .1 * k, '#7c2d12', 1); rr(a + .805 * k, y0 + .18 * k, .025 * k, .3 * k, '#6b7280', 0); // Feile
        c.strokeStyle = '#334155'; c.lineWidth = Math.max(1.5, .025 * k); c.beginPath(); c.moveTo(a + .92 * k, y0 + .1 * k); c.lineTo(a + .98 * k, y0 + .45 * k); c.moveTo(a + 1.02 * k, y0 + .1 * k); c.lineTo(a + .96 * k, y0 + .45 * k); c.stroke(); // Zange
        rr(a + 1.08 * k, y0 + .1 * k, .035 * k, .32 * k, '#9ca3af', 0); rr(a + 1.08 * k, y0 + .39 * k, .14 * k, .035 * k, '#9ca3af', 0); // Anschlagwinkel
        rr(x - b / 2, y0 + .66 * k, b, .04 * k, '#8b6b4a', 1); ['#2563eb', '#16a34a', '#f59e0b', '#64748b'].forEach((f, i) => rr(x - b / 2 + .08 * k + i * .33 * k, y0 + .52 * k, .26 * k, .14 * k, f, 2)); return null; }, // Kästen mit Kleinteilen
      schutz: x => { const y0 = Z(1.75), b = .9 * k; platte(x - b / 2, y0, b, .55 * k, '#e2e8f0', 3); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.stroke();
        for (let i = 0; i < 2; i++) { const bx = x - .3 * k + i * .14 * k, by = y0 + .25 * k; c.strokeStyle = '#334155'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(bx - .06 * k, by); c.quadraticCurveTo(bx, by - .16 * k, bx + .06 * k, by); c.stroke(); c.fillStyle = 'rgba(125,211,252,.85)'; L.rr(c, bx - .065 * k, by - .03 * k, .13 * k, .065 * k, .03 * k); c.fill(); c.stroke(); } // Schutzbrillen
        for (let i = 0; i < 2; i++) { const bx = x + .02 * k + i * .14 * k, by = y0 + .2 * k; c.strokeStyle = '#1f2937'; c.lineWidth = Math.max(1, .02 * k); c.beginPath(); c.arc(bx, by, .05 * k, Math.PI, 0); c.stroke(); rr(bx - .07 * k, by - .01 * k, .04 * k, .08 * k, '#dc2626', 2); rr(bx + .03 * k, by - .01 * k, .04 * k, .08 * k, '#dc2626', 2); } // Kapsel-Gehörschutz
        c.fillStyle = '#f8fafc'; c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.beginPath(); c.ellipse(x + .34 * k, y0 + .22 * k, .07 * k, .05 * k, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x + .34 * k, y0 + .38 * k, .07 * k, .05 * k, 0, 0, 7); c.fill(); c.stroke(); // Haarnetze
        zeichen(c, 'gebot', 'brille', x - .15 * k, Z(1.98), .22 * k); zeichen(c, 'gebot', 'gehoer', x + .15 * k, Z(1.98), .22 * k); return [x - .47 * k, Z(2.11), .94 * k, .92 * k]; },
      rohr: (x, o) => { const a = o.von * k, b2 = o.bis * k, y = Z(2.45), d = .2 * k, g = c.createLinearGradient(0, y, 0, y + d); g.addColorStop(0, '#e5e7eb'); g.addColorStop(.5, '#a8b0ba'); g.addColorStop(1, '#6b7280'); c.fillStyle = g; c.fillRect(a, y, b2 - a, d);
        (o.ab || []).forEach(([px, z1]) => { const gx = c.createLinearGradient(px * k - .06 * k, 0, px * k + .06 * k, 0); gx.addColorStop(0, '#6b7280'); gx.addColorStop(.4, '#e5e7eb'); gx.addColorStop(1, '#6b7280'); c.fillStyle = gx; c.fillRect(px * k - .06 * k, y + d, .12 * k, (2.25 - z1) * k); rr(px * k - .08 * k, Z(z1) - .05 * k, .16 * k, .06 * k, '#475569', 1); });
        for (let i = a + .8 * k; i < b2; i += .8 * k) rr(i, y - .01 * k, .03 * k, d + .02 * k, '#94a3b8', 0); return [a, y, b2 - a, d + .1 * k]; }
    };
    const wandItem = it => { const E = ebene(it.seite), f = WAND[it.typ]; if (!f || !E || !E.sicht) return; let r = null; male(E, () => { r = f(E.u(it.pos), it); }); hot([].concat(it.key || [])[0], rechteck(E, r)); };
    // ---------- Gegenstände im Raum: aus Quadern, Zylindern, Flächen und Stäben gebaut; Rückgabe: Trefferfläche (Umriss) oder nichts ----------
    const hocker = (x, y) => { schat.push([x - .2, y - .2, x + .2, y + .2, .6]); zyl(x, y, 0, .2, .025, '#334155'); zyl(x, y, .025, .026, .575, '#94a3b8'); /* Fußteller, Säule (verchromt), Fußring, Sitz */
      frei([x - .16, y - .16, .3, x + .16, y + .16, .32], () => { const [cx, cy] = P(x, y, .3); c.strokeStyle = '#cbd5e1'; c.lineWidth = Math.max(1, .018 * k); c.beginPath(); c.ellipse(cx, cy, .15 * 1.2247 * k, .15 * .7071 * k, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(71,85,105,.7)'; c.lineWidth = Math.max(.6, .008 * k); c.beginPath(); c.ellipse(cx, cy + .01 * k, .15 * 1.2247 * k, .15 * .7071 * k, 0, .2, Math.PI - .2); c.stroke(); });
      zyl(x, y, .6, .17, .055, '#1f2937', '#2b3646'); };
    // Schranktüren auf einer Seite: Sockel (zurückgesetzt), Fugen, Lichtkante, Bügelgriffe aus Edelstahl
    const tueren = (E, w0, b, z1, z2, n, an) => auf(E, () => { const a = links(E, w0, b), bw = b / n * k, hh = (z2 - z1) * k; rr(a, Z(z1), b * k, z1 * k, 'rgba(15,23,42,.38)', 0);
      for (let i = 0; i < n; i++) { const lx = a + i * bw; c.strokeStyle = 'rgba(15,23,42,.38)'; c.lineWidth = 1; c.strokeRect(lx + 1.5, Z(z2) + 1.5, bw - 3, hh - 3);
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(lx + 2.5, Z(z1) - 2.5); c.lineTo(lx + 2.5, Z(z2) + 2.5); c.lineTo(lx + bw - 2.5, Z(z2) + 2.5); c.stroke();
        const gx = lx + bw / 2 - .1 * k, gy = Z(z2) + .08 * k; rr(gx, gy + .012 * k, .2 * k, .026 * k, 'rgba(15,23,42,.35)', 2); rr(gx, gy, .2 * k, .026 * k, '#9aa5b1', 2); rr(gx + .01 * k, gy + .003 * k, .18 * k, .008 * k, '#f1f5f9', 1); } }, an);
    // Wandgegenstand als flache Platte mit Schatten auf der Wand, Verlauf und Lichtkante (f = #rrggbb)
    const platte = (x, y, w, hh, f, r = 2) => { rr(x + .015 * k, y + .025 * k, w, hh, 'rgba(15,23,42,.2)', r); const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, ton(f, .1)); g.addColorStop(1, ton(f, -.1));
      c.fillStyle = g; L.rr(c, x, y, w, hh, Math.min(r, w / 2, hh / 2)); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + r, y + .6); c.lineTo(x + w - r, y + .6); c.stroke(); L.rr(c, x, y, w, hh, Math.min(r, w / 2, hh / 2)); }; /* Umriss bleibt als Pfad stehen (für einen Rand) */
    const OBJ = {
      markierung: o => { if (ICH) return markierungIch(o); const pts = [P(o.x, o.y, .004), P(o.x + o.dx, o.y, .004), P(o.x + o.dx, o.y + o.dy, .004), P(o.x, o.y + o.dy, .004)]; c.save(); pfad(pts); c.fillStyle = '#facc15'; c.fill(); c.clip(); c.strokeStyle = '#1f2937'; c.lineWidth = .07 * k;
        for (let t = -o.dy; t < o.dx; t += .2) { c.beginPath(); c.moveTo(...P(o.x + t, o.y, 0)); c.lineTo(...P(o.x + t + o.dy, o.y + o.dy, 0)); c.stroke(); } c.restore(); }, // Gefahrenbereich bzw. Fläche vor Löscheinrichtungen freihalten (liegt flach auf dem Boden, wird vor allen Körpern gezeichnet)
      pult: o => { const { x, y } = o, dx = 2.6, dy = .8, kq = quader(x + .06, y + .06, 0, dx - .12, dy - .12, .84, '#d9c7a7', { mat: 'holz' }), E = ebY(y + dy - .06); tueren(E, x + .06, dx - .12, .06, .8, 4, kq); quader(x, y, .84, dx, dy, .06, '#4b5563', { mat: 'glanz' });
        quader(x + .25, y + .2, .9, .42, .32, .02, '#1f2937', { mat: 'glanz' }); quader(x + .3, y + .12, .92, .32, .02, .24, '#475569'); quader(x + 1.5, y + .25, .9, .3, .22, .04, '#e2e8f0'); quader(x + 1.95, y + .3, .9, .06, .06, .12, '#2563eb', { mat: 'glanz' }); // Laptop (Bildschirm zur Lehrkraft), Papierstapel, Stiftebecher
        if (o.notaus !== false) auf(E, () => hot('notaus', rechteck(E, WAND.notaus((x + .45) * k, { z: .6 }))), kq); },
      tisch: o => { const { x, y } = o, w = 2.4, d = .8, art = Rm().tisch;
        if (art === 'C') { const kq = quader(x + .05, y + .05, 0, w - .1, d - .1, .84, '#cfd6dd'); tueren(ebY(y + d - .05), x + .05, w - .1, .06, .8, 3, kq); quader(x, y, .84, w, d, .06, '#4b5563', { mat: 'glanz' }); /* Keramik-Arbeitsplatte */
          const en = quader(x + .1, y + .03, .9, w - .2, .12, .1, '#a3acb7', { mat: 'stahl' }); auf(ebY(y + .15), () => [.85, 1.55].forEach(a => { rr((x + a) * k, Z(.98), .1 * k, .06 * k, '#f8fafc', 1); }), en); // Energiesäule mit Steckdosen
          [.5, 1.2, 1.9].forEach(a => { zyl(x + a, y + .09, 1, .028, .04, '#facc15'); linie3([x + a, y + .09, 1.045], [x + a + .08, y + .09, 1.045], .02, 1.5, '#ca8a04'); }); // Gashähne
          zyl(x + .8, y + .5, .9, .055, .12, '#bae6fd'); zyl(x + .8, y + .5, 1.02, .02, .06, '#e0f2fe'); zyl(x + 1.6, y + .45, .9, .045, .02, '#1e3a8a'); zyl(x + 1.6, y + .45, .92, .014, .14, '#9ca3af'); // Kolben, Gasbrenner
          hotP(o.key, umriss(x + .05, y, .86, w - .1, .3, .3), en); }
        else { schat.push([x + .05, y + .05, x + w - .05, y + d - .05, .84]); [[x + .05, y + .05], [x + w - .1, y + .05], [x + .05, y + d - .1], [x + w - .1, y + d - .1]].forEach(([a, b2]) => quader(a, b2, 0, .05, .05, .84, '#64748b', { mat: 'stahl', ohneSchatten: true })); quader(x + .1, y + .08, .25, w - .2, .04, .04, '#64748b', { mat: 'stahl' });
          quader(x, y, .84, w, d, .05, art === 'B' ? '#dde5d4' : '#e8decb', { mat: 'glanz' });
          if (art === 'P') { const nq = quader(x + .95, y + .04, .89, .5, .16, .16, '#334155'); auf(ebY(y + .2), () => ['#dc2626', '#2563eb', '#111827', '#facc15'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc((x + 1.04 + i * .11) * k, Z(.97), .025 * k, 0, 7); c.fill(); }), nq); // Kleinspannung am Tisch
            const ng = quader(x + .2, y + .32, .89, .34, .26, .14, '#e5e7eb'); auf(ebY(y + .58), () => { rr((x + .24) * k, Z(1.0), .14 * k, .06 * k, '#0f172a', 1); }, ng); quader(x + 1.7, y + .35, .89, .3, .2, .1, '#f59e0b'); } // Netzgerät, Messgerät
          else [.6, 1.8].forEach(a => { const mx = x + a, my = y + .35; quader(mx - .07, my - .06, .89, .14, .16, .03, '#1f2937'); quader(mx - .02, my - .06, .92, .04, .05, .22, '#e5e7eb'); quader(mx - .06, my + .01, 1.0, .12, .1, .015, '#111827'); zyl(mx, my + .05, 1.04, .018, .12, '#e5e7eb'); zyl(mx, my + .03, 1.16, .013, .05, '#111827'); }); } // Mikroskope
        [.45, 1.2, 1.95].forEach(a => hocker(x + a, y + d + .32)); },
      decke: o => { const cx = o.x + 1.2, cy = o.y + .4; [-.4, .4].forEach(d => linie3([cx + d, cy, 2.36], [cx + d, cy, HW], .025, 1.5, '#94a3b8'));
        const u = quader(cx - .55, cy - .17, 2.08, 1.1, .34, .28, '#cbd5e1', { mat: 'stahl' }); [1, -1].forEach(s => { const E = ebY(cy + s * .17, s); auf(E, () => { [-.35, -.15].forEach(a => rr(links(E, cx + a, .12), Z(2.27), .12 * k, .08 * k, '#f8fafc', 1)); rr(links(E, cx + .1, .1), Z(2.26), .1 * k, .07 * k, '#facc15', 2); c.fillStyle = '#22c55e'; c.beginPath(); c.arc(E.u(cx + .38), Z(2.22), .025 * k, 0, 7); c.fill(); }, u); });
        return umriss(cx - .55, cy - .17, 2.08, 1.1, .34, .28); }, // Versorgungseinheit an der Decke: Steckdosen, Gaskupplung, Kontrolllampe (von beiden Seiten)
      zeile: o => { const y0 = o.y, l = o.l, kq = quader(0, y0, 0, .6, l, .84, '#cfd6dd'); tueren(ebX(.6), y0, l, .06, .8, Math.round(l / .6), kq); quader(0, y0, .84, .64, l, .06, '#4b5563', { mat: 'glanz' });
        if (o.spuele) { const s = o.spuele; flaeche([[.1, s, .905], [.54, s, .905], [.54, s + .62, .905], [.1, s + .62, .905]], '#9aa5b1'); flaeche([[.14, s + .04, .906], [.5, s + .04, .906], [.5, s + .58, .906], [.14, s + .58, .906]], '#6b7785');
          frei([.03, s + .29, .91, .22, s + .33, 1.32], () => { c.strokeStyle = '#cbd5e1'; c.lineWidth = Math.max(2, .03 * k); c.lineCap = 'round'; c.beginPath(); c.moveTo(...P(.05, s + .31, .9)); c.lineTo(...P(.05, s + .31, 1.22)); c.quadraticCurveTo(...P(.05, s + .31, 1.32), ...P(.2, s + .31, 1.24)); c.stroke(); c.lineCap = 'butt'; });
          hotP('waschbecken', umriss(0, s - .05, .84, .62, .72, .45)); }
        if (o.auge) { const ya = o.spuele + .8; quader(.05, ya - .07, .9, .13, .14, .09, '#15803d', { mat: 'glanz' }); frei([.05, ya - .07, .99, .4, ya + .07, 1.12], () => { /* Zweistrahl-Augendusche: grüner Griff, zwei Brausen mit gelben Staubkappen, Schlauch */
            const a = P(.11, ya, .99), b = P(.36, ya, 1.06); c.strokeStyle = '#166534'; c.lineWidth = Math.max(2, .045 * k); c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#4ade80'; c.lineWidth = Math.max(.8, .012 * k); c.beginPath(); c.moveTo(a[0], a[1] - .015 * k); c.lineTo(b[0], b[1] - .015 * k); c.stroke(); c.lineCap = 'butt'; });
          zyl(.09, ya - .035, .99, .03, .035, '#facc15'); zyl(.09, ya + .035, .99, .03, .035, '#facc15'); hotP('augendusche', umriss(0, ya - .2, .85, .45, .4, .45)); } }, // Tisch-Augendusche mit gelben Schutzkappen
      waschtisch: o => { const y = o.y; quader(0, y, .72, .48, .6, .14, '#f8fafc', { mat: 'glanz' }); flaeche([[.08, y + .08, .861], [.42, y + .08, .861], [.42, y + .52, .861], [.08, y + .52, .861]], '#cbd5e1'); zyl(.22, y + .3, .3, .022, .42, '#cbd5e1');
        frei([.01, y + .28, .93, .19, y + .32, 1.02], () => { c.strokeStyle = '#94a3b8'; c.lineWidth = Math.max(2, .03 * k); c.lineCap = 'round'; c.beginPath(); c.moveTo(...P(.02, y + .3, 1.0)); c.lineTo(...P(.16, y + .3, 1.0)); c.lineTo(...P(.18, y + .3, .95)); c.stroke(); c.lineCap = 'butt'; }); return umriss(0, y - .05, .3, .5, .7, .75); },
      abzug: o => { const x = o.x, w = 1.6, d = .85, kq = quader(x, 0, 0, w, d - .05, .86, '#cfd6dd'); tueren(ebY(d - .05), x, w, .06, .8, 2, kq); quader(x, 0, .86, w, d, .05, '#4b5563');
        flaeche([[x + .08, 0, .91], [x + w - .08, 0, .91], [x + w - .08, 0, 2.05], [x + .08, 0, 2.05]], '#d3dae1'); quader(x, 0, .91, .08, d, 1.14, '#e2e8f0');
        zyl(x + .55, .35, .91, .075, .13, '#bae6fd'); zyl(x + .55, .35, 1.04, .025, .12, '#e0f2fe'); linie3([x + .9, .3, .91], [x + .9, .3, 1.5], .015, 1.5, '#64748b'); // Kolben und Stativ
        frei([x + .4, .25, 1.2, x + .72, .45, 2.04], () => { for (let i = 0; i < 5; i++) { const t = (zeit * .35 + i / 5) % 1, [px, py] = P(x + .55 + Math.sin(zeit + i * 2) * .08, .35, 1.2 + t * .8); c.fillStyle = `rgba(148,163,184,${.45 * (1 - t)})`; c.beginPath(); c.ellipse(px, py, (.04 + t * .1) * k, (.03 + t * .06) * k, 0, 0, 7); c.fill(); } }); // Dämpfe ziehen nach oben ab
        quader(x + w - .08, 0, .91, .08, d, 1.14, '#e2e8f0'); const kopf = quader(x, 0, 2.05, w, d, .32, '#e2e8f0');
        auf(ebY(d), () => { const lx = x * k; rr(lx + .12 * k, Z(2.31), .62 * k, .2 * k, '#334155', 3); txt('ABZUG', lx + .43 * k, Z(2.21), .08 * k, '#e2e8f0'); /* Bedienfeld: Anzeige Luftstrom, Licht, Lüftung */
          rr(lx + .86 * k, Z(2.3), .34 * k, .14 * k, '#0f172a', 2); txt('0,5 m/s', lx + 1.03 * k, Z(2.23), .05 * k, '#4ade80', 600); c.fillStyle = '#22c55e'; c.beginPath(); c.arc(lx + 1.36 * k, Z(2.26), .03 * k, 0, 7); c.fill(); c.fillStyle = 'rgba(74,222,128,.35)'; c.beginPath(); c.arc(lx + 1.36 * k, Z(2.26), .055 * k, 0, 7); c.fill();
          [1.36, 1.48].forEach((a, i) => rr(lx + a * k - .04 * k, Z(2.16), .08 * k, .05 * k, i ? '#facc15' : '#f8fafc', 1)); }, kopf);
        frei([x + .08, .02, 1.9, x + w - .08, .1, 2.04], () => { const g = c.createLinearGradient(0, Z(2.04), 0, Z(1.75)); g.addColorStop(0, 'rgba(255,255,240,.85)'); g.addColorStop(1, 'rgba(255,255,240,0)'); fl([P(x + .08, .02, 2.04), P(x + w - .08, .02, 2.04), P(x + w - .08, .02, 1.6), P(x + .08, .02, 1.6)], g); /* Innenbeleuchtung, Prallwand mit Absaugschlitzen */
          for (const zs of [1.05, 1.95]) { c.strokeStyle = 'rgba(71,85,105,.55)'; c.lineWidth = Math.max(1, .02 * k); c.beginPath(); c.moveTo(...P(x + .2, .02, zs)); c.lineTo(...P(x + w - .2, .02, zs)); c.stroke(); } });
        flaeche([[x + .08, d, 1.3], [x + w - .08, d, 1.3], [x + w - .08, d, 2.05], [x + .08, d, 2.05]], 'rgba(186,230,253,.3)', 'rgba(71,85,105,.6)'); // Frontschieber fast geschlossen: Rahmen, Griffleiste, Spiegelung
        linie3([x + .08, d, 1.3], [x + .08, d, 2.05], .03, 2, '#cbd5e1'); linie3([x + w - .08, d, 1.3], [x + w - .08, d, 2.05], .03, 2, '#cbd5e1'); linie3([x + .12, d, 1.3], [x + w - .12, d, 1.3], .05, 3, '#94a3b8'); linie3([x + .2, d + .02, 1.36], [x + w - .2, d + .02, 1.36], .03, 2, '#e2e8f0');
        linie3([x + .3, d, 1.5], [x + .6, d, 1.95], .02, 1, 'rgba(255,255,255,.6)'); linie3([x + .42, d, 1.45], [x + .62, d, 1.75], .012, 1, 'rgba(255,255,255,.45)'); quader(x + .55, .2, 2.37, .5, .4, HW - 2.37, '#cbd5e1', { mat: 'stahl' }); return umriss(x, 0, 0, w, d, HW); },
      schrank: o => { const { x, y } = o, b = o.b || 1.9, d = .55, hh = 1.95, n = Math.max(1, Math.round(b / .95)), kq = quader(x, y, 0, b, d, hh, o.glas ? '#e2e8f0' : '#d8c8ab', { mat: o.glas ? null : 'holz' }), E = ebY(y + d);
        auf(E, () => { for (let i = 0; i < n; i++) { const x0 = (x + i * b / n) * k, bw = b / n * k; c.strokeStyle = 'rgba(15,23,42,.3)'; c.lineWidth = 1; c.strokeRect(x0 + 2, Z(hh) + 2, bw - 4, hh * k - 4); c.beginPath(); c.moveTo(x0 + 2, Z(.85)); c.lineTo(x0 + bw - 2, Z(.85)); c.stroke();
          if (o.glas) { c.fillStyle = 'rgba(186,230,253,.4)'; c.fillRect(x0 + .06 * k, Z(hh - .06), bw - .12 * k, (hh - .95) * k); for (let j = 0; j < 3; j++) { const sy = Z(.95 + j * .33); rr(x0 + .06 * k, sy - .02 * k, bw - .12 * k, .02 * k, '#94a3b8', 0);
            for (let q = 0; q < 4; q++) rr(x0 + (.12 + q * .19) * k, sy - (.12 + ((i + j + q) % 3) * .04) * k, .1 * k, (.1 + ((i + j + q) % 3) * .04) * k, ['#f59e0b', '#60a5fa', '#a3e635', '#f472b6', '#94a3b8'][(i * 3 + j * 2 + q) % 5], 2); } }
          if (o.glas) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(1, .015 * k); c.beginPath(); c.moveTo(x0 + .15 * k, Z(1.2)); c.lineTo(x0 + .45 * k, Z(1.75)); c.moveTo(x0 + .3 * k, Z(1.1)); c.lineTo(x0 + .5 * k, Z(1.45)); c.stroke(); } /* Spiegelung im Glas */
          rr(x0 + bw - .1 * k, Z(1.1) + .01 * k, .035 * k, .2 * k, 'rgba(15,23,42,.3)', 1); rr(x0 + bw - .11 * k, Z(1.1), .035 * k, .2 * k, '#9aa5b1', 1); rr(x0 + bw - .105 * k, Z(1.1) + .01 * k, .01 * k, .18 * k, '#f1f5f9', 1); } }, kq); },
      gefahrstoffschrank: o => { const { x, y } = o, kq = quader(x, y, 0, 1, .6, 1.95, '#9ca3af', { mat: 'stahl' }); auf(ebY(y + .6), () => { [0, 1].forEach(i => { const lx = (x + .03 + i * .48) * k, g = c.createLinearGradient(lx, 0, lx + .46 * k, 0); g.addColorStop(0, '#fde047'); g.addColorStop(.5, '#f2c40f'); g.addColorStop(1, '#d4a50a'); c.fillStyle = g; L.rr(c, lx, Z(1.9), .46 * k, 1.84 * k, 2); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke();
            rr(lx + .03 * k, Z(.3), .4 * k, .14 * k, 'rgba(0,0,0,.18)', 1); c.strokeStyle = 'rgba(0,0,0,.3)'; c.beginPath(); for (let j = 0; j < 4; j++) { c.moveTo(lx + .06 * k, Z(.27) + j * .03 * k); c.lineTo(lx + .4 * k, Z(.27) + j * .03 * k); } c.stroke(); /* Zuluftgitter */
            rr((x + .42 + i * .1) * k, Z(1.05) + .01 * k, .03 * k, .16 * k, 'rgba(0,0,0,.25)', 1); rr((x + .415 + i * .1) * k, Z(1.05), .03 * k, .16 * k, '#374151', 1); });
          zeichen(c, 'warn', 'flamme', (x + .26) * k, Z(1.5), .24 * k); zeichen(c, 'verbot', 'flamme', (x + .74) * k, Z(1.5), .24 * k); rr((x + .12) * k, Z(1.2), .76 * k, .12 * k, '#fff', 2); txt('SICHERHEITSSCHRANK', (x + .5) * k, Z(1.14), .05 * k, '#111'); }, kq); // W021 und P003
        return umriss(x, y, 0, 1, .6, 1.95); },
      entsorgung: o => { const { x, y } = o; [['#f97316', 'S/L'], ['#2563eb', 'Org.'], ['#6b7280', 'SM']].forEach(([f, t], i) => { const bx = x + i * .25, kq = quader(bx, y, 0, .22, .3, .42, f, { mat: 'glanz' }); zyl(bx + .15, y + .08, .42, .035, .04, '#111827'); auf(ebY(y + .3), () => { rr((bx + .03) * k, Z(.32), .16 * k, .1 * k, '#fff', 1); txt(t, (bx + .11) * k, Z(.27), .045 * k, '#111'); }, kq); });
        return umriss(x, y, 0, .75, .3, .5); },
      loescher: o => { const { x, y } = o; quader(0, y - .04, .8, x - .085, .08, .05, '#475569'); const zp = zyl(x, y, .28, .085, .58, '#dc2626'); // hängt am Wandhalter
        dann(zp, () => { const [cx, cy] = P(x, y, .28); c.fillStyle = '#f8fafc'; c.fillRect(cx - .07 * k, cy - .5 * k, .14 * k, .16 * k); txt(o.co2 ? 'CO₂' : 'Schaum', cx, cy - .45 * k, (o.co2 ? .06 : .038) * k, '#111'); /* Etikett mit Brandklassen */
          ['A', 'B', 'C'].slice(o.co2 ? 1 : 0, o.co2 ? 2 : 3).forEach((t, i, l) => { const bx = cx + (i - (l.length - 1) / 2) * .04 * k; rr(bx - .017 * k, cy - .4 * k, .034 * k, .034 * k, '#334155', 1); txt(t, bx, cy - .383 * k, .026 * k, '#fff'); });
          c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(cx + .02 * k, cy - .54 * k, .015 * k, .45 * k); }); zyl(x, y, .86, .034, .06, '#1f2937');
        if (!o.co2) frei([x - .06, y - .06, .9, x + .02, y + .02, .98], () => { const [mx, my] = P(x - .03, y - .03, .93), r = .032 * k; c.fillStyle = '#475569'; c.beginPath(); c.arc(mx, my, r * 1.25, 0, 7); c.fill(); c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(mx, my, r, 0, 7); c.fill(); /* Manometer: grüner Bereich, Zeiger */
          c.strokeStyle = '#16a34a'; c.lineWidth = Math.max(1, r * .35); c.beginPath(); c.arc(mx, my, r * .7, -2.2, -1.0); c.stroke(); c.strokeStyle = '#111'; c.lineWidth = Math.max(.6, r * .15); c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(-1.5) * r * .8, my + Math.sin(-1.5) * r * .8); c.stroke(); });
        linie3([x, y, .94], [x + .1, y + .06, .97], .02, 1.5, '#111827'); linie3([x - .01, y, .91], [x + .09, y + .07, .9], .015, 1.2, '#374151'); // Griff mit Auslösehebel
        frei([x + .085, y - .05, .4, x + .2, y + .2, .92], () => { if (o.co2) { linie(P(x + .03, y + .07, .9), P(x + .1, y + .14, .62), Math.max(1.5, .018 * k), '#111827'); fl([P(x + .08, y + .12, .64), P(x + .13, y + .17, .64), P(x + .14, y + .19, .42), P(x + .05, y + .1, .42)], '#1f2937'); } // CO₂-Schneerohr
          else { c.strokeStyle = '#111827'; c.lineWidth = Math.max(1.5, .018 * k); c.beginPath(); c.moveTo(...P(x + .03, y + .06, .88)); c.quadraticCurveTo(...P(x + .16, y + .16, .6), ...P(x + .1, y + .12, .4)); c.stroke(); } });
        return umriss(x - .14, y - .14, .26, .34, .34, .82); },
      sand: o => { const { x, y } = o, zp = zyl(x, y, 0, .2, .4, '#dc2626'); dann(zp, () => { const [cx, cy] = P(x, y, .37); c.fillStyle = '#e3c78f'; c.beginPath(); c.ellipse(cx, cy, .2 * 1.2247 * k * .9, .2 * .7071 * k * .9, 0, 0, 7); c.fill();
          const [bx, by] = P(x, y, 0); c.fillStyle = '#fff'; c.fillRect(bx - .16 * k, by - .25 * k, .32 * k, .09 * k); txt('LÖSCHSAND', bx, by - .205 * k, .045 * k, '#b91c1c'); });
        linie3([x + .04, y - .02, .4], [x + .14, y - .1, .78], .025, 2, '#92400e'); return umriss(x - .2, y - .2, 0, .4, .4, .45); }, // Eimer mit Schaufel
      aquarium: o => { const { x, y } = o, s = nahY > 0 ? 1 : -1, yf = s > 0 ? y + .45 : y + .05, E = ebY(yf, s); quader(x, y, 0, 1.4, .5, .75, '#8b6b4a', { mat: 'holz' });
        frei([x + .05, y + .05, .75, x + 1.35, y + .45, 1.25], () => { fl(umriss(x + .05, y + .05, .75, 1.3, .4, .5), 'rgba(14,116,144,.55)'); // Wasser, davor die Scheibe zum Betrachter
          if (E.sicht) male(E, () => { rr(links(E, x + .05, 1.3), Z(.83), 1.3 * k, .08 * k, '#d6c29a', 0); for (let i = 0; i < 6; i++) { const px = E.u(x + .15 + i * .21), sw = Math.sin(zeit * 1.5 + i) * .03 * k; c.strokeStyle = '#16a34a'; c.lineWidth = Math.max(1.5, .02 * k); c.beginPath(); c.moveTo(px, Z(.83)); c.quadraticCurveTo(px + sw, Z(1.0), px + sw * 2, Z(1.1 + (i % 2) * .08)); c.stroke(); }
            for (let i = 0; i < 3; i++) { const ph = zeit * (.3 + i * .1) + i * 2, fx = E.u(x + .7 + Math.sin(ph) * .5), fy = Z(.95 + i * .09), dir = (Math.cos(ph) >= 0 ? 1 : -1) * s; c.fillStyle = ['#f97316', '#facc15', '#ef4444'][i]; c.beginPath(); c.ellipse(fx, fy, .05 * k, .025 * k, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(fx - dir * .04 * k, fy); c.lineTo(fx - dir * .08 * k, fy - .025 * k); c.lineTo(fx - dir * .08 * k, fy + .025 * k); c.fill(); }
            c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 4; i++) { const t = (zeit * .5 + i / 4) % 1; c.beginPath(); c.arc(E.u(x + 1.2), Z(.85 + t * .38), .012 * k, 0, 7); c.fill(); } });
          fl([P(x + .05, yf, .75), P(x + 1.35, yf, .75), P(x + 1.35, yf, 1.25), P(x + .05, yf, 1.25)], 'rgba(186,230,253,.18)', 'rgba(15,23,42,.35)'); }).anim = true; /* bewegt sich: Bild nicht zwischenspeichern */
        quader(x + .03, y + .03, 1.25, 1.34, .44, .05, '#1f2937'); return umriss(x, y, 0, 1.4, .5, 1.3); },
      pflanze: o => { zyl(o.x + .2, o.y + .2, 0, .17, .35, '#b45309'); frei([o.x, o.y, .35, o.x + .4, o.y + .4, 1.1], () => { const [cx, cy] = P(o.x + .2, o.y + .2, .35); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35 + Math.sin(zeit + i) * .03; c.fillStyle = i % 2 ? '#15803d' : '#22c55e'; c.beginPath(); c.ellipse(cx + Math.cos(a) * .25 * k, cy + Math.sin(a) * .35 * k, .07 * k, .2 * k, a + Math.PI / 2, 0, 7); c.fill(); } }); },
      werkbank: o => { const { x, y } = o, w = 1.6, d = .75; schat.push([x + .05, y + .05, x + w - .05, y + d - .05, .86]); quader(x + .08, y + .06, 0, .08, d - .12, .78, '#a37a4c', { mat: 'holz', ohneSchatten: true }); quader(x + .16, y + .12, .14, w - .32, d - .24, .04, '#a37a4c', { mat: 'holz' }); quader(x + w - .16, y + .06, 0, .08, d - .12, .78, '#a37a4c', { mat: 'holz', ohneSchatten: true });
        quader(x, y, .78, w, d, .08, '#ddb27a', { mat: 'holz' }); [.3, 1.18].forEach((a, i) => { const sx = x + a; quader(sx, y + d - .24, .86, .14, .2, .09, '#3f5f8a', { mat: 'glanz' }); quader(sx, y + d - .26, .95, .14, .04, .07, '#334155', { mat: 'stahl' }); quader(sx, y + d - .04, .9, .14, .04, .12, '#334155', { mat: 'stahl' }); // Parallelschraubstock
          linie3([sx + .07, y + d, .93], [sx + .07, y + d + .14, .93], .02, 1.5, '#cbd5e1'); linie3([sx - .02, y + d + .14, .93], [sx + .16, y + d + .14, .93], .02, 1.5, '#cbd5e1'); if (i === 0) quader(sx + .02, y + d - .2, .95, .1, .14, .14, '#e6c08f'); });
        quader(x + .6, y + .25, .86, .35, .03, .015, '#6b7280'); return umriss(x, y, 0, w, d + .15, 1.1); }, // Feile auf der Bank
      bohrmaschine: o => { const { x, y } = o; const us = quader(x, y, 0, .6, .5, .8, '#64748b'); tueren(ebY(y + .5), x, .6, .05, .78, 1, us); quader(x + .1, y + .05, .8, .4, .35, .04, '#3f5f4a', { mat: 'glanz' }); zyl(x + .3, y + .12, .84, .035, .78, '#cbd5e1'); quader(x + .15, y + .2, 1.12, .3, .25, .04, '#3f5f4a', { mat: 'glanz' });
        quader(x + .17, y + .27, 1.16, .18, .1, .06, '#475569', { mat: 'stahl' }); const kopf = quader(x + .12, y + .02, 1.62, .36, .38, .26, '#46624f', { mat: 'glanz' }); quader(x + .14, y + .04, 1.88, .32, .3, .07, '#527a5e', { mat: 'glanz' }); zyl(x + .3, y + .32, 1.42, .03, .2, '#9ca3af');
        frei([x + .22, y + .24, 1.3, x + .38, y + .4, 1.6], () => { const [cx, cy] = P(x + .3, y + .32, 1.3), rx = .08 * 1.2247 * k, ry = .08 * .7071 * k, top = cy - .26 * k; /* Bohrfutterschutz: klarer Schirm mit rotem Ring */
          c.fillStyle = 'rgba(219,234,254,.35)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, top); c.ellipse(cx, top, rx, ry, 0, Math.PI, 2 * Math.PI); c.closePath(); c.fill(); c.strokeStyle = 'rgba(100,116,139,.7)'; c.lineWidth = 1; c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(cx + rx * .5, top + ry); c.lineTo(cx + rx * .5, cy - ry * .2); c.stroke();
          c.fillStyle = '#b91c1c'; c.beginPath(); c.ellipse(cx, top, rx * 1.06, ry * 1.06, 0, 0, 7); c.fill(); c.fillStyle = '#ef4444'; c.fillRect(cx - rx * 1.06, top - .04 * k, rx * 2.12, .04 * k); c.beginPath(); c.ellipse(cx, top - .04 * k, rx * 1.06, ry * 1.06, 0, 0, 7); c.fill(); });
        [0, 2.1, 4.2].forEach(a => linie3([x + .48, y + .25, 1.72], [x + .48 + Math.cos(a) * .2, y + .25 + Math.sin(a) * .12, 1.72 - Math.sin(a) * .12], .018, 1.5, '#d1d5db')); /* Vorschubhebel mit drei Armen */
        auf(ebY(y + .4), () => { const nx = (x + .2) * k, ny = Z(1.76), s = .1 * k; rr(nx - s / 2, ny - s / 2, s, s, '#facc15', 2); c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(nx, ny, s * .34, 0, 7); c.fill(); }, kopf); return umriss(x, y, 0, .6, .5, 1.9); }, // Ständerbohrmaschine mit Not-Aus am Kopf
      schleifer: o => { const { x, y } = o; const us = quader(x, y, 0, .55, .45, .8, '#64748b'); tueren(ebY(y + .45), x, .55, .05, .78, 1, us); const m = quader(x + .05, y + .05, .8, .45, .35, .3, '#2f6f4f', { mat: 'glanz' });
        auf(ebY(y + .4), () => { const sx = (x + .2) * k, sy = Z(1.0), r = .14 * k; c.fillStyle = '#1f4d38'; c.beginPath(); c.arc(sx, sy, r * 1.12, 0, 7); c.fill(); const sg = c.createRadialGradient(sx - r * .3, sy - r * .3, r * .1, sx, sy, r); sg.addColorStop(0, '#d6a77a'); sg.addColorStop(1, '#8a5a3a'); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, r, Math.PI, 0); c.fill(); /* Schleifteller oben frei, unten Schutzhaube */
          c.fillStyle = '#2f6f4f'; c.beginPath(); c.arc(sx, sy, r * 1.12, 0, Math.PI); c.fill(); c.fillStyle = '#4b5563'; c.beginPath(); c.arc(sx, sy, r * .12, 0, 7); c.fill();
          rr(sx + .2 * k, sy - .02 * k, .1 * k, .08 * k, '#facc15', 2); c.fillStyle = '#b91c1c'; c.beginPath(); c.arc(sx + .25 * k, sy + .02 * k, .025 * k, 0, 7); c.fill(); }, m);
        quader(x + .02, y + .4, .9, .3, .12, .03, '#94a3b8', { mat: 'stahl' }); linie3([x + .4, y + .1, 1.1], [x + .27, .02, 1.3], .06, 2, '#9ca3af'); }, // Tellerschleifmaschine mit Auflagetisch, Absaugschlauch
      kreissaege: o => { const { x, y } = o; quader(x, y, 0, 1.2, .8, .82, '#475569'); quader(x - .1, y - .05, .82, 1.4, .9, .05, '#a8b0ba', { mat: 'stahl' }); linie3([x + .55, y + .05, .872], [x + .55, y + .8, .872], .012, 1, '#1f2937');
        quader(x + .5, y + .22, .88, .1, .4, .14, '#dc2626'); quader(x + .9, y - .05, .87, .06, .9, .07, '#64748b'); return umriss(x - .1, y - .05, 0, 1.4, .9, 1.05); }, // Spaltkeil mit roter Schutzhaube, Parallelanschlag
      entstauber: o => { const { x, y } = o; frei([9.65, y + .56, 0, x + .25, 1.55, .32], () => { c.strokeStyle = '#6b7280'; c.lineWidth = Math.max(2, .07 * k); c.beginPath(); c.moveTo(...P(x + .1, y + .5, .3)); c.quadraticCurveTo(...P(x - .2, 1.6, .05), ...P(9.65, 1.95, .3)); c.stroke(); }); // Schlauch zur Säge
        quader(x, y, 0, .6, .55, .85, '#15803d', { mat: 'glanz' }); zyl(x + .3, y + .27, .85, .22, .5, '#e5e7eb', '#f8fafc'); return umriss(x, y, 0, .6, .55, 1.4); }, // mobiler Entstauber mit Filtersack
      glasX: o => { frei([o.x, 0, 0, o.x, o.bis, HW], () => { const E = ebX(o.x, nahX > 0 ? 1 : -1); if (E.sicht) male(E, () => { const a = links(E, 0, o.bis); glas(a, a + o.bis * k); }); }); }, // Glaswände: von beiden Seiten zu sehen
      glasY: o => { frei([o.x, o.y, 0, B, o.y, HW], () => { const s = nahY > 0 ? 1 : -1, E = ebY(o.y, s); if (!E.sicht) return;
          male(E, () => { const tx = E.u(o.tuer), a = links(E, o.x, B - o.x); let rn = null; glas(a, tx - .5 * k); glas(tx + .5 * k, a + (B - o.x) * k); rr(tx - .52 * k, Z(2.12), 1.04 * k, 2.12 * k, '#94a3b8', 2); c.fillStyle = 'rgba(191,219,254,.5)'; c.fillRect(tx - .45 * k, Z(2.06), .9 * k, 2.0 * k); rr(E.u(o.tuer + .37) - .07 * k, Z(1.08), .14 * k, .035 * k, '#e5e7eb', 2);
            if (s > 0) { zeichen(c, 'gebot', 'brille', tx - .15 * k, Z(1.6), .24 * k); zeichen(c, 'gebot', 'gehoer', tx + .15 * k, Z(1.6), .24 * k); rr(tx - .3 * k, Z(1.38), .6 * k, .12 * k, '#fff', 2); txt('Maschinenraum', tx, Z(1.32), .06 * k, '#111'); rn = WAND.notaus(E.u(o.na), {}); } /* Schilder und Not-Aus hängen außen, auf der Seite der Werkbänke */
            else [-.15, .15].forEach(d => { c.fillStyle = 'rgba(100,116,139,.55)'; c.beginPath(); c.arc(tx + d * k, Z(1.6), .12 * k, 0, 7); c.fill(); });
            hot('maschinenraum', rechteck(E, [tx - .5 * k, Z(2.12), k, 2.12 * k])); if (rn) hot('notaus', rechteck(E, rn)); }); }); }
    };
    const glas = (a, b2) => { if (b2 <= a) return; c.fillStyle = 'rgba(191,219,254,.2)'; c.fillRect(a, Z(HW), b2 - a, HW * k); rr(a, Z(.12), b2 - a, .12 * k, '#a8b0ba', 0); rr(a, Z(HW), b2 - a, .07 * k, '#cbd5e1', 0); // Glaswand mit Pfosten
      const n = Math.max(1, Math.round((b2 - a) / (1.2 * k))); for (let i = 0; i <= n; i++) rr(a + i * (b2 - a) / n - .03 * k, Z(HW), .06 * k, HW * k, '#cbd5e1', 0);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1, .02 * k); for (let i = 0; i < n; i++) { const x0 = a + (i + .3) * (b2 - a) / n; c.beginPath(); c.moveTo(x0, Z(1.4)); c.lineTo(x0 + .25 * k, Z(2.0)); c.stroke(); } };
    const kasten = (x0, y0, z0, x1, y1, z1, fy, fx, fo) => { const ya = nahY > 0 ? y1 : y0, xa = nahX > 0 ? x1 : x0; // Quader ohne Kantenlinien (Wände, Sockel): die zum Betrachter zeigende y-Seite, x-Seite und die Oberseite
      fl([P(x0, ya, z0), P(x1, ya, z0), P(x1, ya, z1), P(x0, ya, z1)], fy); fl([P(xa, y0, z0), P(xa, y1, z0), P(xa, y1, z1), P(xa, y0, z1)], fx); fl([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], fo); };
    // ---------- Bodenbelag: Linoleum mit Bahnen und feiner Sprenkelung bzw. Fliesen (Werkraum) ----------
    const SPRENKEL = Array.from({ length: 1600 }, (_, i) => { const r = q => { const s = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return s - Math.floor(s); }; return [r(1), r(2), r(3) > .5, .6 + r(4) * .8]; });
    const bodenbelag = R0 => { const f = R0.boden, fl2 = R0.belag === 'fliesen', d = Math.max(1, .016 * k);
      c.save(); pfad([P(0, 0), P(B, 0), P(B, T), P(0, T)]); c.clip();
      const dunkel = ton(f, -.3), licht = ton(f, .32); for (const [u, w, hl, gr] of SPRENKEL) { const [px, py] = P(u * B, w * T); c.fillStyle = hl ? licht : dunkel; c.fillRect(px, py, d * gr, d * gr * .6); }
      c.strokeStyle = fl2 ? 'rgba(15,23,42,.16)' : 'rgba(15,23,42,.07)'; c.lineWidth = Math.max(.6, (fl2 ? .012 : .008) * k); c.beginPath(); const st = fl2 ? .5 : 2;
      for (let i = st; i < B - .01; i += st) { c.moveTo(...P(i, 0)); c.lineTo(...P(i, T)); } if (fl2) for (let j = st; j < T - .01; j += st) { c.moveTo(...P(0, j)); c.lineTo(...P(B, j)); } c.stroke(); /* Fugen bzw. Nähte der Bahnen */
      if (fl2) { c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); for (let i = st; i < B - .01; i += st) { c.moveTo(...P(i + .015, 0)); c.lineTo(...P(i + .015, T)); } c.stroke(); }
      c.restore(); };
    // =====================================================================
    // Ich-Ansicht („Im Raum stehen“): echte Zentralperspektive aus Augenhöhe. Dieselben Körper wie im Schrägbild, aber
    // – Punkte werden von der Kamera aus projiziert (Pp); Flächen werden an einer Ebene knapp vor der Kamera abgeschnitten (nichts hinter der Kamera wird gezeichnet),
    // – Wände und Bilder auf Körperseiten werden einmal flach gemalt (Hilfsfläche) und dann perspektivisch auf ihre Fläche im Raum gelegt (in kleine Dreiecke zerlegt),
    // – die Reihenfolge ergibt sich aus der Lage der Kamera zu den Trennebenen zwischen den Körpern.
    // =====================================================================
    const kamera = (W, H) => { const ca = Math.cos(cam.a), sa = Math.sin(cam.a), cp = Math.cos(cam.p), sp = Math.sin(cam.p); FW = [ca * cp, sa * cp, sp]; RT = [-sa, ca, 0]; UP = [-ca * sp, -sa * sp, cp]; W0 = W; H0 = H; F = W / 2 / Math.tan(fov / 2); };
    const tief = (x, y, z) => (x - cam.x) * FW[0] + (y - cam.y) * FW[1] + (z - cam.z) * FW[2]; // Abstand vor der Kamera (in Blickrichtung)
    const Pp = (x, y, z = 0) => { const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, t = Math.max(NAH * .5, dx * FW[0] + dy * FW[1] + dz * FW[2]); return [W0 / 2 + F * (dx * RT[0] + dy * RT[1]) / t, H0 / 2 - F * (dx * UP[0] + dy * UP[1] + dz * UP[2]) / t]; };
    const schneide = pts => { const r = []; // Vieleck im Raum an der Schnittebene vor der Kamera abschneiden (weitere Werte je Punkt, z. B. Bildkoordinaten, werden mit umgerechnet)
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ta = tief(a[0], a[1], a[2]) - NAH, tb = tief(b[0], b[1], b[2]) - NAH;
        if (ta >= 0) r.push(a); if ((ta >= 0) !== (tb >= 0)) { const s = ta / (ta - tb); r.push(a.map((w, j) => w + (b[j] - w) * s)); } } return r.length > 2 ? r : null; };
    const proj = pts => { const q = schneide(pts); return q && q.map(p => Pp(p[0], p[1], p[2])); };
    const flIch = (pts, f, rand) => { const q = proj(pts); if (q) fl(q, f, rand); };
    const vorn = pts => pts.every(p => tief(p[0], p[1], p[2]) >= NAH);
    const linieIch = (a, b2, wM, wMin, f) => { let ta = tief(...a) - NAH, tb = tief(...b2) - NAH; if (ta < 0 && tb < 0) return; let p = a, q = b2;
      if (ta < 0) p = a.map((w, j) => w + (b2[j] - w) * ta / (ta - tb)); else if (tb < 0) q = b2.map((w, j) => w + (a[j] - w) * tb / (tb - ta));
      const m = tief((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); linie(Pp(...p), Pp(...q), Math.max(wMin, wM * F / Math.max(.2, m)), f); };
    const umrissIch = (x, y, zz, dx, dy, dz) => { const e = [[x, y, zz], [x + dx, y, zz], [x + dx, y + dy, zz], [x, y + dy, zz]], k8 = e.concat(e.map(p => [p[0], p[1], zz + dz])), t = k8.map(p => tief(...p) - NAH), pts = [];
      k8.forEach((p, i) => { if (t[i] >= 0) pts.push(Pp(...p)); });
      if (pts.length < 8) [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => { if ((t[i] >= 0) !== (t[j] >= 0)) { const s = t[i] / (t[i] - t[j]); pts.push(Pp(...k8[i].map((w, n) => w + (k8[j][n] - w) * s))); } });
      return pts.length > 2 ? huelle(pts) : null; };
    const quaderIch = (x, y, zz, x1, y1, z1, dx, dy, dz, f, mat, r) => { // nur die Seiten, die der Kamera zugewandt sind (Licht wie im Schrägbild: Fensterseite x = B hell)
      const sx = cam.x > x1 ? 1 : cam.x < x ? -1 : 0, sy = cam.y > y1 ? 1 : cam.y < y ? -1 : 0, oben = cam.z > z1;
      const sei = (q, t) => { if (vorn(q)) seite(q.map(p => Pp(...p)), f, t, dz, mat, r); else flIch(q, ton(f, t), r); };
      if (sy) { const ya = sy > 0 ? y1 : y; sei([[x, ya, zz], [x1, ya, zz], [x1, ya, z1], [x, ya, z1]], sy > 0 ? -.15 : -.11); }
      if (sx) { const xa = sx > 0 ? x1 : x; sei([[xa, y, zz], [xa, y1, zz], [xa, y1, z1], [xa, y, z1]], sx > 0 ? -.04 : -.24); }
      if (cam.z < zz) flIch([[x, y, zz], [x1, y, zz], [x1, y1, zz], [x, y1, zz]], ton(f, -.3), r); // Unterseite (z. B. Abzugshaube, Deckenversorgung)
      if (!oben) return; const D3 = [[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]];
      if (!vorn(D3)) { flIch(D3, ton(f, .13), r); return; }
      const D = D3.map(p => Pp(...p)); pfad(D);
      if (dx > .15 || dy > .15) { const a = Pp(x, (y + y1) / 2, z1), b = Pp(x1, (y + y1) / 2, z1), g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, ton(f, .06)); if (mat === 'stahl' || mat === 'glanz') { g.addColorStop(.45, ton(f, .14)); g.addColorStop(.55, ton(f, .3)); g.addColorStop(.65, ton(f, .14)); } g.addColorStop(1, ton(f, .2)); c.fillStyle = g; }
      else c.fillStyle = ton(f, .13); c.fill();
      if (mat === 'holz' && (dx > .3 || dy > .3)) { c.save(); c.clip(); c.strokeStyle = 'rgba(110,66,26,.16)'; c.lineWidth = Math.max(.6, .007 * k); c.beginPath(); const lx = dx >= dy, n = Math.min(14, Math.round((lx ? dy : dx) / .06));
        for (let i = 1; i < n; i++) { const u = i / n; const a = lx ? Pp(x, y + dy * u, z1) : Pp(x + dx * u, y, z1), b = lx ? Pp(x1, y + dy * u, z1) : Pp(x + dx * u, y1, z1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke(); c.restore(); }
      if (r) { pfad(D); c.strokeStyle = r; c.lineWidth = 1; c.stroke(); }
      if (dz > .02 && k > 20 && (sx || sy)) { c.strokeStyle = mat === 'stahl' || mat === 'glanz' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.3)'; c.lineWidth = Math.max(1, .012 * k); c.beginPath(); /* Lichtkante an den zugewandten Oberkanten */
        if (sy) { const ya = sy > 0 ? y1 : y; c.moveTo(...Pp(x, ya, z1)); c.lineTo(...Pp(x1, ya, z1)); } if (sx) { const xa = sx > 0 ? x1 : x; c.moveTo(...Pp(xa, y, z1)); c.lineTo(...Pp(xa, y1, z1)); } c.stroke(); } };
    const zylIch = (x, y, zz, r, hh, f, oben) => { const N = 20, u = [], o = []; for (let i = 0; i < N; i++) { const w = i / N * 2 * Math.PI, px = x + r * Math.cos(w), py = y + r * Math.sin(w); u.push(Pp(px, py, zz)); o.push(Pp(px, py, zz + hh)); }
      const hu = huelle(u.concat(o)); let l = 1e9, rr2 = -1e9; for (const p of hu) { l = Math.min(l, p[0]); rr2 = Math.max(rr2, p[0]); } // Umriss des Zylinders, Verlauf quer dazu (rund, Glanzlicht zur Fensterseite)
      const g = c.createLinearGradient(l, 0, rr2, 0); g.addColorStop(0, ton(f, -.34)); g.addColorStop(.18, ton(f, -.16)); g.addColorStop(.58, ton(f, .1)); g.addColorStop(.7, ton(f, .32)); g.addColorStop(.8, ton(f, .1)); g.addColorStop(1, ton(f, -.14));
      pfad(hu); c.fillStyle = g; c.fill();
      if (cam.z > zz + hh) { pfad(o); c.fillStyle = oben || ton(f, .2); c.fill(); if (rr2 - l > 8) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1; c.stroke(); } }
      else if (cam.z < zz) { pfad(u); c.fillStyle = ton(f, -.3); c.fill(); } };
    // Bild auf einer Fläche im Raum: Hilfsfläche (Textur) in Dreiecke zerlegt, jedes Dreieck mit eigener Verzerrung (fein genug, dass die Perspektive stimmt)
    const dreieck = (bild, a, b, cc, ta, tb, tc) => { const du1 = tb[0] - ta[0], dv1 = tb[1] - ta[1], du2 = tc[0] - ta[0], dv2 = tc[1] - ta[1], det = du1 * dv2 - du2 * dv1; if (Math.abs(det) < 1e-9) return;
      const dx1 = b[0] - a[0], dy1 = b[1] - a[1], dx2 = cc[0] - a[0], dy2 = cc[1] - a[1], m11 = (dx1 * dv2 - dx2 * dv1) / det, m12 = (dy1 * dv2 - dy2 * dv1) / det, m21 = (dx2 * du1 - dx1 * du2) / det, m22 = (dy2 * du1 - dy1 * du2) / det;
      const P3 = [a, b, cc], sg = Math.sign((b[0] - a[0]) * (cc[1] - a[1]) - (b[1] - a[1]) * (cc[0] - a[0])) || 1, nrm = P3.map((p, i) => { const q = P3[(i + 1) % 3], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * sg, -(q[0] - p[0]) / l * sg]; });
      c.save(); c.beginPath(); P3.forEach((p, i) => { const n1 = nrm[(i + 2) % 3], n2 = nrm[i], f = .6 / Math.max(.25, 1 + n1[0] * n2[0] + n1[1] * n2[1]), q = [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.clip(); /* jede Kante 0,6 px nach außen: keine Fugen */
      c.transform(m11, m12, m21, m22, a[0] - m11 * ta[0] - m21 * ta[1], a[1] - m12 * ta[0] - m22 * ta[1]);
      const rd = Math.ceil(3 + 3 / Math.max(.05, Math.sqrt(Math.abs(m11 * m22 - m12 * m21)))); /* Rand des Bildausschnitts: breiter als die Überlappung, sonst schimmern Fugen durch */
      const u0 = Math.max(0, Math.floor(Math.min(ta[0], tb[0], tc[0])) - rd), v0 = Math.max(0, Math.floor(Math.min(ta[1], tb[1], tc[1])) - rd), u1 = Math.min(bild.width, Math.ceil(Math.max(ta[0], tb[0], tc[0])) + rd), v1 = Math.min(bild.height, Math.ceil(Math.max(ta[1], tb[1], tc[1])) + rd);
      if (u1 > u0 && v1 > v0) c.drawImage(bild, u0, v0, u1 - u0, v1 - v0, u0, v0, u1 - u0, v1 - v0); c.restore(); };
    const texFlaeche = (bild, wp, s0, s1, t0, t1, n = 0) => { const Qd = [[s0, t0], [s1, t0], [s1, t1], [s0, t1]], w = Qd.map(([s, t]) => wp(s, t)), d = w.map(p => tief(p[0], p[1], p[2]));
      if (d.every(x => x < NAH)) return; const ganz = d.every(x => x >= NAH), sp = ganz && w.map(p => Pp(p[0], p[1], p[2]));
      if (ganz && (sp.every(p => p[0] < 0) || sp.every(p => p[0] > W0) || sp.every(p => p[1] < 0) || sp.every(p => p[1] > H0))) return; // außerhalb des Bildes
      const gr = ganz ? Math.max(Math.hypot(sp[0][0] - sp[2][0], sp[0][1] - sp[2][1]), Math.hypot(sp[1][0] - sp[3][0], sp[1][1] - sp[3][1])) : 1e9;
      if (n < 14 && (!ganz || (gr > 16 && gr * (Math.max(...d) / Math.min(...d) - 1) > (grob ? 10 : 3)))) { const ds = Math.abs(d[1] - d[0]) + Math.abs(d[2] - d[3]), dt = Math.abs(d[3] - d[0]) + Math.abs(d[2] - d[1]); // weiter teilen, solange die Verzerrung sichtbar wäre
        if (ds >= dt) { const m = (s0 + s1) / 2; texFlaeche(bild, wp, s0, m, t0, t1, n + 1); texFlaeche(bild, wp, m, s1, t0, t1, n + 1); } else { const m = (t0 + t1) / 2; texFlaeche(bild, wp, s0, s1, t0, m, n + 1); texFlaeche(bild, wp, s0, s1, m, t1, n + 1); } return; }
      const uv = Qd.map(([s, t]) => [s * bild.width, t * bild.height]);
      if (ganz) { dreieck(bild, sp[0], sp[1], sp[2], uv[0], uv[1], uv[2]); dreieck(bild, sp[0], sp[2], sp[3], uv[0], uv[2], uv[3]); return; }
      const poly = schneide(w.map((p, i) => [p[0], p[1], p[2], uv[i][0], uv[i][1]])); if (!poly) return; const pp = poly.map(p => Pp(p[0], p[1], p[2]));
      for (let i = 1; i < poly.length - 1; i++) dreieck(bild, pp[0], pp[i], pp[i + 1], poly[0].slice(3), poly[i].slice(3), poly[i + 1].slice(3)); };
    const baueTex = (E, fn, u0, u1, za, zb, kt) => { const t = document.createElement('canvas'); t.width = Math.max(2, Math.ceil((u1 - u0) * kt)); t.height = Math.max(2, Math.ceil((zb - za) * kt));
      const ct = t.getContext('2d'), alt = [c, k, rec], hits = []; ct.setTransform(t.width / (u1 - u0) / kt, 0, 0, t.height / (zb - za) / kt, 0, 0); ct.translate(-u0 * kt, zb * kt); c = ct; k = kt; rec = hits;
      try { fn(); } finally { [c, k, rec] = alt; } return { cv: t, u0, u1, za, zb, hits }; };
    const zeigeTex = (e, E) => texFlaeche(e.cv, (s, t) => { const u = e.u0 + s * (e.u1 - e.u0); return [E.x0 + E.dx * u, E.y0 + E.dy * u, e.zb - t * (e.zb - e.za)]; }, 0, 1, 0, 1);
    const maleIch = (E, fn) => { const p = aktPrim; if (!p) return; const a = p.a, us = [[a[0], a[1]], [a[3], a[1]], [a[0], a[4]], [a[3], a[4]]].map(([X, Y]) => (X - E.x0) * E.dx + (Y - E.y0) * E.dy); // Bereich: Platz des Körpers auf dieser Ebene
      const u0 = Math.min(...us) - .1, u1 = Math.max(...us) + .1, za = Math.max(0, a[2] - .1), zb = Math.min(HW, a[5] + .1), key = raumK + '|' + hell + '|' + malKey + '|' + (malN++) + '|' + E.x0 + ',' + E.y0 + ',' + E.dx + ',' + E.dy;
      let e = !p.anim && TEX.get(key); if (!e) { e = baueTex(E, fn, u0, u1, za, zb, Math.min(KT, 1400 / Math.max(u1 - u0, zb - za))); if (!p.anim) TEX.set(key, e); }
      zeigeTex(e, E); for (const [ky, w3] of e.hits) hot(ky, { w3 }); };
    // Ausdehnung der Wandgegenstände (m): links/rechts der Stelle an der Wand, Höhe unten/oben – nur diese Ausschnitte der Wandbilder werden perspektivisch aufgelegt, die freie Wand ist eine einfache Fläche
    const AUSD = { fenster: [-.88, .88, .84, 2.44], aushang: [-.36, .36, 1.14, 2.09], uhr: [-.21, .21, 2.1, 2.5], fluchtschild: [-.32, .32, 2.02, 2.66], fluchtplan: [-.31, .31, 1.28, 1.78], erstehilfe: [-.27, .27, 1.26, 2.0], notruf: [-.16, .4, .94, 1.42],
      loeschdecke: [-.22, .22, 1.12, 1.73], loeschschild: [-.17, .17, 1.26, 1.6], brillen: [-.31, .31, 1.27, 2.04], augenschild: [-.16, .16, 1.55, 1.86], seife: [-.1, .1, .99, 1.33], papier: [-.18, .18, .99, 1.49], ghsplakat: [-.31, .31, 1.36, 2.18],
      gashahn: [-.24, .34, .1, 1.47], netz: [-.3, .3, 1.07, 2.08], tuer: [-.6, .6, 0, 2.2], vorbereitung: [-.6, .6, 0, 2.57], werkzeugwand: [-.73, .73, 1.07, 2.08], schutz: [-.49, .49, 1.17, 2.14] };
    const ausdehnung = (it, u) => { const t = it.typ, o = it, m = .03; let a = t === 'tafel' ? [-(o.b || 3) / 2 - .1, (o.b || 3) / 2 + .1, .8, 2.25] : t === 'fliesen' ? [-(o.w || 1.2) / 2 - .02, (o.w || 1.2) / 2 + .02, .88, 1.52] : t === 'notaus' ? [-.28, .28, (o.z || 1.4) - .16, (o.z || 1.4) + .3] : AUSD[t] || [-.8, .8, 0, HW];
      if (t === 'rohr') return [o.von - .05, o.bis + .05, Math.min(2.2, ...(o.ab || []).map(q => q[1] - .1)), 2.5]; return [u + a[0] - m, u + a[1] + m, Math.max(0, a[2] - m), Math.min(HW, a[3] + m)]; };
    const wandTex = (s, R0) => { const pre = 'wand|' + raumK + '|' + hell + '|' + s + '|', key = pre + new Date().getMinutes(); let e = TEX.get(key); if (e) return e; // alles, was an einer Wand hängt (die Uhr geht richtig: jede Minute neu)
      for (const kk of [...TEX.keys()]) if (kk.startsWith(pre)) TEX.delete(kk);
      const E = ebene(s), len = s === 'h' || s === 'v' ? B : T, its = R0.items.filter(it => it.art === 'w' && it.seite === s && WAND[it.typ]);
      e = baueTex(E, () => { for (const it of its) hot([].concat(it.key || [])[0], rechteck(E, WAND[it.typ](E.u(it.pos), it))); }, 0, len, 0, HW, KT);
      let teile = its.map(it => ausdehnung(it, E.u(it.pos) / k)); // überlappende Ausschnitte zusammenfassen (sonst würden Schatten doppelt gemalt)
      for (let neu = true; neu;) { neu = false; for (let i = 0; i < teile.length && !neu; i++) for (let j = i + 1; j < teile.length; j++) { const a = teile[i], b = teile[j]; if (a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]) { teile[i] = [Math.min(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3])]; teile.splice(j, 1); neu = true; break; } } }
      e.teile = teile.map(a => [L.clamp(a[0], 0, len) / len, L.clamp(a[1], 0, len) / len, 1 - a[3] / HW, 1 - a[2] / HW]); e.len = len; TEX.set(key, e); return e; };
    const wandFlaeche = (s, R0) => { const E = ebene(s), len = s === 'h' || s === 'v' ? B : T, W3 = (u, z) => [E.x0 + E.dx * u, E.y0 + E.dy * u, z], band = (u0, u1, z0, z1, f) => flIch([W3(u0, z0), W3(u1, z0), W3(u1, z1), W3(u0, z1)], f);
      band(0, len, 0, HW, s === 'l' ? ton(R0.wand2, .01) : s === 'r' ? ton(R0.wand2, -.09) : ton(R0.wand, s === 'h' ? -.02 : -.035)); // Grundfarbe: die Wand gegenüber den Fenstern bekommt das meiste Licht
      [.03, .05, .1].forEach((d, i) => { const f = `rgba(15,23,42,${[.05, .04, .03][i]})`; band(0, len, HW - d * 1.6, HW, f); band(0, d * 2, 0, HW, f); band(len - d * 2, len, 0, HW, f); }); // Schatten unter der Decke und in den Raumecken
      band(0, len, .08, .5, 'rgba(15,23,42,.025)'); band(0, len, 0, .08, 'rgba(71,85,105,.5)'); band(0, len, .074, .08, 'rgba(255,255,255,.3)'); }; // Sockelleiste
    const ordneIch = () => { const n = prims.length, vor = prims.map(() => []), grad = new Int16Array(n), e = 1e-4, K = [cam.x, cam.y, cam.z]; // Liegt eine Trennebene zwischen zwei Körpern, wird der Körper auf der von der Kamera abgewandten Seite zuerst gezeichnet
      for (let i = 0; i < n; i++) { const a = prims[i].a; for (let j = i + 1; j < n; j++) { const b = prims[j].a; let d = 0;
        for (let m = 0; m < 3 && !d; m++) { if (a[m + 3] <= b[m] + e) d = K[m] >= b[m] ? 1 : K[m] <= a[m + 3] ? -1 : 2; else if (b[m + 3] <= a[m] + e) d = K[m] >= a[m] ? -1 : K[m] <= b[m + 3] ? 1 : 2; }
        if (d === 2) continue; if (d >= 0) { vor[i].push(j); grad[j]++; } else { vor[j].push(i); grad[i]++; } } }
      const fertig = new Uint8Array(n), erg = []; let start = 0;
      for (let m = 0; m < n; m++) { let w = -1; for (let i = start; i < n; i++) if (!fertig[i] && grad[i] === 0) { w = i; break; } if (w < 0) w = fertig.indexOf(0); fertig[w] = 1; erg.push(w); for (const j of vor[w]) grad[j]--; while (start < n && fertig[start]) start++; }
      return erg; };
    const markierungIch = o => { const q = proj([[o.x, o.y, .004], [o.x + o.dx, o.y, .004], [o.x + o.dx, o.y + o.dy, .004], [o.x, o.y + o.dy, .004]]); if (!q) return; c.save(); pfad(q); c.fillStyle = '#facc15'; c.fill(); c.clip();
      for (let t = -o.dy; t < o.dx; t += .2) linieIch([o.x + t, o.y, .004], [o.x + t + o.dy, o.y + o.dy, .004], .07, .5, '#1f2937'); c.restore(); };
    const ORTE = () => { const R0 = Rm(), tech = R0 === RAEUME.technik; // Standorte: [Name, Text, x, y, Blickrichtung]
      return [['tuer', '🚪 An der Tür', .9, 7, 0], ['mitte', '✛ Raummitte', tech ? 5.9 : 5.7, tech ? 5.4 : 4.3, -Q], ['pult', '🧑‍🏫 Am Lehrertisch', tech ? 2.7 : 4.6, .55, Q, -.22], ['hinten', '⬇ Hinten im Raum', tech ? 5.9 : 5.7, 7.55, -Q], ...(tech ? [['masch', '⚙️ Im Maschinenraum', 7.1, 2.45, -Q * 1.2]] : [])]; };
    const frei2 = (x, y) => x > .35 && x < B - .35 && y > .35 && y < T - .35 && !prims.some(p => { const a = p.a; return a[2] < 1.7 && a[5] > .25 && x > a[0] - .3 && x < a[3] + .3 && y > a[1] - .3 && y < a[4] + .3; });
    const freierPlatz = (x, y) => { x = L.clamp(x, .4, B - .4); y = L.clamp(y, .4, T - .4); if (frei2(x, y)) return { x, y }; // Hier steht etwas: nächste freie Stelle suchen
      for (let r = .1; r < 3; r += .1) for (let i = 0; i < 24; i++) { const w = i / 24 * 2 * Math.PI, px = x + r * Math.cos(w), py = y + r * Math.sin(w); if (frei2(px, py)) return { x: px, y: py }; } return { x, y }; };
    const geheZu = (x, y, a) => { ziel = freierPlatz(x, y); if (a !== undefined) { const d = Math.atan2(Math.sin(a - cam.a), Math.cos(a - cam.a)); aZiel = cam.a + d; } v.amObjektZu(); };
    const karte = (W, Hh) => { const s = Math.min((W < 760 ? 150 : 200) / B, (W < 760 ? 110 : 150) / T); return { x: 24, y: Hh - T * s - 24, s, w: B * s, h: T * s }; }; // kleiner Grundriss unten links
    const zeichneKarte = (W, Hh, R0) => { const K = karte(W, Hh), s = K.s, X = x => K.x + x * s, Y = y => K.y + y * s;
      c.fillStyle = 'rgba(15,23,42,.84)'; L.rr(c, K.x - 10, K.y - 30, K.w + 20, K.h + 40, 12); c.fill(); if (!hell) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.stroke(); }
      c.fillStyle = '#e2e8f0'; c.font = '600 12px Segoe UI'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Grundriss · antippen = hingehen', K.x, K.y - 15, K.w); c.textBaseline = 'alphabetic';
      c.fillStyle = ton(R0.boden, .3); c.fillRect(K.x, K.y, K.w, K.h);
      c.fillStyle = 'rgba(71,85,105,.9)'; for (const p of prims) { const a = p.a; if (a[2] > 1.5 || a[5] < .3 || (a[3] - a[0]) * (a[4] - a[1]) < .02) continue; c.fillRect(X(a[0]), Y(a[1]), Math.max(1, (a[3] - a[0]) * s), Math.max(1, (a[4] - a[1]) * s)); }
      c.strokeStyle = '#f1f5f9'; c.lineWidth = 3; c.strokeRect(K.x, K.y, K.w, K.h);
      for (const it of R0.items) { if (it.art !== 'w') continue; const typ = it.typ, b = typ === 'tafel' ? (it.b || 3) / 2 : typ === 'fenster' ? .7 : .5; if (!['tuer', 'vorbereitung', 'tafel', 'fenster'].includes(typ)) continue;
        c.strokeStyle = typ === 'fenster' ? '#7dd3fc' : typ === 'tafel' ? '#16a34a' : '#b98b5e'; c.lineWidth = 4; c.beginPath();
        if (it.seite === 'h' || it.seite === 'v') { const yy = it.seite === 'h' ? K.y : K.y + K.h; c.moveTo(X(it.pos - b), yy); c.lineTo(X(it.pos + b), yy); } else { const xx = it.seite === 'l' ? K.x : K.x + K.w; c.moveTo(xx, Y(it.pos - b)); c.lineTo(xx, Y(it.pos + b)); } c.stroke(); }
      const cx = X(cam.x), cy = Y(cam.y), lg = 2.6 * s, f2 = fov / 2; c.fillStyle = 'rgba(250,204,21,.38)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, lg, cam.a - f2, cam.a + f2); c.closePath(); c.fill(); /* Blickkegel */
      c.strokeStyle = 'rgba(250,204,21,.9)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#facc15'; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill(); c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.stroke();
      if (ziel) { c.strokeStyle = 'rgba(250,204,21,.9)'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(cx, cy); c.lineTo(X(ziel.x), Y(ziel.y)); c.stroke(); c.setLineDash([]); } };
    const DECKE = '#eceef1'; let puffer = null, bildSig = '', bildZeit = 0, grob = false; // grob: während der Bewegung etwas weniger fein zerlegen (flüssiger), im Stillstand fein
    const zeichneIch = (dt, W, Hh, R0) => {
      if (ziel) { const dx = ziel.x - cam.x, dy = ziel.y - cam.y, d = Math.hypot(dx, dy), s = Math.max(dt * 1.2, Math.min(d, dt * 3.5, d * dt * 6)); if (d <= s) { cam.x = ziel.x; cam.y = ziel.y; ziel = null; } else { cam.x += dx / d * s; cam.y += dy / d * s; } } // weich hingehen
      if (aZiel !== null) { const d = aZiel - cam.a; if (Math.abs(d) < .003) { cam.a = aZiel; aZiel = null; } else cam.a += d * Math.min(1, dt * 7); }
      if (pZiel !== null) { const d = pZiel - cam.p; if (Math.abs(d) < .003) { cam.p = pZiel; pZiel = null; } else cam.p += d * Math.min(1, dt * 7); }
      if (aZiel === null && !geste && Math.abs(cam.a) > 7) cam.a = Math.atan2(Math.sin(cam.a), Math.cos(cam.a));
      cam.z = AUGE; kamera(W, Hh); grob = !!(geste && geste.bewegt) || !!ziel || aZiel !== null || pZiel !== null;
      const bsig = [raumK, hell, cam.x, cam.y, cam.a, cam.p, fov, W, Hh, cv.width, tipps, grob].join('|'); // Steht die Kamera still, wird das fertige Bild nur noch selten neu gemalt (Aquarium, Dämpfe) – schont das Smartboard
      if (bsig === bildSig && zeit - bildZeit < .25 && puffer) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(puffer, 0, 0); c.restore(); } else { bildSig = bsig; bildZeit = zeit; treffer = [];
      // Körper sammeln (alle Wände sind da: nichts ist weggeschnitten)
      nahX = nahY = 1; prims = []; schat = [];
      for (const i of R0.items) { if (i.art !== 'o' || i.typ === 'markierung') continue; const n0 = prims.length, r = OBJ[i.typ](i); if (r && typeof i.key === 'string') hotP(i.key, r);
        const sp = !i.key || ['pult', 'tisch', 'zeile'].includes(i.typ); for (let j = n0; j < prims.length; j++) prims[j].sperrt = sp; } // sperrt: Körper ohne eigene Erklärung verdecken beim Antippen, was dahinter liegt
      c.fillStyle = DECKE; c.fillRect(0, 0, W, Hh);
      // Decke mit Rasterleuchten
      flIch([[0, 0, HW], [B, 0, HW], [B, T, HW], [0, T, HW]], DECKE);
      [[0, 0, B, .35], [0, T - .35, B, T], [0, 0, .35, T], [B - .35, 0, B, T]].forEach(([a, b, a2, b2]) => flIch([[a, b, HW], [a2, b, HW], [a2, b2, HW], [a, b2, HW]], 'rgba(15,23,42,.035)'));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = B * (i + .5) / 4, y = T * (j + .5) / 3, z = HW - .004; flIch([[x - .62, y - .17, z], [x + .62, y - .17, z], [x + .62, y + .17, z], [x - .62, y + .17, z]], '#cfd6de');
        flIch([[x - .58, y - .13, z - .002], [x + .58, y - .13, z - .002], [x + .58, y + .13, z - .002], [x - .58, y + .13, z - .002]], '#fbfdff');
        for (let q = -1; q <= 1; q++) linieIch([x + q * .29, y - .13, z - .003], [x + q * .29, y + .13, z - .003], .006, .5, 'rgba(148,163,184,.6)'); }
      // Boden: Belag, Fugen, Licht der Fenster, Schatten, gelb-schwarze Flächen
      const fl2 = R0.belag === 'fliesen'; flIch([[0, 0, 0], [B, 0, 0], [B, T, 0], [0, T, 0]], ton(R0.boden, .02));
      const dunkel = ton(R0.boden, -.2), licht = ton(R0.boden, .22); for (const [u, w, hl, gr] of SPRENKEL) { const x = u * B, y = w * T, t = tief(x, y, 0); if (t < .4) continue; const [px, py] = Pp(x, y, 0); if (px < -4 || px > W || py < -4 || py > Hh) continue; const d = Math.min(2.4, Math.max(.7, .012 * F / t)) * gr; c.fillStyle = hl ? licht : dunkel; c.fillRect(px, py, d, d * .6); }
      const st = fl2 ? .5 : 2; for (let i = st; i < B - .01; i += st) linieIch([i, 0, 0], [i, T, 0], .004, .6, fl2 ? 'rgba(15,23,42,.16)' : 'rgba(15,23,42,.07)'); if (fl2) for (let j = st; j < T - .01; j += st) linieIch([0, j, 0], [B, j, 0], .004, .6, 'rgba(15,23,42,.16)');
      [[.8, 2.2], [3.4, 4.8], [6, 7.4]].forEach(([y1, y2]) => { flIch([[B, y1, .001], [B, y2, .001], [B - 3.2, y2 + .6, .001], [B - 3.2, y1 + .6, .001]], hell ? 'rgba(255,250,225,.1)' : 'rgba(148,180,230,.05)'); flIch([[B, y1, .001], [B, y2, .001], [B - 1.6, y2 + .3, .001], [B - 1.6, y1 + .3, .001]], hell ? 'rgba(255,250,225,.12)' : 'rgba(148,180,230,.05)'); });
      [[0, 0, B, .3], [0, T - .3, B, T], [0, 0, .3, T], [B - .3, 0, B, T]].forEach(([a, b, a2, b2]) => flIch([[a, b, .001], [a2, b, .001], [a2, b2, .001], [a, b2, .001]], 'rgba(15,23,42,.05)')); /* dunkler an den Wänden */
      for (const [x0, y0, x1, y1, hz] of schat) { const s = Math.min(1.1, hz) * .32, e = .03, fuss = [[x0 - e, y0 - e], [x1 + e, y0 - e], [x1 + e, y1 + e], [x0 - e, y1 + e]];
        flIch(huelle(fuss.concat(fuss.map(q => [q[0] - s, q[1] + s * .35]))).map(q => [q[0], q[1], .002]), 'rgba(30,41,59,.09)'); flIch(fuss.map(q => [q[0], q[1], .003]), 'rgba(30,41,59,.15)'); }
      for (const i of R0.items) if (i.typ === 'markierung') markierungIch(i);
      // Wände mit allem, was daran hängt
      for (const s of ['h', 'l', 'v', 'r']) { wandFlaeche(s, R0); const e = wandTex(s, R0), E = ebene(s), wp = (a, b) => { const u = a * e.len; return [E.x0 + E.dx * u, E.y0 + E.dy * u, HW - b * HW]; };
        for (const [s0, s1, t0, t1] of e.teile) texFlaeche(e.cv, wp, s0, s1, t0, t1); for (const [ky, w3] of e.hits) hot(ky, { w3 }); }
      // Körper von hinten nach vorn
      const sig = 'ich|' + raumK + '|' + cam.x.toFixed(3) + '|' + cam.y.toFixed(3) + '|' + prims.length; if (sig !== folgeSig) { folge = ordne(); folgeSig = sig; }
      for (const nr of folge) { const p = prims[nr], a = p.a; let nv = 0, l = 1e9, o = 1e9, rr2 = -1e9, u = -1e9;
        for (let i = 0; i < 8; i++) { const x = a[i & 1 ? 3 : 0], y = a[i & 2 ? 4 : 1], z = a[i & 4 ? 5 : 2]; if (tief(x, y, z) >= NAH) { nv++; const q = Pp(x, y, z); l = Math.min(l, q[0]); rr2 = Math.max(rr2, q[0]); o = Math.min(o, q[1]); u = Math.max(u, q[1]); } }
        if (!nv || (nv < 8 && !p.clip)) continue; if (nv === 8 && (rr2 < 0 || l > W || u < 0 || o > Hh)) continue; // hinter der Kamera bzw. außerhalb des Bildes
        aktPrim = p; nahX = cam.x > (a[0] + a[3]) / 2 ? 1 : -1; nahY = cam.y > (a[1] + a[4]) / 2 ? 1 : -1; k = F / Math.max(.4, tief((a[0] + a[3]) / 2, (a[1] + a[4]) / 2, (a[2] + a[5]) / 2));
        malKey = nr + 'm'; malN = 0; p.mal(); if (p.sperrt && p.fest) { const s = umrissIch(a[0], a[1], a[2], a[3] - a[0], a[4] - a[1], a[5] - a[2]); if (s) treffer.push([null, s]); }
        if (p.nach) p.nach.forEach((fn, j) => { malKey = nr + 'n' + j; malN = 0; fn(); }); }
      aktPrim = null; k = 60;
      if (!puffer || puffer.width !== cv.width || puffer.height !== cv.height) { puffer = document.createElement('canvas'); puffer.width = cv.width; puffer.height = cv.height; } const pc = puffer.getContext('2d'); pc.clearRect(0, 0, puffer.width, puffer.height); pc.drawImage(cv, 0, 0); }
      // gefunden (✓) bzw. Hinweise
      const puls = .55 + .45 * Math.sin(zeit * 5), da = new Set(treffer.filter(t => t[0]).map(t => t[0]));
      for (const [key, pts] of treffer) { if (!key) continue; const [x1, y0] = pts.reduce((a2, p) => p[1] < a2[1] ? p : a2);
        if (gefunden.has(key)) { c.fillStyle = '#16a34a'; c.beginPath(); c.arc(x1, y0, 10, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); txt('✓', x1, y0 + 1, 13); }
        else if (tipps) { c.strokeStyle = `rgba(234,179,8,${puls})`; c.lineWidth = 2.5; c.setLineDash([6, 4]); pfad(pts); c.stroke(); c.setLineDash([]); } }
      const fehlt = [...alle()].filter(x => !gefunden.has(x)), versteckt = fehlt.filter(x => !da.has(x));
      anzeige(W, Hh, R0, fehlt, tipps && versteckt.length ? `Noch ${versteckt.length} nicht im Blick – umdrehen oder woanders hingehen!` : 'Wischen = umschauen · Grundriss = hingehen · Antippen erklärt', tipps && versteckt.length);
      zeichneKarte(W, Hh, R0); zeichneKnoepfe(W, Hh); };
    const setzeAnsicht = ja => { ICH = ja; zoom = zoomZiel = 1; pan = [0, 0]; folgeSig = ''; v.amObjektZu(); if (ja) { const o = ORTE()[0]; cam = { x: o[2], y: o[3], z: AUGE, a: o[4], p: 0 }; ziel = aZiel = pZiel = null; }
      if (ansichtWahl) ansichtWahl.setze(ja ? 'ich' : 'schraeg'); if (ortBox) { ortBox.style.display = ja ? '' : 'none'; baueOrtWahl(); } if (hilfe) hilfe.textContent = ja ? HILFE_ICH : HILFE_SCHRAEG; };
    let ansichtWahl = null, ortBox = null, hilfe = null; const baueOrtWahl = () => { if (!ortBox) return; ortBox.innerHTML = ''; ortBox.append(v.titel('Standort'), v.wahl(ORTE().map(o => [o[0], o[1]]), '', w => { const o = ORTE().find(q => q[0] === w); if (o) { geheZu(o[2], o[3], o[4]); pZiel = o[5] || 0; } })); };
    // ---------- Ansicht: drehen, näher heran, verschieben ----------
    const drin = (q, pts) => { let ja = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > q[1]) !== (yj > q[1]) && q[0] < (xj - xi) * (q[1] - yi) / (yj - yi) + xi) ja = !ja; } return ja; };
    const begrenze = () => { pan = [L.clamp(pan[0], C.w - C.w * zoom, 0), L.clamp(pan[1], C.h - C.h * zoom, 0)]; };
    const setzeZoom = (zz, mx = C.w / 2, my = C.h / 2) => { const wx = (mx - pan[0]) / zoom, wy = (my - pan[1]) / zoom; zoom = zz; pan = [mx - wx * zoom, my - wy * zoom]; begrenze(); }; // der Punkt unter (mx, my) bleibt stehen
    const dreheAuf = (w, mx = C.w / 2, my = C.h / 2) => { const q = welt(mx, my), qx = L.clamp(q[0], 0, B), qy = L.clamp(q[1], 0, T), a = P(qx, qy); phi = w; richte(); const b = P(qx, qy); pan = [pan[0] + (a[0] - b[0]) * zoom, pan[1] + (a[1] - b[1]) * zoom]; begrenze(); }; // dreht um die Stelle des Bodens, die gerade unter (mx, my) liegt
    const dreheSchritt = r => { phiZiel = (r > 0 ? Math.floor(phiZiel / Q + 1e-6) + 1 : Math.ceil(phiZiel / Q - 1e-6) - 1) * Q; v.amObjektZu(); }; // zur nächsten der vier Hauptansichten
    const einrasten = () => { const n = Math.round(phi / Q) * Q; if (Math.abs(n - phi) < .16) phiZiel = n; }; // knapp neben einer Hauptansicht losgelassen: dorthin gleiten
    const zoomSchritt = f => { const z = L.clamp(zoomZiel * f, 1, ZMAX); zoomZiel = z < 1.12 ? 1 : z; v.amObjektZu(); };
    const tippe = p => { const q = [(p.x - pan[0]) / zoom, (p.y - pan[1]) / zoom], t = [...treffer].reverse().find(([, pts]) => drin(q, pts)); if (!t || !t[0]) { v.amObjektZu(); return; } // vorderster Treffer; ein Körper ohne Erklärung verdeckt, was dahinter liegt
      const typ = t[0], neuG = !gefunden.has(typ); gefunden.add(typ); belehrt.add('Sicherheitseinrichtungen ' + Rm().name);
      v.amObjekt(p.x + cv.offsetLeft, p.y + cv.offsetTop, (neuG ? '✅ ' : '') + INFO[typ][0], v.text(INFO[typ][1], ''));
      if (neuG && [...alle()].every(x => gefunden.has(x))) L.toast(`🎉 Alles gefunden! Ihr kennt jetzt alle Sicherheitseinrichtungen im ${Rm().raum || Rm().name + 'raum'}.`, 4500); v.aktualisiere(); };
    // Finger, Stift und Maus: kurzer Tipp = antippen; Ziehen = drehen (ganzer Raum) bzw. verschieben (vergrößert); zwei Finger = größer/kleiner, verschieben und drehen; Mausrad = größer/kleiner
    const finger = new Map(), ort = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const knopfBei = p => knoepfe.find(q => p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h);
    const zwei = () => { const [a, b2] = [...finger.values()]; return { d: Math.max(24, Math.hypot(b2.x - a.x, b2.y - a.y)), w: Math.atan2(b2.y - a.y, b2.x - a.x), x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }; };
    cv.addEventListener('pointerdown', e => { if (finger.size >= 2) return; const p = ort(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} finger.set(e.pointerId, p);
      if (finger.size === 2) { gedrueckt = null; geste = { art: 2, ...zwei(), dreh: 0, dreht: false }; phiZiel = phi; zoomZiel = zoom; v.amObjektZu(); return; }
      const kn = knopfBei(p); if (kn) { gedrueckt = kn.id; geste = { art: 0 }; return; }
      if (ICH) { const K = karte(C.w, C.h), aufKarte = p.x >= K.x - 10 && p.x <= K.x + K.w + 10 && p.y >= K.y - 30 && p.y <= K.y + K.h + 10; // Ich-Ansicht: Ziehen = umschauen, Grundriss antippen = hingehen
        geste = { art: aufKarte ? 3 : 1, x: p.x, y: p.y, a: cam.a, p: cam.p, bewegt: false, drehen: true, grenze: e.pointerType === 'mouse' ? 6 : 12 }; aZiel = pZiel = null; return; }
      geste = { art: 1, x: p.x, y: p.y, pan: pan.slice(), phi, bewegt: false, drehen: zoom <= 1.001 || e.shiftKey || e.button === 2, grenze: e.pointerType === 'mouse' ? 6 : 12 }; });
    cv.addEventListener('pointermove', e => { if (!geste || !finger.has(e.pointerId)) return; const p = ort(e); finger.set(e.pointerId, p);
      if (geste.art === 2 && ICH) { if (finger.size < 2) return; const z = zwei(); fov = L.clamp(fov * geste.d / z.d, .7, 1.66); geste.d = z.d; return; } // zwei Finger: Blickwinkel enger (näher heran) bzw. weiter
      if (geste.art === 2) { if (finger.size < 2) return; const z = zwei(); setzeZoom(L.clamp(zoom * z.d / geste.d, 1, ZMAX), z.x, z.y); zoomZiel = zoom; pan = [pan[0] + z.x - geste.x, pan[1] + z.y - geste.y]; begrenze();
        const dw = Math.atan2(Math.sin(z.w - geste.w), Math.cos(z.w - geste.w)); geste.dreh += dw; if (!geste.dreht && Math.abs(geste.dreh) > .3) geste.dreht = true; /* erst ab einer deutlichen Drehung der Finger mitdrehen, sonst wackelt der Raum beim Zoomen */
        if (geste.dreht) { dreheAuf(phi + dw, z.x, z.y); phiZiel = phi; } geste.d = z.d; geste.w = z.w; geste.x = z.x; geste.y = z.y; return; }
      if (geste.art !== 1 && geste.art !== 3) return; const dx = p.x - geste.x, dy = p.y - geste.y; if (!geste.bewegt && Math.hypot(dx, dy) > geste.grenze) { geste.bewegt = true; v.amObjektZu(); }
      if (!geste.bewegt || geste.art === 3) return; if (ICH) { cam.a = geste.a - dx / C.w * fov; cam.p = L.clamp(geste.p + dy / C.w * fov, -PMAX, PMAX); return; } // Bild „anfassen“: Ziehen nach rechts dreht den Blick nach links
      if (geste.drehen) { dreheAuf(geste.phi - dx / C.w * Math.PI * 1.2); phiZiel = phi; } else { pan = [geste.pan[0] + dx, geste.pan[1] + dy]; begrenze(); } });
    const los = e => { if (!finger.has(e.pointerId)) return; const p = ort(e), g = geste; finger.delete(e.pointerId); if (!g) return;
      if (g.art === 2) { const r = [...finger.values()][0]; geste = r ? { art: 1, x: r.x, y: r.y, pan: pan.slice(), phi, a: cam.a, p: cam.p, bewegt: true, drehen: false } : null; if (g.dreht && !ICH) einrasten(); return; } /* ein Finger bleibt liegen: weiter verschieben, aber nichts antippen */
      geste = null; if (g.art === 0) { const kn = knopfBei(p); if (e.type === 'pointerup' && kn && kn.id === gedrueckt) kn.fn(); gedrueckt = null; return; }
      if (g.art === 3) { if (!g.bewegt && e.type === 'pointerup') { const K = karte(C.w, C.h); geheZu((p.x - K.x) / K.s, (p.y - K.y) / K.s); } return; }
      if (g.bewegt) { if (g.drehen && !ICH) einrasten(); } else if (e.type === 'pointerup') tippe(p); };
    cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); if (ICH) { fov = L.clamp(fov * Math.exp(e.deltaY * (e.deltaMode ? .03 : .001)), .7, 1.66); return; } const p = ort(e); setzeZoom(L.clamp(zoom * Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), 1, ZMAX), p.x, p.y); zoomZiel = zoom; v.amObjektZu(); }, { passive: false });
    // ---------- Knöpfe im Bild (unten rechts): drehen, größer/kleiner, ganzer Raum ----------
    const bild = { // Sinnbilder selbst gezeichnet (unabhängig von der Schrift)
      dreh: (x, y, r, s) => { c.save(); c.translate(x, y); c.scale(s, 1); c.beginPath(); c.arc(0, 0, r, -2.6, 1.5); c.stroke(); const ax = Math.cos(1.5) * r, ay = Math.sin(1.5) * r, hh = r * .62; c.beginPath(); c.moveTo(ax - hh * 1.1, ay + hh * .08); c.lineTo(ax + hh * .25, ay - hh * .75); c.lineTo(ax + hh * .3, ay + hh * .8); c.closePath(); c.fill(); c.restore(); },
      plus: (x, y, r, s) => { c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); if (s > 0) { c.moveTo(x, y - r); c.lineTo(x, y + r); } c.stroke(); },
      ganz: (x, y, r) => { c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { c.moveTo(x + a * r, y + b * r * .45); c.lineTo(x + a * r, y + b * r); c.lineTo(x + a * r * .45, y + b * r); }); c.stroke(); } };
    const KNOEPFE = [['links', 'dreh', -1, () => dreheSchritt(-1)], ['rechts', 'dreh', 1, () => dreheSchritt(1)], ['kleiner', 'plus', -1, () => zoomSchritt(1 / 1.5)], ['groesser', 'plus', 1, () => zoomSchritt(1.5)], ['ganz', 'ganz', 0, () => { zoomZiel = 1; v.amObjektZu(); }]];
    const dreheIch = d => { aZiel = (aZiel === null ? cam.a : aZiel) + d; v.amObjektZu(); }, neigeIch = d => { pZiel = L.clamp((pZiel === null ? cam.p : pZiel) + d, -PMAX, PMAX); v.amObjektZu(); };
    const KNOEPFE_ICH = [['links', 'dreh', -1, () => dreheIch(-Math.PI / 4)], ['rechts', 'dreh', 1, () => dreheIch(Math.PI / 4)], ['runter', 'pfeil', 1, () => neigeIch(-.2)], ['hoch', 'pfeil', -1, () => neigeIch(.2)], ['ganz', 'um', 0, () => { dreheIch(Math.PI); pZiel = 0; }]];
    bild.pfeil = (x, y, r, s) => { c.beginPath(); c.moveTo(x - r, y - s * r * .5); c.lineTo(x, y + s * r * .5); c.lineTo(x + r, y - s * r * .5); c.stroke(); }; // Blick nach unten (s = 1) bzw. oben (s = −1)
    bild.um = (x, y, r) => { c.beginPath(); c.arc(x, y - r * .1, r * .75, Math.PI * .95, Math.PI * 2.05); c.lineTo(x + r * .75, y + r * .9); c.stroke(); c.beginPath(); c.moveTo(x - r * .75, y + r * .9); c.lineTo(x - r * .75, y - r * .1); c.stroke(); c.beginPath(); c.moveTo(x - r * 1.2, y + r * .35); c.lineTo(x - r * .75, y + r * .95); c.lineTo(x - r * .3, y + r * .35); c.stroke(); }; // Umkehrpfeil
    const knopfMasse = W => { const g = W < 620 ? 46 : 56, mitText = W >= 760, bGanz = mitText ? 150 : g; return { g, mitText, bGanz, breit: bGanz + 4 * (g + 8) + 20 }; }; // Knopfgröße, „Ganzer Raum“ mit Schrift?, Breite der ganzen Reihe
    const zeichneKnoepfe = (W, Hh) => { const { g, mitText, bGanz, breit } = knopfMasse(W), ab = 8; let x = W - 12 - breit; knoepfe = [];
      (ICH ? KNOEPFE_ICH : KNOEPFE).forEach(([id, art, s, fn], i) => { const w = id === 'ganz' ? bGanz : g, y = Hh - g - 12, pz = pZiel === null ? cam.p : pZiel, aus = ICH ? (id === 'hoch' && pz >= PMAX - .001 || id === 'runter' && pz <= -PMAX + .001) : (id === 'ganz' || id === 'kleiner') && zoom <= 1.001 && zoomZiel <= 1.001 || id === 'groesser' && zoomZiel >= ZMAX - .001; if (i === 2 || i === 4) x += 10;
        c.fillStyle = gedrueckt === id ? '#2563eb' : 'rgba(15,23,42,.86)'; L.rr(c, x, y, w, g, 13); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.stroke();
        c.globalAlpha = aus ? .4 : 1; c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; bild[art](x + (id === 'ganz' && mitText ? g * .48 : w / 2), y + g / 2, g * (art === 'dreh' ? .23 : .2), s); c.lineCap = 'butt'; c.lineJoin = 'miter';
        if (id === 'ganz' && mitText) { c.font = '600 15px Segoe UI'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(ICH ? 'Umdrehen' : 'Ganzer Raum', x + g * .9, y + g / 2 + 1); c.textBaseline = 'alphabetic'; } c.globalAlpha = 1;
        knoepfe.push({ id, x, y, w, h: g, fn }); x += w + ab; }); };
    // ---------- Bild ----------
    const anzeige = (W, Hh, R0, fehlt, unterText, gelb) => { const n = alle().size, f = n - fehlt.length, bb = Math.min(W < 760 ? 310 : 380, W - 28); c.fillStyle = 'rgba(15,23,42,.84)'; L.rr(c, 14, 14, bb, 58, 12); c.fill(); if (!hell) { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.stroke(); }
      c.fillStyle = '#fff'; c.font = '700 18px Segoe UI'; c.textAlign = 'left'; c.fillText(`${R0.raum || R0.name + 'raum'}: ${f} von ${n} gefunden`, 28, 38, bb - 26); c.font = '13px Segoe UI'; c.fillStyle = gelb ? '#fde047' : '#cbd5e1';
      c.fillText(unterText, 28, 58, bb - 26); c.fillStyle = '#22c55e'; c.fillRect(14, 68, bb * f / Math.max(1, n), 4); };
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, R0 = Rm(); hell = !L.dunkel(); B = R0.B; T = R0.T;
      if (ICH) { zeichneIch(dt, W, Hh, R0); return; }
      const D = Math.hypot(B, T), km = knopfMasse(W); let unten = 0; // Maßstab so, dass der Raum in jeder Drehstellung ganz ins Bild passt (der Boden überstreicht beim Drehen eine Ellipse)
      const lage = () => { k = Math.min((W - 30) / (1.2247 * D), (Hh - 24 - unten) / (.7071 * D + HW + .4)); ox = W / 2; oy = (Hh - unten) / 2 + (HW - .25) * k / 2; }; lage();
      const qx = (W - 12 - km.breit - ox) / (.6124 * D * k), qy = (Hh - km.g - 12 - oy - .25 * k) / (.3536 * D * k); if (qy > 0 && qx * qx + qy * qy < .8) { unten = km.g + 18; lage(); } // Die Knöpfe unten rechts würden den Raum verdecken: Platz für sie freihalten
      if (phi !== phiZiel) { const d = phiZiel - phi; dreheAuf(Math.abs(d) < .004 ? phiZiel : phi + d * Math.min(1, dt * 8)); } else if (!geste && Math.abs(phi) > 7) { phi = phiZiel = phi % (4 * Q); } // weiche Drehung
      if (zoom !== zoomZiel) { const d = zoomZiel - zoom; setzeZoom(Math.abs(d) < .004 ? zoomZiel : zoom + d * Math.min(1, dt * 10)); } // weiches Heranholen
      richte(); begrenze();
      const bg = c.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, hell ? '#eef2f7' : '#0f172a'); bg.addColorStop(1, hell ? '#dfe6ee' : '#1e293b'); c.fillStyle = bg; c.fillRect(0, 0, W, Hh);
      treffer = []; c.save(); c.translate(pan[0], pan[1]); c.scale(zoom, zoom);
      // Bodenplatte (steht ringsum 15 cm über – darauf stehen die Wände), Boden, Lichtflecken der Fenster
      const A = -.15, BX = B + .15, TY = T + .15, hF = fern('h'), lF = fern('l'), SCHNITT = '#8f98a3';
      kasten(A, A, -.25, BX, TY, 0, '#8b939c', '#a2a9b1', SCHNITT);
      const bg2 = c.createLinearGradient(...P(0, 0), ...P(B, T)); bg2.addColorStop(0, ton(R0.boden, -.06)); bg2.addColorStop(1, ton(R0.boden, .08)); fl([P(0, 0), P(B, 0), P(B, T), P(0, T)], bg2);
      bodenbelag(R0);
      [[.8, 2.2], [3.4, 4.8], [6, 7.4]].forEach(([y1, y2]) => { const a = P(B, (y1 + y2) / 2), b = P(B - 3.2, (y1 + y2) / 2 + .6), g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, hell ? 'rgba(255,250,225,.3)' : 'rgba(148,180,230,.08)'); g.addColorStop(1, 'rgba(255,250,225,0)'); /* Lichtflecken der Fenster, nach innen auslaufend */
        fl([P(B, y1), P(B, y2), P(B - 3.2, y2 + .6), P(B - 3.2, y1 + .6)], g); });
      // Die beiden hinteren Wände in voller Höhe (mit Sockelleiste, Schnittkante und Wandkrone) und was daran hängt
      const yI = hF ? 0 : T, xI = lF ? 0 : B, wy = hF ? ton(R0.wand, 0) : ton(R0.wand, -.05), wx = lF ? R0.wand2 : ton(R0.wand2, -.07), SOCKEL = 'rgba(71,85,105,.45)';
      let fy = wy; if (hF) { const g0 = P(0, 0)[0], g1 = P(B, 0)[0]; if (Math.abs(g1 - g0) > 2) { fy = c.createLinearGradient(g0, 0, g1, 0); fy.addColorStop(0, ton(R0.wand, -.06)); fy.addColorStop(1, ton(R0.wand, .05)); } }
      kasten(A, hF ? A : T, 0, BX, hF ? 0 : TY, HW, fy, ton(R0.wand, -.28), SCHNITT); fl([P(0, yI), P(B, yI), P(B, yI, .08), P(0, yI, .08)], SOCKEL);
      kasten(lF ? A : B, hF ? 0 : A, 0, lF ? 0 : BX, hF ? TY : T, HW, ton(R0.wand2, -.3), wx, SCHNITT); fl([P(xI, 0), P(xI, T), P(xI, T, .08), P(xI, 0, .08)], SOCKEL);
      for (const i of R0.items) if (i.art === 'w' && fern(i.seite)) wandItem(i);
      for (const i of R0.items) if (i.typ === 'markierung') OBJ.markierung(i);
      // Einrichtung: Körper sammeln, von hinten nach vorn ordnen, zeichnen
      prims = []; schat = []; for (const i of R0.items) { if (i.art !== 'o' || i.typ === 'markierung' || (i.wand && !fern(i.wand))) continue; const r = OBJ[i.typ](i); if (r && typeof i.key === 'string') hotP(i.key, r); }
      // Schatten auf dem Boden (vor allen Körpern): dunkler Rand direkt am Fuß, dazu ein weicher Schlagschatten vom Fenster weg (Licht von x = B)
      c.save(); pfad([P(0, 0), P(B, 0), P(B, T), P(0, T)]); c.clip();
      for (const [x0, y0, x1, y1, hz] of schat) { const s = Math.min(1.1, hz) * .32, e = .03, fuss = [[x0 - e, y0 - e], [x1 + e, y0 - e], [x1 + e, y1 + e], [x0 - e, y1 + e]];
        fl(huelle(fuss.concat(fuss.map(q => [q[0] - s, q[1] + s * .35])).map(q => P(q[0], q[1]))), hell ? 'rgba(30,41,59,.09)' : 'rgba(0,0,0,.16)'); fl(fuss.map(q => P(q[0], q[1])), hell ? 'rgba(30,41,59,.14)' : 'rgba(0,0,0,.22)'); }
      c.restore();
      const sig = raumK + '|' + phi + '|' + prims.length; if (sig !== folgeSig) { folge = ordne(); folgeSig = sig; }
      for (const nr of folge) { const p = prims[nr]; p.mal(); if (p.nach) for (const f of p.nach) f(); }
      // Die beiden vorderen Wände sind weggeschnitten: Es bleibt nur ein niedriger Sockel
      const SH = .1, sf = ton(R0.wand, -.2), sf2 = ton(R0.wand2, -.12);
      kasten(lF ? B : A, 0, 0, lF ? BX : 0, T, SH, sf, sf2, SCHNITT); kasten(lF ? 0 : A, hF ? T : A, 0, lF ? BX : B, hF ? TY : 0, SH, sf, sf2, SCHNITT);
      // gefunden (✓) bzw. Hinweise (gelb gestrichelt); Maße unabhängig von der Vergrößerung
      const zf = 1 / Math.sqrt(zoom), puls = .55 + .45 * Math.sin(zeit * 5), da = new Set(treffer.map(t => t[0]));
      for (const [key, pts] of treffer) { const [x1, y0] = pts.reduce((a, p) => p[1] < a[1] ? p : a); // Haken am obersten Punkt
        if (gefunden.has(key)) { c.fillStyle = '#16a34a'; c.beginPath(); c.arc(x1, y0, 9 * zf, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2 * zf; c.stroke(); txt('✓', x1, y0 + zf, 12 * zf); }
        else if (tipps) { c.strokeStyle = `rgba(234,179,8,${puls})`; c.lineWidth = 2.5 * zf; c.setLineDash([6 * zf, 4 * zf]); pfad(pts); c.stroke(); c.setLineDash([]); } }
      const fehlt = [...alle()].filter(x => !gefunden.has(x)), versteckt = fehlt.filter(x => !da.has(x)); // versteckt: hängt an einer weggeschnittenen Wand oder zeigt vom Betrachter weg
      if (tipps) for (const i of R0.items) { if (i.art !== 'w' || fern(i.seite)) continue; const ky = [].concat(i.key || [])[0]; if (!ky || !versteckt.includes(ky)) continue; // Hinweis-Punkt auf dem Sockel: „Hier hängt etwas – dreh den Raum“
        const [px, py] = i.seite === 'h' ? P(i.pos, -.075, SH) : i.seite === 'v' ? P(i.pos, T + .075, SH) : i.seite === 'l' ? P(-.075, i.pos, SH) : P(B + .075, i.pos, SH);
        c.fillStyle = `rgba(234,179,8,${puls})`; c.beginPath(); c.arc(px, py, 6 * zf, 0, 7); c.fill(); c.strokeStyle = 'rgba(15,23,42,.6)'; c.lineWidth = 1.5 * zf; c.stroke(); }
      c.restore();
      // Anzeige
      anzeige(W, Hh, R0, fehlt, tipps && versteckt.length ? `Noch ${versteckt.length} von hier aus nicht zu sehen – Raum drehen!` : zoom > 1.001 ? 'Ziehen verschiebt · Pfeile drehen · Antippen erklärt' : 'Wischen dreht den Raum · Antippen erklärt', tipps && versteckt.length);
      zeichneKnoepfe(W, Hh);
    });
    const HILFE_SCHRAEG = 'So geht’s: Du schaust von schräg oben in den Raum. Die beiden vorderen Wände sind weggeschnitten. Wische über das Bild oder tippe auf die runden Pfeile: Der Raum dreht sich und du siehst die anderen Wände. Mit ＋ und − (oder mit zwei Fingern, am PC mit dem Mausrad) holst du alles näher heran. Dann verschiebst du das Bild mit einem Finger und wanderst so durch den Raum. Tippe jede Sicherheitseinrichtung kurz an – ein Fenster erklärt sie. Tipp: Eure Räume können anders aussehen – lasst euch danach alles im echten Raum zeigen!';
    const HILFE_ICH = 'So geht’s: Du stehst im Raum und schaust dich um – wie mit deinen eigenen Augen. Wische nach links oder rechts (oder tippe auf die runden Pfeile), um dich zu drehen; nach oben oder unten wischen hebt und senkt den Blick. Wähle einen Standort oder tippe auf den kleinen Grundriss unten links: Dort gehst du hin. Der gelbe Kegel zeigt, wohin du schaust. Mit zwei Fingern (am PC mit dem Mausrad) siehst du genauer hin. Tippe jede Sicherheitseinrichtung kurz an – ein Fenster erklärt sie.';
    const raumWahl = v.wahl(Object.entries(RAEUME).map(([key, r]) => [key, r.name]), raumK, w => { raumK = w; gefunden = new Set(); zoom = zoomZiel = 1; pan = [0, 0]; phi = phiZiel = 0; TEX.clear(); B = RAEUME[w].B; T = RAEUME[w].T; if (ICH) setzeAnsicht(true); v.amObjektZu(); });
    ansichtWahl = v.wahl([['schraeg', '🏠 Schrägansicht'], ['ich', '🧍 Im Raum stehen']], 'schraeg', w => setzeAnsicht(w === 'ich'));
    ortBox = h('div', { style: 'display:none' }); hilfe = v.text(HILFE_SCHRAEG);
    v.regler.append(v.titel('Fachraum'), raumWahl, v.titel('Ansicht'), ansichtWahl, ortBox, h('div', { class: 'reihe' }, v.knopf('💡 Hinweise zeigen', () => { tipps = !tipps; })), hilfe);
    v.schritte([
      { text: 'Schau dich im <b>Chemieraum</b> um und finde den <b>Not-Aus-Schalter</b>. Wozu dient er?', pruef: () => raumK === 'chemie' && gefunden.has('notaus') },
      { text: 'Finde den <b>Feuerlöscher</b>, die <b>Löschdecke</b> und die <b>Augendusche</b>.', pruef: () => ['feuerloescher', 'loeschdecke', 'augendusche'].filter(x => alle().has(x)).every(x => gefunden.has(x)) && gefunden.has('feuerloescher') },
      { text: 'Wo geht es im Notfall hinaus? Finde <b>Fluchtweg-Schild</b> und <b>Flucht- und Rettungsplan</b>. <b>Drehe</b> den Raum: Gibt es einen zweiten Ausgang?', pruef: () => gefunden.has('fluchtschild') && gefunden.has('fluchtplan') },
      { text: 'Finde <b>alle</b> Sicherheitseinrichtungen im Raum.', ziel: 'Alle gefunden.', pruef: () => [...alle()].every(x => gefunden.has(x)), tipp: '„💡 Hinweise zeigen“ markiert, was noch fehlt. Manches siehst du erst, wenn du den Raum drehst.' },
      { text: 'Wechsle in den Raum eures nächsten Fachs (Physik, Biologie oder Technik). Was ist dort anders?' },
      { text: 'Geht danach durch euren <b>echten Fachraum</b>: Zeigt euch gegenseitig, wo alles hängt.' }
    ]);
    v.live = true;
    v.intern = { raum: w => { raumK = w; gefunden = new Set(); TEX.clear(); B = RAEUME[w].B; T = RAEUME[w].T; if (ICH) setzeAnsicht(true); }, ich: (ja = true) => setzeAnsicht(ja), // Ich-Ansicht für Prüfungen: stehe(x, y, Blick in Grad, Neigung in Grad)
      stehe: (x, y, aGrad = 0, pGrad = 0) => { cam.x = x; cam.y = y; cam.a = aGrad * Math.PI / 180; cam.p = pGrad * Math.PI / 180; ziel = aZiel = pZiel = null; }, kamera: () => ({ ...cam, fov: fov * 180 / Math.PI, F }), fov: g => { fov = g * Math.PI / 180; },
      orte: () => ORTE().map(o => o[0]), gehe: w => { const o = ORTE().find(q => q[0] === w); if (o) { geheZu(o[2], o[3], o[4]); cam.x = ziel.x; cam.y = ziel.y; cam.a = o[4]; cam.p = o[5] || 0; ziel = aZiel = pZiel = null; } }, karte: () => karte(C.w, C.h), tex: () => TEX.size, info: key => INFO[key] && INFO[key][0], finde: (...ks) => ks.forEach(x => gefunden.add(x)), alleFinden: () => alle().forEach(x => gefunden.add(x)), tipps: b => { tipps = b; }, zoom: (zz, x, y) => { setzeZoom(zz, x, y); zoomZiel = zoom; }, alle: () => [...alle()], treffer: () => treffer.map(t => t[0]).filter(Boolean), gefunden: () => [...gefunden],
      drehe: (w, sofort = true) => { phiZiel = w * Math.PI / 180; if (sofort) dreheAuf(phiZiel); }, ansicht: () => ({ phi: phi * 180 / Math.PI, zoom, pan: pan.slice(), teile: prims.length }), knoepfe: () => knoepfe.map(q => ({ id: q.id, x: q.x + q.w / 2, y: q.y + q.h / 2 })),
      punkt: key => { const t = [...treffer].reverse().find(q => q[0] === key); if (!t) return null; const m = t[1].reduce((a, p) => [a[0] + p[0] / t[1].length, a[1] + p[1] / t[1].length], [0, 0]); return [m[0] * zoom + pan[0], m[1] * zoom + pan[1]]; } };
    v.auswertung(() => [v.tabelle(['Einrichtung', 'gefunden', 'Wozu?'], [...alle()].map(x => [INFO[x][0], gefunden.has(x) ? '✅' : '–', INFO[x][1]])),
      v.merke('Wichtig:', 'Im Fachraum wird nur experimentiert, wenn die Lehrkraft es erlaubt. Jede Verletzung, jeder Unfall und jeder Schaden wird sofort gemeldet.')]);
  }
});

// =====================================================================
// Richtig oder falsch? Verhaltensregeln als Bildkarten
// =====================================================================
const REGELN_ALLE = [
  ['allgemein', '🍔🧪', 'Im Fachraum darf man zwischendurch essen und trinken.', false, 'Essen und Trinken sind im Fachraum verboten – Stoffe könnten an Händen oder Lebensmitteln haften.'],
  ['allgemein', '🎒🚪', 'Taschen gehören an den vorgesehenen Platz – nicht in Gänge und Fluchtwege.', true, 'Im Notfall muss jeder schnell und ohne Stolpern hinauskommen.'],
  ['allgemein', '✋👩‍🏫', 'Ich fange erst an zu experimentieren, wenn die Lehrkraft es erlaubt.', true, 'Erst zuhören, dann Material holen, dann mit Erlaubnis beginnen.'],
  ['allgemein', '🩹🤐', 'Kleine Verletzungen muss ich nicht melden.', false, 'Jede Verletzung wird gemeldet und ins Verbandbuch eingetragen – auch ein kleiner Schnitt.'],
  ['allgemein', '🗄️🔍', 'Aus den Schränken darf ich mir selbst Geräte und Stoffe holen.', false, 'Nur nach Anweisung! In den Schränken stehen gefährliche Stoffe und empfindliche Geräte.'],
  ['chemie', '👅🧪', 'Unbekannte Stoffe prüfe ich vorsichtig mit der Zunge.', false, 'Niemals probieren! Geschmacksproben sind im Labor verboten.'],
  ['chemie', '👃🖐️', 'Gerüche prüfe ich, indem ich mir die Luft vorsichtig zufächle.', true, 'Nie die Nase direkt über das Gefäß halten – Dämpfe können reizen oder giftig sein.'],
  ['chemie', '🔥🧪➡️🧑', 'Beim Erhitzen zeigt die Öffnung des Reagenzglases zu meinem Nachbarn.', false, 'Die Öffnung zeigt immer von allen Personen weg – der Inhalt kann herausspritzen.'],
  ['chemie', '👩‍🦰🎀🔥', 'Lange Haare binde ich vor dem Experimentieren zusammen.', true, 'Offene Haare können am Gasbrenner Feuer fangen.'],
  ['chemie', '👀🥽', 'Die Schutzbrille brauche ich nur, wenn ich selbst experimentiere.', false, 'Auch Zuschauende tragen die Schutzbrille – Spritzer fliegen weit.'],
  ['chemie', '🚰🧴', 'Chemikalienreste kippe ich in den Ausguss.', false, 'Reste kommen nach Anweisung in den richtigen Sammelbehälter.'],
  ['chemie', '🏷️🫙', 'Alle Gefäße mit Stoffen müssen beschriftet sein.', true, 'Unbeschriftete Gefäße führen zu gefährlichen Verwechslungen.'],
  ['chemie', '🔥👋', 'Einen brennenden Gasbrenner darf ich kurz allein lassen.', false, 'Ein brennender Brenner bleibt nie unbeaufsichtigt.'],
  ['physik', '🔌⚡', 'Für Versuche darf ich die Steckdose (230 V) direkt benutzen.', false, 'Lebensgefahr! Schülerversuche nur mit Schutzkleinspannung: bis 25 V Wechselspannung bzw. 60 V Gleichspannung.'],
  ['physik', '🔧👩‍🏫✅', 'Erst aufbauen, dann von der Lehrkraft prüfen lassen, dann einschalten.', true, 'So wird ein Kurzschluss oder eine falsche Schaltung erkannt, bevor Strom fließt.'],
  ['physik', '🔦👁️', 'In einen Laserstrahl darf man kurz hineinschauen.', false, 'Niemals in einen Laserstrahl blicken – auch nicht über Spiegel. Das Auge kann dauerhaft geschädigt werden.'],
  ['physik', '🔄⚡', 'Umbauen geht auch, während die Spannung eingeschaltet ist.', false, 'Vor jedem Umbau: Spannung aus!'],
  ['biologie', '🐹🧼', 'Nach dem Umgang mit Tieren, Pflanzen und Präparaten wasche ich die Hände.', true, 'Krankheitserreger und Pflanzensäfte können sonst in den Mund gelangen.'],
  ['biologie', '🍄😋', 'Unbekannte Pflanzen oder Pilze darf ich zum Bestimmen probieren.', false, 'Viele Pflanzen und Pilze sind giftig. Nie in den Mund nehmen!'],
  ['biologie', '🔪➡️', 'Mit dem Skalpell schneide ich immer vom Körper weg.', true, 'Rutscht die Klinge ab, trifft sie dann nicht die Hand.'],
  ['biologie', '🔬☀️', 'Beim Mikroskop darf ich den Spiegel direkt auf die Sonne richten.', false, 'Gebündeltes Sonnenlicht kann das Auge schwer schädigen. Nur Lampe oder Himmelslicht verwenden.'],
  ['technik', '🧤🌀', 'An der Bohrmaschine trage ich Handschuhe zum Schutz.', false, 'Handschuhe können vom Bohrer erfasst werden – die Hand wird mitgerissen. An der Bohrmaschine keine Handschuhe!'],
  ['technik', '🗜️🔩', 'Das Werkstück spanne ich fest ein, bevor ich bohre.', true, 'Ein loses Werkstück kann sich mitdrehen und verletzen.'],
  ['technik', '💍🧣', 'Schmuck und lose Kleidung lege ich vor der Arbeit an Maschinen ab.', true, 'Alles, was herabhängt, kann von drehenden Teilen erfasst werden.'],
  ['technik', '✋🌀', 'Späne entferne ich bei laufender Maschine mit der Hand.', false, 'Späne sind scharf. Erst Maschine aus, dann mit Pinsel oder Handfeger entfernen.'],
  ['notfall', '🔔🎒', 'Bei Feueralarm packe ich erst in Ruhe meine Sachen ein.', false, 'Alles liegen lassen und sofort ruhig den Raum verlassen.'],
  ['notfall', '🛗🔥', 'Im Brandfall benutze ich keinen Aufzug.', true, 'Aufzüge können stecken bleiben oder in den Rauch fahren.'],
  ['notfall', '💨🧎', 'Bei Rauch im Flur bewege ich mich gebückt – unten ist mehr Atemluft.', true, 'Heißer Rauch steigt nach oben.'],
  ['notfall', '📍👥', 'Am Sammelplatz bleibe ich bei meiner Klasse, bis alle gezählt sind.', true, 'Nur so weiß die Feuerwehr, ob noch jemand im Gebäude ist.'],
  ['notfall', '⚡🧍', 'Hat jemand einen Stromunfall, ziehe ich ihn sofort mit den Händen weg.', false, 'Nie anfassen, solange die Person unter Strom stehen kann – zuerst den Not-Aus drücken und Hilfe holen.'],
  ['notfall', '☎️🚑', 'Den Notruf für Feuerwehr und Rettungsdienst erreiche ich unter 112.', true, '112 – kostenlos, auch ohne Guthaben. Wo? Was ist passiert? Wie viele Verletzte? Warten auf Rückfragen.'],
  ['notfall', '🤕👩‍🏫', 'Ist die Lehrkraft selbst verletzt, hole ich sofort eine andere Lehrkraft.', true, 'Schnell Hilfe holen – Nachbarraum, Sekretariat oder Lehrerzimmer.'],
  ['technik', '🚪🛠️', 'Den Maschinenraum darf ich allein betreten, wenn ich nur kurz etwas holen will.', false, 'Den Maschinenraum betritt man nur mit Erlaubnis und Aufsicht der Lehrkraft – nie, wenn dort Maschinen laufen.'],
  ['technik', '🔨🎮', 'Werkzeuge sind kein Spielzeug.', true, 'Mit Werkzeugen wird nur gearbeitet – nicht herumgefuchtelt, geworfen oder gespielt.'],
  ['technik', '🪛🔧', 'Mit einem Schraubendreher darf ich auch meißeln oder hebeln.', false, 'Jedes Werkzeug hat seinen Zweck: Schraubendreher sind keine Stemmeisen, Zangen keine Schraubenschlüssel. Sonst rutscht man ab.'],
  ['technik', '🔧⚠️', 'Beschädigtes Werkzeug lege ich einfach zurück in den Schrank.', false, 'Beschädigtes Werkzeug sofort der Lehrkraft melden und abgeben.'],
  ['technik', '↔️🌀', 'Bei laufenden Maschinen halten alle anderen mindestens eine Armlänge Abstand.', true, 'Niemand darf an der Maschine abgelenkt oder angestoßen werden.'],
  ['technik', '🧣👠', 'Schal und hohe Schuhe sind im Werkraum kein Problem.', false, 'Eng anliegende Kleidung und feste, flache Schuhe tragen; Schal ab, Ärmel hochkrempeln.'],
  ['technik', '🎧🔊', 'Beim Arbeiten im Werkraum höre ich über Kopfhörer Musik.', false, 'Wer Musik hört, hört keine Warnung. Keine Kopfhörer im Werkraum.'],
  ['technik', '🧰🪑', 'Am Ende der Stunde: Werkzeug wegräumen, Werkbank und Boden absaugen.', true, 'Holzstaub wird abgesaugt – nicht gefegt oder weggepustet, denn er schadet der Lunge. Ordnung verhindert Stolpern und verlorenes Werkzeug.'],
  ['technik', '🔊🦻', 'An lauten Maschinen trage ich Gehörschutz.', true, 'Lärm schädigt das Gehör für immer. Gehörschutz gehört an lauten Maschinen zur Schutzausrüstung – genau wie die Schutzbrille.'],
  ['technik', '🪚👩‍🏫', 'An der Kreissäge darf ich arbeiten, wenn die Lehrkraft daneben steht.', false, 'Kreissägen sind in der Schule für alle unter 18 Jahren verboten. Daran arbeitet nur die Lehrkraft.'],
  ['biologie', '🐶🦎', 'Mein Haustier darf ich jederzeit mit in den Biologieraum bringen.', false, 'Tiere kommen nur nach Absprache mit der Lehrkraft in die Schule, gefährliche Tiere nie. Allergien und Krankheiten müssen vorher geklärt sein.'],
  ['allgemein', '🏃‍♂️🤼', 'Im Fachraum darf ich rennen und schubsen, wenn gerade nichts aufgebaut ist.', false, 'Rennen und Schubsen sind im Fachraum immer verboten.'],
  ['allgemein', '🚪⏳', 'Den Fachraum betreten wir erst zusammen mit der Lehrkraft.', true, 'Vor dem Fachraum warten – drinnen könnten Geräte oder Stoffe stehen.'],
  ['schulalltag', '🤒🏠', 'Mit Fieber oder Durchfall komme ich trotzdem zur Schule.', false, 'Zu Hause bleiben und die Schule informieren. Bei Magen-Darm erst wiederkommen, wenn man 48 Stunden ohne Beschwerden war. Bei manchen Krankheiten ist eine ärztliche Bescheinigung nötig.'],
  ['schulalltag', '🧼🤧', 'Ich niese in die Armbeuge und wasche regelmäßig die Hände.', true, 'So verbreiten sich Krankheitserreger viel weniger.'],
  ['schulalltag', '🚗🚸', 'Zwischen parkenden Autos kann ich gut über die Straße gehen.', false, 'Dort wird man zu spät gesehen. Straße an Ampel oder Zebrastreifen überqueren.'],
  ['schulalltag', '🚌💺', 'Im Schulbus bleibe ich während der Fahrt sitzen.', true, 'Beim Bremsen fällt man sonst durch den Bus. Beim Einsteigen nicht drängeln.'],
  ['schulalltag', '🕴️❓', 'Eine fremde Person auf dem Schulhof spreche ich selbst an und zeige ihr den Weg.', false, 'Nicht selbst ansprechen und keine persönlichen Daten nennen – Lehrkraft oder Sekretariat informieren.'],
  ['schulalltag', '🧳🔪', 'Messer und andere Waffen haben in der Schule nichts zu suchen.', true, 'In der Schule gilt ein Waffenverbot.'],
  ['schulalltag', '📱📸', 'Ich darf Mitschülerinnen und Mitschüler ohne Erlaubnis fotografieren und Fotos verschicken.', false, 'Jede Person hat das Recht am eigenen Bild. Nur mit Erlaubnis – und die Handyregeln der Schule beachten.'],
  ['sport', '💍🤸', 'Beim Sport lege ich Schmuck und Uhr ab.', true, 'Schmuck kann hängen bleiben und zu schweren Verletzungen führen.'],
  ['sport', '🤸🏃', 'Aufwärmen ist überflüssig, wenn man fit ist.', false, 'Aufwärmen schützt vor Zerrungen und Verletzungen.'],
  ['sport', '✂️➡️', 'Mit dem Cuttermesser schneide ich immer vom Körper weg und auf einer festen Unterlage.', true, 'Und nach Gebrauch die Klinge einfahren und sicher wegräumen.'],
  ['sport', '🏊🤿', 'Im Schwimmbad gehe ich erst ins Wasser, wenn die Lehrkraft es erlaubt.', true, 'Nicht schubsen, nicht untertauchen, auf die Lehrkraft hören.'],
  ['schulalltag', '🧨🌲', 'Einen verdächtigen Gegenstand im Wald hebe ich auf und bringe ihn mit.', false, 'Nicht anfassen, Abstand halten, andere warnen und die Lehrkraft informieren.']
];
// Passendes Normzeichen zu einer Karte (aus den Symbolen der Karte abgeleitet); ohne passendes Zeichen bleibt das Bildsymbol
const REGELN = REGELN_ALLE.filter(r => !['schulalltag', 'sport'].includes(r[0]));
// Nur Zeichen, die zur Aussage passen: kein Fluchtweg-Zeichen auf „rennen“ oder „allein betreten“; Sammelplatz = E007; P001 (allgemeines Verbot) ohne Bildzeichen.
const ZUORDNUNG = [['🍔', 'verbot', 'essen'], ['🥽', 'gebot', 'brille'], ['🧼', 'gebot', 'haende'], ['🔌', 'warn', 'blitz'], ['⚡', 'warn', 'blitz'], ['🔦', 'warn', 'laser'], ['🧤', 'verbot', 'handschuh'],
  ['📱', 'verbot', 'handy'], ['☎️', 'rettung', 'telefon'], ['🔔', 'brand', 'melder'], ['🎒', 'warn', 'stolpern'], ['🩹', 'rettung', 'kreuz'], ['🤕', 'rettung', 'kreuz'], ['🔥', 'warn', 'flamme'], ['🦻', 'gebot', 'gehoer'],
  ['📍', 'rettung', 'sammel'], ['💍', 'gebot', 'ausruf'], ['🧣', 'gebot', 'ausruf'], ['🌀', 'warn', 'ausruf'], ['🔴', 'brand', 'notaus'], ['👅', 'verbot', 'essen'], ['🚰', 'verbot', 'keins']];
const zeichenZu = sym => { const t = ZUORDNUNG.find(([e]) => sym.includes(e)); return t ? [t[1], t[2]] : null; };
const RG = { allgemein: '🏫 Allgemein', chemie: '⚗️ Chemie', physik: '⚡ Physik', biologie: '🌱 Biologie', technik: '🛠️ Technik', notfall: '🚨 Notfall im Fachraum' }; // Schulweg, Alltag, Sport: jetzt in der Belehrungen-App
// ---------- Kleine Szenen zu den Regelkarten (eigene Zeichnung im Stil des Suchbilds; Einheit 10 cm, Ursprung = Boden in der Bildmitte, y nach oben negativ) ----------
// Die Szene zeigt nur, worum es geht – ob die Aussage stimmt, verrät sie nicht. Personen zeichnet L.mal.figur (figur.js).
const SZ = { // Requisiten
  tisch(k, x, w, d) { // Labortisch: Arbeitsplatte, Oberkante bei −9,2
    const n = Math.max(2, Math.round(w / 5)); RL(k, x + .5, -8.7, w - 1, 8.7, d ? '#46546a' : '#e3e9ee'); R(k, x + .5, -8.7, w - 1, .55, 'rgba(15,23,42,.18)'); R(k, x + .9, -.7, w - 1.8, .7, d ? '#1b222c' : '#7f8a96'); /* Unterschrank: Fronten, Schatten unter der Platte, zurückgesetzter Sockel */
    for (let i = 1; i < n; i++) { R(k, x + i * w / n - .05, -8.1, .1, 7.4, 'rgba(15,23,42,.3)'); R(k, x + i * w / n + .05, -8.1, .06, 7.4, 'rgba(255,255,255,.18)'); }
    for (let i = 0; i < n; i++) { const gx = x + (i + .5) * w / n - .6; R(k, gx + .05, -7.12, 1.2, .22, 'rgba(15,23,42,.3)', .1); RL(k, gx, -7.3, 1.2, .22, '#b8c2cc', .1); }
    RL(k, x, -9.2, w, .65, '#454f5c', .15); kante(k, x + .1, -9.2, w - .2, .3); },
  glas(k, x, y, w, hh, f, fuell = .5) { // Becherglas, Standfläche bei y
    k.fillStyle = 'rgba(255,255,255,.4)'; L.rr(k, x, y - hh, w, hh, .16); k.fill(); R(k, x + .09, y - hh * fuell, w - .18, hh * fuell - .07, f, .1); R(k, x + .09, y - hh * fuell, w - .18, .12, ton(f, .4));
    R(k, x + .09, y - hh * fuell, w - .18, hh * fuell - .07, 'rgba(0,0,0,.08)', .1); R(k, x + w * .55, y - hh * fuell + .12, w * .3, hh * fuell - .3, 'rgba(0,0,0,.08)', .1); /* Flüssigkeit rund: rechts dunkler */
    k.strokeStyle = 'rgba(110,130,150,.95)'; k.lineWidth = .09; L.rr(k, x, y - hh, w, hh, .16); k.stroke(); O(k, 'rgba(255,255,255,.35)', x + w / 2, y - hh, w / 2, .12); S(k, 'rgba(110,130,150,.95)', .07, [x - .1, y - hh - .1, x + .08, y - hh]); k.lineCap = 'butt'; /* Rand mit Ausguss */
    for (let i = 1; i < 4; i++) S(k, 'rgba(110,130,150,.7)', .04, [x + w - .5, y - hh * (.2 + i * .17), x + w - .15, y - hh * (.2 + i * .17)]); k.lineCap = 'butt'; /* Skala */
    R(k, x + w * .17, y - hh + .25, .1, hh - .6, 'rgba(255,255,255,.75)'); R(k, x + w * .3, y - hh + .4, .05, hh - .9, 'rgba(255,255,255,.35)'); },
  flasche(k, x, y, f, etikett, ghs) { // Vorratsflasche mit Schraubdeckel, Standfläche bei y
    const fg = k.createLinearGradient(x - .8, 0, x + .8, 0); fg.addColorStop(0, ton(f, -.35)); fg.addColorStop(.35, ton(f, -.05)); fg.addColorStop(.7, ton(f, .15)); fg.addColorStop(1, ton(f, -.25)); /* Glasflasche: runder Körper, Glanzstreifen, geriffelter Deckel */
    k.fillStyle = fg; k.beginPath(); k.moveTo(x - .8, y); k.lineTo(x - .8, y - 2.1); k.quadraticCurveTo(x - .8, y - 2.8, x - .32, y - 3); k.lineTo(x - .32, y - 3.5); k.lineTo(x + .32, y - 3.5); k.lineTo(x + .32, y - 3); k.quadraticCurveTo(x + .8, y - 2.8, x + .8, y - 2.1); k.lineTo(x + .8, y); k.closePath(); k.fill();
    R(k, x + .42, y - 2.2, .12, 1.9, 'rgba(255,255,255,.4)', .06); S(k, 'rgba(255,255,255,.35)', .08, [x + .2, y - 2.85, x + .45, y - 2.5]); k.lineCap = 'butt'; RL(k, x - .42, y - 3.85, .84, .45, '#3a4556', .1, true); for (let i = 1; i < 5; i++) R(k, x - .42 + i * .17, y - 3.8, .03, .35, 'rgba(0,0,0,.3)');
    if (etikett) { R(k, x - .66, y - 1.85, 1.32, 1.45, '#f8fafc', .06); S(k, '#475569', .08, [x - .46, y - 1.55, x + .2, y - 1.55]); S(k, '#94a3b8', .06, [x - .46, y - 1.28, x + .46, y - 1.28]); k.lineCap = 'butt'; if (ghs) piktogramm(k, ghs, x, y - .8, .34); else { S(k, '#94a3b8', .06, [x - .46, y - 1.02, x + .3, y - 1.02]); k.lineCap = 'butt'; } } },
  gestell(k, x, y) { // Reagenzglasgestell mit drei Gläsern
    for (let i = 0; i < 3; i++) { const tx = x + .75 + i * 1.1; k.fillStyle = 'rgba(255,255,255,.45)'; L.rr(k, tx - .3, y - 3.5, .6, 3.3, .3); k.fill(); R(k, tx - .23, y - 1.9 + i * .3, .46, 1.62 - i * .3, ['#f472b6', '#facc15', '#34d399'][i], .22); k.strokeStyle = 'rgba(110,130,150,.95)'; k.lineWidth = .08; L.rr(k, tx - .3, y - 3.5, .6, 3.3, .3); k.stroke(); }
    RL(k, x, y - 2.3, 3.7, .36, HOLZ[1], .08); kante(k, x + .05, y - 2.3, 3.6, .4); RL(k, x, y - .42, 3.7, .42, HOLZ[2], .08); RL(k, x + .08, y - 2.3, .3, 2.3, HOLZ[2], 0, true); RL(k, x + 3.32, y - 2.3, .3, 2.3, HOLZ[2], 0, true); },
  tuer(k, x, f, d, o = {}) { // Zimmertür (10 breit) mit Zarge; o.glas = Sichtfenster, o.links = Drücker links
    RL(k, x - .5, -21, 11, 21, d ? '#59647a' : '#b3bcc5', 0, true); RL(k, x, -20.5, 10, 20.5, f, 0, true); R(k, x + (o.links ? 9 : 0), -20.5, 1, 20.5, 'rgba(15,23,42,.12)'); R(k, x, -20.5, 10, .3, 'rgba(15,23,42,.25)'); R(k, x, -1.6, 10, 1.6, 'rgba(255,255,255,.12)'); /* Zarge, Türblatt, Falz, Trittschutz */
    if (o.glas) { R(k, x + 2.4, -18.2, 5.2, 7.4, d ? '#24344a' : '#cfe4f1', .2); P(k, 'rgba(255,255,255,.3)', [x + 3.2, -18.2, x + 4.6, -18.2, x + 3.2, -10.8, x + 2.4, -10.8]); } else { k.strokeStyle = 'rgba(255,255,255,.2)'; k.lineWidth = .12; k.strokeRect(x + 1.9, -18.9, 6.4, 7.4); } k.strokeStyle = 'rgba(255,255,255,.2)'; k.lineWidth = .12; k.strokeRect(x + 1.9, -8.6, 6.4, 6.8);
    const dx = o.links ? x + 1 : x + 8.45; RL(k, dx, -10.7, .55, 1.5, '#a3adb8', .15, true); R(k, (o.links ? dx : dx - 1.2) + .1, -10.2, 1.75, .38, 'rgba(15,23,42,.3)', .19); RL(k, o.links ? dx : dx - 1.2, -10.35, 1.75, .38, '#e7ecf1', .19); },
  bank(k, xm) { k.save(); k.translate(xm - 53.5, 0); werkbank(k); k.restore(); }, // Hobelbank (16 breit, Arbeitsfläche bei −9), Mitte bei xm
  hammer(k) { RL(k, -.22, -2.7, .44, 3.4, HOLZ[1], .18, true); RL(k, -1, -3.35, 2, .9, '#5b6573', .14); R(k, -1, -3.35, .25, .9, 'rgba(255,255,255,.25)', .1); R(k, .78, -3.35, .22, .9, 'rgba(0,0,0,.25)', .1); R(k, -.3, -2.55, .6, .14, '#7a5230'); }, // Schlosserhammer: Stiel entlang −y, Kopf oben (Bahn und Finne, Keil im Stiel)
  note(k, x, y, g, f) { k.save(); k.translate(x, y); k.scale(g, g); k.fillStyle = f; k.beginPath(); k.ellipse(0, 0, .42, .3, -.35, 0, 7); k.fill(); S(k, f, .13, [.36, -.05, .36, -1.7, 1.05, -1.25]); k.lineCap = 'butt'; k.restore(); }
};
let szLicht = 1; // Personen im dunklen Design etwas gedämpft, damit sie nicht aus dem Bild leuchten
const F = (c, x, y, s, o = {}) => M.figur(c, x, y, s, szLicht !== 1 && o.licht == null ? { ...o, licht: szLicht } : o);
const SZENEN = {
  melden(k, t, d) { SZ.tisch(k, -5, 12, d); SZ.glas(k, -3.2, -9.2, 2.2, 2.7, '#60a5fa', .55); SZ.gestell(k, 1.6, -9.2);
    F(k, -10.5, 0, 1, { farbe: '#f59e0b', haare: 'locken', haarFarbe: 'schwarz', haut: 'braun', armV: [-9.3 + Math.sin(t * 2.2) * .25, -17.2], handWV: -1.35, mund: 'laecheln' });
    F(k, 12.5, 0, 1, { blick: -1, groesse: 1.07, kleidung: 'hemd', farbe: '#5b7fa6', hose: '#2f3a4f', schuh: '#3d4652', sohle: '#1f2937', haare: 'bob', haarFarbe: 'rot', haut: 'hell', armV: [9.3, -11.3], handWV: -.45 }); },
  schrank(k, t, d) { const f = d ? '#4b5a6e' : '#c6d0da'; R(k, 1, -21, 11.6, 21, f, .15); R(k, 1.6, -20.4, 10.4, 19.6, d ? '#1f2835' : '#f1f5f8'); for (const y of [-14, -8.6, -3.2]) R(k, 1.6, y, 10.4, .38, f);
    SZ.flasche(k, 3.4, -14, '#8a5a2b', true, 'GHS05'); SZ.flasche(k, 5.6, -14, '#3f7fbf', true); SZ.glas(k, 7.3, -14, 1.9, 2.3, '#a78bfa', .4); SZ.flasche(k, 10.4, -14, '#8a5a2b', true, 'GHS02');
    SZ.flasche(k, 5.1, -8.6, '#2f9e6e', true, 'GHS07'); SZ.flasche(k, 7.4, -8.6, '#8a5a2b', true); SZ.glas(k, 9.2, -8.6, 2.2, 2.9, '#fbbf24', .6); R(k, 2.6, -6, 4.2, 2.8, '#d9c7a3', .15); R(k, 7.6, -5.6, 3.6, 2.4, '#9db4c8', .15);
    P(k, ton(d ? '#4b5a6e' : '#c6d0da', -.14), [12.6, -21, 16.2, -19.8, 16.2, 1.2, 12.6, 0]); R(k, 15.3, -10.6, .45, 1.6, '#8d98a3', .15);
    F(k, -2.6, 0, 1, { farbe: '#e0527a', haare: 'zopf', haarFarbe: 'dunkelbraun', haut: 'mittel', neigung: .1, kopfNeig: .08, armH: [4.75, -10.3], handWH: .05, handH: 'griff' }); }, /* greift die grüne Flasche am Bauch, der andere Arm hängt locker */
  rennen(k, t) { const ph = (t * 1.05) % 1;
    const st = Math.sin(t * 4) * .5; /* vorn: wird geschubst, stolpert mit Ausfallschritt und reißt die Arme zum Abfangen nach vorn; hinten: rennt heran und drückt beide Handflächen gegen den Rücken */
    F(k, 3.8, -.5, 1, { fussV: [1.9, -.15 - Math.max(0, st) * .3], fussH: [-2.6, -2.2 + st * .4], neigung: .5, farbe: '#38bdf8', haare: 'kurz', haarFarbe: 'braun', haut: 'mittel', hose: '#334155', mund: 'offen', kopfNeig: -.25,
      armV: [9.3, -11.0], handWV: .45, handV: 'flach', armH: [8.9, -12.3], handWH: .3, handH: 'flach' });
    F(k, -1.3, .4, 1, { lauf: ph, neigung: .3, farbe: '#ef4444', haare: 'lang', haarFarbe: 'blond', wehen: .55, haut: 'hell', hose: '#3a4a63', mund: 'laecheln', armV: [3.9, -12.85], handWV: -1.04, handV: 'stoss', armH: [3.25, -11.75], handWH: -1.04, handH: 'stoss' }); },
  warten(k, t, d) { SZ.tuer(k, 5.5, '#7f97a6', d); R(k, .8, -14.4, 3.6, 1.9, '#f8fafc', .15); S(k, '#334155', .18, [1.3, -13.75, 3.5, -13.75]); S(k, '#94a3b8', .1, [1.3, -13.1, 3.9, -13.1]); k.lineCap = 'butt';
    F(k, -9.5, 0, 1, { farbe: '#22a37a', kleidung: 'hoodie', haare: 'kopftuch', tuch: '#6d5bd0', haut: 'oliv', hose: '#2f3a4f' });
    F(k, -3, 0, 1, { farbe: '#f59e0b', haare: 'seite', haarFarbe: 'schwarz', haut: 'dunkel', stand: 'h', kopfNeig: Math.sin(t * .9) * .06, armV: [-1.2, -11.2], handWV: -.9 }); },
  faecheln(k, t, d) { SZ.tisch(k, 4.5, 11, d); SZ.flasche(k, 8, -9.2, '#8a5a2b', true, 'GHS07'); SZ.glas(k, 11, -9.2, 2.2, 2.6, '#f472b6', .5);
    const w = Math.sin(t * 5); for (let i = 0; i < 3; i++) { const u = ((t * .5 + i / 3) % 1), x = 2.4 - u * 2.6, y = -12.9 - u * 1.6; k.globalAlpha = .55 * Math.sin(u * Math.PI); S(k, '#94a3b8', .13, [x, y, x - .35, y - .4, x + .1, y - .8, x - .3, y - 1.2]); } k.globalAlpha = 1; k.lineCap = 'butt';
    F(k, -3.5, 0, 1, { farbe: '#7c5cd6', haare: 'dutt', haarFarbe: 'hellbraun', haut: 'hell', brille: true, armH: [2.1, -10.9], handWH: 0, handH: 'griff', halteH: (c, wi) => { c.translate(.45, 0); c.rotate(-wi); SZ.glas(c, -.55, 1.25, 2, 2.5, '#fde68a', .45); }, armV: [.9 + w * .8, -13.7 - Math.abs(w) * .25], handWV: -1.25, handV: 'flach' }); },
  etikett(k, t, d) { SZ.tisch(k, -13, 26, d); SZ.flasche(k, -9.5, -9.2, '#8a5a2b', true, 'GHS05'); SZ.flasche(k, -5.5, -9.2, '#3f7fbf', true, 'GHS07'); SZ.glas(k, -2.4, -9.2, 2.6, 3.2, '#a7f3d0', .55); R(k, -1.9, -11.3, 1.6, 1, '#f8fafc', .06); S(k, '#475569', .08, [-1.65, -11, -.8, -11]); S(k, '#94a3b8', .06, [-1.65, -10.7, -.55, -10.7]); k.lineCap = 'butt';
    SZ.flasche(k, 3, -9.2, '#2f9e6e', true, 'GHS02'); SZ.flasche(k, 7, -9.2, '#8a5a2b', true, 'GHS09'); SZ.flasche(k, 10.6, -9.2, '#64748b', true); },
  pruefen(k, t, d) { SZ.tisch(k, -6.5, 13, d);
    R(k, -5.2, -11.9, 4.2, 2.7, '#e8ecef', .2); R(k, -4.8, -11.5, 2.1, 1, '#0f172a', .1); S(k, '#4ade80', .14, [-4.5, -11, -3.9, -11]); O(k, '#475569', -2, -11, .42); O(k, '#dc2626', -4.4, -9.75, .2); O(k, '#2563eb', -3.4, -9.75, .2);
    R(k, 2.1, -9.6, 2.6, .4, HOLZ[1], .08); R(k, 3.05, -10.3, .7, .7, '#9aa5b1', .08); O(k, 'rgba(253,224,71,.35)', 3.4, -11, 1.25); O(k, '#fde68a', 3.4, -11, .72); O(k, '#fffbeb', 3.2, -11.2, .26);
    S(k, '#dc2626', .14, [-4.4, -9.65, -4.4, -9.35, 1, -9.38, 2.3, -9.62]); S(k, '#2563eb', .14, [-3.4, -9.65, -3.2, -9.45, 3.2, -9.3, 4.5, -9.62]); k.lineCap = 'butt';
    F(k, -11.5, 0, 1, { farbe: '#22a37a', haare: 'kurz', haarFarbe: 'blond', haut: 'hell', armH: [-6, -10.4], handWH: .25, mund: 'neutral' });
    F(k, 11.5, 0, 1, { blick: -1, groesse: 1.07, kleidung: 'pulli', farbe: '#8a5cc7', hose: '#374151', schuh: '#3d4652', sohle: '#1f2937', haare: 'locken', haarFarbe: 'schwarz', haut: 'braun', neigung: .12, armV: [6.2, -11.3], handWV: .2, kopfNeig: .1 }); },
  pilz(k, t, d) { SZ.tisch(k, 3.5, 12, d); const pilz = (c, x, y, g, f) => { c.save(); c.translate(x, y); c.scale(g, g); c.fillStyle = '#f3ead8'; c.beginPath(); c.moveTo(-.28, 0); c.quadraticCurveTo(-.38, -.8, -.22, -1.3); c.lineTo(.22, -1.3); c.quadraticCurveTo(.38, -.8, .28, 0); c.closePath(); c.fill(); c.fillStyle = f; c.beginPath(); c.moveTo(-1.05, -1.2); c.bezierCurveTo(-1, -2.35, 1, -2.35, 1.05, -1.2); c.quadraticCurveTo(0, -1.02, -1.05, -1.2); c.fill(); c.fillStyle = ton(f, -.2); c.beginPath(); c.moveTo(-1.05, -1.2); c.quadraticCurveTo(0, -1.02, 1.05, -1.2); c.quadraticCurveTo(0, -1.45, -1.05, -1.2); c.fill(); c.restore(); };
    P(k, HOLZ[2], [6.2, -9.2, 12.2, -9.2, 11.5, -11.1, 6.9, -11.1]); for (let i = 0; i < 5; i++) S(k, HOLZ[3], .1, [6.6 + i * 1.3, -9.3, 7.1 + i * 1.1, -11]); S(k, HOLZ[3], .22, [7.2, -11, 9.2, -13.3, 11.2, -11]); k.lineCap = 'butt';
    pilz(k, 8, -10.9, 1.05, '#b45f3c'); pilz(k, 9.7, -10.9, .9, '#c79a54'); pilz(k, 10.7, -10.9, .75, '#b45f3c'); R(k, 6.9, -11.15, 4.6, .3, HOLZ[1], .1);
    F(k, -4, 0, 1, { farbe: '#3b82c4', kleidung: 'hoodie', haare: 'seite', haarFarbe: 'rot', haut: 'hell', mund: 'offen', kopfNeig: -.05, armV: [-1.5, -13.9], handWV: -1.0, handV: 'faust', halteV: c => { c.translate(.45, 0); c.rotate(1.2); pilz(c, 0, .5, .95, '#c0392b'); O(c, '#fdf2f2', -.35, -1.25, .13); O(c, '#fdf2f2', .3, -1.5, .11); } }); },
  skalpell(k, t, d) { SZ.tisch(k, -3, 16, d); R(k, .2, -9.75, 7.6, .6, '#cbd5e1', .2); R(k, .5, -9.62, 7, .22, '#94a3b8', .1);
    k.fillStyle = '#7fb35a'; k.beginPath(); k.moveTo(1.6, -9.72); k.bezierCurveTo(2.6, -10.9, 5.4, -10.9, 6.6, -9.72); k.closePath(); k.fill(); S(k, '#5f9440', .09, [1.9, -9.76, 6.3, -9.76]); S(k, '#d9efc6', .08, [4.1, -9.8, 4.1, -10.5]);
    S(k, '#16a34a', .2, [6.6, -11.9, 10.4, -11.9]); P(k, '#16a34a', [10.2, -12.5, 11.4, -11.9, 10.2, -11.3]); k.lineCap = 'butt';
    F(k, -7.5, 0, 1, { farbe: '#f97362', haare: 'lang', haarFarbe: 'schwarz', haut: 'oliv', brille: true, neigung: .16, kopfNeig: .2, armH: [-1.2, -10.05], handWH: .1, handH: 'flach', armV: [-2.4, -10.7], handWV: .32, handV: 'griff', halteV: c => { R(c, .1, -.13, 1.5, .26, '#64748b', .1); P(c, '#e2e8f0', [1.6, -.13, 2.9, .02, 2.5, .2, 1.6, .13]); } }); },
  mikroskop(k, t, d) { R(k, 4.5, -18.9, 11.4, 9.9, d ? '#5d6878' : '#fbfaf6', .15); const g = k.createLinearGradient(0, -18.4, 0, -9.5); g.addColorStop(0, d ? '#27456e' : '#8fc9ee'); g.addColorStop(1, d ? '#3a5578' : '#e4f2f8'); k.fillStyle = g; k.fillRect(5, -18.4, 10.4, 8.9); R(k, 10, -18.4, .4, 8.9, d ? '#5d6878' : '#fbfaf6');
    O(k, 'rgba(253,224,71,.3)', 12.7, -15.4, 2.3 + Math.sin(t * 2) * .12); O(k, '#fde047', 12.7, -15.4, 1.35); R(k, 4, -9.6, 12.4, .5, d ? '#6d7888' : '#e6e2d9', .12);
    SZ.tisch(k, -11, 20, d); P(k, 'rgba(253,224,71,.5)', [11.6, -14.6, 12.3, -14.2, -1.55, -10.05, -1.95, -10.5]);
    R(k, -4.4, -9.75, 5.2, .58, '#2b3442', .2); S(k, '#3d4756', .85, [.1, -9.8, .35, -12.6, -.6, -15]); R(k, -4.2, -11.75, 3.9, .3, '#1f2733', .08); R(k, -3.6, -12, .9, .14, '#bfe3f5');
    k.save(); k.translate(-1.2, -14.2); k.rotate(.2); R(k, -.55, -2.6, 1.1, 3.4, '#4b5563', .15); R(k, -.42, -3.5, .84, 1, '#1f2733', .12); R(k, -.36, .8, .72, .95, '#aab4be', .1); R(k, -.55, -2.6, .3, 3.4, '#6b7480', .1); k.restore(); O(k, '#6b7480', .35, -11.4, .5); O(k, '#aab4be', .3, -11.45, .22);
    k.save(); k.translate(-2, -10.35); k.rotate(-.5); O(k, '#64748b', 0, 0, .78, .2); O(k, '#fef08a', 0, -.04, .6, .13); k.restore(); S(k, '#3d4756', .14, [-2, -10.3, -2, -9.75]); k.lineCap = 'butt'; },
  haustier(k, t, d) { SZ.tuer(k, 6, '#6f9a7e', d); R(k, 1.4, -14.4, 3.6, 1.9, '#f8fafc', .15); S(k, '#166534', .18, [1.9, -13.75, 4, -13.75]); S(k, '#94a3b8', .1, [1.9, -13.1, 4.5, -13.1]); k.lineCap = 'butt';
    F(k, -5, 0, 1, { farbe: '#f59e0b', haare: 'zopf', haarFarbe: 'schwarz', haut: 'braun', hose: '#3a4a63', mund: 'laecheln', armV: [-3.4, -7.3], handWV: Math.PI / 2, handV: 'faust', halteV: c => { c.rotate(-Math.PI / 2); S(c, '#475569', .28, [-1.3, 1.2, -.6, .5, .6, .5, 1.3, 1.2]); c.lineCap = 'butt'; R(c, -3, 1.1, 6, 4.3, '#5b8fd1', .7); R(c, -3, 1.1, 6, 1.2, '#74a5e2', .6); R(c, .4, 2, 2.1, 2.9, '#1e293b', .25);
      O(c, '#d8a25e', 1.45, 3.8, .78, .7); P(c, '#d8a25e', [.8, 3.5, .85, 2.75, 1.3, 3.2]); P(c, '#d8a25e', [2.1, 3.5, 2.05, 2.75, 1.6, 3.2]); O(c, '#1f2937', 1.18, 3.75, .09); O(c, '#1f2937', 1.72, 3.75, .09); for (let i = 0; i < 4; i++) R(c, .68 + i * .5, 2, .09, 2.9, '#cbd5e1'); for (let i = 0; i < 3; i++) R(c, -2.2 + i * .7, 2.6, .35, 1.2, '#3f6fb0', .15); } }); },
  spannen(k, t, d) { k.scale(1.45, 1.45); R(k, -1.1, -4.6, 2.2, 6.5, '#8a949e'); R(k, -1.1, -4.6, .6, 6.5, '#aab4be'); R(k, -7.5, -5.4, 15, .9, '#27496b', .2); R(k, -7.5, -5.4, 15, .3, '#3a6d9c', .15);
    R(k, -5, -6.4, 10.4, 1, '#1c64a8', .12); R(k, -4.3, -8.7, 1.2, 2.4, '#2575bd', .1); R(k, 2.5, -8.7, 1.2, 2.4, '#2575bd', .1); R(k, -3.2, -8.5, .16, 2, '#cdd5dc'); R(k, 2.44, -8.5, .16, 2, '#cdd5dc'); S(k, '#aab4be', .3, [3.7, -7.5, 6.6, -7.5]); S(k, '#6b7480', .26, [6.6, -8.7, 6.6, -6.3]); k.lineCap = 'butt'; O(k, '#3d4756', 6.6, -8.7, .26); O(k, '#3d4756', 6.6, -6.3, .26);
    R(k, -3.04, -8.3, 5.48, 1.7, HOLZ[0], .05); R(k, -3.04, -6.95, 5.48, .35, HOLZ[2], .05); S(k, 'rgba(140,95,45,.3)', .06, [-2.6, -7.8, 1.9, -7.7]); S(k, 'rgba(140,95,45,.3)', .06, [-2.2, -7.35, 2.2, -7.4]); k.lineCap = 'butt';
    R(k, -1.15, -14, 2.3, 2.6, '#cdd5dc'); R(k, -1.15, -14, .6, 2.6, '#e6ebf0'); P(k, '#3b4450', [-1.35, -11.4, 1.35, -11.4, .95, -9.9, -.95, -9.9]); for (let i = 0; i < 3; i++) R(k, -.75 + i * .6, -11.2, .14, 1.1, '#566170'); R(k, -.24, -9.9, .48, 1.5, '#8a949e'); for (let i = 0; i < 4; i++) S(k, '#5d6878', .08, [-.24, -9.75 + i * .36, .24, -9.55 + i * .36]); k.lineCap = 'butt'; },
  maschinenraum(k, t, d) { SZ.tuer(k, 3, '#8b9aa8', d, { glas: true, links: true }); R(k, 4.6, -20, 6.8, 1.2, '#f8fafc', .12); S(k, '#334155', .18, [5.3, -19.4, 10.6, -19.4]); k.lineCap = 'butt'; zeichen(k, 'gebot', 'brille', 16, -14.8, 2.9); zeichen(k, 'gebot', 'gehoer', 16, -11.2, 2.9);
    F(k, -2.2, 0, 1, { farbe: '#38bdf8', haare: 'kurz', haarFarbe: 'dunkelbraun', haut: 'mittel', hose: '#334155', neigung: .06, armH: [4.2, -10.2], handWH: .1, handH: 'faust' }); },
  spielzeug(k, t, d) { SZ.bank(k, 9); const u = (t * .9) % 1, hx = -1.2 + u * .6, hy = -14 - Math.sin(u * Math.PI) * 4.6;
    k.strokeStyle = 'rgba(100,116,139,.4)'; k.lineWidth = .12; k.setLineDash([.4, .35]); k.beginPath(); k.moveTo(-1.2, -13.6); k.quadraticCurveTo(-.9, -23, -.6, -13.6); k.stroke(); k.setLineDash([]);
    k.save(); k.translate(hx, hy); k.rotate(u * Math.PI * 4); k.translate(0, 1.4); SZ.hammer(k); k.restore();
    F(k, -6.5, 0, 1, { farbe: '#22a37a', haare: 'locken', haarFarbe: 'braun', haut: 'hell', mund: 'laecheln', kopfNeig: -.25, armV: [-1.6, -12.4], handWV: -.7, armH: [-.4, -12.9], handWH: -.9 }); },
  meissel(k, t, d) { SZ.bank(k, 4); R(k, -2.6, -10.9, 5.6, 1.7, HOLZ[0], .06); R(k, -2.6, -9.55, 5.6, .35, HOLZ[2], .05); const hub = Math.max(0, Math.sin(t * 4)) * 1.1;
    R(k, -1.09, -12.1, .18, 1.3, '#8a949e'); R(k, -1.35, -14, .7, 2, '#f0b23a', .28); R(k, -1.35, -14, .25, 2, '#f7c95e', .12);
    F(k, -8.2, 0, 1, { farbe: '#3b82c4', haare: 'seite', haarFarbe: 'schwarz', haut: 'oliv', neigung: .14, kopfNeig: .18, armH: [-1.45, -12.9], handWH: .2, handH: 'faust', armV: [-3.4 - hub * .5, -15.4 - hub], handWV: -.35 + hub * .25, handV: 'faust', halteV: c => { c.translate(.45, 0); c.rotate(Math.PI / 2 + .25); c.translate(0, .9); SZ.hammer(c); } }); },
  defekt(k, t, d) { k.scale(1.5, 1.5); P(k, HOLZ[0], [-17, -4.6, 17, -4.6, 16, -6.4, -16, -6.4]); R(k, -17, -4.6, 34, 1.3, HOLZ[1]); R(k, -17, -3.5, 34, .4, HOLZ[2]); S(k, 'rgba(140,95,45,.25)', .07, [-12, -5.3, -3, -5.2]); S(k, 'rgba(140,95,45,.25)', .07, [2, -5.8, 12, -5.7]); k.lineCap = 'butt';
    O(k, 'rgba(15,23,42,.14)', .5, -5.1, 7.5, .5); k.save(); k.translate(-1, -5.75); k.rotate(-.05); k.scale(1.55, 1.55);
    P(k, HOLZ[1], [-7.2, -.42, -1.1, -.36, -.5, -.05, -1, .12, -.3, .4, -7.2, .42]); P(k, HOLZ[0], [-7.2, -.42, -1.1, -.36, -.8, -.2, -7.2, -.2]); R(k, -7.5, -.5, .9, 1, HOLZ[2], .3);
    k.rotate(.16); P(k, HOLZ[1], [.3, -.42, 4.6, -.36, 4.6, .36, .9, .4, .35, .12, .9, -.05]); P(k, HOLZ[0], [.3, -.42, 4.6, -.36, 4.6, -.2, .6, -.2]); S(k, HOLZ[3], .07, [-.2, -.25, .55, -.3]); S(k, HOLZ[3], .07, [-.35, .2, .5, .28]); k.lineCap = 'butt';
    R(k, 4.3, -1.15, 1.25, 2.3, '#4b5563', .18); R(k, 4.3, -1.15, 1.25, .65, '#6b7480', .18); R(k, 4.3, .75, 1.25, .4, '#3a4350', .18); k.restore();
    S(k, '#dc2626', .16, [-3, -9.4, -1.9, -7.9]); S(k, '#dc2626', .16, [-.9, -9.9, -.9, -8.2]); S(k, '#dc2626', .16, [1.2, -9.4, .1, -7.9]); k.lineCap = 'butt'; },
  musik(k, t, d) { SZ.bank(k, 5); R(k, -1.4, -10.6, 6, 1.4, HOLZ[0], .06); R(k, -1.4, -9.55, 6, .35, HOLZ[2], .05); const w = Math.sin(t * 3.2) * .9;
    for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; k.globalAlpha = Math.sin(u * Math.PI) * .9; SZ.note(k, -9.6 - i * 1.5 + Math.sin(u * 6 + i) * .5, -17.4 - u * 2.2 + i * .5, .85 + i * .12, d ? '#c4b5fd' : '#7c3aed'); } k.globalAlpha = 1;
    R(k, -2.6 + w, -11.02, 5.8, .22, '#6b7480', .05); R(k, -4.1 + w, -11.2, 1.7, .56, HOLZ[2], .25);
    F(k, -8, 0, 1, { farbe: '#7c5cd6', kleidung: 'hemd', aermel: 'gekrempelt', haare: 'seite', haarFarbe: 'blond', haut: 'hell', hose: '#2f3a4f', schuh: '#e04545', sohle: '#f8fafc', kopfhoerer: true, neigung: .12, kopfNeig: .12 + Math.sin(t * 6.4) * .05, armV: [-3.6 + w, -10.95], handWV: .1, handV: 'faust', armH: [1.2 + w, -11.3], handWH: .5 }); },
  saugen(k, t, d) { SZ.bank(k, -9.5); const w = Math.sin(t * 2.4) * .9, nx = 3.4 + w;
    for (const [x, y] of [[5.4, -.25], [6.3, -.12], [7.2, -.3], [6.7, -.5], [8.1, -.15], [4.9, -.1]]) if (x > nx + .9) R(k, x, y, .5, .14, HOLZ[0], .05);
    O(k, 'rgba(15,23,42,.14)', 13, .1, 3.4, .45); S(k, '#566170', .62, [13, -6.6, 12.6, -10.4, 6, -13, -1.2 + w * .4, -10.9]); S(k, '#7a8593', .2, [13, -6.6, 12.6, -10.4, 6, -13, -1.2 + w * .4, -10.9]);
    R(k, 10.6, -5.6, 4.8, 5, '#2f6b9a', .7); R(k, 10.6, -5.6, 1.3, 5, '#27597f', .6); R(k, 10.4, -6.9, 5.2, 1.7, '#24567e', .6); R(k, 12, -4.2, 2.4, .9, '#f4c531', .2); O(k, '#1f2937', 11.4, -.42, .55); O(k, '#1f2937', 14.6, -.42, .55); O(k, '#6b7480', 11.4, -.42, .2); O(k, '#6b7480', 14.6, -.42, .2);
    S(k, '#cbd5e1', .42, [-1.2 + w * .4, -10.9, nx, -.75]); k.lineCap = 'butt'; P(k, '#39424e', [nx - 1.1, 0, nx + 1.3, 0, nx + .6, -.95, nx - .4, -.95]);
    F(k, -4.2, 0, 1, { farbe: '#f59e0b', haare: 'dutt', haarFarbe: 'schwarz', haut: 'braun', hose: '#3a4a63', neigung: .14, kopfNeig: .2, armV: [-.5 + w * .5, -9.3], handWV: 1.1, handV: 'faust', armH: [.9 + w * .65, -6.3], handWH: 1.1, handH: 'faust' }); },
  saege(k, t, d) { O(k, 'rgba(15,23,42,.14)', 1.5, .1, 7, .6); schrank(k, -3.5, 10, 8.4); R(k, -5.5, -9.1, 14, .7, '#cdd5dc', .12); R(k, -5.5, -9.1, 14, .22, '#e6ebf0', .1); R(k, 6.3, -10, .5, .95, '#8a949e', .08);
    k.save(); k.translate(2.4, -9.1); k.save(); k.beginPath(); k.rect(-3, -3, 6, 3); k.clip(); k.beginPath(); k.arc(0, 0, 2.15, 0, 7); k.fillStyle = '#b6c0ca'; k.fill(); k.strokeStyle = '#7d8791'; k.lineWidth = .1; k.setLineDash([.28, .28]); k.lineDashOffset = -t * 9; k.stroke(); k.setLineDash([]); O(k, '#6b7480', 0, 0, .5); k.restore();
    S(k, '#f4c531', .55, [-2.75, -.5, -2.3, -2.2, -.6, -3.05, 1.2, -2.85, 2.6, -1.6]); S(k, '#dc2626', .2, [2.6, -1.6, 2.95, -.1]); k.lineCap = 'butt'; k.restore();
    R(k, -5.2, -9.62, 6.3, .52, HOLZ[0], .05); R(k, -5.2, -9.24, 6.3, .14, HOLZ[2]);
    F(k, -10.5, 0, 1, { farbe: '#22a37a', haare: 'kurz', haarFarbe: 'schwarz', haut: 'dunkel', brille: true, neigung: .12, armV: [-5.6, -9.85], handWV: .1, handV: 'flach', armH: [-4.3, -9.85], handWH: .08, handH: 'flach' });
    F(k, 13.5, 0, 1, { blick: -1, groesse: 1.07, kleidung: 'hemd', farbe: '#5b7fa6', hose: '#2f3a4f', schuh: '#3d4652', sohle: '#1f2937', haare: 'kurz', haarFarbe: 'hellbraun', haut: 'mittel', brille: true, armV: [9.6, -10.4], handWV: .3 }); },
  rauch(k, t, d) { zeichen(k, 'rettung', 'flucht', 14, -6.5, 3.2); R(k, -24, -1.1, 48, 1.1, d ? '#1e242d' : '#b7c0c9');
    for (let i = 0; i < 9; i++) { const x = -20 + i * 5 + Math.sin(t * .7 + i * 1.7) * 1.4, y = -17.2 + Math.sin(t * .9 + i) * .5 + (i % 3) * 1.1; O(k, d ? 'rgba(148,163,184,.3)' : 'rgba(71,85,105,.3)', x, y, 5.2, 2.7); O(k, d ? 'rgba(203,213,225,.2)' : 'rgba(100,116,139,.24)', x + 2, y + 1.3, 4.2, 2.1); }
    R(k, -24, -21, 48, 5.4, d ? 'rgba(148,163,184,.28)' : 'rgba(71,85,105,.3)');
    const ph = (t * .55) % 1, a = Math.sin(ph * 2 * Math.PI); O(k, 'rgba(15,23,42,.13)', -2, .12, 4.6, .5);
    F(k, -3, 3.3, 1, { schatten: false, farbe: '#f97362', haare: 'bob', haarFarbe: 'dunkelbraun', haut: 'mittel', hose: '#334155', neigung: .72, kopfNeig: -.55, fussV: [-2.6 + a * 1.1, -3.3 - Math.max(0, -a) * .5], fussH: [1.9 - a * 1.1, -3.3 - Math.max(0, a) * .5], armV: [3.5, -5.2], handWV: .6, handV: 'flach', armH: [2.2 + a * .4, -3.6], handWH: 1.1, mund: 'neutral' }); } /* geduckt unter dem Rauch: vordere Hand tastet nach vorn, die andere hängt */
};
const SZENE_ZU = [['erst an zu experimentieren', 'melden'], ['Aus den Schränken', 'schrank'], ['rennen und schubsen', 'rennen'], ['erst zusammen mit der Lehrkraft', 'warten'], ['zufächle', 'faecheln'], ['beschriftet', 'etikett'], ['prüfen lassen', 'pruefen'], ['Pilze', 'pilz'], ['Skalpell', 'skalpell'], ['Mikroskop', 'mikroskop'], ['Haustier', 'haustier'],
  ['spanne ich fest ein', 'spannen'], ['Maschinenraum', 'maschinenraum'], ['kein Spielzeug', 'spielzeug'], ['meißeln', 'meissel'], ['Beschädigtes Werkzeug', 'defekt'], ['Kopfhörer', 'musik'], ['absaugen', 'saugen'], ['Kreissäge', 'saege'], ['gebückt', 'rauch']];
const szeneZu = text => { const t = SZENE_ZU.find(([s]) => text.includes(s)); return t ? t[1] : null; };
function szene(c, name, x, y, w, hh, zeit, d) { // Bildfeld (x, y, w, hh) mit Wand und Boden, darin die Szene; 20,6 Einheiten hoch
  const s = hh / 20.6, by = y + hh - 1.9 * s; c.save(); L.rr(c, x, y, w, hh, 16); c.clip();
  const g = c.createLinearGradient(0, y, 0, by); g.addColorStop(0, d ? '#232c3b' : '#f1f5f8'); g.addColorStop(.7, d ? '#2b3647' : '#e6ecf1'); g.addColorStop(1, d ? '#303c4f' : '#dde4ea'); c.fillStyle = g; c.fillRect(x, y, w, hh);
  const lg = c.createRadialGradient(x + w * .3, y - hh * .2, 4, x + w * .3, y + hh * .2, w * .7); lg.addColorStop(0, d ? 'rgba(255,244,214,.1)' : 'rgba(255,255,255,.5)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fillRect(x, y, w, by - y); /* Licht von oben links */
  const fg = c.createLinearGradient(0, by, 0, y + hh); fg.addColorStop(0, d ? '#323d4c' : '#c8d0d8'); fg.addColorStop(1, d ? '#404c5d' : '#d8dee4'); c.fillStyle = fg; c.fillRect(x, by, w, hh); /* Boden: hinten dunkler */
  c.strokeStyle = d ? 'rgba(255,255,255,.04)' : 'rgba(15,23,42,.06)'; c.lineWidth = 1; c.beginPath(); for (let i = -6; i <= 6; i++) { c.moveTo(x + w / 2 + i * 4 * s, by); c.lineTo(x + w / 2 + i * 6 * s, y + hh); } c.stroke(); /* Fugen in Fluchtrichtung */
  c.fillStyle = d ? '#1a222d' : '#a3adb7'; c.fillRect(x, by - .5 * s, w, .5 * s); c.fillStyle = d ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.5)'; c.fillRect(x, by - .5 * s, w, .08 * s); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, by, w, .28 * s); /* Sockelleiste */
  c.translate(x + w / 2, by + .55 * s); c.scale(s, s); c.lineCap = 'butt'; c.lineJoin = 'round'; szLicht = d ? .86 : 1; try { SZENEN[name](c, zeit, d); } finally { szLicht = 1; } c.restore(); }
L.regelSzene = szene; L.regelSzenen = Object.keys(SZENEN);
L.versuch({ id: 'regeln', fach: 'sicherheit', bereich: 'Regeln & Zeichen', icon: '✅', titel: 'Richtig oder falsch? Regeln im Fachraum', jg: '5–10',
  kurz: 'Bildkarten mit Verhaltensregeln für Chemie, Physik, Biologie, Technik und den Notfall – die Klasse entscheidet: richtig oder falsch?',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let bereich = 'allgemein', liste = [], nr = 0, antwort = null, punkte = 0, beantwortet = 0, zeit = 0, knoepfe = [], wackeln = 0;
    const mischen = () => { liste = REGELN.filter(r => bereich === 'alle' || r[0] === bereich).map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]); nr = 0; antwort = null; };
    mischen();
    const antworten = ja => { if (antwort != null || !liste[nr]) return; antwort = ja; beantwortet++; if (ja === liste[nr][3]) punkte++; else wackeln = .5; belehrt.add('Verhaltensregeln ' + RG[liste[nr][0]].slice(2).trim()); v.aktualisiere(); };
    const weiter = () => { if (antwort == null) return; nr++; antwort = null; };
    v.zeiger(C.cv, { up: p => { const k = knoepfe.find(([x, y, w, hh]) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + hh); if (k) k[4](); } });
    v.loop(dt => { zeit += dt; wackeln = Math.max(0, wackeln - dt); const W = C.w, Hh = C.h, r = liste[nr]; c.clearRect(0, 0, W, Hh); knoepfe = [];
      M.schemaFlaeche(c, W, Hh, { ton: 'sic' });
      M.status(c, `Punkte: ${punkte} von ${beantwortet}`); c.fillStyle = L.farbe('text');
      if (!r) { c.textAlign = 'center'; c.font = '700 34px Segoe UI'; c.fillText(`🎉 Geschafft: ${punkte} von ${beantwortet} richtig`, W / 2, Hh / 2 - 20); c.font = '18px Segoe UI'; c.fillText('Neuen Bereich wählen oder neu mischen.', W / 2, Hh / 2 + 20); return; }
      const kw = Math.min(W * .8, 760), kh = Math.min(Hh * .7, 520), kx = (W - kw) / 2 + Math.sin(wackeln * 40) * wackeln * 30, ky = Hh * .06;
      M.karte(c, kx, ky, kw, kh, { streifen: false, r: 12 });
      c.fillStyle = L.farbe('muted'); c.font = '600 14px Segoe UI'; c.textAlign = 'left'; c.fillText(`${RG[r[0]]} · Karte ${nr + 1} von ${liste.length}`, kx + 22, ky + 32);
      const zz = zeichenZu(r[1]), sn = zz ? null : szeneZu(r[2]); c.textAlign = 'center';
      const tY = ky + kh * (sn ? .7 : .62); /* Karten mit Szene: großes Bildfeld, Text darunter */
      if (sn) szene(c, sn, kx + 24, ky + 44, kw - 48, kh * .7 - 44 - 38, zeit, L.dunkel());
      else if (zz) { const g = Math.min(kh * .38, 170); M.schatten(c, kx + kw / 2, ky + kh * .32 + g * .56, g * 1.05, g * .07, .22); zeichen(c, zz[0], zz[1], kx + kw / 2, ky + kh * .32, g); }
      else { c.font = `${Math.min(110, kh * .3)}px Segoe UI Emoji`; c.fillText(r[1], kx + kw / 2, ky + kh * .45 + Math.sin(zeit * 2) * 4); }
      c.fillStyle = L.farbe('text'); c.font = `700 ${Math.min(26, kw / 26)}px Segoe UI`; const zeilen = umbruch(r[2], kw - 60, c); zeilen.forEach((t, i) => c.fillText(t, kx + kw / 2, tY + i * 32));
      if (antwort != null) { const ok = antwort === r[3]; c.save(); L.rr(c, kx, ky, kw, kh, 12); c.clip(); c.fillStyle = ok ? 'rgba(22,163,74,.95)' : 'rgba(220,38,38,.95)'; c.fillRect(kx, ky + kh - 92, kw, 92); c.restore(); c.fillStyle = '#fff'; c.font = '700 19px Segoe UI'; c.fillText(`${ok ? '✓ Stimmt!' : '✗ Leider nein.'} Die Aussage ist ${r[3] ? 'RICHTIG' : 'FALSCH'}.`, kx + kw / 2, ky + kh - 60);
        c.font = '15px Segoe UI'; umbruch(r[4], kw - 50, c).slice(0, 2).forEach((t, i) => c.fillText(t, kx + kw / 2, ky + kh - 34 + i * 19)); }
      const by = ky + kh + 26, bw = Math.min(240, kw * .42), bh = 70;
      const knopf = (x, t, f, fn) => { c.fillStyle = f; L.rr(c, x, by, bw, bh, 12); c.fill(); c.fillStyle = '#fff'; c.font = '700 24px Segoe UI'; c.textAlign = 'center'; c.fillText(t, x + bw / 2, by + bh / 2 + 9); knoepfe.push([x, by, bw, bh, fn]); };
      if (antwort == null) { knopf(W / 2 - bw - 16, '✓ richtig', '#16a34a', () => antworten(true)); knopf(W / 2 + 16, '✗ falsch', '#dc2626', () => antworten(false)); }
      else knopf(W / 2 - bw / 2, 'Nächste Karte ➜', M.hd('#334155', '#475569'), weiter);
    });
    v.regler.append(v.titel('Bereich'), v.wahl([...Object.entries(RG), ['alle', '🔀 Alle gemischt']], bereich, w => { bereich = w; mischen(); }), v.knopf('🔀 Neu mischen', () => { mischen(); punkte = 0; beantwortet = 0; }),
      v.text('Die Klasse stimmt ab (Daumen hoch/runter), dann tippt eine Person auf „richtig“ oder „falsch“. Die Erklärung erscheint auf der Karte.'));
    v.schritte([{ text: 'Spielt die Karten <b>Allgemein</b> durch.', pruef: () => beantwortet >= 5 }, { text: 'Wählt den Bereich eures Fachs und spielt weiter.', pruef: () => beantwortet >= 9 }, { text: 'Formuliert gemeinsam die <b>fünf wichtigsten Regeln</b> für euren Fachraum und schreibt sie mit dem Stift auf.' }]);
    v.live = true; v.auswertung(() => [v.text(`Ergebnis: ${punkte} von ${beantwortet} Karten richtig.`), v.tabelle(['Bereich', 'Aussage', 'richtig?'], REGELN.filter(r => bereich === 'alle' || r[0] === bereich).map(r => [RG[r[0]], r[2], r[3] ? '✓ richtig' : '✗ falsch']))]);
  }
});
function umbruch(t, breite, c) { const w = t.split(' '), z0 = []; let akt = ''; for (const x of w) { const pr = akt ? akt + ' ' + x : x; if (c.measureText(pr).width > breite && akt) { z0.push(akt); akt = x; } else akt = pr; } if (akt) z0.push(akt); return z0; }

// =====================================================================
// Gefahrenpiktogramme (GHS/CLP) – erkennen und zuordnen
// =====================================================================
const GHS = [
  ['GHS01', 'Explodierende Bombe', 'explosiv – kann durch Funken, Stoß oder Reibung explodieren', 'Feuerwerkskörper, Nitroglycerin'],
  ['GHS02', 'Flamme', 'entzündbar – fängt leicht Feuer, von Zündquellen fernhalten', 'Brennspiritus, Benzin, Feuerzeuggas'],
  ['GHS03', 'Flamme über Kreis', 'brandfördernd – liefert Sauerstoff und verstärkt ein Feuer', 'Sauerstoff, Kaliumnitrat, konz. Wasserstoffperoxid'],
  ['GHS04', 'Gasflasche', 'Gas unter Druck – kann bei Erwärmung platzen, kaltes Gas verursacht Erfrierungen', 'Druckgasflaschen (CO₂, Stickstoff)'],
  ['GHS05', 'Ätzwirkung', 'ätzend – zerstört Haut, Augen und Metalle', 'Salzsäure, Natronlauge, Rohrreiniger'],
  ['GHS06', 'Totenkopf', 'giftig – schon kleine Mengen können tödlich sein', 'Methanol, Blausäure'],
  ['GHS07', 'Ausrufezeichen', 'gesundheitsschädlich oder reizend – reizt Haut, Augen oder Atemwege', 'Zitronensäure (reizt Augen), viele Reinigungsmittel'],
  ['GHS08', 'Gesundheitsgefahr', 'schwere Gesundheitsgefahr – z. B. krebserzeugend oder schädigt Organe', 'Benzin, Terpentin'],
  ['GHS09', 'Umwelt', 'umweltgefährlich – giftig für Fische und Wasserlebewesen', 'Kupfersulfat, viele Pflanzenschutzmittel']];
function piktogramm(c, id, x, y, r) { // Gefahrenpiktogramm nach CLP-Verordnung: auf der Spitze stehendes Quadrat, weißes Feld, roter Rand, schwarzes Symbol (selbst gezeichnet)
  c.save(); c.translate(x, y); c.lineJoin = 'miter'; c.lineCap = 'butt';
  const raute = k => { c.beginPath(); c.moveTo(0, -k); c.lineTo(k, 0); c.lineTo(0, k); c.lineTo(-k, 0); c.closePath(); };
  raute(r * 1.06); c.fillStyle = '#e2001a'; c.fill(); raute(r * .87); c.fillStyle = '#fff'; c.fill();
  c.scale(r / 10, r / 10); /* Symbol in Zehntel-Einheiten: das weiße Feld reicht bis |x| + |y| = 8,7 */
  const SW = '#111', WS = '#fff'; c.fillStyle = SW; c.strokeStyle = SW;
  const kreis = (kx, ky, kr) => { c.beginPath(); c.arc(kx, ky, kr, 0, 7); c.fill(); };
  const strich = (pkt, b, f = SW) => { c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pkt[0], pkt[1]); for (let i = 2; i < pkt.length; i += 2) c.lineTo(pkt[i], pkt[i + 1]); c.stroke(); };
  const flamme = (fx, fy, k) => { // Flamme mit drei Zungen und hellem Kern; Fußpunkt (fx, fy), Höhe 7 k
    c.fillStyle = SW; c.beginPath(); c.moveTo(fx - .3 * k, fy);
    c.bezierCurveTo(fx - 2.9 * k, fy - .2 * k, fx - 3.3 * k, fy - 2.6 * k, fx - 1.9 * k, fy - 4.3 * k);
    c.bezierCurveTo(fx - 1.9 * k, fy - 3.4 * k, fx - 1.5 * k, fy - 2.9 * k, fx - 1 * k, fy - 2.8 * k);
    c.bezierCurveTo(fx - 1.3 * k, fy - 4.6 * k, fx - .5 * k, fy - 6.1 * k, fx + .7 * k, fy - 7 * k);
    c.bezierCurveTo(fx + .3 * k, fy - 5.6 * k, fx + 1.5 * k, fy - 4.6 * k, fx + 1.7 * k, fy - 3.3 * k);
    c.bezierCurveTo(fx + 2 * k, fy - 3.7 * k, fx + 2.1 * k, fy - 4.2 * k, fx + 2 * k, fy - 4.7 * k);
    c.bezierCurveTo(fx + 3.5 * k, fy - 3 * k, fx + 3.1 * k, fy - .2 * k, fx + .3 * k, fy); c.closePath(); c.fill();
    c.fillStyle = WS; c.beginPath(); c.moveTo(fx, fy - .55 * k); c.bezierCurveTo(fx - 1.5 * k, fy - .6 * k, fx - 1.1 * k, fy - 2.2 * k, fx + .2 * k, fy - 3.3 * k); c.bezierCurveTo(fx + .1 * k, fy - 2.3 * k, fx + 1.6 * k, fy - .7 * k, fx, fy - .55 * k); c.fill(); c.fillStyle = SW;
  };
  switch (id) {
    case 'GHS01': { // explodierende Bombe: die Kugel platzt auf, Druckstrahlen und Splitter fliegen nach außen
      const mx = .5, my = -.9, grenzeR = a => { let q = 2; while (q < 8 && Math.abs(mx + Math.cos(a) * q) + Math.abs(my + Math.sin(a) * q) < 7.3) q += .1; return q; };
      kreis(-2, 1.9, 2.9);
      c.fillStyle = WS; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI + .2, q = i % 2 ? 1.05 : 2.15; c.lineTo(mx + Math.cos(a) * q, my + Math.sin(a) * q); } c.closePath(); c.fill(); c.fillStyle = SW;
      [-178, -150, -122, -94, -66, -38, -10, 18, 46, 72].forEach((grad, i) => { const a = grad * Math.PI / 180, g = grenzeR(a), ca = Math.cos(a), sa = Math.sin(a), r0 = 2.35, r1 = g * (i % 2 ? .6 : .74), b = i % 2 ? .4 : .55;
        c.beginPath(); c.moveTo(mx + ca * r0 + sa * .08, my + sa * r0 - ca * .08); c.lineTo(mx + ca * r1 + sa * b, my + sa * r1 - ca * b); c.lineTo(mx + ca * r1 - sa * b, my + sa * r1 + ca * b); c.lineTo(mx + ca * r0 - sa * .08, my + sa * r0 + ca * .08); c.closePath(); c.fill(); /* Druckstrahl: nach außen breiter */
        const a2 = a + (i % 2 ? .2 : .26), q = g * (i % 2 ? .93 : .8), px = mx + Math.cos(a2) * q, py = my + Math.sin(a2) * q, d = i % 3 === 0 ? .66 : .5, w = a2 + .6 + i; /* Splitter */
        if (grad < 60) { c.beginPath(); c.moveTo(px + Math.cos(w) * d, py + Math.sin(w) * d); c.lineTo(px + Math.cos(w + 1.9) * d * .9, py + Math.sin(w + 1.9) * d * .9); c.lineTo(px + Math.cos(w + 3.4) * d * 1.1, py + Math.sin(w + 3.4) * d * 1.1); c.lineTo(px + Math.cos(w + 4.9) * d * .8, py + Math.sin(w + 4.9) * d * .8); c.closePath(); c.fill(); } });
      break; }
    case 'GHS02': flamme(0, 2.7, .98); c.fillRect(-3.9, 3.05, 7.8, .75); break; // Flamme über einer Grundlinie
    case 'GHS03': // Flamme über einem Kreis (Buchstabe O wie Oxygenium), darunter die Grundlinie
      c.lineWidth = .95; c.beginPath(); c.arc(0, 1.25, 2.3, 0, 7); c.stroke(); flamme(0, -1.45, .62); c.fillRect(-3.7, 4.05, 7.4, .7); break;
    case 'GHS04': // Gasflasche wie im amtlichen Zeichen: liegend, Ventil rechts und etwa 14° angehoben, Boden links; schlanke, ganz schwarze Fläche ohne Innenzeichnung
      c.rotate(-.245); c.beginPath(); c.moveTo(-5.2, -1.12); c.lineTo(2.75, -1.12); c.bezierCurveTo(3.35, -1.12, 3.45, -.45, 4.05, -.45); c.lineTo(5.1, -.45); c.bezierCurveTo(5.75, -.5, 5.75, .5, 5.1, .45); c.lineTo(4.05, .45); c.bezierCurveTo(3.45, .45, 3.35, 1.12, 2.75, 1.12); c.lineTo(-5.2, 1.12); c.bezierCurveTo(-5.75, 1.12, -5.75, .7, -5.75, 0); c.bezierCurveTo(-5.75, -.7, -5.75, -1.12, -5.2, -1.12); c.closePath(); c.fill();
      break;
    case 'GHS05': { // Ätzwirkung: aus zwei Reagenzgläsern tropft Flüssigkeit auf ein Metallstück und auf eine Hand – beide werden angegriffen
      const tropfen = (tx, ty, q) => { c.beginPath(); c.moveTo(tx, ty - q * 1.9); c.bezierCurveTo(tx + q * .5, ty - q * .9, tx + q, ty - q * .3, tx + q, ty + q * .1); c.arc(tx, ty + q * .1, q, 0, Math.PI); c.bezierCurveTo(tx - q, ty - q * .3, tx - q * .5, ty - q * .9, tx, ty - q * 1.9); c.fill(); };
      const glasR = (gx, gy) => { c.save(); c.translate(gx, gy); c.rotate(-.62); c.fillStyle = SW; c.beginPath(); c.moveTo(-.62, 0); c.lineTo(-.62, -1.25); c.lineTo(.62, -1.25); c.lineTo(.62, 0); c.closePath(); c.fill(); /* Flüssigkeit an der Mündung */
        c.strokeStyle = SW; c.lineWidth = .3; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.62, 0); c.lineTo(-.62, -2.2); c.arc(0, -2.2, .62, Math.PI, 0); c.lineTo(.62, 0); c.stroke(); c.lineWidth = .34; c.beginPath(); c.moveTo(-.95, 0); c.lineTo(.95, 0); c.stroke(); c.restore(); };
      glasR(-2.55, -2.05); glasR(2.45, -2.25);
      c.fillStyle = SW; tropfen(-2.3, -.75, .34); tropfen(-2.3, .55, .3); tropfen(2.7, -.95, .34); tropfen(2.7, .3, .3);
      c.fillRect(-4.7, 1.75, 4.1, 1.15); /* Metallstück */
      c.beginPath(); c.moveTo(5, 1.45); c.lineTo(3.6, 1.38); c.bezierCurveTo(2.6, 1.34, 1.7, 1.5, .95, 1.9); c.bezierCurveTo(.5, 2.15, .65, 2.6, 1.15, 2.55); c.lineTo(2.75, 2.42); c.bezierCurveTo(2.5, 2.75, 2.1, 2.95, 2.05, 3.25); c.bezierCurveTo(2.05, 3.6, 2.5, 3.65, 2.8, 3.45); c.bezierCurveTo(3.3, 3.1, 3.8, 2.95, 4.3, 2.95); c.lineTo(5, 2.95); c.closePath(); c.fill(); /* Hand von der Seite: Finger nach links, Daumen unten */
      c.fillStyle = WS; c.beginPath(); c.ellipse(-2.3, 1.72, .78, .5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(2.7, 1.4, .72, .46, 0, 0, 7); c.fill(); /* angefressene Stellen */
      strich([1.1, 2.18, 2.5, 2.05], .13, WS);
      strich([-3.25, 1.4, -3.45, 1.0, -3.2, .65], .16); strich([-1.35, 1.4, -1.15, 1.0, -1.4, .65], .16); strich([1.75, 1.05, 1.55, .7, 1.8, .4], .16); strich([3.7, 1.05, 3.9, .7, 3.65, .4], .16); /* aufsteigende Dämpfe */
      break; }
    case 'GHS06': { // Totenkopf mit gekreuzten Knochen
      const knochen = (ax, ay, bx, by) => { const w = Math.atan2(by - ay, bx - ax), nx = -Math.sin(w) * .42, ny = Math.cos(w) * .42; strich([ax, ay, bx, by], .72); for (const [px, py] of [[ax, ay], [bx, by]]) { kreis(px + nx, py + ny, .5); kreis(px - nx, py - ny, .5); } };
      c.fillStyle = SW; knochen(-3.5, 1.5, 3.5, 3.7); knochen(3.5, 1.5, -3.5, 3.7);
      c.fillStyle = WS; c.beginPath(); c.moveTo(-2.1, .2); c.lineTo(2.1, .2); c.lineTo(1.9, 1.85); c.lineTo(-1.9, 1.85); c.closePath(); c.fill(); /* weißer Saum trennt den Kiefer von den Knochen */
      c.fillStyle = SW; c.beginPath(); c.moveTo(-2.75, -2.7); c.bezierCurveTo(-2.75, -6, 2.75, -6, 2.75, -2.7); c.bezierCurveTo(2.75, -1.5, 2.3, -1, 1.75, -.6); c.lineTo(1.5, 1.45); c.lineTo(-1.5, 1.45); c.lineTo(-1.75, -.6); c.bezierCurveTo(-2.3, -1, -2.75, -1.5, -2.75, -2.7); c.closePath(); c.fill();
      c.fillStyle = WS; c.beginPath(); c.ellipse(-1.17, -2.5, .8, .72, -.15, 0, 7); c.fill(); c.beginPath(); c.ellipse(1.17, -2.5, .8, .72, .15, 0, 7); c.fill();
      c.beginPath(); c.moveTo(0, -1.75); c.lineTo(.42, -.9); c.lineTo(-.42, -.9); c.closePath(); c.fill();
      for (const zx of [-.78, -.26, .26, .78]) strich([zx, .1, zx, 1.45], .15, WS);
      strich([-1.6, -.1, 1.6, -.1], .15, WS); break; }
    case 'GHS07': c.beginPath(); c.moveTo(-1.05, -5.1); c.quadraticCurveTo(0, -5.55, 1.05, -5.1); c.lineTo(.5, 1.3); c.quadraticCurveTo(0, 1.6, -.5, 1.3); c.closePath(); c.fill(); kreis(0, 3.85, 1.12); break; // Ausrufezeichen
    case 'GHS08': // Gesundheitsgefahr: Oberkörper eines Menschen, in der Brust breitet sich ein Schaden sternförmig aus
      c.beginPath(); c.ellipse(0, -4.35, 1.22, 1.45, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(-.7, -3.2); c.lineTo(-.7, -2.6); c.bezierCurveTo(-2.4, -2.45, -3.4, -1.7, -3.4, .1); c.lineTo(-3.15, 4.3); c.lineTo(3.15, 4.3); c.lineTo(3.4, .1); c.bezierCurveTo(3.4, -1.7, 2.4, -2.45, .7, -2.6); c.lineTo(.7, -3.2); c.closePath(); c.fill();
      strich([-2.25, 1.5, -2.15, 4.3], .2, WS); strich([2.25, 1.5, 2.15, 4.3], .2, WS);
      c.fillStyle = WS; c.beginPath(); [2.9, .62, 1.7, .55, 2.3, .6, 1.6, .55, 2.7, .62, 1.75, .55, 2.2, .6, 1.65, .55, 2.5, .6, 1.6, .55].forEach((q, i) => { const a = i / 20 * 2 * Math.PI - 2.2; c.lineTo(-.15 + Math.cos(a) * q, .55 + Math.sin(a) * q); }); c.closePath(); c.fill(); break;
    case 'GHS09': // Umwelt: kahler Baum am Ufer, toter Fisch mit dem Bauch nach oben
      c.beginPath(); c.moveTo(-4.9, 3.35); c.lineTo(-4.9, 2.6); c.quadraticCurveTo(-3.2, 2.1, -1.2, 2.5); c.quadraticCurveTo(1, 2.95, 4.9, 2.7); c.lineTo(4.9, 3.35); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-3.4, 2.5); c.quadraticCurveTo(-3.05, 1.2, -3.05, -4.3); c.lineTo(-2.8, -4.3); c.quadraticCurveTo(-2.75, 1.2, -2.3, 2.5); c.closePath(); c.fill();
      strich([-2.95, -.5, -4.45, -1.9], .36); strich([-3.75, -1.25, -4.15, -2.9], .26); strich([-2.9, -1.2, -1.35, -2.75], .36); strich([-2.05, -2.05, -1.65, -3.9], .26); strich([-2.95, -2.5, -3.85, -3.7], .28); strich([-2.9, -3.1, -2.2, -4.5], .26);
      c.fillStyle = SW; c.beginPath(); c.moveTo(-.1, 1.5); c.bezierCurveTo(.5, .45, 2.9, .4, 3.75, 1.35); c.lineTo(4.9, .55); c.quadraticCurveTo(4.55, 1.45, 4.9, 2.35); c.lineTo(3.75, 1.65); c.bezierCurveTo(2.9, 2.5, .5, 2.5, -.1, 1.5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(1.5, .75); c.lineTo(2.35, .05); c.lineTo(2.6, .75); c.closePath(); c.fill(); /* Bauchflosse zeigt nach oben */
      c.fillStyle = WS; kreis(.75, 1.72, .2); strich([1.45, 1.05, 1.25, 1.5, 1.45, 2.05], .12, WS); break;
  }
  c.restore();
}
L.versuch({ id: 'ghs', fach: 'sicherheit', bereich: 'Regeln & Zeichen', icon: '⚠️', titel: 'Gefahrenpiktogramme (Chemie)', jg: '5–10',
  kurz: 'Die neun Gefahrenpiktogramme kennenlernen und im Quiz zuordnen – mit Beispielen aus Labor und Haushalt.',
  start(v) {
    const C = v.canvas(), c = C.ctx;
    let modus = 'lernen', wahl = null, frage = null, opt = [], punkte = 0, gestellt = 0, rueck = null, ziele = [], zeit = 0;
    const neueFrage = () => { frage = GHS[Math.floor(Math.random() * GHS.length)]; opt = [frage, ...GHS.filter(g => g !== frage).sort(() => Math.random() - .5).slice(0, 3)].sort(() => Math.random() - .5); rueck = null; };
    v.zeiger(C.cv, { up: p => { const t = ziele.find(([x, y, r]) => Math.abs(p.x - x) + Math.abs(p.y - y) < r); if (!t) return; belehrt.add('Gefahrenpiktogramme');
      if (modus === 'lernen') wahl = t[3]; else if (!rueck) { gestellt++; const ok = t[3] === frage; if (ok) punkte++; rueck = { ok, gewaehlt: t[3] }; setTimeout(() => { if (modus === 'quiz') neueFrage(); }, 1800); } v.aktualisiere(); } });
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h; c.clearRect(0, 0, W, Hh); M.schemaFlaeche(c, W, Hh, { ton: 'sic' }); ziele = [];
      const ink = L.farbe('text');
      if (modus === 'lernen') { const sp = 3, r = Math.min(W / (sp * 3.15), Hh / 10);
        GHS.forEach((g, i) => { const x = W * .1 + (i % sp + .5) * (W * .48 / sp), y = Hh * .07 + (Math.floor(i / sp) + .5) * r * 2.62, sel = wahl === g, rr = r * (sel ? 1.12 : 1) * (1 + .02 * Math.sin(zeit * 3 + i));
          { const kw = Math.min(r * 2.4, W * .16 - 10), kh = r * 2.56; L.rr(c, x - kw / 2, y - r * 1.16, kw, kh, 10); c.fillStyle = M.farbe('surface2'); c.fill(); c.strokeStyle = sel ? M.fach() : M.farbe('line'); c.lineWidth = sel ? 2 : 1; c.stroke(); } /* Kachel */
          piktogramm(c, g[0], x, y, rr); ziele.push([x, y, r * 1.1, g]); c.fillStyle = ink; c.font = M.font(14, 600); c.textAlign = 'center'; c.fillText(g[1], x, y + r * 1.3); });
        const g = wahl || GHS[0], px = W * .62, pw = W * .34; M.karte(c, px, Hh * .12, pw, Hh * .7, { streifen: false }); piktogramm(c, g[0], px + pw / 2, Hh * .3, Math.min(pw * .28, Hh * .14));
        c.fillStyle = ink; c.textAlign = 'center'; c.font = '700 22px Segoe UI'; c.fillText(g[1], px + pw / 2, Hh * .5); c.font = '16px Segoe UI'; umbruch(g[2], pw - 40, c).forEach((t, i) => c.fillText(t, px + pw / 2, Hh * .56 + i * 22));
        c.fillStyle = L.farbe('muted'); c.font = '14px Segoe UI'; umbruch('Beispiele: ' + g[3], pw - 40, c).forEach((t, i) => c.fillText(t, px + pw / 2, Hh * .72 + i * 20)); if (!wahl) { c.fillText('Piktogramm antippen', px + pw / 2, Hh * .79); } }
      else { if (!frage) neueFrage(); c.fillStyle = ink; c.textAlign = 'center'; c.font = '700 24px Segoe UI'; c.fillText('Welches Piktogramm bedeutet:', W / 2, Hh * .12); c.font = '700 26px Segoe UI'; c.fillStyle = M.farbe('warn'); umbruch('„' + frage[2] + '“', W * .8, c).forEach((t, i) => c.fillText(t, W / 2, Hh * .2 + i * 30));
        const r = Math.min(W / 11, Hh / 5.5); opt.forEach((g, i) => { const x = W * (.2 + i * .2), y = Hh * .58; piktogramm(c, g[0], x, y, r); ziele.push([x, y, r * 1.1, g]);
          if (rueck && (g === frage || g === rueck.gewaehlt)) { c.fillStyle = g === frage ? M.farbe('gut') : M.farbe('warn'); c.font = '700 40px Segoe UI'; c.fillText(g === frage ? '✓' : '✗', x, y + r * 1.6); } });
        c.fillStyle = ink; c.font = '18px Segoe UI'; c.fillText(`Punkte: ${punkte} von ${gestellt}`, W / 2, Hh * .92); }
    });
    v.regler.append(v.titel('Modus'), v.wahl([['lernen', '📖 Kennenlernen'], ['quiz', '❓ Quiz']], modus, w => { modus = w; frage = null; }), v.text('Gefahrenpiktogramme stehen auf jedem Gefahrstoff – im Labor und auch auf Reinigern, Lacken oder Grillanzündern zu Hause.'));
    v.schritte([{ text: 'Tippe jedes Piktogramm an und lies, was es bedeutet.', pruef: () => !!wahl }, { text: 'Sucht zu Hause oder im Fachraum Verpackungen mit Piktogrammen.' }, { text: 'Wechsle zum <b>Quiz</b> und erreiche mindestens 6 Punkte.', pruef: () => punkte >= 6 }]);
    v.auswertung(() => [v.tabelle(['Zeichen', 'Bedeutung', 'Beispiele'], GHS.map(g => [g[1], g[2], g[3]])), v.merke('Merke:', 'Rote Raute = Gefahr. Vor dem Arbeiten immer das Etikett lesen. Signalwörter: „Gefahr“ (hohe Gefahr) und „Achtung“.')]);
  }
});

// =====================================================================
// Belehrung dokumentieren: Themen abhaken, Protokoll drucken (z. B. als Beleg zum Klassenbuch)
// =====================================================================
const THEMEN = ['Verhalten im Fachraum / Fachraumordnung', 'Sicherheitseinrichtungen (Not-Aus, Gas-Haupthahn, Feuerlöscher, Löschsand, Augendusche, Erste Hilfe)', 'Fluchtwege, Flucht- und Rettungsplan, Sammelplatz', 'Verhalten im Brandfall / Alarm', 'Schutzbrille, lange Haare, Kleidung', 'Gefahrenpiktogramme und Umgang mit Gefahrstoffen', 'Elektrische Sicherheit (Schutzkleinspannung)', 'Hygiene (Händewaschen, Umgang mit Tieren und Pflanzen)', 'Maschinen und Werkzeuge (Technik)', 'Melden von Unfällen und Verletzungen (Verbandbuch), Notruf'];
L.versuch({ id: 'belehrung', fach: 'sicherheit', bereich: 'Dokumentation', icon: '📝', titel: 'Fachraumbelehrung dokumentieren', jg: '5–10',
  kurz: 'Behandelte Themen abhaken und ein Belehrungsprotokoll mit Klasse, Datum und Unterschriftenliste drucken oder als PDF speichern.',
  start(v) {
    const box = h('div', { class: 'belehrung' }); v.buehne.append(box);
    const laden = () => { try { return JSON.parse(localStorage.getItem('labor.belehrung') || '{}'); } catch (e) { return {}; } }, d = Object.assign({ klasse: '', fach: '', lehrkraft: '', anzahl: 26, themen: [] }, laden());
    const speichern = () => { try { localStorage.setItem('labor.belehrung', JSON.stringify(d)); } catch (e) {} };
    // Themen, die in dieser Sitzung im Labor schon behandelt wurden, vorschlagen
    const vorschlag = t => [...belehrt].some(b => (t.includes('Sicherheitseinrichtungen') && b.startsWith('Sicherheitseinrichtungen')) || (t.includes('Brandfall') && b.includes('Brandfall')) || (t.includes('Piktogramme') && b.includes('Piktogramme')) || (t.includes('Schulweg') && (b.includes('Sichtbarkeit') || b.includes('Schulweg'))) || (t.includes('Hygiene und') && b.includes('Alltag')) || (t.includes('Schulalltag') && b.includes('Alltag')) || (t.includes('Sport und') && b.includes('Sport')) || (t.includes('Fachraumordnung') && b.startsWith('Verhaltensregeln')));
    THEMEN.forEach(t => { if (vorschlag(t) && !d.themen.includes(t)) d.themen.push(t); });
    const feld = (k, label, typ = 'text') => h('label', { class: 'bf' }, label, h('input', { type: typ, value: d[k], oninput: e => { d[k] = typ === 'number' ? +e.target.value : e.target.value; speichern(); } }));
    box.append(h('h2', {}, '📝 Belehrung zu Beginn des Schulhalbjahres'),
      h('p', { class: 'hint' }, 'Nach RiSU ist die Sicherheitsunterweisung zu Beginn jedes Schulhalbjahres durchzuführen und zu dokumentieren (z. B. im Klassenbuch), zusätzlich vor der ersten Nutzung von Geräten und Maschinen. Die Lehrkraft vergewissert sich, dass alles verstanden wurde. Dieses Protokoll kann als Beleg beigelegt werden.'),
      h('div', { class: 'bfelder' }, feld('klasse', 'Klasse/Kurs'), feld('fach', 'Fach/Fachraum'), feld('lehrkraft', 'Lehrkraft'), feld('anzahl', 'Anzahl Schüler/innen (Unterschriftenzeilen)', 'number')),
      h('div', { class: 'bthemen' }, ...THEMEN.map(t => h('label', {}, h('input', { type: 'checkbox', checked: d.themen.includes(t), onchange: e => { d.themen = e.target.checked ? [...d.themen, t] : d.themen.filter(x => x !== t); speichern(); } }), ' ', t, vorschlag(t) ? h('span', { class: 'hint' }, '  (heute im Labor behandelt)') : ''))),
      h('div', { class: 'reihe' }, v.knopf('🖨 Protokoll drucken / als PDF', () => drucken(), 'prim')));
    const drucken = () => { const w = window.open('', '_blank'); if (!w) { L.toast('Drucken wurde vom Browser blockiert.'); return; }
      const esc = s => String(s || '').replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]);
      w.document.write(`<!doctype html><html lang="de"><meta charset="utf-8"><title>Belehrungsprotokoll ${esc(d.klasse)}</title><style>body{font:14px/1.45 Segoe UI,sans-serif;margin:1.6cm;color:#111}h1{font-size:20px;margin:0 0 6px}table{border-collapse:collapse;width:100%;margin-top:10px}td,th{border:1px solid #999;padding:5px 8px;text-align:left}td.u{height:22px}.k{display:grid;grid-template-columns:repeat(2,1fr);gap:2px 20px}</style>
        <h1>Protokoll der Sicherheitsbelehrung</h1><div class="k"><div>Klasse/Kurs: <b>${esc(d.klasse)}</b></div><div>Datum: <b>${new Date().toLocaleDateString('de-DE')}</b></div><div>Fach/Fachraum: <b>${esc(d.fach)}</b></div><div>Lehrkraft: <b>${esc(d.lehrkraft)}</b></div></div>
        <h3>Behandelte Themen</h3><ul>${d.themen.map(t => `<li>${esc(t)}</li>`).join('') || '<li>…</li>'}</ul>
        <p>Die Schülerinnen und Schüler wurden über die genannten Punkte unterwiesen. Mit ihrer Unterschrift bestätigen sie, die Belehrung verstanden zu haben.</p>
        <table><tr><th style="width:5%">Nr.</th><th style="width:45%">Name</th><th>Unterschrift</th></tr>${Array.from({ length: Math.max(1, d.anzahl || 1) }, (_, i) => `<tr><td>${i + 1}</td><td class="u"></td><td class="u"></td></tr>`).join('')}</table>
        <p style="margin-top:28px">Unterschrift Lehrkraft: ______________________________</p><script>print()<\/script></html>`); w.document.close(); };
    v.schritte([{ text: 'Führt die Belehrung mit den Seiten <b>Begehbarer Fachraum</b>, <b>Richtig oder falsch?</b> und <b>Gefahrenpiktogramme</b> durch. Den Brandfall übt ihr mit der Belehrungen-App.' }, { text: 'Hakt die behandelten Themen ab und druckt das Protokoll.' }]);
  }
});
// =====================================================================
// Suchbild: Chaos im Werkraum – 10 Fehler finden (Idee aus der schulinternen Sicherheitseinweisung, eigene Zeichnung)
// =====================================================================
const FEHLER = [
  ['brille', 'Keine Schutzbrille an der Bohrmaschine', 'An Maschinen immer Schutzbrille tragen – Späne fliegen ins Auge.'],
  ['hand', 'Werkstück wird mit der Hand gehalten', 'Werkstücke im Maschinenschraubstock einspannen – sonst reißt der Bohrer sie mit.'],
  ['haare', 'Offene lange Haare an der Schleifmaschine', 'Lange Haare gehören an Maschinen unter ein Haarnetz oder eine Mütze – sonst können sie erfasst werden.'],
  ['rennen', 'Rennen und Schubsen', 'Im Werkraum wird nicht gerannt und niemand angestoßen.'],
  ['musik', 'Musik über Kopfhörer', 'Wer Musik hört, hört keine Warnung und ist abgelenkt.'],
  ['boden', 'Hammer liegt auf dem Boden', 'Werkzeug ordentlich ablegen – Stolpergefahr!'],
  ['tuer', 'Fluchttür ist zugestellt', 'Fluchtwege und Türen immer freihalten.'],
  ['meissel', 'Schraubendreher als Meißel benutzt', 'Jedes Werkzeug nur für seinen Zweck – Schraubendreher sind keine Stemmeisen.'],
  ['essen', 'Essen am Arbeitsplatz', 'Essen und Trinken sind im Werkraum verboten.'],
  ['tasche', 'Schultasche mitten im Gang', 'Taschen und Jacken gehören an den vorgesehenen Platz.']];
// ---------- Zeichnungen für das Suchbild (eigene Zeichnung; Einheit 10 cm, y nach oben negativ) ----------
const R = (k, x, y, w, hh, f, r) => { k.fillStyle = f; if (r) { L.rr(k, x, y, w, hh, r); k.fill(); } else k.fillRect(x, y, w, hh); };
const P = (k, f, p) => { k.fillStyle = f; k.beginPath(); k.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) k.lineTo(p[i], p[i + 1]); k.closePath(); k.fill(); };
const S = (k, f, b, p) => { k.strokeStyle = f; k.lineWidth = b; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath(); k.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) k.lineTo(p[i], p[i + 1]); k.stroke(); };
const O = (k, f, x, y, rx, ry = rx) => { k.fillStyle = f; k.beginPath(); k.ellipse(x, y, rx, ry, 0, 0, 7); k.fill(); };
// Körper mit Verlauf (f = #rrggbb; Licht von rechts oben, vom Fenster): quer = runder Körper (Säule, Rohr, Griff), sonst Fläche oben hell, unten dunkler
const RL = (k, x, y, w, hh, f, r, quer) => { const g = quer ? k.createLinearGradient(x, 0, x + w, 0) : k.createLinearGradient(0, y, 0, y + hh);
  if (quer) { g.addColorStop(0, ton(f, -.32)); g.addColorStop(.3, ton(f, -.06)); g.addColorStop(.68, ton(f, .22)); g.addColorStop(.82, ton(f, .08)); g.addColorStop(1, ton(f, -.2)); }
  else { g.addColorStop(0, ton(f, .16)); g.addColorStop(.18, ton(f, .02)); g.addColorStop(.85, ton(f, -.12)); g.addColorStop(1, ton(f, -.26)); } R(k, x, y, w, hh, g, r); };
const kante = (k, x, y, w, a = .35) => { S(k, `rgba(255,255,255,${a})`, .08, [x, y + .06, x + w, y + .06]); k.lineCap = 'butt'; }; // Lichtkante an einer Oberkante
const knauf = (k, x, y, r, f) => { const g = k.createRadialGradient(x - r * .35, y - r * .35, r * .05, x, y, r); g.addColorStop(0, ton(f, .55)); g.addColorStop(.45, f); g.addColorStop(1, ton(f, -.45)); O(k, g, x, y, r); }; // Kugel (Griffknauf, Knopf)
const HOLZ = ['#e3bd84', '#cf9f63', '#b07f48', '#8f6537'];
const karton = (k, x, y, w, hh, f) => { // y = Unterkante
  RL(k, x, y - hh, w, hh, f, .1); R(k, x, y - hh, w * .2, hh, 'rgba(60,35,10,.16)', .1); R(k, x, y - hh, w, .32, ton(f, -.16), .1); kante(k, x + .1, y - hh, w - .2, .3);
  R(k, x + w * .45, y - hh, w * .13, hh * .55, 'rgba(255,248,230,.45)'); R(k, x + w * .45 + w * .13, y - hh, .06, hh * .55, 'rgba(60,35,10,.15)'); S(k, ton(f, -.3), .09, [x + w * .2, y - hh * .5, x + w * .2, y - .15]); /* Klebeband, Kante der Lasche */
  S(k, ton(f, -.32), .13, [x + w * .72, y - hh * .22, x + w * .72, y - hh * .5]); S(k, ton(f, -.32), .13, [x + w * .66, y - hh * .4, x + w * .72, y - hh * .5, x + w * .78, y - hh * .4]); };
const schrank = (k, x, w, hh) => { // Unterschrank einer Maschine, steht auf y = 0
  RL(k, x, -hh, w, hh, '#5d6b7c', .2); R(k, x, -hh, w * .16, hh, 'rgba(15,23,42,.22)', .2); RL(k, x + w * .22, -hh + .55, w * .68, hh - 1.3, '#6b7b8e', .15); kante(k, x + .1, -hh, w - .2, .25);
  S(k, 'rgba(15,23,42,.4)', .06, [x + w * .22, -.75, x + w * .22, -hh + .55, x + w * .9, -hh + .55]); S(k, 'rgba(255,255,255,.18)', .06, [x + w * .9, -hh + .55, x + w * .9, -.75, x + w * .22, -.75]); k.lineCap = 'butt'; /* Tür mit Falz */
  RL(k, x + w * .78, -hh * .62, .28, 1.3, '#cfd7de', .12, true); R(k, x + .15, -.4, w - .3, .4, '#2f3742'); };
function werkraum(k, W, H, s, x0, yB, d) { // Wand, Boden, Fenster, Werkzeugwand, zugestellte Tür, Maschinen (alles Unbewegte)
  let g = k.createLinearGradient(0, 0, 0, yB); g.addColorStop(0, d ? '#222a36' : '#f3efe6'); g.addColorStop(1, d ? '#283140' : '#ebe5d9'); k.fillStyle = g; k.fillRect(0, 0, W, yB);
  k.fillStyle = d ? '#2c3846' : '#d9e0d6'; k.fillRect(0, yB - 11.4 * s, W, 11.4 * s); k.fillStyle = d ? '#3a4959' : '#c2cdc1'; k.fillRect(0, yB - 11.4 * s, W, .22 * s);
  g = k.createLinearGradient(0, yB, 0, H); g.addColorStop(0, d ? '#3e444d' : '#d3cabb'); g.addColorStop(1, d ? '#2d3239' : '#bdb2a0'); k.fillStyle = g; k.fillRect(0, yB, W, H - yB);
  k.strokeStyle = d ? 'rgba(255,255,255,.05)' : 'rgba(110,95,75,.16)'; k.lineWidth = 1; k.beginPath();
  for (const t of [2.2, 5.2, 9.4, 15, 22]) { k.moveTo(0, yB + t * s); k.lineTo(W, yB + t * s); }
  const fy = yB - 30 * s; for (let i = -12; i <= 12; i++) { const xu = W / 2 + i * 12 * s; k.moveTo(W / 2 + (xu - W / 2) * (yB - fy) / (H - fy), yB); k.lineTo(xu, H); } k.stroke();
  k.fillStyle = d ? '#1e242d' : '#a9a192'; k.fillRect(0, yB - .7 * s, W, .7 * s); k.fillStyle = 'rgba(0,0,0,.1)'; k.fillRect(0, yB, W, .3 * s);
  k.save(); k.translate(x0, yB); k.scale(s, s);
  // Fenster
  { const x = 37.8, y = -24, w = 11.4, hh = 11, rf = d ? '#5d6878' : '#fbfaf6'; R(k, x - .5, y - .5, w + 1, hh + 1, rf, .15);
    g = k.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, d ? '#1c2a42' : '#a8d3ef'); g.addColorStop(1, d ? '#2a3b54' : '#e4f2f8'); k.fillStyle = g; k.fillRect(x, y, w, hh);
    k.save(); k.beginPath(); k.rect(x, y, w, hh); k.clip(); R(k, x + 6.4, y + 4.4, 5.6, 7, d ? '#2f3b4b' : '#d3dae0'); R(k, x + 6.4, y + 4.4, 5.6, .4, d ? '#394656' : '#bcc6ce');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) R(k, x + 7.2 + j * 1.5, y + 5.5 + i * 2.2, .9, 1.3, d ? '#55657a' : '#a9bccb');
    for (const [bx, by, br] of [[1.4, 8.6, 2.3], [4, 9.6, 2.6], [6.4, 10.4, 1.6]]) O(k, d ? '#274436' : '#86b68f', x + bx, y + by, br); O(k, d ? '#2f5241' : '#9cc7a2', x + 2.2, y + 8, 1.3);
    P(k, 'rgba(255,255,255,.2)', [x + 1.2, y, x + 3.2, y, x + .4, y + hh, x - 1.6, y + hh]); k.restore();
    R(k, x + w / 2 - .2, y, .4, hh, rf); R(k, x, y + 3.3, w, .3, rf); R(k, x - 1, y + hh + .5, w + 2, .5, d ? '#6d7888' : '#e6e2d9', .12); }
  // Werkzeugwand (ein Platz ist leer: Der Hammer liegt auf dem Boden)
  { RL(k, 52.2, -24.3, 12.6, 11.4, '#a98a5e', .25); RL(k, 52.5, -24, 12, 10.8, '#e9dcc0', .15); kante(k, 52.6, -24.3, 12.4, .3); /* Lochwand in einem Holzrahmen */
    k.fillStyle = 'rgba(90,70,40,.35)'; for (let i = 0; i < 11; i++) for (let j = 0; j < 9; j++) { k.beginPath(); k.arc(53.1 + i * 1.08, -23.4 + j * 1.2, .08, 0, 7); k.fill(); }
    k.strokeStyle = 'rgba(150,70,50,.6)'; k.lineWidth = .1; k.setLineDash([.3, .22]); L.rr(k, 53.5, -19.6, 2.3, .95, .1); k.stroke(); L.rr(k, 54.4, -18.65, .5, 3.9, .1); k.stroke(); k.setLineDash([]); /* Umriss des fehlenden Hammers */
    const wz = sf => { const f = x => sf || x; /* Werkzeuge; sf = einheitliche Farbe für den Schatten auf der Lochwand */
      R(k, 53.3, -22.5, 4.8, 1.3, f('#d5dbe1')); if (!sf) { R(k, 53.3, -22.5, 4.8, .35, 'rgba(255,255,255,.35)'); k.fillStyle = '#e9dcc0'; k.beginPath(); for (let i = 0; i < 16; i++) { k.moveTo(53.3 + i * .3, -21.2); k.lineTo(53.45 + i * .3, -21.42); k.lineTo(53.6 + i * .3, -21.2); } k.fill(); } R(k, 53.3, -22.85, 4.8, .4, f('#6f7a86'), .1); /* Feinsäge */
      P(k, f(HOLZ[2]), [58, -23.2, 59.6, -23.1, 59.9, -21.7, 58.9, -20.9, 58, -21.3]); if (!sf) { P(k, 'rgba(255,255,255,.18)', [58, -23.2, 59.6, -23.1, 59.65, -22.7, 58.1, -22.8]); O(k, '#e9dcc0', 58.9, -22.1, .42, .5); }
      [[61.1, '#e04545'], [62.3, '#f0b23a'], [63.5, '#2f7dd1']].forEach(([x, fa], i) => { if (sf) R(k, x - .3, -23, .6, 1.7, sf, .25); else RL(k, x - .3, -23, .6, 1.7, fa, .25, true); if (sf) R(k, x - .09, -21.3, .18, 2.3 - i * .35, sf); else RL(k, x - .09, -21.3, .18, 2.3 - i * .35, '#a7b0ba', 0, true); }); /* Schraubendreher */
      S(k, f('#d64545'), .4, [57.1, -14.9, 57.55, -17.3]); S(k, f('#d64545'), .4, [58.5, -14.9, 58.05, -17.3]); P(k, f('#7d8791'), [57.35, -17.2, 58.25, -17.2, 58.1, -19, 57.8, -19.4, 57.5, -19]); O(k, f('#4b5563'), 57.8, -17.5, .16); k.lineCap = 'butt'; /* Zange */
      if (!sf) { S(k, 'rgba(255,255,255,.3)', .1, [57.05, -15.1, 57.45, -17.2]); S(k, 'rgba(255,255,255,.3)', .1, [58.42, -15.1, 58.0, -17.2]); k.lineCap = 'butt'; }
      R(k, 60, -19.6, .75, 4.4, f(HOLZ[2]), .08); R(k, 60.75, -19.6, 3.1, .5, f('#cdd4da')); /* Anschlagwinkel */
      R(k, 60.6, -15.4, 3.4, .5, f('#d9dee3'), .05); if (!sf) { k.fillStyle = '#6b7480'; for (let i = 1; i < 11; i++) k.fillRect(60.6 + i * .31, -15.4, .04, i % 5 ? .16 : .28); } /* Stahlmaßstab */ };
    k.save(); k.translate(.18, .26); wz('rgba(40,28,12,.28)'); k.restore(); wz(); }
  // Gebotszeichen und Not-Aus an der Wand, Absaugrohr
  S(k, d ? '#6b7786' : '#b6bfc8', .9, [25.6, -8.4, 25.6, -25.6]); k.fillStyle = d ? '#586372' : '#9fa9b3'; for (let i = 0; i < 6; i++) k.fillRect(25.1, -11 - i * 2.6, 1, .16);
  zeichen(k, 'gebot', 'brille', 21.4, -22.6, 3); zeichen(k, 'gebot', 'gehoer', 30.2, -22.6, 3);
  // Fluchttür (Paniktür) mit Rettungszeichen – davor Kartons und Bretter
  R(k, 1.1, -21.5, 9.8, 21.5, d ? '#5a6473' : '#aeb6bd'); R(k, 1.5, -21.1, 9, 21.1, '#7f97a6'); R(k, 1.5, -21.1, 1, 21.1, '#738b9a');
  k.strokeStyle = 'rgba(255,255,255,.2)'; k.lineWidth = .12; k.strokeRect(3.1, -19.6, 6.3, 7.4); k.strokeRect(3.1, -9.6, 6.3, 7.6);
  R(k, 2.3, -11.3, .6, 1.3, '#8d98a3', .15); R(k, 9.1, -11.3, .6, 1.3, '#8d98a3', .15); R(k, 2.2, -10.95, 7.6, .55, '#dbe1e6', .27);
  zeichen(k, 'rettung', 'flucht', 6, -23.3, 2.7);
  k.translate(0, 1); /* ab hier: Standfläche der hinteren Reihe */
  O(k, 'rgba(15,23,42,.13)', 6.6, .1, 6.2, .6); karton(k, 1.8, 0, 6.4, 6.2, '#cfa066'); karton(k, 3.3, -6.2, 5.2, 4.6, '#dcb47a'); karton(k, 8.1, 0, 3.6, 3.9, '#c2925a');
  P(k, HOLZ[1], [10.6, 0, 11.6, 0, 9.4, -16.4, 8.5, -16.4]); P(k, HOLZ[0], [11.4, 0, 12.5, 0, 10.1, -15.2, 9.2, -15.2]); S(k, 'rgba(120,80,40,.3)', .07, [11.7, -1, 9.8, -14.4]);
  // Gefahrenbereiche am Boden (gelb-schwarz)
  for (const [a, b] of [[12, 25], [26.2, 37.6]]) { const p = [a + .35, -.55, b - .35, -.55, b, 2.7, a, 2.7]; k.lineCap = 'butt'; k.lineJoin = 'miter'; k.strokeStyle = '#f2c230'; k.lineWidth = .26; k.beginPath(); k.moveTo(p[0], p[1]); for (let i = 2; i < 8; i += 2) k.lineTo(p[i], p[i + 1]); k.closePath(); k.stroke(); k.setLineDash([.45, .45]); k.strokeStyle = '#2b3442'; k.stroke(); k.setLineDash([]); }
  // Ständerbohrmaschine (Seitenansicht: Säule hinten, Bohrspindel vorn)
  O(k, 'rgba(0,0,0,.22)', 16, .1, 4.6, .6); schrank(k, 13, 5.8, 7);
  RL(k, 13.3, -7.6, 5.4, .6, '#2f5a84', .15); kante(k, 13.4, -7.6, 5.2); RL(k, 14.1, -17.6, .95, 10, '#c3ccd5', 0, true); /* Fußplatte, Säule (rund, blank) */
  RL(k, 13.85, -10.6, 1.5, 1.3, '#2f5a84', .2, true); P(k, '#244a6e', [15, -9.5, 18.6, -9.9, 15, -9.9]); RL(k, 14.7, -10.3, 4.7, .45, '#4a7fb0', .1); kante(k, 14.8, -10.3, 4.5, .4); for (let i = 0; i < 3; i++) R(k, 15.3 + i * 1.3, -10.3, .16, .1, 'rgba(15,23,42,.5)'); /* Tischklemme, Bohrtisch mit T-Nuten */
  RL(k, 14.95, -10.95, 1.5, .65, '#2a6fb5', .08); RL(k, 14.95, -11.5, .32, .6, '#2a6fb5', .05, true); RL(k, 16.13, -11.5, .32, .6, '#2a6fb5', .05, true); S(k, '#c3ccd5', .12, [14.95, -10.7, 14.3, -10.7]); knauf(k, 14.25, -10.7, .16, '#1f2937'); /* Maschinenschraubstock – unbenutzt */
  RL(k, 11.7, -16.5, 1.7, 3, '#566476', .4, true); for (let i = 0; i < 4; i++) { R(k, 11.85, -16.1 + i * .65, 1.3, .14, 'rgba(15,23,42,.45)'); R(k, 11.85, -15.96 + i * .65, 1.3, .06, 'rgba(255,255,255,.12)'); } /* Motor mit Kühlrippen */
  RL(k, 16.75, -13.9, 1.75, 1.1, '#2a6496', .2, true); RL(k, 12.9, -17.8, 6.1, 4.3, '#3577ad', .6); R(k, 12.9, -17.8, 1.2, 4.3, 'rgba(15,23,42,.2)', .6); R(k, 17.6, -17.6, 1.2, 3.9, 'rgba(255,255,255,.08)', .5); kante(k, 13.2, -16.95, 5.6, .25); /* Bohrkopf, Riemenhaube */
  RL(k, 12.7, -18.8, 6.5, 1.3, '#2c6699', .5); kante(k, 13, -18.8, 5.9, .4); S(k, 'rgba(15,23,42,.35)', .08, [12.8, -17.55, 19.1, -17.55]); k.lineCap = 'butt';
  RL(k, 13.5, -15.9, 1.5, 1.9, '#eef1f4', .15); knauf(k, 13.95, -15.3, .26, '#22a35a'); knauf(k, 14.55, -15.3, .26, '#dc2626'); R(k, 13.75, -14.75, 1, .3, '#aab4be', .1); RL(k, 15.4, -15.75, 1.3, 1.5, '#f4c531', .15); O(k, 'rgba(0,0,0,.3)', 16.1, -14.88, .5); knauf(k, 16.05, -14.95, .46, '#dc2626'); /* Schalter und Not-Aus */
  RL(k, 17.27, -12.9, .7, .5, '#d5dce3', 0, true); P(k, '#3b4450', [17.12, -12.5, 18.12, -12.5, 17.95, -11.55, 17.3, -11.55]); P(k, 'rgba(255,255,255,.25)', [17.75, -12.5, 18.05, -12.5, 17.9, -11.6, 17.7, -11.6]); RL(k, 17.54, -11.55, .16, .72, '#9aa4ae', 0, true);
  for (let i = 0; i < 3; i++) S(k, 'rgba(15,23,42,.5)', .04, [17.54, -11.45 + i * .22, 17.7, -11.33 + i * .22]); k.lineCap = 'butt'; /* Spirale des Bohrers */
  for (const a of [.9, 3, 5.1]) { const hx2 = 18.5 + Math.cos(a) * 1.95, hy2 = -14.5 + Math.sin(a) * 1.95; S(k, '#d5dce3', .2, [18.5, -14.5, hx2, hy2]); S(k, 'rgba(15,23,42,.35)', .06, [18.5, -14.45, hx2, hy2 + .05]); knauf(k, hx2, hy2, .36, '#1f2937'); } knauf(k, 18.5, -14.5, .5, '#2f5a84'); k.lineCap = 'butt';
  { const x = 16.85, w = 1.55, y0 = -13.35, y1 = -11.25; k.fillStyle = 'rgba(214,232,250,.28)'; L.rr(k, x, y0, w, y1 - y0, .25); k.fill(); k.strokeStyle = 'rgba(190,215,240,.75)'; k.lineWidth = .07; k.stroke(); /* Bohrfutterschutz: klarer Schirm mit rotem Klemmring */
    S(k, 'rgba(255,255,255,.7)', .1, [x + w - .32, y0 + .35, x + w - .32, y1 - .3]); S(k, 'rgba(255,255,255,.35)', .06, [x + .25, y0 + .4, x + .25, y1 - .5]); k.lineCap = 'butt';
    RL(k, x - .1, y0 - .45, w + .2, .5, '#d42a2a', .12); kante(k, x, y0 - .45, w, .45); knauf(k, x + w + .15, y0 - .2, .14, '#9aa4ae'); }
  RL(k, 16.5, -10.85, 3.1, .55, HOLZ[0], .05); R(k, 16.5, -10.42, 3.1, .12, HOLZ[2]); S(k, 'rgba(140,95,45,.3)', .05, [16.7, -10.7, 19.3, -10.66]); k.lineCap = 'butt'; /* Werkstück liegt lose auf dem Bohrtisch */
  // Tellerschleifmaschine: Unterschrank, Motorgehäuse, Absaugschlauch (Scheibe und Tisch werden im Bild gezeichnet)
  O(k, 'rgba(15,23,42,.14)', 29.4, .1, 3.6, .5); S(k, '#9aa5b1', .95, [28.2, -7.7, 26.4, -7.4, 25.6, -8.8]); S(k, '#808b97', .12, [27.6, -8.1, 27.5, -7.1]); S(k, '#808b97', .12, [26.8, -8, 26.6, -7]); k.lineCap = 'butt';
  schrank(k, 27, 4.8, 6.8); RL(k, 26.8, -7.6, 5.2, .8, '#22705f', .15); kante(k, 26.9, -7.6, 5); RL(k, 26.9, -12.4, 3.1, 4.9, '#2d8f7e', .7, true); R(k, 26.9, -12.4, 3.1, 1.2, 'rgba(255,255,255,.12)', .7); /* Sockel, Motorgehäuse */
  for (let i = 0; i < 4; i++) { R(k, 27.3, -10.4 + i * .5, 1.5, .14, 'rgba(10,40,34,.55)'); R(k, 27.3, -10.27 + i * .5, 1.5, .05, 'rgba(255,255,255,.15)'); }
  RL(k, 27.3, -8.85, 1.3, .95, '#eef1f4', .12); knauf(k, 27.68, -8.38, .2, '#22a35a'); knauf(k, 28.22, -8.38, .2, '#dc2626'); RL(k, 28.75, -8.95, 1.1, 1.15, '#f4c531', .12); O(k, 'rgba(0,0,0,.3)', 29.34, -8.3, .42); knauf(k, 29.3, -8.35, .38, '#dc2626');
  k.restore();
  // Licht: Deckenleuchten werfen helle Kegel auf die Wand, zu den Rändern wird es dunkler (im dunklen Design kräftiger)
  for (const lx of [.27, .73]) { const cx = W * lx, g2 = k.createRadialGradient(cx, -yB * .15, 4, cx, yB * .2, yB * .95); g2.addColorStop(0, d ? 'rgba(255,244,214,.12)' : 'rgba(255,255,255,.22)'); g2.addColorStop(1, 'rgba(255,244,214,0)'); k.fillStyle = g2; k.fillRect(0, 0, W, yB); }
  const vg = k.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, d ? 'rgba(2,6,16,.42)' : 'rgba(70,50,25,.16)'); k.fillStyle = vg; k.fillRect(0, 0, W, H);
}
function werkbank(c, t = 0) { // Hobelbank der vorderen Reihe: Platte von x = 45.5 bis 61.5, Oberkante bei −8.6, Arbeitsfläche bis −9.4 − t (t = zusätzliche Tiefe im Bild: hintere Beine stehen um t weiter hinten)
  O(c, 'rgba(0,0,0,.2)', 53.6, .2 - t * .45, 9.4, .75 + t * .45); O(c, 'rgba(0,0,0,.18)', 46.8, .15, 1.4, .3); O(c, 'rgba(0,0,0,.18)', 60.4, .15, 1.4, .3);
  if (t) { O(c, 'rgba(0,0,0,.16)', 47.85, -.6 - t, 1.1, .22); O(c, 'rgba(0,0,0,.16)', 59.85, -.6 - t, 1.1, .22); RL(c, 47.6, -2.6 - t, 12, .7, HOLZ[3]); } /* Kontaktschatten und Fußtraverse der hinteren Beine */
  RL(c, 47.4, -8.2 - t, .9, 7.6, HOLZ[3], 0, true); RL(c, 59.4, -8.2 - t, .9, 7.6, HOLZ[3], 0, true); /* hintere Beine */
  RL(c, 46.2, -7.8, 1.2, 7.8, HOLZ[2], .1, true); RL(c, 59.8, -7.8, 1.2, 7.8, HOLZ[2], .1, true); /* vordere Beine (Buche, gerundete Kanten) */
  RL(c, 47.4, -2.9, 12.4, .9, HOLZ[2]); kante(c, 47.5, -2.9, 12.2, .25); RL(c, 46, -7.7, 15.2, 1, HOLZ[2]); R(c, 46, -6.95, 15.2, .25, 'rgba(60,35,10,.35)'); /* Fußtraverse, Zarge */
  for (const x of [46.8, 60.4]) { knauf(c, x, -2.45, .2, '#6b7480'); knauf(c, x, -7.2, .2, '#6b7480'); } /* Schraubenköpfe der Zargen */
  { const g = c.createLinearGradient(0, -9.4 - t, 0, -8.6); g.addColorStop(0, ton(HOLZ[0], -.08)); g.addColorStop(1, ton(HOLZ[0], .12)); P(c, g, [45.5, -8.6, 61.5, -8.6, 61.1 - t * .2, -9.4 - t, 45.9 + t * .2, -9.4 - t]); if (t) S(c, ton(HOLZ[2], -.1), .06, [45.95 + t * .2, -9.4 - t, 61.05 - t * .2, -9.4 - t]); } RL(c, 45.5, -8.6, 16, 1, HOLZ[1], .08); kante(c, 45.6, -8.6, 15.8, .45); R(c, 45.5, -7.9, 16, .3, HOLZ[2], .08); /* Platte: Deckfläche (mit Hinterkante), Vorderkante */
  S(c, 'rgba(140,95,45,.3)', .06, [47, -8.3, 52, -8.25]); S(c, 'rgba(140,95,45,.3)', .06, [54, -8.05, 60, -8.1]); S(c, 'rgba(140,95,45,.22)', .05, [46, -9.05 - t * .5, 53, -9.1 - t * .5, 61, -9.0 - t * .5]); S(c, 'rgba(140,95,45,.22)', .05, [46.2, -9.25 - t * .8, 55, -9.2 - t * .8, 60.8, -9.28 - t * .8]); c.lineCap = 'butt';
  for (let i = 0; i < 6; i++) R(c, 46.2 + i * 2.6, -8.6, .05, 1, 'rgba(60,35,10,.2)'); /* verleimte Lamellen der Platte */
  for (let i = 0; i < 5; i++) { O(c, 'rgba(60,38,16,.6)', 47.6 + i * 1.05, -9.0 - t * .3, .17, .09); O(c, 'rgba(255,255,255,.15)', 47.62 + i * 1.05, -8.95 - t * .3, .12, .03); } /* Löcher für Bankhaken */
  RL(c, 44.9, -8.85, .7, 2.5, HOLZ[2], .12, true); kante(c, 44.95, -8.85, .6, .4); S(c, '#c3ccd5', .22, [44.9, -7.4, 43.9, -7.4]); S(c, '#6b7480', .22, [43.9, -8.3, 43.9, -6.5]); knauf(c, 43.9, -8.35, .22, '#4b5563'); knauf(c, 43.9, -6.45, .22, '#4b5563'); c.lineCap = 'butt'; /* Vorderzange mit Spindel und Knebel */
}
L.versuch({ id: 'fehlersuche', fach: 'sicherheit', bereich: 'Regeln & Zeichen', icon: '🔎', titel: 'Chaos im Werkraum: Finde 10 Fehler!', jg: '5–10',
  kurz: 'Suchbild: Im Werkraum läuft einiges schief. Wer findet alle zehn Fehler? Antippen – die Erklärung erscheint direkt am Fehler.',
  start(v) {
    const C = v.canvas(), c = C.ctx, F = M.figur;
    let gefunden = new Set(), zeit = 0, treffer = [], daneben = 0, tipps = false, bild = null, vorn = null, bildKey = '', p1 = null, p4 = null;
    v.zeiger(C.cv, { up: p => { const t = treffer.find(([, x, y, w, hh]) => p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + hh);
      if (!t) { daneben++; v.amObjektZu(); return; } const Fe = FEHLER.find(f => f[0] === t[0]), neu = !gefunden.has(t[0]); gefunden.add(t[0]); belehrt.add('Verhaltensregeln Technik');
      v.amObjekt(p.x + C.cv.offsetLeft, p.y + C.cv.offsetTop, (neu ? '✅ ' : '') + Fe[1], v.text(Fe[2], '')); if (neu && gefunden.size === FEHLER.length) L.toast('🎉 Alle 10 Fehler gefunden!', 4000); v.aktualisiere(); } });
    v.loop(dt => { zeit += dt; const W = C.w, Hh = C.h, dunkel = L.dunkel(), dpr = devicePixelRatio || 1, LI = dunkel ? .86 : 1; treffer = []; /* LI: Personen im dunklen Design etwas gedämpft */
      // Maßstab: s = Pixel pro 10 cm. Hintere Reihe steht bei yM, vordere Reihe bei yF (9 Einheiten weiter vorn).
      const s = Math.min(W / 68.5, (Hh - 72) / 37.5), x0 = (W - 68.5 * s) / 2 + .9 * s, yB = Math.round(Hh - 12.5 * s - Math.max(0, Hh - 72 - 37.5 * s) * .3), yM = yB + s, yF = yB + 9 * s;
      const X = u => x0 + u * s, hit = (k, x, y, w, hh) => treffer.push([k, x, y, w, hh]);
      const einheit = (k, y, fn) => { k.save(); k.translate(x0, y); k.scale(s, s); fn(k); k.restore(); };
      const key = [W, Hh, dunkel, dpr].join('|');
      if (key !== bildKey) { bildKey = key; const neu = () => { const b = document.createElement('canvas'); b.width = Math.max(1, Math.round(W * dpr)); b.height = Math.max(1, Math.round(Hh * dpr)); return b; }; // Unbewegtes nur einmal zeichnen
        bild = neu(); let k = bild.getContext('2d'); k.scale(dpr, dpr); werkraum(k, W, Hh, s, x0, yB, dunkel);
        // Bohrmaschine: Die vordere Hand drückt das Werkstück flach auf den Bohrtisch (Fehler: nicht eingespannt), die hintere Hand greift den Vorschubhebel kurz vor dem Knauf; Blick aufs Bohrfutter, keine Schutzbrille (Fehler)
        p1 = F(k, X(22.6), yM + .25 * s, s, { blick: -1, licht: LI, farbe: '#2f9e6e', haare: 'dutt', haarFarbe: 'dunkelbraun', haut: 'hell', hose: '#3a4a63', schuh: '#f1f3f5', neigung: .14, kopfNeig: .2, stand: 'h', mund: 'neutral',
          armV: [X(18.75), yM - 11.08 * s], handWV: .08, handV: 'flach', armH: [X(19.45), yM - 13.3 * s], handWH: .67, handH: 'griff' });
        vorn = neu(); k = vorn.getContext('2d'); k.scale(dpr, dpr); /* vordere Reihe: Werkbank mit Essen, Hammer am Boden, Tasche, Person mit Kopfhörern */
        einheit(k, yF, c => { werkbank(c, 1); R(c, 56.3 - .9, -9.6, 1.9, .6, HOLZ[0], .06); R(c, 56.3 - .9, -9.18, 1.9, .18, HOLZ[2], .05);
          for (const [dx, dy] of [[-1.5, .1], [1.3, .25], [1.7, -.02]]) { c.save(); c.translate(56.3 + dx, -9.2 + dy); c.rotate(dx); R(c, -.25, -.05, .5, .1, HOLZ[0]); c.restore(); }
          // Essen und Trinken auf der Werkbank
          R(c, 57.9, -9.12, 2.6, .12, '#f1f5f9'); O(c, '#d99a4e', 59.2, -9.25, 1.02, .22); R(c, 58.25, -9.6, 1.9, .3, '#7a3f22', .12); S(c, '#5fa832', .2, [58.15, -9.62, 58.6, -9.72, 59.1, -9.6, 59.6, -9.72, 60.2, -9.62]); c.lineCap = 'butt';
          c.fillStyle = '#e2a759'; c.beginPath(); c.ellipse(59.2, -9.72, 1.02, .78, 0, Math.PI, 0); c.fill(); for (const [dx, dy] of [[-.45, -.32], [.1, -.5], [.5, -.25]]) O(c, '#fbe6b8', 59.2 + dx, -9.72 + dy, .07, .045);
          P(c, '#e04545', [60.55, -11.3, 61.55, -11.3, 61.4, -9.1, 60.7, -9.1]); P(c, '#f8fafc', [60.59, -10.6, 61.51, -10.6, 61.47, -10.05, 60.63, -10.05]); R(c, 60.45, -11.52, 1.2, .26, '#f8fafc', .1); S(c, '#38a3d8', .13, [61.05, -11.5, 61.35, -12.6]); c.lineCap = 'butt'; });
        einheit(k, yF + .5 * s, c => { // vorn links: Abfalleimer und Restholzkiste auf Rollen (ordentlich, kein Fehler)
          O(c, 'rgba(0,0,0,.22)', 3, .1, 2.2, .4); c.fillStyle = (() => { const g = c.createLinearGradient(1.2, 0, 4.8, 0); g.addColorStop(0, '#3c4a5a'); g.addColorStop(.65, '#7a8ca0'); g.addColorStop(1, '#4a5868'); return g; })();
          c.beginPath(); c.moveTo(1.5, 0); c.lineTo(1.2, -4.4); c.lineTo(4.8, -4.4); c.lineTo(4.5, 0); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) S(c, 'rgba(15,23,42,.25)', .06, [1.35 + i * .02, -3.2 + i * 1.1, 4.65 - i * .02, -3.2 + i * 1.1]);
          P(c, HOLZ[1], [2, -4.4, 2.3, -5.6, 2.7, -5.5, 2.5, -4.4]); P(c, '#eef1f4', [3, -4.4, 3.2, -5.2, 4.1, -5.0, 3.9, -4.4]); RL(c, 1, -4.75, 4, .45, '#56687c', .15); kante(c, 1.1, -4.75, 3.8, .3);
          O(c, 'rgba(0,0,0,.22)', 16.2, .12, 3.8, .42); [[13.8, 4.6, -.35, HOLZ[0]], [15.2, 5.6, -.12, HOLZ[1]], [16.6, 4.2, .2, HOLZ[2]], [17.8, 5, .4, HOLZ[0]]].forEach(([x, l, a, f]) => { c.save(); c.translate(x, -1.4); c.rotate(a); RL(c, -.35, -l, .7, l, f, .05, true); R(c, -.35, -l, .7, .14, ton(f, .25)); c.restore(); }); /* Reststücke ragen heraus */
          RL(c, 13, -3.3, 6.4, 3, '#c79a5f', .1); for (let i = 1; i < 3; i++) R(c, 13, -3.3 + i * 1, 6.4, .12, 'rgba(60,35,10,.45)'); R(c, 13, -3.3, .5, 3, 'rgba(60,35,10,.25)'); R(c, 18.9, -3.3, .5, 3, 'rgba(60,35,10,.18)'); kante(c, 13.1, -3.3, 6.2, .35);
          for (const x of [13.7, 18.7]) { R(c, x - .15, -.4, .3, .3, '#334155'); knauf(c, x, -.05, .32, '#1f2937'); } });
        einheit(k, yF + 1.6 * s, c => { O(c, 'rgba(15,23,42,.14)', 8.2, .12, 3, .35); c.save(); c.translate(8, -.3); c.rotate(-.12); R(c, -2.6, -.2, 4.6, .4, HOLZ[1], .15); R(c, -2.6, -.02, 4.6, .12, HOLZ[2]); R(c, 1.7, -.75, .8, 1.5, '#4b5563', .1); R(c, 1.7, -.75, .8, .3, '#6b7480', .1); c.restore(); });
        einheit(k, yF + 1.3 * s, c => { const f = '#1fa3a3'; O(c, 'rgba(15,23,42,.14)', 24.6, .12, 2.9, .4); // Schulrucksack
          S(c, ton(f, -.4), .32, [23.6, -4.6, 23.5, -5.5, 24.6, -5.7, 25.6, -5.5, 25.5, -4.6]); c.lineCap = 'butt';
          c.fillStyle = f; c.beginPath(); c.moveTo(22.5, 0); c.lineTo(22.6, -3.6); c.bezierCurveTo(22.7, -5.1, 26.3, -5.1, 26.5, -3.6); c.lineTo(26.7, 0); c.closePath(); c.fill();
          P(c, ton(f, -.16), [22.5, 0, 22.6, -3.6, 23.3, -4.5, 23.25, 0]); R(c, 23.5, -2.5, 2.6, 2.1, ton(f, -.2), .35); R(c, 23.5, -2.5, 2.6, .5, ton(f, -.32), .25); S(c, '#f8fafc', .09, [23.9, -2.25, 25.7, -2.25]); R(c, 24.5, -2.35, .3, .5, '#f8fafc', .1);
          S(c, ton(f, -.34), .1, [23.2, -3.7, 24.6, -4.15, 26, -3.7]); R(c, 23.9, -.9, 1.8, .22, '#facc15', .1); S(c, ton(f, -.4), .3, [26.5, -3.4, 27.3, -1.6, 26.9, -.2]); c.lineCap = 'butt'; });
        // vorn rechts: hört Musik über Kopfhörer (Fehler) und schaut aufs Handy, das er vor der Brust hält; der andere Arm hängt locker
        { const wP = -.55; p4 = F(k, X(64.1), yF + .7 * s, s, { blick: -1, licht: LI, farbe: '#7c5cd6', kleidung: 'hemd', aermel: 'gekrempelt', haare: 'seite', haarFarbe: 'blond', haut: 'hell', hose: '#2f3a4f', schuh: '#e04545', sohle: '#f8fafc', kopfhoerer: true, kopfNeig: .32, stand: 'v',
          armV: [X(62.45), yF - 11.0 * s], handWV: wP, handV: 'griff', halteV: (k, w) => { k.translate(.45, 0); k.rotate(-w - .2); R(k, -.36, -.95, .72, 1.5, '#1f2937', .12); R(k, -.3, -.88, .6, 1.3, '#3b82c4', .08); R(k, -.3, -.88, .2, 1.3, 'rgba(255,255,255,.18)', .06); } }); }
        if (dunkel) { k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(6,10,22,.14)'; k.fillRect(0, 0, W, Hh); k.globalCompositeOperation = 'source-over'; } /* Vordergrund im dunklen Design ans Raumlicht anpassen */
      }
      c.drawImage(bild, 0, 0, W, Hh); hit('tuer', X(1.1), yB - 16.4 * s, 11.6 * s, 17.6 * s);
      // --- hintere Reihe: bewegte Maschinenteile ---
      einheit(c, yM, () => {
        R(c, 17.25 + (zeit * 9 % 1) * .6, -12.5, .14, .95, 'rgba(255,255,255,.28)'); /* Bohrfutter dreht sich */
        for (let i = 0; i < 5; i++) { const t = (zeit * 1.6 + i * .2) % 1; R(c, 17.62 + Math.sin(i * 2.4) * t * 1.6, -10.9 - Math.sin(t * 3.14) * 1.1, .13, .13, HOLZ[i % 2]); } /* Späne */
        c.save(); c.translate(30.3, -9.9); c.scale(.42, 1); O(c, '#1a5a4e', 0, 0, 2.62); const sg = c.createRadialGradient(-.8, -.9, .2, 0, 0, 2.3); sg.addColorStop(0, '#d9a57c'); sg.addColorStop(.7, '#b5805f'); sg.addColorStop(1, '#8a5a3e'); O(c, sg, 0, 0, 2.3); c.rotate(zeit * 12);
        for (let i = 0; i < 6; i++) { c.rotate(1.047); R(c, .5, -.07, 1.7, .14, i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(90,50,30,.3)'); } c.restore(); knauf(c, 30.3, -9.9, .22, '#6b7480');
        { const hg = c.createLinearGradient(29.2, 0, 31.4, 0); hg.addColorStop(0, '#15493f'); hg.addColorStop(.6, '#2d8f7e'); hg.addColorStop(1, '#1a5a4e'); c.fillStyle = hg; c.beginPath(); c.ellipse(30.3, -9.9, 1.1, 2.62, 0, .12, Math.PI - .12); c.fill(); } /* Schutzhaube unten */
        RL(c, 31, -9.75, .5, 2, '#22705f', 0, true); RL(c, 30.35, -9.9, 3, .36, '#d3dae0', .1); kante(c, 30.4, -9.9, 2.9, .5); R(c, 30.35, -9.64, 3, .1, '#8a95a1'); RL(c, 31.3, -10.4, 1.7, .5, HOLZ[0], .05);
        for (let i = 0; i < 4; i++) { const t = (zeit * 2.2 + i * .25) % 1; R(c, 31.2 + t * 1.2, -10.5 - Math.sin(t * 3.14) * .7 + i * .05, .1, .1, 'rgba(176,127,72,.8)'); } /* Schleifstaub */
      });
      // --- hintere Reihe: Personen ---
      hit('brille', p1.kopf[0] - 2.2 * s, p1.kopf[1] - 2 * s, 4.2 * s, 3.9 * s); hit('hand', X(16.2), yM - 12.4 * s, 4.2 * s, 2.9 * s);
      // Tellerschleifmaschine: beide Hände liegen flach auf dem Werkstück und schieben es auf dem Auflagetisch gegen die Scheibe; Schutzbrille ja, aber offene lange Haare (Fehler)
      const p2 = F(c, X(34.9), yM + .25 * s, s, { blick: -1, licht: LI, farbe: '#e0527a', kleidung: 'pulli', haare: 'lang', haarFarbe: 'braun', haut: 'mittel', hose: '#44506b', schuh: '#3b4252', neigung: .24, kopfNeig: .16, wehen: .42 + Math.sin(zeit * 2.6) * .14, brille: true, stand: 'h',
        armV: [X(32.05), yM - 10.6 * s], handWV: .06, handV: 'flach', armH: [X(32.75), yM - 10.6 * s], handWH: .04, handH: 'flach' });
      hit('haare', p2.kopf[0] - 2.6 * s, p2.kopf[1] - 1.9 * s, 4.4 * s, 6.2 * s);
      { const yR = yB + 2.1 * s, rx = Math.sin(zeit * .8) * 1.2, ph = zeit * 1.5 % 1, st = Math.sin(zeit * 4) * .5; // Rennen und Schubsen: hinten rennt jemand heran und stößt mit beiden Händen, vorn stolpert die Geschubste mit hochgerissenen Armen
        // vorn: wird von hinten gestoßen, stolpert mit einem großen Ausfallschritt und reißt die Arme zum Abfangen nach vorn; hinten: rennt heran und drückt beide Handflächen gegen ihren Rücken
        const v1 = F(c, X(42.2 + rx), yR - .5 * s, s, { blick: -1, licht: LI, fussV: [1.9, -.15 - Math.max(0, st) * .3], fussH: [-2.6, -2.2 + st * .4], farbe: '#38a3d8', streifen: true, haare: 'zopf', haarFarbe: 'rot', haut: 'hell', hose: '#4a5568', schuh: '#f1f3f5', mund: 'offen', wehen: .5 + Math.sin(zeit * 9) * .2, neigung: .5,
          armV: [X(36.7 + rx), yR - 11.0 * s], handWV: .45, handV: 'flach', armH: [X(37.1 + rx), yR - 12.3 * s], handWH: .3, handH: 'flach', kopfNeig: -.3 });
        F(c, X(47.3 + rx), yR + .9 * s, s * .98, { blick: -1, licht: LI, lauf: ph, neigung: .3, farbe: '#e2574c', haare: 'kurz', haarFarbe: 'schwarz', haut: 'dunkel', hose: '#2f3a4f', schuh: '#fbbf24', sohle: '#f8fafc', bau: .96, mund: 'laecheln', kopfNeig: .05,
          armV: [X(42.3 + rx), yR - 12.35 * s], handWV: -1.04, handV: 'stoss', armH: [X(42.85 + rx), yR - 11.25 * s], handWH: -1.04, handH: 'stoss' });
        hit('rennen', X(38.6 + rx), v1.scheitel - 2.2 * s, 12.6 * s, yR - v1.scheitel + 3.2 * s); }
      // --- vordere Reihe: Werkbank, Schraubendreher als Meißel ---
      // Er steht HINTER der Hobelbank (Füße 24 cm hinter ihren hinteren Beinen, die Bank wird danach darübergezeichnet und verdeckt Beine und Füße).
      // Linke Hand (hinten): Faustgriff um den Schraubendreher, der senkrecht auf dem Werkstück steht; rechte Hand (vorn): Faustgriff am Hammerstiel, Schlag von oben auf das Griffende (Fehler: Schraubendreher als Meißel).
      { const yP = yF - 2.4 * s, u = Math.pow(Math.max(0, Math.sin(zeit * 5.5)), 2), tx = 56.3, hw = -1.1 + u * 1.14, wV = hw + 1.25; /* u = 1: Hammer trifft; hw = Winkel des Hammerstiels, der Stiel läuft schräg durch die Faust, Kopf auf der Daumenseite */
        const gx = 53.75 + u * .3, gy = -14.0 + u * 1.5; /* Griffpunkt der Hammerhand (Einheiten, relativ zu yF) */
        F(c, X(51.9), yP, s, { licht: LI, farbe: '#f2a33a', kleidung: 'hoodie', haare: 'locken', haarFarbe: 'schwarz', haut: 'braun', hose: '#3a4a63', bau: 1.08, neigung: .14, kopfNeig: .22, brille: '#0ea5a4', schatten: false,
          armH: [X(tx), yF - 11.3 * s], handWH: .3, handH: 'griff', halteH: (k, w) => { k.translate(.45, 0); k.rotate(-w); /* Schraubendreher senkrecht: Griff oben, Klinge steht auf dem Werkstück */
            RL(k, -.07, .45, .14, 1.25, '#aab4be', 0, true); P(k, '#8a949e', [-.07, 1.7, .07, 1.7, .03, 1.76, -.03, 1.76]); RL(k, -.26, -.65, .52, 1.12, '#f0b23a', .2, true); R(k, -.26, .35, .52, .12, '#c98f20', .04); R(k, -.2, -.72, .4, .1, '#c98f20', .05); },
          armV: [X(gx), yF + gy * s], handWV: wV, handV: 'griff', halteV: (k, w) => { k.translate(.45, 0); k.rotate(hw - w); /* Hammer: Stiel waagerecht nach vorn, Kopf am Ende */
            RL(k, -.55, -.15, 2.6, .3, HOLZ[1], .12); RL(k, 1.9, -.46, .62, 1.0, '#5b6573', .08, true); R(k, 1.9, -.46, .62, .14, '#7d8794', .05); R(k, 1.9, .42, .62, .12, '#3d4652', .04); } });
        c.drawImage(vorn, 0, 0, W, Hh); hit('meissel', X(53.4), yF - 15.6 * s, 4.4 * s, 6.6 * s); hit('essen', X(57.9), yF - 13 * s, 4 * s, 4.2 * s); } /* Trefferfläche Meißel: Hammer (auch ausgeholt) und Schraubendreher */
      // --- vordere Reihe: Trefferflächen, Musiknoten ---
      hit('boden', X(4.8), yF + .2 * s, 6.6 * s, 2.3 * s);
      hit('tasche', X(21.9), yF - 4.8 * s, 6 * s, 6.5 * s);
      for (let i = 0; i < 2; i++) { const t = (zeit * .5 + i * .5) % 1, nx = p4.kopf[0] + (-1.4 + i * 1.5 + Math.sin(zeit * 3 + i * 2) * .25) * s, ny = p4.kopf[1] - (2 + t * 2.2) * s; c.globalAlpha = Math.sin(t * Math.PI); /* Musiknoten */
        c.fillStyle = dunkel ? '#e2e8f0' : '#475569'; c.beginPath(); c.ellipse(nx, ny, .34 * s, .25 * s, -.4, 0, 7); c.fill(); c.fillRect(nx + .24 * s, ny - 1.25 * s, .11 * s, 1.25 * s); c.beginPath(); c.moveTo(nx + .3 * s, ny - 1.25 * s); c.quadraticCurveTo(nx + .95 * s, ny - 1.05 * s, nx + .8 * s, ny - .5 * s); c.quadraticCurveTo(nx + .75 * s, ny - .9 * s, nx + .3 * s, ny - .95 * s); c.fill(); } c.globalAlpha = 1;
      hit('musik', p4.kopf[0] - 2.3 * s, p4.kopf[1] - 4 * s, 4.6 * s, 6 * s);
      // --- gefundene Fehler markieren, Hinweise ---
      for (const [k, x, y, w, hh] of treffer) { if (gefunden.has(k)) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 7; c.beginPath(); c.ellipse(x + w / 2, y + hh / 2, w / 2 + 6, hh / 2 + 6, 0, 0, 7); c.stroke(); c.strokeStyle = '#16a34a'; c.lineWidth = 4; c.stroke(); }
        else if (tipps) { L.rr(c, x, y, w, hh, 10); c.strokeStyle = 'rgba(15,23,42,.45)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = `rgba(250,204,21,${.65 + .35 * Math.sin(zeit * 5)})`; c.lineWidth = 3; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]); } }
      // Anzeige
      c.fillStyle = 'rgba(15,23,42,.82)'; L.rr(c, 14, 14, 360, 54, 12); c.fill(); c.fillStyle = '#fff'; c.font = '700 19px Segoe UI'; c.textAlign = 'left'; c.fillText(`Gefunden: ${gefunden.size} von ${FEHLER.length}`, 28, 38); c.font = '13px Segoe UI'; c.fillStyle = '#cbd5e1'; c.fillText('Was läuft hier falsch? Fehler antippen.', 28, 58);
    });
    v.regler.append(v.knopf('💡 Hinweise zeigen', () => { tipps = !tipps; }), v.knopf('↺ Neu', () => { gefunden = new Set(); daneben = 0; v.amObjektZu(); }), v.text('Idee: Suchbild aus der Sicherheitseinweisung Werken/Technik. Gut als Einstieg: Die Klasse sucht gemeinsam, eine Person tippt an.'));
    v.schritte([{ text: 'Findet gemeinsam alle <b>10 Fehler</b> im Werkraum.', pruef: () => gefunden.size >= FEHLER.length }, { text: 'Formuliert zu jedem Fehler die richtige Regel.' }]);
    v.live = true; v.auswertung(() => [v.tabelle(['Fehler', 'Richtig ist …', 'gefunden'], FEHLER.map(f => [f[1], f[2], gefunden.has(f[0]) ? '✅' : '–']))]);
  }
});

})();