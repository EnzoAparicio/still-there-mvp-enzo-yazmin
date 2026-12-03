const path = require('path');
const express = require('express');
const { machinesRouter } = require('./routes/machines');
const { playersRouter, rankingRouter } = require('./routes/players');

function createApp(db) {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/machines', machinesRouter(db));
  app.use('/api/players', playersRouter(db));
  app.use('/api/ranking', rankingRouter(db));

  return app;
}

module.exports = { createApp };