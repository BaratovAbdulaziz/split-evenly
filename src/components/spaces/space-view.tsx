import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Plus, Receipt, Users, Scale } from 'lucide-react';
import { Space, Expense } from '@/types';
import { SpaceDetail } from '@/components/spaces/space-detail';
import { ExpenseForm } from '@/components/expenses/expense-form';
import { BalanceOverview } from '@/components/balances/balance-overview';
import { PaymentHistory } from '@/components/payments/payment-history';
import { useExpenses } from '@/hooks/use-expenses';
import { usePayments } from '@/hooks/use-payments';
import { toast } from 'sonner';

interface SpaceViewProps {
  space: Space;
  onBack: () => void;
  currentUserId?: string;
}

export function SpaceView({ space, onBack, currentUserId = '1' }: SpaceViewProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  
  const { expenses, createExpense, isLoading: expensesLoading } = useExpenses(space.id);
  const { payments, balances, updatePaymentStatus } = usePayments(space.id);

  // Combine space members with balance data
  const membersWithBalances = space.members.map(member => ({
    ...member,
    balance: balances.find(b => b.userId === member.userId)?.amount
  }));

  const handleCreateExpense = async (data: Partial<Expense>) => {
    try {
      await createExpense(data);
      setShowExpenseForm(false);
      toast.success('Expense added successfully!');
      setActiveTab('expenses');
    } catch (error) {
      toast.error('Failed to add expense');
    }
  };

  const handleSettleUp = (userId: string, amount: number) => {
    if (amount > 0) {
      // User is owed money - create payment from current user to them
      toast.info(`Payment request to ${membersWithBalances.find(m => m.userId === userId)?.name} coming soon!`);
    } else {
      // User owes money - create payment from them to current user
      toast.info(`Payment from ${membersWithBalances.find(m => m.userId === userId)?.name} coming soon!`);
    }
  };

  const handleUpdatePaymentStatus = async (paymentId: string, status: 'pending' | 'completed' | 'cancelled') => {
    try {
      await updatePaymentStatus(paymentId, status);
      toast.success(`Payment ${status}!`);
    } catch (error) {
      toast.error('Failed to update payment');
    }
  };

  if (showExpenseForm) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setShowExpenseForm(false)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Space
          </Button>
        </div>
        <ExpenseForm
          spaceId={space.id}
          members={membersWithBalances}
          onSubmit={handleCreateExpense}
          onCancel={() => setShowExpenseForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Spaces
        </Button>
        <Button onClick={() => setShowExpenseForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Expense
        </Button>
      </div>

      {/* Space Detail */}
      <SpaceDetail
        space={{ ...space, members: membersWithBalances, expenses }}
        onViewExpenses={() => setActiveTab('expenses')}
        onViewBalances={() => setActiveTab('balances')}
        onManageMembers={() => setActiveTab('members')}
      />

      {/* Tabs for different views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="expenses" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Expenses
          </TabsTrigger>
          <TabsTrigger value="balances" className="flex items-center gap-2">
            <Scale className="h-4 w-4" />
            Balances
          </TabsTrigger>
          <TabsTrigger value="members" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Members
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BalanceOverview
              balances={balances}
              onSettleUp={handleSettleUp}
              currentUserId={currentUserId}
            />
            <PaymentHistory
              payments={payments}
              onUpdateStatus={handleUpdatePaymentStatus}
              currentUserId={currentUserId}
            />
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Expenses</h3>
            <Button onClick={() => setShowExpenseForm(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </div>
          
          {expensesLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-8">
              <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No expenses yet</h3>
              <p className="text-muted-foreground mb-4">
                Start tracking expenses by adding your first expense.
              </p>
              <Button onClick={() => setShowExpenseForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Expense
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {expenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{expense.title}</h4>
                    <p className="text-sm text-muted-foreground">{expense.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {expense.category?.icon} {expense.category?.name} • {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">${expense.amount.toFixed(2)}</div>
                    <p className="text-sm text-muted-foreground">
                      {membersWithBalances.find(m => m.userId === expense.paidBy)?.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="balances">
          <BalanceOverview
            balances={balances}
            onSettleUp={handleSettleUp}
            currentUserId={currentUserId}
          />
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <h3 className="text-lg font-semibold">Space Members</h3>
          <div className="space-y-4">
            {membersWithBalances.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                    {member.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium">{member.name}</p>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-semibold ${member.balance && member.balance > 0 ? 'text-green-600' : member.balance && member.balance < 0 ? 'text-red-600' : ''}`}>
                    {member.balance ? `${member.balance > 0 ? '+' : ''}$${Math.abs(member.balance).toFixed(2)}` : 'Settled'}
                  </div>
                  <p className="text-sm text-muted-foreground capitalize">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}