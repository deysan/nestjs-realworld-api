import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from './paginationQuery.dto.js';

// Query string of GET /articles, e.g. ?tag=dragons&author=jake&limit=10&offset=20.
export class ListArticlesQueryDto extends PaginationQueryDto {
  /** Only articles with this tag. */
  @IsOptional()
  @IsString()
  readonly tag?: string;

  /** Only articles by this username. */
  @IsOptional()
  @IsString()
  readonly author?: string;

  /** Only articles liked by this username. */
  @IsOptional()
  @IsString()
  readonly favorited?: string;
}
