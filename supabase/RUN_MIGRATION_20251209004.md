# Run Migration: Backfill Project Owners as Members

## What This Does

Adds each project owner as a member in their own project's `project_members` table with the "owner" role.

This ensures project owners show up in the team list alongside other members.

## Why This Is Needed

Currently, the `projects` table has a `user_id` field that indicates who owns the project, but the owner isn't automatically added to the `project_members` table. This migration backfills that data so owners appear in the team management page.

## How to Run

### Option 1: Supabase Dashboard
1. Go to **SQL Editor** in your Supabase dashboard
2. Paste the SQL below
3. Click **Run**

### Option 2: Direct SQL
```sql
BEGIN;

-- Insert project owners into project_members table
INSERT INTO public.project_members (project_id, user_id, role)
SELECT
  p.id AS project_id,
  p.user_id AS user_id,
  'owner' AS role
FROM public.projects p
WHERE NOT EXISTS (
  -- Only insert if they're not already a member
  SELECT 1
  FROM public.project_members pm
  WHERE pm.project_id = p.id
    AND pm.user_id = p.user_id
);

COMMIT;
```

## What It Does

- Finds all projects in the `projects` table
- For each project, checks if the owner (`user_id`) is already in `project_members`
- If not, adds them with role "owner"
- Safe to run multiple times (won't create duplicates)

## Verification

After running, check your team page - you should now see yourself listed as "Owner" in your projects!

You can also verify with:
```sql
SELECT
  p.name AS project_name,
  pr.full_name AS owner_name,
  pm.role
FROM public.projects p
JOIN public.project_members pm ON pm.project_id = p.id AND pm.user_id = p.user_id
JOIN public.profiles pr ON pr.id = p.user_id
ORDER BY p.name;
```
