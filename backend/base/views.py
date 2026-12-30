from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .services import is_healthy


@extend_schema(
    tags=["Health"],
    summary="Check the API and database",
    responses={200: OpenApiTypes.OBJECT, 503: OpenApiTypes.OBJECT},
)
@api_view(["GET"])
def health(request):
    """Report whether the API is ready to process requests."""
    if not is_healthy():
        return Response({"status": "unavailable"}, status=503)
    return Response({"status": "ok"})
