const express = require('express');
const { db } = require('../db');

const router = express.Router();

// GET /api/notifications
router.get('/', (req, res) => {
  const notifications = db.prepare(
    'SELECT * FROM notifications ORDER BY created_at DESC'
  ).all();
  res.json(notifications);
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// PATCH /api/notifications/read-all
router.patch('/read-all', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.json({ success: true });
});

module.exports = router;
