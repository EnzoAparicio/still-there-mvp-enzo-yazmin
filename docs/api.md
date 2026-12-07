# API de Still There

Servidor local: `http://localhost:3000`. Todas las respuestas son JSON.

## GET /api/machines

Lista de máquinas, para los pines del mapa. Parámetro opcional `?world=moon` o `?world=mars`; otro valor devuelve `400`.

```json
[
  {
    "id": "opportunity",
    "world": "mars",
    "name": { "es": "Rover Opportunity", "en": "Opportunity Rover" },
    "icon": "🤖",
    "lat": -2.335,
    "lng": -5.348,
    "photo": { "url": "https://images-assets.nasa.gov/...", "credit": "NASA/JPL-Caltech (PIA17759)" },
    "sourceUrl": "https://www.jpl.nasa.gov/..."
  }
]
```

## GET /api/machines/:id

Una máquina con su historia y sus 4 preguntas: lo mismo que arriba, más `scenes` y `questions`. Si la máquina no existe, devuelve `404`.

```json
{
  "id": "opportunity",
  "scenes": [
    { "es": "Llegué a Marte en enero de 2004...", "en": "I landed on Mars in January 2004..." }
  ],
  "questions": [
    {
      "id": 9,
      "es": "¿Cuánto tiempo me pidieron que durara en Marte?",
      "en": "How long was I asked to last on Mars?",
      "options": [
        { "id": 25, "es": "Una semana", "en": "One week" }
      ]
    }
  ]
}
```

- `questions` trae las 4 preguntas en orden, cada una con 3 opciones.
- Las opciones no dicen cuál es la correcta: eso lo decide el servidor.
- Los `id` pueden cambiar si se vuelve a ejecutar `npm run seed`, así que hay que tomarlos siempre de esta respuesta.
## POST /api/machines/:id/answer

Comprueba la opción elegida. Si además viene el apodo de un jugador, guarda el intento para su puntaje.

Pedido:

```json
{ "optionId": 7, "nickname": "astro_juli" }
```

`nickname` es opcional. Sin apodo, el servidor solo dice si es correcta y no guarda nada.

Respuesta:

```json
{ "correct": false }
```

| Código | Cuándo |
|---|---|
| `200` | La opción pertenece a alguna de las preguntas de esa máquina; `correct` dice si es la correcta |
| `400` | `optionId` falta, no es un número entero o es de otra máquina; o el apodo no es válido |
| `404` | La máquina no existe, o el apodo no está registrado |

**Solo cuenta el primer intento de cada pregunta.** Si el jugador se equivoca y después acierta, el reintento le sirve para aprender, pero no suma puntos.

Ejemplo con `fetch`:

```js
const res = await fetch(`api/machines/${id}/answer`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ optionId, nickname }),
});
const { correct } = await res.json();
```

## POST /api/players

Crea un jugador con su apodo, o devuelve el que ya existe. No hay contraseña: cualquiera que escriba un apodo juega como ese jugador. Mayúsculas y minúsculas cuentan igual (`Astro` es el mismo jugador que `astro`).

Pedido:

```json
{ "nickname": "astro_juli" }
```

Respuesta:

```json
{ "id": 1, "nickname": "astro_juli" }
```

| Código | Cuándo |
|---|---|
| `201` | Se creó un jugador nuevo |
| `200` | El apodo ya existía: devuelve ese jugador |
| `400` | El apodo no es válido: tiene que tener entre 3 y 20 caracteres, solo letras (con tildes y ñ), números o guion bajo |

## GET /api/players/:nickname/progress

Puntaje y fichas de un jugador. Si el apodo no existe, devuelve `404`.

```json
{
  "nickname": "astro_juli",
  "points": 850,
  "correctFirstTry": 7,
  "perfect": ["opportunity"],
  "completed": ["opportunity", "ingenuity"],
  "completedWorlds": ["mars"]
}
```

| Campo | Qué es |
|---|---|
| `points` | Puntaje total (ver "Cómo se calcula el puntaje") |
| `correctFirstTry` | Preguntas acertadas al primer intento |
| `perfect` | Máquinas con sus 4 preguntas acertadas al primer intento |
| `completed` | Máquinas con sus 4 preguntas respondidas: son las **fichas** del jugador |
| `completedWorlds` | Mundos (`moon`, `mars`) con todas sus máquinas completadas |

## GET /api/ranking

Los 10 mejores jugadores, de mayor a menor puntaje. Con el mismo puntaje, va primero el que llegó antes. Los jugadores que todavía no respondieron nada no aparecen.

```json
[
  { "position": 1, "nickname": "astro_juli", "points": 850 },
  { "position": 2, "nickname": "marte_2", "points": 450 }
]
```

## Cómo se calcula el puntaje

| Concepto | Puntos |
|---|---|
| Cada pregunta acertada al primer intento | 100 |
| Máquina perfecta (sus 4 preguntas al primer intento) | +50 |
| Mundo completo (todas las preguntas de todas sus máquinas respondidas) | +100 |

El máximo es 2.000: 16 preguntas (1.600), 4 máquinas perfectas (200) y 2 mundos completos (200).

`npm run seed` vuelve a cargar las máquinas y **borra los puntajes**; los jugadores se conservan.
