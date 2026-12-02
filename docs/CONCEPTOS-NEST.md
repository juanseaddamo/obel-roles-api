# Conceptos de NestJS (comparados con Spring Boot)

NestJS está muy inspirado en Spring y Angular: módulos, inyección de dependencias y decoradores (las "anotaciones" de TypeScript). Si conocés Spring Boot, la mayoría de las ideas ya las tenés.

## Tabla de equivalencias

| NestJS | Spring Boot | Para qué sirve |
|---|---|---|
| `@Module()` | `@Configuration` / paquete de la app | Agrupa controllers y providers de una funcionalidad |
| `@Controller('roles')` | `@RestController` + `@RequestMapping("/roles")` | Expone endpoints HTTP |
| `@Get()`, `@Post()`, `@Patch()` | `@GetMapping`, `@PostMapping`, `@PatchMapping` | Mapea un método a una ruta y verbo |
| `@Param('id')`, `@Body()` | `@PathVariable`, `@RequestBody` | Lee datos del request |
| `@Injectable()` (provider) | `@Service` / `@Component` | Clase que Nest instancia e inyecta |
| Inyección por constructor | Inyección por constructor | Igual que en Spring: Nest resuelve las dependencias por tipo |
| `ConfigModule` + `ConfigService` | `application.properties` + `@Value` / `Environment` | Configuración por entorno |
| DTO + class-validator + `ValidationPipe` | DTO + Bean Validation (`@NotBlank`) + `@Valid` | Validar el body |
| Guard (`CanActivate`) | Filtro de Spring Security | Decidir si el request puede pasar (auth) |
| Exception filter | `@ControllerAdvice` + `@ExceptionHandler` | Dar formato a los errores |
| Interceptor | AOP (`@Around`) | Lógica antes / después del handler |
| `HttpException` (`NotFoundException`, etc.) | `ResponseStatusException` | Cortar con un código HTTP |
| Prisma | Spring Data JPA / Hibernate | Acceso a base de datos |
| `@nestjs/swagger` | springdoc-openapi | Generar el OpenAPI y Swagger UI |
| `Test.createTestingModule()` | `@SpringBootTest` / `@WebMvcTest` | Levantar el contexto de DI en tests |
| Supertest | MockMvc / `TestRestTemplate` | Pegarle a la API en tests e2e |

## Conceptos vistos hasta ahora

### Módulos
Toda app Nest tiene un **módulo raíz** (`AppModule`) que importa otros módulos. Cada módulo declara:
- `controllers`: las clases que reciben requests.
- `providers`: los services, repositorios, etc., que se pueden inyectar.
- `imports`: otros módulos de los que depende.
- `exports`: los providers que comparte con quien lo importe.

A diferencia de Spring, Nest **no escanea paquetes**: todo lo que existe tiene que estar declarado en algún módulo. Es más explícito.

### Controllers
Un controller es una clase con `@Controller('ruta')`. Cada método decorado con `@Get()`, `@Post()`, etc., es un endpoint. Lo que devuelve el método se serializa a JSON automáticamente, como con `@RestController`.

```ts
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok' };
  }
}
```

### Configuración (`@nestjs/config`)
`ConfigModule.forRoot({ isGlobal: true })` carga el `.env` en `process.env` y registra `ConfigService`. Con `isGlobal: true` no hace falta importarlo en cada módulo (sería como un bean disponible en todo el contexto).

```ts
const port = config.get<number>('PORT', 3000); // como @Value("${PORT:3000}")
```

### Bootstrap (`main.ts`)
Es el equivalente a la clase con `@SpringBootApplication` y su `main`: crea el contexto (`NestFactory.create`) y levanta el servidor HTTP (Express por debajo, como Tomcat en Spring).

### Tests
- **Unit**: `Test.createTestingModule({ controllers: [...] })` arma un mini contenedor de DI solo con lo que el test necesita.
- **E2E**: se importa el `AppModule` entero, se llama a `app.init()` y Supertest hace requests HTTP reales contra la app en memoria.

### Módulos globales (`@Global()`)
Normalmente, si un módulo quiere usar una pieza de otro, tiene que importarlo. Con `@Global()` la pieza queda disponible en **toda** la app, como el wifi de la casa: no hace falta conectarlo en cada habitación. Lo usamos en `PrismaModule`, porque casi todos los módulos van a necesitar la base.

### Ciclo de vida (`OnModuleInit` / `OnModuleDestroy`)
Son "avisos" que Nest le da a una pieza: "la app está arrancando" y "la app se está apagando". `PrismaService` los usa para abrir la conexión a la base al arrancar y cerrarla al apagar, como prender y apagar la luz al entrar y salir.

_Este archivo se va ampliando en cada paso (Prisma, DTOs, guards, Swagger…)._
