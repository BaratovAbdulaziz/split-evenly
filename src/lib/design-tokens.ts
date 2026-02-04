export const designTokens = {
  spacing: {
    xs: '0.25rem',   // 4px
    sm: '0.5rem',    // 8px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
  },
  typography: {
    h1: 'text-4xl font-bold tracking-tight text-foreground',
    h2: 'text-3xl font-semibold text-foreground',
    h3: 'text-2xl font-semibold text-foreground',
    body: 'text-base text-gray-700 dark:text-gray-300',
    caption: 'text-sm text-muted-foreground',
    error: 'text-sm text-error',
    success: 'text-sm text-success',
  },
  elevation: {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  },
  animation: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  colors: {
    positive: '#10B981', // Green for money owed to you
    negative: '#EF4444', // Red for money you owe
    neutral: '#6B7280',  // Gray for settled/no balance
  },
} as const;