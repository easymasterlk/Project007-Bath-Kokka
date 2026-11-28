# Architecture

```text
Expo mobile ─┐
             ├── REST ── Hono Worker ── D1
Vite web ────┘                 └──────── private R2 (planned)
```

The two clients render screens and call typed requests. The API will own verified identity, object permissions, prices, availability, cutoff times, and state changes after their contracts are approved. Firebase Authentication and private R2 uploads are proposed; neither is configured in this baseline.

Local run order after the Technical Lead completes templates and manual installation: apply the local D1 migration, start the API, then start web and mobile. The D1 database ID in `apps/api/wrangler.jsonc` is all zeroes and is only a local placeholder. Do not use it for remote deployment.

The current API routes are `/health` and `/health/db` only. Future routes belong in `apps/api/src/routes`, business logic in `src/modules`, and parameterized D1 access in `src/db`. Shared packages must not import backend-only secrets or Worker bindings.
