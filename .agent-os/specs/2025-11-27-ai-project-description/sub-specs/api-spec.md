# API Specification

This is the API specification for the spec detailed in @.agent-os/specs/2025-11-27-ai-project-description/spec.md

## Endpoints

### POST /api/ai/generate-project-description

**Purpose:** Generate an AI-powered project description based on provided project metadata.

**Authentication:** Required (user must be authenticated via Supabase Auth)

**Request Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (handled by Supabase Auth)

**Request Body:**
```json
{
  "title": "string (required) - Project title",
  "description": "string (optional) - User's manual description/draft input",
  "additionalContext": "object (optional) - Any additional project metadata fields"
}
```

**Example Request:**
```json
{
  "title": "Mobile Banking App for Elderly Users",
  "description": "An app to help seniors manage their finances more easily",
  "additionalContext": {
    "targetAudience": "Elderly users aged 65+",
    "projectPhase": "Context of Use"
  }
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "description": "string - AI-generated project description paragraph",
  "metadata": {
    "generatedAt": "ISO 8601 timestamp",
    "model": "string - AI model used (e.g., 'gpt-4', 'claude-3-opus')"
  }
}
```

**Example Response:**
```json
{
  "success": true,
  "description": "This project aims to design a mobile banking application tailored specifically for elderly users aged 65 and above, addressing the unique challenges they face when managing finances digitally. Through a human-centered design approach following ISO 9241-210 standards, we will research and understand the context of use, accessibility needs, and cognitive considerations of senior users. The application will feature simplified navigation, larger touch targets, clear visual hierarchy, and voice-assisted interactions to reduce barriers to digital banking. By focusing on usability and accessibility, this project seeks to empower elderly users to independently manage their finances with confidence, reducing their reliance on family members or bank staff for routine banking tasks.",
  "metadata": {
    "generatedAt": "2025-11-27T14:32:10.123Z",
    "model": "gpt-4-turbo"
  }
}
```

**Error Responses:**

**400 Bad Request** - Missing or invalid parameters
```json
{
  "success": false,
  "error": "Bad Request",
  "message": "Project title is required"
}
```

**401 Unauthorized** - User not authenticated
```json
{
  "success": false,
  "error": "Unauthorized",
  "message": "Authentication required"
}
```

**429 Too Many Requests** - Rate limit exceeded
```json
{
  "success": false,
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Please try again in 60 seconds.",
  "retryAfter": 60
}
```

**500 Internal Server Error** - AI provider error or server issue
```json
{
  "success": false,
  "error": "Internal Server Error",
  "message": "Failed to generate description. Please try again."
}
```

**503 Service Unavailable** - AI provider unavailable
```json
{
  "success": false,
  "error": "Service Unavailable",
  "message": "AI service temporarily unavailable. Please try again later."
}
```

## Controller Logic

### GenerateProjectDescriptionController

**Responsibilities:**
1. Validate incoming request parameters (ensure `title` is present and non-empty)
2. Extract user authentication context from Supabase Auth
3. Check rate limiting (e.g., max 10 requests per user per hour)
4. Construct AI prompt using project metadata
5. Call AI provider API (OpenAI or Anthropic)
6. Process and sanitize AI response
7. Return formatted response with generated description
8. Log generation events for monitoring and cost tracking

**Business Logic:**

1. **Input Validation:**
   - Ensure `title` is a non-empty string (max 200 characters)
   - Validate `description` if provided (max 1000 characters)
   - Sanitize input to prevent prompt injection

2. **Rate Limiting:**
   - Implement per-user rate limiting (10 generations per hour)
   - Store rate limit counters in Redis or in-memory cache
   - Return 429 error if limit exceeded

3. **Prompt Construction:**
   - Build a prompt template that includes:
     - Context about HCI projects and ISO 9241-210
     - Project metadata (title, description, additional context)
     - Instructions for paragraph format and length (100-200 words)
   - Example prompt structure:
     ```
     You are helping an HCI student create a professional project description for their human-centered design project following ISO 9241-210 standards.

     Project Title: {title}
     User's Input: {description}

     Generate a coherent, professional paragraph (100-200 words) that describes this HCI project. Include the project's purpose, target users, methodology approach, and expected impact. Make it suitable for academic documentation.
     ```

4. **AI Provider Integration:**
   - Call chosen AI provider API (OpenAI `chat.completions.create` or Anthropic `messages.create`)
   - Set appropriate parameters (temperature: 0.7, max_tokens: 300)
   - Handle API errors gracefully with retry logic (max 2 retries)

5. **Response Processing:**
   - Extract generated text from AI response
   - Trim whitespace and ensure proper formatting
   - Validate output length and quality
   - Return structured JSON response

6. **Error Handling:**
   - Catch and handle network errors, timeout errors, AI provider errors
   - Log errors for debugging and monitoring
   - Return user-friendly error messages
   - Never expose API keys or internal error details to client

7. **Logging & Monitoring:**
   - Log each generation request with timestamp, user ID, and AI model used
   - Track API costs for budgeting purposes
   - Monitor error rates and response times
