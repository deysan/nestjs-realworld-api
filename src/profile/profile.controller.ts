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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiAuth,
  ApiNotFound,
  ApiOptionalAuth,
} from '../config/swagger.decorators.js';
import { User } from '../user/decorators/user.decorator.js';
import { AuthGuard } from '../user/guards/auth.guard.js';
import { ProfileService } from './profile.service.js';
import { ProfileResponse } from './types/profileResponse.interface.js';

@ApiTags('Profiles')
@Controller('profiles')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // Public: the token is optional. With it, "following" shows whether
  // the current user follows this one.
  @Get(':username')
  @ApiOperation({ summary: 'Get a profile' })
  @ApiOptionalAuth()
  @ApiNotFound('profile')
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
  @ApiOperation({ summary: 'Follow a user' })
  @ApiAuth()
  @ApiNotFound('profile')
  async followProfile(
    @User('id') currentUserId: number,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.followProfile(currentUserId, username);
  }

  @Delete(':username/follow')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Unfollow a user' })
  @ApiAuth()
  @ApiNotFound('profile')
  async unfollowProfile(
    @User('id') currentUserId: number,
    @Param('username') username: string,
  ): Promise<ProfileResponse> {
    return await this.profileService.unfollowProfile(currentUserId, username);
  }
}
