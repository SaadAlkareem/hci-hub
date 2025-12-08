-- Migration: Add project invitations system
-- Created: 2025-12-08
-- Description: Creates project_invitations table for email-based team invitations

BEGIN;

-- ============================================================================
-- 1. Create project_invitations table
-- ============================================================================

CREATE TABLE public.project_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT valid_invitation_status CHECK (
    status IN ('pending', 'accepted', 'declined', 'expired', 'revoked')
  ),
  CONSTRAINT valid_invitation_role CHECK (
    role IN ('owner', 'editor', 'viewer', 'member')
  )
);

-- Add table and column comments
COMMENT ON TABLE public.project_invitations IS 'Tracks email invitations sent to potential project collaborators';
COMMENT ON COLUMN public.project_invitations.token IS 'Unique cryptographic token used in invitation acceptance URL';
COMMENT ON COLUMN public.project_invitations.expires_at IS 'Invitation expiration timestamp (14 days from creation)';

-- ============================================================================
-- 2. Create indexes
-- ============================================================================

CREATE INDEX idx_project_invitations_project_id
ON public.project_invitations(project_id);

CREATE INDEX idx_project_invitations_email
ON public.project_invitations(LOWER(email));

CREATE INDEX idx_project_invitations_token
ON public.project_invitations(token);

CREATE INDEX idx_project_invitations_status
ON public.project_invitations(status);

CREATE INDEX idx_project_invitations_project_status
ON public.project_invitations(project_id, status)
WHERE status = 'pending';

-- ============================================================================
-- 3. Enable Row Level Security
-- ============================================================================

ALTER TABLE public.project_invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Project owners can view invitations
CREATE POLICY "Project owners can view invitations"
ON public.project_invitations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);

-- Policy: Project owners can create invitations
CREATE POLICY "Project owners can create invitations"
ON public.project_invitations
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);

-- Policy: Project owners can update invitations
CREATE POLICY "Project owners can update invitations"
ON public.project_invitations
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);

-- Policy: Project owners can delete invitations
CREATE POLICY "Project owners can delete invitations"
ON public.project_invitations
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);

-- ============================================================================
-- 4. Create triggers
-- ============================================================================

-- Reuse existing handle_updated_at() function
CREATE TRIGGER set_project_invitations_updated_at
  BEFORE UPDATE ON public.project_invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 5. Create utility functions
-- ============================================================================

-- Function to accept invitations atomically
CREATE OR REPLACE FUNCTION accept_project_invitation(
  p_token TEXT,
  p_user_id UUID
)
RETURNS TABLE (
  success BOOLEAN,
  message TEXT,
  project_id UUID
) AS $$
DECLARE
  v_invitation public.project_invitations;
  v_existing_member UUID;
BEGIN
  -- Find the invitation by token
  SELECT * INTO v_invitation
  FROM public.project_invitations
  WHERE token = p_token
  LIMIT 1;

  -- Check if invitation exists
  IF v_invitation.id IS NULL THEN
    RETURN QUERY SELECT FALSE, 'Invitation not found'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Check if already accepted
  IF v_invitation.status = 'accepted' THEN
    RETURN QUERY SELECT FALSE, 'Invitation already accepted'::TEXT, v_invitation.project_id;
    RETURN;
  END IF;

  -- Check if expired
  IF v_invitation.expires_at < NOW() OR v_invitation.status = 'expired' THEN
    RETURN QUERY SELECT FALSE, 'Invitation has expired'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Check if revoked
  IF v_invitation.status = 'revoked' THEN
    RETURN QUERY SELECT FALSE, 'Invitation has been revoked'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Check if declined
  IF v_invitation.status = 'declined' THEN
    RETURN QUERY SELECT FALSE, 'Invitation was declined'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Check if user is already a member
  SELECT id INTO v_existing_member
  FROM public.project_members
  WHERE project_id = v_invitation.project_id
    AND user_id = p_user_id
  LIMIT 1;

  IF v_existing_member IS NOT NULL THEN
    -- User already member, just mark invitation as accepted
    UPDATE public.project_invitations
    SET status = 'accepted',
        accepted_at = NOW(),
        updated_at = NOW()
    WHERE id = v_invitation.id;

    RETURN QUERY SELECT TRUE, 'Already a member of this project'::TEXT, v_invitation.project_id;
    RETURN;
  END IF;

  -- Add user to project_members
  INSERT INTO public.project_members (project_id, user_id, role)
  VALUES (v_invitation.project_id, p_user_id, v_invitation.role);

  -- Update invitation status
  UPDATE public.project_invitations
  SET status = 'accepted',
      accepted_at = NOW(),
      updated_at = NOW()
  WHERE id = v_invitation.id;

  RETURN QUERY SELECT TRUE, 'Invitation accepted successfully'::TEXT, v_invitation.project_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION accept_project_invitation IS 'Atomically accepts a project invitation and adds user to project_members';

-- Function to mark expired invitations
CREATE OR REPLACE FUNCTION mark_expired_invitations()
RETURNS INTEGER AS $$
DECLARE
  affected_count INTEGER;
BEGIN
  UPDATE public.project_invitations
  SET status = 'expired', updated_at = NOW()
  WHERE status = 'pending'
    AND expires_at <= NOW();

  GET DIAGNOSTICS affected_count = ROW_COUNT;
  RETURN affected_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION mark_expired_invitations IS 'Marks all expired pending invitations. Returns count of updated rows.';

COMMIT;
