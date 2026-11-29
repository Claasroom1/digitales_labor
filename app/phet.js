// Digitales Labor – Simulationen aus dem Netz: PhET (Univ. of Colorado Boulder), ChemCollective (Carnegie Mellon),
// Concord Consortium (Molekül- und Wärme-Modelle) und GeoGebra-Materialien direkt im Labor öffnen.
// Lizenzen geprüft am 12.11.2026: PhET CC BY-NC 4.0 (seit 03/2026), ChemCollective CC BY-NC-ND 3.0, Concord CC BY 4.0 (Code MIT),
// GeoGebra eigene Lizenz (nicht-kommerziell, eigener Unterricht). LEIFIphysik verbietet das Einbetten, Walter Fendt nennt keine Lizenz → nur als Link.
// PhET-Simulationen können mit „Simulationen offline laden.bat“ in den Ordner offline\phet geladen werden; dann laufen sie ohne Internet.
'use strict';
(function () {
const h = L.h;
// PhET: [Slug, deutscher Titel, Fach, Jahrgang, eigene Labor-Version (id) oder '']
const PHET = [
  ['circuit-construction-kit-dc-virtual-lab', 'Stromkreise schalten: Virtuelles Gleichstrom-Labor', 'Physik', '5–10', 'stromkreis'],
  ['circuit-construction-kit-dc', 'Stromkreise schalten: Gleichstrom', 'Physik', '5–10', 'stromkreis'],
  ['ohms-law', 'Ohmsches Gesetz', 'Physik', '8–10', 'urigesetz'],
  ['resistance-in-a-wire', 'Widerstand in einem Kabel', 'Physik', '8–10', ''],
  ['capacitor-lab-basics', 'Kondensator-Labor: Einstieg', 'Physik', '10', ''],
  ['magnet-and-compass', 'Magnet und Kompass (Erdmagnetfeld)', 'Physik/Erdkunde', '5–7', ''],
  ['magnets-and-electromagnets', 'Magnete und Elektromagnete', 'Physik', '5–9', 'elektromagnet'],
  ['faradays-law', 'Elektromagnetische Induktion', 'Physik', '9–10', 'induktion'],
  ['faradays-electromagnetic-lab', 'Faradays elektromagnetisches Labor', 'Physik', '9–10', 'induktion'],
  ['generator', 'Generator', 'Physik', '9–10', 'induktion'],
  ['balloons-and-static-electricity', 'Ballons und statische Elektrizität', 'Physik', '5–8', 'ladung'],
  ['john-travoltage', 'John Travoltage', 'Physik', '5–8', 'ladung'],
  ['charges-and-fields', 'Ladungen und Felder', 'Physik', '9–10', 'felder'],
  ['coulombs-law', 'Coulomb-Gesetz', 'Physik', '10', 'felder'],
  ['forces-and-motion-basics', 'Kräfte und Bewegung: Grundlagen', 'Physik', '5–8', 'kraftbewegung'],
  ['friction', 'Reibung', 'Physik', '5–8', 'kraftbewegung'],
  ['balancing-act', 'Balanceakt (Hebel)', 'Physik', '6–8', 'hebel'],
  ['hookes-law', 'Hookesches Gesetz', 'Physik', '7–9', 'feder'],
  ['masses-and-springs-basics', 'Massen und Federn: Grundlagen', 'Physik', '7–9', 'feder'],
  ['masses-and-springs', 'Massen und Federn', 'Physik', '9–10', 'feder'],
  ['pendulum-lab', 'Pendel', 'Physik', '7–10', 'resonanz'],
  ['projectile-motion', 'Projektilbewegung (Wurf)', 'Physik', '8–10', 'wurf'],
  ['collision-lab', 'Stoß-Labor', 'Physik', '10', 'stoesse'],
  ['energy-forms-and-changes', 'Energieformen und Energieumwandlungen', 'Physik', '5–8', 'energieformen'],
  ['energy-skate-park-basics', 'Energieskatepark: Einstieg', 'Physik', '7–9', 'skatepark'],
  ['energy-skate-park', 'Energieskatepark', 'Physik', '9–10', 'skatepark'],
  ['density', 'Dichte', 'Physik', '5–8', 'auftrieb'],
  ['buoyancy-basics', 'Auftrieb: Grundlagen', 'Physik', '7–9', 'auftrieb'],
  ['buoyancy', 'Auftrieb', 'Physik', '9–10', 'auftrieb'],
  ['under-pressure', 'Unter Druck', 'Physik', '7–9', 'druck'],
  ['gravity-force-lab-basics', 'Gravitationskraft: Einstieg', 'Physik', '7–9', ''],
  ['gravity-and-orbits', 'Gravitation und Umlaufbahnen (Sonne, Erde, Mond)', 'Physik/Erdkunde', '5–10', 'umlaufbahn'],
  ['my-solar-system', 'Mein Sonnensystem', 'Physik/Erdkunde', '9–10', 'umlaufbahn'],
  ['waves-intro', 'Wellen: Einführung', 'Physik', '7–8', 'toene'],
  ['wave-on-a-string', 'Seilwelle', 'Physik', '8–10', ''],
  ['wave-interference', 'Wellen: Interferenz', 'Physik', '9–10', ''],
  ['bending-light', 'Lichtbrechung', 'Physik', '7–9', 'brechung'],
  ['geometric-optics-basics', 'Geometrische Optik: Grundlagen', 'Physik', '7–9', 'linsen'],
  ['geometric-optics', 'Geometrische Optik', 'Physik', '8–10', 'linsen'],
  ['color-vision', 'Farbwahrnehmung', 'Physik', '5–9', 'farben'],
  ['greenhouse-effect', 'Treibhauseffekt (Klimawandel)', 'Physik/Erdkunde', '7–10', 'treibhaus'],
  ['molecules-and-light', 'Moleküle und Licht', 'Physik', '9–10', 'treibhaus'],
  ['alpha-decay', 'Alpha-Zerfall', 'Physik', '10', ''],
  ['beta-decay', 'Beta-Zerfall', 'Physik', '10', ''],
  ['build-a-nucleus', 'Baue einen Atomkern', 'Physik', '10', 'isotope'],
  ['states-of-matter-basics', 'Aggregatzustände: Grundbegriffe', 'Chemie', '5–8', 'teilchen'],
  ['states-of-matter', 'Aggregatzustände', 'Chemie', '9–10', 'teilchen'],
  ['gases-intro', 'Gase: Einführung', 'Chemie', '7–9', 'gase'],
  ['gas-properties', 'Eigenschaften von Gasen', 'Chemie', '9–10', 'gase'],
  ['diffusion', 'Diffusion', 'Chemie', '6–9', 'teilchen'],
  ['build-an-atom', 'Baue ein Atom', 'Chemie', '8–10', 'atombau'],
  ['isotopes-and-atomic-mass', 'Isotope und Atommasse', 'Chemie', '9–10', 'isotope'],
  ['rutherford-scattering', 'Rutherford-Streuung', 'Chemie', '9–10', 'streuversuch'],
  ['models-of-the-hydrogen-atom', 'Modelle des Wasserstoffatoms', 'Chemie', '10', 'atommodelle'],
  ['build-a-molecule', 'Moleküle bauen', 'Chemie', '7–10', 'molekuele'],
  ['molecule-shapes-basics', 'Molekülgeometrie: Grundlagen', 'Chemie', '10', 'molekuele'],
  ['atomic-interactions', 'Atomare Wechselwirkung', 'Chemie', '10', ''],
  ['balancing-chemical-equations', 'Reaktionsgleichungen ausgleichen', 'Chemie', '8–10', 'gleichungen'],
  ['reactants-products-and-leftovers', 'Reaktanden, Produkte und Reste', 'Chemie', '8–10', 'gleichungen'],
  ['concentration', 'Konzentration', 'Chemie', '7–10', 'konzentration'],
  ['molarity', 'Stoffmengenkonzentration', 'Chemie', '10', 'konzentration'],
  ['ph-scale-basics', 'pH-Skala: Grundlagen', 'Chemie', '7–10', 'phalltag'],
  ['ph-scale', 'pH-Skala', 'Chemie', '8–10', 'phalltag'],
  ['acid-base-solutions', 'Saure und basische Lösungen', 'Chemie', '9–10', 'titration'],
  ['natural-selection', 'Natürliche Selektion', 'Biologie', '9–10', 'selektion'],
  ['gene-expression-essentials', 'Genexpression: Grundlagen', 'Biologie', '10', 'genexpression'],
  ['neuron', 'Stimulation eines Neurons', 'Biologie', '9–10', 'aktionspotential'],
  ['membrane-transport', 'Transport an Membranen', 'Biologie', '9–10', 'membrantransport'],
  // Ergänzt am 16.11.2026 nach Durchsicht des ganzen PhET-Katalogs (122 HTML5-Sims + Java-Sims), passend zu den
  // Kerncurricula Niedersachsen Jg. 5–10 (Naturwissenschaften, Mathematik, Erdkunde) an Oberschulen.
  ['circuit-construction-kit-ac', 'Stromkreise schalten: Wechselstrom', 'Physik', '9–10', 'induktion'],
  ['gravity-force-lab', 'Gravitationslabor', 'Physik', '9–10', ''],
  ['vector-addition', 'Vektoraddition (Kräfte addieren)', 'Physik', '9–10', 'kraefte'],
  ['molecule-polarity', 'Dipolmoleküle (Wasser als Dipol)', 'Chemie', '10', 'molekuele'],
  // Ältere PhET-Sims (Java, laufen über CheerpJ im Browser; brauchen Internet, starten langsamer): 'java:Projekt/Sim'
  ['java:moving-man/moving-man', 'Der bewegte Mann (Ort, Geschwindigkeit, Beschleunigung)', 'Physik', '7–9', 'kraftbewegung'],
  ['java:motion-series/ramp-forces-and-motion', 'Schiefe Ebene: Kräfte und Bewegung', 'Physik', '8–10', 'schiefeebene'],
  ['java:ideal-gas/balloons-and-buoyancy', 'Ballons und Auftrieb (Heißluftballon)', 'Physik', '7–9', 'auftrieb'],
  ['java:fluid-pressure-and-flow/fluid-pressure-and-flow', 'Druck und Strömung in Flüssigkeiten', 'Physik', '9–10', 'druck'],
  ['java:nuclear-physics/nuclear-fission', 'Kernspaltung', 'Physik', '10', ''],
  ['java:nuclear-physics/radioactive-dating-game', 'Halbwertszeit: Altersbestimmung', 'Physik', '10', ''],
  ['java:sugar-and-salt-solutions/sugar-and-salt-solutions', 'Zucker- und Salzlösungen', 'Chemie', '7–9', 'konzentration'],
  ['java:soluble-salts/soluble-salts', 'Salze und Löslichkeit', 'Chemie', '9–10', ''],
  ['java:reactions-and-rates/reactions-and-rates', 'Reaktionen und Reaktionsgeschwindigkeit', 'Chemie', '9–10', ''],
  ['java:eating-and-exercise/eating-and-exercise', 'Ernährung und Bewegung (Energiebilanz)', 'Biologie', '5–8', ''],
  ['java:membrane-channels/membrane-channels', 'Membrankanäle', 'Biologie', '9–10', 'membrantransport'],
  ['java:glaciers/glaciers', 'Gletscher (Klima und Eis)', 'Erdkunde', '7–10', ''],
  // Mathematik (Kerncurriculum Mathematik Nds. Jg. 5–10)
  ['arithmetic', 'Arithmetik – Einmaleins und Kopfrechnen', 'Mathematik', '5 (Förderung)', ''],
  ['make-a-ten', 'Mach zehn draus (Zehnerübergang)', 'Mathematik', '5 (Förderung)', ''],
  ['area-model-multiplication', 'Flächenmodell: Multiplikation', 'Mathematik', '5–6', ''],
  ['area-builder', 'Flächen belegen (Flächeninhalt und Umfang)', 'Mathematik', '5–6', ''],
  ['function-builder-basics', 'Funktionen-Düse: Einstieg (Rechenmaschinen)', 'Mathematik', '5–6', ''],
  ['mean-share-and-balance', 'Mittelwert: Teilen und Ausgleichen', 'Mathematik', '5–6', ''],
  ['fractions-intro', 'Brüche: Einführung', 'Mathematik', '5–6', ''],
  ['build-a-fraction', 'Brüche bilden', 'Mathematik', '6', ''],
  ['fraction-matcher', 'Brüche paaren', 'Mathematik', '6', ''],
  ['fractions-equality', 'Brüche: gleichwertige Brüche', 'Mathematik', '6', ''],
  ['fractions-mixed-numbers', 'Brüche: gemischte Zahlen', 'Mathematik', '6', ''],
  ['area-model-decimals', 'Flächenmodell: Dezimalzahlen', 'Mathematik', '6', ''],
  ['number-line-integers', 'Zahlenstrahl: ganze Zahlen', 'Mathematik', '6–7', ''],
  ['number-line-operations', 'Zahlenstrahl: Rechnen mit negativen Zahlen', 'Mathematik', '6–7', ''],
  ['number-line-distance', 'Zahlengerade: Abstand und Betrag', 'Mathematik', '7', ''],
  ['quadrilateral', 'Vierecke untersuchen', 'Mathematik', '6–7', ''],
  ['ratio-and-proportion', 'Verhältnis und Proportion', 'Mathematik', '6–7', ''],
  ['proportion-playground', 'Proportionen-Spielplatz', 'Mathematik', '6–7', ''],
  ['unit-rates', 'Preis pro Einheit (Dreisatz)', 'Mathematik', '7', ''],
  ['expression-exchange', 'Terme zusammenfassen', 'Mathematik', '7', ''],
  ['equality-explorer-basics', 'Gleichheit schaffen: Grundlagen (Waage)', 'Mathematik', '6–7', ''],
  ['equality-explorer', 'Gleichungen lösen mit der Waage', 'Mathematik', '7–8', ''],
  ['center-and-variability', 'Statistik: Mittelwert, Median und Streuung', 'Mathematik', '7–8', ''],
  ['plinko-probability', 'Plinko: Wahrscheinlichkeit (Galtonbrett)', 'Mathematik', '7–9', ''],
  ['function-builder', 'Funktionen-Düse (Zuordnungen und Terme)', 'Mathematik', '7–9', ''],
  ['area-model-algebra', 'Flächenmodell: Terme und binomische Formeln', 'Mathematik', '8–9', ''],
  ['graphing-lines', 'Geraden zeichnen (lineare Funktionen)', 'Mathematik', '8–9', ''],
  ['graphing-slope-intercept', 'Steigung und y-Achsenabschnitt', 'Mathematik', '8–9', ''],
  ['equality-explorer-two-variables', 'Gleichungen mit zwei Variablen', 'Mathematik', '9', ''],
  ['graphing-quadratics', 'Quadratische Funktionen (Parabeln)', 'Mathematik', '9–10', ''],
  ['trig-tour', 'Trigonometrie-Tour (Sinus und Kosinus)', 'Mathematik', '10', '']
];
// ChemCollective: [Aufgabenpfad (postMessage), eigener deutscher Titel, eigene Kurzbeschreibung, Jahrgang]
const CHEM = [
  ['default', 'Freies Chemielabor', 'Leeres Labor mit Chemikalienschrank: Lösungen abmessen, mischen, erwärmen; pH, Temperatur und Konzentration ablesen.', '7–10'],
  ['MolarityDensity/metals', 'Dichte: Welches Metall ist es?', 'Masse und Volumen einer Metallprobe messen und über die Dichte das Metall bestimmen.', '7–9'],
  ['MolarityDensity/liquid', 'Dichte: Welche Flüssigkeit ist es?', 'Eine unbekannte Flüssigkeit über ihre Dichte bestimmen.', '7–9'],
  ['MolarityDensity/alcohol', 'Dichte von Alkohol-Wasser-Gemischen', 'Wie ändert sich die Dichte, wenn man Alkohol und Wasser mischt?', '8–10'],
  ['MolarityDensity/sucrose', 'Wie viel Zucker steckt in Cola?', 'Den Zuckergehalt einer Lösung über Messungen bestimmen.', '8–10'],
  ['MolarityDensity/dilution', 'Glucose-Lösung verdünnen', 'Aus einer Stammlösung eine verdünnte Lösung mit vorgegebener Konzentration herstellen.', '9–10'],
  ['MolarityDensity/dilution2', 'Säure verdünnen', 'Eine Säure richtig verdünnen (erst Wasser, dann Säure!) und die Konzentration berechnen.', '9–10'],
  ['MolarityDensity/salt', 'Stammlösung aus einem Feststoff ansetzen', 'Salz abwiegen und lösen, sodass eine Lösung mit bestimmter Konzentration entsteht.', '9–10'],
  ['Acids/dilut', 'pH-Skala durch Verdünnen', 'Eine Säure schrittweise 1 : 10 verdünnen und beobachten, wie sich der pH-Wert ändert.', '8–10'],
  ['Acids/strongacid', 'Starke Säuren und Basen', 'pH-Werte von Säuren und Laugen messen und vorhersagen.', '9–10'],
  ['Acids/unknownacid', 'Unbekannte Säure oder Base', 'Herausfinden, ob eine Lösung sauer oder basisch ist und wie stark.', '9–10'],
  ['Solubility/temperature', 'Löslichkeit und Temperatur', 'Wie viel Salz löst sich bei verschiedenen Temperaturen?', '8–10'],
  ['Thermochemistry/coffee', 'Mischtemperatur: Kaffee abkühlen', 'Heißen Kaffee mit kalter Milch mischen – welche Temperatur stellt sich ein?', '8–10'],
  ['Stoichiometry/oracle1', 'Koeffizienten einer Reaktion bestimmen', 'Durch Versuche herausfinden, in welchem Verhältnis Stoffe miteinander reagieren.', '9–10'],
  ['Stoichiometry/textbook', 'Überschuss und Unterschuss', 'Welcher Stoff reagiert vollständig, welcher bleibt übrig?', '10']
];
// Concord Consortium Lab: [Pfad, eigener deutscher Titel, Fach, Jahrgang, eigene Labor-Version]
const CONCORD = [
  ['sam/phase-change/2-two-types-of-gases', 'Teilchenmodell: Gas', 'Chemie', '5–8', 'teilchen'],
  ['sam/phase-change/3-liquids', 'Teilchenmodell: Flüssigkeit', 'Chemie', '5–8', 'teilchen'],
  ['sam/phase-change/4-solids', 'Teilchenmodell: Feststoff', 'Chemie', '5–8', 'teilchen'],
  ['sam/phase-change/states-and-temp', 'Aggregatzustände: Anziehung und Temperatur', 'Chemie', '6–9', 'teilchen'],
  ['sam/phase-change/6-phase-changes-caused-by-energy-input', 'Schmelzen und Sieden durch Energiezufuhr', 'Chemie', '7–9', ''],
  ['sam/diffusion/1-dropping-dye-on-click', 'Diffusion eines Farbtropfens', 'Chemie', '5–8', ''],
  ['sam/diffusion/2-temperature', 'Diffusion und Temperatur', 'Chemie', '6–9', ''],
  ['sam/diffusion/4-semipermeable', 'Diffusion durch eine halbdurchlässige Membran', 'Biologie', '8–10', 'membrantransport'],
  ['sam/gas-laws/3-volume-pressure-relationship', 'Gas: Volumen und Druck', 'Physik', '8–10', 'gase'],
  ['sam/gas-laws/4-temperature-volume-relationship', 'Gas: Temperatur und Volumen', 'Physik', '8–10', 'gase'],
  ['interactions/syringe', 'Gasdruck in der Spritze', 'Physik', '7–9', 'gase'],
  ['energy2d/htb/S3A1', 'Wärmeleitung in verschiedenen Stoffen', 'Physik', '6–9', 'waerme'],
  ['energy2d/htb/S4A1', 'Wärmeströmung (Konvektion)', 'Physik', '6–9', 'waerme'],
  ['sam/light-matter/sun-on-ground', 'Sonnenlicht, Infrarot und CO₂', 'Physik', '7–10', 'treibhaus'],
  ['interactions/dissolving-solubility', 'Lösen von Stoffen', 'Chemie', '8–10', 'konzentration'],
  ['sam/chemical-reactions/3-temperature-and-reaction-rate', 'Reaktionsgeschwindigkeit und Temperatur', 'Chemie', '9–10', '']
];
// GeoGebra-Materialien deutschsprachiger Lehrkräfte: [ID, Titel, Autor/Profil, Jahrgang]
const GEOGEBRA = [
  ['E6g2k9cJ', 'Hebelgesetz (zweiseitiger Hebel)', 'marco93', '6–8'],
  ['U6nuJvwv', 'Wippe: Drehmoment', 'kronberger', '7–9'],
  ['v99Q358S', 'Schiefe Ebene', 'Manfried Dürr', '8–10'],
  ['pA3tepmb', 'Kräfte an der schiefen Ebene', 'woto3', '8–10'],
  ['tDVav2UU', 'Kräfte beim Federpendel', 'trem', '8–10'],
  ['kCFuJ2SG', 'Energieumwandlung beim Federpendel', 'eckerts', '8–10'],
  ['WxeVcKP9', 'Federpendel: Schwingung', 'Georg Frühwirth', '9–10'],
  ['JQNsNAVF', 'Federpendel mit Dämpfung', 'scheiblechner', '10'],
  ['Ufa2TQm3', 'Das Fadenpendel', 'Andreas Lindner', '8–10'],
  ['CNFzCmmE', 'Brechung an einer planparallelen Platte', 'Franz Bönsel', '7–9'],
  ['Nw9JKN8B', 'Bildentstehung an einer Sammellinse', 'mathslehrer', '8–9'],
  ['sca2fxwr', 'Reelle und virtuelle Bilder bei der Sammellinse', 'schulphysikwiki', '8–9'],
  ['BjAyfKUy', 'Waagerechter Wurf: Überlagerung zweier Bewegungen', 'j.reiner', '9–10'],
  ['nVnRMDHp', 'Der schiefe Wurf', 'dr.marks', '10'],
  ['cRUcSKBw', 'Reihenschaltung von Widerständen', 'Frank Reuter', '8–10'],
  ['KyxyKB2X', 'Parallelschaltung von Widerständen', 'Frank Reuter', '8–10']
];
// Nur als Link (Einbetten nicht erlaubt bzw. Lizenz ungeklärt)
const LINKS = [
  ['LEIFIphysik – Simulationen und Versuche', 'https://www.leifiphysik.de', 'Sehr gute Erklärseiten und Simulationen. Das Einbetten ist laut Impressum nicht erlaubt – deshalb im Browser öffnen.'],
  ['Walter Fendt – Physik-Apps (HTML5, deutsch)', 'https://www.walter-fendt.de/html5/phde/', '57 Physik-Apps (Hebel, schiefe Ebene, Linsen, Ohmsches Gesetz …). Auf der Seite steht keine Lizenz – deshalb nur als Link.']
];
const QUELLEN = {
  phet: { name: 'PhET', lang: 'PhET Interactive Simulations, University of Colorado Boulder · CC BY-NC 4.0 · phet.colorado.edu', farbe: '#2563eb' },
  chem: { name: 'ChemCollective', lang: 'ChemCollective Virtual Lab, Carnegie Mellon University · CC BY-NC-ND 3.0 · chemcollective.org – Oberfläche englisch', farbe: '#ea580c' },
  concord: { name: 'Concord Consortium', lang: 'Concord Consortium · CC BY 4.0 · lab.concord.org – Oberfläche englisch', farbe: '#7c3aed' },
  geogebra: { name: 'GeoGebra', lang: 'GeoGebra-Material (geogebra.org) – Lizenz: nicht-kommerziell im Unterricht', farbe: '#0f766e' }
};
const FARBE = { Physik: '#2563eb', Chemie: '#ea580c', Biologie: '#16a34a', Mathematik: '#db2777', Erdkunde: '#a16207' };
const farbeVon = fach => FARBE[fach.split('/')[0]] || '#64748b';
// 'java:Projekt/Sim' = ältere Java-Simulation, die PhET über CheerpJ im Browser startet
const istJava = slug => slug.startsWith('java:');
const simName = slug => istJava(slug) ? slug.split('/')[1] : slug;
const phetUrl = slug => { if (istJava(slug)) { const [proj, sim] = slug.slice(5).split('/'); return `https://phet.colorado.edu/sims/cheerpj/${proj}/latest/${proj}.html?simulation=${sim}&locale=de`; }
  return (L.phetOffline || []).includes(slug) ? `offline/phet/${slug}_de.html` : `https://phet.colorado.edu/sims/html/${slug}/latest/${slug}_all.html?locale=de`; };
// Jahrgang „7–9“, „10“ oder „5 (Förderung)“ → [von, bis]; Filter „5–6“ usw. passt, wenn sich die Bereiche überschneiden
const jgBereich = jg => { const z = (String(jg).match(/\d+/g) || []).map(Number); return z.length ? [z[0], z[z.length - 1]] : [5, 10]; };
const jgPasst = (jg, f) => { if (f === 'alle') return true; const [a, b] = jgBereich(jg), [c, d] = jgBereich(f); return a <= d && b >= c; };
const ggbUrl = id => `https://www.geogebra.org/material/iframe/id/${id}/width/1200/height/700/border/888888/rc/false/ai/false/sdz/true/smb/false/stb/false/stbh/false/ld/false/sri/true/sfsb/true`;
// offline geladene PhET-Simulationen (Liste schreibt „Simulationen offline laden.bat“)
(() => { const s = document.createElement('script'); s.src = 'offline/phet/liste.js'; s.onerror = () => {}; document.head.append(s); })();

L.versuch({ id: 'phet', fach: 'physik', bereich: 'Simulationen', icon: '🌐', titel: 'Simulationen aus dem Netz', jg: '5–10',
  kurz: 'Über 160 geprüfte Simulationen für Jg. 5–10: 115 PhET-Sims auf Deutsch für Physik, Chemie, Biologie, Mathe und Erdkunde (die meisten auch offline ladbar), das virtuelle Chemielabor von ChemCollective, Teilchen- und Wärmemodelle von Concord und GeoGebra-Materialien. Mit Filter nach Fach und Jahrgang und Hinweis auf die eigene Labor-Version.',
  start(v) {
    let quelle = 'phet', filter = 'alle', jgFilter = 'alle', offen = null, suche = '';
    const feld = h('div', { style: 'position:absolute;inset:0;overflow:auto;padding:16px 18px;background:var(--bg, #0f172a)' }); v.buehne.append(feld);
    const eigenLink = eigen => { const def = eigen && L.versuche.find(x => x.id === eigen); return def ? h('span', { style: 'font-size:12px;color:#16a34a;cursor:pointer', onclick: e => { e.stopPropagation(); location.hash = '#' + eigen; } }, `🧪 Eigene Version: ${def.titel}`) : null; };
    const karte = (titel, unter, farbe, onclick, ...mehr) => h('button', { class: 'knopf', style: `display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;text-align:left;border-left:6px solid ${farbe};min-height:96px`, onclick }, h('b', { style: 'font-size:15px' }, titel), h('span', { class: 'hint', style: 'margin:0' }, unter), ...mehr.filter(Boolean));
    const passt = (titel, fach, jg) => (filter === 'alle' || fach.split('/').includes(filter)) && (jg == null || jgPasst(jg, jgFilter)) && (!suche || titel.toLowerCase().includes(suche));
    const zeige = () => { feld.innerHTML = '';
      if (offen) { const { titel, url, q, nachricht, extern } = offen; feld.style.padding = '0'; feld.style.overflow = 'hidden';
        const kopf = h('div', { style: 'display:flex;gap:8px;align-items:center;padding:6px 10px;background:#111827;color:#fff;flex-wrap:wrap' }, v.knopf('← Zur Liste', () => { offen = null; zeige(); }), h('b', { style: 'flex:1;min-width:200px' }, titel, h('div', { style: 'font-size:11px;font-weight:400;opacity:.75' }, QUELLEN[q].lang + (q === 'phet' && url.startsWith('offline/') ? ' · offline gespeichert' : ''))),
          h('a', { href: extern || url, target: '_blank', rel: 'noopener', class: 'knopf', style: 'text-decoration:none;color:inherit' }, '↗ Im Browser öffnen'));
        const fr = h('iframe', { src: url, title: titel, allow: 'fullscreen', allowfullscreen: true, style: 'border:0;width:100%;height:calc(100% - 52px);background:#fff' });
        if (nachricht) fr.addEventListener('load', () => { setTimeout(() => { try { fr.contentWindow.postMessage(nachricht, '*'); } catch (e) {} }, 400); }, { once: true });
        feld.append(kopf, fr); return; }
      feld.style.padding = '16px 18px'; feld.style.overflow = 'auto';
      const gitter = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px' });
      if (quelle === 'phet') { feld.append(v.text('PhET Interactive Simulations, University of Colorado Boulder (phet.colorado.edu), Lizenz CC BY-NC 4.0 – im Unterricht frei nutzbar. ' + ((L.phetOffline || []).length ? `💾 ${L.phetOffline.length} Simulationen sind offline gespeichert.` : 'Ohne Internet: einmal „Simulationen offline laden.bat“ im Labor-Ordner starten.')));
        PHET.filter(s => passt(s[1], s[2], s[3])).forEach(([slug, titel, fach, jg, eigen]) => gitter.append(karte(titel, `${fach.replace('/', ' · ')} · Jg. ${jg}${(L.phetOffline || []).includes(slug) ? ' · 💾 offline' : ''}${istJava(slug) ? ' · ☕ ältere Version, Start dauert etwa 1 Minute' : ''}`, farbeVon(fach), () => { offen = { titel, url: phetUrl(slug), q: 'phet', extern: `https://phet.colorado.edu/de/simulations/${simName(slug)}` }; zeige(); }, eigenLink(eigen)))); }
      if (quelle === 'chem') { feld.append(v.text('Virtuelles Chemielabor der Carnegie Mellon University (chemcollective.org), Lizenz CC BY-NC-ND 3.0. Die Oberfläche ist englisch (volume = Volumen, beaker = Becherglas, stockroom = Chemikalienschrank). Die Aufgaben unten sind eigene Kurzfassungen; die Aufgabe lädt das passende Chemikalienangebot.'));
        CHEM.filter(c => passt(c[1], 'Chemie', c[3])).forEach(([pfad, titel, text, jg]) => gitter.append(karte(titel, `Chemie · Jg. ${jg}`, '#ea580c', () => { offen = { titel, url: 'https://chemcollective.org/chem/jsvlab/vlab.html', q: 'chem', nachricht: pfad === 'default' ? null : { assignmentPath: pfad, loggingEnabled: false, language: 'en' }, extern: 'https://chemcollective.org/vlabs' }; zeige(); }, h('span', { style: 'font-size:12.5px;opacity:.85' }, text)))); }
      if (quelle === 'concord') { feld.append(v.text('Modelle des Concord Consortium (lab.concord.org), Lizenz CC BY 4.0. Die Beschriftung ist englisch, die Teilchenbewegung spricht für sich: Start ▶, Temperatur- und Energieregler. Das Laden dauert etwa 10 Sekunden.'));
        CONCORD.filter(c => passt(c[1], c[2], c[3])).forEach(([pfad, titel, fach, jg, eigen]) => gitter.append(karte(titel, `${fach} · Jg. ${jg}`, farbeVon(fach), () => { offen = { titel, url: `https://lab.concord.org/embeddable.html#interactives/${pfad}.json`, q: 'concord' }; zeige(); }, eigenLink(eigen)))); }
      if (quelle === 'geogebra') { feld.append(v.text('GeoGebra-Materialien deutschsprachiger Lehrkräfte (geogebra.org). Nutzung im eigenen Unterricht erlaubt. Es sind Fremdmaterialien: vor dem Einsatz einmal ansehen.'));
        GEOGEBRA.filter(g => passt(g[1], 'Physik', g[3])).forEach(([id, titel, autor, jg]) => gitter.append(karte(titel, `Physik · Jg. ${jg} · von ${autor}`, '#0f766e', () => { offen = { titel, url: ggbUrl(id), q: 'geogebra', extern: `https://www.geogebra.org/m/${id}` }; zeige(); }))); }
      if (quelle === 'links') { feld.append(v.text('Diese Angebote dürfen nicht eingebettet werden (oder nennen keine Lizenz). Sie öffnen sich im Browser.'));
        LINKS.forEach(([titel, url, text]) => gitter.append(h('a', { class: 'knopf', href: url, target: '_blank', rel: 'noopener', style: 'display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px;text-align:left;border-left:6px solid #64748b;min-height:96px;text-decoration:none;color:inherit' }, h('b', { style: 'font-size:15px' }, '↗ ' + titel), h('span', { style: 'font-size:12.5px;opacity:.85' }, text)))); }
      if (!gitter.children.length) gitter.append(v.text('Nichts gefunden.'));
      feld.append(gitter); };
    const such = h('input', { type: 'search', class: 'knopf', placeholder: '🔎 Suchen (z. B. Feder, pH, Linse)', style: { width: '100%' }, oninput: e => { suche = e.target.value.trim().toLowerCase(); offen = null; zeige(); } });
    v.regler.append(v.titel('Quelle'), v.wahl([['phet', `PhET (${PHET.length})`], ['chem', `ChemCollective (${CHEM.length})`], ['concord', `Concord (${CONCORD.length})`], ['geogebra', `GeoGebra (${GEOGEBRA.length})`], ['links', 'Nur als Link']], quelle, w => { quelle = w; offen = null; zeige(); }),
      v.titel('Fach'), v.wahl([['alle', 'Alle'], ['Physik', 'Physik'], ['Chemie', 'Chemie'], ['Biologie', 'Biologie'], ['Mathematik', 'Mathe'], ['Erdkunde', 'Erdkunde']], filter, w => { filter = w; offen = null; zeige(); }),
      v.titel('Jahrgang'), v.wahl([['alle', 'Alle'], ['5–6', '5/6'], ['7–8', '7/8'], ['9–10', '9/10']], jgFilter, w => { jgFilter = w; offen = null; zeige(); }), such,
      v.text('Antippen öffnet die Simulation hier im Labor. Ohne Internet bleibt das Fenster leer – dann offline gespeicherte PhET-Sims oder die eigenen Labor-Versionen (🧪) verwenden.'),
      v.text('Schreiben über der Simulation: unten ✏️ Stift, 📏 Linie, 🔤 Text wählen. Mit 👆 Bedienen wird die Simulation bedient. 📝 Tafelblatt öffnet daneben ein leeres Blatt.'));
    v.schritte([{ text: 'Wähle eine Quelle und eine Simulation passend zum Thema der Stunde.', pruef: () => !!offen }, { text: 'Vergleiche mit der eigenen Labor-Version (🧪), falls vorhanden – dort gibt es Anleitung, Messwerte und Auswertung.' }]);
    v.intern = { anzahl: () => ({ phet: PHET.length, chem: CHEM.length, concord: CONCORD.length, geogebra: GEOGEBRA.length }), oeffne: (q, i) => { quelle = q; offen = null; zeige(); feld.querySelectorAll('button.knopf')[i].click(); }, offen: () => offen };
    zeige();
  }
});
L.phetListe = PHET.map(s => s[0]);
})();
