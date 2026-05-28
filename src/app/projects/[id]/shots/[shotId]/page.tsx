import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { getOrCreatePrompt, getSnapshots } from '@/app/actions/prompts'
import { getTags } from '@/app/actions/tags'
import PromptEditor from '@/components/editor/PromptEditor'

interface Props {
  params: { id: string; shotId: string }
}

export default async function ShotEditorPage({ params }: Props) {
  const supabase = await createClient()

  const [{ data: shot }, { data: project }] = await Promise.all([
    supabase.from('shots').select('*').eq('id', params.shotId).single(),
    supabase.from('projects').select('id, name').eq('id', params.id).single(),
  ])

  if (!shot || !project) notFound()

  const prompt = await getOrCreatePrompt(params.shotId)
  const [snapshots, tags] = await Promise.all([
    getSnapshots(prompt.id),
    getTags(prompt.model_profile),
  ])

  return (
    <div className="h-full flex flex-col">
      {/* Breadcrumb */}
      <div className="px-6 py-3 border-b border-gray-800 flex items-center gap-2 text-sm text-gray-500">
        <a href={`/projects/${params.id}`} className="hover:text-white transition-colors">
          {project.name}
        </a>
        <span>/</span>
        <span className="text-gray-300">{shot.title}</span>
      </div>

      <PromptEditor
        prompt={prompt}
        snapshots={snapshots}
        tags={tags}
        shotId={params.shotId}
        projectId={params.id}
      />
    </div>
  )
}
