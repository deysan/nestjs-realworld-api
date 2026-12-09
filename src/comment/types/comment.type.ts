import type { Profile } from '../../profile/types/profile.type.js';

// One comment as the RealWorld API sends it: https://docs.realworld.show/specifications/backend/api-response-format/#single-comment
export interface Comment {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  body: string;
  author: Profile;
}

export interface CommentResponse {
  comment: Comment;
}

// https://docs.realworld.show/specifications/backend/api-response-format/#multiple-comments
export interface CommentsResponse {
  comments: Comment[];
}
