# API Specification

This is the API specification for the spec detailed in @.agent-os/specs/2025-11-14-team-collaboration-invitations/spec.md

## Base URL

All endpoints are prefixed with `/api/projects/:projectId/invitations` unless otherwise specified.

## Authentication

All endpoints except invitation acceptance require authentication via Supabase Auth session token.

## Endpoints

### POST /api/projects/:projectId/invitations/email

**Purpose:** Send an email invitation to a user to join the project

**Authentication:** Required

**Authorization:** User must be project owner or member with non-viewer role

**Request Body:**
```json
{
  "email": "user@example.com",
  "role": "member",
  "message": "Optional personal message"
}
```

**Validation:**
- `email`: Required, valid email format (RFC 5322)
- `role`: Required, one of: owner, editor, viewer, member
- `message`: Optional, max 500 characters

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "projectId": "uuid",
    "inviterId": "uuid",
    "inviterName": "John Doe",
    "inviteeEmail": "user@example.com",
    "role": "member",
    "status": "pending",
    "token": "secure-token",
    "expiresAt": "2025-11-21T12:00:00Z",
    "createdAt": "2025-11-14T12:00:00Z"
  },
  "message": "Invitation sent successfully"
}
```

**Errors:**
- `400 Bad Request`: Invalid email format or role
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User lacks permission to invite (viewer role or not project member)
- `409 Conflict`: User already invited or is already a project member
- `429 Too Many Requests`: Rate limit exceeded (20 invitations per hour)

**Side Effects:**
- Creates record in `project_invitations` table
- Sends email notification to invitee
- Generates secure token for invitation link

---

### POST /api/projects/:projectId/invitations/link

**Purpose:** Generate a shareable invitation link for the project

**Authentication:** Required

**Authorization:** User must be project owner or member with non-viewer role

**Request Body:**
```json
{
  "role": "member",
  "expiresIn": "7d",
  "maxUses": null
}
```

**Validation:**
- `role`: Required, one of: editor, viewer, member (owner not allowed for security)
- `expiresIn`: Optional, one of: "24h", "7d", "30d", "never" (default: "7d")
- `maxUses`: Optional, positive integer or null for unlimited (default: null)

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "projectId": "uuid",
    "creatorId": "uuid",
    "creatorName": "John Doe",
    "role": "member",
    "token": "secure-link-token",
    "url": "https://hci-hub.com/invites/secure-link-token",
    "expiresAt": "2025-11-21T12:00:00Z",
    "isActive": true,
    "usageCount": 0,
    "maxUses": null,
    "createdAt": "2025-11-14T12:00:00Z"
  },
  "message": "Invitation link created successfully"
}
```

**Errors:**
- `400 Bad Request`: Invalid role or expiration value
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User lacks permission or tried to create owner link
- `429 Too Many Requests`: Rate limit exceeded (5 link generations per hour)

**Side Effects:**
- Creates record in `invitation_links` table
- Generates cryptographically secure token

---

### GET /api/projects/:projectId/invitations/email

**Purpose:** Get all email invitations for a project (sent by current user or all if owner)

**Authentication:** Required

**Authorization:** User must be project member

**Query Parameters:**
- `status`: Optional filter, one of: pending, accepted, declined, expired, cancelled
- `limit`: Optional, max results per page (default: 20, max: 100)
- `cursor`: Optional, cursor for pagination

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "invitations": [
      {
        "id": "uuid",
        "projectId": "uuid",
        "inviterId": "uuid",
        "inviterName": "John Doe",
        "inviteeEmail": "user@example.com",
        "role": "member",
        "status": "pending",
        "message": "Join my project!",
        "expiresAt": "2025-11-21T12:00:00Z",
        "createdAt": "2025-11-14T12:00:00Z"
      }
    ],
    "pagination": {
      "total": 15,
      "limit": 20,
      "nextCursor": "cursor-string"
    }
  }
}
```

**Errors:**
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User not project member
- `404 Not Found`: Project not found

---

### GET /api/projects/:projectId/invitations/link

**Purpose:** Get all invitation links for a project

**Authentication:** Required

**Authorization:** User must be project member

**Query Parameters:**
- `isActive`: Optional boolean filter for active/disabled links
- `limit`: Optional, max results per page (default: 20, max: 100)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "links": [
      {
        "id": "uuid",
        "projectId": "uuid",
        "creatorId": "uuid",
        "creatorName": "John Doe",
        "role": "member",
        "token": "secure-token",
        "url": "https://hci-hub.com/invites/secure-token",
        "expiresAt": "2025-11-21T12:00:00Z",
        "isActive": true,
        "usageCount": 5,
        "maxUses": null,
        "createdAt": "2025-11-14T12:00:00Z"
      }
    ],
    "pagination": {
      "total": 3,
      "limit": 20
    }
  }
}
```

**Errors:**
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User not project member

---

### GET /api/invitations/pending

**Purpose:** Get all pending invitations for the current authenticated user

**Authentication:** Required

**Authorization:** Any authenticated user

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "invitations": [
      {
        "id": "uuid",
        "projectId": "uuid",
        "projectName": "HCI Project Alpha",
        "projectDescription": "User research study",
        "inviterId": "uuid",
        "inviterName": "John Doe",
        "inviterAvatar": "https://...",
        "role": "member",
        "status": "pending",
        "message": "Would love to have you on the team!",
        "expiresAt": "2025-11-21T12:00:00Z",
        "createdAt": "2025-11-14T12:00:00Z"
      }
    ]
  }
}
```

**Errors:**
- `401 Unauthorized`: User not authenticated

---

### GET /api/invites/:token

**Purpose:** Get invitation details by token (public endpoint for email/link acceptance)

**Authentication:** Not required (public)

**Authorization:** None

**Path Parameters:**
- `token`: Invitation token from email or shareable link

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "invitationType": "email",
    "projectId": "uuid",
    "projectName": "HCI Project Alpha",
    "projectDescription": "User research study",
    "inviterName": "John Doe",
    "inviterAvatar": "https://...",
    "role": "member",
    "expiresAt": "2025-11-21T12:00:00Z",
    "isExpired": false,
    "requiresAuth": true
  }
}
```

