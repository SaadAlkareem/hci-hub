# Technical Specification

This is the technical specification for the spec detailed in @.agent-os/specs/2025-11-14-team-collaboration-invitations/spec.md

## Technical Requirements

### Email Service Integration

- **Email Provider:** Integrate Resend or SendGrid for transactional email sending
- **Email Templates:** Create HTML email templates using React Email or MJML for professional, responsive emails
- **Email Content:** Include project details, inviter name/avatar, call-to-action button, and account creation instructions
- **Rate Limiting:** Implement rate limiting to prevent invitation spam (max 20 invitations per user per hour)
- **Email Validation:** Validate email addresses using RFC 5322 standard before sending invitations
- **Bounce Handling:** Track email bounces and mark invitation status accordingly

### Invitation Link Generation

- **Token Format:** Generate cryptographically secure random tokens using `crypto.randomBytes(32).toString('base64url')`
- **Link Structure:** `https://hci-hub.com/invites/{token}` format for clean, shareable URLs
- **Link Validation:** Verify token validity, expiration, and reusability before allowing access
- **Expiration Logic:** Implement time-based expiration check using `expires_at` timestamp comparison
- **Usage Tracking:** Count how many users joined via each link for analytics

### Authentication & Authorization

- **Protected Routes:** All invitation API endpoints require authentication except invitation acceptance page (public)
- **Permission Checks:** Only project owners and members can send invitations; viewers cannot
- **Role Validation:** Validate that selected role is one of: owner, editor, viewer, member
- **Invitation Ownership:** Users can only cancel their own sent invitations or project owner can cancel any
- **Link Ownership:** Only the user who created an invitation link can disable/delete it, or project owner

### UI/UX Requirements

- **Invitation Form:** Modal dialog with email input, role selector, optional message textarea, and send button
- **Link Generator:** Modal with role selector, expiration dropdown, generated link display with copy button
- **Pending Invitations List:** Sortable table with columns: recipient, role, sent date, status, actions
- **Invitation Card:** Beautiful card UI showing project details, inviter info, role badge, accept/decline buttons
- **Team Member List:** Enhanced table showing name, role, invited by (with avatar), joined date, actions
- **Loading States:** Skeleton loaders for async operations (sending invite, accepting invitation)
- **Error Handling:** Clear error messages for failed invitations, expired links, invalid emails
- **Success Feedback:** Toast notifications for successful invitation sends, acceptances, cancellations

### Performance Considerations

- **Optimistic Updates:** Use TanStack Query optimistic updates for instant UI feedback on invitation actions
- **Pagination:** Implement cursor-based pagination for large team member and invitation lists (20 items per page)
- **Debouncing:** Debounce email input validation to avoid excessive API calls (300ms delay)
- **Caching:** Cache team member list and invitation status using TanStack Query with 5-minute stale time
- **Background Jobs:** Send invitation emails asynchronously using background job queue (optional)

### Security Requirements

- **CSRF Protection:** Implement CSRF tokens for all invitation mutation endpoints
- **SQL Injection Prevention:** Use parameterized queries and Supabase's built-in protections
- **XSS Prevention:** Sanitize all user input (email, messages) before displaying or storing
- **Rate Limiting:** Apply rate limits to prevent abuse: 20 invitations/hour per user, 5 link generations/hour
- **Token Security:** Store invitation tokens hashed in database, compare using secure comparison
- **Expiration Enforcement:** Always check link expiration on server-side, never trust client
- **Role Escalation Prevention:** Prevent non-owners from inviting with "owner" role

### Integration Points

- **Supabase Auth:** Integrate with existing auth system for user lookup by email
- **Project Context Provider:** Use existing project context for current project ID
- **Email Templates:** Create reusable email template components with project branding
- **Notification System:** Prepare hooks for future in-app notification integration (optional)

## External Dependencies

### Resend (Email Service)

- **Package:** `resend` (npm package)
- **Purpose:** Send transactional invitation emails with high deliverability
- **Justification:** Resend offers modern API, React Email support, generous free tier (3,000 emails/month), and excellent Next.js integration
- **Version:** `^3.0.0`
- **Configuration:** Requires `RESEND_API_KEY` environment variable
- **Alternative:** SendGrid if Resend doesn't meet requirements

### React Email (Email Templates)

- **Package:** `@react-email/components` and `@react-email/render`
- **Purpose:** Build responsive HTML email templates using React components
- **Justification:** Type-safe email templates, component reusability, preview tooling, and Resend integration
- **Version:** `^0.0.21`
- **Usage:** Create `emails/invitation-email.tsx` component for invitation template

### UUID (Token Generation Enhancement)

- **Package:** Built-in Node.js `crypto` module (no external package needed)
- **Purpose:** Generate cryptographically secure random tokens for invitation links
- **Justification:** Native Node.js API, no additional dependencies, proven security
- **Usage:** `crypto.randomBytes(32).toString('base64url')` for URL-safe tokens
