import {
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { UserEntity } from '../user/user.entity.js';

/**
 * One row = "followerId follows followingId".
 *
 * Done by hand, without @ManyToMany: plain number columns, and the service
 * reads and writes the ids itself. Compare with favorites, where TypeORM
 * makes and fills the join table "users_favorites_articles" for us.
 */
@Entity({ name: 'follows' })
// The same pair only once: following twice must not add a second row.
// Also an index on (followerId, followingId), so lookups by both are fast.
@Unique(['followerId', 'followingId'])
export class FollowEntity {
  @PrimaryGeneratedColumn()
  id: number;

  // Who follows. @ForeignKey only adds the constraint in the database:
  // the value must be an existing users.id, and when that user is deleted
  // their rows here go too (CASCADE). No relation object is loaded.
  @Column()
  @ForeignKey(() => UserEntity, { onDelete: 'CASCADE' })
  followerId: number;

  // Whom they follow.
  @Column()
  @ForeignKey(() => UserEntity, { onDelete: 'CASCADE' })
  followingId: number;
}
