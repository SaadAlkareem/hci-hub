-- Create user_stories table
CREATE TABLE public.user_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  phase public.iso_phase NOT NULL,
  persona_id UUID REFERENCES public.personas(id) ON DELETE SET NULL,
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

-- Create indexes
CREATE INDEX idx_user_stories_project_id ON public.user_stories(project_id);
CREATE INDEX idx_user_stories_phase ON public.user_stories(phase);
CREATE INDEX idx_user_stories_persona_id ON public.user_stories(persona_id);
CREATE INDEX idx_user_stories_project_phase ON public.user_stories(project_id, phase);

-- Enable Row Level Security
ALTER TABLE public.user_stories ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can view user stories in their projects
CREATE POLICY "Users can view user stories in their projects"
  ON public.user_stories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can create user stories in their projects
CREATE POLICY "Users can create user stories in their projects"
  ON public.user_stories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can update user stories in their projects
CREATE POLICY "Users can update user stories in their projects"
  ON public.user_stories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policy: Users can delete user stories in their projects
CREATE POLICY "Users can delete user stories in their projects"
  ON public.user_stories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = user_stories.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Create trigger to automatically update updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.user_stories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
