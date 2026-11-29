' Legt Desktop-Verknuepfungen fuer das Digitale Labor an - Ersatzweg, falls PowerShell gesperrt ist.
' Rueckgabe: 0 = geklappt, 1 = nicht geklappt
Option Explicit
Dim fso, ws, ordner, desktop, pf86, pf
Set fso = CreateObject("Scripting.FileSystemObject")
Set ws = CreateObject("WScript.Shell")
ordner = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
desktop = ws.SpecialFolders("Desktop")

Function Lnk(name, ziel, text, symbol)
  Dim s, pfad
  pfad = desktop & "\" & name & ".lnk"
  Set s = ws.CreateShortcut(pfad)
  s.TargetPath = ziel
  s.WorkingDirectory = ordner
  s.WindowStyle = 7
  s.Description = text
  If fso.FileExists(symbol) Then s.IconLocation = symbol & ",0"
  s.Save
  Lnk = fso.FileExists(pfad)
  If Lnk Then WScript.Echo "  Verknuepfung angelegt: " & name
End Function

On Error Resume Next
If Not Lnk("Digitales Labor", ordner & "\Labor starten.bat", "Digitales Labor: interaktive Versuche", ordner & "\app\icons\labor-symbol.ico") Or Err.Number <> 0 Then
  WScript.Echo "  VBScript-Weg fehlgeschlagen: " & Err.Description
  WScript.Quit 1
End If
pf86 = ws.ExpandEnvironmentStrings("%ProgramFiles(x86)%")
pf = ws.ExpandEnvironmentStrings("%ProgramFiles%")
If fso.FileExists(pf86 & "\SMART Technologies\SMART Product Drivers\SMARTInk.exe") Or fso.FileExists(pf & "\SMART Technologies\SMART Product Drivers\SMARTInk.exe") Then
  Lnk "Digitales Labor (ohne SMART Ink)", ordner & "\Labor starten (ohne SMART Ink).bat", "Digitales Labor; SMART Ink ist pausiert, solange das Labor offen ist", ordner & "\app\icons\labor-ohne-ink.ico"
End If
WScript.Quit 0
