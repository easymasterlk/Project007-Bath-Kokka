# Bath Kokka Foods — Project #007

Local development foundation for the proposed Bath Kokka food ordering and kitchen management system. The Technical Lead controls dependency installation, security review, testing acceptance, and publication.

## Current status

The API and mobile dependencies are declared in their workspace manifests and recorded in one root `package-lock.json`. API health/example endpoints and the mobile TypeScript, lint, Expo compatibility, and Android bundle checks have passed locally. The official Expo SDK 58 starter is in `apps/mobile`; `apps/web` is still empty. The root `check` script therefore still reports the missing web manifest.

## Architecture

| Workspace | Purpose |
| --- | --- |
| `@bath-kokka/mobile` | Expo SDK 58 and Expo Router development build placeholder |
| `@bath-kokka/web` | React + Vite browser UI, pending official template |
| `@bath-kokka/api` | Hono Worker, local D1 health check, and public example endpoint |
| `@bath-kokka/shared-types` | Safe shared response and role types |
| `@bath-kokka/validation` | Reserved for reviewed shared runtime schemas |
| `@bath-kokka/api-client` | Typed, configurable health request |

No domain routes, authentication, payments, QR tokens, uploads, or pricing are implemented. See [pending decisions](docs/architecture/DECISIONS_PENDING.md).

## Complete the starter locally

1. Use **Node 22 LTS**, the version selected for this repository and recorded in `.nvmrc`.
2. The official Expo Router + TypeScript template is already in `apps/mobile`, with its generated `src/app` route root and compatible SDK 58 package versions preserved. The Technical Lead still needs to add the official React + Vite + TypeScript template in `apps/web` following the supplied `01_MANUAL_DOWNLOADS_AND_FIRST_SCAFFOLD.md`.

   ```powershell
   npm create vite@latest -- apps/web --template react-ts --no-interactive
   ```

   If a generator changes its flags or asks to install packages, check its help and keep installation under Technical Lead control.

3. The mobile Home tab now shows a public build-plate UI preview from `src/app/(customer)/build-plate.tsx`, including the local buffet image. The route group does not grant access, and ordering is disabled. Empty auth/kitchen/pickup groups reserve a place for future work without exposing protected screens. After the web template arrives, add its development page and health-check button, set its workspace name, and add working lint/typecheck scripts while preserving generated dependency pairing.
4. The API and mobile dependencies are already installed. After the web template arrives, the Technical Lead reviews its versions and runs `npm install` from the root to update the single lockfile.
5. The Technical Lead runs local checks and records evidence using [testing guidance](docs/testing/README.md). Publishing and cloud setup are separate approvals.

## Install after cloning

Use Node 22. From the cloned repository root, install the exact versions in the committed `package-lock.json`:

```powershell
node --version
npm.cmd ci
npm.cmd run typecheck -w @bath-kokka/api
npm.cmd run lint -w @bath-kokka/api
npm.cmd run typecheck -w @bath-kokka/mobile
npm.cmd run lint -w @bath-kokka/mobile
```

`npm.cmd` avoids a Windows PowerShell execution-policy block on `npm.ps1`. In a shell where `npm` works, use `npm ci` and `npm run ...` instead. Run `npm ci` only when the clone includes the root lockfile; it installs from that lockfile without choosing new dependency versions. Do not install separately inside an app folder. The root `npm run check` and web commands cannot pass until the official web template is added.

## Run the mobile app with Expo Go

From the repository root in PowerShell, remove any inherited setting that disables TLS certificate verification, then start the mobile workspace:

```powershell
Remove-Item Env:NODE_TLS_REJECT_UNAUTHORIZED -ErrorAction SilentlyContinue
npm.cmd run start -w @bath-kokka/mobile -- --go
```

Scan the QR code with a compatible Expo Go app on an Android phone connected to the same local network. The local Expo CLI starts on port 8081 by default. If an earlier development server is still running, stop it with Ctrl+C and restart Expo with `--go --clear` to refresh the route tree and asset cache. Use `--go --offline` in place of `--go` if Expo's network checks are unavailable; the local Metro server still starts. Do not set `NODE_TLS_REJECT_UNAUTHORIZED=0` to make downloads work. The app currently shows a build-plate preview, not ordering or staff functionality. See the [Expo start guide](https://docs.expo.dev/get-started/start-developing/) for device connection help.

To start the API in a separate terminal, run `npm.cmd run dev:api`. The mobile placeholder does not call it yet.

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

When the mobile app begins calling the API from a physical Android device, use the computer's LAN IP in `apps/mobile/.env`, rather than `localhost`; `apps/mobile/.env.example` shows the placeholder. Create `apps/web/.env.example` with `VITE_API_URL=http://localhost:8787` after the web template is added. Then the Technical Lead can run `npm.cmd run check` and `npm.cmd run build:web`.

Never put secrets in `EXPO_PUBLIC_*` or `VITE_*`. Real `.env` and `.dev.vars` files are ignored. No real Cloudflare D1 ID or private data is included.
