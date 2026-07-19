# Loan EMI Calculators

Free web-based loan calculators. The EMI math lives entirely in the Python
backend — the frontend only sends the loan inputs and renders whatever the
API returns, so the formula isn't exposed in view-source.

Live tools:

- Car Loan EMI Calculator (`/car-loan-emi-calculator.html`)
- Home Loan EMI Calculator (`/home-loan-emi-calculator.html`)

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
    routers/
      loans.py      # /api/car-loan/emi, /api/home-loan/emi
  requirements.txt
frontend/
  index.html
  car-loan-emi-calculator.html
  home-loan-emi-calculator.html
  css/style.css
  js/calculator.js
  robots.txt
  sitemap.xml
```

## Before deploying

- `robots.txt`, `sitemap.xml`, and the canonical/Open Graph URLs in each
  HTML `<head>` currently use `https://example.com` as a placeholder —
  replace with your real domain once you have one.
- Deploy the FastAPI app to any Python host (Render, Railway, Fly.io,
  PythonAnywhere, a VPS, etc.) behind HTTPS.
