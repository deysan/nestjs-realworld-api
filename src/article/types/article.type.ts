import type { Profile } from '../../profile/types/profile.type.js';

// One article as the RealWorld API sends it: https://docs.realworld.show/specifications/backend/api-response-format/#single-article
export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: Date;
  updatedAt: Date;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

// Lists leave out the body (RealWorld spec, since 2024-08-16).
export type ArticleListItem = Omit<Article, 'body'>;
