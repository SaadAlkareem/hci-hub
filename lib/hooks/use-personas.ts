// File: lib/hooks/use-personas.ts

import { useQuery } from '@tanstack/react-query'
import type { Persona } from '@/lib/types/database'
import { isMockMode } from '@/lib/config/environment'
import { mockPersonas } from '@/lib/mocks/user-journey-data'

// Helper function to fetch data from our API
const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) {
    const errorBody = await res.json()
    throw new Error(errorBody.error || 'Failed to fetch data')
  }
  const json = await res.json()
  return json.data
}

/**
 * Fetches all personas for a specific project.
 * Uses mock data when API_MODE is 'mock', otherwise fetches from API.
 */
export const usePersonas = (projectId: string) => {
  const queryKey = ['personas', projectId]

  return useQuery<Persona[]>({
    queryKey: queryKey,
    queryFn: () => {
      if (!projectId) {
        return Promise.resolve([])
      }

      // Use mock data in mock mode
      if (isMockMode()) {
        return Promise.resolve(mockPersonas)
      }

      // Use production API in production mode
      return fetcher(`/api/projects/${projectId}/personas`)
    },
    enabled: !!projectId,
  })
}
