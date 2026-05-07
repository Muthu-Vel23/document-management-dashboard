import React, { useEffect } from 'react'

export default function Toast({ toasts, onRemove }) {
  return (
    <div className="fixed top-5 right-5 z-50 space-y-2">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const t = setTimeout(() => onRemove(toast.id), 5000)
    return () => clearTimeout(t)
  }, [toast.id, onRemove])

  const isSuccess = toast.type === 'success'

  return (
    <div className={`
      flex items-start gap-3 px-4 py-3.5 rounded-xl shadow-xl max-w-sm toast-enter
      ${isSuccess ? 'bg-green-600' : 'bg-blue-600'} text-white
    `}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5
        ${isSuccess ? 'bg-green-500' : 'bg-blue-500'}`}>
        {isSuccess ? (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5" />
          </svg>
        )}
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.subtitle && <p className="text-xs text-white/80 mt-0.5">{toast.subtitle}</p>}
      </div>
      <button onClick={() => onRemove(toast.id)} className="text-white/60 hover:text-white transition-colors mt-0.5">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}
