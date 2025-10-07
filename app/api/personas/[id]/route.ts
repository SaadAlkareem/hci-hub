import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updatePersonaSchema } from '@/lib/validations/personas'
import type { ApiResponse } from '@/types'
import type { Persona } from '@/types/database.types'

type RouteContext = {
  params: Promise<{ id: string }>
}

/**
 * PATCH /api/personas/[id]
 * Update a persona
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

    // Verify persona ownership through project
    const { data: persona, error: personaError } = await supabase
      .from('personas')
      .select('project_id, projects!inner(user_id)')
      .eq('id', id)
      .single()

    if (personaError || !persona || (persona.projects as any).user_id !== user.id) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Persona not found' } },
        { status: 404 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validation = updatePersonaSchema.safeParse(body)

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

    // Update persona
    const { data: updatedPersona, error } = await supabase
      .from('personas')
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

    return NextResponse.json<ApiResponse<Persona>>(
      { data: updatedPersona, error: null },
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
 * DELETE /api/personas/[id]
 * Delete a persona (sets persona_id to NULL in related user stories)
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

    // Verify persona ownership through project
    const { data: persona, error: personaError } = await supabase
      .from('personas')
      .select('project_id, projects!inner(user_id)')
      .eq('id', id)
      .single()

    if (personaError || !persona || (persona.projects as any).user_id !== user.id) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: 'Persona not found' } },
        { status: 404 }
      )
    }

    // Delete persona
    const { error } = await supabase.from('personas').delete().eq('id', id)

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
