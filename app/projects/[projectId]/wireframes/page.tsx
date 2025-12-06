'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { Plus, ArrowLeft, Layers } from 'lucide-react'
import {
  WireframeViewer,
  WireframeList,
  WireframeFormDialog,
} from '@/components/features/wireframes'
import { useWireframes, useDeleteWireframe } from '@/lib/hooks/use-wireframes'
import { FeaturePageLayout } from '@/components/shared/FeaturePageLayout'
import { FeatureEmptyState } from '@/components/shared/FeatureEmptyState'
import { Button } from '@/components/ui/button'
import { Wireframe } from '@/lib/types/database'
import { TablePagination } from '@/components/ui/table-pagination'
import { usePagination } from '@/lib/hooks/use-pagination'

export default function ProjectWireframesPage() {
  const params = useParams()
  const projectId = params.projectId as string

  const router = useRouter()
  const searchParams = useSearchParams()
  const currentPage = parseInt(searchParams.get('page') || '1', 10)

  // State management
  const [viewingWireframe, setViewingWireframe] = useState<Wireframe | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

  // --- データ取得 & 削除フック ---
  const { data: wireframes, isLoading, error } = useWireframes(projectId)
  const { mutate: deleteWireframe } = useDeleteWireframe(projectId)

  // Use pagination hook with 12 items per page
  const pagination = usePagination<Wireframe>({
    items: wireframes || [],
    itemsPerPage: 12,
    initialPage: currentPage,
  })

  // Update URL when pagination changes
  useEffect(() => {
    if (pagination.currentPage !== currentPage) {
      const params = new URLSearchParams(searchParams.toString())
      params.set('page', pagination.currentPage.toString())
      router.replace(`?${params.toString()}`, { scroll: false })
    }
  }, [pagination.currentPage, currentPage, router, searchParams])

  // --- イベントハンドラ ---
  
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (confirm('Are you sure you want to delete this wireframe?')) {
      deleteWireframe(id)
      if (viewingWireframe?.id === id) {
        setViewingWireframe(null)
      }
    }
  }

  // --- 画面レンダリング ---

  // 1. 詳細画面 (Viewer)
  if (viewingWireframe) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setViewingWireframe(null)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </button>
        <WireframeViewer wireframe={viewingWireframe} />
      </div>
    )
  }

  // List view
  return (
    <FeaturePageLayout
      title="Wireframes"
      description="Manage your low-fidelity designs and sketches"
      action={
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Wireframe
        </Button>
      }
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-red-500">Error: {error instanceof Error ? error.message : 'Failed to load wireframes'}</p>
        </div>
      ) : !wireframes || wireframes.length === 0 ? (
        <FeatureEmptyState
          icon={Layers}
          title="No wireframes yet"
          description="Upload your sketches or add Figma links to start documenting your design process."
        />
      ) : (
        <div className="space-y-4">
          <WireframeList
            wireframes={pagination.paginatedItems}
            onClick={(wireframe) => setViewingWireframe(wireframe)}
            onDelete={handleDelete}
          />
          {wireframes.length > 12 && (
            <TablePagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPreviousPage={pagination.previousPage}
              onNextPage={pagination.nextPage}
              canPreviousPage={pagination.canPreviousPage}
              canNextPage={pagination.canNextPage}
            />
          )}
        </div>
      )}

      {/* Create Wireframe Dialog */}
      <WireframeFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={projectId}
      />
    </FeaturePageLayout>
  )
}