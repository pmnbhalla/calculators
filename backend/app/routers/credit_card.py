from fastapi import APIRouter, HTTPException

from app.credit_card import CreditCardRequest, CreditCardResponse, calculate_credit_card_payoff

router = APIRouter(prefix="/api", tags=["credit-card"])


@router.post("/credit-card/payoff", response_model=CreditCardResponse)
def credit_card_payoff(payload: CreditCardRequest) -> CreditCardResponse:
    try:
        return calculate_credit_card_payoff(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
