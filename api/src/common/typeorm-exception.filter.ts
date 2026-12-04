import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';

type DriverError = QueryFailedError & {
  driverError?: { code?: string; detail?: string };
};

@Catch(QueryFailedError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  catch(exception: DriverError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const code = exception.driverError?.code;
    const known: Record<string, [number, string]> = {
      '23505': [HttpStatus.CONFLICT, 'El registro ya existe'],
      '23503': [HttpStatus.BAD_REQUEST, 'Referencia a un registro inexistente'],
    };
    const [statusCode, message] = known[code ?? ''] ?? [
      HttpStatus.INTERNAL_SERVER_ERROR,
      'Error en la base de datos',
    ];
    response.status(statusCode).json({ statusCode, message });
  }
}
