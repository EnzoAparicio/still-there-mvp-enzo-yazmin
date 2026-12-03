const express = require('express');
const players = require('../models/players');

function playersRouter(db) {
  const router = express.Router();

  // Crea el jugador, o devuelve el que ya existe con ese apodo.
  router.post('/', (req, res) => {
    const { nickname } = req.body || {};
    if (!players.isValidNickname(nickname)) {
      return res.status(400).json({
        error: 'El apodo tiene que tener entre 3 y 20 caracteres: letras, números o guion bajo',
      });
    }
    const { player, created } = players.findOrCreate(db, nickname);
    res.status(created ? 201 : 200).json(player);
  });

  router.get('/:nickname/progress', (req, res) => {
    const result = players.progress(db, req.params.nickname);
    if (!result) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    res.json(result);
  });

  return router;
}

function rankingRouter(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(players.ranking(db));
  });

  return router;
}

module.exports = { playersRouter, rankingRouter };
