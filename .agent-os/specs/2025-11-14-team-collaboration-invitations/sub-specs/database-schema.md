# Database Schema

This is the database schema implementation for the spec detailed in @.agent-os/specs/2025-11-14-team-collaboration-invitations/spec.md

## Schema Changes

### New Table: project_invitations

Stores email-based project invitations with status tracking and metadata.

```sql
CREATE TABLE IF NOT EXISTS public.project_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invitee_email VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  message TEXT,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  declined_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_invitation_role CHECK (role IN ('owner', 'editor', 'viewer', 'member')),
  CONSTRAINT valid_invitation_status CHECK (status IN ('pending', 'accepted', 'declined', 'expired', 'cancelled')),
  CONSTRAINT valid_email_format CHECK (invitee_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes for performance
CREATE INDEX idx_project_invitations_project_id ON public.project_invitations(project_id);
CREATE INDEX idx_project_invitations_inviter_id ON public.project_invitations(inviter_id);
CREATE INDEX idx_project_invitations_invitee_email ON public.project_invitations(invitee_email);
CREATE INDEX idx_project_invitations_token ON public.project_invitations(token);
CREATE INDEX idx_project_invitations_status ON public.project_invitations(status);
CREATE INDEX idx_project_invitations_expires_at ON public.project_invitations(expires_at);

-- Comments for documentation
COMMENT ON TABLE public.project_invitations IS 'Stores email-based project invitations with status tracking';
COMMENT ON COLUMN public.project_invitations.inviter_id IS 'User who sent the invitation';
COMMENT ON COLUMN public.project_invitations.invitee_email IS 'Email address of the invited user';
COMMENT ON COLUMN public.project_invitations.role IS 'Role the invitee will receive upon acceptance';
COMMENT ON COLUMN public.project_invitations.status IS 'Invitation status: pending, accepted, declined, expired, cancelled';
COMMENT ON COLUMN public.project_invitations.token IS 'Unique secure token for invitation link validation';
COMMENT ON COLUMN public.project_invitations.expires_at IS 'Expiration timestamp (NULL for never expires)';
COMMENT ON COLUMN public.project_invitations.message IS 'Optional personal message from inviter';
```

### New Table: invitation_links

Stores reusable shareable invitation links with expiration and usage tracking.

```sql
CREATE TABLE IF NOT EXISTS public.invitation_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  usage_count INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_link_role CHECK (role IN ('owner', 'editor', 'viewer', 'member')),
  CONSTRAINT valid_usage_count CHECK (usage_count >= 0),
  CONSTRAINT valid_max_uses CHECK (max_uses IS NULL OR max_uses > 0)
);

-- Indexes for performance
CREATE INDEX idx_invitation_links_project_id ON public.invitation_links(project_id);
CREATE INDEX idx_invitation_links_creator_id ON public.invitation_links(creator_id);
CREATE INDEX idx_invitation_links_token ON public.invitation_links(token);
CREATE INDEX idx_invitation_links_is_active ON public.invitation_links(is_active);
CREATE INDEX idx_invitation_links_expires_at ON public.invitation_links(expires_at);

-- Comments for documentation
COMMENT ON TABLE public.invitation_links IS 'Stores reusable shareable invitation links for projects';
COMMENT ON COLUMN public.invitation_links.creator_id IS 'User who created the invitation link';
COMMENT ON COLUMN public.invitation_links.role IS 'Role that users joining via this link will receive';
COMMENT ON COLUMN public.invitation_links.token IS 'Unique secure token for the shareable link';
COMMENT ON COLUMN public.invitation_links.expires_at IS 'Expiration timestamp (NULL for never expires)';
COMMENT ON COLUMN public.invitation_links.is_active IS 'Whether the link is currently active (can be disabled)';
COMMENT ON COLUMN public.invitation_links.usage_count IS 'Number of users who joined via this link';
COMMENT ON COLUMN public.invitation_links.max_uses IS 'Maximum number of uses allowed (NULL for unlimited)';
```

### Modified Table: project_members

Add columns to track invitation source and inviter.

```sql
-- Add new columns to existing project_members table
ALTER TABLE public.project_members
ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS invitation_source VARCHAR(50),
ADD COLUMN IF NOT EXISTS invitation_accepted_at TIMESTAMPTZ;

-- Add constraint for invitation source
ALTER TABLE public.project_members
ADD CONSTRAINT valid_invitation_source CHECK (
  invitation_source IS NULL OR
  invitation_source IN ('email', 'link', 'direct')
);

-- Add index for invited_by lookups
CREATE INDEX IF NOT EXISTS idx_project_members_invited_by ON public.project_members(invited_by);

-- Comments for documentation
COMMENT ON COLUMN public.project_members.invited_by IS 'User who invited this member (NULL for project creator)';
COMMENT ON COLUMN public.project_members.invitation_source IS 'How the member joined: email (email invitation), link (invitation link), direct (added by owner)';
COMMENT ON COLUMN public.project_members.invitation_accepted_at IS 'Timestamp when the invitation was accepted';
```

## Row Level Security Policies

### project_invitations RLS Policies

