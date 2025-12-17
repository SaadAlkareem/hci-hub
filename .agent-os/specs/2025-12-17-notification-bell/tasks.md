# Spec Tasks

## Tasks

- [ ] 1. Database Schema & Migration Setup
  - [ ] 1.1 Write migration file to create notifications table with all columns and constraints
  - [ ] 1.2 Create indexes for user_id, creator_id, project_id, and composite queries
  - [ ] 1.3 Implement Row-Level Security policies for notifications table
  - [ ] 1.4 Create database trigger function to auto-generate notifications on journey_map INSERT
  - [ ] 1.5 Test migration rollback and re-apply to ensure idempotency
  - [ ] 1.6 Verify RLS policies prevent unauthorized access in Supabase dashboard

- [ ] 2. Notification Data Layer & Hooks
  - [ ] 2.1 Write tests for useNotifications hook (fetch, filter, count logic)
  - [ ] 2.2 Create useNotifications TanStack Query hook with Supabase client integration
  - [ ] 2.3 Implement unread count calculation (exclude creator_id = user_id)
  - [ ] 2.4 Add joined queries for creator name and project name denormalization
  - [ ] 2.5 Configure TanStack Query cache settings (staleTime, refetchOnMount)
  - [ ] 2.6 Verify all hook tests pass with proper mocking

- [ ] 3. NotificationBell Component
  - [ ] 3.1 Write tests for NotificationBell component (rendering, badge count, dropdown behavior)
  - [ ] 3.2 Create NotificationBell component with Bell icon from lucide-react
  - [ ] 3.3 Implement orange badge overlay with dynamic count display
  - [ ] 3.4 Add dropdown/popover integration using existing shadcn/ui component
  - [ ] 3.5 Implement notification list rendering with proper formatting ("User X created (N) Journey Map(s) in Project Y")
  - [ ] 3.6 Add empty state message ("No notifications yet")
  - [ ] 3.7 Implement chronological sorting (newest first) and scrollable list styling
  - [ ] 3.8 Add ARIA labels and keyboard navigation support for accessibility
  - [ ] 3.9 Verify all component tests pass

- [ ] 4. Dashboard Integration & Styling
  - [ ] 4.1 Write integration tests for NotificationBell in dashboard header
  - [ ] 4.2 Add NotificationBell to dashboard header/navigation layout component
  - [ ] 4.3 Position bell icon in top-right area with responsive Tailwind classes
  - [ ] 4.4 Verify orange badge color matches existing project color scheme (reuse existing Tailwind config)
  - [ ] 4.5 Test responsive behavior on mobile, tablet, and desktop screen sizes
  - [ ] 4.6 Verify all integration tests pass

- [ ] 5. Journey Map Integration & Testing
  - [ ] 5.1 Write end-to-end tests for notification creation when Journey Map is created
  - [ ] 5.2 Verify database trigger creates notification rows for all project members (excluding creator)
  - [ ] 5.3 Test badge count updates correctly on page refresh after Journey Map creation
  - [ ] 5.4 Verify user's own Journey Map creations appear in list but don't increment badge
  - [ ] 5.5 Test notification filtering (only shows notifications from projects user is member of)
  - [ ] 5.6 Test notification persistence across logout/login sessions
  - [ ] 5.7 Verify all end-to-end tests pass and build succeeds
