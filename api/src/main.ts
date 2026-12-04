import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { configurarApp } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configurarApp(app);
  const swagger = new DocumentBuilder()
    .setTitle('Álbum API')
    .setDescription('API de fotos con autenticación y roles')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));
  await app.listen(process.env['PORT'] ?? 3101, '0.0.0.0');
}
await bootstrap();
