from datetime import date

from fastapi import APIRouter, HTTPException

from app.everyday import (
    AgeRequest,
    AgeResponse,
    DateDiffRequest,
    DateDiffResponse,
    GpaRequest,
    GpaResponse,
    PercentageRequest,
    PercentageResponse,
    UnitConvertRequest,
    UnitConvertResponse,
    calculate_age,
    calculate_date_diff,
    calculate_gpa,
    calculate_percentage,
    calculate_unit_conversion,
)

router = APIRouter(prefix="/api/everyday", tags=["everyday"])


@router.post("/percentage", response_model=PercentageResponse)
def percentage(payload: PercentageRequest) -> PercentageResponse:
    try:
        return calculate_percentage(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/age", response_model=AgeResponse)
def age(payload: AgeRequest) -> AgeResponse:
    as_of = payload.as_of_date or date.today()
    if payload.date_of_birth > as_of:
        raise HTTPException(status_code=400, detail="Date of birth can't be after the 'as of' date.")
    return calculate_age(payload)


@router.post("/date-diff", response_model=DateDiffResponse)
def date_diff(payload: DateDiffRequest) -> DateDiffResponse:
    if payload.end_date < payload.start_date:
        raise HTTPException(status_code=400, detail="End date must be on or after the start date.")
    return calculate_date_diff(payload)


@router.post("/unit-convert", response_model=UnitConvertResponse)
def unit_convert(payload: UnitConvertRequest) -> UnitConvertResponse:
    try:
        return calculate_unit_conversion(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/gpa", response_model=GpaResponse)
def gpa(payload: GpaRequest) -> GpaResponse:
    try:
        return calculate_gpa(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
