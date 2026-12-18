import type { MarketDataClient } from '../../src/services/marketDataClient';
import type { PricePoint, Quote, TimeWindow } from '../../src/types/market';
import { toMarketDataError } from './errors';
import { keepLastSession, normalizeHistory, normalizeQuotes } from './normalize';
import type { YahooClient } from './yahooClient';
import { YAHOO_WINDOWS } from './windows';

/** Yahoo Finance implementation of the shared MarketDataClient contract (runs server-side only). */
export class YahooMarketDataProvider implements MarketDataClient {
  constructor(
    private readonly yahoo: YahooClient,
    private readonly now: () => number = Date.now,
  ) {}

  async getQuotes(symbols: string[]): Promise<Quote[]> {
    if (symbols.length === 0) return [];
    try {
      return normalizeQuotes(symbols, await this.yahoo.quote(symbols));
    } catch (err) {
      throw toMarketDataError(err);
    }
  }

  async getHistory(symbol: string, window: TimeWindow): Promise<PricePoint[]> {
    const spec = YAHOO_WINDOWS[window];
    const period2 = new Date(this.now());
    const period1 = new Date(period2.getTime() - spec.lookbackMs);

    try {
      const result = await this.yahoo.chart(symbol, { period1, period2, interval: spec.interval });
      const points = normalizeHistory(result.quotes);
      return spec.lastSessionOnly ? keepLastSession(points, result.meta.gmtoffset) : points;
    } catch (err) {
      throw toMarketDataError(err);
    }
  }
}
