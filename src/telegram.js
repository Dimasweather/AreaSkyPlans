// Telegram helpers for Dima's Sky.
// Secrets in Cloudflare:
//   TELEGRAM_BOT_TOKEN  from @BotFather (never paste it anywhere else)
//   TELEGRAM_JOIN_CODE  a short code of letters and numbers; people send "/start <code>" to subscribe
// Subscribers (Telegram chat ids) live in KV under "subs". No public sign-ups: you need the code.
const MAX_SUBS = 20;
const tg = (env, method, body) =>
  fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });

async function getSubs(env) { return (await env.WX.get('subs', 'json')) || []; }

// Send one message to every subscriber. Returns how many got it.
export async function sendToAll(env, text) {
  const subs = await getSubs(env);
  let ok = 0;
  const gone = [];
  for (const id of subs) {
    try {
      const r = await tg(env, 'sendMessage', { chat_id: id, text });
      if (r.ok) ok++;
      else if (r.status === 403) gone.push(id); // they blocked the bot
    } catch (e) { /* try the next one */ }
  }
  if (gone.length) await env.WX.put('subs', JSON.stringify(subs.filter((s) => !gone.includes(s))));
  return ok;
}

const HELP = "I'm the Dima's Sky bot. I send freeze warnings, rain-tomorrow heads-ups and a morning summary for Apex, NC.\n\nCommands:\n/now - the weather right now\n/stop - stop messages\n/help - this list";

export async function handleTelegramHook(request, env, token, nowText) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.INGEST_TOKEN || token !== env.INGEST_TOKEN) return new Response('not found', { status: 404 });
  if (request.method !== 'POST') return new Response('method not allowed', { status: 405 });
  // Telegram echoes back the secret we gave it when we set the webhook (only possible with simple tokens)
  if (/^[A-Za-z0-9_-]{1,256}$/.test(env.INGEST_TOKEN) && request.headers.get('x-telegram-bot-api-secret-token') !== env.INGEST_TOKEN) {
    return new Response('not found', { status: 404 });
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
    const code = rest[0] || '';
    if (isSub) { await reply("You're already signed up. Send /now for the weather."); }
    else if (env.TELEGRAM_JOIN_CODE && code === env.TELEGRAM_JOIN_CODE) {
      if (subs.length >= MAX_SUBS) { await reply('Sorry, the list is full.'); }
      else {
        await env.WX.put('subs', JSON.stringify([...subs, chat]));
        await reply("You're in! You'll get freeze warnings, rain-tomorrow heads-ups and a morning summary.\n\n" + HELP);
      }
    } else { await reply('To sign up, send /start and then the join code Dima gave you.'); }
  } else if (cmd === '/stop') {
    if (isSub) await env.WX.put('subs', JSON.stringify(subs.filter((s) => s !== chat)));
    await reply("Okay, I won't send you any more messages. Send /start and the code to come back.");
  } else if (cmd === '/now') {
    await reply(isSub ? await nowText() : 'Send /start and the join code first.');
  } else {
    await reply(isSub ? HELP : 'To sign up, send /start and then the join code Dima gave you.');
  }
  return new Response('ok');
}

// Open this once in a browser: /api/telegram/setup/<INGEST_TOKEN>. It tells Telegram where to send messages.
export async function handleTelegramSetup(request, env, token) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.INGEST_TOKEN || token !== env.INGEST_TOKEN) return new Response('not found', { status: 404 });
  const origin = new URL(request.url).origin.replace(/^http:/, 'https:');
  const body = { url: `${origin}/api/telegram/hook/${encodeURIComponent(token)}`, allowed_updates: ['message'] };
  if (/^[A-Za-z0-9_-]{1,256}$/.test(token)) body.secret_token = token;
  const r = await tg(env, 'setWebhook', body);
  const j = await r.json().catch(() => ({}));
  return new Response(j.ok ? 'Done. The bot is connected. Now send /start and your join code to the bot in Telegram.' : 'Telegram said no: ' + (j.description || r.status), {
    status: j.ok ? 200 : 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
