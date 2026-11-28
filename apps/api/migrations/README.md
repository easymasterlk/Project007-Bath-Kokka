# Database migrations

Migrations are ordered SQL changes to the D1 schema. The existing SQL files in this directory belong to the real application baseline. The example endpoint uses a temporary in-memory fixture and does **not** create or alter a database table.

The root `db:migrate:local` script delegates to the API workspace's local Wrangler migration command. The Technical Lead can review the exact command in `apps/api/package.json` and run it after installing dependencies. Keep migrations local with `--local`; remote migration requires separate approval.
