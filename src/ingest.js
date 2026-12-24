// The Ecowitt GW1100 gateway sends readings here (Ecowitt "customized" upload, or Wunderground style).
// The <secret> in the path is the only password the gateway can send, so keep it private.
// Set INGEST_TOKEN as a secret in Cloudflare, and bind a KV namespace called WX.
//
// Free KV allows about 1,000 writes a day, so we save at most once every 5 minutes and keep
// one history point every 10 minutes for 24 hours (about 288 writes a day).
import { checkRateLimit, clientIp, rateLimitedPlain } from './rateLimit.js';

const SAVE_EVERY_MS = 5 * 60 * 1000;
const HISTORY_EVERY_MS = 10 * 60 * 1000;
const KEEP_MS = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 8192;
// Burst protection: even with a valid token, limit how often one IP can hit ingest.
const INGEST_RATE_LIMIT = 30;
const INGEST_RATE_WINDOW_SEC = 60;

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

export async function handleIngest(request, env, token) {
  // Wrong or missing token → 404 (do not reveal that the endpoint exists).
  if (!env.INGEST_TOKEN || token !== env.INGEST_TOKEN) return new Response('not found', { status: 404 });
  if (!env.WX) return new Response('storage not set up', { status: 500 });
  if (request.method !== 'POST') return new Response('method not allowed', { status: 405, headers: { Allow: 'POST' } });

  // Fail closed: token is already verified. If KV rate-limit storage is unavailable, reject
  // rather than allowing unlimited uploads (gateway retries; free-tier KV abuse is worse).
  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:ingest:${ip}`, INGEST_RATE_LIMIT, INGEST_RATE_WINDOW_SEC, { failClosed: true });
  if (!rl.allowed) {
    return rateLimitedPlain(rl.resetSeconds, 'rate limit exceeded');
  }

  const type = (request.headers.get('content-type') || '').toLowerCase();
  const length = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) return new Response('payload too large', { status: 413 });

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return new Response('payload too large', { status: 413 });

  const data = {};
  if (type.includes('application/json')) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return new Response('bad payload', { status: 400 });
      Object.assign(data, parsed);
    } catch { return new Response('bad payload', { status: 400 }); }
  } else if (type.includes('application/x-www-form-urlencoded') || type === '' || type.includes('text/plain')) {
    // Gateways often send form-urlencoded; some send bare query-style bodies.
    new URLSearchParams(raw).forEach((v, k) => (data[k] = v));
  } else {
    return new Response('unsupported content type', { status: 415 });
  }

  // Ecowitt field names: tempf, humidity (outdoor), baromrelin / baromabsin (pressure in inHg)
  const tempF = num(data.tempf);
  const rh = num(data.humidity);
  const press = num(data.baromrelin ?? data.baromin ?? data.baromabsin); // Ecowitt, Wunderground-style and Ambient consoles

  // Throw away impossible readings so a glitch never reaches the page.
  if (tempF === null || tempF < -40 || tempF > 130) return new Response('bad temperature', { status: 400 });
  if (rh === null || rh < 0 || rh > 100) return new Response('bad humidity', { status: 400 });
  const pressOk = press !== null && press > 25 && press < 32;

  const now = Date.now();
  const prev = (await env.WX.get('state', 'json')) || { latest: null, history: [] };
  if (prev.latest && now - prev.latest.ts < SAVE_EVERY_MS) return new Response('ok');

  const reading = {
    ts: now,
    tempF: Math.round(tempF * 10) / 10,
    rh: Math.round(rh),
    pressInHg: pressOk ? Math.round(press * 1000) / 1000 : prev.latest?.pressInHg ?? null,
  };

  const history = prev.history || [];
  const lastPoint = history[history.length - 1];
  if (!lastPoint || now - lastPoint.ts >= HISTORY_EVERY_MS) history.push(reading);
  while (history.length && history[0].ts < now - KEEP_MS) history.shift();

  await env.WX.put('state', JSON.stringify({ latest: reading, history }));
  return new Response('ok');
}
