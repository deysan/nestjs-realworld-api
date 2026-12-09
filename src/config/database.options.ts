import type { DataSourceOptions } from 'typeorm';

/** Reads an env variable; undefined when it is not set. */
export type EnvGetter = (key: string) => string | undefined;

/**
 * Database connection settings shared by:
 * - Nest app (src/config/typeorm.config.ts)
 * - TypeORM CLI (src/config/data-source.ts)
 *
 * Two ways to connect:
 * - DATABASE_URL, one connection string as hosted Postgres (Neon, Supabase,
 *   Render) gives it. SSL is set in the string itself: `?sslmode=require`.
 * - DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME for local Postgres.
 */
export const databaseOptions = (getEnv: EnvGetter) => {
  const required = (key: string): string => {
    const value = getEnv(key);
    if (value === undefined || value === '') {
      throw new Error(`Missing env variable: ${key}`);
    }
    return value;
  };

  const url = getEnv('DATABASE_URL');
  const connection = url
    ? { url }
    : {
        host: required('DB_HOST'),
        port: Number(required('DB_PORT')),
        username: required('DB_USERNAME'),
        password: required('DB_PASSWORD'),
        database: required('DB_NAME'),
      };

  return {
    type: 'postgres',
    ...connection,
    // Schema is changed only through migrations now.
    synchronize: false,
  } satisfies DataSourceOptions;
};
