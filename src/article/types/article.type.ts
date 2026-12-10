import { OmitType } from '@nestjs/swagger';
import { Profile } from '../../profile/types/profile.type.js';

// One article as the RealWorld API sends it: https://docs.realworld.show/specifications/backend/api-response-format/#single-article
// Classes, not interfaces: Swagger reads classes to describe responses.
export class Article {
  /** Unique id in URLs, made from the title. */
  slug: string;
  title: string;
  description: string;
  /** Markdown text of the article. */
  body: string;
  tagList: string[];
  createdAt: Date;
  updatedAt: Date;
  /** Whether the current user liked it; false without a token. */
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

/** An article in a list: everything but the body (RealWorld spec, since 2024-08-16). */
export class ArticleListItem extends OmitType(Article, ['body'] as const) {}
