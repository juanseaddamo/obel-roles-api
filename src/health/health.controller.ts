import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/public.decorator';

export class HealthStatus {
  @ApiProperty({ example: 'ok' })
  status: 'ok';

  @ApiProperty({ example: '2026-12-02T04:00:00.000Z' })
  timestamp: string;

  @ApiProperty({
    description: 'Segundos desde que arrancó la app',
    example: 42,
  })
  uptime: number;
}

@ApiTags('Health')
@Public() // sin token: lo usa Railway para saber si la app está viva
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Healthcheck (público, sin token)' })
  @ApiOkResponse({ description: 'La app está viva', type: HealthStatus })
  check(): HealthStatus {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
    };
  }
}
