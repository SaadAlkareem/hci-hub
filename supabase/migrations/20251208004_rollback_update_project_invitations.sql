-- Rollback Migration: Revert project_invitations schema updates
-- Created: 2025-12-08
-- Description: Removes invited_at column and reverts expires_at to 7 days

BEGIN;

-- Drop invited_at column
ALTER TABLE public.project_invitations
DROP COLUMN IF EXISTS invited_at;

-- Revert expires_at default back to 7 days
ALTER TABLE public.project_invitations
ALTER COLUMN expires_at DROP DEFAULT;

ALTER TABLE public.project_invitations
ALTER COLUMN expires_at SET DEFAULT (NOW() + INTERVAL '7 days');

COMMIT;
