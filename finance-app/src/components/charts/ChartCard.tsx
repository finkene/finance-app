import type { ReactNode } from 'react';
import type { MarketDataError } from '../../domain/errors';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  loading?: boolean;
  error?: MarketDataError | null;
  empty?: boolean;
  children: ReactNode;
}

/** Reusable frame for any chart: handles loading, error and empty states. */
export function ChartCard({ title, subtitle, loading, error, empty, children }: ChartCardProps) {
  let body: ReactNode = children;
  if (loading) body = <p role="status">Loading…</p>;
  else if (error) body = <p role="alert">Unable to load data: {error.message}</p>;
  else if (empty) body = <p>No data available.</p>;

  return (
    <section className="card" aria-label={title}>
      <header>
        <h2>{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </header>
      {body}
    </section>
  );
}
