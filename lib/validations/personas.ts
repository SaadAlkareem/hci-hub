import { z } from 'zod'
import { isoPhaseSchema } from './projects'

// Create persona schema
export const createPersonaSchema = z.object({
  phase: isoPhaseSchema,
  name: z.string().min(1, 'Name is required').max(255),
  age: z.number().int().positive().max(150).optional(),
  occupation: z.string().max(255).optional(),
  bio: z.string().optional(),
  goals: z.array(z.string()).optional(),
  pain_points: z.array(z.string()).optional(),
  photo_url: z.string().url().optional(),
  metadata: z.record(z.unknown()).optional(),
})

// Update persona schema
export const updatePersonaSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255).optional(),
  age: z.number().int().positive().max(150).optional().nullable(),
  occupation: z.string().max(255).optional().nullable(),
  bio: z.string().optional().nullable(),
  goals: z.array(z.string()).optional(),
  pain_points: z.array(z.string()).optional(),
  photo_url: z.string().url().optional().nullable(),
  metadata: z.record(z.unknown()).optional(),
})

export type CreatePersonaInput = z.infer<typeof createPersonaSchema>
export type UpdatePersonaInput = z.infer<typeof updatePersonaSchema>
