'use client';

import { AuthProvider } from '@/hooks/use-auth';
import { AppRoutes } from '@/app/routes';
import { ErrorBoundary } from '@/components/error-boundary';

function App() {
  return (
    <ErrorBoundary componentName="App">
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;