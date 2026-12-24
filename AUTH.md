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
- Password-reset email via **Resend** (`src/auth/email.js`)

## Before deploy

1. **`public/index.html` must be the full weather page** (not a stub). If it is still a stub:
   ```bash
   git checkout auth-system
   git checkout main -- public/index.html
   git add public/index.html && git commit -m "Restore weather index.html from main"
   git push origin auth-system
   ```
   The Worker **refuses to serve a stub** homepage (503) so a bad deploy fails closed. Log in / Account is injected when missing.

2. Apply the D1 migration (existing database `area-sky-plans-auth`, binding `DB`):
   ```bash
   npx wrangler d1 migrations apply area-sky-plans-auth --remote
   ```

3. Optional for local reset testing only: set Worker var `AUTH_RESET_DEBUG=1` to emit a **fingerprint** log line (not the raw token). **Never put reset tokens in API JSON.** Turn debug off in production.

4. Deploy the Worker when you are ready (not done by this branch alone).

## Password-reset email (Resend)

1. Create a free [Resend](https://resend.com) account and API key.
2. Set Worker secrets (do **not** put these in source or the frontend):
   ```bash
   npx wrangler secret put RESEND_API_KEY
   ```
3. Optional vars:
   - `RESEND_FROM_EMAIL` — e.g. `AreaSkyPlans <noreply@yourdomain.com>` (must be a verified domain in Resend; default uses Resend onboarding sender for testing).
4. Reset tokens remain **SHA-256 hashed** in D1, **one-hour** TTL, **single-use**. Email body contains only the reset link (opaque token) and a greeting — never passwords, session cookies, or hashes.
5. API responses for reset request are always the same whether the account exists or mail fails (no enumeration).
