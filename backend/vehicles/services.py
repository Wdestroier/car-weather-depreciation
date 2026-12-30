from datetime import UTC, date, datetime, time, timedelta
from decimal import Decimal
from math import ceil

from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import F, Min, Sum
from django.utils import timezone

from .infra import WeatherClientError, WeatherService
from .models import (
    ExposureInterval,
    PaintWearLevel,
    SolarInterval,
    Vehicle,
    VehicleExposureSummary,
)


class ExposureService:

    # Paper: https://www.paint.org/wp-content/uploads/2021/09/jctJULY01-Green.pdf#page=7
    # The tested clearcoats lost 10-20% of their gloss in 3 years in Florida.
    # We use the midpoint (15%) and average sunlight to estimate wear.
    REFERENCE_EXPOSURE_KWH_M2 = Decimal("5") * 365 * 3
    REFERENCE_GLOSS_LOSS_PERCENT = Decimal("15")
    PAINT_WEAR_GLOSS_LOSS_PERCENT = (
        (PaintWearLevel.SLIGHTLY_WORN, Decimal("5")),
        (PaintWearLevel.WORN, Decimal("15")),
        (PaintWearLevel.HEAVILY_WORN, Decimal("30")),
    )

    def __init__(self, weather_service: WeatherService | None = None) -> None:
        """Initialize the weather client and retain configuration errors."""
        self._weather_service = weather_service
        self._weather_configuration_error = ""

        if weather_service is None:
            try:
                self._weather_service = WeatherService.from_environment()
            except WeatherClientError as error:
                self._weather_configuration_error = str(error)

    def get_vehicle_summary(self, vehicle_id: int) -> VehicleExposureSummary:
        """Read exposure and estimate the next paint wear level."""
        vehicle = Vehicle.objects.active().select_related("exposure_summary").get(pk=vehicle_id)
        summary = getattr(vehicle, "exposure_summary", None)

        if summary is None:
            summary = VehicleExposureSummary(vehicle=vehicle)

        reference_date = timezone.now().astimezone(UTC).date()
        summary.total_hours = Decimal(str(summary.total_duration.total_seconds())) / 3600
        summary.average_daily_exposure_kwh_m2 = self._calculate_daily_average(summary, reference_date)
        self._set_paint_wear(summary, reference_date)

        return summary

    def _calculate_daily_average(
        self, summary: VehicleExposureSummary, reference_date: date,
    ) -> Decimal | None:
        """Average the exposure over the days since the first interval."""
        if summary.started_at is None:
            return None
        
        first_date = summary.started_at.astimezone(UTC).date()
        tracking_days = (reference_date - first_date).days + 1

        return summary.total_exposure_kwh_m2 / tracking_days

    def _set_paint_wear(self, summary: VehicleExposureSummary, reference_date: date) -> None:
        """Set the current wear level and the estimate for the next one."""
        total_exposure = summary.total_exposure_kwh_m2
        summary.paint_wear_level, next_threshold = self._classify_paint_wear(total_exposure)
        summary.next_paint_wear_level = None
        summary.threshold_kwh_m2 = None
        summary.remaining_exposure_kwh_m2 = None
        summary.estimated_wear_date = None

        if next_threshold is not None:
            summary.next_paint_wear_level, summary.threshold_kwh_m2 = next_threshold
            summary.remaining_exposure_kwh_m2 = summary.threshold_kwh_m2 - total_exposure
            summary.estimated_wear_date = self._estimate_wear_date(
                reference_date,
                summary.remaining_exposure_kwh_m2,
                summary.average_daily_exposure_kwh_m2,
            )

    def add_exposure(self, details: ExposureInterval) -> ExposureInterval:
        """Register a vehicle's exposure interval and update its summary."""
        if details.vehicle_id is None:
            raise ValidationError({"vehicle_id": "Provide the vehicle ID."})
        
        if details.pk is not None:
            raise ValidationError({"interval_id": "The new interval receives its ID when saved."})

        Vehicle.objects.active().get(pk=details.vehicle_id)
        interval = ExposureInterval(vehicle_id=details.vehicle_id)

        return self._save_exposure(interval, details)

    def update_exposure(self, details: ExposureInterval) -> ExposureInterval:
        """Recalculate an existing interval and update the vehicle summary."""
        if details.vehicle_id is None:
            raise ValidationError({"vehicle_id": "Provide the vehicle ID."})
        
        if details.pk is None:
            raise ValidationError({"interval_id": "Provide the exposure interval ID."})

        interval = ExposureInterval.objects.active().get(
            pk=details.pk,
            vehicle_id=details.vehicle_id,
            vehicle__deleted_at__isnull=True,
        )

        return self._save_exposure(interval, details)

    def delete_exposure(self, vehicle_id: int, interval_id: int) -> None:
        """Soft-delete an interval and update the vehicle summary."""
        with transaction.atomic():
            Vehicle.objects.active().select_for_update().get(pk=vehicle_id)
            interval = ExposureInterval.objects.get(pk=interval_id, vehicle_id=vehicle_id)

            if interval.deleted_at is None:
                interval.deleted_at = timezone.now()
                interval.save(update_fields=["deleted_at", "updated_at"])
                self._refresh_summary(vehicle_id)

    def _set_period(self, interval: ExposureInterval, details: ExposureInterval) -> None:
        """Require a period with a time zone that has already ended."""
        if timezone.is_naive(details.started_at) or timezone.is_naive(details.ended_at):
            raise ValidationError("Provide start and end times with a time zone.")
        
        interval.started_at = details.started_at.astimezone(UTC)
        interval.ended_at = details.ended_at.astimezone(UTC)

        if interval.ended_at <= interval.started_at:
            raise ValidationError({"ended_at": "The end time must be after the start time."})
        
        if interval.ended_at > timezone.now():
            raise ValidationError({"ended_at": "The exposure interval must have ended."})

    def _set_coordinates(self, interval: ExposureInterval, details: ExposureInterval) -> None:
        """Require a valid latitude and longitude."""
        interval.latitude = interval._meta.get_field("latitude").clean(details.latitude, interval)
        interval.longitude = interval._meta.get_field("longitude").clean(details.longitude, interval)

        if not -90 <= interval.latitude <= 90:
            raise ValidationError({"latitude": "Latitude must be between -90 and 90."})
        
        if not -180 <= interval.longitude <= 180:
            raise ValidationError({"longitude": "Longitude must be between -180 and 180."})

    def _save_exposure(
        self, interval: ExposureInterval, details: ExposureInterval
    ) -> ExposureInterval:
        """Save the interval and its summary in one transaction."""
        self._set_period(interval, details)
        self._set_coordinates(interval, details)
        self._check_overlap(interval)
        interval.solar_exposure_wh_m2 = self._calculate_exposure(interval)

        with transaction.atomic():
            Vehicle.objects.active().select_for_update().get(pk=interval.vehicle_id)
            self._check_overlap(interval)

            if interval.pk is not None:
                interval = self._merge_into_saved(interval)

            interval.save()
            self._refresh_summary(interval.vehicle_id)

            return interval

    def _merge_into_saved(self, interval: ExposureInterval) -> ExposureInterval:
        """Copy the new values to the current version of the stored interval."""
        saved = ExposureInterval.objects.active().get(
            pk=interval.pk, vehicle_id=interval.vehicle_id,
        )

        saved.started_at = interval.started_at
        saved.ended_at = interval.ended_at
        saved.latitude = interval.latitude
        saved.longitude = interval.longitude
        saved.solar_exposure_wh_m2 = interval.solar_exposure_wh_m2

        return saved

    def _refresh_summary(self, vehicle_id: int) -> None:
        """Store the latest totals for a vehicle's active intervals."""
        intervals = ExposureInterval.objects.active().filter(vehicle_id=vehicle_id)
        VehicleExposureSummary.objects.update_or_create(
            vehicle_id=vehicle_id,
            defaults={
                **self._calculate_totals(intervals),
                "deleted_at": None,
            },
        )

    def _calculate_totals(self, intervals):
        """Sum interval energy and duration and find date bounds."""
        totals = intervals.aggregate(
            energy_wh_m2=Sum("solar_exposure_wh_m2", default=Decimal("0")),
            total_duration=Sum(F("ended_at") - F("started_at"), default=timedelta()),
            started_at=Min("started_at"),
        )

        totals["total_exposure_kwh_m2"] = totals.pop("energy_wh_m2") / Decimal("1000")

        return totals

    def _check_overlap(self, interval: ExposureInterval) -> None:
        """Reject an interval that overlaps another active interval."""
        overlapping = ExposureInterval.objects.active().filter(
            vehicle_id=interval.vehicle_id,
            started_at__lt=interval.ended_at,
            ended_at__gt=interval.started_at,
        )

        if interval.pk is not None:
            overlapping = overlapping.exclude(pk=interval.pk)

        if overlapping.exists():
            raise ValidationError("This vehicle already has an exposure interval for these hours.")

    def _calculate_exposure(self, interval: ExposureInterval) -> Decimal:
        """Fetch solar data for each UTC day and calculate the exposure."""
        if self._weather_service is None:
            raise WeatherClientError(self._weather_configuration_error)
        
        day = interval.started_at.date()
        solar_intervals = []

        while datetime.combine(day, time.min, UTC) < interval.ended_at:
            solar_intervals.extend(
                self._weather_service.get_solar_intervals(interval.latitude, interval.longitude, day)
            )
            day += timedelta(days=1)

        return self._sum_solar_exposure(solar_intervals, interval.started_at, interval.ended_at)

    def _classify_paint_wear(
        self,
        total_exposure_kwh_m2: Decimal,
    ) -> tuple[PaintWearLevel, tuple[PaintWearLevel, Decimal] | None]:
        """Find the estimated paint wear level and the next exposure limit."""
        level = PaintWearLevel.FACTORY_NEW

        for next_level, gloss_loss in self.PAINT_WEAR_GLOSS_LOSS_PERCENT:
            threshold = self.REFERENCE_EXPOSURE_KWH_M2 * gloss_loss / self.REFERENCE_GLOSS_LOSS_PERCENT

            if total_exposure_kwh_m2 < threshold:
                return level, (next_level, threshold)
            
            level = next_level

        return level, None

    def _estimate_wear_date(
        self,
        reference_date: date,
        remaining_exposure: Decimal,
        average_daily_exposure: Decimal | None,
    ) -> date | None:
        """Estimate when the vehicle will reach the next paint wear level."""
        if average_daily_exposure is None or average_daily_exposure <= 0:
            return None
        
        days_to_threshold = ceil(remaining_exposure / average_daily_exposure)
        if days_to_threshold > (date.max - reference_date).days:
            return None
        
        return reference_date + timedelta(days=days_to_threshold)

    def _sum_solar_exposure(
        self,
        solar_intervals: list[SolarInterval],
        started_at: datetime,
        ended_at: datetime,
    ) -> Decimal:
        """Prorate solar blocks and require full coverage of the interval."""
        total = Decimal("0")
        covered_until = started_at

        for block in sorted(solar_intervals, key=lambda interval: interval.started_at):
            overlap_start = max(started_at, block.started_at)
            overlap_end = min(ended_at, block.ended_at)

            if overlap_start >= overlap_end:
                continue
            if overlap_start != covered_until:
                raise WeatherClientError("Solar intervals have a gap or overlap.")
            
            covered_seconds = Decimal(str((overlap_end - overlap_start).total_seconds()))
            block_seconds = Decimal(str((block.ended_at - block.started_at).total_seconds()))
            total += block.incident_solar_energy_wh_m2 * covered_seconds / block_seconds
            covered_until = overlap_end

        if covered_until != ended_at:
            raise WeatherClientError("Solar data does not cover the whole exposure interval.")
        
        return total.quantize(Decimal("0.001"))
