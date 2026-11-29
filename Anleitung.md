# Digitales Labor – Kurzanleitung

Interaktive Versuche für Physik, Chemie und Biologie – zum Durchführen an der Tafel (Smartboard) oder am Tablet. Läuft ohne Installation im Browser (Microsoft Edge), auch ohne Internet.

## Starten

1. Einmalig **„Desktop-Verknüpfung erstellen.bat“** doppelklicken. Auf dem Desktop erscheinen **„Digitales Labor“** und – wenn SMART-Software installiert ist – **„Digitales Labor (ohne SMART Ink)“**.
2. Am SMART Board die Verknüpfung **ohne SMART Ink** nehmen: SMART Ink wird pausiert, solange das Labor offen ist, und danach wieder gestartet (Protokoll: `%LOCALAPPDATA%\Labor-App\start.log`).
3. Auf Schul-PCs mit Sperren probiert „Desktop-Verknüpfung erstellen.bat“ drei Wege nacheinander (PowerShell → VBScript → einfache Verknüpfung). Ist PowerShell gesperrt, beendet der Starter SMART Ink trotzdem – es kommt dann erst nach dem Neuanmelden wieder.

Der Ordner `Labor-App` kann wie die Tafel-App auf IServ, einen USB-Stick oder einen anderen PC kopiert werden. Für Android-Boards: wie bei der Tafel-App einmal über eine https-Adresse installieren.

## Startseite

- **🔎 Suche** oben im Kopf: ein oder mehrere Wörter eintippen (z. B. „Feder“, „pH Wert“, „Skelett“) – Umlaute dürfen auch als ae/oe/ue geschrieben werden.
- **Fächer als Reiter** (Alle, Sicherheit, Physik, Chemie, Biologie, Technik, ★ Favoriten) mit der Anzahl der Versuche. Im Fach lassen sich die **Bereiche** einzeln wählen (z. B. Physik › Optik).
- **Jahrgang** wählen – dann erscheinen nur passende Versuche (die Wahl bleibt gespeichert).
- Unter „Alle“: **★ Favoriten**, **🕘 Zuletzt geöffnet** und eine Übersicht aller Fächer mit ihren Bereichen. Mit ☆ an einer Karte wird ein Versuch Favorit.

## Bedienung in jedem Versuch

**Oben:**

| Knopf | Wirkung |
|---|---|
| **📋 Anleitung** | Schritt-für-Schritt-Anleitung. Viele Schritte werden **automatisch abgehakt**, sobald sie am Versuch erledigt sind („✓ Geschafft!“). **💡 Hilfe** zeigt einen Tipp. So können Schülerinnen und Schüler selbstständig arbeiten. |
| **📊 Auswertung** | Messwerte, Tabellen, Diagramme und Merksätze – erst eingeblendet, wenn Sie es möchten. |
| **📓 Protokoll** | Digitales Experimentierheft: Fragestellung, Vermutung, Durchführung, Beobachtung, Auswertung, Erkenntnis. Wird auf dem Gerät gespeichert; **🖨 Drucken / PDF** ergibt ein Protokollblatt mit Name/Klasse/Datum. |
| **↺ Neu** | Versuch zurücksetzen. |

Die Fenster **lassen sich an der Titelleiste (⠿) verschieben** und mit **▴** einklappen.

**Unten – Leiste wie bei der Tafel:** **👆 Bedienen** (den Versuch bedienen), **✏️ Stift**, **🖍️ Marker**, **🧽 Radierer**, Farben und Stärken **S / M / L** (die gewählte ist lila umrandet), **↶ Zurück**, **🗑 Schrift weg**. Was man schreibt, liegt über dem Versuch; der Versuch selbst bleibt unverändert. Zum Weiterarbeiten am Versuch wieder **👆 Bedienen** wählen.

**🖊 Stift schreibt** (unten rechts, standardmäßig an): Wie an der Tafel schreibt der **Stift immer**, der **Finger bedient** den Versuch – ohne umzuschalten. Die Stift-Rückseite bzw. Radiertaste radiert. Ausgeschaltet bedient auch der Stift den Versuch.

**Werte direkt am Gerät:** Viele Bauteile lassen sich antippen – daneben erscheint ein Einstellfeld mit großen **− / +**-Knöpfen (z. B. Spannungsquelle, Widerstand, Glühlampe mit frei wählbaren Nennwerten wie 6,9 V / 0,3 A). Zu hohe Spannung lässt eine Lampe durchbrennen.

**Direkt im Bild anfassen** (Beispiele): Bauteile auf das Steckbrett ziehen, Hahn der Bürette antippen, Lampe verschieben, Kerze und Schirm verschieben, Mikroskop-Räder drehen, Marmor in den Kolben ziehen, Solarmodul neigen, Pfeile im Nahrungsnetz ziehen.

## Die Versuche

### ⚡ Physik
- **Mechanik**
  - **🪶 Freier Fall & Luftwiderstand (7–10):** Fallrohr mit Vakuumpumpe; Eisenkugel, Feder, Papier … im Vakuum oder in Luft. **Stroboskop-Aufnahme** zeigt die Abstände in festen Zeitabständen. Auswertung: s-t- und v-t-Diagramm, t = √(2h : g). *Modell:* F_L = ½·ρ·c_w·A·v².
  - **📐 Schiefe Ebene & Reibung (8–10):** Neigung, Masse, Oberfläche (Haft-/Gleitreibung); maßstäbliche Kraftpfeile F_G, F_H, F_N, F_R; Grenzwinkel tan α = μ.
  - **🚃 Stöße auf der Luftkissenbahn (9–10):** elastisch/unelastisch; Impuls und Bewegungsenergie vor und nach dem Stoß.
- **Elektrizität**
  - **💡 Stromkreise bauen und messen (5–10):** (vereint den früheren Stromkreis-Baukasten und das E-Labor; alte Links auf `#elabor` führen hierher) Bauteile aus der **Bauteil-Kiste** frei auf die Experimentierplatte ziehen, Enden zusammenschieben = verbinden, Verbindungspunkt antippen = trennen, zurück in die Kiste = entfernen. Bauteile: Spannungsquelle (4,5 V Flachbatterie, 1,5/3/6 V Batteriehalter, sonst Netzgerät; rote Leitung am Pluspol, schwarze am Minuspol, umpolbar), Glühlampe (Nennwerte einstellbar, brennt bei Überlast durch), Widerstand (Farbringe), Messerschalter, Feinsicherung (schmilzt), Amperemeter, Kabel. **Ansicht realistisch oder als Schaltplan** (Schaltzeichen nach DIN EN 60617, auch das Messgerät). **Vielfachmessgerät** mit roter und schwarzer Messspitze (V parallel, A in Reihe; Fehlschaltungen werden erklärt). Elektronen oder technische Stromrichtung sichtbar, Kurzschluss mit heißen Kabeln und Sicherung, Beispiele Einfach/Reihe/Parallel/Ohmsches Gesetz, Messreihe „U und I merken“ mit U-I-Diagramm, Erkennung von Reihen-/Parallelschaltung. *Modell:* Lampe als fester Widerstand (Nennspannung : Nennstrom), Quelle mit Innenwiderstand 0,2 Ω.
