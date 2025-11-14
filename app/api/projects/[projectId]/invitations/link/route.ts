import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  generateInvitationToken,
  calculateExpirationDate,
  isValidRole,
  buildInvitationUrl,
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/api/invitations/utils'
import type { CreateInvitationLinkRequest } from '@/lib/api/invitations/types'

/**
 * POST /api/projects/[projectId]/invitations/link
 * Generate a shareable invitation link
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
    const body: CreateInvitationLinkRequest = await request.json()
    const { role, expiresIn = '7d', maxUses } = body

    // Validate role (owner role not allowed for links)
    if (!role || !isValidRole(role)) {
      return NextResponse.json(
        createErrorResponse('INVALID_ROLE', 'Invalid role specified'),
        { status: 400 }
      )
    }

    if (role === 'owner') {
      return NextResponse.json(
        createErrorResponse(
          'INVALID_ROLE',
          'Cannot create invitation links with owner role'
        ),
        { status: 400 }
      )
    }

    // Validate maxUses if provided
    if (maxUses !== undefined && (maxUses < 1 || !Number.isInteger(maxUses))) {
      return NextResponse.json(
        createErrorResponse('INVALID_MAX_USES', 'Max uses must be a positive integer'),
        { status: 400 }
      )
    }

    // Check if user is a member of the project with permission to invite
    const { data: membership } = await supabase
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', user.id)
      .single()

    // Also check if user is project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id, name')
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
          'You do not have permission to create invitation links for this project'
        ),
        { status: 403 }
      )
    }

    // Generate token and calculate expiration
    const token = generateInvitationToken()
    const expiresAt = calculateExpirationDate(expiresIn)

    // Create invitation link record
    const { data: link, error: linkError } = await supabase
      .from('invitation_links')
      .insert({
        project_id: projectId,
        creator_id: user.id,
        role,
        token,
        expires_at: expiresAt,
        is_active: true,
        usage_count: 0,
        max_uses: maxUses || null,
      })
      .select()
      .single()

    if (linkError) {
      console.error('[Invitation Link API] Error creating link:', linkError)
      return NextResponse.json(
        createErrorResponse(
          'DATABASE_ERROR',
          'Failed to create invitation link',
          linkError.message
        ),
        { status: 500 }
      )
    }

    // Get creator profile
    const { data: creatorProfile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()

    // Build full invitation URL
    const invitationUrl = buildInvitationUrl(token)

    // Return success response
    return NextResponse.json(
      createSuccessResponse(
        {
          ...link,
          creator_name: creatorProfile?.full_name,
          creator_email: creatorProfile?.email,
          project_name: project.name,
          invitation_url: invitationUrl,
        },
        'Invitation link created successfully'
      ),
      { status: 201 }
    )
  } catch (error) {
    console.error('[Invitation Link API] Unexpected error:', error)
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
 * GET /api/projects/[projectId]/invitations/link
 * List all invitation links for a project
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
      .select('user_id, name')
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
    const isActive = searchParams.get('isActive')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)

    // Build query
    let query = supabase
      .from('invitation_links')
      .select(
        `
        *,
        profiles:creator_id (full_name, email)
      `,
        { count: 'exact' }
      )
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (isActive !== null) {
      query = query.eq('is_active', isActive === 'true')
    }

    const { data: links, error, count } = await query

    if (error) {
      console.error('[Invitation Link API] Error fetching links:', error)
      return NextResponse.json(
        createErrorResponse('DATABASE_ERROR', 'Failed to fetch invitation links'),
        { status: 500 }
      )
    }

    // Add invitation URLs to each link
    const linksWithUrls = (links || []).map((link) => ({
      ...link,
      creator_name: link.profiles?.full_name,
      creator_email: link.profiles?.email,
      project_name: project.name,
      invitation_url: buildInvitationUrl(link.token),
    }))

    return NextResponse.json(
      createSuccessResponse({
        links: linksWithUrls,
        pagination: {
          total: count || 0,
          limit,
        },
      })
    )
  } catch (error) {
    console.error('[Invitation Link API] Unexpected error:', error)
    return NextResponse.json(
      createErrorResponse('INTERNAL_ERROR', 'An unexpected error occurred'),
      { status: 500 }
    )
  }
}
