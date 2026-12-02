# Glosario: todo explicado desde cero

Cada palabra rara que aparece en el proyecto, explicada simple, como si nunca hubieras programado en esto. Cuando suma, al final va un 💡 con su equivalente en Java, solo como dato extra.

---

## La idea general: ¿qué estamos construyendo?

Una **API** es como un **mozo de restaurante**. Vos (el cliente) no entrás a la cocina: le pedís algo al mozo ("dame la lista de roles"), el mozo va a la cocina (el servidor y la base de datos) y te trae la respuesta.

Nuestra API maneja dos cosas:
- **Roles**: etiquetas de permisos, como "Administrador" o "Editor".
- **Usuarios**: personas a las que les ponemos o sacamos esos roles.

---

## 1. El lenguaje y el motor

### JavaScript
Es un **idioma** para darle instrucciones a la computadora. Nació para hacer páginas web interactivas, pero hoy se usa para todo.

### TypeScript
Es **JavaScript con etiquetas**. Imaginate una caja de mudanza: en JavaScript las cajas no dicen qué tienen adentro, así que podés meter un plato donde esperabas un libro y te enterás cuando se rompe. En TypeScript cada caja tiene una etiqueta ("acá van números", "acá va texto"), y si metés algo equivocado te avisa **antes** de ejecutar.

La computadora no entiende TypeScript directamente: primero se **traduce** a JavaScript (eso es **compilar**) y después se ejecuta.

💡 Java: es muy parecido a Java en estilo (clases, tipos, interfaces).

### Node.js
Es el **motor** que hace andar el código JavaScript en una computadora o un servidor. Si JavaScript es la nafta, Node es el motor del auto. Cuando hacemos `node dist/main.js`, le decimos al motor: "arrancá este programa".

Usamos **Node 24**. Está anotado en `.node-version` para que todos (tu compu, Railway) usen la misma versión.

💡 Java: cumple el rol de la JVM.

### Compilar / `dist/`
**Compilar** es traducir el código que escribimos (TypeScript, en `src/`) a uno que el motor entiende (JavaScript). El resultado queda en la carpeta **`dist/`**. Esa carpeta no se sube a git porque se puede regenerar cuando quieras con `npm run build`.

💡 Java: `dist/` es como la carpeta `target/`.

### Decoradores (`@Algo()`)
Son **etiquetas** que se le pegan a una clase o a una función para decirle al framework qué es. Por ejemplo, `@Controller('health')` significa "esta clase atiende los pedidos que llegan a /health".

💡 Java: son las anotaciones (`@RestController`, `@Service`...).

### `async` / `await` (esperar sin trabarse)
Algunas tareas tardan, como preguntarle algo a la base de datos. Node no se queda parado esperando: es como pedir comida en un local con **un buzzer** (esos que vibran cuando tu pedido está listo). Mientras tanto atiende a otros. `await` significa "esperá a que vibre el buzzer y dame el resultado", y `async` marca una función que usa esa espera.

### ESM y CommonJS
Son **dos formas de conectar archivos** entre sí (que un archivo pueda usar código de otro). Existen dos por razones históricas, como los enchufes de dos y tres patas. Nosotros escribimos siempre `import`, y la herramienta lo adapta. Solo importa por un detalle: Nest 12 usa el enchufe nuevo (ESM) y para que los tests lo puedan usar les agregamos un "adaptador" (`--experimental-vm-modules`).

---

## 2. Las herramientas para armar el proyecto

### npm
Es el **almacén de piezas** del proyecto. En vez de escribir todo desde cero, usamos piezas que ya hizo otra gente (llamadas **paquetes** o **librerías**). npm las descarga, las guarda y además ejecuta comandos.
- `npm install` → "traeme todas las piezas que necesita el proyecto".
- `npm install algo` → "agregá esta pieza nueva".
- `npm run build` / `npm test` → "ejecutá esta tarea".

💡 Java: es Maven o Gradle.

