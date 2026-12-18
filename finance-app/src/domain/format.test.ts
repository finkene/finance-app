import { describe, expect, it } from 'vitest';
import { companyLabel, formatPercent, toneOf } from './format';

describe('format', () => {
  it('formats signed percentages', () => {
    expect(formatPercent(1.234)).toBe('+1.23%');
    expect(formatPercent(-0.5)).toBe('-0.50%');
    expect(formatPercent(0)).toBe('0.00%');
  });

  it('does not show a sign for moves that round to zero', () => {
    expect(formatPercent(0.001)).toBe('0.00%');
    expect(formatPercent(-0.001)).toBe('0.00%');
    expect(toneOf(-0.001)).toBe('flat');
  });

  it('classifies tone', () => {
    expect(toneOf(2)).toBe('up');
    expect(toneOf(-2)).toBe('down');
  });

  it('omits the ticker when it equals the name', () => {
    expect(companyLabel('IBM', 'IBM')).toBe('IBM');
    expect(companyLabel('Microsoft', 'MSFT')).toBe('Microsoft (MSFT)');
  });
});
