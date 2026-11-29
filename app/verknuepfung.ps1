# Legt Desktop-Verknüpfungen für das Digitale Labor an (keine Admin-Rechte nötig).
# Rückgabe: 0 = geklappt, 1 = nicht geklappt (dann versucht die .bat einen anderen Weg)
$ErrorActionPreference = 'Stop'
try {
  $ordner = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
  $desktop = [Environment]::GetFolderPath('Desktop')
  $ws = New-Object -ComObject WScript.Shell

  # Labor-Symbole: Kolben und Kolben mit Stift-Abzeichen (ohne SMART Ink)
  $ico = Join-Path $ordner 'app\icons\labor-symbol.ico'
  $icoInk = Join-Path $ordner 'app\icons\labor-ohne-ink.ico'

  function Verknuepfung($name, $ziel, $text, $symbol) {
    $pfad = Join-Path $desktop "$name.lnk"
    $s = $ws.CreateShortcut($pfad)
    $s.TargetPath = $ziel; $s.WorkingDirectory = $ordner; $s.WindowStyle = 7; $s.Description = $text
    if (Test-Path $symbol) { $s.IconLocation = "$symbol,0" }
    $s.Save()
    if (-not (Test-Path $pfad)) { throw "Verknuepfung wurde nicht gespeichert: $pfad" }
    Write-Host "  Verknuepfung angelegt: $name"
  }
  Verknuepfung 'Digitales Labor' (Join-Path $ordner 'Labor starten.bat') 'Digitales Labor: interaktive Versuche' $ico
  $smart = @("${env:ProgramFiles(x86)}\SMART Technologies\SMART Product Drivers\SMARTInk.exe", "$env:ProgramFiles\SMART Technologies\SMART Product Drivers\SMARTInk.exe") | Where-Object { Test-Path $_ }
  if ($smart) { Verknuepfung 'Digitales Labor (ohne SMART Ink)' (Join-Path $ordner 'Labor starten (ohne SMART Ink).bat') 'Digitales Labor; SMART Ink ist pausiert, solange das Labor offen ist' $icoInk }

  # Windows zeigt sonst evtl. noch das alte Symbol aus dem Zwischenspeicher
  try { & ie4uinit.exe -show } catch {}
  exit 0
} catch {
  Write-Host "  PowerShell-Weg fehlgeschlagen: $($_.Exception.Message)"
  exit 1
}
