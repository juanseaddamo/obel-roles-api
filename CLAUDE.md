# CLAUDE.md: Challenge técnico Obel (API de roles y asignaciones)

## Contexto
Challenge técnico para una búsqueda en **OBEL LABS** (producto Malbec, SaaS B2B para la industria musical; su stack es Node, NestJS, Next.js, AWS, JWT y RBAC). Tiempo objetivo: **1 día**.

Evalúan: API funcional y consistente, Swagger completo, código ordenado, deploy real funcionando y claridad en la documentación.

## Reglas de trabajo (estrictas)
- **Nunca** hacer `git commit`, `git push` ni abrir PRs. Tampoco dejar atribución a Claude en archivos ni mensajes. El dueño del repo revisa, commitea y pushea.
- Trabajar **paso a paso**: hacer un paso, explicar qué se hizo y por qué, sugerir un mensaje de commit y esperar el OK antes de seguir.
- Documentar cada paso en `docs/BITACORA.md` y los conceptos nuevos en `docs/CONCEPTOS-NEST.md` (comparados con Spring Boot).
- Explicar todo desde cero, simple, como para alguien que no sabe nada (nivel chico de 12 años), con analogías cotidianas y sin jerga sin explicar. Java solo como dato extra si suma. Cada término o tecnología nueva se agrega a `docs/GLOSARIO.md`.
- Código y nombres en inglés; documentación en español.

## Consigna
API REST para gestionar roles y su asignación a usuarios, documentada con Swagger.
- **Roles**: crear (`name` obligatorio; `description`, `type`, `scope` opcionales), editar, listar, obtener por id.
- **Usuarios**: precargados. Asignar rol, quitar rol, listar los roles de un usuario.
- **Auth simplificada**: guard que valida `Authorization: Bearer <token>` contra la env var `API_TOKEN`. `/docs` y `/health` son públicos.
- **Swagger** en `/docs`, local y en producción, con `addBearerAuth`.
- **Tests**: al menos 2 (unit + e2e con Supertest).
- **Deploy** público en Railway.
- **Entregables**: repo en GitHub, README con instrucciones, env vars y link a producción.
- Se hacen también los opcionales y los extras (`GET /users`, Docker, GitHub Actions).

## Stack elegido
| Área | Elección |
|---|---|
| Lenguaje / runtime | TypeScript, Node 24 |
| Framework | NestJS 12 (CommonJS) |
| Persistencia | SQLite con Prisma |
| Config | `@nestjs/config` (`.env`) |
| Validación | class-validator + class-transformer |
| Docs | `@nestjs/swagger` |
| Tests | Jest + Supertest |
| Calidad | ESLint + Prettier |
| Paquetes | npm (se versiona `package-lock.json`) |
| Deploy | Railway, con volumen para el archivo SQLite |

## Endpoints
| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | /health | Healthcheck | Pública |
| GET | /docs | Swagger UI | Pública |
| POST | /roles | Crear rol | Bearer |
| PATCH | /roles/:id | Editar rol | Bearer |
| GET | /roles | Listar roles | Bearer |
| GET | /roles/:id | Obtener rol | Bearer |
| GET | /users | Listar usuarios | Bearer |
| GET | /users/:userId/roles | Roles del usuario | Bearer |
| POST | /users/:userId/roles/:roleId | Asignar rol | Bearer |
| DELETE | /users/:userId/roles/:roleId | Quitar rol | Bearer |

## Errores
400 validación · 401 sin token o token inválido · 404 recurso inexistente · 409 nombre de rol duplicado o rol ya asignado.

## Comandos
`npm run start:dev` · `npm run build` · `npm run lint` · `npm test` · `npm run test:e2e`

## Notas técnicas
- Nest 12 publica sus paquetes como ESM. Jest corre con `--experimental-vm-modules` para poder cargarlos desde CommonJS (ya está en los scripts de `package.json`).
- Variables de entorno: `PORT`, `API_TOKEN`, `DATABASE_URL`.
- Prisma 7 con driver adapter `@prisma/adapter-better-sqlite3`. El cliente se genera en `src/generated/prisma` (ignorado por git; `postinstall` lo regenera). Generador con `moduleFormat = "cjs"` e `importFileExtension = ""` para que ts-node y Jest lo carguen.

## Deploy
- Railway construye con el `Dockerfile` (`railway.json`: healthcheck `/health`, restart ON_FAILURE).
- Volumen montado en `/data`; variables `API_TOKEN` y `DATABASE_URL=file:/data/prod.db`. `PORT` la inyecta Railway.
- Al arrancar: `prisma migrate deploy` → seed compilado (`dist-seed/`) → `node dist/main` (`docker-entrypoint.sh`).
- Guía: `docs/DEPLOY-RAILWAY.md`.
- Ojo: no correr `npm run build` mientras el dueño tiene `start:dev` andando (borra `dist/`). Para verificar, `npx tsc -p tsconfig.build.json --noEmit`.

## Checklist
Ver `PLAN.md`.
