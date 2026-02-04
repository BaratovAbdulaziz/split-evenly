import { useState, useEffect } from 'react';
import { Expense } from '@/types';
import { expenseService } from '@/backend/services/expense-service';

export function useExpenses(spaceId: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (spaceId) {
      loadExpenses();
    }
  }, [spaceId]);

  const loadExpenses = async () => {
    if (!spaceId) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const expensesData = await expenseService.getExpenses(spaceId);
      setExpenses(expensesData);
    } catch (err) {
      setError('Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  };

  const createExpense = async (data: Partial<Expense>) => {
    try {
      const newExpense = await expenseService.createExpense(data);
      setExpenses(prev => [newExpense, ...prev]);
      return newExpense;
    } catch (err) {
      setError('Failed to create expense');
      throw err;
    }
  };

  const updateExpense = async (id: string, data: Partial<Expense>) => {
    try {
      const updatedExpense = await expenseService.updateExpense(id, data);
      setExpenses(prev => prev.map(expense => 
        expense.id === id ? updatedExpense : expense
      ));
      return updatedExpense;
    } catch (err) {
      setError('Failed to update expense');
      throw err;
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      await expenseService.deleteExpense(id);
      setExpenses(prev => prev.filter(expense => expense.id !== id));
    } catch (err) {
      setError('Failed to delete expense');
      throw err;
    }
  };

  return {
    expenses,
    isLoading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
    refetch: loadExpenses
  };
}