import type { Request } from 'express';
import type { UserEntity } from '../user/user.entity.js';

// Express request with the current user that AuthMiddleware attaches.
// null means the request has no valid token.
export interface ExpressRequest extends Request {
  user: UserEntity | null;
}
