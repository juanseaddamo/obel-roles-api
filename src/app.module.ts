import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { appValidationPipe } from './common/pipes/validation.pipe';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // Carga .env y deja ConfigService disponible en toda la app.
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    HealthModule,
    RolesModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    // Revisa todos los "formularios" (DTOs) que llegan. Se registra acá y no en
    // main.ts para que también se aplique en los tests e2e.
    { provide: APP_PIPE, useValue: appValidationPipe },
    // Da el mismo formato a todas las respuestas de error.
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
