import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol, Usuario } from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepo: Repository<Usuario>,
  ) {}

  findByEmailConPassword(email: string): Promise<Usuario | null> {
    return this.usuariosRepo
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('usuario.email = :email', { email: email.toLowerCase() })
      .getOne();
  }

  findById(id: number): Promise<Usuario | null> {
    return this.usuariosRepo.findOneBy({ id });
  }

  async create(datos: Pick<Usuario, 'nombre' | 'email' | 'password'>) {
    const usuario = await this.usuariosRepo.save(
      this.usuariosRepo.create({ ...datos, email: datos.email.toLowerCase() }),
    );
    const { password: _password, ...publico } = usuario;
    return publico;
  }

  async seedAdmin(email: string, hash: string): Promise<void> {
    const existente = await this.usuariosRepo.findOneBy({ email });
    if (!existente) {
      await this.usuariosRepo.save(
        this.usuariosRepo.create({
          nombre: 'Administración',
          email,
          password: hash,
          rol: Rol.ADMIN,
        }),
      );
    }
  }
}
