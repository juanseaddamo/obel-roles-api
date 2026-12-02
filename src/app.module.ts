import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { RolesModule } from './roles/roles.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // Carga .env y deja ConfigService disponible en toda la app.
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    RolesModule,
    UsersModule,
  ],
})
export class AppModule {}
