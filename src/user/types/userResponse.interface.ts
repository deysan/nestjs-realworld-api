// Response shape from the RealWorld spec: https://docs.realworld.show/specifications/backend/api-response-format/#users-for-authentication
// Classes, not interfaces: Swagger reads classes to describe responses.
export class AuthUser {
  email: string;
  /** JWT: send it back as `Authorization: Token <token>`. */
  token: string;
  username: string;
  bio: string | null;
  image: string | null;
}

export class UserResponse {
  user: AuthUser;
}
