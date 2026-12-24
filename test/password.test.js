import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, validatePassword } from '../src/auth/password.js';

describe('password hashing', () => {
  it('hashes and verifies a strong password', async () => {
    const stored = await hashPassword('Str0ngPass!!');
    assert.equal(stored.algo, 'pbkdf2-sha256');
    assert.equal(stored.iters, 210000);
    assert.ok(stored.salt.length >= 32);
    assert.ok(stored.hash.length >= 64);
    assert.equal(await verifyPassword('Str0ngPass!!', stored), true);
    assert.equal(await verifyPassword('wrong-password', stored), false);
  });

  it('rejects weak passwords', () => {
    assert.ok(validatePassword('short'));
    assert.ok(validatePassword('alllowercase1'));
    assert.ok(validatePassword('ALLUPPERCASE1'));
    assert.ok(validatePassword('NoDigitsHere'));
    assert.ok(validatePassword('Has Space1A'));
    assert.equal(validatePassword('GoodPass12', { username: 'GoodPass12' }), 'Password must not contain your username.');
  });

  it('accepts a policy-compliant password', () => {
    assert.equal(validatePassword('GoodPass12'), null);
  });
});
