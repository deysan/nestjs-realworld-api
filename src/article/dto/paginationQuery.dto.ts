import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

// ?limit=10&offset=20, shared by GET /articles and GET /articles/feed.
export class PaginationQueryDto {
  // Query values always arrive as strings; @Type turns "10" into 10
  // before @IsInt checks it.
  /** How many articles to return, default 20. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly limit?: number;

  /** How many articles to skip, default 0. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  readonly offset?: number;
}
