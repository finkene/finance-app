import { RankingTable } from '../../components/cards/RankingTable';
import { SummaryStats } from '../../components/cards/SummaryStats';
import { ChartCard } from '../../components/charts/ChartCard';
import { ComparisonChart } from '../../components/charts/ComparisonChart';
import { PerformanceBarChart } from '../../components/charts/PerformanceBarChart';
import { rowsFromHistory, summarizeRanking } from '../../domain/metrics';
import { useHistory } from '../../hooks/useHistory';
import type { Company, TimeWindow } from '../../types/market';

interface TrendViewProps {
  companies: Company[];
  primarySymbol: string;
  window: Exclude<TimeWindow, '1D'>;
  /** Short wording used in card labels, e.g. "7 days". */
  periodLabel: string;
}

/** Multi-day comparison (last 7 days, last quarter): headline cards, relative-performance lines, ranking. */
export function TrendView({ companies, primarySymbol, window, periodLabel }: TrendViewProps) {
  const history = useHistory(
    companies.map((c) => c.symbol),
    window,
  );
  const rows = history.data ? rowsFromHistory(companies, history.data) : [];
  const state = { loading: history.loading, error: history.error };

  return (
    <>
      <ChartCard title="Performance summary" subtitle={`Change over the last ${periodLabel}`} {...state}>
        <SummaryStats summary={summarizeRanking(rows, primarySymbol)} periodLabel={periodLabel} />
      </ChartCard>

      <ChartCard
        title="Trend comparison"
        subtitle={`Last ${periodLabel} — each series rebased to 100 at the start`}
        {...state}
        empty={!history.data}
      >
        {history.data && <ComparisonChart companies={companies} history={history.data} window={window} highlight={primarySymbol} />}
      </ChartCard>

      <ChartCard title="Ranking" subtitle={`Best to weakest over the last ${periodLabel}`} {...state} empty={rows.length === 0}>
        <PerformanceBarChart rows={rows} highlight={primarySymbol} />
        <RankingTable rows={rows} highlight={primarySymbol} startLabel="Start" endLabel="Latest" />
      </ChartCard>
    </>
  );
}
