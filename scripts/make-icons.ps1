Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-RoundedRectPath($rect, $radius) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
  $path.AddArc(($rect.X + $rect.Width - $d), $rect.Y, $d, $d, 270, 90)
  $path.AddArc(($rect.X + $rect.Width - $d), ($rect.Y + $rect.Height - $d), $d, $d, 0, 90)
  $path.AddArc($rect.X, ($rect.Y + $rect.Height - $d), $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Make-Icon($size, $fileName, $insetRatio) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  $inset = [int]($size * $insetRatio)
  $rect = New-Object System.Drawing.Rectangle($inset, $inset, ($size - 2 * $inset), ($size - 2 * $inset))
  $radius = [int]($size * 0.28)
  $path = New-RoundedRectPath $rect $radius

  $c1 = [System.Drawing.Color]::FromArgb(255, 139, 109, 255)
  $c2 = [System.Drawing.Color]::FromArgb(255, 90, 59, 232)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $c1, $c2, 45)
  $g.FillPath($brush, $path)

  $fontSize = $size * 0.52
  $font = New-Object System.Drawing.Font('Arial Black', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rectF = New-Object System.Drawing.RectangleF($rect.X, $rect.Y, $rect.Width, $rect.Height)
  $g.DrawString('N', $font, $white, $rectF, $sf)

  $dotR = $size * 0.055
  $dotX = $rect.X + $rect.Width - $size * 0.24 - $dotR
  $dotY = $rect.Y + $rect.Height - $size * 0.24 - $dotR
  $g.FillEllipse($white, $dotX, $dotY, ($dotR * 2), ($dotR * 2))

  $target = Join-Path $outDir $fileName
  $bmp.Save($target, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $brush.Dispose(); $font.Dispose(); $white.Dispose(); $bmp.Dispose(); $path.Dispose()
  Write-Host "wrote $target ($size x $size)"
}

Make-Icon 192 'icon-192.png' 0.0
Make-Icon 512 'icon-512.png' 0.06
Make-Icon 180 'apple-touch-icon.png' 0.0
