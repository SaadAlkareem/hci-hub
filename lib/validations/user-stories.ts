import { z } from 'zod'
import { isoPhaseSchema } from './projects'

// Create user story schema
export const createUserStorySchema = z.object({
  phase: isoPhaseSchema,
  persona_id: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(255),
  user_type: z.string().min(1, 'User type is required').max(255),
  action: z.string().min(1, 'Action is required'),
  benefit: z.string().min(1, 'Benefit is required'),
  acceptance_criteria: z.array(z.string()).optional(),
  priority: z.string().max(50).optional(),
  metadata: z.record(z.unknown()).optional(),
})

// Update user story schema
export const updateUserStorySchema = z.object({
  title: z.string().min(1, 'Title is required').max(255).optional(),
  user_type: z.string().min(1, 'User type is required').max(255).optional(),
  action: z.string().min(1, 'Action is required').optional(),
  benefit: z.string().min(1, 'Benefit is required').optional(),
  acceptance_criteria: z.array(z.string()).optional(),
  priority: z.string().max(50).optional().nullable(),
  persona_id: z.string().uuid().optional().nullable(),
  metadata: z.record(z.unknown()).optional(),
})

export type CreateUserStoryInput = z.infer<typeof createUserStorySchema>
export type UpdateUserStoryInput = z.infer<typeof updateUserStorySchema>
