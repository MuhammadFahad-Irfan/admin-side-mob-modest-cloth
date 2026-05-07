export const colors = {
  primary: '#ec4899',
  primaryDark: '#db2777',
  primaryLight: '#fce7f3',
  background: '#f9fafb',
  surface: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  success: '#10b981',
  successLight: '#dcfce7',
  successText: '#15803d',
  error: '#ef4444',
  errorLight: '#fee2e2',
  errorText: '#b91c1c',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  warningText: '#92400e',
  info: '#3b82f6',
  infoLight: '#dbeafe',
  infoText: '#1e40af',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;

export function formatPrice(price: number): string {
  return `Rs. ${Math.round(price).toLocaleString('en-PK')}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Color tokens for status badges (order/payment status). */
export function getStatusColor(status: string): { bg: string; text: string } {
  switch (status) {
    case 'paid':
    case 'delivered':
      return { bg: colors.successLight, text: colors.successText };
    case 'failed':
    case 'cancelled':
      return { bg: colors.errorLight, text: colors.errorText };
    case 'pending':
      return { bg: colors.warningLight, text: colors.warningText };
    case 'processing':
    case 'shipped':
      return { bg: colors.infoLight, text: colors.infoText };
    case 'refunded':
      return { bg: '#f3f4f6', text: '#374151' };
    default:
      return { bg: colors.primaryLight, text: colors.primary };
  }
}
