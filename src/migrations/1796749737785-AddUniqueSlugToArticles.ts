import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueSlugToArticles1796749737785 implements MigrationInterface {
  name = 'AddUniqueSlugToArticles1796749737785';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Articles saved before slugs were generated share slug "foo". Give every
    // article whose slug is taken more than once a random 6-character suffix
    // ("foo" -> "foo-3f9a1c"), or the UNIQUE constraint below would fail.
    // Runs in the migration's transaction: if anything fails, nothing changes.
    await queryRunner.query(
      `UPDATE "articles"
       SET "slug" = "slug" || '-' || substr(md5(random()::text || "id"::text), 1, 6)
       WHERE "slug" IN (
         SELECT "slug" FROM "articles" GROUP BY "slug" HAVING count(*) > 1
       )`,
    );
    await queryRunner.query(
      `ALTER TABLE "articles" ADD CONSTRAINT "UQ_1123ff6815c5b8fec0ba9fec370" UNIQUE ("slug")`,
    );
  }

  // Only drops the constraint: the suffixed slugs stay as they are.
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "articles" DROP CONSTRAINT "UQ_1123ff6815c5b8fec0ba9fec370"`,
    );
  }
}
