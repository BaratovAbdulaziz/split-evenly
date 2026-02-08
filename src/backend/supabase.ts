import { createClient } from '@supabase/supabase-js'
import { config } from '@/lib/env-config'

// Validate configuration before creating client
if (!config.supabaseUrl || !config.supabaseAnonKey || config.supabaseAnonKey === 'YOUR_REAL_ANON_KEY_HERE') {
  console.warn('Supabase configuration missing or using placeholder. Using mock data mode.');
}

// Check if we have valid configuration
const isValidConfig = config.isConfigured();

export const supabase = isValidConfig 
  ? createClient(config.supabaseUrl!, config.supabaseAnonKey!)
  : null;

// Database table types (based on your schema)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          created_at: string
          email_verified: boolean
          avatar_url?: string
          phone?: string
          timezone: string
          currency: string
          date_format: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          created_at?: string
          email_verified?: boolean
          avatar_url?: string
          phone?: string
          timezone?: string
          currency?: string
          date_format?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          created_at?: string
          email_verified?: boolean
          avatar_url?: string
          phone?: string
          timezone?: string
          currency?: string
          date_format?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          bio?: string
          default_currency: string
          timezone: string
          date_format: string
          language: string
          notifications_enabled: boolean
          email_notifications: boolean
          push_notifications: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bio?: string
          default_currency?: string
          timezone?: string
          date_format?: string
          language?: string
          notifications_enabled?: boolean
          email_notifications?: boolean
          push_notifications?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bio?: string
          default_currency?: string
          timezone?: string
          date_format?: string
          language?: string
          notifications_enabled?: boolean
          email_notifications?: boolean
          push_notifications?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      spaces: {
        Row: {
          id: string
          name: string
          description?: string
          created_at: string
          owner_id: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          created_at?: string
          owner_id: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          created_at?: string
          owner_id?: string
        }
      }
      space_members: {
        Row: {
          id: string
          space_id: string
          user_id: string
          role: 'owner' | 'admin' | 'member'
          joined_at: string
        }
        Insert: {
          id?: string
          space_id: string
          user_id: string
          role?: 'owner' | 'admin' | 'member'
          joined_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          user_id?: string
          role?: 'owner' | 'admin' | 'member'
          joined_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          space_id: string
          title: string
          description?: string
          amount: number
          currency: string
          paid_by: string
          split_between: string[]
          date: string
          category?: string
          created_at: string
        }
        Insert: {
          id?: string
          space_id: string
          title: string
          description?: string
          amount: number
          currency: string
          paid_by: string
          split_between: string[]
          date: string
          category?: string
          created_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          title?: string
          description?: string
          amount?: number
          currency?: string
          paid_by?: string
          split_between?: string[]
          date?: string
          category?: string
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          space_id: string
          from_user_id: string
          to_user_id: string
          amount: number
          currency: string
          description?: string
          status: 'pending' | 'completed' | 'cancelled'
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          space_id: string
          from_user_id: string
          to_user_id: string
          amount: number
          currency: string
          description?: string
          status?: 'pending' | 'completed' | 'cancelled'
          date: string
          created_at?: string
        }
        Update: {
          id?: string
          space_id?: string
          from_user_id?: string
          to_user_id?: string
          amount?: number
          currency?: string
          description?: string
          status?: 'pending' | 'completed' | 'cancelled'
          date?: string
          created_at?: string
        }
      }
    }
  }
}