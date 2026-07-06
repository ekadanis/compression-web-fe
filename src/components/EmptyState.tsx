interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
      <p style={{ fontSize: 32, marginBottom: 12 }}>{icon}</p>
      <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
        {title}
      </p>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: action ? 20 : 0 }}>
        {subtitle}
      </p>
      {action && (
        <button className="btn-primary" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
