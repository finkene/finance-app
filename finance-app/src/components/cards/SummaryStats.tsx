import { companyLabel, formatPercent, toneOf } from '../../domain/format';
import type { PerformanceRow, RankingSummary } from '../../domain/metrics';
import { StatCard } from './StatCard';

interface SummaryStatsProps {
  summary: RankingSummary;
  /** e.g. "today", "7 days", "quarter" */
  periodLabel: string;
}

const describe = (row: PerformanceRow | null) => (row ? companyLabel(row.name, row.symbol) : undefined);

/** Four headline cards: the primary company's move and rank, plus best and worst performer. */
export function SummaryStats({ summary, periodLabel }: SummaryStatsProps) {
  const { primary, rank, total, best, worst } = summary;
  return (
    <div className="grid stats" aria-label="Summary">
      <StatCard
        highlight
        label={`${primary?.name ?? 'IBM'} — ${periodLabel}`}
        value={primary ? formatPercent(primary.changePercent) : 'n/a'}
        tone={primary ? toneOf(primary.changePercent) : 'flat'}
      />
      <StatCard label="Rank among peers" value={rank ? `#${rank} of ${total}` : 'n/a'} detail="1 = best performer" />
      <StatCard
        label="Best performer"
        value={best ? formatPercent(best.changePercent) : 'n/a'}
        detail={describe(best)}
        tone={best ? toneOf(best.changePercent) : 'flat'}
      />
      <StatCard
        label="Weakest performer"
        value={worst ? formatPercent(worst.changePercent) : 'n/a'}
        detail={describe(worst)}
        tone={worst ? toneOf(worst.changePercent) : 'flat'}
      />
    </div>
  );
}
