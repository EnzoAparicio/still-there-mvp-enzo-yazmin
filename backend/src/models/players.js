const { computeScore } = require('./score');

// De 3 a 20 caracteres: letras (incluidas tildes y ñ), números y guion bajo.
const NICKNAME_PATTERN = /^[\p{L}\p{N}_]{3,20}$/u;

function isValidNickname(nickname) {
  return typeof nickname === 'string' && NICKNAME_PATTERN.test(nickname);
}

function findByNickname(db, nickname) {
  return db.prepare('SELECT id, nickname FROM players WHERE nickname = ?').get(nickname) || null;
}

// Devuelve { player, created }. Si el apodo ya existe, devuelve ese jugador.
function findOrCreate(db, nickname) {
  const result = db.prepare('INSERT OR IGNORE INTO players (nickname) VALUES (?)').run(nickname);
  return { player: findByNickname(db, nickname), created: result.changes === 1 };
}

// Guarda el intento solo si es el primero del jugador en esa pregunta.
function recordFirstAnswer(db, playerId, questionId, correct) {
  db.prepare('INSERT OR IGNORE INTO first_answers (player_id, question_id, correct) VALUES (?, ?, ?)')
    .run(playerId, questionId, correct ? 1 : 0);
}

// Cuántas preguntas tiene cada máquina y de qué mundo es.
function catalog(db) {
  return db.prepare(`
    SELECT m.id AS machineId, m.world, COUNT(q.id) AS total
    FROM machines m
    JOIN questions q ON q.machine_id = m.id
    GROUP BY m.id`).all();
}

// Respuestas de los jugadores agrupadas por jugador y máquina.
function statsByPlayer(db, playerId) {
  const rows = db.prepare(`
    SELECT p.id AS playerId, p.nickname, q.machine_id AS machineId,
           COUNT(*) AS answered, SUM(fa.correct) AS correct, MAX(fa.answered_at) AS lastAnswer
    FROM first_answers fa
    JOIN players p ON p.id = fa.player_id
    JOIN questions q ON q.id = fa.question_id
    ${playerId ? 'WHERE p.id = ?' : ''}
    GROUP BY p.id, q.machine_id`).all(...(playerId ? [playerId] : []));

  const players = new Map();
  for (const r of rows) {
    if (!players.has(r.playerId)) {
      players.set(r.playerId, { nickname: r.nickname, stats: [], lastAnswer: r.lastAnswer });
    }
    const p = players.get(r.playerId);
    p.stats.push({ machineId: r.machineId, answered: r.answered, correct: r.correct });
    if (r.lastAnswer > p.lastAnswer) p.lastAnswer = r.lastAnswer;
  }
  return [...players.values()];
}

function progress(db, nickname) {
  const player = findByNickname(db, nickname);
  if (!player) return null;

  const [data] = statsByPlayer(db, player.id);
  const score = computeScore(catalog(db), data ? data.stats : []);
  return {
    nickname: player.nickname,
    points: score.points,
    correctFirstTry: score.correctFirstTry,
    perfect: score.perfect,
    completed: score.completed,
    completedWorlds: score.completedWorlds,
  };
}

// Los mejores jugadores. Con el mismo puntaje, gana el que llegó primero.
function ranking(db, limit = 10) {
  const cat = catalog(db);
  return statsByPlayer(db)
    .map(p => ({ nickname: p.nickname, points: computeScore(cat, p.stats).points, lastAnswer: p.lastAnswer }))
    .sort((a, b) => b.points - a.points || a.lastAnswer.localeCompare(b.lastAnswer))
    .slice(0, limit)
    .map((p, i) => ({ position: i + 1, nickname: p.nickname, points: p.points }));
}

module.exports = { isValidNickname, findByNickname, findOrCreate, recordFirstAnswer, progress, ranking };
