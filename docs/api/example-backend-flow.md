# Backend example request flow

The public example endpoint demonstrates how one request passes through the API layers. It returns fixed, non-sensitive text. It is not an order, payment, customer, or authentication feature.

```text
HTTP request -> route -> middleware -> schema -> service -> repository -> response utility -> JSON
```

The middleware wraps the route handler: it runs before the handler and adds the response header after the handler finishes.

| Layer | Source file | Role |
| --- | --- | --- |
| Worker entry | `apps/api/src/index.ts` | Mounts the example routes on the existing Hono app. |
| Route | `apps/api/src/routes/example.routes.ts` | Reads the path ID and chooses HTTP status codes. |
| Middleware | `apps/api/src/middleware/example-header.middleware.ts` | Adds `X-Bath-Kokka-Example: true`. |
| Schema | `apps/api/src/schemas/example.schema.ts` | Allows 1–40 lowercase letters, numbers, or hyphens. |
| Service | `apps/api/src/modules/example.service.ts` | Coordinates the lookup without HTTP details. |
| Repository | `apps/api/src/db/example.repository.ts` | Reads a temporary in-memory fixture. No D1 calls. |
| Response utility | `apps/api/src/utils/api-response.ts` | Builds consistent demo JSON shapes. |

The repository intentionally uses one fixed record so this example needs no real database operation, migration, customer data, or approved business schema. A future real feature should use a reviewed API contract and D1 schema, then replace its fixture with parameterized D1 access. Do not turn this example into a production data route by simply swapping the repository.

## Local responses

Use the port printed by `wrangler dev`; the examples below use its common local port, `8787`.

`GET http://localhost:8787/api/v1/examples/welcome` → `200`, header `X-Bath-Kokka-Example: true`:

```json
{"success":true,"data":{"id":"welcome","message":"Bath Kokka example API is working."}}
```

`GET http://localhost:8787/api/v1/examples/unknown` → `404`, same header:

```json
{"success":false,"error":{"code":"EXAMPLE_NOT_FOUND","message":"The example was not found."}}
```

`GET http://localhost:8787/api/v1/examples/INVALID!` → `400`, same header:

```json
{"success":false,"error":{"code":"INVALID_EXAMPLE_ID","message":"Use 1-40 lowercase letters, numbers or hyphens."}}
```

`GET http://localhost:8787/health` and `/health/db` keep their existing behavior. The demo route does not call D1. `apps/mobile` and `apps/web` are frontend clients; `apps/api` is the one shared backend they will call.

For a new feature, start with a reviewed request and response contract, then add only the layers that feature needs. Sensitive routes require real server-side authentication, object permissions, input validation, audit handling, and reviewed pricing, QR, or payment rules as applicable. Do not copy this public fixture route into a sensitive production feature. Review whether to remove the example from public routing before launch.
