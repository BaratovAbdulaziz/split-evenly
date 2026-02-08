import { supabase } from '../supabase';
import { User, AuthFormData } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';

export const authService = {
  async login(data: AuthFormData): Promise<User> {
    // Fallback mode for testing when Supabase is not properly configured
    if (!supabase) {
      console.warn('Using fallback auth mode - Supabase not configured');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      const mockUser: User = {
        id: 'mock-user-id',
        email: data.email,
        name: data.name || 'Test User',
        createdAt: new Date().toISOString(),
        emailVerified: true,
      };

      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
      return mockUser;
    }
    
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) throw error;
    if (!authData.user) throw new Error('No user returned');

    // Check if email is verified
    if (!authData.user.email_confirmed_at) {
      throw new Error('Please verify your email before logging in. Check your inbox for the verification link.');
    }

    // Get user profile from database (only if login successful)
    let profile = null;
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', authData.user.id)
        .single();
      profile = data;
    } catch (profileError) {
      console.warn('Profile fetch error (non-critical):', profileError);
    }

    // Transform Supabase user to our User type
    const user: User = {
      id: authData.user.id,
      email: authData.user.email || data.email,
      name: authData.user.user_metadata?.name || data.name || 'User',
      createdAt: authData.user.created_at || new Date().toISOString(),
      emailVerified: !!authData.user.email_confirmed_at,
      avatarUrl: authData.user.user_metadata?.avatar_url,
      phone: profile?.phone,
      timezone: profile?.timezone || 'UTC',
      currency: profile?.default_currency || 'USD',
      dateFormat: profile?.date_format || 'MM/DD/YYYY',
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return user;
  },

  async register(data: AuthFormData): Promise<User> {
    // Fallback mode for testing when Supabase is not properly configured
    if (!supabase) {
      console.warn('Using fallback auth mode - Supabase not configured');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      const mockUser: User = {
        id: 'mock-user-id',
        email: data.email,
        name: data.name || 'Test User',
        createdAt: new Date().toISOString(),
        emailVerified: true,
      };

      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
      return mockUser;
    }
    
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name || 'User',
        },
      },
    });

    if (error) throw error;
    if (!authData.user) throw new Error('No user returned');

    // Create user profile in database
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        user_id: authData.user.id,
        default_currency: 'USD',
        timezone: 'UTC',
        date_format: 'MM/DD/YYYY',
        language: 'en',
        notifications_enabled: true,
        email_notifications: true,
        push_notifications: true,
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
    }

    // Transform Supabase user to our User type
    const user: User = {
      id: authData.user.id,
      email: authData.user.email || data.email,
      name: authData.user.user_metadata?.name || data.name || 'User',
      createdAt: authData.user.created_at || new Date().toISOString(),
      emailVerified: false, // New users need to verify email
    };

    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    return user;
  },

  async loginWithGitHub(): Promise<void> {
    if (!supabase) {
      // Fallback: Show clear instructions for GitHub OAuth setup
      throw new Error('GitHub OAuth requires Supabase configuration. Get your API key from https://supabase.com/dashboard/project/flvhmuawxntjoeifxlbz/settings/api and enable GitHub OAuth in Authentication → Providers.');
    }
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) throw error;
  },

  async logout(): Promise<void> {
    // Fallback mode for testing when Supabase is not properly configured
    if (!supabase) {
      console.warn('Using fallback auth mode - Supabase not configured');
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      return;
    }
    
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },

  async getCurrentUser(): Promise<User | null> {
    // Fallback mode for testing when Supabase is not properly configured
    if (!supabase) {
      try {
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
        return storedUser ? JSON.parse(storedUser) : null;
      } catch {
        return null;
      }
    }
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return null;

      // Transform Supabase user to our User type
      const appUser: User = {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata?.name || 'User',
        createdAt: user.created_at,
      };

      return appUser;
    } catch {
      return null;
    }
  },

  async resendVerificationEmail(email: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) throw error;
  },

  async resetPassword(email: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (error) throw error;
  },

  async verifyEmail(token: string, email: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.auth.verifyOtp({
      token,
      email,
      type: 'signup',
    });

    if (error) throw error;
  },

  // Listen for auth state changes
  async updatePassword(newPassword: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
  },

  async updateEmail(newEmail: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.auth.updateUser({
      email: newEmail,
    });

    if (error) throw error;
  },

  async deleteAccount(): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const { error } = await supabase.rpc('delete_user_account');
    if (error) throw error;
  },

  async exportUserData(): Promise<any> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const user = await this.getCurrentUser();
    if (!user) throw new Error('No user found');

    // Get user profile, spaces, expenses, payments
    const [profile, spaces, expenses, payments] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', user.id).single(),
      supabase.from('spaces').select('*').eq('owner_id', user.id),
      supabase.from('expenses').select('*').eq('paid_by', user.id),
      supabase.from('payments').select('*').or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`),
    ]);

    return {
      user,
      profile: profile.data,
      spaces: spaces.data,
      expenses: expenses.data,
      payments: payments.data,
      exportedAt: new Date().toISOString(),
    };
  },

  onAuthStateChange(callback: (user: User | null) => void) {
    // Fallback mode for testing when Supabase is not properly configured
    if (!supabase) {
      console.warn('Using fallback auth mode - Supabase not configured');
      // Check localStorage periodically for changes (simple polling)
      const checkInterval = setInterval(() => {
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
        const currentUser = storedUser ? JSON.parse(storedUser) : null;
        callback(currentUser);
      }, 1000);
      
      return { 
        data: { 
          subscription: { 
            unsubscribe: () => clearInterval(checkInterval) 
          } 
        } 
      };
    }
    
    return supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        // Get user profile from database (non-blocking)
        let profile = null;
        try {
          const { data } = await supabase!
            .from('user_profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single();
          profile = data;
        } catch (profileError) {
          console.warn('Profile fetch error in auth state change:', profileError);
        }

        const user: User = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || 'User',
          createdAt: session.user.created_at,
          emailVerified: !!session.user.email_confirmed_at,
          avatarUrl: session.user.user_metadata?.avatar_url,
          phone: profile?.phone,
          timezone: profile?.timezone || 'UTC',
          currency: profile?.default_currency || 'USD',
          dateFormat: profile?.date_format || 'MM/DD/YYYY',
        };
        callback(user);
      } else {
        callback(null);
      }
    });
  }
};