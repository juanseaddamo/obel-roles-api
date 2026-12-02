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
