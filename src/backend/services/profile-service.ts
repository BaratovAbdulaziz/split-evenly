import { supabase } from '../supabase';
import { UserProfile, UpdateProfileData } from '@/types';

export const profileService = {
  async getProfile(userId: string): Promise<UserProfile | null> {
    if (!supabase) {
      // Fallback mode
      return null;
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProfile(userId: string, data: UpdateProfileData): Promise<UserProfile> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Update user metadata for name and avatar
    if (data.name) {
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          name: data.name,
          avatar_url: data.avatarUrl,
        }
      });

      if (authError) throw authError;
    }

    // Update profile table for other fields
    const { data: profile, error } = await supabase
      .from('user_profiles')
      .update({
        bio: data.bio,
        default_currency: data.currency,
        timezone: data.timezone,
        date_format: data.dateFormat,
        language: data.language,
        notifications_enabled: data.notificationsEnabled,
        email_notifications: data.emailNotifications,
        push_notifications: data.pushNotifications,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    if (!profile) throw new Error('No profile updated');

    return profile;
  },

  async uploadAvatar(userId: string, file: File): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file);

    if (error) throw error;
    if (!data?.path) throw new Error('Failed to upload avatar');

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(data.path);

    return publicUrl;
  },

  async deleteAvatar(_userId: string, avatarUrl: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Extract file path from URL
    const filePath = avatarUrl.split('/').pop();
    if (!filePath) throw new Error('Invalid avatar URL');
    
    const { error } = await supabase.storage
      .from('avatars')
      .remove([filePath]);

    if (error) throw error;
  },
};