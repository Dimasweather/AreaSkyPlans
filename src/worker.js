// AreaSkyPlans: one Cloudflare Worker that serves the web page (from /public) and the small API.
//   GET  /api/forecast        weather.gov forecast + alerts for Raleigh
//   GET  /api/latest          newest station reading + 24 h history
//   POST /api/ingest/<secret> the Ecowitt gateway uploads here
//   POST /api/ai              AreaSky AI (rate-limited)
import { handleForecast } from './forecast.js';
import { handleLatest } from './latest.js';
import { handleIngest } from './ingest.js';
import { handleTelegramHook, handleTelegramSetup } from './telegram.js';
import { runAlerts, describeNow } from './alerts.js';
import { handleAI } from './ai.js';
import { withSecurityHeaders } from './security.js';

export default {
  async fetch(request, env) {
    try {
      const response = await route(request, env);
      return withSecurityHeaders(response);
    } catch (err) {
      console.error('Worker request failed:', err?.message || err);
      return withSecurityHeaders(new Response('Internal error', {
        status: 500,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      }));
    }
  },

  // Cron Trigger (every 15 minutes): freeze, rain-tomorrow, morning summary and station-quiet alerts on Telegram.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runAlerts(env).catch((error) => {
      console.error('Scheduled weather alerts failed:', error);
    }));
  },
};

async function route(request, env) {
  const path = new URL(request.url).pathname;

  if (path === '/api/forecast') return handleForecast(env);
  if (path === '/api/ai') return handleAI(request, env);
  if (path === '/ai' || path === '/ai/') {
    return env.ASSETS.fetch(new Request(new URL('/ai.html', request.url), { headers: request.headers }));
  }
  if (path === '/quiz' || path === '/quiz/') {
    return env.ASSETS.fetch(new Request(new URL('/quiz.html', request.url), { headers: request.headers }));
  }
  if (path === '/api/latest') return handleLatest(env);
  if (path.startsWith('/api/ingest/')) {
    let token = '';
    try { token = decodeURIComponent(path.slice('/api/ingest/'.length)); } catch (e) { /* bad encoding */ }
    return handleIngest(request, env, token);
  }
  if (path === '/api/telegram/hook') {
    return handleTelegramHook(request, env, 'hook', (unit) => describeNow(env, unit));
  }
  if (path === '/api/telegram/setup') return handleTelegramSetup(request, env);
  if (path.startsWith('/api/')) return new Response('not found', { status: 404 });
  return env.ASSETS.fetch(request);
}
