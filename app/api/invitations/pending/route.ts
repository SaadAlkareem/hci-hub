import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createErrorResponse, createSuccessResponse } from '@/lib/api/invitations/utils'

/**
 * GET /api/invitations/pending
 * Get all pending invitations for the current authenticated user
 */
export async function GET(request: NextRequest) {
  try {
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

    if (!userEmail) {
      return NextResponse.json(
        createErrorResponse('NO_EMAIL', 'User email not found'),
        { status: 400 }
      )
    }

    // Get all pending invitations for this email
    const { data: invitations, error: invitationsError } = await supabase
      .from('project_invitations')
      .select(`
        *,
        projects (id, name, description),
        profiles:inviter_id (id, full_name, email)
      `)
      .eq('invitee_email', userEmail)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (invitationsError) {
      console.error('[Pending Invitations] Error fetching invitations:', invitationsError)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to fetch pending invitations'),
        { status: 500 }
      )
    }

    // Format response
    const formattedInvitations = (invitations || []).map((inv) => ({
      id: inv.id,
      projectId: inv.project_id,
      projectName: inv.projects?.name,
      projectDescription: inv.projects?.description,
      inviterId: inv.inviter_id,
      inviterName: inv.profiles?.full_name,
      inviterAvatar: null,
      inviterEmail: inv.profiles?.email,
      role: inv.role,
      status: inv.status,
      message: inv.message,
      expiresAt: inv.expires_at,
      createdAt: inv.created_at,
    }))

    return NextResponse.json(
      createSuccessResponse({
        invitations: formattedInvitations,
      })
    )
  } catch (error) {
    console.error('[Pending Invitations] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
