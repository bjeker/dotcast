# dotcast

A small installable weather app (PWA) with a dot-matrix flip board. No build step, no API key, no dependencies.

## Run it
Service workers and location need HTTPS (or localhost). Either:
- Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000
- Online: drop this folder on any static host (Netlify Drop, GitHub Pages, Cloudflare Pages). Then open the URL on your phone and use Share > Add to Home Screen (iOS) or the Install prompt (Android / desktop).

## Files
- index.html: the whole app (HTML, CSS, JS)
- sw.js: offline support (app shell cached; last forecast stored on device)
- manifest.webmanifest, icon*.png, icon.svg, apple-touch-icon.png: install metadata

Forecasts: Open-Meteo.com (free, no key, attribution included in Settings).
Reverse geocoding for "my location" name: BigDataCloud client endpoint.


## Space tab
Planet, moon and meteor-shower data is calculated on the device with astronomy-engine (`astronomy.min.js`), ISS passes use satellite.js (`satellite.min.js`) with orbit data from wheretheiss.at, and space weather comes from NOAA SWPC. Keep both .js files next to index.html.
