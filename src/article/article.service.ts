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
import { ListArticlesQueryDto } from './dto/listArticlesQuery.dto.js';
import { UpdateArticleDto } from './dto/updateArticle.dto.js';
import type { Article } from './types/article.type.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';
import type { ArticlesResponse } from './types/articlesResponse.interface.js';

// RealWorld spec defaults for GET /articles.
const DEFAULT_LIMIT = 20;
const DEFAULT_OFFSET = 0;

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
  ) {}

  async findAll(query: ListArticlesQueryDto): Promise<ArticlesResponse> {
    // find() cannot express "tag is one of tagList", so this list is built
    // with the query builder. "articles" and "author" are the SQL aliases.
    const queryBuilder = this.articleRepository
      .createQueryBuilder('articles')
      .leftJoinAndSelect('articles.author', 'author')
      // Newest first.
      .orderBy('articles.createdAt', 'DESC');

    if (query.tag) {
      // tagList is stored as "dragons,training": split it back into an array
      // and match whole tags, so ?tag=dragon does not find "dragons".
      queryBuilder.andWhere(
        `:tag = ANY(string_to_array(articles.tagList, ','))`,
        { tag: query.tag },
      );
    }

    if (query.author) {
      // An unknown username simply matches nothing: an empty list, not 404.
      queryBuilder.andWhere('author.username = :author', {
        author: query.author,
      });
    }

    queryBuilder
      .take(query.limit ?? DEFAULT_LIMIT)
      .skip(query.offset ?? DEFAULT_OFFSET);

    // Two queries: the page of articles, and COUNT(*) of every article that
    // matches the filters (limit and offset are left out of the count).
    const [articles, articlesCount] = await queryBuilder.getManyAndCount();

    return {
      articles: articles.map((article) => {
        const { body: _body, ...listItem } = this.toArticle(article);
        return listItem;
      }),
      articlesCount,
    };
  }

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

  async updateArticle(
    slug: string,
    updateArticleDto: UpdateArticleDto,
    currentUserId: number,
  ): Promise<ArticleEntity> {
    // 404 when there is no such article; also loads its author for the check.
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUserId) {
      throw new ForbiddenException('You are not an author');
    }

    // The DTO instance has every declared field as an own property, unsent ones
    // set to undefined. Copy only sent ones, or Object.assign would set title
    // to undefined and the NOT NULL column would fail on save.
    const sentFields = Object.fromEntries(
      Object.entries(updateArticleDto).filter(
        ([, value]) => value !== undefined,
      ),
    );
    Object.assign(article, sentFields);

    // A new title gets a new slug, so the URL matches the title.
    if (updateArticleDto.title !== undefined) {
      article.slug = this.getSlug(updateArticleDto.title);
    }

    // save() runs @BeforeUpdate, which moves updatedAt forward.
    return await this.articleRepository.save(article);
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
    return { article: this.toArticle(article) };
  }

  // Entity -> the article shape of the API. The author must be loaded.
  private toArticle(article: ArticleEntity): Article {
    return {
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
    };
  }
}
