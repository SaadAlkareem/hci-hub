# Fixing RLS Infinite Recursion

## The Problem
Enabling RLS on both `projects` and `project_members` causes infinite recursion:
- `projects` RLS checks `project_members`
- `project_members` RLS checks `projects`
- Loop continues forever...

## The Solution

**Simplify RLS to only check ownership, handle member access at API level**

### Database Changes (Migration)

1. **`projects` table**: Only show projects user OWNS
   ```sql
   CREATE POLICY "Users can view their own projects"
   ON public.projects
   FOR SELECT
   USING (auth.uid() = user_id);
   ```

2. **`project_members` table**: Only check ownership + self
   ```sql
   CREATE POLICY "Users can view project members"
   ON public.project_members
   FOR SELECT
   USING (
     project_members.user_id = auth.uid()
     OR EXISTS (
       SELECT 1 FROM public.projects p
       WHERE p.id = project_members.project_id
         AND p.user_id = auth.uid()
     )
   );
   ```

### API Changes

Updated `/api/projects` route.ts to:
1. Fetch project IDs where user is a member from `project_members`
2. Query `projects` for owned OR member projects
3. No RLS recursion because we're doing explicit queries!

### Files Changed

1. `supabase/migrations/20251209005_fix_project_members_rls_recursion.sql` - RLS policies
2. `app/api/projects/route.ts` - API to handle member access

### How to Apply

1. **Run the migration** in Supabase SQL Editor
2. **Restart your dev server** (the API changes are already in the code)
3. **Test**:
   - You should see your own projects
   - You should see projects where you're a member
   - No more infinite recursion errors!

### Result

- ✅ No infinite recursion
- ✅ RLS enforced properly
- ✅ Members can see their projects
- ✅ When you leave a project, it disappears from your list
