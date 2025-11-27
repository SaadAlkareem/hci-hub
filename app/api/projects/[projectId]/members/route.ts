import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import { z } from 'zod'
import type { ProjectMember } from '@/lib/types/database'

type RouteContext = {
  params: Promise<{ projectId: string }>
}

const addMemberSchema = z.object({
  user_id: z.string().uuid('Invalid user ID'),
  role: z.enum(['owner', 'editor', 'viewer', 'member']).optional().default('member'),
})

/**
 * GET /api/projects/[id]/members
 * Get all members of a project
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { projectId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Fetch members first
    const { data: projectMembers, error: membersError } = await supabase
      .from('project_members')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })

    if (membersError) {
      console.error('Error fetching project members:', membersError)
      return errorResponse('Failed to fetch project members', 500)
    }

    if (!projectMembers || projectMembers.length === 0) {
      return successResponse({ members: [] })
    }

    // Fetch profiles for all members
    const userIds = projectMembers.map((pm: { user_id: string }) => pm.user_id)
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .in('id', userIds)

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError)
      // Continue without profiles rather than failing completely
    }

    // Create a map of profiles by user_id for quick lookup
    const profilesMap = new Map()
    if (profiles) {
      profiles.forEach((profile: { id: string }) => {
        profilesMap.set(profile.id, profile)
      })
    }

    // Combine members with their profiles
    const membersWithProfiles = projectMembers.map((pm: Record<string, unknown>) => ({
      id: pm.id,
      project_id: pm.project_id,
      user_id: pm.user_id,
      role: pm.role,
      joined_at: pm.joined_at,
      created_at: pm.created_at,
      updated_at: pm.updated_at,
      invited_by: pm.invited_by || null,
      invitation_source: pm.invitation_source || null,
      invitation_accepted_at: pm.invitation_accepted_at || null,
      profile: profilesMap.get(pm.user_id) || null,
      inviter_profile: null, // TODO: Fetch inviter profiles if invited_by exists
    }))

    return successResponse({ members: membersWithProfiles })
  } catch (error) {
    console.error('Unexpected error in GET /api/projects/[id]/members:', error)
    return errorResponse('Internal server error', 500)
  }
}

/**
 * POST /api/projects/[id]/members
 * Add a member to a project
 */
export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { projectId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Parse request body
    const body = await request.json()

    // Validate request body
    const parseResult = addMemberSchema.safeParse(body)

    if (!parseResult.success) {
      return errorResponse(
        `Validation error: ${parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        400
      )
    }

    const { user_id, role } = parseResult.data

    // Check if user is the project owner (RLS will enforce this automatically, but we can check explicitly)
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single()

    if (projectError) {
      return errorResponse('Project not found', 404)
    }

    if (project.user_id !== user.id) {
      return errorResponse('Only project owners can add members', 403)
    }

    // Add member
    const { data: member, error } = await supabase
      .from('project_members')
      .insert({
        project_id: projectId,
        user_id,
        role,
      })
      .select()
      .single()

    if (error) {
      // Check for duplicate member error
      if (error.code === '23505') {
        return errorResponse('User is already a member of this project', 409)
      }
      console.error('Error adding project member:', error)
      return errorResponse('Failed to add member', 500)
    }

    return successResponse(member as ProjectMember, 201)
  } catch (error) {
    console.error('Unexpected error in POST /api/projects/[id]/members:', error)
    return errorResponse('Internal server error', 500)
  }
}
