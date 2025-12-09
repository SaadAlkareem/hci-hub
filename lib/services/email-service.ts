import { Resend } from 'resend'

// Initialize Resend with API key
const resend = new Resend(process.env.RESEND_API_KEY)

export interface InvitationEmailParams {
  to: string
  inviterName: string
  projectName: string
  acceptUrl: string
  message?: string | null
}

/**
 * Sends a project invitation email using Resend
 *
 * @param params - Email parameters including recipient, inviter info, and project details
 * @returns Promise with Resend API response
 * @throws Error if email sending fails
 */
export async function sendInvitationEmail(params: InvitationEmailParams) {
  const { to, inviterName, projectName, acceptUrl, message } = params

  // Use FROM_EMAIL environment variable or fallback to Resend's test domain
  const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: `Invitation to join "${projectName}" on HCI Hub`,
      text: buildPlainTextEmail(inviterName, projectName, acceptUrl, message),
    })

    if (error) {
      throw new Error(`Failed to send invitation email: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('Error sending invitation email:', error)
    throw error
  }
}

/**
 * Builds the plain text email content
 */
function buildPlainTextEmail(
  inviterName: string,
  projectName: string,
  acceptUrl: string,
  message?: string | null
): string {
  let emailText = `${inviterName} wants to invite you to ${projectName}\n\n`

  if (message) {
    emailText += `Message from ${inviterName}:\n"${message}"\n\n`
  }

  emailText += `Accept Invitation: ${acceptUrl}\n\n`
  emailText += `This invitation will expire in 14 days.\n\n`
  emailText += `---\n`
  emailText += `HCI Hub - Human-Centered Design Project Management`

  return emailText
}
