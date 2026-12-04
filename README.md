# Folio — álbum de fotografías

Proyecto académico de integración Angular + NestJS + PostgreSQL para las sesiones 7–8 de Backend. Incluye autenticación JWT, permisos, galería con relaciones/filtros/paginación, Swagger, pruebas, migraciones y configuración de despliegue.

## Requisitos

- Node.js 22 o superior y npm.
- Docker Desktop (para la base PostgreSQL local).
- PowerShell para el script de smoke test incluido.

## Inicio local

Desde la raíz del repositorio:

```powershell
npm install
Copy-Item api/.env.example api/.env
npm run db:up
npm install --prefix api
npm install --prefix web
npm run migration:run --prefix api
npm run seed
npm run dev
```

Abre `http://localhost:4200` para Angular, `http://localhost:3101/docs` para Swagger y `http://localhost:3101/api/health` para comprobar la API. El contenedor publica PostgreSQL en el puerto `5434` para no interferir con otros proyectos.

Credenciales de demostración local: `admin@album.com` / `Admin12345`. Solo sirven para la base local creada con el seed. Cambia `JWT_SECRET`, `ADMIN_PASSWORD` y las variables de conexión en cualquier entorno compartido.

## Funciones

- Galería pública con búsqueda, etiqueta, rango de calificación y paginación.
- Registro e inicio de sesión. Angular guarda el JWT en memoria y el interceptor lo adjunta a las solicitudes protegidas.
- Usuarios autenticados pueden crear fotografías; el autor o un administrador puede editar. Solo administrador puede borrar.
- Relaciones TypeORM entre fotos, autores y etiquetas.
- Swagger en `/docs`, validación de DTO, Helmet, CORS y respuestas HTTP de error.
- Migraciones versionadas; `synchronize` queda deshabilitado en producción.

## Comandos útiles

```powershell
npm run build
npm test
npm run test:e2e
npm run seed
npm run migration:run --prefix api
npm run migration:revert --prefix api
./scripts/verify-integration.ps1
```

El seed reemplaza el catálogo de fotos y etiquetas de la base local; conserva las cuentas existentes. El smoke test crea datos temporales y los elimina, y registra sus comprobaciones en `output/evidencias/local/verify-api.txt`.

## Despliegue

`render.yaml` define la API NestJS y el sitio estático Angular. La API requiere una base PostgreSQL externa (por ejemplo, Neon) y las variables `DATABASE_URL`, `JWT_SECRET` y `CORS_ORIGIN`. El sitio Angular se compila con `API_URL` apuntando a la URL pública de la API. Las instrucciones y límites están en [DEPLOY.md](DEPLOY.md). La configuración preparada no significa que los servicios ya estén publicados.

## Evidencias

Las capturas y salidas de comprobaciones se guardan en [output/evidencias](output/evidencias/README.md). Allí se distingue la evidencia obtenida de ejecuciones reales de las instrucciones para reproducirla.
