import { ArticleListItem } from './article.type.js';

// Response shape from the RealWorld spec: https://docs.realworld.show/specifications/backend/api-response-format/#multiple-articles
export class ArticlesResponse {
  articles: ArticleListItem[];
  /**
   * All articles that match the filters, not only this page: the client
   * needs it to know how many pages there are.
   */
  articlesCount: number;
}
