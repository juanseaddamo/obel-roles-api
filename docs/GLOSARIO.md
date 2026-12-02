# Glosario: el ecosistema Node explicado desde Java

Cada término que usamos en el proyecto, explicado desde cero y con su equivalente en el mundo Java / Spring. Si en algún paso aparece una palabra que no está acá, se agrega.

---

## 1. El mapa general

| Mundo Node (este proyecto) | Mundo Java | En una frase |
|---|---|---|
| **Node.js** | JVM (la máquina virtual de Java) | El programa que ejecuta el código |
| **JavaScript** | Java (el lenguaje) | El lenguaje que entiende Node |
| **TypeScript** | Java con tipos (lo que te da el compilador) | JavaScript con tipos; se compila a JavaScript |
| **npm** | Maven / Gradle | Descarga librerías y corre tareas |
| **package.json** | `pom.xml` / `build.gradle` | Lista de dependencias y comandos del proyecto |
| **package-lock.json** | No hay equivalente exacto (sería un pom con *todas* las versiones congeladas) | Fija las versiones exactas de todo lo instalado |
| **node_modules/** | `~/.m2/repository` (pero dentro del proyecto) | Carpeta donde se descargan las librerías |
| **npmjs.com** | Maven Central | Repositorio público de librerías |
| **NestJS** | Spring Boot | El framework para armar la API |
| **Express** | Tomcat / Servlet API | El servidor HTTP que Nest usa por debajo |
| **Jest** | JUnit + Mockito | Framework de tests |
| **Supertest** | MockMvc / RestAssured | Hacer requests HTTP en los tests |
| **ESLint** | Checkstyle / SonarLint / PMD | Detecta errores y malas prácticas en el código |
| **Prettier** | El "Reformat Code" de IntelliJ, pero automático y con reglas fijas | Formatea el código |
| **Prisma** | Spring Data JPA + Hibernate | Acceso a base de datos (ORM) |
| **SQLite** | H2 en modo archivo | Base de datos que es un solo archivo, sin servidor |
| **.env** | `application.properties` (los valores de *este* entorno) | Variables de configuración |
| **dist/** | `target/` | Carpeta con el código compilado |

---

## 2. Lenguaje y runtime

### Node.js
Es un programa que **ejecuta JavaScript fuera del navegador**. Cumple el mismo rol que la JVM: vos escribís código, y Node lo corre. Cuando hacés `node dist/main.js` es como hacer `java -jar app.jar`.

Usamos **Node 24**. La versión está fijada en `.node-version` y en el campo `engines` de `package.json`, como cuando en Maven fijás `<java.version>21</java.version>`.

### JavaScript
El lenguaje que entiende Node. Es dinámico: las variables no tienen tipo fijo, así que muchos errores aparecen recién al ejecutar.

### TypeScript (TS)
Es **JavaScript + tipos**. Escribís clases, interfaces, tipos y genéricos, muy parecido a Java, y el compilador (`tsc`) te avisa los errores antes de correr. Después lo **traduce a JavaScript**, que es lo que realmente ejecuta Node.

| TypeScript | Java |
|---|---|
| `.ts` | `.java` |
| `tsc` (el compilador) | `javac` |
| `.js` generado en `dist/` | `.class` en `target/` |
| `tsconfig.json` | Opciones del compilador en el `pom.xml` |
| `interface`, `class`, `private`, genéricos `<T>` | Igual que en Java |
| `string`, `number`, `boolean` | `String`, `int`/`double`, `boolean` |
| `foo?: string` (opcional) | Un campo que puede ser `null` / `Optional<String>` |

Una diferencia importante: en TypeScript los tipos **desaparecen al compilar**. En runtime no existen (no hay reflection de tipos como en Java). Por eso Nest usa **decoradores** para guardar esa información.

### Decoradores (`@Algo()`)
Son el equivalente de las **anotaciones** de Java. `@Controller('health')` en Nest es como `@RestController @RequestMapping("/health")` en Spring. Se escriben igual, con `@`, pero en TS llevan paréntesis porque en realidad son funciones.

### `async` / `await` y Promesas
Node corre en **un solo hilo** y no se bloquea esperando cosas lentas (la base de datos, la red). En vez de eso, esas operaciones devuelven una **Promise**: una "promesa" de que el resultado va a llegar después.
- `Promise<User>` es parecido a `CompletableFuture<User>` en Java.
- `await` significa "esperá a que esto termine y dame el resultado", pero sin bloquear el hilo.
- Una función que usa `await` se marca como `async`.

```ts
async function findUser(id: number): Promise<User> {
  const user = await prisma.user.findUnique({ where: { id } }); // no bloquea
  return user;
}
```

### ESM y CommonJS (sistemas de módulos)
Son dos formas de **importar código de otro archivo** en JavaScript (como los `import` de Java, pero con dos estándares distintos por razones históricas).
- **CommonJS (CJS)**: el sistema viejo de Node (`require(...)`). Sigue siendo el más compatible.
- **ESM (ES Modules)**: el estándar moderno (`import ... from ...`).

En nuestro código **siempre escribimos `import`**. TypeScript lo compila a CommonJS porque así configuramos el proyecto. ¿Por qué importa? Porque **Nest 12 viene empaquetado como ESM** y Jest, en un proyecto CommonJS, necesita un flag extra (`--experimental-vm-modules`) para poder cargarlo. Es un detalle de configuración; no cambia nada de cómo escribimos el código.

---

## 3. Herramientas de build y dependencias

### npm (Node Package Manager)
Es **Maven**. Hace tres cosas:
1. **Instala dependencias**: `npm install` es como `mvn dependency:resolve`. Lee `package.json` y descarga todo en `node_modules/`.
2. **Agrega dependencias**: `npm install @nestjs/config` es como sumar un `<dependency>` al pom y descargarla.
3. **Corre comandos (scripts)**: `npm run build`, `npm test`. Son como los goals de Maven (`mvn package`, `mvn test`).

### package.json
Es el **`pom.xml`** del proyecto. Tiene:
- `name`, `version`, `description`: como `<artifactId>`, `<version>`, `<description>`.
- `dependencies`: librerías que la app necesita en producción (como `<scope>compile</scope>`).
- `devDependencies`: librerías que solo se usan para desarrollar o testear (como `<scope>test</scope>` o plugins de build). Ej: Jest, ESLint, TypeScript.
- `scripts`: los comandos del proyecto (ver tabla abajo).
- `engines`: la versión de Node requerida.

Las versiones se escriben como `^12.0.1`. El `^` significa "acepto cualquier 12.x.x igual o más nueva", similar a un rango de versión en Maven.

### package-lock.json
Archivo **generado automáticamente** que anota la versión **exacta** de cada librería instalada, incluidas las dependencias de las dependencias. Garantiza que en tu compu, en GitHub Actions y en Railway se instale exactamente lo mismo. **Se commitea siempre** y no se edita a mano.

### node_modules/
La carpeta donde npm descarga las librerías. Es como el `~/.m2`, pero **dentro de cada proyecto**. Pesa mucho, **nunca se commitea** (está en `.gitignore`) y se regenera con `npm install`.

### npx
Ejecuta una herramienta de npm sin instalarla globalmente. `npx @nestjs/cli new` es como usar el Spring Initializr desde la terminal.

### Scripts del proyecto

| Comando | Qué hace | Equivalente Java |
|---|---|---|
| `npm install` | Descarga dependencias | `mvn dependency:resolve` |
| `npm run build` | Compila TS a JS en `dist/` | `mvn compile` / `package` |
| `npm run start:dev` | Levanta la API y la reinicia al guardar cambios | Spring Boot DevTools |
| `npm run start:prod` | Corre lo compilado (`node dist/main`) | `java -jar target/app.jar` |
| `npm test` | Tests unitarios | `mvn test` |
| `npm run test:e2e` | Tests end-to-end | `mvn verify` con tests de integración |
| `npm run lint` | Revisa estilo y errores | `mvn checkstyle:check` |
| `npm run format` | Formatea el código | Reformat Code de IntelliJ |

---

## 4. Framework

### NestJS
Es **el Spring Boot de Node**. Está muy inspirado en Spring: módulos, inyección de dependencias, controllers, services y decoradores. Te da estructura y convenciones, en lugar de que armes todo a mano. Además es el stack que usa Obel. La comparación detallada está en [`CONCEPTOS-NEST.md`](CONCEPTOS-NEST.md).

### Nest CLI (`@nestjs/cli`)
Herramienta de línea de comandos que **genera el proyecto** y archivos sueltos (módulos, controllers, services). Es como Spring Initializr más los generadores de código de IntelliJ. También compila (`nest build`) y levanta la app (`nest start`).

### Express
El **servidor HTTP** que corre debajo de Nest. Nest lo usa, igual que Spring Boot usa Tomcat embebido. Casi nunca lo tocamos directo.

### Scaffold / boilerplate
El "esqueleto" inicial que genera el CLI: archivos base, configuración y un ejemplo. Es lo mismo que te da Spring Initializr al descargar el zip.

### Módulo, Controller, Service, Provider
Ver [`CONCEPTOS-NEST.md`](CONCEPTOS-NEST.md). En corto: **módulo** ≈ `@Configuration`, **controller** ≈ `@RestController`, **service/provider** ≈ `@Service`/`@Component`.

### `@nestjs/config`
Librería oficial de Nest para leer configuración del archivo `.env`. Equivale al soporte de `application.properties` + `@Value` de Spring.

---

## 5. Configuración

### Variables de entorno
Valores que se le pasan al programa **desde afuera**, sin estar en el código: el puerto, el token, la URL de la base. En Java las leés con `System.getenv("PORT")`; en Node, con `process.env.PORT`. Así el mismo código corre en tu compu y en producción con distinta configuración.

### .env
Archivo de texto con variables `CLAVE=valor`, que se cargan al arrancar. Es como tu `application.properties` local. **No se commitea**, porque puede tener secretos.

### .env.example
Una **copia del `.env` sin secretos**, que **sí** se commitea. Le dice a cualquiera que clone el repo qué variables necesita. Se usa así: `cp .env.example .env` y después se completan los valores.

### Variables de este proyecto
- `PORT`: puerto HTTP (por defecto 3000, como el 8080 de Spring).
- `API_TOKEN`: el token secreto que la API va a exigir en el header `Authorization`.
- `DATABASE_URL`: dónde está el archivo de SQLite (llega en el paso 2).

---

## 6. Calidad de código

### Linter / ESLint
Un **linter** lee tu código sin ejecutarlo y marca errores probables y malas prácticas (una promesa que no esperaste, una variable sin usar). **ESLint** es el linter estándar de JavaScript/TypeScript, como **Checkstyle o SonarLint** en Java. Se configura en `eslint.config.mjs`.

### Prettier
**Formateador automático**: comillas, indentación, comas, largo de línea. Elimina las discusiones de estilo: el código queda igual sin importar quién lo escriba. Se configura en `.prettierrc` (usamos comillas simples y coma final). Está integrado en ESLint, así que `npm run lint` también avisa si algo está mal formateado.

### oxlint
Otro linter, más nuevo y rápido, que el CLI de Nest 12 trae por defecto. Lo **reemplazamos por ESLint** porque es el estándar que conocen casi todos los equipos.

---

## 7. Tests

### Jest
El framework de tests más usado en Node. Cumple el rol de **JUnit + Mockito juntos**: corre los tests, tiene aserciones (`expect(x).toBe(y)`, como `assertEquals`) y permite crear mocks.

| Jest | JUnit |
|---|---|
| `describe('...', () => { })` | Una clase de test |
| `it('...', () => { })` / `test(...)` | Un método `@Test` |
| `beforeEach` / `beforeAll` | `@BeforeEach` / `@BeforeAll` |
| `expect(a).toBe(b)` | `assertEquals(b, a)` |
| `jest.fn()` | `Mockito.mock(...)` |

Los archivos de test terminan en `.spec.ts` (unitarios, al lado del código) o `.e2e-spec.ts` (end-to-end, en `test/`).

### ts-jest
Plugin que le permite a Jest correr archivos TypeScript directamente, sin compilarlos antes.

### Supertest
Librería para **hacer requests HTTP a la app dentro de un test**: `request(app).get('/health').expect(200)`. Equivale a **MockMvc** o **RestAssured**.

### Test unitario vs. e2e
- **Unitario**: prueba una clase aislada (ej: un service, con sus dependencias mockeadas). Rápido.
- **E2E (end-to-end)**: levanta la app completa y le pega por HTTP, como lo haría un cliente real. Equivale a un `@SpringBootTest` con MockMvc.

---

## 8. Base de datos (paso 2)

### SQLite
Una base de datos SQL completa que vive en **un solo archivo** (ej: `dev.db`), sin servidor que instalar. Es como **H2 en modo archivo**. Ideal para un challenge: persistencia real con cero infraestructura.

### Prisma
El **ORM** que vamos a usar, como **JPA + Hibernate**. Tiene tres partes:
- **`schema.prisma`**: donde definís las tablas (modelos). Es como tus clases `@Entity`, pero en un archivo propio.
- **Prisma Client**: código generado a partir del schema, con métodos tipados (`prisma.role.findMany()`). Es como un `JpaRepository` ya armado para cada entidad.
- **Prisma Migrate**: genera y aplica los scripts SQL de cambios de esquema. Es como **Flyway o Liquibase**.

### Migración
Un script SQL versionado que lleva la base de un estado al siguiente (crear tabla, agregar columna). Igual que en Flyway.

### Seed
Script que **carga datos iniciales** en la base (los usuarios precargados que pide la consigna). Es como un `data.sql` o un `CommandLineRunner` que inserta datos al arrancar.

---

## 9. HTTP y API

### API REST
API que expone **recursos** (roles, usuarios) mediante URLs y verbos HTTP: `GET` leer, `POST` crear, `PATCH` modificar parcialmente, `DELETE` borrar.

### Endpoint
Una combinación de verbo + ruta, por ejemplo `GET /roles`. En Spring es un método con `@GetMapping`.

### Healthcheck (`/health`)
Endpoint que solo responde "estoy vivo". Lo usan las plataformas como Railway para saber si la app arrancó bien. Es como el `/actuator/health` de Spring Boot Actuator.

### Códigos de estado
`200` OK · `201` creado · `204` sin contenido · `400` request inválido · `401` no autenticado · `404` no existe · `409` conflicto (duplicado).

### Bearer token
Forma de autenticarse mandando el header `Authorization: Bearer <token>`. La API compara ese token con `API_TOKEN`.

### Swagger / OpenAPI
**OpenAPI** es un formato estándar para describir una API. **Swagger UI** es la página web que lo muestra y permite probar los endpoints desde el navegador. En Nest se genera con `@nestjs/swagger`, igual que **springdoc-openapi** en Spring.

### DTO (Data Transfer Object)
Clase que define la forma de los datos que entran o salen de un endpoint. Igual que en Java.

### class-validator / class-transformer
Librerías para validar DTOs con decoradores: `@IsString()`, `@IsNotEmpty()`. Son el equivalente de **Bean Validation** (`@NotBlank`, `@Size`). class-transformer convierte el JSON que llega en una instancia de la clase DTO, como hace Jackson.

---

## 10. Deploy e infraestructura

### Railway
Plataforma en la nube donde vamos a publicar la API (un *PaaS*, como Heroku). Conectás el repo de GitHub y Railway compila y levanta la app sola.

### Volumen
Un **disco persistente** que se monta en el contenedor. Hace falta porque en Railway el disco del contenedor se borra en cada deploy: sin un volumen, el archivo de SQLite (y todos los datos) se perdería.

### Docker / Dockerfile (paso 9)
Docker empaqueta la app con todo lo que necesita (Node, dependencias) en una **imagen** que corre igual en cualquier lado. El `Dockerfile` es la receta para construir esa imagen.

### GitHub Actions / CI (paso 9)
**CI (Integración Continua)**: cada vez que pusheás, GitHub corre automáticamente lint, build y tests, como un Jenkins integrado en GitHub.

### `0.0.0.0`
Dirección que significa "aceptar conexiones desde cualquier red". Si la app escuchara solo en `localhost`, Railway no podría llegar a ella desde afuera del contenedor.

---

## 11. Archivos del proyecto: qué es cada uno

| Archivo | Qué es | Equivalente Java |
|---|---|---|
| `package.json` | Dependencias y scripts | `pom.xml` |
| `package-lock.json` | Versiones exactas congeladas | (no hay) |
| `tsconfig.json` | Opciones del compilador TypeScript | Config de `maven-compiler-plugin` |
| `tsconfig.build.json` | Variante para compilar a producción, sin los tests | Excluir `src/test` del jar |
| `nest-cli.json` | Configuración del CLI de Nest | — |
| `jest.config.ts` | Configuración de los tests unitarios | Config de `maven-surefire-plugin` |
| `test/jest-e2e.json` | Configuración de los tests e2e | Config de `maven-failsafe-plugin` |
| `eslint.config.mjs` | Reglas del linter | `checkstyle.xml` |
| `.prettierrc` | Reglas de formato | Code style de IntelliJ exportado |
| `.env` / `.env.example` | Configuración local / plantilla | `application.properties` |
| `.gitignore` | Qué no subir a git | Igual |
| `.gitattributes` | Normaliza los saltos de línea entre Windows y Linux | Igual |
| `.node-version` | Versión de Node a usar | `.java-version` / `.sdkmanrc` |
| `src/main.ts` | Punto de entrada | Clase con `public static void main` y `@SpringBootApplication` |
| `src/app.module.ts` | Módulo raíz | La configuración principal de Spring |
| `src/health/` | Módulo del healthcheck | Un paquete `health` con su controller |
| `dist/` | Código compilado (no se commitea) | `target/` |
