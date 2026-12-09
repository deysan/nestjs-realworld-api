import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleModule } from '../article/article.module.js';
import { ProfileModule } from '../profile/profile.module.js';
import { CommentController } from './comment.controller.js';
import { CommentEntity } from './comment.entity.js';
import { CommentService } from './comment.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([CommentEntity]),
    // ArticleService.findBySlug: the article must exist (404 otherwise).
    ArticleModule,
    // ProfileService.getFollowingIds: author.following in the list.
    ProfileModule,
  ],
  controllers: [CommentController],
  providers: [CommentService],
})
export class CommentModule {}
