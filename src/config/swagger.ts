import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Name of the security scheme; @ApiSecurity(TOKEN_AUTH) refers to it. */
export const TOKEN_AUTH = 'Token';

/**
 * Interactive API docs at /api/docs, the OpenAPI JSON at /api/docs-json.
 *
 * Request and response schemas come from the DTO and type classes: the
 * @nestjs/swagger CLI plugin (nest-cli.json) reads their TypeScript types
 * and class-validator decorators at build time, so they need few decorators.
 *
 * Left on in production on purpose: this is a public demo API, and the docs
 * are part of what it shows. They describe the API, they hold no secrets.
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('RealWorld API (NestJS)')
    .setDescription(
      'Backend for Conduit, a Medium-like blogging platform, built to the ' +
        '[RealWorld spec](https://docs.realworld.show/). ' +
        'To call routes that need a user: sign up or log in, copy `user.token` ' +
        'from the response, press **Authorize** and enter `Token <your token>`.',
    )
    .setVersion('1.0')
    .setExternalDoc(
      'Source code',
      'https://github.com/deysan/nestjs-realworld-api',
    )
    // RealWorld sends "Authorization: Token <jwt>", not "Bearer <jwt>", so
    // this is an API key in the Authorization header rather than bearer auth:
    // whatever is entered in Authorize is sent as the whole header value.
    .addApiKey(
      {
        type: 'apiKey',
        in: 'header',
        name: 'Authorization',
        description: 'Enter `Token <jwt>`, with the word Token and a space.',
      },
      TOKEN_AUTH,
    )
    .build();

  // A factory: the document is built on the first request to the docs,
  // not while the app starts.
  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, documentFactory, {
    swaggerOptions: {
      // Keep the token after a page reload.
      persistAuthorization: true,
    },
  });
}
