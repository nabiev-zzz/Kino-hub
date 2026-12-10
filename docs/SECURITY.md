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
