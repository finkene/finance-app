import { ChartCard } from '../../components/charts/ChartCard';
import { ComparisonChart } from '../../components/charts/ComparisonChart';
import { COMPANIES, TIME_WINDOWS } from '../../config/companies';
import { MarketDataError } from '../../domain/errors';
import { useHistory } from '../../hooks/useHistory';
import type { Company, TimeWindow } from '../../types/market';

interface SelectedCompanyViewProps {
  /** Normalized ticker chosen by the user. */
  symbol: string;
  window: TimeWindow;
  primarySymbol: string;
}

function companyFor(symbol: string): Company {
  return COMPANIES.find((c) => c.symbol === symbol) ?? { symbol, name: symbol };
}

/** The selected company charted against IBM only. Has its own data state, so a failure never affects other views. */
export function SelectedCompanyView({ symbol, window, primarySymbol }: SelectedCompanyViewProps) {
  const primary = companyFor(primarySymbol);
  const selected = companyFor(symbol);
  const companies = selected.symbol === primary.symbol ? [primary] : [primary, selected];
  const history = useHistory(
    companies.map((c) => c.symbol),
    window,
  );

  const error =
    history.error?.kind === 'notFound'
      ? new MarketDataError('notFound', `No market data found for ${symbol}. Check the ticker and try again.`)
      : history.error;
  const periodLabel = TIME_WINDOWS.find((w) => w.id === window)?.label.toLowerCase() ?? window;
  // A symbol can resolve yet return no points; say so instead of charting IBM alone as if it were the answer.
  const hasSelectedData = (history.data?.[selected.symbol]?.length ?? 0) > 0;

  return (
    <ChartCard
      title={companies.length === 1 ? primary.name : `${selected.name} vs ${primary.name}`}
      subtitle={`${periodLabel} — each series rebased to 100 at the start`}
      loading={history.loading}
      error={error}
    >
      {history.data && hasSelectedData ? (
        <ComparisonChart companies={companies} history={history.data} window={window} highlight={primarySymbol} />
      ) : (
        <p role="status">No data available for {symbol} in this period. Try another time window or ticker.</p>
      )}
    </ChartCard>
  );
}
