/**
 * Database type definitions for HCI Hub
 *
 * These types represent the Supabase PostgreSQL schema.
 * To regenerate from database: `supabase gen types typescript --local > types/database.types.ts`
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// ENUM Types
export type IsoPhase =
  | 'understand_context'
  | 'specify_requirements'
  | 'produce_design_solutions'
  | 'evaluate_against_requirements'

export type MethodType = 'internal' | 'external'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: string
          display_name: string | null
          avatar_url: string | null
          preferences: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role: string
          display_name?: string | null
          avatar_url?: string | null
          preferences?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: string
          display_name?: string | null
          avatar_url?: string | null
          preferences?: Json
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          current_phase: IsoPhase
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          current_phase?: IsoPhase
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          current_phase?: IsoPhase
          created_at?: string
          updated_at?: string
        }
      }
      methods: {
        Row: {
          id: string
          name: string
          description: string
          phase: IsoPhase
          required_materials: string[]
          expected_outcomes: string[]
          type: MethodType
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          phase: IsoPhase
          required_materials?: string[]
          expected_outcomes?: string[]
          type?: MethodType
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          phase?: IsoPhase
          required_materials?: string[]
          expected_outcomes?: string[]
          type?: MethodType
          created_at?: string
          updated_at?: string
        }
      }
      personas: {
        Row: {
          id: string
          project_id: string
          phase: IsoPhase
          name: string
          age: number | null
          occupation: string | null
          bio: string | null
          goals: string[]
          pain_points: string[]
          photo_url: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          phase: IsoPhase
          name: string
          age?: number | null
          occupation?: string | null
          bio?: string | null
          goals?: string[]
          pain_points?: string[]
          photo_url?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          phase?: IsoPhase
          name?: string
          age?: number | null
          occupation?: string | null
          bio?: string | null
          goals?: string[]
          pain_points?: string[]
          photo_url?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      user_stories: {
        Row: {
          id: string
          project_id: string
          phase: IsoPhase
          persona_id: string | null
          title: string
          user_type: string
          action: string
          benefit: string
          acceptance_criteria: string[]
          priority: string | null
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          phase: IsoPhase
          persona_id?: string | null
          title: string
          user_type: string
          action: string
          benefit: string
          acceptance_criteria?: string[]
          priority?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          phase?: IsoPhase
          persona_id?: string | null
          title?: string
          user_type?: string
          action?: string
          benefit?: string
          acceptance_criteria?: string[]
          priority?: string | null
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      iso_phase: IsoPhase
      method_type: MethodType
    }
  }
}

// Helper types for easier access
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types for convenience
export type Profile = Tables<'profiles'>
export type ProfileInsert = TablesInsert<'profiles'>
export type ProfileUpdate = TablesUpdate<'profiles'>

export type Project = Tables<'projects'>
export type ProjectInsert = TablesInsert<'projects'>
export type ProjectUpdate = TablesUpdate<'projects'>

export type Method = Tables<'methods'>
export type MethodInsert = TablesInsert<'methods'>
export type MethodUpdate = TablesUpdate<'methods'>

export type Persona = Tables<'personas'>
export type PersonaInsert = TablesInsert<'personas'>
export type PersonaUpdate = TablesUpdate<'personas'>

export type UserStory = Tables<'user_stories'>
export type UserStoryInsert = TablesInsert<'user_stories'>
export type UserStoryUpdate = TablesUpdate<'user_stories'>
