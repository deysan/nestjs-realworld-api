import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from './paginationQuery.dto.js';

// Query string of GET /articles, e.g. ?tag=dragons&author=jake&limit=10&offset=20.
export class ListArticlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  readonly tag?: string;

  // Username of the author.
  @IsOptional()
  @IsString()
  readonly author?: string;

  // Username of a user: only the articles they liked.
  @IsOptional()
  @IsString()
  readonly favorited?: string;
}
