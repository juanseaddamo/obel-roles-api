# Bitácora del proyecto

El diario del proyecto: qué hicimos en cada paso, por qué y cómo funciona, explicado simple. Si aparece una palabra que no conocés, buscala en el [glosario](GLOSARIO.md).

---

## Paso 1: Preparar el proyecto

### En una frase
Armamos el esqueleto vacío de la API, con su configuración, su corrector de código y una primera ventanilla que responde "estoy vivo".

### Qué hicimos y por qué

1. **Generamos el proyecto con la herramienta de Nest.** Es como comprar un mueble que viene con las piezas cortadas y las instrucciones. Elegimos:
   - **Jest** para los tests (la opción más conocida).
   - Sin `@nestjs/observe`: es un servicio externo de monitoreo que pide crear una cuenta, y no lo necesitamos.
   - Sin archivos para asistentes de IA, para que el repo quede limpio.

2. **Sacamos lo que sobraba.** El proyecto venía con un ejemplo "Hola mundo" y un comando para publicar en un servicio pago de Nest. Lo borramos porque no aporta nada.

3. **Cambiamos el corrector de código.** Venía con *oxlint* y pusimos **ESLint + Prettier**, que es lo que usa casi todo el mundo. ESLint marca errores probables y Prettier deja el formato prolijo.

4. **Configuración desde afuera (`.env`).** El puerto y la contraseña de la API no se escriben en el código: se leen de un archivo `.env`. Así el mismo programa anda en tu compu y en internet cambiando solo ese archivo, y la contraseña nunca queda guardada en GitHub. Subimos `.env.example`, una plantilla sin secretos, para que cualquiera sepa qué completar.

5. **`.gitignore`.** Es la lista de cosas que git tiene que ignorar: las piezas descargadas (`node_modules`), la app compilada (`dist`), el `.env` con secretos y la base de datos local.

6. **Fijamos la versión de Node (24).** Así tu compu y Railway usan el mismo motor y no aparecen sorpresas.

7. **La ventanilla `/health`.** Responde `{"status":"ok"}`. Railway la consulta para saber si la app arrancó bien.

8. **Dos tests.** Uno prueba la pieza sola (unitario) y otro levanta la app entera y le hace un pedido real (e2e).

### Cómo está organizado
```
src/
├── main.ts              ← el botón de encendido
├── app.module.ts        ← el módulo principal, que junta todo
└── health/              ← el módulo "estoy vivo"
    ├── health.module.ts
    ├── health.controller.ts       ← la ventanilla GET /health
    └── health.controller.spec.ts  ← su test
test/
└── health.e2e-spec.ts   ← test de punta a punta
```

### Cómo funciona al arrancar
1. `main.ts` le pide a Nest que arme la app a partir de `AppModule`.
2. Nest recorre los módulos, crea cada pieza y registra las ventanillas.
3. Lee el puerto del `.env` (3000 si no hay) y se queda escuchando pedidos.

### Detalle técnico
Nest 12 viene con el "enchufe nuevo" (ESM) y nuestro proyecto usa el clásico (CommonJS). Para que los tests puedan cargar Nest, Jest corre con un adaptador: `--experimental-vm-modules`. Ya está puesto en los comandos.

### Cómo probarlo
```bash
npm install
cp .env.example .env
npm run start:dev                  # y abrís http://localhost:3000/health
npm test && npm run test:e2e
```

### Commit
`Configuración inicial: proyecto NestJS con variables de entorno, linter y endpoint de health`

---

## Paso 2: La base de datos (Prisma + SQLite)

### En una frase
Le dimos a la API un lugar donde **guardar la información para que no se pierda**, dibujamos sus tablas y cargamos 5 usuarios de ejemplo.

### Por qué una base de datos
La consigna permite guardar todo "en memoria", pero eso es como anotar en un pizarrón: cuando la app se reinicia, se borra todo. Con una base de datos queda guardado en un archivo, como anotar en un cuaderno.

Elegimos **SQLite** porque la base entera es **un solo archivo** (`dev.db`) y no hay que instalar ningún servidor. Y usamos **Prisma** como traductor, para no escribir SQL a mano.

### Qué hicimos

1. **Instalamos Prisma** y su "cable" para SQLite (`@prisma/adapter-better-sqlite3`).

2. **Dibujamos el plano de la base** en `prisma/schema.prisma`. Tiene tres tablas:

   | Tabla | Qué guarda | Columnas |
   |---|---|---|
   | `Role` | Los roles | `id`, `name` (obligatorio y sin repetir), `description`, `type`, `scope` (opcionales), fechas de creación y modificación |
   | `User` | Los usuarios | `id`, `name`, `email` (sin repetir), fecha de creación |
   | `UserRole` | **Qué usuario tiene qué rol** | `userId`, `roleId`, fecha de asignación |

   La tabla `UserRole` es la "planilla de inscriptos": cada fila dice "el usuario 2 tiene el rol 5". Su identificador es la **pareja** usuario + rol, así que **es imposible asignar el mismo rol dos veces** al mismo usuario: la base lo rechaza sola (eso después lo vamos a convertir en un error `409`).

   Además, si alguna vez se borra un usuario o un rol, sus filas en `UserRole` se borran solas (`onDelete: Cascade`), para que no queden asignaciones "huérfanas".

3. **Creamos la primera migración** (`prisma/migrations/..._init/migration.sql`). Es el archivo SQL que construye esas tablas. Se sube a git: es el "historial de reformas" que permite que cualquier base (tu compu, Railway) quede igual.

4. **Escribimos el seed** (`prisma/seed.ts`), que carga 5 usuarios de ejemplo (Ana, Bruno, Carla, Diego y Elena). Usa `upsert` ("insertá si no existe"), así que si lo corrés dos veces no duplica nada. No cargamos roles porque se crean desde la API.

5. **Conectamos Prisma con Nest** (`src/prisma/`):
   - `PrismaService`: la pieza que habla con la base. Se conecta cuando la app arranca y se desconecta cuando se apaga.
   - `PrismaModule`: lo marcamos como **global**, así cualquier otra parte de la app (roles, usuarios) puede pedir el `PrismaService` sin tener que importarlo cada vez.

