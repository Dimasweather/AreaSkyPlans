// Generates supplemental quiz questions with Groq. The API key stays in Worker secrets.
const CATEGORIES = new Set([
  'Tech', 'Nature', 'Weather', 'Filmmaking', 'Celebrities',
  'Space & Astronomy', 'Science', 'Geography', 'Sports', 'History',
]);

export async function handleQuizGenerate(request, env) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  if (!env.GROQ_API_KEY) return reply({ error: 'Groq is not configured. Add GROQ_API_KEY as a Worker secret.' }, 503);

  // The endpoint is intended for the same-origin Games page, not third-party sites.
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) return reply({ error: 'Cross-origin requests are not allowed.' }, 403);
    } catch { return reply({ error: 'Invalid request origin.' }, 403); }
  }

  // Best-effort per-IP quotas backed by the existing Worker KV binding.
  // Hash the address so raw client IPs are never stored in KV.
  const clientIp = request.headers.get('CF-Connecting-IP') || '';
  if (!clientIp) return reply({ error: 'Could not verify request source.' }, 400);
  if (!env.WX) return reply({ error: 'Quiz generation is temporarily unavailable.' }, 503);
  const ipDigest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clientIp));
  const ipKey = [...new Uint8Array(ipDigest)].map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32);
  const now = Date.now();
  const windowKey = 'quiz-rate:10m:' + ipKey + ':' + Math.floor(now / 600000);
  const dayKey = 'quiz-rate:day:' + ipKey + ':' + Math.floor(now / 86400000);
  let shortCount, dailyCount;
  try {
    const [windowCount, dayCount] = await Promise.all([env.WX.get(windowKey), env.WX.get(dayKey)]);
    shortCount = Number(windowCount || 0);
    dailyCount = Number(dayCount || 0);
    if (shortCount >= 5 || dailyCount >= 30) {
      const retryAfter = shortCount >= 5 ? 600 - Math.floor((now % 600000) / 1000) : 86400 - Math.floor((now % 86400000) / 1000);
      return new Response(JSON.stringify({ error: 'Quiz generation limit reached. Please try again later.' }), {
        status: 429,
        headers: { ...headers, 'Retry-After': String(Math.max(1, retryAfter)) },
      });
    }
    await Promise.all([
      env.WX.put(windowKey, String(shortCount + 1), { expirationTtl: 1200 }),
      env.WX.put(dayKey, String(dailyCount + 1), { expirationTtl: 172800 }),
    ]);
  } catch (error) {
    console.error('Quiz rate limiter unavailable:', error);
    return reply({ error: 'Quiz generation is temporarily unavailable.' }, 503);
  }

  let input;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return reply({ error: 'Request is too large' }, 413);
    input = JSON.parse(raw);
  } catch { return reply({ error: 'Invalid JSON request' }, 400); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return reply({ error: 'Invalid request body' }, 400);
  const category = String(input.category || '');
  const difficulty = String(input.difficulty || '');
  const count = difficulty === 'regular' ? 4 : difficulty === 'big' ? 3 : 0;
  if (!CATEGORIES.has(category) || !count) return reply({ error: 'Invalid category or difficulty' }, 400);

  const recent = Array.isArray(input.recent) ? input.recent.slice(0, 30).map((x) => String(x).slice(0, 180)) : [];
  const level = difficulty === 'big' ? 'challenging, advanced but fair' : 'general knowledge, accessible but not trivial';
  const prompt = [
    'Create exactly ' + count + ' original multiple-choice quiz questions.',
    'Category: ' + category + '. Difficulty: ' + level + '.',
    'Avoid these previously used question prompts: ' + JSON.stringify(recent),
    'Each question must be factually accurate, unambiguous, and self-contained.',
    'Each question must have exactly four distinct answer choices and exactly one correct answer.',
    'Return JSON only, with this exact shape: {"questions":[{"q":"question","a":["choice 1","choice 2","choice 3","choice 4"],"correct":0,"why":"brief explanation"}]}.',
    'The correct field is a zero-based integer from 0 to 3. Do not include markdown.',
  ].join(' ');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        temperature: 0.85,
        max_tokens: 1800,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You write accurate educational quiz questions. Follow the requested JSON schema exactly.' },
          { role: 'user', content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(18000),
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error('Groq quiz request failed:', response.status, detail.slice(0, 500));
      return reply({ error: 'Groq could not generate questions right now.' }, 502);
    }
    const data = await response.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}');
    const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const valid = questions.filter((item) =>
      item && typeof item.q === 'string' && item.q.trim().length >= 10 &&
      Array.isArray(item.a) && item.a.length === 4 &&
      item.a.every((choice) => typeof choice === 'string' && choice.trim().length > 0) &&
      new Set(item.a.map((choice) => choice.trim().toLowerCase())).size === 4 &&
      Number.isInteger(item.correct) && item.correct >= 0 && item.correct <= 3 &&
      typeof item.why === 'string' && item.why.trim().length > 0
    ).slice(0, count).map((item) => ({
      q: item.q.trim(), a: item.a.map((choice) => choice.trim()),
      correct: item.correct, why: item.why.trim(),
    }));
    if (valid.length !== count) return reply({ error: 'Groq returned incomplete questions. Please retry.' }, 502);
    return reply({ questions: valid, source: 'groq' });
  } catch (error) {
    console.error('Groq quiz generation error:', error);
    return reply({ error: 'Could not reach Groq. Please try again.' }, 502);
  }
}
