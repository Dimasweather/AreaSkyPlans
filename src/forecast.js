// Fetches the Raleigh forecast, hourly forecast and active alerts from weather.gov (National Weather Service).
// No key needed. NWS asks for a User-Agent with contact info: set NWS_CONTACT (an email or website) as a secret in Cloudflare.
const LAT = 35.7796;
const LON = -78.6382;

export async function fetchForecast(env) {
  const ua = env.NWS_CONTACT ? `AreaSkyPlans (${env.NWS_CONTACT})` : 'AreaSkyPlans weather site';
  const headers = { 'User-Agent': ua, Accept: 'application/geo+json' };
  const get = async (url) => {
    const r = await fetch(url, { headers, cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  };
  const point = await get(`https://api.weather.gov/points/${LAT},${LON}`);
  const [daily, hourly, alerts] = await Promise.all([
    get(point.properties.forecast),
    get(point.properties.forecastHourly),
    get(`https://api.weather.gov/alerts/active?point=${LAT},${LON}`).catch(() => ({ features: [] })),
  ]);
  return {
    fetched: new Date().toISOString(),
    periods: daily.properties.periods.map((p) => ({
      name: p.name, startTime: p.startTime, isDaytime: p.isDaytime, temperature: p.temperature,
      shortForecast: p.shortForecast, pop: p.probabilityOfPrecipitation?.value ?? 0,
      windSpeed: p.windSpeed, windDirection: p.windDirection,
    })),
    hourly: hourly.properties.periods.slice(0, 24).map((p) => ({
      startTime: p.startTime, temperature: p.temperature, shortForecast: p.shortForecast,
      pop: p.probabilityOfPrecipitation?.value ?? 0, windSpeed: p.windSpeed, windDirection: p.windDirection,
    })),
    alerts: (alerts.features || []).map((f) => ({
      event: f.properties.event, headline: f.properties.headline, severity: f.properties.severity, ends: f.properties.ends,
    })),
  };
}

export async function handleForecast(env) {
  try {
    const body = await fetchForecast(env);
    return new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'forecast unavailable' }), {
      status: 502, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
}