6. **Nueva variable `DATABASE_URL`**, que dice dónde está el archivo de la base. En tu compu es `file:./dev.db`. En Railway va a apuntar a un **volumen** (un disco que no se borra), porque sin eso los datos se perderían en cada publicación.

7. **Comandos nuevos** en `package.json`:

   | Comando | Qué hace |
   |---|---|
   | `npm run db:migrate` | Aplica las migraciones en tu compu (y crea nuevas si cambiás el plano) |
   | `npm run db:deploy` | Aplica las migraciones en producción, sin crear nuevas |
   | `npm run db:seed` | Carga los usuarios de ejemplo |
   | `npm run db:reset` | Borra la base y la arma de nuevo desde cero (migraciones + seed) |
   | `npm run db:studio` | Abre una página web para mirar y editar la base |

   Además, `npm install` ahora corre `prisma generate` solo (eso es el `postinstall`).

### Una cosa importante: el código generado
A partir del plano, Prisma **escribe código por nosotros** (el *Prisma Client*) en `src/generated/prisma/`. Ese código tiene funciones listas, como `prisma.user.findMany()`, y conoce las columnas de cada tabla, así que el editor te avisa si escribís mal un nombre. **No se sube a git** porque se regenera solo con cada `npm install`.

### Cómo está organizado ahora
```
prisma/
├── schema.prisma        ← el plano de la base
├── migrations/          ← el historial de cambios (SQL)
└── seed.ts              ← carga los 5 usuarios
prisma.config.ts         ← configuración de la herramienta de Prisma
src/
├── prisma/
│   ├── prisma.module.ts   ← módulo global
│   └── prisma.service.ts  ← la conexión a la base
└── generated/prisma/      ← código generado (no se sube)
```

### Cómo funciona
1. Cuando la app arranca, Nest crea el `PrismaService`, que lee `DATABASE_URL` y abre el archivo `dev.db`.
2. En los próximos pasos, el service de roles va a pedir `PrismaService` en su constructor y va a usarlo así:
   ```ts
   this.prisma.role.findMany();                      // "dame todos los roles"
   this.prisma.role.create({ data: { name: 'Admin' } }); // "guardá este rol"
   ```
3. Prisma traduce eso a SQL, lo manda a SQLite y devuelve el resultado ya con sus tipos.

### Decisiones (para defender en la entrevista)
- **¿Por qué SQLite y no "en memoria"?** Los datos sobreviven a los reinicios y es una base real con SQL, sin agregar infraestructura.
- **¿Por qué Prisma?** Te da el autocompletado y los tipos de cada tabla, migraciones versionadas y un seed integrado. Es de los ORMs más usados con Nest.
- **¿Por qué ids numéricos?** Son más fáciles de leer y de probar (`/users/1/roles/2`) que los UUID. Para una API pública real convendrían los UUID, para no revelar cuántos registros hay.
- **¿Por qué `UserRole` con clave doble?** Así la base garantiza por sí sola que no haya asignaciones repetidas.

### Detalles técnicos
- Prisma 7 se conecta a la base con un *driver adapter* (el "cable"). Para SQLite usa la librería `better-sqlite3`.
- Configuramos el generador con `moduleFormat = "cjs"` e `importFileExtension = ""` para que el código generado use el mismo tipo de "enchufe" que el resto del proyecto (CommonJS).
- `prisma.config.ts` tiene un valor por defecto para `DATABASE_URL` así `prisma generate` funciona aunque no exista un `.env` (en GitHub Actions o al armar la imagen de Docker).

### Cómo probarlo
```bash
npm install                # instala Prisma y genera el cliente
# agregá DATABASE_URL a tu .env (copiala de .env.example)
npm run db:migrate         # crea dev.db con las tablas
npm run db:seed            # carga los 5 usuarios
npm run db:studio          # abre la base en el navegador para verla
```

### Commit sugerido
`Persistencia con Prisma y SQLite: esquema, migración inicial y seed de usuarios`

---

## Paso 3: Roles (crear, editar, listar y obtener)

### En una frase
Abrimos las primeras 4 ventanillas de verdad: ya se pueden **crear, ver y modificar roles** desde la API, y quedan guardados en la base.

### Las ventanillas

| Pedido | Qué hace | Respuesta si sale bien |
|---|---|---|
| `POST /roles` | Crea un rol nuevo | `201` + el rol creado |
| `GET /roles` | Lista todos los roles | `200` + la lista |
| `GET /roles/:id` | Muestra un rol (ej: `/roles/1`) | `200` + el rol |
| `PATCH /roles/:id` | Modifica solo los campos que mandes | `200` + el rol actualizado |

Si el rol no existe: `404` con el mensaje `"No existe un rol con id 99"`.
Si el id no es un número (ej: `/roles/abc`): `400`.

### Cómo está organizado
```
src/roles/
├── roles.module.ts        ← la sección "roles" del restaurante
├── roles.controller.ts    ← el mozo: recibe los pedidos HTTP
├── roles.service.ts       ← el cocinero: la lógica y el acceso a la base
└── dto/
    ├── create-role.dto.ts ← el formulario para crear
    └── update-role.dto.ts ← el formulario para editar
```

### Qué hace cada pieza

**El controller (el mozo).** Cada método atiende una ventanilla. No piensa: recibe el pedido, saca los datos (el id de la URL, el cuerpo del pedido) y se los pasa al service.
- `@Post()`, `@Get()`, `@Patch()` dicen qué verbo atiende cada método.
- `@Body()` agarra los datos que mandó el cliente (el JSON).
- `@Param('id', ParseIntPipe)` agarra el id de la URL y **lo convierte a número**. Si mandás `abc`, corta ahí con un `400`, antes de llegar a la base.

**El service (el cocinero).** Acá está la lógica:
- `create`: guarda el rol en la base.
- `findAll`: trae todos, ordenados por id.
- `findOne`: busca uno; si no lo encuentra, lanza `NotFoundException`, y Nest lo convierte solo en una respuesta `404`.
- `update`: primero se fija que exista (si no, `404`) y después lo modifica.

