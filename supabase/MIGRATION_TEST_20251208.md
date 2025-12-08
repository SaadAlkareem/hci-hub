# Migration Test Guide: Project Invitations

## Migration Files Created
- **Forward**: `20251208001_add_project_invitations.sql`
- **Rollback**: `20251208002_rollback_project_invitations.sql`

## How to Run Migration

### Option 1: Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `supabase/migrations/20251208001_add_project_invitations.sql`
4. Paste into SQL Editor
5. Click **Run** or press `Cmd/Ctrl + Enter`
6. Check for success message

### Option 2: Supabase CLI

```bash
# Link your project (if not already linked)
supabase link --project-ref dchdmgpaxxepyszuhnli

# Run the migration
supabase db push
```

## Verification Queries

After running the migration, execute these queries in the SQL Editor to verify:

### 1. Check Table Exists
```sql
SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'project_invitations';
```

**Expected**: 1 row showing `project_invitations` table

### 2. Check Columns
```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'project_invitations'
ORDER BY ordinal_position;
```

**Expected**: 11 columns (id, project_id, inviter_id, email, token, status, role, invited_at, expires_at, accepted_at, created_at, updated_at)

### 3. Check Indexes
```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'project_invitations';
```

**Expected**: At least 6 indexes:
- `project_invitations_pkey` (primary key)
- `project_invitations_token_key` (unique constraint on token)
- `idx_project_invitations_project_id`
- `idx_project_invitations_email`
- `idx_project_invitations_token`
- `idx_project_invitations_status`
- `idx_project_invitations_project_status`

### 4. Check Constraints
```sql
SELECT conname AS constraint_name, contype AS constraint_type
FROM pg_constraint
WHERE conrelid = 'project_invitations'::regclass;
```

**Expected**: Multiple constraints including:
- `project_invitations_pkey` (p - primary key)
- `project_invitations_token_key` (u - unique)
- `project_invitations_project_id_fkey` (f - foreign key)
- `project_invitations_inviter_id_fkey` (f - foreign key)
- `valid_invitation_status` (c - check)
- `valid_invitation_role` (c - check)

### 5. Check RLS Policies
```sql
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename = 'project_invitations';
```

**Expected**: 4 policies:
- "Project owners can view invitations" (SELECT)
- "Project owners can create invitations" (INSERT)
- "Project owners can update invitations" (UPDATE)
- "Project owners can delete invitations" (DELETE)

### 6. Check Functions
```sql
SELECT routine_name, routine_type, data_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('accept_project_invitation', 'mark_expired_invitations');
```

**Expected**: 2 functions:
- `accept_project_invitation` (returns TABLE)
- `mark_expired_invitations` (returns INTEGER)

### 7. Test Invitation Creation (Manual Test)
```sql
-- Insert a test invitation (replace UUIDs with actual values from your database)
INSERT INTO public.project_invitations (
  project_id,
  inviter_id,
  email,
  token,
  status,
  role
) VALUES (
  (SELECT id FROM projects LIMIT 1),  -- Use first project
  (SELECT id FROM auth.users LIMIT 1),  -- Use first user
  'test@example.com',
  gen_random_uuid()::TEXT,  -- Generate random token
  'pending',
  'member'
) RETURNING *;
```

**Expected**: 1 row inserted with all columns populated, `expires_at` set to 14 days from now

### 8. Test Expiration Function
```sql
SELECT mark_expired_invitations();
```

**Expected**: Returns integer (0 if no expired invitations, or count of updated rows)

### 9. Test Acceptance Function
```sql
-- Test with the token from step 7
SELECT * FROM accept_project_invitation(
  'YOUR_TEST_TOKEN_HERE'::TEXT,
  (SELECT id FROM auth.users LIMIT 1)
);
```

**Expected**: Returns table with success=TRUE, message, and project_id

### 10. Clean Up Test Data
```sql
-- Remove test invitation
DELETE FROM public.project_invitations
WHERE email = 'test@example.com';
```

## Rollback Instructions

If you need to rollback the migration:

1. Go to Supabase SQL Editor
2. Copy contents of `supabase/migrations/20251208002_rollback_project_invitations.sql`
3. Paste and run
4. Verify table is removed:
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'project_invitations';
```

**Expected**: 0 rows (table removed)

## Migration Success Checklist

- [ ] Migration executed without errors
- [ ] Table `project_invitations` exists with 11 columns
- [ ] All 6+ indexes created
- [ ] All 6 constraints exist
- [ ] All 4 RLS policies active
- [ ] Both functions (`accept_project_invitation`, `mark_expired_invitations`) exist
- [ ] Test insertion works
- [ ] Expiration function works
- [ ] Acceptance function works
- [ ] Test data cleaned up
- [ ] RLS is enabled on table

## Notes

- The migration uses a transaction (BEGIN/COMMIT) for atomic execution
- RLS policies ensure only project owners can manage invitations
- The `accept_project_invitation()` function uses `SECURITY DEFINER` to bypass RLS when adding members
- Invitations automatically expire 14 days after creation
- All timestamps use `TIMESTAMPTZ` for timezone awareness
