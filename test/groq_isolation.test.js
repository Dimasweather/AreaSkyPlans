import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const aiSrc = readFileSync(join(root, 'src/ai.js'), 'utf8');
const handlersSrc = readFileSync(join(root, 'src/auth/handlers.js'), 'utf8');

describe('Groq privacy isolation', () => {
  it('ai.js does not reference DB, sessions, or password material', () => {
    assert.equal(/env\.DB\b/.test(aiSrc), false);
    assert.equal(/asp_session/.test(aiSrc), false);
    assert.equal(/getSessionUser/.test(aiSrc), false);
    assert.equal(/password_hash/.test(aiSrc), false);
    assert.equal(/password_salt/.test(aiSrc), false);
    assert.equal(/SESSION_COOKIE/.test(aiSrc), false);
  });

  it('ai.js only sends message content to the model path (no account fields in body parse)', () => {
    assert.match(aiSrc, /body\?\.message|body\.message/);
    assert.equal(/body\?\.password/.test(aiSrc), false);
    assert.equal(/body\?\.email/.test(aiSrc), false);
    assert.equal(/body\?\.session/.test(aiSrc), false);
  });

  it('auth handlers never import or call Groq', () => {
    assert.equal(/groq/i.test(handlersSrc), false);
    assert.equal(/api\.groq\.com/.test(handlersSrc), false);
  });
});
