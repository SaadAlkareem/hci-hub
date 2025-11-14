# Spec Tasks

## Tasks

- [ ] 1. Database Schema & Migration Setup
  - [ ] 1.1 Create migration file for project_invitations table with all fields, constraints, and indexes
  - [ ] 1.2 Create migration file for invitation_links table with all fields, constraints, and indexes
  - [ ] 1.3 Add invited_by, invitation_source, and invitation_accepted_at columns to project_members table
  - [ ] 1.4 Implement Row Level Security policies for project_invitations table
  - [ ] 1.5 Implement Row Level Security policies for invitation_links table
  - [ ] 1.6 Create triggers for updated_at timestamps on new tables
  - [ ] 1.7 Test migration execution and verify all tables, indexes, and policies are created correctly
  - [ ] 1.8 Create rollback migration script for safe revert if needed

- [ ] 2. Email Service Integration & Templates
  - [ ] 2.1 Install Resend and React Email dependencies (resend, @react-email/components, @react-email/render)
  - [ ] 2.2 Configure Resend API key in environment variables and validate on startup
  - [ ] 2.3 Create invitation email template component using React Email with project details and inviter info
  - [ ] 2.4 Implement email sending utility function with error handling and logging
  - [ ] 2.5 Create email preview development endpoint for testing templates
  - [ ] 2.6 Test email delivery with test accounts and verify HTML rendering across email clients
  - [ ] 2.7 Implement email bounce tracking and error handling

- [ ] 3. Backend API - Invitation Management
  - [ ] 3.1 Write API tests for email invitation endpoints (create, list, cancel)
  - [ ] 3.2 Implement POST /api/projects/:projectId/invitations/email endpoint with validation and email sending
  - [ ] 3.3 Implement GET /api/projects/:projectId/invitations/email endpoint with pagination and filtering
  - [ ] 3.4 Implement PATCH /api/invitations/:invitationId/cancel endpoint with permission checks
  - [ ] 3.5 Write API tests for invitation link endpoints (create, list, update, delete)
  - [ ] 3.6 Implement POST /api/projects/:projectId/invitations/link endpoint with token generation
  - [ ] 3.7 Implement GET /api/projects/:projectId/invitations/link endpoint with usage stats
  - [ ] 3.8 Implement PATCH and DELETE endpoints for invitation link management
  - [ ] 3.9 Verify all API tests pass and error handling works correctly

- [ ] 4. Backend API - Invitation Acceptance
  - [ ] 4.1 Write API tests for invitation acceptance flow (get details, accept, decline, redeem)
  - [ ] 4.2 Implement GET /api/invites/:token endpoint for public invitation details
  - [ ] 4.3 Implement GET /api/invitations/pending endpoint for user's pending invitations
  - [ ] 4.4 Implement POST /api/invitations/:invitationId/accept endpoint with project_members creation
  - [ ] 4.5 Implement POST /api/invitations/:invitationId/decline endpoint with status update
  - [ ] 4.6 Implement POST /api/invites/:token/redeem endpoint for link-based joins
  - [ ] 4.7 Add rate limiting middleware to all invitation endpoints
  - [ ] 4.8 Verify all acceptance flow tests pass and edge cases are handled

- [ ] 5. Frontend Components - Invitation Forms
  - [ ] 5.1 Write component tests for InviteByEmailForm component
  - [ ] 5.2 Create InviteByEmailForm with email input, role selector, message textarea, and validation
  - [ ] 5.3 Write component tests for GenerateInviteLinkForm component
  - [ ] 5.4 Create GenerateInviteLinkForm with role selector, expiration dropdown, and link display
  - [ ] 5.5 Create InvitationFormDialog modal wrapper for both invitation types
  - [ ] 5.6 Implement form validation with Zod schemas and error display
  - [ ] 5.7 Add loading states, success feedback, and error handling to forms
  - [ ] 5.8 Verify all form component tests pass

