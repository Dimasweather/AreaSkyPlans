// Dima's Sky: one Cloudflare Worker that serves the web page (from /public) and the small API.
//   GET  /api/forecast        weather.gov forecast + alerts for Apex
//   GET  /api/latest          newest station reading + 24 h history
//   POST /api/ingest/<secret> the Ecowitt gateway uploads here
import { handleForecast } from './forecast.js';
import { handleLatest } from './latest.js';
import { handleIngest } from './ingest.js';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/forecast') return handleForecast(env);
    if (path === '/api/latest') return handleLatest(env);
    if (path.startsWith('/api/ingest/')) {
      let token = '';
      try { token = decodeURIComponent(path.slice('/api/ingest/'.length)); } catch (e) { /* bad encoding */ }
      return handleIngest(request, env, token);
    }
    if (path.startsWith('/api/')) return new Response('not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },

  // Later: a scheduled() function here will check for freeze / rain and send the Telegram alerts.
};
