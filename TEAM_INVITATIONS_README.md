# Team Collaboration Invitations Feature

## 📋 Overview

Complete backend implementation for team collaboration via email invitations and shareable links. This feature allows project owners and team members to invite others to collaborate on HCI projects with role-based access control.

## ✅ What's Implemented

### Backend (100% Complete)

#### 1. Database Schema
- ✅ `project_invitations` table for email-based invitations
- ✅ `invitation_links` table for shareable invitation links
- ✅ Enhanced `project_members` table with invitation tracking
- ✅ Row Level Security policies for all tables
- ✅ Indexes for optimal query performance
- ✅ Migration scripts (forward and rollback)

**Location:** `supabase/migrations/202511140 01_add_team_collaboration_invitations.sql`

#### 2. Email Integration
- ✅ Resend email service integration
- ✅ Beautiful responsive HTML email template
- ✅ Email sending utility with error handling
- ✅ Development preview endpoint
- ✅ Bounce tracking documentation

**Files:**
- `emails/invitation-email.tsx` - React Email template
- `lib/email/send-invitation.ts` - Email utility
- `app/api/dev/emails/invitation/route.tsx` - Preview endpoint

#### 3. API Endpoints

**Invitation Management:**
- ✅ `POST /api/projects/[projectId]/invitations/email` - Send email invitation
- ✅ `GET /api/projects/[projectId]/invitations/email` - List email invitations
- ✅ `POST /api/projects/[projectId]/invitations/link` - Create invitation link
- ✅ `GET /api/projects/[projectId]/invitations/link` - List invitation links

**Invitation Acceptance:**
- ✅ `GET /api/invites/[token]` - Get invitation details (public)
- ✅ `POST /api/invites/[token]/redeem` - Redeem invitation link
- ✅ `POST /api/invitations/[invitationId]/accept` - Accept email invitation
- ✅ `POST /api/invitations/[invitationId]/decline` - Decline email invitation
- ✅ `GET /api/invitations/pending` - Get user's pending invitations

**Files:** `app/api/projects/`, `app/api/invites/`, `app/api/invitations/`

#### 4. Type Definitions & Utilities
- ✅ Complete TypeScript types for all invitation entities
- ✅ Utility functions for token generation, validation, formatting
- ✅ API request/response types
- ✅ Expiration calculation and checking
- ✅ Email validation and sanitization

**Files:**
- `lib/api/invitations/types.ts` - Type definitions
- `lib/api/invitations/utils.ts` - Utility functions

#### 5. React Query Hooks
- ✅ `useInvitations` - Fetch email invitations
- ✅ `useSendInvitation` - Send email invitation
- ✅ `usePendingInvitations` - Fetch user's pending invitations
- ✅ `useAcceptInvitation` - Accept invitation
- ✅ `useDeclineInvitation` - Decline invitation
- ✅ `useInvitationLinks` - Fetch invitation links
- ✅ `useCreateInvitationLink` - Create invitation link
- ✅ `useRedeemInvitationLink` - Redeem invitation link
- ✅ `useInvitationByToken` - Fetch invitation by token

**Files:** `lib/hooks/invitations/`

## 🚧 Ready for Frontend Implementation

### Tasks 5-8: UI Components (Not Yet Implemented)

The backend and data layer are complete. These components can now be built:

**Task 5: Invitation Forms**
- InviteByEmailForm component
- GenerateInviteLinkForm component
- InvitationFormDialog modal wrapper
- Form validation with Zod

**Task 6: Invitation Management**
- PendingInvitationsList component
- ActiveLinksList component
- InvitationManagementDashboard with tabs

**Task 7: Invitation Acceptance**
- InvitationCard component
- PendingInvitationsPage
- InviteAcceptancePage with auth flow

**Task 8: Enhanced Team Display**
- TeamMembersList with invitation history
- Invitation source badges
- Role management actions

### Task 10: Integration & Routing

