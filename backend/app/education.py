"""Education & student calculators: CGPA aggregation and statistics
(descriptive + linear regression). The scientific/graphing calculator has
no backend counterpart -- it's a pure client-side expression evaluator.
"""
import statistics as stats

from pydantic import BaseModel, Field

# ---------------------------------------------------------------------------
# CGPA (multi-semester)
# ---------------------------------------------------------------------------


class Semester(BaseModel):
    gpa: float = Field(..., ge=0, le=10)
    credit_hours: float = Field(..., gt=0, le=60)


class CgpaRequest(BaseModel):
    semesters: list[Semester] = Field(..., min_length=1, max_length=20)


class CgpaResponse(BaseModel):
    cgpa: float
    total_credit_hours: float
    total_grade_points: float


def calculate_cgpa(payload: CgpaRequest) -> CgpaResponse:
    total_points = sum(s.gpa * s.credit_hours for s in payload.semesters)
    total_hours = sum(s.credit_hours for s in payload.semesters)

    return CgpaResponse(
        cgpa=round(total_points / total_hours, 3),
        total_credit_hours=total_hours,
        total_grade_points=round(total_points, 2),
    )


# ---------------------------------------------------------------------------
# Descriptive statistics
# ---------------------------------------------------------------------------


class DescriptiveStatsRequest(BaseModel):
    values: list[float] = Field(..., min_length=2, max_length=1000)


class DescriptiveStatsResponse(BaseModel):
    count: int
    sum: float
    mean: float
    median: float
    mode: float | None
    variance: float
    std_dev: float
    minimum: float
    maximum: float
    range: float


def calculate_descriptive_stats(payload: DescriptiveStatsRequest) -> DescriptiveStatsResponse:
    values = payload.values
    try:
        mode = stats.mode(values)
    except stats.StatisticsError:
        mode = None

    minimum = min(values)
    maximum = max(values)

    return DescriptiveStatsResponse(
        count=len(values),
        sum=round(sum(values), 4),
        mean=round(stats.mean(values), 4),
        median=round(stats.median(values), 4),
        mode=round(mode, 4) if mode is not None else None,
        variance=round(stats.variance(values), 4),
        std_dev=round(stats.stdev(values), 4),
        minimum=minimum,
        maximum=maximum,
        range=round(maximum - minimum, 4),
    )


# ---------------------------------------------------------------------------
# Linear regression
# ---------------------------------------------------------------------------


class RegressionPoint(BaseModel):
    x: float
    y: float


class RegressionRequest(BaseModel):
    points: list[RegressionPoint] = Field(..., min_length=2, max_length=1000)


class RegressionResponse(BaseModel):
    slope: float
    intercept: float
    r_squared: float


def calculate_regression(payload: RegressionRequest) -> RegressionResponse:
    points = payload.points
    n = len(points)
    sum_x = sum(p.x for p in points)
    sum_y = sum(p.y for p in points)
    sum_xy = sum(p.x * p.y for p in points)
    sum_xx = sum(p.x**2 for p in points)

    denominator = n * sum_xx - sum_x**2
    if denominator == 0:
        raise ValueError("Can't fit a line: all x values are identical.")

    slope = (n * sum_xy - sum_x * sum_y) / denominator
    intercept = (sum_y - slope * sum_x) / n

    mean_y = sum_y / n
    ss_tot = sum((p.y - mean_y) ** 2 for p in points)
    ss_res = sum((p.y - (slope * p.x + intercept)) ** 2 for p in points)
    r_squared = 1 - (ss_res / ss_tot) if ss_tot != 0 else 1.0

    return RegressionResponse(slope=round(slope, 6), intercept=round(intercept, 6), r_squared=round(r_squared, 6))
