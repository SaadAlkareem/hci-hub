# API Testing Guide: Invitation Acceptance

## Endpoints Created

1. **GET** `/api/invitations/[token]` - Get invitation details (public)
2. **POST** `/api/invitations/[token]/accept` - Accept invitation (authenticated)
3. **POST** `/api/invitations/[token]/decline` - Decline invitation (public)

## Complete User Flow Testing

### Flow 1: New User Accepts Invitation

**Steps**:
1. Project owner sends invitation
2. New user receives email
3. User clicks "Accept Invitation" link
4. User is redirected to `/invitations/[token]/accept` page
5. User sees "Please login or register" message
6. User registers for account
7. After registration, user is redirected back to accept invitation
8. Invitation is accepted, user becomes project member
9. User is redirected to project dashboard

### Flow 2: Existing User Accepts Invitation

**Steps**:
1. Project owner sends invitation
2. Existing user receives email
3. User clicks "Accept Invitation" link
4. User is redirected to `/invitations/[token]/accept` page
5. If not logged in, user logs in
6. Invitation is accepted automatically
7. User is redirected to project dashboard

### Flow 3: User Declines Invitation

**Steps**:
1. User receives invitation email
2. User clicks link (or navigates to invitation page)
3. User clicks "Decline" button
4. Invitation status updated to 'declined'
5. User sees confirmation message

## Testing with cURL

### 1. Get Invitation Details (Public - No Auth Required)

```bash
TOKEN="your-invitation-token"

curl http://localhost:3000/api/invitations/$TOKEN
```

**Expected Response (200)**:
```json
{
  "data": {
    "invitation": {
      "id": "uuid",
      "email": "invitee@example.com",
      "status": "pending",
      "role": "member",
      "message": "Join my project!",
      "expires_at": "2025-12-22T...",
      "invited_at": "2025-12-08T...",
      "is_expired": false,
      "project": {
        "id": "uuid",
        "name": "My HCI Project",
        "description": "..."
      },
      "inviter": {
        "id": "uuid",
        "full_name": "John Doe",
        "email": "john@example.com"
      }
    }
  },
  "error": null
}
```

**Error Cases**:
- **404**: Invalid token
- **410**: Invitation expired/revoked/accepted/declined

### 2. Accept Invitation (Requires Authentication)

```bash
TOKEN="your-invitation-token"

curl -X POST http://localhost:3000/api/invitations/$TOKEN/accept \
  -H "Cookie: your-auth-cookie"
```

**Expected Response (200)**:
```json
{
  "data": {
    "message": "Invitation accepted successfully",
    "project_id": "uuid",
    "project_name": "My HCI Project"
  },
  "error": null
}
```

**Alternative Response (Already Member)**:
```json
{
  "data": {
    "message": "You are already a member of this project",
    "project_id": "uuid",
    "project_name": "My HCI Project",
    "already_member": true
  },
  "error": null
}
```

**Error Cases**:
- **401**: Not authenticated
- **404**: Invitation not found
- **410**: Invitation expired/revoked/declined
- **500**: Database error

### 3. Decline Invitation (No Auth Required)

```bash
TOKEN="your-invitation-token"

curl -X POST http://localhost:3000/api/invitations/$TOKEN/decline
```

**Expected Response (200)**:
```json
{
  "data": {
    "message": "Invitation declined"
  },
  "error": null
}
```

**Error Cases**:
- **404**: Invitation not found
- **410**: Invitation expired/revoked/already accepted
- **400**: Invitation cannot be declined

## Testing with Browser DevTools

```javascript
// Test get invitation details
const token = 'your-invitation-token'

fetch(`/api/invitations/${token}`)
  .then(res => res.json())
  .then(data => console.log('Invitation Details:', data))

// Test accept invitation (must be logged in)
fetch(`/api/invitations/${token}/accept`, {
  method: 'POST'
})
  .then(res => res.json())
  .then(data => console.log('Accept Result:', data))

// Test decline invitation
fetch(`/api/invitations/${token}/decline`, {
  method: 'POST'
})
  .then(res => res.json())
  .then(data => console.log('Decline Result:', data))
```

## End-to-End Testing Checklist

### Setup
- [ ] Create a test project as Project Owner
- [ ] Send invitation to test email
- [ ] Copy invitation token from database or email

