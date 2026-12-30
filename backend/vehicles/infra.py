import os
from abc import ABC, abstractmethod
from datetime import UTC, date, datetime, time, timedelta
from decimal import Decimal, InvalidOperation
from typing import Any

import requests

from .models import SolarInterval


class WeatherClientError(RuntimeError):
    """Report an unavailable or invalid weather response."""


class WeatherService(ABC):
    NAME: str
    API_KEY_VARIABLE: str

    def __init__(self) -> None:
        """Get only the selected provider's key."""
        self._api_key = os.getenv(self.API_KEY_VARIABLE, "").strip()
        if not self._api_key:
            raise WeatherClientError(f"{self.API_KEY_VARIABLE} is missing.")

    @staticmethod
    def from_environment() -> "WeatherService":
        """Use Visual Crossing unless another provider is configured."""
        match os.getenv("WEATHER_PROVIDER", "visualcrossing").strip().lower():
            case "visualcrossing":
                return VisualCrossingService()
            case "openweather":
                return OpenWeatherService()
            case _:
                raise WeatherClientError("Invalid WEATHER_PROVIDER.")

    def get_solar_intervals(
        self,
        latitude: Decimal | float,
        longitude: Decimal | float,
        day: date,
    ) -> list[SolarInterval]:
        """Fetch solar energy in Wh/m² for a UTC day."""
        url, params = self._request_parameters(latitude, longitude, day)
        response = self._send_request(url, params)
        try:
            intervals = self._parse_solar_intervals(response.json(parse_float=Decimal), day)
            if not intervals:
                raise ValueError("No solar intervals.")
            
            return intervals
        except (KeyError, TypeError, ValueError, InvalidOperation, OverflowError, OSError):
            raise WeatherClientError(f"{self.NAME} returned invalid solar data.") from None

    def _send_request(self, url: str, params: dict[str, str]) -> requests.Response:
        """Send the request and report connection and HTTP errors."""
        try:
            response = requests.get(
                url, params=params, timeout=(3.05, 15), allow_redirects=False,
            )
        except requests.RequestException:
            raise WeatherClientError(f"Could not reach {self.NAME}.") from None

        if not 200 <= response.status_code < 300:
            raise WeatherClientError(f"{self.NAME} returned HTTP {response.status_code}.")
        
        return response

    @abstractmethod
    def _request_parameters(
        self, latitude: Decimal | float, longitude: Decimal | float, day: date,
    ) -> tuple[str, dict[str, str]]:
        """Build the URL and query parameters for the provider."""
    @abstractmethod
    def _parse_solar_intervals(
        self, payload: dict[str, Any], day: date,
    ) -> list[SolarInterval]:
        """Normalize the provider response to UTC intervals."""
    def _energy(self, value: Any) -> Decimal:
        """Reject missing or invalid energy instead of assuming zero."""
        energy = Decimal(str(value))
        if not energy.is_finite() or energy < 0:
            raise ValueError("Expected non-negative solar irradiation.")
        return energy


class OpenWeatherService(WeatherService):
    NAME = "OpenWeather"
    API_KEY_VARIABLE = "OPENWEATHER_API_KEY"
    SOLAR_IRRADIANCE_URL = "https://api.openweathermap.org/energy/2.0/solar/interval_data"
    INTERVAL_DURATION = timedelta(minutes=15)

    def _request_parameters(
        self, latitude: Decimal | float, longitude: Decimal | float, day: date,
    ) -> tuple[str, dict[str, str]]:
        """Request 15-minute irradiation data in UTC."""
        return self.SOLAR_IRRADIANCE_URL, {
            "lat": str(latitude),
            "lon": str(longitude),
            "date": day.isoformat(),
            "interval": "15m",
            "tz": "+00:00",
            "appid": self._api_key,
        }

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

            incident_solar_energy_wh_m2 = self._energy(record["irradiation"]["cloudy_sky"]["ghi"])

            if ended_at - started_at != self.INTERVAL_DURATION:
                raise ValueError("Expected a 15-minute solar interval.")
            
            intervals.append(SolarInterval(started_at, ended_at, incident_solar_energy_wh_m2))

        return intervals

    def _parse_utc_time(self, day: date, value: str) -> datetime:
        if value == "24:00":
            return datetime.combine(day + timedelta(days=1), time.min, UTC)
        
        return datetime.combine(day, time.fromisoformat(value), UTC)


class VisualCrossingService(WeatherService):
    NAME = "Visual Crossing"
    API_KEY_VARIABLE = "VISUALCROSSING_API_KEY"
    TIMELINE_URL = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline"
    INTERVAL_DURATION = timedelta(hours=1)
    MJ_PER_WH = Decimal("0.0036")

    def _request_parameters(
        self, latitude: Decimal | float, longitude: Decimal | float, day: date,
    ) -> tuple[str, dict[str, str]]:
        """Request the 24 hourly totals ending at 01:00 through midnight."""
        tomorrow = day + timedelta(days=1)
        url = f"{self.TIMELINE_URL}/{latitude},{longitude}/{day}T01:00:00/{tomorrow}T01:00:00"

        return url, {
            "key": self._api_key,
            "timezone": "Z",
            "include": "hours",
            "elements": "datetimeEpoch,solarenergy",
            "options": "useexacttimeinterval",
            "unitGroup": "metric",
            "contentType": "json",
        }

    def _parse_solar_intervals(
        self, payload: dict[str, Any], day: date,
    ) -> list[SolarInterval]:
        """Convert accumulated hourly solar energy from MJ/m² to Wh/m²."""
        intervals = []

        for record in payload["days"]:
            for hour in record["hours"]:
                ended_at = datetime.fromtimestamp(hour["datetimeEpoch"], UTC)
                started_at = ended_at - self.INTERVAL_DURATION

                if started_at.date() != day:
                    continue

                if started_at.time() != time(started_at.hour):
                    raise ValueError("Expected an hourly boundary.")
                
                energy = self._energy(hour["solarenergy"]) / self.MJ_PER_WH
                intervals.append(SolarInterval(started_at, ended_at, energy))

        return intervals
