# Digitales Labor

Rund 100 interaktive Versuche für **Physik, Chemie, Biologie und Technik** (Jahrgang 5–10) – zum Durchführen am **SMART Board**, am **PC** und am **Tablet**.
Läuft komplett im Browser, ohne Installation, ohne Anmeldung und ohne Server. Jeder Versuch hat eine Schritt-für-Schritt-Anleitung, eine einblendbare Auswertung (Tabellen, Diagramme, Merksätze), ein Versuchsprotokoll und eine Schreibebene wie an der Tafel.

**Starten:** `Labor.html` öffnen – oder nach dem Einrichten von GitHub Pages die Adresse des Repositorys aufrufen.

Ausführliche Bedienung und Liste aller Versuche: [Anleitung.md](Anleitung.md)

## 📱 Messen mit Handy & Tablet

Acht Versuche nutzen die **echten Sensoren** des Tablets oder Handys: Mikrofon (Schallpegel, Frequenzspektrum, akustische Stoppuhr), Bewegungssensor und Kreisel (Beschleunigung, Pendel, Neigung), Kamera (Licht und Farbe) und GPS (Weg und Geschwindigkeit). Am PC und SMART Board laufen sie mit Ersatzdaten.
Die Sensoren funktionieren nur über eine **https-Adresse** – am einfachsten über GitHub Pages (siehe unten). Messwerte bleiben auf dem Gerät.
Messideen nach [phyphox](https://phyphox.org) (RWTH Aachen), eigenständig umgesetzt.

## Für die Schule herunterladen (Windows-PC)

1. Oben auf dieser Seite **Code › Download ZIP** wählen und die ZIP-Datei **entpacken** (Rechtsklick › „Alle extrahieren…“).
2. Im entpackten Ordner **`Desktop-Verknüpfung erstellen.bat`** doppelklicken – danach liegt „Digitales Labor“ auf dem Desktop. Am SMART Board die Verknüpfung „ohne SMART Ink“ nehmen.
3. Optional: **`Simulationen offline laden.bat`** lädt die PhET-Simulationen für den Einsatz ohne Internet.

## Veröffentlichen mit GitHub Pages

1. Im Repository **Settings › Pages › Build and deployment**: *Deploy from a branch*, Branch `main`, Ordner `/ (root)` – speichern.
2. Nach ein bis zwei Minuten ist das Labor unter `https://<benutzername>.github.io/<repository>/` erreichbar.
3. Am Tablet die Adresse öffnen und zum Home-Bildschirm hinzufügen (iPad: Teilen › „Zum Home-Bildschirm“) – dann läuft das Labor auch offline.

## Datenschutz und Lizenz

Keine Anmeldung, kein Tracking, keine Daten an fremde Server. Mikrofon, Kamera, Bewegungssensor und Standort werden nur nach Erlaubnis und nur auf dem Gerät ausgewertet. Online-Simulationen (PhET u. a.) werden nur geladen, wenn man sie öffnet.

Lizenz: [MIT](LICENSE). Bestandteile Dritter (Fachzeichnungen von Wikimedia Commons u. a.): [LIZENZEN.md](LIZENZEN.md).
Die Versuche sind Modelle und ersetzen keine Sicherheitsbelehrung – maßgeblich sind die gültigen Erlasse (RiSU) und die Regeln der Schule.
Wer Rechte an einem Inhalt hat und mit der Verwendung nicht einverstanden ist: bitte über „Issues“ melden – der Inhalt wird dann geprüft und gegebenenfalls entfernt.
