import os
from unittest.mock import patch

from django.db import OperationalError
from rest_framework.test import APITestCase

from ..models import Vehicle


class VehicleApiTests(APITestCase):
    def setUp(self):
        """Create a vehicle through the public API."""
        self.vehicle = {"brand": "Fiat", "model": "Uno", "year": 2010, "color": "red"}
        response = self.client.post("/api/vehicles/", self.vehicle, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        self.url = f"/api/vehicles/{response.data['id']}/"
        self.exposures = self.url + "exposures/"
        self.interval = {
            "started_at": "2025-01-01T11:00:00-03:00",
            "ended_at": "2025-01-01T11:15:00-03:00",
            "latitude": -27.59,
            "longitude": -48.55,
        }

    def test_swagger_and_openapi(self):
        """Check that the interactive docs are exposed."""
        self.assertContains(self.client.get("/api/docs/"), "SwaggerUIBundle")
        schema = self.client.get("/api/schema/?format=json").json()
        self.assertIn("/api/vehicles/{id}/summary/", schema["paths"])

    def test_health(self):
        """Check that the API and database respond."""
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    @patch("base.services.connection.cursor", side_effect=OperationalError)
    def test_health_without_database(self, cursor):
        """Report an unavailable database."""
        response = self.client.get("/api/health/")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "unavailable"})

    @patch.dict(os.environ, {"WEATHER_PROVIDER": "openweather", "OPENWEATHER_API_KEY": "test-key"})
    @patch("vehicles.infra.requests.get")
    def test_vehicle_lifecycle(self, get):
        """Edit a vehicle, create an exposure, check totals and delete it."""
        response = self.client.patch(self.url, {"color": "blue"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get(self.url).json()["color"], "blue")
        self.assertEqual(self.client.get(self.url + "summary/").json()["total_hours"], 0)

        get.return_value.status_code = 200
        get.return_value.json.return_value = {
            "date": "2025-01-01",
            "tz": "+00:00",
            "intervals": [{
                "start": "14:00",
                "end": "14:15",
                "irradiation": {"cloudy_sky": {"ghi": 90}},
            }],
        }
        response = self.client.post(self.exposures, self.interval, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        response = self.client.get(self.url + "summary/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["total_hours"], 0.25)
        self.assertEqual(response.json()["total_exposure_kwh_m2"], 0.09)
        get.assert_called_once()

        self.assertEqual(self.client.delete(self.url).status_code, 204)
        self.assertEqual(self.client.get("/api/vehicles/").json(), [])
        self.assertIsNotNone(Vehicle.objects.get().deleted_at)
        for url in (self.url, self.exposures, self.url + "summary/"):
            self.assertEqual(self.client.get(url).status_code, 404)

    @patch.dict(os.environ, {"WEATHER_PROVIDER": "openweather", "OPENWEATHER_API_KEY": "test-key"})
    @patch("vehicles.infra.requests.get")
    def test_weather_failure(self, get):
        """Report OpenWeather errors without persisting data or leaking keys."""
        get.return_value.status_code = 401
        response = self.client.post(self.exposures, self.interval, format="json")
        self.assertEqual(response.status_code, 502)
        self.assertNotIn(b"test-key", response.content)
        self.assertEqual(self.client.get(self.exposures).json(), [])

    @patch.dict(os.environ, {
        "WEATHER_PROVIDER": "visualcrossing",
        "VISUALCROSSING_API_KEY": "visual-test-key",
    })
    @patch("vehicles.infra.requests.get")
    def test_visual_crossing_exposure(self, get):
        """Prorate 1.8 MJ/m² over 15 minutes of a 500 Wh/m² hour."""
        get.return_value.status_code = 200
        get.return_value.json.return_value = {
            "days": [{"hours": [{"datetimeEpoch": 1735743600, "solarenergy": 1.8}]}],
        }
        response = self.client.post(self.exposures, self.interval, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["solar_exposure_wh_m2"], 125)
        self.assertIn("/-27.590000,-48.550000/2025-01-01", get.call_args.args[0])
        params = get.call_args.kwargs["params"]
        self.assertEqual(params["key"], "visual-test-key")
        self.assertEqual(params["timezone"], "Z")

    @patch.dict(os.environ, {
        "WEATHER_PROVIDER": "visualcrossing",
        "VISUALCROSSING_API_KEY": "visual-test-key",
    })
    @patch("vehicles.infra.requests.get")
    def test_unavailable_solar_energy(self, get):
        """Do not persist zero exposure for missing or invalid weather data."""
        get.return_value.status_code = 200
        for energy in (None, -1, "NaN"):
            with self.subTest(energy=energy):
                get.return_value.json.return_value = {
                    "days": [{"hours": [{"datetimeEpoch": 1735743600, "solarenergy": energy}]}],
                }
                response = self.client.post(self.exposures, self.interval, format="json")
                self.assertEqual(response.status_code, 502)
        self.assertEqual(self.client.get(self.exposures).json(), [])

    @patch.dict(os.environ, {
        "WEATHER_PROVIDER": "visualcrossing",
        "VISUALCROSSING_API_KEY": "",
        "OPENWEATHER_API_KEY": "other-provider-key",
    })
    @patch("vehicles.infra.requests.get")
    def test_missing_provider_key(self, get):
        """Never send another provider's key or block reading saved data."""
        response = self.client.post(self.exposures, self.interval, format="json")
        self.assertEqual(response.status_code, 502)
        self.assertEqual(self.client.get(self.url + "summary/").status_code, 200)
        get.assert_not_called()
