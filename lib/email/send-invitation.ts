import { Resend } from 'resend'
import { render } from '@react-email/components'
import InvitationEmail from '@/emails/invitation-email'

// Initialize Resend lazily to avoid errors when API key is not set
let resend: Resend | null = null

function getResendClient(): Resend {
  if (!resend && process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY)
  }
  if (!resend) {
    throw new Error('Resend API key is not configured')
  }
  return resend
}

export interface SendInvitationEmailParams {
  to: string
  inviterName: string
  inviterEmail: string
  projectName: string
  projectDescription?: string
  role: 'owner' | 'editor' | 'viewer' | 'member'
  invitationUrl: string
  message?: string
}

export interface SendInvitationEmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send a project invitation email using Resend
 *
 * @param params - Email parameters including recipient, project details, and invitation URL
 * @returns Result object with success status and message ID or error
 */
export async function sendInvitationEmail(
  params: SendInvitationEmailParams
): Promise<SendInvitationEmailResult> {
  try {
    // Validate required environment variables
    if (!process.env.RESEND_API_KEY) {
      console.error('[Email] RESEND_API_KEY is not configured')
      return {
        success: false,
        error: 'Email service is not configured. Please contact support.',
      }
    }

    if (!process.env.FROM_EMAIL) {
      console.error('[Email] FROM_EMAIL is not configured')
      return {
        success: false,
        error: 'Email service is not configured. Please contact support.',
      }
    }

    // Validate email address
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(params.to)) {
      return {
        success: false,
        error: 'Invalid email address',
      }
    }

    // Render the email template to HTML
    let emailHtml: string
    try {
      emailHtml = await render(
        InvitationEmail({
          inviterName: params.inviterName,
          inviterEmail: params.inviterEmail,
          projectName: params.projectName,
          projectDescription: params.projectDescription,
          role: params.role,
          invitationUrl: params.invitationUrl,
          message: params.message,
        })
      )
    } catch (renderError) {
      console.error('[Email] Failed to render email template:', renderError)
      return {
        success: false,
        error: renderError instanceof Error ? renderError.message : 'Failed to render email template',
      }
    }

    // Send the email via Resend
    const resendClient = getResendClient()
    const { data, error } = await resendClient.emails.send({
      from: process.env.FROM_EMAIL,
      to: params.to,
      subject: `${params.inviterName} invited you to collaborate on ${params.projectName}`,
      html: emailHtml,
      headers: {
        'X-Entity-Ref-ID': `invitation-${Date.now()}`,
      },
    })

    if (error) {
      console.error('[Email] Failed to send invitation email:', error)
      return {
        success: false,
        error: error.message || 'Failed to send email',
      }
    }

    console.log('[Email] Invitation email sent successfully:', {
      to: params.to,
      messageId: data?.id,
      project: params.projectName,
    })

    return {
      success: true,
      messageId: data?.id,
    }
  } catch (error) {
    console.error('[Email] Unexpected error sending invitation email:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    }
  }
}

/**
 * Validate Resend configuration on application startup
 * Call this in your app initialization to ensure email service is properly configured
 */
export function validateEmailConfiguration(): boolean {
  const required = ['RESEND_API_KEY', 'FROM_EMAIL']
  const missing = required.filter((key) => !process.env[key])

  if (missing.length > 0) {
    console.warn(
      `[Email] Missing required environment variables: ${missing.join(', ')}`
    )
    console.warn('[Email] Invitation emails will not be sent until configured')
    return false
  }

  console.log('[Email] Email service configured successfully')
  return true
}
