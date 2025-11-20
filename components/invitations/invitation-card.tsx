'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { Check, X, Loader2, Mail, Calendar, Shield } from 'lucide-react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useAcceptInvitation, useDeclineInvitation } from '@/lib/hooks/invitations'
import type { InvitationWithDetails } from '@/lib/api/invitations/types'

interface InvitationCardProps {
  invitation: InvitationWithDetails
  onActionComplete?: () => void
}

export function InvitationCard({ invitation, onActionComplete }: InvitationCardProps) {
  const router = useRouter()
  const [actionTaken, setActionTaken] = useState(false)
  const acceptMutation = useAcceptInvitation()
  const declineMutation = useDeclineInvitation()

  const isLoading = acceptMutation.isPending || declineMutation.isPending
  const isDisabled = isLoading || actionTaken

  const handleAccept = async () => {
    try {
      await acceptMutation.mutateAsync(invitation.id)
      setActionTaken(true)
      toast.success('Invitation accepted!', {
        description: `You've joined ${invitation.project_name}`,
      })

      // Redirect to project after a short delay
      setTimeout(() => {
        router.push(`/projects/${invitation.project_id}/dashboard`)
      }, 1000)

      onActionComplete?.()
    } catch (error) {
      toast.error('Failed to accept invitation', {
        description: error instanceof Error ? error.message : 'Please try again',
      })
    }
  }

  const handleDecline = async () => {
    try {
      await declineMutation.mutateAsync(invitation.id)
      setActionTaken(true)
      toast.success('Invitation declined')
      onActionComplete?.()
    } catch (error) {
      toast.error('Failed to decline invitation', {
        description: error instanceof Error ? error.message : 'Please try again',
      })
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner':
        return 'default'
      case 'editor':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    if (email) {
      return email.slice(0, 2).toUpperCase()
    }
    return '??'
  }

  const isExpired = invitation.expires_at && new Date(invitation.expires_at) < new Date()

  return (
    <Card className={actionTaken ? 'opacity-60' : ''}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{invitation.project_name}</CardTitle>
            {invitation.project_description && (
              <CardDescription className="mt-2">
                {invitation.project_description}
              </CardDescription>
            )}
          </div>
          <Badge variant={getRoleBadgeVariant(invitation.role)}>
            <Shield className="mr-1 h-3 w-3" />
            {invitation.role}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Inviter Information */}
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={undefined} alt={invitation.inviter_name} />
            <AvatarFallback>
              {getInitials(invitation.inviter_name, invitation.inviter_email)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">
              {invitation.inviter_name || invitation.inviter_email}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {invitation.inviter_email}
            </p>
          </div>
        </div>

        {/* Invitation Details */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Invited {format(new Date(invitation.created_at), 'MMM d, yyyy')}
            </span>
          </div>
          {invitation.expires_at && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                Expires {format(new Date(invitation.expires_at), 'MMM d, yyyy')}
              </span>
            </div>
          )}
        </div>

        {/* Personal Message */}
        {invitation.message && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-sm italic">&quot;{invitation.message}&quot;</p>
          </div>
        )}

        {/* Expired Warning */}
        {isExpired && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3">
            <p className="text-sm text-destructive font-medium">
              This invitation has expired
            </p>
          </div>
        )}

        {/* Action Taken Feedback */}
        {actionTaken && (
          <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-3">
            <p className="text-sm text-green-700 dark:text-green-400 font-medium">
              {acceptMutation.isSuccess ? 'Invitation accepted!' : 'Invitation declined'}
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-3">
        <Button
          onClick={handleAccept}
          disabled={isDisabled || isExpired}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          size="lg"
        >
          {acceptMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Accepting...
            </>
          ) : (
            <>
              <Check className="mr-2 h-4 w-4" />
              Accept Invitation
            </>
          )}
        </Button>
        <Button
          onClick={handleDecline}
          disabled={isDisabled || isExpired}
          variant="destructive"
          className="flex-1"
          size="lg"
        >
          {declineMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Declining...
            </>
          ) : (
            <>
              <X className="mr-2 h-4 w-4" />
              Decline
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
