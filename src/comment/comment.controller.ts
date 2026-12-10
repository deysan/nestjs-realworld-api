import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiAuth,
  ApiForbidden,
  ApiNotFound,
  ApiOptionalAuth,
  ApiValidationErrors,
} from '../config/swagger.decorators.js';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { UserEntity } from '../user/user.entity.js';
import { CommentService } from './comment.service.js';
import {
  CreateCommentBody,
  CreateCommentDto,
} from './dto/createComment.dto.js';
import { CommentResponse, CommentsResponse } from './types/comment.type.js';

// Comments live under their article: /articles/:slug/comments.
@ApiTags('Comments')
@Controller('articles/:slug/comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Comment on an article' })
  @ApiBody({ type: CreateCommentBody })
  @ApiAuth()
  @ApiNotFound('article')
  @ApiValidationErrors()
  async create(
    @User() currentUser: UserEntity,
    @Param('slug') slug: string,
    @Body('comment') createCommentDto: CreateCommentDto,
  ): Promise<CommentResponse> {
    return await this.commentService.createComment(
      currentUser,
      slug,
      createCommentDto,
    );
  }

  @Get()
  @ApiOperation({ summary: "List an article's comments, newest first" })
  @ApiOptionalAuth()
  @ApiNotFound('article')
  async findAll(
    @User('id') currentUserId: number | null,
    @Param('slug') slug: string,
  ): Promise<CommentsResponse> {
    return await this.commentService.findAll(slug, currentUserId);
  }

  // 204 No Content: the spec's tests expect no body after a delete.
  // ParseIntPipe turns "5" into 5 and answers 400 for "abc".
  @Delete(':id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a comment (author only)' })
  @ApiAuth()
  @ApiForbidden('Not the author of the comment')
  @ApiNotFound('article or comment')
  async delete(
    @User('id') currentUserId: number,
    @Param('slug') slug: string,
    @Param('id', ParseIntPipe) commentId: number,
  ): Promise<void> {
    await this.commentService.deleteComment(slug, commentId, currentUserId);
  }
}
