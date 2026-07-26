from fastapi import APIRouter

from app.realestate import RealEstateRoiRequest, RealEstateRoiResponse, calculate_real_estate_roi

router = APIRouter(prefix="/api/realestate", tags=["realestate"])


@router.post("/roi", response_model=RealEstateRoiResponse)
def roi(payload: RealEstateRoiRequest) -> RealEstateRoiResponse:
    return calculate_real_estate_roi(payload)
