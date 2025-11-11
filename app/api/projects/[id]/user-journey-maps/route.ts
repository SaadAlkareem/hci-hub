// File: app/api/projects/[id]/user-journey-maps/route.ts

import { createClient } from '@/lib/supabase/server'
import { createUserJourneyMapSchema } from '@/lib/validations/user-journey-map'
import { NextResponse } from 'next/server'

/**
 * @method POST
 * @description Create new user journey map
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Await params (Next.js 15 requirement)
  const { id: projectId } = await params

  // 1. Authenticate user
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Validate request body (Zod)
  const body = await request.json()
  const validation = createUserJourneyMapSchema.safeParse(body)

  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.format() },
      { status: 400 }
    )
  }

  const { title, description, persona_id, user_story_ids, stages } = validation.data

  // 3. Prepare data for Supabase
  const journeyMapData = {
    project_id: projectId,
    created_by: user.id,
    title,
    description: description ?? null,
    persona_id,
    user_story_ids,
    stages,
  }

  // 4. Query Supabase (insert)
  const { data, error } = await supabase
    .from('user_journey_maps')
    .insert(journeyMapData)
    .select()
    .single()

  if (error) {
    console.error('Supabase error:', error.message)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // 5. Return JSON response
  return NextResponse.json(data, { status: 201 })
}

/**
 * @method GET
 * @description List all user journey maps for a project
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Await params (Next.js 15 requirement)
  const { id: projectId } = await params

  // 1. Authenticate user
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is missing' }, { status: 400 })
  }

  // 2. Query Supabase (select ALL)
  try {
    const { data, error } = await supabase
      .from('user_journey_maps')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error during GET:', error.message, 'ProjectId used:', projectId)
      if (error.message.includes('invalid input syntax for type uuid')) {
        return NextResponse.json({ error: `Invalid Project ID format: ${projectId}` }, { status: 400 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // 3. Return JSON response
    return NextResponse.json(data)

  } catch (err: unknown) {
    console.error("Unexpected error in GET handler:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
