import React, { useState, useRef, useCallback } from 'react'
import FileProgressItem from './FileProgressItem'

const API = 'http://localhost:3000'

export default function UploadZone({ onUploadComplete }) {
  const [fileItems, setFileItems] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [bulkBanner, setBulkBanner] = useState(null)
  const [collapsed, setCollapsed] = useState(false)
  const inputRef = useRef()

  const updateFile = useCallback((id, patch) => {
    setFileItems(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f))
  }, [])

  const uploadFile = useCallback((fileItem) => {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest()
      const formData = new FormData()
      formData.append('files', fileItem.file)

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          const pct = Math.round((e.loaded / e.total) * 100)
          updateFile(fileItem.id, { progress: pct, status: 'uploading' })
        }
      }

      xhr.onload = () => {
        if (xhr.status === 200) {
          updateFile(fileItem.id, { progress: 100, status: 'complete' })
          resolve({ success: true })
        } else {
          updateFile(fileItem.id, { status: 'failed', progress: 0 })
          resolve({ success: false })
        }
      }

      xhr.onerror = () => {
        updateFile(fileItem.id, { status: 'failed', progress: 0 })
        resolve({ success: false })
      }

      xhr.open('POST', `${API}/api/files`)
      xhr.send(formData)
    })
  }, [updateFile])

  const handleFiles = useCallback(async (files) => {
    const newItems = Array.from(files).map((file, i) => ({
      id: Date.now() + i,
      file,
      name: file.name,
      size: file.size,
      status: 'pending',
      progress: 0
    }))

    setFileItems(prev => [...newItems, ...prev])

    const isBulk = newItems.length > 3

    if (isBulk) {
      setBulkBanner(`Upload in progress — processing ${newItems.length} files in background.`)
      setCollapsed(false)
    }

    // Upload all in parallel
    await Promise.all(newItems.map(item => uploadFile(item)))

    // Refresh documents list
    onUploadComplete?.()

    if (isBulk) {
      setBulkBanner(null)
    }
  }, [uploadFile, onUploadComplete])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files.length) handleFiles(files)
  }, [handleFiles])

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const onDragLeave = () => setIsDragging(false)
  const onChange = (e) => { if (e.target.files.length) handleFiles(e.target.files) }

  return (
    <div className="space-y-4">
      {/* Bulk Banner */}
      {bulkBanner && (
        <div className="flex items-center gap-3 bg-blue-600 text-white px-5 py-3.5 rounded-xl shadow-lg fade-in">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <span className="text-sm font-medium">{bulkBanner}</span>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer
          transition-all duration-200 select-none
          ${isDragging
            ? 'border-blue-500 bg-blue-50 scale-[1.01]'
            : 'border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/50'}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={onChange}
        />

        <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-colors
          ${isDragging ? 'bg-blue-100' : 'bg-blue-50'}`}>
          <svg className={`w-8 h-8 transition-colors ${isDragging ? 'text-blue-600' : 'text-blue-400'}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <p className="text-lg font-semibold text-gray-700">
          {isDragging ? 'Release to upload' : 'Drop files here or click to browse'}
        </p>
        <p className="text-sm text-gray-400 mt-1">PDF files · Up to 20 MB per file</p>

        <div className="flex items-center justify-center gap-3 mt-5">
          <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-full">Single file</span>
          <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-full">Bulk upload</span>
          <span className="text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full font-medium">
            Try 4+ files to trigger notifications
          </span>
        </div>
      </div>

      {/* File Progress List */}
      {fileItems.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div
            className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setCollapsed(c => !c)}
          >
            <span className="text-sm font-semibold text-gray-700">
              Upload Queue · {fileItems.length} file{fileItems.length !== 1 ? 's' : ''}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">
                {fileItems.filter(f => f.status === 'complete').length} complete
              </span>
              <svg
                className={`w-4 h-4 text-gray-400 transition-transform ${collapsed ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {!collapsed && (
            <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
              {fileItems.map(f => <FileProgressItem key={f.id} file={f} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