**Los DTOs (los formularios).** Dicen qué datos se pueden mandar:
- `CreateRoleDto`: `name` (obligatorio), `description`, `type` y `scope` (opcionales).
- `UpdateRoleDto`: los mismos campos, pero **todos opcionales**. No lo escribimos a mano: `PartialType(CreateRoleDto)` lo arma solo copiando el de crear y marcando todo como opcional. Así, si mañana se agrega un campo, se agrega en un solo lugar.

### Cómo viaja un pedido
```
Cliente ──POST /roles {"name":"Admin"}──▶ RolesController.create()
                                              │
                                              ▼
                                        RolesService.create()
                                              │
                                              ▼
                                   prisma.role.create() ──▶ SQLite
                                              │
Cliente ◀──201 {"id":1,"name":"Admin",...}────┘
```

### ¿Por qué PATCH y no PUT?
- `PUT` significa "reemplazá el rol entero": tendrías que mandar todos los campos.
- `PATCH` significa "cambiá solo esto": mandás únicamente lo que querés modificar. Es más cómodo y es lo que pide la consigna ("editar un role").

### Lo que todavía falta (a propósito)
Hoy, si mandás un rol **sin nombre** o con un **nombre repetido**, la API responde `500` (error interno), que es feo y poco claro. Eso se arregla en el **paso 5**, donde agregamos:
- La revisión del formulario (`400` si falta el nombre o viene mal).
- El aviso de nombre duplicado (`409`).

Lo dejamos para ese paso porque ahí armamos todo el manejo de errores junto y con el mismo formato.

### Cómo probarlo
```bash
npm run start:dev

curl -X POST localhost:3000/roles -H 'Content-Type: application/json' \
  -d '{"name":"Admin","description":"Acceso total","type":"system","scope":"global"}'

curl localhost:3000/roles
curl localhost:3000/roles/1

curl -X PATCH localhost:3000/roles/1 -H 'Content-Type: application/json' \
  -d '{"description":"Acceso total al sistema"}'
```

### Commit sugerido
`Módulo de roles: crear, editar, listar y obtener por id`

---

## Paso 4: Usuarios y asignación de roles

### En una frase
Ahora se pueden **ver los usuarios** y **ponerles o sacarles roles**, que es el corazón de la consigna.

### Las ventanillas

| Pedido | Qué hace | Si sale bien |
|---|---|---|
| `GET /users` | Lista los 5 usuarios precargados | `200` + la lista |
| `GET /users/1/roles` | Muestra los roles que tiene el usuario 1 | `200` + lista de roles (vacía si no tiene) |
| `POST /users/1/roles/2` | Le da el rol 2 al usuario 1 | `201` + los roles del usuario, ya actualizados |
| `DELETE /users/1/roles/2` | Le saca el rol 2 al usuario 1 | `204` (hecho, sin nada que mostrar) |

### Qué pasa cuando algo sale mal

| Situación | Respuesta |
|---|---|
| El usuario no existe (`/users/99/...`) | `404` "No existe un usuario con id 99" |
| El rol no existe (`.../roles/99`) | `404` "No existe un rol con id 99" |
| Le querés dar un rol que **ya tiene** | `409` "El usuario 1 ya tiene asignado el rol 1" |
| Le querés sacar un rol que **no tiene** | `404` "El usuario 1 no tiene asignado el rol 1" |
| El id no es un número (`/users/abc/roles`) | `400` |

### Cómo está organizado
```
src/users/
├── users.module.ts       ← la sección "usuarios" (usa la de roles)
├── users.controller.ts   ← el mozo: las 4 ventanillas
└── users.service.ts      ← el cocinero: buscar usuarios y asignar/quitar roles
```

### Cómo funciona una asignación (`POST /users/1/roles/2`)
Es como anotar a un socio en una actividad del club:
1. **¿Existe el socio?** El service busca el usuario 1. Si no está, `404`.
2. **¿Existe la actividad?** Le pregunta al service de roles por el rol 2. Si no está, `404`.
3. **¿Ya estaba anotado?** Busca en la planilla `UserRole` si ya existe la fila (usuario 1, rol 2). Si existe, `409`.
4. **Lo anota.** Crea la fila en `UserRole`.
5. **Devuelve cómo quedó.** Responde con la lista completa de roles del usuario, así el cliente ve el resultado sin hacer otro pedido.

Quitar un rol (`DELETE`) sigue los mismos pasos 1 y 2. En el 3, si **no** estaba anotado, responde `404`. Si estaba, borra la fila y responde `204`.

### Una sección usa a otra
El service de usuarios necesita saber si un rol existe. En vez de repetir ese código, **le pide ayuda al service de roles**. Para que eso funcione:
- `RolesModule` **exporta** su `RolesService` ("lo presto").
- `UsersModule` **importa** `RolesModule` ("lo uso").
- Nest se encarga de entregarle el `RolesService` al `UsersService` en su constructor (eso es la inyección de dependencias).

Así, la regla "un rol que no existe da 404 con este mensaje" está escrita en un solo lugar.

### Decisiones (para defender en la entrevista)
- **¿Por qué las rutas son `/users/:userId/roles/:roleId`?** Porque en REST los roles de un usuario son un "sub-recurso" del usuario. La URL se lee como una frase: "los roles del usuario 1, el rol 2".
- **¿Por qué el `POST` no lleva cuerpo?** Porque todo lo necesario (qué usuario y qué rol) ya está en la URL.
- **¿Por qué `409` al repetir y no simplemente ignorarlo?** Porque así el cliente se entera de que no cambió nada, y es lo que pide la consigna en el manejo de errores.
- **¿Por qué `204` al borrar?** Es el código estándar para "lo hice y no tengo nada que devolverte".
- **¿Por qué chequear antes en vez de dejar que la base lo rechace?** Así cada error tiene un mensaje claro (si falta el usuario, el rol o la asignación). Igual, la base también lo impide por su cuenta (la clave doble de `UserRole`), y en el paso 5 vamos a traducir también ese caso a `409`, por si dos pedidos llegan exactamente al mismo tiempo.

### Cómo probarlo
```bash
npm run start:dev

curl localhost:3000/users
curl -X POST localhost:3000/roles -H 'Content-Type: application/json' -d '{"name":"Admin"}'
curl -X POST localhost:3000/users/1/roles/1     # asigna → 201
curl -X POST localhost:3000/users/1/roles/1     # repetido → 409
curl localhost:3000/users/1/roles               # lista
curl -X DELETE localhost:3000/users/1/roles/1   # quita → 204
```

