import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import { z } from 'zod'

type RouteContext = {
  params: Promise<{ projectId: string; userId: string }>
}

const updateRoleSchema = z.object({
  role: z.enum(['owner', 'editor', 'viewer', 'member']),
})

/**
 * PATCH /api/projects/[id]/members/[userId]
 * Update a member's role in a project
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { projectId, userId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Parse request body
    const body = await request.json()

    // Validate request body
    const parseResult = updateRoleSchema.safeParse(body)

    if (!parseResult.success) {
      return errorResponse(
        `Validation error: ${parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        400
      )
    }

    const { role } = parseResult.data

    // Check if user is the project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single()

    if (projectError) {
      return errorResponse('Project not found', 404)
    }

    if (project.user_id !== user.id) {
      return errorResponse('Only project owners can update member roles', 403)
    }

    // Prevent changing the owner's role
    if (userId === project.user_id) {
      return errorResponse('Cannot change the project owner role', 400)
    }

    // Update member role
    const { data: member, error } = await supabase
      .from('project_members')
      .update({ role })
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) {
      console.error('Error updating project member role:', error)
      return errorResponse('Failed to update member role', 500)
    }

    return successResponse(member)
  } catch (error) {
    console.error('Unexpected error in PATCH /api/projects/[id]/members/[userId]:', error)
    return errorResponse('Internal server error', 500)
  }
}

/**
 * DELETE /api/projects/[id]/members/[userId]
 * Remove a member from a project
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { projectId, userId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Check if user is the project owner
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('user_id')
      .eq('id', projectId)
      .single()

    if (projectError) {
      return errorResponse('Project not found', 404)
    }

    if (project.user_id !== user.id) {
      return errorResponse('Only project owners can remove members', 403)
    }

    // Prevent removing the owner
    if (userId === project.user_id) {
      return errorResponse('Cannot remove the project owner', 400)
    }

    // Remove member
    const { error } = await supabase
      .from('project_members')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId)

    if (error) {
      console.error('Error removing project member:', error)
      return errorResponse('Failed to remove member', 500)
    }

    return successResponse({ success: true, user_id: userId })
  } catch (error) {
    console.error('Unexpected error in DELETE /api/projects/[id]/members/[userId]:', error)
    return errorResponse('Internal server error', 500)
  }
}
