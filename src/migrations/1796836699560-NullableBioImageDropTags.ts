import { MigrationInterface, QueryRunner } from 'typeorm';

export class NullableBioImageDropTags1796836699560 implements MigrationInterface {
  name = 'NullableBioImageDropTags1796836699560';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "bio" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "bio" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "image" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "image" DROP DEFAULT`,
    );
    // Written by hand: existing users with "" get null, as new ones do.
    await queryRunner.query(`UPDATE "users" SET "bio" = NULL WHERE "bio" = ''`);
    await queryRunner.query(
      `UPDATE "users" SET "image" = NULL WHERE "image" = ''`,
    );
    // Written by hand: GET /tags now reads tags from articles."tagList".
    // migration:generate never drops a table that no entity describes.
    await queryRunner.query(`DROP TABLE "tags"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Same table as in CreateTags; the old tag names are not restored.
    await queryRunner.query(
      `CREATE TABLE "tags" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, CONSTRAINT "UQ_d90243459a697eadb8ad56e9092" UNIQUE ("name"), CONSTRAINT "PK_e7dc17249a1148a1970748eda99" PRIMARY KEY ("id"))`,
    );
    // NOT NULL can't be set back while some rows hold null.
    await queryRunner.query(
      `UPDATE "users" SET "bio" = '' WHERE "bio" IS NULL`,
    );
    await queryRunner.query(
      `UPDATE "users" SET "image" = '' WHERE "image" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "image" SET DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "image" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "bio" SET DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "bio" SET NOT NULL`,
    );
  }
}
