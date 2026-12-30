import os
from datetime import UTC, date, datetime, time, timedelta
from decimal import Decimal, InvalidOperation
from typing import Any

import requests

from .models import SolarInterval


class OpenWeatherClientError(RuntimeError):
    """Report an unavailable or invalid weather response."""


class OpenWeatherService:
    SOLAR_IRRADIANCE_URL = "https://api.openweathermap.org/energy/2.0/solar/interval_data"
    INTERVAL_DURATION = timedelta(minutes=15)

    def __init__(self) -> None:
        self._api_key = os.environ.get("OPENWEATHER_API_KEY", "").strip()
        if not self._api_key:
            raise OpenWeatherClientError("OPENWEATHER_API_KEY is missing.")

    def get_solar_intervals(
        self,
        latitude: Decimal | float,
        longitude: Decimal | float,
        day: date,
    ) -> list[SolarInterval]:
        """Fetch 15-minute solar irradiation intervals for a UTC day."""
        try:
            response = requests.get(
                self.SOLAR_IRRADIANCE_URL,
                params={
                    "lat": str(latitude),
                    "lon": str(longitude),
                    "date": day.isoformat(),
                    "interval": "15m",
                    "tz": "+00:00",
                    "appid": self._api_key,
                },
                timeout=(3.05, 15),
                allow_redirects=False,
            )
        except requests.RequestException:
            raise OpenWeatherClientError("Could not reach OpenWeather.") from None

        if not 200 <= response.status_code < 300:
            raise OpenWeatherClientError(f"OpenWeather returned HTTP {response.status_code}.")

        try:
            return self._parse_solar_intervals(response.json(parse_float=Decimal), day)
        except (KeyError, TypeError, ValueError, InvalidOperation):
            raise OpenWeatherClientError("OpenWeather returned invalid solar data.") from None

    def _parse_solar_intervals(
        self, payload: dict[str, Any], day: date
    ) -> list[SolarInterval]:
        if payload["date"] != day.isoformat() or payload["tz"] not in {"+00:00", "-00:00"}:
            raise ValueError("Expected solar data for the requested UTC day.")

        records = payload["intervals"]
        if not isinstance(records, list) or not records:
            raise ValueError("Expected a non-empty list of solar intervals.")

        intervals = []
        for record in records:
            started_at = self._parse_utc_time(day, record["start"])
            ended_at = self._parse_utc_time(day, record["end"])
            if ended_at == datetime.combine(day, time.min, UTC):
                ended_at += timedelta(days=1)

            incident_solar_energy_wh_m2 = Decimal(str(record["irradiation"]["cloudy_sky"]["ghi"]))
            if ended_at - started_at != self.INTERVAL_DURATION:
                raise ValueError("Expected a 15-minute solar interval.")
            if not incident_solar_energy_wh_m2.is_finite() or incident_solar_energy_wh_m2 < 0:
                raise ValueError("Expected non-negative solar irradiation.")
            intervals.append(SolarInterval(started_at, ended_at, incident_solar_energy_wh_m2))

        return intervals

    def _parse_utc_time(self, day: date, value: str) -> datetime:
        if value == "24:00":
            return datetime.combine(day + timedelta(days=1), time.min, UTC)
        return datetime.combine(day, time.fromisoformat(value), UTC)