### Commit sugerido
`Módulo de usuarios: listar usuarios y asignar, quitar y listar sus roles`

---

## Paso 5: Validaciones y errores

### En una frase
La API ahora **revisa todo lo que le mandan** y, cuando algo sale mal, **responde siempre con el mismo formato** y un mensaje claro en español.

### El problema que teníamos
Si mandabas un rol sin nombre o con un nombre repetido, la API respondía `500 Internal server error`. Eso es como un mozo que, si le pedís algo que no hay, se desmaya en vez de decirte "no tenemos". Un `500` significa "se rompió algo adentro", y acá no se rompió nada: el que pidió mal fue el cliente.

### Qué agregamos

**1. Reglas en el formulario (DTO).** Con *class-validator*, cada campo de `CreateRoleDto` tiene sus reglas escritas como etiquetas:

| Campo | Reglas |
|---|---|
| `name` | Obligatorio, texto, hasta 50 caracteres |
| `description` | Opcional, texto, hasta 255 caracteres |
| `type` | Opcional, texto, hasta 50 caracteres |
| `scope` | Opcional, texto, hasta 50 caracteres |

Además, a todos se les **sacan los espacios de los costados**: `"  Admin  "` se guarda como `"Admin"`. Así no se cuelan dos roles que parecen iguales.

**2. El revisor (`ValidationPipe`).** Es el **portero** que revisa cada formulario antes de que llegue al controller. Si algo no cumple, rechaza con `400` y la lista de problemas. Lo configuramos para que:
- **Rechace campos que no existen** (si mandás `"foo": 1`, responde `El campo "foo" no está permitido`). Así nadie puede colar datos raros.
- Muestre **un solo mensaje por campo**: el más importante.
- Lo registramos en `AppModule` (y no en `main.ts`) para que también funcione en los tests.

**3. Ids que no son números.** `/roles/abc` responde `400` con "El id debe ser un número entero" (`ParseIdPipe`, en `src/common/pipes/`).

**4. Nombre de rol repetido → `409`.** Antes de crear o renombrar un rol, el service se fija si ya hay otro con ese nombre. Si lo hay, responde `Ya existe un rol con el nombre "Admin"`. Al editar se ignora el propio rol, así podés guardar un rol sin cambiarle el nombre.

**5. Formato único de error (`AllExceptionsFilter`).** Es como un **formulario de reclamo estándar**: no importa qué salió mal, la respuesta siempre tiene las mismas partes.

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "Ya existe un rol con el nombre \"Admin\"",
  "path": "/roles",
  "timestamp": "2026-12-02T04:01:45.590Z"
}
```

El filtro atrapa **cualquier** error y decide qué responder:
1. Si es un error "esperado" (404, 409, 400…), usa su código y su mensaje.
2. Si es un error de la base que tiene sentido para el cliente, lo traduce: valor repetido (`P2002`) → `409`, registro inexistente (`P2025`) → `404`. Esto es una **red de seguridad**: por ejemplo, si dos pedidos intentan asignar el mismo rol en el mismo milisegundo, los dos pasan el chequeo, pero la base rechaza el segundo, y el filtro lo convierte en `409` en vez de `500`.
3. Si es otra cosa, es un error nuestro: lo anota en el log y responde un `500` genérico, **sin mostrar detalles internos** (por seguridad).

**6. `PATCH` con `null`.** En `description`, `type` y `scope` podés mandar `null` para **borrar** el valor. En `name` no, porque un rol siempre tiene que tener nombre.

### Resumen de errores de la API

| Código | Cuándo |
|---|---|
| `400` | Falta `name`, un campo tiene el tipo equivocado o es muy largo, llega un campo desconocido, el id no es un número, el JSON está mal escrito |
| `401` | Falta el token o es incorrecto *(paso 6)* |
| `404` | El rol, el usuario o la asignación no existen, o la ruta no existe |
| `409` | Ya existe un rol con ese nombre, o el usuario ya tiene ese rol |
| `500` | Error inesperado del servidor (no debería pasar) |

### Cómo está organizado
```
src/common/                       ← piezas compartidas por toda la app
├── filters/
│   └── http-exception.filter.ts  ← el formato único de error
└── pipes/
    ├── validation.pipe.ts        ← el portero de los formularios
    └── parse-id.pipe.ts          ← convierte y valida los ids de la URL
```

### Detalle curioso: las reglas se leen de abajo hacia arriba
En los DTOs, las etiquetas se evalúan **de abajo hacia arriba**. Por eso abajo de todo va "que exista", después "que sea texto" y arriba "que no sea muy largo". Si mandás un rol sin nombre, el primer mensaje (y el único que se muestra) es "name es obligatorio", que es el que tiene sentido.

### Cómo probarlo
```bash
npm run start:dev
J='Content-Type: application/json'

