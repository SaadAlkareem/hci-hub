-- Migration: Add embedded project and inviter data to invitations
-- Created: 2025-12-09
-- Description: Store project name, description, and inviter info directly in invitations
--              This eliminates the need for extra queries and RLS complexity

BEGIN;

-- Add columns for embedded project information
ALTER TABLE public.project_invitations
ADD COLUMN IF NOT EXISTS project_name TEXT,
ADD COLUMN IF NOT EXISTS project_description TEXT;

-- Add columns for embedded inviter information
ALTER TABLE public.project_invitations
ADD COLUMN IF NOT EXISTS inviter_name TEXT,
ADD COLUMN IF NOT EXISTS inviter_email TEXT;

-- Add comments
COMMENT ON COLUMN public.project_invitations.project_name IS 'Snapshot of project name at invitation time';
COMMENT ON COLUMN public.project_invitations.project_description IS 'Snapshot of project description at invitation time';
COMMENT ON COLUMN public.project_invitations.inviter_name IS 'Snapshot of inviter full name at invitation time';
COMMENT ON COLUMN public.project_invitations.inviter_email IS 'Snapshot of inviter email at invitation time';

-- Backfill existing invitations with data from related tables
UPDATE public.project_invitations pi
SET
  project_name = p.name,
  project_description = p.description,
  inviter_name = pr.full_name,
  inviter_email = pr.email
FROM public.projects p, public.profiles pr
WHERE pi.project_id = p.id
  AND pi.inviter_id = pr.id
  AND (pi.project_name IS NULL OR pi.inviter_name IS NULL);

COMMIT;
