# Running the Team Invitation Migration

The team invitation feature requires database tables that don't exist yet. You need to run the migration to create them.

## Quick Start

### Option 1: Using Supabase CLI (Recommended)

```bash
# 1. Install Supabase CLI if you haven't
npm install -g supabase

# 2. Link to your Supabase project
supabase link --project-ref dchdmgpaxxepyszuhnli

# 3. Push the migration to your database
supabase db push

# 4. Restart your dev server
npm run dev
```

### Option 2: Using Supabase Dashboard (Manual)

1. **Go to your Supabase Dashboard**
   - Navigate to: https://supabase.com/dashboard/project/dchdmgpaxxepyszuhnli/editor

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Copy and Run the Migration**
   - Open the file: `supabase/migrations/20251114001_add_team_collaboration_invitations.sql`
   - Copy the entire contents
   - Paste into the SQL Editor
   - Click "Run" (or press Cmd/Ctrl + Enter)

4. **Verify Success**
   - You should see: "Success. No rows returned"
   - Check the "Table Editor" - you should now see:
     - `project_invitations` table
     - `invitation_links` table
     - New columns in `project_members` table

5. **Restart Your Dev Server**
   ```bash
   npm run dev
   ```

## What This Migration Creates

### New Tables

1. **`project_invitations`** - Email-based invitations
   - Stores invitation emails with tokens
   - Tracks status (pending, accepted, declined, expired, cancelled)
   - Links to inviter and project

2. **`invitation_links`** - Shareable invitation links
   - Reusable links with usage tracking
   - Can be enabled/disabled
   - Optional expiration and max usage limits

3. **Enhanced `project_members`** - Adds invitation tracking
   - `invited_by` - Who invited this member
   - `invitation_source` - How they joined (email/link/direct)
   - `invitation_accepted_at` - When they accepted

### Indexes & Constraints

- Performance indexes on frequently queried columns
- Foreign key relationships with proper cascading
- Check constraints for data validation
- Row Level Security (RLS) policies for access control

### RLS Policies Created

All tables include proper security policies:
- Users can only view invitations for projects they have access to
- Only project owners/members can create invitations
- Users can view their own pending invitations
- Invitation tokens are publicly readable (for acceptance flow)

## Troubleshooting

### Error: "relation 'project_invitations' does not exist"
**Solution**: You haven't run the migration yet. Follow steps above.

### Error: "permission denied for table users"
**Cause**: The migration tries to reference `auth.users` but your Supabase might have different permissions.
**Solution**: The migration uses `auth.users` which is correct for Supabase. Make sure you're using the correct Supabase project.

### Error: "column 'invited_by' already exists"
**Cause**: Migration was partially run before.
**Solution**: Run the rollback migration first:
```bash
# Using Supabase CLI
supabase db reset

# Or manually run:
# supabase/migrations/20251114002_rollback_team_collaboration_invitations.sql
```

### Foreign Key Relationship Errors (Your Current Issue)

```
Error: "Could not find a relationship between 'project_invitations' and 'inviter_id'"
```

**Cause**: The tables don't exist yet - migration hasn't been run.
**Solution**: Run the migration using one of the methods above.

## Verification

After running the migration, verify it worked:

### Using Supabase Dashboard
1. Go to Table Editor
2. Check for these tables:
   - ✅ `project_invitations`
   - ✅ `invitation_links`
3. Click on `project_members` and verify new columns:
   - ✅ `invited_by`
   - ✅ `invitation_source`
   - ✅ `invitation_accepted_at`

### Using SQL
Run this query in SQL Editor:
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('project_invitations', 'invitation_links');
```

Should return both table names.

## Rollback (If Needed)

If something goes wrong, you can rollback:

```bash
# Using SQL Editor in Supabase Dashboard
# Run the file: supabase/migrations/20251114002_rollback_team_collaboration_invitations.sql
```

This will:
- Drop `project_invitations` table
- Drop `invitation_links` table
- Remove new columns from `project_members`

## Next Steps

After successfully running the migration:

1. ✅ Restart your dev server: `npm run dev`
2. ✅ Go to a project's Team page
3. ✅ Click "Invite Team Member"
4. ✅ Send an email invitation or create a shareable link
5. ✅ Test the complete invitation flow

## Support

If you encounter issues:
1. Check Supabase logs in the dashboard
2. Verify your database connection
3. Make sure you're using the correct project
4. Try the rollback and re-run the migration
