import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createErrorResponse, createSuccessResponse } from '@/lib/api/invitations/utils'

/**
 * POST /api/invitations/[invitationId]/decline
 * Decline a pending email invitation
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ invitationId: string }> }
) {
  try {
    const { invitationId } = await params
    const supabase = await createClient()

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      )
    }

    // Get user's email
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('id', user.id)
      .single()

    const userEmail = profile?.email || user.email

    // Find invitation
    const { data: invitation, error: invitationError } = await supabase
      .from('project_invitations')
      .select('*')
      .eq('id', invitationId)
      .single()

    if (invitationError || !invitation) {
      return NextResponse.json(
        createErrorResponse('INVITATION_NOT_FOUND', 'Invitation not found'),
        { status: 404 }
      )
    }

    // Verify invitation is for this user
    if (invitation.invitee_email !== userEmail) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'This invitation is not for you'),
        { status: 403 }
      )
    }

    // Check status
    if (invitation.status !== 'pending') {
      return NextResponse.json(
        createErrorResponse('INVITATION_NOT_PENDING', `Invitation has already been ${invitation.status}`),
        { status: 400 }
      )
    }

    // Update invitation status
    const { error: updateError } = await supabase
      .from('project_invitations')
      .update({ status: 'declined', declined_at: new Date().toISOString() })
      .eq('id', invitationId)

    if (updateError) {
      console.error('[Invitation Decline] Error updating status:', updateError)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to decline invitation'),
        { status: 500 }
      )
    }

    return NextResponse.json(
      createSuccessResponse(null, 'Invitation declined successfully')
    )
  } catch (error) {
    console.error('[Invitation Decline] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
