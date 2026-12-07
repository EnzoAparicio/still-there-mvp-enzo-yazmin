# Still There - MVP

MVP del Reto informático UCU 2026 (Equipo 5, EnYi: Enzo Aparicio y Yazmin Espagnolo), basado en el proyecto *Still There* presentado al NASA Space Apps Challenge 2026 (desafío *Abandoned but not Forgotten*).

Juego web para chicos de 9 a 12 años: eligen la Luna o Marte, encuentran en un mapa real de NASA las máquinas que quedaron allí, leen la historia que cuenta cada máquina, responden 4 preguntas y ganan su ficha. Está en español y en inglés.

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

`npm run seed` crea la base de datos SQLite y carga las 4 máquinas. Si se vuelve a ejecutar, recarga el contenido y borra los puntajes.

Para correr las pruebas automáticas (dentro de `backend`):
```bash
npm test
```

## Estructura
```
backend/    API (Node.js + Express + SQLite)
frontend/   pantallas del juego (HTML, CSS, JavaScript, Leaflet)
docs/       documentación (api.md: formato de cada endpoint)
```

## Qué funciona

- Portada para elegir mundo y mapas reales de la Luna y de Marte (NASA Solar System Treks) con un pin por máquina.
- Historia de cada máquina en 5 escenas, con foto y crédito de NASA.
- Cuestionario de 4 preguntas por máquina, con la respuesta validada en el servidor.
- Apodo, puntaje (solo cuenta el primer intento de cada pregunta), ranking de los 10 mejores y colección de fichas (dorada, plateada o bloqueada).
- Español e inglés.
- 28 pruebas automáticas de la API.

## Qué no funciona o falta

- No hay contraseña: cualquiera que escriba un apodo juega como ese jugador.
- El apodo no se recuerda al recargar la página.
- No hay aviso para no usar el nombre real en el apodo.
- No hay ranking entre amigos ni modelos 3D.
- El frontend no tiene pruebas automáticas.
- Los mapas y las fotos se cargan desde los servicios de NASA: sin conexión a internet no se ven.

## Datos y fuentes

- Mapas: NASA Solar System Treks (Luna: LRO WAC; Marte: Viking MDIM 2.1).
- Fotos: NASA Image and Video Library.
- Hechos: NSSDCA y páginas de misiones de NASA y JPL. La fuente de cada máquina está en `backend/data/machines.json`.