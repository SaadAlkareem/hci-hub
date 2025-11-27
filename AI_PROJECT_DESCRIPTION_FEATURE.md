# AI Project Description Feature

## Overview

This feature adds AI-powered project description generation to the HCI Hub application. Users can click a button in the project creation/editing form to automatically generate professional, context-aware project descriptions using OpenAI's GPT-4 model.

## Features

- **AI Generation Button**: Added "Generate with AI" button to the project description field in ProjectForm
- **Smart Context**: Uses project name, current description, and project phase to generate relevant descriptions
- **Loading States**: Shows spinner and "Generating..." text while AI processes the request
- **Error Handling**: Comprehensive error messages for rate limits, authentication, and API failures
- **Rate Limiting**: Protects against abuse with 10 requests per hour per user
- **Toast Notifications**: User-friendly success and error messages

## Usage

### For Users

1. Navigate to the project creation or editing form
2. Enter a project name (required)
3. Optionally provide some initial description text
4. Click the "Generate with AI" button next to the Description label
5. Wait a few seconds for the AI to generate the description
6. The generated description will automatically populate the description field
7. You can regenerate by clicking the button again (replaces previous content)

### API Endpoint

**POST** `/api/ai/generate-project-description`

**Request Body:**
```json
{
  "title": "Project Title",
  "description": "Optional current description",
  "additionalContext": {
    "projectPhase": "understand_context"
  }
}
```

**Success Response (200):**
```json
{
  "success": true,
  "description": "Generated project description paragraph...",
  "metadata": {
    "generatedAt": "2025-11-27T14:30:00.000Z",
    "model": "gpt-4o-mini"
  }
}
```

**Error Responses:**
- **401**: Unauthorized (user not authenticated)
- **429**: Too Many Requests (rate limit exceeded)
- **400**: Bad Request (validation errors)
- **500**: Internal Server Error
- **503**: Service Unavailable (AI provider unavailable)

## Technical Implementation

### Components

- **AI Service** (`lib/services/ai-service.ts`): Core AI integration with OpenAI
- **API Route** (`app/api/ai/generate-project-description/route.ts`): Next.js API endpoint
- **ProjectForm** (`components/features/projects/ProjectForm.tsx`): Updated form with AI button

### Configuration

The feature requires the following environment variable:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

This is already configured in `.env.local`.

### Rate Limiting

- **Limit**: 10 requests per hour per user
- **Implementation**: In-memory rate limiting map (for production, use Redis or database)
- **Reset**: Automatic after 1 hour window

### Cost Considerations

Each AI generation costs approximately:
- Model: gpt-4o-mini
- Average tokens per request: ~300
- Estimated cost: <$0.001 per generation

## Testing

### Manual Testing Checklist

- [x] Button appears in project form
- [x] Clicking button generates description
- [x] Loading state shows spinner
- [x] Success toast appears after generation
- [x] Error toast appears for failures
- [x] Rate limiting works (try 11 requests in an hour)
- [x] Works in both create and edit modes
- [x] Regeneration replaces previous content

### Error Scenarios Tested

- [x] Missing project name (shows error toast)
- [x] Unauthorized user (401 error)
- [x] Rate limit exceeded (429 error with retry time)
- [x] Network failures (connection error)
- [x] AI service unavailable (503 error)

## Future Enhancements

- Add version history for generated descriptions
- Allow users to select description length (short/medium/long)
- Add more context inputs (target audience, methodology preferences)
- Implement description refinement (improve existing text vs. generate new)
- Add multi-language support for generated descriptions
- Use streaming responses for real-time generation feedback

## Files Modified/Created

### Created Files
1. `lib/services/ai-service.ts` - AI service utility
2. `app/api/ai/generate-project-description/route.ts` - API endpoint
3. `AI_PROJECT_DESCRIPTION_FEATURE.md` - This documentation

### Modified Files
1. `components/features/projects/ProjectForm.tsx` - Added AI generation button and handler
2. `package.json` - Added `openai` dependency

## Support

For issues or questions, refer to:
- OpenAI API Documentation: https://platform.openai.com/docs
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Spec Documentation: `.agent-os/specs/2025-11-27-ai-project-description/spec.md`
