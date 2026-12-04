import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Foto } from '../../fotos/entities/foto.entity.js';

export enum Rol {
  ADMIN = 'admin',
  USUARIO = 'usuario',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 80 })
  nombre!: string;

  @Column({ unique: true, length: 120 })
  email!: string;

  @Column({ select: false })
  password!: string;

  @Column({ type: 'enum', enum: Rol, default: Rol.USUARIO })
  rol!: Rol;

  @CreateDateColumn()
  creadoEn!: Date;

  @OneToMany(() => Foto, (foto) => foto.autor)
  fotos!: Foto[];
}
