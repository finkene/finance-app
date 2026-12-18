import type { MarketDataClient } from './marketDataClient';
import { HttpMarketDataClient } from './httpMarketDataClient';
import { MockMarketDataClient } from './mockMarketDataClient';

export function createMarketDataClient(
  source: string | undefined = import.meta.env.VITE_DATA_SOURCE,
  baseUrl: string = import.meta.env.VITE_API_BASE_URL ?? '/api',
): MarketDataClient {
  return source === 'http' ? new HttpMarketDataClient(baseUrl) : new MockMarketDataClient();
}

export type { MarketDataClient } from './marketDataClient';