- **Optik**
  - **🔦 Brechung & Reflexion (7–9):** Laser ziehen, verschiedene Stoffe, Totalreflexion; Helligkeit nach Fresnel.
  - **🔍 Linsen, Lupe, Mikroskop, Fernrohr (7–10):** **Optische Bank** mit flackernder Kerze, Linse und Schirm – den Schirm verschieben, bis das Bild scharf ist (Unschärfe physikalisch berechnet). Außerdem Bildkonstruktion mit den drei Hauptstrahlen, Zerstreuungslinse, Mikroskop und Kepler-Fernrohr.
- **Akustik & Schwingungen**
  - **🔊 Töne & Oszilloskop (5–8):** echter Ton aus den Lautsprechern; Frequenz und Amplitude an den Knöpfen drehen; Oszilloskop mit Zeitbasis; Mikrofon misst die eigene Stimme.
  - **👏 Schallgeschwindigkeit (7–9):** Echo vor der Hauswand, Messung per Hand (mit Reaktionszeit) oder Mikrofon; c = 331,5 m/s + 0,6 m/s·ϑ.
  - **〰️ Erzwungene Schwingung & Resonanz (9–10):** Federpendel mit Motor, Resonanzkurve, Dämpfung.
- **Energie & Messen**
  - **☀️ Solarmodul ausrichten (7–10):** Sonnenbahn für Niedersachsen (Sommer/Frühling/Winter), Modul neigen, Leistung, Tagesertrag, beste Neigung.

- **🧲 Magnetismus (Bereich Magnetismus, Jg. 5–7):** magnetische Stoffe testen (Nagel, Büroklammer, Nickel, Alu, Kupfer, Holz, Kunststoff, Glas, Münzen – 1/2/5 Cent ja, 10–50 Cent nein, 1 €/2 € kaum) mit Ergebnistabelle; Pole (Stab- und Hufeisenmagnet, Kraftsensor); Magnetfeld mit Eisenfeilspänen (streuen, klopfen) und Kompassnadeln; Magnetisieren mit Elementarmagnet-Modell, Entmagnetisieren, Magnet teilen; Abschirmung (nur Eisenblech); Erdmagnetfeld und Kompass. Der Elektromagnet steht jetzt ebenfalls unter Magnetismus.

### 🌦️ Wetter & Klima (Physik)
- **💧 Wasserkreislauf:** Landschaft im Schnitt mit Verdunstung, Wolken, Steigungsregen, Schnee, Abfluss, Versickerung, Grundwasser (17 Stationen); Wasser für die Stadt mit Brunnen, Wasserwerk, Hochbehälter, Haus und Kläranlage; Quiz.
- **🌬️ Wetter und Wind:** Hoch und Tief, Land-See-Wind, Beaufort-Skala; Wolkenbildung, Wolkenarten, Niederschlag, Fronten, Wetterkarte; Golfstrom; Wetterstation mit Wetterhütte, Regenmesser, Messmast und Wetterprotokoll.
- **🌡️ Treibhauseffekt:** Strahlungsbilanz, Treibhausgase.
- **🌍 Klimawandel:** CO₂- und Temperaturkurven (Richtwerte), Kohlenstoffkreislauf, Folgen (Nordseeküste mit Deich bei steigendem Meeresspiegel, Gletscher, Extremwetter, Höhenstufen), CO₂-Rechner.
- **🗺️ Klimadiagramm und Klimazonen:** Klimadiagramme nach Walter/Lieth lesen (13 Stationen von Hannover bis Südpol, Monate antippen, Aufgaben zu wärmstem/kältestem Monat, Jahresschwankung, Trockenzeit), selbst zeichnen (Tabelle oder mit dem Finger, Prüfen), Klimazonen der Erde auf der Weltkarte mit Merkmalen, Vegetation und passenden Diagrammen; Ursache: Einstrahlungswinkel auf der Erdkugel je Jahreszeit. Klimawerte sind gerundete Richtwerte (DWD/WMO).

### ⚗️ Chemie
- **🫧 Teilchenmodell & Diffusion (5–8):** Aggregatzustände von Wasser, Ethanol, Sauerstoff, Eisen; Diffusion zweier Gase bei verschiedenen Temperaturen.
- **🧪 Titration (8–10):** Stativ, Bürette mit **Hahn zum Antippen** (zu / tropfenweise / offen), **Magnetrührer** (an/aus), Schlieren und allmähliche Farbmischung, mengenrichtiger Füllstand, pH-Elektrode. Exakter pH-Wert, Titrationskurve, unbekannte Konzentration.
- **🌈 pH-Wert im Alltag (7–9):** Haushaltsstoffe mit Universalindikator; Verdünnungsreihe (pH steigt je 1:10 um 1, wird aber nie alkalisch).
- **⏱️ Reaktionsgeschwindigkeit (9–10):** Marmor aus dem Wägeschälchen in den Kolben ziehen; Blasen, Schaum, Kolbenprober, Stoppuhr; Zerteilungsgrad, Konzentration, Temperatur.
- **⚛️ Atombau: Schalenmodell (8–10):** Protonen, Neutronen, Elektronen aus Vorratsschalen; Elektronen kreisen; Element, Isotop (stabil/radioaktiv), Ion, Edelgaskonfiguration (Z = 1–20).
- **🔋 Batterie: galvanische Zelle (9–10):** Mg, Zn, Fe, Pb, Cu, Ag; Spannung aus der Spannungsreihe; mit LED fließen Elektronen, die Anode löst sich auf, an der Kathode scheidet sich Metall ab.
- **♻️ Kunststoffe trennen (7–10):** Schwimm-Sink-Verfahren mit Wasser, Alkohol-Gemisch, Kochsalz- und Calciumchloridlösung; PET/PVC lassen sich so nicht trennen.

