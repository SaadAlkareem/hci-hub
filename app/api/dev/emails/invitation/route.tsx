import { NextRequest, NextResponse } from 'next/server'
import { render } from '@react-email/render'
import InvitationEmail from '@/emails/invitation-email'

/**
 * Email Preview Endpoint for Development
 * Access at: http://localhost:3000/api/dev/emails/invitation
 *
 * Query parameters:
 * - inviterName: Name of the person sending the invitation (default: "John Doe")
 * - inviterEmail: Email of the inviter (default: "john@example.com")
 * - projectName: Name of the project (default: "HCI Project Alpha")
 * - projectDescription: Description of the project (optional)
 * - role: Role being assigned (owner, editor, viewer, member; default: "member")
 * - message: Personal message from inviter (optional)
 */
export async function GET(request: NextRequest) {
  // Only allow in development environment
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Email preview is only available in development' },
      { status: 403 }
    )
  }

  // Parse query parameters
  const searchParams = request.nextUrl.searchParams
  const inviterName = searchParams.get('inviterName') || 'John Doe'
  const inviterEmail = searchParams.get('inviterEmail') || 'john@example.com'
  const projectName = searchParams.get('projectName') || 'HCI Project Alpha'
  const projectDescription =
    searchParams.get('projectDescription') ||
    'A comprehensive user research and design project exploring mobile app accessibility for senior citizens.'
  const role = (searchParams.get('role') as
    | 'owner'
    | 'editor'
    | 'viewer'
    | 'member') || 'member'
  const message =
    searchParams.get('message') ||
    'I think you would be a great fit for this project. Looking forward to working with you!'

  // Generate invitation URL (sample)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const invitationUrl = `${appUrl}/invites/sample-token-abc123xyz`

  try {
    // Render the email template
    const html = await render(
      InvitationEmail({
        inviterName,
        inviterEmail,
        projectName,
        projectDescription,
        role,
        invitationUrl,
        message,
      })
    )

    // Return as HTML for browser preview
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    console.error('[Email Preview] Error rendering email:', error)
    return NextResponse.json(
      {
        error: 'Failed to render email template',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

/**
 * Example usage:
 *
 * Default preview:
 * http://localhost:3000/api/dev/emails/invitation
 *
 * Custom preview:
 * http://localhost:3000/api/dev/emails/invitation?inviterName=Sarah+Johnson&projectName=Mobile+App+Study&role=editor&message=Welcome+to+the+team!
 *
 * Preview without message:
 * http://localhost:3000/api/dev/emails/invitation?message=
 */
