# Despliegue en Render + Neon

El repositorio incluye un Blueprint `render.yaml` con un servicio API y un sitio estático. La base se mantiene separada para poder elegir una instancia Neon PostgreSQL de acuerdo con la cuenta y la política de retención disponibles.

1. Crea una base PostgreSQL en Neon y copia su cadena de conexión SSL.
2. En Render, crea un Blueprint desde el repositorio y configura `DATABASE_URL` en el servicio `album-api`.
3. Configura `JWT_SECRET` con un secreto largo aleatorio y `CORS_ORIGIN` con el dominio HTTPS del sitio Angular.
4. En el sitio estático, configura `API_URL` con la URL HTTPS de la API más `/api` (por ejemplo, `https://album-api.onrender.com/api`).
5. Despliega y comprueba `GET /api/health`, `/docs` y la carga del catálogo desde el dominio del sitio.

Render asigna `PORT` automáticamente. La API ejecuta las migraciones pendientes al iniciar en producción y no habilita `synchronize`. El seed no se ejecuta automáticamente en producción; cargar datos es una decisión manual porque reemplaza fotos y etiquetas.

Este archivo y `render.yaml` son configuración preparada para desplegar, no una constancia de que se hayan creado servicios cloud. Las credenciales de Neon/Render y las URLs definitivas se agregan durante la publicación.
