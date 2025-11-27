import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isInvitationExpired, createErrorResponse, createSuccessResponse } from '@/lib/api/invitations/utils'

/**
 * GET /api/invites/[token]
 * Get invitation details by token (public endpoint)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params
    const supabase = await createClient()

    // Try to find email invitation first
    const { data: emailInvitation } = await supabase
      .from('project_invitations')
      .select(`
        *,
        projects (name, description),
        profiles:inviter_id (full_name, email)
      `)
      .eq('token', token)
      .single()

    if (emailInvitation) {
      // Check if expired or not pending
      if (emailInvitation.status !== 'pending') {
        return NextResponse.json(
          createErrorResponse('INVITATION_NOT_AVAILABLE', `Invitation has been ${emailInvitation.status}`),
          { status: 410 }
        )
      }

      if (isInvitationExpired(emailInvitation.expires_at)) {
        return NextResponse.json(
          createErrorResponse('INVITATION_EXPIRED', 'This invitation has expired'),
          { status: 410 }
        )
      }

      return NextResponse.json(
        createSuccessResponse({
          invitationType: 'email',
          projectId: emailInvitation.project_id,
          projectName: emailInvitation.projects?.name,
          projectDescription: emailInvitation.projects?.description,
          inviterName: emailInvitation.profiles?.full_name,
          inviterAvatar: null,
          role: emailInvitation.role,
          expiresAt: emailInvitation.expires_at,
          isExpired: false,
          requiresAuth: true,
        })
      )
    }

    // Try to find invitation link
    const { data: invitationLink } = await supabase
      .from('invitation_links')
      .select(`
        *,
        projects (name, description),
        profiles:creator_id (full_name, email)
      `)
      .eq('token', token)
      .single()

    if (invitationLink) {
      // Check if active and not expired
      if (!invitationLink.is_active) {
        return NextResponse.json(
          createErrorResponse('LINK_DISABLED', 'This invitation link has been disabled'),
          { status: 410 }
        )
      }

      if (isInvitationExpired(invitationLink.expires_at)) {
        return NextResponse.json(
          createErrorResponse('LINK_EXPIRED', 'This invitation link has expired'),
          { status: 410 }
        )
      }

      if (invitationLink.max_uses && invitationLink.usage_count >= invitationLink.max_uses) {
        return NextResponse.json(
          createErrorResponse('LINK_MAX_USES_REACHED', 'This invitation link has reached its maximum uses'),
          { status: 410 }
        )
      }

      return NextResponse.json(
        createSuccessResponse({
          invitationType: 'link',
          projectId: invitationLink.project_id,
          projectName: invitationLink.projects?.name,
          projectDescription: invitationLink.projects?.description,
          inviterName: invitationLink.profiles?.full_name,
          inviterAvatar: null,
          role: invitationLink.role,
          expiresAt: invitationLink.expires_at,
          isExpired: false,
          requiresAuth: true,
        })
      )
    }

    // No invitation found
    return NextResponse.json(
      createErrorResponse('INVITATION_NOT_FOUND', 'Invalid invitation token'),
      { status: 404 }
    )
  } catch (error) {
    console.error('[Invitation Token API] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}

/**
 * POST /api/invites/[token]/redeem
 * Redeem an invitation link and join the project
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params
    const supabase = await createClient()

    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      )
    }

    // Find invitation link
    const { data: link, error: linkError } = await supabase
      .from('invitation_links')
      .select('*, projects (name)')
      .eq('token', token)
      .single()

    if (linkError || !link) {
      return NextResponse.json(
        createErrorResponse('LINK_NOT_FOUND', 'Invalid invitation link'),
        { status: 404 }
      )
    }

    // Validate link
    if (!link.is_active) {
      return NextResponse.json(
        createErrorResponse('LINK_DISABLED', 'This invitation link has been disabled'),
        { status: 410 }
      )
    }

    if (isInvitationExpired(link.expires_at)) {
      return NextResponse.json(
        createErrorResponse('LINK_EXPIRED', 'This invitation link has expired'),
        { status: 410 }
      )
    }

    if (link.max_uses && link.usage_count >= link.max_uses) {
      return NextResponse.json(
        createErrorResponse('LINK_MAX_USES_REACHED', 'This invitation link has reached its maximum uses'),
        { status: 410 }
      )
    }

    // Check if user is already a member
    const { data: existingMember } = await supabase
      .from('project_members')
      .select('id')
      .eq('project_id', link.project_id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (existingMember) {
      return NextResponse.json(
        createErrorResponse('ALREADY_MEMBER', 'You are already a member of this project'),
        { status: 409 }
      )
    }

    // Add user to project
    const { error: memberError } = await supabase
      .from('project_members')
      .insert({
        project_id: link.project_id,
        user_id: user.id,
        role: link.role,
        invited_by: link.creator_id,
        invitation_source: 'link',
        invitation_accepted_at: new Date().toISOString(),
      })

    if (memberError) {
      console.error('[Invitation Redeem] Error adding member:', memberError)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to join project'),
        { status: 500 }
      )
    }

    // Increment usage count
    await supabase
      .from('invitation_links')
      .update({ usage_count: link.usage_count + 1 })
      .eq('id', link.id)

    return NextResponse.json(
      createSuccessResponse({
        projectId: link.project_id,
        projectName: link.projects?.name,
        role: link.role,
        joinedAt: new Date().toISOString(),
      }, 'Successfully joined the project via invitation link')
    )
  } catch (error) {
    console.error('[Invitation Redeem] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
