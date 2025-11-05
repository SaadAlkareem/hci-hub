'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import {
  UserJourneyMapList,
  UserJourneyMapFormDialog,
  UserJourneyMapDetail,
} from '@/components/features/user-journey-maps'
import { UserJourneyMap } from '@/lib/types/database'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { useParams } from 'next/navigation'

export default function UserJourneyMapsPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedMap, setSelectedMap] = useState<UserJourneyMap | null>(null)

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

      {/* Detail Sheet */}
      <Sheet open={!!selectedMap} onOpenChange={(open) => !open && setSelectedMap(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Journey Map Details</SheetTitle>
          </SheetHeader>
          {selectedMap && (
            <div className="mt-6">
              <UserJourneyMapDetail journeyMap={selectedMap} />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
