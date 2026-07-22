from fastapi import APIRouter, HTTPException

from app.mortgage import MortgageRequest, MortgageResponse, calculate_mortgage

router = APIRouter(prefix="/api", tags=["mortgage"])


@router.post("/mortgage", response_model=MortgageResponse)
def mortgage(payload: MortgageRequest) -> MortgageResponse:
    if payload.down_payment >= payload.home_price:
        raise HTTPException(status_code=400, detail="Down payment must be less than the home price.")
    return calculate_mortgage(payload)
