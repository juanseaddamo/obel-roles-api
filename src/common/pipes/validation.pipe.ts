import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';

/** Junta los mensajes de error de cada campo (incluidos los anidados). */
function collectMessages(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => {
    const own = Object.entries(error.constraints ?? {}).map(([rule, msg]) =>
      // El mensaje de "campo no permitido" viene en inglés: lo traducimos.
      rule === 'whitelistValidation'
        ? `El campo "${error.property}" no está permitido`
        : msg,
    );
    return [...own, ...collectMessages(error.children ?? [])];
  });
}

/**
 * Revisa todos los "formularios" (DTOs) que llegan a la API.
 * Si algo no cumple las reglas, responde 400 con la lista de problemas.
 */
export const appValidationPipe = new ValidationPipe({
  whitelist: true, // descarta los campos que no están en el DTO...
  forbidNonWhitelisted: true, // ...y si llegan, responde 400
  transform: true, // convierte el JSON en una instancia del DTO
  stopAtFirstError: true, // un solo mensaje por campo
  exceptionFactory: (errors) =>
    new BadRequestException(collectMessages(errors)),
});
