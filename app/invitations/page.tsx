'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Inbox, Loader2 } from 'lucide-react'
import { InvitationCard } from '@/components/invitations/invitation-card'
import { usePendingInvitations } from '@/lib/hooks/invitations'
import { useUser } from '@/lib/hooks/useUser'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function PendingInvitationsPage() {
  const router = useRouter()
  const { user, loading: userLoading } = useUser()
  const { data: invitations, isLoading, error, refetch } = usePendingInvitations()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/auth/login?redirect=/invitations')
    }
  }, [user, userLoading, router])

  // Show loading state while checking auth or fetching invitations
  if (userLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Pending Invitations</h1>
          <p className="text-muted-foreground mt-2">
            Review and respond to your project invitations
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border rounded-xl p-6">
                <div className="space-y-4">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error loading invitations</AlertTitle>
            <AlertDescription>
              {error instanceof Error ? error.message : 'Failed to load invitations'}
            </AlertDescription>
          </Alert>
        )}

        {/* Empty State */}
        {!isLoading && !error && invitations?.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Inbox className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">No pending invitations</h2>
            <p className="text-muted-foreground max-w-md">
              You don&apos;t have any pending project invitations at the moment. When someone
              invites you to join their project, it will appear here.
            </p>
          </div>
        )}

        {/* Invitations List */}
        {!isLoading && !error && invitations && invitations.length > 0 && (
          <div className="space-y-6">
            {invitations.map((invitation) => (
              <InvitationCard
                key={invitation.id}
                invitation={invitation}
                onActionComplete={() => refetch()}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
