# Urban Traffic GraphQL Platform

Mini projet Web Services: supervision de vehicules, trafic, incidents et notifications avec Express.js, GraphQL, PostgreSQL, Angular et PrimeNG.

## Stack

- Backend: Express.js, Apollo GraphQL, Prisma ORM, JWT, zod validation, PostgreSQL, Socket.IO.
- Frontend: Angular standalone app, PrimeNG, Leaflet map.
- Deliverables: Prisma schema/seed, UML, Postman collection, GraphQL examples, Docker Compose, unit tests.

## Structure

```txt
backend
  prisma/schema.prisma
backend/src
  config
  middlewares
  models
  routes
  shared/enums
  tests
  validators
  graphql
  services
  sockets
frontend/src/app
docs
postman
```

## Run With Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:4200
- GraphQL: http://localhost:4000/graphql
- Health: http://localhost:4000/health

If Postman returns `ECONNREFUSED 127.0.0.1:4000`, the backend container is not reachable from the host yet. Start Docker Desktop, run `docker compose up --build` from the project root, and confirm `http://localhost:4000/health` returns `{"status":"ok",...}` before running the GraphQL requests.

Seed users:

- `admin@traffic.local` / `password`
- `operator@traffic.local` / `password`

## Run Locally

Start PostgreSQL first, then:

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm start
```

## Scripts

```bash
npm run build
npm test
npm run dev:backend
npm run dev:frontend
```

Useful Prisma commands:

```bash
cd backend
npm run db:push
npm run db:seed
npm run studio
```

## Assignment Coverage

- Auth service: registration, secure login, JWT, ADMIN/OPERATOR roles.
- Vehicle service: add/list/detail, simulated GPS positions, movement history.
- Traffic service: create zones, measure density, detect congestion, classify low/medium/high.
- Incident service: declare/list/update status, required types and statuses.
- Notification service: send/list/mark as read.
- Bonus: Docker Compose, realtime Socket.IO updates, Angular dashboard, interactive map, unit tests.

GraphQL examples are in [docs/graphql-queries.graphql](docs/graphql-queries.graphql), UML diagrams are in [docs/uml.md](docs/uml.md), and the Docker-ready Postman collection is in [postman/Traffic_GraphQL.postman_collection.json](postman/Traffic_GraphQL.postman_collection.json).
