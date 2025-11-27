# Email Configuration Setup

The team invitation feature requires email configuration to send invitation emails. Follow these steps to set up email functionality.

## Option 1: Resend (Recommended)

Resend is a modern email API that's easy to set up and has a generous free tier.

### Steps:

1. **Create a Resend Account**
   - Go to https://resend.com
   - Sign up for a free account

2. **Get Your API Key**
   - Navigate to https://resend.com/api-keys
   - Click "Create API Key"
   - Copy the API key (starts with `re_`)

3. **Configure Your Domain (Required for Production)**
   - Go to https://resend.com/domains
   - Add your domain and verify DNS records
   - For development, you can use Resend's test domain

4. **Update .env.local**
   ```bash
   RESEND_API_KEY=re_your_actual_api_key_here
   FROM_EMAIL=noreply@yourdomain.com  # or onboarding@resend.dev for testing
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Restart Your Development Server**
   ```bash
   npm run dev
   ```

## Testing Email Invitations

### Without Email Configuration
If you don't set up email (RESEND_API_KEY is not configured):
- ✅ Invitation records will still be created in the database
- ✅ Invitation links will still work
- ❌ No emails will be sent
- ⚠️ Console will show: "Email service is not configured"

### With Email Configuration
Once configured:
- ✅ Invitation emails will be sent via Resend
- ✅ Recipients receive professionally formatted emails
- ✅ Email delivery is tracked in Resend dashboard

## Email Templates

The invitation email template is located at:
- `emails/invitation-email.tsx`

You can customize:
- Email styling
- Content and messaging
- Branding elements

## Troubleshooting

### Error: "Missing API key. Pass it to the constructor `new Resend("re_123")`"
**Solution**: Add `RESEND_API_KEY` to your `.env.local` file and restart the dev server.

### Error: "Email service is not configured"
**Solution**: This is a warning, not an error. Invitations will be created but emails won't be sent. Add `RESEND_API_KEY` to enable emails.

### Emails are not being delivered
**Checklist**:
1. ✅ API key is valid (check Resend dashboard)
2. ✅ FROM_EMAIL domain is verified in Resend
3. ✅ Check Resend dashboard for delivery logs
4. ✅ Check recipient's spam folder
5. ✅ Verify email address is valid

## Free Tier Limits

Resend Free Tier:
- 100 emails/day
- 3,000 emails/month
- Perfect for development and small teams

## Alternative: Development Mode (No Email)

For development without email setup:
1. Users can still be invited via invitation links
2. Generate a link and share it manually
3. No email configuration needed
4. Perfect for testing the invitation flow

## Production Deployment

Before deploying to production:
1. ✅ Set up a verified domain in Resend
2. ✅ Update FROM_EMAIL to use your domain
3. ✅ Add environment variables to your hosting platform (Vercel, etc.)
4. ✅ Test email delivery in production environment
5. ✅ Monitor email logs in Resend dashboard

## Support

- Resend Documentation: https://resend.com/docs
- Resend Support: https://resend.com/support
