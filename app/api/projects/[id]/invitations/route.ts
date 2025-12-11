import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import { sendInvitationEmail } from '@/lib/services/email-service'
import { z } from 'zod'
import { randomUUID } from 'crypto'

type RouteContext = {
  params: Promise<{ id: string }>
}

const createInvitationSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['owner', 'editor', 'viewer', 'member']).default('member'),
  message: z.string().max(500).optional().nullable(),
})

/**
 * GET /api/projects/[id]/invitations
 * Get all invitations for a project
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Verify user is project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id')
      .eq('id', id)
      .single()

    if (projectError || !project) {
      return errorResponse('Project not found', 404)
    }

    if (project.user_id !== user.id) {
      return errorResponse('You must be the project owner to view invitations', 403)
    }

    // Get status filter from query params
    const { searchParams } = new URL(request.url)
    const statusFilter = searchParams.get('status')

    // First, fetch invitations (exclude link-based invitations with placeholder emails)
    let query = supabase
      .from('project_invitations')
      .select('*')
      .eq('project_id', id)
      .not('invitee_email', 'like', '%@placeholder.local')
      .order('created_at', { ascending: false })

    if (statusFilter) {
      query = query.eq('status', statusFilter)
    }

    const { data: invitations, error } = await query

    if (error) {
      console.error('Error fetching project invitations:', error)
      return errorResponse('Failed to fetch invitations', 500)
    }

    // If no invitations, return empty array
    if (!invitations || invitations.length === 0) {
      return successResponse({ invitations: [] })
    }

    // Fetch inviter profiles separately
    const inviterIds = [...new Set(invitations.map(inv => inv.inviter_id))]
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, full_name, email')
      .in('id', inviterIds)

    if (profilesError) {
      console.error('Error fetching inviter profiles:', profilesError)
      // Return invitations without inviter details rather than failing completely
      return successResponse({ invitations })
    }

    // Map profiles to invitations
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || [])
    const invitationsWithInviter = invitations.map(inv => ({
      ...inv,
      inviter: profileMap.get(inv.inviter_id) || null,
    }))

    return successResponse({ invitations: invitationsWithInviter })
  } catch (error) {
    console.error('Unexpected error in GET /api/projects/[id]/invitations:', error)
    return errorResponse('Internal server error', 500)
  }
}

/**
 * POST /api/projects/[id]/invitations
 * Create and send a project invitation
 */
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Verify user is project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id, name')
      .eq('id', projectId)
      .single()

    if (projectError || !project) {
      return errorResponse('Project not found', 404)
    }

    if (project.user_id !== user.id) {
      return errorResponse('You must be the project owner to send invitations', 403)
    }

    // Parse and validate request body
    const body = await request.json()
    const parseResult = createInvitationSchema.safeParse(body)

    if (!parseResult.success) {
      return errorResponse(
        parseResult.error.errors[0]?.message || 'Invalid request data',
        400
      )
    }

    const { email, role, message } = parseResult.data

    // Normalize email to lowercase for consistent checking
    const normalizedEmail = email.toLowerCase()

    // Check if user with this email already exists in project_members
    const { data: existingMember } = await supabase
      .from('project_members')
      .select('id, profiles!inner(email)')
      .eq('project_id', projectId)
      .ilike('profiles.email', normalizedEmail)
      .single()

    if (existingMember) {
      return errorResponse('User is already a member of this project', 409)
    }

    // Check if pending invitation already exists for this email
    const { data: existingInvitation } = await supabase
      .from('project_invitations')
      .select('id')
      .eq('project_id', projectId)
      .ilike('invitee_email', normalizedEmail)
      .eq('status', 'pending')
      .single()

    if (existingInvitation) {
      return errorResponse('Pending invitation already exists for this email', 409)
    }

    // Generate unique token for invitation
    const token = randomUUID()

    // Get inviter profile for embedding in invitation
    const { data: inviterProfile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()

    const inviterName = inviterProfile?.full_name || 'Someone'
    const inviterEmail = inviterProfile?.email || ''

    // Create invitation with embedded project and inviter data
    const { data: invitation, error: createError } = await supabase
      .from('project_invitations')
      .insert({
        project_id: projectId,
        inviter_id: user.id,
        invitee_email: email,
        role,
        message: message || null,
        token,
        status: 'pending',
        // Embed project and inviter data for easy access
        project_name: project.name,
        project_description: project.description,
        inviter_name: inviterName,
        inviter_email: inviterEmail,
      })
      .select()
      .single()

    if (createError) {
      console.error('Error creating invitation:', createError)
      return errorResponse('Failed to create invitation', 500)
    }

    // Send invitation email only if it's a real email (not a placeholder for link-based invites)
    const isLinkBasedInvite = email.includes('@placeholder.local')

    if (!isLinkBasedInvite) {
      try {
        const acceptUrl = `${request.headers.get('origin')}/invitations/${token}/accept`

        await sendInvitationEmail({
          to: email,
          inviterName,
          projectName: project.name,
          acceptUrl,
          message: message || null,
        })
      } catch (emailError) {
        console.error('Error sending invitation email:', emailError)
        // Delete the invitation if email fails
        await supabase
          .from('project_invitations')
          .delete()
          .eq('id', invitation.id)

        return errorResponse('Failed to send invitation email', 500)
      }
    }

    return successResponse({
      invitation: {
        id: invitation.id,
        project_id: invitation.project_id,
        email: invitation.invitee_email,
        status: invitation.status,
        role: invitation.role,
        token: invitation.token,
        invited_at: invitation.invited_at,
        expires_at: invitation.expires_at,
      },
    }, 201)
  } catch (error) {
    console.error('Unexpected error in POST /api/projects/[id]/invitations:', error)
    return errorResponse('Internal server error', 500)
  }
}
