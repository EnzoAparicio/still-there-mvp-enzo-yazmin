const express = require('express');
const machines = require('../models/machines');
const players = require('../models/players');

const WORLDS = ['moon', 'mars'];

function machinesRouter(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const { world } = req.query;
    if (world && !WORLDS.includes(world)) {
      return res.status(400).json({ error: "world tiene que ser 'moon' o 'mars'" });
    }
    res.json(machines.findAll(db, world));
  });

  router.get('/:id', (req, res) => {
    const machine = machines.findById(db, req.params.id);
    if (!machine) {
      return res.status(404).json({ error: 'Máquina no encontrada' });
    }
    res.json(machine);
  });

  router.post('/:id/answer', (req, res) => {
    const { optionId, nickname } = req.body || {};
    if (!Number.isInteger(optionId)) {
      return res.status(400).json({ error: 'optionId tiene que ser un número entero' });
    }
    if (nickname !== undefined && !players.isValidNickname(nickname)) {
      return res.status(400).json({ error: 'Apodo inválido' });
    }

    const result = machines.checkAnswer(db, req.params.id, optionId);
    if (result === null) {
      return res.status(404).json({ error: 'Máquina no encontrada' });
    }
    if (result === 'invalid-option') {
      return res.status(400).json({ error: 'La opción no pertenece a la pregunta de esta máquina' });
    }

    // Si vino el apodo, se guarda el intento (solo cuenta el primero de cada pregunta).
    if (nickname !== undefined) {
      const player = players.findByNickname(db, nickname);
      if (!player) {
        return res.status(404).json({ error: 'Jugador no encontrado' });
      }
      players.recordFirstAnswer(db, player.id, result.questionId, result.correct);
    }

    res.json({ correct: result.correct });
  });

  return router;
}

module.exports = { machinesRouter };
