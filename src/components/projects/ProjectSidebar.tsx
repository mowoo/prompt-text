'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createProject, deleteProject } from '@/app/actions/projects'
import type { User } from '@supabase/supabase-js'

interface Project {
  id: string
  name: string
  created_at: string
}

interface Props {
  projects: Project[]
  user: User
}

export default function ProjectSidebar({ projects, user }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function handleCreate() {
    if (!newName.trim()) return
    setLoading(true)
    const fd = new FormData()
    fd.set('name', newName)
    const result = await createProject(fd)
    setLoading(false)
    if (result?.error) { alert(`建立失敗：${result.error}`); return }
    if (result?.data) {
      setNewName('')
      setIsAdding(false)
      router.push(`/projects/${result.data.id}`)
      router.refresh()
    }
  }

  async function handleDelete(id: string) {
    setDeleteId(id)
    await deleteProject(id)
    setDeleteId(null)
    if (pathname.includes(id)) router.push('/projects')
    router.refresh()
  }

  return (
    <aside className="w-56 flex-shrink-0 bg-ink-950 border-r-2 border-ink-600 flex flex-col font-ui">
      {/* Header */}
      <div className="px-4 py-4 border-b-2 border-ink-600">
        <span className="text-sm font-semibold text-ink-50 tracking-widest uppercase">Prompt Editor</span>
        <p className="text-[10px] text-ink-400 mt-1 truncate tracking-wide">{user.email}</p>
      </div>

      {/* Projects list */}
      <div className="flex-1 overflow-y-auto py-3">
        <div className="px-3 mb-2 flex items-center justify-between">
          <span className="text-[10px] font-medium text-ink-400 uppercase tracking-widest">專案</span>
          <button
            onClick={() => setIsAdding(true)}
            className="w-5 h-5 border border-ink-500 text-ink-400 hover:border-accent hover:text-accent flex items-center justify-center transition-colors"
            title="新增專案"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* New project input */}
        {isAdding && (
          <div className="px-3 mb-2">
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleCreate()
                if (e.key === 'Escape') { setIsAdding(false); setNewName('') }
              }}
              placeholder="專案名稱..."
              className="input-raw w-full"
            />
            <div className="flex gap-1 mt-1">
              <button onClick={handleCreate} disabled={loading} className="btn-primary flex-1 justify-center py-1">
                {loading ? '建立中...' : '建立'}
              </button>
              <button onClick={() => { setIsAdding(false); setNewName('') }} className="btn-ghost flex-1 justify-center py-1">
                取消
              </button>
            </div>
          </div>
        )}

        {projects.length === 0 && !isAdding && (
          <p className="px-3 py-6 text-[10px] text-ink-500 text-center tracking-wider">點 + 新增專案</p>
        )}

        {projects.map(project => {
          const isActive = pathname.startsWith(`/projects/${project.id}`)
          return (
            <div
              key={project.id}
              className={`group flex items-center gap-1 mx-2 mb-0.5 transition-colors border-l-2 ${
                isActive
                  ? 'border-accent bg-accent-dim text-accent'
                  : 'border-transparent text-ink-300 hover:bg-ink-800 hover:text-ink-100 hover:border-ink-500'
              }`}
            >
              <Link href={`/projects/${project.id}`} className="flex-1 text-xs px-2 py-2 truncate tracking-wide">
                {project.name}
              </Link>
              <button
                onClick={() => handleDelete(project.id)}
                disabled={deleteId === project.id}
                className="opacity-0 group-hover:opacity-100 text-ink-500 hover:text-red-400 transition-all p-1.5 flex-shrink-0"
                title="刪除專案"
              >
                {deleteId === project.id ? (
                  <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          )
        })}
      </div>

      {/* Sign out */}
      <div className="px-3 py-3 border-t-2 border-ink-600">
        <form action="/auth/signout" method="POST">
          <button type="submit"
            className="w-full text-[10px] text-ink-500 hover:text-accent hover:border-accent border border-transparent transition-colors py-1.5 text-left px-2 tracking-widest uppercase">
            登出
          </button>
        </form>
      </div>
    </aside>
  )
}
