/**
 * Unit tests for temperature unit preference in scheduled alerts and /now.
 * Run: node --test test/alerts-unit.test.js
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fmtTemp, runAlerts, describeNow } from '../src/alerts.js';

describe('fmtTemp', () => {
  it('returns Fahrenheit by default / for F', () => {
    assert.equal(fmtTemp(32, 'F'), '32°F');
    assert.equal(fmtTemp(68, 'F'), '68°F');
    assert.equal(fmtTemp(36.4, 'F'), '36°F');
  });

  it('converts to Celsius when unit is C', () => {
    assert.equal(fmtTemp(32, 'C'), '0°C');
    assert.equal(fmtTemp(68, 'C'), '20°C');
    // 36°F ≈ 2.22°C → rounds to 2°C
    assert.equal(fmtTemp(36, 'C'), '2°C');
    // 62°F ≈ 16.67 → 17°C
    assert.equal(fmtTemp(62, 'C'), '17°C');
    // 49°F ≈ 9.44 → 9°C
    assert.equal(fmtTemp(49, 'C'), '9°C');
  });
});

function mockEnv(unitsByChat = {}) {
  const store = {
    subs: JSON.stringify(Object.keys(unitsByChat).map(Number)),
    alertstate: null,
    state: null,
  };
  for (const [id, u] of Object.entries(unitsByChat)) {
    store[`unit:${id}`] = u;
  }
  return {
    TELEGRAM_BOT_TOKEN: 'test-token',
    WX: {
      async get(key, type) {
        const v = store[key];
        if (v == null) return null;
        if (type === 'json') return JSON.parse(v);
        return v;
      },
      async put(key, value) {
        store[key] = value;
      },
    },
    _store: store,
  };
}

function mockForecast({ nowTempF = 36, high = 62, low = 49, pop = 20, isDaytime = true } = {}) {
  return async () => ({
    periods: [
      { startTime: new Date().toISOString(), isDaytime: true, temperature: high, shortForecast: 'Partly cloudy', pop },
      { startTime: new Date().toISOString(), isDaytime: false, temperature: low, shortForecast: 'Clear', pop: 0 },
    ],
    hourly: [{ temperature: nowTempF, shortForecast: 'Mostly clear' }],
  });
}

describe('runAlerts morning summary respects unit preference', () => {
  it('sends Celsius text to C subscribers and Fahrenheit to F subscribers', async () => {
    const env = mockEnv({ 1001: 'C', 1002: 'F' });
    const sent = []; // { chatId, text }
    const sendPersonalized = async (_env, textFn) => {
      // Simulate two subscribers with different units
      const tC = await textFn('C');
      const tF = await textFn('F');
      sent.push({ unit: 'C', text: tC });
      sent.push({ unit: 'F', text: tF });
      return 2;
    };
    const send = async () => 0; // unused for summary

    // 8 AM Eastern on a fixed date so hr >= 7 && < 12
    const morning = new Date('2026-12-24T13:00:00Z'); // 8 AM EST
    const out = await runAlerts(env, morning, mockForecast({ nowTempF: 36, high: 62, low: 49 }), send, sendPersonalized);

    assert.ok(out.length >= 1, 'summary should be recorded');
    const cMsg = sent.find((s) => s.unit === 'C').text;
    const fMsg = sent.find((s) => s.unit === 'F').text;

    assert.match(cMsg, /Good morning from AreaSkyPlans!/);
    assert.match(cMsg, /Now: 2°C/);
    assert.match(cMsg, /high 17°C/);
    assert.match(cMsg, /low 9°C/);
    assert.doesNotMatch(cMsg, /°F/);

    assert.match(fMsg, /Now: 36°F/);
    assert.match(fMsg, /high 62°F/);
    assert.match(fMsg, /low 49°F/);
    assert.doesNotMatch(fMsg, /°C/);
  });

  it('freeze alert displays low in subscriber unit (threshold still °F)', async () => {
    const env = mockEnv({ 2001: 'C' });
    const sent = [];
    const sendPersonalized = async (_env, textFn) => {
      sent.push(await textFn('C'));
      return 1;
    };
    const send = async () => 0;

    // 4 PM Eastern
    const afternoon = new Date('2026-12-24T21:00:00Z'); // 4 PM EST
    await runAlerts(
      env,
      afternoon,
      mockForecast({ low: 28 }), // below 32°F
      send,
      sendPersonalized,
    );

    assert.equal(sent.length, 1);
    assert.match(sent[0], /Freeze tonight: the low is -2°C/);
    assert.doesNotMatch(sent[0], /°F/);
  });
});

describe('describeNow (/now) still respects unit', () => {
  it('shows °C when unit is C', async () => {
    const env = mockEnv();
    const text = await describeNow(env, 'C', new Date(), mockForecast({ nowTempF: 36 }));
    assert.match(text, /2°C/);
    assert.doesNotMatch(text, /°F/);
  });

  it('shows °F when unit is F', async () => {
    const env = mockEnv();
    const text = await describeNow(env, 'F', new Date(), mockForecast({ nowTempF: 36 }));
    assert.match(text, /36°F/);
    assert.doesNotMatch(text, /°C/);
  });
});
