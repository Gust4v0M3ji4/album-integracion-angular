# Evidencias del proyecto

Las capturas PNG se tomaron en Edge headless desde la aplicación local ejecutándose. Los archivos `.log` y `.txt` contienen salidas de comandos reales; no son mockups de terminal.

- `evidencias-sesion-7-8.pdf`: resumen visual y de verificaciones.
- `sesion7-8/galeria.png`, `login.png`, `swagger.png`: capturas reales del frontend, acceso y Swagger.
- `local/build.log`, `render-build.log`, `unit-tests.log`, `e2e-tests.log`, `seed.log`: compilaciones local/de despliegue, pruebas y carga de datos.
- `local/verify-api.txt`: 12 comprobaciones del smoke test (salud, CORS, filtros/paginación, JWT, validación, roles y CRUD).
- `local/postgres-check.txt`, `migrations-check.txt`: consulta SQL de filas y registro de migración.

Se regeneran con `./scripts/capture-evidence.ps1`, `./scripts/build-evidence-pdf.ps1` y `./scripts/verify-integration.ps1`.
