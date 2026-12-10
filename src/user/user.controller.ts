import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  ApiAuth,
  ApiConflict,
  ApiValidationErrors,
  ErrorsResponseDto,
} from '../config/swagger.decorators.js';
import { User } from './decorators/user.decorator.js';
import { CreateUserBody, CreateUserDto } from './dto/createUser.dto.js';
import { LoginUserBody, LoginUserDto } from './dto/loginUser.dto.js';
import { UpdateUserBody, UpdateUserDto } from './dto/updateUser.dto.js';
import { AuthGuard } from './guards/auth.guard.js';
import { UserResponse } from './types/userResponse.interface.js';
import { UserEntity } from './user.entity.js';
import { UserService } from './user.service.js';

@ApiTags('User and authentication')
@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('users')
  @ApiOperation({ summary: 'Sign up' })
  @ApiBody({ type: CreateUserBody })
  @ApiValidationErrors()
  @ApiConflict('Email or username is already taken')
  async createUser(
    @Body('user') createUserDto: CreateUserDto,
  ): Promise<UserResponse> {
    const user = await this.userService.createUser(createUserDto);
    return this.userService.buildUserResponse(user);
  }

  @Post('users/login')
  // Login doesn't create anything, so answer 200 instead of POST's default 201.
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in' })
  @ApiBody({ type: LoginUserBody })
  @ApiValidationErrors()
  @ApiUnauthorizedResponse({
    description: 'Wrong email or password',
    type: ErrorsResponseDto,
  })
  async login(@Body('user') loginUserDto: LoginUserDto): Promise<UserResponse> {
    const user = await this.userService.login(loginUserDto);
    return this.userService.buildUserResponse(user);
  }

  @Get('user')
  // AuthGuard answers 401 without a valid token, so user is never null here.
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get the current user' })
  @ApiAuth()
  async currentUser(@User() user: UserEntity): Promise<UserResponse> {
    return this.userService.buildUserResponse(user);
  }

  @Put('user')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Update the current user' })
  @ApiBody({ type: UpdateUserBody })
  @ApiAuth()
  @ApiValidationErrors()
  @ApiConflict('Email or username is already taken')
  async updateCurrentUser(
    @User('id') currentUserId: number,
    @Body('user') updateUserDto: UpdateUserDto,
  ): Promise<UserResponse> {
    const user = await this.userService.updateUser(
      currentUserId,
      updateUserDto,
    );
    return this.userService.buildUserResponse(user);
  }
}
