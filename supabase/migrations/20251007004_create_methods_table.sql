-- Create methods table for HCI method library
CREATE TABLE public.methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  phase public.iso_phase NOT NULL,
  required_materials TEXT[] DEFAULT '{}',
  expected_outcomes TEXT[] DEFAULT '{}',
  type public.method_type NOT NULL DEFAULT 'external',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT description_not_empty CHECK (length(trim(description)) > 0)
);

-- Create indexes for efficient filtering
CREATE INDEX idx_methods_phase ON public.methods(phase);
CREATE INDEX idx_methods_type ON public.methods(type);
CREATE INDEX idx_methods_phase_type ON public.methods(phase, type);

-- Enable Row Level Security
ALTER TABLE public.methods ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Methods are viewable by all authenticated users
CREATE POLICY "Methods are viewable by all authenticated users"
  ON public.methods FOR SELECT
  TO authenticated
  USING (true);

-- Create trigger to automatically update updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.methods
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
