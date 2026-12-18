import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpMarketDataClient } from './httpMarketDataClient';
import { createMarketDataClient } from './index';
import { MockMarketDataClient } from './mockMarketDataClient';

function stubFetch(response: Partial<Response>) {
  const fetchMock = vi.fn(async () => response as Response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function stubFetchFailure(error: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));
}

afterEach(() => vi.unstubAllGlobals());

describe('HttpMarketDataClient', () => {
  const client = new HttpMarketDataClient('/api');

  it('builds the quotes and history URLs', async () => {
    const fetchMock = stubFetch({ ok: true, status: 200, json: async () => [] });
    await client.getQuotes(['IBM', 'MSFT']);
    await client.getHistory('IBM', '7D');
    expect(fetchMock.mock.calls.map((c) => (c as unknown[])[0])).toEqual([
      '/api/quotes?symbols=IBM%2CMSFT',
      '/api/history?symbol=IBM&window=7D',
    ]);
  });

  it('returns the parsed JSON body on success', async () => {
    const body = [{ t: 1, close: 2 }];
    stubFetch({ ok: true, status: 200, json: async () => body });
    await expect(client.getHistory('IBM', '1D')).resolves.toEqual(body);
  });

  it.each([
    [404, 'notFound'],
    [429, 'rateLimit'],
    [502, 'network'],
    [500, 'unknown'],
  ])('maps HTTP %i to a %s error', async (status, kind) => {
    stubFetch({ ok: false, status });
    await expect(client.getQuotes(['IBM'])).rejects.toMatchObject({ name: 'MarketDataError', kind });
  });

  it('maps a failed fetch to a network error', async () => {
    stubFetchFailure(new TypeError('Failed to fetch'));
    await expect(client.getQuotes(['IBM'])).rejects.toMatchObject({ kind: 'network' });
  });

  it('lets aborts through untouched so hooks can ignore them', async () => {
    stubFetchFailure(new DOMException('aborted', 'AbortError'));
    await expect(client.getQuotes(['IBM'])).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('createMarketDataClient', () => {
  it('defaults to the deterministic mock client', () => {
    expect(createMarketDataClient(undefined)).toBeInstanceOf(MockMarketDataClient);
    expect(createMarketDataClient('mock')).toBeInstanceOf(MockMarketDataClient);
  });

  it('returns the HTTP client when the source is "http"', () => {
    expect(createMarketDataClient('http', '/api')).toBeInstanceOf(HttpMarketDataClient);
  });
});
