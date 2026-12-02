import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3000);

  setupSwagger(app); // Swagger UI en /docs (público)

  // Railway/Render inyectan PORT; escuchamos en 0.0.0.0 para aceptar tráfico externo.
  await app.listen(port, '0.0.0.0');
}
void bootstrap();
