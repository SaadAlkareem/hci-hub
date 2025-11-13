'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, LayoutGrid, List } from 'lucide-react'
import {
  UserJourneyMapList,
  UserJourneyMapFormDialog,
  UserJourneyMapDetail,
  UserJourneyMapVisualEditable,
} from '@/components/features/user-journey-maps'
import { PDFExportButton } from '@/components/features/user-journey-maps/PDFExportButton'
import { UserJourneyMap } from '@/lib/types/database'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useParams } from 'next/navigation'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function UserJourneyMapsPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedMap, setSelectedMap] = useState<UserJourneyMap | null>(null)
  const [viewMode, setViewMode] = useState<'visual' | 'detailed'>('visual')
  const visualRef = useRef<HTMLDivElement>(null)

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
      <Dialog open={!!selectedMap} onOpenChange={(open) => !open && setSelectedMap(null)}>
        <DialogContent className="max-w-[90vw] max-h-[85vh] p-0 flex flex-col gap-0">
          <DialogHeader className="px-4 pt-4 pb-3 border-b shrink-0 space-y-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg">Journey Map</DialogTitle>
              <div className="flex items-center gap-2">
                {selectedMap && (
                  <PDFExportButton
                    journeyMap={selectedMap}
                    elementRef={visualRef}
                    variant="outline"
                    size="sm"
                  />
                )}
                <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as 'visual' | 'detailed')}>
                  <ToggleGroupItem value="visual" aria-label="Visual view" size="sm">
                    <LayoutGrid className="h-4 w-4 mr-1" />
                    Visual
                  </ToggleGroupItem>
                  <ToggleGroupItem value="detailed" aria-label="Detailed view" size="sm">
                    <List className="h-4 w-4 mr-1" />
                    Detailed
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </DialogHeader>
          {selectedMap && (
            <div className="flex-1 overflow-y-auto px-4 py-4" ref={visualRef} data-journey-map-visual>
              {viewMode === 'visual' ? (
                <UserJourneyMapVisualEditable
                  journeyMap={selectedMap}
                  projectId={projectId}
                  onSaveComplete={() => {
                    // Refresh the map or close dialog if needed
                  }}
                />
              ) : (
                <UserJourneyMapDetail journeyMap={selectedMap} />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
