from fastapi import APIRouter

from app.construction import (
    ConcreteRequest,
    ConcreteResponse,
    PaintRequest,
    PaintResponse,
    TileRequest,
    TileResponse,
    calculate_concrete,
    calculate_paint,
    calculate_tile,
)

router = APIRouter(prefix="/api/construction", tags=["construction"])


@router.post("/concrete", response_model=ConcreteResponse)
def concrete(payload: ConcreteRequest) -> ConcreteResponse:
    return calculate_concrete(payload)


@router.post("/paint", response_model=PaintResponse)
def paint(payload: PaintRequest) -> PaintResponse:
    return calculate_paint(payload)


@router.post("/tile", response_model=TileResponse)
def tile(payload: TileRequest) -> TileResponse:
    return calculate_tile(payload)
