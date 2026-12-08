import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleService } from './article.service.js';
import { CreateArticleDto } from './dto/createArticle.dto.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  // Only a signed-in user can write an article; they become its author.
  @UseGuards(AuthGuard)
  async create(
    @User() currentUser: UserEntity,
    @Body('article') createArticleDto: CreateArticleDto,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.createArticle(
      currentUser,
      createArticleDto,
    );
    return this.articleService.buildArticleResponse(article);
  }
}
