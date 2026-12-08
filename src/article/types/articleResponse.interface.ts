import type { Article } from './article.type.js';

// Response shape from the RealWorld spec: https://docs.realworld.show/specifications/backend/api-response-format/#single-article
export interface ArticleResponse {
  article: Article;
}
