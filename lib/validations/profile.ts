import { z } from 'zod'

// Update profile schema
export const updateProfileSchema = z.object({
  display_name: z.string().max(255).optional(),
  avatar_url: z.string().url().optional(),
  preferences: z.record(z.unknown()).optional(),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
