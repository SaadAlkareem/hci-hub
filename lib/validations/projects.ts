import { z } from 'zod'

// ISO 9241-210 phases
export const isoPhaseSchema = z.enum([
  'understand_context',
  'specify_requirements',
  'produce_design_solutions',
  'evaluate_against_requirements',
])

// Create project schema
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters'),
  description: z.string().optional(),
  current_phase: isoPhaseSchema.optional(),
})

// Update project schema
export const updateProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters').optional(),
  description: z.string().optional(),
  current_phase: isoPhaseSchema.optional(),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
