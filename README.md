# AreaSkyPlans

A phone-app-style weather page for Raleigh, NC. It runs on one Cloudflare Worker. The Worker serves the page, takes readings from the Ecowitt gateway and fetches the forecast from weather.gov.

## What is in here

- `public/` is the page (index.html), the phone-app files (manifest, icon, service worker).
- `public/quiz.html` is the quiz, at `/quiz`, linked from the weather page. Questions live in `public/quiz-data.js`. Regular questions are 1 point. Big Quiz questions are 2. The best score stays in the browser.
- `src/ai.js` securely connects AreaSky AI to Groq using live AreaSkyPlans data. The chat page is `public/ai.html` and is available at `/ai`.
- `src/worker.js` routes requests. `src/ingest.js` takes sensor uploads. `src/latest.js` and `src/forecast.js` feed the page.
- `src/telegram.js` handles Telegram bot commands and subscriber messages; `src/alerts.js` sends scheduled weather alerts.
- `wrangler.jsonc` is the Cloudflare config.

## Set-up (do it with your dad, accounts need a parent)

Use two-step verification on every account. Never paste passwords, tokens or keys into chat. Type them straight into Cloudflare.

1. **Put the code on GitHub.** Make a PRIVATE repo and upload this folder. Don't put your last name, school or address in any file.
2. **Deploy the Worker and KV storage.** In Cloudflare, connect the repository under Workers and Pages → Create → Import a repository. The build command is empty and the deploy command is `npx wrangler deploy`. The `wrangler.jsonc` file declares the KV namespace binding named `WX`; it intentionally has no namespace ID. Wrangler manages the namespace during deployment, so do not paste an ID into a placeholder. The site will be at `dimassky.<your-account>.workers.dev`.
3. **Set the secrets.** In the Worker's Settings → Variables and Secrets:
   - `INGEST_TOKEN` (secret): a long random string, 24+ characters. Keep it only in Cloudflare and in the gateway.
   - `NWS_CONTACT` (secret, optional): an email address for weather.gov to reach you (for example the weather email). It goes in the User-Agent. It is a secret on purpose, because plain variables get wiped on every deploy.
   - `TELEGRAM_BOT_TOKEN` (secret): the token from @BotFather, if you want Telegram alerts.\n   - `AREASKY_GROQ_API_KEY` (secret): your Groq API key, required for AreaSky AI. Add it directly in Cloudflare; never put it in GitHub or the website.\n   - `AREASKY_GROQ_MODEL` (optional plain variable): defaults to `openai/gpt-oss-120b`.
   - `BREVO_API_KEY` (secret): Brevo transactional email API key.
   - `BREVO_FROM_EMAIL` (plain variable): sender email address verified in Brevo.
   - `BREVO_FROM_NAME` (optional plain variable): defaults to `AreaSkyPlans`.
4. **Check the page.** Open the workers.dev address. At first it says "Offline" for the sensor and shows the weather.gov forecast. Without the sensor, the temperature tile will be empty until the first reading arrives.

## Connect the Ecowitt gateway (when it arrives)

In the WS View Plus app: Device settings, then Customized, then turn on, protocol Ecowitt, server = your workers.dev host name, path = `/api/ingest/<your INGEST_TOKEN>`, port 443, interval 60 seconds.

**Test this on day one.** Some gateways only speak plain HTTP, and workers.dev only accepts HTTPS. If the readings never show up, the gateway may need a small HTTP-to-HTTPS relay.

## Telegram alerts (do this with your dad)

The bot sends a morning summary (after 7 AM), a freeze warning (after 3 PM when tonight's low is 32°F or colder), a rain-tomorrow heads-up (after 5 PM when the chance is 60% or more), and a message if the station goes quiet for 45 minutes (and when it comes back). It checks every 15 minutes. Subscribers join directly; there is no join code.

1. In Telegram, open **@BotFather**, send `/newbot`, and pick a name and a username. BotFather gives you a long token. Don't paste it anywhere except Cloudflare.
2. Add `TELEGRAM_BOT_TOKEN` as a secret in the Worker's Settings → Variables and Secrets.
3. Make sure `INGEST_TOKEN` uses only letters, numbers, `_` and `-` so it can also be used as Telegram's webhook secret.
4. Open `https://YOUR-HOST/api/telegram/setup/YOUR_INGEST_TOKEN` once in a browser. It should say "Done".
5. In Telegram, open your bot and send `/start` to subscribe. Use `/now` for current weather, `/f` or `/c` to choose temperature units, `/help` for commands, and `/stop` to unsubscribe. The bot supports up to 50 subscribers.

## Other stations that work

Any Wi-Fi station with a "customized server" upload can send readings here. Ecowitt gateways (WS View Plus app) and Ambient Weather WS-2902 consoles (awnet app) both do. For Ambient, use protocol "Ambient Weather" (or Wunderground), port 80 or 443, and the path `/api/ingest/<your INGEST_TOKEN>?` with the question mark at the end, because the console adds its readings right after it.

## Test the upload without the gateway

```
curl -X POST "https://YOUR-HOST/api/ingest/YOUR_TOKEN" \
  -d "tempf=48.2&humidity=71&baromrelin=30.01"
```

Expect `ok`. A wrong token gives 404. Then reload the page and the Live chip should show.

## Limits to remember

- KV free tier allows about 1,000 writes a day. The Worker saves at most one reading per 5 minutes (about 288 a day) and keeps 24 hours of history.
- The page refreshes every 5 minutes.
- Account signup and login are available at `/signup` and `/login`. Passwords are hashed server-side; session cookies are HttpOnly.
- Password reset email is sent through Brevo. Add `BREVO_API_KEY` as a Worker secret, and set `BREVO_FROM_EMAIL` to an email address verified as a sender in Brevo. `BREVO_FROM_NAME` is optional and defaults to `AreaSkyPlans`.
- Keep all provider keys in Cloudflare Worker secrets; never commit them to GitHub or place them in browser code.
- No ads in version 1.
\n## AreaSky AI\n\nThe AI chat is available at `/ai` and from the **Ask AI** link on the weather page. It sends the current Raleigh NWS forecast and available home-station readings to Groq from the Worker. The Groq key stays server-side in Cloudflare. The AI is instructed to use only AreaSkyPlans weather data, never invent missing values, and distinguish measurements, forecasts, and recommendations. Chat history stays in the browser tab and is not saved to the Worker. Add the `AREASKY_GROQ_API_KEY` secret before using it.\n