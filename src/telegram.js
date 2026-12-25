// Telegram helpers for AreaSkyPlans (truesky).
// Secrets in Cloudflare:
//   TELEGRAM_BOT_TOKEN  from @BotFather (never paste it anywhere else)
// Subscribers (Telegram chat ids) live in KV under "subs".
// Per-user unit preference lives in KV under "unit:<chatId>" ("F" or "C").
import { checkRateLimit, clientIp, rateLimitedResponse } from './rateLimit.js';

const MAX_SUBS = 50;
const MAX_HOOK_BODY = 65536;
const SETUP_RATE_LIMIT = 5;
const SETUP_RATE_WINDOW_SEC = 3600; // 5 setup attempts per hour per IP
const HOOK_RATE_LIMIT = 60;
const HOOK_RATE_WINDOW_SEC = 60;

const tg = (env, method, body) =>
  fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });

async function getSubs(env) { return (await env.WX.get('subs', 'json')) || []; }

export async function getUnit(env, chatId) {
  const u = await env.WX.get(`unit:${chatId}`);
  return u === 'C' ? 'C' : 'F';
}

async function setUnit(env, chatId, unit) {
  await env.WX.put(`unit:${chatId}`, unit === 'C' ? 'C' : 'F');
}

// Send one message to every subscriber. Returns how many got it.
export async function sendToAll(env, text) {
  const subs = await getSubs(env);
  let ok = 0;
  const gone = [];
  for (const id of subs) {
    try {
      const r = await tg(env, 'sendMessage', { chat_id: id, text });
      // Telegram often returns HTTP 200 even when the API call failed.
      const result = await r.json().catch(() => null);
      if (r.ok && result?.ok === true) ok++;
      else if (result?.error_code === 403 ||
               (result?.error_code === 400 && /chat not found|user is deactivated|bot was blocked/i.test(result.description || ''))) {
        gone.push(id);
      }
    } catch (e) { /* try the next one */ }
  }
  if (gone.length) await env.WX.put('subs', JSON.stringify(subs.filter((s) => !gone.includes(s))));
  return ok;
}

// Send a per-subscriber message. textFn(unit) returns the text for that unit ("F" or "C").
// Reuses the same delivery / cleanup logic as sendToAll. Returns how many got a message.
export async function sendToAllPersonalized(env, textFn) {
  const subs = await getSubs(env);
  let ok = 0;
  const gone = [];
  for (const id of subs) {
    try {
      const unit = await getUnit(env, id);
      const text = await textFn(unit);
      if (!text) continue;
      const r = await tg(env, 'sendMessage', { chat_id: id, text });
      const result = await r.json().catch(() => null);
      if (r.ok && result?.ok === true) ok++;
      else if (result?.error_code === 403 ||
               (result?.error_code === 400 && /chat not found|user is deactivated|bot was blocked/i.test(result.description || ''))) {
        gone.push(id);
      }
    } catch (e) { /* try the next one */ }
  }
  if (gone.length) await env.WX.put('subs', JSON.stringify(subs.filter((s) => !gone.includes(s))));
  return ok;
}

const HELP = [
  "I'm the AreaSkyPlans bot. I send freeze warnings, rain-tomorrow heads-ups and a morning summary for Raleigh, NC.",
  "",
  "Commands:",
  "/now - the weather right now",
  "/f or /fahrenheit - show temperatures in °F",
  "/c or /celsius - show temperatures in °C",
  "/unit - show your current unit",
  "/stop - stop messages",
  "/help - this list",
].join("\n");

