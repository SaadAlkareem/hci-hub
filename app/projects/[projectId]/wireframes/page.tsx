'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, ArrowLeft, Loader2, Layers } from 'lucide-react'
import { WireframeViewer, WireframeCard } from '@/components/features/wireframes'
import { useWireframes, useDeleteWireframe } from '@/lib/hooks/use-wireframes'
import { Wireframe } from '@/lib/types/database'

export default function ProjectWireframesPage() {
  const params = useParams()
  const projectId = params.projectId as string // URLからプロジェクトIDを取得

  // --- 状態管理 (State) ---
  // 現在表示しているワイヤーフレーム (詳細画面用)
  const [viewingWireframe, setViewingWireframe] = useState<Wireframe | null>(null)
  // 作成モードかどうか
  const [isCreating, setIsCreating] = useState(false)
  
  // --- データ取得 & 削除フック ---
  const { data: wireframes, isLoading, error } = useWireframes(projectId)
  const { mutate: deleteWireframe } = useDeleteWireframe(projectId)

  // --- イベントハンドラ ---
  
  // 削除ボタンが押された時
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation() // カードのクリックイベントを止める
    if (confirm('Are you sure you want to delete this wireframe?')) {
      deleteWireframe(id)
      // もし削除したものが表示中だったら、一覧に戻す
      if (viewingWireframe?.id === id) {
        setViewingWireframe(null)
      }
    }
  }

  // 作成完了時の処理
  const handleCreateSuccess = () => {
    setIsCreating(false)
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

  // 2. 作成画面 (Form) - Temporarily disabled until WireframeForm component is implemented
  if (isCreating) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center gap-2">
          <button
            onClick={() => setIsCreating(false)}
            className="p-2 hover:bg-gray-100 rounded-full dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Add New Wireframe</h1>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg border dark:border-gray-800 shadow-sm">
          <p className="text-gray-500">WireframeForm component needs to be implemented</p>
          <button
            onClick={() => setIsCreating(false)}
            className="mt-4 px-4 py-2 text-sm text-gray-600 border rounded hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  // 3. 一覧画面 (List)
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Layers className="w-6 h-6 text-gray-500" />
            Wireframes
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Manage your low-fidelity designs and sketches
          </p>
        </div>
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Wireframe
        </button>
      </div>

      {wireframes && wireframes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wireframes.map((wireframe) => (
            <WireframeCard
              key={wireframe.id}
              wireframe={wireframe}
              onClick={() => setViewingWireframe(wireframe)}
              onDelete={(e) => handleDelete(e, wireframe.id)}
            />
          ))}
        </div>
      ) : (
        // 空の状態 (Empty State)
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <Layers className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No wireframes yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
            Upload your sketches or add Figma links to start documenting your design process.
          </p>
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-700 font-medium shadow-sm"
          >
            Add your first wireframe
          </button>
        </div>
      )}
    </div>
  )
}