const request = require('supertest');
const { openDb } = require('../src/db/db');
const { seed } = require('../src/db/seed');
const { createApp } = require('../src/app');
const data = require('../data/machines.json');

// Cada corrida usa una base temporal en memoria, cargada con las 4 máquinas.
let app;
beforeAll(() => {
  const db = openDb(':memory:');
  seed(db);
  app = createApp(db);
});

// Busca el id que la base le dio a la opción correcta (o a una incorrecta)
// de una pregunta de una máquina. index: 0 para la primera pregunta, 1 para la segunda...
async function optionIds(machineId, index = 0) {
  const res = await request(app).get(`/api/machines/${machineId}`);
  const correctText = data.find(m => m.id === machineId)
    .questions[index].options.find(o => o.correct).es;
  const options = res.body.questions[index].options;
  return {
    correct: options.find(o => o.es === correctText).id,
    wrong: options.find(o => o.es !== correctText).id,
  };
}

describe('GET /api/machines', () => {
  test('devuelve las 4 máquinas', async () => {
    const res = await request(app).get('/api/machines');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  test('filtra por mundo', async () => {
    const res = await request(app).get('/api/machines?world=mars');
    expect(res.status).toBe(200);
    expect(res.body.every(m => m.world === 'mars')).toBe(true);
    expect(res.body).toHaveLength(2);
  });

  test('rechaza un mundo que no existe', async () => {
    const res = await request(app).get('/api/machines?world=venus');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/machines/:id', () => {
  test('devuelve la historia y las 4 preguntas de una máquina', async () => {
    const res = await request(app).get('/api/machines/opportunity');
    expect(res.status).toBe(200);
    expect(res.body.name.es).toBe('Rover Opportunity');
    expect(res.body.scenes.length).toBeGreaterThan(0);
    expect(res.body.questions).toHaveLength(4);
    expect(res.body.questions.every(q => q.options.length === 3)).toBe(true);
  });

  test('todas las máquinas tienen 4 preguntas', async () => {
    for (const m of data) {
      const res = await request(app).get(`/api/machines/${m.id}`);
      expect(res.body.questions).toHaveLength(4);
    }
  });

  test('no envía cuál es la respuesta correcta', async () => {
    const res = await request(app).get('/api/machines/opportunity');
    expect(JSON.stringify(res.body)).not.toMatch(/correct/i);
  });

  test('devuelve 404 si la máquina no existe', async () => {
    const res = await request(app).get('/api/machines/no-existe');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/machines/:id/answer', () => {
  test('dice que la respuesta es correcta', async () => {
    const { correct } = await optionIds('ingenuity');
    const res = await request(app).post('/api/machines/ingenuity/answer').send({ optionId: correct });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ correct: true });
  });

  test('dice que la respuesta es incorrecta', async () => {
    const { wrong } = await optionIds('ingenuity');
    const res = await request(app).post('/api/machines/ingenuity/answer').send({ optionId: wrong });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ correct: false });
  });

  test('valida también la última pregunta de la máquina', async () => {
    const { correct } = await optionIds('ingenuity', 3);
    const res = await request(app).post('/api/machines/ingenuity/answer').send({ optionId: correct });
    expect(res.body).toEqual({ correct: true });
  });

  test('rechaza una opción de otra máquina', async () => {
    const { correct } = await optionIds('opportunity');
    const res = await request(app).post('/api/machines/ingenuity/answer').send({ optionId: correct });
    expect(res.status).toBe(400);
  });

  test('rechaza un pedido sin optionId', async () => {
    const res = await request(app).post('/api/machines/ingenuity/answer').send({});
    expect(res.status).toBe(400);
  });

  test('devuelve 404 si la máquina no existe', async () => {
    const res = await request(app).post('/api/machines/no-existe/answer').send({ optionId: 1 });
    expect(res.status).toBe(404);
  });
});
