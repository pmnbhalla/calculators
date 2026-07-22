"""Lump-sum compound interest math."""
from pydantic import BaseModel, Field


class CompoundInterestRequest(BaseModel):
    principal: float = Field(..., gt=0, le=1_000_000_000)
    annual_rate: float = Field(..., gt=0, le=100)
    years: int = Field(..., gt=0, le=100)
    compounds_per_year: int = Field(12, gt=0, le=365)


class YearlyGrowth(BaseModel):
    year: int
    balance: float


class CompoundInterestResponse(BaseModel):
    future_value: float
    total_interest: float
    principal: float
    schedule: list[YearlyGrowth]


def calculate_compound_interest(payload: CompoundInterestRequest) -> CompoundInterestResponse:
    rate = payload.annual_rate / 100
    n = payload.compounds_per_year

    schedule = []
    for year in range(1, payload.years + 1):
        balance = payload.principal * (1 + rate / n) ** (n * year)
        schedule.append(YearlyGrowth(year=year, balance=round(balance, 2)))

    future_value = schedule[-1].balance
    return CompoundInterestResponse(
        future_value=future_value,
        total_interest=round(future_value - payload.principal, 2),
        principal=payload.principal,
        schedule=schedule,
    )
