'use client'

import { useUserJourneyMaps } from '@/lib/hooks/use-user-journey-maps'
import { useUserJourneyMapsLocal } from '@/lib/hooks/use-user-journey-maps-local'
import { UserJourneyMapCard } from './UserJourneyMapCard'
import { Skeleton } from '@/components/ui/skeleton'
import { UserJourneyMap } from '@/lib/types/database'
import { AlertCircle, Map } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { USE_LOCAL_STORAGE } from '@/lib/config/environment'

interface UserJourneyMapListProps {
  projectId: string
  onViewMap?: (journeyMap: UserJourneyMap) => void
  onExportPDF?: (journeyMap: UserJourneyMap) => void
}

export function UserJourneyMapList({ projectId, onViewMap, onExportPDF }: UserJourneyMapListProps) {
  // Use LocalStorage or Supabase based on config
  const supabaseQuery = useUserJourneyMaps(projectId)
  const localQuery = useUserJourneyMapsLocal(projectId)
  const { data: journeyMaps, isLoading, error } = USE_LOCAL_STORAGE ? localQuery : supabaseQuery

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
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="rounded-full bg-muted p-6 mb-6">
          <Map className="h-16 w-16 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No journey maps yet</h3>
        <p className="text-muted-foreground max-w-md">
          Create your first user journey map to visualize user experiences across different touchpoints and stages.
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
          onExportPDF={onExportPDF}
        />
      ))}
    </div>
  )
}
