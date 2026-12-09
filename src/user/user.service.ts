import { compare, hash } from 'bcrypt';
import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, QueryFailedError, Repository } from 'typeorm';
import type { ErrorsResponse } from '../pipes/validationExceptionFactory.js';
import { CreateUserDto } from './dto/createUser.dto.js';
import { LoginUserDto } from './dto/loginUser.dto.js';
import { UpdateUserDto } from './dto/updateUser.dto.js';
import type { JwtPayload } from './types/jwtPayload.interface.js';
import type { UserResponse } from './types/userResponse.interface.js';
import { PASSWORD_SALT_ROUNDS, UserEntity } from './user.entity.js';

// Postgres error code for a unique constraint violation.
const UNIQUE_VIOLATION_CODE = '23505';

const INVALID_CREDENTIALS: ErrorsResponse = {
  errors: { 'email or password': ['is invalid'] },
};

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly jwtService: JwtService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<UserEntity> {
    await this.ensureEmailAndUsernameAreFree(createUserDto);

    const newUser = new UserEntity();
    Object.assign(newUser, createUserDto);
    return await this.saveUser(newUser);
  }

  async login(loginUserDto: LoginUserDto): Promise<UserEntity> {
    // password has select: false; addSelect loads it on top of all the other
    // columns, so new entity fields show up here without listing them.
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: loginUserDto.email })
      .getOne();

    if (!user) {
      throw new UnprocessableEntityException(INVALID_CREDENTIALS);
    }

    const isPasswordCorrect = await compare(
      loginUserDto.password,
      user.password,
    );

    if (!isPasswordCorrect) {
      // Same message as for an unknown email, so nobody can tell which emails exist.
      throw new UnprocessableEntityException(INVALID_CREDENTIALS);
    }

    return user;
  }

  async updateUser(
    userId: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    const user = await this.findById(userId);
    if (!user) {
      // The user was deleted after AuthMiddleware loaded it.
      throw new NotFoundException('User not found');
    }

    await this.ensureEmailAndUsernameAreFree(updateUserDto, userId);

    const { password, ...fields } = updateUserDto;
    // The DTO instance has every declared field as an own property, unsent ones
    // set to undefined (class fields under target ES2022+). Copy only sent ones,
    // or Object.assign would wipe email and username on the entity.
    const sentFields = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );
    Object.assign(user, sentFields);
    if (password) {
      // @BeforeInsert only runs on sign-up, so a new password is hashed here.
      user.password = await hash(password, PASSWORD_SALT_ROUNDS);
    }

    return await this.saveUser(user);
  }

  private async saveUser(user: UserEntity): Promise<UserEntity> {
    try {
      return await this.userRepository.save(user);
    } catch (error) {
      // Two requests with the same email can both pass the uniqueness check at
      // the same moment; the unique constraint in the database stops the second.
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === UNIQUE_VIOLATION_CODE
      ) {
        // The driver error doesn't say which column clashed, so both are named.
        throw new UnprocessableEntityException({
          errors: { 'email or username': ['has already been taken'] },
        } satisfies ErrorsResponse);
      }
      throw error;
    }
  }

  /**
   * Throws 422 when another user already has this email or username.
   * Fields that are not given are not checked; exceptUserId skips the user
   * who is updating their own profile.
   */
  private async ensureEmailAndUsernameAreFree(
    { email, username }: { email?: string; username?: string },
    exceptUserId?: number,
  ): Promise<void> {
    const notSelf = exceptUserId === undefined ? {} : { id: Not(exceptUserId) };
    // Only conditions with a value: TypeORM drops `undefined` from where,
    // and an empty condition would match every user.
    const where: FindOptionsWhere<UserEntity>[] = [];
    if (email !== undefined) where.push({ email, ...notSelf });
    if (username !== undefined) where.push({ username, ...notSelf });
    if (where.length === 0) {
      return;
    }

    // WHERE (email = $1 AND id <> $3) OR (username = $2 AND id <> $3)
    const existingUsers = await this.userRepository.find({ where });

    const errors: ErrorsResponse['errors'] = {};
    if (existingUsers.some((user) => user.email === email)) {
      errors.email = ['has already been taken'];
    }
    if (existingUsers.some((user) => user.username === username)) {
      errors.username = ['has already been taken'];
    }
    if (Object.keys(errors).length > 0) {
      throw new UnprocessableEntityException({
        errors,
      } satisfies ErrorsResponse);
    }
  }

  async findById(id: number): Promise<UserEntity | null> {
    return await this.userRepository.findOne({ where: { id } });
  }

  generateJwt(user: UserEntity): string {
    const payload: JwtPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
    };
    return this.jwtService.sign(payload);
  }

  buildUserResponse(user: UserEntity): UserResponse {
    return {
      user: {
        email: user.email,
        token: this.generateJwt(user),
        username: user.username,
        bio: user.bio,
        image: user.image,
      },
    };
  }
}
