from dataclasses import dataclass
from datetime import date, datetime, timedelta
from decimal import Decimal
from enum import StrEnum

from django.db import models

from base.models import BaseModel


class CarColor(models.TextChoices):
    WHITE = "white"
    BLACK = "black"
    SILVER = "silver"
    GRAY = "gray"
    RED = "red"
    BLUE = "blue"
    GREEN = "green"
    YELLOW = "yellow"
    ORANGE = "orange"
    BROWN = "brown"
    BEIGE = "beige"
    GOLD = "gold"
    PURPLE = "purple"


class Vehicle(BaseModel):
    brand = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()
    color = models.CharField(max_length=10, choices=CarColor.choices)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(color__in=CarColor.values),
                name="vehicle_valid_color",
            ),
        ]


class ExposureInterval(BaseModel):
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.PROTECT,
        related_name="exposure_intervals",
    )
    started_at = models.DateTimeField()
    ended_at = models.DateTimeField()
    latitude = models.DecimalField(max_digits=8, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    solar_exposure_wh_m2 = models.DecimalField(max_digits=14, decimal_places=3)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(ended_at__gt=models.F("started_at")),
                name="exposure_interval_end_after_start",
            ),
            models.CheckConstraint(
                condition=models.Q(latitude__gte=-90, latitude__lte=90),
                name="exposure_interval_valid_latitude",
            ),
            models.CheckConstraint(
                condition=models.Q(longitude__gte=-180, longitude__lte=180),
                name="exposure_interval_valid_longitude",
            ),
            models.CheckConstraint(
                condition=models.Q(solar_exposure_wh_m2__gte=0),
                name="exposure_interval_nonnegative_energy",
            ),
        ]


class PaintWearLevel(StrEnum):
    FACTORY_NEW = "factory_new"
    SLIGHTLY_WORN = "slightly_worn"
    WORN = "worn"
    HEAVILY_WORN = "heavily_worn"


class VehicleExposureSummary(BaseModel):
    vehicle = models.OneToOneField(
        Vehicle,
        on_delete=models.CASCADE,
        related_name="exposure_summary",
    )
    total_exposure_kwh_m2 = models.DecimalField(
        max_digits=20,
        decimal_places=6,
        default=Decimal("0"),
    )
    total_duration = models.DurationField(default=timedelta)
    started_at = models.DateTimeField(null=True, blank=True)

    # Calculated by ExposureService, never stored.
    total_hours: Decimal
    average_daily_exposure_kwh_m2: Decimal | None
    paint_wear_level: PaintWearLevel
    next_paint_wear_level: PaintWearLevel | None
    threshold_kwh_m2: Decimal | None
    remaining_exposure_kwh_m2: Decimal | None
    estimated_wear_date: date | None


@dataclass(frozen=True)
class SolarInterval:
    started_at: datetime
    ended_at: datetime
    incident_solar_energy_wh_m2: Decimal
