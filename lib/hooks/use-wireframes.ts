import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Wireframe, CreateWireframeData, UpdateWireframeData } from '@/lib/types/database'

// 1. ワイヤーフレーム一覧を取得するフック
export function useWireframes(projectId: string) {
  return useQuery({
    queryKey: ['wireframes', projectId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/wireframes`)
      if (!response.ok) throw new Error('Failed to fetch wireframes')
      return response.json() as Promise<Wireframe[]>
    },
    enabled: !!projectId, // projectIdがある時だけ実行
  })
}

// 2. 新しいワイヤーフレームを作成（アップロード）するフック
export function useCreateWireframe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateWireframeData) => {
      // JSONではなく、FormDataオブジェクトを作成して送信します
      const formData = new FormData()
      
      formData.append('title', data.title)
      formData.append('type', data.type)
      
      if (data.description) formData.append('description', data.description)
      if (data.version) formData.append('version', data.version.toString())
      if (data.user_story_id) formData.append('user_story_id', data.user_story_id)

      // タイプに応じたデータの追加
      if (data.type === 'upload' && data.file) {
        formData.append('file', data.file)
      } else if (data.type === 'figma' && data.figma_url) {
        formData.append('figma_url', data.figma_url)
      }

      const response = await fetch(`/api/projects/${projectId}/wireframes`, {
        method: 'POST',
        body: formData, // ここでFormDataを渡すのが重要！
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create wireframe')
      }
      
      return response.json() as Promise<Wireframe>
    },
    onSuccess: () => {
      // 成功したら一覧を再取得して画面を更新
      queryClient.invalidateQueries({ queryKey: ['wireframes', projectId] })
    },
  })
}

// 3. ワイヤーフレームを削除するフック
export function useDeleteWireframe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (wireframeId: string) => {
      const response = await fetch(`/api/projects/${projectId}/wireframes/${wireframeId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete wireframe')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wireframes', projectId] })
    },
  })
}

// 4. ワイヤーフレーム情報を更新するフック
export function useUpdateWireframe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ 
      wireframeId, 
      data 
    }: { 
      wireframeId: string; 
      data: UpdateWireframeData 
    }) => {
      const response = await fetch(`/api/projects/${projectId}/wireframes/${wireframeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to update wireframe')
      return response.json() as Promise<Wireframe>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wireframes', projectId] })
    },
  })
}