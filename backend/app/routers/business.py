from fastapi import APIRouter, HTTPException

from app.business import (
    BreakEvenRequest,
    BreakEvenResponse,
    MarginRequest,
    MarginResponse,
    PayrollRequest,
    PayrollResponse,
    calculate_break_even,
    calculate_margin,
    calculate_payroll,
)

router = APIRouter(prefix="/api/business", tags=["business"])


@router.post("/break-even", response_model=BreakEvenResponse)
def break_even(payload: BreakEvenRequest) -> BreakEvenResponse:
    try:
        return calculate_break_even(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/margin", response_model=MarginResponse)
def margin(payload: MarginRequest) -> MarginResponse:
    return calculate_margin(payload)


@router.post("/payroll", response_model=PayrollResponse)
def payroll(payload: PayrollRequest) -> PayrollResponse:
    return calculate_payroll(payload)
