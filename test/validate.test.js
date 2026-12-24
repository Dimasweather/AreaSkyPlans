import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateEmail, validateUsername, normalizeEmail } from '../src/auth/validate.js';

describe('validate', () => {
  it('normalizes email', () => {
    assert.equal(normalizeEmail('  A@B.Com '), 'a@b.com');
  });
  it('validates email', () => {
    assert.equal(validateEmail('ok@example.com').ok, true);
    assert.equal(validateEmail('bad').ok, false);
    assert.equal(validateEmail('a@b..com').ok, false);
  });
  it('validates username', () => {
    assert.equal(validateUsername('alice').ok, true);
    assert.equal(validateUsername('ab').ok, false);
    assert.equal(validateUsername('.alice').ok, false);
    assert.equal(validateUsername('alice!').ok, false);
  });
});
