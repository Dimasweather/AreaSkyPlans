// Auth API handlers: signup, login, logout, session, password reset.
import { checkRateLimit, clientIp, rateLimitedResponse } from '../rateLimit.js';
import { rejectIfTooLarge } from '../security.js';
import { hashPassword, verifyPassword, validatePassword } from './password.js';
import { validateEmail, validateUsername, normalizeEmail } from './validate.js';
import {
  createSession,
  destroySession,
  destroyAllUserSessions,
  getSessionUser,
  parseCookies,
  sessionCookieHeader,
  clearSessionCookieHeader,
  SESSION_COOKIE,
  csrfOk,
} from './session.js';
import { randomToken, sha256Hex } from './cryptoUtil.js';
import { securityLog } from './securityLog.js';
import { sendPasswordResetEmail } from './email.js';

const MAX_BODY = 8000;

const json = (body, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });

async function readJson(request) {
  const tooLarge = rejectIfTooLarge(request, MAX_BODY);
  if (tooLarge) return { errorResponse: tooLarge };
  const ct = (request.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    return { errorResponse: json({ error: 'Content-Type must be application/json.' }, 415) };
  }
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return { errorResponse: json({ error: 'Request body too large.' }, 413) };
    if (!raw.trim()) return { body: {} };
    return { body: JSON.parse(raw) };
  } catch {
    return { errorResponse: json({ error: 'Invalid JSON body.' }, 400) };
  }
}

function requireDb(env) {
  if (!env.DB) return json({ error: 'Account system is not configured.' }, 503);
  return null;
}

function isUniqueConstraintError(err) {
  const msg = String(err?.message || err || '').toLowerCase();
  return msg.includes('unique') || msg.includes('constraint failed');
}

export async function handleSignup(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:signup:${ip}`, 5, 3600, { failClosed: true });
  if (!rl.allowed) {
    securityLog('auth.signup.rate_limited', { ipClass: ip === 'unknown' ? 'unknown' : 'present' });
    return rateLimitedResponse(rl.resetSeconds, 'Too many signup attempts. Please try again later.');
  }

  const { body, errorResponse } = await readJson(request);
  if (errorResponse) return errorResponse;

  const emailV = validateEmail(body?.email);
  if (!emailV.ok) return json({ error: emailV.error }, 400);
  const userV = validateUsername(body?.username);
  if (!userV.ok) return json({ error: userV.error }, 400);
  const usernameNormalized = userV.value.toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  const confirm = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';
  if (password !== confirm) return json({ error: 'Passwords do not match.' }, 400);
  const pwErr = validatePassword(password, { username: userV.value, email: emailV.value });
  if (pwErr) return json({ error: pwErr }, 400);

  const existingEmail = await env.DB.prepare('SELECT id FROM users WHERE email_normalized = ?')
    .bind(emailV.value)
    .first();
  if (existingEmail) {
    securityLog('auth.signup.duplicate_email', {});
    return json({ error: 'An account with that email or username already exists.' }, 409);
  }
  const existingUser = await env.DB.prepare('SELECT id FROM users WHERE username_normalized = ?')
    .bind(usernameNormalized)
    .first();
  if (existingUser) {
    securityLog('auth.signup.duplicate_username', {});
    return json({ error: 'An account with that email or username already exists.' }, 409);
  }

  const hashed = await hashPassword(password);
  const id = randomToken(16);
  const now = Math.floor(Date.now() / 1000);

  try {
    await env.DB.prepare(
      `INSERT INTO users (id, email_normalized, email_display, username, username_normalized, password_hash, password_salt, password_algo, password_iters, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        emailV.value,
        emailV.display,
        userV.value,
        usernameNormalized,
        hashed.hash,
        hashed.salt,
        hashed.algo,
        hashed.iters,
        now,
        now,
      )
      .run();
  } catch (e) {
    if (isUniqueConstraintError(e)) {
      securityLog('auth.signup.duplicate_race', {});
      return json({ error: 'An account with that email or username already exists.' }, 409);
    }
    securityLog('auth.signup.db_error', { code: 'insert_failed' });
    return json({ error: 'Could not create account. Please try again.' }, 500);
  }

  let session;
  try {
    session = await createSession(env, request, id);
  } catch (e) {
    // Do not leave an account behind when signup cannot establish its first session.
    try {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
        env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id),
      ]);
    } catch {
      securityLog('auth.signup.rollback_failed', { userId: id });
    }
    securityLog('auth.signup.session_failed', { userId: id });
    return json({ error: 'Could not complete signup. Please try again.' }, 500);
  }

  securityLog('auth.signup.ok', { userId: id });
  return json(
    {
      ok: true,
      user: { id, email: emailV.display, username: userV.value, createdAt: now },
      csrf: session.csrf,
    },
    201,
    { 'Set-Cookie': sessionCookieHeader(session.rawToken, request) },
  );
}

