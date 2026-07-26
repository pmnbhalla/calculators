"""Construction & material estimators: concrete volume, paint, and tile
quantity calculators. All take metric inputs (frontend handles imperial
conversion), matching the pattern used by the health calculators.
"""
import math

from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Concrete
# ---------------------------------------------------------------------------


class ConcreteRequest(BaseModel):
    length_m: float = Field(..., gt=0, le=1000)
    width_m: float = Field(..., gt=0, le=1000)
    depth_m: float = Field(..., gt=0, le=10)
    bag_yield_m3: float = Field(0.0125, gt=0, le=1)


class ConcreteResponse(BaseModel):
    volume_m3: float
    volume_yd3: float
    bags_needed: int


def calculate_concrete(payload: ConcreteRequest) -> ConcreteResponse:
    volume_m3 = payload.length_m * payload.width_m * payload.depth_m
    # Round before ceil: e.g. 3 * 2 * 0.1 lands on 0.6000000000000001 in
    # binary float, which would otherwise push a clean 48-bag result to 49.
    bags_needed = math.ceil(round(volume_m3 / payload.bag_yield_m3, 6))
    return ConcreteResponse(
        volume_m3=round(volume_m3, 3),
        volume_yd3=round(volume_m3 * 1.30795, 3),
        bags_needed=bags_needed,
    )


# ---------------------------------------------------------------------------
# Paint
# ---------------------------------------------------------------------------


class PaintRequest(BaseModel):
    area_m2: float = Field(..., gt=0, le=100_000)
    coats: int = Field(2, ge=1, le=5)
    coverage_m2_per_liter: float = Field(10, gt=0, le=50)


class PaintResponse(BaseModel):
    liters_needed: float
    gallons_needed: float


def calculate_paint(payload: PaintRequest) -> PaintResponse:
    liters = (payload.area_m2 * payload.coats) / payload.coverage_m2_per_liter
    return PaintResponse(liters_needed=round(liters, 2), gallons_needed=round(liters * 0.264172, 2))


# ---------------------------------------------------------------------------
# Tile
# ---------------------------------------------------------------------------


class TileRequest(BaseModel):
    room_area_m2: float = Field(..., gt=0, le=100_000)
    tile_area_m2: float = Field(..., gt=0, le=100)
    wastage_percent: float = Field(10, ge=0, le=50)
    tiles_per_box: int | None = Field(None, gt=0, le=1000)


class TileResponse(BaseModel):
    tiles_needed: int
    area_with_wastage_m2: float
    boxes_needed: int | None


def calculate_tile(payload: TileRequest) -> TileResponse:
    area_with_wastage = payload.room_area_m2 * (1 + payload.wastage_percent / 100)
    tiles_needed = math.ceil(area_with_wastage / payload.tile_area_m2)
    boxes_needed = math.ceil(tiles_needed / payload.tiles_per_box) if payload.tiles_per_box else None

    return TileResponse(
        tiles_needed=tiles_needed,
        area_with_wastage_m2=round(area_with_wastage, 2),
        boxes_needed=boxes_needed,
    )
