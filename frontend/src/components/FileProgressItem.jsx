import React from 'react'

const STATUS_CONFIG = {
  pending:   { label: 'Pending',    bg: 'bg-gray-100',   text: 'text-gray-500',  bar: 'bg-gray-300' },
  uploading: { label: 'Uploading',  bg: 'bg-blue-50',    text: 'text-blue-600',  bar: 'bg-blue-500' },
  complete:  { label: 'Complete',   bg: 'bg-green-50',   text: 'text-green-600', bar: 'bg-green-500' },
  failed:    { label: 'Failed',     bg: 'bg-red-50',     text: 'text-red-500',   bar: 'bg-red-400' }
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FileProgressItem({ file }) {
  const config = STATUS_CONFIG[file.status] || STATUS_CONFIG.pending
  const progress = file.progress || 0

  return (
    <div className={`rounded-xl p-4 border border-gray-100 ${config.bg} transition-all duration-300`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3 min-w-0">
          {/* File icon */}
          <div className="w-9 h-9 rounded-lg bg-white shadow-sm flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate max-w-[180px]">{file.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatSize(file.size)} · PDF</p>
          </div>
        </div>

        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${config.text} bg-white shadow-sm`}>
          {config.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-2">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>{file.status === 'uploading' ? 'Uploading...' : file.status === 'complete' ? 'Done' : ''}</span>
          <span className="font-medium">{progress}%</span>
        </div>
        <div className="w-full bg-white rounded-full h-1.5 overflow-hidden shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-300 ease-out ${config.bar} ${file.status === 'uploading' ? 'progress-bar-animated' : ''}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}
