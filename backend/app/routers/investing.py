from fastapi import APIRouter

from app.compound_interest import CompoundInterestRequest, CompoundInterestResponse, calculate_compound_interest
from app.sip import SipRequest, SipResponse, calculate_sip

router = APIRouter(prefix="/api", tags=["investing"])


@router.post("/compound-interest", response_model=CompoundInterestResponse)
def compound_interest(payload: CompoundInterestRequest) -> CompoundInterestResponse:
    return calculate_compound_interest(payload)


@router.post("/sip", response_model=SipResponse)
def sip(payload: SipRequest) -> SipResponse:
    return calculate_sip(payload)
