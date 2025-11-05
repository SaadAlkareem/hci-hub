'use client'

import { useUserJourneyMaps } from '@/lib/hooks/use-user-journey-maps'
import { UserJourneyMapCard } from './UserJourneyMapCard'
import { Skeleton } from '@/components/ui/skeleton'
import { UserJourneyMap } from '@/lib/types/database'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

interface UserJourneyMapListProps {
  projectId: string
  onViewMap?: (journeyMap: UserJourneyMap) => void
}

export function UserJourneyMapList({ projectId, onViewMap }: UserJourneyMapListProps) {
  const { data: journeyMaps, isLoading, error } = useUserJourneyMaps(projectId)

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
          Failed to load journey maps. Please try again later.
        </AlertDescription>
      </Alert>
    )
  }

  if (!journeyMaps || journeyMaps.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
          <span className="text-3xl">🗺️</span>
        </div>
        <h3 className="text-lg font-semibold mb-2">No journey maps yet</h3>
        <p className="text-muted-foreground mb-4">
          Create your first user journey map to visualize user experiences.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {journeyMaps.map((journeyMap) => (
        <UserJourneyMapCard
          key={journeyMap.id}
          journeyMap={journeyMap}
          onView={onViewMap}
        />
      ))}
    </div>
  )
}
