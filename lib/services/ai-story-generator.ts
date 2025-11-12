import type { CreateUserStoryInput } from '@/lib/validations/user-story'

/**
 * Mock AI Story Generator Service
 *
 * This is a placeholder implementation that generates user stories based on a description.
 * In production, this would be replaced with actual AI integration (e.g., OpenAI GPT-4).
 *
 * The mock generates realistic-looking stories with randomized values for demonstration.
 */

interface GenerateStoryOptions {
  description: string
  projectId?: string
}

interface GeneratedStory {
  title: string
  user_role: string
  action: string
  benefit: string
  acceptance_criteria: string[]
  priority: 'low' | 'medium' | 'high' | 'critical'
  story_points: number
}

// Mock user roles for random selection
const MOCK_ROLES = [
  'user',
  'admin',
  'guest',
  'customer',
  'student',
  'instructor',
  'manager',
  'developer'
]

// Mock priorities with weighted distribution (medium/high more common)
const MOCK_PRIORITIES: Array<'low' | 'medium' | 'high' | 'critical'> = [
  'low',
  'medium', 'medium', 'medium',
  'high', 'high',
  'critical'
]

/**
 * Generate a user story from a description using mock AI
 *
 * @param options - Generation options including description
 * @returns Generated user story data
 *
 * @example
 * ```typescript
 * const story = await generateUserStory({
 *   description: "Users need to be able to filter projects by status"
 * })
 * ```
 */
export async function generateUserStory(
  options: GenerateStoryOptions
): Promise<GeneratedStory> {
  const { description } = options

  // Simulate AI processing delay (200-800ms)
  await new Promise(resolve =>
    setTimeout(resolve, 200 + Math.random() * 600)
  )

  // Extract keywords from description for more realistic generation
  const keywords = extractKeywords(description.toLowerCase())
  const hasAuth = keywords.some(k => ['login', 'auth', 'sign', 'register'].includes(k))
  const hasFilter = keywords.some(k => ['filter', 'search', 'find'].includes(k))
  const hasCreate = keywords.some(k => ['create', 'add', 'new'].includes(k))
  const hasExport = keywords.some(k => ['export', 'download', 'save'].includes(k))

  // Generate story based on keywords
  let story: GeneratedStory

  if (hasAuth) {
    story = generateAuthStory(description)
  } else if (hasFilter) {
    story = generateFilterStory(description)
  } else if (hasCreate) {
    story = generateCreateStory(description)
  } else if (hasExport) {
    story = generateExportStory(description)
  } else {
    story = generateGenericStory(description)
  }

  return story
}

/**
 * Extract keywords from description text
 */
function extractKeywords(text: string): string[] {
  return text
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3)
}

/**
 * Generate a random element from an array
 */
function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * Generate story points (1, 2, 3, 5, 8, 13)
 */
function generateStoryPoints(): number {
  const points = [1, 2, 3, 5, 8, 13]
  return randomElement(points)
}

/**
 * Generate authentication-related story
 */
function generateAuthStory(description: string): GeneratedStory {
  void description // Mock function - description not used
  return {
    title: 'User Authentication and Login',
    user_role: 'user',
    action: 'securely log in to the system',
    benefit: 'access my personalized content and protected features',
    acceptance_criteria: [
      'User can enter email and password on login page',
      'System validates credentials against database',
      'Successful login redirects to dashboard',
      'Failed login shows appropriate error message',
      'Password is masked during input',
      'Session is maintained for 24 hours'
    ],
    priority: 'high',
    story_points: 5
  }
}

/**
 * Generate filter/search-related story
 */
function generateFilterStory(description: string): GeneratedStory {
  void description // Mock function - description not used
  return {
    title: 'Filter and Search Functionality',
    user_role: randomElement(MOCK_ROLES),
    action: 'filter and search items based on various criteria',
    benefit: 'quickly find the specific items I need without scrolling through all results',
    acceptance_criteria: [
      'Search bar is prominently displayed',
      'Search updates results in real-time as user types',
      'Multiple filter options are available (status, date, category)',
      'Filters can be combined for refined results',
      'Clear filters button resets all selections',
      'Results count is displayed'
    ],
    priority: 'medium',
    story_points: 3
  }
}

/**
 * Generate create/add-related story
 */
function generateCreateStory(description: string): GeneratedStory {
  void description // Mock function - description not used
  return {
    title: 'Create New Item',
    user_role: randomElement(MOCK_ROLES),
    action: 'create a new item with relevant details',
    benefit: 'add content to the system for tracking and management',
    acceptance_criteria: [
      'Create button is easily accessible',
      'Form includes all required fields with validation',
      'Optional fields are clearly marked',
      'Form shows real-time validation errors',
      'Success message displayed after creation',
      'User is redirected to the new item detail page'
    ],
    priority: randomElement(MOCK_PRIORITIES),
    story_points: generateStoryPoints()
  }
}

/**
 * Generate export/download-related story
 */
function generateExportStory(description: string): GeneratedStory {
  void description // Mock function - description not used
  return {
    title: 'Export Data Functionality',
    user_role: randomElement(MOCK_ROLES),
    action: 'export my data in various formats',
    benefit: 'use the data in external tools and create backups',
    acceptance_criteria: [
      'Export button available on list pages',
      'Multiple format options (CSV, PDF, JSON)',
      'Export includes all visible columns and filters',
      'Progress indicator shown during export',
      'File downloads automatically when ready',
      'Export filename includes timestamp'
    ],
    priority: 'low',
    story_points: 3
  }
}

/**
 * Generate generic story based on description
 */
function generateGenericStory(description: string): GeneratedStory {
  // Extract first meaningful words for title
  const words = description.split(' ').filter(w => w.length > 2).slice(0, 5)
  const title = words
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return {
    title: title || 'New Feature Implementation',
    user_role: randomElement(MOCK_ROLES),
    action: 'perform the requested action',
    benefit: 'achieve my goals more efficiently',
    acceptance_criteria: [
      'Feature is accessible from main navigation',
      'UI is intuitive and follows design system',
      'Feature works on desktop and mobile devices',
      'Error handling is implemented',
      'Loading states are shown during processing',
      'Success/error feedback is provided to user'
    ],
    priority: randomElement(MOCK_PRIORITIES),
    story_points: generateStoryPoints()
  }
}

/**
 * Validate generated story meets minimum requirements
 */
export function validateGeneratedStory(story: GeneratedStory): boolean {
  return !!(
    story.title &&
    story.user_role &&
    story.action &&
    story.benefit &&
    story.acceptance_criteria.length > 0 &&
    story.priority &&
    story.story_points > 0
  )
}

/**
 * Convert generated story to CreateUserStoryInput format
 */
export function storyToInput(story: GeneratedStory, description: string): CreateUserStoryInput {
  return {
    title: story.title,
    user_role: story.user_role,
    action: story.action,
    benefit: story.benefit,
    description: description,
    acceptance_criteria: story.acceptance_criteria,
    priority: story.priority,
    story_points: story.story_points,
    generation_method: 'ai_generated' as const,
    dependencies: [],
    status: 'backlog' as const
  }
}
