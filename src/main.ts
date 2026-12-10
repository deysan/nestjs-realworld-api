import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupSwagger } from './config/swagger.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // RealWorld frontends call the API at `<host>/api/...`.
  app.setGlobalPrefix('api');

  // The frontend lives on another domain (e.g. Vercel), so the browser
  // needs CORS. CORS_ORIGIN is a comma-separated list of allowed origins;
  // when it is not set, any origin is allowed (fine for local dev, and the
  // API uses a token header, not cookies).
  const corsOrigin = config.get<string>('CORS_ORIGIN');
  app.enableCors({
    origin: corsOrigin ? corsOrigin.split(',').map((o) => o.trim()) : true,
  });

  // Close DB connections cleanly when the host (Docker, Render) stops the app.
  app.enableShutdownHooks();

  setupSwagger(app);

  await app.listen(config.get<string>('PORT') ?? 3000);
}
await bootstrap();
