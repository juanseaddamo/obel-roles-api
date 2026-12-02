import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

/**
 * Atajos para documentar en Swagger las respuestas de error, todas con el
 * mismo formato (ErrorResponseDto). Así cada endpoint queda en una línea.
 */
export const ApiBadRequest = (description: string) =>
  ApiBadRequestResponse({ description, type: ErrorResponseDto });

export const ApiNotFound = (description: string) =>
  ApiNotFoundResponse({ description, type: ErrorResponseDto });

export const ApiConflict = (description: string) =>
  ApiConflictResponse({ description, type: ErrorResponseDto });

/** 401 común a todos los endpoints protegidos por el token. */
export const ApiUnauthorized = () =>
  applyDecorators(
    ApiUnauthorizedResponse({
      description: 'Falta el token o es inválido',
      type: ErrorResponseDto,
    }),
  );