### package.json
La **lista de compras y el manual de instrucciones** del proyecto. Dice cómo se llama, qué piezas necesita y qué comandos tiene.
- `dependencies`: piezas que la app necesita para funcionar.
- `devDependencies`: piezas que solo usamos mientras programamos (para testear, revisar el código, etc.).
- `scripts`: atajos de comandos (`npm run start:dev`, `npm test`...).

💡 Java: es el `pom.xml`.

### package-lock.json
Una **foto exacta** de las versiones de todas las piezas instaladas. Así, tu compu, GitHub y Railway instalan exactamente lo mismo, y no pasa el clásico "en mi compu andaba". Se genera solo, **se sube a git** y nunca se edita a mano.

### node_modules/
El **depósito** donde npm guarda las piezas descargadas. Pesa muchísimo y **nunca se sube a git**: cualquiera lo recrea con `npm install`.

### npx
Ejecuta una herramienta de npm sin instalarla para siempre, como alquilar una herramienta en vez de comprarla.

### Los comandos del proyecto

| Comando | Qué hace |
|---|---|
| `npm install` | Descarga las piezas (y genera el cliente de Prisma) |
| `npm run start:dev` | Levanta la API y la reinicia sola cada vez que guardás un cambio |
| `npm run build` | Compila a `dist/` |
| `npm run start:prod` | Arranca la versión compilada (la que se usa en producción) |
| `npm test` | Corre los tests unitarios |
| `npm run test:e2e` | Corre los tests de punta a punta |
| `npm run lint` | Revisa el código buscando errores y desprolijidades |
| `npm run db:migrate` | Aplica cambios a la estructura de la base (en tu compu) |
| `npm run db:seed` | Carga los usuarios de ejemplo |
| `npm run db:studio` | Abre una página web para ver la base de datos |

---

## 3. El framework

### Framework
Un **kit con estructura armada**. En vez de construir una casa ladrillo por ladrillo, te dan las paredes y los caños puestos, y vos decidís dónde va cada cosa. Te ahorra trabajo y hace que todos los proyectos se organicen parecido.

### NestJS (Nest)
El framework que usamos para la API. Organiza el código en piezas con roles claros (ver abajo). Es lo que usa Obel.

💡 Java: es el Spring Boot de Node.

### Las piezas de Nest
Siguiendo con el restaurante:
- **Controller**: el **mozo**. Recibe el pedido (`GET /roles`), se lo pasa a quien corresponde y devuelve la respuesta.
- **Service**: el **cocinero**. Tiene la lógica: qué hacer, qué validar, qué buscar en la base.
- **Módulo**: una **sección del restaurante** (la parrilla, la cafetería). Agrupa el mozo y el cocinero de un mismo tema: el módulo de roles, el de usuarios, el de health.
- **Inyección de dependencias**: el mozo no contrata al cocinero; el **gerente (Nest)** ya se lo asigna. Cada clase dice "necesito un PrismaService" y Nest se lo entrega armado.

### Nest CLI
Un programa que **genera el esqueleto del proyecto** con un comando. El esqueleto inicial se llama **scaffold**.

### Express
El **servidor web** que corre por debajo de Nest: el que efectivamente escucha en un puerto y recibe los pedidos. Nest lo usa, pero casi nunca lo tocamos.

---

## 4. Configuración

### Variables de entorno
Datos que le pasamos al programa **desde afuera**, sin escribirlos en el código: el puerto, la contraseña, dónde está la base. Así, el mismo programa funciona en tu compu y en internet, cambiando solo esos valores. Es como un control remoto universal: es el mismo aparato, pero se configura distinto en cada casa.

### .env
Un archivo de texto con esas variables (`CLAVE=valor`). Como tiene secretos, **no se sube a git**.

### .env.example
Una **copia del .env sin los secretos**, que **sí** se sube. Le avisa a quien clone el repo qué variables tiene que completar.

### Nuestras variables
- `PORT`: la "puerta" por la que la API escucha (3000 por defecto).
- `API_TOKEN`: la contraseña que hay que mandar para usar la API.
- `DATABASE_URL`: dónde está el archivo de la base de datos.

