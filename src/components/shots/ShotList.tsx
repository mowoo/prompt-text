'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import ShotCard from './ShotCard'
import { createShot, reorderShots } from '@/app/actions/shots'

interface Shot {
  id: string
  title: string
  order_index: number
  project_id: string
}

interface Props {
  initialShots: Shot[]
  projectId: string
}

export default function ShotList({ initialShots, projectId }: Props) {
  const router = useRouter()
  const [shots, setShots] = useState(initialShots)
  const [adding, setAdding] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = shots.findIndex(s => s.id === active.id)
    const newIndex = shots.findIndex(s => s.id === over.id)
    const reordered = arrayMove(shots, oldIndex, newIndex)
    setShots(reordered)
    await reorderShots(projectId, reordered.map(s => s.id))
  }

  async function handleAddShot() {
    setAdding(true)
    const result = await createShot(projectId)
    setAdding(false)
    if (result?.data) {
      setShots(prev => [...prev, result.data])
      router.refresh()
    }
  }

  function handleDelete(id: string) {
    setShots(prev => prev.filter(s => s.id !== id))
    router.refresh()
  }

  function handleRename(id: string, title: string) {
    setShots(prev => prev.map(s => s.id === id ? { ...s, title } : s))
  }

  return (
    <div className="space-y-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={shots.map(s => s.id)} strategy={verticalListSortingStrategy}>
          {shots.map((shot, index) => (
            <ShotCard
              key={shot.id}
              shot={shot}
              index={index}
              onDelete={handleDelete}
              onRename={handleRename}
            />
          ))}
        </SortableContext>
      </DndContext>

      <button
        onClick={handleAddShot}
        disabled={adding}
        className="w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300 transition-colors text-sm disabled:opacity-50"
      >
        {adding ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            新增中...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新增鏡頭
          </>
        )}
      </button>
    </div>
  )
}
