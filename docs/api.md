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
- **Temporal:** la respuesta también trae `question` (en singular), que es la primera de las 4. Existe solo para que el frontend actual siga funcionando mientras pasa a usar `questions`. Se va a sacar.

## POST /api/machines/:id/answer

Comprueba la opción elegida.

Pedido:

```json
{ "optionId": 7 }
```

Respuesta:

```json
{ "correct": false }
```

| Código | Cuándo |
|---|---|
| `200` | La opción pertenece a alguna de las preguntas de esa máquina; `correct` dice si es la correcta |
| `400` | `optionId` falta, no es un número entero o es de otra máquina |
| `404` | La máquina no existe |

Ejemplo con `fetch`:

```js
const res = await fetch(`api/machines/${id}/answer`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ optionId }),
});
const { correct } = await res.json();
```
