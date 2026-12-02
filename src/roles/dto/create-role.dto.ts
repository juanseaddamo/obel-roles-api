/**
 * Datos para crear un rol (el "formulario" que manda el cliente).
 * En el paso 5 se le suman las reglas de validación.
 */
export class CreateRoleDto {
  name: string;
  description?: string;
  type?: string;
  scope?: string;
}
