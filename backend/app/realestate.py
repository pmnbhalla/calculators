"""Real estate ROI / rental yield math. Reuses the EMI engine for the
mortgage payment when the purchase is financed, same as the mortgage and
retirement calculators.
"""
from pydantic import BaseModel, Field

from app.emi import calculate_emi


class RealEstateRoiRequest(BaseModel):
    purchase_price: float = Field(..., gt=0, le=1_000_000_000)
    down_payment: float = Field(0, ge=0)
    closing_costs: float = Field(0, ge=0)
    annual_rent: float = Field(..., gt=0)
    annual_expenses: float = Field(0, ge=0)
    annual_rate: float = Field(0, ge=0, le=100)
    loan_term_years: int = Field(0, ge=0, le=40)


class RealEstateRoiResponse(BaseModel):
    noi: float
    annual_mortgage_payment: float
    annual_cash_flow: float
    gross_yield_percent: float
    cap_rate_percent: float
    cash_on_cash_return_percent: float


def calculate_real_estate_roi(payload: RealEstateRoiRequest) -> RealEstateRoiResponse:
    loan_amount = payload.purchase_price - payload.down_payment
    annual_mortgage = 0.0
    if payload.annual_rate > 0 and payload.loan_term_years > 0 and loan_amount > 0:
        emi_result = calculate_emi(loan_amount, payload.annual_rate, payload.loan_term_years, "years")
        annual_mortgage = emi_result.emi * 12

    noi = payload.annual_rent - payload.annual_expenses
    annual_cash_flow = noi - annual_mortgage
    total_cash_invested = payload.down_payment + payload.closing_costs

    gross_yield = (payload.annual_rent / payload.purchase_price) * 100
    cap_rate = (noi / payload.purchase_price) * 100
    cash_on_cash = (annual_cash_flow / total_cash_invested * 100) if total_cash_invested > 0 else 0.0

    return RealEstateRoiResponse(
        noi=round(noi, 2),
        annual_mortgage_payment=round(annual_mortgage, 2),
        annual_cash_flow=round(annual_cash_flow, 2),
        gross_yield_percent=round(gross_yield, 2),
        cap_rate_percent=round(cap_rate, 2),
        cash_on_cash_return_percent=round(cash_on_cash, 2),
    )
