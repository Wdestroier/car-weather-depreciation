from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework import exceptions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import exception_handler

from .infra import OpenWeatherClientError
from .models import ExposureInterval, Vehicle
from .serializers import ExposureSerializer, VehicleSerializer, VehicleSummarySerializer
from .services import ExposureService


def api_exception_handler(exc, context):
    """Translate service errors into HTTP responses."""
    if isinstance(exc, DjangoValidationError):
        exc = exceptions.ValidationError(getattr(exc, "message_dict", exc.messages))
    elif isinstance(exc, (Vehicle.DoesNotExist, ExposureInterval.DoesNotExist)):
        exc = exceptions.NotFound()
    elif isinstance(exc, OpenWeatherClientError):
        return Response({"detail": str(exc)}, status=502)
    return exception_handler(exc, context)


@extend_schema(
    tags=["Vehicles"],
    examples=[OpenApiExample(
        "Vehicle",
        value={"brand": "Fiat", "model": "Uno", "year": 2010, "color": "red"},
        request_only=True,
    )],
)
class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.active().order_by("id")
    serializer_class = VehicleSerializer
    lookup_value_converter = "int"

    def perform_destroy(self, instance):
        """Hide the vehicle and its history without deleting records."""
        instance.deleted_at = timezone.now()
        instance.save(update_fields=["deleted_at", "updated_at"])

    @extend_schema(responses=VehicleSummarySerializer, summary="Get exposure and paint wear")
    @action(detail=True, methods=["get"])
    def summary(self, request, pk):
        """Read the stored totals and estimate the next wear level."""
        summary = ExposureService().get_vehicle_summary(pk)
        return Response(VehicleSummarySerializer(summary).data)


@extend_schema(
    tags=["Exposures"],
    examples=[OpenApiExample(
        "Florianopolis",
        value={
            "started_at": "2025-01-01T13:00:00-03:00",
            "ended_at": "2025-01-01T17:00:00-03:00",
            "latitude": -27.590000,
            "longitude": -48.550000,
        },
        request_only=True,
    )],
)
class ExposureViewSet(viewsets.ModelViewSet):
    queryset = ExposureInterval.objects.active().order_by("-started_at")
    serializer_class = ExposureSerializer
    lookup_value_converter = "int"

    def get_queryset(self):
        """Restrict exposure queries to the active vehicle in the URL."""
        vehicle_id = self.kwargs["vehicle_id"]
        get_object_or_404(Vehicle.objects.active(), pk=vehicle_id)
        return super().get_queryset().filter(vehicle_id=vehicle_id)

    def perform_create(self, serializer):
        """Take the vehicle ID from the URL."""
        serializer.save(vehicle_id=self.kwargs["vehicle_id"])

    def perform_destroy(self, instance):
        """Remove the interval and refresh the vehicle's totals."""
        ExposureService().delete_exposure(instance.vehicle_id, instance.pk)
