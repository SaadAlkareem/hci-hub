// File: app/api/projects/[id]/mockups/[mockupId]/route.ts

import { createClient } from '@/lib/supabase/server';
import {
  convertFigmaUrlToEmbed,
  isFigmaUrl,
} from '@/lib/utils/figma'; // <-- Phase 3
import { NextResponse } from 'next/server';
import { z } from 'zod';

// Zod schema for validating the PATCH request body (all fields optional)
const updateSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().nullable().optional(),
  figma_url: z
    .string()
    .url('Invalid URL format')
    .refine(isFigmaUrl, 'Must be a valid Figma URL') // <-- Phase 3
    .optional(),
  type: z.enum(['design', 'prototype', 'figjam']).optional(),
});

/**
 * @method GET
 * @description Get single mockup
 */
export async function GET(
  request: Request,
  { params }: { params: { projectId: string; mockupId: string } } // "id" と "mockupId"
) {
  const supabase = await createClient(); // await を確認
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Query Supabase (select 1 row)
  const { data, error } = await supabase
    .from('mockups')
    .select('*')
    .eq('id', params.mockupId) // "mockupId" で絞り込み
    .eq('project_id', params.projectId) // "id" で絞り込み
    .single(); // 1件だけ取得

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Mockup not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

/**
 * @method PATCH
 * @description Update mockup
 */
export async function PATCH(
  request: Request,
  { params }: { params: { projectId: string; mockupId: string } } // "id" と "mockupId"
) {
  const supabase = await createClient(); // await を確認
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Validate with Zod
  const body = await request.json();
  const validation = updateSchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { error: validation.error.format() },
      { status: 400 }
    );
  }

  const { title, description, figma_url, type } = validation.data;

  // Create an update object
  const updateData: { [key: string]: any } = {};
  if (title) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (type) updateData.type = type;

  // If figma_url is being updated, update embed_url as well (Phase 3)
  if (figma_url) {
    updateData.figma_url = figma_url;
    updateData.figma_embed_url = convertFigmaUrlToEmbed(figma_url);
    if (!updateData.figma_embed_url) {
      return NextResponse.json(
        { error: 'Failed to convert new Figma URL.' },
        { status: 400 }
      );
    }
  }

  // Query Supabase (update)
  const { data, error } = await supabase
    .from('mockups')
    .update(updateData)
    .eq('id', params.mockupId) // "mockupId" で絞り込み
    .eq('project_id', params.projectId) // "id" で絞り込み
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

/**
 * @method DELETE
 * @description Delete mockup
 */
export async function DELETE(
  request: Request,
  { params }: { params: { projectId: string; mockupId: string } } // "id" と "mockupId"
) {
  const supabase = await createClient(); // await を確認
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Query Supabase (delete)
  const { error } = await supabase
    .from('mockups')
    .delete()
    .eq('id', params.mockupId) // "mockupId" で絞り込み
    .eq('project_id', params.projectId); // "id" で絞り込み

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Return "204 No Content" on successful deletion
  return new NextResponse(null, { status: 204 });
}