# Lanceur Windows de Canaan.
# Démarre le serveur local sans fenêtre, ouvre l'accueil dans une fenêtre d'application
# (Edge, ou Chrome à défaut), puis arrête le serveur quand cette fenêtre est fermée.
# Aucune installation : Node.js est utilisé s'il est présent, sinon un petit serveur PowerShell.
[CmdletBinding()]
param(
  [int]$Port = 41730
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Windows.Forms

$appRoot = Split-Path -Parent $PSScriptRoot
$dataRoot = Join-Path $env:LOCALAPPDATA "Canaan"
$profileDir = Join-Path $dataRoot "Navigateur"
$logFile = Join-Path $dataRoot "lanceur.log"
$launcherUrl = "http://localhost:$Port/launcher/index.html"
New-Item -ItemType Directory -Force -Path $dataRoot | Out-Null

function Write-Log([string]$message) {
  try { Add-Content -LiteralPath $logFile -Encoding UTF8 -Value ("{0:yyyy-MM-dd HH:mm:ss}  {1}" -f (Get-Date), $message) } catch {}
}
function Show-Message([string]$text, [string]$icon = "Information") {
  [void][System.Windows.Forms.MessageBox]::Show($text, "Canaan", "OK", $icon)
}
function Test-PortOpen {
  $client = New-Object System.Net.Sockets.TcpClient
  try { $client.ConnectAsync("127.0.0.1", $Port).Wait(300) -and $client.Connected } catch { $false } finally { $client.Dispose() }
}
function Test-CanaanServer {
  try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/launcher/index.html" -UseBasicParsing -TimeoutSec 2
    return $response.StatusCode -eq 200 -and $response.Content -match "brand-letters"
  } catch { return $false }
}
function Find-Browser {
  $candidates = @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
  )
  foreach ($path in $candidates) { if ($path -and (Test-Path -LiteralPath $path -PathType Leaf)) { return $path } }
  foreach ($exe in "msedge.exe", "chrome.exe") {
    foreach ($hive in "HKCU:", "HKLM:") {
      $registered = (Get-ItemProperty -LiteralPath "$hive\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$exe" -ErrorAction SilentlyContinue).'(default)'
      if ($registered -and (Test-Path -LiteralPath $registered -PathType Leaf)) { return $registered }
    }
  }
  return $null
}
function Get-WindowProcesses([string]$exeName) {
  # Edge may relaunch itself: follow every process that uses Canaan's own profile.
  $marker = $profileDir.ToLowerInvariant()
  @(Get-CimInstance Win32_Process -Filter "Name = '$exeName'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -and $_.CommandLine.ToLowerInvariant().Contains($marker) })
}

$server = $null
try {
  Write-Log "Lancement (port $Port, dossier $appRoot)"

  # 1. Serveur local : réutilisé s'il tourne déjà, sinon démarré sans fenêtre.
  if (Test-PortOpen) {
    if (-not (Test-CanaanServer)) {
      throw "Le port $Port est déjà utilisé par un autre programme. Fermez-le puis relancez Canaan."
    }
    Write-Log "Serveur déjà actif : réutilisé"
  }
  else {
    $node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue
    if ($node) {
      $env:PORT = "$Port"
      $server = Start-Process -FilePath $node.Source -ArgumentList '"scripts\serve.mjs"' `
        -WorkingDirectory $appRoot -WindowStyle Hidden -PassThru
      Write-Log "Serveur Node.js démarré (PID $($server.Id))"
    }
    else {
      $fallback = Join-Path $appRoot "serve-windows.ps1"
      $server = Start-Process -FilePath "powershell.exe" `
        -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$fallback`"", "-Port", "$Port" `
        -WindowStyle Hidden -PassThru
      Write-Log "Serveur PowerShell démarré (PID $($server.Id))"
    }
    $deadline = (Get-Date).AddSeconds(15)
    while (-not (Test-CanaanServer)) {
      if ($server.HasExited) { throw "Le serveur local de Canaan s'est arrêté au démarrage." }
      if ((Get-Date) -gt $deadline) { throw "Le serveur local de Canaan ne répond pas." }
      Start-Sleep -Milliseconds 150
    }
  }

  # 2. Fenêtre d'accueil : une fenêtre d'application centrée, sans barre d'adresse.
  $browser = Find-Browser
  if (-not $browser) {
    Write-Log "Ni Edge ni Chrome : navigateur par défaut"
    Start-Process $launcherUrl
    Show-Message "Canaan est ouvert dans votre navigateur.`n`nGardez cette fenêtre ouverte pendant la partie, puis cliquez sur OK pour arrêter Canaan."
    return
  }
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  $width = [Math]::Min(1280, [int]($area.Width * 0.82))
  $height = [Math]::Min(780, [int]($area.Height * 0.82))
  $left = $area.Left + [int](($area.Width - $width) / 2)
  $top = $area.Top + [int](($area.Height - $height) / 2)
  $arguments = @(
    "--app=$launcherUrl",
    "--user-data-dir=`"$profileDir`"",
    "--window-size=$width,$height",
    "--window-position=$left,$top",
    "--autoplay-policy=no-user-gesture-required",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-features=Translate"
  )
  $exeName = Split-Path -Leaf $browser
  $window = Start-Process -FilePath $browser -ArgumentList $arguments -PassThru
  Write-Log "Fenêtre ouverte avec $exeName (PID $($window.Id))"

  # 3. Attendre la fermeture de la fenêtre (et des processus du profil Canaan).
  $window.WaitForExit()
  Start-Sleep -Milliseconds 800
  while ((Get-WindowProcesses $exeName).Count -gt 0) { Start-Sleep -Seconds 2 }
  Write-Log "Fenêtre fermée"
}
catch {
  Write-Log ("Erreur : " + $_.Exception.Message)
  Show-Message ("Impossible de lancer Canaan.`n`n" + $_.Exception.Message + "`n`nJournal : $logFile") "Error"
}
finally {
  if ($server -and -not $server.HasExited) {
    Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    Write-Log "Serveur arrêté"
  }
}