- [ ] 6. Frontend Components - Invitation Management
  - [ ] 6.1 Write component tests for PendingInvitationsList component
  - [ ] 6.2 Create PendingInvitationsList showing email invitations with status and cancel action
  - [ ] 6.3 Write component tests for ActiveLinksList component
  - [ ] 6.4 Create ActiveLinksList showing invitation links with usage stats and disable/delete actions
  - [ ] 6.5 Write component tests for InvitationManagementDashboard component
  - [ ] 6.6 Create InvitationManagementDashboard with tabs for pending invitations and active links
  - [ ] 6.7 Implement pagination, filtering, and sorting for invitation lists
  - [ ] 6.8 Verify all invitation management component tests pass

- [ ] 7. Frontend Components - Invitation Acceptance
  - [ ] 7.1 Write component tests for InvitationCard component
  - [ ] 7.2 Create InvitationCard showing project details, inviter info, and accept/decline buttons
  - [ ] 7.3 Write component tests for PendingInvitationsPage component
  - [ ] 7.4 Create PendingInvitationsPage listing all user's pending invitations
  - [ ] 7.5 Write component tests for InviteAcceptancePage component
  - [ ] 7.6 Create InviteAcceptancePage handling token-based invitation acceptance with auth flow
  - [ ] 7.7 Implement authentication redirect logic for unauthenticated invitation acceptance
  - [ ] 7.8 Verify all acceptance component tests pass

- [ ] 8. Frontend Components - Enhanced Team Display
  - [ ] 8.1 Write component tests for TeamMembersList component
  - [ ] 8.2 Create TeamMembersList showing members with invited_by info and join date
  - [ ] 8.3 Add invitation source badges (email, link, direct) to member list
  - [ ] 8.4 Implement role management actions for project owners (change role, remove member)
  - [ ] 8.5 Add search and filter functionality for team members
  - [ ] 8.6 Update ProjectTeamPage to integrate invitation management and team display
  - [ ] 8.7 Verify all team display component tests pass

- [ ] 9. Data Layer - React Query Hooks
  - [ ] 9.1 Write tests for useInvitations custom hook
  - [ ] 9.2 Create useInvitations hook for fetching email invitations with pagination
  - [ ] 9.3 Write tests for useInvitationLinks custom hook
  - [ ] 9.4 Create useInvitationLinks hook for fetching invitation links with caching
  - [ ] 9.5 Write tests for useSendInvitation mutation hook
  - [ ] 9.6 Create useSendInvitation mutation hook with optimistic updates and error handling
  - [ ] 9.7 Create useAcceptInvitation, useDeclineInvitation, and useRedeemLink mutation hooks
  - [ ] 9.8 Create useCancelInvitation, useUpdateLink, and useDeleteLink mutation hooks
  - [ ] 9.9 Verify all data layer hooks work correctly with proper cache invalidation

- [ ] 10. Integration & User Flows
  - [ ] 10.1 Integrate invitation management into project settings/team page
  - [ ] 10.2 Add "Invite Team Member" button to project dashboard with modal trigger
  - [ ] 10.3 Create invitation acceptance route at /invites/[token] with proper routing
  - [ ] 10.4 Add pending invitations notification indicator to user dashboard/navbar
  - [ ] 10.5 Implement email notification preview page at /dev/emails for development
  - [ ] 10.6 Test complete user flow: send email invitation → receive email → accept → join project
  - [ ] 10.7 Test complete user flow: generate link → share link → user clicks → redeem → join project
  - [ ] 10.8 Test edge cases: expired invitations, duplicate invitations, cancelled invitations
  - [ ] 10.9 Verify build passes, no TypeScript errors, and lint passes

- [ ] 11. Documentation & Deployment
  - [ ] 11.1 Update API documentation with all new invitation endpoints
  - [ ] 11.2 Document email template customization and configuration
  - [ ] 11.3 Add environment variable setup instructions (RESEND_API_KEY)
  - [ ] 11.4 Create user guide for invitation features with screenshots
  - [ ] 11.5 Update database migration guide with new tables and RLS policies
  - [ ] 11.6 Run final integration tests and fix any issues
  - [ ] 11.7 Update CHANGELOG.md with new features
  - [ ] 11.8 Create pull request with comprehensive description and test plan
