import { createContext, useContext, type ReactNode } from 'react';
import type { MarketDataClient } from './marketDataClient';

const MarketDataContext = createContext<MarketDataClient | null>(null);

export function MarketDataProvider({ client, children }: { client: MarketDataClient; children: ReactNode }) {
  return <MarketDataContext.Provider value={client}>{children}</MarketDataContext.Provider>;
}

export function useMarketDataClient(): MarketDataClient {
  const client = useContext(MarketDataContext);
  if (!client) throw new Error('useMarketDataClient must be used inside <MarketDataProvider>');
  return client;
}
