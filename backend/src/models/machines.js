function findAll(db, world) {
  const rows = world
    ? db.prepare('SELECT * FROM machines WHERE world = ? ORDER BY id').all(world)
    : db.prepare('SELECT * FROM machines ORDER BY id').all();
  return rows.map(toMachine);
}

function findById(db, id) {
  const row = db.prepare('SELECT * FROM machines WHERE id = ?').get(id);
  if (!row) return null;

  const scenes = db.prepare(
    'SELECT text_es, text_en FROM story_scenes WHERE machine_id = ? ORDER BY position').all(id);
  const questionRows = db.prepare(
    'SELECT id, text_es, text_en FROM questions WHERE machine_id = ? ORDER BY position').all(id);
  // is_correct no se selecciona: la respuesta correcta nunca sale del servidor.
  const selectOptions = db.prepare(
    'SELECT id, text_es, text_en FROM options WHERE question_id = ? ORDER BY id');

  const questions = questionRows.map(q => ({
    id: q.id,
    es: q.text_es,
    en: q.text_en,
    options: selectOptions.all(q.id).map(o => ({ id: o.id, es: o.text_es, en: o.text_en })),
  }));

  return {
    ...toMachine(row),
    scenes: scenes.map(s => ({ es: s.text_es, en: s.text_en })),
    questions,
    // Temporal: la primera pregunta, para que el frontend actual siga funcionando
    // hasta que use "questions". Sacarlo cuando el frontend esté actualizado.
    question: questions[0],
  };
}

// Devuelve null si la máquina no existe, 'invalid-option' si la opción
// no pertenece a ninguna pregunta de esa máquina, o { correct } en otro caso.
function checkAnswer(db, machineId, optionId) {
  const machine = db.prepare('SELECT id FROM machines WHERE id = ?').get(machineId);
  if (!machine) return null;

  const option = db.prepare(`
    SELECT o.is_correct
    FROM options o
    JOIN questions q ON q.id = o.question_id
    WHERE o.id = ? AND q.machine_id = ?`).get(optionId, machineId);
  if (!option) return 'invalid-option';

  return { correct: option.is_correct === 1 };
}

function toMachine(row) {
  return {
    id: row.id,
    world: row.world,
    name: { es: row.name_es, en: row.name_en },
    icon: row.icon,
    lat: row.lat,
    lng: row.lng,
    photo: { url: row.photo_url, credit: row.photo_credit },
    sourceUrl: row.source_url,
  };
}

module.exports = { findAll, findById, checkAnswer };
