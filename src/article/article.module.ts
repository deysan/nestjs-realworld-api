import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileModule } from '../profile/profile.module.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleController } from './article.controller.js';
import { ArticleEntity } from './article.entity.js';
import { ArticleService } from './article.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ArticleEntity, UserEntity]),
    ProfileModule,
  ],
  controllers: [ArticleController],
  providers: [ArticleService],
  // CommentModule uses findBySlug: a comment needs an existing article.
  exports: [ArticleService],
})
export class ArticleModule {}
