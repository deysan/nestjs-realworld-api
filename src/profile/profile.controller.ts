import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { ProfileService } from './profile.service.js';
import type { ProfileResponse } from './types/profileResponse.interface.js';

@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // Public: the token is optional. With it, "following" shows whether
  // the current user follows this one.
  @Get(':username')
  async getProfile(
    @User('id') currentUserId: number | null,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.getProfile(currentUserId, username);
  }

  // Following creates no new resource, so 200 instead of POST's default 201.
  @Post(':username/follow')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async followProfile(
    @User('id') currentUserId: number,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.followProfile(currentUserId, username);
  }

  @Delete(':username/follow')
  @UseGuards(AuthGuard)
  async unfollowProfile(
    @User('id') currentUserId: number,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.unfollowProfile(currentUserId, username);
  }
}
