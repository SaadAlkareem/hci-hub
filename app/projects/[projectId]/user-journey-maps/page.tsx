'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import {
  UserJourneyMapList,
  UserJourneyMapFormDialog,
  UserJourneyMapVisualEditable,
} from '@/components/features/user-journey-maps'
import { PDFExportButton } from '@/components/features/user-journey-maps/PDFExportButton'
import { UserJourneyMap, UserJourneyMapWithTimeline } from '@/lib/types/database'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useParams } from 'next/navigation'
import { usePersonas } from '@/lib/hooks/use-personas'
import { useUserStories } from '@/lib/hooks/use-user-stories'

export default function UserJourneyMapsPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedMap, setSelectedMap] = useState<UserJourneyMap | null>(null)
  const [currentJourneyMap, setCurrentJourneyMap] = useState<UserJourneyMap | null>(null)

  // Fetch persona and user stories for PDF export
  const { data: personas = [] } = usePersonas(projectId)
  const { data: userStoriesData } = useUserStories(projectId)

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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Journey Maps</h1>
          <p className="text-muted-foreground mt-1">
            Visualize user experiences across different touchpoints and stages
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Journey Map
        </Button>
      </div>

      {/* Journey Map List */}
      <UserJourneyMapList
        projectId={projectId}
        onViewMap={(map) => setSelectedMap(map)}
      />

      {/* Create Dialog */}
      <UserJourneyMapFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={projectId}
      />

      {/* Detail Dialog - Centered Modal */}
      <Dialog open={!!selectedMap} onOpenChange={(open) => {
        if (!open) {
          setSelectedMap(null)
          setCurrentJourneyMap(null)
        }
      }}>
        <DialogContent className="max-w-[90vw] max-h-[85vh] p-0 flex flex-col gap-0">
          <DialogHeader className="px-4 pt-4 pb-3 border-b shrink-0 space-y-0">
            <div className="flex items-center justify-between pr-8">
              <DialogTitle className="text-lg">Journey Map</DialogTitle>
              {(currentJourneyMap || selectedMap) && (
                <PDFExportButton
                  journeyMap={currentJourneyMap || selectedMap!}
                  persona={persona}
                  userStories={timelineUserStories}
                  variant="outline"
                  size="sm"
                />
              )}
            </div>
          </DialogHeader>
          {selectedMap && (
            <div className="flex-1 overflow-y-auto px-4 py-4" data-journey-map-visual>
              <UserJourneyMapVisualEditable
                journeyMap={selectedMap}
                projectId={projectId}
                onSaveComplete={() => {
                  // Refresh the map or close dialog if needed
                }}
                onJourneyMapChange={(updatedMap) => setCurrentJourneyMap(updatedMap)}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
