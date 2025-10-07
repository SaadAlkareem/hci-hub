# API Specification

This is the API specification for the spec detailed in @.agent-os/specs/2025-10-07-database-schema-design/spec.md

## Overview

This specification defines the API endpoints for interacting with the core database entities. All endpoints follow RESTful conventions and use Supabase client for database operations with Row Level Security enforcement.

## Authentication

All API routes require authentication via Supabase Auth. The authenticated user's ID (`auth.uid()`) is automatically used in RLS policies to ensure data access control.

## Base URL

- Development: `http://localhost:3000/api`
- Production: `https://[your-domain]/api`

## Endpoints

### Projects

#### GET /api/projects

**Purpose:** Retrieve all projects for the authenticated user

**Parameters:** None

**Response:**
```typescript
{
  data: Array<{
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    current_phase: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
    created_at: string;
    updated_at: string;
  }>;
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized (not authenticated)
- 500: Internal server error

---

#### POST /api/projects

**Purpose:** Create a new project

**Parameters:**
```typescript
{
  name: string;
  description?: string;
  current_phase?: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    current_phase: string;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request (missing required fields)
- 401: Unauthorized
- 500: Internal server error

---

#### PATCH /api/projects/[id]

**Purpose:** Update a project's details

**Parameters:**
```typescript
{
  name?: string;
  description?: string;
  current_phase?: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    current_phase: string;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

#### DELETE /api/projects/[id]

**Purpose:** Delete a project and all related entities (cascades to personas and user stories)

**Parameters:** None (ID in URL)

**Response:**
```typescript
{
  data: { success: true };
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

### Methods

#### GET /api/methods

**Purpose:** Retrieve all HCI methods from the library with optional filtering

**Parameters:**
```typescript
{
  phase?: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
  type?: 'internal' | 'external';
}
```

**Response:**
```typescript
{
  data: Array<{
    id: string;
    name: string;
    description: string;
    phase: string;
    required_materials: string[];
    expected_outcomes: string[];
    type: 'internal' | 'external';
    created_at: string;
    updated_at: string;
  }>;
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 500: Internal server error

---

#### GET /api/methods/[id]

**Purpose:** Retrieve detailed information for a specific method

**Parameters:** None (ID in URL)

**Response:**
```typescript
{
  data: {
    id: string;
    name: string;
    description: string;
    phase: string;
    required_materials: string[];
    expected_outcomes: string[];
    type: 'internal' | 'external';
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Method not found
- 500: Internal server error

---

### Personas

#### GET /api/projects/[projectId]/personas

**Purpose:** Retrieve all personas for a specific project

**Parameters:**
```typescript
{
  phase?: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
}
```

**Response:**
```typescript
{
  data: Array<{
    id: string;
    project_id: string;
    phase: string;
    name: string;
    age: number | null;
    occupation: string | null;
    bio: string | null;
    goals: string[];
    pain_points: string[];
    photo_url: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  }>;
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

#### POST /api/projects/[projectId]/personas

**Purpose:** Create a new persona for a project

**Parameters:**
```typescript
{
  phase: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
  name: string;
  age?: number;
  occupation?: string;
  bio?: string;
  goals?: string[];
  pain_points?: string[];
  photo_url?: string;
  metadata?: Record<string, any>;
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    project_id: string;
    phase: string;
    name: string;
    age: number | null;
    occupation: string | null;
    bio: string | null;
    goals: string[];
    pain_points: string[];
    photo_url: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request (missing required fields)
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

#### PATCH /api/personas/[id]

**Purpose:** Update a persona's details

**Parameters:**
```typescript
{
  name?: string;
  age?: number;
  occupation?: string;
  bio?: string;
  goals?: string[];
  pain_points?: string[];
  photo_url?: string;
  metadata?: Record<string, any>;
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    project_id: string;
    phase: string;
    name: string;
    age: number | null;
    occupation: string | null;
    bio: string | null;
    goals: string[];
    pain_points: string[];
    photo_url: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request
- 401: Unauthorized
- 404: Persona not found
- 500: Internal server error

---

#### DELETE /api/personas/[id]

**Purpose:** Delete a persona (sets persona_id to NULL in related user stories)

**Parameters:** None (ID in URL)

**Response:**
```typescript
{
  data: { success: true };
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Persona not found
- 500: Internal server error

---

### User Stories

#### GET /api/projects/[projectId]/user-stories

**Purpose:** Retrieve all user stories for a specific project

**Parameters:**
```typescript
{
  phase?: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
  persona_id?: string;
}
```

**Response:**
```typescript
{
  data: Array<{
    id: string;
    project_id: string;
    phase: string;
    persona_id: string | null;
    title: string;
    user_type: string;
    action: string;
    benefit: string;
    acceptance_criteria: string[];
    priority: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  }>;
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

#### POST /api/projects/[projectId]/user-stories

**Purpose:** Create a new user story for a project

**Parameters:**
```typescript
{
  phase: 'understand_context' | 'specify_requirements' | 'produce_design_solutions' | 'evaluate_against_requirements';
  persona_id?: string;
  title: string;
  user_type: string;
  action: string;
  benefit: string;
  acceptance_criteria?: string[];
  priority?: string;
  metadata?: Record<string, any>;
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    project_id: string;
    phase: string;
    persona_id: string | null;
    title: string;
    user_type: string;
    action: string;
    benefit: string;
    acceptance_criteria: string[];
    priority: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request (missing required fields)
- 401: Unauthorized
- 404: Project not found
- 500: Internal server error

---

#### PATCH /api/user-stories/[id]

**Purpose:** Update a user story's details

**Parameters:**
```typescript
{
  title?: string;
  user_type?: string;
  action?: string;
  benefit?: string;
  acceptance_criteria?: string[];
  priority?: string;
  persona_id?: string | null;
  metadata?: Record<string, any>;
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    project_id: string;
    phase: string;
    persona_id: string | null;
    title: string;
    user_type: string;
    action: string;
    benefit: string;
    acceptance_criteria: string[];
    priority: string | null;
    metadata: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request
- 401: Unauthorized
- 404: User story not found
- 500: Internal server error

---

#### DELETE /api/user-stories/[id]

**Purpose:** Delete a user story

**Parameters:** None (ID in URL)

**Response:**
```typescript
{
  data: { success: true };
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: User story not found
- 500: Internal server error

---

### Profile

#### GET /api/profile

**Purpose:** Retrieve the authenticated user's profile

**Parameters:** None

**Response:**
```typescript
{
  data: {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
    preferences: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 401: Unauthorized
- 404: Profile not found
- 500: Internal server error

---

#### PATCH /api/profile

**Purpose:** Update the authenticated user's profile

**Parameters:**
```typescript
{
  display_name?: string;
  avatar_url?: string;
  preferences?: Record<string, any>;
}
```

**Response:**
```typescript
{
  data: {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
    preferences: Record<string, any>;
    created_at: string;
    updated_at: string;
  };
  error: null | { message: string };
}
```

**Errors:**
- 400: Bad request
- 401: Unauthorized
- 500: Internal server error

---

## Implementation Notes

### Supabase Client Usage

All endpoints will use the Supabase JavaScript client with server-side session management:

```typescript
import { createServerClient } from '@supabase/ssr'

// In API route handler
const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  // ... cookie handling
)
```

### Error Handling

Consistent error response format:
```typescript
{
  error: {
    message: string;
    code?: string;
    details?: any;
  }
}
```

### Type Safety

Use generated Supabase types for all database operations:
```typescript
import { Database } from '@/types/database.types'

type Project = Database['public']['Tables']['projects']['Row']
type ProjectInsert = Database['public']['Tables']['projects']['Insert']
type ProjectUpdate = Database['public']['Tables']['projects']['Update']
```

### Validation

Use Zod schemas for request validation before database operations:
```typescript
import { z } from 'zod'

const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  current_phase: z.enum(['understand_context', 'specify_requirements', 'produce_design_solutions', 'evaluate_against_requirements']).optional()
})
```
