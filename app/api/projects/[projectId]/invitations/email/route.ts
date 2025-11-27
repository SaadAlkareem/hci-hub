import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendInvitationEmail } from '@/lib/email'
import {
  generateInvitationToken,
  calculateExpirationDate,
  isValidEmail,
  isValidRole,
  sanitizeMessage,
  buildInvitationUrl,
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/api/invitations/utils'
import type {
  CreateEmailInvitationRequest,
  InvitationRole,
} from '@/lib/api/invitations/types'

/**
 * POST /api/projects/[projectId]/invitations/email
 * Create and send an email invitation
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      )
    }

    // Parse request body
    const body: CreateEmailInvitationRequest = await request.json()
    const { email, role, message, expiresIn = '7d' } = body

    // Validate input
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        createErrorResponse('INVALID_EMAIL', 'Invalid email address'),
        { status: 400 }
      )
    }

    if (!role || !isValidRole(role)) {
      return NextResponse.json(
        createErrorResponse('INVALID_ROLE', 'Invalid role specified'),
        { status: 400 }
      )
    }

    // Check if user is a member of the project with permission to invite
    const { data: membership, error: membershipError } = await supabase
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .single()

    // Also check if user is project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id, name, description')
      .eq('id', projectId)
      .single()

    if (projectError) {
      return NextResponse.json(
        createErrorResponse('PROJECT_NOT_FOUND', 'Project not found'),
        { status: 404 }
      )
    }

    const isOwner = project.user_id === user.id
    const isMember = membership && ['owner', 'editor', 'member'].includes(membership.role)

    if (!isOwner && !isMember) {
      return NextResponse.json(
        createErrorResponse(
          'FORBIDDEN',
          'You do not have permission to invite members to this project'
        ),
        { status: 403 }
      )
    }

    // Check if invitee is already a project member by email
    // Note: We check by email since the invitee might not have an account yet
    const { data: existingUserByEmail } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (existingUserByEmail) {
      const { data: existingMember } = await supabase
        .from('project_members')
        .select('id')
        .eq('project_id', projectId)
        .eq('user_id', existingUserByEmail.id)
        .maybeSingle()

      if (existingMember) {
        return NextResponse.json(
          createErrorResponse(
            'ALREADY_MEMBER',
            'This user is already a member of the project'
          ),
          { status: 409 }
        )
      }
    }

    // Check for existing pending invitation
    const { data: existingInvitation } = await supabase
      .from('project_invitations')
      .select('id, status')
      .eq('project_id', projectId)
      .eq('invitee_email', email)
      .eq('status', 'pending')
      .maybeSingle()

    if (existingInvitation) {
      return NextResponse.json(
        createErrorResponse(
          'INVITATION_EXISTS',
          'A pending invitation already exists for this email'
        ),
        { status: 409 }
      )
    }

    // Generate token and calculate expiration
    const token = generateInvitationToken()
    const expiresAt = calculateExpirationDate(expiresIn)
    const sanitizedMessage = sanitizeMessage(message)

    // Create invitation record
    const { data: invitation, error: invitationError } = await supabase
      .from('project_invitations')
      .insert({
        project_id: projectId,
        inviter_id: user.id,
        invitee_email: email,
        role,
        message: sanitizedMessage,
        token,
        expires_at: expiresAt,
        status: 'pending',
      })
      .select(
        `
        *,
        projects (name, description)
      `
      )
      .single()

    if (invitationError) {
      console.error('[Invitation API] Error creating invitation:', invitationError)
      return NextResponse.json(
        createErrorResponse(
          'DATABASE_ERROR',
          'Failed to create invitation',
          invitationError.message
        ),
        { status: 500 }
      )
    }

    // Get inviter profile
    const { data: inviterProfile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()

    // Send invitation email
    const invitationUrl = buildInvitationUrl(token)
    const emailResult = await sendInvitationEmail({
      to: email,
      inviterName: inviterProfile?.full_name || user.email || 'A team member',
      inviterEmail: inviterProfile?.email || user.email || '',
      projectName: project.name,
      projectDescription: project.description,
      role: role as InvitationRole,
      invitationUrl,
      message: sanitizedMessage,
    })

    if (!emailResult.success) {
      console.error('[Invitation API] Failed to send email:', emailResult.error)
      // Don't fail the request if email fails - invitation is still created
    }

    // Return success response
    return NextResponse.json(
      createSuccessResponse(
        {
          ...invitation,
          inviter_name: inviterProfile?.full_name,
          inviter_email: inviterProfile?.email,
          project_name: project.name,
          project_description: project.description,
        },
        'Invitation sent successfully'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('[Invitation API] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse(
        'INTERNAL_ERROR',
        'An unexpected error occurred',
        error instanceof Error ? error.message : 'Unknown error'
      ),
      { status: 500 }
    )
  }
}

/**
 * GET /api/projects/[projectId]/invitations/email
 * List all email invitations for a project
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        createErrorResponse('UNAUTHORIZED', 'Authentication required'),
        { status: 401 }
      )
    }

    // Check if user has access to the project
    const { data: project } = await supabase
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single()

    const { data: membership } = await supabase
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (!project || (project.user_id !== user.id && !membership)) {
      return NextResponse.json(
        createErrorResponse('FORBIDDEN', 'Access denied'),
        { status: 403 }
      )
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)

    // Build query
    let query = supabase
      .from('project_invitations')
      .select(
        `
        *,
        profiles:inviter_id (full_name, email)
      `,
        { count: 'exact' }
      )
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (status) {
      query = query.eq('status', status)
    }

    const { data: invitations, error, count } = await query

    if (error) {
      console.error('[Invitation API] Error fetching invitations:', error)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to fetch invitations'),
        { status: 500 }
      )
    }

    return NextResponse.json(
      createSuccessResponse({
        invitations: invitations || [],
        pagination: {
          total: count || 0,
          limit,
        },
      })
    )
  } catch (error) {
    console.error('[Invitation API] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
