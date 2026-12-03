// Cálculo del puntaje. No usa la base de datos ni HTTP: recibe datos y devuelve
// el resultado, así se puede probar por separado.

const POINTS_PER_CORRECT = 100; // cada pregunta acertada al primer intento
const PERFECT_MACHINE_BONUS = 50; // las 4 preguntas de una máquina, al primer intento
const COMPLETE_WORLD_BONUS = 100; // respondió todas las preguntas de un mundo

// catalog: [{ machineId, world, total }]  total = preguntas de esa máquina
// stats:   [{ machineId, answered, correct }]  respuestas del jugador por máquina
function computeScore(catalog, stats) {
  const byMachine = new Map(stats.map(s => [s.machineId, s]));

  let correctFirstTry = 0;
  const perfect = [];
  const completed = [];

  for (const m of catalog) {
    const s = byMachine.get(m.machineId);
    if (!s) continue;
    correctFirstTry += s.correct;
    if (s.answered === m.total) completed.push(m.machineId);
    if (s.correct === m.total) perfect.push(m.machineId);
  }

  const worlds = [...new Set(catalog.map(m => m.world))];
  const completedWorlds = worlds.filter(world =>
    catalog.filter(m => m.world === world).every(m => completed.includes(m.machineId)));

  const points =
    correctFirstTry * POINTS_PER_CORRECT +
    perfect.length * PERFECT_MACHINE_BONUS +
    completedWorlds.length * COMPLETE_WORLD_BONUS;

  return { points, correctFirstTry, perfect, completed, completedWorlds };
}

module.exports = { computeScore, POINTS_PER_CORRECT, PERFECT_MACHINE_BONUS, COMPLETE_WORLD_BONUS };
