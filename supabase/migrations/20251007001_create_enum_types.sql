-- Create ENUM type for ISO 9241-210 phases
CREATE TYPE public.iso_phase AS ENUM (
  'understand_context',
  'specify_requirements',
  'produce_design_solutions',
  'evaluate_against_requirements'
);

-- Create ENUM type for method classification
CREATE TYPE public.method_type AS ENUM (
  'internal',
  'external'
);
