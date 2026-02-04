import { Header } from '@/components/layout/header';
import { SpacesList } from '@/components/spaces/spaces-list';
import { RootLayout } from '../../layout';
import { useSpaces } from '@/hooks/use-spaces';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function DashboardPage() {
  const { spaces, isLoading, error, createSpace } = useSpaces();
  const { user, logout } = useAuth();

  const handleCreateSpace = async (data?: any) => {
    try {
      if (data) {
        await createSpace(data);
        toast.success('Space created successfully!');
      } else {
        toast.info('Create space form coming soon!');
      }
    } catch (error) {
      toast.error('Failed to create space. Please try again.');
    }
  };

  const handleViewSpace = (spaceId: string) => {
    toast.info(`Viewing space ${spaceId} - detailed view coming soon!`);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <RootLayout>
      <Header 
        onCreateSpace={handleCreateSpace}
        showCreateButton={true}
        userName={user?.name}
        onLogout={handleLogout}
      />
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-500">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        ) : (
          <SpacesList
            spaces={spaces}
            onCreateSpace={handleCreateSpace}
            onViewSpace={handleViewSpace}
          />
        )}
      </main>
    </RootLayout>
  );
}