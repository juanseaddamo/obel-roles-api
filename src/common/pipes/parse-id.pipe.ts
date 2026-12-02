import { BadRequestException, ParseIntPipe } from '@nestjs/common';

/**
 * Convierte el id de la URL ("1") en número (1).
 * Si no es un número entero, responde 400 con un mensaje claro.
 */
export const ParseIdPipe = new ParseIntPipe({
  exceptionFactory: () =>
    new BadRequestException('El id debe ser un número entero'),
});
