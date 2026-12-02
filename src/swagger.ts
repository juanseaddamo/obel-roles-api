import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Arma la documentación OpenAPI a partir de los decoradores @Api... de los
 * controllers y DTOs, y la sirve con Swagger UI en /docs (el JSON en /docs-json).
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Obel Roles API')
    .setDescription(
      [
        'API REST para gestionar roles y su asignación a usuarios.',
        '',
        '**Autenticación:** todos los endpoints (salvo `/health`) requieren el header',
        '`Authorization: Bearer <API_TOKEN>`. Tocá **Authorize** e ingresá el token.',
        '',
        '**Errores:** todas las respuestas de error tienen el mismo formato',
        '(`statusCode`, `error`, `message`, `path`, `timestamp`).',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'Token fijo (no JWT)',
      description: 'El valor de la variable de entorno API_TOKEN',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: 'docs-json',
    customSiteTitle: 'Obel Roles API · Docs',
    swaggerOptions: {
      persistAuthorization: true, // recuerda el token al recargar la página
    },
  });
}
