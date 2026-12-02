import { Controller, Get } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { APP_INFO } from './app-info';
import { Public } from './auth/public.decorator';

/** Lo que responde GET / : la "tarjeta de presentación" de la API. */
export interface ApiIndex {
  name: string;
  version: string;
  description: string;
  docs: string;
  health: string;
}

/**
 * Raíz de la API (GET /). Es pública y sirve de punto de partida: quien entra
 * a la URL base ve qué es la API y dónde están la documentación y el healthcheck,
 * en vez de un 404. No aparece en Swagger porque no es parte de la API de negocio.
 */
@ApiExcludeController()
@Public()
@Controller()
export class AppController {
  @Get()
  index(): ApiIndex {
    return {
      ...APP_INFO,
      docs: '/docs',
      health: '/health',
    };
  }
}
