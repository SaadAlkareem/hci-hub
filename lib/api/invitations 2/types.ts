// Database Types
export type InvitationRole = 'owner' | 'editor' | 'viewer' | 'member'
export type InvitationStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'expired'
  | 'cancelled'
export type InvitationSource = 'email' | 'link' | 'direct'

export interface ProjectInvitation {
  id: string
  project_id: string
  inviter_id: string
  invitee_email: string
  role: InvitationRole
  status: InvitationStatus
  message?: string
  token: string
  expires_at?: string
  accepted_at?: string
  declined_at?: string
  created_at: string
  updated_at: string
}

export interface InvitationLink {
  id: string
  project_id: string
  creator_id: string
  role: InvitationRole
  token: string
  expires_at?: string
  is_active: boolean
  usage_count: number
  max_uses?: number
  created_at: string
  updated_at: string
}

// API Request Types
export interface CreateEmailInvitationRequest {
  email: string
  role: InvitationRole
  message?: string
  expiresIn?: '24h' | '7d' | '30d' | 'never'
}

export interface CreateInvitationLinkRequest {
  role: Exclude<InvitationRole, 'owner'> // Can't create owner links
  expiresIn?: '24h' | '7d' | '30d' | 'never'
  maxUses?: number
}

export interface UpdateInvitationLinkRequest {
  isActive?: boolean
  expiresAt?: string | null
}

// API Response Types
export interface InvitationWithDetails extends ProjectInvitation {
  inviter_name?: string
  inviter_email?: string
  project_name?: string
  project_description?: string
}

export interface InvitationLinkWithDetails extends InvitationLink {
  creator_name?: string
  creator_email?: string
  project_name?: string
  invitation_url?: string
}

export interface InvitationListResponse {
  success: true
  data: {
    invitations: InvitationWithDetails[]
    pagination?: {
      total: number
      limit: number
      nextCursor?: string
    }
  }
}

export interface InvitationLinkListResponse {
  success: true
  data: {
    links: InvitationLinkWithDetails[]
    pagination?: {
      total: number
      limit: number
    }
  }
}

export interface CreateInvitationResponse {
  success: true
  data: InvitationWithDetails
  message: string
}

export interface CreateLinkResponse {
  success: true
  data: InvitationLinkWithDetails
  message: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

// Utility Types
export type ApiResponse<T> = T | ApiError

export interface InvitationValidationError {
  field: string
  message: string
}

// Constants
export const EXPIRATION_DURATIONS = {
  '24h': 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  '7d': 7 * 24 * 60 * 60 * 1000, // 7 days
  '30d': 30 * 24 * 60 * 60 * 1000, // 30 days
  never: null,
} as const

export const RATE_LIMITS = {
  EMAIL_INVITATIONS_PER_HOUR: 20,
  LINK_GENERATION_PER_HOUR: 5,
} as const
