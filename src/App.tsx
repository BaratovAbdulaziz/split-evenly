'use client';

import { AuthProvider } from '@/hooks/use-auth';
import { AppRoutes } from '@/app/routes';

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;