import { randomBytes } from 'crypto'
import { EXPIRATION_DURATIONS, type InvitationRole } from './types'

/**
 * Generate a cryptographically secure random token for invitations
 * Uses base64url encoding for URL-safe tokens
 */
export function generateInvitationToken(): string {
  return randomBytes(32).toString('base64url')
}

/**
 * Calculate expiration timestamp based on duration
 * @param duration - Duration string ('24h', '7d', '30d', 'never')
 * @returns ISO timestamp string or null for 'never'
 */
export function calculateExpirationDate(
  duration: '24h' | '7d' | '30d' | 'never' = '7d'
): string | null {
  const milliseconds = EXPIRATION_DURATIONS[duration]

  if (milliseconds === null) {
    return null
  }

  const expirationDate = new Date(Date.now() + milliseconds)
  return expirationDate.toISOString()
}

/**
 * Check if an invitation has expired
 * @param expiresAt - Expiration timestamp (ISO string) or null
 * @returns true if expired, false otherwise
 */
export function isInvitationExpired(expiresAt: string | null): boolean {
  if (!expiresAt) {
    return false // Never expires
  }

  return new Date(expiresAt) < new Date()
}

/**
 * Validate email address format
 * @param email - Email address to validate
 * @returns true if valid, false otherwise
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate invitation role
 * @param role - Role string to validate
 * @returns true if valid role
 */
export function isValidRole(role: string): role is InvitationRole {
  return ['owner', 'editor', 'viewer', 'member'].includes(role)
}

/**
 * Build invitation acceptance URL
 * @param token - Invitation token
 * @param baseUrl - Application base URL (default: from env)
 * @returns Full invitation URL
 */
export function buildInvitationUrl(token: string, baseUrl?: string): string {
  const appUrl =
    baseUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return `${appUrl}/invites/${token}`
}

/**
 * Format role for display
 * @param role - InvitationRole
 * @returns Formatted role string
 */
export function formatRole(role: InvitationRole): string {
  const roleMap: Record<InvitationRole, string> = {
    owner: 'Owner',
    editor: 'Editor',
    viewer: 'Viewer',
    member: 'Member',
  }
  return roleMap[role]
}

/**
 * Check if user can invite with a specific role
 * @param userRole - Current user's role in the project
 * @param targetRole - Role being assigned to invitee
 * @returns true if allowed
 */
export function canInviteWithRole(
  userRole: InvitationRole,
  targetRole: InvitationRole
): boolean {
  // Only project owners can invite other owners
  if (targetRole === 'owner' && userRole !== 'owner') {
    return false
  }

  // Viewers cannot invite anyone
  if (userRole === 'viewer') {
    return false
  }

  return true
}

/**
 * Sanitize message content
 * @param message - User-provided message
 * @param maxLength - Maximum allowed length (default: 500)
 * @returns Sanitized message
 */
export function sanitizeMessage(
  message: string | undefined,
  maxLength: number = 500
): string | undefined {
  if (!message) {
    return undefined
  }

  // Trim whitespace
  const trimmed = message.trim()

  // Limit length
  const limited = trimmed.substring(0, maxLength)

  // Basic XSS prevention (remove HTML tags)
  const sanitized = limited.replace(/<[^>]*>/g, '')

  return sanitized || undefined
}

/**
 * Create API error response
 */
export function createErrorResponse(
  code: string,
  message: string,
  details?: unknown
) {
  return {
    success: false as const,
    error: {
      code,
      message,
      ...(details && { details }),
    },
  }
}

/**
 * Create API success response
 */
export function createSuccessResponse<T>(data: T, message?: string) {
  return {
    success: true as const,
    data,
    ...(message && { message }),
  }
}
