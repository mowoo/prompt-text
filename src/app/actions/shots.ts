'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getShots(projectId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('shots')
    .select('*')
    .eq('project_id', projectId)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data
}

export async function createShot(projectId: string) {
  const supabase = await createClient()

  // Get current max order_index
  const { data: existing } = await supabase
    .from('shots')
    .select('order_index')
    .eq('project_id', projectId)
    .order('order_index', { ascending: false })
    .limit(1)

  const nextIndex = (existing?.[0]?.order_index ?? -1) + 1

  const { data, error } = await supabase
    .from('shots')
    .insert({
      project_id: projectId,
      title: `Shot ${nextIndex + 1}`,
      order_index: nextIndex,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath(`/projects/${projectId}`)
  return { data }
}

export async function deleteShot(shotId: string, projectId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('shots')
    .delete()
    .eq('id', shotId)

  if (error) return { error: error.message }

  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}

export async function updateShotTitle(shotId: string, title: string, projectId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('shots')
    .update({ title: title.trim() })
    .eq('id', shotId)

  if (error) return { error: error.message }

  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}

export async function reorderShots(projectId: string, orderedIds: string[]) {
  const supabase = await createClient()

  const updates = orderedIds.map((id, index) =>
    supabase.from('shots').update({ order_index: index }).eq('id', id)
  )

  await Promise.all(updates)
  revalidatePath(`/projects/${projectId}`)
}
