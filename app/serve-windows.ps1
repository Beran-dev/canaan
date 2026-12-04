# Minimal static file server for Canaan (used when Node.js is not installed)
param([int]$Port = 5173)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = $Port
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.json'='application/json; charset=utf-8'; '.svg'='image/svg+xml'; '.png'='image/png'; '.jpg'='image/jpeg';
  '.webp'='image/webp'; '.ttf'='font/ttf'; '.wav'='audio/wav'; '.ogg'='audio/ogg' }
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Canaan running at http://localhost:$port/?engine=v2  (close this window to stop)"
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $name = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($name -eq '/') { $name = '/index.html' }
    $file = [IO.Path]::GetFullPath((Join-Path $root $name.TrimStart('/')))
    if (-not $file.StartsWith($root) -or -not (Test-Path $file -PathType Leaf)) { $res.StatusCode = 404 }
    else {
      $ext = [IO.Path]::GetExtension($file).ToLower()
      $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control','no-store')
      $bytes = [IO.File]::ReadAllBytes($file)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    }
  } catch { $res.StatusCode = 500 }
  $res.Close()
}
