# AGENTS.md — Bath Kokka Foods repository instructions for Codex

> Copy this file into the **root of the local `bath-kokka` repository**. These rules apply to the entire workspace.

## Role and context

This is the Easy Master IT Solutions (PVT) LTD internal monorepo for Bath Kokka Foods Project #007. A Technical Lead supervises two developers and personally controls security review, testing acceptance and GitHub baseline publication. Do not allocate work or invent a timeline.

## Core architecture

- React Native + Expo + TypeScript for mobile.
- React + Vite + TypeScript for the web interface.
- Hono + Cloudflare Workers for API.
- Cloudflare D1 local/remote SQL database; Cloudflare R2 intended for private uploads.
- Firebase Authentication is a **proposed** identity provider, not a license to introduce unapproved auth shortcuts.
- npm workspaces monorepo, one root `package-lock.json` after human install.

## Critical permissions and safety

- **No npm/package install, package downloads, generator execution, browser downloads, OS installers or `npx` generators without explicit Technical Lead approval.** For the initial baseline, avoid all of them; the Lead installs dependencies manually.
- **No Git operations that alter history or branches and no remote GitHub actions.** Do not commit, push or deploy.
- **No cloud resources, cloud login, remote migrations, remote DB writes or third-party API calls.**
- No secrets in `EXPO_PUBLIC_*`/`VITE_*`, any repo file, commit history or logs. Only non-sensitive client identifiers may appear in public environment variables.
- Do not expose personal records, QR tokens, bank-transfer-slip contents or payment information in logs.
- Never implement client-only authentication/authorization as a security control. All protected operations require verified identity, backend RBAC and object-level authorization.
- Never invent confirmed prices, order/payment transitions or client approvals. Keep pending questions in `docs/architecture/DECISIONS_PENDING.md`.
- Use source documents as references, not as license to silently revise them. Current CRC v1.0, BRD v1.2 and SRS draft v0.2. The mobile/platform and interactive UI extension is proposed unless approved.

## Repository engineering rules

- Preserve official Expo-generated route directory; `src/app` and `app` must not coexist as duplicate routers.
- Preserve official Expo SDK dependency pairing. Do not choose arbitrary React Native versions.
- API handles pricing, availability, cutoffs, order creation and QR verification; clients render UI and send typed requests.
- Shared code goes in `packages/*` only when usable by both clients and safe from secret/backend-only imports.
- Keep `routes` thin; put future business logic in `apps/api/src/modules` and DB operations in `apps/api/src/db`.
- Validate all request inputs on the server, use parameterized D1 queries, redact sensitive error messages, maintain audit trails for future sensitive state changes.
- Local database migrations use `--local` only. Do not add `--remote` to a command without approval.
- Keep changes minimal, documented and testable. No unneeded libraries or fancy UI in the base scaffold.

## Required report after each Codex change

Summarize files edited, what works, what is not implemented, dependency additions needed (name and reason), commands the human must run and all unverified assumptions. **Never claim you tested an action that was not executed.**
