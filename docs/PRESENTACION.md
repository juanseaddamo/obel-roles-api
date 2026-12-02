# Guion de presentación

Para tener a mano durante la entrevista: **qué mostrar**, **qué decir** y **qué requisito de la consigna cubre** cada momento. Dura unos 15 a 20 minutos, más las preguntas.

> 💬 = qué decir (en tus palabras, no hace falta leerlo).
> 👉 = qué mostrar en pantalla.
> ✅ = requisito de la consigna que queda cubierto.

---

## Antes de empezar (checklist)

- [ ] Abrí `https://obel-roles-api-production.up.railway.app/health` para "despertar" la app y confirmar que responde.
- [ ] Tené el **token de producción** copiado (no lo muestres en pantalla si compartís, o mostralo y después rotalo).
- [ ] Pestañas abiertas:
  1. El repo en GitHub (README).
  2. Swagger de producción: `.../docs`.
  3. GitHub → pestaña **Actions** (la ejecución en verde).
  4. VS Code con el proyecto.
  5. Una terminal en la carpeta del proyecto.
- [ ] En la terminal, corré una vez `npm test` y `npm run test:e2e` para que estén "calentitos".
- [ ] Opcional: en Swagger de producción, borrá o anotá los roles de prueba para arrancar la demo prolija.

---

## 1. Introducción (1 minuto)

💬 "Hice una API REST para gestionar roles y asignarlos a usuarios. Está hecha con **NestJS y TypeScript**, guarda los datos en **SQLite con Prisma**, está documentada con **Swagger**, tiene **41 tests automáticos** y está **publicada en Railway**. Les muestro primero el repo, después la API funcionando y al final el código."

👉 El README en GitHub. Señalá el cartel verde de **CI** y la sección **Producción**.
👉 (Opcional) Abrí la URL base de producción: responde un JSON con el nombre, la versión y los links a `/docs` y `/health`.

✅ Entregables: repositorio en GitHub, README con instrucciones, variables de entorno y link a producción.

---

## 2. El README (2 minutos)

👉 Bajá por el README despacio.

💬 "En el README está todo para entender y correr el proyecto:"
- "Los **links de producción**: la API, Swagger y el healthcheck."
- "Qué hace y el **stack**."
- "La **tabla de endpoints** con sus respuestas y errores posibles, y el **formato único de error**."
- "**Cómo correrlo** en local en 5 comandos, o con **Docker** en uno."
- "Las **variables de entorno**: solo dos obligatorias, `API_TOKEN` y `DATABASE_URL`."
- "Ejemplos con **curl**, cómo correr los **tests** y las **decisiones de diseño**."

✅ Claridad en la documentación.

---

## 3. Demo en vivo con Swagger (6 a 8 minutos)

👉 Abrí Swagger de producción (`.../docs`).

💬 "Esto es Swagger, la documentación interactiva. No la escribí a mano: Nest la genera leyendo anotaciones del código, así que siempre está sincronizada con lo que la API hace de verdad. Está agrupada en Health, Roles y Users, y cada endpoint muestra qué recibe, qué devuelve y **todos sus errores con ejemplos**."

✅ Swagger obligatorio, accesible en producción en `/docs`.

### 3.1 Autenticación (401)
👉 Sin autorizar, abrí `GET /users` → **Try it out** → **Execute**. Se ve el `401`.

💬 "Todos los endpoints están protegidos con un token. Sin token, la respuesta es `401` con un mensaje claro. El único público es `/health`, que Railway usa para saber si la app está viva, y la propia documentación."

👉 **Authorize** → pegá el token → **Authorize** → **Close**. Repetí `GET /users` → `200` con los 5 usuarios.

💬 "El token se lee de una variable de entorno, `API_TOKEN`. La validación la hace un **guard global**: eso significa que cualquier endpoint nuevo nace protegido, no me puedo olvidar de ninguno."

✅ Autenticación simplificada: middleware/guard que valida el header `Authorization` contra un token por variable de entorno.
✅ Usuarios precargados.

### 3.2 Crear un rol (201) y sus errores (400, 409)
👉 `POST /roles` → Try it out → mandá:
```json
{ "name": "Admin", "description": "Acceso total", "type": "system", "scope": "global" }
```
Se ve el `201` con el rol creado. **Anotá el `id`.**

💬 "`name` es obligatorio; `description`, `type` y `scope` son opcionales, como pide la consigna."

👉 Mandá `{}` → `400` "name es obligatorio".
👉 Mandá `{ "name": "Admin" }` otra vez → `409` "Ya existe un rol con el nombre Admin".
👉 (Opcional) Mandá `{ "name": "X", "foo": 1 }` → `400` "El campo foo no está permitido".

💬 "Las validaciones devuelven `400` con un mensaje por campo. El nombre es único, así que repetirlo da `409`. Y la API rechaza campos que no conoce, para que nadie cuele datos."

✅ Crear un role (name obligatorio; description, type y scope opcionales).
✅ Validaciones básicas y manejo de errores HTTP.

