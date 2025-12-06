'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import type { Project, ProjectWithMembers, IsoPhase } from '@/lib/types/database'
import { ProjectCard } from './ProjectCard'
import { ProjectList } from './ProjectList'
import { TablePagination } from '@/components/ui/table-pagination'
import { usePagination } from '@/lib/hooks/use-pagination'

interface ProjectDashboardProps {
  projects: (Project | ProjectWithMembers)[]
  isLoading?: boolean
  onCreateProject?: () => void
  onEditProject?: (project: Project) => void
  onDeleteProject?: (project: Project) => void
  onViewProject?: (project: Project) => void
}

type ViewMode = 'grid' | 'list'

export function ProjectDashboard({
  projects,
  isLoading = false,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onViewProject,
}: ProjectDashboardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [hasRestoredState, setHasRestoredState] = useState(false)

  // Read state from URL params
  const viewMode = (searchParams.get('view') as ViewMode) || 'grid'
  const searchQuery = searchParams.get('search') || ''
  const phaseFilter = (searchParams.get('phase') as IsoPhase | 'all') || 'all'
  const currentPage = parseInt(searchParams.get('page') || '1', 10)

  // Save current state to sessionStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentState = {
        view: viewMode,
        page: currentPage.toString(),
        search: searchQuery,
        phase: phaseFilter,
      }
      sessionStorage.setItem('projectsPageState', JSON.stringify(currentState))
    }
  }, [viewMode, currentPage, searchQuery, phaseFilter])

  // Restore state from sessionStorage on mount
  useEffect(() => {
    if (!hasRestoredState && typeof window !== 'undefined') {
      const savedState = sessionStorage.getItem('projectsPageState')
      if (savedState) {
        try {
          const state = JSON.parse(savedState)
          const params = new URLSearchParams()
          if (state.view) params.set('view', state.view)
          if (state.page && state.page !== '1') params.set('page', state.page)
          if (state.search) params.set('search', state.search)
          if (state.phase && state.phase !== 'all') params.set('phase', state.phase)

          const queryString = params.toString()
          if (queryString) {
            router.replace(`?${queryString}`, { scroll: false })
          }
          // Clear the saved state after restoring
          sessionStorage.removeItem('projectsPageState')
        } catch (e) {
          console.error('Failed to restore project page state:', e)
        }
      }
      setHasRestoredState(true)
    }
  }, [hasRestoredState, router])

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = searchQuery === '' ||
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesPhase = phaseFilter === 'all' || project.current_phase === phaseFilter

    return matchesSearch && matchesPhase
  })

  // Use pagination hook with 12 items per page
  const pagination = usePagination<Project | ProjectWithMembers>({
    items: filteredProjects,
    itemsPerPage: 12,
    initialPage: currentPage,
  })

  // Update URL when pagination changes
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    if (pagination.currentPage !== currentPage) {
      params.set('page', pagination.currentPage.toString())
      router.replace(`?${params.toString()}`, { scroll: false })
    }
  }, [pagination.currentPage])

  // Helper function to update URL params
  const updateURLParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })
    // Reset to page 1 when filters change
    if ('search' in updates || 'phase' in updates) {
      params.set('page', '1')
    }
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  const handleSearchChange = (query: string) => {
    updateURLParams({ search: query })
  }

  const handlePhaseFilterChange = (phase: IsoPhase | 'all') => {
    updateURLParams({ phase: phase === 'all' ? '' : phase })
  }

  const handleViewModeChange = (mode: ViewMode) => {
    updateURLParams({ view: mode })
  }

  const handleNextPage = () => {
    if (pagination.canNextPage) {
      const nextPage = pagination.currentPage + 1
      // Save state immediately before URL updates
      const currentState = {
        view: viewMode,
        page: nextPage.toString(),
        search: searchQuery,
        phase: phaseFilter,
      }
      sessionStorage.setItem('projectsPageState', JSON.stringify(currentState))
      pagination.nextPage()
    }
  }

  const handlePreviousPage = () => {
    if (pagination.canPreviousPage) {
      const prevPage = pagination.currentPage - 1
      // Save state immediately before URL updates
      const currentState = {
        view: viewMode,
        page: prevPage.toString(),
        search: searchQuery,
        phase: phaseFilter,
      }
      sessionStorage.setItem('projectsPageState', JSON.stringify(currentState))
      pagination.previousPage()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Manage your HCI projects and track progress
          </p>
        </div>
        {onCreateProject && (
          <Button onClick={onCreateProject}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        )}
      </div>

      {/* Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={phaseFilter} onValueChange={(value) => handlePhaseFilterChange(value as IsoPhase | 'all')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Phases" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Phases</SelectItem>
              <SelectItem value="understand_context">Context of Use</SelectItem>
              <SelectItem value="specify_requirements">Requirements</SelectItem>
              <SelectItem value="produce_design_solutions">Design Solutions</SelectItem>
              <SelectItem value="evaluate_against_requirements">Evaluation</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center border rounded-md bg-card">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => handleViewModeChange('grid')}
              className="rounded-r-none"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="sr-only">Grid view</span>
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => handleViewModeChange('list')}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
              <span className="sr-only">List view</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <ProjectDashboardSkeleton viewMode={viewMode} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          hasProjects={projects.length > 0}
          onCreateProject={onCreateProject}
        />
      ) : viewMode === 'grid' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagination.paginatedItems.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={onEditProject}
                onDelete={onDeleteProject}
                onView={onViewProject}
              />
            ))}
          </div>
          {pagination.totalPages > 1 && (
            <TablePagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPreviousPage={handlePreviousPage}
              onNextPage={handleNextPage}
              canPreviousPage={pagination.canPreviousPage}
              canNextPage={pagination.canNextPage}
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <ProjectList
            projects={pagination.paginatedItems}
            onEdit={onEditProject}
            onDelete={onDeleteProject}
            onView={onViewProject}
          />
          {pagination.totalPages > 1 && (
            <TablePagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPreviousPage={handlePreviousPage}
              onNextPage={handleNextPage}
              canPreviousPage={pagination.canPreviousPage}
              canNextPage={pagination.canNextPage}
            />
          )}
        </div>
      )}
    </div>
  )
}

function ProjectDashboardSkeleton({ viewMode }: { viewMode: ViewMode }) {
  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-4 p-6 border rounded-lg">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  )
}

function EmptyState({ hasProjects, onCreateProject }: { hasProjects: boolean; onCreateProject?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-4">
        <LayoutGrid className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">
        {hasProjects ? 'No projects match your filters' : 'No projects yet'}
      </h3>
      <p className="text-muted-foreground mb-6 max-w-sm">
        {hasProjects
          ? 'Try adjusting your search or filter criteria'
          : 'Get started by creating your first HCI project to track progress through the design process'}
      </p>
      {!hasProjects && onCreateProject && (
        <Button onClick={onCreateProject}>
          <Plus className="mr-2 h-4 w-4" />
          Create Your First Project
        </Button>
      )}
    </div>
  )
}
