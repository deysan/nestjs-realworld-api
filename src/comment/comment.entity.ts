import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { ArticleEntity } from '../article/article.entity.js';
import { UserEntity } from '../user/user.entity.js';

@Entity({ name: 'comments' })
export class CommentEntity {
  // The API sends this id: DELETE /articles/:slug/comments/:id uses it.
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  body: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  // Comments are never edited (no PUT in the spec), so it stays equal to
  // createdAt; the API still sends it.
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  // Adds "articleId". Deleting an article deletes its comments too (CASCADE),
  // or the database would refuse to delete an article that has comments.
  // No inverse side on ArticleEntity: nothing loads comments from an article.
  // Indexed: the list of comments is always read by article.
  @Index()
  @ManyToOne(() => ArticleEntity, { nullable: false, onDelete: 'CASCADE' })
  article: Relation<ArticleEntity>;

  // Adds "authorId". A deleted user takes their comments along.
  @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'CASCADE' })
  author: Relation<UserEntity>;
}