### 3.3 Listar, obtener y editar
👉 `GET /roles` → la lista.
👉 `GET /roles/{id}` con el id → `200`. Con `99` → `404`.
👉 `PATCH /roles/{id}` con `{ "description": "Acceso total al sistema" }` → `200`, solo cambió la descripción.

💬 "Usé `PATCH` porque se manda solo lo que cambia. Y fijense que **todos los errores tienen el mismo formato**: código, tipo, mensaje, ruta y hora."

✅ Editar un role. Listar roles. Obtener role por id (opcional, hecho).

### 3.4 Asignaciones
👉 `POST /users/1/roles/{id}` → `201`, devuelve los roles del usuario.
👉 Repetilo → `409` "El usuario 1 ya tiene asignado el rol…".
👉 `POST /users/999/roles/{id}` → `404` (usuario inexistente).
👉 `GET /users/1/roles` → la lista con el rol.
👉 `DELETE /users/1/roles/{id}` → `204`.
👉 `GET /users/1/roles` → lista vacía.

💬 "Para asignar, la API verifica en orden: que exista el usuario, que exista el rol y que no lo tenga ya. Cada caso da su error. Además, la base tiene una **clave compuesta** usuario+rol que hace imposible duplicar una asignación, incluso si llegan dos pedidos al mismo tiempo."

✅ Asignar un role a un usuario. Eliminar la asignación. Listar roles de un usuario (opcional, hecho).

---

## 4. El código (4 minutos)

👉 VS Code, carpeta `src/`.

💬 "El código está organizado por **módulos**, uno por funcionalidad: `roles`, `users`, `auth`, `health` y `prisma`. Cada módulo tiene su **controller**, que recibe el pedido HTTP, y su **service**, que tiene la lógica."

👉 Mostrá en orden (un minuto cada uno, sin leer todo):

1. **`prisma/schema.prisma`**
   💬 "El modelo de datos: `Role`, `User` y la tabla intermedia `UserRole` con clave compuesta. Las migraciones están versionadas en `prisma/migrations`, y los 5 usuarios se cargan con un seed."

2. **`src/roles/dto/create-role.dto.ts`**
   💬 "El DTO define qué se puede mandar. Las anotaciones de class-validator son las reglas (obligatorio, texto, largo máximo) y las de Swagger son la documentación. Un dato curioso: las reglas se evalúan de abajo hacia arriba."

3. **`src/users/users.service.ts`** → método `assignRole`
   💬 "Acá está la lógica de asignar: los tres chequeos en orden y después la escritura. El service de usuarios reutiliza el de roles para saber si un rol existe, así esa regla está en un solo lugar."

4. **`src/auth/api-token.guard.ts`**
   💬 "El guard: lee el header, valida el formato `Bearer` y compara el token **en tiempo constante**, para que no se pueda adivinar midiendo cuánto tarda la respuesta. Si falta `API_TOKEN`, la app ni siquiera arranca."

5. **`src/common/filters/http-exception.filter.ts`**
   💬 "El filtro global de errores: da el mismo formato a todo, traduce errores de la base a `409` o `404`, y los errores inesperados devuelven un `500` genérico sin detalles internos."

✅ Código ordenado.

---

## 5. Tests (2 minutos)

👉 Terminal: `npm test` y después `npm run test:e2e`.

💬 "Hay **23 tests unitarios** y **18 end-to-end**."
- "Los **unitarios** prueban cada pieza sola (services, guard y filtro) reemplazando la base por *mocks*."
- "Los **e2e** levantan la app entera con una **base de test aparte**, que se recrea en cada corrida, y recorren el flujo completo con Supertest: el `401`, crear, validar, asignar, quitar y los errores."

👉 GitHub → **Actions** → la ejecución en verde.

💬 "Y con **GitHub Actions**, en cada push se corren automáticamente el linter, el build, todos los tests y el build de la imagen Docker."

✅ Al menos 2 tests.

---

## 6. Deploy (2 minutos)

👉 VS Code: `Dockerfile`, `docker-entrypoint.sh` y `railway.json`. Si podés, el dashboard de Railway.

💬 "Está en **Railway**, construido desde el **Dockerfile** del repo. La imagen tiene dos etapas: una compila y la otra lleva solo lo necesario para producción."
💬 "Al arrancar, el contenedor **aplica las migraciones**, **carga los usuarios** (sin duplicarlos) y levanta la API. Railway verifica `/health` antes de dar por buena una versión nueva."
💬 "Como SQLite es un archivo, lo guardo en un **volumen persistente** montado en `/data`: así los datos sobreviven a los deploys. Lo probé creando datos, haciendo redeploy y verificando que seguían ahí."

✅ Deploy real funcionando, con API y Swagger accesibles públicamente.

---

## 7. Cierre (1 minuto)

💬 "En resumen: están todos los puntos de la consigna, incluidos los opcionales, más algunos extras: `GET /users`, Docker, CI, formato único de errores y documentación del proceso en la carpeta `docs/`."
💬 "Si tuviera más tiempo, sumaría **paginación**, **borrado de roles**, **JWT con permisos por rol** y **PostgreSQL** para poder escalar a varias instancias."

