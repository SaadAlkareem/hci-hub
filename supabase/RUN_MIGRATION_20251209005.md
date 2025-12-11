## Migration: Fix Infinite Recursion in RLS Policies

### The Problem

When you enable RLS on `project_members`, you get this error:
```
infinite recursion detected in policy for relation "project_members"
```

**Why this happens:**
1. The `projects` table RLS policy checks `project_members` to see if you're a member
2. The `project_members` table RLS policy checks `project_members` to see if you can view members
3. This creates a circular dependency: `projects` → `project_members` → `project_members` → ...

### The Solution (WITHOUT bypassing RLS!)

**Break the recursion chain by making `project_members` policies simpler:**

1. **`project_members` RLS**: Only check `projects.user_id` (ownership), NEVER check `project_members` again
2. **`projects` RLS**: Can safely check `project_members` because step 1 doesn't recurse

**Flow after fix:**
- User queries `projects` table
- Projects policy checks `project_members` (is user a member?)
- `project_members` policy only checks `projects.user_id` (is user the owner?)
- ✅ No recursion! It stops there.

### How to Run

**Option 1: Run the migration file**
```bash
psql YOUR_DATABASE_URL -f supabase/migrations/20251209005_fix_project_members_rls_recursion.sql
```

**Option 2: Copy SQL to Supabase Dashboard**
1. Go to SQL Editor
2. Copy contents of `supabase/migrations/20251209005_fix_project_members_rls_recursion.sql`
3. Run it

### What It Does

1. **Creates helper function** `is_project_member()` that bypasses RLS
2. **Fixes projects RLS** to use the function instead of direct EXISTS
3. **Simplifies project_members RLS** to avoid self-referencing
4. **Adds proper INSERT/UPDATE/DELETE policies** for project_members

### After Running

- ✅ No more infinite recursion errors
- ✅ Projects work with RLS enabled
- ✅ Members can see projects they belong to
- ✅ Owners can manage members
- ✅ When you remove yourself from a project, you immediately lose access

### Verification

Test by:
1. Enabling RLS on `project_members`
2. Loading `/dashboard` - should work without errors
3. Removing yourself from a project - project should disappear from list
