import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { Role, User } from '../generated/prisma/client';
import { UsersService } from './users.service';

/**
 * Ventanillas HTTP de usuarios y asignaciones. Todas cuelgan de /users.
 */
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users → lista los usuarios precargados
  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  // GET /users/:userId/roles → roles que tiene un usuario
  @Get(':userId/roles')
  findRoles(@Param('userId', ParseIntPipe) userId: number): Promise<Role[]> {
    return this.usersService.findRoles(userId);
  }

  // POST /users/:userId/roles/:roleId → asigna el rol (201) y devuelve los roles del usuario
  @Post(':userId/roles/:roleId')
  assignRole(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ): Promise<Role[]> {
    return this.usersService.assignRole(userId, roleId);
  }

  // DELETE /users/:userId/roles/:roleId → quita el rol (204, sin cuerpo)
  @Delete(':userId/roles/:roleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeRole(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('roleId', ParseIntPipe) roleId: number,
  ): Promise<void> {
    return this.usersService.removeRole(userId, roleId);
  }
}
