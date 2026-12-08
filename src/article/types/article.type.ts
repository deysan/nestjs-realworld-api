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
  author: {
    username: string;
    bio: string;
    image: string;
    following: boolean;
  };
}

// Lists leave out the body (RealWorld spec, since 2024-08-16).
export type ArticleListItem = Omit<Article, 'body'>;
