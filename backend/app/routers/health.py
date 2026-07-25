from datetime import date

from fastapi import APIRouter, HTTPException

from app.health import (
    BmiRequest,
    BmiResponse,
    BodyFatRequest,
    BodyFatResponse,
    PregnancyRequest,
    PregnancyResponse,
    TdeeRequest,
    TdeeResponse,
    WaterIntakeRequest,
    WaterIntakeResponse,
    calculate_bmi,
    calculate_body_fat,
    calculate_pregnancy_due_date,
    calculate_tdee,
    calculate_water_intake,
)

router = APIRouter(prefix="/api/health", tags=["health"])


@router.post("/bmi", response_model=BmiResponse)
def bmi(payload: BmiRequest) -> BmiResponse:
    return calculate_bmi(payload)


@router.post("/tdee", response_model=TdeeResponse)
def tdee(payload: TdeeRequest) -> TdeeResponse:
    return calculate_tdee(payload)


@router.post("/pregnancy-due-date", response_model=PregnancyResponse)
def pregnancy_due_date(payload: PregnancyRequest) -> PregnancyResponse:
    if payload.last_period_date > date.today():
        raise HTTPException(status_code=400, detail="Last period date can't be in the future.")
    return calculate_pregnancy_due_date(payload)


@router.post("/body-fat", response_model=BodyFatResponse)
def body_fat(payload: BodyFatRequest) -> BodyFatResponse:
    try:
        return calculate_body_fat(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/water-intake", response_model=WaterIntakeResponse)
def water_intake(payload: WaterIntakeRequest) -> WaterIntakeResponse:
    return calculate_water_intake(payload)
