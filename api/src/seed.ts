import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import bcrypt from 'bcryptjs';
import { AppModule } from './app.module.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Rol, Usuario } from './usuarios/entities/usuario.entity.js';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const db = app.get(DataSource);
    const usuarios = db.getRepository(Usuario);
    const fotos = db.getRepository(Foto);
    const etiquetasRepo = db.getRepository(Etiqueta);
    await db.query('TRUNCATE TABLE fotos_etiquetas, fotos, etiquetas RESTART IDENTITY CASCADE');

    const adminEmail = process.env['ADMIN_EMAIL'] ?? 'admin@album.com';
    const adminPassword = process.env['ADMIN_PASSWORD'] ?? 'Admin12345';
    let admin = await usuarios.findOneBy({ email: adminEmail });
    if (!admin) {
      admin = await usuarios.save(
        usuarios.create({
          nombre: 'Admin Álbum',
          email: adminEmail,
          password: await bcrypt.hash(adminPassword, 10),
          rol: Rol.ADMIN,
        }),
      );
    }

    const nombres = ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'rio'];
    const etiquetas = await etiquetasRepo.save(nombres.map((texto) => etiquetasRepo.create({ texto })));
    for (let i = 1; i <= 20; i++) {
      await fotos.save(
        fotos.create({
          titulo: ['Luz de tarde', 'Caminos', 'Mar abierto', 'Ciudad al amanecer'][i % 4] + ` ${i}`,
          descripcion: `Fotografía de muestra ${i} para la galería.`,
          calificacion: Math.round(Math.random() * 50) / 10,
          ruta: `https://picsum.photos/seed/folio-${i}/800/600`,
          autor: admin,
          etiquetas: [etiquetas[(i - 1) % etiquetas.length]!],
        }),
      );
    }
    console.log(`Seed completo: 1 administrador, ${etiquetas.length} etiquetas y 20 fotos.`);
    console.log(`Admin de desarrollo: ${adminEmail} / ${adminPassword}`);
  } finally {
    await app.close();
  }
}

await seed();
// Nest CLI can retain open handles after closing the app context; the one-off
// seed command should terminate once its database work is complete.
process.exit(0);
