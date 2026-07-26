"""Business calculators: break-even, margin/markup, and payroll.

Payroll deliberately takes a user-supplied withholding percentage rather
than computing jurisdiction-specific tax -- real payroll tax varies hugely
by country/state and changes yearly (the same reason tax calculators were
scoped out of the Finance & Money category).
"""
from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Break-even
# ---------------------------------------------------------------------------


class BreakEvenRequest(BaseModel):
    fixed_costs: float = Field(..., gt=0)
    price_per_unit: float = Field(..., gt=0)
    variable_cost_per_unit: float = Field(..., ge=0)


class BreakEvenResponse(BaseModel):
    contribution_margin_per_unit: float
    contribution_margin_ratio: float
    break_even_units: float
    break_even_revenue: float


def calculate_break_even(payload: BreakEvenRequest) -> BreakEvenResponse:
    contribution = payload.price_per_unit - payload.variable_cost_per_unit
    if contribution <= 0:
        raise ValueError("Price per unit must be greater than variable cost per unit.")

    units = payload.fixed_costs / contribution
    return BreakEvenResponse(
        contribution_margin_per_unit=round(contribution, 4),
        contribution_margin_ratio=round(contribution / payload.price_per_unit * 100, 2),
        break_even_units=round(units, 2),
        break_even_revenue=round(units * payload.price_per_unit, 2),
    )


# ---------------------------------------------------------------------------
# Margin / markup
# ---------------------------------------------------------------------------


class MarginRequest(BaseModel):
    cost: float = Field(..., gt=0)
    revenue: float = Field(..., gt=0)


class MarginResponse(BaseModel):
    profit: float
    margin_percent: float
    markup_percent: float


def calculate_margin(payload: MarginRequest) -> MarginResponse:
    profit = payload.revenue - payload.cost
    return MarginResponse(
        profit=round(profit, 2),
        margin_percent=round(profit / payload.revenue * 100, 2),
        markup_percent=round(profit / payload.cost * 100, 2),
    )


# ---------------------------------------------------------------------------
# Payroll (gross to net, user-supplied withholding rate)
# ---------------------------------------------------------------------------


class PayrollRequest(BaseModel):
    hourly_rate: float = Field(..., gt=0)
    regular_hours: float = Field(..., ge=0, le=168)
    overtime_hours: float = Field(0, ge=0, le=168)
    overtime_multiplier: float = Field(1.5, ge=1, le=3)
    pre_tax_deductions: float = Field(0, ge=0)
    withholding_percent: float = Field(0, ge=0, le=100)


class PayrollResponse(BaseModel):
    regular_pay: float
    overtime_pay: float
    gross_pay: float
    taxable_pay: float
    estimated_withholding: float
    net_pay: float


def calculate_payroll(payload: PayrollRequest) -> PayrollResponse:
    regular_pay = payload.hourly_rate * payload.regular_hours
    overtime_pay = payload.hourly_rate * payload.overtime_multiplier * payload.overtime_hours
    gross_pay = regular_pay + overtime_pay
    taxable_pay = max(gross_pay - payload.pre_tax_deductions, 0)
    withholding = taxable_pay * payload.withholding_percent / 100

    return PayrollResponse(
        regular_pay=round(regular_pay, 2),
        overtime_pay=round(overtime_pay, 2),
        gross_pay=round(gross_pay, 2),
        taxable_pay=round(taxable_pay, 2),
        estimated_withholding=round(withholding, 2),
        net_pay=round(taxable_pay - withholding, 2),
    )
