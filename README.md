# Bath Kokka Foods — Project #007

Local development foundation for the proposed Bath Kokka food ordering and kitchen management system. The Technical Lead controls dependency installation, security review, testing acceptance, and publication.

## Current status

The API dependencies are declared in `apps/api/package.json`, and one root `package-lock.json` records the installed versions. The API typecheck, lint script, and local health/example endpoints have been verified. `apps/mobile` and `apps/web` are intentionally empty for the official generators; those apps are not yet runnable. The root `check` script still reports their missing manifests.

## Architecture

| Workspace | Purpose |
| --- | --- |
| `@bath-kokka/mobile` | Expo Router customer and staff mobile UI, pending official template |
| `@bath-kokka/web` | React + Vite browser UI, pending official template |
| `@bath-kokka/api` | Hono Worker, local D1 health check, and public example endpoint |
| `@bath-kokka/shared-types` | Safe shared response and role types |
| `@bath-kokka/validation` | Reserved for reviewed shared runtime schemas |
| `@bath-kokka/api-client` | Typed, configurable health request |

No domain routes, authentication, payments, QR tokens, uploads, or pricing are implemented. See [pending decisions](docs/architecture/DECISIONS_PENDING.md).

## Complete the starter locally

1. Use **Node 22 LTS**, the version selected for this repository and recorded in `.nvmrc`.
2. The Technical Lead adds the official Expo Router + TypeScript template in `apps/mobile` and official React + Vite + TypeScript template in `apps/web` following the supplied `01_MANUAL_DOWNLOADS_AND_FIRST_SCAFFOLD.md`. Preserve each generated manifest's compatible versions and the generated Expo route root. The two target directories are empty and ready for the generators.

   ```powershell
   npx create-expo-app@latest apps/mobile --template default --no-install --yes
   npm create vite@latest -- apps/web --template react-ts --no-interactive
   ```

   If a generator changes its flags or asks to install packages, check its help and keep installation under Technical Lead control.

3. After those templates arrive, add the mobile placeholder home and auth/customer/kitchen/pickup route groups within the generated route root, and add the web development page with a health-check button. Add the feature subfolders and app-specific `.env.example` files described in the architecture handoff. Set workspace names and working lint/typecheck scripts without changing generated dependencies arbitrarily.
4. The API already declares `hono`, `wrangler`, `typescript`, and `@cloudflare/workers-types`; their exact resolved versions are in the root lockfile. After the mobile and web templates arrive, the Technical Lead reviews their versions and runs `npm install` from the root to update that one lockfile.
5. The Technical Lead runs local checks and records evidence using [testing guidance](docs/testing/README.md). Publishing and cloud setup are separate approvals.

## Install after cloning

Use Node 22. From the cloned repository root, install the exact versions in the committed `package-lock.json`:

```powershell
node --version
npm.cmd ci
npm.cmd run typecheck -w @bath-kokka/api
npm.cmd run lint -w @bath-kokka/api
npm.cmd run dev:api
```

`npm.cmd` avoids a Windows PowerShell execution-policy block on `npm.ps1`. In a shell where `npm` works, use `npm ci` and `npm run ...` instead. Run `npm ci` only when the clone includes the root lockfile; it installs from that lockfile without choosing new dependency versions. Do not install separately inside `apps/api`. The root `npm run check` and mobile/web commands cannot pass until the official mobile and web templates are added.

In a second terminal, check the local API (use the port printed by Wrangler if it differs):

```powershell
curl.exe -i http://127.0.0.1:8787/health
curl.exe -i http://127.0.0.1:8787/health/db
curl.exe -i http://127.0.0.1:8787/api/v1/examples/welcome
curl.exe -i http://127.0.0.1:8787/api/v1/examples/unknown
curl.exe -i 'http://127.0.0.1:8787/api/v1/examples/INVALID!'
```

`GET /health` returns `{"service":"bath-kokka-api","status":"ok"}`. `GET /health/db` checks the local D1 binding. The [backend example guide](docs/api/example-backend-flow.md) documents the example responses and status codes. The example uses no real database records.

If Wrangler cannot write its configuration under Windows AppData in a restricted environment, keep its local configuration and logs inside the repository's ignored `.wrangler` directory for that terminal session:

```powershell
$env:XDG_CONFIG_HOME = Join-Path (Get-Location) '.wrangler'
$env:WRANGLER_LOG_PATH = Join-Path (Get-Location) '.wrangler/logs'
$env:WRANGLER_SEND_METRICS = 'false'
npm.cmd run dev:api
```

After the mobile/web templates are added and the root lockfile is updated, a physical Android device must use the computer's LAN IP in `apps/mobile/.env`, rather than `localhost`. Create `apps/mobile/.env.example` with `EXPO_PUBLIC_API_URL=http://YOUR_PC_LAN_IP:8787` and `apps/web/.env.example` with `VITE_API_URL=http://localhost:8787` after the templates are added. Then the Technical Lead can run `npm.cmd run check` and `npm.cmd run build:web`.

Never put secrets in `EXPO_PUBLIC_*` or `VITE_*`. Real `.env` and `.dev.vars` files are ignored. No real Cloudflare D1 ID or private data is included.
