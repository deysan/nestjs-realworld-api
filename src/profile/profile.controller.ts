import { Controller, Get, Param } from '@nestjs/common';
import { User } from '../user/decorators/user.decorator.js';
import { ProfileService } from './profile.service.js';
import type { ProfileResponse } from './types/profileResponse.interface.js';

@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // Public: the token is optional. With it, "following" will show whether
  // the current user follows this one.
  @Get(':username')
  async getProfile(
    @User('id') currentUserId: number | null,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.getProfile(currentUserId, username);
  }
}
