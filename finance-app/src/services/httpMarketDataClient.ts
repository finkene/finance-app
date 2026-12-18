import { MarketDataError } from '../domain/errors';
import type { PricePoint, Quote, TimeWindow } from '../types/market';
import type { MarketDataClient } from './marketDataClient';

/**
 * Talks to a backend proxy (e.g. Node + yahoo-finance2) because Yahoo Finance
 * is not callable directly from the browser (CORS, unofficial API).
 * Expected endpoints:
 *   GET {base}/quotes?symbols=IBM,MSFT  -> Quote[]
 *   GET {base}/history?symbol=IBM&window=7D -> PricePoint[]
 */
export class HttpMarketDataClient implements MarketDataClient {
  constructor(private readonly baseUrl: string) {}

  getQuotes(symbols: string[], signal?: AbortSignal): Promise<Quote[]> {
    const query = new URLSearchParams({ symbols: symbols.join(',') });
    return this.get<Quote[]>(`/quotes?${query}`, signal);
  }

  getHistory(symbol: string, window: TimeWindow, signal?: AbortSignal): Promise<PricePoint[]> {
    const query = new URLSearchParams({ symbol, window });
    return this.get<PricePoint[]>(`/history?${query}`, signal);
  }

  private async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, { signal });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
      throw new MarketDataError('network', 'Unable to reach the market data service');
    }
    if (response.status === 404) throw new MarketDataError('notFound', 'Symbol not found');
    if (response.status === 502) throw new MarketDataError('network', 'Market data provider is unreachable');
    if (response.status === 429) throw new MarketDataError('rateLimit', 'Rate limit reached, try again shortly');
    if (!response.ok) throw new MarketDataError('unknown', `Market data request failed (${response.status})`);
    return (await response.json()) as T;
  }
}
