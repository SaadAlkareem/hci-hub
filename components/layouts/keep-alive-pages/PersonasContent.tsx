'use client'

import { useState, useEffect } from 'react'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { Persona } from '@/lib/types/database'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FeaturePageLayout } from '@/components/shared/FeaturePageLayout'
import { FeatureEmptyState } from '@/components/shared/FeatureEmptyState'
import { PersonaList, PersonaFormDialog } from '@/components/features/personas'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Users, Plus } from 'lucide-react'
import { usePersonas, useDeletePersona } from '@/lib/hooks/use-personas'
import { TablePagination } from '@/components/ui/table-pagination'
import { usePagination } from '@/lib/hooks/use-pagination'
import { usePageState } from '@/lib/hooks/use-page-state'

export default function PersonasContent() {
  const { project, isLoading: isLoadingProject } = useCurrentProject()
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null)

  const router = useRouter()

  // Use page state hook with sessionStorage
  const { state: pageState, updateState } = usePageState({
    storageKey: 'personasPageState',
    defaultValues: { page: '1' },
  })

  // Use TanStack Query hooks for data fetching and mutations
  const { data: personas, isLoading, error } = usePersonas(project?.id || '')
  const deleteMutation = useDeletePersona(project?.id || '')

  // Use pagination hook with 12 items per page
  const pagination = usePagination<Persona>({
    items: personas || [],
    itemsPerPage: 12,
    initialPage: parseInt(pageState.page, 10),
  })

  // Sync pagination with page state
  useEffect(() => {
    const currentPageNum = parseInt(pageState.page, 10)
    if (pagination.currentPage !== currentPageNum) {
      updateState({ page: pagination.currentPage.toString() })
    }
  }, [pagination.currentPage])

  const handleDelete = async () => {
    if (!selectedPersona) return

    deleteMutation.mutate(selectedPersona.id, {
      onSuccess: () => {
        toast.success('Persona deleted successfully!')
        setDeleteDialogOpen(false)
        setSelectedPersona(null)
      },
      onError: (error) => {
        toast.error(`Failed to delete persona: ${error.message}`)
      },
    })
  }

  const handlePersonaClick = (persona: Persona) => {
    if (!project) return
    router.push(`/projects/${project.id}/personas/${persona.id}`)
  }

  if (isLoadingProject) {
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
    <FeaturePageLayout
      title="Personas"
      description="Define user personas to guide your design decisions"
      action={
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Persona
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-red-500">Error: {error instanceof Error ? error.message : 'Failed to load personas'}</p>
        </div>
      ) : !personas || personas.length === 0 ? (
        <FeatureEmptyState
          icon={Users}
          title="No personas yet"
          description="Create your first persona to represent your target users and guide your design decisions."
        />
      ) : (
        <div className="space-y-4">
          <PersonaList
            personas={pagination.paginatedItems}
            onView={handlePersonaClick}
            onDelete={(persona) => {
              setSelectedPersona(persona)
              setDeleteDialogOpen(true)
            }}
          />
          {pagination.totalPages > 1 && (
            <TablePagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPreviousPage={pagination.previousPage}
              onNextPage={pagination.nextPage}
              canPreviousPage={pagination.canPreviousPage}
              canNextPage={pagination.canNextPage}
            />
          )}
        </div>
      )}

      {/* Create Persona Dialog */}
      <PersonaFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={project.id}
        onSuccess={() => setCreateDialogOpen(false)}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Persona</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedPersona?.name}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FeaturePageLayout>
  )
}
