import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** Saca los espacios del principio y del final ("  Admin " → "Admin"). */
const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Datos para crear un rol (el "formulario" que manda el cliente).
 * - Los decoradores @Is... / @MaxLength son las reglas de validación (400 si no se cumplen).
 * - Los @ApiProperty describen el campo en Swagger (/docs).
 *
 * Ojo: las reglas se evalúan de abajo hacia arriba. Como el ValidationPipe
 * corta en el primer error de cada campo, abajo va la regla más básica
 * (que exista), después la de tipo (que sea texto) y arriba la de largo.
 */
export class CreateRoleDto {
  @ApiProperty({
    description: 'Nombre del rol. Único (no puede repetirse).',
    example: 'Admin',
    maxLength: 50,
  })
  @MaxLength(50, { message: 'name puede tener como máximo 50 caracteres' })
  @IsString({ message: 'name debe ser un texto' })
  @IsNotEmpty({ message: 'name es obligatorio' })
  @Transform(trim)
  name: string;

  @ApiPropertyOptional({
    description: 'Para qué sirve el rol',
    example: 'Acceso total a la plataforma',
    maxLength: 255,
  })
  @IsOptional()
  @MaxLength(255, {
    message: 'description puede tener como máximo 255 caracteres',
  })
  @IsString({ message: 'description debe ser un texto' })
  @Transform(trim)
  description?: string;

  @ApiPropertyOptional({
    description: 'Categoría libre del rol',
    example: 'system',
    maxLength: 50,
  })
  @IsOptional()
  @MaxLength(50, { message: 'type puede tener como máximo 50 caracteres' })
  @IsString({ message: 'type debe ser un texto' })
  @Transform(trim)
  type?: string;

  @ApiPropertyOptional({
    description: 'Alcance del rol (dónde aplica)',
    example: 'global',
    maxLength: 50,
  })
  @IsOptional()
  @MaxLength(50, { message: 'scope puede tener como máximo 50 caracteres' })
  @IsString({ message: 'scope debe ser un texto' })
  @Transform(trim)
  scope?: string;
}