curl -X POST localhost:3000/roles -H "$J" -d '{}'                     # 400 name es obligatorio
curl -X POST localhost:3000/roles -H "$J" -d '{"name":123}'           # 400 name debe ser un texto
curl -X POST localhost:3000/roles -H "$J" -d '{"name":"A","foo":1}'   # 400 campo no permitido
curl -X POST localhost:3000/roles -H "$J" -d '{"name":"Admin"}'       # 201
curl -X POST localhost:3000/roles -H "$J" -d '{"name":"Admin"}'       # 409 ya existe
curl localhost:3000/roles/abc                                          # 400 id inválido
```

### Commit sugerido
`Validaciones con class-validator y formato único de errores (400, 404, 409)`

---

## Paso 6: Autenticación con token fijo

### En una frase
La API ahora tiene **patovica**: para usarla hay que mostrar la contraseña (el token) en cada pedido. Si no la mostrás o es incorrecta, responde `401`.

### Cómo se usa
En cada pedido se manda un header (un "dato extra" que viaja con el pedido):

```
Authorization: Bearer <tu-token>
```

"Bearer" significa "portador": quien porta este token tiene permiso. Es como la pulsera de un recital: no importa quién sos, si tenés la pulsera, entrás.

El token correcto está en la variable de entorno `API_TOKEN` (en tu `.env` local y, más adelante, en Railway).

### Qué responde

| Situación | Respuesta |
|---|---|
| Token correcto | El pedido sigue normal |
| Sin header `Authorization`, o sin la palabra `Bearer` | `401` "Falta el header Authorization: Bearer <token>" |
| Token incorrecto | `401` "Token inválido" |
| `GET /health` | Siempre pasa (es público) |
| `/docs` (Swagger, paso 7) | Siempre pasa (es público) |

### Qué agregamos
```
src/auth/
├── auth.module.ts        ← registra el patovica para TODA la app
├── api-token.guard.ts    ← el patovica: revisa el token
└── public.decorator.ts   ← la etiqueta @Public() para las rutas sin token
```

**1. El guard (`ApiTokenGuard`).** En Nest, un **guard** es una pieza que decide si un pedido puede pasar o no. Se ejecuta **antes** del controller. El nuestro:
1. Se fija si la ruta tiene la etiqueta `@Public()`. Si la tiene, la deja pasar.
2. Lee el header `Authorization` y separa la palabra `Bearer` del token.
3. Compara el token con `API_TOKEN`. Si coincide, pasa. Si no, `401`.

**2. Global.** Lo registramos como guard global (`APP_GUARD`), así protege **todas** las rutas automáticamente. Es más seguro que ir poniéndolo ruta por ruta: si mañana agregamos una ventanilla nueva, nace protegida y no nos podemos olvidar.

**3. La etiqueta `@Public()`.** Para las excepciones. La pusimos en `/health`, porque Railway la consulta sin token para saber si la app está viva. Swagger (`/docs`) no pasa por los guards de Nest, así que también queda público sin hacer nada.

**4. Si falta `API_TOKEN`, la app no arranca.** Preferimos que falle al prender ("me falta la contraseña") a que arranque sin protección o con una contraseña vacía. Esto se llama *fail fast*: fallar rápido y claro.

### Detalle de seguridad: comparar en "tiempo constante"
Una comparación normal de textos frena en la **primera letra distinta**. Entonces, un token que arranca bien tarda un poquito más en ser rechazado que uno que arranca mal. Un atacante muy paciente podría medir esos microsegundos y adivinar el token letra por letra (se llama *timing attack*).

Para evitarlo usamos `timingSafeEqual`, de Node, que compara **todas** las letras siempre y tarda lo mismo acierte o no. Para un challenge es un detalle, pero es una buena práctica que suma en la entrevista.

### Decisiones (para defender en la entrevista)
- **¿Por qué un token fijo y no JWT o usuarios con contraseña?** La consigna pide "auth simplificada" con un token por variable de entorno. Un token fijo es lo justo. Con JWT, cada usuario tendría su propio token, con vencimiento y datos adentro; es lo que usaría un sistema real con login.
- **¿Por qué un guard y no un middleware?** Los dos pueden revisar el header. El guard es la herramienta de Nest pensada para decidir "pasa / no pasa": sabe qué controller y qué método se va a ejecutar, y por eso puede leer la etiqueta `@Public()`.
- **¿Por qué `401` y no `403`?** `401` significa "no sé quién sos" (falta la credencial o está mal). `403` significa "sé quién sos, pero no tenés permiso". Acá siempre es el primer caso.

### Cómo probarlo
```bash
npm run start:dev
T=change-me   # el valor de API_TOKEN en tu .env

