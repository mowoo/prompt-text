'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function getProjects() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function createProject(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = formData.get('name') as string
  if (!name?.trim()) return { error: '請輸入專案名稱' }

  const { data, error } = await supabase
    .from('projects')
    .insert({ name: name.trim(), user_id: user.id })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/projects')
  return { data }
}

export async function deleteProject(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/projects')
  return { success: true }
}

export async function updateProjectName(id: string, name: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('projects')
    .update({ name: name.trim() })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/projects')
  return { success: true }
}
