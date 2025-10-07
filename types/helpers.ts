/**
 * Helper types for common query patterns and relationships
 */

import type { Project, Persona, UserStory } from './database.types'

// Project with related entities
export type ProjectWithPersonas = Project & {
  personas: Persona[]
}

export type ProjectWithUserStories = Project & {
  user_stories: UserStory[]
}

export type ProjectWithAll = Project & {
  personas: Persona[]
  user_stories: UserStory[]
}

// Persona with related user stories
export type PersonaWithUserStories = Persona & {
  user_stories: UserStory[]
}

// User story with related persona
export type UserStoryWithPersona = UserStory & {
  persona: Persona | null
}

// API Response types
export type ApiResponse<T> = {
  data: T | null
  error: ApiError | null
}

export type ApiError = {
  message: string
  code?: string
  details?: unknown
}

// Phase-specific filtering
export type PhaseFilter = {
  phase?: Project['current_phase']
}

// Pagination types
export type PaginationParams = {
  page?: number
  limit?: number
}

export type PaginatedResponse<T> = {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    hasMore: boolean
  }
  error: ApiError | null
}
