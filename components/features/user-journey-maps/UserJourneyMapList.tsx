'use client'

import { UserJourneyMapCard } from './UserJourneyMapCard'
import { UserJourneyMap } from '@/lib/types/database'

interface UserJourneyMapListProps {
  journeyMaps: UserJourneyMap[]
  onViewMap?: (journeyMap: UserJourneyMap) => void
}

export function UserJourneyMapList({ journeyMaps, onViewMap }: UserJourneyMapListProps) {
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
