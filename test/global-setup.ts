import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { E2E_DATABASE_URL } from './e2e-env';

/**
 * Corre UNA vez antes de todos los tests e2e: borra la base de test anterior,
 * la crea de cero con las migraciones y carga los usuarios del seed.
 * Así cada corrida arranca siempre desde el mismo estado.
 */
export default function globalSetup(): void {
  rmSync('test/e2e.db', { force: true });
  rmSync('test/e2e.db-journal', { force: true });

  const env = { ...process.env, DATABASE_URL: E2E_DATABASE_URL };
  execSync('npx prisma migrate deploy', { env, stdio: 'ignore' });
  execSync('npx prisma db seed', { env, stdio: 'ignore' });
}
