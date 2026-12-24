import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  sessionCookieHeader,
  clearSessionCookieHeader,
  parseCookies,
  csrfOk,
  SESSION_COOKIE,
} from '../src/auth/session.js';

function req(url, headers = {}) {
  return new Request(url, { headers });
}

describe('session cookies', () => {
  it('sets Secure on https request.url', () => {
    const h = sessionCookieHeader('abc', req('https://example.com/'));
    assert.match(h, /Secure/);
    assert.match(h, /HttpOnly/);
    assert.match(h, /SameSite=Lax/);
    assert.match(h, new RegExp(`^${SESSION_COOKIE}=`));
  });

  it('omits Secure on localhost http', () => {
    const h = sessionCookieHeader('abc', req('http://localhost:8787/'));
    assert.doesNotMatch(h, /Secure/);
  });

  it('sets Secure when cf-visitor scheme is https even if url is http (edge quirk)', () => {
    const h = sessionCookieHeader('abc', req('http://example.com/', {
      'cf-visitor': '{"scheme":"https"}',
    }));
    assert.match(h, /Secure/);
  });

  it('does not set Secure merely because CF-Connecting-IP is present', () => {
    const h = sessionCookieHeader('abc', req('http://example.com/', {
      'CF-Connecting-IP': '1.2.3.4',
    }));
    assert.doesNotMatch(h, /Secure/);
  });

  it('clears cookie with Max-Age=0', () => {
    const h = clearSessionCookieHeader(req('https://example.com/'));
    assert.match(h, /Max-Age=0/);
    assert.match(h, /HttpOnly/);
  });

  it('parseCookies tolerates bad percent-encoding', () => {
    const r = req('https://example.com/', { cookie: 'a=%E0%A4%A; b=ok' });
    const c = parseCookies(r);
    assert.equal(c.b, 'ok');
    assert.ok('a' in c);
  });

  it('csrfOk requires matching token', () => {
    const session = { csrf: 'deadbeefcafebabe' };
    assert.equal(csrfOk(session, req('https://x/', { 'x-csrf-token': 'deadbeefcafebabe' }), null), true);
    assert.equal(csrfOk(session, req('https://x/'), 'deadbeefcafebabe'), true);
    assert.equal(csrfOk(session, req('https://x/', { 'x-csrf-token': 'wrong' }), null), false);
    assert.equal(csrfOk(null, req('https://x/'), 'x'), false);
  });
});
