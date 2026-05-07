const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');
const { initDb } = require('./db');

const filesRouter = require('./routes/files');
const notificationsRouter = require('./routes/notifications');

async function start() {
  await initDb();

  const app = express();
  const server = http.createServer(app);

  // WebSocket Server
  const wss = new WebSocketServer({ server });
  app.locals.wss = wss;

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    ws.on('close', () => console.log('WebSocket client disconnected'));
  });

  // Middleware
  app.use(cors({ origin: 'http://localhost:5173' }));
  app.use(express.json());

  // Routes
  app.use('/api/files', filesRouter);
  app.use('/api/notifications', notificationsRouter);

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch(console.error);
// DocVault Backend - Express + WebSocket + sql.js