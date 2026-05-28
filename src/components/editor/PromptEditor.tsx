'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { MODEL_PROFILES, MODEL_PROFILE_KEYS, type ModelProfileKey } from '@/lib/model-profiles'
import { savePrompt, createSnapshot, deleteSnapshot } from '@/app/actions/prompts'
import RightPanel from './RightPanel'

interface Prompt {
  id: string
  content_zh: string | null
  content_en: string | null
  model_profile: string
}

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
  prompt: Prompt
  snapshots: Snapshot[]
  tags: Tag[]
  shotId: string
  projectId: string
}

export default function PromptEditor({ prompt, snapshots: initialSnapshots, tags, shotId, projectId }: Props) {
  const [profile, setProfile] = useState<ModelProfileKey>(
    (prompt.model_profile as ModelProfileKey) ?? 'general'
  )
  const [zh, setZh] = useState(prompt.content_zh ?? '')
  const [en, setEn] = useState(prompt.content_en ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(true)
  const [translating, setTranslating] = useState(false)
  const [converting, setConverting] = useState(false)
  const [llmError, setLlmError] = useState('')
  const [snapshots, setSnapshots] = useState(initialSnapshots)
  const [snapshotLabel, setSnapshotLabel] = useState('')
  const [snapshotting, setSnapshotting] = useState(false)
  const [showSnapshotInput, setShowSnapshotInput] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [copied, setCopied] = useState(false)
  const enRef = useRef<HTMLTextAreaElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout>>()
  const isMounted = useRef(false)

  const currentProfile = MODEL_PROFILES[profile]
  const wordCount = en.trim().split(/\s+/).filter(Boolean).length
  const charCount = en.length

  // Auto-save debounce — skip on initial mount to avoid overwriting DB data
  const triggerSave = useCallback(() => {
    setSaved(false)
    setSaveError(false)
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      setSaving(true)
      try {
        await savePrompt(prompt.id, zh, en, profile, shotId, projectId)
        setSaved(true)
        setSaveError(false)
      } catch {
        setSaveError(true)
        setSaved(false)
      } finally {
        setSaving(false)
      }
    }, 1500)
  }, [zh, en, profile, prompt.id, shotId, projectId])

  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; return }
    triggerSave()
  }, [zh, en, profile])

  // Call Local LLM
  async function callLLM(systemPrompt: string, userContent: string): Promise<string> {
    const apiUrl = process.env.NEXT_PUBLIC_LOCAL_LLM_API_URL ?? 'http://localhost:11434'
    const model = process.env.NEXT_PUBLIC_LOCAL_LLM_MODEL ?? 'qwen3:8b'

    const res = await fetch(`${apiUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        stream: false,
        think: false,
      }),
    })
    if (!res.ok) throw new Error(`LLM API error: ${res.status}`)
    const data = await res.json()
    return (data?.message?.content ?? data?.choices?.[0]?.message?.content ?? '').trim()
  }

  // Translate Chinese → English
  async function handleTranslate() {
    if (!zh.trim()) return
    setTranslating(true)
    setLlmError('')
    try {
      const result = await callLLM(
        `You are a professional AI image/video prompt translator.
Translate the user's Chinese description into an English prompt optimized for ${currentProfile.label}.
Format: ${currentProfile.structure}
Hint: ${currentProfile.hint}
Output ONLY the English prompt. No explanation, no prefix, no quotes around the output.`,
        zh
      )
      setEn(result)
    } catch (e: unknown) {
      setLlmError(e instanceof Error ? e.message : '無法連接 Local LLM，請確認 Ollama 已啟動')
    }
    setTranslating(false)
  }

  // NLP → structured format conversion
  async function handleConvert() {
    const input = zh.trim() || en.trim()
    if (!input) return
    setConverting(true)
    setLlmError('')
    try {
      const result = await callLLM(
        `You are an expert at writing structured AI video/image generation prompts.
Convert the user's description into a precisely structured prompt for ${currentProfile.label}.
STRICTLY follow this structure: ${currentProfile.structure}
Rules: ${currentProfile.hint}
${currentProfile.wordMin ? `Minimum ${currentProfile.wordMin} words.` : ''}
${currentProfile.wordMax ? `Maximum ${currentProfile.wordMax} words.` : ''}
Output ONLY the final structured English prompt. No explanation, no labels, no preamble.`,
        input
      )
      setEn(result)
    } catch (e: unknown) {
      setLlmError(e instanceof Error ? e.message : '無法連接 Local LLM')
    }
    setConverting(false)
  }

  // Insert tag into English textarea
  function handleInsertTag(content: string) {
    const textarea = enRef.current
    if (!textarea) {
      setEn(prev => prev ? `${prev.trimEnd()}, ${content}` : content)
      return
    }
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const before = en.slice(0, start)
    const after = en.slice(end)
    const sep = before && !before.endsWith(' ') && !before.endsWith(',') ? ', ' : ''
    const newVal = `${before}${sep}${content}${after}`
    setEn(newVal)
    setTimeout(() => {
      const pos = start + sep.length + content.length
      textarea.setSelectionRange(pos, pos)
      textarea.focus()
    }, 0)
  }

  // Copy to clipboard
  async function handleCopy() {
    await navigator.clipboard.writeText(en)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Save snapshot
  async function handleSnapshot() {
    if (!en.trim()) return
    setSnapshotting(true)
    const result = await createSnapshot(
      prompt.id, zh, en, profile,
      snapshotLabel || `快照 ${new Date().toLocaleTimeString('zh-TW')}`
    )
    if (result?.data) {
      setSnapshots(prev => [result.data, ...prev])
      setSnapshotLabel('')
      setShowSnapshotInput(false)
    }
    setSnapshotting(false)
  }

  function handleRestore(snap: Snapshot) {
    setZh(snap.content_zh ?? '')
    setEn(snap.content_en)
    setProfile(snap.model_profile as ModelProfileKey)
  }

  async function handleDeleteSnapshot(id: string) {
    await deleteSnapshot(id)
    setSnapshots(prev => prev.filter(s => s.id !== id))
  }

  return (
    <div className="flex flex-1 overflow-hidden font-ui">
      {/* Main editor */}
      <div className="flex-1 flex flex-col overflow-y-auto p-5 gap-4 min-w-0">

        {/* Model profile selector row */}
        <div className="flex items-start gap-3 flex-wrap">
          <div className="w-48 flex-shrink-0">
            <label className="block text-[10px] text-ink-400 mb-1.5 uppercase tracking-widest">目標模型</label>
            <select
              value={profile}
              onChange={e => setProfile(e.target.value as ModelProfileKey)}
              className="w-full bg-ink-900 border border-ink-600 text-ink-100 text-xs font-ui px-3 py-2 focus:border-accent focus:outline-none appearance-none cursor-pointer"
            >
              <optgroup label="── 圖片 ──">
                {MODEL_PROFILE_KEYS.filter(k => MODEL_PROFILES[k].type !== 'video').map(k => (
                  <option key={k} value={k}>{MODEL_PROFILES[k].label}</option>
                ))}
              </optgroup>
              <optgroup label="── 影片 ──">
                {MODEL_PROFILE_KEYS.filter(k => MODEL_PROFILES[k].type !== 'image').map(k => (
                  <option key={k} value={k}>{MODEL_PROFILES[k].label}</option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="flex-1 min-w-0">
            <label className="block text-[10px] text-ink-400 mb-1.5 uppercase tracking-widest">格式結構</label>
            <div className="bg-ink-900 border border-ink-600 px-3 py-2 overflow-x-auto">
              <code className="text-xs text-accent font-code whitespace-nowrap">{currentProfile.structure}</code>
            </div>
          </div>

          <div className="flex items-end pb-1.5 gap-3">
            {saveError ? (
              <span className="flex items-center gap-1 text-[10px] text-red-400 uppercase tracking-wider" title="請確認網路連線或重新整理頁面">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                儲存失敗
              </span>
            ) : (
              <span className={`flex items-center gap-1.5 text-[10px] uppercase tracking-widest transition-colors ${saving ? 'text-accent' : saved ? 'text-green-500' : 'text-ink-500'}`}>
                {saving ? (
                  <><svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>儲存中</>
                ) : saved ? (
                  <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>已儲存</>
                ) : '編輯中'}
              </span>
            )}
          </div>
        </div>

        {/* Hint */}
        <div className="border-l-2 border-ink-600 pl-3 py-0.5">
          <p className="text-[11px] text-ink-400 leading-relaxed">
            <span className="text-ink-500 mr-1.5 uppercase tracking-widest text-[10px]">提示</span>{currentProfile.hint}
          </p>
        </div>

        {/* Dual editors */}
        <div className="grid grid-cols-2 gap-3" style={{ minHeight: 280 }}>
          {/* Chinese */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-medium text-ink-300 uppercase tracking-widest">中文描述</label>
              <div className="ml-auto flex gap-1.5">
                <button onClick={handleTranslate} disabled={translating || converting || !zh.trim()}
                  className="btn-primary py-1.5 px-3 text-[11px]">
                  {translating ? (
                    <><svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>翻譯中</>
                  ) : '翻譯 →'}
                </button>
                <button onClick={handleConvert} disabled={translating || converting || (!zh.trim() && !en.trim())}
                  title="依目標模型的格式結構化重新組裝 Prompt"
                  className="btn-accent py-1.5 px-3 text-[11px]">
                  {converting ? (
                    <><svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>轉換中</>
                  ) : '結構化 ⚡'}
                </button>
              </div>
            </div>
            <textarea
              value={zh}
              onChange={e => setZh(e.target.value)}
              placeholder={`用中文描述場景，例：\n一個年輕女孩在雨中奔跑，鏡頭慢慢拉遠`}
              className="textarea-raw flex-1"
              style={{ minHeight: 260 }}
            />
            {llmError && (
              <div className="flex items-center gap-2 border border-red-800 bg-red-950/30 px-3 py-2">
                <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                <p className="text-[11px] text-red-400">{llmError}</p>
              </div>
            )}
          </div>

          {/* English */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-medium text-ink-300 uppercase tracking-widest">英文 Prompt</label>
              <button onClick={handleCopy} disabled={!en.trim()}
                className={`ml-auto btn-ghost py-1 text-[11px] ${copied ? '!border-green-600 !text-green-400' : ''}`}>
                {copied ? (
                  <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>已複製</>
                ) : (
                  <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>複製</>
                )}
              </button>
            </div>
            <textarea
              ref={enRef}
              value={en}
              onChange={e => setEn(e.target.value)}
              placeholder="翻譯後的英文 Prompt 會出現在這裡，也可以直接手動編輯，或點右側標籤插入"
              className="textarea-raw flex-1"
              style={{ minHeight: 260 }}
            />
            {/* Word counter */}
            <div className="flex items-center gap-2 text-[10px]">
              <span className="text-ink-400">{wordCount} 字</span>
              <span className="text-ink-600">·</span>
              <span className="text-ink-400">{charCount} 字元</span>
              {currentProfile.wordMin && wordCount < currentProfile.wordMin && wordCount > 0 && (
                <span className="ml-auto flex items-center gap-1 text-amber-400 uppercase tracking-wider">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                  建議至少 {currentProfile.wordMin} 字
                </span>
              )}
              {currentProfile.wordMax && wordCount > currentProfile.wordMax && (
                <span className="ml-auto flex items-center gap-1 text-red-400 uppercase tracking-wider">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  超過 {currentProfile.wordMax} 字
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Snapshot bar */}
        <div className="flex items-center gap-3 pt-2.5 border-t border-gray-800">
          {showSnapshotInput ? (
            <>
              <input autoFocus type="text" value={snapshotLabel}
                onChange={e => setSnapshotLabel(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSnapshot(); if (e.key === 'Escape') setShowSnapshotInput(false) }}
                placeholder="快照名稱（選填，按 Enter 儲存）"
                className="input-raw flex-1"
              />
              <button onClick={handleSnapshot} disabled={snapshotting || !en.trim()} className="btn-accent py-1.5 px-3 text-[11px]">
                {snapshotting ? '儲存中...' : (
                  <><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>儲存快照</>
                )}
              </button>
              <button onClick={() => setShowSnapshotInput(false)} className="btn-ghost py-1.5 px-3 text-[11px]">取消</button>
            </>
          ) : (
            <button onClick={() => setShowSnapshotInput(true)} disabled={!en.trim()}
              className="flex items-center gap-2 text-[11px] font-medium text-ink-400 hover:text-ink-100 border border-dashed border-ink-600 hover:border-ink-400 disabled:opacity-30 disabled:cursor-not-allowed px-3 py-1.5 transition-all hover:bg-ink-800 uppercase tracking-wider">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              儲存快照
            </button>
          )}
          <span className="text-[10px] text-ink-500 ml-auto uppercase tracking-widest">
            {snapshots.length > 0 ? `${snapshots.length} 個快照` : '尚無快照'}
          </span>
        </div>
      </div>

      {/* Right panel: Tags + Snapshots */}
      <RightPanel
        snapshots={snapshots}
        tags={tags}
        modelProfile={profile}
        onRestore={handleRestore}
        onDeleteSnapshot={handleDeleteSnapshot}
        onInsertTag={handleInsertTag}
      />
    </div>
  )
}
