"""Health & fitness calculators: BMI, TDEE, pregnancy due date, body fat
percentage, and daily water intake. All independent, small, single-formula
tools, so they share one module rather than one file each.
"""
import math
from datetime import date, timedelta

from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# BMI
# ---------------------------------------------------------------------------


class BmiRequest(BaseModel):
    height_cm: float = Field(..., gt=50, le=272)
    weight_kg: float = Field(..., gt=10, le=500)


class BmiResponse(BaseModel):
    bmi: float
    category: str
    healthy_weight_min_kg: float
    healthy_weight_max_kg: float


def calculate_bmi(payload: BmiRequest) -> BmiResponse:
    height_m = payload.height_cm / 100
    bmi = payload.weight_kg / (height_m**2)

    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal weight"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"

    return BmiResponse(
        bmi=round(bmi, 1),
        category=category,
        healthy_weight_min_kg=round(18.5 * height_m**2, 1),
        healthy_weight_max_kg=round(24.9 * height_m**2, 1),
    )


# ---------------------------------------------------------------------------
# Calorie / TDEE (Mifflin-St Jeor)
# ---------------------------------------------------------------------------

ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "very_active": 1.9,
}


class TdeeRequest(BaseModel):
    age: int = Field(..., ge=15, le=100)
    sex: str = Field(..., pattern="^(male|female)$")
    height_cm: float = Field(..., gt=50, le=272)
    weight_kg: float = Field(..., gt=10, le=500)
    activity_level: str = Field(..., pattern="^(sedentary|light|moderate|active|very_active)$")


class TdeeResponse(BaseModel):
    bmr: float
    tdee: float
    mild_loss_calories: float
    loss_calories: float
    mild_gain_calories: float
    gain_calories: float


def calculate_tdee(payload: TdeeRequest) -> TdeeResponse:
    base = 10 * payload.weight_kg + 6.25 * payload.height_cm - 5 * payload.age
    bmr = base + 5 if payload.sex == "male" else base - 161
    tdee = bmr * ACTIVITY_MULTIPLIERS[payload.activity_level]

    return TdeeResponse(
        bmr=round(bmr, 0),
        tdee=round(tdee, 0),
        mild_loss_calories=round(tdee - 250, 0),
        loss_calories=round(tdee - 500, 0),
        mild_gain_calories=round(tdee + 250, 0),
        gain_calories=round(tdee + 500, 0),
    )


# ---------------------------------------------------------------------------
# Pregnancy due date (Naegele's rule)
# ---------------------------------------------------------------------------


class PregnancyRequest(BaseModel):
    last_period_date: date
    cycle_length: int = Field(28, ge=20, le=45)


class PregnancyResponse(BaseModel):
    due_date: date
    gestational_weeks: int
    gestational_days: int
    trimester: int
    days_remaining: int


def calculate_pregnancy_due_date(payload: PregnancyRequest) -> PregnancyResponse:
    cycle_adjustment = payload.cycle_length - 28
    due_date = payload.last_period_date + timedelta(days=280 + cycle_adjustment)

    today = date.today()
    days_pregnant = max((today - payload.last_period_date).days, 0)
    gestational_weeks = days_pregnant // 7
    gestational_days = days_pregnant % 7

    if gestational_weeks < 13:
        trimester = 1
    elif gestational_weeks < 27:
        trimester = 2
    else:
        trimester = 3

    return PregnancyResponse(
        due_date=due_date,
        gestational_weeks=gestational_weeks,
        gestational_days=gestational_days,
        trimester=trimester,
        days_remaining=max((due_date - today).days, 0),
    )


# ---------------------------------------------------------------------------
# Body fat percentage (US Navy circumference method)
# ---------------------------------------------------------------------------

_CM_TO_IN = 0.393701


class BodyFatRequest(BaseModel):
    sex: str = Field(..., pattern="^(male|female)$")
    height_cm: float = Field(..., gt=50, le=272)
    neck_cm: float = Field(..., gt=10, le=100)
    waist_cm: float = Field(..., gt=30, le=300)
    hip_cm: float | None = Field(None, gt=30, le=300)


class BodyFatResponse(BaseModel):
    body_fat_percent: float
    category: str


def calculate_body_fat(payload: BodyFatRequest) -> BodyFatResponse:
    height_in = payload.height_cm * _CM_TO_IN
    neck_in = payload.neck_cm * _CM_TO_IN
    waist_in = payload.waist_cm * _CM_TO_IN

    if payload.sex == "male":
        if waist_in <= neck_in:
            raise ValueError("Waist measurement must be greater than neck measurement.")
        bf = 495 / (1.0324 - 0.19077 * math.log10(waist_in - neck_in) + 0.15456 * math.log10(height_in)) - 450
    else:
        if payload.hip_cm is None:
            raise ValueError("Hip measurement is required for the female body fat formula.")
        hip_in = payload.hip_cm * _CM_TO_IN
        if waist_in + hip_in <= neck_in:
            raise ValueError("Waist + hip measurement must be greater than neck measurement.")
        bf = (
            495
            / (1.29579 - 0.35004 * math.log10(waist_in + hip_in - neck_in) + 0.22100 * math.log10(height_in))
            - 450
        )

    bf = max(bf, 0)

    thresholds = (6, 14, 18, 25) if payload.sex == "male" else (14, 21, 25, 32)
    labels = ["Essential fat", "Athletic", "Fitness", "Average", "Obese"]
    category = next((label for label, limit in zip(labels, thresholds) if bf < limit), labels[-1])

    return BodyFatResponse(body_fat_percent=round(bf, 1), category=category)


# ---------------------------------------------------------------------------
# Daily water intake
# ---------------------------------------------------------------------------


class WaterIntakeRequest(BaseModel):
    weight_kg: float = Field(..., gt=10, le=500)
    exercise_minutes: float = Field(0, ge=0, le=600)
    climate: str = Field("temperate", pattern="^(temperate|hot)$")


class WaterIntakeResponse(BaseModel):
    daily_water_ml: float
    daily_water_liters: float
    daily_water_cups: float


def calculate_water_intake(payload: WaterIntakeRequest) -> WaterIntakeResponse:
    base_ml = payload.weight_kg * 35
    exercise_ml = payload.exercise_minutes * 12
    climate_ml = 500 if payload.climate == "hot" else 0
    total_ml = base_ml + exercise_ml + climate_ml

    return WaterIntakeResponse(
        daily_water_ml=round(total_ml, 0),
        daily_water_liters=round(total_ml / 1000, 2),
        daily_water_cups=round(total_ml / 240, 1),
    )
