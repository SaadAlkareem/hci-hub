import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'

type RouteContext = {
  params: Promise<{ token: string }>
}

/**
 * GET /api/invitations/[token]
 * Get invitation details by token (public endpoint for invitation acceptance page)
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { token } = await context.params
    const supabase = await createClient()

    // Fetch invitation with project and inviter information
    const { data: invitation, error } = await supabase
      .from('project_invitations')
      .select(`
        id,
        invitee_email,
        status,
        role,
        message,
        expires_at,
        invited_at,
        project:projects(id, name, description),
        inviter:profiles!project_invitations_inviter_id_fkey(id, full_name, email)
      `)
      .eq('token', token)
      .single()

    if (error || !invitation) {
      return errorResponse('Invitation not found', 404)
    }

    // Check if invitation has expired
    const expiresAt = new Date(invitation.expires_at)
    const isExpired = expiresAt < new Date() || invitation.status === 'expired'

    // Check if invitation has been revoked
    if (invitation.status === 'revoked') {
      return errorResponse('Invitation has been revoked', 410, 'INVITATION_REVOKED')
    }

    // Check if invitation has already been accepted
    if (invitation.status === 'accepted') {
      return errorResponse('Invitation already accepted', 410, 'INVITATION_ACCEPTED')
    }

    // Check if invitation has been declined
    if (invitation.status === 'declined') {
      return errorResponse('Invitation was declined', 410, 'INVITATION_DECLINED')
    }

    // Check if invitation has expired
    if (isExpired) {
      // Update status to expired if not already
      if (invitation.status === 'pending') {
        await supabase
          .from('project_invitations')
          .update({ status: 'expired', updated_at: new Date().toISOString() })
          .eq('token', token)
      }
      return errorResponse('Invitation has expired', 410, 'INVITATION_EXPIRED')
    }

    return successResponse({
      invitation: {
        id: invitation.id,
        email: invitation.invitee_email,
        status: invitation.status,
        role: invitation.role,
        message: invitation.message,
        expires_at: invitation.expires_at,
        invited_at: invitation.invited_at,
        is_expired: isExpired,
        project: invitation.project,
        inviter: invitation.inviter,
      },
    })
  } catch (error) {
    console.error('Unexpected error in GET /api/invitations/[token]:', error)
    return errorResponse('Internal server error', 500)
  }
}
