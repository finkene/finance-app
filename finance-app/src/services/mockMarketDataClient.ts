import { MarketDataError } from '../domain/errors';
import type { PricePoint, Quote, TimeWindow } from '../types/market';
import type { MarketDataClient } from './marketDataClient';

const DAY_MS = 24 * 60 * 60 * 1000;

const WINDOW_SHAPE: Record<TimeWindow, { points: number; stepMs: number }> = {
  '1D': { points: 78, stepMs: 5 * 60 * 1000 },
  '7D': { points: 7 * 13, stepMs: 30 * 60 * 1000 },
  '3M': { points: 63, stepMs: DAY_MS },
};

const BASE_PRICES: Record<string, number> = {
  IBM: 230,
  MSFT: 430,
  ORCL: 170,
  SAP: 250,
  CRM: 300,
};

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function basePrice(symbol: string): number {
  const price = BASE_PRICES[symbol];
  if (price === undefined) throw new MarketDataError('notFound', `Unknown symbol: ${symbol}`);
  return price;
}

/** Deterministic pseudo-random walk so the UI and tests are stable without network access. */
function buildSeries(symbol: string, window: TimeWindow, now: number): PricePoint[] {
  const { points, stepMs } = WINDOW_SHAPE[window];
  const base = basePrice(symbol);
  const seed = hash(`${symbol}:${window}`);
  const series: PricePoint[] = [];
  let price = base;
  for (let i = 0; i < points; i++) {
    const noise = Math.sin(seed + i * 0.7) * 0.004 + Math.cos(seed / 3 + i * 0.23) * 0.003;
    price = price * (1 + noise);
    series.push({ t: now - (points - 1 - i) * stepMs, close: Number(price.toFixed(2)) });
  }
  return series;
}

export class MockMarketDataClient implements MarketDataClient {
  constructor(private readonly now: () => number = Date.now) {}

  async getQuotes(symbols: string[]): Promise<Quote[]> {
    return symbols.map((symbol) => {
      const series = buildSeries(symbol, '1D', this.now());
      const open = series[0].close;
      const price = series[series.length - 1].close;
      const change = Number((price - open).toFixed(2));
      return {
        symbol,
        price,
        change,
        changePercent: Number(((change / open) * 100).toFixed(2)),
        currency: 'USD',
      };
    });
  }

  async getHistory(symbol: string, window: TimeWindow): Promise<PricePoint[]> {
    return buildSeries(symbol, window, this.now());
  }
}