### 🌱 Biologie
- **🔬 Mikroskop (5–7):** Mikroskop-Gerät neben dem Sehfeld: **Revolver antippen**, **Grob- und Feintrieb mit dem Finger drehen**, Licht schalten; Zwiebelhaut, Wasserpest (Zytoplasmaströmung), Mundschleimhaut; Beschriftung; echte Größen.
- **🌿 Fotosynthese (7–10):** Lampe direkt verschieben; Bläschen zählen; Lichtfarbe, CO₂, Temperatur; Gas sammeln, Glimmspanprobe. *Modell:* Licht ∝ 1/Abstand², Minimumfaktor.
- **🧫 Enzym-Versuch mit Speichel (7–10):** Wasserbad, Iodproben auf der Tüpfelplatte alle 30 s; Temperatur, pH, Kontrollversuch.
- **🥔 Nährstoffnachweise (5–8):** Kartoffel, Brot, Apfelsaft, Traubenzucker-Lösung, Milch, Eiklar, Öl, Nuss und Wasser (Blindprobe) im Reagenzglasständer untersuchen: Stärke mit Iod-Kaliumiodid-Lösung, Glucose mit Teststreifen, Fehling-Probe im Wasserbad (Heizplatte oder Brenner), Fettfleckprobe auf Filterpapier, Biuret-Probe für Eiweiß; Vergleichsreihe aller Lebensmittel, Ergebnis-Tabelle (+/−) zum Ausfüllen mit Vergleich.
- **❤️ Herz, Kreislauf und Puls (6–9):** schlagendes Herz, Lungen- und Körperkreislauf, Puls zählen, Belastung, Training, Herzminutenvolumen.
- **🫁 Atmung: Lunge und Gasaustausch (5–8):** Atemwege von vorn (Lappen, Bronchien, Rippen antippbar), Bauch- und Brustatmung im Längsschnitt, Glockenmodell zum Ziehen (auch undicht = Pneumothorax), Gasaustausch im Lungenbläschen, Ein- und Ausatemluft mit Kalkwasserprobe, Atemfrequenz von Ruhe bis Sprint, Rauchen (sachlich).
- **🍞 Verdauung: Weg der Nahrung (5–8):** Verdauungsorgane in echter Lage antippen, ein Bissen wandert mit Peristaltik vom Mund bis zum After (Länge und Zeit je Station), Zerlegung von Stärke, Eiweiß und Fett Station für Station, Darmzotten mit Oberflächenvergrößerung, Quiz.
- **👂 Ohr: Bau und Hören (5–8):** Schnitt durch das Ohr mit Lupe aufs Mittelohr, Schallweg animiert (Trommelfell, Hammer, Amboss, Steigbügel, Schnecke, Hörnerv), abgerollte Schnecke mit Wanderwelle je Tonhöhe, dB-Skala mit erlaubter Zeit pro Tag und Haarzellen, Gleichgewichtssinn (Bogengänge, Vorhofsäckchen).
- **🦊 Räuber und Beute (9–10):** Hasen und Füchse (Lotka-Volterra), Eingriffe, Volterra-Regeln.
- **🕸️ Nahrungsnetz im Wald (5–8):** Pfeile ziehen und prüfen lassen; Produzenten, Konsumenten, Destruenten; Arten entfernen.
- **🌸 Vererbung nach Mendel (9–10):** Kreuzungsschema, viele Nachkommen per Zufall, Mendelsche Regeln.
- **🌳 Stammbaumanalyse (9–10):** Vermutung wählen – die App prüft alle möglichen Genotypen und begründet, ob der Erbgang möglich oder ausgeschlossen ist.
- **🐦 Evolution (9–10):** drei Teile. **Darwinfinken:** Population von Mittleren Grundfinken über viele Jahre – Normal-, Dürre- oder Regenjahr wählen, Histogramm der Schnabeltiefe (wer verhungert, wer überlebt, Nachkommen), Verlauf des Mittelwerts; Variation oder Vererbung ausschalten; Schnabelformen von sechs Arten im Stammbaum. **Homologie:** Arm, Vorderbein, Flosse und Flügel von Mensch, Katze, Wal, Fledermaus und Vogel mit farbig gleichen Knochen, antippbar. **Erdgeschichte:** maßstäbliche Zeitleiste mit Zoom, Erdzeitalter, Ereignissen und Erd-Uhr (Erdgeschichte als ein Tag). Lamarck und Darwin im Vergleich in der Auswertung. *Modell:* Erblichkeit der Schnabeltiefe etwa 0,75; Dürre: rund 15 % überleben.

### Neu dazugekommen
- **Physik:** 🧲 **Elektromagnet** (Büroklammern, Eisenkern, Windungen, Kompassnadeln, Eisenfeilspäne) · 🌀 **Induktion & Generator** (Magnet in Spule schieben, Handkurbel-Generator mit Lampe und Oszilloskop) · ⚓ **Dichte & Auftrieb** (Kraftmesser, Überlaufgefäß, Messzylinder; schwimmen – schweben – sinken).
- **Chemie:** 🫧 **Teilchenmodell** neu: Becherglas auf Heiz-/Kühlplatte – Eis schmilzt und schwimmt, Wasser siedet mit Dampfblasen und Nebel, Lupe ins Teilchenmodell, Temperaturkurve mit Haltepunkten; Diffusion mit Kaliumpermanganat-Kristall (kalt/warm).
- **Biologie:** 🔬 **Mikroskop** neu: Objektträger aus dem Präparatekasten auf den Tisch ziehen, echtes Blatt mit Blattrand und Mittelrippe, weiches Hineinzoomen, neu: Blattunterseite mit Spaltöffnungen, Luftblasen. ❤️ **Herz** neu: Herz im Schnitt mit Klappen, Blutfluss und EKG; Kreislauf im menschlichen Körper.

### 🛡️ Sicherheit im Fachraum (Halbjahresbeginn)

Allgemeine Belehrungen (Brandschutz, Schulordnung, Hygiene, Waffenerlass, Schulweg …) sind in die eigene App **Belehrungen-App** umgezogen.
Grundlage: RiSU (in Niedersachsen per Erlass verbindlich) – Unterweisung zu Beginn jedes Schulhalbjahres, Dokumentation z. B. im Klassenbuch.
- **🧭 Begehbarer Fachraum** (Chemie, Physik, Biologie, Technik): Raummodell von schräg oben (nach dem Vorbild der DGUV-Seite „Sichere Schule“), **drehbar** (wischen oder ↺ ↻), mit ＋ − / zwei Fingern / Mausrad heranholen und dann verschieben; „Ganzer Raum“ setzt zurück. Alle Sicherheitseinrichtungen finden und antippen: Not-Aus, Feuerlöscher (Chemie: CO₂) mit gelb-schwarzem Boden, Löschsand, Augendusche, Erste Hilfe, Fluchtweg und Rettungsplan, Notruf-Telefon, Abzug, Gashähne und Gas-Haupthahn, Sicherheitsschrank, Vorbereitungsraum; Physik: Hauptschalter mit FI, Schutzkleinspannung; Technik: abgetrennter Maschinenraum mit Glaswand, Werkbänke mit Abständen, Absaugung, Schutzausrüstung.
  Umschalter **Ansicht**: neben der Schrägansicht auch **„🧍 Im Raum stehen“** – Blick aus Augenhöhe (ca. 1,60 m) mit echter Perspektive, Rundumblick über 360° (wischen, runde Pfeile, „Umdrehen“; nach oben/unten wischen oder ⌃ ⌄ neigt den Blick, zwei Finger/Mausrad = genauer hinsehen). Standort wählen (Tür, Raummitte, Lehrertisch, hinten, im Werkraum auch Maschinenraum) oder auf den kleinen Grundriss unten links tippen – der gelbe Kegel zeigt die Blickrichtung. Alle Sicherheitseinrichtungen sind auch hier antippbar.
