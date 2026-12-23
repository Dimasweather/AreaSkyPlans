// Simple KV-backed rate limiter for free Cloudflare Workers.
// Uses the existing WX KV binding. Keys are short-lived and auto-expire via TTL.
// Fixed window per key (typically IP + route). Not strongly atomic across concurrent
// isolates (limit can be slightly exceeded under race); good enough for free-tier abuse control.
//
// Fail mode is chosen by the caller via the `failClosed` option:
//   false (default) — on KV errors, allow the request (ingest / telegram hook)
//   true — on KV errors, deny the request (AI / telegram setup)

/**
 * @param {object} env - Worker env (needs env.WX)
 * @param {string} key - Unique key, e.g. "rl:ai:1.2.3.4"
 * @param {number} limit - Max requests allowed in the window
 * @param {number} windowSeconds - Window length in seconds
 * @param {{ failClosed?: boolean }} [options]
 * @returns {Promise<{allowed: boolean, remaining: number, resetSeconds: number}>}
 */
export async function checkRateLimit(env, key, limit, windowSeconds, options = {}) {
  const failClosed = options.failClosed === true;
  const denied = {
    allowed: false,
    remaining: 0,
    resetSeconds: windowSeconds,
  };
  const allowedOpen = {
    allowed: true,
    remaining: limit,
    resetSeconds: windowSeconds,
  };

  if (!env.WX) {
    return failClosed ? denied : allowedOpen;
  }

  const now = Math.floor(Date.now() / 1000);
  const bucket = Math.floor(now / windowSeconds);
  const kvKey = `${key}:${bucket}`;
  const resetSeconds = windowSeconds - (now % windowSeconds) || windowSeconds;

  try {
    const raw = await env.WX.get(kvKey);
    let count = raw ? parseInt(raw, 10) : 0;
    if (!Number.isFinite(count) || count < 0) count = 0;

    if (count >= limit) {
      return { allowed: false, remaining: 0, resetSeconds };
    }

    count += 1;
    // TTL slightly longer than the window so the key expires soon after the window ends.
    await env.WX.put(kvKey, String(count), { expirationTtl: windowSeconds + 5 });
    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      resetSeconds,
    };
  } catch (e) {
    console.error('Rate limit check failed:', e?.message || e);
    return failClosed ? denied : allowedOpen;
  }
}

/**
 * Client IP from Cloudflare edge only.
 * Do not trust X-Forwarded-For — clients can spoof it when not behind CF.
 */
export function clientIp(request) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip && ip.trim()) return ip.trim();
  return 'unknown';
}

/** Standard 429 JSON response with Retry-After (API clients). */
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

/** Plain-text 429 for non-JSON endpoints (e.g. sensor ingest). */
export function rateLimitedPlain(resetSeconds, message = 'rate limit exceeded') {
  const retry = Math.max(1, Math.min(resetSeconds || 60, 3600));
  return new Response(message, {
    status: 429,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': String(retry),
    },
  });
}