export async function handleLogin(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:login:${ip}`, 10, 900, { failClosed: true });
  if (!rl.allowed) {
    securityLog('auth.login.rate_limited', {});
    return rateLimitedResponse(rl.resetSeconds, 'Too many login attempts. Please try again later.');
  }

  const { body, errorResponse } = await readJson(request);
  if (errorResponse) return errorResponse;

  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === 'string' ? body.password : '';
  const genericFail = () => {
    securityLog('auth.login.fail', {});
    return json({ error: 'Invalid email or password.' }, 401);
  };

  if (!email || !password) return genericFail();

  const user = await env.DB.prepare(
    `SELECT id, email_display, username, password_hash, password_salt, password_algo, password_iters, created_at
     FROM users WHERE email_normalized = ?`,
  )
    .bind(email)
    .first();

  if (!user) {
    await hashPassword(password);
    return genericFail();
  }

  const ok = await verifyPassword(password, {
    hash: user.password_hash,
    salt: user.password_salt,
    iters: user.password_iters,
  });
  if (!ok) return genericFail();

  const oldRaw = parseCookies(request)[SESSION_COOKIE];
  if (oldRaw) {
    try {
      await destroySession(env, oldRaw);
    } catch {
      /* ignore */
    }
  }

  const session = await createSession(env, request, user.id);
  securityLog('auth.login.ok', { userId: user.id });
  return json(
    {
      ok: true,
      user: {
        id: user.id,
        email: user.email_display,
        username: user.username,
        createdAt: user.created_at,
      },
      csrf: session.csrf,
    },
    200,
    { 'Set-Cookie': sessionCookieHeader(session.rawToken, request) },
  );
}

export async function handleLogout(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const session = await getSessionUser(env, request);
  if (session) {
    const parsed = await readJson(request);
    if (parsed.errorResponse) return parsed.errorResponse;
    const body = parsed.body || {};
    if (!csrfOk(session, request, body.csrf)) {
      securityLog('auth.logout.csrf_fail', { userId: session.user.id });
      return json({ error: 'Invalid request.' }, 403);
    }
    const raw = parseCookies(request)[SESSION_COOKIE];
    await destroySession(env, raw);
    securityLog('auth.logout.ok', { userId: session.user.id });
  }

  return json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookieHeader(request) });
}

export async function handleMe(request, env) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const session = await getSessionUser(env, request);
  if (!session) return json({ authenticated: false }, 200);
  return json({
    authenticated: true,
    user: session.user,
    csrf: session.csrf,
  });
}

export async function handlePasswordResetRequest(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:reset:${ip}`, 5, 3600, { failClosed: true });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.resetSeconds, 'Too many reset attempts. Please try again later.');
  }

  const { body, errorResponse } = await readJson(request);
  if (errorResponse) return errorResponse;

  const email = normalizeEmail(body?.email);
  const generic = json({
    ok: true,
    message: 'If an account exists for that email, password reset instructions have been prepared.',
  });

  if (!email) return generic;

  const user = await env.DB.prepare('SELECT id, email_display, username FROM users WHERE email_normalized = ?').bind(email).first();
  if (!user) {
    securityLog('auth.reset.request_unknown', {});
    return generic;
  }

  const raw = randomToken(32);
  const id = await sha256Hex(raw);
  const now = Math.floor(Date.now() / 1000);
  const expires = now + 60 * 60;

  await env.DB.prepare('DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL')
    .bind(user.id)
    .run();
  await env.DB.prepare(
    'INSERT INTO password_reset_tokens (id, user_id, expires_at, used_at) VALUES (?, ?, ?, NULL)',
  )
    .bind(id, user.id, expires)
    .run();

  securityLog('auth.reset.request_ok', { userId: user.id });

  const origin = new URL(request.url).origin;
  const resetUrl = `${origin}/reset?token=${encodeURIComponent(raw)}`;

  const mail = await sendPasswordResetEmail(env, {
    to: user.email_display || email,
    resetUrl,
    username: user.username,
  });
  if (!mail.ok) {
    securityLog('auth.reset.email_fail', { reason: mail.reason || 'unknown' });
  } else {
    securityLog('auth.reset.email_ok', {});
  }

  if (env.AUTH_RESET_DEBUG === '1') {
    console.log(JSON.stringify({
      ts: new Date().toISOString(),
      event: 'auth.reset.debug_issued',
      userId: user.id,
      expiresAt: expires,
      tokenFingerprint: id.slice(0, 8),
      emailOk: !!mail.ok,
    }));
  }

  return generic;
}

