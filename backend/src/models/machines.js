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
  const question = db.prepare(
    'SELECT id, text_es, text_en FROM questions WHERE machine_id = ?').get(id);
  // is_correct no se selecciona: la respuesta correcta nunca sale del servidor.
  const options = db.prepare(
    'SELECT id, text_es, text_en FROM options WHERE question_id = ? ORDER BY id').all(question.id);

  return {
    ...toMachine(row),
    scenes: scenes.map(s => ({ es: s.text_es, en: s.text_en })),
    question: {
      es: question.text_es,
      en: question.text_en,
      options: options.map(o => ({ id: o.id, es: o.text_es, en: o.text_en })),
    },
  };
}

// Devuelve null si la máquina no existe, 'invalid-option' si la opción
// no pertenece a la pregunta de esa máquina, o { correct } en otro caso.
function checkAnswer(db, machineId, optionId) {
  const question = db.prepare('SELECT id FROM questions WHERE machine_id = ?').get(machineId);
  if (!question) return null;

  const option = db.prepare(
    'SELECT is_correct FROM options WHERE id = ? AND question_id = ?').get(optionId, question.id);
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
