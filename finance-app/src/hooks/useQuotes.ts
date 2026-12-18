import { useMarketDataClient } from '../services/MarketDataContext';
import type { Quote } from '../types/market';
import { useAsync } from './useAsync';

export function useQuotes(symbols: string[]) {
  const client = useMarketDataClient();
  return useAsync<Quote[]>((signal) => client.getQuotes(symbols, signal), [client, symbols.join(',')]);
}
