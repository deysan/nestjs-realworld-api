import {
  BeforeUpdate,
  Column,
  Entity,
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
  // eager: every find() of an article also loads its author (one JOIN),
  // because the article response always shows the author's profile.
  // Works with find/findOne only, not with createQueryBuilder.
  @ManyToOne(() => UserEntity, (user) => user.articles, { eager: true })
  author: Relation<UserEntity>;
}
