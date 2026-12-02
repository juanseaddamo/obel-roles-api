import { PartialType } from '@nestjs/mapped-types';
import { CreateRoleDto } from './create-role.dto';

/**
 * Datos para editar un rol: los mismos campos que al crear, pero todos
 * opcionales (PartialType), porque con PATCH se manda solo lo que cambia.
 */
export class UpdateRoleDto extends PartialType(CreateRoleDto) {}