- **✅ Richtig oder falsch?** Regelkarten für Allgemein, Chemie, Physik, Biologie, Technik und Notfall.
- **⚠️ Gefahrenpiktogramme** kennenlernen und im Quiz zuordnen.
- **🔥 Verhalten im Brandfall:** Schritte ordnen und auf dem Gebäudeplan den sicheren Fluchtweg finden.
- **🦺 Schulweg:** dunkle, helle und reflektierende Kleidung nachts im Scheinwerferlicht, mit Anhalteweg.
- **📢 Pflichtbelehrungen zum Schuljahresbeginn** (Klassenlehrkraft): Hygiene/Infektionsschutz, Brand- und Notfall, Verkehr und Schulbus, Schulalltag, Sport/Kunst, Ausflüge, rechtliche Hinweise – als Situationen „Was ist richtig?“ (nach eurer schulinternen Übersicht).
- **🔎 Chaos im Werkraum:** Suchbild mit 10 Fehlern.
- Regelkarten auch zu Schulweg & Alltag und Sport & Kunst; neu (17. 11.): Gehörschutz an lauten Maschinen, Kreissäge erst ab 18, Werkbank und Boden **absaugen statt fegen** (Holzstaub).
- **📝 Belehrung dokumentieren:** Themen abhaken (im Labor behandelte werden vorgeschlagen), Protokoll mit Unterschriftenliste drucken/als PDF.

### 🛠️ Technik
- **🏍️ Viertakt- und Zweitaktmotor** im Schnitt (Kurbel von Hand drehen, Ventile/Nockenwelle bzw. Schlitze).
- **🌀 Elektromotor** (Gleichstrom, Kommutator, Kräfte, Totpunkt).
- **🪛 Bohrmaschinen-Führerschein:** Teile kennen, Sicherheits-Check, Drehzahl n = v·1000 : (π·d) nach eurer Drehzahltabelle, sicher bohren, Prüfung mit Urkunde.
- **📐 Technisches Zeichnen:** Zeichenblatt mit Raster und Schriftfeld, Linienarten nach Norm, Maßlinien; Dreitafelprojektion (Methode 1) zu drehbaren Werkstücken – gemeinsam zeichnen, Lösung einblenden oder prüfen lassen. Werkzeuge wie in Zeichenprogrammen: **↖ Auswählen/verschieben** (Endpunkt ziehen = Länge ändern, danach Linienart wählen = Linienart ändern), **▭ Rechteck**, **Objektfang** an Endpunkten (🧲 ein/aus), pinke **Hilfslinien** bei gleicher Höhe/Breite, Längenanzeige beim Zeichnen.
- **⚙️ Getriebe:** Zahnradgetriebe (mit Zwischenrad), Riementrieb (offen/gekreuzt), Kettentrieb am Fahrrad – Umdrehungen zählen, Übersetzung i, Drehzahl, Drehrichtung.
- **💨 Pneumatik:** 3/2- und 5/2-Wegeventil, einfach- und doppeltwirkender Zylinder schiebt Pakete vom Band, Drosselrückschlagventile, Schaltplan nach Norm.
- **🏠 Elektroinstallation im Haus:** Aus-, Wechsel- und Kreuzschaltung (Schalter im Raum oder im Schaltplan antippen, Leitungen unter Putz, Stromweg oder Elektronen), Schutzkontaktsteckdose im Schnitt mit L/N/PE, Fehlerfall Gehäuseschluss mit und ohne Schutzleiter bzw. FI, Leitungsschutz- und FI-Schalter von innen; Hausschnitt vom Erdkabel bis zu den Stromkreisen, dazu Wasser- und Gasleitung (filterbar, antippbar). Arbeiten an der Hausinstallation nur durch Elektrofachkräfte.
- **🏭 Vom Kraftwerk zur Steckdose:** Kohle-, Gas- (GuD), Kern-, Wasser-, Windkraftwerk und Photovoltaik schematisch im Schnitt mit Energieflussdiagramm (Richtwerte); Transformator (Windungszahlen, Messgeräte, warum Hochspannung); Stromnetz von 380 kV bis zum Hausanschluss mit antippbaren Stationen.
- **🔧 Elektrowerkzeuge im Funktionsschnitt:** Schlagbohrmaschine (Universalmotor, 2-Gang-Getriebe, Schlagwerk, Bohrfutter – 15 Bauteile antippbar, Drehen/Schlagen animiert) und Winkelschleifer (Kegelradgetriebe, Spindelarretierung, Schutzhaube, Funkenflug, Sicherheitsregeln, zulässige Drehzahl der Scheibe); Vergleich und Rechenaufgaben zu Drehzahl, Übersetzung und Umfangsgeschwindigkeit.

### Neu (November 2026)
- **📦 13 neue Versuche (28. 11. 2026):**
  - **Chemie:**
    - 🧪 **Periodensystem der Elemente:** antippen, Trends, 22 Stoffbilder, Alkalimetalle in Wasser, Quiz
    - 🧂 **Ionenbindung:** Natrium und Chlor, Elektronenübergang, drehbares NaCl-Gitter, Leitfähigkeit, Formeln
    - 🔩 **Rosten:** Nagelreihe im Zeitraffer, Eisenwolle, Rostschutz
    - 🔥 **Feuer und Löschen – das Branddreieck:** Kerze unter dem Glas, Flammzonen, Zündtemperatur, Löschen, Fettbrand, Brandklassen
  - **Physik:** neue Bereiche **Erde & Weltall** und **Kernphysik**
    - 🌍 **Jahreszeiten:** Erdachse, Sonnenstand in Niedersachsen, Taschenlampenversuch, Polartag
    - 🌙 **Mond:** Phasen, Mond- und Sonnenfinsternis, Bahnneigung, Gezeiten
    - ☢️ **Radioaktivität:** Zählrohr, α/β/γ abschirmen, Magnetfeld, Halbwertszeit, Strahlenschutz
    - 🌊 **Golfstrom – Wirkung auf Wetter und Klima:** Meerestemperatur-Karte, Klimadiagramm-Paare auf gleicher Breite, eisfreie Häfen, Westwind und Tiefs, Modellversuch Umwälzung, Abschwächung nach Weltklimarat. Im Versuch „Wetter“ führt ein Knopf im Teil Golfstrom dorthin.
  - **Technik:** neuer Bereich **Bautechnik**
    - 🛠️ **Drehmaschine und Fräsmaschine:** selbst drehen und fräsen, Drehzahl berechnen, Sicherheitsfehler finden. Seit 28. 11. abends: Im Vergleich Drehen/Fräsen wächst die Nut hinter dem Fräser als echte Vertiefung mit, die Späne sind metallisch blank.
    - 🖨️ **3D-Drucker:** Druck Schicht für Schicht, Slicer, vom Modell zum Objekt, Druckfehler
    - 🚲 **Fahrrad:** Bauteile, Gänge und Weg, Bremse als Hebel, Dynamo, Prüfung nach StVZO
    - 🌉 **Brücken und Fachwerk:** Dreieck statt Viereck, Zug und Druck bei einer Lkw-Überfahrt, Brückentypen, Fachwerkhaus, Profile
    - 🔌 **Logikgatter:** UND, ODER, NICHT, XOR mit Tastern und Lampe, Wahrheitstabellen, Gatter-Baukasten, Alltagsbeispiele, Halbaddierer
