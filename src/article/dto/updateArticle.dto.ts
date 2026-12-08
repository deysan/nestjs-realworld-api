import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

// Every field is optional: the client sends only what it wants to change.
// No slug here: the article is picked by the slug in the URL.
export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly title?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly description?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  readonly body?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly tagList?: string[];
}
