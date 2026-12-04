import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
  ) {}

  async registro({ nombre, email, password }: RegistroDto) {
    const hash = await bcrypt.hash(password, 10);
    return this.usuarios.create({ nombre, email, password: hash });
  }

  async login({ email, password }: LoginDto) {
    const usuario = await this.usuarios.findByEmailConPassword(email);
    const valido =
      usuario && (await bcrypt.compare(password, usuario.password));
    if (!valido || !usuario) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    const access_token = await this.jwt.signAsync({
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });
    return { access_token };
  }
}
