# Security Baseline

- Never commit .env files, API keys, signing secrets or payment credentials.
- Hash passwords with Argon2id when authentication is implemented.
- Validate and normalize all API input.
- Apply rate limits to authentication, search and playback-session endpoints.
- Enforce authorization and subscription checks on the server.
- Use short-lived signed media URLs; never expose origin storage credentials.
- Verify payment webhooks using provider signatures and idempotency keys.
- Keep admin access behind role-based permissions and MFA.
- Log security-relevant events without logging passwords, tokens or payment data.
- Back up production data and periodically test restoration.

## Supabase Row Level Security

RLS is enabled on all nine application tables.

Client-facing SELECT policies:
- `Movie`: published content only.
- `Genre` and `MovieGenre`: genres linked to published content only.
- `Season` and `Episode`: published series only.
- `MediaAsset`: poster, backdrop and trailer metadata for published content only. Full video and subtitle asset URLs are not exposed through public client policies.

No client-facing policies exist for `User`, `Favorite` or `WatchProgress`. Keep these tables behind the trusted server API. The API must verify the authenticated user on every personal-data request and must never trust a user ID supplied by the client.

The server-side PostgreSQL credential is private and must never be sent to browsers or mobile clients. A privileged database connection can bypass ordinary RLS checks; therefore API authorization remains mandatory even with RLS enabled. Do not expose the service-role key or database password.

Before enabling any new client operation, design a least-privilege RLS policy for that exact operation and test it with anon and authenticated roles.

## Initial Admin API

- Admin routes are protected by a shared `x-admin-key` header checked server-side.
- Configure `ADMIN_API_KEY` as a long random secret in the hosting provider's secret/environment settings only.
- Never add the real key to Git, client-side JavaScript, mobile app bundles, screenshots or public support messages.
- This shared key is a temporary bootstrap control. Before public production, replace it with individual staff identities, role-based permissions, MFA, audit logging and rate limiting.
- Do not place a privileged database key or connection string in the web app.
- The Admin web session uses an HttpOnly, SameSite=Strict cookie; set Secure automatically in production. Keep `ADMIN_API_KEY` server-only in both web and API hosting environments.
- The current shared-key admin login is a bootstrap implementation, not production staff identity. Add per-user accounts, MFA, CSRF protections, rate limiting and audit logs before opening admin access to a wider team.
