# API contracts

Implemented public endpoints:

| Request | Success | Failure |
| --- | --- | --- |
| `GET /health` | `200 {"service":"bath-kokka-api","status":"ok"}` | None expected |
| `GET /health/db` | `200 {"service":"bath-kokka-api","status":"ok","database":"ok"}` | `503 {"error":{"code":"DB_UNAVAILABLE","message":"Database health check failed"}}` |
| `GET /api/v1/examples/:id` | Static educational record for `welcome` | `400` for an invalid ID; `404` for an unknown ID. See [backend example flow](example-backend-flow.md). |

The health endpoint's controlled error shape is `{ "error": { "code": string, "message": string } }`; the educational example uses its own `success` envelope, documented separately. Do not return SQL details, credentials, or personal data. Basic shared response types live in `packages/shared-types/src/index.ts`; the safe health fetch lives in `packages/api-client/src/index.ts`. Future request and response contracts should be reviewed and added there before clients use new routes.

Proposed endpoint groups include menus, orders, payments, customer identity, kitchen, pickup, and reporting. These are **not confirmed implementations**. Before adding protected routes, design server-side token verification, role-based authorization, object ownership, request validation, audit events, and parameterized database queries.