- **🎨 Einheitliches Design (27. 11. 2026):** Alle Versuche nutzen dieselben Hintergründe (Schemafläche, Aufbauplatte, Landschaft, Laborraum), dieselben Schilder, Karten und Statuszeilen. Dunkel ist Standard, hell funktioniert überall. Kraftpfeile haben feste Farben: Gewichtskraft rot, Zugkraft blau, Normalkraft grün, Reibung orange. Am großen Bildschirm (Smartboard) wird die Schrift automatisch bis zu 20 % größer.
- **⚙️ Getriebe:** zeigt jetzt auch das Drehmoment (Regler M₁, Anzeige M₂ = M₁ · i).
- **🐕 Körperbau:** Augen und Nasen realistisch gezeichnet – Lidspalte, Iris in Artfarbe, Pupille rund (Hund, Schwein), als senkrechter Schlitz (Katze) oder quer oval (Rind); Nasenspiegel aus Leder mit Nasenloch, bei der Katze Schnurrhaare. **Muskulatur** geschlossen wie beim echten Tier: Hals und Rumpf sind unter den oberflächlichen Muskeln von der tiefen Muskelschicht ausgefüllt, auch unter dem Unterkiefer; die Muskelränder sind weich gerundet, die Sehnenplatten zarter. **Gase** im einheitlichen Design. Neue Versuche **Atmung**, **Verdauung** und **Ohr** (siehe Biologie).
- **💡 Stromkreise bauen und messen:** E-Labor und Stromkreis-Baukasten sind zu einem Versuch zusammengelegt (siehe Physik → Elektrizität).
- **🔥 Wärmetransport:** Leitung (Wachskugeln an Kupfer, Aluminium, Eisen, Glas), Strömung (Farbteilchen im Becherglas), Strahlung (schwarze, weiße, blanke Dose).
- **⚗️ Destillation:** Rotwein mit Liebigkühler, Siedekurve und Brennprobe; Erdöl-Raffinerie mit Fraktionen.
- **🖊️ Papierchromatografie:** Filzstifte (schwarz, braun, grün), Filzstift gegen Permanentmarker (Wasser oder Brennspiritus) und Blattfarbstoffe (Benzin + Aceton, Abzug). Laufmittel steigt auf, „Herausnehmen“ markiert die Front; rechts das vergrößerte Chromatogramm mit Lineal und Rf-Werten. Fehlerfall „Startlinie zu tief“: lösliche Farbstoffe gehen ins Laufmittel. Rf-Werte der Filzstifte sind Modellwerte.
- **👁️ Auge:** Bau, Akkommodation, Pupille, Kurz- und Weitsichtigkeit mit Brille. Die fixierte Flamme wird im gelben Fleck abgebildet; ist das Bild unscharf, zeigt ein Kreuz, ob der Bildpunkt vor oder hinter der Netzhaut liegt.
- **🦷 Gebisse:** Hund, Rind, Schwein, Mensch im Schädelschnitt – Zähne antippen, Kaubewegung (auch von vorn), Zahnformel, Quiz.
- **🦴 Skelett & Bewegung:** Skelett-Baukasten, Knochen benennen, Gelenktypen im Modell, Aufbau eines Gelenks, Beuger und Strecker.
- **🐕 Körperbau des Hundes:** durchsichtiger Hund mit Skelett, inneren Organen (Atmung, Blutkreislauf, Verdauung, Ausscheidung), Muskulatur und Nervensystem – jedes Teil farbig markieren, antippen zum Hinzoomen, Quiz.
- Was aus den Schulbuch-Medienlisten noch folgt, steht in **Medien-Plan.md**.
- **Neu am 8. 11. 2026** (eigene, ausführlichere Versionen nach PhET-/GIDA-Themen):
  - Physik: **🛹 Energie-Skatepark** (Halfpipe, Schanze, Looping; Erde/Mond/Jupiter), **Energieformen** (Umwandlungsketten mit Wirkungsgrad), **Kraft und Bewegung** (Tauziehen, Reibung, a = F/m), **Elektrische Felder** (Feldlinien, Äquipotentiallinien, Probeladung), **Treibhauseffekt** (Atmosphäre, Glasscheiben, Moleküle im Infrarot), **Farben** (additiv, Filter, subtraktiv, Gegenstandsfarben), **Gase** (Teilchen im Kolben; Boyle-Mariotte, Gay-Lussac, Amontons).
  - Chemie: **Moleküle bauen und Molekülgeometrie** (Lewis-Formel, EPA-Modell, Polarität), **Reaktionsgleichungen ausgleichen** (Teilchenbilder, Atom-Waage, Spiel), **Konzentration** (Lösen, Verdünnen, Sättigung, Fotometer).
  - Biologie: **Wirbeltierklassen im Vergleich** (zwei Tiere nebeneinander: Haut, Skelett, Atmung, Herz; Zuordnungsübung), **Bau der Netzhaut** (Stäbchen und Zapfen, gelber und blinder Fleck, Selbsttest), **Natürliche Selektion** (Birkenspanner, Kaninchen, „Du bist der Vogel“), **Vom Gen zum Protein** (Transkription, Translation, Codesonne, Mutationen), **Aktionspotential** (Ionenkanäle, Oszilloskop, Gifte), **Membrantransport und Osmose** (Diffusion, Kanäle, Pumpe, Plasmolyse).
- **📷 Foto → digitaler Versuch** (in Physik, Chemie und Biologie unter „Eigene Versuche (Foto)“):
  1. **Foto aufnehmen** (Kamera am Board/Tablet) oder **Bild laden** – das Foto liegt halb durchscheinend im Hintergrund.
  2. Aus der **Teile-Kiste** Geräte antippen und auf das Foto ziehen: Glasgeräte, Stativ mit Muffe und Klemme, Stativring, Dreifuß, Reagenzglasständer, Bunsenbrenner, Heizplatte mit Rührer, Teelicht, Thermometer, Waage, Stoppuhr, Batterie, Lampe, Schalter, Motor, Widerstand, Messgerät, Kabel, Schlauch, Stopfen, Liebigkühler, Mikroskop, Pflanze, Lupe, Schilder und Pfeile. Geräte rasten am Stativ, auf Dreifuß, Heizplatte, Waage und im Ständer ein; Kabel rasten an den Polen ein. ⤡ = Größe, ↻ = drehen, „Maßstab aller Geräte“ passt alles ans Foto an.
  3. **👁 Foto aus** – es bleibt eine saubere Versuchsskizze (Hintergrund Labor, Weiß oder Karopapier).
  4. **🏷 Alle Geräte beschriften**; „🙈 Namen verdecken“ macht daraus eine Beschriftungsübung. **🖨 Arbeitsblatt** druckt die Skizze mit Nummern und Lösungsseite, **🖼 Als Bild** speichert ein PNG.
  5. **▶ Durchführen**: Die Geräte funktionieren – Brenner (Luftzufuhr), Heizplatte und Teelicht erwärmen Gefäße darüber, das Thermometer misst, Wasser siedet bei 100 °C, Ethanol bei 78 °C und verdampft; beim Eindampfen bleibt Salz zurück. Gefäße antippen = Flüssigkeit einfüllen (u. a. Säuren, Laugen, Rotkohlsaft, Universalindikator – Farbumschlag nach pH). Gefäß am ↻ kippen = ausgießen; der Trichter mit Filterpapier hält Sand zurück. Batterie, Schalter, Lampe, Motor und Messgerät bilden echte Stromkreise (Spannung, Stromstärke, Kurzschluss, durchgebrannte Lampe). Messwerte notieren (auch automatisch alle 30 s) → Tabelle und Diagramm in der Auswertung.
  6. **💾 Speichern** (bleibt auf diesem Gerät) oder **⬇ Als Datei** weitergeben. Vorlagen: Wasser erhitzen, Filtration, Stromkreis, Säuren und Laugen mit Rotkohlsaft.
  - Die Geräte werden nicht automatisch erkannt (das ginge nur mit einer Online-KI); dafür bleibt alles offline und keine Fotos verlassen das Gerät. Bitte keine Schülergesichter fotografieren.
