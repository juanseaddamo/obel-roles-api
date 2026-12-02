import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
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
import { CreateRoleDto } from './dto/create-role.dto';
import { RoleDto } from './dto/role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';

/**
 * Ventanillas HTTP de los roles. Todas cuelgan de /roles.
 * Los decoradores @Api... solo documentan en Swagger; no cambian el comportamiento.
 */
@ApiTags('Roles')
@ApiBearerAuth()
@ApiUnauthorized('/roles')
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un rol' })
  @ApiCreatedResponse({ description: 'Rol creado', type: RoleDto })
  @ApiBadRequest('Datos inválidos (por ejemplo, falta name)', {
    message: ['name es obligatorio'],
    path: '/roles',
  })
  @ApiConflict('Ya existe un rol con ese nombre', {
    message: 'Ya existe un rol con el nombre "Admin"',
    path: '/roles',
  })
  create(@Body() dto: CreateRoleDto): Promise<RoleDto> {
    return this.rolesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar roles' })
  @ApiOkResponse({ description: 'Todos los roles', type: [RoleDto] })
  findAll(): Promise<RoleDto[]> {
    return this.rolesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un rol por id' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'El rol', type: RoleDto })
  @ApiBadRequest('El id no es un número entero', {
    message: 'El id debe ser un número entero',
    path: '/roles/abc',
  })
  @ApiNotFound('No existe un rol con ese id', {
    message: 'No existe un rol con id 99',
    path: '/roles/99',
  })
  findOne(@Param('id', ParseIdPipe) id: number): Promise<RoleDto> {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Editar un rol',
    description:
      'Modifica solo los campos enviados. description, type y scope aceptan null para borrar su valor.',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Rol actualizado', type: RoleDto })
  @ApiBadRequest('Datos inválidos o id no numérico', {
    message: ['name debe ser un texto'],
    path: '/roles/1',
  })
  @ApiNotFound('No existe un rol con ese id', {
    message: 'No existe un rol con id 99',
    path: '/roles/99',
  })
  @ApiConflict('Ya existe otro rol con ese nombre', {
    message: 'Ya existe un rol con el nombre "Editor"',
    path: '/roles/1',
  })
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateRoleDto,
  ): Promise<RoleDto> {
    return this.rolesService.update(id, dto);
  }
}
