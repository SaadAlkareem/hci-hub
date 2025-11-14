# Email Testing Guide

## Overview

This guide covers testing the invitation email system using Resend.

## Prerequisites

1. **Resend Account**: Sign up at https://resend.com
2. **API Key**: Get your API key from https://resend.com/api-keys
3. **Verified Domain**: For production, verify your sending domain in Resend dashboard
4. **Environment Variables**: Configure `.env.local` with required keys

## Environment Configuration

Create a `.env.local` file with the following:

```bash
# Resend Configuration
RESEND_API_KEY=re_your_actual_api_key_here
FROM_EMAIL=noreply@yourdomain.com
SUPPORT_EMAIL=support@yourdomain.com

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Testing in Development

### Method 1: Email Preview (No API Key Required)

Preview the email template in your browser without sending actual emails:

```
http://localhost:3000/api/dev/emails/invitation
```

**Query Parameters:**
- `inviterName`: Name of inviter
- `projectName`: Project name
- `role`: owner, editor, viewer, or member
- `message`: Personal message (optional)

**Example:**
```
http://localhost:3000/api/dev/emails/invitation?inviterName=Sarah&projectName=Mobile+Study&role=editor&message=Welcome!
```

### Method 2: Test Email Delivery

#### Step 1: Start Development Server

```bash
npm run dev
```

#### Step 2: Send Test Email via API

Use curl or a tool like Postman:

```bash
curl -X POST http://localhost:3000/api/invitations/test \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-test-email@example.com",
    "inviterName": "Test User",
    "inviterEmail": "testuser@example.com",
    "projectName": "Test Project",
    "role": "member"
  }'
```

#### Step 3: Check Your Inbox

Check the recipient email inbox (including spam folder) for the invitation email.

#### Step 4: Verify Resend Dashboard

1. Go to https://resend.com/emails
2. Check recent emails sent
3. Verify delivery status

### Method 3: Integration Test

Create a test file `lib/email/__tests__/send-invitation.test.ts`:

```typescript
import { sendInvitationEmail } from '../send-invitation'

describe('Email Integration', () => {
  it('should send invitation email successfully', async () => {
    const result = await sendInvitationEmail({
      to: 'test@example.com',
      inviterName: 'John Doe',
      inviterEmail: 'john@example.com',
      projectName: 'HCI Project Alpha',
      role: 'member',
      invitationUrl: 'http://localhost:3000/invites/test-token',
    })

    expect(result.success).toBe(true)
    expect(result.messageId).toBeDefined()
  })
})
```

Run with:
```bash
npm test -- send-invitation.test.ts
```

## Testing Email Rendering Across Clients

### Recommended Tools

1. **Litmus**: https://litmus.com (paid)
2. **Email on Acid**: https://www.emailonacid.com (paid)
3. **Mail Tester**: https://www.mail-tester.com (free)

### Manual Testing Checklist

Test the email in:
- [ ] Gmail (web)
- [ ] Gmail (mobile app)
- [ ] Outlook (web)
- [ ] Outlook (desktop)
- [ ] Apple Mail (desktop)
- [ ] Apple Mail (iPhone)
- [ ] Yahoo Mail
- [ ] ProtonMail

### What to Verify

- [ ] Subject line displays correctly
- [ ] Inviter name and project name are visible
- [ ] Button is clickable and styled correctly
- [ ] Link fallback is displayed
- [ ] All text is readable
- [ ] Images load (if any)
- [ ] Email is not marked as spam
- [ ] Mobile responsive layout works

## Email Bounce Handling

### Understanding Bounces

**Hard Bounce**: Permanent delivery failure (invalid email, domain doesn't exist)
**Soft Bounce**: Temporary failure (mailbox full, server down)

### Resend Webhook Setup

1. Go to https://resend.com/webhooks
2. Create a new webhook endpoint: `https://yourdomain.com/api/webhooks/resend`
3. Subscribe to events:
   - `email.delivered`
   - `email.bounced`
   - `email.complained` (spam report)
   - `email.opened` (optional)
   - `email.clicked` (optional)

### Implement Webhook Handler

Create `/app/api/webhooks/resend/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const supabase = await createClient()

    switch (payload.type) {
      case 'email.bounced':
        // Update invitation status
        await supabase
          .from('project_invitations')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('token', payload.data.tags?.invitationToken)

        console.log('[Webhook] Email bounced:', payload.data.email)
        break

      case 'email.complained':
        // Handle spam complaint
        console.warn('[Webhook] Spam complaint:', payload.data.email)
        break

      case 'email.delivered':
        // Optional: Track successful delivery
        console.log('[Webhook] Email delivered:', payload.data.email)
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('[Webhook] Error processing webhook:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}
```

### Bounce Tracking in Database

Add a `delivery_status` column to track email delivery:

```sql
ALTER TABLE public.project_invitations
ADD COLUMN delivery_status VARCHAR(50) DEFAULT 'pending';

-- Values: pending, sent, delivered, bounced, complained
```

### Testing Bounce Handling

Use Resend's test email addresses:

- **Hard Bounce**: `bounce@resend.dev`
- **Spam Complaint**: `complaint@resend.dev`
- **Success**: Any valid email address

```typescript
await sendInvitationEmail({
  to: 'bounce@resend.dev', // Will trigger a bounce
  inviterName: 'Test User',
  inviterEmail: 'test@example.com',
  projectName: 'Test Project',
  role: 'member',
  invitationUrl: 'http://localhost:3000/invites/test',
})
```

## Rate Limiting

Resend rate limits:
- **Free Tier**: 100 emails/day, 3,000 emails/month
- **Pro Tier**: 50,000 emails/month

Implement rate limiting in your API:

```typescript
// Example using Redis or in-memory cache
const emailsSentToday = await getEmailCount(userId)
if (emailsSentToday >= 20) {
  throw new Error('Daily invitation limit reached')
}
```

## Common Issues

### Issue: Emails going to spam

**Solutions:**
1. Verify your sending domain in Resend
2. Set up SPF, DKIM, and DMARC records
3. Avoid spam trigger words in subject/body
4. Maintain good sender reputation

### Issue: API key not working

**Solutions:**
1. Verify the key is correct in `.env.local`
2. Restart the development server
3. Check Resend dashboard for API key status
4. Ensure key has proper permissions

### Issue: Emails not rendering correctly

**Solutions:**
1. Use `@react-email/render` to generate HTML
2. Avoid using modern CSS features
3. Use inline styles where possible
4. Test with email preview tool first

## Production Checklist

Before deploying to production:

- [ ] Verify sending domain in Resend
- [ ] Set up SPF, DKIM, and DMARC records
- [ ] Configure webhook for bounce handling
- [ ] Implement rate limiting
- [ ] Set up monitoring and alerts
- [ ] Test email delivery to various providers
- [ ] Review email content for spam triggers
- [ ] Configure proper `FROM_EMAIL` and `SUPPORT_EMAIL`
- [ ] Set up email delivery analytics
- [ ] Document escalation process for delivery issues

## Monitoring

Track these metrics:
- Total emails sent
- Delivery rate
- Bounce rate (should be <2%)
- Spam complaint rate (should be <0.1%)
- Open rate (if tracking enabled)
- Click-through rate on invitation links

Access metrics in Resend dashboard:
https://resend.com/analytics

## Support

- **Resend Docs**: https://resend.com/docs
- **Resend Support**: support@resend.com
- **Status Page**: https://status.resend.com
