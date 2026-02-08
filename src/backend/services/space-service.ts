import { Space } from '@/types';
import { config } from '@/lib/env-config';

const mockSpaces: Space[] = [
  {
    id: '1',
    name: 'Apartment Rent',
    description: 'Monthly rent and utilities split between roommates',
    createdAt: '2024-01-15T10:00:00Z',
    members: [
      {
        id: '1',
        userId: '1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'owner',
        joinedAt: '2024-01-15T10:00:00Z'
      },
      {
        id: '2',
        userId: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'member',
        joinedAt: '2024-01-16T10:00:00Z'
      }
    ]
  },
  {
    id: '2',
    name: 'Grocery Shopping',
    description: 'Weekly grocery expenses',
    createdAt: '2024-01-20T14:30:00Z',
    members: [
      {
        id: '1',
        userId: '1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'admin',
        joinedAt: '2024-01-20T14:30:00Z'
      },
      {
        id: '3',
        userId: '3',
        name: 'Bob Wilson',
        email: 'bob@example.com',
        role: 'member',
        joinedAt: '2024-01-21T09:15:00Z'
      }
    ]
  },
  {
    id: '3',
    name: 'Road Trip',
    description: 'Summer vacation expenses split 4 ways',
    createdAt: '2024-01-25T16:45:00Z',
    members: [
      {
        id: '1',
        userId: '1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'member',
        joinedAt: '2024-01-25T16:45:00Z'
      },
      {
        id: '4',
        userId: '4',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'owner',
        joinedAt: '2024-01-25T16:45:00Z'
      }
    ]
  }
];

export const spaceService = {
  async getSpaces(): Promise<Space[]> {
    // Mock API call - replace with real API
    if (!config.isConfigured()) {
      // Fallback mode - return mock spaces
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockSpaces;
    }
    
    // Real Supabase implementation here
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockSpaces;
  },

  async getSpace(id: string): Promise<Space | null> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockSpaces.find(space => space.id === id) || null;
  },

  async createSpace(data: Partial<Space>): Promise<Space> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newSpace: Space = {
      id: Date.now().toString(),
      name: data.name || 'New Space',
      description: data.description,
      createdAt: new Date().toISOString(),
      members: []
    };
    mockSpaces.push(newSpace);
    return newSpace;
  },

  // Add real space creation with user association
  async createRealSpace(userId: string, data: Partial<Space>): Promise<Space> {
    if (!config.isConfigured()) {
      throw new Error('Supabase not configured. Cannot create real spaces.');
    }
    
    // Real Supabase implementation would go here
    // For now, use mock but associate with user
    const newSpace: Space = {
      id: Date.now().toString(),
      name: data.name || 'New Space',
      description: data.description,
      createdAt: new Date().toISOString(),
      members: [
        {
          id: Date.now().toString(),
          userId: userId,
          name: 'Current User',
          email: 'user@example.com',
          role: 'owner',
          joinedAt: new Date().toISOString()
        }
      ]
    };
    mockSpaces.push(newSpace);
    return newSpace;
  }
};