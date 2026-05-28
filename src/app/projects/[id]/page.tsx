import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ShotList from '@/components/shots/ShotList'

interface Props {
  params: { id: string }
}

export default async function ProjectPage({ params }: Props) {
  const supabase = await createClient()

  const [{ data: project }, { data: shots }] = await Promise.all([
    supabase.from('projects').select('*').eq('id', params.id).single(),
    supabase.from('shots').select('*').eq('project_id', params.id).order('order_index'),
  ])

  if (!project) notFound()

  return (
    <div className="max-w-3xl mx-auto px-8 py-8">
      {/* Project header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">{project.name}</h1>
        <p className="text-gray-500 text-sm mt-1">
          {shots?.length ?? 0} 個鏡頭
        </p>
      </div>

      {/* Shots */}
      {shots?.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="text-4xl">🎬</div>
          <p className="text-gray-400 text-sm">還沒有鏡頭</p>
          <ShotList initialShots={[]} projectId={params.id} />
        </div>
      ) : (
        <ShotList initialShots={shots ?? []} projectId={params.id} />
      )}
    </div>
  )
}
