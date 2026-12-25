// Runs every 15 minutes (Cron Trigger in wrangler.jsonc) and sends Telegram messages when needed:
//   morning summary (after 7 AM), freeze tonight (after 3 PM), rain likely tomorrow (after 5 PM),
//   and a heads-up to the owner when the station goes quiet (and when it comes back).
// Each message type is sent at most once a day. State is kept in KV under "alertstate".
// Temperature alerts (morning summary, freeze) respect each subscriber's unit preference (°F or °C),
// same as /now. Non-temperature alerts are sent as a single broadcast.
import { fetchForecast } from './forecast.js';
import { sendToAll, sendToAllPersonalized } from './telegram.js';

const TZ = 'America/New_York';
const keyFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const hourFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', hour12: false });
const dateKey = (d) => keyFmt.format(d);
function tomorrowKey(now) {
  const [year, month, day] = dateKey(now).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}
const hourOf = (d) => Number(hourFmt.format(d)) % 24;
const OFFLINE_MIN = 45;
const FRESH_MIN = 20;

function dayPeriods(fc, key) {
  return (fc && fc.periods ? fc.periods : []).filter((p) => dateKey(new Date(p.startTime)) === key);
}
export function tomorrowPop(fc, now) {
  const ps = dayPeriods(fc, tomorrowKey(now));
  return ps.length ? Math.max(...ps.map((p) => p.pop || 0)) : null;
}
export function tonightLow(fc) {
  const p = (fc && fc.periods ? fc.periods : []).find((x) => !x.isDaytime);
  return p ? p.temperature : null;
}
function currentTemp(station, fc, now) {
  if (station && station.latest && now - station.latest.ts <= FRESH_MIN * 60000) return { t: Math.round(station.latest.tempF), src: 'measured at home' };
  const h = fc && fc.hourly && fc.hourly[0];
  return h ? { t: Math.round(h.temperature), src: 'from weather.gov' } : null;
}
const rainWord = (p) => (p >= 60 ? 'rain likely' : p >= 30 ? 'rain possible' : 'rain unlikely');

export function fmtTemp(tempF, unit) {
  if (unit === 'C') return Math.round((tempF - 32) * 5 / 9) + '°C';
  return Math.round(tempF) + '°F';
}

export async function describeNow(env, unit = 'F', now = new Date(), forecastFn = fetchForecast) {
  const station = env.WX ? await env.WX.get('state', 'json') : null;
  let fc = null;
  try { fc = await forecastFn(env); } catch (e) { /* forecast down */ }
  const cur = currentTemp(station, fc, now);
  const lines = [];
  if (cur) lines.push(`Right now in Raleigh: ${fmtTemp(cur.t, unit)} (${cur.src}).`);
  const h = fc && fc.hourly && fc.hourly[0];
  if (h) lines.push(h.shortForecast + '.');
  const pop = fc ? tomorrowPop(fc, now) : null;
  if (pop !== null) lines.push(`Tomorrow: ${pop}% chance of rain (${rainWord(pop)}).`);
  return lines.length ? lines.join('\n') : "I can't get the weather right now. Try again in a few minutes.";
}

export async function runAlerts(env, now = new Date(), forecastFn = fetchForecast, send = sendToAll, sendPersonalized = sendToAllPersonalized) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.WX) return [];
  const before = JSON.stringify((await env.WX.get('alertstate', 'json')) || { sent: {}, offline: false });
  const st = JSON.parse(before);
  st.sent = st.sent || {};
  const station = await env.WX.get('state', 'json');
  let fc = null;
  try { fc = await forecastFn(env); } catch (e) { /* forecast down: station alerts can still run */ }
  const today = dateKey(now), hr = hourOf(now);
  const out = [];
  // Broadcast (identical text for everyone)
  const once = async (type, text) => {
    if (st.sent[type] === today) return;
    if ((await send(env, text)) > 0) { st.sent[type] = today; out.push(text); }
  };
  // Per-subscriber text that respects unit preference (°F / °C)
  const oncePersonalized = async (type, textFn) => {
    if (st.sent[type] === today) return;
    if ((await sendPersonalized(env, textFn)) > 0) {
      st.sent[type] = today;
      // Record a representative sample (F) so tests / logs still see content
      out.push(await textFn('F'));
    }
  };

  if (fc && hr >= 7 && hr < 12) {
    const cur = currentTemp(station, fc, now);
    const day = dayPeriods(fc, today);
    const hi = day.find((p) => p.isDaytime), lo = (fc.periods || []).find((p) => !p.isDaytime);
    const pop = tomorrowPop(fc, now);
    await oncePersonalized('summary', (unit) => {
      const lines = ['Good morning from AreaSkyPlans!'];
      if (cur) lines.push(`Now: ${fmtTemp(cur.t, unit)} (${cur.src}).`);
      if (hi || lo) {
        const hiPart = hi ? 'high ' + fmtTemp(hi.temperature, unit) : '';
        const loPart = lo ? 'low ' + fmtTemp(lo.temperature, unit) : '';
        const mid = hi && lo ? ', ' : '';
        const forecast = hi ? '. ' + hi.shortForecast + '.' : '';
        lines.push(`Today: ${hiPart}${mid}${loPart}${forecast}`);
      }
      if (pop !== null) lines.push(`Tomorrow: ${pop}% chance of rain.`);
      return lines.join('\n');
    });
  }
  if (fc && hr >= 15 && hr < 23) {
    const low = tonightLow(fc);
    // Threshold is always in °F (weather.gov / station data); display converts.
    if (low !== null && low <= 32) {
      await oncePersonalized('freeze', (unit) =>
        `Freeze tonight: the low is ${fmtTemp(low, unit)}. Cover tender plants and bring pets inside.`);
    }
  }
  if (fc && hr >= 17 && hr < 23) {
    const pop = tomorrowPop(fc, now);
    if (pop !== null && pop >= 60) await once('rain', `Rain likely tomorrow: ${pop}% chance. Bring an umbrella, and check the rain gauge after school!`);
  }

  // Station quiet / back. Only counts once the station has reported at least once.
  if (station && station.latest) {
    const mins = Math.round((now - station.latest.ts) / 60000);
    if (mins > OFFLINE_MIN && !st.offline) {
      if ((await send(env, `The station hasn't reported for ${mins} minutes. Check the gateway's power and Wi-Fi, and the sensor's batteries.`)) > 0) { st.offline = true; out.push('offline'); }
    } else if (mins <= FRESH_MIN && st.offline) {
      if ((await send(env, 'The station is reporting again.')) > 0) { st.offline = false; out.push('back'); }
    }
  }

  const after = JSON.stringify(st);
  if (after !== before) await env.WX.put('alertstate', after);
  return out;
}
