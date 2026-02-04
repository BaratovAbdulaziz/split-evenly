import { ReactNode } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/sonner';

interface LayoutProps {
  children: ReactNode;
}

export function RootLayout({ children }: LayoutProps) {
  return (
    <ErrorBoundary componentName="RootLayout">
      <div className="min-h-screen bg-background">
        {children}
      </div>
      <Toaster position="top-right" />
    </ErrorBoundary>
  );
}