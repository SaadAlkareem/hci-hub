# Team Collaboration Invitations Migration Guide

## Overview

This guide covers the database migration for the Team Collaboration Invitations feature, which adds email-based invitations and shareable invitation links to the HCI Hub platform.

## Migration Files

- **Forward Migration:** `20251114001_add_team_collaboration_invitations.sql`
- **Rollback Migration:** `20251114002_rollback_team_collaboration_invitations.sql`

## What's Changed

### New Tables

1. **project_invitations**
   - Stores email-based project invitations
   - Tracks invitation status (pending, accepted, declined, expired, cancelled)
   - Includes secure tokens for email links
   - Supports role assignment and expiration

2. **invitation_links**
   - Stores reusable shareable invitation links
   - Tracks usage count and max uses
   - Supports active/inactive status and expiration
   - Includes role assignment for joined users

### Modified Tables

3. **project_members**
   - Added `invited_by` (UUID) - References the user who invited this member
   - Added `invitation_source` (VARCHAR) - Tracks how user joined: 'email', 'link', or 'direct'
   - Added `invitation_accepted_at` (TIMESTAMPTZ) - Timestamp of invitation acceptance

## Running the Migration

### Option 1: Using Supabase CLI

```bash
# Navigate to project root
cd /home/user/hci-hub

# Apply the migration
supabase db push

# Or apply specific migration
supabase migration up 20251114001_add_team_collaboration_invitations
```

### Option 2: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to Database → SQL Editor
3. Copy the contents of `20251114001_add_team_collaboration_invitations.sql`
4. Paste and execute the SQL

### Option 3: Using psql

```bash
# Connect to Supabase database
psql "postgresql://[user]:[password]@[host]:[port]/postgres"

# Run migration
\i supabase/migrations/20251114001_add_team_collaboration_invitations.sql
```

## Verification Steps

After running the migration, verify the following:

### 1. Check Tables Exist

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('project_invitations', 'invitation_links');
```

Expected: Both tables should be listed.

### 2. Check Columns Added to project_members

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'project_members'
AND column_name IN ('invited_by', 'invitation_source', 'invitation_accepted_at');
```

Expected: All three columns should be listed.

### 3. Check Indexes

```sql
SELECT indexname
FROM pg_indexes
WHERE tablename IN ('project_invitations', 'invitation_links')
ORDER BY tablename, indexname;
```

Expected: Multiple indexes per table including:
- idx_project_invitations_project_id
- idx_project_invitations_token
- idx_invitation_links_project_id
- idx_invitation_links_token
- etc.

### 4. Check RLS Policies

```sql
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE tablename IN ('project_invitations', 'invitation_links')
ORDER BY tablename, policyname;
```

Expected: 7 policies for project_invitations, 6 policies for invitation_links.

### 5. Check Triggers

```sql
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE event_object_table IN ('project_invitations', 'invitation_links');
```

Expected: updated_at triggers for both tables.

## Testing the Schema

### Test 1: Create an Email Invitation

```sql
-- This should succeed for a project member
INSERT INTO public.project_invitations (
  project_id,
  inviter_id,
  invitee_email,
  role,
  token
) VALUES (
  '[valid-project-id]',
  auth.uid(),
  'test@example.com',
  'member',
  gen_random_uuid()::text
);
```

### Test 2: Create an Invitation Link

```sql
-- This should succeed for a project member
INSERT INTO public.invitation_links (
  project_id,
  creator_id,
  role,
  token
) VALUES (
  '[valid-project-id]',
  auth.uid(),
  'member',
  gen_random_uuid()::text
);
```

### Test 3: Verify RLS Policies

```sql
-- As the inviter, you should see your invitation
SELECT * FROM public.project_invitations
WHERE inviter_id = auth.uid();

-- You should NOT see invitations from other users (unless you're in the project)
```

## Rollback Instructions

If you need to rollback the migration:

```bash
# Using Supabase CLI
supabase migration down

# Or run the rollback file directly
psql "postgresql://[connection-string]/postgres" \
  -f supabase/migrations/20251114002_rollback_team_collaboration_invitations.sql
```

**Warning:** Rolling back will:
- Delete ALL invitation data (project_invitations and invitation_links tables)
- Remove invitation tracking from project_members (invited_by, invitation_source, invitation_accepted_at)
- This data CANNOT be recovered

## Common Issues

### Issue: "relation 'handle_updated_at' does not exist"

**Solution:** Ensure the `handle_updated_at()` function exists. This should have been created in a previous migration. Check migration `20251007008_enhance_projects_for_collaboration.sql`.

### Issue: RLS policies preventing inserts

**Solution:** Verify that:
1. Row Level Security is enabled on the tables
2. The user is authenticated (auth.uid() returns a value)
3. The user is a member of the project with appropriate role

### Issue: Token uniqueness violations

**Solution:** Use `gen_random_uuid()::text` or `encode(gen_random_bytes(32), 'base64')` to generate unique tokens.

## Performance Notes

- All foreign key columns are indexed for fast lookups
- The `token` columns are indexed and unique for fast validation
- RLS policies use EXISTS clauses which are optimized by PostgreSQL
- Expected query performance: <10ms for single invitation lookups

## Security Notes

- All tables have Row Level Security enabled
- Users can only see invitations related to their projects
- Invitees can see invitations sent to their email
- Only project owners and members (not viewers) can create invitations
- Tokens should be generated using cryptographically secure methods

## Next Steps

After migration is complete:
1. Update environment variables with email service credentials
2. Implement API endpoints for invitation management
3. Create frontend components for invitation UI
4. Test complete invitation workflow end-to-end
