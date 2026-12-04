$ErrorActionPreference = 'Stop'
$api = 'http://localhost:3101/api'
$lines = [System.Collections.Generic.List[string]]::new()

function Request($method, $url, $body = $null, $token = $null, $headers = $null) {
  $requestHeaders = @{}
  if ($headers) { $headers.GetEnumerator() | ForEach-Object { $requestHeaders[$_.Key] = $_.Value } }
  if ($token) { $requestHeaders['Authorization'] = "Bearer $token" }
  $arguments = @{ Method = $method; Uri = $url; SkipHttpErrorCheck = $true; Headers = $requestHeaders }
  if ($null -ne $body) { $arguments['ContentType'] = 'application/json'; $arguments['Body'] = ($body | ConvertTo-Json -Depth 8 -Compress) }
  $response = Invoke-WebRequest @arguments
  $parsed = $null
  if ($response.Content) { try { $parsed = $response.Content | ConvertFrom-Json } catch { $parsed = $response.Content } }
  return @{ Status = [int]$response.StatusCode; Body = $parsed; Headers = $response.Headers }
}

function Check($label, $passed, $detail) {
  if (-not $passed) { throw "FALLÓ: $label. $detail" }
  $lines.Add("OK  $label — $detail")
}

$health = Request 'GET' "$api/health"
Check 'health API' ($health.Status -eq 200 -and $health.Body.status -eq 'ok') "HTTP $($health.Status), service=$($health.Body.service)"

$swagger = Invoke-WebRequest 'http://localhost:3101/docs' -SkipHttpErrorCheck
Check 'Swagger disponible' ($swagger.StatusCode -eq 200) "GET /docs HTTP $($swagger.StatusCode)"

$cors = Request 'GET' "$api/fotos?page=1&limit=5" $null $null @{ Origin = 'http://localhost:4200' }
$allowOrigin = $cors.Headers['Access-Control-Allow-Origin']
Check 'CORS para Angular' ($cors.Status -eq 200 -and $allowOrigin -eq 'http://localhost:4200') "HTTP $($cors.Status), Access-Control-Allow-Origin=$allowOrigin"
Check 'paginación de fotos' ($cors.Body.data.Count -eq 5 -and $cors.Body.total -ge 20) "elementos=$($cors.Body.data.Count), total=$($cors.Body.total), página=$($cors.Body.page)"

$adminLogin = Request 'POST' "$api/auth/login" @{ email = 'admin@album.com'; password = 'Admin12345' }
$adminToken = $adminLogin.Body.access_token
Check 'login administrador' ($adminLogin.Status -eq 200 -and $adminToken) "HTTP $($adminLogin.Status), JWT recibido"

$unauthorized = Request 'POST' "$api/fotos" @{ titulo = 'Sin token' }
Check 'bloqueo sin token' ($unauthorized.Status -eq 401) "POST /fotos HTTP $($unauthorized.Status)"

$invalid = Request 'POST' "$api/fotos" @{ titulo = ''; calificacion = 9; ruta = 'no-url' } $adminToken
Check 'validación DTO' ($invalid.Status -eq 400) "datos inválidos HTTP $($invalid.Status)"

$created = Request 'POST' "$api/fotos" @{
  titulo = 'Foto de verificación Angular'
  descripcion = 'Registro creado y eliminado por el smoke test.'
  calificacion = 4.6
  ruta = 'https://picsum.photos/id/103/800/600'
  etiquetas = @('integracion', 'angular')
} $adminToken
Check 'crear foto autenticado' ($created.Status -eq 201 -and $created.Body.id) "HTTP $($created.Status), id=$($created.Body.id), autor=$($created.Body.autor.email)"

$updated = Request 'PATCH' "$api/fotos/$($created.Body.id)" @{ calificacion = 4.9 } $adminToken
Check 'actualizar calificación' ($updated.Status -eq 200 -and [double]$updated.Body.calificacion -eq 4.9) "HTTP $($updated.Status), calificación=$($updated.Body.calificacion)"

$email = "prueba.$([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())@example.com"
$registered = Request 'POST' "$api/auth/registro" @{ nombre = 'Usuario de prueba'; email = $email; password = 'Prueba12345' }
Check 'registro sin privilegios' ($registered.Status -eq 201 -and $registered.Body.rol -eq 'usuario') "HTTP $($registered.Status), rol=$($registered.Body.rol)"
$userLogin = Request 'POST' "$api/auth/login" @{ email = $email; password = 'Prueba12345' }
$userDelete = Request 'DELETE' "$api/fotos/$($created.Body.id)" $null $userLogin.Body.access_token
Check 'rol admin requerido para borrar' ($userDelete.Status -eq 403) "DELETE con usuario normal HTTP $($userDelete.Status)"

$deleted = Request 'DELETE' "$api/fotos/$($created.Body.id)" $null $adminToken
Check 'eliminación admin con 204' ($deleted.Status -eq 204) "DELETE con admin HTTP $($deleted.Status)"

$output = Join-Path $PSScriptRoot '..\output\evidencias\local'
New-Item -ItemType Directory -Path $output -Force | Out-Null
$lines | Set-Content -Encoding utf8 (Join-Path $output 'verify-api.txt')
Write-Output ($lines -join "`n")
Write-Output "VERIFICACIÓN COMPLETA: $($lines.Count) comprobaciones."
