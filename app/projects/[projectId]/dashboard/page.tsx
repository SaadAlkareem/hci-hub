'use client'

import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { ISO9241FlowDiagram } from '@/components/projects/ISO9241FlowDiagram'
import { useParams } from 'next/navigation'

export default function ProjectDashboardPage() {
  const { project, isLoading } = useCurrentProject()
  const params = useParams()
  const projectId = params.projectId as string

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="flex-1 py-6">
        <ISO9241FlowDiagram projectId={projectId} />
      </div>
    </div>
  )
}
