# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server with hot-reload (nodemon)
npm start          # Start production server
npm test           # Run all tests (vitest run)
npm run format     # Format code with Prettier
npm run populate   # Seed the database with initial data
```

To run a single test file:
```bash
npx vitest run tests/unit/controllers/authController.test.js
```

## Architecture

**Entry point flow:** `main.js` → loads env, connects MongoDB (`db.js`), starts Express (`server.js` → `src/app.js`)

**Request flow:** Routes → Controllers → Services → Mongoose Models → MongoDB

```
src/
├── app.js            # Express app: middleware stack + route mounting
├── routes/           # Route definitions (auth, threads, subreddits, comments, votes)
├── controllers/      # Request/response handling, delegates to services
├── services/         # Business logic layer (all DB queries live here)
├── models/           # Mongoose schemas (User, Thread, Subreddit, Comment)
├── middleware/       # authHandler (JWT verification), errorHandler (centralized)
└── utils/            # createAppError — standardized error objects
```

**Auth:** JWT-based. `authHandler` middleware validates the Bearer token and attaches `req.user`. Protected routes import and apply this middleware individually.

**Error handling:** Controllers throw via `createAppError(message, statusCode)`. The centralized `errorHandler` in `src/middleware/` catches all errors and formats the response (includes stack trace in development).

**Voting:** Threads and Comments share a voting pattern — both have `upvotedBy[]`, `downvotedBy[]`, and `voteCount` fields on the schema. Vote logic lives in `src/services/voteService.js`.

## Testing

Tests use Vitest + Supertest. `tests/setup.js` spins up an in-memory MongoDB instance (mongodb-memory-server) — this is why test timeouts are set to 60 seconds.

- `tests/integration/` — full HTTP request tests against the in-memory DB
- `tests/unit/` — isolated tests for controllers, services, and middleware

## Environment Variables

Copy `.env.example` to `.env`:
- `MONGODB_URI` — MongoDB connection string
- `PORT` — server port (default 3000)
- `JWT_SECRET` — secret for signing JWTs
