'use client'

import { useState } from 'react'
import { MODEL_PROFILES, type ModelProfileKey } from '@/lib/model-profiles'

const PROFILE_BADGE_COLOR: Record<string, string> = {
  'qwen-image': 'bg-emerald-900/70 text-emerald-300 border border-emerald-700/50',
  'flux':       'bg-violet-900/70 text-violet-300 border border-violet-700/50',
  'ltx-video':  'bg-blue-900/70 text-blue-300 border border-blue-700/50',
  'wan-video':  'bg-cyan-900/70 text-cyan-300 border border-cyan-700/50',
  'hunyuan':    'bg-rose-900/70 text-rose-300 border border-rose-700/50',
  'seedance':   'bg-orange-900/70 text-orange-300 border border-orange-700/50',
  'happyhorse': 'bg-amber-900/70 text-amber-300 border border-amber-700/50',
  'veo3':       'bg-sky-900/70 text-sky-300 border border-sky-700/50',
  'general':    'bg-gray-700/70 text-gray-300 border border-gray-600/50',
}

interface Snapshot {
  id: string
  content_zh: string | null
  content_en: string
  model_profile: string
  snapshot_label: string | null
  created_at: string
}

interface Props {
  snapshots: Snapshot[]
  onRestore: (snap: Snapshot) => void
  onDelete: (id: string) => void
}

export default function SnapshotPanel({ snapshots, onRestore, onDelete }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(id: string) {
    setDeleting(id)
    await onDelete(id)
    setDeleting(null)
  }

  return (
    <aside className="w-64 flex-shrink-0 border-l border-gray-800 bg-gray-900/50 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-800">
        <h3 className="text-sm font-medium text-gray-300">版本快照</h3>
        <p className="text-xs text-gray-600 mt-0.5">點「還原」載入該版本</p>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {snapshots.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-gray-600">尚無快照</p>
            <p className="text-xs text-gray-700 mt-1">在編輯器下方點「儲存快照」</p>
          </div>
        )}

        {snapshots.map(snap => {
          const profile = MODEL_PROFILES[snap.model_profile as ModelProfileKey]
          const date = new Date(snap.created_at)
          const isExpanded = expanded === snap.id

          return (
            <div key={snap.id} className="mx-2 mb-1.5 bg-gray-800/60 border border-gray-700/50 rounded-lg overflow-hidden">
              {/* Header */}
              <button
                onClick={() => setExpanded(isExpanded ? null : snap.id)}
                className="w-full px-3 py-2.5 text-left hover:bg-gray-700/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-200 truncate">
                      {snap.snapshot_label ?? '未命名快照'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {date.toLocaleDateString('zh-TW')} {date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded flex-shrink-0 ${PROFILE_BADGE_COLOR[snap.model_profile] ?? PROFILE_BADGE_COLOR['general']}`}>
                    {profile?.label.split(' ')[0] ?? snap.model_profile}
                  </span>
                </div>
              </button>

              {/* Expanded preview */}
              {isExpanded && (
                <div className="px-3 pb-3 space-y-2 border-t border-gray-700/50 pt-2">
                  <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed font-mono">
                    {snap.content_en}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => onRestore(snap)}
                      className="flex-1 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded py-1 transition-colors"
                    >
                      還原
                    </button>
                    <button
                      onClick={() => navigator.clipboard.writeText(snap.content_en)}
                      className="text-xs bg-gray-700 hover:bg-gray-600 text-white rounded py-1 px-2 transition-colors"
                      title="複製"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(snap.id)}
                      disabled={deleting === snap.id}
                      className="text-xs bg-gray-700 hover:bg-red-500/20 hover:text-red-400 text-gray-500 rounded py-1 px-2 transition-colors disabled:opacity-50"
                      title="刪除"
                    >
                      {deleting === snap.id ? (
                        <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
