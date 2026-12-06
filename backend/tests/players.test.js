const request = require('supertest');
const { openDb } = require('../src/db/db');
const { seed } = require('../src/db/seed');
const { createApp } = require('../src/app');
const data = require('../data/machines.json');

// Cada test arranca con una base nueva en memoria, para que los jugadores
// y los puntajes de un test no afecten a otro.
let app;
beforeEach(() => {
  const db = openDb(':memory:');
  seed(db);
  app = createApp(db);
});

// Responde las 4 preguntas de una máquina. aciertos: cuántas responde bien
// (las primeras), el resto las responde mal.
async function answerMachine(nickname, machineId, aciertos = 4) {
  const res = await request(app).get(`/api/machines/${machineId}`);
  const questions = data.find(m => m.id === machineId).questions;
  for (let i = 0; i < res.body.questions.length; i++) {
    const correctText = questions[i].options.find(o => o.correct).es;
    const option = res.body.questions[i].options.find(o =>
      i < aciertos ? o.es === correctText : o.es !== correctText);
    await request(app).post(`/api/machines/${machineId}/answer`).send({ optionId: option.id, nickname });
  }
}

describe('POST /api/players', () => {
  test('crea un jugador nuevo (201)', async () => {
    const res = await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    expect(res.status).toBe(201);
    expect(res.body.nickname).toBe('astro_juli');
  });

  test('si el apodo ya existe, devuelve el mismo jugador (200), sin importar mayúsculas', async () => {
    const first = await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    const again = await request(app).post('/api/players').send({ nickname: 'ASTRO_JULI' });
    expect(again.status).toBe(200);
    expect(again.body.id).toBe(first.body.id);
  });

  test('acepta tildes y ñ', async () => {
    const res = await request(app).post('/api/players').send({ nickname: 'Ñandú_Lunar' });
    expect(res.status).toBe(201);
  });

  test.each([
    ['muy corto', 'ab'],
    ['muy largo', 'a'.repeat(21)],
    ['con espacios', 'astro juli'],
    ['con símbolos', 'astro!'],
    ['vacío', ''],
    ['sin apodo', undefined],
  ])('rechaza un apodo %s (400)', async (_, nickname) => {
    const res = await request(app).post('/api/players').send({ nickname });
    expect(res.status).toBe(400);
  });
});

describe('Respuestas con apodo y progreso', () => {
  test('el progreso de un jugador nuevo es 0', async () => {
    await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    const res = await request(app).get('/api/players/astro_juli/progress');
    expect(res.status).toBe(200);
    expect(res.body.points).toBe(0);
    expect(res.body.completed).toEqual([]);
  });

  test('una máquina perfecta da 450 puntos y queda completada', async () => {
    await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    await answerMachine('astro_juli', 'opportunity', 4);
    const res = await request(app).get('/api/players/astro_juli/progress');
    expect(res.body.points).toBe(450);
    expect(res.body.perfect).toEqual(['opportunity']);
    expect(res.body.completed).toEqual(['opportunity']);
  });

  test('solo cuenta el primer intento: responder bien después no suma', async () => {
    await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    await answerMachine('astro_juli', 'opportunity', 0);
    await answerMachine('astro_juli', 'opportunity', 4);
    const res = await request(app).get('/api/players/astro_juli/progress');
    expect(res.body.points).toBe(0);
    expect(res.body.completed).toEqual(['opportunity']);
  });

  test('completar las 2 máquinas de Marte da el bonus del mundo', async () => {
    await request(app).post('/api/players').send({ nickname: 'astro_juli' });
    await answerMachine('astro_juli', 'opportunity', 4);
    await answerMachine('astro_juli', 'ingenuity', 3);
    const res = await request(app).get('/api/players/astro_juli/progress');
    expect(res.body.completedWorlds).toEqual(['mars']);
    expect(res.body.points).toBe(700 + 50 + 100);
  });

  test('responder sin apodo funciona igual y no guarda nada', async () => {
    const machine = await request(app).get('/api/machines/opportunity');
    const res = await request(app).post('/api/machines/opportunity/answer')
      .send({ optionId: machine.body.questions[0].options[0].id });
    expect(res.status).toBe(200);
    expect((await request(app).get('/api/ranking')).body).toEqual([]);
  });

  test('responder con un apodo que no existe da 404', async () => {
    const machine = await request(app).get('/api/machines/opportunity');
    const res = await request(app).post('/api/machines/opportunity/answer')
      .send({ optionId: machine.body.questions[0].options[0].id, nickname: 'nadie_aun' });
    expect(res.status).toBe(404);
  });

  test('el progreso de un apodo que no existe da 404', async () => {
    const res = await request(app).get('/api/players/nadie_aun/progress');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/ranking', () => {
  test('ordena de mayor a menor puntaje', async () => {
    for (const nickname of ['luna_1', 'marte_2']) {
      await request(app).post('/api/players').send({ nickname });
    }
    await answerMachine('luna_1', 'apollo11-lrrr', 2);
    await answerMachine('marte_2', 'ingenuity', 4);

    const res = await request(app).get('/api/ranking');
    expect(res.body).toEqual([
      { position: 1, nickname: 'marte_2', points: 450 },
      { position: 2, nickname: 'luna_1', points: 200 },
    ]);
  });

  test('con el mismo puntaje, gana el que llegó primero', async () => {
    for (const nickname of ['primero', 'segundo']) {
      await request(app).post('/api/players').send({ nickname });
    }
    await answerMachine('primero', 'opportunity', 4);
    await answerMachine('segundo', 'opportunity', 4);

    const res = await request(app).get('/api/ranking');
    expect(res.body.map(p => p.nickname)).toEqual(['primero', 'segundo']);
  });
});
