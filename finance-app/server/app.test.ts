// @vitest-environment node
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { MarketDataError } from '../src/domain/errors';
import type { MarketDataClient } from '../src/services/marketDataClient';
import { HttpMarketDataClient } from '../src/services/httpMarketDataClient';
import { createApiHandler } from './app';

const provider: MarketDataClient = {
  getQuotes: async (symbols) =>
    symbols.map((symbol) => ({ symbol, price: 1, change: 0, changePercent: 0, currency: 'USD' })),
  getHistory: async (symbol) => {
    if (symbol === 'MISSING') throw new MarketDataError('notFound', 'Symbol not found');
    if (symbol === 'LIMITED') throw new MarketDataError('rateLimit', 'slow down');
    return [{ t: 1, close: 1 }];
  },
};

let server: Server;

async function start(): Promise<string> {
  server = createServer(createApiHandler(provider));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

afterEach(() => new Promise<void>((resolve) => server.close(() => resolve())));

describe('API handler', () => {
  it('serves quotes and history', async () => {
    const base = await start();
    expect(await (await fetch(`${base}/api/quotes?symbols=ibm,MSFT`)).json()).toMatchObject([
      { symbol: 'IBM' },
      { symbol: 'MSFT' },
    ]);
    expect(await (await fetch(`${base}/api/history?symbol=IBM&window=7D`)).json()).toEqual([{ t: 1, close: 1 }]);
  });

  it('rejects invalid input with 400', async () => {
    const base = await start();
    for (const path of [
      '/api/quotes',
      '/api/quotes?symbols=IBM,bad%20symbol',
      '/api/history?symbol=IBM',
      '/api/history?symbol=IBM&window=1Y',
      '/api/history?symbol=%3Cscript%3E&window=1D',
    ]) {
      expect((await fetch(base + path)).status, path).toBe(400);
    }
  });

  it('maps provider errors to HTTP statuses', async () => {
    const base = await start();
    expect((await fetch(`${base}/api/history?symbol=MISSING&window=1D`)).status).toBe(404);
    expect((await fetch(`${base}/api/history?symbol=LIMITED&window=1D`)).status).toBe(429);
    expect((await fetch(`${base}/nope`)).status).toBe(404);
  });

  it('round-trips through HttpMarketDataClient with typed errors', async () => {
    const base = await start();
    const client = new HttpMarketDataClient(`${base}/api`);
    expect(await client.getHistory('IBM', '1D')).toEqual([{ t: 1, close: 1 }]);
    await expect(client.getHistory('MISSING', '1D')).rejects.toMatchObject({ kind: 'notFound' });
    await expect(client.getHistory('LIMITED', '1D')).rejects.toMatchObject({ kind: 'rateLimit' });
  });
});
