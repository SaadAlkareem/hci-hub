-- Create personas table
CREATE TABLE public.personas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  phase public.iso_phase NOT NULL,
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

-- Create indexes
CREATE INDEX idx_personas_project_id ON public.personas(project_id);
CREATE INDEX idx_personas_phase ON public.personas(phase);
CREATE INDEX idx_personas_project_phase ON public.personas(project_id, phase);

-- Enable Row Level Security
ALTER TABLE public.personas ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view personas in their projects
CREATE POLICY "Users can view personas in their projects"
  ON public.personas FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can create personas in their projects
CREATE POLICY "Users can create personas in their projects"
  ON public.personas FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can update personas in their projects
CREATE POLICY "Users can update personas in their projects"
  ON public.personas FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can delete personas in their projects
CREATE POLICY "Users can delete personas in their projects"
  ON public.personas FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = personas.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Create trigger to automatically update updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.personas
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
