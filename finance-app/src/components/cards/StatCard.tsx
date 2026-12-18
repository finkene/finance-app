import type { ReactNode } from 'react';
import type { Tone } from '../../domain/format';

interface StatCardProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  highlight?: boolean;
}

/** Small headline-number card. */
export function StatCard({ label, value, detail, tone = 'flat', highlight }: StatCardProps) {
  return (
    <article className={highlight ? 'card stat highlight' : 'card stat'} aria-label={label}>
      <p className="muted">{label}</p>
      <p className={`stat-value ${tone}`}>{value}</p>
      {detail && <p className="muted">{detail}</p>}
    </article>
  );
}
