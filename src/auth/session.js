// Server-side sessions stored in D1. Cookie holds only an opaque random id.
import { randomToken, sha256Hex, privacyHash } from './cryptoUtil.js';
import { clientIp } from '../rateLimit.js';

export const SESSION_COOKIE = 'asp_session';
export const SESSION_TTL_SEC = 60 * 60 * 24 * 14; // 14 days
const COOKIE_PATH = '/';

/**
 * Decide whether Set-Cookie must include Secure.
 * On Cloudflare Workers, request.url reflects the scheme the edge used for this request
 * (https for *.workers.dev and HTTPS custom hostnames). Also honor CF-Visitor.scheme.
 * Do not infer HTTPS from CF-Connecting-IP (IP presence ≠ TLS).
 * Do not trust client-controlled X-Forwarded-Proto alone when CF-Visitor is absent.
 */
function isHttps(request) {
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return false;
  }
  if (url.protocol === 'https:') return true;
  // Local wrangler / miniflare over plain HTTP
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return false;
  // Cloudflare edge adds cf-visitor: {"scheme":"http"} or {"scheme":"https"}
  const visitor = request.headers.get('cf-visitor');
  if (visitor) {
    try {
      const parsed = JSON.parse(visitor);
      if (parsed && parsed.scheme === 'https') return true;
      if (parsed && parsed.scheme === 'http') return false;
    } catch {
      /* ignore malformed */
    }
  }
  return false;
}

export function parseCookies(request) {
  const header = request.headers.get('cookie') || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    if (!k) continue;
    const raw = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(raw);
    } catch {
      out[k] = raw;
    }
  }
  return out;
}

export function sessionCookieHeader(rawToken, request, maxAgeSec = SESSION_TTL_SEC) {
  const secure = isHttps(request) ? '; Secure' : '';
  return `${SESSION_COOKIE}=${encodeURIComponent(rawToken)}; Path=${COOKIE_PATH}; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}

export function clearSessionCookieHeader(request) {
  const secure = isHttps(request) ? '; Secure' : '';
  return `${SESSION_COOKIE}=; Path=${COOKIE_PATH}; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export async function createSession(env, request, userId) {
  const raw = randomToken(32);
  const id = await sha256Hex(raw);
  const csrf = randomToken(24);
  const now = Math.floor(Date.now() / 1000);
  const expires = now + SESSION_TTL_SEC;
  const ip = clientIp(request);
  const ua = request.headers.get('user-agent') || '';
  const ipHash = await privacyHash(ip, 'ip');
  const uaHash = await privacyHash(ua.slice(0, 200), 'ua');

  await env.DB.prepare(
    `INSERT INTO sessions (id, user_id, csrf_token, created_at, expires_at, last_seen_at, ip_hash, ua_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, userId, csrf, now, expires, now, ipHash, uaHash)
    .run();

  return { rawToken: raw, csrf, expiresAt: expires };
}

export async function destroySession(env, rawToken) {
  if (!rawToken) return;
  const id = await sha256Hex(rawToken);
  await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run();
}

export async function destroyAllUserSessions(env, userId) {
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
}

export async function getSessionUser(env, request) {
  if (!env.DB) return null;
  const cookies = parseCookies(request);
  const raw = cookies[SESSION_COOKIE];
  if (!raw || raw.length < 32) return null;

  const id = await sha256Hex(raw);
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    `SELECT s.id AS session_id, s.csrf_token, s.expires_at, s.last_seen_at,
            u.id AS user_id, u.email_display, u.username, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ?`,
  )
    .bind(id)
    .first();

  if (!row) return null;
  if (row.expires_at < now) {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run();
    return null;
  }

  if (now - (row.last_seen_at || 0) > 3600) {
    try {
      await env.DB.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').bind(now, id).run();
    } catch {
      /* ignore */
    }
  }

  return {
    sessionId: row.session_id,
    csrf: row.csrf_token,
    user: {
      id: row.user_id,
      email: row.email_display,
      username: row.username,
      createdAt: row.created_at,
    },
  };
}

export function csrfOk(session, request, bodyCsrf) {
  const header = request.headers.get('x-csrf-token') || '';
  const token = header || bodyCsrf || '';
  if (!session?.csrf || !token) return false;
  if (session.csrf.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ session.csrf.charCodeAt(i);
  return diff === 0;
}
