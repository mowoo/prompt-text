import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Redirect to first project, or projects page if none
  const { data: firstProject } = await supabase
    .from('projects')
    .select('id')
    .order('created_at', { ascending: true })
    .limit(1)
    .single()

  if (firstProject) redirect(`/projects/${firstProject.id}`)
  redirect('/projects')
}
