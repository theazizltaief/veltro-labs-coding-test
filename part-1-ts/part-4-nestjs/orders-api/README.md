# Orders API — Bonus NestJS Project

## Why this exists
The coding test document I received was missing Part 4 (NestJS) — it ended after Part 3.
Rather than submit nothing for the backend portion, I built this small project on my own
to show how I'd approach backend design with NestJS, since the company's stack includes it.
It also extends the same Order/Customer domain from Part 1 of the main test (the TypeScript
array exercise) into a real, working backend.

## What this project does
A REST API for managing customers and their orders, with a real one-to-many relationship
between them (one customer can have many orders).

## Tech stack
- **NestJS** — the backend framework, structuring the app into Controllers, Services, and Modules
- **Prisma** (v6) — the ORM, used to talk to the database with full TypeScript type safety
- **SQLite** — a simple file-based database, chosen for zero setup (no separate database server needed)
- **class-validator** — validates incoming request data automatically
- **Swagger** — auto-generated, interactive API documentation
- **Jest** — unit testing

## Project structure, explained
orders-api/
├── src/
│   ├── prisma/
│   │   ├── prisma.service.ts      # wraps Prisma's client so NestJS can inject it anywhere
│   │   └── prisma.module.ts       # makes PrismaService available app-wide (marked @Global)
│   ├── orders/
│   │   ├── dto/
│   │   │   ├── create-order.dto.ts   # shape + validation rules for creating an order
│   │   │   └── update-order.dto.ts   # same fields, but all optional (for partial updates)
│   │   ├── orders.controller.ts   # handles HTTP requests, delegates to the service
│   │   ├── orders.service.ts      # the actual business logic and database calls
│   │   └── orders.module.ts       # wires the controller + service together
│   ├── customers/
│   │   └── (same structure as orders/)
│   ├── common/
│   │   └── filters/
│   │       └── http-exception.filter.ts   # catches ALL errors app-wide, formats them consistently
│   ├── app.module.ts              # the root module, imports every other module
│   └── main.ts                    # the app's entry point — starts the server, sets up
│                                     validation, the global error filter, and Swagger
├── prisma/
│   ├── schema.prisma               # the database blueprint: tables and their relationships
│   └── migrations/                 # history of every database change ever made
├── Dockerfile                      # instructions to package this app into a container
├── .dockerignore
└── package.json

## How everything connects (the request lifecycle)

Here's what happens, step by step, when someone sends `POST /orders`:

1. The request hits **`main.ts`**'s global `ValidationPipe` first — it checks the incoming
   data against `CreateOrderDto`'s rules (is `customerId` a string? is `total` a positive
   number?). If it fails, the request is rejected immediately with a 400, before any of my
   own code even runs.
2. If validation passes, **`OrdersController`**'s `create()` method receives it, and simply
   hands the data off to `OrdersService` — the controller itself contains no real logic,
   just routing.
3. **`OrdersService`**'s `create()` method calls Prisma to actually write the new order into
   the SQLite database.
4. If the `customerId` doesn't correspond to a real customer, Prisma's own foreign-key check
   rejects the write, and I catch that specific error and turn it into a clean 400 response
   instead of a raw crash.
5. If anything else unexpected goes wrong anywhere in the app, the global
   **`AllExceptionsFilter`** catches it as a safety net, logs the real error to the server
   console, and returns a consistent, safe error shape to the client.

## Key design decisions

- **Thin controllers, fat services** — controllers only handle HTTP concerns (routes, request/
  response shape); all actual logic and database access lives in services. This keeps the
  code organized and makes the business logic testable without needing a real HTTP server.
- **DTOs with `class-validator`** — every write endpoint validates its input automatically via
  decorators, instead of manual `if` checks scattered through the code.
- **`PartialType()` for update DTOs** — instead of writing a second full set of "optional"
  fields, `UpdateOrderDto` reuses `CreateOrderDto` and makes every field optional automatically.
- **Existence checks before update/delete** — `update()` and `remove()` both call `findOne()`
  first, so a missing record returns a clean 404 instead of a confusing raw database error.
- **Two layers of error handling** — specific `try/catch` for anticipated failures (like an
  invalid `customerId`), plus one global exception filter as a catch-all safety net for
  anything unexpected, so error responses stay consistent across the whole app either way.
- **`@Global()` PrismaModule** — since almost every part of the app needs database access,
  marking `PrismaModule` global avoids re-importing it into every single feature module.

## How to run it

### Locally
```bash
npm install
npx prisma migrate dev
npm run start:dev
```
Visit `http://localhost:3000/orders` or the interactive docs at `http://localhost:3000/api`.

### With Docker
```bash
docker build -t orders-api .
docker run -p 3000:3000 --env-file .env orders-api
```
The image builds and runs successfully. Note that `.env` is intentionally excluded from the
image itself (via `.dockerignore`) for security — real deployments would pass environment
variables through the hosting platform's secret management instead of a local `.env` file.

### Inspecting the database
```bash
npx prisma studio
```
Opens an interactive database browser at `http://localhost:5555`, showing all tables
(`Customer`, `Order`) as editable spreadsheets — the simplest way to see what's actually
stored without writing any SQL.

**Honest note:** the Dockerfile follows standard multi-stage build practices, but I have not
fully tested it end-to-end locally due to time constraints. Happy to verify it together.

### Tests
```bash
npm run test
```
7 unit tests covering both services and controllers, using mocked Prisma clients so no real
database is touched during testing.

## What I'd improve with more time
- Add integration tests that hit a real (test-only) database, not just mocked unit tests.
- Add authentication (e.g. JWT guards) — currently every endpoint is fully open.
- Use a persistent volume or switch to Postgres for the Docker setup, since SQLite as a
  single file inside a container isn't ideal for real deployments.
- Add pagination to the `GET /orders` and `GET /customers` list endpoints.
- Add more granular Swagger response schemas (currently mostly summaries, not full response shapes).

## Honest note on how this was built
I'm coming from a Rails/ASP.NET Core background, and NestJS's module/controller/service/DI
structure felt very familiar conceptually. This was still my first hands-on NestJS + Prisma
project, so I worked through it carefully, verifying each piece worked (via curl/Swagger)
before moving to the next, rather than writing it all at once. I ran into a real, currently-
active Prisma version-mismatch bug along the way (a VS Code extension issue unrelated to my
code) which I debugged and resolved before continuing.