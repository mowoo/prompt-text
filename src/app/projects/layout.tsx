import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProjectSidebar from '@/components/projects/ProjectSidebar'

export default async function ProjectsLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, created_at')
    .order('created_at', { ascending: true })

  return (
    <div className="flex h-screen bg-ink overflow-hidden">
      <ProjectSidebar projects={projects ?? []} user={user} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
