FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

WORKDIR /app

# Install the dependencies first to reuse this layer when only the code changes.
COPY pyproject.toml ./
RUN pip install --no-cache-dir ".[production]"

COPY . .

RUN useradd --system app
USER app

EXPOSE 29000

CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi --bind 0.0.0.0:29000 --workers 2 --threads 4 --timeout 120 --access-logfile - --no-control-socket"]
