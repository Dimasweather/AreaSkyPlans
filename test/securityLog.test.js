import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { securityLog } from '../src/auth/securityLog.js';

describe('securityLog', () => {
  it('does not throw and strips sensitive keys', () => {
    const lines = [];
    const orig = console.log;
    console.log = (msg) => lines.push(msg);
    try {
      securityLog('auth.login.fail', {
        userId: 'u1',
        password: 'secret',
        token: 't',
        cookie: 'c',
      });
    } finally {
      console.log = orig;
    }
    assert.equal(lines.length, 1);
    const payload = JSON.parse(lines[0]);
    assert.equal(payload.event, 'auth.login.fail');
    assert.equal(payload.userId, 'u1');
    assert.equal(payload.password, undefined);
    assert.equal(payload.token, undefined);
    assert.equal(payload.cookie, undefined);
  });
});
