// File: lib/services/ai-service.ts

import OpenAI from 'openai'

/**
 * Initialize OpenAI client with API key from environment
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

/**
 * Input parameters for generating a project description
 */
export interface GenerateProjectDescriptionInput {
  title: string
  description?: string
  additionalContext?: {
    targetAudience?: string
    projectPhase?: string
    [key: string]: string | undefined
  }
}

/**
 * Output from AI project description generation
 */
export interface GenerateProjectDescriptionOutput {
  description: string
  model: string
  generatedAt: string
}

/**
 * Generates an AI-powered project description for HCI projects
 *
 * @param input - Project metadata (title, description, additional context)
 * @returns Generated description, model info, and timestamp
 * @throws Error if API key is missing or generation fails
 */
export async function generateProjectDescription(
  input: GenerateProjectDescriptionInput
): Promise<GenerateProjectDescriptionOutput> {
  // Validate API key
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured in environment variables')
  }

  // Build the AI prompt
  const prompt = buildProjectDescriptionPrompt(input)

  try {
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert in Human-Computer Interaction (HCI) and ISO 9241-210 standards. You help students create professional project descriptions for their HCI design projects.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
    })

    const generatedDescription = completion.choices[0]?.message?.content?.trim()

    if (!generatedDescription) {
      throw new Error('AI generated an empty response')
    }

    return {
      description: generatedDescription,
      model: completion.model,
      generatedAt: new Date().toISOString(),
    }
  } catch (error) {
    // Handle OpenAI-specific errors
    if (error instanceof OpenAI.APIError) {
      throw new Error(`OpenAI API Error: ${error.message}`)
    }

    // Re-throw other errors
    throw error
  }
}

/**
 * Builds the AI prompt for project description generation
 */
function buildProjectDescriptionPrompt(input: GenerateProjectDescriptionInput): string {
  const { title, description, additionalContext } = input

  const prompt = `
# HCI Project Description Generation

Generate a professional, coherent paragraph (100-200 words) that describes the following HCI/UX design project.

## Project Information

**Title:** ${title}
${description ? `**User's Input:** ${description}` : ''}
${additionalContext?.targetAudience ? `**Target Audience:** ${additionalContext.targetAudience}` : ''}
${additionalContext?.projectPhase ? `**Project Phase:** ${additionalContext.projectPhase}` : ''}

## Requirements

- Create a comprehensive paragraph suitable for academic documentation
- Include the project's purpose and target users
- Reference the human-centered design approach following ISO 9241-210 standards
- Mention the methodology approach and expected impact
- Keep it professional and appropriate for HCI students
- Length: 100-200 words
- Format: Single coherent paragraph

Generate the project description now.
`.trim()

  return prompt
}
