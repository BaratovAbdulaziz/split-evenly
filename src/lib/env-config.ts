// Environment Variables Configuration
export const config = {
  // App Configuration
  appName: import.meta.env.VITE_APP_NAME || 'Split Evenly',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  appDescription: import.meta.env.VITE_APP_DESCRIPTION || 'Split expenses fairly with friends and roommates',
  
  // Supabase Configuration
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  
  // Feature Flags
  enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  enableNotifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS === 'true',
  enableRealtime: import.meta.env.VITE_ENABLE_REALTIME === 'true',
  
  // Development
  isDev: import.meta.env.VITE_DEV_MODE === 'true' || import.meta.env.DEV,
  
  // Validation
  isConfigured: () => {
    const hasUrl = !!import.meta.env.VITE_SUPABASE_URL;
    const hasKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY;
    const keyNotPlaceholder = import.meta.env.VITE_SUPABASE_ANON_KEY !== 'YOUR_REAL_ANON_KEY_HERE';
    const keyLongEnough = import.meta.env.VITE_SUPABASE_ANON_KEY && import.meta.env.VITE_SUPABASE_ANON_KEY.length > 50;
    
    return hasUrl && hasKey && keyNotPlaceholder && keyLongEnough;
  }
};

// Export individual environment variables for direct use
export const env = {
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
  VITE_APP_NAME: import.meta.env.VITE_APP_NAME,
  VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION,
  VITE_APP_DESCRIPTION: import.meta.env.VITE_APP_DESCRIPTION,
  VITE_ENABLE_ANALYTICS: import.meta.env.VITE_ENABLE_ANALYTICS,
  VITE_ENABLE_NOTIFICATIONS: import.meta.env.VITE_ENABLE_NOTIFICATIONS,
  VITE_ENABLE_REALTIME: import.meta.env.VITE_ENABLE_REALTIME,
  VITE_DEV_MODE: import.meta.env.VITE_DEV_MODE
};