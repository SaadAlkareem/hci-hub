# Database Migration Instructions

## Overview

This directory contains SQL migrations for the HCI Hub database schema. The migrations create the core tables and relationships needed for Phase 1 MVP.

## Migration Files (in order)

1. `20251005_create_profiles_table.sql` - ✅ Already applied (existing)
2. `20251007001_create_enum_types.sql` - Creates iso_phase and method_type ENUMs
3. `20251007002_update_profiles_table.sql` - Adds display_name, avatar_url, preferences to profiles
4. `20251007003_create_projects_table.sql` - Creates projects table with RLS
5. `20251007004_create_methods_table.sql` - Creates methods library table
6. `20251007005_create_personas_table.sql` - Creates personas table
7. `20251007006_create_user_stories_table.sql` - Creates user_stories table

## How to Apply Migrations

### Option 1: Supabase Dashboard (Recommended if CLI not installed)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste each migration file's contents **in order**
4. Execute each one sequentially
5. Verify no errors occur

### Option 2: Supabase CLI (If installed)

```bash
# If you haven't initialized Supabase locally
supabase init

# Link to your remote project
supabase link --project-ref YOUR_PROJECT_REF

# Pull existing migrations
supabase db pull

# Push new migrations
supabase db push

# Or apply migrations individually
supabase db reset  # WARNING: This resets the database
```

### Option 3: Direct psql Connection

If you have psql installed and connection string:

```bash
psql "YOUR_SUPABASE_CONNECTION_STRING" -f supabase/migrations/20251007001_create_enum_types.sql
psql "YOUR_SUPABASE_CONNECTION_STRING" -f supabase/migrations/20251007002_update_profiles_table.sql
# ... continue for each migration
```

## Verification

After applying migrations, verify the schema:

```sql
-- Check all tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles', 'projects', 'methods', 'personas', 'user_stories');

-- Check ENUM types exist
SELECT typname
FROM pg_type
WHERE typname IN ('iso_phase', 'method_type');

-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

## Rollback

If you need to rollback, execute these statements in reverse order:

```sql
DROP TABLE IF EXISTS public.user_stories CASCADE;
DROP TABLE IF EXISTS public.personas CASCADE;
DROP TABLE IF EXISTS public.methods CASCADE;
DROP TABLE IF EXISTS public.projects CASCADE;
-- Note: Don't drop profiles as it was created earlier
DROP TYPE IF EXISTS public.method_type;
DROP TYPE IF EXISTS public.iso_phase;
```

## Next Steps

After migrations are applied:

1. Generate TypeScript types: `npm run generate-types` (after setting up type generation)
2. Verify types are exported in `types/database.types.ts`
3. Implement API routes using the typed Supabase client
