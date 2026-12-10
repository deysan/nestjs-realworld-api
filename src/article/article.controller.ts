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
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiAuth,
  ApiForbidden,
  ApiNotFound,
  ApiOptionalAuth,
  ApiValidationErrors,
} from '../config/swagger.decorators.js';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleService } from './article.service.js';
import {
  CreateArticleBody,
  CreateArticleDto,
} from './dto/createArticle.dto.js';
import { ListArticlesQueryDto } from './dto/listArticlesQuery.dto.js';
import { PaginationQueryDto } from './dto/paginationQuery.dto.js';
import {
  UpdateArticleBody,
  UpdateArticleDto,
} from './dto/updateArticle.dto.js';
import { ArticleResponse } from './types/articleResponse.interface.js';
import { ArticlesResponse } from './types/articlesResponse.interface.js';

@ApiTags('Articles')
@Controller('articles')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  // Public: the token is optional. With it, "favorited" shows the user's likes.
  @Get()
  @ApiOperation({ summary: 'List articles, newest first' })
  @ApiOptionalAuth()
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
  @ApiOperation({ summary: 'Articles by the users you follow' })
  @ApiAuth()
  async getFeed(
    @User('id') currentUserId: number,
    @Query() query: PaginationQueryDto,
  ): Promise<ArticlesResponse> {
    return await this.articleService.getFeed(currentUserId, query);
  }

  @Post()
  // Only a signed-in user can write an article; they become its author.
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Create an article' })
  @ApiBody({ type: CreateArticleBody })
  @ApiAuth()
  @ApiValidationErrors()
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
  @ApiOperation({ summary: 'Get an article' })
  @ApiOptionalAuth()
  @ApiNotFound('article')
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
  @ApiOperation({ summary: 'Delete an article (author only)' })
  @ApiAuth()
  @ApiForbidden('Not the author of the article')
  @ApiNotFound('article')
  async deleteArticle(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
  ): Promise<void> {
    await this.articleService.deleteArticle(slug, currentUserId);
  }

  @Put(':slug')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Update an article (author only)' })
  @ApiBody({ type: UpdateArticleBody })
  @ApiAuth()
  @ApiForbidden('Not the author of the article')
  @ApiNotFound('article')
  @ApiValidationErrors()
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
  @ApiOperation({ summary: 'Like an article' })
  @ApiAuth()
  @ApiNotFound('article')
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
  @ApiOperation({ summary: 'Remove your like' })
  @ApiAuth()
  @ApiNotFound('article')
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
