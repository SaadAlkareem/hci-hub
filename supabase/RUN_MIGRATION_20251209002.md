# Run Migration: Fix Accept Invitation Ambiguity

## Issue
When accepting an invitation, you get this error:
```
Error accepting invitation: {
  code: '42702',
  details: 'It could refer to either a PL/pgSQL variable or a table column.',
  message: 'column reference "project_id" is ambiguous'
}
```

## Fix
Migration `20251209002_fix_accept_invitation_ambiguity.sql` fixes the ambiguous column reference in the `accept_project_invitation` function.

## How to Run

### Option 1: Using Supabase CLI
```bash
npx supabase db push
```

### Option 2: Run SQL Directly in Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `supabase/migrations/20251209002_fix_accept_invitation_ambiguity.sql`
4. Click **Run**

### Option 3: Run SQL File Directly
```bash
psql YOUR_DATABASE_URL -f supabase/migrations/20251209002_fix_accept_invitation_ambiguity.sql
```

## What Changed
The migration updates the `accept_project_invitation` function to explicitly qualify the `project_id` column with table aliases:

**Before (ambiguous):**
```sql
SELECT id INTO v_existing_member
FROM public.project_members
WHERE project_id = v_invitation.project_id
```

**After (explicit):**
```sql
SELECT pm.id INTO v_existing_member
FROM public.project_members pm
WHERE pm.project_id = v_invitation.project_id
```

## Verification
After running the migration, test by accepting an invitation. You should no longer see the "ambiguous column" error.
