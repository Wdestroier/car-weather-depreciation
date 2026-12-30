from datetime import UTC, datetime
from decimal import Decimal

from django.test import SimpleTestCase

from ..infra import OpenWeatherClientError
from ..models import PaintWearLevel, SolarInterval
from ..services import ExposureService


class SolarExposureCalculationTests(SimpleTestCase):
    def setUp(self):
        self.service = ExposureService()

    def test_very_short_solar_exposure(self):
        block = SolarInterval(
            datetime(2025, 1, 1, 14, 0, tzinfo=UTC),
            datetime(2025, 1, 1, 14, 15, tzinfo=UTC),
            Decimal("90"),
        )
        result = self.service._sum_solar_exposure(
            [block],
            datetime(2025, 1, 1, 14, 10, tzinfo=UTC),
            block.ended_at,
        )
        self.assertEqual(result, Decimal("30.000"))

    def test_rejects_missing_and_duplicate_blocks(self):
        block = SolarInterval(
            datetime(2025, 1, 1, 14, 0, tzinfo=UTC),
            datetime(2025, 1, 1, 14, 15, tzinfo=UTC),
            Decimal("90"),
        )
        for blocks, ended_at in (
            ([block], datetime(2025, 1, 1, 14, 30, tzinfo=UTC)),
            ([block, block], block.ended_at),
        ):
            with self.subTest(blocks=blocks):
                with self.assertRaises(OpenWeatherClientError):
                    self.service._sum_solar_exposure(blocks, block.started_at, ended_at)


class PaintWearCalculationTests(SimpleTestCase):
    def test_threshold_boundaries(self):
        service = ExposureService()
        for exposure, expected_level, expected_next in (
            ("0", PaintWearLevel.FACTORY_NEW, (PaintWearLevel.SLIGHTLY_WORN, Decimal("1825"))),
            ("1824.999", PaintWearLevel.FACTORY_NEW, (PaintWearLevel.SLIGHTLY_WORN, Decimal("1825"))),
            ("1825", PaintWearLevel.SLIGHTLY_WORN, (PaintWearLevel.WORN, Decimal("5475"))),
            ("5475", PaintWearLevel.WORN, (PaintWearLevel.HEAVILY_WORN, Decimal("10950"))),
            ("10950", PaintWearLevel.HEAVILY_WORN, None),
        ):
            with self.subTest(exposure=exposure):
                result = service._assess_paint_wear(Decimal(exposure))
                self.assertEqual(result, (expected_level, expected_next))