```sql
-- Enable RLS
ALTER TABLE public.project_invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view invitations they sent
CREATE POLICY "Users can view their sent invitations"
ON public.project_invitations
FOR SELECT
USING (inviter_id = auth.uid());

-- Policy: Users can view invitations sent to their email
CREATE POLICY "Users can view invitations sent to them"
ON public.project_invitations
FOR SELECT
USING (
  invitee_email IN (
    SELECT email FROM auth.users WHERE id = auth.uid()
  )
);

-- Policy: Project members can view all project invitations
CREATE POLICY "Project members can view project invitations"
ON public.project_invitations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND (
      projects.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.project_members
        WHERE project_members.project_id = projects.id
        AND project_members.user_id = auth.uid()
      )
    )
  )
);

-- Policy: Project members (non-viewers) can create invitations
CREATE POLICY "Project members can send invitations"
ON public.project_invitations
FOR INSERT
WITH CHECK (
  inviter_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND (
      projects.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.project_members
        WHERE project_members.project_id = projects.id
        AND project_members.user_id = auth.uid()
        AND project_members.role IN ('owner', 'editor', 'member')
      )
    )
  )
);

-- Policy: Inviters can update their own invitations (cancel)
CREATE POLICY "Inviters can update their invitations"
ON public.project_invitations
FOR UPDATE
USING (inviter_id = auth.uid());

-- Policy: Invitees can update invitations sent to them (accept/decline)
CREATE POLICY "Invitees can accept or decline invitations"
ON public.project_invitations
FOR UPDATE
USING (
  invitee_email IN (
    SELECT email FROM auth.users WHERE id = auth.uid()
  )
);

-- Policy: Project owners can delete any project invitation
CREATE POLICY "Project owners can delete invitations"
ON public.project_invitations
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = project_invitations.project_id
    AND projects.user_id = auth.uid()
  )
);
```

### invitation_links RLS Policies

```sql
-- Enable RLS
ALTER TABLE public.invitation_links ENABLE ROW LEVEL SECURITY;

-- Policy: Project members can view project invitation links
CREATE POLICY "Project members can view invitation links"
ON public.invitation_links
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = invitation_links.project_id
    AND (
      projects.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.project_members
        WHERE project_members.project_id = projects.id
        AND project_members.user_id = auth.uid()
      )
    )
  )
);

-- Policy: Project members (non-viewers) can create invitation links
CREATE POLICY "Project members can create invitation links"
ON public.invitation_links
FOR INSERT
WITH CHECK (
  creator_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = invitation_links.project_id
    AND (
      projects.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.project_members
        WHERE project_members.project_id = projects.id
        AND project_members.user_id = auth.uid()
        AND project_members.role IN ('owner', 'editor', 'member')
      )
    )
  )
);

-- Policy: Link creators can update their links (disable/reactivate)
CREATE POLICY "Link creators can update their links"
ON public.invitation_links
FOR UPDATE
USING (creator_id = auth.uid());

-- Policy: Project owners can update any project invitation link
CREATE POLICY "Project owners can update invitation links"
ON public.invitation_links
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = invitation_links.project_id
    AND projects.user_id = auth.uid()
  )
);

-- Policy: Link creators can delete their links
CREATE POLICY "Link creators can delete their links"
ON public.invitation_links
FOR DELETE
USING (creator_id = auth.uid());

-- Policy: Project owners can delete any project invitation link
CREATE POLICY "Project owners can delete invitation links"
ON public.invitation_links
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = invitation_links.project_id
    AND projects.user_id = auth.uid()
  )
);
```

## Triggers

### Updated At Triggers

```sql
-- Trigger for project_invitations.updated_at
CREATE TRIGGER set_project_invitations_updated_at
  BEFORE UPDATE ON public.project_invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Trigger for invitation_links.updated_at
CREATE TRIGGER set_invitation_links_updated_at
  BEFORE UPDATE ON public.invitation_links
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
```

## Migration Strategy

1. **Create new tables:** Run migration to create `project_invitations` and `invitation_links` tables
2. **Modify existing table:** Add new columns to `project_members` table
3. **Apply RLS policies:** Enable RLS and create all security policies
4. **Create triggers:** Set up updated_at triggers
5. **Test policies:** Verify RLS policies work correctly for different user roles
6. **Rollback plan:** Provide rollback migration script to drop tables and columns if needed

## Rationale

### Separate Tables for Email and Link Invitations

Email invitations (`project_invitations`) and shareable links (`invitation_links`) are stored in separate tables because they have different lifecycles, validation rules, and usage patterns. Email invitations are one-to-one and track individual recipient status, while links are one-to-many and track aggregate usage.

### Token-Based Security

Both invitation types use cryptographically secure random tokens stored uniquely in the database. This prevents URL enumeration attacks and ensures invitations cannot be guessed or forged.

### Expiration Handling

The `expires_at` timestamp allows flexible expiration policies (24 hours, 7 days, 30 days, never). Expired invitations remain in the database for audit purposes but are rejected during acceptance validation.

### Invitation Source Tracking

The `invitation_source` column on `project_members` enables analytics and helps users understand how their team was formed ("Saad invited you via email" vs "You joined via invitation link").

### Performance Optimization

Indexes on frequently queried columns (project_id, status, token, expires_at) ensure fast lookups for invitation validation, status checking, and dashboard rendering.

### Data Integrity

Foreign key constraints with `ON DELETE CASCADE` ensure cleanup when projects or users are deleted. Check constraints validate role values, email formats, and status transitions.
