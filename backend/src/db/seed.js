const { openDb, createTables } = require('./db');
const machines = require('../../data/machines.json');

function seed(db) {
  const load = db.transaction(() => {
    // Las tablas de contenido se borran y se vuelven a crear, así siempre
    // tienen la estructura de schema.sql aunque la base sea de una versión anterior.
    // Las respuestas de los jugadores apuntan a preguntas que se vuelven a crear
    // con otros id, así que también se borran: el seed reinicia los puntajes.
    // Los jugadores (players) se conservan.
    db.exec(`
      DROP TABLE IF EXISTS first_answers;
      DROP TABLE IF EXISTS options;
      DROP TABLE IF EXISTS questions;
      DROP TABLE IF EXISTS story_scenes;
      DROP TABLE IF EXISTS machines;`);
    createTables(db);

    const insertMachine = db.prepare(`
      INSERT INTO machines (id, world, name_es, name_en, icon, lat, lng, photo_url, photo_credit, source_url)
      VALUES (@id, @world, @name_es, @name_en, @icon, @lat, @lng, @photo_url, @photo_credit, @source_url)`);
    const insertScene = db.prepare(
      'INSERT INTO story_scenes (machine_id, position, text_es, text_en) VALUES (?, ?, ?, ?)');
    const insertQuestion = db.prepare(
      'INSERT INTO questions (machine_id, position, text_es, text_en) VALUES (?, ?, ?, ?)');
    const insertOption = db.prepare(
      'INSERT INTO options (question_id, text_es, text_en, is_correct) VALUES (?, ?, ?, ?)');

    for (const m of machines) {
      insertMachine.run(m);
      m.scenes.forEach((scene, i) => insertScene.run(m.id, i + 1, scene.es, scene.en));
      m.questions.forEach((question, i) => {
        const result = insertQuestion.run(m.id, i + 1, question.es, question.en);
        for (const option of question.options) {
          insertOption.run(result.lastInsertRowid, option.es, option.en, option.correct ? 1 : 0);
        }
      });
    }
  });

  load();
}

module.exports = { seed };

if (require.main === module) {
  const db = openDb();
  seed(db);
  console.log(`Cargadas ${machines.length} máquinas`);
}
