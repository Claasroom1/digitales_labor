# Lädt die PhET-Simulationen des Labors (deutsche Einzeldateien, je 2–5 MB) in den Ordner offline\phet,
# damit sie im Labor auch ohne Internet laufen. Bereits vorhandene Dateien werden übersprungen (nichts wird überschrieben).
# Quelle: https://phet.colorado.edu – PhET Interactive Simulations, University of Colorado Boulder, Lizenz CC BY-NC 4.0
# (offizieller Download je Sprache, nicht-kommerzielle Nutzung im Unterricht erlaubt).
# -Auswahl alle       : alle Simulationen der Liste (ca. 250 MB)
# -Auswahl ohneEigene : nur Simulationen, zu denen das Labor keine eigene Version hat (deutlich weniger)
# -Probe              : nur anzeigen, was geladen würde (lädt nichts)
param([ValidateSet('alle', 'ohneEigene')][string]$Auswahl = 'ohneEigene', [switch]$Probe)

$ErrorActionPreference = 'Stop'
$labor = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$ziel = Join-Path $labor 'offline\phet'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

# Liste aus app\phet.js lesen: ['slug', 'Titel', 'Fach', 'Jg', 'eigene Version']
$js = Get-Content (Join-Path $labor 'app\phet.js') -Raw -Encoding UTF8
$block = $js.Substring($js.IndexOf('const PHET = ['), $js.IndexOf('const CHEM = [') - $js.IndexOf('const PHET = ['))
# Ältere Java-Sims ('java:…') laufen nur online über CheerpJ und werden hier übersprungen (der Slug enthält dann ':').
$sims = [regex]::Matches($block, "\['([a-z0-9-]+)', '([^']*)', '([^']+)', '[^']*', '([a-z0-9]*)'\]") | ForEach-Object {
  [pscustomobject]@{ Slug = $_.Groups[1].Value; Titel = $_.Groups[2].Value; Eigen = $_.Groups[4].Value } }
if ($Auswahl -eq 'ohneEigene') { $sims = @($sims | Where-Object { -not $_.Eigen }) }
if ($Probe) { $sims | ForEach-Object { "{0}  ({1})" -f $_.Slug, $_.Titel }; "Anzahl: $(@($sims).Count)"; return }
New-Item -ItemType Directory -Force $ziel | Out-Null

Write-Host ''
Write-Host "  PhET-Simulationen offline laden: $($sims.Count) Stück nach $ziel" -ForegroundColor Cyan
Write-Host ''
$i = 0; $neu = 0; $fehler = 0
foreach ($s in $sims) {
  $i++; $datei = Join-Path $ziel ($s.Slug + '_de.html')
  if (Test-Path $datei) { Write-Host ("  [{0,2}/{1}] schon da: {2}" -f $i, $sims.Count, $s.Titel) -ForegroundColor DarkGray; continue }
  $url = "https://phet.colorado.edu/sims/html/$($s.Slug)/latest/$($s.Slug)_de.html"
  try {
    $tmp = $datei + '.laden'
    Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing -TimeoutSec 180
    Move-Item $tmp $datei
    $mb = [math]::Round((Get-Item $datei).Length / 1MB, 1)
    Write-Host ("  [{0,2}/{1}] geladen: {2} ({3} MB)" -f $i, $sims.Count, $s.Titel, $mb) -ForegroundColor Green; $neu++
  } catch {
    if (Test-Path $tmp) { Remove-Item $tmp -Force }
    Write-Host ("  [{0,2}/{1}] FEHLER: {2} – {3}" -f $i, $sims.Count, $s.Titel, $_.Exception.Message) -ForegroundColor Red; $fehler++
  }
}

# Liste der vorhandenen Dateien für das Labor schreiben (offline\phet\liste.js)
$da = Get-ChildItem $ziel -Filter '*_de.html' | ForEach-Object { "'" + ($_.Name -replace '_de\.html$', '') + "'" }
$inhalt = "// automatisch erzeugt von 'Simulationen offline laden.bat' - Liste der offline gespeicherten PhET-Simulationen`r`nwindow.L && (L.phetOffline = [" + ($da -join ', ') + "]);`r`n"
[IO.File]::WriteAllText((Join-Path $ziel 'liste.js'), $inhalt, (New-Object Text.UTF8Encoding $false))
$gesamt = [math]::Round(((Get-ChildItem $ziel -Filter '*_de.html' | Measure-Object Length -Sum).Sum) / 1MB, 0)
Write-Host ''
Write-Host "  Fertig: $neu neu geladen, $fehler Fehler. Offline vorhanden: $($da.Count) Simulationen ($gesamt MB)." -ForegroundColor Cyan
Write-Host '  Im Labor sind sie mit 💾 markiert und laufen ohne Internet.'
Write-Host ''
