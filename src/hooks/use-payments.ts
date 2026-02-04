import { useState, useEffect } from 'react';
import { Payment, Balance } from '@/types';
import { paymentService, balanceService } from '@/backend/services/expense-service';

export function usePayments(spaceId: string) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (spaceId) {
      loadData();
    }
  }, [spaceId]);

  const loadData = async () => {
    if (!spaceId) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const [paymentsData, balancesData] = await Promise.all([
        paymentService.getPayments(spaceId),
        balanceService.calculateBalances(spaceId)
      ]);
      setPayments(paymentsData);
      setBalances(balancesData);
    } catch (err) {
      setError('Failed to load payment data');
    } finally {
      setIsLoading(false);
    }
  };

  const createPayment = async (data: Partial<Payment>) => {
    try {
      const newPayment = await paymentService.createPayment(data);
      setPayments(prev => [newPayment, ...prev]);
      // Recalculate balances after payment
      const newBalances = await balanceService.calculateBalances(spaceId);
      setBalances(newBalances);
      return newPayment;
    } catch (err) {
      setError('Failed to create payment');
      throw err;
    }
  };

  const updatePaymentStatus = async (id: string, status: Payment['status']) => {
    try {
      const updatedPayment = await paymentService.updatePaymentStatus(id, status);
      setPayments(prev => prev.map(payment => 
        payment.id === id ? updatedPayment : payment
      ));
      // Recalculate balances after status change
      const newBalances = await balanceService.calculateBalances(spaceId);
      setBalances(newBalances);
      return updatedPayment;
    } catch (err) {
      setError('Failed to update payment status');
      throw err;
    }
  };

  const getBalanceForUser = (userId: string): Balance | undefined => {
    return balances.find(balance => balance.userId === userId);
  };

  return {
    payments,
    balances,
    isLoading,
    error,
    createPayment,
    updatePaymentStatus,
    getBalanceForUser,
    refetch: loadData
  };
}