curl localhost:3000/health                                   # 200 (público)
curl localhost:3000/roles                                    # 401 falta el header
curl localhost:3000/roles -H "Authorization: Bearer otro"    # 401 token inválido
curl localhost:3000/roles -H "Authorization: Bearer $T"      # 200
```

Para un token de verdad (por ejemplo, el de producción) podés generar uno al azar con:
```bash
openssl rand -hex 32
```

### Commit sugerido
`Autenticación con token fijo: guard global Bearer contra API_TOKEN`

---

## Paso 7: Swagger (la documentación interactiva)

### En una frase
La API ahora tiene su **menú interactivo** en `/docs`: una página web que muestra cada ventanilla, qué datos pide, qué devuelve, qué errores puede dar, y tiene un botón para **probarla en el momento**.

### Cómo se usa
1. Levantás la app (`npm run start:dev`) y abrís **http://localhost:3000/docs**.
2. Tocás **Authorize** (el candado de arriba a la derecha) y pegás el token (el `API_TOKEN` de tu `.env`). Se guarda aunque recargues la página.
3. Abrís cualquier endpoint, tocás **Try it out**, completás los datos y **Execute**. Ves la respuesta real abajo.

También está la versión "para máquinas" en **`/docs-json`**: el mismo menú en formato OpenAPI (JSON), que otras herramientas (Postman, generadores de código) pueden leer.

### Qué muestra
- Los endpoints agrupados en **Health**, **Roles** y **Users**, cada uno con un resumen en español.
- Para cada uno: los parámetros (con ejemplo), el cuerpo que hay que mandar y **todas las respuestas posibles**: la buena (`200`/`201`/`204`) y los errores (`400`, `401`, `404`, `409`), con su descripción.
- Los **esquemas** (la forma de los datos): `CreateRoleDto`, `UpdateRoleDto`, `RoleDto`, `UserDto`, `HealthStatus` y `ErrorResponseDto`, con ejemplos y reglas (qué campo es obligatorio, largo máximo).
- El candado 🔒 en todos los endpoints que piden token. `/health` no lo tiene.

### Cómo funciona
Swagger no se escribe a mano: **Nest lo arma solo** leyendo etiquetas que pegamos en el código. Es como completar las fichas de cada plato para que el menú se imprima solo.

| Etiqueta | Dónde | Para qué |
|---|---|---|
| `@ApiTags('Roles')` | Controller | Agrupa los endpoints en una sección |
| `@ApiOperation({ summary })` | Método | El título del endpoint |
| `@ApiOkResponse`, `@ApiCreatedResponse`… | Método | La respuesta buena y qué devuelve |
| `@ApiBadRequest`, `@ApiNotFound`, `@ApiConflict` | Método | Los errores posibles (atajos nuestros) |
| `@ApiBearerAuth()` | Controller | Marca que pide token (el candado) |
| `@ApiProperty({ example })` | Campos de un DTO | Describe cada campo, con ejemplo |

Importante: estas etiquetas **solo documentan**, no cambian lo que hace la API. Las reglas de validación siguen siendo las de class-validator.

### Qué agregamos
```
src/
├── swagger.ts                         ← arma el documento y lo sirve en /docs
├── common/
│   ├── dto/error-response.dto.ts      ← la forma del error, para mostrarla
│   └── swagger/api-error.decorators.ts ← atajos para documentar errores en una línea
├── roles/dto/role.dto.ts              ← cómo se ve un rol en las respuestas
└── users/dto/user.dto.ts              ← cómo se ve un usuario en las respuestas
```
Y sumamos etiquetas `@Api...` en los controllers y en `CreateRoleDto`.

**Un cambio chico:** `UpdateRoleDto` ahora usa el `PartialType` de `@nestjs/swagger` en vez del de `@nestjs/mapped-types`. Hace lo mismo (copia el formulario de crear con todo opcional), pero además le avisa a Swagger que los campos son opcionales. Por eso sacamos `@nestjs/mapped-types` de las dependencias.

### Decisiones (para defender en la entrevista)
- **¿Por qué etiquetas explícitas y no el "plugin" automático de Swagger?** Nest tiene un plugin que adivina parte de la documentación. Lo escribimos explícito para que se vea claro qué se documenta y para controlar los textos y ejemplos en español.
- **¿Por qué DTOs de respuesta (`RoleDto`, `UserDto`)?** Prisma devuelve tipos de TypeScript, que desaparecen al compilar. Swagger necesita clases con etiquetas para poder dibujar la forma de la respuesta.
- **¿Por qué `/docs` es público?** Lo pide la consigna ("accesible local y en producción"). La documentación no expone datos; para usar los endpoints igual hace falta el token.
- **¿Por qué se configura en `main.ts` y no en `AppModule`?** Swagger se monta sobre la app ya creada. Por eso en los tests e2e (que crean la app de otra forma) no aparece, y no hace falta.

### Cómo probarlo
```bash
npm run start:dev
# Abrí http://localhost:3000/docs
# Authorize → pegá tu API_TOKEN → probá POST /roles con "Try it out"
```

### Commit sugerido
`Swagger en /docs: endpoints, esquemas, ejemplos, errores y autenticación Bearer`

---

## Paso 8: Tests

### En una frase
Escribimos **41 pruebas automáticas** que revisan, en segundos, que todo funcione: 23 prueban cada pieza por separado y 18 prueban la API entera como si fuera un cliente real.

### ¿Para qué sirven los tests?
Imaginate que cada vez que cambiás algo tuvieras que abrir Swagger y probar a mano los 9 endpoints con todos sus errores. Los tests hacen eso solos: corrés un comando y en 2 segundos te dicen si algo se rompió. Además, le demuestran al que evalúa que la API hace lo que dice.

La consigna pide al menos 2. Hicimos más para cubrir cada regla importante.

### Dos tipos de tests

| | Unitarios | E2E (de punta a punta) |
|---|---|---|
| Qué prueban | Una pieza sola | La app entera |
| Analogía | Probar el motor en el taller | Salir a manejar el auto |
| Base de datos | No usan (se "simula") | Una base real, solo para tests |
| Dónde están | Al lado del código (`*.spec.ts`) | En `test/` (`*.e2e-spec.ts`) |
| Comando | `npm test` | `npm run test:e2e` |
| Cantidad | 23 | 18 |

### Tests unitarios (23)

| Archivo | Qué revisa |
|---|---|
| `roles.service.spec.ts` | Crear un rol; `409` si el nombre existe; `404` si el rol no existe; al editar, `409` si el nombre lo usa otro rol, pero sí se puede guardar con su mismo nombre |
| `users.service.spec.ts` | Asignar un rol; `404` si no existe el usuario o el rol; `409` si ya lo tenía; quitar un rol; `404` si no lo tenía |
| `api-token.guard.spec.ts` | Pasa con el token correcto; `401` sin header, con token incorrecto o sin la palabra `Bearer`; las rutas `@Public()` pasan sin token |
| `http-exception.filter.spec.ts` | Respeta los errores de Nest; traduce el duplicado de Prisma a `409`; ante un error inesperado responde `500` sin mostrar detalles |
| `health.controller.spec.ts` | `/health` responde `status: ok` |

**¿Cómo se prueba un service sin base de datos?** Con un **doble** (en inglés, *mock*). Es como un actor que reemplaza al verdadero en un ensayo: en vez del `PrismaService` real, le damos al service uno falso al que le decimos "cuando te pregunten por el rol 1, respondé que no existe". Así probamos **solo la lógica** del service (si lanza `404`, si lanza `409`) de forma rápida y sin depender de nada más.

### Tests e2e (18)

Levantan la **app completa**: base de datos, portero de formularios, patovica del token y filtro de errores. Le hacen pedidos HTTP reales con **Supertest** y siguen una historia de principio a fin:

1. **Autenticación:** `401` sin token, `401` con token incorrecto, `/health` público.
2. **Roles:** crear (`201`, y verifica que se sacan los espacios del nombre) → `400` si falta `name` → `400` con un campo desconocido → `409` con un nombre repetido → listar y obtener → `404` y `400` con ids inválidos → editar con `PATCH` (incluido borrar `scope` con `null`).
3. **Usuarios y asignaciones:** listar los 5 usuarios → asignar el rol (`201`) → `409` al repetir → `404` con un usuario o rol inexistente → listar los roles del usuario → quitarlo (`204`) y verificar que ya no lo tiene → `404` al quitarlo de nuevo.

**Una base solo para tests.** Los e2e **no tocan tu `dev.db`**. Usan su propia base, `test/e2e.db`:
- `test/global-setup.ts` corre **una vez** antes de todo: borra la base de test anterior, la crea de cero con las migraciones y carga los 5 usuarios del seed. Así cada corrida arranca siempre igual.
- `test/e2e-env.ts` fija `DATABASE_URL` y un `API_TOKEN` de prueba **antes** de que arranque la app. Por eso los tests funcionan aunque no tengas `.env` (por ejemplo, en GitHub Actions, en el paso 9).
- `test/e2e.db` está en `.gitignore` (por la regla `*.db`).

### Cómo correrlos
```bash
npm test            # unitarios (23)
npm run test:e2e    # e2e (18)
npm run test:cov    # unitarios + reporte de cobertura (qué % del código se probó)
```

Si todo está bien, vas a ver algo así:
```
Test Suites: 5 passed, 5 total
Tests:       23 passed, 23 total
```

### Decisiones (para defender en la entrevista)
- **¿Por qué los dos tipos?** Los unitarios son rápidos y señalan exactamente qué pieza falló. Los e2e garantizan que todas las piezas juntas funcionan (por ejemplo, que el guard, el filtro y la validación estén bien conectados). Se complementan.
- **¿Por qué una base real en los e2e y no un doble?** Porque queremos probar también lo que hace la base: la migración, la clave doble de `UserRole` y los nombres únicos.
- **¿Por qué los unitarios no cubren los controllers?** Los controllers no tienen lógica (solo pasan el pedido al service), así que los cubren los e2e, que los usan de verdad.

### Arreglo de Swagger (hecho en este paso)
En `/docs`, todos los errores mostraban **el mismo ejemplo**: un `404` "No existe un rol con id 99", incluso en la respuesta `401` de `GET /users`. Pasaba porque el ejemplo estaba fijo en la clase `ErrorResponseDto`, que comparten todos los errores.

Ahora cada atajo (`ApiBadRequest`, `ApiNotFound`, `ApiConflict`, `ApiUnauthorized`) recibe **su propio ejemplo** (mensaje y ruta), y arma la respuesta completa con el código correcto. Lo verificamos recorriendo el JSON de `/docs-json`: las 22 respuestas de error de los 8 endpoints protegidos muestran el ejemplo que les corresponde.

### Commit sugerido
`Tests: unitarios de services, guard y filtro, y e2e del flujo completo con base de test`

---

## Paso 9: Docker y GitHub Actions

### En una frase
Metimos la app en una **caja** (Docker) que funciona igual en cualquier computadora o servidor, y pusimos un **robot** (GitHub Actions) que revisa y prueba el código solo cada vez que subís cambios.

### Parte 1: Docker

**¿Qué es?** Es como una **vianda**: adentro va la comida (nuestra app) junto con todo lo que necesita (la versión justa de Node, las librerías). Donde la abras, está igual. Se terminó el "en mi compu andaba".
- El **Dockerfile** es la **receta** para armar esa caja.
- La **imagen** es la caja ya armada (la vianda cerrada).
- El **contenedor** es la caja abierta y funcionando (la app corriendo).

**La receta en dos etapas** (`Dockerfile`):
1. **Etapa build (la cocina):** instala todas las herramientas, compila la app a `dist/` y también compila el seed a JavaScript (`dist-seed/`).
2. **Etapa runtime (el plato que se sirve):** arranca de cero e instala **solo las librerías de producción**: sin TypeScript, Jest ni ESLint, que solo sirven para programar. Copia lo compilado de la etapa anterior y nada más.

Así la imagen final es más chica y tiene menos cosas que puedan fallar o tener vulnerabilidades.

**Qué pasa cuando arranca el contenedor** (`docker-entrypoint.sh`):
1. `prisma migrate deploy`: aplica las migraciones pendientes. La primera vez crea las tablas; después no hace nada si ya están.
2. Corre el seed: carga los 5 usuarios (si ya existen, no los duplica).
3. Arranca la API.

**`.dockerignore`:** la lista de lo que **no** se mete en la caja (`node_modules`, `.env`, la base local, la documentación…). Es como el `.gitignore`, pero para Docker. Es importante que el `.env` no entre: los secretos se pasan al contenedor desde afuera.

**Lo probamos de verdad** (con Podman, que es igual a Docker) simulando Railway: un volumen montado en `/data` y `DATABASE_URL=file:/data/prod.db`. Resultado:
- Arranca, aplica la migración, carga los usuarios y responde en `/health`, `/docs` y todos los endpoints.
- **Reiniciamos el contenedor y los datos seguían ahí** (gracias al volumen), y los usuarios no se duplicaron.

**Un arreglo que salió de probarlo:** el contenedor tardaba 10 segundos en apagarse. Cuando Docker (o Railway) quiere apagar la app, le manda una señal de "apagate" (`SIGTERM`), y la app la ignoraba, así que después de 10 segundos la "desenchufaban" a la fuerza. Agregamos `app.enableShutdownHooks()` en `main.ts`: ahora Nest escucha esa señal, cierra prolijo (termina lo que estaba haciendo y desconecta la base) y se apaga en menos de un segundo.

**Cambio en `package.json`:** `prisma` y `dotenv` pasaron de "dependencias de desarrollo" a "dependencias de producción", porque el contenedor los necesita al arrancar para aplicar las migraciones.

### Parte 2: GitHub Actions (CI)

**¿Qué es?** Un **robot** que vive en GitHub. Cada vez que hacés `push` a `main` (o abrís un pull request), el robot:
1. Descarga el código en una computadora limpia.
2. Instala Node 24 (lee `.node-version`) y las dependencias.
3. Corre el **corrector** (`lint`), el **build** y **todos los tests** (unitarios y e2e).
4. Si todo pasa, intenta **armar la imagen de Docker**, para confirmar que la receta funciona.

Si algo falla, GitHub te muestra una ❌ roja en el commit. Si todo está bien, una ✅ verde. Es una forma de demostrar que el proyecto está sano, y queda a la vista de quien evalúe el repo.

La "receta" del robot está en `.github/workflows/ci.yml`. Lo vas a ver funcionar en la pestaña **Actions** de tu repo apenas pushees este paso.

CI significa *Continuous Integration* (integración continua): integrar cambios seguido, con verificación automática en cada uno.

### Qué agregamos
```
Dockerfile               ← la receta de la imagen (dos etapas)
docker-entrypoint.sh     ← lo que corre al arrancar: migraciones, seed, API
.dockerignore            ← lo que no entra en la imagen
.github/workflows/ci.yml ← el robot de GitHub Actions
```

### Decisiones (para defender en la entrevista)
- **¿Por qué Docker si Railway puede compilar solo?** Porque así el deploy es **predecible**: Railway usa nuestro `Dockerfile` (lo detecta solo) y la app corre exactamente igual que como la probamos acá. Además, cualquiera puede levantarla con un solo comando sin instalar Node.
- **¿Por qué migrar al arrancar?** Así cada deploy deja la base al día automáticamente, sin pasos manuales. `migrate deploy` solo aplica lo que falta, nunca borra datos.
- **¿Por qué compilar el seed a JavaScript?** Para no tener que meter TypeScript en la imagen de producción solo para correr un script.
- **¿Por qué el contenedor corre como root?** Los volúmenes de Railway se montan con permisos de root, y con un usuario sin permisos la app no podría escribir el archivo de la base. Para este proyecto es aceptable; en uno real se ajustarían los permisos del volumen.
- **La imagen pesa ~700 MB.** Casi todo es Node y la CLI de Prisma (que trae varias herramientas propias). Se podría achicar más, pero para un challenge no vale la complejidad extra.

### Cómo probarlo
```bash
# Con Docker (o Podman: mismo comando, cambiando docker por podman)
docker build -t obel-roles-api .
docker run --rm -p 3000:3000 \
  -e API_TOKEN=mi-token \
  -e DATABASE_URL=file:/data/prod.db \
  -v obel-data:/data \
  obel-roles-api
