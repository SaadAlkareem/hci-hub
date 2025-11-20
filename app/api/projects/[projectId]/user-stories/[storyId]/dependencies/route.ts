import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import type { UserStory, Dependency } from '@/lib/types/database'

type RouteContext = {
  params: Promise<{ projectId: string; storyId: string }>
}

interface DependencyResponse {
  story: UserStory
  outgoing: Array<{
    story: UserStory
    type: Dependency['type']
  }>
  incoming: Array<{
    story: UserStory
    type: Dependency['type']
  }>
}

/**
 * GET /api/projects/[id]/user-stories/[storyId]/dependencies
 * Retrieve all dependencies for a specific user story
 *
 * Returns bidirectional dependencies:
 * - Outgoing: Stories that this story depends on
 * - Incoming: Stories that depend on this story
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { projectId, storyId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Fetch the target story
    const { data: story, error: storyError } = await supabase
      .from('user_stories')
      .select('*')
      .eq('id', storyId)
      .eq('project_id', projectId)
      .single()

    if (storyError) {
      if (storyError.code === 'PGRST116') {
        return errorResponse('User story not found', 404)
      }
      console.error('Error fetching user story:', storyError)
      return errorResponse('Failed to fetch user story', 500)
    }

    const typedStory = story as UserStory

    // Extract outgoing dependencies (stories this story depends on)
    const outgoingDeps: Dependency[] = typedStory.dependencies || []
    const outgoingStoryIds = outgoingDeps.map(dep => dep.story_id)

    // Fetch outgoing dependency stories
    let outgoingStories: UserStory[] = []
    if (outgoingStoryIds.length > 0) {
      const { data, error } = await supabase
        .from('user_stories')
        .select('*')
        .in('id', outgoingStoryIds)
        .eq('project_id', projectId)

      if (error) {
        console.error('Error fetching outgoing dependencies:', error)
        return errorResponse('Failed to fetch outgoing dependencies', 500)
      }

      outgoingStories = data as UserStory[]
    }

    // Build outgoing response with types
    const outgoing = outgoingDeps.map(dep => {
      const dependencyStory = outgoingStories.find(s => s.id === dep.story_id)
      return {
        story: dependencyStory!,
        type: dep.type
      }
    }).filter(item => item.story !== undefined)

    // Find incoming dependencies (stories that depend on this story)
    // We need to search all stories in the project and check their dependencies array
    const { data: allStories, error: allError } = await supabase
      .from('user_stories')
      .select('*')
      .eq('project_id', projectId)

    if (allError) {
      console.error('Error fetching all stories for incoming deps:', allError)
      return errorResponse('Failed to fetch incoming dependencies', 500)
    }

    // Filter stories that have this story in their dependencies
    const incoming: Array<{
      story: UserStory
      type: Dependency['type']
    }> = []

    for (const otherStory of (allStories as UserStory[])) {
      if (otherStory.id === storyId) continue

      const deps: Dependency[] = otherStory.dependencies || []
      const dep = deps.find(d => d.story_id === storyId)

      if (dep) {
        incoming.push({
          story: otherStory,
          type: dep.type
        })
      }
    }

    const response: DependencyResponse = {
      story: typedStory,
      outgoing,
      incoming
    }

    return successResponse(response)
  } catch (error) {
    console.error('Unexpected error in GET /api/projects/[projectId]/user-stories/[storyId]/dependencies:', error)
    return errorResponse('Internal server error', 500)
  }
}
