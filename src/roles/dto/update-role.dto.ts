import { PartialType } from '@nestjs/swagger';
import { ValidateIf } from 'class-validator';
import { CreateRoleDto } from './create-role.dto';

/**
 * Datos para editar un rol: los mismos campos y reglas que al crear, pero
 * todos opcionales (PartialType), porque con PATCH se manda solo lo que cambia.
 * PartialType viene de @nestjs/swagger para que Swagger también los muestre opcionales.
 *
 * description, type y scope aceptan null para "borrar" su valor.
 * name no: si viene, tiene que ser un texto válido (un rol siempre tiene nombre).
 */
export class UpdateRoleDto extends PartialType(CreateRoleDto) {
  @ValidateIf((dto: UpdateRoleDto) => dto.name !== undefined)
  declare name?: string;
}
