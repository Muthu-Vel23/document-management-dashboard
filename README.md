# DocVault — Document Management Dashboard

A full-stack document management dashboard with real-time upload progress, bulk upload notifications via WebSockets, and a persistent notification center.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | SQLite (better-sqlite3) |
| File Storage | Local disk (`/backend/uploads`) |
| Real-time | WebSockets (ws) |
| Font | Livvic (Google Fonts) |

## Features

- **Single & Bulk File Upload** — drag-and-drop or click to browse, PDF files
- **Per-file Progress Bars** — real `XMLHttpRequest` upload progress per file
- **Smart Bulk Notifications** — uploading >3 files triggers a background flow with WebSocket notification on completion
- **Notification Center** — persistent bell icon with unread badge, dropdown panel, mark read/all-read
- **Document Library** — table with name, size, type, upload date, and download button

## Setup

### 1. Backend

```bash
cd backend
npm install
node index.js
# Runs on http://localhost:3000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### 3. Open

Visit **http://localhost:5173** in your browser.

## Database Schema

```sql
CREATE TABLE files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  mimetype TEXT,
  path TEXT NOT NULL,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  is_read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/files` | Upload files (multipart) |
| GET | `/api/files` | List all files |
| GET | `/api/files/:id/download` | Download a file |
| GET | `/api/notifications` | List all notifications |
| PATCH | `/api/notifications/:id/read` | Mark one as read |
| PATCH | `/api/notifications/read-all` | Mark all as read |

## WebSocket Events

Connect to `ws://localhost:3000`. On bulk upload (>3 files) completion:

```json
{
  "type": "BULK_UPLOAD_COMPLETE",
  "message": "X files uploaded successfully",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```
