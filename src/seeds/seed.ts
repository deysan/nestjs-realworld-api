import dataSource from '../config/data-source.js';
import { ArticleEntity } from '../article/article.entity.js';
import { TagEntity } from '../tag/tag.entity.js';
import { UserEntity } from '../user/user.entity.js';

/**
 * Fills a local database with fake data: users, tags, articles, favorites.
 *
 * Run: npm run db:seed (after npm run db:migrate).
 *
 * Unlike the course, this is not a migration and never drops anything:
 * it only adds what is missing (users by email, tags by name, articles by
 * slug), so running it twice changes nothing.
 */

// Every seeded user signs in with this password. Local dev data only.
const SEED_PASSWORD = 'password123';

const users = [
  {
    username: 'alice_demo',
    email: 'alice@seed.test',
    bio: 'Backend developer, writes about NestJS and Postgres.',
    image: 'https://api.realworld.io/images/demo-avatar.png',
  },
  {
    username: 'bob_demo',
    email: 'bob@seed.test',
    bio: 'Frontend developer who likes dragons.',
    image: '',
  },
  {
    username: 'carol_demo',
    email: 'carol@seed.test',
    bio: '',
    image: '',
  },
];

const tags = ['nestjs', 'typescript', 'postgres', 'dragons', 'testing'];

// Fixed slugs (no random suffix) so the script can tell what is already there.
const articles = [
  {
    slug: 'getting-started-with-nestjs',
    title: 'Getting started with NestJS',
    description: 'Modules, controllers and providers in ten minutes',
    body: 'Nest apps are built from modules. Each module groups controllers and providers...',
    tagList: ['nestjs', 'typescript'],
    author: 'alice_demo',
    favoritedBy: ['bob_demo', 'carol_demo'],
    daysAgo: 10,
  },
  {
    slug: 'typeorm-migrations-in-practice',
    title: 'TypeORM migrations in practice',
    description: 'Why synchronize: false and how to generate migrations',
    body: 'synchronize is handy at the start, but it can drop columns with data...',
    tagList: ['postgres', 'typescript'],
    author: 'alice_demo',
    favoritedBy: ['bob_demo'],
    daysAgo: 7,
  },
  {
    slug: 'how-to-train-your-dragon',
    title: 'How to train your dragon',
    description: 'Ever wonder how?',
    body: 'You have to believe in yourself and in your dragon.',
    tagList: ['dragons'],
    author: 'bob_demo',
    favoritedBy: ['alice_demo'],
    daysAgo: 5,
  },
  {
    slug: 'testing-nest-with-vitest',
    title: 'Testing Nest with Vitest',
    description: 'vi.fn() instead of jest.fn()',
    body: 'Nest 12 is ESM only, so the tests run on Vitest...',
    tagList: ['nestjs', 'testing'],
    author: 'carol_demo',
    favoritedBy: [],
    daysAgo: 2,
  },
  {
    slug: 'article-without-tags',
    title: 'An article without tags',
    description: 'Checks that an empty tagList works',
    body: 'Nothing to see here.',
    tagList: [],
    author: 'carol_demo',
    favoritedBy: [],
    daysAgo: 0,
  },
];

const daysAgoToDate = (days: number): Date =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000);

async function seed(): Promise<void> {
  await dataSource.initialize();

  try {
    // One transaction: if anything fails, nothing half-seeded stays behind.
    await dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository(UserEntity);
      const tagRepository = manager.getRepository(TagEntity);
      const articleRepository = manager.getRepository(ArticleEntity);

      const usersByName = new Map<string, UserEntity>();
      for (const data of users) {
        // Look up by email or username: both are unique.
        let user = await userRepository.findOneBy([
          { email: data.email },
          { username: data.username },
        ]);
        if (user && user.email !== data.email) {
          throw new Error(
            `Username "${data.username}" belongs to ${user.email}, not to the seed user`,
          );
        }
        if (!user) {
          // create() + save() so @BeforeInsert hashes the password.
          user = await userRepository.save(
            userRepository.create({ ...data, password: SEED_PASSWORD }),
          );
          console.log(`+ user ${user.username}`);
        }
        usersByName.set(user.username, user);
      }

      for (const name of tags) {
        if (!(await tagRepository.existsBy({ name }))) {
          await tagRepository.save(tagRepository.create({ name }));
          console.log(`+ tag ${name}`);
        }
      }

      for (const { author, favoritedBy, daysAgo, ...data } of articles) {
        if (await articleRepository.existsBy({ slug: data.slug })) {
          continue;
        }

        const date = daysAgoToDate(daysAgo);
        const article = await articleRepository.save(
          articleRepository.create({
            ...data,
            createdAt: date,
            updatedAt: date,
            author: usersByName.get(author),
            favoritesCount: favoritedBy.length,
          }),
        );

        // Favorites live on the user side (UserEntity owns @JoinTable).
        for (const username of favoritedBy) {
          await manager
            .createQueryBuilder()
            .relation(UserEntity, 'favorites')
            .of(usersByName.get(username))
            .add(article);
        }
        console.log(`+ article ${article.slug}`);
      }
    });

    console.log('Seeding done.');
  } finally {
    await dataSource.destroy();
  }
}

await seed();
