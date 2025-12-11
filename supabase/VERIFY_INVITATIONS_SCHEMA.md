# Verify Project Invitations Schema

## Current Status

You have an existing `project_invitations` table! Here's what we need to verify and potentially add:

## Step 1: Run Schema Update Migration

Execute this migration to add missing columns and fix expiration period:

```bash
# File: supabase/migrations/20251208003_update_project_invitations_schema.sql
```

This migration will:
- ✅ Add `invited_at` column (tracks when invitation was sent)
- ✅ Change `expires_at` default from 7 days → 14 days
- ✅ Update existing pending invitations to use 14-day expiration

## Step 2: Verify Indexes

Run this query to check existing indexes:

```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'project_invitations';
```

### Required Indexes (check if they exist):
- `idx_project_invitations_project_id` - For filtering by project
- `idx_project_invitations_email` - For duplicate checking (should be on LOWER(invitee_email))
- `idx_project_invitations_token` - For fast token lookups
- `idx_project_invitations_status` - For filtering by status
- `idx_project_invitations_project_status` - Composite index for common queries

If missing, run:

```sql
-- Create missing indexes
CREATE INDEX IF NOT EXISTS idx_project_invitations_project_id
ON public.project_invitations(project_id);

CREATE INDEX IF NOT EXISTS idx_project_invitations_email
ON public.project_invitations(LOWER(invitee_email));

CREATE INDEX IF NOT EXISTS idx_project_invitations_token
ON public.project_invitations(token);

CREATE INDEX IF NOT EXISTS idx_project_invitations_status
ON public.project_invitations(status);

CREATE INDEX IF NOT EXISTS idx_project_invitations_project_status
ON public.project_invitations(project_id, status)
WHERE status = 'pending';
```

## Step 3: Verify RLS Policies

Check if RLS is enabled and policies exist:

```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'project_invitations';
```

**Expected**: `rowsecurity = true`

```sql
-- Check existing policies
SELECT policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'project_invitations';
```

### Required Policies:
1. "Project owners can view invitations" (SELECT)
2. "Project owners can create invitations" (INSERT)
3. "Project owners can update invitations" (UPDATE)
4. "Project owners can delete invitations" (DELETE)

If RLS is not enabled or policies are missing, the original migration `20251208001_add_project_invitations.sql` should have created them.

## Step 4: Verify Database Functions

Check if the helper functions exist:

```sql
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('accept_project_invitation', 'mark_expired_invitations');
```

### Required Functions:
1. `accept_project_invitation(p_token TEXT, p_user_id UUID)` - Accepts invitation atomically
2. `mark_expired_invitations()` - Marks expired invitations

If missing, they were defined in `20251208001_add_project_invitations.sql`.

## Step 5: Test the Schema

After running the update migration, verify the complete schema:

```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'project_invitations'
ORDER BY ordinal_position;
```

### Expected Columns (14 total):
1. `id` - UUID (Primary Key)
2. `project_id` - UUID (Foreign Key)
3. `inviter_id` - UUID (Foreign Key)
4. `invitee_email` - VARCHAR
5. `role` - VARCHAR (default 'member')
6. `status` - VARCHAR (default 'pending')
7. `message` - TEXT (optional personal message)
8. `token` - VARCHAR (unique)
9. `expires_at` - TIMESTAMPTZ (**14 days** default)
10. `accepted_at` - TIMESTAMPTZ (nullable)
11. `declined_at` - TIMESTAMPTZ (nullable)
12. `created_at` - TIMESTAMPTZ (default NOW())
13. `updated_at` - TIMESTAMPTZ (default NOW())
14. `invited_at` - TIMESTAMPTZ (default NOW()) **← NEW**

## Schema Differences from Original Plan

Your existing schema has some **bonus features** that are actually improvements:

### Added Columns (Good!)
- ✅ `message` - Allows personal messages with invitations
- ✅ `declined_at` - Tracks when invitation was declined (vs just status)

### Column Name Differences
- `email` → `invitee_email` (more descriptive, better!)

### Updated TypeScript Types

When we create TypeScript types in Task 2, we'll use this structure:

```typescript
export interface ProjectInvitation {
  id: string
  project_id: string
  inviter_id: string
  invitee_email: string  // Note: invitee_email, not just email
  role: MemberRole
  status: InvitationStatus
  message: string | null  // New: optional personal message
  token: string
  expires_at: string
  accepted_at: string | null
  declined_at: string | null  // New: declined timestamp
  created_at: string
  updated_at: string
  invited_at: string  // New: invitation sent timestamp
}
```

## Next Steps

1. ✅ Run migration `20251208003_update_project_invitations_schema.sql`
2. ✅ Verify all indexes exist (run queries above)
3. ✅ Verify RLS policies exist
4. ✅ Verify functions exist
5. ✅ Ready to proceed with Task 2 (TypeScript Types & Email Service)

Let me know when the migration is complete!
