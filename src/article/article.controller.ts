import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleService } from './article.service.js';
import { CreateArticleDto } from './dto/createArticle.dto.js';
import { ListArticlesQueryDto } from './dto/listArticlesQuery.dto.js';
import { PaginationQueryDto } from './dto/paginationQuery.dto.js';
import { UpdateArticleDto } from './dto/updateArticle.dto.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';
import type { ArticlesResponse } from './types/articlesResponse.interface.js';

@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  // Public: the token is optional. With it, "favorited" shows the user's likes.
  @Get()
  async findAll(
    @User('id') currentUserId: number | null,
    @Query() query: ListArticlesQueryDto,
  ): Promise<ArticlesResponse> {
    return await this.articleService.findAll(query, currentUserId);
  }

  // Articles by the users I follow. Declared before @Get(':slug'): Nest
  // matches routes in order, and ':slug' would take "feed" as a slug.
  @Get('feed')
  @UseGuards(AuthGuard)
  async getFeed(
    @User('id') currentUserId: number,
    @Query() query: PaginationQueryDto,
  ): Promise<ArticlesResponse> {
    return await this.articleService.getFeed(currentUserId, query);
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
    return await this.articleService.buildArticleResponse(
      article,
      currentUser.id,
    );
  }

  // Public: anyone can read an article, the token is optional.
  @Get(':slug')
  async getSingleArticle(
    @User('id') currentUserId: number | null,
    @Param('slug') slug: string,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.findBySlug(slug);
    return await this.articleService.buildArticleResponse(
      article,
      currentUserId,
    );
  }

  // 204 No Content: nothing to send back after a delete.
  @Delete(':slug')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<void> {
    await this.articleService.deleteArticle(slug, currentUserId);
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
    return await this.articleService.buildArticleResponse(
      article,
      currentUserId,
    );
  }

  // Liking creates no new resource, so 200 instead of POST's default 201.
  @Post(':slug/favorite')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async favoriteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.favoriteArticle(
      slug,
      currentUserId,
    );
    return await this.articleService.buildArticleResponse(
      article,
      currentUserId,
    );
  }

  @Delete(':slug/favorite')
  @UseGuards(AuthGuard)
  async unfavoriteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<ArticleResponse> {
    const article = await this.articleService.unfavoriteArticle(
      slug,
      currentUserId,
    );
    return await this.articleService.buildArticleResponse(
      article,
      currentUserId,
    );
  }
}
