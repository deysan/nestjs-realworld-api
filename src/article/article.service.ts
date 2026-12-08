import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import slugify from 'slugify';
import { DeleteResult, Repository } from 'typeorm';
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

    article.slug = this.getSlug(createArticleDto.title);
    // TypeORM saves only author.id into the "authorId" column.
    article.author = currentUser;

    return await this.articleRepository.save(article);
  }

  async findBySlug(slug: string): Promise<ArticleEntity> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      // JOIN users: the response shows the author's profile.
      relations: { author: true },
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  async deleteArticle(
    slug: string,
    currentUserId: number,
  ): Promise<DeleteResult> {
    // 404 when there is no such article; also loads its author for the check.
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUserId) {
      // Signed in, but not the author: 403, not 401.
      throw new ForbiddenException('You are not an author');
    }

    return await this.articleRepository.delete({ slug });
  }

  /**
   * "How to train your dragon" -> "how-to-train-your-dragon-k3x9qz".
   * The random suffix keeps slugs of articles with the same title apart.
   */
  private getSlug(title: string): string {
    // strict drops characters that are not letters, digits or spaces,
    // so ":" or "!" from the title never end up in the URL.
    const base = slugify(title, { lower: true, strict: true });
    // A random number below 36^6, written in base 36: up to 6 characters.
    // Math.floor, not `| 0`: 36^6 is above 2^31, and `| 0` would turn some
    // of these numbers negative, giving a suffix like "-z96h9p".
    const suffix = Math.floor(Math.random() * 36 ** 6).toString(36);
    // A title of only emoji or punctuation slugifies to "".
    return base ? `${base}-${suffix}` : suffix;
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
