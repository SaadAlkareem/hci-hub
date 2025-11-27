import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  InvitationLinkWithDetails,
  CreateInvitationLinkRequest,
  CreateLinkResponse,
} from '@/lib/api/invitations/types'

/**
 * Hook to fetch invitation links for a project
 */
export function useInvitationLinks(projectId: string, isActive?: boolean) {
  return useQuery({
    queryKey: ['invitation-links', projectId, isActive],
    queryFn: async () => {
      const url = new URL(`/api/projects/${projectId}/invitations/link`, window.location.origin)
      if (isActive !== undefined) url.searchParams.set('isActive', String(isActive))

      const response = await fetch(url.toString())
      if (!response.ok) {
        throw new Error('Failed to fetch invitation links')
      }
      const data = await response.json()
      return data.data.links as InvitationLinkWithDetails[]
    },
    enabled: !!projectId,
  })
}

/**
 * Hook to create an invitation link
 */
export function useCreateInvitationLink(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (request: CreateInvitationLinkRequest) => {
      const response = await fetch(`/api/projects/${projectId}/invitations/link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to create invitation link')
      }

      return response.json() as Promise<CreateLinkResponse>
    },
    onSuccess: () => {
      // Invalidate invitation links list
      queryClient.invalidateQueries({ queryKey: ['invitation-links', projectId] })
    },
  })
}

/**
 * Hook to redeem an invitation link
 */
export function useRedeemInvitationLink() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (token: string) => {
      const response = await fetch(`/api/invites/${token}/redeem`, {
        method: 'POST',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to redeem invitation link')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate projects list
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

/**
 * Hook to update an invitation link
 */
export function useUpdateLink() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ linkId, request }: { linkId: string; request: { is_active?: boolean; expires_at?: string; max_uses?: number | null } }) => {
      const response = await fetch(`/api/invitations/link/${linkId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to update invitation link')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate invitation links list
      queryClient.invalidateQueries({ queryKey: ['invitation-links'] })
    },
  })
}

/**
 * Hook to delete an invitation link
 */
export function useDeleteLink() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (linkId: string) => {
      const response = await fetch(`/api/invitations/link/${linkId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Failed to delete invitation link')
      }

      return response.json()
    },
    onSuccess: () => {
      // Invalidate invitation links list
      queryClient.invalidateQueries({ queryKey: ['invitation-links'] })
    },
  })
}

/**
 * Hook to fetch invitation details by token
 */
export function useInvitationByToken(token: string) {
  return useQuery({
    queryKey: ['invitation', 'token', token],
    queryFn: async () => {
      const response = await fetch(`/api/invites/${token}`)
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || 'Invalid invitation')
      }
      return response.json().then((data) => data.data)
    },
    enabled: !!token,
    retry: false,
  })
}
