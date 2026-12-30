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
5. Acesse http://localhost:29001/ para abrir o front-end ou http://localhost:29000/api/docs/ para abrir o Swagger UI do back-end.
