'use client'

import { useState, useEffect } from 'react'
import { useCurrentProject } from '@/lib/contexts/ProjectContext'
import { ApiResponse, Persona } from '@/lib/types/database'
import { useRouter } from 'next/navigation'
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

export default function PersonasPage() {
  const { project, isLoading } = useCurrentProject()
  const [personas, setPersonas] = useState<Persona[]>([])
  const [loadingPersonas, setLoadingPersonas] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const router = useRouter()

  useEffect(() => {
    if (!project) return

    setLoadingPersonas(true)
    fetchPersonas(project.id)
      .then((personasArray) => {
        setPersonas(personasArray)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingPersonas(false))
  }, [project])

  const handleCreateSuccess = async () => {
    if (!project) return
    const updatedPersonas = await fetchPersonas(project.id)
    setPersonas(updatedPersonas)
  }

  const handleDelete = async () => {
    if (!project || !selectedPersona) return

    setIsDeleting(true)
    try {
      const res = await fetch(`/api/projects/${project.id}/personas/${selectedPersona.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const msg = await res.text()
        console.error('Failed to delete persona:', msg)
        alert('Failed to delete persona.')
        return
      }

      const updatedPersonas = await fetchPersonas(project.id)
      setPersonas(updatedPersonas)
      setDeleteDialogOpen(false)
      setSelectedPersona(null)
    } catch (err) {
      console.error('Error deleting persona:', err)
      alert('Error deleting persona.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handlePersonaClick = (persona: Persona) => {
    if (!project) return
    router.push(`/projects/${project.id}/personas/${persona.id}`)
  }

  if (isLoading || loadingPersonas) {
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

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-red-500">Error: {error}</p>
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
      {personas.length === 0 ? (
        <FeatureEmptyState
          icon={Users}
          title="No personas yet"
          description="Create your first persona to represent your target users and guide your design decisions."
          actionLabel="Create Persona"
          onAction={() => setCreateDialogOpen(true)}
        />
      ) : (
        <PersonaList
          personas={personas}
          onView={handlePersonaClick}
          onDelete={(persona) => {
            setSelectedPersona(persona)
            setDeleteDialogOpen(true)
          }}
        />
      )}

      {/* Create Persona Dialog */}
      <PersonaFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={project.id}
        onSuccess={handleCreateSuccess}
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
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FeaturePageLayout>
  )
}

async function fetchPersonas(projectId: string): Promise<Persona[]> {
  const res = await fetch(`/api/projects/${projectId}/personas`)
  if (!res.ok) {
    throw new Error('Failed to fetch personas')
  }
  const data: ApiResponse<Persona[]> = await res.json()
  if (data.error) {
    throw new Error(data.error.message)
  }
  return data.data!
}
