import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../generated/prisma/client';

/** Cómo se ve un usuario en las respuestas de la API (para Swagger). */
export class UserDto implements User {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Ana García' })
  name: string;

  @ApiProperty({ example: 'ana.garcia@example.com' })
  email: string;

  @ApiProperty({ example: '2026-12-02T04:00:00.000Z' })
  createdAt: Date;
}