export async function handlePasswordResetConfirm(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const dbErr = requireDb(env);
  if (dbErr) return dbErr;

  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:resetok:${ip}`, 10, 3600, { failClosed: true });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.resetSeconds, 'Too many attempts. Please try again later.');
  }

  const { body, errorResponse } = await readJson(request);
  if (errorResponse) return errorResponse;

  const token = typeof body?.token === 'string' ? body.token.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const confirm = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';
  const genericFail = () => json({ error: 'This reset link is invalid or has expired.' }, 400);

  if (!token || token.length < 32) return genericFail();
  if (password !== confirm) return json({ error: 'Passwords do not match.' }, 400);
  const pwErr = validatePassword(password);
  if (pwErr) return json({ error: pwErr }, 400);

  const id = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    'SELECT user_id, expires_at, used_at FROM password_reset_tokens WHERE id = ?',
  )
    .bind(id)
    .first();

  if (!row || row.used_at || row.expires_at < now) {
    securityLog('auth.reset.confirm_fail', {});
    return genericFail();
  }

  const user = await env.DB.prepare('SELECT id, username, email_normalized FROM users WHERE id = ?')
    .bind(row.user_id)
    .first();
  if (!user) return genericFail();

  const hashed = await hashPassword(password);
  // Compare-and-swap consumption: only one request can change used_at from NULL.
  // A second concurrent request sees changes === 0 and cannot change the password.
  const consumed = await env.DB.prepare(
    'UPDATE password_reset_tokens SET used_at = ? WHERE id = ? AND user_id = ? AND used_at IS NULL AND expires_at >= ?',
  )
    .bind(now, id, user.id, now)
    .run();

  if (consumed.meta?.changes !== 1) {
    securityLog('auth.reset.confirm_replay', {});
    return genericFail();
  }

  const updated = await env.DB.prepare(
    `UPDATE users SET password_hash = ?, password_salt = ?, password_algo = ?, password_iters = ?, updated_at = ?
     WHERE id = ?`,
  )
    .bind(hashed.hash, hashed.salt, hashed.algo, hashed.iters, now, user.id)
    .run();

  if (updated.meta?.changes !== 1) {
    securityLog('auth.reset.password_update_failed', { userId: user.id });
    return json({ error: 'Could not update the password. Request a new reset link.' }, 500);
  }

  await destroyAllUserSessions(env, user.id);

  securityLog('auth.reset.confirm_ok', { userId: user.id });
  return json({ ok: true, message: 'Password updated. You can log in with your new password.' });
}
