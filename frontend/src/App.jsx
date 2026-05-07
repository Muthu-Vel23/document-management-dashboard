import React, { useState, useEffect, useCallback } from 'react'
import UploadZone from './components/UploadZone'
import DocumentTable from './components/DocumentTable'
import NotificationPanel from './components/NotificationPanel'
import Toast from './components/Toast'
import { useWebSocket } from './hooks/useWebSocket'

const API = 'http://localhost:3000'

export default function App() {
  const [files, setFiles] = useState([])
  const [filesLoading, setFilesLoading] = useState(true)
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((toast) => {
    setToasts(prev => [...prev, { id: Date.now(), ...toast }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/files`)
      const data = await res.json()
      setFiles(data)
    } catch {}
    setFilesLoading(false)
  }, [])

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/notifications`)
      const data = await res.json()
      setNotifications(data)
    } catch {}
  }, [])

  useEffect(() => {
    fetchFiles()
    fetchNotifications()
  }, [fetchFiles, fetchNotifications])

  // WebSocket handler
  useWebSocket(useCallback((data) => {
    if (data.type === 'BULK_UPLOAD_COMPLETE') {
      addToast({
        type: 'success',
        title: data.message,
        subtitle: new Date(data.timestamp).toLocaleTimeString()
      })
      fetchNotifications()
      fetchFiles()
    }
  }, [addToast, fetchNotifications, fetchFiles]))

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="min-h-screen" style={{ fontFamily: "'Livvic', sans-serif", background: '#f0f4ff' }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none">DocVault</h1>
              <p className="text-xs text-gray-400 leading-none mt-0.5">Document Management</p>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-700">{files.length} Documents</p>
              <p className="text-xs text-gray-400">{unreadCount} unread notifications</p>
            </div>

            {/* Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifs(v => !v)}
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-all
                  ${showNotifs ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <NotificationPanel
                  notifications={notifications}
                  onMarkRead={(id) => setNotifications(prev =>
                    prev.map(n => n.id === id ? { ...n, is_read: 1 } : n)
                  )}
                  onMarkAllRead={() => setNotifications(prev =>
                    prev.map(n => ({ ...n, is_read: 1 }))
                  )}
                  onClose={() => setShowNotifs(false)}
                />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Upload Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-5 bg-blue-600 rounded-full" />
            <h2 className="text-lg font-bold text-gray-800">Upload Documents</h2>
          </div>
          <UploadZone onUploadComplete={fetchFiles} />
        </section>

        {/* Documents Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-blue-600 rounded-full" />
              <h2 className="text-lg font-bold text-gray-800">Document Library</h2>
              {files.length > 0 && (
                <span className="text-xs bg-blue-100 text-blue-600 px-2.5 py-1 rounded-full font-semibold">
                  {files.length}
                </span>
              )}
            </div>
            {files.length > 0 && (
              <button
                onClick={fetchFiles}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1.5 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            )}
          </div>
          <DocumentTable files={files} loading={filesLoading} />
        </section>
      </main>

      {/* Toast container */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
