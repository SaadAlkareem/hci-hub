-- Migration: Fix existing project_invitations table schema
-- Created: 2025-12-09
-- Description: Updates existing project_invitations table to match expected schema

BEGIN;

-- Drop the existing check constraint
ALTER TABLE public.project_invitations DROP CONSTRAINT IF EXISTS valid_invitation_status;

-- Add the check constraint with correct statuses
ALTER TABLE public.project_invitations
ADD CONSTRAINT valid_invitation_status CHECK (
  status IN ('pending', 'accepted', 'declined', 'expired', 'revoked')
);

-- Ensure invited_at column exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'project_invitations'
    AND column_name = 'invited_at'
  ) THEN
    ALTER TABLE public.project_invitations
    ADD COLUMN invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;
END $$;

-- Update expires_at default to 14 days
ALTER TABLE public.project_invitations
ALTER COLUMN expires_at SET DEFAULT (NOW() + INTERVAL '14 days');

-- Update any existing pending invitations to have 14-day expiration from invited_at
UPDATE public.project_invitations
SET expires_at = invited_at + INTERVAL '14 days'
WHERE status = 'pending'
  AND expires_at < (invited_at + INTERVAL '14 days');

-- Ensure message column exists and allows null
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'project_invitations'
    AND column_name = 'message'
  ) THEN
    ALTER TABLE public.project_invitations
    ADD COLUMN message TEXT NULL;
  END IF;
END $$;

-- Ensure declined_at column exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'project_invitations'
    AND column_name = 'declined_at'
  ) THEN
    ALTER TABLE public.project_invitations
    ADD COLUMN declined_at TIMESTAMPTZ NULL;
  END IF;
END $$;

-- Recreate indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_project_invitations_project_id
ON public.project_invitations(project_id);

CREATE INDEX IF NOT EXISTS idx_project_invitations_email
ON public.project_invitations(LOWER(invitee_email));

CREATE INDEX IF NOT EXISTS idx_project_invitations_token
ON public.project_invitations(token);

CREATE INDEX IF NOT EXISTS idx_project_invitations_status
ON public.project_invitations(status);

-- Recreate RLS policies if they don't exist
ALTER TABLE public.project_invitations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Project owners can manage invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Anyone can view pending invitations by token" ON public.project_invitations;

-- Policy: Project owners can manage invitations
CREATE POLICY "Project owners can manage invitations"
ON public.project_invitations
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);

-- Policy: Anyone can view invitations by token (for acceptance page)
CREATE POLICY "Anyone can view pending invitations by token"
ON public.project_invitations
FOR SELECT
USING (true);

COMMIT;
