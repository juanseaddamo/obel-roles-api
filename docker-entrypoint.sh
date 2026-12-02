#!/bin/sh
# Se ejecuta cada vez que arranca el contenedor:
# 1) aplica las migraciones pendientes (crea o actualiza las tablas),
# 2) carga los usuarios precargados (el seed no duplica si ya existen),
# 3) arranca la API. "exec" hace que Node reciba directo las señales de apagado.
set -e

npx prisma migrate deploy
node dist-seed/prisma/seed.js
exec node dist/main
