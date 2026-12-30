import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured


BASE_DIR = Path(__file__).resolve().parent.parent
database_engine = os.getenv("DJANGO_DB_ENGINE", "sqlite")
DEBUG = os.getenv("DJANGO_DEBUG") == "1"
ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if host.strip()
]

INSTALLED_APPS = ["rest_framework", "drf_spectacular", "vehicles"]
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True}]
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "UNAUTHENTICATED_USER": None,
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "vehicles.views.api_exception_handler",
    "COERCE_DECIMAL_TO_STRING": False,
}
SPECTACULAR_SETTINGS = {
    "TITLE": "Car Weather Depreciation API",
    "DESCRIPTION": (
        "Register vehicles and track solar exposure. Use ISO 8601 timestamps "
        "with an offset or Z. Only creating or editing exposures calls the configured weather provider. "
        "Paint wear is an estimate based on recorded intervals. "
        "This demo has no user authentication."
    ),
    "VERSION": "0.1.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "ENUM_NAME_OVERRIDES": {"PaintWearLevel": "vehicles.models.PaintWearLevel"},
    "COMPONENT_SPLIT_REQUEST": True,
    "SWAGGER_UI_SETTINGS": {"deepLinking": True, "displayRequestDuration": True},
}

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
TIME_ZONE = "UTC"

if database_engine == "postgresql":
    required_variables = (
        "DJANGO_SECRET_KEY",
        "DATABASE_NAME",
        "DATABASE_USER",
        "DATABASE_PASSWORD",
        "DATABASE_HOST",
    )
    missing_variables = [name for name in required_variables if not os.getenv(name)]
    if missing_variables:
        raise ImproperlyConfigured(f"Missing environment variables: {', '.join(missing_variables)}")

    SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.environ["DATABASE_NAME"],
            "USER": os.environ["DATABASE_USER"],
            "PASSWORD": os.environ["DATABASE_PASSWORD"],
            "HOST": os.environ["DATABASE_HOST"],
            "PORT": os.getenv("DATABASE_PORT", "5432"),
            "OPTIONS": {"sslmode": os.getenv("DATABASE_SSLMODE", "require")},
        },
    }
elif database_engine == "sqlite":
    SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "django-insecure-local-development-only")
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        },
    }
else:
    raise ImproperlyConfigured("DJANGO_DB_ENGINE must be either sqlite or postgresql.")
