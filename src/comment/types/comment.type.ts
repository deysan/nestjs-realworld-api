import { Profile } from '../../profile/types/profile.type.js';

// One comment as the RealWorld API sends it: https://docs.realworld.show/specifications/backend/api-response-format/#single-comment
// Classes, not interfaces: Swagger reads classes to describe responses.
export class Comment {
  /** Used in DELETE /articles/:slug/comments/:id. */
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  author: Profile;
}

export class CommentResponse {
  comment: Comment;
}

// https://docs.realworld.show/specifications/backend/api-response-format/#multiple-comments
export class CommentsResponse {
  comments: Comment[];
}
