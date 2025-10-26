-- Add the missing helper function that was skipped in migration 20251021001
CREATE OR REPLACE FUNCTION public.check_project_membership(user_id uuid, p_project_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.project_members
    WHERE project_id = p_project_id AND member_id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- Original file content starts below
-- =============================================

-- Phase 1: Create mockups table

-- 1. Define the "mockups" table
CREATE TABLE public.mockups (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
    creator_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    
    title TEXT NOT NULL,
    description TEXT,
    
    figma_url TEXT NOT NULL,
    figma_embed_url TEXT NOT NULL,
    
    -- Allow 'design', 'prototype', 'figjam' as per the guide
    type TEXT DEFAULT 'design'::text NOT NULL, 

    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 2. Add indexes for performance
CREATE INDEX idx_mockups_project_id ON public.mockups(project_id);
CREATE INDEX idx_mockups_creator_id ON public.mockups(creator_id);

-- 3. Enable RLS (Row Level Security)
ALTER TABLE public.mockups ENABLE ROW LEVEL SECURITY;

-- 4. Set RLS Policies (Security Rules)
-- (※ Based on policies from the 'personas' table)

-- Allow SELECT access only to project members
CREATE POLICY "Allow read access to project members"
    ON public.mockups
    FOR SELECT
    USING (
        public.check_project_membership(auth.uid(), project_id)
    );

-- Allow INSERT access only to project members
CREATE POLICY "Allow insert access to project members"
    ON public.mockups
    FOR INSERT
    WITH CHECK (
        public.check_project_membership(auth.uid(), project_id)
    );

-- Allow UPDATE access only to project members
CREATE POLICY "Allow update access to project members"
    ON public.mockups
    FOR UPDATE
    USING (
        public.check_project_membership(auth.uid(), project_id)
    );

-- Allow DELETE access only to project members
CREATE POLICY "Allow delete access to project members"
    ON public.mockups
    FOR DELETE
    USING (
        public.check_project_membership(auth.uid(), project_id)
    );