"""Live currency conversion via a free, keyless FX rate API, with a
short-lived in-memory cache per base currency so repeated conversions
don't hammer the upstream service.
"""
import time

import httpx
from pydantic import BaseModel

_RATES_URL = "https://open.er-api.com/v6/latest/{base}"
_CACHE_TTL_SECONDS = 12 * 60 * 60

_cache: dict[str, tuple[float, dict]] = {}


class ConversionResponse(BaseModel):
    amount: float
    from_currency: str
    to_currency: str
    rate: float
    converted: float


async def _get_rates(base: str) -> dict:
    now = time.time()
    cached = _cache.get(base)
    if cached and now - cached[0] < _CACHE_TTL_SECONDS:
        return cached[1]

    async with httpx.AsyncClient(timeout=5.0) as client:
        response = await client.get(_RATES_URL.format(base=base))
        response.raise_for_status()
        data = response.json()

    if data.get("result") != "success":
        raise RuntimeError("Exchange rate service returned an error")

    rates = data["rates"]
    _cache[base] = (now, rates)
    return rates


async def convert_currency(amount: float, from_currency: str, to_currency: str) -> ConversionResponse:
    if from_currency == to_currency:
        return ConversionResponse(
            amount=amount, from_currency=from_currency, to_currency=to_currency, rate=1.0, converted=round(amount, 2)
        )

    rates = await _get_rates(from_currency)
    rate = rates.get(to_currency)
    if rate is None:
        raise ValueError(f"No exchange rate available for {to_currency}")

    return ConversionResponse(
        amount=amount,
        from_currency=from_currency,
        to_currency=to_currency,
        rate=round(rate, 6),
        converted=round(amount * rate, 2),
    )
