/**
 * Variables de entorno para los tests e2e. Se cargan ANTES que la app,
 * así los tests usan su propia base (test/e2e.db) y un token conocido,
 * sin tocar tu dev.db ni depender de tu .env.
 */
export const E2E_DATABASE_URL = 'file:./test/e2e.db';
export const E2E_API_TOKEN = 'e2e-test-token';

process.env.DATABASE_URL = E2E_DATABASE_URL;
process.env.API_TOKEN = E2E_API_TOKEN;
