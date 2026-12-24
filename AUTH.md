# AreaSkyPlans account system

Branch: `auth-system`

## What was added

- D1 schema: `migrations/0001_auth.sql` (users, sessions, password_reset_tokens)
- Server: `src/auth/*` + routes in `src/worker.js`
- Pages: `/login`, `/signup`, `/account`, `/reset`
- Reuses `rateLimit.js` + `security.js` from security phase 1
- Password hashing: **PBKDF2-SHA-256** (210,000 iterations) via Web Crypto (Argon2id is not native in Workers)
- Sessions: HttpOnly, SameSite=Lax, Secure on HTTPS, 14-day TTL, opaque cookie, SHA-256 of token stored in D1
- CSRF on logout
- Rate limits: signup 5/hour, login 10/15min, reset 5/hour (fail-closed)
- Security logs: JSON lines without passwords/tokens (for future Splunk)
- Groq / AI path unchanged — still no account data in prompts

## Before deploy

1. **`public/index.html` must be the full weather page** (not a stub). If it is still a stub:
   ```bash
   git checkout auth-system
   git checkout main -- public/index.html
   # optional: add Log in link; Worker also injects it if missing
   git add public/index.html && git commit -m "Restore weather index.html from main"
   git push origin auth-system
   ```
   The Worker **refuses to serve a stub** homepage (503) so a bad deploy fails closed.

2. Apply the D1 migration (existing database `area-sky-plans-auth`, binding `DB`):
   ```bash
   npx wrangler d1 migrations apply area-sky-plans-auth --remote
   ```

3. Optional for local reset testing only: set Worker var `AUTH_RESET_DEBUG=1` to emit a **fingerprint** log line (not the raw token). **Never put reset tokens in API JSON.** Turn debug off in production.

4. Deploy the Worker when you are ready (not done by this branch alone).

## Password reset email

Tokens are stored hashed in D1. Outbound email is not wired yet (no paid mail provider). Production should send a link to `/reset?token=...` via your chosen mail path; until then resets cannot complete for end users without a manual/admin path.
