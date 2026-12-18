import { describe, expect, it } from 'vitest';
import { keepLastSession, normalizeHistory, normalizeQuotes } from './normalize';

describe('normalizeQuotes', () => {
  it('maps Yahoo fields to domain quotes in requested order and rounds values', () => {
    const quotes = normalizeQuotes(['MSFT', 'IBM'], [
      { symbol: 'IBM', regularMarketPrice: 230.456, regularMarketChange: 1.234, regularMarketChangePercent: 0.5391, currency: 'USD' },
      { symbol: 'MSFT', regularMarketPrice: 430, regularMarketChange: -2, regularMarketChangePercent: -0.46 },
    ]);
    expect(quotes).toEqual([
      { symbol: 'MSFT', price: 430, change: -2, changePercent: -0.46, currency: 'USD' },
      { symbol: 'IBM', price: 230.46, change: 1.23, changePercent: 0.54, currency: 'USD' },
    ]);
  });

  it('derives change from the previous close when Yahoo omits it', () => {
    const [q] = normalizeQuotes(['IBM'], [{ symbol: 'IBM', regularMarketPrice: 110, regularMarketPreviousClose: 100 }]);
    expect(q.change).toBe(10);
    expect(q.changePercent).toBe(10);
  });

  it('omits symbols that are missing or have no price', () => {
    const quotes = normalizeQuotes(['IBM', 'ORCL', 'SAP'], [{ symbol: 'IBM', regularMarketPrice: 1 }, { symbol: 'ORCL' }]);
    expect(quotes.map((q) => q.symbol)).toEqual(['IBM']);
  });

  it('does not divide by a zero previous close', () => {
    const [q] = normalizeQuotes(['IBM'], [{ symbol: 'IBM', regularMarketPrice: 5, regularMarketPreviousClose: 0 }]);
    expect(q).toMatchObject({ change: 5, changePercent: 0 });
  });

  it('treats non-finite prices as missing and defaults the currency to USD', () => {
    expect(normalizeQuotes(['IBM'], [{ symbol: 'IBM', regularMarketPrice: Number.NaN }])).toEqual([]);
    expect(normalizeQuotes(['IBM'], [{ symbol: 'IBM', regularMarketPrice: 1 }])[0].currency).toBe('USD');
  });

  it('matches symbols case-insensitively', () => {
    expect(normalizeQuotes(['ibm'], [{ symbol: 'IBM', regularMarketPrice: 1 }])).toHaveLength(1);
  });
});

describe('normalizeHistory', () => {
  it('drops null closes, sorts by time and rounds', () => {
    const points = normalizeHistory([
      { date: new Date(3000), close: 3.456 },
      { date: new Date(1000), close: 1 },
      { date: new Date(2000), close: null },
    ]);
    expect(points).toEqual([
      { t: 1000, close: 1 },
      { t: 3000, close: 3.46 },
    ]);
  });
});

describe('normalizeHistory edge cases', () => {
  it('returns an empty array for empty input and ignores invalid dates or non-finite closes', () => {
    expect(normalizeHistory([])).toEqual([]);
    expect(
      normalizeHistory([
        { date: new Date(1000), close: Number.NaN },
        { date: 'x' as unknown as Date, close: 1 },
      ]),
    ).toEqual([]);
  });
});

describe('keepLastSession', () => {
  const hour = 3_600_000;
  const day = 24 * hour;

  it('keeps only points on the same exchange-local day as the latest point', () => {
    const points = [
      { t: 1 * day + 15 * hour, close: 1 },
      { t: 2 * day + 15 * hour, close: 2 },
      { t: 2 * day + 16 * hour, close: 3 },
    ];
    expect(keepLastSession(points, 0).map((p) => p.close)).toEqual([2, 3]);
  });

  it('applies the exchange UTC offset when deciding the day boundary', () => {
    // 02:00 UTC on day 2 is still day 1 in New York (UTC-5)
    const points = [
      { t: 1 * day + 20 * hour, close: 1 },
      { t: 2 * day + 2 * hour, close: 2 },
    ];
    expect(keepLastSession(points, -5 * 3600)).toHaveLength(2);
    expect(keepLastSession(points, 0)).toHaveLength(1);
  });

  it('returns an empty array unchanged', () => {
    expect(keepLastSession([], 0)).toEqual([]);
  });
});
