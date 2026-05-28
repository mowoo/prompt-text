'use client'

import { useState, useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { deleteShot, updateShotTitle } from '@/app/actions/shots'

interface Shot {
  id: string
  title: string
  order_index: number
  project_id: string
}

interface Props {
  shot: Shot
  index: number
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}

export default function ShotCard({ shot, index, onDelete, onRename }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(shot.title)
  const [deleting, setDeleting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: shot.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  async function handleRename() {
    if (!title.trim() || title === shot.title) {
      setTitle(shot.title)
      setEditing(false)
      return
    }
    onRename(shot.id, title)
    await updateShotTitle(shot.id, title, shot.project_id)
    setEditing(false)
  }

  async function handleDelete() {
    setDeleting(true)
    await deleteShot(shot.id, shot.project_id)
    onDelete(shot.id)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex items-center gap-3 bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl px-4 py-3 transition-colors"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
        title="拖曳排序"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8-16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>
        </svg>
      </button>

      {/* Index badge */}
      <span className="text-xs text-gray-600 font-mono w-6 flex-shrink-0 text-center">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            ref={inputRef}
            autoFocus
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={e => {
              if (e.key === 'Enter') handleRename()
              if (e.key === 'Escape') { setTitle(shot.title); setEditing(false) }
            }}
            className="w-full bg-gray-800 text-white text-sm rounded px-2 py-0.5 border border-blue-500 focus:outline-none"
          />
        ) : (
          <a
            href={`/projects/${shot.project_id}/shots/${shot.id}`}
            onDoubleClick={e => { e.preventDefault(); setEditing(true) }}
            className="text-sm text-gray-200 text-left w-full truncate hover:text-white transition-colors block"
            title="點擊進入編輯 / 雙擊重新命名"
          >
            {title}
          </a>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={() => setEditing(true)}
          className="text-gray-500 hover:text-gray-300 p-1 rounded transition-colors"
          title="重新命名"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-gray-500 hover:text-red-400 p-1 rounded transition-colors disabled:opacity-50"
          title="刪除鏡頭"
        >
          {deleting ? (
            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}
