'use client';

import { useState } from 'react';
import { SpaceCard } from './space-card';
import { SpaceView } from './space-view';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { errorHandler } from '@/lib/error-handler';
import { Space } from '@/types';

interface SpacesListProps {
  spaces?: Space[];
  onCreateSpace: (data?: any) => void;
  onViewSpace?: (spaceId: string) => void;
}

export function SpacesList({ spaces = [], onCreateSpace }: SpacesListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(null);

  const filteredSpaces = spaces.filter(space =>
    space.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleViewSpace = (spaceId: string) => {
    const space = spaces.find(s => s.id === spaceId);
    if (space) {
      setSelectedSpace(space);
    }
  };

  const handleBackToList = () => {
    setSelectedSpace(null);
  };

  if (selectedSpace) {
    return (
      <SpaceView
        space={selectedSpace}
        onBack={handleBackToList}
        currentUserId="1" // In real app, this would come from auth context
      />
    );
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    errorHandler.logUserAction('search_spaces', 'SpacesList', { query: value });
  };

  const handleCreateSpace = () => {
    errorHandler.logUserAction('create_space_click', 'SpacesList');
    onCreateSpace();
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Your Spaces</h2>
          <p className="text-muted-foreground">
            Manage your shared expenses across different groups
          </p>
        </div>
        <Button onClick={handleCreateSpace} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Create Space
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search spaces..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Spaces Grid */}
      {filteredSpaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpaces.map((space) => (
              <SpaceCard
                key={space.id}
                space={{
                  id: space.id,
                  name: space.name,
                  memberCount: space.members.length,
                  balance: 0, // Calculate real balance later
                  currency: 'USD'
                }}
                onView={handleViewSpace}
              />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Search className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">
            {searchQuery ? 'No spaces found' : 'No spaces yet'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery 
              ? 'Try adjusting your search terms'
              : 'Create your first space to start tracking shared expenses'
            }
          </p>
          {!searchQuery && (
            <Button onClick={handleCreateSpace}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Space
            </Button>
          )}
        </div>
      )}
    </div>
  );
}