import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isInvitationExpired, createErrorResponse, createSuccessResponse } from '@/lib/api/invitations/utils'

/**
 * POST /api/invitations/[invitationId]/accept
 * Accept a pending email invitation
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
      .select('*, projects (name)')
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

    // Check expiration
    if (isInvitationExpired(invitation.expires_at)) {
      await supabase
        .from('project_invitations')
        .update({ status: 'expired' })
        .eq('id', invitationId)

      return NextResponse.json(
        createErrorResponse('INVITATION_EXPIRED', 'This invitation has expired'),
        { status: 410 }
      )
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('project_members')
      .select('id')
      .eq('project_id', invitation.project_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingMember) {
      // Update invitation status but don't fail
      await supabase
        .from('project_invitations')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', invitationId)

      return NextResponse.json(
        createErrorResponse('ALREADY_MEMBER', 'You are already a member of this project'),
        { status: 409 }
      )
    }

    // Add user to project
    const { error: memberError } = await supabase
      .from('project_members')
      .insert({
        project_id: invitation.project_id,
        user_id: user.id,
        role: invitation.role,
        invited_by: invitation.inviter_id,
        invitation_source: 'email',
        invitation_accepted_at: new Date().toISOString(),
      })

    if (memberError) {
      console.error('[Invitation Accept] Error adding member:', memberError)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to join project'),
        { status: 500 }
      )
    }

    // Update invitation status
    await supabase
      .from('project_invitations')
      .update({ status: 'accepted', accepted_at: new Date().toISOString() })
      .eq('id', invitationId)

    return NextResponse.json(
      createSuccessResponse({
        projectId: invitation.project_id,
        projectName: invitation.projects?.name,
        role: invitation.role,
        joinedAt: new Date().toISOString(),
      }, 'Successfully joined the project')
    )
  } catch (error) {
    console.error('[Invitation Accept] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
