# Crée un raccourci « Canaan » sur le Bureau, avec l'icône du jeu.
# Le raccourci lance launcher\Canaan.ps1 sans fenêtre de console.
$ErrorActionPreference = "Stop"
$launcher = Join-Path $PSScriptRoot "Canaan.ps1"
$icon = Join-Path $PSScriptRoot "canaan.ico"
$appRoot = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
$link = Join-Path $desktop "Canaan.lnk"

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($link)
$shortcut.TargetPath = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$launcher`""
$shortcut.WorkingDirectory = $appRoot
$shortcut.IconLocation = "$icon,0"
$shortcut.Description = "Canaan — Le bronze et le sel"
$shortcut.WindowStyle = 7  # réduit : évite l'éclair d'une console au démarrage
$shortcut.Save()
Write-Host "Raccourci créé : $link"
