import httpx
from fastapi import APIRouter, HTTPException, Query

from app.currency_converter import ConversionResponse, convert_currency

router = APIRouter(prefix="/api", tags=["currency"])


@router.get("/currency/convert", response_model=ConversionResponse)
async def currency_convert(
    amount: float = Query(..., gt=0),
    from_currency: str = Query(..., alias="from", min_length=3, max_length=3),
    to_currency: str = Query(..., alias="to", min_length=3, max_length=3),
) -> ConversionResponse:
    try:
        return await convert_currency(amount, from_currency.upper(), to_currency.upper())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except (httpx.HTTPError, RuntimeError) as exc:
        raise HTTPException(status_code=502, detail="Currency rate service is temporarily unavailable.") from exc