### `@nestjs/config`
La pieza de Nest que lee el `.env` y deja esos valores disponibles en toda la app.

---

## 5. Revisar y ordenar el código

### ESLint (linter)
Un **corrector ortográfico para código**. Lee el código sin ejecutarlo y subraya errores probables o malas prácticas, como "te olvidaste de esperar esta respuesta" o "esta variable no se usa".

### Prettier
Un **acomodador automático**: deja todo el código con el mismo formato (comillas, espacios, sangría). Así se lee igual sin importar quién lo escribió, y nadie discute por estilo.

### oxlint
Otro corrector, más nuevo, que trae Nest por defecto. Lo cambiamos por ESLint porque es el que conoce casi todo el mundo.

---

## 6. Tests

### Test
Un **programa que prueba otro programa**. En lugar de probar a mano cada vez, escribís "si pido /health, tiene que responder ok" y la computadora lo verifica sola en segundos.

### Jest
La herramienta que **corre los tests** y te dice cuáles pasaron y cuáles fallaron.

💡 Java: JUnit + Mockito.

### Supertest
Le permite a un test **hacer pedidos a la API** como si fuera un cliente real.

### Test unitario vs. e2e
- **Unitario**: probás **una pieza sola**, como probar el motor del auto en el taller.
- **E2E (end-to-end, "de punta a punta")**: probás **todo junto**, como salir a manejar el auto entero.

### Mock (doble)
Una pieza **falsa** que reemplaza a la verdadera durante un test, como un actor de reemplazo en un ensayo. Le decimos qué responder ("si te preguntan por el usuario 99, decí que no existe") para probar solo la pieza que nos interesa. En Jest se crean con `jest.fn()`.

### `describe` / `it` / `expect`
Las palabras con las que se escriben los tests en Jest:
- `describe('RolesService', ...)` agrupa pruebas de un mismo tema.
- `it('lanza 404 si no existe', ...)` es una prueba, y se lee como una frase.
- `expect(resultado).toBe(esperado)` es la verificación: "espero que esto sea aquello".

### `beforeEach` / `beforeAll` / `globalSetup`
Preparativos: `beforeEach` corre antes de **cada** prueba, `beforeAll` una vez antes de las de un archivo, y `globalSetup` una sola vez antes de **todos** los tests (lo usamos para armar la base de test).

### Cobertura (coverage)
Un reporte que dice **qué porcentaje del código se ejecutó** durante los tests. Sirve para encontrar partes que nadie prueba. Se ve con `npm run test:cov`.

---

## 7. Base de datos

### Base de datos
Un **archivero ordenado** donde la app guarda información para que no se pierda cuando se apaga. Adentro hay **tablas**, que son como planillas de Excel: columnas (nombre, email) y filas (cada usuario).

### SQL
El **idioma** que se usa para pedirle cosas a una base de datos: "dame todos los usuarios", "guardá este rol".

### SQLite
Una base de datos que entra **en un solo archivo** (en nuestro caso `dev.db`). No hay que instalar ni prender ningún servidor aparte: es como un cuaderno en vez de una biblioteca entera. Perfecta para un proyecto chico.

💡 Java: parecido a H2 en modo archivo.

### Prisma (ORM)
Un **traductor** entre nuestro código y la base de datos. En vez de escribir SQL a mano, escribimos `prisma.user.findMany()` ("buscame todos los usuarios") y Prisma lo traduce a SQL. Además, como sabe qué tablas y columnas hay, te avisa si pedís algo que no existe.

Prisma tiene varias partes:
- **`schema.prisma`**: el **plano de la base**. Ahí dibujamos las tablas y cómo se relacionan.
- **Prisma Client**: el código que Prisma **genera** a partir del plano, con funciones listas para usar. Se guarda en `src/generated/` y no se sube a git, porque se regenera con `npm install`.
- **Prisma Migrate**: el encargado de **aplicar los cambios del plano** a la base real.

💡 Java: Prisma cumple el rol de JPA/Hibernate, y `schema.prisma` el de las clases `@Entity`.

