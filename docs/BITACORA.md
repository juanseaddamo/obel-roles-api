# Bitácora del proyecto

Registro de cada paso: qué se hizo, por qué y cómo funciona. Sirve para entender el proyecto y para defenderlo en la entrevista.

---

## Paso 1: Setup del proyecto

### Qué se hizo
1. **Proyecto Nest 12** generado con el CLI oficial (`@nestjs/cli`), con estas opciones:
   - `--type cjs`: CommonJS. Hoy el CLI propone por defecto ESM + Vitest; con CommonJS genera la configuración de Jest, que es el runner que elegimos.
   - `--no-observe`: sin `@nestjs/observe`, un servicio de telemetría externo que requiere cuenta y no aporta al challenge.
   - `--skip-skills`: sin `AGENTS.md` ni carpetas de agentes de IA.
2. **Limpieza del scaffold**:
   - Se borró el "Hello World" (`AppController` / `AppService`), que no tiene sentido en esta API.
   - Se sacó `@nestjs/mau` y el script `deploy` (son para el servicio de deploy pago de Nest en AWS; vamos a Railway).
   - Se reemplazó **oxlint** por **ESLint + Prettier** (`eslint.config.mjs`), que es lo más usado y lo que la mayoría de los equipos Nest conocen.
3. **Configuración por entorno** con `@nestjs/config`:
   - `ConfigModule.forRoot({ isGlobal: true })` lee el archivo `.env` y expone `ConfigService` en toda la app.
   - `.env.example` documenta las variables (`PORT`, `API_TOKEN`) y **sí** se versiona. `.env` tiene los valores reales y **no** se versiona.
4. **`.gitignore`**: `node_modules`, `dist`, `coverage`, `.env*` (salvo `.env.example`) y archivos `*.db` de SQLite (los vamos a usar en el paso 2).
5. **Versión de Node fijada en 24**: `.node-version` y `"engines": { "node": ">=24" }` en `package.json`. Railway lee esto para elegir con qué Node construir.
6. **Endpoint `GET /health`** en su propio módulo (`src/health/`), con un test unitario y un test e2e.
7. **Documentación**: `CLAUDE.md` (contexto), `PLAN.md` (checklist), esta bitácora y `docs/CONCEPTOS-NEST.md`.

### Por qué
- **`/health`**: es el endpoint que usan las plataformas de deploy (Railway incluida) para saber si la app levantó bien. Es público porque no expone datos.
- **Config por variables de entorno**: el mismo código corre en local y en producción, y lo único que cambia son las variables. Además el token nunca queda escrito en el código (principio *12-factor app*).
- **Escuchar en `0.0.0.0`** (en `main.ts`): dentro de un contenedor, escuchar solo en `localhost` hace que la plataforma no pueda llegar a la app.
- **Versionar `package-lock.json`**: fija las versiones exactas de todas las dependencias, así local, CI y Railway instalan exactamente lo mismo.

### Cómo funciona
```
src/
├── main.ts                 # Punto de entrada: crea la app y escucha en PORT
├── app.module.ts           # Módulo raíz: importa ConfigModule y HealthModule
└── health/
    ├── health.module.ts    # Declara el controller
    ├── health.controller.ts        # GET /health → { status, timestamp, uptime }
    └── health.controller.spec.ts   # Test unitario
test/
├── jest-e2e.json           # Config de Jest para los e2e
└── health.e2e-spec.ts      # Levanta la app entera y le pega con Supertest
```

Flujo de arranque:
1. `main.ts` llama a `NestFactory.create(AppModule)`.
2. Nest recorre el árbol de módulos (`AppModule` → `ConfigModule`, `HealthModule`), instancia los providers y registra las rutas de los controllers.
3. Se lee `PORT` desde `ConfigService` (por defecto 3000) y la app escucha.

Respuesta de ejemplo:
```bash
curl http://localhost:3000/health
# {"status":"ok","timestamp":"2026-12-02T03:28:22.411Z","uptime":1}
```

### Detalle técnico: Jest con Nest 12
Nest 12 publica sus paquetes como **ESM**, pero nuestro proyecto es CommonJS. Para que Jest pueda cargarlos se corre con `node --experimental-vm-modules` (ya está en los scripts `test`, `test:e2e`, etc.). Se agregó `--no-warnings=ExperimentalWarning` para que no ensucie la salida.

### Cómo probarlo
```bash
npm install
cp .env.example .env
npm run start:dev      # http://localhost:3000/health
npm run lint
npm test               # unit
npm run test:e2e       # e2e
```

### Commit sugerido
```
chore: setup inicial de NestJS con config, lint y healthcheck
```
