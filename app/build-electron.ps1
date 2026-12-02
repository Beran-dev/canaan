[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$projectRoot = $PSScriptRoot
$packagePath = Join-Path $projectRoot "package.json"
$package = Get-Content -LiteralPath $packagePath -Raw | ConvertFrom-Json

if ($package.version -notmatch '^\d+\.\d+\.\d+$') {
  throw "Version de paquet invalide dans $packagePath : $($package.version)"
}

$node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue
$nodeDirectory = if ($node) {
  Split-Path -Parent $node.Source
}
else {
  Join-Path $env:LOCALAPPDATA "Programs\nodejs"
}
$nodePath = if ($node) {
  $node.Source
}
else {
  Join-Path $nodeDirectory "node.exe"
}
if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) {
  throw "Node.js 22 ou plus recent est requis. Installez Node.js et relancez ce script."
}

$nodeVersionOutput = & $nodePath --version
if ($LASTEXITCODE -ne 0) {
  throw "Impossible de determiner la version de Node.js."
}
$nodeVersionMatch = [regex]::Match([string]$nodeVersionOutput, '^v?(?<version>\d+\.\d+\.\d+)')
if (-not $nodeVersionMatch.Success) {
  throw "Version de Node.js inattendue : $nodeVersionOutput"
}
$nodeVersion = [version]::Parse($nodeVersionMatch.Groups["version"].Value)
if ($nodeVersion -lt [version]"22.0") {
  throw "Node.js 22 ou plus recent est requis ; version detectee : $nodeVersionOutput"
}

$pnpm = Get-Command pnpm.cmd -CommandType Application -ErrorAction SilentlyContinue
$pnpmPath = if ($pnpm) {
  $pnpm.Source
}
else {
  Join-Path $nodeDirectory "pnpm.cmd"
}
if (-not (Test-Path -LiteralPath $pnpmPath -PathType Leaf)) {
  throw "pnpm est requis. Installez-le ou activez Corepack, puis relancez ce script."
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$outputName = "release-$($package.version)-$timestamp"
$outputRelative = Join-Path "out" $outputName
$outputPath = Join-Path $projectRoot $outputRelative
if (Test-Path -LiteralPath $outputPath) {
  throw "Le dossier de sortie existe deja ; aucun fichier n'a ete remplace : $outputPath"
}

$previousOutput = $env:CANAAN_OUT_DIR
$previousPath = $env:PATH
Push-Location $projectRoot
try {
  $pathEntries = @($previousPath -split ';' | Where-Object {
    $_ -and $_.TrimEnd('\') -ne $nodeDirectory.TrimEnd('\')
  })
  $env:PATH = (@($nodeDirectory) + $pathEntries) -join ';'
  $env:CANAAN_OUT_DIR = $outputRelative
  & $pnpmPath desktop:make
  if ($LASTEXITCODE -ne 0) {
    throw "La generation Electron a echoue (code $LASTEXITCODE)."
  }
}
finally {
  if ($null -eq $previousOutput) {
    Remove-Item Env:CANAAN_OUT_DIR -ErrorAction SilentlyContinue
  }
  else {
    $env:CANAAN_OUT_DIR = $previousOutput
  }
  $env:PATH = $previousPath
  Pop-Location
}

$archivePath = Join-Path $outputPath "make\zip\win32\x64\Canaan-win32-x64-$($package.version).zip"
$executablePath = Join-Path $outputPath "Canaan-win32-x64\Canaan.exe"
if (-not (Test-Path -LiteralPath $archivePath -PathType Leaf)) {
  throw "La generation s'est terminee sans produire l'archive attendue : $archivePath"
}
if (-not (Test-Path -LiteralPath $executablePath -PathType Leaf)) {
  throw "La generation s'est terminee sans produire l'executable attendu : $executablePath"
}

$archive = Get-Item -LiteralPath $archivePath
Write-Host ""
Write-Host "Client Canaan $($package.version) genere."
Write-Host "Archive : $archivePath"
Write-Host ("Taille : {0:N0} octets" -f $archive.Length)
