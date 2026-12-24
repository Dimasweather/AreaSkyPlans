// Password hashing for Cloudflare Workers (Web Crypto).
// Argon2id is not available natively in Workers; PBKDF2-SHA-256 with a high
// iteration count is the supported strong alternative used here.

const ALGO = 'pbkdf2-sha256';
const ITERATIONS = 210000;
const SALT_BYTES = 16;
const KEY_BYTES = 32;

function bufToHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBuf(hex) {
  const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
  if (clean.length % 2 !== 0) throw new Error('invalid hex');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}

export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    KEY_BYTES * 8,
  );
  return {
    hash: bufToHex(bits),
    salt: bufToHex(salt),
    algo: ALGO,
    iters: ITERATIONS,
  };
}

export async function verifyPassword(password, stored) {
  if (!stored?.hash || !stored?.salt) return false;
  const iters = Number(stored.iters) > 0 ? Number(stored.iters) : ITERATIONS;
  let salt;
  try {
    salt = hexToBuf(stored.salt);
  } catch {
    return false;
  }
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: iters, hash: 'SHA-256' },
    keyMaterial,
    KEY_BYTES * 8,
  );
  const candidate = bufToHex(bits);
  return timingSafeEqual(candidate, stored.hash);
}

/** Constant-time string compare for equal-length hex digests. */
function timingSafeEqual(a, b) {
  const aa = String(a || '');
  const bb = String(b || '');
  if (aa.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < aa.length; i++) diff |= aa.charCodeAt(i) ^ bb.charCodeAt(i);
  return diff === 0;
}

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** Server-side password policy. Returns error message or null if ok. */
export function validatePassword(password, { username, email } = {}) {
  if (typeof password !== 'string') return 'Password is required.';
  if (password.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters.`;
  if (password.length > PASSWORD_MAX) return `Password must be at most ${PASSWORD_MAX} characters.`;
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include uppercase, lowercase, and a number.';
  }
  if (/\s/.test(password)) return 'Password must not contain spaces.';
  const lower = password.toLowerCase();
  if (username && lower.includes(String(username).toLowerCase())) {
    return 'Password must not contain your username.';
  }
  if (email) {
    const local = String(email).split('@')[0] || '';
    if (local.length >= 3 && lower.includes(local.toLowerCase())) {
      return 'Password must not contain your email name.';
    }
  }
  return null;
}
