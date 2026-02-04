import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Calendar } from 'lucide-react';
import { Space } from '@/types';

interface SpaceDetailProps {
  space: Space;
  onViewExpenses?: () => void;
  onViewBalances?: () => void;
  onManageMembers?: () => void;
}

export function SpaceDetail({ space, onViewExpenses, onViewBalances, onManageMembers }: SpaceDetailProps) {
  const totalExpenses = space.expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0;
  const avgExpensePerPerson = space.members.length > 0 ? totalExpenses / space.members.length : 0;

  return (
    <div className="space-y-6">
      {/* Space Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{space.name}</CardTitle>
              <CardDescription className="mt-2">
                {space.description || 'No description provided'}
              </CardDescription>
            </div>
            <Badge variant="secondary">
              {space.members.length} {space.members.length === 1 ? 'member' : 'members'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Created {new Date(space.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {space.members.length} active members
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Lifetime spending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Avg Per Person</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${avgExpensePerPerson.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Fair share</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {space.expenses?.filter(e => {
                const expenseDate = new Date(e.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return expenseDate > weekAgo;
              }).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onViewExpenses} variant="outline">
          View All Expenses
        </Button>
        <Button onClick={onViewBalances} variant="outline">
          Manage Balances
        </Button>
        <Button onClick={onManageMembers} variant="outline">
          Manage Members
        </Button>
      </div>

      {/* Members Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {space.members.map((member) => (
              <div key={member.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                    {member.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={member.role === 'owner' ? 'default' : 'secondary'}>
                    {member.role}
                  </Badge>
                  {member.balance !== undefined && (
                    <div className={`text-sm mt-1 ${
                      member.balance > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {member.balance > 0 ? '+' : ''}${Math.abs(member.balance).toFixed(2)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}