- **🌐 Simulationen aus dem Netz** (Physik › Simulationen, Stand 12. 11. 2026, Lizenzen geprüft):
  - **PhET** (115 Sims auf Deutsch, CC BY-NC 4.0 – im Unterricht frei; seit 16. 11. 2026 nach dem ganzen PhET-Katalog für Jg. 5–10 in Niedersachsen ausgewählt, auch **Mathe** (Brüche, negative Zahlen, Terme, Gleichungen, Funktionen, Statistik, Wahrscheinlichkeit, Trigonometrie) und **Erdkunde** (Gletscher, Treibhauseffekt/Klima, Kompass, Sonnensystem). Filter nach **Fach** und **Jahrgang** (5/6, 7/8, 9/10). Mit ☕ markierte ältere Sims laufen nur online und brauchen etwa 1 Minute zum Starten.) **Ohne Internet:** einmal **„Simulationen offline laden.bat“** im Labor-Ordner starten (1 = nur Sims ohne eigene Labor-Version, ca. 30 MB; 2 = alle, ca. 250 MB). Geladene Sims sind mit 💾 markiert und laufen dann offline. Bereits geladene Dateien werden nicht noch einmal geladen.
  - **ChemCollective** (virtuelles Chemielabor der Carnegie Mellon University, 15 Aufgaben: Dichte, Verdünnen, pH, Löslichkeit, Mischtemperatur …) – Oberfläche englisch, nur online.
  - **Concord Consortium** (16 Modelle: Teilchenmodell, Diffusion, Gasgesetze, Wärmeleitung, Konvektion, Treibhaus …) – Oberfläche englisch, nur online.
  - **GeoGebra** (16 deutsche Materialien von Lehrkräften: Hebel, schiefe Ebene, Federpendel, Linsen, Wurf, Schaltungen) – nur online, vor dem Einsatz ansehen.
  - **Nur als Link:** LEIFIphysik (Einbetten ist dort verboten) und Walter Fendt (keine Lizenzangabe).
  - Bei jeder Simulation steht 🧪, wenn das Labor eine eigene Version mit Anleitung und Auswertung hat.
