import { Expense, Payment, Balance } from '@/types';

const mockExpenses: Expense[] = [
  {
    id: '1',
    spaceId: '1',
    title: 'Grocery Shopping',
    description: 'Weekly groceries for the apartment',
    amount: 245.50,
    currency: 'USD',
    paidBy: '1',
    splitBetween: ['1', '2'],
    date: '2024-01-20T14:30:00Z',
    createdAt: '2024-01-20T14:30:00Z',
    category: { id: '1', name: 'Groceries', icon: '🛒', color: 'green' }
  },
  {
    id: '2',
    spaceId: '1',
    title: 'Electric Bill',
    description: 'Monthly electricity payment',
    amount: 125.00,
    currency: 'USD',
    paidBy: '2',
    splitBetween: ['1', '2'],
    date: '2024-01-15T10:00:00Z',
    createdAt: '2024-01-15T10:00:00Z',
    category: { id: '2', name: 'Utilities', icon: '⚡', color: 'blue' }
  },
  {
    id: '3',
    spaceId: '2',
    title: 'Restaurant Dinner',
    description: 'Team dinner celebration',
    amount: 180.00,
    currency: 'USD',
    paidBy: '3',
    splitBetween: ['1', '3'],
    date: '2024-01-18T19:45:00Z',
    createdAt: '2024-01-18T19:45:00Z',
    category: { id: '3', name: 'Dining', icon: '🍽️', color: 'orange' }
  }
];

const mockPayments: Payment[] = [
  {
    id: '1',
    spaceId: '1',
    fromUserId: '2',
    toUserId: '1',
    amount: 60.25,
    currency: 'USD',
    date: '2024-01-25T10:00:00Z',
    description: 'Settlement for groceries and electricity',
    createdAt: '2024-01-25T10:00:00Z',
    status: 'completed'
  }
];

export const expenseService = {
  async getExpenses(spaceId: string): Promise<Expense[]> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockExpenses.filter(expense => expense.spaceId === spaceId);
  },

  async getExpense(id: string): Promise<Expense | null> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockExpenses.find(expense => expense.id === id) || null;
  },

  async createExpense(data: Partial<Expense>): Promise<Expense> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newExpense: Expense = {
      id: Date.now().toString(),
      spaceId: data.spaceId || '',
      title: data.title || 'New Expense',
      description: data.description,
      amount: data.amount || 0,
      currency: data.currency || 'USD',
      paidBy: data.paidBy || '',
      splitBetween: data.splitBetween || [],
      date: data.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      category: data.category
    };
    mockExpenses.push(newExpense);
    return newExpense;
  },

  async updateExpense(id: string, data: Partial<Expense>): Promise<Expense> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 800));
    const index = mockExpenses.findIndex(expense => expense.id === id);
    if (index !== -1) {
      mockExpenses[index] = { ...mockExpenses[index], ...data };
      return mockExpenses[index];
    }
    throw new Error('Expense not found');
  },

  async deleteExpense(id: string): Promise<void> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = mockExpenses.findIndex(expense => expense.id === id);
    if (index !== -1) {
      mockExpenses.splice(index, 1);
    }
  }
};

export const paymentService = {
  async getPayments(spaceId: string): Promise<Payment[]> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockPayments.filter(payment => payment.spaceId === spaceId);
  },

  async createPayment(data: Partial<Payment>): Promise<Payment> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 800));
    const newPayment: Payment = {
      id: Date.now().toString(),
      spaceId: data.spaceId || '',
      fromUserId: data.fromUserId || '',
      toUserId: data.toUserId || '',
      amount: data.amount || 0,
      currency: data.currency || 'USD',
      date: data.date || new Date().toISOString(),
      description: data.description,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    mockPayments.push(newPayment);
    return newPayment;
  },

  async updatePaymentStatus(id: string, status: Payment['status']): Promise<Payment> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 500));
    const payment = mockPayments.find(p => p.id === id);
    if (payment) {
      payment.status = status;
      return payment;
    }
    throw new Error('Payment not found');
  }
};

export const balanceService = {
  async calculateBalances(_spaceId: string): Promise<Balance[]> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // This is a simplified balance calculation
    // In real implementation, this would be more complex
    return [
      {
        userId: '1',
        name: 'John Doe',
        email: 'john@example.com',
        amount: 85.25, // John is owed money
        expenses: 245.50,
        share: 185.25
      },
      {
        userId: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        amount: -85.25, // Jane owes money
        expenses: 125.00,
        share: 185.25
      }
    ];
  },

  async getBalanceBetweenUsers(_spaceId: string, userId1: string, userId2: string): Promise<number> {
    // Mock API call - replace with real API
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Return how much userId1 owes userId2 (negative means userId1 is owed money)
    if (userId1 === '1' && userId2 === '2') return -85.25;
    if (userId1 === '2' && userId2 === '1') return 85.25;
    return 0;
  }
};