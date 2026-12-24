import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { sha256Hex } from '../src/auth/cryptoUtil.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const handlers = readFileSync(join(root, 'src/auth/handlers.js'), 'utf8');
const migration = readFileSync(join(root, 'migrations/0001_auth.sql'), 'utf8');

describe('password reset token security (static)', () => {
  it('stores tokens by hash id and sets one-hour expiry', () => {
    assert.match(handlers, /sha256Hex\(raw\)/);
    assert.match(handlers, /expires\s*=\s*now\s*\+\s*60\s*\*\s*60/);
    assert.match(handlers, /INSERT INTO password_reset_tokens/);
  });

  it('marks tokens used and destroys sessions on confirm', () => {
    assert.match(handlers, /used_at/);
    assert.match(handlers, /destroyAllUserSessions/);
  });

  it('rejects confirm when token missing, used, or expired (generic fail)', () => {
    assert.match(handlers, /row\.used_at/);
    assert.match(handlers, /row\.expires_at\s*<\s*now/);
    assert.match(handlers, /This reset link is invalid or has expired/);
  });

  it('never returns debugResetPath or raw token in JSON responses', () => {
    assert.equal(handlers.includes('debugResetPath'), false);
  });

  it('reset request always uses generic success message', () => {
    assert.match(
      handlers,
      /If an account exists for that email, password reset instructions have been prepared/,
    );
  });

  it('schema keeps token id as primary key for hashed storage', () => {
    assert.match(migration, /password_reset_tokens/);
    assert.match(migration, /used_at/);
    assert.match(migration, /expires_at/);
  });

  it('sha256Hex produces stable hex digests', async () => {
    const a = await sha256Hex('token-one');
    const b = await sha256Hex('token-one');
    const c = await sha256Hex('token-two');
    assert.equal(a, b);
    assert.notEqual(a, c);
    assert.equal(a.length, 64);
  });
});

describe('reset account enumeration protection', () => {
  it('rate-limits reset request and confirm fail-closed', () => {
    assert.match(handlers, /rl:reset:/);
    assert.match(handlers, /rl:resetok:/);
    assert.match(handlers, /failClosed:\s*true/);
  });

  it('logs email failures without branching the client response', () => {
    assert.match(handlers, /auth\.reset\.email_fail/);
    assert.match(handlers, /return generic/);
  });
});
