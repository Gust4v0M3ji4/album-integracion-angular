$ErrorActionPreference = 'Stop'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$directory = Join-Path $PSScriptRoot '..\output\evidencias\sesion7-8'
New-Item -ItemType Directory -Path $directory -Force | Out-Null

$screens = @(
  @{ Name = 'galeria.png'; Url = 'http://localhost:4200/'; Size = '1440,1050' },
  @{ Name = 'login.png'; Url = 'http://localhost:4200/login'; Size = '1440,1000' },
  @{ Name = 'swagger.png'; Url = 'http://localhost:3101/docs'; Size = '1440,1000' }
)

foreach ($screen in $screens) {
  $output = Join-Path $directory $screen.Name
  $arguments = @(
    '--headless', '--disable-gpu', '--disable-extensions', '--hide-scrollbars',
    "--window-size=$($screen.Size)", '--virtual-time-budget=12000',
    "--screenshot=`"$output`"", $screen.Url
  )
  $browser = Start-Process -FilePath $edge -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
  if ($browser.ExitCode -ne 0 -or -not (Test-Path $output)) {
    throw "No se pudo capturar $($screen.Name)"
  }
  $file = Get-Item $output
  Write-Output "CAPTURA REAL: $($file.Name) ($($file.Length) bytes)"
}
