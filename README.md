# Still There - MVP

MVP del Reto informático UCU 2026 (Equipo 5, EnYi: Enzo Aparicio y Yazmin Espagnolo), basado en el proyecto *Still There* presentado al NASA Space Apps Challenge 2026 (desafío *Abandoned but not Forgotten*).

## Requisitos
- Node.js 24 (LTS)

## Cómo ejecutarlo
```bash
cd backend
npm install
npm run seed
npm start
```
Abrir http://localhost:3000

Para correr las pruebas automáticas (dentro de `backend`):
```bash
npm test
```

## Estructura
```
backend/    API (Node.js + Express + SQLite)
frontend/   pantallas del juego (HTML, CSS, JavaScript, Leaflet)
docs/       documentación
```