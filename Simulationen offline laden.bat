@echo off
rem Laedt die PhET-Simulationen des Labors einmalig herunter (Ordner offline\phet), damit sie ohne Internet laufen.
rem Vorhandene Dateien werden uebersprungen. Quelle: phet.colorado.edu (CC BY-NC 4.0, Nutzung im Unterricht erlaubt).
setlocal
echo.
echo  PhET-Simulationen fuer das Digitale Labor offline speichern
echo  -----------------------------------------------------------
echo   [1] nur Simulationen OHNE eigene Labor-Version  (9 Stueck, ca. 30 MB)
echo   [2] ALLE Simulationen der Liste                 (68 Stueck, ca. 250 MB)
echo   [3] abbrechen
echo.
choice /c 123 /n /m "  Bitte 1, 2 oder 3 druecken: "
if errorlevel 3 goto ende
if errorlevel 2 (set "WAHL=alle") else (set "WAHL=ohneEigene")
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0app\phet-offline.ps1" -Auswahl %WAHL%
:ende
echo.
pause
endlocal
