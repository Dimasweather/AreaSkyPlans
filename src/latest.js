// Returns the newest station reading and the last 24 hours of history saved by the ingest endpoint.
// Needs a KV namespace bound as WX.
export async function handleLatest(env) {
  if (!env.WX) return json({ error: 'KV namespace WX is not bound' }, 500, 'no-store');
  const state = await env.WX.get('state', 'json');
  if (!state) return json({ latest: null, history: [] }, 200, 'public, max-age=30');
  return json(state, 200, 'public, max-age=60');
}

function json(body, status, cache) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache },
  });
}
