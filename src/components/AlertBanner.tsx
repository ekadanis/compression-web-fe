interface AlertBannerProps {
  message: string;
  variant?: 'error' | 'success';
  style?: React.CSSProperties;
}

const VARIANTS = {
  error: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5',
  },
  success: {
    background: 'rgba(34,197,94,0.1)',
    border: '1px solid rgba(34,197,94,0.25)',
    color: '#86efac',
  },
} as const;

export function AlertBanner({ message, variant = 'error', style }: AlertBannerProps) {
  if (!message) return null;

  const colors = VARIANTS[variant];

  return (
    <div style={{
      background: colors.background,
      border: colors.border,
      borderRadius: variant === 'error' ? 10 : 12,
      padding: '12px 16px',
      fontSize: 14,
      color: colors.color,
      marginBottom: variant === 'error' ? 20 : 16,
      ...style,
    }}>
      {variant === 'error' && '⚠️ '}{message}
    </div>
  );
}
