// Small crypto helpers for opaque tokens and privacy-preserving hashes.

export function randomToken(bytes = 32) {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256Hex(value) {
  const data = new TextEncoder().encode(String(value));
  const dig = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(dig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Hash IP/UA for security logs and session metadata — not reversible to raw value. */
export async function privacyHash(value, pepper = '') {
  return sha256Hex(`${pepper}|${String(value || '')}`);
}
