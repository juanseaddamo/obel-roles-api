import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../src/generated/prisma/client';

// Usuarios precargados que pide la consigna. Los roles se crean desde la API.
const users = [
  { name: 'Ana García', email: 'ana.garcia@example.com' },
  { name: 'Bruno Díaz', email: 'bruno.diaz@example.com' },
  { name: 'Carla Méndez', email: 'carla.mendez@example.com' },
  { name: 'Diego López', email: 'diego.lopez@example.com' },
  { name: 'Elena Torres', email: 'elena.torres@example.com' },
];

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta la variable DATABASE_URL');

  const prisma = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url }),
  });

  try {
    // upsert = "insertar si no existe": correr el seed dos veces no duplica nada.
    for (const user of users) {
      await prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: user,
      });
    }
    console.log(`Seed listo: ${users.length} usuarios precargados.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
