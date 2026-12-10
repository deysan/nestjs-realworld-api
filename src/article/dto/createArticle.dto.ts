import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  readonly title: string;

  @IsString()
  @IsNotEmpty()
  readonly description: string;

  @IsString()
  @IsNotEmpty()
  readonly body: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly tagList?: string[];
}

/**
 * Request body of POST /articles: { "article": { ... } }. Only for the API docs: the controller reads
 * @Body('article'), and the validation runs on CreateArticleDto.
 */
export class CreateArticleBody {
  article: CreateArticleDto;
}
