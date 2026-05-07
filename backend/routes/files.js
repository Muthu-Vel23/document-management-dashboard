const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { db } = require('../db');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } });

// POST /api/upload
router.post('/', upload.array('files', 50), (req, res) => {
  const files = req.files;
  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const insertFile = db.prepare(
    'INSERT INTO files (name, size, mimetype, path) VALUES (?, ?, ?, ?)'
  );

  const inserted = [];
  for (const file of files) {
    const result = insertFile.run(
      file.originalname,
      file.size,
      file.mimetype,
      file.filename
    );
    inserted.push({
      id: result.lastInsertRowid,
      name: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      uploaded_at: new Date().toISOString()
    });
  }

  // If bulk upload (>3 files), create a notification and broadcast via WS
  if (files.length > 3) {
    const msg = `${files.length} files uploaded successfully`;
    const notif = db.prepare(
      "INSERT INTO notifications (message, type) VALUES (?, 'success')"
    ).run(msg);

    const notification = {
      id: notif.lastInsertRowid,
      message: msg,
      type: 'success',
      is_read: 0,
      created_at: new Date().toISOString()
    };

    // Broadcast to all WebSocket clients
    if (req.app.locals.wss) {
      req.app.locals.wss.clients.forEach(client => {
        if (client.readyState === 1) {
          client.send(JSON.stringify({
            type: 'BULK_UPLOAD_COMPLETE',
            message: msg,
            timestamp: new Date().toISOString(),
            notification
          }));
        }
      });
    }
  }

  res.json({ success: true, files: inserted });
});

// GET /api/files
router.get('/', (req, res) => {
  const files = db.prepare('SELECT * FROM files ORDER BY uploaded_at DESC').all();
  res.json(files);
});

// GET /api/files/:id/download
router.get('/:id/download', (req, res) => {
  const file = db.prepare('SELECT * FROM files WHERE id = ?').get(req.params.id);
  if (!file) return res.status(404).json({ error: 'File not found' });
  const filePath = path.join(__dirname, '../uploads', file.path);
  res.download(filePath, file.name);
});

module.exports = router;