---

## Checklist de la consigna

| Requisito | Dónde se muestra | ✔ |
|---|---|---|
| Crear role (name obligatorio; description, type, scope opcionales) | 3.2 | ✅ |
| Editar role | 3.3 | ✅ |
| Listar roles | 3.3 | ✅ |
| Obtener role por id (opcional) | 3.3 | ✅ |
| Usuarios precargados | 3.1 | ✅ |
| Asignar role a usuario | 3.4 | ✅ |
| Eliminar asignación | 3.4 | ✅ |
| Listar roles de un usuario (opcional) | 3.4 | ✅ |
| Node.js + TypeScript + framework | 1 y 4 | ✅ |
| Persistencia simple (SQLite) | 4 | ✅ |
| Validaciones y errores HTTP | 3.2 a 3.4 | ✅ |
| Swagger accesible local y en producción (`/docs`) | 3 | ✅ |
| Middleware/guard con header `Authorization` y token por env var | 3.1 y 4 | ✅ |
| Al menos 2 tests | 5 | ✅ |
| Deploy con API y Swagger públicos | 6 | ✅ |
| Repo en GitHub y README con instrucciones, env vars y link a producción | 1 y 2 | ✅ |
| **Extras:** `GET /users`, Docker, CI, formato de error único, docs del proceso | 3, 5, 6 y 7 | ✅ |

---

## Preguntas que te pueden hacer

**¿Por qué NestJS y no Express?**
Nest da una estructura clara (módulos, inyección de dependencias, guards, pipes y filtros) que en Express tendría que armar a mano. Además trae Swagger integrado y es el stack de Obel.

**¿Por qué SQLite y no memoria o PostgreSQL?**
En memoria se pierde todo al reiniciar. SQLite es una base real, en un solo archivo, sin servidor. PostgreSQL sería lo indicado en producción real, sobre todo para tener varias instancias, pero para este alcance sumaba infraestructura sin beneficio.

**¿Qué es Prisma y por qué lo elegiste?**
Es un ORM: traduce código TypeScript a SQL. Genera tipos a partir del esquema (el editor te avisa si escribís mal una columna), tiene migraciones versionadas y un seed integrado.

**¿Cómo evitás asignar dos veces el mismo rol?**
En dos niveles. El service chequea antes y responde `409` con un mensaje claro. Y la tabla `UserRole` tiene clave compuesta `(userId, roleId)`: si dos pedidos llegan a la vez y ambos pasan el chequeo, la base rechaza el segundo, y el filtro global lo traduce a `409`.

**¿Por qué `PATCH` y no `PUT`?**
`PUT` reemplaza el recurso entero; `PATCH` modifica solo lo enviado. Para "editar un rol" es más cómodo y menos propenso a errores.

**¿Cómo funciona la autenticación? ¿Es segura?**
Es un guard global que compara el header `Authorization: Bearer <token>` con `API_TOKEN`, en tiempo constante. Para la consigna (auth simplificada) es suficiente. En un sistema real usaría JWT u OAuth, con usuarios, vencimiento y permisos por rol (RBAC).

**¿Por qué guard y no middleware?**
Los dos pueden leer el header, pero el guard sabe qué endpoint se va a ejecutar, y por eso puede respetar la anotación `@Public()`. Es la herramienta de Nest pensada para decidir si un pedido pasa.

**¿Qué diferencia hay entre 401 y 403?**
`401`: no sé quién sos (falta la credencial o es incorrecta). `403`: sé quién sos, pero no tenés permiso. Acá solo aplica `401`.

**¿Qué pasa si se cae o se redeploya?**
Los datos están en un volumen persistente. Al arrancar se aplican las migraciones pendientes y el seed, que no duplica nada. Railway reinicia la app si falla y verifica `/health` antes de publicar.

**¿Qué diferencia hay entre los tests unitarios y los e2e?**
Los unitarios prueban una pieza aislada con mocks: son rápidos y señalan exactamente qué falló. Los e2e prueban la app completa con una base real de test, y garantizan que todo esté bien conectado.

**¿Qué mejorarías?**
Paginación y filtros, `DELETE /roles`, JWT con RBAC, PostgreSQL, logs estructurados y rate limiting.

**¿Usaste IA?**
Respondé con honestidad. Lo importante es que puedas explicar cada decisión, y para eso está la documentación en `docs/`: la bitácora explica cada paso y el glosario cada término.

---

## Si algo falla en vivo

| Problema | Plan B |
|---|---|
| Producción tarda en responder | Esperá unos segundos y recargá (puede estar "despertando"). Mientras, mostrá el README. |
| Producción no anda | Corré la app en local (`npm run start:dev`) y mostrá `http://localhost:3000/docs`. |
| Te olvidaste el token | Mostrá el `401` (también es parte de la demo) y seguí en local, con el token de tu `.env`. |
| Un test falla | Mostrá la ejecución en verde de GitHub Actions. |
