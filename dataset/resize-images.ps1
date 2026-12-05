param(
  [string]$Dir = (Join-Path $PSScriptRoot "images"),
  [int]$Size = 1024
)

Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase

if (-not (Test-Path -LiteralPath $Dir)) { Write-Error "Directory not found: $Dir"; exit 1 }

$files = Get-ChildItem -LiteralPath $Dir -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg|png)$' }
if ($files.Count -eq 0) { Write-Host "No images found in $Dir (jpg/jpeg/png)."; exit 0 }

foreach ($file in $files) {
  $in = [System.IO.File]::OpenRead($file.FullName)
  try {
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create(
      $in,
      [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,
      [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
    )
    $frame = $dec.Frames[0]
  } finally { $in.Dispose() }

  $w = $frame.PixelWidth
  $h = $frame.PixelHeight
  $side = [Math]::Min($w, $h)
  $x = [int][Math]::Floor(($w - $side) / 2)
  $y = [int][Math]::Floor(($h - $side) / 2)

  $cropped = New-Object System.Windows.Media.Imaging.CroppedBitmap($frame, [System.Windows.Int32Rect]::new($x, $y, $side, $side))
  $scale = $Size / $side
  $scaled = New-Object System.Windows.Media.Imaging.TransformedBitmap($cropped, (New-Object System.Windows.Media.ScaleTransform($scale, $scale)))
  $outFrame = [System.Windows.Media.Imaging.BitmapFrame]::Create($scaled)

  $ext = $file.Extension.ToLowerInvariant()
  if ($ext -eq '.png') {
    $enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
  } else {
    $enc = New-Object System.Windows.Media.Imaging.JpegBitmapEncoder
    $enc.QualityLevel = 90
  }
  $enc.Frames.Add($outFrame) | Out-Null

  $tmp = "$($file.FullName).tmp"
  $out = [System.IO.File]::Open($tmp, [System.IO.FileMode]::Create, [System.IO.FileAccess]::Write)
  try { $enc.Save($out) } finally { $out.Dispose() }
  Move-Item -LiteralPath $tmp -Destination $file.FullName -Force
  Write-Host "OK  $($file.Name) -> ${Size}x${Size} (from ${w}x${h})"
}

Write-Host "Done. Processed $($files.Count) image(s)."
