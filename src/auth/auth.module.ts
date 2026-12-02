import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ApiTokenGuard } from './api-token.guard';

/**
 * Registra ApiTokenGuard como guard global: protege TODOS los endpoints,
 * salvo los marcados con @Public(). (Swagger en /docs no pasa por los guards
 * de Nest, así que queda público.)
 */
@Module({
  providers: [{ provide: APP_GUARD, useClass: ApiTokenGuard }],
})
export class AuthModule {}
