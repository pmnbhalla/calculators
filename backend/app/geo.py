"""Best-effort IP -> country -> currency detection, used only to pick a sensible
default currency for the calculator UI. Never blocks the page: any failure
(bad IP, network error, rate limit) falls back to DEFAULT_CURRENCY.
"""
import ipaddress
import time
from datetime import date

import httpx
from babel.numbers import get_territory_currencies
from starlette.requests import Request

DEFAULT_CURRENCY = "USD"
_GEO_LOOKUP_URL = "https://ipapi.co/{ip}/json/"
_GEO_TIMEOUT = 3.0
_CACHE_TTL_SECONDS = 24 * 60 * 60

_cache: dict[str, tuple[float, str, str | None]] = {}


def get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else ""


def _is_public_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return not (addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_reserved)


def currency_for_country(country_code: str | None) -> str:
    if not country_code:
        return DEFAULT_CURRENCY
    try:
        currencies = get_territory_currencies(country_code.upper(), date.today())
    except Exception:
        return DEFAULT_CURRENCY
    return currencies[0] if currencies else DEFAULT_CURRENCY


async def detect_currency(ip: str) -> tuple[str, str | None]:
    """Returns (currency_code, country_code). country_code is None when detection failed."""
    now = time.time()
    cached = _cache.get(ip)
    if cached and now - cached[0] < _CACHE_TTL_SECONDS:
        return cached[1], cached[2]

    if not _is_public_ip(ip):
        return DEFAULT_CURRENCY, None

    country_code: str | None = None
    try:
        async with httpx.AsyncClient(timeout=_GEO_TIMEOUT) as client:
            response = await client.get(_GEO_LOOKUP_URL.format(ip=ip))
            response.raise_for_status()
            data = response.json()
            if not data.get("error"):
                country_code = data.get("country_code")
    except (httpx.HTTPError, ValueError):
        country_code = None

    currency = currency_for_country(country_code)
    _cache[ip] = (now, currency, country_code)
    return currency, country_code
