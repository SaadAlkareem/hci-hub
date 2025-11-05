// File: lib/hooks/use-user-stories.ts

import { useQuery } from '@tanstack/react-query'
import type { UserStory } from '@/lib/types/database'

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
 * Fetches all user stories for a specific project.
 */
export const useUserStories = (projectId: string) => {
  const queryKey = ['userStories', projectId]

  return useQuery<UserStory[]>({
    queryKey: queryKey,
    queryFn: () => {
      if (!projectId) {
        return Promise.resolve([])
      }
      // Note: This endpoint needs to be created
      return fetcher(`/api/projects/${projectId}/user-stories`)
    },
    enabled: !!projectId,
  })
}