### Driver adapter
El **cable** que conecta Prisma con un tipo de base en particular. Para SQLite usamos `@prisma/adapter-better-sqlite3`, que usa por debajo la librería `better-sqlite3`.

### Migración
Un **registro de cambios** de la estructura de la base, como el historial de reformas de una casa: "1) se construyeron las tablas de roles y usuarios; 2) se agregó tal columna". Cada migración es un archivo SQL guardado en `prisma/migrations/`. Así, cualquier base (tu compu, Railway) se puede llevar al mismo estado aplicando las reformas en orden.

💡 Java: es lo que hacen Flyway o Liquibase.

### Seed (semilla)
Un script que **carga datos iniciales** en la base. En nuestro caso, los 5 usuarios precargados que pide la consigna. Es como dejar la heladera con lo básico antes de mudarte.

### Relación muchos a muchos
Un usuario puede tener **muchos** roles, y un rol puede estar en **muchos** usuarios. Para anotarlo se usa una **tabla intermedia** (`UserRole`), donde cada fila dice "el usuario X tiene el rol Y". Es como la lista de inscriptos de un club: ni la ficha del socio ni la de la actividad, sino la planilla que une las dos.

### Clave primaria / única
- **Clave primaria (`@id`)**: el número de documento de cada fila. No se repite nunca.
- **Única (`@unique`)**: un dato que no puede repetirse, como el email de un usuario o el nombre de un rol.

---

## 8. Cosas de la API

### Endpoint
Una "ventanilla" de la API: un verbo + una dirección, como `GET /roles`.

### Verbos HTTP
- `GET`: leer ("mostrame").
- `POST`: crear ("agregá").
- `PATCH`: modificar una parte ("cambiá esto").
- `DELETE`: borrar ("sacá").

### Códigos de respuesta
Números que indican cómo salió el pedido:
- `200` todo bien · `201` creado · `204` hecho, sin nada que mostrar.
- `400` pediste mal (faltan datos o están mal) · `401` no tenés permiso (falta la contraseña) · `404` no existe · `409` conflicto (ya existe, está repetido).

### Healthcheck (`/health`)
Una ventanilla que solo responde "estoy vivo". Railway la usa para saber si la app arrancó bien.

### Token / Bearer
El token es una **contraseña** que se manda en cada pedido, en el encabezado `Authorization: Bearer <token>`. Es como mostrar la pulsera en un recital para entrar.

### Header (encabezado)
Datos extra que viajan junto con cada pedido, aparte del contenido. Es como lo que se escribe en el sobre de una carta (remitente, destinatario) y no adentro. El token va en el header `Authorization`.

### Guard
En Nest, el **patovica** de la puerta: se ejecuta antes del controller y decide si el pedido pasa o no. El nuestro (`ApiTokenGuard`) revisa el token.

💡 Java: cumple el rol de un filtro de Spring Security.

### Guard global y `@Public()`
Un guard **global** protege todas las rutas de entrada. `@Public()` es una etiqueta que le dice al patovica "a este dejalo pasar". La usamos en `/health`.

### 401 vs. 403
`401` es "no sé quién sos" (falta la credencial o está mal). `403` es "sé quién sos, pero no tenés permiso para esto".

### Fail fast
"Fallar rápido": si falta algo imprescindible (como `API_TOKEN`), es mejor que la app no arranque y avise claro, a que arranque andando mal.

### Timing attack
Un ataque que adivina un secreto **midiendo cuánto tarda** el servidor en responder. Se evita comparando en "tiempo constante" (`timingSafeEqual`), es decir, tardando siempre lo mismo.

### JWT
Un tipo de token más avanzado, que trae datos adentro (quién sos, hasta cuándo vale) y está firmado para que no se pueda falsificar. Es lo que usaría un sistema con login real. Nosotros no lo usamos porque la consigna pide un token fijo.

