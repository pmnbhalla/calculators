from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import Response
from starlette.types import Scope

from app.routers import (
    business,
    construction,
    credit_card,
    currency,
    education,
    everyday,
    geo,
    health,
    investing,
    loans,
    mortgage,
    realestate,
    retirement,
)

FRONTEND_DIR = Path(__file__).resolve().parent.parent.parent / "frontend"

app = FastAPI(title="Loan EMI Calculators", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.add_middleware(GZipMiddleware, minimum_size=500)
app.include_router(loans.router)
app.include_router(geo.router)
app.include_router(mortgage.router)
app.include_router(investing.router)
app.include_router(retirement.router)
app.include_router(currency.router)
app.include_router(credit_card.router)
app.include_router(health.router)
app.include_router(everyday.router)
app.include_router(education.router)
app.include_router(construction.router)
app.include_router(realestate.router)
app.include_router(business.router)


class CachedStaticFiles(StaticFiles):
    """Long-lived caching for hashed/static assets, no caching for HTML so edits show up immediately."""

    async def get_response(self, path: str, scope: Scope) -> Response:
        response = await super().get_response(path, scope)
        if path.endswith(".html") or path == "":
            response.headers["Cache-Control"] = "no-cache"
        else:
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        return response


app.mount("/", CachedStaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
