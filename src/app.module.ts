import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ArticleModule } from './article/article.module.js';
import { CommentModule } from './comment/comment.module.js';
import { validationExceptionFactory } from './pipes/validationExceptionFactory.js';
import { typeOrmConfig } from './config/typeorm.config.js';
import { ProfileModule } from './profile/profile.module.js';
import { TagModule } from './tag/tag.module.js';
import { AuthMiddleware } from './user/middlewares/auth.middleware.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
    TagModule,
    UserModule,
    ArticleModule,
    ProfileModule,
    CommentModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      // Validates every DTO in the app. Registered here (not in main.ts)
      // so e2e tests that build AppModule get the same validation.
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        // Drop fields the DTO doesn't declare (e.g. "id" or "bio" in sign-up).
        whitelist: true,
        // RealWorld answers validation errors with 422 and
        // { errors: { field: [messages] } }, not Nest's default 400 body.
        exceptionFactory: validationExceptionFactory,
      }),
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    // '{*splat}' matches every path, including '/'. Since Nest 11 wildcards
    // are named (path-to-regexp v8), so the old '*' style is not used.
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: '{*splat}', method: RequestMethod.ALL });
  }
}
