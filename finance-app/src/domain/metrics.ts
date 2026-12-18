import type { Company, HistoryBySymbol, PricePoint, Quote } from '../types/market';

/** Percent change between the first and last point of a series. */
export function percentChange(points: PricePoint[]): number | null {
  if (points.length < 2 || points[0].close === 0) return null;
  const first = points[0].close;
  const last = points[points.length - 1].close;
  return ((last - first) / first) * 100;
}

/** Rebase a series so its first point equals 100, enabling cross-company comparison. */
export function rebaseTo100(points: PricePoint[]): PricePoint[] {
  if (points.length === 0 || points[0].close === 0) return [];
  const base = points[0].close;
  return points.map((p) => ({ t: p.t, close: (p.close / base) * 100 }));
}

/** One company's performance over a period; the shared shape behind cards, tables and bar charts. */
export interface PerformanceRow {
  symbol: string;
  name: string;
  start: number;
  end: number;
  changePercent: number;
}

const byChangeDesc = (a: PerformanceRow, b: PerformanceRow) => b.changePercent - a.changePercent;

/** Period performance from price history. Companies with fewer than 2 points are skipped. Best first. */
export function rowsFromHistory(companies: Company[], history: HistoryBySymbol): PerformanceRow[] {
  const rows: PerformanceRow[] = [];
  for (const { symbol, name } of companies) {
    const points = history[symbol] ?? [];
    const changePercent = percentChange(points);
    if (changePercent === null) continue;
    rows.push({ symbol, name, start: points[0].close, end: points[points.length - 1].close, changePercent });
  }
  return rows.sort(byChangeDesc);
}

/** Today's performance from quotes (change vs previous close). Companies without a quote are skipped. Best first. */
export function rowsFromQuotes(companies: Company[], quotes: Quote[]): PerformanceRow[] {
  const rows: PerformanceRow[] = [];
  for (const { symbol, name } of companies) {
    const quote = quotes.find((q) => q.symbol === symbol);
    if (!quote) continue;
    rows.push({ symbol, name, start: quote.price - quote.change, end: quote.price, changePercent: quote.changePercent });
  }
  return rows.sort(byChangeDesc);
}

export interface RankingSummary {
  primary: PerformanceRow | null;
  /** 1-based rank of the primary company, best first. */
  rank: number | null;
  total: number;
  best: PerformanceRow | null;
  worst: PerformanceRow | null;
}

export function summarizeRanking(rows: PerformanceRow[], primarySymbol: string): RankingSummary {
  const sorted = [...rows].sort(byChangeDesc);
  const index = sorted.findIndex((r) => r.symbol === primarySymbol);
  return {
    primary: index >= 0 ? sorted[index] : null,
    rank: index >= 0 ? index + 1 : null,
    total: sorted.length,
    best: sorted[0] ?? null,
    worst: sorted[sorted.length - 1] ?? null,
  };
}
