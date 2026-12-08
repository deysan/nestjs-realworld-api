import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DeleteResult } from 'typeorm';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleService } from './article.service.js';
import { CreateArticleDto } from './dto/createArticle.dto.js';
import { ListArticlesQueryDto } from './dto/listArticlesQuery.dto.js';
import { UpdateArticleDto } from './dto/updateArticle.dto.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';
import type { ArticlesResponse } from './types/articlesResponse.interface.js';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  // Public: the token is optional, the list is the same for everyone so far.
  @Get()
  async findAll(
    @Query() query: ListArticlesQueryDto,
  ): Promise<ArticlesResponse> {
    return await this.articleService.findAll(query);
  }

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

  // Public: anyone can read an article, no token needed.
  @Get(':slug')
  async getSingleArticle(
    @Param('slug') slug: string,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.findBySlug(slug);
    return this.articleService.buildArticleResponse(article);
  }

  @Delete(':slug')
  @UseGuards(AuthGuard)
  async deleteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<DeleteResult> {
    return await this.articleService.deleteArticle(slug, currentUserId);
  }

  @Put(':slug')
  @UseGuards(AuthGuard)
  async updateArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
    @Body('article') updateArticleDto: UpdateArticleDto,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.updateArticle(
      slug,
      updateArticleDto,
      currentUserId,
    );
    return this.articleService.buildArticleResponse(article);
  }
}
