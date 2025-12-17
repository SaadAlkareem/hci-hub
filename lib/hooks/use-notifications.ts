// File: lib/hooks/use-notifications.ts

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { NotificationWithDetails } from '@/lib/types/database'

interface UseNotificationsOptions {
  /**
   * Whether to enable the query (defaults to true)
   */
  enabled?: boolean
}

interface UseNotificationsReturn {
  /**
   * Array of notifications with denormalized user and project data
   */
  notifications: NotificationWithDetails[]

  /**
   * Count of unread notifications (notifications from other users)
   */
  unreadCount: number

  /**
   * Total count of all notifications
   */
  totalCount: number

  /**
   * Loading state
   */
  isLoading: boolean

  /**
   * Error state
   */
  error: Error | null

  /**
   * Whether the query is currently fetching
   */
  isFetching: boolean
}

/**
 * Hook to fetch all notifications for the authenticated user with user and project information.
 *
 * Features:
 * - Fetches notifications with joined user/project data in a single query
 * - Calculates unread count (excludes creator_id === user_id)
 * - Orders by created_at DESC (newest first)
 * - Updates on page refresh (refetchOnMount: true)
 * - Uses Supabase client with RLS for security
 *
 * @param options - Optional configuration for the query
 * @returns Notification data with loading and error states
 */
export function useNotifications(options: UseNotificationsOptions = {}): UseNotificationsReturn {
  const { enabled = true } = options

  const queryResult = useQuery({
    queryKey: ['notifications'],
    queryFn: async (): Promise<{
      notifications: NotificationWithDetails[]
      unreadCount: number
      totalCount: number
    }> => {
      const supabase = createClient()

      // Get current user
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('User not authenticated')
      }

      // Fetch notifications with joined user and project data
      const { data: notificationsData, error: notificationsError } = await supabase
        .from('notifications')
        .select(`
          id,
          user_id,
          creator_id,
          project_id,
          entity_type,
          entity_count,
          action,
          created_at,
          creator:creator_id(full_name),
          project:project_id(name)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (notificationsError) {
        throw new Error(notificationsError.message)
      }

      // Transform the data to match NotificationWithDetails interface
      const notifications: NotificationWithDetails[] = (notificationsData || []).map((notification: {
        id: string
        user_id: string
        creator_id: string
        project_id: string
        entity_type: string
        entity_count: number
        action: string
        created_at: string
        creator: { full_name: string } | null
        project: { name: string } | null
      }) => ({
        id: notification.id,
        user_id: notification.user_id,
        creator_id: notification.creator_id,
        project_id: notification.project_id,
        entity_type: notification.entity_type,
        entity_count: notification.entity_count,
        action: notification.action,
        created_at: notification.created_at,
        creator_name: notification.creator?.full_name || 'Unknown User',
        project_name: notification.project?.name || 'Unknown Project',
      }))

      // Calculate unread count (notifications where creator_id !== user_id)
      const unreadCount = notifications.filter(n => n.creator_id !== user.id).length

      // Total count
      const totalCount = notifications.length

      return {
        notifications,
        unreadCount,
        totalCount,
      }
    },
    enabled,
    // Fetch fresh data when component mounts
    refetchOnMount: true,
    // Keep data fresh for 30 seconds
    staleTime: 30000,
    // Retry once on failure
    retry: 1,
  })

  return {
    notifications: queryResult.data?.notifications || [],
    unreadCount: queryResult.data?.unreadCount || 0,
    totalCount: queryResult.data?.totalCount || 0,
    isLoading: queryResult.isLoading,
    error: queryResult.error as Error | null,
    isFetching: queryResult.isFetching,
  }
}