- **✏️ Schreiben wie an der Tafel** (Leiste unten in jedem Versuch): Stift (am Ende kurz still halten = saubere Linie, Kreis, Dreieck oder Rechteck), Marker, 📏 Linie/Pfeil (waagerecht, senkrecht und 45° rasten ein), 🔤 Text (antippen, tippen, Enter), 🔴 Laser (Spur verblasst), Radierer, ↶ Zurück. **📝 Tafelblatt** öffnet ein leeres Blatt (weiß, kariert, liniert) rechts neben dem Versuch oder über die ganze Fläche – darauf schreibt auch der Finger. **🖥 Tafel-App** öffnet die große Tafel-App aus dem Nachbarordner in einem eigenen Fenster (nur auf dem PC).
- **🖼 Neu gezeichnet mit echten Fachzeichnungen (14. 11. 2026)** – frei lizenzierte Grafiken von Wikimedia Commons, unverändert eingebunden; Beschriftung, Antippen und Quiz liegen als eigene Ebene darüber. Unter jeder Grafik steht die Quelle (Zeichner · Lizenz).
  - **🦴 Skelett & Bewegung:** Baukasten und Benennen jetzt aus einer gemeinfreien Skelettzeichnung (in 21 Knochen zerlegt, Knochen rasten ein; „👻 Bauhilfe“ blendet den Schatten des ganzen Skeletts ein). **Aufbau eines Gelenks** zeigt einen echten Ellenbogen-Schnitt mit deutscher Beschriftung (Teile einzeln ein-/ausblendbar), das vereinfachte Modell bleibt wählbar. **Beuger und Strecker:** echter Arm mit Elle und Speiche, Bizeps vorn, Trizeps hinten – nach oben/unten ziehen. Neue, plastische Modelle für Kugel-, Scharnier-, Sattel- und Drehgelenk.
  - **🦷 Gebisse:** echte Schädelzeichnungen von Hund (Maul offen), Rind (mit Kauplatte), Wildschwein (Hauer) und Mensch (P. J. Lynch); jeder Zahn antippbar, „🎨 Alle Zahntypen einfärben“, Quiz.
  - **🐕 Körperbau:** neue Ansicht **„Skelett (Fachzeichnung)“** für Hund, Katze, Rind und Schwein (Ellenberger/Dittrich, Harvey, Przemek Maksim) mit 14 antippbaren Knochen und Quiz. Der durchsichtige Hund hat einen neuen, natürlichen Umriss; markierte Organe behalten ihre echte Farbe und leuchten nur.
  - **🐾 Wirbeltierklassen:** Hund neu gezeichnet (seit 16. 11. Schäferhund-Typ mit Stehohren, Gelenken, Pfoten und neuem Skelett).
  - Seit 16. 11. zeigt der Körperbau standardmäßig das eigene, gezeichnete Skelett; die alte Fachzeichnung ist die Ansicht „📜 Skelett als alter Fachstich“.
  - Seit 22. 11. sind die Knochen im Körperbau plastischer gestaltet (Elfenbein-Schattierung, Glanzlicht auf den Röhrenknochen, weicher Schatten hinter dem Skelett, Bühne mit dunklerem Boden). Knochenformen und Anatomie sind unverändert.
  - Ebenfalls seit 22. 11. neu gezeichnet: **Körperbau** (Hund, Katze, Rind, Schwein mit echten Knochenformen, neuen Proportionen und natürlichem Körperumriss), **Gebisse** (eigene moderne Schädelzeichnungen als Standard, „📜 Alter Fachstich“ als zweite Ansicht, „🏷 Beschriftung an/aus“), **Bohrmaschinen-Führerschein** (Person an der Bedienseite, Maschine neu; Vorschubhebel bis zum Durchbohren nachziehen) und das Suchbild **„Chaos im Werkraum“** (neue Figuren aus `app/figur.js`, neuer Werkraum). Der **Fachraum** lässt sich drehen und hat einen zweiten Ausgang an der Rückwand.
  - Durchsicht aller Versuche am 22. 11.: neue Figuren (`app/figur.js`) auch in Physik (Tauziehen, Schieben, Skater, Radfahrerin, Wippe, Schall) und bei den Regel-Karten (20 gezeichnete Szenen statt Emoji); neu gezeichnet: Kreislauf im Körper, Virus/Bakterium, Kaninchen (Selektion), Hase/Fuchs/Wolf/Maus/Reh, Viertakt-/Zweitaktmotor als Längsschnitt, Pneumatik-Bauteile, alle neun GHS-Piktogramme. Fachlich korrigiert u. a.: Wunderblume r/w statt R/r, Pfortader im Kreislauf, Weg-Zeit-Rechnung bei der Beschleunigung, Kabelfarbe am Batteriepol, Gegenspannung im Elektromotor.
  - Zweite Runde am 23. 11. („plastischer, realistischer“): **Bohrmaschinen-Führerschein** als plastisches Schrägbild (Lack, Stahl, Schatten, Werkbank); **Stromkreis-Baukasten** und **E-Labor** mit Vielfachmessgerät (Drehschalter V/A, Messspitzen ziehen und am Steckpunkt einrasten lassen, „Hier anschließen“, Hinweis bei Fehlschaltung, „OL“ bei Überlast), größere Griff- und Einrastflächen; Ohmsches Gesetz: Messgeräte antippen zum falsch Anschließen. Neu bzw. plastisch: Laborglas und Brenner, Destillation, Wärme, Teilchenmodell, Molekülmodelle (Kugel-Stab/Kalotte), Energieformen, Töne, Elektromagnet, Induktion, Auftrieb, Feder, Druck, Ladung, Wurf, Umlaufbahn, Kräfte, Elektromotor (Schnitt mit Kommutator), Getriebe, Pneumatik, Wirbeltierklassen (Haut), Nahrungsnetz, Zellbaukasten, Mitose, Figuren, Suchbild, Regel-Szenen, Fachraum-Möbel; Schädel von Rind und Schwein neu. Fachlich korrigiert u. a.: Viertakt-Steuerzeiten, Zweitakt-Umkehrspülung, Fahrrad-Antriebsseite, Drosselrückschlagventile, Nuklidkarte (fehlende Kerne), Umlaufbahn (Tag/Nacht), Ruhepuls Katze, Wunderblume-Knöpfe.
  - 24. 11.: **Rinderschädel** (Gebisse) überarbeitet – Augenhöhle weit hinten über dem letzten Backenzahn, dahinter nur eine flache Schläfengrube, kurzer Jochbogen bis zum Kiefergelenk, Hornzapfen kürzer und nach vorn-oben gebogen. Neu: **Papierchromatografie**.
  - 24. 11. (Prüfrunde): alle Versuche fachlich geprüft und plastischer gezeichnet – u. a. Menschenschädel (Augenhöhle, Nase, Jochbogen, Warzenfortsatz) und Backenzähne von vorn bei Hund, Rind und Mensch, Freier Fall, Brechung, Linsen, Handy-Sensoren, Fotosynthese, Nervenzelle, Blutgefäße, Pneumatik, Viertakt. Behoben: Oszilloskop ohne Kabel, Liebigkühler-Wasserrichtung in der Teile-Kiste, Endknöpfchen vor der Muskelfaser, Raum-Tönung bei „Licht und Farbe“. Neu: **Nährstoffnachweise** und **Evolution**.
  - 25. 11.: **Dunkles Design ist jetzt Standard** (kontrastreicher am Smartboard); der Knopf ◐ oben rechts schaltet weiter auf Hell oder Automatisch.
  - 25. 11. (strenge Fachprüfung aller Darstellungen): Tiere neu bzw. korrigiert (u. a. Hundeschädel, Muskulatur im Körperbau, Vogelflügel/-atmung, Amsel, Fischskelett, Kaninchen, Waldkauz, Kohlmeise, Reh, Schlittenhunde, Fledermaus, Katzenpfote), Personenfiguren mit realistischen Händen und Gesichtern, Werkraum-Szene und Bohrmaschinen-Führerschein neu gestellt (Gehörschutz nur bei lauten Arbeiten), Auge mit sichtbarer Kurz-/Weitsichtigkeit, Zellbaukasten maßstäblich (Lichtmikroskop ohne EM-Strukturen), Batterie/Plattenkondensator/Elektromagnet fachlich korrigiert, Raffinerie, Kunststoffe, Heizstrahler, Wasserpest im Mikroskop, Eiche. Fachraum: neue Ansicht „Im Raum stehen“. Neu: Elektroinstallation im Haus, Vom Kraftwerk zur Steckdose, Elektrowerkzeuge.
  - 25. 11.: **Titel nennen die Tiere** (z. B. „Nahrungsnetz im Wald: Eiche, Reh, Maus, Meise, Waldkauz, Fuchs“, „Wirbeltierklassen: Forelle, Frosch, Eidechse, Taube, Hund“), dazu Suchwörter je Versuch. **Suche** findet jetzt zuerst Treffer am Wortanfang bzw. im Titel („Reh“ findet das Reh, nicht „drehen“). Treibhauseffekt steht jetzt unter Physik › Wetter & Klima.
  - 26. 11.: **Übersicht klarer:** Unter jedem Titel steht klein eine **Inhaltszeile** (z. B. „Bohrmaschine · Winkelschleifer“), in Kachel- und Listenansicht; der lange Text ist nicht mehr auf der Kachel. Das **ⓘ** öffnet eine Vorschau mit ganzer Beschreibung und „▶ Starten“ (schließen mit ✕, Esc oder Tipp daneben). Ein Tipp auf die Kachel startet weiter sofort. Die Suche findet auch die Begriffe der Inhaltszeile.
  - Atommodelle, Schalenmodell (1913): Umschalter **Atomkern** „heutiger Stand (mit Neutronen)“ / „wie 1913 (ohne Neutronen)“ mit Hinweis, dass das Neutron erst 1932 entdeckt wurde. Elf nicht genutzte Fremdbilder entfernt; `Medien-Plan.md` und `Bildschirmfotos/` werden nicht mit hochgeladen (`.gitignore`).
  - **📖 Fachzeichnung** (Knopf oben rechts) in 13 Versuchen: Herz, Verdauung, Auge, Netzhaut, Nervensystem (mit Ohr), Nervenzelle, Zellen, Pantoffeltierchen, Blüte, Skelett (Hand, Fuß, Schädel, Hüftgelenk), Gebisse (Zahnaufbau), Körperbau, Wirbeltier-Skelette (Vogel, Eidechse, Frosch, Barsch, Hund, Pferd). Großes Fenster, Reiter für mehrere Bilder, Esc schließt.
  - Alle Bildquellen: `app/grafiken/quellen.js`. Bilder mit CC BY-SA bleiben unverändert und tragen weiter diese Lizenz.

