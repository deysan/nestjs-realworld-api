import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { IsOmittable } from '../../pipes/isOmittable.decorator.js';

// Every field is optional: the client sends only what it wants to change.
// null is rejected (422): these columns are NOT NULL.
// No slug here: the article is picked by the slug in the URL.
export class UpdateArticleDto {
  @IsOmittable()
  @IsString()
  @IsNotEmpty()
  readonly title?: string;

  @IsOmittable()
  @IsString()
  @IsNotEmpty()
  readonly description?: string;

  @IsOmittable()
  @IsString()
  @IsNotEmpty()
  readonly body?: string;

  @IsOmittable()
  @IsArray()
  @IsString({ each: true })
  readonly tagList?: string[];
}

/**
 * Request body of PUT /articles/:slug: { "article": { ... } }. Only for the API docs: the controller reads
 * @Body('article'), and the validation runs on UpdateArticleDto.
 */
export class UpdateArticleBody {
  article: UpdateArticleDto;
}
