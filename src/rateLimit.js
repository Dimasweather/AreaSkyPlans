// Simple KV-backed rate limiter for free Cloudflare Workers.
// Uses the existing WX KV binding. Keys are short-lived and auto-expire via TTL.
// Design: sliding fixed window per key (typically IP + route). Fail-open if KV is unavailable
// so weather/sensor traffic is not blocked by storage issues.

/**
 * @param {object} env - Worker env (needs env.WX)
 * @param {string} key - Unique key, e.g. "rl:ai:1.2.3.4"
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowSeconds - Window length in seconds
 * @returns {Promise<{allowed: boolean, remaining: number, resetSeconds: number}>}
 */
export async function checkRateLimit(env, key, limit, windowSeconds) {
  if (!env.WX) {
    // No KV: allow the request (fail open) rather than breaking the site.
    return { allowed: true, remaining: limit, resetSeconds: windowSeconds };
  }

  const now = Math.floor(Date.now() / 1000);
  const bucket = Math.floor(now / windowSeconds);
  const kvKey = `${key}:${bucket}`;

  try {
    const raw = await env.WX.get(kvKey);
    let count = raw ? parseInt(raw, 10) : 0;
    if (!Number.isFinite(count) || count < 0) count = 0;

    if (count >= limit) {
      const resetSeconds = windowSeconds - (now % windowSeconds);
      return { allowed: false, remaining: 0, resetSeconds };
    }

    count += 1;
    // TTL slightly longer than the window so the key expires soon after the window ends.
    await env.WX.put(kvKey, String(count), { expirationTtl: windowSeconds + 5 });
    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      resetSeconds: windowSeconds - (now % windowSeconds),
    };
  } catch (e) {
    console.error('Rate limit check failed (fail open):', e?.message || e);
    return { allowed: true, remaining: limit, resetSeconds: windowSeconds };
  }
}

/** Client IP from Cloudflare. Falls back to a shared bucket if missing. */
export function clientIp(request) {
  return request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
    || 'unknown';
}

/** Standard 429 JSON response with Retry-After. */
export function rateLimitedResponse(resetSeconds, message = 'Too many requests. Please try again shortly.') {
  const retry = Math.max(1, Math.min(resetSeconds || 60, 3600));
  return new Response(JSON.stringify({ error: message }), {
    status: 429,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': String(retry),
    },
  });
}
