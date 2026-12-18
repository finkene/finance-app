import type { MarketDataClient } from '../src/services/marketDataClient';
import type { PricePoint, Quote, TimeWindow } from '../src/types/market';
import { TtlCache } from './cache';
import { QUOTE_CACHE_TTL_MS, YAHOO_WINDOWS } from './yahoo/windows';

/** Decorator: adds TTL caching (and request de-duplication) to any MarketDataClient. */
export class CachedMarketDataProvider implements MarketDataClient {
  constructor(
    private readonly inner: MarketDataClient,
    private readonly cache: TtlCache = new TtlCache(),
  ) {}

  getQuotes(symbols: string[]): Promise<Quote[]> {
    const key = `quotes:${[...symbols].sort().join(',')}`;
    return this.cache.get(key, QUOTE_CACHE_TTL_MS, () => this.inner.getQuotes(symbols));
  }

  getHistory(symbol: string, window: TimeWindow): Promise<PricePoint[]> {
    return this.cache.get(`history:${symbol}:${window}`, YAHOO_WINDOWS[window].cacheTtlMs, () =>
      this.inner.getHistory(symbol, window),
    );
  }
}
