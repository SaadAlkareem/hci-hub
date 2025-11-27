import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  InvitationWithDetails,
  CreateEmailInvitationRequest,
  CreateInvitationResponse,
} from '@/lib/api/invitations/types'

/**
 * Hook to fetch email invitations for a project
 */
export function useInvitations(projectId: string, status?: string) {
  return useQuery({
    queryKey: ['invitations', projectId, status],
    queryFn: async () => {
      const url = new URL(`/api/projects/${projectId}/invitations/email`, window.location.origin)
      if (status) url.searchParams.set('status', status)

      const response = await fetch(url.toString())
      if (!response.ok) {
        throw new Error('Failed to fetch invitations')
      }
      const data = await response.json()
      return data.data.invitations as InvitationWithDetails[]
    },
    enabled: !!projectId,
  })
}

/**
 * Hook to send an email invitation
 */
export function useSendInvitation(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: CreateEmailInvitationRequest) => {
      const response = await fetch(`/api/projects/${projectId}/invitations/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to send invitation')
      }

      return response.json() as Promise<CreateInvitationResponse>
    },
    onSuccess: () => {
      // Invalidate invitations list to refetch
      queryClient.invalidateQueries({ queryKey: ['invitations', projectId] })
    },
  })
}

/**
 * Hook to fetch pending invitations for current user
 */
export function usePendingInvitations() {
  return useQuery({
    queryKey: ['invitations', 'pending'],
    queryFn: async () => {
      const response = await fetch('/api/invitations/pending')
      if (!response.ok) {
        throw new Error('Failed to fetch pending invitations')
      }
      const data = await response.json()
      return data.data.invitations as InvitationWithDetails[]
    },
  })
}

/**
 * Hook to accept an invitation
 */
export function useAcceptInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (invitationId: string) => {
      const response = await fetch(`/api/invitations/${invitationId}/accept`, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to accept invitation')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate pending invitations and projects list
      queryClient.invalidateQueries({ queryKey: ['invitations', 'pending'] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

/**
 * Hook to decline an invitation
 */
export function useDeclineInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (invitationId: string) => {
      const response = await fetch(`/api/invitations/${invitationId}/decline`, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to decline invitation')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate pending invitations
      queryClient.invalidateQueries({ queryKey: ['invitations', 'pending'] })
    },
  })
}

/**
 * Hook to cancel an invitation
 */
export function useCancelInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (invitationId: string) => {
      const response = await fetch(`/api/invitations/${invitationId}/cancel`, {
        method: 'PATCH',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to cancel invitation')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate invitations list to refetch
      queryClient.invalidateQueries({ queryKey: ['invitations'] })
    },
  })
}
