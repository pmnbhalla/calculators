"""Retirement projection: grows current savings + monthly contributions to a
retirement-age corpus (reusing the compound-interest and SIP math), then
estimates a sustainable monthly payout by reusing the EMI formula as a
reverse annuity — "how much can I withdraw each month to deplete this
corpus over N years" is the same math as "what's the payment to pay off
this principal over N years".
"""
from pydantic import BaseModel, Field

from app.compound_interest import CompoundInterestRequest, calculate_compound_interest
from app.emi import calculate_emi
from app.sip import SipRequest, calculate_sip


class RetirementRequest(BaseModel):
    current_age: int = Field(..., ge=16, le=100)
    retirement_age: int = Field(..., ge=17, le=100)
    life_expectancy: int = Field(..., ge=18, le=110)
    current_savings: float = Field(0, ge=0)
    monthly_contribution: float = Field(0, ge=0)
    pre_retirement_return: float = Field(..., gt=0, le=100)
    post_retirement_return: float = Field(..., gt=0, le=100)


class RetirementYearlyGrowth(BaseModel):
    year: int
    age: int
    balance: float


class RetirementResponse(BaseModel):
    years_to_retirement: int
    projected_corpus: float
    total_contributions: float
    total_growth: float
    years_in_retirement: int
    estimated_monthly_pension: float
    schedule: list[RetirementYearlyGrowth]


def calculate_retirement(payload: RetirementRequest) -> RetirementResponse:
    years_to_retirement = payload.retirement_age - payload.current_age
    years_in_retirement = payload.life_expectancy - payload.retirement_age

    lump_sum_schedule = []
    if payload.current_savings > 0:
        lump_sum_schedule = calculate_compound_interest(
            CompoundInterestRequest(
                principal=payload.current_savings,
                annual_rate=payload.pre_retirement_return,
                years=years_to_retirement,
                compounds_per_year=12,
            )
        ).schedule

    sip_schedule = []
    if payload.monthly_contribution > 0:
        sip_schedule = calculate_sip(
            SipRequest(
                monthly_investment=payload.monthly_contribution,
                annual_rate=payload.pre_retirement_return,
                years=years_to_retirement,
            )
        ).schedule

    schedule = []
    for year in range(1, years_to_retirement + 1):
        lump_balance = lump_sum_schedule[year - 1].balance if lump_sum_schedule else 0
        sip_balance = sip_schedule[year - 1].balance if sip_schedule else 0
        schedule.append(
            RetirementYearlyGrowth(year=year, age=payload.current_age + year, balance=round(lump_balance + sip_balance, 2))
        )

    projected_corpus = schedule[-1].balance if schedule else payload.current_savings
    total_contributions = round(payload.current_savings + payload.monthly_contribution * years_to_retirement * 12, 2)
    total_growth = round(projected_corpus - total_contributions, 2)

    pension = calculate_emi(projected_corpus, payload.post_retirement_return, years_in_retirement, "years")

    return RetirementResponse(
        years_to_retirement=years_to_retirement,
        projected_corpus=round(projected_corpus, 2),
        total_contributions=total_contributions,
        total_growth=total_growth,
        years_in_retirement=years_in_retirement,
        estimated_monthly_pension=pension.emi,
        schedule=schedule,
    )
