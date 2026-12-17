# Dima's Sky

A phone-app-style weather page for Apex, NC. It runs on one Cloudflare Worker. The Worker serves the page, takes readings from the Ecowitt gateway and fetches the forecast from weather.gov.

## What is in here

- `public/` is the page (index.html), the phone-app files (manifest, icon, service worker).
- `src/worker.js` routes requests. `src/ingest.js` takes sensor uploads. `src/latest.js` and `src/forecast.js` feed the page.
- `wrangler.jsonc` is the Cloudflare config.

## Set-up (do it with your dad, accounts need a parent)

Use two-step verification on every account. Never paste passwords, tokens or keys into chat. Type them straight into Cloudflare.

1. **Put the code on GitHub.** Make a PRIVATE repo and upload this folder. Don't put your last name, school or address in any file.
2. **Make the storage.** In Cloudflare go to Storage and databases, then KV, then Create. Name it `dimas-sky-wx`. Copy its ID and paste it in `wrangler.jsonc` in place of `PASTE_KV_NAMESPACE_ID_HERE`. (With a computer terminal you can run `npx wrangler kv namespace create WX` instead.)
3. **Connect the Worker.** In Cloudflare go to Workers and Pages, then Create, then Import a repository, and pick the repo. Build command is empty. Deploy command is `npx wrangler deploy`. The site will be at `dimas-sky.<your-account>.workers.dev`.
4. **Set the secrets.** In the Worker's Settings, Variables and Secrets:
   - `INGEST_TOKEN` (secret): a long random string, 24+ characters. Keep it only in Cloudflare and in the gateway.
   - `NWS_CONTACT` (secret, optional): an email address for weather.gov to reach you (for example the weather email). It goes in the User-Agent. It is a secret on purpose, because plain variables get wiped on every deploy.
5. **Check the page.** Open the workers.dev address. At first it says "Offline" for the sensor and shows the weather.gov forecast. Without the sensor, the temperature tile will be empty until the first reading arrives.

## Connect the Ecowitt gateway (when it arrives, about Jan 4)

In the WS View Plus app: Device settings, then Customized, then turn on, protocol Ecowitt, server = your workers.dev host name, path = `/api/ingest/<your INGEST_TOKEN>`, port 443, interval 60 seconds.

**Test this on day one.** Some gateways only speak plain HTTP, and workers.dev only accepts HTTPS. If the readings never show up, tell Claude. The fix is a tiny relay (for example on Render) that takes the HTTP upload and forwards it over HTTPS.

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
- No sign-ups, no email collection, no ads in version 1.

## Not built yet

Telegram alerts (freeze, rain tomorrow, sensor offline, daily summary), UptimeRobot, Weather Underground and Weathercloud uploads, the rain-gauge entry form, the quiz game, a PNG icon for iPhone Home Screen.
