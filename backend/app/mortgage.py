"""Mortgage math: reuses the plain EMI engine for principal & interest, then
layers on the recurring costs (property tax, insurance, PMI, HOA) that US/UK/
CA/AU mortgage calculators conventionally show alongside it.
"""
from pydantic import BaseModel, Field

from app.emi import EmiResponse, calculate_emi


class MortgageRequest(BaseModel):
    home_price: float = Field(..., gt=0, le=1_000_000_000)
    down_payment: float = Field(..., ge=0)
    annual_rate: float = Field(..., gt=0, le=100)
    tenure: int = Field(..., gt=0, le=1200)
    tenure_unit: str = Field("years", pattern="^(years|months)$")
    annual_property_tax: float = Field(0, ge=0)
    annual_home_insurance: float = Field(0, ge=0)
    monthly_pmi: float = Field(0, ge=0)
    monthly_hoa: float = Field(0, ge=0)


class MortgageResponse(EmiResponse):
    loan_amount: float
    down_payment_percent: float
    monthly_property_tax: float
    monthly_home_insurance: float
    monthly_pmi: float
    monthly_hoa: float
    total_monthly_payment: float


def calculate_mortgage(payload: MortgageRequest) -> MortgageResponse:
    loan_amount = payload.home_price - payload.down_payment
    base = calculate_emi(loan_amount, payload.annual_rate, payload.tenure, payload.tenure_unit)

    monthly_property_tax = round(payload.annual_property_tax / 12, 2)
    monthly_home_insurance = round(payload.annual_home_insurance / 12, 2)
    monthly_pmi = round(payload.monthly_pmi, 2)
    monthly_hoa = round(payload.monthly_hoa, 2)
    total_monthly_payment = round(
        base.emi + monthly_property_tax + monthly_home_insurance + monthly_pmi + monthly_hoa, 2
    )
    down_payment_percent = round(payload.down_payment / payload.home_price * 100, 2)

    return MortgageResponse(
        **base.model_dump(),
        loan_amount=round(loan_amount, 2),
        down_payment_percent=down_payment_percent,
        monthly_property_tax=monthly_property_tax,
        monthly_home_insurance=monthly_home_insurance,
        monthly_pmi=monthly_pmi,
        monthly_hoa=monthly_hoa,
        total_monthly_payment=total_monthly_payment,
    )
