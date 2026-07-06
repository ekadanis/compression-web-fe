import { useNavigate } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const linkStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  padding: 0,
};

export function Breadcrumb({ items }: BreadcrumbProps) {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span key={item.label} style={{ display: 'contents' }}>
            {index > 0 && <span>/</span>}
            {isLast ? (
              <span style={{ color: 'var(--text-primary)' }}>{item.label}</span>
            ) : (
              <button onClick={() => item.to && navigate(item.to)} style={linkStyle}>
                {item.label}
              </button>
            )}
          </span>
        );
      })}
    </div>
  );
}
