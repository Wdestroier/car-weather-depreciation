# Expose both modules to Django's default test*.py discovery.
from .integration_tests import VehicleApiTests
from .unit_tests import PaintWearCalculationTests, SolarExposureCalculationTests

__all__ = [
    "VehicleApiTests",
    "PaintWearCalculationTests",
    "SolarExposureCalculationTests",
]
