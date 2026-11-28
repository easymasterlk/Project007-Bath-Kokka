# Bath Kokka Foods — Project #007

Local development foundation for the proposed Bath Kokka food ordering and kitchen management system. The Technical Lead controls dependency installation, security review, testing acceptance, and publication.

## Current status

The repository contains the API and shared-package structure, source, and project guidance. `apps/mobile` and `apps/web` are intentionally empty so the Technical Lead can run the official generators in those paths. Those apps are not yet runnable. API package versions await manual review. The root `check` script reports missing starter manifests instead of returning a false success.

## Architecture

| Workspace | Purpose |
| --- | --- |
| `@bath-kokka/mobile` | Expo Router customer and staff mobile UI, pending official template |
| `@bath-kokka/web` | React + Vite browser UI, pending official template |
| `@bath-kokka/api` | Hono Worker, local D1 health check |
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
4. Review and add the necessary API package versions. The API source requires `hono`, `wrangler`, `typescript`, and `@cloudflare/workers-types`. The shared package type checks also use TypeScript. The install guide's commands are listed below; no version was guessed in the current API manifest.
5. After the manifests are complete, the Technical Lead runs `npm install` once from the root to create the single `package-lock.json`. Later developers use `npm ci` from the root after that lockfile is committed.
6. The Technical Lead runs local checks and records evidence using [testing guidance](docs/testing/README.md). Publishing and cloud setup are separate approvals.

## Manual commands from `04_DEPENDENCIES_MANUAL_INSTALL.md`

Run these only after the two official templates and manifests are ready:

```powershell
Get-ChildItem apps\mobile\package.json,apps\web\package.json,apps\api\package.json,package.json
node --version
npm --version
npm install
npm install -w @bath-kokka/api hono
npm install -D -w @bath-kokka/api wrangler typescript @cloudflare/workers-types
npm ls --workspaces --depth=0
npm run check
npm run build:web
cd apps\mobile
npx expo install --check
cd ..\..
```

Only when approved features need them, the guide also lists `zod`, Firebase, `jose`, Expo camera/storage/image packages, and optional development-build packages. None are required for this structure stage.

## Local run order after installation

```powershell
npm run db:migrate:local
npm run dev:api
npm run dev:web
npm run dev:mobile
```

Use separate terminals for the three development servers. `GET /health` should return `{"service":"bath-kokka-api","status":"ok"}`. `GET /health/db` checks the local D1 binding. A physical Android device must use the computer's LAN IP in `apps/mobile/.env`, rather than `localhost`. Create `apps/mobile/.env.example` with `EXPO_PUBLIC_API_URL=http://YOUR_PC_LAN_IP:8787` and `apps/web/.env.example` with `VITE_API_URL=http://localhost:8787` after the templates are added.

Never put secrets in `EXPO_PUBLIC_*` or `VITE_*`. Real `.env` and `.dev.vars` files are ignored. No real Cloudflare D1 ID or private data is included.
