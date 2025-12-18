import { ProjectProvider } from '@/lib/contexts/ProjectContext'
import { ProjectSidebar } from '@/components/layouts/ProjectSidebar'
import { ProjectKeepAliveContainer } from '@/components/layouts/ProjectKeepAliveContainer'

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <ProjectProvider projectId={projectId}>
      <div className="flex h-screen">
        <ProjectSidebar />
        <main className="flex-1 overflow-auto">
          {/* KeepAlive container handles main tabs with CSS show/hide */}
          {/* Detail pages (personas/[id], etc.) render normally via children */}
          <ProjectKeepAliveContainer>
            {children}
          </ProjectKeepAliveContainer>
        </main>
      </div>
    </ProjectProvider>
  )
}