### Test GET Invitation Details
- [ ] **Valid Token**: Returns full invitation details
- [ ] **Invalid Token**: Returns 404
- [ ] **Expired Token**: Returns 410 with INVITATION_EXPIRED code
- [ ] **Revoked Token**: Returns 410 with INVITATION_REVOKED code
- [ ] **Accepted Token**: Returns 410 with INVITATION_ACCEPTED code
- [ ] **Declined Token**: Returns 410 with INVITATION_DECLINED code
- [ ] **Response includes**: project info, inviter info, expiration status

### Test Accept Invitation
- [ ] **New User Flow**:
  - [ ] Cannot accept without authentication (401)
  - [ ] After registration, can accept successfully
  - [ ] User added to project_members table
  - [ ] Invitation status updated to 'accepted'
  - [ ] accepted_at timestamp set

- [ ] **Existing User Flow**:
  - [ ] Logged-in user can accept
  - [ ] User added to project_members
  - [ ] Returns project_id for redirect

- [ ] **Already Member**:
  - [ ] Returns success with already_member flag
  - [ ] No duplicate entry in project_members

- [ ] **Edge Cases**:
  - [ ] Expired invitation cannot be accepted
  - [ ] Revoked invitation cannot be accepted
  - [ ] Declined invitation cannot be accepted
  - [ ] Token is case-sensitive

### Test Decline Invitation
- [ ] **No Auth Required**: Can decline without login
- [ ] **Pending Invitation**: Successfully declined
- [ ] **Status Updated**: invitation.status = 'declined'
- [ ] **Timestamp Set**: invitation.declined_at populated
- [ ] **Idempotent**: Declining twice returns success
- [ ] **Edge Cases**:
  - [ ] Expired invitation cannot be declined
  - [ ] Revoked invitation cannot be declined
  - [ ] Accepted invitation cannot be declined

## Database Verification

After each operation, verify in Supabase Studio:

```sql
-- Check invitation status after acceptance
SELECT
  id,
  invitee_email,
  status,
  accepted_at,
  declined_at
FROM project_invitations
WHERE token = 'your-token';

-- Verify user was added to project_members (after acceptance)
SELECT
  pm.*,
  p.email as member_email
FROM project_members pm
JOIN profiles p ON pm.user_id = p.id
WHERE pm.project_id = 'your-project-id'
ORDER BY pm.created_at DESC;

-- Check for duplicate memberships
SELECT
  project_id,
  user_id,
  COUNT(*) as count
FROM project_members
GROUP BY project_id, user_id
HAVING COUNT(*) > 1;
```

## Integration with Database Function

The accept endpoint uses the `accept_project_invitation()` database function:

```sql
-- Test the function directly
SELECT * FROM accept_project_invitation(
  'your-invitation-token',
  'your-user-id'
);
```

**Expected Return**:
```
success | message                           | project_id
--------|-----------------------------------|------------
true    | Invitation accepted successfully  | uuid
```

## Common Scenarios & Expected Results

| Scenario | GET | ACCEPT | DECLINE |
|----------|-----|--------|---------|
| Valid pending invitation | ✅ 200 | ✅ 200 | ✅ 200 |
| Invalid token | ❌ 404 | ❌ 404 | ❌ 404 |
| Expired invitation | ❌ 410 | ❌ 410 | ❌ 410 |
| Revoked invitation | ❌ 410 | ❌ 410 | ❌ 410 |
| Already accepted | ❌ 410 | ✅ 200* | ❌ 410 |
| Already declined | ❌ 410 | ❌ 410 | ✅ 200* |
| Not authenticated | N/A | ❌ 401 | N/A |
| Already a member | N/A | ✅ 200** | N/A |

\* Returns success with appropriate message
\*\* Returns success with `already_member: true`

## Error Code Reference

| Code | Meaning | Action |
|------|---------|--------|
| `INVITATION_EXPIRED` | Invitation past expiration date | Show expired message |
| `INVITATION_REVOKED` | Owner cancelled invitation | Show revoked message |
| `INVITATION_ACCEPTED` | Already processed | Redirect to project |
| `INVITATION_DECLINED` | User declined | Show declined message |
| `EMAIL_MISMATCH` | Logged-in email ≠ invitation email | (Optional - currently disabled) |

## Next Steps

After successful testing:
1. ✅ All 3 acceptance endpoints working
2. ✅ Database function integration working
3. ✅ Status transitions correct
4. ✅ Error handling comprehensive
5. ✅ Ready for Task 5 (TanStack Query Hooks)
