import { QuoteCardGrid } from '../../components/cards/QuoteCardGrid';
import { SummaryStats } from '../../components/cards/SummaryStats';
import { ChartCard } from '../../components/charts/ChartCard';
import { ComparisonChart } from '../../components/charts/ComparisonChart';
import { PerformanceBarChart } from '../../components/charts/PerformanceBarChart';
import { rowsFromQuotes, summarizeRanking } from '../../domain/metrics';
import { useHistory } from '../../hooks/useHistory';
import { useQuotes } from '../../hooks/useQuotes';
import type { Company } from '../../types/market';

interface TodayViewProps {
  companies: Company[];
  primarySymbol: string;
}

/** Current day: headline cards, per-company quotes, who is up or down today, and the intraday trend. */
export function TodayView({ companies, primarySymbol }: TodayViewProps) {
  const symbols = companies.map((c) => c.symbol);
  const quotes = useQuotes(symbols);
  const history = useHistory(symbols, '1D');
  const rows = rowsFromQuotes(companies, quotes.data ?? []);

  return (
    <>
      <ChartCard title="Market summary" subtitle="Change versus previous close" loading={quotes.loading} error={quotes.error}>
        <SummaryStats summary={summarizeRanking(rows, primarySymbol)} periodLabel="today" />
        <QuoteCardGrid companies={companies} quotes={quotes.data ?? []} highlight={primarySymbol} />
      </ChartCard>

      <ChartCard
        title="Who is moving today"
        subtitle="% change versus previous close"
        loading={quotes.loading}
        error={quotes.error}
        empty={rows.length === 0}
      >
        <PerformanceBarChart rows={rows} highlight={primarySymbol} />
      </ChartCard>

      <ChartCard
        title="Intraday trend"
        subtitle="Latest trading session — each series rebased to 100 at the open"
        loading={history.loading}
        error={history.error}
        empty={!history.data}
      >
        {history.data && <ComparisonChart companies={companies} history={history.data} window="1D" highlight={primarySymbol} />}
      </ChartCard>
    </>
  );
}
