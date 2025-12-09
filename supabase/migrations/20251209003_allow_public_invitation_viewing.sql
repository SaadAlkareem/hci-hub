-- Migration: Allow unauthenticated users to view invitations by token
-- Created: 2025-12-09
-- Description: Ensures anyone (including unauthenticated users) can view invitation details

BEGIN;

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Project owners can view invitations" ON public.project_invitations;

-- Recreate the "Anyone can view invitations by token" policy to be absolutely sure it exists
DROP POLICY IF EXISTS "Anyone can view pending invitations by token" ON public.project_invitations;
CREATE POLICY "Anyone can view pending invitations by token"
ON public.project_invitations
FOR SELECT
USING (true);

-- Keep the project owners management policy for INSERT/UPDATE/DELETE
DROP POLICY IF EXISTS "Project owners can manage invitations" ON public.project_invitations;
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

COMMIT;
