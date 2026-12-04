import 'dotenv/config';
import { resolve } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { Etiqueta } from '../fotos/entities/etiqueta.entity.js';
import { Foto } from '../fotos/entities/foto.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

export function opcionesBD(env = process.env): DataSourceOptions {
  const produccion = env['NODE_ENV'] === 'production';
  const url = env['DATABASE_URL'];
  return {
    type: 'postgres',
    ...(url
      ? { url, ssl: produccion ? { rejectUnauthorized: false } : false }
      : {
          host: env['DB_HOST'] ?? 'localhost',
          port: Number(env['DB_PORT'] ?? 5434),
          username: env['DB_USER'] ?? 'album_user',
          password: env['DB_PASSWORD'] ?? 'album_password',
          database: env['DB_NAME'] ?? 'album',
        }),
    entities: [Usuario, Foto, Etiqueta],
    migrations: [resolve(process.cwd(), 'dist/migrations/*.js')],
    synchronize: !produccion,
    migrationsRun: produccion,
  };
}