- Add invitation management to project settings
- Create `/invites/[token]` route for acceptance
- Add "Invite Team Member" button to dashboard
- Integrate pending invitations indicator

## 🚀 Getting Started

### 1. Database Setup

Run the migration to create tables:

```sql
-- Via Supabase Dashboard: SQL Editor
-- Copy and run: supabase/migrations/20251114001_add_team_collaboration_invitations.sql
```

Verify migration:
```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('project_invitations', 'invitation_links');
```

### 2. Environment Configuration

Create `.env.local`:

```bash
# Copy from .env.example
cp .env.example .env.local

# Add your credentials:
RESEND_API_KEY=re_your_resend_api_key
FROM_EMAIL=noreply@yourdomain.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Get Resend API key: https://resend.com/api-keys

### 3. Install Dependencies

```bash
npm install
```

This will install:
- `resend` - Email service SDK
- `@react-email/components` - Email template components
- `@react-email/render` - Email HTML rendering

### 4. Test the Backend

**Preview Email Template:**
```
http://localhost:3000/api/dev/emails/invitation
```

**Test API Endpoints:**
```bash
# Send email invitation (requires authentication)
curl -X POST http://localhost:3000/api/projects/{projectId}/invitations/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "role": "member",
    "message": "Join my project!"
  }'

# Create invitation link
curl -X POST http://localhost:3000/api/projects/{projectId}/invitations/link \
  -H "Content-Type: application/json" \
  -d '{
    "role": "member",
    "expiresIn": "7d"
  }'
```

### 5. Build Frontend Components

Use the React Query hooks in your components:

```tsx
import { useSendInvitation, useInvitationLinks } from '@/lib/hooks/invitations'

