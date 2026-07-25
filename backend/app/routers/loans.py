from fastapi import APIRouter

from app.emi import EmiRequest, EmiResponse, calculate_emi

router = APIRouter(prefix="/api", tags=["loans"])


@router.post("/car-loan/emi", response_model=EmiResponse)
def car_loan_emi(payload: EmiRequest) -> EmiResponse:
    return calculate_emi(payload.principal, payload.annual_rate, payload.tenure, payload.tenure_unit)


@router.post("/home-loan/emi", response_model=EmiResponse)
def home_loan_emi(payload: EmiRequest) -> EmiResponse:
    return calculate_emi(payload.principal, payload.annual_rate, payload.tenure, payload.tenure_unit)


@router.post("/personal-loan/emi", response_model=EmiResponse)
def personal_loan_emi(payload: EmiRequest) -> EmiResponse:
    return calculate_emi(payload.principal, payload.annual_rate, payload.tenure, payload.tenure_unit)
