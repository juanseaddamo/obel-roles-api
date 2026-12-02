/**
 * Datos de la API en un solo lugar: los usan Swagger (/docs) y la raíz (/),
 * así el nombre y la versión nunca quedan distintos entre sí.
 */
export const APP_INFO = {
  name: 'Obel Roles API',
  version: '1.0.0',
  description: 'API REST para gestionar roles y su asignación a usuarios.',
} as const;
