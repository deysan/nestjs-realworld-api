import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { ExpressRequest } from '../../types/expressRequest.interface.js';
import type { UserEntity } from '../user.entity.js';

/**
 * Reads the current user that AuthMiddleware put on the request.
 *
 * @User() user          -> the whole UserEntity, or null without a valid token
 * @User('id') userId    -> one field of it, or null without a valid token
 */
export const User = createParamDecorator(
  (field: keyof UserEntity | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<ExpressRequest>();

    if (!request.user) {
      return null;
    }

    return field ? request.user[field] : request.user;
  },
);
