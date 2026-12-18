import { describe, expect, it } from 'vitest';
import { normalizeSymbol } from './symbol';

describe('normalizeSymbol', () => {
  it('trims and uppercases valid tickers', () => {
    expect(normalizeSymbol('  aapl ')).toBe('AAPL');
    expect(normalizeSymbol('brk.b')).toBe('BRK.B');
    expect(normalizeSymbol('eurusd=x')).toBe('EURUSD=X');
  });

  it('rejects empty and whitespace-only input', () => {
    expect(normalizeSymbol('')).toBeNull();
    expect(normalizeSymbol('   ')).toBeNull();
    expect(normalizeSymbol(null)).toBeNull();
    expect(normalizeSymbol(undefined)).toBeNull();
  });

  it('rejects illegal characters and over-long input', () => {
    expect(normalizeSymbol('IBM MSFT')).toBeNull();
    expect(normalizeSymbol('IBM,MSFT')).toBeNull();
    expect(normalizeSymbol('<script>')).toBeNull();
    expect(normalizeSymbol('A'.repeat(16))).toBeNull();
    expect(normalizeSymbol('^GSPC')).toBeNull();
  });
});
