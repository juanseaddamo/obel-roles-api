# Plan paso a paso

Cada paso termina con: explicación, entrada en `docs/BITACORA.md`, mensaje de commit sugerido y OK antes de seguir.

## 1. Setup
- [x] Proyecto Nest 12 con TypeScript, CommonJS y Jest (sin `@nestjs/observe` ni archivos de agentes)
- [x] ESLint + Prettier (en lugar de oxlint)
- [x] `@nestjs/config` con `.env` y `.env.example` (`PORT`, `API_TOKEN`)
- [x] `.gitignore`, `.node-version`, `engines` en `package.json`
- [x] `GET /health`, con un test unitario y uno e2e
- [x] `CLAUDE.md`, `PLAN.md`, `docs/BITACORA.md`, `docs/CONCEPTOS-NEST.md`

## 2. Persistencia: Prisma + SQLite
- [x] Instalar Prisma y crear `prisma/schema.prisma` con `Role`, `User` y `UserRole`
- [x] `DATABASE_URL` en `.env.example`
- [x] Primera migración
- [x] Seed con usuarios precargados
- [x] `PrismaService` / `PrismaModule` reutilizable

## 3. Roles
- [x] `POST /roles` crear
- [x] `PATCH /roles/:id` editar
- [x] `GET /roles` listar
- [x] `GET /roles/:id` obtener (opcional de la consigna)

## 4. Usuarios y asignaciones
- [ ] `GET /users` listar usuarios (extra)
- [ ] `GET /users/:userId/roles` roles del usuario (opcional de la consigna)
- [ ] `POST /users/:userId/roles/:roleId` asignar
- [ ] `DELETE /users/:userId/roles/:roleId` quitar

## 5. Validaciones y errores
- [ ] DTOs con class-validator y `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`)
- [ ] 400 / 404 / 409 con un formato de error consistente
- [ ] Traducir errores de Prisma (único duplicado, registro inexistente) a 409 / 404

## 6. Autenticación
- [ ] Guard global que valida `Authorization: Bearer <token>` contra `API_TOKEN` (401)
- [ ] Decorador `@Public()` para `/health`; `/docs` queda fuera del guard

## 7. Swagger
- [ ] Servido en `/docs`
- [ ] Todos los endpoints con DTOs, ejemplos y respuestas de error
- [ ] `addBearerAuth` para probar desde la UI

## 8. Tests
- [ ] Unit tests de los services (crear rol, asignar, errores 404 / 409)
- [ ] E2E con Supertest (401 sin token y el flujo completo) sobre una base SQLite de test

## 9. Extras: Docker y CI
- [ ] `Dockerfile` multi-stage y `.dockerignore`
- [ ] GitHub Actions: lint, build y tests en cada push / PR

## 10. README y deploy en Railway
- [ ] README en español: descripción, stack, cómo correrlo, env vars, tests, ejemplos curl, decisiones de diseño
- [ ] Guía de deploy en Railway: env vars, volumen para SQLite, migraciones al arrancar
- [ ] Verificar API y `/docs` en producción y sumar el link al README

## 11. Guion de presentación
- [ ] `docs/PRESENTACION.md`: qué mostrar y qué decir, cubriendo cada punto de la consigna
