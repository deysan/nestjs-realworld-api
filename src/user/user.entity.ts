import { hash } from 'bcrypt';
import {
  BeforeInsert,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { ArticleEntity } from '../article/article.entity.js';

// bcrypt cost: used when hashing on sign-up and on password change.
export const PASSWORD_SALT_ROUNDS = 10;

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  username: string;

  // null until the user fills them in: the spec sends null, not "".
  // type is set explicitly: with `string | null` TypeScript emits Object
  // into decorator metadata, and TypeORM can't map that to a column type.
  @Column({ type: 'varchar', nullable: true, default: null })
  bio: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  image: string | null;

  // Never loaded by default: a query has to ask for the hash explicitly.
  @Column({ select: false })
  password: string;

  // The other side of ArticleEntity.author: no column here, the foreign key
  // lives in "articles". Not loaded unless a query asks for it.
  @OneToMany(() => ArticleEntity, (article) => article.author)
  articles: Relation<ArticleEntity[]>;

  // Articles this user liked. Many users <-> many articles, so the pairs live
  // in a separate join table "users_favorites_articles" (usersId, articlesId).
  // @JoinTable is on this side only: the user "owns" the relation.
  @ManyToMany(() => ArticleEntity, (article) => article.favoritedBy)
  @JoinTable()
  favorites: Relation<ArticleEntity[]>;

  @BeforeInsert()
  async hashPassword(): Promise<void> {
    this.password = await hash(this.password, PASSWORD_SALT_ROUNDS);
  }
}
