# cohort-10-mern-17286-azhar

Cohort 10 — MERN (NodeJS + ReactJS) assignment: **Notes App**

**Author:** Azhar Rafi

A full-stack web app where users sign up, log in, and create, edit and delete their own
private notes with a rich text editor.

## Tech stack

| Part | Technology |
|---|---|
| Backend | Node.js + Express (JavaScript, CommonJS) |
| Database | MySQL 8 (`mysql2` connection pool) |
| Logging | Pino (`pino`, `pino-http`, `pino-pretty` in development) |
| Security | `helmet`, `cors` (only `CLIENT_URL`) |
| Auth | JWT (`jsonwebtoken`) + `bcrypt` password hashing |
| Validation | `zod` |
| HTML sanitizing | `sanitize-html` |
| Frontend | React 19 + Vite, React Router, Axios, `prop-types` |

## Project structure

```
backend/
  sql/schema.sql        database tables
  scripts/dbInit.js     applies schema.sql (npm run db:init)
  src/
    config/             env.js (reads .env), db.js (MySQL pool)
    controllers/        read request -> call service -> send response
    services/           business logic
    repositories/       the only place with SQL (parameterized queries)
    middleware/         http logger, auth, validation, 404 handler, global error handler
    routes/             Express routers
    validators/         zod request schemas
    utils/              logger, AppError, asyncHandler, token (JWT)
    container.js        wires pool -> repositories -> services
    app.js              builds the Express app
    server.js           starts the server
frontend/
  src/
    api/                Axios client (token + 401 interceptors), auth API calls
    context/            AuthContext, AuthProvider, useAuth hook
    components/         ProtectedRoute, GuestRoute, Header, FormField, Alert, Spinner
    hooks/              useForm (shared by Log In and Sign Up)
    pages/              Login, Signup, Dashboard
    utils/              client-side form validation
    App.jsx             routes
    main.jsx            entry point
```

Request flow: **Routes → Controllers → Services → Repositories → MySQL**

## Setup

### Requirements
- Node.js 22.12 or newer (required by `sanitize-html` 2.19, the release with the latest security fixes)
- MySQL 8 (local install or Docker)

### 1. Start MySQL with Docker (optional)

```bash
docker run -d --name notes-mysql -p 3306:3306 \
  -v notes-mysql-data:/var/lib/mysql --restart unless-stopped \
  -e MYSQL_ROOT_PASSWORD=<root-password> \
  -e MYSQL_DATABASE=notes_app \
  -e MYSQL_USER=notes_user \
  -e MYSQL_PASSWORD=<app-password> \
  mysql:8.0
```

### 2. Configure environment variables

```bash
cd backend
cp .env.example .env   # then edit .env
```

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development`, `production` or `test` | `development` |
| `LOG_LEVEL` | Pino log level | `info` |
| `CLIENT_URL` | Frontend URL allowed by CORS | `http://localhost:5173` |
| `DB_HOST` / `DB_PORT` | MySQL host and port | `localhost` / `3306` |
| `DB_USER` / `DB_PASSWORD` | MySQL credentials | — |
| `DB_NAME` | Database name | `notes_app` |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | `true` only for a local MySQL 8 without SSL | `false` |
| `JWT_SECRET` | Long random secret for signing tokens | — |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |

`.env` is git-ignored. Never commit real secrets; only `.env.example` is committed.

### 3. Install and create the tables

```bash
cd backend
npm install
npm run db:init
```

## Database schema

`backend/sql/schema.sql`

**users**

| Column | Type |
|---|---|
| id | INT AUTO_INCREMENT PRIMARY KEY |
| name | VARCHAR(100) NOT NULL |
| email | VARCHAR(150) NOT NULL UNIQUE |
| password_hash | VARCHAR(255) NOT NULL |
| created_at | TIMESTAMP DEFAULT CURRENT_TIMESTAMP |

**notes**

| Column | Type |
|---|---|
| id | INT AUTO_INCREMENT PRIMARY KEY |
| user_id | INT NOT NULL, FOREIGN KEY → users(id) ON DELETE CASCADE, indexed |
| title | VARCHAR(200) NOT NULL |
| content | LONGTEXT |
| created_at | TIMESTAMP DEFAULT CURRENT_TIMESTAMP |
| updated_at | TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

## Running the backend

```bash
cd backend
npm run dev     # development, restarts on file changes (node --watch)
npm start       # normal start
```

The API runs at `http://localhost:5000/api`. Health check: `GET /api/health`.

## Running the frontend

```bash
cd frontend
npm install
cp .env.example .env   # optional: only needed to change the API URL
npm run dev            # http://localhost:5173
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

The frontend must run on the URL set as `CLIENT_URL` in `backend/.env` (CORS).
Other scripts: `npm run build` (production build), `npm run lint` (oxlint).

How auth works in the frontend:
- `AuthProvider` keeps the logged-in user; the JWT is stored in `localStorage` and the
  session is restored on refresh with `GET /api/auth/me`.
- The Axios instance adds `Authorization: Bearer <token>` to every request. If the server
  answers `401` to a request that sent a token, the user is logged out.
- `ProtectedRoute` sends logged-out users to `/login`; `GuestRoute` sends logged-in users
  away from `/login` and `/signup` to the dashboard.

## Logging and error handling

- `src/utils/logger.js` is the single Pino logger. Passwords, the `Authorization` header and
  cookies are redacted.
- `pino-http` logs every request and response (method, URL, status code, response time).
- `AppError` (`message`, `statusCode`, `isOperational`) is used for expected errors.
- One global error middleware (registered last) logs every error with its stack trace and
  returns `{ "success": false, "message": "..." }`. Unexpected errors return a generic
  `500 Internal server error` so internal details are never leaked.
- Unknown routes return `404`. Invalid JSON returns `400`. Duplicate entries return `409`.
- `server.js` logs `unhandledRejection` and `uncaughtException` before exiting.

## API

Base URL: `http://localhost:5000/api`. Protected routes need the header
`Authorization: Bearer <token>`.

### Auth

| Method | Route | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/auth/signup` | — | `{ name, email, password }` | `201` `{ user, token }` |
| POST | `/auth/login` | — | `{ email, password }` | `200` `{ user, token }` |
| POST | `/auth/logout` | ✔ | — | `200` |
| GET | `/auth/me` | ✔ | — | `200` `{ user }` |

Validation rules: valid email, password at least 6 characters, name required (max 100).
Errors: `400` validation, `401` wrong credentials or missing/invalid token, `409` email
already registered. `password_hash` is never returned. JWTs are stateless, so logout is
logged on the server and the client deletes its token.

### Notes (all routes need auth)

| Method | Route | Body | Success |
|---|---|---|---|
| GET | `/notes` | — | `200` `{ notes }` (newest first) |
| GET | `/notes/:id` | — | `200` `{ note }` |
| POST | `/notes` | `{ title, content }` | `201` `{ note }` |
| PUT | `/notes/:id` | `{ title, content }` | `200` `{ note }` |
| DELETE | `/notes/:id` | — | `200` |

- Every query filters by **both** the note id and the logged-in user's id, so a note that
  belongs to another user returns `404 Note not found`.
- `title` is required (max 200 characters). `content` is HTML from the rich text editor and is
  cleaned with `sanitize-html` before saving (scripts, event handlers and `javascript:` links
  are removed).
- An id that is not a positive number returns `400 Invalid note id`.

## API response format

```json
{ "success": true, "data": { } }
{ "success": false, "message": "Error description" }
```
