$ErrorActionPreference = 'Stop'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$evidence = Join-Path $root 'output\evidencias'
$local = Join-Path $evidence 'local'

function Read-Evidence($name) {
  $path = Join-Path $local $name
  if (-not (Test-Path $path)) { return "No generado: $name" }
  return [System.Net.WebUtility]::HtmlEncode((Get-Content $path -Raw))
}

$build = Read-Evidence 'build.log'
$renderBuild = Read-Evidence 'render-build.log'
$unit = Read-Evidence 'unit-tests.log'
$e2e = Read-Evidence 'e2e-tests.log'
$seed = Read-Evidence 'seed.log'
$api = Read-Evidence 'verify-api.txt'
$db = Read-Evidence 'postgres-check.txt'
$migration = Read-Evidence 'migrations-check.txt'
$htmlPath = Join-Path $evidence 'informe-evidencias.html'
$pdfPath = Join-Path $evidence 'evidencias-sesion-7-8.pdf'

$html = @"
<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Evidencias — Folio</title>
<style>
@page { size: A4; margin: 16mm; }
* { box-sizing: border-box; } body { color:#26382f; font: 10pt Arial,sans-serif; margin:0; }
h1,h2 { color:#233a2d; } h1 { font: bold 30pt Georgia,serif; margin:0 0 8mm; }
h2 { font: bold 19pt Georgia,serif; margin:0 0 4mm; } p { line-height:1.5; }
.cover { height:255mm; display:flex; flex-direction:column; justify-content:center; }
.kicker { color:#a76e51; letter-spacing:.18em; text-transform:uppercase; font-weight:bold; }
.meta { color:#66756d; } .page { page-break-before:always; }
img { width:100%; max-height:238mm; object-fit:contain; border:1px solid #ddd; }
pre { white-space:pre-wrap; word-break:break-word; background:#18231e; color:#d8e6dc; padding:5mm; border-radius:3mm; font:8pt Consolas,monospace; }
.small pre { font-size:7pt; } .note { color:#617169; font-size:9pt; }
</style></head><body>
<section class="cover"><div class="kicker">Backend · sesiones 7 y 8</div><h1>Folio<br>Álbum de fotografías</h1>
<p>Integración de Angular con API NestJS y PostgreSQL.<br>Autenticación, Swagger, verificaciones y configuración de despliegue.</p>
<p class="meta">Evidencias locales capturadas el 4 de diciembre de 2026.<br>El despliegue cloud está preparado como Blueprint; los servicios no están publicados.</p></section>
<section class="page"><h2>Galería conectada</h2><p>Frontend Angular con 20 registros de muestra, etiquetas, calificación, búsqueda y paginación.</p><img src="sesion7-8/galeria.png"></section>
<section class="page"><h2>Inicio de sesión</h2><p>Formulario Angular conectado al endpoint de autenticación JWT.</p><img src="sesion7-8/login.png"></section>
<section class="page"><h2>Contrato API</h2><p>Swagger publica las rutas de salud, autenticación y CRUD de fotografías.</p><img src="sesion7-8/swagger.png"></section>
<section class="page small"><h2>Build y pruebas</h2><h3>Build local</h3><pre>$build</pre><h3>Build para Render</h3><pre>$renderBuild</pre><h3>Unitarias</h3><pre>$unit</pre><h3>E2E</h3><pre>$e2e</pre></section>
<section class="page small"><h2>Datos y smoke test</h2><h3>Seed</h3><pre>$seed</pre><h3>12 comprobaciones API</h3><pre>$api</pre></section>
<section class="page small"><h2>PostgreSQL</h2><p class="note">Consulta real al contenedor local album-angular-postgres.</p><pre>$db</pre><h3>Migración registrada</h3><pre>$migration</pre></section>
</body></html>
"@
$html | Set-Content -Path $htmlPath -Encoding utf8
$fileUrl = ([System.Uri]$htmlPath).AbsoluteUri
$arguments = @('--headless', '--disable-gpu', '--disable-extensions', "--print-to-pdf=`"$pdfPath`"", $fileUrl)
$browser = Start-Process -FilePath $edge -ArgumentList $arguments -Wait -PassThru -WindowStyle Hidden
if ($browser.ExitCode -ne 0 -or -not (Test-Path $pdfPath)) { throw 'No se pudo generar el PDF de evidencias.' }
$pdf = Get-Item $pdfPath
Write-Output "PDF creado: $($pdf.FullName) ($($pdf.Length) bytes)"
