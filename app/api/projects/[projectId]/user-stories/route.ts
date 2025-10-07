import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createUserStorySchema } from '@/lib/validations/user-stories'
import type { ApiResponse } from '@/types'
import type { UserStory } from '@/types/database.types'

type RouteContext = {
  params: Promise<{ projectId: string }>
}

/**
 * GET /api/projects/[projectId]/user-stories
 * Retrieve all user stories for a project with optional filtering
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { projectId } = await params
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

    // Verify project ownership
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Project not found' } },
        { status: 404 }
      )
    }

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const phase = searchParams.get('phase')
    const personaId = searchParams.get('persona_id')

    // Build query
    let query = supabase
      .from('user_stories')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    // Apply filters
    if (phase) {
      query = query.eq('phase', phase)
    }
    if (personaId) {
      query = query.eq('persona_id', personaId)
    }

    const { data: userStories, error } = await query

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<UserStory[]>>(
      { data: userStories, error: null },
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
 * POST /api/projects/[projectId]/user-stories
 * Create a new user story for a project
 */
export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const { projectId } = await params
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

    // Verify project ownership
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (projectError || !project) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Project not found' } },
        { status: 404 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validation = createUserStorySchema.safeParse(body)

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

    // If persona_id provided, verify it belongs to this project
    if (validation.data.persona_id) {
      const { data: persona } = await supabase
        .from('personas')
        .select('id')
        .eq('id', validation.data.persona_id)
        .eq('project_id', projectId)
        .single()

      if (!persona) {
        return NextResponse.json<ApiResponse<null>>(
          { data: null, error: { message: 'Persona not found in this project' } },
          { status: 400 }
        )
      }
    }

    // Create user story
    const { data: userStory, error } = await supabase
      .from('user_stories')
      .insert({
        project_id: projectId,
        ...validation.data,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<UserStory>>(
      { data: userStory, error: null },
      { status: 201 }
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
