# Loan & Finance Calculators

Free web-based finance calculators. All the math lives entirely in the
Python backend — the frontend only sends the inputs and renders whatever
the API returns, so no formula is exposed in view-source.

Live tools (Finance & Money):

- Car Loan EMI Calculator (`/car-loan-emi-calculator.html`)
- Home Loan EMI Calculator (`/home-loan-emi-calculator.html`)
- Personal Loan EMI Calculator (`/personal-loan-emi-calculator.html`)
- Mortgage Calculator (`/mortgage-calculator.html`) — principal & interest
  plus property tax, home insurance, PMI, and HOA
- Compound Interest Calculator (`/compound-interest-calculator.html`)
- SIP Calculator (`/sip-calculator.html`)
- Retirement & Pension Calculator (`/retirement-calculator.html`)
- Currency Converter (`/currency-converter.html`) — live exchange rates

New calculators are registered in `frontend/js/tools.js`, which drives both
the hub page's directory grid and every page's "More calculators" section —
add a tool there and it shows up everywhere automatically.

Every page (except the currency converter, which has its own from/to
selects) has a currency picker in the header. On first visit (no saved
preference), the backend guesses a default currency from the visitor's IP
address (`GET /api/geo/currency`, using `ipapi.co` + Babel's CLDR territory
data); any manual pick is saved to `localStorage` and wins from then on.
Switching currency only changes how amounts are *displayed* — the amount
entered stays in whatever currency the user typed it in, no conversion.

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

**If outbound HTTPS calls fail locally** (geo-detection or the currency
converter return connection/SSL errors, but everything else works): some
antivirus/corporate proxies intercept TLS with their own certificate, which
`httpx` won't trust by default. Point it at your local CA bundle before
starting the server, e.g. on Windows with Avast:

```bash
SSL_CERT_FILE="/c/ProgramData/Avast Software/Avast/wscert.pem" uvicorn app.main:app --reload --app-dir .
```

This is a local-machine-only workaround — real deployments won't need it.

## Project layout

```
index.html               # hub / entry point -- deliberately at the project
                          # root, not inside frontend/, so it's the obvious
                          # top-level file when browsing the repo
backend/
  app/
    main.py               # FastAPI app: explicit "/" and "/index.html"
                           # routes serve the root index.html; everything
                           # else is mounted from frontend/ as static files
    emi.py                 # shared EMI calculation logic (loans + mortgage)
    mortgage.py             # mortgage math (wraps emi.py + PITI/HOA)
    compound_interest.py    # lump-sum compound interest math
    sip.py                  # recurring monthly investment math
    retirement.py           # retirement projection (wraps the above + emi.py)
    currency_converter.py   # live FX conversion + cache
    geo.py                  # IP -> country -> currency detection
    routers/
      loans.py       # /api/car-loan/emi, /api/home-loan/emi, /api/personal-loan/emi
      mortgage.py     # /api/mortgage
      investing.py    # /api/compound-interest, /api/sip
      retirement.py   # /api/retirement
      currency.py     # /api/currency/convert
      geo.py           # /api/geo/currency
  requirements.txt
frontend/
  car-loan-emi-calculator.html
  home-loan-emi-calculator.html
  personal-loan-emi-calculator.html
  mortgage-calculator.html
  compound-interest-calculator.html
  sip-calculator.html
  retirement-calculator.html
  currency-converter.html
  ... (every other calculator page; see js/tools.js for the full list)
  css/style.css
  js/calculator.js         # shared EMI-style form/results wiring
  js/mortgage.js            # mortgage-specific wiring
  js/investing.js           # compound interest + SIP wiring
  js/retirement.js          # retirement wiring
  js/currency-converter.js  # converter wiring
  js/currency.js            # site-wide currency picker + geo-detect
  js/currencies.js          # curated currency list
  js/tools.js               # calculator registry (drives nav + hub grid)
  robots.txt
  sitemap.xml
```

## Before deploying

- `robots.txt`, `sitemap.xml`, and the canonical/Open Graph URLs in each
  HTML `<head>` currently use `https://example.com` as a placeholder —
  replace with your real domain once you have one.
- Deploy the FastAPI app to any Python host (Render, Railway, Fly.io,
  PythonAnywhere, a VPS, etc.) behind HTTPS.
- The backend needs outbound HTTPS access to two free, keyless third-party
  services:
  - `ipapi.co` for currency detection (~1,000 requests/day free tier;
    results cached in-memory per IP for 24h). If you outgrow that, swap in
    a paid geo-IP provider or read your host's edge-provided country header
    (e.g. Cloudflare's `CF-IPCountry`) instead, in `backend/app/geo.py`.
  - `open.er-api.com` for currency conversion rates (cached in-memory per
    base currency for 12h). Swap providers in
    `backend/app/currency_converter.py` if you need higher volume or more
    currency pairs.
- Static assets (`css/js`) are served with a 1-year immutable cache and a
  manual `?v=N` cache-busting query string in each HTML file. Bump the `v`
  value whenever you change a shared CSS/JS file, or returning visitors
  won't see the update for a year.

### Deploying via cPanel ("Setup Python App" / Passenger)

`passenger_wsgi.py` and a root-level `requirements.txt` (which just points
at `backend/requirements.txt`) exist specifically for this. Field values:

| cPanel field | Value |
|---|---|
| Application root | Wherever you upload the project files, e.g. `calculators` |
| Application URL | Your domain/subdomain/path |
| Application startup file | `passenger_wsgi.py` |
| Application Entry point | `application` |
| Passenger log file | Auto-assigned by cPanel; check there first if the app won't start |

This app is ASGI (FastAPI/Starlette). Passenger 6.0+ auto-detects an ASGI
callable assigned to `application` and serves it directly. If your host's
Passenger predates 6.0, see the comment at the top of `passenger_wsgi.py`
for the `a2wsgi` adapter fallback.
