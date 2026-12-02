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
