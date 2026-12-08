import {
  BeforeUpdate,
  Column,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { UserEntity } from '../user/user.entity.js';

@Entity({ name: 'articles' })
export class ArticleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  // GET /articles/:slug must find exactly one article.
  @Column({ unique: true })
  slug: string;

  @Column()
  title: string;

  @Column({ default: '' })
  description: string;

  @Column({ default: '' })
  body: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  // Stored as one comma-separated text column ("dragons,training").
  @Column('simple-array')
  tagList: string[];

  // Kept in step with the join table by favorite/unfavorite, so lists can
  // show it without counting rows for every article.
  @Column({ default: 0 })
  favoritesCount: number;

  // Runs only on repository.save(), not on repository.update().
  @BeforeUpdate()
  updateTimestamp(): void {
    this.updatedAt = new Date();
  }

  // Many articles -> one user. Adds the "authorId" column to "articles".
  // Relation<> keeps TS from emitting UserEntity into decorator metadata:
  // article.entity and user.entity import each other, and in ESM that
  // would read UserEntity before its module has finished loading.
  // Not loaded by default: a query asks for it with relations: { author: true }.
  @ManyToOne(() => UserEntity, (user) => user.articles)
  author: Relation<UserEntity>;

  // The other side of UserEntity.favorites: users who liked this article.
  // No column and no table of its own; lets queries join from an article.
  @ManyToMany(() => UserEntity, (user) => user.favorites)
  favoritedBy: Relation<UserEntity[]>;
}
