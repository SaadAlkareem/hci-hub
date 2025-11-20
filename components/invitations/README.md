# Invitation Components

This directory contains the invitation form components for the team collaboration feature.

## Components

### 1. InviteByEmailForm

A form component for sending email invitations to team members.

**Features:**
- Email validation with Zod schema
- Role selector (owner, editor, viewer, member)
- Optional personal message (max 500 characters)
- Loading states and error handling
- Success toast notifications

**Props:**
- `projectId` (string): The ID of the project to invite members to
- `onSuccess` (optional function): Callback called after successful invitation

**Usage:**
```tsx
import { InviteByEmailForm } from '@/components/invitations'

<InviteByEmailForm
  projectId="project-123"
  onSuccess={() => console.log('Invitation sent!')}
/>
```

### 2. GenerateInviteLinkForm

A form component for generating shareable invitation links.

**Features:**
- Role selector (editor, viewer, member) - NO owner option
- Expiration dropdown (24h, 7d, 30d, never)
- Optional max uses limit
- Generated link display with copy-to-clipboard
- Loading states and error handling
- Success toast notifications

**Props:**
- `projectId` (string): The ID of the project to create link for
- `onSuccess` (optional function): Callback called after successful link generation

**Usage:**
```tsx
import { GenerateInviteLinkForm } from '@/components/invitations'

<GenerateInviteLinkForm
  projectId="project-123"
  onSuccess={() => console.log('Link generated!')}
/>
```

### 3. InvitationFormDialog

A modal dialog wrapper that combines both invitation methods in a tabbed interface.

**Features:**
- Modal dialog using shadcn/ui Dialog
- Tab-based interface for Email and Link invitations
- Proper state management
- Responsive design

**Props:**
- `projectId` (string): The ID of the project
- `open` (boolean): Controls dialog visibility
- `onOpenChange` (function): Callback for dialog state changes

**Usage:**
```tsx
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { InvitationFormDialog } from '@/components/invitations'

function MyComponent() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setDialogOpen(true)}>
        Invite Team Members
      </Button>

      <InvitationFormDialog
        projectId="project-123"
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  )
}
```

## Validation Rules

### Email Invitation
- **Email**: Must be valid email format
- **Role**: Required, must be one of: owner, editor, viewer, member
- **Message**: Optional, max 500 characters

### Invitation Link
- **Role**: Required, must be one of: editor, viewer, member (no owner)
- **Expiration**: Required, one of: 24h, 7d, 30d, never
- **Max Uses**: Optional, must be positive integer if provided

## Dependencies

These components use:
- React Hook Form for form management
- Zod for validation
- shadcn/ui components (Dialog, Tabs, Form, Input, Select, Textarea, Button)
- React Query hooks from `@/lib/hooks/invitations`
- Toast notifications via `@/hooks/use-toast`

## API Integration

The components use these React Query hooks:
- `useSendInvitation(projectId)` - Send email invitations
- `useCreateInvitationLink(projectId)` - Generate invitation links

These hooks handle:
- API calls to backend
- Loading states
- Error handling
- Cache invalidation

## Testing

To test these components in isolation, visit `/test-invitations` in development mode.
