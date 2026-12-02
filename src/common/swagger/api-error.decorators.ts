import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

/** Lo que cambia en el ejemplo de cada error: el mensaje y la ruta. */
interface ErrorExample {
  message: string | string[];
  path: string;
}

/** Arma un ejemplo de error completo, con el formato de ErrorResponseDto. */
const example = (
  statusCode: number,
  error: string,
  { message, path }: ErrorExample,
): ErrorResponseDto => ({
  statusCode,
  error,
  message,
  path,
  timestamp: '2026-12-02T04:00:00.000Z',
});

/**
 * Atajos para documentar en Swagger las respuestas de error. Todas usan el
 * mismo esquema (ErrorResponseDto), pero cada una con su propio ejemplo,
 * así en /docs el 401 muestra un 401, el 404 un 404, etc.
 */
export const ApiBadRequest = (description: string, ex: ErrorExample) =>
  ApiBadRequestResponse({
    description,
    type: ErrorResponseDto,
    example: example(400, 'Bad Request', ex),
  });

export const ApiNotFound = (description: string, ex: ErrorExample) =>
  ApiNotFoundResponse({
    description,
    type: ErrorResponseDto,
    example: example(404, 'Not Found', ex),
  });

export const ApiConflict = (description: string, ex: ErrorExample) =>
  ApiConflictResponse({
    description,
    type: ErrorResponseDto,
    example: example(409, 'Conflict', ex),
  });

/** 401 común a todos los endpoints de un controller protegido por el token. */
export const ApiUnauthorized = (path: string) =>
  applyDecorators(
    ApiUnauthorizedResponse({
      description: 'Falta el token o es inválido',
      type: ErrorResponseDto,
      example: example(401, 'Unauthorized', {
        message: 'Falta el header Authorization: Bearer <token>',
        path,
      }),
    }),
  );
