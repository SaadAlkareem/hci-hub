'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, ArrowLeft, Loader2, Layers } from 'lucide-react'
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

export default function ProjectWireframesPage() {
  const params = useParams()
  const projectId = params.projectId as string

  // State management
  const [viewingWireframe, setViewingWireframe] = useState<Wireframe | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  
  // --- データ取得 & 削除フック ---
  const { data: wireframes, isLoading, error } = useWireframes(projectId)
  const { mutate: deleteWireframe } = useDeleteWireframe(projectId)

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

  // ローディング中
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    )
  }

  // エラー発生時
  if (error) {
    return (
      <div className="p-4 text-red-500 bg-red-50 rounded-lg">
        Error loading wireframes. Please try again.
      </div>
    )
  }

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
      {wireframes && wireframes.length > 0 ? (
        <WireframeList
          wireframes={wireframes}
          isLoading={isLoading}
          error={error}
          onClick={(wireframe) => setViewingWireframe(wireframe)}
          onDelete={handleDelete}
        />
      ) : (
        !isLoading && !error && (
          <FeatureEmptyState
            icon={Layers}
            title="No wireframes yet"
            description="Upload your sketches or add Figma links to start documenting your design process."
            actionLabel="Create Wireframe"
            onAction={() => setCreateDialogOpen(true)}
          />
        )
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