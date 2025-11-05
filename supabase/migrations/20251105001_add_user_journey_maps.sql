-- Migration: Add user_journey_maps table
-- Created: 2025-11-05
-- Description: Creates table for user journey map artifacts with RLS policies

-- ============================================================================
-- USER JOURNEY MAPS TABLE
-- ============================================================================

CREATE TABLE user_journey_maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 2000),

  -- Optional references to personas and user stories (for future use)
  -- Note: These are UUIDs without foreign key constraints for now
  -- Foreign keys can be added later when personas and user_stories tables exist
  persona_id UUID,
  user_story_id UUID,

  -- Journey stages stored as JSONB array
  -- Each stage: { name, description, actions, thoughts, emotions, painPoints, touchpoints }
  stages JSONB NOT NULL DEFAULT '[]'::jsonb,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Indexes for user_journey_maps
CREATE INDEX idx_user_journey_maps_project_id ON user_journey_maps(project_id);
CREATE INDEX idx_user_journey_maps_project_created ON user_journey_maps(project_id, created_at DESC);

-- Optional indexes for persona and user story references (can be added later)
-- CREATE INDEX idx_user_journey_maps_persona_id ON user_journey_maps(persona_id) WHERE persona_id IS NOT NULL;
-- CREATE INDEX idx_user_journey_maps_user_story_id ON user_journey_maps(user_story_id) WHERE user_story_id IS NOT NULL;

-- Enable RLS on user_journey_maps
ALTER TABLE user_journey_maps ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_journey_maps
CREATE POLICY "Users can view journey maps from their projects"
  ON user_journey_maps FOR SELECT
  USING (
    project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create journey maps in their projects"
  ON user_journey_maps FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    )
    AND created_by = auth.uid()
  );

CREATE POLICY "Users can update journey maps in their projects"
  ON user_journey_maps FOR UPDATE
  USING (
    project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete journey maps in their projects"
  ON user_journey_maps FOR DELETE
  USING (
    project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- UPDATED_AT TRIGGER
-- ============================================================================

-- Create or replace the update_updated_at_column function (in case it doesn't exist)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for user_journey_maps
CREATE TRIGGER update_user_journey_maps_updated_at
  BEFORE UPDATE ON user_journey_maps
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE user_journey_maps IS 'User journey maps showing the steps a user takes to accomplish a goal';
COMMENT ON COLUMN user_journey_maps.stages IS 'Array of journey stages with actions, thoughts, emotions, pain points, and touchpoints (JSONB)';
COMMENT ON COLUMN user_journey_maps.persona_id IS 'Optional reference to the persona this journey map is based on (UUID only, foreign key can be added later)';
COMMENT ON COLUMN user_journey_maps.user_story_id IS 'Optional reference to the user story this journey map relates to (UUID only, foreign key can be added later)';

-- ============================================================================
-- FUTURE: Add foreign key constraints when personas and user_stories exist
-- ============================================================================
-- ALTER TABLE user_journey_maps
--   ADD CONSTRAINT fk_user_journey_maps_persona
--   FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE SET NULL;
--
-- ALTER TABLE user_journey_maps
--   ADD CONSTRAINT fk_user_journey_maps_user_story
--   FOREIGN KEY (user_story_id) REFERENCES user_stories(id) ON DELETE SET NULL;
