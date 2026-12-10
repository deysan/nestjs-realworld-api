// A user's public profile: https://docs.realworld.show/specifications/backend/api-response-format/#profile
// Also used as the author of an article and of a comment.
// A class, not a type: Swagger reads classes. Only the public fields are
// listed, so the user's email, id or password never end up here.
export class Profile {
  username: string;
  /** null until the user writes one. */
  bio: string | null;
  /** Avatar URL; null until the user sets one. */
  image: string | null;
  /** Whether the current user follows this user; false without a token. */
  following: boolean;
}
