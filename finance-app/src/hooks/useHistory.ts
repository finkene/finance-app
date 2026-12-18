import { useMarketDataClient } from '../services/MarketDataContext';
import type { HistoryBySymbol, TimeWindow } from '../types/market';
import { useAsync } from './useAsync';

/** Loads history for all symbols at once; a failure for any symbol surfaces as the hook error. */
export function useHistory(symbols: string[], window: TimeWindow) {
  const client = useMarketDataClient();
  return useAsync<HistoryBySymbol>(
    async (signal) => {
      const entries = await Promise.all(
        symbols.map(async (symbol) => [symbol, await client.getHistory(symbol, window, signal)] as const),
      );
      return Object.fromEntries(entries);
    },
    [client, symbols.join(','), window],
  );
}
