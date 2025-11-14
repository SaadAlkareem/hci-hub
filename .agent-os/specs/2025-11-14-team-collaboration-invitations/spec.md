# Spec Requirements Document

> Spec: Team Collaboration Invitations
> Created: 2025-11-14

## Overview

Implement a comprehensive team collaboration invitation system that allows project owners and team members to invite others via shareable links or email addresses, manage pending invitations, and enable seamless collaboration on HCI projects with role-based access control.

## User Stories

### Story 1: Invite Team Members via Email

As a project owner or team member, I want to invite collaborators by entering their email address and selecting their role, so that I can build my HCI project team and grant appropriate access levels to different team members.

**Workflow:**
1. User opens their project and navigates to the team management section
2. User clicks "Invite Team Member" button
3. User enters the invitee's email address in an input field
4. User selects the role for the invitee (owner, editor, viewer, member) from a dropdown (defaults to "member")
5. User optionally adds a personal message
6. System validates the email address format
7. System creates a pending invitation record in the database
8. System sends an email notification to the invitee with:
   - Who invited them (e.g., "Saad invited you to collaborate on HCI Project Alpha")
   - Project name and description
   - A link to accept the invitation
   - Instructions for creating an account if they don't have one
9. User sees the pending invitation in their outgoing invitations list
10. Invitee receives email, clicks link, logs in or creates account, and accepts invitation
11. Upon acceptance, invitee is added to project_members table and gains access to the project

### Story 2: Share Project Invitation Link

As a project owner, I want to generate a shareable invitation link with a specific role assignment, so that I can easily distribute the link to multiple people via Slack, Discord, email, or other channels without manually entering each email address.

