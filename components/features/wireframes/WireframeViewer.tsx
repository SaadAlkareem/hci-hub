import React from 'react'
import { Wireframe } from '@/lib/types/database'
import { formatFileSize } from '@/lib/utils/upload'
import { Download, ExternalLink, Calendar, User, FileText } from 'lucide-react'

interface WireframeViewerProps {
  wireframe: Wireframe
}

export function WireframeViewer({ wireframe }: WireframeViewerProps) {
  // Supabase Storageの公開URLを構築
  // 環境変数 NEXT_PUBLIC_SUPABASE_URL が設定されている前提です
  const getStorageUrl = (path: string) => {
    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!baseUrl) return ''
    return `${baseUrl}/storage/v1/object/public/wireframes/${path}`
  }

  const fileUrl = wireframe.file_path ? getStorageUrl(wireframe.file_path) : ''

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 rounded-lg shadow-sm overflow-hidden border dark:border-gray-800">
      {/* --- ヘッダー部分 (タイトル・メタデータ) --- */}
      <div className="p-4 border-b dark:border-gray-800 flex justify-between items-start bg-gray-50 dark:bg-gray-800/50">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-bold bg-blue-100 text-blue-700 rounded-full">
              v{wireframe.version}
            </span>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {wireframe.title}
            </h2>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-2">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{new Date(wireframe.created_at).toLocaleDateString()}</span>
            </div>
            {/* ユーザーストーリーと紐付いている場合 */}
            {wireframe.user_story_id && (
              <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                <FileText className="w-3 h-3" />
                <span>Linked to User Story</span>
              </div>
            )}
          </div>

          {wireframe.description && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {wireframe.description}
            </p>
          )}
        </div>

        {/* アクションボタン (ダウンロード / Figmaを開く) */}
        <div className="flex gap-2">
          {wireframe.type === 'upload' && fileUrl && (
            <a
              href={fileUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border rounded-md hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              <Download className="w-4 h-4" />
              Download
            </a>
          )}

          {wireframe.type === 'figma' && wireframe.figma_url && (
            <a
              href={wireframe.figma_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700"
            >
              <ExternalLink className="w-4 h-4" />
              Open in Figma
            </a>
          )}
        </div>
      </div>

      {/* --- メインコンテンツエリア (ビューア) --- */}
      <div className="flex-1 bg-gray-100 dark:bg-gray-950 relative overflow-auto flex items-center justify-center p-4 min-h-[400px]">
        
        {/* 1. 画像の場合 */}
        {wireframe.type === 'upload' && wireframe.file_type === 'image' && (
          <img
            src={fileUrl}
            alt={wireframe.title}
            className="max-w-full max-h-[800px] object-contain shadow-lg rounded-sm bg-white"
          />
        )}

        {/* 2. PDFの場合 */}
        {wireframe.type === 'upload' && wireframe.file_type === 'pdf' && (
          <div className="w-full h-full min-h-[600px]">
             <iframe
              src={`${fileUrl}#toolbar=0`}
              className="w-full h-full rounded shadow-lg bg-white"
              title={wireframe.title}
            />
            {/* モバイルなどでiframeが見られない場合のフォールバック */}
            <div className="mt-2 text-center text-sm text-gray-500 md:hidden">
              <a href={fileUrl} target="_blank" rel="noreferrer" className="underline">
                Click here if PDF doesn't load
              </a>
            </div>
          </div>
        )}

        {/* 3. Figmaの場合 */}
        {wireframe.type === 'figma' && wireframe.figma_embed_url && (
          <iframe
            src={wireframe.figma_embed_url}
            className="w-full h-full min-h-[600px] rounded shadow-lg bg-white border-0"
            allowFullScreen
          />
        )}
      </div>
    </div>
  )
}