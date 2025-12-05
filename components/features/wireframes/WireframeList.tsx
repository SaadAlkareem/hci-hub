'use client'

import { Wireframe } from '@/lib/types/database'
import { WireframeCard } from './WireframeCard'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface WireframeListProps {
  wireframes: Wireframe[]
  isLoading?: boolean
  error?: Error | null
  onClick: (wireframe: Wireframe) => void
  onDelete: (e: React.MouseEvent, id: string) => void
  onEdit?: (wireframe: Wireframe) => void
}

export function WireframeList({
  wireframes,
  isLoading,
  error,
  onClick,
  onDelete,
  onEdit,
}: WireframeListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-64 w-full" />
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
          Failed to load wireframes. Please try again later.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {wireframes.map((wireframe) => (
        <WireframeCard
          key={wireframe.id}
          wireframe={wireframe}
          onClick={() => onClick(wireframe)}
          onDelete={(e) => onDelete(e, wireframe.id)}
          onEdit={onEdit}
        />
      ))}
    </div>
  )
}
