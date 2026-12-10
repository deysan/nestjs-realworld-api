import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { errorsBody } from '../errors.js';
import type { ErrorsResponse } from '../pipes/validationExceptionFactory.js';
import { UserEntity } from '../user/user.entity.js';
import { FollowEntity } from './follow.entity.js';
import type { ProfileResponse } from './types/profileResponse.interface.js';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(FollowEntity)
    private readonly followRepository: Repository<FollowEntity>,
  ) {}

  async getProfile(
    currentUserId: number | null,
    username: string,
  ): Promise<ProfileResponse> {
    const user = await this.findByUsername(username);
    const following = await this.isFollowing(currentUserId, user.id);
    return this.buildProfileResponse(user, following);
  }

  async followProfile(
    currentUserId: number,
    username: string,
  ): Promise<ProfileResponse> {
    const user = await this.findByUsername(username);
    if (user.id === currentUserId) {
      throw new UnprocessableEntityException({
        errors: { username: ["can't follow yourself"] },
      } satisfies ErrorsResponse);
    }

    // INSERT INTO follows ("followerId", "followingId") VALUES ($1, $2)
    //   ON CONFLICT DO NOTHING
    // Already following: the unique pair stops the second row, and
    // ON CONFLICT DO NOTHING turns that error into "insert nothing".
    // Checking first (findOne, then save) leaves a gap: two requests at once
    // both see "not following" and both insert.
    await this.followRepository
      .createQueryBuilder()
      .insert()
      .values({ followerId: currentUserId, followingId: user.id })
      .orIgnore()
      .execute();

    return this.buildProfileResponse(user, true);
  }

  async unfollowProfile(
    currentUserId: number,
    username: string,
  ): Promise<ProfileResponse> {
    const user = await this.findByUsername(username);

    // DELETE FROM follows WHERE "followerId" = $1 AND "followingId" = $2
    // Not following: deletes 0 rows, not an error. Same for yourself,
    // since that row can never exist.
    await this.followRepository.delete({
      followerId: currentUserId,
      followingId: user.id,
    });

    return this.buildProfileResponse(user, false);
  }

  private async findByUsername(username: string): Promise<UserEntity> {
    const user = await this.userRepository.findOneBy({ username });
    if (!user) {
      throw new NotFoundException(errorsBody('profile', 'not found'));
    }
    return user;
  }

  // SELECT EXISTS (SELECT 1 FROM follows WHERE "followerId" = $1 AND "followingId" = $2)
  // The unique index on the pair answers this without reading the table.
  // Also used by ArticleService for the author of one article.
  async isFollowing(
    currentUserId: number | null,
    userId: number,
  ): Promise<boolean> {
    if (currentUserId === null) {
      return false;
    }
    return await this.followRepository.existsBy({
      followerId: currentUserId,
      followingId: userId,
    });
  }

  /**
   * Which of these users the current user follows, in one query:
   * SELECT "followingId" FROM follows
   *   WHERE "followerId" = $1 AND "followingId" IN ($2, $3, ...)
   * For lists of articles: one query for the whole page, not one per author.
   */
  async getFollowingIds(
    currentUserId: number | null,
    userIds: number[],
  ): Promise<Set<number>> {
    // IN () with an empty list is an SQL error, so no query at all.
    if (currentUserId === null || userIds.length === 0) {
      return new Set();
    }
    const follows = await this.followRepository.find({
      select: { followingId: true },
      where: { followerId: currentUserId, followingId: In(userIds) },
    });
    return new Set(follows.map((follow) => follow.followingId));
  }

  private buildProfileResponse(
    user: UserEntity,
    following: boolean,
  ): ProfileResponse {
    return {
      profile: {
        username: user.username,
        bio: user.bio,
        image: user.image,
        following,
      },
    };
  }
}
