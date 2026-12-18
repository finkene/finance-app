import { describe, expect, it } from 'vitest';
import type { Company, Quote } from '../types/market';
import { percentChange, rebaseTo100, rowsFromHistory, rowsFromQuotes, summarizeRanking } from './metrics';

describe('metrics', () => {
  it('computes percent change between first and last point', () => {
    expect(percentChange([{ t: 1, close: 100 }, { t: 2, close: 110 }])).toBeCloseTo(10);
  });

  it('returns null when there is not enough data', () => {
    expect(percentChange([{ t: 1, close: 100 }])).toBeNull();
  });

  it('rebases a series to start at 100', () => {
    const result = rebaseTo100([{ t: 1, close: 50 }, { t: 2, close: 75 }]);
    expect(result.map((p) => p.close)).toEqual([100, 150]);
  });

  it('returns an empty series for empty input', () => {
    expect(rebaseTo100([])).toEqual([]);
  });

  it('refuses to divide by a zero starting price', () => {
    expect(rebaseTo100([{ t: 1, close: 0 }, { t: 2, close: 5 }])).toEqual([]);
    expect(percentChange([{ t: 1, close: 0 }, { t: 2, close: 5 }])).toBeNull();
  });

  it('computes negative changes and keeps timestamps when rebasing', () => {
    expect(percentChange([{ t: 1, close: 200 }, { t: 2, close: 150 }])).toBeCloseTo(-25);
    expect(rebaseTo100([{ t: 7, close: 200 }, { t: 9, close: 150 }])).toEqual([
      { t: 7, close: 100 },
      { t: 9, close: 75 },
    ]);
  });
});

const companies: Company[] = [
  { symbol: 'IBM', name: 'IBM' },
  { symbol: 'MSFT', name: 'Microsoft' },
  { symbol: 'ORCL', name: 'Oracle' },
];

describe('rowsFromHistory', () => {
  it('builds rows sorted best-first and skips companies without enough data', () => {
    const rows = rowsFromHistory(companies, {
      IBM: [{ t: 1, close: 100 }, { t: 2, close: 105 }],
      MSFT: [{ t: 1, close: 100 }, { t: 2, close: 90 }],
      ORCL: [{ t: 1, close: 100 }],
    });
    expect(rows.map((r) => r.symbol)).toEqual(['IBM', 'MSFT']);
    expect(rows[0]).toMatchObject({ start: 100, end: 105, changePercent: 5 });
  });

  it('returns no rows when history is missing', () => {
    expect(rowsFromHistory(companies, {})).toEqual([]);
  });
});

describe('rowsFromQuotes', () => {
  const quote = (symbol: string, price: number, change: number, changePercent: number): Quote => ({
    symbol,
    price,
    change,
    changePercent,
    currency: 'USD',
  });

  it('derives the previous close and sorts best-first, skipping missing quotes', () => {
    const rows = rowsFromQuotes(companies, [quote('MSFT', 110, 10, 10), quote('IBM', 98, -2, -2)]);
    expect(rows.map((r) => r.symbol)).toEqual(['MSFT', 'IBM']);
    expect(rows[0]).toMatchObject({ start: 100, end: 110, changePercent: 10 });
  });
});

describe('summarizeRanking', () => {
  const rows = [
    { symbol: 'IBM', name: 'IBM', start: 1, end: 1, changePercent: 2 },
    { symbol: 'MSFT', name: 'Microsoft', start: 1, end: 1, changePercent: 5 },
    { symbol: 'ORCL', name: 'Oracle', start: 1, end: 1, changePercent: -3 },
  ];

  it('ranks the primary company and finds best and worst', () => {
    const summary = summarizeRanking(rows, 'IBM');
    expect(summary.rank).toBe(2);
    expect(summary.total).toBe(3);
    expect(summary.best?.symbol).toBe('MSFT');
    expect(summary.worst?.symbol).toBe('ORCL');
  });

  it('handles a missing primary and empty input', () => {
    expect(summarizeRanking(rows.slice(1), 'IBM')).toMatchObject({ primary: null, rank: null });
    expect(summarizeRanking([], 'IBM')).toEqual({ primary: null, rank: null, total: 0, best: null, worst: null });
  });
});
