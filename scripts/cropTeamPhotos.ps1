# Crop foto anggota tim ke potret 3:4 (wajah ~24% tinggi crop, framing kepala s.d. dada)
# Jalankan: powershell -ExecutionPolicy Bypass -File scripts/cropTeamPhotos.ps1
Add-Type -AssemblyName System.Drawing

$src = "C:\Users\muham\.qoder\tmp\C--Users-muham-OneDrive-Dokumen-Berkas-Rapot-SMA-New-folder-Matkul-Semester-5-Analisis-Spasial-Kebumian-Web-PBL\images\cf05ba36-a295-47fa-ba5c-253fe332291a"
$dst = Join-Path $PSScriptRoot "..\public\assets\tim"
New-Item -ItemType Directory -Force -Path $dst | Out-Null

# nama, file, faceTop, faceBottom, centerX, usableTop, usableBottom (fraksi)
$foto = @(
  @('daniel',      'abd47fca-68c1-4c2c-beef-c24da6da5f3f.jpeg', 0.3775, 0.4675, 0.495, 0.0,   1.0),
  @('debora',      'fd8e943f-1afc-49ec-822a-e415c06db52a.jpeg', 0.34,   0.49,   0.48,  0.0,   1.0),
  @('faizarantie', '0ee829b0-b3dd-4588-9720-597c484cb42f.jpeg', 0.49,   0.667,  0.505, 0.0,   1.0),
  @('ilham',       'c0010850-0a9d-4781-9354-0b3d08a357f4.jpeg', 0.45,   0.56,   0.47,  0.0,   1.0),
  @('hanif',       'eacf214d-3617-4b8f-b86a-7e6276d24f66.jpeg', 0.3875, 0.625,  0.45,  0.119, 0.8875),
  @('liza',        'be300303-1c29-475f-b407-af01ecfc5e48.jpeg', 0.267,  0.453,  0.52,  0.0,   1.0),
  @('rafi',        '2f90fafa-a7fd-420f-98ba-41b97f4906d8.jpg',  0.204,  0.409,  0.53,  0.0,   1.0),
  @('ratu',        '9e2c86f3-a1af-4e67-82d1-ca737bd42e7b.jpeg', 0.125,  0.40,   0.47,  0.0,   1.0),
  @('nurul',       'c5b036a1-cd61-416d-86ce-d34583807fc7.jpeg', 0.113,  0.533,  0.56,  0.0,   1.0)
)

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 88L)

foreach ($f in $foto) {
  $nama = $f[0]
  $img = [System.Drawing.Image]::FromFile((Join-Path $src $f[1]))
  $W = $img.Width; $H = $img.Height
  $faceH = ($f[3] - $f[2]) * $H
  $cropH = $faceH / 0.24
  $cropW = 0.75 * $cropH
  $uTop = $f[5] * $H; $uBot = $f[6] * $H
  if ($cropH -gt ($uBot - $uTop)) { $cropH = $uBot - $uTop; $cropW = 0.75 * $cropH }
  if ($cropW -gt $W) { $cropW = $W; $cropH = $cropW / 0.75 }
  $y0 = $f[2] * $H - 0.30 * $cropH
  if ($y0 -lt $uTop) { $y0 = $uTop }
  if ($y0 + $cropH -gt $uBot) { $y0 = $uBot - $cropH }
  $x0 = $f[4] * $W - $cropW / 2
  if ($x0 -lt 0) { $x0 = 0 }
  if ($x0 + $cropW -gt $W) { $x0 = $W - $cropW }

  $outW = [int][Math]::Min($cropW, 900)
  $outH = [int][Math]::Round($outW / 0.75)
  $bmp = New-Object System.Drawing.Bitmap($outW, $outH)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $destRect = New-Object System.Drawing.Rectangle(0, 0, $outW, $outH)
  $srcRect = New-Object System.Drawing.Rectangle([int][Math]::Round($x0), [int][Math]::Round($y0), [int][Math]::Round($cropW), [int][Math]::Round($cropH))
  $g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  $out = Join-Path $dst "$nama.jpg"
  $bmp.Save($out, $codec, $ep)
  Write-Output ("{0}: {1}x{2} -> crop {3},{4} {5}x{6} => {7}x{8}" -f $nama, $W, $H, [int]$x0, [int]$y0, [int]$cropW, [int]$cropH, $outW, $outH)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
}