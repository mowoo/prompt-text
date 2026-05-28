'use client'

import { useState, useMemo } from 'react'
import { createCustomTag, deleteCustomTag } from '@/app/actions/tags'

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
  tags: Tag[]
  modelProfile: string
  onInsert: (content: string) => void
}

const CATEGORY_LABELS: Record<string, string> = {
  camera: '鏡頭描述',
  motion: '運鏡方式',
  character: '人物描述',
  environment: '環境光影',
  camera_model: '相機型號',
}

const SUB_CATEGORY_LABELS: Record<string, string> = {
  age: '年齡',
  ethnicity: '人種',
  hair: '髮型',
  height: '身高',
  clothing: '服飾',
}

export default function TagLibraryPanel({ tags, modelProfile, onInsert }: Props) {
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set(['camera']))
  const [search, setSearch] = useState('')
  const [addingTag, setAddingTag] = useState(false)
  const [newTag, setNewTag] = useState({ label: '', content: '', category: 'camera', sub_category: '' })
  const [localTags, setLocalTags] = useState(tags)
  const [saving, setSaving] = useState(false)

  // Filter by search + model compatibility
  const filtered = useMemo(() => {
    return localTags.filter(t => {
      const modelOk = t.model_compat.length === 0 || t.model_compat.includes(modelProfile)
      const searchOk = !search ||
        t.label.includes(search) ||
        t.content.toLowerCase().includes(search.toLowerCase())
      return modelOk && searchOk
    })
  }, [localTags, modelProfile, search])

  // Group by category → sub_category
  const grouped = useMemo(() => {
    const g: Record<string, Record<string, Tag[]>> = {}
    filtered.forEach(t => {
      const cat = t.category
      const sub = t.sub_category ?? '__none__'
      if (!g[cat]) g[cat] = {}
      if (!g[cat][sub]) g[cat][sub] = []
      g[cat][sub].push(t)
    })
    return g
  }, [filtered])

  function toggleCategory(cat: string) {
    setOpenCategories(prev => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  async function handleSaveTag() {
    if (!newTag.label.trim() || !newTag.content.trim()) return
    setSaving(true)
    const result = await createCustomTag(
      newTag.category,
      newTag.sub_category || null,
      newTag.label,
      newTag.content,
      [],
    )
    setSaving(false)
    if (result?.data) {
      setLocalTags(prev => [...prev, result.data])
      setNewTag({ label: '', content: '', category: 'camera', sub_category: '' })
      setAddingTag(false)
    }
  }

  async function handleDeleteTag(id: string) {
    await deleteCustomTag(id)
    setLocalTags(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-3 border-b-2 border-ink-600">
        <div className="relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-ink-500 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜尋標籤..."
            className="input-raw pl-8 pr-7"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-500 hover:text-accent transition-colors">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* Tags list */}
      <div className="flex-1 overflow-y-auto py-1">
        {Object.entries(grouped).map(([cat, subs]) => (
          <div key={cat}>
            {/* Category header */}
            <button
              onClick={() => toggleCategory(cat)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-[10px] font-medium text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-colors border-b border-ink-700"
            >
              <span className="uppercase tracking-widest">{CATEGORY_LABELS[cat] ?? cat}</span>
              <svg
                className={`w-3 h-3 text-ink-500 transition-transform duration-200 ${openCategories.has(cat) ? 'rotate-90' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {openCategories.has(cat) && (
              <div className="px-2 pb-2 pt-1">
                {Object.entries(subs).map(([sub, items]) => (
                  <div key={sub}>
                    {sub !== '__none__' && (
                      <p className="text-[9px] font-medium text-ink-500 uppercase tracking-widest px-2 py-1.5 mt-1">
                        {SUB_CATEGORY_LABELS[sub] ?? sub}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 px-1 pb-1">
                      {items.map(tag => (
                        <div key={tag.id} className="group relative">
                          <button
                            onClick={() => onInsert(tag.content)}
                            title={tag.content}
                            className="text-[11px] border border-ink-600 bg-ink-900 text-ink-300 hover:border-accent hover:text-accent hover:bg-accent-dim px-2 py-1 transition-all active:scale-95 font-ui tracking-wide"
                          >
                            {tag.label}
                          </button>
                          {!tag.is_system && (
                            <button
                              onClick={() => handleDeleteTag(tag.id)}
                              className="absolute -top-1.5 -right-1.5 hidden group-hover:flex w-4 h-4 bg-red-600 hover:bg-red-500 items-center justify-center transition-colors"
                            >
                              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12"/>
                              </svg>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-8 gap-2">
          <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
          <p className="text-xs text-gray-600">無符合標籤</p>
        </div>
      )}

      {/* Add custom tag */}
      <div className="border-t border-gray-700/50 p-2">
        {addingTag ? (
          <div className="space-y-1.5">
            <div className="flex gap-1">
              <select
                value={newTag.category}
                onChange={e => setNewTag(p => ({ ...p, category: e.target.value }))}
                className="flex-1 bg-ink-900 border border-ink-600 text-ink-100 text-[11px] font-ui px-2 py-1.5 focus:border-accent focus:outline-none"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              <input
                type="text"
                value={newTag.label}
                onChange={e => setNewTag(p => ({ ...p, label: e.target.value }))}
                placeholder="顯示名稱"
                className="flex-1 bg-ink-900 border border-ink-600 text-ink-100 text-[11px] font-ui px-2 py-1.5 focus:border-accent focus:outline-none placeholder-ink-500"
              />
            </div>
            <textarea
              value={newTag.content}
              onChange={e => setNewTag(p => ({ ...p, content: e.target.value }))}
              placeholder="英文 prompt 片段..."
              rows={2}
              className="w-full bg-ink-900 border border-ink-600 text-ink-100 text-[11px] font-code px-2 py-1.5 focus:border-accent focus:outline-none placeholder-ink-500 resize-none"
            />
            <div className="flex gap-1">
              <button onClick={handleSaveTag} disabled={saving} className="btn-primary flex-1 justify-center py-1 text-[11px]">
                {saving ? '儲存...' : '儲存'}
              </button>
              <button onClick={() => setAddingTag(false)} className="btn-ghost flex-1 justify-center py-1 text-[11px]">
                取消
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAddingTag(true)}
            className="w-full text-[10px] font-medium text-ink-400 hover:text-accent border border-dashed border-ink-600 hover:border-accent hover:bg-accent-dim py-2 transition-all flex items-center justify-center gap-1.5 uppercase tracking-widest">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
            </svg>
            新增自訂標籤
          </button>
        )}
      </div>
    </div>
  )
}
