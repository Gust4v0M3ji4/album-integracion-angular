import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './auth/auth.decorators.js';

@ApiTags('salud')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  status() {
    return { status: 'ok', service: 'album-api' };
  }
}
