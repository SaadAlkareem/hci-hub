-- Update profiles table to match spec requirements
-- Add new columns for display_name, avatar_url, and preferences
-- Keep existing columns for backward compatibility

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS display_name TEXT,
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{}';

-- Create index on id for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_id ON public.profiles(id);

-- Update RLS policies to use the correct names (they should already exist from the previous migration)
-- No changes needed as the policies are already correct
