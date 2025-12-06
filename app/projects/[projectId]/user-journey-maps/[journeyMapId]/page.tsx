'use client'

import { useState, useMemo } from 'react'
import { useParams } from 'next/navigation'
import { BackButton } from '@/components/ui/back-button'
import { UserJourneyMapVisualEditable } from '@/components/features/user-journey-maps'
import { PDFExportButton } from '@/components/features/user-journey-maps/PDFExportButton'
import { useUserJourneyMaps } from '@/lib/hooks/use-user-journey-maps'
import { usePersonas } from '@/lib/hooks/use-personas'
import { useUserStories } from '@/lib/hooks/use-user-stories'
import { UserJourneyMap, UserJourneyMapWithTimeline } from '@/lib/types/database'
import { Loader2 } from 'lucide-react'

export default function UserJourneyMapDetailPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const journeyMapId = params.journeyMapId as string
  const [currentJourneyMap, setCurrentJourneyMap] = useState<UserJourneyMap | null>(null)

  // NEW: track whether the editable view is in edit mode
  const [isEditing, setIsEditing] = useState(false)

  // Fetch data
  const { data: journeyMaps, isLoading, error } = useUserJourneyMaps(projectId)
  const { data: personas = [] } = usePersonas(projectId)
  const { data: userStoriesData } = useUserStories(projectId)

  // Find the selected journey map
  const selectedMap = journeyMaps?.find(map => map.id === journeyMapId)

  // Get the persona for the selected journey map
  const activeMap = currentJourneyMap || selectedMap
  const persona = useMemo(() => {
    if (!activeMap) return null
    return personas.find(p => p.id === activeMap.persona_id) || null
  }, [activeMap, personas])

  // Get user stories from timeline
  const timelineUserStories = useMemo(() => {
    if (!activeMap) return []
    const userStories = userStoriesData?.items ?? []
    const journeyMapWithTimeline = activeMap as UserJourneyMapWithTimeline
    if (!journeyMapWithTimeline.timeline || journeyMapWithTimeline.timeline.length === 0) {
      return []
    }
    const sortedTimeline = [...journeyMapWithTimeline.timeline].sort((a, b) => a.position - b.position)
    return sortedTimeline
      .map(entry => userStories.find(story => story.id === entry.user_story_id))
      .filter(Boolean) as typeof userStories
  }, [activeMap, userStoriesData?.items])

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <BackButton />
        </div>
        <div className="flex items-center justify-center py-12">
          <p className="text-red-500">Error: {error instanceof Error ? error.message : 'Failed to load journey map'}</p>
        </div>
      </div>
    )
  }

  if (!selectedMap) {
    return (
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <BackButton />
        </div>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Journey map not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full py-4 px-2 sm:px-3 lg:px-4">
      {/* Buttons bleiben im DOM, werden bei Edit invisible, damit Titel-Position exakt gleich bleibt */}
      <div className="mb-4 flex items-center gap-3 px-2">
        <div className={isEditing ? 'invisible pointer-events-none' : ''}>
          <BackButton />
        </div>
        <div className={`${isEditing ? 'invisible pointer-events-none' : ''}`}>
          {(currentJourneyMap || selectedMap) && (
            <PDFExportButton
              journeyMap={currentJourneyMap || selectedMap}
              persona={persona}
              userStories={timelineUserStories}
            />
          )}
        </div>
      </div>
      <UserJourneyMapVisualEditable
        journeyMap={selectedMap}
        projectId={projectId}
        onSaveComplete={() => {
          // Optionally refresh or show success message
        }}
        onJourneyMapChange={(updatedMap) => setCurrentJourneyMap(updatedMap)}
        onEditingChange={(editing) => setIsEditing(editing)} // <-- hier wird der Edit-Status empfangen
      />
    </div>
  )
}
