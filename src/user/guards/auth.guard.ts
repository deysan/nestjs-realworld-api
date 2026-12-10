import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { errorsBody } from '../../errors.js';
import type { ExpressRequest } from '../../types/expressRequest.interface.js';

/**
 * Lets the request through only when AuthMiddleware found a valid token
 * and put the user on the request. Otherwise answers 401.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<ExpressRequest>();

    if (!request.user) {
      // No header: "is missing". A header with a bad, expired or stale token
      // (AuthMiddleware could not load a user from it): "is invalid".
      throw new UnauthorizedException(
        errorsBody(
          'token',
          request.headers.authorization ? 'is invalid' : 'is missing',
        ),
      );
    }

    return true;
  }
}