### Swagger / OpenAPI
Una **página web con el menú de la API**: lista cada ventanilla, qué datos pide, qué devuelve y qué errores puede dar, y tiene un botón para probarla en el momento. Está en `/docs`.
- **OpenAPI** es el formato estándar (un JSON) que describe la API. Está en `/docs-json`.
- **Swagger UI** es la página que dibuja ese JSON de forma linda e interactiva.
- **`@nestjs/swagger`** es la pieza de Nest que arma el JSON leyendo las etiquetas `@Api...` del código.

### Authorize / Try it out
Botones de Swagger UI. **Authorize** guarda el token para que se mande en cada prueba. **Try it out** habilita completar los datos de un endpoint y ejecutarlo de verdad.

### DTO de respuesta
Una clase que describe **cómo se ve lo que devuelve** la API (por ejemplo, `RoleDto`). Hace falta porque Swagger solo puede dibujar clases con etiquetas, no los tipos de TypeScript.

### DTO
El **formulario** que define qué datos tiene que mandar el cliente, como un formulario con casilleros obligatorios y opcionales.

### PATCH vs. PUT
Las dos sirven para modificar. `PUT` es "reemplazá todo" (mandás el objeto completo) y `PATCH` es "cambiá solo esto" (mandás únicamente lo que cambia). Usamos `PATCH`.

### Pipe (`ParseIntPipe`)
Un **filtro** por el que pasan los datos antes de llegar al controller. `ParseIntPipe` toma el id de la URL (que llega como texto, `"1"`) y lo convierte en número (`1`). Si no puede, por ejemplo con `"abc"`, rechaza el pedido con un `400`.

### Excepciones (`NotFoundException`)
Una forma de **cortar** lo que se está haciendo y avisar que algo salió mal. Si el service lanza `NotFoundException`, Nest arma solo la respuesta `404` con el mensaje. Hay una por cada error común: `BadRequestException` (400), `UnauthorizedException` (401), `ConflictException` (409).

### `PartialType`
Una función que **copia un formulario (DTO) y marca todos sus campos como opcionales**. La usamos para que el formulario de editar salga del de crear, sin repetir código. Viene de `@nestjs/mapped-types`.

### Sub-recurso
Un recurso que "vive adentro" de otro. Los roles de un usuario se piden en `/users/1/roles`, como "los cajones del escritorio 1". La URL se lee como una frase.

### Exportar e importar módulos
Cuando una sección necesita una pieza de otra, la sección dueña la **exporta** ("la presto") y la otra la **importa** ("la uso"). Así `UsersModule` usa el `RolesService` sin copiar su código.

### class-validator
El que **revisa el formulario**. A cada campo del DTO se le pegan etiquetas con reglas (`@IsNotEmpty()` "obligatorio", `@IsString()` "tiene que ser texto", `@MaxLength(50)` "hasta 50 letras"). Si alguna no se cumple, el pedido se rechaza con un `400`.

💡 Java: es Bean Validation (`@NotBlank`, `@Size`).

### class-transformer
Convierte el JSON que llega (texto plano) en un objeto de la clase DTO, y permite **transformar** valores en el camino. Lo usamos para sacar los espacios de los costados (`@Transform(trim)`).

### ValidationPipe
El **portero** que usa class-validator para revisar cada formulario antes de que llegue al controller. Lo configuramos para que rechace los campos que no existen en el DTO.

### Exception filter (filtro de errores)
Una pieza que **atrapa los errores** antes de que salgan al cliente y les da **siempre el mismo formato** (`statusCode`, `error`, `message`, `path`, `timestamp`). Es como un formulario de reclamo estándar.

💡 Java: es un `@ControllerAdvice` con `@ExceptionHandler`.

### Códigos de error de Prisma
Prisma identifica cada tipo de error con un código. Los dos que traducimos son `P2002` ("ese valor ya existe" → `409`) y `P2025` ("no encontré el registro" → `404`).

### Condición de carrera
Cuando dos pedidos llegan **al mismo tiempo** y los dos pasan un chequeo que, si fueran de a uno, solo pasaría el primero. Es como dos personas que ven la última silla libre y se sientan a la vez. La base de datos actúa de árbitro, y nuestro filtro convierte su rechazo en un `409`.
---

