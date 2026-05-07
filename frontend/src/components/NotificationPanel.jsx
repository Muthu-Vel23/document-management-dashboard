import React, { useRef, useEffect } from 'react'

const API = 'http://localhost:3000'

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const TYPE_STYLE = {
  success: { dot: 'bg-green-400', bg: 'hover:bg-green-50' },
  error:   { dot: 'bg-red-400',   bg: 'hover:bg-red-50' },
  info:    { dot: 'bg-blue-400',  bg: 'hover:bg-blue-50' }
}

export default function NotificationPanel({ notifications, onMarkRead, onMarkAllRead, onClose }) {
  const panelRef = useRef()
  const unread = notifications.filter(n => !n.is_read).length

  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose?.()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const handleMarkRead = async (id) => {
    await fetch(`${API}/api/notifications/${id}/read`, { method: 'PATCH' })
    onMarkRead(id)
  }

  const handleMarkAllRead = async () => {
    await fetch(`${API}/api/notifications/read-all`, { method: 'PATCH' })
    onMarkAllRead()
  }

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 fade-in"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-800">Notifications</span>
          {unread > 0 && (
            <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-semibold">
              {unread}
            </span>
          )}
        </div>
        {unread > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
        {notifications.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <p className="text-sm text-gray-400 font-medium">All caught up!</p>
          </div>
        ) : (
          notifications.map(n => {
            const style = TYPE_STYLE[n.type] || TYPE_STYLE.info
            return (
              <div
                key={n.id}
                className={`flex items-start gap-3 px-5 py-4 cursor-pointer transition-colors ${style.bg} ${n.is_read ? 'opacity-60' : ''}`}
                onClick={() => !n.is_read && handleMarkRead(n.id)}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${style.dot} ${n.is_read ? 'opacity-40' : ''}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${n.is_read ? 'text-gray-500' : 'text-gray-800 font-medium'}`}>
                    {n.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.created_at)}</p>
                </div>
                {!n.is_read && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
