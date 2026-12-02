import { ApiProperty } from '@nestjs/swagger';
import { ErrorResponse } from '../filters/http-exception.filter';

/** Forma de las respuestas de error, para mostrarla en Swagger. */
export class ErrorResponseDto implements ErrorResponse {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'Not Found' })
  error: string;

  @ApiProperty({
    description: 'Mensaje del error, o lista de mensajes si son de validación',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'No existe un rol con id 99',
  })
  message: string | string[];

  @ApiProperty({ example: '/roles/99' })
  path: string;

  @ApiProperty({ example: '2026-12-02T04:00:00.000Z' })
  timestamp: string;
}
