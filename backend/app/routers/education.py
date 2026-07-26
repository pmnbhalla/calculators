from fastapi import APIRouter, HTTPException

from app.education import (
    CgpaRequest,
    CgpaResponse,
    DescriptiveStatsRequest,
    DescriptiveStatsResponse,
    RegressionRequest,
    RegressionResponse,
    calculate_cgpa,
    calculate_descriptive_stats,
    calculate_regression,
)

router = APIRouter(prefix="/api/education", tags=["education"])


@router.post("/cgpa", response_model=CgpaResponse)
def cgpa(payload: CgpaRequest) -> CgpaResponse:
    return calculate_cgpa(payload)


@router.post("/statistics/descriptive", response_model=DescriptiveStatsResponse)
def descriptive_stats(payload: DescriptiveStatsRequest) -> DescriptiveStatsResponse:
    return calculate_descriptive_stats(payload)


@router.post("/statistics/regression", response_model=RegressionResponse)
def regression(payload: RegressionRequest) -> RegressionResponse:
    try:
        return calculate_regression(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
