# Local verification

The API and mobile dependencies are present in the root lockfile. The local API checks and endpoint responses, mobile lint and typecheck, Expo dependency check, and Android bundle export have been verified. Run the full repository checklist below after the Technical Lead adds the official web template:

1. `node scripts/verify-scaffold.mjs` — all six manifests and required scripts must be present.
2. `npm run check` and `npm run build:web` — record commands, exit codes, and any failures.
3. `npm run db:migrate:local` — use `--local` only, then `npm run dev:api`.
4. Request `http://localhost:8787/health` and `/health/db`; verify the documented JSON and status codes.
5. Start web and mobile. On a physical Android phone, set the mobile API URL to the PC LAN IP. Check that the web page reports a network error clearly if the API is unavailable.
6. In the mobile app, verify that starter route groups expose no protected data or simulated authorization.

Evidence record:

```text
Date/time (Asia/Colombo):
Reviewer:
Node/npm versions:
Expo SDK / Vite / Wrangler versions:
Root lockfile present:
Command and exit code:
Expected result:
Observed result:
Screenshots or logs (redacted):
Open issue:
```

The root lockfile is present. CI still needs the web starter manifest before the root `check` script can pass. Expo Go on a physical Android phone has not yet been verified.
