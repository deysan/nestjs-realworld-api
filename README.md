# NestJS RealWorld API

Pet project: a Medium-like blogging platform API (based on the [RealWorld](https://github.com/gothinkster/realworld) spec), built step by step while learning [NestJS](https://nestjs.com/).

Built while going through the Udemy course *"NestJS: Building Real Project API From Scratch"*.

## Stack

- NestJS + TypeScript
- (planned) PostgreSQL + TypeORM
- (planned) JWT authentication

## Roadmap

- [x] Project setup
- [ ] Database & config
- [ ] Tags
- [ ] Users: registration, login, auth middleware
- [ ] Articles: CRUD, slugs
- [ ] Favorites & feed
- [ ] Profiles & follows
- [ ] Comments

## Getting started

```bash
npm install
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
| `npm run db:seed` | Add demo users, tags and articles (password `password123`); safe to run again |
| `npm run lint` | Lint the code |
| `npm test` | Unit tests |
| `npm run test:e2e` | End-to-end tests |
