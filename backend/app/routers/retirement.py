from fastapi import APIRouter, HTTPException

from app.retirement import RetirementRequest, RetirementResponse, calculate_retirement

router = APIRouter(prefix="/api", tags=["retirement"])


@router.post("/retirement", response_model=RetirementResponse)
def retirement(payload: RetirementRequest) -> RetirementResponse:
    if payload.retirement_age <= payload.current_age:
        raise HTTPException(status_code=400, detail="Retirement age must be after your current age.")
    if payload.life_expectancy <= payload.retirement_age:
        raise HTTPException(status_code=400, detail="Life expectancy must be after your retirement age.")
    return calculate_retirement(payload)