export async function handleTelegramHook(request, env, token, nowTextFn) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.INGEST_TOKEN) return new Response('not found', { status: 404 });
  if (request.method !== 'POST') return new Response('method not allowed', { status: 405, headers: { Allow: 'POST' } });
  if (token !== 'hook') return new Response('not found', { status: 404 });
  // Telegram echoes back the secret we gave it when we set the webhook (only possible with simple tokens)
  if (request.headers.get('x-telegram-bot-api-secret-token') !== env.INGEST_TOKEN) {
    return new Response('not found', { status: 404 });
  }

  // Fail open so a KV blip does not break the bot. Never return non-2xx to Telegram after auth —
  // Telegram retries and may disable the webhook on repeated errors.
  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:tghook:${ip}`, HOOK_RATE_LIMIT, HOOK_RATE_WINDOW_SEC, { failClosed: false });
  if (!rl.allowed) {
    console.error('Telegram webhook rate limited for', ip);
    return new Response('ok');
  }

  const length = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(length) && length > MAX_HOOK_BODY) {
    // Still 200 so Telegram does not retry a huge payload forever.
    return new Response('ok');
  }

  const update = await request.json().catch(() => null);
  const m = update && update.message;
  if (!m || typeof m.text !== 'string' || !m.chat) return new Response('ok');
  const chat = m.chat.id;
  const reply = (text) => tg(env, 'sendMessage', { chat_id: chat, text }).catch(() => {});
  const [cmdRaw, ...rest] = m.text.trim().split(/\s+/);
  const cmd = cmdRaw.toLowerCase().replace(/@.*$/, '');
  const subs = await getSubs(env);
  const isSub = subs.includes(chat);

  if (cmd === '/start' || cmd === '/join') {
    if (isSub) {
      await reply("You're already signed up. Send /now for the weather.");
    } else if (subs.length >= MAX_SUBS) {
      await reply('Sorry, the list is full right now.');
    } else {
      await env.WX.put('subs', JSON.stringify([...subs, chat]));
      await reply(["You're in! You'll get freeze warnings, rain-tomorrow heads-ups and a morning summary.", "", HELP].join("\n"));
    }
  } else if (cmd === '/stop') {
    if (isSub) await env.WX.put('subs', JSON.stringify(subs.filter((s) => s !== chat)));
    await reply("Okay, I won't send you any more messages. Send /start anytime to come back.");
  } else if (cmd === '/f' || cmd === '/fahrenheit') {
    await setUnit(env, chat, 'F');
    await reply('Got it — temperatures will show in °F for you. Try /now.');
  } else if (cmd === '/c' || cmd === '/celsius') {
    await setUnit(env, chat, 'C');
    await reply('Got it — temperatures will show in °C for you. Try /now.');
  } else if (cmd === '/unit') {
    const u = await getUnit(env, chat);
    await reply(u === 'C' ? 'You are set to °C. Send /f to switch to Fahrenheit.' : 'You are set to °F. Send /c to switch to Celsius.');
  } else if (cmd === '/now') {
    if (!isSub) {
      await reply('Send /start first to join, then try /now.');
    } else {
      const unit = await getUnit(env, chat);
      await reply(await nowTextFn(unit));
    }
  } else if (cmd === '/help') {
    await reply(HELP);
  } else {
    await reply(isSub ? HELP : 'Send /start to join, then try /now or /help.');
  }
  return new Response('ok');
}

// Register the Telegram webhook with POST /api/telegram/setup and x-telegram-setup-token.
export async function handleTelegramSetup(request, env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.INGEST_TOKEN) return new Response('not found', { status: 404 });
  if (request.method !== 'POST') return new Response('method not allowed', { status: 405, headers: { Allow: 'POST' } });
  if (request.headers.get('x-telegram-setup-token') !== env.INGEST_TOKEN) return new Response('not found', { status: 404 });

  // Fail closed: setup is rare and sensitive.
  const ip = clientIp(request);
  const rl = await checkRateLimit(env, `rl:tgsetup:${ip}`, SETUP_RATE_LIMIT, SETUP_RATE_WINDOW_SEC, { failClosed: true });
  if (!rl.allowed) {
    return rateLimitedResponse(rl.resetSeconds, 'Setup rate limit reached. Try again later.');
  }

  const origin = new URL(request.url).origin.replace(/^http:/, 'https:');
  const body = { url: `${origin}/api/telegram/hook`, allowed_updates: ['message'], secret_token: env.INGEST_TOKEN };
  const r = await tg(env, 'setWebhook', body);
  const j = await r.json().catch(() => ({}));
  return new Response(j.ok ? 'Done. The bot is connected. Anyone can now send /start to join.' : 'Telegram said no: ' + (j.description || r.status), {
    status: j.ok ? 200 : 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
