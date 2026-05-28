'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ModelProfileKey } from '@/lib/model-profiles'

export async function getOrCreatePrompt(shotId: string) {
  const supabase = await createClient()

  // maybeSingle: returns null (not error) when no rows found
  const { data: existing } = await supabase
    .from('prompts')
    .select('*')
    .eq('shot_id', shotId)
    .maybeSingle()

  if (existing) return existing

  // ON CONFLICT DO NOTHING + re-select handles race conditions
  await supabase
    .from('prompts')
    .insert({ shot_id: shotId })
    .select()
    .maybeSingle()

  const { data, error } = await supabase
    .from('prompts')
    .select('*')
    .eq('shot_id', shotId)
    .maybeSingle()

  if (error || !data) throw new Error(`Failed to get or create prompt for shot ${shotId}`)
  return data
}

export async function savePrompt(
  promptId: string,
  content_zh: string,
  content_en: string,
  model_profile: ModelProfileKey,
  shotId: string,
  projectId: string,
) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('prompts')
    .update({ content_zh, content_en, model_profile })
    .eq('id', promptId)

  if (error) return { error: error.message }

  revalidatePath(`/projects/${projectId}/shots/${shotId}`)
  return { success: true }
}

export async function createSnapshot(
  promptId: string,
  content_zh: string,
  content_en: string,
  model_profile: ModelProfileKey,
  snapshot_label: string,
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('prompt_versions')
    .insert({ prompt_id: promptId, content_zh, content_en, model_profile, snapshot_label })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function getSnapshots(promptId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('prompt_versions')
    .select('*')
    .eq('prompt_id', promptId)
    .order('created_at', { ascending: false })

  return data ?? []
}

export async function deleteSnapshot(versionId: string) {
  const supabase = await createClient()
  await supabase.from('prompt_versions').delete().eq('id', versionId)
  return { success: true }
}
