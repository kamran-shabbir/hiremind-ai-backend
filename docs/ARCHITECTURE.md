# Architecture: hiremind-ai-backend

## Module layout
```
src/
  main.ts               Bootstrap (logger, config, listen)
  app.setup.ts          Shared HTTP config: prefix /api, URI versioning, helmet, CORS, ValidationPipe, error filter, Swagger
  app.module.ts         Root module: Config (Zod-validated), Throttler (global guard), feature modules
  config/               Environment schema and validation
  common/
    filters/            AllExceptionsFilter → standard error envelope
    middleware/         Request ID propagation (X-Request-Id)
    guards/ decorators/ Auth guards, roles decorator (added with the auth feature)
  modules/<feature>/
    <feature>.controller.ts   HTTP only: routing, DTO validation, Swagger docs
    <feature>.service.ts      Business logic, transactions
    <feature>.repository.ts   Data access via Prisma
    dto/                      class-validator request/response DTOs
    *.spec.ts                 Unit tests
prisma/                 schema.prisma and migrations
test/                   e2e tests (Supertest)
```

## Request lifecycle
`Request-ID middleware → Helmet/CORS → ThrottlerGuard → (AuthGuard → RolesGuard) → ValidationPipe → Controller → Service → Repository → Prisma`
Every error is converted by `AllExceptionsFilter`; 5xx details are logged, never returned.

## Planned cross-cutting modules
| Concern | Approach |
|---|---|
| Auth | JWT access (15m) + rotating refresh tokens (hashed in DB) |
| RBAC | `@Roles()` decorator + `RolesGuard`, permissions per role |
| Jobs | BullMQ queues on Redis, processors in `modules/<x>/<x>.processor.ts` |
| AI calls | `AiServiceClient` (HTTP, `X-Internal-Api-Key`, timeouts, retries) |
| Uploads | Size/MIME allow-list, stored outside the web root / object storage |
| Logging | Nest ConsoleLogger (JSON in production) with requestId |
