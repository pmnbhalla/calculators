# Loan EMI Calculators

Free web-based loan calculators. The EMI math lives entirely in the Python
backend — the frontend only sends the loan inputs and renders whatever the
API returns, so the formula isn't exposed in view-source.

Live tools:

- Car Loan EMI Calculator (`/car-loan-emi-calculator.html`)
- Home Loan EMI Calculator (`/home-loan-emi-calculator.html`)

Every page has a currency picker in the header. On first visit (no saved
preference), the backend guesses a default currency from the visitor's IP
address (`GET /api/geo/currency`, using `ipapi.co` + Babel's CLDR territory
data); any manual pick is saved to `localStorage` and wins from then on.
Switching currency only changes how amounts are *displayed* — the loan
amount is whatever the user typed, in their own currency, so there's no FX
conversion involved.

## Stack

- **Backend**: FastAPI, serving both the JSON API (`/api/...`) and the static
  frontend from a single process.
- **Frontend**: plain HTML/CSS/JS, no build step, so pages stay fast and
  easy to audit for SEO/performance.

## Run locally

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # or: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --app-dir .
```

Then open http://127.0.0.1:8000/

API docs are available at http://127.0.0.1:8000/api/docs

## Project layout

```
backend/
  app/
    main.py        # FastAPI app, mounts frontend + API
    emi.py          # shared EMI calculation logic
    geo.py          # IP -> country -> currency detection
    routers/
      loans.py      # /api/car-loan/emi, /api/home-loan/emi
      geo.py         # /api/geo/currency
  requirements.txt
frontend/
  index.html
  car-loan-emi-calculator.html
  home-loan-emi-calculator.html
  css/style.css
  js/calculator.js
  js/currency.js      # currency picker + geo-detect wiring
  js/currencies.js     # curated currency list for the picker
  robots.txt
  sitemap.xml
```

## Before deploying

- `robots.txt`, `sitemap.xml`, and the canonical/Open Graph URLs in each
  HTML `<head>` currently use `https://example.com` as a placeholder —
  replace with your real domain once you have one.
- Deploy the FastAPI app to any Python host (Render, Railway, Fly.io,
  PythonAnywhere, a VPS, etc.) behind HTTPS.
- The backend needs outbound HTTPS access to `ipapi.co` for currency
  detection (free tier: ~1,000 requests/day; results are cached in-memory
  per IP for 24h). If you outgrow that, swap in a paid geo-IP provider or
  read your host's edge-provided country header (e.g. Cloudflare's
  `CF-IPCountry`) instead in `backend/app/geo.py`.
- Static assets (`css/js`) are served with a 1-year immutable cache and a
  manual `?v=N` cache-busting query string in each HTML file. Bump the `v`
  value whenever you change `style.css`, `calculator.js`, `currency.js`, or
  `currencies.js`, or returning visitors won't see the update for a year.