## 9. Publicar la app (deploy)

### Deploy
**Publicar** la app en internet, para que cualquiera la pueda usar desde una URL.

### Railway
El servicio donde la vamos a publicar. Le conectás el repo de GitHub y Railway la compila y la deja andando sola.

### Volumen
Un **disco que no se borra**. En Railway, cada vez que publicás una versión nueva arrancás con una compu limpia. Sin un volumen, el archivo de SQLite (con todos los datos) se perdería en cada publicación.

### `0.0.0.0`
Quiere decir "atendé pedidos que vengan de cualquier lado". Si la app atendiera solo pedidos de adentro de la misma compu (`localhost`), desde internet nadie podría entrar.

### Docker
Una **vianda** para apps: adentro va la app con todo lo que necesita (la versión justa de Node, las librerías), y funciona igual donde la abras.
- **Dockerfile**: la **receta** para armar la vianda.
- **Imagen**: la vianda armada y cerrada, lista para llevar.
- **Contenedor**: la vianda abierta y funcionando, o sea la app corriendo.
- **Multi-stage (varias etapas)**: cocinar en una cocina llena de herramientas y servir en un plato limpio, sin las ollas. La imagen final lleva solo lo necesario para correr.
- **`.dockerignore`**: lo que no se mete en la vianda (como el `.gitignore`).

### Podman
Un programa equivalente a Docker (usa los mismos comandos y las mismas recetas). Es el que viene en Fedora.

### Señal de apagado (SIGTERM)
El aviso de "apagate" que le mandan Docker o Railway a la app antes de cerrarla. Si la app lo escucha (`enableShutdownHooks`), cierra prolijo. Si no, a los segundos la apagan a la fuerza.

### GitHub Actions (CI)
Un **robot** que vive en GitHub: cada vez que subís código, corre solo el corrector, el build y los tests, y te muestra ✅ o ❌ en el commit. CI significa *integración continua*. La receta del robot está en `.github/workflows/ci.yml`.

### `npm ci`
Igual que `npm install`, pero **estricto**: instala exactamente lo que dice `package-lock.json`, sin cambiar nada. Es el que se usa en servidores y en CI. Con `--omit=dev` instala solo las dependencias de producción.
---

## 10. Qué es cada archivo del proyecto

| Archivo / carpeta | Qué es |
|---|---|
| `package.json` | La lista de piezas y comandos |
| `package-lock.json` | La foto exacta de las versiones |
| `tsconfig.json` | Las reglas de traducción de TypeScript a JavaScript |
| `tsconfig.build.json` | Las mismas reglas, pero para la versión final (sin tests) |
| `nest-cli.json` | Configuración de la herramienta de Nest |
| `jest.config.ts` | Configuración de los tests unitarios |
| `test/jest-e2e.json` | Configuración de los tests de punta a punta |
| `eslint.config.mjs` | Las reglas del corrector |
| `.prettierrc` | Las reglas del acomodador |
| `.env` / `.env.example` | Las variables (con secretos / plantilla sin secretos) |
| `.gitignore` | Lista de lo que **no** se sube a git |
| `.gitattributes` | Hace que los saltos de línea sean iguales en Windows y Linux |
| `.node-version` | Qué versión de Node usar |
| `prisma/schema.prisma` | El plano de la base de datos |
| `prisma/migrations/` | El historial de cambios de la base |
| `prisma/seed.ts` | El script que carga los usuarios iniciales |
| `prisma.config.ts` | Configuración de la herramienta de Prisma |
| `dev.db` | El archivo de la base SQLite en tu compu (no se sube) |
| `src/main.ts` | El botón de encendido de la app |
| `src/app.module.ts` | El módulo principal, que junta todos los demás |
| `src/health/` | El módulo de "estoy vivo" |
| `src/prisma/` | El módulo que conecta la app con la base |
| `src/generated/` | El código que genera Prisma (no se sube) |
| `dist/` | La app compilada (no se sube) |
