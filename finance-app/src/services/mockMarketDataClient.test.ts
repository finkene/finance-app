import { describe, expect, it } from 'vitest';
import { MarketDataError } from '../domain/errors';
import { MockMarketDataClient } from './mockMarketDataClient';

describe('MockMarketDataClient', () => {
  const client = new MockMarketDataClient(() => 1_700_000_000_000);

  it('returns a quote per symbol', async () => {
    const quotes = await client.getQuotes(['IBM', 'MSFT']);
    expect(quotes.map((q) => q.symbol)).toEqual(['IBM', 'MSFT']);
  });

  it('returns deterministic, time-ordered history for each window', async () => {
    for (const window of ['1D', '7D', '3M'] as const) {
      const a = await client.getHistory('IBM', window);
      const b = await client.getHistory('IBM', window);
      expect(a).toEqual(b);
      expect(a.length).toBeGreaterThan(1);
      expect(a[0].t).toBeLessThan(a[a.length - 1].t);
    }
  });

  it('rejects unknown symbols with a notFound error', async () => {
    await expect(client.getHistory('ZZZZ', '1D')).rejects.toMatchObject({
      kind: 'notFound',
    } satisfies Partial<MarketDataError>);
  });
});
