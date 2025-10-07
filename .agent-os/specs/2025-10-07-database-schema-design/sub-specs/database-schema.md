# Database Schema

This is the database schema implementation for the spec detailed in @.agent-os/specs/2025-10-07-database-schema-design/spec.md

## Schema Overview

The database schema consists of 5 core tables: `profiles`, `projects`, `methods`, `personas`, and `user_stories`. All tables use UUID primary keys and include audit timestamps.

## ENUM Types

### iso_phase
Represents the four phases of ISO 9241-210 Human-Centered Design process:

```sql
CREATE TYPE iso_phase AS ENUM (
  'understand_context',
  'specify_requirements',
  'produce_design_solutions',
  'evaluate_against_requirements'
);
```

### method_type
Indicates whether a method is built into the platform or external:

```sql
CREATE TYPE method_type AS ENUM (
  'internal',
  'external'
);
```

## Table: profiles

Extends Supabase auth.users with additional user profile information.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes
CREATE INDEX idx_profiles_id ON profiles(id);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

**Rationale:** Separating profile data from auth.users allows customization without modifying Supabase's auth schema. JSONB preferences field provides flexibility for user settings.

## Table: projects

Stores HCI project metadata and tracks current ISO 9241-210 phase.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  current_phase iso_phase NOT NULL DEFAULT 'understand_context',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0)
);

-- Indexes
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_current_phase ON projects(current_phase);

-- RLS Policies
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);
```

**Rationale:** Projects are user-owned entities. Cascading delete ensures all related data (personas, user stories) are removed when project is deleted. Phase tracking enables progress monitoring.

## Table: methods

HCI method library with metadata for method selection and guidance.

```sql
CREATE TABLE methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  phase iso_phase NOT NULL,
  required_materials TEXT[] DEFAULT '{}',
  expected_outcomes TEXT[] DEFAULT '{}',
  type method_type NOT NULL DEFAULT 'external',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT description_not_empty CHECK (length(trim(description)) > 0)
);

-- Indexes
CREATE INDEX idx_methods_phase ON methods(phase);
CREATE INDEX idx_methods_type ON methods(type);
CREATE INDEX idx_methods_phase_type ON methods(phase, type);

-- RLS Policies
ALTER TABLE methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Methods are viewable by all authenticated users"
  ON methods FOR SELECT
  TO authenticated
  USING (true);
```

**Rationale:** Methods table is read-only for users (populated by admin/seeding). Arrays for materials and outcomes provide structured but flexible storage. Phase and type indexes optimize filtering queries.

## Table: personas

Stores user personas created during HCD process.

```sql
CREATE TABLE personas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase iso_phase NOT NULL,
  name TEXT NOT NULL,
  age INTEGER,
  occupation TEXT,
  bio TEXT,
  goals TEXT[],
  pain_points TEXT[],
  photo_url TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT age_reasonable CHECK (age IS NULL OR (age > 0 AND age < 150))
);

-- Indexes
CREATE INDEX idx_personas_project_id ON personas(project_id);
CREATE INDEX idx_personas_phase ON personas(phase);
CREATE INDEX idx_personas_project_phase ON personas(project_id, phase);

-- RLS Policies
ALTER TABLE personas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view personas in their projects"
  ON personas FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create personas in their projects"
  ON personas FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update personas in their projects"
  ON personas FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete personas in their projects"
  ON personas FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );
```

**Rationale:** Personas are project-scoped and phase-tracked. Arrays for goals/pain_points allow multiple entries. JSONB metadata field for future extensibility. RLS ensures users can only access personas in their own projects.

## Table: user_stories

Stores user stories with standard format and acceptance criteria.

```sql
CREATE TABLE user_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase iso_phase NOT NULL,
  persona_id UUID REFERENCES personas(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  user_type TEXT NOT NULL,
  action TEXT NOT NULL,
  benefit TEXT NOT NULL,
  acceptance_criteria TEXT[],
  priority TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT title_not_empty CHECK (length(trim(title)) > 0),
  CONSTRAINT user_type_not_empty CHECK (length(trim(user_type)) > 0),
  CONSTRAINT action_not_empty CHECK (length(trim(action)) > 0),
  CONSTRAINT benefit_not_empty CHECK (length(trim(benefit)) > 0)
);

-- Indexes
CREATE INDEX idx_user_stories_project_id ON user_stories(project_id);
CREATE INDEX idx_user_stories_phase ON user_stories(phase);
CREATE INDEX idx_user_stories_persona_id ON user_stories(persona_id);
CREATE INDEX idx_user_stories_project_phase ON user_stories(project_id, phase);

-- RLS Policies
ALTER TABLE user_stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view user stories in their projects"
  ON user_stories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create user stories in their projects"
  ON user_stories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update user stories in their projects"
  ON user_stories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete user stories in their projects"
  ON user_stories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );
```

**Rationale:** User stories follow standard "As a [user_type], I want to [action], so that [benefit]" format with separate fields for type safety. Optional persona linkage allows stories to reference specific personas. SET NULL on persona deletion preserves stories.

## Triggers for Updated_at Timestamps

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_methods_updated_at
  BEFORE UPDATE ON methods
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_personas_updated_at
  BEFORE UPDATE ON personas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_stories_updated_at
  BEFORE UPDATE ON user_stories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## Entity Relationship Diagram

```
auth.users (Supabase managed)
    │
    ├─→ profiles (1:1)
    │
    └─→ projects (1:many)
            │
            ├─→ personas (1:many)
            │       │
            │       └─→ user_stories (1:many, optional)
            │
            └─→ user_stories (1:many)

methods (standalone, read by all)
```

## Migration Strategy

1. Create ENUM types first
2. Create tables in dependency order: profiles → projects → methods → personas → user_stories
3. Add indexes after table creation
4. Enable RLS and create policies
5. Create update triggers last
6. Generate TypeScript types: `supabase gen types typescript --local > types/database.types.ts`

## Data Integrity Rules

- **Cascading Deletes:** Deleting a project removes all personas and user stories
- **Set NULL:** Deleting a persona keeps user stories but sets persona_id to NULL
- **Foreign Keys:** All relationships enforced at database level
- **Row Level Security:** Users can only access their own project data
- **Check Constraints:** Validate required text fields are non-empty, age is reasonable
