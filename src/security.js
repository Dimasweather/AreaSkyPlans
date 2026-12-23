// Shared security helpers: response headers and basic request validation.

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  // CSP is intentionally moderate so existing inline scripts/styles on the static
  // pages continue to work. Tighten later if the frontend is refactored.
  'Content-Security-Policy':
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data:; " +
    "font-src 'self'; " +
    "connect-src 'self'; " +
    "frame-ancestors 'self'; " +
    "base-uri 'self'; " +
    "form-action 'self'",
};

/**
 * Clone a Response and add security headers (does not overwrite existing values).
 * Safe for both API JSON and static asset responses.
 */
export function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  // HSTS only when the request was HTTPS (Cloudflare terminates TLS).
  // Workers always see https for public traffic; set a moderate max-age.
  if (!headers.has('Strict-Transport-Security')) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/**
 * Reject oversized request bodies early using Content-Length when present.
 * Callers should still re-check after reading the body.
 */
export function rejectIfTooLarge(request, maxBytes) {
  const length = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(length) && length > maxBytes) {
    return new Response(JSON.stringify({ error: 'Request body too large.' }), {
      status: 413,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  return null;
}
