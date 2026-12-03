const { computeScore } = require('../src/models/score');

// Catálogo chico de ejemplo: 2 mundos, 3 máquinas, 4 preguntas cada una.
const catalog = [
  { machineId: 'a', world: 'moon', total: 4 },
  { machineId: 'b', world: 'moon', total: 4 },
  { machineId: 'c', world: 'mars', total: 4 },
];

describe('computeScore', () => {
  test('sin respuestas, 0 puntos', () => {
    expect(computeScore(catalog, []).points).toBe(0);
  });

  test('100 puntos por cada acierto al primer intento', () => {
    const score = computeScore(catalog, [{ machineId: 'a', answered: 2, correct: 2 }]);
    expect(score.points).toBe(200);
    expect(score.completed).toEqual([]);
  });

  test('máquina perfecta: 4 aciertos de 4 suman 50 extra', () => {
    const score = computeScore(catalog, [{ machineId: 'a', answered: 4, correct: 4 }]);
    expect(score.points).toBe(400 + 50);
    expect(score.perfect).toEqual(['a']);
    expect(score.completed).toEqual(['a']);
  });

  test('máquina respondida completa pero con errores: sin bonus de perfecta', () => {
    const score = computeScore(catalog, [{ machineId: 'a', answered: 4, correct: 3 }]);
    expect(score.points).toBe(300);
    expect(score.perfect).toEqual([]);
    expect(score.completed).toEqual(['a']);
  });

  test('mundo completo: todas sus máquinas respondidas suman 100 extra', () => {
    const score = computeScore(catalog, [
      { machineId: 'a', answered: 4, correct: 3 },
      { machineId: 'b', answered: 4, correct: 2 },
    ]);
    expect(score.completedWorlds).toEqual(['moon']);
    expect(score.points).toBe(500 + 100);
  });

  test('puntaje máximo con las 3 máquinas perfectas y los 2 mundos', () => {
    const all = catalog.map(m => ({ machineId: m.machineId, answered: 4, correct: 4 }));
    expect(computeScore(catalog, all).points).toBe(12 * 100 + 3 * 50 + 2 * 100);
  });
});
