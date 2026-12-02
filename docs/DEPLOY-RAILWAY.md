# Guía de deploy en Railway

> ✅ Publicado en https://obel-roles-api-production.up.railway.app (Swagger en `/docs`).

Paso a paso para publicar la API en Railway con tu cuenta. Tarda unos 10 minutos.

## Qué vamos a armar

```
GitHub (repo)  ──push──▶  Railway
                            ├─ construye la imagen con el Dockerfile
                            ├─ arranca el contenedor:
                            │    migraciones → seed → API
                            ├─ monta un volumen en /data  ← acá vive prod.db
                            └─ consulta /health para saber si arrancó bien
```

El repo ya trae `railway.json`, que le dice a Railway:
- que construya con nuestro `Dockerfile`,
- que use `/health` como healthcheck (si no responde `200`, no publica la versión nueva),
- que reinicie la app si se cae (hasta 5 veces).

## Paso 1: Crear el proyecto

1. Entrá a [railway.com](https://railway.com) e iniciá sesión con GitHub.
2. **New Project** → **Deploy from GitHub repo**.
3. Elegí `juanseaddamo/obel-roles-api`. Si no aparece, tocá **Configure GitHub App** y dale acceso a ese repo.
4. Railway va a empezar a construir solo. **Va a fallar el primer intento**: todavía no le cargamos las variables. Es normal.

## Paso 2: Crear el volumen (el disco que no se borra)

Sin esto, **cada deploy borraría la base de datos**.

1. En el canvas del proyecto, hacé clic derecho sobre el servicio (o usá **⌘K / Ctrl+K**) → **Attach Volume** (o **+ New → Volume** y conectalo al servicio).
2. **Mount path**: `/data`
3. Guardá.

## Paso 3: Cargar las variables

En el servicio → pestaña **Variables** → **New Variable** (o **Raw Editor** para pegarlas juntas):

| Variable | Valor | Para qué |
|---|---|---|
| `API_TOKEN` | Un valor largo y aleatorio (ver abajo) | La contraseña de la API |
| `DATABASE_URL` | `file:/data/prod.db` | Dónde guardar la base: **dentro del volumen** |

Para generar un token seguro, en tu terminal:
```bash
openssl rand -hex 32
```
Guardalo en un lugar seguro: lo vas a necesitar para usar la API y para la presentación.

`PORT` **no** hay que cargarla: Railway la inyecta sola y la app la lee.

Al guardar las variables, Railway vuelve a deployar solo.

## Paso 4: Generar la URL pública

1. Servicio → **Settings** → **Networking** → **Generate Domain**.
2. Si te pregunta el puerto, poné el que muestra Railway (el de la variable `PORT`; normalmente lo detecta solo).
3. Te va a dar una URL tipo `https://obel-roles-api-production.up.railway.app`.

## Paso 5: Verificar

Reemplazá `URL` y `TOKEN` por los tuyos:

```bash
URL=https://tu-app.up.railway.app
TOKEN=el-token-que-generaste

curl $URL/health                                         # {"status":"ok",...}
curl $URL/roles                                          # 401 (falta el token)
curl $URL/users -H "Authorization: Bearer $TOKEN"        # los 5 usuarios
```

Y abrí `URL/docs` en el navegador: tiene que aparecer Swagger. Probá **Authorize** con tu token y un `POST /roles`.

**Prueba de persistencia:** creá un rol, después en Railway andá a **Deployments → ⋮ → Redeploy**, y cuando vuelva fijate que el rol siga estando.

## Paso 6: Sumar el link al README

Poné la URL en la sección "Producción" del README.

## Si algo falla

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El deploy falla con `Configuration key "API_TOKEN" does not exist` | Falta la variable | Cargá `API_TOKEN` (paso 3) |
| El deploy falla con un error de `DATABASE_URL` | Falta la variable | Cargá `DATABASE_URL=file:/data/prod.db` |
| Los datos se borran en cada deploy | No hay volumen, o `DATABASE_URL` no apunta a `/data` | Revisá los pasos 2 y 3 |
| El healthcheck falla | La app no arrancó | Mirá los logs: **Deployments → View Logs** |
| `curl` da `401` con el token | Token mal copiado, o falta la palabra `Bearer` | `Authorization: Bearer <token>`, con un espacio |

## Detalles para saber
- **Con volumen, Railway no hace deploys sin cortes**: para la versión vieja antes de levantar la nueva, porque dos contenedores no pueden usar el mismo disco a la vez. Son unos segundos sin servicio en cada deploy, aceptable para este proyecto. Con una base como PostgreSQL esto no pasaría.
- **Logs:** en cada arranque vas a ver `All migrations have been successfully applied` (o `No pending migrations`) y `Seed listo: 5 usuarios precargados.`
- **Costo:** Railway da un crédito de prueba. Esta app consume muy poco, pero fijate el uso en **Usage**.
