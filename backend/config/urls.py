from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import SimpleRouter

from base.views import health
from vehicles.views import ExposureViewSet, VehicleViewSet

router = SimpleRouter(use_regex_path=False)
router.register("vehicles", VehicleViewSet)
router.register("vehicles/<int:vehicle_id>/exposures", ExposureViewSet, basename="exposure")

urlpatterns = [
    path("api/", include(router.urls)),
    path("api/health/", health, name="health"),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger"),
]
