# Obel Roles API

API REST para gestionar **roles** y su **asignación a usuarios**, documentada con Swagger (OpenAPI). Challenge técnico para Obel.

[![CI](https://github.com/juanseaddamo/obel-roles-api/actions/workflows/ci.yml/badge.svg)](https://github.com/juanseaddamo/obel-roles-api/actions/workflows/ci.yml)

## Producción

| | URL |
|---|---|
| API | https://obel-roles-api-production.up.railway.app |
| Swagger | https://obel-roles-api-production.up.railway.app/docs |
| Healthcheck | https://obel-roles-api-production.up.railway.app/health |

Para usar los endpoints en producción hace falta el token (`API_TOKEN`), que **se entrega por separado** y no está en el repositorio. En Swagger: **Authorize** → pegar el token → **Try it out** → **Execute**.

## Qué hace

- **Roles:** crear, editar, listar y obtener por id. `name` es obligatorio y único; `description`, `type` y `scope` son opcionales.
- **Usuarios:** 5 usuarios precargados (seed). Se les puede asignar y quitar roles, y listar los roles de cada uno.
- **Autenticación:** todos los endpoints piden `Authorization: Bearer <API_TOKEN>`, salvo `/health` y `/docs`.
- **Validaciones y errores:** `400`, `401`, `404` y `409`, siempre con el mismo formato.
- **Swagger** en `/docs`, con ejemplos y todas las respuestas de error documentadas.

## Stack

| Área | Tecnología |
|---|---|
| Lenguaje y runtime | TypeScript, Node.js 24 |
| Framework | NestJS 12 |
| Base de datos | SQLite, con Prisma 7 como ORM |
| Validación | class-validator + class-transformer |
| Documentación | @nestjs/swagger (OpenAPI + Swagger UI) |
| Tests | Jest + Supertest |
| Calidad de código | ESLint + Prettier |
| Contenedor y CI | Docker (multi-stage) + GitHub Actions |
| Deploy | Railway, con volumen persistente para SQLite |

## Endpoints

| Método | Ruta | Descripción | Respuesta OK | Errores |
|---|---|---|---|---|
| `GET` | `/` | Info de la API: nombre, versión y links a `/docs` y `/health` (público, no figura en Swagger) | `200` | — |
| `GET` | `/health` | Healthcheck (público) | `200` | — |
| `GET` | `/docs` | Swagger UI (público) | `200` | — |
| `POST` | `/roles` | Crear un rol | `201` | `400` `401` `409` |
| `GET` | `/roles` | Listar roles | `200` | `401` |
| `GET` | `/roles/:id` | Obtener un rol | `200` | `400` `401` `404` |
| `PATCH` | `/roles/:id` | Editar un rol (solo los campos enviados) | `200` | `400` `401` `404` `409` |
| `GET` | `/users` | Listar usuarios | `200` | `401` |
| `GET` | `/users/:userId/roles` | Roles de un usuario | `200` | `400` `401` `404` |
| `POST` | `/users/:userId/roles/:roleId` | Asignar un rol | `201` | `400` `401` `404` `409` |
| `DELETE` | `/users/:userId/roles/:roleId` | Quitar un rol | `204` | `400` `401` `404` |

### Formato de error

Todas las respuestas de error tienen la misma forma:

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "Ya existe un rol con el nombre \"Admin\"",
  "path": "/roles",
  "timestamp": "2026-12-02T04:00:00.000Z"
}
```

En los errores de validación (`400`), `message` es una lista con un mensaje por campo.

| Código | Cuándo |
|---|---|
| `400` | Datos inválidos (falta `name`, tipo incorrecto, texto demasiado largo, campo desconocido), id no numérico o JSON mal formado |
| `401` | Falta el header `Authorization: Bearer <token>` o el token es incorrecto |
| `404` | No existe el rol, el usuario o la asignación |
| `409` | Ya existe un rol con ese nombre, o el usuario ya tiene ese rol |

## Cómo correrlo en local

Requisitos: **Node.js 24** y npm.

```bash
git clone https://github.com/juanseaddamo/obel-roles-api.git
cd obel-roles-api
npm install              # instala dependencias y genera el cliente de Prisma
cp .env.example .env     # completá API_TOKEN con el valor que quieras
npm run db:migrate       # crea la base SQLite (dev.db) con sus tablas
npm run db:seed          # carga los 5 usuarios
npm run start:dev        # http://localhost:3000
```

Después abrí **http://localhost:3000/docs**, tocá **Authorize** y pegá tu `API_TOKEN`.

### Con Docker

```bash
docker build -t obel-roles-api .
docker run --rm -p 3000:3000 \
  -e API_TOKEN=mi-token \
  -e DATABASE_URL=file:/data/prod.db \
  -v obel-data:/data \
  obel-roles-api
```

Al arrancar, el contenedor aplica las migraciones, carga los usuarios y levanta la API.

## Variables de entorno

| Variable | Obligatoria | Ejemplo | Descripción |
|---|---|---|---|
| `API_TOKEN` | Sí | `openssl rand -hex 32` | Token que se exige en `Authorization: Bearer <token>`. Si falta, la app no arranca. |
| `DATABASE_URL` | Sí | `file:./dev.db` | Ubicación del archivo SQLite. En producción: `file:/data/prod.db` (dentro del volumen). |
| `PORT` | No | `3000` | Puerto HTTP. En Railway lo inyecta la plataforma. |

## Ejemplos con curl

```bash
URL=http://localhost:3000
TOKEN=tu-api-token
AUTH="Authorization: Bearer $TOKEN"
JSON="Content-Type: application/json"

# Crear un rol
curl -X POST $URL/roles -H "$AUTH" -H "$JSON" \
  -d '{"name":"Admin","description":"Acceso total","type":"system","scope":"global"}'

# Listar y obtener roles
curl $URL/roles -H "$AUTH"
curl $URL/roles/1 -H "$AUTH"

# Editar un rol (solo lo que cambia; null borra un campo opcional)
curl -X PATCH $URL/roles/1 -H "$AUTH" -H "$JSON" -d '{"description":"Acceso total al sistema"}'

# Usuarios y asignaciones
curl $URL/users -H "$AUTH"
curl -X POST $URL/users/1/roles/1 -H "$AUTH"      # asignar → 201
curl $URL/users/1/roles -H "$AUTH"                # roles del usuario
curl -X DELETE $URL/users/1/roles/1 -H "$AUTH"    # quitar → 204
```

## Tests

```bash
npm test             # 23 tests unitarios (services, guard y filtro de errores, con mocks)
npm run test:e2e     # 18 tests e2e (la app completa con Supertest y una base SQLite de test)
npm run test:cov     # unitarios con reporte de cobertura
npm run lint         # ESLint + Prettier
```

Los tests e2e usan su propia base (`test/e2e.db`), que se recrea en cada corrida, así que no tocan los datos locales. GitHub Actions corre lint, build, todos los tests y el build de la imagen Docker en cada push a `main`.

## Deploy

Está publicado en **Railway**, a partir del `Dockerfile` del repo (configurado en `railway.json`), con un volumen montado en `/data` para que la base SQLite sobreviva a los deploys. En cada arranque se aplican las migraciones pendientes y el seed (que no duplica usuarios).

La guía paso a paso está en [`docs/DEPLOY-RAILWAY.md`](docs/DEPLOY-RAILWAY.md).

## Estructura

```
src/
├── main.ts                  # Arranque: Swagger, apagado prolijo y puerto
├── app.module.ts            # Módulo raíz: config, validación y filtro global
├── swagger.ts               # Configuración de Swagger (/docs)
├── auth/                    # Guard global Bearer y decorador @Public()
├── common/                  # Filtro de errores, pipes y ayudas para Swagger
├── health/                  # GET /health
├── prisma/                  # PrismaService (conexión a la base)
├── roles/                   # Controller, service y DTOs de roles
└── users/                   # Controller, service y DTOs de usuarios y asignaciones
prisma/
├── schema.prisma            # Modelos: Role, User, UserRole
├── migrations/              # Migraciones SQL versionadas
└── seed.ts                  # Usuarios precargados
test/                        # Tests e2e y su configuración
docs/                        # Bitácora, glosario, conceptos de Nest y guía de deploy
```

## Decisiones de diseño

- **NestJS:** da estructura (módulos, inyección de dependencias, guards, pipes, filtros) y se integra de forma nativa con Swagger. Es el stack de Obel.
- **SQLite + Prisma en lugar de memoria:** los datos sobreviven a los reinicios sin sumar infraestructura. Prisma da tipos generados a partir del esquema, migraciones versionadas y un seed integrado.
- **Tabla intermedia `UserRole` con clave compuesta `(userId, roleId)`:** la base garantiza por sí misma que un rol no se asigne dos veces al mismo usuario.
- **Chequeos explícitos más una red de seguridad:** el service verifica antes de escribir (para dar mensajes claros), y el filtro global traduce también los errores de la base (`P2002` a `409`, `P2025` a `404`) por si dos pedidos llegan al mismo tiempo.
- **Formato de error único:** un filtro global da la misma forma a todos los errores. Los `500` no exponen detalles internos.
- **Validación estricta:** `whitelist` y `forbidNonWhitelisted` rechazan campos desconocidos, y los textos se recortan (`trim`) para evitar nombres "iguales" con espacios.
- **`PATCH` y no `PUT`:** se edita solo lo que se manda. `null` borra los campos opcionales; `name` no se puede borrar.
- **Autenticación con token fijo:** es lo que pide la consigna. Es un guard global (los endpoints nuevos nacen protegidos) con `@Public()` para las excepciones. La comparación es en tiempo constante (`timingSafeEqual`), para evitar ataques por tiempo. En un sistema real se usaría JWT o OAuth, con permisos por rol.
- **Fail fast:** si falta `API_TOKEN` o `DATABASE_URL`, la app no arranca.
- **Docker multi-stage:** la imagen final lleva solo las dependencias de producción. Las migraciones se aplican al arrancar.
- **Ids numéricos autoincrementales:** fáciles de leer y probar. En una API pública convendrían UUID, para no exponer la cantidad de registros.

### Posibles mejoras

- Paginación y filtros en los listados.
- Borrado de roles (`DELETE /roles/:id`), que hoy no pide la consigna.
- JWT con usuarios reales y permisos según el rol (RBAC).
- PostgreSQL para poder escalar a más de una instancia.

## Documentación del proceso

En [`docs/`](docs/) está la documentación de cómo se construyó el proyecto:
- [`BITACORA.md`](docs/BITACORA.md): qué se hizo en cada paso, por qué y cómo funciona.
- [`GLOSARIO.md`](docs/GLOSARIO.md): cada tecnología y término, explicado desde cero.
- [`CONCEPTOS-NEST.md`](docs/CONCEPTOS-NEST.md): los conceptos de NestJS.
- [`DEPLOY-RAILWAY.md`](docs/DEPLOY-RAILWAY.md): la guía de deploy.
- [`PRESENTACION.md`](docs/PRESENTACION.md): el guion de la demo.
