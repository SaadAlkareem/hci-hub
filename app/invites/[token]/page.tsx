'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Loader2, AlertCircle, CheckCircle, Mail } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { InvitationCard } from '@/components/invitations/invitation-card'
import { useInvitationByToken, useRedeemInvitationLink } from '@/lib/hooks/invitations'
import { useUser } from '@/lib/hooks/useUser'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function InviteAcceptancePage() {
  const router = useRouter()
  const params = useParams()
  const token = params?.token as string
  const { user, loading: userLoading } = useUser()
  const { data: invitation, isLoading, error } = useInvitationByToken(token)
  const redeemMutation = useRedeemInvitationLink()
  const [isRedeeming, setIsRedeeming] = useState(false)

  // Handle automatic redemption for invitation links (not email invitations)
  useEffect(() => {
    // Only auto-redeem if:
    // 1. User is authenticated
    // 2. Invitation is loaded and is a link-based invitation (no invitee_email)
    // 3. Not already redeeming
    // 4. Haven't redeemed yet
    if (
      user &&
      invitation &&
      !invitation.invitee_email && // This indicates it's a link-based invitation
      !isRedeeming &&
      !redeemMutation.isSuccess
    ) {
      setIsRedeeming(true)
      redeemMutation
        .mutateAsync(token)
        .then(() => {
          toast.success('Successfully joined the project!', {
            description: `You're now a member of ${invitation.project_name}`,
          })
          // Redirect to project after a short delay
          setTimeout(() => {
            router.push(`/projects/${invitation.project_id}/dashboard`)
          }, 1500)
        })
        .catch((err) => {
          toast.error('Failed to join project', {
            description: err instanceof Error ? err.message : 'Please try again',
          })
        })
        .finally(() => {
          setIsRedeeming(false)
        })
    }
  }, [user, invitation, token, isRedeeming, redeemMutation, router])

  // Show loading state while checking auth or fetching invitation
  if (userLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">Loading invitation...</p>
        </div>
      </div>
    )
  }

  // Error state - invalid token or expired
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-6 w-6" />
              <CardTitle>Invalid Invitation</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>
                {error instanceof Error
                  ? error.message
                  : 'This invitation link is invalid or has expired.'}
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              Go to Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  // No invitation data
  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // User is not authenticated - show sign in prompt
  if (!user) {
    const returnUrl = `/invites/${token}`
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="h-6 w-6" />
              <CardTitle>Project Invitation</CardTitle>
            </div>
            <CardDescription>
              You&apos;ve been invited to join {invitation.project_name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {invitation.project_description && (
              <div className="rounded-lg bg-muted p-4">
                <p className="text-sm">{invitation.project_description}</p>
              </div>
            )}
            <Alert>
              <AlertTitle>Sign in required</AlertTitle>
              <AlertDescription>
                Please sign in or create an account to accept this invitation.
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button
              asChild
              className="w-full"
              size="lg"
            >
              <Link href={`/auth/login?redirect=${encodeURIComponent(returnUrl)}`}>
                Sign In to Accept
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full"
            >
              <Link href={`/auth/register?redirect=${encodeURIComponent(returnUrl)}`}>
                Create Account
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  // Show success state while redeeming link-based invitation
  if (isRedeeming || redeemMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto" />
          <p className="text-lg font-medium">Joining project...</p>
        </div>
      </div>
    )
  }

  // Show success state for redeemed link
  if (redeemMutation.isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-6 w-6" />
              <CardTitle>Successfully Joined!</CardTitle>
            </div>
            <CardDescription>
              You&apos;re now a member of {invitation.project_name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Redirecting to the project...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // User is authenticated - show invitation card for email invitations
  // (Link invitations auto-redeem above)
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">You&apos;ve Been Invited!</h1>
          <p className="text-muted-foreground mt-1">
            Review the invitation details below
          </p>
        </div>
        <InvitationCard
          invitation={invitation}
          onActionComplete={() => {
            // Optionally redirect or show success message
          }}
        />
      </div>
    </div>
  )
}
