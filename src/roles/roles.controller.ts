import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { Role } from '../generated/prisma/client';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';

/**
 * Ventanillas HTTP de los roles. Todas cuelgan de /roles.
 */
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  // POST /roles → crea un rol y responde 201 (Created)
  @Post()
  create(@Body() dto: CreateRoleDto): Promise<Role> {
    return this.rolesService.create(dto);
  }

  // GET /roles → lista todos los roles
  @Get()
  findAll(): Promise<Role[]> {
    return this.rolesService.findAll();
  }

  // GET /roles/:id → un rol por id (404 si no existe)
  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number): Promise<Role> {
    return this.rolesService.findOne(id);
  }

  // PATCH /roles/:id → modifica solo los campos enviados
  @Patch(':id')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateRoleDto,
  ): Promise<Role> {
    return this.rolesService.update(id, dto);
  }
}
