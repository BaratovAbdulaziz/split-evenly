// Storage Constants
export const STORAGE_KEYS = {
  USER: 'split-evenly-user',
  TOKEN: 'split-evenly-token',
  THEME: 'theme',
  PREFERENCES: 'split-evenly-preferences'
} as const;

// API Constants  
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register', 
    LOGOUT: '/auth/logout',
    ME: '/auth/me'
  },
  SPACES: {
    LIST: '/spaces',
    CREATE: '/spaces',
    GET: (id: string) => `/spaces/${id}`,
    UPDATE: (id: string) => `/spaces/${id}`,
    DELETE: (id: string) => `/spaces/${id}`
  },
  EXPENSES: {
    LIST: (spaceId: string) => `/spaces/${spaceId}/expenses`,
    CREATE: (spaceId: string) => `/spaces/${spaceId}/expenses`,
    GET: (spaceId: string, id: string) => `/spaces/${spaceId}/expenses/${id}`,
    UPDATE: (spaceId: string, id: string) => `/spaces/${spaceId}/expenses/${id}`,
    DELETE: (spaceId: string, id: string) => `/spaces/${spaceId}/expenses/${id}`
  },
  PAYMENTS: {
    LIST: (spaceId: string) => `/spaces/${spaceId}/payments`,
    CREATE: (spaceId: string) => `/spaces/${spaceId}/payments`,
    UPDATE: (id: string) => `/payments/${id}`
  }
} as const;

// Default Values
export const DEFAULTS = {
  CURRENCY: 'USD',
  PAGE_SIZE: 20,
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: 'HH:mm:ss'
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  AUTH_REQUIRED: 'You must be logged in to access this feature.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  SPACE_NOT_FOUND: 'Space not found.',
  EXPENSE_NOT_FOUND: 'Expense not found.',
  PAYMENT_NOT_FOUND: 'Payment not found.',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.'
} as const;