import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowUpRight, ArrowDownRight, User } from 'lucide-react';
import { Balance } from '@/types';

interface BalanceOverviewProps {
  balances: Balance[];
  onSettleUp?: (userId: string, amount: number) => void;
  currentUserId?: string;
}

export function BalanceOverview({ balances, onSettleUp, currentUserId }: BalanceOverviewProps) {
  const currentUserBalance = balances.find(b => b.userId === currentUserId);
  const otherBalances = balances.filter(b => b.userId !== currentUserId);

  const getBalanceColor = (amount: number) => {
    if (amount > 0) return 'text-green-600 bg-green-50 border-green-200';
    if (amount < 0) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  return (
    <div className="space-y-6">
      {/* Current User Balance */}
      {currentUserBalance && (
        <Card className={`border-2 ${getBalanceColor(currentUserBalance.amount)}`}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Your Balance</span>
              <div className="flex items-center gap-2">
                {currentUserBalance.amount > 0 ? (
                  <ArrowUpRight className="h-5 w-5" />
                ) : currentUserBalance.amount < 0 ? (
                  <ArrowDownRight className="h-5 w-5" />
                ) : null}
                <span className={`text-lg font-bold ${currentUserBalance.amount > 0 ? 'text-green-600' : currentUserBalance.amount < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  {currentUserBalance.amount > 0 ? '+' : ''}${Math.abs(currentUserBalance.amount).toFixed(2)}
                </span>
              </div>
            </CardTitle>
            <CardDescription>
              {currentUserBalance.amount > 0 
                ? 'You are owed money - you\'ll receive payments'
                : currentUserBalance.amount < 0 
                ? 'You owe money - you need to make payments'
                : 'You\'re all settled up!'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">You paid:</span>
                <div className="font-semibold">${currentUserBalance.expenses.toFixed(2)}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Your share:</span>
                <div className="font-semibold">${currentUserBalance.share.toFixed(2)}</div>
              </div>
            </div>
            {currentUserBalance.amount !== 0 && onSettleUp && (
              <Button 
                className="w-full mt-4" 
                variant={currentUserBalance.amount > 0 ? "outline" : "default"}
                onClick={() => onSettleUp(currentUserBalance.userId, currentUserBalance.amount)}
              >
                {currentUserBalance.amount > 0 ? 'Request Payments' : 'Settle Up'}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Other Members' Balances */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            All Balances
          </CardTitle>
          <CardDescription>
            Overview of who owes what in this space
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {otherBalances.map((balance) => (
              <div 
                key={balance.userId} 
                className={`p-4 rounded-lg border ${getBalanceColor(balance.amount)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={`/placeholder-avatar.png`} alt={balance.name} />
                      <AvatarFallback>
                        {balance.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{balance.name}</p>
                      <p className="text-sm text-muted-foreground">{balance.email}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`font-semibold text-lg ${balance.amount > 0 ? 'text-green-600' : balance.amount < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                      {balance.amount > 0 ? '+' : ''}${Math.abs(balance.amount).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {balance.amount > 0 ? 'is owed' : balance.amount < 0 ? 'owes' : 'settled'}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Paid:</span>
                    <span className="ml-2 font-medium">${balance.expenses.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Share:</span>
                    <span className="ml-2 font-medium">${balance.share.toFixed(2)}</span>
                  </div>
                </div>

                {onSettleUp && balance.amount !== 0 && currentUserId && balance.userId !== currentUserId && (
                  <Button 
                    size="sm" 
                    className="w-full mt-3"
                    variant={balance.amount > 0 ? "outline" : "default"}
                    onClick={() => onSettleUp(balance.userId, balance.amount)}
                  >
                    {balance.amount > 0 ? `Pay ${balance.name}` : `Request from ${balance.name}`}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Space Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold">
                {balances.filter(b => b.amount > 0).length}
              </div>
              <p className="text-sm text-muted-foreground">Owed money</p>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {balances.filter(b => b.amount < 0).length}
              </div>
              <p className="text-sm text-muted-foreground">Owe money</p>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {balances.filter(b => b.amount === 0).length}
              </div>
              <p className="text-sm text-muted-foreground">Settled up</p>
            </div>
            <div>
              <div className="text-2xl font-bold">
                ${Math.abs(balances.reduce((sum, b) => sum + b.amount, 0)).toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">Total unsettled</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}