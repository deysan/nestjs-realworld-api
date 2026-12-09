import type { UserEntity } from '../../user/user.entity.js';

// A user's public profile: https://docs.realworld.show/specifications/backend/api-response-format/#profile
// Also used as the author of an article.
// Pick lists the allowed fields: column types come from UserEntity, but a new
// entity field (email, id, password) never ends up here on its own.
export type Profile = Pick<UserEntity, 'username' | 'bio' | 'image'> & {
  // Whether the current user follows this user; false without a token.
  following: boolean;
};
