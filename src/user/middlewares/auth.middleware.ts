import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Response } from 'express';
import type { ExpressRequest } from '../../types/expressRequest.interface.js';
import type { JwtPayload } from '../types/jwtPayload.interface.js';
import { UserService } from '../user.service.js';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async use(
    req: ExpressRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    if (!req.headers.authorization) {
      req.user = null;
      next();
      return;
    }

    // RealWorld sends "Authorization: Token <jwt>".
    const token = req.headers.authorization.split(' ')[1];

    try {
      const decoded = this.jwtService.verify<JwtPayload>(token);
      // The user may have been deleted after the token was issued: then it's null.
      req.user = await this.userService.findById(decoded.id);
    } catch {
      // Missing, malformed, expired or wrongly signed token.
      req.user = null;
    }

    next();
  }
}
