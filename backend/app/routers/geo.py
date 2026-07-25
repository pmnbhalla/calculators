from fastapi import APIRouter, Request
from pydantic import BaseModel

from app.geo import detect_currency, get_client_ip

router = APIRouter(prefix="/api", tags=["geo"])


class CurrencyDetectResponse(BaseModel):
    currency: str
    country: str | None


@router.get("/geo/currency", response_model=CurrencyDetectResponse)
async def geo_currency(request: Request) -> CurrencyDetectResponse:
    ip = get_client_ip(request)
    currency, country = await detect_currency(ip)
    return CurrencyDetectResponse(currency=currency, country=country)
