import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowUpRight, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Payment } from '@/types';

interface PaymentHistoryProps {
  payments: Payment[];
  onUpdateStatus?: (paymentId: string, status: Payment['status']) => void;
  currentUserId?: string;
}

export function PaymentHistory({ payments, onUpdateStatus, currentUserId }: PaymentHistoryProps) {
  const getStatusColor = (status: Payment['status']) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'cancelled':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: Payment['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: Payment['status']) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Mock user data - in real app, this would come from user context
  const getUserName = (userId: string) => {
    const mockUsers: { [key: string]: string } = {
      '1': 'John Doe',
      '2': 'Jane Smith', 
      '3': 'Bob Wilson',
      '4': 'Alice Johnson'
    };
    return mockUsers[userId] || `User ${userId}`;
  };

  const canUpdateStatus = (payment: Payment) => {
    if (!currentUserId || !onUpdateStatus) return false;
    
    // Users can mark payments as completed if they are the recipient
    if (payment.status === 'pending' && payment.toUserId === currentUserId) {
      return true;
    }
    
    // Users can cancel their own pending payments
    if (payment.status === 'pending' && payment.fromUserId === currentUserId) {
      return true;
    }
    
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-green-600">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {payments.filter(p => p.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">Payments settled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-yellow-600">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {payments.filter(p => p.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${payments
                .filter(p => p.status === 'completed')
                .reduce((sum, p) => sum + p.amount, 0)
                .toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Successfully transferred</p>
          </CardContent>
        </Card>
      </div>

      {/* Payments List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpRight className="h-5 w-5" />
            Payment History
          </CardTitle>
          <CardDescription>
            Track all payments and settlements in this space
          </CardDescription>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8">
              <ArrowUpRight className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No payments yet</h3>
              <p className="text-muted-foreground">
                When members settle their balances, payments will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div 
                  key={payment.id} 
                  className={`p-4 rounded-lg border ${getStatusColor(payment.status)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(payment.status)}
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={`/placeholder-avatar.png`} alt={getUserName(payment.fromUserId)} />
                          <AvatarFallback>
                            {getUserName(payment.fromUserId).substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      
                      <div className="flex-1">
                        <p className="font-medium">
                          {getUserName(payment.fromUserId)} → {getUserName(payment.toUserId)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {payment.description || 'Settlement payment'}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(payment.date)}
                          </div>
                          <div className="flex items-center gap-1">
                            Created {formatDate(payment.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-semibold text-lg">
                        ${payment.amount.toFixed(2)}
                      </div>
                      <Badge variant="secondary" className="mt-1">
                        {getStatusText(payment.status)}
                      </Badge>
                      
                      {canUpdateStatus(payment) && (
                        <div className="mt-2 space-x-2">
                          {payment.status === 'pending' && payment.toUserId === currentUserId && (
                            <Button 
                              size="sm" 
                              onClick={() => onUpdateStatus?.(payment.id, 'completed')}
                            >
                              Confirm Payment
                            </Button>
                          )}
                          {payment.status === 'pending' && payment.fromUserId === currentUserId && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => onUpdateStatus?.(payment.id, 'cancelled')}
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}