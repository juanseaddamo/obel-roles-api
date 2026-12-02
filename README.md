# Obel Roles API

API REST para gestionar roles y su asignación a usuarios. NestJS + TypeScript, documentada con Swagger.

> 🚧 En construcción. El README completo (instrucciones, variables de entorno, ejemplos y link a producción) se arma en el paso 10 del [plan](PLAN.md).

## Arranque rápido

```bash
npm install
cp .env.example .env
npm run start:dev   # http://localhost:3000/health
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run start:dev` | Levanta la API en modo watch |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Corre la versión compilada |
| `npm run lint` | ESLint + Prettier |
| `npm test` | Tests unitarios |
| `npm run test:e2e` | Tests end-to-end |
