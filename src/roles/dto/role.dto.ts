import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../generated/prisma/client';

/** Cómo se ve un rol en las respuestas de la API (para Swagger). */
export class RoleDto implements Role {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Admin' })
  name: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Acceso total a la plataforma',
  })
  description: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'system' })
  type: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'global' })
  scope: string | null;

  @ApiProperty({ example: '2026-12-02T04:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-12-02T04:00:00.000Z' })
  updatedAt: Date;
}
