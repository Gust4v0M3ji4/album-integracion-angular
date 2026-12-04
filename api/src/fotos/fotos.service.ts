import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, In, Repository } from 'typeorm';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { Etiqueta } from './entities/etiqueta.entity.js';
import { Foto } from './entities/foto.entity.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';

export interface Actor {
  sub: number;
  rol: Rol;
}

@Injectable()
export class FotosService {
  constructor(
    @InjectRepository(Foto)
    private readonly fotos: Repository<Foto>,
    @InjectRepository(Etiqueta)
    private readonly etiquetas: Repository<Etiqueta>,
  ) {}

  async findAll(filtro: QueryFotosDto) {
    const { min, max, q, etiqueta, page, limit, orden } = filtro;
    if (min > max) throw new BadRequestException('min no puede superar max');
    const texto = q?.trim();
    const tag = etiqueta?.trim();
    const [data, total] = await this.fotos.findAndCount({
      where: {
        calificacion: Between(min, max),
        ...(texto ? { titulo: ILike(`%${texto}%`) } : {}),
        ...(tag ? { etiquetas: { texto: ILike(`%${tag}%`) } } : {}),
      },
      relations: { etiquetas: true, autor: true },
      order: { calificacion: orden.toUpperCase() as 'ASC' | 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Foto> {
    const foto = await this.fotos.findOne({
      where: { id },
      relations: { etiquetas: true, autor: true },
    });
    if (!foto) throw new NotFoundException(`Foto ${id} no encontrada`);
    return foto;
  }

  async create(dto: CreateFotoDto, actor: Actor): Promise<Foto> {
    const { etiquetas, ...datos } = dto;
    const guardada = await this.fotos.save(
      this.fotos.create({
        ...datos,
        autor: { id: actor.sub } as Foto['autor'],
        etiquetas: await this.buscarOCrearEtiquetas(etiquetas),
      }),
    );
    return this.findOne(guardada.id);
  }

  async update(id: number, dto: UpdateFotoDto, actor: Actor): Promise<Foto> {
    const foto = await this.findOne(id);
    if (foto.autor?.id !== actor.sub && actor.rol !== Rol.ADMIN) {
      throw new ForbiddenException('Solo el autor o un admin puede editar');
    }
    const { etiquetas, ...datos } = dto;
    Object.assign(foto, datos);
    if (etiquetas !== undefined) {
      foto.etiquetas = await this.buscarOCrearEtiquetas(etiquetas);
    }
    await this.fotos.save(foto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotos.remove(foto);
  }

  private async buscarOCrearEtiquetas(textos: string[] = []): Promise<Etiqueta[]> {
    const unicas = [...new Set(textos.map((v) => v.trim().toLowerCase()).filter(Boolean))];
    if (!unicas.length) return [];
    const existentes = await this.etiquetas.findBy({ texto: In(unicas) });
    const conocidos = new Set(existentes.map((e) => e.texto));
    const nuevas = unicas
      .filter((v) => !conocidos.has(v))
      .map((texto) => this.etiquetas.create({ texto }));
    return [...existentes, ...(nuevas.length ? await this.etiquetas.save(nuevas) : [])];
  }
}