**Workflow:**
1. User opens their project team management section
2. User clicks "Generate Invitation Link" button
3. User selects the role that invited users will receive (editor, viewer, member)
4. User optionally sets an expiration date (default: 7 days, options: 24 hours, 7 days, 30 days, never)
5. System generates a unique invitation token/code
6. System displays the shareable link (e.g., https://hci-hub.com/invites/abc123xyz)
7. User copies the link and shares it via any communication channel
8. Recipients click the link, log in or create account, and are automatically added to the project with the specified role
9. Link remains reusable until it expires or is manually revoked by the creator
10. User can view, disable, or delete generated links from the invitation management dashboard

### Story 3: Manage Pending Invitations

As a project owner or team member, I want to view all pending outgoing invitations and have the ability to cancel them, so that I can manage who has access to join my project and revoke invitations if plans change.

**Workflow:**
1. User navigates to project settings or team management page
2. System displays two tabs: "Pending Invitations" and "Active Links"
3. Pending Invitations tab shows:
   - Email address of invitee
   - Role assigned
   - Date sent
   - Status (pending, accepted, declined, expired)
   - "Cancel Invitation" button
4. Active Links tab shows:
   - Link URL (with copy button)
   - Role assigned
   - Creation date
   - Expiration date
   - Usage count (how many people joined via this link)
   - "Disable Link" / "Delete Link" buttons
5. User can cancel individual email invitations before they're accepted
6. User can disable or delete invitation links to prevent new joins
7. System updates database and sends optional cancellation notification to invitee

### Story 4: Accept or Decline Invitations

As an invited user, I want to see all pending invitations sent to me and have the ability to accept or decline them, so that I can choose which projects I want to collaborate on and maintain control over my project list.

**Workflow:**
1. User receives invitation email and clicks the invitation link
2. If not logged in:
   - System redirects to login page with invitation context preserved
   - User logs in or creates a new account
   - After authentication, system shows the invitation details
3. System displays invitation card showing:
   - Project name and description
   - Who invited them (e.g., "Saad invited you to collaborate")
   - Role they'll receive
   - Project details preview (current phase, team size)
   - "Accept" and "Decline" buttons
4. If user clicks "Accept":
   - System adds user to project_members table
   - System updates invitation status to "accepted"
   - System redirects user to the project dashboard
   - System shows success message
   - System sends notification to inviter (optional)
5. If user clicks "Decline":
   - System updates invitation status to "declined"
   - System redirects user to their dashboard
   - Invitation is removed from pending list
   - System optionally notifies inviter
6. User can also access all pending invitations from a notifications/invitations dashboard

### Story 5: View Team Members and Invitation History

As a project owner, I want to view all current team members, their roles, who invited them, and when they joined, so that I can understand my team composition and track collaboration history.

**Workflow:**
1. User navigates to project settings or team page
2. System displays "Team Members" section with a table/list showing:
   - Member name and avatar
   - Email address
   - Role (owner, editor, viewer, member)
   - Invited by (username with link to their profile)
   - Joined date
   - Actions (change role, remove member - owner only)
3. User can see original project owner clearly marked
4. User can see which members joined via invitation link vs. direct email invitation
5. User can filter/search team members by role or name
6. Project owner can update member roles or remove members
7. Members can see who invited them but cannot modify other members (unless they're owner)

## Spec Scope

1. **Email-Based Invitation System** - Complete workflow for inviting users by email address with role selection, email notification sending, pending invitation tracking, and acceptance/decline functionality integrated with Supabase Auth.

2. **Shareable Invitation Links** - Generation of unique, reusable invitation links with configurable roles and expiration dates, link management dashboard, and automatic project membership upon link redemption.

3. **Invitation Management Dashboard** - Comprehensive UI for viewing, canceling, and managing all outgoing email invitations and active invitation links with status tracking and usage analytics.

4. **Invitation Acceptance Flow** - User-friendly interface for viewing pending invitations, accepting or declining invitations, and seamless redirection to projects after acceptance with proper authentication handling.

5. **Enhanced Team Member Display** - Updated team management UI showing who invited each member, invitation source (email vs. link), join dates, and role management capabilities with proper permission checks.

6. **Email Notification System** - Integration with email service (e.g., Resend, SendGrid) to send invitation emails with project details, inviter information, and clear call-to-action links.

## Out of Scope

- Real-time collaboration features (live cursors, presence indicators, concurrent editing)
- Team chat or messaging functionality within projects
- Advanced role customization beyond the existing four roles (owner, editor, viewer, member)
- Invitation approval workflows (admin must approve before sending)
- Bulk invitation import from CSV or other formats
- Integration with external authentication providers for SSO
- Webhook notifications for invitation events
- Invitation templates or customizable invitation email designs
- Team member profiles or bio pages
- Activity logs showing what each team member has edited
- Notification system beyond invitation emails (in-app notifications deferred to later)

## Expected Deliverable

1. **Functional Invitation API** - Complete REST API endpoints for creating email invitations, generating invitation links, accepting/declining invitations, and managing invitation status with proper authentication and validation.

2. **Database Schema Updates** - New tables for `project_invitations` and `invitation_links` with proper foreign keys, indexes, RLS policies, and relationships to existing projects and users tables.

3. **Email Integration** - Working email service integration that sends professionally formatted invitation emails with project details, inviter information, and secure acceptance links.

4. **Invitation UI Components** - Complete set of React components including invitation form, invitation link generator, pending invitations list, invitation acceptance modal, and team member list with invitation history.

5. **Team Management Dashboard** - Enhanced project team page showing current members, pending invitations, active links, and management actions with proper permission-based UI rendering.

6. **Invitation Acceptance Flow** - Fully functional user flow from receiving invitation email to accepting invitation to accessing project with proper authentication handling and error states.

7. **Comprehensive Testing** - All invitation workflows tested including email delivery, link expiration, role assignment, permission checks, edge cases (duplicate invitations, expired links, etc.), and error handling.

8. **Documentation** - Clear documentation of invitation API endpoints, database schema, email templates, invitation link format, security considerations, and user workflow diagrams.
