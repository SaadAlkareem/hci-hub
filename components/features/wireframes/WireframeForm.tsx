'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Upload, Link as LinkIcon, Loader2 } from 'lucide-react'
import { FileDropzone } from '@/components/ui/file-dropzone' // 先ほど作ったもの
import { useCreateWireframe } from '@/lib/hooks/use-wireframes' // Phase 5で作ったもの
import { CreateWireframeData } from '@/lib/types/database' // Phase 2で作ったもの

interface WireframeFormProps {
  projectId: string
  onSuccess?: () => void
  onCancel?: () => void
}

export function WireframeForm({ projectId, onSuccess, onCancel }: WireframeFormProps) {
  const [mode, setMode] = useState<'upload' | 'figma'>('upload')
  const { mutate: createWireframe, isPending } = useCreateWireframe(projectId)
  
  const { 
    register, 
    handleSubmit, 
    setValue, 
    watch, 
    formState: { errors },
    reset
  } = useForm<CreateWireframeData>({
    defaultValues: {
      type: 'upload',
      version: 1
    }
  })

  // フォーム送信時の処理
  const onSubmit = (data: CreateWireframeData) => {
    // データの整形（モードに合わせて不要なデータを消すなど）
    const submitData = {
      ...data,
      type: mode,
      // uploadモードならfigma_urlは送らない、逆も然り
      figma_url: mode === 'figma' ? data.figma_url : undefined,
      file: mode === 'upload' ? data.file : undefined
    }

    createWireframe(submitData, {
      onSuccess: () => {
        reset()
        if (onSuccess) onSuccess()
      }
    })
  }

  // ファイル選択時の処理
  const handleFileSelect = (file: File) => {
    setValue('file', file, { shouldValidate: true })
  }

  const selectedFile = watch('file')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* --- モード切替タブ --- */}
      <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <button
          type="button"
          onClick={() => {
            setMode('upload')
            setValue('type', 'upload')
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
            mode === 'upload' 
              ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Upload className="w-4 h-4" />
          Upload File
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('figma')
            setValue('type', 'figma')
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
            mode === 'figma' 
              ? 'bg-white dark:bg-gray-700 shadow-sm text-purple-600 dark:text-purple-400' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <LinkIcon className="w-4 h-4" />
          Figma Link
        </button>
      </div>

      {/* --- メイン入力エリア --- */}
      <div className="space-y-4">
        {/* タイトル入力 */}
        <div>
          <label className="block text-sm font-medium mb-1">Title <span className="text-red-500">*</span></label>
          <input
            {...register('title', { required: 'Title is required' })}
            className="w-full p-2 border rounded-md dark:bg-gray-900 dark:border-gray-700"
            placeholder="e.g. Homepage Draft v1"
          />
          {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
        </div>

        {/* ファイルアップロード または Figma URL入力 */}
        <div>
          <label className="block text-sm font-medium mb-1">
            {mode === 'upload' ? 'Wireframe File' : 'Figma URL'} <span className="text-red-500">*</span>
          </label>
          
          {mode === 'upload' ? (
            // Upload Mode
            <div className="space-y-2">
              <FileDropzone
                onFileSelect={handleFileSelect}
                selectedFile={selectedFile}
                onClear={() => setValue('file', undefined)}
              />
              {/* 隠しinputでバリデーションを効かせる */}
              <input 
                type="hidden" 
                {...register('file', { required: mode === 'upload' && 'File is required' })} 
              />
              {errors.file && <p className="text-red-500 text-xs mt-1">{errors.file.message}</p>}
            </div>
          ) : (
            // Figma Mode
            <div>
              <input
                {...register('figma_url', { 
                  required: mode === 'figma' && 'Figma URL is required',
                  pattern: {
                    value: /https:\/\/([\w\.-]+\.)?figma.com\/(file|design|proto)\/.+/,
                    message: 'Please enter a valid Figma URL'
                  }
                })}
                className="w-full p-2 border rounded-md dark:bg-gray-900 dark:border-gray-700"
                placeholder="https://www.figma.com/file/..."
              />
              {errors.figma_url && <p className="text-red-500 text-xs mt-1">{errors.figma_url.message}</p>}
            </div>
          )}
        </div>

        {/* 説明文 (任意) */}
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full p-2 border rounded-md dark:bg-gray-900 dark:border-gray-700"
            placeholder="Add notes about this wireframe..."
          />
        </div>

        {/* バージョン (任意) */}
        <div className="w-1/3">
          <label className="block text-sm font-medium mb-1">Version</label>
          <input
            type="number"
            {...register('version')}
            min={1}
            className="w-full p-2 border rounded-md dark:bg-gray-900 dark:border-gray-700"
          />
        </div>
      </div>

      {/* --- アクションボタン --- */}
      <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {isPending ? 'Saving...' : 'Save Wireframe'}
        </button>
      </div>
    </form>
  )
}