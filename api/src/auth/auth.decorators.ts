import { SetMetadata } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export const IS_PUBLIC = 'isPublic';
export const USER_ROLES = 'userRoles';
export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Roles = (...roles: Rol[]) => SetMetadata(USER_ROLES, roles);
