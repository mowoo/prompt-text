'use server'

import { createClient } from '@/lib/supabase/server'

export async function getTags(modelProfile?: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('tag_library')
    .select('*')
    .order('category')
    .order('sub_category')
    .order('label')

  if (!data) return []

  // Filter: show tags compatible with current model (or all-model tags)
  if (modelProfile && modelProfile !== 'general') {
    return data.filter(t =>
      t.model_compat.length === 0 || t.model_compat.includes(modelProfile)
    )
  }
  return data
}

export async function createCustomTag(
  category: string,
  sub_category: string | null,
  label: string,
  content: string,
  model_compat: string[],
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: '未登入' }

  const { data, error } = await supabase
    .from('tag_library')
    .insert({ category, sub_category, label, content, model_compat, user_id: user.id, is_system: false })
    .select()
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function deleteCustomTag(id: string) {
  const supabase = await createClient()
  await supabase.from('tag_library').delete().eq('id', id).eq('is_system', false)
  return { success: true }
}
