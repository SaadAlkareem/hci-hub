-- Rollback Migration: Remove project invitations system
-- Created: 2025-12-08
-- Description: Rolls back the project invitations table and related objects

BEGIN;

-- Drop functions
DROP FUNCTION IF EXISTS accept_project_invitation(TEXT, UUID);
DROP FUNCTION IF EXISTS mark_expired_invitations();

-- Drop table (cascade will remove policies, triggers, and indexes)
DROP TABLE IF EXISTS public.project_invitations CASCADE;

COMMIT;
