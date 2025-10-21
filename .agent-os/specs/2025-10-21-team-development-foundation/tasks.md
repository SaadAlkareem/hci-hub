# Spec Tasks

## Tasks

- [ ] 1. Database Schema Implementation
  - [ ] 1.1 Write migration file with personas and user_stories table definitions
  - [ ] 1.2 Add indexes for project_id and composite indexes for common queries
  - [ ] 1.3 Enable RLS on both tables and create RLS policies for member access
  - [ ] 1.4 Create updated_at trigger function and triggers for both tables
  - [ ] 1.5 Add TypeScript types for Persona and UserStory to lib/types/database.ts
  - [ ] 1.6 Create rollback migration file for safe reversal
  - [ ] 1.7 Test migration execution and verify tables exist with correct schema
  - [ ] 1.8 Verify RLS policies work (users can only access their project data)

- [ ] 2. Project Context Provider
  - [ ] 2.1 Create ProjectContext at lib/contexts/ProjectContext.tsx with TypeScript types
  - [ ] 2.2 Implement useProject hook that extracts projectId and fetches project data
  - [ ] 2.3 Add context provider to project layout wrapper
  - [ ] 2.4 Create useCurrentProject() hook for consuming components
  - [ ] 2.5 Test context provider by logging project data in placeholder pages
  - [ ] 2.6 Verify TypeScript compilation and proper type inference

- [ ] 3. Project Navigation & Layout
  - [ ] 3.1 Create ProjectSidebar component at components/layouts/ProjectSidebar.tsx
  - [ ] 3.2 Implement sidebar navigation with links to dashboard, personas, user-stories
  - [ ] 3.3 Add active link highlighting based on current route
  - [ ] 3.4 Create project layout at app/projects/[projectId]/layout.tsx
  - [ ] 3.5 Make sidebar responsive (collapsible on mobile, persistent on desktop)
  - [ ] 3.6 Display project name at top of sidebar using context
  - [ ] 3.7 Test navigation between routes and verify active states
  - [ ] 3.8 Verify responsive behavior on mobile and desktop viewports

- [ ] 4. Placeholder Pages
  - [ ] 4.1 Create personas page at app/projects/[projectId]/personas/page.tsx
  - [ ] 4.2 Create user-stories page at app/projects/[projectId]/user-stories/page.tsx
  - [ ] 4.3 Display "Coming Soon" message with lucide-react icon
  - [ ] 4.4 Show current project name from context to verify integration
  - [ ] 4.5 Add loading state while project context loads
  - [ ] 4.6 Test navigation to both pages and verify project context displays
  - [ ] 4.7 Verify styling is consistent with existing dashboard design

- [ ] 5. API Patterns Documentation
  - [ ] 5.1 Create docs/API_PATTERNS.md file
  - [ ] 5.2 Document route structure convention with examples
  - [ ] 5.3 Document request validation using Zod with code examples
  - [ ] 5.4 Document response format (ApiResponse<T>) with success/error examples
  - [ ] 5.5 Document error handling patterns and status codes
  - [ ] 5.6 Document authentication pattern using getCurrentUser()
  - [ ] 5.7 Document database query patterns with Supabase client
  - [ ] 5.8 Add complete example endpoint showing all patterns together

- [ ] 6. Integration & Testing
  - [ ] 6.1 Run database migration and verify tables created successfully
  - [ ] 6.2 Test RLS policies with different user accounts
  - [ ] 6.3 Navigate to /projects/[projectId]/personas and verify project name displays
  - [ ] 6.4 Navigate to /projects/[projectId]/user-stories and verify project name displays
  - [ ] 6.5 Test sidebar navigation and active state highlighting
  - [ ] 6.6 Test responsive behavior on mobile viewport
  - [ ] 6.7 Run npm run build and verify successful compilation
  - [ ] 6.8 Run npm run lint and verify no errors
  - [ ] 6.9 Run npx tsc --noEmit and verify no TypeScript errors
