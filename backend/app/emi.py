"""Core EMI (Equated Monthly Installment) math shared by every loan calculator."""
from pydantic import BaseModel, Field


class EmiRequest(BaseModel):
    principal: float = Field(..., gt=0, le=1_000_000_000, description="Loan amount")
    annual_rate: float = Field(..., gt=0, le=100, description="Annual interest rate in percent")
    tenure: int = Field(..., gt=0, le=1200, description="Loan tenure")
    tenure_unit: str = Field("years", pattern="^(years|months)$")


class ScheduleRow(BaseModel):
    month: int
    principal_component: float
    interest_component: float
    balance: float


class EmiResponse(BaseModel):
    emi: float
    total_interest: float
    total_payment: float
    tenure_months: int
    schedule: list[ScheduleRow]


def tenure_in_months(tenure: int, tenure_unit: str) -> int:
    return tenure * 12 if tenure_unit == "years" else tenure


def calculate_emi(principal: float, annual_rate: float, tenure: int, tenure_unit: str) -> EmiResponse:
    months = tenure_in_months(tenure, tenure_unit)
    monthly_rate = annual_rate / 12 / 100

    if monthly_rate == 0:
        emi = principal / months
    else:
        factor = (1 + monthly_rate) ** months
        emi = principal * monthly_rate * factor / (factor - 1)

    balance = principal
    schedule: list[ScheduleRow] = []
    total_interest = 0.0
    for month in range(1, months + 1):
        interest_component = balance * monthly_rate
        principal_component = emi - interest_component
        balance = max(balance - principal_component, 0)
        total_interest += interest_component
        schedule.append(
            ScheduleRow(
                month=month,
                principal_component=round(principal_component, 2),
                interest_component=round(interest_component, 2),
                balance=round(balance, 2),
            )
        )

    return EmiResponse(
        emi=round(emi, 2),
        total_interest=round(total_interest, 2),
        total_payment=round(principal + total_interest, 2),
        tenure_months=months,
        schedule=schedule,
    )
