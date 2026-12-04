import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configurarApp } from '../src/app.setup.js';

describe('API de fotos (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    await app.init();
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: process.env['ADMIN_EMAIL'] ?? 'admin@album.com', password: process.env['ADMIN_PASSWORD'] ?? 'Admin12345' });
    token = login.body.access_token as string;
    if (login.status !== 200 || !token) throw new Error('No se pudo iniciar sesión como admin para e2e');
  });

  afterAll(async () => app?.close());

  it('GET /api/fotos responde una página pública', async () => {
    const response = await request(app.getHttpServer()).get('/api/fotos?page=1&limit=5');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(5);
    expect(response.body.total).toBeGreaterThanOrEqual(20);
  });

  it('GET /api/fotos/999999 responde 404', async () => {
    await request(app.getHttpServer()).get('/api/fotos/999999').expect(404);
  });

  it('POST /api/fotos sin token responde 401', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .send({ titulo: 'Sin sesión' })
      .expect(401);
  });

  it('POST con datos inválidos responde 400', async () => {
    await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({ titulo: '', calificacion: 9, ruta: 'no-es-url' })
      .expect(400);
  });

  it('admin crea una foto y la elimina con 204', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/fotos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        titulo: 'Prueba de integración e2e',
        descripcion: 'Se elimina al terminar la prueba.',
        calificacion: 4.5,
        ruta: 'https://picsum.photos/id/101/800/600',
        etiquetas: ['e2e'],
      })
      .expect(201);
    await request(app.getHttpServer())
      .delete(`/api/fotos/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});
