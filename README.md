# NestJS RealWorld API

[![CI](https://github.com/deysan/nestjs-realworld-api/actions/workflows/ci.yml/badge.svg)](https://github.com/deysan/nestjs-realworld-api/actions/workflows/ci.yml)

A backend for **Conduit**, a Medium-like blogging platform, built to the [RealWorld](https://docs.realworld.show/) spec with NestJS, TypeORM and PostgreSQL. Any RealWorld frontend can run on top of it.

It passes all 13 files of the official [RealWorld API test suite](https://github.com/realworld-apps/realworld/tree/main/specs/api/hurl).

**Live API:** https://nestjs-realworld-api-s48s.onrender.com/api, with interactive docs at [`/api/docs`](https://nestjs-realworld-api-s48s.onrender.com/api/docs) (or try [`/api/articles`](https://nestjs-realworld-api-s48s.onrender.com/api/articles) or [`/api/tags`](https://nestjs-realworld-api-s48s.onrender.com/api/tags)). Hosted on Render's free plan with PostgreSQL on Neon: after a while without requests the server sleeps, and the first request can take up to a minute.

Started as a learning project for the Udemy course *"NestJS: Building Real Project API From Scratch"*, then finished past the course: comments, the RealWorld error format, Docker and the official tests.

## Stack

- [NestJS](https://nestjs.com/) 12 (ESM) + TypeScript
- PostgreSQL + [TypeORM](https://typeorm.io/), schema changed only through migrations
- JWT authentication (`Authorization: Token <jwt>`)
- Validation with `class-validator`; errors in the RealWorld format
- Vitest, oxlint, Prettier
- OpenAPI docs with Swagger UI (`@nestjs/swagger` and its CLI plugin)
- Docker and Docker Compose
- GitHub Actions: lint, build, unit and e2e tests, the official API tests and a Docker build on every push and pull request
- Deployed on [Render](https://render.com/) (Docker) with [Neon](https://neon.com/) PostgreSQL

## Features

- Users: sign up, sign in, read and update the current user
- Profiles: view, follow and unfollow
- Articles: create, read, update, delete; unique slugs; filters by tag, author and favorited user; pagination
- Feed: articles by the users you follow
- Favorites, with a stored `favoritesCount`
- Comments: add, list, delete (author only)
- Tags: every tag used by articles, most used first

## API

All routes start with `/api`. 🔒 needs a token; 🔓 works with or without one.

| Method | Route | Auth |
| --- | --- | --- |
| `POST` | `/users` | |
| `POST` | `/users/login` | |
| `GET`, `PUT` | `/user` | 🔒 |
| `GET` | `/profiles/:username` | 🔓 |
| `POST`, `DELETE` | `/profiles/:username/follow` | 🔒 |
| `GET` | `/articles?tag=&author=&favorited=&limit=&offset=` | 🔓 |
| `GET` | `/articles/feed?limit=&offset=` | 🔒 |
| `POST` | `/articles` | 🔒 |
| `GET` | `/articles/:slug` | 🔓 |
| `PUT`, `DELETE` | `/articles/:slug` | 🔒 author |
| `POST`, `DELETE` | `/articles/:slug/favorite` | 🔒 |
| `GET` | `/articles/:slug/comments` | 🔓 |
| `POST` | `/articles/:slug/comments` | 🔒 |
| `DELETE` | `/articles/:slug/comments/:id` | 🔒 author |
| `GET` | `/tags` | |

Interactive docs (Swagger UI) are at `/api/docs`, the OpenAPI JSON at `/api/docs-json`. To try routes that need a user, sign up or log in, copy `user.token`, press **Authorize** and enter `Token <your token>`.

Errors follow the [RealWorld error spec](https://docs.realworld.show/specifications/backend/error-handling/): `{ "errors": { "field": ["message"] } }` with 401, 403, 404, 409 or 422.

## Getting started

Requires Node.js 24 and PostgreSQL.

```bash
npm install
cp .env.example .env   # then fill in DB_PASSWORD and JWT_SECRET
npm run db:migrate
npm run db:seed        # optional demo data
npm run start:dev
```

The API runs on http://localhost:3000/api (e.g. `GET /api/tags`).

### With Docker

Copy `.env.example` to `.env`, fill in `DB_PASSWORD` and `JWT_SECRET`, then:

```bash
docker compose up --build
```

This starts PostgreSQL and the API; pending migrations run on startup.

### Environment

| Variable | Description |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Local PostgreSQL connection |
| `DATABASE_URL` | Alternative to `DB_*`: one connection string for hosted Postgres (add `?sslmode=require`) |
| `JWT_SECRET` | Secret for signing tokens |
| `CORS_ORIGIN` | Comma-separated frontend origins; unset = any origin |
| `PORT` | HTTP port, default `3000` |

## Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start in watch mode |
| `npm run build` | Compile to `dist/` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:revert` | Undo the last migration |
| `npm run db:seed` | Add demo users and articles (password `password123`); safe to run again |
| `npm run lint` | Lint the code |
| `npm run format:check` | Check formatting with Prettier |
| `npm test` | Unit tests |
| `npm run test:e2e` | End-to-end tests |

## Official API tests

The RealWorld project ships a [Hurl](https://hurl.dev/) suite that checks every endpoint, status code and error body. With the API running on port 3000:

```bash
git clone --depth 1 https://github.com/realworld-apps/realworld.git
cd realworld/specs/api
HOST=http://localhost:3000 ./run-api-tests-hurl.sh
```

The tests create their own users and articles, so run them against a database you don't mind filling. CI runs the same suite on every push, against a fresh Postgres.

## Project structure

```
src/
  article/     articles, feed, favorites
  comment/     comments on articles
  profile/     profiles and follows
  tag/         tags, read from articles
  user/        sign-up, login, current user, auth middleware and guard
  config/      database settings for the app and the TypeORM CLI
  migrations/  schema changes
  pipes/       validation errors in the RealWorld format
  seeds/       demo data
```

## License

[MIT](LICENSE)
