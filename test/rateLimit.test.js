import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit, clientIp } from '../src/rateLimit.js';

function mockWx(store = new Map()) {
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, value);
    },
    _store: store,
  };
}

describe('rateLimit', () => {
  it('allows up to limit then denies', async () => {
    const env = { WX: mockWx() };
    const key = 'rl:test:ip';
    for (let i = 0; i < 3; i++) {
      const r = await checkRateLimit(env, key, 3, 60, { failClosed: true });
      assert.equal(r.allowed, true);
    }
    const denied = await checkRateLimit(env, key, 3, 60, { failClosed: true });
    assert.equal(denied.allowed, false);
  });

  it('failClosed denies when WX missing', async () => {
    const r = await checkRateLimit({}, 'k', 5, 60, { failClosed: true });
    assert.equal(r.allowed, false);
  });

  it('failOpen allows when WX missing', async () => {
    const r = await checkRateLimit({}, 'k', 5, 60, { failClosed: false });
    assert.equal(r.allowed, true);
  });

  it('clientIp uses CF-Connecting-IP only', () => {
    const r = new Request('https://x/', {
      headers: {
        'CF-Connecting-IP': '9.9.9.9',
        'X-Forwarded-For': '1.1.1.1',
      },
    });
    assert.equal(clientIp(r), '9.9.9.9');
  });
});
