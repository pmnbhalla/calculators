"""SIP (recurring monthly investment) math.

Uses the "invest at the start of each month" convention that most SIP
calculators (Groww, Zerodha, etc.) use, which adds one extra month of
compounding versus an end-of-month convention.
"""
from pydantic import BaseModel, Field


class SipRequest(BaseModel):
    monthly_investment: float = Field(..., gt=0, le=10_000_000)
    annual_rate: float = Field(..., gt=0, le=100)
    years: int = Field(..., gt=0, le=100)


class SipYearlyGrowth(BaseModel):
    year: int
    invested: float
    balance: float


class SipResponse(BaseModel):
    future_value: float
    total_invested: float
    total_gains: float
    schedule: list[SipYearlyGrowth]


def calculate_sip(payload: SipRequest) -> SipResponse:
    monthly_rate = payload.annual_rate / 12 / 100

    schedule = []
    for year in range(1, payload.years + 1):
        months = year * 12
        invested = payload.monthly_investment * months
        if monthly_rate == 0:
            balance = invested
        else:
            balance = (
                payload.monthly_investment
                * (((1 + monthly_rate) ** months - 1) / monthly_rate)
                * (1 + monthly_rate)
            )
        schedule.append(SipYearlyGrowth(year=year, invested=round(invested, 2), balance=round(balance, 2)))

    future_value = schedule[-1].balance
    total_invested = schedule[-1].invested
    return SipResponse(
        future_value=future_value,
        total_invested=total_invested,
        total_gains=round(future_value - total_invested, 2),
        schedule=schedule,
    )
