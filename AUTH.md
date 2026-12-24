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

1. **Restore `public/index.html` from `main`** if it is still a stub on this branch:
   ```bash
   git checkout main -- public/index.html
   git add public/index.html && git commit -m "Restore weather index.html from main"
   ```
   The Worker injects the **Log in / Account** control into the home HTML at runtime, so the static file does not need the link baked in.

2. Apply the D1 migration (existing database `area-sky-plans-auth`, binding `DB`):
   ```bash
   npx wrangler d1 migrations apply area-sky-plans-auth --remote
   ```

3. Optional for local reset testing only: set Worker var `AUTH_RESET_DEBUG=1` so reset responses include a `debugResetPath`. **Turn this off in production.**

4. Deploy the Worker when you are ready (not done by this branch alone).

## Password reset email

Tokens are stored hashed in D1. Outbound email is not wired yet (no paid mail provider). Production should send a link to `/reset?token=...` via your chosen mail path; until then use debug mode only in non-production.
