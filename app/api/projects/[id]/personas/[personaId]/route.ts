import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Persona } from '@/lib/types/database'
import { errorResponse, successResponse } from '@/lib/utils/api'

interface RouteContext {
  params: {
    id: string
    personaId: string
  }
}

/**
 * GET /api/projects/[id]/personas/[personaId]
 * Retrieve a single persona for a specific project
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId, personaId } = await context.params
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return errorResponse('Unauthorized', 401)
    }

    // Fetch the specific persona
    const { data: persona, error } = await supabase
      .from('personas')
      .select('*')
      .eq('id', personaId)
      .eq('project_id', projectId)
      .single()

    if (error) {
      console.error('Error fetching persona:', error)
      return errorResponse('Failed to fetch persona', 500)
    }

    if (!persona) {
      return errorResponse('Persona not found', 404)
    }

    return successResponse(persona as Persona)
  } catch (error) {
    console.error('Unexpected error in GET /api/personas/[personaId]:', error)
    return errorResponse('Internal server error', 500)
  }
}
