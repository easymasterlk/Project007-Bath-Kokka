# Security baseline

- Keep secrets out of Git, logs, `EXPO_PUBLIC_*`, and `VITE_*`. Public client variables may contain only non-sensitive identifiers and URLs.
- Verify authentication tokens on the Worker before protected operations. Route groups and hidden UI controls do not grant permissions.
- Enforce server-side role checks and object-level ownership for orders, profiles, kitchen actions, pickup actions, and reporting.
- Keep QR identities and uploaded bank-transfer slips private; do not log or expose their contents. Plan retention and access rules before implementation.
- Keep price, availability, cutoff, and payment eligibility authoritative on the API. Validate every request on the server and use parameterized D1 queries.
- Redact error responses and maintain audit trails for future sensitive state changes.
- Use the all-zero D1 ID only for local scaffold work. Remote resources and migrations require separate review.
