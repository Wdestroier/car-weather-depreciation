from rest_framework import serializers

from .models import CarColor, ExposureInterval, PaintWearLevel, Vehicle
from .services import ExposureService


class VehicleSerializer(serializers.Serializer):
    id = serializers.BigIntegerField(read_only=True)
    brand = serializers.CharField(max_length=100)
    model = serializers.CharField(max_length=100)
    # The first modern automobile was created in 1885 by German engineer Karl Benz.
    year = serializers.IntegerField(min_value=1885, max_value=32767)
    color = serializers.ChoiceField(choices=CarColor.choices)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        """Create a vehicle using validated fields."""
        return Vehicle.objects.create(**validated_data)

    def update(self, instance, validated_data):
        """Update only the vehicle fields supplied by the client."""
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance


class ExposureSerializer(serializers.Serializer):
    id = serializers.BigIntegerField(read_only=True)
    vehicle_id = serializers.IntegerField(read_only=True)
    started_at = serializers.DateTimeField()
    ended_at = serializers.DateTimeField()
    latitude = serializers.DecimalField(
        max_digits=8, decimal_places=6, min_value=-90, max_value=90,
    )
    longitude = serializers.DecimalField(
        max_digits=9, decimal_places=6, min_value=-180, max_value=180,
    )
    solar_exposure_wh_m2 = serializers.DecimalField(
        max_digits=14, decimal_places=3, read_only=True,
    )
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)

    def create(self, validated_data):
        """Perform a calculation before saving."""
        return ExposureService().add_exposure(ExposureInterval(**validated_data))

    def update(self, instance, validated_data):
        """Keep unchanged fields when recalculating a partial update."""
        for field, value in validated_data.items():
            setattr(instance, field, value)
        return ExposureService().update_exposure(instance)


class VehicleSummarySerializer(serializers.Serializer):
    vehicle_id = serializers.IntegerField()
    started_at = serializers.DateTimeField(allow_null=True)
    total_exposure_kwh_m2 = serializers.FloatField()
    total_hours = serializers.FloatField()
    average_daily_exposure_kwh_m2 = serializers.FloatField(allow_null=True)
    WEAR_LEVELS = [(level.value, level.name) for level in PaintWearLevel]
    paint_wear_level = serializers.ChoiceField(choices=WEAR_LEVELS)
    next_paint_wear_level = serializers.ChoiceField(choices=WEAR_LEVELS, allow_null=True)
    threshold_kwh_m2 = serializers.FloatField(allow_null=True)
    remaining_exposure_kwh_m2 = serializers.FloatField(allow_null=True)
    estimated_wear_date = serializers.DateField(allow_null=True)
