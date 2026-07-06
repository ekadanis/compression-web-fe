import type { ReactNode } from 'react';

export function FieldError({ children }: { children: ReactNode }) {
  return <span style={{ color: '#fca5a5', fontSize: 12, fontWeight: 600 }}>{children}</span>;
}
