"""Everyday & utility calculators: percentage, age, date difference, unit
conversion, and GPA. All independent, small, single-formula tools, so they
share one module rather than one file each.
"""
import calendar
from datetime import date

from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# Percentage
# ---------------------------------------------------------------------------


class PercentageRequest(BaseModel):
    mode: str = Field(..., pattern="^(percent_of|is_what_percent|percent_change)$")
    value_a: float
    value_b: float


class PercentageResponse(BaseModel):
    mode: str
    result: float


def calculate_percentage(payload: PercentageRequest) -> PercentageResponse:
    if payload.mode == "percent_of":
        result = (payload.value_a / 100) * payload.value_b
    elif payload.mode == "is_what_percent":
        if payload.value_b == 0:
            raise ValueError("The second value can't be zero.")
        result = (payload.value_a / payload.value_b) * 100
    else:
        if payload.value_a == 0:
            raise ValueError("The first value can't be zero for percentage change.")
        result = ((payload.value_b - payload.value_a) / payload.value_a) * 100

    return PercentageResponse(mode=payload.mode, result=round(result, 4))


# ---------------------------------------------------------------------------
# Age & date difference (shared calendar-diff math)
# ---------------------------------------------------------------------------


def calendar_diff(start: date, end: date) -> tuple[int, int, int]:
    """Returns (years, months, days) between two dates, calendar-aware."""
    years = end.year - start.year
    months = end.month - start.month
    days = end.day - start.day

    if days < 0:
        months -= 1
        prev_month = end.month - 1 or 12
        prev_year = end.year if end.month > 1 else end.year - 1
        days += calendar.monthrange(prev_year, prev_month)[1]

    if months < 0:
        months += 12
        years -= 1

    return years, months, days


def _next_anniversary(base_date: date, after: date) -> date:
    try:
        candidate = base_date.replace(year=after.year)
    except ValueError:
        candidate = base_date.replace(year=after.year, day=28)  # Feb 29 in a non-leap year
    if candidate < after:
        try:
            candidate = base_date.replace(year=after.year + 1)
        except ValueError:
            candidate = base_date.replace(year=after.year + 1, day=28)
    return candidate


class AgeRequest(BaseModel):
    date_of_birth: date
    as_of_date: date | None = None


class AgeResponse(BaseModel):
    years: int
    months: int
    days: int
    total_days: int
    total_weeks: int
    days_to_next_birthday: int


def calculate_age(payload: AgeRequest) -> AgeResponse:
    as_of = payload.as_of_date or date.today()
    years, months, days = calendar_diff(payload.date_of_birth, as_of)
    total_days = (as_of - payload.date_of_birth).days
    next_birthday = _next_anniversary(payload.date_of_birth, as_of)

    return AgeResponse(
        years=years,
        months=months,
        days=days,
        total_days=total_days,
        total_weeks=total_days // 7,
        days_to_next_birthday=(next_birthday - as_of).days,
    )


class DateDiffRequest(BaseModel):
    start_date: date
    end_date: date


class DateDiffResponse(BaseModel):
    years: int
    months: int
    days: int
    total_days: int
    total_weeks: int


def calculate_date_diff(payload: DateDiffRequest) -> DateDiffResponse:
    years, months, days = calendar_diff(payload.start_date, payload.end_date)
    total_days = (payload.end_date - payload.start_date).days

    return DateDiffResponse(
        years=years,
        months=months,
        days=days,
        total_days=total_days,
        total_weeks=total_days // 7,
    )


# ---------------------------------------------------------------------------
# Unit converter
# ---------------------------------------------------------------------------

LENGTH_TO_METERS = {
    "mm": 0.001,
    "cm": 0.01,
    "m": 1.0,
    "km": 1000.0,
    "in": 0.0254,
    "ft": 0.3048,
    "yd": 0.9144,
    "mi": 1609.344,
}

WEIGHT_TO_KG = {
    "mg": 0.000001,
    "g": 0.001,
    "kg": 1.0,
    "ton": 1000.0,
    "oz": 0.0283495,
    "lb": 0.453592,
}

TEMPERATURE_UNITS = {"celsius", "fahrenheit", "kelvin"}


def _convert_temperature(value: float, from_unit: str, to_unit: str) -> float:
    if from_unit == "celsius":
        celsius = value
    elif from_unit == "fahrenheit":
        celsius = (value - 32) * 5 / 9
    else:
        celsius = value - 273.15

    if to_unit == "celsius":
        return celsius
    if to_unit == "fahrenheit":
        return celsius * 9 / 5 + 32
    return celsius + 273.15


class UnitConvertRequest(BaseModel):
    category: str = Field(..., pattern="^(length|weight|temperature)$")
    from_unit: str
    to_unit: str
    value: float


class UnitConvertResponse(BaseModel):
    result: float


def calculate_unit_conversion(payload: UnitConvertRequest) -> UnitConvertResponse:
    if payload.category == "length":
        table = LENGTH_TO_METERS
        if payload.from_unit not in table or payload.to_unit not in table:
            raise ValueError("Unsupported length unit.")
        base = payload.value * table[payload.from_unit]
        result = base / table[payload.to_unit]
    elif payload.category == "weight":
        table = WEIGHT_TO_KG
        if payload.from_unit not in table or payload.to_unit not in table:
            raise ValueError("Unsupported weight unit.")
        base = payload.value * table[payload.from_unit]
        result = base / table[payload.to_unit]
    else:
        if payload.from_unit not in TEMPERATURE_UNITS or payload.to_unit not in TEMPERATURE_UNITS:
            raise ValueError("Unsupported temperature unit.")
        result = _convert_temperature(payload.value, payload.from_unit, payload.to_unit)

    return UnitConvertResponse(result=round(result, 6))


# ---------------------------------------------------------------------------
# GPA / grade calculator
# ---------------------------------------------------------------------------

GRADE_POINTS = {
    "A": 4.0,
    "A-": 3.7,
    "B+": 3.3,
    "B": 3.0,
    "B-": 2.7,
    "C+": 2.3,
    "C": 2.0,
    "C-": 1.7,
    "D+": 1.3,
    "D": 1.0,
    "D-": 0.7,
    "F": 0.0,
}


class Course(BaseModel):
    grade: str
    credit_hours: float = Field(..., gt=0, le=20)


class GpaRequest(BaseModel):
    courses: list[Course] = Field(..., min_length=1, max_length=50)


class GpaResponse(BaseModel):
    gpa: float
    total_credit_hours: float
    total_grade_points: float


def calculate_gpa(payload: GpaRequest) -> GpaResponse:
    total_points = 0.0
    total_hours = 0.0

    for course in payload.courses:
        grade = course.grade.upper().strip()
        if grade not in GRADE_POINTS:
            raise ValueError(f"Unknown grade '{course.grade}'.")
        total_points += GRADE_POINTS[grade] * course.credit_hours
        total_hours += course.credit_hours

    return GpaResponse(
        gpa=round(total_points / total_hours, 3),
        total_credit_hours=total_hours,
        total_grade_points=round(total_points, 2),
    )
