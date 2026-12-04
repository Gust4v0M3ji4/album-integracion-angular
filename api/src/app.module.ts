import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { opcionesBD } from './config/database.js';
import { FotosModule } from './fotos/fotos.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ useFactory: () => opcionesBD() }),
    UsuariosModule,
    AuthModule,
    FotosModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
