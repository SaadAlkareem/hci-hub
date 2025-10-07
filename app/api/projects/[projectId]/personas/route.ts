import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createPersonaSchema } from '@/lib/validations/personas'
import type { ApiResponse } from '@/types'
import type { Persona } from '@/types/database.types'

type RouteContext = {
  params: Promise<{ projectId: string }>
}

/**
 * GET /api/projects/[projectId]/personas
 * Retrieve all personas for a project with optional phase filtering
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

    // Build query
    let query = supabase
      .from('personas')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    // Apply phase filter
    if (phase) {
      query = query.eq('phase', phase)
    }

    const { data: personas, error } = await query

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<Persona[]>>(
      { data: personas, error: null },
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
 * POST /api/projects/[projectId]/personas
 * Create a new persona for a project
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
    const validation = createPersonaSchema.safeParse(body)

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

    // Create persona
    const { data: persona, error } = await supabase
      .from('personas')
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

    return NextResponse.json<ApiResponse<Persona>>(
      { data: persona, error: null },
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
