import { describe, expect, it } from 'vitest';
import { COMPANIES, MAX_COMPANIES, PRIMARY_SYMBOL, TIME_WINDOWS } from './companies';

describe('dashboard config', () => {
  it('tracks IBM plus at most four competitors', () => {
    expect(COMPANIES.length).toBeGreaterThanOrEqual(2);
    expect(COMPANIES.length).toBeLessThanOrEqual(MAX_COMPANIES);
    expect(MAX_COMPANIES).toBe(5);
  });

  it('includes the primary company and has unique symbols', () => {
    const symbols = COMPANIES.map((c) => c.symbol);
    expect(symbols).toContain(PRIMARY_SYMBOL);
    expect(new Set(symbols).size).toBe(symbols.length);
  });

  it('offers exactly the three required time windows', () => {
    expect(TIME_WINDOWS.map((w) => w.id)).toEqual(['1D', '7D', '3M']);
  });
});
