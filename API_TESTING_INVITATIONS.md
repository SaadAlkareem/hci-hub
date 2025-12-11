# API Testing Guide: Project Invitations

## Endpoints Created

1. **POST** `/api/projects/[id]/invitations` - Create and send invitation
2. **GET** `/api/projects/[id]/invitations` - List project invitations
3. **DELETE** `/api/projects/[id]/invitations/[invitationId]` - Revoke invitation

## Prerequisites

1. ✅ Resend API key configured in `.env.local`
2. ✅ Development server running: `npm run dev`
3. ✅ Logged in as a project owner
4. ✅ At least one project created

## Testing with cURL

### 1. Create Invitation (POST)

```bash
# Replace with your actual project ID
PROJECT_ID="your-project-uuid"

curl -X POST http://localhost:3000/api/projects/$PROJECT_ID/invitations \
  -H "Content-Type: application/json" \
  -H "Cookie: your-auth-cookie" \
  -d '{
    "email": "colleague@example.com",
    "role": "member",
    "message": "Would love to have you on the team!"
  }'
```

**Expected Response (201)**:
```json
{
  "data": {
    "invitation": {
      "id": "uuid",
      "project_id": "uuid",
      "email": "colleague@example.com",
      "status": "pending",
      "role": "member",
      "invited_at": "2025-12-08T...",
      "expires_at": "2025-12-22T..."
    }
  },
  "error": null
}
```

**Error Cases**:
- **400**: Invalid email format
- **401**: Not authenticated
- **403**: Not project owner
- **404**: Project not found
- **409**: User already a member or pending invitation exists
- **500**: Failed to send email

### 2. List Invitations (GET)

```bash
# Get all invitations
curl http://localhost:3000/api/projects/$PROJECT_ID/invitations \
  -H "Cookie: your-auth-cookie"

# Filter by status
curl "http://localhost:3000/api/projects/$PROJECT_ID/invitations?status=pending" \
  -H "Cookie: your-auth-cookie"
```

**Expected Response (200)**:
```json
{
  "data": {
    "invitations": [
      {
        "id": "uuid",
        "project_id": "uuid",
        "inviter_id": "uuid",
        "invitee_email": "colleague@example.com",
        "role": "member",
        "status": "pending",
        "message": "Would love to have you on the team!",
        "token": "uuid",
        "expires_at": "2025-12-22T...",
        "accepted_at": null,
        "declined_at": null,
        "created_at": "2025-12-08T...",
        "updated_at": "2025-12-08T...",
        "invited_at": "2025-12-08T...",
        "inviter": {
          "id": "uuid",
          "email": "owner@example.com",
          "full_name": "John Doe",
          ...
        }
      }
    ]
  },
  "error": null
}
```

**Error Cases**:
- **401**: Not authenticated
- **403**: Not project owner
- **404**: Project not found

### 3. Revoke Invitation (DELETE)

```bash
INVITATION_ID="invitation-uuid"

curl -X DELETE http://localhost:3000/api/projects/$PROJECT_ID/invitations/$INVITATION_ID \
  -H "Cookie: your-auth-cookie"
```

**Expected Response (200)**:
```json
{
  "data": {
    "message": "Invitation revoked successfully"
  },
  "error": null
}
```

**Error Cases**:
- **400**: Invitation not pending (already accepted/declined/expired)
- **400**: Invitation doesn't belong to this project
- **401**: Not authenticated
- **403**: Not project owner
- **404**: Invitation not found

## Testing with Browser DevTools

### 1. Get Auth Cookie

1. Open DevTools (F12)
2. Go to **Application** → **Cookies**
3. Find your session cookie (usually starts with `sb-` for Supabase)
4. Copy the cookie value

### 2. Test in Console

```javascript
// Test create invitation
const projectId = 'your-project-id'

fetch(`/api/projects/${projectId}/invitations`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    role: 'member',
    message: 'Join my project!'
  })
})
  .then(res => res.json())
  .then(data => console.log(data))

// Test list invitations
fetch(`/api/projects/${projectId}/invitations`)
  .then(res => res.json())
  .then(data => console.log(data))

// Test revoke invitation
const invitationId = 'invitation-id'
fetch(`/api/projects/${projectId}/invitations/${invitationId}`, {
  method: 'DELETE'
})
  .then(res => res.json())
  .then(data => console.log(data))
```

## Manual Testing Checklist

- [ ] **Create Invitation**
  - [ ] Valid email sends invitation successfully
  - [ ] Invalid email returns 400 error
  - [ ] Duplicate email returns 409 error
  - [ ] Email is sent via Resend
  - [ ] Invitation saved to database

- [ ] **List Invitations**
  - [ ] Returns all invitations for project
  - [ ] Status filter works (pending, accepted, etc.)
  - [ ] Includes inviter profile information
  - [ ] Sorted by creation date (newest first)

- [ ] **Revoke Invitation**
  - [ ] Pending invitation can be revoked
  - [ ] Non-pending invitation returns error
  - [ ] Status updated to 'revoked' in database
  - [ ] Revoked invitation no longer appears in pending list

- [ ] **Authorization**
  - [ ] Non-owners cannot create invitations
  - [ ] Non-owners cannot list invitations
  - [ ] Non-owners cannot revoke invitations
  - [ ] Unauthenticated requests return 401

- [ ] **Validation**
  - [ ] Email format validated
  - [ ] Role enum validated
  - [ ] Message length validated (max 500 chars)
  - [ ] UUIDs validated

## Email Verification

After creating an invitation, check:

1. **Resend Dashboard**:
   - Go to [resend.com/emails](https://resend.com/emails)
   - Verify email was sent
   - Check delivery status

2. **Email Content**:
   - Subject: "Invitation to join "[Project Name]" on HCI Hub"
   - Body includes inviter name
   - Body includes project name
   - Body includes personal message (if provided)
   - Accept link: `http://localhost:3000/invitations/[token]/accept`
   - Expiration notice: "This invitation will expire in 14 days"

## Database Verification

After each operation, verify in Supabase Studio:

```sql
-- Check invitations table
SELECT * FROM project_invitations
WHERE project_id = 'your-project-id'
ORDER BY created_at DESC;

-- Verify invitation status
SELECT id, invitee_email, status, expires_at
FROM project_invitations
WHERE project_id = 'your-project-id';

-- Check RLS policies work
-- (Run as non-owner user - should return no rows or error)
SELECT * FROM project_invitations
WHERE project_id = 'someone-elses-project';
```

## Common Issues & Solutions

### Issue: "Failed to send invitation email"
- **Solution**: Check RESEND_API_KEY in `.env.local`
- **Solution**: Verify Resend account is active
- **Solution**: Check domain verification in Resend dashboard

### Issue: "Unauthorized" errors
- **Solution**: Ensure you're logged in
- **Solution**: Clear cookies and login again
- **Solution**: Check session hasn't expired

### Issue: Invitation not appearing in database
- **Solution**: Check RLS policies are correct
- **Solution**: Verify project_id is valid
- **Solution**: Check database connection

### Issue: Email not delivered
- **Solution**: Check spam folder
- **Solution**: Use test email from Resend (e.g., `delivered@resend.dev`)
- **Solution**: Verify sending domain in Resend

## Next Steps

After successful testing:
1. ✅ All 3 endpoints working
2. ✅ Emails being sent via Resend
3. ✅ Database updates correctly
4. ✅ Authorization working
5. ✅ Ready for Task 4 (Invitation Acceptance Endpoints)
