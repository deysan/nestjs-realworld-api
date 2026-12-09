import { DataSource } from 'typeorm';
import { databaseOptions } from './database.options.js';

// Used only by the TypeORM CLI (migration:generate / run / revert, schema:drop).
// The CLI does not start Nest, so env comes from `node --env-file=.env`
// locally, or from the container/host env in production,
// and it runs against compiled files in dist/ (hence *.js globs).
export default new DataSource({
  ...databaseOptions((key) => process.env[key]),
  // dist/config -> dist/**/*.entity.js
  entities: [`${import.meta.dirname}/../**/*.entity.js`],
  // dist/config -> dist/migrations/*.js
  migrations: [`${import.meta.dirname}/../migrations/*.js`],
});
