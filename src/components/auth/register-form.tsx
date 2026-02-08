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
import { Eye, EyeOff, Mail, Lock, User, Github } from 'lucide-react';
import { errorHandler, ErrorCategory } from '@/lib/error-handler';

const registerSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name is too long'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password is too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface RegisterFormProps {
  onRegister: (data: RegisterFormData) => void;
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onRegister, onSwitchToLogin }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    const startTime = Date.now();
    setIsLoading(true);
    setError(null);
    
    errorHandler.logUserAction('submit_register_form', 'RegisterForm', { 
      email: data.email,
      name: data.name 
    });
    
    try {
      // Validate data
      const validated = registerSchema.parse(data);
      errorHandler.logInfo('Register form validation passed', { 
        email: validated.email,
        name: validated.name 
      });
      
      errorHandler.logPerformance('Register submission', Date.now() - startTime);
      
      onRegister(validated);
      
    } catch (error) {
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error instanceof z.ZodError) {
        errorMessage = error.errors[0]?.message || 'Validation error';
        errorHandler.logError(
          ErrorCategory.VALIDATION,
          'Register form validation failed',
          new Error(error.message),
          {
            componentName: 'RegisterForm',
            action: 'submit',
            additionalInfo: {
              errors: error.errors,
              formData: { email: data.email, name: data.name },
            },
          }
        );
      } else {
        if (error instanceof Error) {
          if (error.message.includes('Supabase not configured')) {
            errorMessage = '🔧 Supabase not configured. Go to https://supabase.com/dashboard/project/flvhmuawxntjoeifxlbz/settings/api to get your API key, then update your .env file with: VITE_SUPABASE_ANON_KEY=your-real-key-here';
          } else if (error.message.includes('User already registered')) {
            errorMessage = 'An account with this email already exists.';
          } else {
            errorMessage = error.message;
          }
        }
        
        errorHandler.logError(
          ErrorCategory.AUTH,
          'Registration failed',
          error as Error,
          {
            componentName: 'RegisterForm',
            action: 'submit',
            requestData: { email: data.email, name: data.name },
          }
        );
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: string) => {
    errorHandler.logUserAction('oauth_register_click', 'RegisterForm', { provider });
    
    setIsLoading(true);
    setError(null);
    
    try {
      const { authService } = await import('@/backend/services/auth-service');
      
      if (provider === 'github') {
        await authService.loginWithGitHub();
      }
    } catch (error) {
      let errorMessage = 'OAuth registration failed. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('Unsupported provider') || error.message.includes('not enabled')) {
          errorMessage = 'GitHub OAuth is not configured in Supabase. Go to Supabase Dashboard → Authentication → Providers → Enable GitHub.';
        } else if (error.message.includes('Supabase not configured')) {
          errorMessage = '🔧 GitHub OAuth requires Supabase. Get your API key from https://supabase.com/dashboard/project/flvhmuawxntjoeifxlbz/settings/api and enable GitHub OAuth in Authentication → Providers.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      
      errorHandler.logError(
        ErrorCategory.AUTH,
        'OAuth registration failed',
        error as Error,
        {
          componentName: 'RegisterForm',
          action: 'oauth_register',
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
        <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
        <CardDescription>
          Join thousands of users managing their expenses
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
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                className="pl-10"
                {...form.register('name')}
              />
            </div>
            {form.formState.errors.name && (
              <p className="text-sm text-error">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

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

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                className="pl-10 pr-10"
                {...form.register('confirmPassword')}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {form.formState.errors.confirmPassword && (
              <p className="text-sm text-error">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
          >
            {isLoading ? 'Creating account...' : 'Create account'}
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

        {/* Switch to Login */}
        <div className="text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Button
            variant="link"
            className="p-0 h-auto font-normal"
            onClick={onSwitchToLogin}
          >
            Sign in
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}