**Errors:**
- `404 Not Found`: Invalid or expired token
- `410 Gone`: Invitation already accepted, declined, or cancelled

---

### POST /api/invitations/:invitationId/accept

**Purpose:** Accept a pending email invitation

**Authentication:** Required

**Authorization:** Invitation must be sent to user's email

**Path Parameters:**
- `invitationId`: UUID of the invitation

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "projectId": "uuid",
    "projectName": "HCI Project Alpha",
    "role": "member",
    "joinedAt": "2025-11-14T12:00:00Z"
  },
  "message": "Successfully joined the project"
}
```

**Errors:**
- `400 Bad Request`: Invitation already accepted or not pending
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: Invitation not sent to user's email
- `404 Not Found`: Invitation not found
- `410 Gone`: Invitation expired or cancelled

**Side Effects:**
- Updates invitation status to "accepted"
- Sets `accepted_at` timestamp
- Creates record in `project_members` table
- Sets `invited_by` and `invitation_source` fields

---

### POST /api/invites/:token/redeem

**Purpose:** Redeem an invitation link and join the project

**Authentication:** Required

**Authorization:** Any authenticated user

**Path Parameters:**
- `token`: Invitation link token

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "projectId": "uuid",
    "projectName": "HCI Project Alpha",
    "role": "member",
    "joinedAt": "2025-11-14T12:00:00Z"
  },
  "message": "Successfully joined the project via invitation link"
}
```

**Errors:**
- `400 Bad Request`: User already member of project
- `401 Unauthorized`: User not authenticated
- `404 Not Found`: Invalid token
- `410 Gone`: Link expired, disabled, or max uses reached

**Side Effects:**
- Increments link `usage_count`
- Creates record in `project_members` table
- Sets `invited_by` (link creator) and `invitation_source` as "link"

---

### POST /api/invitations/:invitationId/decline

**Purpose:** Decline a pending email invitation

**Authentication:** Required

**Authorization:** Invitation must be sent to user's email

**Path Parameters:**
- `invitationId`: UUID of the invitation

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Invitation declined successfully"
}
```

**Errors:**
- `400 Bad Request`: Invitation already declined or not pending
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: Invitation not sent to user's email
- `404 Not Found`: Invitation not found

**Side Effects:**
- Updates invitation status to "declined"
- Sets `declined_at` timestamp

---

### PATCH /api/invitations/:invitationId/cancel

**Purpose:** Cancel a pending invitation (inviter or project owner only)

**Authentication:** Required

**Authorization:** User must be invitation sender or project owner

**Path Parameters:**
- `invitationId`: UUID of the invitation

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Invitation cancelled successfully"
}
```

**Errors:**
- `400 Bad Request`: Invitation already accepted, declined, or cancelled
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User not inviter or project owner
- `404 Not Found`: Invitation not found

**Side Effects:**
- Updates invitation status to "cancelled"

---

### PATCH /api/invitations/link/:linkId

**Purpose:** Update an invitation link (disable/enable, change expiration)

**Authentication:** Required

**Authorization:** User must be link creator or project owner

**Path Parameters:**
- `linkId`: UUID of the invitation link

**Request Body:**
```json
{
  "isActive": false,
  "expiresAt": "2025-12-01T12:00:00Z"
}
```

**Validation:**
- `isActive`: Optional boolean
- `expiresAt`: Optional ISO 8601 timestamp or null

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "isActive": false,
    "expiresAt": "2025-12-01T12:00:00Z",
    "updatedAt": "2025-11-14T12:00:00Z"
  },
  "message": "Invitation link updated successfully"
}
```

**Errors:**
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User not link creator or project owner
- `404 Not Found`: Link not found

---

### DELETE /api/invitations/link/:linkId

**Purpose:** Delete an invitation link permanently

**Authentication:** Required

**Authorization:** User must be link creator or project owner

**Path Parameters:**
- `linkId`: UUID of the invitation link

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Invitation link deleted successfully"
}
```

**Errors:**
- `401 Unauthorized`: User not authenticated
- `403 Forbidden`: User not link creator or project owner
- `404 Not Found`: Link not found

**Side Effects:**
- Deletes record from `invitation_links` table

---

## Error Response Format

All error responses follow this consistent format:

```json
{
  "success": false,
  "error": {
    "code": "INVITATION_ALREADY_ACCEPTED",
    "message": "This invitation has already been accepted",
    "details": {
      "invitationId": "uuid",
      "status": "accepted"
    }
  }
}
```

## Rate Limiting

- Email invitations: 20 per hour per user
- Link generation: 5 per hour per user
- All other endpoints: 100 requests per minute per user

Rate limit headers:
```
X-RateLimit-Limit: 20
X-RateLimit-Remaining: 15
X-RateLimit-Reset: 1699876543
```

## Webhooks (Future)

Future webhook support for invitation events:
- `invitation.sent` - Email invitation sent
- `invitation.accepted` - Invitation accepted
- `invitation.declined` - Invitation declined
- `link.created` - Invitation link created
- `link.used` - Someone joined via link
