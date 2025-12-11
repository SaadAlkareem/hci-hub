-- Migration: Backfill project owners as members
-- Created: 2025-12-09
-- Description: Add each project owner as a member with "owner" role in their own project

BEGIN;

-- Insert project owners into project_members table if they're not already there
INSERT INTO public.project_members (project_id, user_id, role)
SELECT
  p.id AS project_id,
  p.user_id AS user_id,
  'owner' AS role
FROM public.projects p
WHERE NOT EXISTS (
  -- Only insert if they're not already a member
  SELECT 1
  FROM public.project_members pm
  WHERE pm.project_id = p.id
    AND pm.user_id = p.user_id
);

COMMIT;
