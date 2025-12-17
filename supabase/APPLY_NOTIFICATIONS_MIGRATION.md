# Notifications Migration Guide

## Overview

This migration adds the notifications table and triggers to track project activity (Journey Map changes) for team collaboration.

**Migration Files:**
- `20251217001_add_notifications.sql` - Creates notifications table with triggers
- `20251217002_rollback_notifications.sql` - Rollback script

## What This Migration Does

1. **Creates `notifications` table** with:
   - User notifications for project activity
   - Support for journey_map, persona, user_story, prototype entity types
   - Created/updated/deleted action tracking
   - Entity count aggregation

2. **Creates indexes** for:
   - Fast user notification queries
   - Efficient creator filtering (exclude own changes from badge)
   - Project-based filtering
   - Composite queries with timestamps

3. **Implements RLS policies** to:
   - Allow users to view only their own notifications
   - Allow system to create notifications for all project members
   - Prevent manual deletion/updates

4. **Creates trigger function** to:
   - Auto-generate notifications when Journey Maps are created
   - Send notification to all project members (including creator for history)
   - Store action metadata (creator, project, count)

## Prerequisites

- Supabase CLI installed and configured
- `user_journey_maps` table must exist
- `project_members` table must exist
- `profiles` table must exist

## How to Apply

### Option 1: Via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `migrations/20251217001_add_notifications.sql`
4. Paste and click **Run**
5. Verify success in the **Table Editor**

### Option 2: Via Supabase CLI

```bash
# Apply migration
supabase db push

# Or apply specific migration
supabase migration up --version 20251217001
```

## Verification

After applying the migration, verify:

1. **Table exists:**
   ```sql
   SELECT * FROM public.notifications LIMIT 1;
   ```

2. **Indexes created:**
   ```sql
   SELECT indexname FROM pg_indexes WHERE tablename = 'notifications';
   ```

3. **RLS policies active:**
   ```sql
   SELECT policyname FROM pg_policies WHERE tablename = 'notifications';
   ```

4. **Trigger exists:**
   ```sql
   SELECT trigger_name FROM information_schema.triggers
   WHERE event_object_table = 'user_journey_maps'
   AND trigger_name = 'journey_map_notification_trigger';
   ```

5. **Test trigger** by creating a Journey Map and checking notifications table

## Rollback

If you need to rollback:

```bash
# Via Supabase CLI
supabase migration up --version 20251217002

# Or via SQL Editor
# Run the contents of migrations/20251217002_rollback_notifications.sql
```

## Notes

- Existing Journey Maps will NOT generate historical notifications (only new ones)
- The trigger creates notifications for all project members including the creator
- Creator's own notifications appear in list but don't increment the badge count (handled in frontend)
- Future entity types (personas, user stories) can be added by creating similar triggers

## Troubleshooting

**Issue: Trigger not firing**
- Verify `user_journey_maps` table exists
- Check that `created_by` column exists in `user_journey_maps`
- Ensure project has members in `project_members` table

**Issue: RLS blocking queries**
- Verify you're authenticated (auth.uid() returns a value)
- Check that `user_id` in notifications matches authenticated user

**Issue: Duplicate notifications**
- This is expected if the same user creates multiple Journey Maps
- Each creation event generates separate notification rows
