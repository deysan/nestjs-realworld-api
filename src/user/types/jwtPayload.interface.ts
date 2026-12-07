// What generateJwt puts into the token and AuthMiddleware reads back.
export interface JwtPayload {
  id: number;
  username: string;
  email: string;
}
