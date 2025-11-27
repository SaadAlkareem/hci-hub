import React from 'react'
import { Wireframe } from '@/lib/types/database'
import { FileText, Figma, Image as ImageIcon, Trash2, Eye } from 'lucide-react'

interface WireframeCardProps {
  wireframe: Wireframe
  onClick: () => void
  onDelete: (e: React.MouseEvent) => void
}

export function WireframeCard({ wireframe, onClick, onDelete }: WireframeCardProps) {
  // Storageの画像URLを生成
  const getImageUrl = (path: string) => {
    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!baseUrl) return ''
    return `${baseUrl}/storage/v1/object/public/wireframes/${path}`
  }

  // ファイルタイプに応じたアイコン/サムネイルを決定
  const renderThumbnail = () => {
    if (wireframe.type === 'upload' && wireframe.file_type === 'image' && wireframe.file_path) {
      return (
        <div className="w-full h-full relative bg-gray-100 dark:bg-gray-800">
          <img
            src={getImageUrl(wireframe.file_path)}
            alt={wireframe.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {/* ホバー時のオーバーレイ */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>
      )
    }

    // 画像以外の場合のアイコン表示
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-800/50 text-gray-400">
        {wireframe.file_type === 'pdf' ? (
          <FileText className="w-12 h-12 text-red-500" />
        ) : wireframe.type === 'figma' ? (
          <Figma className="w-12 h-12 text-purple-500" />
        ) : (
          <ImageIcon className="w-12 h-12" />
        )}
      </div>
    )
  }

  return (
    <div 
      className="group relative flex flex-col border rounded-lg overflow-hidden bg-white dark:bg-gray-900 hover:shadow-md transition-all cursor-pointer dark:border-gray-800"
      onClick={onClick}
    >
      {/* --- サムネイルエリア (アスペクト比 16:9) --- */}
      <div className="aspect-video w-full border-b dark:border-gray-800 overflow-hidden relative">
        {renderThumbnail()}
        
        {/* ホバー時に表示されるアクションボタン */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
          <button
            onClick={onDelete}
            className="p-1.5 bg-white text-red-600 rounded-md shadow-sm hover:bg-red-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-red-400 dark:hover:bg-gray-700"
            title="Delete wireframe"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* 真ん中に「View」ボタンを表示 */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <span className="bg-black/70 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
            <Eye className="w-3 h-3" /> View
          </span>
        </div>
      </div>

      {/* --- 情報エリア --- */}
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-medium text-sm text-gray-900 dark:text-gray-100 line-clamp-1">
              {wireframe.title}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {new Date(wireframe.created_at).toLocaleDateString()}
            </p>
          </div>
          <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-600 rounded border dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700">
            v{wireframe.version}
          </span>
        </div>

        {/* ユーザーストーリー紐付けバッジ */}
        {wireframe.user_story_id && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded w-fit">
            <FileText className="w-3 h-3" />
            Linked Story
          </div>
        )}
      </div>
    </div>
  )
}