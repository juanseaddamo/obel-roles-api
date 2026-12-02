# syntax=docker/dockerfile:1
# Imagen de la API en dos etapas: primero se compila con todas las
# herramientas, y después se arma una imagen final liviana, solo con lo
# necesario para correr (sin TypeScript, Jest, ESLint, etc.).

# ---------- Etapa 1: build ----------
FROM node:24-bookworm-slim AS build
WORKDIR /app

# Primero solo los manifiestos y el esquema: si no cambian, Docker reutiliza
# la capa de dependencias y el build es mucho más rápido.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# Después el resto del código. Se compila la app (dist/) y también el seed
# a JavaScript (dist-seed/), para no necesitar TypeScript en producción.
COPY . .
RUN npm run build \
 && npx tsc prisma/seed.ts --ignoreConfig --outDir dist-seed --rootDir . \
      --module nodenext --moduleResolution nodenext --target ES2023 \
      --esModuleInterop --skipLibCheck --types node

# ---------- Etapa 2: runtime ----------
FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Solo las dependencias de producción. Incluye la CLI de Prisma, que hace
# falta para aplicar las migraciones al arrancar.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-seed ./dist-seed
COPY docker-entrypoint.sh ./

EXPOSE 3000
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
