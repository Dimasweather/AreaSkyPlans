import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sendPasswordResetEmail } from '../src/auth/email.js';

describe('sendPasswordResetEmail', () => {
  it('returns not_configured when RESEND_API_KEY is missing', async () => {
    const r = await sendPasswordResetEmail({}, {
      to: 'user@example.com',
      resetUrl: 'https://example.com/reset?token=abc',
      username: 'alice',
    });
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'not_configured');
  });

  it('posts to Resend and succeeds on HTTP 200', async () => {
    const calls = [];
    const orig = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ id: 'msg_1' }), { status: 200 });
    };
    try {
      const r = await sendPasswordResetEmail(
        { RESEND_API_KEY: 're_test', RESEND_FROM_EMAIL: 'Test <noreply@example.com>' },
        { to: 'user@example.com', resetUrl: 'https://app.example/reset?token=tok123', username: 'bob' },
      );
      assert.equal(r.ok, true);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, 'https://api.resend.com/emails');
      const headers = calls[0].init.headers;
      assert.equal(headers.Authorization, 'Bearer re_test');
      const body = JSON.parse(calls[0].init.body);
      assert.deepEqual(body.to, ['user@example.com']);
      assert.match(body.text, /tok123/);
      assert.match(body.html, /tok123/);
      assert.equal(body.text.includes('password_hash'), false);
      assert.equal(body.html.includes('password_hash'), false);
      assert.equal(JSON.stringify(body).includes('re_test'), false);
    } finally {
      globalThis.fetch = orig;
    }
  });

  it('returns failure on non-OK Resend response without throwing', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = async () => new Response('nope', { status: 429 });
    try {
      const r = await sendPasswordResetEmail(
        { RESEND_API_KEY: 're_test' },
        { to: 'user@example.com', resetUrl: 'https://x/reset?token=t', username: 'x' },
      );
      assert.equal(r.ok, false);
      assert.equal(r.reason, 'http_429');
    } finally {
      globalThis.fetch = orig;
    }
  });

  it('returns network failure when fetch throws', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = async () => {
      throw new Error('offline');
    };
    try {
      const r = await sendPasswordResetEmail(
        { RESEND_API_KEY: 're_test' },
        { to: 'user@example.com', resetUrl: 'https://x/reset?token=t' },
      );
      assert.equal(r.ok, false);
      assert.equal(r.reason, 'network');
    } finally {
      globalThis.fetch = orig;
    }
  });

  it('never puts API key or private records in the outbound body', async () => {
    const orig = globalThis.fetch;
    let bodyStr = '';
    globalThis.fetch = async (_u, init) => {
      bodyStr = init.body;
      return new Response('{}', { status: 200 });
    };
    try {
      await sendPasswordResetEmail(
        { RESEND_API_KEY: 're_SECRET_KEY' },
        {
          to: 'user@example.com',
          resetUrl: 'https://x/reset?token=opaque',
          username: 'alice',
        },
      );
      assert.equal(bodyStr.includes('re_SECRET_KEY'), false);
      assert.equal(bodyStr.includes('password_hash'), false);
      assert.equal(bodyStr.includes('password_salt'), false);
      assert.equal(bodyStr.includes('asp_session'), false);
      assert.equal(bodyStr.includes('user_id'), false);
      assert.equal(bodyStr.includes('csrf'), false);
    } finally {
      globalThis.fetch = orig;
    }
  });
});
