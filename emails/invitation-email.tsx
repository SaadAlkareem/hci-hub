import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

interface InvitationEmailProps {
  inviterName: string
  inviterEmail: string
  projectName: string
  projectDescription?: string
  role: string
  invitationUrl: string
  message?: string
}

export default function InvitationEmail({
  inviterName = 'John Doe',
  inviterEmail = 'john@example.com',
  projectName = 'HCI Project Alpha',
  projectDescription = 'User research and design project',
  role = 'member',
  invitationUrl = 'https://hci-hub.com/invites/abc123',
  message,
}: InvitationEmailProps) {
  const previewText = `${inviterName} invited you to collaborate on ${projectName}`

  const roleDisplay = {
    owner: 'Owner',
    editor: 'Editor',
    viewer: 'Viewer',
    member: 'Member',
  }[role] || 'Member'

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Project Collaboration Invitation</Heading>

          <Text style={text}>
            <strong>{inviterName}</strong> ({inviterEmail}) has invited you to collaborate on their HCI Hub project.
          </Text>

          <Section style={projectSection}>
            <Heading as="h2" style={h2}>
              {projectName}
            </Heading>
            {projectDescription && (
              <Text style={projectDescription_style}>
                {projectDescription}
              </Text>
            )}
            <Text style={roleText}>
              You've been invited as: <strong>{roleDisplay}</strong>
            </Text>
          </Section>

          {message && (
            <Section style={messageSection}>
              <Text style={messageLabel}>Personal message:</Text>
              <Text style={messageText}>"{message}"</Text>
            </Section>
          )}

          <Section style={buttonContainer}>
            <Button style={button} href={invitationUrl}>
              Accept Invitation
            </Button>
          </Section>

          <Text style={text}>
            Or copy and paste this URL into your browser:
          </Text>
          <Text style={link}>{invitationUrl}</Text>

          <Text style={footer}>
            This invitation link will expire in 7 days. If you don't want to join this project, you can safely ignore this email.
          </Text>

          <Text style={footer}>
            HCI Hub - Human-Centered Design Project Management
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '40px 20px',
  marginTop: '40px',
  marginBottom: '40px',
  borderRadius: '8px',
  maxWidth: '600px',
}

const h1 = {
  color: '#1a1a1a',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '0 0 24px',
  padding: '0',
  textAlign: 'center' as const,
}

const h2 = {
  color: '#1a1a1a',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '0 0 8px',
}

const text = {
  color: '#444',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '0 0 16px',
}

const projectSection = {
  backgroundColor: '#f8f9fa',
  border: '1px solid #e1e8ed',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 0',
}

const projectDescription_style = {
  color: '#666',
  fontSize: '14px',
  lineHeight: '20px',
  margin: '0 0 16px',
}

const roleText = {
  color: '#444',
  fontSize: '14px',
  margin: '8px 0 0',
}

const messageSection = {
  backgroundColor: '#fffbea',
  border: '1px solid #f5e5a8',
  borderRadius: '8px',
  padding: '16px',
  margin: '24px 0',
}

const messageLabel = {
  color: '#666',
  fontSize: '12px',
  fontWeight: 'bold',
  margin: '0 0 8px',
  textTransform: 'uppercase' as const,
}

const messageText = {
  color: '#444',
  fontSize: '14px',
  fontStyle: 'italic',
  lineHeight: '20px',
  margin: '0',
}

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
}

const button = {
  backgroundColor: '#0070f3',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 32px',
}

const link = {
  color: '#0070f3',
  fontSize: '14px',
  textDecoration: 'underline',
  wordBreak: 'break-all' as const,
}

const footer = {
  color: '#999',
  fontSize: '12px',
  lineHeight: '18px',
  marginTop: '32px',
  textAlign: 'center' as const,
}
