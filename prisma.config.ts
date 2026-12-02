import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Configuración de la CLI de Prisma: dónde están el esquema, las migraciones
// y el seed, y a qué base conectarse (variable de entorno DATABASE_URL).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    // El valor por defecto permite correr `prisma generate` sin .env (por ejemplo,
    // en CI o al construir la imagen de Docker), donde no hace falta una base real.
    url: process.env.DATABASE_URL ?? 'file:./dev.db',
  },
});