function InviteForm({ projectId }: { projectId: string }) {
  const { mutate: sendInvitation, isPending } = useSendInvitation(projectId)

  const handleSubmit = (data: { email: string; role: string }) => {
    sendInvitation(data, {
      onSuccess: () => toast.success('Invitation sent!'),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    // Your form UI here
  )
}
```

## 📚 Documentation

- **Database Schema:** `supabase/MIGRATION_TEAM_INVITATIONS_GUIDE.md`
- **Email Testing:** `lib/email/EMAIL_TESTING_GUIDE.md`
- **Implementation Status:** `IMPLEMENTATION_STATUS.md`
- **API Spec:** `.agent-os/specs/2025-11-14-team-collaboration-invitations/sub-specs/api-spec.md`
- **Technical Spec:** `.agent-os/specs/2025-11-14-team-collaboration-invitations/sub-specs/technical-spec.md`

## 🔒 Security Features

- ✅ Cryptographically secure token generation (crypto.randomBytes)
- ✅ Row Level Security policies on all tables
- ✅ Email validation and sanitization
- ✅ XSS prevention in user messages
- ✅ Permission checks on all API endpoints
- ✅ Expiration enforcement for invitations and links
- ✅ Duplicate invitation prevention
- ✅ Usage tracking and limits for invitation links

## 🎯 Features

### Email Invitations
- Send invitations by email address
- Assign roles (owner, editor, viewer, member)
- Add optional personal message
- Configurable expiration (24h, 7d, 30d, never)
- Track invitation status (pending, accepted, declined, expired, cancelled)

### Invitation Links
- Generate shareable links with specific roles
- Reusable links with usage tracking
- Optional max uses limit
- Enable/disable links
- Configurable expiration
- Cannot create "owner" links (security)

### Invitation Acceptance
- Public endpoint for viewing invitation details
- Accept or decline email invitations
- Redeem invitation links
- Automatic project membership creation
- Invitation source tracking (email vs. link)

### Email Notifications
- Professional HTML email templates
- Mobile-responsive design
- Personalized with inviter information
- Project details and role display
- Optional custom message
- Clear call-to-action buttons

## 🧪 Testing

### Backend API Testing
See `IMPLEMENTATION_STATUS.md` for curl examples

### Email Testing
See `lib/email/EMAIL_TESTING_GUIDE.md` for:
- Development preview
- Test email delivery
- Cross-client testing
- Bounce handling setup

## 🔄 User Flows

### Send Email Invitation Flow
1. User opens project settings/team page
2. Clicks "Invite Team Member"
3. Enters email, selects role, optionally adds message
4. System validates and creates invitation
5. System sends email with invitation link
6. Invitee receives email, clicks link
7. Invitee logs in/creates account
8. Invitee accepts invitation
9. System adds invitee to project_members
10. Both users see updated team list

### Share Invitation Link Flow
1. User opens project settings/team page
2. Clicks "Generate Invitation Link"
3. Selects role and expiration
4. System generates unique link
5. User copies and shares link
6. Recipient clicks link
7. Recipient logs in/creates account
8. System automatically adds them to project
9. Link usage count increments
10. Both users see updated team list

## 📊 Database Schema

### project_invitations
```sql
id: UUID (PK)
project_id: UUID (FK → projects)
inviter_id: UUID (FK → auth.users)
invitee_email: VARCHAR(255)
role: VARCHAR(50) (owner|editor|viewer|member)
status: VARCHAR(50) (pending|accepted|declined|expired|cancelled)
message: TEXT (optional)
token: VARCHAR(255) (unique)
expires_at: TIMESTAMPTZ
accepted_at: TIMESTAMPTZ
declined_at: TIMESTAMPTZ
created_at: TIMESTAMPTZ
updated_at: TIMESTAMPTZ
```

### invitation_links
```sql
id: UUID (PK)
project_id: UUID (FK → projects)
creator_id: UUID (FK → auth.users)
role: VARCHAR(50) (editor|viewer|member)
token: VARCHAR(255) (unique)
expires_at: TIMESTAMPTZ
is_active: BOOLEAN
usage_count: INTEGER
max_uses: INTEGER (optional)
created_at: TIMESTAMPTZ
updated_at: TIMESTAMPTZ
```

### project_members (enhanced)
```sql
-- Existing fields...
invited_by: UUID (FK → auth.users)
invitation_source: VARCHAR(50) (email|link|direct)
invitation_accepted_at: TIMESTAMPTZ
```

## 🎨 Next Steps

1. **Implement UI Components** (Tasks 5-8)
   - Use shadcn/ui components
   - Use React Hook Form for forms
   - Use Zod for validation
   - Use the hooks from `lib/hooks/invitations`

2. **Add Routing** (Task 10)
   - Create `/invites/[token]` page
   - Add invitation management to project settings
   - Add pending invitations indicator

3. **Test End-to-End** (Task 10)
   - Send invitations
   - Accept invitations
   - Test error cases

4. **Deploy** (Task 11)
   - Configure production email domain
   - Set up webhooks for bounce tracking
   - Monitor invitation metrics

## 💡 Tips

- Use the preview endpoint during development: `/api/dev/emails/invitation`
- Test with Resend's test email addresses for bounces
- Check RLS policies if permissions seem wrong
- Monitor Resend dashboard for email delivery status
- Use browser dev tools to debug API calls

## 🐛 Troubleshooting

**Emails not sending:**
- Check RESEND_API_KEY is set correctly
- Verify FROM_EMAIL is configured
- Check Resend dashboard for errors
- See `lib/email/EMAIL_TESTING_GUIDE.md`

**API errors:**
- Check authentication (user must be logged in)
- Verify project membership
- Check RLS policies in Supabase
- Review API response error messages

**Database issues:**
- Ensure migration ran successfully
- Check RLS policies are enabled
- Verify foreign key constraints

## 📝 Contributing

When adding frontend components:
1. Use TypeScript types from `lib/api/invitations/types`
2. Use hooks from `lib/hooks/invitations`
3. Follow existing component patterns in the project
4. Add proper error handling and loading states
5. Test with various invitation scenarios

---

**Status:** Backend & Data Layer Complete | Frontend Ready for Implementation
**Branch:** `team-collaboration-invitations`
**Last Updated:** 2025-11-14
