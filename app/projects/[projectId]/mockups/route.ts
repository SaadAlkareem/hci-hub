// File: app/api/projects/[projectId]/mockups/route.ts

import { createClient } from '@/lib/supabase/server';
import {
  convertFigmaUrlToEmbed,
  isFigmaUrl,
} from '@/lib/utils/figma'; // <-- Importing functions from Phase 3
import { type CreateMockupData } from '@/lib/types/database'; // <-- Importing type from Phase 2
import { NextResponse } from 'next/server';
import { z } from 'zod';

// Zod schema for validating the POST request body
const createSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().nullable(),
  figma_url: z
    .string()
    .url('Invalid URL format')
    .refine(isFigmaUrl, 'Must be a valid Figma URL'), // <-- Validating with Phase 3 function
  type: z.enum(['design', 'prototype', 'figjam']),
});

/**
 * @method POST
 * @description Create new mockup
 */
export async function POST(
  request: Request,
  { params }: { params: { projectId: string } }
) {
  // 1. Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Validate request body (Zod)
  const body = await request.json();
  const validation = createSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.format() },
      { status: 400 }
    );
  }

  const { title, description, figma_url, type } = validation.data;

  // 3. Convert Figma URL (using Phase 3 logic)
  const figma_embed_url = convertFigmaUrlToEmbed(figma_url);

  if (!figma_embed_url) {
    return NextResponse.json(
      { error: 'Failed to convert Figma URL.' },
      { status: 400 }
    );
  }

  // 4. Prepare data for Supabase (matches Phase 2 type)
  const mockupData = {
    project_id: params.projectId, // Get from URL
    creator_id: user.id, // Authenticated user ID
    title,
    description,
    figma_url,
    figma_embed_url, // The converted URL
    type,
  };

  // 5. Query Supabase (insert)
  const { data, error } = await supabase
    .from('mockups')
    .insert(mockupData)
    .select()
    .single();

  if (error) {
    console.error('Supabase error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 6. Return JSON response
  return NextResponse.json(data, { status: 201 });
}

/**
 * @method GET
 * @description List all mockups for a project
 */
export async function GET(
  request: Request,
  { params }: { params: { projectId: string } }
) {
  // 1. Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Query Supabase (select)
  // (RLS from Phase 1 handles security)
  const { data, error } = await supabase
    .from('mockups')
    .select('*')
    .eq('project_id', params.projectId) // Filter by project ID from URL
    .order('created_at', { ascending: false }); // Order by newest first

  if (error) {
    console.error('Supabase error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 3. Return JSON response
  return NextResponse.json(data);
}