'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Eye, EyeOff, Mail, Lock, Github } from 'lucide-react';
import { errorHandler, ErrorCategory } from '@/lib/error-handler';

const loginSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onLogin: (data: LoginFormData) => void;
  onSwitchToRegister: () => void;
}

export function LoginForm({ onLogin, onSwitchToRegister }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    const startTime = Date.now();
    setIsLoading(true);
    setError(null);
    
    errorHandler.logUserAction('submit_login_form', 'LoginForm', { email: data.email });
    
    try {
      // Validate data
      const validated = loginSchema.parse(data);
      errorHandler.logInfo('Login form validation passed', { email: validated.email });
      
      // Call the actual login handler
      errorHandler.logPerformance('Login submission', Date.now() - startTime);
      
      onLogin(validated);
      
} catch (error) {
      let errorMessage = 'Login failed. Please try again.';
      
      if (error instanceof z.ZodError) {
        errorMessage = error.errors[0]?.message || 'Validation error';
        errorHandler.logError(
          ErrorCategory.VALIDATION,
          'Login form validation failed',
          new Error(error.message),
          {
            componentName: 'LoginForm',
            action: 'submit',
            additionalInfo: {
              errors: error.errors,
              formData: { email: data.email },
            },
          }
        );
      } else {
        // Handle auth errors from useAuth hook
        if (error instanceof Error) {
          if (error.message.includes('Invalid login credentials')) {
            errorMessage = 'Invalid email or password.';
          } else if (error.message.includes('Supabase not configured')) {
            errorMessage = '🔧 Supabase not configured. Go to https://supabase.com/dashboard/project/flvhmuawxntjoeifxlbz/settings/api to get your API key, then update your .env file with: VITE_SUPABASE_ANON_KEY=your-real-key-here';
          } else if (error.message.includes('Please verify your email')) {
            errorMessage = '📧 Please verify your email before logging in. Check your inbox for the verification link.';
          } else if (error.message.includes('No user returned') || error.message.includes('user not found')) {
            errorMessage = 'No account found with this email. Please check your email or sign up.';
          } else {
            errorMessage = error.message;
          }
        }
        
        errorHandler.logError(
          ErrorCategory.AUTH,
          'Login failed',
          error as Error,
          {
            componentName: 'LoginForm',
            action: 'submit',
            requestData: { email: data.email },
          }
        );
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

const handleOAuthLogin = async (provider: string) => {
    errorHandler.logUserAction('oauth_login_click', 'LoginForm', { provider });
    
    setIsLoading(true);
    setError(null);
    
    try {
      const { authService } = await import('@/backend/services/auth-service');
      
      if (provider === 'github') {
        await authService.loginWithGitHub();
      }
    } catch (error) {
      let errorMessage = 'OAuth login failed. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('Unsupported provider') || error.message.includes('not enabled')) {
          errorMessage = 'GitHub OAuth is not configured in Supabase. Go to Supabase Dashboard → Authentication → Providers → Enable GitHub.';
} else if (error.message.includes('Supabase not configured')) {
          errorMessage = '🔧 Supabase API key incomplete. Go to https://supabase.com/dashboard/project/flvhmuawxntjoeifxlbz/settings/api and copy the FULL "anon public" key (should be very long, starting with eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      
      errorHandler.logError(
        ErrorCategory.AUTH,
        'OAuth login failed',
        error as Error,
        {
          componentName: 'LoginForm',
          action: 'oauth_login',
          provider,
        }
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        <CardDescription>
          Sign in to your account to continue
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Error Display */}
        {error && (
          <div className="bg-destructive/15 border border-destructive/50 text-destructive p-3 rounded-md text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="pl-10"
                {...form.register('email')}
              />
            </div>
            {form.formState.errors.email && (
              <p className="text-sm text-error">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className="pl-10 pr-10"
                {...form.register('password')}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {form.formState.errors.password && (
              <p className="text-sm text-error">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        {/* OAuth Buttons */}
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => handleOAuthLogin('github')}
          >
            <Github className="mr-2 h-4 w-4" />
            Continue with GitHub
          </Button>
        </div>

        {/* Switch to Register */}
        <div className="text-center text-sm">
          <span className="text-muted-foreground">Don't have an account? </span>
          <Button
            variant="link"
            className="p-0 h-auto font-normal"
            onClick={onSwitchToRegister}
          >
            Sign up
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}