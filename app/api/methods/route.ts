import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ApiResponse } from '@/types'
import type { Method } from '@/types/database.types'

/**
 * GET /api/methods
 * Retrieve all HCI methods with optional filtering by phase and type
 */
export async function GET(request: NextRequest) {
  try {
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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const phase = searchParams.get('phase')
    const type = searchParams.get('type')

    // Build query
    let query = supabase.from('methods').select('*').order('name', { ascending: true })

    // Apply filters
    if (phase) {
      query = query.eq('phase', phase)
    }
    if (type) {
      query = query.eq('type', type)
    }

    const { data: methods, error } = await query

    if (error) {
      return NextResponse.json<ApiResponse<null>>(
        { data: null, error: { message: error.message, code: error.code } },
        { status: 500 }
      )
    }

    return NextResponse.json<ApiResponse<Method[]>>(
      { data: methods, error: null },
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
