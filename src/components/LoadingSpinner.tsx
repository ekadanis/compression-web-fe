interface LoadingSpinnerProps {
  size?: number;
  padding?: number;
}

export function LoadingSpinner({ size = 36, padding = 80 }: LoadingSpinnerProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding }}>
      <div className="spinner" style={{ width: size, height: size }} />
    </div>
  );
}
