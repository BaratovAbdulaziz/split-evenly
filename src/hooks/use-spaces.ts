import { useState, useEffect } from 'react';
import { Space } from '@/types';
import { spaceService } from '@/backend/services/space-service';

export function useSpaces() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSpaces();
  }, []);

  const loadSpaces = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const spacesData = await spaceService.getSpaces();
      setSpaces(spacesData);
    } catch (err) {
      setError('Failed to load spaces');
    } finally {
      setIsLoading(false);
    }
  };

  const createSpace = async (data: Partial<Space>) => {
    try {
      const newSpace = await spaceService.createSpace(data);
      setSpaces(prev => [...prev, newSpace]);
      return newSpace;
    } catch (err) {
      setError('Failed to create space');
      throw err;
    }
  };

  return {
    spaces,
    isLoading,
    error,
    createSpace,
    refetch: loadSpaces
  };
}