### 🔎 Großer Prüfdurchgang aller Zeichnungen und Animationen (16./17. 11. 2026)
Alle 97 Versuche wurden Ansicht für Ansicht fachlich und didaktisch geprüft (hell und dunkel, vergrößert), Fehler behoben und schwache Zeichnungen neu gezeichnet. Vorbilder nur als Anregung: GIDA-Animationen der BiBox, die Virtual-Reality-Experimente der Uni Mainz, DGUV „Sichere Schule“ – nichts davon kopiert. Wo Konturen nachgezeichnet wurden, nur von gemeinfreien, CC0- oder CC-BY-Vorlagen (Quellen in `app/grafiken/quellen.js`).
- **Neuer Fachraum-Hintergrund** für Versuche am Labortisch: Steinplatte, Schrankfronten, Steckdosenleiste, im Hintergrund Fenster, Tafel und Glasschränke.
- **Behobene Fachfehler** (Auswahl): Brechung bei 0° zeigte „Totalreflexion“ · Federverlängerung zählte den Teller mit, Schwingungsdauer falsch · Generator-Oszilloskop abgeschnitten · Reaktionszeit-Lineal falsch herum · E-Motor (Kräfte, Kommutator) · Pneumatik-Schaltzeichen nach ISO 1219 · LED „leuchtet“ bei 1,1 V → Solarmotor · Kniesehnenreflex: sensibler Nerv tritt hinten ins Rückenmark · Zwiebelzelle: Zellkern lag in der Vakuole · Amphibienherz: Hautblut fließt in den rechten Vorhof · Raumbild beim technischen Zeichnen von hinten · Rettungszeichen falsch zugeordnet · Löschdecke nicht für brennende Personen (DGUV).
- **Neu gezeichnet** (Auswahl): Skelett-Baukasten (Knochen elfenbein), Gelenktypen, Gelenkmodell, Beuger und Strecker · Körperbau Hund, Katze (runder Schädel), Rind (Horn am Stirnbein, Kauplatte, 4 Mägen), Schwein – Skelett, Organe mit Zwerchfell, Gehirn im Schädel · Gebiss-Kauansicht · Wirbeltier-Skelette (Hund, Taube mit ausgebreitetem Flügel, Frosch, Eidechse, Fisch) · Auge im Schnitt · Herz (Teile antippen) · Erbse als Schmetterlingsblüte, dihybrider Erbgang 9 : 3 : 3 : 1 · Mikroskop mit Kondensor und Blende, Spaltöffnungen · Bohnensamen, Raps, Blütendiagramme · Destillation mit Liebigkühler, Erdöl-Kolonne mit Glockenböden · Bakterienteilung, Venenklappen, Zellbaukasten (Licht- oder Elektronenmikroskop mit Golgi-Apparat) · rote Blutkörperchen, Plasmolyse, Birkenwald · Hasen und Füchse, Nahrungsnetz-Tiere statt Emojis, Stammbaum groß · alle Personen (Treppe, Schieben, Skater, Radfahrer, Echo, Wippe, Bohrmaschine mit Gehörschutz und Haarnetz, sitzender Mensch beim Reflex).

### 📱 Messen mit Handy & Tablet (16. 11. 2026)
Echte Messwerte mit den Sensoren des Tablets oder Handys – Messideen nach **phyphox** (RWTH Aachen), eigenständig umgesetzt (kein phyphox-Code übernommen). Am PC und SMART Board laufen alle Versuche mit **Ersatzdaten** (Simulation); oben rechts steht immer, ob gerade echte Werte oder Ersatzdaten angezeigt werden. Jede Messung lässt sich anhalten, löschen und als **CSV** (für Excel) speichern.
- **🔊 Lautstärke messen (5–8):** Schallpegel in dB (ungefähr, Handymikrofone sind nicht geeicht – Kalibrierregler), Lärmampel mit einstellbaren Grenzen, Vergleichsskala, Abstand zur Schallquelle.
- **🎼 Frequenzspektrum (7–10):** Oszillogramm und Spektrum; Grundton und Obertöne von Stimmgabel, Flöte, Geige, Klarinette, Rauschen; Stimme und Pfeifen per Mikrofon; Hörtest bis 16 kHz.
- **⏱ Akustische Stoppuhr (7–10):** startet und stoppt durch Geräusche (auf die Millisekunde): Fallzeit → g = 2h : t²; Schallgeschwindigkeit mit zwei Geräten, c = 2d : (tA − tB).
- **📈 Beschleunigung (8–10):** a in x-, y-, z-Richtung, mit/ohne Erdanziehung; Aufzug, Fahrrad; Auswertung a(t) und berechnetes v(t).
- **🕰 Pendel mit dem Handy (8–10):** Kreiselsensor misst die Drehrate, daraus T und g = 4π²l : T²; T²-l-Diagramm.
- **📐 Neigung (5–8):** Wasserwaage, Neigungswinkel und Steigung in %, Rollstuhlrampe (max. 6 %).
- **💡 Licht und Farbe mit der Kamera (5–8):** Farbe im Messfeld bestimmen, Farbfilter, relative Helligkeit im Abstand zur Lampe.
- **🛰 GPS (7–9):** Weg, Zeit und Geschwindigkeit auf dem Sportplatz; s-t-Diagramm, Zwischenzeiten.
- **Wichtig:** Echte Sensoren gehen nur über eine **https-Adresse** (z. B. die GitHub-Seite des Labors) – beim Öffnen als Datei vom Stick fragen Tablets meist gar nicht erst. Mikrofon, Kamera, Bewegung und Standort werden nur auf dem Gerät ausgewertet, nichts wird gesendet. iPad/iPhone fragen beim Einschalten nach der Erlaubnis.
- Nicht im Browser möglich (nur in der App phyphox): Magnetfeld, Luftdruck, Lichtsensor in Lux, Näherungssensor.

## Gut zu wissen

- Die Versuche sind **Modelle** mit den Formeln aus dem Unterricht. Wo vereinfacht wird, steht es im Versuch („Modell“).
- **Fachlich geprüft** wurden u. a.: Stromkreis (Reihe, Parallel, Ohm), Fallzeiten, Brechungs- und Grenzwinkel, Linsengleichung, Kräfte an der schiefen Ebene, Impuls bei Stößen, Resonanz, Sonnenstand, pH-Werte der Titration und Verdünnung, Gasvolumen, Spannungen der galvanischen Zelle, Kunststoffdichten, Atombau, Erbgänge, Herzminutenvolumen.
- Es werden **keine Daten ins Internet** geschickt (nur die PhET-Seite lädt die Simulationen von phet.colorado.edu). Protokolle bleiben auf dem Gerät. Mikrofon-Versuche fragen einmal nach der Erlaubnis.
