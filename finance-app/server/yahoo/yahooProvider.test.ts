import { describe, expect, it, vi } from 'vitest';
import { toMarketDataError } from './errors';
import type { YahooClient } from './yahooClient';
import { YahooMarketDataProvider } from './yahooProvider';

const NOW = Date.UTC(2025, 5, 18, 20, 0, 0);

function fakeYahoo(overrides: Partial<YahooClient> = {}): YahooClient {
  return {
    quote: vi.fn(async () => [{ symbol: 'IBM', regularMarketPrice: 200 }]),
    chart: vi.fn(async () => ({
      meta: { gmtoffset: 0 },
      quotes: [
        { date: new Date(NOW - 2 * 86_400_000), close: 190 },
        { date: new Date(NOW - 3_600_000), close: 199 },
        { date: new Date(NOW), close: 200 },
      ],
    })),
    ...overrides,
  };
}

describe('YahooMarketDataProvider', () => {
  it('requests the interval and lookback configured for each window', async () => {
    const yahoo = fakeYahoo();
    const provider = new YahooMarketDataProvider(yahoo, () => NOW);

    await provider.getHistory('IBM', '3M');
    const [, options] = vi.mocked(yahoo.chart).mock.calls[0];
    expect(options.interval).toBe('1d');
    expect(options.period2.getTime()).toBe(NOW);
    expect(Math.round((NOW - options.period1.getTime()) / 86_400_000)).toBe(92);
  });

  it('trims current-day history to the last session only', async () => {
    const provider = new YahooMarketDataProvider(fakeYahoo(), () => NOW);
    const day = await provider.getHistory('IBM', '1D');
    expect(day.map((p) => p.close)).toEqual([199, 200]);

    const week = await provider.getHistory('IBM', '7D');
    expect(week).toHaveLength(3);
  });

  it('returns normalized quotes', async () => {
    const provider = new YahooMarketDataProvider(fakeYahoo(), () => NOW);
    expect(await provider.getQuotes(['IBM'])).toMatchObject([{ symbol: 'IBM', price: 200, currency: 'USD' }]);
  });

  it('does not call Yahoo for an empty symbol list', async () => {
    const yahoo = fakeYahoo();
    expect(await new YahooMarketDataProvider(yahoo).getQuotes([])).toEqual([]);
    expect(yahoo.quote).not.toHaveBeenCalled();
  });

  it('maps upstream failures to MarketDataError kinds', async () => {
    const failing = (message: string) =>
      new YahooMarketDataProvider(
        fakeYahoo({ chart: vi.fn(async () => Promise.reject(new Error(message))) }),
        () => NOW,
      ).getHistory('ZZZZ', '1D');

    await expect(failing('No data found, symbol may be delisted')).rejects.toMatchObject({ kind: 'notFound' });
    await expect(failing('Too Many Requests')).rejects.toMatchObject({ kind: 'rateLimit' });
    await expect(failing('fetch failed')).rejects.toMatchObject({ kind: 'network' });
    await expect(failing('boom')).rejects.toMatchObject({ kind: 'unknown' });
  });
});

describe('toMarketDataError', () => {
  it('passes through existing MarketDataErrors', () => {
    const err = toMarketDataError(new Error('HTTP 404 Not Found'));
    expect(toMarketDataError(err)).toBe(err);
  });
});
