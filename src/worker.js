// AreaSkyPlans: one Cloudflare Worker that serves the web page (from /public) and the small API.
//   GET  /api/forecast        weather.gov forecast + alerts for Raleigh
//   GET  /api/latest          newest station reading + 24 h history
//   POST /api/ingest/<secret> the Ecowitt gateway uploads here
//   POST /api/ai              AreaSky AI (rate-limited)
//   /api/auth/*               signup, login, logout, session, password reset
import { handleForecast } from './forecast.js';
import { handleLatest } from './latest.js';
import { handleIngest } from './ingest.js';
import { handleTelegramHook, handleTelegramSetup } from './telegram.js';
import { runAlerts, describeNow } from './alerts.js';
import { handleAI } from './ai.js';
import { withSecurityHeaders } from './security.js';
import {
  handleSignup,
  handleLogin,
  handleLogout,
  handleMe,
  handlePasswordResetRequest,
  handlePasswordResetConfirm,
} from './auth/handlers.js';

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
  if (path === '/api/auth/signup') return handleSignup(request, env);
  if (path === '/api/auth/login') return handleLogin(request, env);
  if (path === '/api/auth/logout') return handleLogout(request, env);
  if (path === '/api/auth/me') return handleMe(request, env);
  if (path === '/api/auth/password-reset/request') return handlePasswordResetRequest(request, env);
  if (path === '/api/auth/password-reset/confirm') return handlePasswordResetConfirm(request, env);
  if (path === '/ai' || path === '/ai/') {
    return env.ASSETS.fetch(new Request(new URL('/ai.html', request.url), { headers: request.headers }));
  }
  if (path === '/quiz' || path === '/quiz/') {
    return env.ASSETS.fetch(new Request(new URL('/quiz.html', request.url), { headers: request.headers }));
  }
  if (path === '/login' || path === '/login/') {
    return env.ASSETS.fetch(new Request(new URL('/login.html', request.url), { headers: request.headers }));
  }
  if (path === '/signup' || path === '/signup/') {
    return env.ASSETS.fetch(new Request(new URL('/signup.html', request.url), { headers: request.headers }));
  }
  if (path === '/account' || path === '/account/') {
    return env.ASSETS.fetch(new Request(new URL('/account.html', request.url), { headers: request.headers }));
  }
  if (path === '/reset' || path === '/reset/') {
    return env.ASSETS.fetch(new Request(new URL('/reset.html', request.url), { headers: request.headers }));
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
  return serveAsset(request, env);
}

/** Serve static assets; inject Log in / Account nav on the weather home HTML. */
async function serveAsset(request, env) {
  const path = new URL(request.url).pathname;
  const isHome = path === '/' || path === '/index.html' || path === '';
  const response = await env.ASSETS.fetch(request);
  if (!isHome) return response;

  const ct = (response.headers.get('content-type') || '').toLowerCase();
  let html = '';
  if (response.ok && ct.includes('text/html')) {
    html = await response.text();
  }
  // If public/index.html is still a stub, load the last known-good page from main.
  if (!html.includes('id="temp"') || html.length < 5000) {
    try {
      const upstream = await fetch(
        'https://raw.githubusercontent.com/Dimasweather/AreaSkyPlans/main/public/index.html',
        { cf: { cacheTtl: 300, cacheEverything: true } },
      );
      if (upstream.ok) html = await upstream.text();
    } catch (e) {
      console.error('Home HTML fallback failed');
    }
  }
  if (!html.includes('id="temp"')) {
    return new Response('Weather page is temporarily unavailable. Try /login or redeploy with public/index.html from main.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  if (!html.includes('id="nav-auth"') && html.includes('href="/ai">Ask AI</a>')) {
    html = html.replace(
      'href="/ai">Ask AI</a>',
      'href="/ai">Ask AI</a><a class="ai-link" href="/login" id="nav-auth">Log in</a>',
    );
  }
  if (!html.includes("getElementById('nav-auth')") && html.includes('</body>')) {
    html = html.replace(
      '</body>',
      `<script>(function(){var a=document.getElementById('nav-auth');if(!a)return;fetch('/api/auth/me',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(d){if(d&&d.authenticated){a.href='/account';a.textContent='Account';}}).catch(function(){});})();</script></body>`,
    );
  }
  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}
