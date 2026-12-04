import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { Etiqueta } from './etiqueta.entity.js';

@Entity('fotos')
export class Foto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  titulo!: string;

  @Column({ type: 'text', nullable: true })
  descripcion!: string | null;

  @Column({ type: 'real', default: 0 })
  calificacion!: number;

  @Column({ type: 'text' })
  ruta!: string;

  @CreateDateColumn()
  creadoEn!: Date;

  @UpdateDateColumn()
  actualizadoEn!: Date;

  @ManyToOne(() => Usuario, (usuario) => usuario.fotos, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  autor!: Usuario | null;

  @ManyToMany(() => Etiqueta, (etiqueta) => etiqueta.fotos, { cascade: false })
  @JoinTable({
    name: 'fotos_etiquetas',
    joinColumn: { name: 'foto_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'etiqueta_id', referencedColumnName: 'id' },
  })
  etiquetas!: Etiqueta[];
}
