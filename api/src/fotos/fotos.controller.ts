import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Roles, Public } from '../auth/auth.decorators.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { Actor, FotosService } from './fotos.service.js';
import { CreateFotoDto } from './dto/create-foto.dto.js';
import { QueryFotosDto } from './dto/query-fotos.dto.js';
import { UpdateFotoDto } from './dto/update-foto.dto.js';

type UserRequest = Request & { usuario: Actor };

@ApiTags('fotos')
@Controller('fotos')
export class FotosController {
  constructor(private readonly fotos: FotosService) {}

  @Public()
  @Get()
  findAll(@Query() filtro: QueryFotosDto) {
    return this.fotos.findAll(filtro);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fotos.findOne(id);
  }

  @ApiBearerAuth()
  @Post()
  create(@Body() dto: CreateFotoDto, @Req() request: UserRequest) {
    return this.fotos.create(dto, request.usuario);
  }

  @ApiBearerAuth()
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFotoDto,
    @Req() request: UserRequest,
  ) {
    return this.fotos.update(id, dto, request.usuario);
  }

  @ApiBearerAuth()
  @Roles(Rol.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fotos.remove(id);
  }
}
