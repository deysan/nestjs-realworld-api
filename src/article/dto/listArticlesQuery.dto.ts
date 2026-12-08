import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

// Query string of GET /articles, e.g. ?tag=dragons&author=jake&limit=10&offset=20.
export class ListArticlesQueryDto {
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

  // Query values always arrive as strings; @Type turns "10" into 10
  // before @IsInt checks it.
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  readonly offset?: number;
}
