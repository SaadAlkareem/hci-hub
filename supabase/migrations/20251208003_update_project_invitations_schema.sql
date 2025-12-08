-- Migration: Update project_invitations schema
-- Created: 2025-12-08
-- Description: Adds missing columns and fixes expiration period for project invitations

BEGIN;

-- ============================================================================
-- 1. Add missing invited_at column
-- ============================================================================

ALTER TABLE public.project_invitations
ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

COMMENT ON COLUMN public.project_invitations.invited_at IS 'Timestamp when the invitation was sent';

-- ============================================================================
-- 2. Update expires_at default to 14 days (from 7 days)
-- ============================================================================

-- Drop existing default
ALTER TABLE public.project_invitations
ALTER COLUMN expires_at DROP DEFAULT;

-- Add new default (14 days)
ALTER TABLE public.project_invitations
ALTER COLUMN expires_at SET DEFAULT (NOW() + INTERVAL '14 days');

-- Update existing rows that have 7-day expiration to 14 days
-- Only update pending invitations that haven't expired yet
UPDATE public.project_invitations
SET expires_at = created_at + INTERVAL '14 days',
    updated_at = NOW()
WHERE status = 'pending'
  AND expires_at = created_at + INTERVAL '7 days';

COMMENT ON COLUMN public.project_invitations.expires_at IS 'Invitation expiration timestamp (14 days from creation)';

-- ============================================================================
-- 3. Add comments for existing useful columns
-- ============================================================================

COMMENT ON COLUMN public.project_invitations.invitee_email IS 'Email address of the person being invited';
COMMENT ON COLUMN public.project_invitations.message IS 'Optional personal message from inviter to invitee';
COMMENT ON COLUMN public.project_invitations.declined_at IS 'Timestamp when invitation was declined (if applicable)';

COMMIT;
