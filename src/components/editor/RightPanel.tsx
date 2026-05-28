'use client'

import { useState } from 'react'
import SnapshotPanel from './SnapshotPanel'
import TagLibraryPanel from './TagLibraryPanel'

interface Snapshot {
  id: string
  content_zh: string | null
  content_en: string
  model_profile: string
  snapshot_label: string | null
  created_at: string
}

interface Tag {
  id: string
  category: string
  sub_category: string | null
  label: string
  content: string
  model_compat: string[]
  is_system: boolean
}

interface Props {
  snapshots: Snapshot[]
  tags: Tag[]
  modelProfile: string
  onRestore: (snap: Snapshot) => void
  onDeleteSnapshot: (id: string) => void
  onInsertTag: (content: string) => void
}

export default function RightPanel({
  snapshots, tags, modelProfile,
  onRestore, onDeleteSnapshot, onInsertTag,
}: Props) {
  const [tab, setTab] = useState<'snapshots' | 'tags'>('tags')

  return (
    <aside className="w-60 flex-shrink-0 border-l-2 border-ink-600 bg-ink-950 flex flex-col overflow-hidden font-ui">
      {/* Tabs */}
      <div className="flex border-b-2 border-ink-600">
        {(['tags', 'snapshots'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-[10px] font-medium tracking-widest uppercase transition-all ${
              tab === t
                ? 'text-accent border-b-2 border-accent bg-accent-dim'
                : 'text-ink-400 hover:text-ink-100 hover:bg-ink-800'
            }`}
          >
            {t === 'tags' ? (
              <span className="flex items-center justify-center gap-1.5">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                標籤庫
              </span>
            ) : (
              <span className="flex items-center justify-center gap-1.5">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                快照 {snapshots.length > 0 && <span className={`px-1.5 py-0.5 text-[9px] ${tab === 'snapshots' ? 'bg-accent text-black' : 'bg-ink-700 text-ink-300'}`}>{snapshots.length}</span>}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden flex flex-col font-ui">
        {tab === 'snapshots' ? (
          <SnapshotPanel
            snapshots={snapshots}
            onRestore={onRestore}
            onDelete={onDeleteSnapshot}
          />
        ) : (
          <TagLibraryPanel
            tags={tags}
            modelProfile={modelProfile}
            onInsert={onInsertTag}
          />
        )}
      </div>
    </aside>
  )
}
