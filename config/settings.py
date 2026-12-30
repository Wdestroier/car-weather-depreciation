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

INSTALLED_APPS = ["vehicles"]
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
