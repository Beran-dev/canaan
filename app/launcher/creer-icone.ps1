# Génère launcher\canaan.ico à partir du logo du jeu (public/assets/mark.svg)
# et du médaillon de bronze (public/assets/ui/bronze-medallion.png).
# Petites tailles : logo plat, lisible. Grandes tailles : montagnes gravées sur le médaillon.
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$appRoot = Split-Path -Parent $PSScriptRoot
$medallion = [System.Drawing.Image]::FromFile((Join-Path $appRoot "public\assets\ui\bronze-medallion.png"))
$output = Join-Path $PSScriptRoot "canaan.ico"
$sizes = 16, 24, 32, 48, 64, 128, 256

function New-Color([string]$hex, [int]$alpha = 255) {
  $c = [System.Drawing.ColorTranslator]::FromHtml($hex)
  [System.Drawing.Color]::FromArgb($alpha, $c.R, $c.G, $c.B)
}
function Get-Points([float]$scale, [float]$offset) {
  # Same ridge as mark.svg: M10 47 26 17l9 18 7-12 12 24 (64 x 64 grid).
  $raw = @(@(10, 47), @(26, 17), @(35, 35), @(42, 23), @(54, 47))
  [System.Drawing.PointF[]]($raw | ForEach-Object { New-Object System.Drawing.PointF(($_[0] * $scale + $offset), ($_[1] * $scale + $offset)) })
}

$images = foreach ($size in $sizes) {
  $bitmap = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.SmoothingMode = "AntiAlias"
  $g.InterpolationMode = "HighQualityBicubic"
  $g.PixelOffsetMode = "HighQuality"
  $g.Clear([System.Drawing.Color]::Transparent)

  if ($size -ge 48) {
    $g.DrawImage($medallion, 0, 0, $size, $size)
    $scale = $size / 64 * 0.62
    $offset = $size * 0.19 + $size * 0.01
    $points = Get-Points $scale $offset
    $width = [Math]::Max(2, $size * 0.047)
    $shadow = New-Object System.Drawing.Pen((New-Color "#1a1108" 200), ($width * 1.9))
    $shadow.LineJoin = "Round"; $shadow.StartCap = "Round"; $shadow.EndCap = "Round"
    $g.DrawLines($shadow, $points)
    $ridge = New-Object System.Drawing.Pen((New-Color "#f6e7c4"), $width)
    $ridge.LineJoin = "Round"; $ridge.StartCap = "Round"; $ridge.EndCap = "Round"
    $g.DrawLines($ridge, $points)
    $r = 5 * $scale
    $cx = 49 * $scale + $offset; $cy = 10 * $scale + $offset
    $g.FillEllipse((New-Object System.Drawing.SolidBrush((New-Color "#1a1108" 200))), $cx - $r * 1.35, $cy - $r * 1.35, $r * 2.7, $r * 2.7)
    $g.FillEllipse((New-Object System.Drawing.SolidBrush((New-Color "#f2c879"))), $cx - $r, $cy - $r, $r * 2, $r * 2)
  }
  else {
    $scale = $size / 64
    $radius = 14 * $scale
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $radius * 2
    $path.AddArc(0, 0, $d, $d, 180, 90)
    $path.AddArc($size - $d - 0.5, 0, $d, $d, 270, 90)
    $path.AddArc($size - $d - 0.5, $size - $d - 0.5, $d, $d, 0, 90)
    $path.AddArc(0, $size - $d - 0.5, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.FillPath((New-Object System.Drawing.SolidBrush((New-Color "#202b30"))), $path)
    $ridge = New-Object System.Drawing.Pen((New-Color "#eee2c8"), [Math]::Max(1.4, 3.4 * $scale))
    $ridge.LineJoin = "Round"
    $g.DrawLines($ridge, (Get-Points $scale 0))
    $r = [Math]::Max(1.6, 5.5 * $scale)
    $g.FillEllipse((New-Object System.Drawing.SolidBrush((New-Color "#d8a85c"))), 45 * $scale - $r, 13 * $scale - $r, $r * 2, $r * 2)
  }
  $g.Dispose()
  $stream = New-Object System.IO.MemoryStream
  $bitmap.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
  , @($size, $stream.ToArray())
}
$medallion.Dispose()

# ICO container with PNG-compressed entries (supported since Windows Vista).
$file = New-Object System.IO.MemoryStream
$writer = New-Object System.IO.BinaryWriter($file)
$writer.Write([UInt16]0); $writer.Write([UInt16]1); $writer.Write([UInt16]$images.Count)
$offset = 6 + 16 * $images.Count
foreach ($image in $images) {
  $size = $image[0]; $bytes = $image[1]
  $dimension = if ($size -ge 256) { 0 } else { $size }
  $writer.Write([byte]$dimension); $writer.Write([byte]$dimension)
  $writer.Write([byte]0); $writer.Write([byte]0)
  $writer.Write([UInt16]1); $writer.Write([UInt16]32)
  $writer.Write([UInt32]$bytes.Length); $writer.Write([UInt32]$offset)
  $offset += $bytes.Length
}
foreach ($image in $images) { $writer.Write([byte[]]$image[1]) }
$writer.Flush()
[System.IO.File]::WriteAllBytes($output, $file.ToArray())
Write-Host "Icône générée : $output"
