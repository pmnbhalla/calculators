"""Credit card payoff math: given a balance, APR, and a fixed monthly
payment, simulates month-by-month to find how long payoff takes and how
much interest gets paid. Unlike a loan EMI, the payment is the fixed
input and the number of months is what we're solving for, so this can't
reuse the closed-form EMI formula directly.
"""
from pydantic import BaseModel, Field

MAX_MONTHS = 600  # 50 years — guards against a payment that barely covers interest


class CreditCardRequest(BaseModel):
    balance: float = Field(..., gt=0, le=10_000_000)
    annual_rate: float = Field(..., gt=0, le=100)
    monthly_payment: float = Field(..., gt=0)


class CreditCardScheduleRow(BaseModel):
    month: int
    payment: float
    principal_component: float
    interest_component: float
    balance: float


class CreditCardResponse(BaseModel):
    months_to_payoff: int
    total_interest: float
    total_paid: float
    schedule: list[CreditCardScheduleRow]


def calculate_credit_card_payoff(payload: CreditCardRequest) -> CreditCardResponse:
    monthly_rate = payload.annual_rate / 12 / 100
    balance = payload.balance
    schedule: list[CreditCardScheduleRow] = []
    total_interest = 0.0
    total_paid = 0.0

    month = 0
    while balance > 0.01 and month < MAX_MONTHS:
        month += 1
        interest = balance * monthly_rate
        principal_payment = payload.monthly_payment - interest

        if principal_payment <= 0:
            raise ValueError(
                "This monthly payment doesn't cover the interest charged each month, so the "
                "balance would never be paid off. Increase your monthly payment."
            )

        principal_payment = min(principal_payment, balance)
        payment = principal_payment + interest
        balance = round(balance - principal_payment, 2)
        total_interest += interest
        total_paid += payment

        schedule.append(
            CreditCardScheduleRow(
                month=month,
                payment=round(payment, 2),
                principal_component=round(principal_payment, 2),
                interest_component=round(interest, 2),
                balance=balance,
            )
        )

    if balance > 0.01:
        raise ValueError(
            f"At this payment amount, payoff would take more than {MAX_MONTHS} months. Try a higher monthly payment."
        )

    return CreditCardResponse(
        months_to_payoff=month,
        total_interest=round(total_interest, 2),
        total_paid=round(total_paid, 2),
        schedule=schedule,
    )
