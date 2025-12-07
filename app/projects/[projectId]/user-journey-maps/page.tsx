'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import {
  UserJourneyMapList,
  UserJourneyMapFormDialog,
} from '@/components/features/user-journey-maps'
import { FeaturePageLayout } from '@/components/shared/FeaturePageLayout'
import { useParams } from 'next/navigation'
import { useUserJourneyMaps } from '@/lib/hooks/use-user-journey-maps'
import { FeatureEmptyState } from '@/components/shared/FeatureEmptyState'
import { Map } from 'lucide-react'
import { TablePagination } from '@/components/ui/table-pagination'
import {useCurrentProject} from "@/lib/contexts/ProjectContext";

export default function UserJourneyMapsPage() {
  const params = useParams()
  const projectId = params.projectId as string
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 12

  const { project, isLoading: isLoadingProject } = useCurrentProject()
  const { data: journeyMaps, isLoading, error } = useUserJourneyMaps(project?.id || '')

  // Pagination logic
  const totalPages = journeyMaps ? Math.ceil(journeyMaps.length / pageSize) : 0
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const paginatedJourneyMaps = journeyMaps?.slice(startIndex, endIndex) || []

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
  }

  if (isLoadingProject) {
    return (
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Loading...</p>
        </div>
    )
  }

  return (
    <FeaturePageLayout
      title="User Journey Maps"
      description="Visualize user experiences across different touchpoints and stages"
      action={
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Journey Map
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-red-500">Error: {error instanceof Error ? error.message : 'Failed to load journey maps'}</p>
        </div>
      ) : !journeyMaps || journeyMaps.length === 0 ? (
        <FeatureEmptyState
          icon={Map}
          title="No journey maps yet"
          description="Create your first user journey map to visualize user experiences across different touchpoints and stages."
        />
      ) : (
        <div className="space-y-4">
          <UserJourneyMapList
            journeyMaps={paginatedJourneyMaps}
          />
          {journeyMaps.length > pageSize && (
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPreviousPage={handlePreviousPage}
              onNextPage={handleNextPage}
              canPreviousPage={currentPage > 1}
              canNextPage={currentPage < totalPages}
            />
          )}
        </div>
      )}

      {/* Create Dialog */}
      <UserJourneyMapFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={projectId}
      />
    </FeaturePageLayout>
  )
}
