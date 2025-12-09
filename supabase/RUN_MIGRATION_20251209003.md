# Run Migration: Add Embedded Invitation Data

## What This Does

Instead of making separate database queries to fetch project and inviter details when viewing an invitation, we now **embed this data directly in the invitation** when it's created.

This is simpler, faster, and works for unauthenticated users without any RLS complexity.

## Changes

Adds 4 new columns to `project_invitations`:
- `project_name` - Project name at time of invitation
- `project_description` - Project description at time of invitation
- `inviter_name` - Inviter's full name at time of invitation
- `inviter_email` - Inviter's email at time of invitation

Also backfills existing invitations with data from the related tables.

## How to Run

### Option 1: Supabase Dashboard
1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `supabase/migrations/20251209003_add_embedded_invitation_data.sql`
3. Paste and click **Run**

### Option 2: Direct SQL
```sql
BEGIN;

-- Add columns for embedded project information
ALTER TABLE public.project_invitations
ADD COLUMN IF NOT EXISTS project_name TEXT,
ADD COLUMN IF NOT EXISTS project_description TEXT;

-- Add columns for embedded inviter information
ALTER TABLE public.project_invitations
ADD COLUMN IF NOT EXISTS inviter_name TEXT,
ADD COLUMN IF NOT EXISTS inviter_email TEXT;

-- Backfill existing invitations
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
```

## After Running

Test by:
1. Generating a new invite link
2. Opening it in an incognito/logged-out browser
3. You should see the project name and inviter details without any errors

The page will work for unauthenticated users now!
