import YahooFinance from 'yahoo-finance2';
import type { RawChartPoint, RawQuote } from './normalize';
import type { YahooInterval } from './windows';

/**
 * The only surface of yahoo-finance2 the app depends on.
 * Tests (and any alternative vendor) can implement this without the real library.
 */
export interface YahooClient {
  quote(symbols: string[]): Promise<RawQuote[]>;
  chart(
    symbol: string,
    options: { period1: Date; period2: Date; interval: YahooInterval },
  ): Promise<{ meta: { gmtoffset: number }; quotes: RawChartPoint[] }>;
}

export function createYahooClient(): YahooClient {
  const yahoo = new YahooFinance();
  return {
    quote: async (symbols) => (await yahoo.quote(symbols)).filter((q): q is typeof q & RawQuote => 'symbol' in q),
    chart: (symbol, options) => yahoo.chart(symbol, { ...options, includePrePost: false }),
  };
}
