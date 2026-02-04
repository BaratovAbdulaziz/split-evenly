import { useState } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { RegisterForm } from '@/components/auth/register-form';
import { RootLayout } from '../../layout';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

type AuthMode = 'login' | 'register';

export function AuthPage() {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const { login, register, isLoading } = useAuth();

  const handleLogin = async (data: any) => {
    try {
      await login(data);
      toast.success('Welcome back! You have successfully logged in.');
    } catch (error) {
      toast.error('Login failed. Please check your credentials.');
    }
  };

  const handleRegister = async (data: any) => {
    try {
      await register(data);
      toast.success('Account created successfully! Welcome to Split Evenly.');
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    }
  };

  return (
    <RootLayout>
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : authMode === 'login' ? (
            <LoginForm
              onLogin={handleLogin}
              onSwitchToRegister={() => setAuthMode('register')}
            />
          ) : (
            <RegisterForm
              onRegister={handleRegister}
              onSwitchToLogin={() => setAuthMode('login')}
            />
          )}
        </div>
      </div>
    </RootLayout>
  );
}