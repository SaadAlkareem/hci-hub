'use client'

import { LayoutDashboard } from 'lucide-react'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'

export default function ProjectDashboardPage() {
  const { project, isLoading } = useCurrentProject()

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
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="rounded-full bg-muted p-6 mb-6">
        <LayoutDashboard className="h-16 w-16 text-muted-foreground" />
      </div>
      <h1 className="text-3xl font-bold mb-2">Project Dashboard</h1>
      <p className="text-xl text-muted-foreground mb-4">
        Coming Soon!
      </p>
      <p className="text-sm text-muted-foreground max-w-md">
        Project: <span className="font-medium text-foreground">{project.name}</span>
      </p>
      <p className="text-xs text-muted-foreground mt-2">
        Current Phase: <span className="font-medium">{project.current_phase.replace(/_/g, ' ')}</span>
      </p>
    </div>
  )
}
