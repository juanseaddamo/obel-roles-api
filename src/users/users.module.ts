import { Module } from '@nestjs/common';
import { RolesModule } from '../roles/roles.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [RolesModule], // para usar RolesService al validar que el rol exista
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
