# Car Exposure

[English](README.md) | **Português**

![Painel do Car Exposure com exposição solar e estimativa de desgaste da pintura](docs/dashboard-br.png)

O Car Exposure estima como o sol afeta a pintura do carro ao longo do tempo. A partir do local e dos horários de estacionamento registrados, o aplicativo consulta a irradiação solar na [Visual Crossing](https://www.visualcrossing.com/resources/documentation/weather-data/how-to-obtain-solar-radiation-data/) ou na [OpenWeather](https://openweathermap.org/api/solar-irradiance) (veja [infra.py](backend/vehicles/infra.py)). A estimativa de desgaste (veja [services.py](backend/vehicles/services.py)) usa como referência as medições de brilho do verniz após 36 meses de exposição descritas por [Green (2001, p. 61)](https://www.paint.org/wp-content/uploads/2021/09/jctJULY01-Green.pdf#page=7).

https://github.com/user-attachments/assets/fe6700aa-27e5-41cd-8d44-047ea3723ca2

## Desenvolvimento (VS Code)

1. Abra a pasta raiz do repositório no VS Code.
2. Copie `backend/.env.example` para `backend/.env` e preencha `VISUALCROSSING_API_KEY` (gratuito). Ou defina `WEATHER_PROVIDER=openweather` e preencha `OPENWEATHER_API_KEY` com uma chave que tenha acesso à API Solar Irradiance (pago).
3. Pressione `Ctrl+Shift+P` (`Cmd+Shift+P` no macOS) e selecione `Debug: Select and Start Debugging`.
4. Selecione `Backend + Frontend`.
5. Acesse http://localhost:29000/api/docs/ para abrir o Swagger UI do back-end ou http://localhost:29001/ para abrir o front-end.

## Deploy

#### Coolify

1. Crie um recurso a partir deste repositório e selecione **Compose** como [build strategy](https://coolify.io/docs/applications/builds/docker-compose).
2. Defina **Docker Compose Location** como `/compose.yaml`.
3. Preencha as [variáveis de ambiente](#variáveis-de-ambiente) em **Environment Variables**.
4. Em **Domains**, adicione `https://yourdomain.com:29001` ao serviço `frontend`. A porta é interna e não aparece na URL pública.
5. Selecione **Deploy**.

#### Docker Compose

1. Crie `backend/.env` com as [variáveis de ambiente](#variáveis-de-ambiente).
2. Execute `docker compose --env-file backend/.env up --build -d`.
3. Acesse http://localhost:29001/.

#### Variáveis de ambiente

As duas opções usam estas variáveis. Substitua `yourdomain.com` pelo seu domínio.

```dotenv
VISUALCROSSING_API_KEY=
DATABASE_PASSWORD=change-this-password
DJANGO_SECRET_KEY=change-this-to-a-long-random-text
DJANGO_ALLOWED_HOSTS=yourdomain.com,localhost,127.0.0.1
```

Para usar a OpenWeather, substitua `VISUALCROSSING_API_KEY` por estas variáveis. A chave precisa ter acesso à API Solar Irradiance (pago).

```dotenv
WEATHER_PROVIDER=openweather
OPENWEATHER_API_KEY=
```

## Backup

Teste o backup e a restauração antes de precisar deles.

Abra o terminal e cole estes comandos para salvar um arquivo como `backup_ANO-MÊS-DIA.sql` na sua área de trabalho:

```bash
docker exec car-exposure-db-1 sh -c 'rm -rf /tmp/backup && mkdir /tmp/backup && pg_dump -U car_exposure --clean --if-exists -f /tmp/backup/backup_$(date +%F).sql'
docker cp car-exposure-db-1:/tmp/backup/. "$HOME/Desktop"
```

Para restaurar esse arquivo de backup, substituindo todos os dados atuais, troque `ANO-MÊS-DIA` pela data do seu backup e cole:

```bash
docker cp "$HOME/Desktop/backup_ANO-MÊS-DIA.sql" car-exposure-db-1:/tmp/backup.sql
docker exec car-exposure-db-1 psql -U car_exposure -d car_exposure --single-transaction -v ON_ERROR_STOP=1 -f /tmp/backup.sql
```
