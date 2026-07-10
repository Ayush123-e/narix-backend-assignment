# Sprint Board API

A robust, production-grade NestJS and Prisma (PostgreSQL) backend API for managing sprint boards. It includes strict task status transitions, global error filters, query optimizations, and a containerized Docker setup.

---

## Tech Stack

- **Core Framework**: NestJS (v10) with TypeScript (Strict Mode)
- **ORM & Database**: Prisma (v6) with PostgreSQL
- **Validation & Transformation**: `class-validator` & `class-transformer`
- **Documentation**: Swagger/OpenAPI (v7)
- **Containerization**: Docker & Docker Compose
- **Testing**: Jest

---

## Modular Folder Structure

```text
src/
├── main.ts
├── app.module.ts
├── prisma/
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── common/
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── interceptors/
│       └── transform.interceptor.ts
├── projects/
│   ├── dto/
│   │   ├── create-project.dto.ts
│   │   └── update-project.dto.ts
│   ├── entities/
│   │   └── project.entity.ts
│   ├── projects.controller.ts
│   ├── projects.module.ts
│   └── projects.service.ts
└── tasks/
    ├── dto/
    │   ├── create-task.dto.ts
    │   ├── update-task.dto.ts
    │   ├── update-task-status.dto.ts
    │   └── get-project-tasks-query.dto.ts
    ├── entities/
    │   └── task.entity.ts
    ├── tasks.controller.ts
    ├── tasks.module.ts
    ├── tasks.service.ts
    └── tasks.service.spec.ts
```

---

## Quick Start: Running with Docker Compose

Running the entire stack (PostgreSQL + NestJS API + Migrations + Database Seeding) is fully automated with a single command.

### 1. Build and Start Services
```bash
docker compose up --build
```
*This command compiles the NestJS app inside a multi-stage Docker image, starts the PostgreSQL database container, runs Prisma schema migrations, pre-seeds sample data, and starts the API server.*

### 2. Access the Application
- **API Server URL**: `http://localhost:3000`
- **Interactive Swagger Docs**: `http://localhost:3000/docs`

---

## Manual Local Development Setup

If you prefer to run PostgreSQL and NestJS locally:

### 1. Configure Environment Variables
Copy the template `.env.example` file to `.env`:
```bash
cp .env.example .env
```
Update the `DATABASE_URL` in `.env` with your PostgreSQL server connection details:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/sprint_board_db?schema=public"
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Sync Schema & Generate Client
```bash
npx prisma db push
```

### 4. Run Sample Data Seeding
Pre-populate the database with 2 default Projects and 10 sample Tasks spread across different statuses:
```bash
npx prisma db seed
```

### 5. Start NestJS Development Server
```bash
npm run start:dev
```

---

## Running Unit Tests

To run Jest unit tests focused on status-transition constraints:
```bash
npm run test
```

---

## Major Architectural Decisions

### 1. State Transition Engine (Status State Machine)
- We implemented a strict status validation engine inside `TasksService`.
- Allowed transitions: `todo -> in_progress -> done` (and backward moves like `done -> todo`).
- Blocked transitions: `todo -> done` directly is forbidden and automatically throws a `409 ConflictException`.
- Status changes are isolated inside a dedicated `PATCH /tasks/:id/status` endpoint to prevent bypass.

### 2. Standardized Global Response & Error Envelopes
- **Successful Response**: Handled by a global interceptor (`transform.interceptor.ts`) wrapping success returns into:
  ```json
  { "success": true, "statusCode": 200, "data": { ... } }
  ```
- **Error Exceptions**: Handled by a global filter (`http-exception.filter.ts`) mapping any HTTP exception into a clean, uniform shape:
  ```json
  { "success": false, "statusCode": 409, "message": "Transition forbidden", "error": "Conflict", "timestamp": "...", "path": "..." }
  ```
  *Note: Internal system error stack traces are automatically hidden in production to ensure security.*

### 3. Optimized Database Query Indexing
- Database indexes are applied on `projectId`, `status`, `priority`, and `assignee` in the `Task` model.
- Crucial for fast query resolution when using filters, search, and sorting under `GET /projects/:id/tasks`.

---

## API Testing

We have committed a REST Client specification file `api-requests.http` in the root directory of this project. It contains pre-formatted requests, route variables, and payloads for all 10 API endpoints.

- You can run these routes directly in VS Code using the **REST Client** extension or via any standard HTTP client tool (like IntelliJ HTTP Client).
- Alternatively, you can use the interactive Swagger UI at `http://localhost:3000/docs` while the Docker containers are running.
---

## Anything You Knowingly Left Incomplete

As instructed in the brief, we prioritized completing a 100% robust and clean core rather than partial stretch goals. The following stretch goals were knowingly left incomplete:
1. **API-key guard / rate limiting**: Left out to keep the endpoints easily testable for the reviewer without requiring authentication headers.
2. **Soft delete with restore**: The delete endpoint (`DELETE /tasks/:id`) performs a hard delete using Prisma's cascade delete behaviors, keeping the database footprint clean.

