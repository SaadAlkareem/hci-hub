'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, LayoutGrid, List, FileDown } from 'lucide-react'
import {
  UserJourneyMapList,
  UserJourneyMapFormDialog,
  UserJourneyMapDetail,
  UserJourneyMapVisualEditable,
} from '@/components/features/user-journey-maps'
import { UserJourneyMap } from '@/lib/types/database'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useParams } from 'next/navigation'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { previewJourneyMapPDF } from '@/lib/utils/pdf-generator'
import { useToast } from '@/hooks/use-toast'

export default function UserJourneyMapsPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const { toast } = useToast()
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedMap, setSelectedMap] = useState<UserJourneyMap | null>(null)
  const [viewMode, setViewMode] = useState<'visual' | 'detailed'>('visual')
  const visualRef = useRef<HTMLDivElement>(null)

  const handleExportPDF = async (journeyMap: UserJourneyMap) => {
    try {
      // If dialog is open and showing this map, use the ref
      if (selectedMap?.id === journeyMap.id && visualRef.current) {
        console.log('Exporting PDF for open dialog, ref exists:', !!visualRef.current)
        await previewJourneyMapPDF(visualRef.current, journeyMap)
        toast({
          title: 'Success',
          description: 'PDF opened in new tab',
        })
      } else {
        // Open the dialog first, then export
        console.log('Opening dialog first before export')
        setSelectedMap(journeyMap)
        setViewMode('visual')
        // Wait for dialog to render
        setTimeout(async () => {
          try {
            if (visualRef.current) {
              console.log('Ref available after timeout, exporting...')
              await previewJourneyMapPDF(visualRef.current, journeyMap)
              toast({
                title: 'Success',
                description: 'PDF opened in new tab',
              })
            } else {
              console.error('Ref not available after timeout')
              toast({
                title: 'Error',
                description: 'Could not capture journey map. Please try again.',
                variant: 'destructive',
              })
            }
          } catch (error) {
            console.error('PDF export error (timeout):', error)
            toast({
              title: 'Error',
              description: error instanceof Error ? error.message : 'Failed to generate PDF',
              variant: 'destructive',
            })
          }
        }, 1000)
      }
    } catch (error) {
      console.error('PDF export error:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate PDF',
        variant: 'destructive',
      })
    }
  }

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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => selectedMap && handleExportPDF(selectedMap)}
                >
                  <FileDown className="h-4 w-4 mr-2" />
                  Export PDF
                </Button>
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
            <div className="flex-1 overflow-y-auto px-4 py-4" ref={visualRef}>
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
