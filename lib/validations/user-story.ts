import { z } from 'zod'

// User story priority levels
const userStoryPrioritySchema = z.enum(['low', 'medium', 'high', 'critical'])

// User story status values
const userStoryStatusSchema = z.enum(['backlog', 'in_progress', 'done'])

// User story creation schema
export const createUserStorySchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less')
    .trim(),

  user_role: z.string()
    .min(1, 'User role is required')
    .max(100, 'User role must be 100 characters or less')
    .trim(),

  action: z.string()
    .min(1, 'Action is required')
    .max(500, 'Action must be 500 characters or less')
    .trim(),

  benefit: z.string()
    .min(1, 'Benefit is required')
    .max(500, 'Benefit must be 500 characters or less')
    .trim(),

  acceptance_criteria: z.array(
    z.string()
      .max(500, 'Each acceptance criterion must be 500 characters or less')
      .trim()
  )
    .optional()
    .default([])
    .transform(val => val.filter(item => item.length > 0)), // Remove empty strings

  priority: userStoryPrioritySchema.optional().default('medium'),

  status: userStoryStatusSchema.optional().default('backlog'),

  story_points: z.number()
    .int('Story points must be an integer')
    .positive('Story points must be positive')
    .max(100, 'Story points must be 100 or less')
    .optional()
    .nullable(),
})

// User story update schema (all fields optional)
export const updateUserStorySchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less')
    .trim()
    .optional(),

  user_role: z.string()
    .min(1, 'User role is required')
    .max(100, 'User role must be 100 characters or less')
    .trim()
    .optional(),

  action: z.string()
    .min(1, 'Action is required')
    .max(500, 'Action must be 500 characters or less')
    .trim()
    .optional(),

  benefit: z.string()
    .min(1, 'Benefit is required')
    .max(500, 'Benefit must be 500 characters or less')
    .trim()
    .optional(),

  acceptance_criteria: z.array(
    z.string()
      .max(500, 'Each acceptance criterion must be 500 characters or less')
      .trim()
  )
    .transform(val => val.filter(item => item.length > 0)) // Remove empty strings
    .optional(),

  priority: userStoryPrioritySchema.optional(),

  status: userStoryStatusSchema.optional(),

  story_points: z.number()
    .int('Story points must be an integer')
    .positive('Story points must be positive')
    .max(100, 'Story points must be 100 or less')
    .optional()
    .nullable(),
})

// Query parameters for GET /api/projects/[projectId]/user-stories
export const getUserStoriesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(50),
  sort: z.enum(['priority', 'status', 'created_at', 'updated_at', 'title']).optional().default('created_at'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
})

// Type exports
export type CreateUserStoryInput = z.infer<typeof createUserStorySchema>
export type UpdateUserStoryInput = z.infer<typeof updateUserStorySchema>
export type GetUserStoriesQuery = z.infer<typeof getUserStoriesQuerySchema>
