// File: lib/hooks/use-personas.ts

import { useQuery } from '@tanstack/react-query'
import type { Persona } from '@/lib/types/database'

// Helper function to fetch data from our API
const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) {
    const errorBody = await res.json()
    throw new Error(errorBody.error || 'Failed to fetch data')
  }
  return res.json()
}

/**
 * Fetches all personas for a specific project.
 */
export const usePersonas = (projectId: string) => {
  const queryKey = ['personas', projectId]

  return useQuery<Persona[]>({
    queryKey: queryKey,
    queryFn: () => {
      if (!projectId) {
        return Promise.resolve([])
      }
      // Note: This endpoint needs to be created
      return fetcher(`/api/projects/${projectId}/personas`)
    },
    enabled: !!projectId,
  })
}
