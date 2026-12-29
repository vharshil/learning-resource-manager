# Mini Learning Resource Manager

A web app where students browse learning resources, search and filter them, add new ones, and track which ones they have completed.

![The bookshelf](docs/screenshots/01-bookshelf.png)

The page works like a colouring book. Every resource is a blank paper book until it is completed, then it fills with colour. The colour fades as the memory fades, and a review inks it back in. Taller books are harder, each domain has its own colour, and the printed pattern shows the resource type.

## Features

- List of resources with title, description, domain, difficulty, type and link
- Add a resource through a validated form
- Search by title; filter by domain and by difficulty (they combine)
- Mark a resource as completed or pending
- Running total of completed resources
- A visual shelf, where books that do not match the filters are dimmed and clicking a book jumps to its details

### Memory Mode

Most trackers stop at "completed", but finishing something is not the same as remembering it. Memory Mode adds spaced repetition:

1. After completing a resource, the student writes a one-line takeaway.
2. The colour of its book slowly drains, showing an estimate of how much is still remembered.
3. When it reaches 60%, the app asks the student to recall the topic, then reveals the takeaway.
4. "I remembered" lengthens the gap (1, 3, 7, 21, then 60 days). "I forgot" restarts it at 1 day.

The percentage is a simple forgetting-curve estimate, `0.6 ^ (time passed / review gap)`, not a measurement.

To demo it without waiting, complete a resource, run `npm run db:fast-forward -- 1` in `server/`, and refresh the page.

![Memory review](docs/screenshots/06-memory-review.png)

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, plain CSS |
| Backend | Node.js, Express 5 (REST API) |
| Database | PostgreSQL, accessed with `pg` and hand-written SQL |
| Tests | Node's built-in test runner against a real test database |

## Setup

You need [Node.js](https://nodejs.org) 22.12 or newer and [PostgreSQL](https://www.postgresql.org/download/) 14 or newer.

**1. Create the databases.** In `psql` or pgAdmin's query tool, run these one at a time:

```sql
CREATE DATABASE learning_resources;
CREATE DATABASE learning_resources_test; -- only needed for the tests
```

**2. Install dependencies** from the project root:

```bash
npm run install:all
```

**3. Configure the backend.** Copy `server/.env.example` to `server/.env` and replace `your_password` with your PostgreSQL password. `API_PORT` must match the proxy address in `client/vite.config.js`.

**4. Create the table and sample data:**

```bash
cd server
npm run db:setup
```

**5. Start both parts,** each in its own terminal:

```bash
# Terminal 1
cd server
npm run dev
```

```bash
# Terminal 2
cd client
npm run dev
```

Open http://localhost:5173.

## Tests

```bash
cd server
npm test
```

The tests empty the database in `TEST_DATABASE_URL`, and refuse to run if it is the same as `DATABASE_URL`.

## Project structure

```
client/src/
  api/          All calls to the backend
  components/   What appears on screen
  hooks/        Data loading and debouncing
  utils/        Form checks in the browser
server/
  db/           Schema, sample data and setup script
  src/
    routes/       URL -> controller
    controllers/  Validate, call the model, respond
    validators/   Input rules
    models/       All SQL
    middleware/   404 and error responses
    utils/        Error class and review schedule
  tests/        API tests
```

## Database schema

One table, `resources`. The full definition is in [`server/db/schema.sql`](server/db/schema.sql).

| Column | Type | Rules |
| --- | --- | --- |
| `id` | INTEGER | Primary key, generated |
| `title` | VARCHAR(150) | Required |
| `description` | VARCHAR(1000) | Required |
| `domain` | VARCHAR(30) | `DSA`, `Web Development` or `AI/ML` |
| `difficulty` | VARCHAR(20) | `Beginner`, `Intermediate` or `Advanced` |
| `resource_type` | VARCHAR(20) | `Article`, `Video`, `Course`, `Book`, `Documentation` or `Practice` |
| `url` | VARCHAR(2048) | Required, unique |
| `status` | VARCHAR(10) | `pending` (default) or `completed` |
| `takeaway` | VARCHAR(300) | Optional one-line note |
| `review_stage` | INTEGER | Position in the review schedule, starts at 0 |
| `last_reviewed_at` | TIMESTAMPTZ | Empty while pending |
| `next_review_at` | TIMESTAMPTZ | Empty while pending |
| `created_at` | TIMESTAMPTZ | Set on insert |
| `updated_at` | TIMESTAMPTZ | Set on insert and on every change |

## REST API

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| GET | `/api/resources` | List. Optional `search`, `domain`, `difficulty` | 200 |
| GET | `/api/resources/stats` | `{ total, completed, pending, due }` | 200 |
| GET | `/api/resources/:id` | One resource | 200 |
| POST | `/api/resources` | Add a resource | 201 |
| PATCH | `/api/resources/:id/status` | Body: `{ "status": "completed" }` | 200 |
| PATCH | `/api/resources/:id/takeaway` | Body: `{ "takeaway": "..." }` | 200 |
| GET | `/api/resources/reviews` | Resources due for review | 200 |
| POST | `/api/resources/:id/reviews` | Body: `{ "remembered": true }` | 200 |

Errors return `{ "message": "..." }`, plus `fields` when specific form fields are wrong. Codes used: 400 invalid input, 404 not found, 409 duplicate URL or review not due yet, 413 body too large, 500 unexpected.

## Design decisions

- **One learner.** The brief does not mention accounts, so progress is a `status` column on the resource. With several students it would move to a `progress (user_id, resource_id, status)` table.
- **Memory is calculated when it is read,** from two timestamps, so no background job has to update it.
- **Filtering happens in SQL,** so the browser only downloads matching rows.
- **Input is checked three times:** in the form for quick feedback, in the API for security, and in the database as a last line of defence.

## Deployment (optional)

The Express server also serves the built frontend, so one web service is enough. On a host such as Render:

1. Create a PostgreSQL database and copy its connection string.
2. Create a Node web service from this repository with build command `npm run build` and start command `npm start`.
3. Set `DATABASE_URL` to the connection string.
4. Once, from your own computer, put the hosted connection string in `server/.env` and run `npm run db:setup`.

## Use of AI

The assignment allows AI tools. Claude, an AI assistant, was used to generate most of the code, the interface design, the tests and this documentation. It also proposed Memory Mode and the bookshelf idea, after being asked for a standout feature and a more creative interface.

## Screenshots

| Resource cards | Search and filter |
| --- | --- |
| ![Resource cards](docs/screenshots/02-resource-cards.png) | ![Search and filter](docs/screenshots/03-search-and-filter.png) |

| Form validation | Add a resource |
| --- | --- |
| ![Form validation](docs/screenshots/04-form-validation.png) | ![Add a resource](docs/screenshots/05-add-resource.png) |

| Memory review | Mobile |
| --- | --- |
| ![Memory review](docs/screenshots/06-memory-review.png) | <img src="docs/screenshots/07-mobile.png" alt="Mobile layout" width="260"> |
