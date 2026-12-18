import type { PricePoint, Quote, TimeWindow } from '../types/market';

/**
 * Contract between the UI and any market data source.
 * Implementations: mock (default), http (backend proxy to Yahoo Finance).
 * Implementations must throw MarketDataError for failures.
 */
export interface MarketDataClient {
  getQuotes(symbols: string[], signal?: AbortSignal): Promise<Quote[]>;
  getHistory(symbol: string, window: TimeWindow, signal?: AbortSignal): Promise<PricePoint[]>;
}
