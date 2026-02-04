'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Eye } from 'lucide-react';
import { errorHandler } from '@/lib/error-handler';

interface SpaceCardProps {
  space: {
    id: string;
    name: string;
    memberCount: number;
    balance: number;
    currency: string;
  };
  onView: (spaceId: string) => void;
}

export function SpaceCard({ space, onView }: SpaceCardProps) {
  const formatBalance = (amount: number, currency: string) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    });
    return formatter.format(Math.abs(amount));
  };

  const getBalanceClass = (balance: number) => {
    if (balance > 0) return 'balance-positive';
    if (balance < 0) return 'balance-negative';
    return 'balance-neutral';
  };

  const getBalanceText = (balance: number) => {
    if (balance > 0) return 'You are owed';
    if (balance < 0) return 'You owe';
    return 'Settled up';
  };

  const handleViewClick = () => {
    errorHandler.logUserAction('view_space', 'SpaceCard', { spaceId: space.id });
    onView(space.id);
  };

  return (
    <Card className="transition-all duration-200 hover:shadow-md hover:scale-105">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{space.name}</CardTitle>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {space.memberCount}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Balance Display */}
          <div className="text-center py-2">
            <p className="text-sm text-muted-foreground">
              {getBalanceText(space.balance)}
            </p>
            <p className={`text-2xl font-bold ${getBalanceClass(space.balance)}`}>
              {formatBalance(space.balance, space.currency)}
            </p>
          </div>
          
          {/* Action Button */}
          <Button 
            onClick={handleViewClick}
            variant="outline" 
            className="w-full"
          >
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}