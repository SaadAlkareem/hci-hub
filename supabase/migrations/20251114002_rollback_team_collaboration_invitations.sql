-- Rollback Migration: Remove Team Collaboration Invitation System
-- Date: 2025-11-14
-- Description: Rolls back the team collaboration invitation system changes

-- ============================================================================
-- 1. Drop Row Level Security Policies
-- ============================================================================

-- Drop invitation_links policies
DROP POLICY IF EXISTS "Project owners can delete invitation links" ON public.invitation_links;
DROP POLICY IF EXISTS "Link creators can delete their links" ON public.invitation_links;
DROP POLICY IF EXISTS "Project owners can update invitation links" ON public.invitation_links;
DROP POLICY IF EXISTS "Link creators can update their links" ON public.invitation_links;
DROP POLICY IF EXISTS "Project members can create invitation links" ON public.invitation_links;
DROP POLICY IF EXISTS "Project members can view invitation links" ON public.invitation_links;

-- Drop project_invitations policies
DROP POLICY IF EXISTS "Project owners can delete invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Invitees can accept or decline invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Inviters can update their invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Project members can send invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Project members can view project invitations" ON public.project_invitations;
DROP POLICY IF EXISTS "Users can view invitations sent to them" ON public.project_invitations;
DROP POLICY IF EXISTS "Users can view their sent invitations" ON public.project_invitations;

-- ============================================================================
-- 2. Drop Triggers
-- ============================================================================

DROP TRIGGER IF EXISTS set_invitation_links_updated_at ON public.invitation_links;
DROP TRIGGER IF EXISTS set_project_invitations_updated_at ON public.project_invitations;

-- ============================================================================
-- 3. Remove columns from project_members table
-- ============================================================================

ALTER TABLE public.project_members
DROP COLUMN IF EXISTS invitation_accepted_at,
DROP COLUMN IF EXISTS invitation_source,
DROP COLUMN IF EXISTS invited_by;

-- Drop index
DROP INDEX IF EXISTS idx_project_members_invited_by;

-- ============================================================================
-- 4. Drop Tables
-- ============================================================================

DROP TABLE IF EXISTS public.invitation_links;
DROP TABLE IF EXISTS public.project_invitations;
