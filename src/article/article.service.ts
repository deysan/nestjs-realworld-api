import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import slugify from 'slugify';
import { DataSource, In, Repository, SelectQueryBuilder } from 'typeorm';
import { errorsBody } from '../errors.js';
import { ProfileService } from '../profile/profile.service.js';
import { UserEntity } from '../user/user.entity.js';
import { ArticleEntity } from './article.entity.js';
import { CreateArticleDto } from './dto/createArticle.dto.js';
import { ListArticlesQueryDto } from './dto/listArticlesQuery.dto.js';
import { PaginationQueryDto } from './dto/paginationQuery.dto.js';
import { UpdateArticleDto } from './dto/updateArticle.dto.js';
import type { Article } from './types/article.type.js';
import type { ArticleResponse } from './types/articleResponse.interface.js';
import type { ArticlesResponse } from './types/articlesResponse.interface.js';

// RealWorld spec defaults for GET /articles and GET /articles/feed.
const DEFAULT_LIMIT = 20;
const DEFAULT_OFFSET = 0;

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly profileService: ProfileService,
  ) {}

  async findAll(
    query: ListArticlesQueryDto,
    currentUserId: number | null,
  ): Promise<ArticlesResponse> {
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

    if (query.favorited) {
      // Only articles that this username liked. innerJoin (not ...AndSelect):
      // the users are needed for the condition, not in the result.
      queryBuilder.innerJoin(
        'articles.favoritedBy',
        'favoritedBy',
        'favoritedBy.username = :favorited',
        { favorited: query.favorited },
      );
    }

    return await this.getArticlesPage(queryBuilder, query, currentUserId);
  }

  /** Articles by the users the current user follows, newest first. */
  async getFeed(
    currentUserId: number,
    query: PaginationQueryDto,
  ): Promise<ArticlesResponse> {
    const queryBuilder = this.articleRepository
      .createQueryBuilder('articles')
      .leftJoinAndSelect('articles.author', 'author')
      // WHERE author.id IN (ids of the users I follow). The inner SELECT
      // reads the follows table; Postgres runs it as one query with the outer
      // one. Following nobody: the inner SELECT is empty, so is the feed.
      .where(
        `author.id IN (
          SELECT follows."followingId" FROM follows
          WHERE follows."followerId" = :currentUserId
        )`,
        { currentUserId },
      )
      .orderBy('articles.createdAt', 'DESC');

    return await this.getArticlesPage(queryBuilder, query, currentUserId);
  }

  /** Applies limit/offset, runs the query and builds the list response. */
  private async getArticlesPage(
    queryBuilder: SelectQueryBuilder<ArticleEntity>,
    { limit, offset }: PaginationQueryDto,
    currentUserId: number | null,
  ): Promise<ArticlesResponse> {
    queryBuilder.take(limit ?? DEFAULT_LIMIT).skip(offset ?? DEFAULT_OFFSET);

    // Two queries: the page of articles, and COUNT(*) of every article that
    // matches the filters (limit and offset are left out of the count).
    const [articles, articlesCount] = await queryBuilder.getManyAndCount();

    // One query for the whole page, not one per article.
    const favoritedIds = await this.getFavoritedIds(
      articles.map((article) => article.id),
      currentUserId,
    );
    // Same for the authors: whom of them the current user follows.
    const followingIds = await this.profileService.getFollowingIds(
      currentUserId,
      articles.map((article) => article.author.id),
    );

    return {
      articles: articles.map((article) => {
        const { body: _body, ...listItem } = this.toArticle(
          article,
          favoritedIds.has(article.id),
          followingIds.has(article.author.id),
        );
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
      throw new NotFoundException(errorsBody('article', 'not found'));
    }

    return article;
  }

  async deleteArticle(slug: string, currentUserId: number): Promise<void> {
    // 404 when there is no such article; also loads its author for the check.
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUserId) {
      // Signed in, but not the author: 403, not 401.
      throw new ForbiddenException(errorsBody('article', 'forbidden'));
    }

    await this.articleRepository.delete({ slug });
  }

  async updateArticle(
    slug: string,
    updateArticleDto: UpdateArticleDto,
    currentUserId: number,
  ): Promise<ArticleEntity> {
    // 404 when there is no such article; also loads its author for the check.
    const article = await this.findBySlug(slug);

    if (article.author.id !== currentUserId) {
      throw new ForbiddenException(errorsBody('article', 'forbidden'));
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

  async favoriteArticle(
    slug: string,
    currentUserId: number,
  ): Promise<ArticleEntity> {
    const article = await this.findBySlug(slug);

    // Liking twice changes nothing: the count must not grow.
    if (await this.isFavorited(article.id, currentUserId)) {
      return article;
    }

    // Both writes or neither: the count never drifts from the join table.
    await this.dataSource.transaction(async (manager) => {
      // INSERT INTO users_favorites_articles ("usersId", "articlesId").
      await manager
        .createQueryBuilder()
        .relation(UserEntity, 'favorites')
        .of(currentUserId)
        .add(article.id);
      // UPDATE ... SET "favoritesCount" = "favoritesCount" + 1: done in the
      // database, so two likes at the same time both count.
      await manager.increment(
        ArticleEntity,
        { id: article.id },
        'favoritesCount',
        1,
      );
    });

    article.favoritesCount += 1;
    return article;
  }

  async unfavoriteArticle(
    slug: string,
    currentUserId: number,
  ): Promise<ArticleEntity> {
    const article = await this.findBySlug(slug);

    if (!(await this.isFavorited(article.id, currentUserId))) {
      return article;
    }

    await this.dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .relation(UserEntity, 'favorites')
        .of(currentUserId)
        .remove(article.id);
      await manager.decrement(
        ArticleEntity,
        { id: article.id },
        'favoritesCount',
        1,
      );
    });

    article.favoritesCount -= 1;
    return article;
  }

  /** Whether this user liked this article. Anonymous users liked nothing. */
  async isFavorited(
    articleId: number,
    currentUserId: number | null,
  ): Promise<boolean> {
    if (currentUserId === null) {
      return false;
    }
    // Looks up one row of the join table.
    return await this.userRepository.exists({
      where: { id: currentUserId, favorites: { id: articleId } },
    });
  }

  /** Which of these articles the user liked, in one query. */
  private async getFavoritedIds(
    articleIds: number[],
    currentUserId: number | null,
  ): Promise<Set<number>> {
    if (currentUserId === null || articleIds.length === 0) {
      return new Set();
    }
    const favorited = await this.articleRepository.find({
      select: { id: true },
      where: { id: In(articleIds), favoritedBy: { id: currentUserId } },
    });
    return new Set(favorited.map((article) => article.id));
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

  async buildArticleResponse(
    article: ArticleEntity,
    currentUserId: number | null,
  ): Promise<ArticleResponse> {
    const favorited = await this.isFavorited(article.id, currentUserId);
    const following = await this.profileService.isFollowing(
      currentUserId,
      article.author.id,
    );
    return { article: this.toArticle(article, favorited, following) };
  }

  // Entity -> the article shape of the API. The author must be loaded.
  private toArticle(
    article: ArticleEntity,
    favorited: boolean,
    following: boolean,
  ): Article {
    return {
      slug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagList: article.tagList,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
      // Whether the current user liked it; false without a token.
      favorited,
      favoritesCount: article.favoritesCount,
      // Only the public profile: never the author's email or id.
      author: {
        username: article.author.username,
        bio: article.author.bio,
        image: article.author.image,
        // Whether the current user follows the author; false without a token.
        following,
      },
    };
  }
}