# Abrí http://localhost:3000/docs
```

### Commit sugerido
`Docker multi-stage con migraciones al arrancar y CI con GitHub Actions`

---

## Paso 10: README y preparación del deploy en Railway

### En una frase
Escribimos la **carta de presentación** del proyecto (el README) y dejamos todo listo, con una guía paso a paso, para publicar la API en Railway.

### El README
Es lo primero que ve cualquiera que abra el repo (incluido quien evalúa). Responde, en orden:
1. **Qué es** y el link a producción.
2. **Qué hace** y con qué **stack**.
3. **Endpoints**, con sus códigos de respuesta y errores, y el **formato de error**.
4. **Cómo correrlo**: en local paso a paso y con Docker.
5. **Variables de entorno**.
6. **Ejemplos con curl** de cada operación.
7. **Tests**: qué hay y cómo correrlos.
8. **Deploy**, **estructura de carpetas** y **decisiones de diseño**, con posibles mejoras.

Arriba tiene un **badge de CI**: un cartelito que muestra en vivo si los tests de GitHub Actions están pasando (verde) o no (rojo).

### `railway.json`: la configuración de Railway como código
En vez de configurar todo a mano en la página de Railway, dejamos un archivo en el repo que le dice:
- **Construí con nuestro `Dockerfile`.**
- **Healthcheck en `/health`:** al publicar una versión nueva, Railway espera a que `/health` responda `200`. Si no responde, no la publica y deja la anterior. Es como probar que el auto arranca antes de devolverlo del taller.
- **Si la app se cae, reiniciala** (hasta 5 veces).

Lo que **no** se puede poner en ese archivo, y hay que hacer a mano en la página, son el **volumen** y las **variables secretas** (`API_TOKEN`). Eso está en la guía.

### La guía de deploy (`docs/DEPLOY-RAILWAY.md`)
Seis pasos: crear el proyecto desde GitHub, crear el volumen en `/data`, cargar `API_TOKEN` y `DATABASE_URL=file:/data/prod.db`, generar la URL pública, verificar con `curl` y Swagger (incluida una prueba de que los datos sobreviven a un redeploy), y sumar el link al README. Al final tiene una tabla de "si algo falla".

### Por qué `DATABASE_URL` apunta a `/data`
El volumen es el único disco que **no se borra** entre deploys, y está montado en `/data`. Si la base quedara en cualquier otra carpeta, se perdería en cada deploy. Por eso es `file:/data/prod.db`.

### Commit sugerido
`README completo y configuración de deploy en Railway`

### Publicación
Publicado en **https://obel-roles-api-production.up.railway.app** (Swagger en `/docs`). Lo verificamos: `/health` responde `200`, `/docs` carga, y sin token (o con uno incorrecto) la API responde `401`. El link quedó en el README.

---

## Paso 11: Guion de presentación

### En una frase
Armamos `docs/PRESENTACION.md`: el **paso a paso de la demo**, con qué mostrar y qué decir en cada momento, marcando qué requisito de la consigna cubre cada parte.

### Qué tiene
1. **Checklist previo**: pestañas abiertas, el token a mano, "despertar" la app.
2. **El recorrido** (15 a 20 minutos): introducción → README → demo en vivo en Swagger (401, crear, errores, editar, asignar y quitar) → código → tests → deploy → cierre.
3. **Tabla de la consigna**: cada requisito y en qué momento de la demo se muestra.
4. **Preguntas probables** con respuestas cortas.
5. **Plan B** por si algo falla en vivo.

### Commit sugerido
`Link de producción en el README y guion de presentación`

---

## Extra: la raíz `/` con info de la API

### En una frase
Si alguien abre la URL base (`https://...railway.app/`), en vez de un `404` ahora ve una **tarjeta de presentación** en JSON:

```json
{
  "name": "Obel Roles API",
  "version": "1.0.0",
  "description": "API REST para gestionar roles y su asignación a usuarios.",
  "docs": "/docs",
  "health": "/health"
}
```

Es como el cartel de la puerta del restaurante: dice qué es y dónde está el menú.

### Cómo funciona
- `src/app.controller.ts`: atiende `GET /`. Es **público** (`@Public()`), así que no pide token, y **no aparece en Swagger** (`@ApiExcludeController()`), porque no es parte de la API de roles y usuarios: es solo un punto de partida.
- `src/app-info.ts`: el nombre, la versión y la descripción, escritos **en un solo lugar**. Los usan tanto la raíz como Swagger, así nunca quedan distintos.
- `test/root.e2e-spec.ts`: un test e2e que verifica que `/` responde `200` sin token y con los links.

### ¿Es prolijo?
Sí, es una práctica común (lo hacen, por ejemplo, la API de GitHub o muchas APIs públicas): la URL base no queda "rota", y quien llega sin saber nada encuentra la documentación. No expone datos.

### Commit sugerido
`Raíz / pública con nombre, versión y links a /docs y /health`
