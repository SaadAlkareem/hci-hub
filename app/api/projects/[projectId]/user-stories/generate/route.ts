import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { successResponse, errorResponse } from '@/lib/utils/api'
import { generateUserStorySchema } from '@/lib/validations/user-story'
import { generateUserStory, storyToInput, validateGeneratedStory } from '@/lib/services/ai-story-generator'
import type { UserStory } from '@/lib/types/database'

type RouteContext = {
  params: Promise<{ projectId: string }>
}

/**
 * POST /api/projects/[id]/user-stories/generate
 * Generate a user story using AI from a description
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
    const parseResult = generateUserStorySchema.safeParse(body)

    if (!parseResult.success) {
      return errorResponse(
        `Invalid request body: ${parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        400
      )
    }

    const { description } = parseResult.data

    // Verify project exists and user has access
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .single()

    if (projectError || !project) {
      return errorResponse('Project not found or access denied', 404)
    }

    // Generate user story using AI service
    let generatedStory
    try {
      generatedStory = await generateUserStory({
        description,
        projectId
      })
    } catch (aiError) {
      console.error('AI generation error:', aiError)
      return errorResponse('Failed to generate user story', 500)
    }

    // Validate generated story
    if (!validateGeneratedStory(generatedStory)) {
      console.error('Generated story failed validation:', generatedStory)
      return errorResponse('Generated story is invalid', 500)
    }

    // Convert to input format
    const userStoryInput = storyToInput(generatedStory, description)

    // Auto-calculate priority_order
    const { data: maxStory } = await supabase
      .from('user_stories')
      .select('priority_order')
      .eq('project_id', projectId)
      .order('priority_order', { ascending: false })
      .limit(1)
      .single()

    const priorityOrder = maxStory ? maxStory.priority_order + 1000 : 1000

    // Create user story in database
    const { data: userStory, error } = await supabase
      .from('user_stories')
      .insert({
        project_id: projectId,
        created_by: user.id,
        ...userStoryInput,
        priority_order: priorityOrder
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating AI-generated user story:', error)
      return errorResponse('Failed to create user story', 500)
    }

    return successResponse(userStory as UserStory, 201)
  } catch (error) {
    console.error('Unexpected error in POST /api/projects/[projectId]/user-stories/generate:', error)
    return errorResponse('Internal server error', 500)
  }
}
