import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleService } from '../article/article.service.js';
import type { ErrorsResponse } from '../pipes/validationExceptionFactory.js';
import { ProfileService } from '../profile/profile.service.js';
import { UserEntity } from '../user/user.entity.js';
import { CommentEntity } from './comment.entity.js';
import { CreateCommentDto } from './dto/createComment.dto.js';
import type {
  Comment,
  CommentResponse,
  CommentsResponse,
} from './types/comment.type.js';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
    private readonly articleService: ArticleService,
    private readonly profileService: ProfileService,
  ) {}

  async createComment(
    currentUser: UserEntity,
    slug: string,
    createCommentDto: CreateCommentDto,
  ): Promise<CommentResponse> {
    // 404 when there is no such article.
    const article = await this.articleService.findBySlug(slug);

    const comment = new CommentEntity();
    comment.body = createCommentDto.body;
    // TypeORM saves only the ids into "articleId" and "authorId".
    comment.article = article;
    comment.author = currentUser;
    const saved = await this.commentRepository.save(comment);

    // You can't follow yourself, so "following" is always false here.
    return { comment: this.toComment(saved, currentUser, false) };
  }

  // Public: the token is optional. With it, author.following is filled in.
  async findAll(
    slug: string,
    currentUserId: number | null,
  ): Promise<CommentsResponse> {
    const article = await this.articleService.findBySlug(slug);

    const comments = await this.commentRepository.find({
      where: { article: { id: article.id } },
      relations: { author: true },
      // Newest first; id breaks ties between comments of the same moment.
      order: { createdAt: 'DESC', id: 'DESC' },
    });

    // One query for all the authors, not one per comment.
    const followingIds = await this.profileService.getFollowingIds(
      currentUserId,
      comments.map((comment) => comment.author.id),
    );

    return {
      comments: comments.map((comment) =>
        this.toComment(
          comment,
          comment.author,
          followingIds.has(comment.author.id),
        ),
      ),
    };
  }

  async deleteComment(
    slug: string,
    commentId: number,
    currentUserId: number,
  ): Promise<void> {
    const article = await this.articleService.findBySlug(slug);

    // The comment must belong to this article: /articles/a/comments/5
    // must not delete comment 5 of article b.
    const comment = await this.commentRepository.findOne({
      where: { id: commentId, article: { id: article.id } },
      relations: { author: true },
    });

    if (!comment) {
      throw new NotFoundException({
        errors: { comment: ['not found'] },
      } satisfies ErrorsResponse);
    }

    // Only the comment's author can delete it: 403, not 401.
    if (comment.author.id !== currentUserId) {
      throw new ForbiddenException({
        errors: { comment: ['forbidden'] },
      } satisfies ErrorsResponse);
    }

    await this.commentRepository.delete({ id: comment.id });
  }

  // Entity -> the comment shape of the API. Only the public profile of the
  // author: never their email or id.
  private toComment(
    comment: CommentEntity,
    author: UserEntity,
    following: boolean,
  ): Comment {
    return {
      id: comment.id,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      body: comment.body,
      author: {
        username: author.username,
        bio: author.bio,
        image: author.image,
        following,
      },
    };
  }
}
