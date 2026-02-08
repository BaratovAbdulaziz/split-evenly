import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { authService } from '@/backend/services/auth-service';
import { toast } from 'sonner';
import { Mail, CheckCircle } from 'lucide-react';

const verifySchema = z.object({
  token: z.string()
    .min(1, 'Verification token is required')
    .min(6, 'Invalid verification token'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
});

type VerifyFormData = z.infer<typeof verifySchema>;

interface EmailVerificationProps {
  email?: string;
  token?: string;
}

export function EmailVerification({ email, token }: EmailVerificationProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const form = useForm<VerifyFormData>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      email: email || '',
      token: token || '',
    },
  });

  useEffect(() => {
    if (email && token) {
      form.setValue('email', email);
      form.setValue('token', token);
      // Auto-submit if token is in URL
      handleVerify({ email, token });
    }
  }, [email, token]);

  const handleVerify = async (data?: VerifyFormData) => {
    const formData = data || form.getValues();
    setIsLoading(true);
    
    try {
      await authService.verifyEmail(formData.token, formData.email);
      setIsVerified(true);
      toast.success('Email verified successfully! You can now log in.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    const emailValue = form.getValues('email');
    if (!emailValue) {
      toast.error('Please enter your email address first.');
      return;
    }

    try {
      await authService.resendVerificationEmail(emailValue);
      toast.success('Verification email sent! Check your inbox.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to resend verification email.');
    }
  };

  if (isVerified) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-green-600">
            <CheckCircle className="h-6 w-6" />
            Email Verified!
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="mb-4">Your email has been successfully verified.</p>
          <p>You can now log in to your account.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>Verify Your Email</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(handleVerify)} className="space-y-4">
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
              <p className="text-sm text-destructive">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="token">Verification Token</Label>
            <Input
              id="token"
              type="text"
              placeholder="Enter verification token"
              {...form.register('token')}
            />
            {form.formState.errors.token && (
              <p className="text-sm text-destructive">
                {form.formState.errors.token.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Verifying...' : 'Verify Email'}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Didn't receive the verification email?
          </p>
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleResend}
            disabled={isLoading}
          >
            Resend Verification Email
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}