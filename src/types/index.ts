export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  emailVerified?: boolean;
  avatarUrl?: string;
  phone?: string;
  timezone?: string;
  currency?: string;
  dateFormat?: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  bio?: string;
  defaultCurrency: string;
  timezone: string;
  dateFormat: string;
  language: string;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthFormData {
  email: string;
  password: string;
  name?: string;
}

export interface UpdateProfileData {
  name?: string;
  email?: string;
  bio?: string;
  timezone?: string;
  currency?: string;
  dateFormat?: string;
  language?: string;
  notificationsEnabled?: boolean;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  avatarUrl?: string;
  avatarFile?: File;
}

export interface AuthFormData {
  email: string;
  password: string;
  name?: string;
}

export interface Space {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  members: SpaceMember[];
  expenses?: Expense[];
}

export interface SpaceMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
  balance?: number; // Amount owed (+) or owed to others (-)
}

export interface Expense {
  id: string;
  spaceId: string;
  title: string;
  description?: string;
  amount: number;
  currency: string;
  paidBy: string; // User ID
  splitBetween: string[]; // User IDs
  date: string;
  createdAt: string;
  category?: ExpenseCategory;
  receipts?: string[];
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Payment {
  id: string;
  spaceId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  date: string;
  description?: string;
  createdAt: string;
  status: 'pending' | 'completed' | 'cancelled';
}

export interface Balance {
  userId: string;
  name: string;
  email: string;
  amount: number; // Positive = they are owed money, Negative = they owe money
  expenses: number; // Total expenses they paid
  share: number; // Total expenses they were part of
}

export interface SpaceSettings {
  id: string;
  spaceId: string;
  defaultCurrency: string;
  allowMemberInvites: boolean;
  requireApprovalForExpenses: boolean;
  autoSettleBalances: boolean;
}

export type AppState = 'auth' | 'dashboard';
export type AuthMode = 'login' | 'register';
export type ExpenseSort = 'date' | 'amount' | 'category';
export type ExpenseFilter = 'all' | 'mine' | 'unpaid';