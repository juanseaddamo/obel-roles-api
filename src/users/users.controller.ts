import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import {
  ApiBadRequest,
  ApiConflict,
  ApiNotFound,
  ApiUnauthorized,
} from '../common/swagger/api-error.decorators';
import { RoleDto } from '../roles/dto/role.dto';
import { UserDto } from './dto/user.dto';
import { UsersService } from './users.service';

const userIdParam = ApiParam({ name: 'userId', type: Number, example: 1 });
const roleIdParam = ApiParam({ name: 'roleId', type: Number, example: 1 });

/**
 * Ventanillas HTTP de usuarios y asignaciones. Todas cuelgan de /users.
 */
@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorized('/users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios (precargados)' })
  @ApiOkResponse({ description: 'Todos los usuarios', type: [UserDto] })
  findAll(): Promise<UserDto[]> {
    return this.usersService.findAll();
  }

  @Get(':userId/roles')
  @ApiOperation({ summary: 'Listar los roles de un usuario' })
  @userIdParam
  @ApiOkResponse({ description: 'Roles del usuario', type: [RoleDto] })
  @ApiBadRequest('El id no es un número entero', {
    message: 'El id debe ser un número entero',
    path: '/users/abc/roles',
  })
  @ApiNotFound('No existe un usuario con ese id', {
    message: 'No existe un usuario con id 99',
    path: '/users/99/roles',
  })
  findRoles(@Param('userId', ParseIdPipe) userId: number): Promise<RoleDto[]> {
    return this.usersService.findRoles(userId);
  }

  @Post(':userId/roles/:roleId')
  @ApiOperation({
    summary: 'Asignar un rol a un usuario',
    description: 'Devuelve la lista actualizada de roles del usuario.',
  })
  @userIdParam
  @roleIdParam
  @ApiCreatedResponse({
    description: 'Rol asignado. Roles actuales del usuario',
    type: [RoleDto],
  })
  @ApiBadRequest('Algún id no es un número entero', {
    message: 'El id debe ser un número entero',
    path: '/users/abc/roles/1',
  })
  @ApiNotFound('No existe el usuario o el rol', {
    message: 'No existe un rol con id 99',
    path: '/users/1/roles/99',
  })
  @ApiConflict('El usuario ya tiene ese rol', {
    message: 'El usuario 1 ya tiene asignado el rol 1',
    path: '/users/1/roles/1',
  })
  assignRole(
    @Param('userId', ParseIdPipe) userId: number,
    @Param('roleId', ParseIdPipe) roleId: number,
  ): Promise<RoleDto[]> {
    return this.usersService.assignRole(userId, roleId);
  }

  @Delete(':userId/roles/:roleId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Quitar un rol a un usuario' })
  @userIdParam
  @roleIdParam
  @ApiNoContentResponse({ description: 'Rol quitado (sin cuerpo)' })
  @ApiBadRequest('Algún id no es un número entero', {
    message: 'El id debe ser un número entero',
    path: '/users/abc/roles/1',
  })
  @ApiNotFound('No existe el usuario, el rol o la asignación', {
    message: 'El usuario 1 no tiene asignado el rol 1',
    path: '/users/1/roles/1',
  })
  removeRole(
    @Param('userId', ParseIdPipe) userId: number,
    @Param('roleId', ParseIdPipe) roleId: number,
  ): Promise<void> {
    return this.usersService.removeRole(userId, roleId);
  }
}
