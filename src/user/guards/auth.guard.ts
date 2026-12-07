import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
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
      throw new UnauthorizedException('Not authorized');
    }

    return true;
  }
}
