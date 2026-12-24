// Input normalization and validation for auth forms.

const EMAIL_MAX = 254;
const USERNAME_MIN = 3;
const USERNAME_MAX = 32;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function validateEmail(email) {
  const n = normalizeEmail(email);
  if (!n) return { ok: false, error: 'Email is required.' };
  if (n.length > EMAIL_MAX) return { ok: false, error: 'Email is too long.' };
  // Practical RFC-inspired check; not full RFC 5322.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n)) return { ok: false, error: 'Enter a valid email address.' };
  if (n.includes('..')) return { ok: false, error: 'Enter a valid email address.' };
  return { ok: true, value: n, display: String(email || '').trim() };
}

export function normalizeUsername(username) {
  return String(username || '').trim();
}

export function validateUsername(username) {
  const u = normalizeUsername(username);
  if (!u) return { ok: false, error: 'Username is required.' };
  if (u.length < USERNAME_MIN || u.length > USERNAME_MAX) {
    return { ok: false, error: `Username must be ${USERNAME_MIN}–${USERNAME_MAX} characters.` };
  }
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(u)) {
    return { ok: false, error: 'Username may use letters, numbers, dots, underscores, and hyphens.' };
  }
  if (/^[._-]|[._-]$/.test(u)) {
    return { ok: false, error: 'Username cannot start or end with punctuation.' };
  }
  return { ok: true, value: u };
}
