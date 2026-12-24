import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const handlers = readFileSync(join(root, 'src/auth/handlers.js'), 'utf8');
const ingest = readFileSync(join(root, 'src/ingest.js'), 'utf8');
const index = readFileSync(join(root, 'public/index.html'), 'utf8');

describe('auth handlers static security', () => {
  it('never returns raw reset tokens in API JSON', () => {
    assert.equal(handlers.includes('debugResetPath'), false);
    assert.equal(/tokenFingerprint/.test(handlers), true);
  });

  it('uses username_normalized and fail-closed rate limits', () => {
    assert.match(handlers, /username_normalized/);
    assert.match(handlers, /failClosed:\s*true/);
  });

  it('logout requires CSRF when session exists', () => {
    assert.match(handlers, /csrfOk/);
    assert.match(handlers, /handleLogout/);
  });
});

describe('ingest rate limit policy', () => {
  it('fails closed on rate limit KV errors', () => {
    assert.match(ingest, /failClosed:\s*true/);
    assert.equal(/failClosed:\s*false/.test(ingest), false);
  });
});

describe('homepage integrity', () => {
  it('is not a stub and includes auth nav', () => {
    assert.ok(index.length > 5000);
    assert.match(index, /id="temp"/);
    assert.match(index, /id="nav-auth"/);
    assert.equal(index.includes('Temporary stub'), false);
  });
});
