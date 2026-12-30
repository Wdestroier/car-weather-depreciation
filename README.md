# Car Exposure

**English** | [Português](README.pt-BR.md)

![Car Exposure dashboard showing solar exposure and estimated paint wear](docs/dashboard.png)

Car Exposure estimates how sunlight affects a car’s paint over time. It uses the location and parking times you log to look up solar irradiation via [OpenWeather](https://openweathermap.org/api/solar-irradiance) (see [infra.py](backend/vehicles/infra.py)). The wear estimate uses 36-month gloss measurements from [Green (2001, p. 61)](https://www.paint.org/wp-content/uploads/2021/09/jctJULY01-Green.pdf#page=7) as a reference.

https://github.com/user-attachments/assets/fe6700aa-27e5-41cd-8d44-047ea3723ca2

## Development (VS Code)

1. Open the repository root in VS Code.
2. Copy `backend/.env.example` to `backend/.env` and replace `YOUR_API_KEY` with your OpenWeather API key.
3. Press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS) and select `Debug: Select and Start Debugging`.
4. Select `Backend + Frontend`.
5. Access http://localhost:29001/ to open the front-end or http://localhost:29000/api/docs/ to open the back-end Swagger UI.
