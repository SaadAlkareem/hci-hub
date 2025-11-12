import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import { updateUserStorySchema, type UpdateUserStoryInput } from '@/lib/validations/user-story'
import type { UserStory } from '@/lib/types/database'

type RouteContext = {
  params: Promise<{ id: string; storyId: string }>
}

/**
 * GET /api/projects/[id]/user-stories/[storyId]
 * Retrieve a specific user story by ID
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId, storyId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Fetch user story
    const { data: userStory, error } = await supabase
      .from('user_stories')
      .select('*')
      .eq('id', storyId)
      .eq('project_id', projectId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return errorResponse('User story not found', 404)
      }
      console.error('Error fetching user story:', error)
      return errorResponse('Failed to fetch user story', 500)
    }

    return successResponse(userStory as UserStory)
  } catch (error) {
    console.error('Unexpected error in GET /api/projects/[projectId]/user-stories/[storyId]:', error)
    return errorResponse('Internal server error', 500)
  }
}

/**
 * PATCH /api/projects/[id]/user-stories/[storyId]
 * Update a user story
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId, storyId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Parse request body
    const body = await request.json()

    // Validate request body
    const parseResult = updateUserStorySchema.safeParse(body)

    if (!parseResult.success) {
      return errorResponse(
        `Validation error: ${parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        400
      )
    }

    const updates = parseResult.data as UpdateUserStoryInput

    // Update user story (RLS policies will ensure user has access)
    const { data: userStory, error } = await supabase
      .from('user_stories')
      .update(updates)
      .eq('id', storyId)
      .eq('project_id', projectId)
      .select()
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return errorResponse('User story not found or access denied', 404)
      }
      console.error('Error updating user story:', error)
      return errorResponse('Failed to update user story', 500)
    }

    return successResponse(userStory as UserStory)
  } catch (error) {
    console.error('Unexpected error in PATCH /api/projects/[projectId]/user-stories/[storyId]:', error)
    return errorResponse('Internal server error', 500)
  }
}

/**
 * DELETE /api/projects/[id]/user-stories/[storyId]
 * Delete a user story
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId, storyId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Delete user story (RLS policies will ensure user has access)
    const { error } = await supabase
      .from('user_stories')
      .delete()
      .eq('id', storyId)
      .eq('project_id', projectId)

    if (error) {
      console.error('Error deleting user story:', error)
      return errorResponse('Failed to delete user story or access denied', 500)
    }

    return successResponse({ message: 'User story deleted successfully' })
  } catch (error) {
    console.error('Unexpected error in DELETE /api/projects/[projectId]/user-stories/[storyId]:', error)
    return errorResponse('Internal server error', 500)
  }
}
