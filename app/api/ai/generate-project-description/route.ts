import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateProjectDescription } from '@/lib/services/ai-service'
import { z } from 'zod'

/**
 * Validation schema for generate project description request
 */
const generateDescriptionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  additionalContext: z.object({
    targetAudience: z.string().optional(),
    projectPhase: z.string().optional(),
  }).optional(),
})

/**
 * Rate limiting map: stores user request counts
 * In production, use Redis or a database for persistent rate limiting
 */
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

/**
 * Rate limit configuration
 */
const RATE_LIMIT = {
  maxRequests: 10,
  windowMs: 60 * 60 * 1000, // 1 hour
}

/**
 * Check if user has exceeded rate limit
 */
function checkRateLimit(userId: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now()
  const userLimit = rateLimitMap.get(userId)

  // No previous requests or window expired
  if (!userLimit || now > userLimit.resetAt) {
    rateLimitMap.set(userId, {
      count: 1,
      resetAt: now + RATE_LIMIT.windowMs,
    })
    return { allowed: true }
  }

  // Check if limit exceeded
  if (userLimit.count >= RATE_LIMIT.maxRequests) {
    const retryAfter = Math.ceil((userLimit.resetAt - now) / 1000)
    return { allowed: false, retryAfter }
  }

  // Increment count
  userLimit.count += 1
  return { allowed: true }
}

/**
 * POST /api/ai/generate-project-description
 * Generate an AI-powered project description
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized', message: 'Authentication required' },
        { status: 401 }
      )
    }

    // Check rate limit
    const rateLimit = checkRateLimit(user.id)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Too Many Requests',
          message: `Rate limit exceeded. Please try again in ${rateLimit.retryAfter} seconds.`,
          retryAfter: rateLimit.retryAfter,
        },
        { status: 429 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const parseResult = generateDescriptionSchema.safeParse(body)

    if (!parseResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Bad Request',
          message: parseResult.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
        },
        { status: 400 }
      )
    }

    const { title, description, additionalContext } = parseResult.data

    // Generate project description using AI service
    const result = await generateProjectDescription({
      title,
      description,
      additionalContext,
    })

    // Log generation for monitoring and cost tracking
    console.log('[AI Generation]', {
      userId: user.id,
      timestamp: new Date().toISOString(),
      model: result.model,
      titleLength: title.length,
      descriptionLength: result.description.length,
    })

    // Return success response
    return NextResponse.json(
      {
        success: true,
        description: result.description,
        metadata: {
          generatedAt: result.generatedAt,
          model: result.model,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    // Handle specific error types
    if (error instanceof Error) {
      // OpenAI API errors
      if (error.message.includes('OpenAI API Error')) {
        console.error('[AI Service Error]', error.message)
        return NextResponse.json(
          {
            success: false,
            error: 'Service Unavailable',
            message: 'AI service temporarily unavailable. Please try again later.',
          },
          { status: 503 }
        )
      }

      // Missing API key
      if (error.message.includes('OPENAI_API_KEY')) {
        console.error('[Configuration Error]', error.message)
        return NextResponse.json(
          {
            success: false,
            error: 'Internal Server Error',
            message: 'AI service is not properly configured.',
          },
          { status: 500 }
        )
      }
    }

    // Generic error handling
    console.error('[Unexpected Error] POST /api/ai/generate-project-description:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: 'Failed to generate description. Please try again.',
      },
      { status: 500 }
    )
  }
}
