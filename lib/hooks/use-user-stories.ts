import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  UserStory,
  ApiResponse,
  PaginatedResponse,
} from '@/lib/types/database'
import type {
  GetUserStoriesQuery,
  CreateUserStoryInput,
  UpdateUserStoryInput,
} from '@/lib/validations/user-story'

// Query Keys
export const userStoryKeys = {
  all: ['user-stories'] as const,
  lists: () => [...userStoryKeys.all, 'list'] as const,
  list: (projectId: string, filters: Partial<GetUserStoriesQuery>) =>
    [...userStoryKeys.lists(), projectId, filters] as const,
  details: () => [...userStoryKeys.all, 'detail'] as const,
  detail: (projectId: string, storyId: string) =>
    [...userStoryKeys.details(), projectId, storyId] as const,
}

// API Functions
async function fetchUserStories(
  projectId: string,
  params: Partial<GetUserStoriesQuery> = {}
) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value))
    }
  })

  const res = await fetch(
    `/api/projects/${projectId}/user-stories?${searchParams.toString()}`
  )
  if (!res.ok) {
    throw new Error('Failed to fetch user stories')
  }
  const data: ApiResponse<PaginatedResponse<UserStory>> = await res.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.data!
}

async function fetchUserStory(projectId: string, storyId: string) {
  const res = await fetch(`/api/projects/${projectId}/user-stories/${storyId}`)
  if (!res.ok) {
    throw new Error('Failed to fetch user story')
  }
  const data: ApiResponse<UserStory> = await res.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.data!
}

async function createUserStory(projectId: string, input: CreateUserStoryInput) {
  const res = await fetch(`/api/projects/${projectId}/user-stories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!res.ok) {
    const errorData: ApiResponse<null> = await res.json()
    throw new Error(errorData.error?.message || 'Failed to create user story')
  }

  const data: ApiResponse<UserStory> = await res.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.data!
}

async function updateUserStory(
  projectId: string,
  storyId: string,
  input: UpdateUserStoryInput
) {
  const res = await fetch(`/api/projects/${projectId}/user-stories/${storyId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!res.ok) {
    const errorData: ApiResponse<null> = await res.json()
    throw new Error(errorData.error?.message || 'Failed to update user story')
  }

  const data: ApiResponse<UserStory> = await res.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.data!
}

async function deleteUserStory(projectId: string, storyId: string) {
  const res = await fetch(`/api/projects/${projectId}/user-stories/${storyId}`, {
    method: 'DELETE',
  })

  if (!res.ok) {
    const errorData: ApiResponse<null> = await res.json()
    throw new Error(errorData.error?.message || 'Failed to delete user story')
  }

  const data: ApiResponse<{ message: string }> = await res.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  return data.data!
}

// Hooks
export function useUserStories(
  projectId: string,
  filters: Partial<GetUserStoriesQuery> = {},
  options: { enabled?: boolean } = {}
) {
  return useQuery({
    queryKey: userStoryKeys.list(projectId, filters),
    queryFn: () => fetchUserStories(projectId, filters),
    enabled: options.enabled !== undefined ? options.enabled : !!projectId,
  })
}

export function useUserStory(projectId: string, storyId: string) {
  return useQuery({
    queryKey: userStoryKeys.detail(projectId, storyId),
    queryFn: () => fetchUserStory(projectId, storyId),
    enabled: !!projectId && !!storyId,
  })
}

export function useCreateUserStory(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateUserStoryInput) =>
      createUserStory(projectId, input),
    onSuccess: () => {
      // Invalidate and refetch user story lists
      queryClient.invalidateQueries({ queryKey: userStoryKeys.lists() })
      toast.success('User story created successfully')
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create user story')
    },
  })
}

export function useUpdateUserStory(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ storyId, data }: { storyId: string; data: UpdateUserStoryInput }) =>
      updateUserStory(projectId, storyId, data),
    onMutate: async ({ storyId, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: userStoryKeys.detail(projectId, storyId),
      })

      // Snapshot the previous value
      const previousStory = queryClient.getQueryData(
        userStoryKeys.detail(projectId, storyId)
      )

      // Optimistically update to the new value
      queryClient.setQueryData(
        userStoryKeys.detail(projectId, storyId),
        (old: UserStory | undefined) => {
          if (!old) return old
          return { ...old, ...data }
        }
      )

      return { previousStory }
    },
    onSuccess: (data, variables) => {
      // Update the specific user story in cache with server response
      queryClient.setQueryData(
        userStoryKeys.detail(projectId, variables.storyId),
        data
      )
      // Invalidate lists to reflect changes
      queryClient.invalidateQueries({ queryKey: userStoryKeys.lists() })
      toast.success('User story updated successfully')
    },
    onError: (error: Error, variables, context) => {
      // Rollback to previous value on error
      if (context?.previousStory) {
        queryClient.setQueryData(
          userStoryKeys.detail(projectId, variables.storyId),
          context.previousStory
        )
      }
      toast.error(error.message || 'Failed to update user story')
    },
  })
}

export function useDeleteUserStory(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (storyId: string) => deleteUserStory(projectId, storyId),
    onMutate: async (storyId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: userStoryKeys.lists() })

      // Snapshot the previous value
      const previousLists = queryClient.getQueriesData({
        queryKey: userStoryKeys.lists(),
      })

      // Optimistically remove from all list queries
      queryClient.setQueriesData<PaginatedResponse<UserStory>>(
        { queryKey: userStoryKeys.lists() },
        (old) => {
          if (!old) return old
          return {
            ...old,
            items: old.items.filter((story) => story.id !== storyId),
            pagination: {
              ...old.pagination,
              total: old.pagination.total - 1,
            },
          }
        }
      )

      return { previousLists }
    },
    onSuccess: (data, storyId) => {
      // Remove from cache
      queryClient.removeQueries({
        queryKey: userStoryKeys.detail(projectId, storyId),
      })
      // Invalidate lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: userStoryKeys.lists() })
      toast.success('User story deleted successfully')
    },
    onError: (error: Error, storyId, context) => {
      // Rollback to previous lists on error
      if (context?.previousLists) {
        context.previousLists.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      toast.error(error.message || 'Failed to delete user story')
    },
  })
}
