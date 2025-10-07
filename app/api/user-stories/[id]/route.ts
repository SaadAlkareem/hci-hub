import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateUserStorySchema } from '@/lib/validations/user-stories'
import type { ApiResponse } from '@/types'
import type { UserStory } from '@/types/database.types'

type RouteContext = {
  params: Promise<{ id: string }>
}

/**
 * PATCH /api/user-stories/[id]
 * Update a user story
 */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Unauthorized' } },
        { status: 401 }
      )
    }

    // Verify user story ownership through project
    const { data: userStory, error: userStoryError } = await supabase
      .from('user_stories')
      .select('project_id, projects!inner(user_id)')
      .eq('id', id)
      .single()

    if (userStoryError || !userStory || (userStory.projects as any).user_id !== user.id) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'User story not found' } },
        { status: 404 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validation = updateUserStorySchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json<ApiResponse<null>>(
        {
          data: null,
          error: {
            message: 'Validation failed',
            details: validation.error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      )
    }

    // If persona_id provided, verify it belongs to the same project
    if (validation.data.persona_id) {
      const { data: persona } = await supabase
        .from('personas')
        .select('id')
        .eq('id', validation.data.persona_id)
        .eq('project_id', userStory.project_id)
        .single()

      if (!persona) {
        return NextResponse.json<ApiResponse<null>>(
          { data: null, error: { message: 'Persona not found in this project' } },
          { status: 400 }
        )
      }
    }

    // Update user story
    const { data: updatedUserStory, error } = await supabase
      .from('user_stories')
      .update(validation.data)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<UserStory>>(
      { data: updatedUserStory, error: null },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>(
      {
        data: null,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error',
        },
      },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/user-stories/[id]
 * Delete a user story
 */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Unauthorized' } },
        { status: 401 }
      )
    }

    // Verify user story ownership through project
    const { data: userStory, error: userStoryError } = await supabase
      .from('user_stories')
      .select('project_id, projects!inner(user_id)')
      .eq('id', id)
      .single()

    if (userStoryError || !userStory || (userStory.projects as any).user_id !== user.id) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'User story not found' } },
        { status: 404 }
      )
    }

    // Delete user story
    const { error } = await supabase.from('user_stories').delete().eq('id', id)

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<{ success: true }>>(
      { data: { success: true }, error: null },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>(
      {
        data: null,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error',
        },
      },
      { status: 500 }
    )
  }
}
