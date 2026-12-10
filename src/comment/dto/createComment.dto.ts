import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty()
  readonly body: string;
}

/**
 * Request body of POST /articles/:slug/comments: { "comment": { ... } }. Only for the API docs: the controller reads
 * @Body('comment'), and the validation runs on CreateCommentDto.
 */
export class CreateCommentBody {
  comment: CreateCommentDto;
}
