-- Migration: Fix ambiguous column reference in accept_project_invitation
-- Created: 2025-12-09
-- Description: Fixes "column reference 'project_id' is ambiguous" error

BEGIN;

-- Drop and recreate the accept_project_invitation function with explicit table references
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

  -- Check if user is already a member (FIX: explicitly qualify project_id)
  SELECT pm.id INTO v_existing_member
  FROM public.project_members pm
  WHERE pm.project_id = v_invitation.project_id
    AND pm.user_id = p_user_id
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

COMMIT;
