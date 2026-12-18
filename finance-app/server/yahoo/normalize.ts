import type { PricePoint, Quote } from '../../src/types/market';

/** Minimal shape we rely on from yahoo-finance2's quote(); extra fields are ignored. */
export interface RawQuote {
  symbol: string;
  regularMarketPrice?: number;
  regularMarketChange?: number;
  regularMarketChangePercent?: number;
  regularMarketPreviousClose?: number;
  currency?: string;
}

/** Minimal shape we rely on from yahoo-finance2's chart() quotes. */
export interface RawChartPoint {
  date: Date;
  close: number | null;
}

const round = (value: number, digits = 2): number => Number(value.toFixed(digits));
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/**
 * Raw Yahoo quotes -> domain Quotes, in the order requested.
 * Symbols Yahoo did not return, or returned without a price, are omitted (the UI shows "No quote").
 */
export function normalizeQuotes(requested: string[], raw: RawQuote[]): Quote[] {
  const bySymbol = new Map(raw.map((q) => [q.symbol.toUpperCase(), q]));
  const quotes: Quote[] = [];

  for (const symbol of requested) {
    const q = bySymbol.get(symbol.toUpperCase());
    if (!q || !isNumber(q.regularMarketPrice)) continue;

    const price = q.regularMarketPrice;
    const previousClose = q.regularMarketPreviousClose;
    const change = isNumber(q.regularMarketChange)
      ? q.regularMarketChange
      : isNumber(previousClose)
        ? price - previousClose
        : 0;
    const changePercent = isNumber(q.regularMarketChangePercent)
      ? q.regularMarketChangePercent
      : isNumber(previousClose) && previousClose !== 0
        ? (change / previousClose) * 100
        : 0;

    quotes.push({
      symbol,
      price: round(price),
      change: round(change),
      changePercent: round(changePercent),
      currency: q.currency ?? 'USD',
    });
  }
  return quotes;
}

/** Raw Yahoo chart points -> time-ordered PricePoints. Drops points with no close (common for halted/partial bars). */
export function normalizeHistory(raw: RawChartPoint[]): PricePoint[] {
  return raw
    .filter((p): p is { date: Date; close: number } => p.date instanceof Date && isNumber(p.close))
    .map((p) => ({ t: p.date.getTime(), close: round(p.close) }))
    .sort((a, b) => a.t - b.t);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Keep only points on the same exchange-local calendar day as the latest point.
 * `gmtoffsetSeconds` comes from Yahoo's chart meta.
 */
export function keepLastSession(points: PricePoint[], gmtoffsetSeconds: number): PricePoint[] {
  if (points.length === 0) return points;
  const localDay = (t: number) => Math.floor((t + gmtoffsetSeconds * 1000) / DAY_MS);
  const lastDay = localDay(points[points.length - 1].t);
  return points.filter((p) => localDay(p.t) === lastDay);
}
