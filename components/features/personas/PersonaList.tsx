'use client'

import { Persona } from '@/lib/types/database'
import { PersonaCard } from './PersonaCard'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface PersonaListProps {
  personas: Persona[]
  isLoading?: boolean
  error?: Error | null
  onView?: (persona: Persona) => void
  onEdit?: (persona: Persona) => void
  onDelete?: (persona: Persona) => void
}

export function PersonaList({
  personas,
  isLoading,
  error,
  onView,
  onEdit,
  onDelete,
}: PersonaListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load personas. Please try again later.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {personas.map((persona) => (
        <PersonaCard
          key={persona.id}
          persona={persona}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
