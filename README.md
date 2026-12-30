# Car Exposure

**English** | [Português](README.pt-BR.md)

![Car Exposure dashboard showing solar exposure and estimated paint wear](docs/dashboard-en.png)

Car Exposure estimates how sunlight affects a car’s paint over time. It uses the location and parking times you log to look up solar irradiation via [Visual Crossing](https://www.visualcrossing.com/resources/documentation/weather-data/how-to-obtain-solar-radiation-data/) or [OpenWeather](https://openweathermap.org/api/solar-irradiance) (see [infra.py](backend/vehicles/infra.py)). The wear estimate (see [services.py](backend/vehicles/services.py)) uses 36-month gloss measurements from [Green (2001, p. 61)](https://www.paint.org/wp-content/uploads/2021/09/jctJULY01-Green.pdf#page=7) as a reference.

https://github.com/user-attachments/assets/f484bee7-1999-4fb3-97af-7218fbd4b7f0

## Development (VS Code)

1. Open the repository root in VS Code.
2. Copy `backend/.env.example` to `backend/.env` and set the `VISUALCROSSING_API_KEY` (free). Or set `WEATHER_PROVIDER=openweather` and `OPENWEATHER_API_KEY` with Solar Irradiance access (paid).
3. Press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS) and select `Debug: Select and Start Debugging`.
4. Select `Backend + Frontend`.
5. Access http://localhost:29000/api/docs/ to open the back-end Swagger UI or http://localhost:29001/ to open the front-end.

## Deploy

#### Coolify

1. Create a resource from this repository and select **Compose** as the [build strategy](https://coolify.io/docs/applications/builds/docker-compose).
2. Set **Docker Compose Location** to `/compose.yaml`.
3. Fill in the [environment variables](#environment-variables) in **Environment Variables**.
4. In **Domains**, add `https://yourdomain.com:29001` to the `frontend` service. The port is internal and is not part of the public URL.
5. Select **Deploy**.

#### Docker Compose

1. Create `backend/.env` with the [environment variables](#environment-variables).
2. Run `docker compose --env-file backend/.env up --build -d`.
3. Access http://localhost:29001/.

#### Environment variables

Both options use these variables. Replace `yourdomain.com` with your domain.

```dotenv
VISUALCROSSING_API_KEY=
DATABASE_PASSWORD=change-this-password
DJANGO_SECRET_KEY=change-this-to-a-long-random-text
DJANGO_ALLOWED_HOSTS=yourdomain.com,localhost,127.0.0.1
```

To use OpenWeather, replace `VISUALCROSSING_API_KEY` with these variables. The key needs Solar Irradiance access (paid).

```dotenv
WEATHER_PROVIDER=openweather
OPENWEATHER_API_KEY=
```

## Backup

Test the backup and restore before you need them.

Open a terminal and paste these commands to save a file such as `backup_YEAR-MONTH-DAY.sql` to your desktop:

```bash
docker exec car-exposure-db-1 sh -c 'rm -rf /tmp/backup && mkdir /tmp/backup && pg_dump -U car_exposure --clean --if-exists -f /tmp/backup/backup_$(date +%F).sql'
docker cp car-exposure-db-1:/tmp/backup/. "$HOME/Desktop"
```

To restore that backup file, replacing all current data, replace `YEAR-MONTH-DAY` with the date of your backup and paste:

```bash
docker cp "$HOME/Desktop/backup_YEAR-MONTH-DAY.sql" car-exposure-db-1:/tmp/backup.sql
docker exec car-exposure-db-1 psql -U car_exposure -d car_exposure --single-transaction -v ON_ERROR_STOP=1 -f /tmp/backup.sql
```
