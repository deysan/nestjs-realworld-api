import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../user/user.entity.js';
import { ArticleEntity } from './article.entity.js';
import { CreateArticleDto } from './dto/createArticle.dto.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
  ) {}

  async createArticle(
    currentUser: UserEntity,
    createArticleDto: CreateArticleDto,
  ): Promise<ArticleEntity> {
    const article = new ArticleEntity();
    Object.assign(article, createArticleDto);

    // tagList is optional in the request, but the column is NOT NULL.
    if (!article.tagList) {
      article.tagList = [];
    }

    // Temporary: the next lesson builds the slug from the title.
    article.slug = 'foo';
    // TypeORM saves only author.id into the "authorId" column.
    article.author = currentUser;

    return await this.articleRepository.save(article);
  }

  buildArticleResponse(article: ArticleEntity): ArticleResponse {
    return {
      article: {
        slug: article.slug,
        title: article.title,
        description: article.description,
        body: article.body,
        tagList: article.tagList,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        // Favorites and follows come in later lessons.
        favorited: false,
        favoritesCount: article.favoritesCount,
        // Only the public profile: never the author's email or id.
        author: {
          username: article.author.username,
          bio: article.author.bio,
          image: article.author.image,
          following: false,
        },
      },
    };
  }
}
