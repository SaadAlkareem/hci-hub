'use client'

import { Mockup } from '@/lib/types/database'
import { MockupCard } from './MockupCard'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface MockupListProps {
  mockups: Mockup[]
  isLoading?: boolean
  error?: Error | null
  onView: (mockup: Mockup) => void
  onEdit: (mockup: Mockup) => void
  onDelete: (mockup: Mockup) => void
}

export function MockupList({
  mockups,
  isLoading,
  error,
  onView,
  onEdit,
  onDelete,
}: MockupListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          Failed to load mockups. Please try again later.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {mockups.map((mockup) => (
        <MockupCard
          key={mockup.id}
          mockup={mockup}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
