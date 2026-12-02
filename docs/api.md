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

Una máquina con su historia y su pregunta: lo mismo que arriba, más `scenes` y `question`. Si la máquina no existe, devuelve `404`.

```json
{
  "id": "opportunity",
  "scenes": [
    { "es": "Llegué a Marte en enero de 2004...", "en": "I landed on Mars in January 2004..." }
  ],
  "question": {
    "es": "¿Qué terminó con mi misión?",
    "en": "What ended my mission?",
    "options": [
      { "id": 7, "es": "Me caí en un cráter", "en": "I fell into a crater" }
    ]
  }
}
```

Las opciones no dicen cuál es la correcta: eso lo decide el servidor. El `id` de cada opción puede cambiar si se vuelve a ejecutar `npm run seed`, así que hay que tomarlo siempre de esta respuesta.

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
| `200` | La opción pertenece a la pregunta de esa máquina; `correct` dice si es la correcta |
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
